import {
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MA_QUYEN, PHAM_VI_DU_LIEU } from '@qltsbv/types';
import { cauHinhZabbixSchema, capNhatSmtpSchema } from '@qltsbv/validation';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import type { NguoiDungXacThuc } from './common/decorators/auth.decorators';
import { EncryptionService } from './common/security/encryption.service';
import { loaiBoDuLieuNhayCam } from './common/security/sanitize.util';
import { CauHinhService } from './modules/cau-hinh/cau-hinh.module';
import { DichVuCnttService } from './modules/dich-vu-cntt/dich-vu-cntt.service';
import { GiamSatService } from './modules/giam-sat/giam-sat.service';

const USER_ID = '11111111-1111-4111-8111-111111111111';
const SESSION_ID = '22222222-2222-4222-8222-222222222222';
const KP_ALLOWED = '33333333-3333-4333-8333-333333333333';
const DM_ID = '44444444-4444-4444-8444-444444444444';

function makeActor(overrides: Partial<NguoiDungXacThuc> = {}): NguoiDungXacThuc {
  return {
    id: USER_ID,
    phienId: SESSION_ID,
    tenDangNhap: 'quantri.giamsat',
    hoTen: 'Quản trị Giám sát',
    email: 'giamsat@qltsbv.test',
    chucDanh: 'Kỹ sư hạ tầng',
    mfaDaBat: false,
    buocDoiMatKhau: false,
    cheDoHienThiKhongCoQuyen: 'AN',
    phamViDuLieu: PHAM_VI_DU_LIEU.TOAN_BENH_VIEN,
    vaiTro: [{ id: 'r-1', maVaiTro: 'quan_tri_co_ban', tenVaiTro: 'Quản trị cơ bản' }],
    quyen: Object.values(MA_QUYEN),
    quyenTuVaiTro: Object.values(MA_QUYEN),
    quyenRieng: [],
    khoaPhongIds: [],
    coSoIds: [],
    khoaPhongPhamVi: [],
    coSoPhamVi: [],
    ...overrides,
  };
}

describe('GiamSat Zabbix 7.0 Self-Healing, SSRF Guard & Full Feature Invariants Suite', () => {
  let mockZabbixServer: http.Server;
  let mockZabbixUrl = '';
  let rpcMode: 'EXPIRED_TOKEN_VALID_USER' | 'INVALID_PARAMS_ON_DASHBOARD' =
    'EXPIRED_TOKEN_VALID_USER';

  beforeAll(async () => {
    mockZabbixServer = http.createServer((req, res) => {
      const chunks: Buffer[] = [];
      req.on('data', (c: Buffer) => chunks.push(c));
      req.on('end', () => {
        const body = JSON.parse(Buffer.concat(chunks).toString('utf8')) as {
          id: number;
          method: string;
          params: Record<string, unknown>;
        };
        const authHeader = req.headers.authorization ?? '';

        const send = (payload: unknown) => {
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ jsonrpc: '2.0', id: body.id ?? 1, ...(payload as object) }));
        };

        if (body.method === 'apiinfo.version') {
          return send({ result: '7.0.22' });
        }

        if (body.method === 'user.login') {
          if (
            body.params?.username === 'zabbix_ro' &&
            body.params?.password === 'ValidPass@2026'
          ) {
            return send({ result: 'valid-session-token-7022' });
          }
          return send({
            error: {
              code: -32500,
              message: 'Application error.',
              data: 'Incorrect user name or password or account is temporarily blocked.',
            },
          });
        }

        if (body.method === 'user.logout') {
          return send({ result: true });
        }

        // Reject expired API token just like Zabbix 7.0.22 does in production
        if (authHeader === 'Bearer expired-64-char-token') {
          return send({
            error: {
              code: -32500,
              message: 'Application error.',
              data: 'API token expired.',
            },
          });
        }

        if (authHeader !== 'Bearer valid-session-token-7022' && authHeader !== 'Bearer valid-token') {
          return send({
            error: {
              code: -32602,
              message: 'Invalid params.',
              data: 'Not authorized.',
            },
          });
        }

        if (body.method === 'dashboard.get') {
          if (rpcMode === 'INVALID_PARAMS_ON_DASHBOARD') {
            return send({
              error: {
                code: -32602,
                message: 'Invalid params.',
                data: 'Invalid parameter "/dashboardids": a number is expected.',
              },
            });
          }
          return send({ result: [{ dashboardid: '1', name: 'Global view' }] });
        }

        if (body.method === 'host.get') {
          return send({
            result: [
              {
                hostid: '10084',
                host: 'SRV-HIS-01',
                name: 'Máy chủ HIS Chính',
                status: '0',
                interfaces: [{ ip: '192.168.1.10', available: '1', main: '1', error: '' }],
                hostgroups: [{ groupid: '4', name: 'Zabbix servers' }],
              },
            ],
          });
        }

        if (body.method === 'problem.get') {
          return send({
            result: [
              {
                eventid: '9001',
                objectid: '501',
                name: 'High memory utilization',
                severity: '3',
                clock: String(Math.floor(Date.now() / 1000) - 600),
                acknowledged: '0',
                tags: [{ tag: 'component', value: 'memory' }],
              },
            ],
          });
        }

        if (body.method === 'trigger.get') {
          return send({
            result: [
              {
                triggerid: '501',
                status: '0',
                hosts: [{ hostid: '10084', name: 'Máy chủ HIS Chính', host: 'SRV-HIS-01' }],
              },
            ],
          });
        }

        if (body.method === 'item.get') {
          return send({
            result: [
              {
                itemid: '201',
                hostid: '10084',
                name: 'CPU utilization',
                key_: 'system.cpu.util',
                lastvalue: '24.5',
                lastclock: String(Math.floor(Date.now() / 1000)),
                units: '%',
                value_type: '0',
              },
              {
                itemid: '202',
                hostid: '10084',
                name: 'Total memory',
                key_: 'vm.memory.size[total]',
                lastvalue: String(16 * 1024 ** 3),
                lastclock: String(Math.floor(Date.now() / 1000)),
                units: 'B',
                value_type: '3',
              },
              {
                itemid: '203',
                hostid: '10084',
                name: 'Used memory',
                key_: 'vm.memory.size[used]',
                lastvalue: String(8 * 1024 ** 3),
                lastclock: String(Math.floor(Date.now() / 1000)),
                units: 'B',
                value_type: '3',
              },
              {
                itemid: '204',
                hostid: '10084',
                name: 'System uptime',
                key_: 'system.uptime',
                lastvalue: '172800',
                lastclock: String(Math.floor(Date.now() / 1000)),
                units: 'uptime',
                value_type: '3',
              },
              {
                itemid: '205',
                hostid: '10084',
                name: 'Bits received',
                key_: 'net.if.in["eth0"]',
                lastvalue: '12000000',
                lastclock: String(Math.floor(Date.now() / 1000)),
                units: 'bps',
                value_type: '3',
              },
              {
                itemid: '206',
                hostid: '10084',
                name: 'Inbound packets (must NOT add to bps!)',
                key_: 'net.if.in["eth0",packets]',
                lastvalue: '999999999',
                lastclock: String(Math.floor(Date.now() / 1000)),
                units: '',
                value_type: '3',
              },
            ],
          });
        }

        if (body.method === 'history.get' || body.method === 'trend.get') {
          return send({ result: [] });
        }

        return send({ result: [] });
      });
    });

    await new Promise<void>((resolve) => {
      mockZabbixServer.listen(0, '127.0.0.1', () => resolve());
    });
    const addr = mockZabbixServer.address() as AddressInfo;
    mockZabbixUrl = `http://127.0.0.1:${addr.port}/zabbix`;
  });

  afterAll(async () => {
    await new Promise<void>((resolve) => mockZabbixServer.close(() => resolve()));
  });

  it('1. [Zabbix 7.0 Self-Healing] Tự động chuyển dự phòng sang ZABBIX_USERNAME/ZABBIX_PASSWORD khi ZABBIX_API_TOKEN trong ENV hết hạn, tính đúng RAM %, lọc gói packets khỏi bps và định dạng đơn vị uptime tiếng Việt', async () => {
    const cfg = new ConfigService({
      APP_ENCRYPTION_KEY: '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef',
      ZABBIX_BASE_URL: `${mockZabbixUrl}/api_jsonrpc.php`,
      ZABBIX_DASHBOARD_ID: '1',
      ZABBIX_API_TOKEN: 'expired-64-char-token',
      ZABBIX_USERNAME: 'zabbix_ro',
      ZABBIX_PASSWORD: 'ValidPass@2026',
    });
    const mockPrisma = {
      cauHinhHeThong: {
        findMany: vi.fn().mockResolvedValue([]),
      },
    };
    const svc = new GiamSatService(
      cfg,
      mockPrisma as never,
      new EncryptionService(cfg),
      { ghi: vi.fn() } as never,
    );

    const tongQuan = await svc.layTongQuanZabbix(true);
    expect(tongQuan.trangThai).toBe('KET_NOI');
    expect(tongQuan.phienBan).toBe('7.0.22');
    expect(tongQuan.chiSo?.tongHost).toBe(1);
    expect(tongQuan.danhSachHost[0]?.ramPhanTram).toBe(50);
    // Phai chi lay 12_000_000 bps, KHONG duoc cong 999_999_999 packets!
    expect(tongQuan.danhSachHost[0]?.mangVaoBps).toBe(12_000_000);

    const chiTiet = await svc.layChiTietHost('10084', '6h');
    const uptimeItem = chiTiet.duLieuMoiNhat.find((i) => i.khoa === 'system.uptime');
    expect(uptimeItem?.giaTri).not.toMatch(/uptime/i);
    expect(uptimeItem?.giaTri).toMatch(/ngày/);
  });

  it('2. [SSRF & URL Sanitization] Chặn địa chỉ SSRF nội bộ/cloud metadata (169.254.169.254, 0.0.0.0, cổng PostgreSQL 5432/Redis 6379, URL chứa user:pass@) trên cả Zabbix và SMTP', () => {
    const ssrfUrls = [
      'http://169.254.169.254/latest/meta-data',
      'http://0.0.0.0/zabbix',
      'http://[::]/zabbix',
      'http://metadata.google.internal/zabbix',
      'http://127.0.0.1:5432/zabbix',
      'http://localhost:6379/zabbix',
      'http://admin:secret@192.168.1.20/zabbix',
    ];
    for (const badUrl of ssrfUrls) {
      expect(
        cauHinhZabbixSchema.safeParse({
          zabbixUrl: badUrl,
          dashboardId: '1',
          cheDoXacThuc: 'API_TOKEN',
          biMat: 'token-123',
        }).success,
      ).toBe(false);
    }

    // Cho phep LAN IP chuan cua benh vien
    expect(
      cauHinhZabbixSchema.safeParse({
        zabbixUrl: 'http://192.168.1.20/zabbix',
        dashboardId: '1',
        cheDoXacThuc: 'API_TOKEN',
        biMat: 'token-123',
      }).success,
    ).toBe(true);

    // Chan SSRF metadata IP tren SMTP host
    expect(
      capNhatSmtpSchema.safeParse({
        smtpHost: '169.254.169.254',
        smtpPort: 465,
        smtpSecure: true,
        smtpUser: 'cntt@bv.test',
        appPassword: 'abcd efgh ijkl mnop',
      }).success,
    ).toBe(false);
  });

  it('3. [CauHinh Cross-Module Guard & Cache Sync] Chặn ghi giá trị sai kiểu cho khóa ZABBIX_*/DVCNTT_* qua /cau-hinh và tự động xóa cache Giám sát khi đổi cấu hình Zabbix', async () => {
    const actor = makeActor();
    const xoaCacheSpy = vi.fn();
    const store = new Map<string, string>([
      ['ZABBIX_ENABLED', 'true'],
      ['ZABBIX_AUTH_MODE', 'API_TOKEN'],
      ['ZABBIX_DASHBOARD_ID', '1'],
      ['DVCNTT_SMTP_PORT', '465'],
      ['DVCNTT_REMINDER_TIME_HHMM', '08:00'],
    ]);

    const mockPrisma = {
      cauHinhHeThong: {
        upsert: vi.fn().mockResolvedValue({}),
        findMany: vi.fn().mockResolvedValue([]),
        findUnique: vi.fn(async ({ where }: { where: { khoaCauHinh: string } }) => {
          const val = store.get(where.khoaCauHinh);
          return val !== undefined
            ? { id: `id-${where.khoaCauHinh}`, khoaCauHinh: where.khoaCauHinh, giaTri: val }
            : null;
        }),
        update: vi.fn(async ({ where, data }: { where: { khoaCauHinh: string }; data: { giaTri: string } }) => {
          store.set(where.khoaCauHinh, data.giaTri);
          return { id: `id-${where.khoaCauHinh}`, khoaCauHinh: where.khoaCauHinh, giaTri: data.giaTri };
        }),
      },
    };

    const cauHinhSvc = new CauHinhService(
      mockPrisma as never,
      { ghi: vi.fn().mockResolvedValue(undefined) } as never,
      { xoaCacheCongKhai: xoaCacheSpy } as never,
    );

    await expect(
      cauHinhSvc.capNhat('ZABBIX_ENABLED', 'not-a-bool', actor, { ip: null, requestId: null }),
    ).rejects.toThrow(BadRequestException);

    await expect(
      cauHinhSvc.capNhat('ZABBIX_AUTH_MODE', 'INVALID_MODE', actor, { ip: null, requestId: null }),
    ).rejects.toThrow(BadRequestException);

    await expect(
      cauHinhSvc.capNhat('DVCNTT_SMTP_PORT', '99999', actor, { ip: null, requestId: null }),
    ).rejects.toThrow(BadRequestException);

    await expect(
      cauHinhSvc.capNhat('DVCNTT_REMINDER_TIME_HHMM', '25:99', actor, { ip: null, requestId: null }),
    ).rejects.toThrow(BadRequestException);

    await cauHinhSvc.capNhat('ZABBIX_ENABLED', 'false', actor, { ip: null, requestId: null });
    expect(xoaCacheSpy).toHaveBeenCalledTimes(1);
  });

  it('4. [Audit Sanitizer & DichVuCntt Scope Guard] Ẩn sạch biMat/apiToken/zabbixPassword trong loaiBoDuLieuNhayCam và chặn tài khoản phạm vi Khoa phòng tạo/sửa/xóa dịch vụ hệ thống cấp Toàn bệnh viện', async () => {
    const cleaned = loaiBoDuLieuNhayCam({
      zabbixUrl: 'http://192.168.1.20/zabbix',
      biMat: 'super-secret-zabbix-token',
      apiToken: 'raw-api-token',
      zabbixPassword: 'raw-zabbix-password',
      zabbixSecretEnc: 'v1:aa:bb:cc',
    }) as Record<string, unknown>;

    expect(cleaned['zabbixUrl']).toBe('http://192.168.1.20/zabbix');
    expect(cleaned['biMat']).toBeUndefined();
    expect(cleaned['apiToken']).toBeUndefined();
    expect(cleaned['zabbixPassword']).toBeUndefined();
    expect(cleaned['zabbixSecretEnc']).toBeUndefined();

    const deptActor = makeActor({
      phamViDuLieu: PHAM_VI_DU_LIEU.THEO_KHOA_PHONG,
      khoaPhongIds: [KP_ALLOWED],
    });

    const mockDvPrisma = {
      danhMucDichVuCntt: {
        findFirst: vi.fn().mockResolvedValue({
          id: DM_ID,
          tenDichVu: 'Chữ ký số HSM',
          truongThongTin: [],
          ngayLuuTru: null,
        }),
      },
      dichVuHeThongCntt: {
        findFirst: vi.fn().mockResolvedValue({
          id: 'ht-global-1',
          danhMucDichVuId: DM_ID,
          khoaPhongId: null,
          donViSuDung: 'Toàn bệnh viện',
          tenDoiTuong: 'Cổng BHYT Toàn viện',
          thongTinQuanLy: 'CERT-BV-01',
          ngayLuuTru: null,
          khoaPhong: null,
          lichSuGiaHan: [],
        }),
      },
    };

    const dvSvc = new DichVuCnttService(
      mockDvPrisma as never,
      new ConfigService({}),
      {} as never,
      { ghi: vi.fn() } as never,
      {} as never,
    );

    // User THEO_KHOA_PHONG khong duoc tao dich vu he thong cap Toan benh vien (khoaPhongId = null)
    await expect(
      dvSvc.taoDichVuHeThong(
        {
          danhMucDichVuId: DM_ID,
          khoaPhongId: null,
          donViSuDung: 'Toàn bệnh viện',
          tenDoiTuong: 'Máy chủ PACS Toàn viện',
          thongTinQuanLy: 'PACS-01',
          daKichHoat: true,
          nguoiPhuTrach: '',
          emailThongBao: [],
          giaTriTruong: {},
        },
        deptActor,
        { ip: null, requestId: null },
      ),
    ).rejects.toThrow(ForbiddenException);

    // User THEO_KHOA_PHONG khong duoc sua/xoa dich vu he thong cap Toan benh vien (khoaPhongId = null)
    await expect(
      dvSvc.capNhatDichVuHeThong(
        'ht-global-1',
        { tenDoiTuong: 'Sửa trái phép' },
        deptActor,
        { ip: null, requestId: null },
      ),
    ).rejects.toThrow(ForbiddenException);
  });

  it('5. [Zabbix Non-Auth RPC Error Isolation] Lỗi tham số JSON-RPC -32602 trên dashboard.get không bị nhận nhầm thành lỗi xác thực LOI_XAC_THUC', async () => {
    rpcMode = 'INVALID_PARAMS_ON_DASHBOARD';
    try {
      const cfg = new ConfigService({
        APP_ENCRYPTION_KEY: '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef',
        ZABBIX_URL: mockZabbixUrl,
        ZABBIX_DASHBOARD_ID: '999',
        ZABBIX_API_TOKEN: 'valid-token',
      });
      const svc = new GiamSatService(
        cfg,
        { cauHinhHeThong: { findMany: vi.fn().mockResolvedValue([]) } } as never,
        new EncryptionService(cfg),
        { ghi: vi.fn() } as never,
      );

      const tongQuan = await svc.layTongQuanZabbix(true);
      expect(tongQuan.trangThai).toBe('KET_NOI');
      expect(tongQuan.tenDashboard).toBeNull();
      expect(tongQuan.chiSo?.tongHost).toBe(1);
    } finally {
      rpcMode = 'EXPIRED_TOKEN_VALID_USER';
    }
  });
});

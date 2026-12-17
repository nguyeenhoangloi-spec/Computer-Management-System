import {
  BadRequestException,
  Body,
  Controller,
  Get,
  HttpException,
  type INestApplication,
  MiddlewareConsumer,
  Module,
  NestModule,
  NotFoundException,
  Post,
  Query,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { APP_FILTER, APP_INTERCEPTOR } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import { Prisma } from '@prisma/client';
import { MA_QUYEN, PHAM_VI_DU_LIEU } from '@qltsbv/types';
import cookieParser from 'cookie-parser';
import ExcelJS from 'exceljs';
import path from 'node:path';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { AuditLogService } from './common/audit/audit-log.service';
import { Public, type NguoiDungXacThuc } from './common/decorators/auth.decorators';
import { GlobalExceptionFilter } from './common/filters/global-exception.filter';
import { RequestIdInterceptor } from './common/interceptors/request-id.interceptor';
import { RequestContextMiddleware } from './common/middleware/request-context.middleware';
import { EncryptionService } from './common/security/encryption.service';
import { PasswordService } from './common/security/password.service';
import { loaiBoDuLieuNhayCam } from './common/security/sanitize.util';
import { CauHinhService } from './modules/cau-hinh/cau-hinh.module';
import { MayTinhExcelService } from './modules/may-tinh/may-tinh-excel.service';
import { MayTinhService } from './modules/may-tinh/may-tinh.service';
import { NguoiDungService } from './modules/nguoi-dung/nguoi-dung.service';
import { ThietBiCnttService } from './modules/thiet-bi-cntt/thiet-bi-cntt.service';
import { XacThucService } from './modules/xac-thuc/xac-thuc.service';

const USER_ID = '11111111-1111-4111-8111-111111111111';
const SESSION_ID = '22222222-2222-4222-8222-222222222222';
const KP_ALLOWED = '33333333-3333-4333-8333-333333333333';
const KP_FORBIDDEN = '44444444-4444-4444-8444-444444444444';

function makeActor(overrides: Partial<NguoiDungXacThuc> = {}): NguoiDungXacThuc {
  return {
    id: USER_ID,
    phienId: SESSION_ID,
    tenDangNhap: 'quantri.chaos',
    hoTen: 'Quản trị Chaos',
    email: 'chaos@qltsbv.test',
    chucDanh: 'Kỹ thuật viên',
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

@Controller('chaos-probe')
class ChaosProbeController {
  @Public()
  @Get('search')
  search(
    @Query('timKiem') timKiem: string | undefined,
    @Query('khoaPhongIds') khoaPhongIds: string | undefined,
  ) {
    return {
      timKiem: timKiem?.trim() ?? null,
      khoaPhongIds: khoaPhongIds ? khoaPhongIds.split(',') : [],
    };
  }

  @Public()
  @Post('echo')
  echo(@Body() body: Record<string, unknown>) {
    return body;
  }

  @Public()
  @Get('prisma-error')
  prismaError(@Query('code') code: string) {
    if (code === 'UNKNOWN') {
      throw new Prisma.PrismaClientUnknownRequestError('FATAL: terminating connection', {
        clientVersion: '6.19.3',
      });
    }
    throw new Prisma.PrismaClientKnownRequestError('Simulated DB failure', {
      code,
      clientVersion: '6.19.3',
    });
  }

  @Public()
  @Get('multer-error')
  multerError(@Query('msg') msg: string) {
    throw new BadRequestException(msg);
  }
}

describe('Chaos, Multi-Variable Fuzzing & Self-Healing Recovery Suite', () => {
  let app: INestApplication;

  beforeAll(async () => {
    @Module({
      controllers: [ChaosProbeController],
      providers: [
        { provide: APP_INTERCEPTOR, useClass: RequestIdInterceptor },
        { provide: APP_FILTER, useClass: GlobalExceptionFilter },
      ],
    })
    class ChaosTestModule implements NestModule {
      configure(consumer: MiddlewareConsumer): void {
        consumer.apply(RequestContextMiddleware).forRoutes('*');
      }
    }

    const mod = await Test.createTestingModule({ imports: [ChaosTestModule] }).compile();
    app = mod.createNestApplication();
    app.use(cookieParser());
    app.setGlobalPrefix('api/v1');
    await app.init();
  });

  afterAll(async () => {
    await app?.close();
  });

  it('1. Chặn HTTP Parameter Pollution (?a=1&a=2), qs Object Injection (?timKiem[ne]=1) và lọc sạch ký tự Null-Byte \\u0000', async () => {
    // Array query pollution: khong duoc crash 500 .trim is not a function
    const arrRes = await request(app.getHttpServer()).get(
      '/api/v1/chaos-probe/search?timKiem=dell&timKiem=hp&khoaPhongIds=id1&khoaPhongIds=id2',
    );
    expect(arrRes.status).toBe(200);
    expect(arrRes.body.duLieu.timKiem).toBe('hp');
    expect(arrRes.body.duLieu.khoaPhongIds).toEqual(['id1', 'id2']);

    // Nested object query injection (?timKiem[ne]=admin) -> phai bi chan 400
    const objRes = await request(app.getHttpServer()).get(
      '/api/v1/chaos-probe/search?timKiem[ne]=admin',
    );
    expect(objRes.status).toBe(400);
    expect(objRes.body.maLoi).toBe('DU_LIEU_KHONG_HOP_LE');

    // Null-byte \u0000 trong JSON body va query -> phai duoc loc sach truoc khi xuong PostgreSQL
    const nullByteRes = await request(app.getHttpServer())
      .post('/api/v1/chaos-probe/echo')
      .send({ tenMay: 'PC-\u0000-KKB', nested: ['A\u0000B'] });
    expect(nullByteRes.status).toBe(201);
    expect(nullByteRes.body.duLieu).toEqual({
      tenMay: 'PC--KKB',
      nested: ['AB'],
    });
  });

  it('2. Chống khóa nhầm đa Tab khi đua Refresh Token đồng thời (Grace Window 5s), nhưng vẫn thu hồi toàn bộ phiên nếu khác IP hoặc token thực sự bị đánh cắp', async () => {
    const pw = new PasswordService();
    const jwt = new JwtService();
    const cfg = new ConfigService({
      JWT_ACCESS_SECRET: 'A'.repeat(40),
      JWT_REFRESH_SECRET: 'B'.repeat(40),
      APP_ENCRYPTION_KEY: '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef',
    });

    const initialRt = await jwt.signAsync(
      { sub: USER_ID, sid: SESSION_ID, typ: 'refresh', jti: 'jti-init' },
      { secret: 'B'.repeat(40), expiresIn: '1h' },
    );
    let currentDbHash = pw.bamTokenSha256(initialRt);
    let sessionRevokedAt: Date | null = null;

    const thuHoiTatCaMock = vi.fn(async () => {
      sessionRevokedAt = new Date();
    });

    const mockRepo = {
      timPhienTheoId: vi.fn(async () => ({
        id: SESSION_ID,
        nguoiDungId: USER_ID,
        daThuHoiLuc: sessionRevokedAt,
        refreshTokenHash: currentDbHash,
        ghiNho: false,
        hetHanLuc: new Date(Date.now() + 3600_000),
      })),
      timNguoiDungTheoId: vi.fn(async () => ({
        id: USER_ID,
        tenDangNhap: 'bacsi.multitab',
        hoTen: 'BS Đa Tab',
        email: 'bs@bv.test',
        chucDanh: null,
        dangHoatDong: true,
        daKhoa: false,
        khoaDenLuc: null,
        ngayLuuTru: null,
        mfaDaBat: false,
        buocDoiMatKhau: false,
        phamViDuLieu: 'TOAN_BENH_VIEN',
        vaiTro: [],
        quyenRieng: [],
        phamViKhoaPhong: [],
      })),
      capNhatXoayVongRefreshToken: vi.fn(async (_id: string, nextHash: string) => {
        currentDbHash = nextHash;
      }),
      thuHoiTatCaPhienCuaNguoiDung: thuHoiTatCaMock,
    };

    const svc = new XacThucService(
      mockRepo as never,
      pw,
      new EncryptionService(cfg),
      jwt,
      cfg,
      { ghi: vi.fn().mockResolvedValue(undefined) } as never,
    );

    // 2 Tab cung gui initialRt lech nhau 15ms (Tab 1 vua xoay vong xong thi Tab 2 bay toi tu cung IP 10.20.1.15)
    // -> Ca 2 deu thanh cong nho Grace Window 5s, KHONG thu hoi phien!
    const tab1 = await svc.lamMoiPhien(initialRt, { ip: '10.20.1.15', requestId: 'req-tab-1' });
    const tab2 = await svc.lamMoiPhien(initialRt, { ip: '10.20.1.15', requestId: 'req-tab-2' });

    expect(tab1.nguoiDung.tenDangNhap).toBe('bacsi.multitab');
    expect(tab2.nguoiDung.tenDangNhap).toBe('bacsi.multitab');
    expect(thuHoiTatCaMock).not.toHaveBeenCalled();

    // Ke tan cong tu IP khac (192.168.99.99) phat lai initialRt -> PHAI bi chan 401 va thu hoi toan bo phien!
    await expect(
      svc.lamMoiPhien(initialRt, { ip: '192.168.99.99', requestId: 'req-attacker' }),
    ).rejects.toThrow(UnauthorizedException);
    expect(thuHoiTatCaMock).toHaveBeenCalledWith(
      USER_ID,
      'PHAT_HIEN_TAI_SU_DUNG_REFRESH_TOKEN',
    );
  });

  it('3. Cô lập lỗi ghi AuditLog (không làm hỏng giao dịch chính), cắt chuỗi quá dài và chống đệ quy vòng / BigInt / rò rỉ khóa bí mật', async () => {
    const circular: Record<string, unknown> = {
      maTaiSan: 'MT-01',
      soLuongLon: BigInt('9007199254740993'),
      giaTriDecimal: { toJSON: () => '15500000.00' },
      csrfToken: 'bi-mat-csrf',
      secretThuCong: 'JBSWY3DP',
      otpauthUrl: 'otpauth://totp/secret',
    };
    circular['self'] = circular;

    const sanitized = loaiBoDuLieuNhayCam(circular) as Record<string, unknown>;
    expect(sanitized['maTaiSan']).toBe('MT-01');
    expect(sanitized['soLuongLon']).toBe('9007199254740993');
    expect(sanitized['giaTriDecimal']).toBe('15500000.00');
    expect(sanitized['csrfToken']).toBeUndefined();
    expect(sanitized['secretThuCong']).toBeUndefined();
    expect(sanitized['otpauthUrl']).toBeUndefined();
    expect(sanitized['self']).toBe('[THAM_CHIEU_VONG]');

    const createAuditMock = vi
      .fn()
      .mockResolvedValueOnce({})
      .mockRejectedValueOnce(new Error('Disk full on audit table'));
    const auditSvc = new AuditLogService({
      nhatKyHoatDong: { create: createAuditMock },
    } as never);

    // 1. Tu dong cat gon chuoi vuot qua gioi han VarChar cua DB
    await auditSvc.ghi({
      tenNguoiThucHien: 'X'.repeat(250),
      hanhDong: 'H'.repeat(150),
      doiTuong: 'D'.repeat(150),
      doiTuongId: 'I'.repeat(150),
      requestId: 'R'.repeat(150),
      diaChiIp: '1'.repeat(120),
      duLieuSau: circular,
    });
    const insertedData = createAuditMock.mock.calls[0]?.[0]?.data;
    expect(insertedData.tenNguoiThucHien.length).toBeLessThanOrEqual(120);
    expect(insertedData.hanhDong.length).toBeLessThanOrEqual(80);
    expect(insertedData.requestId.length).toBeLessThanOrEqual(80);
    expect(insertedData.diaChiIp.length).toBeLessThanOrEqual(64);

    // 2. Khi DB nhat ky gap su co tam thoi -> KHONG duoc nem loi lam sap luong nghiep vu da commit
    await expect(
      auditSvc.ghi({
        tenNguoiThucHien: 'admin',
        hanhDong: 'CAP_NHAT',
        doiTuong: 'MAY_TINH',
      }),
    ).resolves.toBeUndefined();
  });

  it('4. Chống bom tham số Argon2 PHC hỏng/quá lớn và xử lý êm dữ liệu MFA mã hóa bị lỗi khóa', async () => {
    const pw = new PasswordService();
    await expect(
      pw.kiemTraMatKhau('test', '$argon2id$v=19$m=NaN,t=NaN,p=NaN$AAAA$BBBB'),
    ).resolves.toBe(false);
    await expect(
      pw.kiemTraMatKhau('test', '$argon2id$v=19$m=999999999,t=999,p=255$c2FsdHNhbHQ$aGFzaGhhc2g='),
    ).resolves.toBe(false);

    const cfg = new ConfigService({
      JWT_ACCESS_SECRET: 'A'.repeat(40),
      JWT_REFRESH_SECRET: 'B'.repeat(40),
      APP_ENCRYPTION_KEY: '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef',
    });
    const realHash = await pw.bamMatKhau('BenhVien@2026!');
    const mockRepo = {
      timNguoiDungTheoTenDangNhap: vi.fn().mockResolvedValue({
        id: USER_ID,
        tenDangNhap: 'user.corruptmfa',
        hoTen: 'Corrupt MFA',
        email: 'mfa@bv.test',
        matKhauHash: realHash,
        dangHoatDong: true,
        daKhoa: false,
        khoaDenLuc: null,
        soLanDangNhapSai: 0,
        ngayLuuTru: null,
        mfaDaBat: true,
        mfaBiMatMaHoa: 'v1:0011:2233:corrupted_hex',
        vaiTro: [],
        quyenRieng: [],
        phamViKhoaPhong: [],
      }),
      timNguoiDungTheoId: vi.fn().mockResolvedValue({
        id: USER_ID,
        mfaDaBat: true,
        mfaBiMatMaHoa: 'v1:0011:2233:corrupted_hex',
      }),
    };
    const svc = new XacThucService(
      mockRepo as never,
      pw,
      new EncryptionService(cfg),
      new JwtService(),
      cfg,
      { ghi: vi.fn() } as never,
    );

    await expect(
      svc.dangNhap(
        { tenDangNhap: 'user.corruptmfa', matKhau: 'BenhVien@2026!', maMfa: '123456' },
        { ip: '127.0.0.1', userAgent: 'vitest', requestId: 'req-mfa' },
      ),
    ).rejects.toThrow(HttpException);

    await expect(
      svc.xacNhanBatMfa(USER_ID, 'user.corruptmfa', '123456', { ip: null, requestId: null }),
    ).rejects.toThrow(HttpException);
  });

  it('5. Chặn tấn công IDOR ghi đè tài sản khoa khác qua Excel, bắt trùng maMayTinh/serialNumber ngay khi kiểm tra và không lộ SQL thô', async () => {
    const wb = new ExcelJS.Workbook();
    const ws = wb.addWorksheet('MayTinh');
    ws.columns = [
      { header: 'maTaiSan', key: 'maTaiSan' },
      { header: 'maMayTinh', key: 'maMayTinh' },
      { header: 'tenMay', key: 'tenMay' },
      { header: 'hostname', key: 'hostname' },
      { header: 'serialNumber', key: 'serialNumber' },
      { header: 'maKhoaPhong', key: 'maKhoaPhong' },
    ];
    // Dong 2 & 3 trung maMayTinh va serialNumber trong cung file
    ws.addRow({
      maTaiSan: 'MT-BV-0901',
      maMayTinh: 'PC-DUP-01',
      tenMay: 'PC-1',
      hostname: 'BV-1',
      serialNumber: 'SN-DUP-01',
      maKhoaPhong: 'KNH',
    });
    ws.addRow({
      maTaiSan: 'MT-BV-0902',
      maMayTinh: 'PC-DUP-01',
      tenMay: 'PC-2',
      hostname: 'BV-2',
      serialNumber: 'SN-DUP-01',
      maKhoaPhong: 'KNH',
    });
    const buf = Buffer.from(await wb.xlsx.writeBuffer());

    const taiSanUpdateMock = vi.fn();
    const mockPrisma = {
      khoaPhong: {
        findMany: vi.fn().mockResolvedValue([
          { id: KP_ALLOWED, maKhoaPhong: 'KNH', coSoId: 'cs-1' },
          { id: KP_FORBIDDEN, maKhoaPhong: 'HSCC', coSoId: 'cs-1' },
        ]),
      },
      taiSan: {
        findMany: vi.fn().mockResolvedValue([
          {
            maTaiSan: 'MT-BV-0901',
            serialNumber: 'SN-EXISTING',
            khoaPhongId: KP_FORBIDDEN,
            khoaPhong: { coSoId: 'cs-1' },
          },
        ]),
        findUnique: vi.fn().mockResolvedValue({
          id: 'ts-forbidden',
          maTaiSan: 'MT-BV-0901',
          khoaPhongId: KP_FORBIDDEN,
          khoaPhong: { coSoId: 'cs-1' },
          mayTinh: { id: 'mt-forbidden' },
        }),
        update: taiSanUpdateMock,
        create: vi.fn(),
      },
      mayTinh: {
        findMany: vi.fn().mockResolvedValue([]),
      },
      nhomTaiSan: {
        findFirst: vi.fn().mockResolvedValue({ id: 'nhom-mt' }),
      },
      $transaction: vi.fn(async (cb: (tx: unknown) => Promise<unknown>) =>
        cb({ taiSan: { update: taiSanUpdateMock }, mayTinh: { update: vi.fn() } }),
      ),
    };

    const scopedUser = makeActor({
      phamViDuLieu: PHAM_VI_DU_LIEU.THEO_KHOA_PHONG,
      khoaPhongIds: [KP_ALLOWED],
    });
    const excelSvc = new MayTinhExcelService(
      mockPrisma as never,
      { ghi: vi.fn().mockResolvedValue(undefined) } as never,
    );

    const preview = await excelSvc.kiemTraNhapExcel(buf, scopedUser);
    // Dong 2 phai bi chan vi MT-BV-0901 dang thuoc khoa HSCC (ngoai pham vi KNH cua user)
    expect(preview.danhSachXemTruoc[0]?.hopLe).toBe(false);
    // Dong 3 phai bi chan vi trung maMayTinh va serialNumber ngay trong tep Excel
    expect(preview.danhSachXemTruoc[1]?.hopLe).toBe(false);
    expect(preview.danhSachXemTruoc[1]?.loi.join(' ')).toMatch(/maMayTinh|mã máy tính/i);

    const exec = await excelSvc.thucHienNhapExcel(buf, true, scopedUser, {
      ip: null,
      requestId: null,
    });
    expect(exec.daCapNhatGhiDe).toBe(0);
    expect(taiSanUpdateMock).not.toHaveBeenCalled();
  });

  it('6. Chặn vi phạm bất biến phần cứng/số lượng/cấu hình hệ thống tràn Date và tài khoản đã lưu trữ mềm', async () => {
    const actor = makeActor();

    // 6a. MayTinhService: conTrongGb > dungLuongGb & hanBaoHanh < ngayMua -> 400
    const mtPrisma = {
      khoaPhong: { findUnique: vi.fn().mockResolvedValue({ id: KP_ALLOWED, coSoId: 'cs-1' }) },
      taiSan: { findUnique: vi.fn().mockResolvedValue(null), findFirst: vi.fn().mockResolvedValue(null) },
      mayTinh: { findUnique: vi.fn().mockResolvedValue(null) },
    };
    const mtSvc = new MayTinhService(mtPrisma as never, { ghi: vi.fn() } as never);

    await expect(
      mtSvc.taoMoi(
        {
          maTaiSan: 'MT-INV-01',
          maMayTinh: 'PC-INV-01',
          tenMay: 'PC-INV',
          hostname: 'BV-INV',
          loaiMay: 'MAY_BAN',
          khoaPhongId: KP_ALLOWED,
          trangThai: 'DANG_SU_DUNG',
          mucDoQuanTrong: 'TRUNG_BINH',
          oCung: [{ tenOCung: 'SSD', loaiOCung: 'SSD', dungLuongGb: 256, conTrongGb: 512 }],
        },
        actor,
        { ip: null, requestId: null },
      ),
    ).rejects.toThrow(BadRequestException);

    await expect(
      mtSvc.taoMoi(
        {
          maTaiSan: 'MT-INV-02',
          maMayTinh: 'PC-INV-02',
          tenMay: 'PC-INV-2',
          hostname: 'BV-INV-2',
          loaiMay: 'MAY_BAN',
          khoaPhongId: KP_ALLOWED,
          trangThai: 'DANG_SU_DUNG',
          mucDoQuanTrong: 'TRUNG_BINH',
          ngayMua: '2026-10-10T00:00:00.000Z',
          hanBaoHanh: '2025-01-01T00:00:00.000Z',
        },
        actor,
        { ip: null, requestId: null },
      ),
    ).rejects.toThrow(BadRequestException);

    // 6b. ThietBiCnttService: soLuongHong > soLuongBanGiao -> 400
    const cnttSvc = new ThietBiCnttService({} as never, { ghi: vi.fn() } as never);
    await expect(
      cnttSvc.taoMoi(
        {
          tenThietBi: 'Switch 24 port',
          nhomThietBi: 'HA_TANG_CNTT',
          soLuongBanGiao: 2,
          soLuongThucTe: 2,
          soLuongHong: 5,
        },
        actor,
        { ip: null, requestId: null },
      ),
    ).rejects.toThrow(BadRequestException);

    // 6c. CauHinhService: CANH_BAO_BAO_HANH_NGAY qua lon lam tran Date hoac KHOA_TAI_KHOAN_SO_LAN_SAI < 3 -> 400
    const cfgPrisma = {
      cauHinhHeThong: {
        upsert: vi.fn().mockResolvedValue({}),
        findUnique: vi.fn().mockImplementation(({ where }: { where: { khoaCauHinh: string } }) =>
          Promise.resolve({ id: 'cfg-1', khoaCauHinh: where.khoaCauHinh, giaTri: '60' }),
        ),
        update: vi.fn(),
      },
    };
    const cfgSvc = new CauHinhService(cfgPrisma as never, { ghi: vi.fn() } as never);
    await expect(
      cfgSvc.capNhat('CANH_BAO_BAO_HANH_NGAY', '999999999', actor, { ip: null, requestId: null }),
    ).rejects.toThrow(BadRequestException);
    await expect(
      cfgSvc.capNhat('KHOA_TAI_KHOAN_SO_LAN_SAI', '1', actor, { ip: null, requestId: null }),
    ).rejects.toThrow(BadRequestException);

    // 6d. NguoiDungService.capNhat: tai khoan da luu tru mem -> 404
    const ndSvc = new NguoiDungService(
      {
        nguoiDung: {
          findUnique: vi.fn().mockResolvedValue({
            id: 'u-archived',
            ngayLuuTru: new Date(),
            vaiTro: [],
            phamViKhoaPhong: [],
          }),
        },
      } as never,
      new PasswordService(),
      { ghi: vi.fn() } as never,
    );
    await expect(
      ndSvc.capNhat('u-archived', { hoTen: 'Tên mới' }, actor, { ip: null, requestId: null }),
    ).rejects.toThrow(NotFoundException);
  });

  it('7. Ánh xạ chuẩn xác các kịch bản sập/nghẽn/deadlock CSDL (P1001, P2024, P2034, Unknown) và lỗi Multer sang tiếng Việt', async () => {
    const p1001 = await request(app.getHttpServer()).get(
      '/api/v1/chaos-probe/prisma-error?code=P1001',
    );
    expect(p1001.status).toBe(503);
    expect(p1001.body.maLoi).toBe('CSDL_MAT_KET_NOI');

    const p2024 = await request(app.getHttpServer()).get(
      '/api/v1/chaos-probe/prisma-error?code=P2024',
    );
    expect(p2024.status).toBe(503);
    expect(p2024.body.maLoi).toBe('CSDL_QUA_TAI');

    const p2034 = await request(app.getHttpServer()).get(
      '/api/v1/chaos-probe/prisma-error?code=P2034',
    );
    expect(p2034.status).toBe(409);
    expect(p2034.body.maLoi).toBe('XUNG_DOT_DONG_THOI');

    const pUnknown = await request(app.getHttpServer()).get(
      '/api/v1/chaos-probe/prisma-error?code=UNKNOWN',
    );
    expect(pUnknown.status).toBe(503);
    expect(pUnknown.body.maLoi).toBe('CSDL_TAM_GIAN_DOAN');
    expect(pUnknown.body.thongDiep).not.toMatch(/FATAL/i);

    const badMulter = await request(app.getHttpServer()).get(
      '/api/v1/chaos-probe/multer-error?msg=Unexpected%20field',
    );
    expect(badMulter.status).toBe(400);
    expect(badMulter.body.maLoi).toBe('TEP_TAI_LEN_KHONG_HOP_LE');
    expect(badMulter.body.thongDiep).not.toMatch(/Unexpected field/i);
  });

  it('8. api-client.ts tự phục hồi lỗi tạm thời 503 cho GET (không retry POST tránh ghi trùng) và tự ngắt khi treo socket quá timeoutMs', async () => {
    const webModulePath = path.resolve(
      __dirname,
      '../../qltsbv-web/src/lib/api-client.ts',
    );
    const apiClient = (await import(webModulePath)) as {
      ApiClientError: new (...args: unknown[]) => Error & { status: number; maLoi: string };
      goiApi: <T>(
        path: string,
        options?: RequestInit & { boQuaHopThoai403?: boolean; timeoutMs?: number },
      ) => Promise<T>;
    };

    const origFetch = globalThis.fetch;
    try {
      // 8a. GET gap 503 tam thoi -> tu thu lai 1 lan va thanh cong
      let getCalls = 0;
      globalThis.fetch = vi.fn(async () => {
        getCalls++;
        if (getCalls === 1) {
          return new Response(
            JSON.stringify({
              thanhCong: false,
              maLoi: 'CSDL_TAM_GIAN_DOAN',
              thongDiep: 'Tạm gián đoạn',
            }),
            { status: 503, headers: { 'content-type': 'application/json' } },
          );
        }
        return new Response(
          JSON.stringify({ thanhCong: true, duLieu: { recovered: true } }),
          { status: 200, headers: { 'content-type': 'application/json' } },
        );
      }) as typeof fetch;

      const recovered = await apiClient.goiApi<{ recovered: boolean }>('/khoa-phong');
      expect(recovered.recovered).toBe(true);
      expect(getCalls).toBe(2);

      // 8b. POST gap 503 -> KHONG duoc tu dong retry (tranh tao trung ban ghi)
      let postCalls = 0;
      globalThis.fetch = vi.fn(async () => {
        postCalls++;
        return new Response(
          JSON.stringify({
            thanhCong: false,
            maLoi: 'CSDL_TAM_GIAN_DOAN',
            thongDiep: 'Tạm gián đoạn',
          }),
          { status: 503, headers: { 'content-type': 'application/json' } },
        );
      }) as typeof fetch;

      await expect(
        apiClient.goiApi('/may-tinh', { method: 'POST', body: '{}' }),
      ).rejects.toThrow();
      expect(postCalls).toBe(1);

      // 8c. Socket bi treo qua timeoutMs -> tu ngat voi 408 YEU_CAU_HET_THOI_GIAN
      globalThis.fetch = vi.fn(
        (_input: RequestInfo | URL, init?: RequestInit) =>
          new Promise<Response>((_resolve, reject) => {
            init?.signal?.addEventListener('abort', () => {
              const abortErr = new Error('The operation was aborted');
              abortErr.name = 'AbortError';
              reject(abortErr);
            });
          }),
      ) as typeof fetch;

      let timeoutErr: unknown;
      try {
        await apiClient.goiApi('/tong-quan/dashboard', { timeoutMs: 40 });
      } catch (e) {
        timeoutErr = e;
      }
      expect(timeoutErr).toBeInstanceOf(apiClient.ApiClientError);
      expect((timeoutErr as { status: number; maLoi: string }).status).toBe(408);
      expect((timeoutErr as { maLoi: string }).maLoi).toBe('YEU_CAU_HET_THOI_GIAN');
    } finally {
      globalThis.fetch = origFetch;
    }
  });
});

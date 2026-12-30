import {
  CHE_DO_HIEN_THI_KHONG_CO_QUYEN,
  MA_QUYEN,
  MA_VAI_TRO,
  PHAM_VI_DU_LIEU,
} from '@qltsbv/types';
import ExcelJS from 'exceljs';
import { describe, expect, it, vi } from 'vitest';
import type { AuditLogService } from './common/audit/audit-log.service';
import type { NguoiDungXacThuc } from './common/decorators/auth.decorators';
import type { EncryptionService } from './common/security/encryption.service';
import type { PrismaService } from './common/prisma/prisma.service';
import { CauHinhService } from './modules/cau-hinh/cau-hinh.module';
import { DichVuCnttService } from './modules/dich-vu-cntt/dich-vu-cntt.service';
import { DichVuHeThongExcelService } from './modules/dich-vu-cntt/dich-vu-he-thong-excel.service';
import type { SmtpGmailService } from './modules/dich-vu-cntt/smtp-gmail.service';
import type { ConfigService } from '@nestjs/config';

const AUDIT_CTX = { ip: '127.0.0.1', requestId: 'req-wave11-attack' };

function makeActor(overrides: Partial<NguoiDungXacThuc> = {}): NguoiDungXacThuc {
  return {
    id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
    phienId: 'sid-wave11',
    tenDangNhap: 'canbo.khambenh',
    hoTen: 'Cán bộ Khoa Khám bệnh',
    email: 'kb@benhvien.test',
    chucDanh: 'Nhân viên phụ trách',
    mfaDaBat: false,
    buocDoiMatKhau: false,
    cheDoHienThiKhongCoQuyen: CHE_DO_HIEN_THI_KHONG_CO_QUYEN.AN,
    phamViDuLieu: PHAM_VI_DU_LIEU.THEO_KHOA_PHONG,
    vaiTro: [{ id: 'role-basic', maVaiTro: MA_VAI_TRO.QUAN_TRI_CO_BAN, tenVaiTro: 'Quản trị cơ bản' }],
    quyen: [MA_QUYEN.DICH_VU_CNTT_XEM, MA_QUYEN.DICH_VU_CNTT_QUAN_LY],
    quyenTuVaiTro: [],
    quyenRieng: [],
    khoaPhongIds: ['kp-kb'],
    coSoIds: ['cs-1'],
    khoaPhongPhamVi: [{ id: 'kp-kb', maKhoaPhong: 'KKB', tenKhoaPhong: 'Khoa Khám bệnh' }],
    coSoPhamVi: [],
    ...overrides,
  };
}

const MOCK_KHOA_PHONG = [
  { id: 'kp-kb', coSoId: 'cs-1', maKhoaPhong: 'KKB', tenKhoaPhong: 'Khoa Khám bệnh' },
  { id: 'kp-duoc', coSoId: 'cs-1', maKhoaPhong: 'KDU', tenKhoaPhong: 'Khoa Dược' },
  { id: 'kp-cs2', coSoId: 'cs-2', maKhoaPhong: 'KCS2', tenKhoaPhong: 'Khoa Khám Cơ sở 2' },
];

const MOCK_DANH_MUC_OFFICE = {
  id: '22222222-2222-4222-8222-222222222222',
  maKhoa: 'MICROSOFT_OFFICE',
  tenDichVu: 'Microsoft Office',
  dangSuDung: true,
  nguoiPhuTrachMacDinh: 'Phòng CNTT',
  emailThongBaoMacDinh: ['cntt@benhvien.test'],
};

interface ExistingSystemRecord {
  id: string;
  thongTinQuanLy: string;
  khoaPhongId: string | null;
  donViSuDung: string;
  tenDoiTuong?: string;
  chiTietPhu?: string | null;
  daKichHoat?: boolean;
  ngayBatDau: Date | null;
  ngayHetHan: Date | null;
  ghiChu?: string | null;
  giaTriTruong: Record<string, string>;
  khoaPhong: { id: string; coSoId: string | null; tenKhoaPhong: string } | null;
}

function createExcelAttackHarness(
  existingRecords: ExistingSystemRecord[] = [],
  danhMucOverride: Partial<typeof MOCK_DANH_MUC_OFFICE> = {},
) {
  const updatedPayloads: Array<{ id: string; data: Record<string, unknown> }> = [];
  const createdPayloads: Array<Record<string, unknown>> = [];
  const renewalHistoryPayloads: Array<Record<string, unknown>> = [];
  const auditPayloads: Array<Record<string, unknown>> = [];

  const mockPrisma = {
    $transaction: vi.fn(async (arg: unknown) => {
      if (typeof arg === 'function') {
        return (arg as (tx: unknown) => Promise<unknown>)(mockPrisma);
      }
      return arg;
    }),
    danhMucDichVuCntt: {
      findFirst: vi.fn(async () => ({ ...MOCK_DANH_MUC_OFFICE, ...danhMucOverride })),
    },
    khoaPhong: {
      findMany: vi.fn(async () => MOCK_KHOA_PHONG),
    },
    dichVuHeThongCntt: {
      findMany: vi.fn(async (args?: { where?: Record<string, unknown> }) => {
        const where = args?.where ?? {};
        const idFilter = where['id'] as { in?: string[] } | undefined;
        if (idFilter?.in) {
          return existingRecords.filter((r) => idFilter.in?.includes(r.id));
        }
        const kpIdFilter = where['khoaPhongId'] as { in?: string[] } | undefined;
        if (kpIdFilter?.in) {
          return existingRecords.filter(
            (r) => r.khoaPhongId !== null && kpIdFilter.in?.includes(r.khoaPhongId),
          );
        }
        const kpRelFilter = where['khoaPhong'] as { coSoId?: { in?: string[] } } | undefined;
        if (kpRelFilter?.coSoId?.in) {
          return existingRecords.filter(
            (r) =>
              r.khoaPhong?.coSoId !== null &&
              r.khoaPhong?.coSoId !== undefined &&
              kpRelFilter.coSoId?.in?.includes(r.khoaPhong.coSoId),
          );
        }
        return existingRecords;
      }),
      create: vi.fn(async (args: { data: Record<string, unknown> }) => {
        createdPayloads.push(args.data);
        return { id: `created-${createdPayloads.length}`, ...args.data };
      }),
      update: vi.fn(async (args: { where: { id: string }; data: Record<string, unknown> }) => {
        updatedPayloads.push({ id: args.where.id, data: args.data });
        return { id: args.where.id, ...args.data };
      }),
    },
    lichSuGiaHanDichVu: {
      create: vi.fn(async (args: { data: Record<string, unknown> }) => {
        renewalHistoryPayloads.push(args.data);
        return { id: `renewal-${renewalHistoryPayloads.length}`, ...args.data };
      }),
    },
  };

  const auditLog = {
    ghi: vi.fn(async (payload: Record<string, unknown>) => {
      auditPayloads.push(payload);
    }),
  };

  const service = new DichVuHeThongExcelService(
    mockPrisma as unknown as PrismaService,
    auditLog as unknown as AuditLogService,
  );

  return {
    service,
    mockPrisma,
    createdPayloads,
    updatedPayloads,
    renewalHistoryPayloads,
    auditPayloads,
  };
}

describe('Wave 11 — Tấn công đối kháng & hoàn thiện vận hành toàn hệ thống', () => {
  it('1. [IDOR HIJACK] chặn tài khoản phạm vi khoa phòng dùng Excel chiếm đoạt tài khoản đang thuộc khoa khác hoặc cấp Toàn bệnh viện', async () => {
    const { service, updatedPayloads } = createExcelAttackHarness([
      {
        id: 'rec-khoa-duoc',
        thongTinQuanLy: 'khoaduoc.office@bv.test',
        khoaPhongId: 'kp-duoc',
        donViSuDung: 'Khoa Dược',
        ngayBatDau: new Date('2026-01-01T00:00:00.000Z'),
        ngayHetHan: new Date('2027-01-01T00:00:00.000Z'),
        giaTriTruong: { goiBanQuyen: 'Office 365 A3' },
        khoaPhong: { id: 'kp-duoc', coSoId: 'cs-1', tenKhoaPhong: 'Khoa Dược' },
      },
      {
        id: 'rec-toan-vien',
        thongTinQuanLy: 'admin.global@bv.test',
        khoaPhongId: null,
        donViSuDung: 'Toàn bệnh viện',
        ngayBatDau: new Date('2026-01-01T00:00:00.000Z'),
        ngayHetHan: new Date('2027-01-01T00:00:00.000Z'),
        giaTriTruong: { goiBanQuyen: 'Office 365 E5' },
        khoaPhong: null,
      },
    ]);

    // Attacker ở Khoa Khám bệnh cố gán Display name = "Khoa Khám bệnh" cho Username của Khoa Dược & Toàn viện
    const csvAttack = [
      'Display name,Username,Licenses,Trạng thái,Máy đăng nhập',
      'Khoa Khám bệnh,khoaduoc.office@bv.test,Office 365 A3,Đang dùng,PC-KB-99',
      'Khoa Khám bệnh,admin.global@bv.test,Office 365 A3,Đang dùng,PC-KB-98',
    ].join('\r\n');

    const attacker = makeActor();
    const preview = await service.kiemTraNhapExcel(
      Buffer.from(csvAttack, 'utf8'),
      'attack-idor.csv',
      MOCK_DANH_MUC_OFFICE.id,
      attacker,
    );

    expect(preview.soCapNhat).toBe(0);
    expect(preview.soLoi).toBe(2);
    expect(preview.danhSachXemTruoc[0]?.trangThai).toBe('LOI');
    expect(preview.danhSachXemTruoc[1]?.trangThai).toBe('LOI');

    const execResult = await service.thucHienNhapExcel(
      Buffer.from(csvAttack, 'utf8'),
      'attack-idor.csv',
      MOCK_DANH_MUC_OFFICE.id,
      true,
      attacker,
      AUDIT_CTX,
    );
    expect(execResult.daCapNhat).toBe(0);
    expect(execResult.thatBai).toBe(2);
    expect(updatedPayloads).toHaveLength(0);
  });

  it('2. [FORMULA ERROR SENTINEL] chặn lỗi công thức Excel (#REF!, #N/A, #VALUE!) ở mọi cột dữ liệu để không lọt __EXCEL_FORMULA_ERROR__ vào CSDL', async () => {
    const wb = new ExcelJS.Workbook();
    const ws = wb.addWorksheet('Sheet1');
    ws.addRow([
      'Display name',
      'Username',
      'Tên đối tượng',
      'Licenses',
      'Trạng thái',
      'Máy đăng nhập',
      'Ghi chú',
    ]);

    // Dòng 2: lỗi công thức ở cột Máy đăng nhập
    const r2 = ws.addRow([
      'Khoa Khám bệnh',
      'valid01@bv.test',
      'Máy phòng khám 01',
      'Office 365 A3',
      'Đang dùng',
      '',
      'Bình thường',
    ]);
    r2.getCell(6).value = { formula: 'A1/0', result: { error: '#DIV/0!' } } as ExcelJS.CellValue;

    // Dòng 3: lỗi công thức ở cột Ghi chú
    const r3 = ws.addRow([
      'Khoa Khám bệnh',
      'valid02@bv.test',
      'Máy phòng khám 02',
      'Office 365 A3',
      'Đang dùng',
      'PC-KB-02',
      '',
    ]);
    r3.getCell(7).value = { formula: 'VLOOKUP(Z9,A1:B2,5,0)', result: { error: '#REF!' } } as ExcelJS.CellValue;

    const buf = Buffer.from(await wb.xlsx.writeBuffer());
    const rootActor = makeActor({
      phamViDuLieu: PHAM_VI_DU_LIEU.TOAN_BENH_VIEN,
      vaiTro: [{ id: 'role-root', maVaiTro: MA_VAI_TRO.ROOT, tenVaiTro: 'Root' }],
    });

    const { service, createdPayloads } = createExcelAttackHarness();
    const preview = await service.kiemTraNhapExcel(
      buf,
      'formula-errors.xlsx',
      MOCK_DANH_MUC_OFFICE.id,
      rootActor,
    );

    expect(preview.soLoi).toBe(2);
    expect(preview.soTaoMoi).toBe(0);
    expect(JSON.stringify(preview)).not.toContain('__EXCEL_FORMULA_ERROR__');

    await service.thucHienNhapExcel(
      buf,
      'formula-errors.xlsx',
      MOCK_DANH_MUC_OFFICE.id,
      true,
      rootActor,
      AUDIT_CTX,
    );
    expect(createdPayloads).toHaveLength(0);
  });

  it('3. [DOMAIN INVARIANT & RENEWAL HISTORY] chặn ngayHetHan < ngayBatDau và tự động ghi LichSuGiaHanDichVu khi gia hạn qua Excel', async () => {
    const rootActor = makeActor({
      phamViDuLieu: PHAM_VI_DU_LIEU.TOAN_BENH_VIEN,
      vaiTro: [{ id: 'role-root', maVaiTro: MA_VAI_TRO.ROOT, tenVaiTro: 'Root' }],
    });

    const { service, updatedPayloads, renewalHistoryPayloads } = createExcelAttackHarness([
      {
        id: 'rec-invalid-date',
        thongTinQuanLy: 'date-conflict@bv.test',
        khoaPhongId: 'kp-kb',
        donViSuDung: 'Khoa Khám bệnh',
        ngayBatDau: new Date('2026-06-15T00:00:00.000Z'),
        ngayHetHan: new Date('2027-06-15T00:00:00.000Z'),
        giaTriTruong: {},
        khoaPhong: { id: 'kp-kb', coSoId: 'cs-1', tenKhoaPhong: 'Khoa Khám bệnh' },
      },
      {
        id: 'rec-extend-date',
        thongTinQuanLy: 'renew-me@bv.test',
        khoaPhongId: 'kp-kb',
        donViSuDung: 'Khoa Khám bệnh',
        ngayBatDau: new Date('2026-01-10T00:00:00.000Z'),
        ngayHetHan: new Date('2027-01-10T00:00:00.000Z'),
        giaTriTruong: {},
        khoaPhong: { id: 'kp-kb', coSoId: 'cs-1', tenKhoaPhong: 'Khoa Khám bệnh' },
      },
    ]);

    const csv = [
      'Display name,Username,Trạng thái,Ngày hết hạn',
      'Khoa Khám bệnh,date-conflict@bv.test,Đang dùng,2026-02-01',
      'Khoa Khám bệnh,renew-me@bv.test,Đang dùng,2028-01-10',
    ].join('\r\n');

    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-08-01T08:00:00.000Z'));
    try {
      const preview = await service.kiemTraNhapExcel(
        Buffer.from(csv, 'utf8'),
        'dates.csv',
        MOCK_DANH_MUC_OFFICE.id,
        rootActor,
      );

      expect(preview.danhSachXemTruoc[0]?.trangThai).toBe('LOI');
      expect(preview.danhSachXemTruoc[0]?.loi.join(' ')).toContain('ngày bắt đầu');
      expect(preview.danhSachXemTruoc[1]?.trangThai).toBe('CAP_NHAT');

      const res = await service.thucHienNhapExcel(
        Buffer.from(csv, 'utf8'),
        'dates.csv',
        MOCK_DANH_MUC_OFFICE.id,
        true,
        rootActor,
        AUDIT_CTX,
      );
      expect(res.daCapNhat).toBe(1);
      expect(res.thatBai).toBe(1);
      expect(updatedPayloads).toHaveLength(1);
      expect(renewalHistoryPayloads).toHaveLength(1);
    } finally {
      vi.useRealTimers();
    }
    expect(renewalHistoryPayloads[0]).toMatchObject({
      dichVuHeThongId: 'rec-extend-date',
    });
  });

  it('4. [CLOSED-LOOP EXCEL EXPORT] xuất Excel dịch vụ khoa phòng lọc đúng phạm vi khoa, chống Formula Injection và đọc ngược 100% không lỗi', async () => {
    const records: ExistingSystemRecord[] = [
      {
        id: 'rec-kb-1',
        thongTinQuanLy: 'kb01@bv.test',
        khoaPhongId: 'kp-kb',
        donViSuDung: 'Khoa Khám bệnh',
        tenDoiTuong: '=CMD|\' /C calc\'!A0',
        chiTietPhu: 'PC-KB-01',
        daKichHoat: true,
        ngayBatDau: new Date('2026-01-01T00:00:00.000Z'),
        ngayHetHan: new Date('2027-12-31T00:00:00.000Z'),
        ghiChu: '+NguyHiemFormula',
        giaTriTruong: { goiBanQuyen: 'Office 365 A3', mayDangNhap: 'PC-KB-01' },
        khoaPhong: { id: 'kp-kb', coSoId: 'cs-1', tenKhoaPhong: 'Khoa Khám bệnh' },
      },
      {
        id: 'rec-duoc-1',
        thongTinQuanLy: 'duoc01@bv.test',
        khoaPhongId: 'kp-duoc',
        donViSuDung: 'Khoa Dược',
        tenDoiTuong: 'Tài khoản Dược',
        chiTietPhu: null,
        daKichHoat: false,
        ngayBatDau: null,
        ngayHetHan: null,
        ghiChu: null,
        giaTriTruong: { goiBanQuyen: 'Office 365 A3' },
        khoaPhong: { id: 'kp-duoc', coSoId: 'cs-1', tenKhoaPhong: 'Khoa Dược' },
      },
    ];

    const { service, auditPayloads } = createExcelAttackHarness(records);
    const scopedActor = makeActor();

    // Actor Khoa Khám bệnh chỉ được xuất dòng của Khoa Khám bệnh
    const exportMethod = (
      service as unknown as {
        xuatExcel?: (
          danhMucDichVuId: string | undefined,
          actor: NguoiDungXacThuc,
          ctx: typeof AUDIT_CTX,
        ) => Promise<{ buffer: Buffer; fileName: string }>;
      }
    ).xuatExcel;
    expect(typeof exportMethod).toBe('function');

    const { buffer, fileName } = await exportMethod!.call(
      service,
      MOCK_DANH_MUC_OFFICE.id,
      scopedActor,
      AUDIT_CTX,
    );
    expect(fileName).toMatch(/\.xlsx$/);
    expect(auditPayloads[0]?.['hanhDong']).toBe('XUAT_EXCEL_DICH_VU_HE_THONG');

    // Kiểm tra chống Excel Formula Injection trực tiếp trên toàn bộ trang tính đã xuất (gồm phần đầu hành chính BVDNC + bảng dữ liệu)
    const wb = new ExcelJS.Workbook();
    await wb.xlsx.load(buffer as unknown as Parameters<typeof wb.xlsx.load>[0]);
    const sheet = wb.worksheets[0]!;
    expect(String(sheet.getCell('A1').value ?? '')).toContain('BỆNH VIỆN ĐẠI HỌC NAM CẦN THƠ');
    const cellList: unknown[] = [];
    sheet.eachRow((row) => {
      row.eachCell((cell) => {
        cellList.push(cell.value);
      });
    });
    const exportedText = JSON.stringify(cellList);
    expect(exportedText).toContain('kb01@bv.test');
    expect(exportedText).not.toContain('duoc01@bv.test');
    expect(
      cellList.some(
        (v: unknown) =>
          typeof v === 'string' && (v.startsWith('=CMD') || v.startsWith('+NguyHiem')),
      ),
    ).toBe(false);

    // Closed-loop: nạp ngược tệp vừa xuất vào kiemTraNhapExcel phải hợp lệ 100% (0 lỗi)
    const roundTrip = await service.kiemTraNhapExcel(
      buffer,
      fileName,
      MOCK_DANH_MUC_OFFICE.id,
      scopedActor,
    );
    expect(roundTrip.soLoi).toBe(0);
    expect(roundTrip.tongDong).toBe(1);
    expect(roundTrip.soCapNhat).toBe(1);
    expect(roundTrip.danhSachXemTruoc[0]).toMatchObject({
      thongTinQuanLy: 'kb01@bv.test',
      khoaPhongId: 'kp-kb',
      daKichHoat: true,
      ngayHetHan: '2027-12-31',
    });

    // Xuất toàn bộ không truyền danhMucDichVuId (chế độ lọc "Tất cả") có thêm cột Loại dịch vụ và vẫn đọc ngược không lỗi
    const allExport = await exportMethod!.call(service, undefined, scopedActor, AUDIT_CTX);
    expect(allExport.fileName).toContain('dich-vu-khoa-tat-ca-');
    const roundTripAll = await service.kiemTraNhapExcel(
      allExport.buffer,
      allExport.fileName,
      MOCK_DANH_MUC_OFFICE.id,
      scopedActor,
    );
    expect(roundTripAll.soLoi).toBe(0);
    expect(roundTripAll.tongDong).toBe(1);
  });

  it('5. [RBAC EMAIL HISTORY & LIMIT CLAMP] chặn lộ lịch sử nhắc hạn Gmail liên khoa phòng và chuẩn hóa số thực/NaN cho gioiHan', async () => {
    let capturedTake: unknown;
    let capturedWhere: unknown;

    const mockPrisma = {
      dichVuNhanVien: {
        findMany: vi.fn(async () => [{ id: 'dvnv-kb-1' }]),
      },
      dichVuHeThongCntt: {
        findMany: vi.fn(async () => [{ id: 'dvht-kb-1' }]),
      },
      nhatKyNhacHanGmail: {
        findMany: vi.fn(async (args: { where?: unknown; take?: unknown }) => {
          capturedWhere = args.where;
          capturedTake = args.take;
          return [];
        }),
      },
    };

    const service = new DichVuCnttService(
      mockPrisma as unknown as PrismaService,
      { get: vi.fn() } as unknown as ConfigService,
      {} as unknown as EncryptionService,
      { ghi: vi.fn() } as unknown as AuditLogService,
      {} as unknown as SmtpGmailService,
    );

    const scopedUser = makeActor();
    await (
      service as unknown as {
        danhSachLichSuGmail: (limit?: number, user?: NguoiDungXacThuc) => Promise<unknown>;
      }
    ).danhSachLichSuGmail(15.8, scopedUser);

    expect(capturedTake).toBe(15);
    expect(capturedWhere).toBeDefined();
    expect(JSON.stringify(capturedWhere)).toContain('dvnv-kb-1');
    expect(JSON.stringify(capturedWhere)).toContain('dvht-kb-1');

    await service.danhSachLichSuGmail(Number.NaN);
    expect(capturedTake).toBe(100);
  });

  it('6. [DEFAULT SYSTEM CONFIGS] CauHinhService đảm bảo khởi tạo đầy đủ các tham số ngưỡng vận hành và ZABBIX_ENABLED mà không ghi đè giá trị hiện có', async () => {
    const upsertedKeys: string[] = [];
    const mockPrisma = {
      cauHinhHeThong: {
        upsert: vi.fn(async (args: { where: { khoaCauHinh: string }; create: unknown }) => {
          upsertedKeys.push(args.where.khoaCauHinh);
          return args.create;
        }),
        findMany: vi.fn(async () => []),
      },
    };

    const cauHinhService = new CauHinhService(
      mockPrisma as unknown as PrismaService,
      { ghi: vi.fn() } as unknown as AuditLogService,
    );

    await cauHinhService.danhSach();
    expect(upsertedKeys).toEqual(
      expect.arrayContaining([
        'MAT_KHAU_MAC_DINH_TAI_KHOAN',
        'BUOC_DOI_MAT_KHAU_LAN_DAU',
        'CHE_DO_HIEN_THI_KHONG_CO_QUYEN',
        'KHOA_TAI_KHOAN_SO_LAN_SAI',
        'CANH_BAO_BAO_HANH_NGAY',
        'NANG_CAP_RAM_TOI_THIEU_GB',
        'NANG_CAP_TUOI_DOI_NAM',
        'HEARTBEAT_MAT_LIEN_LAC_PHUT',
        'ZABBIX_ENABLED',
      ]),
    );
    // Tuyệt đối không auto-seed ZABBIX_AUTH_MODE hay DVCNTT_SMTP_USER để bảo toàn cơ chế fallback .env
    expect(upsertedKeys).not.toContain('ZABBIX_AUTH_MODE');
    expect(upsertedKeys).not.toContain('DVCNTT_SMTP_USER');
  });
});

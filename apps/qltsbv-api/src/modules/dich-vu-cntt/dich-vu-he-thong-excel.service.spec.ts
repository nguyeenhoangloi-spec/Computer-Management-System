import {
  CHE_DO_HIEN_THI_KHONG_CO_QUYEN,
  MA_QUYEN,
  MA_VAI_TRO,
  PHAM_VI_DU_LIEU,
} from '@qltsbv/types';
import ExcelJS from 'exceljs';
import { describe, expect, it, vi } from 'vitest';
import type { AuditLogService } from '../../common/audit/audit-log.service';
import type { NguoiDungXacThuc } from '../../common/decorators/auth.decorators';
import type { PrismaService } from '../../common/prisma/prisma.service';
import { DichVuHeThongExcelService } from './dich-vu-he-thong-excel.service';

const SENTINEL_PASSWORD = 'FAKE_PASS_SENTINEL_NEVER_PERSIST_98765';

function makeActor(overrides: Partial<NguoiDungXacThuc> = {}): NguoiDungXacThuc {
  return {
    id: '11111111-1111-4111-8111-111111111111',
    phienId: 'sid-excel-test',
    tenDangNhap: 'quantri.cntt',
    hoTen: 'Quản trị CNTT',
    email: 'cntt@benhvien.test',
    chucDanh: 'Quản trị hệ thống',
    mfaDaBat: false,
    buocDoiMatKhau: false,
    cheDoHienThiKhongCoQuyen: CHE_DO_HIEN_THI_KHONG_CO_QUYEN.AN,
    phamViDuLieu: PHAM_VI_DU_LIEU.TOAN_BENH_VIEN,
    vaiTro: [{ id: 'role-root', maVaiTro: MA_VAI_TRO.ROOT, tenVaiTro: 'Root' }],
    quyen: [MA_QUYEN.DICH_VU_CNTT_XEM, MA_QUYEN.DICH_VU_CNTT_QUAN_LY],
    quyenTuVaiTro: [],
    quyenRieng: [],
    khoaPhongIds: [],
    coSoIds: [],
    khoaPhongPhamVi: [],
    coSoPhamVi: [],
    ...overrides,
  };
}

const AUDIT_CTX = { ip: '127.0.0.1', requestId: 'req-excel-test-1' };

const MOCK_KHOA_PHONG = [
  {
    id: 'kp-kb',
    coSoId: 'cs-1',
    maKhoaPhong: 'KKB',
    tenKhoaPhong: 'Khoa Khám bệnh',
  },
  {
    id: 'kp-duoc',
    coSoId: 'cs-1',
    maKhoaPhong: 'KD',
    tenKhoaPhong: 'Khoa Dược',
  },
  {
    id: 'kp-3ck',
    coSoId: 'cs-1',
    maKhoaPhong: 'K3CK',
    tenKhoaPhong: 'Khoa Mắt - Tai mũi họng - Răng hàm mặt',
  },
  {
    id: 'kp-ksnk',
    coSoId: 'cs-1',
    maKhoaPhong: 'KSNK',
    tenKhoaPhong: 'Khoa Kiểm soát nhiễm khuẩn',
  },
];

const MOCK_DANH_MUC_OFFICE = {
  id: '22222222-2222-4222-8222-222222222222',
  maKhoa: 'MICROSOFT_OFFICE',
  tenDichVu: 'Microsoft Office',
  nguoiPhuTrachMacDinh: 'Tổ CNTT',
  emailThongBaoMacDinh: ['cntt@benhvien.test'],
};

function createHarness(
  existingRecords: Array<{ id: string; thongTinQuanLy: string; giaTriTruong: Record<string, string> }> = [],
) {
  const createdPayloads: Array<Record<string, unknown>> = [];
  const updatedPayloads: Array<{ id: string; data: Record<string, unknown> }> = [];
  const auditPayloads: Array<Record<string, unknown>> = [];

  const mockPrisma = {
    $transaction: vi.fn(async (arg: unknown) => {
      if (typeof arg === 'function') {
        return (arg as (tx: unknown) => Promise<unknown>)(mockPrisma);
      }
      return arg;
    }),
    danhMucDichVuCntt: {
      findFirst: vi.fn(async () => MOCK_DANH_MUC_OFFICE),
    },
    khoaPhong: {
      findMany: vi.fn(async () => MOCK_KHOA_PHONG),
    },
    dichVuHeThongCntt: {
      findMany: vi.fn(async (args?: { where?: { id?: { in?: string[] } } }) => {
        if (args?.where?.id?.in) {
          return existingRecords.filter((r) => args.where?.id?.in?.includes(r.id));
        }
        return existingRecords;
      }),
      create: vi.fn(async (args: { data: Record<string, unknown> }) => {
        createdPayloads.push(args.data);
        return { id: `new-${createdPayloads.length}`, ...args.data };
      }),
      update: vi.fn(async (args: { where: { id: string }; data: Record<string, unknown> }) => {
        updatedPayloads.push({ id: args.where.id, data: args.data });
        return { id: args.where.id, ...args.data };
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

  return { service, mockPrisma, createdPayloads, updatedPayloads, auditPayloads };
}

async function buildOfficeSampleWorkbook(): Promise<Buffer> {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet('Sheet1');
  ws.addRow(['Display name', 'Username', 'Password', 'Licenses', 'ghi chu', 'máy đăng nhập']);

  const r2 = ws.addRow([
    'Khoa Khám bệnh',
    'demo01@bv.test',
    SENTINEL_PASSWORD,
    'Office 365 A3 for students use benefit',
    'x Phong kham 36',
    'P36',
  ]);
  for (let c = 1; c <= 6; c += 1) {
    r2.getCell(c).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFFFFF00' },
    };
  }

  ws.addRow([
    '3CK',
    'demo02@bv.test',
    `${SENTINEL_PASSWORD}_2`,
    'Office 365 A3 for students use benefit',
    'Trống',
    '',
  ]);

  const r4 = ws.addRow([
    'Khoa KSNK',
    'demo03@bv.test',
    `${SENTINEL_PASSWORD}_3`,
    'Office 365 A3 for students use benefit',
    'x',
    '',
  ]);
  for (let c = 1; c <= 6; c += 1) {
    r4.getCell(c).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFFFFF00' },
    };
  }

  ws.addRow([
    'Đơn vị chưa khớp',
    'demo04@bv.test',
    `${SENTINEL_PASSWORD}_4`,
    'Office 365 A3 for students use benefit',
    '',
    '',
  ]);

  // Duplicate in same file
  ws.addRow([
    'Khoa Dược',
    'DEMO02@BV.TEST',
    `${SENTINEL_PASSWORD}_5`,
    'Office 365 A3 for students use benefit',
    '',
    '',
  ]);

  const arr = await wb.xlsx.writeBuffer();
  return Buffer.from(arr);
}

describe('DichVuHeThongExcelService', () => {
  it('tu dong bo qua cot Password, khong luu hay lo mat khau, nhan dien to mau vang, alias khoa va trung lap', async () => {
    const buffer = await buildOfficeSampleWorkbook();
    const { service, createdPayloads, updatedPayloads, auditPayloads } = createHarness([
      {
        id: 'existing-demo01',
        thongTinQuanLy: 'demo01@bv.test',
        giaTriTruong: { customTag: 'keep-me', goiBanQuyen: 'Old Plan' },
      },
    ]);

    const preview = await service.kiemTraNhapExcel(
      buffer,
      'microsoft-office-demo.xlsx',
      MOCK_DANH_MUC_OFFICE.id,
      makeActor(),
    );

    expect(preview.daBoQuaCotMatKhau).toBe(true);
    expect(preview.tongDong).toBe(5);
    expect(preview.soCapNhat).toBe(1);
    expect(preview.soTaoMoi).toBe(3);
    expect(preview.soLoi).toBe(1);
    expect(preview.soChuaKhopKhoa).toBe(1);

    // Tuyet doi khong ro ri bat ky chuoi mat khau nao trong ket qua xem truoc
    expect(JSON.stringify(preview)).not.toContain(SENTINEL_PASSWORD);

    const [row1, row2, row3, row4, row5] = preview.danhSachXemTruoc;
    expect(row1).toMatchObject({
      thongTinQuanLy: 'demo01@bv.test',
      khoaPhongId: 'kp-kb',
      daKhopKhoa: true,
      daKichHoat: true,
      mayDangNhap: 'P36',
      ghiChu: 'Phong kham 36',
      trangThai: 'CAP_NHAT',
      banGhiHienCoId: 'existing-demo01',
    });
    expect(row2).toMatchObject({
      thongTinQuanLy: 'demo02@bv.test',
      khoaPhongId: 'kp-3ck',
      donViSuDung: 'Khoa Mắt - Tai mũi họng - Răng hàm mặt',
      daKhopKhoa: true,
      daKichHoat: false,
      ghiChu: null,
      trangThai: 'TAO_MOI',
    });
    expect(row3).toMatchObject({
      thongTinQuanLy: 'demo03@bv.test',
      khoaPhongId: 'kp-ksnk',
      daKhopKhoa: true,
      daKichHoat: true,
      ghiChu: null,
      trangThai: 'TAO_MOI',
    });
    expect(row4).toMatchObject({
      thongTinQuanLy: 'demo04@bv.test',
      khoaPhongId: null,
      donViSuDung: 'Đơn vị chưa khớp',
      daKhopKhoa: false,
      daKichHoat: false,
      trangThai: 'TAO_MOI',
    });
    expect(row4?.canhBao.length).toBeGreaterThan(0);
    expect(row5?.trangThai).toBe('LOI');
    expect(row5?.loi[0]).toContain('Trùng tài khoản');

    // Thuc hien nhap voi ghiDeTrungLap = true
    const result = await service.thucHienNhapExcel(
      buffer,
      'microsoft-office-demo.xlsx',
      MOCK_DANH_MUC_OFFICE.id,
      true,
      makeActor(),
      AUDIT_CTX,
    );

    expect(result).toMatchObject({
      daTaoMoi: 3,
      daCapNhat: 1,
      boQua: 0,
      thatBai: 1,
      daBoQuaCotMatKhau: true,
    });
    expect(createdPayloads).toHaveLength(3);
    expect(updatedPayloads).toHaveLength(1);
    expect(updatedPayloads[0]?.data['giaTriTruong']).toEqual({
      customTag: 'keep-me',
      goiBanQuyen: 'Office 365 A3 for students use benefit',
      mayDangNhap: 'P36',
    });

    // Kiem tra toan bo payload DB va audit log khong chua mat khau
    expect(JSON.stringify(createdPayloads)).not.toContain(SENTINEL_PASSWORD);
    expect(JSON.stringify(updatedPayloads)).not.toContain(SENTINEL_PASSWORD);
    expect(JSON.stringify(auditPayloads)).not.toContain(SENTINEL_PASSWORD);
    expect(auditPayloads[0]?.['duLieuSau']).toMatchObject({
      daBoQuaCotMatKhau: true,
      daTaoMoi: 3,
      daCapNhat: 1,
    });
  });

  it('bo qua cap nhat ban ghi da ton tai khi ghiDeTrungLap = false', async () => {
    const buffer = await buildOfficeSampleWorkbook();
    const { service, createdPayloads, updatedPayloads } = createHarness([
      {
        id: 'existing-demo01',
        thongTinQuanLy: 'demo01@bv.test',
        giaTriTruong: {},
      },
    ]);

    const result = await service.thucHienNhapExcel(
      buffer,
      'microsoft-office-demo.xlsx',
      MOCK_DANH_MUC_OFFICE.id,
      false,
      makeActor(),
      AUDIT_CTX,
    );

    expect(result).toMatchObject({
      daTaoMoi: 3,
      daCapNhat: 0,
      boQua: 1,
      thatBai: 1,
    });
    expect(createdPayloads).toHaveLength(3);
    expect(updatedPayloads).toHaveLength(0);
  });

  it('taoFileMau sinh tep Excel khong co cot mat khau va doc nguoc hop le 100%', async () => {
    const { service } = createHarness();
    const templateBuffer = await service.taoFileMau();

    const wb = new ExcelJS.Workbook();
    await wb.xlsx.load(templateBuffer as unknown as Parameters<typeof wb.xlsx.load>[0]);
    const sheet = wb.worksheets[0];
    expect(sheet).toBeDefined();

    const headers: string[] = [];
    sheet!.getRow(1).eachCell((cell) => headers.push(String(cell.value ?? '')));
    expect(headers).toContain('Display name');
    expect(headers).toContain('Username');
    expect(headers).toContain('Máy đăng nhập');
    expect(headers.some((h) => /pass|mật khẩu/i.test(h))).toBe(false);

    const preview = await service.kiemTraNhapExcel(
      templateBuffer,
      'mau.xlsx',
      MOCK_DANH_MUC_OFFICE.id,
      makeActor(),
    );
    expect(preview.daBoQuaCotMatKhau).toBe(false);
    expect(preview.soLoi).toBe(0);
    expect(preview.soTaoMoi).toBe(2);
    expect(preview.danhSachXemTruoc[0]?.daKichHoat).toBe(true);
    expect(preview.danhSachXemTruoc[1]?.daKichHoat).toBe(false);
  });

  it('ho tro nhap CSV va chan nguoi dung pham vi khoa phong nhap ngoai pham vi', async () => {
    const csv = [
      '\uFEFFDisplay name,Username,Password,Licenses,Trạng thái,Máy đăng nhập',
      `Khoa Khám bệnh,kb01@bv.test,${SENTINEL_PASSWORD},Office 365 A3,Đang dùng,PC-KB01`,
      `Khoa Dược,duoc01@bv.test,${SENTINEL_PASSWORD},Office 365 A3,Còn trống,`,
      `Khoa Ngoài Danh Mục,other01@bv.test,${SENTINEL_PASSWORD},Office 365 A3,Còn trống,`,
    ].join('\r\n');

    const { service } = createHarness();
    const scopedActor = makeActor({
      phamViDuLieu: PHAM_VI_DU_LIEU.THEO_KHOA_PHONG,
      vaiTro: [{ id: 'role-staff', maVaiTro: MA_VAI_TRO.QUAN_TRI_CO_BAN, tenVaiTro: 'Cán bộ khoa' }],
      khoaPhongIds: ['kp-kb'],
    });

    const preview = await service.kiemTraNhapExcel(
      Buffer.from(csv, 'utf8'),
      'office.csv',
      MOCK_DANH_MUC_OFFICE.id,
      scopedActor,
    );

    expect(preview.daBoQuaCotMatKhau).toBe(true);
    expect(JSON.stringify(preview)).not.toContain(SENTINEL_PASSWORD);
    expect(preview.soTaoMoi).toBe(1);
    expect(preview.soLoi).toBe(2);
    expect(preview.danhSachXemTruoc[0]?.trangThai).toBe('TAO_MOI');
    expect(preview.danhSachXemTruoc[1]?.trangThai).toBe('LOI');
    expect(preview.danhSachXemTruoc[2]?.trangThai).toBe('LOI');
  });

  it('xuatExcel sinh bieu mau hanh chinh chuan va doc nguoc (round-trip) khong loi', async () => {
    const { service, mockPrisma } = createHarness();
    mockPrisma.dichVuHeThongCntt.findMany
      .mockResolvedValueOnce([
        {
          id: 'ht-1',
          khoaPhongId: 'kp-kb',
          donViSuDung: 'Khoa Khám bệnh',
          tenDoiTuong: 'kb01 · PC-KB01',
          thongTinQuanLy: 'kb01@bv.test',
          chiTietPhu: 'PC-KB01',
          daKichHoat: true,
          ngayHetHan: new Date('2027-12-31T00:00:00.000Z'),
          giaTriTruong: { goiBanQuyen: 'Office 365 A3', mayDangNhap: 'PC-KB01' },
          ghiChu: 'Quầy tiếp nhận 1',
          khoaPhong: { id: 'kp-kb', coSoId: 'cs-1', tenKhoaPhong: 'Khoa Khám bệnh' },
          danhMucDichVu: { tenDichVu: 'Microsoft Office' },
        },
        {
          id: 'ht-2',
          khoaPhongId: 'kp-duoc',
          donViSuDung: 'Khoa Dược',
          tenDoiTuong: 'duoc01',
          thongTinQuanLy: 'duoc01@bv.test',
          chiTietPhu: null,
          daKichHoat: false,
          ngayHetHan: null,
          giaTriTruong: { goiBanQuyen: 'Office 365 A3' },
          ghiChu: null,
          khoaPhong: { id: 'kp-duoc', coSoId: 'cs-1', tenKhoaPhong: 'Khoa Dược' },
          danhMucDichVu: { tenDichVu: 'Microsoft Office' },
        },
      ] as unknown as never[])
      .mockResolvedValueOnce([]);

    const { buffer, fileName } = await service.xuatExcel(
      MOCK_DANH_MUC_OFFICE.id,
      makeActor(),
      AUDIT_CTX,
    );
    expect(fileName).toMatch(/^dich-vu-khoa-microsoft-office-\d{4}-\d{2}-\d{2}\.xlsx$/);

    const wb = new ExcelJS.Workbook();
    await wb.xlsx.load(buffer as unknown as Parameters<typeof wb.xlsx.load>[0]);
    const ws = wb.worksheets[0]!;
    expect(String(ws.getCell('A1').value)).toContain('BỆNH VIỆN ĐẠI HỌC NAM CẦN THƠ');
    expect(String(ws.getCell('A4').value)).toContain('DANH SÁCH TÀI KHOẢN');
    expect(String(ws.getCell('A10').value)).toContain('TỔNG CỘNG: 2 tài khoản');

    // Nhap nguoc lai file vua xuat -> bo qua tieu de & chan trang ky ten, doc dung 2 dong
    const preview = await service.kiemTraNhapExcel(
      buffer,
      fileName,
      MOCK_DANH_MUC_OFFICE.id,
      makeActor(),
    );
    expect(preview.tongDong).toBe(2);
    expect(preview.soLoi).toBe(0);
    expect(preview.danhSachXemTruoc[0]).toMatchObject({
      thongTinQuanLy: 'kb01@bv.test',
      daKichHoat: true,
      mayDangNhap: 'PC-KB01',
    });
    expect(preview.danhSachXemTruoc[1]).toMatchObject({
      thongTinQuanLy: 'duoc01@bv.test',
      daKichHoat: false,
    });
  });
});

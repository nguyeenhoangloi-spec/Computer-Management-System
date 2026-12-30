import { ForbiddenException } from '@nestjs/common';
import {
  LoaiMayTinh,
  LoaiOCung,
  PhamViDichVuCntt,
  TinhTrangThuHoiDichVu,
  TrangThaiLamViec,
  TrangThaiTaiSan,
} from '@prisma/client';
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
import { BaoCaoKhoaPhongExcelService } from './bao-cao-khoa-phong-excel.service';

const KP_CNTT_ID = '11111111-1111-4111-8111-111111111101';
const KP_CSKH_ID = '11111111-1111-4111-8111-111111111102';

function makeActor(overrides: Partial<NguoiDungXacThuc> = {}): NguoiDungXacThuc {
  return {
    id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
    phienId: 'sid-report-test',
    tenDangNhap: 'quantri.cntt',
    hoTen: 'Nguyễn Hoàng Lợi',
    email: 'nhloi@bv.nctu.edu.vn',
    chucDanh: 'Quản trị hệ thống',
    mfaDaBat: false,
    buocDoiMatKhau: false,
    cheDoHienThiKhongCoQuyen: CHE_DO_HIEN_THI_KHONG_CO_QUYEN.AN,
    phamViDuLieu: PHAM_VI_DU_LIEU.TOAN_BENH_VIEN,
    vaiTro: [{ id: 'role-root', maVaiTro: MA_VAI_TRO.ROOT, tenVaiTro: 'Root' }],
    quyen: [
      MA_QUYEN.KHOA_PHONG_XEM,
      MA_QUYEN.MAY_TINH_XEM,
      MA_QUYEN.DICH_VU_CNTT_XEM,
      MA_QUYEN.TAI_SAN_XEM,
    ],
    quyenTuVaiTro: [],
    quyenRieng: [],
    khoaPhongIds: [],
    coSoIds: [],
    khoaPhongPhamVi: [],
    coSoPhamVi: [],
    ...overrides,
  };
}

function createHarness() {
  const auditLogs: Array<Record<string, unknown>> = [];

  const khoaRows = [
    {
      id: KP_CNTT_ID,
      maKhoaPhong: 'PCNTT',
      tenKhoaPhong: 'Phòng Công nghệ thông tin',
      truongKhoa: 'Nguyễn Minh Quân',
      tang: { tenTang: 'Tầng 2' },
    },
    {
      id: KP_CSKH_ID,
      maKhoaPhong: 'PCSKH',
      tenKhoaPhong: 'Phòng Chăm sóc khách hàng',
      truongKhoa: 'Trần Thị Mai',
      tang: { tenTang: 'Tầng 1' },
    },
  ];

  const mayTinhRows = [
    {
      id: 'mt-1',
      maMayTinh: 'PC-CNTT-01',
      tenMay: 'Máy quản trị CNTT 01',
      hostname: 'BV-CNTT-01',
      loaiMay: LoaiMayTinh.MAY_BAN,
      taiSan: {
        maTaiSan: 'TS-CNTT-01',
        khoaPhongId: KP_CNTT_ID,
        serialNumber: 'SN001',
        hangSanXuat: 'Dell',
        model: 'OptiPlex 7010',
        nguoiSuDung: 'Nguyễn Hoàng An',
        trangThai: TrangThaiTaiSan.DANG_SU_DUNG,
        hanBaoHanh: new Date('2028-06-30T00:00:00.000Z'),
        viTri: { tenViTri: 'Bàn kỹ thuật 01', phongLamViec: { tenPhong: 'Phòng CNTT' } },
      },
      cauHinh: {
        cpu: 'Intel Core i7-13700',
        ramGb: 16,
        heDieuHanh: 'Windows 11 Pro',
        phienBanOs: '23H2',
        trangThaiKichHoatOs: 'Đã kích hoạt',
        antivirus: 'Windows Defender',
      },
      oCung: [{ loaiOCung: LoaiOCung.NVME, dungLuongGb: 512 }],
      cardMang: [{ diaChiIp: '10.1.0.10', laCardChinh: true }],
    },
    {
      id: 'mt-2',
      maMayTinh: 'PC-CSKH-01',
      tenMay: 'Máy quầy tiếp đón CSKH',
      hostname: 'BV-CSKH-01',
      loaiMay: LoaiMayTinh.ALL_IN_ONE,
      taiSan: {
        maTaiSan: 'TS-CSKH-01',
        khoaPhongId: KP_CSKH_ID,
        serialNumber: 'SN002',
        hangSanXuat: 'HP',
        model: 'ProOne 440',
        nguoiSuDung: 'Quầy CSKH 01',
        trangThai: TrangThaiTaiSan.DANG_SU_DUNG,
        hanBaoHanh: null,
        viTri: { tenViTri: 'Quầy sảnh chính', phongLamViec: { tenPhong: 'Sảnh đón tiếp' } },
      },
      cauHinh: {
        cpu: 'Intel Core i5-12500',
        ramGb: 8,
        heDieuHanh: 'Windows 10 Pro',
        phienBanOs: '22H2',
        trangThaiKichHoatOs: null,
        antivirus: null,
      },
      oCung: [{ loaiOCung: LoaiOCung.SSD, dungLuongGb: 256 }],
      cardMang: [{ diaChiIp: '10.1.1.25', laCardChinh: true }],
    },
  ];

  const danhMucRows = [
    {
      id: 'dm-his',
      maKhoa: 'HIS_VIETTEL',
      maDichVu: '01',
      tenDichVu: 'HIS Viettel',
      phamVi: PhamViDichVuCntt.CA_NHAN,
      dangSuDung: true,
      thuTu: 1,
    },
    {
      id: 'dm-gmail',
      maKhoa: 'GMAIL',
      maDichVu: '02',
      tenDichVu: 'Gmail bệnh viện',
      phamVi: PhamViDichVuCntt.CA_NHAN,
      dangSuDung: true,
      thuTu: 2,
    },
  ];

  const nhanVienRows = [
    {
      id: 'nv-1',
      maNhanVien: 'NV-0001',
      hoTen: 'Nguyễn Hoàng An',
      khoaPhongId: KP_CNTT_ID,
      tenKhoaPhong: 'Phòng Công nghệ thông tin',
      chucDanh: 'Chuyên viên CNTT',
      soDienThoai: '0909000111',
      trangThaiLamViec: TrangThaiLamViec.DANG_LAM_VIEC,
      daHoanTatThuHoi: false,
      dichVu: [
        {
          danhMucDichVuId: 'dm-his',
          daCap: true,
          daKichHoat: true,
          thongTinQuanLy: 'nhan',
          ngayHetHan: null,
          tinhTrangThuHoi: TinhTrangThuHoiDichVu.CHUA_THU_HOI,
        },
        {
          danhMucDichVuId: 'dm-gmail',
          daCap: true,
          daKichHoat: true,
          thongTinQuanLy: '', // Đánh dấu nhanh chưa cập nhật thông tin
          ngayHetHan: null,
          tinhTrangThuHoi: TinhTrangThuHoiDichVu.CHUA_THU_HOI,
        },
      ],
    },
  ];

  const dichVuHeThongRows = [
    {
      id: 'ht-1',
      danhMucDichVuId: 'dm-office',
      khoaPhongId: KP_CSKH_ID,
      donViSuDung: 'Phòng Chăm sóc khách hàng',
      tenDoiTuong: 'cskh01 · PC-CSKH-01',
      thongTinQuanLy: 'cskh01@bv.nctu.edu.vn',
      chiTietPhu: 'PC-CSKH-01',
      daKichHoat: true,
      ngayBatDau: new Date('2026-01-01T00:00:00.000Z'),
      ngayHetHan: new Date('2027-01-01T00:00:00.000Z'),
      nguoiPhuTrach: 'Tổ CNTT',
      giaTriTruong: { goiBanQuyen: 'Office 365 A3', mayDangNhap: 'PC-CSKH-01' },
      ghiChu: 'Máy quầy CSKH',
      danhMucDichVu: { tenDichVu: 'Microsoft Office' },
    },
  ];

  const taiSanKhacRows = [
    {
      id: 'ts-in-1',
      maTaiSan: 'IN-CSKH-01',
      tenTaiSan: 'Máy in laser HP M404dn',
      khoaPhongId: KP_CSKH_ID,
      serialNumber: 'SN-HP-01',
      hangSanXuat: 'HP',
      model: 'M404dn',
      nguoiSuDung: 'Quầy CSKH',
      trangThai: TrangThaiTaiSan.DANG_SU_DUNG,
      hanBaoHanh: null,
      ghiChuKyThuat: null,
      nhomTaiSan: { tenNhom: 'Máy in' },
      viTri: { tenViTri: 'Quầy sảnh chính', phongLamViec: { tenPhong: 'Sảnh đón tiếp' } },
    },
  ];

  const mockPrisma = {
    khoaPhong: {
      findMany: vi.fn(async (args?: { where?: { AND?: Array<Record<string, unknown>> } }) => {
        let out = [...khoaRows];
        const andList = args?.where?.AND ?? [];
        for (const cond of andList) {
          const idIn = (cond['id'] as { in?: string[] } | undefined)?.in;
          if (idIn) out = out.filter((k) => idIn.includes(k.id));
        }
        return out;
      }),
    },
    mayTinh: { findMany: vi.fn(async () => mayTinhRows) },
    danhMucDichVuCntt: { findMany: vi.fn(async () => danhMucRows) },
    nhanVienBenhVien: { findMany: vi.fn(async () => nhanVienRows) },
    dichVuHeThongCntt: { findMany: vi.fn(async () => dichVuHeThongRows) },
    taiSan: { findMany: vi.fn(async () => taiSanKhacRows) },
  };

  const auditLog = {
    ghi: vi.fn(async (entry: Record<string, unknown>) => {
      auditLogs.push(entry);
    }),
  };

  const service = new BaoCaoKhoaPhongExcelService(
    mockPrisma as unknown as PrismaService,
    auditLog as unknown as AuditLogService,
  );

  return { service, mockPrisma, auditLogs };
}

describe('BaoCaoKhoaPhongExcelService', () => {
  it('xemTruocBaoCao tra ve dung so lieu tong hop cho CNTT + CSKH', async () => {
    const { service } = createHarness();
    const preview = await service.xemTruocBaoCao(
      { khoaPhongIds: [KP_CNTT_ID, KP_CSKH_ID], kieuBoCuc: 'GOP_THEO_MUC' },
      makeActor(),
    );

    expect(preview.tongKhoaPhong).toBe(2);
    expect(preview.tongMayTinh).toBe(2);
    expect(preview.tongNhanVien).toBe(1);
    expect(preview.tongTaiKhoanCaNhan).toBe(2);
    expect(preview.tongTaiKhoanKhoaPhong).toBe(1);
    expect(preview.tongTaiSanKhac).toBe(1);
    expect(preview.chiTietKhoaPhong).toHaveLength(2);
  });

  it('xuatBaoCaoExcel (GOP_THEO_MUC) sinh du 5 sheet chinh chu voi He dieu hanh, Tai khoan nhanh va Chu ky', async () => {
    const { service, auditLogs } = createHarness();
    const { buffer, fileName } = await service.xuatBaoCaoExcel(
      {
        khoaPhongIds: [KP_CNTT_ID, KP_CSKH_ID],
        kieuBoCuc: 'GOP_THEO_MUC',
        noiDung: { mayTinh: true, taiKhoanNhanVien: true, taiKhoanKhoaPhong: true, taiSanKhac: true },
      },
      makeActor(),
      { ip: '127.0.0.1', requestId: 'req-bc-1' },
    );

    expect(fileName).toMatch(/^bao-cao-ha-tang-pcntt-pcskh-\d{4}-\d{2}-\d{2}\.xlsx$/);
    expect(auditLogs).toHaveLength(1);
    expect(auditLogs[0]?.['hanhDong']).toBe('XUAT_BAO_CAO_TONG_HOP_KHOA_PHONG');

    const wb = new ExcelJS.Workbook();
    await wb.xlsx.load(buffer as unknown as Parameters<typeof wb.xlsx.load>[0]);
    const sheetNames = wb.worksheets.map((s) => s.name);
    expect(sheetNames).toEqual([
      'TongHop',
      'MayTinh',
      'TaiKhoanNhanVien',
      'TaiKhoanKhoaPhong',
      'TaiSanKhac',
    ]);

    const wsTongHop = wb.getWorksheet('TongHop')!;
    expect(String(wsTongHop.getCell('A1').value)).toBe('BỆNH VIỆN ĐẠI HỌC NAM CẦN THƠ');
    expect(String(wsTongHop.getCell('A4').value)).toContain('BÁO CÁO TỔNG HỢP HẠ TẦNG CNTT');
    expect(wsTongHop.getCell('A4').font?.size).toBe(16);
    expect(wsTongHop.getCell('A1').font?.size).toBe(13);

    // Đảm bảo mọi ô có đặt cỡ chữ trên toàn bộ các sheet đều đạt tối thiểu 12pt (dữ liệu chuẩn 12pt)
    const oQuaNho: string[] = [];
    for (const ws of wb.worksheets) {
      ws.eachRow((row) => {
        row.eachCell((cell) => {
          const sz = cell.font?.size;
          if (typeof sz === 'number' && sz < 12) {
            oQuaNho.push(`${ws.name}:${cell.address}=${sz}`);
          }
        });
      });
    }
    expect(oQuaNho).toEqual([]);
    // Dòng dữ liệu đầu tiên trên TongHop và MayTinh dùng cỡ chữ chuẩn 12pt
    expect(wsTongHop.getCell('C10').font?.size).toBe(12);
    expect(wb.getWorksheet('MayTinh')!.getCell('C9').font?.size).toBe(12);

    const wsMayTinh = wb.getWorksheet('MayTinh')!;
    const mtTexts: string[] = [];
    wsMayTinh.eachRow((row) => row.eachCell((cell) => mtTexts.push(String(cell.value ?? ''))));
    expect(mtTexts.some((t) => t.includes('Windows 11 Pro (23H2) · Đã kích hoạt'))).toBe(true);
    expect(mtTexts.some((t) => t.includes('Windows 10 Pro (22H2)'))).toBe(true);
    expect(mtTexts.some((t) => t.includes('NGƯỜI LẬP BIỂU'))).toBe(true);

    const wsNv = wb.getWorksheet('TaiKhoanNhanVien')!;
    const nvTexts: string[] = [];
    wsNv.eachRow((row) => row.eachCell((cell) => nvTexts.push(String(cell.value ?? ''))));
    expect(nvTexts.some((t) => t === 'nhan')).toBe(true);
    expect(nvTexts.some((t) => t.includes('Đã có (chưa cập nhật)'))).toBe(true);
  });

  it('xuatBaoCaoExcel (TACH_THEO_KHOA) sinh TongHop + 1 sheet rieng cho moi khoa/phong', async () => {
    const { service } = createHarness();
    const { buffer } = await service.xuatBaoCaoExcel(
      {
        khoaPhongIds: [KP_CNTT_ID, KP_CSKH_ID],
        kieuBoCuc: 'TACH_THEO_KHOA',
        noiDung: { mayTinh: true, taiKhoanNhanVien: true, taiKhoanKhoaPhong: true, taiSanKhac: true },
      },
      makeActor(),
      { ip: '127.0.0.1', requestId: 'req-bc-2' },
    );

    const wb = new ExcelJS.Workbook();
    await wb.xlsx.load(buffer as unknown as Parameters<typeof wb.xlsx.load>[0]);
    expect(wb.worksheets.map((s) => s.name)).toEqual(['TongHop', '1. PCNTT', '2. PCSKH']);

    const wsCntt = wb.getWorksheet('1. PCNTT')!;
    expect(String(wsCntt.getCell('A4').value)).toContain('PHÒNG CÔNG NGHỆ THÔNG TIN');
    const oQuaNhoTach: string[] = [];
    for (const ws of wb.worksheets) {
      ws.eachRow((row) => {
        row.eachCell((cell) => {
          const sz = cell.font?.size;
          if (typeof sz === 'number' && sz < 12) {
            oQuaNhoTach.push(`${ws.name}:${cell.address}=${sz}`);
          }
        });
      });
    }
    expect(oQuaNhoTach).toEqual([]);
  });

  it('chan nguoi dung pham vi khoa phong xuat khoa ngoai pham vi va an phan khong co quyen', async () => {
    const { service } = createHarness();
    const scopedActor = makeActor({
      vaiTro: [{ id: 'r-staff', maVaiTro: MA_VAI_TRO.QUAN_TRI_CO_BAN, tenVaiTro: 'Cán bộ khoa' }],
      phamViDuLieu: PHAM_VI_DU_LIEU.THEO_KHOA_PHONG,
      khoaPhongIds: [KP_CNTT_ID],
      quyen: [MA_QUYEN.KHOA_PHONG_XEM, MA_QUYEN.MAY_TINH_XEM],
    });

    await expect(
      service.xuatBaoCaoExcel(
        { khoaPhongIds: [KP_CNTT_ID, KP_CSKH_ID], kieuBoCuc: 'GOP_THEO_MUC' },
        scopedActor,
        { ip: '127.0.0.1', requestId: 'req-bc-3' },
      ),
    ).rejects.toThrow(ForbiddenException);

    // Xuat dung pham vi CNTT nhung chi co quyen MAY_TINH_XEM -> khong sinh sheet TaiKhoanNhanVien / TaiKhoanKhoaPhong
    const { buffer } = await service.xuatBaoCaoExcel(
      { khoaPhongIds: [KP_CNTT_ID], kieuBoCuc: 'GOP_THEO_MUC' },
      scopedActor,
      { ip: '127.0.0.1', requestId: 'req-bc-4' },
    );
    const wb = new ExcelJS.Workbook();
    await wb.xlsx.load(buffer as unknown as Parameters<typeof wb.xlsx.load>[0]);
    expect(wb.worksheets.map((s) => s.name)).toEqual(['TongHop', 'MayTinh']);
  });

  it('chong Excel Formula Injection cho ten He dieu hanh tren ca sheet TongHop va MayTinh', async () => {
    const { service, mockPrisma } = createHarness();
    mockPrisma.mayTinh.findMany.mockResolvedValueOnce([
      {
        id: 'mt-inj',
        maMayTinh: 'PC-INJ-01',
        tenMay: '=CMD|" /C calc"!A0',
        hostname: 'BV-INJ-01',
        loaiMay: LoaiMayTinh.MAY_BAN,
        taiSan: {
          maTaiSan: 'TS-INJ-01',
          khoaPhongId: KP_CNTT_ID,
          serialNumber: null,
          hangSanXuat: null,
          model: null,
          nguoiSuDung: null,
          trangThai: TrangThaiTaiSan.DANG_SU_DUNG,
          hanBaoHanh: null,
          viTri: null,
        },
        cauHinh: {
          cpu: 'Core i5',
          ramGb: 16,
          heDieuHanh: '=HYPERLINK("http://evil.test","Win11")',
          phienBanOs: null,
          trangThaiKichHoatOs: null,
          antivirus: null,
        },
        oCung: [],
        cardMang: [],
      },
    ] as never);

    const { buffer } = await service.xuatBaoCaoExcel(
      { khoaPhongIds: [KP_CNTT_ID], kieuBoCuc: 'GOP_THEO_MUC' },
      makeActor(),
      { ip: '127.0.0.1', requestId: 'req-bc-inj' },
    );
    const wb = new ExcelJS.Workbook();
    await wb.xlsx.load(buffer as unknown as Parameters<typeof wb.xlsx.load>[0]);
    const rawDangerCells: string[] = [];
    for (const ws of wb.worksheets) {
      ws.eachRow((row) => {
        row.eachCell((cell) => {
          const val = cell.value;
          if (typeof val === 'string' && (val.startsWith('=CMD') || val.startsWith('=HYPERLINK'))) {
            rawDangerCells.push(`${ws.name}:${cell.address}:${val}`);
          }
        });
      });
    }
    expect(rawDangerCells).toEqual([]);
  });

  it('dong bo Dich vu khac (phamVi DON_VI_HE_THONG) da cap cho nhan vien, bo khoa trong tren sheet chi tiet va an cot Tai san khac khi bang 0', async () => {
    const { service, mockPrisma } = createHarness();
    mockPrisma.danhMucDichVuCntt.findMany.mockResolvedValueOnce([
      {
        id: 'dm-his',
        maKhoa: 'HIS_VIETTEL',
        maDichVu: '01',
        tenDichVu: 'HIS Viettel',
        phamVi: PhamViDichVuCntt.CA_NHAN,
        dangSuDung: true,
        thuTu: 1,
      },
      {
        id: 'dm-khac',
        maKhoa: 'DICH_VU_KHAC',
        maDichVu: '09',
        tenDichVu: 'Dịch vụ khác',
        phamVi: PhamViDichVuCntt.DON_VI_HE_THONG,
        dangSuDung: true,
        thuTu: 9,
      },
    ] as never);
    mockPrisma.nhanVienBenhVien.findMany.mockResolvedValueOnce([
      {
        id: 'nv-1',
        maNhanVien: 'NV-0001',
        hoTen: 'Nguyễn Hoàng An',
        khoaPhongId: KP_CNTT_ID,
        tenKhoaPhong: 'Phòng Công nghệ thông tin',
        chucDanh: 'Chuyên viên CNTT',
        soDienThoai: '0909000111',
        trangThaiLamViec: TrangThaiLamViec.DANG_LAM_VIEC,
        daHoanTatThuHoi: false,
        dichVu: [
          {
            danhMucDichVuId: 'dm-his',
            daCap: true,
            daKichHoat: true,
            thongTinQuanLy: 'nhan',
            ngayHetHan: null,
            tinhTrangThuHoi: TinhTrangThuHoiDichVu.CHUA_THU_HOI,
          },
          {
            danhMucDichVuId: 'dm-khac',
            daCap: true,
            daKichHoat: true,
            thongTinQuanLy: '',
            giaTriTruong: { tenUngDung: 'VPN nội bộ' },
            ngayHetHan: null,
            tinhTrangThuHoi: TinhTrangThuHoiDichVu.CHUA_THU_HOI,
          },
        ],
      },
    ] as never);
    mockPrisma.taiSan.findMany.mockResolvedValueOnce([] as never);

    const { buffer } = await service.xuatBaoCaoExcel(
      {
        khoaPhongIds: [KP_CNTT_ID, KP_CSKH_ID],
        kieuBoCuc: 'GOP_THEO_MUC',
        noiDung: { mayTinh: true, taiKhoanNhanVien: true, taiKhoanKhoaPhong: true, taiSanKhac: true },
      },
      makeActor(),
      { ip: '127.0.0.1', requestId: 'req-bc-sync' },
    );

    const wb = new ExcelJS.Workbook();
    await wb.xlsx.load(buffer as unknown as Parameters<typeof wb.xlsx.load>[0]);
    expect(wb.worksheets.map((s) => s.name)).toEqual([
      'TongHop',
      'MayTinh',
      'TaiKhoanNhanVien',
      'TaiKhoanKhoaPhong',
    ]);

    // TongHop ẩn cột Tài sản khác khi tổng = 0 nhưng vẫn đủ cả 2 khoa
    const wsTongHop = wb.getWorksheet('TongHop')!;
    const tongHopHeaders: string[] = [];
    wsTongHop.getRow(9).eachCell((cell) => tongHopHeaders.push(String(cell.value ?? '')));
    expect(tongHopHeaders).not.toContain('Tài sản khác');

    // TaiKhoanNhanVien có cột "Dịch vụ khác" với giá trị từ giaTriTruong và không lặp dòng trống cho CSKH
    const wsNv = wb.getWorksheet('TaiKhoanNhanVien')!;
    const nvTexts: string[] = [];
    wsNv.eachRow((row) => row.eachCell((cell) => nvTexts.push(String(cell.value ?? ''))));
    expect(nvTexts).toContain('Dịch vụ khác');
    expect(nvTexts).toContain('VPN nội bộ');
    expect(nvTexts.some((t) => t.includes('Chưa có hồ sơ nhân viên'))).toBe(false);
    expect(nvTexts.some((t) => t.includes('1/2 khoa/phòng có dữ liệu'))).toBe(true);

    // TaiKhoanKhoaPhong không lặp dòng trống cho CNTT
    const wsHt = wb.getWorksheet('TaiKhoanKhoaPhong')!;
    const htTexts: string[] = [];
    wsHt.eachRow((row) => row.eachCell((cell) => htTexts.push(String(cell.value ?? ''))));
    expect(htTexts.some((t) => t.includes('Chưa có tài khoản / dịch vụ dùng chung'))).toBe(false);
    expect(htTexts.some((t) => t.includes('1/2 khoa/phòng có dữ liệu'))).toBe(true);
  });
});

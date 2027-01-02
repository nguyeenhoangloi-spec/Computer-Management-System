import { BadRequestException } from '@nestjs/common';
import {
  NhomThietBiCntt,
  TanSuatSuDung,
  TinhTrangTraThietBi,
  TrangThaiMuonThietBiCntt,
} from '@prisma/client';
import {
  CHE_DO_HIEN_THI_KHONG_CO_QUYEN,
  MA_QUYEN,
  MA_VAI_TRO,
  MUC_THOI_GIAN_MUON,
  PHAM_VI_DU_LIEU,
} from '@qltsbv/types';
import { describe, expect, it, vi } from 'vitest';
import type { AuditLogService } from '../../common/audit/audit-log.service';
import type { NguoiDungXacThuc } from '../../common/decorators/auth.decorators';
import type { PrismaService } from '../../common/prisma/prisma.service';
import { ThietBiCnttService, tinhThoiGianMuon } from './thiet-bi-cntt.service';

const ACTOR: NguoiDungXacThuc = {
  id: '11111111-1111-4111-8111-111111111111',
  phienId: 'sid-1',
  tenDangNhap: 'cntt.admin',
  hoTen: 'Huỳnh Hoa An Ninh',
  email: 'cntt@benhvien.local',
  chucDanh: 'Phòng CNTT',
  mfaDaBat: false,
  buocDoiMatKhau: false,
  cheDoHienThiKhongCoQuyen: CHE_DO_HIEN_THI_KHONG_CO_QUYEN.AN,
  phamViDuLieu: PHAM_VI_DU_LIEU.TOAN_BENH_VIEN,
  vaiTro: [{ id: 'role-1', maVaiTro: MA_VAI_TRO.ROOT, tenVaiTro: 'Root' }],
  quyen: [MA_QUYEN.THIET_BI_CNTT_XEM, MA_QUYEN.THIET_BI_CNTT_QUAN_LY],
  quyenTuVaiTro: [],
  quyenRieng: [],
  khoaPhongIds: [],
  coSoIds: [],
  khoaPhongPhamVi: [],
  coSoPhamVi: [],
};

const CTX = { ip: '127.0.0.1', requestId: 'req-muon-1' };
const FIXED_NOW = new Date('2026-12-31T03:00:00.000Z'); // 2026-12-31 10:00 Asia/Ho_Chi_Minh

interface FakeDevice {
  id: string;
  thuTu: number;
  tenThietBi: string;
  nhomThietBi: NhomThietBiCntt;
  model: string | null;
  serialNumber: string | null;
  hangSanXuat: string | null;
  xuatXu: string | null;
  namSanXuat: number | null;
  soLuongBanGiao: number;
  soLuongThucTe: number | null;
  soLuongHong: number;
  tanSuatSuDung: TanSuatSuDung | null;
  nguoiPhuTrach: string | null;
  ghiChu: string | null;
  ngayTao: Date;
  ngayCapNhat: Date;
  nguoiTaoId: string | null;
  nguoiCapNhatId: string | null;
  ngayLuuTru: Date | null;
}

interface FakeLoan {
  id: string;
  thietBiId: string;
  soLuong: number;
  khoaPhongId: string | null;
  donViMuon: string;
  nguoiMuon: string;
  soDienThoai: string | null;
  tuNgay: Date;
  denNgay: Date | null;
  ngayTraThucTe: Date | null;
  trangThai: TrangThaiMuonThietBiCntt;
  tinhTrangLucTra: TinhTrangTraThietBi | null;
  nguoiChoMuon: string | null;
  nguoiNhanTra: string | null;
  ghiChu: string | null;
  ghiChuTra: string | null;
  nguoiTaoId: string | null;
  nguoiCapNhatId: string | null;
  ngayTao: Date;
  ngayCapNhat: Date;
  ngayLuuTru: Date | null;
}

function createHarness() {
  const devices: FakeDevice[] = [
    {
      id: '22222222-2222-4222-8222-222222222222',
      thuTu: 1,
      tenThietBi: 'Đầu đọc vân tay',
      nhomThietBi: NhomThietBiCntt.MAY_IN_NGOAI_VI,
      model: 'ZK9500',
      serialNumber: null,
      hangSanXuat: 'ZKT',
      xuatXu: 'Trung Quốc',
      namSanXuat: 2024,
      soLuongBanGiao: 5,
      soLuongThucTe: 5,
      soLuongHong: 1,
      tanSuatSuDung: TanSuatSuDung.THUONG_XUYEN,
      nguoiPhuTrach: 'Huỳnh Hoa An Ninh',
      ghiChu: null,
      ngayTao: new Date('2026-12-01T00:00:00.000Z'),
      ngayCapNhat: new Date('2026-12-01T00:00:00.000Z'),
      nguoiTaoId: null,
      nguoiCapNhatId: null,
      ngayLuuTru: null,
    },
  ];
  const loans: FakeLoan[] = [];
  let loanSeq = 1;

  const attachDevice = (loan: FakeLoan) => {
    const tb = devices.find((d) => d.id === loan.thietBiId)!;
    return {
      ...loan,
      thietBi: {
        id: tb.id,
        tenThietBi: tb.tenThietBi,
        nhomThietBi: tb.nhomThietBi,
        model: tb.model,
        serialNumber: tb.serialNumber,
        soLuongBanGiao: tb.soLuongBanGiao,
        soLuongThucTe: tb.soLuongThucTe,
        soLuongHong: tb.soLuongHong,
      },
    };
  };

  const matchLoanWhere = (
    l: FakeLoan,
    where?: {
      id?: string | { not?: string };
      thietBiId?: string;
      trangThai?: TrangThaiMuonThietBiCntt;
      ngayLuuTru?: null;
    },
  ) => {
    if (!where) return true;
    if (where.ngayLuuTru === null && l.ngayLuuTru !== null) return false;
    if (where.thietBiId && l.thietBiId !== where.thietBiId) return false;
    if (where.trangThai && l.trangThai !== where.trangThai) return false;
    if (typeof where.id === 'string' && l.id !== where.id) return false;
    if (typeof where.id === 'object' && where.id?.not && l.id === where.id.not) return false;
    return true;
  };

  const mockPrisma = {
    $transaction: vi.fn(async (fn: (tx: unknown) => Promise<unknown>) => fn(mockPrisma)),
    khoaPhong: {
      findFirst: vi.fn(async () => null),
    },
    thietBiPhongCntt: {
      findMany: vi.fn(async () => devices.filter((d) => d.ngayLuuTru === null)),
      findFirst: vi.fn(async ({ where }: { where: { id?: string; ngayLuuTru?: null } }) =>
        devices.find(
          (d) =>
            (!where.id || d.id === where.id) &&
            (where.ngayLuuTru !== null || d.ngayLuuTru === null),
        ) ?? null,
      ),
      update: vi.fn(async ({ where, data }: { where: { id: string }; data: Partial<FakeDevice> }) => {
        const idx = devices.findIndex((d) => d.id === where.id);
        devices[idx] = { ...devices[idx]!, ...data, ngayCapNhat: FIXED_NOW };
        return devices[idx]!;
      }),
    },
    phieuMuonThietBiCntt: {
      findMany: vi.fn(async ({ where }: { where?: Parameters<typeof matchLoanWhere>[1] } = {}) =>
        loans.filter((l) => matchLoanWhere(l, where)).map(attachDevice),
      ),
      findFirst: vi.fn(async ({ where }: { where?: Parameters<typeof matchLoanWhere>[1] } = {}) => {
        const found = loans.find((l) => matchLoanWhere(l, where));
        return found ? attachDevice(found) : null;
      }),
      aggregate: vi.fn(async ({ where }: { where?: Parameters<typeof matchLoanWhere>[1] } = {}) => {
        const sum = loans
          .filter((l) => matchLoanWhere(l, where))
          .reduce((acc, item) => acc + item.soLuong, 0);
        return { _sum: { soLuong: sum || null } };
      }),
      create: vi.fn(async ({ data }: { data: Partial<FakeLoan> & { thietBiId: string; donViMuon: string; nguoiMuon: string; tuNgay: Date } }) => {
        const created: FakeLoan = {
          id: `33333333-3333-4333-8333-33333333330${loanSeq++}`,
          thietBiId: data.thietBiId,
          soLuong: data.soLuong ?? 1,
          khoaPhongId: data.khoaPhongId ?? null,
          donViMuon: data.donViMuon,
          nguoiMuon: data.nguoiMuon,
          soDienThoai: data.soDienThoai ?? null,
          tuNgay: data.tuNgay,
          denNgay: data.denNgay ?? null,
          ngayTraThucTe: data.ngayTraThucTe ?? null,
          trangThai: data.trangThai ?? TrangThaiMuonThietBiCntt.DANG_MUON,
          tinhTrangLucTra: data.tinhTrangLucTra ?? null,
          nguoiChoMuon: data.nguoiChoMuon ?? null,
          nguoiNhanTra: data.nguoiNhanTra ?? null,
          ghiChu: data.ghiChu ?? null,
          ghiChuTra: data.ghiChuTra ?? null,
          nguoiTaoId: data.nguoiTaoId ?? null,
          nguoiCapNhatId: data.nguoiCapNhatId ?? null,
          ngayTao: FIXED_NOW,
          ngayCapNhat: FIXED_NOW,
          ngayLuuTru: null,
        };
        loans.push(created);
        return attachDevice(created);
      }),
      update: vi.fn(async ({ where, data }: { where: { id: string }; data: Partial<FakeLoan> }) => {
        const idx = loans.findIndex((l) => l.id === where.id);
        loans[idx] = { ...loans[idx]!, ...data, ngayCapNhat: FIXED_NOW };
        return attachDevice(loans[idx]!);
      }),
    },
  };

  const mockAuditLog = { ghi: vi.fn(async () => undefined) };
  const service = new ThietBiCnttService(
    mockPrisma as unknown as PrismaService,
    mockAuditLog as unknown as AuditLogService,
  );

  return { service, devices, loans, mockAuditLog };
}

describe('tinhThoiGianMuon', () => {
  it('tính đúng trạng thái không giới hạn, trong hạn, sắp đến hạn, quá hạn và đã trả', () => {
    const khongGioiHan = tinhThoiGianMuon(
      {
        trangThai: TrangThaiMuonThietBiCntt.DANG_MUON,
        tuNgay: new Date('2026-12-20T00:00:00.000Z'),
        denNgay: null,
        ngayTraThucTe: null,
      },
      '2026-12-31',
    );
    expect(khongGioiHan).toEqual({
      mucThoiGian: MUC_THOI_GIAN_MUON.KHONG_GIOI_HAN,
      soNgayDaMuon: 11,
      soNgayConLai: null,
    });

    const sapDenHan = tinhThoiGianMuon(
      {
        trangThai: TrangThaiMuonThietBiCntt.DANG_MUON,
        tuNgay: new Date('2026-12-28T00:00:00.000Z'),
        denNgay: new Date('2026-12-31T00:00:00.000Z'),
        ngayTraThucTe: null,
      },
      '2026-12-31',
    );
    expect(sapDenHan.mucThoiGian).toBe(MUC_THOI_GIAN_MUON.SAP_DEN_HAN);
    expect(sapDenHan.soNgayConLai).toBe(0);

    const quaHan = tinhThoiGianMuon(
      {
        trangThai: TrangThaiMuonThietBiCntt.DANG_MUON,
        tuNgay: new Date('2026-12-10T00:00:00.000Z'),
        denNgay: new Date('2026-12-29T00:00:00.000Z'),
        ngayTraThucTe: null,
      },
      '2026-12-31',
    );
    expect(quaHan.mucThoiGian).toBe(MUC_THOI_GIAN_MUON.QUA_HAN);
    expect(quaHan.soNgayConLai).toBe(-2);

    const daTra = tinhThoiGianMuon(
      {
        trangThai: TrangThaiMuonThietBiCntt.DA_TRA,
        tuNgay: new Date('2026-12-10T00:00:00.000Z'),
        denNgay: new Date('2026-12-20T00:00:00.000Z'),
        ngayTraThucTe: new Date('2026-12-15T00:00:00.000Z'),
      },
      '2026-12-31',
    );
    expect(daTra).toEqual({
      mucThoiGian: MUC_THOI_GIAN_MUON.DA_TRA,
      soNgayDaMuon: 5,
      soNgayConLai: null,
    });
  });
});

describe('ThietBiCnttService - Cho mượn & Thu hồi', () => {
  it('tạo phiếu mượn không giới hạn mặc định và chặn khi vượt số lượng khả dụng', async () => {
    const { service, devices, mockAuditLog } = createHarness();
    const deviceId = devices[0]!.id; // 5 thực tế - 1 hỏng = 4 khả dụng

    const created = await service.taoPhieuMuon(
      {
        thietBiId: deviceId,
        soLuong: 3,
        donViMuon: 'Phòng Kế toán',
        nguoiMuon: 'Nguyễn Thị Lan',
        tuNgay: '2026-12-25',
        denNgay: null,
        ghiChu: 'Hỗ trợ quét vân tay đợt kiểm tra',
      },
      ACTOR,
      CTX,
      FIXED_NOW,
    );

    expect(created.mucThoiGian).toBe(MUC_THOI_GIAN_MUON.KHONG_GIOI_HAN);
    expect(created.soNgayDaMuon).toBe(6);
    expect(created.denNgay).toBeNull();
    expect(mockAuditLog.ghi).toHaveBeenCalledWith(
      expect.objectContaining({ hanhDong: 'CHO_MUON_THIET_BI_CNTT' }),
    );

    // Chỉ còn 1 khả dụng -> mượn 2 phải bị chặn
    await expect(
      service.taoPhieuMuon(
        {
          thietBiId: deviceId,
          soLuong: 2,
          donViMuon: 'Khoa Khám bệnh',
          nguoiMuon: 'Trần Văn Minh',
          tuNgay: '2026-12-31',
          denNgay: '2027-01-05',
        },
        ACTOR,
        CTX,
        FIXED_NOW,
      ),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('hỗ trợ trả một phần (tách lịch sử đã trả và giữ phần còn lại) rồi trả đủ phần còn lại', async () => {
    const { service, devices } = createHarness();
    const loan = await service.taoPhieuMuon(
      {
        thietBiId: devices[0]!.id,
        soLuong: 3,
        donViMuon: 'Phòng Kế toán',
        nguoiMuon: 'Nguyễn Thị Lan',
        tuNgay: '2026-12-20',
        denNgay: null,
      },
      ACTOR,
      CTX,
      FIXED_NOW,
    );

    // Trả trước 1 cái
    const partial = await service.traThietBi(
      loan.id,
      {
        ngayTraThucTe: '2026-12-28',
        soLuongTra: 1,
        tinhTrangLucTra: TinhTrangTraThietBi.BINH_THUONG,
        ghiChuTra: 'Trả trước 1 đầu đọc',
      },
      ACTOR,
      CTX,
      FIXED_NOW,
    );

    expect(partial.phieuDaTra.trangThai).toBe(TrangThaiMuonThietBiCntt.DA_TRA);
    expect(partial.phieuDaTra.soLuong).toBe(1);
    expect(partial.phieuDaTra.soNgayDaMuon).toBe(8);
    expect(partial.phieuConLai?.trangThai).toBe(TrangThaiMuonThietBiCntt.DANG_MUON);
    expect(partial.phieuConLai?.soLuong).toBe(2);

    // Trả nốt 2 cái còn lại
    const full = await service.traThietBi(
      loan.id,
      {
        ngayTraThucTe: '2026-12-31',
        tinhTrangLucTra: TinhTrangTraThietBi.BINH_THUONG,
      },
      ACTOR,
      CTX,
      FIXED_NOW,
    );
    expect(full.phieuDaTra.trangThai).toBe(TrangThaiMuonThietBiCntt.DA_TRA);
    expect(full.phieuDaTra.soLuong).toBe(2);
    expect(full.phieuConLai).toBeNull();
  });

  it('chặn giảm số lượng khả dụng hoặc xóa thiết bị khi đang cho mượn', async () => {
    const { service, devices } = createHarness();
    const deviceId = devices[0]!.id;

    await service.taoPhieuMuon(
      {
        thietBiId: deviceId,
        soLuong: 3,
        donViMuon: 'Khoa Ngoại',
        nguoiMuon: 'Lê Minh Tuấn',
        tuNgay: '2026-12-29',
        denNgay: '2026-12-30',
      },
      ACTOR,
      CTX,
      FIXED_NOW,
    );

    // Tổng 5, hỏng 3 -> chỉ còn 2 khả dụng < 3 đang mượn => phải chặn
    await expect(
      service.capNhat(deviceId, { soLuongHong: 3 }, ACTOR, CTX),
    ).rejects.toBeInstanceOf(BadRequestException);

    // Xóa thiết bị đang có phiếu cho mượn => phải chặn
    await expect(service.xoaMem(deviceId, ACTOR, CTX)).rejects.toBeInstanceOf(BadRequestException);
  });

  it('sắp xếp ưu tiên phiếu quá hạn trước và lọc chính xác theo loại hạn', async () => {
    const { service, devices } = createHarness();
    const deviceId = devices[0]!.id;

    await service.taoPhieuMuon(
      {
        thietBiId: deviceId,
        soLuong: 1,
        donViMuon: 'Phòng Kế toán',
        nguoiMuon: 'Người A',
        tuNgay: '2026-12-20',
        denNgay: null,
      },
      ACTOR,
      CTX,
      FIXED_NOW,
    );
    await service.taoPhieuMuon(
      {
        thietBiId: deviceId,
        soLuong: 1,
        donViMuon: 'Khoa Nội',
        nguoiMuon: 'Người B',
        tuNgay: '2026-12-20',
        denNgay: '2026-12-29', // Quá hạn 2 ngày
      },
      ACTOR,
      CTX,
      FIXED_NOW,
    );
    await service.taoPhieuMuon(
      {
        thietBiId: deviceId,
        soLuong: 1,
        donViMuon: 'Khoa Dược',
        nguoiMuon: 'Người C',
        tuNgay: '2026-12-28',
        denNgay: '2027-01-02', // Sắp đến hạn (còn 2 ngày)
      },
      ACTOR,
      CTX,
      FIXED_NOW,
    );

    const all = await service.danhSachPhieuMuon({}, FIXED_NOW);
    expect(all.danhSach.map((x) => x.mucThoiGian)).toEqual([
      MUC_THOI_GIAN_MUON.QUA_HAN,
      MUC_THOI_GIAN_MUON.SAP_DEN_HAN,
      MUC_THOI_GIAN_MUON.KHONG_GIOI_HAN,
    ]);
    expect(all.thongKe).toMatchObject({
      soPhieuDangMuon: 3,
      tongSoLuongDangMuon: 3,
      soPhieuKhongGioiHan: 1,
      soPhieuCoHan: 2,
      soPhieuSapDenHan: 1,
      soPhieuQuaHan: 1,
      soPhieuDaTra: 0,
    });

    const canChuY = await service.danhSachPhieuMuon({ loaiHan: 'can_chu_y' }, FIXED_NOW);
    expect(canChuY.danhSach).toHaveLength(2);
  });
});

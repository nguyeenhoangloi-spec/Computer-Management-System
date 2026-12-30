import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  LoaiMayTinh,
  LoaiOCung,
  PhamViDichVuCntt,
  Prisma,
  TinhTrangThuHoiDichVu,
  TrangThaiLamViec,
  TrangThaiTaiSan,
} from '@prisma/client';
import {
  MA_QUYEN,
  NHAN_LOAI_MAY_TINH,
  NHAN_TRANG_THAI_TAI_SAN,
  laNguoiDungRoot,
  type KieuBoCucBaoCaoKhoaPhong,
  type XemTruocBaoCaoKhoaPhongDto,
  type XemTruocBaoCaoKhoaPhongItemDto,
} from '@qltsbv/types';
import type { XuatBaoCaoKhoaPhongInput } from '@qltsbv/validation';
import ExcelJS from 'exceljs';
import { AuditLogService } from '../../common/audit/audit-log.service';
import type { NguoiDungXacThuc } from '../../common/decorators/auth.decorators';
import { taoDieuKienKhoaPhongTheoPhamVi } from '../../common/guards/khoa-phong-scope.helper';
import { PrismaService } from '../../common/prisma/prisma.service';
import {
  CO_CHU_EXCEL,
  FONT_BAO_CAO,
  MAU_EXCEL,
  VIEN_MONG,
  VIEN_TONG_CONG,
  apDungToneO,
  cauHinhInTrangA4Ngang,
  dinhDangNgayVn,
  dinhDangDongTieuDeBang,
  giaTriExcelAnToan,
  layNgayHomNayVnIso,
  taoDongNhomBang,
  taoPhanChanKyTen,
  taoPhanDauBieuMau,
  taoTenSheetAnToan,
  tinhChieuCaoDongTuNoiDung,
  type ExcelTrangThaiTone,
} from '../../common/utils/bao-cao-excel.util';
import { boDauChuThuong } from '../../common/utils/spreadsheet.util';

export interface RequestAuditMeta {
  ip: string | null;
  requestId: string | null;
}

interface QuyenBaoCao {
  mayTinh: boolean;
  dichVu: boolean;
  taiSan: boolean;
}

interface NoiDungBaoCaoChuanHoa {
  mayTinh: boolean;
  taiKhoanNhanVien: boolean;
  taiKhoanKhoaPhong: boolean;
  taiSanKhac: boolean;
}

interface KhoaPhongRow {
  id: string;
  maKhoaPhong: string;
  tenKhoaPhong: string;
  truongKhoa: string | null;
  tang: { tenTang: string } | null;
}

interface MayTinhBaoCaoRow {
  id: string;
  maMayTinh: string;
  tenMay: string;
  hostname: string;
  loaiMay: LoaiMayTinh;
  taiSan: {
    maTaiSan: string;
    khoaPhongId: string;
    serialNumber: string | null;
    hangSanXuat: string | null;
    model: string | null;
    nguoiSuDung: string | null;
    trangThai: TrangThaiTaiSan;
    hanBaoHanh: Date | null;
    viTri: { tenViTri: string; phongLamViec: { tenPhong: string } | null } | null;
  };
  cauHinh: {
    cpu: string | null;
    ramGb: number | null;
    heDieuHanh: string | null;
    phienBanOs: string | null;
    trangThaiKichHoatOs: string | null;
    antivirus: string | null;
  } | null;
  oCung: Array<{ loaiOCung: LoaiOCung; dungLuongGb: number }>;
  cardMang: Array<{ diaChiIp: string | null; laCardChinh: boolean }>;
}

interface DanhMucDichVuBaoCaoRow {
  id: string;
  maKhoa: string;
  maDichVu: string;
  tenDichVu: string;
  phamVi: PhamViDichVuCntt;
  dangSuDung: boolean;
  thuTu: number;
}

interface NhanVienBaoCaoRow {
  id: string;
  maNhanVien: string;
  hoTen: string;
  khoaPhongId: string | null;
  tenKhoaPhong: string;
  chucDanh: string;
  soDienThoai: string | null;
  trangThaiLamViec: TrangThaiLamViec;
  daHoanTatThuHoi: boolean;
  dichVu: Array<{
    danhMucDichVuId: string;
    daCap: boolean;
    daKichHoat: boolean;
    thongTinQuanLy: string;
    chiTietPhu?: string | null;
    giaTriTruong?: Prisma.JsonValue;
    ngayHetHan: Date | null;
    tinhTrangThuHoi: TinhTrangThuHoiDichVu;
  }>;
}

interface DichVuHeThongBaoCaoRow {
  id: string;
  danhMucDichVuId: string;
  khoaPhongId: string | null;
  donViSuDung: string;
  tenDoiTuong: string;
  thongTinQuanLy: string;
  chiTietPhu: string | null;
  daKichHoat: boolean;
  ngayBatDau: Date | null;
  ngayHetHan: Date | null;
  nguoiPhuTrach: string | null;
  giaTriTruong: Prisma.JsonValue;
  ghiChu: string | null;
  danhMucDichVu: { tenDichVu: string };
}

interface TaiSanKhacBaoCaoRow {
  id: string;
  maTaiSan: string;
  tenTaiSan: string;
  khoaPhongId: string;
  serialNumber: string | null;
  hangSanXuat: string | null;
  model: string | null;
  nguoiSuDung: string | null;
  trangThai: TrangThaiTaiSan;
  hanBaoHanh: Date | null;
  ghiChuKyThuat: string | null;
  nhomTaiSan: { tenNhom: string };
  viTri: { tenViTri: string; phongLamViec: { tenPhong: string } | null } | null;
}

interface DuLieuKhoaPhongTongHop {
  khoa: KhoaPhongRow;
  mayTinh: MayTinhBaoCaoRow[];
  nhanVien: NhanVienBaoCaoRow[];
  dichVuHeThong: DichVuHeThongBaoCaoRow[];
  taiSanKhac: TaiSanKhacBaoCaoRow[];
  soTaiKhoanCaNhan: number;
  soTaiKhoanKhoaDangDung: number;
  soMayDangSuDung: number;
  soMayDuPhong: number;
  soMayKhac: number;
  phanBoOs: Array<{ tenOs: string; soLuong: number }>;
}

function chuanHoaTenKhoaSoKhop(ten: string | null | undefined): string {
  return boDauChuThuong((ten ?? '').replace(/\([^)]*\)/g, ' '))
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function dinhDangOCung(oCung: ReadonlyArray<{ loaiOCung: LoaiOCung; dungLuongGb: number }>): string {
  if (!oCung || oCung.length === 0) return '';
  return oCung
    .map((o) => {
      const dl = o.dungLuongGb >= 1024 && o.dungLuongGb % 1024 === 0
        ? `${o.dungLuongGb / 1024} TB`
        : `${o.dungLuongGb} GB`;
      return `${dl} ${o.loaiOCung}`;
    })
    .join(' + ');
}

function dinhDangHeDieuHanhDayDu(cauHinh: MayTinhBaoCaoRow['cauHinh']): string {
  if (!cauHinh?.heDieuHanh?.trim()) return 'Chưa xác định';
  const base = cauHinh.heDieuHanh.trim();
  const ver = cauHinh.phienBanOs?.trim();
  const act = cauHinh.trangThaiKichHoatOs?.trim();
  const parts = [ver && !base.includes(ver) ? `${base} (${ver})` : base];
  if (act) parts.push(act);
  return parts.join(' · ');
}

function dinhDangViTri(viTri: MayTinhBaoCaoRow['taiSan']['viTri']): string {
  if (!viTri) return '';
  const phong = viTri.phongLamViec?.tenPhong?.trim();
  const vt = viTri.tenViTri?.trim();
  if (phong && vt && boDauChuThuong(phong) !== boDauChuThuong(vt)) {
    return `${phong} — ${vt}`;
  }
  return phong || vt || '';
}

function parseJsonStringMap(raw: Prisma.JsonValue | null | undefined): Record<string, string> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (typeof v === 'string' && v.trim()) out[k] = v.trim();
  }
  return out;
}

function toneTrangThaiTaiSan(tt: TrangThaiTaiSan): ExcelTrangThaiTone {
  if (tt === TrangThaiTaiSan.DANG_SU_DUNG) return 'ok';
  if (tt === TrangThaiTaiSan.DU_PHONG || tt === TrangThaiTaiSan.DANG_BAO_TRI) return 'warn';
  if (tt === TrangThaiTaiSan.HU_HONG || tt === TrangThaiTaiSan.DANG_SUA_CHUA || tt === TrangThaiTaiSan.CHO_THANH_LY) {
    return 'danger';
  }
  return 'muted';
}

function taoSlugAnToan(raw: string): string {
  return (
    boDauChuThuong(raw)
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 24) || 'khoa'
  );
}

const SO_NGAY_SAP_HET_HAN_EXCEL = 30;

function layMoTaDichVuNhanVien(dv: NhanVienBaoCaoRow['dichVu'][number]): string {
  const chinh = dv.thongTinQuanLy.trim();
  if (chinh) return chinh;
  const phu = dv.chiTietPhu?.trim();
  if (phu) return phu;
  const giaTriDong = Object.values(parseJsonStringMap(dv.giaTriTruong));
  if (giaTriDong.length > 0) return giaTriDong.join(' · ');
  return '';
}

function tinhToneHanSuDung(
  ngayHetHan: Date | null | undefined,
  ngayHomNayIso: string,
): ExcelTrangThaiTone | null {
  if (!ngayHetHan) return null;
  const hanIso = ngayHetHan.toISOString().slice(0, 10);
  const soNgayConLai = Math.round(
    (Date.parse(`${hanIso}T00:00:00Z`) - Date.parse(`${ngayHomNayIso}T00:00:00Z`)) / 86_400_000,
  );
  if (soNgayConLai <= 0) return 'danger';
  if (soNgayConLai <= SO_NGAY_SAP_HET_HAN_EXCEL) return 'warn';
  return null;
}

function dinhDangODichVuNhanVien(
  dv: NhanVienBaoCaoRow['dichVu'][number] | undefined,
  ngayHomNayIso: string,
): { text: string; tone: ExcelTrangThaiTone } {
  if (!dv || !dv.daCap) {
    return { text: '—', tone: 'muted' };
  }
  const tk = layMoTaDichVuNhanVien(dv);
  if (dv.tinhTrangThuHoi === TinhTrangThuHoiDichVu.DA_THU_HOI) {
    return { text: tk ? `${giaTriExcelAnToan(tk)}\n(Đã thu hồi)` : 'Đã thu hồi', tone: 'muted' };
  }
  const hanStr = dv.ngayHetHan ? dinhDangNgayVn(dv.ngayHetHan) : '';
  const hanTone = tinhToneHanSuDung(dv.ngayHetHan, ngayHomNayIso);

  let tone: ExcelTrangThaiTone = tk ? 'default' : 'info';
  if (!dv.daKichHoat) {
    tone = 'warn';
  } else if (hanTone) {
    tone = hanTone;
  }

  if (!tk) {
    const label = !dv.daKichHoat ? 'Đã có (chưa kích hoạt)' : 'Đã có (chưa cập nhật)';
    return { text: hanStr ? `${label}\nHSD: ${hanStr}` : label, tone };
  }

  const lines = [giaTriExcelAnToan(tk)];
  if (!dv.daKichHoat) {
    lines.push('(Chưa kích hoạt)');
  } else if (hanStr) {
    lines.push(`HSD: ${hanStr}`);
  }
  return { text: lines.join('\n'), tone };
}

@Injectable()
export class BaoCaoKhoaPhongExcelService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditLog: AuditLogService,
  ) {}

  private xacDinhQuyen(user: NguoiDungXacThuc): QuyenBaoCao {
    const isRoot = laNguoiDungRoot(user.vaiTro);
    const set = new Set(user.quyen);
    return {
      mayTinh: isRoot || set.has(MA_QUYEN.MAY_TINH_XEM),
      dichVu: isRoot || set.has(MA_QUYEN.DICH_VU_CNTT_XEM),
      taiSan: isRoot || set.has(MA_QUYEN.TAI_SAN_XEM),
    };
  }

  private chuanHoaNoiDung(
    raw: XuatBaoCaoKhoaPhongInput['noiDung'],
    quyen: QuyenBaoCao,
  ): NoiDungBaoCaoChuanHoa {
    return {
      mayTinh: quyen.mayTinh && (raw?.mayTinh ?? true),
      taiKhoanNhanVien: quyen.dichVu && (raw?.taiKhoanNhanVien ?? true),
      taiKhoanKhoaPhong: quyen.dichVu && (raw?.taiKhoanKhoaPhong ?? true),
      taiSanKhac: quyen.taiSan && (raw?.taiSanKhac ?? true),
    };
  }

  private async thuThapDuLieuBaoCao(
    input: XuatBaoCaoKhoaPhongInput,
    user: NguoiDungXacThuc,
    chiDemXemTruoc = false,
  ): Promise<{
    ngayIso: string;
    quyen: QuyenBaoCao;
    noiDung: NoiDungBaoCaoChuanHoa;
    toanBoPhamVi: boolean;
    danhMucCaNhan: DanhMucDichVuBaoCaoRow[];
    nhomKhoa: DuLieuKhoaPhongTongHop[];
  }> {
    const quyen = this.xacDinhQuyen(user);
    if (!quyen.mayTinh && !quyen.dichVu && !quyen.taiSan) {
      throw new ForbiddenException(
        'Tài khoản của bạn chưa được cấp quyền xem máy tính, tài sản hoặc dịch vụ CNTT để xuất báo cáo.',
      );
    }

    const noiDung = chiDemXemTruoc
      ? {
          mayTinh: quyen.mayTinh,
          taiKhoanNhanVien: quyen.dichVu,
          taiKhoanKhoaPhong: quyen.dichVu,
          taiSanKhac: quyen.taiSan,
        }
      : this.chuanHoaNoiDung(input.noiDung, quyen);

    if (
      !chiDemXemTruoc &&
      !noiDung.mayTinh &&
      !noiDung.taiKhoanNhanVien &&
      !noiDung.taiKhoanKhoaPhong &&
      !noiDung.taiSanKhac
    ) {
      throw new BadRequestException('Vui lòng chọn ít nhất một nhóm nội dung để đưa vào báo cáo.');
    }

    const khoaIdsYeuCau = input.khoaPhongIds
      ? [...new Set(input.khoaPhongIds.filter(Boolean))]
      : [];
    const toanBoPhamVi = khoaIdsYeuCau.length === 0;

    const scopeKhoa = taoDieuKienKhoaPhongTheoPhamVi(user);
    const khoaRows: KhoaPhongRow[] = await this.prisma.khoaPhong.findMany({
      where: {
        AND: [
          { ngayLuuTru: null },
          scopeKhoa,
          ...(khoaIdsYeuCau.length > 0 ? [{ id: { in: khoaIdsYeuCau } }] : []),
        ],
      },
      select: {
        id: true,
        maKhoaPhong: true,
        tenKhoaPhong: true,
        truongKhoa: true,
        tang: { select: { tenTang: true } },
      },
      orderBy: [{ tenKhoaPhong: 'asc' }],
    });

    if (khoaIdsYeuCau.length > 0 && khoaRows.length === 0) {
      throw new NotFoundException(
        'Không tìm thấy khoa/phòng nào hợp lệ trong phạm vi quản lý của bạn.',
      );
    }
    if (khoaIdsYeuCau.length > 0 && khoaRows.length < khoaIdsYeuCau.length) {
      throw new ForbiddenException(
        'Một hoặc nhiều khoa/phòng đã chọn không tồn tại hoặc nằm ngoài phạm vi truy cập của bạn.',
      );
    }

    const khoaIds = khoaRows.map((k) => k.id);
    const khoaIdSet = new Set(khoaIds);
    const khoaIdByNormName = new Map<string, string>();
    for (const k of khoaRows) {
      const norm = chuanHoaTenKhoaSoKhop(k.tenKhoaPhong);
      if (norm && !khoaIdByNormName.has(norm)) khoaIdByNormName.set(norm, k.id);
    }

    const [mayTinhRows, danhMucRows, nhanVienRows, dichVuHeThongRows, taiSanKhacRows] =
      await Promise.all([
        noiDung.mayTinh && khoaIds.length > 0
          ? this.prisma.mayTinh.findMany({
              where: {
                taiSan: {
                  khoaPhongId: { in: khoaIds },
                  ngayLuuTru: null,
                },
              },
              select: {
                id: true,
                maMayTinh: true,
                tenMay: true,
                hostname: true,
                loaiMay: true,
                taiSan: {
                  select: {
                    maTaiSan: true,
                    khoaPhongId: true,
                    serialNumber: true,
                    hangSanXuat: true,
                    model: true,
                    nguoiSuDung: true,
                    trangThai: true,
                    hanBaoHanh: true,
                    viTri: {
                      select: {
                        tenViTri: true,
                        phongLamViec: { select: { tenPhong: true } },
                      },
                    },
                  },
                },
                cauHinh: {
                  select: {
                    cpu: true,
                    ramGb: true,
                    heDieuHanh: true,
                    phienBanOs: true,
                    trangThaiKichHoatOs: true,
                    antivirus: true,
                  },
                },
                oCung: {
                  select: { loaiOCung: true, dungLuongGb: true },
                  orderBy: { id: 'asc' },
                },
                cardMang: {
                  select: { diaChiIp: true, laCardChinh: true },
                  orderBy: { laCardChinh: 'desc' },
                  take: 1,
                },
              },
              orderBy: [{ taiSan: { maTaiSan: 'asc' } }],
            })
          : Promise.resolve([] as MayTinhBaoCaoRow[]),

        noiDung.taiKhoanNhanVien && khoaIds.length > 0
          ? this.prisma.danhMucDichVuCntt.findMany({
              where: { ngayLuuTru: null },
              select: {
                id: true,
                maKhoa: true,
                maDichVu: true,
                tenDichVu: true,
                phamVi: true,
                dangSuDung: true,
                thuTu: true,
              },
              orderBy: [{ thuTu: 'asc' }, { maDichVu: 'asc' }],
            })
          : Promise.resolve([] as DanhMucDichVuBaoCaoRow[]),

        noiDung.taiKhoanNhanVien && khoaIds.length > 0
          ? this.prisma.nhanVienBenhVien.findMany({
              where: {
                ngayLuuTru: null,
                OR: [
                  { khoaPhongId: { in: khoaIds } },
                  { khoaPhongId: null },
                ],
              },
              select: {
                id: true,
                maNhanVien: true,
                hoTen: true,
                khoaPhongId: true,
                tenKhoaPhong: true,
                chucDanh: true,
                soDienThoai: true,
                trangThaiLamViec: true,
                daHoanTatThuHoi: true,
                dichVu: {
                  where: { danhMucDichVu: { ngayLuuTru: null } },
                  select: {
                    danhMucDichVuId: true,
                    daCap: true,
                    daKichHoat: true,
                    thongTinQuanLy: true,
                    chiTietPhu: true,
                    giaTriTruong: true,
                    ngayHetHan: true,
                    tinhTrangThuHoi: true,
                  },
                },
              },
              orderBy: [{ hoTen: 'asc' }, { maNhanVien: 'asc' }],
            })
          : Promise.resolve([] as NhanVienBaoCaoRow[]),

        noiDung.taiKhoanKhoaPhong && khoaIds.length > 0
          ? this.prisma.dichVuHeThongCntt.findMany({
              where: {
                ngayLuuTru: null,
                danhMucDichVu: { ngayLuuTru: null },
                OR: [
                  { khoaPhongId: { in: khoaIds } },
                  { khoaPhongId: null },
                ],
              },
              select: {
                id: true,
                danhMucDichVuId: true,
                khoaPhongId: true,
                donViSuDung: true,
                tenDoiTuong: true,
                thongTinQuanLy: true,
                chiTietPhu: true,
                daKichHoat: true,
                ngayBatDau: true,
                ngayHetHan: true,
                nguoiPhuTrach: true,
                giaTriTruong: true,
                ghiChu: true,
                danhMucDichVu: { select: { tenDichVu: true } },
              },
              orderBy: [{ donViSuDung: 'asc' }, { thongTinQuanLy: 'asc' }],
            })
          : Promise.resolve([] as DichVuHeThongBaoCaoRow[]),

        noiDung.taiSanKhac && khoaIds.length > 0
          ? this.prisma.taiSan.findMany({
              where: {
                khoaPhongId: { in: khoaIds },
                ngayLuuTru: null,
                mayTinh: { is: null },
              },
              select: {
                id: true,
                maTaiSan: true,
                tenTaiSan: true,
                khoaPhongId: true,
                serialNumber: true,
                hangSanXuat: true,
                model: true,
                nguoiSuDung: true,
                trangThai: true,
                hanBaoHanh: true,
                ghiChuKyThuat: true,
                nhomTaiSan: { select: { tenNhom: true } },
                viTri: {
                  select: {
                    tenViTri: true,
                    phongLamViec: { select: { tenPhong: true } },
                  },
                },
              },
              orderBy: [{ maTaiSan: 'asc' }],
            })
          : Promise.resolve([] as TaiSanKhacBaoCaoRow[]),
      ]);

    const mayTheoKhoa = new Map<string, MayTinhBaoCaoRow[]>();
    for (const mt of mayTinhRows) {
      const list = mayTheoKhoa.get(mt.taiSan.khoaPhongId) ?? [];
      list.push(mt);
      mayTheoKhoa.set(mt.taiSan.khoaPhongId, list);
    }

    const nvTheoKhoa = new Map<string, NhanVienBaoCaoRow[]>();
    const danhMucDuocCapSet = new Set<string>();
    for (const nv of nhanVienRows) {
      let targetKhoaId: string | undefined;
      if (nv.khoaPhongId && khoaIdSet.has(nv.khoaPhongId)) {
        targetKhoaId = nv.khoaPhongId;
      } else if (!nv.khoaPhongId) {
        targetKhoaId = khoaIdByNormName.get(chuanHoaTenKhoaSoKhop(nv.tenKhoaPhong));
      }
      if (!targetKhoaId) continue;
      const list = nvTheoKhoa.get(targetKhoaId) ?? [];
      list.push(nv);
      nvTheoKhoa.set(targetKhoaId, list);
      for (const dv of nv.dichVu) {
        if (dv.daCap) danhMucDuocCapSet.add(dv.danhMucDichVuId);
      }
    }

    const dvHtTheoKhoa = new Map<string, DichVuHeThongBaoCaoRow[]>();
    for (const ht of dichVuHeThongRows) {
      let targetKhoaId: string | undefined;
      if (ht.khoaPhongId && khoaIdSet.has(ht.khoaPhongId)) {
        targetKhoaId = ht.khoaPhongId;
      } else if (!ht.khoaPhongId) {
        targetKhoaId = khoaIdByNormName.get(chuanHoaTenKhoaSoKhop(ht.donViSuDung));
      }
      if (!targetKhoaId) continue;
      const list = dvHtTheoKhoa.get(targetKhoaId) ?? [];
      list.push(ht);
      dvHtTheoKhoa.set(targetKhoaId, list);
    }

    const taiSanKhacTheoKhoa = new Map<string, TaiSanKhacBaoCaoRow[]>();
    for (const ts of taiSanKhacRows) {
      const list = taiSanKhacTheoKhoa.get(ts.khoaPhongId) ?? [];
      list.push(ts);
      taiSanKhacTheoKhoa.set(ts.khoaPhongId, list);
    }

    const danhMucCaNhan = danhMucRows.filter(
      (dm) =>
        (dm.phamVi === PhamViDichVuCntt.CA_NHAN && dm.dangSuDung) ||
        danhMucDuocCapSet.has(dm.id),
    );

    const nhomKhoa: DuLieuKhoaPhongTongHop[] = khoaRows.map((khoa) => {
      const dsMay = mayTheoKhoa.get(khoa.id) ?? [];
      const dsNv = nvTheoKhoa.get(khoa.id) ?? [];
      const dsHt = dvHtTheoKhoa.get(khoa.id) ?? [];
      const dsTs = taiSanKhacTheoKhoa.get(khoa.id) ?? [];

      let soMayDangSuDung = 0;
      let soMayDuPhong = 0;
      let soMayKhac = 0;
      const osMap = new Map<string, number>();

      for (const mt of dsMay) {
        if (mt.taiSan.trangThai === TrangThaiTaiSan.DANG_SU_DUNG) soMayDangSuDung += 1;
        else if (mt.taiSan.trangThai === TrangThaiTaiSan.DU_PHONG) soMayDuPhong += 1;
        else soMayKhac += 1;

        const osKey = mt.cauHinh?.heDieuHanh?.trim() || 'Chưa xác định';
        osMap.set(osKey, (osMap.get(osKey) ?? 0) + 1);
      }

      let soTaiKhoanCaNhan = 0;
      for (const nv of dsNv) {
        for (const dv of nv.dichVu) {
          if (dv.daCap && dv.tinhTrangThuHoi !== TinhTrangThuHoiDichVu.DA_THU_HOI) {
            soTaiKhoanCaNhan += 1;
          }
        }
      }

      const soTaiKhoanKhoaDangDung = dsHt.filter((h) => h.daKichHoat).length;
      const phanBoOs = [...osMap.entries()]
        .map(([tenOs, soLuong]) => ({ tenOs, soLuong }))
        .sort((a, b) => b.soLuong - a.soLuong || a.tenOs.localeCompare(b.tenOs, 'vi'));

      return {
        khoa,
        mayTinh: dsMay,
        nhanVien: dsNv,
        dichVuHeThong: dsHt,
        taiSanKhac: dsTs,
        soTaiKhoanCaNhan,
        soTaiKhoanKhoaDangDung,
        soMayDangSuDung,
        soMayDuPhong,
        soMayKhac,
        phanBoOs,
      };
    });

    return {
      ngayIso: layNgayHomNayVnIso(),
      quyen,
      noiDung,
      toanBoPhamVi,
      danhMucCaNhan,
      nhomKhoa,
    };
  }

  async xemTruocBaoCao(
    input: XuatBaoCaoKhoaPhongInput,
    user: NguoiDungXacThuc,
  ): Promise<XemTruocBaoCaoKhoaPhongDto> {
    const data = await this.thuThapDuLieuBaoCao(input, user, true);

    const chiTietKhoaPhong: XemTruocBaoCaoKhoaPhongItemDto[] = data.nhomKhoa.map((item) => ({
      khoaPhongId: item.khoa.id,
      maKhoaPhong: item.khoa.maKhoaPhong,
      tenKhoaPhong: item.khoa.tenKhoaPhong,
      soMayTinh: item.mayTinh.length,
      soMayDangSuDung: item.soMayDangSuDung,
      soNhanVien: item.nhanVien.length,
      soTaiKhoanCaNhan: item.soTaiKhoanCaNhan,
      soTaiKhoanKhoaPhong: item.dichVuHeThong.length,
      soTaiSanKhac: item.taiSanKhac.length,
    }));

    return {
      ngayBaoCaoIso: data.ngayIso,
      tongKhoaPhong: chiTietKhoaPhong.length,
      tongMayTinh: chiTietKhoaPhong.reduce((s, r) => s + r.soMayTinh, 0),
      tongNhanVien: chiTietKhoaPhong.reduce((s, r) => s + r.soNhanVien, 0),
      tongTaiKhoanCaNhan: chiTietKhoaPhong.reduce((s, r) => s + r.soTaiKhoanCaNhan, 0),
      tongTaiKhoanKhoaPhong: chiTietKhoaPhong.reduce((s, r) => s + r.soTaiKhoanKhoaPhong, 0),
      tongTaiSanKhac: chiTietKhoaPhong.reduce((s, r) => s + r.soTaiSanKhac, 0),
      quyenXemMayTinh: data.quyen.mayTinh,
      quyenXemDichVu: data.quyen.dichVu,
      quyenXemTaiSan: data.quyen.taiSan,
      chiTietKhoaPhong,
    };
  }

  async xuatBaoCaoExcel(
    input: XuatBaoCaoKhoaPhongInput,
    user: NguoiDungXacThuc,
    ctx: RequestAuditMeta,
  ): Promise<{ buffer: Buffer; fileName: string }> {
    const data = await this.thuThapDuLieuBaoCao(input, user, false);
    const kieuBoCuc: KieuBoCucBaoCaoKhoaPhong = input.kieuBoCuc ?? 'GOP_THEO_MUC';
    const nguoiLap = user.hoTen?.trim() || user.tenDangNhap;
    const ngayVn = dinhDangNgayVn(data.ngayIso);

    const phamViMoTa = data.toanBoPhamVi
      ? `Toàn bệnh viện (${data.nhomKhoa.length} khoa/phòng)`
      : data.nhomKhoa.length <= 3
        ? `${data.nhomKhoa.map((k) => k.khoa.tenKhoaPhong).join(', ')} (${data.nhomKhoa.length} đơn vị)`
        : `${data.nhomKhoa
            .slice(0, 2)
            .map((k) => k.khoa.tenKhoaPhong)
            .join(', ')} và ${data.nhomKhoa.length - 2} khoa/phòng khác (${data.nhomKhoa.length} đơn vị)`;
    const dongPhuChung = `Phạm vi: ${phamViMoTa}  |  Ngày lập: ${ngayVn}  |  Người lập: ${nguoiLap}`;

    const wb = new ExcelJS.Workbook();
    wb.creator = 'QLHT-IT - Phòng Công nghệ thông tin';
    wb.created = new Date();
    const tenSheetDaDung = new Set<string>();

    // Luôn có Sheet 1: Tổng hợp toàn phạm vi
    this.xayDungSheetTongHop(wb, tenSheetDaDung, {
      nhomKhoa: data.nhomKhoa,
      noiDung: data.noiDung,
      ngayIso: data.ngayIso,
      nguoiLap,
      dongPhu: dongPhuChung,
    });

    if (kieuBoCuc === 'TACH_THEO_KHOA') {
      data.nhomKhoa.forEach((item, idx) => {
        this.xayDungSheetRiengMotKhoa(wb, tenSheetDaDung, {
          thuTu: idx + 1,
          item,
          noiDung: data.noiDung,
          danhMucCaNhan: data.danhMucCaNhan,
          ngayIso: data.ngayIso,
          nguoiLap,
        });
      });
    } else {
      if (data.noiDung.mayTinh) {
        this.xayDungSheetMayTinh(wb, tenSheetDaDung, {
          nhomKhoa: data.nhomKhoa,
          ngayIso: data.ngayIso,
          nguoiLap,
          dongPhu: dongPhuChung,
        });
      }
      if (data.noiDung.taiKhoanNhanVien) {
        this.xayDungSheetTaiKhoanNhanVien(wb, tenSheetDaDung, {
          nhomKhoa: data.nhomKhoa,
          danhMucCaNhan: data.danhMucCaNhan,
          ngayIso: data.ngayIso,
          nguoiLap,
          dongPhu: dongPhuChung,
        });
      }
      if (data.noiDung.taiKhoanKhoaPhong) {
        this.xayDungSheetTaiKhoanKhoaPhong(wb, tenSheetDaDung, {
          nhomKhoa: data.nhomKhoa,
          ngayIso: data.ngayIso,
          nguoiLap,
          dongPhu: dongPhuChung,
        });
      }
      const tongTaiSanKhac = data.nhomKhoa.reduce((s, k) => s + k.taiSanKhac.length, 0);
      if (data.noiDung.taiSanKhac && tongTaiSanKhac > 0) {
        this.xayDungSheetTaiSanKhac(wb, tenSheetDaDung, {
          nhomKhoa: data.nhomKhoa,
          ngayIso: data.ngayIso,
          nguoiLap,
          dongPhu: dongPhuChung,
        });
      }
    }

    const fileName = this.taoTenFileBaoCao(data.nhomKhoa, data.toanBoPhamVi, data.ngayIso);

    await this.auditLog.ghi({
      nguoiThucHienId: user.id,
      tenNguoiThucHien: user.hoTen,
      hanhDong: 'XUAT_BAO_CAO_TONG_HOP_KHOA_PHONG',
      doiTuong: 'BAO_CAO_KHOA_PHONG',
      diaChiIp: ctx.ip,
      requestId: ctx.requestId,
      duLieuSau: {
        fileName,
        kieuBoCuc,
        soKhoaPhong: data.nhomKhoa.length,
        maKhoaPhong: data.nhomKhoa.slice(0, 20).map((k) => k.khoa.maKhoaPhong),
        noiDung: data.noiDung,
        tongMayTinh: data.nhomKhoa.reduce((s, k) => s + k.mayTinh.length, 0),
        tongNhanVien: data.nhomKhoa.reduce((s, k) => s + k.nhanVien.length, 0),
        tongTaiKhoanKhoa: data.nhomKhoa.reduce((s, k) => s + k.dichVuHeThong.length, 0),
      },
    });

    const arrBuf = await wb.xlsx.writeBuffer();
    return { buffer: Buffer.from(arrBuf), fileName };
  }

  private taoTenFileBaoCao(
    nhomKhoa: ReadonlyArray<DuLieuKhoaPhongTongHop>,
    toanBoPhamVi: boolean,
    ngayIso: string,
  ): string {
    if (toanBoPhamVi) {
      return `bao-cao-ha-tang-toan-benh-vien-${ngayIso}.xlsx`;
    }
    if (nhomKhoa.length <= 2) {
      const slugs = nhomKhoa.map((k) => taoSlugAnToan(k.khoa.maKhoaPhong || k.khoa.tenKhoaPhong)).join('-');
      return `bao-cao-ha-tang-${slugs}-${ngayIso}.xlsx`;
    }
    return `bao-cao-ha-tang-${nhomKhoa.length}-khoa-phong-${ngayIso}.xlsx`;
  }

  /* ============================================================================
   * Sheet 1: TỔNG HỢP THEO KHOA / PHÒNG
   * ============================================================================ */

  private xayDungSheetTongHop(
    wb: ExcelJS.Workbook,
    tenSheetDaDung: Set<string>,
    params: {
      nhomKhoa: ReadonlyArray<DuLieuKhoaPhongTongHop>;
      noiDung: NoiDungBaoCaoChuanHoa;
      ngayIso: string;
      nguoiLap: string;
      dongPhu: string;
    },
  ): void {
    const { nhomKhoa, noiDung, ngayIso, nguoiLap, dongPhu } = params;
    const tongMay = nhomKhoa.reduce((s, k) => s + k.mayTinh.length, 0);
    const tongDangDung = nhomKhoa.reduce((s, k) => s + k.soMayDangSuDung, 0);
    const tongNv = nhomKhoa.reduce((s, k) => s + k.nhanVien.length, 0);
    const tongTkCaNhan = nhomKhoa.reduce((s, k) => s + k.soTaiKhoanCaNhan, 0);
    const tongTkKhoa = nhomKhoa.reduce((s, k) => s + k.dichVuHeThong.length, 0);
    const tongTsKhac = nhomKhoa.reduce((s, k) => s + k.taiSanKhac.length, 0);
    const coCotTaiSanKhac = noiDung.taiSanKhac && tongTsKhac > 0;

    const cols: Array<{ header: string; width: number; align: 'left' | 'center' | 'right' }> = [
      { header: 'STT', width: 7, align: 'center' },
      { header: 'Mã khoa', width: 15, align: 'center' },
      { header: 'Khoa / Phòng', width: 38, align: 'left' },
      { header: 'Tầng', width: 14, align: 'center' },
      ...(noiDung.mayTinh
        ? [
            { header: 'Tổng máy tính', width: 16, align: 'center' as const },
            { header: 'Đang dùng / Dự phòng / Khác', width: 27, align: 'center' as const },
            { header: 'Phân bổ Hệ điều hành', width: 38, align: 'left' as const },
          ]
        : []),
      ...(noiDung.taiKhoanNhanVien
        ? [
            { header: 'Nhân sự', width: 13, align: 'center' as const },
            { header: 'Tài khoản cá nhân', width: 18, align: 'center' as const },
          ]
        : []),
      ...(noiDung.taiKhoanKhoaPhong
        ? [{ header: 'TK dùng chung (Đang dùng/Tổng)', width: 23, align: 'center' as const }]
        : []),
      ...(coCotTaiSanKhac
        ? [{ header: 'Tài sản khác', width: 15, align: 'center' as const }]
        : []),
    ];

    const ws = wb.addWorksheet(taoTenSheetAnToan('TongHop', tenSheetDaDung));
    ws.columns = cols.map((c) => ({ width: c.width }));
    const soCot = cols.length;
    const colWidths = cols.map((c) => c.width);

    let r = taoPhanDauBieuMau(ws, {
      soCot,
      tieuDeChinh: 'BÁO CÁO TỔNG HỢP HẠ TẦNG CNTT VÀ TÀI KHOẢN THEO KHOA / PHÒNG',
      dongPhu,
    });

    // Dòng tóm tắt nhanh toàn phạm vi (strip KPI 1 hàng gọn đẹp)
    const kpiParts = [`Đơn vị: ${nhomKhoa.length} khoa/phòng`];
    if (noiDung.mayTinh) kpiParts.push(`Máy tính: ${tongMay} (${tongDangDung} đang dùng)`);
    if (noiDung.taiKhoanNhanVien) kpiParts.push(`Nhân sự: ${tongNv} · TK cá nhân: ${tongTkCaNhan}`);
    if (noiDung.taiKhoanKhoaPhong) kpiParts.push(`TK dùng chung: ${tongTkKhoa}`);
    if (coCotTaiSanKhac) kpiParts.push(`Tài sản khác: ${tongTsKhac}`);

    ws.mergeCells(r, 1, r, soCot);
    const kpiCell = ws.getCell(r, 1);
    kpiCell.value = `TỔNG QUAN NHANH:   ${kpiParts.join('   |   ')}`;
    kpiCell.font = { name: FONT_BAO_CAO, size: CO_CHU_EXCEL.nhom, bold: true, color: { argb: MAU_EXCEL.brandDarkText } };
    kpiCell.alignment = { vertical: 'middle', horizontal: 'left', indent: 1, wrapText: true };
    for (let c = 1; c <= soCot; c += 1) {
      const cell = ws.getRow(r).getCell(c);
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: MAU_EXCEL.kpiCardBg } };
      cell.border = VIEN_MONG;
    }
    ws.getRow(r).height = 32;
    r += 2; // 1 dòng đệm

    const headerRowNum = r;
    dinhDangDongTieuDeBang(ws, headerRowNum, cols.map((c) => c.header), 38);
    r += 1;

    nhomKhoa.forEach((item, idx) => {
      const osTomTat =
        item.phanBoOs.length > 0
          ? giaTriExcelAnToan(item.phanBoOs.map((o) => `${o.tenOs}: ${o.soLuong}`).join('\n'))
          : '—';
      const values: Array<string | number> = [
        idx + 1,
        giaTriExcelAnToan(item.khoa.maKhoaPhong),
        giaTriExcelAnToan(item.khoa.tenKhoaPhong),
        giaTriExcelAnToan(item.khoa.tang?.tenTang ?? '—'),
        ...(noiDung.mayTinh
          ? [
              item.mayTinh.length,
              item.mayTinh.length > 0
                ? `${item.soMayDangSuDung} / ${item.soMayDuPhong} / ${item.soMayKhac}`
                : '—',
              osTomTat,
            ]
          : []),
        ...(noiDung.taiKhoanNhanVien ? [item.nhanVien.length, item.soTaiKhoanCaNhan] : []),
        ...(noiDung.taiKhoanKhoaPhong
          ? [
              item.dichVuHeThong.length > 0
                ? `${item.soTaiKhoanKhoaDangDung} / ${item.dichVuHeThong.length}`
                : '0',
            ]
          : []),
        ...(coCotTaiSanKhac ? [item.taiSanKhac.length] : []),
      ];

      const row = ws.getRow(r);
      const isAlt = idx % 2 === 1;
      values.forEach((v, cIdx) => {
        const cell = row.getCell(cIdx + 1);
        cell.value = v;
        cell.font = {
          name: FONT_BAO_CAO,
          size: CO_CHU_EXCEL.duLieu,
          bold: cIdx === 2,
          color: { argb: v === '—' ? MAU_EXCEL.textMuted : MAU_EXCEL.textPrimary },
        };
        cell.alignment = { vertical: 'middle', horizontal: cols[cIdx]!.align, wrapText: true };
        cell.border = VIEN_MONG;
        if (isAlt) {
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: MAU_EXCEL.zebraBg } };
        }
      });
      row.height = tinhChieuCaoDongTuNoiDung(values, colWidths, 28);
      r += 1;
    });

    // Dòng TỔNG CỘNG
    const tongDuPhong = nhomKhoa.reduce((s, k) => s + k.soMayDuPhong, 0);
    const tongKhac = nhomKhoa.reduce((s, k) => s + k.soMayKhac, 0);
    const tongTkKhoaDangDung = nhomKhoa.reduce((s, k) => s + k.soTaiKhoanKhoaDangDung, 0);

    const osTongMap = new Map<string, number>();
    for (const k of nhomKhoa) {
      for (const o of k.phanBoOs) {
        osTongMap.set(o.tenOs, (osTongMap.get(o.tenOs) ?? 0) + o.soLuong);
      }
    }
    const osTongList = [...osTongMap.entries()]
      .map(([tenOs, soLuong]) => ({ tenOs, soLuong }))
      .sort((a, b) => b.soLuong - a.soLuong || a.tenOs.localeCompare(b.tenOs, 'vi'));

    const totalValues: Array<string | number> = [
      '',
      '',
      `TỔNG CỘNG (${nhomKhoa.length} khoa/phòng)`,
      '',
      ...(noiDung.mayTinh
        ? [
            tongMay,
            tongMay > 0 ? `${tongDangDung} / ${tongDuPhong} / ${tongKhac}` : '0',
            osTongList.length > 0
              ? giaTriExcelAnToan(osTongList.map((o) => `${o.tenOs}: ${o.soLuong}`).join('\n'))
              : '—',
          ]
        : []),
      ...(noiDung.taiKhoanNhanVien ? [tongNv, tongTkCaNhan] : []),
      ...(noiDung.taiKhoanKhoaPhong ? [`${tongTkKhoaDangDung} / ${tongTkKhoa}`] : []),
      ...(coCotTaiSanKhac ? [tongTsKhac] : []),
    ];

    const totalRow = ws.getRow(r);
    totalValues.forEach((v, cIdx) => {
      const cell = totalRow.getCell(cIdx + 1);
      cell.value = v;
      cell.font = { name: FONT_BAO_CAO, size: CO_CHU_EXCEL.tongCong, bold: true, color: { argb: MAU_EXCEL.brandDarkText } };
      cell.alignment = { vertical: 'middle', horizontal: cols[cIdx]!.align, wrapText: true };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: MAU_EXCEL.totalBg } };
      cell.border = VIEN_TONG_CONG;
    });
    totalRow.height = tinhChieuCaoDongTuNoiDung(totalValues, colWidths, 32);
    r += 2;

    // Bảng phụ: Thống kê Hệ điều hành (khi có máy tính)
    if (noiDung.mayTinh && osTongList.length > 0) {
      taoDongNhomBang(ws, r, Math.min(soCot, 5), 'THỐNG KÊ TỔNG HỢP HỆ ĐIỀU HÀNH TOÀN PHẠM VI', 30);
      r += 1;
      dinhDangDongTieuDeBang(ws, r, ['STT', 'Hệ điều hành', 'Số lượng máy', 'Tỷ lệ (%)'], 32);
      r += 1;
      osTongList.forEach((o, i) => {
        const row = ws.getRow(r);
        const tyLe = tongMay > 0 ? `${((o.soLuong / tongMay) * 100).toFixed(1)}%` : '0%';
        const vals = [i + 1, giaTriExcelAnToan(o.tenOs), o.soLuong, tyLe];
        vals.forEach((val, ci) => {
          const cell = row.getCell(ci + 1);
          cell.value = val;
          cell.font = { name: FONT_BAO_CAO, size: CO_CHU_EXCEL.duLieu, color: { argb: MAU_EXCEL.textPrimary } };
          cell.alignment = { vertical: 'middle', horizontal: ci === 1 ? 'left' : 'center' };
          cell.border = VIEN_MONG;
          if (i % 2 === 1) {
            cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: MAU_EXCEL.zebraBg } };
          }
        });
        row.height = 27;
        r += 1;
      });
      r += 1;
    }

    taoPhanChanKyTen(ws, r, { soCot, ngayIso, nguoiLap });
    cauHinhInTrangA4Ngang(ws, {
      dongTieuDeLap: `${headerRowNum}:${headerRowNum}`,
      dongCoDinh: headerRowNum,
    });
  }

  /* ============================================================================
   * Sheet 2: DANH SÁCH MÁY TÍNH & HỆ ĐIỀU HÀNH (GOP_THEO_MUC)
   * ============================================================================ */

  private xayDungSheetMayTinh(
    wb: ExcelJS.Workbook,
    tenSheetDaDung: Set<string>,
    params: {
      nhomKhoa: ReadonlyArray<DuLieuKhoaPhongTongHop>;
      ngayIso: string;
      nguoiLap: string;
      dongPhu: string;
    },
  ): void {
    const { nhomKhoa, ngayIso, nguoiLap, dongPhu } = params;
    const cols = [
      { header: 'STT', width: 7, align: 'center' as const },
      { header: 'Mã máy / Tài sản', width: 18, align: 'center' as const },
      { header: 'Tên máy / Hostname', width: 30, align: 'left' as const },
      { header: 'Vị trí / Phòng', width: 25, align: 'left' as const },
      { header: 'Loại máy', width: 16, align: 'center' as const },
      { header: 'CPU', width: 27, align: 'left' as const },
      { header: 'RAM', width: 11, align: 'center' as const },
      { header: 'Ổ cứng', width: 21, align: 'left' as const },
      { header: 'Hệ điều hành & Bản quyền', width: 30, align: 'left' as const },
      { header: 'Địa chỉ IP', width: 17, align: 'center' as const },
      { header: 'Người sử dụng', width: 21, align: 'left' as const },
      { header: 'Trạng thái', width: 17, align: 'center' as const },
      { header: 'Hạn bảo hành', width: 15, align: 'center' as const },
    ];
    const colWidths = cols.map((c) => c.width);
    const soCot = cols.length;

    const ws = wb.addWorksheet(taoTenSheetAnToan('MayTinh', tenSheetDaDung));
    ws.columns = cols.map((c) => ({ width: c.width }));

    let r = taoPhanDauBieuMau(ws, {
      soCot,
      tieuDeChinh: 'DANH SÁCH MÁY TÍNH, CẤU HÌNH VÀ HỆ ĐIỀU HÀNH THEO KHOA / PHÒNG',
      dongPhu,
    });
    const headerRowNum = r;
    dinhDangDongTieuDeBang(ws, headerRowNum, cols.map((c) => c.header), 36);
    r += 1;

    let tongMay = 0;
    const dsCoMay = nhomKhoa.filter((item) => item.mayTinh.length > 0);
    const nhomHienThi = nhomKhoa.length > 1 && dsCoMay.length > 0 ? dsCoMay : nhomKhoa;
    nhomHienThi.forEach((item, kIdx) => {
      const osNote =
        item.phanBoOs.length > 0
          ? `  —  HĐH: ${item.phanBoOs.map((o) => `${o.tenOs} (${o.soLuong})`).join(', ')}`
          : '';
      taoDongNhomBang(
        ws,
        r,
        soCot,
        `${kIdx + 1}. ${item.khoa.tenKhoaPhong} (${item.khoa.maKhoaPhong}) — ${item.mayTinh.length} máy tính${osNote}`,
      );
      r += 1;

      if (item.mayTinh.length === 0) {
        ws.mergeCells(r, 1, r, soCot);
        const emptyCell = ws.getCell(r, 1);
        emptyCell.value = 'Chưa ghi nhận máy tính thuộc khoa/phòng này.';
        emptyCell.font = { name: FONT_BAO_CAO, size: CO_CHU_EXCEL.duLieu, italic: true, color: { argb: MAU_EXCEL.textMuted } };
        emptyCell.alignment = { vertical: 'middle', horizontal: 'center' };
        for (let c = 1; c <= soCot; c += 1) ws.getRow(r).getCell(c).border = VIEN_MONG;
        ws.getRow(r).height = 28;
        r += 1;
        return;
      }

      item.mayTinh.forEach((mt, mIdx) => {
        tongMay += 1;
        const tenVaHost =
          mt.hostname && boDauChuThuong(mt.hostname) !== boDauChuThuong(mt.tenMay)
            ? `${giaTriExcelAnToan(mt.tenMay)}\n(${giaTriExcelAnToan(mt.hostname)})`
            : giaTriExcelAnToan(mt.tenMay);
        const maHienThi =
          mt.maMayTinh && mt.maMayTinh !== mt.taiSan.maTaiSan
            ? `${giaTriExcelAnToan(mt.maMayTinh)}\n${giaTriExcelAnToan(mt.taiSan.maTaiSan)}`
            : giaTriExcelAnToan(mt.taiSan.maTaiSan);
        const ramStr = mt.cauHinh?.ramGb ? `${mt.cauHinh.ramGb} GB` : '—';
        const oCungStr = dinhDangOCung(mt.oCung) || '—';
        const osStr = giaTriExcelAnToan(dinhDangHeDieuHanhDayDu(mt.cauHinh));
        const ipStr = giaTriExcelAnToan(mt.cardMang[0]?.diaChiIp ?? '') || 'DHCP / —';
        const trangThaiNhan = NHAN_TRANG_THAI_TAI_SAN[mt.taiSan.trangThai] ?? mt.taiSan.trangThai;
        const loaiNhan = NHAN_LOAI_MAY_TINH[mt.loaiMay] ?? mt.loaiMay;

        const vals: Array<string | number> = [
          mIdx + 1,
          maHienThi,
          tenVaHost,
          giaTriExcelAnToan(dinhDangViTri(mt.taiSan.viTri)) || '—',
          loaiNhan,
          giaTriExcelAnToan(mt.cauHinh?.cpu ?? '') || '—',
          ramStr,
          giaTriExcelAnToan(oCungStr),
          osStr,
          ipStr,
          giaTriExcelAnToan(mt.taiSan.nguoiSuDung ?? '') || '—',
          trangThaiNhan,
          dinhDangNgayVn(mt.taiSan.hanBaoHanh) || '—',
        ];

        const row = ws.getRow(r);
        const isAlt = mIdx % 2 === 1;
        vals.forEach((v, cIdx) => {
          const cell = row.getCell(cIdx + 1);
          cell.value = v;
          cell.font = {
            name: FONT_BAO_CAO,
            size: CO_CHU_EXCEL.duLieu,
            color: { argb: v === '—' || v === 'DHCP / —' ? MAU_EXCEL.textMuted : MAU_EXCEL.textPrimary },
          };
          cell.alignment = { vertical: 'middle', horizontal: cols[cIdx]!.align, wrapText: true };
          cell.border = VIEN_MONG;
          if (isAlt) {
            cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: MAU_EXCEL.zebraBg } };
          }
        });
        apDungToneO(row.getCell(12), toneTrangThaiTaiSan(mt.taiSan.trangThai));
        row.height = tinhChieuCaoDongTuNoiDung(vals, colWidths, 28);
        r += 1;
      });
    });

    // Dòng tổng cộng
    ws.mergeCells(r, 1, r, 4);
    const totalRow = ws.getRow(r);
    const ghiChuKhoaMay =
      nhomKhoa.length > 1 && dsCoMay.length > 0 && dsCoMay.length < nhomKhoa.length
        ? ` (${dsCoMay.length}/${nhomKhoa.length} khoa/phòng có dữ liệu)`
        : '';
    totalRow.getCell(1).value = `TỔNG CỘNG: ${tongMay} máy tính${ghiChuKhoaMay}`;
    totalRow.getCell(1).alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
    for (let c = 1; c <= soCot; c += 1) {
      const cell = totalRow.getCell(c);
      cell.font = { name: FONT_BAO_CAO, size: CO_CHU_EXCEL.tongCong, bold: true, color: { argb: MAU_EXCEL.brandDarkText } };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: MAU_EXCEL.totalBg } };
      cell.border = VIEN_TONG_CONG;
    }
    totalRow.height = 31;
    r += 1;

    taoPhanChanKyTen(ws, r, { soCot, ngayIso, nguoiLap });
    cauHinhInTrangA4Ngang(ws, {
      dongTieuDeLap: `${headerRowNum}:${headerRowNum}`,
      dongCoDinh: headerRowNum,
    });
  }

  /* ============================================================================
   * Sheet 3: MA TRẬN TÀI KHOẢN & DỊCH VỤ NHÂN VIÊN (GOP_THEO_MUC)
   * ============================================================================ */

  private xayDungSheetTaiKhoanNhanVien(
    wb: ExcelJS.Workbook,
    tenSheetDaDung: Set<string>,
    params: {
      nhomKhoa: ReadonlyArray<DuLieuKhoaPhongTongHop>;
      danhMucCaNhan: ReadonlyArray<DanhMucDichVuBaoCaoRow>;
      ngayIso: string;
      nguoiLap: string;
      dongPhu: string;
    },
  ): void {
    const { nhomKhoa, danhMucCaNhan, ngayIso, nguoiLap, dongPhu } = params;
    const baseCols = [
      { header: 'STT', width: 7, align: 'center' as const },
      { header: 'Mã NV', width: 14, align: 'center' as const },
      { header: 'Họ và tên', width: 27, align: 'left' as const },
      { header: 'Chức danh', width: 23, align: 'left' as const },
      { header: 'Trạng thái LV', width: 18, align: 'center' as const },
    ];
    const svcCols = danhMucCaNhan.map((dm) => ({
      header: dm.tenDichVu,
      width: 28,
      align: 'left' as const,
    }));
    const cols = [...baseCols, ...svcCols];
    const colWidths = cols.map((c) => c.width);
    const soCot = cols.length;

    const ws = wb.addWorksheet(taoTenSheetAnToan('TaiKhoanNhanVien', tenSheetDaDung));
    ws.columns = cols.map((c) => ({ width: c.width }));

    let r = taoPhanDauBieuMau(ws, {
      soCot,
      tieuDeChinh: 'BẢNG TỔNG HỢP TÀI KHOẢN VÀ DỊCH VỤ CNTT CỦA NHÂN VIÊN',
      dongPhu,
    });
    const headerRowNum = r;
    dinhDangDongTieuDeBang(ws, headerRowNum, cols.map((c) => c.header), 36);
    r += 1;

    let tongNv = 0;
    const demTheoDichVu = new Map<string, number>();
    const dsCoNv = nhomKhoa.filter((item) => item.nhanVien.length > 0);
    const nhomHienThi = nhomKhoa.length > 1 && dsCoNv.length > 0 ? dsCoNv : nhomKhoa;

    nhomHienThi.forEach((item, kIdx) => {
      taoDongNhomBang(
        ws,
        r,
        soCot,
        `${kIdx + 1}. ${item.khoa.tenKhoaPhong} (${item.khoa.maKhoaPhong}) — ${item.nhanVien.length} nhân sự · ${item.soTaiKhoanCaNhan} tài khoản đang cấp`,
      );
      r += 1;

      if (item.nhanVien.length === 0) {
        ws.mergeCells(r, 1, r, soCot);
        const emptyCell = ws.getCell(r, 1);
        emptyCell.value = 'Chưa có hồ sơ nhân viên dịch vụ thuộc khoa/phòng này.';
        emptyCell.font = { name: FONT_BAO_CAO, size: CO_CHU_EXCEL.duLieu, italic: true, color: { argb: MAU_EXCEL.textMuted } };
        emptyCell.alignment = { vertical: 'middle', horizontal: 'center' };
        for (let c = 1; c <= soCot; c += 1) ws.getRow(r).getCell(c).border = VIEN_MONG;
        ws.getRow(r).height = 28;
        r += 1;
        return;
      }

      item.nhanVien.forEach((nv, nIdx) => {
        tongNv += 1;
        const dvById = new Map(nv.dichVu.map((d) => [d.danhMucDichVuId, d]));
        const nghiViec = nv.trangThaiLamViec === TrangThaiLamViec.DA_NGHI_VIEC;
        const trangThaiLvNhan = nghiViec
          ? nv.daHoanTatThuHoi
            ? 'Đã nghỉ (đã thu hồi)'
            : 'Đã nghỉ việc'
          : 'Đang làm việc';

        const row = ws.getRow(r);
        const isAlt = nIdx % 2 === 1;

        const baseVals: Array<string | number> = [
          nIdx + 1,
          giaTriExcelAnToan(nv.maNhanVien),
          giaTriExcelAnToan(nv.hoTen),
          giaTriExcelAnToan(nv.chucDanh) || '—',
          trangThaiLvNhan,
        ];
        const allTextVals: Array<string | number> = [...baseVals];

        baseVals.forEach((v, ci) => {
          const cell = row.getCell(ci + 1);
          cell.value = v;
          cell.font = {
            name: FONT_BAO_CAO,
            size: CO_CHU_EXCEL.duLieu,
            bold: ci === 2,
            color: { argb: v === '—' ? MAU_EXCEL.textMuted : MAU_EXCEL.textPrimary },
          };
          cell.alignment = { vertical: 'middle', horizontal: baseCols[ci]!.align, wrapText: true };
          cell.border = VIEN_MONG;
          if (isAlt) {
            cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: MAU_EXCEL.zebraBg } };
          }
        });
        apDungToneO(row.getCell(5), nghiViec ? (nv.daHoanTatThuHoi ? 'muted' : 'danger') : 'ok');

        danhMucCaNhan.forEach((dm, dIdx) => {
          const dv = dvById.get(dm.id);
          if (dv?.daCap && dv.tinhTrangThuHoi !== TinhTrangThuHoiDichVu.DA_THU_HOI) {
            demTheoDichVu.set(dm.id, (demTheoDichVu.get(dm.id) ?? 0) + 1);
          }
          const formatted = dinhDangODichVuNhanVien(dv, ngayIso);
          allTextVals.push(formatted.text);
          const cell = row.getCell(baseCols.length + dIdx + 1);
          cell.value = formatted.text;
          cell.font = { name: FONT_BAO_CAO, size: CO_CHU_EXCEL.chiTiet, color: { argb: MAU_EXCEL.textPrimary } };
          cell.alignment = {
            vertical: 'middle',
            horizontal: formatted.text === '—' ? 'center' : 'left',
            wrapText: true,
          };
          cell.border = VIEN_MONG;
          if (isAlt) {
            cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: MAU_EXCEL.zebraBg } };
          }
          apDungToneO(cell, formatted.tone);
        });

        row.height = tinhChieuCaoDongTuNoiDung(allTextVals, colWidths, 28);
        r += 1;
      });
    });

    // Dòng tổng cộng từng loại dịch vụ
    const totalRow = ws.getRow(r);
    ws.mergeCells(r, 1, r, 5);
    const ghiChuKhoaNv =
      nhomKhoa.length > 1 && dsCoNv.length > 0 && dsCoNv.length < nhomKhoa.length
        ? ` · ${dsCoNv.length}/${nhomKhoa.length} khoa/phòng có dữ liệu`
        : '';
    totalRow.getCell(1).value = `TỔNG CỘNG (${tongNv} nhân sự${ghiChuKhoaNv})`;
    totalRow.getCell(1).alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
    danhMucCaNhan.forEach((dm, dIdx) => {
      const cell = totalRow.getCell(baseCols.length + dIdx + 1);
      const count = demTheoDichVu.get(dm.id) ?? 0;
      cell.value = `${count} đã cấp`;
      cell.alignment = { vertical: 'middle', horizontal: 'center' };
    });
    for (let c = 1; c <= soCot; c += 1) {
      const cell = totalRow.getCell(c);
      cell.font = { name: FONT_BAO_CAO, size: CO_CHU_EXCEL.tongCong, bold: true, color: { argb: MAU_EXCEL.brandDarkText } };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: MAU_EXCEL.totalBg } };
      cell.border = VIEN_TONG_CONG;
    }
    totalRow.height = 31;
    r += 1;

    taoPhanChanKyTen(ws, r, { soCot, ngayIso, nguoiLap });
    cauHinhInTrangA4Ngang(ws, {
      dongTieuDeLap: `${headerRowNum}:${headerRowNum}`,
      dongCoDinh: headerRowNum,
      cotCoDinh: 3,
    });
  }

  /* ============================================================================
   * Sheet 4: TÀI KHOẢN / DỊCH VỤ DÙNG CHUNG KHOA / PHÒNG (GOP_THEO_MUC)
   * ============================================================================ */

  private xayDungSheetTaiKhoanKhoaPhong(
    wb: ExcelJS.Workbook,
    tenSheetDaDung: Set<string>,
    params: {
      nhomKhoa: ReadonlyArray<DuLieuKhoaPhongTongHop>;
      ngayIso: string;
      nguoiLap: string;
      dongPhu: string;
    },
  ): void {
    const { nhomKhoa, ngayIso, nguoiLap, dongPhu } = params;
    const cols = [
      { header: 'STT', width: 7, align: 'center' as const },
      { header: 'Loại dịch vụ', width: 23, align: 'left' as const },
      { header: 'Tài khoản / Thông tin quản lý', width: 34, align: 'left' as const },
      { header: 'Gói bản quyền', width: 29, align: 'left' as const },
      { header: 'Máy đăng nhập', width: 18, align: 'center' as const },
      { header: 'Trạng thái', width: 16, align: 'center' as const },
      { header: 'Hạn sử dụng', width: 16, align: 'center' as const },
      { header: 'Người phụ trách', width: 21, align: 'left' as const },
      { header: 'Ghi chú', width: 27, align: 'left' as const },
    ];
    const colWidths = cols.map((c) => c.width);
    const soCot = cols.length;

    const ws = wb.addWorksheet(taoTenSheetAnToan('TaiKhoanKhoaPhong', tenSheetDaDung));
    ws.columns = cols.map((c) => ({ width: c.width }));

    let r = taoPhanDauBieuMau(ws, {
      soCot,
      tieuDeChinh: 'DANH SÁCH TÀI KHOẢN VÀ DỊCH VỤ DÙNG CHUNG THEO KHOA / PHÒNG',
      dongPhu,
    });
    const headerRowNum = r;
    dinhDangDongTieuDeBang(ws, headerRowNum, cols.map((c) => c.header), 36);
    r += 1;

    let tong = 0;
    let tongDangDung = 0;
    const dsCoHt = nhomKhoa.filter((item) => item.dichVuHeThong.length > 0);
    const nhomHienThi = nhomKhoa.length > 1 && dsCoHt.length > 0 ? dsCoHt : nhomKhoa;
    nhomHienThi.forEach((item, kIdx) => {
      taoDongNhomBang(
        ws,
        r,
        soCot,
        `${kIdx + 1}. ${item.khoa.tenKhoaPhong} (${item.khoa.maKhoaPhong}) — ${item.soTaiKhoanKhoaDangDung}/${item.dichVuHeThong.length} tài khoản đang dùng`,
      );
      r += 1;

      if (item.dichVuHeThong.length === 0) {
        ws.mergeCells(r, 1, r, soCot);
        const emptyCell = ws.getCell(r, 1);
        emptyCell.value = 'Chưa có tài khoản / dịch vụ dùng chung thuộc khoa/phòng này.';
        emptyCell.font = { name: FONT_BAO_CAO, size: CO_CHU_EXCEL.duLieu, italic: true, color: { argb: MAU_EXCEL.textMuted } };
        emptyCell.alignment = { vertical: 'middle', horizontal: 'center' };
        for (let c = 1; c <= soCot; c += 1) ws.getRow(r).getCell(c).border = VIEN_MONG;
        ws.getRow(r).height = 28;
        r += 1;
        return;
      }

      item.dichVuHeThong.forEach((ht, hIdx) => {
        tong += 1;
        if (ht.daKichHoat) tongDangDung += 1;
        const truong = parseJsonStringMap(ht.giaTriTruong);
        const goi = truong['goiBanQuyen'] ?? '';
        const may = truong['mayDangNhap'] ?? ht.chiTietPhu ?? '';

        const vals: Array<string | number> = [
          hIdx + 1,
          giaTriExcelAnToan(ht.danhMucDichVu.tenDichVu),
          giaTriExcelAnToan(ht.thongTinQuanLy || ht.tenDoiTuong),
          giaTriExcelAnToan(goi) || '—',
          giaTriExcelAnToan(may) || '—',
          ht.daKichHoat ? 'Đang dùng' : 'Còn trống',
          dinhDangNgayVn(ht.ngayHetHan) || 'Không thời hạn',
          giaTriExcelAnToan(ht.nguoiPhuTrach ?? '') || '—',
          giaTriExcelAnToan(ht.ghiChu ?? '') || '—',
        ];

        const row = ws.getRow(r);
        const isAlt = hIdx % 2 === 1;
        vals.forEach((v, cIdx) => {
          const cell = row.getCell(cIdx + 1);
          cell.value = v;
          cell.font = {
            name: FONT_BAO_CAO,
            size: CO_CHU_EXCEL.duLieu,
            color: { argb: v === '—' ? MAU_EXCEL.textMuted : MAU_EXCEL.textPrimary },
          };
          cell.alignment = { vertical: 'middle', horizontal: cols[cIdx]!.align, wrapText: true };
          cell.border = VIEN_MONG;
          if (isAlt) {
            cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: MAU_EXCEL.zebraBg } };
          }
        });
        apDungToneO(row.getCell(6), ht.daKichHoat ? 'ok' : 'warn');
        const hanTone = ht.daKichHoat ? tinhToneHanSuDung(ht.ngayHetHan, ngayIso) : null;
        if (hanTone) apDungToneO(row.getCell(7), hanTone);
        row.height = tinhChieuCaoDongTuNoiDung(vals, colWidths, 28);
        r += 1;
      });
    });

    const totalRow = ws.getRow(r);
    ws.mergeCells(r, 1, r, 5);
    const ghiChuKhoaHt =
      nhomKhoa.length > 1 && dsCoHt.length > 0 && dsCoHt.length < nhomKhoa.length
        ? ` · ${dsCoHt.length}/${nhomKhoa.length} khoa/phòng có dữ liệu`
        : '';
    totalRow.getCell(1).value = `TỔNG CỘNG: ${tong} tài khoản dùng chung (${tongDangDung} đang dùng · ${tong - tongDangDung} còn trống${ghiChuKhoaHt})`;
    totalRow.getCell(1).alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
    for (let c = 1; c <= soCot; c += 1) {
      const cell = totalRow.getCell(c);
      cell.font = { name: FONT_BAO_CAO, size: CO_CHU_EXCEL.tongCong, bold: true, color: { argb: MAU_EXCEL.brandDarkText } };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: MAU_EXCEL.totalBg } };
      cell.border = VIEN_TONG_CONG;
    }
    totalRow.height = 31;
    r += 1;

    taoPhanChanKyTen(ws, r, { soCot, ngayIso, nguoiLap });
    cauHinhInTrangA4Ngang(ws, {
      dongTieuDeLap: `${headerRowNum}:${headerRowNum}`,
      dongCoDinh: headerRowNum,
    });
  }

  /* ============================================================================
   * Sheet 5: TÀI SẢN KHÁC NGOÀI MÁY TÍNH (GOP_THEO_MUC — chỉ tạo khi có dữ liệu)
   * ============================================================================ */

  private xayDungSheetTaiSanKhac(
    wb: ExcelJS.Workbook,
    tenSheetDaDung: Set<string>,
    params: {
      nhomKhoa: ReadonlyArray<DuLieuKhoaPhongTongHop>;
      ngayIso: string;
      nguoiLap: string;
      dongPhu: string;
    },
  ): void {
    const { nhomKhoa, ngayIso, nguoiLap, dongPhu } = params;
    const cols = [
      { header: 'STT', width: 7, align: 'center' as const },
      { header: 'Mã tài sản', width: 18, align: 'center' as const },
      { header: 'Tên tài sản / Thiết bị', width: 32, align: 'left' as const },
      { header: 'Nhóm tài sản', width: 23, align: 'left' as const },
      { header: 'Hãng / Model', width: 25, align: 'left' as const },
      { header: 'Serial Number', width: 20, align: 'center' as const },
      { header: 'Vị trí / Phòng', width: 23, align: 'left' as const },
      { header: 'Người sử dụng', width: 21, align: 'left' as const },
      { header: 'Trạng thái', width: 17, align: 'center' as const },
      { header: 'Hạn bảo hành', width: 15, align: 'center' as const },
    ];
    const colWidths = cols.map((c) => c.width);
    const soCot = cols.length;

    const ws = wb.addWorksheet(taoTenSheetAnToan('TaiSanKhac', tenSheetDaDung));
    ws.columns = cols.map((c) => ({ width: c.width }));

    let r = taoPhanDauBieuMau(ws, {
      soCot,
      tieuDeChinh: 'DANH SÁCH TÀI SẢN VÀ THIẾT BỊ KHÁC THEO KHOA / PHÒNG',
      dongPhu,
    });
    const headerRowNum = r;
    dinhDangDongTieuDeBang(ws, headerRowNum, cols.map((c) => c.header), 36);
    r += 1;

    let tong = 0;
    nhomKhoa.forEach((item, kIdx) => {
      if (item.taiSanKhac.length === 0) return;
      taoDongNhomBang(
        ws,
        r,
        soCot,
        `${kIdx + 1}. ${item.khoa.tenKhoaPhong} (${item.khoa.maKhoaPhong}) — ${item.taiSanKhac.length} tài sản`,
      );
      r += 1;

      item.taiSanKhac.forEach((ts, tIdx) => {
        tong += 1;
        const hangModel = [ts.hangSanXuat, ts.model].filter(Boolean).join(' · ');
        const vals: Array<string | number> = [
          tIdx + 1,
          giaTriExcelAnToan(ts.maTaiSan),
          giaTriExcelAnToan(ts.tenTaiSan),
          giaTriExcelAnToan(ts.nhomTaiSan.tenNhom),
          giaTriExcelAnToan(hangModel) || '—',
          giaTriExcelAnToan(ts.serialNumber ?? '') || '—',
          giaTriExcelAnToan(dinhDangViTri(ts.viTri)) || '—',
          giaTriExcelAnToan(ts.nguoiSuDung ?? '') || '—',
          NHAN_TRANG_THAI_TAI_SAN[ts.trangThai] ?? ts.trangThai,
          dinhDangNgayVn(ts.hanBaoHanh) || '—',
        ];
        const row = ws.getRow(r);
        const isAlt = tIdx % 2 === 1;
        vals.forEach((v, cIdx) => {
          const cell = row.getCell(cIdx + 1);
          cell.value = v;
          cell.font = {
            name: FONT_BAO_CAO,
            size: CO_CHU_EXCEL.duLieu,
            color: { argb: v === '—' ? MAU_EXCEL.textMuted : MAU_EXCEL.textPrimary },
          };
          cell.alignment = { vertical: 'middle', horizontal: cols[cIdx]!.align, wrapText: true };
          cell.border = VIEN_MONG;
          if (isAlt) {
            cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: MAU_EXCEL.zebraBg } };
          }
        });
        apDungToneO(row.getCell(9), toneTrangThaiTaiSan(ts.trangThai));
        row.height = tinhChieuCaoDongTuNoiDung(vals, colWidths, 28);
        r += 1;
      });
    });

    const totalRow = ws.getRow(r);
    ws.mergeCells(r, 1, r, 4);
    totalRow.getCell(1).value = `TỔNG CỘNG: ${tong} tài sản khác`;
    totalRow.getCell(1).alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
    for (let c = 1; c <= soCot; c += 1) {
      const cell = totalRow.getCell(c);
      cell.font = { name: FONT_BAO_CAO, size: CO_CHU_EXCEL.tongCong, bold: true, color: { argb: MAU_EXCEL.brandDarkText } };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: MAU_EXCEL.totalBg } };
      cell.border = VIEN_TONG_CONG;
    }
    totalRow.height = 31;
    r += 1;

    taoPhanChanKyTen(ws, r, { soCot, ngayIso, nguoiLap });
    cauHinhInTrangA4Ngang(ws, {
      dongTieuDeLap: `${headerRowNum}:${headerRowNum}`,
      dongCoDinh: headerRowNum,
    });
  }

  /* ============================================================================
   * Chế độ TACH_THEO_KHOA: Mỗi khoa/phòng 1 sheet riêng hoàn chỉnh tiện in ký
   * ============================================================================ */

  private xayDungSheetRiengMotKhoa(
    wb: ExcelJS.Workbook,
    tenSheetDaDung: Set<string>,
    params: {
      thuTu: number;
      item: DuLieuKhoaPhongTongHop;
      noiDung: NoiDungBaoCaoChuanHoa;
      danhMucCaNhan: ReadonlyArray<DanhMucDichVuBaoCaoRow>;
      ngayIso: string;
      nguoiLap: string;
    },
  ): void {
    const { thuTu, item, noiDung, danhMucCaNhan, ngayIso, nguoiLap } = params;
    const sheetTitleRaw = `${thuTu}. ${item.khoa.maKhoaPhong || item.khoa.tenKhoaPhong}`;
    const ws = wb.addWorksheet(taoTenSheetAnToan(sheetTitleRaw, tenSheetDaDung));

    // Lưới chuẩn 10 cột hài hòa chung cho toàn bộ các phần trong 1 sheet khoa
    const colWidths = [7, 19, 30, 24, 26, 13, 24, 30, 18, 19];
    const soCot = colWidths.length;
    ws.columns = colWidths.map((w) => ({ width: w }));

    const metaParts = [
      `Mã đơn vị: ${item.khoa.maKhoaPhong}`,
      ...(item.khoa.tang?.tenTang ? [`Vị trí: ${item.khoa.tang.tenTang}`] : []),
      ...(item.khoa.truongKhoa ? [`Phụ trách: ${item.khoa.truongKhoa}`] : []),
      `Ngày lập: ${dinhDangNgayVn(ngayIso)}`,
    ];

    let r = taoPhanDauBieuMau(ws, {
      soCot,
      tieuDeChinh: `HỒ SƠ HẠ TẦNG CNTT VÀ TÀI KHOẢN — ${item.khoa.tenKhoaPhong.toUpperCase()}`,
      dongPhu: metaParts.join('  |  '),
    });

    // Dải tóm tắt nhanh của riêng khoa
    const osQuick =
      item.phanBoOs.length > 0
        ? item.phanBoOs.map((o) => `${o.tenOs}: ${o.soLuong}`).join(', ')
        : 'Chưa có máy tính';
    const summaryParts: string[] = [];
    if (noiDung.mayTinh) summaryParts.push(`Máy tính: ${item.mayTinh.length} (${osQuick})`);
    if (noiDung.taiKhoanNhanVien) summaryParts.push(`Nhân sự: ${item.nhanVien.length} (${item.soTaiKhoanCaNhan} TK cá nhân)`);
    if (noiDung.taiKhoanKhoaPhong) summaryParts.push(`TK dùng chung: ${item.soTaiKhoanKhoaDangDung}/${item.dichVuHeThong.length} đang dùng`);
    if (noiDung.taiSanKhac && item.taiSanKhac.length > 0) summaryParts.push(`Tài sản khác: ${item.taiSanKhac.length}`);

    ws.mergeCells(r, 1, r, soCot);
    const sumCell = ws.getCell(r, 1);
    sumCell.value = `TÓM TẮT ĐƠN VỊ:  ${summaryParts.join('   |   ')}`;
    sumCell.font = { name: FONT_BAO_CAO, size: CO_CHU_EXCEL.nhom, bold: true, color: { argb: MAU_EXCEL.brandDarkText } };
    sumCell.alignment = { vertical: 'middle', horizontal: 'left', indent: 1, wrapText: true };
    for (let c = 1; c <= soCot; c += 1) {
      ws.getRow(r).getCell(c).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: MAU_EXCEL.kpiCardBg } };
      ws.getRow(r).getCell(c).border = VIEN_MONG;
    }
    ws.getRow(r).height = 32;
    r += 2;

    let soPhan = 0;
    const soLaMa = ['I', 'II', 'III', 'IV'];

    // PHẦN I: MÁY TÍNH & HỆ ĐIỀU HÀNH
    if (noiDung.mayTinh) {
      const muc = soLaMa[soPhan++] ?? String(soPhan);
      taoDongNhomBang(ws, r, soCot, `${muc}. DANH SÁCH MÁY TÍNH VÀ HỆ ĐIỀU HÀNH (${item.mayTinh.length} máy)`, 30);
      r += 1;
      const mtHeaders = [
        'STT',
        'Mã máy / TS',
        'Tên máy / Hostname',
        'Vị trí / Phòng',
        'CPU',
        'RAM',
        'Ổ cứng',
        'Hệ điều hành & Bản quyền',
        'Địa chỉ IP',
        'Trạng thái',
      ];
      dinhDangDongTieuDeBang(ws, r, mtHeaders, 34);
      r += 1;

      if (item.mayTinh.length === 0) {
        ws.mergeCells(r, 1, r, soCot);
        const cEmpty = ws.getCell(r, 1);
        cEmpty.value = 'Chưa có máy tính được phân bổ tại đơn vị này.';
        cEmpty.font = { name: FONT_BAO_CAO, size: CO_CHU_EXCEL.duLieu, italic: true, color: { argb: MAU_EXCEL.textMuted } };
        cEmpty.alignment = { vertical: 'middle', horizontal: 'center' };
        for (let c = 1; c <= soCot; c += 1) ws.getRow(r).getCell(c).border = VIEN_MONG;
        ws.getRow(r).height = 28;
        r += 1;
      } else {
        item.mayTinh.forEach((mt, idx) => {
          const tenVaHost =
            mt.hostname && boDauChuThuong(mt.hostname) !== boDauChuThuong(mt.tenMay)
              ? `${giaTriExcelAnToan(mt.tenMay)}\n(${giaTriExcelAnToan(mt.hostname)})`
              : giaTriExcelAnToan(mt.tenMay);
          const vals: Array<string | number> = [
            idx + 1,
            giaTriExcelAnToan(mt.maMayTinh || mt.taiSan.maTaiSan),
            tenVaHost,
            giaTriExcelAnToan(dinhDangViTri(mt.taiSan.viTri)) || '—',
            giaTriExcelAnToan(mt.cauHinh?.cpu ?? '') || '—',
            mt.cauHinh?.ramGb ? `${mt.cauHinh.ramGb} GB` : '—',
            giaTriExcelAnToan(dinhDangOCung(mt.oCung)) || '—',
            giaTriExcelAnToan(dinhDangHeDieuHanhDayDu(mt.cauHinh)),
            giaTriExcelAnToan(mt.cardMang[0]?.diaChiIp ?? '') || 'DHCP / —',
            NHAN_TRANG_THAI_TAI_SAN[mt.taiSan.trangThai] ?? mt.taiSan.trangThai,
          ];
          const row = ws.getRow(r);
          vals.forEach((v, ci) => {
            const cell = row.getCell(ci + 1);
            cell.value = v;
            cell.font = {
              name: FONT_BAO_CAO,
              size: CO_CHU_EXCEL.duLieu,
              color: { argb: v === '—' || v === 'DHCP / —' ? MAU_EXCEL.textMuted : MAU_EXCEL.textPrimary },
            };
            cell.alignment = {
              vertical: 'middle',
              horizontal: ci === 0 || ci === 1 || ci === 5 || ci === 8 || ci === 9 ? 'center' : 'left',
              wrapText: true,
            };
            cell.border = VIEN_MONG;
            if (idx % 2 === 1) {
              cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: MAU_EXCEL.zebraBg } };
            }
          });
          apDungToneO(row.getCell(10), toneTrangThaiTaiSan(mt.taiSan.trangThai));
          row.height = tinhChieuCaoDongTuNoiDung(vals, colWidths, 28);
          r += 1;
        });
      }
      r += 1;
    }

    // PHẦN II: TÀI KHOẢN & DỊCH VỤ NHÂN VIÊN (gọn 10 cột: liệt kê rõ từng tài khoản đã cấp của mỗi nhân viên)
    if (noiDung.taiKhoanNhanVien) {
      const muc = soLaMa[soPhan++] ?? String(soPhan);
      taoDongNhomBang(
        ws,
        r,
        soCot,
        `${muc}. TÀI KHOẢN VÀ DỊCH VỤ NHÂN VIÊN (${item.nhanVien.length} nhân sự · ${item.soTaiKhoanCaNhan} dịch vụ đang cấp)`,
        30,
      );
      r += 1;

      const nvHeaders = [
        'STT',
        'Mã NV',
        'Họ và tên',
        'Chức danh',
        'Tình trạng LV',
        'Số DV',
        'Chi tiết tài khoản / dịch vụ đã cấp',
      ];
      const headerRow = ws.getRow(r);
      headerRow.height = 34;
      nvHeaders.slice(0, 6).forEach((h, ci) => {
        const cell = headerRow.getCell(ci + 1);
        cell.value = h;
        cell.font = { name: FONT_BAO_CAO, size: CO_CHU_EXCEL.tieuDeCot, bold: true, color: { argb: MAU_EXCEL.brandHeaderText } };
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: MAU_EXCEL.brandHeaderBg } };
        cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
        cell.border = VIEN_MONG;
      });
      ws.mergeCells(r, 7, r, soCot);
      for (let c = 7; c <= soCot; c += 1) {
        const cell = headerRow.getCell(c);
        if (c === 7) cell.value = nvHeaders[6];
        cell.font = { name: FONT_BAO_CAO, size: CO_CHU_EXCEL.tieuDeCot, bold: true, color: { argb: MAU_EXCEL.brandHeaderText } };
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: MAU_EXCEL.brandHeaderBg } };
        cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
        cell.border = VIEN_MONG;
      }
      r += 1;

      const dmNameMap = new Map(danhMucCaNhan.map((d) => [d.id, d.tenDichVu]));

      if (item.nhanVien.length === 0) {
        ws.mergeCells(r, 1, r, soCot);
        const cEmpty = ws.getCell(r, 1);
        cEmpty.value = 'Chưa có hồ sơ nhân viên dịch vụ thuộc đơn vị này.';
        cEmpty.font = { name: FONT_BAO_CAO, size: CO_CHU_EXCEL.duLieu, italic: true, color: { argb: MAU_EXCEL.textMuted } };
        cEmpty.alignment = { vertical: 'middle', horizontal: 'center' };
        for (let c = 1; c <= soCot; c += 1) ws.getRow(r).getCell(c).border = VIEN_MONG;
        ws.getRow(r).height = 28;
        r += 1;
      } else {
        item.nhanVien.forEach((nv, idx) => {
          const nghiViec = nv.trangThaiLamViec === TrangThaiLamViec.DA_NGHI_VIEC;
          const dvActive = nv.dichVu.filter(
            (d) => d.daCap && d.tinhTrangThuHoi !== TinhTrangThuHoiDichVu.DA_THU_HOI,
          );
          const chiTietLines = dvActive.map((dv) => {
            const tenDv = dmNameMap.get(dv.danhMucDichVuId) ?? 'Dịch vụ';
            const tk = layMoTaDichVuNhanVien(dv);
            const han = dv.ngayHetHan ? ` (HSD: ${dinhDangNgayVn(dv.ngayHetHan)})` : '';
            const statusSuffix = !dv.daKichHoat ? ' [Chưa kích hoạt]' : '';
            return `• ${tenDv}: ${tk ? giaTriExcelAnToan(tk) : 'Đã có (chưa cập nhật)'}${han}${statusSuffix}`;
          });
          const chiTietText = chiTietLines.length > 0 ? chiTietLines.join('\n') : 'Chưa cấp dịch vụ nào';

          const row = ws.getRow(r);
          ws.mergeCells(r, 7, r, soCot);
          const leftVals: Array<string | number> = [
            idx + 1,
            giaTriExcelAnToan(nv.maNhanVien),
            giaTriExcelAnToan(nv.hoTen),
            giaTriExcelAnToan(nv.chucDanh) || '—',
            nghiViec ? (nv.daHoanTatThuHoi ? 'Đã nghỉ (đã thu hồi)' : 'Đã nghỉ việc') : 'Đang làm việc',
            dvActive.length,
          ];
          leftVals.forEach((v, ci) => {
            const cell = row.getCell(ci + 1);
            cell.value = v;
            cell.font = {
              name: FONT_BAO_CAO,
              size: CO_CHU_EXCEL.duLieu,
              bold: ci === 2,
              color: { argb: v === '—' ? MAU_EXCEL.textMuted : MAU_EXCEL.textPrimary },
            };
            cell.alignment = {
              vertical: 'middle',
              horizontal: ci === 0 || ci === 1 || ci === 4 || ci === 5 ? 'center' : 'left',
              wrapText: true,
            };
            cell.border = VIEN_MONG;
            if (idx % 2 === 1) {
              cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: MAU_EXCEL.zebraBg } };
            }
          });
          apDungToneO(row.getCell(5), nghiViec ? (nv.daHoanTatThuHoi ? 'muted' : 'danger') : 'ok');

          for (let c = 7; c <= soCot; c += 1) {
            const cell = row.getCell(c);
            if (c === 7) cell.value = chiTietText;
            cell.font = {
              name: FONT_BAO_CAO,
              size: CO_CHU_EXCEL.chiTiet,
              italic: chiTietLines.length === 0,
              color: { argb: chiTietLines.length === 0 ? MAU_EXCEL.textMuted : MAU_EXCEL.textPrimary },
            };
            cell.alignment = { vertical: 'middle', horizontal: 'left', wrapText: true };
            cell.border = VIEN_MONG;
            if (idx % 2 === 1) {
              cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: MAU_EXCEL.zebraBg } };
            }
          }
          const mergedWidth = colWidths.slice(6).reduce((a, b) => a + b, 0);
          row.height = tinhChieuCaoDongTuNoiDung(
            [...leftVals, chiTietText],
            [...colWidths.slice(0, 6), mergedWidth],
            28,
          );
          r += 1;
        });
      }
      r += 1;
    }

    // PHẦN III: TÀI KHOẢN / DỊCH VỤ DÙNG CHUNG KHOA
    if (noiDung.taiKhoanKhoaPhong) {
      const muc = soLaMa[soPhan++] ?? String(soPhan);
      taoDongNhomBang(
        ws,
        r,
        soCot,
        `${muc}. TÀI KHOẢN VÀ DỊCH VỤ DÙNG CHUNG (${item.soTaiKhoanKhoaDangDung}/${item.dichVuHeThong.length} đang dùng)`,
        30,
      );
      r += 1;
      const htHeaders = [
        'STT',
        'Loại dịch vụ',
        'Tài khoản / Thông tin quản lý',
        'Gói bản quyền',
        'Máy đăng nhập',
        'Trạng thái',
        'Hạn sử dụng',
        'Người phụ trách',
        'Ghi chú',
      ];
      const headerRow = ws.getRow(r);
      headerRow.height = 34;
      htHeaders.slice(0, 8).forEach((h, ci) => {
        const cell = headerRow.getCell(ci + 1);
        cell.value = h;
        cell.font = { name: FONT_BAO_CAO, size: CO_CHU_EXCEL.tieuDeCot, bold: true, color: { argb: MAU_EXCEL.brandHeaderText } };
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: MAU_EXCEL.brandHeaderBg } };
        cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
        cell.border = VIEN_MONG;
      });
      ws.mergeCells(r, 9, r, soCot);
      for (let c = 9; c <= soCot; c += 1) {
        const cell = headerRow.getCell(c);
        if (c === 9) cell.value = htHeaders[8];
        cell.font = { name: FONT_BAO_CAO, size: CO_CHU_EXCEL.tieuDeCot, bold: true, color: { argb: MAU_EXCEL.brandHeaderText } };
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: MAU_EXCEL.brandHeaderBg } };
        cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
        cell.border = VIEN_MONG;
      }
      r += 1;

      if (item.dichVuHeThong.length === 0) {
        ws.mergeCells(r, 1, r, soCot);
        const cEmpty = ws.getCell(r, 1);
        cEmpty.value = 'Chưa có tài khoản dùng chung thuộc đơn vị này.';
        cEmpty.font = { name: FONT_BAO_CAO, size: CO_CHU_EXCEL.duLieu, italic: true, color: { argb: MAU_EXCEL.textMuted } };
        cEmpty.alignment = { vertical: 'middle', horizontal: 'center' };
        for (let c = 1; c <= soCot; c += 1) ws.getRow(r).getCell(c).border = VIEN_MONG;
        ws.getRow(r).height = 28;
        r += 1;
      } else {
        item.dichVuHeThong.forEach((ht, idx) => {
          const truong = parseJsonStringMap(ht.giaTriTruong);
          const vals: Array<string | number> = [
            idx + 1,
            giaTriExcelAnToan(ht.danhMucDichVu.tenDichVu),
            giaTriExcelAnToan(ht.thongTinQuanLy || ht.tenDoiTuong),
            giaTriExcelAnToan(truong['goiBanQuyen'] ?? '') || '—',
            giaTriExcelAnToan(truong['mayDangNhap'] ?? ht.chiTietPhu ?? '') || '—',
            ht.daKichHoat ? 'Đang dùng' : 'Còn trống',
            dinhDangNgayVn(ht.ngayHetHan) || 'Không thời hạn',
            giaTriExcelAnToan(ht.nguoiPhuTrach ?? '') || '—',
          ];
          const ghiChuVal = giaTriExcelAnToan(ht.ghiChu ?? '') || '—';
          const row = ws.getRow(r);
          ws.mergeCells(r, 9, r, soCot);
          vals.forEach((v, ci) => {
            const cell = row.getCell(ci + 1);
            cell.value = v;
            cell.font = {
              name: FONT_BAO_CAO,
              size: CO_CHU_EXCEL.duLieu,
              color: { argb: v === '—' ? MAU_EXCEL.textMuted : MAU_EXCEL.textPrimary },
            };
            cell.alignment = {
              vertical: 'middle',
              horizontal: ci === 0 || ci === 4 || ci === 5 || ci === 6 ? 'center' : 'left',
              wrapText: true,
            };
            cell.border = VIEN_MONG;
            if (idx % 2 === 1) {
              cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: MAU_EXCEL.zebraBg } };
            }
          });
          apDungToneO(row.getCell(6), ht.daKichHoat ? 'ok' : 'warn');
          const hanTone = ht.daKichHoat ? tinhToneHanSuDung(ht.ngayHetHan, ngayIso) : null;
          if (hanTone) apDungToneO(row.getCell(7), hanTone);
          for (let c = 9; c <= soCot; c += 1) {
            const cell = row.getCell(c);
            if (c === 9) cell.value = ghiChuVal;
            cell.font = {
              name: FONT_BAO_CAO,
              size: CO_CHU_EXCEL.duLieu,
              color: { argb: ghiChuVal === '—' ? MAU_EXCEL.textMuted : MAU_EXCEL.textPrimary },
            };
            cell.alignment = { vertical: 'middle', horizontal: 'left', wrapText: true };
            cell.border = VIEN_MONG;
            if (idx % 2 === 1) {
              cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: MAU_EXCEL.zebraBg } };
            }
          }
          row.height = tinhChieuCaoDongTuNoiDung(
            [...vals, ghiChuVal],
            [...colWidths.slice(0, 8), colWidths[8]! + colWidths[9]!],
            28,
          );
          r += 1;
        });
      }
      r += 1;
    }

    // PHẦN IV: TÀI SẢN KHÁC (chỉ hiện nếu có)
    if (noiDung.taiSanKhac && item.taiSanKhac.length > 0) {
      const muc = soLaMa[soPhan++] ?? String(soPhan);
      taoDongNhomBang(ws, r, soCot, `${muc}. TÀI SẢN VÀ THIẾT BỊ KHÁC (${item.taiSanKhac.length} tài sản)`, 30);
      r += 1;
      dinhDangDongTieuDeBang(
        ws,
        r,
        [
          'STT',
          'Mã tài sản',
          'Tên tài sản',
          'Nhóm tài sản',
          'Hãng / Model',
          'Serial',
          'Vị trí / Phòng',
          'Người sử dụng',
          'Trạng thái',
          'Hạn bảo hành',
        ],
        34,
      );
      r += 1;
      item.taiSanKhac.forEach((ts, idx) => {
        const vals: Array<string | number> = [
          idx + 1,
          giaTriExcelAnToan(ts.maTaiSan),
          giaTriExcelAnToan(ts.tenTaiSan),
          giaTriExcelAnToan(ts.nhomTaiSan.tenNhom),
          giaTriExcelAnToan([ts.hangSanXuat, ts.model].filter(Boolean).join(' · ')) || '—',
          giaTriExcelAnToan(ts.serialNumber ?? '') || '—',
          giaTriExcelAnToan(dinhDangViTri(ts.viTri)) || '—',
          giaTriExcelAnToan(ts.nguoiSuDung ?? '') || '—',
          NHAN_TRANG_THAI_TAI_SAN[ts.trangThai] ?? ts.trangThai,
          dinhDangNgayVn(ts.hanBaoHanh) || '—',
        ];
        const row = ws.getRow(r);
        vals.forEach((v, ci) => {
          const cell = row.getCell(ci + 1);
          cell.value = v;
          cell.font = {
            name: FONT_BAO_CAO,
            size: CO_CHU_EXCEL.duLieu,
            color: { argb: v === '—' ? MAU_EXCEL.textMuted : MAU_EXCEL.textPrimary },
          };
          cell.alignment = {
            vertical: 'middle',
            horizontal: ci === 0 || ci === 1 || ci === 5 || ci === 8 || ci === 9 ? 'center' : 'left',
            wrapText: true,
          };
          cell.border = VIEN_MONG;
          if (idx % 2 === 1) {
            cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: MAU_EXCEL.zebraBg } };
          }
        });
        apDungToneO(row.getCell(9), toneTrangThaiTaiSan(ts.trangThai));
        row.height = tinhChieuCaoDongTuNoiDung(vals, colWidths, 28);
        r += 1;
      });
      r += 1;
    }

    taoPhanChanKyTen(ws, r, {
      soCot,
      ngayIso,
      nguoiLap,
      nhanBenPhai: 'TRƯỞNG PHÒNG CNTT / XÁC NHẬN ĐƠN VỊ',
    });
    cauHinhInTrangA4Ngang(ws, { dongCoDinh: 6 });
  }
}

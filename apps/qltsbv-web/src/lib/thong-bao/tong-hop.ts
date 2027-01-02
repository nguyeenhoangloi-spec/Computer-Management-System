import {
  MUC_THOI_GIAN_MUON,
  TRANG_THAI_MUON_THIET_BI_CNTT,
  type DichVuCnttTongHopDto,
  type GiamSatZabbixTongQuanResponse,
  type PhieuMuonThietBiCnttItem,
} from '@qltsbv/types';
import {
  dinhDangNgayIso,
  layDanhSachTheoDoiHan,
  tinhTienDoThuHoi,
} from '@/lib/dich-vu-cntt/types';
import { boGhiChuNgoac, dinhDangSo } from '@/lib/format';
import {
  ZBX_TIMEZONE,
  nhanMucDo,
  tachThoiDiemZabbix,
} from '@/components/giam-sat/zabbix-shared';

export type NhomThongBao = 'cho-muon' | 'dich-vu' | 'giam-sat';
export type MucDoThongBao = 'khan' | 'canh-bao' | 'thong-tin';

export interface ChiTietDongThongBao {
  nhan: string;
  giaTri: string;
  mono?: boolean;
  nhanManh?: 'error' | 'warning' | 'primary';
}

export interface ThongBaoHeThongItem {
  id: string;
  nhom: NhomThongBao;
  nhanNhom: string;
  mucDo: MucDoThongBao;
  nhanTrangThai: string;
  tieuDe: string;
  phuDeDanhSach: string;
  thoiGianNhan: string;
  thoiGianDayDu: string;
  thuTuUuTien: number;
  mocSapXepMs: number;
  chiTiet: ChiTietDongThongBao[];
  duongDanDich: string;
  nhanLienKet: string;
}

const NGAY_PARTS_FMT = new Intl.DateTimeFormat('en-GB', {
  timeZone: ZBX_TIMEZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
});

const NGAY_ISO_VN_FMT = new Intl.DateTimeFormat('en-CA', {
  timeZone: ZBX_TIMEZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

function layHomNayIsoVn(): string {
  return NGAY_ISO_VN_FMT.format(new Date());
}

function dinhDangMocNgayNgan(isoDate: string | null | undefined, homNayIso: string): string {
  if (!isoDate) return '';
  const clean = isoDate.slice(0, 10);
  if (clean === homNayIso) return 'Hôm nay';
  const parts = clean.split('-');
  if (parts.length === 3) {
    const [yyyy, mm, dd] = parts;
    const homNayNam = homNayIso.slice(0, 4);
    return yyyy === homNayNam ? `${dd}/${mm}` : `${dd}/${mm}/${yyyy}`;
  }
  return dinhDangNgayIso(isoDate);
}

function dinhDangThoiDiemNgan(iso: string, homNayIso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const parts = NGAY_PARTS_FMT.formatToParts(date);
  const map: Record<string, string> = {};
  for (const p of parts) {
    if (p.type !== 'literal') map[p.type] = p.value;
  }
  const yyyy = map.year ?? '';
  const mm = map.month ?? '';
  const dd = map.day ?? '';
  const hh = map.hour === '24' ? '00' : (map.hour ?? '00');
  const min = map.minute ?? '00';
  if (`${yyyy}-${mm}-${dd}` === homNayIso) {
    return `${hh}:${min}`;
  }
  const homNayNam = homNayIso.slice(0, 4);
  return yyyy === homNayNam ? `${dd}/${mm}` : `${dd}/${mm}/${yyyy}`;
}

function parseMsAnToan(iso: string | null | undefined): number {
  if (!iso) return 0;
  const ms = new Date(iso).getTime();
  return Number.isFinite(ms) ? ms : 0;
}

/**
 * 1. Nguồn Cho mượn thiết bị CNTT:
 * Chỉ gom phiếu đang lưu hành đã quá hạn hoặc sắp đến hạn thu hồi (<= 3 ngày).
 */
export function taoThongBaoTuChoMuon(
  danhSach: ReadonlyArray<PhieuMuonThietBiCnttItem>,
): ThongBaoHeThongItem[] {
  const homNayIso = layHomNayIsoVn();
  const ketQua: ThongBaoHeThongItem[] = [];

  for (const item of danhSach) {
    if (item.trangThai !== TRANG_THAI_MUON_THIET_BI_CNTT.DANG_MUON) continue;
    const laQuaHan = item.mucThoiGian === MUC_THOI_GIAN_MUON.QUA_HAN;
    const laSapDenHan = item.mucThoiGian === MUC_THOI_GIAN_MUON.SAP_DEN_HAN;
    if (!laQuaHan && !laSapDenHan) continue;

    const tenThietBiNgan = (item.tenThietBi.split('\n')[0] ?? item.tenThietBi).trim();
    const tenKemSoLuong =
      item.soLuong > 1 ? `${tenThietBiNgan} (×${dinhDangSo(item.soLuong)})` : tenThietBiNgan;
    const soNgayQua = Math.abs(item.soNgayConLai ?? 0);
    const soNgayCon = Math.max(0, item.soNgayConLai ?? 0);

    const tenDonVi = boGhiChuNgoac(item.donViMuon);
    const nhanTrangThai = laQuaHan
      ? `Quá hạn ${dinhDangSo(soNgayQua)}\u00a0ngày`
      : soNgayCon === 0
        ? 'Đến hạn hôm nay'
        : `Còn ${dinhDangSo(soNgayCon)}\u00a0ngày`;

    const chiTiet: ChiTietDongThongBao[] = [
      { nhan: 'Thiết bị', giaTri: tenKemSoLuong },
      { nhan: 'Đơn vị mượn', giaTri: tenDonVi },
      {
        nhan: 'Người tiếp nhận',
        giaTri: item.soDienThoai ? `${item.nguoiMuon} · ${item.soDienThoai}` : item.nguoiMuon,
      },
      { nhan: 'Ngày bàn giao', giaTri: dinhDangNgayIso(item.tuNgay), mono: true },
      {
        nhan: 'Hạn thu hồi',
        giaTri: dinhDangNgayIso(item.denNgay),
        mono: true,
        nhanManh: laQuaHan ? 'error' : 'warning',
      },
    ];

    if (item.nguoiChoMuon?.trim()) {
      chiTiet.push({ nhan: 'Cán bộ bàn giao', giaTri: item.nguoiChoMuon.trim() });
    }
    if (item.ghiChu?.trim()) {
      chiTiet.push({ nhan: 'Ghi chú', giaTri: item.ghiChu.trim() });
    }

    const hanMs = parseMsAnToan(item.denNgay ?? item.ngayCapNhat);

    ketQua.push({
      id: `muon:${item.id}:${item.mucThoiGian}`,
      nhom: 'cho-muon',
      nhanNhom: 'Cho mượn',
      mucDo: laQuaHan ? 'khan' : 'canh-bao',
      nhanTrangThai,
      tieuDe: tenKemSoLuong,
      phuDeDanhSach: tenDonVi,
      thoiGianNhan: dinhDangMocNgayNgan(item.denNgay, homNayIso),
      thoiGianDayDu: item.denNgay ? `Hạn thu hồi ${dinhDangNgayIso(item.denNgay)}` : '',
      thuTuUuTien: laQuaHan ? 10 : 30,
      mocSapXepMs: laQuaHan ? Number.MAX_SAFE_INTEGER - hanMs : hanMs,
      chiTiet,
      duongDanDich: '/thiet-bi-cntt?tab=cho-muon',
      nhanLienKet: 'Mở Cho mượn',
    });
  }

  return ketQua;
}

/**
 * 2. Nguồn Dịch vụ CNTT:
 * - Dịch vụ nhân viên & hệ thống đã hết hạn hoặc nằm trong ngưỡng cảnh báo sắp hết hạn.
 * - Nhân viên đã nghỉ việc nhưng còn dịch vụ chưa thu hồi xong.
 */
export function taoThongBaoTuDichVuCntt(data: DichVuCnttTongHopDto): ThongBaoHeThongItem[] {
  const homNayIso = data.ngayMayChuIso?.slice(0, 10) || layHomNayIsoVn();
  const ketQua: ThongBaoHeThongItem[] = [];
  const dmById = new Map(data.danhMucDichVu.map((d) => [d.id, d]));

  // 2a. Thời hạn dịch vụ cần chú ý
  const dsHan = layDanhSachTheoDoiHan(data, homNayIso);
  for (const muc of dsHan) {
    if (muc.mucCanhBao.mocId === 'con-han') continue;

    const laHetHan = muc.soNgayConLai <= 0;
    const soNgayAbs = Math.abs(muc.soNgayConLai);
    const nhanTrangThai = laHetHan
      ? soNgayAbs === 0
        ? 'Hết hạn hôm nay'
        : `Quá hạn ${dinhDangSo(soNgayAbs)}\u00a0ngày`
      : `Còn ${dinhDangSo(muc.soNgayConLai)}\u00a0ngày`;

    const tenDonVi = boGhiChuNgoac(muc.donVi);
    const tieuDe = `${muc.tenDichVu} — ${muc.doiTuong}`;

    const chiTiet: ChiTietDongThongBao[] = [
      { nhan: 'Dịch vụ', giaTri: muc.tenDichVu },
      { nhan: muc.nguon === 'NHAN_VIEN' ? 'Nhân viên' : 'Đối tượng', giaTri: muc.doiTuong },
      { nhan: 'Khoa / phòng', giaTri: tenDonVi },
    ];

    if (muc.thongTinQuanLy && muc.thongTinQuanLy !== '—') {
      chiTiet.push({ nhan: 'Thông tin quản lý', giaTri: muc.thongTinQuanLy, mono: true });
    }

    chiTiet.push({
      nhan: 'Ngày hết hạn',
      giaTri: dinhDangNgayIso(muc.ngayHetHan),
      mono: true,
      nhanManh: laHetHan ? 'error' : 'warning',
    });

    if (muc.nguoiPhuTrach) {
      chiTiet.push({ nhan: 'Người phụ trách', giaTri: muc.nguoiPhuTrach });
    }

    const hanMs = parseMsAnToan(muc.ngayHetHan);

    ketQua.push({
      id: `dv-han:${muc.key}:${muc.mucCanhBao.mocId}`,
      nhom: 'dich-vu',
      nhanNhom: 'Dịch vụ',
      mucDo: laHetHan ? 'khan' : 'canh-bao',
      nhanTrangThai,
      tieuDe,
      phuDeDanhSach: tenDonVi,
      thoiGianNhan: dinhDangMocNgayNgan(muc.ngayHetHan, homNayIso),
      thoiGianDayDu: `Hết hạn ${dinhDangNgayIso(muc.ngayHetHan)}`,
      thuTuUuTien: laHetHan ? 15 : 35,
      mocSapXepMs: laHetHan ? Number.MAX_SAFE_INTEGER - hanMs : hanMs,
      chiTiet,
      duongDanDich: '/dich-vu-cntt?tab=thoi-han',
      nhanLienKet: 'Mở Thời hạn dịch vụ',
    });
  }

  // 2b. Nhân viên đã nghỉ việc còn dịch vụ chờ thu hồi
  for (const nv of data.nhanVien) {
    if (nv.trangThaiLamViec !== 'DA_NGHI_VIEC') continue;
    const tienDo = tinhTienDoThuHoi(nv);
    if (tienDo.chuaThuHoi <= 0) continue;

    const tenKhoa = boGhiChuNgoac(nv.khoaPhong);
    const tenDichVuConLai = tienDo.danhSachChuaThuHoi.map(
      (id) => dmById.get(id)?.tenDichVu ?? id,
    );
    const nhanTrangThai = `Chờ thu hồi ${dinhDangSo(tienDo.chuaThuHoi)}\u00a0dịch vụ`;

    const chiTiet: ChiTietDongThongBao[] = [
      { nhan: 'Nhân viên', giaTri: nv.hoTen },
      { nhan: 'Khoa / phòng', giaTri: tenKhoa },
      {
        nhan: 'Dịch vụ chưa thu hồi',
        giaTri: tenDichVuConLai.join(', '),
        nhanManh: 'warning',
      },
    ];

    if (nv.ngayNghiViec) {
      chiTiet.push({
        nhan: 'Ngày nghỉ việc',
        giaTri: dinhDangNgayIso(nv.ngayNghiViec),
        mono: true,
      });
    }

    ketQua.push({
      id: `dv-thuhoi:${nv.id}:${tienDo.chuaThuHoi}`,
      nhom: 'dich-vu',
      nhanNhom: 'Dịch vụ',
      mucDo: 'canh-bao',
      nhanTrangThai,
      tieuDe: `Thu hồi dịch vụ — ${nv.hoTen}`,
      phuDeDanhSach: tenKhoa,
      thoiGianNhan: dinhDangMocNgayNgan(nv.ngayNghiViec, homNayIso) || 'Chờ xử lý',
      thoiGianDayDu: nv.ngayNghiViec
        ? `Nghỉ việc từ ${dinhDangNgayIso(nv.ngayNghiViec)}`
        : 'Đang chờ thu hồi dịch vụ',
      thuTuUuTien: 25,
      mocSapXepMs: parseMsAnToan(nv.ngayNghiViec),
      chiTiet,
      duongDanDich: '/dich-vu-cntt?tab=nhan-vien',
      nhanLienKet: 'Mở Dịch vụ nhân viên',
    });
  }

  return ketQua;
}

/**
 * 3. Nguồn Giám sát Zabbix:
 * Chỉ lấy sự cố mức Cảnh báo (2) trở lên đang mở và máy chủ mất kết nối không trùng sự cố.
 */
export function taoThongBaoTuGiamSat(
  data: GiamSatZabbixTongQuanResponse | null | undefined,
): ThongBaoHeThongItem[] {
  if (!data || data.trangThai !== 'KET_NOI') return [];

  const homNayIso = layHomNayIsoVn();
  const hostById = new Map(data.danhSachHost.map((h) => [h.id, h]));
  const hostCoSuCo = new Set<string>();
  const ketQua: ThongBaoHeThongItem[] = [];

  const suCoCanBao = [...data.danhSachSuCo]
    .filter((sc) => sc.mucDo >= 2)
    .sort((a, b) => {
      if (b.mucDo !== a.mucDo) return b.mucDo - a.mucDo;
      return parseMsAnToan(b.thoiDiem) - parseMsAnToan(a.thoiDiem);
    })
    .slice(0, 40);

  for (const sc of suCoCanBao) {
    if (sc.hostId) hostCoSuCo.add(sc.hostId);
    const host = sc.hostId ? hostById.get(sc.hostId) : undefined;
    const tenMayChu = sc.tenHost ?? host?.ten ?? 'Máy chủ giám sát';
    const nhanCapDo = nhanMucDo(sc.mucDo);
    const laKhan = sc.mucDo >= 4;
    const thoiDiemFormatted = tachThoiDiemZabbix(sc.thoiDiem).chuoi;

    const chiTiet: ChiTietDongThongBao[] = [
      { nhan: 'Sự cố', giaTri: sc.ten },
      {
        nhan: 'Máy chủ',
        giaTri: host?.ip ? `${tenMayChu} (${host.ip})` : tenMayChu,
      },
      {
        nhan: 'Mức độ',
        giaTri: nhanCapDo,
        nhanManh: laKhan ? 'error' : 'warning',
      },
      { nhan: 'Phát sinh lúc', giaTri: thoiDiemFormatted, mono: true },
      {
        nhan: 'Xác nhận',
        giaTri: sc.daXacNhan ? 'Đã xác nhận trên Zabbix' : 'Chưa xác nhận',
      },
    ];

    ketQua.push({
      id: `zbx-suco:${sc.id}`,
      nhom: 'giam-sat',
      nhanNhom: 'Giám sát',
      mucDo: laKhan ? 'khan' : 'canh-bao',
      nhanTrangThai: nhanCapDo,
      tieuDe: sc.ten,
      phuDeDanhSach: tenMayChu,
      thoiGianNhan: dinhDangThoiDiemNgan(sc.thoiDiem, homNayIso),
      thoiGianDayDu: thoiDiemFormatted,
      thuTuUuTien: laKhan ? 5 : 40,
      mocSapXepMs: parseMsAnToan(sc.thoiDiem),
      chiTiet,
      duongDanDich: '/giam-sat?tab=su-co',
      nhanLienKet: 'Mở Sự cố Zabbix',
    });
  }

  for (const host of data.danhSachHost) {
    if (host.trangThai !== 'MAT_KET_NOI' || hostCoSuCo.has(host.id)) continue;

    const chiTiet: ChiTietDongThongBao[] = [
      { nhan: 'Máy chủ', giaTri: host.ten },
    ];
    if (host.ip) {
      chiTiet.push({ nhan: 'Địa chỉ IP', giaTri: host.ip, mono: true });
    }
    if (host.nhom.length > 0) {
      chiTiet.push({ nhan: 'Nhóm', giaTri: host.nhom.join(', ') });
    }
    if (host.loiKetNoi?.trim()) {
      chiTiet.push({
        nhan: 'Chi tiết kết nối',
        giaTri: host.loiKetNoi.trim(),
        nhanManh: 'error',
      });
    }

    ketQua.push({
      id: `zbx-host:${host.id}`,
      nhom: 'giam-sat',
      nhanNhom: 'Giám sát',
      mucDo: 'khan',
      nhanTrangThai: 'Mất kết nối',
      tieuDe: `${host.ten} mất kết nối`,
      phuDeDanhSach: host.ip ?? 'Zabbix',
      thoiGianNhan: dinhDangThoiDiemNgan(data.capNhatLuc, homNayIso),
      thoiGianDayDu: tachThoiDiemZabbix(data.capNhatLuc).chuoi,
      thuTuUuTien: 8,
      mocSapXepMs: parseMsAnToan(data.capNhatLuc),
      chiTiet,
      duongDanDich: '/giam-sat?tab=may-chu',
      nhanLienKet: 'Mở Máy chủ Zabbix',
    });
  }

  return ketQua;
}

export function sapXepThongBaoHeThong(
  danhSach: ReadonlyArray<ThongBaoHeThongItem>,
): ThongBaoHeThongItem[] {
  return [...danhSach].sort((a, b) => {
    if (a.thuTuUuTien !== b.thuTuUuTien) return a.thuTuUuTien - b.thuTuUuTien;
    if (b.mocSapXepMs !== a.mocSapXepMs) return b.mocSapXepMs - a.mocSapXepMs;
    return a.id.localeCompare(b.id);
  });
}

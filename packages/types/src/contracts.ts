import type {
  CheDoGuiGmail,
  CheDoHienThiKhongCoQuyen,
  CheDoMatKhauKhoiTao,
  CheDoQuyenRieng,
  HanKhongHoatDongPhienNgay,
  KetQuaNhatKy,
  KieuTruongDichVuCntt,
  LoaiMayTinh,
  LoaiOCung,
  MaMauEmailNhacHan,
  MucDoQuanTrong,
  MucThoiGianMuon,
  NguonNhacHanGmail,
  NhomThietBiCntt,
  PhamViDichVuCntt,
  PhamViDuLieu,
  TanSuatSuDung,
  TinhTrangThuHoiDv,
  TinhTrangTraThietBi,
  ToneCanhBaoHan,
  TrangThaiGuiGmail,
  TrangThaiLamViecNv,
  TrangThaiMuonThietBiCntt,
  TrangThaiTaiSan,
} from './enums';

export interface ApiResponse<T> {
  thanhCong: true;
  duLieu: T;
  requestId?: string;
}

export interface ApiErrorResponse {
  thanhCong: false;
  maLoi: string;
  thongDiep: string;
  chiTiet?: Record<string, unknown>;
  requestId?: string;
}

export interface PaginatedResponse<T> {
  danhSach: T[];
  tongSo: number;
  trang: number;
  kichThuocTrang: number;
  tongTrang: number;
}

export interface KhoaPhongTomTat {
  id: string;
  maKhoaPhong: string;
  tenKhoaPhong: string;
}

export interface CoSoTomTat {
  id: string;
  maCoSo: string;
  tenCoSo: string;
}

export interface QuyenRiengItem {
  quyenId: string;
  maQuyen: string;
  tenQuyen: string;
  nhomQuyen: string;
  cheDo: CheDoQuyenRieng;
  lyDo: string | null;
  ngayCapNhat: string;
}

export interface ChiTietTuChoiQuyen {
  loaiTuChoi: 'THIEU_QUYEN' | 'PHAM_VI_DU_LIEU' | 'BUOC_DOI_MAT_KHAU' | 'CHUA_CAU_HINH_QUYEN';
  quyenYeuCau?: string[];
  quyenThieu?: Array<{
    maQuyen: string;
    tenQuyen: string;
    nhomQuyen: string;
    tenNhomQuyen: string;
  }>;
  duongDanApi?: string;
  phuongThuc?: string;
  tenChucNang?: string;
  phamViHienTai?: PhamViDuLieu;
  khoaPhongPhamVi?: string[];
  coSoPhamVi?: string[];
  doiTuongBiChan?: string;
  taiKhoan?: {
    id: string;
    tenDangNhap: string;
    hoTen: string;
    vaiTro: Array<{ maVaiTro: string; tenVaiTro: string }>;
  };
  duongDanQuanTriVaiTro?: string;
  duongDanQuanTriNguoiDung?: string;
  thoiDiem?: string;
}

export interface PhieuBanGiaoTaiKhoan {
  id: string;
  tenDangNhap: string;
  hoTen: string;
  email: string;
  chucDanh: string | null;
  matKhauKhoiTao: string;
  cheDoMatKhau: CheDoMatKhauKhoiTao;
  buocDoiMatKhau: boolean;
  phamViDuLieu: PhamViDuLieu;
  vaiTro: Array<{ id: string; maVaiTro: string; tenVaiTro: string }>;
  khoaPhongPhamVi: KhoaPhongTomTat[];
  coSoPhamVi: CoSoTomTat[];
  thoiDiemTao: string;
}

export interface NguoiDungHienTai {
  id: string;
  tenDangNhap: string;
  hoTen: string;
  email: string;
  chucDanh: string | null;
  soDienThoai?: string | null;
  anhDaiDien?: string | null;
  hanKhongHoatDongPhienNgay?: HanKhongHoatDongPhienNgay;
  mfaDaBat: boolean;
  buocDoiMatKhau: boolean;
  cheDoHienThiKhongCoQuyen: CheDoHienThiKhongCoQuyen;
  phamViDuLieu: PhamViDuLieu;
  vaiTro: Array<{ id: string; maVaiTro: string; tenVaiTro: string }>;
  quyen: string[];
  quyenTuVaiTro: string[];
  quyenRieng: QuyenRiengItem[];
  khoaPhongPhamVi: KhoaPhongTomTat[];
  coSoPhamVi: CoSoTomTat[];
}

export const GIOI_HAN_TAI_KHOAN_SONG_SONG = 3;

export interface TaiKhoanPhienItem {
  id: string;
  tenDangNhap: string;
  hoTen: string;
  email: string;
  anhDaiDien: string | null;
  laHienTai: boolean;
}

export interface DanhSachTaiKhoanPhienResponse {
  danhSach: TaiKhoanPhienItem[];
  gioiHanToiDa: number;
}

export interface KetQuaThemTaiKhoan {
  nguoiDung: NguoiDungHienTai;
  taiKhoan: TaiKhoanPhienItem[];
}

export interface KetQuaChuyenTaiKhoan {
  nguoiDung: NguoiDungHienTai;
  taiKhoan: TaiKhoanPhienItem[];
}

export interface KetQuaGoTaiKhoan {
  daGo: true;
  taiKhoan: TaiKhoanPhienItem[];
}

export interface KetQuaDangXuat {
  daDangXuat: true;
  daChuyenSang?: NguoiDungHienTai | null;
}

export interface KetQuaDoiMatKhau {
  thanhCong: true;
  thongBao: string;
  daChuyenSang?: NguoiDungHienTai | null;
}

export interface KetQuaThuHoiPhien {
  daThuHoi: true;
  daChuyenSang?: NguoiDungHienTai | null;
}

export interface OCungDto {
  id?: string;
  tenOCung: string;
  loaiOCung: LoaiOCung;
  dungLuongGb: number;
  conTrongGb?: number | null;
  sucKhoeSmart?: string | null;
}

export interface CardMangDto {
  id?: string;
  tenAdapter: string;
  diaChiIp?: string | null;
  diaChiIpv6?: string | null;
  diaChiMac?: string | null;
  gateway?: string | null;
  dns?: string | null;
  vlan?: string | null;
  laCardChinh: boolean;
}

export interface ThietBiNgoaiViDto {
  id?: string;
  loaiThietBi: string;
  tenThietBi: string;
  hangSanXuat?: string | null;
  serialNumber?: string | null;
  tinhTrang?: string | null;
}

export interface MayTinhListItem {
  id: string;
  taiSanId: string;
  maTaiSan: string;
  maMayTinh: string;
  tenMay: string;
  hostname: string;
  serialNumber: string | null;
  loaiMay: LoaiMayTinh;
  hangSanXuat: string | null;
  model: string | null;
  cpu: string | null;
  mainboard: string | null;
  ramGb: number | null;
  tongDungLuongLuuTruGb: number | null;
  tomTatOCung: string | null;
  heDieuHanh: string | null;
  phienBanOs: string | null;
  ipChinh: string | null;
  macChinh: string | null;
  khoaPhongId: string;
  tenKhoaPhong: string;
  phongLamViecId: string | null;
  tenPhong: string | null;
  viTriId: string | null;
  tenViTri: string | null;
  nguoiSuDung: string | null;
  trangThai: TrangThaiTaiSan;
  mucDoQuanTrong: MucDoQuanTrong;
  hanBaoHanh: string | null;
  phienBan: number;
  ngayCapNhat: string;
  canNangCap: boolean;
}

export interface MayTinhChiTiet extends MayTinhListItem {
  qrCode: string | null;
  barcode: string | null;
  hinhAnhUrl: string | null;
  ngayMua: string | null;
  ngayDuaVaoSuDung: string | null;
  giaTriMua: number | null;
  tenNhaCungCap: string | null;
  nguoiPhuTrach: string | null;
  mucDichSuDung: string | null;
  ghiChuKyThuat: string | null;
  viTri: {
    coSo: string | null;
    toaNha: string | null;
    tang: string | null;
    phongLamViec: string | null;
    viTriChiTiet: string | null;
  };
  cauHinh: {
    cpu: string | null;
    theHeCpu: string | null;
    soNhan: number | null;
    soLuong: number | null;
    ramGb: number | null;
    loaiRam: string | null;
    soKheRam: number | null;
    mainboard: string | null;
    biosUefi: string | null;
    gpu: string | null;
    tpmPhienBan: string | null;
    secureBoot: boolean;
    manHinh: string | null;
    banPhim: string | null;
    chuot: string | null;
    domainWorkgroup: string | null;
    heDieuHanh: string | null;
    phienBanOs: string | null;
    osBuild: string | null;
    kienTrucOs: string | null;
    trangThaiKichHoatOs: string | null;
    antivirus: string | null;
    phienBanAntivirus: string | null;
    trangThaiCapNhat: string | null;
    maHoaODia: boolean;
    trangThaiBaoMat: string | null;
  } | null;
  oCung: OCungDto[];
  cardMang: CardMangDto[];
  thietBiNgoaiVi: ThietBiNgoaiViDto[];
  baoHanh: Array<{
    id: string;
    nhaCungCap: string | null;
    soHopDong: string | null;
    ngayBatDau: string;
    ngayKetThuc: string;
    dieuKhoan: string | null;
  }>;
  lichSuTrangThai: Array<{
    id: string;
    trangThaiTruoc: TrangThaiTaiSan | null;
    trangThaiSau: TrangThaiTaiSan;
    lyDo: string | null;
    nguoiThucHien: string;
    thoiGian: string;
  }>;
  lichSuCauHinh: Array<{
    id: string;
    tomTatThayDoi: string;
    nguonCapNhat: string;
    thoiGian: string;
  }>;
  thongTinVongDoi: {
    soBanGiao: number;
    soDieuChuyen: number;
    soSuaChua: number;
    soBaoTri: number;
    soKiemKe: number;
    soTepDinhKem: number;
  };
  nhatKyGanDay: NhatKyHoatDongItem[];
}

export interface KhoaPhongNode {
  id: string;
  maKhoaPhong: string;
  tenKhoaPhong: string;
  coSoId: string | null;
  tenCoSo: string | null;
  toaNhaId: string | null;
  tenToaNha: string | null;
  tangId: string | null;
  tenTang: string | null;
  truongKhoa: string | null;
  soDienThoai: string | null;
  tongTaiSan: number;
  tongMayTinh: number;
  dangSuDung: number;
  dangSuaChua: number;
  huHong: number;
}

export interface DashboardTongQuanResponse {
  chiSo: {
    tongTaiSan: number;
    tongMayTinh: number;
    dangSuDung: number;
    duPhong: number;
    dangSuaChua: number;
    dangBaoTri: number;
    huHong: number;
    choThanhLy: number;
    canNangCap: number;
    sapHetBaoHanh: number;
    chuaKiemKe: number;
    chuaGuiHeartbeat: number;
    yeuCauHoTroChuaXuLy: number;
  };
  phanBoKhoaPhong: Array<{ khoaPhongId: string; tenKhoaPhong: string; soLuong: number }>;
  phanBoTrangThai: Array<{ trangThai: TrangThaiTaiSan; nhan: string; soLuong: number }>;
  phanBoCpu: Array<{ nhom: string; soLuong: number }>;
  phanBoRam: Array<{ nhom: string; soLuong: number }>;
  phanBoHeDieuHanh: Array<{ heDieuHanh: string; soLuong: number }>;
  phanBoTuoiDoi: Array<{ nhomTuoi: string; soLuong: number }>;
  suaChuaTheoThang: Array<{ thang: string; soPhieu: number; chiPhiVnd: number }>;
}

export interface DongKiemTraNhapExcel {
  soDong: number;
  maTaiSan: string;
  maMayTinh: string;
  tenMay: string;
  hostname: string;
  serialNumber: string;
  khoaPhongMa: string;
  ip: string;
  mac: string;
  hopLe: boolean;
  trungTrongDb: boolean;
  loi: string[];
  canhBao: string[];
}

export interface KetQuaKiemTraNhapExcel {
  tongDong: number;
  soDongHopLe: number;
  soDongLoi: number;
  soDongTrungDb: number;
  danhSachXemTruoc: DongKiemTraNhapExcel[];
}

export interface KetQuaThucHienNhapExcel {
  daTaoMoi: number;
  daCapNhatGhiDe: number;
  boQua: number;
  thatBai: number;
  chiTietLoi: Array<{ soDong: number; maTaiSan: string; lyDo: string }>;
}

export interface NhatKyHoatDongItem {
  id: string;
  nguoiThucHienId: string | null;
  tenNguoiThucHien: string;
  hanhDong: string;
  doiTuong: string;
  doiTuongId: string | null;
  ketQua: KetQuaNhatKy;
  requestId: string | null;
  diaChiIp: string | null;
  duLieuTruoc: Record<string, unknown> | null;
  duLieuSau: Record<string, unknown> | null;
  ngayTao: string;
}

export interface CauHinhHeThongItem {
  id: string;
  khoaCauHinh: string;
  giaTri: string;
  moTa: string | null;
  nhom: string;
  ngayCapNhat: string;
}

export interface ThietBiPhongCnttItem {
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
  soLuongDangMuon: number;
  soLuongKhaDung: number;
  soPhieuQuaHan: number;
  tanSuatSuDung: TanSuatSuDung | null;
  nguoiPhuTrach: string | null;
  ghiChu: string | null;
  ngayTao: string;
  ngayCapNhat: string;
}

export interface ThongKeThietBiCntt {
  tongDanhMuc: number;
  tongSoLuongBanGiao: number;
  tongSoLuongThucTe: number;
  tongSoLuongHong: number;
  soMucHong: number;
  soMucChenhLech: number;
  soPhieuDangMuon: number;
  tongSoLuongDangMuon: number;
  soPhieuSapDenHan: number;
  soPhieuQuaHan: number;
  theoNhom: Array<{ nhom: NhomThietBiCntt; soMuc: number; tongSoLuong: number }>;
}

export interface DanhSachThietBiCnttResponse {
  danhSach: ThietBiPhongCnttItem[];
  thongKe: ThongKeThietBiCntt;
}

export interface PhieuMuonThietBiCnttItem {
  id: string;
  thietBiId: string;
  tenThietBi: string;
  nhomThietBi: NhomThietBiCntt;
  model: string | null;
  serialNumber: string | null;
  soLuong: number;
  khoaPhongId: string | null;
  donViMuon: string;
  nguoiMuon: string;
  soDienThoai: string | null;
  tuNgay: string;
  denNgay: string | null;
  ngayTraThucTe: string | null;
  trangThai: TrangThaiMuonThietBiCntt;
  tinhTrangLucTra: TinhTrangTraThietBi | null;
  nguoiChoMuon: string | null;
  nguoiNhanTra: string | null;
  ghiChu: string | null;
  ghiChuTra: string | null;
  mucThoiGian: MucThoiGianMuon;
  soNgayDaMuon: number;
  soNgayConLai: number | null;
  ngayTao: string;
  ngayCapNhat: string;
}

export interface ThongKeMuonThietBiCntt {
  tongPhieu: number;
  soPhieuDangMuon: number;
  tongSoLuongDangMuon: number;
  soPhieuKhongGioiHan: number;
  soPhieuCoHan: number;
  soPhieuSapDenHan: number;
  soPhieuQuaHan: number;
  soPhieuDaTra: number;
}

export interface DanhSachPhieuMuonThietBiCnttResponse {
  danhSach: PhieuMuonThietBiCnttItem[];
  thongKe: ThongKeMuonThietBiCntt;
}

export interface KetQuaTraThietBiCntt {
  phieuDaTra: PhieuMuonThietBiCnttItem;
  phieuConLai: PhieuMuonThietBiCnttItem | null;
}

export interface KetQuaNhapThietBiCntt {
  tongDong: number;
  daTaoMoi: number;
  daCapNhat: number;
  boQua: number;
  loi: Array<{ soDong: number; tenThietBi: string; lyDo: string }>;
}

export type KieuBanSoDo = 'quay' | 'lanh-dao' | 'rack' | 'ban-may';

export interface BoTriMayTrenSoDoItem {
  id: string;
  mayTinhId: string;
  khoaPhongId: string;
  khoaPhongKey: string;
  toaDoX: number | null;
  toaDoY: number | null;
  huongQuay: number | null;
  daThietLapHuong: boolean;
  kieuBan: KieuBanSoDo;
  anKhoiSoDo: boolean;
  moTaViTri: string | null;
  ngayCapNhat: string;
}

export interface CapNhatBoTriMaySoDoPayload {
  khoaPhongKey: string;
  toaDoX: number | null;
  toaDoY: number | null;
  huongQuay: number | null;
  daThietLapHuong: boolean;
  kieuBan?: KieuBanSoDo;
  anKhoiSoDo: boolean;
  moTaViTri?: string | null;
}

export type TrangThaiKetNoiZabbix =
  | 'KET_NOI'
  | 'TAM_DUNG'
  | 'MAT_KET_NOI'
  | 'LOI_XAC_THUC'
  | 'CHUA_CAU_HINH';

export type ZabbixAuthMode = 'API_TOKEN' | 'USER_PASSWORD';

export type ZabbixTimeRange = '1h' | '6h' | '24h' | '7d';

export type ZabbixNguonCauHinh = 'DATABASE' | 'ENV' | 'CHUA_CAU_HINH';

export type TrangThaiHostZabbix =
  | 'HOAT_DONG'
  | 'MAT_KET_NOI'
  | 'CHUA_XAC_DINH'
  | 'TAM_TAT';

export interface ZabbixDiskItem {
  maODia: string;
  nhan: string;
  phanTramDaDung: number;
  daDungBytes: number | null;
  tongBytes: number | null;
}

export interface ZabbixTagItem {
  tag: string;
  value: string;
}

export interface ZabbixHostItem {
  id: string;
  ten: string;
  maHost: string;
  ip: string | null;
  nhom: string[];
  heDieuHanh: string | null;
  trangThai: TrangThaiHostZabbix;
  loiKetNoi: string | null;
  uptimeGiay: number | null;
  cpuPhanTram: number | null;
  ramPhanTram: number | null;
  ramDaDungBytes: number | null;
  ramTongBytes: number | null;
  mangVaoBps: number | null;
  mangRaBps: number | null;
  oDia: ZabbixDiskItem[];
  lichSuCpu: number[];
  lichSuRam: number[];
  soSuCo: number;
}

export interface ZabbixSuCoItem {
  id: string;
  triggerId: string | null;
  ten: string;
  mucDo: 0 | 1 | 2 | 3 | 4 | 5;
  tenHost: string | null;
  hostId: string | null;
  thoiDiem: string;
  daXacNhan: boolean;
  tags: ZabbixTagItem[];
}

export interface ZabbixHostGroupStat {
  id: string;
  ten: string;
  tongHost: number;
  hostHoatDong: number;
  hostMatKetNoi: number;
  hostKhongRo: number;
  tongSuCo: number;
  cpuTrungBinh: number | null;
  ramTrungBinh: number | null;
}

export interface ChiSoZabbixTongQuan {
  tongHost: number;
  hostHoatDong: number;
  hostMatKetNoi: number;
  hostMixed: number;
  hostKhongRo: number;
  tongSuCo: number;
  suCoTheoMucDo: Record<'0' | '1' | '2' | '3' | '4' | '5', number>;
}

export interface GiamSatZabbixTongQuanResponse {
  trangThai: TrangThaiKetNoiZabbix;
  choPhepKetNoi: boolean;
  nguonCauHinh: ZabbixNguonCauHinh;
  thongBao: string | null;
  zabbixBaseUrl: string | null;
  macDinhDashboardId: string;
  zabbixDashboardUrl: string | null;
  phienBan: string | null;
  tenDashboard: string | null;
  capNhatLuc: string;
  chiSo: ChiSoZabbixTongQuan | null;
  danhSachNhom: string[];
  danhSachNhomChiTiet: ZabbixHostGroupStat[];
  danhSachHost: ZabbixHostItem[];
  danhSachSuCo: ZabbixSuCoItem[];
}

export interface CauHinhZabbixTrangThai {
  choPhepKetNoi: boolean;
  zabbixUrl: string | null;
  dashboardId: string;
  cheDoXacThuc: ZabbixAuthMode;
  tenDangNhap: string | null;
  daCoBiMat: boolean;
  nguonCauHinh: ZabbixNguonCauHinh;
  capNhatLuc: string | null;
}

export interface ZabbixHistoryPoint {
  thoiDiem: string;
  giaTri: number;
}

export interface ZabbixNetworkPoint {
  thoiDiem: string;
  vaoMbps: number | null;
  raMbps: number | null;
}

export interface ZabbixHostItemLatest {
  id: string;
  ten: string;
  khoa: string;
  giaTri: string;
  donVi: string;
  capNhatLuc: string | null;
}

export interface ZabbixHostDetailResponse {
  host: ZabbixHostItem;
  khoangThoiGian: ZabbixTimeRange;
  capNhatLuc: string;
  lichSuCpu: ZabbixHistoryPoint[];
  lichSuRam: ZabbixHistoryPoint[];
  lichSuPingMs: ZabbixHistoryPoint[];
  lichSuMang: ZabbixNetworkPoint[];
  suCo: ZabbixSuCoItem[];
  duLieuMoiNhat: ZabbixHostItemLatest[];
}

export interface ZabbixTestConnectionResponse {
  thanhCong: boolean;
  thongBao: string;
  phienBan: string | null;
  soHostDocDuoc: number | null;
  soSuCoDangMo: number | null;
  tenDashboard: string | null;
}

// ============================================================================
// QUAN LY DICH VU CNTT BENH VIEN (SHARED CONTRACTS)
// ============================================================================

export type GioiTinhNhanVien = 'Nam' | 'Nữ' | 'Khác';

export type NguonCauHinhSmtp = 'DATABASE' | 'ENV' | 'CHUA_CAU_HINH';

export interface DinhNghiaTruongDichVuDto {
  id: string;
  maTruong: string;
  nhan: string;
  loai: KieuTruongDichVuCntt;
  placeholder?: string;
  batBuoc?: boolean;
  tuyChon?: string[];
  hienThiTomTat?: boolean;
}

export interface DinhNghiaDichVuDto {
  id: string;
  maKhoa: string;
  maDichVu: string;
  tenDichVu: string;
  moTaQuanLy: string;
  nhanThongTinChinh: string;
  placeholderThongTinChinh: string;
  phamVi: PhamViDichVuCntt;
  macDinhCoThoiHan: boolean;
  macDinhHienThiNhanVien: boolean;
  dangSuDung: boolean;
  thuTu: number;
  truongThongTin: DinhNghiaTruongDichVuDto[];
  nguoiPhuTrachMacDinh: string | null;
  emailThongBaoMacDinh: string[];
  ngayTao: string;
  ngayCapNhat: string;
}

export interface TaoDanhMucDichVuDto {
  maKhoa?: string;
  maDichVu?: string;
  tenDichVu: string;
  moTaQuanLy?: string;
  nhanThongTinChinh?: string;
  placeholderThongTinChinh?: string;
  phamVi: PhamViDichVuCntt;
  macDinhCoThoiHan?: boolean;
  macDinhHienThiNhanVien?: boolean;
  thuTu?: number;
  truongThongTin?: DinhNghiaTruongDichVuDto[];
  nguoiPhuTrachMacDinh?: string | null;
  emailThongBaoMacDinh?: string[];
}

export interface CapNhatDanhMucDichVuDto extends Partial<TaoDanhMucDichVuDto> {
  dangSuDung?: boolean;
}

export interface DoiTrangThaiDanhMucDto {
  dangSuDung: boolean;
}

export interface LichSuGiaHanDichVuDto {
  id: string;
  ngayGiaHan: string;
  hanCu: string | null;
  hanMoi: string;
  nguoiThucHien: string;
  nguoiThucHienId: string | null;
  ghiChu: string | null;
  ngayTao: string;
}

export interface DichVuNhanVienDto {
  id: string;
  nhanVienId: string;
  danhMucDichVuId: string;
  loai: string;
  daCap: boolean;
  daKichHoat: boolean;
  thongTinQuanLy: string;
  chiTietPhu: string | null;
  ngayCap: string | null;
  ngayHetHan: string | null;
  tinhTrangThuHoi: TinhTrangThuHoiDv;
  ngayThuHoi: string | null;
  ghiChuThuHoi: string | null;
  nguoiPhuTrach: string | null;
  emailThongBao: string[];
  giaTriTruong: Record<string, string>;
  ghiChu: string | null;
  lichSuGiaHan: LichSuGiaHanDichVuDto[];
  ngayTao: string;
  ngayCapNhat: string;
}

export interface NhanVienDichVuDto {
  id: string;
  maNhanVien: string;
  hoTen: string;
  soCccd: string;
  ngaySinh: string | null;
  gioiTinh: GioiTinhNhanVien | null;
  khoaPhongId: string | null;
  khoaPhong: string;
  chucDanh: string;
  soDienThoai: string | null;
  emailCaNhan: string | null;
  trangThaiLamViec: TrangThaiLamViecNv;
  ngayNghiViec: string | null;
  lyDoNghiViec: string | null;
  daHoanTatThuHoi: boolean;
  ngayHoanTatThuHoi: string | null;
  nguoiXacNhanThuHoi: string | null;
  dichVu: Record<string, DichVuNhanVienDto>;
  ngayTao: string;
  ngayCapNhat: string;
}

export interface TaoNhanVienDichVuDto {
  maNhanVien?: string;
  hoTen: string;
  soCccd: string;
  ngaySinh?: string | null;
  gioiTinh?: GioiTinhNhanVien | null;
  khoaPhongId?: string | null;
  tenKhoaPhong: string;
  chucDanh?: string;
  soDienThoai?: string | null;
  emailCaNhan?: string | null;
}

export type CapNhatNhanVienDichVuDto = Partial<TaoNhanVienDichVuDto>;

export interface LuuDichVuNhanVienDto {
  daCap: boolean;
  daKichHoat: boolean;
  /** Khi bật, chỉ ghi nhận nhân viên đã có dịch vụ mà chưa cần nhập thông tin chi tiết hay các trường bắt buộc */
  chiDanhDauCo?: boolean;
  thongTinQuanLy?: string;
  chiTietPhu?: string | null;
  ngayCap?: string | null;
  ngayHetHan?: string | null;
  tinhTrangThuHoi?: TinhTrangThuHoiDv;
  ngayThuHoi?: string | null;
  ghiChuThuHoi?: string | null;
  nguoiPhuTrach?: string | null;
  emailThongBao?: string[];
  giaTriTruong?: Record<string, string>;
  ghiChu?: string | null;
  lyDoGiaHan?: string | null;
}

export interface GiaHanDichVuDto {
  soNam?: number;
  hanMoi?: string;
  ghiChu?: string | null;
}

export interface CapNhatThuHoiDichVuDto {
  tinhTrangThuHoi: TinhTrangThuHoiDv;
  ngayThuHoi?: string | null;
  ghiChuThuHoi?: string | null;
}

export interface DanhDauNghiViecDto {
  ngayNghiViec: string;
  lyDoNghiViec?: string | null;
}

export interface DichVuHeThongDto {
  id: string;
  dichVuId: string;
  danhMucDichVuId: string;
  khoaPhongId: string | null;
  donViSuDung: string;
  tenDoiTuong: string;
  thongTinQuanLy: string;
  chiTietPhu: string | null;
  daKichHoat: boolean;
  ngayBatDau: string | null;
  ngayHetHan: string | null;
  nguoiPhuTrach: string;
  emailThongBao: string[];
  giaTriTruong: Record<string, string>;
  lichSuGiaHan: LichSuGiaHanDichVuDto[];
  ghiChu: string | null;
  ngayTao: string;
  ngayCapNhat: string;
}

export interface TaoDichVuHeThongDto {
  danhMucDichVuId: string;
  khoaPhongId?: string | null;
  donViSuDung: string;
  tenDoiTuong: string;
  thongTinQuanLy: string;
  chiTietPhu?: string | null;
  daKichHoat?: boolean;
  ngayBatDau?: string | null;
  ngayHetHan?: string | null;
  nguoiPhuTrach?: string;
  emailThongBao?: string[];
  giaTriTruong?: Record<string, string>;
  ghiChu?: string | null;
}

export interface CapNhatDichVuHeThongDto extends Partial<TaoDichVuHeThongDto> {
  lyDoGiaHan?: string | null;
}

export interface MocCanhBaoHanDto {
  id: string;
  soNgayToiDa: number;
  nhan: string;
  tone: ToneCanhBaoHan;
  guiGmail: boolean;
  canhBaoHeThong?: boolean;
  mauEmailId?: MaMauEmailNhacHan | null;
}

export interface MauEmailNhacHanDto {
  id: MaMauEmailNhacHan;
  tenMau: string;
  moTaNgan: string;
  tieuDeMau: string;
  tieuDeHeader: string;
  loiMoDau: string;
  loiNhacHanhDong: string;
  chuKyChanTrang: string;
  hienThiLogo: boolean;
  hienThiBangChiTiet: boolean;
  hienThiThongTinQuanLy: boolean;
  hienThiNguoiPhuTrach: boolean;
}

export interface CauHinhNhacHanDto {
  batNhacGmailTuDong: boolean;
  emailNhanMacDinh: string[];
  gioGuiHangNgay: string;
  mocCanhBao: MocCanhBaoHanDto[];
  mauMacDinhId?: MaMauEmailNhacHan;
  guiTongHopHangNgay?: boolean;
  /** Tự động lấy tài khoản Gmail đã cấp của nhân viên làm người nhận nhắc hạn khi dịch vụ không cấu hình email riêng */
  guiToiGmailNhanVien?: boolean;
  danhSachMau?: MauEmailNhacHanDto[];
}

export interface TrangThaiSmtpDto {
  smtpHost: string;
  smtpPort: number;
  smtpSecure: boolean;
  smtpUser: string | null;
  fromName: string;
  daCoMatKhau: boolean;
  sanSangGui: boolean;
  nguonCauHinh: NguonCauHinhSmtp;
  capNhatLuc: string | null;
}

export interface CapNhatCauHinhNhacHanDto {
  batNhacGmailTuDong: boolean;
  emailNhanMacDinh: string[];
  gioGuiHangNgay: string;
  mocCanhBao: MocCanhBaoHanDto[];
  mauMacDinhId?: MaMauEmailNhacHan;
  guiTongHopHangNgay?: boolean;
  guiToiGmailNhanVien?: boolean;
  danhSachMau?: MauEmailNhacHanDto[];
  smtpHost?: string;
  smtpPort?: number;
  smtpSecure?: boolean;
  smtpUser?: string;
  fromName?: string;
  appPassword?: string;
}

export interface CapNhatSmtpDto {
  smtpHost: string;
  smtpPort: number;
  smtpSecure: boolean;
  smtpUser: string;
  fromName?: string;
  appPassword?: string;
}

export interface KiemTraSmtpDto {
  emailNhanThu: string;
  smtpHost?: string;
  smtpPort?: number;
  smtpSecure?: boolean;
  smtpUser?: string;
  fromName?: string;
  appPassword?: string;
  mauEmailId?: MaMauEmailNhacHan;
  mauTuyChinh?: Partial<Omit<MauEmailNhacHanDto, 'id'>>;
}

export interface XemTruocMauEmailDto {
  mauEmailId: MaMauEmailNhacHan;
  mauTuyChinh?: Partial<Omit<MauEmailNhacHanDto, 'id'>>;
  tenDonViGui?: string;
  soNgayConLaiMau?: number;
}

export interface KetQuaXemTruocMauEmailDto {
  mauEmailId: MaMauEmailNhacHan;
  subject: string;
  html: string;
  text: string;
}

export interface KetQuaKiemTraSmtpDto {
  thanhCong: boolean;
  thongDiep: string;
  maLoi?: string;
  messageId?: string | null;
  emailNhanThu: string;
  thoiGianGui: string;
}

export interface MucGuiNhacGmailDto {
  nguon: NguonNhacHanGmail;
  dichVuNhanVienId?: string;
  dichVuHeThongId?: string;
  emailNhanTuyChon?: string[];
}

export interface GuiNhacGmailDto {
  danhSach: MucGuiNhacGmailDto[];
}

export interface BanGhiGuiGmailDto {
  id: string;
  thoiGianGuiIso: string;
  nguon: NguonNhacHanGmail;
  dichVuNhanVienId: string | null;
  dichVuHeThongId: string | null;
  dichVuId: string | null;
  tenDichVu: string;
  doiTuong: string;
  mocId: string;
  mocNhan: string;
  soNgayConLai: number;
  ngayQuet: string;
  cheDoGui: CheDoGuiGmail;
  emailNhan: string[];
  tieuDe: string;
  trangThaiGui: TrangThaiGuiGmail;
  smtpMessageId: string | null;
  thongBaoLoi: string | null;
}

export interface KetQuaGuiNhacGmailDto {
  tongYeuCau: number;
  soThanhCong: number;
  soThatBai: number;
  soBoQua: number;
  chiTiet: BanGhiGuiGmailDto[];
}

export interface DichVuCnttTongHopDto {
  ngayMayChuIso: string;
  danhMucDichVu: DinhNghiaDichVuDto[];
  nhanVien: NhanVienDichVuDto[];
  dichVuHeThong: DichVuHeThongDto[];
  cauHinhNhacHan: CauHinhNhacHanDto;
  trangThaiSmtp: TrangThaiSmtpDto;
  lichSuGuiGmail: BanGhiGuiGmailDto[];
}

export type TrangThaiDongNhapDichVuHeThong = 'TAO_MOI' | 'CAP_NHAT' | 'LOI';

export interface DongKiemTraNhapDichVuHeThongDto {
  soDong: number;
  tenKhoaGoc: string;
  khoaPhongId: string | null;
  donViSuDung: string;
  daKhopKhoa: boolean;
  tenDoiTuong: string;
  thongTinQuanLy: string;
  goiBanQuyen: string | null;
  mayDangNhap: string | null;
  daKichHoat: boolean;
  ngayHetHan: string | null;
  ghiChu: string | null;
  trangThai: TrangThaiDongNhapDichVuHeThong;
  canhBao: string[];
  loi: string[];
  banGhiHienCoId: string | null;
}

export interface KetQuaKiemTraNhapDichVuHeThongDto {
  danhMucDichVuId: string;
  tenDichVu: string;
  tongDong: number;
  soTaoMoi: number;
  soCapNhat: number;
  soLoi: number;
  soChuaKhopKhoa: number;
  daBoQuaCotMatKhau: boolean;
  danhSachXemTruoc: DongKiemTraNhapDichVuHeThongDto[];
}

export interface KetQuaThucHienNhapDichVuHeThongDto {
  danhMucDichVuId: string;
  tenDichVu: string;
  daTaoMoi: number;
  daCapNhat: number;
  boQua: number;
  thatBai: number;
  daBoQuaCotMatKhau: boolean;
  chiTietLoi: Array<{ soDong: number; thongTinQuanLy: string; lyDo: string }>;
}

export type KieuBoCucBaoCaoKhoaPhong = 'GOP_THEO_MUC' | 'TACH_THEO_KHOA';

export interface MucNoiDungBaoCaoKhoaPhong {
  mayTinh?: boolean;
  taiKhoanNhanVien?: boolean;
  taiKhoanKhoaPhong?: boolean;
  taiSanKhac?: boolean;
}

export interface XuatBaoCaoKhoaPhongDto {
  /** Danh sách ID khoa/phòng cần xuất; bỏ trống để xuất toàn bộ khoa/phòng trong phạm vi tài khoản */
  khoaPhongIds?: string[];
  kieuBoCuc?: KieuBoCucBaoCaoKhoaPhong;
  noiDung?: MucNoiDungBaoCaoKhoaPhong;
}

export interface XemTruocBaoCaoKhoaPhongItemDto {
  khoaPhongId: string;
  maKhoaPhong: string;
  tenKhoaPhong: string;
  soMayTinh: number;
  soMayDangSuDung: number;
  soNhanVien: number;
  soTaiKhoanCaNhan: number;
  soTaiKhoanKhoaPhong: number;
  soTaiSanKhac: number;
}

export interface XemTruocBaoCaoKhoaPhongDto {
  ngayBaoCaoIso: string;
  tongKhoaPhong: number;
  tongMayTinh: number;
  tongNhanVien: number;
  tongTaiKhoanCaNhan: number;
  tongTaiKhoanKhoaPhong: number;
  tongTaiSanKhac: number;
  quyenXemMayTinh: boolean;
  quyenXemDichVu: boolean;
  quyenXemTaiSan: boolean;
  chiTietKhoaPhong: XemTruocBaoCaoKhoaPhongItemDto[];
}

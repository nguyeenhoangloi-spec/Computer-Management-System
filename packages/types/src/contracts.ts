import type {
  CheDoHienThiKhongCoQuyen,
  CheDoMatKhauKhoiTao,
  CheDoQuyenRieng,
  KetQuaNhatKy,
  LoaiMayTinh,
  LoaiOCung,
  MucDoQuanTrong,
  NhomThietBiCntt,
  PhamViDuLieu,
  TanSuatSuDung,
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
  theoNhom: Array<{ nhom: NhomThietBiCntt; soMuc: number; tongSoLuong: number }>;
}

export interface DanhSachThietBiCnttResponse {
  danhSach: ThietBiPhongCnttItem[];
  thongKe: ThongKeThietBiCntt;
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

import {
  MA_QUYEN,
  NHAN_HAN_KHONG_HOAT_DONG_PHIEN,
  NHAN_LOAI_MAY_TINH,
  NHAN_MUC_DO_QUAN_TRONG,
  NHAN_NHOM_QUYEN,
  NHAN_NHOM_THIET_BI_CNTT,
  NHAN_PHAM_VI_DU_LIEU,
  NHAN_TAN_SUAT_SU_DUNG,
  NHAN_TRANG_THAI_TAI_SAN,
  layThongTinQuyen,
  type HanKhongHoatDongPhienNgay,
  type LoaiMayTinh,
  type MucDoQuanTrong,
  type NhomThietBiCntt,
  type PhamViDuLieu,
  type TanSuatSuDung,
  type TrangThaiTaiSan,
} from '@qltsbv/types';
import { dinhDangNgay, dinhDangNgayGio, dinhDangSo } from './format';

/**
 * Nguồn chuẩn duy nhất cho thuật ngữ hiển thị tiếng Việt trên toàn giao diện QLTSBV.
 * Mọi màn hình, hộp thoại, bảng nhật ký và thanh điều hướng dùng chung từ đây
 * để giữ tên menu, thanh tiêu đề trên, H1 và tiêu đề tab trình duyệt đồng bộ tuyệt đối.
 */

export const TEN_HE_THONG = 'Quản lý Hạ tầng CNTT';
export const TEN_HE_THONG_NGAN = 'QLHT-IT';

export function taoTieuDeTab(tieuDeTrang?: string): string {
  void tieuDeTrang;
  return TEN_HE_THONG_NGAN;
}

export const NHOM_DIEU_HUONG = {
  CHUNG: 'Vận hành',
  THIET_BI: 'Tài sản',
  QUAN_TRI: 'Quản trị',
} as const;

export const TEN_TRANG = {
  TONG_QUAN: 'Tổng quan',
  GIAM_SAT: 'Giám sát',
  DICH_VU: 'Dịch vụ',
  TAI_SAN: 'Tổng hợp',
  MAY_TINH: 'Máy tính',
  MAY_TINH_NHAP_EXCEL: 'Nhập dữ liệu',
  MAY_TINH_CHI_TIET: 'Hồ sơ máy tính',
  THIET_BI_CNTT: 'Thiết bị CNTT',
  NHOM_TAI_SAN: 'Nhóm tài sản',
  VI_TRI: 'Vị trí',
  KHOA_PHONG: 'Khoa phòng',
  NGUOI_DUNG: 'Tài khoản',
  VAI_TRO: 'Vai trò',
  PHAN_QUYEN: 'Phân quyền',
  NHAT_KY: 'Nhật ký',
  NHAT_KY_DAY_DU: 'Nhật ký hoạt động',
  CAU_HINH: 'Cấu hình',
  CAU_HINH_DAY_DU: 'Cấu hình hệ thống',
  THONG_BAO: 'Thông báo',
  HO_SO: 'Hồ sơ cá nhân',
} as const;

/** Thứ tự nhóm quyền chuẩn hóa: các phân hệ đang vận hành theo đúng thanh điều hướng, sau đó đến phân hệ đang phát triển. */
export const THU_TU_NHOM_QUYEN: readonly string[] = [
  'tong_quan',
  'dich_vu_cntt',
  'tai_san',
  'may_tinh',
  'thiet_bi_cntt',
  'khoa_phong',
  'quan_tri',
  'van_hanh',
  'kiem_ke',
  'bao_cao',
];

/** Các quyền thuộc phân hệ đang phát triển (đồng bộ trên Bảng phân quyền, Quyền riêng và Quyền của tôi). */
export const QUYEN_DANG_PHAT_TRIEN = new Set<string>([
  MA_QUYEN.TAI_SAN_BAN_GIAO,
  MA_QUYEN.TAI_SAN_DIEU_CHUYEN,
  MA_QUYEN.TAI_SAN_THANH_LY,
  MA_QUYEN.BAO_TRI_QUAN_LY,
  MA_QUYEN.SUA_CHUA_PHAN_CONG,
  MA_QUYEN.KIEM_KE_QUAN_LY,
  MA_QUYEN.BAO_CAO_XUAT,
]);

/** Thứ tự hiển thị quyền trong từng nhóm: Xem -> Thêm -> Chỉnh sửa / Quản lý -> Xóa -> Nhập / Xuất -> Đang phát triển. */
const THU_TU_MA_QUYEN: readonly string[] = [
  MA_QUYEN.TONG_QUAN_XEM,
  MA_QUYEN.DICH_VU_CNTT_XEM,
  MA_QUYEN.DICH_VU_CNTT_QUAN_LY,
  MA_QUYEN.TAI_SAN_XEM,
  MA_QUYEN.TAI_SAN_THEM,
  MA_QUYEN.TAI_SAN_SUA,
  MA_QUYEN.TAI_SAN_LUU_TRU,
  MA_QUYEN.TAI_SAN_NHAP_DU_LIEU,
  MA_QUYEN.TAI_SAN_XUAT_DU_LIEU,
  MA_QUYEN.TAI_SAN_BAN_GIAO,
  MA_QUYEN.TAI_SAN_DIEU_CHUYEN,
  MA_QUYEN.TAI_SAN_THANH_LY,
  MA_QUYEN.MAY_TINH_XEM,
  MA_QUYEN.MAY_TINH_CAP_NHAT,
  MA_QUYEN.THIET_BI_CNTT_XEM,
  MA_QUYEN.THIET_BI_CNTT_QUAN_LY,
  MA_QUYEN.KHOA_PHONG_XEM,
  MA_QUYEN.KHOA_PHONG_QUAN_LY,
  MA_QUYEN.NGUOI_DUNG_QUAN_LY,
  MA_QUYEN.VAI_TRO_QUAN_LY,
  MA_QUYEN.NHAT_KY_XEM,
  MA_QUYEN.CAU_HINH_QUAN_LY,
  MA_QUYEN.BAO_TRI_QUAN_LY,
  MA_QUYEN.SUA_CHUA_PHAN_CONG,
  MA_QUYEN.KIEM_KE_QUAN_LY,
  MA_QUYEN.BAO_CAO_XUAT,
];

const CHI_SO_THU_TU_MA_QUYEN = new Map<string, number>(
  THU_TU_MA_QUYEN.map((ma, idx) => [ma, idx]),
);

export function soSanhThuTuQuyen(maA: string, maB: string): number {
  const ia = CHI_SO_THU_TU_MA_QUYEN.get(maA);
  const ib = CHI_SO_THU_TU_MA_QUYEN.get(maB);
  if (ia !== undefined && ib !== undefined) return ia - ib;
  if (ia !== undefined) return -1;
  if (ib !== undefined) return 1;
  return maA.localeCompare(maB, 'vi');
}

const NHAN_NHOM_QUYEN_HIEN_THI: Record<string, string> = {
  ...NHAN_NHOM_QUYEN,
  tong_quan: `${TEN_TRANG.TONG_QUAN} và ${TEN_TRANG.GIAM_SAT}`,
  dich_vu_cntt: TEN_TRANG.DICH_VU,
  tai_san: NHOM_DIEU_HUONG.THIET_BI,
  may_tinh: TEN_TRANG.MAY_TINH,
  thiet_bi_cntt: TEN_TRANG.THIET_BI_CNTT,
  khoa_phong: `${TEN_TRANG.KHOA_PHONG} và ${TEN_TRANG.VI_TRI}`,
  van_hanh: 'Bảo trì và Sửa chữa',
  kiem_ke: 'Kiểm kê',
  bao_cao: 'Báo cáo và Thống kê',
  quan_tri: NHOM_DIEU_HUONG.QUAN_TRI,
};

const TEN_QUYEN_HIEN_THI: Partial<Record<string, string>> = {
  [MA_QUYEN.TONG_QUAN_XEM]: 'Xem tổng quan và giám sát',
  [MA_QUYEN.DICH_VU_CNTT_XEM]: 'Xem danh sách dịch vụ và nhân viên',
  [MA_QUYEN.DICH_VU_CNTT_QUAN_LY]: 'Quản lý dịch vụ, gia hạn và thu hồi',
  [MA_QUYEN.TAI_SAN_XEM]: 'Xem danh sách tài sản và nhóm tài sản',
  [MA_QUYEN.TAI_SAN_THEM]: 'Thêm tài sản và nhóm tài sản',
  [MA_QUYEN.TAI_SAN_SUA]: 'Chỉnh sửa thông tin tài sản',
  [MA_QUYEN.TAI_SAN_LUU_TRU]: 'Xóa và lưu trữ tài sản',
  [MA_QUYEN.TAI_SAN_NHAP_DU_LIEU]: 'Nhập dữ liệu từ Excel / CSV',
  [MA_QUYEN.TAI_SAN_XUAT_DU_LIEU]: 'Xuất dữ liệu Excel / CSV và in tem QR',
  [MA_QUYEN.TAI_SAN_BAN_GIAO]: 'Lập phiếu bàn giao tài sản',
  [MA_QUYEN.TAI_SAN_DIEU_CHUYEN]: 'Điều chuyển tài sản giữa khoa phòng',
  [MA_QUYEN.TAI_SAN_THANH_LY]: 'Đề xuất và thanh lý tài sản',
  [MA_QUYEN.MAY_TINH_XEM]: 'Xem danh sách và hồ sơ máy tính',
  [MA_QUYEN.MAY_TINH_CAP_NHAT]: 'Chỉnh sửa máy tính và sơ đồ bố trí',
  [MA_QUYEN.THIET_BI_CNTT_XEM]: 'Xem danh sách thiết bị CNTT',
  [MA_QUYEN.THIET_BI_CNTT_QUAN_LY]: 'Quản lý và xuất phiếu thiết bị CNTT',
  [MA_QUYEN.KHOA_PHONG_XEM]: 'Xem khoa phòng và vị trí',
  [MA_QUYEN.KHOA_PHONG_QUAN_LY]: 'Quản lý khoa phòng và vị trí',
  [MA_QUYEN.BAO_TRI_QUAN_LY]: 'Quản lý bảo trì định kỳ',
  [MA_QUYEN.SUA_CHUA_PHAN_CONG]: 'Phân công xử lý sửa chữa',
  [MA_QUYEN.KIEM_KE_QUAN_LY]: 'Quản lý đợt kiểm kê',
  [MA_QUYEN.BAO_CAO_XUAT]: 'Xuất báo cáo thống kê',
  [MA_QUYEN.NGUOI_DUNG_QUAN_LY]: 'Quản lý tài khoản',
  [MA_QUYEN.VAI_TRO_QUAN_LY]: 'Quản lý vai trò và phân quyền',
  [MA_QUYEN.NHAT_KY_XEM]: 'Xem nhật ký hoạt động',
  [MA_QUYEN.CAU_HINH_QUAN_LY]: 'Quản lý cấu hình hệ thống',
};

const MO_TA_QUYEN_HIEN_THI: Partial<Record<string, string>> = {
  [MA_QUYEN.TONG_QUAN_XEM]:
    'Xem màn hình Tổng quan (mô hình 3D, sơ đồ tầng, thống kê) và theo dõi Giám sát hệ thống.',
  [MA_QUYEN.TAI_SAN_LUU_TRU]:
    'Xóa và chuyển vào lưu trữ máy tính hoặc tài sản đơn lẻ và hàng loạt.',
  [MA_QUYEN.TAI_SAN_NHAP_DU_LIEU]:
    'Tải tệp mẫu, kiểm tra và nhập hàng loạt máy tính từ tệp Excel (.xlsx) hoặc CSV (.csv).',
  [MA_QUYEN.TAI_SAN_XUAT_DU_LIEU]:
    'Xuất danh sách máy tính ra tệp Excel / CSV và in tem mã QR tài sản.',
  [MA_QUYEN.MAY_TINH_CAP_NHAT]:
    'Chỉnh sửa hồ sơ máy tính, cập nhật hàng loạt trạng thái hoặc khoa phòng và bố trí vị trí trên sơ đồ.',
  [MA_QUYEN.THIET_BI_CNTT_XEM]: 'Xem danh sách thiết bị hạ tầng và vật tư CNTT.',
  [MA_QUYEN.THIET_BI_CNTT_QUAN_LY]:
    'Thêm, chỉnh sửa, xóa, nhập tệp và xuất phiếu thiết bị CNTT.',
  [MA_QUYEN.DICH_VU_CNTT_XEM]:
    'Tra cứu danh mục dịch vụ, hợp đồng, hồ sơ nhân viên, thời hạn và lịch sử nhắc hạn Gmail.',
  [MA_QUYEN.DICH_VU_CNTT_QUAN_LY]:
    'Quản lý danh mục dịch vụ, hợp đồng, hồ sơ nhân viên, cấp phát, gia hạn, thu hồi nghỉ việc và gửi nhắc hạn.',
  [MA_QUYEN.KHOA_PHONG_XEM]:
    'Xem danh sách khoa phòng, sơ đồ tầng, mô hình 3D và danh sách vị trí.',
  [MA_QUYEN.KHOA_PHONG_QUAN_LY]:
    'Thêm, xóa khoa phòng và tạo mới phòng làm việc hoặc vị trí đặt thiết bị.',
  [MA_QUYEN.NGUOI_DUNG_QUAN_LY]:
    'Tạo tài khoản, cấp mật khẩu mặc định, gán vai trò, phạm vi dữ liệu và khóa hoặc mở tài khoản.',
  [MA_QUYEN.VAI_TRO_QUAN_LY]:
    'Tạo, xóa vai trò, điều chỉnh bảng phân quyền và cấp hoặc thu hồi quyền riêng từng tài khoản.',
  [MA_QUYEN.NHAT_KY_XEM]:
    'Tra cứu nhật ký hoạt động, thay đổi phân quyền và các truy cập bị từ chối.',
  [MA_QUYEN.CAU_HINH_QUAN_LY]:
    'Thiết lập cấu hình hệ thống, mật khẩu mặc định, kết nối Zabbix và cấu hình gửi thư nhắc hạn.',
};

export function layNhanNhomQuyen(nhomQuyen?: string | null): string {
  if (!nhomQuyen) return '—';
  return NHAN_NHOM_QUYEN_HIEN_THI[nhomQuyen] ?? nhomQuyen;
}

export function chuanHoaTenQuyen(tenQuyen?: string | null, maQuyen?: string | null): string {
  if (maQuyen && TEN_QUYEN_HIEN_THI[maQuyen]) {
    return TEN_QUYEN_HIEN_THI[maQuyen]!;
  }
  return tenQuyen?.trim() || maQuyen || '—';
}

export function layThongTinQuyenHienThi(maQuyen: string) {
  const info = layThongTinQuyen(maQuyen);
  return {
    ...info,
    tenQuyen: chuanHoaTenQuyen(info.tenQuyen, info.maQuyen),
    tenNhomQuyen: layNhanNhomQuyen(info.nhomQuyen),
    moTa: MO_TA_QUYEN_HIEN_THI[info.maQuyen] ?? info.moTa,
    dangPhatTrien: QUYEN_DANG_PHAT_TRIEN.has(info.maQuyen),
  };
}

export const NHAN_TAN_SUAT_SU_DUNG_HIEN_THI: Record<TanSuatSuDung, string> = {
  ...NHAN_TAN_SUAT_SU_DUNG,
  IT_SU_DUNG: 'Ít sử dụng',
};

export const NHAN_LOAI_MAY_TINH_HIEN_THI: Record<LoaiMayTinh, string> = {
  ...NHAN_LOAI_MAY_TINH,
  MAY_BAN: 'Máy để bàn',
  MAY_TRAM: 'Máy trạm',
};

export const NHAN_PHAM_VI_DU_LIEU_HIEN_THI: Record<PhamViDuLieu, string> = {
  ...NHAN_PHAM_VI_DU_LIEU,
  THEO_CO_SO: 'Theo cơ sở',
  THEO_KHOA_PHONG: 'Theo khoa phòng',
};

export function layNhanTanSuatSuDung(giaTri?: TanSuatSuDung | null): string {
  if (!giaTri) return 'Chưa cập nhật';
  return NHAN_TAN_SUAT_SU_DUNG_HIEN_THI[giaTri] ?? giaTri;
}

export const NHAN_HANH_DONG_NHAT_KY: Record<string, string> = {
  DANG_NHAP_THANH_CONG: 'Đăng nhập thành công',
  DANG_NHAP_THAT_BAI: 'Đăng nhập thất bại',
  DANG_XUAT: 'Đăng xuất',
  DOI_MAT_KHAU: 'Đổi mật khẩu',
  DAT_LAI_MAT_KHAU: 'Đặt lại mật khẩu',
  BAT_MFA_TOTP: 'Bật xác thực 2 lớp',
  TAT_MFA_TOTP: 'Tắt xác thực 2 lớp',
  XAC_THUC_MFA_THAT_BAI: 'Xác thực 2 lớp thất bại',
  KHOA_TAI_KHOAN_TU_DONG: 'Tạm khóa tài khoản tự động',
  THU_HOI_PHIEN_TU_XA: 'Thu hồi phiên đăng nhập từ xa',
  THU_HOI_PHIEN_NGUOI_DUNG: 'Thu hồi phiên đăng nhập tài khoản',
  CAP_NHAT_HO_SO_CA_NHAN: 'Cập nhật hồ sơ cá nhân',
  CAP_NHAT_HAN_KHONG_HOAT_DONG_PHIEN: 'Cập nhật hạn tự đăng xuất khi không hoạt động',
  CANH_BAO_TAI_SU_DUNG_TOKEN: 'Cảnh báo tái sử dụng phiên đăng nhập',
  THEM_TAI_KHOAN_SONG_SONG: 'Thêm tài khoản dùng song song',
  CHUYEN_TAI_KHOAN: 'Chuyển đổi tài khoản đang dùng',
  GO_TAI_KHOAN_SONG_SONG: 'Gỡ tài khoản song song khỏi trình duyệt',
  CHUYEN_TAI_KHOAN_SAU_DANG_XUAT: 'Tự động chuyển sang tài khoản còn lại sau đăng xuất',
  TU_CHOI_TRUY_CAP: 'Từ chối truy cập',
  TAO_TAI_KHOAN: 'Tạo tài khoản',
  CAP_NHAT: 'Cập nhật dữ liệu',
  CAP_NHAT_QUYEN_RIENG_TAI_KHOAN: 'Cập nhật quyền riêng tài khoản',
  TAO_VAI_TRO: 'Tạo vai trò',
  XOA_VAI_TRO: 'Xóa vai trò',
  THAY_DOI_MA_TRAN_QUYEN: 'Cập nhật bảng phân quyền',
  CAP_NHAT_CAU_HINH: 'Cập nhật cấu hình hệ thống',
  CAP_NHAT_CAU_HINH_ZABBIX: 'Cập nhật cấu hình giám sát Zabbix',
  BAT_KET_NOI_ZABBIX: 'Bật kết nối giám sát Zabbix',
  TAM_DUNG_KET_NOI_ZABBIX: 'Tạm dừng kết nối giám sát Zabbix',
  TAO_KHOA_PHONG: 'Thêm khoa phòng',
  XOA_KHOA_PHONG: 'Xóa khoa phòng',
  TAO_PHONG_LAM_VIEC: 'Thêm phòng làm việc',
  TAO_NHOM_TAI_SAN: 'Thêm nhóm tài sản',
  CHUYEN_TRANG_THAI_TAI_SAN: 'Cập nhật trạng thái tài sản',
  LUU_TRU_TAI_SAN: 'Lưu trữ tài sản',
  TAO_MAY_TINH: 'Thêm máy tính',
  CAP_NHAT_MAY_TINH: 'Cập nhật máy tính',
  CAP_NHAT_HANG_LOAT_MAY_TINH: 'Cập nhật hàng loạt máy tính',
  XOA_MEM_MAY_TINH: 'Xóa máy tính (lưu trữ)',
  XOA_HANG_LOAT_MAY_TINH: 'Xóa hàng loạt máy tính (lưu trữ)',
  IMPORT_EXCEL_MAY_TINH: 'Nhập danh sách máy tính từ Excel / CSV',
  EXPORT_DU_LIEU_MAY_TINH: 'Xuất danh sách máy tính',
  CAP_NHAT_BO_TRI_SO_DO: 'Cập nhật bố trí trên sơ đồ',
  GO_MAY_KHOI_SO_DO: 'Gỡ máy tính khỏi sơ đồ',
  DAT_LAI_BO_TRI_SO_DO: 'Khôi phục bố trí sơ đồ mặc định',
  TAO_THIET_BI_CNTT: 'Thêm thiết bị CNTT',
  CAP_NHAT_THIET_BI_CNTT: 'Cập nhật thiết bị CNTT',
  XOA_THIET_BI_CNTT: 'Xóa thiết bị CNTT',
  NHAP_FILE_THIET_BI_CNTT: 'Nhập danh sách thiết bị CNTT từ tệp',
  XUAT_PHIEU_THIET_BI_CNTT: 'Xuất phiếu thiết bị CNTT',
  CHO_MUON_THIET_BI_CNTT: 'Lập phiếu cho mượn thiết bị CNTT',
  CAP_NHAT_MUON_THIET_BI_CNTT: 'Cập nhật phiếu cho mượn thiết bị CNTT',
  TRA_THIET_BI_CNTT: 'Xác nhận trả thiết bị CNTT',
  XOA_PHIEU_MUON_THIET_BI_CNTT: 'Xóa phiếu cho mượn thiết bị CNTT',
  TAO_DANH_MUC_DICH_VU: 'Thêm danh mục dịch vụ CNTT',
  CAP_NHAT_DANH_MUC_DICH_VU: 'Cập nhật danh mục dịch vụ CNTT',
  BAT_DANH_MUC_DICH_VU: 'Bật sử dụng danh mục dịch vụ CNTT',
  TAM_NGUNG_DANH_MUC_DICH_VU: 'Tạm ngưng danh mục dịch vụ CNTT',
  DOI_TRANG_THAI_DANH_MUC_DICH_VU: 'Thay đổi trạng thái danh mục dịch vụ CNTT',
  XOA_DANH_MUC_DICH_VU: 'Xóa danh mục dịch vụ CNTT',
  TAO_HOP_DONG_DICH_VU: 'Thêm hợp đồng dịch vụ CNTT',
  CAP_NHAT_HOP_DONG_DICH_VU: 'Cập nhật hợp đồng dịch vụ CNTT',
  XOA_HOP_DONG_DICH_VU: 'Xóa hợp đồng dịch vụ CNTT',
  TAO_NHAN_VIEN_DICH_VU: 'Thêm hồ sơ nhân viên sử dụng dịch vụ',
  CAP_NHAT_NHAN_VIEN_DICH_VU: 'Cập nhật hồ sơ nhân viên sử dụng dịch vụ',
  XOA_NHAN_VIEN_DICH_VU: 'Xóa hồ sơ nhân viên sử dụng dịch vụ',
  CAP_NHAT_DICH_VU_NHAN_VIEN: 'Cập nhật dịch vụ cấp cho nhân viên',
  GIA_HAN_DICH_VU_NHAN_VIEN: 'Gia hạn dịch vụ nhân viên',
  KICH_HOAT_DICH_VU_NHAN_VIEN: 'Kích hoạt dịch vụ nhân viên',
  TAM_NGUNG_DICH_VU_NHAN_VIEN: 'Tạm ngưng dịch vụ nhân viên',
  CAP_NHAT_THU_HOI_DICH_VU: 'Cập nhật tình trạng thu hồi dịch vụ',
  DANH_DAU_NGHI_VIEC: 'Đánh dấu nhân viên nghỉ việc',
  THU_HOI_TAT_CA_DICH_VU: 'Thu hồi toàn bộ dịch vụ nhân viên nghỉ việc',
  HOAN_TAT_THU_HOI_DICH_VU: 'Xác nhận hoàn tất thu hồi dịch vụ',
  KHOI_PHUC_LAM_VIEC: 'Khôi phục trạng thái đang làm việc',
  TAO_DICH_VU_HE_THONG: 'Thêm dịch vụ hệ thống / đơn vị',
  CAP_NHAT_DICH_VU_HE_THONG: 'Cập nhật dịch vụ hệ thống / đơn vị',
  XOA_DICH_VU_HE_THONG: 'Xóa dịch vụ hệ thống / đơn vị',
  GIA_HAN_DICH_VU_HE_THONG: 'Gia hạn dịch vụ hệ thống / đơn vị',
  NHAP_EXCEL_DICH_VU_HE_THONG: 'Nhập danh sách dịch vụ khoa phòng từ Excel / CSV',
  XUAT_EXCEL_DICH_VU_HE_THONG: 'Xuất danh sách dịch vụ khoa phòng ra Excel',
  XUAT_BAO_CAO_TONG_HOP_KHOA_PHONG: 'Xuất báo cáo tổng hợp khoa phòng',
  CAP_NHAT_CAU_HINH_NHAC_HAN: 'Cập nhật lịch nhắc gia hạn dịch vụ CNTT',
  CAP_NHAT_CAU_HINH_SMTP: 'Cập nhật cấu hình Gmail SMTP nhắc hạn',
  KIEM_TRA_SMTP_DICH_VU_CNTT: 'Kiểm tra gửi thư Gmail SMTP nhắc hạn',
  GUI_NHAC_GMAIL_DICH_VU_CNTT: 'Gửi email nhắc gia hạn dịch vụ CNTT',
  QUET_NHAC_HAN_TU_DONG: 'Quét và gửi email nhắc hạn tự động',
  SEED_DU_LIEU_THUC_TE_9_TANG: 'Khởi tạo dữ liệu hệ thống',
  KHONG_XAC_DINH: 'Thao tác khác',
};

export function layNhanHanhDongNhatKy(ma?: string | null): string {
  if (!ma) return '—';
  const found = NHAN_HANH_DONG_NHAT_KY[ma];
  if (found) return found;
  if (/^[A-Z0-9_]+$/.test(ma)) {
    const clean = ma.toLowerCase().replace(/_/g, ' ');
    return clean.charAt(0).toUpperCase() + clean.slice(1);
  }
  return ma;
}

export const NHAN_DOI_TUONG_NHAT_KY: Record<string, string> = {
  MAY_TINH: 'Máy tính',
  TAI_SAN: 'Tài sản',
  NHOM_TAI_SAN: 'Nhóm tài sản',
  THIET_BI_PHONG_CNTT: 'Thiết bị CNTT',
  PHIEU_MUON_THIET_BI_CNTT: 'Phiếu cho mượn thiết bị CNTT',
  KHOA_PHONG: 'Khoa phòng',
  PHONG_LAM_VIEC: 'Phòng làm việc',
  BO_TRI_SO_DO: 'Sơ đồ bố trí',
  NGUOI_DUNG: 'Tài khoản',
  VAI_TRO: 'Vai trò',
  PHAN_QUYEN: 'Phân quyền',
  PHIEN_DANG_NHAP: 'Phiên đăng nhập',
  XAC_THUC: 'Xác thực',
  CAU_HINH_HE_THONG: 'Cấu hình hệ thống',
  CAU_HINH_ZABBIX: 'Cấu hình Zabbix',
  DANH_MUC_DICH_VU_CNTT: 'Danh mục dịch vụ CNTT',
  HOP_DONG_DICH_VU_CNTT: 'Hợp đồng dịch vụ CNTT',
  NHAN_VIEN_BENH_VIEN: 'Nhân viên bệnh viện',
  DICH_VU_NHAN_VIEN: 'Dịch vụ nhân viên',
  DICH_VU_HE_THONG_CNTT: 'Dịch vụ hệ thống CNTT',
  CAU_HINH_DICH_VU_CNTT: 'Cấu hình nhắc hạn dịch vụ CNTT',
  CAU_HINH_SMTP_DICH_VU_CNTT: 'Cấu hình SMTP nhắc hạn',
  NHAT_KY_NHAC_HAN_GMAIL: 'Nhật ký gửi Gmail nhắc hạn',
  BAO_CAO_KHOA_PHONG: 'Báo cáo khoa phòng',
  HE_THONG: 'Hệ thống',
};

export function layNhanDoiTuongNhatKy(ma?: string | null): string {
  if (!ma) return '—';
  return NHAN_DOI_TUONG_NHAT_KY[ma] ?? ma;
}

export const TEN_VAI_TRO_QUAN_TRI_HE_THONG = 'Quản trị hệ thống';
export const TEN_TAI_KHOAN_QUAN_TRI_HE_THONG = 'Quản trị viên hệ thống';

export function chuanHoaTenVaiTro(tenVaiTro?: string | null, maVaiTro?: string | null): string {
  const clean = tenVaiTro?.trim() ?? '';
  if (maVaiTro === 'root' || /quản trị tối cao/i.test(clean)) {
    return TEN_VAI_TRO_QUAN_TRI_HE_THONG;
  }
  return clean || 'Chưa gán vai trò';
}

export function chuanHoaTenNguoiDung(hoTen?: string | null): string {
  const clean = hoTen?.trim() ?? '';
  if (!clean) return '';
  if (/quản trị tối cao/i.test(clean)) {
    return TEN_TAI_KHOAN_QUAN_TRI_HE_THONG;
  }
  return clean;
}

export function chuanHoaChucDanh(chucDanh?: string | null): string {
  const clean = chucDanh?.trim() ?? '';
  if (!clean) return '';
  if (/quản trị tối cao/i.test(clean)) {
    return TEN_TAI_KHOAN_QUAN_TRI_HE_THONG;
  }
  return clean;
}

export interface TrangThaiBaoHanhInfo {
  nhan: string;
  ngayText: string;
  tone: 'danger' | 'warning' | 'success' | 'neutral';
}

/**
 * Tính trạng thái bảo hành rõ ràng (Còn bảo hành / Sắp hết hạn / Đã hết hạn)
 * từ mốc ngày ISO để tránh hiển thị ngày đơn lẻ gây mơ hồ cho người dùng.
 */
export function tinhTrangThaiBaoHanh(
  hanBaoHanh?: string | Date | null,
  nguongSapHetNgay = 60,
): TrangThaiBaoHanhInfo | null {
  if (!hanBaoHanh) return null;
  const date = hanBaoHanh instanceof Date ? hanBaoHanh : new Date(hanBaoHanh);
  if (Number.isNaN(date.getTime()) || date.getTime() <= 0) return null;

  const ngayText = dinhDangNgay(date);
  const now = new Date();
  const homNay = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const ngayHet = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  const conLaiNgay = Math.round((ngayHet - homNay) / 86_400_000);

  if (conLaiNgay < 0) {
    return { nhan: 'Đã hết hạn', ngayText, tone: 'danger' };
  }
  if (conLaiNgay <= nguongSapHetNgay) {
    return { nhan: 'Sắp hết hạn', ngayText, tone: 'warning' };
  }
  return { nhan: 'Còn bảo hành', ngayText, tone: 'success' };
}

/**
 * Làm sạch JSON nhật ký hiển thị cho người dùng (thay thế chuỗi sentinel nội bộ).
 */
export function dinhDangDuLieuNhatKyJson(duLieu: unknown): string | null {
  if (duLieu === null || duLieu === undefined) return null;
  const raw = JSON.stringify(
    duLieu,
    (_key, value) => (value === '[AN_BI_MAT]' ? 'Đã ẩn để bảo mật' : value),
    2,
  );
  return raw === 'null' || raw === '{}' ? null : raw;
}

export interface DongChiTietNhatKy {
  khoa: string;
  nhan: string;
  giaTri: string;
  laMa?: boolean;
}

const NHAN_TRUONG_NHAT_KY: Record<string, string> = {
  // Xác thực & phiên đăng nhập
  ghiNho: 'Duy trì đăng nhập',
  soLanSai: 'Số lần nhập sai liên tiếp',
  daKhoa: 'Khóa tài khoản',
  thuHoiPhienKhac: 'Phạm vi thu hồi',
  phienThucHien: 'Mã phiên thực hiện',
  thuHoiTatCaPhien: 'Thu hồi toàn bộ phiên đang mở',
  soPhienDaThuHoi: 'Số phiên đã thu hồi',
  soPhienCuDaThuHoi: 'Số phiên cũ đã thu hồi',
  hanKhongHoatDongPhienNgay: 'Tự đăng xuất khi không hoạt động',
  taiKhoanMoiId: 'Mã tài khoản thêm mới',
  taiKhoanMoi: 'Tài khoản thêm mới',
  tongTaiKhoanTrongTrinhDuyet: 'Số tài khoản đang giữ trên trình duyệt',
  tuTaiKhoan: 'Từ tài khoản',
  sangTaiKhoan: 'Chuyển sang tài khoản',
  taiKhoanDaGoId: 'Mã tài khoản đã gỡ',
  taiKhoanDaGo: 'Tài khoản đã gỡ',
  coAnhDaiDien: 'Ảnh đại diện',
  loaiTuChoi: 'Nguyên nhân từ chối',
  duongDanApi: 'Đường dẫn yêu cầu',
  phuongThuc: 'Thao tác HTTP',
  quyenThieu: 'Quyền còn thiếu',

  // Cấu hình & Giám sát Zabbix
  khoa: 'Tham số cấu hình',
  giaTri: 'Giá trị thiết lập',
  choPhepKetNoi: 'Kết nối giám sát Zabbix',
  zabbixUrl: 'Địa chỉ máy chủ Zabbix',
  dashboardId: 'Mã bảng giám sát',
  cheDoXacThuc: 'Phương thức xác thực',
  daDoiBiMat: 'Khóa xác thực Zabbix',
  biMat: 'Khóa bảo mật',

  // Tài khoản, vai trò & phân quyền
  tenDangNhap: 'Tên đăng nhập',
  hoTen: 'Họ và tên',
  email: 'Địa chỉ email',
  soDienThoai: 'Số điện thoại',
  chucDanh: 'Chức danh',
  phamViDuLieu: 'Phạm vi dữ liệu',
  cheDoMatKhau: 'Chế độ cấp mật khẩu',
  buocDoiMatKhau: 'Bắt buộc đổi mật khẩu lần đầu',
  dangHoatDong: 'Trạng thái tài khoản',
  vaiTro: 'Vai trò',
  vaiTroIds: 'Vai trò được gán',
  maVaiTro: 'Mã vai trò',
  tenVaiTro: 'Tên vai trò',
  quyenIds: 'Quyền được cấp',
  maQuyen: 'Quyền áp dụng',
  cheDo: 'Chế độ áp dụng',
  quyenRieng: 'Quyền riêng ngoại lệ',
  khoaPhongIds: 'Khoa phòng phân công',
  coSoIds: 'Cơ sở phân công',
  soKhoaPhong: 'Số khoa phòng phân công',
  soCoSo: 'Số cơ sở phân công',

  // Tài sản, máy tính, sơ đồ & kiểm kê CNTT
  maTaiSan: 'Mã tài sản',
  tenTaiSan: 'Tên tài sản',
  maNhom: 'Mã nhóm tài sản',
  tenNhom: 'Tên nhóm tài sản',
  laMayTinh: 'Thuộc nhóm máy tính',
  maMayTinh: 'Mã máy tính',
  tenMay: 'Tên máy tính',
  hostname: 'Tên máy trên mạng',
  serialNumber: 'Số sê-ri (Serial)',
  loaiMay: 'Loại máy tính',
  trangThai: 'Trạng thái',
  mucDoQuanTrong: 'Mức độ quan trọng',
  tanSuatSuDung: 'Tần suất sử dụng',
  cpu: 'Bộ vi xử lý (CPU)',
  ramGb: 'Dung lượng RAM',
  tongDungLuongLuuTruGb: 'Tổng dung lượng lưu trữ',
  heDieuHanh: 'Hệ điều hành',
  phienBanOs: 'Phiên bản hệ điều hành',
  ipChinh: 'Địa chỉ IP chính',
  macChinh: 'Địa chỉ MAC chính',
  nguoiSuDung: 'Người sử dụng',
  phienBan: 'Lần cập nhật hồ sơ',
  ngayLuuTru: 'Thời điểm lưu trữ',
  lyDo: 'Lý do',
  lyDoThayDoi: 'Lý do thay đổi',
  moTa: 'Mô tả',
  ghiChu: 'Ghi chú',
  soLuong: 'Số lượng bản ghi',
  soBanGhi: 'Số lượng bản ghi',
  soLuongCapNhat: 'Số lượng đã cập nhật',
  soLuongDaXoa: 'Số lượng chuyển lưu trữ',
  soBanGhiDatLai: 'Số vị trí đặt lại',
  tenFile: 'Tên tệp',
  fileName: 'Tên tệp xuất',
  filename: 'Tên tệp xuất',
  kieuBoCuc: 'Kiểu bố cục trang tính',
  noiDung: 'Nội dung báo cáo',
  mayTinh: 'Máy tính & Hệ điều hành',
  taiKhoanNhanVien: 'Tài khoản nhân viên',
  taiKhoanKhoaPhong: 'Tài khoản dùng chung khoa',
  taiSanKhac: 'Tài sản khác',
  tongMayTinh: 'Tổng số máy tính',
  tongNhanVien: 'Tổng số nhân sự',
  tongTaiKhoanKhoa: 'Tổng tài khoản dùng chung',
  dinhDang: 'Định dạng tệp',
  ghiDeTrungLap: 'Ghi đè bản ghi trùng mã',
  ghiDeTrungTen: 'Ghi đè thiết bị trùng tên',
  tongDong: 'Tổng số dòng đọc',
  soDong: 'Số dòng dữ liệu',
  daTaoMoi: 'Số dòng thêm mới',
  daCapNhatGhiDe: 'Số dòng cập nhật ghi đè',
  daCapNhat: 'Số dòng cập nhật',
  boQua: 'Số dòng bỏ qua',
  thatBai: 'Số dòng lỗi',
  soLoi: 'Số dòng lỗi',
  daBoQuaCotMatKhau: 'Bỏ qua cột mật khẩu',
  maKhoaPhong: 'Mã khoa phòng',
  tenKhoaPhong: 'Khoa phòng',
  truongKhoa: 'Trưởng khoa / Phụ trách',
  khoaPhongId: 'Mã khoa phòng',
  khoaPhongKey: 'Khu vực trên sơ đồ',
  maPhong: 'Mã phòng',
  tenPhong: 'Phòng làm việc',
  phongLamViecId: 'Mã phòng làm việc',
  viTriId: 'Mã vị trí',
  toaDoX: 'Tọa độ ngang (X)',
  toaDoY: 'Tọa độ dọc (Y)',
  huongQuay: 'Góc xoay trên sơ đồ',
  kieuBan: 'Kiểu bàn trên sơ đồ',
  anKhoiSoDo: 'Ẩn khỏi sơ đồ',
  thuTu: 'Số thứ tự',
  tenThietBi: 'Tên thiết bị',
  nhomThietBi: 'Nhóm thiết bị',
  donViTinh: 'Đơn vị tính',
  soLuongBanGiao: 'Số lượng bàn giao',
  soLuongThucTe: 'Số lượng thực tế',
  soLuongHong: 'Số lượng hỏng',
  thang: 'Tháng kiểm kê',
  nam: 'Năm kiểm kê',

  // Dịch vụ CNTT & Nhắc hạn Gmail
  maKhoa: 'Mã khóa dịch vụ',
  maDichVu: 'Mã dịch vụ',
  tenDichVu: 'Tên dịch vụ',
  danhMucDichVuId: 'Mã danh mục dịch vụ',
  phamVi: 'Phạm vi áp dụng',
  dangSuDung: 'Trạng thái sử dụng',
  maHopDong: 'Mã hợp đồng',
  tenHopDong: 'Tên hợp đồng',
  nhaCungCap: 'Nhà cung cấp',
  maNhanVien: 'Mã nhân viên',
  soDichVuLienQuan: 'Số dịch vụ liên quan',
  daCap: 'Đã cấp phát',
  daKichHoat: 'Trạng thái kích hoạt',
  ngayBatDau: 'Ngày bắt đầu',
  ngayHetHan: 'Ngày hết hạn',
  hanCu: 'Thời hạn cũ',
  hanMoi: 'Thời hạn mới',
  tinhTrangThuHoi: 'Tình trạng thu hồi',
  trangThaiLamViec: 'Trạng thái làm việc',
  ngayNghiViec: 'Ngày nghỉ việc',
  lyDoNghiViec: 'Lý do nghỉ việc',
  soDichVuDaThuHoi: 'Số dịch vụ đã thu hồi',
  daHoanTatThuHoi: 'Xác nhận thu hồi đủ',
  nguoiXacNhanThuHoi: 'Người xác nhận thu hồi',
  tenDoiTuong: 'Đối tượng sử dụng',
  donViSuDung: 'Đơn vị sử dụng',
  thongTinQuanLy: 'Thông tin quản lý',
  nguoiPhuTrach: 'Người phụ trách',
  batNhacGmailTuDong: 'Tự động gửi Gmail nhắc hạn',
  gioGuiHangNgay: 'Giờ quét hằng ngày',
  emailNhanMacDinh: 'Email nhận mặc định',
  soMocCanhBao: 'Số mốc cảnh báo',
  mocCanhBao: 'Các mốc cảnh báo',
  mauMacDinhId: 'Mẫu email mặc định',
  guiTongHopHangNgay: 'Gộp 1 thư tổng hợp mỗi ngày',
  chiDanhDauCo: 'Đánh dấu nhanh đã có',
  smtpHost: 'Máy chủ SMTP',
  smtpPort: 'Cổng SMTP',
  smtpSecure: 'Kết nối TLS trực tiếp',
  smtpUser: 'Tài khoản Gmail gửi',
  fromName: 'Tên hiển thị người gửi',
  daDoiMatKhau: 'Cập nhật mật khẩu ứng dụng',
  daXoaMatKhau: 'Xóa mật khẩu ứng dụng',
  emailNhanThu: 'Email nhận thư kiểm tra',
  thanhCong: 'Kết quả thực hiện',
  messageId: 'Mã định danh thư (Message-ID)',
  maLoi: 'Mã lỗi',
  tongYeuCau: 'Tổng số thư yêu cầu',
  soThanhCong: 'Gửi thành công',
  soThatBai: 'Gửi thất bại',
  soBoQua: 'Bỏ qua',
  soBoQuaTrung: 'Bỏ qua do đã gửi trong ngày',
  ngayQuet: 'Ngày quét nhắc hạn',
};

const NHAN_KHOA_CAU_HINH_NHAT_KY: Record<string, string> = {
  BUOC_DOI_MAT_KHAU_LAN_DAU: 'Bắt buộc đổi mật khẩu lần đầu',
  KHOA_TAI_KHOAN_SO_LAN_SAI: 'Giới hạn đăng nhập sai',
  MAT_KHAU_MAC_DINH_TAI_KHOAN: 'Mật khẩu mặc định',
  CANH_BAO_BAO_HANH_NGAY: 'Cảnh báo sắp hết bảo hành (ngày)',
  HEARTBEAT_MAT_LIEN_LAC_PHUT: 'Thời gian mất tín hiệu thiết bị (phút)',
  NANG_CAP_RAM_TOI_THIEU_GB: 'Ngưỡng RAM tối thiểu (GB)',
  NANG_CAP_TUOI_DOI_NAM: 'Ngưỡng tuổi thiết bị cần thay thế (năm)',
  CHE_DO_HIEN_THI_KHONG_CO_QUYEN: 'Hiển thị chức năng chưa được cấp quyền',
  ZABBIX_ENABLED: 'Kết nối giám sát Zabbix',
  ZABBIX_URL: 'Địa chỉ máy chủ Zabbix',
  ZABBIX_DASHBOARD_ID: 'Mã bảng giám sát Zabbix',
  ZABBIX_AUTH_MODE: 'Phương thức xác thực Zabbix',
  ZABBIX_USERNAME: 'Tài khoản chỉ đọc Zabbix',
  DVCNTT_REMINDER_ENABLED: 'Tự động gửi Gmail nhắc hạn dịch vụ CNTT',
  DVCNTT_REMINDER_TIME_HHMM: 'Giờ quét nhắc hạn hằng ngày',
  DVCNTT_REMINDER_DEFAULT_EMAILS: 'Danh sách email mặc định nhận nhắc hạn',
  DVCNTT_REMINDER_MILESTONES_JSON: 'Các mốc ngày cảnh báo thời hạn',
  DVCNTT_REMINDER_TEMPLATES_JSON: 'Cấu hình các mẫu email nhắc hạn dịch vụ CNTT',
  DVCNTT_SMTP_HOST: 'Máy chủ SMTP gửi nhắc hạn',
  DVCNTT_SMTP_PORT: 'Cổng máy chủ SMTP',
  DVCNTT_SMTP_SECURE: 'Kết nối TLS trực tiếp cho SMTP',
  DVCNTT_SMTP_USER: 'Tài khoản Gmail gửi nhắc hạn',
  DVCNTT_SMTP_FROM_NAME: 'Tên hiển thị người gửi email nhắc hạn',
};

const NHAN_GIA_TRI_ENUM_NHAT_KY: Record<string, string> = {
  '[AN_BI_MAT]': 'Đã ẩn để bảo mật',
  TAI_KHOAN_KHONG_TON_TAI_HOAC_VO_HIEU: 'Tài khoản không tồn tại hoặc đã ngừng hoạt động',
  THIEU_QUYEN: 'Chưa được cấp quyền thực hiện chức năng',
  NGOAI_PHAM_VI: 'Ngoài phạm vi khoa phòng / cơ sở được phân công',
  NGOAI_PHAM_VI_DU_LIEU: 'Ngoài phạm vi dữ liệu được phân công',
  API_TOKEN: 'API token',
  USER_PASSWORD: 'Tài khoản và mật khẩu',
  AN: 'Ẩn hoàn toàn',
  HIEN_KHOA: 'Hiện kèm biểu tượng ổ khóa',
  MAC_DINH: 'Mật khẩu mặc định hệ thống',
  NGAU_NHIEN: 'Mật khẩu ngẫu nhiên',
  TUY_CHON: 'Mật khẩu tùy chỉnh',
  TUY_CHINH: 'Mật khẩu tùy chỉnh',
  CAP_THEM: 'Cấp thêm',
  THU_HOI: 'Thu hồi',
  CA_NHAN: 'Cá nhân',
  HE_THONG: 'Đơn vị / Hệ thống',
  DON_VI_HE_THONG: 'Đơn vị / Hệ thống',
  HIEU_LUC: 'Còn hiệu lực',
  SAP_HET_HAN: 'Sắp hết hạn',
  HET_HAN: 'Đã hết hạn',
  THANH_LY: 'Đã thanh lý',
  DANG_LAM_VIEC: 'Đang làm việc',
  DA_NGHI_VIEC: 'Đã nghỉ việc',
  KHONG_AP_DUNG: 'Không áp dụng',
  CHUA_THU_HOI: 'Chưa thu hồi',
  DANG_THU_HOI: 'Đang thu hồi',
  GOP_THEO_MUC: 'Gộp theo từng mục',
  TACH_THEO_KHOA: 'Tách mỗi khoa 1 sheet',
  HANH_CHINH: 'Hành chính Bệnh viện',
  NHANH_GON: 'Nhắc nhanh nội bộ IT',
  KHAN_CAP: 'Cảnh báo khẩn cấp',
  TONG_HOP_NGAY: 'Tổng hợp trong ngày',
  xlsx: 'Tệp Excel (.xlsx)',
  csv: 'Tệp CSV (.csv)',
  root: TEN_VAI_TRO_QUAN_TRI_HE_THONG,
  quan_tri_co_ban: 'Quản trị cơ bản',
};

const TRUONG_BO_QUA_KHI_CO_MA = new Set([
  'id',
  'ngayTao',
  'ngayCapNhat',
  'coSoId',
  'toaNhaId',
  'tangId',
]);

const TRUONG_KHONG_DINH_DANG_NGAN_CACH_SO = new Set([
  'nam',
  'smtpPort',
  'dashboardId',
]);

function chuanHoaNhanTruongTuMa(khoa: string): string {
  const found = NHAN_TRUONG_NHAT_KY[khoa];
  if (found) return found;
  const words = khoa
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/[_-]+/g, ' ')
    .trim()
    .toLowerCase();
  return words ? words.charAt(0).toUpperCase() + words.slice(1) : khoa;
}

function dinhDangBooleanTheoKhoa(khoa: string, val: boolean): string {
  switch (khoa) {
    case 'ghiNho':
      return val ? 'Có (duy trì phiên đăng nhập)' : 'Không (chỉ trong phiên hiện tại)';
    case 'daKhoa':
      return val ? 'Đã tạm khóa tài khoản' : 'Chưa khóa';
    case 'thuHoiPhienKhac':
      return val ? 'Thu hồi toàn bộ các phiên đăng nhập khác' : 'Không';
    case 'coAnhDaiDien':
      return val ? 'Đã cập nhật ảnh' : 'Chưa có ảnh';
    case 'choPhepKetNoi':
    case 'batNhacGmailTuDong':
    case 'guiTongHopHangNgay':
    case 'smtpSecure':
      return val ? 'Đang bật' : 'Tạm tắt';
    case 'dangHoatDong':
      return val ? 'Đang hoạt động' : 'Ngừng hoạt động';
    case 'dangSuDung':
      return val ? 'Đang sử dụng' : 'Tạm ngưng';
    case 'daKichHoat':
      return val ? 'Đã kích hoạt' : 'Chưa kích hoạt';
    case 'daHoanTatThuHoi':
      return val ? 'Đã hoàn tất' : 'Chưa hoàn tất';
    case 'daDoiBiMat':
    case 'daDoiMatKhau':
      return val ? 'Đã cập nhật mới' : 'Giữ nguyên';
    case 'daBoQuaCotMatKhau':
      return val ? 'Đã tự động bỏ qua (không lưu mật khẩu)' : 'Không có cột mật khẩu';
    case 'thanhCong':
      return val ? 'Thành công' : 'Thất bại';
    default:
      return val ? 'Có' : 'Không';
  }
}

function dinhDangGiaTriDonNhatKy(khoa: string, val: unknown): string {
  if (val === null || val === undefined || val === '') return '—';
  if (typeof val === 'boolean') return dinhDangBooleanTheoKhoa(khoa, val);
  if (typeof val === 'number') {
    if (khoa === 'hanKhongHoatDongPhienNgay') {
      const nhan =
        NHAN_HAN_KHONG_HOAT_DONG_PHIEN[val as HanKhongHoatDongPhienNgay];
      return nhan ? `${nhan} (${dinhDangSo(val)} ngày)` : `${dinhDangSo(val)} ngày`;
    }
    if (khoa === 'ramGb' || khoa === 'tongDungLuongLuuTruGb') {
      return `${dinhDangSo(val)} GB`;
    }
    if (khoa === 'huongQuay') return `${val}°`;
    if (khoa === 'soLanSai') return `${dinhDangSo(val)} lần`;
    if (khoa === 'phienBan') return `Lần ${dinhDangSo(val)}`;
    if (TRUONG_KHONG_DINH_DANG_NGAN_CACH_SO.has(khoa)) return String(val);
    return dinhDangSo(val);
  }
  if (typeof val === 'string') {
    const trimmed = val.trim();
    if (!trimmed) return '—';
    if (khoa === 'khoa' && NHAN_KHOA_CAU_HINH_NHAT_KY[trimmed]) {
      return NHAN_KHOA_CAU_HINH_NHAT_KY[trimmed]!;
    }
    if (khoa === 'giaTri') {
      if (trimmed === 'true') return 'Bật';
      if (trimmed === 'false') return 'Tắt';
    }
    if (trimmed in NHAN_TRANG_THAI_TAI_SAN) {
      return NHAN_TRANG_THAI_TAI_SAN[trimmed as TrangThaiTaiSan];
    }
    if (trimmed in NHAN_MUC_DO_QUAN_TRONG) {
      return NHAN_MUC_DO_QUAN_TRONG[trimmed as MucDoQuanTrong];
    }
    if (trimmed in NHAN_LOAI_MAY_TINH_HIEN_THI) {
      return NHAN_LOAI_MAY_TINH_HIEN_THI[trimmed as LoaiMayTinh];
    }
    if (trimmed in NHAN_NHOM_THIET_BI_CNTT) {
      return NHAN_NHOM_THIET_BI_CNTT[trimmed as NhomThietBiCntt];
    }
    if (trimmed in NHAN_PHAM_VI_DU_LIEU_HIEN_THI) {
      return NHAN_PHAM_VI_DU_LIEU_HIEN_THI[trimmed as PhamViDuLieu];
    }
    if (trimmed in NHAN_TAN_SUAT_SU_DUNG_HIEN_THI) {
      return NHAN_TAN_SUAT_SU_DUNG_HIEN_THI[trimmed as TanSuatSuDung];
    }
    if (NHAN_GIA_TRI_ENUM_NHAT_KY[trimmed]) {
      return NHAN_GIA_TRI_ENUM_NHAT_KY[trimmed]!;
    }
    if (khoa === 'quyenThieu' || /^[a-z_]+\.[a-z_]+$/.test(trimmed)) {
      return layThongTinQuyenHienThi(trimmed).tenQuyen;
    }
    if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
      return dinhDangNgay(`${trimmed}T00:00:00.000Z`);
    }
    if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(trimmed)) {
      return dinhDangNgayGio(trimmed);
    }
    return trimmed;
  }
  if (Array.isArray(val)) {
    if (val.length === 0) return 'Không có';
    if (khoa === 'quyenRieng') {
      return val
        .map((item) => {
          if (!item || typeof item !== 'object') return String(item);
          const rec = item as Record<string, unknown>;
          const maQ = typeof rec.maQuyen === 'string' ? rec.maQuyen : '';
          const tenQ = maQ ? layThongTinQuyenHienThi(maQ).tenQuyen : 'Quyền';
          const cheDo =
            rec.cheDo === 'THU_HOI' ? 'Thu hồi' : rec.cheDo === 'CAP_THEM' ? 'Cấp thêm' : '';
          return cheDo ? `${tenQ} (${cheDo})` : tenQ;
        })
        .join('; ');
    }
    if (khoa === 'mocCanhBao') {
      return `${dinhDangSo(val.length)} mốc cảnh báo`;
    }
    if (
      (khoa === 'quyenIds' || khoa === 'vaiTroIds' || khoa === 'khoaPhongIds' || khoa === 'coSoIds') &&
      val.every((x) => typeof x === 'string' && /^[0-9a-f-]{32,}$/i.test(x))
    ) {
      const donVi =
        khoa === 'quyenIds'
          ? 'quyền'
          : khoa === 'vaiTroIds'
            ? 'vai trò'
            : khoa === 'khoaPhongIds'
              ? 'khoa phòng'
              : 'cơ sở';
      return `${dinhDangSo(val.length)} ${donVi}`;
    }
    return val
      .map((item) =>
        typeof item === 'object' && item !== null
          ? JSON.stringify(item)
          : dinhDangGiaTriDonNhatKy(khoa, item),
      )
      .join(', ');
  }
  if (typeof val === 'object') {
    const entries = Object.entries(val as Record<string, unknown>);
    if (entries.length === 0) return '—';
    return entries
      .map(([k, v]) => `${chuanHoaNhanTruongTuMa(k)}: ${dinhDangGiaTriDonNhatKy(k, v)}`)
      .join(' · ');
  }
  return String(val);
}

/**
 * Chuyển đối tượng `duLieuTruoc` / `duLieuSau` của Nhật ký hoạt động thành
 * danh sách dòng tiếng Việt rõ nghĩa cho người dùng bệnh viện (thay vì in JSON thô).
 */
export function phanTichDuLieuNhatKy(duLieu: unknown): DongChiTietNhatKy[] {
  if (duLieu === null || duLieu === undefined) return [];
  if (typeof duLieu !== 'object' || Array.isArray(duLieu)) {
    const text = dinhDangGiaTriDonNhatKy('giaTri', duLieu);
    return text && text !== '—' ? [{ khoa: 'giaTri', nhan: 'Nội dung', giaTri: text }] : [];
  }

  const rec = duLieu as Record<string, unknown>;
  const coMaNghiepVu = Boolean(
    rec.maKhoaPhong || rec.maNhom || rec.maTaiSan || rec.maMayTinh || rec.maVaiTro,
  );
  const ketQua: DongChiTietNhatKy[] = [];

  for (const [khoa, rawVal] of Object.entries(rec)) {
    if (rawVal === undefined) continue;
    if (coMaNghiepVu && TRUONG_BO_QUA_KHI_CO_MA.has(khoa)) continue;
    if (khoa === 'ngayLuuTru' && rawVal === null) continue;

    const giaTri = dinhDangGiaTriDonNhatKy(khoa, rawVal);
    const laMa =
      khoa === 'duongDanApi' ||
      khoa === 'zabbixUrl' ||
      khoa === 'smtpHost' ||
      khoa === 'phienThucHien' ||
      khoa === 'messageId' ||
      khoa === 'ipChinh' ||
      khoa === 'macChinh';

    ketQua.push({
      khoa,
      nhan: chuanHoaNhanTruongTuMa(khoa),
      giaTri,
      laMa,
    });
  }

  return ketQua;
}

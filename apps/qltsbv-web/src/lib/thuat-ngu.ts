import {
  MA_QUYEN,
  NHAN_NHOM_QUYEN,
  NHAN_TAN_SUAT_SU_DUNG,
  layThongTinQuyen,
  type TanSuatSuDung,
} from '@qltsbv/types';
import { dinhDangNgay } from './format';

/**
 * Nguồn chuẩn duy nhất cho thuật ngữ hiển thị tiếng Việt trên toàn giao diện QLTSBV.
 * Mọi màn hình, hộp thoại, bảng nhật ký và thanh điều hướng dùng chung từ đây
 * để giữ tên menu, thanh tiêu đề trên, H1 và tiêu đề tab trình duyệt đồng bộ tuyệt đối.
 */

export const TEN_HE_THONG = 'Quản lý Tài sản Bệnh viện';
export const TEN_HE_THONG_NGAN = 'QLTSBV';

export function taoTieuDeTab(tieuDeTrang: string): string {
  return `${tieuDeTrang} | ${TEN_HE_THONG_NGAN}`;
}

export const NHOM_DIEU_HUONG = {
  CHUNG: 'Vận hành',
  THIET_BI: 'Tài sản',
  QUAN_TRI: 'Quản trị',
} as const;

export const TEN_TRANG = {
  TONG_QUAN: 'Tổng quan',
  GIAM_SAT: 'Giám sát',
  DICH_VU: 'Dịch vụ CNTT',
  TAI_SAN: 'Tất cả tài sản',
  MAY_TINH: 'Máy tính',
  MAY_TINH_NHAP_EXCEL: 'Nhập từ Excel / CSV',
  MAY_TINH_CHI_TIET: 'Hồ sơ máy tính',
  THIET_BI_CNTT: 'Kiểm kê phòng CNTT',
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
  HO_SO: 'Hồ sơ & bảo mật',
} as const;

const NHAN_NHOM_QUYEN_HIEN_THI: Record<string, string> = {
  ...NHAN_NHOM_QUYEN,
  thiet_bi_cntt: TEN_TRANG.THIET_BI_CNTT,
  dich_vu_cntt: TEN_TRANG.DICH_VU,
};

const TEN_QUYEN_HIEN_THI: Partial<Record<string, string>> = {
  [MA_QUYEN.THIET_BI_CNTT_XEM]: 'Xem danh mục thiết bị CNTT',
  [MA_QUYEN.THIET_BI_CNTT_QUAN_LY]: 'Quản lý & xuất phiếu thiết bị CNTT',
  [MA_QUYEN.DICH_VU_CNTT_XEM]: 'Xem danh sách dịch vụ & nhân viên',
  [MA_QUYEN.DICH_VU_CNTT_QUAN_LY]: 'Quản lý dịch vụ, gia hạn & thu hồi',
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
  };
}

export const NHAN_TAN_SUAT_SU_DUNG_HIEN_THI: Record<TanSuatSuDung, string> = {
  ...NHAN_TAN_SUAT_SU_DUNG,
  IT_SU_DUNG: 'Ít sử dụng (< 5 lần/tháng)',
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
  BAT_MFA_TOTP: 'Bật xác thực hai lớp (MFA)',
  TAT_MFA_TOTP: 'Tắt xác thực hai lớp (MFA)',
  XAC_THUC_MFA_THAT_BAI: 'Xác thực hai lớp thất bại',
  KHOA_TAI_KHOAN_TU_DONG: 'Tạm khóa tài khoản tự động',
  THU_HOI_PHIEN_TU_XA: 'Thu hồi phiên đăng nhập từ xa',
  THU_HOI_PHIEN_NGUOI_DUNG: 'Thu hồi phiên đăng nhập tài khoản',
  CAP_NHAT_HO_SO_CA_NHAN: 'Cập nhật hồ sơ cá nhân',
  CAP_NHAT_HAN_KHONG_HOAT_DONG_PHIEN: 'Cập nhật hạn tự đăng xuất khi không hoạt động',
  CANH_BAO_TAI_SU_DUNG_TOKEN: 'Cảnh báo tái sử dụng phiên đăng nhập',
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
  TAO_DANH_MUC_DICH_VU: 'Thêm danh mục dịch vụ CNTT',
  CAP_NHAT_DANH_MUC_DICH_VU: 'Cập nhật danh mục dịch vụ CNTT',
  BAT_DANH_MUC_DICH_VU: 'Bật sử dụng danh mục dịch vụ CNTT',
  TAM_NGUNG_DANH_MUC_DICH_VU: 'Tạm ngưng danh mục dịch vụ CNTT',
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
  CAP_NHAT_CAU_HINH_NHAC_HAN: 'Cập nhật lịch nhắc gia hạn dịch vụ CNTT',
  CAP_NHAT_CAU_HINH_SMTP: 'Cập nhật cấu hình Gmail SMTP nhắc hạn',
  KIEM_TRA_SMTP_DICH_VU_CNTT: 'Kiểm tra gửi thư Gmail SMTP nhắc hạn',
  GUI_NHAC_GMAIL_DICH_VU_CNTT: 'Gửi email nhắc gia hạn dịch vụ CNTT',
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

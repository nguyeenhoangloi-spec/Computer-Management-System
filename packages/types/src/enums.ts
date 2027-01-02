export const TRANG_THAI_TAI_SAN = {
  DANG_SU_DUNG: 'DANG_SU_DUNG',
  DU_PHONG: 'DU_PHONG',
  DANG_SUA_CHUA: 'DANG_SUA_CHUA',
  DANG_BAO_TRI: 'DANG_BAO_TRI',
  HU_HONG: 'HU_HONG',
  CHO_THANH_LY: 'CHO_THANH_LY',
  DA_THANH_LY: 'DA_THANH_LY',
  DA_THU_HOI: 'DA_THU_HOI',
} as const;
export type TrangThaiTaiSan = (typeof TRANG_THAI_TAI_SAN)[keyof typeof TRANG_THAI_TAI_SAN];

export const NHAN_TRANG_THAI_TAI_SAN: Record<TrangThaiTaiSan, string> = {
  DANG_SU_DUNG: 'Đang sử dụng',
  DU_PHONG: 'Dự phòng',
  DANG_SUA_CHUA: 'Đang sửa chữa',
  DANG_BAO_TRI: 'Đang bảo trì',
  HU_HONG: 'Hư hỏng',
  CHO_THANH_LY: 'Chờ thanh lý',
  DA_THANH_LY: 'Đã thanh lý',
  DA_THU_HOI: 'Đã thu hồi',
};

export const MUC_DO_QUAN_TRONG = {
  THAP: 'THAP',
  TRUNG_BINH: 'TRUNG_BINH',
  CAO: 'CAO',
  THIET_YEU: 'THIET_YEU',
} as const;
export type MucDoQuanTrong = (typeof MUC_DO_QUAN_TRONG)[keyof typeof MUC_DO_QUAN_TRONG];

export const NHAN_MUC_DO_QUAN_TRONG: Record<MucDoQuanTrong, string> = {
  THAP: 'Thấp',
  TRUNG_BINH: 'Trung bình',
  CAO: 'Cao',
  THIET_YEU: 'Thiết yếu (24/7)',
};

export const LOAI_MAY_TINH = {
  MAY_BAN: 'MAY_BAN',
  LAPTOP: 'LAPTOP',
  ALL_IN_ONE: 'ALL_IN_ONE',
  MAY_TRAM: 'MAY_TRAM',
  MINI_PC: 'MINI_PC',
} as const;
export type LoaiMayTinh = (typeof LOAI_MAY_TINH)[keyof typeof LOAI_MAY_TINH];

export const NHAN_LOAI_MAY_TINH: Record<LoaiMayTinh, string> = {
  MAY_BAN: 'Máy tính để bàn',
  LAPTOP: 'Laptop',
  ALL_IN_ONE: 'All-in-One',
  MAY_TRAM: 'Máy trạm chuyên dụng',
  MINI_PC: 'Mini PC',
};

export const LOAI_O_CUNG = {
  NVME: 'NVME',
  SSD: 'SSD',
  HDD: 'HDD',
} as const;
export type LoaiOCung = (typeof LOAI_O_CUNG)[keyof typeof LOAI_O_CUNG];

export const PHAM_VI_DU_LIEU = {
  TOAN_BENH_VIEN: 'TOAN_BENH_VIEN',
  THEO_CO_SO: 'THEO_CO_SO',
  THEO_KHOA_PHONG: 'THEO_KHOA_PHONG',
} as const;
export type PhamViDuLieu = (typeof PHAM_VI_DU_LIEU)[keyof typeof PHAM_VI_DU_LIEU];

export const MA_VAI_TRO = {
  ROOT: 'root',
  QUAN_TRI_CO_BAN: 'quan_tri_co_ban',
} as const;
export type MaVaiTro = (typeof MA_VAI_TRO)[keyof typeof MA_VAI_TRO];

export const MA_QUYEN = {
  TAI_SAN_XEM: 'tai_san.xem',
  TAI_SAN_THEM: 'tai_san.them',
  TAI_SAN_SUA: 'tai_san.sua',
  TAI_SAN_LUU_TRU: 'tai_san.luu_tru',
  TAI_SAN_BAN_GIAO: 'tai_san.ban_giao',
  TAI_SAN_DIEU_CHUYEN: 'tai_san.dieu_chuyen',
  TAI_SAN_THANH_LY: 'tai_san.thanh_ly',
  TAI_SAN_NHAP_DU_LIEU: 'tai_san.nhap_du_lieu',
  TAI_SAN_XUAT_DU_LIEU: 'tai_san.xuat_du_lieu',
  MAY_TINH_XEM: 'may_tinh.xem',
  MAY_TINH_CAP_NHAT: 'may_tinh.cap_nhat',
  KHOA_PHONG_XEM: 'khoa_phong.xem',
  KHOA_PHONG_QUAN_LY: 'khoa_phong.quan_ly',
  BAO_TRI_QUAN_LY: 'bao_tri.quan_ly',
  SUA_CHUA_PHAN_CONG: 'sua_chua.phan_cong',
  KIEM_KE_QUAN_LY: 'kiem_ke.quan_ly',
  BAO_CAO_XUAT: 'bao_cao.xuat',
  NGUOI_DUNG_QUAN_LY: 'nguoi_dung.quan_ly',
  VAI_TRO_QUAN_LY: 'vai_tro.quan_ly',
  NHAT_KY_XEM: 'nhat_ky.xem',
  CAU_HINH_QUAN_LY: 'cau_hinh.quan_ly',
  TONG_QUAN_XEM: 'tong_quan.xem',
  THIET_BI_CNTT_XEM: 'thiet_bi_cntt.xem',
  THIET_BI_CNTT_QUAN_LY: 'thiet_bi_cntt.quan_ly',
  DICH_VU_CNTT_XEM: 'dich_vu_cntt.xem',
  DICH_VU_CNTT_QUAN_LY: 'dich_vu_cntt.quan_ly',
} as const;
export type MaQuyen = (typeof MA_QUYEN)[keyof typeof MA_QUYEN];

export const NHOM_THIET_BI_CNTT = {
  HA_TANG_CNTT: 'HA_TANG_CNTT',
  MAY_IN_NGOAI_VI: 'MAY_IN_NGOAI_VI',
  DUNG_CU_KY_THUAT: 'DUNG_CU_KY_THUAT',
  NOI_THAT_VAN_PHONG: 'NOI_THAT_VAN_PHONG',
} as const;
export type NhomThietBiCntt = (typeof NHOM_THIET_BI_CNTT)[keyof typeof NHOM_THIET_BI_CNTT];

export const NHAN_NHOM_THIET_BI_CNTT: Record<NhomThietBiCntt, string> = {
  HA_TANG_CNTT: 'Hạ tầng CNTT',
  MAY_IN_NGOAI_VI: 'Máy in & Ngoại vi',
  DUNG_CU_KY_THUAT: 'Dụng cụ kỹ thuật',
  NOI_THAT_VAN_PHONG: 'Nội thất văn phòng',
};

export const TAN_SUAT_SU_DUNG = {
  THUONG_XUYEN: 'THUONG_XUYEN',
  IT_SU_DUNG: 'IT_SU_DUNG',
  KHONG_SU_DUNG: 'KHONG_SU_DUNG',
} as const;
export type TanSuatSuDung = (typeof TAN_SUAT_SU_DUNG)[keyof typeof TAN_SUAT_SU_DUNG];

export const NHAN_TAN_SUAT_SU_DUNG: Record<TanSuatSuDung, string> = {
  THUONG_XUYEN: 'Thường xuyên',
  IT_SU_DUNG: 'Ít SD/<5 lần/Th',
  KHONG_SU_DUNG: 'Không sử dụng',
};

export const TRANG_THAI_MUON_THIET_BI_CNTT = {
  DANG_MUON: 'DANG_MUON',
  DA_TRA: 'DA_TRA',
} as const;
export type TrangThaiMuonThietBiCntt =
  (typeof TRANG_THAI_MUON_THIET_BI_CNTT)[keyof typeof TRANG_THAI_MUON_THIET_BI_CNTT];

export const NHAN_TRANG_THAI_MUON_THIET_BI_CNTT: Record<TrangThaiMuonThietBiCntt, string> = {
  DANG_MUON: 'Đang cho mượn',
  DA_TRA: 'Đã trả',
};

export const TINH_TRANG_TRA_THIET_BI = {
  BINH_THUONG: 'BINH_THUONG',
  HU_HONG: 'HU_HONG',
} as const;
export type TinhTrangTraThietBi =
  (typeof TINH_TRANG_TRA_THIET_BI)[keyof typeof TINH_TRANG_TRA_THIET_BI];

export const NHAN_TINH_TRANG_TRA_THIET_BI: Record<TinhTrangTraThietBi, string> = {
  BINH_THUONG: 'Bình thường',
  HU_HONG: 'Có hư hỏng',
};

export const MUC_THOI_GIAN_MUON = {
  KHONG_GIOI_HAN: 'KHONG_GIOI_HAN',
  TRONG_HAN: 'TRONG_HAN',
  SAP_DEN_HAN: 'SAP_DEN_HAN',
  QUA_HAN: 'QUA_HAN',
  DA_TRA: 'DA_TRA',
} as const;
export type MucThoiGianMuon =
  (typeof MUC_THOI_GIAN_MUON)[keyof typeof MUC_THOI_GIAN_MUON];

export const KET_QUA_NHAT_KY = {
  THANH_CONG: 'THANH_CONG',
  THAT_BAI: 'THAT_BAI',
  TU_CHOI: 'TU_CHOI',
} as const;
export type KetQuaNhatKy = (typeof KET_QUA_NHAT_KY)[keyof typeof KET_QUA_NHAT_KY];

export const CHE_DO_QUYEN_RIENG = {
  CAP_THEM: 'CAP_THEM',
  THU_HOI: 'THU_HOI',
} as const;
export type CheDoQuyenRieng = (typeof CHE_DO_QUYEN_RIENG)[keyof typeof CHE_DO_QUYEN_RIENG];

export const CHE_DO_HIEN_THI_KHONG_CO_QUYEN = {
  AN: 'AN',
  HIEN_KHOA: 'HIEN_KHOA',
} as const;
export type CheDoHienThiKhongCoQuyen =
  (typeof CHE_DO_HIEN_THI_KHONG_CO_QUYEN)[keyof typeof CHE_DO_HIEN_THI_KHONG_CO_QUYEN];

export const CHE_DO_MAT_KHAU_KHOI_TAO = {
  MAC_DINH: 'MAC_DINH',
  NGAU_NHIEN: 'NGAU_NHIEN',
  TUY_CHON: 'TUY_CHON',
} as const;
export type CheDoMatKhauKhoiTao =
  (typeof CHE_DO_MAT_KHAU_KHOI_TAO)[keyof typeof CHE_DO_MAT_KHAU_KHOI_TAO];

export const KHOA_CAU_HINH_PHAN_QUYEN = {
  MAT_KHAU_MAC_DINH_TAI_KHOAN: 'MAT_KHAU_MAC_DINH_TAI_KHOAN',
  BUOC_DOI_MAT_KHAU_LAN_DAU: 'BUOC_DOI_MAT_KHAU_LAN_DAU',
  CHE_DO_HIEN_THI_KHONG_CO_QUYEN: 'CHE_DO_HIEN_THI_KHONG_CO_QUYEN',
} as const;

export const MAT_KHAU_MAC_DINH_FALLBACK = 'Bvdnc@123';

export const TAT_CA_MA_QUYEN: readonly MaQuyen[] = Object.values(MA_QUYEN);

export const QUYEN_QUAN_TRI_CO_BAN: readonly MaQuyen[] = [
  MA_QUYEN.TONG_QUAN_XEM,
  MA_QUYEN.TAI_SAN_XEM,
  MA_QUYEN.TAI_SAN_THEM,
  MA_QUYEN.TAI_SAN_SUA,
  MA_QUYEN.TAI_SAN_NHAP_DU_LIEU,
  MA_QUYEN.TAI_SAN_XUAT_DU_LIEU,
  MA_QUYEN.MAY_TINH_XEM,
  MA_QUYEN.MAY_TINH_CAP_NHAT,
  MA_QUYEN.THIET_BI_CNTT_XEM,
  MA_QUYEN.THIET_BI_CNTT_QUAN_LY,
  MA_QUYEN.DICH_VU_CNTT_XEM,
  MA_QUYEN.DICH_VU_CNTT_QUAN_LY,
  MA_QUYEN.KHOA_PHONG_XEM,
  MA_QUYEN.KHOA_PHONG_QUAN_LY,
] as const;

export const QUYEN_QUAN_TRI_COT_LOI: readonly MaQuyen[] = [
  MA_QUYEN.NGUOI_DUNG_QUAN_LY,
  MA_QUYEN.VAI_TRO_QUAN_LY,
] as const;

export function laMaVaiTroRoot(maVaiTro?: string | null): boolean {
  return maVaiTro === MA_VAI_TRO.ROOT;
}

export function laNguoiDungRoot(
  vaiTro?: ReadonlyArray<{ maVaiTro: string }> | null,
): boolean {
  return Boolean(vaiTro?.some((v) => v.maVaiTro === MA_VAI_TRO.ROOT));
}

export const NHAN_PHAM_VI_DU_LIEU: Record<PhamViDuLieu, string> = {
  TOAN_BENH_VIEN: 'Toàn bệnh viện',
  THEO_CO_SO: 'Theo cơ sở được gán',
  THEO_KHOA_PHONG: 'Theo khoa phòng được gán',
};

export const NHAN_NHOM_QUYEN: Record<string, string> = {
  tong_quan: 'Tổng quan & Điều hành',
  tai_san: 'Quản lý tài sản',
  may_tinh: 'Quản lý máy tính',
  thiet_bi_cntt: 'Thiết bị Phòng CNTT',
  dich_vu_cntt: 'Dịch vụ CNTT',
  khoa_phong: 'Khoa phòng & Vị trí',
  van_hanh: 'Bảo trì & Sửa chữa',
  kiem_ke: 'Kiểm kê tài sản',
  bao_cao: 'Báo cáo & Thống kê',
  quan_tri: 'Quản trị hệ thống',
};

export interface ThongTinQuyenMeta {
  maQuyen: MaQuyen;
  tenQuyen: string;
  nhomQuyen: string;
  tenNhomQuyen: string;
  moTa: string;
  duongDanChinh: string;
  dangPhatTrien?: boolean;
}

export const THONG_TIN_QUYEN: Record<MaQuyen, ThongTinQuyenMeta> = {
  [MA_QUYEN.TONG_QUAN_XEM]: {
    maQuyen: MA_QUYEN.TONG_QUAN_XEM,
    tenQuyen: 'Xem bảng điều khiển tổng quan',
    nhomQuyen: 'tong_quan',
    tenNhomQuyen: NHAN_NHOM_QUYEN.tong_quan!,
    moTa: 'Xem màn hình Tổng quan, chỉ số KPI và biểu đồ phân bổ thiết bị.',
    duongDanChinh: '/tong-quan',
  },
  [MA_QUYEN.TAI_SAN_XEM]: {
    maQuyen: MA_QUYEN.TAI_SAN_XEM,
    tenQuyen: 'Xem danh sách tài sản & nhóm tài sản',
    nhomQuyen: 'tai_san',
    tenNhomQuyen: NHAN_NHOM_QUYEN.tai_san!,
    moTa: 'Tra cứu danh mục tất cả tài sản và danh sách nhóm tài sản.',
    duongDanChinh: '/tai-san',
  },
  [MA_QUYEN.TAI_SAN_THEM]: {
    maQuyen: MA_QUYEN.TAI_SAN_THEM,
    tenQuyen: 'Thêm tài sản & nhóm tài sản mới',
    nhomQuyen: 'tai_san',
    tenNhomQuyen: NHAN_NHOM_QUYEN.tai_san!,
    moTa: 'Tạo mới hồ sơ máy tính, tài sản và nhóm tài sản.',
    duongDanChinh: '/may-tinh',
  },
  [MA_QUYEN.TAI_SAN_SUA]: {
    maQuyen: MA_QUYEN.TAI_SAN_SUA,
    tenQuyen: 'Chỉnh sửa thông tin tài sản',
    nhomQuyen: 'tai_san',
    tenNhomQuyen: NHAN_NHOM_QUYEN.tai_san!,
    moTa: 'Cập nhật trạng thái và thông tin quản lý tài sản.',
    duongDanChinh: '/tai-san',
  },
  [MA_QUYEN.TAI_SAN_LUU_TRU]: {
    maQuyen: MA_QUYEN.TAI_SAN_LUU_TRU,
    tenQuyen: 'Lưu trữ mềm / xóa tài sản',
    nhomQuyen: 'tai_san',
    tenNhomQuyen: NHAN_NHOM_QUYEN.tai_san!,
    moTa: 'Xóa mềm (lưu trữ) máy tính hoặc tài sản đơn lẻ và hàng loạt.',
    duongDanChinh: '/may-tinh',
  },
  [MA_QUYEN.TAI_SAN_BAN_GIAO]: {
    maQuyen: MA_QUYEN.TAI_SAN_BAN_GIAO,
    tenQuyen: 'Lập phiếu bàn giao tài sản',
    nhomQuyen: 'tai_san',
    tenNhomQuyen: NHAN_NHOM_QUYEN.tai_san!,
    moTa: 'Tạo và xác nhận phiếu bàn giao tài sản cho khoa phòng.',
    duongDanChinh: '/tai-san',
    dangPhatTrien: true,
  },
  [MA_QUYEN.TAI_SAN_DIEU_CHUYEN]: {
    maQuyen: MA_QUYEN.TAI_SAN_DIEU_CHUYEN,
    tenQuyen: 'Điều chuyển tài sản giữa khoa phòng',
    nhomQuyen: 'tai_san',
    tenNhomQuyen: NHAN_NHOM_QUYEN.tai_san!,
    moTa: 'Đề xuất và phê duyệt điều chuyển tài sản giữa các khoa phòng.',
    duongDanChinh: '/tai-san',
    dangPhatTrien: true,
  },
  [MA_QUYEN.TAI_SAN_THANH_LY]: {
    maQuyen: MA_QUYEN.TAI_SAN_THANH_LY,
    tenQuyen: 'Đề xuất và thanh lý tài sản',
    nhomQuyen: 'tai_san',
    tenNhomQuyen: NHAN_NHOM_QUYEN.tai_san!,
    moTa: 'Lập và duyệt hồ sơ thanh lý tài sản hết hạn sử dụng.',
    duongDanChinh: '/tai-san',
    dangPhatTrien: true,
  },
  [MA_QUYEN.TAI_SAN_NHAP_DU_LIEU]: {
    maQuyen: MA_QUYEN.TAI_SAN_NHAP_DU_LIEU,
    tenQuyen: 'Nhập dữ liệu tài sản từ Excel',
    nhomQuyen: 'tai_san',
    tenNhomQuyen: NHAN_NHOM_QUYEN.tai_san!,
    moTa: 'Tải file mẫu, kiểm tra và nhập hàng loạt máy tính từ tệp Excel (.xlsx).',
    duongDanChinh: '/may-tinh/nhap-excel',
  },
  [MA_QUYEN.TAI_SAN_XUAT_DU_LIEU]: {
    maQuyen: MA_QUYEN.TAI_SAN_XUAT_DU_LIEU,
    tenQuyen: 'Xuất dữ liệu Excel/CSV & in tem QR',
    nhomQuyen: 'tai_san',
    tenNhomQuyen: NHAN_NHOM_QUYEN.tai_san!,
    moTa: 'Xuất danh sách máy tính ra Excel/CSV và in tem mã QR tài sản.',
    duongDanChinh: '/may-tinh',
  },
  [MA_QUYEN.MAY_TINH_XEM]: {
    maQuyen: MA_QUYEN.MAY_TINH_XEM,
    tenQuyen: 'Xem danh sách & hồ sơ máy tính',
    nhomQuyen: 'may_tinh',
    tenNhomQuyen: NHAN_NHOM_QUYEN.may_tinh!,
    moTa: 'Xem danh mục máy tính, chi tiết phần cứng, mạng, bảo hành và lịch sử.',
    duongDanChinh: '/may-tinh',
  },
  [MA_QUYEN.MAY_TINH_CAP_NHAT]: {
    maQuyen: MA_QUYEN.MAY_TINH_CAP_NHAT,
    tenQuyen: 'Cập nhật cấu hình & thông số máy tính',
    nhomQuyen: 'may_tinh',
    tenNhomQuyen: NHAN_NHOM_QUYEN.may_tinh!,
    moTa: 'Chỉnh sửa hồ sơ máy tính đơn lẻ và cập nhật hàng loạt trạng thái/khoa phòng.',
    duongDanChinh: '/may-tinh',
  },
  [MA_QUYEN.KHOA_PHONG_XEM]: {
    maQuyen: MA_QUYEN.KHOA_PHONG_XEM,
    tenQuyen: 'Xem cơ cấu khoa phòng và vị trí',
    nhomQuyen: 'khoa_phong',
    tenNhomQuyen: NHAN_NHOM_QUYEN.khoa_phong!,
    moTa: 'Xem danh sách khoa phòng, sơ đồ cây, mô hình 3D và danh mục vị trí.',
    duongDanChinh: '/khoa-phong',
  },
  [MA_QUYEN.KHOA_PHONG_QUAN_LY]: {
    maQuyen: MA_QUYEN.KHOA_PHONG_QUAN_LY,
    tenQuyen: 'Quản lý khoa phòng và vị trí',
    nhomQuyen: 'khoa_phong',
    tenNhomQuyen: NHAN_NHOM_QUYEN.khoa_phong!,
    moTa: 'Thêm, xóa khoa phòng và tạo mới phòng làm việc / vị trí đặt thiết bị.',
    duongDanChinh: '/khoa-phong',
  },
  [MA_QUYEN.BAO_TRI_QUAN_LY]: {
    maQuyen: MA_QUYEN.BAO_TRI_QUAN_LY,
    tenQuyen: 'Quản lý bảo trì định kỳ',
    nhomQuyen: 'van_hanh',
    tenNhomQuyen: NHAN_NHOM_QUYEN.van_hanh!,
    moTa: 'Lập kế hoạch và ghi nhận kết quả bảo trì định kỳ.',
    duongDanChinh: '/may-tinh',
    dangPhatTrien: true,
  },
  [MA_QUYEN.SUA_CHUA_PHAN_CONG]: {
    maQuyen: MA_QUYEN.SUA_CHUA_PHAN_CONG,
    tenQuyen: 'Phân công xử lý sửa chữa',
    nhomQuyen: 'van_hanh',
    tenNhomQuyen: NHAN_NHOM_QUYEN.van_hanh!,
    moTa: 'Tiếp nhận sự cố và phân công kỹ thuật viên sửa chữa.',
    duongDanChinh: '/may-tinh',
    dangPhatTrien: true,
  },
  [MA_QUYEN.KIEM_KE_QUAN_LY]: {
    maQuyen: MA_QUYEN.KIEM_KE_QUAN_LY,
    tenQuyen: 'Quản lý đợt kiểm kê',
    nhomQuyen: 'kiem_ke',
    tenNhomQuyen: NHAN_NHOM_QUYEN.kiem_ke!,
    moTa: 'Khởi tạo đợt kiểm kê, quét QR đối chiếu và chốt sai lệch.',
    duongDanChinh: '/tai-san',
    dangPhatTrien: true,
  },
  [MA_QUYEN.BAO_CAO_XUAT]: {
    maQuyen: MA_QUYEN.BAO_CAO_XUAT,
    tenQuyen: 'Xuất báo cáo thống kê',
    nhomQuyen: 'bao_cao',
    tenNhomQuyen: NHAN_NHOM_QUYEN.bao_cao!,
    moTa: 'Xuất báo cáo tổng hợp tình hình sử dụng tài sản và chi phí.',
    duongDanChinh: '/tong-quan',
    dangPhatTrien: true,
  },
  [MA_QUYEN.NGUOI_DUNG_QUAN_LY]: {
    maQuyen: MA_QUYEN.NGUOI_DUNG_QUAN_LY,
    tenQuyen: 'Quản lý tài khoản người dùng',
    nhomQuyen: 'quan_tri',
    tenNhomQuyen: NHAN_NHOM_QUYEN.quan_tri!,
    moTa: 'Tạo tài khoản, cấp mật khẩu mặc định, gán vai trò, phạm vi khoa phòng và khóa/mở tài khoản.',
    duongDanChinh: '/quan-tri/nguoi-dung',
  },
  [MA_QUYEN.VAI_TRO_QUAN_LY]: {
    maQuyen: MA_QUYEN.VAI_TRO_QUAN_LY,
    tenQuyen: 'Quản lý vai trò & phân quyền',
    nhomQuyen: 'quan_tri',
    tenNhomQuyen: NHAN_NHOM_QUYEN.quan_tri!,
    moTa: 'Tạo/xóa vai trò, điều chỉnh ma trận phân quyền và cấp/thu hồi quyền riêng từng tài khoản.',
    duongDanChinh: '/quan-tri/phan-quyen',
  },
  [MA_QUYEN.NHAT_KY_XEM]: {
    maQuyen: MA_QUYEN.NHAT_KY_XEM,
    tenQuyen: 'Xem nhật ký hoạt động hệ thống',
    nhomQuyen: 'quan_tri',
    tenNhomQuyen: NHAN_NHOM_QUYEN.quan_tri!,
    moTa: 'Tra cứu nhật ký kiểm toán, thao tác phân quyền và các truy cập bị từ chối.',
    duongDanChinh: '/quan-tri/nhat-ky',
  },
  [MA_QUYEN.CAU_HINH_QUAN_LY]: {
    maQuyen: MA_QUYEN.CAU_HINH_QUAN_LY,
    tenQuyen: 'Cấu hình tham số hệ thống',
    nhomQuyen: 'quan_tri',
    tenNhomQuyen: NHAN_NHOM_QUYEN.quan_tri!,
    moTa: 'Cấu hình mật khẩu mặc định, chế độ hiển thị phân quyền và các ngưỡng vận hành.',
    duongDanChinh: '/quan-tri/cau-hinh',
  },
  [MA_QUYEN.THIET_BI_CNTT_XEM]: {
    maQuyen: MA_QUYEN.THIET_BI_CNTT_XEM,
    tenQuyen: 'Xem danh mục thiết bị riêng Phòng CNTT',
    nhomQuyen: 'thiet_bi_cntt',
    tenNhomQuyen: NHAN_NHOM_QUYEN.thiet_bi_cntt!,
    moTa: 'Xem danh sách thiết bị hạ tầng và vật tư riêng của Phòng CNTT.',
    duongDanChinh: '/thiet-bi-cntt',
  },
  [MA_QUYEN.THIET_BI_CNTT_QUAN_LY]: {
    maQuyen: MA_QUYEN.THIET_BI_CNTT_QUAN_LY,
    tenQuyen: 'Quản lý & xuất phiếu thiết bị riêng Phòng CNTT',
    nhomQuyen: 'thiet_bi_cntt',
    tenNhomQuyen: NHAN_NHOM_QUYEN.thiet_bi_cntt!,
    moTa: 'Thêm, sửa, xóa, nhập tệp và xuất phiếu báo cáo thiết bị Phòng CNTT.',
    duongDanChinh: '/thiet-bi-cntt',
  },
  [MA_QUYEN.DICH_VU_CNTT_XEM]: {
    maQuyen: MA_QUYEN.DICH_VU_CNTT_XEM,
    tenQuyen: 'Xem danh sách dịch vụ CNTT & nhân viên',
    nhomQuyen: 'dich_vu_cntt',
    tenNhomQuyen: NHAN_NHOM_QUYEN.dich_vu_cntt!,
    moTa: 'Tra cứu danh mục dịch vụ CNTT, hợp đồng, hồ sơ nhân viên, thời hạn và lịch sử nhắc Gmail.',
    duongDanChinh: '/dich-vu-cntt',
  },
  [MA_QUYEN.DICH_VU_CNTT_QUAN_LY]: {
    maQuyen: MA_QUYEN.DICH_VU_CNTT_QUAN_LY,
    tenQuyen: 'Quản lý dịch vụ CNTT, gia hạn & thu hồi',
    nhomQuyen: 'dich_vu_cntt',
    tenNhomQuyen: NHAN_NHOM_QUYEN.dich_vu_cntt!,
    moTa: 'Quản lý danh mục dịch vụ động, hợp đồng, hồ sơ nhân viên, cấp phát, gia hạn, thu hồi nghỉ việc và gửi nhắc hạn.',
    duongDanChinh: '/dich-vu-cntt',
  },
};

// ============================================================================
// DICH VU CNTT BENH VIEN (ENUMS & CAU HINH KHOA)
// ============================================================================

export const PHAM_VI_DICH_VU_CNTT = {
  CA_NHAN: 'CA_NHAN',
  DON_VI_HE_THONG: 'DON_VI_HE_THONG',
} as const;
export type PhamViDichVuCntt =
  (typeof PHAM_VI_DICH_VU_CNTT)[keyof typeof PHAM_VI_DICH_VU_CNTT];

export const KIEU_TRUONG_DICH_VU_CNTT = {
  TEXT: 'text',
  EMAIL: 'email',
  URL: 'url',
  NUMBER: 'number',
  DATE: 'date',
  SELECT: 'select',
} as const;
export type KieuTruongDichVuCntt =
  (typeof KIEU_TRUONG_DICH_VU_CNTT)[keyof typeof KIEU_TRUONG_DICH_VU_CNTT];

export const TRANG_THAI_LAM_VIEC_NV = {
  DANG_LAM_VIEC: 'DANG_LAM_VIEC',
  DA_NGHI_VIEC: 'DA_NGHI_VIEC',
} as const;
export type TrangThaiLamViecNv =
  (typeof TRANG_THAI_LAM_VIEC_NV)[keyof typeof TRANG_THAI_LAM_VIEC_NV];

export const TINH_TRANG_THU_HOI_DV = {
  KHONG_AP_DUNG: 'KHONG_AP_DUNG',
  CHUA_THU_HOI: 'CHUA_THU_HOI',
  DANG_THU_HOI: 'DANG_THU_HOI',
  DA_THU_HOI: 'DA_THU_HOI',
} as const;
export type TinhTrangThuHoiDv =
  (typeof TINH_TRANG_THU_HOI_DV)[keyof typeof TINH_TRANG_THU_HOI_DV];

export const TONE_CANH_BAO_HAN = {
  GREEN: 'green',
  BLUE: 'blue',
  YELLOW: 'yellow',
  ORANGE: 'orange',
  RED: 'red',
} as const;
export type ToneCanhBaoHan =
  (typeof TONE_CANH_BAO_HAN)[keyof typeof TONE_CANH_BAO_HAN];

export const NGUON_NHAC_HAN_GMAIL = {
  NHAN_VIEN: 'NHAN_VIEN',
  HE_THONG: 'HE_THONG',
} as const;
export type NguonNhacHanGmail =
  (typeof NGUON_NHAC_HAN_GMAIL)[keyof typeof NGUON_NHAC_HAN_GMAIL];

export const CHE_DO_GUI_GMAIL = {
  TU_DONG: 'TU_DONG',
  THU_CONG: 'THU_CONG',
  KIEM_TRA: 'KIEM_TRA',
} as const;
export type CheDoGuiGmail =
  (typeof CHE_DO_GUI_GMAIL)[keyof typeof CHE_DO_GUI_GMAIL];

export const TRANG_THAI_GUI_GMAIL = {
  THANH_CONG: 'THANH_CONG',
  THAT_BAI: 'THAT_BAI',
} as const;
export type TrangThaiGuiGmail =
  (typeof TRANG_THAI_GUI_GMAIL)[keyof typeof TRANG_THAI_GUI_GMAIL];

export const MA_MAU_EMAIL_NHAC_HAN = {
  HANH_CHINH: 'HANH_CHINH',
  NHANH_GON: 'NHANH_GON',
  KHAN_CAP: 'KHAN_CAP',
  TONG_HOP_NGAY: 'TONG_HOP_NGAY',
} as const;
export type MaMauEmailNhacHan =
  (typeof MA_MAU_EMAIL_NHAC_HAN)[keyof typeof MA_MAU_EMAIL_NHAC_HAN];

export const KHOA_CAU_HINH_DICH_VU_CNTT = {
  REMINDER_ENABLED: 'DVCNTT_REMINDER_ENABLED',
  REMINDER_TIME_HHMM: 'DVCNTT_REMINDER_TIME_HHMM',
  REMINDER_DEFAULT_EMAILS: 'DVCNTT_REMINDER_DEFAULT_EMAILS',
  REMINDER_MILESTONES_JSON: 'DVCNTT_REMINDER_MILESTONES_JSON',
  REMINDER_TEMPLATES_JSON: 'DVCNTT_REMINDER_TEMPLATES_JSON',
  SMTP_HOST: 'DVCNTT_SMTP_HOST',
  SMTP_PORT: 'DVCNTT_SMTP_PORT',
  SMTP_SECURE: 'DVCNTT_SMTP_SECURE',
  SMTP_USER: 'DVCNTT_SMTP_USER',
  SMTP_FROM_NAME: 'DVCNTT_SMTP_FROM_NAME',
  SMTP_APP_PASSWORD_ENC: 'DVCNTT_SMTP_APP_PASSWORD_ENC',
} as const;

export const HAN_KHONG_HOAT_DONG_PHIEN_NGAY = [7, 30, 90, 180] as const;
export type HanKhongHoatDongPhienNgay = (typeof HAN_KHONG_HOAT_DONG_PHIEN_NGAY)[number];
export const HAN_KHONG_HOAT_DONG_PHIEN_MAC_DINH_NGAY: HanKhongHoatDongPhienNgay = 30;

export const NHAN_HAN_KHONG_HOAT_DONG_PHIEN: Record<HanKhongHoatDongPhienNgay, string> = {
  7: '1 tuần',
  30: '1 tháng',
  90: '3 tháng',
  180: '6 tháng',
};

export function chuanHoaHanKhongHoatDongPhienNgay(
  giaTri: number | null | undefined,
): HanKhongHoatDongPhienNgay {
  if (
    giaTri !== null &&
    giaTri !== undefined &&
    (HAN_KHONG_HOAT_DONG_PHIEN_NGAY as readonly number[]).includes(giaTri)
  ) {
    return giaTri as HanKhongHoatDongPhienNgay;
  }
  return HAN_KHONG_HOAT_DONG_PHIEN_MAC_DINH_NGAY;
}

export function layThongTinQuyen(maQuyen: string): {
  maQuyen: string;
  tenQuyen: string;
  nhomQuyen: string;
  tenNhomQuyen: string;
  moTa: string;
  duongDanChinh: string;
} {
  const found = (THONG_TIN_QUYEN as Record<string, ThongTinQuyenMeta | undefined>)[maQuyen];
  if (found) return found;
  const nhom = maQuyen.split('.')[0] ?? 'khac';
  return {
    maQuyen,
    tenQuyen: maQuyen,
    nhomQuyen: nhom,
    tenNhomQuyen: NHAN_NHOM_QUYEN[nhom] ?? nhom,
    moTa: '',
    duongDanChinh: '/quan-tri/phan-quyen',
  };
}

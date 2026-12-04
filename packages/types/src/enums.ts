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
  QUAN_TRI_HE_THONG: 'quan_tri_he_thong',
  TRUONG_PHONG_CNTT: 'truong_phong_cntt',
  QUAN_TRI_CNTT: 'quan_tri_cntt',
  KY_THUAT_VIEN: 'ky_thuat_vien',
  NHAN_VIEN_QUAN_LY_TAI_SAN: 'nhan_vien_quan_ly_tai_san',
  TRUONG_KHOA_PHONG: 'truong_khoa_phong',
  NHAN_VIEN_KIEM_KE: 'nhan_vien_kiem_ke',
  KIEM_TOAN_VIEN: 'kiem_toan_vien',
  NGUOI_DUNG_CHI_XEM: 'nguoi_dung_chi_xem',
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

export const KET_QUA_NHAT_KY = {
  THANH_CONG: 'THANH_CONG',
  THAT_BAI: 'THAT_BAI',
  TU_CHOI: 'TU_CHOI',
} as const;
export type KetQuaNhatKy = (typeof KET_QUA_NHAT_KY)[keyof typeof KET_QUA_NHAT_KY];

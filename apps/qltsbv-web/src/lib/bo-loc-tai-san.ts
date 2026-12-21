import { NHAN_TRANG_THAI_TAI_SAN, TRANG_THAI_TAI_SAN, type TrangThaiTaiSan } from '@qltsbv/types';

/**
 * 5 trạng thái vận hành cốt lõi dùng trong bộ lọc danh sách tài sản / máy tính
 * (loại bỏ các trạng thái trung gian của phân hệ đang phát triển khỏi dropdown lọc,
 * vẫn giữ nguyên đầy đủ 8 trạng thái trong NHAN_TRANG_THAI_TAI_SAN cho form, badge và lịch sử).
 */
export const TRANG_THAI_LOC_TAI_SAN: readonly TrangThaiTaiSan[] = [
  TRANG_THAI_TAI_SAN.DANG_SU_DUNG,
  TRANG_THAI_TAI_SAN.DU_PHONG,
  TRANG_THAI_TAI_SAN.DANG_SUA_CHUA,
  TRANG_THAI_TAI_SAN.HU_HONG,
  TRANG_THAI_TAI_SAN.DA_THANH_LY,
];

export const TUY_CHON_LOC_TRANG_THAI_TAI_SAN = [
  { value: '', label: 'Tất cả', triggerLabel: 'Trạng thái' },
  ...TRANG_THAI_LOC_TAI_SAN.map((key) => ({
    value: key,
    label: NHAN_TRANG_THAI_TAI_SAN[key],
  })),
];

import {
  MA_MAU_EMAIL_NHAC_HAN,
  type MaMauEmailNhacHan,
  type MauEmailNhacHanDto,
} from '@qltsbv/types';

export interface BienMauEmailMeta {
  ma: string;
  nhan: string;
  token: string;
  chiTongHop?: boolean;
}

export const BIEN_MAU_EMAIL_NHAC_HAN: readonly BienMauEmailMeta[] = [
  { ma: 'tenDichVu', nhan: 'Tên dịch vụ', token: '{{tenDichVu}}' },
  { ma: 'doiTuong', nhan: 'Đối tượng', token: '{{doiTuong}}' },
  { ma: 'donVi', nhan: 'Khoa / Phòng', token: '{{donVi}}' },
  { ma: 'ngayHetHan', nhan: 'Ngày hết hạn', token: '{{ngayHetHan}}' },
  { ma: 'soNgayConLai', nhan: 'Số ngày còn lại', token: '{{soNgayConLai}}' },
  { ma: 'mocNhan', nhan: 'Mốc cảnh báo', token: '{{mocNhan}}' },
  { ma: 'thongTinQuanLy', nhan: 'Thông tin quản lý', token: '{{thongTinQuanLy}}' },
  { ma: 'nguoiPhuTrach', nhan: 'Người phụ trách', token: '{{nguoiPhuTrach}}' },
  { ma: 'ngayBaoCao', nhan: 'Ngày báo cáo', token: '{{ngayBaoCao}}', chiTongHop: true },
  { ma: 'soLuong', nhan: 'Tổng số mục', token: '{{soLuong}}', chiTongHop: true },
];

export const MAU_DAI_DIEN_FORM_EMAIL: Record<
  MaMauEmailNhacHan,
  { nhanNgan: string; mauNhan: string; mauNenNhe: string }
> = {
  HANH_CHINH: {
    nhanNgan: 'Hành chính',
    mauNhan: '#0E6B45',
    mauNenNhe: 'rgba(14, 107, 69, 0.12)',
  },
  NHANH_GON: {
    nhanNgan: 'Nhanh gọn',
    mauNhan: '#2563EB',
    mauNenNhe: 'rgba(37, 99, 235, 0.12)',
  },
  KHAN_CAP: {
    nhanNgan: 'Khẩn cấp',
    mauNhan: '#B91C1C',
    mauNenNhe: 'rgba(185, 28, 28, 0.12)',
  },
  TONG_HOP_NGAY: {
    nhanNgan: 'Tổng hợp ngày',
    mauNhan: '#0B5335',
    mauNenNhe: 'rgba(11, 83, 53, 0.12)',
  },
};

export const DANH_SACH_MAU_EMAIL_MAC_DINH_WEB: readonly MauEmailNhacHanDto[] = [
  {
    id: MA_MAU_EMAIL_NHAC_HAN.HANH_CHINH,
    tenMau: 'Hành chính Bệnh viện',
    moTaNgan: 'Trang trọng, thoáng sạch chuẩn công văn điện tử Bệnh viện Đại học Nam Cần Thơ.',
    tieuDeMau: '[BVDNC · {{tienToTrangThai}}] {{tenDichVu}} · {{doiTuong}} (Hạn {{ngayHetHan}})',
    tieuDeHeader: 'Thông báo nhắc gia hạn dịch vụ CNTT',
    loiMoDau:
      'Kính gửi Anh/Chị phụ trách và Quý Khoa/Phòng,\n\nPhòng Công nghệ thông tin, Bệnh viện Đại học Nam Cần Thơ thông báo dịch vụ CNTT dưới đây đã đến mốc rà soát thời hạn sử dụng.',
    loiNhacHanhDong:
      'Đề nghị Quý Khoa/Phòng kiểm tra nhu cầu sử dụng thực tế và phản hồi về Phòng Công nghệ thông tin để thực hiện gia hạn hoặc thu hồi đúng quy định.\nViệc xử lý kịp thời giúp hoạt động khám chữa bệnh và ký số luôn thông suốt.',
    chuKyChanTrang:
      'Phòng Công nghệ thông tin, Bệnh viện Đại học Nam Cần Thơ\nHệ thống Quản lý Hạ tầng & Dịch vụ CNTT (QLHT-IT) · Thư gửi tự động',
    hienThiLogo: true,
    hienThiBangChiTiet: true,
    hienThiThongTinQuanLy: true,
    hienThiNguoiPhuTrach: true,
  },
  {
    id: MA_MAU_EMAIL_NHAC_HAN.NHANH_GON,
    tenMau: 'Nhắc nhanh nội bộ IT',
    moTaNgan: 'Tối giản, thanh trạng thái rõ ràng và tóm tắt nhanh gọn cho điện thoại.',
    tieuDeMau: '[Nhắc hạn {{soNgayConLai}}] {{tenDichVu}} · {{donVi}} ({{ngayHetHan}})',
    tieuDeHeader: 'Nhắc nhanh thời hạn dịch vụ CNTT',
    loiMoDau:
      'Chào Anh/Chị,\n\nHệ thống QLHT-IT ghi nhận dịch vụ tại {{donVi}} đang đến mốc cần rà soát gia hạn.',
    loiNhacHanhDong:
      'Vui lòng kiểm tra và cập nhật thời hạn sử dụng trên hệ thống QLHT-IT trước ngày {{ngayHetHan}}.',
    chuKyChanTrang:
      'Phòng Công nghệ thông tin, Bệnh viện Đại học Nam Cần Thơ\nThông báo nội bộ tự động từ QLHT-IT',
    hienThiLogo: true,
    hienThiBangChiTiet: true,
    hienThiThongTinQuanLy: true,
    hienThiNguoiPhuTrach: false,
  },
  {
    id: MA_MAU_EMAIL_NHAC_HAN.KHAN_CAP,
    tenMau: 'Cảnh báo khẩn cấp',
    moTaNgan: 'Tiêu đề lớn nổi bật cùng dải cảnh báo trên cùng, dành cho mốc ≤ 7 ngày hoặc quá hạn.',
    tieuDeMau: '[KHẨN · {{soNgayConLai}}] {{tenDichVu}} · {{doiTuong}} (Hạn {{ngayHetHan}})',
    tieuDeHeader: 'Cảnh báo khẩn: Dịch vụ sắp hết hạn',
    loiMoDau:
      'Kính gửi Quý Khoa/Phòng và Anh/Chị phụ trách,\n\nDịch vụ CNTT tại {{donVi}} đã chạm ngưỡng cảnh báo khẩn cấp và có thể làm gián đoạn công tác khám chữa bệnh, ký số hoặc vận hành nếu chưa gia hạn kịp thời.',
    loiNhacHanhDong:
      'Xác nhận ngay nhu cầu tiếp tục sử dụng để Phòng CNTT hỗ trợ gia hạn trong ngày.\nTrường hợp nhân sự đã chuyển công tác hoặc ngừng sử dụng, vui lòng báo thu hồi để đảm bảo an toàn thông tin bệnh viện.',
    chuKyChanTrang:
      'Phòng Công nghệ thông tin, Bệnh viện Đại học Nam Cần Thơ\nCảnh báo ưu tiên cao · Hệ thống QLHT-IT',
    hienThiLogo: true,
    hienThiBangChiTiet: true,
    hienThiThongTinQuanLy: true,
    hienThiNguoiPhuTrach: true,
  },
  {
    id: MA_MAU_EMAIL_NHAC_HAN.TONG_HOP_NGAY,
    tenMau: 'Tổng hợp trong ngày',
    moTaNgan: 'Gom toàn bộ dịch vụ đến mốc trong ngày vào 1 bản tin duy nhất, trình bày sạch gọn.',
    tieuDeMau: '[BVDNC · Tổng hợp {{ngayBaoCao}}] {{soLuong}} dịch vụ CNTT đến mốc nhắc hạn',
    tieuDeHeader: 'Bản tin tổng hợp thời hạn dịch vụ CNTT',
    loiMoDau:
      'Kính gửi Ban Lãnh đạo Phòng CNTT và Anh/Chị phụ trách,\n\nTính đến ngày {{ngayBaoCao}}, hệ thống QLHT-IT ghi nhận {{soLuong}} dịch vụ CNTT đã chạm mốc cảnh báo cần rà soát.',
    loiNhacHanhDong:
      'Đề nghị ưu tiên xử lý trước các mục đã hết hạn và sắp hết hạn (≤ 7 ngày) trên hệ thống QLHT-IT để không gián đoạn chuyên môn tại các Khoa/Phòng.',
    chuKyChanTrang:
      'Phòng Công nghệ thông tin, Bệnh viện Đại học Nam Cần Thơ\nBản tin tổng hợp hằng ngày · Hệ thống QLHT-IT',
    hienThiLogo: true,
    hienThiBangChiTiet: true,
    hienThiThongTinQuanLy: true,
    hienThiNguoiPhuTrach: true,
  },
];

export function hopNhatDanhSachMauWeb(
  raw?: ReadonlyArray<MauEmailNhacHanDto> | null,
): MauEmailNhacHanDto[] {
  const byId = new Map((raw ?? []).map((m) => [m.id, m]));
  return DANH_SACH_MAU_EMAIL_MAC_DINH_WEB.map((def) => {
    const custom = byId.get(def.id);
    return custom ? { ...def, ...custom } : { ...def };
  });
}

export function layMauEmailMacDinhWeb(id: MaMauEmailNhacHan): MauEmailNhacHanDto {
  return {
    ...(DANH_SACH_MAU_EMAIL_MAC_DINH_WEB.find((m) => m.id === id) ??
      DANH_SACH_MAU_EMAIL_MAC_DINH_WEB[0]!),
  };
}

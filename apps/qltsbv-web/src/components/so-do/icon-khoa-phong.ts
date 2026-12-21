export interface BieuTuongKhoaPhong {
  /** Đường dẫn icon WebP 1 màu (#30C27D, nền trong suốt, dùng chung Chế độ Sáng & Tối) */
  duongDanIcon: string;
  /** Đường dẫn dự phòng tương thích contract (trỏ cùng bản #30C27D) */
  duongDanIconDark: string;
  nhanNhom: string;
  /** Icon WebP tách nền trong suốt 1 màu — hiển thị trực tiếp trên nền trang, không khung nền xám */
  laIconTachNen?: boolean;
}

/** Biểu tượng máy tính WebP tách nền 1 màu #30C27D (dùng chung Chế độ Sáng & Tối) */
export const ICON_MAY_TINH_SO_DO = {
  light: '/brand/icon-thiet-bi/may-tinh.webp',
  dark: '/brand/icon-thiet-bi/may-tinh.webp',
} as const;

/** Biểu tượng màn hình "0" tách nền alpha cho trạng thái tầng/phòng chưa có máy tính */
export const ICON_CHUA_CO_MAY_TINH = '/brand/icon-thiet-bi/chua-co-may-tinh.webp';

function taoBieuTuong(ma: string, nhanNhom: string): BieuTuongKhoaPhong {
  const duongDan = `/brand/icon-khoa-phong/${ma}.webp`;
  return {
    duongDanIcon: duongDan,
    duongDanIconDark: duongDan,
    nhanNhom,
    laIconTachNen: true,
  };
}

const MAP_ICON_KHOA_PHONG: Record<string, BieuTuongKhoaPhong> = {
  // Khu ngoài trời & Tầng hầm
  TTTC: taoBieuTuong('tttc', 'Trung tâm Tiêm chủng'),
  BQTTN: taoBieuTuong('bqttn', 'Ban Quản trị tòa nhà'),

  // Tầng 1 (11 đơn vị)
  KCC: taoBieuTuong('kcc', 'Khoa Cấp cứu - Hồi sức tích cực, chống độc'),
  CDHA: taoBieuTuong('cdha', 'Khoa Chẩn đoán hình ảnh'),
  KNS: taoBieuTuong('kns', 'Khoa Thăm dò chức năng và Nội soi'),
  KKB: taoBieuTuong('kkb', 'Khoa Khám bệnh'),
  QTM: taoBieuTuong('qtm', 'Trung tâm Thẩm mỹ'),
  QTN: taoBieuTuong('qtn', 'Quầy Tiếp nhận'),
  QDK: taoBieuTuong('qdk', 'Quầy Đăng ký'),
  QHD: taoBieuTuong('qhd', 'Quầy Hướng dẫn'),
  QTHU: taoBieuTuong('qthu', 'Quầy Thu'),
  QPT: taoBieuTuong('qpt', 'Quầy Phát thuốc'),

  // Tầng 2 (16 đơn vị)
  KK2: taoBieuTuong('kk2', 'Khu Khám 2'),
  KK3: taoBieuTuong('kk3', 'Khu Khám 3'),
  KRH: taoBieuTuong('krh', 'Trung tâm Nha Khoa'),
  PCNTT: taoBieuTuong('pcntt', 'Phòng Công nghệ thông tin'),
  PTT: taoBieuTuong('ptt', 'Phòng Truyền thông'),
  PKHTH: taoBieuTuong('pkhth', 'Phòng Kế hoạch tổng hợp'),
  PHCQT: taoBieuTuong('phcqt', 'Phòng Tổ chức - Hành chính'),
  PQTTB: taoBieuTuong('pqttb', 'Phòng Quản trị thiết bị - Vật tư y tế'),
  PTCKT: taoBieuTuong('ptckt', 'Phòng Tài chính - Kế toán'),
  PTTR: taoBieuTuong('pttr', 'Ban Thanh tra - Kiểm tra'),
  PQLCL: taoBieuTuong('pqlcl', 'Phòng Quản lý chất lượng'),
  PCSKH: taoBieuTuong('pcskh', 'Phòng Chăm sóc khách hàng'),
  PKHDV: taoBieuTuong('pkhdv', 'Phòng Phát triển dịch vụ'),
  PDD: taoBieuTuong('pdd', 'Phòng Điều dưỡng'),
  KXN: taoBieuTuong('kxn', 'Khoa Xét nghiệm'),
  PBGD: taoBieuTuong('pbgd', 'Ban Giám đốc'),

  // Tầng 3
  KDU: taoBieuTuong('kdu', 'Khoa Dược'),
  KSN: taoBieuTuong('ksn', 'Khoa Sản phụ khoa'),
  KNH: taoBieuTuong('knh', 'Khoa Nhi'),

  // Tầng 4
  KGM: taoBieuTuong('kgm', 'Khoa Phẫu thuật - Gây mê hồi sức'),
  KKS: taoBieuTuong('kks', 'Khoa Kiểm soát nhiễm khuẩn'),
  KUB: taoBieuTuong('kub', 'Khoa Ung bướu'),

  // Tầng 5
  KNT: taoBieuTuong('knt', 'Khoa Nội tổng quát'),
  KTM: taoBieuTuong('ktm', 'Khoa Tim mạch và Can thiệp tim mạch'),

  // Tầng 6
  KNK: taoBieuTuong('knk', 'Khoa Ngoại tổng hợp và Tạo hình thẩm mỹ'),
  KPH: taoBieuTuong('kph', 'Khoa Y học cổ truyền và Phục hồi chức năng'),

  // Tầng 7
  KMH: taoBieuTuong('kmh', 'Khoa Mắt - Tai mũi họng và Răng hàm mặt'),
  DNTNT: taoBieuTuong('dntnt', 'Đơn nguyên Thận nhân tạo'),

  // Tầng 8 & Tầng 9
  TDD: taoBieuTuong('tdd', 'Tổ Dinh dưỡng'),
  CTY: taoBieuTuong('cty', 'Công ty TNHH MTV Bệnh viện Đại học Nam Cần Thơ'),
  BTLCC: taoBieuTuong('btlcc', 'Ban Trợ lý cấp cao'),
};

const MAC_DINH_ICON: BieuTuongKhoaPhong = taoBieuTuong(
  'pcntt',
  'Khoa phòng Bệnh viện Đại học Nam Cần Thơ',
);

export function layIconKhoaPhong(maKhoaPhong: string): BieuTuongKhoaPhong {
  return MAP_ICON_KHOA_PHONG[maKhoaPhong] ?? MAC_DINH_ICON;
}

export interface BieuTuongKhoaPhong {
  /** Đường dẫn icon vector SVG Chế độ Sáng (nền trong suốt, nét tối + điểm nhấn xanh thương hiệu) */
  duongDanIcon: string;
  /** Đường dẫn icon vector SVG Chế độ Tối (nền trong suốt, nét sáng + điểm nhấn xanh thương hiệu) */
  duongDanIconDark: string;
  nhanNhom: string;
  /** Icon vector tách nền trong suốt — hiển thị trực tiếp trên nền trang, không khung nền xám */
  laIconTachNen?: boolean;
}

/** Ngưỡng kích thước (px) tự chọn bản Mini SVG (≤ 32px: menu, danh sách 16–24px & icon số lượng máy 20–32px) hay bản SVG đầy đủ (> 32px: thẻ 48–64px & sơ đồ 80–128px) */
export const NGUONG_ICON_MINI_PX = 32;

/** Biểu tượng máy tính vector SVG đầy đủ (dùng cho thẻ 48–64px & sơ đồ bệnh viện 80–128px) */
export const ICON_MAY_TINH_SO_DO = {
  light: '/brand/icon-thiet-bi/may-tinh-light.svg',
  dark: '/brand/icon-thiet-bi/may-tinh-dark.svg',
} as const;

/** Biểu tượng máy tính vector Mini SVG (vẽ riêng nét dày, dùng cho kích thước nhỏ 20–32px) */
export const ICON_MAY_TINH_MINI = {
  light: '/brand/icon-thiet-bi/mini/may-tinh-light.svg',
  dark: '/brand/icon-thiet-bi/mini/may-tinh-dark.svg',
} as const;

/** Biểu tượng trạng thái chưa có máy tính vector SVG đầy đủ (48–128px) */
export const ICON_CHUA_CO_MAY_TINH_SO_DO = {
  light: '/brand/icon-thiet-bi/chua-co-may-tinh-light.svg',
  dark: '/brand/icon-thiet-bi/chua-co-may-tinh-dark.svg',
} as const;

/** Biểu tượng trạng thái chưa có máy tính vector Mini SVG (20–32px) */
export const ICON_CHUA_CO_MAY_TINH_MINI = {
  light: '/brand/icon-thiet-bi/mini/chua-co-may-tinh-light.svg',
  dark: '/brand/icon-thiet-bi/mini/chua-co-may-tinh-dark.svg',
} as const;

/** Đường dẫn dự phòng giữ tương thích contract cho trạng thái chưa có máy tính */
export const ICON_CHUA_CO_MAY_TINH = ICON_CHUA_CO_MAY_TINH_SO_DO.light;

function taoBieuTuong(ma: string, nhanNhom: string): BieuTuongKhoaPhong {
  return {
    duongDanIcon: `/brand/icon-khoa-phong/light/${ma}.svg`,
    duongDanIconDark: `/brand/icon-khoa-phong/dark/${ma}.svg`,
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
  KKB: taoBieuTuong('kkb', 'Khu Khám 1'),
  QTM: taoBieuTuong('qtm', 'Trung tâm Thẩm mỹ'),
  QTN: taoBieuTuong('qtn', 'Quầy Tiếp nhận'),
  QDK: taoBieuTuong('qdk', 'Quầy Đăng ký - Tiếp nhận'),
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
  PCSKH: taoBieuTuong('pcskh', 'Phòng Chăm sóc khách hàng và Phát triển dịch vụ'),
  PKHDV: taoBieuTuong('pkhdv', 'Khu Phát triển dịch vụ (CSKH và PTDV)'),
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

/** Chuẩn hóa tên khoa phòng không dấu (bỏ ghi chú trong ngoặc đơn) để tra cứu dự phòng khi không có mã đơn vị */
function chuanHoaTenKhoaPhong(raw: string): string {
  return raw
    .replace(/\([^)]*\)/g, ' ')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

const TEN_CHUAN_SANG_MA_KHOA: ReadonlyMap<string, string> = (() => {
  const map = new Map<string, string>();
  for (const [ma, info] of Object.entries(MAP_ICON_KHOA_PHONG)) {
    map.set(chuanHoaTenKhoaPhong(info.nhanNhom), ma);
  }
  // Bổ sung biến thể tên thực tế trong CSDL (VD: "Quầy Tiếp nhập", "Phòng Công nghệ thông tin (IT)")
  map.set(chuanHoaTenKhoaPhong('Quầy Đăng ký'), 'QDK');
  map.set(chuanHoaTenKhoaPhong('Quầy Đăng ký - Tiếp nhận'), 'QDK');
  map.set(chuanHoaTenKhoaPhong('Quầy Tiếp nhập'), 'QDK');
  map.set(chuanHoaTenKhoaPhong('Quầy Tiếp nhận'), 'QDK');
  map.set(chuanHoaTenKhoaPhong('Phòng Công nghệ thông tin (IT)'), 'PCNTT');
  map.set(chuanHoaTenKhoaPhong('Trung tâm tiêm chủng'), 'TTTC');
  return map;
})();

export interface IconKhoaPhongMiniPair {
  light: string;
  dark: string;
}

/** Chọn đúng cặp SVG (Mini cho ≤ 32px, đầy đủ cho > 32px) cho 2 icon máy tính / chưa có máy tính */
export function layIconMayTinhTheoCo(coMay: boolean, size = 24): IconKhoaPhongMiniPair {
  const dungMini = size <= NGUONG_ICON_MINI_PX;
  if (coMay) {
    return dungMini ? ICON_MAY_TINH_MINI : ICON_MAY_TINH_SO_DO;
  }
  return dungMini ? ICON_CHUA_CO_MAY_TINH_MINI : ICON_CHUA_CO_MAY_TINH_SO_DO;
}

function timMaKhoaPhongChuan(
  maKhoaPhong?: string | null,
  tenKhoaPhong?: string | null,
): string | null {
  const maChuan = maKhoaPhong?.trim().toUpperCase();
  if (maChuan && maChuan in MAP_ICON_KHOA_PHONG) {
    return maChuan.toLowerCase();
  }
  if (tenKhoaPhong) {
    const tenChuan = chuanHoaTenKhoaPhong(tenKhoaPhong);
    const maKhop = TEN_CHUAN_SANG_MA_KHOA.get(tenChuan);
    if (maKhop) {
      return maKhop.toLowerCase();
    }
  }
  return null;
}

/**
 * Tra cứu cặp đường dẫn SVG Sáng/Tối tự chọn đúng biến thể theo kích thước hiển thị:
 * - `size <= 32`: bản Mini SVG (menu, danh sách 16–24px; icon nhỏ 20–32px)
 * - `size > 32`: bản SVG đầy đủ (thẻ khoa phòng 48–64px; sơ đồ bệnh viện 80–128px)
 */
export function layIconKhoaPhongTheoCo(
  maKhoaPhong?: string | null,
  tenKhoaPhong?: string | null,
  size = 20,
): IconKhoaPhongMiniPair | null {
  const ma = timMaKhoaPhongChuan(maKhoaPhong, tenKhoaPhong);
  if (!ma) return null;
  if (size <= NGUONG_ICON_MINI_PX) {
    return {
      light: `/brand/icon-khoa-phong/mini/light/${ma}.svg`,
      dark: `/brand/icon-khoa-phong/mini/dark/${ma}.svg`,
    };
  }
  return {
    light: `/brand/icon-khoa-phong/light/${ma}.svg`,
    dark: `/brand/icon-khoa-phong/dark/${ma}.svg`,
  };
}

/** Tra cứu cặp đường dẫn bộ 43 icon vector Mini 20×20 (Sáng/Tối) dùng cho menu, danh sách 16–24px */
export function layIconKhoaPhongMini(
  maKhoaPhong?: string | null,
  tenKhoaPhong?: string | null,
): IconKhoaPhongMiniPair | null {
  return layIconKhoaPhongTheoCo(maKhoaPhong, tenKhoaPhong, 20);
}

/** Giữ tương thích ngược contract cũ — trả về đường dẫn bản Mini chế độ Sáng */
export function layDuongDanIconKhoaPhongNetManh(
  maKhoaPhong?: string | null,
  tenKhoaPhong?: string | null,
): string | null {
  return layIconKhoaPhongMini(maKhoaPhong, tenKhoaPhong)?.light ?? null;
}

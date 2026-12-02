export interface BieuTuongKhoaPhong {
  duongDanIcon: string;
  nhanNhom: string;
}

const MAP_ICON_KHOA_PHONG: Record<string, BieuTuongKhoaPhong> = {
  // Tầng 1 (11 đơn vị — 11 icon độc bản)
  KCC: {
    duongDanIcon: '/brand/icons/bvdnc-cap-cuu.svg',
    nhanNhom: 'Khoa Cấp cứu - Hồi sức tích cực, chống độc',
  },
  CDHA: {
    duongDanIcon: '/brand/icons/bvdnc-cdha.svg',
    nhanNhom: 'Khoa Chẩn đoán hình ảnh',
  },
  KNS: {
    duongDanIcon: '/brand/icons/bvdnc-noi-soi.svg',
    nhanNhom: 'Khoa Thăm dò chức năng và Nội soi',
  },
  KKB: {
    duongDanIcon: '/brand/icons/bvdnc-kham-benh.svg',
    nhanNhom: 'Khoa Khám bệnh',
  },
  QTM: {
    duongDanIcon: '/brand/icons/bvdnc-tham-my.svg',
    nhanNhom: 'Trung tâm Thẩm mỹ',
  },
  TTTC: {
    duongDanIcon: '/brand/icons/bvdnc-tiem-chung.svg',
    nhanNhom: 'Trung tâm tiêm chủng',
  },
  QTN: {
    duongDanIcon: '/brand/icons/bvdnc-quay-tiep-nhan.svg',
    nhanNhom: 'Quầy Tiếp nhập',
  },
  QDK: {
    duongDanIcon: '/brand/icons/bvdnc-quay-dang-ky.svg',
    nhanNhom: 'Quầy Đăng ký',
  },
  QHD: {
    duongDanIcon: '/brand/icons/bvdnc-quay-huong-dan.svg',
    nhanNhom: 'Quầy Hướng dẫn',
  },
  QTHU: {
    duongDanIcon: '/brand/icons/bvdnc-quay-thu.svg',
    nhanNhom: 'Quầy Thu',
  },
  QPT: {
    duongDanIcon: '/brand/icons/bvdnc-quay-phat-thuoc.svg',
    nhanNhom: 'Quầy Phát thuốc',
  },

  // Tầng 2 (16 đơn vị — 16 icon độc bản)
  KK2: {
    duongDanIcon: '/brand/icons/bvdnc-khu-kham-2.svg',
    nhanNhom: 'Khu Khám 2',
  },
  KK3: {
    duongDanIcon: '/brand/icons/bvdnc-khu-kham-3.svg',
    nhanNhom: 'Khu Khám 3',
  },
  KRH: {
    duongDanIcon: '/brand/icons/bvdnc-nha-khoa.svg',
    nhanNhom: 'Trung tâm Nha Khoa',
  },
  PCNTT: {
    duongDanIcon: '/brand/icons/bvdnc-cntt.svg',
    nhanNhom: 'Phòng Công nghệ thông tin (IT)',
  },
  PTT: {
    duongDanIcon: '/brand/icons/bvdnc-truyen-thong.svg',
    nhanNhom: 'Phòng Truyền thông',
  },
  PKHTH: {
    duongDanIcon: '/brand/icons/bvdnc-ke-hoach.svg',
    nhanNhom: 'Phòng Kế hoạch tổng hợp',
  },
  PHCQT: {
    duongDanIcon: '/brand/icons/bvdnc-hanh-chinh.svg',
    nhanNhom: 'Phòng Tổ chức - Hành chính',
  },
  PQTTB: {
    duongDanIcon: '/brand/icons/bvdnc-thiet-bi.svg',
    nhanNhom: 'Phòng Quản trị thiết bị - Vật tư y tế',
  },
  PTCKT: {
    duongDanIcon: '/brand/icons/bvdnc-ke-toan.svg',
    nhanNhom: 'Phòng Tài chính - Kế toán',
  },
  PTTR: {
    duongDanIcon: '/brand/icons/bvdnc-thanh-tra.svg',
    nhanNhom: 'Ban Thanh tra - Kiểm tra',
  },
  PQLCL: {
    duongDanIcon: '/brand/icons/bvdnc-qlcl.svg',
    nhanNhom: 'Phòng Quản lý chất lượng',
  },
  PCSKH: {
    duongDanIcon: '/brand/icons/bvdnc-cskh.svg',
    nhanNhom: 'Phòng Chăm sóc khách hàng',
  },
  PKHDV: {
    duongDanIcon: '/brand/icons/bvdnc-phat-trien-dich-vu.svg',
    nhanNhom: 'Phòng Phát triển dịch vụ',
  },
  PDD: {
    duongDanIcon: '/brand/icons/bvdnc-dieu-duong.svg',
    nhanNhom: 'Phòng Điều dưỡng',
  },
  KXN: {
    duongDanIcon: '/brand/icons/bvdnc-xet-nghiem.svg',
    nhanNhom: 'Khoa Xét nghiệm',
  },
  PBGD: {
    duongDanIcon: '/brand/icons/bvdnc-lanh-dao.svg',
    nhanNhom: 'Ban Giám đốc',
  },

  // Tầng 3 (3 đơn vị — 3 icon độc bản)
  KDU: {
    duongDanIcon: '/brand/icons/bvdnc-duoc.svg',
    nhanNhom: 'Khoa Dược',
  },
  KSN: {
    duongDanIcon: '/brand/icons/bvdnc-san-phu-khoa.svg',
    nhanNhom: 'Khoa Sản phụ khoa',
  },
  KNH: {
    duongDanIcon: '/brand/icons/bvdnc-khoa-nhi.svg',
    nhanNhom: 'Khoa Nhi',
  },

  // Tầng 4 (3 đơn vị — 3 icon độc bản)
  KGM: {
    duongDanIcon: '/brand/icons/bvdnc-gay-me.svg',
    nhanNhom: 'Khoa Phẫu thuật - Gây mê hồi sức',
  },
  KKS: {
    duongDanIcon: '/brand/icons/bvdnc-kiem-soat-nhiem-khuan.svg',
    nhanNhom: 'Khoa Kiểm soát nhiễm khuẩn',
  },
  KUB: {
    duongDanIcon: '/brand/icons/bvdnc-ung-buou.svg',
    nhanNhom: 'Khoa Ung bướu',
  },

  // Tầng 5 (2 đơn vị — 2 icon độc bản)
  KNT: {
    duongDanIcon: '/brand/icons/bvdnc-noi-tong-quat.svg',
    nhanNhom: 'Khoa Nội tổng quát',
  },
  KTM: {
    duongDanIcon: '/brand/icons/bvdnc-tim-mach.svg',
    nhanNhom: 'Khoa Tim mạch và Can thiệp tim mạch',
  },

  // Tầng 6 (2 đơn vị — 2 icon độc bản)
  KNK: {
    duongDanIcon: '/brand/icons/bvdnc-ngoai-tong-hop.svg',
    nhanNhom: 'Khoa Ngoại tổng hợp và Tạo hình thẩm mỹ',
  },
  KPH: {
    duongDanIcon: '/brand/icons/bvdnc-yhct-phcn.svg',
    nhanNhom: 'Khoa Y học cổ truyền và Phục hồi chức năng',
  },

  // Tầng 7 (2 đơn vị — 2 icon độc bản)
  KMH: {
    duongDanIcon: '/brand/icons/bvdnc-mat-tmh.svg',
    nhanNhom: 'Khoa Mắt - Tai mũi họng và Răng hàm mặt',
  },
  DNTNT: {
    duongDanIcon: '/brand/icons/bvdnc-than-nhan-tao.svg',
    nhanNhom: 'Đơn nguyên Thận nhân tạo',
  },

  // Tầng 8 (1 đơn vị) & Tầng hầm (1 đơn vị)
  TDD: {
    duongDanIcon: '/brand/icons/bvdnc-dinh-duong.svg',
    nhanNhom: 'Tổ Dinh dưỡng',
  },
  BQTTN: {
    duongDanIcon: '/brand/icons/bvdnc-toa-nha.svg',
    nhanNhom: 'Ban Quản trị tòa nhà',
  },

  // Tầng 9 (2 đơn vị — 2 icon độc bản)
  CTY: {
    duongDanIcon: '/brand/icons/bvdnc-cong-ty.svg',
    nhanNhom: 'Công ty TNHH MTV Bệnh viện Đại học Nam Cần Thơ',
  },
  BTLCC: {
    duongDanIcon: '/brand/icons/bvdnc-tro-ly-cap-cao.svg',
    nhanNhom: 'Ban Trợ lý cấp cao',
  },
};

const MAC_DINH_ICON: BieuTuongKhoaPhong = {
  duongDanIcon: '/brand/icons/bvdnc-cntt.svg',
  nhanNhom: 'Khoa phòng Bệnh viện Đại học Nam Cần Thơ',
};

export function layIconKhoaPhong(maKhoaPhong: string): BieuTuongKhoaPhong {
  return MAP_ICON_KHOA_PHONG[maKhoaPhong] ?? MAC_DINH_ICON;
}

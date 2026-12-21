import { LoaiMayTinh } from '@prisma/client';

export type OsLoai = 'WIN11_HOME' | 'WIN11_PRO' | 'WIN10_PRO' | 'LINUX' | 'LINUX_MINT';

export interface MayTinhThucTeSeed {
  viTri: string;
  hostname: string;
  os: OsLoai;
  mainboard: string;
  cpu?: string;
  ramGb?: number;
  loaiMay?: LoaiMayTinh;
  kichHoat?: string;
  /** Chỉ gán cho các máy dùng IP cố định; để trống = IP tự động (DHCP) theo tầng 10.1.<tầng>.x */
  ipCoDinh?: string;
}

export interface PhongThucTeSeed {
  maSuffix: string;
  tenPhong: string;
  /** Ghi đè tầng thực tế nếu phòng đặt ở tầng khác tầng chính của khoa/đơn vị (VD: Quầy thu Trực đêm T1 thuộc PTCKT T2) */
  tang?: number;
  may: MayTinhThucTeSeed[];
}

export interface DonViThucTeSeed {
  ma: string;
  ten: string;
  tang: number;
  truongKhoa: string;
  phong: PhongThucTeSeed[];
}

export const OS_META: Record<
  OsLoai,
  { ten: string; kichHoatMacDinh: string }
> = {
  WIN11_HOME: {
    ten: 'Windows 11 Home',
    kichHoatMacDinh: 'Bản quyền DNC',
  },
  WIN11_PRO: {
    ten: 'Windows 11 Pro',
    kichHoatMacDinh: 'Bản quyền DNC',
  },
  WIN10_PRO: {
    ten: 'Windows 10 Pro',
    kichHoatMacDinh: 'Bản quyền DNC',
  },
  LINUX: {
    ten: 'Linux',
    kichHoatMacDinh: 'Mã nguồn mở',
  },
  LINUX_MINT: {
    ten: 'Linux Mint',
    kichHoatMacDinh: 'Mã nguồn mở',
  },
};

const MB_H510_E = 'MSI H510M PRO-E (MS-7D23)';
const MB_H510_B = 'MSI PRO H510M-B (MS-7E05)';
const MB_H510_B2 = 'MSI PRO H510M-B II (MS-7E05)';
const MB_H510_A = 'MSI H510M-A PRO (MS-7D22)';
const MB_H610_E = 'MSI PRO H610M-E DDR4 (MS-7D48)';
const MB_B760_E = 'MSI PRO B760M-E DDR4 (MS-7D48)';
const MB_B660_B = 'MSI B660M BOMBER DDR4 (MS-7D46)';
const MB_H410_VH = 'MSI H410M PRO-VH (MS-7C89)';
const MB_H310_VDH = 'MSI H310M PRO-VDH PLUS (MS-7C09)';
const MB_H510_PLUS = 'MSI H510M PLUS (MS-7D82)';
const MB_Z790_P = 'MSI PRO Z790-P WIFI (MS-7E06)';
const MB_GIGA_H410 = 'Gigabyte H410M H V3';
const MB_ASUS_H510 = 'ASUS PRIME H510M-K';
const MB_DELL = 'Dell OptiPlex 04YP6J';
const MB_OEM_MED = 'Bo mạch chuyên dụng theo máy hãng';

/**
 * Co cau thuc te 9 tang - 43 don vi - 254 may tinh Benh vien Dai hoc Nam Can Tho.
 * Luoc bo hoan toan khoa ban quyen Windows, ID dieu khien tu xa va ten/email ca nhan.
 */
export const DU_LIEU_9_TANG_BVDHNCT: DonViThucTeSeed[] = [
  // ==========================================================================
  // TANG HAM (1 don vi - 11 may)
  // ==========================================================================
  {
    ma: 'BQTTN',
    ten: 'Ban Quản trị tòa nhà',
    tang: 0,
    truongKhoa: 'Trưởng Ban Quản trị tòa nhà',
    phong: [
      {
        maSuffix: 'HC',
        tenPhong: 'Phòng Hành chính & Giám sát',
        may: [
          { viTri: 'Trưởng phòng', hostname: 'BQTTN-TP', os: 'WIN11_PRO', mainboard: MB_Z790_P },
          { viTri: 'Phó phòng (Hệ thống Camera)', hostname: 'BQTTN-CAM', os: 'WIN10_PRO', mainboard: MB_B760_E },
          { viTri: 'Hành chính 1', hostname: 'BQTTN-HC01', os: 'WIN10_PRO', mainboard: MB_H610_E },
          { viTri: 'Hành chính 2', hostname: 'BQTTN-HC02', os: 'WIN10_PRO', mainboard: MB_H610_E },
          { viTri: 'Hành chính 3', hostname: 'BQTTN-HC03', os: 'WIN10_PRO', mainboard: MB_H610_E },
          { viTri: 'Hành chính 4', hostname: 'BQTTN-HC04', os: 'LINUX', mainboard: MB_H510_E },
          { viTri: 'Hành chính 5', hostname: 'BQTTN-HC05', os: 'LINUX', mainboard: MB_H510_E },
        ],
      },
      {
        maSuffix: 'HT',
        tenPhong: 'Hệ thống Kỹ thuật tòa nhà',
        may: [
          { viTri: 'Hệ thống tòa nhà 1 (HVAC)', hostname: 'BQTTN-BMS01', os: 'WIN11_PRO', mainboard: MB_B760_E, kichHoat: 'Bản quyền OEM' },
          { viTri: 'Hệ thống tòa nhà 2 (XLNT)', hostname: 'BQTTN-BMS02', os: 'WIN10_PRO', mainboard: MB_B760_E, kichHoat: 'Bản quyền OEM' },
          { viTri: 'Hệ thống chuyển mẫu bệnh phẩm', hostname: 'BQTTN-MAU', os: 'WIN10_PRO', mainboard: MB_OEM_MED, kichHoat: 'Máy hãng chuyên dụng' },
          { viTri: 'Hệ thống báo gọi y tá', hostname: 'BQTTN-NURSE', os: 'WIN10_PRO', mainboard: MB_H610_E },
        ],
      },
    ],
  },

  // ==========================================================================
  // TANG 1 (11 don vi - 54 may)
  // ==========================================================================
  {
    ma: 'KCC',
    ten: 'Khoa Cấp cứu - Hồi sức tích cực, chống độc',
    tang: 1,
    truongKhoa: 'Phụ trách Khoa Cấp cứu - HSTCCĐ',
    phong: [
      {
        maSuffix: 'TN',
        tenPhong: 'Tiếp nhận & Phân loại Cấp cứu',
        may: [
          { viTri: 'Tiếp nhận 1', hostname: 'KCC-QTN', os: 'WIN11_HOME', mainboard: MB_H510_E },
          { viTri: 'Quầy cấp cứu 1', hostname: 'KCC-Q01', os: 'WIN11_HOME', mainboard: MB_H510_E },
          { viTri: 'Quầy cấp cứu 2', hostname: 'KCC-Q02', os: 'WIN11_HOME', mainboard: MB_H510_E },
          { viTri: 'Quầy cấp cứu 3', hostname: 'KCC-Q03', os: 'WIN11_HOME', mainboard: MB_H510_E },
          { viTri: 'Quầy cấp cứu 4', hostname: 'KCC-Q04', os: 'WIN11_HOME', mainboard: MB_H510_E },
        ],
      },
      {
        maSuffix: 'ICU',
        tenPhong: 'Khu Hồi sức tích cực (ICU)',
        may: [
          { viTri: 'ICU 1', hostname: 'KCC-ICU01', os: 'WIN11_HOME', mainboard: MB_H610_E },
          { viTri: 'ICU 2', hostname: 'KCC-ICU02', os: 'WIN11_HOME', mainboard: MB_H510_B2 },
          { viTri: 'ICU 3', hostname: 'KCC-ICU03', os: 'WIN11_HOME', mainboard: MB_H510_B2 },
        ],
      },
    ],
  },
  {
    ma: 'CDHA',
    ten: 'Khoa Chẩn đoán hình ảnh',
    tang: 1,
    truongKhoa: 'Phụ trách Khoa Chẩn đoán hình ảnh',
    phong: [
      {
        maSuffix: 'HC',
        tenPhong: 'Phòng Hành chính',
        may: [
          { viTri: 'Hành chính 1', hostname: 'KCDHA-HC01', os: 'WIN11_HOME', mainboard: MB_H510_E },
        ],
      },
      {
        maSuffix: 'NGOAI',
        tenPhong: 'Khu Chẩn đoán hình ảnh (X-Quang, CT, MRI & eFilm)',
        may: [
          { viTri: 'Máy eFilm 1', hostname: 'KHOACDHA-W1', os: 'WIN10_PRO', mainboard: MB_GIGA_H410, cpu: 'Intel Core i5-10400 @ 2.90GHz', ipCoDinh: '10.1.1.15' },
          { viTri: 'Máy eFilm 2', hostname: 'KHOACDHA-W2', os: 'WIN10_PRO', mainboard: MB_H510_A, ipCoDinh: '10.1.1.16' },
          { viTri: 'Phòng X-Quang & CT', hostname: 'KCDHA-XQ01', os: 'WIN10_PRO', mainboard: MB_H610_E, cpu: 'Intel Core i5-10400 @ 2.90GHz' },
        ],
      },
      {
        maSuffix: 'SA',
        tenPhong: 'Khu Siêu âm (Quầy tiếp nhận & Siêu âm 1, 2, 5)',
        may: [
          { viTri: 'Quầy tiếp nhận siêu âm 1', hostname: 'KCDHA-QTN1', os: 'WIN11_HOME', mainboard: MB_H510_E },
          { viTri: 'Quầy tiếp nhận siêu âm 2', hostname: 'KCDHA-QTN2', os: 'WIN11_HOME', mainboard: MB_H510_E },
          { viTri: 'Phòng Siêu âm 1', hostname: 'KCDHA-SA01', os: 'WIN11_HOME', mainboard: MB_H510_E },
          { viTri: 'Phòng Siêu âm 2', hostname: 'KCDHA-SA02', os: 'WIN11_HOME', mainboard: MB_H510_B },
          { viTri: 'Phòng Siêu âm 5', hostname: 'KCDHA-SA05', os: 'WIN11_HOME', mainboard: MB_H510_E },
        ],
      },
    ],
  },
  {
    ma: 'KNS',
    ten: 'Khoa Thăm dò chức năng và Nội soi',
    tang: 1,
    truongKhoa: 'Phụ trách Khoa TDCN & Nội soi',
    phong: [
      {
        maSuffix: 'PK',
        tenPhong: 'Phòng khám 43, 44, 45, 46',
        may: [
          { viTri: 'Phòng 43', hostname: 'KKB-P43', os: 'WIN11_HOME', mainboard: MB_H510_E },
          { viTri: 'Phòng 44', hostname: 'KKB-P44', os: 'WIN11_HOME', mainboard: MB_H510_B },
          { viTri: 'Phòng 45', hostname: 'KKB-P45', os: 'WIN11_HOME', mainboard: MB_H510_A },
          { viTri: 'Phòng 46', hostname: 'KBB-P46', os: 'WIN11_HOME', mainboard: MB_H510_A },
        ],
      },
      {
        maSuffix: 'TDCN',
        tenPhong: 'Phòng Điện tim & Điện cơ',
        may: [
          { viTri: 'Phòng Điện tim', hostname: 'KKB-PDT', os: 'WIN11_HOME', mainboard: MB_H510_E },
          { viTri: 'Phòng Điện cơ', hostname: 'KNS-DC', os: 'WIN11_HOME', mainboard: MB_H510_E },
        ],
      },
      {
        maSuffix: 'NS',
        tenPhong: 'Khu Nội soi (Quầy tiếp nhận & 2 Phòng Nội soi)',
        may: [
          { viTri: 'Quầy tiếp nhận Nội soi', hostname: 'KTDCN-NB', os: 'WIN11_HOME', mainboard: MB_H510_E },
          { viTri: 'Phòng Nội soi 1', hostname: 'KTDCN-PNS1', os: 'WIN11_HOME', mainboard: MB_B660_B },
          {
            viTri: 'Phòng Nội soi 2',
            hostname: 'KTDCN-PNS2',
            os: 'WIN10_PRO',
            mainboard: MB_OEM_MED,
            kichHoat: 'Máy hãng chuyên dụng',
          },
        ],
      },
    ],
  },
  {
    ma: 'KKB',
    ten: 'Khoa Khám bệnh',
    tang: 1,
    truongKhoa: 'Phụ trách Khoa Khám bệnh',
    phong: [
      {
        maSuffix: 'SH',
        tenPhong: 'Bàn sinh hiệu & Niệu dòng đồ (Khu 1)',
        may: [
          { viTri: 'Bàn đo sinh hiệu Tầng 1', hostname: 'KKB-QTNK1', os: 'WIN11_HOME', mainboard: MB_H510_B },
          {
            viTri: 'Phòng Niệu dòng đồ',
            hostname: 'KKB-NDD',
            os: 'WIN11_HOME',
            mainboard: MB_H510_E,
            loaiMay: LoaiMayTinh.MINI_PC,
          },
        ],
      },
      {
        maSuffix: 'PK1',
        tenPhong: 'Phòng khám Khu 1 (Phòng 1, 4–8)',
        may: [
          { viTri: 'Phòng 1', hostname: 'KKB-P01', os: 'WIN11_HOME', mainboard: MB_H510_E },
          { viTri: 'Phòng 4', hostname: 'KKB-P04', os: 'WIN11_HOME', mainboard: MB_H510_E },
          { viTri: 'Phòng 5', hostname: 'KKB-P05', os: 'WIN11_HOME', mainboard: MB_H510_E },
          { viTri: 'Phòng 6', hostname: 'KKB-P06', os: 'WIN11_HOME', mainboard: MB_H510_E },
          { viTri: 'Phòng 7', hostname: 'KKB-P07', os: 'WIN11_HOME', mainboard: MB_H510_E },
          { viTri: 'Phòng 8', hostname: 'KKB-P08', os: 'WIN11_HOME', mainboard: MB_H510_E },
        ],
      },
    ],
  },
  {
    ma: 'QTM',
    ten: 'Trung tâm Thẩm mỹ',
    tang: 1,
    truongKhoa: 'Phụ trách Trung tâm Thẩm mỹ',
    phong: [
      {
        maSuffix: 'T1',
        tenPhong: 'Quầy tiếp nhận Thẩm mỹ Tầng 1',
        may: [
          { viTri: 'Quầy tiếp nhận Thẩm mỹ Tầng 1', hostname: 'TTTM-QTN1', os: 'LINUX', mainboard: MB_H510_B },
        ],
      },
      {
        maSuffix: 'TM',
        tenPhong: 'Quầy Trung tâm Thẩm mỹ',
        may: [
          { viTri: 'Quầy Thẩm mỹ 1', hostname: 'TTTM-Q01', os: 'WIN11_HOME', mainboard: MB_H510_B },
          { viTri: 'Quầy Thẩm mỹ 2', hostname: 'TTTM-Q02', os: 'WIN11_HOME', mainboard: MB_H510_B },
          { viTri: 'Quầy Thẩm mỹ 3', hostname: 'TTTM-Q03', os: 'WIN11_HOME', mainboard: MB_H510_B },
        ],
      },
    ],
  },
  {
    ma: 'TTTC',
    ten: 'Trung tâm tiêm chủng',
    tang: 1,
    truongKhoa: 'Phụ trách Trung tâm tiêm chủng',
    phong: [
      {
        maSuffix: '01',
        tenPhong: 'Quầy & Phòng khám sàng lọc',
        may: [
          { viTri: 'Quầy tiêm chủng', hostname: 'TTTC-QTN', os: 'WIN11_HOME', mainboard: MB_H510_E },
          { viTri: 'Phòng khám tiêm chủng', hostname: 'TTTC-PK', os: 'WIN11_HOME', mainboard: MB_H510_E },
        ],
      },
    ],
  },
  {
    ma: 'QHD',
    ten: 'Quầy Hướng dẫn',
    tang: 1,
    truongKhoa: 'Tổ trưởng Quầy Hướng dẫn',
    phong: [
      {
        maSuffix: '01',
        tenPhong: 'Quầy Hướng dẫn Tầng 1',
        may: [
          { viTri: 'Quầy Hướng dẫn 1', hostname: 'PCSKH-HD01', os: 'LINUX', mainboard: MB_H510_A },
          { viTri: 'Quầy Hướng dẫn 2', hostname: 'PCSKH-HD02', os: 'WIN11_HOME', mainboard: MB_H510_A },
        ],
      },
    ],
  },
  {
    ma: 'QTHU',
    ten: 'Quầy Thu',
    tang: 1,
    truongKhoa: 'Tổ trưởng Quầy Thu tiền',
    phong: [
      {
        maSuffix: '01',
        tenPhong: 'Quầy Thu tiền Tầng 1',
        may: [
          { viTri: 'Quầy thu Tầng 1-1', hostname: 'PKT-BHYT01', os: 'WIN11_HOME', mainboard: MB_H510_E },
          { viTri: 'Quầy thu Tầng 1-2', hostname: 'PKT-BHYT02', os: 'WIN11_HOME', mainboard: MB_H510_B },
          { viTri: 'Quầy thu Tầng 1-3', hostname: 'PKT-BHYT03', os: 'WIN11_HOME', mainboard: MB_H510_E },
          { viTri: 'Quầy thu Tầng 1-4', hostname: 'PKT-BHYT04', os: 'WIN11_HOME', mainboard: MB_H510_E },
        ],
      },
    ],
  },
  {
    ma: 'QDK',
    ten: 'Quầy Đăng ký',
    tang: 1,
    truongKhoa: 'Tổ trưởng Quầy Đăng ký',
    phong: [
      {
        maSuffix: '01',
        tenPhong: 'Quầy Đăng ký Tầng 1',
        may: [
          { viTri: 'Quầy Đăng ký 1', hostname: 'QDK-01', os: 'WIN11_HOME', mainboard: MB_H510_B2, ipCoDinh: '10.1.1.44' },
          { viTri: 'Quầy Đăng ký 2', hostname: 'QDK-02', os: 'WIN11_HOME', mainboard: MB_H510_E },
          { viTri: 'Quầy Đăng ký 3', hostname: 'QDK-03', os: 'WIN11_HOME', mainboard: MB_H510_E },
          { viTri: 'Quầy Đăng ký 4', hostname: 'QDK-Q04', os: 'WIN11_HOME', mainboard: MB_H510_E },
        ],
      },
    ],
  },
  {
    ma: 'QTN',
    ten: 'Quầy Tiếp nhập',
    tang: 1,
    truongKhoa: 'Tổ trưởng Quầy Tiếp nhập',
    phong: [
      {
        maSuffix: '01',
        tenPhong: 'Quầy Tiếp nhập mở rộng Tầng 1',
        may: [
          { viTri: 'Quầy Tiếp nhập 1 (ĐK 5)', hostname: 'QDK-05', os: 'WIN11_HOME', mainboard: MB_H510_E, ipCoDinh: '10.1.1.42' },
          { viTri: 'Quầy Tiếp nhập 2 (ĐK 6)', hostname: 'BVNCT-Q6', os: 'WIN11_HOME', mainboard: MB_H510_A, ipCoDinh: '10.1.1.45' },
        ],
      },
    ],
  },
  {
    ma: 'QPT',
    ten: 'Quầy Phát thuốc',
    tang: 1,
    truongKhoa: 'Dược sĩ phụ trách Quầy Phát thuốc',
    phong: [
      {
        maSuffix: '01',
        tenPhong: 'Quầy Phát thuốc & Thu Dược BHYT',
        may: [
          { viTri: 'Quầy Dược Tầng 1-1', hostname: 'DUOC-Q01', os: 'WIN11_HOME', mainboard: MB_H510_E },
          { viTri: 'Quầy Dược Tầng 1-2', hostname: 'DUOC-Q02', os: 'WIN11_HOME', mainboard: MB_H510_E },
          { viTri: 'Quầy thu Dược - BHYT', hostname: 'PTCKT-QDUOC', os: 'WIN11_HOME', mainboard: MB_H510_A },
        ],
      },
      {
        maSuffix: 'TVD',
        tenPhong: 'P. Tư vấn Dược | Nhà thuốc BV',
        may: [
          { viTri: 'P. Tư vấn Dược 1', hostname: 'DUOC-TVD01', os: 'WIN11_HOME', mainboard: MB_H510_E },
          { viTri: 'P. Tư vấn Dược 2', hostname: 'DUOC-TVD02', os: 'WIN11_HOME', mainboard: MB_H510_E },
        ],
      },
    ],
  },

  // ==========================================================================
  // TANG 2 (16 don vi - 119 may)
  // ==========================================================================
  {
    ma: 'KK2',
    ten: 'Khu Khám 2',
    tang: 2,
    truongKhoa: 'Phụ trách Khu Khám 2',
    phong: [
      {
        maSuffix: 'SH',
        tenPhong: 'Bàn đo sinh hiệu Tầng 2',
        may: [
          { viTri: 'Bàn đo sinh hiệu Tầng 2-1', hostname: 'KKB-QTNK2', os: 'WIN11_HOME', mainboard: MB_H510_E },
        ],
      },
      {
        maSuffix: 'PK',
        tenPhong: 'Phòng khám 9–37',
        may: [
          { viTri: 'Phòng 9', hostname: 'KKB-PK09', os: 'WIN11_HOME', mainboard: MB_H510_A },
          { viTri: 'Phòng 10-1', hostname: 'KKB-P10-SOI', os: 'WIN11_HOME', mainboard: MB_GIGA_H410, ipCoDinh: '10.1.2.47' },
          { viTri: 'Phòng 10-2', hostname: 'KKB-P10-02', os: 'WIN11_HOME', mainboard: MB_H510_E },
          { viTri: 'Phòng 11-1', hostname: 'KKB-P11', os: 'WIN11_HOME', mainboard: MB_H510_E },
          { viTri: 'Phòng 11-2', hostname: 'KKB-P11-02', os: 'WIN11_HOME', mainboard: MB_H510_E },
          { viTri: 'Phòng 12A', hostname: 'KKB-P12A', os: 'WIN11_HOME', mainboard: MB_H510_E, ipCoDinh: '10.1.2.4' },
          { viTri: 'Phòng 14', hostname: 'KKB-P14', os: 'WIN11_HOME', mainboard: MB_H610_E },
          { viTri: 'Phòng 16', hostname: 'KKB-PK16', os: 'WIN11_HOME', mainboard: MB_H510_E },
          { viTri: 'Phòng 17', hostname: 'KKB-P17', os: 'WIN11_HOME', mainboard: MB_H510_E },
          { viTri: 'Phòng 37', hostname: 'KKB-P37', os: 'WIN11_HOME', mainboard: MB_H510_A },
        ],
      },
      {
        maSuffix: 'VIP',
        tenPhong: 'Khu Phòng VIP 1–6',
        may: [
          { viTri: 'Phòng VIP 1', hostname: 'KKB-VIP01', os: 'WIN11_HOME', mainboard: MB_H510_E },
          { viTri: 'Phòng VIP 2', hostname: 'KKB-VIP02', os: 'WIN11_HOME', mainboard: MB_H510_E },
          { viTri: 'Phòng VIP 3', hostname: 'KKB-VIP03', os: 'WIN11_HOME', mainboard: MB_H510_E },
          { viTri: 'Phòng VIP 4', hostname: 'KKB-VIP04', os: 'WIN11_HOME', mainboard: MB_H610_E },
          { viTri: 'Phòng VIP 5', hostname: 'KKB-VIP05', os: 'WIN11_HOME', mainboard: MB_H510_B },
          { viTri: 'Phòng VIP 6', hostname: 'KKB-VIP06', os: 'WIN11_HOME', mainboard: MB_H510_A },
        ],
      },
    ],
  },
  {
    ma: 'KK3',
    ten: 'Khu Khám 3',
    tang: 2,
    truongKhoa: 'Phụ trách Khu Khám 3',
    phong: [
      {
        maSuffix: 'SH',
        tenPhong: 'Bàn đo sinh hiệu Khu 3',
        may: [
          { viTri: 'Bàn đo sinh hiệu Tầng 2-2', hostname: 'KKB-QTNK03', os: 'WIN11_HOME', mainboard: MB_H510_B },
          { viTri: 'Bàn sinh hiệu gần Xét nghiệm', hostname: 'KKB-TN2-KK3', os: 'WIN11_HOME', mainboard: MB_H610_E },
          { viTri: 'Phòng sinh hiệu kế P.19', hostname: 'KKB-TN-KK3', os: 'WIN11_HOME', mainboard: MB_H510_E },
        ],
      },
      {
        maSuffix: 'P19',
        tenPhong: 'Phòng khám 19–28',
        may: [
          { viTri: 'Phòng 19', hostname: 'KKB-P19', os: 'WIN11_HOME', mainboard: MB_H510_E },
          { viTri: 'Phòng 20', hostname: 'KKB-P20', os: 'WIN11_HOME', mainboard: MB_H510_E },
          { viTri: 'Phòng 21', hostname: 'KKB-P21', os: 'WIN11_HOME', mainboard: MB_H510_E },
          { viTri: 'Phòng 22', hostname: 'KKB-P22', os: 'WIN11_HOME', mainboard: MB_H510_E },
          { viTri: 'Phòng 23', hostname: 'KKB-PK23', os: 'WIN11_HOME', mainboard: MB_H510_E },
          { viTri: 'Phòng 24', hostname: 'KKB-P24', os: 'WIN11_HOME', mainboard: MB_H510_B },
          { viTri: 'Phòng 25', hostname: 'KKB-P25', os: 'WIN11_HOME', mainboard: MB_H610_E },
          { viTri: 'Phòng 26', hostname: 'KKB-P26', os: 'WIN11_HOME', mainboard: MB_H510_E },
          { viTri: 'Phòng 27', hostname: 'KKB-P27', os: 'WIN11_HOME', mainboard: MB_H510_B },
          { viTri: 'Phòng 28', hostname: 'KKB-P28', os: 'WIN11_HOME', mainboard: MB_H510_B },
        ],
      },
      {
        maSuffix: 'P29',
        tenPhong: 'Phòng khám 29–36',
        may: [
          { viTri: 'Phòng 29 (Soi cổ tử cung)', hostname: 'KKB-P29-COL', os: 'WIN10_PRO', mainboard: MB_H510_E },
          { viTri: 'Phòng 30', hostname: 'KKB-P30', os: 'WIN11_HOME', mainboard: MB_H510_E },
          { viTri: 'Phòng 32', hostname: 'KKB-P32', os: 'WIN11_HOME', mainboard: MB_H510_B },
          { viTri: 'Phòng 33', hostname: 'KKB-P33', os: 'WIN11_HOME', mainboard: MB_H510_A },
          { viTri: 'Phòng 34', hostname: 'KKB-P34', os: 'WIN11_HOME', mainboard: MB_H510_B },
          { viTri: 'Phòng 35', hostname: 'KKB-P35', os: 'WIN11_HOME', mainboard: MB_H510_E },
          { viTri: 'Phòng 36', hostname: 'KKB-P36', os: 'WIN11_HOME', mainboard: MB_H510_E },
        ],
      },
    ],
  },
  {
    ma: 'KRH',
    ten: 'Trung tâm Nha Khoa',
    tang: 2,
    truongKhoa: 'Phụ trách Trung tâm Nha Khoa',
    phong: [
      {
        maSuffix: '01',
        tenPhong: 'Quầy & 3 Phòng khám Nha',
        may: [
          { viTri: 'Quầy Nha 1', hostname: 'KLCK-QTN', os: 'WIN11_HOME', mainboard: MB_H510_E },
          { viTri: 'Phòng khám 1 (SIDEXIS)', hostname: 'TTNK-PK1', os: 'WIN11_HOME', mainboard: MB_H510_E, ipCoDinh: '10.1.2.29' },
          { viTri: 'Phòng khám 2', hostname: 'TTNK-PK2', os: 'WIN11_HOME', mainboard: MB_H610_E },
          { viTri: 'Phòng khám 3', hostname: 'TTNK-PK3', os: 'WIN11_HOME', mainboard: MB_H510_PLUS },
        ],
      },
    ],
  },
  {
    ma: 'PCNTT',
    ten: 'Phòng Công nghệ thông tin (IT)',
    tang: 2,
    truongKhoa: 'Trưởng Phòng CNTT',
    phong: [
      {
        maSuffix: '01',
        tenPhong: 'Phòng Điều hành & Kỹ thuật CNTT',
        may: [
          { viTri: 'Phó phòng 1', hostname: 'CNTT-PP01', os: 'LINUX', mainboard: MB_B760_E, cpu: 'Intel Core i5-10400 @ 2.90GHz' },
          { viTri: 'Phó phòng 2', hostname: 'CNTT-PP02', os: 'WIN10_PRO', mainboard: MB_B760_E, cpu: 'Intel Core i5-10400 @ 2.90GHz' },
          { viTri: 'Hành chính 1', hostname: 'CNTT-HC01', os: 'WIN10_PRO', mainboard: MB_H610_E, cpu: 'Intel Core i5-10400 @ 2.90GHz' },
          { viTri: 'Hành chính 2', hostname: 'CNTT-HC02', os: 'WIN10_PRO', mainboard: MB_H610_E, cpu: 'Intel Core i5-10400 @ 2.90GHz' },
          { viTri: 'Hành chính 3', hostname: 'CNTT-HC03', os: 'LINUX', mainboard: MB_H610_E, cpu: 'Intel Core i5-10400 @ 2.90GHz' },
          { viTri: 'Hành chính 4', hostname: 'CNTT-HC04', os: 'LINUX', mainboard: MB_H610_E, cpu: 'Intel Core i5-10400 @ 2.90GHz' },
        ],
      },
      {
        maSuffix: 'KIOSK',
        tenPhong: 'Hệ thống Kiosk & Mini PC',
        may: [
          { viTri: 'Mini PC Kiosk thông tin', hostname: 'CNTT-KIOSK01', os: 'LINUX', mainboard: MB_H510_E, loaiMay: LoaiMayTinh.MINI_PC },
          { viTri: 'Mini PC dự phòng', hostname: 'CNTT-MINI02', os: 'LINUX', mainboard: MB_H510_E, loaiMay: LoaiMayTinh.MINI_PC },
          { viTri: 'Kiosk bốc số', hostname: 'CNTT-KIOSKBS', os: 'WIN11_HOME', mainboard: MB_H510_E, loaiMay: LoaiMayTinh.MINI_PC },
        ],
      },
      {
        maSuffix: 'PHOP2',
        tenPhong: 'Phòng họp Tầng 2',
        may: [
          { viTri: 'Màn hình trình chiếu Phòng họp Tầng 2', hostname: 'CNTT-PHOP2', os: 'WIN10_PRO', mainboard: MB_H610_E, cpu: 'Intel Core i5-10400 @ 2.90GHz' },
        ],
      },
    ],
  },
  {
    ma: 'PTT',
    ten: 'Phòng Truyền thông',
    tang: 2,
    truongKhoa: 'Trưởng Phòng Truyền thông',
    phong: [
      {
        maSuffix: '01',
        tenPhong: 'Phòng Truyền thông',
        may: [
          { viTri: 'Trưởng phòng', hostname: 'PTT-TP', os: 'LINUX', mainboard: MB_B760_E },
          { viTri: 'Phó phòng', hostname: 'PTT-PP', os: 'WIN11_HOME', mainboard: MB_H510_E, ipCoDinh: '10.1.2.34' },
          { viTri: 'Máy thiết kế 1', hostname: 'PTT-M01', os: 'WIN11_HOME', mainboard: MB_B760_E, ipCoDinh: '10.1.2.32' },
          { viTri: 'Máy thiết kế 2', hostname: 'PTT-M02', os: 'WIN11_HOME', mainboard: MB_B760_E, ipCoDinh: '10.1.2.33' },
          { viTri: 'Máy chiếu TV Truyền thông', hostname: 'PTT-M03', os: 'WIN11_HOME', mainboard: MB_H510_E, ipCoDinh: '10.1.2.24' },
        ],
      },
    ],
  },
  {
    ma: 'PKHTH',
    ten: 'Phòng Kế hoạch tổng hợp',
    tang: 2,
    truongKhoa: 'Trưởng Phòng Kế hoạch tổng hợp',
    phong: [
      {
        maSuffix: 'HC',
        tenPhong: 'Phòng Hành chính KHTH',
        may: [
          { viTri: 'Phó phòng', hostname: 'PKHTH-TP', os: 'WIN11_HOME', mainboard: MB_H510_E },
          { viTri: 'Hành chính 1', hostname: 'PKHTH-B01', os: 'WIN11_HOME', mainboard: MB_H510_E, ipCoDinh: '10.1.2.28' },
          { viTri: 'Hành chính 2', hostname: 'PKHTH-MAY01', os: 'WIN11_HOME', mainboard: MB_H510_E },
          { viTri: 'Hành chính 3', hostname: 'PKHTH-HC03', os: 'LINUX', mainboard: MB_H510_E },
          { viTri: 'Hành chính 4', hostname: 'PKHTH-HC04', os: 'LINUX', mainboard: MB_H510_E },
          { viTri: 'Hành chính 5', hostname: 'PKHTH-HC05', os: 'LINUX', mainboard: MB_H510_E },
        ],
      },
      {
        maSuffix: 'KHO',
        tenPhong: 'Kho hồ sơ lưu trữ',
        may: [
          { viTri: 'Kho lưu trữ', hostname: 'PKHTH-KHO', os: 'LINUX', mainboard: MB_H510_E },
        ],
      },
    ],
  },
  {
    ma: 'PHCQT',
    ten: 'Phòng Tổ chức - Hành chính',
    tang: 2,
    truongKhoa: 'Trưởng Phòng Tổ chức - Hành chính',
    phong: [
      {
        maSuffix: '01',
        tenPhong: 'Phòng Tổ chức - Hành chính',
        may: [
          { viTri: 'Phó phòng', hostname: 'TCHC-PP', os: 'LINUX', mainboard: MB_H510_E },
          { viTri: 'Hành chính 1', hostname: 'TCHC-HC01', os: 'WIN11_HOME', mainboard: MB_H510_E, ipCoDinh: '10.1.2.8' },
          { viTri: 'Hành chính 2', hostname: 'TCHC-HC02', os: 'LINUX', mainboard: MB_H510_E },
          { viTri: 'Hành chính 3', hostname: 'TCHC-HC03', os: 'LINUX', mainboard: MB_H510_E },
        ],
      },
    ],
  },
  {
    ma: 'PQTTB',
    ten: 'Phòng Quản trị thiết bị - Vật tư y tế',
    tang: 2,
    truongKhoa: 'Trưởng Phòng Quản trị thiết bị - VTYT',
    phong: [
      {
        maSuffix: 'HC',
        tenPhong: 'Phòng Hành chính Thiết bị',
        may: [
          { viTri: 'Trưởng phòng', hostname: 'PQTTB-TP', os: 'LINUX', mainboard: MB_H510_E },
          { viTri: 'Phó phòng', hostname: 'PQTTB-PP', os: 'WIN11_HOME', mainboard: MB_H410_VH },
          { viTri: 'Hành chính 1', hostname: 'PQTTB-HC01', os: 'LINUX', mainboard: MB_H510_E },
          { viTri: 'Hành chính 2', hostname: 'PQTTB-HC02', os: 'LINUX', mainboard: MB_H510_E },
          { viTri: 'Hành chính 3', hostname: 'PQTTB-HC03', os: 'WIN11_HOME', mainboard: MB_H510_E },
          { viTri: 'Hành chính 4', hostname: 'PQTTB-HC04', os: 'WIN11_HOME', mainboard: MB_H310_VDH },
          { viTri: 'Hành chính 5', hostname: 'PQTTB-HC05', os: 'LINUX', mainboard: MB_H510_E },
          { viTri: 'Hành chính 6', hostname: 'PQTTB-HC06', os: 'LINUX', mainboard: MB_H510_E },
        ],
      },
      {
        maSuffix: 'KHO',
        tenPhong: 'Kho Vật tư y tế',
        may: [
          { viTri: 'Kho VTYT', hostname: 'PQTTB-KHO', os: 'LINUX', mainboard: MB_H510_E },
        ],
      },
    ],
  },
  {
    ma: 'PTCKT',
    ten: 'Phòng Tài chính - Kế toán',
    tang: 2,
    truongKhoa: 'Trưởng Phòng Tài chính - Kế toán',
    phong: [
      {
        maSuffix: 'HC',
        tenPhong: 'Phòng Kế toán tổng hợp',
        may: [
          { viTri: 'Trưởng phòng', hostname: 'PTCKT-TP', os: 'WIN11_HOME', mainboard: MB_H510_E },
          { viTri: 'Phó phòng', hostname: 'PTCKT-PP', os: 'WIN10_PRO', mainboard: MB_H510_E, kichHoat: 'Bản quyền OEM' },
          { viTri: 'Hành chính 1', hostname: 'PTCKT-HC01', os: 'WIN11_HOME', mainboard: MB_H510_E, ipCoDinh: '10.1.2.13' },
          { viTri: 'Hành chính 2', hostname: 'PTCKT-HC02', os: 'WIN11_HOME', mainboard: MB_H510_A, ipCoDinh: '10.1.2.14' },
          { viTri: 'Hành chính 3', hostname: 'PTCKT-HC03', os: 'LINUX_MINT', mainboard: MB_H510_E },
          { viTri: 'Hành chính 4', hostname: 'PTCKT-HC04', os: 'LINUX', mainboard: MB_H510_E },
          { viTri: 'Hành chính 5', hostname: 'PTCKT-HC05', os: 'WIN11_HOME', mainboard: MB_H510_E, ipCoDinh: '10.1.2.21' },
          { viTri: 'Hành chính 6', hostname: 'PTCKT-HC06', os: 'LINUX', mainboard: MB_H510_E },
        ],
      },
      {
        maSuffix: 'QT2',
        tenPhong: 'Quầy thu Tầng 2',
        may: [
          { viTri: 'Quầy thu Tầng 2-1', hostname: 'QTT-2-1', os: 'WIN11_HOME', mainboard: MB_H510_E },
          { viTri: 'Quầy thu Tầng 2-2', hostname: 'QTT-2-2', os: 'LINUX', mainboard: MB_H510_E },
          { viTri: 'Quầy thu Tầng 2-3', hostname: 'QTT-2-3', os: 'LINUX', mainboard: MB_H510_E },
        ],
      },
      {
        maSuffix: 'DEM',
        tenPhong: 'Quầy thu Trực đêm',
        tang: 1,
        may: [
          { viTri: 'Quầy thu Trực đêm 1', hostname: 'QTT-DEM1', os: 'WIN11_HOME', mainboard: MB_H510_E },
          { viTri: 'Quầy thu Trực đêm 2', hostname: 'QTT-DEM2', os: 'WIN11_HOME', mainboard: MB_H510_E },
        ],
      },
    ],
  },
  {
    ma: 'PTTR',
    ten: 'Ban Thanh tra - Kiểm tra',
    tang: 2,
    truongKhoa: 'Trưởng Ban Thanh tra - Kiểm tra',
    phong: [
      {
        maSuffix: '01',
        tenPhong: 'Phòng Thanh tra - Kiểm tra',
        may: [
          { viTri: 'Trưởng phòng', hostname: 'BTT-TP', os: 'WIN11_HOME', mainboard: MB_H510_A },
          { viTri: 'Hành chính 1', hostname: 'PTT-HC1', os: 'WIN11_HOME', mainboard: MB_H510_A },
        ],
      },
    ],
  },
  {
    ma: 'PQLCL',
    ten: 'Phòng Quản lý chất lượng',
    tang: 2,
    truongKhoa: 'Trưởng Phòng Quản lý chất lượng',
    phong: [
      {
        maSuffix: '01',
        tenPhong: 'Phòng Quản lý chất lượng',
        may: [
          { viTri: 'Trưởng phòng', hostname: 'PQLCL-TP', os: 'WIN11_HOME', mainboard: MB_B760_E },
          { viTri: 'Phó phòng', hostname: 'PQLCL-PP', os: 'LINUX_MINT', mainboard: MB_H510_E },
          { viTri: 'Hành chính 1', hostname: 'PQLCL-HC01', os: 'LINUX_MINT', mainboard: MB_H510_E },
          { viTri: 'Hành chính 2', hostname: 'PQLCL-HC02', os: 'LINUX_MINT', mainboard: MB_H510_E },
        ],
      },
    ],
  },
  {
    ma: 'PCSKH',
    ten: 'Phòng Chăm sóc khách hàng',
    tang: 2,
    truongKhoa: 'Trưởng Phòng Chăm sóc khách hàng',
    phong: [
      {
        maSuffix: 'HC',
        tenPhong: 'Phòng Điều hành CSKH',
        may: [
          { viTri: 'Trưởng phòng', hostname: 'CSKH-TP', os: 'WIN11_HOME', mainboard: MB_H510_B },
          { viTri: 'Phó phòng', hostname: 'CSKH-PP', os: 'LINUX', mainboard: MB_H510_B },
          { viTri: 'Hành chính 1', hostname: 'CSKH-HC01', os: 'LINUX', mainboard: MB_H510_B },
        ],
      },
      {
        maSuffix: 'TN',
        tenPhong: 'Phòng tiếp nhận khách hàng',
        may: [
          { viTri: 'Phòng tiếp nhận khách hàng', hostname: 'CSKH-TNKH', os: 'LINUX', mainboard: MB_H510_E, ipCoDinh: '10.1.2.27' },
        ],
      },
    ],
  },
  {
    ma: 'PKHDV',
    ten: 'Phòng Phát triển dịch vụ',
    tang: 2,
    truongKhoa: 'Trưởng Phòng Phát triển dịch vụ',
    phong: [
      {
        maSuffix: '01',
        tenPhong: 'Phòng Phát triển dịch vụ',
        may: [
          { viTri: 'Trưởng phòng', hostname: 'PTDV-TP', os: 'LINUX', mainboard: MB_H510_E },
          { viTri: 'Hành chính 1', hostname: 'PTDV-01', os: 'LINUX', mainboard: MB_H510_E },
          { viTri: 'Hành chính 2', hostname: 'PTDV-02', os: 'LINUX', mainboard: MB_H510_E },
          { viTri: 'Hành chính 3', hostname: 'PTDV-03', os: 'WIN11_HOME', mainboard: MB_H510_E },
        ],
      },
    ],
  },
  {
    ma: 'PDD',
    ten: 'Phòng Điều dưỡng',
    tang: 2,
    truongKhoa: 'Trưởng Phòng Điều dưỡng',
    phong: [
      {
        maSuffix: '01',
        tenPhong: 'Phòng Điều dưỡng',
        may: [
          { viTri: 'Trưởng phòng', hostname: 'PDD-TP', os: 'WIN11_HOME', mainboard: MB_H410_VH },
          { viTri: 'Hành chính 1', hostname: 'PDD-PTP', os: 'WIN11_HOME', mainboard: MB_H510_B2, ipCoDinh: '10.1.2.26' },
        ],
      },
      {
        maSuffix: 'LOA',
        tenPhong: 'Phòng Loa gọi Khu 2 (Kế Phòng 16)',
        may: [
          { viTri: 'Máy loa gọi Khu 2', hostname: 'KKB2-QSH', os: 'WIN11_HOME', mainboard: MB_H510_E },
        ],
      },
    ],
  },
  {
    ma: 'KXN',
    ten: 'Khoa Xét nghiệm',
    tang: 2,
    truongKhoa: 'Trưởng Khoa Xét nghiệm',
    phong: [
      {
        maSuffix: 'HC',
        tenPhong: 'Hành chính & Tiếp nhận mẫu',
        may: [
          { viTri: 'Hành chính 1', hostname: 'KXN-HC01', os: 'WIN11_HOME', mainboard: MB_H510_B },
          { viTri: 'Hành chính 2', hostname: 'KXN-HC02', os: 'WIN11_HOME', mainboard: MB_H510_E },
          { viTri: 'Hành chính 3', hostname: 'KXN-HC03', os: 'WIN11_HOME', mainboard: MB_H510_A },
          { viTri: 'Quầy nhận phiếu', hostname: 'KXK-QNP', os: 'WIN11_HOME', mainboard: MB_H510_B },
          { viTri: 'Quầy máy ly tâm', hostname: 'KXN-QLYTAM', os: 'WIN11_HOME', mainboard: MB_H610_E },
        ],
      },
      {
        maSuffix: 'LAB',
        tenPhong: 'Phòng Lab & Xét nghiệm VIP',
        may: [
          { viTri: 'Máy xét nghiệm 1', hostname: 'KXN-LAB01', os: 'WIN10_PRO', mainboard: MB_H510_E },
          { viTri: 'Máy xét nghiệm 2', hostname: 'XETNGHIEM2', os: 'WIN11_PRO', mainboard: MB_H510_E },
          { viTri: 'Máy xét nghiệm 3', hostname: 'XETNGHIEM3', os: 'WIN10_PRO', mainboard: MB_H510_E },
          { viTri: 'Máy xét nghiệm 4 (LIS)', hostname: 'XETNGHIEM-LIS4', os: 'WIN11_PRO', mainboard: MB_ASUS_H510, ipCoDinh: '10.1.2.22' },
          { viTri: 'Máy xét nghiệm 5', hostname: 'KHOAXN-MAYHHDM', os: 'WIN11_PRO', mainboard: MB_H510_A, ipCoDinh: '10.1.2.20' },
          { viTri: 'Xét nghiệm VIP', hostname: 'KXN-VIP', os: 'LINUX', mainboard: MB_H510_E },
        ],
      },
    ],
  },
  {
    ma: 'PBGD',
    ten: 'Ban Giám đốc',
    tang: 2,
    truongKhoa: 'Ban Giám đốc Bệnh viện',
    phong: [
      {
        maSuffix: 'GD',
        tenPhong: 'Phòng Ban Giám đốc',
        may: [
          { viTri: 'Giám đốc', hostname: 'BGD-GD', os: 'WIN11_HOME', mainboard: MB_B760_E },
        ],
      },
      {
        maSuffix: 'PGD',
        tenPhong: 'Phòng Phó Giám đốc',
        may: [
          { viTri: 'Phó Giám đốc 1', hostname: 'PGD-01', os: 'LINUX', mainboard: MB_H510_E },
          { viTri: 'Phó Giám đốc 2', hostname: 'PGD-02', os: 'WIN11_HOME', mainboard: MB_H510_E },
          { viTri: 'Phó Giám đốc 3', hostname: 'PGD-03', os: 'WIN11_HOME', mainboard: MB_H510_E },
        ],
      },
    ],
  },

  // ==========================================================================
  // TANG 3 (2 don vi - 13 may)
  // ==========================================================================
  {
    ma: 'KDU',
    ten: 'Khoa Dược',
    tang: 3,
    truongKhoa: 'Trưởng Khoa Dược',
    phong: [
      {
        maSuffix: 'HC',
        tenPhong: 'Hành chính & Lãnh đạo Khoa Dược',
        may: [
          { viTri: 'Trưởng khoa', hostname: 'DUOC-TK', os: 'WIN11_HOME', mainboard: MB_H510_E },
          { viTri: 'Phó khoa', hostname: 'DUOC-PK', os: 'WIN11_HOME', mainboard: MB_H510_E },
          { viTri: 'Hành chính Dược', hostname: 'DUOC-HC', os: 'LINUX', mainboard: MB_H510_E },
        ],
      },
      {
        maSuffix: 'KHO',
        tenPhong: 'Cấp phát nội trú & Kho chẵn',
        may: [
          { viTri: 'Quầy phát thuốc nội trú 1', hostname: 'DUOC-QPTNT1', os: 'WIN11_HOME', mainboard: MB_H510_E },
          { viTri: 'Quầy phát thuốc nội trú 2', hostname: 'DUOC-QPTNT2', os: 'LINUX', mainboard: MB_H510_E },
          { viTri: 'Kho chẵn 1', hostname: 'DUOC-KC1', os: 'WIN11_HOME', mainboard: MB_H510_E },
          { viTri: 'Kho chẵn 2', hostname: 'DUOC-KC2', os: 'WIN11_HOME', mainboard: MB_H610_E },
        ],
      },
    ],
  },
  {
    ma: 'KSN',
    ten: 'Khoa Sản phụ khoa',
    tang: 3,
    truongKhoa: 'Trưởng Khoa Sản phụ khoa',
    phong: [
      {
        maSuffix: 'HC',
        tenPhong: 'Hành chính Khoa Sản',
        may: [
          { viTri: 'Trưởng khoa', hostname: 'KSP-TK', os: 'WIN11_HOME', mainboard: MB_DELL },
          { viTri: 'Hành chính', hostname: 'KSP-HC', os: 'LINUX', mainboard: MB_H510_E },
        ],
      },
      {
        maSuffix: 'QUAY',
        tenPhong: 'Quầy Khoa Sản',
        may: [
          { viTri: 'Quầy Khoa sản 2', hostname: 'KSP-Q02', os: 'LINUX', mainboard: MB_H510_E },
          { viTri: 'Quầy Khoa sản 3', hostname: 'KSP-Q03', os: 'WIN11_HOME', mainboard: MB_H610_E },
          { viTri: 'Quầy Khoa sản 4', hostname: 'KSP-Q04', os: 'WIN11_HOME', mainboard: MB_H510_E },
          { viTri: 'Quầy Khoa sản 5', hostname: 'KSP-Q05', os: 'WIN11_HOME', mainboard: MB_H510_E },
        ],
      },
    ],
  },

  // ==========================================================================
  // TANG 4 (4 don vi - 23 may)
  // ==========================================================================
  {
    ma: 'KGM',
    ten: 'Khoa Phẫu thuật - Gây mê hồi sức',
    tang: 4,
    truongKhoa: 'Trưởng Khoa PT - GMHS',
    phong: [
      {
        maSuffix: 'HC',
        tenPhong: 'Hành chính & Chuẩn bị mổ',
        may: [
          { viTri: 'Phòng Trưởng khoa', hostname: 'KGMHS-TK', os: 'WIN11_HOME', mainboard: MB_H510_E },
          { viTri: 'Hành chính', hostname: 'KGMHS-PHC', os: 'WIN11_HOME', mainboard: MB_H510_E },
          { viTri: 'Quầy 1', hostname: 'KGMHS-Q01', os: 'WIN11_HOME', mainboard: MB_H510_E },
          { viTri: 'Quầy 2', hostname: 'KGMHS-Q02', os: 'WIN11_HOME', mainboard: MB_H510_E },
          { viTri: 'Phòng chờ mổ', hostname: 'KGMHS-Q03', os: 'WIN11_HOME', mainboard: MB_H610_E, loaiMay: LoaiMayTinh.MINI_PC },
        ],
      },
      {
        maSuffix: 'PM',
        tenPhong: 'Khu Phòng mổ (PM 2, 3, 4, 5, 9)',
        may: [
          { viTri: 'Phòng mổ 2', hostname: 'KGMHS-PM02', os: 'LINUX', mainboard: MB_H510_E, loaiMay: LoaiMayTinh.MINI_PC },
          { viTri: 'Phòng mổ 3', hostname: 'KGMHS-PM03', os: 'LINUX', mainboard: MB_H510_E, loaiMay: LoaiMayTinh.MINI_PC },
          { viTri: 'Phòng mổ 4', hostname: 'KGMHS-PM04', os: 'LINUX_MINT', mainboard: MB_H510_E, loaiMay: LoaiMayTinh.MINI_PC },
          { viTri: 'Phòng mổ 5', hostname: 'KGMHS-PM05', os: 'LINUX', mainboard: MB_H510_E, loaiMay: LoaiMayTinh.MINI_PC },
          { viTri: 'Phòng mổ 9', hostname: 'KGMHS-PM09', os: 'WIN11_HOME', mainboard: MB_H510_E, loaiMay: LoaiMayTinh.MINI_PC, kichHoat: 'Chờ xác minh bản quyền' },
        ],
      },
    ],
  },
  {
    ma: 'KKS',
    ten: 'Khoa Kiểm soát nhiễm khuẩn',
    tang: 4,
    truongKhoa: 'Trưởng Khoa Kiểm soát nhiễm khuẩn',
    phong: [
      {
        maSuffix: '01',
        tenPhong: 'Phòng Hành chính KSNK',
        may: [
          { viTri: 'Hành chính 1', hostname: 'K-KSNK01', os: 'WIN11_HOME', mainboard: MB_H410_VH },
          { viTri: 'Hành chính 2', hostname: 'K-KSNK02', os: 'WIN11_HOME', mainboard: MB_H510_B },
        ],
      },
    ],
  },
  {
    ma: 'KNT',
    ten: 'Khoa Nội tổng quát',
    tang: 4,
    truongKhoa: 'Trưởng Khoa Nội tổng quát',
    phong: [
      {
        maSuffix: '01',
        tenPhong: 'Quầy Khoa Nội tổng quát',
        may: [
          { viTri: 'Quầy Khoa nội 1', hostname: 'KNOI-Q01', os: 'WIN11_HOME', mainboard: MB_H510_E },
          { viTri: 'Quầy Khoa nội 2', hostname: 'KNOI-Q02', os: 'LINUX', mainboard: MB_H510_E },
          { viTri: 'Quầy Khoa nội 3', hostname: 'KNOI-Q03', os: 'WIN11_HOME', mainboard: MB_H510_E },
          { viTri: 'Quầy Khoa nội 4', hostname: 'KNOI-Q04', os: 'WIN11_HOME', mainboard: MB_H510_E },
          { viTri: 'Quầy Khoa nội 5', hostname: 'KNOI-Q05', os: 'WIN11_HOME', mainboard: MB_H510_E },
          { viTri: 'Quầy Khoa nội 6', hostname: 'KNOI-Q06', os: 'WIN11_HOME', mainboard: MB_H510_B },
        ],
      },
    ],
  },
  {
    ma: 'KTM',
    ten: 'Khoa Tim mạch và Can thiệp tim mạch',
    tang: 4,
    truongKhoa: 'Trưởng Khoa Tim mạch',
    phong: [
      {
        maSuffix: 'QUAY',
        tenPhong: 'Quầy Khoa Tim mạch',
        may: [
          { viTri: 'Quầy Tim mạch 1', hostname: 'KTM-Q01', os: 'WIN11_HOME', mainboard: MB_H510_E },
          { viTri: 'Quầy Tim mạch 2', hostname: 'KTM-Q02', os: 'WIN11_HOME', mainboard: MB_H510_E },
          { viTri: 'Quầy Tim mạch 3', hostname: 'KTM-Q03', os: 'WIN11_HOME', mainboard: MB_H510_E },
          { viTri: 'Quầy Tim mạch 4', hostname: 'KTM-Q04', os: 'WIN11_HOME', mainboard: MB_H510_B },
        ],
      },
      {
        maSuffix: 'DSA',
        tenPhong: 'Phòng Can thiệp DSA',
        may: [
          { viTri: 'Phòng DSA', hostname: 'KTM-DSA', os: 'LINUX', mainboard: MB_H510_E },
        ],
      },
    ],
  },

  // ==========================================================================
  // TANG 5 (2 don vi - 10 may)
  // ==========================================================================
  {
    ma: 'KNH',
    ten: 'Khoa Nhi',
    tang: 5,
    truongKhoa: 'Trưởng Khoa Nhi',
    phong: [
      {
        maSuffix: 'QUAY',
        tenPhong: 'Quầy Khoa Nhi',
        may: [
          { viTri: 'Quầy Khoa Nhi 1', hostname: 'KNHI-Q01', os: 'WIN11_HOME', mainboard: MB_H510_B },
          { viTri: 'Quầy Khoa Nhi 2', hostname: 'KNHI-Q02', os: 'WIN11_HOME', mainboard: MB_H510_E },
          { viTri: 'Quầy Khoa Nhi 3', hostname: 'KNHI-Q03', os: 'WIN11_HOME', mainboard: MB_H510_B },
          { viTri: 'Quầy Khoa Nhi 4', hostname: 'KNHI-Q04', os: 'WIN11_HOME', mainboard: MB_H510_B2 },
        ],
      },
      {
        maSuffix: 'SS',
        tenPhong: 'Phòng Sơ sinh',
        may: [
          { viTri: 'Phòng Sơ sinh', hostname: 'KNHI-PSS', os: 'WIN11_HOME', mainboard: MB_H510_B2 },
        ],
      },
    ],
  },
  {
    ma: 'KUB',
    ten: 'Khoa Ung bướu',
    tang: 5,
    truongKhoa: 'Trưởng Khoa Ung bướu',
    phong: [
      {
        maSuffix: '01',
        tenPhong: 'Quầy & Phòng Trưởng khoa Ung bướu',
        may: [
          { viTri: 'Quầy Ung bướu 1', hostname: 'KUB-Q01L', os: 'LINUX_MINT', mainboard: MB_H510_E },
          { viTri: 'Quầy Ung bướu 2', hostname: 'KUB-Q01', os: 'WIN11_HOME', mainboard: MB_H510_E },
          { viTri: 'Quầy Ung bướu 3', hostname: 'KUB-Q03', os: 'WIN11_HOME', mainboard: MB_H510_E },
          { viTri: 'Quầy Ung bướu 4', hostname: 'KUB-Q04', os: 'WIN11_HOME', mainboard: MB_H510_E },
          { viTri: 'Trưởng khoa', hostname: 'KUB-TK', os: 'WIN11_HOME', mainboard: MB_H510_E },
        ],
      },
    ],
  },

  // ==========================================================================
  // TANG 6 (2 don vi - 12 may)
  // ==========================================================================
  {
    ma: 'KNK',
    ten: 'Khoa Ngoại tổng hợp và Tạo hình thẩm mỹ',
    tang: 6,
    truongKhoa: 'Trưởng Khoa Ngoại tổng hợp',
    phong: [
      {
        maSuffix: 'QUAY',
        tenPhong: 'Quầy Khoa Ngoại',
        may: [
          { viTri: 'Quầy Khoa ngoại 1', hostname: 'KNG-Q01', os: 'WIN11_HOME', mainboard: MB_H510_B },
          { viTri: 'Quầy Khoa ngoại 2', hostname: 'KNG-Q02', os: 'WIN11_HOME', mainboard: MB_H510_E },
          { viTri: 'Quầy Khoa ngoại 3', hostname: 'KNG-Q03', os: 'WIN11_HOME', mainboard: MB_H510_B2 },
          { viTri: 'Quầy Khoa ngoại 4', hostname: 'KNGOAI-Q04', os: 'WIN11_HOME', mainboard: MB_H510_E },
          { viTri: 'Quầy Khoa ngoại 5', hostname: 'KNG-Q05', os: 'WIN11_HOME', mainboard: MB_H510_E },
          { viTri: 'Quầy Khoa ngoại 6', hostname: 'KNG-Q06', os: 'WIN11_HOME', mainboard: MB_H510_E },
        ],
      },
      {
        maSuffix: 'HC',
        tenPhong: 'Hành chính Khoa Ngoại',
        may: [
          { viTri: 'Hành chính 1', hostname: 'KNG-HC01', os: 'LINUX', mainboard: MB_H510_E },
          { viTri: 'Hành chính 2', hostname: 'KNG-HC', os: 'WIN11_HOME', mainboard: MB_H510_E },
        ],
      },
    ],
  },
  {
    ma: 'KPH',
    ten: 'Khoa Y học cổ truyền và Phục hồi chức năng',
    tang: 6,
    truongKhoa: 'Trưởng Khoa YHCT & PHCN',
    phong: [
      {
        maSuffix: '01',
        tenPhong: 'Quầy & Phòng khám YHCT',
        may: [
          { viTri: 'Quầy YHCT 1', hostname: 'YHCT-01', os: 'WIN11_HOME', mainboard: MB_H510_B2 },
          { viTri: 'Quầy YHCT 2', hostname: 'YHCT-02', os: 'WIN11_HOME', mainboard: MB_H510_B2 },
          { viTri: 'Phòng khám 1', hostname: 'YHCT-PK1', os: 'WIN11_HOME', mainboard: MB_H510_B2 },
          { viTri: 'Phòng khám 2', hostname: 'YHCT-PK2', os: 'LINUX', mainboard: MB_H510_B2 },
        ],
      },
    ],
  },

  // ==========================================================================
  // TANG 7 (2 don vi - 8 may)
  // ==========================================================================
  {
    ma: 'KMH',
    ten: 'Khoa Mắt - Tai mũi họng và Răng hàm mặt',
    tang: 7,
    truongKhoa: 'Trưởng Khoa Mắt - TMH - RHM',
    phong: [
      {
        maSuffix: '01',
        tenPhong: 'Quầy 3 Chuyên khoa',
        may: [
          { viTri: 'Quầy 3CK 1', hostname: 'K3CK-Q01', os: 'LINUX', mainboard: MB_H510_E },
          { viTri: 'Quầy 3CK 2', hostname: 'K3CK-Q02', os: 'WIN11_HOME', mainboard: MB_DELL },
          { viTri: 'Quầy 3CK 3', hostname: 'K3CK-Q03', os: 'WIN11_HOME', mainboard: MB_H510_E },
          { viTri: 'Quầy 3CK 4', hostname: 'K3CK-Q04', os: 'WIN11_HOME', mainboard: MB_H510_E },
        ],
      },
    ],
  },
  {
    ma: 'DNTNT',
    ten: 'Đơn nguyên Thận nhân tạo',
    tang: 7,
    truongKhoa: 'Phụ trách Đơn nguyên Thận nhân tạo',
    phong: [
      {
        maSuffix: '01',
        tenPhong: 'Quầy & Phòng Thận nhân tạo',
        may: [
          { viTri: 'Quầy Thận 1', hostname: 'TNT-Q01', os: 'LINUX_MINT', mainboard: MB_H510_B },
          { viTri: 'Quầy Thận 2', hostname: 'TNT-Q02', os: 'WIN11_HOME', mainboard: MB_H510_B },
          { viTri: 'Phòng khám bác sĩ', hostname: 'TNT-PK', os: 'WIN11_HOME', mainboard: MB_H510_B },
          { viTri: 'Hành chính', hostname: 'TNT-HC', os: 'WIN11_HOME', mainboard: MB_H510_B },
        ],
      },
    ],
  },

  // ==========================================================================
  // TANG 8 (1 don vi - 1 may)
  // ==========================================================================
  {
    ma: 'TDD',
    ten: 'Tổ Dinh dưỡng',
    tang: 8,
    truongKhoa: 'Tổ trưởng Tổ Dinh dưỡng',
    phong: [
      {
        maSuffix: '01',
        tenPhong: 'Phòng Tổ Dinh dưỡng',
        may: [
          { viTri: 'Hành chính Dinh dưỡng', hostname: 'TDD-HC01', os: 'WIN11_HOME', mainboard: MB_H510_E },
        ],
      },
    ],
  },

  // ==========================================================================
  // TANG 9 (2 don vi - 3 may)
  // ==========================================================================
  {
    ma: 'CTY',
    ten: 'Công ty TNHH MTV Bệnh viện Đại học Nam Cần Thơ',
    tang: 9,
    truongKhoa: 'Chủ tịch Công ty',
    phong: [
      {
        maSuffix: '01',
        tenPhong: 'Phòng Chủ tịch',
        may: [
          { viTri: 'Phòng Chủ tịch', hostname: 'CTY-PCT', os: 'LINUX', mainboard: MB_B760_E },
        ],
      },
    ],
  },
  {
    ma: 'BTLCC',
    ten: 'Ban Trợ lý cấp cao',
    tang: 9,
    truongKhoa: 'Đại diện Ban Trợ lý cấp cao',
    phong: [
      {
        maSuffix: '01',
        tenPhong: 'Phòng Cố vấn Y khoa',
        may: [
          { viTri: 'Cố vấn Y khoa 1', hostname: 'CVYK-01', os: 'LINUX', mainboard: MB_H510_E },
          { viTri: 'Cố vấn Y khoa 2', hostname: 'CVYK-02', os: 'LINUX', mainboard: MB_H510_E },
        ],
      },
    ],
  },
];

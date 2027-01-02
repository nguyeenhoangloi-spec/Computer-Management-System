import {
  CHE_DO_HIEN_THI_KHONG_CO_QUYEN,
  CHE_DO_QUYEN_RIENG,
  GIOI_HAN_TAI_KHOAN_SONG_SONG,
  KET_QUA_NHAT_KY,
  LOAI_MAY_TINH,
  LOAI_O_CUNG,
  MA_QUYEN,
  MUC_DO_QUAN_TRONG,
  MUC_THOI_GIAN_MUON,
  NHAN_TRANG_THAI_TAI_SAN,
  NHOM_THIET_BI_CNTT,
  PHAM_VI_DU_LIEU,
  TAN_SUAT_SU_DUNG,
  THONG_TIN_QUYEN,
  TINH_TRANG_TRA_THIET_BI,
  TRANG_THAI_MUON_THIET_BI_CNTT,
  TRANG_THAI_TAI_SAN,
  type CauHinhHeThongItem,
  type CauHinhZabbixTrangThai,
  type DanhSachPhieuMuonThietBiCnttResponse,
  type DanhSachTaiKhoanPhienResponse,
  type DanhSachThietBiCnttResponse,
  type DashboardTongQuanResponse,
  type DichVuCnttTongHopDto,
  type GiamSatZabbixTongQuanResponse,
  type KhoaPhongNode,
  type MayTinhChiTiet,
  type MayTinhListItem,
  type NguoiDungHienTai,
  type NhatKyHoatDongItem,
  type PaginatedResponse,
  type ThietBiPhongCnttItem,
  type TrangThaiTaiSan,
  type ZabbixHostDetailResponse,
  type ZabbixHostItem,
} from '@qltsbv/types';

export type BreakUiDatasetMode = 'real' | 'demo' | 'worst' | 'empty' | 'one' | 'huge';

export const BREAK_UI_MODES: ReadonlyArray<{ value: BreakUiDatasetMode; label: string }> = [
  { value: 'real', label: 'Real' },
  { value: 'demo', label: 'Demo' },
  { value: 'worst', label: 'Worst case' },
  { value: 'empty', label: 'Empty' },
  { value: 'one', label: 'One' },
  { value: 'huge', label: '1,000 rows' },
];

const VALID_MODES = new Set<string>(BREAK_UI_MODES.map((m) => m.value));
const STORAGE_KEY = 'qltsbv-break-ui-mode';

export function parseBreakUiMode(raw: string | null | undefined): BreakUiDatasetMode {
  if (!raw) return 'real';
  const norm = raw.trim().toLowerCase();
  return VALID_MODES.has(norm) ? (norm as BreakUiDatasetMode) : 'real';
}

export function getActiveBreakUiMode(): BreakUiDatasetMode {
  if (process.env.NODE_ENV !== 'development' || typeof window === 'undefined') {
    return 'real';
  }
  const param = new URLSearchParams(window.location.search).get('data');
  if (param !== null) {
    const parsed = parseBreakUiMode(param);
    try {
      if (parsed === 'real') {
        window.sessionStorage.removeItem(STORAGE_KEY);
      } else {
        window.sessionStorage.setItem(STORAGE_KEY, parsed);
      }
    } catch {
      // Ignore storage access restrictions
    }
    return parsed;
  }
  try {
    return parseBreakUiMode(window.sessionStorage.getItem(STORAGE_KEY));
  } catch {
    return 'real';
  }
}

export function setActiveBreakUiMode(mode: BreakUiDatasetMode): void {
  if (process.env.NODE_ENV !== 'development' || typeof window === 'undefined') return;
  try {
    if (mode === 'real') {
      window.sessionStorage.removeItem(STORAGE_KEY);
    } else {
      window.sessionStorage.setItem(STORAGE_KEY, mode);
    }
  } catch {
    // Ignore storage access restrictions
  }
  const url = new URL(window.location.href);
  if (mode === 'real') {
    url.searchParams.delete('data');
  } else {
    url.searchParams.set('data', mode);
  }
  window.history.replaceState(window.history.state, '', `${url.pathname}${url.search}${url.hash}`);
}

const ALL_PERMS = Object.values(MA_QUYEN);
const ALL_STATUSES = Object.values(TRANG_THAI_TAI_SAN) as TrangThaiTaiSan[];

const DEMO_DEPTS: KhoaPhongNode[] = [
  {
    id: '11111111-1111-4111-8111-111111111101',
    maKhoaPhong: 'PCNTT',
    tenKhoaPhong: 'Phòng Công nghệ thông tin',
    coSoId: 'cs-1',
    tenCoSo: 'Cơ sở chính — Cần Thơ',
    toaNhaId: 'tn-1',
    tenToaNha: 'Khối nhà trung tâm',
    tangId: 'tg-2',
    tenTang: 'Tầng 2',
    truongKhoa: 'Nguyễn Minh Quân',
    soDienThoai: '0292-3890-101',
    tongTaiSan: 28,
    tongMayTinh: 24,
    dangSuDung: 21,
    dangSuaChua: 2,
    huHong: 1,
  },
  {
    id: '11111111-1111-4111-8111-111111111102',
    maKhoaPhong: 'KKB',
    tenKhoaPhong: 'Khoa Khám bệnh',
    coSoId: 'cs-1',
    tenCoSo: 'Cơ sở chính — Cần Thơ',
    toaNhaId: 'tn-1',
    tenToaNha: 'Khối nhà trung tâm',
    tangId: 'tg-1',
    tenTang: 'Tầng 1',
    truongKhoa: 'BS.CKII Trần Thị Thu Hà',
    soDienThoai: '0292-3890-102',
    tongTaiSan: 54,
    tongMayTinh: 48,
    dangSuDung: 45,
    dangSuaChua: 2,
    huHong: 1,
  },
  {
    id: '11111111-1111-4111-8111-111111111103',
    maKhoaPhong: 'KCC',
    tenKhoaPhong: 'Khoa Cấp cứu',
    coSoId: 'cs-1',
    tenCoSo: 'Cơ sở chính — Cần Thơ',
    toaNhaId: 'tn-1',
    tenToaNha: 'Khối nhà trung tâm',
    tangId: 'tg-1',
    tenTang: 'Tầng 1',
    truongKhoa: 'BS.CKI Lê Hoàng Nam',
    soDienThoai: '0292-3890-103',
    tongTaiSan: 19,
    tongMayTinh: 16,
    dangSuDung: 15,
    dangSuaChua: 1,
    huHong: 0,
  },
  {
    id: '11111111-1111-4111-8111-111111111104',
    maKhoaPhong: 'KXN',
    tenKhoaPhong: 'Khoa Xét nghiệm',
    coSoId: 'cs-1',
    tenCoSo: 'Cơ sở chính — Cần Thơ',
    toaNhaId: 'tn-1',
    tenToaNha: 'Khối nhà trung tâm',
    tangId: 'tg-2',
    tenTang: 'Tầng 2',
    truongKhoa: 'ThS. Phạm Ngọc Bích',
    soDienThoai: '0292-3890-104',
    tongTaiSan: 32,
    tongMayTinh: 28,
    dangSuDung: 27,
    dangSuaChua: 1,
    huHong: 0,
  },
];

const WORST_DEPTS: KhoaPhongNode[] = [
  {
    id: '11111111-1111-4111-8111-111111111101',
    maKhoaPhong: 'TT-HSTC-CD-CC-TIM-MACH-CAN-THIEP',
    tenKhoaPhong:
      'Trung tâm Hồi sức Tích cực, Chống độc, Đột quỵ và Cấp cứu Tim mạch Can thiệp Kỹ thuật cao Quốc tế — Đặng Thị Ngọc Hân',
    coSoId: 'cs-1',
    tenCoSo: 'Cơ sở chính Bệnh viện Đại học Nam Cần Thơ — Khu mở rộng phía Tây Nam',
    toaNhaId: 'tn-1',
    tenToaNha: 'Khối nhà kỹ thuật nghiệp vụ trọng điểm trung tâm',
    tangId: 'tg-2',
    tenTang: 'Tầng 2',
    truongKhoa: 'GS.TS.BS Aleksandra Wiśniewska-Kowalczyk',
    soDienThoai: '+84-292-3890-9999-ext-4021',
    tongTaiSan: 12840,
    tongMayTinh: 1284,
    dangSuDung: 1120,
    dangSuaChua: 124,
    huHong: 40,
  },
  {
    id: '11111111-1111-4111-8111-111111111102',
    maKhoaPhong: 'K',
    tenKhoaPhong: 'Jo',
    coSoId: 'cs-1',
    tenCoSo: 'CS1',
    toaNhaId: 'tn-1',
    tenToaNha: null,
    tangId: 'tg-1',
    tenTang: 'Tầng 1',
    truongKhoa: null,
    soDienThoai: null,
    tongTaiSan: 0,
    tongMayTinh: 0,
    dangSuDung: 0,
    dangSuaChua: 0,
    huHong: 0,
  },
  {
    id: '11111111-1111-4111-8111-111111111103',
    maKhoaPhong: 'BENACHRICHTIGUNGSEINSTELLUNGEN01',
    tenKhoaPhong: 'Benachrichtigungseinstellungen & Paramètres de confidentialité et de sécurité',
    coSoId: 'cs-1',
    tenCoSo: 'Cơ sở 2',
    toaNhaId: 'tn-1',
    tenToaNha: 'Khối B',
    tangId: 'tg-3',
    tenTang: 'Tầng 3',
    truongKhoa: 'Christopher Alexander Montgomery III',
    soDienThoai: '02923890103',
    tongTaiSan: 1,
    tongMayTinh: 1,
    dangSuDung: 1,
    dangSuaChua: 0,
    huHong: 0,
  },
  {
    id: '11111111-1111-4111-8111-111111111104',
    maKhoaPhong: 'XSS_DEPT_04',
    tenKhoaPhong: '<script>alert(1)</script> &amp; **Khoa Nội Tổng hợp Ậ Ự Ỡ Ầ**',
    coSoId: 'cs-1',
    tenCoSo: 'Cơ sở chính',
    toaNhaId: 'tn-1',
    tenToaNha: 'Khối A',
    tangId: 'tg-4',
    tenTang: 'Tầng 4',
    truongKhoa: '👩🏽‍💻 Priya | نور الهدى عبد الرحمن | 王秀英',
    soDienThoai: null,
    tongTaiSan: 999999,
    tongMayTinh: 100000,
    dangSuDung: 99000,
    dangSuaChua: 500,
    huHong: 500,
  },
];

function makeCurrentUser(mode: Exclude<BreakUiDatasetMode, 'real'>): NguoiDungHienTai {
  if (mode === 'worst') {
    return {
      id: 'user-self-1',
      tenDangNhap: 'bartholomew.fitzgerald.senior.infrastructure.admin',
      hoTen: '👩🏽‍💻 Aleksandra Wiśniewska-Kowalczyk — Đặng Thị Ngọc Hân',
      email: 'bartholomew.fitzgerald@northwind-industries-holdings.example.com',
      chucDanh:
        'Senior Product Design Engineer, Platform Infrastructure & Clinical Biomedical Systems Lead',
      mfaDaBat: true,
      buocDoiMatKhau: false,
      cheDoHienThiKhongCoQuyen: CHE_DO_HIEN_THI_KHONG_CO_QUYEN.HIEN_KHOA,
      phamViDuLieu: PHAM_VI_DU_LIEU.THEO_KHOA_PHONG,
      vaiTro: [
        {
          id: 'role-1',
          maVaiTro: 'root',
          tenVaiTro: 'Quản trị hệ thống Hạ tầng Y tế Toàn diện Cấp Bệnh viện Đại học',
        },
        {
          id: 'role-2',
          maVaiTro: 'quan_tri_co_ban',
          tenVaiTro: 'Quản trị cơ bản',
        },
      ],
      quyen: ALL_PERMS,
      quyenTuVaiTro: ALL_PERMS,
      quyenRieng: [
        {
          quyenId: 'q-1',
          maQuyen: MA_QUYEN.CAU_HINH_QUAN_LY,
          tenQuyen: 'Quản lý cấu hình hệ thống',
          nhomQuyen: 'quan_tri',
          cheDo: CHE_DO_QUYEN_RIENG.CAP_THEM,
          lyDo: 'Ủy quyền xử lý sự cố khẩn cấp cho <script>alert(1)</script> &amp; kiểm thử chuỗi siêu dài không có khoảng trắng bartholomew.fitzgerald@northwind-industries-holdings.example.com',
          ngayCapNhat: '2026-12-06T16:45:00.000Z',
        },
      ],
      khoaPhongPhamVi: WORST_DEPTS.map((d) => ({
        id: d.id,
        maKhoaPhong: d.maKhoaPhong,
        tenKhoaPhong: d.tenKhoaPhong,
      })),
      coSoPhamVi: [{ id: 'cs-1', maCoSo: 'CS1', tenCoSo: 'Cơ sở chính Bệnh viện Đại học Nam Cần Thơ' }],
    };
  }

  return {
    id: 'user-self-1',
    tenDangNhap: 'root',
    hoTen: mode === 'one' ? 'An' : 'Quản trị viên hệ thống',
    email: 'root@qltsbv.test',
    chucDanh: mode === 'empty' ? null : 'Quản trị viên hệ thống',
    mfaDaBat: mode !== 'empty',
    buocDoiMatKhau: false,
    cheDoHienThiKhongCoQuyen: CHE_DO_HIEN_THI_KHONG_CO_QUYEN.HIEN_KHOA,
    phamViDuLieu: PHAM_VI_DU_LIEU.TOAN_BENH_VIEN,
    vaiTro: [
      { id: 'role-1', maVaiTro: 'root', tenVaiTro: 'Quản trị hệ thống' },
    ],
    quyen: ALL_PERMS,
    quyenTuVaiTro: ALL_PERMS,
    quyenRieng: [],
    khoaPhongPhamVi: [],
    coSoPhamVi: [],
  };
}

function makeDemoComputers(): MayTinhListItem[] {
  return [
    {
      id: 'mt-1',
      taiSanId: 'ts-1',
      maTaiSan: 'MT-BV-0001',
      maMayTinh: 'PC-0001',
      tenMay: 'Máy trạm tiếp đón 01',
      hostname: 'BV-KKB-01',
      serialNumber: 'DL-94X2-0001',
      loaiMay: LOAI_MAY_TINH.MAY_BAN,
      hangSanXuat: 'Dell',
      model: 'OptiPlex 7010',
      cpu: 'Intel Core i5-13500',
      mainboard: 'Dell Q670',
      ramGb: 16,
      tongDungLuongLuuTruGb: 512,
      tomTatOCung: 'NVMe 512 GB',
      heDieuHanh: 'Windows 11 Pro',
      phienBanOs: '24H2',
      ipChinh: '10.1.1.15',
      macChinh: 'A4:5E:60:11:22:01',
      khoaPhongId: DEMO_DEPTS[1]!.id,
      tenKhoaPhong: DEMO_DEPTS[1]!.tenKhoaPhong,
      phongLamViecId: 'phong-1',
      tenPhong: 'Phòng khám 01',
      viTriId: 'vt-1',
      tenViTri: 'Quầy tiếp đón 01',
      nguoiSuDung: 'Trần Thị Thu Hà',
      trangThai: TRANG_THAI_TAI_SAN.DANG_SU_DUNG,
      mucDoQuanTrong: MUC_DO_QUAN_TRONG.CAO,
      hanBaoHanh: '2027-08-15T00:00:00.000Z',
      phienBan: 3,
      ngayCapNhat: '2026-12-06T09:15:00.000Z',
      canNangCap: false,
    },
    {
      id: 'mt-2',
      taiSanId: 'ts-2',
      maTaiSan: 'MT-BV-0002',
      maMayTinh: 'PC-0002',
      tenMay: 'Máy trạm xét nghiệm huyết học',
      hostname: 'BV-KXN-02',
      serialNumber: 'HP-88K1-0002',
      loaiMay: LOAI_MAY_TINH.MAY_TRAM,
      hangSanXuat: 'HP',
      model: 'Z2 G9',
      cpu: 'Intel Core i7-13700',
      mainboard: 'HP Z2',
      ramGb: 32,
      tongDungLuongLuuTruGb: 1024,
      tomTatOCung: 'NVMe 1 TB',
      heDieuHanh: 'Windows 11 Pro',
      phienBanOs: '24H2',
      ipChinh: '10.1.2.20',
      macChinh: 'A4:5E:60:11:22:02',
      khoaPhongId: DEMO_DEPTS[3]!.id,
      tenKhoaPhong: DEMO_DEPTS[3]!.tenKhoaPhong,
      phongLamViecId: 'phong-2',
      tenPhong: 'Phòng Huyết học',
      viTriId: 'vt-2',
      tenViTri: 'Bàn máy sinh hóa 01',
      nguoiSuDung: 'Phạm Ngọc Bích',
      trangThai: TRANG_THAI_TAI_SAN.DANG_BAO_TRI,
      mucDoQuanTrong: MUC_DO_QUAN_TRONG.THIET_YEU,
      hanBaoHanh: '2027-01-10T00:00:00.000Z',
      phienBan: 2,
      ngayCapNhat: '2026-12-05T14:30:00.000Z',
      canNangCap: false,
    },
    {
      id: 'mt-3',
      taiSanId: 'ts-3',
      maTaiSan: 'MT-BV-0003',
      maMayTinh: 'PC-0003',
      tenMay: 'Máy trực cấp cứu 03',
      hostname: 'BV-KCC-03',
      serialNumber: 'LN-12P9-0003',
      loaiMay: LOAI_MAY_TINH.ALL_IN_ONE,
      hangSanXuat: 'Lenovo',
      model: 'ThinkCentre neo 50a',
      cpu: 'Intel Core i3-10105',
      mainboard: 'Lenovo B560',
      ramGb: 8,
      tongDungLuongLuuTruGb: 256,
      tomTatOCung: 'SSD 256 GB',
      heDieuHanh: 'Windows 10 Pro',
      phienBanOs: '22H2',
      ipChinh: null,
      macChinh: 'A4:5E:60:11:22:03',
      khoaPhongId: DEMO_DEPTS[2]!.id,
      tenKhoaPhong: DEMO_DEPTS[2]!.tenKhoaPhong,
      phongLamViecId: 'phong-3',
      tenPhong: 'Quầy điều dưỡng trực',
      viTriId: 'vt-3',
      tenViTri: 'Quầy trực cấp cứu',
      nguoiSuDung: 'Lê Hoàng Nam',
      trangThai: TRANG_THAI_TAI_SAN.DANG_SUA_CHUA,
      mucDoQuanTrong: MUC_DO_QUAN_TRONG.THIET_YEU,
      hanBaoHanh: '2026-12-20T00:00:00.000Z',
      phienBan: 5,
      ngayCapNhat: '2026-12-04T08:05:00.000Z',
      canNangCap: true,
    },
    {
      id: 'mt-4',
      taiSanId: 'ts-4',
      maTaiSan: 'MT-BV-0004',
      maMayTinh: 'PC-0004',
      tenMay: 'Máy quản trị mạng CNTT',
      hostname: 'BV-CNTT-04',
      serialNumber: 'AS-55M2-0004',
      loaiMay: LOAI_MAY_TINH.LAPTOP,
      hangSanXuat: 'ASUS',
      model: 'ExpertBook B5',
      cpu: 'Intel Core i7-1360P',
      mainboard: 'ASUS B5',
      ramGb: 16,
      tongDungLuongLuuTruGb: 512,
      tomTatOCung: 'NVMe 512 GB',
      heDieuHanh: 'Ubuntu Linux 24.04',
      phienBanOs: '24.04',
      ipChinh: '10.1.0.10',
      macChinh: 'A4:5E:60:11:22:04',
      khoaPhongId: DEMO_DEPTS[0]!.id,
      tenKhoaPhong: DEMO_DEPTS[0]!.tenKhoaPhong,
      phongLamViecId: 'phong-4',
      tenPhong: 'Phòng Máy chủ & Mạng',
      viTriId: 'vt-4',
      tenViTri: 'Bàn kỹ thuật 01',
      nguoiSuDung: 'Nguyễn Minh Quân',
      trangThai: TRANG_THAI_TAI_SAN.DU_PHONG,
      mucDoQuanTrong: MUC_DO_QUAN_TRONG.CAO,
      hanBaoHanh: '2028-06-01T00:00:00.000Z',
      phienBan: 1,
      ngayCapNhat: '2026-12-01T11:20:00.000Z',
      canNangCap: false,
    },
  ];
}

function makeWorstComputers(): MayTinhListItem[] {
  const baseRows: MayTinhListItem[] = [
    {
      id: 'mt-1',
      taiSanId: 'ts-1',
      maTaiSan: 'MT-BVDNC-KHOA-HOI-SUC-TICH-CUC-CHONG-DOC-2026-0001',
      maMayTinh: 'PC-WORKSTATION-RADIOLOGY-ULTRAHIGHRES-2026-0001',
      tenMay:
        'Máy trạm chẩn đoán hình ảnh cộng hưởng từ 3.0 Tesla — Phòng Đặng Thị Ngọc Hân — Khu vực kỹ thuật cao tầng thượng Bệnh viện Đại học Nam Cần Thơ',
      hostname: 'bvdnc-radiology-pacs-workstation-cluster-node-0001.northwind-industries-holdings.example.com',
      serialNumber: 'SN-9F8E7D6C-5B4A-4C3D-8E2F-1A0B9C8D7E6F-REV12-FINAL',
      loaiMay: LOAI_MAY_TINH.MAY_TRAM,
      hangSanXuat: 'Hewlett-Packard Enterprise Clinical Systems',
      model: 'Z8 Fury G5 Extreme Precision Workstation Edition',
      cpu: 'AMD Ryzen Threadripper PRO 7995WX 96-Core 192-Thread @ 5.10GHz',
      mainboard: 'ASUS Pro WS WRX90E-SAGE SE Dual-10G Workstation',
      ramGb: 4096,
      tongDungLuongLuuTruGb: 16384,
      tomTatOCung: '4× NVMe Gen5 4.096 GB RAID-10 + 2× HDD 8.192 GB Archive',
      heDieuHanh: 'Windows 11 Pro for Workstations 24H2 (Build 26100.2894 Enterprise)',
      phienBanOs: '24H2',
      ipChinh: '2001:0db8:85a3:0000:0000:8a2e:0370:7334',
      macChinh: 'A4:5E:60:FF:EE:DD',
      khoaPhongId: WORST_DEPTS[0]!.id,
      tenKhoaPhong: WORST_DEPTS[0]!.tenKhoaPhong,
      phongLamViecId: 'phong-1',
      tenPhong: 'Phòng Đọc phim Cộng hưởng từ & Chụp cắt lớp vi tính 256 dãy',
      viTriId: 'vt-1',
      tenViTri: 'Vị trí đọc phim chuyên sâu số 01 — Cánh chéo kỹ thuật cao',
      nguoiSuDung: 'Aleksandra Wiśniewska-Kowalczyk',
      trangThai: TRANG_THAI_TAI_SAN.DANG_SU_DUNG,
      mucDoQuanTrong: MUC_DO_QUAN_TRONG.THIET_YEU,
      hanBaoHanh: '2029-12-31T23:59:59.000Z',
      phienBan: 42,
      ngayCapNhat: '2026-12-07T06:59:00.000Z',
      canNangCap: false,
    },
    {
      id: 'mt-2',
      taiSanId: 'ts-2',
      maTaiSan: 'M1',
      maMayTinh: 'P1',
      tenMay: 'J',
      hostname: 'a',
      serialNumber: null,
      loaiMay: LOAI_MAY_TINH.MINI_PC,
      hangSanXuat: null,
      model: null,
      cpu: null,
      mainboard: null,
      ramGb: null,
      tongDungLuongLuuTruGb: null,
      tomTatOCung: null,
      heDieuHanh: null,
      phienBanOs: null,
      ipChinh: null,
      macChinh: null,
      khoaPhongId: WORST_DEPTS[1]!.id,
      tenKhoaPhong: WORST_DEPTS[1]!.tenKhoaPhong,
      phongLamViecId: null,
      tenPhong: null,
      viTriId: null,
      tenViTri: null,
      nguoiSuDung: null,
      trangThai: TRANG_THAI_TAI_SAN.DU_PHONG,
      mucDoQuanTrong: MUC_DO_QUAN_TRONG.THAP,
      hanBaoHanh: null,
      phienBan: 1,
      ngayCapNhat: '1970-01-01T00:00:00.000Z',
      canNangCap: true,
    },
    {
      id: 'mt-3',
      taiSanId: 'ts-3',
      maTaiSan: 'MT-XSS-0003',
      maMayTinh: 'PC-XSS-0003',
      tenMay: '<script>alert(1)</script> &amp; **Đặng Thị Ngọc Hân — Ầ Ỡ Ặ Ự**',
      hostname: 'benachrichtigungseinstellungen-server-01.sub.department.region.example.test',
      serialNumber: 'IMG_20250914_183022_HDR_portrait_edited_edited.HEIC',
      loaiMay: LOAI_MAY_TINH.LAPTOP,
      hangSanXuat: 'Seán O\'Brien-Ó Súilleabháin Systems',
      model: 'Q3 Board Deck — FINAL (revised) v12 [approved]',
      cpu: 'Intel Core Ultra 9 285K',
      mainboard: 'MSI MEG Z890',
      ramGb: 1,
      tongDungLuongLuuTruGb: 128,
      tomTatOCung: 'SSD 128 GB',
      heDieuHanh: 'Paramètres de confidentialité et de sécurité OS 14',
      phienBanOs: '14.0',
      ipChinh: '192.168.255.254',
      macChinh: '00:1A:2B:3C:4D:5E',
      khoaPhongId: WORST_DEPTS[2]!.id,
      tenKhoaPhong: WORST_DEPTS[2]!.tenKhoaPhong,
      phongLamViecId: 'phong-3',
      tenPhong: 'Benachrichtigungseinstellungen',
      viTriId: 'vt-3',
      tenViTri: 'Bàn kiểm thử #1',
      nguoiSuDung: 'Christopher Alexander Montgomery III',
      trangThai: TRANG_THAI_TAI_SAN.DANG_SUA_CHUA,
      mucDoQuanTrong: MUC_DO_QUAN_TRONG.CAO,
      hanBaoHanh: '2026-12-08T00:00:00.000Z',
      phienBan: 9,
      ngayCapNhat: '2026-12-06T23:30:00.000Z',
      canNangCap: true,
    },
  ];

  // Spread all 8 status enums across rows 1..8 with mixed scripts & edge names
  const extraNames = [
    { ten: '👩🏽‍💻 Priya — Máy kiểm kê di động', user: '👩🏽‍💻 Priya', status: ALL_STATUSES[3]! },
    { ten: '🦊 Fox — Trạm xét nghiệm nhanh', user: '🦊 Fox', status: ALL_STATUSES[4]! },
    { ten: '王秀英 — Máy đọc mã vạch CJK', user: '王秀英', status: ALL_STATUSES[5]! },
    { ten: 'نور الهدى عبد الرحمن — Máy RTL', user: 'نور الهدى عبد الرحمن', status: ALL_STATUSES[6]! },
    { ten: '  Sam   Lee  — Máy thu hồi chuẩn hóa', user: '  Sam   Lee ', status: ALL_STATUSES[7]! },
  ];

  extraNames.forEach((ex, idx) => {
    const n = idx + 4;
    baseRows.push({
      id: `mt-${n}`,
      taiSanId: `ts-${n}`,
      maTaiSan: `MT-WORST-000${n}`,
      maMayTinh: `PC-WORST-000${n}`,
      tenMay: ex.ten,
      hostname: `bv-edge-node-0${n}`,
      serialNumber: `SN-EDGE-000${n}`,
      loaiMay: LOAI_MAY_TINH.MAY_BAN,
      hangSanXuat: 'Dell',
      model: 'OptiPlex 7020',
      cpu: 'Intel Core i5-14500',
      mainboard: 'Dell Q670',
      ramGb: 16,
      tongDungLuongLuuTruGb: 512,
      tomTatOCung: 'NVMe 512 GB',
      heDieuHanh: 'Windows 11 Pro',
      phienBanOs: '24H2',
      ipChinh: idx % 2 === 0 ? `10.10.${n}.100` : null,
      macChinh: `A4:5E:60:00:00:0${n}`,
      khoaPhongId: WORST_DEPTS[idx % WORST_DEPTS.length]!.id,
      tenKhoaPhong: WORST_DEPTS[idx % WORST_DEPTS.length]!.tenKhoaPhong,
      phongLamViecId: 'phong-1',
      tenPhong: 'Phòng chuyên môn',
      viTriId: 'vt-1',
      tenViTri: 'Vị trí 01',
      nguoiSuDung: ex.user,
      trangThai: ex.status,
      mucDoQuanTrong: MUC_DO_QUAN_TRONG.TRUNG_BINH,
      hanBaoHanh: '2027-05-01T00:00:00.000Z',
      phienBan: 1,
      ngayCapNhat: '2026-12-06T12:00:00.000Z',
      canNangCap: idx === 1,
    });
  });

  return baseRows;
}

function makeHugeComputers(page: number, pageSize: number): PaginatedResponse<MayTinhListItem> {
  const total = 1284;
  const start = (page - 1) * pageSize;
  const count = Math.max(0, Math.min(pageSize, total - start));
  const danhSach: MayTinhListItem[] = Array.from({ length: count }, (_, idx) => {
    const n = start + idx + 1;
    const dept = DEMO_DEPTS[n % DEMO_DEPTS.length]!;
    return {
      id: `mt-${n}`,
      taiSanId: `ts-${n}`,
      maTaiSan: `MT-BV-${String(n).padStart(4, '0')}`,
      maMayTinh: `PC-${String(n).padStart(4, '0')}`,
      tenMay: `Máy trạm bệnh viện số ${n}`,
      hostname: `BV-NODE-${String(n).padStart(4, '0')}`,
      serialNumber: `SN-2026-${String(n).padStart(6, '0')}`,
      loaiMay: LOAI_MAY_TINH.MAY_BAN,
      hangSanXuat: 'Dell',
      model: 'OptiPlex 7010',
      cpu: 'Intel Core i5-13500',
      mainboard: 'Dell Q670',
      ramGb: n % 3 === 0 ? 8 : 16,
      tongDungLuongLuuTruGb: 512,
      tomTatOCung: 'NVMe 512 GB',
      heDieuHanh: 'Windows 11 Pro',
      phienBanOs: '24H2',
      ipChinh: n % 4 === 0 ? null : `10.1.${Math.floor(n / 250)}.${(n % 250) + 1}`,
      macChinh: `A4:5E:60:${String(Math.floor(n / 100)).padStart(2, '0')}:${String(n % 100).padStart(2, '0')}:AA`,
      khoaPhongId: dept.id,
      tenKhoaPhong: dept.tenKhoaPhong,
      phongLamViecId: 'phong-1',
      tenPhong: 'Phòng chuyên môn',
      viTriId: 'vt-1',
      tenViTri: 'Vị trí 01',
      nguoiSuDung: `Cán bộ y tế #${n}`,
      trangThai: ALL_STATUSES[n % ALL_STATUSES.length]!,
      mucDoQuanTrong: MUC_DO_QUAN_TRONG.TRUNG_BINH,
      hanBaoHanh: '2027-10-01T00:00:00.000Z',
      phienBan: 1,
      ngayCapNhat: '2026-12-06T08:00:00.000Z',
      canNangCap: n % 5 === 0,
    };
  });

  return {
    danhSach,
    tongSo: total,
    trang: page,
    kichThuocTrang: pageSize,
    tongTrang: Math.ceil(total / pageSize),
  };
}

function makeComputerDetail(mode: Exclude<BreakUiDatasetMode, 'real'>, id: string): MayTinhChiTiet {
  const list =
    mode === 'worst'
      ? makeWorstComputers()
      : mode === 'one'
        ? makeDemoComputers().slice(0, 1)
        : makeDemoComputers();
  const base = list.find((m) => m.id === id) ?? list[0]!;
  const isWorst = mode === 'worst';

  return {
    ...base,
    qrCode: `QLTSBV:${base.maTaiSan}`,
    barcode: base.maTaiSan,
    hinhAnhUrl: null,
    ngayMua: '2024-03-15T00:00:00.000Z',
    ngayDuaVaoSuDung: '2024-04-01T00:00:00.000Z',
    giaTriMua: isWorst ? 12345678900 : 18500000,
    tenNhaCungCap: isWorst
      ? 'Công ty Cổ phần Tích hợp Hệ thống Hạ tầng Y tế Quốc tế Northwind-Holdings-Example-Corporation-Limited'
      : 'Công ty Tin học Cần Thơ',
    nguoiPhuTrach: isWorst ? 'Aleksandra Wiśniewska-Kowalczyk' : 'Nguyễn Minh Quân',
    mucDichSuDung: isWorst
      ? 'Xử lý hình ảnh y khoa PACS/DICOM 24/7 — <script>alert(1)</script> &amp; **ghi chú siêu dài**'
      : 'Khám chữa bệnh ngoại trú',
    ghiChuKyThuat: isWorst ? 'Dòng 1 kiểm tra bảo trì\nDòng 2 kiểm tra nhiệt độ CPU' : null,
    viTri: {
      coSo: 'Cơ sở chính',
      toaNha: 'Khối trung tâm',
      tang: 'Tầng 2',
      phongLamViec: base.tenPhong,
      viTriChiTiet: base.tenViTri,
    },
    cauHinh: {
      cpu: base.cpu,
      theHeCpu: 'Gen 13',
      soNhan: isWorst ? 96 : 14,
      soLuong: isWorst ? 192 : 20,
      ramGb: base.ramGb,
      loaiRam: 'DDR5 ECC',
      soKheRam: isWorst ? 16 : 4,
      mainboard: base.mainboard,
      biosUefi: isWorst ? 'UEFI-BIOS-AMERICAN-MEGATRENDS-VER-4.12.9001-20261201-SIGNED' : 'UEFI 2.14',
      gpu: isWorst ? 'NVIDIA RTX 6000 Ada Generation 48GB GDDR6 ECC Workstation' : 'Intel UHD 770',
      tpmPhienBan: '2.0',
      secureBoot: true,
      manHinh: 'Dell UltraSharp 27"',
      banPhim: 'Dell KB216',
      chuot: 'Dell MS116',
      domainWorkgroup: isWorst
        ? 'clinical-workstations.northwind-industries-holdings.example.com'
        : 'BVDNC.LOCAL',
      heDieuHanh: base.heDieuHanh,
      phienBanOs: base.phienBanOs,
      osBuild: '26100.2894',
      kienTrucOs: 'x64',
      trangThaiKichHoatOs: 'Đã kích hoạt bản quyền số',
      antivirus: 'Windows Defender Enterprise',
      phienBanAntivirus: '4.18.2611',
      trangThaiCapNhat: 'Mới nhất',
      maHoaODia: true,
      trangThaiBaoMat: 'Đạt chuẩn bảo mật nội bộ',
    },
    oCung:
      mode === 'empty'
        ? []
        : [
            {
              id: 'oc-1',
              tenOCung: isWorst
                ? 'Samsung PM9A3 Enterprise NVMe PCIe Gen4 U.2 Datacenter Solid State Drive — 9f8e7d6c5b4a'
                : 'Samsung 990 Pro',
              loaiOCung: LOAI_O_CUNG.NVME,
              dungLuongGb: isWorst ? 16384 : 512,
              conTrongGb: isWorst ? 12000 : 320,
              sucKhoeSmart: 'Tốt (99%)',
            },
          ],
    cardMang:
      mode === 'empty'
        ? []
        : [
            {
              id: 'cm-1',
              tenAdapter: isWorst
                ? 'Intel Ethernet Converged Network Adapter X550-T2 Dual Port 10GbE RJ45 Enterprise'
                : 'Intel Ethernet I219-LM',
              diaChiIp: base.ipChinh,
              diaChiIpv6: isWorst ? '2001:0db8:85a3:0000:0000:8a2e:0370:7334' : null,
              diaChiMac: base.macChinh,
              gateway: '10.1.1.1',
              dns: '10.1.0.2',
              vlan: isWorst ? 'VLAN-1024-CLINICAL-IMAGING-BACKBONE' : 'VLAN 10',
              laCardChinh: true,
            },
          ],
    thietBiNgoaiVi:
      mode === 'empty'
        ? []
        : [
            {
              id: 'nv-1',
              loaiThietBi: 'Màn hình chẩn đoán y khoa',
              tenThietBi: isWorst
                ? 'Barco Coronis Uniti 12MP Diagnostic Display System (MDMC-12133) — Calibrated DICOM Part 14'
                : 'Dell P2422H 24"',
              hangSanXuat: isWorst ? 'Barco Healthcare NV' : 'Dell',
              serialNumber: 'NV-001',
              tinhTrang: 'Hoạt động tốt',
            },
          ],
    baoHanh:
      mode === 'empty'
        ? []
        : [
            {
              id: 'bh-1',
              nhaCungCap: isWorst
                ? 'Công ty TNHH Dịch vụ Kỹ thuật Bảo hành Thiết bị Y tế Phương Nam — northwind-holdings.example.com'
                : 'Dell ProSupport VN',
              soHopDong: isWorst
                ? 'HD-BVDNC-2026-PROSUPPORT-PLUS-CRITICAL-9F8E7D6C5B4A'
                : 'HD-2024-018',
              ngayBatDau: '2024-03-15T00:00:00.000Z',
              ngayKetThuc: '2027-03-15T00:00:00.000Z',
              dieuKhoan: 'Bảo hành tận nơi 24/7',
            },
          ],
    lichSuTrangThai:
      mode === 'empty'
        ? []
        : [
            {
              id: 'ls-1',
              trangThaiTruoc: TRANG_THAI_TAI_SAN.DU_PHONG,
              trangThaiSau: base.trangThai,
              lyDo: isWorst
                ? 'Bàn giao đưa vào vận hành tại Trung tâm Hồi sức Tích cực — tham chiếu hồ sơ https://example.com/workspaces/bvdnc/handovers/9f8e7d6c5b4a?tab=approved'
                : 'Bàn giao đưa vào sử dụng tại khoa',
              nguoiThucHien: isWorst ? 'Aleksandra Wiśniewska-Kowalczyk' : 'Nguyễn Minh Quân',
              thoiGian: '2026-12-06T09:15:00.000Z',
            },
          ],
    lichSuCauHinh: [],
    thongTinVongDoi: {
      soBanGiao: isWorst ? 1284 : mode === 'one' ? 1 : 3,
      soDieuChuyen: isWorst ? 1000 : mode === 'one' ? 1 : 1,
      soSuaChua: isWorst ? 142 : mode === 'one' ? 1 : 2,
      soBaoTri: isWorst ? 9999 : mode === 'one' ? 1 : 6,
      soKiemKe: isWorst ? 12000 : mode === 'one' ? 1 : 4,
      soTepDinhKem: isWorst ? 48 : 2,
    },
    nhatKyGanDay:
      mode === 'empty'
        ? []
        : [
            {
              id: 'nk-1',
              nguoiThucHienId: 'user-self-1',
              tenNguoiThucHien: isWorst
                ? 'Aleksandra Wiśniewska-Kowalczyk (bartholomew.fitzgerald@northwind-industries-holdings.example.com)'
                : 'Nguyễn Minh Quân',
              hanhDong: isWorst ? 'MAY_TINH_CAP_NHAT_CAU_HINH_PHAN_CUNG_CHI_TIET' : 'MAY_TINH_CAP_NHAT',
              doiTuong: 'MayTinh',
              doiTuongId: base.id,
              ketQua: KET_QUA_NHAT_KY.THANH_CONG,
              requestId: '9f8e7d6c-5b4a-4c3d-8e2f-1a0b9c8d7e6f',
              diaChiIp: isWorst ? '2001:0db8:85a3:0000:0000:8a2e:0370:7334' : '10.1.0.10',
              duLieuTruoc: { ramGb: 16 },
              duLieuSau: { ramGb: base.ramGb },
              ngayTao: '2026-12-06T09:15:00.000Z',
            },
          ],
  };
}

function makeDashboard(mode: Exclude<BreakUiDatasetMode, 'real'>): DashboardTongQuanResponse {
  if (mode === 'empty') {
    return {
      chiSo: {
        tongTaiSan: 0,
        tongMayTinh: 0,
        dangSuDung: 0,
        duPhong: 0,
        dangSuaChua: 0,
        dangBaoTri: 0,
        huHong: 0,
        choThanhLy: 0,
        canNangCap: 0,
        sapHetBaoHanh: 0,
        chuaKiemKe: 0,
        chuaGuiHeartbeat: 0,
        yeuCauHoTroChuaXuLy: 0,
      },
      phanBoKhoaPhong: [],
      phanBoTrangThai: [],
      phanBoCpu: [],
      phanBoRam: [],
      phanBoHeDieuHanh: [],
      phanBoTuoiDoi: [],
      suaChuaTheoThang: [],
    };
  }

  if (mode === 'one') {
    return {
      chiSo: {
        tongTaiSan: 1,
        tongMayTinh: 1,
        dangSuDung: 1,
        duPhong: 0,
        dangSuaChua: 0,
        dangBaoTri: 0,
        huHong: 0,
        choThanhLy: 0,
        canNangCap: 1,
        sapHetBaoHanh: 1,
        chuaKiemKe: 1,
        chuaGuiHeartbeat: 0,
        yeuCauHoTroChuaXuLy: 1,
      },
      phanBoKhoaPhong: [
        { khoaPhongId: DEMO_DEPTS[0]!.id, tenKhoaPhong: DEMO_DEPTS[0]!.tenKhoaPhong, soLuong: 1 },
      ],
      phanBoTrangThai: [
        { trangThai: TRANG_THAI_TAI_SAN.DANG_SU_DUNG, nhan: 'Đang sử dụng', soLuong: 1 },
      ],
      phanBoCpu: [{ nhom: 'Core i5', soLuong: 1 }],
      phanBoRam: [{ nhom: '16 GB', soLuong: 1 }],
      phanBoHeDieuHanh: [{ heDieuHanh: 'Windows 11 Pro', soLuong: 1 }],
      phanBoTuoiDoi: [{ nhomTuoi: '< 3 năm', soLuong: 1 }],
      suaChuaTheoThang: [{ thang: '2026-12', soPhieu: 1, chiPhiVnd: 1500000 }],
    };
  }

  if (mode === 'worst') {
    return {
      chiSo: {
        tongTaiSan: 1284500,
        tongMayTinh: 128400,
        dangSuDung: 112450,
        duPhong: 8420,
        dangSuaChua: 4320,
        dangBaoTri: 2180,
        huHong: 1030,
        choThanhLy: 520,
        canNangCap: 19240,
        sapHetBaoHanh: 12840,
        chuaKiemKe: 3450,
        chuaGuiHeartbeat: 980,
        yeuCauHoTroChuaXuLy: 1284,
      },
      phanBoKhoaPhong: WORST_DEPTS.map((d) => ({
        khoaPhongId: d.id,
        tenKhoaPhong: d.tenKhoaPhong,
        soLuong: d.tongMayTinh,
      })),
      phanBoTrangThai: ALL_STATUSES.map((st, idx) => ({
        trangThai: st,
        nhan: NHAN_TRANG_THAI_TAI_SAN[st],
        soLuong: (idx + 1) * 1284,
      })),
      phanBoCpu: [
        { nhom: 'AMD Ryzen Threadripper PRO 7995WX Workstation', soLuong: 12840 },
        { nhom: 'Intel Core i5', soLuong: 100000 },
        { nhom: 'Khác / Chưa rõ', soLuong: 1 },
      ],
      phanBoRam: [
        { nhom: '≥ 64 GB ECC', soLuong: 12840 },
        { nhom: '16 GB', soLuong: 84210 },
      ],
      phanBoHeDieuHanh: [
        {
          heDieuHanh:
            'Windows 11 Pro for Workstations 24H2 Enterprise Long-Term Servicing Channel (LTSC)',
          soLuong: 92400,
        },
        { heDieuHanh: 'Ubuntu 24.04.1 LTS (Noble Numbat)', soLuong: 1284 },
      ],
      phanBoTuoiDoi: [
        { nhomTuoi: '< 3 năm', soLuong: 84120 },
        { nhomTuoi: '≥ 5 năm', soLuong: 12840 },
      ],
      suaChuaTheoThang: [
        { thang: '2026-11', soPhieu: 1284, chiPhiVnd: 12345678900 },
        { thang: '2026-12', soPhieu: 1, chiPhiVnd: 99999999999 },
      ],
    };
  }

  return {
    chiSo: {
      tongTaiSan: 133,
      tongMayTinh: 116,
      dangSuDung: 108,
      duPhong: 4,
      dangSuaChua: 6,
      dangBaoTri: 3,
      huHong: 2,
      choThanhLy: 1,
      canNangCap: 14,
      sapHetBaoHanh: 9,
      chuaKiemKe: 5,
      chuaGuiHeartbeat: 2,
      yeuCauHoTroChuaXuLy: 3,
    },
    phanBoKhoaPhong: DEMO_DEPTS.map((d) => ({
      khoaPhongId: d.id,
      tenKhoaPhong: d.tenKhoaPhong,
      soLuong: d.tongMayTinh,
    })),
    phanBoTrangThai: [
      { trangThai: TRANG_THAI_TAI_SAN.DANG_SU_DUNG, nhan: 'Đang sử dụng', soLuong: 108 },
      { trangThai: TRANG_THAI_TAI_SAN.DANG_SUA_CHUA, nhan: 'Đang sửa chữa', soLuong: 6 },
      { trangThai: TRANG_THAI_TAI_SAN.DU_PHONG, nhan: 'Dự phòng', soLuong: 4 },
      { trangThai: TRANG_THAI_TAI_SAN.HU_HONG, nhan: 'Hư hỏng', soLuong: 2 },
    ],
    phanBoCpu: [
      { nhom: 'Core i5', soLuong: 62 },
      { nhom: 'Core i3', soLuong: 38 },
      { nhom: 'Core i7', soLuong: 16 },
    ],
    phanBoRam: [
      { nhom: '16 GB', soLuong: 64 },
      { nhom: '8 GB', soLuong: 44 },
      { nhom: '32 GB', soLuong: 8 },
    ],
    phanBoHeDieuHanh: [
      { heDieuHanh: 'Windows 11 Pro', soLuong: 72 },
      { heDieuHanh: 'Windows 10 Pro', soLuong: 36 },
      { heDieuHanh: 'Linux', soLuong: 8 },
    ],
    phanBoTuoiDoi: [
      { nhomTuoi: '< 3 năm', soLuong: 74 },
      { nhomTuoi: '3–5 năm', soLuong: 28 },
      { nhomTuoi: '> 5 năm', soLuong: 14 },
    ],
    suaChuaTheoThang: [
      { thang: '2026-10', soPhieu: 4, chiPhiVnd: 6200000 },
      { thang: '2026-11', soPhieu: 7, chiPhiVnd: 11400000 },
      { thang: '2026-12', soPhieu: 3, chiPhiVnd: 4850000 },
    ],
  };
}

function makeItEquipment(mode: Exclude<BreakUiDatasetMode, 'real'>): DanhSachThietBiCnttResponse {
  if (mode === 'empty') {
    return {
      danhSach: [],
      thongKe: {
        tongDanhMuc: 0,
        tongSoLuongBanGiao: 0,
        tongSoLuongThucTe: 0,
        tongSoLuongHong: 0,
        soMucHong: 0,
        soMucChenhLech: 0,
        soPhieuDangMuon: 0,
        tongSoLuongDangMuon: 0,
        soPhieuSapDenHan: 0,
        soPhieuQuaHan: 0,
        theoNhom: [],
      },
    };
  }

  let items: ThietBiPhongCnttItem[];
  if (mode === 'one') {
    items = [
      {
        id: 'tb-1',
        thuTu: 1,
        tenThietBi: 'Switch Cisco Catalyst 2960-X 48 Port PoE',
        nhomThietBi: NHOM_THIET_BI_CNTT.HA_TANG_CNTT,
        model: 'WS-C2960X-48FPS-L',
        serialNumber: 'FCW2145A001',
        hangSanXuat: 'Cisco',
        xuatXu: 'Mỹ',
        namSanXuat: 2024,
        soLuongBanGiao: 1,
        soLuongThucTe: 1,
        soLuongHong: 0,
        soLuongDangMuon: 0,
        soLuongKhaDung: 1,
        soPhieuQuaHan: 0,
        tanSuatSuDung: TAN_SUAT_SU_DUNG.THUONG_XUYEN,
        nguoiPhuTrach: 'Nguyễn Minh Quân',
        ghiChu: 'Tủ Rack tầng 2',
        ngayTao: '2026-01-10T00:00:00.000Z',
        ngayCapNhat: '2026-12-01T00:00:00.000Z',
      },
    ];
  } else if (mode === 'worst') {
    items = [
      {
        id: 'tb-1',
        thuTu: 1,
        tenThietBi:
          'Hệ thống tường lửa đa lớp kết hợp cân bằng tải HA cụm trung tâm dữ liệu y tế — Đặng Thị Ngọc Hân — Q3 Board Deck — FINAL (revised) v12 [approved].\nBao gồm 02 thiết bị dự phòng nóng, 04 nguồn công suất cao 1200W, 08 module quang SFP+ 10Gbps và toàn bộ phụ kiện lắp tủ Rack 42U tại phòng máy chủ chính.',
        nhomThietBi: NHOM_THIET_BI_CNTT.HA_TANG_CNTT,
        model: 'FortiGate-1800F-DC-HA-CLUSTER-ENTERPRISE-BUNDLE-REV2026',
        serialNumber: 'FG180FTK26000001-9F8E7D6C-5B4A-4C3D-8E2F',
        hangSanXuat: 'Fortinet International Holdings',
        xuatXu: 'Hoa Kỳ / Đài Loan',
        namSanXuat: 2026,
        soLuongBanGiao: 100000,
        soLuongThucTe: 98765,
        soLuongHong: 1235,
        soLuongDangMuon: 12,
        soLuongKhaDung: 97518,
        soPhieuQuaHan: 2,
        tanSuatSuDung: TAN_SUAT_SU_DUNG.THUONG_XUYEN,
        nguoiPhuTrach: 'Aleksandra Wiśniewska-Kowalczyk',
        ghiChu:
          'Ghi chú siêu dài nhiều dòng:\n1) Kiểm thử <script>alert(1)</script> &amp; **bold**\n2) Liên hệ bartholomew.fitzgerald@northwind-industries-holdings.example.com khi có sự cố mất nguồn.\n3) Đường dẫn tài liệu: https://example.com/workspaces/bvdnc/projects/datacenter-audit/docs/9f8e7d6c5b4a?tab=comments&filter=unresolved',
        ngayTao: '2026-01-10T00:00:00.000Z',
        ngayCapNhat: '2026-12-06T00:00:00.000Z',
      },
      {
        id: 'tb-2',
        thuTu: 2,
        tenThietBi: 'J',
        nhomThietBi: NHOM_THIET_BI_CNTT.DUNG_CU_KY_THUAT,
        model: null,
        serialNumber: null,
        hangSanXuat: null,
        xuatXu: null,
        namSanXuat: null,
        soLuongBanGiao: 0,
        soLuongThucTe: null,
        soLuongHong: 0,
        soLuongDangMuon: 0,
        soLuongKhaDung: 0,
        soPhieuQuaHan: 0,
        tanSuatSuDung: null,
        nguoiPhuTrach: null,
        ghiChu: null,
        ngayTao: '2026-01-10T00:00:00.000Z',
        ngayCapNhat: '2026-12-06T00:00:00.000Z',
      },
      {
        id: 'tb-3',
        thuTu: 3,
        tenThietBi: 'Benachrichtigungseinstellungen — Máy in màu tốc độ cao',
        nhomThietBi: NHOM_THIET_BI_CNTT.MAY_IN_NGOAI_VI,
        model: 'HP-Color-LaserJet-Enterprise-M856dn',
        serialNumber: 'CNB1234567',
        hangSanXuat: 'HP',
        xuatXu: 'Việt Nam',
        namSanXuat: 2025,
        soLuongBanGiao: 1284,
        soLuongThucTe: 1284,
        soLuongHong: 1,
        soLuongDangMuon: 3,
        soLuongKhaDung: 1280,
        soPhieuQuaHan: 0,
        tanSuatSuDung: TAN_SUAT_SU_DUNG.IT_SU_DUNG,
        nguoiPhuTrach: 'Christopher Alexander Montgomery III',
        ghiChu: 'Đang chờ thay cụm sấy',
        ngayTao: '2026-01-10T00:00:00.000Z',
        ngayCapNhat: '2026-12-06T00:00:00.000Z',
      },
    ];
  } else if (mode === 'huge') {
    const groups = Object.values(NHOM_THIET_BI_CNTT);
    const freqs = Object.values(TAN_SUAT_SU_DUNG);
    items = Array.from({ length: 1050 }, (_, idx) => {
      const hong = idx % 20 === 0 ? 1 : 0;
      const dangMuon = idx % 12 === 0 && hong === 0 ? 1 : 0;
      return {
        id: `tb-${idx + 1}`,
        thuTu: idx + 1,
        tenThietBi: `Thiết bị hạ tầng Phòng CNTT #${idx + 1}`,
        nhomThietBi: groups[idx % groups.length]!,
        model: `MOD-${String(idx + 1).padStart(4, '0')}`,
        serialNumber: `SN-CNTT-${String(idx + 1).padStart(5, '0')}`,
        hangSanXuat: idx % 2 === 0 ? 'Cisco' : 'Dell',
        xuatXu: 'Việt Nam',
        namSanXuat: 2023 + (idx % 4),
        soLuongBanGiao: 2,
        soLuongThucTe: idx % 15 === 0 ? null : 2,
        soLuongHong: hong,
        soLuongDangMuon: dangMuon,
        soLuongKhaDung: Math.max(0, 2 - hong - dangMuon),
        soPhieuQuaHan: 0,
        tanSuatSuDung: freqs[idx % freqs.length]!,
        nguoiPhuTrach: 'Nguyễn Minh Quân',
        ghiChu: idx % 10 === 0 ? 'Cần bảo dưỡng định kỳ quý IV' : null,
        ngayTao: '2026-01-10T00:00:00.000Z',
        ngayCapNhat: '2026-12-06T00:00:00.000Z',
      };
    });
  } else {
    items = [
      {
        id: 'tb-1',
        thuTu: 1,
        tenThietBi: 'Máy chủ Dell PowerEdge R760xs',
        nhomThietBi: NHOM_THIET_BI_CNTT.HA_TANG_CNTT,
        model: 'PowerEdge R760xs',
        serialNumber: 'DL-SRV-001',
        hangSanXuat: 'Dell',
        xuatXu: 'Malaysia',
        namSanXuat: 2025,
        soLuongBanGiao: 2,
        soLuongThucTe: 2,
        soLuongHong: 0,
        soLuongDangMuon: 0,
        soLuongKhaDung: 2,
        soPhieuQuaHan: 0,
        tanSuatSuDung: TAN_SUAT_SU_DUNG.THUONG_XUYEN,
        nguoiPhuTrach: 'Nguyễn Minh Quân',
        ghiChu: 'Cụm ảo hóa HIS/LIS',
        ngayTao: '2026-01-10T00:00:00.000Z',
        ngayCapNhat: '2026-12-01T00:00:00.000Z',
      },
      {
        id: 'tb-2',
        thuTu: 2,
        tenThietBi: 'Máy in laser HP LaserJet Pro M404dn',
        nhomThietBi: NHOM_THIET_BI_CNTT.MAY_IN_NGOAI_VI,
        model: 'M404dn',
        serialNumber: 'HP-PRN-002',
        hangSanXuat: 'HP',
        xuatXu: 'Việt Nam',
        namSanXuat: 2024,
        soLuongBanGiao: 4,
        soLuongThucTe: 3,
        soLuongHong: 1,
        soLuongDangMuon: 1,
        soLuongKhaDung: 1,
        soPhieuQuaHan: 0,
        tanSuatSuDung: TAN_SUAT_SU_DUNG.IT_SU_DUNG,
        nguoiPhuTrach: 'Trần Hữu Nghĩa',
        ghiChu: '1 máy lỗi khay giấy đang bảo hành',
        ngayTao: '2026-01-10T00:00:00.000Z',
        ngayCapNhat: '2026-12-01T00:00:00.000Z',
      },
    ];
  }

  return {
    danhSach: items,
    thongKe: {
      tongDanhMuc: items.length,
      tongSoLuongBanGiao: items.reduce((s, i) => s + i.soLuongBanGiao, 0),
      tongSoLuongThucTe: items.reduce((s, i) => s + (i.soLuongThucTe ?? 0), 0),
      tongSoLuongHong: items.reduce((s, i) => s + i.soLuongHong, 0),
      soMucHong: items.filter((i) => i.soLuongHong > 0).length,
      soMucChenhLech: items.filter(
        (i) => i.soLuongThucTe === null || i.soLuongThucTe !== i.soLuongBanGiao,
      ).length,
      soPhieuDangMuon: items.filter((i) => i.soLuongDangMuon > 0).length,
      tongSoLuongDangMuon: items.reduce((s, i) => s + i.soLuongDangMuon, 0),
      soPhieuSapDenHan: 0,
      soPhieuQuaHan: items.reduce((s, i) => s + i.soPhieuQuaHan, 0),
      theoNhom: Object.values(NHOM_THIET_BI_CNTT).map((nhom) => {
        const subset = items.filter((i) => i.nhomThietBi === nhom);
        return {
          nhom,
          soMuc: subset.length,
          tongSoLuong: subset.reduce((s, i) => s + i.soLuongBanGiao, 0),
        };
      }),
    },
  };
}

function makeUsers(mode: Exclude<BreakUiDatasetMode, 'real'>, page = 1, pageSize = 50) {
  if (mode === 'empty') {
    return { danhSach: [], tongSo: 0, trang: 1, kichThuocTrang: 50, tongTrang: 1 };
  }

  const baseRoles = [
    { id: 'role-1', maVaiTro: 'root', tenVaiTro: 'Quản trị hệ thống' },
    {
      id: 'role-2',
      maVaiTro: 'quan_tri_ha_tang',
      tenVaiTro: 'Quản trị viên Hạ tầng Công nghệ thông tin & An toàn Dữ liệu Bệnh viện',
    },
    { id: 'role-3', maVaiTro: 'quan_tri_co_ban', tenVaiTro: 'Quản trị cơ bản' },
    { id: 'role-4', maVaiTro: 'vai_tro_tuy_chinh', tenVaiTro: 'Vai trò tùy chỉnh' },
  ];

  if (mode === 'one') {
    return {
      danhSach: [
        {
          id: 'user-self-1',
          tenDangNhap: 'quantri.cntt',
          hoTen: 'An',
          email: 'a@b.test',
          chucDanh: 'Quản trị viên',
          dangHoatDong: true,
          daKhoa: false,
          mfaDaBat: true,
          buocDoiMatKhau: false,
          phamViDuLieu: PHAM_VI_DU_LIEU.TOAN_BENH_VIEN,
          lanDangNhapCuoi: '2026-12-07T06:00:00.000Z',
          vaiTro: [baseRoles[0]!],
          quyenTuVaiTro: ALL_PERMS,
          quyenRieng: [],
          soQuyenHieuLuc: 1,
          soQuyenCapThem: 0,
          soQuyenThuHoi: 0,
          soPhienHoatDong: 1,
          khoaPhongPhamVi: [],
          coSoPhamVi: [],
        },
      ],
      tongSo: 1,
      trang: 1,
      kichThuocTrang: 50,
      tongTrang: 1,
    };
  }

  if (mode === 'worst') {
    const manyDepts = Array.from({ length: 12 }, (_, i) => ({
      id: `d-${i}`,
      maKhoaPhong: `KP${i + 1}`,
      tenKhoaPhong:
        i === 0
          ? WORST_DEPTS[0]!.tenKhoaPhong
          : `Khoa Chuyên môn Kỹ thuật cao số ${i + 1}`,
    }));
    const rows = [
      {
        id: 'user-self-1',
        tenDangNhap: 'bartholomew.fitzgerald.senior.infrastructure.admin',
        hoTen: 'Aleksandra Wiśniewska-Kowalczyk',
        email: 'bartholomew.fitzgerald@northwind-industries-holdings.example.com',
        chucDanh:
          'Senior Product Design Engineer, Platform Infrastructure & Clinical Biomedical Systems',
        dangHoatDong: true,
        daKhoa: false,
        mfaDaBat: true,
        buocDoiMatKhau: true,
        phamViDuLieu: PHAM_VI_DU_LIEU.THEO_KHOA_PHONG,
        lanDangNhapCuoi: '2026-12-07T06:30:00.000Z',
        vaiTro: baseRoles,
        quyenTuVaiTro: ALL_PERMS,
        quyenRieng: [],
        soQuyenHieuLuc: 1284,
        soQuyenCapThem: 12,
        soQuyenThuHoi: 3,
        soPhienHoatDong: 1284,
        khoaPhongPhamVi: manyDepts,
        coSoPhamVi: [],
      },
      {
        id: 'user-2',
        tenDangNhap: 'j',
        hoTen: 'J',
        email: 'a@b.test',
        chucDanh: null,
        dangHoatDong: true,
        daKhoa: true,
        mfaDaBat: false,
        buocDoiMatKhau: false,
        phamViDuLieu: PHAM_VI_DU_LIEU.TOAN_BENH_VIEN,
        lanDangNhapCuoi: null,
        vaiTro: [baseRoles[2]!],
        quyenTuVaiTro: [],
        quyenRieng: [],
        soQuyenHieuLuc: 0,
        soQuyenCapThem: 0,
        soQuyenThuHoi: 0,
        soPhienHoatDong: 0,
        khoaPhongPhamVi: [],
        coSoPhamVi: [],
      },
      {
        id: 'user-3',
        tenDangNhap: 'dang.thi.ngoc.han.xss',
        hoTen: 'Đặng Thị Ngọc Hân — <script>alert(1)</script> &amp; **bold**',
        email: 'first.last+billing-notifications@sub.department.region.example.test',
        chucDanh: 'Benachrichtigungseinstellungen | Điều dưỡng trưởng',
        dangHoatDong: true,
        daKhoa: false,
        mfaDaBat: true,
        buocDoiMatKhau: false,
        phamViDuLieu: PHAM_VI_DU_LIEU.THEO_CO_SO,
        lanDangNhapCuoi: '1970-01-01T00:00:00.000Z',
        vaiTro: [baseRoles[1]!],
        quyenTuVaiTro: [],
        quyenRieng: [],
        soQuyenHieuLuc: 1,
        soQuyenCapThem: 1,
        soQuyenThuHoi: 0,
        soPhienHoatDong: 1,
        khoaPhongPhamVi: [],
        coSoPhamVi: [{ id: 'cs-1', maCoSo: 'CS1', tenCoSo: 'Cơ sở chính Bệnh viện Đại học Nam Cần Thơ' }],
      },
      {
        id: 'user-4',
        tenDangNhap: 'priya.montgomery',
        hoTen: '👩🏽‍💻 Priya | Christopher Alexander Montgomery III | نور الهدى',
        email: 'priya.ops@example.org',
        chucDanh: 'Phụ trách vận hành thiết bị',
        dangHoatDong: true,
        daKhoa: false,
        mfaDaBat: false,
        buocDoiMatKhau: false,
        phamViDuLieu: PHAM_VI_DU_LIEU.TOAN_BENH_VIEN,
        lanDangNhapCuoi: '2026-12-06T20:00:00.000Z',
        vaiTro: [baseRoles[0]!, baseRoles[3]!],
        quyenTuVaiTro: [],
        quyenRieng: [],
        soQuyenHieuLuc: 24,
        soQuyenCapThem: 0,
        soQuyenThuHoi: 0,
        soPhienHoatDong: 2,
        khoaPhongPhamVi: [],
        coSoPhamVi: [],
      },
    ];
    return { danhSach: rows, tongSo: rows.length, trang: 1, kichThuocTrang: 50, tongTrang: 1 };
  }

  if (mode === 'huge') {
    const total = 1284;
    const start = (page - 1) * pageSize;
    const count = Math.max(0, Math.min(pageSize, total - start));
    const rows = Array.from({ length: count }, (_, i) => {
      const idx = start + i;
      return {
        id: idx === 0 ? 'user-self-1' : `user-${idx + 1}`,
        tenDangNhap: `canbo.yte.${String(idx + 1).padStart(4, '0')}`,
        hoTen: `Cán bộ y tế số ${idx + 1}`,
        email: `canbo.${idx + 1}@example.com`,
        chucDanh: 'Nhân viên chuyên môn',
        dangHoatDong: true,
        daKhoa: idx % 10 === 0 && idx > 0,
        mfaDaBat: idx % 2 === 0,
        buocDoiMatKhau: idx % 7 === 0,
        phamViDuLieu: PHAM_VI_DU_LIEU.TOAN_BENH_VIEN,
        lanDangNhapCuoi: '2026-12-06T08:00:00.000Z',
        vaiTro: [baseRoles[idx % baseRoles.length]!],
        quyenTuVaiTro: ALL_PERMS,
        quyenRieng: [],
        soQuyenHieuLuc: 18,
        soQuyenCapThem: 0,
        soQuyenThuHoi: 0,
        soPhienHoatDong: 1,
        khoaPhongPhamVi: [],
        coSoPhamVi: [],
      };
    });
    return {
      danhSach: rows,
      tongSo: total,
      trang: page,
      kichThuocTrang: pageSize,
      tongTrang: Math.ceil(total / pageSize),
    };
  }

  return {
    danhSach: [
      {
        id: 'user-self-1',
        tenDangNhap: 'quantri.cntt',
        hoTen: 'Nguyễn Minh Quân',
        email: 'quantri.cntt@example.com',
        chucDanh: 'Trưởng phòng CNTT',
        dangHoatDong: true,
        daKhoa: false,
        mfaDaBat: true,
        buocDoiMatKhau: false,
        phamViDuLieu: PHAM_VI_DU_LIEU.TOAN_BENH_VIEN,
        lanDangNhapCuoi: '2026-12-07T06:10:00.000Z',
        vaiTro: [baseRoles[0]!],
        quyenTuVaiTro: ALL_PERMS,
        quyenRieng: [],
        soQuyenHieuLuc: ALL_PERMS.length,
        soQuyenCapThem: 0,
        soQuyenThuHoi: 0,
        soPhienHoatDong: 2,
        khoaPhongPhamVi: [],
        coSoPhamVi: [],
      },
      {
        id: 'user-2',
        tenDangNhap: 'ktv.nghia',
        hoTen: 'Trần Hữu Nghĩa',
        email: 'nghia.th@example.com',
        chucDanh: 'Kỹ thuật viên CNTT',
        dangHoatDong: true,
        daKhoa: false,
        mfaDaBat: false,
        buocDoiMatKhau: false,
        phamViDuLieu: PHAM_VI_DU_LIEU.THEO_KHOA_PHONG,
        lanDangNhapCuoi: '2026-12-06T16:40:00.000Z',
        vaiTro: [baseRoles[2]!],
        quyenTuVaiTro: [MA_QUYEN.MAY_TINH_XEM, MA_QUYEN.MAY_TINH_CAP_NHAT],
        quyenRieng: [],
        soQuyenHieuLuc: 6,
        soQuyenCapThem: 1,
        soQuyenThuHoi: 0,
        soPhienHoatDong: 1,
        khoaPhongPhamVi: [
          { id: DEMO_DEPTS[1]!.id, maKhoaPhong: 'KKB', tenKhoaPhong: 'Khoa Khám bệnh' },
        ],
        coSoPhamVi: [],
      },
    ],
    tongSo: 2,
    trang: 1,
    kichThuocTrang: 50,
    tongTrang: 1,
  };
}

function makeRoles(mode: Exclude<BreakUiDatasetMode, 'real'>) {
  if (mode === 'empty') return [];
  const allPermObjs = ALL_PERMS.map((ma, idx) => {
    const info = THONG_TIN_QUYEN[ma];
    return { id: `perm-${idx + 1}`, maQuyen: ma, tenQuyen: info.tenQuyen, nhomQuyen: info.nhomQuyen };
  });
  if (mode === 'one') {
    return [
      {
        id: 'role-1',
        maVaiTro: 'root',
        tenVaiTro: 'Quản trị hệ thống',
        moTa: 'Cấp quyền cao nhất hệ thống, sở hữu toàn bộ mọi quyền.',
        laHeThong: true,
        soNguoiDung: 1,
        quyen: allPermObjs,
      },
    ];
  }
  if (mode === 'worst') {
    return [
      {
        id: 'role-1',
        maVaiTro: 'root',
        tenVaiTro:
          'Quản trị hệ thống Hạ tầng Công nghệ thông tin, Bảo mật Y tế & Thiết bị Chuyên sâu Toàn Bệnh viện',
        moTa: 'Mô tả vai trò siêu dài kiểm tra wrap/clamp: <script>alert(1)</script> &amp; bartholomew.fitzgerald@northwind-industries-holdings.example.com — Benachrichtigungseinstellungen — Đặng Thị Ngọc Hân Ầ Ỡ Ặ Ự.',
        laHeThong: true,
        soNguoiDung: 1284,
        quyen: allPermObjs,
      },
      {
        id: 'role-2',
        maVaiTro: 'vai_tro_tuy_chinh_sieu_dai_khong_ngat_dong',
        tenVaiTro: 'BenachrichtigungseinstellungenCustomRoleSuperLongWithoutAnySpacesAtAll',
        moTa: null,
        laHeThong: false,
        soNguoiDung: 0,
        quyen: [],
      },
    ];
  }
  return [
    {
      id: 'role-1',
      maVaiTro: 'root',
      tenVaiTro: 'Quản trị hệ thống',
      moTa: 'Cấp quyền cao nhất hệ thống, sở hữu toàn bộ mọi quyền.',
      laHeThong: true,
      soNguoiDung: 1,
      quyen: allPermObjs,
    },
    {
      id: 'role-2',
      maVaiTro: 'quan_tri_co_ban',
      tenVaiTro: 'Quản trị cơ bản',
      moTa: 'Thao tác nghiệp vụ cơ bản về máy tính, tài sản, thiết bị CNTT và khoa phòng.',
      laHeThong: false,
      soNguoiDung: 4,
      quyen: allPermObjs.slice(0, 12),
    },
  ];
}

function makeAuditLogs(
  mode: Exclude<BreakUiDatasetMode, 'real'>,
  page: number,
  pageSize: number,
): PaginatedResponse<NhatKyHoatDongItem> {
  if (mode === 'empty') {
    return { danhSach: [], tongSo: 0, trang: 1, kichThuocTrang: pageSize, tongTrang: 1 };
  }
  if (mode === 'worst') {
    const rows: NhatKyHoatDongItem[] = [
      {
        id: 'nk-1',
        nguoiThucHienId: 'user-self-1',
        tenNguoiThucHien:
          'Aleksandra Wiśniewska-Kowalczyk (bartholomew.fitzgerald@northwind-industries-holdings.example.com)',
        hanhDong: 'CAP_NHAT_CAU_HINH_HE_THONG_PHAN_QUYEN_TOAN_BENH_VIEN',
        doiTuong:
          'MayTinh:MT-BVDNC-KHOA-HOI-SUC-TICH-CUC-CHONG-DOC-2026-0001 (<script>alert(1)</script>)',
        doiTuongId: 'mt-1',
        ketQua: KET_QUA_NHAT_KY.THANH_CONG,
        requestId: '9f8e7d6c-5b4a-4c3d-8e2f-1a0b9c8d7e6f',
        diaChiIp: '2001:0db8:85a3:0000:0000:8a2e:0370:7334',
        duLieuTruoc: { trangThai: 'DANG_SU_DUNG', ghiChu: 'Cũ' },
        duLieuSau: { trangThai: 'HU_HONG', ghiChu: '<script>alert(1)</script>' },
        ngayTao: '2026-12-07T06:50:00.000Z',
      },
      {
        id: 'nk-2',
        nguoiThucHienId: null,
        tenNguoiThucHien: 'J',
        hanhDong: 'TU_CHOI_TRUY_CAP',
        doiTuong: 'NguoiDung',
        doiTuongId: null,
        ketQua: KET_QUA_NHAT_KY.TU_CHOI,
        requestId: null,
        diaChiIp: null,
        duLieuTruoc: null,
        duLieuSau: null,
        ngayTao: '1970-01-01T00:00:00.000Z',
      },
    ];
    return { danhSach: rows, tongSo: 1284, trang: page, kichThuocTrang: pageSize, tongTrang: 52 };
  }
  if (mode === 'huge') {
    const total = 1284;
    const start = (page - 1) * pageSize;
    const count = Math.max(0, Math.min(pageSize, total - start));
    const danhSach: NhatKyHoatDongItem[] = Array.from({ length: count }, (_, idx) => {
      const n = start + idx + 1;
      return {
        id: `nk-${n}`,
        nguoiThucHienId: 'user-self-1',
        tenNguoiThucHien: `Cán bộ CNTT #${n}`,
        hanhDong: n % 3 === 0 ? 'MAY_TINH_CAP_NHAT' : n % 3 === 1 ? 'TAI_SAN_TAO_MOI' : 'TU_CHOI_TRUY_CAP',
        doiTuong: `MayTinh | MT-BV-${String(n).padStart(4, '0')}`,
        doiTuongId: `mt-${n}`,
        ketQua: n % 3 === 2 ? KET_QUA_NHAT_KY.TU_CHOI : KET_QUA_NHAT_KY.THANH_CONG,
        requestId: `9f8e7d6c-5b4a-4c3d-8e2f-${String(n).padStart(12, '0')}`,
        diaChiIp: `10.1.${Math.floor(n / 250)}.${(n % 250) + 1}`,
        duLieuTruoc: { ramGb: 8 },
        duLieuSau: { ramGb: 16 },
        ngayTao: '2026-12-06T09:15:00.000Z',
      };
    });
    return {
      danhSach,
      tongSo: total,
      trang: page,
      kichThuocTrang: pageSize,
      tongTrang: Math.ceil(total / pageSize),
    };
  }
  const demoRow: NhatKyHoatDongItem = {
    id: 'nk-1',
    nguoiThucHienId: 'user-self-1',
    tenNguoiThucHien: 'Nguyễn Minh Quân',
    hanhDong: 'MAY_TINH_CAP_NHAT',
    doiTuong: 'MayTinh | MT-BV-0001',
    doiTuongId: 'mt-1',
    ketQua: KET_QUA_NHAT_KY.THANH_CONG,
    requestId: '9f8e7d6c-5b4a-4c3d-8e2f-1a0b9c8d7e6f',
    diaChiIp: '10.1.0.10',
    duLieuTruoc: { ramGb: 8 },
    duLieuSau: { ramGb: 16 },
    ngayTao: '2026-12-06T09:15:00.000Z',
  };
  return {
    danhSach: [demoRow],
    tongSo: 1,
    trang: 1,
    kichThuocTrang: pageSize,
    tongTrang: 1,
  };
}

export function resolveBreakUiFixture(path: string, method: string): unknown | undefined {
  if (process.env.NODE_ENV !== 'development') return undefined;
  const mode = getActiveBreakUiMode();
  if (mode === 'real') return undefined;

  const [rawPathname, rawQuery = ''] = path.split('?');
  const pathname = rawPathname ?? path;
  const params = new URLSearchParams(rawQuery);
  const page = Math.max(1, Number(params.get('trang')) || 1);
  const pageSize = Math.max(1, Number(params.get('kichThuocTrang')) || 25);

  // Read-only POST preview endpoint for email reminder templates (4 BVDNC forms)
  if (pathname === '/dich-vu-cntt/nhac-han/mau/xem-truoc') {
    return {
      mauEmailId: 'HANH_CHINH',
      subject: '[BVDNC · SẮP HẾT HẠN - CÒN 7 NGÀY] Chữ ký số cá nhân (VNPT-CA) — BS.CKII Trần Thị Thu Hà (Hạn 05/01/2027)',
      html: `<!DOCTYPE html><html lang="vi"><body style="margin:0;padding:24px 12px;background:#F1F5F9;font-family:-apple-system,Segoe UI,Roboto,sans-serif;color:#0F172A;"><table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td align="center"><table role="presentation" width="620" cellspacing="0" cellpadding="0" style="max-width:620px;width:100%;background:#FFFFFF;border:1px solid #CBD5E1;border-radius:12px;overflow:hidden;"><tr><td style="background:#0E6B45;padding:20px 24px;color:#FFFFFF;"><table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td width="56" valign="middle" style="padding-right:14px;"><img src="/brand/logo-bvdnc.png" width="46" height="46" alt="Logo BVDNC" style="display:block;width:46px;height:46px;border-radius:50%;background:#FFFFFF;padding:2px;" /></td><td valign="middle"><div style="font-size:12px;font-weight:700;letter-spacing:0.06em;color:#D1FAE5;">BỆNH VIỆN ĐẠI HỌC NAM CẦN THƠ</div><div style="font-size:12px;font-weight:600;color:#D1FAE5;margin-top:2px;margin-bottom:4px;">Phòng Công nghệ thông tin</div><div style="font-size:18px;font-weight:700;color:#FFFFFF;">Thông báo nhắc gia hạn dịch vụ CNTT</div></td></tr></table></td></tr><tr><td style="padding:18px 24px 10px 24px;"><div style="background:#FFF7ED;border:1px solid #FDBA74;border-radius:8px;padding:12px 16px;font-size:14px;color:#9A3412;"><strong>Mức cảnh báo:</strong> Sắp hết hạn — <strong>Còn 7 ngày</strong> (Hạn sử dụng: 05/01/2027)</div></td></tr><tr><td style="padding:10px 24px;font-size:14px;line-height:1.65;color:#1E293B;"><p style="margin:0 0 10px 0;">Kính gửi Anh/Chị phụ trách và Quý Khoa/Phòng,</p><p style="margin:0;">Phòng Công nghệ thông tin — Bệnh viện Đại học Nam Cần Thơ trân trọng thông báo dịch vụ CNTT dưới đây đã đến mốc rà soát thời hạn sử dụng:</p></td></tr><tr><td style="padding:8px 24px 18px 24px;"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse;border:1px solid #E2E8F0;"><tr><td style="padding:10px 14px;background:#F8FAF9;border-bottom:1px solid #E2E8F0;width:36%;font-size:13px;font-weight:600;color:#475569;">Dịch vụ CNTT</td><td style="padding:10px 14px;border-bottom:1px solid #E2E8F0;font-size:14px;font-weight:700;">Chữ ký số cá nhân (VNPT-CA)</td></tr><tr><td style="padding:10px 14px;background:#F8FAF9;border-bottom:1px solid #E2E8F0;font-size:13px;font-weight:600;color:#475569;">Đối tượng sử dụng</td><td style="padding:10px 14px;border-bottom:1px solid #E2E8F0;font-size:14px;font-weight:700;">BS.CKII Trần Thị Thu Hà (NV-0102)</td></tr><tr><td style="padding:10px 14px;background:#F8FAF9;border-bottom:1px solid #E2E8F0;font-size:13px;font-weight:600;color:#475569;">Khoa / Phòng</td><td style="padding:10px 14px;border-bottom:1px solid #E2E8F0;font-size:14px;">Khoa Khám bệnh</td></tr><tr><td style="padding:10px 14px;background:#F8FAF9;font-size:13px;font-weight:600;color:#475569;">Ngày hết hạn</td><td style="padding:10px 14px;font-size:14px;font-weight:700;">05/01/2027</td></tr></table></td></tr><tr><td style="padding:14px 24px;background:#F8FAF9;border-top:1px solid #E2E8F0;font-size:12px;color:#64748B;">Phòng Công nghệ thông tin — Bệnh viện Đại học Nam Cần Thơ<br />Hệ thống Quản lý Hạ tầng &amp; Dịch vụ CNTT (QLHT-IT)</td></tr></table></td></tr></table></body></html>`,
      text: 'BỆNH VIỆN ĐẠI HỌC NAM CẦN THƠ — Thông báo nhắc gia hạn dịch vụ CNTT',
    };
  }

  // Read-only POST preview endpoint for multi-department Excel report dialog
  if (pathname === '/tong-quan/bao-cao-khoa-phong/xem-truoc') {
    return {
      ngayBaoCaoIso: '2026-12-29',
      tongKhoaPhong: 4,
      tongMayTinh: 66,
      tongNhanVien: 28,
      tongTaiKhoanCaNhan: 72,
      tongTaiKhoanKhoaPhong: 14,
      tongTaiSanKhac: 9,
      quyenXemMayTinh: true,
      quyenXemDichVu: true,
      quyenXemTaiSan: true,
      chiTietKhoaPhong: [
        {
          khoaPhongId: '11111111-1111-4111-8111-111111111101',
          maKhoaPhong: 'PCNTT',
          tenKhoaPhong: 'Phòng Công nghệ thông tin',
          soMayTinh: 16,
          soMayDangSuDung: 15,
          soNhanVien: 8,
          soTaiKhoanCaNhan: 28,
          soTaiKhoanKhoaPhong: 4,
          soTaiSanKhac: 3,
        },
        {
          khoaPhongId: '11111111-1111-4111-8111-111111111102',
          maKhoaPhong: 'PCSKH',
          tenKhoaPhong: 'Phòng Chăm sóc khách hàng',
          soMayTinh: 12,
          soMayDangSuDung: 11,
          soNhanVien: 6,
          soTaiKhoanCaNhan: 16,
          soTaiKhoanKhoaPhong: 3,
          soTaiSanKhac: 2,
        },
        {
          khoaPhongId: '11111111-1111-4111-8111-111111111103',
          maKhoaPhong: 'KKB',
          tenKhoaPhong: 'Khoa Khám bệnh',
          soMayTinh: 24,
          soMayDangSuDung: 22,
          soNhanVien: 9,
          soTaiKhoanCaNhan: 18,
          soTaiKhoanKhoaPhong: 5,
          soTaiSanKhac: 2,
        },
        {
          khoaPhongId: '11111111-1111-4111-8111-111111111104',
          maKhoaPhong: 'KCC',
          tenKhoaPhong: 'Khoa Cấp cứu',
          soMayTinh: 14,
          soMayDangSuDung: 14,
          soNhanVien: 5,
          soTaiKhoanCaNhan: 10,
          soTaiKhoanKhoaPhong: 2,
          soTaiSanKhac: 2,
        },
      ],
    };
  }

  // Guard mutations in fixture mode without calling production/local DB
  if (method !== 'GET') {
    return { thanhCong: true };
  }

  if (pathname === '/xac-thuc/toi') {
    return makeCurrentUser(mode);
  }

  if (pathname === '/xac-thuc/tai-khoan') {
    const me = makeCurrentUser(mode);
    const activeItem = {
      id: me.id,
      tenDangNhap: me.tenDangNhap,
      hoTen: me.hoTen,
      email: me.email,
      anhDaiDien: me.anhDaiDien ?? null,
      laHienTai: true,
    };
    if (mode === 'empty' || mode === 'one') {
      const single: DanhSachTaiKhoanPhienResponse = {
        danhSach: [activeItem],
        gioiHanToiDa: GIOI_HAN_TAI_KHOAN_SONG_SONG,
      };
      return single;
    }
    if (mode === 'worst' || mode === 'huge') {
      const full: DanhSachTaiKhoanPhienResponse = {
        danhSach: [
          activeItem,
          {
            id: 'user-2',
            tenDangNhap: 'j',
            hoTen: 'J',
            email: 'a@b.test',
            anhDaiDien: null,
            laHienTai: false,
          },
          {
            id: 'user-3',
            tenDangNhap: 'dang.thi.ngoc.han.xss',
            hoTen: 'Đặng Thị Ngọc Hân — <script>alert(1)</script> Ậ Ự Ỡ Ầ',
            email: 'first.last+clinical-ops@sub.department.region.example.test',
            anhDaiDien: null,
            laHienTai: false,
          },
        ],
        gioiHanToiDa: GIOI_HAN_TAI_KHOAN_SONG_SONG,
      };
      return full;
    }
    const demoAccounts: DanhSachTaiKhoanPhienResponse = {
      danhSach: [
        activeItem,
        {
          id: 'user-2',
          tenDangNhap: 'ktv.nghia',
          hoTen: 'Trần Hữu Nghĩa',
          email: 'nghia.th@example.com',
          anhDaiDien: null,
          laHienTai: false,
        },
      ],
      gioiHanToiDa: GIOI_HAN_TAI_KHOAN_SONG_SONG,
    };
    return demoAccounts;
  }

  if (pathname === '/xac-thuc/phien-dang-nhap') {
    if (mode === 'empty') return [];
    if (mode === 'worst') {
      return [
        {
          id: 'ph-1',
          userAgent:
            'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 — HospitalWorkstationClinicalClient/2026.12.07-NorthwindHoldings',
          diaChiIp: '2001:0db8:85a3:0000:0000:8a2e:0370:7334',
          ghiNho: true,
          ngayTao: '2026-11-10T01:00:00.000Z',
          lanDungCuoi: '2026-12-07T06:55:00.000Z',
          hetHanLuc: '2026-12-10T01:00:00.000Z',
          laPhienHienTai: true,
        },
        {
          id: 'ph-2',
          userAgent: null,
          diaChiIp: null,
          ghiNho: false,
          ngayTao: '2026-12-06T01:00:00.000Z',
          lanDungCuoi: '2026-12-06T18:00:00.000Z',
          hetHanLuc: '2026-12-07T18:00:00.000Z',
          laPhienHienTai: false,
        },
      ];
    }
    return [
      {
        id: 'ph-1',
        userAgent: 'Chrome 131 | Windows 11',
        diaChiIp: '10.1.0.10',
        ghiNho: true,
        ngayTao: '2026-12-01T01:00:00.000Z',
        lanDungCuoi: '2026-12-07T06:55:00.000Z',
        hetHanLuc: '2026-12-31T01:00:00.000Z',
        laPhienHienTai: true,
      },
    ];
  }

  if (pathname === '/tong-quan/dashboard') {
    return makeDashboard(mode);
  }

  if (pathname === '/khoa-phong') {
    if (mode === 'empty') return [];
    if (mode === 'one') return DEMO_DEPTS.slice(0, 1);
    if (mode === 'worst') return WORST_DEPTS;
    if (mode === 'huge') {
      return Array.from({ length: 1050 }, (_, idx) => ({
        ...DEMO_DEPTS[idx % DEMO_DEPTS.length]!,
        id: `11111111-1111-4111-8111-${String(idx + 1).padStart(12, '0')}`,
        maKhoaPhong: `KP${String(idx + 1).padStart(4, '0')}`,
        tenKhoaPhong: `Khoa Phòng Chuyên môn #${idx + 1}`,
      }));
    }
    return DEMO_DEPTS;
  }

  if (pathname.startsWith('/khoa-phong/') && pathname.endsWith('/bo-tri-so-do')) {
    return [];
  }

  if (pathname === '/khoa-phong/cay-to-chuc') {
    const depts =
      mode === 'empty'
        ? []
        : mode === 'one'
          ? DEMO_DEPTS.slice(0, 1)
          : mode === 'worst'
            ? WORST_DEPTS
            : DEMO_DEPTS;
    if (depts.length === 0) return [];
    return [
      {
        id: 'cs-1',
        tenCoSo: 'Cơ sở chính Bệnh viện Đại học Nam Cần Thơ',
        toaNha: [
          {
            id: 'tn-1',
            tenToaNha: 'Khối nhà trung tâm',
            tang: [1, 2, 3, 4].map((thuTu) => ({
              id: `tg-${thuTu}`,
              tenTang: `Tầng ${thuTu}`,
              thuTu,
              khoaPhong: depts
                .filter((d) => d.tangId === `tg-${thuTu}`)
                .map((d) => ({
                  id: d.id,
                  maKhoaPhong: d.maKhoaPhong,
                  tenKhoaPhong: d.tenKhoaPhong,
                  _count: { taiSan: d.tongMayTinh },
                  phongLamViec: [
                    {
                      id: `phong-${d.maKhoaPhong}`,
                      tenPhong:
                        mode === 'worst'
                          ? `Phòng kỹ thuật chuyên sâu ${d.tenKhoaPhong}`
                          : `Phòng làm việc ${d.maKhoaPhong}`,
                      viTri: [
                        {
                          id: `vt-${d.maKhoaPhong}`,
                          tenViTri: 'Vị trí 01',
                          _count: { taiSan: d.tongMayTinh },
                        },
                      ],
                    },
                  ],
                })),
            })),
          },
        ],
      },
    ];
  }

  if (pathname === '/vi-tri') {
    if (mode === 'empty') return [];
    const depts = mode === 'worst' ? WORST_DEPTS : mode === 'one' ? DEMO_DEPTS.slice(0, 1) : DEMO_DEPTS;
    if (mode === 'huge') {
      return Array.from({ length: 1050 }, (_, idx) => {
        const d = DEMO_DEPTS[idx % DEMO_DEPTS.length]!;
        return {
          id: `vt-${idx + 1}`,
          maViTri: `VT-${String(idx + 1).padStart(4, '0')}`,
          tenViTri: `Vị trí làm việc ${idx + 1}`,
          phongLamViec: {
            id: `p-${idx + 1}`,
            maPhong: `P${idx + 1}`,
            tenPhong: `Phòng chuyên môn ${idx + 1}`,
            khoaPhong: { id: d.id, maKhoaPhong: d.maKhoaPhong, tenKhoaPhong: d.tenKhoaPhong },
            tang: { id: d.tangId ?? 'tg-1', tenTang: d.tenTang ?? 'Tầng 1' },
          },
          _count: { taiSan: idx % 5 },
        };
      });
    }
    return depts.map((d, idx) => ({
      id: `vt-${idx + 1}`,
      maViTri:
        mode === 'worst' && idx === 0
          ? 'VT-BVDNC-HOI-SUC-TICH-CUC-CANH-TAY-BAC-0001'
          : `VT-${d.maKhoaPhong}-01`,
      tenViTri:
        mode === 'worst' && idx === 0
          ? 'Bàn trực điều dưỡng trung tâm — bartholomew.fitzgerald@northwind-industries-holdings.example.com'
          : `Vị trí 01 ${d.tenKhoaPhong}`,
      phongLamViec: {
        id: `phong-${idx + 1}`,
        maPhong: `P-${d.maKhoaPhong}`,
        tenPhong:
          mode === 'worst' && idx === 0
            ? 'Phòng Hồi sức Tích cực & Chống độc Đặc biệt — Đặng Thị Ngọc Hân — Khu kỹ thuật cao'
            : `Phòng ${d.tenKhoaPhong}`,
        khoaPhong: { id: d.id, maKhoaPhong: d.maKhoaPhong, tenKhoaPhong: d.tenKhoaPhong },
        tang: { id: d.tangId ?? 'tg-1', tenTang: d.tenTang ?? 'Tầng 1' },
      },
      _count: { taiSan: d.tongMayTinh },
    }));
  }

  if (pathname === '/may-tinh') {
    if (mode === 'empty') {
      return { danhSach: [], tongSo: 0, trang: 1, kichThuocTrang: pageSize, tongTrang: 1 };
    }
    if (mode === 'huge') {
      return makeHugeComputers(page, pageSize);
    }
    const list =
      mode === 'worst'
        ? makeWorstComputers()
        : mode === 'one'
          ? makeDemoComputers().slice(0, 1)
          : makeDemoComputers();
    return {
      danhSach: list,
      tongSo: mode === 'worst' ? 1284 : list.length,
      trang: page,
      kichThuocTrang: pageSize,
      tongTrang: mode === 'worst' ? 52 : 1,
    };
  }

  if (
    pathname.startsWith('/may-tinh/') &&
    !pathname.startsWith('/may-tinh/xuat') &&
    !pathname.startsWith('/may-tinh/nhap-excel')
  ) {
    const id = pathname.slice('/may-tinh/'.length);
    return makeComputerDetail(mode, id);
  }

  if (pathname === '/thiet-bi-cntt/cho-muon') {
    const emptyRes: DanhSachPhieuMuonThietBiCnttResponse = {
      danhSach: [],
      thongKe: {
        tongPhieu: 0,
        soPhieuDangMuon: 0,
        tongSoLuongDangMuon: 0,
        soPhieuKhongGioiHan: 0,
        soPhieuCoHan: 0,
        soPhieuSapDenHan: 0,
        soPhieuQuaHan: 0,
        soPhieuDaTra: 0,
      },
    };
    if (mode === 'empty') return emptyRes;
    const sample: DanhSachPhieuMuonThietBiCnttResponse['danhSach'] = [
      {
        id: 'pm-1',
        thietBiId: 'tb-1',
        tenThietBi: 'Đầu đọc vân tay',
        nhomThietBi: NHOM_THIET_BI_CNTT.MAY_IN_NGOAI_VI,
        model: 'ZK9500',
        serialNumber: null,
        soLuong: 1,
        khoaPhongId: null,
        donViMuon: 'Phòng Kế toán',
        nguoiMuon: 'Nguyễn Thị Lan',
        soDienThoai: '0912345678',
        tuNgay: '2026-12-20',
        denNgay: null,
        ngayTraThucTe: null,
        trangThai: TRANG_THAI_MUON_THIET_BI_CNTT.DANG_MUON,
        tinhTrangLucTra: null,
        nguoiChoMuon: 'Huỳnh Hoa An Ninh',
        nguoiNhanTra: null,
        ghiChu: 'Hỗ trợ quét vân tay khi thiếu thiết bị',
        ghiChuTra: null,
        mucThoiGian: MUC_THOI_GIAN_MUON.KHONG_GIOI_HAN,
        soNgayDaMuon: 11,
        soNgayConLai: null,
        ngayTao: '2026-12-20T01:00:00.000Z',
        ngayCapNhat: '2026-12-20T01:00:00.000Z',
      },
      {
        id: 'pm-2',
        thietBiId: 'tb-2',
        tenThietBi: 'Loa GONSIN',
        nhomThietBi: NHOM_THIET_BI_CNTT.HA_TANG_CNTT,
        model: 'GONSIN-A1',
        serialNumber: 'GS-001',
        soLuong: 1,
        khoaPhongId: null,
        donViMuon: 'Phòng Hành chính quản trị',
        nguoiMuon: 'Trần Văn Minh',
        soDienThoai: null,
        tuNgay: '2026-12-26',
        denNgay: '2026-12-29',
        ngayTraThucTe: null,
        trangThai: TRANG_THAI_MUON_THIET_BI_CNTT.DANG_MUON,
        tinhTrangLucTra: null,
        nguoiChoMuon: 'Huỳnh Hoa An Ninh',
        nguoiNhanTra: null,
        ghiChu: 'Hỗ trợ hội nghị cuối năm',
        ghiChuTra: null,
        mucThoiGian: MUC_THOI_GIAN_MUON.QUA_HAN,
        soNgayDaMuon: 5,
        soNgayConLai: -2,
        ngayTao: '2026-12-26T01:00:00.000Z',
        ngayCapNhat: '2026-12-26T01:00:00.000Z',
      },
      {
        id: 'pm-3',
        thietBiId: 'tb-2',
        tenThietBi: 'Webcam Logitech',
        nhomThietBi: NHOM_THIET_BI_CNTT.MAY_IN_NGOAI_VI,
        model: 'C270',
        serialNumber: null,
        soLuong: 1,
        khoaPhongId: null,
        donViMuon: 'Khoa Khám bệnh',
        nguoiMuon: 'Lê Thị Hoa',
        soDienThoai: null,
        tuNgay: '2026-12-10',
        denNgay: '2026-12-15',
        ngayTraThucTe: '2026-12-14',
        trangThai: TRANG_THAI_MUON_THIET_BI_CNTT.DA_TRA,
        tinhTrangLucTra: TINH_TRANG_TRA_THIET_BI.BINH_THUONG,
        nguoiChoMuon: 'Huỳnh Hoa An Ninh',
        nguoiNhanTra: 'Huỳnh Hoa An Ninh',
        ghiChu: 'Họp trực tuyến',
        ghiChuTra: 'Đầy đủ cáp kết nối',
        mucThoiGian: MUC_THOI_GIAN_MUON.DA_TRA,
        soNgayDaMuon: 4,
        soNgayConLai: null,
        ngayTao: '2026-12-10T01:00:00.000Z',
        ngayCapNhat: '2026-12-14T08:00:00.000Z',
      },
    ];
    const list = mode === 'one' ? sample.slice(0, 1) : sample;
    return {
      danhSach: list,
      thongKe: {
        tongPhieu: list.length,
        soPhieuDangMuon: list.filter((x) => x.trangThai === TRANG_THAI_MUON_THIET_BI_CNTT.DANG_MUON).length,
        tongSoLuongDangMuon: list
          .filter((x) => x.trangThai === TRANG_THAI_MUON_THIET_BI_CNTT.DANG_MUON)
          .reduce((s, x) => s + x.soLuong, 0),
        soPhieuKhongGioiHan: list.filter((x) => x.mucThoiGian === MUC_THOI_GIAN_MUON.KHONG_GIOI_HAN).length,
        soPhieuCoHan: list.filter((x) => x.trangThai === TRANG_THAI_MUON_THIET_BI_CNTT.DANG_MUON && x.denNgay !== null).length,
        soPhieuSapDenHan: list.filter((x) => x.mucThoiGian === MUC_THOI_GIAN_MUON.SAP_DEN_HAN).length,
        soPhieuQuaHan: list.filter((x) => x.mucThoiGian === MUC_THOI_GIAN_MUON.QUA_HAN).length,
        soPhieuDaTra: list.filter((x) => x.trangThai === TRANG_THAI_MUON_THIET_BI_CNTT.DA_TRA).length,
      },
    };
  }

  if (pathname === '/thiet-bi-cntt') {
    return makeItEquipment(mode);
  }

  if (pathname === '/tai-san') {
    if (mode === 'empty') {
      return { danhSach: [], tongSo: 0, trang: 1, kichThuocTrang: pageSize, tongTrang: 1 };
    }
    const computers =
      mode === 'huge'
        ? makeHugeComputers(page, pageSize).danhSach
        : mode === 'worst'
          ? makeWorstComputers()
          : mode === 'one'
            ? makeDemoComputers().slice(0, 1)
            : makeDemoComputers();
    return {
      danhSach: computers.map((m) => ({
        id: m.taiSanId,
        maTaiSan: m.maTaiSan,
        tenTaiSan: m.tenMay,
        serialNumber: m.serialNumber,
        nguoiSuDung: m.nguoiSuDung,
        trangThai: m.trangThai,
        hanBaoHanh: m.hanBaoHanh,
        nhomTaiSan: {
          id: 'nhom-1',
          tenNhom:
            mode === 'worst'
              ? 'Nhóm Thiết bị CNTT & Chẩn đoán Hình ảnh Chuyên sâu Y khoa'
              : 'Máy tính để bàn',
          laMayTinh: true,
        },
        khoaPhong: { id: m.khoaPhongId, tenKhoaPhong: m.tenKhoaPhong },
        mayTinh: { id: m.id },
      })),
      tongSo: mode === 'huge' || mode === 'worst' ? 1284 : computers.length,
      trang: page,
      kichThuocTrang: pageSize,
      tongTrang: mode === 'huge' || mode === 'worst' ? 52 : 1,
    };
  }

  if (pathname === '/tai-san/nhom') {
    if (mode === 'empty') return [];
    if (mode === 'one') {
      return [
        {
          id: 'nhom-1',
          maNhom: 'MAY_TINH',
          tenNhom: 'Máy tính',
          moTa: 'Máy tính để bàn và máy trạm.',
          laMayTinh: true,
          _count: { taiSan: 1 },
        },
      ];
    }
    if (mode === 'worst') {
      return [
        {
          id: 'nhom-1',
          maNhom: 'NHOM_THIET_BI_CHAN_DOAN_HINH_ANH_SIEU_DAI',
          tenNhom:
            'Nhóm Máy trạm Chẩn đoán Hình ảnh & Hệ thống Hạ tầng Kỹ thuật cao — Đặng Thị Ngọc Hân',
          moTa: 'Mô tả nhóm tài sản dài có đường dẫn không ngắt https://example.com/assets/groups/9f8e7d6c5b4a?filter=all và ký tự <script>alert(1)</script> &amp; **bold**.',
          laMayTinh: true,
          _count: { taiSan: 1284500 },
        },
        {
          id: 'nhom-2',
          maNhom: 'A',
          tenNhom: 'J',
          moTa: null,
          laMayTinh: false,
          _count: { taiSan: 0 },
        },
      ];
    }
    return [
      {
        id: 'nhom-1',
        maNhom: 'MAY_TINH',
        tenNhom: 'Máy tính để bàn & Laptop',
        moTa: 'Máy tính hành chính và chuyên môn y tế',
        laMayTinh: true,
        _count: { taiSan: 116 },
      },
      {
        id: 'nhom-2',
        maNhom: 'MAY_IN',
        tenNhom: 'Máy in & Máy quét',
        moTa: 'Thiết bị in đơn thuốc, xét nghiệm, mã vạch',
        laMayTinh: false,
        _count: { taiSan: 34 },
      },
    ];
  }

  if (pathname === '/nguoi-dung') {
    return makeUsers(mode, page, pageSize);
  }

  if (pathname === '/nguoi-dung/tham-chieu') {
    const roles = makeRoles(mode);
    const depts = mode === 'worst' ? WORST_DEPTS : DEMO_DEPTS;
    return {
      vaiTro: roles,
      quyen: ALL_PERMS.map((ma, idx) => {
        const info = THONG_TIN_QUYEN[ma];
        return {
          id: `perm-${idx + 1}`,
          maQuyen: ma,
          tenQuyen: info.tenQuyen,
          nhomQuyen: info.nhomQuyen,
        };
      }),
      khoaPhong: depts.map((d) => ({
        id: d.id,
        maKhoaPhong: d.maKhoaPhong,
        tenKhoaPhong: d.tenKhoaPhong,
        coSoId: d.coSoId,
      })),
      coSo: [{ id: 'cs-1', maCoSo: 'CS1', tenCoSo: 'Cơ sở chính — Cần Thơ' }],
      cauHinhMatKhau: { doDaiMatKhauMacDinh: 9, buocDoiMatKhauMacDinh: true },
    };
  }

  if (pathname === '/vai-tro') {
    return makeRoles(mode);
  }

  if (pathname === '/phan-quyen') {
    if (mode === 'empty') return [];
    const list = ALL_PERMS.map((ma, idx) => {
      const info = THONG_TIN_QUYEN[ma];
      return {
        id: `perm-${idx + 1}`,
        maQuyen: ma,
        tenQuyen:
          mode === 'worst' && idx === 0
            ? `${info.tenQuyen} — Benachrichtigungseinstellungen — Đặng Thị Ngọc Hân`
            : info.tenQuyen,
        nhomQuyen: info.nhomQuyen,
      };
    });
    return mode === 'one' ? list.slice(0, 1) : list;
  }

  if (pathname === '/nhat-ky') {
    return makeAuditLogs(mode, page, pageSize);
  }

  if (pathname === '/cau-hinh') {
    if (mode === 'empty') return [];
    const list: CauHinhHeThongItem[] = [
      {
        id: 'ch-1',
        khoaCauHinh: 'BUOC_DOI_MAT_KHAU_LAN_DAU',
        giaTri: 'true',
        moTa: 'Bắt buộc đổi mật khẩu lần đầu',
        nhom: 'BAO_MAT',
        ngayCapNhat: '2026-12-06T08:00:00.000Z',
      },
      {
        id: 'ch-2',
        khoaCauHinh: 'KHOA_TAI_KHOAN_SO_LAN_SAI',
        giaTri: mode === 'worst' ? '9999' : '5',
        moTa: 'Số lần đăng nhập sai tối đa',
        nhom: 'BAO_MAT',
        ngayCapNhat: '2026-12-06T08:00:00.000Z',
      },
      {
        id: 'ch-3',
        khoaCauHinh: 'MAT_KHAU_MAC_DINH_TAI_KHOAN',
        giaTri: mode === 'worst' ? 'Bvdnc@2026!VeryLongDefaultPasswordForStressTestingBreakUi123456' : 'Bvdnc@123',
        moTa: 'Mật khẩu mặc định khi cấp tài khoản',
        nhom: 'BAO_MAT',
        ngayCapNhat: '2026-12-06T08:00:00.000Z',
      },
      {
        id: 'ch-4',
        khoaCauHinh: 'CANH_BAO_BAO_HANH_NGAY',
        giaTri: mode === 'worst' ? '1284' : '60',
        moTa: 'Cảnh báo trước khi hết hạn bảo hành',
        nhom: 'CANH_BAO',
        ngayCapNhat: '2026-12-06T08:00:00.000Z',
      },
      {
        id: 'ch-5',
        khoaCauHinh: 'HEARTBEAT_MAT_LIEN_LAC_PHUT',
        giaTri: '15',
        moTa: 'Số phút mất tín hiệu để báo ngoại tuyến',
        nhom: 'GIAM_SAT',
        ngayCapNhat: '2026-12-06T08:00:00.000Z',
      },
      {
        id: 'ch-6',
        khoaCauHinh: 'NANG_CAP_RAM_TOI_THIEU_GB',
        giaTri: mode === 'worst' ? '4096' : '8',
        moTa: 'Ngưỡng RAM tối thiểu đề xuất nâng cấp',
        nhom: 'KY_THUAT',
        ngayCapNhat: '2026-12-06T08:00:00.000Z',
      },
      {
        id: 'ch-7',
        khoaCauHinh: 'NANG_CAP_TUOI_DOI_NAM',
        giaTri: mode === 'worst' ? '99' : '5',
        moTa: 'Tuổi thọ thiết bị đề xuất thay thế',
        nhom: 'KY_THUAT',
        ngayCapNhat: '2026-12-06T08:00:00.000Z',
      },
      {
        id: 'ch-8',
        khoaCauHinh: 'CHE_DO_HIEN_THI_KHONG_CO_QUYEN',
        giaTri: CHE_DO_HIEN_THI_KHONG_CO_QUYEN.HIEN_KHOA,
        moTa: 'Hiển thị mục không có quyền',
        nhom: 'PHAN_QUYEN',
        ngayCapNhat: '2026-12-06T08:00:00.000Z',
      },
    ];
    return mode === 'one' ? list.slice(0, 1) : list;
  }

  if (pathname === '/giam-sat/zabbix/cau-hinh') {
    const cfg: CauHinhZabbixTrangThai = {
      choPhepKetNoi: mode !== 'empty',
      zabbixUrl: mode === 'empty' ? null : 'http://192.168.1.20/zabbix',
      dashboardId: '1',
      cheDoXacThuc: 'USER_PASSWORD',
      tenDangNhap: mode === 'worst' ? 'bartholomew.fitzgerald.zabbix.readonly.monitor' : 'zabbix_ro',
      daCoBiMat: mode !== 'empty',
      nguonCauHinh: mode === 'empty' ? 'CHUA_CAU_HINH' : 'DATABASE',
      capNhatLuc: '2026-12-20T08:00:00.000Z',
    };
    return cfg;
  }

  if (pathname === '/giam-sat/zabbix/tong-quan') {
    if (mode === 'empty') {
      const emptyZbx: GiamSatZabbixTongQuanResponse = {
        trangThai: 'KET_NOI',
        choPhepKetNoi: true,
        nguonCauHinh: 'DATABASE',
        thongBao: null,
        zabbixBaseUrl: 'http://192.168.1.20/zabbix',
        macDinhDashboardId: '1',
        zabbixDashboardUrl: 'http://192.168.1.20/zabbix/zabbix.php?action=dashboard.view&dashboardid=1',
        phienBan: '7.0.22',
        tenDashboard: 'Global view',
        capNhatLuc: '2026-12-20T08:00:00.000Z',
        chiSo: {
          tongHost: 0,
          hostHoatDong: 0,
          hostMatKetNoi: 0,
          hostMixed: 0,
          hostKhongRo: 0,
          tongSuCo: 0,
          suCoTheoMucDo: { '0': 0, '1': 0, '2': 0, '3': 0, '4': 0, '5': 0 },
        },
        danhSachNhom: [],
        danhSachNhomChiTiet: [],
        danhSachHost: [],
        danhSachSuCo: [],
      };
      return emptyZbx;
    }

    const hostCount = mode === 'one' ? 1 : mode === 'huge' ? 120 : 4;
    const hosts: ZabbixHostItem[] = Array.from({ length: hostCount }, (_, i) => {
      const id = String(10084 + i);
      const isWorst = mode === 'worst' && i === 0;
      return {
        id,
        ten: isWorst
          ? 'Máy chủ Cụm Cơ sở Dữ liệu Chẩn đoán Hình ảnh PACS/HIS Trung tâm — Đặng Thị Ngọc Hân Ậ Ự Ỡ Ầ'
          : `Máy chủ hạ tầng #${i + 1}`,
        maHost: isWorst
          ? 'bvdnc-core-his-pacs-cluster-primary-node-0001.internal.example.test'
          : `SRV-NODE-${String(i + 1).padStart(2, '0')}`,
        ip: i % 5 === 4 ? null : `192.168.1.${20 + (i % 200)}`,
        nhom: isWorst
          ? ['Cụm máy chủ HIS & PACS trọng điểm bệnh viện', 'Linux servers']
          : ['Zabbix servers'],
        heDieuHanh: isWorst ? 'Ubuntu 24.04.1 LTS (GNU/Linux 6.8.0-49-generic x86_64)' : 'Ubuntu 24.04 LTS',
        trangThai: i % 7 === 3 ? 'MAT_KET_NOI' : 'HOAT_DONG',
        loiKetNoi: i % 7 === 3 ? 'Get value from agent failed: cannot connect to [[192.168.1.23]:10050]' : null,
        uptimeGiay: 86_400 * (i + 2) + 3_720,
        cpuPhanTram: isWorst ? 98.75 : Math.min(95, 18 + ((i * 13) % 72)),
        ramPhanTram: isWorst ? 94.4 : Math.min(92, 35 + ((i * 9) % 54)),
        ramDaDungBytes: 12 * 1024 ** 3,
        ramTongBytes: 16 * 1024 ** 3,
        mangVaoBps: 24_500_000,
        mangRaBps: 11_200_000,
        oDia: [
          {
            maODia: '/',
            nhan: isWorst ? '/var/lib/postgresql/16/main/clinical-archive-volume' : '/',
            phanTramDaDung: isWorst ? 96.5 : 48.2,
            daDungBytes: 240 * 1024 ** 3,
            tongBytes: 500 * 1024 ** 3,
          },
        ],
        lichSuCpu: [],
        lichSuRam: [],
        soSuCo: i === 0 ? 1 : 0,
      };
    });

    const summary: GiamSatZabbixTongQuanResponse = {
      trangThai: 'KET_NOI',
      choPhepKetNoi: true,
      nguonCauHinh: 'DATABASE',
      thongBao: null,
      zabbixBaseUrl: 'http://192.168.1.20/zabbix',
      macDinhDashboardId: '1',
      zabbixDashboardUrl: 'http://192.168.1.20/zabbix/zabbix.php?action=dashboard.view&dashboardid=1',
      phienBan: '7.0.22',
      tenDashboard: 'Global view',
      capNhatLuc: '2026-12-20T08:00:00.000Z',
      chiSo: {
        tongHost: hosts.length,
        hostHoatDong: hosts.filter((h) => h.trangThai === 'HOAT_DONG').length,
        hostMatKetNoi: hosts.filter((h) => h.trangThai === 'MAT_KET_NOI').length,
        hostMixed: 0,
        hostKhongRo: 0,
        tongSuCo: 1,
        suCoTheoMucDo: { '0': 0, '1': 0, '2': 0, '3': 0, '4': 1, '5': 0 },
      },
      danhSachNhom: ['Zabbix servers'],
      danhSachNhomChiTiet: [
        {
          id: '4',
          ten:
            mode === 'worst'
              ? 'Cụm máy chủ HIS & PACS trọng điểm bệnh viện — Benachrichtigungseinstellungen'
              : 'Zabbix servers',
          tongHost: hosts.length,
          hostHoatDong: hosts.filter((h) => h.trangThai === 'HOAT_DONG').length,
          hostMatKetNoi: hosts.filter((h) => h.trangThai === 'MAT_KET_NOI').length,
          hostKhongRo: 0,
          tongSuCo: 1,
          cpuTrungBinh: 42.5,
          ramTrungBinh: 64.2,
        },
      ],
      danhSachHost: hosts,
      danhSachSuCo: [
        {
          id: 'ev-9001',
          triggerId: '501',
          ten:
            mode === 'worst'
              ? 'High CPU & disk I/O utilization (>95% for 15m) on bvdnc-core-his-pacs-cluster-primary-node-0001 — <script>alert(1)</script>'
              : 'Dung lượng bộ nhớ đệm tăng cao trên máy chủ',
          mucDo: 4,
          tenHost: hosts[0]?.ten ?? 'SRV-NODE-01',
          hostId: hosts[0]?.id ?? '10084',
          thoiDiem: '2026-12-20T07:35:00.000Z',
          daXacNhan: false,
          tags: [
            { tag: 'component', value: 'memory' },
            { tag: 'scope', value: 'availability' },
          ],
        },
      ],
    };
    return summary;
  }

  if (pathname.startsWith('/giam-sat/zabbix/host/')) {
    const hostId = pathname.replace('/giam-sat/zabbix/host/', '') || '10084';
    const baseTs = Date.parse('2026-12-20T06:00:00.000Z');
    const detail: ZabbixHostDetailResponse = {
      host: {
        id: hostId,
        ten:
          mode === 'worst'
            ? 'Máy chủ Cụm Cơ sở Dữ liệu Chẩn đoán Hình ảnh PACS/HIS Trung tâm — Đặng Thị Ngọc Hân'
            : `Máy chủ hạ tầng #${hostId}`,
        maHost: `SRV-${hostId}`,
        ip: '192.168.1.20',
        nhom: ['Zabbix servers'],
        heDieuHanh: 'Ubuntu 24.04 LTS',
        trangThai: 'HOAT_DONG',
        loiKetNoi: null,
        uptimeGiay: 259_200,
        cpuPhanTram: 34.5,
        ramPhanTram: 62.1,
        ramDaDungBytes: 10 * 1024 ** 3,
        ramTongBytes: 16 * 1024 ** 3,
        mangVaoBps: 18_400_000,
        mangRaBps: 9_100_000,
        oDia: [
          {
            maODia: '/',
            nhan: '/',
            phanTramDaDung: 51.4,
            daDungBytes: 128 * 1024 ** 3,
            tongBytes: 250 * 1024 ** 3,
          },
        ],
        lichSuCpu: [],
        lichSuRam: [],
        soSuCo: 0,
      },
      khoangThoiGian: '6h',
      capNhatLuc: '2026-12-20T08:00:00.000Z',
      lichSuCpu: Array.from({ length: 12 }, (_, i) => ({
        thoiDiem: new Date(baseTs + i * 600_000).toISOString(),
        giaTri: 22 + ((i * 7) % 45),
      })),
      lichSuRam: Array.from({ length: 12 }, (_, i) => ({
        thoiDiem: new Date(baseTs + i * 600_000).toISOString(),
        giaTri: 58 + ((i * 3) % 18),
      })),
      lichSuPingMs: Array.from({ length: 12 }, (_, i) => ({
        thoiDiem: new Date(baseTs + i * 600_000).toISOString(),
        giaTri: 1.2 + (i % 4) * 0.35,
      })),
      lichSuMang: Array.from({ length: 12 }, (_, i) => ({
        thoiDiem: new Date(baseTs + i * 600_000).toISOString(),
        vaoMbps: 14.5 + (i % 5) * 2.1,
        raMbps: 6.2 + (i % 4) * 1.4,
      })),
      suCo: [],
      duLieuMoiNhat: [
        {
          id: 'it-1',
          ten: 'System uptime',
          khoa: 'system.uptime',
          giaTri: '3 ngày 0 giờ',
          donVi: 'uptime',
          capNhatLuc: '2026-12-20T08:00:00.000Z',
        },
        {
          id: 'it-2',
          ten: 'CPU utilization',
          khoa: 'system.cpu.util',
          giaTri: '34.5 %',
          donVi: '%',
          capNhatLuc: '2026-12-20T08:00:00.000Z',
        },
      ],
    };
    return detail;
  }

  if (pathname === '/dich-vu-cntt/tong-hop') {
    const isWorst = mode === 'worst';
    const danhMucCks = {
      id: 'dm-cks-1',
      maKhoa: 'CHU_KY_SO',
      maDichVu: '01',
      tenDichVu: isWorst
        ? 'Chữ ký số chuyên ngành Y tế & Ký số Bệnh án Điện tử EMR — Đặng Thị Ngọc Hân'
        : 'Chữ ký số',
      moTaQuanLy: 'Quản lý chứng thư số ký bệnh án điện tử và đơn thuốc quốc gia',
      nhanThongTinChinh: 'Số serial chứng thư',
      placeholderThongTinChinh: 'Nhập serial token/HSM',
      phamVi: 'CA_NHAN' as const,
      macDinhCoThoiHan: true,
      macDinhHienThiNhanVien: true,
      dangSuDung: true,
      thuTu: 1,
      truongThongTin: [],
      nguoiPhuTrachMacDinh: 'Phòng CNTT',
      emailThongBaoMacDinh: ['cntt@qltsbv.test'],
      ngayTao: '2026-12-01T00:00:00.000Z',
      ngayCapNhat: '2026-12-20T00:00:00.000Z',
    };
    const danhMucO365 = {
      id: 'dm-o365-1',
      maKhoa: 'MICROSOFT_365_KHOA',
      maDichVu: '02',
      tenDichVu: isWorst
        ? 'Tài khoản Microsoft 365 & Thư điện tử Nghiệp vụ Khoa Phòng — Benachrichtigungseinstellungen'
        : 'Microsoft 365 Khoa / Phòng',
      moTaQuanLy: 'Quản lý tài khoản Office 365 và hộp thư dùng chung tại các khoa phòng',
      nhanThongTinChinh: 'Tài khoản / Email đăng nhập',
      placeholderThongTinChinh: 'khoa.khambenh@qltsbv.test',
      phamVi: 'DON_VI_HE_THONG' as const,
      macDinhCoThoiHan: true,
      macDinhHienThiNhanVien: false,
      dangSuDung: true,
      thuTu: 2,
      truongThongTin: [
        {
          id: 'tr-goi',
          maTruong: 'goiBanQuyen',
          nhan: 'Gói bản quyền',
          loai: 'text' as const,
          hienThiTomTat: true,
        },
        {
          id: 'tr-may',
          maTruong: 'mayDangNhap',
          nhan: 'Máy đăng nhập',
          loai: 'text' as const,
          hienThiTomTat: true,
        },
      ],
      nguoiPhuTrachMacDinh: 'Tổ Hạ tầng CNTT',
      emailThongBaoMacDinh: ['infra@qltsbv.test'],
      ngayTao: '2026-12-01T00:00:00.000Z',
      ngayCapNhat: '2026-12-20T00:00:00.000Z',
    };

    const nvCount = mode === 'empty' ? 0 : mode === 'one' ? 1 : mode === 'huge' ? 200 : 4;
    const nhanVien: DichVuCnttTongHopDto['nhanVien'] = Array.from({ length: nvCount }, (_, idx) => {
      const laNghiViec = mode !== 'one' && idx === 2;
      const dept = isWorst
        ? WORST_DEPTS[idx % WORST_DEPTS.length]!
        : DEMO_DEPTS[idx % DEMO_DEPTS.length]!;
      const hoTen =
        isWorst && idx === 0
          ? 'GS.TS.BS Aleksandra Wiśniewska-Kowalczyk — Đặng Thị Ngọc Hân Ậ Ự Ỡ Ầ'
          : isWorst && idx === 1
            ? 'J'
            : isWorst && idx === 2
              ? '👩🏽‍💻 Priya — <script>alert(1)</script> &amp; Nghỉ việc chờ thu hồi'
              : `Nhân viên kiểm thử #${idx + 1}`;
      const dvId = `dvnv-fix-${idx + 1}`;
      return {
        id: `nv-fix-${idx + 1}`,
        maNhanVien:
          isWorst && idx === 0 ? 'NV-BVDNC-HSTC-2026-0001' : `NV-${String(idx + 1).padStart(4, '0')}`,
        hoTen,
        soCccd: String(79090000001 + idx).padStart(12, '0'),
        ngaySinh: idx === 1 && isWorst ? null : '1990-05-15',
        gioiTinh: idx % 2 === 0 ? 'Nam' : 'Nữ',
        khoaPhongId: dept.id,
        khoaPhong: dept.tenKhoaPhong,
        chucDanh:
          isWorst && idx === 0
            ? 'Trưởng trung tâm Hồi sức Tích cực & Can thiệp Tim mạch Chuyên sâu'
            : 'Bác sĩ chuyên khoa',
        soDienThoai: idx === 1 && isWorst ? null : '0909000111',
        emailCaNhan:
          isWorst && idx === 0
            ? 'bartholomew.fitzgerald@northwind-industries-holdings.example.com'
            : `nv${idx + 1}@qltsbv.test`,
        trangThaiLamViec: laNghiViec ? 'DA_NGHI_VIEC' : 'DANG_LAM_VIEC',
        ngayNghiViec: laNghiViec ? '2026-12-15' : null,
        lyDoNghiViec: laNghiViec
          ? isWorst
            ? 'Chuyển công tác sang cơ sở nghiên cứu quốc tế — cần thu hồi USB Token HSM & tài khoản HIS <script>alert(1)</script>'
            : 'Chuyển công tác'
          : null,
        daHoanTatThuHoi: false,
        ngayHoanTatThuHoi: null,
        nguoiXacNhanThuHoi: null,
        dichVu: {
          'dm-cks-1': {
            id: dvId,
            nhanVienId: `nv-fix-${idx + 1}`,
            danhMucDichVuId: 'dm-cks-1',
            loai: 'CHU_KY_SO',
            daCap: true,
            daKichHoat: !laNghiViec,
            thongTinQuanLy:
              isWorst && idx === 0
                ? 'SN-VIETTEL-CA-HSM-9F8E7D6C-5B4A-4C3D-8E2F-1A0B9C8D7E6F'
                : `SN-CKS-${String(idx + 1).padStart(4, '0')}`,
            chiTietPhu: isWorst && idx === 0 ? 'USB Token ký bệnh án điện tử PACS/EMR' : null,
            ngayCap: '2025-12-20',
            ngayHetHan: idx === 0 ? '2026-12-24' : idx === 1 ? '2026-12-18' : '2027-08-15',
            tinhTrangThuHoi: laNghiViec ? 'CHUA_THU_HOI' : 'KHONG_AP_DUNG',
            ngayThuHoi: null,
            ghiChuThuHoi: null,
            nguoiPhuTrach: 'Phòng CNTT',
            emailThongBao: ['cntt@qltsbv.test'],
            giaTriTruong: {},
            ghiChu:
              isWorst && idx === 0
                ? 'Chứng thư số ưu tiên cấp cứu — <script>alert(1)</script>'
                : null,
            lichSuGiaHan: [],
            ngayTao: '2025-12-20T00:00:00.000Z',
            ngayCapNhat: '2026-12-20T00:00:00.000Z',
          },
        },
        ngayTao: '2026-12-01T00:00:00.000Z',
        ngayCapNhat: '2026-12-20T00:00:00.000Z',
      };
    });

    const sysCount = mode === 'empty' ? 0 : mode === 'one' ? 1 : mode === 'huge' ? 120 : 3;
    const dichVuHeThong: DichVuCnttTongHopDto['dichVuHeThong'] = Array.from(
      { length: sysCount },
      (_, idx) => {
        const dept = isWorst
          ? WORST_DEPTS[idx % WORST_DEPTS.length]!
          : DEMO_DEPTS[idx % DEMO_DEPTS.length]!;
        return {
          id: `dvht-fix-${idx + 1}`,
          dichVuId: 'MICROSOFT_365_KHOA',
          danhMucDichVuId: mode === 'one' ? 'dm-cks-1' : 'dm-o365-1',
          khoaPhongId: dept.id,
          donViSuDung: dept.tenKhoaPhong,
          tenDoiTuong:
            isWorst && idx === 0
              ? 'Hộp thư điều phối cấp cứu liên viện 24/7 — Đặng Thị Ngọc Hân <script>alert(1)</script>'
              : `Tài khoản đơn vị #${idx + 1}`,
          thongTinQuanLy:
            isWorst && idx === 0
              ? 'clinical.emergency.dispatch.center@northwind-industries-holdings.example.com'
              : `khoa.${idx + 1}@qltsbv.test`,
          chiTietPhu: isWorst && idx === 0 ? 'PC-HSTC-TRUC-01' : `PC-0${idx + 1}`,
          daKichHoat: idx !== 2,
          ngayBatDau: '2026-01-10',
          ngayHetHan: idx === 0 ? '2026-12-23' : '2027-06-30',
          nguoiPhuTrach: isWorst && idx === 0 ? 'Aleksandra Wiśniewska-Kowalczyk' : 'Phòng CNTT',
          emailThongBao: ['cntt@qltsbv.test'],
          giaTriTruong: {
            goiBanQuyen: isWorst && idx === 0 ? 'Microsoft 365 E5 Clinical Compliance' : 'Office 365 A3',
            mayDangNhap: isWorst && idx === 0 ? 'BV-HSTC-WORKSTATION-0001' : `BV-PC-0${idx + 1}`,
          },
          lichSuGiaHan: [],
          ghiChu: isWorst && idx === 0 ? 'Đồng bộ danh bạ toàn bệnh viện' : null,
          ngayTao: '2026-01-10T00:00:00.000Z',
          ngayCapNhat: '2026-12-20T00:00:00.000Z',
        };
      },
    );

    const lichSuGuiGmail: DichVuCnttTongHopDto['lichSuGuiGmail'] =
      mode === 'empty'
        ? []
        : [
            {
              id: 'mail-fix-1',
              thoiGianGuiIso: '2026-12-20T01:00:00.000Z',
              nguon: 'NHAN_VIEN',
              dichVuNhanVienId: 'dvnv-fix-1',
              dichVuHeThongId: null,
              dichVuId: 'CHU_KY_SO',
              tenDichVu: danhMucCks.tenDichVu,
              doiTuong: nhanVien[0]?.hoTen ?? 'Nhân viên kiểm thử #1',
              mocId: 'moc-7',
              mocNhan: 'Còn 7 ngày',
              soNgayConLai: 4,
              ngayQuet: '2026-12-20',
              cheDoGui: 'TU_DONG',
              emailNhan: isWorst
                ? [
                    'bartholomew.fitzgerald@northwind-industries-holdings.example.com',
                    'cntt@qltsbv.test',
                  ]
                : ['cntt@qltsbv.test'],
              tieuDe: isWorst
                ? '[QLHT-IT] Cảnh báo sắp hết hạn Chữ ký số EMR — GS.TS.BS Aleksandra Wiśniewska-Kowalczyk (<script>alert(1)</script>)'
                : '[QLHT-IT] Nhắc hạn Chữ ký số còn 4 ngày',
              trangThaiGui: 'THANH_CONG',
              smtpMessageId: '<msg-20261220-0001@gmail.com>',
              thongBaoLoi: null,
            },
            ...(mode === 'one'
              ? []
              : [
                  {
                    id: 'mail-fix-2',
                    thoiGianGuiIso: '2026-12-20T01:05:00.000Z',
                    nguon: 'HE_THONG' as const,
                    dichVuNhanVienId: null,
                    dichVuHeThongId: 'dvht-fix-1',
                    dichVuId: 'MICROSOFT_365_KHOA',
                    tenDichVu: danhMucO365.tenDichVu,
                    doiTuong: dichVuHeThong[0]?.tenDoiTuong ?? 'Tài khoản đơn vị #1',
                    mocId: 'moc-7',
                    mocNhan: 'Còn 7 ngày',
                    soNgayConLai: 3,
                    ngayQuet: '2026-12-20',
                    cheDoGui: 'THU_CONG' as const,
                    emailNhan: ['infra@qltsbv.test'],
                    tieuDe: '[QLHT-IT] Cảnh báo gia hạn tài khoản Microsoft 365 đơn vị',
                    trangThaiGui: 'THAT_BAI' as const,
                    smtpMessageId: null,
                    thongBaoLoi: isWorst
                      ? 'SMTP 535-5.7.8 Username and Password not accepted for bartholomew.fitzgerald@northwind-industries-holdings.example.com (gsmtp-trace-id-9f8e7d6c5b4a)'
                      : 'Kết nối SMTP tạm thời gián đoạn',
                  },
                ]),
          ];

    const fullDv: DichVuCnttTongHopDto = {
      ngayMayChuIso: '2026-12-20',
      danhMucDichVu:
        mode === 'empty' ? [] : mode === 'one' ? [danhMucCks] : [danhMucCks, danhMucO365],
      nhanVien,
      dichVuHeThong,
      cauHinhNhacHan: {
        batNhacGmailTuDong: mode !== 'empty',
        emailNhanMacDinh: isWorst
          ? ['bartholomew.fitzgerald@northwind-industries-holdings.example.com', 'cntt@qltsbv.test']
          : ['cntt@qltsbv.test'],
        gioGuiHangNgay: '08:00',
        mauMacDinhId: 'HANH_CHINH' as const,
        guiTongHopHangNgay: false,
        mocCanhBao: [
          { id: 'moc-30', soNgayToiDa: 30, nhan: 'Sắp đến hạn', tone: 'blue', guiGmail: true, mauEmailId: null },
          { id: 'moc-15', soNgayToiDa: 15, nhan: 'Cần gia hạn', tone: 'yellow', guiGmail: true, mauEmailId: null },
          { id: 'moc-7', soNgayToiDa: 7, nhan: 'Sắp hết hạn', tone: 'orange', guiGmail: true, mauEmailId: 'KHAN_CAP' as const },
          { id: 'moc-3', soNgayToiDa: 3, nhan: 'Khẩn cấp', tone: 'red', guiGmail: true, mauEmailId: 'KHAN_CAP' as const },
          { id: 'moc-0', soNgayToiDa: 0, nhan: 'Hết hạn', tone: 'red', guiGmail: true, mauEmailId: 'KHAN_CAP' as const },
        ],
      },
      trangThaiSmtp: {
        smtpHost: 'smtp.gmail.com',
        smtpPort: 465,
        smtpSecure: true,
        smtpUser: mode === 'empty' ? null : 'cntt.thongbao@qltsbv.test',
        fromName: 'Phòng CNTT Bệnh viện',
        daCoMatKhau: mode !== 'empty',
        sanSangGui: mode !== 'empty',
        nguonCauHinh: mode === 'empty' ? 'CHUA_CAU_HINH' : 'DATABASE',
        capNhatLuc: mode === 'empty' ? null : '2026-12-20T00:00:00.000Z',
      },
      lichSuGuiGmail,
    };
    return fullDv;
  }

  return undefined;
}

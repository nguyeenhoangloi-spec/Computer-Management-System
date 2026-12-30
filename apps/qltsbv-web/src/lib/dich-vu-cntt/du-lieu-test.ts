import {
  CAU_HINH_NHAC_HAN_MAC_DINH,
  congNamIso,
  layGmailDuocCapCuaNhanVien,
  layNgayHomNayIso,
  taoDichVuNhanVienTrong,
  taoIdDichVuTuTen,
  taoMaDichVuTiepTheo,
  taoMaNhanVienTiepTheo,
  taoTenTaiKhoanTuHoTen,
  tinhSoNgayConLai,
  tinhMucCanhBaoHan,
  type BanGhiGuiGmail,
  type CapNhatCauHinhNhacHanDto,
  type CapNhatDichVuHeThongDto,
  type CapNhatNhanVienDichVuDto,
  type CapNhatSmtpDto,
  type DanhDauNghiViecDto,
  type DichVuCnttStoreData,
  type DichVuHeThong,
  type DichVuNhanVien,
  type DinhNghiaDichVu,
  type GioiTinhNhanVien,
  type GuiNhacGmailDto,
  type KetQuaGuiNhacGmailDto,
  type KetQuaKiemTraSmtpDto,
  type KhoaPhongNode,
  type KiemTraSmtpDto,
  type LuuDichVuNhanVienDto,
  type NhanVienDichVu,
  type TaoDanhMucDichVuDto,
  type TaoDichVuHeThongDto,
  type TaoNhanVienDichVuDto,
  type TinhTrangThuHoi,
} from '@/lib/dich-vu-cntt/types';

/* ============================================================================
 * Bộ dữ liệu kiểm thử cục bộ quy mô lớn cho phân hệ Dịch vụ CNTT
 * - 100% dữ liệu tổng hợp giả lập trên trình duyệt, không chứa dữ liệu thật
 * - Không gọi API ghi dữ liệu hay gửi email thật khi chế độ kiểm thử đang bật
 * - Phủ đầy đủ 4 tab (Nhân viên, Khoa phòng, Thời hạn, Danh mục)
 *   và mọi trạng thái bộ lọc (Đang dùng, Sắp hết hạn, Đã hết hạn, Chưa kích hoạt,
 *   Chưa thu hồi, Đã nghỉ việc, Còn trống, Lịch sử Gmail).
 * ============================================================================ */

export const KHOA_LUU_CHE_DO_TEST_DICH_VU = 'qltsbv-dich-vu-cntt-test-mode';
const SU_KIEN_CHE_DO_TEST = 'qltsbv:dich-vu-cntt-test-change';

export function dangKyCheDoTestDichVu(callback: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener(SU_KIEN_CHE_DO_TEST, callback);
  window.addEventListener('storage', callback);
  return () => {
    window.removeEventListener(SU_KIEN_CHE_DO_TEST, callback);
    window.removeEventListener('storage', callback);
  };
}

export function docCheDoTestDichVu(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.sessionStorage.getItem(KHOA_LUU_CHE_DO_TEST_DICH_VU) === '1';
  } catch {
    return false;
  }
}

export function ghiCheDoTestDichVu(bat: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    if (bat) {
      window.sessionStorage.setItem(KHOA_LUU_CHE_DO_TEST_DICH_VU, '1');
    } else {
      window.sessionStorage.removeItem(KHOA_LUU_CHE_DO_TEST_DICH_VU);
    }
  } catch {
    // Bỏ qua khi trình duyệt chặn sessionStorage
  }
  window.dispatchEvent(new Event(SU_KIEN_CHE_DO_TEST));
}

const TEN_MIEN_TEST = 'qltsbv.test';
const MS_MOI_NGAY = 24 * 60 * 60 * 1000;

function taoBoSinhSoGiaNgauNhien(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function congNgayIso(baseIso: string, soNgay: number): string {
  const parts = /^(\d{4})-(\d{2})-(\d{2})/.exec(baseIso);
  if (!parts) return baseIso;
  const ts =
    Date.UTC(Number(parts[1]), Number(parts[2]) - 1, Number(parts[3])) + soNgay * MS_MOI_NGAY;
  const d = new Date(ts);
  return `${String(d.getUTCFullYear()).padStart(4, '0')}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`;
}

function isoDateTimeTaiNgay(baseIso: string, lechNgay: number, gio = 8, phut = 15): string {
  const ngay = congNgayIso(baseIso, lechNgay);
  return `${ngay}T${String(gio).padStart(2, '0')}:${String(phut).padStart(2, '0')}:00.000Z`;
}

export interface BoDuLieuTestDichVuCntt {
  store: DichVuCnttStoreData;
  khoaPhongList: KhoaPhongNode[];
}

const DANH_SACH_KHOA_TEST: ReadonlyArray<{
  id: string;
  ma: string;
  ten: string;
  tang: string;
  soMay: number;
}> = [
  { id: 'test-kp-kcc', ma: 'KCC', ten: 'Khoa Cấp cứu - Hồi sức tích cực, chống độc', tang: 'Tầng 1', soMay: 24 },
  { id: 'test-kp-cdha', ma: 'CDHA', ten: 'Khoa Chẩn đoán hình ảnh', tang: 'Tầng 1', soMay: 19 },
  { id: 'test-kp-kns', ma: 'KNS', ten: 'Khoa Thăm dò chức năng và Nội soi', tang: 'Tầng 1', soMay: 12 },
  { id: 'test-kp-kkb', ma: 'KKB', ten: 'Khu Khám 1', tang: 'Tầng 1', soMay: 28 },
  { id: 'test-kp-kxn', ma: 'KXN', ten: 'Khoa Xét nghiệm', tang: 'Tầng 2', soMay: 18 },
  { id: 'test-kp-pcntt', ma: 'PCNTT', ten: 'Phòng Công nghệ thông tin', tang: 'Tầng 2', soMay: 16 },
  { id: 'test-kp-pkhth', ma: 'PKHTH', ten: 'Phòng Kế hoạch tổng hợp', tang: 'Tầng 2', soMay: 14 },
  { id: 'test-kp-phcqt', ma: 'PHCQT', ten: 'Phòng Tổ chức - Hành chính', tang: 'Tầng 2', soMay: 12 },
  { id: 'test-kp-ptckt', ma: 'PTCKT', ten: 'Phòng Tài chính - Kế toán', tang: 'Tầng 2', soMay: 15 },
  { id: 'test-kp-pqlcl', ma: 'PQLCL', ten: 'Phòng Quản lý chất lượng', tang: 'Tầng 2', soMay: 8 },
  { id: 'test-kp-pdd', ma: 'PDD', ten: 'Phòng Điều dưỡng', tang: 'Tầng 2', soMay: 7 },
  { id: 'test-kp-kdu', ma: 'KDU', ten: 'Khoa Dược', tang: 'Tầng 3', soMay: 20 },
  { id: 'test-kp-ksn', ma: 'KSN', ten: 'Khoa Sản phụ khoa', tang: 'Tầng 3', soMay: 16 },
  { id: 'test-kp-knh', ma: 'KNH', ten: 'Khoa Nhi', tang: 'Tầng 3', soMay: 14 },
  { id: 'test-kp-kgm', ma: 'KGM', ten: 'Khoa Phẫu thuật - Gây mê hồi sức', tang: 'Tầng 4', soMay: 15 },
  { id: 'test-kp-kks', ma: 'KKS', ten: 'Khoa Kiểm soát nhiễm khuẩn', tang: 'Tầng 4', soMay: 6 },
  { id: 'test-kp-knt', ma: 'KNT', ten: 'Khoa Nội tổng quát', tang: 'Tầng 5', soMay: 18 },
  { id: 'test-kp-ktm', ma: 'KTM', ten: 'Khoa Tim mạch và Can thiệp tim mạch', tang: 'Tầng 5', soMay: 14 },
  { id: 'test-kp-knk', ma: 'KNK', ten: 'Khoa Ngoại tổng hợp và Tạo hình thẩm mỹ', tang: 'Tầng 6', soMay: 17 },
  { id: 'test-kp-kmh', ma: 'KMH', ten: 'Khoa Mắt - Tai mũi họng và Răng hàm mặt', tang: 'Tầng 7', soMay: 13 },
];

const HO_TEST = [
  'Nguyễn', 'Trần', 'Lê', 'Phạm', 'Huỳnh', 'Hoàng', 'Phan', 'Vũ',
  'Võ', 'Đặng', 'Bùi', 'Đỗ', 'Hồ', 'Ngô', 'Dương', 'Lý',
] as const;

const DEM_NAM = ['Văn', 'Minh', 'Quốc', 'Hoàng', 'Gia', 'Đức', 'Thanh', 'Trung', 'Hữu', 'Tuấn'] as const;
const TEN_NAM = ['An', 'Bình', 'Cường', 'Dũng', 'Hải', 'Hùng', 'Khang', 'Khoa', 'Long', 'Nam', 'Phong', 'Phúc', 'Quân', 'Sơn', 'Thành', 'Thịnh', 'Trí', 'Tùng', 'Vinh', 'Đạt'] as const;

const DEM_NU = ['Thị', 'Ngọc', 'Thanh', 'Thu', 'Kim', 'Phương', 'Thảo', 'Hoài', 'Bích', 'Mỹ'] as const;
const TEN_NU = ['Anh', 'Châu', 'Dung', 'Giang', 'Hà', 'Hạnh', 'Hiền', 'Hoa', 'Hương', 'Lan', 'Linh', 'Mai', 'My', 'Ngân', 'Nhi', 'Oanh', 'Phương', 'Quỳnh', 'Thảo', 'Trang', 'Trâm', 'Tuyết', 'Uyên', 'Vy'] as const;

const CHUC_DANH_LAM_SANG = [
  'Bác sĩ điều trị',
  'BS.CKI điều trị',
  'BS.CKII Trưởng khoa',
  'ThS.BS Phó trưởng khoa',
  'Điều dưỡng viên',
  'Điều dưỡng trưởng khoa',
  'Hộ sinh',
  'Kỹ thuật viên y học',
] as const;

const CHUC_DANH_HANH_CHINH = [
  'Chuyên viên CNTT',
  'Kỹ sư hệ thống',
  'Chuyên viên kế hoạch',
  'Kế toán viên',
  'Chuyên viên hành chính',
  'Dược sĩ đại học',
  'Dược sĩ cao đẳng',
  'Cán bộ quản lý chất lượng',
] as const;

const LY_DO_NGHI_VIEC_TEST = [
  'Chuyển công tác sang đơn vị khác',
  'Nghỉ việc theo nguyện vọng cá nhân',
  'Hết hợp đồng lao động có thời hạn',
  'Nghỉ hưu theo chế độ',
  'Đi học chuyên khoa dài hạn',
] as const;

function taoDanhMucDichVuTest(nowIso: string): DinhNghiaDichVu[] {
  const ts = `${nowIso}T01:00:00.000Z`;
  return [
    {
      id: 'test-dm-his',
      maKhoa: 'HIS_VIETTEL',
      maDichVu: '01',
      tenDichVu: 'HIS Viettel',
      moTaQuanLy: 'Tài khoản, trạng thái hoạt động',
      nhanThongTinChinh: 'Tài khoản HIS',
      placeholderThongTinChinh: 'Nhập tên tài khoản HIS',
      phamVi: 'CA_NHAN',
      macDinhCoThoiHan: false,
      macDinhHienThiNhanVien: true,
      dangSuDung: true,
      thuTu: 1,
      truongThongTin: [
        {
          id: 'his-nhom-quyen',
          maTruong: 'nhomQuyen',
          nhan: 'Nhóm quyền / Phân hệ',
          loai: 'text',
          placeholder: 'VD: Bác sĩ điều trị, Kê đơn ngoại trú',
          batBuoc: false,
          hienThiTomTat: true,
        },
      ],
      nguoiPhuTrachMacDinh: 'Tổ Phần mềm HIS',
      emailThongBaoMacDinh: [`his-admin@${TEN_MIEN_TEST}`],
      ngayTao: ts,
      ngayCapNhat: ts,
    },
    {
      id: 'test-dm-cks',
      maKhoa: 'CHU_KY_SO',
      maDichVu: '02',
      tenDichVu: 'Chữ ký số',
      moTaQuanLy: 'Chứng thư số, hạn sử dụng',
      nhanThongTinChinh: 'Chứng thư số / Serial',
      placeholderThongTinChinh: 'Nhập mã chứng thư số hoặc serial',
      phamVi: 'CA_NHAN',
      macDinhCoThoiHan: true,
      macDinhHienThiNhanVien: true,
      dangSuDung: true,
      thuTu: 2,
      truongThongTin: [
        {
          id: 'cks-nha-cung-cap',
          maTruong: 'nhaCungCapCa',
          nhan: 'Nhà cung cấp CA',
          loai: 'select',
          tuyChon: ['Viettel-CA', 'VNPT-CA', 'BKAV-CA', 'FPT-CA', 'Khác'],
          batBuoc: false,
          hienThiTomTat: true,
        },
        {
          id: 'cks-hinh-thuc',
          maTruong: 'hinhThucKy',
          nhan: 'Hình thức ký',
          loai: 'select',
          tuyChon: ['Chữ ký số từ xa (MySign / SmartCA)', 'USB Token', 'SIM PKI'],
          batBuoc: false,
          hienThiTomTat: false,
        },
      ],
      nguoiPhuTrachMacDinh: 'Tổ Chứng thư số',
      emailThongBaoMacDinh: [`cks-cntt@${TEN_MIEN_TEST}`],
      ngayTao: ts,
      ngayCapNhat: ts,
    },
    {
      id: 'test-dm-gmail',
      maKhoa: 'GMAIL',
      maDichVu: '03',
      tenDichVu: 'Gmail',
      moTaQuanLy: 'Email, trạng thái tài khoản',
      nhanThongTinChinh: 'Địa chỉ email',
      placeholderThongTinChinh: 'Nhập địa chỉ email công vụ',
      phamVi: 'CA_NHAN',
      macDinhCoThoiHan: false,
      macDinhHienThiNhanVien: true,
      dangSuDung: true,
      thuTu: 3,
      truongThongTin: [
        {
          id: 'gmail-2fa',
          maTruong: 'xacThuc2Lop',
          nhan: 'Xác thực 2 lớp (2FA)',
          loai: 'select',
          tuyChon: ['Đã bật 2FA', 'Chưa bật 2FA'],
          batBuoc: false,
          hienThiTomTat: false,
        },
      ],
      nguoiPhuTrachMacDinh: 'Quản trị Workspace',
      emailThongBaoMacDinh: [`mail-admin@${TEN_MIEN_TEST}`],
      ngayTao: ts,
      ngayCapNhat: ts,
    },
    {
      id: 'test-dm-windows',
      maKhoa: 'WINDOWS',
      maDichVu: '04',
      tenDichVu: 'Windows',
      moTaQuanLy: 'Bản quyền, kích hoạt',
      nhanThongTinChinh: 'Bản quyền Windows',
      placeholderThongTinChinh: 'Nhập phiên bản bản quyền và mã máy',
      phamVi: 'CA_NHAN',
      macDinhCoThoiHan: false,
      macDinhHienThiNhanVien: true,
      dangSuDung: true,
      thuTu: 4,
      truongThongTin: [
        {
          id: 'win-thiet-bi',
          maTruong: 'maThietBi',
          nhan: 'Mã máy tính gắn bản quyền',
          loai: 'text',
          placeholder: 'Nhập mã máy tính',
          batBuoc: false,
          hienThiTomTat: false,
        },
      ],
      nguoiPhuTrachMacDinh: 'Tổ Hạ tầng máy trạm',
      emailThongBaoMacDinh: [],
      ngayTao: ts,
      ngayCapNhat: ts,
    },
    {
      id: 'test-dm-office',
      maKhoa: 'MICROSOFT_OFFICE',
      maDichVu: '05',
      tenDichVu: 'Microsoft Office',
      moTaQuanLy: 'Tài khoản, bản quyền, máy đăng nhập',
      nhanThongTinChinh: 'Tài khoản / Bản quyền Office',
      placeholderThongTinChinh: `VD: khoa01@${TEN_MIEN_TEST}`,
      phamVi: 'CA_NHAN',
      macDinhCoThoiHan: true,
      macDinhHienThiNhanVien: true,
      dangSuDung: true,
      thuTu: 5,
      truongThongTin: [
        {
          id: 'office-goi',
          maTruong: 'goiBanQuyen',
          nhan: 'Gói bản quyền',
          loai: 'text',
          placeholder: 'VD: Office 365 A3, Microsoft 365 Business',
          batBuoc: false,
          hienThiTomTat: true,
        },
        {
          id: 'office-may-dang-nhap',
          maTruong: 'mayDangNhap',
          nhan: 'Máy đăng nhập',
          loai: 'text',
          placeholder: 'VD: P36, Quay02, MT-BV-0102',
          batBuoc: false,
          hienThiTomTat: true,
        },
      ],
      nguoiPhuTrachMacDinh: 'Tổ Phần mềm văn phòng',
      emailThongBaoMacDinh: [`m365-admin@${TEN_MIEN_TEST}`],
      ngayTao: ts,
      ngayCapNhat: ts,
    },
    {
      id: 'test-dm-ai',
      maKhoa: 'TAI_KHOAN_AI',
      maDichVu: '06',
      tenDichVu: 'Tài khoản AI',
      moTaQuanLy: 'ChatGPT, Gemini, Claude…',
      nhanThongTinChinh: 'Tài khoản / Gói AI',
      placeholderThongTinChinh: 'Nhập nền tảng và tài khoản AI',
      phamVi: 'CA_NHAN',
      macDinhCoThoiHan: true,
      macDinhHienThiNhanVien: false,
      dangSuDung: true,
      thuTu: 6,
      truongThongTin: [
        {
          id: 'ai-nen-tang',
          maTruong: 'nenTangAi',
          nhan: 'Nền tảng AI',
          loai: 'select',
          tuyChon: ['ChatGPT', 'Gemini', 'Claude', 'Microsoft Copilot', 'Khác'],
          batBuoc: true,
          hienThiTomTat: true,
        },
        {
          id: 'ai-goi',
          maTruong: 'goiAi',
          nhan: 'Gói thuê bao',
          loai: 'text',
          placeholder: 'VD: Team, Enterprise, Pro',
          batBuoc: false,
          hienThiTomTat: true,
        },
      ],
      nguoiPhuTrachMacDinh: 'Tổ Chuyển đổi số',
      emailThongBaoMacDinh: [`ai-ops@${TEN_MIEN_TEST}`],
      ngayTao: ts,
      ngayCapNhat: ts,
    },
    {
      id: 'test-dm-av',
      maKhoa: 'DIET_VIRUS',
      maDichVu: '07',
      tenDichVu: 'Phần mềm diệt virus',
      moTaQuanLy: 'Bản quyền, thiết bị, hạn sử dụng',
      nhanThongTinChinh: 'Bản quyền diệt virus',
      placeholderThongTinChinh: 'Nhập tên sản phẩm và mã bản quyền',
      phamVi: 'DON_VI_HE_THONG',
      macDinhCoThoiHan: true,
      macDinhHienThiNhanVien: false,
      dangSuDung: true,
      thuTu: 7,
      truongThongTin: [
        {
          id: 'av-hang',
          maTruong: 'sanPhamAv',
          nhan: 'Sản phẩm bảo mật',
          loai: 'select',
          tuyChon: ['Kaspersky Endpoint', 'Bitdefender GravityZone', 'ESET PROTECT', 'Khác'],
          batBuoc: false,
          hienThiTomTat: true,
        },
        {
          id: 'av-thiet-bi',
          maTruong: 'thietBiCaiDat',
          nhan: 'Thiết bị cài đặt',
          loai: 'text',
          placeholder: 'Nhập mã máy hoặc số lượng thiết bị',
          batBuoc: false,
          hienThiTomTat: true,
        },
      ],
      nguoiPhuTrachMacDinh: 'Tổ An toàn thông tin',
      emailThongBaoMacDinh: [`soc-cntt@${TEN_MIEN_TEST}`],
      ngayTao: ts,
      ngayCapNhat: ts,
    },
    {
      id: 'test-dm-domain',
      maKhoa: 'DOMAIN_TEN_MIEN',
      maDichVu: '08',
      tenDichVu: 'Domain – Tên miền',
      moTaQuanLy: 'Nhà cung cấp, ngày hết hạn',
      nhanThongTinChinh: 'Tên miền / Dịch vụ DNS',
      placeholderThongTinChinh: 'Nhập tên miền hoặc dịch vụ DNS',
      phamVi: 'DON_VI_HE_THONG',
      macDinhCoThoiHan: true,
      macDinhHienThiNhanVien: false,
      dangSuDung: true,
      thuTu: 8,
      truongThongTin: [
        {
          id: 'dom-ncc',
          maTruong: 'nhaCungCapDomain',
          nhan: 'Nhà cung cấp tên miền',
          loai: 'text',
          placeholder: 'Nhập tên nhà cung cấp tên miền',
          batBuoc: true,
          hienThiTomTat: true,
        },
        {
          id: 'dom-ssl',
          maTruong: 'chungChiSsl',
          nhan: 'Chứng chỉ SSL / DNS',
          loai: 'text',
          placeholder: 'Nhập thông tin SSL hoặc DNS',
          batBuoc: false,
          hienThiTomTat: true,
        },
      ],
      nguoiPhuTrachMacDinh: 'Tổ Hạ tầng mạng',
      emailThongBaoMacDinh: [`infra-cntt@${TEN_MIEN_TEST}`],
      ngayTao: ts,
      ngayCapNhat: ts,
    },
    {
      id: 'test-dm-pacs',
      maKhoa: 'PACS_CDHA',
      maDichVu: '09',
      tenDichVu: 'PACS Chẩn đoán hình ảnh',
      moTaQuanLy: 'Tài khoản đọc phim DICOM, kết nối RIS/HIS',
      nhanThongTinChinh: 'Tài khoản PACS / Trạm đọc phim',
      placeholderThongTinChinh: 'Nhập tên tài khoản PACS',
      phamVi: 'CA_NHAN',
      macDinhCoThoiHan: true,
      macDinhHienThiNhanVien: false,
      dangSuDung: true,
      thuTu: 9,
      truongThongTin: [
        {
          id: 'pacs-vai-tro',
          maTruong: 'vaiTroPacs',
          nhan: 'Vai trò đọc phim',
          loai: 'select',
          tuyChon: ['Bác sĩ đọc phim', 'KTV chụp chiếu', 'Xem kết quả lâm sàng'],
          batBuoc: false,
          hienThiTomTat: true,
        },
      ],
      nguoiPhuTrachMacDinh: 'Tổ Phần mềm cận lâm sàng',
      emailThongBaoMacDinh: [`pacs-admin@${TEN_MIEN_TEST}`],
      ngayTao: ts,
      ngayCapNhat: ts,
    },
    {
      id: 'test-dm-vpn',
      maKhoa: 'VPN_NOI_BO',
      maDichVu: '10',
      tenDichVu: 'VPN Truy cập từ xa',
      moTaQuanLy: 'Tài khoản VPN mã hóa cho trực lãnh đạo và kỹ sư hệ thống',
      nhanThongTinChinh: 'Tài khoản VPN',
      placeholderThongTinChinh: 'Nhập tên tài khoản VPN',
      phamVi: 'DON_VI_HE_THONG',
      macDinhCoThoiHan: true,
      macDinhHienThiNhanVien: false,
      dangSuDung: true,
      thuTu: 10,
      truongThongTin: [
        {
          id: 'vpn-giao-thuc',
          maTruong: 'giaoThucVpn',
          nhan: 'Giao thức kết nối',
          loai: 'select',
          tuyChon: ['WireGuard', 'FortiClient SSL-VPN', 'OpenVPN'],
          batBuoc: false,
          hienThiTomTat: true,
        },
      ],
      nguoiPhuTrachMacDinh: 'Tổ An toàn thông tin',
      emailThongBaoMacDinh: [`soc-cntt@${TEN_MIEN_TEST}`],
      ngayTao: ts,
      ngayCapNhat: ts,
    },
    {
      id: 'test-dm-khac',
      maKhoa: 'DICH_VU_KHAC',
      maDichVu: '11',
      tenDichVu: 'Phần mềm kế thừa cũ (ngừng cấp mới)',
      moTaQuanLy: 'Danh mục mẫu trạng thái ngừng sử dụng để kiểm thử bộ lọc',
      nhanThongTinChinh: 'Mã tài khoản cũ',
      placeholderThongTinChinh: 'Nhập mã định danh',
      phamVi: 'DON_VI_HE_THONG',
      macDinhCoThoiHan: false,
      macDinhHienThiNhanVien: false,
      dangSuDung: false,
      thuTu: 11,
      truongThongTin: [],
      nguoiPhuTrachMacDinh: null,
      emailThongBaoMacDinh: [],
      ngayTao: ts,
      ngayCapNhat: ts,
    },
  ];
}

function taoKhoaPhongNodesTest(): KhoaPhongNode[] {
  return DANH_SACH_KHOA_TEST.map((k, idx) => ({
    id: k.id,
    maKhoaPhong: k.ma,
    tenKhoaPhong: k.ten,
    coSoId: 'test-cs-1',
    tenCoSo: 'Bệnh viện Đại học Nam Cần Thơ (Dữ liệu test)',
    toaNhaId: 'test-tn-1',
    tenToaNha: 'Khối nhà trung tâm',
    tangId: `test-tang-${(idx % 7) + 1}`,
    tenTang: k.tang,
    truongKhoa: null,
    soDienThoai: null,
    tongTaiSan: k.soMay + 6,
    tongMayTinh: k.soMay,
    dangSuDung: Math.max(1, k.soMay - 1),
    dangSuaChua: idx % 4 === 0 ? 1 : 0,
    huHong: 0,
  }));
}

function taoDanhSachNhanVienTest(
  nowIso: string,
  rand: () => number,
): NhanVienDichVu[] {
  const tongSo = 120;
  const danhSach: NhanVienDichVu[] = [];
  const usedUsernames = new Set<string>();

  const makeUniqueUsername = (hoTen: string): string => {
    const base = taoTenTaiKhoanTuHoTen(hoTen) || 'nvtest';
    if (!usedUsernames.has(base)) {
      usedUsernames.add(base);
      return base;
    }
    let idx = 2;
    while (usedUsernames.has(`${base}${idx}`)) idx += 1;
    const candidate = `${base}${idx}`;
    usedUsernames.add(candidate);
    return candidate;
  };

  // Mốc ngày hết hạn đa dạng để phủ mọi mức cảnh báo trên tab Nhân viên & tab Thời hạn
  const mocHetHanCks = [
    -42, -14, -5, -2, 0, 1, 2, 3, 5, 7, 11, 15, 21, 28,
    45, 78, 120, 185, 240, 310, 420, 560, 720,
  ];
  const caProviders = ['Viettel-CA', 'VNPT-CA', 'BKAV-CA', 'FPT-CA'] as const;
  const hinhThucKy = [
    'Chữ ký số từ xa (MySign / SmartCA)',
    'USB Token',
    'SIM PKI',
  ] as const;

  for (let i = 0; i < tongSo; i += 1) {
    const stt = i + 1;
    const isFemale = i % 2 === 1;
    const gioiTinh: GioiTinhNhanVien = isFemale ? 'Nữ' : 'Nam';
    const ho = HO_TEST[(i * 7 + Math.floor(rand() * 3)) % HO_TEST.length]!;
    const dem = isFemale
      ? DEM_NU[(i * 3 + Math.floor(rand() * 2)) % DEM_NU.length]!
      : DEM_NAM[(i * 5 + Math.floor(rand() * 2)) % DEM_NAM.length]!;
    const ten = isFemale
      ? TEN_NU[(i * 11 + Math.floor(rand() * 3)) % TEN_NU.length]!
      : TEN_NAM[(i * 13 + Math.floor(rand() * 3)) % TEN_NAM.length]!;
    const hoTen = `${ho} ${dem} ${ten}`;

    const khoa = DANH_SACH_KHOA_TEST[i % DANH_SACH_KHOA_TEST.length]!;
    const laPhongBan = khoa.ma.startsWith('P');
    const chucDanh = laPhongBan
      ? CHUC_DANH_HANH_CHINH[i % CHUC_DANH_HANH_CHINH.length]!
      : CHUC_DANH_LAM_SANG[i % CHUC_DANH_LAM_SANG.length]!;

    const nvId = `test-nv-${String(stt).padStart(4, '0')}`;
    const maNhanVien = `NV-${String(stt).padStart(4, '0')}`;
    const namSinh = 1974 + (i % 27);
    const thangSinh = (i % 12) + 1;
    const ngaySinhNum = (i % 26) + 1;
    const ngaySinh = `${namSinh}-${String(thangSinh).padStart(2, '0')}-${String(ngaySinhNum).padStart(2, '0')}`;
    const maGioiTinhCccd = namSinh >= 2000 ? (isFemale ? '3' : '2') : isFemale ? '1' : '0';
    const soCccd = `092${maGioiTinhCccd}${String(namSinh).slice(-2)}${String(100000 + stt * 73).slice(0, 6)}`;
    const soDienThoai = `0900${String(100000 + stt * 97).slice(0, 6)}`;

    const username = makeUniqueUsername(hoTen);
    const emailCaNhan = `${username}@${TEN_MIEN_TEST}`;

    // 16 nhân viên cuối nghỉ việc (10 chưa hoàn tất thu hồi, 6 đã hoàn tất thu hồi)
    const daNghiViec = i >= 104;
    const daHoanTatThuHoi = i >= 114;
    const ngayNghiViec = daNghiViec ? congNgayIso(nowIso, -(4 + (i - 104) * 6)) : null;
    const lyDoNghiViec = daNghiViec
      ? LY_DO_NGHI_VIEC_TEST[(i - 104) % LY_DO_NGHI_VIEC_TEST.length]!
      : null;

    const ngayCapGoc = congNgayIso(nowIso, -(180 + (i % 420)));
    const tsTao = `${ngayCapGoc}T01:30:00.000Z`;
    const tsCapNhat = `${nowIso}T02:00:00.000Z`;

    const dichVu: Record<string, DichVuNhanVien> = {};

    const tinhThuHoiChoDichVu = (slotIdx: number): {
      tinhTrang: TinhTrangThuHoi;
      ngayThuHoi: string | null;
      ghiChuThuHoi: string | null;
    } => {
      if (!daNghiViec) {
        return { tinhTrang: 'KHONG_AP_DUNG', ngayThuHoi: null, ghiChuThuHoi: null };
      }
      if (daHoanTatThuHoi) {
        return {
          tinhTrang: 'DA_THU_HOI',
          ngayThuHoi: congNgayIso(ngayNghiViec!, 1),
          ghiChuThuHoi: 'Đã khóa tài khoản và xác nhận bàn giao (dữ liệu test).',
        };
      }
      if (slotIdx === 0) {
        return {
          tinhTrang: 'DA_THU_HOI',
          ngayThuHoi: congNgayIso(ngayNghiViec!, 1),
          ghiChuThuHoi: 'Đã khóa tài khoản ngay khi nhận quyết định nghỉ việc.',
        };
      }
      if (slotIdx === 1 && i % 2 === 0) {
        return {
          tinhTrang: 'DANG_THU_HOI',
          ngayThuHoi: null,
          ghiChuThuHoi: 'Đang chờ bàn giao USB Token / hủy chứng thư số.',
        };
      }
      return {
        tinhTrang: 'CHUA_THU_HOI',
        ngayThuHoi: null,
        ghiChuThuHoi: null,
      };
    };

    // 1. HIS Viettel (95% có cấp; luôn cấp cho nhân viên đầu tiên để màn xem mặc định đầy đủ)
    if (i % 19 !== 18) {
      const th = tinhThuHoiChoDichVu(0);
      const chuaKichHoatHis = !daNghiViec && i % 17 === 4;
      dichVu['test-dm-his'] = {
        id: `${nvId}-his`,
        nhanVienId: nvId,
        danhMucDichVuId: 'test-dm-his',
        loai: 'HIS_VIETTEL',
        daCap: true,
        daKichHoat: !chuaKichHoatHis,
        thongTinQuanLy: username,
        chiTietPhu: chucDanh,
        ngayCap: ngayCapGoc,
        ngayHetHan: null,
        tinhTrangThuHoi: th.tinhTrang,
        ngayThuHoi: th.ngayThuHoi,
        ghiChuThuHoi: th.ghiChuThuHoi,
        nguoiPhuTrach: 'Tổ Phần mềm HIS',
        emailThongBao: [emailCaNhan],
        giaTriTruong: { nhomQuyen: chucDanh },
        ghiChu: chuaKichHoatHis ? 'Đã tạo tài khoản, chờ nhân viên đổi mật khẩu lần đầu.' : null,
        lichSuGiaHan: [],
        ngayTao: tsTao,
        ngayCapNhat: tsCapNhat,
      };
    }

    // 2. Chữ ký số (khoảng 75% nhân viên có cấp — đa dạng hạn sử dụng & lịch sử gia hạn)
    if (i % 4 !== 3) {
      const th = tinhThuHoiChoDichVu(1);
      const lechHan = mocHetHanCks[i % mocHetHanCks.length]!;
      const ngayHetHan = congNgayIso(nowIso, lechHan);
      const ca = caProviders[i % caProviders.length]!;
      const hinhThuc = hinhThucKy[i % hinhThucKy.length]!;
      const chuaKichHoatCks = !daNghiViec && i % 23 === 6;
      const coLichSuGiaHan = i % 3 === 0;
      dichVu['test-dm-cks'] = {
        id: `${nvId}-cks`,
        nhanVienId: nvId,
        danhMucDichVuId: 'test-dm-cks',
        loai: 'CHU_KY_SO',
        daCap: true,
        daKichHoat: !chuaKichHoatCks,
        thongTinQuanLy: `CTS-${ca.slice(0, 2).toUpperCase()}-${String(20260000 + stt * 17)}`,
        chiTietPhu: ca,
        ngayCap: congNgayIso(ngayHetHan, -365),
        ngayHetHan,
        tinhTrangThuHoi: th.tinhTrang,
        ngayThuHoi: th.ngayThuHoi,
        ghiChuThuHoi: th.ghiChuThuHoi,
        nguoiPhuTrach: 'Tổ Chứng thư số',
        emailThongBao: [emailCaNhan, `cks-cntt@${TEN_MIEN_TEST}`],
        giaTriTruong: {
          nhaCungCapCa: ca,
          hinhThucKy: hinhThuc,
        },
        ghiChu: lechHan <= 7 ? 'Ưu tiên gia hạn kịp thời để không gián đoạn ký bệnh án điện tử.' : null,
        lichSuGiaHan: coLichSuGiaHan
          ? [
              {
                id: `${nvId}-cks-gh-1`,
                ngayGiaHan: congNgayIso(ngayHetHan, -366),
                hanCu: congNgayIso(ngayHetHan, -365),
                hanMoi: ngayHetHan,
                nguoiThucHien: 'Quản trị viên hệ thống',
                nguoiThucHienId: null,
                ghiChu: 'Gia hạn chứng thư số định kỳ 1 năm (dữ liệu test)',
                ngayTao: `${congNgayIso(ngayHetHan, -366)}T03:00:00.000Z`,
              },
            ]
          : [],
        ngayTao: tsTao,
        ngayCapNhat: tsCapNhat,
      };
    }

    // 3. Gmail công vụ (90% có cấp)
    if (i % 10 !== 9) {
      const th = tinhThuHoiChoDichVu(2);
      const chuaKichHoatMail = !daNghiViec && i % 29 === 11;
      dichVu['test-dm-gmail'] = {
        id: `${nvId}-gmail`,
        nhanVienId: nvId,
        danhMucDichVuId: 'test-dm-gmail',
        loai: 'GMAIL',
        daCap: true,
        daKichHoat: !chuaKichHoatMail,
        thongTinQuanLy: emailCaNhan,
        chiTietPhu: i % 5 === 0 ? 'Chưa bật 2FA' : 'Đã bật 2FA',
        ngayCap: ngayCapGoc,
        ngayHetHan: null,
        tinhTrangThuHoi: th.tinhTrang,
        ngayThuHoi: th.ngayThuHoi,
        ghiChuThuHoi: th.ghiChuThuHoi,
        nguoiPhuTrach: 'Quản trị Workspace',
        emailThongBao: [emailCaNhan],
        giaTriTruong: { xacThuc2Lop: i % 5 === 0 ? 'Chưa bật 2FA' : 'Đã bật 2FA' },
        ghiChu: null,
        lichSuGiaHan: [],
        ngayTao: tsTao,
        ngayCapNhat: tsCapNhat,
      };
    }

    // 4. Windows bản quyền (65% có cấp)
    if (i % 3 !== 2) {
      const th = tinhThuHoiChoDichVu(3);
      const maMay = `MT-${khoa.ma}-${String((i % khoa.soMay) + 1).padStart(2, '0')}`;
      dichVu['test-dm-windows'] = {
        id: `${nvId}-win`,
        nhanVienId: nvId,
        danhMucDichVuId: 'test-dm-windows',
        loai: 'WINDOWS',
        daCap: true,
        daKichHoat: true,
        thongTinQuanLy: i % 2 === 0 ? 'Windows 11 Pro Education' : 'Windows 10 Pro Volume',
        chiTietPhu: maMay,
        ngayCap: ngayCapGoc,
        ngayHetHan: null,
        tinhTrangThuHoi: th.tinhTrang,
        ngayThuHoi: th.ngayThuHoi,
        ghiChuThuHoi: th.ghiChuThuHoi,
        nguoiPhuTrach: 'Tổ Hạ tầng máy trạm',
        emailThongBao: [],
        giaTriTruong: { maThietBi: maMay },
        ghiChu: null,
        lichSuGiaHan: [],
        ngayTao: tsTao,
        ngayCapNhat: tsCapNhat,
      };
    }

    // 5. Microsoft Office (60% có cấp, một phần có ngày hết hạn để xuất hiện ở Thời hạn)
    if (i % 5 !== 4 && i % 7 !== 6) {
      const th = tinhThuHoiChoDichVu(4);
      const maMay = `MT-${khoa.ma}-${String((i % khoa.soMay) + 1).padStart(2, '0')}`;
      const coHanOffice = i % 3 === 0;
      const ngayHetHanOffice = coHanOffice
        ? congNgayIso(nowIso, i % 9 === 0 ? 12 : i % 6 === 0 ? 27 : 245)
        : null;
      dichVu['test-dm-office'] = {
        id: `${nvId}-office`,
        nhanVienId: nvId,
        danhMucDichVuId: 'test-dm-office',
        loai: 'MICROSOFT_OFFICE',
        daCap: true,
        daKichHoat: !(!daNghiViec && i % 31 === 8),
        thongTinQuanLy: emailCaNhan,
        chiTietPhu: maMay,
        ngayCap: ngayCapGoc,
        ngayHetHan: ngayHetHanOffice,
        tinhTrangThuHoi: th.tinhTrang,
        ngayThuHoi: th.ngayThuHoi,
        ghiChuThuHoi: th.ghiChuThuHoi,
        nguoiPhuTrach: 'Tổ Phần mềm văn phòng',
        emailThongBao: [emailCaNhan],
        giaTriTruong: {
          goiBanQuyen: i % 4 === 0 ? 'Microsoft 365 Business' : 'Office 365 A3',
          mayDangNhap: maMay,
        },
        ghiChu: null,
        lichSuGiaHan: [],
        ngayTao: tsTao,
        ngayCapNhat: tsCapNhat,
      };
    }

    // 6. Tài khoản AI (khoảng 18 nhân viên được cấp thêm — thử danh mục không mặc định)
    if (i % 7 === 0) {
      const th = tinhThuHoiChoDichVu(5);
      const nenTang = ['ChatGPT', 'Gemini', 'Claude', 'Microsoft Copilot'][i % 4]!;
      const lechAi = i % 21 === 0 ? 4 : i % 14 === 0 ? 18 : 190;
      dichVu['test-dm-ai'] = {
        id: `${nvId}-ai`,
        nhanVienId: nvId,
        danhMucDichVuId: 'test-dm-ai',
        loai: 'TAI_KHOAN_AI',
        daCap: true,
        daKichHoat: true,
        thongTinQuanLy: emailCaNhan,
        chiTietPhu: `${nenTang} Team`,
        ngayCap: congNgayIso(nowIso, -150),
        ngayHetHan: congNgayIso(nowIso, lechAi),
        tinhTrangThuHoi: th.tinhTrang,
        ngayThuHoi: th.ngayThuHoi,
        ghiChuThuHoi: th.ghiChuThuHoi,
        nguoiPhuTrach: 'Tổ Chuyển đổi số',
        emailThongBao: [emailCaNhan, `ai-ops@${TEN_MIEN_TEST}`],
        giaTriTruong: { nenTangAi: nenTang, goiAi: 'Team Enterprise' },
        ghiChu: null,
        lichSuGiaHan: [],
        ngayTao: tsTao,
        ngayCapNhat: tsCapNhat,
      };
    }

    // 7. PACS cho nhóm CĐHA, Cấp cứu, Ngoại, Nội, Tim mạch
    if (['CDHA', 'KCC', 'KNK', 'KNT', 'KTM'].includes(khoa.ma) && i % 2 === 0) {
      const th = tinhThuHoiChoDichVu(6);
      dichVu['test-dm-pacs'] = {
        id: `${nvId}-pacs`,
        nhanVienId: nvId,
        danhMucDichVuId: 'test-dm-pacs',
        loai: 'PACS_CDHA',
        daCap: true,
        daKichHoat: true,
        thongTinQuanLy: `pacs_${username}`,
        chiTietPhu: khoa.ma === 'CDHA' ? 'Bác sĩ đọc phim' : 'Xem kết quả lâm sàng',
        ngayCap: ngayCapGoc,
        ngayHetHan: congNgayIso(nowIso, khoa.ma === 'CDHA' && i % 6 === 0 ? 9 : 165),
        tinhTrangThuHoi: th.tinhTrang,
        ngayThuHoi: th.ngayThuHoi,
        ghiChuThuHoi: th.ghiChuThuHoi,
        nguoiPhuTrach: 'Tổ Phần mềm cận lâm sàng',
        emailThongBao: [`pacs-admin@${TEN_MIEN_TEST}`],
        giaTriTruong: {
          vaiTroPacs: khoa.ma === 'CDHA' ? 'Bác sĩ đọc phim' : 'Xem kết quả lâm sàng',
        },
        ghiChu: null,
        lichSuGiaHan: [],
        ngayTao: tsTao,
        ngayCapNhat: tsCapNhat,
      };
    }

    danhSach.push({
      id: nvId,
      maNhanVien,
      hoTen,
      soCccd,
      ngaySinh,
      gioiTinh,
      khoaPhongId: khoa.id,
      khoaPhong: khoa.ten,
      chucDanh,
      soDienThoai,
      emailCaNhan,
      trangThaiLamViec: daNghiViec ? 'DA_NGHI_VIEC' : 'DANG_LAM_VIEC',
      ngayNghiViec,
      lyDoNghiViec,
      daHoanTatThuHoi,
      ngayHoanTatThuHoi: daHoanTatThuHoi && ngayNghiViec ? congNgayIso(ngayNghiViec, 2) : null,
      nguoiXacNhanThuHoi: daHoanTatThuHoi ? 'Quản trị viên hệ thống' : null,
      dichVu,
      ngayTao: tsTao,
      ngayCapNhat: tsCapNhat,
    });
  }

  return danhSach;
}

function taoDanhSachDichVuHeThongTest(nowIso: string): DichVuHeThong[] {
  const ds: DichVuHeThong[] = [];
  const ts = `${nowIso}T01:30:00.000Z`;
  let seq = 1;

  // 1. 54 tài khoản dùng chung tại 20 khoa phòng (Office 365 A3, Gmail khoa, Diệt virus phòng máy)
  for (let i = 0; i < DANH_SACH_KHOA_TEST.length; i += 1) {
    const khoa = DANH_SACH_KHOA_TEST[i]!;
    const slug = khoa.ma.toLowerCase();

    // 2 tài khoản Microsoft Office 365 A3 dùng chung mỗi khoa (gồm cả Đang dùng & Còn trống)
    for (let k = 1; k <= 2; k += 1) {
      const conTrong = k === 2 && i % 3 === 0;
      const mayLabel = conTrong ? '' : `MT-${khoa.ma}-${String(k).padStart(2, '0')}`;
      const lechHan = i % 5 === 0 && k === 1 ? 14 : 245;
      ds.push({
        id: `test-ht-${String(seq++).padStart(3, '0')}`,
        dichVuId: 'test-dm-office',
        danhMucDichVuId: 'test-dm-office',
        khoaPhongId: khoa.id,
        donViSuDung: khoa.ten,
        tenDoiTuong: `Tài khoản Office dùng chung #${k} — ${khoa.ma}`,
        thongTinQuanLy: `${slug}.office0${k}@${TEN_MIEN_TEST}`,
        chiTietPhu: mayLabel || null,
        daKichHoat: !conTrong,
        ngayBatDau: congNgayIso(nowIso, -120),
        ngayHetHan: congNgayIso(nowIso, lechHan),
        nguoiPhuTrach: 'Tổ Phần mềm văn phòng',
        emailThongBao: [`m365-admin@${TEN_MIEN_TEST}`],
        giaTriTruong: {
          goiBanQuyen: 'Office 365 A3',
          ...(mayLabel ? { mayDangNhap: mayLabel } : {}),
        },
        lichSuGiaHan: [],
        ghiChu: null,
        ngayTao: ts,
        ngayCapNhat: ts,
      });
    }

    // Hộp thư công vụ chung của khoa (14 khoa đầu)
    if (i < 14) {
      ds.push({
        id: `test-ht-${String(seq++).padStart(3, '0')}`,
        dichVuId: 'test-dm-gmail',
        danhMucDichVuId: 'test-dm-gmail',
        khoaPhongId: khoa.id,
        donViSuDung: khoa.ten,
        tenDoiTuong: `Email công vụ ${khoa.ten}`,
        thongTinQuanLy: `${slug}@${TEN_MIEN_TEST}`,
        chiTietPhu: null,
        daKichHoat: true,
        ngayBatDau: congNgayIso(nowIso, -220),
        ngayHetHan: null,
        nguoiPhuTrach: 'Quản trị Workspace',
        emailThongBao: [`mail-admin@${TEN_MIEN_TEST}`],
        giaTriTruong: {
          goiBanQuyen: 'Google Workspace',
          xacThuc2Lop: 'Đã bật 2FA',
        },
        lichSuGiaHan: [],
        ghiChu: 'Hộp thư dùng chung tiếp nhận công văn và lịch trực khoa.',
        ngayTao: ts,
        ngayCapNhat: ts,
      });
    }
  }

  // 2. 26 dịch vụ hạ tầng / toàn viện có thời hạn rõ ràng cho Tab Thời hạn
  const heThongCoHan: Array<{
    dmId: string;
    khoaIdx: number | null;
    donVi: string;
    doiTuong: string;
    thongTin: string;
    lechHan: number;
    phuTrach: string;
    email: string;
    truong: Record<string, string>;
    ghiChu: string;
  }> = [
    {
      dmId: 'test-dm-domain',
      khoaIdx: 5,
      donVi: 'Phòng Công nghệ thông tin',
      doiTuong: 'Tên miền chính cổng thông tin bệnh viện',
      thongTin: `benhvien.${TEN_MIEN_TEST}`,
      lechHan: -3,
      phuTrach: 'Phạm Đức Thịnh',
      email: `infra-cntt@${TEN_MIEN_TEST}`,
      truong: { nhaCungCapDomain: 'Mắt Bão', chungChiSsl: 'Digicert EV SSL' },
      ghiChu: 'Quá hạn 3 ngày (mô phỏng), cần ưu tiên gia hạn ngay.',
    },
    {
      dmId: 'test-dm-domain',
      khoaIdx: 5,
      donVi: 'Phòng Công nghệ thông tin',
      doiTuong: 'Chứng chỉ SSL Wildcard cổng kết quả CLS',
      thongTin: `*.cls.${TEN_MIEN_TEST}`,
      lechHan: 0,
      phuTrach: 'Phạm Đức Thịnh',
      email: `infra-cntt@${TEN_MIEN_TEST}`,
      truong: { nhaCungCapDomain: 'Mắt Bão', chungChiSsl: 'Wildcard TLS 1.3' },
      ghiChu: 'Hết hạn hôm nay (mô phỏng).',
    },
    {
      dmId: 'test-dm-av',
      khoaIdx: 5,
      donVi: 'Toàn bệnh viện',
      doiTuong: 'Bản quyền Kaspersky Endpoint — Khối Lâm sàng (250 máy)',
      thongTin: 'KES-CLINIC-250-NODES',
      lechHan: 2,
      phuTrach: 'Phạm Đức Thịnh',
      email: `soc-cntt@${TEN_MIEN_TEST}`,
      truong: { sanPhamAv: 'Kaspersky Endpoint', thietBiCaiDat: '250 máy trạm lâm sàng' },
      ghiChu: 'Mốc khẩn cấp còn 2 ngày.',
    },
    {
      dmId: 'test-dm-av',
      khoaIdx: 5,
      donVi: 'Toàn bệnh viện',
      doiTuong: 'Bản quyền Kaspersky Endpoint — Khối Hành chính (180 máy)',
      thongTin: 'KES-ADMIN-180-NODES',
      lechHan: 6,
      phuTrach: 'Phạm Đức Thịnh',
      email: `soc-cntt@${TEN_MIEN_TEST}`,
      truong: { sanPhamAv: 'Kaspersky Endpoint', thietBiCaiDat: '180 máy trạm hành chính' },
      ghiChu: 'Mốc sắp hết hạn còn 6 ngày.',
    },
    {
      dmId: 'test-dm-vpn',
      khoaIdx: 5,
      donVi: 'Phòng Công nghệ thông tin',
      doiTuong: 'Cổng VPN FortiGate dự phòng (DC-02)',
      thongTin: `vpn-dr.${TEN_MIEN_TEST}`,
      lechHan: 12,
      phuTrach: 'Phạm Đức Thịnh',
      email: `soc-cntt@${TEN_MIEN_TEST}`,
      truong: { giaoThucVpn: 'FortiClient SSL-VPN' },
      ghiChu: 'Gói bản quyền IPS + VPN cụm dự phòng.',
    },
    {
      dmId: 'test-dm-domain',
      khoaIdx: 5,
      donVi: 'Phòng Công nghệ thông tin',
      doiTuong: 'Tên miền hệ thống quản lý tài sản CNTT',
      thongTin: `qlts.${TEN_MIEN_TEST}`,
      lechHan: 22,
      phuTrach: 'Phạm Đức Thịnh',
      email: `infra-cntt@${TEN_MIEN_TEST}`,
      truong: { nhaCungCapDomain: 'Mắt Bão', chungChiSsl: 'Auto-TLS Internal' },
      ghiChu: 'Mốc sắp đến hạn 30 ngày.',
    },
    {
      dmId: 'test-dm-pacs',
      khoaIdx: 1,
      donVi: 'Khoa Chẩn đoán hình ảnh',
      doiTuong: 'Cổng đồng bộ PACS — CT 128 lát cắt',
      thongTin: 'PACS-GW-CT128',
      lechHan: 14,
      phuTrach: 'Võ Thanh Tùng',
      email: `pacs-admin@${TEN_MIEN_TEST}`,
      truong: { vaiTroPacs: 'KTV chụp chiếu' },
      ghiChu: 'Bản quyền kết nối DICOM Modality Worklist.',
    },
    {
      dmId: 'test-dm-pacs',
      khoaIdx: 1,
      donVi: 'Khoa Chẩn đoán hình ảnh',
      doiTuong: 'Cổng đồng bộ PACS — MRI 1.5 Tesla',
      thongTin: 'PACS-GW-MRI15T',
      lechHan: 29,
      phuTrach: 'Võ Thanh Tùng',
      email: `pacs-admin@${TEN_MIEN_TEST}`,
      truong: { vaiTroPacs: 'Bác sĩ đọc phim' },
      ghiChu: 'Bản quyền lưu trữ ngắn hạn tốc độ cao.',
    },
  ];

  // Bổ sung thêm 18 dịch vụ hạ tầng phủ đều các mốc hạn từ quá hạn đến 18 tháng
  const mocBoSung = [-28, -9, 1, 3, 5, 7, 9, 13, 15, 19, 26, 40, 75, 110, 165, 240, 320, 480];
  for (let j = 0; j < mocBoSung.length; j += 1) {
    const khoa = DANH_SACH_KHOA_TEST[j % DANH_SACH_KHOA_TEST.length]!;
    const dmPick = j % 3 === 0 ? 'test-dm-av' : j % 3 === 1 ? 'test-dm-vpn' : 'test-dm-domain';
    const lech = mocBoSung[j]!;
    heThongCoHan.push({
      dmId: dmPick,
      khoaIdx: j % DANH_SACH_KHOA_TEST.length,
      donVi: khoa.ten,
      doiTuong:
        dmPick === 'test-dm-av'
          ? `Gói bảo mật máy trạm — ${khoa.ma}`
          : dmPick === 'test-dm-vpn'
            ? `Kênh VPN trực chuyên môn — ${khoa.ma}`
            : `Tên miền phụ dịch vụ — ${khoa.ma}`,
      thongTin:
        dmPick === 'test-dm-av'
          ? `AV-${khoa.ma}-${String(j + 1).padStart(2, '0')}`
          : dmPick === 'test-dm-vpn'
            ? `vpn-${khoa.ma.toLowerCase()}@${TEN_MIEN_TEST}`
            : `${khoa.ma.toLowerCase()}.${TEN_MIEN_TEST}`,
      lechHan: lech,
      phuTrach: 'Tổ Hạ tầng & Bảo mật',
      email: `soc-cntt@${TEN_MIEN_TEST}`,
      truong:
        dmPick === 'test-dm-av'
          ? { sanPhamAv: 'Kaspersky Endpoint', thietBiCaiDat: `${khoa.soMay} máy` }
          : dmPick === 'test-dm-vpn'
            ? { giaoThucVpn: 'WireGuard' }
            : { nhaCungCapDomain: 'Mắt Bão', chungChiSsl: 'SSL chuẩn' },
      ghiChu: 'Bản ghi dịch vụ hệ thống dùng kiểm thử theo dõi thời hạn.',
    });
  }

  for (const item of heThongCoHan) {
    const khoa = item.khoaIdx !== null ? DANH_SACH_KHOA_TEST[item.khoaIdx]! : null;
    const ngayHetHan = congNgayIso(nowIso, item.lechHan);
    ds.push({
      id: `test-ht-${String(seq++).padStart(3, '0')}`,
      dichVuId: item.dmId,
      danhMucDichVuId: item.dmId,
      khoaPhongId: khoa?.id ?? null,
      donViSuDung: item.donVi,
      tenDoiTuong: item.doiTuong,
      thongTinQuanLy: item.thongTin,
      chiTietPhu: null,
      daKichHoat: true,
      ngayBatDau: congNgayIso(ngayHetHan, -365),
      ngayHetHan,
      nguoiPhuTrach: item.phuTrach,
      emailThongBao: [item.email],
      giaTriTruong: item.truong,
      lichSuGiaHan:
        seq % 3 === 0
          ? [
              {
                id: `test-ht-gh-${seq}`,
                ngayGiaHan: congNgayIso(ngayHetHan, -365),
                hanCu: congNgayIso(ngayHetHan, -365),
                hanMoi: ngayHetHan,
                nguoiThucHien: 'Quản trị viên hệ thống',
                nguoiThucHienId: null,
                ghiChu: 'Gia hạn chu kỳ trước (dữ liệu test)',
                ngayTao: `${congNgayIso(ngayHetHan, -365)}T02:00:00.000Z`,
              },
            ]
          : [],
      ghiChu: item.ghiChu,
      ngayTao: ts,
      ngayCapNhat: ts,
    });
  }

  return ds;
}

function taoLichSuGuiGmailTest(
  nowIso: string,
  nhanVien: ReadonlyArray<NhanVienDichVu>,
  dichVuHeThong: ReadonlyArray<DichVuHeThong>,
): BanGhiGuiGmail[] {
  const ds: BanGhiGuiGmail[] = [];
  for (let i = 0; i < 24; i += 1) {
    const laHeThong = i % 3 === 0;
    const thatBai = i % 6 === 5;
    const cheDo = i === 0 ? 'KIEM_TRA' : i % 4 === 1 ? 'THU_CONG' : 'TU_DONG';
    const lechNgay = -Math.floor(i / 2);
    const ngayQuet = congNgayIso(nowIso, lechNgay);
    const thoiGianGuiIso = isoDateTimeTaiNgay(nowIso, lechNgay, 8, (i * 7) % 55);

    if (laHeThong) {
      const ht = dichVuHeThong[(i + 54) % dichVuHeThong.length]!;
      const soNgay = tinhSoNgayConLai(ht.ngayHetHan, nowIso) ?? 5;
      const moc = tinhMucCanhBaoHan(soNgay, CAU_HINH_NHAC_HAN_MAC_DINH);
      ds.push({
        id: `test-mail-${String(i + 1).padStart(3, '0')}`,
        thoiGianGuiIso,
        nguon: 'HE_THONG',
        dichVuNhanVienId: null,
        dichVuHeThongId: ht.id,
        dichVuId: ht.danhMucDichVuId,
        tenDichVu: ht.danhMucDichVuId === 'test-dm-domain' ? 'Domain – Tên miền' : 'Phần mềm diệt virus',
        doiTuong: ht.tenDoiTuong,
        mocId: moc.mocId,
        mocNhan: moc.nhan,
        soNgayConLai: soNgay,
        ngayQuet,
        cheDoGui: cheDo,
        emailNhan: ht.emailThongBao.length > 0 ? ht.emailThongBao : [`cntt-test@${TEN_MIEN_TEST}`],
        tieuDe: `[${moc.nhan}] Nhắc gia hạn ${ht.tenDoiTuong} (dữ liệu test)`,
        trangThaiGui: thatBai ? 'THAT_BAI' : 'THANH_CONG',
        smtpMessageId: thatBai ? null : `<test-msg-${i + 1}@${TEN_MIEN_TEST}>`,
        thongBaoLoi: thatBai ? 'Mô phỏng lỗi kết nối máy chủ SMTP tạm thời.' : null,
      });
    } else {
      const nv = nhanVien[i % nhanVien.length]!;
      const dvCks = nv.dichVu['test-dm-cks'];
      const soNgay = tinhSoNgayConLai(dvCks?.ngayHetHan, nowIso) ?? 7;
      const moc = tinhMucCanhBaoHan(soNgay, CAU_HINH_NHAC_HAN_MAC_DINH);
      ds.push({
        id: `test-mail-${String(i + 1).padStart(3, '0')}`,
        thoiGianGuiIso,
        nguon: 'NHAN_VIEN',
        dichVuNhanVienId: dvCks?.id ?? null,
        dichVuHeThongId: null,
        dichVuId: 'test-dm-cks',
        tenDichVu: 'Chữ ký số',
        doiTuong: nv.hoTen,
        mocId: moc.mocId,
        mocNhan: moc.nhan,
        soNgayConLai: soNgay,
        ngayQuet,
        cheDoGui: cheDo,
        emailNhan: [nv.emailCaNhan || `cntt-test@${TEN_MIEN_TEST}`],
        tieuDe: `[${moc.nhan}] Nhắc gia hạn Chữ ký số — ${nv.hoTen}`,
        trangThaiGui: thatBai ? 'THAT_BAI' : 'THANH_CONG',
        smtpMessageId: thatBai ? null : `<test-msg-${i + 1}@${TEN_MIEN_TEST}>`,
        thongBaoLoi: thatBai ? 'Mô phỏng hộp thư đích tạm từ chối nhận.' : null,
      });
    }
  }
  return ds;
}

export function taoBoDuLieuTestDichVuCntt(ngayThamChieuIso?: string): BoDuLieuTestDichVuCntt {
  const nowIso = ngayThamChieuIso || layNgayHomNayIso();
  const rand = taoBoSinhSoGiaNgauNhien(20261228);

  const khoaPhongList = taoKhoaPhongNodesTest();
  const danhMucDichVu = taoDanhMucDichVuTest(nowIso);
  const nhanVien = taoDanhSachNhanVienTest(nowIso, rand);
  const dichVuHeThong = taoDanhSachDichVuHeThongTest(nowIso);
  const lichSuGuiGmail = taoLichSuGuiGmailTest(nowIso, nhanVien, dichVuHeThong);

  const store: DichVuCnttStoreData = {
    ngayMayChuIso: nowIso,
    danhMucDichVu,
    nhanVien,
    dichVuHeThong,
    cauHinhNhacHan: {
      ...CAU_HINH_NHAC_HAN_MAC_DINH,
      batNhacGmailTuDong: true,
      emailNhanMacDinh: [`cntt-test@${TEN_MIEN_TEST}`, `quanly-dv@${TEN_MIEN_TEST}`],
      gioGuiHangNgay: '08:00',
    },
    trangThaiSmtp: {
      smtpHost: 'smtp.gmail.com',
      smtpPort: 465,
      smtpSecure: true,
      smtpUser: `thongbao-test@${TEN_MIEN_TEST}`,
      fromName: 'QLHT-IT · Chế độ kiểm thử',
      daCoMatKhau: true,
      sanSangGui: true,
      nguonCauHinh: 'DATABASE',
      capNhatLuc: `${nowIso}T01:00:00.000Z`,
    },
    lichSuGuiGmail,
  };

  return { store, khoaPhongList };
}

/* ============================================================================
 * Các hàm cập nhật cục bộ trên bộ dữ liệu test (0 gọi API thật, 0 ghi CSDL)
 * ============================================================================ */

let demIdCucBo = 1000;
function taoIdTest(tienTo: string): string {
  demIdCucBo += 1;
  return `test-${tienTo}-${demIdCucBo}`;
}

export function testTaoHoacCapNhatNhanVien(
  store: DichVuCnttStoreData,
  payload: { id?: string; body: TaoNhanVienDichVuDto | CapNhatNhanVienDichVuDto },
): { store: DichVuCnttStoreData; nhanVien: NhanVienDichVu } {
  const now = `${store.ngayMayChuIso}T08:00:00.000Z`;
  if (payload.id) {
    let ketQua: NhanVienDichVu | null = null;
    const nhanVien = store.nhanVien.map((nv) => {
      if (nv.id !== payload.id) return nv;
      const b = payload.body as CapNhatNhanVienDichVuDto;
      ketQua = {
        ...nv,
        maNhanVien: b.maNhanVien?.trim() || nv.maNhanVien,
        hoTen: b.hoTen?.trim() || nv.hoTen,
        soCccd: b.soCccd?.trim() || nv.soCccd,
        ngaySinh: b.ngaySinh !== undefined ? b.ngaySinh : nv.ngaySinh,
        gioiTinh: b.gioiTinh !== undefined ? b.gioiTinh : nv.gioiTinh,
        khoaPhongId: b.khoaPhongId !== undefined ? b.khoaPhongId : nv.khoaPhongId,
        khoaPhong: b.tenKhoaPhong?.trim() || nv.khoaPhong,
        chucDanh: b.chucDanh !== undefined ? b.chucDanh.trim() : nv.chucDanh,
        soDienThoai: b.soDienThoai !== undefined ? b.soDienThoai : nv.soDienThoai,
        emailCaNhan: b.emailCaNhan !== undefined ? b.emailCaNhan : nv.emailCaNhan,
        ngayCapNhat: now,
      };
      return ketQua;
    });
    return {
      store: { ...store, nhanVien },
      nhanVien: ketQua ?? store.nhanVien[0]!,
    };
  }

  const b = payload.body as TaoNhanVienDichVuDto;
  const nvMoi: NhanVienDichVu = {
    id: taoIdTest('nv'),
    maNhanVien: b.maNhanVien?.trim() || taoMaNhanVienTiepTheo(store.nhanVien),
    hoTen: b.hoTen.trim(),
    soCccd: b.soCccd.trim(),
    ngaySinh: b.ngaySinh ?? null,
    gioiTinh: b.gioiTinh ?? null,
    khoaPhongId: b.khoaPhongId ?? null,
    khoaPhong: b.tenKhoaPhong.trim(),
    chucDanh: b.chucDanh?.trim() || '',
    soDienThoai: b.soDienThoai ?? null,
    emailCaNhan: b.emailCaNhan ?? null,
    trangThaiLamViec: 'DANG_LAM_VIEC',
    ngayNghiViec: null,
    lyDoNghiViec: null,
    daHoanTatThuHoi: false,
    ngayHoanTatThuHoi: null,
    nguoiXacNhanThuHoi: null,
    dichVu: {},
    ngayTao: now,
    ngayCapNhat: now,
  };
  return {
    store: { ...store, nhanVien: [nvMoi, ...store.nhanVien] },
    nhanVien: nvMoi,
  };
}

export function testXoaNhanVien(store: DichVuCnttStoreData, id: string): DichVuCnttStoreData {
  return {
    ...store,
    nhanVien: store.nhanVien.filter((nv) => nv.id !== id),
  };
}

export function testLuuDichVuNhanVien(
  store: DichVuCnttStoreData,
  nhanVienId: string,
  danhMucId: string,
  body: LuuDichVuNhanVienDto,
): DichVuCnttStoreData {
  const now = `${store.ngayMayChuIso}T08:00:00.000Z`;
  const dm = store.danhMucDichVu.find((d) => d.id === danhMucId);
  return {
    ...store,
    nhanVien: store.nhanVien.map((nv) => {
      if (nv.id !== nhanVienId) return nv;
      const cu = nv.dichVu[danhMucId] ?? taoDichVuNhanVienTrong(danhMucId, nhanVienId);
      const lichSuMoi =
        body.ngayHetHan && cu.ngayHetHan && body.ngayHetHan !== cu.ngayHetHan
          ? [
              {
                id: taoIdTest('gh'),
                ngayGiaHan: store.ngayMayChuIso,
                hanCu: cu.ngayHetHan,
                hanMoi: body.ngayHetHan,
                nguoiThucHien: 'Kiểm thử cục bộ',
                nguoiThucHienId: null,
                ghiChu: body.lyDoGiaHan ?? null,
                ngayTao: now,
              },
              ...cu.lichSuGiaHan,
            ]
          : cu.lichSuGiaHan;
      const capNhat: DichVuNhanVien = {
        ...cu,
        id: cu.id || taoIdTest('dvnv'),
        nhanVienId,
        danhMucDichVuId: danhMucId,
        loai: dm?.maKhoa ?? cu.loai,
        daCap: body.daCap,
        daKichHoat: body.daKichHoat,
        thongTinQuanLy: body.thongTinQuanLy ?? cu.thongTinQuanLy,
        chiTietPhu: body.chiTietPhu !== undefined ? body.chiTietPhu : cu.chiTietPhu,
        ngayCap: body.ngayCap !== undefined ? body.ngayCap : cu.ngayCap ?? store.ngayMayChuIso,
        ngayHetHan: body.ngayHetHan !== undefined ? body.ngayHetHan : cu.ngayHetHan,
        tinhTrangThuHoi: body.tinhTrangThuHoi ?? cu.tinhTrangThuHoi,
        ngayThuHoi: body.ngayThuHoi !== undefined ? body.ngayThuHoi : cu.ngayThuHoi,
        ghiChuThuHoi: body.ghiChuThuHoi !== undefined ? body.ghiChuThuHoi : cu.ghiChuThuHoi,
        nguoiPhuTrach: body.nguoiPhuTrach !== undefined ? body.nguoiPhuTrach : cu.nguoiPhuTrach,
        emailThongBao: body.emailThongBao ?? cu.emailThongBao,
        giaTriTruong: body.giaTriTruong ?? cu.giaTriTruong,
        ghiChu: body.ghiChu !== undefined ? body.ghiChu : cu.ghiChu,
        lichSuGiaHan: lichSuMoi,
        ngayTao: cu.ngayTao || now,
        ngayCapNhat: now,
      };
      return {
        ...nv,
        dichVu: { ...nv.dichVu, [danhMucId]: capNhat },
        ngayCapNhat: now,
      };
    }),
  };
}

export function testKichHoatDichVuNhanVien(
  store: DichVuCnttStoreData,
  nhanVienId: string,
  danhMucId: string,
): DichVuCnttStoreData {
  return {
    ...store,
    nhanVien: store.nhanVien.map((nv) => {
      if (nv.id !== nhanVienId) return nv;
      const dv = nv.dichVu[danhMucId];
      if (!dv) return nv;
      return {
        ...nv,
        dichVu: { ...nv.dichVu, [danhMucId]: { ...dv, daKichHoat: true } },
      };
    }),
  };
}

export function testGiaHanDichVuNhanVien(
  store: DichVuCnttStoreData,
  nhanVienId: string,
  danhMucId: string,
  soNam = 1,
): { store: DichVuCnttStoreData; hanMoi: string | null } {
  let hanMoiKetQua: string | null = null;
  const nowIso = store.ngayMayChuIso;
  const now = `${nowIso}T08:00:00.000Z`;
  const nhanVien = store.nhanVien.map((nv) => {
    if (nv.id !== nhanVienId) return nv;
    const dv = nv.dichVu[danhMucId];
    if (!dv) return nv;
    const goc = dv.ngayHetHan && dv.ngayHetHan > nowIso ? dv.ngayHetHan : nowIso;
    const hanMoi = congNamIso(goc, soNam);
    hanMoiKetQua = hanMoi;
    return {
      ...nv,
      dichVu: {
        ...nv.dichVu,
        [danhMucId]: {
          ...dv,
          ngayHetHan: hanMoi,
          lichSuGiaHan: [
            {
              id: taoIdTest('gh'),
              ngayGiaHan: nowIso,
              hanCu: dv.ngayHetHan,
              hanMoi,
              nguoiThucHien: 'Kiểm thử cục bộ',
              nguoiThucHienId: null,
              ghiChu: `Gia hạn nhanh +${soNam} năm (chế độ test)`,
              ngayTao: now,
            },
            ...dv.lichSuGiaHan,
          ],
          ngayCapNhat: now,
        },
      },
    };
  });
  return { store: { ...store, nhanVien }, hanMoi: hanMoiKetQua };
}

export function testCapNhatThuHoiDichVu(
  store: DichVuCnttStoreData,
  nhanVienId: string,
  danhMucId: string,
  tinhTrangThuHoi: TinhTrangThuHoi,
): DichVuCnttStoreData {
  const nowIso = store.ngayMayChuIso;
  return {
    ...store,
    nhanVien: store.nhanVien.map((nv) => {
      if (nv.id !== nhanVienId) return nv;
      const dv = nv.dichVu[danhMucId];
      if (!dv) return nv;
      return {
        ...nv,
        daHoanTatThuHoi: tinhTrangThuHoi === 'DA_THU_HOI' ? nv.daHoanTatThuHoi : false,
        dichVu: {
          ...nv.dichVu,
          [danhMucId]: {
            ...dv,
            tinhTrangThuHoi,
            ngayThuHoi: tinhTrangThuHoi === 'DA_THU_HOI' ? nowIso : null,
          },
        },
      };
    }),
  };
}

export function testDanhDauNghiViec(
  store: DichVuCnttStoreData,
  nhanVienId: string,
  body: DanhDauNghiViecDto,
): DichVuCnttStoreData {
  return {
    ...store,
    nhanVien: store.nhanVien.map((nv) => {
      if (nv.id !== nhanVienId) return nv;
      const dichVuMoi: Record<string, DichVuNhanVien> = {};
      for (const [k, dv] of Object.entries(nv.dichVu)) {
        dichVuMoi[k] =
          dv.daCap && dv.tinhTrangThuHoi === 'KHONG_AP_DUNG'
            ? { ...dv, tinhTrangThuHoi: 'CHUA_THU_HOI' }
            : dv;
      }
      return {
        ...nv,
        trangThaiLamViec: 'DA_NGHI_VIEC',
        ngayNghiViec: body.ngayNghiViec,
        lyDoNghiViec: body.lyDoNghiViec ?? null,
        daHoanTatThuHoi: false,
        ngayHoanTatThuHoi: null,
        nguoiXacNhanThuHoi: null,
        dichVu: dichVuMoi,
      };
    }),
  };
}

export function testThuHoiTatCa(store: DichVuCnttStoreData, nhanVienId: string): DichVuCnttStoreData {
  const nowIso = store.ngayMayChuIso;
  return {
    ...store,
    nhanVien: store.nhanVien.map((nv) => {
      if (nv.id !== nhanVienId) return nv;
      const dichVuMoi: Record<string, DichVuNhanVien> = {};
      for (const [k, dv] of Object.entries(nv.dichVu)) {
        dichVuMoi[k] = dv.daCap
          ? { ...dv, tinhTrangThuHoi: 'DA_THU_HOI', ngayThuHoi: dv.ngayThuHoi ?? nowIso }
          : dv;
      }
      return { ...nv, dichVu: dichVuMoi };
    }),
  };
}

export function testHoanTatThuHoi(
  store: DichVuCnttStoreData,
  nhanVienId: string,
): DichVuCnttStoreData {
  const nowIso = store.ngayMayChuIso;
  return {
    ...store,
    nhanVien: store.nhanVien.map((nv) =>
      nv.id === nhanVienId
        ? {
            ...nv,
            daHoanTatThuHoi: true,
            ngayHoanTatThuHoi: nowIso,
            nguoiXacNhanThuHoi: 'Kiểm thử cục bộ',
          }
        : nv,
    ),
  };
}

export function testKhoiPhucLamViec(
  store: DichVuCnttStoreData,
  nhanVienId: string,
): DichVuCnttStoreData {
  return {
    ...store,
    nhanVien: store.nhanVien.map((nv) => {
      if (nv.id !== nhanVienId) return nv;
      const dichVuMoi: Record<string, DichVuNhanVien> = {};
      for (const [k, dv] of Object.entries(nv.dichVu)) {
        dichVuMoi[k] = { ...dv, tinhTrangThuHoi: 'KHONG_AP_DUNG', ngayThuHoi: null };
      }
      return {
        ...nv,
        trangThaiLamViec: 'DANG_LAM_VIEC',
        ngayNghiViec: null,
        lyDoNghiViec: null,
        daHoanTatThuHoi: false,
        ngayHoanTatThuHoi: null,
        nguoiXacNhanThuHoi: null,
        dichVu: dichVuMoi,
      };
    }),
  };
}

export function testLuuDanhMucDichVu(
  store: DichVuCnttStoreData,
  payload: { id?: string; body: TaoDanhMucDichVuDto },
): { store: DichVuCnttStoreData; danhMuc: DinhNghiaDichVu } {
  const now = `${store.ngayMayChuIso}T08:00:00.000Z`;
  if (payload.id) {
    let updated: DinhNghiaDichVu | null = null;
    const danhMucDichVu = store.danhMucDichVu.map((dm) => {
      if (dm.id !== payload.id) return dm;
      updated = {
        ...dm,
        tenDichVu: payload.body.tenDichVu.trim(),
        moTaQuanLy: payload.body.moTaQuanLy ?? dm.moTaQuanLy,
        nhanThongTinChinh: payload.body.nhanThongTinChinh ?? dm.nhanThongTinChinh,
        placeholderThongTinChinh:
          payload.body.placeholderThongTinChinh ?? dm.placeholderThongTinChinh,
        phamVi: payload.body.phamVi,
        macDinhCoThoiHan: payload.body.macDinhCoThoiHan ?? dm.macDinhCoThoiHan,
        macDinhHienThiNhanVien: payload.body.macDinhHienThiNhanVien ?? dm.macDinhHienThiNhanVien,
        truongThongTin: payload.body.truongThongTin ?? dm.truongThongTin,
        nguoiPhuTrachMacDinh:
          payload.body.nguoiPhuTrachMacDinh !== undefined
            ? payload.body.nguoiPhuTrachMacDinh
            : dm.nguoiPhuTrachMacDinh,
        emailThongBaoMacDinh: payload.body.emailThongBaoMacDinh ?? dm.emailThongBaoMacDinh,
        ngayCapNhat: now,
      };
      return updated;
    });
    return {
      store: { ...store, danhMucDichVu },
      danhMuc: updated ?? store.danhMucDichVu[0]!,
    };
  }

  const maKhoaTonTai = new Set(store.danhMucDichVu.map((d) => d.maKhoa));
  const moi: DinhNghiaDichVu = {
    id: taoIdTest('dm'),
    maKhoa: payload.body.maKhoa?.trim() || taoIdDichVuTuTen(payload.body.tenDichVu, maKhoaTonTai),
    maDichVu: payload.body.maDichVu?.trim() || taoMaDichVuTiepTheo(store.danhMucDichVu),
    tenDichVu: payload.body.tenDichVu.trim(),
    moTaQuanLy: payload.body.moTaQuanLy?.trim() || '',
    nhanThongTinChinh: payload.body.nhanThongTinChinh?.trim() || 'Thông tin quản lý',
    placeholderThongTinChinh: payload.body.placeholderThongTinChinh?.trim() || 'Nhập thông tin',
    phamVi: payload.body.phamVi,
    macDinhCoThoiHan: payload.body.macDinhCoThoiHan ?? false,
    macDinhHienThiNhanVien: payload.body.macDinhHienThiNhanVien ?? false,
    dangSuDung: true,
    thuTu: store.danhMucDichVu.length + 1,
    truongThongTin: payload.body.truongThongTin ?? [],
    nguoiPhuTrachMacDinh: payload.body.nguoiPhuTrachMacDinh ?? null,
    emailThongBaoMacDinh: payload.body.emailThongBaoMacDinh ?? [],
    ngayTao: now,
    ngayCapNhat: now,
  };
  return {
    store: { ...store, danhMucDichVu: [...store.danhMucDichVu, moi] },
    danhMuc: moi,
  };
}

export function testDoiTrangThaiDanhMuc(
  store: DichVuCnttStoreData,
  id: string,
  dangSuDung: boolean,
): DichVuCnttStoreData {
  return {
    ...store,
    danhMucDichVu: store.danhMucDichVu.map((dm) =>
      dm.id === id ? { ...dm, dangSuDung } : dm,
    ),
  };
}

export function testXoaDanhMuc(store: DichVuCnttStoreData, id: string): DichVuCnttStoreData {
  return {
    ...store,
    danhMucDichVu: store.danhMucDichVu.filter((dm) => dm.id !== id),
  };
}

export function testLuuDichVuHeThong(
  store: DichVuCnttStoreData,
  payload: { id?: string; body: TaoDichVuHeThongDto | CapNhatDichVuHeThongDto },
): { store: DichVuCnttStoreData; dichVuHeThong: DichVuHeThong } {
  const now = `${store.ngayMayChuIso}T08:00:00.000Z`;
  if (payload.id) {
    let updated: DichVuHeThong | null = null;
    const dichVuHeThong = store.dichVuHeThong.map((ht) => {
      if (ht.id !== payload.id) return ht;
      const b = payload.body as CapNhatDichVuHeThongDto;
      updated = {
        ...ht,
        dichVuId: b.danhMucDichVuId ?? ht.dichVuId,
        danhMucDichVuId: b.danhMucDichVuId ?? ht.danhMucDichVuId,
        khoaPhongId: b.khoaPhongId !== undefined ? b.khoaPhongId : ht.khoaPhongId,
        donViSuDung: b.donViSuDung?.trim() || ht.donViSuDung,
        tenDoiTuong: b.tenDoiTuong?.trim() || ht.tenDoiTuong,
        thongTinQuanLy: b.thongTinQuanLy?.trim() || ht.thongTinQuanLy,
        chiTietPhu: b.chiTietPhu !== undefined ? b.chiTietPhu : ht.chiTietPhu,
        daKichHoat: b.daKichHoat ?? ht.daKichHoat,
        ngayBatDau: b.ngayBatDau !== undefined ? b.ngayBatDau : ht.ngayBatDau,
        ngayHetHan: b.ngayHetHan !== undefined ? b.ngayHetHan : ht.ngayHetHan,
        nguoiPhuTrach: b.nguoiPhuTrach ?? ht.nguoiPhuTrach,
        emailThongBao: b.emailThongBao ?? ht.emailThongBao,
        giaTriTruong: b.giaTriTruong ?? ht.giaTriTruong,
        ghiChu: b.ghiChu !== undefined ? b.ghiChu : ht.ghiChu,
        ngayCapNhat: now,
      };
      return updated;
    });
    return {
      store: { ...store, dichVuHeThong },
      dichVuHeThong: updated ?? store.dichVuHeThong[0]!,
    };
  }

  const b = payload.body as TaoDichVuHeThongDto;
  const moi: DichVuHeThong = {
    id: taoIdTest('ht'),
    dichVuId: b.danhMucDichVuId,
    danhMucDichVuId: b.danhMucDichVuId,
    khoaPhongId: b.khoaPhongId ?? null,
    donViSuDung: b.donViSuDung.trim(),
    tenDoiTuong: b.tenDoiTuong.trim(),
    thongTinQuanLy: b.thongTinQuanLy.trim(),
    chiTietPhu: b.chiTietPhu ?? null,
    daKichHoat: b.daKichHoat ?? true,
    ngayBatDau: b.ngayBatDau ?? store.ngayMayChuIso,
    ngayHetHan: b.ngayHetHan ?? null,
    nguoiPhuTrach: b.nguoiPhuTrach?.trim() || '',
    emailThongBao: b.emailThongBao ?? [],
    giaTriTruong: b.giaTriTruong ?? {},
    lichSuGiaHan: [],
    ghiChu: b.ghiChu ?? null,
    ngayTao: now,
    ngayCapNhat: now,
  };
  return {
    store: { ...store, dichVuHeThong: [moi, ...store.dichVuHeThong] },
    dichVuHeThong: moi,
  };
}

export function testXoaDichVuHeThong(store: DichVuCnttStoreData, id: string): DichVuCnttStoreData {
  return {
    ...store,
    dichVuHeThong: store.dichVuHeThong.filter((ht) => ht.id !== id),
  };
}

export function testGiaHanDichVuHeThong(
  store: DichVuCnttStoreData,
  id: string,
  soNam = 1,
): { store: DichVuCnttStoreData; hanMoi: string | null } {
  let hanMoiKetQua: string | null = null;
  const nowIso = store.ngayMayChuIso;
  const now = `${nowIso}T08:00:00.000Z`;
  const dichVuHeThong = store.dichVuHeThong.map((ht) => {
    if (ht.id !== id) return ht;
    const goc = ht.ngayHetHan && ht.ngayHetHan > nowIso ? ht.ngayHetHan : nowIso;
    const hanMoi = congNamIso(goc, soNam);
    hanMoiKetQua = hanMoi;
    return {
      ...ht,
      ngayHetHan: hanMoi,
      lichSuGiaHan: [
        {
          id: taoIdTest('gh-ht'),
          ngayGiaHan: nowIso,
          hanCu: ht.ngayHetHan,
          hanMoi,
          nguoiThucHien: 'Kiểm thử cục bộ',
          nguoiThucHienId: null,
          ghiChu: `Gia hạn nhanh +${soNam} năm (chế độ test)`,
          ngayTao: now,
        },
        ...ht.lichSuGiaHan,
      ],
      ngayCapNhat: now,
    };
  });
  return { store: { ...store, dichVuHeThong }, hanMoi: hanMoiKetQua };
}

export function testCapNhatCauHinhNhacHan(
  store: DichVuCnttStoreData,
  body: CapNhatCauHinhNhacHanDto,
): DichVuCnttStoreData {
  return {
    ...store,
    cauHinhNhacHan: {
      ...store.cauHinhNhacHan,
      batNhacGmailTuDong: body.batNhacGmailTuDong,
      emailNhanMacDinh: body.emailNhanMacDinh,
      gioGuiHangNgay: body.gioGuiHangNgay,
      mocCanhBao: body.mocCanhBao,
      ...(body.mauMacDinhId !== undefined ? { mauMacDinhId: body.mauMacDinhId } : {}),
      ...(body.guiTongHopHangNgay !== undefined ? { guiTongHopHangNgay: body.guiTongHopHangNgay } : {}),
      ...(body.guiToiGmailNhanVien !== undefined ? { guiToiGmailNhanVien: body.guiToiGmailNhanVien } : {}),
      ...(body.danhSachMau !== undefined ? { danhSachMau: body.danhSachMau } : {}),
    },
  };
}

export function testCapNhatSmtp(
  store: DichVuCnttStoreData,
  body: CapNhatSmtpDto,
): DichVuCnttStoreData {
  return {
    ...store,
    trangThaiSmtp: {
      ...store.trangThaiSmtp,
      smtpHost: body.smtpHost,
      smtpPort: body.smtpPort,
      smtpSecure: body.smtpSecure,
      smtpUser: body.smtpUser,
      fromName: body.fromName || store.trangThaiSmtp.fromName,
      daCoMatKhau: Boolean(body.appPassword || store.trangThaiSmtp.daCoMatKhau),
      sanSangGui: true,
      capNhatLuc: `${store.ngayMayChuIso}T08:00:00.000Z`,
    },
  };
}

export function testKiemTraSmtp(
  store: DichVuCnttStoreData,
  body: KiemTraSmtpDto,
): KetQuaKiemTraSmtpDto {
  return {
    thanhCong: true,
    thongDiep: `Đã mô phỏng gửi thử thành công tới ${body.emailNhanThu} (chế độ dữ liệu test, không gửi email thật).`,
    messageId: `<test-smtp-check@${TEN_MIEN_TEST}>`,
    emailNhanThu: body.emailNhanThu,
    thoiGianGui: `${store.ngayMayChuIso}T08:00:00.000Z`,
  };
}

export function testGuiNhacGmail(
  store: DichVuCnttStoreData,
  body: GuiNhacGmailDto,
): { store: DichVuCnttStoreData; ketQua: KetQuaGuiNhacGmailDto } {
  const now = new Date().toISOString();
  const dmById = new Map(store.danhMucDichVu.map((d) => [d.id, d]));

  const chiTiet: BanGhiGuiGmail[] = body.danhSach.map((muc) => {
    let tenDichVu = 'Dịch vụ CNTT';
    let doiTuong = 'Đối tượng kiểm thử';
    let dichVuId: string | null = null;
    let ngayHetHan: string | null = null;
    let emailMacDinh: string[] = store.cauHinhNhacHan.emailNhanMacDinh;

    if (muc.nguon === 'NHAN_VIEN' && muc.dichVuNhanVienId) {
      for (const nv of store.nhanVien) {
        const dv = Object.values(nv.dichVu).find((d) => d.id === muc.dichVuNhanVienId);
        if (dv) {
          const dm = dmById.get(dv.danhMucDichVuId);
          dichVuId = dm?.id ?? dv.danhMucDichVuId;
          tenDichVu = dm?.tenDichVu ?? dv.loai;
          doiTuong = nv.hoTen;
          ngayHetHan = dv.ngayHetHan;
          const gmailNv =
            store.cauHinhNhacHan.guiToiGmailNhanVien !== false
              ? layGmailDuocCapCuaNhanVien(nv, dmById)
              : null;
          if (dv.emailThongBao.length > 0) emailMacDinh = dv.emailThongBao;
          else if (gmailNv) emailMacDinh = [gmailNv];
          break;
        }
      }
    } else if (muc.nguon === 'HE_THONG' && muc.dichVuHeThongId) {
      const ht = store.dichVuHeThong.find((h) => h.id === muc.dichVuHeThongId);
      if (ht) {
        const dm = dmById.get(ht.danhMucDichVuId);
        dichVuId = dm?.id ?? ht.danhMucDichVuId;
        tenDichVu = dm?.tenDichVu ?? ht.dichVuId;
        doiTuong = ht.tenDoiTuong;
        ngayHetHan = ht.ngayHetHan;
        if (ht.emailThongBao.length > 0) emailMacDinh = ht.emailThongBao;
      }
    }

    const soNgay = tinhSoNgayConLai(ngayHetHan, store.ngayMayChuIso) ?? 0;
    const moc = tinhMucCanhBaoHan(soNgay, store.cauHinhNhacHan);
    const emailNhan =
      muc.emailNhanTuyChon && muc.emailNhanTuyChon.length > 0
        ? muc.emailNhanTuyChon
        : emailMacDinh;

    return {
      id: taoIdTest('mail'),
      thoiGianGuiIso: now,
      nguon: muc.nguon,
      dichVuNhanVienId: muc.dichVuNhanVienId ?? null,
      dichVuHeThongId: muc.dichVuHeThongId ?? null,
      dichVuId,
      tenDichVu,
      doiTuong,
      mocId: moc.mocId,
      mocNhan: moc.nhan,
      soNgayConLai: soNgay,
      ngayQuet: store.ngayMayChuIso,
      cheDoGui: 'THU_CONG',
      emailNhan,
      tieuDe: `[${moc.nhan}] Nhắc gia hạn ${tenDichVu} — ${doiTuong} (mô phỏng test)`,
      trangThaiGui: 'THANH_CONG',
      smtpMessageId: `<${taoIdTest('msg')}@${TEN_MIEN_TEST}>`,
      thongBaoLoi: null,
    };
  });

  return {
    store: {
      ...store,
      lichSuGuiGmail: [...chiTiet, ...store.lichSuGuiGmail],
    },
    ketQua: {
      tongYeuCau: body.danhSach.length,
      soThanhCong: chiTiet.length,
      soThatBai: 0,
      soBoQua: 0,
      chiTiet,
    },
  };
}

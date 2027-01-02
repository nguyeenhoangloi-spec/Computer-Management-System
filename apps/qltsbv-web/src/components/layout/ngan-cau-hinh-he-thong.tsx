'use client';

import {
  CHE_DO_HIEN_THI_KHONG_CO_QUYEN,
  KHOA_CAU_HINH_DICH_VU_CNTT,
  KHOA_CAU_HINH_PHAN_QUYEN,
  type CauHinhHeThongItem,
} from '@qltsbv/types';
import {
  emailChuanSchema,
  gioGuiHhmmSchema,
  kiemTraZabbixUrlAnToan,
  smtpHostSchema,
} from '@qltsbv/validation';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentType,
  type ReactNode,
  type RefObject,
} from 'react';
import { thongBao } from '@/lib/thong-bao';
import {
  ArrowLeft,
  ChevronRight,
  ExternalLink,
  Eye,
  EyeOff,
  Save,
  Settings2,
  X,
  type MacIconProps,
} from '@/components/icons/qltsbv-icons';
import {
  ManNhacHanLichMoc,
  ManNhacHanMauEmail,
  ManNhacHanSmtp,
  ManNhacHanTongQuan,
} from '@/components/layout/nhac-han-cau-hinh-views';
import { ConfirmDestructiveDialog } from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/empty-error-state';
import { EmptyStateDoodle } from '@/components/ui/empty-state-doodles';
import { InlineFieldError } from '@/components/ui/form-section';
import { Input } from '@/components/ui/input';
import { MacSearchInput } from '@/components/ui/mac-search-input';
import { MacSelect } from '@/components/ui/mac-select';
import { MacTimePicker } from '@/components/ui/mac-time-picker';
import { MacViewStack } from '@/components/ui/mac-view-stack';
import { InsideSheetProvider } from '@/components/ui/mobile-bottom-sheet';
import { SegmentedCardGroup } from '@/components/ui/segmented-card-group';
import { SkeletonRegion } from '@/components/ui/skeleton-patterns';
import { useHienSauTaiLanh } from '@/hooks/use-hien-sau-tai-lanh';
import { NGUOI_DUNG_QUERY_KEY } from '@/hooks/use-nguoi-dung-hien-tai';
import { goiApi } from '@/lib/api-client';
import { useCauHinhNhacHanQuery, type CauHinhNhacHanDayDuDto } from '@/lib/dich-vu-cntt/api';
import { layDuongDanMyDncIcon, type MyDncIconId } from '@/lib/mydnc-icons';
import { dinhDangSo } from '@/lib/format';
import { cn } from '@/lib/utils';
import { useGiaoDienStore, type ManCauHinhHeThong } from '@/stores/giao-dien.store';

const ICON_NHOM_CAU_HINH = {
  'bao-mat': {
    light: '/brand/icon-cau-hinh/light/bao-mat-phan-quyen.svg',
    dark: '/brand/icon-cau-hinh/dark/bao-mat-phan-quyen.svg',
  },
  'canh-bao': {
    light: '/brand/icon-cau-hinh/light/canh-bao-nang-cap.svg',
    dark: '/brand/icon-cau-hinh/dark/canh-bao-nang-cap.svg',
  },
  'dich-vu-cntt': {
    light: '/brand/icon-cau-hinh/light/nhac-han-gmail-smtp.svg',
    dark: '/brand/icon-cau-hinh/dark/nhac-han-gmail-smtp.svg',
  },
  'giam-sat': {
    light: '/brand/icon-cau-hinh/light/giam-sat-zabbix.svg',
    dark: '/brand/icon-cau-hinh/dark/giam-sat-zabbix.svg',
  },
} as const;

const CAU_HINH_DANG_PHAT_TRIEN = new Set(['HEARTBEAT_MAT_LIEN_LAC_PHUT']);

const CAU_HINH_CONG_TAC_BAT_TAT = new Set<string>([
  KHOA_CAU_HINH_PHAN_QUYEN.BUOC_DOI_MAT_KHAU_LAN_DAU,
  'ZABBIX_ENABLED',
  KHOA_CAU_HINH_DICH_VU_CNTT.REMINDER_ENABLED,
  KHOA_CAU_HINH_DICH_VU_CNTT.SMTP_SECURE,
]);

const CAU_HINH_JSON_CHUYEN_BIET = new Set<string>([
  KHOA_CAU_HINH_DICH_VU_CNTT.REMINDER_DEFAULT_EMAILS,
  KHOA_CAU_HINH_DICH_VU_CNTT.REMINDER_MILESTONES_JSON,
  KHOA_CAU_HINH_DICH_VU_CNTT.REMINDER_TEMPLATES_JSON,
]);

const CAU_HINH_SO_NGUYEN_DUONG: Record<
  string,
  { min: number; max: number; maxLength: number; donVi: string }
> = {
  KHOA_TAI_KHOAN_SO_LAN_SAI: { min: 3, max: 50, maxLength: 4, donVi: 'lần' },
  CANH_BAO_BAO_HANH_NGAY: { min: 1, max: 3650, maxLength: 4, donVi: 'ngày' },
  HEARTBEAT_MAT_LIEN_LAC_PHUT: { min: 1, max: 10080, maxLength: 5, donVi: 'phút' },
  NANG_CAP_RAM_TOI_THIEU_GB: { min: 1, max: 1024, maxLength: 4, donVi: 'GB' },
  NANG_CAP_TUOI_DOI_NAM: { min: 1, max: 50, maxLength: 3, donVi: 'năm' },
  ZABBIX_DASHBOARD_ID: { min: 1, max: 999999999, maxLength: 9, donVi: 'ID' },
  [KHOA_CAU_HINH_DICH_VU_CNTT.SMTP_PORT]: { min: 1, max: 65535, maxLength: 5, donVi: 'cổng' },
};

const THU_TU_KHOA_CAU_HINH: Readonly<Record<string, number>> = {
  // Bảo mật & phân quyền
  [KHOA_CAU_HINH_PHAN_QUYEN.MAT_KHAU_MAC_DINH_TAI_KHOAN]: 1,
  [KHOA_CAU_HINH_PHAN_QUYEN.BUOC_DOI_MAT_KHAU_LAN_DAU]: 2,
  KHOA_TAI_KHOAN_SO_LAN_SAI: 3,
  [KHOA_CAU_HINH_PHAN_QUYEN.CHE_DO_HIEN_THI_KHONG_CO_QUYEN]: 4,
  // Cảnh báo & nâng cấp
  CANH_BAO_BAO_HANH_NGAY: 10,
  NANG_CAP_RAM_TOI_THIEU_GB: 11,
  NANG_CAP_TUOI_DOI_NAM: 12,
  // Nhắc hạn & Gmail SMTP
  [KHOA_CAU_HINH_DICH_VU_CNTT.REMINDER_ENABLED]: 20,
  [KHOA_CAU_HINH_DICH_VU_CNTT.REMINDER_TIME_HHMM]: 21,
  [KHOA_CAU_HINH_DICH_VU_CNTT.REMINDER_DEFAULT_EMAILS]: 22,
  [KHOA_CAU_HINH_DICH_VU_CNTT.REMINDER_MILESTONES_JSON]: 23,
  [KHOA_CAU_HINH_DICH_VU_CNTT.SMTP_HOST]: 30,
  [KHOA_CAU_HINH_DICH_VU_CNTT.SMTP_PORT]: 31,
  [KHOA_CAU_HINH_DICH_VU_CNTT.SMTP_SECURE]: 32,
  [KHOA_CAU_HINH_DICH_VU_CNTT.SMTP_USER]: 33,
  [KHOA_CAU_HINH_DICH_VU_CNTT.SMTP_FROM_NAME]: 34,
  // Giám sát & Zabbix
  ZABBIX_ENABLED: 40,
  ZABBIX_URL: 41,
  ZABBIX_AUTH_MODE: 42,
  ZABBIX_USERNAME: 43,
  ZABBIX_DASHBOARD_ID: 44,
  HEARTBEAT_MAT_LIEN_LAC_PHUT: 45,
};

function sapXepCauHinh(items: CauHinhHeThongItem[]): CauHinhHeThongItem[] {
  return [...items].sort((a, b) => {
    const oa = THU_TU_KHOA_CAU_HINH[a.khoaCauHinh] ?? 999;
    const ob = THU_TU_KHOA_CAU_HINH[b.khoaCauHinh] ?? 999;
    if (oa !== ob) return oa - ob;
    return a.khoaCauHinh.localeCompare(b.khoaCauHinh);
  });
}

const THONG_TIN_HIEN_THI_CAU_HINH: Record<string, { tieuDe: string; moTa: string }> = {
  [KHOA_CAU_HINH_PHAN_QUYEN.BUOC_DOI_MAT_KHAU_LAN_DAU]: {
    tieuDe: 'Bắt buộc đổi mật khẩu lần đầu',
    moTa: 'Yêu cầu đổi mật khẩu khi đăng nhập lần đầu.',
  },
  KHOA_TAI_KHOAN_SO_LAN_SAI: {
    tieuDe: 'Giới hạn nhập sai mật khẩu (lần)',
    moTa: 'Tạm khóa tài khoản sau số lần nhập sai liên tiếp.',
  },
  [KHOA_CAU_HINH_PHAN_QUYEN.MAT_KHAU_MAC_DINH_TAI_KHOAN]: {
    tieuDe: 'Mật khẩu mặc định',
    moTa: 'Dùng khi tạo mới hoặc đặt lại tài khoản.',
  },
  CANH_BAO_BAO_HANH_NGAY: {
    tieuDe: 'Nhắc sắp hết bảo hành (ngày)',
    moTa: 'Số ngày báo trước khi thiết bị hết hạn bảo hành.',
  },
  HEARTBEAT_MAT_LIEN_LAC_PHUT: {
    tieuDe: 'Ngưỡng mất tín hiệu (phút)',
    moTa: 'Số phút không có tín hiệu trước khi báo ngoại tuyến.',
  },
  NANG_CAP_RAM_TOI_THIEU_GB: {
    tieuDe: 'Ngưỡng RAM tối thiểu (GB)',
    moTa: 'Đề xuất nâng cấp máy có dung lượng RAM thấp hơn mức này.',
  },
  NANG_CAP_TUOI_DOI_NAM: {
    tieuDe: 'Ngưỡng tuổi máy (năm)',
    moTa: 'Số năm sử dụng trước khi đề xuất nâng cấp hoặc thay thế.',
  },
  [KHOA_CAU_HINH_PHAN_QUYEN.CHE_DO_HIEN_THI_KHONG_CO_QUYEN]: {
    tieuDe: 'Mục chưa được cấp quyền',
    moTa: 'Ẩn hoàn toàn hoặc hiện kèm biểu tượng ổ khóa.',
  },
  ZABBIX_ENABLED: {
    tieuDe: 'Giám sát Zabbix',
    moTa: 'Bật hoặc tạm dừng đồng bộ dữ liệu từ Zabbix.',
  },
  ZABBIX_URL: {
    tieuDe: 'Địa chỉ máy chủ Zabbix',
    moTa: 'Đường dẫn kết nối tới máy chủ Zabbix.',
  },
  ZABBIX_DASHBOARD_ID: {
    tieuDe: 'Mã bảng giám sát mặc định',
    moTa: 'ID bảng điều khiển hiển thị tại trang Giám sát.',
  },
  ZABBIX_AUTH_MODE: {
    tieuDe: 'Phương thức xác thực',
    moTa: 'Xác thực bằng API token hoặc tài khoản chỉ đọc.',
  },
  ZABBIX_USERNAME: {
    tieuDe: 'Tài khoản chỉ đọc Zabbix',
    moTa: 'Tên đăng nhập khi xác thực bằng tài khoản và mật khẩu.',
  },
  [KHOA_CAU_HINH_DICH_VU_CNTT.REMINDER_ENABLED]: {
    tieuDe: 'Tự động gửi Gmail nhắc hạn',
    moTa: 'Bật hoặc tắt lịch gửi email nhắc gia hạn tự động hằng ngày.',
  },
  [KHOA_CAU_HINH_DICH_VU_CNTT.REMINDER_TIME_HHMM]: {
    tieuDe: 'Giờ gửi nhắc hạn hằng ngày',
    moTa: 'Khung giờ tự động quét và gửi thư theo giờ Việt Nam.',
  },
  [KHOA_CAU_HINH_DICH_VU_CNTT.REMINDER_DEFAULT_EMAILS]: {
    tieuDe: 'Email nhận nhắc hạn mặc định',
    moTa: 'Hộp thư nhận cảnh báo mặc định khi dịch vụ sắp hết hạn.',
  },
  [KHOA_CAU_HINH_DICH_VU_CNTT.REMINDER_MILESTONES_JSON]: {
    tieuDe: 'Mốc ngày cảnh báo thời hạn',
    moTa: 'Danh sách mốc số ngày báo trước hạn.',
  },
  [KHOA_CAU_HINH_DICH_VU_CNTT.SMTP_HOST]: {
    tieuDe: 'Máy chủ SMTP',
    moTa: 'Địa chỉ máy chủ gửi email.',
  },
  [KHOA_CAU_HINH_DICH_VU_CNTT.SMTP_PORT]: {
    tieuDe: 'Cổng SMTP',
    moTa: 'Cổng kết nối SMTP.',
  },
  [KHOA_CAU_HINH_DICH_VU_CNTT.SMTP_SECURE]: {
    tieuDe: 'Kết nối TLS trực tiếp',
    moTa: 'Bật cho cổng 465; tắt khi dùng STARTTLS trên cổng 587.',
  },
  [KHOA_CAU_HINH_DICH_VU_CNTT.SMTP_USER]: {
    tieuDe: 'Email gửi nhắc hạn',
    moTa: 'Tài khoản Gmail dùng để gửi thông báo nhắc hạn.',
  },
  [KHOA_CAU_HINH_DICH_VU_CNTT.SMTP_FROM_NAME]: {
    tieuDe: 'Tên hiển thị người gửi',
    moTa: 'Tên đơn vị hiển thị ở mục Người gửi trong email.',
  },
};

const TIEU_DE_MAN: Record<ManCauHinhHeThong, string> = {
  goc: 'Cấu hình hệ thống',
  'bao-mat': 'Bảo mật & phân quyền',
  'canh-bao': 'Cảnh báo & nâng cấp',
  'dich-vu-cntt': 'Nhắc hạn & Gmail SMTP',
  'dich-vu-cntt-lich': 'Lịch & mốc nhắc hạn',
  'dich-vu-cntt-mau': 'Mẫu nhắc hạn',
  'dich-vu-cntt-smtp': 'Gmail SMTP',
  'giam-sat': 'Giám sát & Zabbix',
  khac: 'Cấu hình khác',
};

type NhomManChiTiet = 'bao-mat' | 'canh-bao' | 'dich-vu-cntt' | 'giam-sat' | 'khac';

const TIEU_DE_NHOM_THAM_SO: Record<Exclude<NhomManChiTiet, 'dich-vu-cntt'>, string> = {
  'bao-mat': 'Tham số bảo mật',
  'canh-bao': 'Ngưỡng cảnh báo',
  'giam-sat': 'Kết nối Zabbix',
  khac: 'Tham số bổ sung',
};

const LOI_TAT_TIM_KIEM_NHAC_HAN: ReadonlyArray<{
  man: ManCauHinhHeThong;
  iconMyDnc: MyDncIconId;
  nhan: string;
  moTa: string;
  tuKhoa: string;
}> = [
  {
    man: 'dich-vu-cntt-lich',
    iconMyDnc: 'lich-gia-han',
    nhan: 'Lịch & mốc nhắc hạn',
    moTa: 'Giờ gửi, email nhận và mốc cảnh báo',
    tuKhoa: 'lich nhac han moc ngay canh bao 7 ngay 30 ngay email mac dinh tu dong gop ngay',
  },
  {
    man: 'dich-vu-cntt-mau',
    iconMyDnc: 'ly-do-quyet-dinh',
    nhan: 'Mẫu nhắc hạn',
    moTa: '4 mẫu thư chuẩn BVDNC',
    tuKhoa: 'mau email form nhac han hanh chinh nhanh gon khan cap tong hop ngay logo xem truoc bvdnc',
  },
  {
    man: 'dich-vu-cntt-smtp',
    iconMyDnc: 'thu-dien-tu',
    nhan: 'Gmail SMTP',
    moTa: 'Tài khoản gửi và kiểm tra kết nối',
    tuKhoa: 'smtp gmail mat khau ung dung app password host port tls gui thu ket noi',
  },
];

function phanNhomCauHinh(item: CauHinhHeThongItem): NhomManChiTiet {
  if (item.nhom === 'BAO_MAT' || item.nhom === 'PHAN_QUYEN') return 'bao-mat';
  if (item.nhom === 'CANH_BAO' || item.nhom === 'KY_THUAT') return 'canh-bao';
  if (item.nhom === 'DICH_VU_CNTT') return 'dich-vu-cntt';
  if (item.nhom === 'GIAM_SAT') return 'giam-sat';
  return 'khac';
}

function layThongTinHienThi(item: CauHinhHeThongItem) {
  return (
    THONG_TIN_HIEN_THI_CAU_HINH[item.khoaCauHinh] ?? {
      tieuDe: item.moTa ?? item.khoaCauHinh,
      moTa: '',
    }
  );
}

function chuanHoaTimKiem(raw: string): string {
  return raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase()
    .trim();
}

function tomTatCauHinhJsonChuyenBiet(khoa: string, giaTri: string): string {
  try {
    const parsed = JSON.parse(giaTri) as unknown;
    if (Array.isArray(parsed)) {
      if (khoa === KHOA_CAU_HINH_DICH_VU_CNTT.REMINDER_DEFAULT_EMAILS) {
        return parsed.length > 0
          ? `${dinhDangSo(parsed.length)} hộp thư mặc định`
          : 'Chưa khai báo email';
      }
      if (khoa === KHOA_CAU_HINH_DICH_VU_CNTT.REMINDER_MILESTONES_JSON) {
        return `${dinhDangSo(parsed.length)} mốc cảnh báo`;
      }
    }
  } catch {
    // Ignore malformed legacy strings
  }
  return 'Cấu hình nâng cao';
}

function hienThiGiaTriXacNhan(khoa: string, giaTri: string): string {
  if (CAU_HINH_CONG_TAC_BAT_TAT.has(khoa)) {
    return giaTri === 'true' ? 'Bật' : 'Tắt';
  }
  if (khoa === KHOA_CAU_HINH_PHAN_QUYEN.CHE_DO_HIEN_THI_KHONG_CO_QUYEN) {
    return giaTri === CHE_DO_HIEN_THI_KHONG_CO_QUYEN.HIEN_KHOA ? 'Hiện kèm ổ khóa' : 'Ẩn';
  }
  if (khoa === 'ZABBIX_AUTH_MODE') {
    return giaTri === 'USER_PASSWORD' ? 'Tài khoản và mật khẩu' : 'Mã truy cập (API token)';
  }
  const cauHinhSo = CAU_HINH_SO_NGUYEN_DUONG[khoa];
  if (cauHinhSo) {
    const so = Number(giaTri);
    if (Number.isFinite(so)) {
      return `${dinhDangSo(so)} ${cauHinhSo.donVi}`;
    }
  }
  return giaTri;
}

function taoMoTaXacNhanLuu(item: CauHinhHeThongItem, giaTriMoi: string): string {
  if (item.khoaCauHinh === KHOA_CAU_HINH_PHAN_QUYEN.MAT_KHAU_MAC_DINH_TAI_KHOAN) {
    return `Đặt mật khẩu mặc định mới (${dinhDangSo(giaTriMoi.length)} ký tự) cho các lần tạo hoặc đặt lại sau.`;
  }
  const giaTriCuHien = hienThiGiaTriXacNhan(item.khoaCauHinh, item.giaTri);
  const giaTriMoiHien = hienThiGiaTriXacNhan(item.khoaCauHinh, giaTriMoi);
  if (CAU_HINH_DANG_PHAT_TRIEN.has(item.khoaCauHinh)) {
    return `Đổi từ "${giaTriCuHien}" sang "${giaTriMoiHien}".\nÁp dụng khi bật tính năng giám sát.`;
  }
  return `Đổi từ "${giaTriCuHien}" sang "${giaTriMoiHien}".\nÁp dụng ngay trên toàn hệ thống.`;
}

function kiemTraGiaTriCauHinh(khoa: string, giaTri: string): string | undefined {
  const sach = giaTri.trim();
  if (khoa === KHOA_CAU_HINH_PHAN_QUYEN.MAT_KHAU_MAC_DINH_TAI_KHOAN) {
    if (sach.length < 6) return 'Mật khẩu mặc định tối thiểu 6 ký tự.';
    if (sach.length > 64) return 'Mật khẩu mặc định tối đa 64 ký tự.';
    return undefined;
  }
  const cauHinhSo = CAU_HINH_SO_NGUYEN_DUONG[khoa];
  if (cauHinhSo) {
    if (!sach) {
      return `Vui lòng nhập số nguyên từ ${dinhDangSo(cauHinhSo.min)} đến ${dinhDangSo(cauHinhSo.max)}.`;
    }
    const so = Number(sach);
    if (!Number.isInteger(so) || so < cauHinhSo.min || so > cauHinhSo.max) {
      return `Chỉ chấp nhận số nguyên từ ${dinhDangSo(cauHinhSo.min)} đến ${dinhDangSo(cauHinhSo.max)}.`;
    }
    return undefined;
  }
  if (khoa === 'ZABBIX_URL') {
    if (!sach) return 'Vui lòng nhập đường dẫn máy chủ Zabbix.';
    if (!kiemTraZabbixUrlAnToan(sach)) {
      return 'Đường dẫn Zabbix không hợp lệ hoặc trỏ tới địa chỉ/cổng nội bộ bị chặn.';
    }
    return undefined;
  }
  if (khoa === KHOA_CAU_HINH_DICH_VU_CNTT.REMINDER_TIME_HHMM) {
    const parsed = gioGuiHhmmSchema.safeParse(sach);
    return parsed.success ? undefined : 'Vui lòng nhập đúng định dạng giờ HH:mm (ví dụ 08:00).';
  }
  if (khoa === KHOA_CAU_HINH_DICH_VU_CNTT.SMTP_HOST) {
    const parsed = smtpHostSchema.safeParse(sach);
    return parsed.success
      ? undefined
      : (parsed.error.issues[0]?.message ?? 'Địa chỉ máy chủ SMTP không hợp lệ.');
  }
  if (khoa === KHOA_CAU_HINH_DICH_VU_CNTT.SMTP_USER) {
    if (!sach) return undefined;
    const parsed = emailChuanSchema.safeParse(sach);
    return parsed.success ? undefined : 'Địa chỉ email SMTP không hợp lệ.';
  }
  if (!sach && khoa !== 'ZABBIX_USERNAME') return 'Giá trị không được để trống.';
  return undefined;
}

function NhomTheCauHinh({
  tieuDe,
  children,
}: {
  tieuDe?: string;
  children: ReactNode;
}) {
  return <SegmentedCardGroup tieuDe={tieuDe}>{children}</SegmentedCardGroup>;
}

function MucNhomBam({
  icon: Icon,
  iconAnh,
  nhan,
  moTa,
  hauTo,
  onClick,
}: {
  icon?: ComponentType<MacIconProps>;
  iconAnh?: {
    readonly light: string;
    readonly dark: string;
  };
  nhan: string;
  moTa: string;
  hauTo?: ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex min-h-[60px] w-full cursor-pointer items-center gap-3 bg-[var(--right-sheet-card-bg)] px-[var(--seg-card-px)] py-[var(--seg-card-py)] text-left text-[var(--text-primary)] transition-colors duration-[var(--duration-fast)] ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-settings-cell-hover)] active:bg-[var(--bg-settings-cell-hover)] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)]"
    >
      {iconAnh ? (
        <span
          aria-hidden="true"
          className="relative inline-flex h-9 w-9 shrink-0 items-center justify-center"
        >
          <Image
            src={iconAnh.light}
            alt=""
            width={36}
            height={36}
            unoptimized
            className="mac-theme-img-light h-9 w-9 select-none object-contain"
          />
          <Image
            src={iconAnh.dark}
            alt=""
            width={36}
            height={36}
            unoptimized
            className="mac-theme-img-dark h-9 w-9 select-none object-contain"
          />
        </span>
      ) : Icon ? (
        <span
          aria-hidden="true"
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-4)] bg-[var(--primary-soft)] text-[var(--primary)]"
        >
          <Icon className="h-[19px] w-[19px]" />
        </span>
      ) : null}
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[length:var(--seg-card-text-size)] font-medium leading-snug">
          {nhan}
        </span>
        <span className="mt-0.5 block line-clamp-2 text-pretty text-[length:var(--seg-card-label-size)] leading-snug opacity-70">
          {moTa}
        </span>
      </span>
      <span className="inline-flex shrink-0 items-center gap-1.5">
        {hauTo}
        <ChevronRight
          className="h-4 w-4 shrink-0 text-[var(--text-primary)] opacity-45"
          aria-hidden="true"
        />
      </span>
    </button>
  );
}

interface TheThamSoProps {
  item: CauHinhHeThongItem;
  hienNhanNhom?: boolean;
  nhapGiaTri: Record<string, string>;
  loiCauHinh: Record<string, string>;
  hienMatKhauMacDinh: boolean;
  dangLuuKhoa: string | null;
  onToggleHienMatKhau: () => void;
  onDoiGiaTri: (khoa: string, val: string) => void;
  onBlurGiaTri: (item: CauHinhHeThongItem, val: string) => void;
  onYeuCauLuu: (item: CauHinhHeThongItem, val: string) => void;
  onMoTrangDichVu: () => void;
  onRegisterInput: (khoa: string, el: HTMLElement | null) => void;
}

function TheThamSoCauHinh({
  item,
  hienNhanNhom = false,
  nhapGiaTri,
  loiCauHinh,
  hienMatKhauMacDinh,
  dangLuuKhoa,
  onToggleHienMatKhau,
  onDoiGiaTri,
  onBlurGiaTri,
  onYeuCauLuu,
  onMoTrangDichVu,
  onRegisterInput,
}: TheThamSoProps) {
  const val = nhapGiaTri[item.khoaCauHinh] ?? item.giaTri;
  const daThayDoi = val.trim() !== item.giaTri.trim();
  const laMatKhau =
    item.khoaCauHinh === KHOA_CAU_HINH_PHAN_QUYEN.MAT_KHAU_MAC_DINH_TAI_KHOAN;
  const laCongTacBatTat = CAU_HINH_CONG_TAC_BAT_TAT.has(item.khoaCauHinh);
  const laJsonChuyenBiet = CAU_HINH_JSON_CHUYEN_BIET.has(item.khoaCauHinh);
  const laCheDoHienThi =
    item.khoaCauHinh === KHOA_CAU_HINH_PHAN_QUYEN.CHE_DO_HIEN_THI_KHONG_CO_QUYEN;
  const laXacThucZabbix = item.khoaCauHinh === 'ZABBIX_AUTH_MODE';
  const laGioNhacHan =
    item.khoaCauHinh === KHOA_CAU_HINH_DICH_VU_CNTT.REMINDER_TIME_HHMM;
  const cauHinhSo = CAU_HINH_SO_NGUYEN_DUONG[item.khoaCauHinh];
  const laSoNguyenDuong = Boolean(cauHinhSo);
  const laDangPhatTrien = CAU_HINH_DANG_PHAT_TRIEN.has(item.khoaCauHinh);
  const thongTin = layThongTinHienThi(item);
  const loiTruong = loiCauHinh[item.khoaCauHinh];
  const loiId = `sheet-cau-hinh-loi-${item.khoaCauHinh}`;
  const nhomChiTiet = phanNhomCauHinh(item);

  return (
    <div
      data-disclosure-card="true"
      className="space-y-3 bg-[var(--right-sheet-card-bg)] px-[var(--seg-card-px)] py-[var(--seg-card-py)] [--bg-control:var(--bg-control-dialog)] [--bg-control-hover:var(--bg-control-dialog-hover)] [--shadow-control:none]"
    >
      <div className="space-y-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <p className="text-[length:var(--text-label)] font-medium leading-snug text-[var(--text-primary)] [overflow-wrap:anywhere]">
            {thongTin.tieuDe}
          </p>
          {hienNhanNhom ? (
            <span className="shrink-0 whitespace-nowrap rounded-full bg-[var(--bg-subtle)] px-2 py-0.5 text-[length:var(--text-micro)] font-medium text-[var(--text-primary)] opacity-80">
              {TIEU_DE_MAN[nhomChiTiet]}
            </span>
          ) : null}
          {laDangPhatTrien ? (
            <span
              title="Tính năng giám sát tín hiệu thiết bị đang phát triển; giá trị đã lưu sẽ tự động áp dụng khi tính năng ra mắt."
              className="shrink-0 whitespace-nowrap rounded-full bg-[var(--warning-soft)] px-2 py-0.5 text-[length:var(--text-micro)] font-medium text-[var(--warning)]"
            >
              Đang phát triển
            </span>
          ) : null}
        </div>
        {thongTin.moTa ? (
          <p className="text-[length:var(--text-caption)] leading-relaxed text-[var(--text-primary)] opacity-75 text-pretty [overflow-wrap:anywhere]">
            {thongTin.moTa}
          </p>
        ) : null}
      </div>

      <div className="space-y-1">
        <div className="flex flex-wrap items-center gap-2 sm:flex-nowrap">
          {laJsonChuyenBiet ? (
            <>
              <span className="inline-flex min-h-[38px] flex-1 items-center rounded-[var(--radius-field)] bg-[var(--bg-subtle)] px-3 text-[length:var(--text-caption)] font-medium text-[var(--text-primary)] tabular-nums">
                {tomTatCauHinhJsonChuyenBiet(item.khoaCauHinh, item.giaTri)}
              </span>
              <Button type="button" size="sm" variant="outline" onClick={onMoTrangDichVu}>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Mở Dịch vụ</span>
              </Button>
            </>
          ) : laMatKhau ? (
            <div className="relative min-w-0 flex-1">
              <Input
                ref={(el) => {
                  onRegisterInput(item.khoaCauHinh, el);
                }}
                aria-label={thongTin.tieuDe}
                aria-invalid={Boolean(loiTruong) || undefined}
                aria-describedby={loiTruong ? loiId : undefined}
                type={hienMatKhauMacDinh ? 'text' : 'password'}
                maxLength={64}
                className="pr-11 font-mono placeholder:font-sans"
                value={val}
                onChange={(e) => onDoiGiaTri(item.khoaCauHinh, e.target.value)}
                onBlur={() => onBlurGiaTri(item, val)}
                placeholder="Tối thiểu 6 ký tự"
              />
              <button
                type="button"
                onClick={onToggleHienMatKhau}
                aria-label={hienMatKhauMacDinh ? 'Ẩn mật khẩu mặc định' : 'Hiện mật khẩu mặc định'}
                className="absolute right-0.5 top-1/2 -translate-y-1/2 inline-flex h-11 w-11 sm:h-8 sm:w-8 items-center justify-center rounded-[var(--radius-4)] text-[var(--text-primary)] transition-[background-color,color] duration-[var(--duration-fast)] ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] cursor-pointer"
              >
                {hienMatKhauMacDinh ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          ) : laCongTacBatTat ? (
            <MacSelect
              ariaLabel={thongTin.tieuDe}
              value={val === 'false' ? 'false' : 'true'}
              onChange={(next) => onDoiGiaTri(item.khoaCauHinh, next)}
              searchable={false}
              className="min-w-0 flex-1"
              options={[
                { value: 'true', label: 'Bật' },
                { value: 'false', label: 'Tắt' },
              ]}
            />
          ) : laXacThucZabbix ? (
            <MacSelect
              ariaLabel={thongTin.tieuDe}
              value={val === 'USER_PASSWORD' ? 'USER_PASSWORD' : 'API_TOKEN'}
              onChange={(next) => onDoiGiaTri(item.khoaCauHinh, next)}
              searchable={false}
              className="min-w-0 flex-1"
              options={[
                { value: 'API_TOKEN', label: 'API token' },
                { value: 'USER_PASSWORD', label: 'Tài khoản & mật khẩu' },
              ]}
            />
          ) : laCheDoHienThi ? (
            <MacSelect
              ariaLabel={thongTin.tieuDe}
              value={
                val === CHE_DO_HIEN_THI_KHONG_CO_QUYEN.HIEN_KHOA
                  ? CHE_DO_HIEN_THI_KHONG_CO_QUYEN.HIEN_KHOA
                  : CHE_DO_HIEN_THI_KHONG_CO_QUYEN.AN
              }
              onChange={(next) => onDoiGiaTri(item.khoaCauHinh, next)}
              searchable={false}
              className="min-w-0 flex-1"
              options={[
                { value: CHE_DO_HIEN_THI_KHONG_CO_QUYEN.AN, label: 'Ẩn' },
                {
                  value: CHE_DO_HIEN_THI_KHONG_CO_QUYEN.HIEN_KHOA,
                  label: 'Hiện kèm ổ khóa',
                },
              ]}
            />
          ) : laGioNhacHan ? (
            <MacTimePicker
              ref={(el) => {
                onRegisterInput(item.khoaCauHinh, el);
              }}
              ariaLabel={thongTin.tieuDe}
              aria-invalid={Boolean(loiTruong) || undefined}
              aria-describedby={loiTruong ? loiId : undefined}
              placeholder="08:00"
              className="min-w-0 flex-1"
              value={val}
              onChange={(next) => onDoiGiaTri(item.khoaCauHinh, next)}
              onBlur={() => onBlurGiaTri(item, val)}
            />
          ) : (
            <Input
              ref={(el) => {
                onRegisterInput(item.khoaCauHinh, el);
              }}
              aria-label={thongTin.tieuDe}
              aria-invalid={Boolean(loiTruong) || undefined}
              aria-describedby={loiTruong ? loiId : undefined}
              kieuNhap={laSoNguyenDuong ? 'so-nguyen-duong' : undefined}
              maxLength={cauHinhSo?.maxLength}
              placeholder={
                cauHinhSo
                  ? `${dinhDangSo(cauHinhSo.min)}–${dinhDangSo(cauHinhSo.max)}`
                  : undefined
              }
              className="min-w-0 flex-1 font-mono tabular-nums placeholder:font-sans"
              value={val}
              onChange={(e) => onDoiGiaTri(item.khoaCauHinh, e.target.value)}
              onBlur={() => onBlurGiaTri(item, val)}
            />
          )}

          {!laJsonChuyenBiet ? (
            <Button
              type="button"
              size="sm"
              variant={daThayDoi ? 'primary' : 'outline'}
              disabled={!daThayDoi}
              dangTai={dangLuuKhoa === item.khoaCauHinh}
              onClick={() => onYeuCauLuu(item, val)}
              className="shrink-0"
            >
              <Save className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Lưu</span>
            </Button>
          ) : null}
        </div>
        <InlineFieldError id={loiId} loi={loiTruong} />
      </div>
    </div>
  );
}

interface NganViewProps {
  man: ManCauHinhHeThong;
  nhomMap: Record<NhomManChiTiet, CauHinhHeThongItem[]>;
  trangThaiNhacHan: boolean;
  trangThaiZabbix: boolean;
  nhacHanData?: CauHinhNhacHanDayDuDto;
  dangTaiNhacHan: boolean;
  danhSach: CauHinhHeThongItem[];
  dangTai: boolean;
  dangTaiLaiNhe: boolean;
  canReveal: boolean;
  coLoi: boolean;
  thongDiepLoi: string;
  onThuLai: () => void;
  tuKhoa: string;
  onDoiTuKhoa: (val: string) => void;
  nhapGiaTri: Record<string, string>;
  loiCauHinh: Record<string, string>;
  hienMatKhauMacDinh: boolean;
  dangLuuKhoa: string | null;
  onToggleHienMatKhau: () => void;
  onDoiGiaTri: (khoa: string, val: string) => void;
  onBlurGiaTri: (item: CauHinhHeThongItem, val: string) => void;
  onYeuCauLuu: (item: CauHinhHeThongItem, val: string) => void;
  onChuyenMan: (man: ManCauHinhHeThong) => void;
  onQuayLai: () => void;
  onDong: () => void;
  onMoTrangDichVu: () => void;
  onMoTrangGiamSat: () => void;
  onRegisterInput: (khoa: string, el: HTMLElement | null) => void;
}

function NganCauHinhHeThongView({
  man,
  nhomMap,
  trangThaiNhacHan,
  trangThaiZabbix,
  nhacHanData,
  dangTaiNhacHan,
  danhSach,
  dangTai,
  dangTaiLaiNhe,
  canReveal,
  coLoi,
  thongDiepLoi,
  onThuLai,
  tuKhoa,
  onDoiTuKhoa,
  nhapGiaTri,
  loiCauHinh,
  hienMatKhauMacDinh,
  dangLuuKhoa,
  onToggleHienMatKhau,
  onDoiGiaTri,
  onBlurGiaTri,
  onYeuCauLuu,
  onChuyenMan,
  onQuayLai,
  onDong,
  onMoTrangDichVu,
  onMoTrangGiamSat,
  onRegisterInput,
}: NganViewProps) {
  const ketQuaTimKiem = useMemo(() => {
    if (man !== 'goc') return [];
    const q = chuanHoaTimKiem(tuKhoa);
    if (!q) return [];
    return sapXepCauHinh(danhSach).filter((item) => {
      if (item.nhom === 'DICH_VU_CNTT') return false;
      const tt = layThongTinHienThi(item);
      const nhomTen = TIEU_DE_MAN[phanNhomCauHinh(item)];
      const hay = chuanHoaTimKiem(`${tt.tieuDe} ${tt.moTa} ${item.khoaCauHinh} ${nhomTen}`);
      return hay.includes(q);
    });
  }, [danhSach, man, tuKhoa]);

  const ketQuaLoiTatNhacHan = useMemo(() => {
    if (man !== 'goc') return [];
    const q = chuanHoaTimKiem(tuKhoa);
    if (!q) return [];
    return LOI_TAT_TIM_KIEM_NHAC_HAN.filter((entry) =>
      chuanHoaTimKiem(`${entry.nhan} ${entry.moTa} ${entry.tuKhoa}`).includes(q),
    );
  }, [man, tuKhoa]);

  const thePropsChung = {
    nhapGiaTri,
    loiCauHinh,
    hienMatKhauMacDinh,
    dangLuuKhoa,
    onToggleHienMatKhau,
    onDoiGiaTri,
    onBlurGiaTri,
    onYeuCauLuu,
    onMoTrangDichVu,
    onRegisterInput,
  };

  const renderTrangThai = (dangBat: boolean) => (
    <span
      className={cn(
        'whitespace-nowrap rounded-full px-2 py-0.5 text-[length:var(--text-micro)] font-medium',
        dangBat
          ? 'bg-[var(--primary-soft)] text-[var(--primary)]'
          : 'bg-[var(--bg-subtle)] text-[var(--text-primary)] opacity-75',
      )}
    >
      {dangBat ? 'Đang bật' : 'Đang tắt'}
    </span>
  );

  const renderSoMuc = (count: number) => (
    <span className="whitespace-nowrap text-[length:var(--text-caption)] tabular-nums text-[var(--text-primary)] opacity-70">
      {`${dinhDangSo(count)}\u00a0mục`}
    </span>
  );

  return (
    <div
      data-system-settings-view="true"
      data-scrolled-top="false"
      className="relative flex h-full w-full flex-col overflow-hidden"
    >
      <div aria-hidden="true" className="mac-system-sheet-edge-top" />

      {/* Thanh tiêu đề nổi đồng bộ 1:1 theo token --right-sheet-header-px (10px đồng tâm góc bo 38px) */}
      <div className="mac-system-sheet-header pointer-events-none flex items-center justify-between gap-2 px-[var(--right-sheet-header-px)] pt-[env(safe-area-inset-top)]">
        <div className="pointer-events-auto flex min-w-0 items-center gap-2.5">
          {man !== 'goc' ? (
            <button
              type="button"
              onClick={onQuayLai}
              aria-label={
                man === 'dich-vu-cntt-lich' ||
                man === 'dich-vu-cntt-mau' ||
                man === 'dich-vu-cntt-smtp'
                  ? 'Quay lại Nhắc hạn & Gmail SMTP'
                  : 'Quay lại Cấu hình hệ thống'
              }
              title="Quay lại (Esc)"
              className="mac-header-icon-btn"
            >
              <ArrowLeft className="h-[20px] w-[20px]" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onDong}
              aria-label="Đóng cấu hình hệ thống"
              title="Đóng (Esc)"
              className="mac-close-btn"
            >
              <X aria-hidden="true" />
            </button>
          )}
          <h2 className="truncate text-[length:var(--text-dialog-title)] font-semibold leading-snug tracking-[-0.02em] text-[var(--text-primary)]">
            {TIEU_DE_MAN[man]}
          </h2>
        </div>

        {man !== 'goc' ? (
          <button
            type="button"
            onClick={onDong}
            aria-label="Đóng cấu hình hệ thống"
            title="Đóng (Esc)"
            className="mac-close-btn pointer-events-auto"
          >
            <X aria-hidden="true" />
          </button>
        ) : null}
      </div>

      {/* Vùng cuộn dọc nội dung — khóa lề ngang chuẩn 1 trục theo token --right-sheet-body-px */}
      <div
        onScroll={(e) => {
          const root = e.currentTarget.closest<HTMLElement>('[data-system-settings-view="true"]');
          if (!root) return;
          const next = e.currentTarget.scrollTop > 4 ? 'true' : 'false';
          if (root.dataset.scrolledTop !== next) {
            root.dataset.scrolledTop = next;
          }
        }}
        className="mac-scroll-clean min-h-0 w-full flex-1 space-y-[var(--seg-section-gap)] overflow-y-auto overscroll-contain px-[var(--right-sheet-body-px)] pb-[max(var(--right-sheet-body-pb),env(safe-area-inset-bottom))] pt-[calc(var(--right-sheet-body-pt)+env(safe-area-inset-top))] [scroll-padding-top:calc(var(--right-sheet-body-pt)+8px)]"
      >
        {dangTai ? (
          <SkeletonRegion
            treHienThi={false}
            ariaLabel="Đang tải cấu hình hệ thống"
            className="space-y-[var(--seg-section-gap)]"
          >
            {man === 'goc' ? (
              <>
                {/* Ô tìm kiếm viên thuốc trắng khớp MacSearchInput (44px mobile / 40px desktop) */}
                <div
                  aria-hidden="true"
                  data-skeleton-surface="canvas"
                  className="flex h-[var(--control-h-touch)] w-full items-center gap-2.5 rounded-full bg-[var(--right-sheet-card-bg)] px-3.5 md:h-[var(--control-h-toolbar)]"
                >
                  <Skeleton surface="canvas" className="h-4 w-4 shrink-0 rounded-full" />
                  <Skeleton surface="canvas" className="h-3.5 w-48 max-w-[75%] rounded-[var(--radius-4)]" />
                </div>
                {/* 2 nhóm mục cấu hình khớp 1:1 SegmentedCardGroup + MucNhomBam (min-h-[60px], icon 36px, chevron) */}
                {[
                  {
                    tieuDe: 'Hệ thống & bảo mật',
                    rows: [
                      { titleW: '54%', descW: '78%', badgeW: 48, isPill: false },
                      { titleW: '50%', descW: '82%', badgeW: 48, isPill: false },
                    ],
                  },
                  {
                    tieuDe: 'Tích hợp & tự động hóa',
                    rows: [
                      { titleW: '58%', descW: '76%', badgeW: 68, isPill: true },
                      { titleW: '48%', descW: '74%', badgeW: 68, isPill: true },
                    ],
                  },
                ].map((grp) => (
                  <NhomTheCauHinh key={grp.tieuDe} tieuDe={grp.tieuDe}>
                    {grp.rows.map((row, rIdx) => (
                      <div
                        key={rIdx}
                        className="flex min-h-[60px] items-center gap-3 bg-[var(--right-sheet-card-bg)] px-[var(--seg-card-px)] py-[var(--seg-card-py)]"
                      >
                        <Skeleton surface="canvas" className="h-9 w-9 shrink-0 rounded-[var(--radius-4)]" />
                        <div className="min-w-0 flex-1 space-y-1.5">
                          <Skeleton
                            surface="canvas"
                            className="h-[19px] rounded-[var(--radius-4)]"
                            style={{ width: row.titleW }}
                          />
                          <Skeleton
                            surface="canvas"
                            className="h-[16px] rounded-[var(--radius-4)]"
                            style={{ width: row.descW }}
                          />
                        </div>
                        <span className="inline-flex shrink-0 items-center gap-1.5">
                          <Skeleton
                            surface="canvas"
                            className={row.isPill ? 'h-5 rounded-full' : 'h-4 rounded-[var(--radius-4)]'}
                            style={{ width: row.badgeW }}
                          />
                          <Skeleton surface="canvas" className="h-4 w-4 shrink-0 rounded-full" />
                        </span>
                      </div>
                    ))}
                  </NhomTheCauHinh>
                ))}
              </>
            ) : man === 'dich-vu-cntt' ? (
              /* Khung skeleton màn tổng quan Nhắc hạn & Gmail SMTP khớp 1:1 (1 thẻ bật/tắt + nhóm 3 dòng điều hướng + thẻ lối tắt cuối) */
              <>
                <div className="flex min-h-[60px] items-center justify-between gap-3 rounded-[var(--radius-card-sheet)] bg-[var(--right-sheet-card-bg)] px-[var(--seg-card-px)] py-[var(--seg-card-py)]">
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <Skeleton surface="canvas" className="h-[19px] w-44 rounded-[var(--radius-4)]" />
                    <Skeleton surface="canvas" className="h-[16px] w-56 max-w-full rounded-[var(--radius-4)]" />
                  </div>
                  <Skeleton surface="canvas" className="h-[var(--switch-h)] w-[var(--switch-w)] shrink-0 rounded-full" />
                </div>

                <NhomTheCauHinh tieuDe="Thiết lập nhắc hạn">
                  {[
                    { titleW: '56%', descW: '76%', badgeW: 46, isPill: false },
                    { titleW: '46%', descW: '68%', badgeW: 66, isPill: true },
                    { titleW: '42%', descW: '74%', badgeW: 72, isPill: true },
                  ].map((row, rIdx) => (
                    <div
                      key={rIdx}
                      className="flex min-h-[60px] items-center gap-3 bg-[var(--right-sheet-card-bg)] px-[var(--seg-card-px)] py-[var(--seg-card-py)]"
                    >
                      <Skeleton surface="canvas" className="h-9 w-9 shrink-0 rounded-[var(--radius-4)]" />
                      <div className="min-w-0 flex-1 space-y-1.5">
                        <Skeleton
                          surface="canvas"
                          className="h-[19px] rounded-[var(--radius-4)]"
                          style={{ width: row.titleW }}
                        />
                        <Skeleton
                          surface="canvas"
                          className="h-[16px] rounded-[var(--radius-4)]"
                          style={{ width: row.descW }}
                        />
                      </div>
                      <span className="inline-flex shrink-0 items-center gap-1.5">
                        <Skeleton
                          surface="canvas"
                          className={row.isPill ? 'h-5 rounded-full' : 'h-4 rounded-[var(--radius-4)]'}
                          style={{ width: row.badgeW }}
                        />
                        <Skeleton surface="canvas" className="h-4 w-4 shrink-0 rounded-full" />
                      </span>
                    </div>
                  ))}
                </NhomTheCauHinh>

                <div className="flex items-center justify-between gap-3 rounded-[var(--radius-card-sheet)] bg-[var(--right-sheet-card-bg)] px-[var(--seg-card-px)] py-[var(--seg-card-py)]">
                  <Skeleton surface="canvas" className="h-4 w-36 rounded-[var(--radius-4)]" />
                  <Skeleton
                    surface="canvas"
                    className="h-[var(--control-h-touch)] w-[108px] shrink-0 rounded-full md:h-[var(--control-h-toolbar)]"
                  />
                </div>
              </>
            ) : (
              /* Khung skeleton cho màn chi tiết nhóm cấu hình khớp 1:1 TheThamSoCauHinh */
              <>
                {[{ tieuDe: 'Tham số áp dụng toàn hệ thống', count: man === 'canh-bao' ? 3 : 4 }].map((grp) => (
                  <NhomTheCauHinh key={grp.tieuDe} tieuDe={grp.tieuDe}>
                    {Array.from({ length: grp.count }).map((_, rIdx) => (
                      <div
                        key={rIdx}
                        className="space-y-3 bg-[var(--right-sheet-card-bg)] px-[var(--seg-card-px)] py-[var(--seg-card-py)]"
                      >
                        <div className="space-y-1.5">
                          <Skeleton
                            surface="canvas"
                            className="h-[18px] rounded-[var(--radius-4)]"
                            style={{ width: `${52 + (rIdx % 3) * 12}%` }}
                          />
                          <Skeleton surface="canvas" className="h-3.5 w-full rounded-[var(--radius-4)]" />
                          <Skeleton surface="canvas" className="h-3.5 w-4/5 rounded-[var(--radius-4)]" />
                        </div>
                        <div className="flex items-center gap-2">
                          <Skeleton
                            surface="canvas"
                            className="h-[var(--control-h-field)] min-w-0 flex-1 rounded-[var(--radius-field)]"
                          />
                          <Skeleton
                            surface="canvas"
                            className="h-[var(--control-h-touch)] w-[78px] shrink-0 rounded-full md:h-[var(--control-h-toolbar)]"
                          />
                        </div>
                      </div>
                    ))}
                  </NhomTheCauHinh>
                ))}

                {man === 'giam-sat' ? (
                  <div className="flex items-center justify-between gap-3 rounded-[var(--radius-card-sheet)] bg-[var(--right-sheet-card-bg)] px-[var(--seg-card-px)] py-[var(--seg-card-py)]">
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <Skeleton surface="canvas" className="h-3.5 w-3/4 rounded-[var(--radius-4)]" />
                    </div>
                    <Skeleton
                      surface="canvas"
                      className="h-[var(--control-h-touch)] w-[124px] shrink-0 rounded-full md:h-[var(--control-h-toolbar)]"
                    />
                  </div>
                ) : null}
              </>
            )}
          </SkeletonRegion>
        ) : coLoi ? (
          <ErrorState
            tieuDe="Chưa tải được cấu hình hệ thống"
            thongDiep={thongDiepLoi}
            onThuLai={onThuLai}
          />
        ) : danhSach.length === 0 ? (
          <EmptyState
            minhHoa="trang-thai/cau-hinh"
            tieuDe="Chưa có cấu hình hệ thống"
            moTa={'Các tham số vận hành chưa được khởi tạo.\nKiểm tra dữ liệu khởi tạo hệ thống rồi thử lại.'}
          />
        ) : man === 'goc' ? (
          <div
            className={cn(
              'space-y-[var(--seg-section-gap)] transition-opacity duration-[var(--duration-fast)] ease-[var(--ease-out)]',
              canReveal && 'mac-content-reveal',
              dangTaiLaiNhe && 'opacity-75',
            )}
          >
            {/* Ô tìm kiếm nhanh toàn bộ cấu hình — nền thẻ trắng không viền lúc nghỉ, giữ focus xanh khi nhập */}
            <MacSearchInput
              value={tuKhoa}
              onValueChange={onDoiTuKhoa}
              onClear={() => onDoiTuKhoa('')}
              phimTatTimKiem={false}
              clearAriaLabel="Xóa từ khóa tìm cấu hình"
              placeholder="Tìm cấu hình, mật khẩu, Zabbix, SMTP..."
              aria-label="Tìm kiếm cấu hình hệ thống"
              className="w-full sm:w-full"
              inputClassName="mac-field-ring-borderless bg-[var(--right-sheet-card-bg)] focus-visible:bg-[var(--right-sheet-card-bg)]"
            />

            {tuKhoa.trim() ? (
              ketQuaTimKiem.length === 0 && ketQuaLoiTatNhacHan.length === 0 ? (
                <div className="rounded-[var(--radius-card-sheet)] bg-[var(--right-sheet-card-bg)] px-[var(--seg-card-px)] py-8 text-center shadow-[var(--right-sheet-card-shadow)]">
                  <div className="mb-3 flex justify-center">
                    <EmptyStateDoodle loai="bo-loc/tim-kiem" className="w-[128px] sm:w-[136px]" />
                  </div>
                  <p className="text-[length:var(--text-label)] font-medium text-[var(--text-primary)]">
                    Không tìm thấy cấu hình phù hợp
                  </p>
                  <p className="mt-1 text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-70">
                    Thử từ khóa khác như &ldquo;mẫu nhắc hạn&rdquo;, &ldquo;mật khẩu&rdquo;, &ldquo;Zabbix&rdquo; hoặc &ldquo;SMTP&rdquo;.
                  </p>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="mt-3"
                    onClick={() => onDoiTuKhoa('')}
                  >
                    Xóa từ khóa
                  </Button>
                </div>
              ) : (
                <div className="space-y-[var(--seg-section-gap)]">
                  {ketQuaLoiTatNhacHan.length > 0 ? (
                    <NhomTheCauHinh tieuDe="Nhắc hạn & Gmail SMTP">
                      {ketQuaLoiTatNhacHan.map((entry) => (
                        <MucNhomBam
                          key={entry.man}
                          iconAnh={layDuongDanMyDncIcon(entry.iconMyDnc, 36)}
                          nhan={entry.nhan}
                          moTa={entry.moTa}
                          onClick={() => onChuyenMan(entry.man)}
                        />
                      ))}
                    </NhomTheCauHinh>
                  ) : null}
                  {ketQuaTimKiem.length > 0 ? (
                    <NhomTheCauHinh tieuDe={`Tham số hệ thống (${dinhDangSo(ketQuaTimKiem.length)})`}>
                      {ketQuaTimKiem.map((item) => (
                        <TheThamSoCauHinh
                          key={item.id}
                          item={item}
                          hienNhanNhom
                          {...thePropsChung}
                        />
                      ))}
                    </NhomTheCauHinh>
                  ) : null}
                </div>
              )
            ) : (
              <>
                <NhomTheCauHinh tieuDe="Hệ thống & bảo mật">
                  {nhomMap['bao-mat'].length > 0 ? (
                    <MucNhomBam
                      iconAnh={ICON_NHOM_CAU_HINH['bao-mat']}
                      nhan="Bảo mật & phân quyền"
                      moTa="Mật khẩu mặc định và khóa đăng nhập"
                      hauTo={renderSoMuc(nhomMap['bao-mat'].length)}
                      onClick={() => onChuyenMan('bao-mat')}
                    />
                  ) : null}
                  {nhomMap['canh-bao'].length > 0 ? (
                    <MucNhomBam
                      iconAnh={ICON_NHOM_CAU_HINH['canh-bao']}
                      nhan="Cảnh báo & nâng cấp"
                      moTa="Bảo hành, ngưỡng RAM và tuổi máy"
                      hauTo={renderSoMuc(nhomMap['canh-bao'].length)}
                      onClick={() => onChuyenMan('canh-bao')}
                    />
                  ) : null}
                </NhomTheCauHinh>

                <NhomTheCauHinh tieuDe="Tích hợp & tự động hóa">
                  <MucNhomBam
                    iconAnh={ICON_NHOM_CAU_HINH['dich-vu-cntt']}
                    nhan="Nhắc hạn & Gmail SMTP"
                    moTa="Lịch gửi, mẫu thư và Gmail SMTP"
                    hauTo={renderTrangThai(trangThaiNhacHan)}
                    onClick={() => onChuyenMan('dich-vu-cntt')}
                  />
                  {nhomMap['giam-sat'].length > 0 ? (
                    <MucNhomBam
                      iconAnh={ICON_NHOM_CAU_HINH['giam-sat']}
                      nhan="Giám sát & Zabbix"
                      moTa="Kết nối Zabbix và tín hiệu thiết bị"
                      hauTo={renderTrangThai(trangThaiZabbix)}
                      onClick={() => onChuyenMan('giam-sat')}
                    />
                  ) : null}
                </NhomTheCauHinh>

                {nhomMap.khac.length > 0 ? (
                  <NhomTheCauHinh tieuDe="Mở rộng">
                    <MucNhomBam
                      icon={Settings2}
                      nhan="Cấu hình khác"
                      moTa="Các tham số hệ thống bổ sung"
                      hauTo={renderSoMuc(nhomMap.khac.length)}
                      onClick={() => onChuyenMan('khac')}
                    />
                  </NhomTheCauHinh>
                ) : null}
              </>
            )}
          </div>
        ) : man === 'dich-vu-cntt' ? (
          <ManNhacHanTongQuan
            cauHinh={nhacHanData?.cauHinhNhacHan}
            trangThaiSmtp={nhacHanData?.trangThaiSmtp}
            dangTai={dangTaiNhacHan}
            onChuyenMan={onChuyenMan}
            onMoTrangDichVu={onMoTrangDichVu}
          />
        ) : man === 'dich-vu-cntt-lich' ? (
          <ManNhacHanLichMoc
            cauHinh={nhacHanData?.cauHinhNhacHan}
            dangTai={dangTaiNhacHan}
          />
        ) : man === 'dich-vu-cntt-mau' ? (
          <ManNhacHanMauEmail
            cauHinh={nhacHanData?.cauHinhNhacHan}
            trangThaiSmtp={nhacHanData?.trangThaiSmtp}
            dangTai={dangTaiNhacHan}
          />
        ) : man === 'dich-vu-cntt-smtp' ? (
          <ManNhacHanSmtp
            trangThaiSmtp={nhacHanData?.trangThaiSmtp}
            emailGoiY={nhacHanData?.cauHinhNhacHan?.emailNhanMacDinh?.[0] ?? ''}
            dangTai={dangTaiNhacHan}
          />
        ) : (
          <>
            <NhomTheCauHinh tieuDe={TIEU_DE_NHOM_THAM_SO[man]}>
              {nhomMap[man].map((item) => (
                <TheThamSoCauHinh key={item.id} item={item} {...thePropsChung} />
              ))}
            </NhomTheCauHinh>

            {man === 'giam-sat' ? (
              <div className="flex items-center justify-between gap-3 rounded-[var(--radius-card-sheet)] bg-[var(--right-sheet-card-bg)] px-[var(--seg-card-px)] py-[var(--seg-card-py)] shadow-[var(--right-sheet-card-shadow)]">
                <p className="min-w-0 truncate text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-80">
                  Kiểm tra kết nối &amp; API token Zabbix
                </p>
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  className="shrink-0"
                  onClick={onMoTrangGiamSat}
                >
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Mở Giám sát</span>
                </Button>
              </div>
            ) : null}
          </>
        )}
      </div>
    </div>
  );
}

export function BangCauHinhHeThongSheet({
  triggerRef,
}: {
  triggerRef?: RefObject<HTMLButtonElement | null>;
}) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const isOpen = useGiaoDienStore((s) => s.cauHinhHeThongMo);
  const man = useGiaoDienStore((s) => s.cauHinhHeThongMan);
  const huong = useGiaoDienStore((s) => s.cauHinhHeThongHuong);
  const chuyenMan = useGiaoDienStore((s) => s.chuyenManCauHinhHeThong);
  const quayLai = useGiaoDienStore((s) => s.quayLaiCauHinhHeThong);
  const dong = useGiaoDienStore((s) => s.dongCauHinhHeThong);

  const [prevIsOpen, setPrevIsOpen] = useState(isOpen);
  const [mounted, setMounted] = useState(isOpen);
  const [phase, setPhase] = useState<'open' | 'closing'>('open');
  const [tuKhoa, setTuKhoa] = useState('');
  const [nhapGiaTri, setNhapGiaTri] = useState<Record<string, string>>({});
  const [loiCauHinh, setLoiCauHinh] = useState<Record<string, string>>({});
  const [hienMatKhauMacDinh, setHienMatKhauMacDinh] = useState(false);
  const [cauHinhCanLuu, setCauHinhCanLuu] = useState<{
    item: CauHinhHeThongItem;
    giaTriMoi: string;
  } | null>(null);

  const panelRef = useRef<HTMLDivElement | null>(null);
  const inputRefs = useRef<Record<string, HTMLElement | null>>({});

  const dangKyInput = useCallback((khoa: string, el: HTMLElement | null) => {
    inputRefs.current[khoa] = el;
  }, []);

  // Đồng bộ vòng đời mở / đóng mượt từ store ngay trong nhịp render (không trễ frame, chuẩn React 19)
  if (isOpen !== prevIsOpen) {
    setPrevIsOpen(isOpen);
    if (isOpen) {
      setMounted(true);
      setPhase('open');
    } else if (mounted) {
      setPhase('closing');
    }
  }

  useEffect(() => {
    if (!isOpen || !mounted) return;
    const raf = requestAnimationFrame(() => {
      panelRef.current?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(raf);
  }, [isOpen, mounted]);

  useEffect(() => {
    if (!mounted || phase !== 'closing') return;
    const isLevel0 = document.documentElement.dataset.uiLevel === '0';
    const isReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const panelEl = panelRef.current;
    let daHoanTat = false;

    const hoanTatDong = () => {
      if (daHoanTat) return;
      daHoanTat = true;
      setMounted(false);
      setTuKhoa('');
      setNhapGiaTri({});
      setLoiCauHinh({});
      setHienMatKhauMacDinh(false);
      setCauHinhCanLuu(null);
      if (typeof window !== 'undefined' && window.innerWidth >= 1024) {
        triggerRef?.current?.focus({ preventScroll: true });
      }
    };

    const onTransitionEnd = (e: TransitionEvent) => {
      if (e.target !== panelEl) return;
      if (!isLevel0 && !isReduced && e.propertyName !== 'transform') return;
      hoanTatDong();
    };

    if (panelEl && !isLevel0) {
      panelEl.addEventListener('transitionend', onTransitionEnd);
    }
    const fallbackMs = isLevel0 ? 0 : isReduced ? 150 : 280;
    const timer = window.setTimeout(hoanTatDong, fallbackMs);

    return () => {
      window.clearTimeout(timer);
      if (panelEl && !isLevel0) {
        panelEl.removeEventListener('transitionend', onTransitionEnd);
      }
    };
  }, [mounted, phase, triggerRef]);

  // Bàn phím WCAG 2.2 AA: bẫy tiêu điểm Tab / Shift+Tab bên trong ngăn modal và xử lý phím Esc theo cấp
  useEffect(() => {
    if (!mounted || phase !== 'open') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        document.querySelector(
          '[role="alertdialog"]:not([data-state="closed"]), .mac-dialog-shell:not([data-state="closed"]), [data-radix-popper-content-wrapper]:has([data-state="open"]), [data-dialog-keep-open="true"][data-state="open"]',
        )
      ) {
        return;
      }

      if (e.key === 'Tab') {
        const panel = panelRef.current;
        if (!panel) return;
        const focusables = Array.from(
          panel.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
          ),
        ).filter((el) => {
          if (el.closest('[inert], [aria-hidden="true"], [data-exiting="true"]')) return false;
          const style = window.getComputedStyle(el);
          return style.display !== 'none' && style.visibility !== 'hidden';
        });

        if (focusables.length === 0) {
          e.preventDefault();
          panel.focus({ preventScroll: true });
          return;
        }

        const first = focusables[0]!;
        const last = focusables[focusables.length - 1]!;
        const active = document.activeElement as HTMLElement | null;

        if (e.shiftKey) {
          if (!active || !panel.contains(active) || active === panel || active === first) {
            e.preventDefault();
            last.focus();
          }
        } else if (!active || !panel.contains(active) || active === last) {
          e.preventDefault();
          first.focus();
        }
        return;
      }

      if (e.key !== 'Escape') return;
      if (man === 'goc' && tuKhoa.trim().length > 0) {
        e.preventDefault();
        e.stopPropagation();
        setTuKhoa('');
        return;
      }
      e.preventDefault();
      e.stopPropagation();
      quayLai();
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [man, mounted, phase, quayLai, tuKhoa]);

  const query = useQuery<CauHinhHeThongItem[]>({
    queryKey: ['cau-hinh', 'list'],
    queryFn: () => goiApi<CauHinhHeThongItem[]>('/cau-hinh', { boQuaHopThoai403: true }),
    placeholderData: keepPreviousData,
    staleTime: 30_000,
    enabled: mounted,
  });

  const nhacHanQuery = useCauHinhNhacHanQuery({ enabled: mounted });

  // Phân nhóm 1 lần ở tầng Sheet cha để 2 lớp MacViewStack (đang vào & đang thoát) dùng chung kết quả, 0 sắp xếp lại lúc trượt đẩy/lùi
  const { nhomMap, trangThaiNhacHan, trangThaiZabbix } = useMemo(() => {
    const items = query.data ?? [];
    const map: Record<NhomManChiTiet, CauHinhHeThongItem[]> = {
      'bao-mat': [],
      'canh-bao': [],
      'dich-vu-cntt': [],
      'giam-sat': [],
      khac: [],
    };
    let nhacHan = false;
    let zabbix = true;
    for (const item of sapXepCauHinh(items)) {
      map[phanNhomCauHinh(item)].push(item);
      if (item.khoaCauHinh === KHOA_CAU_HINH_DICH_VU_CNTT.REMINDER_ENABLED) {
        nhacHan = item.giaTri === 'true';
      } else if (item.khoaCauHinh === 'ZABBIX_ENABLED') {
        zabbix = item.giaTri !== 'false';
      }
    }
    return { nhomMap: map, trangThaiNhacHan: nhacHan, trangThaiZabbix: zabbix };
  }, [query.data]);

  const canRevealCauHinh = useHienSauTaiLanh(query.isLoading, mounted ? 'open' : null);

  const luuMutation = useMutation({
    mutationFn: ({ khoa, giaTri }: { khoa: string; giaTri: string; tieuDe: string }) =>
      goiApi(`/cau-hinh/${encodeURIComponent(khoa)}`, {
        method: 'PATCH',
        body: JSON.stringify({ giaTri }),
      }),
    onSuccess: (_, vars) => {
      thongBao.thanhCong(`Đã lưu cấu hình "${vars.tieuDe}".`);
      setCauHinhCanLuu(null);
      setNhapGiaTri((prev) => {
        const next = { ...prev };
        delete next[vars.khoa];
        return next;
      });
      void queryClient.invalidateQueries({ queryKey: ['cau-hinh'] });
      void queryClient.invalidateQueries({ queryKey: NGUOI_DUNG_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: ['nguoi-dung', 'tham-chieu'] });
      void queryClient.invalidateQueries({ queryKey: ['giam-sat', 'zabbix'] });
      void queryClient.invalidateQueries({ queryKey: ['dich-vu-cntt'] });
    },
    onError: (err) => {
      setCauHinhCanLuu(null);
      thongBao.loiApi(err, 'Không thể lưu cấu hình.\nVui lòng thử lại.');
    },
  });

  const xuLyDoiGiaTri = useCallback((khoa: string, nextVal: string) => {
    setLoiCauHinh((prev) => {
      if (!prev[khoa]) return prev;
      const next = { ...prev };
      delete next[khoa];
      return next;
    });
    setNhapGiaTri((prev) => ({ ...prev, [khoa]: nextVal }));
  }, []);

  const xuLyBlurGiaTri = useCallback((item: CauHinhHeThongItem, val: string) => {
    const khoa = item.khoaCauHinh;
    if (val.trim() === item.giaTri.trim()) {
      setLoiCauHinh((prev) => {
        if (!prev[khoa]) return prev;
        const next = { ...prev };
        delete next[khoa];
        return next;
      });
      return;
    }
    const loi = kiemTraGiaTriCauHinh(khoa, val);
    setLoiCauHinh((prev) => {
      if (!loi) {
        if (!prev[khoa]) return prev;
        const next = { ...prev };
        delete next[khoa];
        return next;
      }
      return { ...prev, [khoa]: loi };
    });
  }, []);

  const xuLyYeuCauLuu = useCallback((item: CauHinhHeThongItem, val: string) => {
    const khoa = item.khoaCauHinh;
    const loi = kiemTraGiaTriCauHinh(khoa, val);
    if (loi) {
      setLoiCauHinh((prev) => ({ ...prev, [khoa]: loi }));
      inputRefs.current[khoa]?.focus();
      return;
    }
    setLoiCauHinh((prev) => {
      if (!prev[khoa]) return prev;
      const next = { ...prev };
      delete next[khoa];
      return next;
    });
    setCauHinhCanLuu({ item, giaTriMoi: val.trim() });
  }, []);

  const moTrangDichVu = useCallback(() => {
    dong();
    router.push('/dich-vu-cntt?tab=thoi-han');
  }, [dong, router]);

  const moTrangGiamSat = useCallback(() => {
    dong();
    router.push('/giam-sat');
  }, [dong, router]);

  if (!mounted) return null;

  const danhSach = query.data ?? [];
  const thongDiepLoi =
    query.error instanceof Error
      ? query.error.message
      : 'Hệ thống tạm thời chưa phản hồi.\nNhấn "Thử lại" để tải lại dữ liệu.';

  return (
    <>
      <div
        data-system-settings-sheet="true"
        data-state={phase === 'open' ? 'open' : 'closed'}
        role="dialog"
        aria-modal="true"
        aria-label="Cấu hình hệ thống"
        className={cn(
          'fixed inset-0 z-[47] khong-in',
          phase === 'open' ? 'pointer-events-auto' : 'pointer-events-none',
        )}
      >
        <div
          data-state={phase}
          className="mac-system-sheet-overlay fixed inset-0"
          onClick={dong}
          aria-hidden="true"
        />

        <div
          ref={panelRef}
          tabIndex={-1}
          data-state={phase}
          className="mac-system-sheet-panel z-10 flex flex-col outline-none"
        >
          <InsideSheetProvider>
            <MacViewStack<ManCauHinhHeThong>
              activeKey={man}
              direction={huong}
              snapshot={man}
              snapshotSignature={man}
              open={phase === 'open'}
              glassCurtain
              className="h-full w-full overflow-hidden"
              renderView={(viewMan) => (
                <NganCauHinhHeThongView
                  man={viewMan}
                  nhomMap={nhomMap}
                  trangThaiNhacHan={
                    nhacHanQuery.data?.cauHinhNhacHan?.batNhacGmailTuDong ?? trangThaiNhacHan
                  }
                  trangThaiZabbix={trangThaiZabbix}
                  nhacHanData={nhacHanQuery.data}
                  dangTaiNhacHan={nhacHanQuery.isLoading}
                  danhSach={danhSach}
                  dangTai={query.isLoading}
                  dangTaiLaiNhe={query.isPlaceholderData}
                  canReveal={canRevealCauHinh}
                  coLoi={query.isError}
                  thongDiepLoi={thongDiepLoi}
                  onThuLai={() => void query.refetch()}
                  tuKhoa={tuKhoa}
                  onDoiTuKhoa={setTuKhoa}
                  nhapGiaTri={nhapGiaTri}
                  loiCauHinh={loiCauHinh}
                  hienMatKhauMacDinh={hienMatKhauMacDinh}
                  dangLuuKhoa={
                    luuMutation.isPending ? (cauHinhCanLuu?.item.khoaCauHinh ?? null) : null
                  }
                  onToggleHienMatKhau={() => setHienMatKhauMacDinh((v) => !v)}
                  onDoiGiaTri={xuLyDoiGiaTri}
                  onBlurGiaTri={xuLyBlurGiaTri}
                  onYeuCauLuu={xuLyYeuCauLuu}
                  onChuyenMan={chuyenMan}
                  onQuayLai={quayLai}
                  onDong={dong}
                  onMoTrangDichVu={moTrangDichVu}
                  onMoTrangGiamSat={moTrangGiamSat}
                  onRegisterInput={dangKyInput}
                />
              )}
            />
          </InsideSheetProvider>
        </div>
      </div>

      <ConfirmDestructiveDialog
        open={Boolean(cauHinhCanLuu)}
        onOpenChange={(open) => !open && setCauHinhCanLuu(null)}
        tieuDe={`Lưu "${cauHinhCanLuu ? layThongTinHienThi(cauHinhCanLuu.item).tieuDe : ''}"?`}
        moTa={
          cauHinhCanLuu
            ? taoMoTaXacNhanLuu(cauHinhCanLuu.item, cauHinhCanLuu.giaTriMoi)
            : ''
        }
        nhanXacNhan="Lưu cấu hình"
        bienThe="primary"
        dangXuLy={luuMutation.isPending}
        onConfirm={() => {
          if (cauHinhCanLuu && !luuMutation.isPending) {
            luuMutation.mutate({
              khoa: cauHinhCanLuu.item.khoaCauHinh,
              giaTri: cauHinhCanLuu.giaTriMoi,
              tieuDe: layThongTinHienThi(cauHinhCanLuu.item).tieuDe,
            });
          }
        }}
      />
    </>
  );
}

'use client';

import {
  CHE_DO_HIEN_THI_KHONG_CO_QUYEN,
  KHOA_CAU_HINH_DICH_VU_CNTT,
  KHOA_CAU_HINH_PHAN_QUYEN,
  MA_QUYEN,
  type CauHinhHeThongItem,
} from '@qltsbv/types';
import {
  emailChuanSchema,
  gioGuiHhmmSchema,
  kiemTraZabbixUrlAnToan,
  smtpHostSchema,
} from '@qltsbv/validation';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { useRef, useState, type ComponentType, type CSSProperties } from 'react';
import { toast } from 'sonner';
import {
  Bell,
  Clock,
  Cpu,
  ExternalLink,
  Eye,
  EyeOff,
  History,
  IconChimNen,
  KeyRound,
  Lock,
  Network,
  Save,
  Settings2,
  ShieldCheck,
  type MacIconProps,
} from '@/components/icons/qltsbv-icons';
import { BaoVeTrang } from '@/components/phan-quyen/bao-ve-quyen';
import { ConfirmDestructiveDialog } from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/empty-error-state';
import { InlineFieldError } from '@/components/ui/form-section';
import { Input } from '@/components/ui/input';
import { MacSelect } from '@/components/ui/mac-select';
import { PageHeader } from '@/components/ui/page-header';
import { NGUOI_DUNG_QUERY_KEY } from '@/hooks/use-nguoi-dung-hien-tai';
import { goiApi } from '@/lib/api-client';
import { dinhDangSo } from '@/lib/format';
import { TEN_TRANG } from '@/lib/thuat-ngu';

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
]);

const CAU_HINH_O_NHAP_RONG = new Set<string>([
  'ZABBIX_URL',
  'ZABBIX_USERNAME',
  KHOA_CAU_HINH_DICH_VU_CNTT.SMTP_HOST,
  KHOA_CAU_HINH_DICH_VU_CNTT.SMTP_USER,
  KHOA_CAU_HINH_DICH_VU_CNTT.SMTP_FROM_NAME,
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

const THONG_TIN_HIEN_THI_CAU_HINH: Record<string, { tieuDe: string; moTa: string }> = {
  [KHOA_CAU_HINH_PHAN_QUYEN.BUOC_DOI_MAT_KHAU_LAN_DAU]: {
    tieuDe: 'Bắt buộc đổi mật khẩu lần đầu',
    moTa: 'Mặc định yêu cầu tài khoản mới tạo hoặc mới đặt lại mật khẩu đổi sang mật khẩu mạnh (tối thiểu 12 ký tự) ở lần đăng nhập đầu tiên.',
  },
  KHOA_TAI_KHOAN_SO_LAN_SAI: {
    tieuDe: 'Giới hạn đăng nhập sai (lần)',
    moTa: 'Số lần nhập sai mật khẩu liên tiếp tối đa trước khi tạm khóa tài khoản (chấp nhận từ 3 đến 50 lần).',
  },
  [KHOA_CAU_HINH_PHAN_QUYEN.MAT_KHAU_MAC_DINH_TAI_KHOAN]: {
    tieuDe: 'Mật khẩu mặc định',
    moTa: 'Áp dụng khi tạo tài khoản mới hoặc đặt lại mật khẩu theo chế độ mặc định (từ 6 đến 64 ký tự).',
  },
  CANH_BAO_BAO_HANH_NGAY: {
    tieuDe: 'Cảnh báo sắp hết bảo hành (ngày)',
    moTa: 'Số ngày cảnh báo trước khi thiết bị hết hạn bảo hành.',
  },
  HEARTBEAT_MAT_LIEN_LAC_PHUT: {
    tieuDe: 'Thời gian mất tín hiệu thiết bị (phút)',
    moTa: 'Số phút không nhận tín hiệu trước khi đánh dấu thiết bị ngoại tuyến.',
  },
  NANG_CAP_RAM_TOI_THIEU_GB: {
    tieuDe: 'Ngưỡng RAM tối thiểu (GB)',
    moTa: 'Máy tính có dung lượng RAM thấp hơn mức này sẽ được đề xuất nâng cấp.',
  },
  NANG_CAP_TUOI_DOI_NAM: {
    tieuDe: 'Ngưỡng tuổi thiết bị cần thay thế (năm)',
    moTa: 'Số năm sử dụng trước khi đề xuất nâng cấp hoặc thay thế thiết bị.',
  },
  [KHOA_CAU_HINH_PHAN_QUYEN.CHE_DO_HIEN_THI_KHONG_CO_QUYEN]: {
    tieuDe: 'Hiển thị chức năng chưa được cấp quyền',
    moTa: 'Chọn ẩn hoàn toàn hoặc hiện kèm biểu tượng ổ khóa để người dùng biết và gửi yêu cầu cấp quyền.',
  },
  ZABBIX_ENABLED: {
    tieuDe: 'Kết nối giám sát Zabbix',
    moTa: 'Bật hoặc tạm dừng đồng bộ dữ liệu giám sát từ máy chủ Zabbix (nên thiết lập trực tiếp tại trang Giám sát).',
  },
  ZABBIX_URL: {
    tieuDe: 'Địa chỉ máy chủ Zabbix',
    moTa: 'Đường dẫn máy chủ Zabbix dùng để lấy dữ liệu giám sát (nên thiết lập trực tiếp tại trang Giám sát).',
  },
  ZABBIX_DASHBOARD_ID: {
    tieuDe: 'Mã bảng giám sát Zabbix mặc định',
    moTa: 'Mã bảng điều khiển hiển thị mặc định tại trang Giám sát.',
  },
  ZABBIX_AUTH_MODE: {
    tieuDe: 'Phương thức xác thực Zabbix',
    moTa: 'Cách thức xác thực khi kết nối tới máy chủ Zabbix (mã truy cập hoặc tài khoản chỉ đọc).',
  },
  ZABBIX_USERNAME: {
    tieuDe: 'Tài khoản chỉ đọc Zabbix',
    moTa: 'Tên đăng nhập tài khoản chỉ đọc dùng khi kết nối Zabbix bằng tài khoản và mật khẩu.',
  },
  [KHOA_CAU_HINH_DICH_VU_CNTT.REMINDER_ENABLED]: {
    tieuDe: 'Tự động gửi Gmail nhắc gia hạn dịch vụ CNTT',
    moTa: 'Bật hoặc tắt lịch quét và gửi email nhắc gia hạn tự động hằng ngày cho chữ ký số, tên miền, SSL và hợp đồng.',
  },
  [KHOA_CAU_HINH_DICH_VU_CNTT.REMINDER_TIME_HHMM]: {
    tieuDe: 'Giờ quét nhắc gia hạn hằng ngày (HH:mm)',
    moTa: 'Khung giờ hệ thống tự động quét thời hạn dịch vụ CNTT theo múi giờ Việt Nam (định dạng 24 giờ, ví dụ 08:00).',
  },
  [KHOA_CAU_HINH_DICH_VU_CNTT.REMINDER_DEFAULT_EMAILS]: {
    tieuDe: 'Danh sách email mặc định nhận nhắc hạn',
    moTa: 'Các hộp thư nhận cảnh báo mặc định khi dịch vụ sắp hết hạn. Chỉnh sửa trực quan tại trang Dịch vụ.',
  },
  [KHOA_CAU_HINH_DICH_VU_CNTT.REMINDER_MILESTONES_JSON]: {
    tieuDe: 'Các mốc ngày cảnh báo thời hạn dịch vụ CNTT',
    moTa: 'Danh sách mốc số ngày cảnh báo trước hạn (30, 15, 7, 3 ngày...). Chỉnh sửa trực quan tại trang Dịch vụ.',
  },
  [KHOA_CAU_HINH_DICH_VU_CNTT.SMTP_HOST]: {
    tieuDe: 'Máy chủ SMTP gửi nhắc hạn',
    moTa: 'Địa chỉ máy chủ SMTP dùng để gửi thư nhắc gia hạn dịch vụ CNTT (ví dụ smtp.gmail.com).',
  },
  [KHOA_CAU_HINH_DICH_VU_CNTT.SMTP_PORT]: {
    tieuDe: 'Cổng máy chủ SMTP',
    moTa: 'Cổng kết nối SMTP (thường là 465 cho TLS trực tiếp hoặc 587 cho STARTTLS).',
  },
  [KHOA_CAU_HINH_DICH_VU_CNTT.SMTP_SECURE]: {
    tieuDe: 'Kết nối TLS trực tiếp cho SMTP',
    moTa: 'Bật khi dùng cổng SMTPS 465; tắt khi dùng STARTTLS trên cổng 587.',
  },
  [KHOA_CAU_HINH_DICH_VU_CNTT.SMTP_USER]: {
    tieuDe: 'Tài khoản Gmail gửi nhắc hạn',
    moTa: 'Địa chỉ hộp thư dùng để gửi email cảnh báo gia hạn dịch vụ CNTT.',
  },
  [KHOA_CAU_HINH_DICH_VU_CNTT.SMTP_FROM_NAME]: {
    tieuDe: 'Tên hiển thị người gửi email nhắc hạn',
    moTa: 'Tên đơn vị hiển thị ở mục Người gửi trong email cảnh báo thời hạn dịch vụ CNTT.',
  },
};

function layThongTinHienThi(item: CauHinhHeThongItem) {
  return (
    THONG_TIN_HIEN_THI_CAU_HINH[item.khoaCauHinh] ?? {
      tieuDe: item.moTa ?? item.khoaCauHinh,
      moTa: '',
    }
  );
}

const ICON_THEO_KHOA_CAU_HINH: Record<string, ComponentType<MacIconProps>> = {
  [KHOA_CAU_HINH_PHAN_QUYEN.BUOC_DOI_MAT_KHAU_LAN_DAU]: ShieldCheck,
  [KHOA_CAU_HINH_PHAN_QUYEN.MAT_KHAU_MAC_DINH_TAI_KHOAN]: KeyRound,
  [KHOA_CAU_HINH_PHAN_QUYEN.CHE_DO_HIEN_THI_KHONG_CO_QUYEN]: Eye,
  KHOA_TAI_KHOAN_SO_LAN_SAI: Lock,
  CANH_BAO_BAO_HANH_NGAY: Bell,
  HEARTBEAT_MAT_LIEN_LAC_PHUT: Network,
  NANG_CAP_RAM_TOI_THIEU_GB: Cpu,
  NANG_CAP_TUOI_DOI_NAM: History,
  [KHOA_CAU_HINH_DICH_VU_CNTT.REMINDER_TIME_HHMM]: Clock,
  [KHOA_CAU_HINH_DICH_VU_CNTT.SMTP_SECURE]: ShieldCheck,
};

const ICON_THEO_NHOM_CAU_HINH: Record<string, ComponentType<MacIconProps>> = {
  BAO_MAT: Lock,
  PHAN_QUYEN: KeyRound,
  CANH_BAO: Bell,
  KY_THUAT: Cpu,
  GIAM_SAT: Network,
  DICH_VU_CNTT: Bell,
};

function layIconCauHinh(item: CauHinhHeThongItem): ComponentType<MacIconProps> {
  return (
    ICON_THEO_KHOA_CAU_HINH[item.khoaCauHinh] ??
    ICON_THEO_NHOM_CAU_HINH[item.nhom] ??
    Settings2
  );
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
    return `Đổi từ "${giaTriCuHien}" sang "${giaTriMoiHien}". Áp dụng khi bật tính năng giám sát.`;
  }
  return `Đổi từ "${giaTriCuHien}" sang "${giaTriMoiHien}". Áp dụng ngay trên toàn hệ thống.`;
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

function CauHinhHeThongNoiDung() {
  const queryClient = useQueryClient();
  const [nhapGiaTri, setNhapGiaTri] = useState<Record<string, string>>({});
  const [loiCauHinh, setLoiCauHinh] = useState<Record<string, string>>({});
  const [hienMatKhauMacDinh, setHienMatKhauMacDinh] = useState(false);
  const inputRefs = useRef<Record<string, HTMLInputElement | null>>({});
  const [cauHinhCanLuu, setCauHinhCanLuu] = useState<{
    item: CauHinhHeThongItem;
    giaTriMoi: string;
  } | null>(null);

  const query = useQuery<CauHinhHeThongItem[]>({
    queryKey: ['cau-hinh', 'list'],
    queryFn: () => goiApi<CauHinhHeThongItem[]>('/cau-hinh'),
  });

  const luuMutation = useMutation({
    mutationFn: ({ khoa, giaTri }: { khoa: string; giaTri: string; tieuDe: string }) =>
      goiApi(`/cau-hinh/${encodeURIComponent(khoa)}`, {
        method: 'PATCH',
        body: JSON.stringify({ giaTri }),
      }),
    onSuccess: (_, vars) => {
      toast.success(`Đã lưu cấu hình "${vars.tieuDe}".`);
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
      toast.error(err instanceof Error ? err.message : 'Không thể lưu cấu hình. Vui lòng thử lại.');
    },
  });

  const danhSach = query.data ?? [];

  return (
    <div className="mx-auto max-w-4xl space-y-4">
      <PageHeader title={TEN_TRANG.CAU_HINH} />

      {query.isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className="mac-card flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-1.5">
                <Skeleton className="h-4 w-44" />
                <Skeleton className="h-3.5 w-64 max-w-full" />
              </div>
              <Skeleton className="h-11 w-full rounded-[var(--radius-field)] sm:w-44 md:h-9" />
            </div>
          ))}
        </div>
      ) : query.isError ? (
        <ErrorState
          tieuDe="Chưa tải được cấu hình hệ thống"
          thongDiep={
            query.error instanceof Error
              ? query.error.message
              : 'Hệ thống tạm thời chưa phản hồi.\nNhấn "Thử lại" để tải lại dữ liệu.'
          }
          onThuLai={() => void query.refetch()}
        />
      ) : danhSach.length === 0 ? (
        <EmptyState
          bieuTuong={Settings2}
          tieuDe="Chưa có cấu hình hệ thống"
          moTa={'Các tham số vận hành chưa được khởi tạo.\nKiểm tra dữ liệu khởi tạo hệ thống rồi tải lại trang.'}
        />
      ) : (
        <div className="space-y-3">
          {danhSach.map((item, idx) => {
            const val = nhapGiaTri[item.khoaCauHinh] ?? item.giaTri;
            const daThayDoi = val.trim() !== item.giaTri.trim();
            const laMatKhau =
              item.khoaCauHinh === KHOA_CAU_HINH_PHAN_QUYEN.MAT_KHAU_MAC_DINH_TAI_KHOAN;
            const laCongTacBatTat = CAU_HINH_CONG_TAC_BAT_TAT.has(item.khoaCauHinh);
            const laJsonChuyenBiet = CAU_HINH_JSON_CHUYEN_BIET.has(item.khoaCauHinh);
            const laONhapRong = CAU_HINH_O_NHAP_RONG.has(item.khoaCauHinh);
            const laCheDoHienThi =
              item.khoaCauHinh === KHOA_CAU_HINH_PHAN_QUYEN.CHE_DO_HIEN_THI_KHONG_CO_QUYEN;
            const laXacThucZabbix = item.khoaCauHinh === 'ZABBIX_AUTH_MODE';
            const cauHinhSo = CAU_HINH_SO_NGUYEN_DUONG[item.khoaCauHinh];
            const laSoNguyenDuong = Boolean(cauHinhSo);
            const laDangPhatTrien = CAU_HINH_DANG_PHAT_TRIEN.has(item.khoaCauHinh);
            const SettingIcon = layIconCauHinh(item);
            const thongTin = layThongTinHienThi(item);
            const loiTruong = loiCauHinh[item.khoaCauHinh];
            const loiId = `cau-hinh-loi-${item.khoaCauHinh}`;

            function xoaLoiNeuCo() {
              if (!loiTruong) return;
              setLoiCauHinh((prev) => {
                const next = { ...prev };
                delete next[item.khoaCauHinh];
                return next;
              });
            }

            function kiemTraKhiRoi() {
              if (!daThayDoi) {
                xoaLoiNeuCo();
                return;
              }
              const loi = kiemTraGiaTriCauHinh(item.khoaCauHinh, val);
              setLoiCauHinh((prev) => {
                if (!loi) {
                  const next = { ...prev };
                  delete next[item.khoaCauHinh];
                  return next;
                }
                return { ...prev, [item.khoaCauHinh]: loi };
              });
            }

            function xuLyBamLuu() {
              const loi = kiemTraGiaTriCauHinh(item.khoaCauHinh, val);
              if (loi) {
                setLoiCauHinh((prev) => ({ ...prev, [item.khoaCauHinh]: loi }));
                inputRefs.current[item.khoaCauHinh]?.focus();
                return;
              }
              xoaLoiNeuCo();
              setCauHinhCanLuu({ item, giaTriMoi: val.trim() });
            }

            return (
              <div
                key={item.id}
                style={{ '--stagger-i': idx } as CSSProperties}
                className="mac-card mac-stagger-item relative overflow-hidden flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center"
              >
                <IconChimNen
                  tone={laDangPhatTrien ? 'amber' : 'emerald'}
                  className="-bottom-5 -right-2 opacity-[0.07] dark:opacity-[0.09]"
                >
                  <SettingIcon className="h-24 w-24" strokeWidth={1.15} />
                </IconChimNen>
                <div className="relative z-10 min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-medium text-[var(--text-primary)] [overflow-wrap:anywhere]">
                      {thongTin.tieuDe}
                    </p>
                    {laDangPhatTrien ? (
                      <span
                        title="Tính năng giám sát tín hiệu thiết bị đang phát triển; giá trị đã lưu sẽ tự động áp dụng khi tính năng ra mắt."
                        className="shrink-0 whitespace-nowrap rounded-full bg-[var(--warning-soft)] px-2 py-0.5 text-[length:var(--text-caption)] font-medium text-[var(--warning)]"
                      >
                        Đang phát triển
                      </span>
                    ) : null}
                  </div>
                  {thongTin.moTa ? (
                    <p className="text-[length:var(--text-caption)] leading-relaxed text-[var(--text-primary)] [overflow-wrap:anywhere]">
                      {thongTin.moTa}
                    </p>
                  ) : null}
                </div>

                <div className="relative z-10 flex w-full shrink-0 flex-col items-stretch gap-1 sm:w-auto sm:items-end">
                  <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto sm:flex-nowrap">
                    {laJsonChuyenBiet ? (
                      <>
                        <span className="inline-flex h-9 items-center rounded-[var(--radius-field)] bg-[var(--bg-subtle)] px-3 text-[length:var(--text-caption)] font-medium text-[var(--text-primary)]">
                          {tomTatCauHinhJsonChuyenBiet(item.khoaCauHinh, item.giaTri)}
                        </span>
                        <Button asChild size="sm" variant="outline">
                          <Link href="/dich-vu-cntt">
                            <ExternalLink className="h-3.5 w-3.5" /> Mở Dịch vụ
                          </Link>
                        </Button>
                      </>
                    ) : laMatKhau ? (
                      <div className="relative w-full sm:w-52">
                        <Input
                          ref={(el) => {
                            inputRefs.current[item.khoaCauHinh] = el;
                          }}
                          aria-label={thongTin.tieuDe}
                          aria-invalid={Boolean(loiTruong) || undefined}
                          aria-describedby={loiTruong ? loiId : undefined}
                          type={hienMatKhauMacDinh ? 'text' : 'password'}
                          maxLength={64}
                          className="pr-11 font-mono placeholder:font-sans"
                          value={val}
                          onChange={(e) => {
                            xoaLoiNeuCo();
                            setNhapGiaTri((prev) => ({ ...prev, [item.khoaCauHinh]: e.target.value }));
                          }}
                          onBlur={kiemTraKhiRoi}
                          placeholder="Tối thiểu 6 ký tự"
                        />
                        <button
                          type="button"
                          onClick={() => setHienMatKhauMacDinh((v) => !v)}
                          aria-label={hienMatKhauMacDinh ? 'Ẩn mật khẩu mặc định' : 'Hiện mật khẩu mặc định'}
                          className="absolute right-0.5 top-1/2 -translate-y-1/2 inline-flex h-11 w-11 sm:h-8 sm:w-8 items-center justify-center rounded-[var(--radius-4)] text-[var(--text-primary)] transition-[background-color,color,scale] duration-[var(--duration-fast)] ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)] active:scale-[0.94] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] cursor-pointer"
                        >
                          {hienMatKhauMacDinh ? (
                            <EyeOff className="h-4 w-4" />
                          ) : (
                            <Eye className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                    ) : laCongTacBatTat ? (
                      <MacSelect
                        ariaLabel={thongTin.tieuDe}
                        value={val === 'false' ? 'false' : 'true'}
                        onChange={(next) =>
                          setNhapGiaTri((prev) => ({ ...prev, [item.khoaCauHinh]: next }))
                        }
                        searchable={false}
                        className="w-full sm:w-36"
                        options={[
                          { value: 'true', label: 'Bật' },
                          { value: 'false', label: 'Tắt' },
                        ]}
                      />
                    ) : laXacThucZabbix ? (
                      <MacSelect
                        ariaLabel={thongTin.tieuDe}
                        value={val === 'USER_PASSWORD' ? 'USER_PASSWORD' : 'API_TOKEN'}
                        onChange={(next) =>
                          setNhapGiaTri((prev) => ({ ...prev, [item.khoaCauHinh]: next }))
                        }
                        searchable={false}
                        className="w-full sm:w-52"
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
                        onChange={(next) =>
                          setNhapGiaTri((prev) => ({ ...prev, [item.khoaCauHinh]: next }))
                        }
                        searchable={false}
                        className="w-full sm:w-44"
                        options={[
                          {
                            value: CHE_DO_HIEN_THI_KHONG_CO_QUYEN.AN,
                            label: 'Ẩn',
                          },
                          {
                            value: CHE_DO_HIEN_THI_KHONG_CO_QUYEN.HIEN_KHOA,
                            label: 'Hiện (có khóa)',
                          },
                        ]}
                      />
                    ) : (
                      <Input
                        ref={(el) => {
                          inputRefs.current[item.khoaCauHinh] = el;
                        }}
                        aria-label={thongTin.tieuDe}
                        aria-invalid={Boolean(loiTruong) || undefined}
                        aria-describedby={loiTruong ? loiId : undefined}
                        kieuNhap={laSoNguyenDuong ? 'so-nguyen-duong' : undefined}
                        maxLength={cauHinhSo?.maxLength}
                        placeholder={
                          cauHinhSo
                            ? `${dinhDangSo(cauHinhSo.min)}–${dinhDangSo(cauHinhSo.max)}`
                            : item.khoaCauHinh === KHOA_CAU_HINH_DICH_VU_CNTT.REMINDER_TIME_HHMM
                              ? '08:00'
                              : undefined
                        }
                        className={`w-full ${laONhapRong ? 'sm:w-64' : 'sm:w-36'} font-mono placeholder:font-sans`}
                        value={val}
                        onChange={(e) => {
                          xoaLoiNeuCo();
                          setNhapGiaTri((prev) => ({ ...prev, [item.khoaCauHinh]: e.target.value }));
                        }}
                        onBlur={kiemTraKhiRoi}
                      />
                    )}

                    {!laJsonChuyenBiet && (
                      <Button
                        type="button"
                        variant={daThayDoi ? 'primary' : 'outline'}
                        disabled={!daThayDoi}
                        dangTai={
                          luuMutation.isPending &&
                          cauHinhCanLuu?.item.khoaCauHinh === item.khoaCauHinh
                        }
                        onClick={xuLyBamLuu}
                      >
                        <Save className="h-[var(--icon-md)] w-[var(--icon-md)]" /> Lưu cấu hình
                      </Button>
                    )}
                  </div>
                  <InlineFieldError id={loiId} loi={loiTruong} />
                </div>
              </div>
            );
          })}
        </div>
      )}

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
    </div>
  );
}

export default function CauHinhHeThongPage() {
  return (
    <BaoVeTrang quyenYeuCau={MA_QUYEN.CAU_HINH_QUAN_LY} tenChucNang="Quản lý cấu hình hệ thống">
      <CauHinhHeThongNoiDung />
    </BaoVeTrang>
  );
}

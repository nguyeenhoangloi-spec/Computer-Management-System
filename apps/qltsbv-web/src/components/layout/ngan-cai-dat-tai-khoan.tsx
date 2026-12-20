'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { CHE_DO_QUYEN_RIENG, type NguoiDungHienTai } from '@qltsbv/types';
import {
  capNhatHoSoCaNhanSchema,
  doiMatKhauSchema,
  xacNhanMfaSchema,
} from '@qltsbv/validation';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTheme } from 'next-themes';
import { useRouter } from 'next/navigation';
import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ComponentType,
  type ReactNode,
} from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import {
  AppWindow,
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Boxes,
  CameraPlus,
  Check,
  ChevronRight,
  CircleMinus,
  Eye,
  EyeOff,
  FileSpreadsheet,
  Hospital,
  ItHardware,
  Keyboard,
  KeyRound,
  LayoutDashboard,
  Lock,
  LogOut,
  Monitor,
  MonitorSmartphone,
  Moon,
  MoreVertical,
  PanelRight,
  Pencil,
  Phone,
  QrCode,
  ShieldCheck,
  SlidersHorizontal,
  UserCheck,
  Wrench,
  X,
  type MacIconProps,
} from '@/components/icons/qltsbv-icons';
import { ConfirmDestructiveDialog } from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { RefreshSpinIcon } from '@/components/ui/refresh-spin-icon';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Skeleton } from '@/components/ui/empty-error-state';
import { Input } from '@/components/ui/input';
import { Kbd } from '@/components/ui/kbd';
import { MacSwitchVisual } from '@/components/ui/switch';
import { KhoiThietLapMfaQr, taoAnhQrMfa } from './khoi-thiet-lap-mfa-qr';
import { TheTuDongDangXuatPhienCu } from './the-tu-dong-dang-xuat-phien-cu';
import { NGUOI_DUNG_QUERY_KEY, useNguoiDungHienTai } from '@/hooks/use-nguoi-dung-hien-tai';
import { goiApi } from '@/lib/api-client';
import { dinhDangNgayGio, dinhDangSo } from '@/lib/format';
import {
  DUONG_DAN_ICON_THIET_BI_PHIEN,
  dinhDangThoiGianPhien,
  phanTichThietBiPhien,
  type LoaiIconThietBiPhien,
} from '@/lib/thiet-bi-phien';
import { moTaPhamVi } from '@/lib/phan-quyen';
import { chuanHoaTenVaiTro, layThongTinQuyenHienThi } from '@/lib/thuat-ngu';
import { cn } from '@/lib/utils';
import {
  NHAN_MUC_HIEU_UNG,
  useGiaoDienStore,
  type MucHieuUngGiaoDien,
} from '@/stores/giao-dien.store';

export type ManCaiDatSidebar =
  | 'goc'
  | 'thong-tin'
  | 'chinh-sua'
  | 'quyen'
  | 'mat-khau'
  | 'mfa'
  | 'phien'
  | 'giao-dien';

interface PhienDangNhapItem {
  id: string;
  userAgent: string | null;
  diaChiIp: string | null;
  ghiNho: boolean;
  ngayTao: string;
  lanDungCuoi: string;
  hetHanLuc: string;
  laPhienHienTai: boolean;
}

const TIEU_DE_MAN: Record<ManCaiDatSidebar, string> = {
  goc: 'Cài đặt',
  'thong-tin': 'Thông tin',
  'chinh-sua': 'Chỉnh sửa hồ sơ',
  quyen: 'Quyền của tôi',
  'mat-khau': 'Đổi mật khẩu',
  mfa: 'Xác thực 2 lớp',
  phien: 'Phiên đăng nhập',
  'giao-dien': 'Giao diện',
};

const THU_TU_NHOM_QUYEN = [
  'tong_quan',
  'dich_vu_cntt',
  'tai_san',
  'may_tinh',
  'thiet_bi_cntt',
  'khoa_phong',
  'van_hanh',
  'kiem_ke',
  'bao_cao',
  'quan_tri',
];

const ICON_NHOM_QUYEN: Record<string, ComponentType<MacIconProps>> = {
  tong_quan: LayoutDashboard,
  dich_vu_cntt: AppWindow,
  tai_san: Boxes,
  may_tinh: Monitor,
  thiet_bi_cntt: ItHardware,
  khoa_phong: Hospital,
  van_hanh: Wrench,
  kiem_ke: QrCode,
  bao_cao: FileSpreadsheet,
  quan_tri: ShieldCheck,
};

const CAC_MUC_HIEU_UNG: readonly MucHieuUngGiaoDien[] = [0, 1, 2];

function layChuCaiDau(hoTen: string): string {
  const daCat = hoTen.trim();
  if (!daCat) return '?';
  const chuCai = daCat.match(/[\p{L}\p{N}]/u)?.[0];
  if (chuCai) return chuCai.toLocaleUpperCase('vi-VN');
  return Array.from(daCat)[0]?.toLocaleUpperCase('vi-VN') ?? '?';
}

export function AvatarNguoiDung({
  hoTen,
  anhDaiDien,
  className,
}: {
  hoTen: string;
  anhDaiDien?: string | null;
  className?: string;
}) {
  if (anhDaiDien) {
    return (
      <span
        aria-hidden="true"
        className={cn(
          'relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-[var(--bg-subtle)] select-none',
          className,
        )}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={anhDaiDien} alt="" className="h-full w-full object-cover" />
      </span>
    );
  }
  return (
    <span
      aria-hidden="true"
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-full bg-[var(--primary-solid)] font-semibold leading-none tracking-tight text-[var(--text-on-primary)] select-none',
        className,
      )}
    >
      {layChuCaiDau(hoTen)}
    </span>
  );
}

const DINH_DANG_ANH_HO_TRO = new Set(['image/png', 'image/jpeg', 'image/webp']);
const KICH_THUOC_TEP_TOI_DA_BYTE = 10 * 1024 * 1024;
const GIOI_HAN_DATA_URL_KY_TU = 85_000;

async function chuanHoaAnhDaiDien(file: File): Promise<string> {
  if (!DINH_DANG_ANH_HO_TRO.has(file.type)) {
    throw new Error('Vui lòng chọn ảnh định dạng PNG, JPG hoặc WebP.');
  }
  if (file.size > KICH_THUOC_TEP_TOI_DA_BYTE) {
    throw new Error('Tệp ảnh vượt quá 10 MB. Vui lòng chọn ảnh nhẹ hơn.');
  }
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Không thể đọc tệp ảnh này. Vui lòng chọn ảnh khác.'));
      el.src = objectUrl;
    });

    const minEdge = Math.min(img.naturalWidth, img.naturalHeight);
    if (minEdge <= 0) {
      throw new Error('Kích thước ảnh không hợp lệ.');
    }
    const sx = (img.naturalWidth - minEdge) / 2;
    const sy = (img.naturalHeight - minEdge) / 2;

    const veVaNen = (canh: number, chatLuong: number): string => {
      const canvas = document.createElement('canvas');
      canvas.width = canh;
      canvas.height = canh;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Trình duyệt không hỗ trợ xử lý ảnh.');
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, sx, sy, minEdge, minEdge, 0, 0, canh, canh);

      const webp = canvas.toDataURL('image/webp', chatLuong);
      if (webp.startsWith('data:image/webp;base64,')) {
        return webp;
      }
      return canvas.toDataURL('image/jpeg', chatLuong);
    };

    const cacBuoc: Array<[number, number]> = [
      [256, 0.86],
      [224, 0.8],
      [192, 0.74],
      [160, 0.68],
    ];
    for (const [canh, q] of cacBuoc) {
      const out = veVaNen(canh, q);
      if (out.length <= GIOI_HAN_DATA_URL_KY_TU) {
        return out;
      }
    }
    throw new Error('Ảnh quá phức tạp để nén gọn. Vui lòng chọn ảnh đơn giản hơn.');
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

/**
 * Nhóm danh sách "ngăn ngăn" (Inset Segmented List):
 * - Từng hàng là 1 ngăn nền nổi (--bg-settings-cell) tách nhau đúng 2px để lộ nền vỏ sidebar (--bg-shell).
 * - Hai đầu nhóm bo lớn 16px, các cạnh tiếp giáp bên trong bo nhẹ 4px — hoàn toàn không dùng viền kẻ cứng.
 */
function NhomNganCaiDat({
  tieuDe,
  children,
  className,
}: {
  tieuDe?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section aria-label={tieuDe} className={cn('space-y-1.5', className)}>
      {tieuDe ? (
        <p className="px-3 text-[12.5px] font-semibold leading-snug text-[var(--primary)]">
          {tieuDe}
        </p>
      ) : null}
      <div className="flex flex-col gap-[2px] [&>*]:rounded-[4px] [&>*:first-child]:rounded-t-[16px] [&>*:last-child]:rounded-b-[16px]">
        {children}
      </div>
    </section>
  );
}

function MucNganBam({
  icon: Icon,
  nhan,
  phuDe,
  daDongPhuDe = false,
  hauTo,
  role,
  ariaChecked,
  ariaLabel,
  onClick,
}: {
  icon?: ComponentType<MacIconProps>;
  nhan: string;
  phuDe?: ReactNode;
  daDongPhuDe?: boolean;
  hauTo?: ReactNode;
  role?: 'switch' | 'radio';
  ariaChecked?: boolean;
  ariaLabel?: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      data-ripple="true"
      role={role}
      aria-checked={ariaChecked}
      aria-label={ariaLabel}
      onClick={onClick}
      className="mac-btn-glass-press flex min-h-[48px] w-full items-center gap-3 bg-[var(--bg-settings-cell)] px-3.5 py-3 text-left text-[var(--text-primary)] transition-[background-color,transform] duration-[var(--duration-fast)] ease-[var(--ease-apple)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-settings-cell-hover)] focus-visible:outline-none focus-visible:shadow-[var(--shadow-focus-inset)] cursor-pointer"
    >
      {Icon ? (
        <Icon className="h-[18px] w-[18px] shrink-0 text-[var(--text-primary)]" aria-hidden="true" />
      ) : null}
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[14px] font-medium leading-snug">{nhan}</span>
        {phuDe ? (
          <span
            className={cn(
              'mt-0.5 block text-[12.5px] font-normal leading-snug text-[var(--text-primary)] opacity-65',
              daDongPhuDe ? 'line-clamp-2 text-pretty' : 'truncate',
            )}
          >
            {phuDe}
          </span>
        ) : null}
      </span>
      {hauTo}
    </button>
  );
}

function NganThongTinTinh({
  nhan,
  giaTri,
  mono = false,
}: {
  nhan: string;
  giaTri: ReactNode;
  mono?: boolean;
}) {
  return (
    <div className="bg-[var(--bg-settings-cell)] px-3.5 py-3">
      <p className="text-xs font-medium leading-snug text-[var(--text-primary)] opacity-60">
        {nhan}
      </p>
      <div
        className={cn(
          'mt-0.5 text-[14px] font-medium leading-snug text-[var(--text-primary)] [overflow-wrap:anywhere]',
          mono && 'font-mono text-[13.5px]',
        )}
      >
        {giaTri}
      </div>
    </div>
  );
}

const hoSoFormSchema = capNhatHoSoCaNhanSchema.pick({
  hoTen: true,
  chucDanh: true,
  soDienThoai: true,
});
type HoSoFormValues = z.infer<typeof hoSoFormSchema>;

function ManChinhSuaHoSo({
  nguoiDung,
  idPrefix,
  onThanhCong,
}: {
  nguoiDung: NguoiDungHienTai;
  idPrefix: string;
  onThanhCong: () => void;
}) {
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [anhXemTruoc, setAnhXemTruoc] = useState<string | null>(nguoiDung.anhDaiDien ?? null);
  const [anhDaDoi, setAnhDaDoi] = useState(false);
  const [dangXuLyAnh, setDangXuLyAnh] = useState(false);
  const [loiAnh, setLoiAnh] = useState<string | null>(null);
  const [dangLuu, setDangLuu] = useState(false);
  const dangLuuRef = useRef(false);

  const form = useForm<HoSoFormValues>({
    resolver: zodResolver(hoSoFormSchema),
    mode: 'onBlur',
    reValidateMode: 'onBlur',
    defaultValues: {
      hoTen: nguoiDung.hoTen,
      chucDanh: nguoiDung.chucDanh ?? '',
      soDienThoai: nguoiDung.soDienThoai ?? '',
    },
  });

  const hoTenField = form.register('hoTen');
  const chucDanhField = form.register('chucDanh');
  const sdtField = form.register('soDienThoai');

  const hoTenId = `${idPrefix}-ho-ten`;
  const chucDanhId = `${idPrefix}-chuc-danh`;
  const sdtId = `${idPrefix}-sdt`;

  async function xuLyChonAnh(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setLoiAnh(null);
    setDangXuLyAnh(true);
    try {
      const dataUrl = await chuanHoaAnhDaiDien(file);
      setAnhXemTruoc(dataUrl);
      setAnhDaDoi(true);
    } catch (err) {
      setLoiAnh(
        err instanceof Error ? err.message : 'Không thể xử lý ảnh đã chọn. Vui lòng thử lại.',
      );
    } finally {
      setDangXuLyAnh(false);
    }
  }

  async function luuHoSo(vals: HoSoFormValues) {
    if (dangLuuRef.current) return;
    const hoTenMoi = vals.hoTen.trim();
    const chucDanhMoi = vals.chucDanh?.trim() || null;
    const sdtMoi = vals.soDienThoai?.trim() || null;
    const coThayDoiTruong =
      hoTenMoi !== nguoiDung.hoTen ||
      chucDanhMoi !== (nguoiDung.chucDanh ?? null) ||
      sdtMoi !== (nguoiDung.soDienThoai ?? null);

    if (!coThayDoiTruong && !anhDaDoi) {
      toast.info('Chưa có thay đổi nào để lưu.');
      return;
    }

    dangLuuRef.current = true;
    setDangLuu(true);
    try {
      await goiApi<NguoiDungHienTai>('/xac-thuc/toi', {
        method: 'PATCH',
        body: JSON.stringify({
          hoTen: hoTenMoi,
          chucDanh: chucDanhMoi,
          soDienThoai: sdtMoi,
          ...(anhDaDoi ? { anhDaiDien: anhXemTruoc } : {}),
        }),
      });
      await queryClient.invalidateQueries({ queryKey: NGUOI_DUNG_QUERY_KEY });
      await queryClient.refetchQueries({ queryKey: NGUOI_DUNG_QUERY_KEY });
      toast.success('Đã cập nhật hồ sơ cá nhân.');
      onThanhCong();
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : 'Không thể lưu thay đổi hồ sơ. Vui lòng kiểm tra lại và thử lại.',
      );
    } finally {
      dangLuuRef.current = false;
      setDangLuu(false);
    }
  }

  return (
    <form
      noValidate
      onSubmit={(e) => {
        void form.handleSubmit(
          (vals) => void luuHoSo(vals),
          (errs) => {
            if (errs.hoTen) form.setFocus('hoTen');
            else if (errs.chucDanh) form.setFocus('chucDanh');
            else if (errs.soDienThoai) form.setFocus('soDienThoai');
          },
        )(e);
      }}
      className="space-y-4"
    >
      {/* Avatar tròn lớn có lớp phủ máy ảnh — bấm để chọn ảnh vuông */}
      <div className="flex flex-col items-center px-3 pb-1 pt-2 text-center">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          onChange={(e) => void xuLyChonAnh(e)}
          className="sr-only"
          aria-label="Chọn tệp ảnh đại diện"
        />
        <button
          type="button"
          disabled={dangXuLyAnh || dangLuu}
          onClick={(e) => {
            if (e.detail > 0) e.currentTarget.blur();
            fileInputRef.current?.click();
          }}
          aria-label={anhXemTruoc ? 'Thay đổi ảnh đại diện' : 'Thêm ảnh đại diện'}
          title="Chọn ảnh đại diện (PNG, JPG, WebP)"
          className={cn(
            'mac-avatar-editable relative flex items-center justify-center overflow-hidden rounded-full text-[var(--text-on-primary)] shadow-[var(--shadow-subtle)] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--primary)] disabled:opacity-65 cursor-pointer',
            !anhXemTruoc && 'bg-[var(--primary-solid)]',
          )}
        >
          {anhXemTruoc ? (
            <>
              <AvatarNguoiDung
                hoTen={nguoiDung.hoTen}
                anhDaiDien={anhXemTruoc}
                className="h-full w-full text-[42px]"
              />
              <span
                aria-hidden="true"
                className="mac-avatar-editable-scrim absolute inset-0 flex items-center justify-center text-[var(--text-on-primary)]"
              >
                <CameraPlus className="mac-avatar-editable-icon" />
              </span>
            </>
          ) : (
            <CameraPlus
              className="mac-avatar-editable-icon"
              aria-hidden="true"
            />
          )}
        </button>

        {anhXemTruoc ? (
          <Button
            type="button"
            variant="destructive-ghost"
            size="sm"
            disabled={dangXuLyAnh || dangLuu}
            onClick={() => {
              setAnhXemTruoc(null);
              setAnhDaDoi(true);
              setLoiAnh(null);
            }}
            className="mt-2 h-8 min-h-[36px] px-3 text-xs font-medium"
          >
            Gỡ ảnh đại diện
          </Button>
        ) : null}
        {loiAnh ? (
          <p role="alert" className="mt-1.5 text-xs text-[var(--error)]">
            {loiAnh}
          </p>
        ) : null}
      </div>

      <NhomNganCaiDat tieuDe="Thông tin cá nhân">
        <div className="space-y-1.5 bg-[var(--bg-settings-cell)] p-3.5">
          <label
            htmlFor={hoTenId}
            className="block text-[13px] font-medium text-[var(--text-primary)] opacity-85"
          >
            Họ và tên <span className="text-[var(--error)]">*</span>
          </label>
          <Input
            id={hoTenId}
            type="text"
            autoComplete="name"
            maxLength={120}
            placeholder="Nhập họ và tên"
            aria-invalid={Boolean(form.formState.errors.hoTen) || undefined}
            aria-describedby={form.formState.errors.hoTen ? `${hoTenId}-err` : undefined}
            className="text-[14px]"
            {...hoTenField}
            onChange={(e) => {
              if (form.formState.errors.hoTen) form.clearErrors('hoTen');
              void hoTenField.onChange(e);
            }}
          />
          {form.formState.errors.hoTen ? (
            <p id={`${hoTenId}-err`} role="alert" className="text-xs text-[var(--error)]">
              {form.formState.errors.hoTen.message}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5 bg-[var(--bg-settings-cell)] p-3.5">
          <label
            htmlFor={chucDanhId}
            className="block text-[13px] font-medium text-[var(--text-primary)] opacity-85"
          >
            Chức danh
          </label>
          <Input
            id={chucDanhId}
            type="text"
            autoComplete="organization-title"
            maxLength={120}
            placeholder="VD: Kỹ sư CNTT, Điều dưỡng trưởng..."
            aria-invalid={Boolean(form.formState.errors.chucDanh) || undefined}
            aria-describedby={form.formState.errors.chucDanh ? `${chucDanhId}-err` : undefined}
            className="text-[14px]"
            {...chucDanhField}
            onChange={(e) => {
              if (form.formState.errors.chucDanh) form.clearErrors('chucDanh');
              void chucDanhField.onChange(e);
            }}
          />
          {form.formState.errors.chucDanh ? (
            <p id={`${chucDanhId}-err`} role="alert" className="text-xs text-[var(--error)]">
              {form.formState.errors.chucDanh.message}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5 bg-[var(--bg-settings-cell)] p-3.5">
          <label
            htmlFor={sdtId}
            className="block text-[13px] font-medium text-[var(--text-primary)] opacity-85"
          >
            Số điện thoại
          </label>
          <Input
            id={sdtId}
            type="tel"
            autoComplete="tel"
            maxLength={32}
            placeholder="VD: 0912 345 678"
            aria-invalid={Boolean(form.formState.errors.soDienThoai) || undefined}
            aria-describedby={form.formState.errors.soDienThoai ? `${sdtId}-err` : undefined}
            className="font-mono text-[14px] placeholder:font-sans"
            {...sdtField}
            onChange={(e) => {
              if (form.formState.errors.soDienThoai) form.clearErrors('soDienThoai');
              void sdtField.onChange(e);
            }}
          />
          {form.formState.errors.soDienThoai ? (
            <p id={`${sdtId}-err`} role="alert" className="text-xs text-[var(--error)]">
              {form.formState.errors.soDienThoai.message}
            </p>
          ) : null}
        </div>
      </NhomNganCaiDat>

      <div className="space-y-1.5">
        <NhomNganCaiDat tieuDe="Định danh tài khoản">
          <NganThongTinTinh nhan="Tên đăng nhập" giaTri={`@${nguoiDung.tenDangNhap}`} mono />
          <NganThongTinTinh nhan="Email nội bộ" giaTri={nguoiDung.email} />
        </NhomNganCaiDat>
        <p className="px-3 text-xs leading-snug text-[var(--text-primary)] opacity-60 text-pretty">
          Tên đăng nhập và email nội bộ do quản trị viên hệ thống quản lý.
        </p>
      </div>

      <Button
        type="submit"
        size="lg"
        dangTai={dangLuu}
        disabled={dangXuLyAnh}
        onMouseDown={(e) => {
          // Tránh blur giữa mousedown/mouseup làm thông báo lỗi đẩy lệch nút trước khi click kịp gửi form
          e.preventDefault();
        }}
        className="w-full font-semibold"
      >
        Lưu thay đổi
      </Button>
    </form>
  );
}

function ManDoiMatKhau({
  idPrefix,
  isExiting,
}: {
  idPrefix: string;
  isExiting: boolean;
}) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [hienCu, setHienCu] = useState(false);
  const [hienMoi, setHienMoi] = useState(false);
  const [duLieuXacNhan, setDuLieuXacNhan] = useState<z.infer<typeof doiMatKhauSchema> | null>(null);
  const [dangGui, setDangGui] = useState(false);
  const dangGuiRef = useRef(false);

  const form = useForm<z.infer<typeof doiMatKhauSchema>>({
    resolver: zodResolver(doiMatKhauSchema),
    mode: 'onBlur',
    reValidateMode: 'onBlur',
    defaultValues: { matKhauHienTai: '', matKhauMoi: '' },
  });
  const mkCuField = form.register('matKhauHienTai');
  const mkMoiField = form.register('matKhauMoi');

  async function thucHienDoiMatKhau() {
    if (!duLieuXacNhan || dangGuiRef.current) return;
    dangGuiRef.current = true;
    setDangGui(true);
    let thanhCong = false;
    try {
      await goiApi('/xac-thuc/doi-mat-khau', {
        method: 'POST',
        body: JSON.stringify(duLieuXacNhan),
      });
      thanhCong = true;
      setDuLieuXacNhan(null);
      toast.success('Đổi mật khẩu thành công. Vui lòng đăng nhập lại.');
      queryClient.clear();
      router.replace('/dang-nhap');
    } catch (err) {
      setDuLieuXacNhan(null);
      toast.error(
        err instanceof Error
          ? err.message
          : 'Không thể đổi mật khẩu. Vui lòng kiểm tra lại và thử lại.',
      );
    } finally {
      if (!thanhCong) {
        dangGuiRef.current = false;
        setDangGui(false);
      }
    }
  }

  const cuId = `${idPrefix}-mk-cu`;
  const moiId = `${idPrefix}-mk-moi`;

  return (
    <>
      <form
        onSubmit={(e) => {
          void form.handleSubmit((vals) => {
            if (dangGuiRef.current) return;
            setDuLieuXacNhan(vals);
          })(e);
        }}
        className="space-y-3"
      >
        <NhomNganCaiDat tieuDe="Cập nhật mật khẩu">
          <div className="space-y-1.5 bg-[var(--bg-settings-cell)] p-3.5">
            <label
              htmlFor={cuId}
              className="block text-[13px] font-medium text-[var(--text-primary)] opacity-85"
            >
              Mật khẩu hiện tại <span className="text-[var(--error)]">*</span>
            </label>
            <div className="relative">
              <Input
                id={cuId}
                type={hienCu ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="Nhập mật khẩu hiện tại"
                aria-invalid={Boolean(form.formState.errors.matKhauHienTai) || undefined}
                aria-describedby={form.formState.errors.matKhauHienTai ? `${cuId}-err` : undefined}
                className="pr-10 text-[14px]"
                {...mkCuField}
                onChange={(e) => {
                  if (form.formState.errors.matKhauHienTai) form.clearErrors('matKhauHienTai');
                  void mkCuField.onChange(e);
                }}
                onBlur={(e) => {
                  if (!e.target.value.trim() && !form.formState.isSubmitted) return;
                  void mkCuField.onBlur(e);
                }}
              />
              <button
                type="button"
                tabIndex={-1}
                aria-label={hienCu ? 'Ẩn mật khẩu hiện tại' : 'Hiện mật khẩu hiện tại'}
                onClick={() => setHienCu((v) => !v)}
                className="absolute right-1.5 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-[var(--text-primary)] opacity-70 [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-100 cursor-pointer"
              >
                {hienCu ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {form.formState.errors.matKhauHienTai ? (
              <p id={`${cuId}-err`} role="alert" className="text-xs text-[var(--error)]">
                {form.formState.errors.matKhauHienTai.message}
              </p>
            ) : null}
          </div>

          <div className="space-y-1.5 bg-[var(--bg-settings-cell)] p-3.5">
            <label
              htmlFor={moiId}
              className="block text-[13px] font-medium text-[var(--text-primary)] opacity-85"
            >
              Mật khẩu mới <span className="text-[var(--error)]">*</span>
            </label>
            <div className="relative">
              <Input
                id={moiId}
                type={hienMoi ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="Ít nhất 12 ký tự"
                aria-invalid={Boolean(form.formState.errors.matKhauMoi) || undefined}
                aria-describedby={
                  form.formState.errors.matKhauMoi
                    ? `${moiId}-hint ${moiId}-err`
                    : `${moiId}-hint`
                }
                className="pr-10 text-[14px]"
                {...mkMoiField}
                onChange={(e) => {
                  if (form.formState.errors.matKhauMoi) form.clearErrors('matKhauMoi');
                  void mkMoiField.onChange(e);
                }}
                onBlur={(e) => {
                  if (!e.target.value.trim() && !form.formState.isSubmitted) return;
                  void mkMoiField.onBlur(e);
                }}
              />
              <button
                type="button"
                tabIndex={-1}
                aria-label={hienMoi ? 'Ẩn mật khẩu mới' : 'Hiện mật khẩu mới'}
                onClick={() => setHienMoi((v) => !v)}
                className="absolute right-1.5 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-[var(--text-primary)] opacity-70 [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-100 cursor-pointer"
              >
                {hienMoi ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            <p
              id={`${moiId}-hint`}
              className="text-xs leading-snug text-[var(--text-primary)] opacity-65 text-pretty"
            >
              Gồm chữ in hoa, chữ thường, chữ số và ký tự đặc biệt.
            </p>
            {form.formState.errors.matKhauMoi ? (
              <p id={`${moiId}-err`} role="alert" className="text-xs text-[var(--error)]">
                {form.formState.errors.matKhauMoi.message}
              </p>
            ) : null}
          </div>
        </NhomNganCaiDat>

        <Button type="submit" size="lg" dangTai={dangGui} className="w-full font-semibold">
          Đổi mật khẩu
        </Button>
      </form>

      {!isExiting ? (
        <ConfirmDestructiveDialog
          open={Boolean(duLieuXacNhan)}
          onOpenChange={(open) => !open && setDuLieuXacNhan(null)}
          tieuDe="Đổi mật khẩu tài khoản?"
          moTa="Mật khẩu mới sẽ được áp dụng ngay và phiên làm việc hiện tại sẽ tự động đăng xuất. Bạn cần đăng nhập lại bằng mật khẩu mới."
          nhanXacNhan="Đổi mật khẩu"
          bienThe="primary"
          dangXuLy={dangGui}
          onConfirm={() => void thucHienDoiMatKhau()}
        />
      ) : null}
    </>
  );
}

function ManXacThucMfa({
  nguoiDung,
  idPrefix,
  isExiting,
}: {
  nguoiDung: NguoiDungHienTai;
  idPrefix: string;
  isExiting: boolean;
}) {
  const queryClient = useQueryClient();
  const [mfaSetup, setMfaSetup] = useState<{ secretThuCong: string; qrDataUrl: string } | null>(
    null,
  );
  const [maTotpCanTat, setMaTotpCanTat] = useState<string | null>(null);
  const [dangThietLap, setDangThietLap] = useState(false);
  const [dangXacNhan, setDangXacNhan] = useState(false);
  const [dangTat, setDangTat] = useState(false);
  const dangThietLapRef = useRef(false);
  const dangXacNhanRef = useRef(false);
  const dangTatRef = useRef(false);

  const mfaForm = useForm<z.infer<typeof xacNhanMfaSchema>>({
    resolver: zodResolver(xacNhanMfaSchema),
    defaultValues: { maTotp: '' },
  });

  async function batDauThietLap() {
    if (dangThietLapRef.current) return;
    dangThietLapRef.current = true;
    setDangThietLap(true);
    try {
      const res = await goiApi<{ secretThuCong: string; otpauthUrl: string }>(
        '/xac-thuc/mfa/thiet-lap',
        { method: 'POST' },
      );
      const qrDataUrl = await taoAnhQrMfa(res.otpauthUrl);
      setMfaSetup({ secretThuCong: res.secretThuCong, qrDataUrl });
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : 'Không thể thiết lập xác thực hai lớp (MFA). Vui lòng thử lại.',
      );
    } finally {
      dangThietLapRef.current = false;
      setDangThietLap(false);
    }
  }

  async function xacNhanMfa(values: z.infer<typeof xacNhanMfaSchema>) {
    if (nguoiDung.mfaDaBat) {
      if (dangTatRef.current) return;
      setMaTotpCanTat(values.maTotp);
      return;
    }
    if (dangXacNhanRef.current) return;
    dangXacNhanRef.current = true;
    setDangXacNhan(true);
    try {
      await goiApi('/xac-thuc/mfa/xac-nhan', {
        method: 'POST',
        body: JSON.stringify(values),
      });
      toast.success('Đã bật xác thực hai lớp (MFA).');
      setMfaSetup(null);
      mfaForm.reset();
      await queryClient.invalidateQueries({ queryKey: NGUOI_DUNG_QUERY_KEY });
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : 'Mã xác thực 6 chữ số không hợp lệ hoặc đã hết hạn. Vui lòng thử lại.',
      );
    } finally {
      dangXacNhanRef.current = false;
      setDangXacNhan(false);
    }
  }

  async function thucHienTatMfa() {
    if (!maTotpCanTat || dangTatRef.current) return;
    dangTatRef.current = true;
    setDangTat(true);
    try {
      await goiApi('/xac-thuc/mfa/tat', {
        method: 'POST',
        body: JSON.stringify({ maTotp: maTotpCanTat }),
      });
      toast.success('Đã tắt xác thực hai lớp (MFA).');
      setMaTotpCanTat(null);
      mfaForm.reset();
      await queryClient.invalidateQueries({ queryKey: NGUOI_DUNG_QUERY_KEY });
    } catch (err) {
      setMaTotpCanTat(null);
      toast.error(
        err instanceof Error
          ? err.message
          : 'Mã xác thực 6 chữ số không hợp lệ hoặc đã hết hạn. Vui lòng thử lại.',
      );
    } finally {
      dangTatRef.current = false;
      setDangTat(false);
    }
  }

  const otpId = `${idPrefix}-mfa-otp`;

  return (
    <>
      <div className="space-y-4">
        <NhomNganCaiDat tieuDe="Trạng thái bảo vệ">
          <div className="flex items-center justify-between gap-2 bg-[var(--bg-settings-cell)] px-3.5 py-3">
            <span className="text-[14px] font-medium text-[var(--text-primary)]">
              Xác thực hai lớp
            </span>
            <span
              className={cn(
                'shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold',
                nguoiDung.mfaDaBat
                  ? 'bg-[var(--success-soft)] text-[var(--success)]'
                  : 'bg-[var(--bg-subtle)] text-[var(--text-primary)] opacity-80',
              )}
            >
              {nguoiDung.mfaDaBat ? 'Đang bật' : 'Chưa bật'}
            </span>
          </div>
        </NhomNganCaiDat>

        {!nguoiDung.mfaDaBat && !mfaSetup ? (
          <div className="space-y-3">
            <NhomNganCaiDat>
              <div className="bg-[var(--bg-settings-cell)] p-3.5 text-[13px] leading-relaxed text-[var(--text-primary)] opacity-80 text-pretty">
                Dùng Google hoặc Microsoft Authenticator để thêm lớp mã 6 chữ số mỗi khi đăng nhập.
              </div>
            </NhomNganCaiDat>
            <Button
              type="button"
              size="lg"
              dangTai={dangThietLap}
              onClick={() => void batDauThietLap()}
              className="w-full font-semibold"
            >
              Thiết lập xác thực hai lớp
            </Button>
          </div>
        ) : null}

        {mfaSetup ? (
          <KhoiThietLapMfaQr
            qrDataUrl={mfaSetup.qrDataUrl}
            secretThuCong={mfaSetup.secretThuCong}
            otpInputId={otpId}
            otpInputProps={mfaForm.register('maTotp')}
            otpError={mfaForm.formState.errors.maTotp?.message}
            dangXacNhan={dangXacNhan}
            onSubmit={(e) => {
              void mfaForm.handleSubmit(xacNhanMfa)(e);
            }}
            onHuy={() => {
              setMfaSetup(null);
              mfaForm.reset();
            }}
          />
        ) : null}

        {nguoiDung.mfaDaBat ? (
          <form
            onSubmit={(e) => {
              void mfaForm.handleSubmit(xacNhanMfa)(e);
            }}
            className="space-y-3.5"
          >
            <NhomNganCaiDat tieuDe="Tắt xác thực hai lớp">
              <div className="space-y-1.5 bg-[var(--bg-settings-cell)] p-3.5">
                <label
                  htmlFor={otpId}
                  className="block text-[13px] leading-snug text-[var(--text-primary)] opacity-80"
                >
                  Nhập mã 6 chữ số từ ứng dụng xác thực để tắt
                </label>
                <Input
                  id={otpId}
                  kieuNhap="chu-so"
                  maxLength={6}
                  placeholder="Nhập mã 6 chữ số"
                  className="font-mono text-[14px] placeholder:font-sans"
                  {...mfaForm.register('maTotp')}
                />
              </div>
            </NhomNganCaiDat>
            <Button
              type="submit"
              variant="destructive"
              size="lg"
              dangTai={dangTat}
              className="w-full font-semibold"
            >
              Tắt xác thực hai lớp
            </Button>
          </form>
        ) : null}
      </div>

      {!isExiting ? (
        <ConfirmDestructiveDialog
          open={Boolean(maTotpCanTat)}
          onOpenChange={(open) => !open && setMaTotpCanTat(null)}
          tieuDe="Tắt xác thực hai lớp (MFA)?"
          moTa="Tài khoản sẽ giảm mức độ bảo vệ và chỉ yêu cầu mật khẩu khi đăng nhập."
          nhanXacNhan="Tắt xác thực hai lớp"
          dangXuLy={dangTat}
          onConfirm={() => void thucHienTatMfa()}
        />
      ) : null}
    </>
  );
}

const SO_PHIEN_KHAC_MAC_DINH = 6;
const BUOC_TAI_THEM_PHIEN = 10;

function IconThietBiPhien({ loai }: { loai: LoaiIconThietBiPhien }) {
  return (
    <span
      aria-hidden="true"
      className="inline-flex h-9 w-9 shrink-0 items-center justify-center select-none"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={DUONG_DAN_ICON_THIET_BI_PHIEN[loai]}
        alt=""
        width={36}
        height={36}
        decoding="async"
        draggable={false}
        className="h-9 w-9 object-contain"
      />
    </span>
  );
}

function MucPhienDangNhap({
  phien,
  dangThuHoi,
  onThuHoi,
  hieuUng = null,
  treMs = 0,
}: {
  phien: PhienDangNhapItem;
  dangThuHoi: boolean;
  onThuHoi: (p: PhienDangNhapItem) => void;
  hieuUng?: 'vao' | 'ra' | null;
  treMs?: number;
}) {
  const thongTin = phanTichThietBiPhien(phien.userAgent, phien.diaChiIp, phien.laPhienHienTai);
  const thoiGianNgan = dinhDangThoiGianPhien(phien.lanDungCuoi);
  const thoiGianDayDu = dinhDangNgayGio(phien.lanDungCuoi);
  const animStyle =
    hieuUng === 'vao' && treMs > 0 ? { animationDelay: `${treMs}ms` } : undefined;

  if (phien.laPhienHienTai) {
    return (
      <div
        style={animStyle}
        className={cn(
          'flex items-center gap-3 rounded-[12px] px-2.5 py-2.5',
          hieuUng === 'vao' && 'mac-session-row-enter',
          hieuUng === 'ra' && 'mac-session-row-exit',
        )}
      >
        <IconThietBiPhien loai={thongTin.loaiIcon} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[14px] font-semibold leading-snug text-[var(--text-primary)]">
            {thongTin.tenThietBi}
          </p>
          <p className="mt-0.5 truncate text-[13px] font-normal leading-snug text-[var(--text-primary)] opacity-85">
            {thongTin.nenTang}
          </p>
          <p className="mt-0.5 truncate text-[12px] leading-snug tabular-nums text-[var(--text-primary)] opacity-65">
            <span className="font-mono">{thongTin.ipHienThi}</span>
            {phien.ghiNho ? ' · Ghi nhớ' : ''}
          </p>
        </div>
      </div>
    );
  }

  return (
    <button
      type="button"
      data-ripple="true"
      disabled={dangThuHoi}
      onClick={() => onThuHoi(phien)}
      aria-label={`Đăng xuất ${thongTin.tenThietBi} (${thongTin.ipHienThi})`}
      title={`Bấm để đăng xuất thiết bị · Hoạt động gần nhất: ${thoiGianDayDu}`}
      style={animStyle}
      className={cn(
        'mac-btn-glass-press flex w-full items-center gap-3 rounded-[12px] px-2.5 py-2.5 text-left text-[var(--text-primary)] transition-[background-color,transform] duration-[var(--duration-fast)] ease-[var(--ease-apple)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-settings-cell-hover)] focus-visible:outline-none focus-visible:shadow-[var(--shadow-focus-inset)] disabled:pointer-events-none disabled:opacity-55 cursor-pointer',
        hieuUng === 'vao' && 'mac-session-row-enter',
        hieuUng === 'ra' && 'mac-session-row-exit',
      )}
    >
      <IconThietBiPhien loai={thongTin.loaiIcon} />
      <span className="min-w-0 flex-1">
        <span className="flex items-baseline justify-between gap-2">
          <span className="min-w-0 truncate text-[14px] font-semibold leading-snug text-[var(--text-primary)]">
            {thongTin.tenThietBi}
          </span>
          <span
            title={thoiGianDayDu}
            className="shrink-0 whitespace-nowrap text-[12px] font-normal leading-snug tabular-nums text-[var(--text-primary)] opacity-65"
          >
            {thoiGianNgan}
          </span>
        </span>
        <span className="mt-0.5 block truncate text-[13px] font-normal leading-snug text-[var(--text-primary)] opacity-85">
          {thongTin.nenTang}
        </span>
        <span className="mt-0.5 block truncate text-[12px] leading-snug tabular-nums text-[var(--text-primary)] opacity-65">
          <span className="font-mono">{thongTin.ipHienThi}</span>
          {phien.ghiNho ? ' · Ghi nhớ' : ''}
        </span>
      </span>
    </button>
  );
}

function ManPhienDangNhap({
  nguoiDung,
  isExiting,
}: {
  nguoiDung: NguoiDungHienTai;
  isExiting: boolean;
}) {
  const [phienCanThuHoi, setPhienCanThuHoi] = useState<PhienDangNhapItem | null>(null);
  const [moXacNhanThuHoiTatCa, setMoXacNhanThuHoiTatCa] = useState(false);
  const [soPhienKhacHienThi, setSoPhienKhacHienThi] = useState(SO_PHIEN_KHAC_MAC_DINH);
  const [batDauDotMoi, setBatDauDotMoi] = useState<number | null>(null);
  const [dangThuGon, setDangThuGon] = useState(false);

  const pillWrapRef = useRef<HTMLDivElement | null>(null);
  const mainContentRef = useRef<HTMLSpanElement | null>(null);
  const pillFlipRef = useRef<{ wrapTop: number; mainLeft: number } | null>(null);
  const thuGonTimerRef = useRef<number | null>(null);
  const cuonRafRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (thuGonTimerRef.current !== null) window.clearTimeout(thuGonTimerRef.current);
      if (cuonRafRef.current !== null) window.cancelAnimationFrame(cuonRafRef.current);
    };
  }, []);

  useLayoutEffect(() => {
    const prev = pillFlipRef.current;
    if (!prev) return;
    pillFlipRef.current = null;

    if (typeof window === 'undefined') return;
    const giam =
      document.documentElement.dataset.uiLevel === '0' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (giam) return;

    const ease =
      getComputedStyle(document.documentElement).getPropertyValue('--ease-panel').trim() ||
      'cubic-bezier(0.22, 1, 0.36, 1)';

    const wrapEl = pillWrapRef.current;
    if (wrapEl && typeof wrapEl.animate === 'function') {
      const nextTop = wrapEl.getBoundingClientRect().top;
      const dy = prev.wrapTop - nextTop;
      if (Math.abs(dy) > 1 && Math.abs(dy) < 440) {
        wrapEl.animate(
          [{ transform: `translate3d(0, ${dy}px, 0)` }, { transform: 'translate3d(0, 0, 0)' }],
          { duration: 320, easing: ease },
        );
      }
    }

    const mainEl = mainContentRef.current;
    if (mainEl && typeof mainEl.animate === 'function') {
      const nextLeft = mainEl.getBoundingClientRect().left;
      const dx = prev.mainLeft - nextLeft;
      if (Math.abs(dx) > 1 && Math.abs(dx) < 160) {
        mainEl.animate(
          [{ transform: `translate3d(${dx}px, 0, 0)` }, { transform: 'translate3d(0, 0, 0)' }],
          { duration: 300, easing: ease },
        );
      }
    }
  }, [soPhienKhacHienThi]);

  const phienQuery = useQuery<PhienDangNhapItem[]>({
    queryKey: ['xac-thuc', 'phien'],
    queryFn: () => goiApi<PhienDangNhapItem[]>('/xac-thuc/phien-dang-nhap'),
    staleTime: 30_000,
    enabled: !isExiting,
  });

  const thuHoiMutation = useMutation({
    mutationFn: (phien: { id: string; laPhienHienTai: boolean }) =>
      goiApi(`/xac-thuc/phien-dang-nhap/${phien.id}`, { method: 'DELETE' }),
    onSuccess: (_data, phien) => {
      toast.success(
        phien.laPhienHienTai
          ? 'Đã đăng xuất khỏi thiết bị này.'
          : 'Đã đăng xuất thiết bị được chọn.',
      );
      setPhienCanThuHoi(null);
      void phienQuery.refetch();
    },
    onError: (err) => {
      setPhienCanThuHoi(null);
      toast.error(
        err instanceof Error ? err.message : 'Không thể đăng xuất thiết bị này. Vui lòng thử lại.',
      );
    },
  });

  const thuHoiTatCaKhacMutation = useMutation({
    mutationFn: async (ids: string[]) => {
      let thanhCong = 0;
      let thatBai = 0;
      let biGioiHanTocDo = false;
      const CHUNK_SIZE = 5;
      for (let i = 0; i < ids.length; i += CHUNK_SIZE) {
        const batch = ids.slice(i, i + CHUNK_SIZE);
        const results = await Promise.allSettled(
          batch.map((id) => goiApi(`/xac-thuc/phien-dang-nhap/${id}`, { method: 'DELETE' })),
        );
        let gap429 = false;
        for (const r of results) {
          if (r.status === 'fulfilled') {
            thanhCong += 1;
          } else {
            thatBai += 1;
            const msg = r.reason instanceof Error ? r.reason.message : '';
            if (/429|nhiều yêu cầu|too many/i.test(msg)) gap429 = true;
          }
        }
        if (gap429) {
          biGioiHanTocDo = true;
          thatBai += Math.max(0, ids.length - (i + batch.length));
          break;
        }
      }
      if (thanhCong === 0 && thatBai > 0) {
        throw new Error('Không thể đăng xuất các thiết bị khác. Vui lòng thử lại sau ít phút.');
      }
      return { thanhCong, thatBai, biGioiHanTocDo };
    },
    onSuccess: ({ thanhCong, thatBai, biGioiHanTocDo }) => {
      setMoXacNhanThuHoiTatCa(false);
      setBatDauDotMoi(null);
      setSoPhienKhacHienThi(SO_PHIEN_KHAC_MAC_DINH);
      if (thatBai > 0) {
        toast.warning(
          biGioiHanTocDo
            ? `Đã đăng xuất ${dinhDangSo(thanhCong)} thiết bị. Còn ${dinhDangSo(thatBai)} phiên chưa xử lý do giới hạn tốc độ, vui lòng thử lại sau 1 phút.`
            : `Đã đăng xuất ${dinhDangSo(thanhCong)} thiết bị, còn ${dinhDangSo(thatBai)} phiên chưa xử lý được.`,
        );
      } else {
        toast.success(`Đã đăng xuất tất cả ${dinhDangSo(thanhCong)} thiết bị khác.`);
      }
      void phienQuery.refetch();
    },
    onError: (err) => {
      setMoXacNhanThuHoiTatCa(false);
      toast.error(
        err instanceof Error
          ? err.message
          : 'Không thể đăng xuất các thiết bị khác. Vui lòng thử lại.',
      );
    },
  });

  const dangThuHoiBatKy = thuHoiMutation.isPending || thuHoiTatCaKhacMutation.isPending;

  if (phienQuery.isLoading) {
    return (
      <section aria-label="Thiết bị này" className="space-y-1.5">
        <p className="px-3 text-[12.5px] font-semibold leading-snug text-[var(--primary)]">
          Thiết bị này
        </p>
        <div className="space-y-1 rounded-[18px] bg-[var(--bg-settings-cell)] p-1.5">
          <div className="flex items-center gap-3 px-2.5 py-2.5">
            <Skeleton className="h-[34px] w-[34px] shrink-0 rounded-[10px]" />
            <div className="min-w-0 flex-1 space-y-2">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-3.5 w-40" />
              <Skeleton className="h-3 w-24" />
            </div>
          </div>
          <div className="flex items-center gap-3 px-2.5 py-2.5">
            <Skeleton className="h-[34px] w-[34px] shrink-0 rounded-[10px]" />
            <div className="min-w-0 flex-1 space-y-2">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-3.5 w-36" />
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (phienQuery.isError) {
    return (
      <NhomNganCaiDat>
        <div className="space-y-2 bg-[var(--bg-settings-cell)] p-3.5 text-xs text-[var(--text-primary)]">
          <p>Không thể tải danh sách phiên đăng nhập.</p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void phienQuery.refetch()}
            className="h-8 min-h-[36px] px-2.5 text-xs"
          >
            Thử lại
          </Button>
        </div>
      </NhomNganCaiDat>
    );
  }

  const danhSach = phienQuery.data ?? [];
  if (danhSach.length === 0) {
    return (
      <NhomNganCaiDat>
        <div className="bg-[var(--bg-settings-cell)] p-3.5 text-xs text-[var(--text-primary)] opacity-75">
          Chưa có phiên đăng nhập hoạt động.
        </div>
      </NhomNganCaiDat>
    );
  }

  const phienHienTai = danhSach.filter((p) => p.laPhienHienTai);
  const phienKhac = danhSach.filter((p) => !p.laPhienHienTai);
  const phienKhacHienThi = phienKhac.slice(0, soPhienKhacHienThi);
  const soPhienConLai = Math.max(0, phienKhac.length - phienKhacHienThi.length);
  const daMoRong = soPhienKhacHienThi > SO_PHIEN_KHAC_MAC_DINH && phienKhac.length > SO_PHIEN_KHAC_MAC_DINH;
  const coNutNoi = soPhienConLai > 0 || daMoRong;

  function giamChuyenDong(): boolean {
    if (typeof window === 'undefined') return false;
    return (
      document.documentElement.dataset.uiLevel === '0' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }

  function chupViTriPill() {
    const wrapTop = pillWrapRef.current?.getBoundingClientRect().top;
    const mainLeft = mainContentRef.current?.getBoundingClientRect().left;
    if (wrapTop !== undefined && mainLeft !== undefined) {
      pillFlipRef.current = { wrapTop, mainLeft };
    }
  }

  function moThemPhien(btn: HTMLButtonElement) {
    if (thuGonTimerRef.current !== null) {
      window.clearTimeout(thuGonTimerRef.current);
      thuGonTimerRef.current = null;
    }
    setDangThuGon(false);
    chupViTriPill();
    setBatDauDotMoi(soPhienKhacHienThi);
    setSoPhienKhacHienThi((prev) => prev + BUOC_TAI_THEM_PHIEN);

    const scroller = btn.closest('.mac-scroll-clean');
    if (scroller && !giamChuyenDong()) {
      if (cuonRafRef.current !== null) window.cancelAnimationFrame(cuonRafRef.current);
      cuonRafRef.current = window.requestAnimationFrame(() => {
        cuonRafRef.current = null;
        scroller.scrollBy({ top: 180, behavior: 'smooth' });
      });
    }
  }

  function thuGonVaLenDau(btn: HTMLButtonElement) {
    if (thuGonTimerRef.current !== null) {
      window.clearTimeout(thuGonTimerRef.current);
      thuGonTimerRef.current = null;
    }
    const scroller = btn.closest('.mac-scroll-clean');
    const giam = giamChuyenDong();

    if (giam) {
      setDangThuGon(false);
      setBatDauDotMoi(null);
      setSoPhienKhacHienThi(SO_PHIEN_KHAC_MAC_DINH);
      scroller?.scrollTo({ top: 0, behavior: 'auto' });
      return;
    }

    setDangThuGon(true);
    scroller?.scrollTo({ top: 0, behavior: 'smooth' });
    thuGonTimerRef.current = window.setTimeout(() => {
      thuGonTimerRef.current = null;
      chupViTriPill();
      setDangThuGon(false);
      setBatDauDotMoi(null);
      setSoPhienKhacHienThi(SO_PHIEN_KHAC_MAC_DINH);
    }, 195);
  }

  const thongTinCanThuHoi = phienCanThuHoi
    ? phanTichThietBiPhien(
        phienCanThuHoi.userAgent,
        phienCanThuHoi.diaChiIp,
        phienCanThuHoi.laPhienHienTai,
      )
    : null;

  return (
    <>
      {phienHienTai.length > 0 ? (
        <section aria-label="Thiết bị này" className="space-y-1.5">
          <p className="px-3 text-[12.5px] font-semibold leading-snug text-[var(--primary)]">
            Thiết bị này
          </p>
          <div className="space-y-0.5 rounded-[18px] bg-[var(--bg-settings-cell)] p-1.5">
            {phienHienTai.map((p) => (
              <MucPhienDangNhap
                key={p.id}
                phien={p}
                dangThuHoi={dangThuHoiBatKy}
                onThuHoi={setPhienCanThuHoi}
              />
            ))}
            {phienKhac.length > 0 ? (
              <button
                type="button"
                data-ripple="true"
                disabled={dangThuHoiBatKy}
                onClick={() => setMoXacNhanThuHoiTatCa(true)}
                className="mac-btn-glass-press flex min-h-[44px] w-full items-center gap-3 rounded-[12px] px-2.5 py-2 text-left text-[14px] font-medium text-[var(--error)] transition-[background-color,transform] duration-[var(--duration-fast)] ease-[var(--ease-apple)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--error-soft)] focus-visible:outline-none focus-visible:shadow-[var(--shadow-focus-inset)] disabled:pointer-events-none disabled:opacity-55 cursor-pointer"
              >
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center">
                  <CircleMinus className="h-[22px] w-[22px] text-[var(--error)]" aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1 truncate">Đăng xuất tất cả thiết bị khác</span>
              </button>
            ) : null}
          </div>
        </section>
      ) : null}

      {phienKhac.length > 0 ? (
        <section aria-label="Phiên đang hoạt động" className="space-y-1.5">
          <p className="px-3 text-[12.5px] font-semibold leading-snug text-[var(--primary)]">
            Phiên đang hoạt động
          </p>
          <div
            className={cn(
              'space-y-0.5 rounded-[18px] bg-[var(--bg-settings-cell)] p-1.5',
              coNutNoi && 'pb-7',
            )}
          >
            {phienKhacHienThi.map((p, idx) => {
              const laDotMoi = batDauDotMoi !== null && idx >= batDauDotMoi;
              const laPhanThuGon = dangThuGon && idx >= SO_PHIEN_KHAC_MAC_DINH;
              return (
                <MucPhienDangNhap
                  key={p.id}
                  phien={p}
                  dangThuHoi={dangThuHoiBatKy}
                  onThuHoi={setPhienCanThuHoi}
                  hieuUng={laPhanThuGon ? 'ra' : laDotMoi ? 'vao' : null}
                  treMs={laDotMoi ? Math.min((idx - batDauDotMoi) * 22, 140) : 0}
                />
              );
            })}
          </div>
        </section>
      ) : (
        <p className="px-3 text-xs leading-relaxed text-[var(--text-primary)] opacity-65">
          Chưa có thiết bị nào khác đang đăng nhập vào tài khoản này.
        </p>
      )}

      {coNutNoi ? (
        <div ref={pillWrapRef} className="mac-floating-more-wrap">
          <div className="mac-floating-more-pill">
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={(e) => {
                if (e.detail > 0) e.currentTarget.blur();
                if (soPhienConLai > 0) {
                  moThemPhien(e.currentTarget);
                } else {
                  thuGonVaLenDau(e.currentTarget);
                }
              }}
              className="mac-floating-more-btn mac-floating-more-main inline-flex min-h-[44px] md:min-h-[40px] items-center justify-center first:rounded-l-full last:rounded-r-full px-4 text-[13.5px] font-semibold text-[var(--primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--primary-soft)] cursor-pointer"
            >
              <span ref={mainContentRef} className="inline-flex items-center gap-1.5">
                <span>{soPhienConLai > 0 ? 'Xem thêm' : 'Thu gọn'}</span>
                <span className="mac-arrow-slot" aria-hidden="true">
                  <span
                    data-up={soPhienConLai === 0 ? 'true' : 'false'}
                    className="mac-arrow-rotator"
                  >
                    <ArrowDown
                      className="mac-arrow-glyph mac-arrow-glyph-primary"
                      strokeWidth={2.2}
                    />
                    <ArrowDown
                      className="mac-arrow-glyph mac-arrow-glyph-incoming-down"
                      strokeWidth={2.2}
                    />
                  </span>
                </span>
              </span>
            </button>
            {soPhienConLai > 0 && daMoRong ? (
              <>
                <span
                  aria-hidden="true"
                  className="h-4 w-px shrink-0 bg-[var(--border-strong)] opacity-45"
                />
                <button
                  type="button"
                  aria-label="Thu gọn và cuộn lên đầu"
                  title="Thu gọn & lên đầu"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={(e) => {
                    if (e.detail > 0) e.currentTarget.blur();
                    thuGonVaLenDau(e.currentTarget);
                  }}
                  className="mac-floating-more-btn mac-floating-more-up-btn inline-flex h-[44px] w-[44px] md:h-[40px] md:w-[40px] items-center justify-center first:rounded-l-full last:rounded-r-full text-[var(--primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--primary-soft)] cursor-pointer"
                >
                  <span className="mac-arrow-slot mac-floating-more-up-slot" aria-hidden="true">
                    <ArrowUp
                      className="mac-arrow-glyph mac-arrow-glyph-primary"
                      strokeWidth={2.2}
                    />
                    <ArrowUp
                      className="mac-arrow-glyph mac-arrow-glyph-incoming-up"
                      strokeWidth={2.2}
                    />
                  </span>
                </button>
              </>
            ) : null}
          </div>
        </div>
      ) : null}

      <TheTuDongDangXuatPhienCu
        hanHienTai={nguoiDung.hanKhongHoatDongPhienNgay}
        onDaThuHoiPhienCu={() => void phienQuery.refetch()}
      />

      {!isExiting ? (
        <>
          <ConfirmDestructiveDialog
            open={Boolean(phienCanThuHoi)}
            onOpenChange={(open) => !open && setPhienCanThuHoi(null)}
            tieuDe={
              thongTinCanThuHoi
                ? `Đăng xuất "${thongTinCanThuHoi.tenThietBi}"?`
                : 'Đăng xuất thiết bị?'
            }
            moTa={
              phienCanThuHoi && thongTinCanThuHoi
                ? `${thongTinCanThuHoi.nenTang} · IP ${thongTinCanThuHoi.ipHienThi} (gần nhất lúc ${dinhDangNgayGio(phienCanThuHoi.lanDungCuoi)}). Thiết bị này sẽ bị đăng xuất ngay lập tức.`
                : 'Thiết bị gắn với phiên này sẽ bị đăng xuất từ xa ngay lập tức.'
            }
            nhanXacNhan="Đăng xuất thiết bị"
            dangXuLy={thuHoiMutation.isPending}
            onConfirm={() => {
              if (phienCanThuHoi && !thuHoiMutation.isPending) {
                thuHoiMutation.mutate({
                  id: phienCanThuHoi.id,
                  laPhienHienTai: phienCanThuHoi.laPhienHienTai,
                });
              }
            }}
          />

          <ConfirmDestructiveDialog
            open={moXacNhanThuHoiTatCa}
            onOpenChange={(open) => {
              if (!open && !thuHoiTatCaKhacMutation.isPending) {
                setMoXacNhanThuHoiTatCa(false);
              }
            }}
            tieuDe={`Đăng xuất tất cả ${dinhDangSo(phienKhac.length)} thiết bị khác?`}
            moTa="Tất cả phiên đăng nhập trên các thiết bị khác sẽ bị kết thúc ngay. Phiên hiện tại của bạn vẫn được giữ nguyên."
            nhanXacNhan="Đăng xuất tất cả"
            dangXuLy={thuHoiTatCaKhacMutation.isPending}
            onConfirm={() => {
              if (!thuHoiTatCaKhacMutation.isPending && phienKhac.length > 0) {
                thuHoiTatCaKhacMutation.mutate(phienKhac.map((p) => p.id));
              }
            }}
          />
        </>
      ) : null}
    </>
  );
}

export interface NganCaiDatTaiKhoanProps {
  man: ManCaiDatSidebar;
  nguoiDung: NguoiDungHienTai;
  isExiting: boolean;
  onQuayLai: () => void;
  onDong: () => void;
  onChuyenMan: (man: ManCaiDatSidebar) => void;
  onMoBangPhimTat: () => void;
  onYeuCauDangXuat: () => void;
}

export function NganCaiDatTaiKhoan({
  man,
  nguoiDung,
  isExiting,
  onQuayLai,
  onDong,
  onChuyenMan,
  onMoBangPhimTat,
  onYeuCauDangXuat,
}: NganCaiDatTaiKhoanProps) {
  const { resolvedTheme, setTheme } = useTheme();
  const { lamMoiQuyen } = useNguoiDungHienTai();
  const mucHieuUng = useGiaoDienStore((s) => s.mucHieuUng);
  const setMucHieuUng = useGiaoDienStore((s) => s.setMucHieuUng);
  const bangTruotPhai = useGiaoDienStore((s) => s.bangTruotPhai);
  const toggleBangTruotPhai = useGiaoDienStore((s) => s.toggleBangTruotPhai);

  const [dangDongBoQuyen, setDangDongBoQuyen] = useState(false);
  const [moMenuBaCham, setMoMenuBaCham] = useState(false);
  const [daCuonDinh, setDaCuonDinh] = useState(false);
  const dangMoDangXuatRef = useRef(false);
  const panelRef = useRef<HTMLDivElement | null>(null);

  const laCheDoToi = resolvedTheme === 'dark';
  const idPrefix = `cai-dat-${isExiting ? 'exit' : 'cur'}`;

  useEffect(() => {
    if (isExiting) return;
    const raf = requestAnimationFrame(() => {
      panelRef.current?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(raf);
  }, [man, isExiting]);

  const nhomQuyenHieuLuc = useMemo(() => {
    const map = new Map<
      string,
      { nhomKey: string; tenNhom: string; items: Array<{ maQuyen: string; tenQuyen: string }> }
    >();
    for (const ma of nguoiDung.quyen ?? []) {
      const meta = layThongTinQuyenHienThi(ma);
      const existing = map.get(meta.nhomQuyen);
      if (existing) {
        existing.items.push({ maQuyen: ma, tenQuyen: meta.tenQuyen });
      } else {
        map.set(meta.nhomQuyen, {
          nhomKey: meta.nhomQuyen,
          tenNhom: meta.tenNhomQuyen,
          items: [{ maQuyen: ma, tenQuyen: meta.tenQuyen }],
        });
      }
    }
    return [...map.values()].sort((a, b) => {
      const ia = THU_TU_NHOM_QUYEN.indexOf(a.nhomKey);
      const ib = THU_TU_NHOM_QUYEN.indexOf(b.nhomKey);
      if (ia === -1 && ib === -1) return a.tenNhom.localeCompare(b.tenNhom, 'vi');
      if (ia === -1) return 1;
      if (ib === -1) return -1;
      return ia - ib;
    });
  }, [nguoiDung.quyen]);

  return (
    <div
      ref={isExiting ? undefined : panelRef}
      tabIndex={-1}
      data-settings-panel="true"
      data-settings-view={man}
      data-scrolled-top={daCuonDinh ? 'true' : 'false'}
      className="relative flex h-full flex-col bg-[var(--bg-shell)] outline-none"
    >
      {/* Nền kính trắng nổi lên khi cuộn qua đầu ngăn — đồng bộ 1:1 với Khung trượt phải */}
      <div aria-hidden="true" className="mac-left-sheet-edge-top" />

      {/* Thanh tiêu đề khung trượt trái: đồng nhất nút tròn 40×40px (←, ✎, ⋮, ×) cùng nền hover --close-btn-hover */}
      <div className="mac-left-sheet-header flex items-center justify-between gap-2 px-4">
        <div className="flex min-w-0 items-center gap-1.5">
          {man !== 'goc' ? (
            <button
              type="button"
              onClick={onQuayLai}
              aria-label="Quay lại Cài đặt"
              title="Quay lại Cài đặt (Esc)"
              className="mac-header-icon-btn -ml-1.5"
            >
              <ArrowLeft className="h-[22px] w-[22px]" aria-hidden="true" />
            </button>
          ) : null}
          <h2
            className={cn(
              'truncate font-semibold leading-snug tracking-[-0.02em] text-[var(--text-primary)]',
              man === 'goc' ? 'pl-0.5 text-[18px]' : 'text-[17px]',
            )}
          >
            {TIEU_DE_MAN[man]}
          </h2>
        </div>

        <div className="flex shrink-0 items-center gap-0.5">
          {man === 'goc' || man === 'thong-tin' ? (
            <button
              type="button"
              onClick={() => onChuyenMan('chinh-sua')}
              aria-label="Chỉnh sửa hồ sơ"
              title="Chỉnh sửa hồ sơ"
              className="mac-header-icon-btn"
            >
              <Pencil className="h-5 w-5" aria-hidden="true" />
            </button>
          ) : null}

          {man === 'quyen' ? (
            <button
              type="button"
              disabled={dangDongBoQuyen}
              aria-busy={dangDongBoQuyen || undefined}
              onClick={async () => {
                if (dangDongBoQuyen) return;
                setDangDongBoQuyen(true);
                try {
                  await lamMoiQuyen();
                  toast.success('Đã đồng bộ phân quyền mới nhất.');
                } finally {
                  setDangDongBoQuyen(false);
                }
              }}
              aria-label="Đồng bộ quyền"
              title="Đồng bộ quyền"
              className="mac-header-icon-btn"
            >
              <RefreshSpinIcon dangTai={dangDongBoQuyen} className="h-5 w-5" />
            </button>
          ) : null}

          {man === 'goc' ? (
            isExiting ? (
              <span
                aria-hidden="true"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[var(--text-primary)]"
              >
                <MoreVertical className="h-5 w-5" />
              </span>
            ) : (
              <DropdownMenu
                open={moMenuBaCham}
                onOpenChange={(open) => {
                  if (open) dangMoDangXuatRef.current = false;
                  setMoMenuBaCham(open);
                }}
              >
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    aria-label="Tùy chọn tài khoản"
                    title="Tùy chọn khác"
                    className="mac-header-icon-btn"
                  >
                    <MoreVertical className="h-5 w-5" aria-hidden="true" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="end"
                  sideOffset={6}
                  className="z-[60] w-[188px]"
                  onCloseAutoFocus={(e) => {
                    if (dangMoDangXuatRef.current) {
                      e.preventDefault();
                      dangMoDangXuatRef.current = false;
                    }
                  }}
                >
                  <DropdownMenuItem
                    onSelect={() => {
                      dangMoDangXuatRef.current = true;
                      setMoMenuBaCham(false);
                      onYeuCauDangXuat();
                    }}
                    className="text-[var(--error)] focus:bg-[var(--error-soft)] focus:text-[var(--error)]"
                  >
                    <LogOut className="h-4 w-4 shrink-0 text-[var(--error)]" aria-hidden="true" />
                    <span>Đăng xuất</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )
          ) : null}

          <button
            type="button"
            onClick={onDong}
            aria-label="Đóng cài đặt"
            title="Đóng cài đặt (Esc)"
            className="mac-close-btn -mr-1.5"
          >
            <X aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Nội dung cuộn dọc trượt phía sau thanh tiêu đề — phần hồ sơ căn giữa + danh sách ngăn khe 2px */}
      <div
        onScroll={(e) => {
          const daCuon = e.currentTarget.scrollTop > 4;
          setDaCuonDinh((prev) => (prev === daCuon ? prev : daCuon));
        }}
        className="mac-scroll-clean h-full w-full space-y-4 overflow-y-auto overscroll-contain px-3.5 pb-5"
      >
        {man === 'goc' ? (
          <>
            {/* Khối hồ sơ căn giữa trực tiếp trên nền: avatar tròn lớn + họ tên + @username */}
            <div className="flex flex-col items-center px-3 pb-1 pt-2 text-center">
              <AvatarNguoiDung
                hoTen={nguoiDung.hoTen}
                anhDaiDien={nguoiDung.anhDaiDien}
                className="h-[88px] w-[88px] text-[32px] shadow-[var(--shadow-subtle)]"
              />
              <p
                title={nguoiDung.hoTen}
                className="mt-3.5 max-w-full text-[18px] font-semibold leading-snug tracking-[-0.02em] text-[var(--text-primary)] text-balance [overflow-wrap:anywhere]"
              >
                {nguoiDung.hoTen}
              </p>
              <p className="mt-0.5 max-w-full truncate text-[13px] leading-snug text-[var(--text-primary)] opacity-60">
                @{nguoiDung.tenDangNhap}
              </p>
            </div>

            {/* Thẻ thông tin liên hệ nổi riêng ngay dưới hồ sơ — bấm mở chi tiết Thông tin */}
            <NhomNganCaiDat>
              {nguoiDung.soDienThoai ? (
                <MucNganBam
                  icon={Phone}
                  nhan={nguoiDung.soDienThoai}
                  phuDe="Số điện thoại"
                  onClick={() => onChuyenMan('thong-tin')}
                  hauTo={
                    <ChevronRight
                      className="h-4 w-4 shrink-0 text-[var(--text-primary)] opacity-45"
                      aria-hidden="true"
                    />
                  }
                />
              ) : null}
              <MucNganBam
                icon={UserCheck}
                nhan={nguoiDung.email}
                phuDe="Thông tin cá nhân"
                onClick={() => onChuyenMan('thong-tin')}
                hauTo={
                  <ChevronRight
                    className="h-4 w-4 shrink-0 text-[var(--text-primary)] opacity-45"
                    aria-hidden="true"
                  />
                }
              />
            </NhomNganCaiDat>

            <NhomNganCaiDat tieuDe="Tài khoản & bảo mật">
              <MucNganBam
                icon={ShieldCheck}
                nhan="Quyền của tôi"
                onClick={() => onChuyenMan('quyen')}
                hauTo={
                  <span className="inline-flex shrink-0 items-center gap-1.5">
                    <span className="whitespace-nowrap text-[13px] font-normal leading-snug tabular-nums text-[var(--text-primary)] opacity-60">
                      {`${dinhDangSo(nguoiDung.quyen.length)}\u00a0quyền`}
                    </span>
                    <ChevronRight
                      className="h-4 w-4 shrink-0 text-[var(--text-primary)] opacity-45"
                      aria-hidden="true"
                    />
                  </span>
                }
              />
              <MucNganBam
                icon={KeyRound}
                nhan="Đổi mật khẩu"
                onClick={() => onChuyenMan('mat-khau')}
                hauTo={
                  <ChevronRight
                    className="h-4 w-4 shrink-0 text-[var(--text-primary)] opacity-45"
                    aria-hidden="true"
                  />
                }
              />
              <MucNganBam
                icon={Lock}
                nhan="Xác thực 2 lớp"
                onClick={() => onChuyenMan('mfa')}
                hauTo={
                  <span className="inline-flex shrink-0 items-center gap-1.5">
                    <span
                      className={cn(
                        'whitespace-nowrap text-[13px] font-medium leading-snug',
                        nguoiDung.mfaDaBat ? 'text-[var(--primary)]' : 'text-[var(--warning)]',
                      )}
                    >
                      {nguoiDung.mfaDaBat ? 'Đang bật' : 'Chưa bật'}
                    </span>
                    <ChevronRight
                      className="h-4 w-4 shrink-0 text-[var(--text-primary)] opacity-45"
                      aria-hidden="true"
                    />
                  </span>
                }
              />
              <MucNganBam
                icon={MonitorSmartphone}
                nhan="Phiên đăng nhập"
                onClick={() => onChuyenMan('phien')}
                hauTo={
                  <ChevronRight
                    className="h-4 w-4 shrink-0 text-[var(--text-primary)] opacity-45"
                    aria-hidden="true"
                  />
                }
              />
            </NhomNganCaiDat>

            <NhomNganCaiDat tieuDe="Giao diện & tiện ích">
              <MucNganBam
                icon={SlidersHorizontal}
                nhan="Giao diện"
                onClick={() => onChuyenMan('giao-dien')}
                hauTo={
                  <ChevronRight
                    className="h-4 w-4 shrink-0 text-[var(--text-primary)] opacity-45"
                    aria-hidden="true"
                  />
                }
              />
              <MucNganBam
                icon={Keyboard}
                nhan="Phím tắt"
                onClick={onMoBangPhimTat}
                hauTo={<Kbd>?</Kbd>}
              />
            </NhomNganCaiDat>
          </>
        ) : null}

        {man === 'thong-tin' ? (
          <>
            <div className="flex flex-col items-center px-3 pb-1 pt-1 text-center">
              <AvatarNguoiDung
                hoTen={nguoiDung.hoTen}
                anhDaiDien={nguoiDung.anhDaiDien}
                className="h-[72px] w-[72px] text-[26px] shadow-[var(--shadow-subtle)]"
              />
              <p
                title={nguoiDung.hoTen}
                className="mt-3 max-w-full text-[17px] font-semibold leading-snug tracking-[-0.02em] text-[var(--text-primary)] text-balance [overflow-wrap:anywhere]"
              >
                {nguoiDung.hoTen}
              </p>
              <p className="mt-0.5 max-w-full truncate text-[13px] leading-snug text-[var(--text-primary)] opacity-60">
                @{nguoiDung.tenDangNhap}
              </p>
            </div>

            <NhomNganCaiDat tieuDe="Hồ sơ cá nhân">
              <NganThongTinTinh nhan="Họ và tên" giaTri={nguoiDung.hoTen} />
              <NganThongTinTinh nhan="Tên đăng nhập" giaTri={nguoiDung.tenDangNhap} mono />
              <NganThongTinTinh nhan="Email nội bộ" giaTri={nguoiDung.email} />
              <NganThongTinTinh nhan="Số điện thoại" giaTri={nguoiDung.soDienThoai ?? '—'} mono />
              <NganThongTinTinh nhan="Chức danh" giaTri={nguoiDung.chucDanh ?? '—'} />
            </NhomNganCaiDat>

            <NhomNganCaiDat tieuDe="Vai trò">
              {nguoiDung.vaiTro.length === 0 ? (
                <div className="bg-[var(--bg-settings-cell)] px-3.5 py-3">
                  <p className="text-[14px] text-[var(--text-primary)] opacity-65">—</p>
                </div>
              ) : (
                nguoiDung.vaiTro.map((v) => (
                  <div
                    key={v.id}
                    className="flex min-h-[48px] items-center gap-3 bg-[var(--bg-settings-cell)] px-3.5 py-3 text-[var(--text-primary)]"
                  >
                    <ShieldCheck
                      className="h-[19px] w-[19px] shrink-0 text-[var(--primary)]"
                      aria-hidden="true"
                    />
                    <span className="min-w-0 flex-1 text-[14px] font-medium leading-snug [overflow-wrap:anywhere]">
                      {chuanHoaTenVaiTro(v.tenVaiTro, v.maVaiTro)}
                    </span>
                  </div>
                ))
              )}
            </NhomNganCaiDat>
          </>
        ) : null}

        {man === 'quyen' ? (
          <>
            <NhomNganCaiDat tieuDe="Phạm vi dữ liệu">
              <div className="bg-[var(--bg-settings-cell)] px-3.5 py-3">
                <p className="text-[14px] font-medium leading-snug text-[var(--text-primary)] [overflow-wrap:anywhere]">
                  {moTaPhamVi(
                    nguoiDung.phamViDuLieu,
                    nguoiDung.khoaPhongPhamVi.map((k) => k.tenKhoaPhong),
                    nguoiDung.coSoPhamVi?.map((c) => c.tenCoSo),
                  )}
                </p>
              </div>
            </NhomNganCaiDat>

            {nguoiDung.quyenRieng.length > 0 ? (
              <NhomNganCaiDat tieuDe="Quyền điều chỉnh riêng">
                {nguoiDung.quyenRieng.map((qr) => (
                  <div
                    key={qr.quyenId}
                    className="flex items-start justify-between gap-2.5 bg-[var(--bg-settings-cell)] px-3.5 py-3 text-[13px]"
                  >
                    <div className="min-w-0 [overflow-wrap:anywhere]">
                      <p className="font-medium text-[var(--text-primary)]">{qr.tenQuyen}</p>
                      {qr.lyDo ? (
                        <p className="mt-0.5 text-xs text-[var(--text-primary)] opacity-65">
                          {qr.lyDo}
                        </p>
                      ) : null}
                    </div>
                    <span
                      className={cn(
                        'shrink-0 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium',
                        qr.cheDo === CHE_DO_QUYEN_RIENG.CAP_THEM
                          ? 'bg-[var(--success-soft)] text-[var(--success)]'
                          : 'bg-[var(--error-soft)] text-[var(--error)]',
                      )}
                    >
                      {qr.cheDo === CHE_DO_QUYEN_RIENG.CAP_THEM ? '+ Cấp' : '− Thu hồi'}
                    </span>
                  </div>
                ))}
              </NhomNganCaiDat>
            ) : null}

            {nhomQuyenHieuLuc.length === 0 ? (
              <NhomNganCaiDat>
                <div className="bg-[var(--bg-settings-cell)] p-3.5 text-[13px] text-[var(--text-primary)] opacity-75">
                  Chưa được cấp quyền nghiệp vụ. Liên hệ Phòng CNTT để được phân quyền.
                </div>
              </NhomNganCaiDat>
            ) : (
              <NhomNganCaiDat tieuDe={`Danh mục quyền (${dinhDangSo(nguoiDung.quyen.length)})`}>
                {nhomQuyenHieuLuc.map((nhom) => {
                  const GroupIcon = ICON_NHOM_QUYEN[nhom.nhomKey] ?? KeyRound;
                  return (
                    <div key={nhom.nhomKey} className="space-y-2 bg-[var(--bg-settings-cell)] p-3.5">
                      <div className="flex items-center justify-between gap-2 text-[13.5px] font-semibold text-[var(--text-primary)]">
                        <span className="flex min-w-0 items-center gap-2">
                          <GroupIcon className="h-4 w-4 shrink-0 opacity-80" aria-hidden="true" />
                          <span className="truncate">{nhom.tenNhom}</span>
                        </span>
                        <span className="shrink-0 text-xs font-medium tabular-nums text-[var(--text-primary)] opacity-55">
                          {dinhDangSo(nhom.items.length)}
                        </span>
                      </div>
                      <ul className="space-y-1.5">
                        {nhom.items.map((item) => (
                          <li
                            key={item.maQuyen}
                            className="flex items-start gap-2 text-[13px] leading-snug text-[var(--text-primary)] opacity-85"
                          >
                            <Check
                              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--primary)]"
                              strokeWidth={2.4}
                              aria-hidden="true"
                            />
                            <span className="min-w-0 [overflow-wrap:anywhere]">
                              {item.tenQuyen}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                })}
              </NhomNganCaiDat>
            )}
          </>
        ) : null}

        {man === 'chinh-sua' ? (
          <ManChinhSuaHoSo
            key={`${nguoiDung.id}-${nguoiDung.hoTen}-${nguoiDung.chucDanh ?? ''}-${nguoiDung.soDienThoai ?? ''}-${nguoiDung.anhDaiDien ? 'img' : 'none'}`}
            nguoiDung={nguoiDung}
            idPrefix={idPrefix}
            onThanhCong={onQuayLai}
          />
        ) : null}

        {man === 'mat-khau' ? <ManDoiMatKhau idPrefix={idPrefix} isExiting={isExiting} /> : null}

        {man === 'mfa' ? (
          <ManXacThucMfa nguoiDung={nguoiDung} idPrefix={idPrefix} isExiting={isExiting} />
        ) : null}

        {man === 'phien' ? (
          <ManPhienDangNhap nguoiDung={nguoiDung} isExiting={isExiting} />
        ) : null}

        {man === 'giao-dien' ? (
          <>
            <NhomNganCaiDat tieuDe="Hiển thị">
              <MucNganBam
                icon={Moon}
                nhan="Chế độ tối"
                phuDe="Chuyển giao diện sang tông màu tối"
                role="switch"
                ariaChecked={laCheDoToi}
                ariaLabel={`Chế độ tối: ${laCheDoToi ? 'Đang bật' : 'Đang tắt'}`}
                onClick={() => setTheme(laCheDoToi ? 'light' : 'dark')}
                hauTo={<MacSwitchVisual checked={laCheDoToi} />}
              />
              <MucNganBam
                icon={PanelRight}
                nhan="Khung trượt phải"
                phuDe="Mở biểu mẫu và chi tiết ở cạnh phải"
                daDongPhuDe
                role="switch"
                ariaChecked={bangTruotPhai}
                ariaLabel={`Khung trượt phải: ${bangTruotPhai ? 'Đang bật' : 'Đang tắt'}`}
                onClick={toggleBangTruotPhai}
                hauTo={<MacSwitchVisual checked={bangTruotPhai} />}
              />
            </NhomNganCaiDat>

            <NhomNganCaiDat tieuDe="Hiệu ứng giao diện">
              {CAC_MUC_HIEU_UNG.map((muc) => {
                const info = NHAN_MUC_HIEU_UNG[muc];
                const dangChon = mucHieuUng === muc;
                return (
                  <MucNganBam
                    key={muc}
                    nhan={info.ten}
                    phuDe={info.moTa}
                    daDongPhuDe
                    role="radio"
                    ariaChecked={dangChon}
                    onClick={() => setMucHieuUng(muc)}
                    hauTo={
                      dangChon ? (
                        <Check
                          className="h-4 w-4 shrink-0 text-[var(--primary)]"
                          strokeWidth={2.5}
                          aria-hidden="true"
                        />
                      ) : null
                    }
                  />
                );
              })}
            </NhomNganCaiDat>
          </>
        ) : null}
      </div>
    </div>
  );
}

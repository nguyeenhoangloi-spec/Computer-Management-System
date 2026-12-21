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
  useCallback,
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
import { OtpInput } from '@/components/ui/otp-input';
import { MacSwitchVisual } from '@/components/ui/switch';
import { taoHamEasePanel } from '@/components/ui/tab-transition-stage';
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
import {
  THU_TU_NHOM_QUYEN,
  chuanHoaTenQuyen,
  chuanHoaTenVaiTro,
  layThongTinQuyenHienThi,
  soSanhThuTuQuyen,
} from '@/lib/thuat-ngu';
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
        'inline-flex shrink-0 items-center justify-center rounded-full bg-[var(--primary-solid)] font-medium leading-none tracking-tight text-[var(--text-on-primary)] select-none',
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
        <p className="px-3 text-[length:var(--text-label)] font-semibold leading-snug text-[var(--primary)]">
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
      className="mac-btn-glass-press flex min-h-[48px] w-full items-center gap-3 bg-[var(--bg-settings-cell)] px-3.5 py-3 text-left text-[var(--text-primary)] transition-[background-color,transform] duration-[var(--duration-fast)] ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-settings-cell-hover)] focus-visible:outline-none focus-visible:shadow-[var(--shadow-focus-inset)] cursor-pointer"
    >
      {Icon ? (
        <Icon className="h-[18px] w-[18px] shrink-0 text-[var(--text-primary)]" aria-hidden="true" />
      ) : null}
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[length:var(--text-body)] font-medium leading-snug">{nhan}</span>
        {phuDe ? (
          <span
            className={cn(
              'mt-0.5 block text-[length:var(--text-caption)] font-normal leading-snug text-[var(--text-primary)] opacity-65',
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
      <p className="text-[length:var(--text-caption)] font-medium leading-snug text-[var(--text-primary)] opacity-60">
        {nhan}
      </p>
      <div
        className={cn(
          'mt-0.5 text-[length:var(--text-body)] font-medium leading-snug text-[var(--text-primary)] [overflow-wrap:anywhere]',
          mono && 'font-mono text-[length:var(--text-label)]',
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
          : 'Chưa thể lưu thay đổi hồ sơ. Vui lòng kiểm tra thông tin và thử lại.',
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
          data-ripple="false"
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
                <CameraPlus className="mac-avatar-editable-icon" pop={false} />
              </span>
            </>
          ) : (
            <CameraPlus
              className="mac-avatar-editable-icon"
              pop={false}
              aria-hidden="true"
            />
          )}
        </button>

        {loiAnh ? (
          <p role="alert" className="mt-1.5 text-[length:var(--text-caption)] text-[var(--error)]">
            {loiAnh}
          </p>
        ) : null}
      </div>

      <NhomNganCaiDat tieuDe="Thông tin cá nhân">
        <div className="space-y-1.5 bg-[var(--bg-settings-cell)] p-3.5">
          <label
            htmlFor={hoTenId}
            className="block text-[length:var(--text-label)] font-medium text-[var(--text-primary)] opacity-85"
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
            <p id={`${hoTenId}-err`} role="alert" className="text-[length:var(--text-caption)] text-[var(--error)]">
              {form.formState.errors.hoTen.message}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5 bg-[var(--bg-settings-cell)] p-3.5">
          <label
            htmlFor={chucDanhId}
            className="block text-[length:var(--text-label)] font-medium text-[var(--text-primary)] opacity-85"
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
            <p id={`${chucDanhId}-err`} role="alert" className="text-[length:var(--text-caption)] text-[var(--error)]">
              {form.formState.errors.chucDanh.message}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5 bg-[var(--bg-settings-cell)] p-3.5">
          <label
            htmlFor={sdtId}
            className="block text-[length:var(--text-label)] font-medium text-[var(--text-primary)] opacity-85"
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
            <p id={`${sdtId}-err`} role="alert" className="text-[length:var(--text-caption)] text-[var(--error)]">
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
        <p className="px-3 text-[length:var(--text-caption)] leading-snug text-[var(--text-primary)] opacity-60 text-pretty">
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
        className="w-full"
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
      toast.success('Đã đổi mật khẩu.', {
        description: 'Vui lòng đăng nhập lại bằng mật khẩu mới.',
      });
      queryClient.clear();
      router.replace('/dang-nhap');
    } catch (err) {
      setDuLieuXacNhan(null);
      toast.error(
        err instanceof Error
          ? err.message
          : 'Chưa thể đổi mật khẩu. Vui lòng kiểm tra thông tin và thử lại.',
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
              className="block text-[length:var(--text-label)] font-medium text-[var(--text-primary)] opacity-85"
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
              <p id={`${cuId}-err`} role="alert" className="text-[length:var(--text-caption)] text-[var(--error)]">
                {form.formState.errors.matKhauHienTai.message}
              </p>
            ) : null}
          </div>

          <div className="space-y-1.5 bg-[var(--bg-settings-cell)] p-3.5">
            <label
              htmlFor={moiId}
              className="block text-[length:var(--text-label)] font-medium text-[var(--text-primary)] opacity-85"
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
              className="text-[length:var(--text-caption)] leading-snug text-[var(--text-primary)] opacity-65 text-pretty"
            >
              Gồm chữ in hoa, chữ thường, chữ số và ký tự đặc biệt.
            </p>
            {form.formState.errors.matKhauMoi ? (
              <p id={`${moiId}-err`} role="alert" className="text-[length:var(--text-caption)] text-[var(--error)]">
                {form.formState.errors.matKhauMoi.message}
              </p>
            ) : null}
          </div>
        </NhomNganCaiDat>

        <Button type="submit" size="lg" dangTai={dangGui} className="w-full">
          Đổi mật khẩu
        </Button>
      </form>

      {!isExiting ? (
        <ConfirmDestructiveDialog
          open={Boolean(duLieuXacNhan)}
          onOpenChange={(open) => !open && setDuLieuXacNhan(null)}
          tieuDe="Đổi mật khẩu?"
          moTa="Phiên hiện tại sẽ đăng xuất để bạn đăng nhập lại."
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
          : 'Chưa thể thiết lập xác thực 2 lớp. Vui lòng thử lại.',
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
      toast.success('Đã bật xác thực 2 lớp.');
      setMfaSetup(null);
      mfaForm.reset();
      await queryClient.invalidateQueries({ queryKey: NGUOI_DUNG_QUERY_KEY });
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : 'Mã xác thực 6 chữ số chưa đúng hoặc đã hết hạn. Vui lòng thử lại.',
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
      toast.success('Đã tắt xác thực 2 lớp.');
      setMaTotpCanTat(null);
      mfaForm.reset();
      await queryClient.invalidateQueries({ queryKey: NGUOI_DUNG_QUERY_KEY });
    } catch (err) {
      setMaTotpCanTat(null);
      toast.error(
        err instanceof Error
          ? err.message
          : 'Mã xác thực 6 chữ số chưa đúng hoặc đã hết hạn. Vui lòng thử lại.',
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
              Xác thực 2 lớp
            </span>
            <span
              className={cn(
                'shrink-0 rounded-full px-2.5 py-0.5 text-[length:var(--text-caption)] font-medium',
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
              <div className="bg-[var(--bg-settings-cell)] p-3.5 text-[length:var(--text-label)] leading-relaxed text-[var(--text-primary)] opacity-80 text-pretty">
                Dùng Google hoặc Microsoft Authenticator để thêm lớp mã 6 chữ số mỗi khi đăng nhập.
              </div>
            </NhomNganCaiDat>
            <Button
              type="button"
              size="lg"
              dangTai={dangThietLap}
              onClick={() => void batDauThietLap()}
              className="w-full"
            >
              Bật xác thực 2 lớp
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
            <NhomNganCaiDat tieuDe="Tắt xác thực 2 lớp">
              <div className="space-y-2 bg-[var(--bg-settings-cell)] p-3.5">
                <label
                  htmlFor={otpId}
                  className="block text-[length:var(--text-label)] font-medium leading-snug text-[var(--text-primary)] opacity-85"
                >
                  Nhập mã 6 chữ số từ ứng dụng xác thực để tắt
                </label>
                <OtpInput
                  id={otpId}
                  soO={6}
                  aria-invalid={Boolean(mfaForm.formState.errors.maTotp) || undefined}
                  aria-describedby={mfaForm.formState.errors.maTotp ? `${otpId}-err` : undefined}
                  {...mfaForm.register('maTotp')}
                />
                {mfaForm.formState.errors.maTotp ? (
                  <p
                    id={`${otpId}-err`}
                    role="alert"
                    className="text-[length:var(--text-caption)] leading-snug text-[var(--error)]"
                  >
                    {mfaForm.formState.errors.maTotp.message}
                  </p>
                ) : null}
              </div>
            </NhomNganCaiDat>
            <Button
              type="submit"
              variant="destructive"
              size="lg"
              dangTai={dangTat}
              className="w-full">
              Tắt xác thực 2 lớp
            </Button>
          </form>
        ) : null}
      </div>

      {!isExiting ? (
        <ConfirmDestructiveDialog
          open={Boolean(maTotpCanTat)}
          onOpenChange={(open) => !open && setMaTotpCanTat(null)}
          tieuDe="Tắt xác thực 2 lớp?"
          moTa="Khi đăng nhập sẽ chỉ yêu cầu mật khẩu."
          nhanXacNhan="Tắt xác thực"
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
  dangThuGon = false,
  itemRef,
}: {
  phien: PhienDangNhapItem;
  dangThuHoi: boolean;
  onThuHoi: (p: PhienDangNhapItem) => void;
  dangThuGon?: boolean;
  itemRef?: (el: HTMLElement | null) => void;
}) {
  const thongTin = phanTichThietBiPhien(phien.userAgent, phien.diaChiIp, phien.laPhienHienTai);
  const thoiGianNgan = dinhDangThoiGianPhien(phien.lanDungCuoi);
  const thoiGianDayDu = dinhDangNgayGio(phien.lanDungCuoi);

  if (phien.laPhienHienTai) {
    return (
      <div
        ref={itemRef}
        className="flex items-center gap-3 rounded-[12px] px-2.5 py-2.5"
      >
        <IconThietBiPhien loai={thongTin.loaiIcon} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[14px] font-medium leading-snug text-[var(--text-primary)]">
            {thongTin.tenThietBi}
          </p>
          <p className="mt-0.5 truncate text-[length:var(--text-label)] font-normal leading-snug text-[var(--text-primary)] opacity-85">
            {thongTin.nenTang}
          </p>
          <p className="mt-0.5 truncate text-[length:var(--text-caption)] leading-snug tabular-nums text-[var(--text-primary)] opacity-65">
            <span className="font-mono">{thongTin.ipHienThi}</span>
            {phien.ghiNho ? ' · Ghi nhớ' : ''}
          </p>
        </div>
      </div>
    );
  }

  return (
    <button
      ref={itemRef}
      type="button"
      data-ripple="true"
      disabled={dangThuHoi || dangThuGon}
      aria-hidden={dangThuGon ? true : undefined}
      tabIndex={dangThuGon ? -1 : undefined}
      onClick={() => onThuHoi(phien)}
      aria-label={`Đăng xuất ${thongTin.tenThietBi} (${thongTin.ipHienThi})`}
      title={`Bấm để đăng xuất thiết bị · Hoạt động gần nhất: ${thoiGianDayDu}`}
      className={cn(
        'mac-btn-glass-press flex w-full items-center gap-3 rounded-[12px] px-2.5 py-2.5 text-left text-[var(--text-primary)] transition-[background-color,transform] duration-[var(--duration-fast)] ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-settings-cell-hover)] focus-visible:outline-none focus-visible:shadow-[var(--shadow-focus-inset)] disabled:pointer-events-none cursor-pointer',
        dangThuHoi && 'disabled:opacity-55',
      )}
    >
      <IconThietBiPhien loai={thongTin.loaiIcon} />
      <span className="min-w-0 flex-1">
        <span className="flex items-baseline justify-between gap-2">
          <span className="min-w-0 truncate text-[14px] font-medium leading-snug text-[var(--text-primary)]">
            {thongTin.tenThietBi}
          </span>
          <span
            title={thoiGianDayDu}
            className="shrink-0 whitespace-nowrap text-[length:var(--text-caption)] font-normal leading-snug tabular-nums text-[var(--text-primary)] opacity-65"
          >
            {thoiGianNgan}
          </span>
        </span>
        <span className="mt-0.5 block truncate text-[length:var(--text-label)] font-normal leading-snug text-[var(--text-primary)] opacity-85">
          {thongTin.nenTang}
        </span>
        <span className="mt-0.5 block truncate text-[length:var(--text-caption)] leading-snug tabular-nums text-[var(--text-primary)] opacity-65">
          <span className="font-mono">{thongTin.ipHienThi}</span>
          {phien.ghiNho ? ' · Ghi nhớ' : ''}
        </span>
      </span>
    </button>
  );
}

interface SessionMotionState {
  rafId: number;
  mode: 'expand' | 'collapse';
  liveCardH: number;
  userScrolled: boolean;
  rowAnims: Animation[];
  removeListeners: () => void;
}

interface PendingExpandSnapshot {
  prevVisibleCardH: number;
  prevCount: number;
  prevScrollTop: number;
  prevMainLeft: number | null;
  scroller: HTMLElement | null;
  tuNgatThuGon?: boolean;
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
  const [dangThuGon, setDangThuGon] = useState(false);

  const cardRef = useRef<HTMLDivElement | null>(null);
  const pillWrapRef = useRef<HTMLDivElement | null>(null);
  const mainContentRef = useRef<HTMLSpanElement | null>(null);
  const belowRef = useRef<HTMLDivElement | null>(null);
  const rowRefs = useRef<Map<number, HTMLElement>>(new Map());
  const motionRef = useRef<SessionMotionState | null>(null);
  const pendingExpandRef = useRef<PendingExpandSnapshot | null>(null);
  const pendingMainFlipLeftRef = useRef<number | null>(null);
  const pendingCollapseCleanRef = useRef(false);

  const xoaStyleInlineChuyenDong = useCallback(() => {
    if (cardRef.current) cardRef.current.style.clipPath = '';
    if (belowRef.current) belowRef.current.style.transform = '';
    if (pillWrapRef.current) pillWrapRef.current.style.transform = '';
  }, []);

  const huyChuyenDongPhien = useCallback(
    (xoaStyleInline: boolean) => {
      const active = motionRef.current;
      if (active) {
        window.cancelAnimationFrame(active.rafId);
        active.removeListeners();
        for (const anim of active.rowAnims) {
          try {
            anim.cancel();
          } catch {
            // Ignore detached WAAPI animations
          }
        }
        motionRef.current = null;
      }
      if (xoaStyleInline) {
        xoaStyleInlineChuyenDong();
      }
    },
    [xoaStyleInlineChuyenDong],
  );

  useEffect(() => {
    return () => huyChuyenDongPhien(true);
  }, [huyChuyenDongPhien]);

  const chayFlipNoiDungNutChinh = useCallback((prevMainLeft: number | null) => {
    if (prevMainLeft === null || typeof window === 'undefined') return;
    const mainEl = mainContentRef.current;
    if (!mainEl || typeof mainEl.animate !== 'function') return;
    const nextLeft = mainEl.getBoundingClientRect().left;
    const dx = prevMainLeft - nextLeft;
    if (Math.abs(dx) > 0.75 && Math.abs(dx) < 180) {
      const ease =
        getComputedStyle(document.documentElement).getPropertyValue('--ease-panel').trim() ||
        'cubic-bezier(0.22, 1, 0.36, 1)';
      mainEl.animate(
        [{ transform: `translate3d(${dx.toFixed(2)}px, 0, 0)` }, { transform: 'translate3d(0, 0, 0)' }],
        { duration: 280, easing: ease },
      );
    }
  }, []);

  const khoiChayMoRongDongBo = useCallback(
    (pending: PendingExpandSnapshot) => {
      const cardEl = cardRef.current;
      const belowEl = belowRef.current;
      const pillWrapEl = pillWrapRef.current;
      const scroller = pending.scroller;

      // Đọc độ mờ sống trước khi hủy WAAPI thu gọn (nếu vừa ngắt giữa nhịp thu gọn → không bị chớp tụt về opacity 0)
      const liveRowOpacityMap = new Map<number, number>();
      if (pending.tuNgatThuGon) {
        for (const [idx, rowEl] of rowRefs.current.entries()) {
          if (idx >= pending.prevCount) {
            const parsed = Number.parseFloat(getComputedStyle(rowEl).opacity);
            liveRowOpacityMap.set(idx, Number.isFinite(parsed) ? parsed : 0.4);
          }
        }
      }

      huyChuyenDongPhien(true);
      chayFlipNoiDungNutChinh(pending.prevMainLeft);

      if (!cardEl || typeof window === 'undefined') return;

      const H_new = cardEl.offsetHeight;
      const H_start = Math.max(0, Math.min(H_new, pending.prevVisibleCardH));
      const deltaH = H_new - H_start;

      if (deltaH <= 1) return;

      const scrollerRect = scroller?.getBoundingClientRect() ?? null;
      const cardRect = cardEl.getBoundingClientRect();
      const V = scroller?.clientHeight ?? window.innerHeight;
      const S_start = scroller ? scroller.scrollTop : pending.prevScrollTop;
      const cardTopInContent =
        scroller && scrollerRect ? cardRect.top - scrollerRect.top + S_start : cardRect.top;

      const pillH = pillWrapEl?.offsetHeight ?? 0;
      const pillStickyBottom = pillWrapEl
        ? Number.parseFloat(getComputedStyle(pillWrapEl).bottom) || 0
        : 0;
      const pillOverlap = pillWrapEl
        ? Math.abs(Number.parseFloat(getComputedStyle(pillWrapEl).marginTop) || 20)
        : 20;
      const naturalPillLayoutTop = cardTopInContent + H_new - pillOverlap;

      // Tính toán đích cuộn thông minh theo đúng dữ liệu mới lộ ra (không cuộn mù 180px)
      let S_target = S_start;
      if (scroller && scrollerRect) {
        const maxScroll = Math.max(0, scroller.scrollHeight - V);
        const headerPad = Number.parseFloat(getComputedStyle(scroller).paddingTop) || 56;
        const firstNewRow = rowRefs.current.get(pending.prevCount);
        const firstNewRowTop = firstNewRow
          ? firstNewRow.getBoundingClientRect().top - scrollerRect.top + S_start
          : cardTopInContent + H_start;
        const cardBottomWithPill =
          cardTopInContent + H_new + Math.max(0, pillH - pillOverlap) + 16;

        if (cardBottomWithPill > S_start + V) {
          const scrollToShowAll = cardBottomWithPill - V;
          const scrollToFirstNew = firstNewRowTop - headerPad - 12;
          S_target = Math.max(
            S_start,
            Math.min(maxScroll, Math.min(scrollToShowAll, Math.max(S_start, scrollToFirstNew))),
          );
        }
      }

      const travel = Math.max(deltaH, Math.abs(S_target - S_start));
      const duration = Math.round(Math.min(390, Math.max(270, 235 + travel * 0.16)));
      const easeCss =
        getComputedStyle(document.documentElement).getPropertyValue('--ease-panel').trim() ||
        'cubic-bezier(0.22, 1, 0.36, 1)';
      const easeFn = taoHamEasePanel();

      // WAAPI cho các hàng phiên mới lộ ra bên trong khung bo tròn đang lớn dần
      const rowAnims: Animation[] = [];
      for (const [idx, rowEl] of rowRefs.current.entries()) {
        if (idx >= pending.prevCount && idx < pending.prevCount + 12 && typeof rowEl.animate === 'function') {
          const startOp = pending.tuNgatThuGon ? (liveRowOpacityMap.get(idx) ?? 0.35) : 0;
          const startY = pending.tuNgatThuGon ? -6 : -14;
          const stagger = pending.tuNgatThuGon ? 0 : Math.min((idx - pending.prevCount) * 16, 80);
          const anim = rowEl.animate(
            [
              { opacity: startOp, transform: `translate3d(0, ${startY}px, 0)` },
              { opacity: 1, transform: 'translate3d(0, 0, 0)' },
            ],
            {
              duration: Math.round(duration * 0.85),
              delay: stagger,
              easing: easeCss,
              fill: 'backwards',
            },
          );
          rowAnims.push(anim);
        }
      }

      const state: SessionMotionState = {
        rafId: 0,
        mode: 'expand',
        liveCardH: H_start,
        userScrolled: false,
        rowAnims,
        removeListeners: () => {},
      };

      if (scroller) {
        const markUserScroll = () => {
          state.userScrolled = true;
        };
        scroller.addEventListener('wheel', markUserScroll, { passive: true });
        scroller.addEventListener('touchstart', markUserScroll, { passive: true });
        state.removeListeners = () => {
          scroller.removeEventListener('wheel', markUserScroll);
          scroller.removeEventListener('touchstart', markUserScroll);
        };
      }

      const applyFrame = (p: number) => {
        const curH = H_start + (H_new - H_start) * p;
        const clipB = Math.max(0, H_new - curH);
        cardEl.style.clipPath =
          clipB > 0.25 ? `inset(0px 0px ${clipB.toFixed(2)}px 0px round 18px)` : '';

        const belowDy = -(H_new - curH);
        if (belowEl) {
          belowEl.style.transform =
            Math.abs(belowDy) > 0.25 ? `translate3d(0, ${belowDy.toFixed(2)}px, 0)` : '';
        }

        if (scroller && !state.userScrolled && Math.abs(S_target - S_start) > 1) {
          scroller.scrollTop = Math.round(S_start + (S_target - S_start) * p);
        }
        const curS = scroller ? scroller.scrollTop : 0;

        if (pillWrapEl) {
          const stickyFloor = V - pillStickyBottom - pillH;
          const cssStickyY = Math.min(naturalPillLayoutTop - curS, stickyFloor);
          const desiredY = Math.min(cardTopInContent + curH - pillOverlap - curS, stickyFloor);
          const pillDy = desiredY - cssStickyY;
          pillWrapEl.style.transform =
            Math.abs(pillDy) > 0.25 ? `translate3d(0, ${pillDy.toFixed(2)}px, 0)` : '';
        }

        state.liveCardH = curH;
      };

      // Chốt khung hình 0 đồng bộ ngay trước paint → 0.00px nhảy vị trí
      applyFrame(0);
      motionRef.current = state;

      const t0 = performance.now();
      const step = (now: number) => {
        if (motionRef.current !== state) return;
        const u = Math.min(1, Math.max(0, (now - t0) / duration));
        const p = easeFn(u);
        applyFrame(p);
        if (u < 1) {
          state.rafId = window.requestAnimationFrame(step);
        } else {
          state.removeListeners();
          motionRef.current = null;
          xoaStyleInlineChuyenDong();
        }
      };
      state.rafId = window.requestAnimationFrame(step);
    },
    [chayFlipNoiDungNutChinh, huyChuyenDongPhien, xoaStyleInlineChuyenDong],
  );

  useLayoutEffect(() => {
    if (pendingCollapseCleanRef.current) {
      pendingCollapseCleanRef.current = false;
      huyChuyenDongPhien(true);
      const prevMainLeft = pendingMainFlipLeftRef.current;
      pendingMainFlipLeftRef.current = null;
      chayFlipNoiDungNutChinh(prevMainLeft);
      return;
    }

    if (pendingMainFlipLeftRef.current !== null && !pendingExpandRef.current) {
      const prevMainLeft = pendingMainFlipLeftRef.current;
      pendingMainFlipLeftRef.current = null;
      chayFlipNoiDungNutChinh(prevMainLeft);
    }

    const pending = pendingExpandRef.current;
    if (!pending) return;
    pendingExpandRef.current = null;
    khoiChayMoRongDongBo(pending);
  }, [
    soPhienKhacHienThi,
    dangThuGon,
    chayFlipNoiDungNutChinh,
    huyChuyenDongPhien,
    khoiChayMoRongDongBo,
  ]);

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
        err instanceof Error ? err.message : 'Chưa thể đăng xuất thiết bị này. Vui lòng thử lại.',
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
        throw new Error('Chưa thể đăng xuất các thiết bị khác.\nVui lòng thử lại sau ít phút.');
      }
      return { thanhCong, thatBai, biGioiHanTocDo };
    },
    onSuccess: ({ thanhCong, thatBai, biGioiHanTocDo }) => {
      huyChuyenDongPhien(true);
      setMoXacNhanThuHoiTatCa(false);
      setDangThuGon(false);
      setSoPhienKhacHienThi(SO_PHIEN_KHAC_MAC_DINH);
      if (thatBai > 0) {
        toast.warning(`Đã đăng xuất ${dinhDangSo(thanhCong)} thiết bị.`, {
          description: biGioiHanTocDo
            ? `Còn ${dinhDangSo(thatBai)} phiên chưa xử lý do giới hạn tốc độ. Thử lại sau 1 phút.`
            : `Còn ${dinhDangSo(thatBai)} phiên chưa xử lý được.`,
        });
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
          : 'Chưa thể đăng xuất các thiết bị khác. Vui lòng thử lại.',
      );
    },
  });

  const dangThuHoiBatKy = thuHoiMutation.isPending || thuHoiTatCaKhacMutation.isPending;

  if (phienQuery.isLoading) {
    return (
      <section aria-label="Thiết bị này" className="space-y-1.5">
        <p className="px-3 text-[length:var(--text-label)] font-semibold leading-snug text-[var(--primary)]">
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
        <div className="space-y-2.5 bg-[var(--bg-settings-cell)] p-3.5 text-[length:var(--text-caption)] text-[var(--text-primary)]">
          <div className="space-y-0.5">
            <p className="font-medium leading-snug">Chưa tải được danh sách phiên đăng nhập.</p>
            <p className="leading-relaxed opacity-75">Nhấn &ldquo;Thử lại&rdquo; để tải lại dữ liệu.</p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void phienQuery.refetch()}
            className="h-8 min-h-[36px] px-2.5 text-[length:var(--text-caption)]"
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
        <div className="bg-[var(--bg-settings-cell)] p-3.5 text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-75">
          Chưa có phiên đăng nhập hoạt động.
        </div>
      </NhomNganCaiDat>
    );
  }

  const phienHienTai = danhSach.filter((p) => p.laPhienHienTai);
  const phienKhac = danhSach.filter((p) => !p.laPhienHienTai);
  const phienKhacHienThi = phienKhac.slice(0, soPhienKhacHienThi);
  const soPhienConLai = Math.max(0, phienKhac.length - phienKhacHienThi.length);
  const daMoRong =
    soPhienKhacHienThi > SO_PHIEN_KHAC_MAC_DINH && phienKhac.length > SO_PHIEN_KHAC_MAC_DINH;
  const coNutNoi = soPhienConLai > 0 || daMoRong;
  const hienThiThuGon = soPhienConLai === 0 && !dangThuGon;
  const hienThiNutLenPhu = soPhienConLai > 0 && daMoRong && !dangThuGon;

  function giamChuyenDong(): boolean {
    if (typeof window === 'undefined') return false;
    return (
      document.documentElement.dataset.uiLevel === '0' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }

  function moThemPhien(btn: HTMLButtonElement) {
    const scroller = btn.closest<HTMLElement>('.mac-scroll-clean');
    const giam = giamChuyenDong();

    // Ngắt giữa nhịp đang thu gọn → nối đà mở ngược ra ngay từ chiều cao sống hiện tại
    if (dangThuGon) {
      const liveH = motionRef.current?.liveCardH ?? cardRef.current?.offsetHeight ?? 0;
      const prevMainLeft = mainContentRef.current?.getBoundingClientRect().left ?? null;
      const prevScrollTop = scroller?.scrollTop ?? 0;
      pendingCollapseCleanRef.current = false;
      huyChuyenDongPhien(false);
      if (giam) {
        xoaStyleInlineChuyenDong();
        setDangThuGon(false);
        return;
      }
      pendingExpandRef.current = {
        prevVisibleCardH: liveH,
        prevCount: SO_PHIEN_KHAC_MAC_DINH,
        prevScrollTop,
        prevMainLeft,
        scroller,
        tuNgatThuGon: true,
      };
      setDangThuGon(false);
      return;
    }

    const nextCount = Math.min(phienKhac.length, soPhienKhacHienThi + BUOC_TAI_THEM_PHIEN);
    if (nextCount <= soPhienKhacHienThi) return;

    if (giam) {
      huyChuyenDongPhien(true);
      setSoPhienKhacHienThi(nextCount);
      return;
    }

    const liveH = motionRef.current?.liveCardH ?? cardRef.current?.offsetHeight ?? 0;
    const prevMainLeft = mainContentRef.current?.getBoundingClientRect().left ?? null;
    const prevScrollTop = scroller?.scrollTop ?? 0;
    pendingExpandRef.current = {
      prevVisibleCardH: liveH,
      prevCount: soPhienKhacHienThi,
      prevScrollTop,
      prevMainLeft,
      scroller,
    };
    setSoPhienKhacHienThi(nextCount);
  }

  function thuGonVaLenDau(btn: HTMLButtonElement) {
    const scroller = btn.closest<HTMLElement>('.mac-scroll-clean');
    const giam = giamChuyenDong();
    const cardEl = cardRef.current;
    const belowEl = belowRef.current;
    const pillWrapEl = pillWrapRef.current;

    if (giam || !cardEl) {
      huyChuyenDongPhien(true);
      setDangThuGon(false);
      setSoPhienKhacHienThi(SO_PHIEN_KHAC_MAC_DINH);
      scroller?.scrollTo({ top: 0, behavior: 'auto' });
      return;
    }

    const H_full = cardEl.offsetHeight;
    const H_start = motionRef.current ? motionRef.current.liveCardH : H_full;
    const lastKeptRow = rowRefs.current.get(SO_PHIEN_KHAC_MAC_DINH - 1);
    const cardPadBottom = Number.parseFloat(getComputedStyle(cardEl).paddingBottom) || 28;
    const H_target = lastKeptRow
      ? Math.min(
          H_full,
          lastKeptRow.getBoundingClientRect().bottom -
            cardEl.getBoundingClientRect().top +
            cardPadBottom,
        )
      : H_full;

    const S_start = scroller?.scrollTop ?? 0;
    const deltaH = Math.max(0, H_start - H_target);

    if (deltaH <= 1 && S_start <= 1) {
      huyChuyenDongPhien(true);
      setDangThuGon(false);
      setSoPhienKhacHienThi(SO_PHIEN_KHAC_MAC_DINH);
      return;
    }

    const prevMainLeft = mainContentRef.current?.getBoundingClientRect().left ?? null;
    pendingExpandRef.current = null;
    pendingCollapseCleanRef.current = false;
    huyChuyenDongPhien(true);

    // Đọc tọa độ nền khi danh sách vẫn giữ đủ hàng → không bị trình duyệt clamp scrollTop giữa chừng
    const scrollerRect = scroller?.getBoundingClientRect() ?? null;
    const cardRect = cardEl.getBoundingClientRect();
    const V = scroller?.clientHeight ?? window.innerHeight;
    const cardTopInContent =
      scroller && scrollerRect ? cardRect.top - scrollerRect.top + S_start : cardRect.top;
    const pillH = pillWrapEl?.offsetHeight ?? 0;
    const pillStickyBottom = pillWrapEl
      ? Number.parseFloat(getComputedStyle(pillWrapEl).bottom) || 0
      : 0;
    const pillOverlap = pillWrapEl
      ? Math.abs(Number.parseFloat(getComputedStyle(pillWrapEl).marginTop) || 20)
      : 20;
    const naturalPillLayoutTop = cardTopInContent + H_full - pillOverlap;

    const travel = Math.max(deltaH, S_start);
    const duration = Math.round(Math.min(380, Math.max(270, 235 + travel * 0.15)));
    const easeCss =
      getComputedStyle(document.documentElement).getPropertyValue('--ease-panel').trim() ||
      'cubic-bezier(0.22, 1, 0.36, 1)';
    const easeFn = taoHamEasePanel();

    // Làm dịu nhẹ các hàng đang thu lại khi mép dưới bo tròn 18px cuộn lên (0 khoảng trắng trống rỗng)
    const rowAnims: Animation[] = [];
    for (const [idx, rowEl] of rowRefs.current.entries()) {
      if (idx >= SO_PHIEN_KHAC_MAC_DINH && typeof rowEl.animate === 'function') {
        const anim = rowEl.animate(
          [
            { opacity: 1, transform: 'translate3d(0, 0, 0)' },
            { opacity: 0.2, transform: 'translate3d(0, -8px, 0)' },
          ],
          { duration, easing: easeCss, fill: 'forwards' },
        );
        rowAnims.push(anim);
      }
    }

    const state: SessionMotionState = {
      rafId: 0,
      mode: 'collapse',
      liveCardH: H_start,
      userScrolled: false,
      rowAnims,
      removeListeners: () => {},
    };

    if (scroller) {
      const markUserScroll = () => {
        state.userScrolled = true;
      };
      scroller.addEventListener('wheel', markUserScroll, { passive: true });
      scroller.addEventListener('touchstart', markUserScroll, { passive: true });
      state.removeListeners = () => {
        scroller.removeEventListener('wheel', markUserScroll);
        scroller.removeEventListener('touchstart', markUserScroll);
      };
    }

    const applyCollapseFrame = (p: number) => {
      const curH = H_start - (H_start - H_target) * p;
      const clipB = Math.max(0, H_full - curH);
      cardEl.style.clipPath =
        clipB > 0.25 ? `inset(0px 0px ${clipB.toFixed(2)}px 0px round 18px)` : '';

      const belowDy = -(H_full - curH);
      if (belowEl) {
        belowEl.style.transform =
          Math.abs(belowDy) > 0.25 ? `translate3d(0, ${belowDy.toFixed(2)}px, 0)` : '';
      }

      if (scroller && !state.userScrolled && S_start > 1) {
        scroller.scrollTop = Math.round(S_start * (1 - p));
      }
      const curS = scroller ? scroller.scrollTop : 0;

      if (pillWrapEl) {
        const stickyFloor = V - pillStickyBottom - pillH;
        const cssStickyY = Math.min(naturalPillLayoutTop - curS, stickyFloor);
        const desiredY = Math.min(cardTopInContent + curH - pillOverlap - curS, stickyFloor);
        const pillDy = desiredY - cssStickyY;
        pillWrapEl.style.transform =
          Math.abs(pillDy) > 0.25 ? `translate3d(0, ${pillDy.toFixed(2)}px, 0)` : '';
      }

      state.liveCardH = curH;
    };

    pendingMainFlipLeftRef.current = prevMainLeft;
    setDangThuGon(true);
    applyCollapseFrame(0);
    motionRef.current = state;

    const t0 = performance.now();
    const step = (now: number) => {
      if (motionRef.current !== state) return;
      const u = Math.min(1, Math.max(0, (now - t0) / duration));
      const p = easeFn(u);
      applyCollapseFrame(p);
      if (u < 1) {
        state.rafId = window.requestAnimationFrame(step);
      } else {
        applyCollapseFrame(1);
        state.removeListeners();
        motionRef.current = null;
        pendingCollapseCleanRef.current = true;
        setDangThuGon(false);
        setSoPhienKhacHienThi(SO_PHIEN_KHAC_MAC_DINH);
      }
    };
    state.rafId = window.requestAnimationFrame(step);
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
          <p className="px-3 text-[length:var(--text-label)] font-semibold leading-snug text-[var(--primary)]">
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
                className="mac-btn-glass-press flex min-h-[44px] w-full items-center gap-3 rounded-[12px] px-2.5 py-2 text-left text-[14px] font-medium text-[var(--error)] transition-[background-color,transform] duration-[var(--duration-fast)] ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--error-soft)] focus-visible:outline-none focus-visible:shadow-[var(--shadow-focus-inset)] disabled:pointer-events-none disabled:opacity-55 cursor-pointer"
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
          <p className="px-3 text-[length:var(--text-label)] font-semibold leading-snug text-[var(--primary)]">
            Phiên đang hoạt động
          </p>
          <div
            ref={cardRef}
            className={cn(
              'space-y-0.5 rounded-[18px] bg-[var(--bg-settings-cell)] p-1.5',
              coNutNoi && 'pb-7',
            )}
          >
            {phienKhacHienThi.map((p, idx) => {
              const laPhanThuGon = dangThuGon && idx >= SO_PHIEN_KHAC_MAC_DINH;
              return (
                <MucPhienDangNhap
                  key={p.id}
                  phien={p}
                  dangThuHoi={dangThuHoiBatKy}
                  onThuHoi={setPhienCanThuHoi}
                  dangThuGon={laPhanThuGon}
                  itemRef={(el) => {
                    if (el) rowRefs.current.set(idx, el);
                    else rowRefs.current.delete(idx);
                  }}
                />
              );
            })}
          </div>
        </section>
      ) : (
        <p className="px-3 text-[length:var(--text-caption)] leading-relaxed text-[var(--text-primary)] opacity-65">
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
                if (!hienThiThuGon) {
                  moThemPhien(e.currentTarget);
                } else {
                  thuGonVaLenDau(e.currentTarget);
                }
              }}
              className="mac-floating-more-btn mac-floating-more-main inline-flex min-h-[44px] md:min-h-[40px] items-center justify-center first:rounded-l-full last:rounded-r-full px-4 text-[length:var(--text-label)] font-medium text-[var(--primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--primary-soft)] cursor-pointer"
            >
              <span ref={mainContentRef} className="inline-flex items-center gap-1.5">
                <span>{hienThiThuGon ? 'Thu gọn' : 'Xem thêm'}</span>
                <span className="mac-arrow-slot" aria-hidden="true">
                  <span
                    data-up={hienThiThuGon ? 'true' : 'false'}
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
            {hienThiNutLenPhu ? (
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

      <div ref={belowRef} className="relative z-[1]">
        <TheTuDongDangXuatPhienCu
          hanHienTai={nguoiDung.hanKhongHoatDongPhienNgay}
          onDaThuHoiPhienCu={() => void phienQuery.refetch()}
        />
      </div>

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
                ? `Thiết bị (${thongTinCanThuHoi.ipHienThi}) sẽ bị đăng xuất ngay.`
                : 'Thiết bị này sẽ bị đăng xuất ngay.'
            }
            nhanXacNhan="Đăng xuất"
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
            tieuDe={`Đăng xuất ${dinhDangSo(phienKhac.length)} thiết bị khác?`}
            moTa="Chỉ giữ lại phiên trên thiết bị này."
            nhanXacNhan="Đăng xuất hết"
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
      {
        nhomKey: string;
        tenNhom: string;
        items: Array<{ maQuyen: string; tenQuyen: string; dangPhatTrien: boolean }>;
      }
    >();
    for (const ma of nguoiDung.quyen ?? []) {
      const meta = layThongTinQuyenHienThi(ma);
      const item = { maQuyen: ma, tenQuyen: meta.tenQuyen, dangPhatTrien: meta.dangPhatTrien };
      const existing = map.get(meta.nhomQuyen);
      if (existing) {
        existing.items.push(item);
      } else {
        map.set(meta.nhomQuyen, {
          nhomKey: meta.nhomQuyen,
          tenNhom: meta.tenNhomQuyen,
          items: [item],
        });
      }
    }
    return [...map.values()]
      .map((nhom) => ({
        ...nhom,
        items: [...nhom.items].sort((a, b) => soSanhThuTuQuyen(a.maQuyen, b.maQuyen)),
      }))
      .sort((a, b) => {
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

      {/* Thanh tiêu đề khung trượt trái: đồng nhất nút tròn 40×40px (←, ✎, ⋮, ×) cùng nền hover --nav-icon-bg-hover */}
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
              man === 'goc' ? 'pl-0.5 text-[length:var(--text-dialog-title)]' : 'text-[length:var(--text-dialog-title)]',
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
                className="mt-3.5 max-w-full text-[length:var(--text-section-title)] font-semibold leading-snug tracking-[-0.02em] text-[var(--text-primary)] text-balance [overflow-wrap:anywhere]"
              >
                {nguoiDung.hoTen}
              </p>
              <p className="mt-0.5 max-w-full truncate text-[length:var(--text-label)] leading-snug text-[var(--text-primary)] opacity-60">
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
                    <span className="whitespace-nowrap text-[length:var(--text-label)] font-normal leading-snug tabular-nums text-[var(--text-primary)] opacity-60">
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
                        'whitespace-nowrap text-[length:var(--text-label)] font-medium leading-snug',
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
                className="mt-3 max-w-full text-[length:var(--text-dialog-title)] font-semibold leading-snug tracking-[-0.02em] text-[var(--text-primary)] text-balance [overflow-wrap:anywhere]"
              >
                {nguoiDung.hoTen}
              </p>
              <p className="mt-0.5 max-w-full truncate text-[length:var(--text-label)] leading-snug text-[var(--text-primary)] opacity-60">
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
                    className="flex items-start justify-between gap-2.5 bg-[var(--bg-settings-cell)] px-3.5 py-3 text-[length:var(--text-label)]"
                  >
                    <div className="min-w-0 [overflow-wrap:anywhere]">
                      <p className="font-medium text-[var(--text-primary)]">
                        {chuanHoaTenQuyen(qr.tenQuyen, qr.maQuyen)}
                      </p>
                      {qr.lyDo ? (
                        <p className="mt-0.5 text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-65">
                          {qr.lyDo}
                        </p>
                      ) : null}
                    </div>
                    <span
                      className={cn(
                        'shrink-0 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[length:var(--text-caption)] font-medium',
                        qr.cheDo === CHE_DO_QUYEN_RIENG.CAP_THEM
                          ? 'bg-[var(--success-soft)] text-[var(--success)]'
                          : 'bg-[var(--error-soft)] text-[var(--error)]',
                      )}
                    >
                      {qr.cheDo === CHE_DO_QUYEN_RIENG.CAP_THEM ? '+ Cấp thêm' : '− Thu hồi'}
                    </span>
                  </div>
                ))}
              </NhomNganCaiDat>
            ) : null}

            {nhomQuyenHieuLuc.length === 0 ? (
              <NhomNganCaiDat>
                <div className="whitespace-pre-line bg-[var(--bg-settings-cell)] p-3.5 text-[length:var(--text-label)] leading-relaxed text-[var(--text-primary)] opacity-75">
                  {'Chưa có quyền nghiệp vụ.\nLiên hệ Quản trị viên để được cấp quyền.'}
                </div>
              </NhomNganCaiDat>
            ) : (
              <NhomNganCaiDat tieuDe={`Danh mục quyền (${dinhDangSo(nguoiDung.quyen.length)})`}>
                {nhomQuyenHieuLuc.map((nhom) => {
                  const GroupIcon = ICON_NHOM_QUYEN[nhom.nhomKey] ?? KeyRound;
                  const caNhomDangPhatTrien = nhom.items.every((item) => item.dangPhatTrien);
                  return (
                    <div key={nhom.nhomKey} className="space-y-2 bg-[var(--bg-settings-cell)] p-3.5">
                      <div className="flex items-center justify-between gap-2 text-[length:var(--text-label)] font-medium text-[var(--text-primary)]">
                        <span className="flex min-w-0 items-center gap-2">
                          <GroupIcon className="h-4 w-4 shrink-0 opacity-80" aria-hidden="true" />
                          <span className="truncate">{nhom.tenNhom}</span>
                          {caNhomDangPhatTrien ? (
                            <span
                              title="Phân hệ này đang phát triển; quyền đã cấp sẽ tự động có hiệu lực khi tính năng ra mắt."
                              className="shrink-0 whitespace-nowrap rounded-full bg-[var(--warning-soft)] px-2 py-0.5 text-[length:var(--text-caption)] font-medium text-[var(--warning)]"
                            >
                              Đang phát triển
                            </span>
                          ) : null}
                        </span>
                        <span className="shrink-0 text-[length:var(--text-caption)] font-medium tabular-nums text-[var(--text-primary)] opacity-55">
                          {dinhDangSo(nhom.items.length)}
                        </span>
                      </div>
                      <ul className="space-y-1.5">
                        {nhom.items.map((item) => (
                          <li
                            key={item.maQuyen}
                            className="flex items-start gap-2 text-[length:var(--text-label)] leading-snug text-[var(--text-primary)]"
                          >
                            <Check
                              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--primary)]"
                              strokeWidth={2.4}
                              aria-hidden="true"
                            />
                            <span className="flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-0.5">
                              <span className="opacity-85 [overflow-wrap:anywhere]">
                                {item.tenQuyen}
                              </span>
                              {!caNhomDangPhatTrien && item.dangPhatTrien ? (
                                <span
                                  title="Tính năng này đang phát triển; quyền đã cấp sẽ tự động có hiệu lực khi ra mắt."
                                  className="shrink-0 whitespace-nowrap rounded-full bg-[var(--warning-soft)] px-2 py-0.5 text-[length:var(--text-caption)] font-medium text-[var(--warning)]"
                                >
                                  Đang phát triển
                                </span>
                              ) : null}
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

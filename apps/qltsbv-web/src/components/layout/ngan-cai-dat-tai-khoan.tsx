'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import {
  CHE_DO_QUYEN_RIENG,
  type KetQuaDoiMatKhau,
  type NguoiDungHienTai,
} from '@qltsbv/types';
import {
  capNhatHoSoCaNhanSchema,
  doiMatKhauSchema,
  xacNhanMfaSchema,
} from '@qltsbv/validation';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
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
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Boxes,
  BriefcaseBusiness,
  CameraPlus,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleMinus,
  Eye,
  EyeOff,
  FileSpreadsheet,
  Hospital,
  Keyboard,
  KeyRound,
  Blend,
  LayoutDashboard,
  Loader2,
  Lock,
  LogOut,
  Mail,
  Monitor,
  MonitorSmartphone,
  Moon,
  MoreVertical,
  PanelRight,
  Pencil,
  Phone,
  QrCode,
  Search,
  ServerCog,
  ShieldCheck,
  SlidersHorizontal,
  UserCheck,
  UserPlus,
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
import { SkeletonRegion } from '@/components/ui/skeleton-patterns';
import { AnimatedErrorBanner } from '@/components/ui/form-section';
import { Input } from '@/components/ui/input';
import { OtpInput } from '@/components/ui/otp-input';
import { MacFluidDisclosure, MacFluidSwap } from '@/components/ui/mac-fluid-disclosure';
import {
  SegmentedCardGroup,
  lopThePhanDoan,
} from '@/components/ui/segmented-card-group';
import { taoHamEasePanel } from '@/components/ui/tab-transition-stage';
import {
  BoChonBieuTuong,
  BoChonHieuUngGiaoDien,
  BoChonKinhHopThoai,
} from './bo-chon-giao-dien';
import {
  KhoiThietLapMfaQr,
  layMfaSetupDangCho,
  luuMfaSetupDangCho,
  taoAnhQrMfa,
  xoaMfaSetupDangCho,
  type DuLieuThietLapMfa,
} from './khoi-thiet-lap-mfa-qr';
import { TheTuDongDangXuatPhienCu } from './the-tu-dong-dang-xuat-phien-cu';
import { useHienSauTaiLanh } from '@/hooks/use-hien-sau-tai-lanh';
import { NGUOI_DUNG_QUERY_KEY, useNguoiDungHienTai } from '@/hooks/use-nguoi-dung-hien-tai';
import { phatDongBoTaiKhoanLienTab, useTaiKhoanPhien } from '@/hooks/use-tai-khoan-phien';
import { goiApi } from '@/lib/api-client';
import { xoaCookiePhienClient } from '@/lib/remember-login';
import { dinhDangNgayGio, dinhDangSo } from '@/lib/format';
import {
  CAP_ICON_THIET_BI_PHIEN,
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
  NHAN_KIEU_KINH_HOP_THOAI,
  useGiaoDienStore,
} from '@/stores/giao-dien.store';

export type ManCaiDatSidebar =
  | 'goc'
  | 'thong-tin'
  | 'chinh-sua'
  | 'quyen'
  | 'bao-mat'
  | 'email'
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
  'bao-mat': 'Riêng tư và Bảo mật',
  email: 'Email',
  'mat-khau': 'Đổi mật khẩu',
  mfa: 'Xác thực 2 lớp',
  phien: 'Thiết bị',
  'giao-dien': 'Giao diện',
};

const ICON_NHOM_QUYEN: Record<string, ComponentType<MacIconProps>> = {
  tong_quan: LayoutDashboard,
  dich_vu_cntt: BriefcaseBusiness,
  tai_san: Boxes,
  may_tinh: Monitor,
  thiet_bi_cntt: ServerCog,
  khoa_phong: Hospital,
  van_hanh: Wrench,
  kiem_ke: QrCode,
  bao_cao: FileSpreadsheet,
  quan_tri: ShieldCheck,
};

function boDauTimCaiDat(str: string): string {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
}

function datBienClipCaiDat(el: HTMLElement | null, pillWidth: number): void {
  if (!el) return;
  const clamped = Math.max(44, Math.min(200, Math.round(pillWidth)));
  el.style.setProperty('--tg-search-clip-left', `calc(100% - ${clamped}px)`);
}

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
        <img
          src={anhDaiDien}
          alt=""
          decoding="async"
          draggable={false}
          className="h-full w-full object-cover"
        />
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
function LoiTruongNganCaiDat({
  id,
  loi,
  className,
}: {
  id?: string;
  loi?: string;
  className?: string;
}) {
  const [textLuu, setTextLuu] = useState(loi ?? '');
  if (loi && loi !== textLuu) {
    setTextLuu(loi);
  }
  const noiDung = loi ?? textLuu;
  return (
    <MacFluidDisclosure
      open={Boolean(loi)}
      clipRadius="0px"
      openDurationMs={210}
      closeDurationMs={165}
      className={className}
      contentClassName="pt-1.5"
    >
      <p
        id={id}
        role={loi ? 'alert' : undefined}
        aria-live="polite"
        className="text-[length:var(--text-caption)] font-medium leading-5 text-[var(--error)]"
      >
        {noiDung}
      </p>
    </MacFluidDisclosure>
  );
}

const doiMatKhauNganSchema = doiMatKhauSchema
  .extend({
    matKhauHienTai: z
      .string()
      .min(1, 'Vui lòng nhập mật khẩu hiện tại')
      .min(6, 'Mật khẩu hiện tại phải có ít nhất 6 ký tự'),
    xacNhanMatKhauMoi: z.string().min(1, 'Vui lòng nhập lại mật khẩu mới'),
  })
  .refine((d) => d.matKhauMoi !== d.matKhauHienTai, {
    path: ['matKhauMoi'],
    message: 'Mật khẩu mới phải khác mật khẩu hiện tại',
  })
  .refine((d) => d.matKhauMoi === d.xacNhanMatKhauMoi, {
    path: ['xacNhanMatKhauMoi'],
    message: 'Mật khẩu nhập lại chưa khớp',
  });

type DoiMatKhauNganValues = z.infer<typeof doiMatKhauNganSchema>;

function NhomNganCaiDat({
  tieuDe,
  role,
  children,
  className,
}: {
  tieuDe?: string;
  role?: 'radiogroup';
  children: ReactNode;
  className?: string;
}) {
  return (
    <SegmentedCardGroup
      tieuDe={tieuDe}
      role={role}
      tgSettingsGroup
      className={className}
      headingClassName="px-3.5 text-[13px] font-medium text-[var(--text-primary)] opacity-75 lg:px-[var(--seg-heading-px)] lg:text-[length:var(--seg-heading-size)] lg:font-semibold lg:text-[var(--primary)] lg:opacity-100"
    >
      {children}
    </SegmentedCardGroup>
  );
}

function MucNganBam({
  icon: Icon,
  tienTo,
  nhan,
  phuDe,
  daDongPhuDe = false,
  hauTo,
  tone = 'default',
  disabled = false,
  role,
  ariaChecked,
  ariaLabel,
  onClick,
  onMouseEnter,
  onPointerDown,
}: {
  icon?: ComponentType<MacIconProps>;
  tienTo?: ReactNode;
  nhan: string;
  phuDe?: ReactNode;
  daDongPhuDe?: boolean;
  hauTo?: ReactNode;
  tone?: 'default' | 'primary' | 'danger';
  disabled?: boolean;
  role?: 'switch' | 'radio';
  ariaChecked?: boolean;
  ariaLabel?: string;
  onClick: () => void;
  onMouseEnter?: () => void;
  onPointerDown?: () => void;
}) {
  const toneClass =
    tone === 'danger'
      ? 'text-[var(--error)]'
      : tone === 'primary'
        ? 'text-[var(--primary)]'
        : 'text-[var(--text-primary)]';
  const iconToneClass =
    tone === 'danger'
      ? 'text-[var(--error)]'
      : tone === 'primary'
        ? 'text-[var(--primary)]'
        : 'text-[var(--text-primary)]';

  return (
    <button
      type="button"
      data-ripple={disabled ? undefined : 'true'}
      role={role}
      disabled={disabled}
      aria-checked={ariaChecked}
      aria-label={ariaLabel}
      onClick={onClick}
      onMouseEnter={onMouseEnter}
      onPointerDown={onPointerDown}
      className={cn(
        'mac-btn-glass-press flex min-h-[var(--seg-card-min-h)] w-full items-center gap-3 bg-[var(--bg-settings-cell)] px-[var(--seg-card-px)] py-[var(--seg-card-py)] text-left transition-[background-color,transform,opacity] duration-[var(--duration-fast)] ease-[var(--ease-out)] focus-visible:outline-none focus-visible:shadow-[var(--shadow-focus-inset)]',
        toneClass,
        disabled
          ? 'cursor-not-allowed opacity-55'
          : 'cursor-pointer [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-settings-cell-hover)]',
      )}
    >
      {tienTo ? (
        <span aria-hidden="true" className="inline-flex shrink-0 items-center justify-center">
          {tienTo}
        </span>
      ) : Icon ? (
        <Icon className={cn('h-[18px] w-[18px] shrink-0', iconToneClass)} aria-hidden="true" />
      ) : null}
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[length:var(--text-body)] font-medium leading-snug">{nhan}</span>
        {phuDe ? (
          <span
            className={cn(
              'mt-0.5 block text-[length:var(--text-caption)] font-normal leading-snug text-[var(--text-primary)] opacity-75',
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
    <div className={lopThePhanDoan('settings')}>
      <p className="text-[length:var(--seg-card-label-size)] font-normal leading-snug text-[var(--text-primary)] opacity-75">
        {nhan}
      </p>
      <div
        className={cn(
          'mt-0.5 text-[length:var(--seg-card-text-size)] font-medium leading-snug text-[var(--text-primary)] [overflow-wrap:anywhere]',
          mono && 'font-mono text-[length:var(--seg-card-label-size)] sm:text-[length:var(--seg-card-text-size)]',
        )}
      >
        {giaTri}
      </div>
    </div>
  );
}

const emailFormSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'Vui lòng nhập địa chỉ email')
    .email('Địa chỉ email không hợp lệ')
    .max(160, 'Địa chỉ email tối đa 160 ký tự'),
});
type EmailFormValues = z.infer<typeof emailFormSchema>;

const hoSoFormSchema = capNhatHoSoCaNhanSchema
  .pick({
    hoTen: true,
    chucDanh: true,
    soDienThoai: true,
  })
  .extend({
    email: emailFormSchema.shape.email,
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
      email: nguoiDung.email,
      chucDanh: nguoiDung.chucDanh ?? '',
      soDienThoai: nguoiDung.soDienThoai ?? '',
    },
  });

  const hoTenField = form.register('hoTen');
  const emailField = form.register('email');
  const chucDanhField = form.register('chucDanh');
  const sdtField = form.register('soDienThoai');

  const hoTenId = `${idPrefix}-ho-ten`;
  const emailId = `${idPrefix}-email`;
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
    const emailMoi = vals.email.trim().toLowerCase();
    const emailDaDoi = emailMoi !== nguoiDung.email.toLowerCase();
    const chucDanhMoi = vals.chucDanh?.trim() || null;
    const sdtMoi = vals.soDienThoai?.trim() || null;
    const coThayDoiTruong =
      hoTenMoi !== nguoiDung.hoTen ||
      emailDaDoi ||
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
          ...(emailDaDoi ? { email: emailMoi } : {}),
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
      const msg =
        err instanceof Error
          ? err.message
          : 'Chưa thể lưu thay đổi hồ sơ. Vui lòng kiểm tra thông tin và thử lại.';
      if (msg.toLowerCase().includes('email')) {
        form.setError('email', { message: msg });
        form.setFocus('email');
      } else {
        toast.error(msg);
      }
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
            else if (errs.email) form.setFocus('email');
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

        <LoiTruongNganCaiDat loi={loiAnh ?? undefined} className="text-center" />
      </div>

      <NhomNganCaiDat tieuDe="Thông tin cá nhân">
        <div
          data-disclosure-card="true"
          className="space-y-1.5 bg-[var(--bg-settings-cell)] p-3.5"
        >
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
            className="text-[length:var(--text-label)]"
            {...hoTenField}
            onChange={(e) => {
              if (form.formState.errors.hoTen) form.clearErrors('hoTen');
              void hoTenField.onChange(e);
            }}
          />
          <LoiTruongNganCaiDat
            id={`${hoTenId}-err`}
            loi={form.formState.errors.hoTen?.message}
          />
        </div>

        <div
          data-disclosure-card="true"
          className="space-y-1.5 bg-[var(--bg-settings-cell)] p-3.5"
        >
          <label
            htmlFor={emailId}
            className="block text-[length:var(--text-label)] font-medium text-[var(--text-primary)] opacity-85"
          >
            Email <span className="text-[var(--error)]">*</span>
          </label>
          <Input
            id={emailId}
            type="email"
            inputMode="email"
            autoComplete="email"
            maxLength={160}
            placeholder="Ví dụ: nguyenvana@gmail.com"
            aria-invalid={Boolean(form.formState.errors.email) || undefined}
            aria-describedby={form.formState.errors.email ? `${emailId}-err` : undefined}
            className="text-[length:var(--text-label)]"
            {...emailField}
            onChange={(e) => {
              if (form.formState.errors.email) form.clearErrors('email');
              void emailField.onChange(e);
            }}
          />
          <LoiTruongNganCaiDat
            id={`${emailId}-err`}
            loi={form.formState.errors.email?.message}
          />
        </div>

        <div
          data-disclosure-card="true"
          className="space-y-1.5 bg-[var(--bg-settings-cell)] p-3.5"
        >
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
            placeholder="Ví dụ: Kỹ sư CNTT, Điều dưỡng trưởng..."
            aria-invalid={Boolean(form.formState.errors.chucDanh) || undefined}
            aria-describedby={form.formState.errors.chucDanh ? `${chucDanhId}-err` : undefined}
            className="text-[length:var(--text-label)]"
            {...chucDanhField}
            onChange={(e) => {
              if (form.formState.errors.chucDanh) form.clearErrors('chucDanh');
              void chucDanhField.onChange(e);
            }}
          />
          <LoiTruongNganCaiDat
            id={`${chucDanhId}-err`}
            loi={form.formState.errors.chucDanh?.message}
          />
        </div>

        <div
          data-disclosure-card="true"
          className="space-y-1.5 bg-[var(--bg-settings-cell)] p-3.5"
        >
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
            placeholder="Ví dụ: 0912 345 678"
            aria-invalid={Boolean(form.formState.errors.soDienThoai) || undefined}
            aria-describedby={form.formState.errors.soDienThoai ? `${sdtId}-err` : undefined}
            className="font-mono text-[length:var(--text-label)] placeholder:font-sans"
            {...sdtField}
            onChange={(e) => {
              if (form.formState.errors.soDienThoai) form.clearErrors('soDienThoai');
              void sdtField.onChange(e);
            }}
          />
          <LoiTruongNganCaiDat
            id={`${sdtId}-err`}
            loi={form.formState.errors.soDienThoai?.message}
          />
        </div>
      </NhomNganCaiDat>

      <div className="space-y-1.5">
        <NhomNganCaiDat tieuDe="Định danh tài khoản">
          <NganThongTinTinh nhan="Tên đăng nhập" giaTri={`@${nguoiDung.tenDangNhap}`} mono />
        </NhomNganCaiDat>
        <p className="px-3 text-[length:var(--text-caption)] leading-snug text-[var(--text-primary)] opacity-75 text-pretty">
          Tên đăng nhập do quản trị viên hệ thống quản lý.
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

function ManCapNhatEmail({
  nguoiDung,
  idPrefix,
  onThanhCong,
}: {
  nguoiDung: NguoiDungHienTai;
  idPrefix: string;
  onThanhCong: () => void;
}) {
  const queryClient = useQueryClient();
  const [dangLuu, setDangLuu] = useState(false);
  const [loiChung, setLoiChung] = useState<string | null>(null);
  const dangLuuRef = useRef(false);

  const form = useForm<EmailFormValues>({
    resolver: zodResolver(emailFormSchema),
    mode: 'onBlur',
    reValidateMode: 'onBlur',
    defaultValues: {
      email: nguoiDung.email,
    },
  });

  const emailField = form.register('email');
  const emailId = `${idPrefix}-bao-mat-email`;

  async function luuEmail(vals: EmailFormValues) {
    if (dangLuuRef.current) return;
    setLoiChung(null);
    const emailMoi = vals.email.trim().toLowerCase();
    if (emailMoi === nguoiDung.email.toLowerCase()) {
      toast.info('Địa chỉ email không thay đổi.');
      return;
    }

    dangLuuRef.current = true;
    setDangLuu(true);
    try {
      await goiApi<NguoiDungHienTai>('/xac-thuc/toi', {
        method: 'PATCH',
        body: JSON.stringify({
          hoTen: nguoiDung.hoTen,
          email: emailMoi,
        }),
      });
      await queryClient.invalidateQueries({ queryKey: NGUOI_DUNG_QUERY_KEY });
      await queryClient.refetchQueries({ queryKey: NGUOI_DUNG_QUERY_KEY });
      toast.success('Đã cập nhật địa chỉ email.');
      onThanhCong();
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Chưa thể cập nhật địa chỉ email. Vui lòng thử lại.';
      if (msg.toLowerCase().includes('email')) {
        form.setError('email', { message: msg });
        form.setFocus('email');
      } else {
        setLoiChung(msg);
      }
    } finally {
      dangLuuRef.current = false;
      setDangLuu(false);
    }
  }

  return (
    <form
      noValidate
      onSubmit={(e) => {
        setLoiChung(null);
        void form.handleSubmit(
          (vals) => void luuEmail(vals),
          (errs) => {
            if (errs.email) form.setFocus('email');
          },
        )(e);
      }}
      className="space-y-4"
    >
      <AnimatedErrorBanner loi={loiChung} />

      <div className="space-y-1.5">
        <NhomNganCaiDat tieuDe="Email tài khoản">
          <div
            data-disclosure-card="true"
            className="space-y-1.5 bg-[var(--bg-settings-cell)] p-3.5"
          >
            <label
              htmlFor={emailId}
              className="block text-[length:var(--text-label)] font-medium text-[var(--text-primary)] opacity-85"
            >
              Địa chỉ email <span className="text-[var(--error)]">*</span>
            </label>
            <Input
              id={emailId}
              type="email"
              inputMode="email"
              autoComplete="email"
              maxLength={160}
              placeholder="Ví dụ: nguyenvana@gmail.com"
              aria-invalid={Boolean(form.formState.errors.email) || undefined}
              aria-describedby={form.formState.errors.email ? `${emailId}-err` : undefined}
              className="text-[length:var(--text-label)]"
              {...emailField}
              onChange={(e) => {
                if (loiChung) setLoiChung(null);
                if (form.formState.errors.email) form.clearErrors('email');
                void emailField.onChange(e);
              }}
            />
            <LoiTruongNganCaiDat
              id={`${emailId}-err`}
              loi={form.formState.errors.email?.message}
            />
          </div>
        </NhomNganCaiDat>
        <p className="px-3.5 text-[length:var(--text-caption)] leading-snug text-[var(--text-primary)] opacity-70 text-pretty lg:px-3">
          Nhập địa chỉ Gmail hoặc email công vụ để gắn với tài khoản của bạn.
        </p>
      </div>

      <Button
        type="submit"
        size="lg"
        dangTai={dangLuu}
        onMouseDown={(e) => {
          e.preventDefault();
        }}
        className="w-full"
      >
        Lưu email
      </Button>
    </form>
  );
}

function ManDoiMatKhau({
  idPrefix,
  isExiting,
  onDaChuyenTaiKhoan,
}: {
  idPrefix: string;
  isExiting: boolean;
  onDaChuyenTaiKhoan?: () => void;
}) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { apDungNguoiDungMoi } = useTaiKhoanPhien({ enabled: false });
  const [hienCu, setHienCu] = useState(false);
  const [hienMoi, setHienMoi] = useState(false);
  const [hienXacNhan, setHienXacNhan] = useState(false);
  const [duLieuXacNhan, setDuLieuXacNhan] = useState<z.infer<typeof doiMatKhauSchema> | null>(null);
  const [loiChung, setLoiChung] = useState<string | null>(null);
  const [dangGui, setDangGui] = useState(false);
  const dangGuiRef = useRef(false);

  const form = useForm<DoiMatKhauNganValues>({
    resolver: zodResolver(doiMatKhauNganSchema),
    mode: 'onBlur',
    reValidateMode: 'onBlur',
    defaultValues: { matKhauHienTai: '', matKhauMoi: '', xacNhanMatKhauMoi: '' },
  });
  const mkCuField = form.register('matKhauHienTai');
  const mkMoiField = form.register('matKhauMoi');
  const mkXnField = form.register('xacNhanMatKhauMoi');

  async function thucHienDoiMatKhau() {
    if (!duLieuXacNhan || dangGuiRef.current) return;
    dangGuiRef.current = true;
    setDangGui(true);
    setLoiChung(null);
    let thanhCong = false;
    try {
      const res = await goiApi<KetQuaDoiMatKhau>('/xac-thuc/doi-mat-khau', {
        method: 'POST',
        body: JSON.stringify(duLieuXacNhan),
      });
      thanhCong = true;
      setDuLieuXacNhan(null);
      if (res?.daChuyenSang) {
        const ndMoi = await apDungNguoiDungMoi(res.daChuyenSang, undefined, () => {
          onDaChuyenTaiKhoan?.();
        });
        toast.success('Đã đổi mật khẩu.', {
          description: `Đang sử dụng tài khoản @${ndMoi.tenDangNhap}.`,
        });
        dangGuiRef.current = false;
        setDangGui(false);
        return;
      }
      toast.success('Đã đổi mật khẩu.', {
        description: 'Vui lòng đăng nhập lại bằng mật khẩu mới.',
      });
      xoaCookiePhienClient();
      phatDongBoTaiKhoanLienTab({ loai: 'DANG_XUAT', nguoiDungId: null });
      queryClient.clear();
      router.replace('/dang-nhap');
    } catch (err) {
      setDuLieuXacNhan(null);
      const msg =
        err instanceof Error
          ? err.message
          : 'Chưa thể đổi mật khẩu. Vui lòng kiểm tra thông tin và thử lại.';
      const norm = msg.toLowerCase();
      if (norm.includes('hiện tại') && (norm.includes('chính xác') || norm.includes('không đúng'))) {
        form.setError('matKhauHienTai', { type: 'server', message: msg });
        window.setTimeout(() => form.setFocus('matKhauHienTai'), 120);
      } else if (norm.includes('khác mật khẩu hiện tại') || norm.includes('mật khẩu mới')) {
        form.setError('matKhauMoi', { type: 'server', message: msg });
        window.setTimeout(() => form.setFocus('matKhauMoi'), 120);
      } else {
        setLoiChung(msg);
      }
      toast.error(msg);
    } finally {
      if (!thanhCong) {
        dangGuiRef.current = false;
        setDangGui(false);
      }
    }
  }

  const cuId = `${idPrefix}-mk-cu`;
  const moiId = `${idPrefix}-mk-moi`;
  const xnId = `${idPrefix}-mk-xn`;

  return (
    <>
      <form
        noValidate
        onSubmit={(e) => {
          setLoiChung(null);
          void form.handleSubmit((vals) => {
            if (dangGuiRef.current) return;
            setDuLieuXacNhan({
              matKhauHienTai: vals.matKhauHienTai,
              matKhauMoi: vals.matKhauMoi,
            });
          })(e);
        }}
        className="space-y-3"
      >
        <NhomNganCaiDat tieuDe="Cập nhật mật khẩu">
          <div
            data-disclosure-card="true"
            className="space-y-1.5 bg-[var(--bg-settings-cell)] p-3.5"
          >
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
                enterKeyHint="next"
                placeholder="Nhập mật khẩu hiện tại"
                aria-invalid={Boolean(form.formState.errors.matKhauHienTai) || undefined}
                aria-describedby={form.formState.errors.matKhauHienTai ? `${cuId}-err` : undefined}
                className="pr-10 text-[length:var(--text-label)]"
                {...mkCuField}
                onChange={(e) => {
                  if (loiChung) setLoiChung(null);
                  if (form.formState.errors.matKhauHienTai) form.clearErrors('matKhauHienTai');
                  if (
                    form.formState.errors.matKhauMoi?.message?.includes('khác mật khẩu hiện tại')
                  ) {
                    form.clearErrors('matKhauMoi');
                  }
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
                className="absolute right-1.5 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-[var(--text-primary)] opacity-70 transition-[background-color,opacity] duration-[var(--duration-fast)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--icon-ghost-hover)] [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-100 cursor-pointer"
              >
                {hienCu ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            <LoiTruongNganCaiDat
              id={`${cuId}-err`}
              loi={form.formState.errors.matKhauHienTai?.message}
            />
          </div>

          <div
            data-disclosure-card="true"
            className="space-y-1.5 bg-[var(--bg-settings-cell)] p-3.5"
          >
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
                enterKeyHint="next"
                placeholder="Ít nhất 12 ký tự"
                aria-invalid={Boolean(form.formState.errors.matKhauMoi) || undefined}
                aria-describedby={
                  form.formState.errors.matKhauMoi
                    ? `${moiId}-hint ${moiId}-err`
                    : `${moiId}-hint`
                }
                className="pr-10 text-[length:var(--text-label)]"
                {...mkMoiField}
                onChange={(e) => {
                  if (loiChung) setLoiChung(null);
                  if (form.formState.errors.matKhauMoi) form.clearErrors('matKhauMoi');
                  if (form.formState.errors.xacNhanMatKhauMoi) {
                    form.clearErrors('xacNhanMatKhauMoi');
                  }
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
                className="absolute right-1.5 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-[var(--text-primary)] opacity-70 transition-[background-color,opacity] duration-[var(--duration-fast)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--icon-ghost-hover)] [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-100 cursor-pointer"
              >
                {hienMoi ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            <p
              id={`${moiId}-hint`}
              className="text-[length:var(--text-caption)] leading-snug text-[var(--text-primary)] opacity-75 text-pretty"
            >
              Gồm chữ in hoa, chữ thường, chữ số và ký tự đặc biệt.
            </p>
            <LoiTruongNganCaiDat
              id={`${moiId}-err`}
              loi={form.formState.errors.matKhauMoi?.message}
            />
          </div>

          <div
            data-disclosure-card="true"
            className="space-y-1.5 bg-[var(--bg-settings-cell)] p-3.5"
          >
            <label
              htmlFor={xnId}
              className="block text-[length:var(--text-label)] font-medium text-[var(--text-primary)] opacity-85"
            >
              Nhập lại mật khẩu mới <span className="text-[var(--error)]">*</span>
            </label>
            <div className="relative">
              <Input
                id={xnId}
                type={hienXacNhan ? 'text' : 'password'}
                autoComplete="new-password"
                enterKeyHint="done"
                placeholder="Nhập lại mật khẩu mới"
                aria-invalid={Boolean(form.formState.errors.xacNhanMatKhauMoi) || undefined}
                aria-describedby={
                  form.formState.errors.xacNhanMatKhauMoi ? `${xnId}-err` : undefined
                }
                className="pr-10 text-[length:var(--text-label)]"
                {...mkXnField}
                onChange={(e) => {
                  if (loiChung) setLoiChung(null);
                  if (form.formState.errors.xacNhanMatKhauMoi) {
                    form.clearErrors('xacNhanMatKhauMoi');
                  }
                  void mkXnField.onChange(e);
                }}
                onBlur={(e) => {
                  if (!e.target.value.trim() && !form.formState.isSubmitted) return;
                  void mkXnField.onBlur(e);
                }}
              />
              <button
                type="button"
                tabIndex={-1}
                aria-label={hienXacNhan ? 'Ẩn mật khẩu nhập lại' : 'Hiện mật khẩu nhập lại'}
                onClick={() => setHienXacNhan((v) => !v)}
                className="absolute right-1.5 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-[var(--text-primary)] opacity-70 transition-[background-color,opacity] duration-[var(--duration-fast)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--icon-ghost-hover)] [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-100 cursor-pointer"
              >
                {hienXacNhan ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            <LoiTruongNganCaiDat
              id={`${xnId}-err`}
              loi={form.formState.errors.xacNhanMatKhauMoi?.message}
            />
          </div>
        </NhomNganCaiDat>

        <AnimatedErrorBanner loi={loiChung} />

        <Button
          type="submit"
          size="lg"
          dangTai={dangGui}
          onMouseDown={(e) => {
            // Tránh blur giữa mousedown/mouseup làm thông báo lỗi đẩy lệch nút trước khi click kịp gửi form
            e.preventDefault();
          }}
          className="w-full"
        >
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
  const [mfaSetup, setMfaSetup] = useState<DuLieuThietLapMfa | null>(null);
  const [lastMfaSetup, setLastMfaSetup] = useState<DuLieuThietLapMfa | null>(null);
  if (mfaSetup && lastMfaSetup !== mfaSetup) {
    setLastMfaSetup(mfaSetup);
  }
  const [maTotpCanTat, setMaTotpCanTat] = useState<string | null>(null);
  const [dangThietLap, setDangThietLap] = useState(false);
  const [dangXacNhan, setDangXacNhan] = useState(false);
  const [dangTat, setDangTat] = useState(false);
  const dangThietLapRef = useRef(false);
  const dangXacNhanRef = useRef(false);
  const dangTatRef = useRef(false);

  useEffect(() => {
    if (nguoiDung.mfaDaBat) {
      xoaMfaSetupDangCho(nguoiDung.id);
    }
  }, [nguoiDung.id, nguoiDung.mfaDaBat]);

  const mfaForm = useForm<z.infer<typeof xacNhanMfaSchema>>({
    resolver: zodResolver(xacNhanMfaSchema),
    defaultValues: { maTotp: '' },
  });

  async function batDauThietLap() {
    if (dangThietLapRef.current) return;
    const daSanSang = layMfaSetupDangCho(nguoiDung.id);
    if (daSanSang) {
      setMfaSetup(daSanSang);
      return;
    }
    dangThietLapRef.current = true;
    setDangThietLap(true);
    try {
      const res = await goiApi<{ secretThuCong: string; otpauthUrl: string }>(
        '/xac-thuc/mfa/thiet-lap',
        { method: 'POST' },
      );
      const qrDataUrl = await taoAnhQrMfa(res.otpauthUrl);
      const nextSetup: DuLieuThietLapMfa = { secretThuCong: res.secretThuCong, qrDataUrl };
      luuMfaSetupDangCho(nguoiDung.id, nextSetup);
      setMfaSetup(nextSetup);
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
      xoaMfaSetupDangCho(nguoiDung.id);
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
      xoaMfaSetupDangCho(nguoiDung.id);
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
  const mfaViewKey: 'intro' | 'setup' | 'enabled' = nguoiDung.mfaDaBat
    ? 'enabled'
    : mfaSetup
      ? 'setup'
      : 'intro';

  return (
    <>
      <div className="space-y-4">
        <NhomNganCaiDat tieuDe="Trạng thái bảo vệ">
          <div className="flex items-center justify-between gap-2 bg-[var(--bg-settings-cell)] px-3.5 py-3">
            <span className="text-[length:var(--text-label)] font-medium text-[var(--text-primary)]">
              Xác thực 2 lớp
            </span>
            <span
              className={cn(
                'shrink-0 rounded-full px-2.5 py-0.5 text-[length:var(--text-caption)] font-normal transition-colors duration-[var(--duration-fast)] ease-[var(--ease-out)]',
                nguoiDung.mfaDaBat
                  ? 'bg-[var(--success-soft)] text-[var(--success)]'
                  : 'bg-[var(--bg-subtle)] text-[var(--text-primary)] opacity-80',
              )}
            >
              {nguoiDung.mfaDaBat ? 'Đang bật' : 'Chưa bật'}
            </span>
          </div>
        </NhomNganCaiDat>

        <MacFluidSwap
          activeKey={mfaViewKey}
          clipRadius="16px"
          renderView={(viewKey, { isExiting: isSwapExiting }) => {
            const voHieuLopThoat = isExiting || isSwapExiting;
            if (viewKey === 'intro') {
              return (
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
              );
            }

            if (viewKey === 'setup') {
              const setupData = mfaSetup ?? lastMfaSetup;
              if (!setupData) return null;
              return (
                <KhoiThietLapMfaQr
                  qrDataUrl={setupData.qrDataUrl}
                  secretThuCong={setupData.secretThuCong}
                  otpInputId={voHieuLopThoat ? `${otpId}-exiting` : otpId}
                  otpInputProps={
                    voHieuLopThoat
                      ? { name: 'maTotp-exiting', readOnly: true, tabIndex: -1 }
                      : mfaForm.register('maTotp')
                  }
                  otpError={voHieuLopThoat ? undefined : mfaForm.formState.errors.maTotp?.message}
                  dangXacNhan={dangXacNhan}
                  onSubmit={(e) => {
                    if (voHieuLopThoat) {
                      e.preventDefault();
                      return;
                    }
                    void mfaForm.handleSubmit(xacNhanMfa)(e);
                  }}
                  onHuy={() => {
                    setMfaSetup(null);
                    mfaForm.reset();
                  }}
                />
              );
            }

            return (
              <form
                onSubmit={(e) => {
                  if (voHieuLopThoat) {
                    e.preventDefault();
                    return;
                  }
                  void mfaForm.handleSubmit(xacNhanMfa)(e);
                }}
                className="space-y-3.5"
              >
                <NhomNganCaiDat tieuDe="Tắt xác thực 2 lớp">
                  <div
                    data-disclosure-card="true"
                    className="space-y-2 bg-[var(--bg-settings-cell)] p-3.5"
                  >
                    <label
                      htmlFor={voHieuLopThoat ? `${otpId}-enabled-exiting` : otpId}
                      className="block text-[length:var(--text-label)] font-medium leading-snug text-[var(--text-primary)] opacity-85"
                    >
                      Nhập mã 6 chữ số từ ứng dụng xác thực để tắt
                    </label>
                    <OtpInput
                      id={voHieuLopThoat ? `${otpId}-enabled-exiting` : otpId}
                      soO={6}
                      aria-invalid={
                        (!voHieuLopThoat && Boolean(mfaForm.formState.errors.maTotp)) || undefined
                      }
                      aria-describedby={
                        !voHieuLopThoat && mfaForm.formState.errors.maTotp
                          ? `${otpId}-err`
                          : undefined
                      }
                      {...(voHieuLopThoat
                        ? { name: 'maTotp-enabled-exiting', readOnly: true, tabIndex: -1 }
                        : mfaForm.register('maTotp'))}
                    />
                    <LoiTruongNganCaiDat
                      id={`${otpId}-err`}
                      loi={!voHieuLopThoat ? mfaForm.formState.errors.maTotp?.message : undefined}
                    />
                  </div>
                </NhomNganCaiDat>
                <Button
                  type="submit"
                  variant="destructive"
                  size="lg"
                  dangTai={dangTat}
                  onMouseDown={(e) => {
                    e.preventDefault();
                  }}
                  className="w-full"
                >
                  Tắt xác thực 2 lớp
                </Button>
              </form>
            );
          }}
        />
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
const ICON_PHIEN_DA_NAP = new Set<string>();

function lamAmIconThietBiPhien() {
  if (typeof window === 'undefined') return;
  for (const pair of Object.values(CAP_ICON_THIET_BI_PHIEN)) {
    for (const url of [pair.light, pair.dark]) {
      if (ICON_PHIEN_DA_NAP.has(url)) continue;
      ICON_PHIEN_DA_NAP.add(url);
      const img = new window.Image();
      img.decoding = 'async';
      img.src = url;
    }
  }
}

function IconThietBiPhien({ loai }: { loai: LoaiIconThietBiPhien }) {
  const pair = CAP_ICON_THIET_BI_PHIEN[loai];

  return (
    <span
      aria-hidden="true"
      className="relative inline-flex h-9 w-9 shrink-0 items-center justify-center select-none"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={pair.light}
        alt=""
        width={36}
        height={36}
        decoding="async"
        draggable={false}
        className="mac-theme-img-light h-9 w-9 object-contain"
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={pair.dark}
        alt=""
        width={36}
        height={36}
        decoding="async"
        draggable={false}
        className="mac-theme-img-dark h-9 w-9 object-contain"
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
        className="flex items-center gap-3 rounded-[var(--radius-6)] px-2.5 py-2.5"
      >
        <IconThietBiPhien loai={thongTin.loaiIcon} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[length:var(--text-label)] font-medium leading-snug text-[var(--text-primary)]">
            {thongTin.tenThietBi}
          </p>
          <p className="mt-0.5 truncate text-[length:var(--text-label)] font-normal leading-snug text-[var(--text-primary)] opacity-85">
            {thongTin.nenTang}
          </p>
          <p className="mt-0.5 truncate text-[length:var(--text-caption)] leading-snug tabular-nums text-[var(--text-primary)] opacity-75">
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
      title={`Nhấn để đăng xuất thiết bị · Hoạt động gần nhất: ${thoiGianDayDu}`}
      className={cn(
        'mac-btn-glass-press flex w-full items-center gap-3 rounded-[var(--radius-6)] px-2.5 py-2.5 text-left text-[var(--text-primary)] transition-[background-color,transform] duration-[var(--duration-fast)] ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-settings-cell-hover)] focus-visible:outline-none focus-visible:shadow-[var(--shadow-focus-inset)] disabled:pointer-events-none cursor-pointer',
        dangThuHoi && 'disabled:opacity-55',
      )}
    >
      <IconThietBiPhien loai={thongTin.loaiIcon} />
      <span className="min-w-0 flex-1">
        <span className="flex items-baseline justify-between gap-2">
          <span className="min-w-0 truncate text-[length:var(--text-label)] font-medium leading-snug text-[var(--text-primary)]">
            {thongTin.tenThietBi}
          </span>
          <span
            title={thoiGianDayDu}
            className="shrink-0 whitespace-nowrap text-[length:var(--text-caption)] font-normal leading-snug tabular-nums text-[var(--text-primary)] opacity-75"
          >
            {thoiGianNgan}
          </span>
        </span>
        <span className="mt-0.5 block truncate text-[length:var(--text-label)] font-normal leading-snug text-[var(--text-primary)] opacity-85">
          {thongTin.nenTang}
        </span>
        <span className="mt-0.5 block truncate text-[length:var(--text-caption)] leading-snug tabular-nums text-[var(--text-primary)] opacity-75">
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
    placeholderData: keepPreviousData,
    enabled: !isExiting,
  });

  // Chỉ bật crossfade .mac-content-reveal đúng 1 nhịp khi tải lạnh để không chớp kép khi đã prefetch
  const canRevealPhienSauTaiLanh = useHienSauTaiLanh(phienQuery.isLoading);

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
      <>
        <SkeletonRegion
          treHienThi={false}
          ariaLabel="Đang tải danh sách thiết bị"
          className="space-y-4"
        >
          <section aria-label="Thiết bị này" className="space-y-1.5">
            <p className="px-3 text-[length:var(--text-label)] font-semibold leading-snug text-[var(--primary)]">
              Thiết bị này
            </p>
            <div className="space-y-0.5 rounded-[var(--radius-card-sheet)] bg-[var(--bg-settings-cell)] p-1.5">
              <div className="flex items-center gap-3 rounded-[var(--radius-6)] px-2.5 py-2.5">
                <Skeleton surface="canvas" className="h-9 w-9 shrink-0 rounded-[10px]" />
                <div className="min-w-0 flex-1 space-y-1.5">
                  <Skeleton surface="canvas" className="h-[18px] w-32 rounded-[var(--radius-4)]" />
                  <Skeleton surface="canvas" className="h-[17px] w-44 max-w-full rounded-[var(--radius-4)]" />
                  <Skeleton surface="canvas" className="h-[16px] w-36 rounded-[var(--radius-4)]" />
                </div>
              </div>
            </div>
          </section>

          <section aria-label="Phiên đang hoạt động" className="space-y-1.5">
            <p className="px-3 text-[length:var(--text-label)] font-semibold leading-snug text-[var(--primary)]">
              Phiên đang hoạt động
            </p>
            <div className="space-y-0.5 rounded-[var(--radius-card-sheet)] bg-[var(--bg-settings-cell)] p-1.5">
              {[
                { nameW: '48%', platformW: '66%', ipW: '42%' },
              ].map((row, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-3 rounded-[var(--radius-6)] px-2.5 py-2.5"
                >
                  <Skeleton surface="canvas" className="h-9 w-9 shrink-0 rounded-[10px]" />
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <Skeleton
                        surface="canvas"
                        className="h-[18px] rounded-[var(--radius-4)]"
                        style={{ width: row.nameW }}
                      />
                      <Skeleton surface="canvas" className="h-[15px] w-12 shrink-0 rounded-[var(--radius-4)]" />
                    </div>
                    <Skeleton
                      surface="canvas"
                      className="h-[17px] rounded-[var(--radius-4)]"
                      style={{ width: row.platformW }}
                    />
                    <Skeleton
                      surface="canvas"
                      className="h-[16px] rounded-[var(--radius-4)]"
                      style={{ width: row.ipW }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>
        </SkeletonRegion>

        <div className="relative z-[1]">
          <TheTuDongDangXuatPhienCu
            hanHienTai={nguoiDung.hanKhongHoatDongPhienNgay}
            onDaThuHoiPhienCu={() => void phienQuery.refetch()}
          />
        </div>
      </>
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
        <section
          aria-label="Thiết bị này"
          className={cn('space-y-1.5', canRevealPhienSauTaiLanh && 'mac-content-reveal')}
        >
          <p className="px-3 text-[length:var(--text-label)] font-semibold leading-snug text-[var(--primary)]">
            Thiết bị này
          </p>
          <div className="space-y-0.5 rounded-[var(--radius-card-sheet)] bg-[var(--bg-settings-cell)] p-1.5">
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
                className="mac-btn-glass-press flex min-h-[44px] w-full items-center gap-3 rounded-[var(--radius-6)] px-2.5 py-2 text-left text-[length:var(--text-label)] font-medium text-[var(--error)] transition-[background-color,transform] duration-[var(--duration-fast)] ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--error-soft)] focus-visible:outline-none focus-visible:shadow-[var(--shadow-focus-inset)] disabled:pointer-events-none disabled:opacity-55 cursor-pointer"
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
        <section
          aria-label="Phiên đang hoạt động"
          className={cn('space-y-1.5', canRevealPhienSauTaiLanh && 'mac-content-reveal')}
        >
          <p className="px-3 text-[length:var(--text-label)] font-semibold leading-snug text-[var(--primary)]">
            Phiên đang hoạt động
          </p>
          <div
            ref={cardRef}
            className={cn(
              'space-y-0.5 rounded-[var(--radius-card-sheet)] bg-[var(--bg-settings-cell)] p-1.5',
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
        <p className="px-3 text-[length:var(--text-caption)] leading-relaxed text-[var(--text-primary)] opacity-75">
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
            bieuTuong={phienCanThuHoi?.laPhienHienTai ? 'logo' : 'logout'}
            tieuDe={
              phienCanThuHoi?.laPhienHienTai
                ? 'Đăng xuất khỏi QLHT-IT?'
                : thongTinCanThuHoi
                  ? `Đăng xuất "${thongTinCanThuHoi.tenThietBi}"?`
                  : 'Đăng xuất thiết bị?'
            }
            moTa={
              phienCanThuHoi?.laPhienHienTai
                ? `Bạn sẽ cần đăng nhập lại để tiếp tục sử dụng tài khoản @${nguoiDung.tenDangNhap}.`
                : phienCanThuHoi && thongTinCanThuHoi
                  ? `Thiết bị (${thongTinCanThuHoi.ipHienThi}) sẽ kết thúc phiên đăng nhập ngay.`
                  : 'Thiết bị này sẽ kết thúc phiên đăng nhập ngay.'
            }
            nhanXacNhan="Đăng xuất"
            bienThe="primary"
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
            bieuTuong="logout"
            tieuDe={`Đăng xuất ${dinhDangSo(phienKhac.length)} thiết bị khác?`}
            moTa="Tất cả thiết bị khác sẽ cần đăng nhập lại. Phiên hiện tại vẫn được giữ nguyên."
            nhanXacNhan="Đăng xuất tất cả"
            bienThe="primary"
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

type IconCongTacGiaoDienKey = 'che-do-toi' | 'khung-truot-phai';

function IconCongTacGiaoDien({ iconKey }: { iconKey: IconCongTacGiaoDienKey }) {
  return (
    <span aria-hidden="true" className="qlht-gd-switch-icon">
      {iconKey === 'che-do-toi' ? (
        <Moon className="h-5 w-5 text-[var(--text-primary)]" />
      ) : (
        <PanelRight className="h-5 w-5 text-[var(--text-primary)]" />
      )}
    </span>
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
  onMoThemTaiKhoan?: () => void;
  onDaChuyenTaiKhoan?: () => void;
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
  onMoThemTaiKhoan,
  onDaChuyenTaiKhoan,
}: NganCaiDatTaiKhoanProps) {
  const { resolvedTheme, setTheme } = useTheme();
  const queryClient = useQueryClient();
  const { lamMoiQuyen } = useNguoiDungHienTai();
  const {
    danhSach: danhSachTaiKhoan,
    gioiHanToiDa: gioiHanTaiKhoan,
    daDatGioiHan: daDatGioiHanTaiKhoan,
    dangChuyenId,
    dangGoId,
    dangXuLyBatKy: dangXuLyTaiKhoan,
    chuyenTaiKhoan,
    goTaiKhoan,
  } = useTaiKhoanPhien({ enabled: !isExiting && man === 'goc' });
  const bangTruotPhai = useGiaoDienStore((s) => s.bangTruotPhai);
  const toggleBangTruotPhai = useGiaoDienStore((s) => s.toggleBangTruotPhai);
  const kieuKinhHopThoai = useGiaoDienStore((s) => s.kieuKinhHopThoai);
  const xoayVongKieuKinhHopThoai = useGiaoDienStore((s) => s.xoayVongKieuKinhHopThoai);

  const phienTomTatQuery = useQuery<PhienDangNhapItem[]>({
    queryKey: ['xac-thuc', 'phien'],
    queryFn: () => goiApi<PhienDangNhapItem[]>('/xac-thuc/phien-dang-nhap'),
    enabled: !isExiting && (man === 'goc' || man === 'bao-mat'),
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });
  const soThietBi = phienTomTatQuery.data ? phienTomTatQuery.data.length : null;

  const lamAmPhienDangNhap = useCallback(() => {
    lamAmIconThietBiPhien();
    void queryClient.prefetchQuery({
      queryKey: ['xac-thuc', 'phien'],
      queryFn: () => goiApi<PhienDangNhapItem[]>('/xac-thuc/phien-dang-nhap'),
      staleTime: 30_000,
    });
  }, [queryClient]);

  useEffect(() => {
    if (isExiting) return;
    if (man === 'goc' || man === 'bao-mat') {
      lamAmIconThietBiPhien();
    }
  }, [isExiting, man]);

  const [dangDongBoQuyen, setDangDongBoQuyen] = useState(false);
  const [moMenuBaCham, setMoMenuBaCham] = useState(false);
  const [moMenuBaChamMobile, setMoMenuBaChamMobile] = useState(false);
  const [daCuonDinh, setDaCuonDinh] = useState(false);
  const [moTimCaiDat, setMoTimCaiDat] = useState(false);
  const [tuKhoaCaiDat, setTuKhoaCaiDat] = useState('');
  const [prevMan, setPrevMan] = useState<ManCaiDatSidebar>(man);
  const dangMoDangXuatRef = useRef(false);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const mobileActionsPillRef = useRef<HTMLDivElement | null>(null);
  const mobileSearchPillRef = useRef<HTMLDivElement | null>(null);
  const mobileSearchInputRef = useRef<HTMLInputElement | null>(null);

  if (man !== prevMan) {
    setPrevMan(man);
    if (moTimCaiDat) setMoTimCaiDat(false);
    if (tuKhoaCaiDat) setTuKhoaCaiDat('');
  }

  const dangTimCaiDat = man === 'goc' && moTimCaiDat;

  const laCheDoToi = resolvedTheme === 'dark';
  const idPrefix = `cai-dat-${isExiting ? 'exit' : 'cur'}`;

  // Đưa tiêu điểm vào đầu màn mới sau khi khung đầu WAAPI đã cất cánh (tránh tranh chấp main-thread / nháy focus giữa nhịp trượt)
  useEffect(() => {
    if (isExiting) return;
    const isLevel0 = document.documentElement.dataset.uiLevel === '0';
    const isReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const delayMs = isLevel0 || isReduced ? 0 : 140;
    let rafId = 0;
    const timer = window.setTimeout(() => {
      rafId = requestAnimationFrame(() => {
        panelRef.current?.focus({ preventScroll: true });
      });
    }, delayMs);
    return () => {
      window.clearTimeout(timer);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [man, isExiting]);

  useLayoutEffect(() => {
    if (man !== 'goc') return;
    const w = mobileActionsPillRef.current?.offsetWidth;
    if (w && w > 0) {
      datBienClipCaiDat(mobileSearchPillRef.current, w);
    }
  }, [dangTimCaiDat, man]);

  useEffect(() => {
    if (isExiting || !dangTimCaiDat) {
      if (document.activeElement === mobileSearchInputRef.current) {
        mobileSearchInputRef.current?.blur();
      }
      return;
    }
    const raf = requestAnimationFrame(() => {
      mobileSearchInputRef.current?.focus({ preventScroll: true });
    });
    const onEsc = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.preventDefault();
      e.stopPropagation();
      setMoTimCaiDat(false);
      setTuKhoaCaiDat('');
    };
    window.addEventListener('keydown', onEsc, true);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('keydown', onEsc, true);
    };
  }, [dangTimCaiDat, isExiting]);

  const ketQuaTimCaiDat = useMemo(() => {
    const q = boDauTimCaiDat(tuKhoaCaiDat.trim());
    if (!q) return [];
    const danhMuc: Array<{
      id: string;
      nhan: string;
      phuDe: string;
      tuKhoa: string;
      icon: ComponentType<MacIconProps>;
      nguyHiem?: boolean;
      onSelect: () => void;
    }> = [
      {
        id: 'thong-tin',
        nhan: 'Thông tin cá nhân',
        phuDe: `${nguoiDung.hoTen} · ${nguoiDung.email}`,
        tuKhoa: 'thong tin ca nhan ho ten email so dien thoai vai tro tai khoan',
        icon: UserCheck,
        onSelect: () => onChuyenMan('thong-tin'),
      },
      {
        id: 'chinh-sua',
        nhan: 'Chỉnh sửa hồ sơ',
        phuDe: 'Cập nhật họ tên, chức danh, số điện thoại, ảnh đại diện',
        tuKhoa: 'chinh sua ho so anh dai dien avatar chuc danh so dien thoai',
        icon: Pencil,
        onSelect: () => onChuyenMan('chinh-sua'),
      },
      {
        id: 'quyen',
        nhan: 'Quyền của tôi',
        phuDe: `${dinhDangSo(nguoiDung.quyen.length)} quyền đang hiệu lực`,
        tuKhoa: 'quyen cua toi phan quyen pham vi du lieu vai tro',
        icon: ShieldCheck,
        onSelect: () => onChuyenMan('quyen'),
      },
      {
        id: 'bao-mat',
        nhan: 'Riêng tư và Bảo mật',
        phuDe: 'Xác thực 2 lớp, đổi mật khẩu, email và thiết bị',
        tuKhoa: 'rieng tu bao mat xac thuc 2 lop mat khau email gmail thiet bi',
        icon: Lock,
        onSelect: () => onChuyenMan('bao-mat'),
      },
      {
        id: 'email',
        nhan: 'Email',
        phuDe: nguoiDung.email,
        tuKhoa: 'email gmail thu dien tu cap nhat doi email',
        icon: Mail,
        onSelect: () => onChuyenMan('email'),
      },
      {
        id: 'mat-khau',
        nhan: 'Đổi mật khẩu',
        phuDe: 'Cập nhật mật khẩu đăng nhập tài khoản',
        tuKhoa: 'doi mat khau bao mat password',
        icon: KeyRound,
        onSelect: () => onChuyenMan('mat-khau'),
      },
      {
        id: 'mfa',
        nhan: 'Xác thực 2 lớp',
        phuDe: nguoiDung.mfaDaBat ? 'Đang bật' : 'Tắt',
        tuKhoa: 'xac thuc 2 lop mfa otp bao mat 2fa',
        icon: ShieldCheck,
        onSelect: () => onChuyenMan('mfa'),
      },
      {
        id: 'phien',
        nhan: 'Thiết bị',
        phuDe:
          soThietBi !== null
            ? `${dinhDangSo(soThietBi)} thiết bị đang đăng nhập`
            : 'Quản lý thiết bị đang kết nối',
        tuKhoa: 'thiet bi phien dang nhap dang ket noi thu hoi',
        icon: MonitorSmartphone,
        onSelect: () => onChuyenMan('phien'),
      },
      {
        id: 'giao-dien',
        nhan: 'Giao diện',
        phuDe: 'Chế độ tối, bộ biểu tượng, hiệu ứng, khung trượt phải, hiệu ứng kính mờ',
        tuKhoa:
          'giao dien hien thi mau sac theme bo bieu tuong icon kinh mo net hai mau hieu ung khung truot phai hieu ung kinh mo kinh noi lop kinh hop thoai glass',
        icon: SlidersHorizontal,
        onSelect: () => onChuyenMan('giao-dien'),
      },
      {
        id: 'kinh-noi-hop-thoai',
        nhan: `Hiệu ứng kính mờ · ${NHAN_KIEU_KINH_HOP_THOAI[kieuKinhHopThoai].ten}`,
        phuDe: NHAN_KIEU_KINH_HOP_THOAI[kieuKinhHopThoai].moTa,
        tuKhoa:
          'hieu ung kinh mo kinh trang kinh xanh ngoc mac dinh nen hop thoai ngan truot popup dialog glass qlht-glass',
        icon: Blend,
        onSelect: xoayVongKieuKinhHopThoai,
      },
      {
        id: 'che-do-toi',
        nhan: laCheDoToi ? 'Tắt chế độ tối' : 'Bật chế độ tối',
        phuDe: laCheDoToi ? 'Đang dùng giao diện tối' : 'Đang dùng giao diện sáng',
        tuKhoa: 'che do toi dark mode sang toi dem',
        icon: Moon,
        onSelect: () => setTheme(laCheDoToi ? 'light' : 'dark'),
      },
      {
        id: 'phim-tat',
        nhan: 'Phím tắt',
        phuDe: 'Xem danh sách phím tắt điều hướng nhanh',
        tuKhoa: 'phim tat shortcut ban phim',
        icon: Keyboard,
        onSelect: onMoBangPhimTat,
      },
      ...(onMoThemTaiKhoan && !daDatGioiHanTaiKhoan
        ? [
            {
              id: 'them-tai-khoan',
              nhan: 'Thêm tài khoản',
              phuDe: 'Đăng nhập thêm tài khoản song song trên trình duyệt',
              tuKhoa: 'them tai khoan chuyen tai khoan da tai khoan add account switch',
              icon: UserPlus,
              onSelect: onMoThemTaiKhoan,
            },
          ]
        : []),
      {
        id: 'dang-xuat',
        nhan: 'Đăng xuất',
        phuDe: 'Thoát khỏi phiên làm việc hiện tại',
        tuKhoa: 'dang xuat thoat logout',
        icon: LogOut,
        nguyHiem: true,
        onSelect: onYeuCauDangXuat,
      },
    ];
    return danhMuc.filter((item) =>
      boDauTimCaiDat(`${item.nhan} ${item.phuDe} ${item.tuKhoa}`).includes(q),
    );
  }, [
    daDatGioiHanTaiKhoan,
    kieuKinhHopThoai,
    laCheDoToi,
    nguoiDung.email,
    nguoiDung.hoTen,
    nguoiDung.mfaDaBat,
    nguoiDung.quyen.length,
    onChuyenMan,
    onMoBangPhimTat,
    onMoThemTaiKhoan,
    onYeuCauDangXuat,
    setTheme,
    soThietBi,
    tuKhoaCaiDat,
    xoayVongKieuKinhHopThoai,
  ]);

  const nhomQuyenHieuLuc = useMemo(() => {
    if (man !== 'quyen') return [];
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
  }, [man, nguoiDung.quyen]);

  return (
    <div
      ref={isExiting ? undefined : panelRef}
      tabIndex={-1}
      data-settings-panel="true"
      data-settings-view={man}
      data-scrolled-top={daCuonDinh ? 'true' : 'false'}
      className="relative flex h-full flex-col bg-transparent outline-none"
    >
      {/* Nền kính trắng nổi lên khi cuộn qua đầu ngăn — 5 tầng Progressive Blur trên Mobile/Tablet, thanh kính sắc nét trên Desktop */}
      <div aria-hidden="true" className="mac-left-sheet-edge-top">
        <span />
        <span />
        <span />
        <span />
        <span />
        <span />
      </div>

      {/* Mobile / Tablet Header (< 1024px) — nút tròn trắng nổi trái + viên thuốc phải [🔍 | ⋮] morph cực mượt sang Tìm kiếm chuẩn Telegram 2026 */}
      <div
        data-search-open={dangTimCaiDat ? 'true' : 'false'}
        className="mac-left-sheet-header flex items-center pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] lg:hidden"
      >
        <div className="relative flex h-[44px] w-full items-center justify-between gap-2.5">
          {/* Trái: nút tròn trắng nổi 44px — xoay crossfade mượt giữa < (đóng) và ← (thoát tìm kiếm) */}
          <div className="relative z-30 flex shrink-0 items-center">
            <button
              type="button"
              onClick={() => {
                if (dangTimCaiDat) {
                  setMoTimCaiDat(false);
                  setTuKhoaCaiDat('');
                  return;
                }
                if (man !== 'goc') {
                  onQuayLai();
                } else {
                  onDong();
                }
              }}
              aria-label={
                dangTimCaiDat
                  ? 'Đóng tìm kiếm cài đặt'
                  : man !== 'goc'
                    ? 'Quay lại'
                    : 'Đóng cài đặt'
              }
              className="tg-glass-top-pill relative inline-flex h-[44px] w-[44px] cursor-pointer items-center justify-center rounded-full text-[var(--text-primary)] transition-transform duration-[110ms] ease-[var(--ease-out)] active:scale-[0.92] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
            >
              {man === 'goc' ? (
                <>
                  <span data-role="default" className="tg-header-left-icon" aria-hidden="true">
                    <ChevronLeft className="h-5 w-5" strokeWidth={2.1} />
                  </span>
                  <span data-role="back" className="tg-header-left-icon" aria-hidden="true">
                    <ArrowLeft className="h-5 w-5" strokeWidth={2.1} />
                  </span>
                </>
              ) : (
                <ArrowLeft className="h-5 w-5" strokeWidth={2.1} aria-hidden="true" />
              )}
            </button>
          </div>

          {/* Giữa: Tiêu đề căn chính tâm — ở màn gốc ẩn gọn trên đỉnh (giống Ảnh 1 Telegram), hiện mượt khi cuộn xuống */}
          <div
            aria-hidden={dangTimCaiDat || (man === 'goc' && !daCuonDinh) || undefined}
            className={cn(
              'tg-header-center-title pointer-events-none absolute inset-y-0 z-0 flex items-center justify-center transition-[opacity,transform] duration-[var(--duration-fast)] ease-[var(--ease-out)]',
              man === 'goc' ? 'inset-x-[96px]' : 'inset-x-[56px]',
              man === 'goc' && !daCuonDinh && !dangTimCaiDat && 'translate-y-1 opacity-0',
            )}
          >
            <h2 className="max-w-full truncate text-[length:var(--text-dialog-title)] font-semibold leading-snug tracking-[-0.015em] text-[var(--text-primary)]">
              {TIEU_DE_MAN[man]}
            </h2>
          </div>

          {/* Phải: viên thuốc trắng nổi [🔍 | ⋮] trên màn gốc, hoặc nút thao tác gọn trên màn con */}
          <div className="relative z-10 flex shrink-0 items-center">
            {man === 'goc' ? (
              <div
                ref={mobileActionsPillRef}
                aria-hidden={dangTimCaiDat || undefined}
                className="tg-glass-top-pill tg-header-actions-pill inline-flex h-[44px] items-center rounded-full px-[2px]"
              >
                <button
                  type="button"
                  onClick={() => setMoTimCaiDat(true)}
                  aria-label="Tìm kiếm trong Cài đặt"
                  className="relative inline-flex h-[40px] w-[40px] shrink-0 cursor-pointer items-center justify-center rounded-full bg-transparent text-[var(--text-primary)] transition-transform duration-[110ms] ease-[var(--ease-out)] active:scale-[0.9] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)]"
                >
                  <Search className="h-[19px] w-[19px]" aria-hidden="true" />
                </button>
                {isExiting ? (
                  <span
                    aria-hidden="true"
                    className="inline-flex h-[40px] w-[40px] items-center justify-center rounded-full text-[var(--text-primary)]"
                  >
                    <MoreVertical className="h-[19px] w-[19px]" />
                  </span>
                ) : (
                  <DropdownMenu
                    open={moMenuBaChamMobile}
                    onOpenChange={(open) => {
                      if (open) dangMoDangXuatRef.current = false;
                      setMoMenuBaChamMobile(open);
                    }}
                  >
                    <DropdownMenuTrigger asChild>
                      <button
                        type="button"
                        aria-label="Tùy chọn tài khoản"
                        className="relative inline-flex h-[40px] w-[40px] shrink-0 cursor-pointer items-center justify-center rounded-full bg-transparent text-[var(--text-primary)] transition-transform duration-[110ms] ease-[var(--ease-out)] active:scale-[0.9] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)]"
                      >
                        <MoreVertical className="h-[19px] w-[19px]" aria-hidden="true" />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                      align="end"
                      sideOffset={8}
                      className="z-[60] w-[196px]"
                      onCloseAutoFocus={(e) => {
                        if (dangMoDangXuatRef.current) {
                          e.preventDefault();
                          dangMoDangXuatRef.current = false;
                        }
                      }}
                    >
                      <DropdownMenuItem
                        onSelect={() => {
                          setMoMenuBaChamMobile(false);
                          onChuyenMan('chinh-sua');
                        }}
                      >
                        <Pencil className="h-4 w-4 shrink-0 text-[var(--text-primary)]" aria-hidden="true" />
                        <span>Chỉnh sửa hồ sơ</span>
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onSelect={() => {
                          dangMoDangXuatRef.current = true;
                          setMoMenuBaChamMobile(false);
                          onYeuCauDangXuat();
                        }}
                        className="text-[var(--error)] focus:bg-[var(--tg-mobile-card-active)] focus:text-[var(--error)]"
                      >
                        <LogOut className="h-4 w-4 shrink-0 text-[var(--error)]" aria-hidden="true" />
                        <span>Đăng xuất</span>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
              </div>
            ) : man === 'thong-tin' ? (
              <button
                type="button"
                onClick={() => onChuyenMan('chinh-sua')}
                aria-label="Chỉnh sửa hồ sơ"
                className="tg-glass-top-pill relative inline-flex h-[44px] w-[44px] cursor-pointer items-center justify-center rounded-full text-[var(--text-primary)] transition-transform duration-[110ms] ease-[var(--ease-out)] active:scale-[0.92] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
              >
                <Pencil className="h-[19px] w-[19px]" aria-hidden="true" />
              </button>
            ) : man === 'quyen' ? (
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
                className="tg-glass-top-pill relative inline-flex h-[44px] w-[44px] cursor-pointer items-center justify-center rounded-full text-[var(--text-primary)] transition-transform duration-[110ms] ease-[var(--ease-out)] active:scale-[0.92] disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
              >
                <RefreshSpinIcon dangTai={dangDongBoQuyen} className="h-[19px] w-[19px]" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onDong}
                aria-label="Đóng cài đặt"
                className="tg-glass-top-pill relative inline-flex h-[44px] w-[44px] cursor-pointer items-center justify-center rounded-full text-[var(--text-primary)] transition-transform duration-[110ms] ease-[var(--ease-out)] active:scale-[0.92] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
              >
                <X className="h-[19px] w-[19px]" aria-hidden="true" />
              </button>
            )}
          </div>

          {/* Thanh Tìm kiếm viên thuốc trắng nổi morph trực tiếp từ [🔍 | ⋮] trên màn gốc Cài đặt */}
          {man === 'goc' ? (
            <form
              role="search"
              onSubmit={(e) => {
                e.preventDefault();
                const first = ketQuaTimCaiDat[0];
                if (first) {
                  setMoTimCaiDat(false);
                  setTuKhoaCaiDat('');
                  first.onSelect();
                }
              }}
              aria-hidden={!dangTimCaiDat || undefined}
              className="tg-search-morph-shadow"
            >
              <div ref={mobileSearchPillRef} className="tg-search-morph-pill">
                <div className="tg-search-morph-inner">
                  <input
                    ref={mobileSearchInputRef}
                    type="text"
                    inputMode="search"
                    enterKeyHint="search"
                    autoComplete="off"
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    tabIndex={dangTimCaiDat ? 0 : -1}
                    placeholder="Tìm kiếm"
                    aria-label="Tìm kiếm mục trong Cài đặt"
                    value={tuKhoaCaiDat}
                    onChange={(e) => setTuKhoaCaiDat(e.target.value)}
                    className="tg-header-search-input"
                  />
                  <button
                    type="button"
                    tabIndex={dangTimCaiDat && tuKhoaCaiDat ? 0 : -1}
                    data-visible={Boolean(tuKhoaCaiDat) ? 'true' : 'false'}
                    aria-label="Xóa từ khóa tìm kiếm"
                    onClick={() => {
                      setTuKhoaCaiDat('');
                      mobileSearchInputRef.current?.focus({ preventScroll: true });
                    }}
                    className="tg-header-search-clear cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--primary)]"
                  >
                    <X className="h-[17px] w-[17px]" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </form>
          ) : null}
        </div>
      </div>

      {/* Màn kết quả tìm kiếm Cài đặt Mobile (< 1024px) — trống sạch khi chưa gõ, lọc tức thì chuẩn Ảnh 2 Telegram */}
      {man === 'goc' ? (
        <div
          data-open={dangTimCaiDat ? 'true' : 'false'}
          aria-hidden={!dangTimCaiDat || undefined}
          inert={!dangTimCaiDat ? true : undefined}
          className="tg-search-overlay-stage absolute inset-0 z-[15] flex flex-col overflow-hidden lg:hidden"
        >
          <div className="mac-scroll-clean min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-[calc(68px+env(safe-area-inset-top))]">
            {tuKhoaCaiDat.trim() ? (
              ketQuaTimCaiDat.length === 0 ? (
                <p className="px-4 py-12 text-center text-[length:var(--text-label)] text-[var(--text-primary)] opacity-75">
                  Không tìm thấy mục phù hợp với &ldquo;{tuKhoaCaiDat.trim()}&rdquo;.
                </p>
              ) : (
                <div className="tg-list-card">
                  {ketQuaTimCaiDat.map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setMoTimCaiDat(false);
                          setTuKhoaCaiDat('');
                          item.onSelect();
                        }}
                        className={cn(
                          'tg-list-row flex min-h-[56px] w-full cursor-pointer items-center gap-3 px-[var(--tg-row-px)] py-[var(--tg-row-py-compact)] text-left',
                          item.nguyHiem ? 'text-[var(--error)]' : 'text-[var(--text-primary)]',
                        )}
                      >
                        <Icon className="h-[19px] w-[19px] shrink-0 opacity-75" aria-hidden="true" />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[length:var(--text-body)] font-medium leading-snug">
                            {item.nhan}
                          </span>
                          <span className="block truncate text-[length:var(--text-caption)] leading-snug opacity-75">
                            {item.phuDe}
                          </span>
                        </span>
                        <ChevronRight className="h-4 w-4 shrink-0 opacity-30" aria-hidden="true" />
                      </button>
                    );
                  })}
                </div>
              )
            ) : null}
          </div>
        </div>
      ) : null}

      {/* Thanh tiêu đề khung trượt trái Desktop (>= 1024px) — giữ nguyên 100% chuẩn macOS 27 */}
      <div className="mac-left-sheet-header hidden items-center justify-between gap-2 px-4 lg:flex">
        <div className="flex min-w-0 items-center gap-1.5">
          {man !== 'goc' ? (
            <button
              type="button"
              onClick={onQuayLai}
              aria-label="Quay lại"
              title="Quay lại (Esc)"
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

      {/* Nội dung cuộn dọc trượt phía sau thanh tiêu đề */}
      <div
        data-settings-man={man}
        onScroll={(e) => {
          const daCuon = e.currentTarget.scrollTop > 4;
          setDaCuonDinh((prev) => (prev === daCuon ? prev : daCuon));
        }}
        className={cn(
          'mac-scroll-clean h-full w-full overflow-y-auto overscroll-contain px-4 pb-5',
          man === 'goc' || man === 'giao-dien' ? '' : 'space-y-4 lg:px-3.5',
        )}
      >
        {man === 'goc' ? (
          <div className="qlht-cd-body">
            {/* Khối hồ sơ căn giữa trực tiếp trên nền: avatar tròn lớn + họ tên + SĐT · @username */}
            <div className="flex flex-col items-center px-3 pb-4 pt-1 text-center">
              <button
                type="button"
                onClick={() => onChuyenMan('chinh-sua')}
                aria-label="Chỉnh sửa hồ sơ và ảnh đại diện"
                className="group relative inline-flex cursor-pointer rounded-full focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--primary)]"
              >
                <AvatarNguoiDung
                  hoTen={nguoiDung.hoTen}
                  anhDaiDien={nguoiDung.anhDaiDien}
                  className="h-[84px] w-[84px] text-[30px] shadow-[var(--shadow-subtle)]"
                />
                <span
                  aria-hidden="true"
                  className="absolute -bottom-0.5 -right-0.5 inline-flex h-7 w-7 items-center justify-center rounded-full bg-[var(--primary-solid)] text-[var(--text-on-primary)] ring-[2.5px] ring-[var(--right-sheet-bg)] transition-transform duration-[var(--duration-fast)] lg:hidden"
                >
                  <CameraPlus pop={false} className="h-3.5 w-3.5" />
                </span>
              </button>
              <p
                title={nguoiDung.hoTen}
                className="mt-3 max-w-full text-[length:var(--text-section-title)] font-semibold leading-snug tracking-[-0.02em] text-[var(--text-primary)] text-balance [overflow-wrap:anywhere]"
              >
                {nguoiDung.hoTen}
              </p>
              <p className="mt-0.5 max-w-full truncate text-[length:var(--text-label)] leading-snug text-[var(--text-primary)] opacity-75">
                {nguoiDung.soDienThoai
                  ? `${nguoiDung.soDienThoai} · @${nguoiDung.tenDangNhap}`
                  : `@${nguoiDung.tenDangNhap}`}
              </p>
            </div>

            {/* Nhóm 1: Thông tin cá nhân + tài khoản song song (nếu >= 2) + Thêm tài khoản */}
            <div className="qlht-cd-group">
              {nguoiDung.soDienThoai ? (
                <button
                  type="button"
                  data-ripple="true"
                  onClick={() => onChuyenMan('thong-tin')}
                  className="qlht-cd-row qlht-cd-account"
                >
                  <Phone className="qlht-cd-icon" aria-hidden="true" />
                  <span className="qlht-cd-account-text">
                    <strong>{nguoiDung.soDienThoai}</strong>
                    <small>Số điện thoại</small>
                  </span>
                  <ChevronRight className="qlht-cd-arrow" aria-hidden="true" />
                </button>
              ) : null}

              <button
                type="button"
                data-ripple="true"
                onClick={() => onChuyenMan('thong-tin')}
                className="qlht-cd-row qlht-cd-account"
              >
                <UserCheck className="qlht-cd-icon" aria-hidden="true" />
                <span className="qlht-cd-account-text">
                  <strong title={nguoiDung.email}>{nguoiDung.email}</strong>
                  <small>Thông tin cá nhân</small>
                </span>
                <ChevronRight className="qlht-cd-arrow" aria-hidden="true" />
              </button>

              {onMoThemTaiKhoan && danhSachTaiKhoan.length > 1
                ? danhSachTaiKhoan.map((tk) => {
                    const dangChuyen = dangChuyenId === tk.id;
                    const dangGo = dangGoId === tk.id;
                    return (
                      <div key={tk.id} className="qlht-cd-acct-item">
                        <button
                          type="button"
                          data-ripple={tk.laHienTai || dangXuLyTaiKhoan ? undefined : 'true'}
                          disabled={tk.laHienTai || dangXuLyTaiKhoan}
                          aria-current={tk.laHienTai ? 'true' : undefined}
                          onClick={() => {
                            if (tk.laHienTai) return;
                            void chuyenTaiKhoan(tk.id, () => {
                              onDaChuyenTaiKhoan?.();
                            });
                          }}
                          className={cn(
                            'qlht-cd-row qlht-cd-acct-switch',
                            tk.laHienTai && 'cursor-default',
                          )}
                        >
                          <AvatarNguoiDung
                            hoTen={tk.hoTen}
                            anhDaiDien={tk.anhDaiDien}
                            className="h-6 w-6 shrink-0 text-[length:var(--text-kbd)]"
                          />
                          <span className="qlht-cd-account-text">
                            <strong>{tk.hoTen}</strong>
                            <small>@{tk.tenDangNhap}</small>
                          </span>
                          {tk.laHienTai ? (
                            <Check
                              className="h-[18px] w-[18px] shrink-0 text-[var(--cd-brand)]"
                              aria-label="Đang sử dụng"
                            />
                          ) : dangChuyen ? (
                            <Loader2
                              className="h-4 w-4 shrink-0 animate-spin text-[var(--cd-brand)]"
                              aria-hidden="true"
                            />
                          ) : null}
                        </button>
                        {!tk.laHienTai ? (
                          <button
                            type="button"
                            disabled={dangXuLyTaiKhoan}
                            onClick={() => {
                              void goTaiKhoan(tk.id, tk.tenDangNhap);
                            }}
                            aria-label={`Đăng xuất tài khoản @${tk.tenDangNhap}`}
                            title={`Đăng xuất @${tk.tenDangNhap}`}
                            className="qlht-cd-acct-remove"
                          >
                            {dangGo ? (
                              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                            ) : (
                              <X className="h-4 w-4" aria-hidden="true" />
                            )}
                          </button>
                        ) : null}
                      </div>
                    );
                  })
                : null}

              {onMoThemTaiKhoan ? (
                <button
                  type="button"
                  data-ripple={daDatGioiHanTaiKhoan || dangXuLyTaiKhoan ? undefined : 'true'}
                  disabled={daDatGioiHanTaiKhoan || dangXuLyTaiKhoan}
                  onClick={onMoThemTaiKhoan}
                  className="qlht-cd-row qlht-cd-add"
                >
                  <UserPlus className="qlht-cd-icon" aria-hidden="true" />
                  <span className="qlht-cd-row-label">
                    <span>Thêm tài khoản</span>
                    {daDatGioiHanTaiKhoan ? (
                      <small className="qlht-cd-sub-inline">
                        Đã đạt tối đa {dinhDangSo(gioiHanTaiKhoan)} tài khoản trên trình duyệt
                      </small>
                    ) : null}
                  </span>
                  {danhSachTaiKhoan.length > 1 ? (
                    <small className="qlht-cd-count">
                      {`${dinhDangSo(danhSachTaiKhoan.length)}/${dinhDangSo(gioiHanTaiKhoan)}`}
                    </small>
                  ) : null}
                </button>
              ) : null}
            </div>

            <h3 className="qlht-cd-heading">Tài khoản &amp; bảo mật</h3>
            <div className="qlht-cd-group">
              <button
                type="button"
                data-ripple="true"
                onClick={() => onChuyenMan('quyen')}
                className="qlht-cd-row"
              >
                <ShieldCheck className="qlht-cd-icon" aria-hidden="true" />
                <span className="qlht-cd-row-text">Quyền của tôi</span>
                <small className="qlht-cd-count">
                  {`${dinhDangSo(nguoiDung.quyen.length)}\u00a0quyền`}
                </small>
                <ChevronRight className="qlht-cd-arrow" aria-hidden="true" />
              </button>

              <button
                type="button"
                data-ripple="true"
                onClick={() => onChuyenMan('bao-mat')}
                onMouseEnter={lamAmPhienDangNhap}
                onPointerDown={lamAmPhienDangNhap}
                className="qlht-cd-row"
              >
                <Lock className="qlht-cd-icon" aria-hidden="true" />
                <span className="qlht-cd-row-text">Riêng tư và Bảo mật</span>
                <ChevronRight className="qlht-cd-arrow" aria-hidden="true" />
              </button>

              <button
                type="button"
                data-ripple="true"
                onClick={() => onChuyenMan('phien')}
                onMouseEnter={lamAmPhienDangNhap}
                onPointerDown={lamAmPhienDangNhap}
                className="qlht-cd-row"
              >
                <MonitorSmartphone className="qlht-cd-icon" aria-hidden="true" />
                <span className="qlht-cd-row-text">Thiết bị</span>
                <ChevronRight className="qlht-cd-arrow" aria-hidden="true" />
              </button>
            </div>

            <h3 className="qlht-cd-heading">Giao diện &amp; tiện ích</h3>
            <div className="qlht-cd-group">
              <button
                type="button"
                data-ripple="true"
                onClick={() => onChuyenMan('giao-dien')}
                className="qlht-cd-row"
              >
                <SlidersHorizontal className="qlht-cd-icon" aria-hidden="true" />
                <span className="qlht-cd-row-text">Giao diện</span>
                <ChevronRight className="qlht-cd-arrow" aria-hidden="true" />
              </button>

              <button
                type="button"
                data-ripple="true"
                onClick={onMoBangPhimTat}
                className="qlht-cd-row"
              >
                <Keyboard className="qlht-cd-icon" aria-hidden="true" />
                <span className="qlht-cd-row-text">Phím tắt</span>
                <kbd className="qlht-cd-kbd">?</kbd>
              </button>
            </div>

            <button
              type="button"
              data-ripple="true"
              onClick={onYeuCauDangXuat}
              className="qlht-cd-logout"
            >
              <LogOut className="qlht-cd-icon" aria-hidden="true" />
              <span>Đăng xuất</span>
            </button>
          </div>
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
              <p className="mt-0.5 max-w-full truncate text-[length:var(--text-label)] leading-snug text-[var(--text-primary)] opacity-75">
                @{nguoiDung.tenDangNhap}
              </p>
            </div>

            <NhomNganCaiDat tieuDe="Hồ sơ cá nhân">
              <NganThongTinTinh nhan="Họ và tên" giaTri={nguoiDung.hoTen} />
              <NganThongTinTinh nhan="Tên đăng nhập" giaTri={nguoiDung.tenDangNhap} mono />
              <NganThongTinTinh nhan="Email" giaTri={nguoiDung.email} />
              <NganThongTinTinh nhan="Số điện thoại" giaTri={nguoiDung.soDienThoai ?? '—'} mono />
              <NganThongTinTinh nhan="Chức danh" giaTri={nguoiDung.chucDanh ?? '—'} />
            </NhomNganCaiDat>

            <NhomNganCaiDat tieuDe="Vai trò">
              {nguoiDung.vaiTro.length === 0 ? (
                <div className="bg-[var(--bg-settings-cell)] px-3.5 py-3">
                  <p className="text-[length:var(--text-label)] text-[var(--text-primary)] opacity-65">—</p>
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
                    <span className="min-w-0 flex-1 text-[length:var(--text-label)] font-medium leading-snug [overflow-wrap:anywhere]">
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
                <p className="text-[length:var(--text-label)] font-medium leading-snug text-[var(--text-primary)] [overflow-wrap:anywhere]">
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
                        <p className="mt-0.5 text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-75">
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
                  {'Chưa có quyền nghiệp vụ.\nLiên hệ quản trị viên để được cấp quyền.'}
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
                              className="shrink-0 whitespace-nowrap rounded-full bg-[var(--warning-soft)] px-2 py-0.5 text-[length:var(--text-caption)] font-normal text-[var(--warning)]"
                            >
                              Đang phát triển
                            </span>
                          ) : null}
                        </span>
                        <span className="shrink-0 text-[length:var(--text-caption)] font-medium tabular-nums text-[var(--text-primary)] opacity-75">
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
                                  className="shrink-0 whitespace-nowrap rounded-full bg-[var(--warning-soft)] px-2 py-0.5 text-[length:var(--text-caption)] font-normal text-[var(--warning)]"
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

        {man === 'bao-mat' ? (
          <div className="space-y-2">
            <NhomNganCaiDat tieuDe="Bảo mật">
              <MucNganBam
                icon={ShieldCheck}
                nhan="Xác thực 2 lớp"
                onClick={() => onChuyenMan('mfa')}
                hauTo={
                  <span className="inline-flex shrink-0 items-center gap-1.5">
                    <span
                      className={cn(
                        'whitespace-nowrap text-[length:var(--text-label)] font-normal leading-snug',
                        nguoiDung.mfaDaBat
                          ? 'text-[var(--primary)]'
                          : 'text-[var(--text-primary)] opacity-70',
                      )}
                    >
                      {nguoiDung.mfaDaBat ? 'Đang bật' : 'Tắt'}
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
                icon={Mail}
                nhan="Email"
                onClick={() => onChuyenMan('email')}
                hauTo={
                  <span className="inline-flex min-w-0 max-w-[65%] shrink items-center gap-1.5">
                    <span
                      title={nguoiDung.email}
                      className="min-w-0 truncate text-[length:var(--text-label)] font-normal leading-snug text-[var(--primary)]"
                    >
                      {nguoiDung.email}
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
                nhan="Thiết bị"
                onClick={() => onChuyenMan('phien')}
                onMouseEnter={lamAmPhienDangNhap}
                onPointerDown={lamAmPhienDangNhap}
                hauTo={
                  <span className="inline-flex shrink-0 items-center gap-1.5">
                    {soThietBi !== null ? (
                      <span className="whitespace-nowrap text-[length:var(--text-label)] font-medium leading-snug tabular-nums text-[var(--primary)]">
                        {dinhDangSo(soThietBi)}
                      </span>
                    ) : null}
                    <ChevronRight
                      className="h-4 w-4 shrink-0 text-[var(--text-primary)] opacity-45"
                      aria-hidden="true"
                    />
                  </span>
                }
              />
            </NhomNganCaiDat>
            <p className="px-3.5 text-[length:var(--text-caption)] leading-snug text-[var(--text-primary)] opacity-70 text-pretty lg:px-3">
              Xem qua danh sách thiết bị đã dùng để đăng nhập tài khoản.
            </p>
          </div>
        ) : null}

        {man === 'email' ? (
          <ManCapNhatEmail
            key={`${nguoiDung.id}-${nguoiDung.email}`}
            nguoiDung={nguoiDung}
            idPrefix={idPrefix}
            onThanhCong={onQuayLai}
          />
        ) : null}

        {man === 'chinh-sua' ? (
          <ManChinhSuaHoSo
            key={`${nguoiDung.id}-${nguoiDung.hoTen}-${nguoiDung.email}-${nguoiDung.chucDanh ?? ''}-${nguoiDung.soDienThoai ?? ''}-${nguoiDung.anhDaiDien ? 'img' : 'none'}`}
            nguoiDung={nguoiDung}
            idPrefix={idPrefix}
            onThanhCong={onQuayLai}
          />
        ) : null}

        {man === 'mat-khau' ? (
          <ManDoiMatKhau
            idPrefix={idPrefix}
            isExiting={isExiting}
            onDaChuyenTaiKhoan={onDaChuyenTaiKhoan}
          />
        ) : null}

        {man === 'mfa' ? (
          <ManXacThucMfa nguoiDung={nguoiDung} idPrefix={idPrefix} isExiting={isExiting} />
        ) : null}

        {man === 'phien' ? (
          <ManPhienDangNhap nguoiDung={nguoiDung} isExiting={isExiting} />
        ) : null}

        {man === 'giao-dien' ? (
          <div className="qlht-gd-body">
            <section aria-label="Hiển thị">
              <h3 className="qlht-gd-heading qlht-gd-heading-first">Hiển thị</h3>
              <div className="qlht-gd-display">
                <button
                  type="button"
                  data-ripple="true"
                  role="switch"
                  aria-checked={laCheDoToi}
                  aria-label={`Chế độ tối: ${laCheDoToi ? 'Đang bật' : 'Đang tắt'}`}
                  onClick={() => setTheme(laCheDoToi ? 'light' : 'dark')}
                  className="qlht-gd-setting"
                >
                  <IconCongTacGiaoDien iconKey="che-do-toi" />
                  <span className="qlht-gd-setting-text">
                    <b>Chế độ tối</b>
                    <small>Dùng nền tối và chữ sáng</small>
                  </span>
                  <span className="qlht-gd-switch" aria-hidden="true">
                    <span className="qlht-gd-switch-thumb" />
                  </span>
                </button>

                <button
                  type="button"
                  data-ripple="true"
                  role="switch"
                  aria-checked={bangTruotPhai}
                  aria-label={`Khung trượt phải: ${bangTruotPhai ? 'Đang bật' : 'Đang tắt'}`}
                  onClick={toggleBangTruotPhai}
                  className="qlht-gd-setting"
                >
                  <IconCongTacGiaoDien iconKey="khung-truot-phai" />
                  <span className="qlht-gd-setting-text">
                    <b>Khung trượt phải</b>
                    <small>Mở biểu mẫu và chi tiết bên phải</small>
                  </span>
                  <span className="qlht-gd-switch" aria-hidden="true">
                    <span className="qlht-gd-switch-thumb" />
                  </span>
                </button>
              </div>
            </section>

            <BoChonKinhHopThoai />

            <BoChonBieuTuong />

            <BoChonHieuUngGiaoDien />
          </div>
        ) : null}
      </div>
    </div>
  );
}

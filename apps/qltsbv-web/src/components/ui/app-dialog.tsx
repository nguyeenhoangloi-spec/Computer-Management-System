'use client';

import * as AlertDialogPrimitive from '@radix-ui/react-alert-dialog';
import Image from 'next/image';
import * as React from 'react';
import {
  AlertTriangle,
  ArrowLeftRight,
  CheckCircle2,
  InfoCircle,
  KeyRevoke,
  KeyRound,
  Lock,
  LogOut,
  Save,
  ShieldAlert,
  Trash2,
  Unlock,
} from '@/components/icons/qltsbv-icons';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/empty-error-state';
import { MyDncAppIcon, MyDncIcon, type MyDncAppIconId } from '@/components/ui/mydnc-icon';
import type { MyDncIconId } from '@/lib/mydnc-icons';
import { cn } from '@/lib/utils';
import { useGiaoDienStore } from '@/stores/giao-dien.store';

export type AppDialogMyDncIconName =
  | 'hoan-tat-thu-hoi'
  | 'khoi-phuc-nhan-vien'
  | 'xoa-ho-so'
  | 'nhan-vien'
  | 'them-nhan-vien'
  | 'sua-ho-so'
  | 'danh-dau-nghi-viec'
  | 'chuyen-khoa-phong'
  | 'cap-dich-vu'
  | 'thu-hoi-dich-vu'
  | 'cho-thu-hoi'
  | 'khoa-tai-khoan'
  | 'mo-khoa'
  | 'phan-quyen'
  | 'gia-han'
  | 'het-han'
  | 'xac-nhan-ban-giao'
  | 'ly-do-quyet-dinh'
  | 'xoa-thung-rac'
  | 'xoa-nap-mo'
  | 'dang-xuat'
  | 'dat-lai-mat-khau'
  | 'doi-vi-tri-may'
  | 'go-may-khoi-so-do';

export type AppDialogIconName =
  | 'logo'
  | 'logout'
  | 'delete'
  | 'lock'
  | 'unlock'
  | 'key'
  | 'transfer'
  | 'revoke'
  | 'save'
  | 'warning'
  | 'success'
  | 'error'
  | 'info'
  | AppDialogMyDncIconName;

const DIALOG_APP_ICON_MAP: Partial<
  Record<
    AppDialogIconName,
    { id: MyDncAppIconId; minimalId?: MyDncIconId; tone: 'primary' | 'danger' | 'warning' }
  >
> = {
  'hoan-tat-thu-hoi': { id: 'hoan-tat-thu-hoi', minimalId: 'hoan-tat-thu-hoi', tone: 'primary' },
  'khoi-phuc-nhan-vien': {
    id: 'khoi-phuc-nhan-vien',
    minimalId: 'khoi-phuc-nhan-vien',
    tone: 'primary',
  },
  'xoa-ho-so': { id: 'xoa-ho-so', minimalId: 'xoa-ho-so', tone: 'danger' },
  'nhan-vien': { id: 'nhan-vien', minimalId: 'nhan-vien', tone: 'primary' },
  'them-nhan-vien': { id: 'them-nhan-vien', minimalId: 'them-nhan-vien', tone: 'primary' },
  'sua-ho-so': { id: 'sua-ho-so', minimalId: 'sua-ho-so', tone: 'primary' },
  'danh-dau-nghi-viec': {
    id: 'danh-dau-nghi-viec',
    minimalId: 'danh-dau-nghi-viec',
    tone: 'danger',
  },
  'chuyen-khoa-phong': {
    id: 'chuyen-khoa-phong',
    minimalId: 'chuyen-khoa-phong',
    tone: 'primary',
  },
  'cap-dich-vu': { id: 'cap-dich-vu', minimalId: 'cap-dich-vu', tone: 'primary' },
  'thu-hoi-dich-vu': { id: 'thu-hoi-dich-vu', minimalId: 'thu-hoi-dich-vu', tone: 'danger' },
  'cho-thu-hoi': { id: 'cho-thu-hoi', minimalId: 'cho-thu-hoi', tone: 'warning' },
  'khoa-tai-khoan': { id: 'khoa-tai-khoan', minimalId: 'khoa-tai-khoan', tone: 'danger' },
  'mo-khoa': { id: 'mo-khoa', minimalId: 'mo-khoa', tone: 'primary' },
  'phan-quyen': { id: 'phan-quyen', minimalId: 'phan-quyen', tone: 'primary' },
  'gia-han': { id: 'gia-han', minimalId: 'gia-han', tone: 'primary' },
  'het-han': { id: 'het-han', minimalId: 'het-han', tone: 'warning' },
  'xac-nhan-ban-giao': {
    id: 'xac-nhan-ban-giao',
    minimalId: 'xac-nhan-ban-giao',
    tone: 'primary',
  },
  'ly-do-quyet-dinh': { id: 'ly-do-quyet-dinh', minimalId: 'ly-do-quyet-dinh', tone: 'primary' },
  'xoa-thung-rac': { id: 'xoa-thung-rac', minimalId: 'xoa-thung-rac', tone: 'danger' },
  'xoa-nap-mo': { id: 'xoa-nap-mo', minimalId: 'xoa-nap-mo', tone: 'danger' },
  'dang-xuat': { id: 'dang-xuat', minimalId: 'dang-xuat', tone: 'danger' },
  'dat-lai-mat-khau': { id: 'dat-lai-mat-khau', minimalId: 'dat-lai-mat-khau', tone: 'primary' },
  'doi-vi-tri-may': { id: 'doi-vi-tri-may', minimalId: 'doi-vi-tri-may', tone: 'primary' },
  'go-may-khoi-so-do': { id: 'go-may-khoi-so-do', minimalId: 'go-may-khoi-so-do', tone: 'danger' },
  delete: { id: 'xoa-thung-rac', minimalId: 'xoa-thung-rac', tone: 'danger' },
  key: { id: 'dat-lai-mat-khau', minimalId: 'dat-lai-mat-khau', tone: 'primary' },
  logout: { id: 'dang-xuat', minimalId: 'dang-xuat', tone: 'danger' },
  lock: { id: 'khoa-tai-khoan', minimalId: 'khoa-tai-khoan', tone: 'danger' },
  unlock: { id: 'mo-khoa', minimalId: 'mo-khoa', tone: 'primary' },
  revoke: { id: 'thu-hoi-dich-vu', minimalId: 'thu-hoi-dich-vu', tone: 'danger' },
};

export type AppDialogSize = 'confirm' | 'alert' | 'form-sm' | 'form-lg' | 'detail' | 'auto';

const SIZE_CLASS_MAP: Record<AppDialogSize, string> = {
  confirm: 'max-w-[var(--popup-w-confirm)]',
  alert: 'max-w-[var(--popup-w-alert)]',
  'form-sm': 'max-w-[var(--popup-w-form-sm)]',
  'form-lg': 'max-w-[var(--popup-w-form-lg)]',
  detail: 'max-w-[780px]',
  auto: 'max-w-[var(--dialog-max-w)]',
};

type LegacyDialogIconName = Exclude<AppDialogIconName, 'logo' | AppDialogMyDncIconName>;

const ICON_TONE_CLASS: Record<LegacyDialogIconName, string> = {
  logout: 'mac-popup-app-icon-primary',
  delete: 'mac-popup-app-icon-danger',
  lock: 'mac-popup-app-icon-danger',
  unlock: 'mac-popup-app-icon-primary',
  key: 'mac-popup-app-icon-primary',
  transfer: 'mac-popup-app-icon-primary',
  revoke: 'mac-popup-app-icon-danger',
  save: 'mac-popup-app-icon-primary',
  warning: 'mac-popup-app-icon-warning',
  success: 'mac-popup-app-icon-success',
  error: 'mac-popup-app-icon-danger',
  info: 'mac-popup-app-icon-primary',
};

/**
 * Biểu tượng đặt phía trên tiêu đề trong mọi popup xác nhận / thông báo,
 * tự chuyển giữa 2 phong cách theo cài đặt Giao diện → Bộ biểu tượng:
 * - `kinh-mo`: khung App Icon 64×64px bo 16px bọc icon 30×30px căn giữa.
 * - `toi-gian`: biểu tượng SVG hai màu 48×48px đặt trực tiếp trên nền trong suốt.
 */
export function AppDialogIcon({
  icon = 'logo',
  className,
}: {
  icon?: AppDialogIconName;
  className?: string;
}) {
  const boBieuTuong = useGiaoDienStore((s) => s.boBieuTuong);
  const appIcon = DIALOG_APP_ICON_MAP[icon];
  if (appIcon) {
    if (boBieuTuong === 'toi-gian') {
      if (appIcon.minimalId) {
        return <MyDncIcon id={appIcon.minimalId} size={48} className={cn('shrink-0', className)} />;
      }
      return (
        <MyDncAppIcon
          id={appIcon.id}
          variant="trong-suot"
          theoCaiDat={false}
          size={44}
          className={cn('shrink-0', className)}
        />
      );
    }

    return (
      <span
        aria-hidden="true"
        className={cn('mac-popup-app-icon', `mac-popup-app-icon-${appIcon.tone}`, className)}
      >
        <MyDncAppIcon
          id={appIcon.id}
          variant="trong-suot"
          theoCaiDat={false}
          size={30}
        />
      </span>
    );
  }

  if (icon === 'logo') {
    return (
      <span aria-hidden="true" className={cn('mac-popup-app-icon p-1.5', className)}>
        <Image
          src="/brand/logo-bvdnc.png"
          alt=""
          width={52}
          height={52}
          unoptimized
          className="h-full w-full rounded-full object-contain"
        />
      </span>
    );
  }

  const iconCls = 'h-[30px] w-[30px]';
  const legacyIcon = icon as LegacyDialogIconName;
  const glyph = (() => {
    switch (legacyIcon) {
      case 'logout':
        return <LogOut className={iconCls} strokeWidth={1.9} />;
      case 'delete':
        return <Trash2 className={iconCls} strokeWidth={1.9} />;
      case 'lock':
        return <Lock className={iconCls} strokeWidth={1.9} />;
      case 'unlock':
        return <Unlock className={iconCls} strokeWidth={1.9} />;
      case 'key':
        return <KeyRound className={iconCls} strokeWidth={1.9} />;
      case 'transfer':
        return <ArrowLeftRight className={iconCls} strokeWidth={1.9} />;
      case 'revoke':
        return <KeyRevoke className={iconCls} strokeWidth={1.9} />;
      case 'save':
        return <Save className={iconCls} strokeWidth={1.9} />;
      case 'warning':
        return <AlertTriangle className={iconCls} strokeWidth={1.9} />;
      case 'success':
        return <CheckCircle2 className={iconCls} strokeWidth={1.9} />;
      case 'error':
        return <ShieldAlert className={iconCls} strokeWidth={1.9} />;
      case 'info':
      default:
        return <InfoCircle className={iconCls} strokeWidth={1.9} />;
    }
  })();

  return (
    <span
      aria-hidden="true"
      className={cn('mac-popup-app-icon', ICON_TONE_CLASS[legacyIcon], className)}
    >
      {glyph}
    </span>
  );
}

export function AppDialogHeader({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('flex flex-col items-start gap-2 text-left', className)} {...props} />;
}

export function AppDialogContent({
  loading = false,
  skeletonRows = 3,
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & {
  loading?: boolean;
  skeletonRows?: number;
}) {
  if (loading) {
    return (
      <div
        aria-busy="true"
        className={cn('mac-skeleton-delayed space-y-3', className)}
        {...props}
      >
        {Array.from({ length: skeletonRows }).map((_, idx) => (
          <div key={idx} className="space-y-1.5">
            <Skeleton className="h-3.5 w-28 rounded-[var(--radius-4)]" />
            <Skeleton className="h-10 w-full rounded-[var(--radius-field)]" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div
      className={cn(
        'text-left text-[length:var(--popup-body-size)] font-medium leading-[1.5] text-[var(--popup-body-color)] text-pretty [overflow-wrap:anywhere]',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function AppDialogFooter({
  equalWidth = true,
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & {
  /** Chia 2 nút bằng chiều rộng trong popup xác nhận/thông báo chuẩn macOS 27 */
  equalWidth?: boolean;
}) {
  return (
    <div
      className={cn(
        equalWidth
          ? 'mt-5 grid grid-cols-2 gap-3 sm:mt-6'
          : 'mt-5 flex flex-col-reverse gap-3 sm:mt-6 sm:flex-row sm:justify-end',
        className,
      )}
      {...props}
    />
  );
}

export const AppDialogButton = React.forwardRef<
  HTMLButtonElement,
  React.ButtonHTMLAttributes<HTMLButtonElement> & {
    tone?: 'cancel' | 'primary' | 'danger';
    loading?: boolean;
  }
>(({ tone = 'cancel', loading = false, disabled, className, children, type = 'button', ...props }, ref) => {
  const toneClass =
    tone === 'primary'
      ? 'mac-popup-btn-primary'
      : tone === 'danger'
        ? 'mac-popup-btn-danger'
        : 'mac-popup-btn-cancel';

  const rippleTone = tone === 'primary' || tone === 'danger' ? 'solid' : undefined;

  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      data-ripple-tone={rippleTone}
      className={cn('mac-popup-btn w-full min-w-0', toneClass, className)}
      {...props}
    >
      {/* Giữ nguyên bề rộng và chiều cao nút khi đang gửi API (tránh giật bố cục) */}
      <span className="inline-grid place-items-center [&>*]:col-start-1 [&>*]:row-start-1">
        <span className={cn('truncate', loading && 'invisible')}>{children}</span>
        {loading ? (
          <span
            aria-hidden="true"
            className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
          />
        ) : null}
      </span>
    </button>
  );
});
AppDialogButton.displayName = 'AppDialogButton';

/**
 * Suy luận biểu tượng nghiệp vụ chuẩn macOS 27 khi caller chưa truyền `bieuTuong` tường minh.
 */
export function suyLuanBieuTuongXacNhan({
  tieuDe,
  nhanXacNhan,
  bienThe,
}: {
  tieuDe: string;
  nhanXacNhan: string;
  bienThe: 'destructive' | 'primary';
}): AppDialogIconName {
  const text = `${tieuDe} ${nhanXacNhan}`.toLowerCase();
  if (text.includes('đăng xuất') || text.includes('qlht-it')) return 'logo';
  if (text.includes('hoàn tất thu hồi')) return 'hoan-tat-thu-hoi';
  if (text.includes('hoàn tác thu hồi')) return 'cho-thu-hoi';
  if (text.includes('về đang làm việc') || text.includes('khôi phục nhân viên')) {
    return 'khoi-phuc-nhan-vien';
  }
  if (text.includes('xóa hồ sơ')) return 'xoa-ho-so';
  if (text.includes('nghỉ việc')) return 'danh-dau-nghi-viec';
  if (text.includes('thu hồi') || text.includes('gỡ cấp phát')) return 'thu-hoi-dich-vu';
  if (text.includes('mở khóa')) return 'mo-khoa';
  if (text.includes('khóa')) return 'khoa-tai-khoan';
  if (text.includes('lưu quyền') || text.includes('phân quyền')) return 'phan-quyen';
  if (text.includes('gia hạn')) return 'gia-han';
  if (text.includes('nhắc hạn') || text.includes('hết hạn')) return 'het-han';
  if (text.includes('cấp dịch vụ') || text.includes('kích hoạt')) return 'cap-dich-vu';
  if (text.includes('chuyển khoa') || text.includes('chuyển phòng') || text.includes('điều chuyển')) {
    return 'chuyen-khoa-phong';
  }
  if (text.includes('bàn giao')) return 'xac-nhan-ban-giao';
  if (text.includes('khỏi sơ đồ')) return 'go-may-khoi-so-do';
  if (text.includes('lưu vị trí') || text.includes('đổi vị trí')) return 'doi-vi-tri-may';
  if (text.includes('mật khẩu') || text.includes('xác thực 2 lớp')) return 'key';
  if (text.includes('xóa') || text.includes('gỡ ')) return 'delete';
  if (text.includes('lưu') || text.includes('nhập') || text.includes('cập nhật') || text.includes('khôi phục')) {
    return 'save';
  }
  if (text.includes('cấu hình') || text.includes('vai trò')) {
    return 'logo';
  }
  return bienThe === 'destructive' ? 'warning' : 'logo';
}

// Điều phối không để 2 hộp thoại xác nhận mở chồng lên nhau đồng thời (useSyncExternalStore chuẩn React 19)
let activeConfirmId: string | null = null;
const activeConfirmListeners = new Set<() => void>();

// Theo dõi chế độ tương tác gần nhất (chuột/chạm vs bàn phím) để giữ focus bàn phím 100% WCAG
// mà không vẽ viền focus thừa khi người dùng mở popup bằng cú nhấp chuột
let lastInputWasPointer = false;
let pointerTrackerAttached = false;

function ensurePointerTracker() {
  if (pointerTrackerAttached || typeof window === 'undefined') return;
  pointerTrackerAttached = true;
  window.addEventListener(
    'pointerdown',
    () => {
      lastInputWasPointer = true;
    },
    { capture: true, passive: true },
  );
  window.addEventListener(
    'keydown',
    (e) => {
      if (e.key === 'Tab' || e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'ArrowUp' || e.key === 'ArrowDown') {
        lastInputWasPointer = false;
        document.querySelectorAll<HTMLElement>('[data-silent-focus="true"]').forEach((el) => {
          delete el.dataset.silentFocus;
        });
      } else if (e.key === 'Enter' || e.key === ' ') {
        lastInputWasPointer = false;
      }
    },
    { capture: true, passive: true },
  );
}

if (typeof window !== 'undefined') {
  ensurePointerTracker();
}

function focusPopupButtonSafely(button: HTMLButtonElement | null) {
  if (!button) return;
  ensurePointerTracker();
  if (lastInputWasPointer) {
    button.dataset.silentFocus = 'true';
  } else {
    delete button.dataset.silentFocus;
  }
  button.focus({ preventScroll: true });
}

function thongBaoDoiConfirm() {
  activeConfirmListeners.forEach((listener) => listener());
}

function dangKyActiveConfirm(listener: () => void) {
  activeConfirmListeners.add(listener);
  return () => {
    activeConfirmListeners.delete(listener);
  };
}

function layActiveConfirmSnapshot() {
  return activeConfirmId;
}

/**
 * Popup xác nhận chuẩn Apple macOS 27 – Liquid Glass kết hợp bộ token màu & cỡ chữ thương hiệu QLHT-IT:
 * - Căn giữa màn hình, rộng 420px, bo góc 28px, padding thoáng 24–28px
 * - Xếp dọc căn trái: App Icon 64px phía trên → Tiêu đề 20px → Mô tả 16px → 2 nút Capsule 46px bằng nhau
 * - Nút phụ (Hủy) xám trung tính chuẩn; nút chính xanh thương hiệu; nút nguy hiểm đỏ hệ thống
 * - An toàn bàn phím: Esc luôn hủy; Enter xác nhận hành động an toàn (`primary`), KHÔNG tự xác nhận hành động nguy hiểm (`destructive`)
 */
export function AppConfirmDialog({
  open,
  onOpenChange,
  icon,
  tieuDe,
  moTa,
  nhanHuy = 'Hủy',
  nhanXacNhan,
  bienThe = 'destructive',
  dangXuLy = false,
  onConfirm,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  icon?: AppDialogIconName;
  tieuDe: string;
  moTa: string;
  nhanHuy?: string;
  nhanXacNhan: string;
  bienThe?: 'destructive' | 'primary';
  dangXuLy?: boolean;
  onConfirm: () => void;
}) {
  const token = React.useId();
  const activeId = React.useSyncExternalStore(
    dangKyActiveConfirm,
    layActiveConfirmSnapshot,
    () => null,
  );

  React.useEffect(() => {
    ensurePointerTracker();
  }, []);

  React.useEffect(() => {
    if (!open) {
      if (activeConfirmId === token) {
        activeConfirmId = null;
        thongBaoDoiConfirm();
      }
      return undefined;
    }
    if (activeConfirmId === null) {
      activeConfirmId = token;
      thongBaoDoiConfirm();
    }
    return () => {
      if (activeConfirmId === token) {
        activeConfirmId = null;
        thongBaoDoiConfirm();
      }
    };
  }, [open, token]);

  const choPhepHienThi = open && (activeId === null || activeId === token);

  // Giữ nguyên nội dung trong nhịp thu gọn đóng (tránh mất chữ/nhảy chiều cao khi state cha về null)
  const [noiDungHienThi, setNoiDungHienThi] = React.useState({
    tieuDe,
    moTa,
    nhanHuy,
    nhanXacNhan,
    bienThe,
    icon,
  });

  if (
    open &&
    (noiDungHienThi.tieuDe !== tieuDe ||
      noiDungHienThi.moTa !== moTa ||
      noiDungHienThi.nhanHuy !== nhanHuy ||
      noiDungHienThi.nhanXacNhan !== nhanXacNhan ||
      noiDungHienThi.bienThe !== bienThe ||
      noiDungHienThi.icon !== icon)
  ) {
    setNoiDungHienThi({ tieuDe, moTa, nhanHuy, nhanXacNhan, bienThe, icon });
  }

  const laNguyHiem = noiDungHienThi.bienThe === 'destructive';
  const iconHienThi =
    noiDungHienThi.icon ??
    suyLuanBieuTuongXacNhan({
      tieuDe: noiDungHienThi.tieuDe,
      nhanXacNhan: noiDungHienThi.nhanXacNhan,
      bienThe: noiDungHienThi.bienThe,
    });

  const cancelBtnRef = React.useRef<HTMLButtonElement | null>(null);
  const confirmBtnRef = React.useRef<HTMLButtonElement | null>(null);

  return (
    <AlertDialogPrimitive.Root
      open={open && choPhepHienThi}
      onOpenChange={(nextOpen) => {
        if (dangXuLy) return;
        onOpenChange(nextOpen);
      }}
    >
      <AlertDialogPrimitive.Portal>
        <AlertDialogPrimitive.Overlay
          data-panel-mode="center"
          className="mac-dialog-overlay-el mac-overlay-backdrop mac-alert-overlay fixed inset-0 z-[var(--z-overlay-top)]"
        />
        <AlertDialogPrimitive.Content
          data-panel-mode="center"
          data-mobile-mode="center"
          data-app-popup="confirm"
          onOpenAutoFocus={(e) => {
            e.preventDefault();
            // Hành động nguy hiểm đặt tiêu điểm vào Hủy; hành động an toàn (VD: Đăng xuất) đặt vào nút chính để Enter xác nhận ngay
            const target = laNguyHiem ? cancelBtnRef.current : confirmBtnRef.current;
            focusPopupButtonSafely(target);
          }}
          onEscapeKeyDown={(e) => {
            if (dangXuLy) e.preventDefault();
          }}
          className="mac-dialog-shell mac-liquid-glass mac-alert-content mac-scroll-clean pointer-events-auto w-[calc(100vw-2rem)] max-w-[var(--popup-w-confirm)] max-h-[calc(100dvh-max(2rem,env(safe-area-inset-top)+env(safe-area-inset-bottom)))] overflow-x-hidden overflow-y-auto overscroll-contain rounded-[var(--popup-radius-alert)] p-6 sm:p-7 outline-none"
        >
          <div className="flex flex-col items-start text-left">
            <AppDialogIcon icon={iconHienThi} />
            <AlertDialogPrimitive.Title className="mt-4 text-[length:var(--popup-title-size)] font-semibold leading-[1.3] tracking-[-0.02em] text-[var(--popup-title-color)] text-balance [overflow-wrap:anywhere]">
              {noiDungHienThi.tieuDe}
            </AlertDialogPrimitive.Title>
            <AlertDialogPrimitive.Description className="mt-2.5 whitespace-pre-line text-[length:var(--popup-body-size)] font-medium leading-[1.5] text-[var(--popup-body-color)] text-pretty [overflow-wrap:anywhere]">
              {noiDungHienThi.moTa}
            </AlertDialogPrimitive.Description>
          </div>

          <AppDialogFooter equalWidth className="mt-6 sm:mt-7">
            <AlertDialogPrimitive.Cancel asChild>
              <AppDialogButton
                ref={cancelBtnRef}
                tone="cancel"
                disabled={dangXuLy}
              >
                {noiDungHienThi.nhanHuy}
              </AppDialogButton>
            </AlertDialogPrimitive.Cancel>
            <AppDialogButton
              ref={confirmBtnRef}
              tone={laNguyHiem ? 'danger' : 'primary'}
              loading={dangXuLy}
              onClick={() => {
                if (dangXuLy) return;
                onConfirm();
              }}
            >
              {noiDungHienThi.nhanXacNhan}
            </AppDialogButton>
          </AppDialogFooter>
        </AlertDialogPrimitive.Content>
      </AlertDialogPrimitive.Portal>
    </AlertDialogPrimitive.Root>
  );
}

/**
 * Popup thông báo (thành công, lỗi, cảnh báo, thông tin) chuẩn Apple macOS 27 Liquid Glass.
 */
export function AppAlertDialog({
  open,
  onOpenChange,
  icon = 'info',
  tieuDe,
  moTa,
  nhanDong = 'Đóng',
  hanhDongPhu,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  icon?: AppDialogIconName;
  tieuDe: string;
  moTa?: string;
  nhanDong?: string;
  hanhDongPhu?: React.ReactNode;
  children?: React.ReactNode;
}) {
  const closeBtnRef = React.useRef<HTMLButtonElement | null>(null);

  React.useEffect(() => {
    ensurePointerTracker();
  }, []);

  return (
    <AlertDialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <AlertDialogPrimitive.Portal>
        <AlertDialogPrimitive.Overlay
          data-panel-mode="center"
          className="mac-dialog-overlay-el mac-overlay-backdrop mac-alert-overlay fixed inset-0 z-[var(--z-overlay-top)]"
        />
        <AlertDialogPrimitive.Content
          data-panel-mode="center"
          data-mobile-mode="center"
          data-app-popup="alert"
          onOpenAutoFocus={(e) => {
            e.preventDefault();
            focusPopupButtonSafely(closeBtnRef.current);
          }}
          className="mac-dialog-shell mac-liquid-glass mac-alert-content mac-scroll-clean pointer-events-auto w-[calc(100vw-2rem)] max-w-[var(--popup-w-alert)] max-h-[calc(100dvh-max(2rem,env(safe-area-inset-top)+env(safe-area-inset-bottom)))] overflow-x-hidden overflow-y-auto overscroll-contain rounded-[var(--popup-radius-alert)] p-6 sm:p-7 outline-none"
        >
          <div className="flex flex-col items-start text-left">
            <AppDialogIcon icon={icon} />
            <AlertDialogPrimitive.Title className="mt-4 text-[length:var(--popup-title-size)] font-semibold leading-[1.3] tracking-[-0.02em] text-[var(--popup-title-color)] text-balance [overflow-wrap:anywhere]">
              {tieuDe}
            </AlertDialogPrimitive.Title>
            {moTa ? (
              <AlertDialogPrimitive.Description className="mt-2.5 whitespace-pre-line text-[length:var(--popup-body-size)] font-medium leading-[1.5] text-[var(--popup-body-color)] text-pretty [overflow-wrap:anywhere]">
                {moTa}
              </AlertDialogPrimitive.Description>
            ) : (
              <AlertDialogPrimitive.Description className="sr-only">
                {tieuDe}
              </AlertDialogPrimitive.Description>
            )}
            {children ? <div className="mt-3.5 w-full">{children}</div> : null}
          </div>

          <AppDialogFooter equalWidth={Boolean(hanhDongPhu)} className="mt-6 sm:mt-7">
            {hanhDongPhu}
            <AlertDialogPrimitive.Cancel asChild>
              <AppDialogButton
                ref={closeBtnRef}
                tone={hanhDongPhu ? 'primary' : 'primary'}
              >
                {nhanDong}
              </AppDialogButton>
            </AlertDialogPrimitive.Cancel>
          </AppDialogFooter>
        </AlertDialogPrimitive.Content>
      </AlertDialogPrimitive.Portal>
    </AlertDialogPrimitive.Root>
  );
}

/**
 * Vỏ hộp thoại dùng chung cho Modal, Biểu mẫu và Xem chi tiết dùng hệ thống token Liquid Glass.
 */
export function AppDialog({
  open,
  onOpenChange,
  size = 'auto',
  tieuDe,
  moTa,
  khongTruotPhai = false,
  chanBamNgoai = false,
  loading = false,
  className,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  size?: AppDialogSize;
  tieuDe?: string;
  moTa?: string;
  khongTruotPhai?: boolean;
  /** Chặn bấm ra ngoài làm đóng hộp thoại để tránh mất dữ liệu đang nhập */
  chanBamNgoai?: boolean;
  loading?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        khongTruotPhai={khongTruotPhai}
        chanBamNgoai={chanBamNgoai}
        className={cn(SIZE_CLASS_MAP[size], className)}
      >
        {tieuDe ? (
          <DialogHeader>
            <DialogTitle>{tieuDe}</DialogTitle>
            {moTa ? (
              <DialogDescription>{moTa}</DialogDescription>
            ) : (
              <DialogDescription className="sr-only">{tieuDe}</DialogDescription>
            )}
          </DialogHeader>
        ) : null}
        {loading ? <AppDialogContent loading /> : children}
      </DialogContent>
    </Dialog>
  );
}

export function AppFormDialog(
  props: Omit<React.ComponentProps<typeof AppDialog>, 'size'> & {
    size?: 'form-sm' | 'form-lg';
  },
) {
  return <AppDialog size={props.size ?? 'form-lg'} chanBamNgoai {...props} />;
}

export function AppDetailDialog(
  props: Omit<React.ComponentProps<typeof AppDialog>, 'size'>,
) {
  return <AppDialog size="detail" {...props} />;
}

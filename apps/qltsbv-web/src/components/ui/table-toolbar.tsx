'use client';

import * as DialogPrimitive from '@radix-ui/react-dialog';
import {
  forwardRef,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type ReactNode,
} from 'react';
import { Filter, X } from '@/components/icons/qltsbv-icons';
import { Button } from '@/components/ui/button';
import { InsideSheetProvider, MobileBottomSheet } from '@/components/ui/mobile-bottom-sheet';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { useIsMobile } from '@/hooks/use-mobile-viewport';
import { cn } from '@/lib/utils';

export interface TableFilterChip {
  id: string;
  /** Tiền tố ngắn phân biệt trường lọc (ví dụ: "Khoa", "Tầng", "Tình trạng") */
  nhan?: string;
  /** Giá trị đang áp dụng hiển thị trên chip */
  giaTri: string;
  /** Gỡ nhanh bộ lọc này bằng 1 chạm */
  onRemove: () => void;
  /** Chỉ hiện chip ở màn hình nhỏ (< sm) khi bộ lọc đã xổ trực tiếp trên thanh công cụ desktop */
  mobileOnly?: boolean;
}

export interface TableToolbarProps {
  /** Ô tìm kiếm đặt cố định bên trái (thường là `<MacSearchInput />`) */
  search?: ReactNode;
  /** Nhóm bộ lọc đặt bên phải (`<TableClearFilterButton />` khi đang lọc và `<TableFilterButton />`) */
  filter?: ReactNode;
  /** Tối đa 1 nút phụ đặt bên phải bộ lọc (ví dụ: "Hiển thị", "Thêm khoa phòng") */
  actions?: ReactNode;
  /** Giữ lại trong props để tương thích API (không còn hiển thị dải chip bên dưới thanh công cụ) */
  chips?: TableFilterChip[];
  /** Giữ lại trong props để tương thích API (nút xóa bộ lọc đặt trực tiếp trên thanh công cụ và trong ngăn trượt Bộ lọc) */
  onResetFilters?: () => void;
  /** Hàng phụ theo ngữ cảnh (ví dụ: dải chọn nhanh các tầng của một khoa nhiều tầng) */
  extra?: ReactNode;
  /** Cho phép tự xuống hàng trên màn hình hẹp khi có nhiều nút phụ */
  wrap?: boolean;
  className?: string;
}

/**
 * Thanh công cụ bảng dữ liệu chuẩn macOS 27 dùng chung toàn hệ thống:
 * - Trái = Ô tìm kiếm, Phải = Nút `Bộ lọc` mở ngăn trượt phải (+ nút `Đặt lại` khi đang lọc và nút phụ nếu có).
 * - Giữ bố cục tối giản, không dàn trải ô chọn ngoài thanh công cụ và không tràn ngang ở mọi độ rộng 320–1440px.
 */
export function TableToolbar({
  search,
  filter,
  actions,
  extra,
  wrap = false,
  className,
}: TableToolbarProps) {
  const coPhai = Boolean(filter || actions);

  return (
    <div className={cn('khong-in mac-table-toolbar min-w-0 shrink-0', className)}>
      <div
        className={cn(
          'flex items-center gap-2',
          wrap ? 'flex-wrap justify-between' : 'sm:flex-wrap sm:justify-between',
        )}
      >
        <div
          className={cn(
            'flex min-w-0 items-center gap-2',
            wrap ? 'w-full sm:w-auto sm:flex-none' : 'flex-1 sm:flex-none',
          )}
        >
          {search}
        </div>
        {coPhai ? (
          <div
            className={cn(
              'flex min-w-0 items-center justify-end gap-2',
              wrap ? 'w-full flex-wrap sm:w-auto' : 'shrink-0 sm:max-w-full sm:flex-wrap',
            )}
          >
            {filter}
            {actions}
          </div>
        ) : null}
      </div>

      {extra ? (
        <div className="no-scrollbar mt-2 flex flex-nowrap items-center gap-1.5 overflow-x-auto overscroll-x-contain">
          {extra}
        </div>
      ) : null}
    </div>
  );
}

interface TableFilterTriggerButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  open: boolean;
  activeCount: number;
  mobileActiveCount?: number;
  label: string;
  showLabel?: boolean;
  ariaLabel: string;
}

const TableFilterTriggerButton = forwardRef<HTMLButtonElement, TableFilterTriggerButtonProps>(
  (
    {
      open,
      activeCount,
      mobileActiveCount,
      label,
      showLabel = false,
      ariaLabel,
      className,
      ...props
    },
    ref,
  ) => {
    void open;
    const mobileCount = mobileActiveCount ?? activeCount;
    const dangBatDesktop = activeCount > 0;
    const dangBatMobile = mobileCount > 0;
    const tachDem = mobileCount !== activeCount;
    const countChipClass =
      'inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-[var(--radius-pill)] bg-[var(--primary-solid)] px-1.5 font-mono text-[length:var(--text-kbd)] font-semibold leading-none text-[var(--text-on-primary)] tabular-nums';

    return (
      <Button
        ref={ref}
        asChild
        variant={dangBatDesktop ? 'secondary' : 'control'}
        size="sm"
        className={cn(
          'shrink-0 max-sm:bg-transparent max-sm:text-[var(--text-primary)] max-sm:shadow-none',
          showLabel
            ? 'w-[var(--control-h-touch)] px-0 sm:w-auto sm:gap-1.5 sm:px-3.5'
            : dangBatDesktop
              ? 'w-auto gap-1.5 px-2.5'
              : 'w-[var(--control-h-touch)] px-0 md:w-[var(--control-h-toolbar)]',
          !showLabel && tachDem && !dangBatMobile && 'max-sm:w-[var(--control-h-touch)] max-sm:px-0',
          !showLabel && tachDem && dangBatMobile && 'max-sm:w-auto max-sm:gap-1.5 max-sm:px-2.5',
          className,
        )}
        {...props}
      >
        <button type="button" aria-label={ariaLabel}>
          <Filter
            filled={dangBatDesktop}
            className="h-[var(--icon-md)] w-[var(--icon-md)] shrink-0"
            aria-hidden="true"
          />
          {showLabel ? <span className="hidden sm:inline">{label}</span> : null}
          {tachDem ? (
            <>
              {dangBatMobile ? (
                <span aria-hidden="true" className={cn(countChipClass, 'sm:hidden')}>
                  {mobileCount}
                </span>
              ) : null}
              {dangBatDesktop ? (
                <span aria-hidden="true" className={cn(countChipClass, 'hidden sm:inline-flex')}>
                  {activeCount}
                </span>
              ) : null}
            </>
          ) : dangBatDesktop ? (
            <span aria-hidden="true" className={countChipClass}>
              {activeCount}
            </span>
          ) : null}
        </button>
      </Button>
    );
  },
);
TableFilterTriggerButton.displayName = 'TableFilterTriggerButton';

export interface TableFilterButtonProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Tổng số điều kiện lọc đang kích hoạt trên desktop (hiện badge đếm trên nút) */
  activeCount: number;
  /** Tổng số điều kiện lọc hiển thị riêng trên mobile (< sm) khi desktop đã đưa bộ lọc chính ra ngoài */
  mobileActiveCount?: number;
  /** Tiêu đề hiển thị ở đầu Popover (mặc định: "Bộ lọc") */
  title?: string;
  /** Tiêu đề riêng ở màn hình nhỏ (< sm) nếu khác với `title` */
  mobileTitle?: string;
  /** Nhãn dùng cho Tooltip & trình đọc màn hình (mặc định: "Bộ lọc") */
  label?: string;
  /** Hiển thị kèm chữ bên cạnh icon trên desktop (mặc định: false — chỉ icon + tooltip chuẩn NocoDB) */
  showLabel?: boolean;
  /** Đặt lại bộ lọc trong Popover trên desktop */
  onReset?: () => void;
  /** Đặt lại toàn bộ bộ lọc trên mobile (< sm) nếu khác với `onReset` */
  onMobileReset?: () => void;
  /** Nút bổ sung nằm cạnh tiêu đề ngăn bộ lọc */
  headerExtra?: ReactNode;
  /** Tự động bọc nội dung bộ lọc vào 1 thẻ nổi chuẩn macOS 27 trên Desktop (đặt false nếu trang tự chia nhiều <TableFilterGroup>) */
  tuDongBocThe?: boolean;
  children: ReactNode;
  triggerClassName?: string;
  contentClassName?: string;
  /** Giữ lại trong props để tương thích API cũ */
  align?: 'start' | 'center' | 'end';
  onCloseAutoFocus?: (event: Event) => void;
}

/**
 * Nút mở ngăn Bộ lọc thống nhất chuẩn macOS 27:
 * - Mobile (< 768px): Bottom Sheet trượt dưới quen thuộc của Telegram Mobile.
 * - Desktop (>= 768px): Ngăn trượt phải (Right Sheet Inspector) bo góc 22px, lọc tức thì không chặn tầm nhìn bảng.
 */
export function TableFilterButton({
  open,
  onOpenChange,
  activeCount,
  mobileActiveCount,
  title = 'Bộ lọc',
  mobileTitle,
  label = 'Bộ lọc',
  showLabel = false,
  onReset,
  onMobileReset,
  headerExtra,
  tuDongBocThe = true,
  children,
  triggerClassName,
  contentClassName,
  onCloseAutoFocus,
}: TableFilterButtonProps) {
  const isMobile = useIsMobile();
  const [daCuonDinh, setDaCuonDinh] = useState(false);
  const [conNoiDungDuoi, setConNoiDungDuoi] = useState(false);
  const vungCuonRef = useRef<HTMLDivElement | null>(null);
  const mobileCount = mobileActiveCount ?? activeCount;
  const dangBatDesktop = activeCount > 0;
  const dangBatMobile = mobileCount > 0;
  const tachReset = Boolean(onMobileReset && onMobileReset !== onReset);

  const dongBoTrangThaiCuon = useCallback((el: HTMLDivElement | null) => {
    if (!el) return;
    const scrolledTop = el.scrollTop > 4;
    const hasMoreBottom = el.scrollHeight - el.clientHeight - el.scrollTop > 4;
    setDaCuonDinh((prev) => (prev === scrolledTop ? prev : scrolledTop));
    setConNoiDungDuoi((prev) => (prev === hasMoreBottom ? prev : hasMoreBottom));
  }, []);

  useEffect(() => {
    if (!open || isMobile) return;
    const raf = requestAnimationFrame(() => {
      dongBoTrangThaiCuon(vungCuonRef.current);
    });
    const el = vungCuonRef.current;
    const ro =
      el && typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => dongBoTrangThaiCuon(vungCuonRef.current))
        : null;
    if (el && ro) ro.observe(el);
    return () => {
      cancelAnimationFrame(raf);
      ro?.disconnect();
    };
  }, [open, isMobile, dongBoTrangThaiCuon, activeCount]);

  if (isMobile) {
    const mobileResetFn = tachReset ? onMobileReset : onReset;
    return (
      <>
        <TableFilterTriggerButton
          open={open}
          activeCount={activeCount}
          mobileActiveCount={mobileCount}
          label={label}
          showLabel={showLabel}
          className={triggerClassName}
          onClick={() => onOpenChange(!open)}
          aria-expanded={open}
          aria-haspopup="dialog"
          ariaLabel={
            Math.max(activeCount, mobileCount) > 0
              ? `${label} (đang áp dụng ${Math.max(activeCount, mobileCount)} điều kiện)`
              : label
          }
        />
        <MobileBottomSheet
          open={open}
          onOpenChange={onOpenChange}
          title={mobileTitle ?? title}
          zIndexClassName="z-[var(--z-filter-popover)]"
          headerExtra={
            <>
              {headerExtra}
              {dangBatMobile && mobileResetFn ? (
                <button
                  type="button"
                  onClick={mobileResetFn}
                  className="inline-flex min-h-[36px] items-center rounded-full px-2.5 text-[length:var(--text-caption)] font-medium text-[var(--error)] transition-colors active:bg-[var(--error-soft)] cursor-pointer"
                >
                  Đặt lại
                </button>
              ) : null}
            </>
          }
          footer={
            <Button
              type="button"
              variant="primary"
              size="lg"
              className="w-full"
              onClick={() => onOpenChange(false)}
            >
              Áp dụng
            </Button>
          }
        >
          <div className="space-y-3.5 py-2">{children}</div>
        </MobileBottomSheet>
      </>
    );
  }

  return (
    <DialogPrimitive.Root
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) {
          setDaCuonDinh(false);
          setConNoiDungDuoi(false);
        }
        onOpenChange(nextOpen);
      }}
    >
      <Tooltip open={open ? false : undefined}>
        <TooltipTrigger asChild>
          <DialogPrimitive.Trigger asChild>
            <TableFilterTriggerButton
              open={open}
              activeCount={activeCount}
              mobileActiveCount={mobileCount}
              label={label}
              showLabel={showLabel}
              className={triggerClassName}
              ariaLabel={
                Math.max(activeCount, mobileCount) > 0
                  ? `${label} (đang áp dụng ${Math.max(activeCount, mobileCount)} điều kiện)`
                  : label
              }
            />
          </DialogPrimitive.Trigger>
        </TooltipTrigger>
        <TooltipContent side="bottom" sideOffset={6} size="sm">
          {activeCount > 0 ? `${label} (${activeCount} điều kiện)` : label}
        </TooltipContent>
      </Tooltip>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="mac-filter-sheet-overlay mac-overlay-backdrop fixed inset-0 z-[var(--z-dialog)]" />
        <DialogPrimitive.Content
          tabIndex={-1}
          data-scrolled-top={daCuonDinh ? 'true' : 'false'}
          onOpenAutoFocus={(e) => {
            e.preventDefault();
            (e.currentTarget as HTMLElement).focus({ preventScroll: true });
          }}
          onCloseAutoFocus={onCloseAutoFocus}
          className={cn(
            'mac-filter-sheet-panel fixed z-[var(--z-dialog)] flex flex-col text-[var(--text-primary)] outline-none',
            contentClassName,
          )}
        >
          <div aria-hidden="true" className="mac-filter-sheet-edge-top" />

          <DialogPrimitive.Close
            aria-label="Đóng bộ lọc"
            title="Đóng (Esc)"
            className="khong-in mac-close-btn absolute left-[10px] top-[10px] z-30"
          >
            <X aria-hidden="true" />
          </DialogPrimitive.Close>

          <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex h-[60px] items-center justify-between gap-2 pl-[60px] pr-4">
            <DialogPrimitive.Title className="pointer-events-auto min-w-0 truncate text-[length:var(--text-dialog-title)] font-semibold leading-snug tracking-[-0.02em] text-[var(--text-primary)]">
              {title}
            </DialogPrimitive.Title>
            <DialogPrimitive.Description className="sr-only">
              Chọn điều kiện lọc; dữ liệu bên dưới được cập nhật ngay khi bạn thay đổi.
            </DialogPrimitive.Description>

            {headerExtra ? (
              <div className="pointer-events-auto flex shrink-0 items-center gap-2">
                {headerExtra}
              </div>
            ) : null}
          </div>

          <div
            ref={vungCuonRef}
            onScroll={(e) => dongBoTrangThaiCuon(e.currentTarget)}
            className="mac-scroll-clean min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-5 pt-[68px] [scroll-padding-top:72px]"
          >
            <InsideSheetProvider>
              {tuDongBocThe ? (
                <div className="space-y-3.5 rounded-[var(--radius-card-sheet)] bg-[var(--right-sheet-card-bg)] p-4 shadow-[var(--right-sheet-card-shadow)] [--bg-control:var(--bg-control-dialog)] [--bg-control-hover:var(--bg-control-dialog-hover)] [--shadow-control:none]">
                  {children}
                </div>
              ) : (
                <div className="space-y-3">{children}</div>
              )}
            </InsideSheetProvider>
          </div>

          {/* Thanh chân trạng thái Inspector chuẩn macOS 27: hiện số tiêu chí đang lọc & nút Đặt lại gọn ở đáy ngăn */}
          <div
            className={cn(
              'relative z-20 flex min-h-[56px] shrink-0 items-center justify-between gap-3 px-5 py-2.5 transition-[background-color,box-shadow,border-color] duration-[var(--duration-fade-normal)] ease-[var(--ease-out)]',
              conNoiDungDuoi
                ? 'border-t border-transparent bg-[var(--right-sheet-bar-bg)] shadow-[var(--right-sheet-bar-bottom-shadow)]'
                : 'border-t border-[var(--border)] bg-transparent',
            )}
          >
            <div className="min-w-0 flex-1" aria-live="polite">
              {dangBatDesktop ? (
                <span className="inline-flex max-w-full items-center gap-2 text-[length:var(--text-caption)] font-medium text-[var(--text-primary)] tabular-nums">
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 shrink-0 rounded-full bg-[var(--primary)]"
                  />
                  <span className="truncate">{`Đang áp dụng ${activeCount}\u00a0tiêu chí`}</span>
                </span>
              ) : (
                <span className="block truncate text-[length:var(--text-caption)] font-normal text-[var(--text-primary)] opacity-65">
                  Chưa áp dụng bộ lọc
                </span>
              )}
            </div>
            {dangBatDesktop && onReset ? (
              <button
                type="button"
                onClick={onReset}
                className="inline-flex min-h-[34px] shrink-0 items-center rounded-[var(--radius-pill)] px-3 py-1 text-[length:var(--text-caption)] font-medium text-[var(--error)] transition-colors duration-[var(--duration-fast)] ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--error-soft)] active:bg-[var(--error-soft-hover)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--error)]"
              >
                Đặt lại
              </button>
            ) : null}
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

/**
 * Thẻ nhóm tiêu chí bên trong ngăn trượt Bộ lọc (dùng cùng `tuDongBocThe={false}` cho các trang nhiều nhóm bộ lọc).
 */
export function TableFilterGroup({
  title,
  headerExtra,
  coDuongKeTieuDe = false,
  className,
  children,
}: {
  title?: ReactNode;
  headerExtra?: ReactNode;
  /** Hiển thị đường kẻ phân cách mảnh bên dưới hàng tiêu đề nhóm */
  coDuongKeTieuDe?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section
      className={cn(
        'space-y-3 md:rounded-[var(--radius-card-sheet)] md:bg-[var(--right-sheet-card-bg)] md:p-4 md:shadow-[var(--right-sheet-card-shadow)] md:[--bg-control:var(--bg-control-dialog)] md:[--bg-control-hover:var(--bg-control-dialog-hover)] md:[--shadow-control:none]',
        className,
      )}
    >
      {title || headerExtra ? (
        <div
          className={cn(
            'flex items-center justify-between gap-2',
            coDuongKeTieuDe && 'border-b border-[var(--border-strong)] pb-3',
          )}
        >
          {title ? (
            <h3 className="text-[length:var(--text-subheading)] font-semibold leading-snug tracking-[-0.015em] text-[var(--text-primary)]">
              {title}
            </h3>
          ) : (
            <span />
          )}
          {headerExtra}
        </div>
      ) : null}
      {children}
    </section>
  );
}

/**
 * Nút xóa bộ lọc dùng chung toàn hệ thống:
 * - `destructive-ghost` (mặc định — trên `TableToolbar` và ngăn Bộ lọc): chữ đỏ nhẹ (`--error`), rê chuột nền đỏ nhạt (`--error-soft`).
 * - `control` (trong `EmptyState` / trạng thái rỗng): nút viên thuốc nền xám trung tính (`--bg-control-dialog`), chữ `--text-primary`, phân tách rõ với nút `Đặt lại` ở thanh lọc trên.
 */
export function TableClearFilterButton({
  label = 'Đặt lại',
  variant = 'destructive-ghost',
  className,
  ...props
}: Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> & {
  label?: string;
  variant?: 'destructive-ghost' | 'control';
}) {
  return (
    <Button
      type="button"
      variant={variant}
      size="sm"
      className={cn(
        'shrink-0',
        variant === 'control' &&
          'bg-[var(--bg-control-dialog)] shadow-none [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-control-dialog-hover)] active:bg-[var(--bg-control-dialog-hover)]',
        className,
      )}
      {...props}
    >
      {label}
    </Button>
  );
}

/**
 * Bọc 1 trường lọc bên trong Popover với nhãn hiển thị rõ 12px (đạt WCAG 2.2 AA).
 */
export function TableFilterField({
  label,
  htmlFor,
  className,
  children,
}: {
  label: string;
  htmlFor?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cn('space-y-1.5', className)}>
      {htmlFor ? (
        <label
          htmlFor={htmlFor}
          className="block text-[length:var(--text-caption)] font-medium text-[var(--text-primary)] opacity-85"
        >
          {label}
        </label>
      ) : (
        <span className="block text-[length:var(--text-caption)] font-medium text-[var(--text-primary)] opacity-85">
          {label}
        </span>
      )}
      {children}
    </div>
  );
}

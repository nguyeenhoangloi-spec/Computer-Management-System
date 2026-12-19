'use client';

import {
  forwardRef,
  type ButtonHTMLAttributes,
  type ReactNode,
} from 'react';
import { Filter, X } from '@/components/icons/qltsbv-icons';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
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
  /** Nhóm bộ lọc đặt bên phải (các `MacSelect` xổ trực tiếp và/hoặc `<TableFilterButton />`) */
  filter?: ReactNode;
  /** Tối đa 1 nút phụ đặt bên phải bộ lọc (ví dụ: "Hiển thị", "Thu/Mở tầng") */
  actions?: ReactNode;
  /** Danh sách chip bộ lọc đang kích hoạt — tự động hiện gọn bên dưới để gỡ nhanh 1 chạm */
  chips?: TableFilterChip[];
  /** Nút xóa nhanh toàn bộ chip bộ lọc */
  onResetFilters?: () => void;
  /** Hàng phụ theo ngữ cảnh (ví dụ: dải chọn nhanh các tầng của một khoa nhiều tầng) */
  extra?: ReactNode;
  /** Cho phép tự xuống hàng trên mobile (< sm) khi bộ lọc xổ trực tiếp nằm cùng hàng */
  wrap?: boolean;
  className?: string;
}

/**
 * Thanh công cụ bảng dữ liệu chuẩn macOS 27 × Telegram Web A dùng chung toàn hệ thống:
 * - Trái = Ô tìm kiếm, Phải = Các `MacSelect` lọc trực tiếp (+ nút phụ / bộ lọc nâng cao nếu có).
 * - Tự xuống hàng gọn trên màn hình trung bình, không tràn ngang ở mọi độ rộng 320–1440px.
 */
export function TableToolbar({
  search,
  filter,
  actions,
  chips,
  onResetFilters,
  extra,
  wrap = false,
  className,
}: TableToolbarProps) {
  const coChip = Boolean(chips && chips.length > 0);
  const coChipDesktop = Boolean(chips && chips.some((c) => !c.mobileOnly));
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

      {coChip || extra ? (
        <div
          role="region"
          aria-label="Bộ lọc đang áp dụng"
          className={cn(
            'no-scrollbar mt-2 flex flex-nowrap items-center gap-1.5 overflow-x-auto overscroll-x-contain',
            !coChipDesktop && !extra && 'sm:hidden',
          )}
        >
          {coChip && chips
            ? chips.map((chip) => {
                const moTaDayDu = chip.nhan ? `${chip.nhan}: ${chip.giaTri}` : chip.giaTri;
                return (
                  <span
                    key={chip.id}
                    className={cn(
                      'inline-flex h-7 max-w-[260px] shrink-0 items-center gap-1 rounded-full bg-[var(--primary-soft)] pl-2.5 pr-1 text-xs text-[var(--primary)]',
                      chip.mobileOnly && 'sm:hidden',
                    )}
                  >
                    <span className="truncate" title={moTaDayDu}>
                      {chip.nhan ? <span className="font-normal">{chip.nhan}: </span> : null}
                      <span className="font-semibold">{chip.giaTri}</span>
                    </span>
                    <button
                      type="button"
                      onClick={chip.onRemove}
                      aria-label={`Bỏ lọc ${moTaDayDu}`}
                      className="relative inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[var(--primary)] transition-[background-color,transform] duration-[var(--duration-fast)] ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[color-mix(in_srgb,var(--primary)_18%,transparent)] active:scale-[0.92] after:absolute after:-inset-3 after:content-[''] [@media(hover:hover)_and_(pointer:fine)]:after:hidden cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--primary)]"
                    >
                      <X className="h-3 w-3" strokeWidth={2.3} aria-hidden="true" />
                    </button>
                  </span>
                );
              })
            : null}

          {coChip && extra ? (
            <span
              aria-hidden="true"
              className={cn(
                'mx-0.5 h-4 w-px shrink-0 bg-[var(--border-strong)]',
                !coChipDesktop && 'sm:hidden',
              )}
            />
          ) : null}

          {extra}

          {coChip && onResetFilters ? (
            <button
              type="button"
              onClick={onResetFilters}
              className={cn(
                "relative inline-flex h-7 shrink-0 items-center rounded-full px-2.5 text-xs font-medium text-[var(--error)] transition-[background-color,transform] duration-[var(--duration-fast)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--error-soft)] active:bg-[color-mix(in_srgb,var(--error)_18%,transparent)] active:scale-[0.97] after:absolute after:-inset-y-2 after:-inset-x-1 after:content-[''] [@media(hover:hover)_and_(pointer:fine)]:after:hidden cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--error)]",
                !coChipDesktop && 'sm:hidden',
              )}
            >
              Xóa lọc
            </button>
          ) : null}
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
  ariaLabel: string;
}

const TableFilterTriggerButton = forwardRef<HTMLButtonElement, TableFilterTriggerButtonProps>(
  ({ open, activeCount, mobileActiveCount, label, ariaLabel, className, ...props }, ref) => {
    const mobileCount = mobileActiveCount ?? activeCount;
    const dangBatDesktop = activeCount > 0;
    const dangBatMobile = mobileCount > 0;
    const tachDem = mobileCount !== activeCount;
    return (
      <Button
        ref={ref}
        type="button"
        variant={open || dangBatDesktop ? 'secondary' : 'outline'}
        size="sm"
        aria-label={ariaLabel}
        className={cn(
          'shrink-0 w-11 px-0 sm:w-auto sm:px-3.5',
          !open &&
            !dangBatDesktop &&
            dangBatMobile &&
            'max-sm:bg-[var(--primary-soft)] max-sm:text-[var(--primary)]',
          className,
        )}
        {...props}
      >
        <Filter
          filled={open || dangBatDesktop}
          className="h-4 w-4 sm:h-3.5 sm:w-3.5"
          aria-hidden="true"
        />
        <span className="hidden sm:inline">{label}</span>
        {tachDem ? (
          <>
            {dangBatMobile ? (
              <span className="pointer-events-none absolute -right-1 -top-1 inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[var(--primary-solid)] px-1 font-mono text-xs font-semibold leading-none text-[var(--text-on-primary)] shadow-[var(--shadow-subtle)] tabular-nums sm:hidden">
                {mobileCount}
              </span>
            ) : null}
            {dangBatDesktop ? (
              <span className="pointer-events-none absolute -right-1 -top-1 hidden h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[var(--primary-solid)] px-1 font-mono text-xs font-semibold leading-none text-[var(--text-on-primary)] shadow-[var(--shadow-subtle)] tabular-nums sm:inline-flex">
                {activeCount}
              </span>
            ) : null}
          </>
        ) : dangBatDesktop ? (
          <span className="pointer-events-none absolute -right-1 -top-1 inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[var(--primary-solid)] px-1 font-mono text-xs font-semibold leading-none text-[var(--text-on-primary)] shadow-[var(--shadow-subtle)] tabular-nums">
            {activeCount}
          </span>
        ) : null}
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
  /** Nhãn trên nút kích hoạt ở màn hình >= sm (mặc định: "Bộ lọc") */
  label?: string;
  /** Đặt lại bộ lọc trong Popover trên desktop */
  onReset?: () => void;
  /** Đặt lại toàn bộ bộ lọc trên mobile (< sm) nếu khác với `onReset` */
  onMobileReset?: () => void;
  /** Nút bổ sung nằm cạnh tiêu đề Popover */
  headerExtra?: ReactNode;
  children: ReactNode;
  triggerClassName?: string;
  contentClassName?: string;
  align?: 'start' | 'center' | 'end';
  onCloseAutoFocus?: (event: Event) => void;
}

/**
 * Nút mở Popover bộ lọc thống nhất:
 * - Mobile (< sm): nút tròn 44×44px (hoặc viên thuốc kèm badge khi đang có lọc).
 * - Desktop (>= sm): viên thuốc 36px thẳng trục với `MacSearchInput`, `MacSelect`, `Button`.
 */
export function TableFilterButton({
  open,
  onOpenChange,
  activeCount,
  mobileActiveCount,
  title = 'Bộ lọc',
  mobileTitle,
  label = 'Bộ lọc',
  onReset,
  onMobileReset,
  headerExtra,
  children,
  triggerClassName,
  contentClassName,
  align = 'end',
  onCloseAutoFocus,
}: TableFilterButtonProps) {
  const mobileCount = mobileActiveCount ?? activeCount;
  const dangBatDesktop = activeCount > 0;
  const dangBatMobile = mobileCount > 0;
  const tachReset = Boolean(onMobileReset && onMobileReset !== onReset);

  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger asChild>
        <TableFilterTriggerButton
          open={open}
          activeCount={activeCount}
          mobileActiveCount={mobileCount}
          label={label}
          className={triggerClassName}
          ariaLabel={
            Math.max(activeCount, mobileCount) > 0
              ? `${label} (${Math.max(activeCount, mobileCount)} đang bật)`
              : label
          }
        />
      </PopoverTrigger>
      <PopoverContent
        align={align}
        collisionPadding={16}
        onCloseAutoFocus={onCloseAutoFocus}
        className={cn(
          'mac-scroll-clean z-[75] max-h-[min(78dvh,580px)] w-[min(360px,calc(100vw-24px))] overflow-y-auto overscroll-contain p-4',
          contentClassName,
        )}
      >
        <div className="mb-3.5 flex items-center justify-between gap-2">
          <span className="text-[13.5px] font-semibold text-[var(--text-primary)]">
            {mobileTitle ? (
              <>
                <span className="sm:hidden">{mobileTitle}</span>
                <span className="hidden sm:inline">{title}</span>
              </>
            ) : (
              title
            )}
          </span>
          <div className="flex items-center gap-3">
            {headerExtra}
            {tachReset ? (
              <>
                {dangBatMobile && onMobileReset ? (
                  <button
                    type="button"
                    onClick={onMobileReset}
                    className="relative rounded-full px-2 py-0.5 text-xs font-medium text-[var(--error)] transition-[background-color,transform] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--error-soft)] active:bg-[color-mix(in_srgb,var(--error)_18%,transparent)] active:scale-[0.97] after:absolute after:-inset-2.5 after:content-[''] [@media(hover:hover)_and_(pointer:fine)]:after:hidden cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--error)] sm:hidden"
                  >
                    Xóa lọc
                  </button>
                ) : null}
                {dangBatDesktop && onReset ? (
                  <button
                    type="button"
                    onClick={onReset}
                    className="relative hidden rounded-full px-2 py-0.5 text-xs font-medium text-[var(--error)] transition-[background-color,transform] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--error-soft)] active:bg-[color-mix(in_srgb,var(--error)_18%,transparent)] active:scale-[0.97] after:absolute after:-inset-2.5 after:content-[''] [@media(hover:hover)_and_(pointer:fine)]:after:hidden cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--error)] sm:inline"
                  >
                    Xóa lọc
                  </button>
                ) : null}
              </>
            ) : dangBatDesktop && onReset ? (
              <button
                type="button"
                onClick={onReset}
                className="relative rounded-full px-2 py-0.5 text-xs font-medium text-[var(--error)] transition-[background-color,transform] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--error-soft)] active:bg-[color-mix(in_srgb,var(--error)_18%,transparent)] active:scale-[0.97] after:absolute after:-inset-2.5 after:content-[''] [@media(hover:hover)_and_(pointer:fine)]:after:hidden cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--error)]"
              >
                Xóa lọc
              </button>
            ) : null}
          </div>
        </div>
        {children}
      </PopoverContent>
    </Popover>
  );
}

/**
 * Nút xóa bộ lọc dùng chung toàn hệ thống — chữ đỏ nhẹ (`--error`), rê chuột nền đỏ nhạt (`--error-soft`),
 * đồng nhất chiều cao 36px desktop / 44px mobile với mọi điều khiển trên `TableToolbar` và `EmptyState`.
 */
export function TableClearFilterButton({
  label = 'Xóa lọc',
  className,
  ...props
}: Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> & { label?: string }) {
  return (
    <Button
      type="button"
      variant="destructive-ghost"
      size="sm"
      className={cn('shrink-0', className)}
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
          className="block text-xs font-medium text-[var(--text-primary)]"
        >
          {label}
        </label>
      ) : (
        <span className="block text-xs font-medium text-[var(--text-primary)]">{label}</span>
      )}
      {children}
    </div>
  );
}

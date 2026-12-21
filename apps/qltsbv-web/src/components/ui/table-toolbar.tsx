'use client';

import {
  forwardRef,
  type ButtonHTMLAttributes,
  type ReactNode,
} from 'react';
import { Filter } from '@/components/icons/qltsbv-icons';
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
  /** Giữ lại trong props để tương thích API (không còn hiển thị dải chip bên dưới thanh công cụ) */
  chips?: TableFilterChip[];
  /** Giữ lại trong props để tương thích API (nút xóa bộ lọc đặt trực tiếp trên thanh công cụ và trong Popover) */
  onResetFilters?: () => void;
  /** Hàng phụ theo ngữ cảnh (ví dụ: dải chọn nhanh các tầng của một khoa nhiều tầng) */
  extra?: ReactNode;
  /** Cho phép tự xuống hàng trên mobile (< sm) khi bộ lọc xổ trực tiếp nằm cùng hàng */
  wrap?: boolean;
  className?: string;
}

/**
 * Thanh công cụ bảng dữ liệu chuẩn macOS 27 dùng chung toàn hệ thống:
 * - Trái = Ô tìm kiếm, Phải = Các `MacSelect` lọc trực tiếp (+ nút phụ / bộ lọc nâng cao nếu có).
 * - Tự xuống hàng gọn trên màn hình trung bình, không tràn ngang ở mọi độ rộng 320–1440px.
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
        variant={open || dangBatDesktop ? 'secondary' : 'control'}
        size="sm"
        aria-label={ariaLabel}
        className={cn(
          'shrink-0 w-[var(--control-h-touch)] px-0 sm:w-auto sm:px-3.5',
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
          className="h-[var(--icon-md)] w-[var(--icon-md)] sm:h-[var(--icon-sm)] sm:w-[var(--icon-sm)]"
          aria-hidden="true"
        />
        <span className="hidden sm:inline">{label}</span>
        {tachDem ? (
          <>
            {dangBatMobile ? (
              <span className="pointer-events-none absolute -right-1 -top-1 inline-flex h-5 min-w-5 items-center justify-center rounded-[var(--radius-pill)] bg-[var(--primary-solid)] px-1.5 font-mono text-[length:var(--text-caption)] font-semibold leading-none text-[var(--text-on-primary)] shadow-[var(--shadow-subtle)] tabular-nums sm:hidden">
                {mobileCount}
              </span>
            ) : null}
            {dangBatDesktop ? (
              <span className="pointer-events-none absolute -right-1 -top-1 hidden h-5 min-w-5 items-center justify-center rounded-[var(--radius-pill)] bg-[var(--primary-solid)] px-1.5 font-mono text-[length:var(--text-caption)] font-semibold leading-none text-[var(--text-on-primary)] shadow-[var(--shadow-subtle)] tabular-nums sm:inline-flex">
                {activeCount}
              </span>
            ) : null}
          </>
        ) : dangBatDesktop ? (
          <span className="pointer-events-none absolute -right-1 -top-1 inline-flex h-5 min-w-5 items-center justify-center rounded-[var(--radius-pill)] bg-[var(--primary-solid)] px-1.5 font-mono text-[length:var(--text-caption)] font-semibold leading-none text-[var(--text-on-primary)] shadow-[var(--shadow-subtle)] tabular-nums">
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
              ? `${label} (đang áp dụng ${Math.max(activeCount, mobileCount)} điều kiện)`
              : label
          }
        />
      </PopoverTrigger>
      <PopoverContent
        align={align}
        collisionPadding={16}
        onCloseAutoFocus={onCloseAutoFocus}
        className={cn(
          'mac-scroll-clean z-[var(--z-filter-popover)] max-h-[var(--filter-popover-max-h)] w-[min(var(--filter-popover-w),calc(100vw-24px))] overflow-y-auto overscroll-contain p-4',
          contentClassName,
        )}
      >
        <div className="mb-3.5 flex items-center justify-between gap-2">
          <span className="text-[length:var(--text-subheading)] font-semibold text-[var(--text-primary)]">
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
                    className="relative rounded-[var(--radius-pill)] px-2 py-0.5 text-[length:var(--text-caption)] font-medium text-[var(--error)] transition-[background-color,transform] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--error-soft)] active:bg-[var(--error-soft-hover)] active:scale-[0.97] after:absolute after:-inset-2.5 after:content-[''] [@media(hover:hover)_and_(pointer:fine)]:after:hidden cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--error)] sm:hidden"
                  >
                    Đặt lại
                  </button>
                ) : null}
                {dangBatDesktop && onReset ? (
                  <button
                    type="button"
                    onClick={onReset}
                    className="relative hidden rounded-[var(--radius-pill)] px-2 py-0.5 text-[length:var(--text-caption)] font-medium text-[var(--error)] transition-[background-color,transform] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--error-soft)] active:bg-[var(--error-soft-hover)] active:scale-[0.97] after:absolute after:-inset-2.5 after:content-[''] [@media(hover:hover)_and_(pointer:fine)]:after:hidden cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--error)] sm:inline"
                  >
                    Đặt lại
                  </button>
                ) : null}
              </>
            ) : dangBatDesktop && onReset ? (
              <button
                type="button"
                onClick={onReset}
                className="relative rounded-[var(--radius-pill)] px-2 py-0.5 text-[length:var(--text-caption)] font-medium text-[var(--error)] transition-[background-color,transform] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--error-soft)] active:bg-[var(--error-soft-hover)] active:scale-[0.97] after:absolute after:-inset-2.5 after:content-[''] [@media(hover:hover)_and_(pointer:fine)]:after:hidden cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--error)]"
              >
                Đặt lại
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
  label = 'Đặt lại',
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
          className="block text-[length:var(--text-caption)] font-medium text-[var(--text-primary)]"
        >
          {label}
        </label>
      ) : (
        <span className="block text-[length:var(--text-caption)] font-medium text-[var(--text-primary)]">{label}</span>
      )}
      {children}
    </div>
  );
}

import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/**
 * Thanh tiêu đề chuẩn cho các trang quản lý:
 * - Desktop (>= 1024px): tiêu đề H1 bên trái + cụm lọc/thao tác bên phải.
 * - Mobile / Tablet (< 1024px): Top Chrome nổi đã hiển thị tiêu đề trang ở chính giữa,
 *   nên H1 giữ `sr-only` cho ngữ nghĩa truy cập và không lặp chữ 2 lần; chỉ hiện gọn
 *   tóm tắt (nếu có) + cụm nút thao tác thẳng hàng.
 */
export function PageHeader({
  title,
  actions,
  mobileSummary,
  className,
  titleClassName,
  actionsClassName,
}: {
  title: ReactNode;
  actions?: ReactNode;
  /** Nhãn tóm tắt ngắn gọn hiển thị bên trái hàng nút trên Mobile (< 1024px) thay cho tiêu đề bị lặp */
  mobileSummary?: ReactNode;
  className?: string;
  titleClassName?: string;
  actionsClassName?: string;
}) {
  const coNoiDungMobile = Boolean(actions || mobileSummary);

  return (
    <div
      className={cn(
        coNoiDungMobile
          ? 'flex min-h-9 shrink-0 flex-wrap items-center justify-between gap-2'
          : 'contents lg:flex lg:min-h-9 lg:shrink-0 lg:flex-wrap lg:items-center lg:justify-between lg:gap-2.5',
        className,
      )}
    >
      <h1
        title={typeof title === 'string' ? title : undefined}
        className={cn(
          'sr-only min-w-0 line-clamp-2 text-[length:var(--text-page-title)] font-semibold leading-snug tracking-tight text-[var(--text-primary)] text-balance lg:not-sr-only',
          titleClassName,
        )}
      >
        {title}
      </h1>
      {mobileSummary ? (
        <div className="min-w-0 text-[length:var(--text-label)] font-medium tabular-nums text-[var(--text-primary)] opacity-75 lg:hidden">
          {mobileSummary}
        </div>
      ) : null}
      {actions ? (
        <div
          className={cn(
            'flex w-full flex-wrap items-center gap-2 sm:w-auto sm:justify-end',
            !mobileSummary && 'max-lg:justify-between',
            actionsClassName,
          )}
        >
          {actions}
        </div>
      ) : null}
    </div>
  );
}

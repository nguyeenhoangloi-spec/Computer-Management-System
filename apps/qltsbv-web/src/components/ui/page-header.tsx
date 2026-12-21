import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/**
 * Thanh tiêu đề chuẩn cho các trang quản lý: tiêu đề H1 bên trái + cụm lọc/thao tác bên phải.
 */
export function PageHeader({
  title,
  actions,
  className,
  titleClassName,
  actionsClassName,
}: {
  title: ReactNode;
  actions?: ReactNode;
  className?: string;
  titleClassName?: string;
  actionsClassName?: string;
}) {
  return (
    <div
      className={cn(
        'flex min-h-9 shrink-0 flex-wrap items-center justify-between gap-2.5',
        className,
      )}
    >
      <h1
        title={typeof title === 'string' ? title : undefined}
        className={cn(
          'min-w-0 line-clamp-2 text-[length:var(--text-page-title)] font-semibold leading-snug tracking-tight text-[var(--text-primary)] text-balance',
          titleClassName,
        )}
      >
        {title}
      </h1>
      {actions ? (
        <div
          className={cn(
            'flex w-full flex-wrap items-center gap-2 sm:w-auto sm:justify-end',
            actionsClassName,
          )}
        >
          {actions}
        </div>
      ) : null}
    </div>
  );
}

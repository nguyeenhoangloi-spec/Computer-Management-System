import type { ReactNode } from 'react';
import { AlertTriangle, Inbox, MacIconTile, RefreshCw } from '@/components/icons/qltsbv-icons';
import { cn } from '@/lib/utils';
import { Button } from './button';

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'animate-pulse rounded-[var(--radius-8)] bg-[var(--bg-subtle)]',
        className,
      )}
      aria-hidden="true"
    />
  );
}

export function EmptyState({
  tieuDe,
  moTa,
  hanhDong,
}: {
  tieuDe: string;
  moTa: string;
  hanhDong?: ReactNode;
}) {
  return (
    <div className="mac-card flex flex-col items-center justify-center px-6 py-12 text-center">
      <MacIconTile tone="neutral" size="lg" className="mb-3">
        <Inbox className="h-6 w-6" aria-hidden="true" />
      </MacIconTile>
      <p className="text-sm font-semibold text-[var(--text-primary)]">{tieuDe}</p>
      <p className="mt-1 max-w-md text-xs text-[var(--text-secondary)]">{moTa}</p>
      {hanhDong ? <div className="mt-4">{hanhDong}</div> : null}
    </div>
  );
}

export function ErrorState({
  tieuDe = 'Lỗi tải dữ liệu',
  thongDiep,
  onThuLai,
}: {
  tieuDe?: string;
  thongDiep: string;
  onThuLai?: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex flex-col items-start justify-between gap-4 rounded-[var(--radius-12)] bg-[var(--error-soft)] p-5 shadow-[var(--shadow-subtle)] sm:flex-row sm:items-center"
    >
      <div className="flex items-start gap-3">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[var(--error)]" aria-hidden="true" />
        <div>
          <p className="text-sm font-semibold text-[var(--text-primary)]">{tieuDe}</p>
          <p className="mt-0.5 text-xs text-[var(--text-secondary)]">{thongDiep}</p>
        </div>
      </div>
      {onThuLai ? (
        <Button type="button" variant="outline" size="sm" onClick={onThuLai}>
          <RefreshCw className="h-3.5 w-3.5" />
          Thử lại
        </Button>
      ) : null}
    </div>
  );
}

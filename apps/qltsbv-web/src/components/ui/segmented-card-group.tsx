'use client';

import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/**
 * Khung nhóm thẻ phân đoạn xếp tầng chuẩn toàn hệ thống:
 * - Tách từng thẻ bằng khoảng hở `--seg-gap` (4px), bo đầu/cuối `--radius-card-sheet` (18px), bo cạnh tiếp giáp `--radius-seg-inner` (6px).
 * - Đọc toàn bộ cỡ chữ, chiều cao tối thiểu và khoảng đệm từ bộ token `--seg-*` trong `packages/ui/src/tokens.css`.
 */
export const LOP_NHOM_THE_PHAN_DOAN =
  'flex flex-col gap-[var(--seg-gap)] [&>*]:rounded-[var(--radius-seg-inner)] [&>*:first-child]:rounded-t-[var(--radius-card-sheet)] [&>*:last-child]:rounded-b-[var(--radius-card-sheet)]';

export const LOP_DEM_THE_PHAN_DOAN = 'px-[var(--seg-card-px)] py-[var(--seg-card-py)]';

export type NenThePhanDoan = 'sheet' | 'card' | 'settings' | 'inset';

const LOP_NEN_THE_PHAN_DOAN: Record<NenThePhanDoan, string> = {
  sheet:
    'bg-[var(--bg-subtle)] in-data-[ui-panel-mode=right]:bg-[var(--right-sheet-card-bg)] in-data-[ui-panel-mode=right]:shadow-[var(--right-sheet-card-shadow)]',
  card: 'bg-[var(--right-sheet-card-bg)] shadow-[var(--right-sheet-card-shadow)]',
  settings: 'bg-[var(--bg-settings-cell)]',
  inset: 'bg-[var(--bg-inset)] [[data-ui-panel-mode=right]_&]:bg-[var(--right-sheet-card-bg)]',
};

export function lopThePhanDoan(nen: NenThePhanDoan = 'sheet', className?: string): string {
  return cn(LOP_NEN_THE_PHAN_DOAN[nen], LOP_DEM_THE_PHAN_DOAN, className);
}

export function SegmentedCardGroup({
  tieuDe,
  ariaLabel,
  phuDePhai,
  asDl = false,
  role,
  tgSettingsGroup = false,
  className,
  headingClassName,
  listClassName,
  children,
}: {
  tieuDe?: string;
  ariaLabel?: string;
  phuDePhai?: ReactNode;
  asDl?: boolean;
  role?: 'radiogroup';
  tgSettingsGroup?: boolean;
  className?: string;
  headingClassName?: string;
  listClassName?: string;
  children: ReactNode;
}) {
  const khungClass = cn(LOP_NHOM_THE_PHAN_DOAN, listClassName);
  const nhanAria = ariaLabel ?? tieuDe;

  return (
    <section
      aria-label={nhanAria}
      className={cn('flex flex-col gap-[var(--seg-heading-gap)]', className)}
    >
      {tieuDe ? (
        phuDePhai ? (
          <div className="flex items-center justify-between gap-2 px-[var(--seg-heading-px)]">
            <h3
              className={cn(
                'text-[length:var(--seg-heading-size)] font-semibold leading-snug text-[var(--primary)]',
                headingClassName,
              )}
            >
              {tieuDe}
            </h3>
            {phuDePhai}
          </div>
        ) : (
          <h3
            className={cn(
              'px-[var(--seg-heading-px)] text-[length:var(--seg-heading-size)] font-semibold leading-snug text-[var(--primary)]',
              headingClassName,
            )}
          >
            {tieuDe}
          </h3>
        )
      ) : null}

      {asDl ? (
        <dl className={khungClass}>{children}</dl>
      ) : (
        <div
          role={role}
          aria-label={role ? tieuDe : undefined}
          data-tg-settings-group={tgSettingsGroup ? 'true' : undefined}
          className={khungClass}
        >
          {children}
        </div>
      )}
    </section>
  );
}

/**
 * Dòng thông tin nhãn–giá trị nằm ngang trong thẻ phân đoạn (Nhật ký hoạt động, v.v.):
 * - Chiều cao tối thiểu `--seg-card-min-h` (52px), đệm `--seg-card-px` × `--seg-card-py` (16px × 14px)
 * - Cỡ chữ đồng nhất `--seg-card-text-size` (15px) cho cả nhãn và giá trị, căn giữa dọc gọn gàng.
 */
export function SegmentedKeyValueRow({
  nhan,
  giaTri,
  nen = 'sheet',
  mono = false,
  selectAll = false,
  className,
}: {
  nhan: string;
  giaTri: ReactNode;
  nen?: NenThePhanDoan;
  mono?: boolean;
  selectAll?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        lopThePhanDoan(nen),
        'flex min-h-[var(--seg-card-min-h)] flex-col justify-center gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-4',
        className,
      )}
    >
      <dt className="shrink-0 text-[length:var(--seg-card-label-size)] font-normal leading-snug text-[var(--text-primary)] opacity-75 sm:text-[length:var(--seg-card-text-size)]">
        {nhan}
      </dt>
      <dd
        className={cn(
          'min-w-0 text-[length:var(--seg-card-text-size)] leading-snug tabular-nums [overflow-wrap:anywhere] sm:text-right',
          mono && 'font-mono text-[length:var(--seg-card-label-size)] sm:text-[length:var(--seg-card-text-size)]',
          selectAll && 'select-all',
        )}
      >
        {giaTri}
      </dd>
    </div>
  );
}

/**
 * Cặp nhãn trên (`--seg-card-label-size`, 14px) + giá trị dưới (`--seg-card-text-size`, 15px)
 * dùng cho lưới chi tiết máy tính và thẻ thông tin tĩnh trong Ngăn Cài đặt.
 */
export function SegmentedStackedField({
  nhan,
  giaTri,
  mono = false,
  className,
}: {
  nhan: string;
  giaTri: ReactNode;
  mono?: boolean;
  className?: string;
}) {
  return (
    <div className={cn('min-w-0', className)}>
      <dt className="text-[length:var(--seg-card-label-size)] font-normal leading-snug text-[var(--text-primary)] opacity-75">
        {nhan}
      </dt>
      <dd
        className={cn(
          'mt-0.5 text-[length:var(--seg-card-text-size)] font-medium leading-snug text-[var(--text-primary)] tabular-nums [overflow-wrap:anywhere]',
          mono && 'font-mono text-[length:var(--seg-card-label-size)] sm:text-[length:var(--seg-card-text-size)]',
        )}
      >
        {giaTri}
      </dd>
    </div>
  );
}

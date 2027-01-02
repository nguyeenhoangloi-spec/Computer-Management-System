'use client';

import * as React from 'react';
import { DataTableFooter } from '@/components/ui/data-table';
import { Skeleton } from '@/components/ui/empty-error-state';
import { type NocoRowHeight } from '@/components/ui/noco-data-grid';
import { cn } from '@/lib/utils';
import { useGiaoDienStore } from '@/stores/giao-dien.store';

export type DataTableSkeletonCellVariant =
  | 'code'
  | 'mono'
  | 'primary'
  | 'primary-sub'
  | 'text'
  | 'badge'
  | 'badges'
  | 'status-dot'
  | 'number'
  | 'avatar-text'
  | 'icon-text'
  | 'actions'
  | 'checkbox'
  | 'switch'
  | 'date';

export interface DataTableSkeletonColumn {
  /** Độ rộng cột CSS (ví dụ '14%', '160px'). Ưu tiên `size` (px) khi muốn khớp 1:1 công thức co giãn 100cqw của `NocoDataGrid` */
  width?: string;
  /** Độ rộng gốc theo px khớp 1:1 `ColumnDef.size` của `NocoDataGrid` */
  size?: number;
  /** Khớp cột ghim trái/phải của `NocoDataGrid` (giữ cứng độ rộng & vạch chia 1.5px) */
  pinned?: 'left' | 'right';
  /** Độ rộng thanh tiêu đề cột (ví dụ '62%' hoặc '96px') */
  headerWidth?: string;
  /** Hiện/ẩn icon 16×16 bên trái tiêu đề cột (mặc định true trừ `checkbox` & `actions`) */
  hasHeaderIcon?: boolean;
  /** Khớp padding `pl-3 pr-1.5` khi cột có menu tiêu đề của `NocoDataGrid` (mặc định true trừ `checkbox` & `actions`) */
  hasHeaderMenu?: boolean;
  /** Dạng nội dung ô để mô phỏng đúng chiều cao & nhịp dòng của dữ liệu thực */
  variant?: DataTableSkeletonCellVariant;
  align?: 'left' | 'center' | 'right';
  /** Số nút icon cho variant='actions' (mặc định 2) */
  actionCount?: number;
  /** Render ô skeleton tùy biến cho các bảng có cấu trúc ô đặc thù */
  renderCell?: (rowIdx: number) => React.ReactNode;
}

const WIDTH_CYCLE_PRIMARY = [78, 64, 86, 58, 74, 82, 62, 70, 88, 66];
const WIDTH_CYCLE_SUB = [56, 48, 64, 44, 58, 52, 60, 46, 54, 50];
const WIDTH_CYCLE_TEXT = [72, 58, 80, 52, 68, 76, 60, 64, 74, 56];
const WIDTH_CYCLE_CODE = [68, 76, 62, 72, 66, 74, 60, 70, 64, 72];
const WIDTH_CYCLE_BADGE = [84, 96, 78, 92, 88, 80, 94, 86, 82, 90];

function pickWidth(cycle: readonly number[], rowIdx: number, colIdx: number): number {
  return cycle[(rowIdx + colIdx * 3) % cycle.length]!;
}

/**
 * Vùng bọc đồng bộ thời điểm xuất hiện skeleton + chuẩn thuộc tính trợ năng (`role="status"`, `aria-busy="true"`).
 * - `treHienThi = true` (mặc định): giữ nguyên 100% khung kích thước từ frame 0, chỉ hòa tan hiện sau 160ms để không chớp xám khi tải nhanh.
 * - `treHienThi = false`: hiện tức thì ở frame 0 (dùng cho App Shell, Drawer/Dialog đang trượt mở hoặc `<Suspense>`).
 */
export function SkeletonRegion({
  treHienThi = true,
  ariaLabel = 'Đang tải dữ liệu',
  surface,
  className,
  children,
}: {
  treHienThi?: boolean;
  ariaLabel?: string;
  surface?: 'canvas' | 'surface';
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label={ariaLabel}
      data-skeleton-surface={surface}
      className={cn(treHienThi ? 'mac-skeleton-delayed' : 'mac-skeleton-group', className)}
    >
      {children}
    </div>
  );
}

/**
 * Ô tìm kiếm giả khớp 1:1 `MacSearchInput` (`mac-field-ring` viền mảnh, nền trắng `--bg-input`,
 * cao `--control-h-touch` Mobile / `--control-h-toolbar` Desktop, icon kính lúp 16px và thanh chữ shimmer mảnh bên trong).
 */
export function SearchInputSkeleton({
  placeholderWidth = 148,
  className,
}: {
  placeholderWidth?: number | string;
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      data-skeleton-surface="canvas"
      className={cn(
        'mac-field-ring flex h-[var(--control-h-touch)] min-h-[var(--control-h-touch)] w-full min-w-0 items-center gap-2.5 rounded-[var(--radius-pill)] bg-[var(--bg-input)] px-3.5 sm:w-[var(--control-w-search)] sm:max-w-full sm:shrink-0 md:h-[var(--control-h-toolbar)] md:min-h-[var(--control-h-toolbar)]',
        className,
      )}
    >
      <Skeleton className="h-[var(--icon-md)] w-[var(--icon-md)] shrink-0 rounded-full" />
      <Skeleton
        className="h-3.5 max-w-[75%] rounded-[var(--radius-4)]"
        style={{ width: placeholderWidth }}
      />
    </div>
  );
}

function renderSkeletonCellContent(
  col: DataTableSkeletonColumn,
  rowIdx: number,
  colIdx: number,
) {
  if (col.renderCell) {
    return col.renderCell(rowIdx);
  }

  const variant = col.variant ?? 'text';

  switch (variant) {
    case 'code':
      return (
        <Skeleton
          className="h-3.5 rounded-[var(--radius-4)]"
          style={{ width: `${pickWidth(WIDTH_CYCLE_CODE, rowIdx, colIdx)}%`, maxWidth: 112 }}
        />
      );
    case 'mono':
      return (
        <Skeleton
          className="h-3.5 rounded-[var(--radius-4)]"
          style={{ width: `${pickWidth(WIDTH_CYCLE_CODE, rowIdx, colIdx)}%`, maxWidth: 144 }}
        />
      );
    case 'primary':
      return (
        <Skeleton
          className="h-4 rounded-[var(--radius-4)]"
          style={{ width: `${pickWidth(WIDTH_CYCLE_PRIMARY, rowIdx, colIdx)}%` }}
        />
      );
    case 'primary-sub':
      return (
        <div className="flex w-full min-w-0 flex-col gap-0.5">
          <div className="flex h-[20px] items-center">
            <Skeleton
              className="h-3.5 rounded-[var(--radius-4)]"
              style={{ width: `${pickWidth(WIDTH_CYCLE_PRIMARY, rowIdx, colIdx)}%` }}
            />
          </div>
          <div className="flex h-[18px] items-center">
            <Skeleton
              className="h-3 rounded-[var(--radius-4)]"
              style={{ width: `${pickWidth(WIDTH_CYCLE_SUB, rowIdx, colIdx)}%` }}
            />
          </div>
        </div>
      );
    case 'avatar-text':
      return (
        <div className="flex w-full min-w-0 items-center gap-2.5 py-0.5">
          <Skeleton className="h-8 w-8 shrink-0 rounded-full" />
          <div className="flex min-w-0 flex-1 flex-col gap-1.5">
            <Skeleton
              className="h-3.5 rounded-[var(--radius-4)]"
              style={{ width: `${pickWidth(WIDTH_CYCLE_PRIMARY, rowIdx, colIdx)}%` }}
            />
            <Skeleton
              className="h-3 rounded-[var(--radius-4)]"
              style={{ width: `${pickWidth(WIDTH_CYCLE_SUB, rowIdx, colIdx)}%` }}
            />
          </div>
        </div>
      );
    case 'icon-text':
      return (
        <div className="flex w-full min-w-0 items-center gap-2">
          <Skeleton className="h-5 w-5 shrink-0 rounded-[var(--radius-4)]" />
          <Skeleton
            className="h-3.5 rounded-[var(--radius-4)]"
            style={{ width: `${pickWidth(WIDTH_CYCLE_TEXT, rowIdx, colIdx)}%` }}
          />
        </div>
      );
    case 'status-dot':
      return (
        <div className="flex w-full min-w-0 items-center gap-2">
          <Skeleton className="h-2.5 w-2.5 shrink-0 rounded-full" />
          <Skeleton
            className="h-3.5 rounded-[var(--radius-4)]"
            style={{ width: pickWidth(WIDTH_CYCLE_BADGE, rowIdx, colIdx) }}
          />
        </div>
      );
    case 'badge':
      return (
        <Skeleton
          className="h-6 rounded-full"
          style={{ width: pickWidth(WIDTH_CYCLE_BADGE, rowIdx, colIdx) }}
        />
      );
    case 'badges':
      return (
        <div className="flex w-full min-w-0 items-center gap-1.5">
          <Skeleton
            className="h-6 shrink-0 rounded-full"
            style={{ width: 64 + ((rowIdx + colIdx) % 3) * 12 }}
          />
          <Skeleton
            className="h-6 shrink-0 rounded-full"
            style={{ width: 48 + ((rowIdx + colIdx + 1) % 2) * 14 }}
          />
        </div>
      );
    case 'number':
      return (
        <Skeleton
          className="h-3.5 rounded-[var(--radius-4)]"
          style={{ width: 32 + ((rowIdx + colIdx) % 3) * 10 }}
        />
      );
    case 'date':
      return (
        <Skeleton
          className="h-3.5 rounded-[var(--radius-4)]"
          style={{ width: 92 + ((rowIdx + colIdx) % 2) * 18 }}
        />
      );
    case 'checkbox':
      return <Skeleton className="h-[var(--checkbox-size)] w-[var(--checkbox-size)] rounded-[var(--radius-checkbox)]" />;
    case 'switch':
      return <Skeleton className="h-[var(--switch-h)] w-[var(--switch-w)] rounded-full" />;
    case 'actions': {
      const count = col.actionCount ?? 2;
      return (
        <div className="flex items-center justify-end gap-1">
          {Array.from({ length: count }).map((_, idx) => (
            <span
              key={idx}
              className="inline-flex h-[var(--control-h-action-sm)] w-[var(--control-h-action-sm)] shrink-0 items-center justify-center"
            >
              <Skeleton className="h-4 w-4 rounded-[var(--radius-4)]" />
            </span>
          ))}
        </div>
      );
    }
    case 'text':
    default:
      return (
        <Skeleton
          className="h-3.5 rounded-[var(--radius-4)]"
          style={{ width: `${pickWidth(WIDTH_CYCLE_TEXT, rowIdx, colIdx)}%` }}
        />
      );
  }
}

/**
 * Khung skeleton bảng chuẩn NocoDB / DataTableCard khớp 1:1 bề ngang full-bleed,
 * chiều cao tiêu đề (`--noco-grid-header-h: 38px`), chiều rộng cột STT gutter (`52/56/88px`),
 * công thức chia độ rộng 100cqw, mật độ dòng (`short/medium/tall/extra-tall`) và thanh phân trang dưới chân
 * để triệt tiêu hoàn toàn Layout Shift (0px) khi dữ liệu API tải xong.
 */
export function DataTableSkeleton({
  columns,
  rows = 10,
  hasIndexGutter = true,
  indexGutterWidth,
  selectable = true,
  hasExpand = false,
  rowHeight,
  hasFooter = true,
  hasPageSize = true,
  showSubbar = true,
  fullBleed = true,
  treHienThi = true,
  scrollClassName,
  ariaLabel = 'Đang tải bảng dữ liệu',
  className,
}: {
  columns: ReadonlyArray<DataTableSkeletonColumn>;
  rows?: number;
  /** Hiển thị cột STT bên trái khớp `createNocoIndexColumn` */
  hasIndexGutter?: boolean;
  /** Ghi đè độ rộng cột STT gutter (px). Mặc định tự tính theo `hasExpand` (88) / `selectable` (56) / chỉ số (52) */
  indexGutterWidth?: number;
  /** Khớp `createNocoIndexColumn({ selectable })` (56px khi true, 52px khi false) */
  selectable?: boolean;
  /** Khớp `createNocoIndexColumn({ onExpandRow })` (88px khi true) */
  hasExpand?: boolean;
  /** Ghi đè chiều cao dòng nếu bảng cố định mật độ thay vì theo `matDoBang` toàn cục */
  rowHeight?: NocoRowHeight;
  /** Hiển thị thanh phân trang giả bên dưới khớp `DataTablePagination` */
  hasFooter?: boolean;
  /** Hiển thị nút icon chọn số dòng / trang (44px mobile / 36px desktop) trong footer */
  hasPageSize?: boolean;
  /** Hiển thị cụm nút `Chiều cao` & `X/Y cột` của `NocoDataGrid` trong footer */
  showSubbar?: boolean;
  fullBleed?: boolean;
  /** Trì hoãn hiện 160ms (mặc định true); đặt false để hiện tức thì ở frame 0 */
  treHienThi?: boolean;
  /** Khớp `scrollClassName` của `NocoDataGrid` */
  scrollClassName?: string;
  ariaLabel?: string;
  className?: string;
}) {
  const matDoBang = useGiaoDienStore((s) => s.matDoBang);
  const rowHeightAttr: NocoRowHeight =
    rowHeight ?? (matDoBang === 'chat' ? 'short' : matDoBang === 'thoang' ? 'tall' : 'medium');

  const resolvedGutterWidth =
    indexGutterWidth ?? (hasExpand ? 88 : selectable ? 56 : 52);

  // Khi tất cả cột khai báo `size` (px), áp dụng đúng công thức 100cqw và vị trí sticky ghim cột của `NocoDataGrid`
  // để từng đường kẻ dọc & cột ghim trái/phải của skeleton khớp đến từng pixel với lưới dữ liệu thật ở mọi viewport.
  const usesExactSizes = columns.length > 0 && columns.every((c) => typeof c.size === 'number');
  const orderedColumns = usesExactSizes
    ? [
        ...columns.filter((c) => c.pinned === 'left'),
        ...columns.filter((c) => !c.pinned),
        ...columns.filter((c) => c.pinned === 'right'),
      ]
    : columns;

  const totalTableWidth = usesExactSizes
    ? (hasIndexGutter ? resolvedGutterWidth : 0) +
      orderedColumns.reduce((sum, c) => sum + (c.size ?? 140), 0)
    : 0;
  const growColumns = usesExactSizes ? orderedColumns.filter((c) => !c.pinned) : [];
  const growBaseSum = growColumns.reduce((sum, c) => sum + (c.size ?? 140), 0);

  const lastLeftPinnedIdx = orderedColumns.reduce(
    (last, col, idx) => (col.pinned === 'left' ? idx : last),
    -1,
  );
  const firstRightPinnedIdx = orderedColumns.findIndex((col) => col.pinned === 'right');

  const leftOffsets: number[] = [];
  const rightOffsets: number[] = [];
  if (usesExactSizes) {
    let leftAcc = hasIndexGutter ? resolvedGutterWidth : 0;
    for (let i = 0; i < orderedColumns.length; i += 1) {
      const col = orderedColumns[i]!;
      if (col.pinned === 'left') {
        leftOffsets[i] = leftAcc;
        leftAcc += col.size ?? 140;
      }
    }
    let rightAcc = 0;
    for (let i = orderedColumns.length - 1; i >= 0; i -= 1) {
      const col = orderedColumns[i]!;
      if (col.pinned === 'right') {
        rightOffsets[i] = rightAcc;
        rightAcc += col.size ?? 140;
      }
    }
  }

  const resolveColStyle = (col: DataTableSkeletonColumn): React.CSSProperties | undefined => {
    if (usesExactSizes && typeof col.size === 'number') {
      if (!col.pinned && growBaseSum > 0) {
        const ratio = (col.size / growBaseSum).toFixed(6);
        return {
          width: `calc(${col.size}px + max(0px, 100cqw - ${totalTableWidth}px) * ${ratio})`,
        };
      }
      return { width: `${col.size}px` };
    }
    return col.width ? { width: col.width } : undefined;
  };

  const resolveGutterStickyStyle = (isHeader: boolean): React.CSSProperties | undefined => {
    if (!usesExactSizes) return undefined;
    return {
      width: resolvedGutterWidth,
      minWidth: resolvedGutterWidth,
      maxWidth: resolvedGutterWidth,
      position: 'sticky',
      left: '0px',
      zIndex: isHeader ? 30 : 10,
    };
  };

  const resolveCellStickyStyle = (
    col: DataTableSkeletonColumn,
    idx: number,
    isHeader: boolean,
  ): React.CSSProperties | undefined => {
    if (!usesExactSizes) return undefined;
    if (col.pinned === 'left' && typeof col.size === 'number') {
      return {
        width: col.size,
        minWidth: col.size,
        maxWidth: col.size,
        position: 'sticky',
        left: `${leftOffsets[idx] ?? 0}px`,
        zIndex: isHeader ? 30 : 10,
      };
    }
    if (col.pinned === 'right' && typeof col.size === 'number') {
      return {
        width: col.size,
        minWidth: col.size,
        maxWidth: col.size,
        position: 'sticky',
        right: `${rightOffsets[idx] ?? 0}px`,
        zIndex: isHeader ? 30 : 10,
      };
    }
    return isHeader ? { position: 'sticky', zIndex: 20 } : undefined;
  };

  return (
    <div
      role="status"
      aria-busy="true"
      aria-label={ariaLabel}
      className={cn(
        treHienThi ? 'mac-skeleton-delayed' : 'mac-skeleton-group',
        'flex min-h-0 flex-1 flex-col',
        fullBleed && 'noco-grid-full',
        className,
      )}
    >
      <div className="noco-grid-frame flex min-h-0 flex-1 flex-col">
        <div className="relative flex min-h-0 flex-1 flex-col">
          <div
            className={cn(
              'noco-grid-scroll mac-scroll-clean relative min-h-0 flex-1 overflow-y-hidden',
              usesExactSizes ? 'overflow-x-auto' : 'overflow-x-hidden',
              scrollClassName,
            )}
          >
            <table
              aria-hidden="true"
              data-row-height={rowHeightAttr}
              style={
                usesExactSizes
                  ? { width: `max(100cqw, ${totalTableWidth}px)` }
                  : undefined
              }
              className={cn('noco-grid-table text-left', !usesExactSizes && 'w-full')}
            >
              <colgroup>
                {hasIndexGutter ? <col style={{ width: `${resolvedGutterWidth}px` }} /> : null}
                {orderedColumns.map((col, idx) => (
                  <col key={idx} style={resolveColStyle(col)} />
                ))}
              </colgroup>
              <thead>
                <tr>
                  {hasIndexGutter ? (
                    <th
                      data-gutter="true"
                      data-pin-edge={lastLeftPinnedIdx === -1 && usesExactSizes ? 'left' : undefined}
                      style={resolveGutterStickyStyle(true)}
                      className="relative select-none top-0 px-0 py-0"
                    >
                      <div className="flex h-full w-full min-w-0 items-center justify-center px-1.5">
                        <Skeleton className="h-3.5 w-3.5 rounded-[var(--radius-4)]" />
                      </div>
                    </th>
                  ) : null}
                  {orderedColumns.map((col, idx) => {
                    const showIcon =
                      col.hasHeaderIcon ?? (col.variant !== 'checkbox' && col.variant !== 'actions');
                    const hasMenu =
                      col.hasHeaderMenu ?? (col.variant !== 'checkbox' && col.variant !== 'actions');
                    const pinEdge =
                      idx === lastLeftPinnedIdx
                        ? 'left'
                        : idx === firstRightPinnedIdx
                          ? 'right'
                          : undefined;

                    return (
                      <th
                        key={idx}
                        data-pin-edge={pinEdge}
                        style={resolveCellStickyStyle(col, idx, true)}
                        className="relative select-none top-0 px-0 py-0"
                      >
                        <div
                          className={cn(
                            'flex h-full w-full min-w-0 items-center gap-1.5',
                            hasMenu ? 'pl-3 pr-1.5' : 'px-3',
                            col.align === 'right' && 'justify-end',
                            col.align === 'center' && 'justify-center',
                          )}
                        >
                          <div
                            className={cn(
                              'flex min-w-0 items-center gap-1.5',
                              col.align !== 'right' && 'flex-1',
                              col.align === 'center' && 'justify-center',
                              col.align === 'right' && 'justify-end',
                            )}
                          >
                            {showIcon ? (
                              <Skeleton className="h-4 w-4 shrink-0 rounded-[var(--radius-4)]" />
                            ) : null}
                            <Skeleton
                              className="h-3.5 rounded-[var(--radius-4)]"
                              style={{
                                width:
                                  col.headerWidth ??
                                  (col.variant === 'checkbox'
                                    ? '44px'
                                    : col.variant === 'actions'
                                      ? '56px'
                                      : '62%'),
                                maxWidth: 120,
                              }}
                            />
                          </div>
                        </div>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {Array.from({ length: rows }).map((_, rowIdx) => (
                  <tr key={rowIdx}>
                    {hasIndexGutter ? (
                      <td
                        data-gutter="true"
                        data-pin-edge={
                          lastLeftPinnedIdx === -1 && usesExactSizes ? 'left' : undefined
                        }
                        style={resolveGutterStickyStyle(false)}
                        className="p-0"
                      >
                        <div className="noco-grid-cell-inner flex w-full items-center justify-center">
                          <Skeleton className="h-3 w-4 rounded-[var(--radius-4)]" />
                        </div>
                      </td>
                    ) : null}
                    {orderedColumns.map((col, colIdx) => {
                      const pinEdge =
                        colIdx === lastLeftPinnedIdx
                          ? 'left'
                          : colIdx === firstRightPinnedIdx
                            ? 'right'
                            : undefined;

                      return (
                        <td
                          key={colIdx}
                          data-pin-edge={pinEdge}
                          style={resolveCellStickyStyle(col, colIdx, false)}
                          className="p-0"
                        >
                          <div
                            className={cn(
                              'noco-grid-cell-inner flex w-full min-w-0 items-center',
                              col.align === 'right' && 'justify-end',
                              col.align === 'center' && 'justify-center',
                            )}
                          >
                            {renderSkeletonCellContent(col, rowIdx, colIdx)}
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {hasFooter ? (
        <div className="shrink-0">
          <DataTableFooter className="mt-auto shrink-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <Skeleton className="h-4 w-[84px] rounded-[var(--radius-4)]" />
              {hasPageSize ? (
                <Skeleton className="h-[var(--control-h-touch)] w-[var(--control-h-touch)] shrink-0 rounded-full md:h-[var(--control-h-icon-sm)] md:w-[var(--control-h-icon-sm)]" />
              ) : null}
              {showSubbar ? (
                <>
                  <span
                    aria-hidden="true"
                    className="mx-1 hidden h-3.5 w-px bg-[var(--border-strong)] sm:inline-block"
                  />
                  <div className="hidden items-center gap-1 sm:flex">
                    <Skeleton className="h-7 w-[124px] rounded-[var(--radius-4)]" />
                    <Skeleton className="h-7 w-[84px] rounded-[var(--radius-4)]" />
                  </div>
                </>
              ) : null}
            </div>
            <div className="flex items-center gap-2">
              <Skeleton className="h-[var(--control-h-touch)] w-[var(--control-h-touch)] rounded-full md:h-[var(--control-h-toolbar)] md:w-[var(--control-h-toolbar)]" />
              <Skeleton className="h-[var(--control-h-touch)] w-[var(--control-h-touch)] rounded-full md:h-[var(--control-h-toolbar)] md:w-[var(--control-h-toolbar)]" />
            </div>
          </DataTableFooter>
        </div>
      ) : null}
    </div>
  );
}

/**
 * Khung skeleton danh sách gọn cho Mobile (`tg-list-card` + `tg-list-row`) khớp chiều cao,
 * bo góc phân đoạn (--seg-gap), padding (`--tg-row-px`, `--tg-row-py`) và thanh phân trang flush tùy chọn.
 */
export function MobileListSkeleton({
  rows = 6,
  leading = 'square',
  lines = 2,
  trailing = 'chevron',
  density = 'default',
  hasPagination = false,
  hasPageSize = true,
  treHienThi = true,
  ariaLabel = 'Đang tải danh sách',
  renderRow,
  className,
}: {
  rows?: number;
  leading?: 'none' | 'square' | 'sm-square' | 'circle' | 'sm-circle';
  lines?: 1 | 2 | 3;
  trailing?: 'none' | 'chevron' | 'badge' | 'icon' | 'two-icons' | 'checkbox';
  /** `default`: `py-[var(--tg-row-py)]` (14px); `compact`: `py-[var(--tg-row-py-compact)]` (12px) */
  density?: 'default' | 'compact';
  /** Hiển thị thanh phân trang `flush` phía dưới khớp `<DataTablePagination flush />` */
  hasPagination?: boolean;
  /** Hiển thị nút icon chọn số dòng / trang khi `hasPagination = true` */
  hasPageSize?: boolean;
  treHienThi?: boolean;
  ariaLabel?: string;
  /** Tùy biến nội dung từng hàng `.tg-list-row` cho các danh sách có cấu trúc riêng */
  renderRow?: (rowIdx: number) => React.ReactNode;
  className?: string;
}) {
  const rowPaddingClass =
    lines === 1
      ? 'min-h-[52px] gap-3 py-3'
      : density === 'compact'
        ? 'gap-3 py-[var(--tg-row-py-compact)]'
        : 'gap-3.5 py-[var(--tg-row-py)]';

  const cardNode = (
    <div className="tg-list-card">
      {Array.from({ length: rows }).map((_, i) =>
        renderRow ? (
          <div key={i} className={cn('tg-list-row px-[var(--tg-row-px)]', rowPaddingClass)}>
            {renderRow(i)}
          </div>
        ) : (
          <div
            key={i}
            className={cn(
              'tg-list-row flex items-center px-[var(--tg-row-px)]',
              rowPaddingClass,
            )}
          >
            {leading === 'square' ? (
              <Skeleton className="h-9 w-9 shrink-0 rounded-[var(--radius-4)]" />
            ) : leading === 'sm-square' ? (
              <Skeleton className="h-6 w-6 shrink-0 rounded-[var(--radius-checkbox)]" />
            ) : leading === 'circle' ? (
              <Skeleton className="h-10 w-10 shrink-0 rounded-full" />
            ) : leading === 'sm-circle' ? (
              <Skeleton className="h-7 w-7 shrink-0 rounded-full" />
            ) : null}

            <div className={cn('min-w-0 flex-1', lines > 1 && 'space-y-2')}>
              <Skeleton
                className="h-[18px] rounded-[var(--radius-4)]"
                style={{ width: `${WIDTH_CYCLE_PRIMARY[i % WIDTH_CYCLE_PRIMARY.length]}%` }}
              />
              {lines >= 2 ? (
                <Skeleton
                  className="h-[16px] rounded-[var(--radius-4)]"
                  style={{ width: `${WIDTH_CYCLE_TEXT[(i + 2) % WIDTH_CYCLE_TEXT.length]}%` }}
                />
              ) : null}
              {lines === 3 ? (
                <Skeleton
                  className="h-3.5 rounded-[var(--radius-4)]"
                  style={{ width: `${WIDTH_CYCLE_SUB[(i + 1) % WIDTH_CYCLE_SUB.length]}%` }}
                />
              ) : null}
            </div>

            {trailing === 'chevron' ? (
              <Skeleton className="h-4 w-4 shrink-0 rounded-full" />
            ) : trailing === 'badge' ? (
              <Skeleton className="h-6 w-16 shrink-0 rounded-full" />
            ) : trailing === 'icon' ? (
              <Skeleton className="h-8 w-8 shrink-0 rounded-full" />
            ) : trailing === 'two-icons' ? (
              <div className="flex shrink-0 items-center gap-1.5">
                <Skeleton className="h-6 w-6 rounded-full" />
                <Skeleton className="h-6 w-6 rounded-full" />
              </div>
            ) : trailing === 'checkbox' ? (
              <Skeleton className="h-[var(--checkbox-size)] w-[var(--checkbox-size)] shrink-0 rounded-[var(--radius-checkbox)]" />
            ) : null}
          </div>
        ),
      )}
    </div>
  );

  if (!hasPagination) {
    return (
      <div
        role="status"
        aria-busy="true"
        aria-label={ariaLabel}
        className={cn(
          treHienThi ? 'mac-skeleton-delayed' : 'mac-skeleton-group',
          className,
        )}
      >
        {cardNode}
      </div>
    );
  }

  return (
    <div
      role="status"
      aria-busy="true"
      aria-label={ariaLabel}
      className={cn(
        treHienThi ? 'mac-skeleton-delayed' : 'mac-skeleton-group',
        'space-y-3',
        className,
      )}
    >
      {cardNode}
      <DataTableFooter className="px-1 pt-1.5 sm:px-1 lg:px-0">
        <div className="flex items-center gap-1.5">
          <Skeleton className="h-4 w-[84px] rounded-[var(--radius-4)]" />
          {hasPageSize ? (
            <Skeleton className="h-[var(--control-h-touch)] w-[var(--control-h-touch)] shrink-0 rounded-full md:h-[var(--control-h-icon-sm)] md:w-[var(--control-h-icon-sm)]" />
          ) : null}
        </div>
        <div className="flex items-center gap-2">
          <Skeleton className="h-[var(--control-h-touch)] w-[var(--control-h-touch)] rounded-full md:h-[var(--control-h-toolbar)] md:w-[var(--control-h-toolbar)]" />
          <Skeleton className="h-[var(--control-h-touch)] w-[var(--control-h-touch)] rounded-full md:h-[var(--control-h-toolbar)] md:w-[var(--control-h-toolbar)]" />
        </div>
      </DataTableFooter>
    </div>
  );
}

const DEFAULT_PAGE_TABLE_COLUMNS: ReadonlyArray<DataTableSkeletonColumn> = [
  { width: '13%', variant: 'code' },
  { width: '28%', variant: 'primary-sub' },
  { width: '21%', variant: 'text' },
  { width: '16%', variant: 'text' },
  { width: '12%', variant: 'badge' },
  { width: '10%', variant: 'actions', align: 'right' },
];

/**
 * Fallback chuẩn cho `<Suspense>` cấp trang (giữ tương thích ngược; các màn hình nên dùng
 * component skeleton chuyên biệt của chính màn hình đó để đạt độ khớp 100%).
 */
export function PageSuspenseSkeleton({
  variant = 'table',
  treHienThi = false,
  className,
}: {
  variant?: 'table' | 'dashboard' | 'profile' | 'cards';
  treHienThi?: boolean;
  className?: string;
}) {
  const wrapperClass = treHienThi ? 'mac-skeleton-delayed' : 'mac-skeleton-group';

  if (variant === 'dashboard') {
    return (
      <div
        role="status"
        aria-busy="true"
        aria-label="Đang tải tổng quan"
        className={cn(wrapperClass, 'flex min-h-0 flex-1 flex-col gap-4 sm:gap-5', className)}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Skeleton className="h-8 w-36 rounded-[var(--radius-6)]" />
            <Skeleton className="h-9 w-[280px] max-w-full rounded-full" />
          </div>
          <div className="flex items-center gap-2">
            <Skeleton className="h-9 w-28 rounded-full" />
            <Skeleton className="h-9 w-9 rounded-full" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="apple-store-card flex h-[104px] flex-col justify-between p-4 sm:h-[116px] sm:p-5"
            >
              <Skeleton className="h-3.5 w-24 rounded-[var(--radius-4)]" />
              <Skeleton className="h-7 w-20 rounded-[var(--radius-6)]" />
              <Skeleton className="h-3 w-28 rounded-[var(--radius-4)]" />
            </div>
          ))}
        </div>
        <div className="grid grid-cols-1 gap-3.5 sm:gap-4 xl:grid-cols-3">
          <div className="mac-card flex h-[280px] flex-col justify-between p-4 sm:h-[404px] sm:p-5 xl:col-span-2">
            <Skeleton className="h-5 w-52 rounded-[var(--radius-4)]" />
            <div className="mt-4 flex flex-1 flex-col justify-between gap-2.5 py-1">
              {[88, 72, 66, 54, 48, 40, 32].map((w, idx) => (
                <div key={idx} className="flex items-center gap-3">
                  <Skeleton className="h-3.5 w-28 shrink-0 rounded-[var(--radius-4)] sm:w-40" />
                  <Skeleton className="h-3.5 rounded-r-full" style={{ width: `${w}%` }} />
                </div>
              ))}
            </div>
          </div>
          <div className="mac-card flex h-[340px] flex-col justify-between p-4 sm:h-[404px] sm:p-5">
            <Skeleton className="h-5 w-40 rounded-[var(--radius-4)]" />
            <div className="flex flex-1 items-center justify-center">
              <div className="relative flex h-40 w-40 items-center justify-center">
                <Skeleton className="h-40 w-40 rounded-full" />
                <div
                  aria-hidden="true"
                  className="absolute h-24 w-24 rounded-full bg-[var(--bg-surface)]"
                />
              </div>
            </div>
            <div className="space-y-2">
              {[72, 58, 46].map((w, idx) => (
                <div key={idx} className="flex items-center justify-between gap-2">
                  <Skeleton className="h-3.5 rounded-[var(--radius-4)]" style={{ width: `${w}%` }} />
                  <Skeleton className="h-3.5 w-8 rounded-[var(--radius-4)]" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'profile') {
    return (
      <div
        role="status"
        aria-busy="true"
        aria-label="Đang tải hồ sơ"
        className={cn(wrapperClass, 'mx-auto max-w-4xl space-y-4', className)}
      >
        <div className="hidden min-h-9 items-center lg:flex">
          <Skeleton className="h-7 w-40 rounded-[var(--radius-6)]" />
        </div>
        <div className="inline-flex max-w-full items-center gap-1 overflow-hidden rounded-[var(--radius-pill)] bg-[var(--bg-track)] p-1">
          {[68, 92, 68, 102, 108].map((w, idx) => (
            <span
              key={idx}
              className={cn(
                'inline-flex h-[var(--control-h-toolbar)] shrink-0 items-center rounded-[var(--radius-pill)] px-3.5 md:h-[var(--control-h-action-sm)]',
                idx === 0 && 'bg-[var(--bg-track-thumb)] shadow-[var(--shadow-track-thumb)]',
              )}
            >
              <Skeleton className="h-3.5 rounded-[var(--radius-4)]" style={{ width: w }} />
            </span>
          ))}
        </div>
        <div className="mac-card space-y-5 p-6">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div key={idx} className="space-y-2">
                <Skeleton className="h-3.5 w-24 rounded-[var(--radius-4)]" />
                <Skeleton className="h-5 w-44 max-w-full rounded-[var(--radius-4)]" />
              </div>
            ))}
          </div>
          <div className="space-y-2 pt-1">
            <Skeleton className="h-3.5 w-28 rounded-[var(--radius-4)]" />
            <div className="flex flex-wrap gap-2">
              <Skeleton className="h-7 w-32 rounded-full" />
              <Skeleton className="h-7 w-24 rounded-full" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'cards') {
    return (
      <div
        role="status"
        aria-busy="true"
        aria-label="Đang tải danh sách"
        className={cn(wrapperClass, 'space-y-4', className)}
      >
        <div className="flex items-center justify-between gap-3">
          <Skeleton className="h-8 w-44 rounded-[var(--radius-6)]" />
          <Skeleton className="h-9 w-32 rounded-full" />
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className="mac-card space-y-3 p-4">
              <div className="flex items-center justify-between gap-2">
                <Skeleton className="h-4 w-36" />
                <Skeleton className="h-6 w-16 rounded-full" />
              </div>
              <Skeleton className="h-3.5 w-full" />
              <Skeleton className="h-3.5 w-2/3" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Đang tải trang"
      className={cn(wrapperClass, 'flex min-h-0 flex-1 flex-col gap-3.5', className)}
    >
      <div className="hidden items-center justify-between gap-3 md:flex">
        <Skeleton className="h-8 w-44 rounded-[var(--radius-6)]" />
        <div className="flex items-center gap-2">
          <Skeleton className="h-9 w-24 rounded-full" />
          <Skeleton className="h-9 w-32 rounded-full" />
        </div>
      </div>
      {/* Desktop & Tablet (>= 768px): TableToolbar */}
      <div className="hidden items-center justify-between gap-2 md:flex">
        <SearchInputSkeleton placeholderWidth={148} />
        <div className="flex items-center gap-2">
          <Skeleton className="h-[var(--control-h-toolbar)] w-28 rounded-full" />
          <Skeleton className="h-[var(--control-h-toolbar)] w-24 rounded-full" />
        </div>
      </div>
      <DataTableSkeleton
        columns={DEFAULT_PAGE_TABLE_COLUMNS}
        rows={8}
        treHienThi={treHienThi}
        className="hidden md:flex"
      />
      <MobileListSkeleton rows={6} hasPagination treHienThi={treHienThi} className="md:hidden" />
    </div>
  );
}

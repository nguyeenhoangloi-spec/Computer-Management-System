'use client';

import {
  flexRender,
  type Column,
  type ColumnDef,
  type ColumnPinningState,
  type ColumnSizingState,
  type Header,
  type Row,
  type Table,
  type VisibilityState,
} from '@tanstack/react-table';
import * as React from 'react';
import {
  ArrowLeftToLine,
  ArrowRightToLine,
  Check,
  ChevronDown,
  Columns3,
  EyeOff,
  Maximize2,
  PinOff,
  RotateCcw,
  Rows3,
} from '@/components/icons/qltsbv-icons';
import { Checkbox } from '@/components/ui/checkbox';
import { DataTableFooterSlotContext } from '@/components/ui/data-table';
import { getNocoColumnIcon, type NocoFieldType } from '@/components/ui/noco-column-icon';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { dinhDangSo } from '@/lib/format';
import { cn } from '@/lib/utils';
import { useGiaoDienStore, type MatDoBang } from '@/stores/giao-dien.store';

export type NocoRowHeight = 'short' | 'medium' | 'tall' | 'extra-tall';

export const NOCO_ROW_HEIGHT_OPTIONS: ReadonlyArray<{
  value: NocoRowHeight;
  label: string;
  description: string;
  barCount: number;
}> = [
  { value: 'short', label: 'Thấp', description: 'Gọn, quét nhiều dòng', barCount: 1 },
  { value: 'medium', label: 'Vừa', description: 'Cân bằng 1–2 dòng chữ', barCount: 2 },
  { value: 'tall', label: 'Cao', description: 'Thoáng, dễ đọc chi tiết', barCount: 3 },
  { value: 'extra-tall', label: 'Rất cao', description: 'Tối đa không gian ô', barCount: 4 },
];

export const NOCO_INDEX_COLUMN_ID = '__noco_index__';

export interface NocoColumnMeta {
  align?: 'left' | 'center' | 'right';
  hideOnPrint?: boolean;
  noWrapOnPrint?: boolean;
  isGutter?: boolean;
  pinLocked?: boolean;
  hideable?: boolean;
  fieldType?: NocoFieldType;
  /** Truyền `null` nếu muốn tắt hẳn icon kiểu dữ liệu trên tiêu đề cột */
  headerIcon?: React.ReactNode | null;
  headerLabel?: string;
}

function getColumnMeta<TData>(column: Column<TData, unknown>): NocoColumnMeta {
  return (column.columnDef.meta as NocoColumnMeta | undefined) ?? {};
}

function getHeaderDisplayName<TData>(column: Column<TData, unknown>): string {
  const meta = getColumnMeta(column);
  if (meta.headerLabel) return meta.headerLabel;
  if (typeof column.columnDef.header === 'string') return column.columnDef.header;
  return column.id;
}

export interface CreateNocoIndexColumnOptions<TData> {
  /** Bật checkbox chọn dòng kết hợp số thứ tự kiểu NocoDB */
  selectable: boolean;
  /** Độ lệch STT theo trang hiện tại, ví dụ `(trang - 1) * kichThuocTrang` */
  rowOffset?: number;
  /** Tùy chỉnh giá trị số thứ tự hiển thị (ví dụ `item.thuTu` từ dữ liệu) */
  getRowIndex?: (row: TData, index: number) => number;
  /** Nhãn dễ đọc của từng dòng phục vụ trình đọc màn hình */
  getRowLabel?: (row: TData) => string;
  /** Bật nút mở nhanh chi tiết dòng (`⤢`) ngay trong cột STT khi rê chuột giống NocoDB */
  onExpandRow?: (row: TData) => void;
  /** Kiểm tra dòng cụ thể có cho phép mở nhanh chi tiết hay không (mặc định true khi truyền `onExpandRow`) */
  canExpandRow?: (row: TData) => boolean;
  /** Nhãn tooltip/aria cho nút mở nhanh chi tiết (mặc định: "Mở chi tiết") */
  expandTooltip?: string;
}

const EMPTY_COLUMN_SIZING: ColumnSizingState = {};

function chuanHoaPinningDaLuu(
  raw: unknown,
  fallback: ColumnPinningState,
): ColumnPinningState {
  if (!raw || typeof raw !== 'object') {
    return {
      left: [...(fallback.left ?? [])],
      right: [...(fallback.right ?? [])],
    };
  }
  const obj = raw as { left?: unknown; right?: unknown };
  const rawLeft = Array.isArray(obj.left)
    ? obj.left.filter((x): x is string => typeof x === 'string' && x.length > 0)
    : [...(fallback.left ?? [])];
  const rawRight = Array.isArray(obj.right)
    ? obj.right.filter((x): x is string => typeof x === 'string' && x.length > 0)
    : [...(fallback.right ?? [])];

  const khoaIndexDau = (fallback.left ?? [])[0] === NOCO_INDEX_COLUMN_ID;
  const left = khoaIndexDau
    ? [NOCO_INDEX_COLUMN_ID, ...rawLeft.filter((id) => id !== NOCO_INDEX_COLUMN_ID)]
    : rawLeft;
  const leftSet = new Set(left);
  const right = rawRight.filter((id) => !leftSet.has(id));
  return { left, right };
}

function chuanHoaSizingDaLuu(raw: unknown): ColumnSizingState {
  if (!raw || typeof raw !== 'object') return {};
  const next: ColumnSizingState = {};
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (
      k !== NOCO_INDEX_COLUMN_ID &&
      typeof v === 'number' &&
      Number.isFinite(v) &&
      v >= 40 &&
      v <= 1600
    ) {
      next[k] = Math.round(v);
    }
  }
  return next;
}

function chuanHoaVisibilityDaLuu(
  raw: unknown,
  fallback: VisibilityState,
): VisibilityState {
  if (!raw || typeof raw !== 'object') return { ...fallback };
  const next: VisibilityState = { ...fallback };
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (
      k !== NOCO_INDEX_COLUMN_ID &&
      k !== 'thaoTac' &&
      k !== 'chiTiet' &&
      typeof v === 'boolean'
    ) {
      next[k] = v;
    }
  }
  return next;
}

function kiemTraBoCucKhacMacDinh(
  pinning: ColumnPinningState,
  sizing: ColumnSizingState,
  visibility: VisibilityState,
  defaults: { pinning: ColumnPinningState; visibility: VisibilityState },
): boolean {
  if (Object.keys(sizing).length > 0) return true;
  const left = pinning.left ?? [];
  const right = pinning.right ?? [];
  const defLeft = defaults.pinning.left ?? [];
  const defRight = defaults.pinning.right ?? [];
  if (left.length !== defLeft.length || right.length !== defRight.length) return true;
  if (left.some((id, idx) => id !== defLeft[idx])) return true;
  if (right.some((id, idx) => id !== defRight[idx])) return true;

  const allVisKeys = new Set([...Object.keys(defaults.visibility), ...Object.keys(visibility)]);
  for (const k of allVisKeys) {
    if ((visibility[k] ?? true) !== (defaults.visibility[k] ?? true)) return true;
  }
  return false;
}

/**
 * Hook quản lý đồng bộ chiều cao dòng (gắn với `matDoBang`), ghim cột, độ rộng cột và ẩn/hiện cột
 * cho mọi trang dùng `NocoDataGrid`. Khi truyền `storageKey`, bố cục cột được đồng bộ bền vững qua
 * Zustand store + `localStorage` (0 setState trong effect, an toàn tuyệt đối với SSR Hydration).
 */
export function useNocoGridLayout({
  defaultPinning,
  defaultVisibility = {},
  storageKey,
}: {
  defaultPinning: ColumnPinningState;
  defaultVisibility?: VisibilityState;
  storageKey?: string;
}) {
  const matDoBang = useGiaoDienStore((s) => s.matDoBang);
  const setMatDoBang = useGiaoDienStore((s) => s.setMatDoBang);
  const storedLayout = useGiaoDienStore((s) =>
    storageKey && s.daNapBoCucBangNoco ? s.boCucBangNoco[storageKey] : undefined,
  );
  const luuBoCucBangNoco = useGiaoDienStore((s) => s.luuBoCucBangNoco);
  const xoaBoCucBangNoco = useGiaoDienStore((s) => s.xoaBoCucBangNoco);

  const [initialDefaults] = React.useState(() => ({
    pinning: {
      left: [...(defaultPinning.left ?? [])],
      right: [...(defaultPinning.right ?? [])],
    } satisfies ColumnPinningState,
    visibility: { ...defaultVisibility } satisfies VisibilityState,
  }));

  const [localPinning, setLocalPinning] = React.useState<ColumnPinningState>(() => ({
    left: [...(defaultPinning.left ?? [])],
    right: [...(defaultPinning.right ?? [])],
  }));
  const [localSizing, setLocalSizing] = React.useState<ColumnSizingState>(EMPTY_COLUMN_SIZING);
  const [localVisibility, setLocalVisibility] = React.useState<VisibilityState>(() => ({
    ...defaultVisibility,
  }));
  const [extraTall, setExtraTall] = React.useState(false);

  const columnPinning = React.useMemo<ColumnPinningState>(() => {
    if (!storageKey) return localPinning;
    return storedLayout?.pinning
      ? chuanHoaPinningDaLuu(storedLayout.pinning, initialDefaults.pinning)
      : initialDefaults.pinning;
  }, [initialDefaults, localPinning, storageKey, storedLayout]);

  const columnSizing = React.useMemo<ColumnSizingState>(() => {
    if (!storageKey) return localSizing;
    return storedLayout?.sizing ? chuanHoaSizingDaLuu(storedLayout.sizing) : EMPTY_COLUMN_SIZING;
  }, [localSizing, storageKey, storedLayout]);

  const columnVisibility = React.useMemo<VisibilityState>(() => {
    if (!storageKey) return localVisibility;
    return storedLayout?.visibility
      ? chuanHoaVisibilityDaLuu(storedLayout.visibility, initialDefaults.visibility)
      : initialDefaults.visibility;
  }, [initialDefaults, localVisibility, storageKey, storedLayout]);

  const ghiHoacXoaBoCuc = React.useCallback(
    (
      nextPinning: ColumnPinningState,
      nextSizing: ColumnSizingState,
      nextVisibility: VisibilityState,
    ) => {
      if (!storageKey) return;
      if (!kiemTraBoCucKhacMacDinh(nextPinning, nextSizing, nextVisibility, initialDefaults)) {
        xoaBoCucBangNoco(storageKey);
      } else {
        luuBoCucBangNoco(storageKey, {
          pinning: nextPinning,
          sizing: nextSizing,
          visibility: nextVisibility,
        });
      }
    },
    [initialDefaults, luuBoCucBangNoco, storageKey, xoaBoCucBangNoco],
  );

  const setColumnPinning = React.useCallback(
    (updater: React.SetStateAction<ColumnPinningState>) => {
      if (!storageKey) {
        setLocalPinning(updater);
        return;
      }
      const next = chuanHoaPinningDaLuu(
        typeof updater === 'function' ? updater(columnPinning) : updater,
        initialDefaults.pinning,
      );
      ghiHoacXoaBoCuc(next, columnSizing, columnVisibility);
    },
    [columnPinning, columnSizing, columnVisibility, ghiHoacXoaBoCuc, initialDefaults.pinning, storageKey],
  );

  const setColumnSizing = React.useCallback(
    (updater: React.SetStateAction<ColumnSizingState>) => {
      if (!storageKey) {
        setLocalSizing(updater);
        return;
      }
      const next = chuanHoaSizingDaLuu(
        typeof updater === 'function' ? updater(columnSizing) : updater,
      );
      ghiHoacXoaBoCuc(columnPinning, next, columnVisibility);
    },
    [columnPinning, columnSizing, columnVisibility, ghiHoacXoaBoCuc, storageKey],
  );

  const setColumnVisibility = React.useCallback(
    (updater: React.SetStateAction<VisibilityState>) => {
      if (!storageKey) {
        setLocalVisibility(updater);
        return;
      }
      const next = chuanHoaVisibilityDaLuu(
        typeof updater === 'function' ? updater(columnVisibility) : updater,
        initialDefaults.visibility,
      );
      ghiHoacXoaBoCuc(columnPinning, columnSizing, next);
    },
    [columnPinning, columnSizing, columnVisibility, ghiHoacXoaBoCuc, initialDefaults.visibility, storageKey],
  );

  const rowHeight: NocoRowHeight = extraTall
    ? 'extra-tall'
    : matDoBang === 'chat'
      ? 'short'
      : matDoBang === 'thoang'
        ? 'tall'
        : 'medium';

  const onRowHeightChange = React.useCallback(
    (next: NocoRowHeight) => {
      if (next === 'extra-tall') {
        setExtraTall(true);
        return;
      }
      setExtraTall(false);
      const nextDensity: MatDoBang =
        next === 'short' ? 'chat' : next === 'tall' ? 'thoang' : 'vua';
      setMatDoBang(nextDensity);
    },
    [setMatDoBang],
  );

  const hasLayoutChanges = React.useMemo(
    () => kiemTraBoCucKhacMacDinh(columnPinning, columnSizing, columnVisibility, initialDefaults),
    [columnPinning, columnSizing, columnVisibility, initialDefaults],
  );

  const resetLayout = React.useCallback(() => {
    if (!storageKey) {
      setLocalSizing(EMPTY_COLUMN_SIZING);
      setLocalPinning({
        left: [...(initialDefaults.pinning.left ?? [])],
        right: [...(initialDefaults.pinning.right ?? [])],
      });
      setLocalVisibility({ ...initialDefaults.visibility });
      return;
    }
    xoaBoCucBangNoco(storageKey);
  }, [initialDefaults, storageKey, xoaBoCucBangNoco]);

  return {
    rowHeight,
    onRowHeightChange,
    columnPinning,
    setColumnPinning,
    columnSizing,
    setColumnSizing,
    columnVisibility,
    setColumnVisibility,
    hasLayoutChanges,
    resetLayout,
  };
}

/**
 * Tạo cột STT kết hợp Checkbox cố định bên trái theo phong cách NocoDB:
 * - Mặc định hiển thị số thứ tự liên tục (tabular-nums).
 * - Khi rê chuột, focus bàn phím hoặc đã chọn ít nhất 1 dòng, chuyển mượt sang Checkbox ngay tại chỗ.
 * - Trên thiết bị cảm ứng luôn giữ Checkbox bấm được mà không phụ thuộc hover.
 */
export function createNocoIndexColumn<TData>({
  selectable,
  rowOffset = 0,
  getRowIndex,
  getRowLabel,
  onExpandRow,
  canExpandRow,
  expandTooltip = 'Mở chi tiết',
}: CreateNocoIndexColumnOptions<TData>): ColumnDef<TData> {
  const hasExpand = Boolean(onExpandRow);

  return {
    id: NOCO_INDEX_COLUMN_ID,
    size: hasExpand ? 88 : selectable ? 56 : 52,
    minSize: 52,
    maxSize: 96,
    enableResizing: false,
    enableHiding: false,
    meta: {
      align: 'center',
      isGutter: true,
      pinLocked: true,
      hideable: false,
      hideOnPrint: true,
      headerLabel: 'STT',
    } satisfies NocoColumnMeta,
    header: ({ table }) => {
      if (!selectable) {
        return (
          <span
            aria-label="Số thứ tự"
            className="block w-full text-center font-mono text-[length:var(--text-caption)] font-semibold opacity-70"
          >
            #
          </span>
        );
      }
      const allSelected = table.getIsAllPageRowsSelected();
      const someSelected = table.getIsSomePageRowsSelected();
      return (
        <div className="noco-gutter-head-stack relative flex h-full min-h-[24px] w-full items-center justify-center">
          <span
            aria-hidden="true"
            className="noco-gutter-index font-mono text-[length:var(--text-caption)] font-semibold"
          >
            #
          </span>
          <div className="noco-gutter-check absolute inset-0 z-[1] flex items-center justify-center">
            <Checkbox
              aria-label="Chọn tất cả dòng trên trang"
              checked={allSelected ? true : someSelected ? 'indeterminate' : false}
              onCheckedChange={(v) => table.toggleAllPageRowsSelected(Boolean(v))}
              className="data-[state=indeterminate]:bg-[var(--primary-solid)] data-[state=indeterminate]:text-[var(--text-on-primary)] data-[state=indeterminate]:shadow-none"
            />
          </div>
        </div>
      );
    },
    cell: ({ row }) => {
      const stt = getRowIndex ? getRowIndex(row.original, row.index) : rowOffset + row.index + 1;
      const rowLabel = getRowLabel ? getRowLabel(row.original) : `dòng ${stt}`;
      const rowCanExpand = hasExpand && (canExpandRow ? canExpandRow(row.original) : true);

      const expandButton = rowCanExpand && onExpandRow ? (
        <button
          type="button"
          title={expandTooltip}
          aria-label={`${expandTooltip} ${rowLabel}`}
          onClick={(e) => {
            e.stopPropagation();
            onExpandRow(row.original);
          }}
          className="noco-gutter-expand absolute right-0.5 top-1/2 z-[2] inline-flex h-[22px] w-[22px] -translate-y-1/2 items-center justify-center rounded-[var(--radius-checkbox)] border-0 bg-transparent text-[var(--text-primary)] opacity-75 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--primary-soft)] [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-100"
        >
          <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      ) : null;

      if (!selectable) {
        return (
          <div className="relative flex min-h-[24px] w-full items-center justify-center">
            <span className="font-mono text-[length:var(--text-caption)] tabular-nums opacity-70">
              {dinhDangSo(stt)}
            </span>
            {expandButton}
          </div>
        );
      }

      return (
        <div className="noco-gutter-stack relative flex min-h-[24px] w-full items-center justify-center">
          <span
            aria-hidden="true"
            data-has-expand={hasExpand ? 'true' : undefined}
            className="noco-gutter-index font-mono text-[length:var(--text-caption)] tabular-nums"
          >
            {dinhDangSo(stt)}
          </span>
          <div className="noco-gutter-check absolute inset-0 z-[1] flex items-center justify-center">
            <Checkbox
              aria-label={`Chọn ${rowLabel}`}
              checked={row.getIsSelected()}
              onCheckedChange={(v) => row.toggleSelected(Boolean(v))}
            />
          </div>
          {expandButton}
        </div>
      );
    },
  };
}

function getStickyPinningStyle<TData>(
  column: Column<TData, unknown>,
  isHeader: boolean,
  fixedWidthPx?: number,
): React.CSSProperties {
  const pinned = column.getIsPinned();
  const baseWidth: React.CSSProperties =
    fixedWidthPx !== undefined
      ? { width: fixedWidthPx, minWidth: fixedWidthPx, maxWidth: fixedWidthPx }
      : {};

  if (pinned === 'left') {
    return {
      ...baseWidth,
      position: 'sticky',
      left: `${column.getStart('left')}px`,
      zIndex: isHeader ? 30 : 10,
    };
  }
  if (pinned === 'right') {
    return {
      ...baseWidth,
      position: 'sticky',
      right: `${column.getAfter('right')}px`,
      zIndex: isHeader ? 30 : 10,
    };
  }
  return {
    ...baseWidth,
    position: isHeader ? 'sticky' : undefined,
    zIndex: isHeader ? 20 : undefined,
  };
}

function getPinEdgeAttr<TData>(column: Column<TData, unknown>): 'left' | 'right' | undefined {
  const pinned = column.getIsPinned();
  if (pinned === 'left' && column.getIsLastColumn('left')) return 'left';
  if (pinned === 'right' && column.getIsFirstColumn('right')) return 'right';
  return undefined;
}

function RowHeightGlyph({ barCount }: { barCount: number }) {
  return (
    <span
      aria-hidden="true"
      className="inline-flex h-4 w-4 shrink-0 flex-col justify-center gap-[2px]"
    >
      {Array.from({ length: barCount }).map((_, idx) => (
        <span key={idx} className="block h-[2px] w-full rounded-full bg-current opacity-80" />
      ))}
    </span>
  );
}

function NocoColumnVisibilityPicker<TData>({
  columns,
  visibleCount,
}: {
  columns: Array<Column<TData, unknown>>;
  visibleCount: number;
}) {
  const [mounted, setMounted] = React.useState(false);
  const [open, setOpen] = React.useState(false);
  const toggleable = columns.filter((col) => {
    const meta = getColumnMeta(col);
    return !meta.isGutter && meta.hideable !== false && col.getCanHide();
  });

  if (toggleable.length === 0) {
    return (
      <span className="text-[length:var(--text-kbd)] tabular-nums opacity-70">
        {dinhDangSo(visibleCount)}/{dinhDangSo(columns.length)} cột
      </span>
    );
  }

  const hiddenCount = toggleable.filter((c) => !c.getIsVisible()).length;
  const triggerClass = cn(
    'inline-flex h-7 items-center gap-1.5 rounded-[var(--radius-4)] px-2 text-[length:var(--text-caption)] font-medium text-[var(--text-primary)] tabular-nums transition-colors duration-[var(--duration-fast)] ease-[var(--ease-out)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--primary)]',
    hiddenCount > 0
      ? 'bg-[var(--bg-subtle)]'
      : 'bg-transparent [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)]',
  );
  const triggerBody = (
    <>
      <Columns3 className="h-3.5 w-3.5 shrink-0 opacity-75" aria-hidden="true" />
      <span>
        {dinhDangSo(visibleCount)}/{dinhDangSo(columns.length)} cột
      </span>
    </>
  );

  if (!mounted) {
    return (
      <button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={false}
        aria-label={`Quản lý cột hiển thị (${visibleCount}/${columns.length} cột)`}
        onClick={() => {
          setMounted(true);
          setOpen(true);
        }}
        className={triggerClass}
      >
        {triggerBody}
      </button>
    );
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label={`Quản lý cột hiển thị (${visibleCount}/${columns.length} cột)`}
          className={triggerClass}
        >
          {triggerBody}
        </button>
      </PopoverTrigger>
      <PopoverContent side="top" align="start" sideOffset={6} collisionPadding={12} className="w-[236px] p-2">
        <div className="flex items-center justify-between gap-2 px-2 pb-1.5 pt-1">
          <p className="text-[length:var(--text-caption)] font-semibold text-[var(--text-primary)] opacity-75">
            Cột hiển thị
          </p>
          {hiddenCount > 0 ? (
            <button
              type="button"
              onClick={() => {
                toggleable.forEach((c) => {
                  if (!c.getIsVisible()) c.toggleVisibility(true);
                });
              }}
              className="text-[length:var(--text-kbd)] font-medium text-[var(--primary)] transition-opacity [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-80 cursor-pointer"
            >
              Hiện tất cả
            </button>
          ) : null}
        </div>
        <div className="mac-scroll-clean max-h-[240px] space-y-0.5 overflow-y-auto overscroll-contain">
          {toggleable.map((col) => {
            const colMeta = getColumnMeta(col);
            const colLabel = getHeaderDisplayName(col);
            const colIcon =
              colMeta.headerIcon !== undefined
                ? colMeta.headerIcon
                : getNocoColumnIcon({
                    columnId: col.id,
                    label: colLabel,
                    fieldType: colMeta.fieldType,
                  });
            return (
              <label
                key={col.id}
                className="flex items-center gap-2 rounded-[var(--radius-6)] px-2 py-1.5 text-[length:var(--text-caption)] text-[var(--text-primary)] transition-colors [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)] cursor-pointer"
              >
                <Checkbox
                  checked={col.getIsVisible()}
                  onCheckedChange={() => col.toggleVisibility()}
                />
                {colIcon ? (
                  <span className="shrink-0 text-[var(--text-primary)]" aria-hidden="true">
                    {colIcon}
                  </span>
                ) : null}
                <span className="truncate">{colLabel}</span>
              </label>
            );
          })}
        </div>
      </PopoverContent>
    </Popover>
  );
}

function NocoRowHeightPicker({
  value,
  onChange,
}: {
  value: NocoRowHeight;
  onChange: (next: NocoRowHeight) => void;
}) {
  const [mounted, setMounted] = React.useState(false);
  const [open, setOpen] = React.useState(false);
  const current =
    NOCO_ROW_HEIGHT_OPTIONS.find((opt) => opt.value === value) ?? NOCO_ROW_HEIGHT_OPTIONS[1];
  const triggerClass =
    'inline-flex h-7 items-center gap-1.5 rounded-[var(--radius-4)] px-2 text-[length:var(--text-caption)] font-medium text-[var(--text-primary)] bg-transparent [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)] transition-colors duration-[var(--duration-fast)] ease-[var(--ease-out)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--primary)]';
  const triggerBody = (
    <>
      <Rows3 className="h-3.5 w-3.5 shrink-0 opacity-75" aria-hidden="true" />
      <span>Chiều cao: {current.label}</span>
      <ChevronDown className="h-3.5 w-3.5 shrink-0 opacity-65" aria-hidden="true" />
    </>
  );

  if (!mounted) {
    return (
      <button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={false}
        aria-label={`Chiều cao dòng: ${current.label}`}
        onClick={() => {
          setMounted(true);
          setOpen(true);
        }}
        className={triggerClass}
      >
        {triggerBody}
      </button>
    );
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label={`Chiều cao dòng: ${current.label}`}
          className={triggerClass}
        >
          {triggerBody}
        </button>
      </PopoverTrigger>
      <PopoverContent side="top" align="start" sideOffset={6} collisionPadding={12} className="min-w-[var(--table-pagesize-min-w)] p-2">
        <div role="listbox" aria-label="Chọn chiều cao dòng" className="space-y-0.5">
          {NOCO_ROW_HEIGHT_OPTIONS.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                className={cn(
                  'flex min-h-[var(--control-h-touch)] md:min-h-[var(--control-h-item)] w-full items-center justify-between gap-2.5 rounded-[var(--radius-item)] px-2.5 py-1.5 text-left text-[length:var(--text-body)] leading-snug transition-colors duration-[var(--duration-item)] ease-[var(--ease-out)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)]',
                  isSelected
                    ? 'bg-[var(--primary-soft)] font-semibold text-[var(--primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--primary-soft-hover)]'
                    : 'bg-transparent font-normal text-[var(--text-primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)]',
                )}
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  <RowHeightGlyph barCount={opt.barCount} />
                  <span className="truncate">{opt.label}</span>
                </span>
                {isSelected ? (
                  <Check className="h-4 w-4 shrink-0 text-[var(--primary)]" aria-hidden="true" />
                ) : null}
              </button>
            );
          })}
        </div>
      </PopoverContent>
    </Popover>
  );
}

function NocoColumnHeaderMenu<TData>({
  column,
  enablePinning,
}: {
  column: Column<TData, unknown>;
  enablePinning: boolean;
}) {
  const [mounted, setMounted] = React.useState(false);
  const [open, setOpen] = React.useState(false);
  const meta = getColumnMeta(column);
  const label = getHeaderDisplayName(column);
  const pinned = column.getIsPinned();
  const canPin = enablePinning && !meta.pinLocked;
  const canResize = column.getCanResize();
  const canHide = meta.hideable !== false && column.getCanHide();

  if (!canPin && !canResize && !canHide) return null;

  const triggerClass =
    'khong-in inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-[var(--radius-checkbox)] text-[var(--text-primary)] opacity-60 transition-[background-color,opacity] duration-[var(--duration-fast)] ease-[var(--ease-out)] cursor-pointer focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--icon-ghost-hover)] [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-100 data-[state=open]:opacity-100';

  if (!mounted) {
    return (
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={false}
        aria-label={`Tùy chọn cột ${label}`}
        onClick={(e) => {
          e.stopPropagation();
          setMounted(true);
          setOpen(true);
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') {
            e.preventDefault();
            e.stopPropagation();
            setMounted(true);
            setOpen(true);
          }
        }}
        className={triggerClass}
      >
        <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    );
  }

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={`Tùy chọn cột ${label}`}
          onClick={(e) => e.stopPropagation()}
          className={triggerClass}
        >
          <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={6} className="min-w-[208px]">
        {canPin ? (
          <>
            {pinned !== 'left' ? (
              <DropdownMenuItem onSelect={() => column.pin('left')}>
                <ArrowLeftToLine className="h-4 w-4 opacity-75" aria-hidden="true" />
                <span>Ghim sang trái</span>
              </DropdownMenuItem>
            ) : null}
            {pinned !== 'right' ? (
              <DropdownMenuItem onSelect={() => column.pin('right')}>
                <ArrowRightToLine className="h-4 w-4 opacity-75" aria-hidden="true" />
                <span>Ghim sang phải</span>
              </DropdownMenuItem>
            ) : null}
            {pinned ? (
              <DropdownMenuItem onSelect={() => column.pin(false)}>
                <PinOff className="h-4 w-4 opacity-75" aria-hidden="true" />
                <span>Bỏ ghim cột</span>
              </DropdownMenuItem>
            ) : null}
          </>
        ) : null}
        {canResize ? (
          <DropdownMenuItem onSelect={() => column.resetSize()}>
            <RotateCcw className="h-4 w-4 opacity-75" aria-hidden="true" />
            <span>Đặt lại độ rộng</span>
          </DropdownMenuItem>
        ) : null}
        {canHide ? (
          <DropdownMenuItem onSelect={() => column.toggleVisibility(false)}>
            <EyeOff className="h-4 w-4 opacity-75" aria-hidden="true" />
            <span>Ẩn cột này</span>
          </DropdownMenuItem>
        ) : null}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export interface NocoDataGridProps<TData> {
  table: Table<TData>;
  /** Chiều cao dòng theo 4 mức NocoDB */
  rowHeight: NocoRowHeight;
  onRowHeightChange?: (next: NocoRowHeight) => void;
  /** Bật chế độ chọn dòng (ẩn/hiện checkbox ở cột STT) */
  selectable?: boolean;
  /** Bật menu ghim cột trái/phải ngay trên tiêu đề cột */
  enableColumnPinningMenu?: boolean;
  /** Hiển thị thanh công cụ gọn kiểu NocoDB phía trên lưới */
  showSubbar?: boolean;
  /** Có thay đổi bố cục (độ rộng/ghim cột) khác mặc định để hiện nút đặt lại */
  hasLayoutChanges?: boolean;
  onResetLayout?: () => void;
  /** Đang giữ dữ liệu cũ khi chuyển trang/lọc */
  isPlaceholderData?: boolean;
  /** Bật hòa tan 1 nhịp sau khi tải lạnh (chỉ truyền true khi thật sự chuyển từ isLoading → có dữ liệu) */
  reveal?: boolean;
  /** Tùy chọn vùng phân trang/footer đặt trong khung bảng */
  footer?: React.ReactNode;
  /** Callback khi rê chuột vào hàng (ví dụ prefetch chi tiết) */
  onRowMouseEnter?: (row: Row<TData>) => void;
  /** Callback khi nhấn vào hàng */
  onRowClick?: (row: Row<TData>, event: React.MouseEvent<HTMLTableRowElement>) => void;
  /** Tràn full 2 mép vùng nội dung giống `.mac-table-full` (mặc định true) */
  fullBleed?: boolean;
  /** Nhãn bảng cho trình đọc màn hình */
  ariaLabel?: string;
  className?: string;
  scrollClassName?: string;
}

export function NocoDataGrid<TData>({
  table,
  rowHeight,
  onRowHeightChange,
  selectable = false,
  enableColumnPinningMenu = true,
  showSubbar = true,
  hasLayoutChanges = false,
  onResetLayout,
  isPlaceholderData = false,
  reveal = false,
  footer,
  onRowMouseEnter,
  onRowClick,
  fullBleed = true,
  ariaLabel = 'Bảng dữ liệu dạng lưới',
  className,
  scrollClassName,
}: NocoDataGridProps<TData>) {
  const frameRef = React.useRef<HTMLDivElement | null>(null);
  const scrollRef = React.useRef<HTMLDivElement | null>(null);
  const headerRefs = React.useRef<Record<string, HTMLTableCellElement | null>>({});

  const [resizeGuideX, setResizeGuideX] = React.useState<number | null>(null);

  const columnSizing = table.getState().columnSizing;
  const columnSizingInfo = table.getState().columnSizingInfo;
  const resizingColumnId = columnSizingInfo.isResizingColumn;
  const anySelected = Object.keys(table.getState().rowSelection ?? {}).length > 0;

  const totalTableWidth = table.getTotalSize();

  // Trình tự cột hiển thị khớp 1:1 với <thead>/<tbody>: ghim trái → giữa → ghim phải.
  // Dùng CSS Container Query (`100cqw` từ `.noco-grid-frame .noco-grid-scroll`) trên `<colgroup>`
  // để trình duyệt co giãn cột mượt 0ms bằng CSS thuần khi thu/mở sidebar: 0 setState, 0 re-render React,
  // 0 khe hở bên phải, đồng thời giữ chính xác từng pixel của cột ghim và đúng tỷ lệ độ rộng cột gốc.
  const visibleLeaves = table.getVisibleLeafColumns();
  const orderedLeaves = [
    ...visibleLeaves.filter((col) => col.getIsPinned() === 'left'),
    ...visibleLeaves.filter((col) => !col.getIsPinned()),
    ...visibleLeaves.filter((col) => col.getIsPinned() === 'right'),
  ];

  // Khi khung nhìn rộng hơn totalTableWidth, chia phần không gian dư theo tỷ lệ vào các cột giữa
  // chưa tự kéo (hoặc toàn bộ cột giữa nếu tất cả đã tự kéo). Chỉ tách cột đang kéo khi con trỏ
  // đã bắt đầu dịch chuyển để không giật kích thước tại thời điểm nhấn chuột.
  const activelyDraggedColId =
    resizingColumnId && columnSizingInfo.deltaOffset ? resizingColumnId : false;
  const centerResizable = orderedLeaves.filter(
    (col) => !col.getIsPinned() && !getColumnMeta(col).isGutter && col.getCanResize(),
  );
  const unresizedCenter = centerResizable.filter(
    (col) => columnSizing[col.id] === undefined && col.id !== activelyDraggedColId,
  );
  const fallbackCenter = centerResizable.filter((col) => col.id !== activelyDraggedColId);
  const growTargets =
    unresizedCenter.length > 0
      ? unresizedCenter
      : fallbackCenter.length > 0
        ? fallbackCenter
        : orderedLeaves.filter(
            (col) =>
              !col.getIsPinned() &&
              !getColumnMeta(col).isGutter &&
              col.id !== activelyDraggedColId,
          );

  const growTargetSet = new Set(growTargets.map((col) => col.id));
  const growBaseSum = growTargets.reduce((sum, col) => sum + col.getSize(), 0);

  const colStyleMap = new Map<string, React.CSSProperties>();
  const fixedCellWidthMap = new Map<string, number>();

  for (const col of orderedLeaves) {
    const baseSize = col.getSize();
    if (growTargetSet.has(col.id) && growBaseSum > 0) {
      const ratio = (baseSize / growBaseSum).toFixed(6);
      colStyleMap.set(col.id, {
        width: `calc(${baseSize}px + max(0px, 100cqw - ${totalTableWidth}px) * ${ratio})`,
      });
    } else {
      colStyleMap.set(col.id, { width: `${baseSize}px` });
      fixedCellWidthMap.set(col.id, baseSize);
    }
  }

  const tableWidthStyle: React.CSSProperties = {
    width: `max(100cqw, ${totalTableWidth}px)`,
  };

  // Đồng bộ độ rộng thực tế đang hiển thị (sau khi giãn 100cqw) vào `columnSizingInfo` của TanStack
  // ngay khi bắt đầu kéo, giúp độ rộng cột bám tay 1:1 và không bị nhảy đột ngột khi khung bảng rộng hơn gốc.
  const handleColumnResizeStart = React.useCallback(
    (header: Header<TData, unknown>, event: React.MouseEvent | React.TouchEvent) => {
      const col = header.column;
      const thEl = headerRefs.current[col.id];
      const renderedWidth = thEl ? Math.round(thEl.getBoundingClientRect().width) : null;
      header.getResizeHandler()(event);
      if (renderedWidth !== null && Math.abs(renderedWidth - col.getSize()) > 1) {
        table.setColumnSizingInfo((old) => ({
          ...old,
          startSize: renderedWidth,
          columnSizingStart: [[col.id, renderedWidth]],
        }));
      }
    },
    [table],
  );

  const updateScrollEdges = React.useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const nextLeft = el.scrollLeft > 1 ? 'true' : 'false';
    const nextRight = el.scrollLeft + el.clientWidth < el.scrollWidth - 1 ? 'true' : 'false';
    if (el.dataset.scrolledLeft !== nextLeft) el.dataset.scrolledLeft = nextLeft;
    if (el.dataset.scrolledRight !== nextRight) el.dataset.scrolledRight = nextRight;
  }, []);

  React.useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    let rafId: number | null = null;
    const scheduleEdges = () => {
      if (document.documentElement.dataset.sidebarAnimating === 'true') return;
      if (rafId !== null) return;
      rafId = requestAnimationFrame(() => {
        rafId = null;
        updateScrollEdges();
      });
    };

    const onSidebarSettled = () => {
      updateScrollEdges();
    };

    updateScrollEdges();
    el.addEventListener('scroll', updateScrollEdges, { passive: true });
    window.addEventListener('qltsbv:sidebar-settled', onSidebarSettled);

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(scheduleEdges);
      observer.observe(el);
    }

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      el.removeEventListener('scroll', updateScrollEdges);
      window.removeEventListener('qltsbv:sidebar-settled', onSidebarSettled);
      observer?.disconnect();
    };
  }, [updateScrollEdges, totalTableWidth]);

  // Tính vị trí thanh dẫn dọc khi đang kéo đổi độ rộng cột (chỉ chạy phía client khi người dùng đang kéo)
  React.useEffect(() => {
    if (!resizingColumnId || !scrollRef.current) {
      setResizeGuideX(null);
      return;
    }
    const headerEl = headerRefs.current[resizingColumnId];
    if (!headerEl) {
      setResizeGuideX(null);
      return;
    }
    const scrollRect = scrollRef.current.getBoundingClientRect();
    const headerRect = headerEl.getBoundingClientRect();
    const x = headerRect.right - scrollRect.left;
    setResizeGuideX(x >= 0 && x <= scrollRect.width ? x : null);
  }, [resizingColumnId, columnSizing, columnSizingInfo.deltaOffset]);

  // Đếm cột dữ liệu hiển thị (loại trừ cột STT)
  const dataLeafColumns = table
    .getAllLeafColumns()
    .filter((c) => !getColumnMeta(c).isGutter);
  const visibleDataColumnsCount = dataLeafColumns.filter((c) => c.getIsVisible()).length;

  const gridControlsNode = showSubbar ? (
    <>
      {onRowHeightChange ? (
        <NocoRowHeightPicker value={rowHeight} onChange={onRowHeightChange} />
      ) : null}
      <NocoColumnVisibilityPicker
        columns={dataLeafColumns}
        visibleCount={visibleDataColumnsCount}
      />
      {hasLayoutChanges && onResetLayout ? (
        <button
          type="button"
          onClick={onResetLayout}
          aria-label="Đặt lại bố cục cột mặc định"
          title="Đặt lại bố cục cột mặc định"
          className="inline-flex h-7 items-center gap-1 rounded-[var(--radius-4)] px-2 text-[length:var(--text-caption)] font-medium text-[var(--primary)] transition-colors duration-[var(--duration-fast)] ease-[var(--ease-out)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--primary-soft)]"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Đặt lại</span>
        </button>
      ) : null}
    </>
  ) : null;

  const headerGroups = table.getHeaderGroups();
  const rows = table.getRowModel().rows;

  const renderHeaderCell = (header: Header<TData, unknown>) => {
    const column = header.column;
    const meta = getColumnMeta(column);
    const isResizing = column.getIsResizing();
    const pinEdge = getPinEdgeAttr(column);
    const labelText = typeof column.columnDef.header === 'string' ? column.columnDef.header : undefined;
    const resolvedHeaderIcon = meta.isGutter
      ? null
      : meta.headerIcon !== undefined
        ? meta.headerIcon
        : getNocoColumnIcon({
            columnId: column.id,
            label: meta.headerLabel ?? labelText,
            fieldType: meta.fieldType,
          });

    const hasMenu =
      !meta.isGutter &&
      ((enableColumnPinningMenu && !meta.pinLocked) ||
        column.getCanResize() ||
        (meta.hideable !== false && column.getCanHide()));
    const hasRightControls = hasMenu;

    return (
      <th
        key={header.id}
        ref={(el) => {
          headerRefs.current[column.id] = el;
        }}
        scope="col"
        style={getStickyPinningStyle(column, true, fixedCellWidthMap.get(column.id))}
        data-gutter={meta.isGutter ? 'true' : undefined}
        data-pin-edge={pinEdge}
        data-interactive-head={!meta.isGutter ? 'true' : undefined}
        className={cn(
          'relative select-none top-0 px-0 py-0',
          meta.hideOnPrint && 'khong-in',
          meta.noWrapOnPrint && 'khong-ngat-dong-khi-in',
        )}
      >
        <div
          className={cn(
            'flex h-full w-full min-w-0 items-center gap-1.5',
            meta.isGutter
              ? 'justify-center px-1.5'
              : hasRightControls
                ? 'pl-3 pr-1.5'
                : 'px-3',
            meta.align === 'right' && 'justify-end',
            meta.align === 'center' && 'justify-center',
          )}
        >
          {meta.isGutter ? (
            header.isPlaceholder
              ? null
              : flexRender(column.columnDef.header, header.getContext())
          ) : (
            <div
              className={cn(
                'flex min-w-0 items-center gap-1.5',
                meta.align !== 'right' && 'flex-1',
                meta.align === 'center' && 'justify-center',
                meta.align === 'right' && 'justify-end',
              )}
            >
              {resolvedHeaderIcon ? (
                <span className="khong-in inline-flex h-4 w-4 shrink-0 items-center justify-center" aria-hidden="true">
                  {resolvedHeaderIcon}
                </span>
              ) : null}
              <span
                title={labelText}
                className="min-w-0 truncate leading-[1.25]"
              >
                {header.isPlaceholder
                  ? null
                  : flexRender(column.columnDef.header, header.getContext())}
              </span>
            </div>
          )}
          {hasRightControls ? (
            <span className="khong-in inline-flex shrink-0 items-center">
              <NocoColumnHeaderMenu column={column} enablePinning={enableColumnPinningMenu} />
            </span>
          ) : null}
        </div>

        {column.getCanResize() ? (
          <div
            role="separator"
            aria-orientation="vertical"
            aria-label={`Thay đổi độ rộng cột ${getHeaderDisplayName(column)}`}
            title="Kéo để đổi độ rộng, nhấp đúp để đặt lại"
            data-resizing={isResizing ? 'true' : undefined}
            onMouseDown={(e) => handleColumnResizeStart(header, e)}
            onTouchStart={(e) => handleColumnResizeStart(header, e)}
            onDoubleClick={(e) => {
              e.stopPropagation();
              column.resetSize();
            }}
            className="noco-col-resizer khong-in"
          />
        ) : null}
      </th>
    );
  };

  return (
    <div
      ref={frameRef}
      className={cn(
        'flex min-h-0 flex-col',
        fullBleed && 'noco-grid-full',
        reveal && 'mac-content-reveal',
        className,
      )}
    >
      <div className="noco-grid-frame flex min-h-0 flex-1 flex-col">
        <div className="relative flex min-h-0 flex-1 flex-col">
          <div
            ref={scrollRef}
            data-scrolled-left="false"
            data-scrolled-right="false"
            className={cn(
              'noco-grid-scroll khung-bang-in mac-scroll-clean relative min-h-0 flex-1 overflow-auto overscroll-contain',
              scrollClassName,
            )}
          >
            <table
              aria-label={ariaLabel}
              data-row-height={rowHeight}
              data-selectable={selectable ? 'true' : 'false'}
              data-any-selected={anySelected ? 'true' : 'false'}
              style={tableWidthStyle}
              className="noco-grid-table text-left"
            >
              <colgroup>
                {orderedLeaves.map((col) => (
                  <col key={col.id} style={colStyleMap.get(col.id)} />
                ))}
              </colgroup>
              <thead>
                {headerGroups.map((hg) => {
                  const leftHeaders = hg.headers.filter((h) => h.column.getIsPinned() === 'left');
                  const centerHeaders = hg.headers.filter((h) => !h.column.getIsPinned());
                  const rightHeaders = hg.headers.filter((h) => h.column.getIsPinned() === 'right');

                  return (
                    <tr key={hg.id}>
                      {leftHeaders.map(renderHeaderCell)}
                      {centerHeaders.map(renderHeaderCell)}
                      {rightHeaders.map(renderHeaderCell)}
                    </tr>
                  );
                })}
              </thead>

              <tbody
                className={cn(
                  'transition-opacity duration-[var(--duration-fade-normal)] ease-[var(--ease-soft-fade)] motion-reduce:transition-none',
                  isPlaceholderData && 'opacity-75',
                )}
              >
                {rows.map((row) => {
                  const isSelected = row.getIsSelected();
                  const leftCells = row.getLeftVisibleCells();
                  const centerCells = row.getCenterVisibleCells();
                  const rightCells = row.getRightVisibleCells();

                  const renderCell = (cell: ReturnType<Row<TData>['getVisibleCells']>[number]) => {
                    const column = cell.column;
                    const meta = getColumnMeta(column);
                    const pinEdge = getPinEdgeAttr(column);

                    return (
                      <td
                        key={cell.id}
                        style={getStickyPinningStyle(column, false, fixedCellWidthMap.get(column.id))}
                        data-gutter={meta.isGutter ? 'true' : undefined}
                        data-pin-edge={pinEdge}
                        className={cn(
                          'p-0',
                          meta.hideOnPrint && 'khong-in',
                          meta.noWrapOnPrint && 'khong-ngat-dong-khi-in',
                        )}
                      >
                        <div
                          className={cn(
                            'noco-grid-cell-inner flex w-full min-w-0 items-center',
                            meta.align === 'right' && 'justify-end text-right',
                            meta.align === 'center' && 'justify-center text-center',
                          )}
                        >
                          {flexRender(column.columnDef.cell, cell.getContext())}
                        </div>
                      </td>
                    );
                  };

                  return (
                    <tr
                      key={row.id}
                      data-selected={isSelected ? 'true' : undefined}
                      onMouseEnter={onRowMouseEnter ? () => onRowMouseEnter(row) : undefined}
                      onClick={onRowClick ? (e) => onRowClick(row, e) : undefined}
                      className="group"
                    >
                      {leftCells.map(renderCell)}
                      {centerCells.map(renderCell)}
                      {rightCells.map(renderCell)}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {resizeGuideX !== null ? (
            <div
              aria-hidden="true"
              className="noco-grid-resize-guide-line khong-in"
              style={{ transform: `translate3d(${resizeGuideX}px, 0, 0)` }}
            />
          ) : null}
        </div>
      </div>

      {footer ? (
        <div className="shrink-0">
          <DataTableFooterSlotContext.Provider value={gridControlsNode}>
            {footer}
          </DataTableFooterSlotContext.Provider>
        </div>
      ) : gridControlsNode ? (
        <div
          className={cn(
            'khong-in flex shrink-0 flex-wrap items-center justify-end gap-1.5 pt-2 text-[length:var(--text-caption)] text-[var(--text-primary)]',
            fullBleed ? 'px-3.5 sm:px-4 lg:px-6' : 'px-1',
          )}
        >
          {gridControlsNode}
        </div>
      ) : null}
    </div>
  );
}

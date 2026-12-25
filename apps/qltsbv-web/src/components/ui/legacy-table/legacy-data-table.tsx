'use client';

/**
 * Bản sao bảo lưu nguyên vẹn của hệ thống bảng dữ liệu cũ (macOS Finder Zebra — `.mac-table-full`)
 * trước khi chuyển toàn hệ thống sang giao diện lưới bảng tính NocoDB.
 *
 * Cách khôi phục nhanh: đổi import từ `@/components/ui/data-table` sang
 * `@/components/ui/legacy-table` (hoặc dùng trực tiếp các export `LegacyDataTable*`).
 */

import * as React from 'react';
import { Check, ListChevronsUpDown } from '@/components/icons/qltsbv-icons';
import { NavIconButton } from '@/components/ui/nav-icon-button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { tableActionIconClass } from '@/components/ui/table-action-button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { dinhDangSo } from '@/lib/format';
import { cn } from '@/lib/utils';

export function LegacyDataTableToolbar({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('mac-table-toolbar min-w-0', className)} {...props}>
      {children}
    </div>
  );
}

export function LegacyDataTableCard({
  className,
  fullBleed = true,
  reveal = true,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & { fullBleed?: boolean; reveal?: boolean }) {
  return (
    <div
      className={cn(
        fullBleed ? 'mac-table-full overflow-hidden' : 'mac-card overflow-hidden',
        reveal && 'mac-content-reveal',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function LegacyDataTableScroll({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'mac-scroll-clean max-h-[var(--table-scroll-max-h)] min-h-[var(--table-scroll-min-h)] overflow-auto overscroll-contain [scrollbar-gutter:stable]',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function LegacyDataTable({
  className,
  children,
  ...props
}: React.TableHTMLAttributes<HTMLTableElement>) {
  return (
    <table
      className={cn(
        'w-full border-collapse text-left text-[length:var(--text-label)] text-[var(--text-primary)]',
        className,
      )}
      {...props}
    >
      {children}
    </table>
  );
}

export function LegacyDataTableHead({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLTableSectionElement>) {
  return (
    <thead
      className={cn(
        'sticky top-0 z-[var(--z-sticky)] bg-[var(--bg-table-head)] text-[length:var(--text-caption)] font-semibold text-[var(--text-primary)]',
        className,
      )}
      {...props}
    >
      {children}
    </thead>
  );
}

export function LegacyDataTableTh({
  className,
  children,
  ...props
}: React.ThHTMLAttributes<HTMLTableCellElement>) {
  return (
    <th
      className={cn(
        'whitespace-nowrap px-[var(--table-cell-px)] py-[var(--table-cell-py)] align-middle font-semibold',
        className,
      )}
      {...props}
    >
      {children}
    </th>
  );
}

export function LegacyDataTableBody({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLTableSectionElement>) {
  return (
    <tbody
      className={cn(
        'transition-opacity duration-[var(--duration-fast)] ease-[var(--ease-out)]',
        className,
      )}
      {...props}
    >
      {children}
    </tbody>
  );
}

export function LegacyDataTableRow({
  className,
  selected = false,
  children,
  ...props
}: React.ComponentPropsWithRef<'tr'> & { selected?: boolean }) {
  return (
    <tr
      className={cn(
        'group align-middle transition-colors duration-[var(--duration-fast)] ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-row-hover)]',
        selected && '!bg-[var(--bg-row-selected)]',
        className,
      )}
      {...props}
    >
      {children}
    </tr>
  );
}

export function LegacyDataTableTd({
  className,
  children,
  ...props
}: React.TdHTMLAttributes<HTMLTableCellElement>) {
  return (
    <td
      className={cn('px-[var(--table-cell-px)] py-[var(--table-cell-py)] align-middle', className)}
      {...props}
    >
      {children}
    </td>
  );
}

export function LegacyDataTableFooter({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'flex flex-wrap items-center justify-between gap-2 bg-transparent px-3.5 pt-2.5 pb-0 text-[length:var(--text-caption)] text-[var(--text-primary)] sm:px-4 lg:px-6',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

const TUY_CHON_KICH_THUOC_MAC_DINH = [25, 50, 100];

function LegacyDataTablePageSizeButton({
  kichThuocTrang,
  tuyChonKichThuoc,
  onDoiKichThuocTrang,
}: {
  kichThuocTrang: number;
  tuyChonKichThuoc: readonly number[];
  onDoiKichThuocTrang: (nextSize: number) => void;
}) {
  const [open, setOpen] = React.useState(false);
  const listboxId = React.useId();
  const optionRefs = React.useRef<Array<HTMLButtonElement | null>>([]);
  const nhanHienTai = `${dinhDangSo(kichThuocTrang)} dòng / trang`;

  const xuLyPhimDanhSach = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp' && e.key !== 'Home' && e.key !== 'End') {
      return;
    }
    e.preventDefault();
    const total = tuyChonKichThuoc.length;
    if (total === 0) return;
    const activeIdx = optionRefs.current.findIndex((el) => el === document.activeElement);
    let nextIdx = 0;
    if (e.key === 'ArrowDown') {
      nextIdx = activeIdx >= 0 ? (activeIdx + 1) % total : 0;
    } else if (e.key === 'ArrowUp') {
      nextIdx = activeIdx >= 0 ? (activeIdx - 1 + total) % total : total - 1;
    } else if (e.key === 'End') {
      nextIdx = total - 1;
    }
    optionRefs.current[nextIdx]?.focus();
  };

  return (
    <Tooltip open={open ? false : undefined}>
      <Popover open={open} onOpenChange={setOpen}>
        <TooltipTrigger asChild>
          <PopoverTrigger asChild>
            <button
              type="button"
              aria-label={`Số dòng mỗi trang (đang hiển thị ${nhanHienTai})`}
              aria-haspopup="listbox"
              aria-expanded={open}
              aria-controls={listboxId}
              onKeyDown={(e) => {
                if (!open) return;
                if (e.key === 'ArrowDown') {
                  e.preventDefault();
                  optionRefs.current[0]?.focus();
                } else if (e.key === 'ArrowUp') {
                  e.preventDefault();
                  optionRefs.current[tuyChonKichThuoc.length - 1]?.focus();
                }
              }}
              className={tableActionIconClass(
                'neutral',
                false,
                'md:h-[var(--control-h-icon-sm)] md:w-[var(--control-h-icon-sm)] bg-transparent',
              )}
            >
              <ListChevronsUpDown
                className="h-[var(--icon-md)] w-[var(--icon-md)]"
                aria-hidden="true"
              />
            </button>
          </PopoverTrigger>
        </TooltipTrigger>
        <PopoverContent
          side="top"
          align="start"
          sideOffset={6}
          collisionPadding={12}
          onOpenAutoFocus={(e) => e.preventDefault()}
          className="min-w-[var(--table-pagesize-min-w)] p-2"
        >
          <p className="px-2.5 pb-1.5 pt-1 text-[length:var(--text-caption)] font-semibold text-[var(--text-primary)] opacity-75">
            Số dòng mỗi trang
          </p>
          <div
            id={listboxId}
            role="listbox"
            aria-label="Số dòng mỗi trang"
            onKeyDown={xuLyPhimDanhSach}
            className="space-y-0.5"
          >
            {tuyChonKichThuoc.map((n, idx) => {
              const isSelected = n === kichThuocTrang;
              return (
                <button
                  key={n}
                  ref={(el) => {
                    optionRefs.current[idx] = el;
                  }}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => {
                    onDoiKichThuocTrang(n);
                    setOpen(false);
                  }}
                  className={cn(
                    'flex min-h-[var(--control-h-touch)] md:min-h-[var(--control-h-item)] w-full items-center justify-between gap-2.5 rounded-[var(--radius-item)] px-2.5 py-1.5 text-left text-[length:var(--text-body)] leading-snug tabular-nums transition-[background-color,transform] duration-[var(--duration-item)] ease-[var(--ease-out)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)]',
                    isSelected
                      ? 'bg-[var(--primary-soft)] font-semibold text-[var(--primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--primary-soft-hover)]'
                      : 'bg-transparent font-normal text-[var(--text-primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)]',
                  )}
                >
                  <span>{dinhDangSo(n)} / trang</span>
                  {isSelected ? (
                    <Check
                      className="h-[var(--icon-sm)] w-[var(--icon-sm)] shrink-0 text-[var(--primary)]"
                      strokeWidth={2.4}
                      aria-hidden="true"
                    />
                  ) : null}
                </button>
              );
            })}
          </div>
        </PopoverContent>
      </Popover>
      <TooltipContent side="top" sideOffset={6} size="sm">
        <span className="tabular-nums">Hiển thị {nhanHienTai}</span>
      </TooltipContent>
    </Tooltip>
  );
}

export function LegacyDataTablePagination({
  trang,
  tongTrang,
  onChuyenTrang,
  kichThuocTrang,
  onDoiKichThuocTrang,
  tuyChonKichThuoc = TUY_CHON_KICH_THUOC_MAC_DINH,
  coPhimTat = false,
  flush = false,
  className,
}: {
  trang: number;
  tongTrang: number;
  onChuyenTrang: (nextPage: number) => void;
  kichThuocTrang?: number;
  onDoiKichThuocTrang?: (nextSize: number) => void;
  tuyChonKichThuoc?: readonly number[];
  coPhimTat?: boolean;
  flush?: boolean;
  className?: string;
}) {
  const trangAnToan = Math.max(1, trang);
  const tongAnToan = Math.max(1, tongTrang);

  return (
    <LegacyDataTableFooter
      className={cn(
        flush ? 'px-1 pt-1.5 sm:px-1 lg:px-0' : 'mt-auto shrink-0',
        className,
      )}
    >
      <div className="flex items-center gap-1.5 text-[var(--text-primary)]">
        <span className="tabular-nums whitespace-nowrap">
          Trang <strong className="font-semibold text-[var(--text-primary)]">{dinhDangSo(trangAnToan)}</strong> /{' '}
          <strong className="font-semibold text-[var(--text-primary)]">{dinhDangSo(tongAnToan)}</strong>
        </span>
        {kichThuocTrang !== undefined && onDoiKichThuocTrang ? (
          <LegacyDataTablePageSizeButton
            kichThuocTrang={kichThuocTrang}
            tuyChonKichThuoc={tuyChonKichThuoc}
            onDoiKichThuocTrang={onDoiKichThuocTrang}
          />
        ) : null}
      </div>
      <div className="flex items-center gap-2">
        <NavIconButton
          huong="lui"
          nhan="Trang trước"
          phimTat={coPhimTat ? '[' : undefined}
          variant="subtle"
          size="md"
          disabled={trangAnToan <= 1}
          onClick={() => onChuyenTrang(Math.max(1, trangAnToan - 1))}
        />
        <NavIconButton
          huong="tien"
          nhan="Trang sau"
          phimTat={coPhimTat ? ']' : undefined}
          variant="subtle"
          size="md"
          disabled={trangAnToan >= tongAnToan}
          onClick={() => onChuyenTrang(Math.min(tongAnToan, trangAnToan + 1))}
        />
      </div>
    </LegacyDataTableFooter>
  );
}

/* Alias tương thích 1:1 với `@/components/ui/data-table` để khôi phục nhanh chỉ bằng 1 dòng import */
export const DataTableToolbar = LegacyDataTableToolbar;
export const DataTableCard = LegacyDataTableCard;
export const DataTableScroll = LegacyDataTableScroll;
export const DataTable = LegacyDataTable;
export const DataTableHead = LegacyDataTableHead;
export const DataTableTh = LegacyDataTableTh;
export const DataTableBody = LegacyDataTableBody;
export const DataTableRow = LegacyDataTableRow;
export const DataTableTd = LegacyDataTableTd;
export const DataTableFooter = LegacyDataTableFooter;
export const DataTablePagination = LegacyDataTablePagination;

'use client';

import * as React from 'react';
import { MacSelect } from '@/components/ui/mac-select';
import { NavIconButton } from '@/components/ui/nav-icon-button';
import { dinhDangSo } from '@/lib/format';
import { cn } from '@/lib/utils';

export function DataTableToolbar({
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

export function DataTableCard({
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

export function DataTableScroll({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'mac-scroll-clean max-h-[calc(100dvh-250px)] min-h-[260px] overflow-auto overscroll-contain [scrollbar-gutter:stable]',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function DataTable({
  className,
  children,
  ...props
}: React.TableHTMLAttributes<HTMLTableElement>) {
  return (
    <table
      className={cn('w-full border-collapse text-left text-[13px] text-[var(--text-primary)]', className)}
      {...props}
    >
      {children}
    </table>
  );
}

export function DataTableHead({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLTableSectionElement>) {
  return (
    <thead
      className={cn(
        'sticky top-0 z-10 bg-[var(--bg-table-head)] text-xs font-semibold text-[var(--text-primary)]',
        className,
      )}
      {...props}
    >
      {children}
    </thead>
  );
}

export function DataTableTh({
  className,
  children,
  ...props
}: React.ThHTMLAttributes<HTMLTableCellElement>) {
  return (
    <th
      className={cn('whitespace-nowrap px-3.5 py-2.5 align-middle font-semibold', className)}
      {...props}
    >
      {children}
    </th>
  );
}

export function DataTableBody({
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

export function DataTableRow({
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

export function DataTableTd({
  className,
  children,
  ...props
}: React.TdHTMLAttributes<HTMLTableCellElement>) {
  return (
    <td className={cn('px-3.5 py-2.5 align-middle', className)} {...props}>
      {children}
    </td>
  );
}

export function DataTableFooter({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'flex flex-wrap items-center justify-between gap-2 bg-transparent px-3.5 pt-2.5 pb-0 text-xs text-[var(--text-primary)] sm:px-4 lg:px-6',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

const TUY_CHON_KICH_THUOC_MAC_DINH = [25, 50, 100];

/**
 * Thanh phân trang thống nhất dùng chung cho mọi bảng dữ liệu (định dạng chuẩn `Trang X / Y`,
 * tùy chọn đổi số dòng mỗi trang và phím tắt `[` / `]`).
 */
export function DataTablePagination({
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
  /** Bỏ đệm ngang khung bảng khi hiển thị dưới danh sách thẻ (mobile) */
  flush?: boolean;
  className?: string;
}) {
  const trangAnToan = Math.max(1, trang);
  const tongAnToan = Math.max(1, tongTrang);

  return (
    <DataTableFooter
      className={cn(
        flush ? 'px-0 pt-1 sm:px-0 lg:px-0' : 'mt-auto shrink-0',
        className,
      )}
    >
      <div className="flex items-center gap-2 text-[var(--text-primary)]">
        <span className="tabular-nums whitespace-nowrap">
          Trang <strong className="font-semibold text-[var(--text-primary)]">{dinhDangSo(trangAnToan)}</strong> /{' '}
          <strong className="font-semibold text-[var(--text-primary)]">{dinhDangSo(tongAnToan)}</strong>
        </span>
        {kichThuocTrang !== undefined && onDoiKichThuocTrang ? (
          <MacSelect
            size="sm"
            ariaLabel="Số dòng mỗi trang"
            value={String(kichThuocTrang)}
            onChange={(val) => onDoiKichThuocTrang(Number(val))}
            searchable={false}
            className="shrink-0"
            options={tuyChonKichThuoc.map((n) => ({
              value: String(n),
              label: `${dinhDangSo(n)} / trang`,
            }))}
          />
        ) : null}
      </div>
      <div className="flex items-center gap-2">
        <NavIconButton
          huong="lui"
          nhan="Trang trước"
          phimTat={coPhimTat ? '[' : undefined}
          variant="subtle"
          size="sm"
          disabled={trangAnToan <= 1}
          onClick={() => onChuyenTrang(Math.max(1, trangAnToan - 1))}
        />
        <NavIconButton
          huong="tien"
          nhan="Trang sau"
          phimTat={coPhimTat ? ']' : undefined}
          variant="subtle"
          size="sm"
          disabled={trangAnToan >= tongAnToan}
          onClick={() => onChuyenTrang(Math.min(tongAnToan, trangAnToan + 1))}
        />
      </div>
    </DataTableFooter>
  );
}

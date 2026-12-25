'use client';

import * as React from 'react';
import { Check, ListChevronsUpDown } from '@/components/icons/qltsbv-icons';
import { NavIconButton } from '@/components/ui/nav-icon-button';
import { getNocoColumnIcon } from '@/components/ui/noco-column-icon';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { tableActionIconClass } from '@/components/ui/table-action-button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { dinhDangSo } from '@/lib/format';
import { cn } from '@/lib/utils';

export function DataTableCard({
  className,
  fullBleed = true,
  reveal = false,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & { fullBleed?: boolean; reveal?: boolean }) {
  return (
    <div
      data-full-bleed={fullBleed ? 'true' : 'false'}
      className={cn(
        'noco-compat-card overflow-hidden',
        fullBleed && 'noco-grid-full',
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
  const scrollRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    const updateEdges = () => {
      const nextLeft = el.scrollLeft > 1 ? 'true' : 'false';
      const nextRight = el.scrollLeft + el.clientWidth < el.scrollWidth - 1 ? 'true' : 'false';
      if (el.dataset.scrolledLeft !== nextLeft) el.dataset.scrolledLeft = nextLeft;
      if (el.dataset.scrolledRight !== nextRight) el.dataset.scrolledRight = nextRight;
    };

    let rafId: number | null = null;
    const scheduleEdges = () => {
      if (document.documentElement.dataset.sidebarAnimating === 'true') return;
      if (rafId !== null) return;
      rafId = requestAnimationFrame(() => {
        rafId = null;
        updateEdges();
      });
    };

    updateEdges();
    el.addEventListener('scroll', updateEdges, { passive: true });
    window.addEventListener('qltsbv:sidebar-settled', updateEdges);
    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(scheduleEdges);
      observer.observe(el);
    }

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      el.removeEventListener('scroll', updateEdges);
      window.removeEventListener('qltsbv:sidebar-settled', updateEdges);
      observer?.disconnect();
    };
  }, []);

  return (
    <div
      ref={scrollRef}
      data-scrolled-left="false"
      data-scrolled-right="false"
      className={cn(
        'noco-grid-scroll mac-scroll-clean max-h-[var(--table-scroll-max-h)] min-h-[var(--table-scroll-min-h)] overflow-auto overscroll-contain',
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
      className={cn(
        'noco-compat-table text-left text-[length:var(--text-label)] text-[var(--text-primary)]',
        className,
      )}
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
        'sticky top-0 z-[var(--z-sticky)] bg-[var(--noco-grid-header-bg)] text-[length:var(--text-caption)] font-semibold text-[var(--text-primary)]',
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
  icon,
  children,
  ...props
}: React.ThHTMLAttributes<HTMLTableCellElement> & { icon?: React.ReactNode | false }) {
  const plainText = typeof children === 'string' ? children.trim() : '';
  const resolvedIcon =
    icon === false
      ? null
      : icon !== undefined
        ? icon
        : plainText
          ? getNocoColumnIcon({ label: plainText })
          : null;

  return (
    <th
      className={cn('whitespace-nowrap px-3 py-2 align-middle font-semibold', className)}
      {...props}
    >
      {resolvedIcon ? (
        <span className="inline-flex max-w-full items-center gap-1.5 align-middle">
          <span className="khong-in inline-flex h-4 w-4 shrink-0 items-center justify-center" aria-hidden="true">
            {resolvedIcon}
          </span>
          <span className="min-w-0 truncate leading-[1.25]">{children}</span>
        </span>
      ) : (
        children
      )}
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
      data-selected={selected ? 'true' : undefined}
      className={cn('group align-middle', className)}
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
    <td className={cn('px-3 py-2.5 align-middle', className)} {...props}>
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

function DataTablePageSizeButton({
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
              <ListChevronsUpDown className="h-[var(--icon-md)] w-[var(--icon-md)]" aria-hidden="true" />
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

export const DataTableFooterSlotContext = React.createContext<React.ReactNode>(null);

/**
 * Thanh phân trang thống nhất dùng chung cho mọi bảng dữ liệu (định dạng chuẩn `Trang X / Y`,
 * nút icon chọn số dòng mỗi trang và phím tắt `[` / `]`).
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
  const footerSlot = React.useContext(DataTableFooterSlotContext);

  return (
    <DataTableFooter
      className={cn(
        flush ? 'px-1 pt-1.5 sm:px-1 lg:px-0' : 'mt-auto shrink-0',
        className,
      )}
    >
      <div className="flex flex-wrap items-center gap-1.5 text-[var(--text-primary)]">
        <span className="tabular-nums whitespace-nowrap">
          Trang <strong className="font-semibold text-[var(--text-primary)]">{dinhDangSo(trangAnToan)}</strong> /{' '}
          <strong className="font-semibold text-[var(--text-primary)]">{dinhDangSo(tongAnToan)}</strong>
        </span>
        {kichThuocTrang !== undefined && onDoiKichThuocTrang ? (
          <DataTablePageSizeButton
            kichThuocTrang={kichThuocTrang}
            tuyChonKichThuoc={tuyChonKichThuoc}
            onDoiKichThuocTrang={onDoiKichThuocTrang}
          />
        ) : null}
        {footerSlot ? (
          <>
            <span aria-hidden="true" className="mx-1 hidden h-3.5 w-px bg-[var(--border-strong)] sm:inline-block" />
            <div className="flex flex-wrap items-center gap-1">{footerSlot}</div>
          </>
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
    </DataTableFooter>
  );
}

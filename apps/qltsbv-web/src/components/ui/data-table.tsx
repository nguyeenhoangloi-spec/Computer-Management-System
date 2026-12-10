import * as React from 'react';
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
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & { fullBleed?: boolean }) {
  return (
    <div
      className={cn(fullBleed ? 'mac-table-full overflow-hidden' : 'mac-card overflow-hidden', className)}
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
        'sticky top-0 z-10 bg-[var(--bg-table-head)] text-xs font-semibold text-[var(--text-secondary)]',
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
    <th className={cn('whitespace-nowrap px-3.5 py-2.5 font-semibold', className)} {...props}>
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
    <tbody className={cn(className)} {...props}>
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
        'group transition-colors duration-150 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-row-hover)]',
        selected && '!bg-[var(--primary-soft)]',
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
        'flex flex-wrap items-center justify-between gap-2 bg-transparent px-3.5 pt-2.5 pb-0 text-xs text-[var(--text-secondary)] sm:px-4 lg:px-6',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

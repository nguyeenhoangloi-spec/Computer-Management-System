'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

export function FormSection({
  tieuDe,
  batBuoc = false,
  hanhDong,
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLElement> & {
  tieuDe?: string;
  batBuoc?: boolean;
  hanhDong?: React.ReactNode;
}) {
  return (
    <section
      className={cn(
        'rounded-[var(--radius-8)] bg-[var(--bg-subtle)] p-4 space-y-3.5 [--bg-control:var(--bg-surface)] [--bg-control-hover:var(--bg-surface-hover)] [--bg-control-focus:var(--bg-surface)]',
        className,
      )}
      {...props}
    >
      {tieuDe || hanhDong ? (
        <div className="flex flex-wrap items-center justify-between gap-2">
          {tieuDe ? (
            <h3 className="text-xs font-semibold text-[var(--text-secondary)]">
              {tieuDe}
              {batBuoc ? <span className="text-[var(--error)]"> *</span> : null}
            </h3>
          ) : (
            <span />
          )}
          {hanhDong}
        </div>
      ) : null}
      {children}
    </section>
  );
}

export function FormField({
  nhan,
  htmlFor,
  batBuoc = false,
  loi,
  loiId,
  className,
  children,
}: {
  nhan: string;
  htmlFor?: string;
  batBuoc?: boolean;
  loi?: string;
  loiId?: string;
  className?: string;
  children: React.ReactNode;
}) {
  const labelContent = (
    <>
      {nhan}
      {batBuoc ? <span className="text-[var(--error)]"> *</span> : null}
    </>
  );

  return (
    <div className={cn('space-y-1.5', className)}>
      {htmlFor ? (
        <label htmlFor={htmlFor} className="block text-xs font-medium text-[var(--text-primary)]">
          {labelContent}
        </label>
      ) : (
        <span className="block text-xs font-medium text-[var(--text-primary)]">{labelContent}</span>
      )}
      {children}
      {loiId ? (
        <p
          id={loiId}
          role={loi ? 'alert' : undefined}
          aria-live="polite"
          className="min-h-[16px] text-xs leading-4 text-[var(--error)]"
        >
          {loi ?? ''}
        </p>
      ) : loi ? (
        <p role="alert" className="text-xs leading-4 text-[var(--error)]">
          {loi}
        </p>
      ) : null}
    </div>
  );
}

export function FormActions({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('flex flex-wrap justify-end gap-2 pt-1', className)} {...props}>
      {children}
    </div>
  );
}

export function FormErrorBanner({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      role="alert"
      className={cn(
        'rounded-[var(--radius-8)] bg-[var(--error-soft)] px-3.5 py-2.5 text-xs font-medium text-[var(--error)]',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export type TextareaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement>;

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, ...props }, ref) => {
    return (
      <textarea
        ref={ref}
        className={cn(
          'flex w-full rounded-[var(--radius-6)] bg-[var(--bg-control)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] shadow-[var(--shadow-control)] placeholder:text-[var(--text-muted)] transition-[box-shadow,background-color] duration-200 ease-[var(--ease-apple)] hover:bg-[var(--bg-control-hover)] focus-visible:bg-[var(--bg-control-focus)] focus-visible:outline-2 focus-visible:outline-transparent focus-visible:shadow-[inset_0_0_0_2px_var(--ring-focus)] disabled:cursor-not-allowed disabled:opacity-50 aria-[invalid=true]:shadow-[inset_0_0_0_2px_var(--error)]',
          className,
        )}
        {...props}
      />
    );
  },
);
Textarea.displayName = 'Textarea';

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
        'mac-inset p-4 space-y-4',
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

export function InlineFieldError({
  id,
  loi,
  className,
  textClassName,
}: {
  id?: string;
  loi?: string;
  className?: string;
  textClassName?: string;
}) {
  const dangMo = Boolean(loi);
  const [vanBanHienThi, setVanBanHienThi] = React.useState<string>(loi ?? '');

  if (loi && loi !== vanBanHienThi) {
    setVanBanHienThi(loi);
  }

  return (
    <div
      data-open={dangMo ? 'true' : 'false'}
      aria-hidden={!dangMo || undefined}
      onTransitionEnd={(e) => {
        if (e.target === e.currentTarget && !dangMo && vanBanHienThi) {
          setVanBanHienThi('');
        }
      }}
      className={cn('mac-field-error-slot !mt-0', className)}
    >
      <div className="mac-field-error-inner">
        <p
          id={id}
          role={dangMo ? 'alert' : undefined}
          aria-live="polite"
          className={cn(
            'mac-field-error-text pt-1.5 text-xs font-medium leading-4 text-[var(--error)]',
            textClassName,
          )}
        >
          {dangMo ? loi : vanBanHienThi}
        </p>
      </div>
    </div>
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
    <div className={cn('space-y-2', className)}>
      {htmlFor ? (
        <label htmlFor={htmlFor} className="mac-field-label block text-[13px] font-medium text-[var(--text-secondary)]">
          {labelContent}
        </label>
      ) : (
        <span className="mac-field-label block text-[13px] font-medium text-[var(--text-secondary)]">{labelContent}</span>
      )}
      {children}
      <InlineFieldError id={loiId} loi={loi} />
    </div>
  );
}

export function FormActions({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('mac-form-actions flex flex-wrap justify-end gap-2 pt-1', className)}
      {...props}
    >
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
        'mac-error-banner-enter rounded-[var(--radius-field)] bg-[var(--error-soft)] px-3.5 py-2.5 text-xs font-medium text-[var(--error)]',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function AnimatedErrorBanner({
  loi,
  className,
  bannerClassName,
}: {
  loi?: string | null;
  className?: string;
  bannerClassName?: string;
}) {
  const dangMo = Boolean(loi);
  const [vanBanHienThi, setVanBanHienThi] = React.useState<string>(loi ?? '');

  if (loi && loi !== vanBanHienThi) {
    setVanBanHienThi(loi);
  }

  return (
    <div
      data-open={dangMo ? 'true' : 'false'}
      aria-hidden={!dangMo || undefined}
      onTransitionEnd={(e) => {
        if (e.target === e.currentTarget && !dangMo && vanBanHienThi) {
          setVanBanHienThi('');
        }
      }}
      className={cn('mac-field-error-slot', className)}
    >
      <div className="mac-field-error-inner">
        <div
          role={dangMo ? 'alert' : undefined}
          aria-live="polite"
          className={cn(
            'mac-field-error-text rounded-[var(--radius-field)] bg-[var(--error-soft)] px-3.5 py-2.5 text-xs font-medium text-[var(--error)]',
            bannerClassName,
          )}
        >
          {dangMo ? loi : vanBanHienThi}
        </div>
      </div>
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
          'flex w-full rounded-[var(--radius-field)] bg-[var(--bg-control)] px-4 py-3 text-[14.5px] leading-relaxed text-[var(--text-primary)] shadow-[var(--shadow-control)] placeholder:text-[var(--text-placeholder)] transition-[box-shadow,background-color] duration-200 ease-[var(--ease-apple)] hover:bg-[var(--bg-control-hover)] focus-visible:bg-[var(--bg-control-focus)] focus-visible:outline-2 focus-visible:outline-transparent focus-visible:shadow-[inset_0_0_0_1.5px_var(--ring-focus),0_0_0_3px_var(--primary-soft)] disabled:cursor-not-allowed disabled:opacity-50 aria-[invalid=true]:shadow-[inset_0_0_0_1.5px_var(--error),0_0_0_3px_var(--error-soft)]',
          className,
        )}
        {...props}
      />
    );
  },
);
Textarea.displayName = 'Textarea';

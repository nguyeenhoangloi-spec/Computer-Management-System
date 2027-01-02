'use client';

import * as React from 'react';
import { MacFluidDisclosure } from '@/components/ui/mac-fluid-disclosure';
import { cn } from '@/lib/utils';

export function FormSection({
  tieuDe,
  batBuoc = false,
  hanhDong,
  wrapperClassName,
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLElement> & {
  tieuDe?: string;
  batBuoc?: boolean;
  hanhDong?: React.ReactNode;
  wrapperClassName?: string;
}) {
  if (!tieuDe && !hanhDong) {
    return (
      <section
        data-form-section="true"
        data-disclosure-card="true"
        className={cn('mac-form-section mac-inset p-4 space-y-4', wrapperClassName, className)}
        {...props}
      >
        {children}
      </section>
    );
  }

  const anKhiIn = typeof className === 'string' && /\bkhong-in\b/.test(className);

  return (
    <section
      data-form-section="true"
      className={cn(
        'mac-form-section flex flex-col gap-[var(--seg-heading-gap)]',
        anKhiIn && 'khong-in',
        wrapperClassName,
      )}
    >
      <div className="mac-form-section-head flex flex-wrap items-center justify-between gap-2 px-[var(--seg-heading-px)]">
        {tieuDe ? (
          <h3 className="text-[length:var(--seg-heading-size)] font-semibold leading-snug tracking-[-0.015em] text-[var(--primary)]">
            {tieuDe}
            {batBuoc ? <span className="text-[var(--error)]"> *</span> : null}
          </h3>
        ) : (
          <span />
        )}
        {hanhDong}
      </div>
      <div
        data-disclosure-card="true"
        className={cn('mac-inset p-4 space-y-4', className)}
        {...props}
      >
        {children}
      </div>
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
  const [textLuu, setTextLuu] = React.useState(loi ?? '');

  if (loi && loi !== textLuu) {
    setTextLuu(loi);
  }
  const noiDung = loi ?? textLuu;

  return (
    <MacFluidDisclosure
      open={dangMo}
      contentKey={noiDung}
      durationPreset="field-error"
      clipRadius="0px"
      fieldErrorSlot
      className={className}
      contentClassName="pt-1.5"
    >
      {noiDung ? (
        <p
          id={id}
          role={dangMo ? 'alert' : undefined}
          aria-live="polite"
          className={cn(
            'text-[length:var(--text-caption)] font-medium leading-5 text-[var(--error)]',
            textClassName,
          )}
        >
          {noiDung}
        </p>
      ) : null}
    </MacFluidDisclosure>
  );
}

export function FormField({
  nhan,
  phuNhan,
  htmlFor,
  batBuoc = false,
  loi,
  loiId,
  className,
  children,
}: {
  nhan: string;
  /** Nhãn phụ nhỏ căn phải cùng hàng nhãn chính (VD: "Không bắt buộc") */
  phuNhan?: React.ReactNode;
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

  const labelEl = htmlFor ? (
    <label
      htmlFor={htmlFor}
      className="mac-field-label block text-[length:var(--text-label)] font-medium text-[var(--text-primary)]"
    >
      {labelContent}
    </label>
  ) : (
    <span className="mac-field-label block text-[length:var(--text-label)] font-medium text-[var(--text-primary)]">
      {labelContent}
    </span>
  );

  return (
    <div className={cn('space-y-2', className)}>
      {phuNhan ? (
        <div className="flex items-baseline justify-between gap-2">
          {labelEl}
          <span className="shrink-0 text-[length:var(--text-caption)] font-normal text-[var(--text-primary)] opacity-60">
            {phuNhan}
          </span>
        </div>
      ) : (
        labelEl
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

export function AnimatedErrorBanner({
  loi,
  className,
  wrapperClassName,
  bannerClassName,
}: {
  loi?: string | null;
  className?: string;
  wrapperClassName?: string;
  bannerClassName?: string;
}) {
  const dangMo = Boolean(loi);
  const [textLuu, setTextLuu] = React.useState(loi ?? '');

  if (loi && loi !== textLuu) {
    setTextLuu(loi);
  }
  const noiDung = loi ?? textLuu;

  return (
    <MacFluidDisclosure
      open={dangMo}
      contentKey={noiDung}
      durationPreset="field-error"
      clipRadius="var(--radius-item)"
      fieldErrorSlot
      className={className}
      contentClassName={wrapperClassName ?? 'pb-3'}
    >
      {noiDung ? (
        <div
          role={dangMo ? 'alert' : undefined}
          aria-live="polite"
          className={cn(
            'whitespace-pre-line rounded-[var(--radius-item)] bg-[var(--error-soft)] px-3.5 py-2.5 text-[length:var(--text-caption)] font-medium leading-relaxed text-[var(--error)] text-pretty',
            bannerClassName,
          )}
        >
          {noiDung}
        </div>
      ) : null}
    </MacFluidDisclosure>
  );
}

export type TextareaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement>;

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, ...props }, ref) => {
    return (
      <textarea
        ref={ref}
        className={cn(
          'mac-field-ring flex w-full resize-none rounded-[var(--radius-field)] border-0 bg-[var(--bg-input)] px-4 py-[var(--field-pad-y)] text-[length:var(--text-field)] leading-relaxed text-[var(--text-primary)] placeholder:text-[var(--text-primary)] placeholder:opacity-65 motion-reduce:transition-none focus-visible:bg-[var(--bg-input)] disabled:cursor-not-allowed disabled:border-[1.5px] disabled:border-dashed disabled:border-[var(--border-control-disabled)] disabled:bg-[var(--bg-control-disabled)] disabled:hover:bg-[var(--bg-control-disabled)] disabled:opacity-70 read-only:cursor-default read-only:border-[1.5px] read-only:border-dashed read-only:border-[var(--border-control-disabled)] read-only:bg-[var(--bg-control-disabled)] read-only:hover:bg-[var(--bg-control-disabled)] read-only:opacity-80',
          className,
        )}
        {...props}
      />
    );
  },
);
Textarea.displayName = 'Textarea';

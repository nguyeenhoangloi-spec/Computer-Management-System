'use client';

import * as React from 'react';
import {
  registerSmoothCardAncestor,
  scheduleFieldErrorFlip,
} from '@/components/ui/mac-fluid-disclosure';
import { cn } from '@/lib/utils';

const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' ? React.useLayoutEffect : React.useEffect;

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
            <h3 className="text-[length:var(--text-subheading)] font-semibold text-[var(--text-primary)]">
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

function useGpuErrorDisclosure({
  loi,
  clipReveal = false,
}: {
  loi?: string | null;
  clipReveal?: boolean;
}) {
  const dangMo = Boolean(loi);
  const [hienThi, setHienThi] = React.useState<{ open: boolean; text: string }>({
    open: dangMo,
    text: loi ?? '',
  });

  if (dangMo && (!hienThi.open || hienThi.text !== (loi ?? ''))) {
    setHienThi({ open: true, text: loi ?? '' });
  } else if (!dangMo && hienThi.open) {
    setHienThi((prev) => ({ open: false, text: prev.text }));
  }

  const slotRef = React.useRef<HTMLDivElement | null>(null);
  const contentRef = React.useRef<HTMLDivElement | null>(null);
  const exitRef = React.useRef<HTMLDivElement | null>(null);
  const prevOpenRef = React.useRef<boolean>(dangMo);
  const lastHeightRef = React.useRef<number>(0);

  useIsomorphicLayoutEffect(() => registerSmoothCardAncestor(slotRef.current), []);

  useIsomorphicLayoutEffect(() => {
    const slotEl = slotRef.current;
    if (!slotEl) return;

    const wasOpen = prevOpenRef.current;
    prevOpenRef.current = dangMo;

    if (dangMo) {
      const nextH = contentRef.current?.offsetHeight ?? 0;
      const prevH = wasOpen ? lastHeightRef.current : 0;
      lastHeightRef.current = nextH;
      const deltaH = nextH - prevH;
      if (!wasOpen || Math.abs(deltaH) >= 0.5) {
        scheduleFieldErrorFlip({
          slotEl,
          deltaH,
          isOpen: true,
          contentEl: contentRef.current,
          exitEl: null,
          clipReveal,
        });
      }
      return;
    }

    if (wasOpen) {
      const prevH = lastHeightRef.current || (exitRef.current?.offsetHeight ?? 0);
      lastHeightRef.current = 0;
      scheduleFieldErrorFlip({
        slotEl,
        deltaH: -prevH,
        isOpen: false,
        contentEl: null,
        exitEl: exitRef.current,
        clipReveal,
        onExitDone: () => {
          setHienThi((prev) => (prev.open ? prev : { open: false, text: '' }));
        },
      });
    }
  }, [dangMo, loi, clipReveal]);

  return {
    dangMo,
    hienThi,
    slotRef,
    contentRef,
    exitRef,
  };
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
  const { dangMo, hienThi, slotRef, contentRef, exitRef } = useGpuErrorDisclosure({
    loi,
    clipReveal: false,
  });

  const textStyle = cn(
    'pt-1.5 text-[length:var(--text-caption)] font-medium leading-5 text-[var(--error)]',
    textClassName,
  );

  return (
    <div
      ref={slotRef}
      data-field-error-slot="true"
      data-open={dangMo ? 'true' : 'false'}
      aria-hidden={!dangMo || undefined}
      className={cn('relative !mt-0', className)}
    >
      {dangMo ? (
        <div ref={contentRef}>
          <p id={id} role="alert" aria-live="polite" className={textStyle}>
            {hienThi.text}
          </p>
        </div>
      ) : hienThi.text ? (
        <div
          ref={exitRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0"
        >
          <p className={textStyle}>{hienThi.text}</p>
        </div>
      ) : null}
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
        <label htmlFor={htmlFor} className="mac-field-label block text-[length:var(--text-label)] font-medium text-[var(--text-primary)]">
          {labelContent}
        </label>
      ) : (
        <span className="mac-field-label block text-[length:var(--text-label)] font-medium text-[var(--text-primary)]">{labelContent}</span>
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
        'mac-error-banner-enter whitespace-pre-line rounded-[var(--radius-field)] bg-[var(--error-soft)] px-3.5 py-2.5 text-[length:var(--text-caption)] font-medium leading-relaxed text-[var(--error)] text-pretty',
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
  wrapperClassName,
  bannerClassName,
}: {
  loi?: string | null;
  className?: string;
  wrapperClassName?: string;
  bannerClassName?: string;
}) {
  const { dangMo, hienThi, slotRef, contentRef, exitRef } = useGpuErrorDisclosure({
    loi,
    clipReveal: true,
  });

  const bannerStyle = cn(
    'whitespace-pre-line rounded-[var(--radius-field)] bg-[var(--error-soft)] px-3.5 py-2.5 text-[length:var(--text-caption)] font-medium leading-relaxed text-[var(--error)] text-pretty',
    bannerClassName,
  );

  return (
    <div
      ref={slotRef}
      data-field-error-slot="true"
      data-open={dangMo ? 'true' : 'false'}
      aria-hidden={!dangMo || undefined}
      className={cn('relative !mt-0', className)}
    >
      {dangMo ? (
        <div ref={contentRef} className={wrapperClassName}>
          <div role="alert" aria-live="polite" className={bannerStyle}>
            {hienThi.text}
          </div>
        </div>
      ) : hienThi.text ? (
        <div
          ref={exitRef}
          aria-hidden="true"
          className={cn('pointer-events-none absolute inset-x-0 top-0', wrapperClassName)}
        >
          <div className={bannerStyle}>{hienThi.text}</div>
        </div>
      ) : null}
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
          'flex w-full resize-none rounded-[var(--radius-field)] border-0 bg-[var(--bg-input)] px-4 py-[var(--field-pad-y)] text-[length:var(--text-field)] leading-relaxed text-[var(--text-primary)] shadow-[var(--shadow-input-rest)] placeholder:text-[var(--text-primary)] placeholder:opacity-65 transition-[box-shadow] duration-[var(--duration-focus)] ease-[var(--ease-out)] motion-reduce:transition-none focus-visible:bg-[var(--bg-input)] focus-visible:outline-none focus-visible:shadow-[var(--shadow-input-focus)] disabled:cursor-not-allowed disabled:border-[1.5px] disabled:border-dashed disabled:border-[var(--border-control-disabled)] disabled:bg-[var(--bg-control-disabled)] disabled:shadow-none disabled:hover:bg-[var(--bg-control-disabled)] disabled:opacity-70 read-only:cursor-default read-only:border-[1.5px] read-only:border-dashed read-only:border-[var(--border-control-disabled)] read-only:bg-[var(--bg-control-disabled)] read-only:shadow-none read-only:hover:bg-[var(--bg-control-disabled)] read-only:opacity-80 aria-[invalid=true]:shadow-[var(--shadow-input-error)] aria-[invalid=true]:focus-visible:shadow-[var(--shadow-input-error-focus)]',
          className,
        )}
        {...props}
      />
    );
  },
);
Textarea.displayName = 'Textarea';

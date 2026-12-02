import * as React from 'react';
import { cn } from '@/lib/utils';

export type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type = 'text', ...props }, ref) => {
    return (
      <input
        ref={ref}
        type={type}
        className={cn(
          'flex min-h-[44px] md:min-h-[38px] w-full rounded-[var(--radius-6)] bg-[var(--bg-surface)] px-3.5 py-2 text-sm text-[var(--text-primary)] shadow-[var(--shadow-subtle)] placeholder:text-[var(--text-muted)] transition-[box-shadow,background-color] duration-200 ease-[var(--ease-apple)] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-[color-mix(in_srgb,var(--primary)_22%,transparent)] disabled:cursor-not-allowed disabled:opacity-50 aria-[invalid=true]:ring-2 aria-[invalid=true]:ring-[var(--error)]',
          className,
        )}
        {...props}
      />
    );
  },
);
Input.displayName = 'Input';

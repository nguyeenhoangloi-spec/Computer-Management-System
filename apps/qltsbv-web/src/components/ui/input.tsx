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
          'flex min-h-[44px] md:min-h-[38px] w-full rounded-[var(--radius-6)] bg-[var(--bg-control)] px-3.5 py-2 text-sm text-[var(--text-primary)] shadow-[var(--shadow-control)] placeholder:text-[var(--text-muted)] transition-[box-shadow,background-color] duration-200 ease-[var(--ease-apple)] hover:bg-[var(--bg-control-hover)] focus-visible:bg-[var(--bg-control-focus)] focus-visible:outline-2 focus-visible:outline-transparent focus-visible:shadow-[inset_0_0_0_2px_var(--ring-focus)] disabled:cursor-not-allowed disabled:opacity-50 aria-[invalid=true]:shadow-[inset_0_0_0_2px_var(--error)]',
          className,
        )}
        {...props}
      />
    );
  },
);
Input.displayName = 'Input';

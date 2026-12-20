'use client';

import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import * as React from 'react';
import { Loader2 } from '@/components/icons/qltsbv-icons';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'mac-btn-glass-press relative inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-medium focus-visible:outline-2 focus-visible:outline-[var(--primary)] focus-visible:outline-offset-2 disabled:pointer-events-none disabled:opacity-50 cursor-pointer select-none',
  {
    variants: {
      variant: {
        primary:
          'bg-[var(--primary-solid)] text-[var(--text-on-primary)] shadow-[var(--shadow-subtle)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--primary-solid-hover)]',
        secondary:
          'bg-[var(--primary-soft)] text-[var(--primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[color-mix(in_srgb,var(--primary)_18%,transparent)]',
        outline:
          'bg-transparent text-[var(--primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--primary-soft)] active:bg-[color-mix(in_srgb,var(--primary)_18%,transparent)] disabled:text-[var(--text-primary)]',
        control:
          'bg-[var(--bg-control)] text-[var(--text-primary)] shadow-[var(--shadow-control)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-control-hover)]',
        ghost:
          'text-[var(--text-primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)]',
        'destructive-ghost':
          'text-[var(--error)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--error-soft)] active:bg-[color-mix(in_srgb,var(--error)_18%,transparent)] focus-visible:outline-[var(--error)]',
        destructive:
          'bg-[var(--error-solid)] text-[var(--text-on-primary)] shadow-[var(--shadow-subtle)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--error-solid-hover)]',
      },
      size: {
        default: 'min-h-[var(--control-h-touch)] md:min-h-[var(--control-h-toolbar)] px-4 py-2',
        sm: 'min-h-[var(--control-h-touch)] md:min-h-[var(--control-h-toolbar)] px-4 text-[13.5px]',
        lg: 'min-h-[var(--control-h-field)] px-5 text-[15px]',
        icon: 'min-h-[var(--control-h-touch)] min-w-[var(--control-h-touch)] md:min-h-[var(--control-h-toolbar)] md:min-w-[var(--control-h-toolbar)] p-2',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'default',
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  dangTai?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant,
      size,
      asChild = false,
      dangTai = false,
      disabled,
      children,
      ...props
    },
    ref,
  ) => {
    const Comp = asChild ? Slot : 'button';
    const isSolidTone = !variant || variant === 'primary' || variant === 'destructive';
    return (
      <Comp
        ref={ref}
        data-ripple-tone={isSolidTone ? 'solid' : undefined}
        className={cn(buttonVariants({ variant, size, className }))}
        disabled={disabled || dangTai}
        aria-busy={dangTai || undefined}
        {...props}
      >
        {asChild ? (
          children
        ) : (
          <>
            <span
              className={cn(
                'inline-flex items-center justify-center gap-2',
                dangTai && 'invisible',
              )}
            >
              {children}
            </span>
            {dangTai ? (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 inline-flex items-center justify-center"
              >
                <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" />
              </span>
            ) : null}
          </>
        )}
      </Comp>
    );
  },
);
Button.displayName = 'Button';

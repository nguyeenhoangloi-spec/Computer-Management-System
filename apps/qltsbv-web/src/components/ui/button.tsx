'use client';

import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import * as React from 'react';
import { Loader2 } from '@/components/icons/qltsbv-icons';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'mac-btn-glass-press relative inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[var(--radius-pill)] text-[length:var(--text-body)] font-medium focus-visible:outline-2 focus-visible:outline-[var(--primary)] focus-visible:outline-offset-2 disabled:pointer-events-none disabled:opacity-50 cursor-pointer select-none',
  {
    variants: {
      variant: {
        primary:
          'bg-[var(--primary-solid)] font-semibold text-[var(--text-on-primary)] shadow-[var(--shadow-subtle)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--primary-solid-hover)]',
        secondary:
          'bg-[var(--primary-soft)] text-[var(--primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--primary-soft-hover)]',
        outline:
          'bg-transparent text-[var(--primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--primary-soft)] active:bg-[var(--primary-soft-hover)] disabled:text-[var(--text-primary)]',
        control:
          'bg-[var(--bg-control)] text-[var(--text-primary)] shadow-[var(--shadow-control)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-control-hover)] active:bg-[var(--bg-control-hover)]',
        ghost:
          'text-[var(--text-primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)]',
        'destructive-ghost':
          'text-[var(--error)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--error-soft)] active:bg-[var(--error-soft-hover)] focus-visible:outline-[var(--error)]',
        destructive:
          'bg-[var(--error-solid)] font-semibold text-[var(--text-on-primary)] shadow-[var(--shadow-subtle)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--error-solid-hover)]',
      },
      size: {
        default: 'min-h-[var(--control-h-button)] px-5 py-2 text-[length:var(--text-field)]',
        sm: 'min-h-[var(--control-h-touch)] md:min-h-[var(--control-h-toolbar)] px-4 text-[length:var(--text-control)]',
        lg: 'min-h-[var(--control-h-button-lg)] px-6 text-[length:var(--text-button-lg)]',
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
    const rippleTone = isSolidTone
      ? 'solid'
      : variant === 'destructive-ghost'
        ? 'error'
        : undefined;
    return (
      <Comp
        ref={ref}
        data-ripple-tone={rippleTone}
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
                'relative z-[1] inline-flex items-center justify-center gap-2',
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
                <Loader2
                  className={cn(
                    'animate-spin motion-reduce:animate-none',
                    size === 'lg'
                      ? 'h-[var(--icon-lg)] w-[var(--icon-lg)]'
                      : 'h-[var(--icon-md)] w-[var(--icon-md)]',
                  )}
                />
              </span>
            ) : null}
          </>
        )}
      </Comp>
    );
  },
);
Button.displayName = 'Button';

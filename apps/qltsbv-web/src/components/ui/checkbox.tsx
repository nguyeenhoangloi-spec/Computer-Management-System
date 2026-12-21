'use client';

import * as CheckboxPrimitive from '@radix-ui/react-checkbox';
import * as React from 'react';
import { Check } from '@/components/icons/qltsbv-icons';
import { cn } from '@/lib/utils';

export const Checkbox = React.forwardRef<
  React.ElementRef<typeof CheckboxPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof CheckboxPrimitive.Root>
>(({ className, ...props }, ref) => (
  <span className="relative inline-flex shrink-0 items-center justify-center [contain:layout]">
    <CheckboxPrimitive.Root
      ref={ref}
      className={cn(
        "peer relative h-[var(--checkbox-size)] w-[var(--checkbox-size)] shrink-0 rounded-[var(--radius-checkbox)] bg-[var(--bg-input)] shadow-[var(--shadow-checkbox)] transition-[background-color,box-shadow,transform] duration-[var(--duration-fast)] ease-[var(--ease-out)] data-[state=unchecked]:[@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)] data-[state=unchecked]:[@media(hover:hover)_and_(pointer:fine)]:hover:shadow-[var(--shadow-checkbox-hover)] active:scale-95 after:absolute after:-inset-3.5 after:content-[''] [@media(hover:hover)_and_(pointer:fine)]:after:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-[var(--primary-solid)] data-[state=checked]:text-[var(--text-on-primary)] data-[state=checked]:shadow-none data-[state=checked]:[@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--primary-solid-hover)] data-[state=checked]:[@media(hover:hover)_and_(pointer:fine)]:hover:shadow-none cursor-pointer",
        className,
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator className="flex items-center justify-center text-current">
        <Check className="h-[var(--icon-xs)] w-[var(--icon-xs)]" strokeWidth={2.4} />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  </span>
));
Checkbox.displayName = 'Checkbox';

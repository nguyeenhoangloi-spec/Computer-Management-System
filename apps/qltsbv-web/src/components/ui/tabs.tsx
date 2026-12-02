'use client';

import * as TabsPrimitive from '@radix-ui/react-tabs';
import * as React from 'react';
import { cn } from '@/lib/utils';

export const Tabs = TabsPrimitive.Root;

export const TabsList = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.List>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.List>
>(({ className, children, ...props }, ref) => {
  const innerRef = React.useRef<HTMLDivElement | null>(null);
  const thumbRef = React.useRef<HTMLSpanElement | null>(null);

  const setRefs = React.useCallback(
    (node: HTMLDivElement | null) => {
      innerRef.current = node;
      if (typeof ref === 'function') {
        ref(node);
      } else if (ref) {
        ref.current = node;
      }
    },
    [ref],
  );

  React.useLayoutEffect(() => {
    const container = innerRef.current;
    const thumb = thumbRef.current;
    if (!container || !thumb) return;

    let lanDau = true;
    const capNhatViTri = (cuonVaoTam: boolean) => {
      const active = container.querySelector<HTMLElement>('[role="tab"][data-state="active"]');
      if (!active) return;
      thumb.style.width = `${active.offsetWidth}px`;
      thumb.style.height = `${active.offsetHeight}px`;
      thumb.style.transform = `translate3d(${active.offsetLeft}px, ${active.offsetTop}px, 0)`;
      thumb.style.opacity = '1';
      container.dataset.sliding = 'true';
      if (cuonVaoTam && !lanDau && typeof active.scrollIntoView === 'function') {
        active.scrollIntoView({ behavior: 'smooth', inline: 'nearest', block: 'nearest' });
      }
      lanDau = false;
    };

    capNhatViTri(false);

    const mo = new MutationObserver(() => capNhatViTri(true));
    mo.observe(container, {
      subtree: true,
      attributes: true,
      attributeFilter: ['data-state'],
      childList: true,
      characterData: true,
    });

    const ro =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => capNhatViTri(false)) : null;
    ro?.observe(container);

    return () => {
      mo.disconnect();
      ro?.disconnect();
    };
  }, []);

  return (
    <TabsPrimitive.List
      ref={setRefs}
      className={cn(
        'no-scrollbar relative inline-flex max-w-full flex-nowrap items-center gap-0.5 sm:gap-1 overflow-x-auto overscroll-x-contain rounded-full bg-[var(--bg-subtle)] p-1 select-none',
        className,
      )}
      {...props}
    >
      <span
        ref={thumbRef}
        aria-hidden="true"
        style={{ opacity: 0 }}
        className="pointer-events-none absolute left-0 top-0 rounded-full bg-[var(--bg-surface)] shadow-[var(--shadow-subtle)] transition-[transform,width,height,opacity] duration-[340ms] ease-[var(--ease-apple-silk)]"
      />
      {children}
    </TabsPrimitive.List>
  );
});
TabsList.displayName = 'TabsList';

export const TabsTrigger = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.Trigger
    ref={ref}
    className={cn(
      'mac-btn-glass-press relative z-10 inline-flex min-h-[34px] shrink-0 items-center justify-center whitespace-nowrap rounded-full px-2.5 sm:px-3.5 py-1.5 text-[11.5px] sm:text-xs font-medium text-[var(--text-primary)] transition-colors duration-200 ease-[var(--ease-apple)] hover:bg-black/[0.03] dark:hover:bg-white/[0.04] data-[state=active]:bg-[var(--bg-surface)] data-[state=active]:font-semibold data-[state=active]:shadow-[var(--shadow-subtle)] [[data-sliding="true"]_&]:data-[state=active]:bg-transparent [[data-sliding="true"]_&]:data-[state=active]:shadow-none cursor-pointer',
      className,
    )}
    {...props}
  />
));
TabsTrigger.displayName = 'TabsTrigger';

export const TabsContent = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Content>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.Content ref={ref} className={cn('mt-4 focus:outline-none', className)} {...props} />
));
TabsContent.displayName = 'TabsContent';

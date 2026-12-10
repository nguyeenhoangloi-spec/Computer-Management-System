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
      const tucThoi = lanDau || container.dataset.sliding !== 'true';
      if (tucThoi) {
        thumb.style.transition = 'none';
      }
      const totalW = Math.max(container.scrollWidth, container.clientWidth);
      const totalH = container.clientHeight;
      thumb.style.width = `${totalW}px`;
      thumb.style.height = `${totalH}px`;
      const top = active.offsetTop;
      const left = active.offsetLeft;
      const right = Math.max(0, totalW - (left + active.offsetWidth));
      const bottom = Math.max(0, totalH - (top + active.offsetHeight));
      thumb.style.clipPath = `inset(${top}px ${right}px ${bottom}px ${left}px round 9999px)`;
      thumb.style.opacity = '1';
      if (tucThoi) {
        void thumb.offsetHeight;
        thumb.style.transition = '';
      }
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
        'no-scrollbar relative inline-flex max-w-full flex-nowrap items-center gap-0.5 sm:gap-1 overflow-x-auto overscroll-x-contain rounded-full bg-[var(--bg-track)] p-1 select-none',
        className,
      )}
      {...props}
    >
      <span
        ref={thumbRef}
        aria-hidden="true"
        style={{ opacity: 0 }}
        className="pointer-events-none absolute left-0 top-0 bg-[var(--bg-track-thumb)] shadow-[var(--shadow-track-thumb)] transition-[clip-path,opacity] duration-[240ms] ease-[var(--ease-drawer)] motion-reduce:transition-none"
      />
      {children}
    </TabsPrimitive.List>
  );
});
TabsList.displayName = 'TabsList';

export const TabsTrigger = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger>
>(({ className, children, ...props }, ref) => (
  <TabsPrimitive.Trigger
    ref={ref}
    className={cn(
      'mac-btn-glass-press relative z-10 inline-flex min-h-[34px] shrink-0 items-center justify-center whitespace-nowrap rounded-full px-2.5 sm:px-3.5 py-1.5 text-xs font-medium text-[var(--text-secondary)] transition-colors duration-200 ease-[var(--ease-apple)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-track-hover)] [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--text-primary)] data-[state=active]:bg-[var(--bg-track-thumb)] data-[state=active]:text-[var(--text-primary)] data-[state=active]:shadow-[var(--shadow-track-thumb)] [[data-sliding="true"]_&]:data-[state=active]:bg-transparent [[data-sliding="true"]_&]:data-[state=active]:shadow-none cursor-pointer',
      className,
    )}
    {...props}
  >
    {typeof children === 'string' ? (
      <span
        data-label={children}
        className="inline-flex flex-col items-center after:pointer-events-none after:invisible after:h-0 after:select-none after:overflow-hidden after:font-semibold after:content-[attr(data-label)] in-data-[state=active]:font-semibold"
      >
        {children}
      </span>
    ) : (
      children
    )}
  </TabsPrimitive.Trigger>
));
TabsTrigger.displayName = 'TabsTrigger';

export const TabsContent = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Content>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.Content
    ref={ref}
    className={cn('mac-tab-content mt-4 focus:outline-none', className)}
    {...props}
  />
));
TabsContent.displayName = 'TabsContent';

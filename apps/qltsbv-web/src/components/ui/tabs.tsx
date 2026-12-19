'use client';

import * as TabsPrimitive from '@radix-ui/react-tabs';
import * as React from 'react';
import { cn } from '@/lib/utils';
import { useHuongChuyenTab, type HuongChuyenTab } from './segmented-control';

const TabsDirectionContext = React.createContext<HuongChuyenTab>('initial');
const TabsOrderSetterContext = React.createContext<((thuTuMoi: string[]) => void) | null>(null);
const TabsInputModeContext = React.createContext<{
  markKeyboard: () => void;
  markPointer: () => void;
} | null>(null);

export function Tabs({
  value,
  defaultValue,
  onValueChange,
  className,
  children,
  ...props
}: React.ComponentPropsWithoutRef<typeof TabsPrimitive.Root>) {
  const [uncontrolledVal, setUncontrolledVal] = React.useState(defaultValue ?? '');
  const [thuTuTab, setThuTuTab] = React.useState<string[]>([]);
  const [skipAnim, setSkipAnim] = React.useState(false);
  const lastInputKeyboardRef = React.useRef(false);
  const currentValue = value !== undefined ? value : uncontrolledVal;
  const huong = useHuongChuyenTab(currentValue, thuTuTab);

  const capNhatThuTuTab = React.useCallback((thuTuMoi: string[]) => {
    setThuTuTab((prev) =>
      prev.length === thuTuMoi.length && prev.every((v, idx) => v === thuTuMoi[idx])
        ? prev
        : thuTuMoi,
    );
  }, []);

  const inputModeApi = React.useMemo(
    () => ({
      markKeyboard: () => {
        lastInputKeyboardRef.current = true;
      },
      markPointer: () => {
        lastInputKeyboardRef.current = false;
      },
    }),
    [],
  );

  return (
    <TabsInputModeContext.Provider value={inputModeApi}>
      <TabsOrderSetterContext.Provider value={capNhatThuTuTab}>
        <TabsDirectionContext.Provider value={skipAnim ? 'initial' : huong}>
          <TabsPrimitive.Root
            value={value}
            defaultValue={defaultValue}
            onValueChange={(next) => {
              setSkipAnim(lastInputKeyboardRef.current);
              if (value === undefined) setUncontrolledVal(next);
              onValueChange?.(next);
            }}
            className={cn('-mx-1.5 overflow-x-clip px-1.5', className)}
            {...props}
          >
            {children}
          </TabsPrimitive.Root>
        </TabsDirectionContext.Provider>
      </TabsOrderSetterContext.Provider>
    </TabsInputModeContext.Provider>
  );
}

export const TabsList = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.List>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.List>
>(({ className, children, ...props }, ref) => {
  const capNhatThuTuTab = React.useContext(TabsOrderSetterContext);
  const inputMode = React.useContext(TabsInputModeContext);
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

    const dongBoThuTu = () => {
      if (!capNhatThuTuTab) return;
      const danhSach = Array.from(container.querySelectorAll<HTMLElement>('[role="tab"]'))
        .map((el) => el.dataset.tabValue ?? '')
        .filter(Boolean);
      if (danhSach.length > 0) capNhatThuTuTab(danhSach);
    };

    let lanDau = true;
    let lastW = 0;
    let lastH = 0;
    const capNhatViTri = (cuonVaoTam: boolean, tucThoiBatBuoc = false) => {
      if (container.clientWidth === 0 || container.clientHeight === 0) return;
      const active = container.querySelector<HTMLElement>('[role="tab"][data-state="active"]');
      if (!active) return;
      const tucThoi = tucThoiBatBuoc || lanDau || container.dataset.sliding !== 'true';
      if (tucThoi) {
        thumb.style.transition = 'none';
      }
      const totalW = Math.max(container.scrollWidth, container.clientWidth);
      const totalH = container.clientHeight;
      lastW = totalW;
      lastH = totalH;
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
      // Chỉ cuộn ngang bên trong TabsList, không gọi scrollIntoView gây giật cuộn dọc toàn trang
      if (cuonVaoTam && !lanDau && container.scrollWidth > container.clientWidth) {
        const btnLeft = active.offsetLeft;
        const btnRight = btnLeft + active.offsetWidth;
        const viewLeft = container.scrollLeft;
        const viewRight = viewLeft + container.clientWidth;
        const reduceMotion =
          document.documentElement.dataset.uiLevel === '0' ||
          window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const scrollBehavior: ScrollBehavior = reduceMotion ? 'auto' : 'smooth';
        if (btnLeft < viewLeft) {
          container.scrollTo({ left: Math.max(0, btnLeft - 8), behavior: scrollBehavior });
        } else if (btnRight > viewRight) {
          container.scrollTo({ left: btnRight - container.clientWidth + 8, behavior: scrollBehavior });
        }
      }
      lanDau = false;
    };

    dongBoThuTu();
    capNhatViTri(false, true);

    const mo = new MutationObserver(() => {
      dongBoThuTu();
      capNhatViTri(true, false);
    });
    mo.observe(container, {
      subtree: true,
      attributes: true,
      attributeFilter: ['data-state'],
      childList: true,
      characterData: true,
    });

    const ro =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            if (container.clientWidth === 0 || container.clientHeight === 0) return;
            const totalW = Math.max(container.scrollWidth, container.clientWidth);
            const totalH = container.clientHeight;
            if (totalW === lastW && totalH === lastH) return;
            capNhatViTri(false, true);
          })
        : null;
    ro?.observe(container);

    return () => {
      mo.disconnect();
      ro?.disconnect();
    };
  }, [capNhatThuTuTab]);

  return (
    <TabsPrimitive.List
      ref={setRefs}
      onPointerDown={(e) => {
        inputMode?.markPointer();
        props.onPointerDown?.(e);
      }}
      onKeyDown={(e) => {
        if (
          e.key === 'ArrowLeft' ||
          e.key === 'ArrowRight' ||
          e.key === 'Home' ||
          e.key === 'End'
        ) {
          inputMode?.markKeyboard();
        }
        props.onKeyDown?.(e);
      }}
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
        className="mac-sliding-thumb pointer-events-none absolute left-0 top-0 bg-[var(--bg-track-thumb)] shadow-[var(--shadow-track-thumb)] transition-[clip-path,opacity] duration-[var(--duration-tab)] ease-[var(--ease-telegram-tab)] motion-reduce:transition-none"
      />
      {children}
    </TabsPrimitive.List>
  );
});
TabsList.displayName = 'TabsList';

export const TabsTrigger = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger>
>(({ className, children, value, ...props }, ref) => (
  <TabsPrimitive.Trigger
    ref={ref}
    value={value}
    data-tab-value={value}
    className={cn(
      'mac-btn-glass-press relative z-10 inline-flex min-h-[40px] md:h-[28px] md:min-h-[28px] shrink-0 items-center justify-center whitespace-nowrap rounded-full px-3 sm:px-3.5 py-1.5 md:py-1 text-[13px] font-medium text-[var(--text-primary)] transition-colors duration-[var(--duration-normal)] ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-track-hover)] data-[state=active]:bg-[var(--bg-track-thumb)] data-[state=active]:shadow-[var(--shadow-track-thumb)] [[data-sliding="true"]_&]:data-[state=active]:bg-transparent [[data-sliding="true"]_&]:data-[state=active]:shadow-none focus-visible:!outline-none focus-visible:!shadow-[var(--shadow-focus-inset)] cursor-pointer',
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
>(({ className, ...props }, ref) => {
  const huong = React.useContext(TabsDirectionContext);
  return (
    <TabsPrimitive.Content
      ref={ref}
      data-direction={huong !== 'initial' ? huong : undefined}
      className={cn('mac-tab-content mt-4 focus:outline-none', className)}
      {...props}
    />
  );
});
TabsContent.displayName = 'TabsContent';

'use client';

import * as TabsPrimitive from '@radix-ui/react-tabs';
import * as React from 'react';
import { cn } from '@/lib/utils';
import {
  chayHieuUngThoatTab,
  chayHieuUngVaoTab,
  huyHieuUngTab,
  layCheDoChuyenDongTab,
  type HuongChuyenTab,
} from './tab-transition-stage';

interface ExitingTabEntry {
  value: string;
  dir: HuongChuyenTab;
  seq: number;
}

interface TabsTransitionState {
  active: string;
  exitingValues: ReadonlySet<string>;
  registerPanel: (value: string, el: HTMLDivElement | null) => void;
}

const EMPTY_EXITING_SET: ReadonlySet<string> = new Set();
const MAX_CONCURRENT_EXITING_TABS = 2;

const TabsTransitionContext = React.createContext<TabsTransitionState>({
  active: '',
  exitingValues: EMPTY_EXITING_SET,
  registerPanel: () => {},
});
const TabsOrderSetterContext = React.createContext<((thuTuMoi: string[]) => void) | null>(null);

function dangGiamChuyenDong(): boolean {
  return layCheDoChuyenDongTab() !== 'full';
}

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
  const currentValue = value !== undefined ? value : uncontrolledVal;

  const [transition, setTransition] = React.useState<{
    active: string;
    exiting: ExitingTabEntry[];
    dir: HuongChuyenTab;
    seq: number;
  }>({
    active: currentValue,
    exiting: [],
    dir: 'initial',
    seq: 0,
  });

  if (transition.active !== currentValue) {
    const prevVal = transition.active;
    const prevIdx = thuTuTab.indexOf(prevVal);
    const nextIdx = thuTuTab.indexOf(currentValue);
    const dir: HuongChuyenTab =
      prevIdx !== -1 && nextIdx !== -1 && nextIdx !== prevIdx
        ? nextIdx > prevIdx
          ? 'forward'
          : 'back'
        : 'initial';
    const cheDo = layCheDoChuyenDongTab();
    const shouldAnimate = dir !== 'initial' && Boolean(prevVal) && cheDo !== 'none';
    const nextSeq = transition.seq + 1;
    const nextExiting = shouldAnimate
      ? [
          ...transition.exiting.filter((e) => e.value !== currentValue && e.value !== prevVal),
          { value: prevVal, dir, seq: nextSeq },
        ].slice(-MAX_CONCURRENT_EXITING_TABS)
      : [];

    setTransition({
      active: currentValue,
      exiting: nextExiting,
      dir: shouldAnimate ? dir : 'initial',
      seq: nextSeq,
    });
  }

  const panelRefs = React.useRef<Map<string, HTMLDivElement>>(new Map());
  const lastRectRef = React.useRef<{ top: number; left: number; width: number } | null>(null);
  const lastSeqAnimatedRef = React.useRef<number>(0);

  const registerPanel = React.useCallback((tabVal: string, el: HTMLDivElement | null) => {
    if (el) {
      panelRefs.current.set(tabVal, el);
    } else {
      panelRefs.current.delete(tabVal);
    }
  }, []);

  const clearExiting = React.useCallback((tabVal: string, seq: number) => {
    setTransition((prev) => {
      if (!prev.exiting.some((e) => e.value === tabVal && e.seq === seq)) return prev;
      return {
        ...prev,
        exiting: prev.exiting.filter((e) => !(e.value === tabVal && e.seq === seq)),
      };
    });
  }, []);

  React.useLayoutEffect(() => {
    const activeEl = panelRefs.current.get(transition.active) ?? null;

    // Thu hồi kiểu vị trí tuyệt đối nếu panel vừa chuyển ngược từ exiting → active (ngắt A → B → A)
    if (activeEl) {
      activeEl.style.top = '';
      activeEl.style.left = '';
      activeEl.style.width = '';
      if (activeEl.offsetWidth > 0) {
        lastRectRef.current = {
          top: activeEl.offsetTop,
          left: activeEl.offsetLeft,
          width: activeEl.offsetWidth,
        };
      }
    }

    const pinRect = lastRectRef.current;
    for (const entry of transition.exiting) {
      const exitEl = panelRefs.current.get(entry.value) ?? null;
      if (exitEl && pinRect) {
        exitEl.style.top = `${pinRect.top}px`;
        exitEl.style.left = `${pinRect.left}px`;
        exitEl.style.width = `${pinRect.width}px`;
      }
    }

    // Dọn animation tồn dư trên panel không còn active/exiting (ví dụ forceMount)
    const activeOrExiting = new Set<string>([
      transition.active,
      ...transition.exiting.map((e) => e.value),
    ]);
    for (const [k, el] of panelRefs.current.entries()) {
      if (!activeOrExiting.has(k)) {
        huyHieuUngTab(el);
        el.style.top = '';
        el.style.left = '';
        el.style.width = '';
      }
    }

    if (transition.seq === 0 || transition.seq === lastSeqAnimatedRef.current) return;
    lastSeqAnimatedRef.current = transition.seq;

    if (transition.dir !== 'initial') {
      chayHieuUngVaoTab(activeEl, transition.dir);
    } else {
      huyHieuUngTab(activeEl);
    }

    for (const entry of transition.exiting) {
      if (entry.seq === transition.seq) {
        const exitEl = panelRefs.current.get(entry.value) ?? null;
        chayHieuUngThoatTab(exitEl, entry.dir, () => clearExiting(entry.value, entry.seq));
      }
    }
  }, [transition.active, transition.dir, transition.exiting, transition.seq, clearExiting]);

  React.useEffect(() => {
    const refsMap = panelRefs.current;
    return () => {
      for (const el of refsMap.values()) {
        huyHieuUngTab(el);
      }
    };
  }, []);

  const capNhatThuTuTab = React.useCallback((thuTuMoi: string[]) => {
    setThuTuTab((prev) =>
      prev.length === thuTuMoi.length && prev.every((v, idx) => v === thuTuMoi[idx])
        ? prev
        : thuTuMoi,
    );
  }, []);

  const exitingValues = React.useMemo<ReadonlySet<string>>(
    () => (transition.exiting.length === 0 ? EMPTY_EXITING_SET : new Set(transition.exiting.map((e) => e.value))),
    [transition.exiting],
  );

  const transitionApi = React.useMemo<TabsTransitionState>(
    () => ({
      active: transition.active,
      exitingValues,
      registerPanel,
    }),
    [transition.active, exitingValues, registerPanel],
  );

  return (
    <TabsOrderSetterContext.Provider value={capNhatThuTuTab}>
      <TabsTransitionContext.Provider value={transitionApi}>
        <TabsPrimitive.Root
          value={value}
          defaultValue={defaultValue}
          onValueChange={(next) => {
            if (value === undefined) setUncontrolledVal(next);
            onValueChange?.(next);
          }}
          className={cn('relative -mx-1.5 overflow-x-clip px-1.5', className)}
          {...props}
        >
          {children}
        </TabsPrimitive.Root>
      </TabsTransitionContext.Provider>
    </TabsOrderSetterContext.Provider>
  );
}

export const TabsList = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.List>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.List>
>(({ className, children, ...props }, ref) => {
  const capNhatThuTuTab = React.useContext(TabsOrderSetterContext);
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
      // Tự căn giữa tab đang chọn bên trong TabsList khi tràn ngang (không ảnh hưởng cuộn dọc trang)
      if (cuonVaoTam && !lanDau && container.scrollWidth > container.clientWidth) {
        const reduceMotion = dangGiamChuyenDong();
        const scrollBehavior: ScrollBehavior = reduceMotion ? 'auto' : 'smooth';
        const maxLeft = Math.max(0, container.scrollWidth - container.clientWidth);
        const centeredLeft = active.offsetLeft + active.offsetWidth / 2 - container.clientWidth / 2;
        const targetLeft = Math.max(0, Math.min(maxLeft, centeredLeft));
        if (Math.abs(container.scrollLeft - targetLeft) > 2) {
          container.scrollTo({ left: targetLeft, behavior: scrollBehavior });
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
        if (innerRef.current) {
          innerRef.current.dataset.inputModality = 'pointer';
        }
        props.onPointerDown?.(e);
      }}
      onKeyDown={(e) => {
        if (
          e.key === 'ArrowLeft' ||
          e.key === 'ArrowRight' ||
          e.key === 'Home' ||
          e.key === 'End' ||
          e.key === 'Tab' ||
          e.key === 'Enter' ||
          e.key === ' '
        ) {
          if (innerRef.current) {
            delete innerRef.current.dataset.inputModality;
          }
        }
        props.onKeyDown?.(e);
      }}
      onBlur={(e) => {
        if (
          innerRef.current &&
          (!e.relatedTarget || !innerRef.current.contains(e.relatedTarget as Node))
        ) {
          delete innerRef.current.dataset.inputModality;
        }
        props.onBlur?.(e);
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
        className="mac-sliding-thumb pointer-events-none absolute left-0 top-0 bg-[var(--bg-track-thumb)] shadow-[var(--shadow-track-thumb)] transition-[clip-path,opacity] duration-[var(--duration-tab)] ease-[var(--ease-tab)] motion-reduce:transition-none"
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
      'mac-btn-glass-press relative z-10 inline-flex min-h-[40px] md:h-[calc(var(--control-h-toolbar)-8px)] md:min-h-[calc(var(--control-h-toolbar)-8px)] shrink-0 items-center justify-center whitespace-nowrap rounded-full px-3.5 sm:px-4 py-1.5 md:py-1 text-[13.5px] font-medium text-[var(--text-primary)] transition-colors duration-[var(--duration-normal)] ease-[var(--ease-out)] data-[state=inactive]:[@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-track-hover)] data-[state=active]:bg-[var(--bg-track-thumb)] data-[state=active]:text-[var(--bg-track-thumb-text)] data-[state=active]:shadow-[var(--shadow-track-thumb)] [[data-sliding="true"]_&]:data-[state=active]:bg-transparent [[data-sliding="true"]_&]:data-[state=active]:shadow-none focus-visible:!outline-none focus-visible:!shadow-[var(--shadow-focus-inset)] data-[state=active]:focus-visible:!shadow-[var(--shadow-focus-track-active)] [[data-input-modality="pointer"]_&]:focus-visible:!shadow-none cursor-pointer',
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
>(({ className, value, forceMount, style, ...props }, ref) => {
  const { active, exitingValues, registerPanel } = React.useContext(TabsTransitionContext);
  const isCurrent = value === active;
  const isExiting = !isCurrent && exitingValues.has(value);

  const setRefs = React.useCallback(
    (node: HTMLDivElement | null) => {
      registerPanel(value, node);
      if (typeof ref === 'function') {
        ref(node);
      } else if (ref) {
        ref.current = node;
      }
    },
    [ref, registerPanel, value],
  );

  return (
    <TabsPrimitive.Content
      ref={setRefs}
      value={value}
      forceMount={forceMount || isExiting ? true : undefined}
      aria-hidden={isExiting ? true : undefined}
      inert={isExiting ? true : undefined}
      tabIndex={isExiting ? -1 : props.tabIndex}
      data-exiting={isExiting ? 'true' : undefined}
      data-tab-exiting={isExiting ? 'true' : undefined}
      style={style}
      className={cn(
        'mac-tab-content mt-4 focus:outline-none',
        isCurrent && 'relative z-[1]',
        isExiting && 'pointer-events-none absolute z-0 !mt-0 select-none',
        className,
      )}
      {...props}
    />
  );
});
TabsContent.displayName = 'TabsContent';

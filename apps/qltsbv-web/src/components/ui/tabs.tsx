'use client';

import * as TabsPrimitive from '@radix-ui/react-tabs';
import * as React from 'react';
import { cn } from '@/lib/utils';
import {
  chayHieuUngThoatTab,
  chayHieuUngVaoTab,
  cuonMuotDongBoTab,
  docInsetThumbSong,
  huyCuonMuotDongBoTab,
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
  selectTab: (next: string) => void;
}

const EMPTY_EXITING_SET: ReadonlySet<string> = new Set();
const MAX_CONCURRENT_EXITING_TABS = 2;

const TabsTransitionContext = React.createContext<TabsTransitionState>({
  active: '',
  exitingValues: EMPTY_EXITING_SET,
  registerPanel: () => {},
  selectTab: () => {},
});
const TabsOrderSetterContext = React.createContext<((thuTuMoi: string[]) => void) | null>(null);

function timKhungCuonDocGanNhat(el: HTMLElement | null): HTMLElement | null {
  let node = el?.parentElement ?? null;
  while (node && node !== document.body && node !== document.documentElement) {
    const oy = window.getComputedStyle(node).overflowY;
    if ((oy === 'auto' || oy === 'scroll') && node.clientHeight > 0) {
      return node;
    }
    node = node.parentElement;
  }
  return null;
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

    // 1. Dọn animation tồn dư trên panel không còn active/exiting trước khi đo tọa độ activeEl
    //    (lúc này panel đó đã được gắn class `hidden` ngay trên cùng nhịp render, không còn nằm trong luồng)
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

    // 2. Thu hồi kiểu vị trí tuyệt đối nếu panel vừa chuyển ngược từ exiting → active (ngắt A → B → A)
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

    if (transition.seq === 0 || transition.seq === lastSeqAnimatedRef.current) return;
    lastSeqAnimatedRef.current = transition.seq;

    if (transition.dir !== 'initial') {
      chayHieuUngVaoTab(activeEl, transition.dir);
    } else {
      huyHieuUngTab(activeEl);
    }

    // Cắt chiều cao lớp thoát dài (VD: tab Tổng quan → Ngoại vi/Bảo hành ngắn hơn) để thanh cuộn
    // không bao giờ giãn ra rồi giật tụt khi lớp thoát gỡ bỏ (đúng cho cả RightSheet lẫn CenterDialog).
    let maxExitClipH: number | null = null;
    if (activeEl && typeof window !== 'undefined') {
      const scrollHost = timKhungCuonDocGanNhat(activeEl);
      if (scrollHost) {
        // Thu gọn tạm lớp thoát trước paint để đo đúng chiều cao tự nhiên của khung cuộn với tab mới
        const exitingEls: HTMLDivElement[] = [];
        for (const entry of transition.exiting) {
          const exitEl = panelRefs.current.get(entry.value) ?? null;
          if (exitEl) {
            exitEl.style.maxHeight = '0px';
            exitEl.style.overflow = 'hidden';
            exitingEls.push(exitEl);
          }
        }
        const hostRect = scrollHost.getBoundingClientRect();
        const activeRect = activeEl.getBoundingClientRect();
        const activeRelTop = activeRect.top - hostRect.top + scrollHost.scrollTop;
        const naturalScrollH = scrollHost.scrollHeight;
        const roomInHost = Math.max(activeEl.offsetHeight, naturalScrollH - activeRelTop);
        const visibleInHost = Math.max(
          activeEl.offsetHeight,
          Math.min(window.innerHeight, hostRect.bottom) - Math.max(0, activeRect.top) - 4,
        );
        maxExitClipH = Math.round(Math.min(roomInHost, visibleInHost));
        for (const exitEl of exitingEls) {
          exitEl.style.maxHeight = '';
          exitEl.style.overflow = '';
        }
      } else {
        const activeTop = activeEl.getBoundingClientRect().top;
        const visibleBelow = Math.max(0, window.innerHeight - Math.max(0, activeTop) - 16);
        maxExitClipH = Math.round(Math.max(activeEl.offsetHeight, visibleBelow));
      }
    }

    for (const entry of transition.exiting) {
      if (entry.seq === transition.seq) {
        const exitEl = panelRefs.current.get(entry.value) ?? null;
        chayHieuUngThoatTab(
          exitEl,
          entry.dir,
          () => clearExiting(entry.value, entry.seq),
          maxExitClipH !== null ? { clipMaxHeightPx: maxExitClipH } : undefined,
        );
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

  const selectTab = React.useCallback(
    (next: string) => {
      if (value === undefined) setUncontrolledVal(next);
      if (next !== currentValue) {
        onValueChange?.(next);
      }
    },
    [currentValue, onValueChange, value],
  );

  const exitingValues = React.useMemo<ReadonlySet<string>>(
    () => (transition.exiting.length === 0 ? EMPTY_EXITING_SET : new Set(transition.exiting.map((e) => e.value))),
    [transition.exiting],
  );

  const transitionApi = React.useMemo<TabsTransitionState>(
    () => ({
      active: transition.active,
      exitingValues,
      registerPanel,
      selectTab,
    }),
    [transition.active, exitingValues, registerPanel, selectTab],
  );

  const resolvedRootValue =
    value !== undefined || defaultValue !== undefined ? currentValue : undefined;

  return (
    <TabsOrderSetterContext.Provider value={capNhatThuTuTab}>
      <TabsTransitionContext.Provider value={transitionApi}>
        <TabsPrimitive.Root
          value={resolvedRootValue}
          defaultValue={defaultValue}
          onValueChange={selectTab}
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
>(({ className, children, onKeyDownCapture, onWheel, onTouchStart, ...props }, ref) => {
  const capNhatThuTuTab = React.useContext(TabsOrderSetterContext);
  const { active: activeTabValue } = React.useContext(TabsTransitionContext);
  const innerRef = React.useRef<HTMLDivElement | null>(null);
  const thumbRef = React.useRef<HTMLSpanElement | null>(null);
  const lanDauRef = React.useRef(true);
  const lastSizeRef = React.useRef<{ w: number; h: number }>({ w: 0, h: 0 });
  const scrollLeftTruocPhimRef = React.useRef<number | null>(null);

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

  const dongBoThuTu = React.useCallback(() => {
    const container = innerRef.current;
    if (!container || !capNhatThuTuTab) return;
    const danhSach = Array.from(container.querySelectorAll<HTMLElement>('[role="tab"]'))
      .map((el) => el.dataset.tabValue ?? '')
      .filter(Boolean);
    if (danhSach.length > 0) capNhatThuTuTab(danhSach);
  }, [capNhatThuTuTab]);

  const capNhatViTri = React.useCallback((cuonVaoTam: boolean, tucThoiBatBuoc = false) => {
    const container = innerRef.current;
    const thumb = thumbRef.current;
    if (!container || !thumb) return;
    if (container.clientWidth === 0 || container.clientHeight === 0) return;
    const active = container.querySelector<HTMLElement>('[role="tab"][data-state="active"]');
    if (!active) return;

    // Nếu vừa chuyển tab bằng bàn phím, khôi phục scrollLeft trước khi vẽ để cuộn đồng pha 1 nhịp thay vì nhảy cục bộ rồi mới trượt
    if (scrollLeftTruocPhimRef.current !== null) {
      container.scrollLeft = scrollLeftTruocPhimRef.current;
      scrollLeftTruocPhimRef.current = null;
    }

    const totalW = Math.max(container.scrollWidth, container.clientWidth);
    const totalH = container.clientHeight;
    const top = active.offsetTop;
    const left = active.offsetLeft;
    const right = Math.max(0, totalW - (left + active.offsetWidth));
    const bottom = Math.max(0, totalH - (top + active.offsetHeight));
    const nextClip = `inset(${top}px ${right}px ${bottom}px ${left}px round 9999px)`;

    const canCuonNgang =
      cuonVaoTam && !lanDauRef.current && container.scrollWidth > container.clientWidth;
    let targetScrollLeft = container.scrollLeft;
    if (canCuonNgang) {
      const maxLeft = Math.max(0, container.scrollWidth - container.clientWidth);
      const centeredLeft = active.offsetLeft + active.offsetWidth / 2 - container.clientWidth / 2;
      targetScrollLeft = Math.max(0, Math.min(maxLeft, centeredLeft));
    }
    const seCuonNgang = canCuonNgang && Math.abs(container.scrollLeft - targetScrollLeft) > 1.5;

    const daKhop =
      !lanDauRef.current &&
      container.dataset.sliding === 'true' &&
      lastSizeRef.current.w === totalW &&
      lastSizeRef.current.h === totalH &&
      thumb.style.clipPath === nextClip &&
      !seCuonNgang;

    if (!daKhop) {
      const tucThoi = tucThoiBatBuoc || lanDauRef.current || container.dataset.sliding !== 'true';
      const cheDoFull = layCheDoChuyenDongTab() === 'full';
      const insetSong = !tucThoi && seCuonNgang && cheDoFull ? docInsetThumbSong(thumb) : null;

      lastSizeRef.current = { w: totalW, h: totalH };
      thumb.style.width = `${totalW}px`;
      thumb.style.height = `${totalH}px`;
      thumb.style.opacity = '1';
      container.dataset.sliding = 'true';

      if (insetSong && seCuonNgang) {
        // Khi thanh tab đồng thời cuộn ngang: khóa cả clipPath viên thuốc lẫn scrollLeft vào CÙNG 1 đồng hồ rAF
        // (--duration-tab, --ease-panel) để độ lệch pha = 0ms, 0 đảo chiều, 0 nhịp phụ ở mọi chiều rộng màn hình.
        thumb.style.transition = 'none';
        cuonMuotDongBoTab(container, 'left', targetScrollLeft, {
          onProgress: (p) => {
            const cTop = insetSong.top + (top - insetSong.top) * p;
            const cRight = insetSong.right + (right - insetSong.right) * p;
            const cBottom = insetSong.bottom + (bottom - insetSong.bottom) * p;
            const cLeft = insetSong.left + (left - insetSong.left) * p;
            thumb.style.clipPath = `inset(${cTop.toFixed(2)}px ${cRight.toFixed(2)}px ${cBottom.toFixed(2)}px ${cLeft.toFixed(2)}px round 9999px)`;
          },
          onDone: () => {
            thumb.style.clipPath = nextClip;
            void thumb.offsetHeight;
            thumb.style.transition = '';
          },
          onCancel: () => {
            void thumb.offsetHeight;
            thumb.style.transition = '';
            thumb.style.clipPath = nextClip;
          },
        });
      } else {
        huyCuonMuotDongBoTab(container, 'left', true);
        if (tucThoi) {
          thumb.style.transition = 'none';
        } else if (thumb.style.transition === 'none') {
          // Khôi phục CSS transition nếu vừa ngắt một nhịp cuộn ngang rAF để chuyển sang tab không cần cuộn
          void thumb.offsetHeight;
          thumb.style.transition = '';
        }
        thumb.style.clipPath = nextClip;
        if (tucThoi) {
          void thumb.offsetHeight;
          thumb.style.transition = '';
        }
        if (seCuonNgang) {
          cuonMuotDongBoTab(container, 'left', targetScrollLeft);
        }
      }
    }
    lanDauRef.current = false;
  }, []);

  // Cập nhật đồng bộ ngay trước paint khi tab đang chọn đổi (cùng nhịp useLayoutEffect với WAAPI nội dung)
  React.useLayoutEffect(() => {
    dongBoThuTu();
    capNhatViTri(!lanDauRef.current, lanDauRef.current);
  }, [activeTabValue, dongBoThuTu, capNhatViTri]);

  // Theo dõi thay đổi danh sách tab trực tiếp và kích thước khung chứa (không dùng subtree để tránh sóng bấm ripple hủy transition)
  React.useLayoutEffect(() => {
    const container = innerRef.current;
    if (!container) return;

    const mo = new MutationObserver(() => {
      dongBoThuTu();
      capNhatViTri(false, true);
    });
    mo.observe(container, {
      childList: true,
    });

    const ro =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            if (container.clientWidth === 0 || container.clientHeight === 0) return;
            const totalW = Math.max(container.scrollWidth, container.clientWidth);
            const totalH = container.clientHeight;
            if (totalW === lastSizeRef.current.w && totalH === lastSizeRef.current.h) return;
            capNhatViTri(false, true);
          })
        : null;
    ro?.observe(container);

    return () => {
      mo.disconnect();
      ro?.disconnect();
      huyCuonMuotDongBoTab(container, 'left');
    };
  }, [dongBoThuTu, capNhatViTri]);

  return (
    <TabsPrimitive.List
      ref={setRefs}
      onWheel={(e) => {
        huyCuonMuotDongBoTab(innerRef.current, 'left');
        onWheel?.(e);
      }}
      onTouchStart={(e) => {
        huyCuonMuotDongBoTab(innerRef.current, 'left');
        onTouchStart?.(e);
      }}
      onKeyDownCapture={(e) => {
        if (
          innerRef.current &&
          innerRef.current.scrollWidth > innerRef.current.clientWidth &&
          (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'Home' || e.key === 'End')
        ) {
          scrollLeftTruocPhimRef.current = innerRef.current.scrollLeft;
        }
        onKeyDownCapture?.(e);
      }}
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
        'no-scrollbar relative inline-flex max-w-full flex-nowrap items-center gap-0.5 sm:gap-1 overflow-x-auto overscroll-x-contain rounded-[var(--radius-pill)] bg-[var(--bg-track)] p-1 select-none',
        className,
      )}
      {...props}
    >
      <span
        ref={thumbRef}
        aria-hidden="true"
        style={{ opacity: 0 }}
        className="mac-sliding-thumb pointer-events-none absolute left-0 top-0 bg-[var(--bg-track-thumb)] shadow-[var(--shadow-track-thumb)] transition-[clip-path,opacity] duration-[var(--duration-tab)] ease-[var(--ease-panel)] motion-reduce:transition-none"
      />
      {children}
    </TabsPrimitive.List>
  );
});
TabsList.displayName = 'TabsList';

export const TabsTrigger = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger>
>(({ className, children, value, onMouseDown, disabled, ...props }, ref) => {
  const { selectTab } = React.useContext(TabsTransitionContext);

  return (
    <TabsPrimitive.Trigger
      ref={ref}
      value={value}
      disabled={disabled}
      data-tab-value={value}
      onMouseDown={(e) => {
        onMouseDown?.(e);
        if (!e.defaultPrevented && !disabled && e.button === 0 && !e.ctrlKey) {
          // Chặn native focus() (không có preventScroll) của Radix/trình duyệt nhảy scrollLeft cục bộ trên tab ở mép
          e.preventDefault();
          e.currentTarget.focus({ preventScroll: true });
          selectTab(value);
        }
      }}
      className={cn(
        'mac-btn-glass-press relative z-[var(--z-sticky)] inline-flex min-h-[var(--control-h-toolbar)] md:h-[var(--control-h-action-sm)] md:min-h-[var(--control-h-action-sm)] shrink-0 items-center justify-center whitespace-nowrap rounded-[var(--radius-pill)] px-3 sm:px-3.5 py-1.5 md:py-1 text-[length:var(--text-tab)] font-medium text-[var(--text-primary)] transition-colors duration-[var(--duration-normal)] ease-[var(--ease-out)] data-[state=inactive]:[@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-track-hover)] data-[state=active]:bg-[var(--bg-track-thumb)] data-[state=active]:font-semibold data-[state=active]:text-[var(--bg-track-thumb-text)] data-[state=active]:shadow-[var(--shadow-track-thumb)] [[data-sliding="true"]_&]:data-[state=active]:bg-transparent [[data-sliding="true"]_&]:data-[state=active]:shadow-none focus-visible:!outline-none focus-visible:!shadow-[var(--shadow-focus-inset)] [[data-input-modality="pointer"]_&]:focus-visible:!shadow-none cursor-pointer',
        className,
      )}
      {...props}
    >
      {typeof children === 'string' ? (
        <span
          data-label={children}
          className="inline-flex flex-col items-center after:pointer-events-none after:invisible after:h-0 after:select-none after:overflow-hidden after:font-semibold after:content-[attr(data-label)]"
        >
          {children}
        </span>
      ) : (
        children
      )}
    </TabsPrimitive.Trigger>
  );
});
TabsTrigger.displayName = 'TabsTrigger';

export const TabsContent = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Content>
>(({ className, value, forceMount, style, ...props }, ref) => {
  const { active, exitingValues, registerPanel } = React.useContext(TabsTransitionContext);
  const isCurrent = value === active;
  const isExiting = !isCurrent && exitingValues.has(value);
  // Ẩn tức thì bằng `hidden` ngay trên commit `clearExiting` (không chờ nhịp tháo bất đồng bộ của Radix Presence)
  // để panel cũ không đẩy tụt `activeEl.offsetTop` hay chớp lại `opacity: 1` khi hủy WAAPI.
  const isInactiveHidden = !isCurrent && !isExiting;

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
      hidden={isInactiveHidden ? true : undefined}
      aria-hidden={isExiting || isInactiveHidden ? true : undefined}
      inert={isExiting || isInactiveHidden ? true : undefined}
      tabIndex={isExiting || isInactiveHidden ? -1 : props.tabIndex}
      data-exiting={isExiting ? 'true' : undefined}
      data-tab-exiting={isExiting ? 'true' : undefined}
      style={style}
      className={cn(
        'mac-tab-content mt-4 focus:outline-none',
        isCurrent && 'relative z-[1]',
        isExiting && 'pointer-events-none absolute z-0 !mt-0 select-none',
        isInactiveHidden && 'hidden',
        className,
      )}
      {...props}
    />
  );
});
TabsContent.displayName = 'TabsContent';

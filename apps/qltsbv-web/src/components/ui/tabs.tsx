'use client';

import * as TabsPrimitive from '@radix-ui/react-tabs';
import * as React from 'react';
import { cn } from '@/lib/utils';
import {
  chayHieuUngThoatTab,
  chayHieuUngVaoTab,
  cuonMuotDongBoTab,
  doToaDoNutTrongKhay,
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

interface TabsPanelState {
  active: string;
  exitingValues: ReadonlySet<string>;
  visitedValues: ReadonlySet<string>;
  keepVisited: boolean;
  registerPanel: (value: string, el: HTMLDivElement | null) => void;
}

const EMPTY_STRING_SET: ReadonlySet<string> = new Set();
const MAX_CONCURRENT_EXITING_TABS = 2;

const TabsActiveContext = React.createContext<string>('');
const TabsSelectContext = React.createContext<(next: string) => void>(() => {});
const TabsPanelContext = React.createContext<TabsPanelState>({
  active: '',
  exitingValues: EMPTY_STRING_SET,
  visitedValues: EMPTY_STRING_SET,
  keepVisited: false,
  registerPanel: () => {},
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

function doToaDoPanelTrongRoot(
  root: HTMLElement | null,
  panel: HTMLElement,
): { top: number; left: number; width: number } {
  if (!root || typeof window === 'undefined') {
    return {
      top: panel.offsetTop,
      left: panel.offsetLeft,
      width: panel.offsetWidth,
    };
  }
  const rRect = root.getBoundingClientRect();
  const pRect = panel.getBoundingClientRect();
  // Chỉ bù scale khi tổ tiên thật sự đang thu phóng bằng CSS transform (chênh lệch > 1.5px),
  // tránh chia sai subpixel làm khung thoát co hụt 0.4–0.5px ở DPI 110%/125%/150%.
  const scaleX =
    root.offsetWidth > 0 &&
    rRect.width > 0 &&
    Math.abs(rRect.width - root.offsetWidth) > 1.5
      ? rRect.width / root.offsetWidth
      : 1;
  const scaleY =
    root.offsetHeight > 0 &&
    rRect.height > 0 &&
    Math.abs(rRect.height - root.offsetHeight) > 1.5
      ? rRect.height / root.offsetHeight
      : 1;

  // Bù phần dịch ngang translateX sống nếu panel vừa quay ngược từ exiting → active giữa nhịp
  let liveTx = 0;
  const tf = window.getComputedStyle(panel).transform;
  if (tf && tf !== 'none') {
    try {
      const m = new DOMMatrixReadOnly(tf);
      if (Number.isFinite(m.m41)) liveTx = m.m41;
    } catch {
      liveTx = 0;
    }
  }

  const r2 = (n: number) => Math.round(n * 100) / 100;
  return {
    top: r2((pRect.top - rRect.top) / scaleY - root.clientTop),
    left: r2((pRect.left - rRect.left) / scaleX - liveTx - root.clientLeft),
    width: r2(pRect.width / scaleX),
  };
}

export function Tabs({
  value,
  defaultValue,
  onValueChange,
  keepVisited = false,
  className,
  children,
  ...props
}: React.ComponentPropsWithoutRef<typeof TabsPrimitive.Root> & {
  /** Giữ sẵn DOM các tab đã mở (ẩn qua `hidden` + `inert`) để quay lại 0ms không giật khung hình */
  keepVisited?: boolean;
}) {
  const [uncontrolledVal, setUncontrolledVal] = React.useState(defaultValue ?? '');
  const [thuTuTab, setThuTuTab] = React.useState<string[]>([]);
  const currentValue = value !== undefined ? value : uncontrolledVal;

  const [transition, setTransition] = React.useState<{
    active: string;
    exiting: ExitingTabEntry[];
    visited: string[];
    dir: HuongChuyenTab;
    seq: number;
  }>(() => ({
    active: currentValue,
    exiting: [],
    visited: keepVisited && currentValue ? [currentValue] : [],
    dir: 'initial',
    seq: 0,
  }));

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
    const nextVisited =
      keepVisited && currentValue && !transition.visited.includes(currentValue)
        ? [...transition.visited, currentValue]
        : transition.visited;

    setTransition({
      active: currentValue,
      exiting: nextExiting,
      visited: nextVisited,
      dir: shouldAnimate ? dir : 'initial',
      seq: nextSeq,
    });
  } else if (keepVisited && currentValue && !transition.visited.includes(currentValue)) {
    setTransition((prev) => ({
      ...prev,
      visited: [...prev.visited, currentValue],
    }));
  }

  const rootRef = React.useRef<HTMLDivElement | null>(null);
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
    React.startTransition(() => {
      setTransition((prev) => {
        if (!prev.exiting.some((e) => e.value === tabVal && e.seq === seq)) return prev;
        return {
          ...prev,
          exiting: prev.exiting.filter((e) => !(e.value === tabVal && e.seq === seq)),
        };
      });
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
        lastRectRef.current = doToaDoPanelTrongRoot(rootRef.current, activeEl);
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
        // Lưu/khôi phục nguyên trạng maxHeight & overflow để ngắt nhanh A → B → C không gỡ nhầm vết cắt của A
        const savedExiting: Array<{
          el: HTMLDivElement;
          maxHeight: string;
          overflow: string;
        }> = [];
        for (const entry of transition.exiting) {
          const exitEl = panelRefs.current.get(entry.value) ?? null;
          if (exitEl) {
            savedExiting.push({
              el: exitEl,
              maxHeight: exitEl.style.maxHeight,
              overflow: exitEl.style.overflow,
            });
            exitEl.style.maxHeight = '0px';
            exitEl.style.overflow = 'hidden';
          }
        }
        const hostRect = scrollHost.getBoundingClientRect();
        const activeRect = activeEl.getBoundingClientRect();
        const activeRelTop = activeRect.top - hostRect.top + scrollHost.scrollTop;
        const naturalScrollH = scrollHost.scrollHeight;
        const roomInHost = Math.max(
          activeEl.offsetHeight,
          Math.floor(naturalScrollH - activeRelTop) - 1,
        );
        // Dùng chiều cao khung cuộn thay vì khoảng còn lại dưới activeRect.top để khi khung sắp cuộn ghim từ scrollTop=0
        // lên đỉnh (VD: RightSheet Hồ sơ máy tính), lớp thoát không bị cắt cụt giữa chừng còn ~144px
        const visibleInHost = Math.max(
          activeEl.offsetHeight,
          Math.floor(Math.min(window.innerHeight, hostRect.height) - 4),
        );
        maxExitClipH = Math.floor(Math.min(roomInHost, visibleInHost));
        for (const item of savedExiting) {
          item.el.style.maxHeight = item.maxHeight;
          item.el.style.overflow = item.overflow;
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

  const lastRequestedRef = React.useRef<string>(currentValue);
  React.useLayoutEffect(() => {
    lastRequestedRef.current = currentValue;
  }, [currentValue]);

  const selectTab = React.useCallback(
    (next: string) => {
      if (next === lastRequestedRef.current) return;
      lastRequestedRef.current = next;
      if (value === undefined) setUncontrolledVal(next);
      if (next !== currentValue) {
        onValueChange?.(next);
      }
    },
    [currentValue, onValueChange, value],
  );

  const exitingValues = React.useMemo<ReadonlySet<string>>(
    () =>
      transition.exiting.length === 0
        ? EMPTY_STRING_SET
        : new Set(transition.exiting.map((e) => e.value)),
    [transition.exiting],
  );

  const visitedValues = React.useMemo<ReadonlySet<string>>(
    () =>
      !keepVisited || transition.visited.length === 0
        ? EMPTY_STRING_SET
        : new Set(transition.visited),
    [keepVisited, transition.visited],
  );

  const panelApi = React.useMemo<TabsPanelState>(
    () => ({
      active: transition.active,
      exitingValues,
      visitedValues,
      keepVisited,
      registerPanel,
    }),
    [transition.active, exitingValues, visitedValues, keepVisited, registerPanel],
  );

  const resolvedRootValue =
    value !== undefined || defaultValue !== undefined ? currentValue : undefined;

  return (
    <TabsOrderSetterContext.Provider value={capNhatThuTuTab}>
      <TabsActiveContext.Provider value={transition.active}>
        <TabsSelectContext.Provider value={selectTab}>
          <TabsPanelContext.Provider value={panelApi}>
            <TabsPrimitive.Root
              ref={rootRef}
              value={resolvedRootValue}
              defaultValue={defaultValue}
              onValueChange={selectTab}
              className={cn('relative -mx-3.5 overflow-x-clip px-3.5', className)}
              {...props}
            >
              {children}
            </TabsPrimitive.Root>
          </TabsPanelContext.Provider>
        </TabsSelectContext.Provider>
      </TabsActiveContext.Provider>
    </TabsOrderSetterContext.Provider>
  );
}

export const TabsList = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.List>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.List>
>(({ className, children, onKeyDownCapture, onWheel, onTouchStart, ...props }, ref) => {
  const capNhatThuTuTab = React.useContext(TabsOrderSetterContext);
  const activeTabValue = React.useContext(TabsActiveContext);
  const innerRef = React.useRef<HTMLDivElement | null>(null);
  const thumbWrapRef = React.useRef<HTMLSpanElement | null>(null);
  const thumbRef = React.useRef<HTMLSpanElement | null>(null);
  const lanDauRef = React.useRef(true);
  const lastMeasureRef = React.useRef<{
    w: number;
    h: number;
    top: number;
    left: number;
    btnW: number;
    btnH: number;
  }>({ w: 0, h: 0, top: 0, left: 0, btnW: 0, btnH: 0 });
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
    const thumbWrap = thumbWrapRef.current;
    const thumb = thumbRef.current;
    if (!container || !thumb || !thumbWrap) return;
    if (container.clientWidth === 0 || container.clientHeight === 0) return;
    const active = container.querySelector<HTMLElement>('[role="tab"][data-state="active"]');
    if (!active) return;

    // Nếu vừa chuyển tab bằng bàn phím, khôi phục scrollLeft trước khi vẽ để cuộn đồng pha 1 nhịp thay vì nhảy cục bộ rồi mới trượt
    if (scrollLeftTruocPhimRef.current !== null) {
      container.scrollLeft = scrollLeftTruocPhimRef.current;
      scrollLeftTruocPhimRef.current = null;
    }

    const { totalW, totalH, top, left, btnW, btnH } = doToaDoNutTrongKhay(container, active);
    const r2 = (n: number) => Math.round(n * 100) / 100;
    const right = r2(Math.max(0, totalW - (left + btnW)));
    const bottom = r2(Math.max(0, totalH - (top + btnH)));
    const nextClip = `inset(${top}px ${right}px ${bottom}px ${left}px round 9999px)`;

    const maxLeft = Math.max(0, totalW - container.clientWidth);
    const canCuonNgang = cuonVaoTam && !lanDauRef.current && maxLeft > 0;
    let targetScrollLeft = Math.min(container.scrollLeft, maxLeft);
    if (canCuonNgang) {
      const centeredLeft = left + btnW / 2 - container.clientWidth / 2;
      targetScrollLeft = Math.max(0, Math.min(maxLeft, centeredLeft));
    }
    const seCuonNgang = canCuonNgang && Math.abs(container.scrollLeft - targetScrollLeft) > 1.5;

    const prevMeasure = lastMeasureRef.current;
    const daKhop =
      !lanDauRef.current &&
      container.dataset.sliding === 'true' &&
      prevMeasure.w === totalW &&
      prevMeasure.h === totalH &&
      prevMeasure.top === top &&
      prevMeasure.left === left &&
      prevMeasure.btnW === btnW &&
      prevMeasure.btnH === btnH &&
      thumb.style.clipPath === nextClip &&
      !seCuonNgang;

    if (!daKhop) {
      const tucThoi = tucThoiBatBuoc || lanDauRef.current || container.dataset.sliding !== 'true';
      const cheDoFull = layCheDoChuyenDongTab() === 'full';
      const insetSong = !tucThoi && seCuonNgang && cheDoFull ? docInsetThumbSong(thumb) : null;

      lastMeasureRef.current = { w: totalW, h: totalH, top, left, btnW, btnH };
      thumbWrap.style.width = `${totalW}px`;
      thumbWrap.style.height = `${totalH}px`;
      thumbWrap.style.opacity = '1';
      thumb.style.opacity = '1';
      container.dataset.sliding = 'true';

      if (insetSong && seCuonNgang) {
        // Khóa tọa độ màn hình của viên thuốc (cạnh trái & cạnh phải trừ scrollLeft thực tế) vào CÙNG 1 đồng hồ DocumentTimeline
        // (--duration-tab-in, --ease-panel) để độ lệch pha = 0.000ms, 0 đảo chiều, 0 rung lùi 1px lúc hạ cánh trên mọi DPI.
        const startScroll = container.scrollLeft;
        const endScroll = Math.max(0, Math.min(maxLeft, Math.round(targetScrollLeft)));
        const visStartLeft = insetSong.left - startScroll;
        const visEndLeft = left - endScroll;
        const startTotalW = prevMeasure.w > 0 ? prevMeasure.w : totalW;
        const visStartRightPos = startTotalW - insetSong.right - startScroll;
        const visEndRightPos = totalW - right - endScroll;

        const minScroll = Math.min(startScroll, endScroll);
        const maxScrollBound = Math.max(startScroll, endScroll);

        container.dataset.scrolling = 'true';
        thumb.style.transition = 'none';
        cuonMuotDongBoTab(container, 'left', targetScrollLeft, {
          onProgress: (p, actualScrollPx) => {
            const cTop = insetSong.top + (top - insetSong.top) * p;
            const cBottom = insetSong.bottom + (bottom - insetSong.bottom) * p;
            const visLeft = visStartLeft + (visEndLeft - visStartLeft) * p;
            const visRightPos = visStartRightPos + (visEndRightPos - visStartRightPos) * p;
            const clampedScroll = Math.max(minScroll, Math.min(maxScrollBound, actualScrollPx));
            const cLeft = Math.max(0, clampedScroll + visLeft);
            const cRight = Math.max(0, totalW - (clampedScroll + visRightPos));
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
          container.dataset.scrolling = 'true';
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

    let resizeRaf: number | null = null;
    let restoreTransitionRaf: number | null = null;

    const mo = new MutationObserver(() => {
      dongBoThuTu();
      capNhatViTri(false, true);
    });
    mo.observe(container, {
      childList: true,
    });

    const dongBoKhiDoiCo = () => {
      resizeRaf = null;
      const thumbWrap = thumbWrapRef.current;
      const thumb = thumbRef.current;
      if (!thumb || !thumbWrap || container.clientWidth === 0 || container.clientHeight === 0) return;
      const active = container.querySelector<HTMLElement>('[role="tab"][data-state="active"]');
      if (!active) return;
      const { totalW, totalH, top, left, btnW, btnH } = doToaDoNutTrongKhay(container, active);
      const prev = lastMeasureRef.current;
      if (
        prev.w === totalW &&
        prev.h === totalH &&
        prev.top === top &&
        prev.left === left &&
        prev.btnW === btnW &&
        prev.btnH === btnH
      ) {
        return;
      }

      // Hủy rAF cuộn ngang nếu đang chạy để tránh restoreTransitionRaf bật lại transition giữa nhịp rAF
      huyCuonMuotDongBoTab(container, 'left', true);
      lastMeasureRef.current = { w: totalW, h: totalH, top, left, btnW, btnH };
      const r2 = (n: number) => Math.round(n * 100) / 100;
      const right = r2(Math.max(0, totalW - (left + btnW)));
      const bottom = r2(Math.max(0, totalH - (top + btnH)));

      thumb.style.transition = 'none';
      thumbWrap.style.width = `${totalW}px`;
      thumbWrap.style.height = `${totalH}px`;
      const maxLeft = Math.max(0, totalW - container.clientWidth);
      if (container.scrollLeft > maxLeft) {
        container.scrollLeft = maxLeft;
      }
      thumbWrap.style.opacity = '1';
      thumb.style.clipPath = `inset(${top}px ${right}px ${bottom}px ${left}px round 9999px)`;
      thumb.style.opacity = '1';
      container.dataset.sliding = 'true';

      if (restoreTransitionRaf !== null) cancelAnimationFrame(restoreTransitionRaf);
      restoreTransitionRaf = requestAnimationFrame(() => {
        restoreTransitionRaf = null;
        if (thumbRef.current) {
          thumbRef.current.style.transition = '';
        }
      });
    };

    const ro =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            if (resizeRaf !== null) return;
            resizeRaf = requestAnimationFrame(dongBoKhiDoiCo);
          })
        : null;
    ro?.observe(container);

    let huyFont = false;
    if (typeof document !== 'undefined' && document.fonts?.ready) {
      void document.fonts.ready.then(() => {
        if (huyFont || resizeRaf !== null) return;
        resizeRaf = requestAnimationFrame(dongBoKhiDoiCo);
      });
    }

    return () => {
      huyFont = true;
      if (resizeRaf !== null) cancelAnimationFrame(resizeRaf);
      if (restoreTransitionRaf !== null) cancelAnimationFrame(restoreTransitionRaf);
      mo.disconnect();
      ro?.disconnect();
      huyCuonMuotDongBoTab(container, 'left');
    };
  }, [dongBoThuTu, capNhatViTri]);

  return (
    <TabsPrimitive.List
      ref={setRefs}
      onWheel={(e) => {
        if (innerRef.current) delete innerRef.current.dataset.scrolling;
        huyCuonMuotDongBoTab(innerRef.current, 'left');
        onWheel?.(e);
      }}
      onTouchStart={(e) => {
        if (innerRef.current) delete innerRef.current.dataset.scrolling;
        huyCuonMuotDongBoTab(innerRef.current, 'left');
        onTouchStart?.(e);
      }}
      onPointerMove={(e) => {
        if (innerRef.current?.dataset.scrolling === 'true') {
          delete innerRef.current.dataset.scrolling;
        }
        props.onPointerMove?.(e);
      }}
      onPointerLeave={(e) => {
        if (innerRef.current?.dataset.scrolling === 'true') {
          delete innerRef.current.dataset.scrolling;
        }
        props.onPointerLeave?.(e);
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
        ref={thumbWrapRef}
        aria-hidden="true"
        style={{ opacity: 0 }}
        className="pointer-events-none absolute left-0 top-0 [filter:var(--filter-track-thumb)]"
      >
        <span
          ref={thumbRef}
          style={{ opacity: 0 }}
          className="mac-sliding-thumb block h-full w-full bg-[var(--bg-track-thumb)] transition-[clip-path,opacity] duration-[var(--duration-tab-in)] ease-[var(--ease-panel)] motion-reduce:transition-none"
        />
      </span>
      {children}
    </TabsPrimitive.List>
  );
});
TabsList.displayName = 'TabsList';

export const TabsTrigger = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger>
>(({ className, children, value, onMouseDown, disabled, ...props }, ref) => {
  const selectTab = React.useContext(TabsSelectContext);

  return (
    <TabsPrimitive.Trigger
      ref={ref}
      value={value}
      disabled={disabled}
      data-tab-value={value}
      data-ripple-tone="track"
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
        'relative z-[var(--z-sticky)] inline-flex min-h-[var(--control-h-toolbar)] md:h-[var(--control-h-action-sm)] md:min-h-[var(--control-h-action-sm)] shrink-0 items-center justify-center whitespace-nowrap rounded-[var(--radius-pill)] px-3 sm:px-3.5 py-1.5 md:py-1 text-[length:var(--text-tab)] font-medium text-[var(--text-primary)] transition-[color,background-color] duration-[var(--duration-fast)] ease-[var(--ease-out)] after:absolute after:-inset-y-0.5 after:inset-x-0 after:content-[""] md:after:content-none data-[state=active]:transition-[color] data-[state=inactive]:[@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-track-hover)] [[data-scrolling="true"]_&]:hover:!bg-transparent data-[state=active]:bg-[var(--bg-track-thumb)] data-[state=active]:font-semibold data-[state=active]:text-[var(--bg-track-thumb-text)] data-[state=active]:shadow-[var(--shadow-track-thumb)] [[data-sliding="true"]_&]:data-[state=active]:bg-transparent [[data-sliding="true"]_&]:data-[state=active]:shadow-none focus-visible:!outline-none focus-visible:!shadow-[var(--shadow-focus-inset)] [[data-input-modality="pointer"]_&]:focus-visible:!shadow-none cursor-pointer',
        className,
      )}
      {...props}
    >
      {typeof children === 'string' ? (
        <span
          data-label={children}
          className="relative z-[1] inline-flex flex-col items-center after:pointer-events-none after:invisible after:h-0 after:select-none after:overflow-hidden after:font-semibold after:content-[attr(data-label)]"
        >
          {children}
        </span>
      ) : (
        <span className="relative z-[1] inline-flex items-center justify-center gap-1.5">
          {children}
        </span>
      )}
    </TabsPrimitive.Trigger>
  );
});
TabsTrigger.displayName = 'TabsTrigger';

const FrozenTabBody = React.memo(
  function FrozenTabBody({
    children,
  }: {
    isHidden: boolean;
    isExiting: boolean;
    children: React.ReactNode;
  }) {
    return <>{children}</>;
  },
  (prev, next) => {
    // Đóng băng render khi tab đang ẩn HOẶC đang trượt mờ thoát (pointer-events-none/inert) để không gây Long Task kép
    if (next.isExiting) return true;
    if (prev.isHidden && next.isHidden) return true;
    return prev.isHidden === next.isHidden && prev.children === next.children;
  },
);

export const TabsContent = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Content>
>(({ className, value, forceMount, style, children, ...props }, ref) => {
  const { active, exitingValues, visitedValues, keepVisited, registerPanel } =
    React.useContext(TabsPanelContext);
  const isCurrent = value === active;
  const isExiting = !isCurrent && exitingValues.has(value);
  // Ẩn tức thì bằng `hidden` ngay trên commit `clearExiting` (không chờ nhịp tháo bất đồng bộ của Radix Presence)
  // và giữ `forceMount` trên Radix + tự kiểm soát render children (hỗ trợ `keepVisited` giữ ấm các tab đã mở).
  const isInactiveHidden = !isCurrent && !isExiting;
  const shouldRenderChildren =
    Boolean(forceMount) || isCurrent || isExiting || (keepVisited && visitedValues.has(value));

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
      forceMount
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
    >
      {shouldRenderChildren ? (
        keepVisited ? (
          <FrozenTabBody isHidden={isInactiveHidden} isExiting={isExiting}>
            {children}
          </FrozenTabBody>
        ) : (
          children
        )
      ) : null}
    </TabsPrimitive.Content>
  );
});
TabsContent.displayName = 'TabsContent';

'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

const FALLBACK_PANEL_EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';
const FALLBACK_SOFT_FADE_EASE = 'cubic-bezier(0.33, 1, 0.68, 1)';
const FALLBACK_FADE_EASE = 'cubic-bezier(0.23, 1, 0.32, 1)';

function docTokenCss(name: string, fallback: string): string {
  if (typeof window === 'undefined') return fallback;
  const val = window.getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return val || fallback;
}

function docTokenMs(name: string, fallback: number): number {
  const raw = docTokenCss(name, '');
  if (!raw) return fallback;
  const parsed = Number.parseFloat(raw);
  if (!Number.isFinite(parsed) || parsed <= 0) return fallback;
  return raw.endsWith('s') && !raw.endsWith('ms') ? parsed * 1000 : parsed;
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  if (document.documentElement.getAttribute('data-ui-level') === '0') return true;
  if (!window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function readLiveTranslateY(el: HTMLElement): number {
  if (typeof window === 'undefined') return 0;
  const transform = window.getComputedStyle(el).transform;
  if (!transform || transform === 'none') return 0;
  try {
    if (typeof DOMMatrixReadOnly !== 'undefined') {
      return new DOMMatrixReadOnly(transform).m42;
    }
  } catch {
    // Fallback to regex parsing below when DOMMatrixReadOnly rejects a value
  }
  const m3d = transform.match(/^matrix3d\((.+)\)$/);
  if (m3d?.[1]) {
    const parts = m3d[1].split(',').map((v) => Number.parseFloat(v.trim()));
    return Number.isFinite(parts[13]) ? parts[13]! : 0;
  }
  const m2d = transform.match(/^matrix\((.+)\)$/);
  if (m2d?.[1]) {
    const parts = m2d[1].split(',').map((v) => Number.parseFloat(v.trim()));
    return Number.isFinite(parts[5]) ? parts[5]! : 0;
  }
  return 0;
}

function readLiveScaleY(el: HTMLElement): number {
  if (typeof window === 'undefined') return 1;
  const transform = window.getComputedStyle(el).transform;
  if (!transform || transform === 'none') return 1;
  try {
    if (typeof DOMMatrixReadOnly !== 'undefined') {
      const m = new DOMMatrixReadOnly(transform);
      return Number.isFinite(m.m22) && m.m22 > 0 ? m.m22 : 1;
    }
  } catch {
    // Fallback below
  }
  const m3d = transform.match(/^matrix3d\((.+)\)$/);
  if (m3d?.[1]) {
    const parts = m3d[1].split(',').map((v) => Number.parseFloat(v.trim()));
    return Number.isFinite(parts[5]) && parts[5]! > 0 ? parts[5]! : 1;
  }
  const m2d = transform.match(/^matrix\((.+)\)$/);
  if (m2d?.[1]) {
    const parts = m2d[1].split(',').map((v) => Number.parseFloat(v.trim()));
    return Number.isFinite(parts[3]) && parts[3]! > 0 ? parts[3]! : 1;
  }
  return 1;
}

function readLiveOpacity(el: HTMLElement): number {
  if (typeof window === 'undefined') return 1;
  const parsed = Number.parseFloat(window.getComputedStyle(el).opacity);
  return Number.isFinite(parsed) ? Math.max(0, Math.min(1, parsed)) : 1;
}

function readLiveClipInsetPx(el: HTMLElement): { top: number; bottom: number } | null {
  if (typeof window === 'undefined') return null;
  const clip = window.getComputedStyle(el).clipPath;
  if (!clip || clip === 'none') return null;
  const inner = clip.match(/inset\(([^)]+)\)/);
  if (!inner?.[1]) return null;
  const beforeRound = inner[1].split(/\bround\b/i)[0]?.trim() ?? '';
  const tokens = beforeRound.split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return null;
  const parsePx = (raw: string | undefined): number => {
    if (!raw) return Number.NaN;
    return Number.parseFloat(raw);
  };
  const top = parsePx(tokens[0]);
  const bottom = parsePx(tokens.length >= 3 ? tokens[2] : tokens[0]);
  if (!Number.isFinite(top) || !Number.isFinite(bottom)) return null;
  return { top, bottom };
}

function readLiveClipBottomPx(el: HTMLElement): number | null {
  return readLiveClipInsetPx(el)?.bottom ?? null;
}

const CONTENT_CLIP_BLEED_PX = 12;

/**
 * Tạo clip-path cắt thuần theo chiều dọc ở mép dưới cho nội dung con (MacFluidDisclosure / MacFluidSwap):
 * - Chừa biên âm -12px ở trên, trái, phải để không bao giờ cắt cụt viền box-shadow 1–2px của Input/Select
 *   hay khoét góc chữ trên cùng (VD chữ "T" đầu nhãn).
 * - Khi mở trọn vẹn (bottomInsetPx <= 0.01), cạnh đáy cũng mở -12px để không chớp viền đáy Input lúc kết thúc.
 * - Không áp `round` lên nội dung con vì đường bo góc thuộc về thẻ cha `data-disclosure-card`.
 */
function buildContentClipPath(bottomInsetPx: number): string {
  const b = bottomInsetPx <= 0.01 ? -CONTENT_CLIP_BLEED_PX : bottomInsetPx;
  return `inset(-${CONTENT_CLIP_BLEED_PX}px -${CONTENT_CLIP_BLEED_PX}px ${b.toFixed(2)}px -${CONTENT_CLIP_BLEED_PX}px)`;
}

export interface UseFlipAccordionOptions {
  /** Radius (px) used when clipping expanding/collapsing cards so corners stay concentric */
  cardRadiusPx?: number;
  /** Disable FLIP while the host panel itself is hidden/off-screen */
  disabled?: boolean;
  /** Optional background CSS value for the out-of-flow exiting card body */
  exitingBg?: string;
  /** Horizontal inset (px) of the exiting body relative to the row container */
  exitingInsetX?: number;
  /** Bottom padding (px) matching the row card so the exiting body sits flush */
  exitingOverlapTopPx?: number;
  /** Extra bottom padding (px) restored on the exiting overlay */
  exitingPaddingBottomPx?: number;
  /**
   * Synchronously fold auto-scrolling the newly opened row into the same GPU FLIP pass
   * (eliminating scroll-clamp teleports and delayed secondary scrollTo jerks).
   */
  autoScrollOpened?: boolean;
  /** Vertical padding (px) when keeping an opened row inside the scroll viewport */
  autoScrollPadPx?: number;
  /** Optional list order/filter signature so geometry re-snapshots when rows reorder without resizing */
  layoutSignature?: string;
}

/**
 * Interruptible, 100% GPU-compositor FLIP accordion engine (`transform` + `clip-path` + `opacity`).
 * Never animates `height`, `grid-template-rows`, `padding`, or `margin`.
 * Supports both single-open and multi-open disclosure lists and retargets from live on-screen
 * presentation values when interrupted mid-flight.
 */
export function useFlipAccordion<K extends string | number>(
  expandedKeys: ReadonlyArray<K>,
  options: UseFlipAccordionOptions = {},
) {
  const {
    cardRadiusPx = 12,
    disabled = false,
    exitingBg = 'var(--bg-inset)',
    exitingInsetX = 0,
    exitingOverlapTopPx = 4,
    exitingPaddingBottomPx = 4,
    autoScrollOpened = false,
    autoScrollPadPx = 6,
    layoutSignature = '',
  } = options;

  const listElRef = useRef<HTMLDivElement | null>(null);
  const prevAttachedElRef = useRef<HTMLDivElement | null>(null);
  const listCleanupRef = useRef<(() => void) | null>(null);
  const rowElsRef = useRef<Map<K, HTMLElement>>(new Map());
  const bodyElsRef = useRef<Map<K, HTMLElement>>(new Map());

  const prevLayoutTopRef = useRef<Map<K, number>>(new Map());
  const prevBodyHeightRef = useRef<Map<K, number>>(new Map());
  const lastScrollTopRef = useRef<number>(0);
  const prevOpenSetRef = useRef<Set<K>>(new Set(expandedKeys));
  const prevLayoutSigRef = useRef(layoutSignature);
  const hasMeasuredRef = useRef(false);
  const wasDisabledRef = useRef(disabled);

  const runningAnimsRef = useRef<Animation[]>([]);
  const cleanupFnsRef = useRef<Array<() => void>>([]);

  const expandedSignature = expandedKeys.join('|');

  const cancelInFlight = useCallback(() => {
    for (const anim of runningAnimsRef.current) {
      try {
        anim.cancel();
      } catch {
        // Ignore animations already detached
      }
    }
    runningAnimsRef.current = [];
    for (const cleanup of cleanupFnsRef.current) {
      cleanup();
    }
    cleanupFnsRef.current = [];
  }, []);

  const snapshotGeometry = useCallback((openSet: Set<K>) => {
    prevLayoutTopRef.current.clear();
    if (listElRef.current) {
      lastScrollTopRef.current = listElRef.current.scrollTop;
    }
    for (const [key, rowEl] of rowElsRef.current.entries()) {
      prevLayoutTopRef.current.set(key, rowEl.offsetTop);
      if (openSet.has(key)) {
        const bodyEl = bodyElsRef.current.get(key);
        if (bodyEl) {
          prevBodyHeightRef.current.set(key, bodyEl.offsetHeight);
        }
      }
    }
  }, []);

  const setListRef = useCallback(
    (el: HTMLDivElement | null) => {
      if (listElRef.current === el) return;
      if (listCleanupRef.current) {
        listCleanupRef.current();
        listCleanupRef.current = null;
      }
      listElRef.current = el;
      if (!el) return;

      // Chỉ đồng bộ scrollTop ban đầu khi gắn sang phần tử DOM mới;
      // tránh ghi đè scrollTop cũ bằng giá trị đã bị trình duyệt clamp nếu caller tái gắn cùng DOM node.
      if (prevAttachedElRef.current !== el) {
        prevAttachedElRef.current = el;
        lastScrollTopRef.current = el.scrollTop;
      }
      const onScroll = () => {
        lastScrollTopRef.current = el.scrollTop;
      };
      el.addEventListener('scroll', onScroll, { passive: true });

      let ro: ResizeObserver | null = null;
      if (typeof ResizeObserver !== 'undefined') {
        ro = new ResizeObserver(() => {
          if (runningAnimsRef.current.length > 0) return;
          snapshotGeometry(prevOpenSetRef.current);
        });
        ro.observe(el);
      }

      listCleanupRef.current = () => {
        el.removeEventListener('scroll', onScroll);
        ro?.disconnect();
      };
    },
    [snapshotGeometry],
  );

  const registerRow = useCallback((key: K, el: HTMLElement | null) => {
    if (el) rowElsRef.current.set(key, el);
    else rowElsRef.current.delete(key);
  }, []);

  const registerBody = useCallback((key: K, el: HTMLElement | null) => {
    if (el) bodyElsRef.current.set(key, el);
    else bodyElsRef.current.delete(key);
  }, []);

  useEffect(() => {
    return () => {
      cancelInFlight();
      if (listCleanupRef.current) {
        listCleanupRef.current();
        listCleanupRef.current = null;
      }
    };
  }, [cancelInFlight]);

  useLayoutEffect(() => {
    const nextOpenSet = new Set<K>(expandedKeys);
    const prevOpenSet = prevOpenSetRef.current;
    const wasDisabled = wasDisabledRef.current;
    wasDisabledRef.current = disabled;
    const listEl = listElRef.current;

    const computeIdealScrollTop = (focusKey: K | undefined): number => {
      if (!listEl || focusKey === undefined) return listEl?.scrollTop ?? 0;
      const focusRow = rowElsRef.current.get(focusKey);
      if (!focusRow) return listEl.scrollTop;
      const viewH = listEl.clientHeight;
      const maxScroll = Math.max(0, listEl.scrollHeight - viewH);
      if (maxScroll <= 0) return 0;
      const pad = autoScrollPadPx;
      const curScroll = listEl.scrollTop;
      const itemTop = focusRow.offsetTop;
      const itemBottom = itemTop + focusRow.offsetHeight;
      const viewTop = curScroll;
      const viewBottom = curScroll + viewH;

      if (itemTop < viewTop + pad) {
        return Math.max(0, Math.min(maxScroll, itemTop - pad));
      }
      if (itemBottom > viewBottom - pad) {
        const targetBottomTop = itemBottom - viewH + pad;
        const maxTopKeepHeader = Math.max(0, itemTop - pad);
        return Math.max(0, Math.min(maxScroll, Math.min(targetBottomTop, maxTopKeepHeader)));
      }
      return curScroll;
    };

    const layoutChanged = prevLayoutSigRef.current !== layoutSignature;
    prevLayoutSigRef.current = layoutSignature;

    if (!hasMeasuredRef.current || disabled || wasDisabled) {
      cancelInFlight();
      if (!disabled && autoScrollOpened && listEl && expandedKeys.length > 0) {
        const focusKey = expandedKeys[expandedKeys.length - 1];
        const targetScroll = computeIdealScrollTop(focusKey);
        if (Math.abs(listEl.scrollTop - targetScroll) >= 1) {
          listEl.scrollTop = targetScroll;
        }
      }
      snapshotGeometry(nextOpenSet);
      prevOpenSetRef.current = nextOpenSet;
      hasMeasuredRef.current = true;
      return;
    }

    const newlyOpened: K[] = [];
    const newlyClosed: K[] = [];
    for (const key of nextOpenSet) {
      if (!prevOpenSet.has(key)) newlyOpened.push(key);
    }
    for (const key of prevOpenSet) {
      if (!nextOpenSet.has(key)) newlyClosed.push(key);
    }

    if (newlyOpened.length === 0 && newlyClosed.length === 0) {
      if (layoutChanged) {
        cancelInFlight();
        snapshotGeometry(nextOpenSet);
      } else if (runningAnimsRef.current.length === 0) {
        snapshotGeometry(nextOpenSet);
      }
      return;
    }

    if (layoutChanged) {
      cancelInFlight();
      snapshotGeometry(nextOpenSet);
      prevOpenSetRef.current = nextOpenSet;
      return;
    }

    // 1. Capture live presentation values (including pre-commit scrollTop before browser clamping)
    const prevScrollTop = lastScrollTopRef.current;
    const liveTopMap = new Map<K, number>();
    for (const [key, rowEl] of rowElsRef.current.entries()) {
      const prevTop = prevLayoutTopRef.current.get(key);
      const liveTop =
        prevTop !== undefined ? prevTop + readLiveTranslateY(rowEl) : rowEl.offsetTop;
      liveTopMap.set(key, liveTop);
    }

    const closedLiveInfo = new Map<K, { fullH: number; visibleH: number; opacity: number }>();
    for (const key of newlyClosed) {
      const rowEl = rowElsRef.current.get(key);
      const bodyEl = bodyElsRef.current.get(key);
      const storedBodyH = prevBodyHeightRef.current.get(key) ?? 0;
      const liveClipBottom = rowEl ? readLiveClipBottomPx(rowEl) : null;
      const visibleH =
        liveClipBottom !== null ? Math.max(0, storedBodyH - liveClipBottom) : storedBodyH;
      const liveOpacity = bodyEl ? readLiveOpacity(bodyEl) : 1;
      closedLiveInfo.set(key, { fullH: storedBodyH, visibleH, opacity: liveOpacity });
    }

    // Also capture live visible height & opacity if a newly opened item was interrupted mid-close
    const openedStartVisibleHMap = new Map<K, number>();
    const openedStartOpacityMap = new Map<K, number>();
    for (const key of newlyOpened) {
      const bodyEl = bodyElsRef.current.get(key);
      if (bodyEl && bodyEl.style.position === 'absolute') {
        const liveInset = readLiveClipInsetPx(bodyEl);
        if (liveInset !== null) {
          openedStartVisibleHMap.set(
            key,
            Math.max(0, bodyEl.offsetHeight - liveInset.top - liveInset.bottom),
          );
        }
        const firstChild = bodyEl.firstElementChild as HTMLElement | null;
        const bodyOp = readLiveOpacity(bodyEl);
        const childOp = firstChild ? readLiveOpacity(firstChild) : 1;
        openedStartOpacityMap.set(key, Math.min(bodyOp, childOp));
      }
    }

    // 2. Cancel running animations cleanly and clear any temporary exiting overlays
    cancelInFlight();

    // 3. Measure settled new layout geometry & fold any required scroll change into the same FLIP glide
    const newTopMap = new Map<K, number>();
    const openBodyHMap = new Map<K, number>();
    for (const [key, rowEl] of rowElsRef.current.entries()) {
      const top = rowEl.offsetTop;
      newTopMap.set(key, top);
      prevLayoutTopRef.current.set(key, top);
    }
    for (const key of newlyOpened) {
      const bodyEl = bodyElsRef.current.get(key);
      const h = bodyEl ? bodyEl.offsetHeight : 0;
      openBodyHMap.set(key, h);
      prevBodyHeightRef.current.set(key, h);
    }

    if (autoScrollOpened && listEl && newlyOpened.length > 0) {
      const targetScroll = computeIdealScrollTop(newlyOpened[newlyOpened.length - 1]);
      if (Math.abs(listEl.scrollTop - targetScroll) >= 1) {
        listEl.scrollTop = targetScroll;
      }
    }
    const newScrollTop = listEl ? listEl.scrollTop : 0;
    const scrollDelta = newScrollTop - prevScrollTop;
    lastScrollTopRef.current = newScrollTop;

    prevOpenSetRef.current = nextOpenSet;

    // 4. Reduced motion / UI Level 0: drop movement and clip-path, keep a short opacity fade on reveal
    if (prefersReducedMotion()) {
      const reducedDuration = docTokenMs('--duration-reduced-in', 140);
      const isStaticLevel0 =
        typeof document !== 'undefined' &&
        document.documentElement.getAttribute('data-ui-level') === '0';
      if (!isStaticLevel0) {
        const reducedEase = docTokenCss('--ease-out', FALLBACK_FADE_EASE);
        for (const key of newlyOpened) {
          const bodyEl = bodyElsRef.current.get(key);
          if (bodyEl && typeof bodyEl.animate === 'function') {
            const fade = bodyEl.animate([{ opacity: 0 }, { opacity: 1 }], {
              duration: reducedDuration,
              easing: reducedEase,
            });
            runningAnimsRef.current.push(fade);
          }
        }
      }
      return;
    }

    const panelEase = docTokenCss('--ease-panel', FALLBACK_PANEL_EASE);
    const baseAccordionDuration = docTokenMs('--duration-accordion', 260);
    const minDuration = Math.max(220, baseAccordionDuration - 30);
    const maxDuration = Math.max(285, docTokenMs('--duration-accordion-max', 285));
    const isTransparentExit = exitingBg === 'transparent';
    const preserveBodyBg = exitingBg === 'inherit';

    // Đo khoảng nhìn thấy thực tế ở khung hình #0 bên dưới từng hàng
    // (dùng prevScrollTop & liveTop để không bị sai số khi trình duyệt vừa clamp scrollTop lúc thu gọn ở cuối danh sách)
    const listScrollable = Boolean(
      listEl &&
        typeof window !== 'undefined' &&
        (window.getComputedStyle(listEl).overflowY === 'auto' ||
          window.getComputedStyle(listEl).overflowY === 'scroll'),
    );
    const listViewH = listEl ? listEl.clientHeight : 0;
    const calcCloseSpaceBelow = (rowEl: HTMLElement | undefined, liveRowTop: number): number | null => {
      if (!rowEl || typeof window === 'undefined') return null;
      if (listScrollable && listEl && listViewH > 0) {
        const liveHeaderBottom = liveRowTop + rowEl.offsetHeight;
        return Math.max(80, prevScrollTop + listViewH - liveHeaderBottom);
      }
      const rect = rowEl.getBoundingClientRect();
      return Math.max(80, window.innerHeight - rect.bottom);
    };

    const effectiveCloseHMap = new Map<K, number>();
    const closeExcessList: Array<{ top: number; excess: number }> = [];
    for (const key of newlyClosed) {
      const info = closedLiveInfo.get(key);
      const rowEl = rowElsRef.current.get(key);
      if (!info || info.visibleH <= 0) continue;
      const settledTop = newTopMap.get(key) ?? (rowEl ? rowEl.offsetTop : 0);
      const liveRowTop = liveTopMap.get(key) ?? settledTop;
      const spaceBelow = calcCloseSpaceBelow(rowEl, liveRowTop);
      const effectiveH = spaceBelow !== null ? Math.min(info.visibleH, spaceBelow) : info.visibleH;
      effectiveCloseHMap.set(key, effectiveH);
      const excess = info.visibleH - effectiveH;
      if (excess > 1) {
        closeExcessList.push({ top: settledTop, excess });
      }
    }

    const effectiveOpenHMap = new Map<K, number>();
    const openExcessList: Array<{ top: number; excess: number }> = [];
    for (const key of newlyOpened) {
      const bodyH = openBodyHMap.get(key) ?? 0;
      const rowEl = rowElsRef.current.get(key);
      if (bodyH <= 0 || !rowEl) continue;
      const settledTop = newTopMap.get(key) ?? rowEl.offsetTop;
      const headerH = Math.max(0, rowEl.offsetHeight - bodyH);
      let spaceBelow: number | null = null;
      if (typeof window !== 'undefined') {
        if (listScrollable && listEl && listViewH > 0) {
          spaceBelow = Math.max(80, newScrollTop + listViewH - (settledTop + headerH));
        } else {
          const rect = rowEl.getBoundingClientRect();
          spaceBelow = Math.max(80, window.innerHeight - (rect.top + headerH));
        }
      }
      const effectiveH = spaceBelow !== null ? Math.min(bodyH, spaceBelow) : bodyH;
      effectiveOpenHMap.set(key, effectiveH);
      const excess = bodyH - effectiveH;
      if (excess > 1) {
        openExcessList.push({ top: settledTop, excess });
      }
    }

    // 5. Tỉ lệ thời lượng theo quãng dữ liệu thực tế trong tầm nhìn (tầng ít mục ~250ms, dài tối đa ~320ms êm mắt)
    let maxTravel = 0;
    for (const h of effectiveOpenHMap.values()) maxTravel = Math.max(maxTravel, h);
    for (const h of effectiveCloseHMap.values()) maxTravel = Math.max(maxTravel, h);
    const adjustedDyMap = new Map<K, { fromY: number; toY: number }>();
    for (const [key, newTop] of newTopMap.entries()) {
      const liveTop = liveTopMap.get(key) ?? newTop;
      let fromY = liveTop - newTop + scrollDelta;
      let toY = 0;

      // Kẹp phần dư vượt đáy màn hình của mục đang đóng phía trên để hàng dưới trượt khít 1:1 thay vì phóng vọt từ +2000px
      if (fromY > 0 && closeExcessList.length > 0) {
        let totalCloseExcess = 0;
        for (const item of closeExcessList) {
          if (newTop > item.top) totalCloseExcess += item.excess;
        }
        if (totalCloseExcess > 0) {
          fromY = Math.max(0, fromY - totalCloseExcess);
        }
      }

      // Kẹp tương tự khi mở mục siêu dài phía trên để hàng dưới đẩy êm ra mép đáy màn hình
      if (fromY < 0 && openExcessList.length > 0) {
        let totalOpenExcess = 0;
        for (const item of openExcessList) {
          if (newTop > item.top) totalOpenExcess += item.excess;
        }
        if (totalOpenExcess > 0) {
          toY = Math.min(0, -totalOpenExcess);
        }
      }

      adjustedDyMap.set(key, { fromY, toY });
      maxTravel = Math.max(maxTravel, Math.abs(fromY - toY));
    }
    const duration = Math.round(
      Math.min(maxDuration, Math.max(minDuration, baseAccordionDuration - 20 + maxTravel * 0.16)),
    );

    const openedSet = new Set<K>(newlyOpened);
    const closedSet = new Set<K>(newlyClosed);
    const createdAnims: Animation[] = [];

    // 6. Layering: siblings sit cleanly above fading ghost content
    for (const [key, rowEl] of rowElsRef.current.entries()) {
      const prevZ = rowEl.style.zIndex;
      const prevOverflow = rowEl.style.overflow;
      if (closedSet.has(key)) {
        rowEl.style.zIndex = '1';
        rowEl.style.overflow = 'visible';
      } else if (openedSet.has(key)) {
        rowEl.style.zIndex = '2';
      } else {
        rowEl.style.zIndex = '3';
      }
      cleanupFnsRef.current.push(() => {
        rowEl.style.zIndex = prevZ;
        rowEl.style.overflow = prevOverflow;
      });
    }

    // 7. Scroll-compensated sibling FLIP glides (`transform: translate3d` only — 0.0px frame-0 jump)
    for (const [key, rowEl] of rowElsRef.current.entries()) {
      const motion = adjustedDyMap.get(key);
      if (!motion) continue;
      if (Math.abs(motion.fromY - motion.toY) >= 0.5 && typeof rowEl.animate === 'function') {
        const anim = rowEl.animate(
          [
            { transform: `translate3d(0, ${motion.fromY.toFixed(2)}px, 0)` },
            { transform: `translate3d(0, ${motion.toY.toFixed(2)}px, 0)` },
          ],
          { duration, easing: panelEase },
        );
        createdAnims.push(anim);
      }
    }

    // 8. Opening card clip-reveal + single unified body settle
    for (const key of newlyOpened) {
      const rowEl = rowElsRef.current.get(key);
      const bodyEl = bodyElsRef.current.get(key);
      const bodyH = openBodyHMap.get(key) ?? 0;
      const effectiveOpenH = effectiveOpenHMap.get(key) ?? bodyH;

      if (rowEl && bodyH > 0 && typeof rowEl.animate === 'function') {
        const prevVisibleH = openedStartVisibleHMap.get(key);
        const startClip =
          prevVisibleH !== undefined ? Math.max(0, Math.min(bodyH, bodyH - prevVisibleH)) : bodyH;
        const endClip = Math.max(0, bodyH - effectiveOpenH);
        const clipStart =
          isTransparentExit || cardRadiusPx <= 0
            ? `inset(0px 0px ${startClip.toFixed(2)}px 0px)`
            : `inset(0px 0px ${startClip.toFixed(2)}px 0px round ${cardRadiusPx}px)`;
        const clipEnd =
          isTransparentExit || cardRadiusPx <= 0
            ? `inset(0px 0px ${endClip.toFixed(2)}px 0px)`
            : `inset(0px 0px ${endClip.toFixed(2)}px 0px round ${cardRadiusPx}px)`;
        const cardAnim = rowEl.animate(
          [{ clipPath: clipStart }, { clipPath: clipEnd }],
          { duration, easing: panelEase },
        );
        createdAnims.push(cardAnim);
      }

      if (bodyEl && typeof bodyEl.animate === 'function') {
        const startOpacity = openedStartOpacityMap.get(key) ?? 0;
        const startY = startOpacity > 0.1 ? -2 : -6;
        const bodyAnim = bodyEl.animate(
          [
            { opacity: startOpacity, transform: `translate3d(0, ${startY}px, 0)` },
            { opacity: 1, transform: 'translate3d(0, 0, 0)' },
          ],
          {
            duration: Math.round(duration * 0.86),
            easing: panelEase,
          },
        );
        createdAnims.push(bodyAnim);
      }
    }

    // 9. Closing card out-of-flow (`popLayout`) synchronized retract behind header
    //    - Nội dung trượt rút đồng pha 1:1 cùng hàng kế tiếp (mép trên luôn kẹp chặt dưới nút tiêu đề,
    //      mép dưới dán khít 0px với hàng kế tiếp → không cắt ngang chữ, không lộ khe trắng, không phình scrollHeight).
    for (const key of newlyClosed) {
      const bodyEl = bodyElsRef.current.get(key);
      const info = closedLiveInfo.get(key);
      if (!bodyEl || !info || info.visibleH <= 0 || typeof bodyEl.animate !== 'function') {
        continue;
      }

      const effectiveCloseH = effectiveCloseHMap.get(key) ?? info.visibleH;
      const clampedToViewport = effectiveCloseH < info.visibleH - 1;

      const prevCssText = bodyEl.style.cssText;
      bodyEl.style.display = 'block';
      bodyEl.style.position = 'absolute';
      bodyEl.style.left = `${exitingInsetX}px`;
      bodyEl.style.right = `${exitingInsetX}px`;
      bodyEl.style.top = `calc(100% - ${exitingOverlapTopPx}px)`;
      if (exitingPaddingBottomPx > 0) {
        bodyEl.style.paddingLeft = `${exitingPaddingBottomPx}px`;
        bodyEl.style.paddingRight = `${exitingPaddingBottomPx}px`;
        bodyEl.style.paddingBottom = `${exitingPaddingBottomPx}px`;
      }
      if (!preserveBodyBg) {
        bodyEl.style.backgroundColor = exitingBg;
      } else {
        // Giữ đường mảnh phân cách ở mép dưới khớp với trạng thái mở khi trượt khép sát hàng kế tiếp
        bodyEl.style.boxShadow = 'inset 0 -1px 0 var(--border)';
      }
      if (clampedToViewport) {
        bodyEl.style.maxHeight = `${Math.floor(effectiveCloseH)}px`;
        bodyEl.style.overflow = 'hidden';
      }
      if (!isTransparentExit && cardRadiusPx > 0) {
        bodyEl.style.borderBottomLeftRadius = `${cardRadiusPx}px`;
        bodyEl.style.borderBottomRightRadius = `${cardRadiusPx}px`;
      }
      bodyEl.style.pointerEvents = 'none';
      bodyEl.style.zIndex = '1';

      const fullH = clampedToViewport
        ? Math.floor(effectiveCloseH)
        : Math.max(info.fullH, bodyEl.offsetHeight);
      const startBottomClip = clampedToViewport
        ? 0
        : Math.max(0, fullH - (info.visibleH + exitingPaddingBottomPx));
      const travelDist = Math.max(0, fullH - startBottomClip);
      const clipRoundSuffix =
        isTransparentExit || cardRadiusPx <= 0
          ? ''
          : ` round 0px 0px ${cardRadiusPx}px ${cardRadiusPx}px`;

      const exitClipStart = `inset(0px 0px ${startBottomClip.toFixed(2)}px 0px${clipRoundSuffix})`;
      const exitClipEnd = `inset(${travelDist.toFixed(2)}px 0px ${startBottomClip.toFixed(2)}px 0px${clipRoundSuffix})`;

      const exitRetractAnim = bodyEl.animate(
        [
          { transform: 'translate3d(0, 0, 0)', clipPath: exitClipStart },
          { transform: `translate3d(0, ${(-travelDist).toFixed(2)}px, 0)`, clipPath: exitClipEnd },
        ],
        { duration, easing: panelEase, fill: 'forwards' },
      );
      createdAnims.push(exitRetractAnim);

      const childNodes = preserveBodyBg
        ? (Array.from(bodyEl.children) as HTMLElement[]).filter(
            (child) => typeof child.animate === 'function',
          )
        : [];

      const childFadeAnims: Animation[] = [];
      if (childNodes.length > 0) {
        // Với nền kế thừa (`inherit`): giữ nền khép gọn đến 0px (không hở khe trắng),
        // làm mờ nhẹ phần nội dung bên trong theo đường cong ease-out mượt mắt.
        const contentFadeDuration = Math.round(duration * 0.72);
        for (const child of childNodes) {
          const anim = child.animate([{ opacity: info.opacity }, { opacity: 0 }], {
            duration: contentFadeDuration,
            easing: panelEase,
            fill: 'forwards',
          });
          childFadeAnims.push(anim);
          createdAnims.push(anim);
        }
      } else {
        const exitFadeDuration = Math.round(duration * (isTransparentExit ? 0.56 : 0.82));
        const exitFadeAnim = bodyEl.animate([{ opacity: info.opacity }, { opacity: 0 }], {
          duration: exitFadeDuration,
          easing: panelEase,
          fill: 'forwards',
        });
        childFadeAnims.push(exitFadeAnim);
        createdAnims.push(exitFadeAnim);
      }

      cleanupFnsRef.current.push(() => {
        try {
          exitRetractAnim.cancel();
          for (const anim of childFadeAnims) {
            anim.cancel();
          }
        } catch {
          // Ignore detached animations
        }
        bodyEl.style.cssText = prevCssText;
      });
    }

    runningAnimsRef.current = createdAnims;

    if (createdAnims.length > 0) {
      let cleaned = false;
      const finalize = () => {
        if (cleaned) return;
        cleaned = true;
        if (runningAnimsRef.current !== createdAnims) return;
        for (const cleanup of cleanupFnsRef.current) {
          cleanup();
        }
        cleanupFnsRef.current = [];
        runningAnimsRef.current = [];
        snapshotGeometry(prevOpenSetRef.current);
      };

      void Promise.all(
        createdAnims.map((a) => a.finished.catch(() => undefined)),
      ).then(finalize);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [expandedSignature, disabled, layoutSignature]);

  return {
    setListRef,
    registerRow,
    registerBody,
  };
}

/* ============================================================================
 * GPU-composited WAAPI FLIP Coordinator cho InlineFieldError & AnimatedErrorBanner
 * - Zero `grid-template-rows` / `height` layout animation mỗi frame (layout chỉ chạy đúng 1 lần).
 * - Gom batch microtask để nhiều lỗi mở/đóng trong cùng 1 lần submit cộng dồn đúng tổng delta.
 * - Đồng bộ trơn tru với thẻ nổi (`[data-smooth-card="true"]` + `[data-smooth-card-bg="true"]`)
 *   bằng `scale3d` + `translate3d`, giữ nguyên bóng đổ 5 lớp mà không vẽ lại shadow mỗi frame.
 * - Ngắt được tức thì giữa chừng bằng cách đọc tọa độ trực tiếp từ `DOMMatrixReadOnly`.
 * ============================================================================ */

interface SmoothCardMeta {
  settledH: number;
  settledTop: number;
}

interface PendingErrorEntry {
  slotEl: HTMLElement;
  deltaH: number;
  isOpen: boolean;
  contentEl: HTMLElement | null;
  exitEl: HTMLElement | null;
  clipReveal: boolean;
  onExitDone?: () => void;
}

const activeElementAnimMap = new WeakMap<HTMLElement, Animation>();
const smoothCardMetaMap = new WeakMap<HTMLElement, SmoothCardMeta>();
const smoothCardObserverMap = new WeakMap<
  HTMLElement,
  { count: number; disconnect: () => void }
>();

const pendingErrorBatch: PendingErrorEntry[] = [];
let errorBatchScheduled = false;

function cancelActiveAnim(el: HTMLElement) {
  const prev = activeElementAnimMap.get(el);
  if (!prev) return;
  try {
    prev.cancel();
  } catch {
    // Ignore detached animations
  }
  activeElementAnimMap.delete(el);
}

/**
 * Ghi nhận kích thước & vị trí tĩnh ban đầu của thẻ `[data-smooth-card="true"]` (nếu có)
 * để ngay lần bật lỗi đầu tiên cũng biết chính xác vị trí trước đó của thẻ (kể cả khi căn giữa `items-center`).
 */
export function registerSmoothCardAncestor(slotEl: HTMLElement | null): () => void {
  if (!slotEl || typeof window === 'undefined') return () => {};
  const card = slotEl.closest<HTMLElement>('[data-smooth-card="true"]');
  if (!card) return () => {};

  const measureIdle = () => {
    if (activeElementAnimMap.has(card)) return;
    const bgEl = card.querySelector<HTMLElement>('[data-smooth-card-bg="true"]');
    if (bgEl && activeElementAnimMap.has(bgEl)) return;
    smoothCardMetaMap.set(card, {
      settledH: card.offsetHeight,
      settledTop: card.getBoundingClientRect().top,
    });
  };

  if (!smoothCardMetaMap.has(card)) {
    measureIdle();
  }

  let entry = smoothCardObserverMap.get(card);
  if (!entry) {
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measureIdle) : null;
    ro?.observe(card);
    window.addEventListener('resize', measureIdle, { passive: true });
    entry = {
      count: 0,
      disconnect: () => {
        ro?.disconnect();
        window.removeEventListener('resize', measureIdle);
        smoothCardObserverMap.delete(card);
      },
    };
    smoothCardObserverMap.set(card, entry);
  }
  entry.count += 1;

  let cleaned = false;
  return () => {
    if (cleaned) return;
    cleaned = true;
    const current = smoothCardObserverMap.get(card);
    if (!current) return;
    current.count -= 1;
    if (current.count <= 0) {
      current.disconnect();
    }
  };
}

function collectFollowingSiblings(slotEl: HTMLElement): HTMLElement[] {
  const result: HTMLElement[] = [];
  const seen = new Set<HTMLElement>();

  let current: HTMLElement | null = slotEl;
  while (current && current.parentElement) {
    const parent: HTMLElement = current.parentElement;
    if (parent === document.body || parent === document.documentElement) break;

    const parentStyle = window.getComputedStyle(parent);
    const isHorizontalFlex =
      (parentStyle.display === 'flex' || parentStyle.display === 'inline-flex') &&
      !parentStyle.flexDirection.startsWith('column');
    const isGrid = parentStyle.display === 'grid' || parentStyle.display === 'inline-grid';
    const currentTop = current.offsetTop;

    if (!isHorizontalFlex) {
      let sib = current.nextElementSibling as HTMLElement | null;
      while (sib) {
        if (!seen.has(sib) && sib.getAttribute('data-smooth-card-bg') !== 'true') {
          const sibStyle = window.getComputedStyle(sib);
          const inFlow =
            sibStyle.display !== 'none' &&
            sibStyle.position !== 'absolute' &&
            sibStyle.position !== 'fixed';
          // Trong lưới nhiều cột (grid-cols-2/3), chỉ trượt các ô nằm ở hàng bên dưới (offsetTop lớn hơn)
          const isBelowRow = !isGrid || sib.offsetTop > currentTop;
          if (inFlow && isBelowRow) {
            seen.add(sib);
            result.push(sib);
          }
        }
        sib = sib.nextElementSibling as HTMLElement | null;
      }
    }

    if (
      parent.getAttribute('data-smooth-card') === 'true' ||
      parent.getAttribute('role') === 'dialog' ||
      parent.classList.contains('mac-scroll-clean') ||
      parent.tagName === 'MAIN'
    ) {
      break;
    }
    current = parent;
  }

  return result;
}

function flushFieldErrorBatch(): void {
  errorBatchScheduled = false;
  if (pendingErrorBatch.length === 0) return;

  const entries = pendingErrorBatch.splice(0, pendingErrorBatch.length);
  const activeEntries: PendingErrorEntry[] = [];
  for (const entry of entries) {
    if (entry.slotEl.closest('[data-state="closed"], [data-state="closing"]')) {
      if (!entry.isOpen) entry.onExitDone?.();
      continue;
    }
    activeEntries.push(entry);
  }
  if (activeEntries.length === 0) return;

  const reduced = prefersReducedMotion();
  const isStaticLevel0 =
    typeof document !== 'undefined' &&
    document.documentElement.getAttribute('data-ui-level') === '0';

  if (reduced) {
    const reducedMs = docTokenMs('--duration-reduced', 120);
    for (const entry of activeEntries) {
      const card = entry.slotEl.closest<HTMLElement>('[data-smooth-card="true"]');
      if (card) {
        smoothCardMetaMap.set(card, {
          settledH: card.getBoundingClientRect().height || card.offsetHeight,
          settledTop: card.getBoundingClientRect().top,
        });
      }
      if (entry.isOpen && entry.contentEl && !isStaticLevel0 && typeof entry.contentEl.animate === 'function') {
        cancelActiveAnim(entry.contentEl);
        const reducedEase = docTokenCss('--ease-out', FALLBACK_FADE_EASE);
        const anim = entry.contentEl.animate([{ opacity: 0 }, { opacity: 1 }], {
          duration: reducedMs,
          easing: reducedEase,
        });
        activeElementAnimMap.set(entry.contentEl, anim);
        void anim.finished.catch(() => undefined).finally(() => {
          if (activeElementAnimMap.get(entry.contentEl!) === anim) {
            activeElementAnimMap.delete(entry.contentEl!);
          }
        });
      }
      if (!entry.isOpen) {
        entry.onExitDone?.();
      }
    }
    return;
  }

  const openMs = docTokenMs('--duration-field-error-open', 210);
  const closeMs = docTokenMs('--duration-field-error-close', 165);
  const ease = docTokenCss('--ease-out', FALLBACK_FADE_EASE);
  const hasOpen = activeEntries.some((e) => e.isOpen);
  const duration = hasOpen ? openMs : closeMs;

  const siblingDyMap = new Map<HTMLElement, number>();
  const cardDeltaMap = new Map<HTMLElement, number>();

  for (const entry of activeEntries) {
    const siblings = collectFollowingSiblings(entry.slotEl);
    for (const sib of siblings) {
      // Mở (+deltaH): phần tử dưới bắt đầu từ vị trí cũ (-deltaH) rồi trượt về 0
      // Đóng (-deltaH): phần tử dưới bắt đầu từ vị trí cũ (+|deltaH|) rồi trượt lên 0
      siblingDyMap.set(sib, (siblingDyMap.get(sib) ?? 0) - entry.deltaH);
    }

    const card = entry.slotEl.closest<HTMLElement>('[data-smooth-card="true"]');
    if (card) {
      cardDeltaMap.set(card, (cardDeltaMap.get(card) ?? 0) + entry.deltaH);
    }
  }

  // 1. Trượt GPU 100% các phần tử bên dưới (sub-pixel, không reflow layout)
  for (const [el, addedDy] of siblingDyMap.entries()) {
    if (typeof el.animate !== 'function') continue;
    const liveY = readLiveTranslateY(el);
    cancelActiveAnim(el);
    const startY = liveY + addedDy;
    if (Math.abs(startY) < 0.5) continue;

    const anim = el.animate(
      [
        { transform: `translate3d(0, ${startY.toFixed(2)}px, 0)` },
        { transform: 'translate3d(0, 0, 0)' },
      ],
      { duration, easing: ease },
    );
    activeElementAnimMap.set(el, anim);
    void anim.finished.catch(() => undefined).finally(() => {
      if (activeElementAnimMap.get(el) === anim) {
        activeElementAnimMap.delete(el);
      }
    });
  }

  // 2. Đồng bộ thẻ nổi (`data-smooth-card`): co giãn nền + bóng 5 lớp trên GPU (`scale3d`) & trượt tâm thẻ (`translate3d`)
  for (const [card, totalDeltaH] of cardDeltaMap.entries()) {
    const bgEl = card.querySelector<HTMLElement>('[data-smooth-card-bg="true"]');
    const nextH = card.offsetHeight;
    const liveCardY = readLiveTranslateY(card);
    const liveScaleY = bgEl ? readLiveScaleY(bgEl) : 1;
    const nextTop = card.getBoundingClientRect().top - liveCardY;

    const prevMeta = smoothCardMetaMap.get(card);
    const prevBaseH = prevMeta ? prevMeta.settledH : Math.max(1, nextH - totalDeltaH);
    const prevVisualH = prevBaseH * liveScaleY;
    const prevVisualTop = prevMeta ? prevMeta.settledTop + liveCardY : nextTop;

    cancelActiveAnim(card);
    if (bgEl) cancelActiveAnim(bgEl);

    smoothCardMetaMap.set(card, { settledH: nextH, settledTop: nextTop });

    if (bgEl && nextH > 0 && Math.abs(prevVisualH - nextH) >= 0.5 && typeof bgEl.animate === 'function') {
      bgEl.style.transformOrigin = 'top center';
      const startScaleY = Math.max(0.5, prevVisualH / nextH);
      const bgAnim = bgEl.animate(
        [
          { transform: `scale3d(1, ${startScaleY.toFixed(5)}, 1)` },
          { transform: 'scale3d(1, 1, 1)' },
        ],
        { duration, easing: ease },
      );
      activeElementAnimMap.set(bgEl, bgAnim);
      void bgAnim.finished.catch(() => undefined).finally(() => {
        if (activeElementAnimMap.get(bgEl) === bgAnim) {
          activeElementAnimMap.delete(bgEl);
        }
      });
    }

    const startTopDy = prevVisualTop - nextTop;
    if (Math.abs(startTopDy) >= 0.5 && typeof card.animate === 'function') {
      const cardAnim = card.animate(
        [
          { transform: `translate3d(0, ${startTopDy.toFixed(2)}px, 0)` },
          { transform: 'translate3d(0, 0, 0)' },
        ],
        { duration, easing: ease },
      );
      activeElementAnimMap.set(card, cardAnim);
      void cardAnim.finished.catch(() => undefined).finally(() => {
        if (activeElementAnimMap.get(card) === cardAnim) {
          activeElementAnimMap.delete(card);
        }
      });
    }
  }

  // 3. Hiện/ẩn mượt nội dung dòng lỗi hoặc banner lỗi trên GPU
  for (const entry of activeEntries) {
    if (entry.isOpen && entry.contentEl && typeof entry.contentEl.animate === 'function') {
      const el = entry.contentEl;
      cancelActiveAnim(el);
      const keyframes: Keyframe[] = entry.clipReveal
        ? [
            {
              opacity: 0,
              transform: 'translate3d(0, -6px, 0)',
              clipPath: `inset(-${CONTENT_CLIP_BLEED_PX}px -${CONTENT_CLIP_BLEED_PX}px 100% -${CONTENT_CLIP_BLEED_PX}px)`,
            },
            {
              opacity: 1,
              transform: 'translate3d(0, 0, 0)',
              clipPath: buildContentClipPath(0),
            },
          ]
        : [
            { opacity: 0, transform: 'translate3d(0, -5px, 0)' },
            { opacity: 1, transform: 'translate3d(0, 0, 0)' },
          ];
      const anim = el.animate(keyframes, { duration: openMs, easing: ease });
      activeElementAnimMap.set(el, anim);
      void anim.finished.catch(() => undefined).finally(() => {
        if (activeElementAnimMap.get(el) === anim) {
          activeElementAnimMap.delete(el);
        }
      });
    } else if (!entry.isOpen && entry.exitEl && typeof entry.exitEl.animate === 'function') {
      const el = entry.exitEl;
      cancelActiveAnim(el);
      const exitDuration = Math.round(closeMs * 0.72);
      const keyframes: Keyframe[] = entry.clipReveal
        ? [
            {
              opacity: 1,
              transform: 'translate3d(0, 0, 0)',
              clipPath: buildContentClipPath(0),
            },
            {
              opacity: 0,
              transform: 'translate3d(0, -4px, 0)',
              clipPath: `inset(-${CONTENT_CLIP_BLEED_PX}px -${CONTENT_CLIP_BLEED_PX}px 100% -${CONTENT_CLIP_BLEED_PX}px)`,
            },
          ]
        : [
            { opacity: 1, transform: 'translate3d(0, 0, 0)' },
            { opacity: 0, transform: 'translate3d(0, -4px, 0)' },
          ];
      const anim = el.animate(keyframes, {
        duration: exitDuration,
        easing: ease,
        fill: 'forwards',
      });
      activeElementAnimMap.set(el, anim);
      void anim.finished
        .then(() => {
          if (activeElementAnimMap.get(el) === anim) {
            activeElementAnimMap.delete(el);
          }
          entry.onExitDone?.();
        })
        .catch(() => {
          // Bị ngắt bởi lần mở lại ngay giữa chừng — không xóa trạng thái mới
        });
    } else if (!entry.isOpen) {
      entry.onExitDone?.();
    }
  }
}

export function scheduleFieldErrorFlip(entry: PendingErrorEntry): void {
  if (typeof window === 'undefined') return;
  pendingErrorBatch.push(entry);
  if (!errorBatchScheduled) {
    errorBatchScheduled = true;
    queueMicrotask(flushFieldErrorBatch);
  }
}

/* ============================================================================
 * GPU-composited WAAPI FLIP Disclosure Engine — MacFluidDisclosure & MacFluidSwap
 * - Chuẩn chuyển cảnh bung/thu mượt kiểu Telegram Settings / macOS 27.
 * - 100% GPU compositor (`clip-path`, `transform: translate3d`, `opacity`):
 *   KHÔNG BAO GIỜ animate `height`, `grid-template-rows`, `margin`, hay `padding`.
 * - Deferred-unmount khi đóng để nền thẻ & bo góc co gọn theo đúng đường cong của các khối
 *   bên dưới trượt lên, rồi tháo DOM & hủy `fill: 'forwards'` trong cùng 1 nhịp `useLayoutEffect`
 *   → 0.00px nhảy khung, 0 chớp nền, ngắt ngược giữa nhịp hoàn toàn tự nhiên.
 * ============================================================================ */

const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect;

const DISCLOSURE_CARD_SELECTOR = '[data-disclosure-card="true"], [data-smooth-card="true"]';

function findEnclosingDisclosureCard(el: HTMLElement): HTMLElement | null {
  return el.closest<HTMLElement>(DISCLOSURE_CARD_SELECTOR);
}

function isCenteredDisclosureCard(card: HTMLElement): boolean {
  if (card.getAttribute('data-disclosure-centered') === 'true') return true;
  if (card.getAttribute('data-smooth-card') === 'true') {
    if (typeof window === 'undefined') return true;
    return card.offsetHeight < window.innerHeight - 48;
  }
  return false;
}

interface GridRowRef {
  grid: HTMLElement;
  rowTop: number;
  cells: HTMLElement[];
}

function measureIntrinsicCellHeight(cell: HTMLElement): number {
  if (typeof window === 'undefined') return cell.offsetHeight;
  const cs = window.getComputedStyle(cell);
  const padTop = Number.parseFloat(cs.paddingTop) || 0;
  const padBottom = Number.parseFloat(cs.paddingBottom) || 0;
  const borderTop = Number.parseFloat(cs.borderTopWidth) || 0;
  const borderBottom = Number.parseFloat(cs.borderBottomWidth) || 0;
  const cellRect = cell.getBoundingClientRect();
  const cellLiveY = readLiveTranslateY(cell);
  const cellLayoutTop = cellRect.top - cellLiveY;
  let maxBottom = cellLayoutTop + borderTop + padTop;
  let foundChild = false;

  for (let i = 0; i < cell.children.length; i += 1) {
    const ch = cell.children[i] as HTMLElement;
    const chStyle = window.getComputedStyle(ch);
    if (
      chStyle.display === 'none' ||
      chStyle.position === 'absolute' ||
      chStyle.position === 'fixed'
    ) {
      continue;
    }
    const r = ch.getBoundingClientRect();
    if (r.height <= 0.5) continue;
    const mb = Number.parseFloat(chStyle.marginBottom) || 0;
    const liveY = readLiveTranslateY(ch);
    const layoutBottom = r.bottom - liveY + mb;
    if (layoutBottom > maxBottom) {
      maxBottom = layoutBottom;
    }
    foundChild = true;
  }

  if (!foundChild) return cell.offsetHeight;
  const contentH = maxBottom - cellLayoutTop + padBottom + borderBottom;
  return Math.max(0, Math.min(cell.offsetHeight, contentH));
}

function findEnclosingMultiColGridRow(
  slotEl: HTMLElement,
  stopAt: HTMLElement | null,
): { row: GridRowRef; cell: HTMLElement } | null {
  if (typeof window === 'undefined') return null;
  let node: HTMLElement | null = slotEl;
  while (node && node.parentElement && node !== stopAt) {
    const parent: HTMLElement = node.parentElement;
    if (parent === document.body || parent === document.documentElement) break;
    const ps = window.getComputedStyle(parent);
    if (ps.display === 'grid' || ps.display === 'inline-grid') {
      const cellTop = node.offsetTop;
      const cells: HTMLElement[] = [];
      for (let i = 0; i < parent.children.length; i += 1) {
        const ch = parent.children[i] as HTMLElement;
        const cs = window.getComputedStyle(ch);
        if (cs.display === 'none' || cs.position === 'absolute' || cs.position === 'fixed') {
          continue;
        }
        if (Math.abs(ch.offsetTop - cellTop) <= 2) {
          cells.push(ch);
        }
      }
      if (cells.length > 1) {
        return {
          row: { grid: parent, rowTop: cellTop, cells },
          cell: node,
        };
      }
    }
    if (
      parent === stopAt ||
      parent.getAttribute('data-disclosure-card') === 'true' ||
      parent.getAttribute('data-smooth-card') === 'true' ||
      parent.getAttribute('role') === 'dialog' ||
      parent.classList.contains('mac-scroll-clean') ||
      parent.tagName === 'MAIN'
    ) {
      break;
    }
    node = parent;
  }
  return null;
}

interface PendingDisclosureOp {
  kind: 'open' | 'close' | 'resize';
  freshMount: boolean;
  slotEl: HTMLElement;
  contentEl: HTMLElement;
  h: number;
  clipRadius: string;
  durationPreset?: 'disclosure' | 'field-error';
  openDurationMs?: number;
  closeDurationMs?: number;
  onCloseDone?: () => void;
}

const activeClosingSlotHeights = new Map<HTMLElement, number>();
const closingHoldRefs = new Map<HTMLElement, Set<HTMLElement>>();
const closingCardHoldRefs = new Map<HTMLElement, Set<HTMLElement>>();
const activeCardClipAnimMap = new WeakMap<HTMLElement, Animation>();
const activeCardAnimMetaMap = new WeakMap<HTMLElement, { baseH: number }>();
const activeCardCenterAnimMap = new WeakMap<HTMLElement, Animation>();
const activeCardMinHeightSeqMap = new WeakMap<HTMLElement, number>();
const activeCardHeldExternalSibsMap = new WeakMap<HTMLElement, Set<HTMLElement>>();
const contentAnimsMap = new WeakMap<HTMLElement, Animation[]>();
const pendingDisclosureOps: PendingDisclosureOp[] = [];
let disclosureBatchScheduled = false;

function cancelCardClipAnim(el: HTMLElement) {
  const prev = activeCardClipAnimMap.get(el);
  if (prev) {
    try {
      prev.cancel();
    } catch {
      // Ignore detached animations
    }
    activeCardClipAnimMap.delete(el);
  }
  activeCardAnimMetaMap.delete(el);
  const prevCenter = activeCardCenterAnimMap.get(el);
  if (prevCenter) {
    try {
      prevCenter.cancel();
    } catch {
      // Ignore detached animations
    }
    activeCardCenterAnimMap.delete(el);
  }
  if (activeCardMinHeightSeqMap.has(el)) {
    activeCardMinHeightSeqMap.set(el, (activeCardMinHeightSeqMap.get(el) ?? 0) + 1);
    el.style.minHeight = '';
  }
  const heldExternalSibs = activeCardHeldExternalSibsMap.get(el);
  if (heldExternalSibs) {
    activeCardHeldExternalSibsMap.delete(el);
    for (const sib of heldExternalSibs) {
      cancelActiveAnim(sib);
    }
  }
}

function cancelContentAnims(el: HTMLElement) {
  const anims = contentAnimsMap.get(el);
  if (!anims) return;
  for (const a of anims) {
    try {
      a.cancel();
    } catch {
      // Ignore detached animations
    }
  }
  contentAnimsMap.delete(el);
}

function readElementCornerRadius(el: HTMLElement, fallback: string): string {
  if (typeof window === 'undefined') return fallback;
  const cs = window.getComputedStyle(el);
  const tl = cs.borderTopLeftRadius;
  const tr = cs.borderTopRightRadius;
  const br = cs.borderBottomRightRadius;
  const bl = cs.borderBottomLeftRadius;
  if (!tl && !tr && !br && !bl) return fallback;
  return `${tl || '0px'} ${tr || '0px'} ${br || '0px'} ${bl || '0px'}`;
}

function isStaticLevelZero(): boolean {
  return (
    typeof document !== 'undefined' &&
    document.documentElement.getAttribute('data-ui-level') === '0'
  );
}

function releaseClosingHoldsForSlot(slotEl: HTMLElement): void {
  activeClosingSlotHeights.delete(slotEl);

  const heldSibs = closingHoldRefs.get(slotEl);
  if (heldSibs) {
    closingHoldRefs.delete(slotEl);
    for (const target of heldSibs) {
      // Chỉ hủy hold transform khi không còn slot đóng nào khác đang giữ chính target này
      let stillHeldByOther = false;
      for (const otherSet of closingHoldRefs.values()) {
        if (otherSet.has(target)) {
          stillHeldByOther = true;
          break;
        }
      }
      if (!stillHeldByOther) {
        cancelActiveAnim(target);
      }
    }
  }

  const heldCards = closingCardHoldRefs.get(slotEl);
  if (heldCards) {
    closingCardHoldRefs.delete(slotEl);
    for (const card of heldCards) {
      let stillHeldByOther = false;
      for (const otherSet of closingCardHoldRefs.values()) {
        if (otherSet.has(card)) {
          stillHeldByOther = true;
          break;
        }
      }
      if (!stillHeldByOther) {
        cancelCardClipAnim(card);
      }
    }
  }
}

function flushDisclosureBatch(): void {
  disclosureBatchScheduled = false;
  if (pendingDisclosureOps.length === 0) return;

  const rawOps = pendingDisclosureOps.splice(0, pendingDisclosureOps.length);
  // Bỏ qua hiệu ứng bung/thu nếu phần tử nằm trong hộp thoại / ngăn trượt đang đóng
  // (tránh WAAPI transform đè lên nhịp thu gọn thoát [data-state="closed"] gây giật bật ngược)
  const ops: PendingDisclosureOp[] = [];
  for (const op of rawOps) {
    if (op.slotEl.closest('[data-state="closed"], [data-state="closing"]')) {
      releaseClosingHoldsForSlot(op.slotEl);
      if (op.kind === 'close') {
        op.onCloseDone?.();
      }
      continue;
    }
    ops.push(op);
  }
  if (ops.length === 0) return;

  const reduced = prefersReducedMotion();
  const staticZero = isStaticLevelZero();

  if (reduced) {
    const reducedInMs = docTokenMs('--duration-reduced-in', 140);
    const reducedEase = docTokenCss('--ease-soft-fade', FALLBACK_SOFT_FADE_EASE);
    for (const op of ops) {
      if (op.kind === 'open') {
        releaseClosingHoldsForSlot(op.slotEl);
        if (!staticZero && typeof op.contentEl.animate === 'function') {
          cancelContentAnims(op.contentEl);
          const a = op.contentEl.animate([{ opacity: 0 }, { opacity: 1 }], {
            duration: reducedInMs,
            easing: reducedEase,
          });
          contentAnimsMap.set(op.contentEl, [a]);
          void a.finished.catch(() => undefined).finally(() => {
            if (contentAnimsMap.get(op.contentEl)?.[0] === a) {
              contentAnimsMap.delete(op.contentEl);
            }
          });
        }
      } else if (op.kind === 'close') {
        releaseClosingHoldsForSlot(op.slotEl);
        op.onCloseDone?.();
      }
    }
    return;
  }

  const isFieldErrorBatch = ops.every((op) => op.durationPreset === 'field-error');
  const defaultOpenMs = isFieldErrorBatch
    ? docTokenMs('--duration-field-error-open', 210)
    : docTokenMs('--duration-disclosure-open', 240);
  const defaultCloseMs = isFieldErrorBatch
    ? docTokenMs('--duration-field-error-close', 165)
    : docTokenMs('--duration-disclosure-close', 195);
  const modalMs = docTokenMs('--duration-modal', 320);
  // Đồng bộ đường cong hãm êm (--ease-panel / --ease-out) cho cả nhịp mở lẫn nhịp thu bố cục tại chỗ
  // (không dùng --ease-panel-out vốn khựng đầu và vút mạnh dành riêng cho lớp phủ rời màn hình)
  const easeOpen = isFieldErrorBatch
    ? docTokenCss('--ease-out', FALLBACK_FADE_EASE)
    : docTokenCss('--ease-panel', FALLBACK_PANEL_EASE);
  const easeSoftFade = docTokenCss('--ease-soft-fade', FALLBACK_SOFT_FADE_EASE);

  // Cập nhật bản đồ các slot đang đóng trước khi tính toán vector cho mọi sibling & card
  const openOps: PendingDisclosureOp[] = [];
  const closeOps: PendingDisclosureOp[] = [];
  const resizeOps: PendingDisclosureOp[] = [];

  for (const op of ops) {
    if (op.kind === 'open') {
      activeClosingSlotHeights.delete(op.slotEl);
      closingHoldRefs.delete(op.slotEl);
      closingCardHoldRefs.delete(op.slotEl);
      openOps.push(op);
    } else if (op.kind === 'close') {
      activeClosingSlotHeights.set(op.slotEl, op.h);
      closeOps.push(op);
    } else {
      resizeOps.push(op);
    }
  }

  const hasExpand =
    openOps.length > 0 || resizeOps.some((op) => op.h > 0);
  const maxDisclosureDelta = isFieldErrorBatch
    ? 0
    : ops.reduce((acc, op) => Math.max(acc, Math.abs(op.h)), 0);
  const autoLargeMs = !isFieldErrorBatch && maxDisclosureDelta > 80 ? modalMs : null;
  const openMs =
    openOps[0]?.openDurationMs ??
    resizeOps.find((op) => op.h > 0)?.openDurationMs ??
    autoLargeMs ??
    defaultOpenMs;
  const closeMs =
    closeOps[0]?.closeDurationMs ??
    resizeOps.find((op) => op.h < 0)?.closeDurationMs ??
    autoLargeMs ??
    defaultCloseMs;
  const sharedDuration = hasExpand ? openMs : closeMs;
  const sharedEase = easeOpen;

  // Thu thập toàn bộ sibling & card bị ảnh hưởng, có khử cộng dồn lặp cho các ô nằm cùng hàng CSS Grid nhiều cột
  const affectedSiblings = new Set<HTMLElement>();
  const affectedCards = new Set<HTMLElement>();

  const slotAddedDeltaMap = new Map<HTMLElement, number>();
  for (const op of openOps) {
    if (op.freshMount) {
      slotAddedDeltaMap.set(op.slotEl, (slotAddedDeltaMap.get(op.slotEl) ?? 0) + op.h);
    }
  }
  for (const op of resizeOps) {
    slotAddedDeltaMap.set(op.slotEl, (slotAddedDeltaMap.get(op.slotEl) ?? 0) + op.h);
  }

  // Ghi nhận các slot ảnh hưởng tới từng sibling và từng card
  const sibBatchSlots = new Map<HTMLElement, Set<HTMLElement>>();
  const cardBatchSlots = new Map<HTMLElement, Set<HTMLElement>>();

  for (const op of ops) {
    const sibs = collectFollowingSiblings(op.slotEl);
    for (const sib of sibs) {
      affectedSiblings.add(sib);
      const set = sibBatchSlots.get(sib) ?? new Set<HTMLElement>();
      set.add(op.slotEl);
      sibBatchSlots.set(sib, set);
    }
    const card = findEnclosingDisclosureCard(op.slotEl);
    if (card) {
      affectedCards.add(card);
      const set = cardBatchSlots.get(card) ?? new Set<HTMLElement>();
      set.add(op.slotEl);
      cardBatchSlots.set(card, set);
    }
  }

  const closingSlotsAffectingSib = new Map<HTMLElement, HTMLElement[]>();
  const closingSlotsAffectingCard = new Map<HTMLElement, HTMLElement[]>();

  for (const closingSlot of activeClosingSlotHeights.keys()) {
    const sibs = collectFollowingSiblings(closingSlot);
    for (const sib of sibs) {
      if (!affectedSiblings.has(sib)) continue;
      const list = closingSlotsAffectingSib.get(sib) ?? [];
      list.push(closingSlot);
      closingSlotsAffectingSib.set(sib, list);
    }
    const card = findEnclosingDisclosureCard(closingSlot);
    if (card && affectedCards.has(card)) {
      const list = closingSlotsAffectingCard.get(card) ?? [];
      list.push(closingSlot);
      closingSlotsAffectingCard.set(card, list);
    }
  }

  // Bộ đệm chiều cao thực của từng ô lưới để dùng lại giữa mọi sibling & card trong cùng 1 batch
  const intrinsicCellHeightCache = new WeakMap<HTMLElement, number>();
  const getCellIntrinsicH = (cell: HTMLElement): number => {
    const cached = intrinsicCellHeightCache.get(cell);
    if (cached !== undefined) return cached;
    const h = measureIntrinsicCellHeight(cell);
    intrinsicCellHeightCache.set(cell, h);
    return h;
  };

  /**
   * Tính chính xác tổng biến thiên chiều cao (addedDeltaH, closingH) tác động lên 1 mục tiêu (sibling hoặc card):
   * - Với các slot nằm đơn cột (hoặc sibling nằm bên trong chính ô lưới đó): cộng trực tiếp.
   * - Với các slot nằm cùng 1 hàng CSS Grid nhiều cột (grid-cols-2/3): lấy hiệu theo max(chiều cao các ô cùng hàng)
   *   để khi 2 trường cùng hàng báo lỗi/xóa lỗi song song không bị cộng gấp đôi gây giật khung.
   */
  const computeTargetDeltas = (
    target: HTMLElement,
    isCardTarget: boolean,
    batchSlots: Iterable<HTMLElement>,
    closingSlots: Iterable<HTMLElement>,
  ): { addedDeltaH: number; closingH: number } => {
    let directAdded = 0;
    let directClosing = 0;

    // Nhóm các hàng grid nhiều cột liên quan: key = Grid -> rowTop -> { cells, cellAdded, cellClosing }
    const gridRows = new Map<
      HTMLElement,
      Map<
        number,
        {
          cells: HTMLElement[];
          cellAdded: Map<HTMLElement, number>;
          cellClosing: Map<HTMLElement, number>;
        }
      >
    >();

    const getOrCreateRow = (row: GridRowRef) => {
      let byTop = gridRows.get(row.grid);
      if (!byTop) {
        byTop = new Map();
        gridRows.set(row.grid, byTop);
      }
      // Ghép theo cùng hàng nếu chênh lệch ≤ 2px
      for (const [existingTop, entry] of byTop.entries()) {
        if (Math.abs(existingTop - row.rowTop) <= 2) {
          return entry;
        }
      }
      const created = {
        cells: row.cells,
        cellAdded: new Map<HTMLElement, number>(),
        cellClosing: new Map<HTMLElement, number>(),
      };
      byTop.set(row.rowTop, created);
      return created;
    };

    const allInvolvedSlots = new Set<HTMLElement>();
    for (const s of batchSlots) allInvolvedSlots.add(s);
    for (const s of closingSlots) allInvolvedSlots.add(s);

    const stopAt = isCardTarget ? target : null;

    for (const slotEl of allInvolvedSlots) {
      // Bỏ qua slot con nằm lồng bên trong một slot cha đang mở/đóng cùng batch (ví dụ InlineFieldError trong MacFluidDisclosure)
      // để tránh cộng lặp chiều cao gây giật bật 2 nhịp cho thẻ cha và các sibling ngoài slot cha
      let nestedInOuterSlot = false;
      for (const otherSlot of allInvolvedSlots) {
        if (otherSlot === slotEl) continue;
        if (otherSlot.contains(slotEl) && !otherSlot.contains(target)) {
          nestedInOuterSlot = true;
          break;
        }
      }
      if (nestedInOuterSlot) continue;

      const added = slotAddedDeltaMap.get(slotEl) ?? 0;
      const closing = activeClosingSlotHeights.get(slotEl) ?? 0;
      if (Math.abs(added) < 0.01 && closing < 0.01) continue;

      const gridMatch = findEnclosingMultiColGridRow(slotEl, stopAt);
      // Nếu mục tiêu là sibling nằm ngay bên trong cùng ô grid thì cộng trực tiếp
      if (!gridMatch || (!isCardTarget && gridMatch.cell.contains(target))) {
        directAdded += added;
        directClosing += closing;
        continue;
      }

      const rowEntry = getOrCreateRow(gridMatch.row);
      if (Math.abs(added) >= 0.01) {
        rowEntry.cellAdded.set(
          gridMatch.cell,
          (rowEntry.cellAdded.get(gridMatch.cell) ?? 0) + added,
        );
      }
      if (closing >= 0.01) {
        rowEntry.cellClosing.set(
          gridMatch.cell,
          (rowEntry.cellClosing.get(gridMatch.cell) ?? 0) + closing,
        );
      }
    }

    let gridAdded = 0;
    let gridClosing = 0;
    for (const byTop of gridRows.values()) {
      for (const rowEntry of byTop.values()) {
        let curRowH = 0;
        let prevRowH = 0;
        let targetRowH = 0;
        for (const cell of rowEntry.cells) {
          const curH = getCellIntrinsicH(cell);
          const cAdd = rowEntry.cellAdded.get(cell) ?? 0;
          const cClose = rowEntry.cellClosing.get(cell) ?? 0;
          const prevH = Math.max(0, curH - cAdd);
          const targetH = Math.max(0, curH - cClose);
          if (curH > curRowH) curRowH = curH;
          if (prevH > prevRowH) prevRowH = prevH;
          if (targetH > targetRowH) targetRowH = targetH;
        }
        gridAdded += curRowH - prevRowH;
        gridClosing += Math.max(0, curRowH - targetRowH);
      }
    }

    return {
      addedDeltaH: directAdded + gridAdded,
      closingH: directClosing + gridClosing,
    };
  };

  const batchCloseAnims: Animation[] = [];

  // Xác định trước các thẻ cha cần giữ `minHeight` khi resize thu ngắn (không có bgEl riêng)
  // để các sibling nằm NGOÀI thẻ cha trượt đồng bộ với `minHeight` rồi gỡ cùng 1 nhịp, tránh giật 2 nhịp.
  const cardResizeShrinkHoldMap = new Map<HTMLElement, number>();
  for (const card of affectedCards) {
    const bgEl = card.querySelector<HTMLElement>(':scope > [data-smooth-card-bg="true"]');
    if (bgEl) continue;
    const { addedDeltaH } = computeTargetDeltas(
      card,
      true,
      cardBatchSlots.get(card) ?? [],
      closingSlotsAffectingCard.get(card) ?? [],
    );
    if (addedDeltaH < -0.5) {
      cardResizeShrinkHoldMap.set(card, -addedDeltaH);
    }
  }

  // 1. Trượt GPU 100% các sibling bên dưới
  for (const sib of affectedSiblings) {
    if (typeof sib.animate !== 'function') continue;
    const liveY = readLiveTranslateY(sib);
    cancelActiveAnim(sib);

    const { addedDeltaH, closingH } = computeTargetDeltas(
      sib,
      false,
      sibBatchSlots.get(sib) ?? [],
      closingSlotsAffectingSib.get(sib) ?? [],
    );

    // Nếu sibling nằm NGOÀI một thẻ cha sắp giữ `minHeight` (+shrinkPx), trừ phần giữ layout đó khỏi startY
    // và trượt mượt lên -shrinkPx (fill: 'forwards') cho đến khi thẻ cha gỡ minHeight đồng thời.
    let heldShrinkPx = 0;
    const holdingCardsForSib: HTMLElement[] = [];
    for (const [card, shrinkPx] of cardResizeShrinkHoldMap.entries()) {
      if (!card.contains(sib)) {
        const cardSlots = cardBatchSlots.get(card);
        const sibSlots = sibBatchSlots.get(sib);
        let sharesSlot = false;
        if (cardSlots && sibSlots) {
          for (const s of cardSlots) {
            if (sibSlots.has(s)) {
              sharesSlot = true;
              break;
            }
          }
        }
        if (sharesSlot) {
          heldShrinkPx += shrinkPx;
          holdingCardsForSib.push(card);
        }
      }
    }

    const endY = -closingH - heldShrinkPx;
    const startY = liveY - (addedDeltaH + heldShrinkPx);

    if (Math.abs(startY - endY) < 0.5 && Math.abs(endY) < 0.5) continue;

    const needsHold = Math.abs(endY) >= 0.5;
    const anim = sib.animate(
      [
        { transform: `translate3d(0, ${startY.toFixed(2)}px, 0)` },
        { transform: `translate3d(0, ${endY.toFixed(2)}px, 0)` },
      ],
      {
        duration: sharedDuration,
        easing: sharedEase,
        fill: needsHold ? 'forwards' : 'none',
      },
    );
    activeElementAnimMap.set(sib, anim);

    if (holdingCardsForSib.length > 0) {
      for (const card of holdingCardsForSib) {
        const set = activeCardHeldExternalSibsMap.get(card) ?? new Set<HTMLElement>();
        set.add(sib);
        activeCardHeldExternalSibsMap.set(card, set);
      }
    }

    if (Math.abs(closingH) >= 0.5) {
      for (const closingSlot of closingSlotsAffectingSib.get(sib) ?? []) {
        const set = closingHoldRefs.get(closingSlot) ?? new Set<HTMLElement>();
        set.add(sib);
        closingHoldRefs.set(closingSlot, set);
      }
      batchCloseAnims.push(anim);
    } else if (!needsHold) {
      void anim.finished.catch(() => undefined).finally(() => {
        if (activeElementAnimMap.get(sib) === anim) {
          activeElementAnimMap.delete(sib);
        }
      });
    }
  }

  // 2. Đồng bộ mép dưới thẻ cha (`data-disclosure-card="true"` hoặc `data-smooth-card="true"`):
  // - Nếu thẻ tách lớp nền riêng (`> [data-smooth-card-bg="true"]`), co giãn nền bằng `scale3d` GPU để giữ trọn 4-5 lớp bóng đổ & bo góc superellipse không bị `clip-path` cắt bóng hay chớp góc.
  // - Ngược lại dùng `clip-path: inset(...)` bo góc chuẩn (kênh độc lập với transform).
  // - Với thẻ/hộp thoại căn giữa (`data-disclosure-centered="true"` hoặc `data-smooth-card="true"`), cộng thêm bù tâm `translate3d(0, clipB/2, 0)` để bung/thu đối xứng theo tâm màn hình, 0.00px nhảy.
  for (const card of affectedCards) {
    if (typeof card.animate !== 'function') continue;
    const isCenteredCard = isCenteredDisclosureCard(card);
    const bgEl = card.querySelector<HTMLElement>(':scope > [data-smooth-card-bg="true"]');
    const { addedDeltaH, closingH } = computeTargetDeltas(
      card,
      true,
      cardBatchSlots.get(card) ?? [],
      closingSlotsAffectingCard.get(card) ?? [],
    );
    const cardH = card.offsetHeight || card.getBoundingClientRect().height;
    const liveScaleY = bgEl ? readLiveScaleY(bgEl) : 1;
    const liveClipB = bgEl ? 0 : (readLiveClipBottomPx(card) ?? 0);
    const liveCenterY = isCenteredCard ? readLiveTranslateY(card) : 0;
    cancelCardClipAnim(card);

    const endClipB = Math.max(0, closingH);
    const needsHold = endClipB >= 0.5;
    let anim: Animation | null = null;
    let centerAnim: Animation | null = null;

    if (bgEl && cardH > 0 && typeof bgEl.animate === 'function') {
      const prevBaseH = Math.max(1, cardH - addedDeltaH);
      const prevVisualH = prevBaseH * liveScaleY;
      const targetVisualH = Math.max(1, cardH - endClipB);
      if (Math.abs(prevVisualH - targetVisualH) >= 0.5 || needsHold) {
        const startScaleY = Math.max(0.5, prevVisualH / cardH);
        const endScaleY = Math.max(0.5, targetVisualH / cardH);
        bgEl.style.transformOrigin = 'top center';
        anim = bgEl.animate(
          [
            { transform: `scale3d(1, ${startScaleY.toFixed(5)}, 1)` },
            { transform: `scale3d(1, ${endScaleY.toFixed(5)}, 1)` },
          ],
          {
            duration: sharedDuration,
            easing: sharedEase,
            fill: needsHold ? 'forwards' : 'none',
          },
        );
      }
    } else if (cardH > 0) {
      const cardRadius = readElementCornerRadius(card, '18px');
      if (addedDeltaH < -0.5) {
        // Thẻ vừa thu ngắn tức thì do resize trong khi vẫn mở: giữ minHeight tạm rồi kéo clip-path mượt xuống chiều cao mới
        const shrinkPx = -addedDeltaH;
        const heldMinH = Math.ceil(cardH + shrinkPx);
        const nextSeq = (activeCardMinHeightSeqMap.get(card) ?? 0) + 1;
        activeCardMinHeightSeqMap.set(card, nextSeq);
        card.style.minHeight = `${heldMinH}px`;
        const heldH = card.offsetHeight || card.getBoundingClientRect().height;
        const startB = Math.max(0, Math.min(heldH, heldH - (cardH + shrinkPx) + liveClipB));
        const endB = Math.max(0, Math.min(heldH, heldH - cardH + endClipB));
        if (Math.abs(startB - endB) >= 0.5 || needsHold) {
          anim = card.animate(
            [
              { clipPath: `inset(0px 0px ${startB.toFixed(2)}px 0px round ${cardRadius})` },
              { clipPath: `inset(0px 0px ${endB.toFixed(2)}px 0px round ${cardRadius})` },
            ],
            {
              duration: sharedDuration,
              easing: sharedEase,
              fill: 'forwards',
            },
          );
          if (!needsHold) {
            const tracked = anim;
            void tracked.finished.catch(() => undefined).finally(() => {
              if (activeCardMinHeightSeqMap.get(card) !== nextSeq) return;
              card.style.minHeight = '';
              try {
                tracked.cancel();
              } catch {
                // Ignore detached animations
              }
              if (activeCardClipAnimMap.get(card) === tracked) {
                activeCardClipAnimMap.delete(card);
                activeCardAnimMetaMap.delete(card);
              }
              const heldSibs = activeCardHeldExternalSibsMap.get(card);
              if (heldSibs) {
                activeCardHeldExternalSibsMap.delete(card);
                for (const s of heldSibs) {
                  cancelActiveAnim(s);
                }
              }
            });
          }
        } else {
          card.style.minHeight = '';
        }
      } else {
        const startClipB = Math.max(0, liveClipB + addedDeltaH);
        if (Math.abs(startClipB - endClipB) >= 0.5 || needsHold) {
          anim = card.animate(
            [
              { clipPath: `inset(0px 0px ${startClipB.toFixed(2)}px 0px round ${cardRadius})` },
              { clipPath: `inset(0px 0px ${endClipB.toFixed(2)}px 0px round ${cardRadius})` },
            ],
            {
              duration: sharedDuration,
              easing: sharedEase,
              fill: needsHold ? 'forwards' : 'none',
            },
          );
        }
      }
    }

    if (!anim) continue;
    activeCardClipAnimMap.set(card, anim);
    activeCardAnimMetaMap.set(card, {
      baseH: card.getBoundingClientRect().height || card.offsetHeight,
    });

    if (isCenteredCard) {
      const startCenterY = liveCenterY + addedDeltaH / 2;
      const endCenterY = endClipB / 2;
      if (Math.abs(startCenterY - endCenterY) >= 0.25 || Math.abs(endCenterY) >= 0.25) {
        centerAnim = card.animate(
          [
            { transform: `translate3d(0, ${startCenterY.toFixed(2)}px, 0)` },
            { transform: `translate3d(0, ${endCenterY.toFixed(2)}px, 0)` },
          ],
          {
            duration: sharedDuration,
            easing: sharedEase,
            fill: needsHold ? 'forwards' : 'none',
          },
        );
        activeCardCenterAnimMap.set(card, centerAnim);
      }
    }

    if (needsHold) {
      for (const closingSlot of closingSlotsAffectingCard.get(card) ?? []) {
        const set = closingCardHoldRefs.get(closingSlot) ?? new Set<HTMLElement>();
        set.add(card);
        closingCardHoldRefs.set(closingSlot, set);
      }
      batchCloseAnims.push(anim);
      if (centerAnim) batchCloseAnims.push(centerAnim);
    } else if (!activeCardMinHeightSeqMap.has(card) || card.style.minHeight === '') {
      const trackedAnim = anim;
      void trackedAnim.finished.catch(() => undefined).finally(() => {
        if (activeCardClipAnimMap.get(card) === trackedAnim) {
          activeCardClipAnimMap.delete(card);
          activeCardAnimMetaMap.delete(card);
        }
      });
      if (centerAnim) {
        const trackedCenter = centerAnim;
        void trackedCenter.finished.catch(() => undefined).finally(() => {
          if (activeCardCenterAnimMap.get(card) === trackedCenter) {
            activeCardCenterAnimMap.delete(card);
          }
        });
      }
    }
  }

  // 3. Hiệu ứng bung nội dung (mở)
  for (const op of openOps) {
    const el = op.contentEl;
    if (typeof el.animate !== 'function') continue;

    const isErrorPreset = op.durationPreset === 'field-error';
    const liveClipB = op.freshMount ? op.h : (readLiveClipBottomPx(el) ?? op.h);
    const liveY = op.freshMount ? (isErrorPreset ? -6 : -10) : readLiveTranslateY(el);
    const liveOp = op.freshMount ? 0 : readLiveOpacity(el);
    cancelContentAnims(el);

    const geomAnim = el.animate(
      [
        {
          transform: `translate3d(0, ${liveY.toFixed(2)}px, 0)`,
          clipPath: buildContentClipPath(Math.max(0, liveClipB)),
        },
        {
          transform: 'translate3d(0, 0, 0)',
          clipPath: buildContentClipPath(0),
        },
      ],
      { duration: sharedDuration, easing: easeOpen },
    );
    const fadeAnim = el.animate([{ opacity: liveOp }, { opacity: 1 }], {
      duration: Math.max(110, Math.round(sharedDuration * 0.78)),
      easing: easeSoftFade,
    });
    const pair = [geomAnim, fadeAnim];
    contentAnimsMap.set(el, pair);

    void Promise.all(pair.map((a) => a.finished.catch(() => undefined))).then(() => {
      if (contentAnimsMap.get(el) === pair) {
        contentAnimsMap.delete(el);
      }
    });
  }

  // 3b. Hiệu ứng đổi chiều cao khi nội dung đang mở (ví dụ dòng lỗi đổi 1 dòng ↔ 2 dòng)
  for (const op of resizeOps) {
    const el = op.contentEl;
    if (typeof el.animate !== 'function' || op.h <= 0.5) continue;
    cancelContentAnims(el);
    const anim = el.animate(
      [
        { clipPath: buildContentClipPath(op.h) },
        { clipPath: buildContentClipPath(0) },
      ],
      { duration: sharedDuration, easing: sharedEase },
    );
    contentAnimsMap.set(el, [anim]);
    void anim.finished.catch(() => undefined).finally(() => {
      if (contentAnimsMap.get(el)?.[0] === anim) {
        contentAnimsMap.delete(el);
      }
    });
  }

  // 4. Hiệu ứng thu nội dung (đóng) — khóa đồng bộ với sibling trượt lên
  for (const op of closeOps) {
    const el = op.contentEl;
    if (typeof el.animate !== 'function') {
      releaseClosingHoldsForSlot(op.slotEl);
      op.onCloseDone?.();
      continue;
    }

    const isErrorPreset = op.durationPreset === 'field-error';
    const liveClipB = readLiveClipBottomPx(el) ?? 0;
    const liveY = readLiveTranslateY(el);
    const liveOp = readLiveOpacity(el);
    cancelContentAnims(el);

    const geomAnim = el.animate(
      [
        {
          transform: `translate3d(0, ${liveY.toFixed(2)}px, 0)`,
          clipPath: buildContentClipPath(Math.max(0, liveClipB)),
        },
        {
          transform: `translate3d(0, ${isErrorPreset ? -5 : -8}px, 0)`,
          clipPath: buildContentClipPath(Math.max(0, op.h)),
        },
      ],
      { duration: sharedDuration, easing: sharedEase, fill: 'forwards' },
    );
    const fadeAnim = el.animate([{ opacity: liveOp }, { opacity: 0 }], {
      duration: Math.max(90, Math.round(sharedDuration * 0.72)),
      easing: easeSoftFade,
      fill: 'forwards',
    });
    const pair = [geomAnim, fadeAnim];
    contentAnimsMap.set(el, pair);
    batchCloseAnims.push(geomAnim);
  }

  // Khi toàn bộ animation đóng của batch hoàn tất, báo React tháo DOM & dọn hold trong useLayoutEffect
  if (closeOps.length > 0) {
    let settled = false;
    const finishBatchClose = () => {
      if (settled) return;
      settled = true;
      for (const op of closeOps) {
        // Nếu slot đã bị ngắt mở lại giữa chừng thì không gọi onCloseDone
        if (!activeClosingSlotHeights.has(op.slotEl)) continue;
        op.onCloseDone?.();
      }
    };
    const fallbackTimer = window.setTimeout(finishBatchClose, sharedDuration + 90);
    void Promise.all(batchCloseAnims.map((a) => a.finished.catch(() => undefined))).then(() => {
      window.clearTimeout(fallbackTimer);
      finishBatchClose();
    });
  }
}

function scheduleDisclosureOp(op: PendingDisclosureOp): void {
  if (typeof window === 'undefined') return;
  pendingDisclosureOps.push(op);
  if (!disclosureBatchScheduled) {
    disclosureBatchScheduled = true;
    queueMicrotask(flushDisclosureBatch);
  }
}

export interface MacFluidDisclosureProps {
  /** Trạng thái mở / thu của khối nội dung */
  open: boolean;
  children: ReactNode;
  /** Khóa nội dung tùy chọn để kích hoạt co giãn mượt khi nội dung đang mở đổi chiều cao (VD: lỗi 1 dòng ↔ 2 dòng) */
  contentKey?: string | number;
  /** Class cho khung slot ngoài cùng (mặc định tự triệt tiêu margin dọc để không để khoảng trống khi đóng) */
  className?: string;
  /** Class cho khối nội dung bên trong (đặt padding tạo khoảng cách như `pt-3` hoặc `pt-[3px]` tại đây) */
  contentClassName?: string;
  /** Bo góc clip-path khi bung/thu (mặc định '18px') */
  clipRadius?: string;
  /** Bộ token thời lượng/easing: 'disclosure' (mặc định) hoặc 'field-error' cho dòng lỗi trường biểu mẫu */
  durationPreset?: 'disclosure' | 'field-error';
  /** Thời lượng mở tùy chỉnh (ms) */
  openDurationMs?: number;
  /** Thời lượng đóng tùy chỉnh (ms) */
  closeDurationMs?: number;
  /** Đánh dấu slot lỗi trường biểu mẫu để giữ tương thích thuộc tính DOM */
  fieldErrorSlot?: boolean;
}

/**
 * Khối bung/thu mượt chuẩn Telegram (100% GPU WAAPI FLIP: `clip-path` + `translate3d` + `opacity`).
 * - Không bao giờ animate `height` / `grid-template-rows` / `margin` / `padding`.
 * - Tự kéo đồng pha toàn bộ thẻ/nút bên dưới và mép dưới thẻ cha (`data-disclosure-card="true"` / `data-smooth-card="true"`).
 * - Hỗ trợ ngắt tức thì giữa chừng và tôn trọng `prefers-reduced-motion` + `data-ui-level="0"`.
 */
export function MacFluidDisclosure({
  open,
  children,
  contentKey,
  className,
  contentClassName,
  clipRadius = '18px',
  durationPreset = 'disclosure',
  openDurationMs,
  closeDurationMs,
  fieldErrorSlot = false,
}: MacFluidDisclosureProps) {
  const [phase, setPhase] = useState<'closed' | 'open' | 'closing'>(open ? 'open' : 'closed');

  if (open && phase !== 'open') {
    setPhase('open');
  } else if (!open && phase === 'open') {
    setPhase('closing');
  }

  const slotRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const prevPhaseRef = useRef<'closed' | 'open' | 'closing'>(phase);
  const lastOpenHRef = useRef<number>(0);

  useIsomorphicLayoutEffect(() => {
    const slotEl = slotRef.current;
    const prevPhase = prevPhaseRef.current;
    prevPhaseRef.current = phase;

    if (!slotEl) return;

    if (phase === 'open' && (prevPhase === 'closed' || prevPhase === 'closing')) {
      const contentEl = contentRef.current;
      if (!contentEl) return;
      const h = contentEl.getBoundingClientRect().height || contentEl.offsetHeight;
      lastOpenHRef.current = h;
      if (h <= 0.5) return;
      scheduleDisclosureOp({
        kind: 'open',
        freshMount: prevPhase === 'closed',
        slotEl,
        contentEl,
        h,
        clipRadius,
        durationPreset,
        openDurationMs,
        closeDurationMs,
      });
      return;
    }

    if (phase === 'open' && prevPhase === 'open') {
      const contentEl = contentRef.current;
      if (!contentEl) return;
      const nextH = contentEl.getBoundingClientRect().height || contentEl.offsetHeight;
      const prevH = lastOpenHRef.current;
      lastOpenHRef.current = nextH;
      const deltaH = nextH - prevH;
      if (prevH > 0.5 && Math.abs(deltaH) >= 1) {
        scheduleDisclosureOp({
          kind: 'resize',
          freshMount: false,
          slotEl,
          contentEl,
          h: deltaH,
          clipRadius,
          durationPreset,
          openDurationMs,
          closeDurationMs,
        });
      }
      return;
    }

    if (phase === 'closing' && prevPhase === 'open') {
      const contentEl = contentRef.current;
      lastOpenHRef.current = 0;
      if (!contentEl) {
        setPhase('closed');
        return;
      }
      const h = contentEl.getBoundingClientRect().height || contentEl.offsetHeight;
      if (h <= 0.5) {
        setPhase('closed');
        return;
      }
      scheduleDisclosureOp({
        kind: 'close',
        freshMount: false,
        slotEl,
        contentEl,
        h,
        clipRadius,
        durationPreset,
        openDurationMs,
        closeDurationMs,
        onCloseDone: () => {
          setPhase((cur) => (cur === 'closing' ? 'closed' : cur));
        },
      });
      return;
    }

    if (phase === 'closed' && prevPhase === 'closing') {
      lastOpenHRef.current = 0;
      // Tháo hold `fill: 'forwards'` đồng bộ ngay trước paint sau khi React đã gỡ nội dung khỏi layout
      releaseClosingHoldsForSlot(slotEl);
    }
  }, [phase, contentKey, clipRadius, durationPreset, openDurationMs, closeDurationMs]);

  useEffect(() => {
    const slotEl = slotRef.current;
    const contentEl = contentRef.current;
    return () => {
      if (contentEl) cancelContentAnims(contentEl);
      if (slotEl) releaseClosingHoldsForSlot(slotEl);
    };
  }, []);

  const isMounted = phase !== 'closed';
  const isClosing = phase === 'closing';

  return (
    <div
      ref={slotRef}
      data-disclosure-slot="true"
      data-field-error-slot={fieldErrorSlot ? 'true' : undefined}
      data-open={open ? 'true' : 'false'}
      data-phase={phase}
      aria-hidden={!open || undefined}
      className={cn('relative my-0!', className)}
    >
      {isMounted ? (
        <div
          ref={contentRef}
          aria-hidden={isClosing || undefined}
          inert={isClosing || undefined}
          className={cn(
            'relative',
            isClosing && 'pointer-events-none select-none',
            contentClassName,
          )}
        >
          {children}
        </div>
      ) : null}
    </div>
  );
}

function findNearestVerticalScroller(el: HTMLElement | null): HTMLElement | null {
  if (!el || typeof window === 'undefined') return null;
  let node = el.parentElement;
  while (node && node !== document.body && node !== document.documentElement) {
    const oy = window.getComputedStyle(node).overflowY;
    if ((oy === 'auto' || oy === 'scroll') && node.clientHeight > 0) {
      return node;
    }
    node = node.parentElement;
  }
  return null;
}

export interface MacFluidSwapProps<T extends string> {
  /** Khóa trạng thái đang hiển thị */
  activeKey: T;
  /**
   * Thứ tự khóa tùy chọn để nội dung trượt ngang tinh tế đúng chiều nút bấm
   * (ví dụ `['API_TOKEN', 'USER_PASSWORD']`: bấm sang phải trượt từ phải vào, bấm sang trái trượt từ trái vào).
   */
  order?: ReadonlyArray<T>;
  /** Hàm render nội dung cho từng trạng thái */
  renderView: (key: T, meta: { isActive: boolean; isExiting: boolean }) => ReactNode;
  className?: string;
  /** Bo góc clip-path khi chuyển giữa 2 trạng thái khác chiều cao (mặc định '16px') */
  clipRadius?: string;
}

/**
 * Chuyển đổi mượt tại chỗ giữa các khối trạng thái loại trừ nhau (ví dụ: API token ↔ Tài khoản & mật khẩu).
 * - Khóa 1 nhịp đồng pha 100% GPU (`clip-path` vỏ thẻ cha + `translate3d` & `opacity` nội dung + FLIP các khối dưới).
 * - Cả lớp cũ và lớp mới đều dùng `flow-root` để triệt tiêu lệch margin-collapse, đảm bảo sai số chiều cao = 0.00px.
 * - Ngắt giữa nhịp tức thì: đọc chính xác vị trí/chiều cao đang hiển thị trên màn hình, không nhảy giật, không 2 nhịp gộp.
 */
export function MacFluidSwap<T extends string>({
  activeKey,
  order,
  renderView,
  className,
  clipRadius = '16px',
}: MacFluidSwapProps<T>) {
  const [swapState, setSwapState] = useState<{
    active: T;
    exiting: { key: T; seq: number } | null;
    dir: 1 | -1 | 0;
    seq: number;
  }>({
    active: activeKey,
    exiting: null,
    dir: 0,
    seq: 0,
  });

  if (swapState.active !== activeKey) {
    const nextSeq = swapState.seq + 1;
    let dir: 1 | -1 | 0 = 0;
    if (order && order.length > 1) {
      const prevIdx = order.indexOf(swapState.active);
      const nextIdx = order.indexOf(activeKey);
      if (prevIdx !== -1 && nextIdx !== -1 && prevIdx !== nextIdx) {
        dir = nextIdx > prevIdx ? 1 : -1;
      }
    }
    setSwapState({
      active: activeKey,
      exiting: { key: swapState.active, seq: nextSeq },
      dir,
      seq: nextSeq,
    });
  }

  const rootRef = useRef<HTMLDivElement | null>(null);
  const activePanelRef = useRef<HTMLDivElement | null>(null);
  const exitPanelRef = useRef<HTMLDivElement | null>(null);
  const lastHeightRef = useRef<number>(0);
  const lastCardHeightRef = useRef<number>(0);
  const lastSeqAnimatedRef = useRef<number>(0);
  const lastScrollTopRef = useRef<number>(0);
  const activeFadeAnimRef = useRef<Animation | null>(null);
  const exitCleanupTimerRef = useRef<number | null>(null);

  // Theo dõi vị trí cuộn + kích thước tĩnh khi cửa sổ đổi cỡ hoặc lỗi form mở/đóng bên trong
  // để `lastCardHeightRef` / `lastHeightRef` luôn chính xác 0.00px, không bao giờ lệch khi đổi tab sau resize.
  useEffect(() => {
    const rootEl = rootRef.current;
    const scroller = findNearestVerticalScroller(rootEl);
    const onScroll = () => {
      if (scroller) lastScrollTopRef.current = scroller.scrollTop;
    };
    if (scroller) {
      lastScrollTopRef.current = scroller.scrollTop;
      scroller.addEventListener('scroll', onScroll, { passive: true });
    }

    const card = rootEl ? findEnclosingDisclosureCard(rootEl) : null;
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && (card || rootEl)) {
      ro = new ResizeObserver(() => {
        if (exitPanelRef.current) return;
        const activeEl = activePanelRef.current;
        if (activeEl && !contentAnimsMap.has(activeEl)) {
          lastHeightRef.current = activeEl.getBoundingClientRect().height || activeEl.offsetHeight;
        }
        if (card && !activeCardClipAnimMap.has(card) && card.style.minHeight === '') {
          lastCardHeightRef.current = card.getBoundingClientRect().height || card.offsetHeight;
        }
      });
      if (card) ro.observe(card);
      if (rootEl) ro.observe(rootEl);
    }

    return () => {
      scroller?.removeEventListener('scroll', onScroll);
      ro?.disconnect();
    };
  }, []);

  // Chỉ ghi nhận chiều cao nghỉ khi KHÔNG có animation nào đang chạy trên thẻ cha hoặc nội dung
  // (tránh ghi đè bằng chiều cao bị cắt clip-path giữa chừng khi lớp exit vừa tháo DOM ở ~45% thời lượng).
  useIsomorphicLayoutEffect(() => {
    if (swapState.exiting !== null) return;
    if (activePanelRef.current && !contentAnimsMap.has(activePanelRef.current)) {
      lastHeightRef.current =
        activePanelRef.current.getBoundingClientRect().height ||
        activePanelRef.current.offsetHeight;
    }
    const card = rootRef.current ? findEnclosingDisclosureCard(rootRef.current) : null;
    if (card && !activeCardClipAnimMap.has(card) && card.style.minHeight === '') {
      lastCardHeightRef.current = card.getBoundingClientRect().height || card.offsetHeight;
    }
  });

  useIsomorphicLayoutEffect(() => {
    if (swapState.seq === 0 || swapState.seq === lastSeqAnimatedRef.current) return;
    lastSeqAnimatedRef.current = swapState.seq;

    if (exitCleanupTimerRef.current !== null) {
      window.clearTimeout(exitCleanupTimerRef.current);
      exitCleanupTimerRef.current = null;
    }

    const rootEl = rootRef.current;
    const activeEl = activePanelRef.current;
    const exitEl = exitPanelRef.current;
    const activeSeq = swapState.seq;
    const swapDir = swapState.dir;
    const scroller = findNearestVerticalScroller(rootEl);
    const prevScrollTop = lastScrollTopRef.current;
    const nextScrollTop = scroller ? scroller.scrollTop : 0;
    const scrollDelta = nextScrollTop - prevScrollTop;
    lastScrollTopRef.current = nextScrollTop;

    const clearExit = () => {
      setSwapState((prev) =>
        prev.exiting && prev.exiting.seq === activeSeq ? { ...prev, exiting: null } : prev,
      );
    };

    const reduced = prefersReducedMotion();
    const staticZero = isStaticLevelZero();

    if (staticZero || !activeEl || typeof activeEl.animate !== 'function') {
      if (activeEl) {
        lastHeightRef.current = activeEl.getBoundingClientRect().height || activeEl.offsetHeight;
      }
      const card = rootEl ? findEnclosingDisclosureCard(rootEl) : null;
      if (card) {
        cancelCardClipAnim(card);
        lastCardHeightRef.current = card.getBoundingClientRect().height || card.offsetHeight;
      }
      clearExit();
      return;
    }

    const prevH = exitEl
      ? exitEl.getBoundingClientRect().height || exitEl.offsetHeight
      : lastHeightRef.current;
    const nextH = activeEl.getBoundingClientRect().height || activeEl.offsetHeight;
    lastHeightRef.current = nextH;

    if (reduced) {
      const reducedInMs = docTokenMs('--duration-reduced-in', 140);
      const reducedOutMs = docTokenMs('--duration-reduced', 110);
      const easeSoftFade = docTokenCss('--ease-soft-fade', FALLBACK_SOFT_FADE_EASE);
      cancelContentAnims(activeEl);
      const inAnim = activeEl.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: reducedInMs,
        easing: easeSoftFade,
      });
      contentAnimsMap.set(activeEl, [inAnim]);
      if (exitEl && typeof exitEl.animate === 'function') {
        cancelContentAnims(exitEl);
        const outAnim = exitEl.animate([{ opacity: 1 }, { opacity: 0 }], {
          duration: reducedOutMs,
          easing: easeSoftFade,
          fill: 'forwards',
        });
        contentAnimsMap.set(exitEl, [outAnim]);
        void outAnim.finished.catch(() => undefined).then(clearExit);
      } else {
        clearExit();
      }
      return;
    }

    const swapMs = docTokenMs('--duration-view-push', 260);
    const swapQuickMs = docTokenMs('--duration-disclosure-close', 195);
    // Đường cong chuẩn macOS / Apple UISpringTimingParameters (--ease-view-push: cubic-bezier(0.32, 0.72, 0, 1))
    // cho đường chạy mượt đều suốt 260ms, không giật mạnh ở khung đầu rồi khựng đuôi.
    const easeSwap = docTokenCss('--ease-view-push', 'cubic-bezier(0.32, 0.72, 0, 1)');
    const easeSoftFade = docTokenCss('--ease-soft-fade', FALLBACK_SOFT_FADE_EASE);

    const deltaH = nextH - prevH;
    const absDelta = Math.abs(deltaH);
    const isCollapsing = deltaH < -1;
    // Khóa đúng 1 nhịp đồng nhất --duration-view-push (260ms) để nút chọn, vỏ thẻ trắng,
    // các khối bên dưới và nội dung mới cùng khởi hành tại t=0 và hạ cánh cùng 1 khung hình.
    const duration = absDelta > 12 || swapDir !== 0 ? swapMs : swapQuickMs;

    // Đọc độ mờ live của lớp active trước đó nếu người dùng ngắt giữa nhịp để lớp exit không nháy bật lên opacity: 1
    let exitStartOpacity = 1;
    const prevActiveFade = activeFadeAnimRef.current;
    if (prevActiveFade && prevActiveFade.playState === 'running') {
      const timing = prevActiveFade.effect?.getComputedTiming();
      const prog = typeof timing?.progress === 'number' ? timing.progress : null;
      if (prog !== null && Number.isFinite(prog)) {
        exitStartOpacity = Math.max(0.18, Math.min(1, prog));
      }
    }
    activeFadeAnimRef.current = null;

    const card = rootEl ? findEnclosingDisclosureCard(rootEl) : null;
    let cardHandlesClip = false;

    // 1. Đo chính xác chiều cao hình học live của thẻ cha và các sibling trước khi hủy animation cũ
    if (rootEl && (absDelta >= 0.5 || (card && (activeCardClipAnimMap.has(card) || card.style.minHeight !== '')))) {
      const sibs = collectFollowingSiblings(rootEl);
      const sibLiveYMap = new Map<HTMLElement, number>();
      for (const sib of sibs) {
        sibLiveYMap.set(sib, readLiveTranslateY(sib));
      }

      let cardUsesMinHeightHold = false;
      let prevCardLayoutH = 0;
      let heldCardLayoutH = 0;
      let targetCardH = 0;
      let cardCollapseEndY = 0;
      let cardMinHeightSeq = 0;

      if (card && typeof card.animate === 'function') {
        const bgEl = card.querySelector<HTMLElement>(':scope > [data-smooth-card-bg="true"]');
        const isCenteredCard = isCenteredDisclosureCard(card);
        const liveScaleY = bgEl ? readLiveScaleY(bgEl) : 1;
        const liveClipB = bgEl ? 0 : (readLiveClipBottomPx(card) ?? 0);
        const liveCenterY = isCenteredCard ? readLiveTranslateY(card) : 0;
        const hadActiveCardAnim =
          activeCardClipAnimMap.has(card) || card.style.minHeight !== '';
        // Quan trọng khi ngắt giữa chừng: React đã thay DOM con mới trước useLayoutEffect,
        // nên liveClipB thuộc về chiều cao gốc của animation cũ (`prevMeta.baseH`), KHÔNG phải chiều cao DOM mới!
        const preCancelH = card.getBoundingClientRect().height || card.offsetHeight;
        const prevMeta = activeCardAnimMetaMap.get(card);
        const animBaseH = prevMeta ? prevMeta.baseH : preCancelH;
        const liveVisualCardH = bgEl
          ? animBaseH * liveScaleY
          : Math.max(0, animBaseH - liveClipB);
        prevCardLayoutH = hadActiveCardAnim
          ? animBaseH
          : lastCardHeightRef.current > 0
            ? lastCardHeightRef.current
            : Math.max(0, preCancelH - deltaH);

        cancelCardClipAnim(card);

        const nextCardH = card.getBoundingClientRect().height || card.offsetHeight;
        targetCardH = nextCardH;
        const prevVisualCardH = hadActiveCardAnim
          ? liveVisualCardH
          : lastCardHeightRef.current > 0
            ? lastCardHeightRef.current
            : Math.max(0, nextCardH - deltaH);
        lastCardHeightRef.current = nextCardH;
        const cardDeltaH = nextCardH - prevVisualCardH;

        if (bgEl && nextCardH > 0 && Math.abs(cardDeltaH) >= 0.5 && typeof bgEl.animate === 'function') {
          const startScaleY = Math.max(0.5, prevVisualCardH / nextCardH);
          bgEl.style.transformOrigin = 'top center';
          const anim = bgEl.animate(
            [
              { transform: `scale3d(1, ${startScaleY.toFixed(5)}, 1)` },
              { transform: 'scale3d(1, 1, 1)' },
            ],
            { duration, easing: easeSwap },
          );
          activeCardClipAnimMap.set(card, anim);
          activeCardAnimMetaMap.set(card, { baseH: nextCardH });
          void anim.finished.catch(() => undefined).finally(() => {
            if (activeCardClipAnimMap.get(card) === anim) {
              activeCardClipAnimMap.delete(card);
              activeCardAnimMetaMap.delete(card);
            }
          });
        } else if (cardDeltaH > 0.5 && nextCardH > 0) {
          cardHandlesClip = true;
          const cardRadius = readElementCornerRadius(card, clipRadius);
          const anim = card.animate(
            [
              { clipPath: `inset(0px 0px ${cardDeltaH.toFixed(2)}px 0px round ${cardRadius})` },
              { clipPath: `inset(0px 0px 0px 0px round ${cardRadius})` },
            ],
            { duration, easing: easeSwap },
          );
          activeCardClipAnimMap.set(card, anim);
          activeCardAnimMetaMap.set(card, { baseH: nextCardH });
          void anim.finished.catch(() => undefined).finally(() => {
            if (activeCardClipAnimMap.get(card) === anim) {
              activeCardClipAnimMap.delete(card);
              activeCardAnimMetaMap.delete(card);
            }
          });
        } else if (cardDeltaH < -0.5 && nextCardH > 0) {
          cardHandlesClip = true;
          const cardRadius = readElementCornerRadius(card, clipRadius);
          const nextSeq = (activeCardMinHeightSeqMap.get(card) ?? 0) + 1;
          activeCardMinHeightSeqMap.set(card, nextSeq);
          cardMinHeightSeq = nextSeq;
          // Giữ đúng độ cao thị giác hiện tại (0.00px nhảy kể cả khi ngắt giữa chừng)
          card.style.minHeight = `${prevVisualCardH.toFixed(2)}px`;
          const heldH = card.getBoundingClientRect().height || card.offsetHeight;
          cardUsesMinHeightHold = true;
          heldCardLayoutH = heldH;
          cardCollapseEndY = nextCardH - heldH;
          const startB = Math.max(0, Math.min(heldH, heldH - prevVisualCardH));
          const endB = Math.max(0, Math.min(heldH, heldH - nextCardH));
          const anim = card.animate(
            [
              { clipPath: `inset(0px 0px ${startB.toFixed(2)}px 0px round ${cardRadius})` },
              { clipPath: `inset(0px 0px ${endB.toFixed(2)}px 0px round ${cardRadius})` },
            ],
            { duration, easing: easeSwap, fill: 'forwards' },
          );
          activeCardClipAnimMap.set(card, anim);
          activeCardAnimMetaMap.set(card, { baseH: heldH });
          void anim.finished.catch(() => undefined).finally(() => {
            if (activeCardMinHeightSeqMap.get(card) !== nextSeq) return;
            card.style.minHeight = '';
            try {
              anim.cancel();
            } catch {
              // Ignore detached animations
            }
            if (activeCardClipAnimMap.get(card) === anim) {
              activeCardClipAnimMap.delete(card);
              activeCardAnimMetaMap.delete(card);
            }
            const heldSibs = activeCardHeldExternalSibsMap.get(card);
            if (heldSibs) {
              activeCardHeldExternalSibsMap.delete(card);
              for (const s of heldSibs) {
                cancelActiveAnim(s);
              }
            }
          });
        }

        if (isCenteredCard) {
          const startCenterY = liveCenterY + cardDeltaH / 2;
          if (Math.abs(startCenterY) >= 0.25) {
            const centerAnim = card.animate(
              [
                { transform: `translate3d(0, ${startCenterY.toFixed(2)}px, 0)` },
                { transform: 'translate3d(0, 0, 0)' },
              ],
              { duration, easing: easeSwap },
            );
            activeCardCenterAnimMap.set(card, centerAnim);
            void centerAnim.finished.catch(() => undefined).finally(() => {
              if (activeCardCenterAnimMap.get(card) === centerAnim) {
                activeCardCenterAnimMap.delete(card);
              }
            });
          }
        }
      }

      // Trượt toàn bộ sibling bên dưới khớp 0.00px với chiều cao layout thực tế của thẻ cha
      for (const sib of sibs) {
        if (typeof sib.animate !== 'function') continue;
        const liveY = sibLiveYMap.get(sib) ?? 0;
        cancelActiveAnim(sib);

        const isExternalToCard = Boolean(card && !card.contains(sib));
        if (card && isExternalToCard && cardUsesMinHeightHold) {
          const startY = liveY - (heldCardLayoutH - prevCardLayoutH);
          const endY = cardCollapseEndY;
          if (Math.abs(startY - endY) < 0.5 && Math.abs(endY) < 0.5) continue;
          const anim = sib.animate(
            [
              { transform: `translate3d(0, ${startY.toFixed(2)}px, 0)` },
              { transform: `translate3d(0, ${endY.toFixed(2)}px, 0)` },
            ],
            { duration, easing: easeSwap, fill: 'forwards' },
          );
          activeElementAnimMap.set(sib, anim);
          if (activeCardMinHeightSeqMap.get(card) === cardMinHeightSeq) {
            const set = activeCardHeldExternalSibsMap.get(card) ?? new Set<HTMLElement>();
            set.add(sib);
            activeCardHeldExternalSibsMap.set(card, set);
          }
        } else {
          const layoutShift =
            card && isExternalToCard && targetCardH > 0 && prevCardLayoutH > 0
              ? targetCardH - prevCardLayoutH
              : deltaH;
          const startY = liveY - layoutShift;
          if (Math.abs(startY) < 0.5) continue;
          const anim = sib.animate(
            [
              { transform: `translate3d(0, ${startY.toFixed(2)}px, 0)` },
              { transform: 'translate3d(0, 0, 0)' },
            ],
            { duration, easing: easeSwap },
          );
          activeElementAnimMap.set(sib, anim);
          void anim.finished.catch(() => undefined).finally(() => {
            if (activeElementAnimMap.get(sib) === anim) activeElementAnimMap.delete(sib);
          });
        }
      }
    }

    // Hướng trượt nội dung tinh tế (8px vào / 6px ra theo chiều nút bấm):
    // - Có `order`: chỉ trượt ngang nhẹ, tách bạch hoàn toàn với chiều cao dọc để không bao giờ va chạm chữ.
    // - Kèm hòa tan quang học nhẹ (`blur(1.5px)`) để hai bố cục khác nhau quyện thành một chuyển biến liên tục.
    const enterStartX = swapDir !== 0 ? swapDir * 8 : 0;
    const exitEndX = swapDir !== 0 ? -swapDir * 6 : 0;
    const enterStartY = swapDir === 0 ? (isCollapsing ? 4 : -4) : 0;
    const exitEndY = swapDir === 0 ? (isCollapsing ? -4 : 4) : 0;

    // 2. Lớp cũ tan gọn ngay tại t=0ms và rời hoàn toàn trong ~40% đầu nhịp
    if (exitEl && prevH > 0.5 && typeof exitEl.animate === 'function') {
      cancelContentAnims(exitEl);
      const exitFadeMs = Math.max(85, Math.round(duration * 0.4));
      const needsSelfClip = !cardHandlesClip && deltaH < -4;
      const exitClipEnd = needsSelfClip ? Math.abs(deltaH) : 0;
      const scrollCompY = scrollDelta < -1 ? scrollDelta : 0;
      const exitGeomFrames: Keyframe[] = needsSelfClip
        ? [
            {
              transform: `translate3d(0px, ${scrollCompY.toFixed(2)}px, 0)`,
              clipPath: buildContentClipPath(0),
            },
            {
              transform: `translate3d(${exitEndX}px, ${(scrollCompY + exitEndY).toFixed(2)}px, 0)`,
              clipPath: buildContentClipPath(exitClipEnd),
            },
          ]
        : [
            { transform: `translate3d(0px, ${scrollCompY.toFixed(2)}px, 0)` },
            {
              transform: `translate3d(${exitEndX}px, ${(scrollCompY + exitEndY).toFixed(2)}px, 0)`,
            },
          ];
      const outGeomAnim = exitEl.animate(exitGeomFrames, {
        duration: needsSelfClip ? duration : exitFadeMs,
        easing: easeSwap,
        fill: 'forwards',
      });
      const outFadeAnim = exitEl.animate(
        [
          { opacity: exitStartOpacity, filter: 'blur(0px)' },
          { opacity: 0, filter: 'blur(1.5px)' },
        ],
        {
          duration: exitFadeMs,
          easing: easeSoftFade,
          fill: 'forwards',
        },
      );
      contentAnimsMap.set(exitEl, [outGeomAnim, outFadeAnim]);
      let cleared = false;
      const doneExit = () => {
        if (cleared) return;
        cleared = true;
        if (exitCleanupTimerRef.current !== null) {
          window.clearTimeout(exitCleanupTimerRef.current);
          exitCleanupTimerRef.current = null;
        }
        clearExit();
      };
      const exitTotalMs = needsSelfClip ? duration : exitFadeMs;
      exitCleanupTimerRef.current = window.setTimeout(doneExit, exitTotalMs + 60);
      void Promise.all([
        outGeomAnim.finished.catch(() => undefined),
        outFadeAnim.finished.catch(() => undefined),
      ]).then(doneExit);
    } else {
      clearExit();
    }

    // 3. Lớp mới vào ngay tại t=0ms đồng pha 1:1 với vỏ thẻ cha (cùng `duration` và `--ease-view-push`)
    cancelContentAnims(activeEl);
    if (nextH > 0.5) {
      const needsSelfClip = !cardHandlesClip && deltaH > 4;
      const clipStart = needsSelfClip ? deltaH : 0;
      const enterFrames: Keyframe[] = needsSelfClip
        ? [
            {
              transform: `translate3d(${enterStartX}px, ${enterStartY}px, 0)`,
              clipPath: buildContentClipPath(clipStart),
            },
            {
              transform: 'translate3d(0px, 0px, 0)',
              clipPath: buildContentClipPath(0),
            },
          ]
        : [
            { transform: `translate3d(${enterStartX}px, ${enterStartY}px, 0)` },
            { transform: 'translate3d(0px, 0px, 0)' },
          ];

      const geomAnim = activeEl.animate(enterFrames, {
        duration,
        easing: easeSwap,
      });
      const fadeAnim = activeEl.animate(
        [
          { opacity: 0, filter: 'blur(1.5px)' },
          { opacity: 1, filter: 'blur(0px)' },
        ],
        {
          duration: Math.max(150, Math.round(duration * 0.78)),
          easing: easeSoftFade,
        },
      );
      activeFadeAnimRef.current = fadeAnim;
      const pair = [geomAnim, fadeAnim];
      contentAnimsMap.set(activeEl, pair);
      void Promise.all(pair.map((a) => a.finished.catch(() => undefined))).then(() => {
        if (contentAnimsMap.get(activeEl) === pair) {
          contentAnimsMap.delete(activeEl);
        }
        if (activeFadeAnimRef.current === fadeAnim) {
          activeFadeAnimRef.current = null;
        }
      });
    }
  }, [swapState.seq, swapState.dir, clipRadius]);

  useEffect(() => {
    const rootEl = rootRef.current;
    const activeEl = activePanelRef.current;
    const exitEl = exitPanelRef.current;
    return () => {
      if (exitCleanupTimerRef.current !== null) {
        window.clearTimeout(exitCleanupTimerRef.current);
        exitCleanupTimerRef.current = null;
      }
      if (activeEl) cancelContentAnims(activeEl);
      if (exitEl) cancelContentAnims(exitEl);
      const card = rootEl ? findEnclosingDisclosureCard(rootEl) : null;
      if (card) cancelCardClipAnim(card);
    };
  }, []);

  return (
    <div ref={rootRef} data-fluid-swap="true" className={cn('relative min-w-0', className)}>
      {swapState.exiting && swapState.exiting.key !== swapState.active ? (
        <div
          key={`exit-${swapState.exiting.key}-${swapState.exiting.seq}`}
          ref={exitPanelRef}
          aria-hidden="true"
          inert
          className="pointer-events-none absolute inset-x-0 top-0 z-0 flow-root select-none"
        >
          {renderView(swapState.exiting.key, { isActive: false, isExiting: true })}
        </div>
      ) : null}
      <div
        key={`active-${swapState.active}`}
        ref={activePanelRef}
        className="relative z-[1] flow-root"
      >
        {renderView(swapState.active, { isActive: true, isExiting: false })}
      </div>
    </div>
  );
}

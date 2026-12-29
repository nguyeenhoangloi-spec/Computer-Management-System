'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

const FALLBACK_PANEL_EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';
const FALLBACK_PANEL_OUT_EASE = 'cubic-bezier(0.32, 0, 0.24, 1)';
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
  const reduced = prefersReducedMotion();
  const isStaticLevel0 =
    typeof document !== 'undefined' &&
    document.documentElement.getAttribute('data-ui-level') === '0';

  if (reduced) {
    const reducedMs = docTokenMs('--duration-reduced', 120);
    for (const entry of entries) {
      const card = entry.slotEl.closest<HTMLElement>('[data-smooth-card="true"]');
      if (card) {
        smoothCardMetaMap.set(card, {
          settledH: card.offsetHeight,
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
  const hasOpen = entries.some((e) => e.isOpen);
  const duration = hasOpen ? openMs : closeMs;

  const siblingDyMap = new Map<HTMLElement, number>();
  const cardDeltaMap = new Map<HTMLElement, number>();

  for (const entry of entries) {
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
  for (const entry of entries) {
    if (entry.isOpen && entry.contentEl && typeof entry.contentEl.animate === 'function') {
      const el = entry.contentEl;
      cancelActiveAnim(el);
      const keyframes: Keyframe[] = entry.clipReveal
        ? [
            {
              opacity: 0,
              transform: 'translate3d(0, -6px, 0)',
              clipPath: 'inset(0px 0px 100% 0px round var(--radius-item))',
            },
            {
              opacity: 1,
              transform: 'translate3d(0, 0, 0)',
              clipPath: 'inset(0px 0px 0px 0px round var(--radius-item))',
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
              clipPath: 'inset(0px 0px 0px 0px round var(--radius-item))',
            },
            {
              opacity: 0,
              transform: 'translate3d(0, -4px, 0)',
              clipPath: 'inset(0px 0px 100% 0px round var(--radius-item))',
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

interface PendingDisclosureOp {
  kind: 'open' | 'close';
  freshMount: boolean;
  slotEl: HTMLElement;
  contentEl: HTMLElement;
  h: number;
  clipRadius: string;
  openDurationMs?: number;
  closeDurationMs?: number;
  onCloseDone?: () => void;
}

const activeClosingSlotHeights = new Map<HTMLElement, number>();
const closingHoldRefs = new Map<HTMLElement, Set<HTMLElement>>();
const closingCardHoldRefs = new Map<HTMLElement, Set<HTMLElement>>();
const activeCardClipAnimMap = new WeakMap<HTMLElement, Animation>();
const activeCardCenterAnimMap = new WeakMap<HTMLElement, Animation>();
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
  const prevCenter = activeCardCenterAnimMap.get(el);
  if (prevCenter) {
    try {
      prevCenter.cancel();
    } catch {
      // Ignore detached animations
    }
    activeCardCenterAnimMap.delete(el);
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

  const ops = pendingDisclosureOps.splice(0, pendingDisclosureOps.length);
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
      } else {
        releaseClosingHoldsForSlot(op.slotEl);
        op.onCloseDone?.();
      }
    }
    return;
  }

  const defaultOpenMs = docTokenMs('--duration-disclosure-open', 240);
  const defaultCloseMs = docTokenMs('--duration-disclosure-close', 195);
  const easeOpen = docTokenCss('--ease-panel', FALLBACK_PANEL_EASE);
  const easeClose = docTokenCss('--ease-panel-out', FALLBACK_PANEL_OUT_EASE);
  const easeSoftFade = docTokenCss('--ease-soft-fade', FALLBACK_SOFT_FADE_EASE);

  // Cập nhật bản đồ các slot đang đóng trước khi tính toán vector cho mọi sibling & card
  const openOps: PendingDisclosureOp[] = [];
  const closeOps: PendingDisclosureOp[] = [];

  for (const op of ops) {
    if (op.kind === 'open') {
      activeClosingSlotHeights.delete(op.slotEl);
      closingHoldRefs.delete(op.slotEl);
      closingCardHoldRefs.delete(op.slotEl);
      openOps.push(op);
    } else {
      activeClosingSlotHeights.set(op.slotEl, op.h);
      closeOps.push(op);
    }
  }

  const hasOpen = openOps.length > 0;
  const openMs = openOps[0]?.openDurationMs ?? defaultOpenMs;
  const closeMs = closeOps[0]?.closeDurationMs ?? defaultCloseMs;
  const sharedDuration = hasOpen ? openMs : closeMs;
  const sharedEase = hasOpen ? easeOpen : easeClose;

  // Thu thập toàn bộ sibling bị ảnh hưởng + phần chiều cao mở mới từ batch này
  const affectedSiblings = new Set<HTMLElement>();
  const freshOpenHeightAboveSib = new Map<HTMLElement, number>();
  const affectedCards = new Set<HTMLElement>();
  const freshOpenHeightInCard = new Map<HTMLElement, number>();

  for (const op of ops) {
    const sibs = collectFollowingSiblings(op.slotEl);
    for (const sib of sibs) {
      affectedSiblings.add(sib);
      if (op.kind === 'open' && op.freshMount) {
        freshOpenHeightAboveSib.set(sib, (freshOpenHeightAboveSib.get(sib) ?? 0) + op.h);
      }
    }
    const card = op.slotEl.closest<HTMLElement>('[data-disclosure-card="true"]');
    if (card) {
      affectedCards.add(card);
      if (op.kind === 'open' && op.freshMount) {
        freshOpenHeightInCard.set(card, (freshOpenHeightInCard.get(card) ?? 0) + op.h);
      }
    }
  }

  // Tính tổng chiều cao đang đóng phía trước mỗi sibling & bên trong mỗi card
  const closingHeightAboveSib = new Map<HTMLElement, number>();
  const closingSlotsAffectingSib = new Map<HTMLElement, HTMLElement[]>();
  const closingHeightInCard = new Map<HTMLElement, number>();
  const closingSlotsAffectingCard = new Map<HTMLElement, HTMLElement[]>();

  for (const [closingSlot, closingH] of activeClosingSlotHeights.entries()) {
    const sibs = collectFollowingSiblings(closingSlot);
    for (const sib of sibs) {
      if (!affectedSiblings.has(sib)) continue;
      closingHeightAboveSib.set(sib, (closingHeightAboveSib.get(sib) ?? 0) + closingH);
      const list = closingSlotsAffectingSib.get(sib) ?? [];
      list.push(closingSlot);
      closingSlotsAffectingSib.set(sib, list);
    }
    const card = closingSlot.closest<HTMLElement>('[data-disclosure-card="true"]');
    if (card && affectedCards.has(card)) {
      closingHeightInCard.set(card, (closingHeightInCard.get(card) ?? 0) + closingH);
      const list = closingSlotsAffectingCard.get(card) ?? [];
      list.push(closingSlot);
      closingSlotsAffectingCard.set(card, list);
    }
  }

  const batchCloseAnims: Animation[] = [];

  // 1. Trượt GPU 100% các sibling bên dưới
  for (const sib of affectedSiblings) {
    if (typeof sib.animate !== 'function') continue;
    const liveY = readLiveTranslateY(sib);
    cancelActiveAnim(sib);

    const addedOpenH = freshOpenHeightAboveSib.get(sib) ?? 0;
    const endY = -(closingHeightAboveSib.get(sib) ?? 0);
    const startY = liveY - addedOpenH;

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

    if (needsHold) {
      for (const closingSlot of closingSlotsAffectingSib.get(sib) ?? []) {
        const set = closingHoldRefs.get(closingSlot) ?? new Set<HTMLElement>();
        set.add(sib);
        closingHoldRefs.set(closingSlot, set);
      }
      batchCloseAnims.push(anim);
    } else {
      void anim.finished.catch(() => undefined).finally(() => {
        if (activeElementAnimMap.get(sib) === anim) {
          activeElementAnimMap.delete(sib);
        }
      });
    }
  }

  // 2. Đồng bộ mép dưới thẻ cha (`data-disclosure-card="true"`) bằng clip-path bo góc chuẩn (kênh độc lập với transform)
  // Với hộp thoại căn giữa (`data-disclosure-centered="true"`), cộng thêm bù tâm `translate3d(0, clipB/2, 0)` để hộp thoại bung/thu đối xứng theo tâm màn hình, 0px nhảy.
  for (const card of affectedCards) {
    if (typeof card.animate !== 'function') continue;
    const isCenteredCard = card.getAttribute('data-disclosure-centered') === 'true';
    const liveClipB = readLiveClipBottomPx(card) ?? 0;
    const liveCenterY = isCenteredCard ? readLiveTranslateY(card) : 0;
    cancelCardClipAnim(card);

    const addedOpenH = freshOpenHeightInCard.get(card) ?? 0;
    const startClipB = Math.max(0, liveClipB + addedOpenH);
    const endClipB = Math.max(0, closingHeightInCard.get(card) ?? 0);

    if (Math.abs(startClipB - endClipB) < 0.5 && endClipB < 0.5) continue;

    const cardRadius = readElementCornerRadius(card, '18px');
    const needsHold = endClipB >= 0.5;
    const anim = card.animate(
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
    activeCardClipAnimMap.set(card, anim);

    let centerAnim: Animation | null = null;
    if (isCenteredCard) {
      const startCenterY = liveCenterY + addedOpenH / 2;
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
    } else {
      void anim.finished.catch(() => undefined).finally(() => {
        if (activeCardClipAnimMap.get(card) === anim) {
          activeCardClipAnimMap.delete(card);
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

    const liveClipB = op.freshMount ? op.h : (readLiveClipBottomPx(el) ?? op.h);
    const liveY = op.freshMount ? -10 : readLiveTranslateY(el);
    const liveOp = op.freshMount ? 0 : readLiveOpacity(el);
    cancelContentAnims(el);

    const radius = op.clipRadius;
    const geomAnim = el.animate(
      [
        {
          transform: `translate3d(0, ${liveY.toFixed(2)}px, 0)`,
          clipPath: `inset(0px 0px ${Math.max(0, liveClipB).toFixed(2)}px 0px round ${radius})`,
        },
        {
          transform: 'translate3d(0, 0, 0)',
          clipPath: `inset(0px 0px 0px 0px round ${radius})`,
        },
      ],
      { duration: sharedDuration, easing: easeOpen },
    );
    const fadeAnim = el.animate([{ opacity: liveOp }, { opacity: 1 }], {
      duration: Math.max(120, Math.round(sharedDuration * 0.78)),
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

  // 4. Hiệu ứng thu nội dung (đóng) — khóa đồng bộ với sibling trượt lên
  for (const op of closeOps) {
    const el = op.contentEl;
    if (typeof el.animate !== 'function') {
      releaseClosingHoldsForSlot(op.slotEl);
      op.onCloseDone?.();
      continue;
    }

    const liveClipB = readLiveClipBottomPx(el) ?? 0;
    const liveY = readLiveTranslateY(el);
    const liveOp = readLiveOpacity(el);
    cancelContentAnims(el);

    const radius = op.clipRadius;
    const geomAnim = el.animate(
      [
        {
          transform: `translate3d(0, ${liveY.toFixed(2)}px, 0)`,
          clipPath: `inset(0px 0px ${Math.max(0, liveClipB).toFixed(2)}px 0px round ${radius})`,
        },
        {
          transform: 'translate3d(0, -8px, 0)',
          clipPath: `inset(0px 0px ${Math.max(0, op.h).toFixed(2)}px 0px round ${radius})`,
        },
      ],
      { duration: sharedDuration, easing: sharedEase, fill: 'forwards' },
    );
    const fadeAnim = el.animate([{ opacity: liveOp }, { opacity: 0 }], {
      duration: Math.max(90, Math.round(sharedDuration * 0.8)),
      easing: easeClose,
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
  /** Class cho khung slot ngoài cùng (mặc định tự triệt tiêu margin dọc để không để khoảng trống khi đóng) */
  className?: string;
  /** Class cho khối nội dung bên trong (đặt padding tạo khoảng cách như `pt-3` hoặc `pt-[3px]` tại đây) */
  contentClassName?: string;
  /** Bo góc clip-path khi bung/thu (mặc định '18px') */
  clipRadius?: string;
  /** Thời lượng mở tùy chỉnh (ms) */
  openDurationMs?: number;
  /** Thời lượng đóng tùy chỉnh (ms) */
  closeDurationMs?: number;
}

/**
 * Khối bung/thu mượt chuẩn Telegram (100% GPU WAAPI FLIP: `clip-path` + `translate3d` + `opacity`).
 * - Không bao giờ animate `height` / `grid-template-rows` / `margin` / `padding`.
 * - Tự kéo đồng pha toàn bộ thẻ/nút bên dưới và mép dưới thẻ cha (`data-disclosure-card="true"`).
 * - Hỗ trợ ngắt tức thì giữa chừng và tôn trọng `prefers-reduced-motion` + `data-ui-level="0"`.
 */
export function MacFluidDisclosure({
  open,
  children,
  className,
  contentClassName,
  clipRadius = '18px',
  openDurationMs,
  closeDurationMs,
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

  useIsomorphicLayoutEffect(() => {
    const slotEl = slotRef.current;
    const prevPhase = prevPhaseRef.current;
    prevPhaseRef.current = phase;

    if (!slotEl) return;

    if (phase === 'open' && (prevPhase === 'closed' || prevPhase === 'closing')) {
      const contentEl = contentRef.current;
      if (!contentEl) return;
      const h = contentEl.offsetHeight;
      if (h <= 0.5) return;
      scheduleDisclosureOp({
        kind: 'open',
        freshMount: prevPhase === 'closed',
        slotEl,
        contentEl,
        h,
        clipRadius,
        openDurationMs,
        closeDurationMs,
      });
      return;
    }

    if (phase === 'closing' && prevPhase === 'open') {
      const contentEl = contentRef.current;
      if (!contentEl) {
        setPhase('closed');
        return;
      }
      const h = contentEl.offsetHeight;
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
        openDurationMs,
        closeDurationMs,
        onCloseDone: () => {
          setPhase((cur) => (cur === 'closing' ? 'closed' : cur));
        },
      });
      return;
    }

    if (phase === 'closed' && prevPhase === 'closing') {
      // Tháo hold `fill: 'forwards'` đồng bộ ngay trước paint sau khi React đã gỡ nội dung khỏi layout
      releaseClosingHoldsForSlot(slotEl);
    }
  }, [phase, clipRadius, openDurationMs, closeDurationMs]);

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
      data-open={open ? 'true' : 'false'}
      className={cn('relative !my-0', className)}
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
  /** Hàm render nội dung cho từng trạng thái */
  renderView: (key: T, meta: { isActive: boolean; isExiting: boolean }) => ReactNode;
  className?: string;
  /** Bo góc clip-path khi chuyển giữa 2 trạng thái khác chiều cao (mặc định '16px') */
  clipRadius?: string;
}

/**
 * Chuyển đổi mượt tại chỗ giữa các khối trạng thái loại trừ nhau (ví dụ: giới thiệu MFA ↔ khối thiết lập QR).
 * - Lớp cũ tan gọn trên GPU (`opacity` + `translate3d`), lớp mới bung êm từ đúng chiều cao cũ (`clip-path` + `opacity` + `translate3d`).
 * - Tự đồng bộ kéo mượt các khối bên dưới và thẻ cha `[data-disclosure-card="true"]` nếu chiều cao thay đổi.
 */
export function MacFluidSwap<T extends string>({
  activeKey,
  renderView,
  className,
  clipRadius = '16px',
}: MacFluidSwapProps<T>) {
  const [swapState, setSwapState] = useState<{
    active: T;
    exiting: { key: T; seq: number } | null;
    seq: number;
  }>({
    active: activeKey,
    exiting: null,
    seq: 0,
  });

  if (swapState.active !== activeKey) {
    const nextSeq = swapState.seq + 1;
    setSwapState({
      active: activeKey,
      exiting: { key: swapState.active, seq: nextSeq },
      seq: nextSeq,
    });
  }

  const rootRef = useRef<HTMLDivElement | null>(null);
  const activePanelRef = useRef<HTMLDivElement | null>(null);
  const exitPanelRef = useRef<HTMLDivElement | null>(null);
  const lastHeightRef = useRef<number>(0);
  const lastSeqAnimatedRef = useRef<number>(0);
  const lastScrollTopRef = useRef<number>(0);

  // Theo dõi vị trí cuộn của khung chứa gần nhất để bù chính xác phần trình duyệt kẹp scrollTop khi khối cao → thấp
  useEffect(() => {
    const scroller = findNearestVerticalScroller(rootRef.current);
    if (!scroller) return;
    lastScrollTopRef.current = scroller.scrollTop;
    const onScroll = () => {
      lastScrollTopRef.current = scroller.scrollTop;
    };
    scroller.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      scroller.removeEventListener('scroll', onScroll);
    };
  }, []);

  // Luôn cập nhật chiều cao ổn định khi không chạy chuyển cảnh (giữ đúng prevH khi kích thước thay đổi)
  useIsomorphicLayoutEffect(() => {
    if (swapState.exiting === null && activePanelRef.current) {
      lastHeightRef.current = activePanelRef.current.offsetHeight;
    }
  });

  useIsomorphicLayoutEffect(() => {
    if (swapState.seq === 0 || swapState.seq === lastSeqAnimatedRef.current) return;
    lastSeqAnimatedRef.current = swapState.seq;

    const rootEl = rootRef.current;
    const activeEl = activePanelRef.current;
    const exitEl = exitPanelRef.current;
    const activeSeq = swapState.seq;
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
      if (activeEl) lastHeightRef.current = activeEl.offsetHeight;
      clearExit();
      return;
    }

    const prevH = exitEl?.offsetHeight || lastHeightRef.current;
    const nextH = activeEl.offsetHeight;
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

    const openMs = docTokenMs('--duration-disclosure-open', 240);
    const closeMs = docTokenMs('--duration-disclosure-close', 195);
    const easeOpen = docTokenCss('--ease-panel', FALLBACK_PANEL_EASE);
    const easeOut = docTokenCss('--ease-out', FALLBACK_FADE_EASE);
    const easeSoftFade = docTokenCss('--ease-soft-fade', FALLBACK_SOFT_FADE_EASE);

    const deltaH = nextH - prevH;
    const duration = deltaH >= 0 ? openMs : closeMs;

    // 1. Trượt GPU mượt các sibling bên dưới & mép dưới thẻ cha nếu chiều cao đổi
    if (rootEl && Math.abs(deltaH) >= 1) {
      const sibs = collectFollowingSiblings(rootEl);
      for (const sib of sibs) {
        if (typeof sib.animate !== 'function') continue;
        const liveY = readLiveTranslateY(sib);
        cancelActiveAnim(sib);
        const startY = liveY - deltaH;
        const anim = sib.animate(
          [
            { transform: `translate3d(0, ${startY.toFixed(2)}px, 0)` },
            { transform: 'translate3d(0, 0, 0)' },
          ],
          { duration, easing: easeOpen },
        );
        activeElementAnimMap.set(sib, anim);
        void anim.finished.catch(() => undefined).finally(() => {
          if (activeElementAnimMap.get(sib) === anim) activeElementAnimMap.delete(sib);
        });
      }

      const card = rootEl.closest<HTMLElement>('[data-disclosure-card="true"]');
      if (card && deltaH > 1 && typeof card.animate === 'function') {
        const cardRadius = readElementCornerRadius(card, clipRadius);
        cancelCardClipAnim(card);
        const anim = card.animate(
          [
            { clipPath: `inset(0px 0px ${deltaH.toFixed(2)}px 0px round ${cardRadius})` },
            { clipPath: `inset(0px 0px 0px 0px round ${cardRadius})` },
          ],
          { duration, easing: easeOpen },
        );
        activeCardClipAnimMap.set(card, anim);
        void anim.finished.catch(() => undefined).finally(() => {
          if (activeCardClipAnimMap.get(card) === anim) activeCardClipAnimMap.delete(card);
        });
      }
    }

    // 2. Lớp cũ tan mượt lên trên (bù lệch kẹp scrollTop khi khung cao → thấp để không nhảy giật ở khung #0)
    if (exitEl && typeof exitEl.animate === 'function') {
      cancelContentAnims(exitEl);
      const exitDuration = deltaH < -20 ? Math.round(closeMs * 0.85) : 115;
      const exitClipEnd = deltaH < -4 ? Math.abs(deltaH) : 0;
      const scrollCompY = scrollDelta < -1 ? scrollDelta : 0;
      const exitFrames: Keyframe[] =
        exitClipEnd > 0
          ? [
              {
                opacity: 1,
                transform: `translate3d(0, ${scrollCompY.toFixed(2)}px, 0)`,
                clipPath: `inset(0px 0px 0px 0px round ${clipRadius})`,
              },
              {
                opacity: 0,
                transform: `translate3d(0, ${(scrollCompY - 8).toFixed(2)}px, 0)`,
                clipPath: `inset(0px 0px ${exitClipEnd.toFixed(2)}px 0px round ${clipRadius})`,
              },
            ]
          : [
              { opacity: 1, transform: `translate3d(0, ${scrollCompY.toFixed(2)}px, 0)` },
              { opacity: 0, transform: `translate3d(0, ${(scrollCompY - 6).toFixed(2)}px, 0)` },
            ];
      const outAnim = exitEl.animate(exitFrames, {
        duration: exitDuration,
        easing: easeOut,
        fill: 'forwards',
      });
      contentAnimsMap.set(exitEl, [outAnim]);
      let cleared = false;
      const doneExit = () => {
        if (cleared) return;
        cleared = true;
        clearExit();
      };
      const timer = window.setTimeout(doneExit, exitDuration + 80);
      void outAnim.finished.catch(() => undefined).then(() => {
        window.clearTimeout(timer);
        doneExit();
      });
    } else {
      clearExit();
    }

    // 3. Lớp mới bung/vào mượt từ đúng đường viền cũ
    cancelContentAnims(activeEl);
    const clipStart = deltaH > 4 ? deltaH : 0;
    const enterFrames: Keyframe[] =
      clipStart > 0
        ? [
            {
              transform: 'translate3d(0, 8px, 0)',
              clipPath: `inset(0px 0px ${clipStart.toFixed(2)}px 0px round ${clipRadius})`,
            },
            {
              transform: 'translate3d(0, 0, 0)',
              clipPath: `inset(0px 0px 0px 0px round ${clipRadius})`,
            },
          ]
        : [
            { transform: 'translate3d(0, 6px, 0)' },
            { transform: 'translate3d(0, 0, 0)' },
          ];

    const geomAnim = activeEl.animate(enterFrames, {
      duration,
      easing: easeOpen,
      fill: 'backwards',
    });
    const fadeAnim = activeEl.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: Math.max(130, Math.round(duration * 0.8)),
      delay: 20,
      easing: easeSoftFade,
      fill: 'backwards',
    });
    const pair = [geomAnim, fadeAnim];
    contentAnimsMap.set(activeEl, pair);
    void Promise.all(pair.map((a) => a.finished.catch(() => undefined))).then(() => {
      if (contentAnimsMap.get(activeEl) === pair) {
        contentAnimsMap.delete(activeEl);
      }
    });
  }, [swapState.seq, clipRadius]);

  useEffect(() => {
    const activeEl = activePanelRef.current;
    const exitEl = exitPanelRef.current;
    return () => {
      if (activeEl) cancelContentAnims(activeEl);
      if (exitEl) cancelContentAnims(exitEl);
    };
  }, []);

  return (
    <div ref={rootRef} className={cn('relative min-w-0', className)}>
      {swapState.exiting && swapState.exiting.key !== swapState.active ? (
        <div
          key={`exit-${swapState.exiting.key}-${swapState.exiting.seq}`}
          ref={exitPanelRef}
          aria-hidden="true"
          inert
          className="pointer-events-none absolute inset-x-0 top-0 z-0 select-none"
        >
          {renderView(swapState.exiting.key, { isActive: false, isExiting: true })}
        </div>
      ) : null}
      <div
        key={`active-${swapState.active}`}
        ref={activePanelRef}
        className="relative z-[1]"
      >
        {renderView(swapState.active, { isActive: true, isExiting: false })}
      </div>
    </div>
  );
}

'use client';

import { useCallback, useEffect, useLayoutEffect, useRef } from 'react';

const FALLBACK_SPRING_EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';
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

function readLiveClipBottomPx(el: HTMLElement): number | null {
  if (typeof window === 'undefined') return null;
  const clip = window.getComputedStyle(el).clipPath;
  if (!clip || clip === 'none') return null;
  const match = clip.match(/inset\(\s*([-\d.]+)px(?:\s+([-\d.]+)px(?:\s+([-\d.]+)px)?)?/);
  if (!match) return null;
  const rawBottom = match[3] ?? match[1];
  const parsed = rawBottom !== undefined ? Number.parseFloat(rawBottom) : Number.NaN;
  return Number.isFinite(parsed) ? parsed : null;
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
      if (runningAnimsRef.current.length === 0) {
        snapshotGeometry(nextOpenSet);
      }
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

    // Also capture live clip & opacity if a newly opened item was interrupted mid-close
    const openedStartClipMap = new Map<K, number>();
    const openedStartOpacityMap = new Map<K, number>();
    for (const key of newlyOpened) {
      const bodyEl = bodyElsRef.current.get(key);
      if (bodyEl && bodyEl.style.position === 'absolute') {
        const liveClip = readLiveClipBottomPx(bodyEl);
        if (liveClip !== null) {
          openedStartClipMap.set(key, liveClip);
        }
        openedStartOpacityMap.set(key, readLiveOpacity(bodyEl));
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

    const springEase = docTokenCss('--ease-panel', FALLBACK_SPRING_EASE);
    const outEase = docTokenCss('--ease-panel-out', FALLBACK_FADE_EASE);
    const baseAccordionDuration = docTokenMs('--duration-accordion', 260);
    const minDuration = Math.max(240, baseAccordionDuration - 15);
    const maxDuration = Math.max(320, docTokenMs('--duration-accordion-max', 285));
    const isTransparentExit = exitingBg === 'transparent';

    // 5. Tỉ lệ thời lượng theo quãng dữ liệu thực tế (tầng ít mục nhanh gọn ~250ms, tầng nhiều khoa ~320ms êm mắt)
    let maxTravel = 0;
    for (const h of openBodyHMap.values()) maxTravel = Math.max(maxTravel, h);
    for (const info of closedLiveInfo.values()) maxTravel = Math.max(maxTravel, info.visibleH);
    for (const [key, newTop] of newTopMap.entries()) {
      const liveTop = liveTopMap.get(key) ?? newTop;
      maxTravel = Math.max(maxTravel, Math.abs(liveTop - newTop + scrollDelta));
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
      const newTop = newTopMap.get(key) ?? rowEl.offsetTop;
      const liveTop = liveTopMap.get(key) ?? newTop;
      const dy = liveTop - newTop + scrollDelta;
      if (Math.abs(dy) >= 0.5 && typeof rowEl.animate === 'function') {
        const anim = rowEl.animate(
          [
            { transform: `translate3d(0, ${dy.toFixed(2)}px, 0)` },
            { transform: 'translate3d(0, 0, 0)' },
          ],
          { duration, easing: springEase },
        );
        createdAnims.push(anim);
      }
    }

    // 8. Opening card clip-reveal + single unified body settle
    for (const key of newlyOpened) {
      const rowEl = rowElsRef.current.get(key);
      const bodyEl = bodyElsRef.current.get(key);
      const bodyH = openBodyHMap.get(key) ?? 0;

      if (rowEl && bodyH > 0 && typeof rowEl.animate === 'function') {
        const startClip = Math.min(bodyH, openedStartClipMap.get(key) ?? bodyH);
        const clipStart = isTransparentExit
          ? `inset(0px 0px ${startClip.toFixed(2)}px 0px)`
          : `inset(0px 0px ${startClip.toFixed(2)}px 0px round ${cardRadiusPx}px)`;
        const clipEnd = isTransparentExit
          ? 'inset(0px 0px 0px 0px)'
          : `inset(0px 0px 0px 0px round ${cardRadiusPx}px)`;
        const cardAnim = rowEl.animate(
          [{ clipPath: clipStart }, { clipPath: clipEnd }],
          { duration, easing: springEase },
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
            easing: springEase,
          },
        );
        createdAnims.push(bodyAnim);
      }
    }

    // 9. Closing card out-of-flow (`popLayout`) clip-out + fast clean fade-out (zero text overlap)
    for (const key of newlyClosed) {
      const bodyEl = bodyElsRef.current.get(key);
      const info = closedLiveInfo.get(key);
      if (!bodyEl || !info || info.visibleH <= 0 || typeof bodyEl.animate !== 'function') {
        continue;
      }

      const prevCssText = bodyEl.style.cssText;
      bodyEl.style.display = 'block';
      bodyEl.style.position = 'absolute';
      bodyEl.style.left = `${exitingInsetX}px`;
      bodyEl.style.right = `${exitingInsetX}px`;
      bodyEl.style.top = `calc(100% - ${exitingOverlapTopPx}px)`;
      bodyEl.style.paddingLeft = `${exitingPaddingBottomPx}px`;
      bodyEl.style.paddingRight = `${exitingPaddingBottomPx}px`;
      bodyEl.style.paddingBottom = `${exitingPaddingBottomPx}px`;
      bodyEl.style.backgroundColor = exitingBg;
      if (!isTransparentExit) {
        bodyEl.style.borderBottomLeftRadius = `${cardRadiusPx}px`;
        bodyEl.style.borderBottomRightRadius = `${cardRadiusPx}px`;
      }
      bodyEl.style.pointerEvents = 'none';
      bodyEl.style.zIndex = '1';

      const fullH = Math.max(info.fullH, bodyEl.offsetHeight);
      const startBottomClip = Math.max(0, fullH - (info.visibleH + exitingPaddingBottomPx));
      const exitFadeDuration = Math.round(duration * (isTransparentExit ? 0.56 : 0.78));
      const exitClipStart = isTransparentExit
        ? `inset(0px 0px ${startBottomClip.toFixed(2)}px 0px)`
        : `inset(0px 0px ${startBottomClip.toFixed(2)}px 0px round 0px 0px ${cardRadiusPx}px ${cardRadiusPx}px)`;
      const exitClipEnd = isTransparentExit
        ? `inset(0px 0px ${fullH.toFixed(2)}px 0px)`
        : `inset(0px 0px ${fullH.toFixed(2)}px 0px round 0px 0px ${cardRadiusPx}px ${cardRadiusPx}px)`;

      const exitClipAnim = bodyEl.animate(
        [{ clipPath: exitClipStart }, { clipPath: exitClipEnd }],
        { duration, easing: springEase, fill: 'forwards' },
      );
      const exitFadeAnim = bodyEl.animate(
        [
          { opacity: info.opacity, transform: 'translate3d(0, 0, 0)' },
          { opacity: 0, transform: 'translate3d(0, -6px, 0)' },
        ],
        {
          duration: exitFadeDuration,
          easing: outEase,
          fill: 'forwards',
        },
      );

      createdAnims.push(exitClipAnim, exitFadeAnim);

      cleanupFnsRef.current.push(() => {
        try {
          exitClipAnim.cancel();
          exitFadeAnim.cancel();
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
  }, [expandedSignature, disabled]);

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
              clipPath: 'inset(0px 0px 100% 0px round var(--radius-field))',
            },
            {
              opacity: 1,
              transform: 'translate3d(0, 0, 0)',
              clipPath: 'inset(0px 0px 0px 0px round var(--radius-field))',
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
              clipPath: 'inset(0px 0px 0px 0px round var(--radius-field))',
            },
            {
              opacity: 0,
              transform: 'translate3d(0, -4px, 0)',
              clipPath: 'inset(0px 0px 100% 0px round var(--radius-field))',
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

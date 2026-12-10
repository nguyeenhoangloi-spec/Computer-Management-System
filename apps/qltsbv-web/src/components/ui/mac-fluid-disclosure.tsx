'use client';

import { useCallback, useEffect, useLayoutEffect, useRef } from 'react';

const MAC_SPRING_EASE = 'cubic-bezier(0.32, 0.72, 0, 1)';
const MAC_FADE_EASE = 'cubic-bezier(0.23, 1, 0.32, 1)';

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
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
  } = options;

  const listElRef = useRef<HTMLDivElement | null>(null);
  const rowElsRef = useRef<Map<K, HTMLElement>>(new Map());
  const bodyElsRef = useRef<Map<K, HTMLElement>>(new Map());

  const prevLayoutTopRef = useRef<Map<K, number>>(new Map());
  const prevBodyHeightRef = useRef<Map<K, number>>(new Map());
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

  const setListRef = useCallback((el: HTMLDivElement | null) => {
    listElRef.current = el;
  }, []);

  const registerRow = useCallback((key: K, el: HTMLElement | null) => {
    if (el) rowElsRef.current.set(key, el);
    else rowElsRef.current.delete(key);
  }, []);

  const registerBody = useCallback((key: K, el: HTMLElement | null) => {
    if (el) bodyElsRef.current.set(key, el);
    else bodyElsRef.current.delete(key);
  }, []);

  // Keep layout snapshots accurate when the list container resizes while idle
  useEffect(() => {
    const listEl = listElRef.current;
    if (!listEl || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => {
      if (runningAnimsRef.current.length > 0) return;
      snapshotGeometry(prevOpenSetRef.current);
    });
    ro.observe(listEl);
    return () => ro.disconnect();
  }, [snapshotGeometry]);

  useEffect(() => {
    return () => {
      cancelInFlight();
    };
  }, [cancelInFlight]);

  useLayoutEffect(() => {
    const nextOpenSet = new Set<K>(expandedKeys);
    const prevOpenSet = prevOpenSetRef.current;
    const wasDisabled = wasDisabledRef.current;
    wasDisabledRef.current = disabled;

    if (!hasMeasuredRef.current || disabled || wasDisabled) {
      cancelInFlight();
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

    // 1. Capture live presentation values BEFORE cancelling in-flight animations
    const liveTopMap = new Map<K, number>();
    for (const [key, rowEl] of rowElsRef.current.entries()) {
      const prevTop = prevLayoutTopRef.current.get(key);
      const liveTop =
        prevTop !== undefined ? prevTop + readLiveTranslateY(rowEl) : rowEl.offsetTop;
      liveTopMap.set(key, liveTop);
    }

    const closedLiveInfo = new Map<K, { fullH: number; visibleH: number }>();
    for (const key of newlyClosed) {
      const rowEl = rowElsRef.current.get(key);
      const storedBodyH = prevBodyHeightRef.current.get(key) ?? 0;
      const liveClipBottom = rowEl ? readLiveClipBottomPx(rowEl) : null;
      const visibleH =
        liveClipBottom !== null ? Math.max(0, storedBodyH - liveClipBottom) : storedBodyH;
      closedLiveInfo.set(key, { fullH: storedBodyH, visibleH });
    }

    // Also capture live clip if a newly opened item was interrupted mid-close
    const openedStartClipMap = new Map<K, number>();
    for (const key of newlyOpened) {
      const bodyEl = bodyElsRef.current.get(key);
      if (bodyEl && bodyEl.style.position === 'absolute') {
        const liveClip = readLiveClipBottomPx(bodyEl);
        if (liveClip !== null) {
          openedStartClipMap.set(key, liveClip);
        }
      }
    }

    // 2. Cancel running animations cleanly and clear any temporary exiting overlays
    cancelInFlight();

    // 3. Measure settled new layout geometry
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

    prevOpenSetRef.current = nextOpenSet;

    // 4. Reduced motion: drop movement and clip-path, keep a short opacity fade on reveal
    if (prefersReducedMotion()) {
      for (const key of newlyOpened) {
        const bodyEl = bodyElsRef.current.get(key);
        if (bodyEl && typeof bodyEl.animate === 'function') {
          const fade = bodyEl.animate([{ opacity: 0 }, { opacity: 1 }], {
            duration: 140,
            easing: 'ease-out',
          });
          runningAnimsRef.current.push(fade);
        }
      }
      return;
    }

    // 5. Scale duration gently with travel distance so small and tall floors share one tempo
    let maxTravel = 0;
    for (const h of openBodyHMap.values()) maxTravel = Math.max(maxTravel, h);
    for (const info of closedLiveInfo.values()) maxTravel = Math.max(maxTravel, info.visibleH);
    for (const [key, newTop] of newTopMap.entries()) {
      const liveTop = liveTopMap.get(key) ?? newTop;
      maxTravel = Math.max(maxTravel, Math.abs(liveTop - newTop));
    }
    const duration = Math.round(Math.min(285, Math.max(195, 175 + maxTravel * 0.24)));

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

    // 7. Sibling FLIP glides (`transform: translate3d` only)
    for (const [key, rowEl] of rowElsRef.current.entries()) {
      const newTop = newTopMap.get(key) ?? rowEl.offsetTop;
      const liveTop = liveTopMap.get(key) ?? newTop;
      const dy = liveTop - newTop;
      if (Math.abs(dy) >= 0.5 && typeof rowEl.animate === 'function') {
        const anim = rowEl.animate(
          [
            { transform: `translate3d(0, ${dy.toFixed(2)}px, 0)` },
            { transform: 'translate3d(0, 0, 0)' },
          ],
          { duration, easing: MAC_SPRING_EASE },
        );
        createdAnims.push(anim);
      }
    }

    // 8. Opening card clip-reveal + single unified body settle (no per-child stagger)
    for (const key of newlyOpened) {
      const rowEl = rowElsRef.current.get(key);
      const bodyEl = bodyElsRef.current.get(key);
      const bodyH = openBodyHMap.get(key) ?? 0;

      if (rowEl && bodyH > 0 && typeof rowEl.animate === 'function') {
        const startClip = Math.min(bodyH, openedStartClipMap.get(key) ?? bodyH);
        const cardAnim = rowEl.animate(
          [
            { clipPath: `inset(0px 0px ${startClip.toFixed(2)}px 0px round ${cardRadiusPx}px)` },
            { clipPath: `inset(0px 0px 0px 0px round ${cardRadiusPx}px)` },
          ],
          { duration, easing: MAC_SPRING_EASE },
        );
        createdAnims.push(cardAnim);
      }

      if (bodyEl && typeof bodyEl.animate === 'function') {
        const bodyAnim = bodyEl.animate(
          [
            { opacity: 0, transform: 'translate3d(0, -5px, 0)' },
            { opacity: 1, transform: 'translate3d(0, 0, 0)' },
          ],
          {
            duration: Math.round(duration * 0.9),
            easing: MAC_FADE_EASE,
          },
        );
        createdAnims.push(bodyAnim);
      }
    }

    // 9. Closing card out-of-flow (`popLayout`) clip-out + fade-out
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
      bodyEl.style.borderBottomLeftRadius = `${cardRadiusPx}px`;
      bodyEl.style.borderBottomRightRadius = `${cardRadiusPx}px`;
      bodyEl.style.pointerEvents = 'none';
      bodyEl.style.zIndex = '1';

      const fullH = Math.max(info.fullH, bodyEl.offsetHeight);
      const startBottomClip = Math.max(0, fullH - info.visibleH);

      const exitClipAnim = bodyEl.animate(
        [
          {
            clipPath: `inset(0px 0px ${startBottomClip.toFixed(2)}px 0px round 0px 0px ${cardRadiusPx}px ${cardRadiusPx}px)`,
            transform: 'translate3d(0, 0, 0)',
          },
          {
            clipPath: `inset(0px 0px ${fullH.toFixed(2)}px 0px round 0px 0px ${cardRadiusPx}px ${cardRadiusPx}px)`,
            transform: 'translate3d(0, -4px, 0)',
          },
        ],
        { duration, easing: MAC_SPRING_EASE, fill: 'forwards' },
      );

      const exitFadeAnim = bodyEl.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: Math.round(duration * 0.78),
        easing: MAC_FADE_EASE,
        fill: 'forwards',
      });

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

'use client';

import * as React from 'react';
import { createPortal } from 'react-dom';
import { X } from '@/components/icons/qltsbv-icons';
import { cn } from '@/lib/utils';

const DRAG_COMMIT_THRESHOLD_PX = 8;
const DISMISS_VELOCITY_PX_PER_MS = 0.52;
const DISMISS_MAX_OFFSET_PX = 136;
const DISMISS_RATIO = 0.32;
const RUBBERBAND_UPWARD_MAX_PX = 32;
const RUBBERBAND_UPWARD_STIFFNESS = 0.22;

function tinhRubberbandDocAm(overshootPx: number): number {
  if (overshootPx <= 0) return 0;
  const scaled = overshootPx * RUBBERBAND_UPWARD_STIFFNESS;
  return (RUBBERBAND_UPWARD_MAX_PX * scaled) / (RUBBERBAND_UPWARD_MAX_PX + scaled);
}

const InsideSheetContext = React.createContext(false);

/** Đánh dấu vùng con đang nằm trong Bottom Sheet / Dialog để Select lồng bên trong tự chuyển sang Popup gọn. */
export function InsideSheetProvider({ children }: { children: React.ReactNode }) {
  return <InsideSheetContext.Provider value={true}>{children}</InsideSheetContext.Provider>;
}

export function useIsInsideSheet(): boolean {
  return React.useContext(InsideSheetContext);
}

function isReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  return (
    document.documentElement.dataset.uiLevel === '0' ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

function setSwipingState(el: HTMLElement | null | undefined, active: boolean): void {
  if (!el) return;
  if (active) {
    el.setAttribute('data-swiping', 'true');
  } else {
    el.removeAttribute('data-swiping');
  }
}

function setSheetTransform(el: HTMLElement | null | undefined, value: string): void {
  if (!el) return;
  if (value) {
    el.style.setProperty('transform', value);
  } else {
    el.style.removeProperty('transform');
  }
}

function setElementTransition(el: HTMLElement | null | undefined, value: string): void {
  if (!el) return;
  if (value) {
    el.style.setProperty('transition', value);
  } else {
    el.style.removeProperty('transition');
  }
}

function setOverlayOpacity(el: HTMLElement | null | undefined, value: string): void {
  if (!el) return;
  if (value) {
    el.style.setProperty('opacity', value);
  } else {
    el.style.removeProperty('opacity');
  }
}

function findScrollableAncestor(target: EventTarget | null, boundary: HTMLElement): HTMLElement | null {
  let node = target instanceof HTMLElement ? target : target instanceof Node ? target.parentElement : null;
  while (node && node !== boundary) {
    const cs = window.getComputedStyle(node);
    const oy = cs.overflowY;
    if ((oy === 'auto' || oy === 'scroll') && node.scrollHeight > node.clientHeight + 2) {
      return node;
    }
    node = node.parentElement;
  }
  return null;
}

export interface UseBottomSheetDragOptions {
  sheetRef: React.RefObject<HTMLElement | null>;
  overlayRef?: React.RefObject<HTMLElement | null>;
  enabled: boolean;
  onDismiss: () => void;
}

/**
 * 1:1 Pointer-tracked vertical drag-to-dismiss hook for Telegram/iOS-style Bottom Sheets.
 * - Track phase: writes direct GPU `transform` & linked overlay `opacity` without React re-renders.
 * - Release phase: dismisses on distance OR flick velocity, otherwise snaps back cleanly.
 */
export function useBottomSheetDrag({
  sheetRef,
  overlayRef,
  enabled,
  onDismiss,
}: UseBottomSheetDragOptions) {
  const onDismissRef = React.useRef(onDismiss);
  React.useEffect(() => {
    onDismissRef.current = onDismiss;
  }, [onDismiss]);

  const dragStateRef = React.useRef<{
    pointerId: number | null;
    startY: number;
    startX: number;
    lastY: number;
    fromHandle: boolean;
    committed: boolean;
    sheetHeight: number;
    samples: Array<{ y: number; t: number }>;
  }>({
    pointerId: null,
    startY: 0,
    startX: 0,
    lastY: 0,
    fromHandle: false,
    committed: false,
    sheetHeight: 400,
    samples: [],
  });

  const dismissCleanupTimerRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    return () => {
      if (dismissCleanupTimerRef.current !== null) {
        window.clearTimeout(dismissCleanupTimerRef.current);
        dismissCleanupTimerRef.current = null;
      }
    };
  }, []);

  const resetVisuals = React.useCallback(() => {
    if (dismissCleanupTimerRef.current !== null) {
      window.clearTimeout(dismissCleanupTimerRef.current);
      dismissCleanupTimerRef.current = null;
    }
    const sheet = sheetRef.current;
    const overlay = overlayRef?.current ?? null;
    setSwipingState(sheet, false);
    setSwipingState(overlay, false);
    setElementTransition(sheet, '');
    setElementTransition(overlay, '');
    setSheetTransform(sheet, '');
    setOverlayOpacity(overlay, '');
  }, [overlayRef, sheetRef]);

  const onPointerDown = React.useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      if (!enabled) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (e.isPrimary === false) return;

      const sheet = sheetRef.current;
      if (!sheet) return;

      const targetEl = e.target instanceof Element ? e.target : null;
      if (targetEl?.closest('[data-sheet-no-drag="true"]')) return;

      const fromHandle = Boolean(targetEl?.closest('[data-sheet-drag-handle="true"]'));

      // Outside the handle, skip interactive form controls so taps/typing/sliders stay crisp
      if (
        !fromHandle &&
        targetEl?.closest('input, textarea, select, [contenteditable="true"], [role="slider"]')
      ) {
        return;
      }

      // If starting inside a scrolled list that isn't at top, let native scroll handle it
      if (!fromHandle) {
        const scroller = findScrollableAncestor(e.target, sheet);
        if (scroller && scroller.scrollTop > 2) return;
      }

      const rect = sheet.getBoundingClientRect();
      dragStateRef.current = {
        pointerId: e.pointerId,
        startY: e.clientY,
        startX: e.clientX,
        lastY: 0,
        fromHandle,
        committed: false,
        sheetHeight: Math.max(240, rect.height),
        samples: [{ y: e.clientY, t: performance.now() }],
      };
    },
    [enabled, sheetRef],
  );

  const onPointerMove = React.useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      const st = dragStateRef.current;
      if (st.pointerId === null || e.pointerId !== st.pointerId) return;
      const sheet = sheetRef.current;
      if (!sheet) return;

      const dy = e.clientY - st.startY;
      const dx = e.clientX - st.startX;

      if (!st.committed) {
        if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > DRAG_COMMIT_THRESHOLD_PX) {
          // Horizontal gesture (e.g. scrolling horizontal pills) — cancel sheet drag
          st.pointerId = null;
          return;
        }
        // Allow upward rubber-band when dragging directly on the top grabber handle,
        // or downward drag from the handle / scrollTop=0
        const vuotNguongXuong = dy > DRAG_COMMIT_THRESHOLD_PX;
        const vuotNguongLenTuHandle = st.fromHandle && dy < -DRAG_COMMIT_THRESHOLD_PX;
        if (!vuotNguongXuong && !vuotNguongLenTuHandle) return;

        if (!st.fromHandle) {
          const scroller = findScrollableAncestor(e.target, sheet);
          if (scroller && scroller.scrollTop > 2) {
            st.pointerId = null;
            return;
          }
        }

        st.committed = true;
        setSwipingState(sheet, true);
        setSwipingState(overlayRef?.current, true);
        try {
          sheet.setPointerCapture(e.pointerId);
        } catch {
          // Ignore if capture is rejected by synthetic events
        }
      }

      const visualY = dy >= 0 ? dy : -tinhRubberbandDocAm(-dy);
      st.lastY = visualY;

      setSheetTransform(sheet, `translate3d(0, ${visualY.toFixed(1)}px, 0)`);

      const overlay = overlayRef?.current;
      if (overlay) {
        const progress = visualY <= 0 ? 0 : Math.max(0, Math.min(1, visualY / st.sheetHeight));
        setOverlayOpacity(overlay, String(Math.max(0.08, 1 - progress * 0.92)));
      }

      const now = performance.now();
      st.samples.push({ y: e.clientY, t: now });
      if (st.samples.length > 5) st.samples.shift();
    },
    [overlayRef, sheetRef],
  );

  const finishDrag = React.useCallback(
    (e: React.PointerEvent<HTMLElement>, cancelled: boolean) => {
      const st = dragStateRef.current;
      if (st.pointerId === null || e.pointerId !== st.pointerId) return;
      const sheet = sheetRef.current;
      const wasCommitted = st.committed;
      const lastY = st.lastY;
      const height = st.sheetHeight;
      const samples = st.samples;
      st.pointerId = null;
      st.committed = false;

      if (sheet) {
        try {
          if (sheet.hasPointerCapture(e.pointerId)) {
            sheet.releasePointerCapture(e.pointerId);
          }
        } catch {
          // Ignore
        }
      }

      if (!wasCommitted) return;

      let velocityY = 0;
      if (!cancelled && samples.length >= 2) {
        const first = samples[0]!;
        const last = samples[samples.length - 1]!;
        const dt = last.t - first.t;
        if (dt > 4) {
          velocityY = (last.y - first.y) / dt;
        }
      }

      const dismissThreshold = Math.min(DISMISS_MAX_OFFSET_PX, height * DISMISS_RATIO);
      const shouldDismiss =
        !cancelled && lastY > 12 && (lastY >= dismissThreshold || velocityY >= DISMISS_VELOCITY_PX_PER_MS);

      if (shouldDismiss) {
        const overlay = overlayRef?.current ?? null;
        const reduced = isReducedMotion();
        setSwipingState(sheet, false);
        setSwipingState(overlay, false);
        // Animate directly from the current dragged offset to offscreen so there is zero 1-frame snap-back
        if (sheet) {
          setElementTransition(
            sheet,
            reduced ? 'none' : 'transform var(--duration-side-sheet-out) var(--ease-side-sheet-out)',
          );
          setSheetTransform(sheet, 'translate3d(0, 100%, 0)');
        }
        if (overlay) {
          setElementTransition(
            overlay,
            reduced ? 'none' : 'opacity var(--duration-side-sheet-out) var(--ease-side-sheet-out)',
          );
          setOverlayOpacity(overlay, '0');
        }
        onDismissRef.current();
        if (dismissCleanupTimerRef.current !== null) {
          window.clearTimeout(dismissCleanupTimerRef.current);
        }
        // Safety recovery: if a guarded dialog refused to close (e.g. saving in flight), restore cleanly
        dismissCleanupTimerRef.current = window.setTimeout(() => {
          dismissCleanupTimerRef.current = null;
          const currentSheet = sheetRef.current;
          if (currentSheet && currentSheet.isConnected && currentSheet.getAttribute('data-state') === 'open') {
            resetVisuals();
          }
        }, 260);
      } else {
        resetVisuals();
      }
    },
    [overlayRef, resetVisuals, sheetRef],
  );

  const onPointerUp = React.useCallback(
    (e: React.PointerEvent<HTMLElement>) => finishDrag(e, false),
    [finishDrag],
  );

  const onPointerCancel = React.useCallback(
    (e: React.PointerEvent<HTMLElement>) => finishDrag(e, true),
    [finishDrag],
  );

  return {
    resetVisuals,
    dragHandlers: enabled
      ? {
          onPointerDown,
          onPointerMove,
          onPointerUp,
          onPointerCancel,
        }
      : {},
  };
}

export interface MobileBottomSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: React.ReactNode;
  ariaLabel?: string;
  headerExtra?: React.ReactNode;
  footer?: React.ReactNode;
  children: React.ReactNode;
  /** Override outer z-index class (default `z-[var(--z-mobile-sheet)]`) */
  zIndexClassName?: string;
  /** Override max-height class (default `max-h-[88dvh]`) */
  maxHeightClassName?: string;
  bodyClassName?: string;
  panelClassName?: string;
  hideCloseButton?: boolean;
}

/**
 * Reusable Telegram / iOS-style Bottom Sheet for mobile filters, pickers, hubs, and menus.
 * Supports 1:1 pointer swipe-down dismissal, Esc key handling, focus restoration, and safe areas.
 */
export function MobileBottomSheet({
  open,
  onOpenChange,
  title,
  ariaLabel,
  headerExtra,
  footer,
  children,
  zIndexClassName = 'z-[var(--z-mobile-sheet)]',
  maxHeightClassName = 'max-h-[88dvh]',
  bodyClassName,
  panelClassName,
  hideCloseButton = false,
}: MobileBottomSheetProps) {
  const [mounted, setMounted] = React.useState(open);
  const [phase, setPhase] = React.useState<'open' | 'closing'>(open ? 'open' : 'closing');
  const panelRef = React.useRef<HTMLDivElement | null>(null);
  const overlayRef = React.useRef<HTMLDivElement | null>(null);
  const closeBtnRef = React.useRef<HTMLButtonElement | null>(null);
  const prevFocusRef = React.useRef<HTMLElement | null>(null);
  const hadOpenPopperOnOverlayDownRef = React.useRef(false);
  const titleId = React.useId();

  if (open && (!mounted || phase !== 'open')) {
    if (!mounted) setMounted(true);
    if (phase !== 'open') setPhase('open');
  } else if (!open && mounted && phase === 'open') {
    setPhase('closing');
  }

  const handleClose = React.useCallback(() => {
    onOpenChange(false);
  }, [onOpenChange]);

  const { dragHandlers, resetVisuals } = useBottomSheetDrag({
    sheetRef: panelRef,
    overlayRef,
    enabled: mounted && phase === 'open',
    onDismiss: handleClose,
  });

  // Focus capture/restore & unmount after exit animation completes
  React.useEffect(() => {
    if (!mounted) return;

    if (phase === 'open') {
      // Xóa mọi inline transform/opacity còn sót nếu người dùng mở lại ngay giữa nhịp vuốt đóng
      resetVisuals();
      prevFocusRef.current =
        document.activeElement instanceof HTMLElement ? document.activeElement : null;
      const raf = requestAnimationFrame(() => {
        if (closeBtnRef.current) {
          closeBtnRef.current.focus({ preventScroll: true });
        } else {
          panelRef.current?.focus({ preventScroll: true });
        }
      });
      return () => cancelAnimationFrame(raf);
    }

    const uiLevel = document.documentElement.dataset.uiLevel;
    const isLevel0 = uiLevel === '0';
    const isLevel1 = uiLevel === '1';
    const reduced = isReducedMotion();
    const panel = panelRef.current;
    let done = false;

    const finish = () => {
      if (done) return;
      done = true;
      const activeEl = document.activeElement;
      const shouldRestoreFocus =
        !activeEl ||
        activeEl === document.body ||
        (panelRef.current ? panelRef.current.contains(activeEl) : false);
      setMounted(false);
      if (shouldRestoreFocus) {
        prevFocusRef.current?.focus({ preventScroll: true });
      }
      prevFocusRef.current = null;
    };

    const onTransitionEnd = (ev: TransitionEvent) => {
      if (ev.target !== panel) return;
      if (!reduced && ev.propertyName !== 'transform') return;
      finish();
    };

    if (panel && !reduced) {
      panel.addEventListener('transitionend', onTransitionEnd);
    }

    const fallbackMs = isLevel0 ? 0 : reduced ? 130 : isLevel1 ? 185 : 240;
    const timer = window.setTimeout(finish, fallbackMs);
    return () => {
      window.clearTimeout(timer);
      if (panel && !reduced) {
        panel.removeEventListener('transitionend', onTransitionEnd);
      }
    };
  }, [mounted, phase, resetVisuals]);

  // Escape closes the topmost bottom sheet (letting any nested Popover/Menu close first)
  React.useEffect(() => {
    if (!mounted || phase !== 'open') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (
        document.querySelector(
          '[data-radix-popper-content-wrapper] [data-state="open"], [data-dialog-keep-open="true"][data-state="open"]',
        )
      ) {
        return;
      }
      const allOpenSheets = document.querySelectorAll<HTMLElement>(
        '[data-tg-bottom-sheet="true"][data-state="open"]',
      );
      const topMost = allOpenSheets[allOpenSheets.length - 1];
      if (topMost && panelRef.current && !topMost.contains(panelRef.current)) {
        return;
      }
      e.preventDefault();
      e.stopPropagation();
      handleClose();
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [mounted, phase, handleClose]);

  if (!mounted || typeof document === 'undefined') return null;

  return createPortal(
    <div
      data-tg-bottom-sheet="true"
      data-state={phase === 'open' ? 'open' : 'closed'}
      className={cn(
        'khong-in fixed inset-0 flex flex-col justify-end',
        phase === 'open' ? 'pointer-events-auto' : 'pointer-events-none',
        zIndexClassName,
      )}
    >
      <div
        ref={overlayRef}
        data-state={phase === 'open' ? 'open' : 'closed'}
        onPointerDown={() => {
          hadOpenPopperOnOverlayDownRef.current = Boolean(
            document.querySelector('[data-radix-popper-content-wrapper] [data-state="open"]'),
          );
        }}
        onClick={() => {
          if (hadOpenPopperOnOverlayDownRef.current) {
            hadOpenPopperOnOverlayDownRef.current = false;
            return;
          }
          handleClose();
        }}
        aria-hidden="true"
        className="tg-bottom-sheet-overlay fixed inset-0"
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        aria-label={!title ? ariaLabel : undefined}
        tabIndex={-1}
        data-state={phase === 'open' ? 'open' : 'closed'}
        className={cn(
          'tg-bottom-sheet-panel relative z-10 flex w-full flex-col overflow-hidden text-[var(--text-primary)] outline-none',
          maxHeightClassName,
          panelClassName,
        )}
        {...dragHandlers}
      >
        {/* Top grabber zone — touch-action: pan-x so vertical drag tracks 1:1 without page scroll fight */}
        <div
          data-sheet-drag-handle="true"
          className="flex shrink-0 flex-col pt-2.5 select-none [touch-action:pan-x]"
        >
          <div className="mx-auto mb-2 flex justify-center">
            <span className="tg-sheet-grabber" aria-hidden="true" />
          </div>
          {title || headerExtra || !hideCloseButton ? (
            <div className="flex min-h-[38px] items-center justify-between gap-2 px-5 pb-2">
              <div className="min-w-0 flex-1">
                {title ? (
                  <h2
                    id={titleId}
                    className="truncate text-[length:var(--text-dialog-title)] font-semibold leading-snug tracking-[-0.02em] text-[var(--text-primary)]"
                  >
                    {title}
                  </h2>
                ) : null}
              </div>
              <div className="flex shrink-0 items-center gap-2" data-sheet-no-drag="true">
                {headerExtra}
                {!hideCloseButton ? (
                  <button
                    ref={closeBtnRef}
                    type="button"
                    onClick={handleClose}
                    aria-label="Đóng"
                    className="mac-close-btn -mr-1.5"
                  >
                    <X aria-hidden="true" />
                  </button>
                ) : null}
              </div>
            </div>
          ) : null}
        </div>

        {/* Scrollable content body */}
        <InsideSheetProvider>
          <div
            className={cn(
              'mac-scroll-clean min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-1',
              footer && 'pb-3',
              bodyClassName,
            )}
          >
            {children}
          </div>

          {/* Optional sticky action footer — không viền cắt ngang chuẩn Telegram */}
          {footer ? (
            <div
              data-sheet-no-drag="true"
              className="shrink-0 bg-[var(--tg-sheet-bg)] px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-2.5"
            >
              {footer}
            </div>
          ) : null}
        </InsideSheetProvider>
      </div>
    </div>,
    document.body,
  );
}

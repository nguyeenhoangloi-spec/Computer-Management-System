'use client';

import Link from 'next/link';
import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type FocusEventHandler,
  type MouseEventHandler,
  type PointerEventHandler,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import { cn } from '@/lib/utils';
import { Tooltip, TooltipContent } from './tooltip';

const TOOLTIP_DELAY_MS = 320;
const TOOLTIP_SKIP_DELAY_MS = 400;
const TOOLTIP_CLOSE_HOLD_MS = 140;
const TOOLTIP_SIDE_OFFSET = 6;
const TOOLTIP_COLLISION_PAD = 12;

let lastFastTooltipClosedAt = 0;

interface FastTooltipState {
  phase: 'delayed-open' | 'instant-open' | 'closed';
  side: 'top' | 'bottom' | 'left' | 'right';
  rect: { left: number; top: number; right: number; bottom: number; width: number; height: number };
}

function FastActionTooltipPortal({
  id,
  text,
  state,
}: {
  id: string;
  text: string;
  state: FastTooltipState;
}) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const [coords, setCoords] = useState<{ x: number; y: number; origin: string } | null>(null);

  useLayoutEffect(() => {
    const el = wrapRef.current;
    if (!el || typeof window === 'undefined') return;
    const tipW = el.offsetWidth;
    const tipH = el.offsetHeight;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const r = state.rect;

    let side = state.side;
    if (side === 'top' && r.top - TOOLTIP_SIDE_OFFSET - tipH < TOOLTIP_COLLISION_PAD) {
      side = 'bottom';
    } else if (side === 'bottom' && r.bottom + TOOLTIP_SIDE_OFFSET + tipH > vh - TOOLTIP_COLLISION_PAD) {
      side = 'top';
    } else if (side === 'left' && r.left - TOOLTIP_SIDE_OFFSET - tipW < TOOLTIP_COLLISION_PAD) {
      side = 'right';
    } else if (side === 'right' && r.right + TOOLTIP_SIDE_OFFSET + tipW > vw - TOOLTIP_COLLISION_PAD) {
      side = 'left';
    }

    let x = 0;
    let y = 0;
    let origin = 'bottom center';
    if (side === 'top') {
      x = r.left + r.width / 2 - tipW / 2;
      y = r.top - TOOLTIP_SIDE_OFFSET - tipH;
      origin = 'bottom center';
    } else if (side === 'bottom') {
      x = r.left + r.width / 2 - tipW / 2;
      y = r.bottom + TOOLTIP_SIDE_OFFSET;
      origin = 'top center';
    } else if (side === 'left') {
      x = r.left - TOOLTIP_SIDE_OFFSET - tipW;
      y = r.top + r.height / 2 - tipH / 2;
      origin = 'right center';
    } else {
      x = r.right + TOOLTIP_SIDE_OFFSET;
      y = r.top + r.height / 2 - tipH / 2;
      origin = 'left center';
    }

    x = Math.max(TOOLTIP_COLLISION_PAD, Math.min(vw - tipW - TOOLTIP_COLLISION_PAD, x));
    y = Math.max(TOOLTIP_COLLISION_PAD, Math.min(vh - tipH - TOOLTIP_COLLISION_PAD, y));
    setCoords({ x: Math.round(x), y: Math.round(y), origin });
  }, [state.rect, state.side, text]);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <div
      ref={wrapRef}
      style={{
        position: 'fixed',
        left: 0,
        top: 0,
        transform: coords
          ? `translate3d(${coords.x}px, ${coords.y}px, 0)`
          : 'translate3d(-9999px, -9999px, 0)',
        visibility: coords ? 'visible' : 'hidden',
      }}
      className="pointer-events-none z-[var(--z-overlay-top)]"
    >
      <div
        id={id}
        role="tooltip"
        data-state={state.phase}
        style={{ transformOrigin: coords?.origin ?? 'bottom center' }}
        className="mac-tooltip-content pointer-events-none inline-flex max-w-[var(--tooltip-max-w-sm)] items-center rounded-[var(--radius-pill)] bg-[var(--bg-tooltip)] px-2.5 py-1 text-[length:var(--text-caption)] font-medium text-[var(--text-primary)] shadow-[var(--shadow-tooltip)] select-none"
      >
        <span className="truncate">{text}</span>
      </div>
    </div>,
    document.body,
  );
}

export type TableActionTone = 'primary' | 'neutral' | 'danger' | 'muted';

const TONE_CLASSES: Record<TableActionTone, string> = {
  // Keep table row action icons monochrome neutral; rely on GlobalRipple on press without sticking gray when open
  primary:
    'text-[var(--nav-icon-color)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--icon-ghost-hover)]',
  neutral:
    'text-[var(--nav-icon-color)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--icon-ghost-hover)]',
  danger:
    'text-[var(--nav-icon-color)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--error-soft)] [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--error)]',
  muted:
    'text-[var(--nav-icon-color)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--icon-ghost-hover)]',
};

export function tableActionIconClass(
  tone: TableActionTone = 'neutral',
  disabled = false,
  className?: string,
): string {
  return cn(
    'mac-btn-glass-press inline-flex h-[var(--control-h-touch)] w-[var(--control-h-touch)] md:h-[var(--control-h-action-sm)] md:w-[var(--control-h-action-sm)] shrink-0 items-center justify-center rounded-[var(--radius-pill)] select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]',
    TONE_CLASSES[tone],
    disabled ? 'pointer-events-none opacity-40' : 'cursor-pointer',
    className,
  );
}

export interface TableActionIconButtonProps {
  /** Accessible aria-label (falls back to tooltip text if omitted) */
  nhan?: string;
  /** Short tooltip text shown on hover/focus */
  tooltip: string;
  icon: ReactNode;
  tone?: TableActionTone;
  href?: string;
  onClick?: MouseEventHandler<HTMLElement>;
  onMouseEnter?: MouseEventHandler<HTMLElement>;
  onPointerDown?: PointerEventHandler<HTMLElement>;
  disabled?: boolean;
  tooltipSide?: 'top' | 'bottom' | 'left' | 'right';
  className?: string;
}

/**
 * Circular icon-only action control for DataTable rows with zero-idle-overhead macOS-style tooltip
 * (mounts portal on demand during hover / keyboard focus so 100+ table rows never create Radix Tooltip trees at rest).
 */
export function TableActionIconButton({
  nhan,
  tooltip,
  icon,
  tone = 'neutral',
  href,
  onClick,
  onMouseEnter,
  onPointerDown,
  disabled = false,
  tooltipSide = 'top',
  className,
}: TableActionIconButtonProps) {
  const tipId = useId();
  const [tipState, setTipState] = useState<FastTooltipState | null>(null);
  const openTimerRef = useRef<number | null>(null);
  const closeTimerRef = useRef<number | null>(null);

  const clearTimers = useCallback(() => {
    if (openTimerRef.current !== null) {
      window.clearTimeout(openTimerRef.current);
      openTimerRef.current = null;
    }
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const hideTooltip = useCallback(
    (immediate = false) => {
      clearTimers();
      setTipState((prev) => {
        if (!prev) return null;
        lastFastTooltipClosedAt = Date.now();
        if (immediate) return null;
        return prev.phase === 'closed' ? prev : { ...prev, phase: 'closed' };
      });
      if (!immediate) {
        closeTimerRef.current = window.setTimeout(() => {
          closeTimerRef.current = null;
          setTipState(null);
        }, TOOLTIP_CLOSE_HOLD_MS);
      }
    },
    [clearTimers],
  );

  const scheduleShowTooltip = useCallback(
    (anchor: HTMLElement, instant: boolean) => {
      if (disabled || !tooltip) return;
      clearTimers();
      const snapRect = anchor.getBoundingClientRect();
      const rect = {
        left: snapRect.left,
        top: snapRect.top,
        right: snapRect.right,
        bottom: snapRect.bottom,
        width: snapRect.width,
        height: snapRect.height,
      };
      const withinSkipWindow = Date.now() - lastFastTooltipClosedAt < TOOLTIP_SKIP_DELAY_MS;
      if (instant || withinSkipWindow) {
        setTipState({
          phase: withinSkipWindow && !instant ? 'instant-open' : 'delayed-open',
          side: tooltipSide,
          rect,
        });
        return;
      }
      openTimerRef.current = window.setTimeout(() => {
        openTimerRef.current = null;
        const liveRect = anchor.getBoundingClientRect();
        if (liveRect.width === 0 && liveRect.height === 0) return;
        setTipState({
          phase: 'delayed-open',
          side: tooltipSide,
          rect: {
            left: liveRect.left,
            top: liveRect.top,
            right: liveRect.right,
            bottom: liveRect.bottom,
            width: liveRect.width,
            height: liveRect.height,
          },
        });
      }, TOOLTIP_DELAY_MS);
    },
    [clearTimers, disabled, tooltip, tooltipSide],
  );

  useEffect(() => () => clearTimers(), [clearTimers]);

  const isTipOpen = Boolean(tipState && tipState.phase !== 'closed');

  useEffect(() => {
    if (!isTipOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') hideTooltip(true);
    };
    const onScroll = () => hideTooltip(true);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('scroll', onScroll, true);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('scroll', onScroll, true);
    };
  }, [hideTooltip, isTipOpen]);

  const handlePointerEnter: PointerEventHandler<HTMLElement> = (e) => {
    if (e.pointerType === 'touch') return;
    scheduleShowTooltip(e.currentTarget, false);
  };

  const handlePointerLeave: PointerEventHandler<HTMLElement> = () => {
    hideTooltip(false);
  };

  const handleFocus: FocusEventHandler<HTMLElement> = (e) => {
    if (e.currentTarget.matches(':focus-visible')) {
      scheduleShowTooltip(e.currentTarget, true);
    }
  };

  const handleBlur: FocusEventHandler<HTMLElement> = () => {
    hideTooltip(true);
  };

  const handlePointerDown: PointerEventHandler<HTMLElement> = (e) => {
    hideTooltip(true);
    onPointerDown?.(e);
  };

  const handleClick: MouseEventHandler<HTMLElement> = (e) => {
    hideTooltip(true);
    onClick?.(e);
  };

  const ariaLabel = nhan ?? tooltip;
  const sharedClassName = tableActionIconClass(tone, disabled, className);
  const rippleTone = tone === 'danger' ? 'error' : undefined;

  const control = href ? (
    <Link
      href={href}
      data-ripple-tone={rippleTone}
      onClick={handleClick}
      onMouseEnter={onMouseEnter}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      onPointerDown={handlePointerDown}
      onFocus={handleFocus}
      onBlur={handleBlur}
      aria-label={ariaLabel}
      aria-describedby={isTipOpen ? tipId : undefined}
      className={sharedClassName}
    >
      <span className="relative z-[1] inline-flex items-center justify-center">{icon}</span>
    </Link>
  ) : (
    <button
      type="button"
      data-ripple-tone={rippleTone}
      onClick={handleClick}
      onMouseEnter={onMouseEnter}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      onPointerDown={handlePointerDown}
      onFocus={handleFocus}
      onBlur={handleBlur}
      disabled={disabled}
      title={disabled && tooltip ? tooltip : undefined}
      aria-label={ariaLabel}
      aria-describedby={isTipOpen ? tipId : undefined}
      className={sharedClassName}
    >
      <span className="relative z-[1] inline-flex items-center justify-center">{icon}</span>
    </button>
  );

  return (
    <>
      {control}
      {tipState ? <FastActionTooltipPortal id={tipId} text={tooltip} state={tipState} /> : null}
    </>
  );
}

/**
 * Tooltip shell for custom triggers (e.g. composing Radix DropdownMenuTrigger + TooltipTrigger).
 */
export function TableActionTooltip({
  tooltip,
  tooltipSide = 'top',
  children,
}: {
  tooltip: string;
  tooltipSide?: 'top' | 'bottom' | 'left' | 'right';
  children: ReactNode;
}) {
  return (
    <Tooltip>
      {children}
      <TooltipContent side={tooltipSide} sideOffset={6} size="sm">
        <span className="truncate">{tooltip}</span>
      </TooltipContent>
    </Tooltip>
  );
}

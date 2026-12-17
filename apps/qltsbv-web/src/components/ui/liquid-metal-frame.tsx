'use client';

import { MetalFx, type MetalFxPreset, type MetalFxVariant } from 'metal-fx';
import { useTheme } from 'next-themes';
import { useState, useSyncExternalStore, type CSSProperties, type ReactElement } from 'react';
import { cn } from '@/lib/utils';
import { useGiaoDienStore } from '@/stores/giao-dien.store';

export type LiquidMetalSurface = 'primary' | 'secondary' | 'control' | 'surface' | 'destructive';

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

function subscribeReducedMotion(onStoreChange: () => void): () => void {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return () => {};
  }
  const mq = window.matchMedia(REDUCED_MOTION_QUERY);
  mq.addEventListener('change', onStoreChange);
  return () => mq.removeEventListener('change', onStoreChange);
}

function getReducedMotionSnapshot(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(subscribeReducedMotion, getReducedMotionSnapshot, () => false);
}

export interface LiquidMetalFrameProps {
  /** Single semantic interactive element (button, anchor, etc.) */
  children: ReactElement;
  /** Semantic QLTSBV surface rendered on the wrapper behind the metal ring */
  surface?: LiquidMetalSurface;
  variant?: MetalFxVariant;
  preset?: MetalFxPreset;
  /** Keeps the metal rim energized (e.g. selected/active state) */
  active?: boolean;
  /** Disables interaction highlighting and freezes the rim */
  disabled?: boolean;
  /** Ring strength while idle (0..1) */
  idleStrength?: number;
  /** Ring strength while hovered, focused, or active (0..1) */
  activeStrength?: number;
  idleRingPx?: number;
  activeRingPx?: number;
  borderRadius?: number;
  /** Render full pill radius (9999px) regardless of Tailwind utility layer precedence */
  pill?: boolean;
  shaderScale?: number;
  /** Suppresses the wandering halo even while active */
  disableGlow?: boolean;
  className?: string;
  style?: CSSProperties;
}

/**
 * Project wrapper around `metal-fx` `<MetalFx>`:
 * - Syncs explicit `theme` from `next-themes` (`resolvedTheme`), never `auto`.
 * - Preserves host `:focus-visible` outlines and CSS fallbacks (`normalizeHostStyles={false}`).
 * - Pauses shader updates when idle, disabled, or under reduced-motion.
 */
export function LiquidMetalFrame({
  children,
  surface = 'control',
  variant = 'button',
  preset = 'silver',
  active = false,
  disabled = false,
  idleStrength = 0.22,
  activeStrength = 0.82,
  idleRingPx = 1.15,
  activeRingPx = 1.5,
  borderRadius,
  pill = false,
  shaderScale,
  disableGlow = false,
  className,
  style,
}: LiquidMetalFrameProps) {
  const { resolvedTheme } = useTheme();
  const reducedMotion = usePrefersReducedMotion();
  const mucHieuUng = useGiaoDienStore((s) => s.mucHieuUng);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);

  const tatHieuUng = mucHieuUng === 0;
  const giamGpu = mucHieuUng < 2;
  const highlighted = !disabled && !tatHieuUng && (active || hovered || focused);
  const theme = resolvedTheme === 'dark' ? 'dark' : 'light';

  const strength = disabled || tatHieuUng ? 0 : highlighted ? activeStrength : idleStrength;
  const paused = disabled || reducedMotion || giamGpu || !highlighted;
  const hideGlow = disableGlow || disabled || reducedMotion || giamGpu || !highlighted;

  return (
    <MetalFx
      variant={variant}
      preset={preset}
      theme={theme}
      strength={strength}
      paused={paused}
      disableGlow={hideGlow}
      ringCssPx={highlighted ? activeRingPx : idleRingPx}
      borderRadius={borderRadius}
      shaderScale={shaderScale}
      normalizeHostStyles={false}
      data-surface={surface}
      data-pill={pill ? 'true' : undefined}
      data-metal-active={highlighted ? 'true' : 'false'}
      data-metal-disabled={disabled ? 'true' : undefined}
      className={cn('qltsbv-metal-frame', className)}
      style={style}
      onPointerEnter={() => {
        if (!disabled) setHovered(true);
      }}
      onPointerLeave={() => setHovered(false)}
      onFocusCapture={() => {
        if (!disabled) setFocused(true);
      }}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setFocused(false);
        }
      }}
    >
      {children}
    </MetalFx>
  );
}

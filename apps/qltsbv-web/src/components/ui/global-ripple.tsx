'use client';

import { useEffect } from 'react';

const RIPPLE_TARGET_SELECTOR = [
  'button',
  'a[href]',
  '[role="button"]',
  '[role="tab"]',
  '[role="menuitem"]',
  '[role="option"]',
  '.mac-interactive-card',
  '.apple-store-card',
  '[data-ripple]',
].join(', ');

const EXCLUDED_TARGET_SELECTOR =
  'input, textarea, select, [contenteditable="true"], [role="checkbox"], [role="radio"], [role="switch"]';

const EXPLICIT_SURFACE_SELECTOR =
  '[data-ripple], .mac-btn-glass-press, .mac-nav-icon, .mac-interactive-card, .apple-store-card, [role="tab"], [role="menuitem"], [role="option"]';

const DISABLED_SELECTOR =
  ':disabled, [aria-disabled="true"], [data-disabled]:not([data-disabled="false"])';

const MAX_WAVES_PER_TARGET = 6;
const DEFAULT_FADE_DURATION_MS = 200;
const DEFAULT_EXPAND_MIN_MS = 220;
const DEFAULT_EXPAND_MAX_MS = 280;
const REDUCED_FADE_DURATION_MS = 140;
const MAX_HOLD_SAFETY_MS = 12_000;
const TOUCH_SCROLL_CANCEL_PX = 8;

function readDurationTokenMs(tokenName: string, fallbackMs: number): number {
  const raw = window.getComputedStyle(document.documentElement).getPropertyValue(tokenName).trim();
  if (!raw) return fallbackMs;
  if (raw.endsWith('ms')) {
    const parsed = Number.parseFloat(raw);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : fallbackMs;
  }
  if (raw.endsWith('s')) {
    const parsed = Number.parseFloat(raw) * 1000;
    return Number.isFinite(parsed) && parsed > 0 ? parsed : fallbackMs;
  }
  return fallbackMs;
}

function findDirectRippleLayer(host: HTMLElement): HTMLSpanElement | null {
  for (let i = host.children.length - 1; i >= 0; i -= 1) {
    const child = host.children[i];
    if (child instanceof HTMLSpanElement && child.dataset.macRippleLayer === 'true') {
      return child;
    }
  }
  return null;
}

function isBareTextLink(el: HTMLElement, computed: CSSStyleDeclaration): boolean {
  if (el.matches(EXPLICIT_SURFACE_SELECTOR)) return false;

  const hasRadius =
    parseFloat(computed.borderTopLeftRadius) > 0 ||
    parseFloat(computed.borderTopRightRadius) > 0 ||
    parseFloat(computed.borderBottomRightRadius) > 0 ||
    parseFloat(computed.borderBottomLeftRadius) > 0;
  if (hasRadius) return false;

  const hasBackground =
    computed.backgroundColor !== 'rgba(0, 0, 0, 0)' && computed.backgroundColor !== 'transparent';
  if (hasBackground) return false;

  const hasHorizontalPadding =
    parseFloat(computed.paddingLeft) >= 2 || parseFloat(computed.paddingRight) >= 2;
  return !hasHorizontalPadding;
}

function isElementDisabled(el: HTMLElement): boolean {
  if ((el as HTMLButtonElement).disabled === true) return true;
  if (el.matches(DISABLED_SELECTOR)) return true;
  return el.closest('[inert]') !== null;
}

interface ResolvedTarget {
  host: HTMLElement;
  rect: DOMRect;
  computed: CSSStyleDeclaration;
}

function resolveRippleTarget(event: PointerEvent): ResolvedTarget | null {
  if (event.isPrimary === false) return null;
  if (event.pointerType === 'mouse' && event.button !== 0) return null;
  if (!event.pointerType && event.clientX === 0 && event.clientY === 0) return null;

  const rawTarget = event.target;
  const originEl =
    rawTarget instanceof Element
      ? rawTarget
      : rawTarget instanceof Node
        ? rawTarget.parentElement
        : null;
  if (!originEl) return null;

  if (originEl.closest(EXCLUDED_TARGET_SELECTOR)) return null;

  const host = originEl.closest<HTMLElement>(RIPPLE_TARGET_SELECTOR);
  if (!host) return null;
  if (host.closest('[data-no-ripple], [data-ripple="false"]')) return null;
  if (host.matches(EXCLUDED_TARGET_SELECTOR)) return null;
  if (isElementDisabled(host)) return null;

  const rect = host.getBoundingClientRect();
  if (rect.width < 16 || rect.height < 16) return null;

  const computed = window.getComputedStyle(host);
  if (computed.pointerEvents === 'none') return null;
  if (
    computed.display === 'inline' ||
    computed.display === 'contents' ||
    computed.display.startsWith('table-')
  ) {
    return null;
  }
  if (isBareTextLink(host, computed)) return null;

  return { host, rect, computed };
}

/**
 * Telegram Web A–style pointer ripple delegate mounted once in Providers.
 * - Pointer-only (mouse primary / touch / pen); never triggers on keyboard shortcuts.
 * - GPU-only (transform scale + opacity), clipped via a self-cleaning overlay layer so
 *   focus rings and expanded ::after touch targets remain untouched.
 * - Supports rapid multi-click overlapping waves, hold-to-release fade, and reduced motion.
 */
export function GlobalRipple() {
  useEffect(() => {
    const activeCleanups = new Set<() => void>();
    const waveCleanupMap = new WeakMap<Element, () => void>();
    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const cachedExpandMin = readDurationTokenMs('--ripple-expand-min', DEFAULT_EXPAND_MIN_MS);
    const cachedExpandMax = readDurationTokenMs('--ripple-expand-max', DEFAULT_EXPAND_MAX_MS);
    const cachedFadeMs = readDurationTokenMs('--ripple-fade-duration', DEFAULT_FADE_DURATION_MS);

    const spawnRipple = (event: PointerEvent) => {
      if (document.documentElement.dataset.uiLevel === '0') return;

      const resolved = resolveRippleTarget(event);
      if (!resolved) return;

      const { host, rect, computed } = resolved;
      const pointerId = event.pointerId;
      const isMouse = event.pointerType === 'mouse';
      const prefersReducedMotion = reducedMotionQuery.matches;

      if (computed.position === 'static') {
        host.dataset.ripplePositioned = 'true';
      }

      let layer = findDirectRippleLayer(host);
      if (!layer) {
        layer = document.createElement('span');
        layer.className = 'mac-ripple-layer';
        layer.dataset.macRippleLayer = 'true';
        layer.setAttribute('aria-hidden', 'true');
        host.appendChild(layer);
      }

      while (layer.childElementCount >= MAX_WAVES_PER_TARGET) {
        const oldest = layer.firstElementChild;
        if (!oldest) break;
        const oldestCleanup = waveCleanupMap.get(oldest);
        if (oldestCleanup) {
          oldestCleanup();
        } else {
          oldest.remove();
        }
      }

      const wave = document.createElement('span');
      const startedAt = performance.now();
      let minVisibleMs: number;
      let fadeMs: number;

      if (prefersReducedMotion) {
        wave.className = 'mac-ripple-wave mac-ripple-wave--reduced';
        minVisibleMs = 120;
        fadeMs = REDUCED_FADE_DURATION_MS;
      } else {
        const x = Math.min(Math.max(event.clientX - rect.left, 0), rect.width);
        const y = Math.min(Math.max(event.clientY - rect.top, 0), rect.height);
        const maxX = Math.max(x, rect.width - x);
        const maxY = Math.max(y, rect.height - y);
        const radius = Math.hypot(maxX, maxY);
        const diameter = Math.max(Math.ceil(radius * 2.35), 44);
        const expandMs = Math.round(
          Math.min(cachedExpandMax, Math.max(cachedExpandMin, cachedExpandMin + radius * 0.25)),
        );

        wave.className = 'mac-ripple-wave';
        wave.style.width = `${diameter}px`;
        wave.style.height = `${diameter}px`;
        wave.style.left = `${x - diameter / 2}px`;
        wave.style.top = `${y - diameter / 2}px`;
        wave.style.setProperty('--ripple-expand-ms', `${expandMs}ms`);

        minVisibleMs = Math.min(90, Math.round(expandMs * 0.35));
        fadeMs = cachedFadeMs;
      }

      layer.appendChild(wave);

      let removed = false;
      let releaseScheduled = false;
      let releasing = false;
      let releaseDelayTimer: ReturnType<typeof setTimeout> | null = null;
      let fadeFallbackTimer: ReturnType<typeof setTimeout> | null = null;
      let maxHoldTimer: ReturnType<typeof setTimeout> | null = null;

      const startClientX = event.clientX;
      const startClientY = event.clientY;
      const isTouch = event.pointerType === 'touch';

      const detachReleaseListeners = () => {
        window.removeEventListener('pointerup', onPointerEnd, true);
        window.removeEventListener('pointercancel', onPointerCancel, true);
        window.removeEventListener('blur', onWindowBlur);
        if (isTouch) {
          window.removeEventListener('pointermove', onTouchMove, true);
        }
        if (isMouse) {
          host.removeEventListener('pointerleave', onHostPointerLeave);
        }
      };

      const cleanup = () => {
        if (removed) return;
        removed = true;

        if (releaseDelayTimer !== null) {
          clearTimeout(releaseDelayTimer);
          releaseDelayTimer = null;
        }
        if (fadeFallbackTimer !== null) {
          clearTimeout(fadeFallbackTimer);
          fadeFallbackTimer = null;
        }
        if (maxHoldTimer !== null) {
          clearTimeout(maxHoldTimer);
          maxHoldTimer = null;
        }

        detachReleaseListeners();
        wave.removeEventListener('transitionend', onTransitionEnd);
        activeCleanups.delete(cleanup);
        waveCleanupMap.delete(wave);

        wave.remove();

        if (layer.childElementCount === 0) {
          layer.remove();
          if (host.dataset.ripplePositioned === 'true') {
            delete host.dataset.ripplePositioned;
          }
        }
      };

      const onTransitionEnd = (ev: TransitionEvent) => {
        if (ev.target === wave && ev.propertyName === 'opacity' && releasing) {
          cleanup();
        }
      };

      const beginFadeOut = () => {
        if (removed || releasing) return;
        releasing = true;
        if (maxHoldTimer !== null) {
          clearTimeout(maxHoldTimer);
          maxHoldTimer = null;
        }
        wave.addEventListener('transitionend', onTransitionEnd);
        wave.dataset.phase = 'releasing';
        fadeFallbackTimer = setTimeout(cleanup, fadeMs + 160);
      };

      const scheduleRelease = (immediate: boolean) => {
        if (removed || releaseScheduled) return;
        releaseScheduled = true;
        detachReleaseListeners();

        const elapsed = performance.now() - startedAt;
        const waitMs = immediate ? 0 : Math.max(0, minVisibleMs - elapsed);
        if (waitMs <= 4) {
          beginFadeOut();
        } else {
          releaseDelayTimer = setTimeout(beginFadeOut, waitMs);
        }
      };

      const onPointerEnd = (ev: PointerEvent) => {
        if (ev.pointerId === pointerId) {
          scheduleRelease(false);
        }
      };

      const onPointerCancel = (ev: PointerEvent) => {
        if (ev.pointerId === pointerId) {
          scheduleRelease(true);
        }
      };

      const onTouchMove = (ev: PointerEvent) => {
        if (ev.pointerId !== pointerId) return;
        if (
          Math.abs(ev.clientX - startClientX) > TOUCH_SCROLL_CANCEL_PX ||
          Math.abs(ev.clientY - startClientY) > TOUCH_SCROLL_CANCEL_PX
        ) {
          scheduleRelease(true);
        }
      };

      const onHostPointerLeave = (ev: PointerEvent) => {
        if (ev.pointerId === pointerId) {
          scheduleRelease(false);
        }
      };

      const onWindowBlur = () => {
        scheduleRelease(true);
      };

      activeCleanups.add(cleanup);
      waveCleanupMap.set(wave, cleanup);

      window.addEventListener('pointerup', onPointerEnd, { passive: true, capture: true });
      window.addEventListener('pointercancel', onPointerCancel, { passive: true, capture: true });
      window.addEventListener('blur', onWindowBlur, { passive: true });
      if (isTouch) {
        window.addEventListener('pointermove', onTouchMove, { passive: true, capture: true });
      }
      if (isMouse) {
        host.addEventListener('pointerleave', onHostPointerLeave, { passive: true });
      }

      maxHoldTimer = setTimeout(() => scheduleRelease(true), MAX_HOLD_SAFETY_MS);
    };

    document.addEventListener('pointerdown', spawnRipple, { passive: true, capture: true });

    return () => {
      document.removeEventListener('pointerdown', spawnRipple, true);
      for (const cleanup of Array.from(activeCleanups)) {
        cleanup();
      }
      activeCleanups.clear();
    };
  }, []);

  return null;
}

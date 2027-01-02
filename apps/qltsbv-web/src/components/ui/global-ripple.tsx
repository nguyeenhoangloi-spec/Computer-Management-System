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
  'input, textarea, select, [contenteditable="true"], [role="checkbox"]:not([data-ripple="true"]), [role="radio"]:not([data-ripple="true"]), [role="switch"]:not([data-ripple="true"])';

const EXPLICIT_SURFACE_SELECTOR =
  '[data-ripple], .mac-btn-glass-press, .mac-nav-icon, .mac-interactive-card, .apple-store-card, [role="tab"], [role="menuitem"], [role="option"]';

const DISABLED_SELECTOR =
  ':disabled, [aria-disabled="true"], [data-disabled]:not([data-disabled="false"])';

const CLOSING_CONTAINER_SELECTOR = [
  '[data-state="closing"]',
  '[role="dialog"][data-state="closed"]',
  '[role="alertdialog"][data-state="closed"]',
  '[role="menu"][data-state="closed"]',
  '[role="listbox"][data-state="closed"]',
  '.mac-popover-content[data-state="closed"]',
  '.mac-dialog-shell[data-state="closed"]',
  '.mac-left-sheet-panel[data-state="closed"]',
].join(', ');

const MAX_WAVES_PER_TARGET = 6;
const DEFAULT_DURATION_MIN_MS = 620;
const DEFAULT_DURATION_MAX_MS = 700;
const REDUCED_FADE_DURATION_MS = 150;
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

  const delegateEl = originEl.closest<HTMLElement>('[data-ripple-delegate="parent"]');
  if (!delegateEl && originEl.closest(EXCLUDED_TARGET_SELECTOR)) return null;

  const host = delegateEl
    ? delegateEl.parentElement?.closest<HTMLElement>(RIPPLE_TARGET_SELECTOR) ?? null
    : originEl.closest<HTMLElement>(RIPPLE_TARGET_SELECTOR);
  if (!host) return null;
  if (host.closest('[data-no-ripple], [data-ripple="false"]')) {
    return null;
  }
  if (host.parentElement?.closest(CLOSING_CONTAINER_SELECTOR)) {
    return null;
  }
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
 * Fluid pointer ripple delegate mounted once in Providers.
 * - Pointer-only (mouse primary / touch / pen); never triggers on keyboard shortcuts.
 * - Telegram Web A-style 620–700ms wave (base diameter ~52% of major axis, scale 0 → 2,
 *   full opacity through 50% sweep then seamless fade to 0), clipped inside a self-cleaning
 *   overlay layer so focus rings and expanded ::after touch targets remain untouched.
 * - Supports rapid multi-click overlapping waves, touch-scroll cancellation, and reduced motion.
 */
export function GlobalRipple() {
  useEffect(() => {
    const activeCleanups = new Set<() => void>();
    const waveCleanupMap = new WeakMap<Element, () => void>();
    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const cachedDurationMin = readDurationTokenMs('--ripple-duration-min', DEFAULT_DURATION_MIN_MS);
    const cachedDurationMax = readDurationTokenMs('--ripple-duration-max', DEFAULT_DURATION_MAX_MS);
    const cachedReducedFadeMs = readDurationTokenMs(
      '--ripple-duration-reduced-fade',
      REDUCED_FADE_DURATION_MS,
    );

    const spawnRipple = (event: PointerEvent) => {
      if (document.documentElement.dataset.inputModality !== 'pointer') {
        document.documentElement.dataset.inputModality = 'pointer';
      }
      if (document.documentElement.dataset.uiLevel === '0') return;

      const resolved = resolveRippleTarget(event);
      if (!resolved) return;

      const { host, rect, computed } = resolved;
      const pointerId = event.pointerId;
      const isTouch = event.pointerType === 'touch';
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
      const startClientX = event.clientX;
      const startClientY = event.clientY;
      let removed = false;
      let fallbackTimer: ReturnType<typeof setTimeout> | null = null;
      let releaseDelayTimer: ReturnType<typeof setTimeout> | null = null;

      const cleanup = () => {
        if (removed) return;
        removed = true;

        if (fallbackTimer !== null) {
          clearTimeout(fallbackTimer);
          fallbackTimer = null;
        }
        if (releaseDelayTimer !== null) {
          clearTimeout(releaseDelayTimer);
          releaseDelayTimer = null;
        }

        window.removeEventListener('pointermove', onTouchMove, true);
        window.removeEventListener('pointerup', onReducedEnd, true);
        window.removeEventListener('pointercancel', onPointerCancel, true);
        window.removeEventListener('blur', onWindowBlur);
        wave.removeEventListener('animationend', onAnimationEnd);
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

      const onAnimationEnd = (ev: AnimationEvent) => {
        if (ev.target === wave) {
          cleanup();
        }
      };

      const onTransitionEnd = (ev: TransitionEvent) => {
        if (ev.target === wave && ev.propertyName === 'opacity') {
          cleanup();
        }
      };

      const cancelWaveSmoothly = () => {
        if (removed) return;
        window.removeEventListener('pointermove', onTouchMove, true);
        window.removeEventListener('pointercancel', onPointerCancel, true);
        if (prefersReducedMotion) {
          wave.dataset.phase = 'releasing';
        } else {
          wave.dataset.cancelled = 'true';
        }
        wave.addEventListener('transitionend', onTransitionEnd);
        if (fallbackTimer !== null) clearTimeout(fallbackTimer);
        fallbackTimer = setTimeout(cleanup, 180);
      };

      const onTouchMove = (ev: PointerEvent) => {
        if (ev.pointerId !== pointerId) return;
        if (
          Math.abs(ev.clientX - startClientX) > TOUCH_SCROLL_CANCEL_PX ||
          Math.abs(ev.clientY - startClientY) > TOUCH_SCROLL_CANCEL_PX
        ) {
          cancelWaveSmoothly();
        }
      };

      const onPointerCancel = (ev: PointerEvent) => {
        if (ev.pointerId === pointerId) {
          cancelWaveSmoothly();
        }
      };

      const onWindowBlur = () => {
        cancelWaveSmoothly();
      };

      const onReducedEnd = (ev: PointerEvent) => {
        if (ev.pointerId !== pointerId) return;
        window.removeEventListener('pointerup', onReducedEnd, true);
        const elapsed = performance.now() - startedAt;
        const waitMs = Math.max(0, 110 - elapsed);
        const startFade = () => {
          if (removed) return;
          wave.addEventListener('transitionend', onTransitionEnd);
          wave.dataset.phase = 'releasing';
          if (fallbackTimer !== null) clearTimeout(fallbackTimer);
          fallbackTimer = setTimeout(cleanup, cachedReducedFadeMs + 120);
        };
        if (waitMs <= 4) {
          startFade();
        } else {
          releaseDelayTimer = setTimeout(startFade, waitMs);
        }
      };

      const startedAt = performance.now();

      if (prefersReducedMotion) {
        wave.className = 'mac-ripple-wave mac-ripple-wave--reduced';
        layer.appendChild(wave);
        window.addEventListener('pointerup', onReducedEnd, { passive: true, capture: true });
        window.addEventListener('pointercancel', onPointerCancel, { passive: true, capture: true });
        window.addEventListener('blur', onWindowBlur, { passive: true });
        fallbackTimer = setTimeout(cleanup, 1500);
      } else {
        const x = Math.min(Math.max(event.clientX - rect.left, 0), rect.width);
        const y = Math.min(Math.max(event.clientY - rect.top, 0), rect.height);
        // Chuẩn Telegram Web A: đường kính gốc ~52% cạnh dài nhất (tối thiểu 24px cho nút nhỏ);
        // khi scale(0 → 2) trong 620–700ms, viền sóng tròn loang rõ từ điểm chạm rồi tan êm.
        const majorAxis = Math.max(rect.width, rect.height);
        const baseSize = Math.max(Math.round(majorAxis * 0.52), 24);
        const durationMs = Math.round(
          Math.min(cachedDurationMax, Math.max(cachedDurationMin, 600 + majorAxis * 0.35)),
        );

        wave.className = 'mac-ripple-wave';
        wave.style.width = `${baseSize}px`;
        wave.style.height = `${baseSize}px`;
        wave.style.left = `${x - baseSize / 2}px`;
        wave.style.top = `${y - baseSize / 2}px`;
        wave.style.setProperty('--ripple-duration-ms', `${durationMs}ms`);

        layer.appendChild(wave);
        wave.addEventListener('animationend', onAnimationEnd);
        if (isTouch) {
          window.addEventListener('pointermove', onTouchMove, { passive: true, capture: true });
          window.addEventListener('pointercancel', onPointerCancel, { passive: true, capture: true });
        }
        fallbackTimer = setTimeout(cleanup, durationMs + 140);
      }

      activeCleanups.add(cleanup);
      waveCleanupMap.set(wave, cleanup);
    };

    const clearPointerModality = (event: KeyboardEvent) => {
      if (
        event.key === 'Tab' ||
        event.key.startsWith('Arrow') ||
        event.key === 'Home' ||
        event.key === 'End'
      ) {
        if (document.documentElement.dataset.inputModality) {
          delete document.documentElement.dataset.inputModality;
        }
      }
    };

    document.addEventListener('pointerdown', spawnRipple, { passive: true, capture: true });
    document.addEventListener('keydown', clearPointerModality, { passive: true, capture: true });

    return () => {
      document.removeEventListener('pointerdown', spawnRipple, true);
      document.removeEventListener('keydown', clearPointerModality, true);
      for (const cleanup of Array.from(activeCleanups)) {
        cleanup();
      }
      activeCleanups.clear();
    };
  }, []);

  return null;
}

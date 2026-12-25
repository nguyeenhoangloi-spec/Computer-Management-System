'use client';

import { useSyncExternalStore } from 'react';

function subscribeMediaQuery(query: string, callback: () => void): () => void {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return () => {};
  }
  const mql = window.matchMedia(query);
  const handler = () => callback();
  if (typeof mql.addEventListener === 'function') {
    mql.addEventListener('change', handler);
    return () => mql.removeEventListener('change', handler);
  }
  mql.addListener(handler);
  return () => mql.removeListener(handler);
}

function getMediaQuerySnapshot(query: string): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia(query).matches;
}

/**
 * SSR-safe media query hook (always returns `false` on the server to prevent hydration mismatches).
 */
export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (onStoreChange) => subscribeMediaQuery(query, onStoreChange),
    () => getMediaQuerySnapshot(query),
    () => false,
  );
}

/** Phone / narrow viewport (< 768px) — activates Telegram-style Bottom Sheets & mobile lists. */
export function useIsMobile(): boolean {
  return useMediaQuery('(max-width: 767px)');
}

/** Mobile & Tablet viewport (< 1024px) — activates Floating Liquid Glass Dock & Top Pill Chrome. */
export function useIsCompactViewport(): boolean {
  return useMediaQuery('(max-width: 1023px)');
}

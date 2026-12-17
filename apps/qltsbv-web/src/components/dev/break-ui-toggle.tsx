'use client';

import { useQueryClient } from '@tanstack/react-query';
import { useState, useSyncExternalStore } from 'react';
import {
  BREAK_UI_MODES,
  getActiveBreakUiMode,
  setActiveBreakUiMode,
  type BreakUiDatasetMode,
} from '@/lib/dev-break-ui-fixtures';

const emptySubscribe = () => () => {};

/**
 * Dev-only dataset switcher for /break-ui stress testing.
 * Neutral chrome fixed at bottom-center; never rendered in production.
 */
export function BreakUiDevToggle() {
  const queryClient = useQueryClient();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const [modeOverride, setModeOverride] = useState<BreakUiDatasetMode | null>(null);
  const [collapsedOverride, setCollapsedOverride] = useState<boolean | null>(null);

  if (process.env.NODE_ENV !== 'development' || !mounted) {
    return null;
  }

  const mode = modeOverride ?? getActiveBreakUiMode();
  const hasParam = new URLSearchParams(window.location.search).has('data');
  if (!hasParam && mode === 'real') {
    return null;
  }
  const collapsed = collapsedOverride ?? false;

  function handleSelect(next: BreakUiDatasetMode) {
    setModeOverride(next);
    setActiveBreakUiMode(next);
    void queryClient.invalidateQueries();
  }

  if (collapsed) {
    return (
      <div
        className="khong-in fixed bottom-[max(0.75rem,env(safe-area-inset-bottom))] left-1/2 z-[120] -translate-x-1/2"
        style={{ fontFamily: 'system-ui, -apple-system, sans-serif' }}
      >
        <button
          type="button"
          onClick={() => setCollapsedOverride(false)}
          aria-label="Mở công cụ chuyển dữ liệu kiểm thử Break UI"
          className="rounded-full bg-neutral-200/90 px-2.5 py-1 text-xs font-medium text-neutral-700 shadow-sm ring-1 ring-black/10 dark:bg-neutral-800/90 dark:text-neutral-200 dark:ring-white/15 cursor-pointer"
        >
          Break UI: {BREAK_UI_MODES.find((m) => m.value === mode)?.label ?? 'Real'}
        </button>
      </div>
    );
  }

  return (
    <div
      role="region"
      aria-label="Chuyển tập dữ liệu kiểm thử Break UI"
      className="khong-in fixed bottom-[max(0.75rem,env(safe-area-inset-bottom))] left-1/2 z-[120] flex max-w-[calc(100vw-16px)] -translate-x-1/2 items-center gap-1 rounded-full bg-neutral-200/95 p-1 text-xs shadow-md ring-1 ring-black/10 dark:bg-neutral-800/95 dark:ring-white/15"
      style={{ fontFamily: 'system-ui, -apple-system, sans-serif' }}
    >
      <div
        role="radiogroup"
        aria-label="Tập dữ liệu"
        className="no-scrollbar flex min-w-0 items-center gap-0.5 overflow-x-auto overscroll-x-contain"
      >
        {BREAK_UI_MODES.map((item) => {
          const active = item.value === mode;
          return (
            <button
              key={item.value}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => handleSelect(item.value)}
              className={
                active
                  ? 'shrink-0 whitespace-nowrap rounded-full bg-white px-2.5 py-1 font-medium text-neutral-900 shadow-xs dark:bg-neutral-100 dark:text-neutral-950 cursor-pointer'
                  : 'shrink-0 whitespace-nowrap rounded-full px-2.5 py-1 font-medium text-neutral-700 dark:text-neutral-300 cursor-pointer'
              }
            >
              {item.label}
            </button>
          );
        })}
      </div>
      <button
        type="button"
        onClick={() => setCollapsedOverride(true)}
        aria-label="Thu gọn thanh chuyển dữ liệu kiểm thử"
        className="ml-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-neutral-600 dark:text-neutral-300 cursor-pointer"
      >
        ×
      </button>
    </div>
  );
}

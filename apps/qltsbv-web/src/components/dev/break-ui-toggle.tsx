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
        className="khong-in fixed bottom-[max(0.75rem,env(safe-area-inset-bottom))] left-1/2 z-[var(--z-overlay-top)] -translate-x-1/2"
        style={{ fontFamily: 'system-ui, -apple-system, sans-serif' }}
      >
        <button
          type="button"
          onClick={() => setCollapsedOverride(false)}
          aria-label="Mở công cụ chuyển dữ liệu kiểm thử Break UI"
          className="rounded-full bg-[var(--bg-control)] px-2.5 py-1 text-[length:var(--text-caption)] font-medium text-[var(--text-primary)] shadow-[var(--shadow-subtle)] ring-1 ring-[var(--border-strong)] cursor-pointer"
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
      className="khong-in fixed bottom-[max(0.75rem,env(safe-area-inset-bottom))] left-1/2 z-[var(--z-overlay-top)] flex max-w-[calc(100vw-16px)] -translate-x-1/2 items-center gap-1 rounded-full bg-[var(--glass-popover-solid)] p-1 text-[length:var(--text-caption)] shadow-[var(--shadow-popover)] ring-1 ring-[var(--border-strong)]"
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
                  ? 'shrink-0 whitespace-nowrap rounded-full bg-[var(--primary-solid)] px-2.5 py-1 font-medium text-[var(--text-on-primary)] shadow-[var(--shadow-subtle)] cursor-pointer'
                  : 'shrink-0 whitespace-nowrap rounded-full px-2.5 py-1 font-medium text-[var(--text-primary)] opacity-75 cursor-pointer'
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
        className="ml-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[var(--text-primary)] opacity-75 cursor-pointer"
      >
        ×
      </button>
    </div>
  );
}

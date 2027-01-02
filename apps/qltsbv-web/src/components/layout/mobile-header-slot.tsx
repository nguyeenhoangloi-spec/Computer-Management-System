'use client';

import {
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import { useTabPanelExiting } from '@/components/ui/tab-transition-stage';
import { useIsMobile } from '@/hooks/use-mobile-viewport';
import { cn } from '@/lib/utils';

export interface MobileHeaderSearchConfig {
  value: string;
  placeholder: string;
  ariaLabel?: string;
  onValueChange: (next: string) => void;
  onClear?: () => void;
  onSubmit?: () => void;
}

export interface MobileHeaderDrillConfig {
  title: string;
  backAriaLabel?: string;
  onBack: () => void;
}

interface DrillHeaderMeta {
  id: string;
  title: string;
  backAriaLabel: string;
}

interface SearchMeta {
  id: string;
  placeholder: string;
  ariaLabel: string;
}

interface SearchCallbacks {
  onValueChange: (next: string) => void;
  onClear?: () => void;
  onSubmit?: () => void;
}

interface MobileHeaderSlotActionsValue {
  setActionsHost: (el: HTMLElement | null) => void;
  setFabHost: (el: HTMLElement | null) => void;
  registerActions: () => () => void;
  openSearch: () => void;
  closeSearch: (options?: { clear?: boolean }) => void;
  updatePageSearchValue: (next: string) => void;
  clearPageSearch: () => void;
  submitPageSearch: () => void;
  registerPageSearch: (meta: SearchMeta, initialValue: string, callbacks: SearchCallbacks) => void;
  syncPageSearchCallbacks: (id: string, meta: SearchMeta, callbacks: SearchCallbacks) => void;
  syncPageSearchExternalValue: (id: string, value: string) => void;
  unregisterPageSearch: (id: string) => void;
  registerDrillHeader: (meta: DrillHeaderMeta, onBack: () => void) => void;
  syncDrillHeader: (meta: DrillHeaderMeta, onBack: () => void) => void;
  unregisterDrillHeader: (id: string) => void;
  triggerDrillBack: () => void;
}

interface MobileHeaderSlotHostsValue {
  actionsHost: HTMLElement | null;
  fabHost: HTMLElement | null;
}

interface MobileHeaderSlotStateValue {
  hasCustomActions: boolean;
  /** Page-level mobile search registration (e.g. Máy tính, Tài sản, Thiết bị CNTT, Dịch vụ CNTT) */
  pageSearchMeta: SearchMeta | null;
  pageSearchValue: string;
  searchOpen: boolean;
  /** In-page drill-down mobile header override (e.g. Khoa phòng -> Phòng & máy tính) */
  drillHeader: DrillHeaderMeta | null;
}

type MobileHeaderSlotContextValue = MobileHeaderSlotActionsValue &
  MobileHeaderSlotHostsValue &
  MobileHeaderSlotStateValue;

const NOOP = () => {};

const MobileHeaderSlotActionsContext = createContext<MobileHeaderSlotActionsValue | null>(null);
const MobileHeaderSlotHostsContext = createContext<MobileHeaderSlotHostsValue | null>(null);
const MobileHeaderSlotStateContext = createContext<MobileHeaderSlotStateValue | null>(null);

/**
 * Provides portal hosts for mobile top-right pill actions (Telegram-style `[🔍 | ☰]`),
 * bottom-right primary floating action button (`+`), and smooth Telegram Header Search Morph
 * shared across both page-level list search and global search — keeping desktop (>= 1024px) untouched.
 */
export function MobileHeaderSlotProvider({ children }: { children: ReactNode }) {
  const [actionsHost, setActionsHostState] = useState<HTMLElement | null>(null);
  const [fabHost, setFabHostState] = useState<HTMLElement | null>(null);

  const setActionsHost = useCallback((el: HTMLElement | null) => {
    setActionsHostState((prev) => (prev === el ? prev : el));
  }, []);

  const setFabHost = useCallback((el: HTMLElement | null) => {
    setFabHostState((prev) => (prev === el ? prev : el));
  }, []);
  const [customCount, setCustomCount] = useState(0);
  const [pageSearchMeta, setPageSearchMeta] = useState<SearchMeta | null>(null);
  const [pageSearchValue, setPageSearchValue] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [drillHeader, setDrillHeader] = useState<DrillHeaderMeta | null>(null);

  const activeSearchIdRef = useRef<string | null>(null);
  const callbacksRef = useRef<SearchCallbacks | null>(null);
  const activeDrillIdRef = useRef<string | null>(null);
  const drillBackRef = useRef<(() => void) | null>(null);

  const registerActions = useCallback(() => {
    setCustomCount((n) => n + 1);
    return () => {
      setCustomCount((n) => Math.max(0, n - 1));
    };
  }, []);

  const registerPageSearch = useCallback(
    (meta: SearchMeta, initialValue: string, callbacks: SearchCallbacks) => {
      activeSearchIdRef.current = meta.id;
      callbacksRef.current = callbacks;
      setPageSearchMeta(meta);
      setPageSearchValue(initialValue);
      if (initialValue.trim().length > 0) {
        setSearchOpen(true);
      }
    },
    [],
  );

  const syncPageSearchCallbacks = useCallback(
    (id: string, meta: SearchMeta, callbacks: SearchCallbacks) => {
      if (activeSearchIdRef.current !== id) return;
      callbacksRef.current = callbacks;
      setPageSearchMeta((prev) =>
        prev && prev.placeholder === meta.placeholder && prev.ariaLabel === meta.ariaLabel
          ? prev
          : meta,
      );
    },
    [],
  );

  const syncPageSearchExternalValue = useCallback((id: string, value: string) => {
    if (activeSearchIdRef.current !== id) return;
    setPageSearchValue((prev) => (prev === value ? prev : value));
  }, []);

  const unregisterPageSearch = useCallback((id: string) => {
    if (activeSearchIdRef.current !== id) return;
    activeSearchIdRef.current = null;
    callbacksRef.current = null;
    setPageSearchMeta(null);
    setPageSearchValue('');
    setSearchOpen(false);
  }, []);

  const registerDrillHeader = useCallback((meta: DrillHeaderMeta, onBack: () => void) => {
    activeDrillIdRef.current = meta.id;
    drillBackRef.current = onBack;
    setDrillHeader(meta);
  }, []);

  const syncDrillHeader = useCallback((meta: DrillHeaderMeta, onBack: () => void) => {
    if (activeDrillIdRef.current !== meta.id) return;
    drillBackRef.current = onBack;
    setDrillHeader((prev) =>
      prev && prev.title === meta.title && prev.backAriaLabel === meta.backAriaLabel ? prev : meta,
    );
  }, []);

  const unregisterDrillHeader = useCallback((id: string) => {
    if (activeDrillIdRef.current !== id) return;
    activeDrillIdRef.current = null;
    drillBackRef.current = null;
    setDrillHeader(null);
  }, []);

  const triggerDrillBack = useCallback(() => {
    drillBackRef.current?.();
  }, []);

  const openSearch = useCallback(() => {
    setSearchOpen(true);
  }, []);

  const updatePageSearchValue = useCallback((next: string) => {
    setPageSearchValue(next);
    callbacksRef.current?.onValueChange(next);
  }, []);

  const clearPageSearch = useCallback(() => {
    setPageSearchValue('');
    if (callbacksRef.current?.onClear) {
      callbacksRef.current.onClear();
    } else {
      callbacksRef.current?.onValueChange('');
    }
  }, []);

  const submitPageSearch = useCallback(() => {
    callbacksRef.current?.onSubmit?.();
  }, []);

  const closeSearch = useCallback((options?: { clear?: boolean }) => {
    setSearchOpen(false);
    if (options?.clear && activeSearchIdRef.current) {
      setPageSearchValue('');
      if (callbacksRef.current?.onClear) {
        callbacksRef.current.onClear();
      } else {
        callbacksRef.current?.onValueChange('');
      }
    }
  }, []);

  const actionsValue = useMemo<MobileHeaderSlotActionsValue>(
    () => ({
      setActionsHost,
      setFabHost,
      registerActions,
      openSearch,
      closeSearch,
      updatePageSearchValue,
      clearPageSearch,
      submitPageSearch,
      registerPageSearch,
      syncPageSearchCallbacks,
      syncPageSearchExternalValue,
      unregisterPageSearch,
      registerDrillHeader,
      syncDrillHeader,
      unregisterDrillHeader,
      triggerDrillBack,
    }),
    [
      clearPageSearch,
      closeSearch,
      openSearch,
      registerActions,
      registerDrillHeader,
      registerPageSearch,
      setActionsHost,
      setFabHost,
      submitPageSearch,
      syncDrillHeader,
      syncPageSearchCallbacks,
      syncPageSearchExternalValue,
      triggerDrillBack,
      unregisterDrillHeader,
      unregisterPageSearch,
      updatePageSearchValue,
    ],
  );

  const hostsValue = useMemo<MobileHeaderSlotHostsValue>(
    () => ({
      actionsHost,
      fabHost,
    }),
    [actionsHost, fabHost],
  );

  const stateValue = useMemo<MobileHeaderSlotStateValue>(
    () => ({
      hasCustomActions: customCount > 0,
      pageSearchMeta,
      pageSearchValue,
      searchOpen,
      drillHeader,
    }),
    [customCount, drillHeader, pageSearchMeta, pageSearchValue, searchOpen],
  );

  return (
    <MobileHeaderSlotActionsContext.Provider value={actionsValue}>
      <MobileHeaderSlotHostsContext.Provider value={hostsValue}>
        <MobileHeaderSlotStateContext.Provider value={stateValue}>
          {children}
        </MobileHeaderSlotStateContext.Provider>
      </MobileHeaderSlotHostsContext.Provider>
    </MobileHeaderSlotActionsContext.Provider>
  );
}

export function useMobileHeaderSlotContext(): MobileHeaderSlotContextValue | null {
  const actions = useContext(MobileHeaderSlotActionsContext);
  const hosts = useContext(MobileHeaderSlotHostsContext);
  const state = useContext(MobileHeaderSlotStateContext);
  return useMemo(() => {
    if (!actions || !hosts || !state) return null;
    return { ...actions, ...hosts, ...state };
  }, [actions, hosts, state]);
}

/**
 * Registers a page's inline mobile search bar directly into the Telegram-style morphing Header
 * on mobile (< 768px). Clicking 🔍 morphs the top-right pill into a full-width floating search pill
 * without shifting page layout. Returns `{ openSearch, closeSearch, searchOpen }`.
 */
export function useMobileHeaderSearch(config: MobileHeaderSearchConfig | null) {
  const actions = useContext(MobileHeaderSlotActionsContext);
  const state = useContext(MobileHeaderSlotStateContext);
  const isMobile = useIsMobile();
  const id = useId();

  const enabled = Boolean(actions && isMobile && config);
  const placeholder = config?.placeholder ?? 'Tìm kiếm';
  const ariaLabel = config?.ariaLabel ?? placeholder;
  const value = config?.value ?? '';

  const latestRef = useRef({
    value,
    placeholder,
    ariaLabel,
    onValueChange: config?.onValueChange,
    onClear: config?.onClear,
    onSubmit: config?.onSubmit,
  });

  useEffect(() => {
    latestRef.current = {
      value,
      placeholder,
      ariaLabel,
      onValueChange: config?.onValueChange,
      onClear: config?.onClear,
      onSubmit: config?.onSubmit,
    };
  });

  useEffect(() => {
    if (!actions || !enabled) return;
    const snap = latestRef.current;
    actions.registerPageSearch(
      { id, placeholder: snap.placeholder, ariaLabel: snap.ariaLabel },
      snap.value,
      {
        onValueChange: (next) => latestRef.current.onValueChange?.(next),
        onClear: () => {
          if (latestRef.current.onClear) {
            latestRef.current.onClear();
          } else {
            latestRef.current.onValueChange?.('');
          }
        },
        onSubmit: () => latestRef.current.onSubmit?.(),
      },
    );
    return () => {
      actions.unregisterPageSearch(id);
    };
  }, [actions, enabled, id]);

  useEffect(() => {
    if (!actions || !enabled) return;
    actions.syncPageSearchCallbacks(
      id,
      { id, placeholder, ariaLabel },
      {
        onValueChange: (next) => latestRef.current.onValueChange?.(next),
        onClear: () => {
          if (latestRef.current.onClear) {
            latestRef.current.onClear();
          } else {
            latestRef.current.onValueChange?.('');
          }
        },
        onSubmit: () => latestRef.current.onSubmit?.(),
      },
    );
  }, [actions, enabled, id, placeholder, ariaLabel]);

  useEffect(() => {
    if (!actions || !enabled) return;
    actions.syncPageSearchExternalValue(id, value);
  }, [actions, enabled, id, value]);

  return {
    searchOpen: state?.searchOpen ?? false,
    openSearch: actions?.openSearch ?? NOOP,
    closeSearch: actions?.closeSearch ?? NOOP,
  };
}

/**
 * Registers an in-page mobile drill-down header (replaces `[≡] Page Title` with `[<] Drill Title`
 * on `< 768px` and hooks top-left back button + left-edge swipe-back cleanly to `onBack`).
 */
export function useMobileHeaderDrill(config: MobileHeaderDrillConfig | null) {
  const actions = useContext(MobileHeaderSlotActionsContext);
  const isMobile = useIsMobile();
  const id = useId();

  const enabled = Boolean(actions && isMobile && config);
  const title = config?.title ?? '';
  const backAriaLabel = config?.backAriaLabel ?? 'Quay lại';

  const latestRef = useRef({
    title,
    backAriaLabel,
    onBack: config?.onBack,
  });

  useEffect(() => {
    latestRef.current = {
      title,
      backAriaLabel,
      onBack: config?.onBack,
    };
  });

  useEffect(() => {
    if (!actions || !enabled) return;
    const snap = latestRef.current;
    actions.registerDrillHeader(
      { id, title: snap.title, backAriaLabel: snap.backAriaLabel },
      () => latestRef.current.onBack?.(),
    );
    return () => {
      actions.unregisterDrillHeader(id);
    };
  }, [actions, enabled, id]);

  useEffect(() => {
    if (!actions || !enabled) return;
    actions.syncDrillHeader(
      { id, title, backAriaLabel },
      () => latestRef.current.onBack?.(),
    );
  }, [actions, backAriaLabel, enabled, id, title]);
}

/**
 * Portals compact icon controls directly into the single floating top-right pill on mobile (< 768px).
 * On tablet (768–1023px) and desktop (>= 1024px), pages keep their own full toolbar cleanly.
 */
export function MobileTopPillActions({ children }: { children: ReactNode }) {
  const actions = useContext(MobileHeaderSlotActionsContext);
  const hosts = useContext(MobileHeaderSlotHostsContext);
  const isMobile = useIsMobile();
  const isTabExiting = useTabPanelExiting();
  const active = Boolean(actions && isMobile && !isTabExiting);

  useEffect(() => {
    if (!active || !actions) return;
    return actions.registerActions();
  }, [actions, active]);

  if (!active || !hosts?.actionsHost) return null;
  return createPortal(children, hosts.actionsHost);
}

/**
 * Portals a primary circular Floating Action Button (FAB, e.g. `+` Add) above the right end of
 * the mobile Bottom Dock (< 768px) — matching Telegram Android 2026's clean primary action placement.
 */
export function MobileFloatingFab({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const hosts = useContext(MobileHeaderSlotHostsContext);
  const isMobile = useIsMobile();
  const isTabExiting = useTabPanelExiting();
  if (!isMobile || isTabExiting || !hosts?.fabHost) return null;
  return createPortal(
    <div className={cn('pointer-events-auto', className)}>{children}</div>,
    hosts.fabHost,
  );
}

export interface MobileTopPillButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  active?: boolean;
  badgeCount?: number;
  ariaLabel: string;
  title?: string;
  children: ReactNode;
}

/**
 * Standard compact icon button meant to sit inside the Telegram-style top-right floating pill.
 * Supports `forwardRef` and Radix `asChild` triggers (e.g. `DropdownMenuTrigger` for `⋮` / sort menus).
 */
export const MobileTopPillButton = forwardRef<HTMLButtonElement, MobileTopPillButtonProps>(
  function MobileTopPillButton(
    { active = false, badgeCount, ariaLabel, title, onClick, children, className, type = 'button', ...rest },
    ref,
  ) {
    return (
      <button
        ref={ref}
        type={type}
        onClick={onClick}
        aria-label={ariaLabel}
        title={title ?? ariaLabel}
        aria-pressed={active || undefined}
        className={cn(
          'relative inline-flex h-[40px] w-[40px] shrink-0 cursor-pointer items-center justify-center rounded-full bg-transparent text-[var(--text-primary)] transition-transform duration-[var(--duration-press)] ease-[var(--ease-out)] active:scale-[0.9] after:absolute after:-inset-0.5 after:content-[""] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)]',
          className,
        )}
        {...rest}
      >
        {children}
        {badgeCount && badgeCount > 0 ? (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-0.5 top-0.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[var(--text-primary)] px-1.5 font-mono text-[length:var(--text-caption)] font-semibold leading-none text-[var(--tg-mobile-surface)] tabular-nums"
          >
            {badgeCount}
          </span>
        ) : null}
      </button>
    );
  },
);

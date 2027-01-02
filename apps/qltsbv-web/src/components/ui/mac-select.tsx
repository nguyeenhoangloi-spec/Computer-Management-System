'use client';

import {
  memo,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type MutableRefObject,
  type RefObject,
} from 'react';
import { ChevronDown, Search, X } from '@/components/icons/qltsbv-icons';
import { MobileBottomSheet, useIsInsideSheet } from '@/components/ui/mobile-bottom-sheet';
import { Popover, PopoverAnchor, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useIsMobile } from '@/hooks/use-mobile-viewport';
import { cn } from '@/lib/utils';

export type MobileSelectMode = 'auto' | 'popup' | 'sheet';

/** Chỉ bật thanh tìm kiếm khi danh sách thật sự đủ dài (từ 16 mục trở lên, vượt hơn 2 khung hiển thị) */
const MIN_OPTIONS_FOR_SEARCH = 16;

export interface MacSelectOption {
  value: string;
  label: string;
  /** Nhãn rút gọn hiển thị trên nút bộ lọc thanh công cụ (`size="sm"`) khi chưa chọn điều kiện cụ thể */
  triggerLabel?: string;
  meta?: string;
  group?: string;
  dividerBefore?: boolean;
}

function boDauTiengViet(str: string): string {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
}

interface MacSelectProps {
  value: string;
  onChange: (nextValue: string) => void;
  options: MacSelectOption[];
  placeholder?: string;
  ariaLabel?: string;
  searchable?: boolean;
  searchPlaceholder?: string;
  size?: 'sm' | 'md';
  align?: 'start' | 'center' | 'end';
  className?: string;
  contentClassName?: string;
  disabled?: boolean;
  /** Làm nổi bật nút chọn trên thanh lọc khi đang áp dụng tiêu chí khác mặc định */
  active?: boolean;
  /** Chế độ mở danh sách chọn trên mobile (< 768px): 'auto' (popup khi trong sheet hoặc danh sách ngắn, sheet khi ngoài trang dài), 'popup' hoặc 'sheet' */
  mobileMode?: MobileSelectMode;
}

/** Tách thân danh sách bên trong Popover.Content để vừa giữ gắn trực tiếp Popover.Content dưới Popover.Portal (Radix Presence chạy đủ hiệu ứng mở & thu gọn) vừa chỉ dựng JSX các mục khi thực sự mở */
export function MacSelectDropdownBody({
  open,
  value,
  options,
  ariaLabel,
  showSearch,
  searchPlaceholder,
  listboxId,
  searchInputRef,
  keyDownHandlerRef,
  clearSearchHandlerRef,
  onSelect,
  listClassName,
  laMobile = false,
  externalQuery,
  onExternalQueryChange,
  anOTimKiemTrongDanhSach = false,
}: {
  open: boolean;
  value: string;
  options: MacSelectOption[];
  ariaLabel?: string;
  showSearch: boolean;
  searchPlaceholder: string;
  listboxId: string;
  searchInputRef: RefObject<HTMLInputElement | null>;
  keyDownHandlerRef: MutableRefObject<((e: KeyboardEvent) => void) | null>;
  clearSearchHandlerRef?: MutableRefObject<(() => boolean) | null>;
  onSelect: (val: string) => void;
  listClassName?: string;
  laMobile?: boolean;
  /** Từ khóa tìm kiếm điều khiển từ thanh trigger inline (khi bật chế độ tìm trực tiếp trên nút chọn) */
  externalQuery?: string;
  onExternalQueryChange?: (nextQuery: string) => void;
  /** Ẩn ô tìm kiếm bên trong danh sách thả xuống vì thanh trigger phía trên đã biến thành thanh tìm kiếm */
  anOTimKiemTrongDanhSach?: boolean;
}) {
  const [internalQuery, setInternalQuery] = useState('');
  const dungExternalQuery = externalQuery !== undefined;
  const query = dungExternalQuery ? externalQuery : internalQuery;
  const datQuery = useCallback(
    (next: string) => {
      if (dungExternalQuery) {
        onExternalQueryChange?.(next);
      } else {
        setInternalQuery(next);
      }
    },
    [dungExternalQuery, onExternalQueryChange],
  );
  // Khởi tạo -1 để khi mở Select không kích hoạt sẵn hover/highlight lên dòng khác (mục đang chọn tự mang nền --primary-soft)
  const [activeIdx, setActiveIdx] = useState(-1);
  const [prevOpen, setPrevOpen] = useState(open);
  const [prevQuery, setPrevQuery] = useState(query);
  if (open && !prevOpen) {
    setPrevOpen(true);
    if (!dungExternalQuery) setInternalQuery('');
    setActiveIdx(-1);
  } else if (!open && prevOpen) {
    setPrevOpen(false);
  }
  if (query !== prevQuery) {
    setPrevQuery(query);
    setActiveIdx(query.trim().length > 0 ? 0 : -1);
  }
  const listboxRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const didInitScrollRef = useRef(false);

  const filteredOptions = useMemo(() => {
    const q = boDauTiengViet(query.trim());
    if (!q) return options;
    return options.filter((opt) => boDauTiengViet(opt.label).includes(q));
  }, [options, query]);

  const safeActiveIdx =
    activeIdx < 0 || filteredOptions.length === 0
      ? -1
      : Math.min(activeIdx, filteredOptions.length - 1);
  const safeActiveIdxRef = useRef(safeActiveIdx);

  useEffect(() => {
    safeActiveIdxRef.current = safeActiveIdx;
  }, [safeActiveIdx]);

  // Cuộn tức thì 1 lần duy nhất trước paint khi vừa mở tới vùng chứa mục đang chọn
  useLayoutEffect(() => {
    if (!open) {
      didInitScrollRef.current = false;
      return;
    }
    if (didInitScrollRef.current) return;
    didInitScrollRef.current = true;
    const list = listboxRef.current;
    if (!list) return;
    const selectedIdx = options.findIndex((o) => o.value === value);
    if (selectedIdx <= 0) {
      if (list.scrollTop !== 0) list.scrollTop = 0;
      return;
    }
    const el = itemRefs.current[selectedIdx];
    if (!el) return;
    const top = el.offsetTop;
    const bottom = top + el.offsetHeight;
    if (top < list.scrollTop || bottom > list.scrollTop + list.clientHeight) {
      list.scrollTop = Math.max(0, top - Math.round((list.clientHeight - el.offsetHeight) / 2));
    }
  }, [open, options, value]);

  useEffect(() => {
    if (!open || safeActiveIdx < 0) return;
    const list = listboxRef.current;
    const el = itemRefs.current[safeActiveIdx];
    if (!list || !el) return;
    const top = el.offsetTop;
    const bottom = top + el.offsetHeight;
    if (top < list.scrollTop) {
      list.scrollTop = top;
    } else if (bottom > list.scrollTop + list.clientHeight) {
      list.scrollTop = bottom - list.clientHeight;
    }
  }, [open, safeActiveIdx]);

  useEffect(() => {
    if (!clearSearchHandlerRef) return;
    clearSearchHandlerRef.current = () => {
      if (!query) return false;
      datQuery('');
      setActiveIdx(-1);
      return true;
    };
    return () => {
      clearSearchHandlerRef.current = null;
    };
  }, [clearSearchHandlerRef, datQuery, query]);

  useEffect(() => {
    keyDownHandlerRef.current = (e: KeyboardEvent) => {
      if (typeof e.key !== 'string') return;
      if (
        showSearch &&
        searchInputRef.current &&
        e.target !== searchInputRef.current &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.altKey &&
        e.key.length === 1 &&
        e.key !== ' '
      ) {
        e.preventDefault();
        searchInputRef.current.focus({ preventScroll: true });
        datQuery(query + e.key);
        setActiveIdx(0);
        return;
      }

      if (filteredOptions.length === 0) return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        const cur = safeActiveIdxRef.current;
        const next = cur < 0 ? 0 : (cur + 1) % filteredOptions.length;
        safeActiveIdxRef.current = next;
        setActiveIdx(next);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        const cur = safeActiveIdxRef.current;
        const next =
          cur < 0
            ? filteredOptions.length - 1
            : (cur - 1 + filteredOptions.length) % filteredOptions.length;
        safeActiveIdxRef.current = next;
        setActiveIdx(next);
      } else if (e.key === 'Home' && e.target !== searchInputRef.current) {
        e.preventDefault();
        safeActiveIdxRef.current = 0;
        setActiveIdx(0);
      } else if (e.key === 'End' && e.target !== searchInputRef.current) {
        e.preventDefault();
        const next = filteredOptions.length - 1;
        safeActiveIdxRef.current = next;
        setActiveIdx(next);
      } else if (e.key === 'Enter') {
        const idxToSelect =
          safeActiveIdxRef.current >= 0
            ? safeActiveIdxRef.current
            : filteredOptions.length === 1
              ? 0
              : -1;
        if (idxToSelect >= 0) {
          e.preventDefault();
          const target = filteredOptions[idxToSelect];
          if (target) onSelect(target.value);
        }
      }
    };
    return () => {
      keyDownHandlerRef.current = null;
    };
  }, [datQuery, filteredOptions, keyDownHandlerRef, onSelect, query, searchInputRef, showSearch]);

  const hienOTimKiemBenTrong = showSearch && !anOTimKiemTrongDanhSach;

  return (
    <>
      {hienOTimKiemBenTrong ? (
        <div className="relative mb-1.5">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-[var(--icon-sm)] w-[var(--icon-sm)] -translate-y-1/2 text-[var(--text-primary)] opacity-75"
            aria-hidden="true"
          />
          <input
            ref={searchInputRef}
            type="text"
            inputMode="search"
            enterKeyHint="search"
            autoComplete="off"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            value={query}
            onChange={(e) => {
              const next = e.target.value;
              datQuery(next);
              setActiveIdx(next.trim().length > 0 ? 0 : -1);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Escape' && query && !clearSearchHandlerRef) {
                e.preventDefault();
                e.stopPropagation();
                datQuery('');
                setActiveIdx(-1);
              }
            }}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            className={cn(
              'mac-field-ring h-[var(--control-h-touch)] md:h-[var(--control-h-item)] w-full overflow-hidden rounded-[var(--radius-field)] border-0 bg-[var(--bg-input)] pl-9 text-[length:var(--text-body)] text-ellipsis text-[var(--text-primary)] placeholder:text-ellipsis placeholder:text-[var(--text-primary)] placeholder:opacity-65 motion-reduce:transition-none focus-visible:bg-[var(--bg-input)]',
              query ? 'pr-9' : 'pr-3',
            )}
          />
          {query ? (
            <button
              type="button"
              tabIndex={-1}
              aria-label="Xóa từ khóa tìm kiếm"
              onClick={() => {
                datQuery('');
                setActiveIdx(-1);
                searchInputRef.current?.focus({ preventScroll: true });
              }}
              className="absolute right-1.5 top-1/2 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-[var(--text-primary)] opacity-60 transition-[background-color,opacity] duration-[var(--duration-fast)] ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--icon-ghost-hover)] [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-100 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          ) : null}
        </div>
      ) : null}

      <div
        ref={listboxRef}
        id={listboxId}
        role="listbox"
        aria-label={ariaLabel}
        onMouseLeave={() => setActiveIdx(-1)}
        className={cn(
          'mac-scroll-clean max-h-[var(--select-list-max-h)] overflow-y-auto overscroll-contain space-y-0.5',
          listClassName,
        )}
      >
        {filteredOptions.length === 0 ? (
          <p className="px-3 py-5 text-center text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-75">
            Không tìm thấy kết quả phù hợp.
          </p>
        ) : (
          filteredOptions.map((opt, idx) => {
            const isSelected = opt.value === value;
            const isHighlighted = idx === safeActiveIdx;
            const prevGroup = idx > 0 ? filteredOptions[idx - 1]?.group : undefined;
            const showGroupHeader = Boolean(opt.group && opt.group !== prevGroup);
            return (
              <div key={`${opt.value}-${idx}`}>
                {showGroupHeader ? (
                  <div
                    role="presentation"
                    className={cn(
                      'px-3 pb-1 text-[length:var(--text-caption)] font-semibold tracking-tight text-[var(--text-primary)] opacity-75 select-none',
                      idx > 0 ? 'mt-2 pt-1.5' : 'pt-1',
                    )}
                  >
                    {opt.group}
                  </div>
                ) : null}
                <button
                  ref={(el) => {
                    itemRefs.current[idx] = el;
                  }}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onPointerMove={(e) => {
                    if (!laMobile && e.pointerType === 'mouse' && activeIdx !== idx) {
                      setActiveIdx(idx);
                    }
                  }}
                  onFocus={(e) => {
                    if (e.currentTarget.matches(':focus-visible')) {
                      setActiveIdx(idx);
                    }
                  }}
                  onClick={() => onSelect(opt.value)}
                  className={cn(
                    'flex min-h-[var(--control-h-touch)] md:min-h-[var(--control-h-item)] w-full items-center justify-between gap-2.5 rounded-[var(--radius-item)] px-3 py-2 text-left text-[length:var(--text-body)] leading-snug transition-colors duration-[var(--duration-item)] ease-[var(--ease-out)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)]',
                    isSelected
                      ? cn(
                          'font-semibold text-[var(--primary)]',
                          laMobile
                            ? 'bg-[var(--primary-soft)] active:bg-[var(--primary-soft-hover)]'
                            : isHighlighted
                              ? 'bg-[var(--primary-soft-hover)]'
                              : 'bg-[var(--primary-soft)]',
                        )
                      : cn(
                          'font-medium text-[var(--text-primary)]',
                          laMobile
                            ? 'bg-transparent active:bg-[var(--tg-mobile-card-active)]'
                            : isHighlighted
                              ? 'bg-[var(--bg-subtle)]'
                              : 'bg-transparent',
                        ),
                  )}
                >
                  <span title={opt.label} className="min-w-0 flex-1 truncate">
                    {opt.label}
                  </span>
                </button>
              </div>
            );
          })
        )}
      </div>
    </>
  );
}

export const MacSelect = memo(function MacSelect({
  value,
  onChange,
  options,
  placeholder = 'Chọn...',
  ariaLabel,
  searchable,
  searchPlaceholder = 'Tìm nhanh...',
  size = 'md',
  align = 'start',
  className,
  contentClassName,
  disabled = false,
  active = false,
  mobileMode = 'auto',
}: MacSelectProps) {
  const isMobile = useIsMobile();
  const isInsideSheet = useIsInsideSheet();
  // Chỉ dùng Bottom Sheet khi thực sự ở ngoài trang và danh sách dài; trong sheet hoặc danh sách ngắn mở Popup nổi êm mượt
  const dungBottomSheet =
    isMobile &&
    (mobileMode === 'sheet' ||
      (mobileMode === 'auto' && !isInsideSheet && options.length >= 12));
  const listboxId = useId();
  const [open, setOpen] = useState(false);
  const [inlineQuery, setInlineQuery] = useState('');
  const anchorRef = useRef<HTMLDivElement | null>(null);
  const triggerBtnRef = useRef<HTMLButtonElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const closedByOutsidePointerRef = useRef(false);
  const lastAnchorPointerDownEventRef = useRef<Event | null>(null);
  const keyDownHandlerRef = useRef<((e: KeyboardEvent) => void) | null>(null);
  const clearSearchHandlerRef = useRef<(() => boolean) | null>(null);

  // Chỉ bật tìm kiếm khi danh sách đủ dài (>= 16 mục) hoặc caller bật tường minh searchable={true}
  const showSearch =
    searchable === true
      ? options.length > 0
      : searchable !== false && options.length >= MIN_OPTIONS_FOR_SEARCH;
  // Trên Popover (Desktop & popup trong sheet), bỏ ô tìm kiếm lồng bên trong — nút chọn tự biến thành thanh tìm kiếm ngay khi mở
  const dungTimKiemTrenNut = showSearch && !dungBottomSheet;

  const selectedOption = useMemo(
    () => options.find((opt) => opt.value === value) ?? null,
    [options, value],
  );
  const triggerText = selectedOption
    ? size === 'sm' && selectedOption.triggerLabel
      ? selectedOption.triggerLabel
      : selectedOption.label
    : placeholder;

  const moVaResetTimKiem = useCallback(
    (initialQuery = '') => {
      if (disabled) return;
      closedByOutsidePointerRef.current = false;
      setInlineQuery(initialQuery);
      setOpen(true);
    },
    [disabled],
  );

  const dongVaTraFocus = useCallback(() => {
    closedByOutsidePointerRef.current = false;
    setOpen(false);
    setInlineQuery('');
    requestAnimationFrame(() => {
      triggerBtnRef.current?.focus({ preventScroll: true });
    });
  }, []);

  const handleOpenChange = useCallback((nextOpen: boolean) => {
    if (nextOpen) {
      closedByOutsidePointerRef.current = false;
      setInlineQuery('');
      setOpen(true);
      return;
    }
    const dongTuBenNgoai = closedByOutsidePointerRef.current;
    closedByOutsidePointerRef.current = false;
    setOpen(false);
    setInlineQuery('');
    if (!dongTuBenNgoai) {
      requestAnimationFrame(() => {
        triggerBtnRef.current?.focus({ preventScroll: true });
      });
    }
  }, []);

  const handleSelect = useCallback(
    (val: string) => {
      closedByOutsidePointerRef.current = false;
      onChange(val);
      setOpen(false);
      setInlineQuery('');
      if (dungTimKiemTrenNut) {
        requestAnimationFrame(() => {
          triggerBtnRef.current?.focus({ preventScroll: true });
        });
      }
    },
    [dungTimKiemTrenNut, onChange],
  );

  useLayoutEffect(() => {
    if (!dungTimKiemTrenNut || !open) return;
    const inputEl = searchInputRef.current;
    if (!inputEl) return;
    inputEl.focus({ preventScroll: true });
    const len = inputEl.value.length;
    inputEl.setSelectionRange(len, len);
  }, [dungTimKiemTrenNut, open]);

  const baseTriggerClassName = cn(
    'mac-btn-glass-press inline-flex min-w-0 max-w-full items-center justify-between gap-2 border-0 text-left text-[var(--text-primary)] disabled:cursor-not-allowed disabled:border-[1.5px] disabled:border-dashed disabled:border-[var(--border-control-disabled)] disabled:bg-[var(--bg-control-disabled)] disabled:shadow-none disabled:hover:bg-[var(--bg-control-disabled)] disabled:opacity-70 cursor-pointer',
    size === 'sm'
      ? cn(
          'min-h-[var(--control-h-touch)] md:h-[var(--control-h-toolbar)] md:min-h-[var(--control-h-toolbar)] rounded-[var(--radius-pill)] bg-[var(--tg-mobile-field-bg)] md:bg-[var(--bg-control)] px-4 text-[length:var(--text-control)] font-normal md:font-medium shadow-none md:shadow-[var(--shadow-control)] transition-[background-color,box-shadow] duration-[var(--duration-normal)] ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-control-hover)] focus-visible:outline-none focus-visible:shadow-[var(--shadow-focus-inset)]',
          !isMobile &&
            active &&
            'bg-[var(--primary-soft)] font-semibold text-[var(--primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--primary-soft-hover)]',
        )
        : cn(
            'mac-field-ring min-h-[var(--control-h-field)] rounded-[var(--radius-field)] bg-[var(--bg-input)] px-4 py-0 text-[length:var(--text-field)] leading-snug motion-reduce:transition-none focus-visible:bg-[var(--bg-input)]',
            open && 'mac-field-ring-active',
          ),
  );
  const triggerClassName = cn(baseTriggerClassName, className);

  const inlineSearchTriggerClassName = cn(
    'relative inline-flex min-w-0 w-full items-center justify-between gap-2 border-0 text-left text-[var(--text-primary)] motion-reduce:transition-none',
    disabled
      ? 'cursor-not-allowed border-[1.5px] border-dashed border-[var(--border-control-disabled)] bg-[var(--bg-control-disabled)] shadow-none opacity-70'
      : open && inlineQuery
        ? 'cursor-text'
        : 'mac-btn-glass-press cursor-pointer',
    size === 'sm'
      ? cn(
          'min-h-[var(--control-h-touch)] md:h-[var(--control-h-toolbar)] md:min-h-[var(--control-h-toolbar)] rounded-[var(--radius-pill)] px-4 py-0 text-[length:var(--text-control)] font-normal md:font-medium transition-[background-color,box-shadow] duration-[var(--duration-normal)] ease-[var(--ease-out)]',
          !disabled &&
            (open
              ? 'mac-field-ring mac-field-ring-active bg-[var(--bg-input)]'
              : cn(
                  'bg-[var(--tg-mobile-field-bg)] md:bg-[var(--bg-control)] shadow-none md:shadow-[var(--shadow-control)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-control-hover)]',
                  !isMobile &&
                    active &&
                    'bg-[var(--primary-soft)] font-semibold text-[var(--primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--primary-soft-hover)]',
                  'has-[button:focus-visible]:shadow-[var(--shadow-focus-inset)] [[data-input-modality=pointer]_&]:has-[button:focus-visible]:shadow-none md:[[data-input-modality=pointer]_&]:has-[button:focus-visible]:shadow-[var(--shadow-control)]',
                )),
        )
      : cn(
          'h-[var(--control-h-field)] min-h-[var(--control-h-field)] rounded-[var(--radius-field)] px-4 py-0 text-[length:var(--text-field)] leading-snug',
          !disabled &&
            cn(
              'mac-field-ring bg-[var(--bg-input)]',
              open && 'mac-field-ring-active',
              'has-[button:focus-visible]:shadow-[0_0_0_var(--border-focus-width)_var(--primary)] [[data-input-modality=pointer]_&]:has-[button:focus-visible]:shadow-[0_0_0_var(--border-input-width)_var(--border-input)]',
            ),
        ),
  );

  if (dungBottomSheet) {
    return (
      <>
        <button
          type="button"
          role="combobox"
          data-compact={size === 'sm' ? 'true' : undefined}
          aria-expanded={open}
          aria-controls={listboxId}
          aria-label={ariaLabel}
          disabled={disabled}
          onClick={() => setOpen(true)}
          className={triggerClassName}
        >
          <span
            title={selectedOption ? triggerText : undefined}
            className={cn('truncate', !selectedOption && 'opacity-75')}
          >
            {triggerText}
          </span>
          <ChevronDown
            aria-hidden="true"
            className={cn(
              'h-[var(--icon-sm)] w-[var(--icon-sm)] shrink-0 text-current transition-transform duration-[var(--duration-popover)] ease-[var(--ease-out)] motion-reduce:transition-none',
              open && 'rotate-180',
            )}
          />
        </button>

        <MobileBottomSheet
          open={open}
          onOpenChange={setOpen}
          title={ariaLabel || placeholder}
          zIndexClassName="z-[var(--z-popover)]"
          maxHeightClassName="max-h-[82dvh]"
        >
          <div className="py-1">
            <MacSelectDropdownBody
              open={open}
              value={value}
              options={options}
              ariaLabel={ariaLabel}
              showSearch={showSearch}
              searchPlaceholder={searchPlaceholder}
              listboxId={listboxId}
              searchInputRef={searchInputRef}
              keyDownHandlerRef={keyDownHandlerRef}
              onSelect={handleSelect}
              listClassName="max-h-[58dvh]"
              laMobile
            />
          </div>
        </MobileBottomSheet>
      </>
    );
  }

  if (dungTimKiemTrenNut) {
    return (
      <Popover open={open} onOpenChange={handleOpenChange}>
        <PopoverAnchor asChild>
          <div
            ref={anchorRef}
            onPointerDownCapture={(e) => {
              lastAnchorPointerDownEventRef.current = e.nativeEvent;
            }}
            className={cn('inline-flex min-w-0 max-w-full', className)}
          >
            <div
              data-mac-select-trigger="true"
              data-compact={size === 'sm' ? 'true' : undefined}
              data-open={open ? 'true' : 'false'}
              data-ripple={!disabled && (!open || !inlineQuery) ? 'true' : undefined}
              aria-disabled={disabled || undefined}
              onMouseDown={(e) => {
                if (disabled) return;
                if (open && !inlineQuery) {
                  e.preventDefault();
                }
              }}
              onClick={(e) => {
                if (disabled) return;
                const target = e.target as HTMLElement | null;
                if (target?.closest('button')) return;
                if (!open) {
                  moVaResetTimKiem('');
                  return;
                }
                if (!inlineQuery) {
                  dongVaTraFocus();
                  return;
                }
                searchInputRef.current?.focus({ preventScroll: true });
              }}
              className={inlineSearchTriggerClassName}
            >
              {open ? (
                <input
                  ref={searchInputRef}
                  data-mac-select-inline-input="true"
                  data-ripple-delegate={!inlineQuery ? 'parent' : undefined}
                  type="text"
                  role="combobox"
                  aria-expanded="true"
                  aria-controls={listboxId}
                  aria-autocomplete="list"
                  aria-label={ariaLabel || triggerText}
                  inputMode="search"
                  enterKeyHint="search"
                  autoComplete="off"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  value={inlineQuery}
                  placeholder={triggerText}
                  onChange={(e) => setInlineQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') {
                      // Để PopoverContent.onEscapeKeyDown (capture phase) xử lý 1 lần duy nhất:
                      // lần 1 xóa từ khóa, lần 2 chỉ đóng Popover mà không đóng nhầm Dialog cha.
                      return;
                    }
                    if (e.key === 'Tab') {
                      closedByOutsidePointerRef.current = true;
                      setOpen(false);
                      setInlineQuery('');
                      return;
                    }
                    keyDownHandlerRef.current?.(e);
                  }}
                  className={cn(
                    'h-full min-w-0 flex-1 self-stretch border-0 bg-transparent p-0 [font:inherit] leading-snug text-[var(--text-primary)] shadow-none outline-none placeholder:text-ellipsis placeholder:text-[var(--text-primary)]',
                    selectedOption ? 'placeholder:opacity-100' : 'placeholder:opacity-75',
                    !inlineQuery && 'caret-transparent cursor-pointer',
                  )}
                />
              ) : (
                <button
                  ref={triggerBtnRef}
                  type="button"
                  role="combobox"
                  data-mac-select-inline-btn="true"
                  data-ripple-delegate="parent"
                  data-compact={size === 'sm' ? 'true' : undefined}
                  aria-expanded="false"
                  aria-controls={listboxId}
                  aria-label={ariaLabel}
                  disabled={disabled}
                  onClick={() => moVaResetTimKiem('')}
                  onKeyDown={(e) => {
                    if (disabled) return;
                    if (
                      e.key === 'ArrowDown' ||
                      e.key === 'ArrowUp' ||
                      e.key === 'Enter' ||
                      e.key === ' '
                    ) {
                      e.preventDefault();
                      moVaResetTimKiem('');
                      return;
                    }
                    if (
                      !e.ctrlKey &&
                      !e.metaKey &&
                      !e.altKey &&
                      e.key.length === 1
                    ) {
                      e.preventDefault();
                      moVaResetTimKiem(e.key);
                    }
                  }}
                  className="flex h-full min-w-0 flex-1 self-stretch cursor-pointer items-center bg-transparent p-0 text-left [font:inherit] leading-snug outline-none disabled:cursor-not-allowed"
                >
                  <span
                    title={selectedOption ? triggerText : undefined}
                    className={cn('truncate', !selectedOption && 'opacity-75')}
                  >
                    {triggerText}
                  </span>
                </button>
              )}

              {/* Giữ cố định 1 nút + 1 mũi tên duy nhất suốt chu kỳ mở/đóng để xoay 0° ↔ 180° mượt đồng pha với danh sách */}
              <button
                type="button"
                tabIndex={-1}
                disabled={disabled}
                aria-label={
                  !open
                    ? 'Mở danh sách'
                    : inlineQuery
                      ? 'Xóa từ khóa tìm kiếm'
                      : 'Đóng danh sách'
                }
                onMouseDown={(e) => {
                  if (open) e.preventDefault();
                }}
                onClick={() => {
                  if (disabled) return;
                  if (!open) {
                    moVaResetTimKiem('');
                    return;
                  }
                  if (inlineQuery) {
                    setInlineQuery('');
                    searchInputRef.current?.focus({ preventScroll: true });
                    return;
                  }
                  dongVaTraFocus();
                }}
                className={cn(
                  'relative -mr-[calc((1.5rem-var(--icon-sm))/2)] inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-current transition-colors duration-[var(--duration-fast)] ease-[var(--ease-out)] disabled:cursor-not-allowed',
                  open && inlineQuery
                    ? 'cursor-pointer [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--icon-ghost-hover)]'
                    : 'pointer-events-none',
                )}
              >
                <ChevronDown
                  aria-hidden="true"
                  className={cn(
                    'h-[var(--icon-sm)] w-[var(--icon-sm)] shrink-0 text-current transition-[transform,rotate,scale,opacity] duration-[var(--duration-popover)] ease-[var(--ease-out)] motion-reduce:transition-none',
                    open ? 'rotate-180' : 'rotate-0',
                    open && inlineQuery ? 'scale-75 opacity-0' : 'scale-100 opacity-100',
                  )}
                />
                <X
                  aria-hidden="true"
                  className={cn(
                    'pointer-events-none absolute h-[var(--icon-sm)] w-[var(--icon-sm)] shrink-0 text-current transition-[transform,scale,opacity] duration-[var(--duration-fast)] ease-[var(--ease-out)] motion-reduce:transition-none',
                    open && inlineQuery ? 'scale-100 opacity-75' : 'scale-75 opacity-0',
                  )}
                />
              </button>
            </div>
          </div>
        </PopoverAnchor>

        <PopoverContent
          align={align}
          sideOffset={6}
          collisionPadding={12}
          onKeyDown={(e) => keyDownHandlerRef.current?.(e)}
          onPointerDownOutside={(e) => {
            const target = e.target as Node | null;
            const origEvent = (e.detail as { originalEvent?: Event } | undefined)?.originalEvent;
            if (
              (origEvent && origEvent === lastAnchorPointerDownEventRef.current) ||
              (target && anchorRef.current?.contains(target))
            ) {
              e.preventDefault();
              return;
            }
            closedByOutsidePointerRef.current = true;
          }}
          onInteractOutside={(e) => {
            const target = e.target as Node | null;
            const origEvent = (e.detail as { originalEvent?: Event } | undefined)?.originalEvent;
            if (
              (origEvent && origEvent === lastAnchorPointerDownEventRef.current) ||
              (target && anchorRef.current?.contains(target))
            ) {
              e.preventDefault();
            }
          }}
          onEscapeKeyDown={(e) => {
            if (clearSearchHandlerRef.current?.()) {
              e.preventDefault();
              searchInputRef.current?.focus({ preventScroll: true });
              return;
            }
            closedByOutsidePointerRef.current = false;
          }}
          onOpenAutoFocus={(e) => {
            e.preventDefault();
            const inputEl = searchInputRef.current;
            if (inputEl) {
              inputEl.focus({ preventScroll: true });
              const len = inputEl.value.length;
              inputEl.setSelectionRange(len, len);
            }
          }}
          onCloseAutoFocus={(e) => {
            e.preventDefault();
          }}
          className={cn(
            'pointer-events-auto p-1.5',
            isMobile
              ? 'min-w-[max(176px,var(--radix-popover-trigger-width))] max-w-[min(max(268px,var(--radix-popover-trigger-width)),calc(100vw-2rem))]'
              : 'min-w-[max(180px,var(--radix-popover-trigger-width))] max-w-[min(max(256px,var(--radix-popover-trigger-width)),calc(100vw-24px))]',
            contentClassName,
          )}
        >
          <MacSelectDropdownBody
            open={open}
            value={value}
            options={options}
            ariaLabel={ariaLabel}
            showSearch={showSearch}
            searchPlaceholder={searchPlaceholder}
            listboxId={listboxId}
            searchInputRef={searchInputRef}
            keyDownHandlerRef={keyDownHandlerRef}
            clearSearchHandlerRef={clearSearchHandlerRef}
            onSelect={handleSelect}
            externalQuery={inlineQuery}
            onExternalQueryChange={setInlineQuery}
            anOTimKiemTrongDanhSach
            listClassName={isMobile ? 'max-h-[min(276px,44dvh)]' : undefined}
            laMobile={isMobile}
          />
        </PopoverContent>
      </Popover>
    );
  }

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        <button
          type="button"
          role="combobox"
          data-compact={size === 'sm' ? 'true' : undefined}
          aria-expanded={open}
          aria-controls={listboxId}
          aria-label={ariaLabel}
          disabled={disabled}
          onKeyDown={(e) => {
            if (open) keyDownHandlerRef.current?.(e);
          }}
          className={triggerClassName}
        >
          <span
            title={selectedOption ? triggerText : undefined}
            className={cn('truncate', !selectedOption && 'opacity-75')}
          >
            {triggerText}
          </span>
          <ChevronDown
            aria-hidden="true"
            className={cn(
              'h-[var(--icon-sm)] w-[var(--icon-sm)] shrink-0 text-current transition-transform duration-[var(--duration-popover)] ease-[var(--ease-out)] motion-reduce:transition-none',
              open && 'rotate-180',
            )}
          />
        </button>
      </PopoverTrigger>

      <PopoverContent
        align={align}
        sideOffset={6}
        collisionPadding={12}
        onKeyDown={(e) => keyDownHandlerRef.current?.(e)}
        onEscapeKeyDown={(e) => {
          if (clearSearchHandlerRef.current?.()) {
            e.preventDefault();
          }
        }}
        onOpenAutoFocus={(e) => {
          e.preventDefault();
          (e.currentTarget as HTMLElement).focus({ preventScroll: true });
        }}
        className={cn(
          'pointer-events-auto p-1.5',
          isMobile
            ? 'min-w-[max(176px,var(--radix-popover-trigger-width))] max-w-[min(max(268px,var(--radix-popover-trigger-width)),calc(100vw-2rem))]'
            : 'min-w-[max(180px,var(--radix-popover-trigger-width))] max-w-[min(max(256px,var(--radix-popover-trigger-width)),calc(100vw-24px))]',
          contentClassName,
        )}
      >
        <MacSelectDropdownBody
          open={open}
          value={value}
          options={options}
          ariaLabel={ariaLabel}
          showSearch={false}
          searchPlaceholder={searchPlaceholder}
          listboxId={listboxId}
          searchInputRef={searchInputRef}
          keyDownHandlerRef={keyDownHandlerRef}
          clearSearchHandlerRef={clearSearchHandlerRef}
          onSelect={handleSelect}
          listClassName={isMobile ? 'max-h-[min(276px,44dvh)]' : undefined}
          laMobile={isMobile}
        />
      </PopoverContent>
    </Popover>
  );
});

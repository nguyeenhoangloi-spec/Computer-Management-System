'use client';

import {
  memo,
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
import { Check, ChevronDown, Search, X } from '@/components/icons/qltsbv-icons';
import { MobileBottomSheet, useIsInsideSheet } from '@/components/ui/mobile-bottom-sheet';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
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
}) {
  const [query, setQuery] = useState('');
  // Khởi tạo -1 để khi mở Select không kích hoạt sẵn hover/highlight lên dòng khác (mục đang chọn tự mang nền --primary-soft)
  const [activeIdx, setActiveIdx] = useState(-1);
  const [prevOpen, setPrevOpen] = useState(open);
  if (open && !prevOpen) {
    setPrevOpen(true);
    setQuery('');
    setActiveIdx(-1);
  } else if (!open && prevOpen) {
    setPrevOpen(false);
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
    if (selectedIdx < 0) {
      list.scrollTop = 0;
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
      setQuery('');
      setActiveIdx(-1);
      return true;
    };
    return () => {
      clearSearchHandlerRef.current = null;
    };
  }, [clearSearchHandlerRef, query]);

  useEffect(() => {
    keyDownHandlerRef.current = (e: KeyboardEvent) => {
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
        setQuery((prev) => prev + e.key);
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
      } else if (e.key === 'Enter' && safeActiveIdxRef.current >= 0) {
        e.preventDefault();
        const target = filteredOptions[safeActiveIdxRef.current];
        if (target) onSelect(target.value);
      }
    };
    return () => {
      keyDownHandlerRef.current = null;
    };
  }, [filteredOptions, keyDownHandlerRef, onSelect, searchInputRef, showSearch]);

  return (
    <>
      {showSearch ? (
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
              setQuery(next);
              setActiveIdx(next.trim().length > 0 ? 0 : -1);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Escape' && query && !clearSearchHandlerRef) {
                e.preventDefault();
                e.stopPropagation();
                setQuery('');
                setActiveIdx(-1);
              }
            }}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            className={cn(
              'h-[var(--control-h-touch)] md:h-[var(--control-h-item)] w-full overflow-hidden rounded-[var(--radius-field)] border-0 bg-[var(--bg-input)] pl-9 text-[length:var(--text-body)] text-ellipsis text-[var(--text-primary)] shadow-[var(--shadow-input-rest)] placeholder:text-ellipsis placeholder:text-[var(--text-primary)] placeholder:opacity-65 outline-none transition-[box-shadow] duration-[var(--duration-focus)] ease-[var(--ease-out)] motion-reduce:transition-none focus-visible:bg-[var(--bg-input)] focus-visible:shadow-[var(--shadow-input-focus)]',
              query ? 'pr-9' : 'pr-3',
            )}
          />
          {query ? (
            <button
              type="button"
              tabIndex={-1}
              aria-label="Xóa từ khóa tìm kiếm"
              onClick={() => {
                setQuery('');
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
                  {isSelected ? (
                    <Check
                      className="h-[var(--icon-sm)] w-[var(--icon-sm)] shrink-0 text-[var(--primary)]"
                      strokeWidth={2.4}
                      aria-hidden="true"
                    />
                  ) : null}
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
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const keyDownHandlerRef = useRef<((e: KeyboardEvent) => void) | null>(null);
  const clearSearchHandlerRef = useRef<(() => boolean) | null>(null);

  // Chỉ bật ô tìm nhanh khi danh sách thật sự đủ dài (>= 16 mục), tránh dư thừa trên danh sách ngắn
  const showSearch = searchable !== false && options.length >= MIN_OPTIONS_FOR_SEARCH;

  const selectedOption = useMemo(
    () => options.find((opt) => opt.value === value) ?? null,
    [options, value],
  );
  const triggerText = selectedOption
    ? size === 'sm' && selectedOption.triggerLabel
      ? selectedOption.triggerLabel
      : selectedOption.label
    : placeholder;

  function handleSelect(val: string) {
    onChange(val);
    setOpen(false);
  }

  const triggerClassName = cn(
    'mac-btn-glass-press inline-flex min-w-0 max-w-full items-center justify-between gap-2 border-0 text-left text-[var(--text-primary)] focus-visible:outline-none disabled:cursor-not-allowed disabled:border-[1.5px] disabled:border-dashed disabled:border-[var(--border-control-disabled)] disabled:bg-[var(--bg-control-disabled)] disabled:shadow-none disabled:hover:bg-[var(--bg-control-disabled)] disabled:opacity-70 cursor-pointer',
    size === 'sm'
      ? cn(
          'min-h-[var(--control-h-touch)] md:h-[var(--control-h-toolbar)] md:min-h-[var(--control-h-toolbar)] rounded-[var(--radius-pill)] bg-[var(--tg-mobile-field-bg)] md:bg-[var(--bg-control)] px-4 text-[length:var(--text-control)] font-normal md:font-medium shadow-none md:shadow-[var(--shadow-control)] transition-[background-color,box-shadow] duration-[var(--duration-normal)] ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-control-hover)] focus-visible:shadow-[var(--shadow-focus-inset)]',
          !isMobile &&
            active &&
            'bg-[var(--primary-soft)] font-semibold text-[var(--primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--primary-soft-hover)]',
        )
      : cn(
          'min-h-[var(--control-h-field)] rounded-[var(--radius-field)] bg-[var(--bg-input)] px-4 py-[var(--field-pad-y)] text-[length:var(--text-field)] leading-snug shadow-[var(--shadow-input-rest)] transition-[box-shadow] duration-[var(--duration-focus)] ease-[var(--ease-out)] motion-reduce:transition-none focus-visible:bg-[var(--bg-input)] focus-visible:shadow-[var(--shadow-input-focus)]',
          open && 'shadow-[var(--shadow-input-focus)]',
        ),
    className,
  );

  if (dungBottomSheet) {
    return (
      <>
        <button
          type="button"
          role="combobox"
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
              'h-[var(--icon-sm)] w-[var(--icon-sm)] shrink-0 text-current transition-transform duration-[var(--duration-panel)] ease-[var(--ease-out)] motion-reduce:transition-none',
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

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          role="combobox"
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
              'h-[var(--icon-sm)] w-[var(--icon-sm)] shrink-0 text-current transition-transform duration-[var(--duration-panel)] ease-[var(--ease-out)] motion-reduce:transition-none',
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
          // Không tự chọn sẵn / bật vòng focus trên ô tìm kiếm khi mở; giữ tiêu điểm ẩn trên khung popover
          // để Esc, phím mũi tên và gõ tìm trực tiếp vẫn hoạt động ngay lập tức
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
          showSearch={showSearch}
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

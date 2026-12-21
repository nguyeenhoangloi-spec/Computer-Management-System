'use client';

import { memo, useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type MutableRefObject, type RefObject } from 'react';
import { Check, ChevronDown, Search } from '@/components/icons/qltsbv-icons';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';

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
  onSelect,
  listClassName,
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
  onSelect: (val: string) => void;
  listClassName?: string;
}) {
  const [query, setQuery] = useState('');
  const [activeIdx, setActiveIdx] = useState(() => {
    const idx = options.findIndex((o) => o.value === value);
    return idx >= 0 ? idx : 0;
  });
  const [prevOpen, setPrevOpen] = useState(open);
  if (open && !prevOpen) {
    setPrevOpen(true);
    setQuery('');
    const idx = options.findIndex((o) => o.value === value);
    setActiveIdx(idx >= 0 ? idx : 0);
  } else if (!open && prevOpen) {
    setPrevOpen(false);
  }
  const listboxRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const filteredOptions = useMemo(() => {
    const q = boDauTiengViet(query.trim());
    if (!q) return options;
    return options.filter((opt) => boDauTiengViet(opt.label).includes(q));
  }, [options, query]);

  const safeActiveIdx =
    filteredOptions.length === 0 ? 0 : Math.min(activeIdx, filteredOptions.length - 1);
  const safeActiveIdxRef = useRef(safeActiveIdx);

  useEffect(() => {
    safeActiveIdxRef.current = safeActiveIdx;
  }, [safeActiveIdx]);

  useEffect(() => {
    if (!open) return;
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
    keyDownHandlerRef.current = (e: KeyboardEvent) => {
      if (filteredOptions.length === 0) return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        const next = (safeActiveIdxRef.current + 1) % filteredOptions.length;
        safeActiveIdxRef.current = next;
        setActiveIdx(next);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        const next = (safeActiveIdxRef.current - 1 + filteredOptions.length) % filteredOptions.length;
        safeActiveIdxRef.current = next;
        setActiveIdx(next);
      } else if (e.key === 'Home') {
        e.preventDefault();
        safeActiveIdxRef.current = 0;
        setActiveIdx(0);
      } else if (e.key === 'End') {
        e.preventDefault();
        const next = filteredOptions.length - 1;
        safeActiveIdxRef.current = next;
        setActiveIdx(next);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        const target = filteredOptions[safeActiveIdxRef.current];
        if (target) onSelect(target.value);
      }
    };
    return () => {
      keyDownHandlerRef.current = null;
    };
  }, [filteredOptions, keyDownHandlerRef, onSelect]);

  return (
    <>
      {showSearch ? (
        <div className="relative mb-1.5">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-[var(--icon-md)] w-[var(--icon-md)] -translate-y-1/2 text-[var(--text-primary)]"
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
              setQuery(e.target.value);
              setActiveIdx(0);
            }}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            className="h-[var(--control-h-touch)] md:h-[var(--control-h-toolbar)] w-full overflow-hidden rounded-[var(--radius-field)] border-0 bg-[var(--bg-input)] pl-9 pr-3 text-[length:var(--text-body)] text-ellipsis text-[var(--text-primary)] shadow-[var(--shadow-input-rest)] placeholder:text-ellipsis placeholder:text-[var(--text-primary)] placeholder:opacity-65 outline-none transition-[box-shadow] duration-[var(--duration-focus)] ease-[var(--ease-out)] motion-reduce:transition-none focus-visible:bg-[var(--bg-input)] focus-visible:shadow-[var(--shadow-input-focus)]"
          />
        </div>
      ) : null}

      <div
        ref={listboxRef}
        id={listboxId}
        role="listbox"
        aria-label={ariaLabel}
        className={cn(
          'mac-scroll-clean max-h-[var(--select-list-max-h)] overflow-y-auto overscroll-contain space-y-0.5',
          listClassName,
        )}
      >
        {filteredOptions.length === 0 ? (
          <p className="px-3 py-5 text-center text-[length:var(--text-caption)] text-[var(--text-primary)]">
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
                      'px-3 pb-1 text-[length:var(--text-caption)] font-semibold tracking-tight text-[var(--text-primary)] select-none',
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
                  onMouseEnter={() => setActiveIdx(idx)}
                  onFocus={() => setActiveIdx(idx)}
                  onClick={() => onSelect(opt.value)}
                  className={cn(
                    'flex min-h-[var(--control-h-touch)] md:min-h-[var(--control-h-toolbar)] w-full items-center justify-between gap-2.5 rounded-[var(--radius-field)] px-3 py-2 text-left text-[length:var(--text-body)] leading-snug text-[var(--text-primary)] transition-[background-color,transform] duration-[var(--duration-item)] ease-[var(--ease-out)] active:scale-[0.975] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)]',
                    isSelected
                      ? 'bg-[var(--primary-soft)] font-semibold'
                      : isHighlighted
                        ? 'bg-[var(--bg-subtle)] font-normal'
                        : 'bg-transparent font-normal',
                  )}
                >
                  <span title={opt.label} className="min-w-0 flex-1 truncate">
                    {opt.label}
                  </span>
                  {isSelected ? (
                    <Check className="h-[var(--icon-sm)] w-[var(--icon-sm)] shrink-0 text-[var(--primary)]" strokeWidth={2.4} />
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
}: MacSelectProps) {
  const listboxId = useId();
  const [open, setOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const keyDownHandlerRef = useRef<((e: KeyboardEvent) => void) | null>(null);

  // Chỉ tự bật ô tìm nhanh khi danh sách thật sự dài (>= 16 mục như danh sách khoa phòng toàn viện)
  const showSearch = searchable ?? options.length >= 16;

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
          className={cn(
            'mac-btn-glass-press inline-flex min-w-0 max-w-full items-center justify-between gap-2 border-0 text-left text-[var(--text-primary)] focus-visible:outline-none disabled:cursor-not-allowed disabled:border-[1.5px] disabled:border-dashed disabled:border-[var(--border-control-disabled)] disabled:bg-[var(--bg-control-disabled)] disabled:shadow-none disabled:hover:bg-[var(--bg-control-disabled)] disabled:opacity-70 disabled:active:scale-100 cursor-pointer',
            size === 'sm'
              ? cn(
                  'min-h-[var(--control-h-touch)] md:h-[var(--control-h-toolbar)] md:min-h-[var(--control-h-toolbar)] rounded-[var(--radius-pill)] bg-[var(--bg-control)] px-4 text-[length:var(--text-control)] font-medium shadow-[var(--shadow-control)] transition-[background-color,box-shadow] duration-[var(--duration-normal)] ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-control-hover)] focus-visible:shadow-[var(--shadow-focus-inset)]',
                  open && !active && 'bg-[var(--bg-control-hover)]',
                  active &&
                    'bg-[var(--primary-soft)] font-semibold text-[var(--primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--primary-soft-hover)]',
                )
              : cn(
                  'min-h-[var(--control-h-field)] rounded-[var(--radius-field)] bg-[var(--bg-input)] px-4 py-[var(--field-pad-y)] text-[length:var(--text-field)] leading-snug shadow-[var(--shadow-input-rest)] transition-[box-shadow] duration-[var(--duration-focus)] ease-[var(--ease-out)] motion-reduce:transition-none focus-visible:bg-[var(--bg-input)] focus-visible:shadow-[var(--shadow-input-focus)]',
                  open && 'shadow-[var(--shadow-input-focus)]',
                ),
            className,
          )}
        >
          <span
            title={selectedOption ? triggerText : undefined}
            className={cn('truncate', !selectedOption && 'opacity-65')}
          >
            {triggerText}
          </span>
          <ChevronDown
            aria-hidden="true"
            className={cn(
              'h-[var(--icon-sm)] w-[var(--icon-sm)] shrink-0 text-current transition-transform duration-[var(--duration-fade-normal)] ease-[var(--ease-out)] motion-reduce:transition-none',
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
        onOpenAutoFocus={(e) => {
          e.preventDefault();
          const isTouch =
            typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches;
          if (showSearch && !isTouch) {
            searchInputRef.current?.focus({ preventScroll: true });
          }
        }}
        className={cn(
          'min-w-[max(180px,var(--radix-popover-trigger-width))] max-w-[min(max(256px,var(--radix-popover-trigger-width)),calc(100vw-24px))] p-2',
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
          onSelect={handleSelect}
        />
      </PopoverContent>
    </Popover>
  );
});

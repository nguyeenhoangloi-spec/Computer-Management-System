'use client';

import { memo, useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type MutableRefObject, type RefObject } from 'react';
import { Check, Search } from '@/components/icons/qltsbv-icons';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';

export interface MacSelectOption {
  value: string;
  label: string;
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
}

/** Tách thân danh sách bên trong Popover.Content để vừa giữ gắn trực tiếp Popover.Content dưới Popover.Portal (Radix Presence chạy đủ hiệu ứng mở & thu gọn) vừa chỉ dựng JSX các mục khi thực sự mở */
function MacSelectDropdownBody({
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
}) {
  const [query, setQuery] = useState('');
  const [activeIdx, setActiveIdx] = useState(() => {
    const idx = options.findIndex((o) => o.value === value);
    return idx >= 0 ? idx : 0;
  });
  const listboxRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const filteredOptions = useMemo(() => {
    const q = boDauTiengViet(query.trim());
    if (!q) return options;
    return options.filter(
      (opt) =>
        boDauTiengViet(opt.label).includes(q) ||
        (opt.meta ? boDauTiengViet(opt.meta).includes(q) : false),
    );
  }, [options, query]);

  const safeActiveIdx =
    filteredOptions.length === 0 ? 0 : Math.min(activeIdx, filteredOptions.length - 1);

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
        setActiveIdx((prev) => (prev + 1) % filteredOptions.length);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIdx((prev) => (prev - 1 + filteredOptions.length) % filteredOptions.length);
      } else if (e.key === 'Home') {
        e.preventDefault();
        setActiveIdx(0);
      } else if (e.key === 'End') {
        e.preventDefault();
        setActiveIdx(filteredOptions.length - 1);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        const target = filteredOptions[safeActiveIdx];
        if (target) onSelect(target.value);
      }
    };
    return () => {
      keyDownHandlerRef.current = null;
    };
  }, [filteredOptions, keyDownHandlerRef, onSelect, safeActiveIdx]);

  return (
    <>
      {showSearch ? (
        <div className="relative mb-1.5">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-primary)]"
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
            className="h-[40px] w-full rounded-[var(--radius-field)] bg-[var(--bg-control)] pl-9 pr-3 text-[13.5px] text-[var(--text-primary)] placeholder:text-[var(--text-primary)] placeholder:opacity-65 outline-none transition-[background-color,box-shadow] duration-150 hover:bg-[var(--bg-control-hover)] focus-visible:bg-[var(--bg-control-focus)] focus-visible:shadow-[var(--shadow-focus-inset)]"
          />
        </div>
      ) : null}

      <div
        ref={listboxRef}
        id={listboxId}
        role="listbox"
        aria-label={ariaLabel}
        className="mac-scroll-clean max-h-[288px] overflow-y-auto overscroll-contain space-y-0.5"
      >
        {filteredOptions.length === 0 ? (
          <p className="px-3 py-5 text-center text-xs text-[var(--text-primary)]">
            Không tìm thấy kết quả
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
                      'px-3 pb-1 text-xs font-semibold tracking-tight text-[var(--text-primary)] select-none',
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
                  onClick={() => onSelect(opt.value)}
                  className={cn(
                    'flex min-h-[42px] md:min-h-[38px] w-full items-center justify-between gap-2.5 rounded-[var(--radius-field)] px-3 py-2 text-left text-[13.5px] text-[var(--text-primary)] transition-[background-color,transform] duration-[var(--duration-item)] ease-[var(--ease-out)] active:scale-[0.975] cursor-pointer',
                    isSelected
                      ? 'bg-[var(--primary-soft)] font-semibold'
                      : isHighlighted
                        ? 'bg-[var(--bg-subtle)]'
                        : 'bg-transparent',
                  )}
                >
                  <span title={opt.label} className="min-w-0 flex-1 truncate">
                    {opt.label}
                  </span>
                  <span className="flex shrink-0 items-center gap-1.5">
                    {opt.meta ? (
                      <span className="font-mono text-xs text-[var(--text-primary)] tabular-nums">
                        {opt.meta}
                      </span>
                    ) : null}
                    {isSelected ? (
                      <Check className="h-3.5 w-3.5 text-[var(--primary)]" strokeWidth={2.4} />
                    ) : (
                      <span className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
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
}: MacSelectProps) {
  const listboxId = useId();
  const [open, setOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const keyDownHandlerRef = useRef<((e: KeyboardEvent) => void) | null>(null);

  const showSearch = searchable ?? options.length >= 9;

  const selectedOption = useMemo(
    () => options.find((opt) => opt.value === value) ?? null,
    [options, value],
  );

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
            'mac-btn-glass-press inline-flex min-w-0 max-w-full items-center justify-between gap-2 border-[1.5px] border-transparent bg-[var(--bg-control)] text-left text-[var(--text-primary)] shadow-[var(--shadow-control)] hover:bg-[var(--bg-control-hover)] focus-visible:outline-none focus-visible:shadow-[var(--shadow-focus-field)] disabled:cursor-not-allowed disabled:border-dashed disabled:border-[var(--border-control-disabled)] disabled:bg-[var(--bg-control-disabled)] disabled:hover:bg-[var(--bg-control-disabled)] disabled:opacity-70 disabled:active:scale-100 cursor-pointer',
            open && 'bg-[var(--bg-control-hover)]',
            size === 'sm'
              ? 'min-h-[42px] md:min-h-[34px] rounded-full px-3.5 text-xs font-medium'
              : 'min-h-[46px] md:min-h-[44px] rounded-[var(--radius-field)] px-4 py-2.5 text-[14.5px] leading-snug',
            className,
          )}
        >
          <span
            title={selectedOption ? selectedOption.label : undefined}
            className="truncate"
          >
            {selectedOption ? selectedOption.label : placeholder}
          </span>
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className={cn(
              'h-3.5 w-3.5 shrink-0 text-[var(--text-primary)] transition-transform duration-[var(--duration-fade-normal)] ease-[var(--ease-out)] motion-reduce:transition-none',
              open && 'rotate-180',
            )}
          >
            <path d="m6 9 6 6 6-6" />
          </svg>
        </button>
      </PopoverTrigger>

      <PopoverContent
        align={align}
        sideOffset={6}
        collisionPadding={12}
        onKeyDown={(e) => keyDownHandlerRef.current?.(e)}
        onOpenAutoFocus={(e) => {
          e.preventDefault();
          if (showSearch) {
            searchInputRef.current?.focus({ preventScroll: true });
          }
        }}
        className={cn(
          'min-w-[max(220px,var(--radix-popover-trigger-width))] max-w-[min(368px,calc(100vw-24px))] p-2',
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

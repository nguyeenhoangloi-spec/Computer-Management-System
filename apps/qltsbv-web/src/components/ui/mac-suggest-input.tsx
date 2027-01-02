'use client';

import * as React from 'react';
import { Input, type InputProps } from '@/components/ui/input';
import { Popover, PopoverAnchor, PopoverContent } from '@/components/ui/popover';
import { boDauTiengViet } from '@/lib/dich-vu-cntt/cccd-qr';
import { cn } from '@/lib/utils';

export interface MacSuggestOption {
  /** Giá trị sẽ điền vào ô nhập khi nhấn Tab hoặc bấm chọn */
  value: string;
  /** Nhãn hiển thị thay thế (mặc định hiển thị value) */
  label?: string;
  /** Nhãn phụ gọn bên phải (VD: "108 lần", "Mặc định", "Theo khoa") */
  meta?: string;
}

export interface MacSuggestInputProps extends Omit<InputProps, 'value' | 'onChange'> {
  value: string;
  onChange: (nextValue: string) => void;
  suggestions: ReadonlyArray<MacSuggestOption>;
  maxSuggestions?: number;
  ariaLabelSuggestions?: string;
}

function chuanHoaTimKiem(raw: string): string {
  return boDauTiengViet(raw).toLowerCase().replace(/\s+/g, ' ').trim();
}

/**
 * Ô nhập có gợi ý giá trị thường dùng (chuẩn kính lỏng hệ thống):
 * - Focus vào ô: mở danh sách gợi ý thường dùng nhất và hiện huy hiệu Tab nhỏ gọn.
 * - Nhấn phím Tab (hoặc bấm huy hiệu Tab / chọn mục trong danh sách): điền ngay giá trị gợi ý.
 * - Nhấn Tab lần nữa sau khi đã điền hoặc nhấn Esc để đóng gợi ý: chuyển ô kế tiếp bình thường.
 * - Dùng Radix Popover để tự động đăng ký FocusScope branch với Dialog cha (cho phép cuộn chuột,
 *   vuốt cảm ứng và kéo thanh cuộn mượt bên trong mọi hộp thoại modal mà không bị RemoveScroll chặn).
 */
export const MacSuggestInput = React.forwardRef<HTMLInputElement, MacSuggestInputProps>(
  function MacSuggestInput(
    {
      value,
      onChange,
      suggestions,
      maxSuggestions = 6,
      ariaLabelSuggestions = 'Gợi ý giá trị thường dùng',
      className,
      disabled,
      readOnly,
      onFocus,
      onBlur,
      onKeyDown,
      ...rest
    },
    forwardedRef,
  ) {
    const anchorWrapRef = React.useRef<HTMLDivElement | null>(null);
    const innerRef = React.useRef<HTMLInputElement | null>(null);
    const popoverRef = React.useRef<HTMLDivElement | null>(null);
    const scrollerRef = React.useRef<HTMLDivElement | null>(null);
    const itemRefs = React.useRef<Array<HTMLButtonElement | null>>([]);
    const dangNhanChuotTrongPopoverRef = React.useRef(false);
    const listboxId = React.useId();

    const [focused, setFocused] = React.useState(false);
    const [dismissed, setDismissed] = React.useState(false);
    const [activeIdx, setActiveIdx] = React.useState(0);
    const [daDieuHuongBangPhim, setDaDieuHuongBangPhim] = React.useState(false);

    const ganRef = React.useCallback(
      (node: HTMLInputElement | null) => {
        innerRef.current = node;
        if (typeof forwardedRef === 'function') {
          forwardedRef(node);
        } else if (forwardedRef) {
          forwardedRef.current = node;
        }
      },
      [forwardedRef],
    );

    const filtered = React.useMemo<MacSuggestOption[]>(() => {
      if (suggestions.length === 0) return [];
      const q = chuanHoaTimKiem(value);
      const exactVal = value.trim().toLowerCase();

      const candidates = suggestions.filter(
        (opt) => opt.value.trim().toLowerCase() !== exactVal,
      );

      if (!q) {
        return candidates.slice(0, maxSuggestions);
      }

      const prefixMatches: MacSuggestOption[] = [];
      const substringMatches: MacSuggestOption[] = [];

      for (const opt of candidates) {
        const hayValue = chuanHoaTimKiem(opt.value);
        const hayLabel = opt.label ? chuanHoaTimKiem(opt.label) : '';
        const hayMeta = opt.meta ? chuanHoaTimKiem(opt.meta) : '';
        if (hayValue.startsWith(q) || (hayLabel && hayLabel.startsWith(q))) {
          prefixMatches.push(opt);
        } else if (
          hayValue.includes(q) ||
          (hayLabel && hayLabel.includes(q)) ||
          (hayMeta && hayMeta.includes(q))
        ) {
          substringMatches.push(opt);
        }
      }

      return [...prefixMatches, ...substringMatches].slice(0, maxSuggestions);
    }, [maxSuggestions, suggestions, value]);

    const coTheMo = !disabled && !readOnly && focused && !dismissed && filtered.length > 0;
    const safeActiveIdx = activeIdx >= 0 && activeIdx < filtered.length ? activeIdx : 0;
    const goiYHangDau = coTheMo ? (filtered[safeActiveIdx] ?? filtered[0] ?? null) : null;

    React.useEffect(() => {
      if (!coTheMo) {
        dangNhanChuotTrongPopoverRef.current = false;
        return;
      }
      const clearPointerFlag = () => {
        dangNhanChuotTrongPopoverRef.current = false;
      };
      window.addEventListener('pointerup', clearPointerFlag, true);
      window.addEventListener('pointercancel', clearPointerFlag, true);
      return () => {
        window.removeEventListener('pointerup', clearPointerFlag, true);
        window.removeEventListener('pointercancel', clearPointerFlag, true);
      };
    }, [coTheMo]);

    React.useEffect(() => {
      if (!coTheMo || !daDieuHuongBangPhim) return;
      const list = scrollerRef.current;
      const el = itemRefs.current[safeActiveIdx];
      if (!list || !el) return;
      const top = el.offsetTop;
      const bottom = top + el.offsetHeight;
      if (top < list.scrollTop) {
        list.scrollTop = top;
      } else if (bottom > list.scrollTop + list.clientHeight) {
        list.scrollTop = bottom - list.clientHeight;
      }
    }, [coTheMo, daDieuHuongBangPhim, safeActiveIdx]);

    const apDungGoiY = React.useCallback(
      (opt: MacSuggestOption) => {
        dangNhanChuotTrongPopoverRef.current = false;
        onChange(opt.value);
        setDismissed(true);
        setDaDieuHuongBangPhim(false);
        setActiveIdx(0);
        const el = innerRef.current;
        if (el) {
          el.focus({ preventScroll: true });
          requestAnimationFrame(() => {
            try {
              const len = opt.value.length;
              el.setSelectionRange(len, len);
            } catch {
              // Bo qua kieu input khong ho tro setSelectionRange
            }
          });
        }
      },
      [onChange],
    );

    const xuLyKeyDown: React.KeyboardEventHandler<HTMLInputElement> = (e) => {
      onKeyDown?.(e);
      if (e.defaultPrevented) return;
      if (disabled || readOnly) return;

      if (e.key === 'Tab' && !e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey) {
        if (coTheMo && goiYHangDau) {
          e.preventDefault();
          apDungGoiY(goiYHangDau);
          return;
        }
      }

      if (e.key === 'ArrowDown') {
        if (filtered.length > 0) {
          e.preventDefault();
          if (dismissed) {
            setDismissed(false);
            setActiveIdx(0);
            setDaDieuHuongBangPhim(true);
          } else {
            setActiveIdx((prev) => (prev + 1) % filtered.length);
            setDaDieuHuongBangPhim(true);
          }
        }
        return;
      }

      if (e.key === 'ArrowUp') {
        if (coTheMo && filtered.length > 0) {
          e.preventDefault();
          setActiveIdx((prev) => (prev - 1 + filtered.length) % filtered.length);
          setDaDieuHuongBangPhim(true);
        }
        return;
      }

      if (e.key === 'Enter' && coTheMo && daDieuHuongBangPhim && goiYHangDau) {
        e.preventDefault();
        apDungGoiY(goiYHangDau);
        return;
      }

      if (e.key === 'Escape' && coTheMo) {
        // Khi PopoverContent đã mount, để DismissableLayer trên cùng của Popover đóng riêng danh sách gợi ý
        // mà không đóng nhầm hộp thoại cha; fallback chặn trực tiếp nếu nhấn Esc ngay trước khi Portal mount.
        if (!popoverRef.current) {
          e.preventDefault();
          e.stopPropagation();
          setDismissed(true);
          setDaDieuHuongBangPhim(false);
        }
      }
    };

    const laMucBenTrongAnchor = (target: EventTarget | null, origEvent?: Event): boolean => {
      const anchor = anchorWrapRef.current;
      if (!anchor) return false;
      if (target instanceof Node && anchor.contains(target)) return true;
      const origTarget = origEvent?.target;
      return origTarget instanceof Node && anchor.contains(origTarget);
    };

    return (
      <Popover
        open={coTheMo}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) {
            setDismissed(true);
            setDaDieuHuongBangPhim(false);
          }
        }}
      >
        <PopoverAnchor asChild>
          <div ref={anchorWrapRef} className="relative w-full">
            <Input
              ref={ganRef}
              role="combobox"
              aria-autocomplete="list"
              aria-expanded={coTheMo}
              aria-controls={coTheMo ? listboxId : undefined}
              aria-activedescendant={
                coTheMo && daDieuHuongBangPhim ? `${listboxId}-opt-${safeActiveIdx}` : undefined
              }
              autoComplete="off"
              disabled={disabled}
              readOnly={readOnly}
              value={value}
              onChange={(e) => {
                setDismissed(false);
                setActiveIdx(0);
                setDaDieuHuongBangPhim(false);
                onChange(e.target.value);
              }}
              onFocus={(e) => {
                setFocused(true);
                setDismissed(false);
                setActiveIdx(0);
                setDaDieuHuongBangPhim(false);
                onFocus?.(e);
              }}
              onBlur={(e) => {
                const nextFocused = e.relatedTarget;
                if (
                  dangNhanChuotTrongPopoverRef.current ||
                  (nextFocused instanceof Node && popoverRef.current?.contains(nextFocused))
                ) {
                  requestAnimationFrame(() => {
                    innerRef.current?.focus({ preventScroll: true });
                  });
                  return;
                }
                setFocused(false);
                setDismissed(false);
                setDaDieuHuongBangPhim(false);
                onBlur?.(e);
              }}
              onKeyDown={xuLyKeyDown}
              className={className}
              {...rest}
            />
          </div>
        </PopoverAnchor>

        <PopoverContent
          ref={popoverRef}
          id={listboxId}
          role="listbox"
          aria-label={ariaLabelSuggestions}
          data-dialog-keep-open="true"
          align="start"
          sideOffset={6}
          collisionPadding={12}
          onOpenAutoFocus={(e) => e.preventDefault()}
          onCloseAutoFocus={(e) => e.preventDefault()}
          onPointerDownCapture={() => {
            dangNhanChuotTrongPopoverRef.current = true;
          }}
          onPointerDownOutside={(e) => {
            const origEvent = (e.detail as { originalEvent?: Event } | undefined)?.originalEvent;
            if (laMucBenTrongAnchor(e.target, origEvent)) {
              e.preventDefault();
            }
          }}
          onInteractOutside={(e) => {
            const origEvent = (e.detail as { originalEvent?: Event } | undefined)?.originalEvent;
            if (laMucBenTrongAnchor(e.target, origEvent)) {
              e.preventDefault();
            }
          }}
          onFocusOutside={(e) => {
            if (laMucBenTrongAnchor(e.target)) {
              e.preventDefault();
            }
          }}
          className="pointer-events-auto w-[min(max(260px,var(--radix-popover-trigger-width)),calc(100vw-24px))] p-1.5 md:w-[min(max(340px,var(--radix-popover-trigger-width)),calc(100vw-24px))]"
        >
          <div
            ref={scrollerRef}
            className="mac-scroll-clean max-h-[min(244px,calc(var(--radix-popover-content-available-height,256px)-12px))] space-y-0.5 overflow-y-auto overscroll-contain"
          >
            {filtered.map((opt, idx) => {
              const isActive = idx === safeActiveIdx;
              return (
                <button
                  key={`${opt.value}-${idx}`}
                  ref={(el) => {
                    itemRefs.current[idx] = el;
                  }}
                  id={`${listboxId}-opt-${idx}`}
                  type="button"
                  role="option"
                  aria-selected={isActive}
                  title={opt.value}
                  tabIndex={-1}
                  onMouseDown={(e) => e.preventDefault()}
                  onMouseEnter={() => setActiveIdx(idx)}
                  onClick={() => apDungGoiY(opt)}
                  className={cn(
                    'flex min-h-[44px] w-full cursor-pointer items-center justify-between gap-2.5 rounded-[var(--radius-item)] px-3 py-1.5 text-left text-[length:var(--text-control)] leading-snug transition-colors duration-[var(--duration-item)] ease-[var(--ease-out)] motion-reduce:transition-none md:min-h-[36px]',
                    isActive
                      ? 'bg-[var(--primary-soft)] text-[var(--primary)]'
                      : 'bg-transparent text-[var(--text-primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)]',
                  )}
                >
                  <span
                    className={cn(
                      'line-clamp-2 min-w-0 flex-1 break-words [overflow-wrap:anywhere]',
                      isActive ? 'font-semibold' : 'font-medium',
                    )}
                  >
                    {opt.label ?? opt.value}
                  </span>
                  <span className="flex shrink-0 items-center gap-1.5">
                    {opt.meta ? (
                      <span
                        className={cn(
                          'whitespace-nowrap text-[length:var(--text-caption)] tabular-nums',
                          isActive ? 'text-[var(--primary)] opacity-85' : 'opacity-65',
                        )}
                      >
                        {opt.meta}
                      </span>
                    ) : null}
                    {idx === safeActiveIdx ? (
                      <kbd className="hidden rounded-[var(--kbd-radius)] bg-[var(--bg-canvas)]/75 px-1.5 py-0.5 font-sans text-[length:var(--text-caption)] font-semibold leading-none text-[var(--primary)] md:inline-block">
                        Tab
                      </kbd>
                    ) : null}
                  </span>
                </button>
              );
            })}
          </div>
        </PopoverContent>
      </Popover>
    );
  },
);
MacSuggestInput.displayName = 'MacSuggestInput';

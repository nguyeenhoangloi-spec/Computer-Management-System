'use client';

import * as React from 'react';
import { Calendar, ChevronDown, ChevronLeft, ChevronRight } from '@/components/icons/qltsbv-icons';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';

type PickerView = 'day' | 'month' | 'year';

const NHAN_THU_TRONG_TUAN = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'] as const;

const NHAN_THU_DAY_DU = [
  'Chủ nhật',
  'Thứ 2',
  'Thứ 3',
  'Thứ 4',
  'Thứ 5',
  'Thứ 6',
  'Thứ 7',
] as const;

const DANH_SACH_THANG = Array.from({ length: 12 }, (_, idx) => idx + 1);

interface NgayParts {
  year: number;
  month: number;
  day: number;
}

function soNgayTrongThang(year: number, month: number): number {
  return new Date(year, month, 0).getDate();
}

function tachIso(iso: string | undefined | null): NgayParts | null {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const [yStr, mStr, dStr] = iso.split('-');
  const year = Number(yStr);
  const month = Number(mStr);
  const day = Number(dStr);
  if (year < 1900 || year > 2100 || month < 1 || month > 12) return null;
  const maxDay = soNgayTrongThang(year, month);
  if (day < 1 || day > maxDay) return null;
  return { year, month, day };
}

function ghepIso(year: number, month: number, day: number): string {
  return `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function dinhDangHienThiNgay(iso: string): string {
  const parts = tachIso(iso);
  if (!parts) return '';
  return `${String(parts.day).padStart(2, '0')}/${String(parts.month).padStart(2, '0')}/${parts.year}`;
}

function dinhDangThuVaNgay(parts: NgayParts): string {
  const dow = new Date(parts.year, parts.month - 1, parts.day).getDay();
  return `${NHAN_THU_DAY_DU[dow]}, ${String(parts.day).padStart(2, '0')}/${String(parts.month).padStart(2, '0')}/${parts.year}`;
}

function layHomNayLocal(): NgayParts {
  const now = new Date();
  return {
    year: now.getFullYear(),
    month: now.getMonth() + 1,
    day: now.getDate(),
  };
}

function congThang(year: number, month: number, delta: number): { year: number; month: number } {
  const total = year * 12 + (month - 1) + delta;
  const nextYear = Math.max(1900, Math.min(2100, Math.floor(total / 12)));
  const nextMonth = ((total % 12) + 12) % 12 + 1;
  return { year: nextYear, month: nextMonth };
}

function congNgay(parts: NgayParts, deltaDays: number): NgayParts {
  const d = new Date(parts.year, parts.month - 1, parts.day + deltaDays);
  const clampedYear = Math.max(1900, Math.min(2100, d.getFullYear()));
  const month = d.getMonth() + 1;
  const day = Math.min(d.getDate(), soNgayTrongThang(clampedYear, month));
  return { year: clampedYear, month, day };
}

export interface MacDatePickerProps {
  id?: string;
  value: string;
  onChange: (nextIso: string) => void;
  onBlur?: () => void;
  placeholder?: string;
  allowClear?: boolean;
  disabled?: boolean;
  align?: 'start' | 'center' | 'end';
  /** Kiểu hiển thị nút chọn: 'default' (ô nhập đầy đủ) hoặc 'compact' (nút gọn trong hàng cài đặt macOS) */
  bienThe?: 'default' | 'compact';
  ariaLabel?: string;
  'aria-invalid'?: boolean;
  'aria-describedby'?: string;
  className?: string;
  contentClassName?: string;
}

interface CalendarBodyProps {
  value: string;
  today: NgayParts;
  allowClear: boolean;
  onSelect: (iso: string) => void;
  onClear: () => void;
}

function MacDatePickerBody({
  value,
  today,
  allowClear,
  onSelect,
  onClear,
}: CalendarBodyProps) {
  const selectedParts = React.useMemo(() => tachIso(value), [value]);
  const initialAnchor = selectedParts ?? today;

  const [view, setView] = React.useState<PickerView>('day');
  const [viewYear, setViewYear] = React.useState<number>(initialAnchor.year);
  const [viewMonth, setViewMonth] = React.useState<number>(initialAnchor.month);
  const [focusedParts, setFocusedParts] = React.useState<NgayParts>(initialAnchor);

  const dayButtonRefs = React.useRef<Record<number, HTMLButtonElement | null>>({});
  const shouldFocusDayRef = React.useRef(false);

  const todayIso = ghepIso(today.year, today.month, today.day);
  const daysInMonth = soNgayTrongThang(viewYear, viewMonth);
  // Thứ 2 = 0 ... Chủ nhật = 6 (chuẩn lịch Việt Nam ISO-8601)
  const firstDayOffset = (new Date(viewYear, viewMonth - 1, 1).getDay() + 6) % 7;

  const weekRows = React.useMemo(() => {
    const cells: Array<number | null> = [
      ...Array.from({ length: firstDayOffset }, () => null),
      ...Array.from({ length: daysInMonth }, (_, idx) => idx + 1),
    ];
    while (cells.length % 7 !== 0) {
      cells.push(null);
    }
    const rows: Array<Array<number | null>> = [];
    for (let i = 0; i < cells.length; i += 7) {
      rows.push(cells.slice(i, i + 7));
    }
    return rows;
  }, [daysInMonth, firstDayOffset]);

  const yearBlockStart = Math.floor((viewYear - 1) / 12) * 12 + 1;
  const yearChoices = React.useMemo(
    () => Array.from({ length: 12 }, (_, idx) => yearBlockStart + idx),
    [yearBlockStart],
  );

  React.useEffect(() => {
    if (!shouldFocusDayRef.current || view !== 'day') return;
    shouldFocusDayRef.current = false;
    const btn = dayButtonRefs.current[focusedParts.day];
    btn?.focus({ preventScroll: true });
  }, [focusedParts, view, viewMonth, viewYear]);

  const moveFocusToDate = (next: NgayParts) => {
    shouldFocusDayRef.current = true;
    setViewYear(next.year);
    setViewMonth(next.month);
    setFocusedParts(next);
  };

  const handleDayKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, day: number) => {
    const current: NgayParts = { year: viewYear, month: viewMonth, day };
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      moveFocusToDate(congNgay(current, -1));
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      moveFocusToDate(congNgay(current, 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      moveFocusToDate(congNgay(current, -7));
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      moveFocusToDate(congNgay(current, 7));
    } else if (e.key === 'PageUp') {
      e.preventDefault();
      const target = congThang(viewYear, viewMonth, e.shiftKey ? -12 : -1);
      const maxD = soNgayTrongThang(target.year, target.month);
      moveFocusToDate({ year: target.year, month: target.month, day: Math.min(day, maxD) });
    } else if (e.key === 'PageDown') {
      e.preventDefault();
      const target = congThang(viewYear, viewMonth, e.shiftKey ? 12 : 1);
      const maxD = soNgayTrongThang(target.year, target.month);
      moveFocusToDate({ year: target.year, month: target.month, day: Math.min(day, maxD) });
    } else if (e.key === 'Home') {
      e.preventDefault();
      const dow = (new Date(viewYear, viewMonth - 1, day).getDay() + 6) % 7;
      moveFocusToDate(congNgay(current, -dow));
    } else if (e.key === 'End') {
      e.preventDefault();
      const dow = (new Date(viewYear, viewMonth - 1, day).getDay() + 6) % 7;
      moveFocusToDate(congNgay(current, 6 - dow));
    }
  };

  const handlePrev = () => {
    if (view === 'day') {
      const prev = congThang(viewYear, viewMonth, -1);
      setViewYear(prev.year);
      setViewMonth(prev.month);
    } else if (view === 'month') {
      setViewYear((y) => Math.max(1900, y - 1));
    } else {
      setViewYear((y) => Math.max(1900, y - 12));
    }
  };

  const handleNext = () => {
    if (view === 'day') {
      const next = congThang(viewYear, viewMonth, 1);
      setViewYear(next.year);
      setViewMonth(next.month);
    } else if (view === 'month') {
      setViewYear((y) => Math.min(2100, y + 1));
    } else {
      setViewYear((y) => Math.min(2100, y + 12));
    }
  };

  const handleToggleHeaderView = () => {
    if (view === 'day') {
      setView('month');
    } else if (view === 'month') {
      setView('day');
    } else {
      setView('month');
    }
  };

  const prevLabel =
    view === 'day' ? 'Tháng trước' : view === 'month' ? 'Năm trước' : '12 năm trước';
  const nextLabel =
    view === 'day' ? 'Tháng sau' : view === 'month' ? 'Năm sau' : '12 năm sau';

  return (
    <div className="select-none">
      {/* Thanh tiêu đề chuẩn iOS / macOS 27: Tháng Năm ›  |  ‹  › */}
      <div className="flex items-center justify-between gap-1.5">
        <button
          type="button"
          onClick={handleToggleHeaderView}
          aria-expanded={view !== 'day'}
          aria-label={
            view === 'day'
              ? `Chọn tháng và năm, đang xem tháng ${viewMonth} năm ${viewYear}`
              : 'Quay lại lịch ngày'
          }
          className="inline-flex min-h-[var(--control-h-touch)] md:min-h-[30px] cursor-pointer items-center gap-1 rounded-[var(--radius-4)] px-1.5 -ml-1.5 text-[length:var(--text-body)] font-semibold tracking-[-0.015em] text-[var(--text-primary)] tabular-nums transition-colors duration-[var(--duration-normal)] ease-[var(--ease-out)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)]"
        >
          <span>
            {view === 'year'
              ? `${yearBlockStart} – ${yearBlockStart + 11}`
              : `Tháng ${viewMonth}, ${viewYear}`}
          </span>
          <ChevronRight
            className={cn(
              'h-3.5 w-3.5 text-[var(--primary)] transition-transform duration-[var(--duration-normal)] ease-[var(--ease-out)] motion-reduce:transition-none',
              view !== 'day' && 'rotate-90',
            )}
            strokeWidth={2.3}
          />
        </button>

        <div className="flex items-center gap-0.5">
          {view === 'month' ? (
            <button
              type="button"
              onClick={() => setView('year')}
              aria-label={`Chọn nhanh năm, đang xem năm ${viewYear}`}
              className="inline-flex min-h-[var(--control-h-touch)] md:min-h-[30px] cursor-pointer items-center rounded-[var(--radius-pill)] bg-[var(--bg-control)] px-2.5 md:px-2 text-[length:var(--text-caption)] font-medium text-[var(--text-primary)] tabular-nums transition-[background-color,transform] duration-[var(--duration-normal)] ease-[var(--ease-out)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-control-hover)]"
            >
              {viewYear}
            </button>
          ) : null}

          <button
            type="button"
            onClick={handlePrev}
            aria-label={prevLabel}
            className="inline-flex h-[var(--control-h-touch)] w-[var(--control-h-touch)] md:h-8 md:w-8 cursor-pointer items-center justify-center rounded-[var(--radius-pill)] text-[var(--text-primary)] transition-[background-color,transform] duration-[var(--duration-normal)] ease-[var(--ease-out)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)]"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={handleNext}
            aria-label={nextLabel}
            className="inline-flex h-[var(--control-h-touch)] w-[var(--control-h-touch)] md:h-8 md:w-8 cursor-pointer items-center justify-center rounded-[var(--radius-pill)] text-[var(--text-primary)] transition-[background-color,transform] duration-[var(--duration-normal)] ease-[var(--ease-out)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)]"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Lưới ngày chuẩn Apple iOS / macOS 27 */}
      {view === 'day' ? (
        <div
          role="grid"
          aria-label={`Lịch tháng ${viewMonth} năm ${viewYear}`}
          className="mt-2"
        >
          <div role="row" className="grid grid-cols-7 text-center">
            {NHAN_THU_TRONG_TUAN.map((thu) => (
              <div
                key={thu}
                role="columnheader"
                className="flex h-6 items-center justify-center text-[length:var(--text-caption)] font-medium tracking-[0.02em] text-[var(--text-primary)] opacity-70"
              >
                {thu}
              </div>
            ))}
          </div>

          <div className="mt-0.5 space-y-0.5">
            {weekRows.map((week, weekIdx) => (
              <div key={`week-${weekIdx}`} role="row" className="grid grid-cols-7">
                {week.map((day, colIdx) => {
                  if (day === null) {
                    return (
                      <span
                        key={`blank-${weekIdx}-${colIdx}`}
                        role="gridcell"
                        aria-hidden="true"
                        className="h-[var(--control-h-touch)] md:h-9"
                      />
                    );
                  }
                  const iso = ghepIso(viewYear, viewMonth, day);
                  const isSelected = value === iso;
                  const isToday = todayIso === iso;
                  const isFocusTarget =
                    focusedParts.year === viewYear &&
                    focusedParts.month === viewMonth &&
                    focusedParts.day === day;

                  return (
                    <button
                      key={iso}
                      ref={(el) => {
                        dayButtonRefs.current[day] = el;
                      }}
                      type="button"
                      role="gridcell"
                      tabIndex={
                        isFocusTarget ||
                        (focusedParts.year !== viewYear || focusedParts.month !== viewMonth
                          ? day === 1
                          : false)
                          ? 0
                          : -1
                      }
                      aria-selected={isSelected}
                      aria-current={isToday ? 'date' : undefined}
                      aria-label={`Ngày ${day} tháng ${viewMonth} năm ${viewYear}${isToday ? ', hôm nay' : ''}`}
                      onClick={() => onSelect(iso)}
                      onKeyDown={(e) => handleDayKeyDown(e, day)}
                      className="group flex h-[var(--control-h-touch)] md:h-9 w-full cursor-pointer items-center justify-center rounded-[var(--radius-pill)] focus-visible:outline-none"
                    >
                      <span
                        className={cn(
                          'inline-flex h-9 w-9 md:h-8 md:w-8 items-center justify-center rounded-[var(--radius-pill)] text-[length:var(--text-control)] tabular-nums transition-[background-color,color,transform] duration-[var(--duration-normal)] ease-[var(--ease-out)] group-focus-visible:ring-2 group-focus-visible:ring-[var(--primary)] group-focus-visible:ring-offset-1 group-focus-visible:ring-offset-[var(--glass-popover-solid)] motion-reduce:transition-none',
                          isSelected
                            ? 'bg-[var(--primary-soft)] font-semibold text-[var(--primary)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:bg-[var(--primary-soft-hover)]'
                            : isToday
                              ? 'font-semibold text-[var(--primary)] ring-1 ring-inset ring-[var(--primary)]/35 [@media(hover:hover)_and_(pointer:fine)]:group-hover:bg-[var(--bg-subtle)]'
                              : 'font-normal text-[var(--text-primary)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:bg-[var(--bg-subtle)]',
                        )}
                      >
                        {day}
                      </span>
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {/* Lưới chọn nhanh 12 tháng */}
      {view === 'month' ? (
        <div
          role="group"
          aria-label={`Chọn tháng trong năm ${viewYear}`}
          className="mt-2 grid grid-cols-3 gap-1 py-0.5"
        >
          {DANH_SACH_THANG.map((monthNum) => {
            const isSelectedMonth =
              selectedParts?.year === viewYear && selectedParts?.month === monthNum;
            const isCurrentMonth = today.year === viewYear && today.month === monthNum;
            const isViewingMonth = viewMonth === monthNum;

            return (
              <button
                key={monthNum}
                type="button"
                aria-pressed={isSelectedMonth}
                onClick={() => {
                  setViewMonth(monthNum);
                  setFocusedParts({
                    year: viewYear,
                    month: monthNum,
                    day: Math.min(focusedParts.day, soNgayTrongThang(viewYear, monthNum)),
                  });
                  setView('day');
                }}
                className={cn(
                  'inline-flex h-[var(--control-h-touch)] md:h-9 cursor-pointer items-center justify-center rounded-[10px] text-[length:var(--text-control)] tabular-nums transition-[background-color,color,transform] duration-[var(--duration-normal)] ease-[var(--ease-out)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] motion-reduce:transition-none',
                  isSelectedMonth
                    ? 'bg-[var(--primary-soft)] font-semibold text-[var(--primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--primary-soft-hover)]'
                    : isCurrentMonth
                      ? 'font-semibold text-[var(--primary)] ring-1 ring-inset ring-[var(--primary)]/35 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)]'
                      : isViewingMonth
                        ? 'bg-[var(--bg-control)] font-medium text-[var(--text-primary)]'
                        : 'font-normal text-[var(--text-primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)]',
                )}
              >
                Tháng {monthNum}
              </button>
            );
          })}
        </div>
      ) : null}

      {/* Lưới chọn nhanh 12 năm */}
      {view === 'year' ? (
        <div
          role="group"
          aria-label={`Chọn năm từ ${yearBlockStart} đến ${yearBlockStart + 11}`}
          className="mt-2 grid grid-cols-3 gap-1 py-0.5"
        >
          {yearChoices.map((yr) => {
            const isSelectedYear = selectedParts?.year === yr;
            const isCurrentYear = today.year === yr;
            const isViewingYear = viewYear === yr;

            return (
              <button
                key={yr}
                type="button"
                aria-pressed={isSelectedYear}
                onClick={() => {
                  setViewYear(yr);
                  setFocusedParts({
                    year: yr,
                    month: viewMonth,
                    day: Math.min(focusedParts.day, soNgayTrongThang(yr, viewMonth)),
                  });
                  setView('month');
                }}
                className={cn(
                  'inline-flex h-[var(--control-h-touch)] md:h-9 cursor-pointer items-center justify-center rounded-[10px] text-[length:var(--text-control)] tabular-nums transition-[background-color,color,transform] duration-[var(--duration-normal)] ease-[var(--ease-out)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] motion-reduce:transition-none',
                  isSelectedYear
                    ? 'bg-[var(--primary-soft)] font-semibold text-[var(--primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--primary-soft-hover)]'
                    : isCurrentYear
                      ? 'font-semibold text-[var(--primary)] ring-1 ring-inset ring-[var(--primary)]/35 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)]'
                      : isViewingYear
                        ? 'bg-[var(--bg-control)] font-medium text-[var(--text-primary)]'
                        : 'font-normal text-[var(--text-primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)]',
                )}
              >
                {yr}
              </button>
            );
          })}
        </div>
      ) : null}

      {/* Thanh chân chuẩn Apple 27: Xóa / tóm tắt ngày ở trái, pill Hôm nay ở phải */}
      <div className="mt-1.5 flex items-center justify-between gap-2 border-t border-[var(--border)] pt-1.5 md:mt-2 md:pt-2">
        {allowClear && value ? (
          <button
            type="button"
            onClick={onClear}
            className="group inline-flex min-h-[var(--control-h-touch)] md:min-h-[30px] cursor-pointer items-center rounded-[var(--radius-pill)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
          >
            <span className="inline-flex h-8 md:h-[30px] items-center rounded-[var(--radius-pill)] px-2.5 text-[length:var(--text-label)] font-medium text-[var(--error)] transition-[background-color,transform] duration-[var(--duration-normal)] ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:bg-[var(--error-soft)]">
              Xóa ngày
            </span>
          </button>
        ) : (
          <span className="truncate pl-1 text-[length:var(--text-caption)] font-medium text-[var(--text-primary)] opacity-75 tabular-nums">
            {selectedParts ? dinhDangThuVaNgay(selectedParts) : 'Chưa chọn ngày'}
          </span>
        )}

        <button
          type="button"
          onClick={() => onSelect(todayIso)}
          className="group inline-flex min-h-[var(--control-h-touch)] md:min-h-[30px] shrink-0 cursor-pointer items-center rounded-[var(--radius-pill)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
        >
          <span className="inline-flex h-8 md:h-[30px] items-center rounded-[var(--radius-pill)] bg-[var(--bg-control)] px-3 text-[length:var(--text-label)] font-medium text-[var(--text-primary)] transition-[background-color,transform] duration-[var(--duration-normal)] ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:bg-[var(--bg-control-hover)]">
            Hôm nay
          </span>
        </button>
      </div>
    </div>
  );
}

/**
 * Bộ chọn ngày chuẩn Apple iOS / macOS 27 (Liquid Glass Popover + lưới lịch ngày/tháng/năm).
 * Giá trị vào/ra theo chuẩn ISO `YYYY-MM-DD` (hoặc chuỗi rỗng `''`), hiển thị tiếng Việt `dd/mm/yyyy`.
 */
export const MacDatePicker = React.forwardRef<HTMLButtonElement, MacDatePickerProps>(
  function MacDatePicker(
    {
      id,
      value,
      onChange,
      onBlur,
      placeholder = 'Chọn ngày',
      allowClear = false,
      disabled = false,
      align = 'start',
      bienThe = 'default',
      ariaLabel,
      'aria-invalid': ariaInvalid,
      'aria-describedby': ariaDescribedBy,
      className,
      contentClassName,
    },
    ref,
  ) {
    const [open, setOpen] = React.useState(false);
    const [sessionKey, setSessionKey] = React.useState(0);
    const [today, setToday] = React.useState<NgayParts | null>(null);
    const dialogId = React.useId();

    const hienThi = dinhDangHienThiNgay(value);
    const laCompact = bienThe === 'compact';

    const handleOpenChange = (nextOpen: boolean) => {
      if (disabled) return;
      if (nextOpen) {
        setToday(layHomNayLocal());
        setSessionKey((k) => k + 1);
      } else if (open) {
        onBlur?.();
      }
      setOpen(nextOpen);
    };

    const handleSelect = (iso: string) => {
      onChange(iso);
      setOpen(false);
    };

    const handleClear = () => {
      onChange('');
      setOpen(false);
    };

    return (
      <Popover open={open} onOpenChange={handleOpenChange}>
        <PopoverTrigger asChild>
          <button
            ref={ref}
            id={id}
            type="button"
            role="combobox"
            disabled={disabled}
            data-compact={laCompact ? 'true' : undefined}
            aria-haspopup="dialog"
            aria-expanded={open}
            aria-controls={dialogId}
            aria-label={ariaLabel}
            aria-invalid={ariaInvalid}
            aria-describedby={ariaDescribedBy}
            onBlur={() => {
              if (!open) {
                onBlur?.();
              }
            }}
            className={cn(
              laCompact
                ? 'mac-btn-glass-press inline-flex min-h-[44px] md:min-h-[38px] shrink-0 cursor-pointer items-center justify-between gap-2 rounded-[var(--radius-6)] border-0 bg-[var(--bg-subtle)] px-3.5 py-2 text-left text-[length:var(--text-field)] font-medium leading-snug text-[var(--text-primary)] transition-[background-color,box-shadow] duration-[var(--duration-fast)] ease-[var(--ease-out)] motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle-hover)] focus-visible:outline-none focus-visible:shadow-[var(--shadow-input-focus)] disabled:cursor-not-allowed disabled:opacity-60'
                : 'mac-btn-glass-press inline-flex min-h-[var(--control-h-field)] w-full min-w-0 cursor-pointer items-center justify-between gap-2 rounded-[var(--radius-field)] border-0 bg-[var(--bg-input)] px-4 py-0 text-left text-[length:var(--text-field)] leading-snug text-[var(--text-primary)] shadow-[var(--shadow-input-rest)] transition-[box-shadow] duration-[var(--duration-focus)] ease-[var(--ease-out)] motion-reduce:transition-none focus-visible:bg-[var(--bg-input)] focus-visible:outline-none focus-visible:shadow-[var(--shadow-input-focus)] disabled:cursor-not-allowed disabled:border-[1.5px] disabled:border-dashed disabled:border-[var(--border-control-disabled)] disabled:bg-[var(--bg-control-disabled)] disabled:shadow-none disabled:opacity-70 disabled:hover:bg-[var(--bg-control-disabled)] aria-[invalid=true]:shadow-[var(--shadow-input-error)] aria-[invalid=true]:focus-visible:shadow-[var(--shadow-input-error-focus)]',
              open &&
                (ariaInvalid
                  ? 'shadow-[var(--shadow-input-error-focus)]'
                  : 'shadow-[var(--shadow-input-focus)]'),
              className,
            )}
          >
            <span className={cn('truncate tabular-nums', !hienThi && 'opacity-75')}>
              {hienThi || placeholder}
            </span>
            {laCompact ? (
              <ChevronDown
                pop={false}
                className={cn(
                  'h-4 w-4 shrink-0 text-[var(--text-primary)] opacity-60 transition-transform duration-[var(--duration-chevron)] ease-[var(--ease-out)]',
                  open && 'rotate-180',
                )}
              />
            ) : (
              <Calendar
                pop={false}
                className="h-[var(--icon-lg)] w-[var(--icon-lg)] shrink-0 text-[var(--text-primary)] opacity-65"
              />
            )}
          </button>
        </PopoverTrigger>

        <PopoverContent
          id={dialogId}
          role="dialog"
          aria-label={ariaLabel ?? 'Chọn ngày'}
          align={align}
          sideOffset={6}
          collisionPadding={12}
          sticky="always"
          onEscapeKeyDown={(e) => {
            e.stopPropagation();
          }}
          className={cn(
            'mac-scroll-clean max-h-[min(var(--datepicker-max-h),var(--radix-popover-content-available-height))] w-[min(312px,calc(100vw-24px))] md:w-[min(var(--datepicker-w),calc(100vw-24px))] overflow-y-auto p-3',
            contentClassName,
          )}
        >
          {today ? (
            <MacDatePickerBody
              key={sessionKey}
              value={value}
              today={today}
              allowClear={allowClear}
              onSelect={handleSelect}
              onClear={handleClear}
            />
          ) : null}
        </PopoverContent>
      </Popover>
    );
  },
);
MacDatePicker.displayName = 'MacDatePicker';

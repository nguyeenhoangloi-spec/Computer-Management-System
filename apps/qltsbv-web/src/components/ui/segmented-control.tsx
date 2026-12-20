'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { cn } from '@/lib/utils';
import {
  MacTabStage,
  type HuongChuyenTab,
  type MacTabStageProps,
} from './tab-transition-stage';

export { MacTabStage, type HuongChuyenTab, type MacTabStageProps };

function dangGiamChuyenDong(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    document.documentElement.dataset.uiLevel === '0' ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/**
 * Tự động xác định hướng chuyển tab/chế độ xem ('forward' | 'back' | 'initial')
 * theo thứ tự chỉ mục để nội dung trượt trái/phải đồng bộ với viên thuốc chọn.
 */
export function useHuongChuyenTab<T extends string>(
  giaTri: T,
  thuTu: ReadonlyArray<T>,
): HuongChuyenTab {
  const [trangThai, setTrangThai] = useState<{
    giaTri: T;
    huong: HuongChuyenTab;
  }>({
    giaTri,
    huong: 'initial',
  });

  if (trangThai.giaTri !== giaTri) {
    const prevIdx = thuTu.indexOf(trangThai.giaTri);
    const nextIdx = thuTu.indexOf(giaTri);
    const huong: HuongChuyenTab =
      prevIdx !== -1 && nextIdx !== -1 && nextIdx !== prevIdx
        ? nextIdx > prevIdx
          ? 'forward'
          : 'back'
        : 'initial';
    setTrangThai({ giaTri, huong });
  }

  return trangThai.huong;
}

/**
 * Quản lý chuyển cảnh 2 lớp (active + exiting) đồng nhịp với thanh tab viên thuốc trượt chuẩn macOS 27.
 */
export function useChuyenTabHaiLop<T extends string>(
  giaTri: T,
  thuTu: ReadonlyArray<T>,
): {
  dangHienThi: T;
  dangThoat: T | null;
  huong: HuongChuyenTab;
  seq: number;
  xongThoat: (seq: number) => void;
} {
  const [trangThai, setTrangThai] = useState<{
    active: T;
    exiting: T | null;
    huong: HuongChuyenTab;
    seq: number;
  }>({
    active: giaTri,
    exiting: null,
    huong: 'initial',
    seq: 0,
  });

  if (trangThai.active !== giaTri) {
    const prevVal = trangThai.active;
    const prevIdx = thuTu.indexOf(prevVal);
    const nextIdx = thuTu.indexOf(giaTri);
    const huong: HuongChuyenTab =
      prevIdx !== -1 && nextIdx !== -1 && nextIdx !== prevIdx
        ? nextIdx > prevIdx
          ? 'forward'
          : 'back'
        : 'initial';
    const truot = huong !== 'initial' && !dangGiamChuyenDong();
    setTrangThai((prev) => ({
      active: giaTri,
      exiting: truot ? prevVal : null,
      huong: truot ? huong : 'initial',
      seq: prev.seq + 1,
    }));
  }

  useEffect(() => {
    if (!trangThai.exiting) return;
    const activeSeq = trangThai.seq;
    const timer = window.setTimeout(() => {
      setTrangThai((prev) =>
        prev.seq === activeSeq && prev.exiting !== null ? { ...prev, exiting: null } : prev,
      );
    }, 240);
    return () => window.clearTimeout(timer);
  }, [trangThai.exiting, trangThai.seq]);

  const xongThoat = useCallback((seq: number) => {
    setTrangThai((prev) =>
      prev.seq === seq && prev.exiting !== null ? { ...prev, exiting: null } : prev,
    );
  }, []);

  return {
    dangHienThi: trangThai.active,
    dangThoat: trangThai.exiting,
    huong: trangThai.huong,
    seq: trangThai.seq,
    xongThoat,
  };
}

export function lopTabHaiLop(
  vaiTro: 'in' | 'out',
  huong: HuongChuyenTab,
): string {
  if (huong === 'forward') {
    return vaiTro === 'in' ? 'mac-tab-carousel-in-forward' : 'mac-tab-carousel-out-forward';
  }
  if (huong === 'back') {
    return vaiTro === 'in' ? 'mac-tab-carousel-in-back' : 'mac-tab-carousel-out-back';
  }
  return '';
}

export function lopChuyenTab(
  huong: HuongChuyenTab,
  tuyChon?: { boFadeBanDau?: boolean },
): string {
  if (huong === 'forward') return 'mac-tab-forward';
  if (huong === 'back') return 'mac-tab-back';
  return tuyChon?.boFadeBanDau ? '' : 'mac-tab-fade';
}

export interface MucSegmented<T extends string> {
  giaTri: T;
  nhan: string;
  icon?: ReactNode | ((active: boolean) => ReactNode);
}

export function MacSegmentedControl<T extends string>({
  danhSach,
  giaTri,
  onChange,
  nhanAria,
  vaiTro = 'group',
  cuonNgang = false,
  fullWidth = false,
  size = 'md',
  className,
}: {
  danhSach: Array<MucSegmented<T>>;
  giaTri: T;
  onChange: (next: T) => void;
  nhanAria: string;
  vaiTro?: 'group' | 'tablist';
  cuonNgang?: boolean;
  fullWidth?: boolean;
  size?: 'sm' | 'md';
  className?: string;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const thumbRef = useRef<HTMLSpanElement | null>(null);
  const btnRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const giaTriRef = useRef<T>(giaTri);
  const lastSizeRef = useRef<{ w: number; h: number }>({ w: 0, h: 0 });
  const danhSachKey = danhSach.map((item) => `${item.giaTri}:${item.nhan}`).join('|');
  const laTablist = vaiTro === 'tablist';
  const laHudKinh = Boolean(className?.includes('mac-hud-surface'));
  const lopVungNgoai = laHudKinh
    ? className?.replace(/\bmac-hud-surface\b/g, '').trim()
    : className;

  useLayoutEffect(() => {
    giaTriRef.current = giaTri;
    const container = containerRef.current;
    const activeBtn = btnRefs.current[giaTri];
    if (!container || !activeBtn) return;
    if (container.clientWidth === 0 || container.clientHeight === 0) return;

    if (laTablist) {
      const thumb = thumbRef.current;
      if (thumb) {
        const tucThoi = container.dataset.sliding !== 'true';
        if (tucThoi) {
          thumb.style.transition = 'none';
        }
        const totalW = Math.max(container.scrollWidth, container.clientWidth);
        const totalH = container.clientHeight;
        lastSizeRef.current = { w: totalW, h: totalH };
        thumb.style.width = `${totalW}px`;
        thumb.style.height = `${totalH}px`;
        const top = activeBtn.offsetTop;
        const left = activeBtn.offsetLeft;
        const right = Math.max(0, totalW - (left + activeBtn.offsetWidth));
        const bottom = Math.max(0, totalH - (top + activeBtn.offsetHeight));
        thumb.style.clipPath = `inset(${top}px ${right}px ${bottom}px ${left}px round 9999px)`;
        thumb.style.opacity = '1';
        if (tucThoi) {
          void thumb.offsetHeight;
          thumb.style.transition = '';
        }
        container.dataset.sliding = 'true';
      }
    }

    // Tự căn giữa tab đang chọn bên trong container khi cuộn ngang (không kéo cuộn dọc toàn trang)
    if (cuonNgang && container.scrollWidth > container.clientWidth) {
      const scrollBehavior: ScrollBehavior = dangGiamChuyenDong() ? 'auto' : 'smooth';
      const maxLeft = Math.max(0, container.scrollWidth - container.clientWidth);
      const centeredLeft = activeBtn.offsetLeft + activeBtn.offsetWidth / 2 - container.clientWidth / 2;
      const targetLeft = Math.max(0, Math.min(maxLeft, centeredLeft));
      if (Math.abs(container.scrollLeft - targetLeft) > 2) {
        container.scrollTo({ left: targetLeft, behavior: scrollBehavior });
      }
    }
  }, [giaTri, danhSachKey, cuonNgang, laTablist]);

  useLayoutEffect(() => {
    if (!laTablist) return;
    const container = containerRef.current;
    const thumb = thumbRef.current;
    if (!container || !thumb || typeof ResizeObserver === 'undefined') return;

    const ro = new ResizeObserver(() => {
      if (container.clientWidth === 0 || container.clientHeight === 0) return;
      const totalW = Math.max(container.scrollWidth, container.clientWidth);
      const totalH = container.clientHeight;
      if (lastSizeRef.current.w === totalW && lastSizeRef.current.h === totalH) return;
      lastSizeRef.current = { w: totalW, h: totalH };
      const target = btnRefs.current[giaTriRef.current];
      if (!target) return;
      thumb.style.transition = 'none';
      thumb.style.width = `${totalW}px`;
      thumb.style.height = `${totalH}px`;
      const top = target.offsetTop;
      const left = target.offsetLeft;
      const right = Math.max(0, totalW - (left + target.offsetWidth));
      const bottom = Math.max(0, totalH - (top + target.offsetHeight));
      thumb.style.clipPath = `inset(${top}px ${right}px ${bottom}px ${left}px round 9999px)`;
      thumb.style.opacity = '1';
      void thumb.offsetHeight;
      thumb.style.transition = '';
      container.dataset.sliding = 'true';
    });
    ro.observe(container);
    return () => ro.disconnect();
  }, [laTablist]);

  // Nhánh Tablist: khay tab viên thuốc trượt mượt GPU clip-path chuẩn macOS 27
  if (laTablist) {
    return (
      <div
        ref={containerRef}
        role="tablist"
        aria-label={nhanAria}
        className={cn(
          'relative inline-flex max-w-full items-center gap-0.5 sm:gap-1 rounded-full p-1 select-none',
          laHudKinh ? 'mac-hud-surface mac-hud-track' : 'bg-[var(--bg-track)]',
          fullWidth && 'flex w-full',
          cuonNgang && 'no-scrollbar flex-nowrap overflow-x-auto overscroll-x-contain',
          laHudKinh ? lopVungNgoai : className,
        )}
      >
        <span
          ref={thumbRef}
          aria-hidden="true"
          style={{ opacity: 0 }}
          className="mac-sliding-thumb pointer-events-none absolute left-0 top-0 bg-[var(--bg-track-thumb)] shadow-[var(--shadow-track-thumb)] transition-[clip-path,opacity] duration-[var(--duration-tab)] ease-[var(--ease-tab)] motion-reduce:transition-none"
        />

        {danhSach.map((item, idx) => {
          const dangChon = item.giaTri === giaTri;
          return (
            <button
              key={item.giaTri}
              ref={(el) => {
                btnRefs.current[item.giaTri] = el;
              }}
              type="button"
              role="tab"
              aria-selected={dangChon}
              tabIndex={dangChon ? 0 : -1}
              onClick={() => onChange(item.giaTri)}
              onKeyDown={(e) => {
                if (danhSach.length <= 1) return;
                let nextIdx: number | null = null;
                if (e.key === 'ArrowRight') nextIdx = (idx + 1) % danhSach.length;
                else if (e.key === 'ArrowLeft')
                  nextIdx = (idx - 1 + danhSach.length) % danhSach.length;
                else if (e.key === 'Home') nextIdx = 0;
                else if (e.key === 'End') nextIdx = danhSach.length - 1;
                if (nextIdx === null) return;
                e.preventDefault();
                const nextItem = danhSach[nextIdx];
                if (!nextItem) return;
                onChange(nextItem.giaTri);
                btnRefs.current[nextItem.giaTri]?.focus();
              }}
              className={cn(
                'mac-btn-glass-press relative z-10 inline-flex whitespace-nowrap items-center justify-center gap-1.5 rounded-full transition-colors duration-[var(--duration-normal)] ease-[var(--ease-out)] focus-visible:!outline-none cursor-pointer',
                size === 'sm'
                  ? "min-h-[36px] md:h-[calc(var(--control-h-toolbar)-8px)] md:min-h-[calc(var(--control-h-toolbar)-8px)] py-1 px-2.5 text-xs after:absolute after:-inset-y-1 after:inset-x-0 after:content-[''] [@media(hover:hover)_and_(pointer:fine)]:after:hidden"
                  : 'min-h-[40px] md:h-[calc(var(--control-h-toolbar)-8px)] md:min-h-[calc(var(--control-h-toolbar)-8px)] py-1.5 md:py-1 text-[13px]',
                fullWidth
                  ? 'min-w-0 flex-1'
                  : cuonNgang
                    ? 'shrink-0 px-3 sm:px-3.5'
                    : size === 'md'
                      ? 'min-w-0 px-3 sm:px-3.5'
                      : 'min-w-0',
                dangChon
                  ? 'text-[var(--bg-track-thumb-text)] focus-visible:!shadow-[var(--shadow-focus-track-active)] [[data-sliding="true"]_&]:bg-transparent bg-[var(--bg-track-thumb)] shadow-[var(--shadow-track-thumb)] [[data-sliding="true"]_&]:shadow-none'
                  : 'text-[var(--text-primary)] focus-visible:!shadow-[var(--shadow-focus-inset)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-track-hover)]',
              )}
            >
              {typeof item.icon === 'function' ? item.icon(dangChon) : item.icon}
              <span
                data-label={item.nhan}
                className={cn(
                  'inline-flex flex-col items-center after:pointer-events-none after:invisible after:h-0 after:select-none after:overflow-hidden after:font-semibold after:content-[attr(data-label)]',
                  dangChon ? 'font-semibold' : 'font-medium',
                )}
              >
                {item.nhan}
              </span>
            </button>
          );
        })}
      </div>
    );
  }

  // Nhánh Group: nhóm nút nối liền tách khe 3px bo góc biến hình (công tắc chế độ, HUD 3D, hộp thoại)
  return (
    <div
      ref={containerRef}
      role={vaiTro}
      aria-label={nhanAria}
      className={cn(
        'relative inline-flex max-w-full items-center gap-[3px] select-none',
        fullWidth && 'flex w-full',
        cuonNgang && 'no-scrollbar flex-nowrap overflow-x-auto overscroll-x-contain',
        lopVungNgoai,
      )}
    >
      {danhSach.map((item, idx) => {
        const dangChon = item.giaTri === giaTri;
        // Dùng bán kính đúng bằng nửa chiều cao (22px mobile / 20px desktop chuẩn --control-h-toolbar, 18px trên HUD 3D)
        // để tránh CSS co tỷ lệ góc chồng lấn làm góc trong 8px bị ép về ~0px, đồng thời giúp hiệu ứng chuyển góc mượt
        const boGoc = laHudKinh
          ? dangChon || danhSach.length === 1
            ? 'rounded-[22px] md:rounded-[18px]'
            : idx === 0
              ? 'rounded-l-[22px] rounded-r-[8px] md:rounded-l-[18px] md:rounded-r-[8px]'
              : idx === danhSach.length - 1
                ? 'rounded-l-[8px] rounded-r-[22px] md:rounded-l-[8px] md:rounded-r-[18px]'
                : 'rounded-[8px]'
          : dangChon || danhSach.length === 1
            ? 'rounded-[22px] md:rounded-[20px]'
            : idx === 0
              ? 'rounded-l-[22px] rounded-r-[8px] md:rounded-l-[20px] md:rounded-r-[8px]'
              : idx === danhSach.length - 1
                ? 'rounded-l-[8px] rounded-r-[22px] md:rounded-l-[8px] md:rounded-r-[20px]'
                : 'rounded-[8px]';
        return (
          <button
            key={item.giaTri}
            ref={(el) => {
              btnRefs.current[item.giaTri] = el;
            }}
            type="button"
            aria-pressed={dangChon}
            onClick={() => onChange(item.giaTri)}
            className={cn(
              'mac-btn-glass-press mac-seg-connected-btn relative inline-flex whitespace-nowrap items-center justify-center gap-1.5 focus-visible:!outline-none cursor-pointer',
              boGoc,
              laHudKinh
                ? size === 'sm'
                  ? "min-h-[40px] md:h-[36px] md:min-h-[36px] py-1.5 md:py-1 text-xs after:absolute after:-inset-y-0.5 after:inset-x-0 after:content-[''] [@media(hover:hover)_and_(pointer:fine)]:after:hidden"
                  : 'min-h-[44px] md:h-[36px] md:min-h-[36px] py-1.5 md:py-1 text-[13px]'
                : size === 'sm'
                  ? "min-h-[40px] md:h-[var(--control-h-toolbar)] md:min-h-[var(--control-h-toolbar)] py-1.5 text-[13px] after:absolute after:-inset-y-0.5 after:inset-x-0 after:content-[''] [@media(hover:hover)_and_(pointer:fine)]:after:hidden"
                  : 'min-h-[44px] md:h-[var(--control-h-toolbar)] md:min-h-[var(--control-h-toolbar)] py-1.5 text-[13.5px]',
              fullWidth
                ? 'min-w-0 flex-1 px-2 sm:px-3.5'
                : cuonNgang
                  ? size === 'sm'
                    ? 'shrink-0 px-3 sm:px-3.5'
                    : 'shrink-0 px-3.5 sm:px-4'
                  : size === 'sm'
                    ? 'min-w-0 px-3'
                    : 'min-w-0 px-3.5 sm:px-4',
              dangChon
                ? cn(
                    'bg-[var(--primary-solid)] text-[var(--text-on-primary)] focus-visible:!shadow-[inset_0_0_0_2px_var(--primary-solid),inset_0_0_0_4px_var(--text-on-primary)]',
                    laHudKinh && 'shadow-[var(--shadow-glass)]',
                  )
                : laHudKinh
                  ? 'mac-hud-surface text-[var(--text-primary)] focus-visible:!shadow-[var(--shadow-focus-inset)]'
                  : 'bg-[var(--bg-track)] text-[var(--text-primary)] focus-visible:!shadow-[var(--shadow-focus-inset)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-control-hover)]',
            )}
          >
            {typeof item.icon === 'function' ? item.icon(dangChon) : item.icon}
            <span
              data-label={item.nhan}
              className={cn(
                'inline-flex flex-col items-center after:pointer-events-none after:invisible after:h-0 after:select-none after:overflow-hidden after:font-semibold after:content-[attr(data-label)]',
                dangChon ? 'font-semibold' : 'font-medium',
              )}
            >
              {item.nhan}
            </span>
          </button>
        );
      })}
    </div>
  );
}

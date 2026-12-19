'use client';

import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

export type HuongChuyenTab = 'initial' | 'forward' | 'back';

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

  useLayoutEffect(() => {
    giaTriRef.current = giaTri;
    const container = containerRef.current;
    const thumb = thumbRef.current;
    const activeBtn = btnRefs.current[giaTri];
    if (!container || !thumb || !activeBtn) return;
    if (container.clientWidth === 0 || container.clientHeight === 0) return;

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

    // Chỉ cuộn ngang bên trong container, không dùng scrollIntoView để tránh kéo cuộn dọc toàn trang
    if (cuonNgang && container.scrollWidth > container.clientWidth) {
      const btnLeft = activeBtn.offsetLeft;
      const btnRight = btnLeft + activeBtn.offsetWidth;
      const viewLeft = container.scrollLeft;
      const viewRight = viewLeft + container.clientWidth;
      const reduceMotion =
        document.documentElement.dataset.uiLevel === '0' ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const scrollBehavior: ScrollBehavior = reduceMotion ? 'auto' : 'smooth';
      if (btnLeft < viewLeft) {
        container.scrollTo({ left: Math.max(0, btnLeft - 8), behavior: scrollBehavior });
      } else if (btnRight > viewRight) {
        container.scrollTo({ left: btnRight - container.clientWidth + 8, behavior: scrollBehavior });
      }
    }
  }, [giaTri, danhSachKey, cuonNgang]);

  // Theo dõi thay đổi kích thước thật sự của container (không khởi tạo lại khi cha re-render để tránh cắt ngang nhịp trượt viên thuốc)
  useLayoutEffect(() => {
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
  }, []);

  return (
    <div
      ref={containerRef}
      role={vaiTro}
      aria-label={nhanAria}
      className={cn(
        'relative inline-flex max-w-full items-center rounded-full bg-[var(--bg-track)] p-1 select-none',
        fullWidth && 'flex w-full',
        cuonNgang && 'no-scrollbar flex-nowrap overflow-x-auto overscroll-x-contain',
        className,
      )}
    >
      {/* Viên thuốc trượt GPU bằng clip-path đồng nhịp với chuyển động nội dung Telegram */}
      <span
        ref={thumbRef}
        aria-hidden="true"
        style={{ opacity: 0 }}
        className="mac-sliding-thumb pointer-events-none absolute left-0 top-0 bg-[var(--bg-track-thumb)] shadow-[var(--shadow-track-thumb)] transition-[clip-path,opacity] duration-[var(--duration-tab)] ease-[var(--ease-telegram-tab)] motion-reduce:transition-none"
      />

      {danhSach.map((item) => {
        const dangChon = item.giaTri === giaTri;
        return (
          <button
            key={item.giaTri}
            ref={(el) => {
              btnRefs.current[item.giaTri] = el;
            }}
            type="button"
            role={vaiTro === 'tablist' ? 'tab' : undefined}
            aria-selected={vaiTro === 'tablist' ? dangChon : undefined}
            aria-pressed={vaiTro === 'group' ? dangChon : undefined}
            onClick={() => onChange(item.giaTri)}
            className={cn(
              'mac-btn-glass-press relative z-10 inline-flex whitespace-nowrap items-center justify-center gap-1.5 rounded-full text-[13px] transition-colors duration-[var(--duration-normal)] ease-[var(--ease-out)] focus-visible:!outline-none focus-visible:!shadow-[var(--shadow-focus-inset)] cursor-pointer',
              size === 'sm'
                ? "min-h-[36px] md:h-[28px] md:min-h-[28px] py-1 px-2.5 text-xs after:absolute after:-inset-y-1 after:inset-x-0 after:content-[''] [@media(hover:hover)_and_(pointer:fine)]:after:hidden"
                : 'min-h-[40px] md:h-[28px] md:min-h-[28px] py-1.5 md:py-1',
              fullWidth
                ? 'min-w-0 flex-1'
                : cuonNgang
                  ? 'shrink-0 px-3 sm:px-3.5'
                  : size === 'md'
                    ? 'min-w-0 px-2.5 sm:px-3.5'
                    : 'min-w-0',
              dangChon
                ? 'text-[var(--text-primary)] [[data-sliding="true"]_&]:bg-transparent bg-[var(--bg-track-thumb)] shadow-[var(--shadow-track-thumb)] [[data-sliding="true"]_&]:shadow-none'
                : 'text-[var(--text-primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-track-hover)]',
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

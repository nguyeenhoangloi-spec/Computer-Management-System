'use client';

import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

export interface MucSegmented<T extends string> {
  giaTri: T;
  nhan: string;
  icon?: ReactNode;
}

export function MacSegmentedControl<T extends string>({
  danhSach,
  giaTri,
  onChange,
  nhanAria,
  vaiTro = 'group',
  cuonNgang = false,
  className,
}: {
  danhSach: Array<MucSegmented<T>>;
  giaTri: T;
  onChange: (next: T) => void;
  nhanAria: string;
  vaiTro?: 'group' | 'tablist';
  cuonNgang?: boolean;
  className?: string;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const thumbRef = useRef<HTMLSpanElement | null>(null);
  const btnRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  useLayoutEffect(() => {
    const container = containerRef.current;
    const thumb = thumbRef.current;
    const activeBtn = btnRefs.current[giaTri];
    if (!container || !thumb || !activeBtn) return;

    const capNhatViTri = (tucThoi: boolean) => {
      const target = btnRefs.current[giaTri];
      if (!target) return;
      if (tucThoi) {
        thumb.style.transition = 'none';
      }
      const totalW = Math.max(container.scrollWidth, container.clientWidth);
      const totalH = container.clientHeight;
      thumb.style.width = `${totalW}px`;
      thumb.style.height = `${totalH}px`;
      const top = target.offsetTop;
      const left = target.offsetLeft;
      const right = Math.max(0, totalW - (left + target.offsetWidth));
      const bottom = Math.max(0, totalH - (top + target.offsetHeight));
      thumb.style.clipPath = `inset(${top}px ${right}px ${bottom}px ${left}px round 9999px)`;
      thumb.style.opacity = '1';
      if (tucThoi) {
        void thumb.offsetHeight;
        thumb.style.transition = '';
      }
      container.dataset.sliding = 'true';
    };

    capNhatViTri(container.dataset.sliding !== 'true');
    // Chỉ cuộn ngang bên trong container, không dùng scrollIntoView để tránh kéo cuộn dọc toàn trang
    if (cuonNgang && container.scrollWidth > container.clientWidth) {
      const btnLeft = activeBtn.offsetLeft;
      const btnRight = btnLeft + activeBtn.offsetWidth;
      const viewLeft = container.scrollLeft;
      const viewRight = viewLeft + container.clientWidth;
      if (btnLeft < viewLeft) {
        container.scrollTo({ left: Math.max(0, btnLeft - 8), behavior: 'smooth' });
      } else if (btnRight > viewRight) {
        container.scrollTo({ left: btnRight - container.clientWidth + 8, behavior: 'smooth' });
      }
    }

    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => capNhatViTri(true));
    ro.observe(container);
    ro.observe(activeBtn);
    return () => ro.disconnect();
  }, [giaTri, danhSach, cuonNgang]);

  return (
    <div
      ref={containerRef}
      role={vaiTro}
      aria-label={nhanAria}
      className={cn(
        'relative inline-flex max-w-full items-center rounded-full bg-[var(--bg-track)] p-1 select-none',
        cuonNgang && 'no-scrollbar flex-nowrap overflow-x-auto overscroll-x-contain',
        className,
      )}
    >
      {/* Viên thuốc trượt GPU bằng clip-path (không animate width/height gây reflow) */}
      <span
        ref={thumbRef}
        aria-hidden="true"
        style={{ opacity: 0 }}
        className="pointer-events-none absolute left-0 top-0 bg-[var(--bg-track-thumb)] shadow-[var(--shadow-track-thumb)] transition-[clip-path,opacity] duration-[290ms] ease-[var(--ease-spring-sheet)] motion-reduce:transition-none"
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
              'mac-btn-glass-press relative z-10 inline-flex min-h-[34px] md:min-h-[26px] whitespace-nowrap items-center justify-center gap-1.5 rounded-full py-1.5 md:py-[5px] text-xs transition-colors duration-200 ease-[var(--ease-apple)] cursor-pointer',
              cuonNgang ? 'shrink-0 px-3 sm:px-3.5' : 'min-w-0 px-2.5 sm:px-3.5',
              dangChon
                ? 'text-[var(--text-primary)] [[data-sliding="true"]_&]:bg-transparent bg-[var(--bg-track-thumb)] shadow-[var(--shadow-track-thumb)] [[data-sliding="true"]_&]:shadow-none'
                : 'text-[var(--text-secondary)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-track-hover)] [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--text-primary)]',
            )}
          >
            {item.icon}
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

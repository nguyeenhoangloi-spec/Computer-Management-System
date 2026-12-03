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

    const capNhatViTri = () => {
      const target = btnRefs.current[giaTri];
      if (!target) return;
      thumb.style.width = `${target.offsetWidth}px`;
      thumb.style.height = `${target.offsetHeight}px`;
      thumb.style.transform = `translate3d(${target.offsetLeft}px, ${target.offsetTop}px, 0)`;
      thumb.style.opacity = '1';
      container.dataset.sliding = 'true';
    };

    capNhatViTri();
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
    const ro = new ResizeObserver(capNhatViTri);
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
        'relative inline-flex max-w-full items-center rounded-full bg-[var(--bg-subtle)] p-1 select-none',
        cuonNgang && 'no-scrollbar flex-nowrap overflow-x-auto overscroll-x-contain',
        className,
      )}
    >
      {/* Viên thuốc trượt mượt GPU đa hướng (X + Y) không làm chữ đổi màu */}
      <span
        ref={thumbRef}
        aria-hidden="true"
        style={{ opacity: 0 }}
        className="pointer-events-none absolute left-0 top-0 rounded-full bg-[var(--bg-surface)] shadow-[var(--shadow-subtle)] transition-[transform,width,height,opacity] duration-[340ms] ease-[var(--ease-apple-silk)]"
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
              'mac-btn-glass-press relative z-10 inline-flex whitespace-nowrap items-center justify-center gap-1.5 rounded-full py-1.5 text-[11.5px] sm:text-xs text-[var(--text-primary)] cursor-pointer',
              cuonNgang ? 'shrink-0 px-3 sm:px-3.5' : 'min-w-0 px-2 sm:px-3.5',
              dangChon
                ? 'font-semibold [[data-sliding="true"]_&]:bg-transparent bg-[var(--bg-surface)] shadow-[var(--shadow-subtle)] [[data-sliding="true"]_&]:shadow-none'
                : 'font-medium hover:bg-black/[0.03] dark:hover:bg-white/[0.04]',
            )}
          >
            {item.icon}
            {item.nhan}
          </button>
        );
      })}
    </div>
  );
}

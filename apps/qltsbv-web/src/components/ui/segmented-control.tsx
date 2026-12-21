'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { cn } from '@/lib/utils';
import {
  MacTabStage,
  cuonMuotDongBoTab,
  docInsetThumbSong,
  huyCuonMuotDongBoTab,
  layCheDoChuyenDongTab,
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

    const canCuonNgang = cuonNgang && container.scrollWidth > container.clientWidth;
    let targetScrollLeft = container.scrollLeft;
    if (canCuonNgang) {
      const maxLeft = Math.max(0, container.scrollWidth - container.clientWidth);
      const centeredLeft =
        activeBtn.offsetLeft + activeBtn.offsetWidth / 2 - container.clientWidth / 2;
      targetScrollLeft = Math.max(0, Math.min(maxLeft, centeredLeft));
    }
    const seCuonNgang =
      canCuonNgang &&
      container.dataset.sliding === 'true' &&
      Math.abs(container.scrollLeft - targetScrollLeft) > 1.5;

    if (laTablist) {
      const thumb = thumbRef.current;
      if (thumb) {
        const tucThoi = container.dataset.sliding !== 'true';
        const totalW = Math.max(container.scrollWidth, container.clientWidth);
        const totalH = container.clientHeight;
        lastSizeRef.current = { w: totalW, h: totalH };
        const top = activeBtn.offsetTop;
        const left = activeBtn.offsetLeft;
        const right = Math.max(0, totalW - (left + activeBtn.offsetWidth));
        const bottom = Math.max(0, totalH - (top + activeBtn.offsetHeight));
        const nextClip = `inset(${top}px ${right}px ${bottom}px ${left}px round 9999px)`;
        const cheDoFull = layCheDoChuyenDongTab() === 'full';
        const insetSong = !tucThoi && seCuonNgang && cheDoFull ? docInsetThumbSong(thumb) : null;

        thumb.style.width = `${totalW}px`;
        thumb.style.height = `${totalH}px`;
        thumb.style.opacity = '1';
        container.dataset.sliding = 'true';

        if (insetSong && seCuonNgang) {
          thumb.style.transition = 'none';
          cuonMuotDongBoTab(container, 'left', targetScrollLeft, {
            onProgress: (p) => {
              const cTop = insetSong.top + (top - insetSong.top) * p;
              const cRight = insetSong.right + (right - insetSong.right) * p;
              const cBottom = insetSong.bottom + (bottom - insetSong.bottom) * p;
              const cLeft = insetSong.left + (left - insetSong.left) * p;
              thumb.style.clipPath = `inset(${cTop.toFixed(2)}px ${cRight.toFixed(2)}px ${cBottom.toFixed(2)}px ${cLeft.toFixed(2)}px round 9999px)`;
            },
            onDone: () => {
              thumb.style.clipPath = nextClip;
              void thumb.offsetHeight;
              thumb.style.transition = '';
            },
            onCancel: () => {
              void thumb.offsetHeight;
              thumb.style.transition = '';
              thumb.style.clipPath = nextClip;
            },
          });
          return;
        }

        huyCuonMuotDongBoTab(container, 'left', true);
        if (tucThoi) {
          thumb.style.transition = 'none';
        } else if (thumb.style.transition === 'none') {
          void thumb.offsetHeight;
          thumb.style.transition = '';
        }
        thumb.style.clipPath = nextClip;
        if (tucThoi) {
          void thumb.offsetHeight;
          thumb.style.transition = '';
        }
      }
    }

    // Tự căn giữa tab đang chọn đồng pha 1:1 (--duration-tab, --ease-panel) khi không phải tablist có thumb đồng bộ
    if (canCuonNgang && Math.abs(container.scrollLeft - targetScrollLeft) > 1.5) {
      cuonMuotDongBoTab(container, 'left', targetScrollLeft);
    }
  }, [giaTri, danhSachKey, cuonNgang, laTablist]);

  useEffect(() => {
    const container = containerRef.current;
    return () => huyCuonMuotDongBoTab(container, 'left');
  }, []);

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
        onWheel={() => huyCuonMuotDongBoTab(containerRef.current, 'left')}
        onTouchStart={() => huyCuonMuotDongBoTab(containerRef.current, 'left')}
        className={cn(
          'relative inline-flex max-w-full items-center gap-0.5 sm:gap-1 rounded-[var(--radius-pill)] p-1 select-none',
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
          className="mac-sliding-thumb pointer-events-none absolute left-0 top-0 bg-[var(--bg-track-thumb)] shadow-[var(--shadow-track-thumb)] transition-[clip-path,opacity] duration-[var(--duration-tab)] ease-[var(--ease-panel)] motion-reduce:transition-none"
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
              onMouseDown={(e) => {
                if (cuonNgang && e.button === 0 && !e.ctrlKey) {
                  e.preventDefault();
                  e.currentTarget.focus({ preventScroll: true });
                }
              }}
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
                btnRefs.current[nextItem.giaTri]?.focus({ preventScroll: true });
              }}
              className={cn(
                'mac-btn-glass-press relative z-[var(--z-sticky)] inline-flex whitespace-nowrap items-center justify-center gap-1.5 rounded-[var(--radius-pill)] transition-colors duration-[var(--duration-normal)] ease-[var(--ease-out)] focus-visible:!outline-none cursor-pointer',
                size === 'sm'
                  ? "min-h-[var(--control-h-icon-sm)] md:h-[var(--control-h-action-sm)] md:min-h-[var(--control-h-action-sm)] py-1 px-2.5 sm:px-3 text-[length:var(--text-tab)] after:absolute after:-inset-y-1 after:inset-x-0 after:content-[''] [@media(hover:hover)_and_(pointer:fine)]:after:hidden"
                  : 'min-h-[var(--control-h-toolbar)] md:h-[var(--control-h-action-sm)] md:min-h-[var(--control-h-action-sm)] py-1.5 md:py-1 text-[length:var(--text-tab)]',
                fullWidth
                  ? 'min-w-0 flex-1'
                  : cuonNgang
                    ? 'shrink-0 px-3 sm:px-3.5'
                    : size === 'md'
                      ? 'min-w-0 px-3 sm:px-3.5'
                      : 'min-w-0',
                dangChon
                  ? 'text-[var(--bg-track-thumb-text)] focus-visible:!shadow-[var(--shadow-focus-inset)] [[data-sliding="true"]_&]:bg-transparent bg-[var(--bg-track-thumb)] shadow-[var(--shadow-track-thumb)] [[data-sliding="true"]_&]:shadow-none'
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
      onWheel={() => huyCuonMuotDongBoTab(containerRef.current, 'left')}
      onTouchStart={() => huyCuonMuotDongBoTab(containerRef.current, 'left')}
      className={cn(
        'relative inline-flex max-w-full items-center gap-[var(--seg-group-gap)] select-none',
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
            ? 'rounded-[var(--seg-group-radius-outer-mobile)] md:rounded-[var(--seg-group-radius-hud)]'
            : idx === 0
              ? 'rounded-l-[var(--seg-group-radius-outer-mobile)] rounded-r-[var(--seg-group-radius-inner)] md:rounded-l-[var(--seg-group-radius-hud)] md:rounded-r-[var(--seg-group-radius-inner)]'
              : idx === danhSach.length - 1
                ? 'rounded-l-[var(--seg-group-radius-inner)] rounded-r-[var(--seg-group-radius-outer-mobile)] md:rounded-l-[var(--seg-group-radius-inner)] md:rounded-r-[var(--seg-group-radius-hud)]'
                : 'rounded-[var(--seg-group-radius-inner)]'
          : dangChon || danhSach.length === 1
            ? 'rounded-[var(--seg-group-radius-outer-mobile)] md:rounded-[var(--seg-group-radius-outer)]'
            : idx === 0
              ? 'rounded-l-[var(--seg-group-radius-outer-mobile)] rounded-r-[var(--seg-group-radius-inner)] md:rounded-l-[var(--seg-group-radius-outer)] md:rounded-r-[var(--seg-group-radius-inner)]'
              : idx === danhSach.length - 1
                ? 'rounded-l-[var(--seg-group-radius-inner)] rounded-r-[var(--seg-group-radius-outer-mobile)] md:rounded-l-[var(--seg-group-radius-inner)] md:rounded-r-[var(--seg-group-radius-outer)]'
                : 'rounded-[var(--seg-group-radius-inner)]';
        return (
          <button
            key={item.giaTri}
            ref={(el) => {
              btnRefs.current[item.giaTri] = el;
            }}
            type="button"
            aria-pressed={dangChon}
            onMouseDown={(e) => {
              if (cuonNgang && e.button === 0 && !e.ctrlKey) {
                e.preventDefault();
                e.currentTarget.focus({ preventScroll: true });
              }
            }}
            onClick={() => onChange(item.giaTri)}
            className={cn(
              'mac-btn-glass-press mac-seg-connected-btn relative inline-flex whitespace-nowrap items-center justify-center gap-1.5 focus-visible:!outline-none cursor-pointer',
              boGoc,
              laHudKinh
                ? size === 'sm'
                  ? "min-h-[var(--control-h-toolbar)] md:h-[var(--control-h-icon-sm)] md:min-h-[var(--control-h-icon-sm)] py-1.5 md:py-1 text-[length:var(--text-tab)] after:absolute after:-inset-y-0.5 after:inset-x-0 after:content-[''] [@media(hover:hover)_and_(pointer:fine)]:after:hidden"
                  : 'min-h-[var(--control-h-touch)] md:h-[var(--control-h-icon-sm)] md:min-h-[var(--control-h-icon-sm)] py-1.5 md:py-1 text-[length:var(--text-tab)]'
                : size === 'sm'
                  ? "min-h-[var(--control-h-toolbar)] md:h-[var(--control-h-toolbar)] md:min-h-[var(--control-h-toolbar)] py-1.5 text-[length:var(--text-tab)] after:absolute after:-inset-y-0.5 after:inset-x-0 after:content-[''] [@media(hover:hover)_and_(pointer:fine)]:after:hidden"
                  : 'min-h-[var(--control-h-touch)] md:h-[var(--control-h-toolbar)] md:min-h-[var(--control-h-toolbar)] py-1.5 text-[length:var(--text-tab)]',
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

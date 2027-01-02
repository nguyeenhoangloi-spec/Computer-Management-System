'use client';

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { cn } from '@/lib/utils';
import {
  MacTabStage,
  cuonMuotDongBoTab,
  doToaDoNutTrongKhay,
  docInsetThumbSong,
  huyCuonMuotDongBoTab,
  layCheDoChuyenDongTab,
  type HuongChuyenTab,
  type MacTabStageProps,
} from './tab-transition-stage';

export { MacTabStage, type HuongChuyenTab, type MacTabStageProps };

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
  chiIcon = false,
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
  /** Chế độ công tắc icon gọn (chỉ hiển thị biểu tượng trong viên thuốc trượt mượt theo token --seg-icon-*) */
  chiIcon?: boolean;
  className?: string;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const thumbWrapRef = useRef<HTMLSpanElement | null>(null);
  const thumbRef = useRef<HTMLSpanElement | null>(null);
  const btnRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const giaTriRef = useRef<T>(giaTri);
  const mouseDownSelectedRef = useRef<T | null>(null);
  const lastMeasureRef = useRef<{
    w: number;
    h: number;
    top: number;
    left: number;
    btnW: number;
    btnH: number;
  }>({ w: 0, h: 0, top: 0, left: 0, btnW: 0, btnH: 0 });
  const danhSachKey = danhSach.map((item) => `${item.giaTri}:${item.nhan}`).join('|');
  const laTablist = vaiTro === 'tablist';
  const laHudKinh = Boolean(className?.includes('mac-hud-surface'));
  const lopVungNgoai = laHudKinh
    ? className?.replace(/\bmac-hud-surface\b/g, '').trim()
    : className;

  useLayoutEffect(() => {
    giaTriRef.current = giaTri;
    // Nhánh nút nhóm không cuộn ngang không cần đo DOM (tránh forced synchronous layout khi mở hộp thoại)
    if (!laTablist && !cuonNgang) return;
    const container = containerRef.current;
    const activeBtn = btnRefs.current[giaTri];
    if (!container || !activeBtn) return;
    if (container.clientWidth === 0 || container.clientHeight === 0) return;

    if (laTablist) {
      const thumbWrap = thumbWrapRef.current;
      const thumb = thumbRef.current;
      if (thumb && thumbWrap) {
        const tucThoi = container.dataset.sliding !== 'true';
        const prevTotalW = lastMeasureRef.current.w;
        const { totalW, totalH, top, left, btnW, btnH } = doToaDoNutTrongKhay(container, activeBtn);
        lastMeasureRef.current = { w: totalW, h: totalH, top, left, btnW, btnH };
        const r2 = (n: number) => Math.round(n * 100) / 100;
        const right = r2(Math.max(0, totalW - (left + btnW)));
        const bottom = r2(Math.max(0, totalH - (top + btnH)));
        const nextClip = `inset(${top}px ${right}px ${bottom}px ${left}px round 9999px)`;
        const cheDoFull = layCheDoChuyenDongTab() === 'full';
        const insetSong = !tucThoi && cheDoFull ? docInsetThumbSong(thumb) : null;

        thumbWrap.style.width = `${totalW}px`;
        thumbWrap.style.height = `${totalH}px`;
        thumbWrap.style.opacity = '1';
        thumb.style.opacity = '1';
        container.dataset.sliding = 'true';

        const maxLeft = Math.max(0, totalW - container.clientWidth);
        const canCuonNgang = cuonNgang && maxLeft > 0;
        let targetScrollLeft = Math.min(container.scrollLeft, maxLeft);
        if (canCuonNgang) {
          const centeredLeft = left + btnW / 2 - container.clientWidth / 2;
          targetScrollLeft = Math.max(0, Math.min(maxLeft, centeredLeft));
        }
        const seCuonNgang =
          canCuonNgang && !tucThoi && Math.abs(container.scrollLeft - targetScrollLeft) > 1.5;

        if (insetSong && seCuonNgang) {
          const startScroll = container.scrollLeft;
          const endScroll = Math.max(0, Math.min(maxLeft, Math.round(targetScrollLeft)));
          const visStartLeft = insetSong.left - startScroll;
          const visEndLeft = left - endScroll;
          const startTotalW = prevTotalW > 0 ? prevTotalW : totalW;
          const visStartRightPos = startTotalW - insetSong.right - startScroll;
          const visEndRightPos = totalW - right - endScroll;

          const minScroll = Math.min(startScroll, endScroll);
          const maxScrollBound = Math.max(startScroll, endScroll);

          container.dataset.scrolling = 'true';
          thumb.style.transition = 'none';
          cuonMuotDongBoTab(container, 'left', targetScrollLeft, {
            onProgress: (p, actualScrollPx) => {
              const cTop = insetSong.top + (top - insetSong.top) * p;
              const cBottom = insetSong.bottom + (bottom - insetSong.bottom) * p;
              const visLeft = visStartLeft + (visEndLeft - visStartLeft) * p;
              const visRightPos = visStartRightPos + (visEndRightPos - visStartRightPos) * p;
              const clampedScroll = Math.max(minScroll, Math.min(maxScrollBound, actualScrollPx));
              const cLeft = Math.max(0, clampedScroll + visLeft);
              const cRight = Math.max(0, totalW - (clampedScroll + visRightPos));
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
        if (canCuonNgang && Math.abs(container.scrollLeft - targetScrollLeft) > 1.5) {
          container.dataset.scrolling = 'true';
          cuonMuotDongBoTab(container, 'left', targetScrollLeft);
        }
        return;
      }
    }

    const canCuonNgang = cuonNgang && container.scrollWidth > container.clientWidth;
    let targetScrollLeft = container.scrollLeft;
    if (canCuonNgang) {
      const maxLeft = Math.max(0, container.scrollWidth - container.clientWidth);
      const centeredLeft =
        activeBtn.offsetLeft + activeBtn.offsetWidth / 2 - container.clientWidth / 2;
      targetScrollLeft = Math.max(0, Math.min(maxLeft, centeredLeft));
    }

    // Tự căn giữa tab đang chọn đồng pha 1:1 (--duration-tab-in, --ease-panel) khi không phải tablist có thumb đồng bộ
    if (canCuonNgang && Math.abs(container.scrollLeft - targetScrollLeft) > 1.5) {
      container.dataset.scrolling = 'true';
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
    const thumbWrap = thumbWrapRef.current;
    const thumb = thumbRef.current;
    if (!container || !thumb || !thumbWrap || typeof ResizeObserver === 'undefined') return;

    let resizeRaf: number | null = null;
    let restoreTransitionRaf: number | null = null;

    const dongBoKhiDoiCo = () => {
      resizeRaf = null;
      if (container.clientWidth === 0 || container.clientHeight === 0) return;
      const target = btnRefs.current[giaTriRef.current];
      if (!target) return;
      const { totalW, totalH, top, left, btnW, btnH } = doToaDoNutTrongKhay(container, target);
      const prev = lastMeasureRef.current;
      if (
        prev.w === totalW &&
        prev.h === totalH &&
        prev.top === top &&
        prev.left === left &&
        prev.btnW === btnW &&
        prev.btnH === btnH
      ) {
        return;
      }
      // Hủy rAF cuộn ngang nếu đang chạy để tránh restoreTransitionRaf bật lại transition giữa nhịp rAF
      huyCuonMuotDongBoTab(container, 'left', true);
      lastMeasureRef.current = { w: totalW, h: totalH, top, left, btnW, btnH };
      const r2 = (n: number) => Math.round(n * 100) / 100;
      const right = r2(Math.max(0, totalW - (left + btnW)));
      const bottom = r2(Math.max(0, totalH - (top + btnH)));

      thumb.style.transition = 'none';
      thumbWrap.style.width = `${totalW}px`;
      thumbWrap.style.height = `${totalH}px`;
      const maxLeft = Math.max(0, totalW - container.clientWidth);
      if (container.scrollLeft > maxLeft) {
        container.scrollLeft = maxLeft;
      }
      thumbWrap.style.opacity = '1';
      thumb.style.clipPath = `inset(${top}px ${right}px ${bottom}px ${left}px round 9999px)`;
      thumb.style.opacity = '1';
      container.dataset.sliding = 'true';

      if (restoreTransitionRaf !== null) cancelAnimationFrame(restoreTransitionRaf);
      restoreTransitionRaf = requestAnimationFrame(() => {
        restoreTransitionRaf = null;
        if (thumbRef.current) {
          thumbRef.current.style.transition = '';
        }
      });
    };

    const ro = new ResizeObserver(() => {
      if (resizeRaf !== null) return;
      resizeRaf = requestAnimationFrame(dongBoKhiDoiCo);
    });
    ro.observe(container);

    let huyFont = false;
    if (typeof document !== 'undefined' && document.fonts?.ready) {
      void document.fonts.ready.then(() => {
        if (huyFont || resizeRaf !== null) return;
        resizeRaf = requestAnimationFrame(dongBoKhiDoiCo);
      });
    }

    return () => {
      huyFont = true;
      if (resizeRaf !== null) cancelAnimationFrame(resizeRaf);
      if (restoreTransitionRaf !== null) cancelAnimationFrame(restoreTransitionRaf);
      ro.disconnect();
    };
  }, [laTablist]);

  // Nhánh Tablist: khay tab viên thuốc trượt mượt GPU clip-path chuẩn macOS 27
  if (laTablist) {
    return (
      <div
        ref={containerRef}
        role="tablist"
        aria-label={nhanAria}
        onWheel={() => {
          if (containerRef.current) delete containerRef.current.dataset.scrolling;
          huyCuonMuotDongBoTab(containerRef.current, 'left');
        }}
        onTouchStart={() => {
          if (containerRef.current) delete containerRef.current.dataset.scrolling;
          huyCuonMuotDongBoTab(containerRef.current, 'left');
        }}
        onPointerDown={() => {
          if (containerRef.current) {
            containerRef.current.dataset.inputModality = 'pointer';
          }
        }}
        onKeyDown={(e) => {
          if (
            e.key === 'ArrowLeft' ||
            e.key === 'ArrowRight' ||
            e.key === 'Home' ||
            e.key === 'End' ||
            e.key === 'Tab' ||
            e.key === 'Enter' ||
            e.key === ' '
          ) {
            if (containerRef.current) {
              delete containerRef.current.dataset.inputModality;
            }
          }
        }}
        onBlur={(e) => {
          if (
            containerRef.current &&
            (!e.relatedTarget || !containerRef.current.contains(e.relatedTarget as Node))
          ) {
            delete containerRef.current.dataset.inputModality;
          }
        }}
        onPointerMove={() => {
          if (containerRef.current?.dataset.scrolling === 'true') {
            delete containerRef.current.dataset.scrolling;
          }
        }}
        onPointerLeave={() => {
          if (containerRef.current?.dataset.scrolling === 'true') {
            delete containerRef.current.dataset.scrolling;
          }
        }}
        className={cn(
          'relative inline-flex max-w-full items-center rounded-[var(--radius-pill)] select-none',
          chiIcon ? 'mac-seg-icon-track gap-0.5' : 'gap-0.5 sm:gap-1 p-1',
          laHudKinh ? 'mac-hud-surface mac-hud-track' : 'bg-[var(--bg-track)]',
          fullWidth && 'flex w-full',
          cuonNgang && 'no-scrollbar flex-nowrap overflow-x-auto overscroll-x-contain',
          laHudKinh ? lopVungNgoai : className,
        )}
      >
        <span
          ref={thumbWrapRef}
          aria-hidden="true"
          style={{ opacity: 0 }}
          className="pointer-events-none absolute left-0 top-0 [filter:var(--filter-track-thumb)]"
        >
          <span
            ref={thumbRef}
            style={{ opacity: 0 }}
            className="mac-sliding-thumb block h-full w-full bg-[var(--bg-track-thumb)] transition-[clip-path,opacity] duration-[var(--duration-tab-in)] ease-[var(--ease-panel)] motion-reduce:transition-none"
          />
        </span>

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
              aria-label={chiIcon ? item.nhan : undefined}
              title={chiIcon ? item.nhan : undefined}
              tabIndex={dangChon ? 0 : -1}
              data-ripple-tone="track"
              onMouseDown={(e) => {
                if (e.button === 0 && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey) {
                  if (containerRef.current) {
                    containerRef.current.dataset.inputModality = 'pointer';
                  }
                  if (cuonNgang) {
                    e.preventDefault();
                    e.currentTarget.focus({ preventScroll: true });
                  }
                  mouseDownSelectedRef.current = item.giaTri;
                  if (item.giaTri !== giaTriRef.current) {
                    onChange(item.giaTri);
                  }
                }
              }}
              onClick={() => {
                if (mouseDownSelectedRef.current === item.giaTri) {
                  mouseDownSelectedRef.current = null;
                  return;
                }
                mouseDownSelectedRef.current = null;
                onChange(item.giaTri);
              }}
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
                if (containerRef.current) {
                  delete containerRef.current.dataset.inputModality;
                }
                const nextItem = danhSach[nextIdx];
                if (!nextItem) return;
                onChange(nextItem.giaTri);
                btnRefs.current[nextItem.giaTri]?.focus({ preventScroll: true });
              }}
              className={cn(
                'relative z-[var(--z-sticky)] inline-flex whitespace-nowrap items-center justify-center rounded-[var(--radius-pill)] transition-[color,background-color] duration-[var(--duration-fast)] ease-[var(--ease-out)] focus-visible:!outline-none focus-visible:!shadow-[var(--shadow-focus-inset)] [[data-input-modality="pointer"]_&]:focus-visible:!shadow-none cursor-pointer',
                chiIcon
                  ? 'mac-seg-icon-btn shrink-0 p-0'
                  : cn(
                      'gap-1.5',
                      size === 'sm'
                        ? "min-h-[var(--control-h-icon-sm)] md:h-[var(--control-h-action-sm)] md:min-h-[var(--control-h-action-sm)] py-1 px-2.5 sm:px-3 text-[length:var(--text-tab)] after:absolute after:-inset-y-1 after:inset-x-0 after:content-[''] md:after:content-none"
                        : "min-h-[var(--control-h-toolbar)] md:h-[var(--control-h-action-sm)] md:min-h-[var(--control-h-action-sm)] py-1.5 md:py-1 px-3 sm:px-3.5 text-[length:var(--text-tab)] after:absolute after:-inset-y-0.5 after:inset-x-0 after:content-[''] md:after:content-none",
                      fullWidth
                        ? 'flex-auto shrink-0'
                        : cuonNgang
                          ? 'shrink-0'
                          : 'min-w-0',
                    ),
                dangChon
                  ? 'transition-[color] text-[var(--bg-track-thumb-text)] [[data-sliding="true"]_&]:bg-transparent bg-[var(--bg-track-thumb)] shadow-[var(--shadow-track-thumb)] [[data-sliding="true"]_&]:shadow-none'
                  : 'text-[var(--text-primary)] opacity-70 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-track-hover)] [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-100 [[data-scrolling="true"]_&]:hover:!bg-transparent',
              )}
            >
              <span className="relative z-[1] inline-flex items-center justify-center gap-1.5">
                {typeof item.icon === 'function' ? item.icon(dangChon) : item.icon}
                {chiIcon ? (
                  <span className="sr-only">{item.nhan}</span>
                ) : (
                  <span
                    data-label={item.nhan}
                    className={cn(
                      'inline-flex flex-col items-center after:pointer-events-none after:invisible after:h-0 after:select-none after:overflow-hidden after:font-semibold after:content-[attr(data-label)]',
                      dangChon ? 'font-semibold' : 'font-medium',
                    )}
                  >
                    {item.nhan}
                  </span>
                )}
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
      onPointerDown={() => {
        if (containerRef.current) {
          containerRef.current.dataset.inputModality = 'pointer';
        }
      }}
      onKeyDown={(e) => {
        if (
          e.key === 'ArrowLeft' ||
          e.key === 'ArrowRight' ||
          e.key === 'Home' ||
          e.key === 'End' ||
          e.key === 'Tab' ||
          e.key === 'Enter' ||
          e.key === ' '
        ) {
          if (containerRef.current) {
            delete containerRef.current.dataset.inputModality;
          }
        }
      }}
      onBlur={(e) => {
        if (
          containerRef.current &&
          (!e.relatedTarget || !containerRef.current.contains(e.relatedTarget as Node))
        ) {
          delete containerRef.current.dataset.inputModality;
        }
      }}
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
            data-ripple-tone={dangChon ? 'solid' : 'track'}
            onMouseDown={(e) => {
              if (e.button === 0 && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey) {
                if (containerRef.current) {
                  containerRef.current.dataset.inputModality = 'pointer';
                }
                if (cuonNgang) {
                  e.preventDefault();
                  e.currentTarget.focus({ preventScroll: true });
                }
              }
            }}
            onClick={() => onChange(item.giaTri)}
            className={cn(
              'mac-btn-glass-press mac-seg-connected-btn relative inline-flex whitespace-nowrap items-center justify-center gap-1.5 focus-visible:!outline-none [[data-input-modality="pointer"]_&]:focus-visible:!shadow-none cursor-pointer',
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
                    'bg-[var(--primary-solid)] text-[var(--text-on-primary)] focus-visible:!shadow-[var(--shadow-focus-ring-inset)]',
                    laHudKinh && 'shadow-[var(--shadow-glass)]',
                  )
                : laHudKinh
                  ? 'mac-hud-surface text-[var(--text-primary)] focus-visible:!shadow-[var(--shadow-focus-inset)]'
                  : 'bg-[var(--bg-track)] text-[var(--text-primary)] focus-visible:!shadow-[var(--shadow-focus-inset)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-control-dialog-hover)]',
            )}
          >
            <span className="relative z-[1] inline-flex items-center justify-center gap-1.5">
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
            </span>
          </button>
        );
      })}
    </div>
  );
}

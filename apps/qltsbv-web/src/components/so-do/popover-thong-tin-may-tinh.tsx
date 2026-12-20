'use client';

import type { MayTinhListItem } from '@qltsbv/types';
import { useEffect, useLayoutEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Edit, Trash2 } from '@/components/icons/qltsbv-icons';
import { Button } from '@/components/ui/button';
import { NavIconButton } from '@/components/ui/nav-icon-button';
import { StatusBadge } from '@/components/ui/status-badge';
import { FloatingPopup } from '@/components/ui/surface';
import { boGhiChuNgoac, dinhDangSo } from '@/lib/format';
import { cn } from '@/lib/utils';

export interface NeoPopoverRect {
  left: number;
  top: number;
  right: number;
  bottom: number;
  width: number;
  height: number;
}

export function PopoverThongTinMayTinh({
  mayTinh,
  anchorRect,
  dangMo,
  coTheSua,
  coTheXoa,
  onMouseEnter,
  onMouseLeave,
  onSua,
  onXoa,
  onMoChiTiet,
}: {
  mayTinh: MayTinhListItem | null;
  anchorRect: NeoPopoverRect | null;
  dangMo: boolean;
  coTheSua: boolean;
  coTheXoa: boolean;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
  onSua: (mayTinh: MayTinhListItem) => void;
  onXoa: (mayTinh: MayTinhListItem) => void;
  onMoChiTiet?: () => void;
}) {
  const shellRef = useRef<HTMLDivElement | null>(null);
  const springRef = useRef({
    initialized: false,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    targetX: 0,
    targetY: 0,
    rafId: 0,
    lastTime: 0,
  });

  const vw = typeof window !== 'undefined' ? window.innerWidth : 1440;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 900;
  const cardWidth = Math.min(352, vw - 24);
  const estimatedHeight = 236;

  let targetLeft = 0;
  let targetTop = 0;
  let showAbove = false;
  let originX = Math.round(cardWidth / 2);
  if (anchorRect) {
    const center = anchorRect.left + anchorRect.width / 2;
    targetLeft = Math.max(12, Math.min(center - cardWidth / 2, vw - cardWidth - 12));
    originX = Math.round(Math.max(20, Math.min(cardWidth - 20, center - targetLeft)));
    const spaceBelow = vh - anchorRect.bottom - 12;
    const spaceAbove = anchorRect.top - 12;
    showAbove = spaceBelow < estimatedHeight && spaceAbove >= estimatedHeight;
    targetTop = showAbove
      ? Math.max(12, anchorRect.top - estimatedHeight - 10)
      : Math.min(anchorRect.bottom + 10, Math.max(12, vh - estimatedHeight - 12));
  }

  useLayoutEffect(() => {
    const s = springRef.current;
    if (!mayTinh || !anchorRect) {
      if (s.rafId) cancelAnimationFrame(s.rafId);
      s.rafId = 0;
      s.initialized = false;
      s.vx = 0;
      s.vy = 0;
      return;
    }

    s.targetX = targetLeft;
    s.targetY = targetTop;

    const reduceMotion =
      typeof window !== 'undefined' &&
      (document.documentElement.dataset.uiLevel === '0' ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches);

    if (!s.initialized || reduceMotion) {
      if (s.rafId) cancelAnimationFrame(s.rafId);
      s.rafId = 0;
      s.x = targetLeft;
      s.y = targetTop;
      s.vx = 0;
      s.vy = 0;
      s.initialized = true;
      if (shellRef.current) {
        shellRef.current.style.transform = `translate3d(${s.x}px, ${s.y}px, 0)`;
      }
      return;
    }

    // Giữ nguyên tọa độ lò xo hiện tại khi đổi sang máy tính kế bên (không để React nhảy vọt về tọa độ đích rồi giật ngược)
    if (shellRef.current) {
      shellRef.current.style.transform = `translate3d(${s.x.toFixed(2)}px, ${s.y.toFixed(2)}px, 0)`;
    }

    if (s.rafId) return;

    s.lastTime = performance.now();
    const stiffness = 220;
    const damping = 29.6;

    const tick = (now: number) => {
      const dt = Math.min((now - s.lastTime) / 1000, 0.032);
      s.lastTime = now;

      const ax = (s.targetX - s.x) * stiffness - s.vx * damping;
      const ay = (s.targetY - s.y) * stiffness - s.vy * damping;
      s.vx += ax * dt;
      s.vy += ay * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;

      if (shellRef.current) {
        shellRef.current.style.transform = `translate3d(${s.x.toFixed(2)}px, ${s.y.toFixed(2)}px, 0)`;
      }

      const settled =
        Math.abs(s.targetX - s.x) < 0.35 &&
        Math.abs(s.targetY - s.y) < 0.35 &&
        Math.abs(s.vx) < 2 &&
        Math.abs(s.vy) < 2;

      if (settled) {
        s.x = s.targetX;
        s.y = s.targetY;
        s.vx = 0;
        s.vy = 0;
        if (shellRef.current) {
          shellRef.current.style.transform = `translate3d(${s.x}px, ${s.y}px, 0)`;
        }
        s.rafId = 0;
        return;
      }

      s.rafId = requestAnimationFrame(tick);
    };

    s.rafId = requestAnimationFrame(tick);
  }, [mayTinh, anchorRect, targetLeft, targetTop]);

  useEffect(() => {
    const s = springRef.current;
    return () => {
      if (s.rafId) cancelAnimationFrame(s.rafId);
    };
  }, []);

  if (typeof document === 'undefined' || !mayTinh || !anchorRect) {
    return null;
  }

  const oCungHienThi =
    mayTinh.tomTatOCung ??
    (mayTinh.tongDungLuongLuuTruGb
      ? `${dinhDangSo(mayTinh.tongDungLuongLuuTruGb)} GB`
      : null);
  const ramVaOCung =
    [mayTinh.ramGb ? `${dinhDangSo(mayTinh.ramGb)} GB` : null, oCungHienThi]
      .filter(Boolean)
      .join(' · ') || '—';

  return createPortal(
    <div
      ref={shellRef}
      role="dialog"
      data-hover-popover="true"
      data-state={dangMo ? 'open' : 'closed'}
      aria-label={`Thông tin chi tiết ${boGhiChuNgoac(mayTinh.tenMay)}`}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      className="mac-hover-popup-shell"
      style={{
        width: cardWidth,
      }}
    >
      <FloatingPopup
        data-state={dangMo ? 'open' : 'closing'}
        data-side={showAbove ? 'top' : 'bottom'}
        style={{ transformOrigin: `${originX}px ${showAbove ? 'bottom' : 'top'}` }}
        className="mac-hover-popup-panel mac-scroll-clean max-h-[calc(100dvh-24px)] overflow-y-auto overscroll-contain p-4"
      >
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <span className="block font-mono text-xs font-semibold text-[var(--text-primary)] opacity-75">
              {mayTinh.maTaiSan}
            </span>
            <h3 className="mt-0.5 truncate text-[15px] font-semibold leading-snug text-[var(--text-primary)]">
              {boGhiChuNgoac(mayTinh.tenMay)}
            </h3>
          </div>
          <StatusBadge trangThai={mayTinh.trangThai} />
        </div>

        <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2.5 rounded-[var(--radius-4)] bg-[var(--bg-inset)] px-3.5 py-3">
          <div className="min-w-0">
            <span className="block text-xs text-[var(--text-primary)] opacity-70">Hệ điều hành</span>
            <span className="mt-0.5 block truncate text-[13px] font-medium text-[var(--text-primary)]">
              {mayTinh.heDieuHanh ?? '—'}
            </span>
          </div>
          <div className="min-w-0">
            <span className="block text-xs text-[var(--text-primary)] opacity-70">Địa chỉ IP</span>
            <span
              className={cn(
                'mt-0.5 block truncate text-[13px] font-semibold text-[var(--text-primary)]',
                mayTinh.ipChinh && 'font-mono',
              )}
            >
              {mayTinh.ipChinh ?? 'Tự động (DHCP)'}
            </span>
          </div>
          <div className="min-w-0">
            <span className="block text-xs text-[var(--text-primary)] opacity-70">CPU</span>
            <span className="mt-0.5 block truncate text-[13px] font-medium text-[var(--text-primary)]">
              {mayTinh.cpu ?? '—'}
            </span>
          </div>
          <div className="min-w-0">
            <span className="block text-xs text-[var(--text-primary)] opacity-70">RAM · Ổ cứng</span>
            <span className="mt-0.5 block truncate text-[13px] font-medium tabular-nums text-[var(--text-primary)]">
              {ramVaOCung}
            </span>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1">
            {coTheSua ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => onSua(mayTinh)}
                className="rounded-full"
              >
                <Edit className="h-3.5 w-3.5 shrink-0" aria-hidden="true" /> Chỉnh sửa
              </Button>
            ) : null}
            {coTheXoa ? (
              <Button
                type="button"
                variant="destructive-ghost"
                size="sm"
                onClick={() => onXoa(mayTinh)}
                className="rounded-full"
              >
                <Trash2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" /> Xóa
              </Button>
            ) : null}
          </div>

          <div className="ml-auto" onClick={() => onMoChiTiet?.()}>
            <NavIconButton
              huong="tien"
              href={`/may-tinh/${mayTinh.id}`}
              nhan="Mở hồ sơ máy tính"
              variant="subtle"
              size="sm"
              tooltipSide="left"
            />
          </div>
        </div>
      </FloatingPopup>
    </div>,
    document.body,
  );
}

'use client';

import {
  NHAN_TRANG_THAI_TAI_SAN,
  type MayTinhListItem,
  type TrangThaiTaiSan,
} from '@qltsbv/types';
import { useEffect, useLayoutEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import {
  CheckCircle2,
  CircleMinus,
  Clock,
  Edit,
  InfoCircle,
  Trash2,
  Wrench,
  XCircle,
} from '@/components/icons/qltsbv-icons';
import { NavIconButton } from '@/components/ui/nav-icon-button';
import { FloatingPopup } from '@/components/ui/surface';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { boGhiChuNgoac, dinhDangRamVaOCung } from '@/lib/format';
import { cn } from '@/lib/utils';

const TRANG_THAI_ICON_SPEC: Record<
  TrangThaiTaiSan,
  { Icon: typeof CheckCircle2; colorClass: string }
> = {
  DANG_SU_DUNG: { Icon: CheckCircle2, colorClass: 'text-[var(--success)]' },
  DU_PHONG: { Icon: InfoCircle, colorClass: 'text-[var(--info)]' },
  DANG_SUA_CHUA: { Icon: Wrench, colorClass: 'text-[var(--warning)]' },
  DANG_BAO_TRI: { Icon: Wrench, colorClass: 'text-[var(--primary)]' },
  HU_HONG: { Icon: XCircle, colorClass: 'text-[var(--error)]' },
  CHO_THANH_LY: { Icon: Clock, colorClass: 'text-[var(--text-primary)] opacity-70' },
  DA_THANH_LY: { Icon: CircleMinus, colorClass: 'text-[var(--text-primary)] opacity-60' },
  DA_THU_HOI: { Icon: CircleMinus, colorClass: 'text-[var(--text-primary)] opacity-60' },
};

function BieuTuongTrangThaiMayPopover({ trangThai }: { trangThai: TrangThaiTaiSan }) {
  const spec = TRANG_THAI_ICON_SPEC[trangThai] ?? TRANG_THAI_ICON_SPEC.DU_PHONG;
  const nhan = NHAN_TRANG_THAI_TAI_SAN[trangThai] ?? trangThai;
  const Icon = spec.Icon;

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span
          role="img"
          tabIndex={0}
          aria-label={`Trạng thái: ${nhan}`}
          data-popover-status-icon={trangThai}
          className={cn(
            'inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]',
            spec.colorClass,
          )}
        >
          <Icon className="h-[14px] w-[14px]" aria-hidden="true" />
        </span>
      </TooltipTrigger>
      <TooltipContent side="top" align="start">
        {nhan}
      </TooltipContent>
    </Tooltip>
  );
}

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
  const estimatedHeight = 268;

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

  const ramVaOCung = dinhDangRamVaOCung(
    mayTinh.ramGb,
    mayTinh.tomTatOCung,
    mayTinh.tongDungLuongLuuTruGb,
  );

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
        className="mac-hover-popup-panel mac-scroll-clean max-h-[calc(100dvh-24px)] overflow-y-auto overscroll-contain p-1"
      >
        <div className="flex items-center justify-between gap-2 pl-3.5 pr-1.5 pt-2 pb-2">
          <div className="min-w-0 flex-1">
            <h3
              title={boGhiChuNgoac(mayTinh.tenMay)}
              className="truncate text-[15px] font-semibold leading-snug tracking-[-0.014em] text-[var(--text-primary)]"
            >
              {boGhiChuNgoac(mayTinh.tenMay)}
            </h3>
            <div className="mt-0.5 flex min-w-0 items-center gap-1.5">
              <BieuTuongTrangThaiMayPopover trangThai={mayTinh.trangThai} />
              <span className="truncate font-mono text-[length:var(--text-caption)] font-medium text-[var(--text-primary)] opacity-65">
                {mayTinh.maTaiSan}
              </span>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-0.5">
            {coTheSua ? (
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    type="button"
                    aria-label="Chỉnh sửa"
                    onClick={() => onSua(mayTinh)}
                    className="relative inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[var(--text-primary)] opacity-75 transition-[background-color,opacity,transform] duration-[var(--duration-fast)] ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)] [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-100 [@media(hover:hover)_and_(pointer:fine)]:hover:scale-[1.04] active:bg-[var(--bg-subtle-hover)] active:scale-[0.94] motion-reduce:transform-none cursor-pointer focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] after:absolute after:-inset-1.5 after:content-[''] md:after:hidden"
                  >
                    <Edit className="h-[15px] w-[15px]" aria-hidden="true" />
                  </button>
                </TooltipTrigger>
                <TooltipContent side="top">Chỉnh sửa</TooltipContent>
              </Tooltip>
            ) : null}
            {coTheXoa ? (
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    type="button"
                    aria-label="Xóa"
                    onClick={() => onXoa(mayTinh)}
                    className="relative inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[var(--error)] transition-[background-color,transform] duration-[var(--duration-fast)] ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--error-soft)] [@media(hover:hover)_and_(pointer:fine)]:hover:scale-[1.04] active:bg-[var(--error-soft-hover)] active:scale-[0.94] motion-reduce:transform-none cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--error)] after:absolute after:-inset-1.5 after:content-[''] md:after:hidden"
                  >
                    <Trash2 className="h-[15px] w-[15px]" aria-hidden="true" />
                  </button>
                </TooltipTrigger>
                <TooltipContent side="top">Xóa</TooltipContent>
              </Tooltip>
            ) : null}
            <div onClick={() => onMoChiTiet?.()}>
              <NavIconButton
                huong="tien"
                href={`/may-tinh/${mayTinh.id}`}
                nhan="Mở hồ sơ máy tính"
                variant="ghost"
                size="sm"
                tooltipSide="top"
                className="h-8 w-8 md:h-8 md:w-8"
              />
            </div>
          </div>
        </div>

        <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5 rounded-t-[var(--radius-field)] rounded-b-[calc(var(--radius-popover)-4px)] bg-[var(--bg-inset)] px-3.5 py-3">
          <div className="min-w-0">
            <dt className="text-[length:var(--text-caption)] leading-tight text-[var(--text-primary)] opacity-65">
              Hệ điều hành
            </dt>
            <dd
              title={mayTinh.heDieuHanh ?? undefined}
              className="mt-1 truncate text-[length:var(--text-label)] font-medium leading-snug text-[var(--text-primary)]"
            >
              {mayTinh.heDieuHanh ?? '—'}
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="text-[length:var(--text-caption)] leading-tight text-[var(--text-primary)] opacity-65">
              Địa chỉ IP
            </dt>
            <dd
              title={mayTinh.ipChinh ?? 'Tự động (DHCP)'}
              className={cn(
                'mt-1 truncate text-[length:var(--text-label)] font-medium leading-snug text-[var(--text-primary)]',
                mayTinh.ipChinh && 'font-mono',
              )}
            >
              {mayTinh.ipChinh ?? 'Tự động (DHCP)'}
            </dd>
          </div>
          <div className="col-span-2 min-w-0">
            <dt className="text-[length:var(--text-caption)] leading-tight text-[var(--text-primary)] opacity-65">CPU</dt>
            <dd
              title={mayTinh.cpu ?? undefined}
              className="mt-1 truncate text-[length:var(--text-label)] font-medium leading-snug text-[var(--text-primary)]"
            >
              {mayTinh.cpu ?? '—'}
            </dd>
          </div>
          <div className="col-span-2 min-w-0">
            <dt className="text-[length:var(--text-caption)] leading-tight text-[var(--text-primary)] opacity-65">
              RAM và ổ cứng
            </dt>
            <dd
              title={ramVaOCung}
              className="mt-1 truncate text-[length:var(--text-label)] font-medium leading-snug tabular-nums text-[var(--text-primary)]"
            >
              {ramVaOCung}
            </dd>
          </div>
        </dl>
      </FloatingPopup>
    </div>,
    document.body,
  );
}

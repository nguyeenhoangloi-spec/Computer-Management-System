'use client';

import * as React from 'react';
import { Loader2, Search, X } from '@/components/icons/qltsbv-icons';
import { xuLyEscOTimKiem } from '@/lib/keyboard-shortcuts';
import { cn } from '@/lib/utils';

const EASE_PANEL_FALLBACK = 'cubic-bezier(0.22, 1, 0.36, 1)';
const EASE_PANEL_OUT_FALLBACK = 'cubic-bezier(0.32, 0, 0.24, 1)';
const EASE_OUT_FALLBACK = 'cubic-bezier(0.23, 1, 0.32, 1)';
const EXPAND_DURATION_MS = 280;
const COLLAPSE_DURATION_MS = 260;

const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' ? React.useLayoutEffect : React.useEffect;

function nenGiamChuyenDong(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  return (
    document.documentElement.dataset.uiLevel === '0' ||
    (typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  );
}

function docEasingCss(tenBien: string, macDinh: string): string {
  if (typeof window === 'undefined') return macDinh;
  const raw = getComputedStyle(document.documentElement).getPropertyValue(tenBien).trim();
  return raw || macDinh;
}

function docTranslateX(el: HTMLElement | null): number {
  if (!el || typeof window === 'undefined') return 0;
  const raw = getComputedStyle(el).transform;
  if (!raw || raw === 'none') return 0;
  try {
    return new DOMMatrix(raw).m41;
  } catch {
    return 0;
  }
}

function docChieuRongSearchMacDinh(): number {
  if (typeof window === 'undefined' || typeof document === 'undefined') return 350;
  const raw = getComputedStyle(document.documentElement)
    .getPropertyValue('--control-w-search')
    .trim();
  const parsed = Number.parseFloat(raw);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 350;
}

function tinhChieuRongMoRong(groupWidth: number): number {
  const desktopMax = docChieuRongSearchMacDinh();
  if (typeof window === 'undefined') return desktopMax;
  const vw = window.innerWidth;
  if (vw >= 1280) return Math.min(desktopMax, Math.max(220, groupWidth));
  if (vw >= 1024) return Math.min(320, Math.max(220, groupWidth));
  if (vw >= 640) return Math.min(280, Math.max(200, groupWidth));
  return Math.max(180, groupWidth);
}

function huyAnim(ref: React.MutableRefObject<Animation | null>) {
  if (ref.current) {
    try {
      ref.current.cancel();
    } catch {
      // Bỏ qua nếu animation đã kết thúc
    }
    ref.current = null;
  }
}

function taoClipRong(clipRightPx: number): string {
  const px = Math.max(0, Math.round(clipRightPx * 100) / 100);
  return `inset(0 ${px}px 0 0 round 9999px)`;
}

export interface ThanhTimKiemThuGon3DProps {
  value: string;
  onValueChange: (nextVal: string) => void;
  onClear: () => void;
  /** True khi ở Toàn bệnh viện hoặc người dùng bấm bung / đang gõ tìm kiếm */
  expanded: boolean;
  /** True khi đang mở vào sâu trong tầng / khoa phòng (cho phép thu gọn thành icon 🔍) */
  canCollapse: boolean;
  onExpandRequest: () => void;
  onCollapseRequest: () => void;
  phimTatTimKiem?: boolean;
  placeholder?: string;
  ariaLabel?: string;
  clearAriaLabel?: string;
  /** Hiển thị vòng xoay tải gọn ngay bên trong thanh tìm kiếm thay vì giật skeleton ngoài bảng */
  dangTai?: boolean;
  /** Kết nối ARIA với bảng kết quả tìm kiếm (combobox) */
  listboxId?: string;
  listboxOpen?: boolean;
  activeOptionId?: string;
  onFocus?: React.FocusEventHandler<HTMLInputElement>;
  onBlur?: React.FocusEventHandler<HTMLInputElement>;
  onInputClick?: React.MouseEventHandler<HTMLInputElement>;
  onKeyDown?: React.KeyboardEventHandler<HTMLInputElement>;
  /** Dải breadcrumb (› Tầng X › Khoa) đặt kế bên — tự động trượt đẩy mượt 1:1 theo mép ô tìm kiếm */
  breadcrumb?: React.ReactNode;
  /** Nội dung gắn neo theo ô tìm kiếm (FloatingPopup gợi ý định vị 3D) */
  children?: React.ReactNode;
}

/**
 * Thanh tìm kiếm thu gọn & bung đẩy mượt 1 nhịp (100% GPU `transform` + `clip-path` + `opacity`):
 * - Toàn bộ thuộc tính hoạt ảnh được quản lý tuyệt đối bởi WAAPI (không dùng inline `style` phụ thuộc React state
 *   trên node animate để các re-render từ ngoài tuyệt đối không làm khựng/nhảy giữa chừng).
 * - Vùng chữ nhập liệu khóa `clip-path` 1:1 theo mép phải cửa trượt để chữ trượt mở/khép gọn bên trong viên thuốc,
 *   không bao giờ bị cắt cụt ở khung 0 hay tràn đè lên breadcrumb.
 * - Focus đồng bộ ngay trên cùng 1 tick click/phím `/` để không tách thành 2 nhịp.
 */
export function ThanhTimKiemThuGon3D({
  value,
  onValueChange,
  onClear,
  expanded,
  canCollapse,
  onExpandRequest,
  onCollapseRequest,
  phimTatTimKiem = true,
  placeholder = 'Tìm tầng, khoa phòng, máy tính, IP...',
  ariaLabel = 'Tìm tầng, khoa phòng hoặc máy tính để định vị trên mô hình 3D',
  clearAriaLabel = 'Xóa từ khóa định vị',
  dangTai = false,
  listboxId,
  listboxOpen = false,
  activeOptionId,
  onFocus,
  onBlur,
  onInputClick,
  onKeyDown,
  breadcrumb,
  children,
}: ThanhTimKiemThuGon3DProps) {
  const autoId = React.useId();
  const groupRef = React.useRef<HTMLDivElement | null>(null);
  const slotRef = React.useRef<HTMLDivElement | null>(null);
  const visualRef = React.useRef<HTMLDivElement | null>(null);
  const doorRef = React.useRef<HTMLDivElement | null>(null);
  const inputWrapRef = React.useRef<HTMLDivElement | null>(null);
  const popupAnchorRef = React.useRef<HTMLDivElement | null>(null);
  const inputRef = React.useRef<HTMLInputElement | null>(null);
  const triggerRef = React.useRef<HTMLButtonElement | null>(null);
  const breadcrumbRef = React.useRef<HTMLDivElement | null>(null);

  const visualAnimRef = React.useRef<Animation | null>(null);
  const doorAnimRef = React.useRef<Animation | null>(null);
  const inputAnimRef = React.useRef<Animation | null>(null);
  const crumbAnimRef = React.useRef<Animation | null>(null);

  const [dangFocus, setDangFocus] = React.useState(false);
  const dangHoatDong = dangFocus || Boolean(value);
  const coBreadcrumb = Boolean(breadcrumb);

  const prevRef = React.useRef<{
    initialized: boolean;
    expanded: boolean;
    coBreadcrumb: boolean;
    fullW: number;
    slotH: number;
  }>({
    initialized: false,
    expanded,
    coBreadcrumb,
    fullW: 350,
    slotH: 40,
  });

  // Đồng bộ kích thước cửa trượt & vùng chữ khi resize cửa sổ / đóng mở sidebar (chỉ chạy khi đứng yên)
  React.useEffect(() => {
    const groupEl = groupRef.current;
    if (!groupEl || typeof ResizeObserver === 'undefined') return;

    const dongBoKichThuoc = () => {
      const slotEl = slotRef.current;
      const visualEl = visualRef.current;
      const doorEl = doorRef.current;
      const inputWrapEl = inputWrapRef.current;
      const popupAnchorEl = popupAnchorRef.current;
      if (!slotEl || !visualEl || !doorEl) return;
      if (doorAnimRef.current && doorAnimRef.current.playState === 'running') return;

      const groupW = Math.round(groupEl.getBoundingClientRect().width);
      const slotH = Math.round(slotEl.getBoundingClientRect().height) || 40;
      const fullW = expanded
        ? Math.round(slotEl.getBoundingClientRect().width) || tinhChieuRongMoRong(groupW)
        : tinhChieuRongMoRong(groupW);
      const targetDoorX = expanded ? 0 : -(fullW - slotH);

      visualEl.style.width = `${fullW}px`;
      doorEl.style.transform = `translate3d(${targetDoorX}px, 0, 0)`;
      if (inputWrapEl) {
        inputWrapEl.style.width = `${fullW}px`;
        inputWrapEl.style.clipPath = taoClipRong(-targetDoorX);
      }
      if (popupAnchorEl) {
        popupAnchorEl.style.width = `${fullW}px`;
      }
      prevRef.current.fullW = fullW;
      prevRef.current.slotH = slotH;
    };

    const ro = new ResizeObserver(dongBoKichThuoc);
    ro.observe(groupEl);
    return () => ro.disconnect();
  }, [expanded]);

  // Dọn toàn bộ WAAPI khi unmount
  React.useEffect(() => {
    return () => {
      huyAnim(visualAnimRef);
      huyAnim(doorAnimRef);
      huyAnim(inputAnimRef);
      huyAnim(crumbAnimRef);
    };
  }, []);

  // Điều phối đồng bộ 1 tick WAAPI cho cửa trượt 2 mảnh, rèm chữ clip-path, độ mờ vỏ và đẩy breadcrumb 1:1
  useIsomorphicLayoutEffect(() => {
    const groupEl = groupRef.current;
    const slotEl = slotRef.current;
    const visualEl = visualRef.current;
    const doorEl = doorRef.current;
    const inputWrapEl = inputWrapRef.current;
    const popupAnchorEl = popupAnchorRef.current;
    const crumbEl = breadcrumbRef.current;
    if (!groupEl || !slotEl || !visualEl || !doorEl) return;

    const prev = prevRef.current;
    const groupW = Math.round(groupEl.getBoundingClientRect().width);
    const slotRect = slotEl.getBoundingClientRect();
    const slotH = Math.round(slotRect.height) || 40;
    const nextFullW = expanded
      ? Math.round(slotRect.width) || tinhChieuRongMoRong(groupW)
      : prev.initialized
        ? Math.max(slotH, tinhChieuRongMoRong(groupW))
        : tinhChieuRongMoRong(groupW);
    const targetDoorX = expanded ? 0 : -(nextFullW - slotH);

    // Lần mount đầu tiên: chốt ngay vị trí tĩnh và đánh dấu `data-ready="true"` để WAAPI toàn quyền quản lý
    if (!prev.initialized) {
      slotEl.dataset.ready = 'true';
      visualEl.style.width = `${nextFullW}px`;
      visualEl.style.opacity = expanded ? '1' : '0';
      doorEl.style.transform = `translate3d(${targetDoorX}px, 0, 0)`;
      if (inputWrapEl) {
        inputWrapEl.style.width = `${nextFullW}px`;
        inputWrapEl.style.clipPath = taoClipRong(-targetDoorX);
        inputWrapEl.style.opacity = expanded ? '1' : '0';
      }
      if (popupAnchorEl) {
        popupAnchorEl.style.width = `${nextFullW}px`;
      }
      prevRef.current = {
        initialized: true,
        expanded,
        coBreadcrumb,
        fullW: nextFullW,
        slotH,
      };
      return;
    }

    const doiMoRong = prev.expanded !== expanded;
    const doiBreadcrumb = prev.coBreadcrumb !== coBreadcrumb;
    if (!doiMoRong && !doiBreadcrumb) {
      return;
    }

    const giamChuyenDong = nenGiamChuyenDong();
    const easePanel = docEasingCss('--ease-panel', EASE_PANEL_FALLBACK);
    const easePanelOut = docEasingCss('--ease-panel-out', EASE_PANEL_OUT_FALLBACK);
    const easeOut = docEasingCss('--ease-out', EASE_OUT_FALLBACK);
    const isDesktopPush = typeof window !== 'undefined' && window.innerWidth >= 640;

    // Đọc toàn bộ tọa độ và độ mờ live TRƯỚC khi hủy animation cũ → ngắt nhịp giữa chừng mượt tuyệt đối 0px giật
    const liveDoorRunning = doorAnimRef.current?.playState === 'running';
    const liveDoorX = liveDoorRunning
      ? docTranslateX(doorEl)
      : prev.expanded
        ? 0
        : -(nextFullW - slotH);
    const parsedVisualOp = Number.parseFloat(getComputedStyle(visualEl).opacity);
    const liveVisualOp = Number.isFinite(parsedVisualOp)
      ? parsedVisualOp
      : prev.expanded
        ? 1
        : 0;
    const parsedInputOp = inputWrapEl ? Number.parseFloat(getComputedStyle(inputWrapEl).opacity) : 0;
    const liveInputOp = Number.isFinite(parsedInputOp)
      ? parsedInputOp
      : prev.expanded
        ? 1
        : 0;

    huyAnim(visualAnimRef);
    huyAnim(doorAnimRef);
    huyAnim(inputAnimRef);
    huyAnim(crumbAnimRef);

    visualEl.style.width = `${nextFullW}px`;
    if (inputWrapEl) {
      inputWrapEl.style.width = `${nextFullW}px`;
    }
    if (popupAnchorEl) {
      popupAnchorEl.style.width = `${nextFullW}px`;
    }

    if (giamChuyenDong) {
      doorEl.style.transform = `translate3d(${targetDoorX}px, 0, 0)`;
      visualEl.style.opacity = expanded ? '1' : '0';
      if (doiMoRong) {
        visualAnimRef.current = visualEl.animate(
          [{ opacity: liveVisualOp }, { opacity: expanded ? 1 : 0 }],
          { duration: 140, easing: easeOut },
        );
      }
      if (inputWrapEl) {
        inputWrapEl.style.clipPath = taoClipRong(-targetDoorX);
        inputWrapEl.style.opacity = expanded ? '1' : '0';
        if (doiMoRong && expanded) {
          inputAnimRef.current = inputWrapEl.animate([{ opacity: 0 }, { opacity: 1 }], {
            duration: 140,
            easing: easeOut,
          });
        }
      }
      if (crumbEl && doiBreadcrumb && coBreadcrumb) {
        crumbEl.style.transform = 'translate3d(0, 0, 0)';
        crumbAnimRef.current = crumbEl.animate([{ opacity: 0 }, { opacity: 1 }], {
          duration: 140,
          easing: easeOut,
        });
      }
      prevRef.current = {
        initialized: true,
        expanded,
        coBreadcrumb,
        fullW: nextFullW,
        slotH,
      };
      return;
    }

    const duration = expanded ? EXPAND_DURATION_MS : COLLAPSE_DURATION_MS;

    // 1. Cửa trượt 2 mảnh + vỏ nền trắng viền 1px + rèm chữ clip-path + đẩy breadcrumb CÙNG KHỞI CHẠY TRÊN 1 TICK
    if (doiMoRong) {
      const startDoorX = Math.max(-(nextFullW - slotH), Math.min(0, liveDoorX));
      doorEl.style.transform = `translate3d(${targetDoorX}px, 0, 0)`;
      visualEl.style.opacity = expanded ? '1' : '0';

      // Độ mờ vỏ nền/viền: 1 nhịp liên tục từ t=0 (không delay tạo 2 nhịp rời rạc)
      const targetVisualOp = expanded ? 1 : 0;
      if (Math.abs(targetVisualOp - liveVisualOp) > 0.01) {
        const vAnim = visualEl.animate(
          [{ opacity: liveVisualOp }, { opacity: targetVisualOp }],
          {
            duration: expanded ? 180 : duration,
            easing: expanded ? easePanel : easePanelOut,
            fill: 'none',
          },
        );
        visualAnimRef.current = vAnim;
        void vAnim.finished
          .then(() => {
            if (visualAnimRef.current === vAnim) visualAnimRef.current = null;
          })
          .catch(() => {
            // Đã bị ngắt nhịp bởi tương tác mới
          });
      }

      // Cửa trượt 2 mảnh mở rộng / thu gọn mượt
      if (Math.abs(targetDoorX - startDoorX) > 0.5) {
        const anim = doorEl.animate(
          [
            { transform: `translate3d(${startDoorX}px, 0, 0)` },
            { transform: `translate3d(${targetDoorX}px, 0, 0)` },
          ],
          {
            duration,
            easing: easePanel,
            fill: 'none',
          },
        );
        doorAnimRef.current = anim;
        void anim.finished
          .then(() => {
            if (doorAnimRef.current === anim) doorAnimRef.current = null;
          })
          .catch(() => {
            // Đã bị ngắt nhịp bởi tương tác mới
          });
      }

      // 2. Rèm chữ nhập liệu: khóa clip-path 1:1 theo mép phải cửa trượt (0 tràn mép khi bung, 0 chặt cụt khi thu)
      if (inputWrapEl) {
        const startClip = taoClipRong(-startDoorX);
        const endClip = taoClipRong(-targetDoorX);
        const targetInputOp = expanded ? 1 : 0;

        inputWrapEl.style.clipPath = endClip;
        inputWrapEl.style.opacity = String(targetInputOp);

        const iAnim = inputWrapEl.animate(
          [
            { clipPath: startClip, opacity: liveInputOp },
            { clipPath: endClip, opacity: targetInputOp },
          ],
          {
            duration,
            easing: easePanel,
            fill: 'none',
          },
        );
        inputAnimRef.current = iAnim;
        void iAnim.finished
          .then(() => {
            if (inputAnimRef.current === iAnim) inputAnimRef.current = null;
          })
          .catch(() => {
            // Đã bị ngắt nhịp bởi tương tác mới
          });
      }

      // 3. Đẩy / kéo mượt dải breadcrumb đồng tốc 1:1 cùng đường cong và thời lượng với cửa trượt
      if (crumbEl && coBreadcrumb) {
        if (!prev.coBreadcrumb) {
          // Vừa đi sâu từ Toàn bệnh viện vào Tầng/Khoa: breadcrumb lướt êm vào ngay sau mép cửa đang khép
          crumbEl.style.transform = 'translate3d(0, 0, 0)';
          crumbEl.style.opacity = '1';
          crumbAnimRef.current = crumbEl.animate(
            [
              { opacity: 0, transform: 'translate3d(32px, 0, 0)' },
              { opacity: 1, transform: 'translate3d(0, 0, 0)' },
            ],
            {
              duration,
              easing: easePanel,
              fill: 'none',
            },
          );
        } else if (isDesktopPush) {
          // Đang ở trong tầng/khoa và bấm bung hoặc thu gọn ô tìm kiếm: FLIP khóa 1:1 tuyệt đối
          const deltaPush = targetDoorX - startDoorX;
          crumbEl.style.transform = 'translate3d(0, 0, 0)';
          crumbEl.style.opacity = '1';
          if (Math.abs(deltaPush) > 0.5) {
            crumbAnimRef.current = crumbEl.animate(
              [
                { transform: `translate3d(${-deltaPush}px, 0, 0)` },
                { transform: 'translate3d(0, 0, 0)' },
              ],
              {
                duration,
                easing: easePanel,
                fill: 'none',
              },
            );
          }
        } else if (!expanded) {
          // Trên di động (< sm): thu gọn tìm kiếm -> breadcrumb trượt hiện mượt trở lại
          crumbEl.style.transform = 'translate3d(0, 0, 0)';
          crumbEl.style.opacity = '1';
          crumbAnimRef.current = crumbEl.animate(
            [
              { opacity: 0, transform: 'translate3d(20px, 0, 0)' },
              { opacity: 1, transform: 'translate3d(0, 0, 0)' },
            ],
            {
              duration,
              easing: easePanel,
              fill: 'none',
            },
          );
        }
      }
    } else if (doiBreadcrumb && coBreadcrumb && crumbEl) {
      // Trường hợp breadcrumb mới xuất hiện khi thanh tìm kiếm đã đang giữ mở
      crumbEl.style.transform = 'translate3d(0, 0, 0)';
      crumbEl.style.opacity = '1';
      crumbAnimRef.current = crumbEl.animate(
        [
          { opacity: 0, transform: 'translate3d(20px, 0, 0)' },
          { opacity: 1, transform: 'translate3d(0, 0, 0)' },
        ],
        {
          duration: COLLAPSE_DURATION_MS,
          easing: easePanel,
          fill: 'none',
        },
      );
    }

    prevRef.current = {
      initialized: true,
      expanded,
      coBreadcrumb,
      fullW: nextFullW,
      slotH,
    };
  }, [expanded, coBreadcrumb]);

  // Mở rộng và focus đồng bộ ngay trong CÙNG 1 sự kiện click (0 frame trễ, không tách 2 nhịp)
  const moVaFocusOTimKiem = () => {
    setDangFocus(true);
    onExpandRequest();
    inputRef.current?.focus({ preventScroll: true });
  };

  const xuLyXoa = () => {
    onClear();
    inputRef.current?.focus({ preventScroll: true });
  };

  const xuLyKeyDown: React.KeyboardEventHandler<HTMLInputElement> = (e) => {
    onKeyDown?.(e);
    if (e.defaultPrevented) return;
    if (e.key === 'Escape' && value.trim().length === 0 && canCollapse) {
      e.preventDefault();
      e.stopPropagation();
      setDangFocus(false);
      e.currentTarget.blur();
      onCollapseRequest();
      requestAnimationFrame(() => {
        triggerRef.current?.focus({ preventScroll: true });
      });
      return;
    }
    xuLyEscOTimKiem(e, value, onClear);
  };

  return (
    <div ref={groupRef} className="relative flex min-w-0 flex-1 items-center gap-2">
      {/* Khung giữ chỗ layout cho ô tìm kiếm (40px khi thu gọn icon, 280-350px khi mở rộng) */}
      <div
        ref={slotRef}
        data-bv3d-search-slot="true"
        data-expanded={expanded ? 'true' : 'false'}
        data-focused={dangFocus ? 'true' : 'false'}
        className={cn(
          'bv3d-search-shell relative shrink-0',
          expanded
            ? 'w-full sm:w-[280px] lg:w-[320px] xl:w-[var(--control-w-search)]'
            : 'w-[var(--control-h-touch)] md:w-[var(--control-h-toolbar)]',
        )}
      >
        {/* Lớp bề mặt 2 mảnh thuần GPU (KHÔNG dùng React inline style width/opacity để mọi re-render bên ngoài không cắt ngang animation) */}
        <div
          ref={visualRef}
          aria-hidden="true"
          className="bv3d-search-visual pointer-events-none absolute inset-y-0 left-0 z-0"
        >
          {/* Mảnh trái: bán nguyệt trái cố định, chừa bleed 16px bên trên/dưới/trái và cắt chính xác tại tâm bán nguyệt */}
          <div
            className="absolute overflow-hidden"
            style={{
              top: 'calc(var(--bv3d-glow-bleed) * -1)',
              bottom: 'calc(var(--bv3d-glow-bleed) * -1)',
              left: 'calc(var(--bv3d-glow-bleed) * -1)',
              width: 'calc(var(--bv3d-pill-r) + var(--bv3d-glow-bleed))',
            }}
          >
            <div
              className="bv3d-search-pill-face absolute w-[64px] rounded-[var(--radius-pill)]"
              style={{
                top: 'var(--bv3d-glow-bleed)',
                bottom: 'var(--bv3d-glow-bleed)',
                left: 'var(--bv3d-glow-bleed)',
              }}
            />
          </div>

          {/* Mảnh phải: cửa trượt di chuyển theo `translate3d`, chừa bleed 16px bên trên/dưới/phải */}
          <div
            className="absolute overflow-hidden"
            style={{
              top: 'calc(var(--bv3d-glow-bleed) * -1)',
              bottom: 'calc(var(--bv3d-glow-bleed) * -1)',
              left: 'var(--bv3d-pill-r)',
              right: 'calc(var(--bv3d-glow-bleed) * -1)',
            }}
          >
            <div
              ref={doorRef}
              className="bv3d-search-door bv3d-search-pill-face absolute rounded-[var(--radius-pill)]"
              style={{
                top: 'var(--bv3d-glow-bleed)',
                bottom: 'var(--bv3d-glow-bleed)',
                left: 'calc(var(--bv3d-pill-r) * -1)',
                width: 'calc(100% - var(--bv3d-glow-bleed) + var(--bv3d-pill-r))',
              }}
            />
          </div>
        </div>

        {/* Biểu tượng kính lúp duy nhất cố định 0.00px tại tâm nút tròn và khi bung rộng */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-[13.5px] md:left-3 top-1/2 z-20 inline-flex -translate-y-1/2 items-center justify-center"
        >
          <Search
            filled={dangHoatDong}
            className="h-[17px] w-[17px] md:h-4 md:w-4 text-[var(--text-primary)] transition-colors duration-[var(--duration-fast)]"
            aria-hidden="true"
          />
        </span>

        {/* Nút bấm tương tác toàn diện tích vòng tròn khi đang thu gọn (không viền, không hover nền, giữ focus-visible bàn phím) */}
        <button
          ref={triggerRef}
          type="button"
          tabIndex={expanded ? -1 : 0}
          aria-hidden={expanded || undefined}
          aria-expanded={expanded}
          aria-label="Mở thanh tìm kiếm tầng, khoa phòng, máy tính"
          title="Tìm kiếm (phím /)"
          onClick={moVaFocusOTimKiem}
          className={cn(
            'bv3d-search-trigger absolute inset-y-0 left-0 z-10 inline-flex w-[var(--control-h-touch)] md:w-[var(--control-h-toolbar)] items-center justify-center rounded-[var(--radius-pill)] bg-transparent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]',
            expanded ? 'pointer-events-none' : 'cursor-pointer',
          )}
        />

        {/* Vùng nhập liệu & nút xóa nhanh — đặt absolute phủ đúng chiều rộng fullW và khóa `clip-path` 1:1 theo cửa trượt */}
        <div
          ref={inputWrapRef}
          className={cn(
            'bv3d-search-input-wrap absolute inset-y-0 left-0 z-10 overflow-hidden rounded-[var(--radius-pill)]',
            !expanded && 'pointer-events-none',
          )}
        >
          <input
            id={autoId}
            ref={inputRef}
            type="text"
            role={listboxId ? 'combobox' : undefined}
            aria-expanded={listboxId ? listboxOpen : undefined}
            aria-controls={listboxId}
            aria-autocomplete={listboxId ? 'list' : undefined}
            aria-activedescendant={listboxId && listboxOpen ? activeOptionId : undefined}
            inputMode="search"
            enterKeyHint="search"
            autoComplete="off"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            tabIndex={expanded ? 0 : -1}
            aria-hidden={!expanded || undefined}
            data-phim-tat-tim-kiem={phimTatTimKiem ? 'true' : undefined}
            aria-label={ariaLabel}
            placeholder={placeholder}
            value={value}
            onChange={(e) => onValueChange(e.target.value)}
            onClick={(e) => onInputClick?.(e)}
            onKeyDown={xuLyKeyDown}
            onFocus={(e) => {
              setDangFocus(true);
              if (!expanded) {
                onExpandRequest();
              }
              onFocus?.(e);
            }}
            onBlur={(e) => {
              setDangFocus(false);
              onBlur?.(e);
              if (canCollapse && e.currentTarget.value.trim().length === 0) {
                onCollapseRequest();
              }
            }}
            className={cn(
              'h-full w-full bg-transparent py-2 pl-[38px] md:pl-9 text-[length:var(--text-body)] leading-[22px] md:text-[length:var(--text-caption)] md:leading-5 text-ellipsis text-[var(--text-primary)] placeholder:text-ellipsis placeholder:text-[var(--text-primary)] placeholder:opacity-65 focus:outline-none',
              value ? (dangTai ? 'pr-16 md:pr-14' : 'pr-10') : 'pr-4',
            )}
          />

          <span
            aria-hidden="true"
            className={cn(
              'pointer-events-none absolute right-9 md:right-8 top-1/2 inline-flex -translate-y-1/2 items-center justify-center text-[var(--primary)] transition-opacity duration-[var(--duration-fast)]',
              expanded && dangTai ? 'delay-100 opacity-80' : 'delay-0 opacity-0',
            )}
          >
            <Loader2 className="h-3.5 w-3.5 animate-spin motion-reduce:animate-none" />
          </span>

          <button
            type="button"
            aria-label={clearAriaLabel}
            aria-hidden={!expanded || !value || undefined}
            tabIndex={expanded && value ? 0 : -1}
            onMouseDown={(e) => e.preventDefault()}
            onClick={xuLyXoa}
            className={cn(
              "absolute right-2 md:right-1.5 top-1/2 inline-flex h-7 w-7 md:h-6 md:w-6 -translate-y-1/2 items-center justify-center rounded-full bg-transparent text-[var(--text-primary)] transition-[background-color,transform,opacity] duration-[var(--duration-fast)] ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--icon-ghost-hover)] after:absolute after:-inset-2 after:content-[''] [@media(hover:hover)_and_(pointer:fine)]:after:hidden focus-visible:outline-2 focus-visible:outline-[var(--primary)] motion-reduce:transition-opacity",
              expanded && value
                ? 'opacity-100 scale-100 cursor-pointer'
                : 'pointer-events-none opacity-0 scale-90',
            )}
          >
            <X className="h-4 w-4 md:h-3.5 md:w-3.5" aria-hidden="true" />
          </button>
        </div>

        {/* Neo độ rộng toàn phần cố định theo fullW để khung gợi ý đóng/mở không bao giờ bị ép về 40px khi thanh tìm kiếm thu gọn */}
        {children ? (
          <div
            ref={popupAnchorRef}
            data-bv3d-search-popup-anchor="true"
            className="pointer-events-none absolute top-[calc(100%+6px)] left-0 z-[var(--z-popover)] w-[min(calc(100vw-2rem),350px)] sm:w-[280px] lg:w-[320px] xl:w-[var(--control-w-search)]"
          >
            {children}
          </div>
        ) : null}
      </div>

      {/* Dải breadcrumb bên cạnh icon tìm kiếm (chỉ hiện khi đi sâu vào tầng / khoa phòng) */}
      {coBreadcrumb ? (
        <div
          ref={breadcrumbRef}
          className={cn(
            'bv3d-search-breadcrumb min-w-0 flex-1 items-center',
            expanded ? 'hidden sm:flex' : 'flex',
          )}
        >
          {breadcrumb}
        </div>
      ) : null}
    </div>
  );
}

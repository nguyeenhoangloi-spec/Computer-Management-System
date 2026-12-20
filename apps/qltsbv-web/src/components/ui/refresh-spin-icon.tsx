'use client';

import { useCallback, useEffect, useRef } from 'react';
import { RefreshCw, type MacIconProps } from '@/components/icons/qltsbv-icons';
import { cn } from '@/lib/utils';

const LOOP_DURATION_MS = 640;
const ONE_TURN_DURATION_MS = 560;
const MIN_COAST_DURATION_MS = 160;
const FALLBACK_EASE_OUT = 'cubic-bezier(0.23, 1, 0.32, 1)';

function nenGiamChuyenDong(): boolean {
  if (typeof window === 'undefined') return true;
  if (document.documentElement.dataset.uiLevel === '0') return true;
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
}

function layEaseOut(): string {
  if (typeof window === 'undefined') return FALLBACK_EASE_OUT;
  const val = window.getComputedStyle(document.documentElement).getPropertyValue('--ease-out').trim();
  return val || FALLBACK_EASE_OUT;
}

/**
 * Đọc góc xoay hiện tại (độ) theo chiều ngược kim đồng hồ trong khoảng (-360, 0].
 * Khớp với hướng mũi tên ngược chiều kim đồng hồ của icon RefreshCw.
 */
function docGocXoayNguocChieu(el: HTMLElement): number {
  const transform = window.getComputedStyle(el).transform;
  if (!transform || transform === 'none') return 0;
  const match = /^matrix\(([^)]+)\)$/.exec(transform);
  if (!match) return 0;
  const parts = match[1].split(',').map(Number);
  const a = parts[0];
  const b = parts[1];
  if (!Number.isFinite(a) || !Number.isFinite(b)) return 0;
  const deg = Math.atan2(b, a) * (180 / Math.PI);
  if (deg > 0) return deg - 360;
  return deg;
}

export interface RefreshSpinIconProps extends MacIconProps {
  /** Đang tải dữ liệu bất đồng bộ: xoay liên tục rồi hạ cánh mượt về 0deg khi xong */
  dangTai?: boolean;
  /** Tự động xoay trọn 1 vòng 360deg khi người dùng bấm vào thẻ <button> bao ngoài */
  xoayKhiBam?: boolean;
}

/**
 * Icon RefreshCw có hiệu ứng xoay GPU (WAAPI):
 * - Bấm nút luôn xoay trọn tối thiểu 1 vòng 360deg thuận chiều mũi tên (ngược chiều kim đồng hồ),
 *   kể cả khi API phản hồi tức thì (< 20ms).
 * - Đang tải lâu sẽ xoay đều liên tục rồi giảm tốc mượt về đúng 0deg khi hoàn tất (không giật ngược).
 * - Cho phép ngắt nhịp mượt khi bấm lại giữa chừng; tắt xoay khi prefers-reduced-motion / data-ui-level="0".
 */
export function RefreshSpinIcon({
  dangTai = false,
  xoayKhiBam = true,
  className,
  ...iconProps
}: RefreshSpinIconProps) {
  const wrapRef = useRef<HTMLSpanElement | null>(null);
  const animRef = useRef<Animation | null>(null);
  const phaseRef = useRef<'idle' | 'looping' | 'coasting'>('idle');
  const loadingRef = useRef(dangTai);

  const dungAnimHienTai = useCallback(() => {
    const prev = animRef.current;
    animRef.current = null;
    if (prev) {
      prev.onfinish = null;
      prev.cancel();
    }
  }, []);

  const batDauXoayLienTuc = useCallback(() => {
    const el = wrapRef.current;
    if (!el || typeof el.animate !== 'function') return;
    if (nenGiamChuyenDong()) {
      dungAnimHienTai();
      phaseRef.current = 'idle';
      return;
    }
    if (phaseRef.current === 'looping' && animRef.current) return;

    const cur = docGocXoayNguocChieu(el);
    dungAnimHienTai();

    const loop = el.animate(
      [
        { transform: `rotate(${cur}deg)` },
        { transform: `rotate(${cur - 360}deg)` },
      ],
      {
        duration: LOOP_DURATION_MS,
        iterations: Infinity,
        easing: 'linear',
      },
    );
    animRef.current = loop;
    phaseRef.current = 'looping';
  }, [dungAnimHienTai]);

  const haCanhVeKhong = useCallback(() => {
    const el = wrapRef.current;
    if (!el || typeof el.animate !== 'function') return;
    if (nenGiamChuyenDong()) {
      dungAnimHienTai();
      phaseRef.current = 'idle';
      return;
    }
    if (phaseRef.current !== 'looping') return;

    const prevAnim = animRef.current;
    const elapsedMs =
      prevAnim && typeof prevAnim.currentTime === 'number' ? prevAnim.currentTime : 0;
    const cur = docGocXoayNguocChieu(el);
    dungAnimHienTai();

    // Đã xoay trọn ít nhất ~1 vòng và vừa đi qua mốc 0deg trong sai số dưới 3deg → dừng sạch tại 0deg
    if (elapsedMs >= LOOP_DURATION_MS * 0.92 && Math.abs(cur) <= 3) {
      phaseRef.current = 'idle';
      return;
    }

    const remaining = cur === 0 ? 360 : 360 + cur;
    const duration = Math.max(
      MIN_COAST_DURATION_MS,
      Math.min(ONE_TURN_DURATION_MS, Math.round((remaining / 360) * ONE_TURN_DURATION_MS * 1.15)),
    );

    const coast = el.animate(
      [
        { transform: `rotate(${cur}deg)` },
        { transform: `rotate(${cur - remaining}deg)` },
      ],
      {
        duration,
        iterations: 1,
        easing: layEaseOut(),
        fill: 'none',
      },
    );
    animRef.current = coast;
    phaseRef.current = 'coasting';
    coast.onfinish = () => {
      if (animRef.current === coast) {
        animRef.current = null;
        phaseRef.current = 'idle';
      }
    };
  }, [dungAnimHienTai]);

  const xoayMotVong = useCallback(() => {
    const el = wrapRef.current;
    if (!el || typeof el.animate !== 'function') return;
    if (nenGiamChuyenDong()) return;
    if (loadingRef.current || phaseRef.current === 'looping') return;

    const cur = docGocXoayNguocChieu(el);
    dungAnimHienTai();

    // Nếu đang ở nửa sau vòng quay mà người dùng bấm lại → quay tiếp thêm 1 vòng tròn để luôn nhận phản hồi rõ
    const target = Math.abs(cur) > 90 ? -720 : -360;
    const delta = Math.abs(target - cur);
    const duration = Math.max(
      MIN_COAST_DURATION_MS,
      Math.min(680, Math.round((delta / 360) * ONE_TURN_DURATION_MS)),
    );

    const spin = el.animate(
      [
        { transform: `rotate(${cur}deg)` },
        { transform: `rotate(${target}deg)` },
      ],
      {
        duration,
        iterations: 1,
        easing: layEaseOut(),
        fill: 'none',
      },
    );
    animRef.current = spin;
    phaseRef.current = 'coasting';
    spin.onfinish = () => {
      if (animRef.current === spin) {
        animRef.current = null;
        phaseRef.current = 'idle';
      }
    };
  }, [dungAnimHienTai]);

  // Đồng bộ theo trạng thái đang tải
  useEffect(() => {
    loadingRef.current = dangTai;
    if (dangTai) {
      batDauXoayLienTuc();
    } else if (phaseRef.current === 'looping') {
      haCanhVeKhong();
    }
  }, [dangTai, batDauXoayLienTuc, haCanhVeKhong]);

  // Tự bắt click trên nút <button> bao ngoài (bấm chuột, chạm, Enter/Space)
  useEffect(() => {
    if (!xoayKhiBam) return;
    const el = wrapRef.current;
    const btn = el?.closest('button');
    if (!btn) return;

    const xuLyBam = () => {
      if (btn.disabled) return;
      xoayMotVong();
    };
    btn.addEventListener('click', xuLyBam);
    return () => {
      btn.removeEventListener('click', xuLyBam);
    };
  }, [xoayKhiBam, xoayMotVong]);

  // Dọn dẹp animation khi unmount
  useEffect(() => {
    return () => {
      dungAnimHienTai();
      phaseRef.current = 'idle';
    };
  }, [dungAnimHienTai]);

  return (
    <span
      ref={wrapRef}
      data-refresh-spin="true"
      className={cn(
        'inline-flex shrink-0 origin-center items-center justify-center',
        dangTai && 'motion-reduce:opacity-65 motion-reduce:transition-opacity motion-reduce:duration-[var(--duration-reduced)]',
      )}
    >
      <RefreshCw className={className} aria-hidden="true" {...iconProps} />
    </span>
  );
}

'use client';

import type { LucideIcon } from 'lucide-react';
import Image from 'next/image';
import type { ReactNode, Ref, SVGProps } from 'react';
import { cn } from '@/lib/utils';

export type MacIconProps = SVGProps<SVGSVGElement> & {
  size?: number | string;
  /** Chuyển biểu tượng sang trạng thái nổi bật/đang chọn (nhấn nét hoặc tô đặc an toàn theo hình học Lucide) */
  filled?: boolean;
  /** Giữ tương thích chữ ký prop cũ (đã tắt hiệu ứng nảy vượt biên trên icon) */
  pop?: boolean;
};

export const DEFAULT_ICON_STROKE_WIDTH = 1.75;

export function parseIconStrokeWidth(strokeWidth: MacIconProps['strokeWidth']): number {
  if (typeof strokeWidth === 'number') return strokeWidth;
  if (typeof strokeWidth === 'string') {
    const parsed = Number.parseFloat(strokeWidth);
    if (Number.isFinite(parsed)) return parsed;
  }
  return DEFAULT_ICON_STROKE_WIDTH;
}

export function useMacIconPopRef(
  filled: boolean,
  pop: boolean,
  forwardedRef?: Ref<SVGSVGElement>,
): Ref<SVGSVGElement> | undefined {
  void filled;
  void pop;
  return forwardedRef;
}

export interface LucideMacIconOptions {
  /**
   * - `stroke`: giữ nguyên phong cách nét mảnh chuẩn Lucide, tăng nhẹ độ đậm nét khi `filled=true` (an toàn cho mọi icon có nét mở).
   * - `solid`: chỉ dùng cho các icon Lucide có hình khối khép kín đơn giản (`Bookmark`, `Play`, `Pause`, `Funnel`, `Moon`, `Bell`).
   */
  fillMode?: 'stroke' | 'solid';
  /** Độ tăng nét khi ở trạng thái `filled=true` với `fillMode="stroke"` (mặc định: +0.25 → 2.0px) */
  activeStrokeDelta?: number;
  displayName?: string;
}

/**
 * Tạo component icon tương thích `MacIconProps` từ bất kỳ biểu tượng chính thức nào của `lucide-react`.
 * Giữ nguyên hợp đồng props (`size`, `filled`, `pop`, `strokeWidth`, `className`) và thuộc tính a11y.
 */
export function createLucideMacIcon(
  LucideComponent: LucideIcon,
  { fillMode = 'stroke', activeStrokeDelta = 0.25, displayName }: LucideMacIconOptions = {},
) {
  function LucideMacIcon({
    size,
    filled = false,
    pop = true,
    strokeWidth = DEFAULT_ICON_STROKE_WIDTH,
    className,
    fill,
    ref,
    ...props
  }: MacIconProps) {
    const setRef = useMacIconPopRef(filled, pop, ref);
    const baseStroke = parseIconStrokeWidth(strokeWidth);
    const computedStroke =
      filled && fillMode === 'stroke'
        ? Number((baseStroke + activeStrokeDelta).toFixed(2))
        : baseStroke;
    const computedFill = fill ?? (filled && fillMode === 'solid' ? 'currentColor' : 'none');

    return (
      <LucideComponent
        ref={setRef}
        size={size}
        strokeWidth={computedStroke}
        fill={computedFill}
        data-filled={filled ? 'true' : undefined}
        aria-hidden={props['aria-label'] ? undefined : true}
        className={cn('shrink-0', className)}
        {...props}
      />
    );
  }

  LucideMacIcon.displayName = displayName ?? LucideComponent.displayName ?? 'LucideMacIcon';
  return LucideMacIcon;
}

/**
 * Khung SVG chuẩn lưới quang học 24×24 (giữ tương thích cho các icon tùy chỉnh nếu cần).
 */
export function MacIcon({
  size,
  filled = false,
  pop = true,
  strokeWidth = DEFAULT_ICON_STROKE_WIDTH,
  className,
  children,
  ref,
  ...props
}: MacIconProps) {
  const setRef = useMacIconPopRef(filled, pop, ref);

  return (
    <svg
      ref={setRef}
      viewBox="0 0 24 24"
      fill="none"
      width={size}
      height={size}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      data-filled={filled ? 'true' : undefined}
      aria-hidden={props['aria-label'] ? undefined : true}
      className={cn('shrink-0', className)}
      {...props}
    >
      {children}
    </svg>
  );
}

const LOGO_DIM: Record<'sm' | 'md' | 'lg', number> = {
  sm: 34,
  md: 44,
  lg: 64,
};

/** Biểu trưng chính thức Bệnh viện Đại học Nam Cần Thơ */
export function LogoQltsbv({
  size = 'md',
  className,
  style,
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & {
  size?: 'sm' | 'md' | 'lg';
}) {
  const px = LOGO_DIM[size];
  return (
    <span
      {...props}
      className={cn(
        'relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full shadow-[var(--shadow-subtle)]',
        className,
      )}
      style={{ width: px, height: px, ...style }}
    >
      <Image
        src="/brand/logo-bvdnc.png"
        alt="Logo Bệnh viện Đại học Nam Cần Thơ"
        width={px}
        height={px}
        priority
        className="h-full w-full object-contain"
      />
    </span>
  );
}

const TILE_TONE: Record<'emerald' | 'blue' | 'amber' | 'red' | 'neutral', string> = {
  emerald: 'bg-[var(--bg-subtle)] text-[var(--text-primary)]',
  blue: 'bg-[var(--bg-subtle)] text-[var(--text-primary)]',
  amber: 'bg-[var(--warning-soft)] text-[var(--warning)]',
  red: 'bg-[var(--error-soft)] text-[var(--error)]',
  neutral: 'bg-[var(--bg-subtle)] text-[var(--text-primary)]',
};

const TILE_SIZE: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'h-9 w-9 rounded-[var(--radius-4)]',
  md: 'h-11 w-11 rounded-[var(--radius-item)]',
  lg: 'h-14 w-14 rounded-[var(--radius-card-sheet)]',
};

/** Khay icon squircle mịn chuẩn macOS */
export function MacIconTile({
  tone = 'emerald',
  size = 'md',
  className,
  children,
}: {
  tone?: 'emerald' | 'blue' | 'amber' | 'red' | 'neutral';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center justify-center',
        TILE_TONE[tone],
        TILE_SIZE[size],
        className,
      )}
    >
      {children}
    </span>
  );
}

const WATERMARK_TONE: Record<'emerald' | 'blue' | 'amber' | 'red' | 'neutral', string> = {
  emerald: 'text-[var(--text-primary)]',
  blue: 'text-[var(--text-primary)]',
  amber: 'text-[var(--warning)]',
  red: 'text-[var(--error)]',
  neutral: 'text-[var(--text-primary)]',
};

/** Biểu tượng chìm nền lớn (watermark góc dưới phải), đồng nhất phong cách hồ sơ máy tính */
export function IconChimNen({
  tone = 'emerald',
  className,
  children,
}: {
  tone?: 'emerald' | 'blue' | 'amber' | 'red' | 'neutral';
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'khong-in pointer-events-none absolute -bottom-5 -right-5 select-none opacity-[0.06] dark:opacity-[0.08]',
        WATERMARK_TONE[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

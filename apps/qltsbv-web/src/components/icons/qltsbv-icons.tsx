import Image from 'next/image';
import type { ReactNode, SVGProps } from 'react';
import { cn } from '@/lib/utils';

export type MacIconProps = SVGProps<SVGSVGElement> & {
  size?: number | string;
};

function taoIcon(
  displayName: string,
  renderPaths: (sw: number | string) => ReactNode,
) {
  function MacGlassIcon({
    className,
    size,
    strokeWidth = 1.7,
    width,
    height,
    ...props
  }: MacIconProps) {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        width={size ?? width ?? 24}
        height={size ?? height ?? 24}
        className={cn('shrink-0', className)}
        aria-hidden={props['aria-label'] ? undefined : true}
        {...props}
      >
        {renderPaths(strokeWidth)}
      </svg>
    );
  }
  MacGlassIcon.displayName = displayName;
  return MacGlassIcon;
}

const LOGO_DIM: Record<'sm' | 'md' | 'lg', number> = {
  sm: 32,
  md: 44,
  lg: 64,
};

/** Biểu trưng ứng dụng QLTSBV chuẩn Apple macOS 27 Icon Composer */
export function LogoQltsbv({
  size = 'md',
  className,
}: {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}) {
  const px = LOGO_DIM[size];
  return (
    <span
      className={cn(
        'relative inline-flex shrink-0 overflow-hidden rounded-[22.5%] shadow-[0_4px_12px_-4px_rgba(0,0,0,0.22)]',
        className,
      )}
      style={{ width: px, height: px }}
    >
      <Image
        src="/brand/qltsbv-app-icon.png"
        alt="Logo QLTSBV"
        width={px}
        height={px}
        priority
        className="h-full w-full object-cover"
      />
    </span>
  );
}

const TILE_TONE: Record<'emerald' | 'blue' | 'amber' | 'red' | 'neutral', string> = {
  emerald: 'bg-[var(--primary-soft)] text-[var(--primary)]',
  blue: 'bg-[var(--info-soft)] text-[var(--info)]',
  amber: 'bg-[var(--warning-soft)] text-[var(--warning)]',
  red: 'bg-[var(--error-soft)] text-[var(--error)]',
  neutral: 'bg-[var(--bg-subtle)] text-[var(--text-secondary)]',
};

const TILE_SIZE: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'h-9 w-9 rounded-[11px]',
  md: 'h-11 w-11 rounded-[14px]',
  lg: 'h-14 w-14 rounded-[18px]',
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
  emerald: 'text-[var(--primary)]',
  blue: 'text-[var(--info)]',
  amber: 'text-[var(--warning)]',
  red: 'text-[var(--error)]',
  neutral: 'text-[var(--text-muted)]',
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

/* ============================================================================
 * Bộ icon SVG chuẩn macOS 27 SF Symbols Hierarchical Glass
 * 2 tầng chiều sâu: lớp kính mờ (fillOpacity 0.16–0.22) + nét tròn 1.7px
 * ============================================================================ */

export const LayoutDashboard = taoIcon('LayoutDashboard', () => (
  <>
    <rect x="3.5" y="3.5" width="7.2" height="8.5" rx="2.2" fill="currentColor" fillOpacity="0.18" />
    <rect x="13.3" y="3.5" width="7.2" height="5" rx="2" />
    <rect x="13.3" y="11" width="7.2" height="9.5" rx="2.2" fill="currentColor" fillOpacity="0.18" />
    <rect x="3.5" y="14.5" width="7.2" height="6" rx="2" />
  </>
));

export const Boxes = taoIcon('Boxes', () => (
  <>
    <path
      d="M12 3.5L19.5 7.5V16.5L12 20.5L4.5 16.5V7.5L12 3.5Z"
      fill="currentColor"
      fillOpacity="0.14"
    />
    <path d="M4.5 7.5L12 11.5L19.5 7.5" />
    <path d="M12 11.5V20.5" />
    <path d="M8.5 5.4L16 9.4" strokeOpacity="0.7" />
  </>
));

export const Monitor = taoIcon('Monitor', () => (
  <>
    <rect x="3" y="4" width="18" height="12.5" rx="2.8" fill="currentColor" fillOpacity="0.16" />
    <path d="M9.5 16.5L8.8 20H15.2L14.5 16.5" />
    <path d="M7.5 20H16.5" />
  </>
));

export const MonitorSmartphone = taoIcon('MonitorSmartphone', () => (
  <>
    <path d="M18 8V6a2 2 0 0 0-2-2H4.5a2 2 0 0 0-2 2v7.5a2 2 0 0 0 2 2H11" fill="currentColor" fillOpacity="0.14" />
    <path d="M9.5 15.5V19.5M6.5 19.5H11" />
    <rect x="14.5" y="10.5" width="6.5" height="10" rx="1.8" fill="currentColor" fillOpacity="0.22" />
    <path d="M17.2 18h1" />
  </>
));

export const Building2 = taoIcon('Building2', () => (
  <>
    <rect x="4.5" y="3.5" width="10" height="17" rx="2" fill="currentColor" fillOpacity="0.16" />
    <path d="M14.5 9.5H18.2C19.2 9.5 20 10.3 20 11.3V20.5H14.5" fill="currentColor" fillOpacity="0.1" />
    <path d="M3 20.5H21" />
    <path d="M8 7.5H11M8 11H11M8 14.5H11M17 13.5H17.5M17 16.5H17.5" />
  </>
));

export const MapPin = taoIcon('MapPin', () => (
  <>
    <path
      d="M19 10C19 15 12 20.5 12 20.5C12 20.5 5 15 5 10C5 6.1 8.1 3 12 3C15.9 3 19 6.1 19 10Z"
      fill="currentColor"
      fillOpacity="0.16"
    />
    <circle cx="12" cy="10" r="2.7" fill="currentColor" fillOpacity="0.25" />
  </>
));

export const UsersRound = taoIcon('UsersRound', () => (
  <>
    <circle cx="9.5" cy="7.5" r="3.2" fill="currentColor" fillOpacity="0.18" />
    <path d="M3.5 19.5C3.5 16.2 6.2 14 9.5 14C12.8 14 15.5 16.2 15.5 19.5" fill="currentColor" fillOpacity="0.12" />
    <path d="M15.8 5.2C17.2 5.6 18.2 6.9 18.2 8.4C18.2 9.9 17.2 11.1 15.8 11.5" />
    <path d="M17.2 14.3C19.3 15 20.8 16.9 20.8 19.5" />
  </>
));

export const ShieldCheck = taoIcon('ShieldCheck', () => (
  <>
    <path
      d="M12 3L19 5.6V11.4C19 16.1 15.9 19.8 12 21.2C8.1 19.8 5 16.1 5 11.4V5.6L12 3Z"
      fill="currentColor"
      fillOpacity="0.18"
    />
    <path d="M9.2 12.2L11.2 14.2L15.2 10" />
  </>
));

export const ShieldAlert = taoIcon('ShieldAlert', () => (
  <>
    <path
      d="M12 3L19 5.6V11.4C19 16.1 15.9 19.8 12 21.2C8.1 19.8 5 16.1 5 11.4V5.6L12 3Z"
      fill="currentColor"
      fillOpacity="0.18"
    />
    <path d="M12 8.3V12.5" />
    <circle cx="12" cy="15.8" r="0.6" fill="currentColor" />
  </>
));

export const KeyRound = taoIcon('KeyRound', () => (
  <>
    <circle cx="8" cy="15" r="4.2" fill="currentColor" fillOpacity="0.18" />
    <path d="M11.2 12L19.5 3.8" />
    <path d="M16.5 6.8L19 9.2" />
    <path d="M19 4.3L20.8 6.1" />
  </>
));

export const History = taoIcon('History', () => (
  <>
    <circle cx="12.5" cy="12" r="8" fill="currentColor" fillOpacity="0.1" stroke="none" />
    <path d="M3.5 12A8.8 8.8 0 1 0 6.2 5.7L3.5 8.2" />
    <path d="M3.5 4.2V8.2H7.5" />
    <path d="M12.5 7.5V12.2L15.6 14" />
  </>
));

export const Settings2 = taoIcon('Settings2', () => (
  <>
    <path d="M4 7.5H20" />
    <path d="M4 16.5H20" />
    <circle cx="9" cy="7.5" r="2.6" fill="currentColor" fillOpacity="0.22" />
    <circle cx="15.5" cy="16.5" r="2.6" fill="currentColor" fillOpacity="0.22" />
  </>
));

export const Cpu = taoIcon('Cpu', () => (
  <>
    <rect x="6" y="6" width="12" height="12" rx="2.8" fill="currentColor" fillOpacity="0.16" />
    <rect x="9.5" y="9.5" width="5" height="5" rx="1.2" fill="currentColor" fillOpacity="0.22" />
    <path d="M9.5 3V6M14.5 3V6M9.5 18V21M14.5 18V21M3 9.5H6M3 14.5H6M18 9.5H21M18 14.5H21" />
  </>
));

export const HardDrive = taoIcon('HardDrive', () => (
  <>
    <rect x="3.5" y="12.5" width="17" height="7" rx="2.4" fill="currentColor" fillOpacity="0.18" />
    <path d="M4.2 13L6.6 6.2C7 5.2 8 4.5 9.1 4.5H14.9C16 4.5 17 5.2 17.4 6.2L19.8 13" fill="currentColor" fillOpacity="0.1" />
    <circle cx="16.5" cy="16" r="0.8" fill="currentColor" />
    <path d="M7.5 16H11.5" />
  </>
));

export const Network = taoIcon('Network', () => (
  <>
    <rect x="9" y="3.5" width="6" height="5" rx="1.5" fill="currentColor" fillOpacity="0.2" />
    <rect x="3.5" y="15.5" width="6" height="5" rx="1.5" fill="currentColor" fillOpacity="0.2" />
    <rect x="14.5" y="15.5" width="6" height="5" rx="1.5" fill="currentColor" fillOpacity="0.2" />
    <path d="M12 8.5V12M6.5 15.5V12H17.5V15.5" />
  </>
));

export const Wrench = taoIcon('Wrench', () => (
  <>
    <path
      d="M14.8 6.3a1 1 0 0 0 0 1.4l1.5 1.5a1 1 0 0 0 1.4 0l2.8-2.8a5.4 5.4 0 0 1-7.2 7.2l-6.6 6.6a1.9 1.9 0 0 1-2.7-2.7l6.6-6.6a5.4 5.4 0 0 1 7.2-7.2l-3 2.6z"
      fill="currentColor"
      fillOpacity="0.16"
    />
  </>
));

export const QrCode = taoIcon('QrCode', () => (
  <>
    <rect x="3.5" y="3.5" width="6.5" height="6.5" rx="1.6" fill="currentColor" fillOpacity="0.2" />
    <rect x="14" y="3.5" width="6.5" height="6.5" rx="1.6" fill="currentColor" fillOpacity="0.2" />
    <rect x="3.5" y="14" width="6.5" height="6.5" rx="1.6" fill="currentColor" fillOpacity="0.2" />
    <path d="M14.5 14.5H17V17M20 14.5V17.5M14.5 20H18.5M20 20H20.5" />
  </>
));

export const FileSpreadsheet = taoIcon('FileSpreadsheet', () => (
  <>
    <path
      d="M6.5 3.5H14L18.5 8V18.5C18.5 19.6 17.6 20.5 16.5 20.5H6.5C5.4 20.5 4.5 19.6 4.5 18.5V5.5C4.5 4.4 5.4 3.5 6.5 3.5Z"
      fill="currentColor"
      fillOpacity="0.14"
    />
    <path d="M14 3.5V8H18.5" />
    <rect x="7.8" y="11.5" width="7.4" height="5.8" rx="1.1" fill="currentColor" fillOpacity="0.18" />
    <path d="M11.5 11.5V17.3M7.8 14.4H15.2" />
  </>
));

export const UserCheck = taoIcon('UserCheck', () => (
  <>
    <circle cx="9.5" cy="7.8" r="3.4" fill="currentColor" fillOpacity="0.18" />
    <path d="M3.5 19.5C3.5 16.2 6.2 14 9.5 14C12.2 14 14.5 15.4 15.2 17.6" fill="currentColor" fillOpacity="0.12" />
    <path d="M15.8 12.2L17.6 14L21 10.2" />
  </>
));

export const Bell = taoIcon('Bell', () => (
  <>
    <path
      d="M6.5 9.5C6.5 6.5 9 4 12 4C15 4 17.5 6.5 17.5 9.5C17.5 14 19.5 15.8 19.5 15.8H4.5C4.5 15.8 6.5 14 6.5 9.5Z"
      fill="currentColor"
      fillOpacity="0.18"
    />
    <path d="M10.2 18.8C10.6 19.6 11.3 20 12 20C12.7 20 13.4 19.6 13.8 18.8" />
  </>
));

export const Search = taoIcon('Search', () => (
  <>
    <circle cx="10.8" cy="10.8" r="6.5" fill="currentColor" fillOpacity="0.15" />
    <path d="M15.6 15.6L20 20" />
  </>
));

export const Plus = taoIcon('Plus', () => (
  <>
    <path d="M12 5V19M5 12H19" />
  </>
));

export const Eye = taoIcon('Eye', () => (
  <>
    <path
      d="M2.8 12C4.8 7.8 8.2 5.8 12 5.8C15.8 5.8 19.2 7.8 21.2 12C19.2 16.2 15.8 18.2 12 18.2C8.2 18.2 4.8 16.2 2.8 12Z"
      fill="currentColor"
      fillOpacity="0.14"
    />
    <circle cx="12" cy="12" r="2.7" fill="currentColor" fillOpacity="0.22" />
  </>
));

export const EyeOff = taoIcon('EyeOff', () => (
  <>
    <path d="M3 12C5 8 8.3 6 12 6C13.6 6 15.1 6.4 16.5 7.2" />
    <path d="M19.8 10C20.4 10.6 20.8 11.3 21.2 12C19.2 16 15.8 18 12 18C10.5 18 9.1 17.6 7.8 17" />
    <path d="M4 4L20 20" />
  </>
));

export const Lock = taoIcon('Lock', () => (
  <>
    <rect x="4.5" y="10.5" width="15" height="9.8" rx="2.8" fill="currentColor" fillOpacity="0.18" />
    <path d="M8 10.5V7.8C8 5.6 9.8 3.8 12 3.8C14.2 3.8 16 5.6 16 7.8V10.5" />
    <circle cx="12" cy="15.2" r="1" fill="currentColor" />
  </>
));

export const Unlock = taoIcon('Unlock', () => (
  <>
    <rect x="4.5" y="10.5" width="15" height="9.8" rx="2.8" fill="currentColor" fillOpacity="0.18" />
    <path d="M8 10.5V7.8C8 5.6 9.8 3.8 12 3.8C13.9 3.8 15.4 5.1 15.9 6.8" />
    <circle cx="12" cy="15.2" r="1" fill="currentColor" />
  </>
));

export const Moon = taoIcon('Moon', () => (
  <path
    d="M19.4 14.5A7.6 7.6 0 0 1 9.5 4.6A7.8 7.8 0 1 0 19.4 14.5Z"
    fill="currentColor"
    fillOpacity="0.18"
  />
));

export const Sun = taoIcon('Sun', () => (
  <>
    <circle cx="12" cy="12" r="4" fill="currentColor" fillOpacity="0.2" />
    <path d="M12 3V4.8M12 19.2V21M3 12H4.8M19.2 12H21M5.6 5.6L7 7M17 17L18.4 18.4M18.4 5.6L17 7M7 17L5.6 18.4" />
  </>
));

/** Biểu tượng 2 lớp kính chồng macOS 27 cho nút Chế độ Kính lỏng / Nền đục */
export const Contrast = taoIcon('Contrast', () => (
  <>
    <rect x="4" y="4" width="11" height="11" rx="3.2" fill="currentColor" fillOpacity="0.12" />
    <rect x="9" y="9" width="11" height="11" rx="3.2" fill="currentColor" fillOpacity="0.24" />
  </>
));

export const PanelLeftClose = taoIcon('PanelLeftClose', () => (
  <>
    <rect x="3.5" y="4" width="17" height="16" rx="3" fill="currentColor" fillOpacity="0.1" />
    <path d="M9.5 4V20" />
    <path d="M15.8 9.8L13.5 12L15.8 14.2" />
  </>
));

export const PanelLeftOpen = taoIcon('PanelLeftOpen', () => (
  <>
    <rect x="3.5" y="4" width="17" height="16" rx="3" fill="currentColor" fillOpacity="0.1" />
    <path d="M9.5 4V20" />
    <path d="M13.5 9.8L15.8 12L13.5 14.2" />
  </>
));

export const Menu = taoIcon('Menu', () => (
  <>
    <path d="M4.5 7H19.5M4.5 12H19.5M4.5 17H19.5" />
  </>
));

export const X = taoIcon('X', () => (
  <>
    <path d="M6.5 6.5L17.5 17.5M17.5 6.5L6.5 17.5" />
  </>
));

export const ChevronRight = taoIcon('ChevronRight', () => (
  <path d="M9.5 6.5L15 12L9.5 17.5" />
));

export const ChevronsLeft = taoIcon('ChevronsLeft', () => (
  <>
    <path d="M17.75 6.75L12.5 12L17.75 17.25" />
    <path d="M11.5 6.75L6.25 12L11.5 17.25" />
  </>
));

export const ChevronsRight = taoIcon('ChevronsRight', () => (
  <>
    <path d="M6.25 6.75L11.5 12L6.25 17.25" />
    <path d="M12.5 6.75L17.75 12L12.5 17.25" />
  </>
));

export const ChevronsDownUp = taoIcon('ChevronsDownUp', () => (
  <>
    <path d="M7.5 5.5L12 10L16.5 5.5" />
    <path d="M7.5 18.5L12 14L16.5 18.5" />
  </>
));

export const ChevronsUpDown = taoIcon('ChevronsUpDown', () => (
  <>
    <path d="M7.5 9.5L12 5L16.5 9.5" />
    <path d="M7.5 14.5L12 19L16.5 14.5" />
  </>
));

export const ArrowLeft = taoIcon('ArrowLeft', () => (
  <>
    <path d="M19 12H5.5" />
    <path d="M11 6.5L5.5 12L11 17.5" />
  </>
));

export const ArrowRight = taoIcon('ArrowRight', () => (
  <>
    <path d="M5 12H18.5" />
    <path d="M13 6.5L18.5 12L13 17.5" />
  </>
));

export const ArrowDownUp = taoIcon('ArrowDownUp', () => (
  <>
    <path d="M8 4.5V19.5M4.8 16.3L8 19.5L11.2 16.3" />
    <path d="M16 19.5V4.5M12.8 7.7L16 4.5L19.2 7.7" />
  </>
));

export const ArrowLeftRight = taoIcon('ArrowLeftRight', () => (
  <>
    <path d="M4.5 8H19.5M16.3 4.8L19.5 8L16.3 11.2" />
    <path d="M19.5 16H4.5M7.7 12.8L4.5 16L7.7 19.2" />
  </>
));

export const LogOut = taoIcon('LogOut', () => (
  <>
    <path d="M9.5 20H6.2C4.9 20 4 19.1 4 17.8V6.2C4 4.9 4.9 4 6.2 4H9.5" />
    <path d="M15.5 16L19.5 12L15.5 8" />
    <path d="M19.5 12H9.5" />
  </>
));

export const Filter = taoIcon('Filter', () => (
  <path
    d="M4 5.5H20L14 12.6V18.2L10 19.8V12.6L4 5.5Z"
    fill="currentColor"
    fillOpacity="0.16"
  />
));

export const Bookmark = taoIcon('Bookmark', () => (
  <path
    d="M6.5 4.5C6.5 3.9 7 3.5 7.5 3.5H16.5C17 3.5 17.5 3.9 17.5 4.5V20L12 16.5L6.5 20V4.5Z"
    fill="currentColor"
    fillOpacity="0.18"
  />
));

export const Columns3 = taoIcon('Columns3', () => (
  <>
    <rect x="3.5" y="4.5" width="17" height="15" rx="2.6" fill="currentColor" fillOpacity="0.12" />
    <path d="M9.2 4.5V19.5M14.8 4.5V19.5" />
  </>
));

export const Rows3 = taoIcon('Rows3', () => (
  <>
    <rect x="3.5" y="4.5" width="17" height="15" rx="2.6" fill="currentColor" fillOpacity="0.12" />
    <path d="M3.5 9.5H20.5M3.5 14.5H20.5" />
  </>
));

export const SlidersHorizontal = taoIcon('SlidersHorizontal', () => (
  <>
    <path d="M4 7.5H20M4 12H20M4 16.5H20" />
    <circle cx="8" cy="7.5" r="1.8" fill="currentColor" fillOpacity="0.25" />
    <circle cx="15.5" cy="12" r="1.8" fill="currentColor" fillOpacity="0.25" />
    <circle cx="10.5" cy="16.5" r="1.8" fill="currentColor" fillOpacity="0.25" />
  </>
));

export const Table2 = taoIcon('Table2', () => (
  <>
    <rect x="3.5" y="4" width="17" height="16" rx="2.6" fill="currentColor" fillOpacity="0.1" />
    <path d="M3.5 9.2H20.5M9.5 9.2V20" />
  </>
));

export const LayoutGrid = taoIcon('LayoutGrid', () => (
  <>
    <rect x="3.5" y="3.5" width="7.2" height="7.2" rx="2" fill="currentColor" fillOpacity="0.18" />
    <rect x="13.3" y="3.5" width="7.2" height="7.2" rx="2" fill="currentColor" fillOpacity="0.18" />
    <rect x="3.5" y="13.3" width="7.2" height="7.2" rx="2" fill="currentColor" fillOpacity="0.18" />
    <rect x="13.3" y="13.3" width="7.2" height="7.2" rx="2" fill="currentColor" fillOpacity="0.18" />
  </>
));

export const FolderTree = taoIcon('FolderTree', () => (
  <>
    <rect x="12" y="4" width="8.5" height="6" rx="1.6" fill="currentColor" fillOpacity="0.18" />
    <rect x="12" y="14" width="8.5" height="6" rx="1.6" fill="currentColor" fillOpacity="0.18" />
    <path d="M5 4V17H12M5 7H12" />
  </>
));

export const Upload = taoIcon('Upload', () => (
  <>
    <path d="M12 15.5V4.5" />
    <path d="M7.5 9L12 4.5L16.5 9" />
    <path d="M4.5 16.5V18C4.5 19.1 5.4 20 6.5 20H17.5C18.6 20 19.5 19.1 19.5 18V16.5" />
  </>
));

export const Download = taoIcon('Download', () => (
  <>
    <path d="M12 4.5V15.5" />
    <path d="M7.5 11L12 15.5L16.5 11" />
    <path d="M4.5 16.5V18C4.5 19.1 5.4 20 6.5 20H17.5C18.6 20 19.5 19.1 19.5 18V16.5" />
  </>
));

export const Printer = taoIcon('Printer', () => (
  <>
    <path d="M7 9V4.5C7 3.9 7.4 3.5 8 3.5H16C16.6 3.5 17 3.9 17 4.5V9" />
    <rect x="3.5" y="9" width="17" height="7.5" rx="2.2" fill="currentColor" fillOpacity="0.16" />
    <rect x="7" y="14" width="10" height="6.5" rx="1.4" fill="currentColor" fillOpacity="0.12" />
  </>
));

export const Edit = taoIcon('Edit', () => (
  <>
    <path d="M11 5.5H6C4.6 5.5 3.5 6.6 3.5 8V18C3.5 19.4 4.6 20.5 6 20.5H16C17.4 20.5 18.5 19.4 18.5 18V13" />
    <path
      d="M17.2 3.8C18 3 19.2 3 20 3.8C20.8 4.6 20.8 5.8 20 6.6L11.5 15.1L8 16L8.9 12.5L17.2 3.8Z"
      fill="currentColor"
      fillOpacity="0.2"
    />
  </>
));

export const Trash2 = taoIcon('Trash2', () => (
  <>
    <path d="M4.5 6.5H19.5" />
    <path d="M9.5 4H14.5" />
    <path
      d="M6.5 6.5L7.4 18.2C7.5 19.2 8.3 20 9.4 20H14.6C15.7 20 16.5 19.2 16.6 18.2L17.5 6.5"
      fill="currentColor"
      fillOpacity="0.16"
    />
    <path d="M10.2 10.5V16M13.8 10.5V16" />
  </>
));

export const Save = taoIcon('Save', () => (
  <>
    <path
      d="M5 4H16L20 8V18.5C20 19.6 19.1 20.5 18 20.5H5C3.9 20.5 3 19.6 3 18.5V6C3 4.9 3.9 4 5 4Z"
      fill="currentColor"
      fillOpacity="0.16"
    />
    <path d="M7.5 4V9H14.5V4" />
    <rect x="7.5" y="13.5" width="9" height="7" rx="1.2" fill="currentColor" fillOpacity="0.14" />
  </>
));

export const AlertTriangle = taoIcon('AlertTriangle', () => (
  <>
    <path
      d="M10.4 4.4L3.2 17C2.5 18.2 3.4 19.7 4.8 19.7H19.2C20.6 19.7 21.5 18.2 20.8 17L13.6 4.4C12.9 3.2 11.1 3.2 10.4 4.4Z"
      fill="currentColor"
      fillOpacity="0.18"
    />
    <path d="M12 9.5V13.5" />
    <circle cx="12" cy="16.4" r="0.65" fill="currentColor" />
  </>
));

export const CheckCircle2 = taoIcon('CheckCircle2', () => (
  <>
    <circle cx="12" cy="12" r="8.8" fill="currentColor" fillOpacity="0.18" />
    <path d="M8.8 12.2L11 14.4L15.4 9.8" />
  </>
));

export const XCircle = taoIcon('XCircle', () => (
  <>
    <circle cx="12" cy="12" r="8.8" fill="currentColor" fillOpacity="0.18" />
    <path d="M9.2 9.2L14.8 14.8M14.8 9.2L9.2 14.8" />
  </>
));

export const InfoCircle = taoIcon('InfoCircle', () => (
  <>
    <circle cx="12" cy="12" r="8.8" fill="currentColor" fillOpacity="0.18" />
    <path d="M12 11.2V16" />
    <circle cx="12" cy="8.2" r="0.65" fill="currentColor" />
  </>
));

export const Inbox = taoIcon('Inbox', () => (
  <>
    <path
      d="M5.5 4.5H18.5L20.5 13V17.5C20.5 18.9 19.4 20 18 20H6C4.6 20 3.5 18.9 3.5 17.5V13L5.5 4.5Z"
      fill="currentColor"
      fillOpacity="0.14"
    />
    <path d="M3.5 13H8.5L10 15.5H14L15.5 13H20.5" />
  </>
));

export const RefreshCw = taoIcon('RefreshCw', () => (
  <>
    <path d="M20 11.5A8.2 8.2 0 0 0 6.2 6.1L4 8.2M4 4.2V8.2H8" />
    <path d="M4 12.5A8.2 8.2 0 0 0 17.8 17.9L20 15.8M20 19.8V15.8H16" />
  </>
));

export const Loader2 = taoIcon('Loader2', () => (
  <>
    <circle cx="12" cy="12" r="8.5" strokeOpacity="0.22" />
    <path d="M12 3.5A8.5 8.5 0 0 1 20.5 12" />
  </>
));

export const Check = taoIcon('Check', () => <path d="M5.5 12.5L9.8 16.8L18.5 7.8" />);

export const Minus = taoIcon('Minus', () => <path d="M5 12H19" />);

export const Layers = taoIcon('Layers', () => (
  <>
    <path
      d="M12 3.8L20 8L12 12.2L4 8L12 3.8Z"
      fill="currentColor"
      fillOpacity="0.18"
    />
    <path d="M4 12.3L12 16.5L20 12.3" />
    <path d="M4 16.3L12 20.5L20 16.3" />
  </>
));

export const MapPlan = taoIcon('MapPlan', () => (
  <>
    <path
      d="M3.8 6.2L9.2 4L14.8 6.4L20.2 4.2V17.8L14.8 20L9.2 17.6L3.8 19.8V6.2Z"
      fill="currentColor"
      fillOpacity="0.15"
    />
    <path d="M9.2 4V17.6M14.8 6.4V20" />
  </>
));

export const Orbit = taoIcon('Orbit', () => (
  <>
    <path d="M20.2 12A8.2 8.2 0 1 1 17.8 6.2" />
    <path d="M17.8 3.2V6.6H14.4" />
    <circle cx="12" cy="12" r="2.2" fill="currentColor" fillOpacity="0.28" />
  </>
));

export const Move = taoIcon('Move', () => (
  <>
    <path d="M12 3.5V20.5M3.5 12H20.5" />
    <path d="M9.2 6.2L12 3.5L14.8 6.2" />
    <path d="M9.2 17.8L12 20.5L14.8 17.8" />
    <path d="M6.2 9.2L3.5 12L6.2 14.8" />
    <path d="M17.8 9.2L20.5 12L17.8 14.8" />
  </>
));

export const LocateFixed = taoIcon('LocateFixed', () => (
  <>
    <circle cx="12" cy="12" r="5.6" fill="currentColor" fillOpacity="0.14" />
    <circle cx="12" cy="12" r="1.8" fill="currentColor" />
    <path d="M12 2.8V5.6M12 18.4V21.2M2.8 12H5.6M18.4 12H21.2" />
  </>
));

export const Play = taoIcon('Play', () => (
  <path
    d="M7.5 5.4C7.5 4.5 8.5 3.9 9.3 4.4L18.4 10.9C19.1 11.4 19.1 12.6 18.4 13.1L9.3 19.6C8.5 20.1 7.5 19.5 7.5 18.6V5.4Z"
    fill="currentColor"
    fillOpacity="0.22"
  />
));

export const Pause = taoIcon('Pause', () => (
  <>
    <rect x="6" y="4.8" width="4" height="14.4" rx="1.4" fill="currentColor" fillOpacity="0.22" />
    <rect x="14" y="4.8" width="4" height="14.4" rx="1.4" fill="currentColor" fillOpacity="0.22" />
  </>
));

export const Keyboard = taoIcon('Keyboard', () => (
  <>
    <rect x="2.8" y="5.5" width="18.4" height="13" rx="2.8" fill="currentColor" fillOpacity="0.1" />
    <path d="M6.5 9.5H6.51M10 9.5H10.01M14 9.5H14.01M17.5 9.5H17.51" />
    <path d="M7.5 12.5H7.51M11 12.5H11.01M14.5 12.5H14.51M17.5 12.5H17.51" />
    <path d="M8.5 15.5H15.5" />
  </>
));

export const Copy = taoIcon('Copy', () => (
  <>
    <rect x="8.5" y="8.5" width="11" height="11" rx="2.2" fill="currentColor" fillOpacity="0.18" />
    <path d="M15.5 8.5V6.7C15.5 5.5 14.5 4.5 13.3 4.5H6.7C5.5 4.5 4.5 5.5 4.5 6.7V13.3C4.5 14.5 5.5 15.5 6.7 15.5H8.5" />
  </>
));

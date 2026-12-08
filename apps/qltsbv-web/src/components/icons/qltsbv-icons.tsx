import {
  ArrowDownUp as LucideArrowDownUp,
  ArrowLeft as LucideArrowLeft,
  ArrowLeftRight as LucideArrowLeftRight,
  ArrowRight as LucideArrowRight,
  Bell as LucideBell,
  Bookmark as LucideBookmark,
  Boxes as LucideBoxes,
  Building2 as LucideBuilding2,
  Check as LucideCheck,
  ChevronRight as LucideChevronRight,
  ChevronsDownUp as LucideChevronsDownUp,
  ChevronsLeft as LucideChevronsLeft,
  ChevronsRight as LucideChevronsRight,
  ChevronsUpDown as LucideChevronsUpDown,
  CircleCheck as LucideCircleCheck,
  CircleX as LucideCircleX,
  Columns3 as LucideColumns3,
  Contrast as LucideContrast,
  Copy as LucideCopy,
  Cpu as LucideCpu,
  Download as LucideDownload,
  Eye as LucideEye,
  EyeOff as LucideEyeOff,
  FileSpreadsheet as LucideFileSpreadsheet,
  Filter as LucideFilter,
  FolderTree as LucideFolderTree,
  HardDrive as LucideHardDrive,
  History as LucideHistory,
  Inbox as LucideInbox,
  Info as LucideInfo,
  KeyRound as LucideKeyRound,
  Keyboard as LucideKeyboard,
  Layers as LucideLayers,
  LayoutDashboard as LucideLayoutDashboard,
  LayoutGrid as LucideLayoutGrid,
  LoaderCircle as LucideLoaderCircle,
  LocateFixed as LucideLocateFixed,
  Lock as LucideLock,
  LockOpen as LucideLockOpen,
  LogOut as LucideLogOut,
  Map as LucideMap,
  MapPin as LucideMapPin,
  Menu as LucideMenu,
  Minus as LucideMinus,
  Monitor as LucideMonitor,
  MonitorSmartphone as LucideMonitorSmartphone,
  Moon as LucideMoon,
  MoreHorizontal as LucideMoreHorizontal,
  Move as LucideMove,
  Network as LucideNetwork,
  Orbit as LucideOrbit,
  PanelLeftClose as LucidePanelLeftClose,
  PanelLeftOpen as LucidePanelLeftOpen,
  Pause as LucidePause,
  Play as LucidePlay,
  Plus as LucidePlus,
  Printer as LucidePrinter,
  QrCode as LucideQrCode,
  RefreshCw as LucideRefreshCw,
  Rows3 as LucideRows3,
  Save as LucideSave,
  Search as LucideSearch,
  Settings2 as LucideSettings2,
  ShieldAlert as LucideShieldAlert,
  ShieldCheck as LucideShieldCheck,
  SlidersHorizontal as LucideSlidersHorizontal,
  SquarePen as LucideSquarePen,
  Sun as LucideSun,
  Table2 as LucideTable2,
  Trash2 as LucideTrash2,
  TriangleAlert as LucideTriangleAlert,
  Upload as LucideUpload,
  UserCheck as LucideUserCheck,
  UsersRound as LucideUsersRound,
  Wrench as LucideWrench,
  X as LucideX,
  type LucideIcon,
} from 'lucide-react';
import Image from 'next/image';
import type { ReactNode, SVGProps } from 'react';
import { cn } from '@/lib/utils';

export type MacIconProps = SVGProps<SVGSVGElement> & {
  size?: number | string;
};

const DEFAULT_ICON_STROKE_WIDTH = 1.6;

function bocLucideIcon(Icon: LucideIcon, displayName: string) {
  function QltsbvIcon({
    className,
    strokeWidth = DEFAULT_ICON_STROKE_WIDTH,
    ...props
  }: MacIconProps) {
    return (
      <Icon
        strokeWidth={strokeWidth}
        className={cn('shrink-0', className)}
        aria-hidden={props['aria-label'] ? undefined : true}
        {...props}
      />
    );
  }
  QltsbvIcon.displayName = displayName;
  return QltsbvIcon;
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
}: {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}) {
  const px = LOGO_DIM[size];
  return (
    <span
      className={cn(
        'relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full shadow-[0_2px_8px_-2px_rgba(0,0,0,0.22)]',
        className,
      )}
      style={{ width: px, height: px }}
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
  emerald: 'text-[var(--text-primary)]',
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
 * Bộ icon nét rỗng lucide-react thống nhất (strokeWidth mặc định 1.6)
 * ============================================================================ */

export const LayoutDashboard = bocLucideIcon(LucideLayoutDashboard, 'LayoutDashboard');
export const Boxes = bocLucideIcon(LucideBoxes, 'Boxes');
export const Monitor = bocLucideIcon(LucideMonitor, 'Monitor');
export const MonitorSmartphone = bocLucideIcon(LucideMonitorSmartphone, 'MonitorSmartphone');
export const Building2 = bocLucideIcon(LucideBuilding2, 'Building2');
export const MapPin = bocLucideIcon(LucideMapPin, 'MapPin');
export const UsersRound = bocLucideIcon(LucideUsersRound, 'UsersRound');
export const ShieldCheck = bocLucideIcon(LucideShieldCheck, 'ShieldCheck');
export const ShieldAlert = bocLucideIcon(LucideShieldAlert, 'ShieldAlert');
export const KeyRound = bocLucideIcon(LucideKeyRound, 'KeyRound');
export const History = bocLucideIcon(LucideHistory, 'History');
export const Settings2 = bocLucideIcon(LucideSettings2, 'Settings2');
export const Cpu = bocLucideIcon(LucideCpu, 'Cpu');
export const HardDrive = bocLucideIcon(LucideHardDrive, 'HardDrive');
export const Network = bocLucideIcon(LucideNetwork, 'Network');
export const Wrench = bocLucideIcon(LucideWrench, 'Wrench');
export const QrCode = bocLucideIcon(LucideQrCode, 'QrCode');
export const FileSpreadsheet = bocLucideIcon(LucideFileSpreadsheet, 'FileSpreadsheet');
export const UserCheck = bocLucideIcon(LucideUserCheck, 'UserCheck');
export const Bell = bocLucideIcon(LucideBell, 'Bell');
export const Search = bocLucideIcon(LucideSearch, 'Search');
export const Plus = bocLucideIcon(LucidePlus, 'Plus');
export const Eye = bocLucideIcon(LucideEye, 'Eye');
export const EyeOff = bocLucideIcon(LucideEyeOff, 'EyeOff');
export const Lock = bocLucideIcon(LucideLock, 'Lock');
export const Unlock = bocLucideIcon(LucideLockOpen, 'Unlock');
export const Moon = bocLucideIcon(LucideMoon, 'Moon');
export const Sun = bocLucideIcon(LucideSun, 'Sun');
export const Contrast = bocLucideIcon(LucideContrast, 'Contrast');
export const PanelLeftClose = bocLucideIcon(LucidePanelLeftClose, 'PanelLeftClose');
export const PanelLeftOpen = bocLucideIcon(LucidePanelLeftOpen, 'PanelLeftOpen');
export const Menu = bocLucideIcon(LucideMenu, 'Menu');
export const X = bocLucideIcon(LucideX, 'X');
export const ChevronRight = bocLucideIcon(LucideChevronRight, 'ChevronRight');
export const ChevronsLeft = bocLucideIcon(LucideChevronsLeft, 'ChevronsLeft');
export const ChevronsRight = bocLucideIcon(LucideChevronsRight, 'ChevronsRight');
export const ChevronsDownUp = bocLucideIcon(LucideChevronsDownUp, 'ChevronsDownUp');
export const ChevronsUpDown = bocLucideIcon(LucideChevronsUpDown, 'ChevronsUpDown');
export const ArrowLeft = bocLucideIcon(LucideArrowLeft, 'ArrowLeft');
export const ArrowRight = bocLucideIcon(LucideArrowRight, 'ArrowRight');
export const ArrowDownUp = bocLucideIcon(LucideArrowDownUp, 'ArrowDownUp');
export const ArrowLeftRight = bocLucideIcon(LucideArrowLeftRight, 'ArrowLeftRight');
export const LogOut = bocLucideIcon(LucideLogOut, 'LogOut');
export const Filter = bocLucideIcon(LucideFilter, 'Filter');
export const Bookmark = bocLucideIcon(LucideBookmark, 'Bookmark');
export const Columns3 = bocLucideIcon(LucideColumns3, 'Columns3');
export const Rows3 = bocLucideIcon(LucideRows3, 'Rows3');
export const SlidersHorizontal = bocLucideIcon(LucideSlidersHorizontal, 'SlidersHorizontal');
export const Table2 = bocLucideIcon(LucideTable2, 'Table2');
export const LayoutGrid = bocLucideIcon(LucideLayoutGrid, 'LayoutGrid');
export const FolderTree = bocLucideIcon(LucideFolderTree, 'FolderTree');
export const Upload = bocLucideIcon(LucideUpload, 'Upload');
export const Download = bocLucideIcon(LucideDownload, 'Download');
export const Printer = bocLucideIcon(LucidePrinter, 'Printer');
export const Edit = bocLucideIcon(LucideSquarePen, 'Edit');
export const Trash2 = bocLucideIcon(LucideTrash2, 'Trash2');
export const Save = bocLucideIcon(LucideSave, 'Save');
export const AlertTriangle = bocLucideIcon(LucideTriangleAlert, 'AlertTriangle');
export const CheckCircle2 = bocLucideIcon(LucideCircleCheck, 'CheckCircle2');
export const XCircle = bocLucideIcon(LucideCircleX, 'XCircle');
export const InfoCircle = bocLucideIcon(LucideInfo, 'InfoCircle');
export const Inbox = bocLucideIcon(LucideInbox, 'Inbox');
export const RefreshCw = bocLucideIcon(LucideRefreshCw, 'RefreshCw');
export const Loader2 = bocLucideIcon(LucideLoaderCircle, 'Loader2');
export const Check = bocLucideIcon(LucideCheck, 'Check');
export const Minus = bocLucideIcon(LucideMinus, 'Minus');
export const Layers = bocLucideIcon(LucideLayers, 'Layers');
export const MapPlan = bocLucideIcon(LucideMap, 'MapPlan');
export const Orbit = bocLucideIcon(LucideOrbit, 'Orbit');
export const Move = bocLucideIcon(LucideMove, 'Move');
export const MoreHorizontal = bocLucideIcon(LucideMoreHorizontal, 'MoreHorizontal');
export const LocateFixed = bocLucideIcon(LucideLocateFixed, 'LocateFixed');
export const Play = bocLucideIcon(LucidePlay, 'Play');
export const Pause = bocLucideIcon(LucidePause, 'Pause');
export const Keyboard = bocLucideIcon(LucideKeyboard, 'Keyboard');
export const Copy = bocLucideIcon(LucideCopy, 'Copy');

import type { ComponentType, ReactNode } from 'react';
import {
  AlertTriangle,
  Boxes,
  Building2,
  FileSpreadsheet,
  HardDrive,
  History,
  IconChimNen,
  Inbox,
  KeyRound,
  Layers,
  MapPin,
  Monitor,
  MonitorSmartphone,
  RefreshCw,
  Settings2,
  ShieldCheck,
  UsersRound,
  type MacIconProps,
} from '@/components/icons/qltsbv-icons';
import { cn } from '@/lib/utils';
import { Button } from './button';

export type EmptyStateTone = 'emerald' | 'blue' | 'amber' | 'red' | 'neutral';

function renderIconMacDinh(tieuDe: string, moTa: string): ReactNode {
  const vanBan = `${tieuDe} ${moTa}`
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();

  if (vanBan.includes('phien')) return <MonitorSmartphone className="h-36 w-36" strokeWidth={1.15} />;
  if (vanBan.includes('phan quyen') || vanBan.includes('cap quyen') || vanBan.includes('quyen')) {
    return <KeyRound className="h-36 w-36" strokeWidth={1.15} />;
  }
  if (vanBan.includes('vai tro')) return <ShieldCheck className="h-36 w-36" strokeWidth={1.15} />;
  if (vanBan.includes('tai khoan') || vanBan.includes('nguoi dung')) {
    return <UsersRound className="h-36 w-36" strokeWidth={1.15} />;
  }
  if (vanBan.includes('nhat ky')) return <History className="h-36 w-36" strokeWidth={1.15} />;
  if (vanBan.includes('cau hinh')) return <Settings2 className="h-36 w-36" strokeWidth={1.15} />;
  if (vanBan.includes('nhom tai san')) return <Layers className="h-36 w-36" strokeWidth={1.15} />;
  if (vanBan.includes('vi tri') || vanBan.includes('phong lam viec')) {
    return <MapPin className="h-36 w-36" strokeWidth={1.15} />;
  }
  if (vanBan.includes('khoa phong') || vanBan.includes('don vi') || vanBan.includes('tang')) {
    return <Building2 className="h-36 w-36" strokeWidth={1.15} />;
  }
  if (vanBan.includes('may tinh')) return <Monitor className="h-36 w-36" strokeWidth={1.15} />;
  if (vanBan.includes('thiet bi')) return <HardDrive className="h-36 w-36" strokeWidth={1.15} />;
  if (vanBan.includes('tai san')) return <Boxes className="h-36 w-36" strokeWidth={1.15} />;
  if (vanBan.includes('excel') || vanBan.includes('bao cao')) {
    return <FileSpreadsheet className="h-36 w-36" strokeWidth={1.15} />;
  }
  return <Inbox className="h-36 w-36" strokeWidth={1.15} />;
}

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'animate-pulse rounded-[var(--radius-8)] bg-[var(--bg-subtle)]',
        className,
      )}
      aria-hidden="true"
    />
  );
}

export function EmptyState({
  tieuDe,
  moTa,
  hanhDong,
  bieuTuong: BieuTuong,
  tone = 'emerald',
}: {
  tieuDe: string;
  moTa: string;
  hanhDong?: ReactNode;
  bieuTuong?: ComponentType<MacIconProps>;
  tone?: EmptyStateTone;
}) {
  return (
    <div className="mac-card relative flex min-h-[180px] flex-col items-center justify-center overflow-hidden px-6 py-12 text-center">
      <IconChimNen
        tone={tone}
        className="-bottom-6 -right-3 opacity-[0.07] dark:opacity-[0.09]"
      >
        {BieuTuong ? (
          <BieuTuong className="h-36 w-36" strokeWidth={1.15} />
        ) : (
          renderIconMacDinh(tieuDe, moTa)
        )}
      </IconChimNen>
      <div className="relative z-10 flex flex-col items-center">
        <p className="text-sm font-semibold text-[var(--text-primary)]">{tieuDe}</p>
        <p className="mt-1 max-w-md text-xs text-[var(--text-secondary)]">{moTa}</p>
        {hanhDong ? <div className="mt-4">{hanhDong}</div> : null}
      </div>
    </div>
  );
}

export function ErrorState({
  tieuDe = 'Lỗi tải dữ liệu',
  thongDiep,
  onThuLai,
}: {
  tieuDe?: string;
  thongDiep: string;
  onThuLai?: () => void;
}) {
  return (
    <div
      role="alert"
      className="relative flex flex-col items-start justify-between gap-4 overflow-hidden rounded-[var(--radius-12)] bg-[var(--error-soft)] p-5 sm:flex-row sm:items-center"
    >
      <IconChimNen tone="red" className="-bottom-5 -right-2 opacity-[0.09] dark:opacity-[0.12]">
        <AlertTriangle className="h-24 w-24" strokeWidth={1.15} />
      </IconChimNen>
      <div className="relative z-10 min-w-0">
        <p className="text-sm font-semibold text-[var(--text-primary)]">{tieuDe}</p>
        <p className="mt-0.5 text-xs text-[var(--text-secondary)]">{thongDiep}</p>
      </div>
      {onThuLai ? (
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="relative z-10 shrink-0"
          onClick={onThuLai}
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Thử lại
        </Button>
      ) : null}
    </div>
  );
}

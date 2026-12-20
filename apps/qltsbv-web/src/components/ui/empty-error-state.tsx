import type { ComponentType, ReactNode } from 'react';
import {
  AlertTriangle,
  IconChimNen,
  type MacIconProps,
} from '@/components/icons/qltsbv-icons';
import { cn } from '@/lib/utils';
import { Button } from './button';
import { EmptyStateDoodle, type LoaiDoodleEmptyState } from './empty-state-doodles';
import { RefreshSpinIcon } from './refresh-spin-icon';

export type EmptyStateTone = 'emerald' | 'blue' | 'amber' | 'red' | 'neutral';

function chuanHoaVanBan(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
}

function chonLoaiDoodle(tieuDe: string, moTa: string): LoaiDoodleEmptyState {
  const tieuDeNorm = chuanHoaVanBan(tieuDe);
  const moTaNorm = chuanHoaVanBan(moTa);
  const vanBan = `${tieuDeNorm} ${moTaNorm}`;

  const laKetQuaLoc =
    tieuDeNorm.includes('khong tim thay') ||
    tieuDeNorm.includes('khop') ||
    tieuDeNorm.includes('phu hop') ||
    moTaNorm.includes('bo loc') ||
    moTaNorm.includes('tu khoa');

  if (laKetQuaLoc) return 'tim-kiem';
  if (vanBan.includes('phien') || vanBan.includes('may tinh')) return 'may-tinh';
  if (
    vanBan.includes('phan quyen') ||
    vanBan.includes('cap quyen') ||
    vanBan.includes('vai tro') ||
    vanBan.includes('quyen')
  ) {
    return 'bao-mat';
  }
  if (vanBan.includes('tai khoan') || vanBan.includes('nguoi dung')) return 'nguoi-dung';
  if (
    vanBan.includes('khoa phong') ||
    vanBan.includes('don vi') ||
    vanBan.includes('vi tri') ||
    vanBan.includes('phong lam viec') ||
    vanBan.includes('tang') ||
    vanBan.includes('so do')
  ) {
    return 'toa-nha';
  }
  if (vanBan.includes('nhat ky') || vanBan.includes('cau hinh')) return 'nhat-ky';
  return 'thiet-bi';
}

export function Skeleton({
  className,
  treHienThi = true,
}: {
  className?: string;
  /** Trì hoãn hiện 160ms mặc định để tránh chớp khung xám khi API phản hồi nhanh */
  treHienThi?: boolean;
}) {
  return (
    <div
      data-skeleton="true"
      className={cn(
        treHienThi ? 'mac-skeleton' : 'mac-skeleton-instant',
        'rounded-[var(--radius-8)] bg-[var(--bg-subtle)]',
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
  className,
}: {
  tieuDe: string;
  moTa: string;
  hanhDong?: ReactNode;
  /** Giữ tương thích chữ ký cũ với các trang gọi EmptyState */
  bieuTuong?: ComponentType<MacIconProps>;
  tone?: EmptyStateTone;
  className?: string;
}) {
  const loaiDoodle = chonLoaiDoodle(tieuDe, moTa);
  // Bỏ .mac-card khi người gọi dùng nền trong suốt / nền trắng --bg-canvas để tránh
  // override --bg-control: var(--bg-control-surface) (#FFFFFF) làm nút outline bị trắng trên nền trắng.
  const laNenTrongSuot = Boolean(
    className && /(?:^|\s)!?bg-(?:transparent|\[var\(--bg-canvas\)\])!?(?:\s|$)/.test(className),
  );

  return (
    <div
      className={cn(
        !laNenTrongSuot && 'mac-card',
        'mac-empty-enter relative flex min-h-[340px] flex-1 flex-col items-center justify-center overflow-hidden px-6 py-12 text-center sm:min-h-[380px]',
        className,
      )}
    >
      <div className="relative z-10 flex flex-col items-center">
        <div className="mb-4 flex items-center justify-center">
          <EmptyStateDoodle loai={loaiDoodle} />
        </div>

        <p className="max-w-full text-[15px] font-semibold tracking-[-0.014em] text-[var(--text-primary)] text-balance [overflow-wrap:anywhere]">
          {tieuDe}
        </p>
        <p className="mt-1.5 max-w-[360px] text-[13px] leading-relaxed text-[var(--text-primary)] text-pretty [overflow-wrap:anywhere]">
          {moTa}
        </p>
        {hanhDong ? (
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2">{hanhDong}</div>
        ) : null}
      </div>
    </div>
  );
}

export function ErrorState({
  tieuDe = 'Không thể tải dữ liệu',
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
      className="mac-content-reveal relative flex flex-col items-start justify-between gap-4 overflow-hidden rounded-[var(--radius-12)] bg-[var(--error-soft)] p-5 sm:flex-row sm:items-center"
    >
      <IconChimNen tone="red" className="-bottom-5 -right-2 opacity-[0.09] dark:opacity-[0.12]">
        <AlertTriangle className="h-24 w-24" strokeWidth={1.15} />
      </IconChimNen>
      <div className="relative z-10 min-w-0">
        <p className="text-sm font-semibold text-[var(--text-primary)] [overflow-wrap:anywhere]">{tieuDe}</p>
        <p className="mt-0.5 text-xs text-[var(--text-primary)] [overflow-wrap:anywhere]">{thongDiep}</p>
      </div>
      {onThuLai ? (
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="relative z-10 shrink-0"
          onClick={onThuLai}
        >
          <RefreshSpinIcon className="h-3.5 w-3.5" />
          Thử lại
        </Button>
      ) : null}
    </div>
  );
}

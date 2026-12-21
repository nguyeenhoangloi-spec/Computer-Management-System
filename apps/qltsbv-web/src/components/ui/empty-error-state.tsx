import type { ComponentType, ReactNode } from 'react';
import type { MacIconProps } from '@/components/icons/qltsbv-icons';
import { cn } from '@/lib/utils';
import { AnhMinhHoaLoi } from './anh-minh-hoa-loi';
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
        'mac-empty-enter relative flex min-h-[var(--empty-min-h)] flex-1 flex-col items-center justify-center overflow-hidden px-6 py-12 text-center sm:min-h-[var(--empty-min-h-sm)]',
        className,
      )}
    >
      <div className="relative z-[var(--z-sticky)] flex flex-col items-center">
        <div className="mb-4 flex items-center justify-center">
          <EmptyStateDoodle loai={loaiDoodle} />
        </div>

        <p className="max-w-full text-[length:var(--text-subheading)] font-semibold tracking-[-0.014em] text-[var(--text-primary)] text-balance [overflow-wrap:anywhere]">
          {tieuDe}
        </p>
        <p className="mt-1.5 max-w-[var(--empty-desc-max-w)] whitespace-pre-line text-[length:var(--text-label)] font-normal leading-relaxed text-[var(--text-primary)] opacity-80 text-pretty [overflow-wrap:anywhere]">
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
  tieuDe = 'Chưa thể tải dữ liệu',
  thongDiep,
  huongDan,
  onThuLai,
}: {
  tieuDe?: string;
  thongDiep: string;
  huongDan?: string;
  onThuLai?: () => void;
}) {
  return (
    <div
      role="alert"
      className="mac-content-reveal flex flex-col items-stretch justify-between gap-4 rounded-[var(--radius-12)] bg-[var(--error-soft)] px-4 py-4 sm:flex-row sm:items-center sm:px-5 sm:py-4"
    >
      <div className="flex min-w-0 items-center gap-3.5 sm:gap-4">
        <AnhMinhHoaLoi
          loai="loi-tai-du-lieu"
          className="h-auto w-[76px] shrink-0 sm:w-[96px]"
        />
        <div className="min-w-0 space-y-1">
          <p className="text-[length:var(--text-subheading)] font-semibold leading-snug tracking-[-0.012em] text-[var(--text-primary)] text-balance [overflow-wrap:anywhere]">
            {tieuDe}
          </p>
          <p className="whitespace-pre-line text-[length:var(--text-label)] font-normal leading-relaxed text-[var(--text-primary)] opacity-80 text-pretty [overflow-wrap:anywhere]">
            {thongDiep}
          </p>
          {huongDan ? (
            <p className="whitespace-pre-line text-[length:var(--text-label)] font-normal leading-relaxed text-[var(--text-primary)] opacity-70 text-pretty [overflow-wrap:anywhere]">
              {huongDan}
            </p>
          ) : null}
        </div>
      </div>
      {onThuLai ? (
        <Button
          type="button"
          variant="control"
          size="sm"
          className="shrink-0 self-end sm:self-center"
          onClick={onThuLai}
        >
          <RefreshSpinIcon className="h-[var(--icon-sm)] w-[var(--icon-sm)]" />
          Thử lại
        </Button>
      ) : null}
    </div>
  );
}

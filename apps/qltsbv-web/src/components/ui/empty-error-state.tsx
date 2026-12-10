import Image from 'next/image';
import type { ComponentType, ReactNode } from 'react';
import {
  AlertTriangle,
  IconChimNen,
  Inbox,
  RefreshCw,
  Search,
  type MacIconProps,
} from '@/components/icons/qltsbv-icons';
import { cn } from '@/lib/utils';
import { Button } from './button';

export type EmptyStateTone = 'emerald' | 'blue' | 'amber' | 'red' | 'neutral';

type EmptyStateAsset = {
  src: string;
  coBeNenSan: boolean;
  laKetQuaLoc: boolean;
};

const TONE_GLOW_CLASS: Record<EmptyStateTone, string> = {
  emerald: 'bg-[radial-gradient(circle,var(--bg-subtle-hover)_0%,transparent_70%)]',
  blue: 'bg-[radial-gradient(circle,var(--bg-subtle-hover)_0%,transparent_70%)]',
  amber: 'bg-[radial-gradient(circle,var(--warning-soft)_0%,transparent_70%)]',
  red: 'bg-[radial-gradient(circle,var(--error-soft)_0%,transparent_70%)]',
  neutral: 'bg-[radial-gradient(circle,var(--bg-subtle-hover)_0%,transparent_70%)]',
};

const TONE_ICON_CLASS: Record<EmptyStateTone, string> = {
  emerald: 'text-[var(--text-secondary)]',
  blue: 'text-[var(--text-secondary)]',
  amber: 'text-[var(--warning)]',
  red: 'text-[var(--error)]',
  neutral: 'text-[var(--text-secondary)]',
};

const TONE_ORB_CLASS: Record<EmptyStateTone, string> = {
  emerald: 'bg-[var(--text-muted)]',
  blue: 'bg-[var(--text-muted)]',
  amber: 'bg-[var(--warning)]',
  red: 'bg-[var(--error)]',
  neutral: 'bg-[var(--text-muted)]',
};

function chonAssetEmptyState(tieuDe: string, moTa: string): EmptyStateAsset {
  const vanBan = `${tieuDe} ${moTa}`
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();

  const laKetQuaLoc =
    vanBan.includes('bo loc') ||
    vanBan.includes('khop') ||
    vanBan.includes('phu hop') ||
    vanBan.includes('tu khoa') ||
    vanBan.includes('tim kiem') ||
    vanBan.includes('khong tim thay');

  if (vanBan.includes('phien') || vanBan.includes('may tinh')) {
    return {
      src: '/brand/icons/apple-device-mac-pc.svg',
      coBeNenSan: false,
      laKetQuaLoc,
    };
  }
  if (
    vanBan.includes('phan quyen') ||
    vanBan.includes('cap quyen') ||
    vanBan.includes('vai tro') ||
    vanBan.includes('quyen')
  ) {
    return {
      src: '/brand/icons/bvdnc-thanh-tra.svg',
      coBeNenSan: true,
      laKetQuaLoc,
    };
  }
  if (vanBan.includes('tai khoan') || vanBan.includes('nguoi dung')) {
    return {
      src: '/brand/icons/bvdnc-cskh.svg',
      coBeNenSan: true,
      laKetQuaLoc,
    };
  }
  if (vanBan.includes('nhat ky') || vanBan.includes('excel') || vanBan.includes('bao cao')) {
    return {
      src: '/brand/icons/bvdnc-ke-hoach.svg',
      coBeNenSan: true,
      laKetQuaLoc,
    };
  }
  if (vanBan.includes('vi tri') || vanBan.includes('phong lam viec')) {
    return {
      src: '/brand/icons/bvdnc-hanh-chinh.svg',
      coBeNenSan: true,
      laKetQuaLoc,
    };
  }
  if (
    vanBan.includes('khoa phong') ||
    vanBan.includes('don vi') ||
    vanBan.includes('tang') ||
    vanBan.includes('so do')
  ) {
    return {
      src: '/brand/icons/bvdnc-toa-nha.svg',
      coBeNenSan: true,
      laKetQuaLoc,
    };
  }
  if (vanBan.includes('thiet bi')) {
    return {
      src: '/brand/icons/bvdnc-cntt.svg',
      coBeNenSan: true,
      laKetQuaLoc,
    };
  }
  if (
    vanBan.includes('tai san') ||
    vanBan.includes('nhom tai san') ||
    vanBan.includes('cau hinh')
  ) {
    return {
      src: '/brand/icons/bvdnc-thiet-bi.svg',
      coBeNenSan: true,
      laKetQuaLoc,
    };
  }

  return {
    src: '/brand/icons/apple-device-mac-pc.svg',
    coBeNenSan: false,
    laKetQuaLoc,
  };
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
  className,
}: {
  tieuDe: string;
  moTa: string;
  hanhDong?: ReactNode;
  bieuTuong?: ComponentType<MacIconProps>;
  tone?: EmptyStateTone;
  className?: string;
}) {
  const asset = chonAssetEmptyState(tieuDe, moTa);

  return (
    <div
      className={cn(
        'mac-card mac-empty-enter relative flex min-h-[340px] flex-1 flex-col items-center justify-center overflow-hidden px-6 py-12 text-center sm:min-h-[380px]',
        className,
      )}
    >
      <div className="relative z-10 flex flex-col items-center">
        {/* Cụm biểu tượng Apple 3D nhiều lớp căn giữa — không viền, tách lớp bằng ánh sáng & chiều sâu */}
        <div
          className="mac-empty-stage relative mb-6 flex h-32 w-40 items-center justify-center select-none"
          aria-hidden="true"
        >
          {/* Vầng sáng mềm trung tâm */}
          <span
            className={cn(
              'pointer-events-none absolute left-1/2 top-1/2 h-36 w-36 -translate-x-1/2 -translate-y-1/2 rounded-full blur-2xl opacity-85 dark:opacity-95',
              TONE_GLOW_CLASS[tone],
            )}
          />

          {/* Hai thẻ nền xòe nhẹ phía sau tạo chiều sâu không gian */}
          <span className="mac-empty-tile-left pointer-events-none absolute left-4 top-6 flex h-16 w-14 flex-col justify-center gap-1.5 rounded-[16px] bg-[var(--bg-inset)] px-2.5 opacity-80 shadow-[var(--shadow-subtle)] dark:bg-[#343438] dark:opacity-75">
            <span className="h-1.5 w-7 rounded-full bg-[var(--bg-subtle-hover)]" />
            <span className="h-1.5 w-5 rounded-full bg-[var(--bg-subtle)]" />
            <span className="h-1.5 w-6 rounded-full bg-[var(--bg-subtle)]" />
          </span>
          <span className="mac-empty-tile-right pointer-events-none absolute right-4 top-6 flex h-16 w-14 flex-col justify-center gap-1.5 rounded-[16px] bg-[var(--bg-inset)] px-2.5 opacity-80 shadow-[var(--shadow-subtle)] dark:bg-[#343438] dark:opacity-75">
            <span className={cn('h-2 w-2 rounded-full opacity-55', TONE_ORB_CLASS[tone])} />
            <span className="h-1.5 w-6 rounded-full bg-[var(--bg-subtle-hover)]" />
            <span className="h-1.5 w-4 rounded-full bg-[var(--bg-subtle)]" />
          </span>

          {/* Biểu tượng chính Apple 3D */}
          <div className="mac-empty-hero relative z-10 flex items-center justify-center">
            {asset.coBeNenSan ? (
              <Image
                src={asset.src}
                alt=""
                width={104}
                height={104}
                loading="eager"
                unoptimized
                className="h-[104px] w-[104px] object-contain drop-shadow-[0_12px_24px_rgba(0,0,0,0.12)] dark:drop-shadow-[0_16px_28px_rgba(0,0,0,0.52)]"
              />
            ) : (
              <div className="relative flex h-[92px] w-[92px] items-center justify-center rounded-[26px] bg-[var(--bg-inset)] shadow-[var(--shadow-glass)] dark:bg-[linear-gradient(155deg,#3d3d42_0%,#303034_100%)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.13),0_16px_30px_-8px_rgba(0,0,0,0.58)]">
                <span className="pointer-events-none absolute bottom-3 h-2 w-12 rounded-full bg-black/10 blur-[3px] dark:bg-black/50" />
                <Image
                  src={asset.src}
                  alt=""
                  width={74}
                  height={74}
                  loading="eager"
                  unoptimized
                  className="relative h-[74px] w-[74px] object-contain"
                />
              </div>
            )}
          </div>

          {/* Huy hiệu kính nổi góc dưới phải */}
          <span
            className={cn(
              'mac-empty-badge absolute bottom-2 right-6 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-[var(--bg-inset)] shadow-[var(--shadow-glass)] dark:bg-[#44444a] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_10px_22px_-4px_rgba(0,0,0,0.62)]',
              TONE_ICON_CLASS[tone],
            )}
          >
            {asset.laKetQuaLoc ? (
              <Search className="h-[17px] w-[17px]" strokeWidth={2.15} />
            ) : BieuTuong ? (
              <BieuTuong className="h-[17px] w-[17px]" strokeWidth={2} />
            ) : (
              <Inbox className="h-[17px] w-[17px]" strokeWidth={2} />
            )}
          </span>
        </div>

        <p className="text-[15px] font-semibold tracking-[-0.014em] text-[var(--text-primary)] text-balance">
          {tieuDe}
        </p>
        <p className="mt-1.5 max-w-[360px] text-[13px] leading-relaxed text-[var(--text-secondary)] text-pretty">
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

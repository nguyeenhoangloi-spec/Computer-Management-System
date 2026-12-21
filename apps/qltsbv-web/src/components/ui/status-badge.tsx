import {
  NHAN_TRANG_THAI_TAI_SAN,
  TRANG_THAI_TAI_SAN,
  type TrangThaiTaiSan,
} from '@qltsbv/types';
import { cn } from '@/lib/utils';

/** Token màu chấm trạng thái theo đơn vị/khoa (thích ứng tự động Light / Dark) */
export function layMauTrangThaiDonVi(donVi: {
  tongMayTinh: number;
  dangSuaChua: number;
  huHong: number;
}): string {
  if (donVi.tongMayTinh === 0) return 'var(--status-dot-idle)';
  if (donVi.huHong > 0) return 'var(--status-dot-error)';
  if (donVi.dangSuaChua > 0) return 'var(--status-dot-warning)';
  return 'var(--status-dot-ok)';
}

/** Token màu chấm trạng thái theo thiết bị/máy tính (thích ứng tự động Light / Dark) */
export function layMauTrangThaiMay(trangThai: TrangThaiTaiSan): string {
  if (trangThai === TRANG_THAI_TAI_SAN.HU_HONG) return 'var(--status-dot-error)';
  if (trangThai === TRANG_THAI_TAI_SAN.DANG_SUA_CHUA) return 'var(--status-dot-warning)';
  if (trangThai === TRANG_THAI_TAI_SAN.DANG_SU_DUNG) return 'var(--status-dot-ok)';
  return 'var(--status-dot-idle)';
}

export function StatusDot({
  color,
  className,
}: {
  color: string;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn('inline-block h-1.5 w-1.5 shrink-0 rounded-[var(--radius-pill)]', className)}
      style={{ backgroundColor: color }}
    />
  );
}

const STYLE_BY_STATUS: Record<TrangThaiTaiSan, { bg: string; text: string; dot: string }> = {
  DANG_SU_DUNG: {
    bg: 'bg-[var(--success-soft)]',
    text: 'text-[var(--success)]',
    dot: 'bg-[var(--success)]',
  },
  DU_PHONG: {
    bg: 'bg-[var(--info-soft)]',
    text: 'text-[var(--info)]',
    dot: 'bg-[var(--info)]',
  },
  DANG_SUA_CHUA: {
    bg: 'bg-[var(--warning-soft)]',
    text: 'text-[var(--warning)]',
    dot: 'bg-[var(--warning)]',
  },
  DANG_BAO_TRI: {
    bg: 'bg-[var(--primary-soft)]',
    text: 'text-[var(--primary)]',
    dot: 'bg-[var(--primary)]',
  },
  HU_HONG: {
    bg: 'bg-[var(--error-soft)]',
    text: 'text-[var(--error)]',
    dot: 'bg-[var(--error)]',
  },
  CHO_THANH_LY: {
    bg: 'bg-[var(--bg-subtle)]',
    text: 'text-[var(--text-primary)]',
    dot: 'bg-[var(--text-primary)]',
  },
  DA_THANH_LY: {
    bg: 'bg-[var(--bg-subtle)]',
    text: 'text-[var(--text-primary)]',
    dot: 'bg-[var(--text-primary)]',
  },
  DA_THU_HOI: {
    bg: 'bg-[var(--bg-subtle)]',
    text: 'text-[var(--text-primary)]',
    dot: 'bg-[var(--text-primary)]',
  },
};

export function StatusBadge({
  trangThai,
  className,
}: {
  trangThai: TrangThaiTaiSan;
  className?: string;
}) {
  const style = STYLE_BY_STATUS[trangThai] ?? STYLE_BY_STATUS.DU_PHONG;
  const nhan = NHAN_TRANG_THAI_TAI_SAN[trangThai] ?? trangThai;

  return (
    <span
      className={cn(
        'nhan-trang-thai-in inline-flex shrink-0 items-center rounded-[var(--radius-pill)] px-2.5 py-0.5 text-[length:var(--text-caption)] font-medium whitespace-nowrap',
        style.bg,
        style.text,
        className,
      )}
    >
      {nhan}
    </span>
  );
}

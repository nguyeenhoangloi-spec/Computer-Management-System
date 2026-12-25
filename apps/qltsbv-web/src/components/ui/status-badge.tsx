import type { ComponentType, SVGProps } from 'react';
import {
  NHAN_TRANG_THAI_TAI_SAN,
  TRANG_THAI_TAI_SAN,
  type TrangThaiTaiSan,
} from '@qltsbv/types';
import {
  CheckCircle2,
  CircleMinus,
  Clock,
  InfoCircle,
  Wrench,
  XCircle,
} from '@/components/icons/qltsbv-icons';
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

const ICON_BY_STATUS: Record<
  TrangThaiTaiSan,
  { Icon: ComponentType<SVGProps<SVGSVGElement> & { strokeWidth?: number }>; iconOpacity?: string }
> = {
  DANG_SU_DUNG: { Icon: CheckCircle2 },
  DU_PHONG: { Icon: InfoCircle },
  DANG_SUA_CHUA: { Icon: Wrench },
  DANG_BAO_TRI: { Icon: Wrench },
  HU_HONG: { Icon: XCircle },
  CHO_THANH_LY: { Icon: Clock, iconOpacity: 'opacity-75' },
  DA_THANH_LY: { Icon: CircleMinus, iconOpacity: 'opacity-65' },
  DA_THU_HOI: { Icon: CircleMinus, iconOpacity: 'opacity-65' },
};

export function CompactStatusIcon({
  icon: Icon,
  nhan,
  toneClass,
  iconClassName,
  className,
}: {
  icon: ComponentType<SVGProps<SVGSVGElement> & { strokeWidth?: number }>;
  nhan: string;
  toneClass: string;
  iconClassName?: string;
  className?: string;
}) {
  return (
    <span
      role="img"
      aria-label={`Trạng thái: ${nhan}`}
      title={nhan}
      className={cn(
        'inline-flex h-5 w-5 shrink-0 items-center justify-center',
        toneClass,
        className,
      )}
    >
      <Icon
        className={cn('h-[16px] w-[16px]', iconClassName)}
        strokeWidth={2}
        aria-hidden="true"
      />
    </span>
  );
}

export function StatusIcon({
  trangThai,
  className,
}: {
  trangThai: TrangThaiTaiSan;
  className?: string;
}) {
  const style = STYLE_BY_STATUS[trangThai] ?? STYLE_BY_STATUS.DU_PHONG;
  const spec = ICON_BY_STATUS[trangThai] ?? ICON_BY_STATUS.DU_PHONG;
  const nhan = NHAN_TRANG_THAI_TAI_SAN[trangThai] ?? trangThai;

  return (
    <CompactStatusIcon
      icon={spec.Icon}
      nhan={nhan}
      toneClass={style.text}
      iconClassName={spec.iconOpacity}
      className={className}
    />
  );
}

const BADGE_FILL_BY_STATUS: Record<TrangThaiTaiSan, string> = {
  DANG_SU_DUNG: 'var(--primary-solid)',
  DU_PHONG: 'var(--info)',
  DANG_SUA_CHUA: 'var(--warning)',
  DANG_BAO_TRI: 'var(--primary)',
  HU_HONG: 'var(--error-solid)',
  CHO_THANH_LY: 'var(--apple-gray-1)',
  DA_THANH_LY: 'var(--apple-gray-1)',
  DA_THU_HOI: 'var(--apple-gray-1)',
};

/**
 * Biểu tượng màn hình máy tính kèm huy hiệu trạng thái góc dưới phải (thích ứng tự động Light / Dark).
 */
export function ComputerStatusIcon({
  trangThai,
  className,
  ariaHidden = false,
}: {
  trangThai: TrangThaiTaiSan;
  className?: string;
  /** Ẩn khỏi trình đọc màn hình khi đi kèm StatusBadge chữ ngay bên cạnh để tránh đọc lặp */
  ariaHidden?: boolean;
}) {
  const nhan = NHAN_TRANG_THAI_TAI_SAN[trangThai] ?? trangThai;
  const badgeFill = BADGE_FILL_BY_STATUS[trangThai] ?? 'var(--apple-gray-1)';

  return (
    <span
      role={ariaHidden ? undefined : 'img'}
      aria-label={ariaHidden ? undefined : `Trạng thái máy tính: ${nhan}`}
      aria-hidden={ariaHidden || undefined}
      title={ariaHidden ? undefined : nhan}
      className={cn(
        'inline-flex h-10 w-10 shrink-0 items-center justify-center text-[var(--text-primary)]',
        className,
      )}
    >
      <svg
        viewBox="0 0 36 36"
        fill="none"
        className="h-full w-full"
        aria-hidden="true"
      >
        {/* Viền màn hình & chân đế đôi nguyên bản hình học `may-tinh.svg`, hở góc dưới phải cho huy hiệu trạng thái */}
        <path
          d="M19.8 22.8H5.1a2.8 2.8 0 0 1-2.8-2.8V7.5a2.8 2.8 0 0 1 2.8-2.8h24a2.8 2.8 0 0 1 2.8 2.8v8.1M15.2 23v6.1m4.1-6.1v6.1m-8.4.3h10.3"
          stroke="currentColor"
          strokeOpacity="0.78"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Huy hiệu trạng thái đặc góc dưới phải */}
        <circle cx="28.4" cy="23.1" r="6.3" fill={badgeFill} />
        {trangThai === TRANG_THAI_TAI_SAN.DANG_SU_DUNG ? (
          <path
            d="m25.6 23.25 1.87 1.85 3.64-4.04"
            stroke="#ffffff"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ) : trangThai === TRANG_THAI_TAI_SAN.HU_HONG ? (
          <path
            d="M26.2 20.9L30.6 25.3M30.6 20.9L26.2 25.3"
            stroke="#ffffff"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        ) : trangThai === TRANG_THAI_TAI_SAN.DANG_SUA_CHUA ||
          trangThai === TRANG_THAI_TAI_SAN.DANG_BAO_TRI ? (
          <>
            <path
              d="M28.4 20.1V23.3"
              stroke="#ffffff"
              strokeWidth="1.9"
              strokeLinecap="round"
            />
            <circle cx="28.4" cy="25.8" r="1.0" fill="#ffffff" />
          </>
        ) : trangThai === TRANG_THAI_TAI_SAN.DU_PHONG ? (
          <>
            <circle cx="28.4" cy="20.5" r="0.95" fill="#ffffff" />
            <path
              d="M28.4 22.8V25.9"
              stroke="#ffffff"
              strokeWidth="1.85"
              strokeLinecap="round"
            />
          </>
        ) : trangThai === TRANG_THAI_TAI_SAN.CHO_THANH_LY ? (
          <path
            d="M28.4 20.5V23.2L30.3 24.3"
            stroke="#ffffff"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ) : (
          <path
            d="M25.8 23.1H31.0"
            stroke="#ffffff"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
        )}
      </svg>
    </span>
  );
}

/**
 * Biểu tượng tòa nhà bệnh viện kèm ghim vị trí màu thương hiệu ở góc dưới phải (đồng bộ nét với ComputerStatusIcon).
 */
export function LocationHospitalIcon({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'inline-flex h-11 w-11 shrink-0 items-center justify-center text-[var(--text-primary)]',
        className,
      )}
    >
      <svg
        viewBox="0 0 40 40"
        fill="none"
        className="h-full w-full"
        aria-hidden="true"
      >
        {/* Thân tòa nhà trung tâm + cánh trái/phải hở góc dưới phải cho ghim vị trí */}
        <path
          d="M11 30.5V7.8A2.3 2.3 0 0 1 13.3 5.5H24.7A2.3 2.3 0 0 1 27 7.8V19.6"
          stroke="currentColor"
          strokeOpacity="0.72"
          strokeWidth="2.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M11 13H5.5A2 2 0 0 0 3.5 15V28.5A2 2 0 0 0 5.5 30.5H23.6"
          stroke="currentColor"
          strokeOpacity="0.72"
          strokeWidth="2.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M27 13H32.5A2 2 0 0 1 34.5 15V19.2"
          stroke="currentColor"
          strokeOpacity="0.72"
          strokeWidth="2.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Dấu cộng y tế giữa tòa nhà */}
        <path
          d="M19 9.5V15.3M16.1 12.4H21.9"
          stroke="currentColor"
          strokeOpacity="0.72"
          strokeWidth="2.3"
          strokeLinecap="round"
        />
        {/* Cửa vòm chính */}
        <path
          d="M16.2 30.5V23.8A2.8 2.8 0 0 1 21.8 23.8V30.5"
          stroke="currentColor"
          strokeOpacity="0.72"
          strokeWidth="2.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Cửa sổ hai cánh */}
        <path
          d="M7.3 17.2V19.6M7.3 23.6V26.0M30.8 17.0V18.8"
          stroke="currentColor"
          strokeOpacity="0.72"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        {/* Ghim vị trí màu xanh thương hiệu góc dưới phải */}
        <path
          d="M31.3 20.6C28.0 20.6 25.4 23.2 25.4 26.5C25.4 30.5 29.9 34.9 30.8 35.8C31.1 36.1 31.5 36.1 31.8 35.8C32.7 34.9 37.2 30.5 37.2 26.5C37.2 23.2 34.6 20.6 31.3 20.6Z"
          fill="var(--primary-solid)"
        />
        <circle cx="31.3" cy="26.4" r="2.3" fill="#ffffff" />
      </svg>
    </span>
  );
}

/**
 * Biểu tượng vai trò Hệ thống: khiên trung tính kết hợp dấu tích xanh thương hiệu.
 */
export function RoleSystemIcon({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'inline-flex h-7 w-7 shrink-0 items-center justify-center text-[var(--text-primary)]',
        className,
      )}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className="h-full w-full"
        aria-hidden="true"
      >
        <path
          d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"
          stroke="currentColor"
          strokeOpacity="0.78"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="m9 12 2 2 4-4"
          stroke="var(--primary)"
          strokeWidth="2.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

/**
 * Biểu tượng vai trò Tùy chỉnh: dáng người trung tính kết hợp bánh răng xanh thương hiệu góc dưới phải.
 */
export function RoleCustomIcon({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'inline-flex h-7 w-7 shrink-0 items-center justify-center text-[var(--text-primary)]',
        className,
      )}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className="h-full w-full"
        aria-hidden="true"
      >
        <circle
          cx="10"
          cy="7.5"
          r="4.5"
          stroke="currentColor"
          strokeOpacity="0.78"
          strokeWidth="1.9"
        />
        <path
          d="M2.5 20.5a7.5 7.5 0 0 1 8.8-7.4"
          stroke="currentColor"
          strokeOpacity="0.78"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <g
          transform="translate(11.3 11.4) scale(0.54)"
          stroke="var(--primary)"
          strokeWidth="3.35"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915" />
          <circle cx="12" cy="12" r="3" />
        </g>
      </svg>
    </span>
  );
}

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
        'nhan-trang-thai-in inline-flex shrink-0 items-center rounded-[var(--radius-pill)] px-2.5 py-0.5 text-[length:var(--text-caption)] font-normal whitespace-nowrap',
        style.bg,
        style.text,
        className,
      )}
    >
      {nhan}
    </span>
  );
}

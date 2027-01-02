'use client';

import type {
  ChiSoZabbixTongQuan,
  TrangThaiHostZabbix,
  TrangThaiKetNoiZabbix,
  ZabbixDiskItem,
  ZabbixHostItem,
  ZabbixSuCoItem,
  ZabbixTagItem,
} from '@qltsbv/types';
import type { ReactNode } from 'react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { dinhDangSo } from '@/lib/format';
import { cn } from '@/lib/utils';

export type MucDoSuCo = ZabbixSuCoItem['mucDo'];

export const ZBX_TIMEZONE = 'Asia/Ho_Chi_Minh';
export const LED_SEGMENT_COUNT = 16;

export const DISK_COLUMNS: ReadonlyArray<{ ma: string; nhan: string }> = [
  { ma: 'C', nhan: 'Ổ đĩa C' },
  { ma: 'D', nhan: 'Ổ đĩa D' },
  { ma: 'E', nhan: 'Ổ đĩa E' },
];

export const SEVERITY_TILES: ReadonlyArray<{
  mucDo: MucDoSuCo;
  key: keyof ChiSoZabbixTongQuan['suCoTheoMucDo'];
  nhan: string;
  bgVar: string;
}> = [
  { mucDo: 5, key: '5', nhan: 'Nghiêm trọng', bgVar: 'var(--zbx-sev-5)' },
  { mucDo: 4, key: '4', nhan: 'Cao', bgVar: 'var(--zbx-sev-4)' },
  { mucDo: 3, key: '3', nhan: 'Trung bình', bgVar: 'var(--zbx-sev-3)' },
  { mucDo: 2, key: '2', nhan: 'Cảnh báo', bgVar: 'var(--zbx-sev-2)' },
  { mucDo: 1, key: '1', nhan: 'Thông tin', bgVar: 'var(--zbx-sev-1)' },
  { mucDo: 0, key: '0', nhan: 'Chưa phân loại', bgVar: 'var(--zbx-sev-0)' },
];

const DECIMAL_2_FMT = new Intl.NumberFormat('vi-VN', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const DECIMAL_1_FMT = new Intl.NumberFormat('vi-VN', {
  maximumFractionDigits: 1,
});

export const ZBX_CLOCK_FMT = new Intl.DateTimeFormat('en-GB', {
  timeZone: ZBX_TIMEZONE,
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
});

export const ZBX_DATE_LONG_FMT = new Intl.DateTimeFormat('vi-VN', {
  timeZone: ZBX_TIMEZONE,
  weekday: 'short',
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
});

const ZBX_DATETIME_PARTS_FMT = new Intl.DateTimeFormat('en-GB', {
  timeZone: ZBX_TIMEZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hour12: false,
});

export function boDauTiengViet(str: string): string {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
}

export function dinhDangPhanTram2(val: number | null): string {
  if (val === null || !Number.isFinite(val)) return '—';
  return `${DECIMAL_2_FMT.format(val)}\u00a0%`;
}

export function dinhDangDungLuong(bytes: number | null): string | null {
  if (bytes === null || !Number.isFinite(bytes) || bytes < 0) return null;
  const TB = 1024 ** 4;
  const GB = 1024 ** 3;
  const MB = 1024 ** 2;
  if (bytes >= TB) return `${DECIMAL_1_FMT.format(bytes / TB)}\u00a0TB`;
  if (bytes >= GB) return `${DECIMAL_1_FMT.format(bytes / GB)}\u00a0GB`;
  return `${DECIMAL_1_FMT.format(bytes / MB)}\u00a0MB`;
}

export function dinhDangMang(bps: number | null): string {
  if (bps === null || !Number.isFinite(bps) || bps < 0) return '—';
  if (bps >= 1_000_000_000) return `${DECIMAL_1_FMT.format(bps / 1_000_000_000)}\u00a0Gbps`;
  if (bps >= 1_000_000) return `${DECIMAL_1_FMT.format(bps / 1_000_000)}\u00a0Mbps`;
  if (bps >= 1_000) return `${Math.round(bps / 1_000)}\u00a0Kbps`;
  return `${Math.round(bps)}\u00a0bps`;
}

export function dinhDangUptime(seconds: number | null): string | null {
  if (seconds === null || !Number.isFinite(seconds) || seconds < 0) return null;
  const days = Math.floor(seconds / 86_400);
  if (days >= 1) return `${dinhDangSo(days)}\u00a0ngày`;
  const hours = Math.floor(seconds / 3_600);
  if (hours >= 1) return `${dinhDangSo(hours)}\u00a0giờ`;
  const mins = Math.max(1, Math.floor(seconds / 60));
  return `${dinhDangSo(mins)}\u00a0phút`;
}

export function tachThoiDiemZabbix(iso: string): {
  chuoi: string;
  khoaThang: string;
  thang: number;
} {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return { chuoi: iso, khoaThang: '', thang: 0 };
  }
  const parts = ZBX_DATETIME_PARTS_FMT.formatToParts(date);
  const map: Record<string, string> = {};
  for (const p of parts) {
    if (p.type !== 'literal') map[p.type] = p.value;
  }
  const year = map.year ?? '0000';
  const month = map.month ?? '01';
  const day = map.day ?? '01';
  const hour = map.hour === '24' ? '00' : (map.hour ?? '00');
  const minute = map.minute ?? '00';
  const second = map.second ?? '00';
  return {
    chuoi: `${day}/${month}/${year} ${hour}:${minute}:${second}`,
    khoaThang: `${year}-${month}`,
    thang: Number(month) || 0,
  };
}

export function dinhDangThoiLuongZabbix(iso: string, nowMs: number | null): string {
  if (nowMs === null) return '—';
  const startMs = new Date(iso).getTime();
  if (!Number.isFinite(startMs)) return '—';
  const totalSec = Math.max(0, Math.floor((nowMs - startMs) / 1000));

  const YEAR_SEC = 365 * 86_400;
  const MONTH_SEC = 30 * 86_400;
  const DAY_SEC = 86_400;
  const HOUR_SEC = 3_600;
  const MIN_SEC = 60;

  let rem = totalSec;
  const years = Math.floor(rem / YEAR_SEC);
  rem %= YEAR_SEC;
  const months = Math.floor(rem / MONTH_SEC);
  rem %= MONTH_SEC;
  const days = Math.floor(rem / DAY_SEC);
  rem %= DAY_SEC;
  const hours = Math.floor(rem / HOUR_SEC);
  rem %= HOUR_SEC;
  const minutes = Math.floor(rem / MIN_SEC);
  const seconds = rem % MIN_SEC;

  const units: string[] = [];
  if (years > 0) units.push(`${dinhDangSo(years)}\u00a0năm`);
  if (months > 0) units.push(`${dinhDangSo(months)}\u00a0tháng`);
  if (days > 0) units.push(`${dinhDangSo(days)}\u00a0ngày`);
  if (hours > 0) units.push(`${dinhDangSo(hours)}\u00a0giờ`);
  if (minutes > 0) units.push(`${dinhDangSo(minutes)}\u00a0phút`);
  if (units.length === 0 || (units.length < 2 && totalSec < HOUR_SEC && seconds > 0)) {
    units.push(`${dinhDangSo(seconds)}\u00a0giây`);
  }
  return units.slice(0, 2).join(' ');
}

export function mauNenMucDo(mucDo: MucDoSuCo): string {
  switch (mucDo) {
    case 5:
      return 'var(--zbx-sev-5)';
    case 4:
      return 'var(--zbx-sev-4)';
    case 3:
      return 'var(--zbx-sev-3)';
    case 2:
      return 'var(--zbx-sev-2)';
    case 1:
      return 'var(--zbx-sev-1)';
    default:
      return 'var(--zbx-sev-0)';
  }
}

export function nhanMucDo(mucDo: MucDoSuCo): string {
  return SEVERITY_TILES.find((t) => t.mucDo === mucDo)?.nhan ?? 'Chưa phân loại';
}

export function thongTinKetNoi(trangThai?: TrangThaiKetNoiZabbix): {
  nhan: string;
  chamClass: string;
  chuClass: string;
} {
  switch (trangThai) {
    case 'KET_NOI':
      return {
        nhan: 'Trực tuyến',
        chamClass: 'bg-[var(--status-dot-ok)]',
        chuClass: 'text-[var(--success)]',
      };
    case 'TAM_DUNG':
      return {
        nhan: 'Đang tạm dừng',
        chamClass: 'bg-[var(--status-dot-idle)]',
        chuClass: 'text-[var(--text-primary)] opacity-75',
      };
    case 'LOI_XAC_THUC':
      return {
        nhan: 'Lỗi xác thực',
        chamClass: 'bg-[var(--status-dot-warning)]',
        chuClass: 'text-[var(--warning)]',
      };
    case 'MAT_KET_NOI':
      return {
        nhan: 'Mất kết nối',
        chamClass: 'bg-[var(--status-dot-error)]',
        chuClass: 'text-[var(--error)]',
      };
    default:
      return {
        nhan: 'Chưa cấu hình',
        chamClass: 'bg-[var(--status-dot-idle)]',
        chuClass: 'text-[var(--text-primary)] opacity-75',
      };
  }
}

export function thongTinTrangThaiHost(trangThai: TrangThaiHostZabbix): {
  nhan: string;
  chamClass: string;
  badgeClass: string;
} {
  switch (trangThai) {
    case 'HOAT_DONG':
      return {
        nhan: 'Trực tuyến',
        chamClass: 'bg-[var(--status-dot-ok)]',
        badgeClass: 'bg-[var(--success-soft)] text-[var(--success)]',
      };
    case 'MAT_KET_NOI':
      return {
        nhan: 'Mất kết nối',
        chamClass: 'bg-[var(--status-dot-error)]',
        badgeClass: 'bg-[var(--error-soft)] text-[var(--error)]',
      };
    case 'TAM_TAT':
      return {
        nhan: 'Tạm tắt',
        chamClass: 'bg-[var(--status-dot-idle)]',
        badgeClass: 'bg-[var(--bg-subtle)] text-[var(--text-primary)]',
      };
    default:
      return {
        nhan: 'Không rõ',
        chamClass: 'bg-[var(--status-dot-warning)]',
        badgeClass: 'bg-[var(--warning-soft)] text-[var(--warning)]',
      };
  }
}

export function layIconTrangThaiMayChu(
  trangThai: TrangThaiHostZabbix,
  soSuCo = 0,
): 'may-chu-hoat-dong' | 'may-chu-ngoai-tuyen' | 'canh-bao-may-chu' {
  if (trangThai === 'MAT_KET_NOI') return 'may-chu-ngoai-tuyen';
  if (soSuCo > 0 || trangThai === 'CHUA_XAC_DINH' || trangThai === 'TAM_TAT') {
    return 'canh-bao-may-chu';
  }
  return 'may-chu-hoat-dong';
}

export function timODiaTheoMa(host: ZabbixHostItem, ma: string): ZabbixDiskItem | null {
  const target = ma.toUpperCase();
  return (
    host.oDia.find((d) => d.maODia?.toUpperCase() === target) ??
    host.oDia.find((d) => new RegExp(`(?:^|\\()${target}:`, 'i').test(d.nhan)) ??
    null
  );
}

function mauPhanDoanLed(index: number): string {
  if (index < 8) return 'var(--zbx-gauge-green)';
  if (index < 13) return 'var(--zbx-gauge-yellow)';
  if (index < 15) return 'var(--zbx-gauge-orange)';
  return 'var(--zbx-gauge-red)';
}

export function ZabbixWidgetCard({
  title,
  headerAction,
  className,
  bodyClassName,
  children,
}: {
  title?: string;
  headerAction?: ReactNode;
  className?: string;
  bodyClassName?: string;
  children: ReactNode;
}) {
  return (
    <section
      className={cn(
        'relative flex h-full min-w-0 flex-col overflow-hidden rounded-[var(--radius-mobile-card)] bg-[var(--zbx-widget-bg)] shadow-none lg:rounded-[var(--radius-12)] lg:border lg:border-[var(--zbx-widget-border)]',
        className,
      )}
    >
      {title && (
        <header className="flex min-h-[42px] items-center justify-between gap-2 px-4 py-2.5">
          <h2 className="truncate text-[length:var(--text-label)] font-semibold leading-snug tracking-[-0.01em] text-[var(--text-primary)]">
            {title}
          </h2>
          {headerAction ? <div className="shrink-0">{headerAction}</div> : null}
        </header>
      )}
      <div className={cn('flex flex-1 flex-col', bodyClassName)}>{children}</div>
    </section>
  );
}

export function ZabbixLedBar({
  value,
  ariaLabel,
  tooltipText,
  className,
  anGiaTri = false,
}: {
  value: number | null;
  ariaLabel: string;
  tooltipText?: string | null;
  className?: string;
  anGiaTri?: boolean;
}) {
  if (value === null || !Number.isFinite(value)) {
    return (
      <span
        className="inline-block text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-65"
        aria-label={ariaLabel}
      >
        —
      </span>
    );
  }

  const clamped = Math.max(0, Math.min(100, value));
  const litCount = clamped <= 0 ? 0 : Math.ceil((clamped / 100) * LED_SEGMENT_COUNT);

  const bar = (
    <div
      className={cn('inline-flex w-full max-w-[164px] items-center gap-1 2xl:gap-1.5', className)}
      role="meter"
      aria-label={ariaLabel}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={clamped}
      aria-valuetext={dinhDangPhanTram2(clamped)}
    >
      <div
        className="flex h-[16px] min-w-[44px] flex-1 items-center gap-[1px] rounded-[var(--radius-1)] border border-[var(--zbx-gauge-frame)] bg-[var(--bg-canvas)] px-[2px] py-[1.5px] 2xl:min-w-[56px]"
        aria-hidden="true"
      >
        {Array.from({ length: LED_SEGMENT_COUNT }, (_, idx) => {
          const isLit = idx < litCount;
          return (
            <span
              key={idx}
              className="h-full flex-1 rounded-[var(--radius-1)]"
              style={{
                backgroundColor: mauPhanDoanLed(idx),
                opacity: isLit ? 1 : 0.24,
              }}
            />
          );
        })}
      </div>
      {!anGiaTri && (
        <span className="min-w-[44px] shrink-0 text-right text-[length:var(--text-caption-sm)] font-normal tabular-nums text-[var(--text-primary)] 2xl:min-w-[48px] 2xl:text-[length:var(--text-caption)]">
          {dinhDangPhanTram2(clamped)}
        </span>
      )}
    </div>
  );

  if (!tooltipText) return bar;

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <div className="w-full cursor-default">{bar}</div>
      </TooltipTrigger>
      <TooltipContent side="top" className="max-w-none whitespace-nowrap text-[length:var(--text-caption)]">
        {tooltipText}
      </TooltipContent>
    </Tooltip>
  );
}

export function ZabbixTagsCell({ tags }: { tags: ZabbixTagItem[] }) {
  if (!tags.length) {
    return <span className="text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-65">—</span>;
  }

  const hienThi = tags.slice(0, 3);
  const conLai = tags.length > 3 ? tags.slice(3) : [];

  return (
    <div className="flex flex-wrap items-center gap-1">
      {hienThi.map((t, idx) => {
        const text = t.value ? `${t.tag}: ${t.value}` : t.tag;
        return (
          <span
            key={`${t.tag}-${idx}`}
            title={text}
            className="inline-block max-w-[140px] truncate rounded-[var(--radius-seg-inner)] bg-[var(--zbx-tag-bg)] px-1.5 py-[2px] text-[length:var(--text-caption)] font-normal leading-tight text-[var(--text-on-primary)] xl:max-w-[232px]"
          >
            {text}
          </span>
        );
      })}
      {conLai.length > 0 && (
        <Popover>
          <PopoverTrigger asChild>
            <button
              type="button"
              onClick={(e) => e.stopPropagation()}
              aria-label={`Xem thêm ${dinhDangSo(conLai.length)} thẻ (tổng cộng ${dinhDangSo(tags.length)} thẻ)`}
              className="inline-flex h-[20px] shrink-0 cursor-pointer items-center justify-center rounded-full bg-[var(--bg-subtle)] px-2 text-[length:var(--text-caption)] font-medium leading-none tabular-nums text-[var(--text-primary)] transition-colors [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
            >
              +{conLai.length}
            </button>
          </PopoverTrigger>
          <PopoverContent
            align="end"
            sideOffset={6}
            onClick={(e) => e.stopPropagation()}
            className="w-[320px] max-w-[calc(100vw-2rem)] p-3"
          >
            <p className="mb-2 text-[length:var(--text-caption)] font-medium text-[var(--text-primary)]">
              Tất cả thẻ ({tags.length})
            </p>
            <div className="flex flex-wrap gap-1.5">
              {tags.map((t, idx) => {
                const text = t.value ? `${t.tag}: ${t.value}` : t.tag;
                return (
                  <span
                    key={`all-${t.tag}-${idx}`}
                    className="inline-block max-w-full break-words rounded-[var(--radius-seg-inner)] bg-[var(--zbx-tag-bg)] px-2 py-[3px] text-[length:var(--text-caption)] leading-snug text-[var(--text-on-primary)]"
                  >
                    {text}
                  </span>
                );
              })}
            </div>
          </PopoverContent>
        </Popover>
      )}
    </div>
  );
}

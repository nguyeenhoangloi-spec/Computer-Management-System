'use client';

import type {
  ZabbixHostDetailResponse,
  ZabbixHostItem,
  ZabbixTimeRange,
} from '@qltsbv/types';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Fragment, useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Clock, LayoutGrid, Network } from '@/components/icons/qltsbv-icons';
import { Button } from '@/components/ui/button';
import {
  DataTable,
  DataTableBody,
  DataTableHead,
  DataTableRow,
  DataTableScroll,
  DataTableTd,
  DataTableTh,
} from '@/components/ui/data-table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogScrollEdge,
  DialogTitle,
  useDialogValue,
} from '@/components/ui/dialog';
import { ErrorState, Skeleton } from '@/components/ui/empty-error-state';
import { SkeletonRegion } from '@/components/ui/skeleton-patterns';
import { MacSearchInput } from '@/components/ui/mac-search-input';
import { MyDncIcon } from '@/components/ui/mydnc-icon';
import { RefreshSpinIcon } from '@/components/ui/refresh-spin-icon';
import { MacSegmentedControl } from '@/components/ui/segmented-control';
import { FloatingPopup } from '@/components/ui/surface';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { useHienSauTaiLanh } from '@/hooks/use-hien-sau-tai-lanh';
import { goiApi } from '@/lib/api-client';
import { dinhDangNgayGio, dinhDangSo } from '@/lib/format';
import { cn } from '@/lib/utils';
import {
  ZabbixLedBar,
  ZabbixTagsCell,
  boDauTiengViet,
  dinhDangDungLuong,
  dinhDangMang,
  dinhDangPhanTram2,
  dinhDangThoiLuongZabbix,
  dinhDangUptime,
  layIconTrangThaiMayChu,
  mauNenMucDo,
  thongTinTrangThaiHost,
} from './zabbix-shared';

const SHORT_TIME_FMT = new Intl.DateTimeFormat('vi-VN', {
  timeZone: 'Asia/Ho_Chi_Minh',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
});

const DAY_TIME_FMT = new Intl.DateTimeFormat('vi-VN', {
  timeZone: 'Asia/Ho_Chi_Minh',
  day: '2-digit',
  month: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
});

function dinhDangMocBieuDo(iso: string, range: ZabbixTimeRange): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return range === '7d' ? DAY_TIME_FMT.format(d) : SHORT_TIME_FMT.format(d);
}

interface TooltipPayloadItem {
  name?: string;
  value?: number | string | null;
  color?: string;
}

function ZabbixChartTooltip({
  active,
  payload,
  label,
  donVi,
}: {
  active?: boolean;
  payload?: TooltipPayloadItem[];
  label?: string;
  donVi: string;
}) {
  if (!active || !payload || payload.length === 0) return null;
  const thoiDiemDep = label ? dinhDangNgayGio(label) : '';
  return (
    <FloatingPopup radius="field" className="px-3 py-2 text-[length:var(--text-caption)]">
      {thoiDiemDep && (
        <p className="mb-1 font-medium tabular-nums text-[var(--text-primary)] opacity-75">
          {thoiDiemDep}
        </p>
      )}
      <div className="space-y-0.5">
        {payload.map((entry, idx) => (
          <p key={`${entry.name ?? idx}`} className="flex items-center gap-1.5 tabular-nums">
            <span
              aria-hidden="true"
              className="inline-block h-2 w-2 rounded-full"
              style={{ backgroundColor: entry.color ?? 'var(--primary)' }}
            />
            <span className="text-[var(--text-primary)] opacity-80">{entry.name}:</span>
            <span className="font-medium text-[var(--text-primary)]">
              {entry.value !== null && entry.value !== undefined ? `${entry.value} ${donVi}` : '—'}
            </span>
          </p>
        ))}
      </div>
    </FloatingPopup>
  );
}

export function ZabbixHostDetailDialog({
  host,
  open,
  onOpenChange,
  nowMs,
}: {
  host: ZabbixHostItem | null;
  open: boolean;
  onOpenChange: (next: boolean) => void;
  nowMs: number | null;
}) {
  const hostHienThi = useDialogValue(host, open);
  const [khoangThoiGian, setKhoangThoiGian] = useState<ZabbixTimeRange>('6h');
  const [tuKhoaItem, setTuKhoaItem] = useState('');

  const detailQuery = useQuery({
    queryKey: ['giam-sat', 'zabbix', 'host-detail', hostHienThi?.id, khoangThoiGian],
    queryFn: () =>
      goiApi<ZabbixHostDetailResponse>(
        `/giam-sat/zabbix/host/${encodeURIComponent(hostHienThi!.id)}?range=${khoangThoiGian}`,
      ),
    enabled: open && Boolean(hostHienThi?.id),
    placeholderData: keepPreviousData,
    staleTime: 15_000,
  });

  const detail = detailQuery.data;
  const canRevealDetail = useHienSauTaiLanh(
    detailQuery.isLoading && !detail,
    open ? (hostHienThi?.id ?? null) : null,
  );
  const hostThucTe = detail?.host ?? hostHienThi;

  const cpuRamData = useMemo(() => {
    const cpuList = detail?.lichSuCpu ?? [];
    const ramList = detail?.lichSuRam ?? [];
    if (cpuList.length === 0 && ramList.length === 0) return [];

    const bucketMs =
      khoangThoiGian === '1h'
        ? 60_000
        : khoangThoiGian === '6h'
          ? 300_000
          : khoangThoiGian === '24h'
            ? 900_000
            : 3_600_000;

    const buckets = new Map<
      number,
      { cpuSum: number; cpuCnt: number; ramSum: number; ramCnt: number }
    >();

    for (const pt of cpuList) {
      const ts = Date.parse(pt.thoiDiem);
      if (!Number.isFinite(ts)) continue;
      const b = Math.floor(ts / bucketMs) * bucketMs;
      const cur = buckets.get(b) ?? { cpuSum: 0, cpuCnt: 0, ramSum: 0, ramCnt: 0 };
      cur.cpuSum += pt.giaTri;
      cur.cpuCnt += 1;
      buckets.set(b, cur);
    }

    for (const pt of ramList) {
      const ts = Date.parse(pt.thoiDiem);
      if (!Number.isFinite(ts)) continue;
      const b = Math.floor(ts / bucketMs) * bucketMs;
      const cur = buckets.get(b) ?? { cpuSum: 0, cpuCnt: 0, ramSum: 0, ramCnt: 0 };
      cur.ramSum += pt.giaTri;
      cur.ramCnt += 1;
      buckets.set(b, cur);
    }

    return Array.from(buckets.entries())
      .sort((a, b) => a[0] - b[0])
      .map(([ts, acc]) => ({
        thoiDiem: new Date(ts).toISOString(),
        cpu: acc.cpuCnt > 0 ? Math.round((acc.cpuSum / acc.cpuCnt) * 100) / 100 : null,
        ram: acc.ramCnt > 0 ? Math.round((acc.ramSum / acc.ramCnt) * 100) / 100 : null,
      }));
  }, [detail?.lichSuCpu, detail?.lichSuRam, khoangThoiGian]);

  const latestItemsLoc = useMemo(() => {
    const list = detail?.duLieuMoiNhat ?? [];
    const q = boDauTiengViet(tuKhoaItem.trim());
    if (!q) return list;
    return list.filter(
      (it) =>
        boDauTiengViet(it.ten).includes(q) ||
        boDauTiengViet(it.khoa).includes(q) ||
        boDauTiengViet(it.giaTri).includes(q),
    );
  }, [detail?.duLieuMoiNhat, tuKhoaItem]);

  const tt = hostThucTe ? thongTinTrangThaiHost(hostThucTe.trangThai) : null;
  const ramUsed = hostThucTe ? dinhDangDungLuong(hostThucTe.ramDaDungBytes) : null;
  const ramTotal = hostThucTe ? dinhDangDungLuong(hostThucTe.ramTongBytes) : null;
  const uptimeText = hostThucTe ? dinhDangUptime(hostThucTe.uptimeGiay) : null;
  const metaItems: Array<{
    key: 'ip' | 'os' | 'uptime';
    icon: typeof Network;
    text: string;
    tabular?: boolean;
  }> = [];
  if (hostThucTe?.ip) {
    metaItems.push({
      key: 'ip',
      icon: Network,
      text: `IP: ${hostThucTe.ip}`,
      tabular: true,
    });
  }
  if (hostThucTe?.heDieuHanh) {
    metaItems.push({
      key: 'os',
      icon: LayoutGrid,
      text: hostThucTe.heDieuHanh,
    });
  }
  if (uptimeText) {
    metaItems.push({
      key: 'uptime',
      icon: Clock,
      text: `Chạy liên tục ${uptimeText}`,
      tabular: true,
    });
  }
  const metaHost = metaItems.map((item) => item.text).join(' · ');

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent cheDoMobile="full" className="relative flex max-w-[var(--popup-w-xl)] flex-col overflow-hidden p-0">
        <DialogScrollEdge viTri="top" />
        <DialogHeader className="pointer-events-none absolute inset-x-0 top-0 z-20 mb-0 px-4 pb-2 pt-3.5 pr-12 sm:px-4 sm:pt-3.5 sm:pr-12">
          <div className="flex min-w-0 items-center gap-2">
            {hostThucTe ? (
              <MyDncIcon
                id={layIconTrangThaiMayChu(hostThucTe.trangThai, hostThucTe.soSuCo)}
                size={24}
              />
            ) : null}
            <DialogTitle className="truncate">{hostThucTe?.ten ?? 'Chi tiết máy chủ'}</DialogTitle>
            {tt && (
              <span
                className={cn(
                  'inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-[length:var(--text-caption)] font-normal whitespace-nowrap',
                  tt.badgeClass,
                )}
              >
                {tt.nhan}
              </span>
            )}
          </div>
          <DialogDescription className="sr-only">
            {metaHost || 'Thông số tài nguyên và lịch sử vận hành từ Zabbix.'}
          </DialogDescription>
        </DialogHeader>

        <div className="mac-scroll-clean min-h-0 flex-1 space-y-[var(--seg-section-gap)] overflow-y-auto overscroll-contain px-3.5 pb-5 pt-[54px] [scroll-padding-top:60px] sm:px-4">
          <div className="space-y-3">
          {/* Thông tin tóm tắt & thanh chọn khoảng thời gian */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2">
              <MacSegmentedControl<ZabbixTimeRange>
                nhanAria="Chọn khoảng thời gian biểu đồ lịch sử"
                size="sm"
                giaTri={khoangThoiGian}
                onChange={setKhoangThoiGian}
                danhSach={[
                  { giaTri: '1h', nhan: '1 giờ' },
                  { giaTri: '6h', nhan: '6 giờ' },
                  { giaTri: '24h', nhan: '24 giờ' },
                  { giaTri: '7d', nhan: '7 ngày' },
                ]}
              />
              {metaItems.length > 0 && (
                <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 text-[length:var(--text-caption)] sm:gap-x-2.5">
                  {metaItems.map((item, idx) => {
                    const Icon = item.icon;
                    return (
                      <Fragment key={item.key}>
                        {idx > 0 && (
                          <>
                            <span className="sr-only"> — </span>
                            <span
                              aria-hidden="true"
                              className="hidden h-3.5 w-px shrink-0 bg-[var(--apple-gray-3)] sm:inline-block"
                            />
                          </>
                        )}
                        <span
                          className={cn(
                            'inline-flex min-w-0 items-center gap-1.5 text-[var(--text-primary)] opacity-75',
                            item.tabular && 'whitespace-nowrap tabular-nums',
                          )}
                        >
                          <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span className={item.tabular ? undefined : 'truncate'}>{item.text}</span>
                        </span>
                      </Fragment>
                    );
                  })}
                </div>
              )}
            </div>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => void detailQuery.refetch()}
                  disabled={detailQuery.isFetching}
                  aria-busy={detailQuery.isFetching || undefined}
                  aria-label="Làm mới dữ liệu máy chủ"
                >
                  <RefreshSpinIcon dangTai={detailQuery.isFetching} className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom">Làm mới dữ liệu</TooltipContent>
            </Tooltip>
          </div>

          {/* Tóm tắt tài nguyên hiện tại */}
          {hostThucTe && (
            <div className="grid grid-cols-1 items-stretch gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
              <div className="mac-inset !mt-0 flex h-full min-w-0 flex-col justify-between p-3.5">
                <div>
                  <p className="text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-75">CPU hiện tại</p>
                  <p className="mt-1 text-[length:var(--text-alert-title)] font-medium leading-tight tabular-nums text-[var(--text-primary)]">
                    {dinhDangPhanTram2(hostThucTe.cpuPhanTram)}
                  </p>
                </div>
                <div className="mt-2.5">
                  <ZabbixLedBar
                    value={hostThucTe.cpuPhanTram}
                    ariaLabel={`CPU ${hostThucTe.ten}`}
                    className="max-w-none"
                    anGiaTri
                  />
                </div>
              </div>

              <div className="mac-inset !mt-0 flex h-full min-w-0 flex-col justify-between p-3.5">
                <div>
                  <p className="text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-75">RAM hiện tại</p>
                  <p className="mt-1 text-[length:var(--text-alert-title)] font-medium leading-tight tabular-nums text-[var(--text-primary)]">
                    {dinhDangPhanTram2(hostThucTe.ramPhanTram)}
                  </p>
                </div>
                <p className="mt-2.5 text-[length:var(--text-caption)] tabular-nums text-[var(--text-primary)] opacity-75">
                  {ramUsed && ramTotal ? `${ramUsed} / ${ramTotal}` : 'Chưa có dữ liệu dung lượng'}
                </p>
              </div>

              <div className="mac-inset !mt-0 flex h-full min-w-0 flex-col justify-between p-3.5">
                <div>
                  <p className="text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-75">Lưu lượng mạng</p>
                  <p className="mt-1 text-[length:var(--text-subheading)] font-medium leading-tight tabular-nums text-[var(--text-primary)]">
                    <span className="text-[length:var(--text-caption)] font-normal opacity-75">Vào </span>
                    ↓ {dinhDangMang(hostThucTe.mangVaoBps)}
                  </p>
                </div>
                <p className="mt-2.5 text-[length:var(--text-caption)] font-medium tabular-nums text-[var(--text-primary)] opacity-75">
                  <span className="text-[length:var(--text-caption)] font-normal opacity-75">Ra </span>
                  ↑ {dinhDangMang(hostThucTe.mangRaBps)}
                </p>
              </div>

              <div className="mac-inset !mt-0 flex h-full min-w-0 flex-col justify-between p-3.5">
                <div>
                  <p className="text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-75">Sự cố đang mở</p>
                  <p
                    className={cn(
                      'mt-1 text-[length:var(--text-alert-title)] font-medium leading-tight tabular-nums',
                      hostThucTe.soSuCo > 0 ? 'text-[var(--warning)]' : 'text-[var(--success)]',
                    )}
                  >
                    {dinhDangSo(hostThucTe.soSuCo)}
                  </p>
                </div>
                <p className="mt-2.5 truncate text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-75">
                  {hostThucTe.nhom.join(', ') || 'Chưa phân nhóm'}
                </p>
              </div>
            </div>
          )}
          </div>

          {/* Dung lượng từng ổ đĩa */}
          {hostThucTe && hostThucTe.oDia.length > 0 && (
            <section className="mac-form-section flex flex-col gap-[var(--seg-heading-gap)]">
              <h3 className="mac-form-section-head px-[var(--seg-heading-px)] text-[length:var(--seg-heading-size)] font-semibold leading-snug tracking-[-0.015em] text-[var(--primary)]">
                Dung lượng ổ đĩa
              </h3>
              <div className="mac-inset p-3.5">
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                  {hostThucTe.oDia.map((disk) => {
                    const u = dinhDangDungLuong(disk.daDungBytes);
                    const t = dinhDangDungLuong(disk.tongBytes);
                    return (
                      <div
                        key={disk.nhan}
                        className="rounded-[var(--radius-6)] bg-[var(--bg-row-alt)] p-2.5"
                      >
                        <div className="mb-1.5 flex items-center justify-between gap-2 text-[length:var(--text-caption)]">
                          <span className="truncate font-medium text-[var(--text-primary)]">
                            {disk.nhan}
                          </span>
                          {u && t && (
                            <span className="shrink-0 tabular-nums text-[var(--text-primary)] opacity-75">
                              {u} / {t}
                            </span>
                          )}
                        </div>
                        <ZabbixLedBar
                          value={disk.phanTramDaDung}
                          ariaLabel={`${disk.nhan} ${hostThucTe.ten}`}
                          className="max-w-none"
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>
          )}

          {/* Biểu đồ lịch sử, sự cố đang mở (nếu host có sự cố) & bảng chỉ số mới nhất */}
          {detailQuery.isLoading && !detail ? (
            <SkeletonRegion
              treHienThi={false}
              ariaLabel="Đang tải lịch sử và chỉ số máy chủ"
              className="space-y-[var(--seg-section-gap)]"
            >
              <div
                aria-hidden="true"
                className="grid grid-cols-1 items-stretch gap-2.5 lg:grid-cols-2"
              >
                {[
                  {
                    title: 'w-40',
                    path: 'M 0 68 C 28 52, 54 62, 82 44 C 110 26, 142 54, 174 38 C 206 24, 240 48, 280 34 L 280 100 L 0 100 Z',
                  },
                  {
                    title: 'w-44',
                    path: 'M 0 74 C 32 58, 60 32, 92 54 C 124 72, 154 24, 186 46 C 218 66, 248 40, 280 56 L 280 100 L 0 100 Z',
                  },
                ].map((chart, idx) => (
                  <div
                    key={idx}
                    className="flex h-full min-w-0 flex-col gap-[var(--seg-heading-gap)]"
                  >
                    <div className="mac-form-section-head flex items-center justify-between gap-2 px-[var(--seg-heading-px)]">
                      <Skeleton className={cn('h-4 rounded-[var(--radius-4)]', chart.title)} />
                      <div className="flex items-center gap-3">
                        <Skeleton className="h-3.5 w-11 rounded-full" />
                        <Skeleton className="h-3.5 w-11 rounded-full" />
                      </div>
                    </div>
                    <div
                      data-skeleton-surface="surface"
                      className="mac-inset !mt-0 flex h-[222px] min-w-0 flex-col p-3.5"
                    >
                      <div className="flex h-[190px] w-full flex-col justify-between pt-1.5">
                        <div className="flex min-h-0 flex-1 gap-2">
                          {/* Trục Y khớp tick Recharts 4 mức */}
                          <div className="flex w-7 shrink-0 flex-col justify-between pb-1 text-right">
                            <Skeleton className="ml-auto h-2.5 w-6 rounded-[var(--radius-2)]" />
                            <Skeleton className="ml-auto h-2.5 w-5 rounded-[var(--radius-2)]" />
                            <Skeleton className="ml-auto h-2.5 w-5 rounded-[var(--radius-2)]" />
                            <Skeleton className="ml-auto h-2.5 w-4 rounded-[var(--radius-2)]" />
                          </div>
                          {/* Khung lưới biểu đồ vùng (AreaChart) có shimmer lướt ngang */}
                          <div className="relative min-h-0 flex-1 overflow-hidden border-b border-l border-[var(--zbx-widget-divider)]">
                            <div className="pointer-events-none absolute inset-x-0 top-1/4 border-t border-dashed border-[var(--zbx-widget-divider)] opacity-75" />
                            <div className="pointer-events-none absolute inset-x-0 top-1/2 border-t border-dashed border-[var(--zbx-widget-divider)] opacity-75" />
                            <div className="pointer-events-none absolute inset-x-0 top-3/4 border-t border-dashed border-[var(--zbx-widget-divider)] opacity-75" />
                            <svg
                              viewBox="0 0 280 100"
                              preserveAspectRatio="none"
                              className="h-full w-full"
                            >
                              <path d={chart.path} fill="var(--skeleton-base)" />
                            </svg>
                            <div className="mac-skeleton-instant pointer-events-none absolute inset-0 bg-transparent!" />
                          </div>
                        </div>
                        <div className="flex items-center justify-between gap-2 pl-9 pt-2">
                          <Skeleton className="h-3 w-10 rounded-[var(--radius-4)]" />
                          <Skeleton className="h-3 w-10 rounded-[var(--radius-4)]" />
                          <Skeleton className="h-3 w-10 rounded-[var(--radius-4)]" />
                          <Skeleton className="h-3 w-10 rounded-[var(--radius-4)]" />
                          <Skeleton className="h-3 w-10 rounded-[var(--radius-4)]" />
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {hostThucTe && hostThucTe.soSuCo > 0 ? (
                <section
                  aria-hidden="true"
                  className="mac-form-section flex flex-col gap-[var(--seg-heading-gap)]"
                >
                  <div className="mac-form-section-head px-[var(--seg-heading-px)]">
                    <Skeleton className="h-4 w-36 rounded-[var(--radius-4)]" />
                  </div>
                  <div
                    data-skeleton-surface="surface"
                    className="mac-inset p-3.5"
                  >
                    <div className="space-y-1.5">
                      {Array.from({ length: Math.min(3, hostThucTe.soSuCo) }).map((_, idx) => (
                        <div
                          key={idx}
                          className="rounded-[var(--radius-6)] bg-[var(--bg-row-alt)] p-2.5"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <Skeleton
                              className="h-7 rounded-[var(--radius-seg-inner)]"
                              style={{ width: idx === 0 ? '82%' : idx === 1 ? '70%' : '76%' }}
                            />
                            <Skeleton className="h-3.5 w-20 shrink-0 rounded-[var(--radius-4)]" />
                          </div>
                          <div className="mt-1.5 flex flex-wrap items-center gap-1">
                            <Skeleton className="h-5 w-16 rounded-[var(--radius-seg-inner)]" />
                            <Skeleton className="h-5 w-28 rounded-[var(--radius-seg-inner)]" />
                            <Skeleton className="h-5 w-36 rounded-[var(--radius-seg-inner)]" />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </section>
              ) : null}

              <section
                aria-hidden="true"
                className="mac-form-section flex flex-col gap-[var(--seg-heading-gap)]"
              >
                <div className="mac-form-section-head flex flex-wrap items-center justify-between gap-2 px-[var(--seg-heading-px)]">
                  <Skeleton className="h-4 w-36 rounded-[var(--radius-4)]" />
                  <div
                    data-skeleton-surface="canvas"
                    className="mac-field-ring flex h-9 w-full items-center gap-2 rounded-[var(--radius-pill)] bg-[var(--bg-input)] px-3.5 sm:w-[var(--control-w-search)]"
                  >
                    <Skeleton className="h-3.5 w-3.5 shrink-0 rounded-full" />
                    <Skeleton className="h-3.5 w-32 rounded-[var(--radius-4)]" />
                  </div>
                </div>
                <div
                  data-skeleton-surface="surface"
                  className="mac-inset overflow-hidden !p-0"
                >
                  <DataTableScroll
                    data-skeleton-surface="canvas"
                    className="max-h-[320px] min-h-0 overflow-hidden rounded-[var(--radius-card-sheet)] bg-[var(--bg-canvas)]"
                  >
                    <DataTable className="table-fixed">
                      <DataTableHead>
                        <tr>
                          <DataTableTh icon={false} className="pl-4">
                            <Skeleton className="h-3.5 w-14 rounded-[var(--radius-4)]" />
                          </DataTableTh>
                          <DataTableTh
                            icon={false}
                            className="w-[108px] pr-4 text-right sm:w-[120px] sm:pr-[var(--table-cell-px)]"
                          >
                            <Skeleton className="ml-auto h-3.5 w-12 rounded-[var(--radius-4)]" />
                          </DataTableTh>
                          <DataTableTh
                            icon={false}
                            className="hidden w-[144px] pr-4 text-right sm:table-cell"
                          >
                            <Skeleton className="ml-auto h-3.5 w-16 rounded-[var(--radius-4)]" />
                          </DataTableTh>
                        </tr>
                      </DataTableHead>
                      <DataTableBody>
                        {[78, 64, 84, 70, 62].map((w, idx) => (
                          <DataTableRow key={idx}>
                            <DataTableTd className="pl-4">
                              <div className="space-y-1.5">
                                <Skeleton
                                  className="h-4 rounded-[var(--radius-4)]"
                                  style={{ width: `${w}%` }}
                                />
                                <Skeleton
                                  className="h-3 rounded-[var(--radius-4)]"
                                  style={{ width: `${Math.max(40, w - 20)}%` }}
                                />
                              </div>
                            </DataTableTd>
                            <DataTableTd className="pr-4 text-right sm:pr-[var(--table-cell-px)]">
                              <Skeleton className="ml-auto h-4 w-14 rounded-[var(--radius-4)]" />
                            </DataTableTd>
                            <DataTableTd className="hidden pr-4 text-right sm:table-cell">
                              <Skeleton className="ml-auto h-3.5 w-24 rounded-[var(--radius-4)]" />
                            </DataTableTd>
                          </DataTableRow>
                        ))}
                      </DataTableBody>
                    </DataTable>
                  </DataTableScroll>
                </div>
              </section>
            </SkeletonRegion>
          ) : detailQuery.isError && !detail ? (
            <ErrorState
              tieuDe="Chưa tải được lịch sử chi tiết máy chủ"
              thongDiep={
                detailQuery.error instanceof Error
                  ? detailQuery.error.message
                  : 'Hệ thống tạm thời chưa phản hồi.\nNhấn "Thử lại" sau ít giây.'
              }
              onThuLai={() => void detailQuery.refetch()}
            />
          ) : detail ? (
            <div
              className={cn(
                'space-y-[var(--seg-section-gap)] transition-opacity duration-[var(--duration-fast)] ease-[var(--ease-out)]',
                canRevealDetail && 'mac-content-reveal',
                detailQuery.isPlaceholderData && 'opacity-75',
              )}
            >
              <div className="grid grid-cols-1 items-stretch gap-2.5 lg:grid-cols-2">
                <section className="flex h-full min-w-0 flex-col gap-[var(--seg-heading-gap)]">
                  <div className="mac-form-section-head flex items-center justify-between gap-2 px-[var(--seg-heading-px)]">
                    <h3 className="text-[length:var(--seg-heading-size)] font-semibold leading-snug tracking-[-0.015em] text-[var(--primary)]">
                      Lịch sử CPU &amp; RAM (%)
                    </h3>
                    <div className="flex items-center gap-3 text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-75">
                      <span className="inline-flex items-center gap-1">
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: 'var(--primary)' }}
                        />
                        CPU
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: 'var(--info)' }}
                        />
                        RAM
                      </span>
                    </div>
                  </div>
                  <div className="mac-inset !mt-0 flex flex-1 min-w-0 flex-col p-3.5">
                    {cpuRamData.length === 0 ? (
                      <p className="py-12 text-center text-[length:var(--text-label)] text-[var(--text-primary)] opacity-75">
                        Chưa có dữ liệu lịch sử trong khoảng thời gian này.
                      </p>
                    ) : (
                      <div className="h-[190px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart
                            data={cpuRamData}
                            margin={{ top: 6, right: 8, left: -18, bottom: 0 }}
                          >
                            <CartesianGrid strokeDasharray="3 3" stroke="var(--zbx-widget-divider)" />
                            <XAxis
                              dataKey="thoiDiem"
                              tickFormatter={(v: string) => dinhDangMocBieuDo(v, khoangThoiGian)}
                              tick={{ fontSize: 12, fill: 'var(--text-primary)', opacity: 0.65 }}
                              minTickGap={28}
                            />
                            <YAxis
                              domain={[0, 100]}
                              tick={{ fontSize: 12, fill: 'var(--text-primary)', opacity: 0.65 }}
                              unit="%"
                            />
                            <RechartsTooltip content={<ZabbixChartTooltip donVi="%" />} />
                            <Area
                              type="monotone"
                              dataKey="cpu"
                              name="CPU"
                              stroke="var(--primary)"
                              fill="var(--primary)"
                              fillOpacity={0.14}
                              strokeWidth={2}
                              dot={false}
                              connectNulls
                              isAnimationActive={false}
                            />
                            <Area
                              type="monotone"
                              dataKey="ram"
                              name="RAM"
                              stroke="var(--info)"
                              fill="var(--info)"
                              fillOpacity={0.14}
                              strokeWidth={2}
                              dot={false}
                              connectNulls
                              isAnimationActive={false}
                            />
                          </AreaChart>
                        </ResponsiveContainer>
                      </div>
                    )}
                  </div>
                </section>

                <section className="flex h-full min-w-0 flex-col gap-[var(--seg-heading-gap)]">
                  <div className="mac-form-section-head flex items-center justify-between gap-2 px-[var(--seg-heading-px)]">
                    <h3 className="text-[length:var(--seg-heading-size)] font-semibold leading-snug tracking-[-0.015em] text-[var(--primary)]">
                      Lưu lượng mạng (Mbps)
                    </h3>
                    <div className="flex items-center gap-3 text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-75">
                      <span className="inline-flex items-center gap-1">
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: 'var(--info)' }}
                        />
                        Vào
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: 'var(--success)' }}
                        />
                        Ra
                      </span>
                    </div>
                  </div>
                  <div className="mac-inset !mt-0 flex flex-1 min-w-0 flex-col p-3.5">
                  {detail.lichSuMang.length === 0 ? (
                    <p className="py-12 text-center text-[length:var(--text-label)] text-[var(--text-primary)] opacity-75">
                      Chưa có dữ liệu lưu lượng mạng trong khoảng thời gian này.
                    </p>
                  ) : (
                    <div className="h-[190px] w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart
                          data={detail.lichSuMang}
                          margin={{ top: 6, right: 8, left: -12, bottom: 0 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" stroke="var(--zbx-widget-divider)" />
                          <XAxis
                            dataKey="thoiDiem"
                            tickFormatter={(v: string) => dinhDangMocBieuDo(v, khoangThoiGian)}
                            tick={{ fontSize: 12, fill: 'var(--text-primary)', opacity: 0.65 }}
                            minTickGap={28}
                          />
                          <YAxis
                            tick={{ fontSize: 12, fill: 'var(--text-primary)', opacity: 0.65 }}
                          />
                          <RechartsTooltip content={<ZabbixChartTooltip donVi="Mbps" />} />
                          <Area
                            type="monotone"
                            dataKey="vaoMbps"
                            name="Vào"
                            stroke="var(--info)"
                            fill="var(--info)"
                            fillOpacity={0.14}
                            strokeWidth={2}
                            dot={false}
                            isAnimationActive={false}
                          />
                          <Area
                            type="monotone"
                            dataKey="raMbps"
                            name="Ra"
                            stroke="var(--success)"
                            fill="var(--success)"
                            fillOpacity={0.14}
                            strokeWidth={2}
                            dot={false}
                            isAnimationActive={false}
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  )}
                  </div>
                </section>
              </div>

              {detail.lichSuPingMs.length > 0 && (
                <section className="mac-form-section flex flex-col gap-[var(--seg-heading-gap)]">
                  <h3 className="mac-form-section-head px-[var(--seg-heading-px)] text-[length:var(--seg-heading-size)] font-semibold leading-snug tracking-[-0.015em] text-[var(--primary)]">
                    Độ trễ phản hồi Ping (ms)
                  </h3>
                  <div className="mac-inset p-3.5">
                    <div className="h-[160px] w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart
                          data={detail.lichSuPingMs}
                          margin={{ top: 6, right: 8, left: -14, bottom: 0 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" stroke="var(--zbx-widget-divider)" />
                          <XAxis
                            dataKey="thoiDiem"
                            tickFormatter={(v: string) => dinhDangMocBieuDo(v, khoangThoiGian)}
                            tick={{ fontSize: 12, fill: 'var(--text-primary)', opacity: 0.65 }}
                            minTickGap={28}
                          />
                          <YAxis
                            tick={{ fontSize: 12, fill: 'var(--text-primary)', opacity: 0.65 }}
                            unit=" ms"
                          />
                          <RechartsTooltip content={<ZabbixChartTooltip donVi="ms" />} />
                          <Area
                            type="monotone"
                            dataKey="giaTri"
                            name="Ping"
                            stroke="var(--primary)"
                            fill="var(--primary)"
                            fillOpacity={0.14}
                            strokeWidth={2}
                            dot={false}
                            isAnimationActive={false}
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </section>
              )}

              {detail.suCo.length > 0 && (
                <section className="mac-form-section flex flex-col gap-[var(--seg-heading-gap)]">
                  <h3 className="mac-form-section-head px-[var(--seg-heading-px)] text-[length:var(--seg-heading-size)] font-semibold leading-snug tracking-[-0.015em] text-[var(--primary)]">
                    Sự cố đang mở ({dinhDangSo(detail.suCo.length)})
                  </h3>
                  <div className="mac-inset p-3.5">
                    <div className="space-y-1.5">
                      {detail.suCo.map((sc) => (
                        <div
                          key={sc.id}
                          className="rounded-[var(--radius-6)] bg-[var(--bg-row-alt)] p-2.5"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <span
                              className="inline-block rounded-[var(--radius-seg-inner)] px-2 py-0.5 text-[length:var(--text-caption)] font-medium text-[var(--zbx-ink)]"
                              style={{ backgroundColor: mauNenMucDo(sc.mucDo) }}
                            >
                              {sc.ten}
                            </span>
                            <span className="shrink-0 text-[length:var(--text-caption)] tabular-nums text-[var(--text-primary)] opacity-75">
                              {dinhDangThoiLuongZabbix(sc.thoiDiem, nowMs)}
                            </span>
                          </div>
                          {sc.tags.length > 0 && (
                            <div className="mt-1.5">
                              <ZabbixTagsCell tags={sc.tags} />
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </section>
              )}

              <section className="mac-form-section flex flex-col gap-[var(--seg-heading-gap)]">
                <div className="mac-form-section-head flex flex-wrap items-center justify-between gap-2 px-[var(--seg-heading-px)]">
                  <h3 className="text-[length:var(--seg-heading-size)] font-semibold leading-snug tracking-[-0.015em] text-[var(--primary)]">
                    Chỉ số mới nhất ({dinhDangSo(latestItemsLoc.length)})
                  </h3>
                  <MacSearchInput
                    value={tuKhoaItem}
                    onValueChange={setTuKhoaItem}
                    phimTatTimKiem={false}
                    placeholder="Tìm tên hoặc mã chỉ số..."
                    inputClassName={cn(
                      '!h-9 !min-h-9 !rounded-[var(--radius-pill)] !py-1.5 !pl-9',
                      tuKhoaItem ? '!pr-9' : '!pr-3.5',
                    )}
                  />
                </div>
                <div className="mac-inset overflow-hidden !p-0">
                  <DataTableScroll className="max-h-[320px] min-h-0 overflow-x-hidden rounded-[var(--radius-card-sheet)] bg-[var(--bg-canvas)]">
                  <DataTable className="table-fixed">
                    <DataTableHead>
                      <tr>
                        <DataTableTh className="pl-4">Chỉ số</DataTableTh>
                        <DataTableTh className="w-[108px] pr-4 text-right sm:w-[120px] sm:pr-[var(--table-cell-px)]">
                          Giá trị
                        </DataTableTh>
                        <DataTableTh className="hidden w-[144px] pr-4 text-right sm:table-cell">
                          Cập nhật
                        </DataTableTh>
                      </tr>
                    </DataTableHead>
                    <DataTableBody>
                      {latestItemsLoc.map((it) => (
                        <DataTableRow key={it.id}>
                          <DataTableTd className="pl-4">
                            <p
                              className="truncate font-medium leading-snug text-[var(--text-primary)]"
                              title={it.ten}
                            >
                              {it.ten}
                            </p>
                            <p
                              className="truncate font-mono text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-75"
                              title={it.khoa}
                            >
                              {it.khoa}
                            </p>
                          </DataTableTd>
                          <DataTableTd
                            className="truncate whitespace-nowrap pr-4 text-right font-medium tabular-nums sm:pr-[var(--table-cell-px)]"
                            title={it.giaTri}
                          >
                            {it.giaTri}
                          </DataTableTd>
                          <DataTableTd className="hidden whitespace-nowrap pr-4 text-right text-[length:var(--text-caption)] tabular-nums text-[var(--text-primary)] opacity-75 sm:table-cell">
                            {it.capNhatLuc ? dinhDangNgayGio(it.capNhatLuc) : '—'}
                          </DataTableTd>
                        </DataTableRow>
                      ))}
                      {latestItemsLoc.length === 0 && (
                        <tr>
                          <DataTableTd
                            colSpan={3}
                            className="py-8 text-center text-[var(--text-primary)] opacity-75"
                          >
                            Không tìm thấy chỉ số phù hợp.
                          </DataTableTd>
                        </tr>
                      )}
                    </DataTableBody>
                  </DataTable>
                </DataTableScroll>
                </div>
              </section>
            </div>
          ) : null}
        </div>
      </DialogContent>
    </Dialog>
  );
}

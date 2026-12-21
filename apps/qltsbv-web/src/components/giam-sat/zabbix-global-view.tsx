'use client';

import type {
  ChiSoZabbixTongQuan,
  ZabbixHostItem,
  ZabbixSuCoItem,
} from '@qltsbv/types';
import { Fragment, useCallback, useMemo, useState } from 'react';
import { CheckCircle2 } from '@/components/icons/qltsbv-icons';
import { TableClearFilterButton } from '@/components/ui/table-toolbar';
import { dinhDangSo } from '@/lib/format';
import { cn } from '@/lib/utils';
import {
  DISK_COLUMNS,
  SEVERITY_TILES,
  ZabbixLedBar,
  ZabbixTagsCell,
  ZabbixWidgetCard,
  dinhDangDungLuong,
  dinhDangPhanTram2,
  dinhDangThoiLuongZabbix,
  mauNenMucDo,
  nhanMucDo,
  tachThoiDiemZabbix,
  timODiaTheoMa,
  type MucDoSuCo,
} from './zabbix-shared';

function ZabbixClockWidget({ gioHienTai }: { gioHienTai: string }) {
  return (
    <ZabbixWidgetCard
      className="min-h-[164px]"
      bodyClassName="items-center justify-center px-3 py-6 text-center"
    >
      <div
        className="text-[clamp(2.25rem,3.05vw,3.35rem)] font-medium leading-none tracking-[-0.03em] tabular-nums text-[var(--text-primary)]"
        aria-label={`Giờ hiện tại tại TP. Hồ Chí Minh: ${gioHienTai}`}
      >
        {gioHienTai}
      </div>
      <div className="mt-2.5 text-[14px] font-normal leading-snug text-[var(--text-primary)] opacity-75">
        TP. Hồ Chí Minh
      </div>
    </ZabbixWidgetCard>
  );
}

export function ZabbixGlobalView({
  chiSo,
  danhSachHost,
  danhSachSuCo,
  gioHienTai,
  nowMs,
  onChonHost,
}: {
  chiSo: ChiSoZabbixTongQuan;
  danhSachHost: ZabbixHostItem[];
  danhSachSuCo: ZabbixSuCoItem[];
  gioHienTai: string;
  nowMs: number | null;
  onChonHost: (host: ZabbixHostItem) => void;
}) {
  const [locMucDo, setLocMucDo] = useState<MucDoSuCo | null>(null);

  const xuLyChonMucDo = useCallback((mucDo: MucDoSuCo) => {
    setLocMucDo((prev) => (prev === mucDo ? null : mucDo));
  }, []);

  const hostById = useMemo(() => {
    const map = new Map<string, ZabbixHostItem>();
    for (const h of danhSachHost) map.set(h.id, h);
    return map;
  }, [danhSachHost]);

  const danhSachSuCoLoc = useMemo(() => {
    if (locMucDo === null) return danhSachSuCo;
    return danhSachSuCo.filter((item) => item.mucDo === locMucDo);
  }, [danhSachSuCo, locMucDo]);

  return (
    <div className="space-y-3" data-zabbix-board="original">
      {/* Hàng 1: Mức sử dụng hệ thống | Dung lượng đĩa | Đồng hồ Ho Chi Minh */}
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-12 xl:grid-cols-[minmax(0,4.35fr)_minmax(0,5.95fr)_minmax(0,1.7fr)]">
        {/* Widget 1: Mức sử dụng hệ thống */}
        <div className="min-w-0 lg:col-span-8 xl:col-span-1">
          <ZabbixWidgetCard title="Mức sử dụng hệ thống" className="min-h-[186px]">
            <div className="hidden sm:block">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-[var(--zbx-widget-divider)] text-[length:var(--text-caption)] font-normal text-[var(--text-primary)] opacity-65">
                    <th className="py-1.5 pl-3 pr-1.5 font-normal">Máy chủ</th>
                    <th className="px-1.5 py-1.5 font-normal">CPU</th>
                    <th className="py-1.5 pl-1.5 pr-3 font-normal">RAM</th>
                  </tr>
                </thead>
                <tbody>
                  {danhSachHost.map((host) => {
                    const ramUsed = dinhDangDungLuong(host.ramDaDungBytes);
                    const ramTotal = dinhDangDungLuong(host.ramTongBytes);
                    const ramTip =
                      ramUsed && ramTotal
                        ? `RAM: ${ramUsed} / ${ramTotal} (${dinhDangPhanTram2(host.ramPhanTram)})`
                        : null;
                    return (
                      <tr
                        key={host.id}
                        className="border-b border-[var(--zbx-widget-divider)] last:border-b-0 transition-colors [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-surface-hover)]"
                      >
                        <td className="py-2 pl-3 pr-1.5 align-middle">
                          <button
                            type="button"
                            onClick={() => onChonHost(host)}
                            className="max-w-[118px] cursor-pointer truncate text-left text-[length:var(--text-caption)] leading-snug text-[var(--text-primary)] underline decoration-[var(--border-strong)] decoration-dotted underline-offset-[3px] transition-colors [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--info)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
                            title={
                              host.ip
                                ? `Xem chi tiết ${host.ten} (${host.ip})`
                                : `Xem chi tiết ${host.ten}`
                            }
                          >
                            {host.ten}
                          </button>
                        </td>
                        <td className="px-1.5 py-2 align-middle">
                          <ZabbixLedBar value={host.cpuPhanTram} ariaLabel={`CPU ${host.ten}`} />
                        </td>
                        <td className="py-2 pl-1.5 pr-3 align-middle">
                          <ZabbixLedBar
                            value={host.ramPhanTram}
                            ariaLabel={`RAM ${host.ten}`}
                            tooltipText={ramTip}
                          />
                        </td>
                      </tr>
                    );
                  })}
                  {danhSachHost.length === 0 && (
                    <tr>
                      <td
                        colSpan={3}
                        className="px-3.5 py-6 text-center text-[length:var(--text-label)] text-[var(--text-primary)] opacity-65"
                      >
                        Không có máy chủ nào được giám sát.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="divide-y divide-[var(--zbx-widget-divider)] sm:hidden">
              {danhSachHost.map((host) => (
                <div key={`m-sys-${host.id}`} className="space-y-1.5 px-3.5 py-2.5">
                  <button
                    type="button"
                    onClick={() => onChonHost(host)}
                    className="text-left text-[length:var(--text-label)] font-medium text-[var(--text-primary)] underline decoration-dotted underline-offset-2"
                  >
                    {host.ten}
                  </button>
                  <div className="flex items-center justify-between gap-2">
                    <span className="w-10 shrink-0 text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-65">
                      CPU
                    </span>
                    <ZabbixLedBar value={host.cpuPhanTram} ariaLabel={`CPU ${host.ten}`} />
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="w-10 shrink-0 text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-65">
                      RAM
                    </span>
                    <ZabbixLedBar value={host.ramPhanTram} ariaLabel={`RAM ${host.ten}`} />
                  </div>
                </div>
              ))}
            </div>
          </ZabbixWidgetCard>
        </div>

        {/* Widget 2: Dung lượng đĩa */}
        <div className="min-w-0 lg:col-span-12 lg:order-3 xl:order-2 xl:col-span-1">
          <ZabbixWidgetCard title="Dung lượng đĩa" className="min-h-[186px]">
            <div className="hidden md:block">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-[var(--zbx-widget-divider)] text-[length:var(--text-caption)] font-normal text-[var(--text-primary)] opacity-65">
                    <th className="py-1.5 pl-3 pr-1.5 font-normal">Máy chủ</th>
                    {DISK_COLUMNS.map((col, idx) => (
                      <th
                        key={col.ma}
                        className={cn(
                          'py-1.5 font-normal',
                          idx === DISK_COLUMNS.length - 1 ? 'pl-1.5 pr-3' : 'px-1.5',
                        )}
                      >
                        {col.nhan}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {danhSachHost.map((host) => (
                    <tr
                      key={`disk-${host.id}`}
                      className="border-b border-[var(--zbx-widget-divider)] last:border-b-0 transition-colors [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-surface-hover)]"
                    >
                      <td className="py-2 pl-3 pr-1.5 align-middle">
                        <button
                          type="button"
                          onClick={() => onChonHost(host)}
                          className="max-w-[118px] cursor-pointer truncate text-left text-[length:var(--text-caption)] leading-snug text-[var(--text-primary)] underline decoration-[var(--border-strong)] decoration-dotted underline-offset-[3px] transition-colors [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--info)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
                        >
                          {host.ten}
                        </button>
                      </td>
                      {DISK_COLUMNS.map((col, idx) => {
                        const disk = timODiaTheoMa(host, col.ma);
                        const usedStr = disk ? dinhDangDungLuong(disk.daDungBytes) : null;
                        const totalStr = disk ? dinhDangDungLuong(disk.tongBytes) : null;
                        const tip = disk
                          ? usedStr && totalStr
                            ? `${disk.nhan}: ${usedStr} / ${totalStr} (${dinhDangPhanTram2(disk.phanTramDaDung)})`
                            : `${disk.nhan}: ${dinhDangPhanTram2(disk.phanTramDaDung)}`
                          : null;
                        return (
                          <td
                            key={`${host.id}-${col.ma}`}
                            className={cn(
                              'py-2 align-middle',
                              idx === DISK_COLUMNS.length - 1 ? 'pl-1.5 pr-3' : 'px-1.5',
                            )}
                          >
                            {disk ? (
                              <ZabbixLedBar
                                value={disk.phanTramDaDung}
                                ariaLabel={`${col.nhan} ${host.ten}`}
                                tooltipText={tip}
                              />
                            ) : (
                              <span className="inline-block h-[17px]" aria-hidden="true" />
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="divide-y divide-[var(--zbx-widget-divider)] md:hidden">
              {danhSachHost.map((host) => (
                <div key={`m-disk-${host.id}`} className="space-y-1.5 px-3.5 py-2.5">
                  <button
                    type="button"
                    onClick={() => onChonHost(host)}
                    className="text-left text-[length:var(--text-label)] font-medium text-[var(--text-primary)] underline decoration-dotted underline-offset-2"
                  >
                    {host.ten}
                  </button>
                  {DISK_COLUMNS.map((col) => {
                    const disk = timODiaTheoMa(host, col.ma);
                    if (!disk) return null;
                    return (
                      <div
                        key={`m-${host.id}-${col.ma}`}
                        className="flex items-center justify-between gap-2"
                      >
                        <span className="w-12 shrink-0 text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-65">
                          {col.nhan}
                        </span>
                        <ZabbixLedBar
                          value={disk.phanTramDaDung}
                          ariaLabel={`${col.nhan} ${host.ten}`}
                        />
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </ZabbixWidgetCard>
        </div>

        {/* Widget 3: Đồng hồ Ho Chi Minh */}
        <div className="min-w-0 lg:col-span-4 lg:order-2 xl:order-3 xl:col-span-1">
          <ZabbixClockWidget gioHienTai={gioHienTai} />
        </div>
      </div>

      {/* Hàng 2: Host availability | Vấn đề nghiêm trọng */}
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-5 xl:col-span-4">
          <ZabbixWidgetCard title="Tình trạng máy chủ" bodyClassName="p-0">
            <div className="grid flex-1 grid-cols-2 sm:grid-cols-5">
              <div className="flex min-h-[118px] flex-col items-center justify-center bg-[var(--zbx-avail-ok)] px-1.5 py-4 text-center text-[var(--zbx-ink)]">
                <span className="text-[20px] font-medium leading-tight tabular-nums">
                  {dinhDangSo(chiSo.hostHoatDong)}
                </span>
                <span className="mt-1 text-[length:var(--text-caption)] font-normal leading-snug">Trực tuyến</span>
              </div>
              <div className="flex min-h-[118px] flex-col items-center justify-center bg-[var(--zbx-avail-err)] px-1.5 py-4 text-center text-[var(--zbx-ink)]">
                <span className="text-[20px] font-medium leading-tight tabular-nums">
                  {dinhDangSo(chiSo.hostMatKetNoi)}
                </span>
                <span className="mt-1 text-[length:var(--text-caption)] font-normal leading-snug">Mất kết nối</span>
              </div>
              <div className="flex min-h-[118px] flex-col items-center justify-center bg-[var(--zbx-avail-mixed)] px-1.5 py-4 text-center text-[var(--zbx-ink)]">
                <span className="text-[20px] font-medium leading-tight tabular-nums">
                  {dinhDangSo(chiSo.hostMixed)}
                </span>
                <span className="mt-1 text-[length:var(--text-caption)] font-normal leading-snug">Hỗn hợp</span>
              </div>
              <div className="flex min-h-[118px] flex-col items-center justify-center bg-[var(--zbx-avail-unknown)] px-1.5 py-4 text-center text-[var(--zbx-ink)]">
                <span className="text-[20px] font-medium leading-tight tabular-nums">
                  {dinhDangSo(chiSo.hostKhongRo)}
                </span>
                <span className="mt-1 text-[length:var(--text-caption)] font-normal leading-snug">Không rõ</span>
              </div>
              <div className="col-span-2 flex min-h-[88px] flex-col items-center justify-center bg-[var(--bg-table-group)] px-1.5 py-4 text-center text-[var(--text-primary)] sm:col-span-1 sm:min-h-[118px]">
                <span className="text-[20px] font-medium leading-tight tabular-nums">
                  {dinhDangSo(chiSo.tongHost)}
                </span>
                <span className="mt-1 text-[length:var(--text-caption)] font-normal leading-snug">Tổng cộng</span>
              </div>
            </div>
          </ZabbixWidgetCard>
        </div>

        <div className="min-w-0 lg:col-span-7 xl:col-span-8">
          <ZabbixWidgetCard title="Sự cố theo mức độ" bodyClassName="p-0">
            <div className="grid flex-1 grid-cols-2 sm:grid-cols-3 md:grid-cols-6">
              {SEVERITY_TILES.map((tile) => {
                const count = chiSo.suCoTheoMucDo[tile.key] ?? 0;
                const isActive = locMucDo === tile.mucDo;
                const isDimmed = locMucDo !== null && !isActive;
                return (
                  <button
                    key={tile.key}
                    type="button"
                    onClick={() => xuLyChonMucDo(tile.mucDo)}
                    aria-pressed={isActive}
                    aria-label={`Lọc sự cố mức ${tile.nhan}: ${count}`}
                    style={{ backgroundColor: tile.bgVar }}
                    className={cn(
                      'flex min-h-[118px] cursor-pointer flex-col items-center justify-center px-2 py-4 text-center text-[var(--zbx-ink)] transition-opacity duration-[var(--duration-fast)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--text-primary)]',
                      isDimmed && 'opacity-55 [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-85',
                      isActive && 'ring-2 ring-inset ring-[var(--zbx-ink)]',
                    )}
                  >
                    <span
                      className={cn(
                        'text-[20px] font-medium leading-tight tabular-nums',
                        count > 0 && 'underline decoration-dotted underline-offset-[4px]',
                      )}
                    >
                      {dinhDangSo(count)}
                    </span>
                    <span className="mt-1 text-[length:var(--text-caption)] font-normal leading-snug">{tile.nhan}</span>
                  </button>
                );
              })}
            </div>
          </ZabbixWidgetCard>
        </div>
      </div>

      {/* Hàng 3: Current problems (Chỉ xem — Read-Only, không có cột Cập nhật) */}
      <ZabbixWidgetCard
        title="Sự cố đang mở"
        headerAction={
          locMucDo !== null ? (
            <div className="flex flex-wrap items-center gap-1.5 text-[length:var(--text-caption)]">
              <span className="text-[var(--text-primary)] opacity-70">
                Đang lọc: {nhanMucDo(locMucDo)}
              </span>
              <TableClearFilterButton
                onClick={() => setLocMucDo(null)}
                className="h-7 min-h-7 px-2.5 text-[length:var(--text-caption)] md:min-h-7"
              />
            </div>
          ) : null
        }
      >
        {danhSachSuCoLoc.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 px-4 py-10 text-center">
            <CheckCircle2 className="h-6 w-6 text-[var(--success)]" aria-hidden="true" />
            <p className="text-[length:var(--text-label)] font-medium text-[var(--text-primary)]">
              {locMucDo !== null
                ? 'Không có sự cố nào thuộc mức độ đang chọn.'
                : 'Không có sự cố nào đang mở trên hệ thống.'}
            </p>
            {locMucDo !== null && (
              <TableClearFilterButton onClick={() => setLocMucDo(null)} />
            )}
          </div>
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-[var(--zbx-widget-divider)] text-[length:var(--text-caption)] font-normal text-[var(--text-primary)] opacity-65">
                    <th className="w-[136px] whitespace-nowrap py-1.5 pl-3 pr-1.5 text-right font-normal xl:w-[156px] xl:pl-3.5 xl:pr-2">
                      Thời điểm <span aria-hidden="true">▾</span>
                    </th>
                    <th className="w-[16px] p-0 xl:w-[18px]" aria-label="Mốc thời gian" />
                    <th className="w-[104px] px-2 py-1.5 font-normal xl:w-[136px] xl:px-2.5">
                      Máy chủ
                    </th>
                    <th className="px-2 py-1.5 font-normal xl:px-2.5">Sự cố · Mức độ</th>
                    <th className="w-[88px] whitespace-nowrap px-2 py-1.5 font-normal xl:w-[108px] xl:px-2.5">
                      Thời lượng
                    </th>
                    <th className="w-[24%] min-w-[140px] py-1.5 pl-2 pr-3 font-normal xl:w-[27%] xl:min-w-[210px] xl:pr-3.5">
                      Thẻ
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {danhSachSuCoLoc.map((suCo, index) => {
                    const dt = tachThoiDiemZabbix(suCo.thoiDiem);
                    const prevDt =
                      index > 0 ? tachThoiDiemZabbix(danhSachSuCoLoc[index - 1]!.thoiDiem) : null;
                    const hienMocThang =
                      prevDt !== null && prevDt.khoaThang !== dt.khoaThang && prevDt.thang > 0;
                    const matchedHost = suCo.hostId ? hostById.get(suCo.hostId) ?? null : null;

                    return (
                      <Fragment key={suCo.id}>
                        {hienMocThang && (
                          <tr className="h-[30px]">
                            <td className="whitespace-nowrap py-1 pl-3 pr-1.5 text-right text-[length:var(--text-caption)] font-normal text-[var(--text-primary)] xl:pl-3.5 xl:pr-2">
                              Tháng {prevDt.thang}
                            </td>
                            <td className="relative w-[16px] p-0 xl:w-[18px]">
                              <span
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-[var(--info)]"
                              />
                              <span
                                aria-hidden="true"
                                className="pointer-events-none absolute left-1/2 top-1/2 h-[7px] w-[7px] -translate-x-1/2 -translate-y-1/2 rounded-full border-[1.5px] border-[var(--info)] bg-[var(--bg-surface)]"
                              />
                            </td>
                            <td colSpan={4} />
                          </tr>
                        )}
                        <tr className="border-b border-[var(--zbx-widget-divider)] last:border-b-0 transition-colors [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-surface-hover)]">
                          <td className="whitespace-nowrap py-2 pl-3 pr-1.5 text-right align-top text-[length:var(--text-caption)] tabular-nums text-[var(--info)] xl:pl-3.5 xl:pr-2">
                            {dt.chuoi}
                          </td>

                          <td className="relative w-[16px] p-0 align-top xl:w-[18px]">
                            <span
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-[var(--info)]"
                            />
                            <span
                              aria-hidden="true"
                              className="pointer-events-none absolute left-1/2 top-[13px] h-[5px] w-[5px] -translate-x-1/2 rounded-full bg-[var(--info)]"
                            />
                          </td>

                          <td className="px-2 py-2 align-top text-[length:var(--text-caption)] leading-snug text-[var(--text-primary)] xl:px-2.5 xl:text-[length:var(--text-caption)]">
                            {matchedHost ? (
                              <button
                                type="button"
                                onClick={() => onChonHost(matchedHost)}
                                className="cursor-pointer text-left underline decoration-[var(--border-strong)] decoration-dotted underline-offset-[3px] transition-colors [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--info)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
                              >
                                {matchedHost.ten}
                              </button>
                            ) : (
                              <span>{suCo.tenHost ?? '—'}</span>
                            )}
                          </td>

                          <td
                            className="border-y border-[var(--bg-surface)] px-2.5 py-2 align-top text-[length:var(--text-caption)] leading-snug text-[var(--zbx-ink)] xl:text-[length:var(--text-caption)]"
                            style={{ backgroundColor: mauNenMucDo(suCo.mucDo) }}
                          >
                            <span className="break-words">{suCo.ten}</span>
                          </td>

                          <td className="whitespace-nowrap px-2 py-2 align-top text-[length:var(--text-caption)] tabular-nums text-[var(--text-primary)] xl:px-2.5">
                            {dinhDangThoiLuongZabbix(suCo.thoiDiem, nowMs)}
                          </td>

                          <td className="py-2 pl-2 pr-3 align-top xl:pr-3.5">
                            <ZabbixTagsCell tags={suCo.tags} />
                          </td>
                        </tr>
                      </Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="divide-y divide-[var(--zbx-widget-divider)] md:hidden">
              {danhSachSuCoLoc.map((suCo) => {
                const dt = tachThoiDiemZabbix(suCo.thoiDiem);
                const matchedHost = suCo.hostId ? hostById.get(suCo.hostId) ?? null : null;
                return (
                  <article key={`m-prob-${suCo.id}`} className="space-y-2 p-3">
                    <div
                      className="rounded-[4px] px-2.5 py-2 text-[length:var(--text-label)] leading-snug text-[var(--zbx-ink)]"
                      style={{ backgroundColor: mauNenMucDo(suCo.mucDo) }}
                    >
                      <span className="break-words">{suCo.ten}</span>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[length:var(--text-caption)]">
                      {matchedHost ? (
                        <button
                          type="button"
                          onClick={() => onChonHost(matchedHost)}
                          className="font-medium text-[var(--text-primary)] underline decoration-dotted underline-offset-2"
                        >
                          {matchedHost.ten}
                        </button>
                      ) : (
                        <span className="font-medium text-[var(--text-primary)]">
                          {suCo.tenHost ?? '—'}
                        </span>
                      )}
                      <span className="tabular-nums text-[var(--info)]">{dt.chuoi}</span>
                    </div>
                    <div className="text-[length:var(--text-caption)] tabular-nums text-[var(--text-primary)] opacity-70">
                      Thời lượng: {dinhDangThoiLuongZabbix(suCo.thoiDiem, nowMs)}
                    </div>
                    {suCo.tags.length > 0 && <ZabbixTagsCell tags={suCo.tags} />}
                  </article>
                );
              })}
            </div>
          </>
        )}
      </ZabbixWidgetCard>
    </div>
  );
}

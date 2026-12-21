'use client';

import {
  MA_QUYEN,
  type CauHinhZabbixTrangThai,
  type GiamSatZabbixTongQuanResponse,
  type TrangThaiHostZabbix,
  type ZabbixHostItem,
} from '@qltsbv/types';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';
import { ZabbixCauHinhDialog } from '@/components/giam-sat/zabbix-cau-hinh-dialog';
import { ZabbixGlobalView } from '@/components/giam-sat/zabbix-global-view';
import { ZabbixHostDetailDialog } from '@/components/giam-sat/zabbix-host-detail-dialog';
import {
  SEVERITY_TILES,
  ZBX_CLOCK_FMT,
  ZabbixLedBar,
  ZabbixTagsCell,
  boDauTiengViet,
  dinhDangPhanTram2,
  dinhDangThoiLuongZabbix,
  dinhDangUptime,
  mauNenMucDo,
  nhanMucDo,
  tachThoiDiemZabbix,
  thongTinKetNoi,
  thongTinTrangThaiHost,
} from '@/components/giam-sat/zabbix-shared';
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  HardDrive,
  Layers,
  LayoutGrid,
  Pause,
  Play,
  RefreshCw,
  ServerStack,
  Settings2,
  ShieldAlert,
} from '@/components/icons/qltsbv-icons';
import { BaoVeTrang } from '@/components/phan-quyen/bao-ve-quyen';
import { Button } from '@/components/ui/button';
import { RefreshSpinIcon } from '@/components/ui/refresh-spin-icon';
import {
  DataTable,
  DataTableBody,
  DataTableCard,
  DataTableHead,
  DataTableRow,
  DataTableScroll,
  DataTableTd,
  DataTableTh,
} from '@/components/ui/data-table';
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/empty-error-state';
import { MacSearchInput } from '@/components/ui/mac-search-input';
import { MacSelect } from '@/components/ui/mac-select';
import { PageHeader } from '@/components/ui/page-header';
import {
  MacSegmentedControl,
  MacTabStage,
} from '@/components/ui/segmented-control';
import { TableClearFilterButton, TableToolbar } from '@/components/ui/table-toolbar';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { useNguoiDungHienTai } from '@/hooks/use-nguoi-dung-hien-tai';
import { ApiClientError, goiApi } from '@/lib/api-client';
import { dinhDangNgayGio, dinhDangSo } from '@/lib/format';
import { TEN_TRANG } from '@/lib/thuat-ngu';
import { cn } from '@/lib/utils';

type TabGiamSat = 'tong-quan' | 'may-chu' | 'su-co' | 'nhom';
type LocTrangThaiHost = 'tat-ca' | TrangThaiHostZabbix;
type LocMucDoSuCo = 'tat-ca' | '5' | '4' | '3' | '2' | '1' | '0';

const THU_TU_TAB: ReadonlyArray<TabGiamSat> = ['tong-quan', 'may-chu', 'su-co', 'nhom'];

function ZabbixDashboardSkeleton() {
  return (
    <div className="space-y-3" aria-busy="true">
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-12 xl:grid-cols-[minmax(0,4.35fr)_minmax(0,5.95fr)_minmax(0,1.7fr)]">
        <Skeleton className="h-[196px] rounded-[var(--radius-12)] lg:col-span-8 xl:col-span-1" />
        <Skeleton className="h-[196px] rounded-[var(--radius-12)] lg:col-span-12 xl:col-span-1" />
        <Skeleton className="h-[196px] rounded-[var(--radius-12)] lg:col-span-4 xl:col-span-1" />
      </div>
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
        <Skeleton className="h-[168px] rounded-[var(--radius-12)] lg:col-span-5 xl:col-span-4" />
        <Skeleton className="h-[168px] rounded-[var(--radius-12)] lg:col-span-7 xl:col-span-8" />
      </div>
      <Skeleton className="h-[240px] rounded-[var(--radius-12)]" />
    </div>
  );
}

function oDiaCaoNhat(host: ZabbixHostItem): { nhan: string; phanTram: number } | null {
  if (host.oDia.length === 0) return null;
  let maxDisk = host.oDia[0]!;
  for (const d of host.oDia) {
    if (d.phanTramDaDung > maxDisk.phanTramDaDung) maxDisk = d;
  }
  return { nhan: maxDisk.nhan, phanTram: maxDisk.phanTramDaDung };
}

function NoiDungGiamSat() {
  const queryClient = useQueryClient();
  const { coQuyen } = useNguoiDungHienTai();
  const coQuyenCauHinh = coQuyen(MA_QUYEN.CAU_HINH_QUAN_LY);

  const [tab, setTab] = useState<TabGiamSat>('tong-quan');

  const [moCauHinh, setMoCauHinh] = useState(false);
  const [hostDangXem, setHostDangXem] = useState<ZabbixHostItem | null>(null);

  // Bộ lọc tab Máy chủ
  const [tuKhoaHost, setTuKhoaHost] = useState('');
  const [locTrangThaiHost, setLocTrangThaiHost] = useState<LocTrangThaiHost>('tat-ca');
  const [locNhomHost, setLocNhomHost] = useState('tat-ca');

  // Bộ lọc tab Sự cố
  const [tuKhoaSuCo, setTuKhoaSuCo] = useState('');
  const [locMucDoTab, setLocMucDoTab] = useState<LocMucDoSuCo>('tat-ca');
  const [locHostSuCo, setLocHostSuCo] = useState('tat-ca');

  // Đồng hồ Ho Chi Minh & thời lượng chạy hoàn toàn phía client để tránh hydration mismatch
  const [gioHienTai, setGioHienTai] = useState<string>('--:--');
  const [nowMs, setNowMs] = useState<number | null>(null);
  const boQuaCacheRef = useRef(false);

  useEffect(() => {
    const capNhatDongHo = () => {
      const now = new Date();
      setGioHienTai(ZBX_CLOCK_FMT.format(now));
      setNowMs(now.getTime());
    };
    capNhatDongHo();
    const timer = window.setInterval(capNhatDongHo, 15_000);
    return () => window.clearInterval(timer);
  }, []);

  const truyVan = useQuery({
    queryKey: ['giam-sat', 'zabbix', 'tong-quan'],
    queryFn: () => {
      const force = boQuaCacheRef.current;
      boQuaCacheRef.current = false;
      return goiApi<GiamSatZabbixTongQuanResponse>(
        force ? '/giam-sat/zabbix/tong-quan?lamMoi=1' : '/giam-sat/zabbix/tong-quan',
      );
    },
    placeholderData: keepPreviousData,
    staleTime: 15_000,
    refetchInterval: (query) => {
      const st = query.state.data?.trangThai;
      if (st === 'TAM_DUNG' || st === 'LOI_XAC_THUC' || st === 'CHUA_CAU_HINH') {
        return false;
      }
      return 30_000;
    },
    refetchOnWindowFocus: true,
    retry: 1,
  });

  const doiTrangThaiMutation = useMutation({
    mutationFn: (choPhepKetNoi: boolean) =>
      goiApi<CauHinhZabbixTrangThai>('/giam-sat/zabbix/trang-thai', {
        method: 'PATCH',
        body: JSON.stringify({ choPhepKetNoi }),
      }),
    onSuccess: (res) => {
      toast.success(
        res.choPhepKetNoi
          ? 'Đã kết nối lại máy chủ giám sát Zabbix.'
          : 'Đã tạm dừng kết nối giám sát Zabbix.',
      );
      boQuaCacheRef.current = true;
      void queryClient.invalidateQueries({ queryKey: ['giam-sat', 'zabbix'] });
    },
    onError: (err) => {
      toast.error(
        err instanceof ApiClientError
          ? err.message
          : 'Không thể cập nhật trạng thái kết nối Zabbix.',
      );
    },
  });

  const duLieu = truyVan.data;
  const ketNoi = thongTinKetNoi(duLieu?.trangThai);
  const daKetNoi = duLieu?.trangThai === 'KET_NOI' && duLieu.chiSo !== null;
  const dangTamDung = duLieu?.trangThai === 'TAM_DUNG' || duLieu?.choPhepKetNoi === false;

  const lamMoiDuLieu = useCallback(() => {
    boQuaCacheRef.current = true;
    void truyVan.refetch();
  }, [truyVan]);

  const xuLyDaLuuCauHinh = useCallback(() => {
    boQuaCacheRef.current = true;
    void queryClient.invalidateQueries({ queryKey: ['giam-sat', 'zabbix'] });
  }, [queryClient]);

  const moChiTietHost = useCallback((host: ZabbixHostItem) => {
    setHostDangXem(host);
  }, []);

  const danhSachHost = useMemo(() => duLieu?.danhSachHost ?? [], [duLieu?.danhSachHost]);
  const danhSachSuCo = useMemo(() => duLieu?.danhSachSuCo ?? [], [duLieu?.danhSachSuCo]);
  const danhSachNhom = useMemo(() => duLieu?.danhSachNhom ?? [], [duLieu?.danhSachNhom]);
  const danhSachNhomChiTiet = useMemo(
    () => duLieu?.danhSachNhomChiTiet ?? [],
    [duLieu?.danhSachNhomChiTiet],
  );
  const chiSo = duLieu?.chiSo ?? null;

  const hostById = useMemo(() => {
    const map = new Map<string, ZabbixHostItem>();
    for (const h of danhSachHost) map.set(h.id, h);
    return map;
  }, [danhSachHost]);

  const danhSachHostLoc = useMemo(() => {
    const q = boDauTiengViet(tuKhoaHost.trim());
    return danhSachHost.filter((h) => {
      if (locTrangThaiHost !== 'tat-ca' && h.trangThai !== locTrangThaiHost) return false;
      if (locNhomHost !== 'tat-ca' && !h.nhom.includes(locNhomHost)) return false;
      if (!q) return true;
      return (
        boDauTiengViet(h.ten).includes(q) ||
        boDauTiengViet(h.maHost).includes(q) ||
        boDauTiengViet(h.ip ?? '').includes(q) ||
        boDauTiengViet(h.heDieuHanh ?? '').includes(q)
      );
    });
  }, [danhSachHost, tuKhoaHost, locTrangThaiHost, locNhomHost]);

  const danhSachSuCoLoc = useMemo(() => {
    const q = boDauTiengViet(tuKhoaSuCo.trim());
    return danhSachSuCo.filter((sc) => {
      if (locMucDoTab !== 'tat-ca' && String(sc.mucDo) !== locMucDoTab) return false;
      if (locHostSuCo !== 'tat-ca' && sc.hostId !== locHostSuCo) return false;
      if (!q) return true;
      const tagsText = sc.tags.map((t) => `${t.tag} ${t.value}`).join(' ');
      return (
        boDauTiengViet(sc.ten).includes(q) ||
        boDauTiengViet(sc.tenHost ?? '').includes(q) ||
        boDauTiengViet(tagsText).includes(q)
      );
    });
  }, [danhSachSuCo, tuKhoaSuCo, locMucDoTab, locHostSuCo]);

  const coLocHost =
    Boolean(tuKhoaHost.trim()) || locTrangThaiHost !== 'tat-ca' || locNhomHost !== 'tat-ca';
  const coLocSuCo =
    Boolean(tuKhoaSuCo.trim()) || locMucDoTab !== 'tat-ca' || locHostSuCo !== 'tat-ca';

  return (
    <div className="flex min-w-0 flex-col gap-3.5 md:min-h-[calc(100dvh-96px)] lg:min-h-[calc(100dvh-84px)]">
      <PageHeader
        title={TEN_TRANG.GIAM_SAT}
        actions={
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <span
              className="inline-flex items-center gap-2.5 whitespace-nowrap text-[length:var(--text-label)]"
              aria-live="polite"
            >
              <span
                className={cn('inline-flex items-center gap-1.5 font-medium', ketNoi.chuClass)}
              >
                <span
                  className={cn('h-2 w-2 shrink-0 rounded-full', ketNoi.chamClass)}
                  aria-hidden="true"
                />
                <span>{ketNoi.nhan}</span>
              </span>
              {duLieu?.phienBan && !dangTamDung && (
                <>
                  <span
                    aria-hidden="true"
                    className="hidden h-3.5 w-px shrink-0 bg-[var(--apple-gray-3)] sm:inline-block"
                  />
                  <span className="hidden font-normal tabular-nums text-[var(--text-primary)] opacity-75 sm:inline">
                    <span className="sr-only"> — </span>
                    Zabbix {duLieu.phienBan}
                  </span>
                </>
              )}
            </span>

            {coQuyenCauHinh && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => doiTrangThaiMutation.mutate(dangTamDung)}
                    disabled={doiTrangThaiMutation.isPending}
                    aria-label={dangTamDung ? 'Kết nối lại Zabbix' : 'Tạm dừng kết nối Zabbix'}
                  >
                    {dangTamDung ? (
                      <Play className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Pause className="h-4 w-4" aria-hidden="true" />
                    )}
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="bottom">
                  {dangTamDung ? 'Kết nối lại Zabbix' : 'Tạm dừng kết nối'}
                </TooltipContent>
              </Tooltip>
            )}

            {coQuyenCauHinh && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => setMoCauHinh(true)}
                    aria-label="Cấu hình kết nối Zabbix"
                  >
                    <Settings2 className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="bottom">Cấu hình</TooltipContent>
              </Tooltip>
            )}

            {!dangTamDung && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={lamMoiDuLieu}
                    disabled={truyVan.isFetching}
                    aria-busy={truyVan.isFetching || undefined}
                    aria-label="Làm mới dữ liệu giám sát"
                  >
                    <RefreshSpinIcon dangTai={truyVan.isFetching} className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="bottom">Làm mới dữ liệu</TooltipContent>
              </Tooltip>
            )}

            {duLieu?.zabbixDashboardUrl && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                asChild
                className="shrink-0"
              >
                <a href={duLieu.zabbixDashboardUrl} target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Mở Zabbix</span>
                </a>
              </Button>
            )}
          </div>
        }
      />

      {truyVan.isLoading && !duLieu ? (
        <ZabbixDashboardSkeleton />
      ) : truyVan.isError && !duLieu ? (
        <ErrorState
          tieuDe="Chưa tải được dữ liệu giám sát Zabbix"
          thongDiep={
            truyVan.error instanceof Error
              ? truyVan.error.message
              : 'Hệ thống tạm thời chưa phản hồi.\nKiểm tra kết nối máy chủ rồi thử lại.'
          }
          onThuLai={lamMoiDuLieu}
        />
      ) : dangTamDung ? (
        <EmptyState
          bieuTuong={Pause}
          tieuDe="Kết nối Zabbix đang tạm dừng"
          moTa={
            duLieu?.thongBao ||
            'Hệ thống đang tạm ngắt việc lấy dữ liệu từ Zabbix.\nNhấn "Kết nối lại" khi cần tiếp tục theo dõi.'
          }
          hanhDong={
            <div className="flex flex-wrap items-center justify-center gap-2">
              {coQuyenCauHinh && (
                <Button
                  type="button"
                  size="sm"
                  onClick={() => doiTrangThaiMutation.mutate(true)}
                  dangTai={doiTrangThaiMutation.isPending}
                >
                  Kết nối lại
                </Button>
              )}
              {coQuyenCauHinh && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setMoCauHinh(true)}
                >
                  Cấu hình
                </Button>
              )}
            </div>
          }
        />
      ) : !daKetNoi || !chiSo ? (
        <EmptyState
          bieuTuong={ShieldAlert}
          tieuDe={
            duLieu?.trangThai === 'LOI_XAC_THUC'
              ? 'Chưa xác thực được kết nối Zabbix'
              : duLieu?.trangThai === 'MAT_KET_NOI'
                ? 'Chưa kết nối được máy chủ Zabbix'
                : 'Chưa cấu hình máy chủ Zabbix'
          }
          moTa={
            duLieu?.thongBao ||
            'Thiết lập địa chỉ máy chủ và API token trong mục "Cấu hình" để bắt đầu giám sát.'
          }
          hanhDong={
            <div className="flex flex-wrap items-center justify-center gap-2">
              {coQuyenCauHinh && (
                <Button type="button" size="sm" onClick={() => setMoCauHinh(true)}>
                  Cấu hình
                </Button>
              )}
              <Button type="button" variant="outline" size="sm" onClick={lamMoiDuLieu}>
                Thử lại
              </Button>
            </div>
          }
        />
      ) : (
        <div className="flex min-h-0 flex-1 flex-col gap-3">
          {/* Thanh chuyển 4 Tab + mốc cập nhật */}
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <MacSegmentedControl<TabGiamSat>
              vaiTro="tablist"
              cuonNgang
              nhanAria="Chuyển chế độ xem giám sát Zabbix"
              giaTri={tab}
              onChange={setTab}
              danhSach={[
                { giaTri: 'tong-quan', nhan: 'Tổng quan' },
                { giaTri: 'may-chu', nhan: 'Máy chủ' },
                { giaTri: 'su-co', nhan: 'Sự cố' },
                { giaTri: 'nhom', nhan: 'Nhóm máy chủ' },
              ]}
            />

            {duLieu.capNhatLuc && (
              <span className="hidden items-center gap-2.5 whitespace-nowrap text-[length:var(--text-caption)] tabular-nums md:inline-flex">
                <span className="text-[var(--text-primary)] opacity-75">
                  Cập nhật {dinhDangNgayGio(duLieu.capNhatLuc)}
                </span>
                <span className="sr-only"> — </span>
                <span
                  aria-hidden="true"
                  className="h-3.5 w-px shrink-0 bg-[var(--apple-gray-3)]"
                />
                <span className="inline-flex items-center gap-1.5 text-[var(--text-primary)] opacity-75">
                  <RefreshCw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Làm mới mỗi 30&nbsp;giây</span>
                </span>
              </span>
            )}
          </div>

          {/* Nội dung theo từng tab — chuyển cảnh 2 lớp đồng nhịp ngắt mượt */}
          <MacTabStage<TabGiamSat>
            activeKey={tab}
            order={THU_TU_TAB}
            fillHeight
            panelRole="tabpanel"
            renderPanel={(panelTab) => (
              <>
            {panelTab === 'tong-quan' && (
              <ZabbixGlobalView
                chiSo={chiSo}
                danhSachHost={danhSachHost}
                danhSachSuCo={danhSachSuCo}
                gioHienTai={gioHienTai}
                nowMs={nowMs}
                onChonHost={moChiTietHost}
              />
            )}

            {panelTab === 'may-chu' && (
              <div className="flex min-h-0 flex-1 flex-col gap-3">
                <TableToolbar
                  wrap
                  search={
                    <MacSearchInput
                      value={tuKhoaHost}
                      onValueChange={setTuKhoaHost}
                      placeholder="Tìm máy chủ, IP, hệ điều hành..."
                    />
                  }
                  filter={
                    <>
                      <MacSelect
                        size="sm"
                        align="end"
                        searchable={false}
                        ariaLabel="Lọc trạng thái máy chủ"
                        value={locTrangThaiHost}
                        onChange={(v) => setLocTrangThaiHost(v as LocTrangThaiHost)}
                        active={locTrangThaiHost !== 'tat-ca'}
                        options={[
                          { value: 'tat-ca', label: 'Tất cả', triggerLabel: 'Trạng thái' },
                          { value: 'HOAT_DONG', label: 'Trực tuyến' },
                          { value: 'MAT_KET_NOI', label: 'Mất kết nối' },
                          { value: 'CHUA_XAC_DINH', label: 'Không rõ' },
                          { value: 'TAM_TAT', label: 'Tạm tắt' },
                        ]}
                      />
                      {danhSachNhom.length > 1 && (
                        <MacSelect
                          size="sm"
                          align="end"
                          ariaLabel="Lọc theo nhóm máy chủ"
                          value={locNhomHost}
                          onChange={setLocNhomHost}
                          active={locNhomHost !== 'tat-ca'}
                          searchPlaceholder="Tìm nhóm máy chủ..."
                          options={[
                            { value: 'tat-ca', label: 'Tất cả', triggerLabel: 'Nhóm' },
                            ...danhSachNhom.map((g) => ({ value: g, label: g })),
                          ]}
                        />
                      )}
                      {coLocHost && (
                        <TableClearFilterButton
                          onClick={() => {
                            setTuKhoaHost('');
                            setLocTrangThaiHost('tat-ca');
                            setLocNhomHost('tat-ca');
                          }}
                        />
                      )}
                    </>
                  }
                />

                {danhSachHostLoc.length === 0 ? (
                  <EmptyState
                    bieuTuong={ServerStack}
                    tieuDe="Không tìm thấy máy chủ phù hợp"
                    moTa='Thử đổi từ khóa hoặc nhấn "Đặt lại" để xem toàn bộ máy chủ.'
                    hanhDong={
                      coLocHost ? (
                        <TableClearFilterButton
                          onClick={() => {
                            setTuKhoaHost('');
                            setLocTrangThaiHost('tat-ca');
                            setLocNhomHost('tat-ca');
                          }}
                        />
                      ) : undefined
                    }
                  />
                ) : (
                  <>
                    <DataTableCard className="hidden min-h-0 md:flex md:flex-1 md:flex-col">
                      <DataTableScroll className="min-h-0 flex-1">
                        <DataTable>
                          <DataTableHead>
                            <tr>
                              <DataTableTh>Trạng thái</DataTableTh>
                              <DataTableTh>Máy chủ</DataTableTh>
                              <DataTableTh>Địa chỉ IP</DataTableTh>
                              <DataTableTh>CPU</DataTableTh>
                              <DataTableTh>RAM</DataTableTh>
                              <DataTableTh>Ổ đĩa đầy nhất</DataTableTh>
                              <DataTableTh className="text-right">Sự cố</DataTableTh>
                            </tr>
                          </DataTableHead>
                          <DataTableBody>
                            {danhSachHostLoc.map((host) => {
                              const tt = thongTinTrangThaiHost(host.trangThai);
                              const maxDisk = oDiaCaoNhat(host);
                              const uptime = dinhDangUptime(host.uptimeGiay);
                              return (
                                <DataTableRow
                                  key={host.id}
                                  onClick={() => moChiTietHost(host)}
                                  className="cursor-pointer"
                                >
                                  <DataTableTd className="whitespace-nowrap">
                                    <span
                                      className={cn(
                                        'inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-[length:var(--text-caption)] font-medium whitespace-nowrap',
                                        tt.badgeClass,
                                      )}
                                    >
                                      {tt.nhan}
                                    </span>
                                  </DataTableTd>
                                  <DataTableTd>
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        moChiTietHost(host);
                                      }}
                                      className="cursor-pointer text-left text-[length:var(--text-label)] font-medium text-[var(--text-primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
                                    >
                                      {host.ten}
                                    </button>
                                    {host.heDieuHanh || uptime ? (
                                      <div className="mt-0.5 flex min-w-0 items-center gap-2.5 text-[length:var(--text-caption)]">
                                        {host.heDieuHanh && (
                                          <span className="inline-flex min-w-0 items-center gap-1.5 text-[var(--text-primary)] opacity-75">
                                            <LayoutGrid
                                              className="h-3.5 w-3.5 shrink-0"
                                              aria-hidden="true"
                                            />
                                            <span className="truncate">{host.heDieuHanh}</span>
                                          </span>
                                        )}
                                        {host.heDieuHanh && uptime && (
                                          <>
                                            <span className="sr-only"> — </span>
                                            <span
                                              aria-hidden="true"
                                              className="h-3.5 w-px shrink-0 bg-[var(--apple-gray-3)]"
                                            />
                                          </>
                                        )}
                                        {uptime && (
                                          <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap tabular-nums text-[var(--text-primary)] opacity-75">
                                            <Clock
                                              className="h-3.5 w-3.5 shrink-0"
                                              aria-hidden="true"
                                            />
                                            <span>Chạy liên tục {uptime}</span>
                                          </span>
                                        )}
                                      </div>
                                    ) : (
                                      <p className="mt-0.5 truncate text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-75">
                                        {host.maHost}
                                      </p>
                                    )}
                                  </DataTableTd>
                                  <DataTableTd className="whitespace-nowrap font-mono text-[length:var(--text-caption)] tabular-nums">
                                    {host.ip ?? '—'}
                                  </DataTableTd>
                                  <DataTableTd>
                                    <ZabbixLedBar
                                      value={host.cpuPhanTram}
                                      ariaLabel={`CPU ${host.ten}`}
                                    />
                                  </DataTableTd>
                                  <DataTableTd>
                                    <ZabbixLedBar
                                      value={host.ramPhanTram}
                                      ariaLabel={`RAM ${host.ten}`}
                                    />
                                  </DataTableTd>
                                  <DataTableTd className="whitespace-nowrap text-[length:var(--text-caption)] tabular-nums">
                                    {maxDisk ? (
                                      <span className="inline-flex items-center gap-2.5">
                                        <span className="inline-flex items-center gap-1.5 text-[var(--text-primary)] opacity-75">
                                          <HardDrive
                                            className="h-4 w-4 shrink-0"
                                            aria-hidden="true"
                                          />
                                          <span>{maxDisk.nhan}</span>
                                        </span>
                                        <span className="sr-only"> — </span>
                                        <span
                                          aria-hidden="true"
                                          className="h-3.5 w-px shrink-0 bg-[var(--apple-gray-3)]"
                                        />
                                        <span className="font-medium text-[var(--text-primary)]">
                                          {dinhDangPhanTram2(maxDisk.phanTram)}
                                        </span>
                                      </span>
                                    ) : (
                                      '—'
                                    )}
                                  </DataTableTd>
                                  <DataTableTd className="whitespace-nowrap text-right">
                                    {host.soSuCo > 0 ? (
                                      <span className="inline-flex items-center justify-center rounded-full bg-[var(--warning-soft)] px-2.5 py-0.5 text-[length:var(--text-caption)] font-medium tabular-nums text-[var(--warning)]">
                                        {dinhDangSo(host.soSuCo)}
                                      </span>
                                    ) : (
                                      <span className="text-[length:var(--text-caption)] tabular-nums text-[var(--text-primary)] opacity-55">
                                        0
                                      </span>
                                    )}
                                  </DataTableTd>
                                </DataTableRow>
                              );
                            })}
                          </DataTableBody>
                        </DataTable>
                      </DataTableScroll>
                    </DataTableCard>

                    <div className="divide-y divide-[var(--zbx-widget-divider)] overflow-hidden rounded-[var(--radius-12)] bg-[var(--bg-surface)] md:hidden">
                      {danhSachHostLoc.map((host) => {
                        const tt = thongTinTrangThaiHost(host.trangThai);
                        return (
                          <button
                            key={`m-host-${host.id}`}
                            type="button"
                            onClick={() => moChiTietHost(host)}
                            className="block w-full space-y-2 p-3.5 text-left transition-colors active:bg-[var(--bg-surface-hover)]"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[length:var(--text-label)] font-medium text-[var(--text-primary)]">
                                {host.ten}
                              </span>
                              <span
                                className={cn(
                                  'inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-[length:var(--text-caption)] font-medium whitespace-nowrap',
                                  tt.badgeClass,
                                )}
                              >
                                {tt.nhan}
                              </span>
                            </div>
                            <p className="text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-65">
                              {[host.ip, host.heDieuHanh].filter(Boolean).join(' · ') ||
                                host.maHost}
                            </p>
                            <div className="flex items-center justify-between gap-2">
                              <span className="w-10 text-[length:var(--text-caption)] opacity-65">CPU</span>
                              <ZabbixLedBar
                                value={host.cpuPhanTram}
                                ariaLabel={`CPU ${host.ten}`}
                              />
                            </div>
                            <div className="flex items-center justify-between gap-2">
                              <span className="w-10 text-[length:var(--text-caption)] opacity-65">RAM</span>
                              <ZabbixLedBar
                                value={host.ramPhanTram}
                                ariaLabel={`RAM ${host.ten}`}
                              />
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </>
                )}
              </div>
            )}

            {panelTab === 'su-co' && (
              <div className="flex min-h-0 flex-1 flex-col gap-3">
                <TableToolbar
                  wrap
                  search={
                    <MacSearchInput
                      value={tuKhoaSuCo}
                      onValueChange={setTuKhoaSuCo}
                      placeholder="Tìm nội dung sự cố, thẻ, máy chủ..."
                    />
                  }
                  filter={
                    <>
                      <MacSelect
                        size="sm"
                        align="end"
                        searchable={false}
                        ariaLabel="Lọc theo mức độ sự cố"
                        value={locMucDoTab}
                        onChange={(v) => setLocMucDoTab(v as LocMucDoSuCo)}
                        active={locMucDoTab !== 'tat-ca'}
                        options={[
                          { value: 'tat-ca', label: 'Tất cả', triggerLabel: 'Mức độ' },
                          ...SEVERITY_TILES.map((t) => ({ value: t.key, label: t.nhan })),
                        ]}
                      />
                      {danhSachHost.length > 1 && (
                        <MacSelect
                          size="sm"
                          align="end"
                          ariaLabel="Lọc sự cố theo máy chủ"
                          value={locHostSuCo}
                          onChange={setLocHostSuCo}
                          active={locHostSuCo !== 'tat-ca'}
                          searchPlaceholder="Tìm máy chủ..."
                          options={[
                            { value: 'tat-ca', label: 'Tất cả', triggerLabel: 'Máy chủ' },
                            ...danhSachHost.map((h) => ({ value: h.id, label: h.ten })),
                          ]}
                        />
                      )}
                      {coLocSuCo && (
                        <TableClearFilterButton
                          onClick={() => {
                            setTuKhoaSuCo('');
                            setLocMucDoTab('tat-ca');
                            setLocHostSuCo('tat-ca');
                          }}
                        />
                      )}
                    </>
                  }
                />

                {danhSachSuCoLoc.length === 0 ? (
                  <EmptyState
                    bieuTuong={CheckCircle2}
                    tieuDe={
                      coLocSuCo
                        ? 'Không có sự cố phù hợp'
                        : 'Hệ thống đang hoạt động ổn định'
                    }
                    moTa={
                      coLocSuCo
                        ? 'Nhấn "Đặt lại" để xem toàn bộ sự cố đang mở.'
                        : 'Hiện không có cảnh báo hoặc sự cố nào đang mở trên Zabbix.'
                    }
                    hanhDong={
                      coLocSuCo ? (
                        <TableClearFilterButton
                          onClick={() => {
                            setTuKhoaSuCo('');
                            setLocMucDoTab('tat-ca');
                            setLocHostSuCo('tat-ca');
                          }}
                        />
                      ) : undefined
                    }
                  />
                ) : (
                  <>
                    <DataTableCard className="hidden min-h-0 md:flex md:flex-1 md:flex-col">
                      <DataTableScroll className="min-h-0 flex-1">
                        <DataTable>
                          <DataTableHead>
                            <tr>
                              <DataTableTh className="w-[152px]">Thời điểm</DataTableTh>
                              <DataTableTh className="w-[116px]">Mức độ</DataTableTh>
                              <DataTableTh className="w-[148px]">Máy chủ</DataTableTh>
                              <DataTableTh>Nội dung sự cố</DataTableTh>
                              <DataTableTh className="w-[108px]">Thời lượng</DataTableTh>
                              <DataTableTh className="w-[24%] min-w-[160px]">Thẻ</DataTableTh>
                            </tr>
                          </DataTableHead>
                          <DataTableBody>
                            {danhSachSuCoLoc.map((sc) => {
                              const dt = tachThoiDiemZabbix(sc.thoiDiem);
                              const matchedHost = sc.hostId
                                ? hostById.get(sc.hostId) ?? null
                                : null;
                              return (
                                <DataTableRow key={`tab-sc-${sc.id}`}>
                                  <DataTableTd className="whitespace-nowrap align-top text-[length:var(--text-caption)] tabular-nums text-[var(--text-primary)] opacity-75">
                                    {dt.chuoi}
                                  </DataTableTd>
                                  <DataTableTd className="whitespace-nowrap align-top">
                                    <span
                                      className="inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-[length:var(--text-caption)] font-medium text-[var(--zbx-ink)]"
                                      style={{ backgroundColor: mauNenMucDo(sc.mucDo) }}
                                    >
                                      {nhanMucDo(sc.mucDo)}
                                    </span>
                                  </DataTableTd>
                                  <DataTableTd className="align-top text-[length:var(--text-caption)]">
                                    {matchedHost ? (
                                      <button
                                        type="button"
                                        onClick={() => moChiTietHost(matchedHost)}
                                        className="cursor-pointer text-left font-medium underline decoration-[var(--border-strong)] decoration-dotted underline-offset-[3px] [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
                                      >
                                        {matchedHost.ten}
                                      </button>
                                    ) : (
                                      <span>{sc.tenHost ?? '—'}</span>
                                    )}
                                  </DataTableTd>
                                  <DataTableTd className="align-top text-[length:var(--text-caption)] leading-snug">
                                    <span className="break-words">{sc.ten}</span>
                                  </DataTableTd>
                                  <DataTableTd className="whitespace-nowrap align-top text-[length:var(--text-caption)] tabular-nums">
                                    {dinhDangThoiLuongZabbix(sc.thoiDiem, nowMs)}
                                  </DataTableTd>
                                  <DataTableTd className="align-top">
                                    <ZabbixTagsCell tags={sc.tags} />
                                  </DataTableTd>
                                </DataTableRow>
                              );
                            })}
                          </DataTableBody>
                        </DataTable>
                      </DataTableScroll>
                    </DataTableCard>

                    <div className="divide-y divide-[var(--zbx-widget-divider)] overflow-hidden rounded-[var(--radius-12)] bg-[var(--bg-surface)] md:hidden">
                      {danhSachSuCoLoc.map((sc) => {
                        const dt = tachThoiDiemZabbix(sc.thoiDiem);
                        const matchedHost = sc.hostId ? hostById.get(sc.hostId) ?? null : null;
                        return (
                          <article key={`m-tab-sc-${sc.id}`} className="space-y-2 p-3.5">
                            <div
                              className="rounded-[4px] px-2.5 py-2 text-[length:var(--text-label)] leading-snug text-[var(--zbx-ink)]"
                              style={{ backgroundColor: mauNenMucDo(sc.mucDo) }}
                            >
                              <span className="break-words">{sc.ten}</span>
                            </div>
                            <div className="flex flex-wrap items-center justify-between gap-2 text-[length:var(--text-caption)]">
                              {matchedHost ? (
                                <button
                                  type="button"
                                  onClick={() => moChiTietHost(matchedHost)}
                                  className="font-medium text-[var(--text-primary)] underline decoration-dotted underline-offset-2"
                                >
                                  {matchedHost.ten}
                                </button>
                              ) : (
                                <span className="font-medium">{sc.tenHost ?? '—'}</span>
                              )}
                              <span className="tabular-nums text-[var(--text-primary)] opacity-70">
                                {dt.chuoi}
                              </span>
                            </div>
                            <div className="text-[length:var(--text-caption)] tabular-nums text-[var(--text-primary)] opacity-70">
                              {nhanMucDo(sc.mucDo)} · Thời lượng:{' '}
                              {dinhDangThoiLuongZabbix(sc.thoiDiem, nowMs)}
                            </div>
                            {sc.tags.length > 0 && <ZabbixTagsCell tags={sc.tags} />}
                          </article>
                        );
                      })}
                    </div>
                  </>
                )}
              </div>
            )}

            {panelTab === 'nhom' && (
              <div className="flex min-h-0 flex-1 flex-col">
                {danhSachNhomChiTiet.length === 0 ? (
                  <EmptyState
                    bieuTuong={Layers}
                    tieuDe="Chưa có nhóm máy chủ"
                    moTa="Chưa có nhóm máy chủ nào được phân loại trên Zabbix."
                  />
                ) : (
                  <div
                    className={cn(
                      'grid gap-3',
                      danhSachNhomChiTiet.length === 1
                        ? 'grid-cols-1'
                        : danhSachNhomChiTiet.length === 2
                          ? 'grid-cols-1 md:grid-cols-2'
                          : 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-3',
                    )}
                  >
                    {danhSachNhomChiTiet.map((nhom) => (
                      <button
                        key={nhom.id}
                        type="button"
                        onClick={() => {
                          setLocNhomHost(nhom.ten);
                          setLocTrangThaiHost('tat-ca');
                          setTuKhoaHost('');
                          setTab('may-chu');
                        }}
                        className="apple-store-card flex cursor-pointer flex-col gap-3 p-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
                      >
                        <div className="flex w-full items-start justify-between gap-2">
                          <div className="min-w-0">
                            <h3 className="truncate text-[14px] font-semibold text-[var(--text-primary)]">
                              {nhom.ten}
                            </h3>
                            <p className="mt-0.5 text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-65">
                              {dinhDangSo(nhom.hostHoatDong)}/{dinhDangSo(nhom.tongHost)} máy chủ
                              trực tuyến
                            </p>
                          </div>
                          {nhom.tongSuCo > 0 ? (
                            <span className="shrink-0 rounded-full bg-[var(--warning-soft)] px-2.5 py-0.5 text-[length:var(--text-caption)] font-medium tabular-nums text-[var(--warning)]">
                              {dinhDangSo(nhom.tongSuCo)} sự cố
                            </span>
                          ) : (
                            <span className="shrink-0 rounded-full bg-[var(--success-soft)] px-2.5 py-0.5 text-[length:var(--text-caption)] font-medium text-[var(--success)]">
                              Ổn định
                            </span>
                          )}
                        </div>

                        <div
                          className={cn(
                            'grid w-full gap-2.5',
                            danhSachNhomChiTiet.length === 1 ? 'grid-cols-1 md:grid-cols-2 md:gap-6' : 'grid-cols-1',
                          )}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="w-24 shrink-0 text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-65">
                              CPU trung bình
                            </span>
                            <ZabbixLedBar
                              value={nhom.cpuTrungBinh}
                              ariaLabel={`CPU trung bình nhóm ${nhom.ten}`}
                              className="max-w-none flex-1"
                            />
                          </div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="w-24 shrink-0 text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-65">
                              RAM trung bình
                            </span>
                            <ZabbixLedBar
                              value={nhom.ramTrungBinh}
                              ariaLabel={`RAM trung bình nhóm ${nhom.ten}`}
                              className="max-w-none flex-1"
                            />
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
              </>
            )}
          />
        </div>
      )}

      {coQuyenCauHinh && (
        <ZabbixCauHinhDialog
          open={moCauHinh}
          onOpenChange={setMoCauHinh}
          onDaLuu={xuLyDaLuuCauHinh}
        />
      )}

      <ZabbixHostDetailDialog
        host={hostDangXem}
        open={Boolean(hostDangXem)}
        onOpenChange={(next) => {
          if (!next) setHostDangXem(null);
        }}
        nowMs={nowMs}
      />
    </div>
  );
}

export default function GiamSatPage() {
  return (
    <BaoVeTrang quyenYeuCau={MA_QUYEN.TONG_QUAN_XEM} tenChucNang="Giám sát">
      <NoiDungGiamSat />
    </BaoVeTrang>
  );
}

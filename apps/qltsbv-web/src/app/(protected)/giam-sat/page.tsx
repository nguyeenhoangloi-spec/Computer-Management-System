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
  ZabbixWidgetCard,
  boDauTiengViet,
  dinhDangPhanTram2,
  dinhDangThoiLuongZabbix,
  dinhDangUptime,
  layIconTrangThaiMayChu,
  mauNenMucDo,
  nhanMucDo,
  tachThoiDiemZabbix,
  thongTinKetNoi,
  thongTinTrangThaiHost,
} from '@/components/giam-sat/zabbix-shared';
import {
  Clock,
  ExternalLink,
  Filter,
  HardDrive,
  LayoutGrid,
  MoreVertical,
  Pause,
  Play,
  RefreshCw,
  Search,
  Settings2,
} from '@/components/icons/qltsbv-icons';
import {
  MobileTopPillActions,
  MobileTopPillButton,
  useMobileHeaderSearch,
} from '@/components/layout/mobile-header-slot';
import { BaoVeTrang } from '@/components/phan-quyen/bao-ve-quyen';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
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
import { MobileBottomSheet } from '@/components/ui/mobile-bottom-sheet';
import { MyDncIcon } from '@/components/ui/mydnc-icon';
import { PageHeader } from '@/components/ui/page-header';
import {
  MacSegmentedControl,
  MacTabStage,
} from '@/components/ui/segmented-control';
import { TableClearFilterButton, TableFilterButton, TableFilterField, TableToolbar } from '@/components/ui/table-toolbar';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { useHienSauTaiLanh } from '@/hooks/use-hien-sau-tai-lanh';
import { useIsMobile } from '@/hooks/use-mobile-viewport';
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
    <div
      className="mac-skeleton-delayed flex min-h-0 flex-1 flex-col gap-3.5 xl:gap-4"
      aria-busy="true"
      aria-label="Đang tải dữ liệu giám sát hệ thống"
    >
      {/* Hàng 1: Mức sử dụng hệ thống | Dung lượng đĩa | Đồng hồ */}
      <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-12 xl:grid-cols-[minmax(0,4.25fr)_minmax(0,5.85fr)_minmax(0,1.9fr)] xl:gap-4 2xl:grid-cols-[minmax(0,4.1fr)_minmax(0,5.8fr)_minmax(0,2.1fr)]">
        <div className="min-w-0 lg:col-span-8 xl:col-span-1">
          <ZabbixWidgetCard
            title="Mức sử dụng hệ thống"
            className="min-h-[220px] lg:min-h-[248px] xl:min-h-[288px] 2xl:min-h-[336px]"
          >
            <div className="flex items-center gap-3 border-b border-[var(--zbx-widget-divider)] px-4 py-2.5">
              <Skeleton className="h-3.5 w-24 rounded-[var(--radius-4)]" />
              <Skeleton className="h-3.5 w-16 rounded-[var(--radius-4)]" />
              <Skeleton className="h-3.5 w-16 rounded-[var(--radius-4)]" />
            </div>
            <div className="divide-y divide-[var(--zbx-widget-divider)] px-4">
              {[76, 62, 84, 70].map((w, idx) => (
                <div key={idx} className="grid grid-cols-12 items-center gap-2.5 py-3">
                  <Skeleton
                    className="col-span-4 h-3.5 rounded-[var(--radius-4)]"
                    style={{ width: `${w}%` }}
                  />
                  <Skeleton className="col-span-4 h-4 rounded-[var(--radius-4)]" />
                  <Skeleton className="col-span-4 h-4 rounded-[var(--radius-4)]" />
                </div>
              ))}
            </div>
          </ZabbixWidgetCard>
        </div>

        <div className="min-w-0 lg:col-span-12 lg:order-3 xl:order-2 xl:col-span-1">
          <ZabbixWidgetCard
            title="Dung lượng đĩa"
            className="min-h-[220px] lg:min-h-[220px] xl:min-h-[288px] 2xl:min-h-[336px]"
          >
            <div className="flex items-center gap-3 border-b border-[var(--zbx-widget-divider)] px-4 py-2.5">
              <Skeleton className="h-3.5 w-24 rounded-[var(--radius-4)]" />
              <Skeleton className="h-3.5 w-12 rounded-[var(--radius-4)]" />
              <Skeleton className="h-3.5 w-12 rounded-[var(--radius-4)]" />
              <Skeleton className="hidden h-3.5 w-12 rounded-[var(--radius-4)] sm:block" />
            </div>
            <div className="divide-y divide-[var(--zbx-widget-divider)] px-4">
              {[72, 82, 64, 76].map((w, idx) => (
                <div key={idx} className="grid grid-cols-12 items-center gap-2.5 py-3">
                  <Skeleton
                    className="col-span-3 h-3.5 rounded-[var(--radius-4)]"
                    style={{ width: `${w}%` }}
                  />
                  <Skeleton className="col-span-3 h-4 rounded-[var(--radius-4)]" />
                  <Skeleton className="col-span-3 h-4 rounded-[var(--radius-4)]" />
                  <Skeleton className="col-span-3 h-4 rounded-[var(--radius-4)]" />
                </div>
              ))}
            </div>
          </ZabbixWidgetCard>
        </div>

        <div className="min-w-0 lg:col-span-4 lg:order-2 xl:order-3 xl:col-span-1">
          <ZabbixWidgetCard
            className="min-h-[152px] lg:min-h-[248px] xl:min-h-[288px] 2xl:min-h-[336px]"
            bodyClassName="items-center justify-center gap-3 px-4 py-8 text-center"
          >
            <Skeleton className="h-12 w-36 rounded-[var(--radius-8)] xl:h-14 xl:w-40" />
            <Skeleton className="h-4 w-28 rounded-[var(--radius-4)]" />
            <Skeleton className="h-3.5 w-36 rounded-[var(--radius-4)]" />
          </ZabbixWidgetCard>
        </div>
      </div>

      {/* Hàng 2: Tình trạng máy chủ | Sự cố theo mức độ */}
      <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-12 xl:gap-4">
        <div className="min-w-0 lg:col-span-5 xl:col-span-4">
          <ZabbixWidgetCard title="Tình trạng máy chủ" bodyClassName="p-0">
            <div className="grid flex-1 grid-cols-2 divide-x divide-y divide-[var(--zbx-widget-divider)] border-t border-[var(--zbx-widget-divider)] sm:grid-cols-5 sm:divide-y-0">
              {Array.from({ length: 5 }).map((_, idx) => (
                <div
                  key={idx}
                  className={cn(
                    'flex min-h-[104px] flex-col items-center justify-center gap-2 px-2 py-5 sm:min-h-[144px] xl:min-h-[164px] 2xl:min-h-[184px]',
                    idx === 4 && 'col-span-2 min-h-[84px] sm:col-span-1',
                  )}
                >
                  <Skeleton className="h-7 w-10 rounded-[var(--radius-6)]" />
                  <Skeleton className="h-3.5 w-14 rounded-[var(--radius-4)]" />
                </div>
              ))}
            </div>
          </ZabbixWidgetCard>
        </div>

        <div className="min-w-0 lg:col-span-7 xl:col-span-8">
          <ZabbixWidgetCard title="Sự cố theo mức độ" bodyClassName="p-0">
            <div className="grid flex-1 grid-cols-2 divide-x divide-y divide-[var(--zbx-widget-divider)] border-t border-[var(--zbx-widget-divider)] sm:grid-cols-3 md:grid-cols-6 md:divide-y-0">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="flex min-h-[104px] flex-col items-center justify-center gap-2 px-2 py-5 sm:min-h-[144px] xl:min-h-[164px] 2xl:min-h-[184px]"
                >
                  <Skeleton className="h-7 w-9 rounded-[var(--radius-6)]" />
                  <Skeleton className="h-3.5 w-16 rounded-[var(--radius-4)]" />
                </div>
              ))}
            </div>
          </ZabbixWidgetCard>
        </div>
      </div>

      {/* Hàng 3: Sự cố đang mở */}
      <ZabbixWidgetCard
        title="Sự cố đang mở"
        className="min-h-[240px] flex-1 xl:min-h-[280px]"
      >
        <div className="hidden items-center gap-4 border-b border-[var(--zbx-widget-divider)] px-4 py-2.5 md:flex">
          <Skeleton className="h-3.5 w-24 rounded-[var(--radius-4)]" />
          <Skeleton className="h-3.5 w-28 rounded-[var(--radius-4)]" />
          <Skeleton className="h-3.5 flex-1 max-w-[220px] rounded-[var(--radius-4)]" />
          <Skeleton className="h-3.5 w-20 rounded-[var(--radius-4)]" />
          <Skeleton className="h-3.5 w-32 rounded-[var(--radius-4)]" />
        </div>
        <div className="divide-y divide-[var(--zbx-widget-divider)] px-4">
          {[78, 64, 86, 70, 58].map((w, idx) => (
            <div key={idx} className="flex flex-wrap items-center gap-3 py-3 md:flex-nowrap">
              <Skeleton className="h-3.5 w-28 shrink-0 rounded-[var(--radius-4)]" />
              <Skeleton className="h-3.5 w-28 shrink-0 rounded-[var(--radius-4)]" />
              <Skeleton
                className="h-5 flex-1 rounded-[var(--radius-4)]"
                style={{ maxWidth: `${w}%` }}
              />
              <Skeleton className="hidden h-3.5 w-20 shrink-0 rounded-[var(--radius-4)] md:block" />
              <div className="hidden shrink-0 items-center gap-1.5 md:flex">
                <Skeleton className="h-5 w-16 rounded-full" />
                <Skeleton className="h-5 w-14 rounded-full" />
              </div>
            </div>
          ))}
        </div>
      </ZabbixWidgetCard>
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
  const isMobile = useIsMobile();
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

  const canRevealSauTaiLanh = useHienSauTaiLanh(truyVan.isLoading && !truyVan.data);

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

  const [moLocHostMobile, setMoLocHostMobile] = useState(false);
  const [moLocSuCoMobile, setMoLocSuCoMobile] = useState(false);
  const [moLocHostDesktop, setMoLocHostDesktop] = useState(false);
  const [moLocSuCoDesktop, setMoLocSuCoDesktop] = useState(false);

  const soBoLocHostMobile =
    (locTrangThaiHost !== 'tat-ca' ? 1 : 0) + (locNhomHost !== 'tat-ca' ? 1 : 0);
  const soBoLocSuCoMobile =
    (locMucDoTab !== 'tat-ca' ? 1 : 0) + (locHostSuCo !== 'tat-ca' ? 1 : 0);

  const { openSearch: moTimKiemHeader } = useMobileHeaderSearch(
    daKetNoi && !dangTamDung && tab === 'may-chu'
      ? {
          value: tuKhoaHost,
          placeholder: 'Tìm máy chủ, IP, hệ điều hành...',
          ariaLabel: 'Tìm máy chủ',
          onValueChange: setTuKhoaHost,
          onClear: () => setTuKhoaHost(''),
        }
      : daKetNoi && !dangTamDung && tab === 'su-co'
        ? {
            value: tuKhoaSuCo,
            placeholder: 'Tìm nội dung sự cố, thẻ, máy chủ...',
            ariaLabel: 'Tìm sự cố',
            onValueChange: setTuKhoaSuCo,
            onClear: () => setTuKhoaSuCo(''),
          }
        : null,
  );

  return (
    <div className="flex min-w-0 flex-col gap-3 md:gap-3.5 md:min-h-[calc(100dvh-96px)] lg:min-h-[calc(100dvh-84px)]">
      {/* Mobile (< 768px): Gom toàn bộ Tìm kiếm + Lọc + Tùy chọn Zabbix lên đúng 1 viên thuốc đỉnh phải chuẩn Telegram */}
      <MobileTopPillActions>
        {daKetNoi && !dangTamDung && tab === 'may-chu' ? (
          <>
            <MobileTopPillButton ariaLabel="Tìm kiếm máy chủ" onClick={moTimKiemHeader}>
              <Search className="h-[19px] w-[19px]" aria-hidden="true" />
            </MobileTopPillButton>
            <MobileTopPillButton
              ariaLabel="Bộ lọc máy chủ"
              badgeCount={soBoLocHostMobile}
              onClick={() => setMoLocHostMobile(true)}
            >
              <Filter filled={soBoLocHostMobile > 0} className="h-[19px] w-[19px]" aria-hidden="true" />
            </MobileTopPillButton>
          </>
        ) : daKetNoi && !dangTamDung && tab === 'su-co' ? (
          <>
            <MobileTopPillButton ariaLabel="Tìm kiếm sự cố" onClick={moTimKiemHeader}>
              <Search className="h-[19px] w-[19px]" aria-hidden="true" />
            </MobileTopPillButton>
            <MobileTopPillButton
              ariaLabel="Bộ lọc sự cố"
              badgeCount={soBoLocSuCoMobile}
              onClick={() => setMoLocSuCoMobile(true)}
            >
              <Filter filled={soBoLocSuCoMobile > 0} className="h-[19px] w-[19px]" aria-hidden="true" />
            </MobileTopPillButton>
          </>
        ) : !dangTamDung ? (
          <MobileTopPillButton
            ariaLabel="Làm mới dữ liệu giám sát"
            disabled={truyVan.isFetching}
            onClick={lamMoiDuLieu}
          >
            <RefreshSpinIcon dangTai={truyVan.isFetching} className="h-[19px] w-[19px]" />
          </MobileTopPillButton>
        ) : null}

        {coQuyenCauHinh || !dangTamDung || duLieu?.zabbixDashboardUrl ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <MobileTopPillButton ariaLabel="Tùy chọn giám sát Zabbix">
                <MoreVertical className="h-[19px] w-[19px]" aria-hidden="true" />
              </MobileTopPillButton>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" sideOffset={8} className="w-[220px]">
              {!dangTamDung ? (
                <DropdownMenuItem
                  disabled={truyVan.isFetching}
                  onSelect={lamMoiDuLieu}
                >
                  <RefreshCw className="h-4 w-4 shrink-0 text-[var(--text-primary)]" aria-hidden="true" />
                  Làm mới dữ liệu
                </DropdownMenuItem>
              ) : null}
              {coQuyenCauHinh ? (
                <>
                  <DropdownMenuItem
                    disabled={doiTrangThaiMutation.isPending}
                    onSelect={() => doiTrangThaiMutation.mutate(dangTamDung)}
                  >
                    {dangTamDung ? (
                      <>
                        <Play className="h-4 w-4 shrink-0 text-[var(--text-primary)]" aria-hidden="true" />
                        Kết nối lại Zabbix
                      </>
                    ) : (
                      <>
                        <Pause className="h-4 w-4 shrink-0 text-[var(--text-primary)]" aria-hidden="true" />
                        Tạm dừng kết nối
                      </>
                    )}
                  </DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => setMoCauHinh(true)}>
                    <Settings2 className="h-4 w-4 shrink-0 text-[var(--text-primary)]" aria-hidden="true" />
                    Cấu hình kết nối
                  </DropdownMenuItem>
                </>
              ) : null}
              {duLieu?.zabbixDashboardUrl ? (
                <DropdownMenuItem asChild>
                  <a
                    href={duLieu.zabbixDashboardUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <ExternalLink className="h-4 w-4 shrink-0 text-[var(--text-primary)]" aria-hidden="true" />
                    Mở giao diện Zabbix
                  </a>
                </DropdownMenuItem>
              ) : null}
            </DropdownMenuContent>
          </DropdownMenu>
        ) : null}
      </MobileTopPillActions>

      <MobileBottomSheet
        open={moLocHostMobile}
        onOpenChange={setMoLocHostMobile}
        title="Lọc máy chủ"
        footer={
          <div className="flex items-center gap-2.5">
            {soBoLocHostMobile > 0 ? (
              <Button
                type="button"
                variant="outline"
                size="lg"
                className="flex-1 rounded-full"
                onClick={() => {
                  setLocTrangThaiHost('tat-ca');
                  setLocNhomHost('tat-ca');
                  setMoLocHostMobile(false);
                }}
              >
                Đặt lại
              </Button>
            ) : null}
            <Button
              type="button"
              size="lg"
              className="flex-1 rounded-full"
              onClick={() => setMoLocHostMobile(false)}
            >
              Áp dụng
            </Button>
          </div>
        }
      >
        <div className="space-y-3 py-1">
          <TableFilterField label="Trạng thái">
            <MacSelect
              size="md"
              searchable={false}
              ariaLabel="Lọc trạng thái máy chủ"
              value={locTrangThaiHost}
              onChange={(v) => setLocTrangThaiHost(v as LocTrangThaiHost)}
              className="w-full"
              options={[
                { value: 'tat-ca', label: 'Tất cả', triggerLabel: 'Trạng thái' },
                { value: 'HOAT_DONG', label: 'Trực tuyến' },
                { value: 'MAT_KET_NOI', label: 'Mất kết nối' },
                { value: 'CHUA_XAC_DINH', label: 'Không rõ' },
                { value: 'TAM_TAT', label: 'Tạm tắt' },
              ]}
            />
          </TableFilterField>
          {danhSachNhom.length > 1 ? (
            <TableFilterField label="Nhóm máy chủ">
              <MacSelect
                size="md"
                ariaLabel="Lọc theo nhóm máy chủ"
                value={locNhomHost}
                onChange={setLocNhomHost}
                searchPlaceholder="Tìm nhóm máy chủ..."
                className="w-full"
                options={[
                  { value: 'tat-ca', label: 'Tất cả', triggerLabel: 'Nhóm' },
                  ...danhSachNhom.map((g) => ({ value: g, label: g })),
                ]}
              />
            </TableFilterField>
          ) : null}
        </div>
      </MobileBottomSheet>

      <MobileBottomSheet
        open={moLocSuCoMobile}
        onOpenChange={setMoLocSuCoMobile}
        title="Lọc sự cố"
        footer={
          <div className="flex items-center gap-2.5">
            {soBoLocSuCoMobile > 0 ? (
              <Button
                type="button"
                variant="outline"
                size="lg"
                className="flex-1 rounded-full"
                onClick={() => {
                  setLocMucDoTab('tat-ca');
                  setLocHostSuCo('tat-ca');
                  setMoLocSuCoMobile(false);
                }}
              >
                Đặt lại
              </Button>
            ) : null}
            <Button
              type="button"
              size="lg"
              className="flex-1 rounded-full"
              onClick={() => setMoLocSuCoMobile(false)}
            >
              Áp dụng
            </Button>
          </div>
        }
      >
        <div className="space-y-3 py-1">
          <TableFilterField label="Mức độ sự cố">
            <MacSelect
              size="md"
              searchable={false}
              ariaLabel="Lọc theo mức độ sự cố"
              value={locMucDoTab}
              onChange={(v) => setLocMucDoTab(v as LocMucDoSuCo)}
              className="w-full"
              options={[
                { value: 'tat-ca', label: 'Tất cả', triggerLabel: 'Mức độ' },
                ...SEVERITY_TILES.map((t) => ({ value: t.key, label: t.nhan })),
              ]}
            />
          </TableFilterField>
          {danhSachHost.length > 1 ? (
            <TableFilterField label="Máy chủ">
              <MacSelect
                size="md"
                ariaLabel="Lọc sự cố theo máy chủ"
                value={locHostSuCo}
                onChange={setLocHostSuCo}
                searchPlaceholder="Tìm máy chủ..."
                className="w-full"
                options={[
                  { value: 'tat-ca', label: 'Tất cả', triggerLabel: 'Máy chủ' },
                  ...danhSachHost.map((h) => ({ value: h.id, label: h.ten })),
                ]}
              />
            </TableFilterField>
          ) : null}
        </div>
      </MobileBottomSheet>
      {/* Mobile (< 768px): 1 dòng trạng thái kết nối tinh gọn, không dàn dãy nút lẻ trên đầu trang */}
      <div
        className="flex items-center justify-between gap-2 px-1 text-[length:var(--text-caption)] md:hidden"
        aria-live="polite"
      >
        <span className={cn('inline-flex items-center gap-1.5 font-medium', ketNoi.chuClass)}>
          <span className={cn('h-2 w-2 shrink-0 rounded-full', ketNoi.chamClass)} aria-hidden="true" />
          <span>{ketNoi.nhan}</span>
        </span>
        {duLieu?.phienBan && !dangTamDung ? (
          <span className="font-normal tabular-nums text-[var(--text-primary)] opacity-65">
            Zabbix {duLieu.phienBan}
          </span>
        ) : null}
      </div>

      <PageHeader
        title={TEN_TRANG.GIAM_SAT}
        className="hidden md:flex"
        actionsClassName="w-full justify-between lg:w-auto lg:justify-end"
        actions={
          <div className="flex w-full flex-wrap items-center justify-between gap-1.5 sm:gap-2 lg:w-auto lg:justify-end">
            <span
              className="inline-flex items-center gap-2.5 whitespace-nowrap text-[length:var(--text-label)]"
              aria-live="polite"
            >
              <span
                className={cn('inline-flex items-center gap-1.5 font-normal', ketNoi.chuClass)}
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
          minhHoa="trang-thai/zabbix-tam-dung"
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
          minhHoa="trang-thai/zabbix-chua-ket-noi"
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
        <div
          className={cn(
            'flex min-h-0 flex-1 flex-col gap-3 transition-opacity duration-[var(--duration-fast)] ease-[var(--ease-out)]',
            canRevealSauTaiLanh && 'mac-content-reveal',
            truyVan.isPlaceholderData && 'opacity-75',
          )}
        >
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

          {/* Nội dung theo từng tab — chuyển cảnh 2 lớp đồng nhịp ngắt mượt, giữ ấm DOM từng tab */}
          <MacTabStage<TabGiamSat>
            activeKey={tab}
            order={THU_TU_TAB}
            keepAliveKeys={THU_TU_TAB}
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
                onLamMoi={lamMoiDuLieu}
                dangLamMoi={truyVan.isFetching}
              />
            )}

            {panelTab === 'may-chu' && (
              <div className="flex min-h-0 flex-1 flex-col gap-3">
                <TableToolbar
                  wrap
                  className="hidden md:block"
                  search={
                    <MacSearchInput
                      value={tuKhoaHost}
                      onValueChange={setTuKhoaHost}
                      placeholder="Tìm máy chủ, IP, hệ điều hành..."
                    />
                  }
                  filter={
                    <>
                      {soBoLocHostMobile > 0 ? (
                        <TableClearFilterButton
                          onClick={() => {
                            setLocTrangThaiHost('tat-ca');
                            setLocNhomHost('tat-ca');
                          }}
                        />
                      ) : null}
                      <TableFilterButton
                        title="Bộ lọc máy chủ"
                        open={moLocHostDesktop}
                        onOpenChange={setMoLocHostDesktop}
                        activeCount={soBoLocHostMobile}
                        onReset={() => {
                          setLocTrangThaiHost('tat-ca');
                          setLocNhomHost('tat-ca');
                        }}
                      >
                        <TableFilterField label="Trạng thái">
                          <MacSelect
                            size="md"
                            searchable={false}
                            ariaLabel="Lọc trạng thái máy chủ"
                            value={locTrangThaiHost}
                            onChange={(v) => setLocTrangThaiHost(v as LocTrangThaiHost)}
                            className="w-full"
                            options={[
                              { value: 'tat-ca', label: 'Tất cả', triggerLabel: 'Trạng thái' },
                              { value: 'HOAT_DONG', label: 'Trực tuyến' },
                              { value: 'MAT_KET_NOI', label: 'Mất kết nối' },
                              { value: 'CHUA_XAC_DINH', label: 'Không rõ' },
                              { value: 'TAM_TAT', label: 'Tạm tắt' },
                            ]}
                          />
                        </TableFilterField>
                        {danhSachNhom.length > 1 ? (
                          <TableFilterField label="Nhóm máy chủ">
                            <MacSelect
                              size="md"
                              ariaLabel="Lọc theo nhóm máy chủ"
                              value={locNhomHost}
                              onChange={setLocNhomHost}
                              searchPlaceholder="Tìm nhóm máy chủ..."
                              className="w-full"
                              options={[
                                { value: 'tat-ca', label: 'Tất cả', triggerLabel: 'Nhóm' },
                                ...danhSachNhom.map((g) => ({ value: g, label: g })),
                              ]}
                            />
                          </TableFilterField>
                        ) : null}
                      </TableFilterButton>
                    </>
                  }
                />

                <div className="flex items-center justify-between gap-2 px-1 text-[length:var(--text-caption)] tabular-nums text-[var(--text-primary)] md:hidden">
                  <span className="truncate font-medium opacity-75">
                    {`${dinhDangSo(danhSachHostLoc.length)} máy chủ`}
                  </span>
                  {coLocHost ? (
                    <button
                      type="button"
                      onClick={() => {
                        setTuKhoaHost('');
                        setLocTrangThaiHost('tat-ca');
                        setLocNhomHost('tat-ca');
                      }}
                      className="shrink-0 cursor-pointer font-medium text-[var(--primary)]"
                    >
                      Đặt lại
                    </button>
                  ) : null}
                </div>

                {danhSachHostLoc.length === 0 ? (
                  <EmptyState
                    minhHoa="bo-loc/may-chu"
                    tieuDe="Không tìm thấy máy chủ phù hợp"
                    moTa='Thử đổi từ khóa hoặc nhấn "Đặt lại" để xem toàn bộ máy chủ.'
                    hanhDong={
                      coLocHost ? (
                        <TableClearFilterButton
                          variant="control"
                          onClick={() => {
                            setTuKhoaHost('');
                            setLocTrangThaiHost('tat-ca');
                            setLocNhomHost('tat-ca');
                          }}
                        />
                      ) : undefined
                    }
                  />
                ) : !isMobile ? (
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
                                        'inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-[length:var(--text-caption)] font-normal whitespace-nowrap',
                                        tt.badgeClass,
                                      )}
                                    >
                                      {tt.nhan}
                                    </span>
                                  </DataTableTd>
                                  <DataTableTd>
                                    <div className="flex min-w-0 items-center gap-2.5">
                                      <MyDncIcon
                                        id={layIconTrangThaiMayChu(host.trangThai, host.soSuCo)}
                                        size={28}
                                      />
                                      <div className="min-w-0 flex-1">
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
                                      </div>
                                    </div>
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
                                      <span className="inline-flex items-center justify-center rounded-full bg-[var(--warning-soft)] px-2.5 py-0.5 text-[length:var(--text-caption)] font-normal tabular-nums text-[var(--warning)]">
                                        {dinhDangSo(host.soSuCo)}
                                      </span>
                                    ) : (
                                      <span className="text-[length:var(--text-caption)] tabular-nums text-[var(--text-primary)] opacity-75">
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
                ) : (
                    <div className="tg-list-card md:hidden">
                      {danhSachHostLoc.map((host) => {
                        const tt = thongTinTrangThaiHost(host.trangThai);
                        return (
                          <button
                            key={`m-host-${host.id}`}
                            type="button"
                            onClick={() => moChiTietHost(host)}
                            className="tg-list-row block w-full cursor-pointer space-y-2.5 px-[var(--tg-row-px)] py-[var(--tg-row-py)] text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)]"
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div className="flex min-w-0 flex-1 items-center gap-2.5">
                                <MyDncIcon
                                  id={layIconTrangThaiMayChu(host.trangThai, host.soSuCo)}
                                  size={28}
                                />
                                <div className="min-w-0 flex-1 space-y-0.5">
                                  <span className="block truncate text-[length:var(--text-body)] font-semibold leading-snug text-[var(--text-primary)]">
                                    {host.ten}
                                  </span>
                                  <p className="truncate text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-65 tabular-nums">
                                    {[host.ip, host.heDieuHanh].filter(Boolean).join(' · ') ||
                                      host.maHost}
                                  </p>
                                </div>
                              </div>
                              <span
                                className={cn(
                                  'inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap pt-0.5 text-[12px] font-medium',
                                  host.trangThai === 'MAT_KET_NOI'
                                    ? 'text-[var(--error)]'
                                    : host.trangThai === 'HOAT_DONG'
                                      ? 'text-[var(--text-primary)] opacity-70'
                                      : 'text-[var(--warning)]',
                                )}
                              >
                                <span
                                  aria-hidden="true"
                                  className={cn('h-2 w-2 shrink-0 rounded-full', tt.chamClass)}
                                />
                                <span>{tt.nhan}</span>
                              </span>
                            </div>
                            <div className="space-y-1.5">
                              <div className="flex items-center justify-between gap-2">
                                <span className="w-9 text-[length:var(--text-caption)] opacity-75">CPU</span>
                                <ZabbixLedBar
                                  value={host.cpuPhanTram}
                                  ariaLabel={`CPU ${host.ten}`}
                                />
                              </div>
                              <div className="flex items-center justify-between gap-2">
                                <span className="w-9 text-[length:var(--text-caption)] opacity-75">RAM</span>
                                <ZabbixLedBar
                                  value={host.ramPhanTram}
                                  ariaLabel={`RAM ${host.ten}`}
                                />
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                )}
              </div>
            )}

            {panelTab === 'su-co' && (
              <div className="flex min-h-0 flex-1 flex-col gap-3">
                <TableToolbar
                  wrap
                  className="hidden md:block"
                  search={
                    <MacSearchInput
                      value={tuKhoaSuCo}
                      onValueChange={setTuKhoaSuCo}
                      placeholder="Tìm nội dung sự cố, thẻ, máy chủ..."
                    />
                  }
                  filter={
                    <>
                      {soBoLocSuCoMobile > 0 ? (
                        <TableClearFilterButton
                          onClick={() => {
                            setLocMucDoTab('tat-ca');
                            setLocHostSuCo('tat-ca');
                          }}
                        />
                      ) : null}
                      <TableFilterButton
                        title="Bộ lọc sự cố"
                        open={moLocSuCoDesktop}
                        onOpenChange={setMoLocSuCoDesktop}
                        activeCount={soBoLocSuCoMobile}
                        onReset={() => {
                          setLocMucDoTab('tat-ca');
                          setLocHostSuCo('tat-ca');
                        }}
                      >
                        <TableFilterField label="Mức độ sự cố">
                          <MacSelect
                            size="md"
                            searchable={false}
                            ariaLabel="Lọc theo mức độ sự cố"
                            value={locMucDoTab}
                            onChange={(v) => setLocMucDoTab(v as LocMucDoSuCo)}
                            className="w-full"
                            options={[
                              { value: 'tat-ca', label: 'Tất cả', triggerLabel: 'Mức độ' },
                              ...SEVERITY_TILES.map((t) => ({ value: t.key, label: t.nhan })),
                            ]}
                          />
                        </TableFilterField>
                        {danhSachHost.length > 1 ? (
                          <TableFilterField label="Máy chủ">
                            <MacSelect
                              size="md"
                              ariaLabel="Lọc sự cố theo máy chủ"
                              value={locHostSuCo}
                              onChange={setLocHostSuCo}
                              searchPlaceholder="Tìm máy chủ..."
                              className="w-full"
                              options={[
                                { value: 'tat-ca', label: 'Tất cả', triggerLabel: 'Máy chủ' },
                                ...danhSachHost.map((h) => ({ value: h.id, label: h.ten })),
                              ]}
                            />
                          </TableFilterField>
                        ) : null}
                      </TableFilterButton>
                    </>
                  }
                />

                <div className="flex items-center justify-between gap-2 px-1 text-[length:var(--text-caption)] tabular-nums text-[var(--text-primary)] md:hidden">
                  <span className="truncate font-medium opacity-75">
                    {`${dinhDangSo(danhSachSuCoLoc.length)} sự cố`}
                  </span>
                  {coLocSuCo ? (
                    <button
                      type="button"
                      onClick={() => {
                        setTuKhoaSuCo('');
                        setLocMucDoTab('tat-ca');
                        setLocHostSuCo('tat-ca');
                      }}
                      className="shrink-0 cursor-pointer font-medium text-[var(--primary)]"
                    >
                      Đặt lại
                    </button>
                  ) : null}
                </div>

                {danhSachSuCoLoc.length === 0 ? (
                  <EmptyState
                    minhHoa={
                      coLocSuCo && danhSachSuCo.length > 0
                        ? 'bo-loc/su-co'
                        : 'trang-thai/zabbix-on-dinh'
                    }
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
                          variant="control"
                          onClick={() => {
                            setTuKhoaSuCo('');
                            setLocMucDoTab('tat-ca');
                            setLocHostSuCo('tat-ca');
                          }}
                        />
                      ) : undefined
                    }
                  />
                ) : !isMobile ? (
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
                                      className="inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-[length:var(--text-caption)] font-normal text-[var(--zbx-ink)]"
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
                ) : (
                    <div className="tg-list-card md:hidden">
                      {danhSachSuCoLoc.map((sc) => {
                        const dt = tachThoiDiemZabbix(sc.thoiDiem);
                        const matchedHost = sc.hostId ? hostById.get(sc.hostId) ?? null : null;
                        return (
                          <article
                            key={`m-tab-sc-${sc.id}`}
                            className="tg-list-row space-y-2.5 px-[var(--tg-row-px)] py-[var(--tg-row-py)]"
                          >
                            <div
                              className="rounded-[var(--radius-6)] px-3 py-2 text-[length:var(--text-label)] font-medium leading-snug text-[var(--zbx-ink)]"
                              style={{ backgroundColor: mauNenMucDo(sc.mucDo) }}
                            >
                              <span className="break-words">{sc.ten}</span>
                            </div>
                            <div className="flex flex-wrap items-center justify-between gap-2 text-[length:var(--text-caption)]">
                              {matchedHost ? (
                                <button
                                  type="button"
                                  onClick={() => moChiTietHost(matchedHost)}
                                  className="cursor-pointer font-semibold text-[var(--primary)] underline decoration-dotted underline-offset-2 focus-visible:outline-2 focus-visible:outline-[var(--primary)]"
                                >
                                  {matchedHost.ten}
                                </button>
                              ) : (
                                <span className="font-medium">{sc.tenHost ?? '—'}</span>
                              )}
                              <span className="tabular-nums text-[var(--text-primary)] opacity-75">
                                {dt.chuoi}
                              </span>
                            </div>
                            <div className="text-[length:var(--text-caption)] tabular-nums text-[var(--text-primary)] opacity-75">
                              {nhanMucDo(sc.mucDo)} · Thời lượng:{' '}
                              {dinhDangThoiLuongZabbix(sc.thoiDiem, nowMs)}
                            </div>
                            {sc.tags.length > 0 && <ZabbixTagsCell tags={sc.tags} />}
                          </article>
                        );
                      })}
                    </div>
                )}
              </div>
            )}

            {panelTab === 'nhom' && (
              <div className="flex min-h-0 flex-1 flex-col">
                {danhSachNhomChiTiet.length === 0 ? (
                  <EmptyState
                    minhHoa="trang-thai/zabbix-chua-ket-noi"
                    tieuDe="Chưa có nhóm máy chủ"
                    moTa="Các nhóm máy chủ được phân loại trên Zabbix sẽ tự động hiển thị tại đây."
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
                            <h3 className="truncate text-[length:var(--text-label)] font-semibold text-[var(--text-primary)]">
                              {nhom.ten}
                            </h3>
                            <p className="mt-0.5 text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-75">
                              {dinhDangSo(nhom.hostHoatDong)}/{dinhDangSo(nhom.tongHost)} máy chủ
                              trực tuyến
                            </p>
                          </div>
                          {nhom.tongSuCo > 0 ? (
                            <span className="shrink-0 rounded-full bg-[var(--warning-soft)] px-2.5 py-0.5 text-[length:var(--text-caption)] font-normal tabular-nums text-[var(--warning)]">
                              {dinhDangSo(nhom.tongSuCo)} sự cố
                            </span>
                          ) : (
                            <span className="shrink-0 rounded-full bg-[var(--success-soft)] px-2.5 py-0.5 text-[length:var(--text-caption)] font-normal text-[var(--success)]">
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
                            <span className="w-28 shrink-0 whitespace-nowrap text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-75">
                              CPU trung bình
                            </span>
                            <ZabbixLedBar
                              value={nhom.cpuTrungBinh}
                              ariaLabel={`CPU trung bình nhóm ${nhom.ten}`}
                              className="max-w-none flex-1"
                            />
                          </div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="w-28 shrink-0 whitespace-nowrap text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-75">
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

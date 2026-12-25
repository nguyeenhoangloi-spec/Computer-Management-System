'use client';

import {
  MA_QUYEN,
  type DashboardTongQuanResponse,
  type KhoaPhongNode,
  TRANG_THAI_TAI_SAN,
} from '@qltsbv/types';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronRight,
  Filter,
  IconChimNen,
  Monitor,
  Wrench,
} from '@/components/icons/qltsbv-icons';
import { MobileTopPillActions, MobileTopPillButton } from '@/components/layout/mobile-header-slot';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import {
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BaoVeTrang, useBaoCaoThieuQuyen } from '@/components/phan-quyen/bao-ve-quyen';
import { MoHinhToaNha3D } from '@/components/so-do/mo-hinh-toa-nha-3d';
import {
  SoDoCayBenhVien,
  type TrangThaiChuyenKhoaSoDo,
} from '@/components/so-do/so-do-cay-benh-vien';
import { ErrorState, Skeleton } from '@/components/ui/empty-error-state';
import { PageSuspenseSkeleton } from '@/components/ui/skeleton-patterns';
import { MacFluidDisclosure } from '@/components/ui/mac-fluid-disclosure';
import { MacSelect } from '@/components/ui/mac-select';
import { PageHeader } from '@/components/ui/page-header';
import {
  MacSegmentedControl,
  MacTabStage,
} from '@/components/ui/segmented-control';
import { FloatingPopup } from '@/components/ui/surface';
import {
  TableClearFilterButton,
  TableFilterButton,
  TableFilterField,
} from '@/components/ui/table-toolbar';
import { useDongBoUrlLacQuan } from '@/hooks/use-dong-bo-url-lac-quan';
import { useHienSauTaiLanh } from '@/hooks/use-hien-sau-tai-lanh';
import { useIsMobile, useMediaQuery } from '@/hooks/use-mobile-viewport';
import { useNguoiDungHienTai } from '@/hooks/use-nguoi-dung-hien-tai';
import { goiApi } from '@/lib/api-client';
import { boGhiChuNgoac, dinhDangSo } from '@/lib/format';
import { coOverlayDangMo, dangNhapLieu, laPhimTatBiChan } from '@/lib/keyboard-shortcuts';
import { dayUrlAnToan, taoUrlTuQuery, thayTheUrlAnToan } from '@/lib/lich-su-dieu-huong';
import {
  UUID_KHONG_KHOP,
  giaiMaLocKhoaVaTang,
  laGiaTriNhomKhoa,
  taoTuyChonLocKhoa,
} from '@/lib/nhom-khoa-nhieu-tang';
import { TEN_TRANG } from '@/lib/thuat-ngu';
import { cn } from '@/lib/utils';

const CHART_COLORS = [
  'var(--chart-1)',
  'var(--chart-2)',
  'var(--chart-3)',
  'var(--chart-4)',
  'var(--chart-5)',
  'var(--chart-6)',
];

interface ChartTooltipEntry {
  name?: string | number;
  value?: number | string;
  color?: string;
  payload?: {
    tenKhoaPhong?: string;
    nhan?: string;
    fill?: string;
  };
}

function MacChartTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: ChartTooltipEntry[];
  label?: string | number;
}) {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0];
  if (!item) return null;
  const tieuDe = boGhiChuNgoac(
    item.payload?.tenKhoaPhong ?? item.payload?.nhan ?? String(label ?? item.name ?? ''),
  );
  const soLuong = typeof item.value === 'number' ? dinhDangSo(item.value) : String(item.value ?? '0');
  const mauCham = item.color ?? item.payload?.fill ?? 'var(--primary)';

  return (
    <FloatingPopup radius="field" className="px-3.5 py-2.5 text-[length:var(--text-caption)]">
      <p className="max-w-[240px] font-medium leading-snug text-[var(--text-primary)] [overflow-wrap:anywhere]">
        {tieuDe}
      </p>
      <p className="mt-1 flex items-center gap-1.5 text-[var(--text-primary)]">
        <span
          aria-hidden="true"
          className="inline-block h-2 w-2 shrink-0 rounded-full"
          style={{ backgroundColor: mauCham }}
        />
        <span>Số máy:</span>
        <span className="font-mono font-medium tabular-nums text-[var(--text-primary)]">
          {soLuong}
        </span>
      </p>
    </FloatingPopup>
  );
}

function YAxisSingleLineTick({
  x = 0,
  y = 0,
  payload,
}: {
  x?: number;
  y?: number;
  payload?: { value?: string };
}) {
  const raw = boGhiChuNgoac(String(payload?.value ?? ''));
  const text = raw.length > 24 ? `${raw.slice(0, 23).trimEnd()}…` : raw;
  return (
    <g transform={`translate(${x},${y})`}>
      <text
        x={-6}
        y={0}
        dy={4}
        textAnchor="end"
        fill="var(--text-primary)"
        fontSize={12}
      >
        {text}
      </text>
    </g>
  );
}

type CheDoXemTongQuan = 'mo-hinh-3d' | 'so-do' | 'thong-ke';

const THU_TU_CHE_DO_TONG_QUAN: readonly CheDoXemTongQuan[] = ['mo-hinh-3d', 'so-do', 'thong-ke'];

function TongQuanNoiDung() {
  const isMobile = useIsMobile();
  const isNarrowChart = useMediaQuery('(max-width: 639px)');
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { coQuyen, laCheDoHienKhoa } = useNguoiDungHienTai();
  const baoCaoThieuQuyen = useBaoCaoThieuQuyen();
  const coQuyenXemKhoa = coQuyen(MA_QUYEN.KHOA_PHONG_XEM);
  const coQuyenXemMay = coQuyen(MA_QUYEN.MAY_TINH_XEM);
  const coQuyenXemSoDo = coQuyenXemKhoa && coQuyenXemMay;

  const cheDoParam = searchParams.get('cheDo');
  const khoaParam = searchParams.get('khoa');
  const phongParam = searchParams.get('phong');
  const mayParam = searchParams.get('may');
  const khoaCayParam = searchParams.get('khoaCay');
  const khoaPhongId = searchParams.get('khoaPhongId') ?? '';
  const khoangNgayRaw = searchParams.get('khoangNgay');
  const khoangNgay = khoangNgayRaw === '30' || khoangNgayRaw === '90' ? khoangNgayRaw : 'tat-ca';

  const cheDoYeuCau: CheDoXemTongQuan =
    cheDoParam === 'mo-hinh-3d' || cheDoParam === 'so-do' || cheDoParam === 'thong-ke'
      ? cheDoParam
      : coQuyenXemSoDo
        ? 'mo-hinh-3d'
        : 'thong-ke';
  const cheDoTuUrl: CheDoXemTongQuan =
    !coQuyenXemSoDo && cheDoYeuCau !== 'thong-ke' ? 'thong-ke' : cheDoYeuCau;

  // Cập nhật tab lạc quan (0ms) kèm hàng đợi chống echo URL (0 giật ngược khi bấm nhanh liên tiếp)
  const [cheDoLocal, setCheDoLocal] = useDongBoUrlLacQuan<CheDoXemTongQuan>(cheDoTuUrl);
  const cheDoXem: CheDoXemTongQuan =
    !coQuyenXemSoDo && cheDoLocal !== 'thong-ke' ? 'thong-ke' : cheDoLocal;

  // Giữ ấm Sơ đồ tầng sau lần mở đầu để đồng bộ cổng Portal Tầng 2 (3D & Sơ đồ do MacTabStage giữ sống)
  const [daMoSoDo, setDaMoSoDo] = useState(cheDoXem === 'so-do');
  const [moLocThongKeMobile, setMoLocThongKeMobile] = useState(false);
  const [moChiTietCauHinhMobile, setMoChiTietCauHinhMobile] = useState(false);
  if (cheDoXem === 'so-do' && !daMoSoDo) setDaMoSoDo(true);

  // Cổng Portal Tầng 2 & đồng bộ 0ms trạng thái vào/lùi chi tiết đơn vị (chuyển cảnh WAAPI 2 lớp đồng nhịp, 0px nhảy dọc)
  const [stage1Host, setStage1Host] = useState<HTMLElement | null>(null);
  const [stage2Host, setStage2Host] = useState<HTMLElement | null>(null);
  const [trangThaiKhoa, setTrangThaiKhoa] = useState<TrangThaiChuyenKhoaSoDo>({
    dangXemKhoa: Boolean(khoaCayParam),
    cheDoChuyen: 'none',
    scrollOffset: 0,
  });
  const [prevKhoaCayParam, setPrevKhoaCayParam] = useState(khoaCayParam);
  if (!daMoSoDo && prevKhoaCayParam !== khoaCayParam) {
    setPrevKhoaCayParam(khoaCayParam);
    const nextDangXem = Boolean(khoaCayParam);
    if (trangThaiKhoa.dangXemKhoa !== nextDangXem) {
      setTrangThaiKhoa((prev) => ({
        ...prev,
        dangXemKhoa: nextDangXem,
        cheDoChuyen: nextDangXem ? 'entering' : 'returning',
      }));
    }
  }
  const capNhatTrangThaiKhoa = useCallback((next: TrangThaiChuyenKhoaSoDo) => {
    setTrangThaiKhoa((prev) =>
      prev.dangXemKhoa === next.dangXemKhoa &&
      prev.cheDoChuyen === next.cheDoChuyen &&
      prev.scrollOffset === next.scrollOffset
        ? prev
        : next,
    );
  }, []);
  const dangXemChiTietKhoa = cheDoXem === 'so-do' && trangThaiKhoa.dangXemKhoa;
  const dangVaoChiTietKhoa = dangXemChiTietKhoa && trangThaiKhoa.cheDoChuyen === 'entering';
  const dangQuayLaiTuKhoa =
    cheDoXem === 'so-do' && !dangXemChiTietKhoa && trangThaiKhoa.cheDoChuyen === 'returning';

  const chuyenCheDoXem = useCallback(
    (next: CheDoXemTongQuan) => {
      if (next !== 'thong-ke' && !coQuyenXemSoDo) {
        if (laCheDoHienKhoa) {
          baoCaoThieuQuyen(
            [MA_QUYEN.KHOA_PHONG_XEM, MA_QUYEN.MAY_TINH_XEM],
            next === 'mo-hinh-3d' ? 'Xem mô hình 3D bệnh viện' : 'Xem sơ đồ tầng & máy tính',
          );
        }
        return;
      }
      if (next === cheDoXem && !searchParams.toString()) return;
      setCheDoLocal(next);
      if (next === 'mo-hinh-3d' && typeof window !== 'undefined') {
        const khungCuon = document.getElementById('khung-noi-dung-chinh');
        if (khungCuon && khungCuon.scrollTop > 0) {
          khungCuon.scrollTop = 0;
        } else if (window.scrollY > 0) {
          window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
        }
      }
      const p = new URLSearchParams();
      if (next !== 'mo-hinh-3d') {
        p.set('cheDo', next);
      }
      dayUrlAnToan(router, taoUrlTuQuery(pathname, p));
    },
    [baoCaoThieuQuyen, cheDoXem, coQuyenXemSoDo, laCheDoHienKhoa, pathname, router, searchParams, setCheDoLocal],
  );

  const capNhatBoLocThongKe = useCallback(
    (nextKhoa: string, nextNgay: string) => {
      const p = new URLSearchParams();
      p.set('cheDo', 'thong-ke');
      if (nextKhoa) p.set('khoaPhongId', nextKhoa);
      if (nextNgay !== 'tat-ca') p.set('khoangNgay', nextNgay);
      thayTheUrlAnToan(router, taoUrlTuQuery(pathname, p));
    },
    [pathname, router],
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (laPhimTatBiChan(e)) return;
      if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
      if (dangNhapLieu(e.target) || coOverlayDangMo()) return;

      if (e.key === '1') {
        e.preventDefault();
        chuyenCheDoXem('mo-hinh-3d');
      } else if (e.key === '2') {
        e.preventDefault();
        chuyenCheDoXem('so-do');
      } else if (e.key === '3') {
        e.preventDefault();
        chuyenCheDoXem('thong-ke');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [chuyenCheDoXem]);

  const khoaPhongQuery = useQuery<KhoaPhongNode[]>({
    queryKey: ['khoa-phong', 'list'],
    queryFn: () => goiApi<KhoaPhongNode[]>('/khoa-phong'),
    enabled: coQuyenXemKhoa,
  });

  const khoaPhongList = useMemo(() => khoaPhongQuery.data ?? [], [khoaPhongQuery.data]);
  const tuyChonKhoaThongKe = useMemo(
    () => taoTuyChonLocKhoa(khoaPhongList),
    [khoaPhongList],
  );
  const khoaThongKeResolved = useMemo(
    () => giaiMaLocKhoaVaTang(khoaPhongList, khoaPhongId, ''),
    [khoaPhongList, khoaPhongId],
  );
  const choTaiKhoaThongKe = laGiaTriNhomKhoa(khoaPhongId) && !khoaPhongQuery.data;

  const dashboardQuery = useQuery<DashboardTongQuanResponse>({
    queryKey: [
      'tong-quan',
      'dashboard',
      khoaThongKeResolved.khoaPhongIds?.join(',') ?? '',
      khoangNgay,
    ],
    queryFn: () => {
      const queryParams = new URLSearchParams();
      if (khoaThongKeResolved.khoaPhongIds !== null) {
        if (khoaThongKeResolved.khoaPhongIds.length === 0) {
          queryParams.set('khoaPhongIds', UUID_KHONG_KHOP);
        } else if (khoaThongKeResolved.khoaPhongIds.length === 1) {
          queryParams.set('khoaPhongId', khoaThongKeResolved.khoaPhongIds[0]!);
        } else {
          queryParams.set('khoaPhongIds', khoaThongKeResolved.khoaPhongIds.join(','));
        }
      }
      if (khoangNgay === '30') {
        const tu = new Date(Date.now() - 30 * 24 * 60 * 60_000).toISOString();
        queryParams.set('tuNgay', tu);
      } else if (khoangNgay === '90') {
        const tu = new Date(Date.now() - 90 * 24 * 60 * 60_000).toISOString();
        queryParams.set('tuNgay', tu);
      }
      return goiApi<DashboardTongQuanResponse>(`/tong-quan/dashboard?${queryParams}`);
    },
    placeholderData: keepPreviousData,
    enabled: !choTaiKhoaThongKe,
  });

  const canRevealThongKe = useHienSauTaiLanh(dashboardQuery.isLoading);
  const data = dashboardQuery.data;

  const taoLinkMayTinh = (extra?: Record<string, string>) => {
    const p = new URLSearchParams();
    if (khoaPhongId) p.set('khoaPhongId', khoaPhongId);
    if (extra) {
      for (const [k, v] of Object.entries(extra)) p.set(k, v);
    }
    const qs = p.toString();
    return qs ? `/may-tinh?${qs}` : '/may-tinh';
  };

  const kpiChinh = data
    ? [
        {
          nhan: 'Tổng số máy tính',
          giaTri: dinhDangSo(data.chiSo.tongMayTinh),
          moTa:
            khoaThongKeResolved.cacTangCuaKhoa.length > 1
              ? `${khoaThongKeResolved.cacTangCuaKhoa.map((t) => t.tenTang).join(', ')} · ${dinhDangSo(khoaThongKeResolved.donViThuocKhoa.length)} khoa phòng`
              : `${dinhDangSo(khoaPhongId ? khoaThongKeResolved.donViThuocKhoa.length || 1 : khoaPhongList.length)} khoa phòng`,
          href: taoLinkMayTinh(),
          tone: 'text-[var(--text-primary)]',
          icon: Monitor,
          iconTone: 'emerald' as const,
        },
        {
          nhan: 'Đang sử dụng',
          giaTri: dinhDangSo(data.chiSo.dangSuDung),
          moTa: `${dinhDangSo(data.chiSo.duPhong)} dự phòng`,
          href: taoLinkMayTinh({ trangThai: TRANG_THAI_TAI_SAN.DANG_SU_DUNG }),
          tone: 'text-[var(--text-primary)]',
          icon: CheckCircle2,
          iconTone: 'emerald' as const,
        },
        {
          nhan: 'Sửa chữa & bảo trì',
          giaTri: dinhDangSo(data.chiSo.dangSuaChua + data.chiSo.dangBaoTri),
          moTa: `${dinhDangSo(data.chiSo.dangSuaChua)} sửa chữa · ${dinhDangSo(data.chiSo.dangBaoTri)} bảo trì`,
          href: taoLinkMayTinh({ trangThai: TRANG_THAI_TAI_SAN.DANG_SUA_CHUA }),
          tone: 'text-[var(--warning)]',
          icon: Wrench,
          iconTone: 'amber' as const,
        },
        {
          nhan: 'Cần xử lý',
          giaTri: dinhDangSo(data.chiSo.sapHetBaoHanh + data.chiSo.canNangCap),
          moTa: `${dinhDangSo(data.chiSo.sapHetBaoHanh)} sắp hết bảo hành · ${dinhDangSo(data.chiSo.canNangCap)} cần nâng cấp`,
          href: taoLinkMayTinh({ sapHetBaoHanh: 'true' }),
          tone: 'text-[var(--error)]',
          icon: AlertTriangle,
          iconTone: 'red' as const,
        },
      ]
    : [];

  return (
    <div
      className={cn(
        'mac-page-push-stage relative min-w-0',
        (dangVaoChiTietKhoa || dangQuayLaiTuKhoa) && 'overflow-x-clip',
      )}
    >
      {/* TẦNG 1: Tiêu đề + Thanh tab + 3 chế độ chính — WAAPI 2 lớp ngắt mượt khi đi sâu/lùi ra, 0px giật cuộn */}
      <div
        ref={setStage1Host}
        data-sodo-stage1="true"
        hidden={dangXemChiTietKhoa && !dangVaoChiTietKhoa}
        aria-hidden={dangXemChiTietKhoa || undefined}
        inert={dangXemChiTietKhoa || undefined}
        style={
          dangVaoChiTietKhoa && trangThaiKhoa.scrollOffset > 0
            ? { top: -trangThaiKhoa.scrollOffset }
            : undefined
        }
        className={cn(
          'min-w-0 space-y-4 sm:space-y-4',
          dangVaoChiTietKhoa
            ? 'pointer-events-none absolute inset-x-0 top-0 z-0 select-none'
            : 'relative z-0',
        )}
      >
        {/* Mobile (< 768px) tab Thống kê: gom nút Bộ lọc lên thẳng viên thuốc Header góc trên phải */}
        {cheDoXem === 'thong-ke' ? (
          <MobileTopPillActions>
            <MobileTopPillButton
              ariaLabel="Lọc dữ liệu thống kê"
              badgeCount={[khoaPhongId, khoangNgay !== 'tat-ca' ? khoangNgay : ''].filter(Boolean).length}
              onClick={() => setMoLocThongKeMobile(true)}
            >
              <Filter
                filled={Boolean(khoaPhongId || khoangNgay !== 'tat-ca')}
                className="h-[19px] w-[19px]"
                aria-hidden="true"
              />
            </MobileTopPillButton>
          </MobileTopPillActions>
        ) : null}

        <PageHeader
          title={TEN_TRANG.TONG_QUAN}
          className="gap-3"
          actionsClassName="w-full sm:w-auto max-w-full"
          actions={
            <MacSegmentedControl
              vaiTro="tablist"
              nhanAria="Chế độ xem tổng quan"
              cuonNgang
              fullWidth
              giaTri={cheDoXem}
              onChange={chuyenCheDoXem}
              className="w-full sm:w-fit max-w-full"
              danhSach={[
                ...(coQuyenXemSoDo || laCheDoHienKhoa
                  ? [
                      {
                        giaTri: 'mo-hinh-3d' as CheDoXemTongQuan,
                        nhan: coQuyenXemSoDo ? 'Mô hình 3D' : 'Mô hình 3D (khóa)',
                      },
                      {
                        giaTri: 'so-do' as CheDoXemTongQuan,
                        nhan: coQuyenXemSoDo ? 'Sơ đồ tầng' : 'Sơ đồ tầng (khóa)',
                      },
                    ]
                  : []),
                {
                  giaTri: 'thong-ke',
                  nhan: 'Thống kê',
                },
              ]}
            />
          }
        />

      <MacTabStage<CheDoXemTongQuan>
        activeKey={cheDoXem}
        order={THU_TU_CHE_DO_TONG_QUAN}
        keepAliveKeys={THU_TU_CHE_DO_TONG_QUAN}
        panelClassName={(k) => (k === 'thong-ke' ? 'space-y-4 sm:space-y-5' : undefined)}
        renderPanel={(panelCheDo, { isExiting }) => {
          if (panelCheDo === 'mo-hinh-3d') {
            return (
              <MoHinhToaNha3D
                dangHienThi={cheDoXem === 'mo-hinh-3d'}
                khoaMacDinhId={khoaParam}
                phongMacDinhId={phongParam}
                mayMacDinhId={mayParam}
              />
            );
          }
          if (panelCheDo === 'so-do') {
            return (
              <SoDoCayBenhVien
                dangHienThi={cheDoXem === 'so-do'}
                stage1El={stage1Host}
                stage2Host={stage2Host}
                onTrangThaiChuyenKhoaChange={capNhatTrangThaiKhoa}
                boHieuUngVaoBanDau
                anNutThemKhoa
              />
            );
          }
          return (
            <>
              <div className="flex items-center justify-between gap-2 md:justify-end">
                {/* Mobile (< 768px): chỉ hiện tóm tắt lọc gọn 1 dòng (nút Bộ lọc đã đặt chuẩn trên viên thuốc Header) */}
                <div className="flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto no-scrollbar md:hidden">
                  {khoaPhongId ? (
                    <span className="inline-flex h-7 max-w-[180px] shrink-0 items-center truncate rounded-full bg-[var(--tg-mobile-card)] px-2.5 text-[length:var(--text-caption)] font-medium text-[var(--text-primary)]">
                      {tuyChonKhoaThongKe.find((o) => o.value === khoaPhongId)?.label ?? khoaPhongId}
                    </span>
                  ) : null}
                  {khoangNgay !== 'tat-ca' ? (
                    <span className="inline-flex h-7 shrink-0 items-center rounded-full bg-[var(--tg-mobile-card)] px-2.5 text-[length:var(--text-caption)] font-medium text-[var(--text-primary)]">
                      {khoangNgay === '30' ? '30 ngày qua' : '90 ngày qua'}
                    </span>
                  ) : null}
                  {!khoaPhongId && khoangNgay === 'tat-ca' ? (
                    <span className="px-0.5 text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-75">
                      Toàn viện · Toàn bộ
                    </span>
                  ) : null}
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  {khoaPhongId || khoangNgay !== 'tat-ca' ? (
                    <TableClearFilterButton
                      className="hidden md:inline-flex"
                      onClick={() => capNhatBoLocThongKe('', 'tat-ca')}
                    />
                  ) : null}
                  <TableFilterButton
                    title="Bộ lọc thống kê"
                    mobileTitle="Bộ lọc"
                    triggerClassName="hidden md:inline-flex"
                    open={!isExiting && moLocThongKeMobile}
                    onOpenChange={setMoLocThongKeMobile}
                    activeCount={[khoaPhongId, khoangNgay !== 'tat-ca' ? khoangNgay : ''].filter(Boolean).length}
                    onReset={() => capNhatBoLocThongKe('', 'tat-ca')}
                  >
                    <div className="space-y-3">
                      <TableFilterField label="Khoa phòng">
                        <MacSelect
                          size="md"
                          ariaLabel="Lọc theo khoa phòng"
                          value={khoaPhongId}
                          onChange={(val) => capNhatBoLocThongKe(val, khoangNgay)}
                          searchPlaceholder="Tìm khoa phòng..."
                          className="w-full"
                          options={tuyChonKhoaThongKe}
                        />
                      </TableFilterField>
                      <TableFilterField label="Thời gian">
                        <MacSelect
                          size="md"
                          ariaLabel="Lọc theo thời gian"
                          value={khoangNgay}
                          onChange={(val) => capNhatBoLocThongKe(khoaPhongId, val)}
                          searchable={false}
                          className="w-full"
                          options={[
                            { value: 'tat-ca', label: 'Toàn bộ', triggerLabel: 'Thời gian' },
                            { value: '30', label: '30 ngày qua' },
                            { value: '90', label: '90 ngày qua' },
                          ]}
                        />
                      </TableFilterField>
                    </div>
                  </TableFilterButton>
                </div>
              </div>

            {dashboardQuery.isLoading ? (
              <div
                aria-busy="true"
                aria-label="Đang tải dữ liệu thống kê tổng quan"
                className="mac-skeleton-delayed space-y-4 sm:space-y-5"
              >
                <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
                  {[
                    { label: 'w-24', val: 'w-16', sub: 'w-28' },
                    { label: 'w-28', val: 'w-14', sub: 'w-24' },
                    { label: 'w-20', val: 'w-12', sub: 'w-32' },
                    { label: 'w-24', val: 'w-16', sub: 'w-28' },
                  ].map((item, i) => (
                    <div
                      key={i}
                      className="apple-store-card flex h-[104px] min-w-0 flex-col items-start justify-between p-4 sm:h-[116px] sm:p-5"
                    >
                      <Skeleton className={cn('h-3.5 rounded-[var(--radius-4)]', item.label)} />
                      <Skeleton className={cn('h-7 rounded-[var(--radius-6)] sm:h-8', item.val)} />
                      <Skeleton className={cn('h-3 rounded-[var(--radius-4)]', item.sub)} />
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 gap-3.5 sm:gap-4 xl:grid-cols-3">
                  <div className="mac-card flex min-w-0 flex-col p-4 sm:p-5 xl:col-span-2">
                    <Skeleton className="mb-4 h-5 w-56 max-w-full rounded-[var(--radius-4)]" />
                    {/* Mobile bar list skeleton */}
                    <div className="space-y-3 sm:hidden">
                      {[88, 74, 62, 50, 38].map((pct, idx) => (
                        <div key={idx} className="space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <Skeleton
                              className="h-3.5 rounded-[var(--radius-4)]"
                              style={{ width: `${52 + (idx % 3) * 10}%` }}
                            />
                            <Skeleton className="h-3.5 w-7 rounded-[var(--radius-4)]" />
                          </div>
                          <Skeleton className="h-2.5 rounded-full" style={{ width: `${pct}%` }} />
                        </div>
                      ))}
                    </div>
                    {/* Desktop Recharts horizontal bar chart skeleton (khớp đúng h-[340px]) */}
                    <div className="hidden h-[340px] flex-col justify-between py-2 sm:flex">
                      {[92, 78, 68, 56, 48, 42, 34, 24].map((pct, idx) => (
                        <div key={idx} className="flex items-center gap-4">
                          <Skeleton
                            className="h-3.5 shrink-0 rounded-[var(--radius-4)]"
                            style={{ width: 132 + (idx % 3) * 18 }}
                          />
                          <div className="flex-1">
                            <Skeleton
                              className="h-3.5 rounded-r-[6px]"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mac-card flex min-w-0 flex-col p-4 sm:p-5">
                    <Skeleton className="mb-4 h-5 w-40 rounded-[var(--radius-4)]" />
                    <div className="flex h-56 items-center justify-center">
                      <div className="relative flex h-[156px] w-[156px] items-center justify-center">
                        <Skeleton className="h-[156px] w-[156px] rounded-full" />
                        <div
                          aria-hidden="true"
                          className="absolute h-[96px] w-[96px] rounded-full bg-[var(--bg-surface)]"
                        />
                      </div>
                    </div>
                    <div className="mt-2 space-y-2">
                      {[68, 54, 44, 58].map((pct, idx) => (
                        <div key={idx} className="flex items-center justify-between gap-2">
                          <div className="flex min-w-0 flex-1 items-center gap-2">
                            <Skeleton className="h-2.5 w-2.5 shrink-0 rounded-[3px]" />
                            <Skeleton
                              className="h-3.5 rounded-[var(--radius-4)]"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <Skeleton className="h-3.5 w-8 shrink-0 rounded-[var(--radius-4)]" />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="hidden grid-cols-1 gap-4 md:grid md:grid-cols-3">
                  {[
                    [74, 62, 54, 46],
                    [58, 66, 48, 42],
                    [70, 56, 60, 44],
                  ].map((rows, cardIdx) => (
                    <div key={cardIdx} className="mac-card min-w-0 p-5">
                      <Skeleton className="mb-3.5 h-4 w-24 rounded-[var(--radius-4)]" />
                      <div className="space-y-2.5">
                        {rows.map((pct, rowIdx) => (
                          <div key={rowIdx} className="flex items-center justify-between gap-2">
                            <Skeleton
                              className="h-3.5 rounded-[var(--radius-4)]"
                              style={{ width: `${pct}%` }}
                            />
                            <Skeleton className="h-3.5 w-8 shrink-0 rounded-[var(--radius-4)]" />
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : dashboardQuery.isError ? (
              <ErrorState
                tieuDe="Chưa tải được dữ liệu tổng quan"
                thongDiep={
                  dashboardQuery.error instanceof Error
                    ? dashboardQuery.error.message
                    : 'Hệ thống tạm thời chưa phản hồi.\nNhấn "Thử lại" để tải lại dữ liệu.'
                }
                onThuLai={() => void dashboardQuery.refetch()}
              />
            ) : data ? (
              <div
                className={cn(
                  'min-w-0 space-y-4 sm:space-y-5 transition-opacity duration-[var(--duration-fast)] ease-[var(--ease-out)]',
                  canRevealThongKe && 'mac-content-reveal',
                  dashboardQuery.isPlaceholderData && 'opacity-75',
                )}
              >
            <section
              aria-label="Chỉ số điều hành chính"
              className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4"
            >
              {kpiChinh.map((kpi) => {
                const KpiIcon = kpi.icon;
                return (
                <button
                  key={kpi.nhan}
                  type="button"
                  onClick={() => {
                    if (coQuyenXemMay) {
                      router.push(kpi.href);
                    } else if (laCheDoHienKhoa) {
                      baoCaoThieuQuyen(
                        MA_QUYEN.MAY_TINH_XEM,
                        'Xem danh sách máy tính từ thẻ thống kê',
                        kpi.href,
                      );
                    }
                  }}
                  className={cn(
                    'apple-store-card relative flex min-w-0 flex-col items-start justify-between overflow-hidden p-4 text-left sm:p-5',
                    coQuyenXemMay || laCheDoHienKhoa ? 'cursor-pointer' : 'cursor-default',
                  )}
                >
                  <IconChimNen
                    tone={kpi.iconTone}
                    className="-bottom-5 -right-3 opacity-[0.07] dark:opacity-[0.09]"
                  >
                    <KpiIcon className="h-24 w-24" strokeWidth={1.15} />
                  </IconChimNen>
                  <span
                    title={kpi.nhan}
                    className="relative z-10 truncate max-w-full text-[length:var(--text-caption)] font-medium text-[var(--text-primary)]"
                  >
                    {kpi.nhan}
                  </span>
                  <span
                    title={kpi.giaTri}
                    className={cn(
                      'relative z-10 mt-1.5 max-w-full truncate text-[length:var(--text-alert-title)] sm:text-[length:var(--text-page-title)] font-semibold tracking-tight tabular-nums',
                      kpi.tone,
                    )}
                  >
                    {kpi.giaTri}
                  </span>
                  <span
                    title={kpi.moTa}
                    className="relative z-10 mt-1 truncate max-w-full text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-75 sm:opacity-100"
                  >
                    {kpi.moTa}
                  </span>
                </button>
                );
              })}
            </section>
            <div className="grid grid-cols-1 gap-3.5 sm:gap-4 xl:grid-cols-3">
              <div className="mac-card min-w-0 overflow-hidden p-4 sm:p-5 xl:col-span-2">
                <h2 className="mb-4 text-[length:var(--text-subheading)] font-semibold text-[var(--text-primary)] text-balance">
                  Phân bổ máy tính theo khoa phòng
                </h2>
                {/* Mobile: danh sách thanh ngang gọn gàng, hiển thị trọn tên khoa phòng không chồng chữ */}
                {data.phanBoKhoaPhong.length === 0 ? (
                  <p className="py-12 text-center text-[length:var(--text-caption)] text-[var(--text-primary)]">
                    Chưa có dữ liệu phân bổ máy tính theo khoa phòng.
                  </p>
                ) : isNarrowChart ? (
                    <ul className="space-y-3 sm:hidden">
                      {(() => {
                        const maxSoLuong = Math.max(
                          1,
                          ...data.phanBoKhoaPhong.map((item) => item.soLuong),
                        );
                        return data.phanBoKhoaPhong.map((item) => {
                          const pct =
                            item.soLuong <= 0
                              ? 0
                              : Math.min(100, Math.max(6, Math.round((item.soLuong / maxSoLuong) * 100)));
                          const tenHienThi = boGhiChuNgoac(item.tenKhoaPhong);
                          return (
                            <li key={item.khoaPhongId} className="space-y-1">
                              <div className="flex items-baseline justify-between gap-2 text-[length:var(--text-caption)]">
                                <span
                                  title={tenHienThi}
                                  className="min-w-0 truncate font-medium text-[var(--text-primary)]"
                                >
                                  {tenHienThi}
                                </span>
                                <span className="shrink-0 font-mono font-medium text-[var(--text-primary)] tabular-nums">
                                  {dinhDangSo(item.soLuong)}
                                </span>
                              </div>
                                <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
                                  <div
                                    className="h-full rounded-full bg-[var(--primary)]"
                                    style={{ width: `${pct}%` }}
                                  />
                                </div>
                            </li>
                          );
                        });
                      })()}
                    </ul>
                ) : (
                    /* Tablet & Desktop: biểu đồ cột ngang Recharts kèm cắt nhãn gọn 1 dòng */
                    <div className="hidden h-[340px] w-full min-w-0 sm:block">
                      <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                        <BarChart
                          data={data.phanBoKhoaPhong}
                          layout="vertical"
                          barSize={14}
                          margin={{ top: 4, right: 16, left: 4, bottom: 4 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
                          <XAxis
                            type="number"
                            allowDecimals={false}
                            axisLine={{ stroke: 'var(--border)' }}
                            tickLine={false}
                            tickFormatter={(v) => dinhDangSo(Number(v))}
                            tick={{ fontSize: 12, fill: 'var(--text-primary)' }}
                          />
                          <YAxis
                            type="category"
                            dataKey="tenKhoaPhong"
                            width={186}
                            interval={0}
                            axisLine={{ stroke: 'var(--border)' }}
                            tickLine={false}
                            tick={<YAxisSingleLineTick />}
                          />
                          <Tooltip
                            cursor={{ fill: 'var(--bg-subtle)', stroke: 'none', radius: 6 }}
                            content={<MacChartTooltip />}
                          />
                          <Bar
                            dataKey="soLuong"
                            name="Số máy"
                            fill="var(--primary)"
                            radius={[0, 6, 6, 0]}
                            isAnimationActive={false}
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                )}
              </div>

              <div className="mac-card min-w-0 overflow-hidden p-4 sm:p-5">
                <h2 className="mb-4 text-[length:var(--text-subheading)] font-semibold text-[var(--text-primary)] text-balance">
                  Trạng thái máy tính
                </h2>
                {data.phanBoTrangThai.length === 0 ? (
                  <p className="py-12 text-center text-[length:var(--text-caption)] text-[var(--text-primary)]">
                    Chưa có dữ liệu trạng thái máy tính.
                  </p>
                ) : (
                  <>
                    <div className="h-56 w-full min-w-0">
                      <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                        <PieChart>
                          <Pie
                            data={data.phanBoTrangThai}
                            dataKey="soLuong"
                            nameKey="nhan"
                            cx="50%"
                            cy="50%"
                            innerRadius={48}
                            outerRadius={78}
                            paddingAngle={data.phanBoTrangThai.length > 1 ? 2 : 0}
                            stroke={data.phanBoTrangThai.length > 1 ? 'var(--bg-surface)' : 'none'}
                            strokeWidth={data.phanBoTrangThai.length > 1 ? 2 : 0}
                            isAnimationActive={false}
                          >
                            {data.phanBoTrangThai.map((entry, idx) => (
                              <Cell
                                key={entry.trangThai}
                                fill={CHART_COLORS[idx % CHART_COLORS.length]}
                              />
                            ))}
                          </Pie>
                          <Tooltip content={<MacChartTooltip />} />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                    <ul className="mt-2 space-y-1.5 text-[length:var(--text-caption)]">
                      {data.phanBoTrangThai.map((s, idx) => (
                        <li key={s.trangThai} className="flex items-center justify-between gap-2">
                          <span className="flex min-w-0 items-center gap-2 text-[var(--text-primary)]">
                            <span
                              className="h-2.5 w-2.5 shrink-0 rounded-[3px]"
                              style={{ backgroundColor: CHART_COLORS[idx % CHART_COLORS.length] }}
                            />
                            <span className="truncate" title={s.nhan}>
                              {s.nhan}
                            </span>
                          </span>
                          <span className="shrink-0 font-mono font-medium tabular-nums">
                            {dinhDangSo(s.soLuong)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </div>
            </div>

            {/* Mobile (< md): ẩn nhóm cấu hình chi tiết vào nút mở gọn để trang ngắn, ưu tiên KPI & tình trạng */}
            {(() => {
              const nhomTheCauHinh = (
                <>
                  <div className="mac-card min-w-0 p-5">
                    <h3 className="mb-3 text-[length:var(--text-caption)] font-semibold text-[var(--text-primary)]">CPU</h3>
                    {data.phanBoCpu.length === 0 ? (
                      <p className="text-[length:var(--text-caption)] text-[var(--text-primary)]">Chưa có dữ liệu CPU.</p>
                    ) : (
                      <ul className="space-y-2 text-[length:var(--text-caption)]">
                        {data.phanBoCpu.map((item) => (
                          <li key={item.nhom} className="flex items-center justify-between gap-2">
                            <span className="min-w-0 truncate" title={item.nhom}>
                              {item.nhom}
                            </span>
                            <span className="shrink-0 font-mono font-medium tabular-nums">
                              {dinhDangSo(item.soLuong)}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div className="mac-card min-w-0 p-5">
                    <h3 className="mb-3 text-[length:var(--text-caption)] font-semibold text-[var(--text-primary)]">
                      RAM & Thời gian sử dụng
                    </h3>
                    {data.phanBoRam.length === 0 && data.phanBoTuoiDoi.length === 0 ? (
                      <p className="text-[length:var(--text-caption)] text-[var(--text-primary)]">
                        Chưa có dữ liệu RAM và thời gian sử dụng.
                      </p>
                    ) : (
                      <>
                        <ul className="space-y-1.5 text-[length:var(--text-caption)]">
                          {data.phanBoRam.map((item) => (
                            <li key={item.nhom} className="flex items-center justify-between gap-2">
                              <span className="min-w-0 truncate" title={`RAM ${item.nhom}`}>
                                RAM {item.nhom}
                              </span>
                              <span className="shrink-0 font-mono font-medium tabular-nums">
                                {dinhDangSo(item.soLuong)}
                              </span>
                            </li>
                          ))}
                        </ul>
                        <ul
                          className={cn(
                            'space-y-1 text-[length:var(--text-caption)] text-[var(--text-primary)]',
                            data.phanBoRam.length > 0 && 'mt-3',
                          )}
                        >
                          {data.phanBoTuoiDoi.map((t) => {
                            const nhanTuoi = /^tuổi/i.test(t.nhomTuoi)
                              ? t.nhomTuoi
                              : `Sử dụng: ${t.nhomTuoi}`;
                            return (
                              <li key={t.nhomTuoi} className="flex items-center justify-between gap-2">
                                <span className="min-w-0 truncate" title={nhanTuoi}>
                                  {nhanTuoi}
                                </span>
                                <span className="shrink-0 font-mono tabular-nums">
                                  {dinhDangSo(t.soLuong)}
                                </span>
                              </li>
                            );
                          })}
                        </ul>
                      </>
                    )}
                  </div>

                  <div className="mac-card min-w-0 p-5">
                    <h3 className="mb-3 text-[length:var(--text-caption)] font-semibold text-[var(--text-primary)]">
                      Hệ điều hành
                    </h3>
                    {data.phanBoHeDieuHanh.length === 0 ? (
                      <p className="text-[length:var(--text-caption)] text-[var(--text-primary)]">Chưa có dữ liệu hệ điều hành.</p>
                    ) : (
                      <ul className="space-y-2 text-[length:var(--text-caption)]">
                        {data.phanBoHeDieuHanh.map((item) => (
                          <li key={item.heDieuHanh} className="flex items-center justify-between gap-2">
                            <span className="min-w-0 truncate" title={item.heDieuHanh}>
                              {item.heDieuHanh}
                            </span>
                            <span className="shrink-0 font-mono font-medium tabular-nums">
                              {dinhDangSo(item.soLuong)}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </>
              );

              return isMobile ? (
                <div className="md:hidden">
                  <button
                    type="button"
                    aria-expanded={moChiTietCauHinhMobile}
                    onClick={() => setMoChiTietCauHinhMobile((v) => !v)}
                    className="mac-card flex min-h-[44px] w-full items-center justify-between gap-2 px-4 py-2.5 text-left text-[length:var(--text-caption)] font-medium text-[var(--text-primary)] transition-transform cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
                  >
                    <span>Chi tiết cấu hình (CPU, RAM, Hệ điều hành)</span>
                    <ChevronRight
                      className={cn(
                        'h-4 w-4 shrink-0 transition-transform duration-[var(--duration-normal)] ease-[var(--ease-out)]',
                        moChiTietCauHinhMobile && 'rotate-90',
                      )}
                      aria-hidden="true"
                    />
                  </button>
                  <MacFluidDisclosure
                    open={moChiTietCauHinhMobile}
                    contentClassName="pt-3"
                    clipRadius="18px"
                  >
                    <div className="grid grid-cols-1 gap-4">{nhomTheCauHinh}</div>
                  </MacFluidDisclosure>
                </div>
              ) : (
                <div className="hidden grid-cols-1 gap-4 md:grid md:grid-cols-3">
                  {nhomTheCauHinh}
                </div>
              );
            })()}
            </div>
            ) : null}
            </>
          );
        }}
      />
      </div>

      {/* TẦNG 2: Cổng Portal cho Chi tiết đơn vị — không đặt relative để lớp trượt lùi (absolute top-0) neo đúng top: 0 của trang */}
      <div ref={setStage2Host} className="min-w-0" />
    </div>
  );
}

export default function TongQuanPage() {
  return (
    <BaoVeTrang quyenYeuCau={MA_QUYEN.TONG_QUAN_XEM} tenChucNang="Xem trang Tổng quan">
      <Suspense fallback={<PageSuspenseSkeleton variant="dashboard" />}>
        <TongQuanNoiDung />
      </Suspense>
    </BaoVeTrang>
  );
}

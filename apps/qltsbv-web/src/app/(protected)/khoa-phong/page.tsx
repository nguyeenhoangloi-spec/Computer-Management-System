'use client';

import { MA_QUYEN, type KhoaPhongNode } from '@qltsbv/types';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  getCoreRowModel,
  useReactTable,
  type ColumnDef,
} from '@tanstack/react-table';
import { Lock, Plus, Trash2 } from '@/components/icons/qltsbv-icons';
import { MobileFloatingFab } from '@/components/layout/mobile-header-slot';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import {
  BaoVeTrang,
  ChucNangTheoQuyen,
  useBaoCaoThieuQuyen,
} from '@/components/phan-quyen/bao-ve-quyen';
import { layTenTangChuan } from '@/components/so-do/bo-cuc-khong-gian-3d';
import { MoHinhToaNha3D } from '@/components/so-do/mo-hinh-toa-nha-3d';
import {
  SoDoCayBenhVien,
  type TrangThaiChuyenKhoaSoDo,
} from '@/components/so-do/so-do-cay-benh-vien';
import { ConfirmDestructiveDialog } from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { DataTablePagination } from '@/components/ui/data-table';
import {
  createNocoIndexColumn,
  NOCO_INDEX_COLUMN_ID,
  NocoDataGrid,
  useNocoGridLayout,
  type NocoColumnMeta,
} from '@/components/ui/noco-data-grid';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogScrollEdge,
  DialogTitle,
} from '@/components/ui/dialog';
import { EmptyState, ErrorState } from '@/components/ui/empty-error-state';
import {
  KhoaPhongBangSkeleton,
  KhoaPhongPageSuspenseSkeleton,
} from './khoa-phong-skeleton';
import { FormActions, FormField, FormSection } from '@/components/ui/form-section';
import { IconKhoaPhong } from '@/components/ui/icon-khoa-phong';
import { Input } from '@/components/ui/input';
import { PageHeader } from '@/components/ui/page-header';
import {
  MacSegmentedControl,
  MacTabStage,
} from '@/components/ui/segmented-control';
import { TableActionIconButton } from '@/components/ui/table-action-button';
import { useDongBoUrlLacQuan } from '@/hooks/use-dong-bo-url-lac-quan';
import { useHienSauTaiLanh } from '@/hooks/use-hien-sau-tai-lanh';
import { useIsMobile } from '@/hooks/use-mobile-viewport';
import { useNguoiDungHienTai } from '@/hooks/use-nguoi-dung-hien-tai';
import { goiApi } from '@/lib/api-client';
import { boGhiChuNgoac, dinhDangSo } from '@/lib/format';
import { coOverlayDangMo, dangNhapLieu, laPhimTatBiChan } from '@/lib/keyboard-shortcuts';
import { dayUrlAnToan, taoUrlTuQuery } from '@/lib/lich-su-dieu-huong';
import { TEN_TRANG } from '@/lib/thuat-ngu';
import { cn } from '@/lib/utils';

type CheDoXemKhoaPhong = 'mo-hinh-3d' | 'cay' | 'bang';

const THU_TU_CHE_DO_KHOA_PHONG: readonly CheDoXemKhoaPhong[] = ['mo-hinh-3d', 'cay', 'bang'];

function KhoaPhongNoiDung() {
  const { coQuyen, laCheDoHienKhoa } = useNguoiDungHienTai();
  const isMobile = useIsMobile();
  const baoCaoThieuQuyen = useBaoCaoThieuQuyen();
  const queryClient = useQueryClient();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const cheDoParam = searchParams.get('cheDo');
  const khoaParam = searchParams.get('khoa');
  const phongParam = searchParams.get('phong');
  const mayParam = searchParams.get('may');
  const khoaCayParam = searchParams.get('khoaCay');
  const coQuyenXemMay = coQuyen(MA_QUYEN.MAY_TINH_XEM);

  const cheDoYeuCau: CheDoXemKhoaPhong =
    cheDoParam === 'mo-hinh-3d' || cheDoParam === 'bang' || cheDoParam === 'cay'
      ? cheDoParam
      : coQuyenXemMay
        ? 'mo-hinh-3d'
        : 'bang';
  const cheDoTuUrl: CheDoXemKhoaPhong =
    !coQuyenXemMay && cheDoYeuCau !== 'bang' ? 'bang' : cheDoYeuCau;

  const [cheDoLocal, setCheDoLocal] = useDongBoUrlLacQuan<CheDoXemKhoaPhong>(cheDoTuUrl);
  const cheDo: CheDoXemKhoaPhong = !coQuyenXemMay && cheDoLocal !== 'bang' ? 'bang' : cheDoLocal;

  const [daMoCay, setDaMoCay] = useState(cheDo === 'cay');
  if (cheDo === 'cay' && !daMoCay) setDaMoCay(true);

  const [stage1Host, setStage1Host] = useState<HTMLElement | null>(null);
  const [stage2Host, setStage2Host] = useState<HTMLElement | null>(null);
  const [trangThaiKhoa, setTrangThaiKhoa] = useState<TrangThaiChuyenKhoaSoDo>({
    dangXemKhoa: Boolean(khoaCayParam),
    cheDoChuyen: 'none',
    scrollOffset: 0,
  });
  const [prevKhoaCayParam, setPrevKhoaCayParam] = useState(khoaCayParam);
  if (!daMoCay && prevKhoaCayParam !== khoaCayParam) {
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
  const dangXemChiTietKhoa = cheDo === 'cay' && trangThaiKhoa.dangXemKhoa;
  const dangVaoChiTietKhoa = dangXemChiTietKhoa && trangThaiKhoa.cheDoChuyen === 'entering';
  const dangQuayLaiTuKhoa =
    cheDo === 'cay' && !dangXemChiTietKhoa && trangThaiKhoa.cheDoChuyen === 'returning';

  const chuyenCheDo = useCallback(
    (next: CheDoXemKhoaPhong) => {
      if (next !== 'bang' && !coQuyenXemMay) {
        if (laCheDoHienKhoa) {
          baoCaoThieuQuyen(
            MA_QUYEN.MAY_TINH_XEM,
            next === 'mo-hinh-3d'
              ? 'Xem mô hình 3D theo khoa phòng'
              : 'Xem sơ đồ tầng theo khoa phòng',
          );
        }
        return;
      }
      if (next === cheDo && !searchParams.toString()) return;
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
    [baoCaoThieuQuyen, cheDo, coQuyenXemMay, laCheDoHienKhoa, pathname, router, searchParams, setCheDoLocal],
  );

  const [moThem, setMoThem] = useState(false);
  const [maKhoaPhong, setMaKhoaPhong] = useState('');
  const [tenKhoaPhong, setTenKhoaPhong] = useState('');
  const [truongKhoa, setTruongKhoa] = useState('');
  const [khoaCanXoa, setKhoaCanXoa] = useState<KhoaPhongNode | null>(null);
  const [trangBang, setTrangBang] = useState(1);
  const [kichThuocTrang, setKichThuocTrang] = useState(25);
  const coQuyenQuanLyKhoa = coQuyen(MA_QUYEN.KHOA_PHONG_QUAN_LY);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (laPhimTatBiChan(e)) return;
      if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
      if (dangNhapLieu(e.target) || coOverlayDangMo()) return;

      if (e.key === '1') {
        e.preventDefault();
        chuyenCheDo('mo-hinh-3d');
      } else if (e.key === '2') {
        e.preventDefault();
        chuyenCheDo('cay');
      } else if (e.key === '3') {
        e.preventDefault();
        chuyenCheDo('bang');
      } else if (e.key.toLowerCase() === 'n' && coQuyenQuanLyKhoa) {
        e.preventDefault();
        setMoThem(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [coQuyenQuanLyKhoa, chuyenCheDo]);

  const bangQuery = useQuery<KhoaPhongNode[]>({
    queryKey: ['khoa-phong', 'list'],
    queryFn: () => goiApi<KhoaPhongNode[]>('/khoa-phong'),
    placeholderData: keepPreviousData,
  });

  const canRevealBangSauTaiLanh = useHienSauTaiLanh(bangQuery.isLoading);

  const tatCaKhoaBang = useMemo(() => bangQuery.data ?? [], [bangQuery.data]);
  const tongTrangBang = Math.max(1, Math.ceil(tatCaKhoaBang.length / kichThuocTrang));
  const trangBangHienTai = Math.min(trangBang, tongTrangBang);
  const sttBatDauKhoa = (Math.max(1, trangBangHienTai) - 1) * kichThuocTrang;
  const dsKhoaTrang = useMemo(
    () =>
      tatCaKhoaBang.slice(
        (trangBangHienTai - 1) * kichThuocTrang,
        trangBangHienTai * kichThuocTrang,
      ),
    [kichThuocTrang, tatCaKhoaBang, trangBangHienTai],
  );

  const gridLayout = useNocoGridLayout({
    storageKey: 'khoa-phong',
    defaultPinning: {
      left: [NOCO_INDEX_COLUMN_ID, 'maKhoaPhong'],
      right: ['thaoTac'],
    },
  });

  const columnsKhoaPhong = useMemo<ColumnDef<KhoaPhongNode>[]>(
    () => [
      createNocoIndexColumn<KhoaPhongNode>({
        selectable: false,
        rowOffset: sttBatDauKhoa,
        getRowLabel: (kp) => `khoa phòng ${boGhiChuNgoac(kp.tenKhoaPhong)}`,
      }),
      {
        accessorKey: 'maKhoaPhong',
        header: 'Mã khoa phòng',
        size: 184,
        minSize: 164,
        meta: { noWrapOnPrint: true, headerLabel: 'Mã khoa phòng' } satisfies NocoColumnMeta,
        cell: ({ row }) => (
          <span
            className="block w-full min-w-0 truncate font-mono text-[length:var(--text-caption)] font-medium text-[var(--text-primary)]"
            title={row.original.maKhoaPhong}
          >
            {row.original.maKhoaPhong}
          </span>
        ),
      },
      {
        accessorKey: 'tenKhoaPhong',
        header: 'Tên khoa phòng',
        size: 248,
        minSize: 180,
        meta: { headerLabel: 'Tên khoa phòng' } satisfies NocoColumnMeta,
        cell: ({ row }) => {
          const kp = row.original;
          const tenKhoaHienThi = boGhiChuNgoac(kp.tenKhoaPhong);
          return (
            <div className="flex w-full min-w-0 items-center gap-2.5 font-medium">
              <IconKhoaPhong
                maKhoaPhong={kp.maKhoaPhong}
                tenKhoaPhong={kp.tenKhoaPhong}
                size={20}
                fallbackClassName="text-[var(--text-primary)] opacity-70"
              />
              <p
                className="min-w-0 line-clamp-2 [overflow-wrap:anywhere]"
                title={tenKhoaHienThi}
              >
                {tenKhoaHienThi}
              </p>
            </div>
          );
        },
      },
      {
        id: 'tangToaNha',
        header: 'Tầng / Tòa nhà',
        size: 204,
        minSize: 148,
        meta: { headerLabel: 'Tầng / Tòa nhà' } satisfies NocoColumnMeta,
        cell: ({ row }) => {
          const kp = row.original;
          const tenToaNhaGon = kp.tenToaNha?.split('—')[0]?.trim() || null;
          const tenTangChuan = layTenTangChuan(kp.maKhoaPhong, kp.tenTang);
          return (
            <p
              title={[tenTangChuan, tenToaNhaGon].filter(Boolean).join(' · ') || undefined}
              className="w-full min-w-0 line-clamp-2 text-[length:var(--text-caption)] text-[var(--text-primary)] [overflow-wrap:anywhere]"
            >
              {tenTangChuan ? (
                <span className="font-medium text-[var(--text-primary)]">{tenTangChuan}</span>
              ) : null}
              {tenTangChuan && tenToaNhaGon ? ' · ' : ''}
              {tenToaNhaGon ?? (!tenTangChuan ? '—' : '')}
            </p>
          );
        },
      },
      {
        accessorKey: 'truongKhoa',
        header: 'Người phụ trách',
        size: 184,
        minSize: 140,
        meta: { headerLabel: 'Người phụ trách' } satisfies NocoColumnMeta,
        cell: ({ row }) => (
          <p
            className="w-full min-w-0 line-clamp-2 text-[length:var(--text-caption)] text-[var(--text-primary)] [overflow-wrap:anywhere]"
            title={row.original.truongKhoa ?? undefined}
          >
            {row.original.truongKhoa ?? '—'}
          </p>
        ),
      },
      {
        id: 'mayTinhTaiSan',
        header: 'Máy tính / Tổng tài sản',
        size: 228,
        minSize: 196,
        meta: { align: 'center', headerLabel: 'Máy tính / Tổng tài sản' } satisfies NocoColumnMeta,
        cell: ({ row }) => (
          <span className="font-mono text-[length:var(--text-caption)] tabular-nums whitespace-nowrap">
            {dinhDangSo(row.original.tongMayTinh)} / {dinhDangSo(row.original.tongTaiSan)}
          </span>
        ),
      },
      {
        id: 'tinhTrangTaiSan',
        header: 'Đang dùng / Đang sửa / Hư hỏng',
        size: 276,
        minSize: 230,
        meta: {
          align: 'center',
          headerLabel: 'Đang dùng / Đang sửa / Hư hỏng',
        } satisfies NocoColumnMeta,
        cell: ({ row }) => (
          <span className="font-mono text-[length:var(--text-caption)] tabular-nums whitespace-nowrap">
            <span className="font-medium text-[var(--text-primary)]">
              {dinhDangSo(row.original.dangSuDung)}
            </span>{' '}
            /{' '}
            <span className="text-[var(--warning)]">{dinhDangSo(row.original.dangSuaChua)}</span> /{' '}
            <span className="text-[var(--error)]">{dinhDangSo(row.original.huHong)}</span>
          </span>
        ),
      },
      {
        id: 'thaoTac',
        header: 'Thao tác',
        size: 112,
        minSize: 104,
        enableResizing: false,
        enableHiding: false,
        meta: {
          align: 'right',
          pinLocked: true,
          hideOnPrint: true,
          hideable: false,
          headerLabel: 'Thao tác',
        } satisfies NocoColumnMeta,
        cell: ({ row }) => {
          const kp = row.original;
          const tenKhoaHienThi = boGhiChuNgoac(kp.tenKhoaPhong);
          return (
            <ChucNangTheoQuyen
              quyen={MA_QUYEN.KHOA_PHONG_QUAN_LY}
              tenChucNang={`Xóa khoa phòng ${tenKhoaHienThi}`}
              renderKhiKhoa={(mo) => (
                <TableActionIconButton
                  onClick={mo}
                  nhan={`Xóa ${tenKhoaHienThi} (Chưa được cấp quyền)`}
                  tooltip="Chưa được cấp quyền xóa khoa phòng"
                  tone="muted"
                  icon={<Lock className="h-3.5 w-3.5" aria-hidden="true" />}
                />
              )}
            >
              {(() => {
                const coTaiSanLienKet = kp.tongTaiSan > 0;
                const lyDoKhongTheXoa = coTaiSanLienKet
                  ? `Không thể xóa ${tenKhoaHienThi}: Đang có ${dinhDangSo(kp.tongTaiSan)} tài sản liên kết — chuyển hoặc xóa tài sản trước`
                  : undefined;
                return (
                  <TableActionIconButton
                    disabled={coTaiSanLienKet}
                    onClick={() => setKhoaCanXoa(kp)}
                    nhan={lyDoKhongTheXoa ?? `Xóa ${tenKhoaHienThi}`}
                    tooltip={
                      coTaiSanLienKet
                        ? `Đang có ${dinhDangSo(kp.tongTaiSan)} tài sản liên kết — chuyển hoặc xóa tài sản trước`
                        : 'Xóa khoa phòng'
                    }
                    tone="danger"
                    icon={<Trash2 className="h-3.5 w-3.5" aria-hidden="true" />}
                  />
                );
              })()}
            </ChucNangTheoQuyen>
          );
        },
      },
    ],
    [sttBatDauKhoa],
  );

  const tableKhoaPhong = useReactTable({
    data: dsKhoaTrang,
    columns: columnsKhoaPhong,
    getRowId: (row) => row.id,
    columnResizeMode: 'onChange',
    defaultColumn: { minSize: 76, maxSize: 520 },
    state: {
      columnPinning: gridLayout.columnPinning,
      columnSizing: gridLayout.columnSizing,
      columnVisibility: gridLayout.columnVisibility,
    },
    onColumnPinningChange: gridLayout.setColumnPinning,
    onColumnSizingChange: gridLayout.setColumnSizing,
    onColumnVisibilityChange: gridLayout.setColumnVisibility,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
  });

  const taoMutation = useMutation({
    mutationFn: async () => {
      const tenLuu = tenKhoaPhong.trim();
      await goiApi('/khoa-phong', {
        method: 'POST',
        body: JSON.stringify({
          maKhoaPhong,
          tenKhoaPhong: tenLuu,
          truongKhoa: truongKhoa || null,
        }),
      });
      return tenLuu;
    },
    onSuccess: (tenLuu) => {
      toast.success(`Đã thêm khoa phòng "${tenLuu}".`);
      setMoThem(false);
      setMaKhoaPhong('');
      setTenKhoaPhong('');
      setTruongKhoa('');
      void queryClient.invalidateQueries({ queryKey: ['khoa-phong'] });
    },
    onError: (err) =>
      toast.error(
        err instanceof Error ? err.message : 'Chưa thể thêm khoa phòng. Vui lòng thử lại.',
      ),
  });

  const xoaMutation = useMutation({
    mutationFn: async (kp: { id: string; tenKhoaPhong: string }) => {
      await goiApi(`/khoa-phong/${kp.id}`, { method: 'DELETE' });
      return kp.tenKhoaPhong;
    },
    onSuccess: (tenDaXoa) => {
      toast.success(`Đã xóa khoa phòng "${boGhiChuNgoac(tenDaXoa)}".`);
      setKhoaCanXoa(null);
      void queryClient.invalidateQueries({ queryKey: ['khoa-phong'] });
    },
    onError: (err) => {
      toast.error(
        err instanceof Error ? err.message : 'Không thể xóa khoa phòng. Vui lòng thử lại.',
      );
      setKhoaCanXoa(null);
    },
  });

  return (
    <div
      className={cn(
        'mac-page-push-stage relative min-w-0',
        (dangVaoChiTietKhoa || dangQuayLaiTuKhoa) && 'overflow-x-clip',
      )}
    >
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
          cheDo === 'bang'
            ? 'flex flex-col gap-4 lg:h-[calc(100dvh-84px)] lg:min-h-[480px]'
            : 'space-y-4',
          dangVaoChiTietKhoa
            ? 'pointer-events-none absolute inset-x-0 top-0 z-0 select-none'
            : 'relative z-0',
        )}
      >
      {/* Mobile: Nút FAB (+) tròn nổi góc dưới phải khi ở chế độ Sơ đồ tầng gốc / Danh sách (ẩn trên Mô hình 3D để không đè HUD camera và ẩn khi đang xem chi tiết khoa) */}
      {coQuyen(MA_QUYEN.KHOA_PHONG_QUAN_LY) && !dangXemChiTietKhoa && cheDo !== 'mo-hinh-3d' ? (
        <MobileFloatingFab>
          <button
            type="button"
            aria-label="Thêm khoa phòng mới"
            onClick={() => setMoThem(true)}
            className="tg-primary-fab inline-flex h-[52px] w-[52px] cursor-pointer items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
          >
            <Plus className="h-6 w-6" strokeWidth={2.2} aria-hidden="true" />
          </button>
        </MobileFloatingFab>
      ) : null}

      <PageHeader
        title={TEN_TRANG.KHOA_PHONG}
        className="gap-2.5"
        actionsClassName="w-full sm:w-auto max-w-full"
        actions={
          <>
            <MacSegmentedControl
              vaiTro="tablist"
              cuonNgang
              fullWidth
              className="w-full sm:w-fit max-w-full"
              nhanAria="Chế độ xem khoa phòng"
              giaTri={cheDo}
              onChange={chuyenCheDo}
              danhSach={[
                ...(coQuyenXemMay || laCheDoHienKhoa
                  ? [
                      {
                        giaTri: 'mo-hinh-3d' as CheDoXemKhoaPhong,
                        nhan: coQuyenXemMay ? 'Mô hình 3D' : 'Mô hình 3D (khóa)',
                      },
                      {
                        giaTri: 'cay' as CheDoXemKhoaPhong,
                        nhan: coQuyenXemMay ? 'Sơ đồ tầng' : 'Sơ đồ tầng (khóa)',
                      },
                    ]
                  : []),
                {
                  giaTri: 'bang',
                  nhan: 'Danh sách',
                },
              ]}
            />

            <div className="hidden md:block">
              <ChucNangTheoQuyen
                quyen={MA_QUYEN.KHOA_PHONG_QUAN_LY}
                tenChucNang="Thêm khoa phòng mới"
                nhanKhiKhoa="Thêm khoa phòng"
                classNameNutKhoa="shrink-0 rounded-full"
              >
                <Button type="button" size="sm" onClick={() => setMoThem(true)} className="shrink-0 rounded-full">
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Thêm khoa phòng</span>
                </Button>
              </ChucNangTheoQuyen>
            </div>
          </>
        }
      />

      <MacTabStage<CheDoXemKhoaPhong>
        activeKey={cheDo}
        order={THU_TU_CHE_DO_KHOA_PHONG}
        keepAliveKeys={THU_TU_CHE_DO_KHOA_PHONG}
        className={cn(cheDo === 'bang' && 'flex min-h-0 flex-1 flex-col')}
        panelClassName={(k) => (k === 'bang' ? 'flex min-h-0 flex-1 flex-col' : undefined)}
        renderPanel={(panelCheDo) => {
          if (panelCheDo === 'mo-hinh-3d') {
            return (
              <MoHinhToaNha3D
                dangHienThi={cheDo === 'mo-hinh-3d'}
                khoaMacDinhId={khoaParam}
                phongMacDinhId={phongParam}
                mayMacDinhId={mayParam}
              />
            );
          }
          if (panelCheDo === 'cay') {
            return (
              <SoDoCayBenhVien
                dangHienThi={cheDo === 'cay'}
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
              {bangQuery.isLoading ? (
            <KhoaPhongBangSkeleton />
          ) : bangQuery.isError ? (
            <ErrorState
              tieuDe="Chưa tải được danh sách khoa phòng"
              thongDiep={
                bangQuery.error instanceof Error
                  ? bangQuery.error.message
                  : 'Hệ thống tạm thời chưa phản hồi.\nNhấn "Thử lại" để tải lại danh sách.'
              }
              onThuLai={() => void bangQuery.refetch()}
            />
          ) : (bangQuery.data ?? []).length === 0 ? (
            <EmptyState
              minhHoa="trang-thai/toa-nha"
              tieuDe="Chưa có khoa phòng"
              moTa="Thêm khoa phòng đầu tiên để bắt đầu quản lý tài sản."
              hanhDong={
                <ChucNangTheoQuyen
                  quyen={MA_QUYEN.KHOA_PHONG_QUAN_LY}
                  tenChucNang="Thêm khoa phòng mới"
                  nhanKhiKhoa="Thêm khoa phòng"
                  classNameNutKhoa="rounded-full"
                >
                  <Button type="button" variant="outline" size="sm" onClick={() => setMoThem(true)} className="rounded-full">
                    <Plus className="h-3.5 w-3.5" /> Thêm khoa phòng
                  </Button>
                </ChucNangTheoQuyen>
              }
            />
          ) : (() => {
            const tongTrang = tongTrangBang;
            const trangHienTai = trangBangHienTai;
            const dsTrang = dsKhoaTrang;
            return !isMobile ? (
              <NocoDataGrid
                key="khoa-phong-ready"
                table={tableKhoaPhong}
                rowHeight={gridLayout.rowHeight}
                onRowHeightChange={gridLayout.onRowHeightChange}
                hasLayoutChanges={gridLayout.hasLayoutChanges}
                onResetLayout={gridLayout.resetLayout}
                isPlaceholderData={bangQuery.isPlaceholderData}
                reveal={canRevealBangSauTaiLanh}
                ariaLabel="Danh sách khoa phòng"
                className="hidden min-h-0 md:flex md:flex-1 md:flex-col"
                scrollClassName="max-h-[calc(100dvh-225px)] lg:max-h-none"
                footer={
                  <DataTablePagination
                    trang={trangHienTai}
                    tongTrang={tongTrang}
                    onChuyenTrang={setTrangBang}
                    kichThuocTrang={kichThuocTrang}
                    onDoiKichThuocTrang={(size) => {
                      setKichThuocTrang(size);
                      setTrangBang(1);
                    }}
                  />
                }
              />
            ) : (
              /* Danh sách gọn đúng 2 dòng cốt lõi chuẩn Telegram (< 768px) */
              <div
                className={cn(
                  'space-y-3 md:hidden transition-opacity duration-[var(--duration-fast)] ease-[var(--ease-out)]',
                  canRevealBangSauTaiLanh && 'mac-content-reveal',
                  bangQuery.isPlaceholderData && 'opacity-75',
                )}
              >
              <div className="tg-list-card">
                {dsTrang.map((kp) => {
                  const tenTangChuan = layTenTangChuan(kp.maKhoaPhong, kp.tenTang);
                  const tenKhoaHienThi = boGhiChuNgoac(kp.tenKhoaPhong);

                  return (
                    <article
                      key={kp.id}
                      className="tg-list-row flex items-center gap-3 px-[var(--tg-row-px)] py-[var(--tg-row-py)]"
                    >
                      <IconKhoaPhong
                        maKhoaPhong={kp.maKhoaPhong}
                        tenKhoaPhong={kp.tenKhoaPhong}
                        size={22}
                        fallbackClassName="text-[var(--text-primary)] opacity-70"
                      />
                      <div className="min-w-0 flex-1 space-y-1.5">
                        <p
                          title={tenKhoaHienThi}
                          className="truncate text-[length:var(--text-body)] font-semibold leading-snug text-[var(--text-primary)]"
                        >
                          {tenKhoaHienThi}
                        </p>
                        <p className="truncate text-[length:var(--text-label)] leading-snug tabular-nums text-[var(--text-primary)] opacity-75">
                          <span className="font-mono font-medium">{kp.maKhoaPhong}</span>
                          {tenTangChuan ? ` · ${tenTangChuan}` : ''}
                          {` · ${dinhDangSo(kp.tongMayTinh)} máy tính`}
                        </p>
                      </div>

                      <div className="-mr-1.5 shrink-0">
                        <ChucNangTheoQuyen
                          quyen={MA_QUYEN.KHOA_PHONG_QUAN_LY}
                          tenChucNang={`Xóa khoa phòng ${tenKhoaHienThi}`}
                          renderKhiKhoa={(mo) => (
                            <TableActionIconButton
                              onClick={mo}
                              nhan={`Xóa ${tenKhoaHienThi} (Chưa được cấp quyền)`}
                              tooltip="Chưa được cấp quyền xóa khoa phòng"
                              tone="muted"
                              icon={<Lock className="h-3.5 w-3.5" aria-hidden="true" />}
                            />
                          )}
                        >
                          {(() => {
                            const coTaiSanLienKet = kp.tongTaiSan > 0;
                            const lyDoKhongTheXoa = coTaiSanLienKet
                              ? `Không thể xóa ${tenKhoaHienThi}: Đang có ${dinhDangSo(kp.tongTaiSan)} tài sản liên kết — chuyển hoặc xóa tài sản trước`
                              : undefined;
                            return (
                              <TableActionIconButton
                                disabled={coTaiSanLienKet}
                                onClick={() => setKhoaCanXoa(kp)}
                                nhan={lyDoKhongTheXoa ?? `Xóa ${tenKhoaHienThi}`}
                                tooltip={
                                  coTaiSanLienKet
                                    ? `Đang có ${dinhDangSo(kp.tongTaiSan)} tài sản liên kết — chuyển hoặc xóa tài sản trước`
                                    : 'Xóa khoa phòng'
                                }
                                tone="danger"
                                icon={<Trash2 className="h-3.5 w-3.5" aria-hidden="true" />}
                              />
                            );
                          })()}
                        </ChucNangTheoQuyen>
                      </div>
                    </article>
                  );
                })}
              </div>
              <DataTablePagination
                trang={trangHienTai}
                tongTrang={tongTrang}
                onChuyenTrang={setTrangBang}
                kichThuocTrang={kichThuocTrang}
                onDoiKichThuocTrang={(size) => {
                  setKichThuocTrang(size);
                  setTrangBang(1);
                }}
                flush
              />
            </div>
            );
          })()}
            </>
          );
        }}
      />

      <Dialog
        open={moThem}
        onOpenChange={(open) => {
          if (!taoMutation.isPending) setMoThem(open);
        }}
      >
        <DialogContent className="relative flex max-w-[420px] flex-col overflow-hidden p-0">
          <DialogScrollEdge viTri="top" />
          <DialogHeader className="pointer-events-none absolute inset-x-0 top-0 z-20 mb-0 px-4 pb-2 pt-3.5 pr-12 sm:px-4 sm:pt-3.5 sm:pr-12">
            <DialogTitle>Thêm khoa phòng</DialogTitle>
            <DialogDescription className="sr-only">
              Nhập mã, tên khoa phòng và người phụ trách để thêm khoa phòng mới.
            </DialogDescription>
          </DialogHeader>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (taoMutation.isPending) return;
              taoMutation.mutate();
            }}
            className="relative flex min-h-0 flex-1 flex-col overflow-hidden"
          >
            <div className="mac-scroll-clean min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-3.5 pb-[72px] pt-[48px] [scroll-padding-bottom:80px] [scroll-padding-top:56px] sm:px-4">
              <FormSection>
                <FormField nhan="Mã khoa phòng" htmlFor="kp-ma" batBuoc>
                  <Input
                    id="kp-ma"
                    required
                    kieuNhap="ma-dinh-danh"
                    maxLength={32}
                    value={maKhoaPhong}
                    onChange={(e) => setMaKhoaPhong(e.target.value)}
                    placeholder="Ví dụ: KNT, PCNTT (viết tắt không dấu)"
                    className="font-mono placeholder:font-sans"
                  />
                </FormField>
                <FormField nhan="Tên khoa phòng" htmlFor="kp-ten" batBuoc>
                  <Input
                    id="kp-ten"
                    required
                    maxLength={160}
                    value={tenKhoaPhong}
                    onChange={(e) => setTenKhoaPhong(e.target.value)}
                    placeholder="Ví dụ: Khoa Nội tổng hợp"
                  />
                </FormField>
                <FormField nhan="Người phụ trách" htmlFor="kp-phutrach">
                  <Input
                    id="kp-phutrach"
                    maxLength={120}
                    value={truongKhoa}
                    onChange={(e) => setTruongKhoa(e.target.value)}
                    placeholder="Họ và tên"
                  />
                </FormField>
              </FormSection>
            </div>
            <DialogScrollEdge viTri="bottom" />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 px-3.5 pb-3.5 pt-4 sm:px-4">
              <FormActions className="pointer-events-auto gap-2 pt-0">
                <Button
                  type="button"
                  variant="control"
                  disabled={taoMutation.isPending}
                  onClick={() => setMoThem(false)}
                  className="min-w-[80px] font-medium"
                >
                  Hủy
                </Button>
                <Button
                  type="submit"
                  dangTai={taoMutation.isPending}
                  className="min-w-[116px]">
                  Thêm khoa phòng
                </Button>
              </FormActions>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDestructiveDialog
        open={Boolean(khoaCanXoa)}
        onOpenChange={(o) => !o && setKhoaCanXoa(null)}
        tieuDe={`Xóa "${boGhiChuNgoac(khoaCanXoa?.tenKhoaPhong)}"?`}
        moTa={
          khoaCanXoa && khoaCanXoa.tongTaiSan > 0
            ? `Còn ${dinhDangSo(khoaCanXoa.tongTaiSan)} tài sản liên kết.\nHãy chuyển hoặc gỡ trước khi xóa.`
            : 'Thao tác này không thể hoàn tác.'
        }
        nhanXacNhan="Xóa"
        dangXuLy={xoaMutation.isPending}
        onConfirm={() => {
          if (khoaCanXoa && !xoaMutation.isPending) {
            xoaMutation.mutate({ id: khoaCanXoa.id, tenKhoaPhong: khoaCanXoa.tenKhoaPhong });
          }
        }}
      />
      </div>

      {/* TẦNG 2: Cổng Portal cho Chi tiết đơn vị — trượt nguyên khối đồng bộ với /tong-quan */}
      <div ref={setStage2Host} className="min-w-0" />
    </div>
  );
}

export default function KhoaPhongPage() {
  return (
    <BaoVeTrang
      quyenYeuCau={MA_QUYEN.KHOA_PHONG_XEM}
      tenChucNang="Xem cơ cấu khoa phòng"
      fallback={<KhoaPhongPageSuspenseSkeleton />}
    >
      <Suspense fallback={<KhoaPhongPageSuspenseSkeleton />}>
        <KhoaPhongNoiDung />
      </Suspense>
    </BaoVeTrang>
  );
}

'use client';

import {
  MA_QUYEN,
  type KhoaPhongNode,
  type MayTinhChiTiet,
  type PaginatedResponse,
  type TrangThaiTaiSan,
} from '@qltsbv/types';
import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  getCoreRowModel,
  useReactTable,
  type ColumnDef,
} from '@tanstack/react-table';
import { Eye, Filter, Lock, Search } from '@/components/icons/qltsbv-icons';
import {
  MobileRowChevronSvg,
  ThietBiCnttRowIcon,
} from '@/components/icons/mobile-row-icons';
import {
  MobileTopPillActions,
  MobileTopPillButton,
  useMobileHeaderSearch,
} from '@/components/layout/mobile-header-slot';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useMemo, useState, type MouseEvent } from 'react';
import { MayTinhChiTietDialog } from '@/components/may-tinh/may-tinh-chi-tiet-dialog';
import { BaoVeTrang, ChucNangTheoQuyen } from '@/components/phan-quyen/bao-ve-quyen';
import { DataTablePagination } from '@/components/ui/data-table';
import {
  createNocoIndexColumn,
  NOCO_INDEX_COLUMN_ID,
  NocoDataGrid,
  useNocoGridLayout,
  type NocoColumnMeta,
} from '@/components/ui/noco-data-grid';
import { EmptyState, ErrorState } from '@/components/ui/empty-error-state';
import {
  DataTableSkeleton,
  MobileListSkeleton,
  type DataTableSkeletonColumn,
} from '@/components/ui/skeleton-patterns';
import { MacSearchInput } from '@/components/ui/mac-search-input';
import { MacSelect } from '@/components/ui/mac-select';
import { PageHeader } from '@/components/ui/page-header';
import { ComputerStatusIcon, StatusBadge } from '@/components/ui/status-badge';
import { TableActionIconButton } from '@/components/ui/table-action-button';
import {
  TableClearFilterButton,
  TableFilterButton,
  TableFilterField,
  TableToolbar,
  type TableFilterChip,
} from '@/components/ui/table-toolbar';
import { useHienSauTaiLanh } from '@/hooks/use-hien-sau-tai-lanh';
import { useIsMobile } from '@/hooks/use-mobile-viewport';
import { useNguoiDungHienTai } from '@/hooks/use-nguoi-dung-hien-tai';
import { ApiClientError, goiApi } from '@/lib/api-client';
import { TUY_CHON_LOC_TRANG_THAI_TAI_SAN } from '@/lib/bo-loc-tai-san';
import { boGhiChuNgoac, dinhDangSo } from '@/lib/format';
import { TEN_TRANG, tinhTrangThaiBaoHanh } from '@/lib/thuat-ngu';
import { cn } from '@/lib/utils';
import { useGiaoDienStore } from '@/stores/giao-dien.store';

interface TaiSanRow {
  id: string;
  maTaiSan: string;
  tenTaiSan: string;
  serialNumber: string | null;
  nguoiSuDung: string | null;
  trangThai: TrangThaiTaiSan;
  hanBaoHanh: string | null;
  nhomTaiSan: { id: string; tenNhom: string; laMayTinh: boolean };
  khoaPhong: { id: string; tenKhoaPhong: string };
  mayTinh: { id: string } | null;
}

const EMPTY_TAI_SAN: TaiSanRow[] = [];

function TatCaTaiSanNoiDung() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { coQuyen } = useNguoiDungHienTai();
  const isMobile = useIsMobile();
  const coQuyenXemKhoa = coQuyen(MA_QUYEN.KHOA_PHONG_XEM);
  const bangTruotPhai = useGiaoDienStore((s) => s.bangTruotPhai);
  const [trang, setTrang] = useState(1);
  const [kichThuocTrang, setKichThuocTrang] = useState(25);
  const [timKiem, setTimKiem] = useState('');
  const [khoaPhongId, setKhoaPhongId] = useState('');
  const [trangThai, setTrangThai] = useState('');
  const [moLocMobile, setMoLocMobile] = useState(false);
  const [mayXemChiTietId, setMayXemChiTietId] = useState<string | null>(null);

  const { openSearch: moTimKiemHeader } = useMobileHeaderSearch({
    value: timKiem,
    placeholder: 'Tìm mã tài sản, tên tài sản, số sê-ri...',
    ariaLabel: 'Tìm kiếm tài sản',
    onValueChange: (nextVal) => {
      setTimKiem(nextVal);
      setTrang(1);
    },
    onClear: () => {
      setTimKiem('');
      setTrang(1);
    },
  });

  const khoaPhongQuery = useQuery<KhoaPhongNode[]>({
    queryKey: ['khoa-phong', 'list'],
    queryFn: () => goiApi<KhoaPhongNode[]>('/khoa-phong'),
    enabled: coQuyenXemKhoa,
  });

  const tuyChonKhoa = useMemo(() => {
    const danhSachKhoa = (khoaPhongQuery.data ?? [])
      .map((kp) => ({
        value: kp.id,
        label: boGhiChuNgoac(kp.tenKhoaPhong),
      }))
      .sort((a, b) => a.label.localeCompare(b.label, 'vi'));
    return [{ value: '', label: 'Tất cả', triggerLabel: 'Khoa phòng' }, ...danhSachKhoa];
  }, [khoaPhongQuery.data]);

  const prefetchMayTinh = useCallback(
    (id: string) => {
      void queryClient.prefetchQuery({
        queryKey: ['may-tinh', 'detail', id],
        queryFn: () => goiApi<MayTinhChiTiet>(`/may-tinh/${id}`, { boQuaHopThoai403: true }),
        staleTime: 30_000,
      });
      router.prefetch(`/may-tinh/${id}`);
    },
    [queryClient, router],
  );

  const xuLyMoChiTietMay = useCallback(
    (e: MouseEvent, id: string) => {
      if (typeof window !== 'undefined' && window.innerWidth < 1024) return;
      if (!bangTruotPhai) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      e.preventDefault();
      setMayXemChiTietId(id);
    },
    [bangTruotPhai],
  );

  const params = new URLSearchParams({
    trang: String(trang),
    kichThuocTrang: String(kichThuocTrang),
  });
  if (timKiem.trim()) params.set('timKiem', timKiem.trim());
  if (khoaPhongId) params.set('khoaPhongId', khoaPhongId);
  if (trangThai) params.set('trangThai', trangThai);

  const dangLoc = Boolean(khoaPhongId || trangThai);
  const soBoLocMobile = [coQuyenXemKhoa ? khoaPhongId : '', trangThai].filter(Boolean).length;
  const datLaiChiBoLoc = () => {
    setKhoaPhongId('');
    setTrangThai('');
    setTrang(1);
  };
  const chipBoLoc: TableFilterChip[] = [];
  if (coQuyenXemKhoa && khoaPhongId) {
    const tenKhoa = tuyChonKhoa.find((o) => o.value === khoaPhongId)?.label ?? khoaPhongId;
    chipBoLoc.push({
      id: 'khoa-phong',
      nhan: 'Khoa phòng',
      giaTri: tenKhoa,
      mobileOnly: true,
      onRemove: () => {
        setKhoaPhongId('');
        setTrang(1);
      },
    });
  }
  if (trangThai) {
    const tenTrangThai =
      TUY_CHON_LOC_TRANG_THAI_TAI_SAN.find((o) => o.value === trangThai)?.label ?? trangThai;
    chipBoLoc.push({
      id: 'trang-thai',
      nhan: 'Trạng thái',
      giaTri: tenTrangThai,
      mobileOnly: true,
      onRemove: () => {
        setTrangThai('');
        setTrang(1);
      },
    });
  }

  const query = useQuery<PaginatedResponse<TaiSanRow>>({
    queryKey: ['tai-san', 'list', params.toString()],
    queryFn: () => goiApi<PaginatedResponse<TaiSanRow>>(`/tai-san?${params}`),
    placeholderData: keepPreviousData,
  });

  const danhSach = query.data?.danhSach ?? EMPTY_TAI_SAN;
  const trangHienThiData = query.data?.trang ?? trang;
  const tongTrangHienTai = query.data?.tongTrang ?? 1;
  const sttBatDauTrang = (Math.max(1, trangHienThiData) - 1) * kichThuocTrang;

  const gridLayout = useNocoGridLayout({
    defaultPinning: {
      left: [NOCO_INDEX_COLUMN_ID, 'maTaiSan'],
      right: ['thaoTac'],
    },
  });

  const columns = useMemo<ColumnDef<TaiSanRow>[]>(
    () => [
      createNocoIndexColumn<TaiSanRow>({
        selectable: false,
        rowOffset: sttBatDauTrang,
        getRowLabel: (item) => `tài sản ${item.maTaiSan}`,
        canExpandRow: (item) => Boolean(item.mayTinh && coQuyen(MA_QUYEN.MAY_TINH_XEM)),
        onExpandRow: (item) => {
          if (item.mayTinh) setMayXemChiTietId(item.mayTinh.id);
        },
        expandTooltip: 'Xem hồ sơ máy tính',
      }),
      {
        accessorKey: 'maTaiSan',
        header: 'Mã tài sản',
        size: 156,
        minSize: 136,
        meta: {
          noWrapOnPrint: true,
          headerLabel: 'Mã tài sản',
        } satisfies NocoColumnMeta,
        cell: ({ row }) => (
          <span
            className="block w-full min-w-0 truncate font-mono text-[length:var(--text-caption)] font-medium text-[var(--text-primary)]"
            title={row.original.maTaiSan}
          >
            {row.original.maTaiSan}
          </span>
        ),
      },
      {
        accessorKey: 'tenTaiSan',
        header: 'Tên tài sản',
        size: 224,
        minSize: 150,
        meta: { headerLabel: 'Tên tài sản' } satisfies NocoColumnMeta,
        cell: ({ row }) => {
          const tenTaiSanHienThi = boGhiChuNgoac(row.original.tenTaiSan);
          return (
            <p
              className="w-full min-w-0 line-clamp-2 font-medium [overflow-wrap:anywhere]"
              title={tenTaiSanHienThi}
            >
              {tenTaiSanHienThi}
            </p>
          );
        },
      },
      {
        id: 'nhomTaiSan',
        header: 'Nhóm tài sản',
        size: 168,
        minSize: 148,
        meta: { headerLabel: 'Nhóm tài sản' } satisfies NocoColumnMeta,
        cell: ({ row }) => (
          <span
            className="block w-full min-w-0 truncate text-[length:var(--text-caption)] text-[var(--text-primary)]"
            title={row.original.nhomTaiSan.tenNhom}
          >
            {row.original.nhomTaiSan.tenNhom}
          </span>
        ),
      },
      {
        id: 'khoaPhong',
        header: 'Khoa phòng',
        size: 210,
        minSize: 140,
        meta: { headerLabel: 'Khoa phòng' } satisfies NocoColumnMeta,
        cell: ({ row }) => {
          const tenKhoaHienThi = boGhiChuNgoac(row.original.khoaPhong.tenKhoaPhong);
          return (
            <p
              className="w-full min-w-0 line-clamp-2 [overflow-wrap:anywhere]"
              title={tenKhoaHienThi}
            >
              {tenKhoaHienThi}
            </p>
          );
        },
      },
      {
        accessorKey: 'nguoiSuDung',
        header: 'Người sử dụng',
        size: 174,
        minSize: 120,
        meta: { headerLabel: 'Người sử dụng' } satisfies NocoColumnMeta,
        cell: ({ row }) => {
          const nguoiSuDungHienThi = row.original.nguoiSuDung
            ? boGhiChuNgoac(row.original.nguoiSuDung)
            : '—';
          return (
            <span
              className="block w-full min-w-0 truncate text-[length:var(--text-caption)] text-[var(--text-primary)]"
              title={nguoiSuDungHienThi}
            >
              {nguoiSuDungHienThi}
            </span>
          );
        },
      },
      {
        accessorKey: 'hanBaoHanh',
        header: 'Hạn bảo hành',
        size: 164,
        minSize: 148,
        meta: { headerLabel: 'Hạn bảo hành' } satisfies NocoColumnMeta,
        cell: ({ row }) => {
          const bh = tinhTrangThaiBaoHanh(row.original.hanBaoHanh);
          if (!bh) return <span className="font-mono text-[length:var(--text-caption)]">—</span>;
          return (
            <div className="min-w-0 space-y-0.5 text-[length:var(--text-caption)] tabular-nums whitespace-nowrap">
              <span className="block font-mono">{bh.ngayText}</span>
              {bh.tone === 'danger' ? (
                <span className="block font-medium text-[var(--error)]">{bh.nhan}</span>
              ) : bh.tone === 'warning' ? (
                <span className="block font-medium text-[var(--warning)]">{bh.nhan}</span>
              ) : null}
            </div>
          );
        },
      },
      {
        accessorKey: 'trangThai',
        header: 'Trạng thái',
        size: 154,
        minSize: 136,
        meta: { headerLabel: 'Trạng thái' } satisfies NocoColumnMeta,
        cell: ({ row }) => <StatusBadge trangThai={row.original.trangThai} />,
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
          const ts = row.original;
          const tenTaiSanHienThi = boGhiChuNgoac(ts.tenTaiSan);
          return ts.mayTinh ? (
            <ChucNangTheoQuyen
              quyen={MA_QUYEN.MAY_TINH_XEM}
              tenChucNang={`Xem hồ sơ máy tính ${ts.maTaiSan}`}
              renderKhiKhoa={(mo) => (
                <TableActionIconButton
                  onClick={mo}
                  nhan={`Xem hồ sơ ${tenTaiSanHienThi} (Chưa được cấp quyền)`}
                  tooltip="Chưa được cấp quyền xem hồ sơ"
                  tone="muted"
                  icon={<Lock className="h-3.5 w-3.5" aria-hidden="true" />}
                />
              )}
            >
              <TableActionIconButton
                href={`/may-tinh/${ts.mayTinh.id}`}
                onClick={(e) => {
                  if (ts.mayTinh) xuLyMoChiTietMay(e, ts.mayTinh.id);
                }}
                onMouseEnter={() => {
                  if (ts.mayTinh) prefetchMayTinh(ts.mayTinh.id);
                }}
                onPointerDown={() => {
                  if (ts.mayTinh) prefetchMayTinh(ts.mayTinh.id);
                }}
                nhan={`Xem hồ sơ ${tenTaiSanHienThi}`}
                tooltip="Xem hồ sơ"
                tone="primary"
                icon={<Eye className="h-4 w-4" aria-hidden="true" />}
              />
            </ChucNangTheoQuyen>
          ) : (
            <span
              title="Chưa hỗ trợ xem hồ sơ chi tiết cho nhóm tài sản này"
              className="text-[var(--text-primary)] opacity-65"
            >
              —
            </span>
          );
        },
      },
    ],
    [coQuyen, prefetchMayTinh, sttBatDauTrang, xuLyMoChiTietMay],
  );

  const table = useReactTable({
    data: danhSach,
    columns,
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
    manualFiltering: true,
  });

  const canRevealSauTaiLanh = useHienSauTaiLanh(query.isLoading);

  return (
    <div className="flex flex-col gap-3 sm:gap-4 lg:h-[calc(100dvh-84px)] lg:min-h-[480px]">
      {/* Mobile (< 1024px): Gom Tìm kiếm + Bộ lọc lên 1 viên thuốc đỉnh phải chuẩn Telegram 2026 */}
      <MobileTopPillActions>
        <MobileTopPillButton
          ariaLabel="Tìm kiếm tài sản"
          onClick={moTimKiemHeader}
        >
          <Search className="h-[19px] w-[19px]" aria-hidden="true" />
        </MobileTopPillButton>
        <MobileTopPillButton
          ariaLabel="Bộ lọc tài sản"
          active={moLocMobile || soBoLocMobile > 0}
          badgeCount={soBoLocMobile}
          onClick={() => setMoLocMobile(true)}
        >
          <Filter filled={soBoLocMobile > 0} className="h-[19px] w-[19px]" aria-hidden="true" />
        </MobileTopPillButton>
      </MobileTopPillActions>

      <div className="flex items-center justify-between gap-2 px-1 text-[length:var(--text-caption)] tabular-nums text-[var(--text-primary)] md:hidden">
        <span className="font-medium opacity-75">
          {query.data ? `${dinhDangSo(query.data.tongSo)} tài sản` : 'Danh sách tài sản'}
        </span>
        {dangLoc ? (
          <button
            type="button"
            onClick={datLaiChiBoLoc}
            className="cursor-pointer font-medium text-[var(--primary)]"
          >
            Xóa lọc ({soBoLocMobile})
          </button>
        ) : null}
      </div>

      <PageHeader title={TEN_TRANG.TAI_SAN} />

      <TableToolbar
        className="hidden md:block"
        search={
          <MacSearchInput
            value={timKiem}
            onValueChange={(nextVal) => {
              setTimKiem(nextVal);
              setTrang(1);
            }}
            onClear={() => {
              setTimKiem('');
              setTrang(1);
            }}
            className="min-w-0 flex-1 sm:flex-none"
            placeholder="Tìm mã tài sản, tên tài sản, số sê-ri..."
            aria-label="Tìm kiếm tài sản"
          />
        }
        filter={
          <>
            {dangLoc ? <TableClearFilterButton onClick={datLaiChiBoLoc} /> : null}
            <TableFilterButton
              title="Bộ lọc tài sản"
              mobileTitle="Bộ lọc"
              open={moLocMobile}
              onOpenChange={setMoLocMobile}
              activeCount={soBoLocMobile}
              onReset={datLaiChiBoLoc}
            >
              <div className="space-y-3">
                {coQuyenXemKhoa ? (
                  <TableFilterField label="Khoa phòng">
                    <MacSelect
                      size="md"
                      disabled={khoaPhongQuery.isLoading && tuyChonKhoa.length <= 1}
                      ariaLabel="Lọc theo khoa phòng"
                      searchPlaceholder="Tìm khoa phòng..."
                      value={khoaPhongId}
                      onChange={(val) => {
                        setKhoaPhongId(val);
                        setTrang(1);
                      }}
                      className="w-full"
                      options={tuyChonKhoa}
                    />
                  </TableFilterField>
                ) : null}
                <TableFilterField label="Trạng thái">
                  <MacSelect
                    size="md"
                    ariaLabel="Lọc trạng thái tài sản"
                    value={trangThai}
                    onChange={(val) => {
                      setTrangThai(val);
                      setTrang(1);
                    }}
                    searchable={false}
                    className="w-full"
                    options={TUY_CHON_LOC_TRANG_THAI_TAI_SAN}
                  />
                </TableFilterField>
              </div>
            </TableFilterButton>
          </>
        }
        chips={chipBoLoc}
        onResetFilters={datLaiChiBoLoc}
      />

      {query.isLoading ? (
        <>
          <DataTableSkeleton
            columns={
              [
                { width: '13%', variant: 'code' },
                { width: '25%', variant: 'primary-sub' },
                { width: '14%', variant: 'badge' },
                { width: '20%', variant: 'text' },
                { width: '13%', variant: 'text' },
                { width: '10%', variant: 'badge' },
                { width: '5%', variant: 'actions', align: 'right', actionCount: 1 },
              ] satisfies DataTableSkeletonColumn[]
            }
            rows={12}
            ariaLabel="Đang tải danh sách tài sản"
            className="hidden md:flex"
          />
          <MobileListSkeleton rows={6} leading="square" trailing="chevron" className="md:hidden" />
        </>
      ) : query.isError ? (
        <ErrorState
          tieuDe="Chưa tải được danh sách tài sản"
          thongDiep={
            query.error instanceof ApiClientError
              ? query.error.message
              : 'Hệ thống tạm thời chưa phản hồi.\nNhấn "Thử lại" để tải lại danh sách.'
          }
          onThuLai={() => void query.refetch()}
        />
      ) : (query.data?.danhSach.length ?? 0) === 0 ? (
        <EmptyState
          minhHoa={timKiem.trim() || dangLoc ? 'bo-loc/tai-san' : 'trang-thai/thiet-bi'}
          tieuDe={
            timKiem.trim() || dangLoc
              ? 'Không tìm thấy tài sản phù hợp'
              : 'Chưa có tài sản'
          }
          moTa={
            timKiem.trim() || dangLoc
              ? 'Thử đổi từ khóa hoặc nhấn "Đặt lại" để xem toàn bộ danh sách.'
              : 'Hệ thống chưa ghi nhận tài sản nào.\nThêm tại mục Máy tính hoặc Thiết bị CNTT để bắt đầu.'
          }
          hanhDong={
            timKiem.trim() || dangLoc ? (
              <TableClearFilterButton
                variant="control"
                onClick={() => {
                  setTimKiem('');
                  setKhoaPhongId('');
                  setTrangThai('');
                  setTrang(1);
                }}
              />
            ) : undefined
          }
        />
      ) : !isMobile ? (
        <NocoDataGrid
          key="tai-san-ready"
          table={table}
          rowHeight={gridLayout.rowHeight}
          onRowHeightChange={gridLayout.onRowHeightChange}
          hasLayoutChanges={gridLayout.hasLayoutChanges}
          onResetLayout={gridLayout.resetLayout}
          isPlaceholderData={query.isPlaceholderData}
          reveal={canRevealSauTaiLanh}
          ariaLabel="Danh sách tài sản"
          className="hidden min-h-0 md:flex md:flex-1 md:flex-col"
          scrollClassName="max-h-[calc(100dvh-235px)] lg:max-h-none"
          footer={
            <DataTablePagination
              trang={trangHienThiData}
              tongTrang={tongTrangHienTai}
              onChuyenTrang={setTrang}
              kichThuocTrang={kichThuocTrang}
              onDoiKichThuocTrang={(size) => {
                setKichThuocTrang(size);
                setTrang(1);
              }}
            />
          }
        />
      ) : (
        /* Danh sách gọn đúng 2 dòng cốt lõi chuẩn Telegram (< 768px) */
        <div
          className={cn(
            'space-y-3 md:hidden transition-opacity duration-[var(--duration-fast)] ease-[var(--ease-out)]',
            canRevealSauTaiLanh && 'mac-content-reveal',
            query.isPlaceholderData && 'opacity-75',
          )}
        >
            <div className="tg-list-card">
              {query.data?.danhSach.map((ts) => {
                const tenTaiSanHienThi = boGhiChuNgoac(ts.tenTaiSan);
                const tenKhoaHienThi = boGhiChuNgoac(ts.khoaPhong.tenKhoaPhong);
                const coQuyenXemMay = coQuyen(MA_QUYEN.MAY_TINH_XEM);
                const laMayTinh = Boolean(ts.mayTinh || ts.nhomTaiSan.laMayTinh);

                const iconTrai = laMayTinh ? (
                  <ComputerStatusIcon trangThai={ts.trangThai} className="h-9 w-9" />
                ) : (
                  <ThietBiCnttRowIcon tenThietBi={tenTaiSanHienThi} className="h-9 w-9" />
                );

                const noiDungRow = (
                  <div className="min-w-0 flex-1 space-y-1">
                    <p
                      title={tenTaiSanHienThi}
                      className="truncate text-[length:var(--text-body)] font-semibold leading-snug text-[var(--text-primary)]"
                    >
                      {tenTaiSanHienThi}
                    </p>

                    <p
                      title={`${ts.maTaiSan} | ${tenKhoaHienThi}`}
                      className="truncate text-[length:var(--text-label)] leading-snug text-[var(--text-primary)]"
                    >
                      <span className="font-mono font-semibold text-[var(--primary)] tabular-nums">
                        {ts.maTaiSan}
                      </span>
                      <span aria-hidden="true" className="mx-1.5 opacity-35">
                        |
                      </span>
                      <span className="opacity-75">{tenKhoaHienThi}</span>
                    </p>
                  </div>
                );

                if (ts.mayTinh && coQuyenXemMay) {
                  return (
                    <Link
                      key={ts.id}
                      href={`/may-tinh/${ts.mayTinh.id}`}
                      onClick={(e) => {
                        if (ts.mayTinh) xuLyMoChiTietMay(e, ts.mayTinh.id);
                      }}
                      onPointerDown={() => {
                        if (ts.mayTinh) prefetchMayTinh(ts.mayTinh.id);
                      }}
                      className="tg-list-row flex items-center gap-3.5 px-[var(--tg-row-px)] py-[var(--tg-row-py)] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)]"
                    >
                      {iconTrai}
                      {noiDungRow}
                      <MobileRowChevronSvg />
                    </Link>
                  );
                }

                return (
                  <article
                    key={ts.id}
                    className="tg-list-row flex items-center gap-3.5 px-[var(--tg-row-px)] py-[var(--tg-row-py)]"
                  >
                    {iconTrai}
                    {noiDungRow}
                    {ts.mayTinh ? (
                      <div className="flex shrink-0 items-center">
                        <ChucNangTheoQuyen
                          quyen={MA_QUYEN.MAY_TINH_XEM}
                          tenChucNang={`Xem hồ sơ máy tính ${ts.maTaiSan}`}
                          renderKhiKhoa={(mo) => (
                            <TableActionIconButton
                              onClick={mo}
                              nhan={`Xem hồ sơ ${tenTaiSanHienThi} (Chưa được cấp quyền)`}
                              tooltip="Chưa được cấp quyền xem hồ sơ"
                              tone="muted"
                              icon={<Lock className="h-3.5 w-3.5" aria-hidden="true" />}
                            />
                          )}
                        >
                          <TableActionIconButton
                            href={`/may-tinh/${ts.mayTinh.id}`}
                            onClick={(e) => {
                              if (ts.mayTinh) xuLyMoChiTietMay(e, ts.mayTinh.id);
                            }}
                            onMouseEnter={() => {
                              if (ts.mayTinh) prefetchMayTinh(ts.mayTinh.id);
                            }}
                            onPointerDown={() => {
                              if (ts.mayTinh) prefetchMayTinh(ts.mayTinh.id);
                            }}
                            nhan={`Xem hồ sơ ${tenTaiSanHienThi}`}
                            tooltip="Xem hồ sơ"
                            tone="primary"
                            icon={<Eye className="h-4 w-4" aria-hidden="true" />}
                          />
                        </ChucNangTheoQuyen>
                      </div>
                    ) : null}
                  </article>
                );
              })}
            </div>
            <DataTablePagination
              trang={query.data?.trang ?? trang}
              tongTrang={query.data?.tongTrang ?? 1}
              onChuyenTrang={setTrang}
              kichThuocTrang={kichThuocTrang}
              onDoiKichThuocTrang={(size) => {
                setKichThuocTrang(size);
                setTrang(1);
              }}
              flush
            />
          </div>
      )}

      <MayTinhChiTietDialog
        mayTinhId={mayXemChiTietId}
        open={Boolean(mayXemChiTietId)}
        onOpenChange={(open) => {
          if (!open) setMayXemChiTietId(null);
        }}
      />
    </div>
  );
}

export default function TatCaTaiSanPage() {
  return (
    <BaoVeTrang quyenYeuCau={MA_QUYEN.TAI_SAN_XEM} tenChucNang="Xem danh sách tài sản">
      <TatCaTaiSanNoiDung />
    </BaoVeTrang>
  );
}

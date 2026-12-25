'use client';

import { MA_QUYEN, type NhatKyHoatDongItem, type PaginatedResponse } from '@qltsbv/types';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import {
  getCoreRowModel,
  useReactTable,
  type ColumnDef,
} from '@tanstack/react-table';
import { ArrowLeftRight, ChevronRight, Search } from '@/components/icons/qltsbv-icons';
import { useMemo, useState, type ReactNode } from 'react';
import {
  MobileTopPillActions,
  MobileTopPillButton,
  useMobileHeaderSearch,
} from '@/components/layout/mobile-header-slot';
import { BaoVeTrang } from '@/components/phan-quyen/bao-ve-quyen';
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
  useDialogValue,
} from '@/components/ui/dialog';
import { EmptyState, ErrorState } from '@/components/ui/empty-error-state';
import {
  DataTableSkeleton,
  MobileListSkeleton,
  type DataTableSkeletonColumn,
} from '@/components/ui/skeleton-patterns';
import { FormActions } from '@/components/ui/form-section';
import { MacSearchInput } from '@/components/ui/mac-search-input';
import { PageHeader } from '@/components/ui/page-header';
import { TableActionIconButton } from '@/components/ui/table-action-button';
import { TableClearFilterButton, TableToolbar } from '@/components/ui/table-toolbar';
import { useHienSauTaiLanh } from '@/hooks/use-hien-sau-tai-lanh';
import { useIsMobile } from '@/hooks/use-mobile-viewport';
import { goiApi } from '@/lib/api-client';
import { dinhDangNgayGio, dinhDangSo } from '@/lib/format';
import {
  TEN_TRANG,
  chuanHoaTenNguoiDung,
  layNhanDoiTuongNhatKy,
  layNhanHanhDongNhatKy,
  phanTichDuLieuNhatKy,
  type DongChiTietNhatKy,
} from '@/lib/thuat-ngu';
import { cn } from '@/lib/utils';

const NHAN_KET_QUA_NHAT_KY: Record<string, string> = {
  THANH_CONG: 'Thành công',
  TU_CHOI: 'Từ chối',
  THAT_BAI: 'Thất bại',
};

function dinhDangIpNhatKy(ip?: string | null, kemGiaiThich = false): string {
  const clean = ip?.trim();
  if (!clean) return '—';
  const boTienTo = clean.replace(/^::ffff:/i, '');
  if (boTienTo === '::1' || boTienTo === '127.0.0.1') {
    return kemGiaiThich ? `${boTienTo} (Máy chủ nội bộ)` : boTienTo;
  }
  return boTienTo;
}

function dinhDangNguoiThucHienNhatKy(ten?: string | null): string {
  const chuan = chuanHoaTenNguoiDung(ten);
  if (!chuan) return 'Hệ thống';
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(chuan)) {
    return 'Hệ thống (tự động)';
  }
  return chuan;
}

const LOP_THE_PHAN_DOAN =
  'bg-[var(--bg-subtle)] px-4 py-3 in-data-[ui-panel-mode=right]:bg-[var(--right-sheet-card-bg)] in-data-[ui-panel-mode=right]:shadow-[var(--right-sheet-card-shadow)]';

/**
 * Tách phần ghi chú trong ngoặc cuối chuỗi (ví dụ "Không (chỉ trong phiên hiện tại)", "::1 (Máy chủ nội bộ)")
 * để giá trị chính nổi bật rõ ràng còn phần giải thích dịu nhẹ dễ quét.
 */
function GiaTriNhatKy({
  giaTri,
  daThayDoi = false,
}: {
  giaTri: string;
  daThayDoi?: boolean;
}) {
  const match = giaTri.match(/^(.+?)\s+(\([^()]+\))$/);
  if (!match) {
    return (
      <span className={daThayDoi ? 'font-semibold text-[var(--primary)]' : 'font-semibold text-[var(--text-primary)]'}>
        {giaTri}
      </span>
    );
  }
  const [, giaTriChinh, ghiChu] = match;
  return (
    <>
      <span className={daThayDoi ? 'font-semibold text-[var(--primary)]' : 'font-semibold text-[var(--text-primary)]'}>
        {giaTriChinh}
      </span>{' '}
      <span className="font-normal text-[var(--text-primary)] opacity-75">{ghiChu}</span>
    </>
  );
}

/**
 * Nhóm thẻ phân đoạn xếp tầng đồng bộ với Ngăn Cài đặt tài khoản & Hồ sơ máy tính:
 * - Tiêu đề nhóm màu thương hiệu ở ngoài;
 * - Từng dòng là 1 thẻ nổi tách nhau 2px, bo lớn 16px ở 2 đầu và bo nhẹ 4px ở cạnh tiếp giáp, không lồng hộp xám phụ.
 */
function NhomTheNhatKy({
  tieuDe,
  laDanhSach = true,
  children,
}: {
  tieuDe: string;
  laDanhSach?: boolean;
  children: ReactNode;
}) {
  const lopKhung =
    'flex flex-col gap-[2px] [&>*]:rounded-[var(--radius-seg-inner)] [&>*:first-child]:rounded-t-[var(--radius-8)] [&>*:last-child]:rounded-b-[var(--radius-8)]';
  return (
    <section className="space-y-1.5">
      <h3 className="px-3 text-[length:var(--text-label)] font-semibold leading-snug text-[var(--primary)]">
        {tieuDe}
      </h3>
      {laDanhSach ? (
        <dl className={lopKhung}>{children}</dl>
      ) : (
        <div className={lopKhung}>{children}</div>
      )}
    </section>
  );
}

function DongTheNhatKy({
  nhan,
  giaTri,
  mono = false,
  selectAll = false,
  daThayDoi = false,
}: {
  nhan: string;
  giaTri: ReactNode;
  mono?: boolean;
  selectAll?: boolean;
  daThayDoi?: boolean;
}) {
  return (
    <div
      className={cn(
        LOP_THE_PHAN_DOAN,
        'flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4',
      )}
    >
      <dt className="shrink-0 text-[length:var(--text-label)] font-normal leading-snug text-[var(--text-primary)] opacity-75">
        {nhan}
      </dt>
      <dd
        className={cn(
          'min-w-0 text-[length:var(--text-label)] leading-snug tabular-nums [overflow-wrap:anywhere] sm:text-right',
          mono && 'font-mono text-[length:var(--text-caption)] sm:text-[length:var(--text-label)]',
          selectAll && 'select-all',
        )}
      >
        {typeof giaTri === 'string' ? (
          <GiaTriNhatKy giaTri={giaTri} daThayDoi={daThayDoi} />
        ) : (
          giaTri
        )}
      </dd>
    </div>
  );
}

function BangDongChiTietNhatKy({
  tieuDe,
  danhSach,
  banDoDoiChieu,
}: {
  tieuDe: string;
  danhSach: DongChiTietNhatKy[];
  banDoDoiChieu?: Map<string, string>;
}) {
  return (
    <NhomTheNhatKy tieuDe={tieuDe}>
      {danhSach.map((dong) => {
        const giaTriDoiChieu = banDoDoiChieu?.get(dong.khoa);
        const daThayDoi =
          giaTriDoiChieu !== undefined && giaTriDoiChieu !== dong.giaTri;
        return (
          <DongTheNhatKy
            key={dong.khoa}
            nhan={dong.nhan}
            giaTri={dong.giaTri}
            mono={dong.laMa}
            daThayDoi={daThayDoi}
          />
        );
      })}
    </NhomTheNhatKy>
  );
}

const EMPTY_NHAT_KY: NhatKyHoatDongItem[] = [];

function NhatKyHoatDongNoiDung() {
  const isMobile = useIsMobile();
  const [trang, setTrang] = useState(1);
  const [kichThuocTrang, setKichThuocTrang] = useState(25);
  const [timKiem, setTimKiem] = useState('');
  const [chiTiet, setChiTiet] = useState<NhatKyHoatDongItem | null>(null);
  const chiTietHienThi = useDialogValue(chiTiet, Boolean(chiTiet));

  const params = new URLSearchParams({
    trang: String(trang),
    kichThuocTrang: String(kichThuocTrang),
  });
  if (timKiem.trim()) params.set('timKiem', timKiem.trim());

  const query = useQuery<PaginatedResponse<NhatKyHoatDongItem>>({
    queryKey: ['nhat-ky', 'list', params.toString()],
    queryFn: () => goiApi<PaginatedResponse<NhatKyHoatDongItem>>(`/nhat-ky?${params}`),
    placeholderData: keepPreviousData,
  });

  const canRevealSauTaiLanh = useHienSauTaiLanh(query.isLoading);

  const danhSachNhatKy = query.data?.danhSach ?? EMPTY_NHAT_KY;
  const trangHienThiNhatKy = query.data?.trang ?? trang;
  const tongTrangNhatKy = query.data?.tongTrang ?? 1;
  const sttBatDauNhatKy = (Math.max(1, trangHienThiNhatKy) - 1) * kichThuocTrang;

  const gridLayout = useNocoGridLayout({
    defaultPinning: {
      left: [NOCO_INDEX_COLUMN_ID, 'ngayTao'],
      right: ['chiTiet'],
    },
  });

  const columnsNhatKy = useMemo<ColumnDef<NhatKyHoatDongItem>[]>(
    () => [
      createNocoIndexColumn<NhatKyHoatDongItem>({
        selectable: false,
        rowOffset: sttBatDauNhatKy,
        getRowLabel: (nk) => `nhật ký ${layNhanHanhDongNhatKy(nk.hanhDong)}`,
        onExpandRow: (nk) => setChiTiet(nk),
        expandTooltip: 'Xem chi tiết nhật ký',
      }),
      {
        accessorKey: 'ngayTao',
        header: 'Thời gian',
        size: 164,
        minSize: 136,
        meta: { noWrapOnPrint: true, headerLabel: 'Thời gian' } satisfies NocoColumnMeta,
        cell: ({ row }) => (
          <span className="block w-full min-w-0 truncate font-mono text-[length:var(--text-caption)] tabular-nums text-[var(--text-primary)]">
            {dinhDangNgayGio(row.original.ngayTao)}
          </span>
        ),
      },
      {
        accessorKey: 'tenNguoiThucHien',
        header: 'Người thực hiện',
        size: 172,
        minSize: 124,
        meta: { headerLabel: 'Người thực hiện' } satisfies NocoColumnMeta,
        cell: ({ row }) => {
          const ten = dinhDangNguoiThucHienNhatKy(row.original.tenNguoiThucHien);
          return (
            <p className="w-full min-w-0 line-clamp-2 font-medium [overflow-wrap:anywhere]" title={ten}>
              {ten}
            </p>
          );
        },
      },
      {
        accessorKey: 'hanhDong',
        header: 'Hành động',
        size: 224,
        minSize: 160,
        meta: { headerLabel: 'Hành động' } satisfies NocoColumnMeta,
        cell: ({ row }) => {
          const nhanHanhDong = layNhanHanhDongNhatKy(row.original.hanhDong);
          return (
            <span
              className="block w-full min-w-0 truncate text-[length:var(--text-caption)] font-medium text-[var(--text-primary)]"
              title={nhanHanhDong}
            >
              {nhanHanhDong}
            </span>
          );
        },
      },
      {
        accessorKey: 'doiTuong',
        header: 'Đối tượng',
        size: 204,
        minSize: 140,
        meta: { headerLabel: 'Đối tượng' } satisfies NocoColumnMeta,
        cell: ({ row }) => {
          const nhanDoiTuong = layNhanDoiTuongNhatKy(row.original.doiTuong);
          return (
            <p
              className="w-full min-w-0 line-clamp-2 text-[length:var(--text-caption)] text-[var(--text-primary)] [overflow-wrap:anywhere]"
              title={nhanDoiTuong}
            >
              {nhanDoiTuong}
            </p>
          );
        },
      },
      {
        accessorKey: 'ketQua',
        header: 'Kết quả',
        size: 136,
        minSize: 120,
        meta: { headerLabel: 'Kết quả' } satisfies NocoColumnMeta,
        cell: ({ row }) => {
          const nk = row.original;
          return (
            <span
              className={
                nk.ketQua === 'THANH_CONG'
                  ? 'inline-flex shrink-0 whitespace-nowrap items-center rounded-full bg-[var(--success-soft)] px-2.5 py-0.5 text-[length:var(--text-caption)] font-normal text-[var(--success)]'
                  : 'inline-flex shrink-0 whitespace-nowrap items-center rounded-full bg-[var(--error-soft)] px-2.5 py-0.5 text-[length:var(--text-caption)] font-normal text-[var(--error)]'
              }
            >
              {NHAN_KET_QUA_NHAT_KY[nk.ketQua] ?? nk.ketQua}
            </span>
          );
        },
      },
      {
        id: 'diaChiIp',
        header: 'Địa chỉ IP / Mã tra cứu',
        size: 224,
        minSize: 184,
        meta: { headerLabel: 'Địa chỉ IP / Mã tra cứu' } satisfies NocoColumnMeta,
        cell: ({ row }) => {
          const nk = row.original;
          const ipGon = dinhDangIpNhatKy(nk.diaChiIp);
          const ipReqText = `${ipGon} · ${nk.requestId?.slice(0, 8) ?? '—'}`;
          const ipReqTitle = `IP: ${dinhDangIpNhatKy(nk.diaChiIp, true)} · Mã tra cứu: ${nk.requestId ?? '—'}`;
          return (
            <span
              className="block w-full min-w-0 truncate font-mono text-[length:var(--text-caption)] text-[var(--text-primary)]"
              title={ipReqTitle}
            >
              {ipReqText}
            </span>
          );
        },
      },
      {
        id: 'chiTiet',
        header: 'Chi tiết',
        size: 108,
        minSize: 100,
        enableResizing: false,
        enableHiding: false,
        meta: {
          align: 'right',
          pinLocked: true,
          hideOnPrint: true,
          hideable: false,
          headerLabel: 'Chi tiết',
        } satisfies NocoColumnMeta,
        cell: ({ row }) => {
          const nk = row.original;
          const nhanHanhDong = layNhanHanhDongNhatKy(nk.hanhDong);
          return (
            <TableActionIconButton
              onClick={() => setChiTiet(nk)}
              nhan={`Xem chi tiết nhật ký: ${nhanHanhDong}`}
              tooltip="Xem chi tiết"
              tone="primary"
              icon={<ArrowLeftRight className="h-4 w-4" aria-hidden="true" />}
            />
          );
        },
      },
    ],
    [sttBatDauNhatKy],
  );

  const tableNhatKy = useReactTable({
    data: danhSachNhatKy,
    columns: columnsNhatKy,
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

  const { openSearch: moTimKiemHeader } = useMobileHeaderSearch({
    value: timKiem,
    placeholder: 'Tìm người thực hiện, hành động, mã tra cứu...',
    ariaLabel: 'Tìm kiếm nhật ký hoạt động',
    onValueChange: (nextVal) => {
      setTimKiem(nextVal);
      setTrang(1);
    },
    onClear: () => {
      setTimKiem('');
      setTrang(1);
    },
  });

  return (
    <div className="flex flex-col gap-3 md:gap-4 lg:h-[calc(100dvh-84px)] lg:min-h-[480px]">
      <MobileTopPillActions>
        <MobileTopPillButton ariaLabel="Tìm kiếm nhật ký" onClick={moTimKiemHeader}>
          <Search className="h-[19px] w-[19px]" aria-hidden="true" />
        </MobileTopPillButton>
      </MobileTopPillActions>

      <div className="flex items-center justify-between gap-2 px-1 text-[length:var(--text-caption)] tabular-nums text-[var(--text-primary)] md:hidden">
        <span className="font-medium opacity-70">
          {query.data
            ? `${dinhDangSo(query.data.tongSo)} bản ghi`
            : 'Nhật ký hoạt động'}
        </span>
        {timKiem.trim() ? (
          <button
            type="button"
            onClick={() => {
              setTimKiem('');
              setTrang(1);
            }}
            className="cursor-pointer font-medium text-[var(--primary)]"
          >
            Xóa tìm kiếm
          </button>
        ) : null}
      </div>

      <PageHeader title={TEN_TRANG.NHAT_KY} />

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
            placeholder="Tìm người thực hiện, hành động, mã tra cứu..."
            aria-label="Tìm kiếm nhật ký hoạt động"
          />
        }
      />

      {query.isLoading ? (
        <>
          <DataTableSkeleton
            columns={
              [
                { width: '16%', variant: 'date' },
                { width: '20%', variant: 'primary-sub' },
                { width: '15%', variant: 'badge' },
                { width: '19%', variant: 'text' },
                { width: '23%', variant: 'text' },
                { width: '7%', variant: 'actions', align: 'right', actionCount: 1 },
              ] satisfies DataTableSkeletonColumn[]
            }
            rows={12}
            ariaLabel="Đang tải nhật ký hoạt động"
            className="hidden md:flex"
          />
          <MobileListSkeleton
            rows={5}
            leading="none"
            lines={3}
            trailing="chevron"
            className="md:hidden"
          />
        </>
      ) : query.isError ? (
        <ErrorState
          tieuDe="Chưa tải được nhật ký hoạt động"
          thongDiep={
            query.error instanceof Error
              ? query.error.message
              : 'Hệ thống tạm thời chưa phản hồi.\nNhấn "Thử lại" để tải lại dữ liệu.'
          }
          onThuLai={() => void query.refetch()}
        />
      ) : (query.data?.danhSach ?? []).length === 0 ? (
        <EmptyState
          minhHoa={timKiem.trim() ? 'bo-loc/nhat-ky' : 'trang-thai/nhat-ky'}
          tieuDe={
            timKiem.trim()
              ? 'Không tìm thấy bản ghi nhật ký phù hợp'
              : 'Chưa có nhật ký hoạt động'
          }
          moTa={
            timKiem.trim()
              ? 'Không có bản ghi khớp từ khóa.\nThử đổi từ khóa hoặc nhấn "Đặt lại".'
              : 'Mọi thao tác quản trị và thay đổi dữ liệu sẽ được ghi nhận tự động tại đây.'
          }
          hanhDong={
            timKiem.trim() ? (
              <TableClearFilterButton
                variant="control"
                onClick={() => {
                  setTimKiem('');
                  setTrang(1);
                }}
              />
            ) : undefined
          }
        />
      ) : !isMobile ? (
        <NocoDataGrid
          key="nhat-ky-ready"
          table={tableNhatKy}
          rowHeight={gridLayout.rowHeight}
          onRowHeightChange={gridLayout.onRowHeightChange}
          hasLayoutChanges={gridLayout.hasLayoutChanges}
          onResetLayout={gridLayout.resetLayout}
          isPlaceholderData={query.isPlaceholderData}
          reveal={canRevealSauTaiLanh}
          ariaLabel="Danh sách nhật ký hoạt động"
          className="hidden min-h-0 md:flex md:flex-1 md:flex-col"
          scrollClassName="max-h-[calc(100dvh-235px)] lg:max-h-none"
          footer={
            <DataTablePagination
              trang={trangHienThiNhatKy}
              tongTrang={tongTrangNhatKy}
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
        /* Danh sách nhật ký nguyên khối thẻ trắng bo 22px trên Mobile (< 768px) */
        <div
          className={cn(
            'space-y-3 md:hidden transition-opacity duration-[var(--duration-fast)] ease-[var(--ease-out)]',
            canRevealSauTaiLanh && 'mac-content-reveal',
            query.isPlaceholderData && 'opacity-75',
          )}
        >
          <div className="tg-list-card">
          {(query.data?.danhSach ?? []).map((nk) => {
            const nhanHanhDong = layNhanHanhDongNhatKy(nk.hanhDong);
            const nhanDoiTuong = layNhanDoiTuongNhatKy(nk.doiTuong);
            const thanhCong = nk.ketQua === 'THANH_CONG';
            return (
              <button
                key={nk.id}
                type="button"
                onClick={() => setChiTiet(nk)}
                className="tg-list-row flex w-full cursor-pointer items-center gap-3 px-[var(--tg-row-px)] py-3 text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)]"
              >
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span
                      aria-hidden="true"
                      className={cn(
                        'h-2 w-2 shrink-0 rounded-full',
                        thanhCong ? 'bg-[var(--status-dot-ok)]' : 'bg-[var(--status-dot-error)]',
                      )}
                    />
                    <p
                      title={nhanHanhDong}
                      className="min-w-0 flex-1 truncate text-[15px] font-semibold leading-snug text-[var(--text-primary)]"
                    >
                      {nhanHanhDong}
                    </p>
                    {!thanhCong ? (
                      <span className="shrink-0 whitespace-nowrap rounded-full bg-[var(--error-soft)] px-2 py-0.5 text-[12px] font-medium leading-none text-[var(--error)]">
                        {NHAN_KET_QUA_NHAT_KY[nk.ketQua] ?? nk.ketQua}
                      </span>
                    ) : null}
                  </div>
                  <p
                    title={nhanDoiTuong}
                    className="line-clamp-1 pl-4 text-[13px] leading-snug text-[var(--text-primary)] opacity-70 [overflow-wrap:anywhere]"
                  >
                    {nhanDoiTuong}
                  </p>
                  <p className="truncate pl-4 text-[12.5px] leading-snug tabular-nums text-[var(--text-primary)] opacity-65">
                    <span className="font-medium">{dinhDangNguoiThucHienNhatKy(nk.tenNguoiThucHien)}</span>
                    <span aria-hidden="true" className="mx-1.5 opacity-45">·</span>
                    <span>{dinhDangNgayGio(nk.ngayTao)}</span>
                  </p>
                </div>
                <ChevronRight
                  className="h-4 w-4 shrink-0 text-[var(--text-primary)] opacity-30"
                  aria-hidden="true"
                />
              </button>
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

      <Dialog open={Boolean(chiTiet)} onOpenChange={(o) => !o && setChiTiet(null)}>
        <DialogContent className="relative flex max-w-[600px] flex-col overflow-hidden p-0">
          <DialogScrollEdge viTri="top" />
          <DialogHeader className="pointer-events-none absolute inset-x-0 top-0 z-20 mb-0 px-4 pb-2 pt-3.5 pr-12 sm:px-4 sm:pt-3.5 sm:pr-12">
            <DialogTitle
              title={`Chi tiết nhật ký — ${chiTietHienThi ? layNhanHanhDongNhatKy(chiTietHienThi.hanhDong) : ''}`}
              className="truncate"
            >
              Chi tiết nhật ký —{' '}
              {chiTietHienThi ? layNhanHanhDongNhatKy(chiTietHienThi.hanhDong) : ''}
            </DialogTitle>
            <DialogDescription className="sr-only">
              Thông tin chi tiết và dữ liệu trước, sau khi thực hiện thao tác.
            </DialogDescription>
          </DialogHeader>
          <div className="mac-scroll-clean min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-3.5 pb-[72px] pt-[48px] [scroll-padding-bottom:80px] [scroll-padding-top:56px] sm:px-4">
            {chiTietHienThi ? (
              <NhomTheNhatKy tieuDe="Thông tin chung">
                <DongTheNhatKy
                  nhan="Người thực hiện"
                  giaTri={dinhDangNguoiThucHienNhatKy(chiTietHienThi.tenNguoiThucHien)}
                />
                <DongTheNhatKy
                  nhan="Thời gian"
                  giaTri={dinhDangNgayGio(chiTietHienThi.ngayTao)}
                  mono
                />
                <DongTheNhatKy
                  nhan="Đối tượng"
                  giaTri={layNhanDoiTuongNhatKy(chiTietHienThi.doiTuong)}
                />
                <DongTheNhatKy
                  nhan="Kết quả"
                  giaTri={
                    <span
                      className={
                        chiTietHienThi.ketQua === 'THANH_CONG'
                          ? 'inline-flex shrink-0 whitespace-nowrap items-center rounded-full bg-[var(--success-soft)] px-2.5 py-0.5 text-[length:var(--text-caption)] font-normal text-[var(--success)]'
                          : 'inline-flex shrink-0 whitespace-nowrap items-center rounded-full bg-[var(--error-soft)] px-2.5 py-0.5 text-[length:var(--text-caption)] font-normal text-[var(--error)]'
                      }
                    >
                      {NHAN_KET_QUA_NHAT_KY[chiTietHienThi.ketQua] ?? chiTietHienThi.ketQua}
                    </span>
                  }
                />
                <DongTheNhatKy
                  nhan="Địa chỉ IP"
                  giaTri={dinhDangIpNhatKy(chiTietHienThi.diaChiIp, true)}
                  mono
                />
                <DongTheNhatKy
                  nhan="Mã tra cứu"
                  giaTri={chiTietHienThi.requestId ?? '—'}
                  mono
                  selectAll
                />
              </NhomTheNhatKy>
            ) : null}
            {(() => {
              const mucTruoc = phanTichDuLieuNhatKy(chiTietHienThi?.duLieuTruoc);
              const mucSau = phanTichDuLieuNhatKy(chiTietHienThi?.duLieuSau);
              const coTruoc = mucTruoc.length > 0;
              const coSau = mucSau.length > 0;

              if (coTruoc && coSau) {
                const mapTruoc = new Map(mucTruoc.map((m) => [m.khoa, m.giaTri]));
                return (
                  <>
                    <BangDongChiTietNhatKy
                      tieuDe="Trước khi thay đổi"
                      danhSach={mucTruoc}
                    />
                    <BangDongChiTietNhatKy
                      tieuDe="Sau khi thay đổi"
                      danhSach={mucSau}
                      banDoDoiChieu={mapTruoc}
                    />
                  </>
                );
              }

              if (coSau) {
                return (
                  <BangDongChiTietNhatKy
                    tieuDe="Chi tiết ghi nhận"
                    danhSach={mucSau}
                  />
                );
              }

              if (coTruoc) {
                return (
                  <BangDongChiTietNhatKy
                    tieuDe="Thông tin trước khi xóa"
                    danhSach={mucTruoc}
                  />
                );
              }

              return (
                <NhomTheNhatKy tieuDe="Chi tiết ghi nhận" laDanhSach={false}>
                  <div className={cn(LOP_THE_PHAN_DOAN, 'py-3.5')}>
                    <p className="text-[length:var(--text-label)] leading-relaxed text-[var(--text-primary)] opacity-75 text-pretty">
                      Thao tác này không phát sinh dữ liệu thay đổi chi tiết kèm theo.
                    </p>
                  </div>
                </NhomTheNhatKy>
              );
            })()}
          </div>
          <DialogScrollEdge viTri="bottom" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 px-3.5 pb-3.5 pt-4 sm:px-4">
            <FormActions className="pointer-events-auto gap-2 pt-0">
              <Button
                type="button"
                variant="control"
                onClick={() => setChiTiet(null)}
                className="min-w-[80px] font-medium"
              >
                Đóng
              </Button>
            </FormActions>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default function NhatKyHoatDongPage() {
  return (
    <BaoVeTrang quyenYeuCau={MA_QUYEN.NHAT_KY_XEM} tenChucNang="Xem nhật ký hoạt động">
      <NhatKyHoatDongNoiDung />
    </BaoVeTrang>
  );
}

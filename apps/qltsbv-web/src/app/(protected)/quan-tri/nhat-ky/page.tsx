'use client';

import { MA_QUYEN, type NhatKyHoatDongItem, type PaginatedResponse } from '@qltsbv/types';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { ArrowLeftRight, History } from '@/components/icons/qltsbv-icons';
import { useState } from 'react';
import { BaoVeTrang } from '@/components/phan-quyen/bao-ve-quyen';
import { Button } from '@/components/ui/button';
import {
  DataTable,
  DataTableBody,
  DataTableCard,
  DataTableHead,
  DataTablePagination,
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
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/empty-error-state';
import { FormActions } from '@/components/ui/form-section';
import { MacSearchInput } from '@/components/ui/mac-search-input';
import { PageHeader } from '@/components/ui/page-header';
import { TableActionIconButton } from '@/components/ui/table-action-button';
import { goiApi } from '@/lib/api-client';
import { dinhDangNgayGio } from '@/lib/format';

function NhatKyHoatDongNoiDung() {
  const [trang, setTrang] = useState(1);
  const [timKiem, setTimKiem] = useState('');
  const [chiTiet, setChiTiet] = useState<NhatKyHoatDongItem | null>(null);
  const chiTietHienThi = useDialogValue(chiTiet, Boolean(chiTiet));

  const params = new URLSearchParams({ trang: String(trang), kichThuocTrang: '25' });
  if (timKiem.trim()) params.set('timKiem', timKiem.trim());

  const query = useQuery<PaginatedResponse<NhatKyHoatDongItem>>({
    queryKey: ['nhat-ky', 'list', params.toString()],
    queryFn: () => goiApi<PaginatedResponse<NhatKyHoatDongItem>>(`/nhat-ky?${params}`),
    placeholderData: keepPreviousData,
  });

  return (
    <div className="flex flex-col gap-3.5 lg:h-[calc(100dvh-84px)] lg:min-h-[480px]">
      <PageHeader
        title="Nhật ký"
        actions={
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
            placeholder="Tìm người thực hiện, hành động, mã..."
            aria-label="Tìm kiếm nhật ký hoạt động"
          />
        }
      />

      {query.isLoading ? (
        <Skeleton className="h-[520px] w-full rounded-[var(--radius-12)]" />
      ) : query.isError ? (
        <ErrorState thongDiep="Không thể tải nhật ký hoạt động." onThuLai={() => void query.refetch()} />
      ) : (query.data?.danhSach ?? []).length === 0 ? (
        <EmptyState
          bieuTuong={History}
          tieuDe="Chưa có nhật ký hoạt động"
          moTa={
            timKiem.trim()
              ? 'Không có bản ghi nhật ký nào khớp từ khóa tìm kiếm.'
              : 'Mọi thao tác quản trị và thay đổi dữ liệu sẽ được ghi nhận tự động tại đây.'
          }
        />
      ) : (
        <DataTableCard className="flex min-h-0 flex-1 flex-col">
          <DataTableScroll className="max-h-[calc(100dvh-195px)] min-h-0 flex-1 lg:max-h-none">
            <DataTable>
              <DataTableHead>
                <tr>
                  <DataTableTh>Thời gian</DataTableTh>
                  <DataTableTh>Người thực hiện</DataTableTh>
                  <DataTableTh>Hành động</DataTableTh>
                  <DataTableTh>Đối tượng</DataTableTh>
                  <DataTableTh>Kết quả</DataTableTh>
                  <DataTableTh>IP / Request ID</DataTableTh>
                  <DataTableTh className="w-[84px] text-right">Chi tiết</DataTableTh>
                </tr>
              </DataTableHead>
              <DataTableBody
                className={
                  query.isPlaceholderData ? 'opacity-65 transition-opacity duration-150' : undefined
                }
              >
                {(query.data?.danhSach ?? []).map((nk) => {
                  const ipReqText = `${nk.diaChiIp ?? '—'} | ${nk.requestId?.slice(0, 8) ?? '—'}`;
                  return (
                    <DataTableRow key={nk.id}>
                      <DataTableTd className="font-mono text-xs tabular-nums whitespace-nowrap text-[var(--text-primary)]">
                        {dinhDangNgayGio(nk.ngayTao)}
                      </DataTableTd>
                      <DataTableTd className="max-w-[200px] font-medium">
                        <p className="line-clamp-2 [overflow-wrap:anywhere]" title={nk.tenNguoiThucHien}>
                          {nk.tenNguoiThucHien}
                        </p>
                      </DataTableTd>
                      <DataTableTd className="max-w-[210px] font-mono text-xs font-medium text-[var(--text-primary)]">
                        <span className="block truncate" title={nk.hanhDong}>
                          {nk.hanhDong}
                        </span>
                      </DataTableTd>
                      <DataTableTd className="max-w-[220px] text-xs text-[var(--text-primary)]">
                        <p className="line-clamp-2 [overflow-wrap:anywhere]" title={nk.doiTuong}>
                          {nk.doiTuong}
                        </p>
                      </DataTableTd>
                      <DataTableTd className="whitespace-nowrap">
                        <span
                          className={
                            nk.ketQua === 'THANH_CONG'
                              ? 'inline-flex items-center rounded-full bg-[var(--success-soft)] px-2.5 py-0.5 text-xs font-medium text-[var(--success)]'
                              : 'inline-flex items-center rounded-full bg-[var(--error-soft)] px-2.5 py-0.5 text-xs font-medium text-[var(--error)]'
                          }
                        >
                          {nk.ketQua}
                        </span>
                      </DataTableTd>
                      <DataTableTd className="max-w-[180px] font-mono text-xs text-[var(--text-primary)]">
                        <span className="block truncate" title={ipReqText}>
                          {ipReqText}
                        </span>
                      </DataTableTd>
                      <DataTableTd className="text-right whitespace-nowrap">
                        <TableActionIconButton
                          onClick={() => setChiTiet(nk)}
                          nhan={`So sánh chi tiết ${nk.hanhDong}`}
                          tooltip="So sánh trước / sau"
                          tone="primary"
                          icon={<ArrowLeftRight className="h-4 w-4" aria-hidden="true" />}
                        />
                      </DataTableTd>
                    </DataTableRow>
                  );
                })}
              </DataTableBody>
            </DataTable>
          </DataTableScroll>
          <DataTablePagination
            trang={query.data?.trang ?? trang}
            tongTrang={query.data?.tongTrang ?? 1}
            onChuyenTrang={setTrang}
          />
        </DataTableCard>
      )}

      <Dialog open={Boolean(chiTiet)} onOpenChange={(o) => !o && setChiTiet(null)}>
        <DialogContent className="relative flex max-w-[600px] flex-col overflow-hidden p-0">
          <DialogScrollEdge viTri="top" />
          <DialogHeader className="pointer-events-none absolute inset-x-0 top-0 z-20 mb-0 px-4 pb-2 pt-3.5 pr-12 sm:px-4 sm:pt-3.5 sm:pr-12">
            <DialogTitle>Chi tiết biến động — {chiTietHienThi?.hanhDong}</DialogTitle>
            <DialogDescription className="sr-only">
              So sánh dữ liệu trước và sau khi thực hiện thao tác.
            </DialogDescription>
          </DialogHeader>
          <div className="mac-scroll-clean min-h-0 flex-1 overflow-y-auto overscroll-contain px-3.5 pb-[72px] pt-[48px] [scroll-padding-bottom:80px] [scroll-padding-top:56px] sm:px-4">
            <div className="grid grid-cols-1 gap-2.5 text-xs sm:grid-cols-2">
              <section className="mac-inset min-w-0 space-y-2 p-3.5">
                <p className="font-semibold text-[var(--text-primary)]">Dữ liệu trước</p>
                <pre className="mac-scroll-clean max-h-64 overflow-auto overscroll-contain rounded-[var(--radius-4)] bg-[var(--bg-control)] p-3 font-mono text-xs text-[var(--text-primary)]">
                  {JSON.stringify(chiTietHienThi?.duLieuTruoc ?? null, null, 2)}
                </pre>
              </section>
              <section className="mac-inset min-w-0 space-y-2 p-3.5">
                <p className="font-semibold text-[var(--text-primary)]">Dữ liệu sau</p>
                <pre className="mac-scroll-clean max-h-64 overflow-auto overscroll-contain rounded-[var(--radius-4)] bg-[var(--bg-control)] p-3 font-mono text-xs text-[var(--text-primary)]">
                  {JSON.stringify(chiTietHienThi?.duLieuSau ?? null, null, 2)}
                </pre>
              </section>
            </div>
          </div>
          <DialogScrollEdge viTri="bottom" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 px-3.5 pb-3.5 pt-4 sm:px-4">
            <FormActions className="pointer-events-auto gap-2 pt-0">
              <Button
                type="button"
                variant="outline"
                onClick={() => setChiTiet(null)}
                className="min-w-[80px] font-semibold"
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
    <BaoVeTrang quyenYeuCau={MA_QUYEN.NHAT_KY_XEM} tenChucNang="Xem nhật ký hoạt động hệ thống">
      <NhatKyHoatDongNoiDung />
    </BaoVeTrang>
  );
}

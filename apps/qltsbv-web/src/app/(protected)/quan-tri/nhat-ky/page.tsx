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
import { TableToolbar } from '@/components/ui/table-toolbar';
import { goiApi } from '@/lib/api-client';
import { dinhDangNgayGio } from '@/lib/format';
import {
  TEN_TRANG,
  chuanHoaTenNguoiDung,
  dinhDangDuLieuNhatKyJson,
  layNhanDoiTuongNhatKy,
  layNhanHanhDongNhatKy,
} from '@/lib/thuat-ngu';
import { cn } from '@/lib/utils';

const NHAN_KET_QUA_NHAT_KY: Record<string, string> = {
  THANH_CONG: 'Thành công',
  TU_CHOI: 'Từ chối',
  THAT_BAI: 'Thất bại',
};

function NhatKyHoatDongNoiDung() {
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

  return (
    <div className="flex flex-col gap-4 lg:h-[calc(100dvh-84px)] lg:min-h-[480px]">
      <PageHeader title={TEN_TRANG.NHAT_KY} />

      <TableToolbar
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
          <DataTableCard className="hidden min-h-0 md:flex md:flex-1 md:flex-col">
            <div className="space-y-2 px-4 py-3 lg:px-6">
              <Skeleton className="h-9 w-full rounded-[var(--radius-6)]" />
              {Array.from({ length: 8 }).map((_, idx) => (
                <Skeleton key={idx} className="h-11 w-full rounded-[var(--radius-6)]" />
              ))}
            </div>
          </DataTableCard>
          <div className="space-y-2.5 md:hidden">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div key={idx} className="mac-card space-y-2 p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <Skeleton className="h-4 w-36" />
                  <Skeleton className="h-5 w-20 rounded-full" />
                </div>
                <Skeleton className="h-3.5 w-3/4" />
                <Skeleton className="h-3.5 w-1/2" />
              </div>
            ))}
          </div>
        </>
      ) : query.isError ? (
        <ErrorState thongDiep="Không thể tải nhật ký hoạt động." onThuLai={() => void query.refetch()} />
      ) : (query.data?.danhSach ?? []).length === 0 ? (
        <EmptyState
          bieuTuong={History}
          tieuDe={
            timKiem.trim()
              ? 'Không tìm thấy bản ghi nhật ký phù hợp'
              : 'Chưa có nhật ký hoạt động'
          }
          moTa={
            timKiem.trim()
              ? 'Không có bản ghi nhật ký nào khớp từ khóa tìm kiếm.'
              : 'Mọi thao tác quản trị và thay đổi dữ liệu sẽ được ghi nhận tự động tại đây.'
          }
          hanhDong={
            timKiem.trim() ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setTimKiem('');
                  setTrang(1);
                }}
              >
                Xóa tìm kiếm
              </Button>
            ) : undefined
          }
        />
      ) : (
        <>
        <DataTableCard className="hidden min-h-0 md:flex md:flex-1 md:flex-col">
          <DataTableScroll className="max-h-[calc(100dvh-195px)] min-h-0 flex-1 lg:max-h-none">
            <DataTable>
              <DataTableHead>
                <tr>
                  <DataTableTh className="w-[14%] min-w-[144px]">Thời gian</DataTableTh>
                  <DataTableTh className="w-[12%] min-w-[124px]">Người thực hiện</DataTableTh>
                  <DataTableTh className="w-[22%] min-w-[184px]">Hành động</DataTableTh>
                  <DataTableTh className="w-[17%] min-w-[156px]">Đối tượng</DataTableTh>
                  <DataTableTh className="w-[14%] min-w-[132px]">Kết quả</DataTableTh>
                  <DataTableTh className="w-[14%] min-w-[136px]">Địa chỉ IP / Mã tra cứu</DataTableTh>
                  <DataTableTh className="w-[7%] min-w-[84px] text-right">Chi tiết</DataTableTh>
                </tr>
              </DataTableHead>
              <DataTableBody
                className={
                  query.isPlaceholderData ? 'opacity-65 transition-opacity duration-[var(--duration-fast)]' : undefined
                }
              >
                {(query.data?.danhSach ?? []).map((nk) => {
                  const nhanHanhDong = layNhanHanhDongNhatKy(nk.hanhDong);
                  const nhanDoiTuong = layNhanDoiTuongNhatKy(nk.doiTuong);
                  const ipReqText = `${nk.diaChiIp ?? '—'} · ${nk.requestId?.slice(0, 8) ?? '—'}`;
                  const ipReqTitle = `IP: ${nk.diaChiIp ?? '—'} · Mã tra cứu: ${nk.requestId ?? '—'}`;
                  return (
                    <DataTableRow key={nk.id}>
                      <DataTableTd className="font-mono text-xs tabular-nums whitespace-nowrap text-[var(--text-primary)]">
                        {dinhDangNgayGio(nk.ngayTao)}
                      </DataTableTd>
                      <DataTableTd className="max-w-[200px] font-medium">
                        <p
                          className="line-clamp-2 [overflow-wrap:anywhere]"
                          title={chuanHoaTenNguoiDung(nk.tenNguoiThucHien)}
                        >
                          {chuanHoaTenNguoiDung(nk.tenNguoiThucHien)}
                        </p>
                      </DataTableTd>
                      <DataTableTd className="max-w-[230px] text-xs font-medium text-[var(--text-primary)]">
                        <span className="block truncate" title={nhanHanhDong}>
                          {nhanHanhDong}
                        </span>
                      </DataTableTd>
                      <DataTableTd className="max-w-[200px] text-xs text-[var(--text-primary)]">
                        <p className="line-clamp-2 [overflow-wrap:anywhere]" title={nhanDoiTuong}>
                          {nhanDoiTuong}
                        </p>
                      </DataTableTd>
                      <DataTableTd className="whitespace-nowrap">
                        <span
                          className={
                            nk.ketQua === 'THANH_CONG'
                              ? 'inline-flex shrink-0 whitespace-nowrap items-center rounded-full bg-[var(--success-soft)] px-2.5 py-0.5 text-xs font-medium text-[var(--success)]'
                              : 'inline-flex shrink-0 whitespace-nowrap items-center rounded-full bg-[var(--error-soft)] px-2.5 py-0.5 text-xs font-medium text-[var(--error)]'
                          }
                        >
                          {NHAN_KET_QUA_NHAT_KY[nk.ketQua] ?? nk.ketQua}
                        </span>
                      </DataTableTd>
                      <DataTableTd className="max-w-[180px] font-mono text-xs text-[var(--text-primary)]">
                        <span className="block truncate" title={ipReqTitle}>
                          {ipReqText}
                        </span>
                      </DataTableTd>
                      <DataTableTd className="text-right whitespace-nowrap">
                        <TableActionIconButton
                          onClick={() => setChiTiet(nk)}
                          nhan={`Xem chi tiết nhật ký: ${nhanHanhDong}`}
                          tooltip="Xem chi tiết"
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
            kichThuocTrang={kichThuocTrang}
            onDoiKichThuocTrang={(size) => {
              setKichThuocTrang(size);
              setTrang(1);
            }}
          />
        </DataTableCard>

        {/* Thẻ nhật ký gọn trên Mobile (< 768px) */}
        <div
          className={cn(
            'space-y-2.5 md:hidden transition-opacity duration-[var(--duration-fast)]',
            query.isPlaceholderData && 'opacity-65',
          )}
        >
          {(query.data?.danhSach ?? []).map((nk) => {
            const nhanHanhDong = layNhanHanhDongNhatKy(nk.hanhDong);
            const nhanDoiTuong = layNhanDoiTuongNhatKy(nk.doiTuong);
            return (
              <article key={nk.id} className="mac-card space-y-1.5 p-3.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <p
                      title={nhanHanhDong}
                      className="truncate text-xs font-semibold text-[var(--text-primary)]"
                    >
                      {nhanHanhDong}
                    </p>
                    <p
                      title={nhanDoiTuong}
                      className="mt-0.5 line-clamp-1 text-xs text-[var(--text-primary)] opacity-85 [overflow-wrap:anywhere]"
                    >
                      {nhanDoiTuong}
                    </p>
                  </div>
                  <span
                    className={
                      nk.ketQua === 'THANH_CONG'
                        ? 'inline-flex shrink-0 whitespace-nowrap items-center rounded-full bg-[var(--success-soft)] px-2 py-0.5 text-xs font-medium text-[var(--success)]'
                        : 'inline-flex shrink-0 whitespace-nowrap items-center rounded-full bg-[var(--error-soft)] px-2 py-0.5 text-xs font-medium text-[var(--error)]'
                    }
                  >
                    {NHAN_KET_QUA_NHAT_KY[nk.ketQua] ?? nk.ketQua}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 pt-0.5">
                  <p className="min-w-0 truncate text-xs tabular-nums text-[var(--text-primary)] opacity-75">
                    <span className="font-medium">{chuanHoaTenNguoiDung(nk.tenNguoiThucHien)}</span> ·{' '}
                    {dinhDangNgayGio(nk.ngayTao)}
                  </p>
                  <TableActionIconButton
                    onClick={() => setChiTiet(nk)}
                    nhan={`Xem chi tiết nhật ký: ${nhanHanhDong}`}
                    tooltip="Xem chi tiết"
                    tone="primary"
                    icon={<ArrowLeftRight className="h-4 w-4" aria-hidden="true" />}
                  />
                </div>
              </article>
            );
          })}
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
        </>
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
          <div className="mac-scroll-clean min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-3.5 pb-[72px] pt-[48px] [scroll-padding-bottom:80px] [scroll-padding-top:56px] sm:px-4">
            {chiTietHienThi ? (
              <dl className="mac-inset grid grid-cols-1 gap-x-4 gap-y-2 p-3.5 text-xs sm:grid-cols-2">
                <div className="min-w-0">
                  <dt className="text-[var(--text-primary)] opacity-70">Người thực hiện</dt>
                  <dd className="mt-0.5 font-semibold text-[var(--text-primary)] [overflow-wrap:anywhere]">
                    {chuanHoaTenNguoiDung(chiTietHienThi.tenNguoiThucHien)}
                  </dd>
                </div>
                <div className="min-w-0">
                  <dt className="text-[var(--text-primary)] opacity-70">Thời gian</dt>
                  <dd className="mt-0.5 font-mono font-medium tabular-nums text-[var(--text-primary)]">
                    {dinhDangNgayGio(chiTietHienThi.ngayTao)}
                  </dd>
                </div>
                <div className="min-w-0">
                  <dt className="text-[var(--text-primary)] opacity-70">Đối tượng</dt>
                  <dd className="mt-0.5 font-medium text-[var(--text-primary)] [overflow-wrap:anywhere]">
                    {layNhanDoiTuongNhatKy(chiTietHienThi.doiTuong)}
                  </dd>
                </div>
                <div className="min-w-0">
                  <dt className="text-[var(--text-primary)] opacity-70">Kết quả</dt>
                  <dd className="mt-0.5 font-medium text-[var(--text-primary)]">
                    {NHAN_KET_QUA_NHAT_KY[chiTietHienThi.ketQua] ?? chiTietHienThi.ketQua}
                  </dd>
                </div>
                <div className="min-w-0">
                  <dt className="text-[var(--text-primary)] opacity-70">Địa chỉ IP</dt>
                  <dd className="mt-0.5 font-mono text-[var(--text-primary)] [overflow-wrap:anywhere]">
                    {chiTietHienThi.diaChiIp ?? '—'}
                  </dd>
                </div>
                <div className="min-w-0">
                  <dt className="text-[var(--text-primary)] opacity-70">Mã tra cứu</dt>
                  <dd className="mt-0.5 font-mono text-[var(--text-primary)] select-all [overflow-wrap:anywhere]">
                    {chiTietHienThi.requestId ?? '—'}
                  </dd>
                </div>
              </dl>
            ) : null}
            {(() => {
              const truocJson = dinhDangDuLieuNhatKyJson(chiTietHienThi?.duLieuTruoc);
              const sauJson = dinhDangDuLieuNhatKyJson(chiTietHienThi?.duLieuSau);
              return (
                <div className="grid grid-cols-1 gap-2.5 text-xs sm:grid-cols-2">
                  <section className="mac-inset min-w-0 space-y-2 p-3.5">
                    <p className="font-semibold text-[var(--text-primary)]">Dữ liệu trước</p>
                    {truocJson ? (
                      <pre className="mac-scroll-clean max-h-64 overflow-auto overscroll-contain rounded-[var(--radius-4)] bg-[var(--bg-control)] p-3 font-mono text-xs text-[var(--text-primary)]">
                        {truocJson}
                      </pre>
                    ) : (
                      <p className="rounded-[var(--radius-4)] bg-[var(--bg-control)] p-3 text-xs text-[var(--text-primary)] opacity-70">
                        Không có dữ liệu ghi nhận.
                      </p>
                    )}
                  </section>
                  <section className="mac-inset min-w-0 space-y-2 p-3.5">
                    <p className="font-semibold text-[var(--text-primary)]">Dữ liệu sau</p>
                    {sauJson ? (
                      <pre className="mac-scroll-clean max-h-64 overflow-auto overscroll-contain rounded-[var(--radius-4)] bg-[var(--bg-control)] p-3 font-mono text-xs text-[var(--text-primary)]">
                        {sauJson}
                      </pre>
                    ) : (
                      <p className="rounded-[var(--radius-4)] bg-[var(--bg-control)] p-3 text-xs text-[var(--text-primary)] opacity-70">
                        Không có dữ liệu ghi nhận.
                      </p>
                    )}
                  </section>
                </div>
              );
            })()}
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
    <BaoVeTrang quyenYeuCau={MA_QUYEN.NHAT_KY_XEM} tenChucNang="Xem nhật ký hoạt động">
      <NhatKyHoatDongNoiDung />
    </BaoVeTrang>
  );
}

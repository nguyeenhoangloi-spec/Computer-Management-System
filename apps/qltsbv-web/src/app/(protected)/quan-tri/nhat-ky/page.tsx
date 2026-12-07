'use client';

import { MA_QUYEN, type NhatKyHoatDongItem, type PaginatedResponse } from '@qltsbv/types';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { ArrowLeftRight, Search } from '@/components/icons/qltsbv-icons';
import { useState } from 'react';
import { BaoVeTrang } from '@/components/phan-quyen/bao-ve-quyen';
import {
  DataTable,
  DataTableBody,
  DataTableCard,
  DataTableFooter,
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
  DialogTitle,
} from '@/components/ui/dialog';
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/empty-error-state';
import { Input } from '@/components/ui/input';
import { NavIconButton } from '@/components/ui/nav-icon-button';
import { TableActionIconButton } from '@/components/ui/table-action-button';
import { goiApi } from '@/lib/api-client';
import { dinhDangNgayGio, dinhDangSo } from '@/lib/format';
import { xuLyEscOTimKiem } from '@/lib/keyboard-shortcuts';

function NhatKyHoatDongNoiDung() {
  const [trang, setTrang] = useState(1);
  const [timKiem, setTimKiem] = useState('');
  const [chiTiet, setChiTiet] = useState<NhatKyHoatDongItem | null>(null);

  const params = new URLSearchParams({ trang: String(trang), kichThuocTrang: '25' });
  if (timKiem.trim()) params.set('timKiem', timKiem.trim());

  const query = useQuery<PaginatedResponse<NhatKyHoatDongItem>>({
    queryKey: ['nhat-ky', 'list', params.toString()],
    queryFn: () => goiApi<PaginatedResponse<NhatKyHoatDongItem>>(`/nhat-ky?${params}`),
    placeholderData: keepPreviousData,
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2.5">
        <h1 className="text-xl font-semibold">Nhật ký</h1>
        <span className="rounded-full border border-[var(--border)] bg-[var(--bg-surface)] px-2.5 py-0.5 text-xs font-medium text-[var(--text-secondary)]">
          Chỉ đọc
        </span>
      </div>

      <div className="relative rounded-[var(--radius-12)] border border-[var(--border)] bg-[var(--bg-surface)] p-3">
        <Search className="pointer-events-none absolute left-6 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
        <Input
          data-phim-tat-tim-kiem="true"
          inputMode="search"
          enterKeyHint="search"
          autoComplete="off"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          className="pl-9"
          placeholder="Người thực hiện, hành động, Request ID..."
          value={timKiem}
          onChange={(e) => {
            setTimKiem(e.target.value);
            setTrang(1);
          }}
          onKeyDown={(e) =>
            xuLyEscOTimKiem(e, timKiem, () => {
              setTimKiem('');
              setTrang(1);
            })
          }
        />
      </div>

      {query.isLoading ? (
        <Skeleton className="h-[520px] w-full rounded-[var(--radius-12)]" />
      ) : query.isError ? (
        <ErrorState thongDiep="Không thể tải nhật ký hoạt động." onThuLai={() => void query.refetch()} />
      ) : (query.data?.danhSach ?? []).length === 0 ? (
        <EmptyState
          tieuDe="Chưa có nhật ký hoạt động"
          moTa={
            timKiem.trim()
              ? 'Không có bản ghi nhật ký nào khớp từ khóa tìm kiếm.'
              : 'Mọi thao tác quản trị và thay đổi dữ liệu sẽ được ghi nhận tự động tại đây.'
          }
        />
      ) : (
        <DataTableCard>
          <DataTableScroll className="max-h-[calc(100dvh-315px)]">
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
                  const ipReqText = `${nk.diaChiIp ?? '—'} · ${nk.requestId?.slice(0, 8) ?? '—'}`;
                  return (
                    <DataTableRow key={nk.id}>
                      <DataTableTd className="font-mono text-xs tabular-nums whitespace-nowrap text-[var(--text-secondary)]">
                        {dinhDangNgayGio(nk.ngayTao)}
                      </DataTableTd>
                      <DataTableTd className="max-w-[200px] font-medium">
                        <p className="line-clamp-2 [overflow-wrap:anywhere]" title={nk.tenNguoiThucHien}>
                          {nk.tenNguoiThucHien}
                        </p>
                      </DataTableTd>
                      <DataTableTd className="max-w-[210px] font-mono text-xs font-medium text-[var(--primary)]">
                        <span className="block truncate" title={nk.hanhDong}>
                          {nk.hanhDong}
                        </span>
                      </DataTableTd>
                      <DataTableTd className="max-w-[220px] text-xs text-[var(--text-secondary)]">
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
                      <DataTableTd className="max-w-[180px] font-mono text-xs text-[var(--text-muted)]">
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
          <DataTableFooter>
            <span className="tabular-nums text-[var(--text-secondary)]">
              Trang {dinhDangSo(query.data?.trang ?? trang)} /{' '}
              {dinhDangSo(query.data?.tongTrang ?? 1)}
            </span>
            <div className="flex items-center gap-2">
              <NavIconButton
                huong="lui"
                nhan="Trang trước"
                variant="subtle"
                size="sm"
                disabled={trang <= 1}
                onClick={() => setTrang((p) => Math.max(1, p - 1))}
              />
              <NavIconButton
                huong="tien"
                nhan="Trang sau"
                variant="subtle"
                size="sm"
                disabled={trang >= (query.data?.tongTrang ?? 1)}
                onClick={() => setTrang((p) => p + 1)}
              />
            </div>
          </DataTableFooter>
        </DataTableCard>
      )}

      <Dialog open={Boolean(chiTiet)} onOpenChange={(o) => !o && setChiTiet(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Chi tiết biến động — {chiTiet?.hanhDong}</DialogTitle>
            <DialogDescription className="sr-only">
              So sánh dữ liệu trước và sau khi thực hiện thao tác.
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-xs">
            <div className="min-w-0">
              <p className="mb-1 font-semibold">Dữ liệu trước</p>
              <pre className="mac-scroll-clean max-h-64 overflow-auto overscroll-contain rounded-[var(--radius-6)] bg-[var(--bg-subtle)] p-3 font-mono text-xs">
                {JSON.stringify(chiTiet?.duLieuTruoc ?? null, null, 2)}
              </pre>
            </div>
            <div className="min-w-0">
              <p className="mb-1 font-semibold">Dữ liệu sau</p>
              <pre className="mac-scroll-clean max-h-64 overflow-auto overscroll-contain rounded-[var(--radius-6)] bg-[var(--bg-subtle)] p-3 font-mono text-xs">
                {JSON.stringify(chiTiet?.duLieuSau ?? null, null, 2)}
              </pre>
            </div>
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

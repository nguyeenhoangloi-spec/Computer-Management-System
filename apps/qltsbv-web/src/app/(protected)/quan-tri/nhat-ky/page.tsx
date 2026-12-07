'use client';

import { MA_QUYEN, type NhatKyHoatDongItem, type PaginatedResponse } from '@qltsbv/types';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { History, Search } from '@/components/icons/qltsbv-icons';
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
import { ErrorState, Skeleton } from '@/components/ui/empty-error-state';
import { Input } from '@/components/ui/input';
import { NavIconButton } from '@/components/ui/nav-icon-button';
import { goiApi } from '@/lib/api-client';
import { dinhDangNgayGio } from '@/lib/format';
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
                  <DataTableTh className="text-right">Chi tiết</DataTableTh>
                </tr>
              </DataTableHead>
              <DataTableBody
                className={
                  query.isPlaceholderData ? 'opacity-65 transition-opacity duration-150' : undefined
                }
              >
                {(query.data?.danhSach ?? []).map((nk) => (
                  <DataTableRow key={nk.id}>
                    <DataTableTd className="font-mono text-xs tabular-nums whitespace-nowrap text-[var(--text-secondary)]">
                      {dinhDangNgayGio(nk.ngayTao)}
                    </DataTableTd>
                    <DataTableTd className="font-medium">{nk.tenNguoiThucHien}</DataTableTd>
                    <DataTableTd className="font-mono text-xs font-medium text-[var(--primary)] whitespace-nowrap">
                      {nk.hanhDong}
                    </DataTableTd>
                    <DataTableTd className="text-xs text-[var(--text-secondary)]">
                      {nk.doiTuong}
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
                    <DataTableTd className="font-mono text-xs text-[var(--text-muted)] whitespace-nowrap">
                      {nk.diaChiIp ?? '—'} · {nk.requestId?.slice(0, 8) ?? '—'}
                    </DataTableTd>
                    <DataTableTd className="text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => setChiTiet(nk)}
                        className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium text-[var(--primary)] transition-colors [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--primary-soft)] cursor-pointer"
                      >
                        <History className="h-3.5 w-3.5" /> So sánh
                      </button>
                    </DataTableTd>
                  </DataTableRow>
                ))}
              </DataTableBody>
            </DataTable>
          </DataTableScroll>
          <DataTableFooter>
            <span className="tabular-nums text-[var(--text-secondary)]">
              Trang {query.data?.trang} / {query.data?.tongTrang}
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
            <div>
              <p className="mb-1 font-semibold">Dữ liệu trước</p>
              <pre className="mac-scroll-clean max-h-64 overflow-auto rounded-[var(--radius-6)] bg-[var(--bg-subtle)] p-3 font-mono text-xs">
                {JSON.stringify(chiTiet?.duLieuTruoc ?? null, null, 2)}
              </pre>
            </div>
            <div>
              <p className="mb-1 font-semibold">Dữ liệu sau</p>
              <pre className="max-h-64 overflow-auto rounded bg-[var(--bg-subtle)] p-3 font-mono text-[11px]">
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

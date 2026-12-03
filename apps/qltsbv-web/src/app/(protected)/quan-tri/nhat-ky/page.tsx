'use client';

import type { NhatKyHoatDongItem, PaginatedResponse } from '@qltsbv/types';
import { useQuery } from '@tanstack/react-query';
import { History, Search } from '@/components/icons/qltsbv-icons';
import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ErrorState, Skeleton } from '@/components/ui/empty-error-state';
import { Input } from '@/components/ui/input';
import { NavIconButton } from '@/components/ui/nav-icon-button';
import { goiApi } from '@/lib/api-client';
import { dinhDangNgayGio } from '@/lib/format';
import { xuLyEscOTimKiem } from '@/lib/keyboard-shortcuts';

export default function NhatKyHoatDongPage() {
  const [trang, setTrang] = useState(1);
  const [timKiem, setTimKiem] = useState('');
  const [chiTiet, setChiTiet] = useState<NhatKyHoatDongItem | null>(null);

  const params = new URLSearchParams({ trang: String(trang), kichThuocTrang: '25' });
  if (timKiem.trim()) params.set('timKiem', timKiem.trim());

  const query = useQuery<PaginatedResponse<NhatKyHoatDongItem>>({
    queryKey: ['nhat-ky', 'list', params.toString()],
    queryFn: () => goiApi<PaginatedResponse<NhatKyHoatDongItem>>(`/nhat-ky?${params}`),
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2.5">
        <h1 className="text-xl font-semibold">Nhật ký</h1>
        <span className="rounded-full border border-[var(--border)] bg-[var(--bg-surface)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--text-secondary)]">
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
        <Skeleton className="h-72 w-full" />
      ) : query.isError ? (
        <ErrorState thongDiep="Không thể tải nhật ký hoạt động." onThuLai={() => void query.refetch()} />
      ) : (
        <div className="mac-card overflow-hidden">
          <div className="max-h-[calc(100dvh-315px)] min-h-[260px] overflow-auto [scrollbar-gutter:stable]">
            <table className="w-full border-collapse text-left text-xs">
              <thead className="sticky top-0 z-10 border-b border-[var(--border)] bg-[var(--bg-surface-elevated)] font-semibold text-[var(--text-secondary)]">
                <tr>
                  <th className="px-3 py-2.5">Thời gian</th>
                  <th className="px-3 py-2.5">Người thực hiện</th>
                  <th className="px-3 py-2.5">Hành động</th>
                  <th className="px-3 py-2.5">Đối tượng</th>
                  <th className="px-3 py-2.5">Kết quả</th>
                  <th className="px-3 py-2.5">IP / Request ID</th>
                  <th className="px-3 py-2.5">Chi tiết</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {(query.data?.danhSach ?? []).map((nk) => (
                  <tr key={nk.id} className="hover:bg-[var(--bg-subtle)]">
                    <td className="px-3 py-2.5 font-mono text-[11px]">{dinhDangNgayGio(nk.ngayTao)}</td>
                    <td className="px-3 py-2.5 font-medium">{nk.tenNguoiThucHien}</td>
                    <td className="px-3 py-2.5 font-mono text-[var(--primary)]">{nk.hanhDong}</td>
                    <td className="px-3 py-2.5">{nk.doiTuong}</td>
                    <td className="px-3 py-2.5">
                      <span
                        className={
                          nk.ketQua === 'THANH_CONG'
                            ? 'text-[var(--success)] font-medium'
                            : 'text-[var(--error)] font-medium'
                        }
                      >
                        {nk.ketQua}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 font-mono text-[11px] text-[var(--text-muted)]">
                      {nk.diaChiIp ?? '—'} · {nk.requestId?.slice(0, 8) ?? '—'}
                    </td>
                    <td className="px-3 py-2.5">
                      <button
                        type="button"
                        onClick={() => setChiTiet(nk)}
                        className="inline-flex items-center gap-1 text-[var(--primary)] hover:underline cursor-pointer"
                      >
                        <History className="h-3.5 w-3.5" /> So sánh
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex items-center justify-between border-t border-[var(--border)] px-4 py-3 text-xs">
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
          </div>
        </div>
      )}

      <Dialog open={Boolean(chiTiet)} onOpenChange={(o) => !o && setChiTiet(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Chi tiết biến động — {chiTiet?.hanhDong}</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-xs">
            <div>
              <p className="mb-1 font-semibold">Dữ liệu trước</p>
              <pre className="max-h-64 overflow-auto rounded bg-[var(--bg-subtle)] p-3 font-mono text-[11px]">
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

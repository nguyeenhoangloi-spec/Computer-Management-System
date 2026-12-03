'use client';

import {
  NHAN_TRANG_THAI_TAI_SAN,
  type PaginatedResponse,
  type TrangThaiTaiSan,
} from '@qltsbv/types';
import { useQuery } from '@tanstack/react-query';
import { Boxes, Search } from '@/components/icons/qltsbv-icons';
import Link from 'next/link';
import { useState } from 'react';
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/empty-error-state';
import { Input } from '@/components/ui/input';
import { MacSelect } from '@/components/ui/mac-select';
import { NavIconButton } from '@/components/ui/nav-icon-button';
import { StatusBadge } from '@/components/ui/status-badge';
import { goiApi } from '@/lib/api-client';
import { dinhDangNgay, dinhDangSo } from '@/lib/format';
import { xuLyEscOTimKiem } from '@/lib/keyboard-shortcuts';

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

export default function TatCaTaiSanPage() {
  const [trang, setTrang] = useState(1);
  const [timKiem, setTimKiem] = useState('');
  const [trangThai, setTrangThai] = useState('');

  const params = new URLSearchParams({ trang: String(trang), kichThuocTrang: '25' });
  if (timKiem.trim()) params.set('timKiem', timKiem.trim());
  if (trangThai) params.set('trangThai', trangThai);

  const query = useQuery<PaginatedResponse<TaiSanRow>>({
    queryKey: ['tai-san', 'list', params.toString()],
    queryFn: () => goiApi<PaginatedResponse<TaiSanRow>>(`/tai-san?${params}`),
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2.5">
        <h1 className="text-xl font-semibold">Tất cả tài sản</h1>
        <span className="rounded-full bg-[var(--bg-surface)] px-2.5 py-0.5 font-mono text-xs font-medium text-[var(--text-secondary)] shadow-[var(--shadow-subtle)]">
          {dinhDangSo(query.data?.tongSo ?? 0)}
        </span>
      </div>

      <div className="mac-card flex flex-wrap items-center gap-2 p-3">
        <div className="relative w-full min-w-0 sm:min-w-[220px] sm:flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
          <Input
            data-phim-tat-tim-kiem="true"
            className="pl-9"
            placeholder="Tìm mã tài sản, tên, serial, người sử dụng..."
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
        <MacSelect
          size="sm"
          align="end"
          ariaLabel="Lọc trạng thái tài sản"
          value={trangThai}
          onChange={(val) => {
            setTrangThai(val);
            setTrang(1);
          }}
          searchable={false}
          className="w-full sm:w-auto"
          options={[
            { value: '', label: 'Tất cả trạng thái' },
            ...Object.entries(NHAN_TRANG_THAI_TAI_SAN).map(([k, v]) => ({
              value: k,
              label: v,
            })),
          ]}
        />
      </div>

      {query.isLoading ? (
        <Skeleton className="h-72 w-full" />
      ) : query.isError ? (
        <ErrorState
          thongDiep={query.error instanceof Error ? query.error.message : 'Lỗi tải dữ liệu'}
          onThuLai={() => void query.refetch()}
        />
      ) : (query.data?.danhSach.length ?? 0) === 0 ? (
        <EmptyState tieuDe="Chưa có tài sản nào" moTa="Không tìm thấy bản ghi tài sản phù hợp." />
      ) : (
        <div className="mac-card overflow-hidden">
          <div className="max-h-[calc(100dvh-315px)] min-h-[260px] overflow-auto [scrollbar-gutter:stable]">
            <table className="w-full border-collapse text-left text-xs">
              <thead className="sticky top-0 z-10 border-b border-[var(--border)] bg-[var(--bg-surface-elevated)] font-semibold text-[var(--text-secondary)]">
                <tr>
                  <th className="px-3 py-2.5">Mã tài sản</th>
                  <th className="px-3 py-2.5">Tên tài sản</th>
                  <th className="px-3 py-2.5">Nhóm</th>
                  <th className="px-3 py-2.5">Khoa phòng</th>
                  <th className="px-3 py-2.5">Người sử dụng</th>
                  <th className="px-3 py-2.5">Hạn bảo hành</th>
                  <th className="px-3 py-2.5">Tình trạng</th>
                  <th className="px-3 py-2.5">Hồ sơ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {query.data?.danhSach.map((ts) => (
                  <tr key={ts.id} className="hover:bg-[var(--bg-subtle)]">
                    <td className="px-3 py-2.5 font-mono font-semibold text-[var(--primary)]">
                      {ts.maTaiSan}
                    </td>
                    <td className="px-3 py-2.5 font-medium">{ts.tenTaiSan}</td>
                    <td className="px-3 py-2.5 text-[var(--text-secondary)]">
                      <span className="inline-flex items-center gap-1">
                        <Boxes className="h-3.5 w-3.5" /> {ts.nhomTaiSan.tenNhom}
                      </span>
                    </td>
                    <td className="px-3 py-2.5">{ts.khoaPhong.tenKhoaPhong}</td>
                    <td className="px-3 py-2.5 text-[var(--text-secondary)]">
                      {ts.nguoiSuDung ?? '—'}
                    </td>
                    <td className="px-3 py-2.5 font-mono">{dinhDangNgay(ts.hanBaoHanh)}</td>
                    <td className="px-3 py-2.5">
                      <StatusBadge trangThai={ts.trangThai} />
                    </td>
                    <td className="px-3 py-2.5">
                      {ts.mayTinh ? (
                        <Link
                          href={`/may-tinh/${ts.mayTinh.id}`}
                          className="font-medium text-[var(--primary)] hover:underline"
                        >
                          Xem hồ sơ
                        </Link>
                      ) : (
                        '—'
                      )}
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
    </div>
  );
}

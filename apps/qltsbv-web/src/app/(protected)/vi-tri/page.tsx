'use client';

import { useQuery } from '@tanstack/react-query';
import { MapPin } from '@/components/icons/qltsbv-icons';
import { layTenTangChuan } from '@/components/so-do/bo-cuc-khong-gian-3d';
import { ErrorState, Skeleton } from '@/components/ui/empty-error-state';
import { goiApi } from '@/lib/api-client';
import { dinhDangSo } from '@/lib/format';

interface ViTriRow {
  id: string;
  maViTri: string;
  tenViTri: string;
  phongLamViec: {
    maPhong: string;
    tenPhong: string;
    khoaPhong: { maKhoaPhong: string; tenKhoaPhong: string };
    tang: { tenTang: string } | null;
  };
  _count: { taiSan: number };
}

export default function ViTriPage() {
  const query = useQuery<ViTriRow[]>({
    queryKey: ['vi-tri', 'list'],
    queryFn: () => goiApi<ViTriRow[]>('/vi-tri'),
  });

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Vị trí</h1>

      {query.isLoading ? (
        <Skeleton className="h-64 w-full" />
      ) : query.isError ? (
        <ErrorState thongDiep="Không thể tải danh sách vị trí." onThuLai={() => void query.refetch()} />
      ) : (
        <div className="mac-card overflow-hidden">
          <div className="max-h-[calc(100dvh-185px)] min-h-[280px] overflow-auto [scrollbar-gutter:stable]">
            <table className="w-full border-collapse text-left text-xs">
              <thead className="sticky top-0 z-10 border-b border-[var(--border)] bg-[var(--bg-surface-elevated)] font-semibold text-[var(--text-secondary)]">
              <tr>
                <th className="px-3 py-2.5">Mã vị trí</th>
                <th className="px-3 py-2.5">Tên vị trí</th>
                <th className="px-3 py-2.5">Phòng làm việc</th>
                <th className="px-3 py-2.5">Tầng</th>
                <th className="px-3 py-2.5">Khoa phòng</th>
                <th className="px-3 py-2.5">Số tài sản</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {(query.data ?? []).map((vt) => (
                <tr key={vt.id} className="hover:bg-[var(--bg-subtle)]">
                  <td className="px-3 py-2.5 font-mono font-semibold text-[var(--primary)]">
                    {vt.maViTri}
                  </td>
                  <td className="px-3 py-2.5 font-medium">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                      {vt.tenViTri}
                    </span>
                  </td>
                  <td className="px-3 py-2.5">{vt.phongLamViec.tenPhong}</td>
                  <td className="px-3 py-2.5">
                    {layTenTangChuan(
                      vt.phongLamViec.khoaPhong.maKhoaPhong,
                      vt.phongLamViec.tang?.tenTang,
                    ) ?? '—'}
                  </td>
                  <td className="px-3 py-2.5">{vt.phongLamViec.khoaPhong.tenKhoaPhong}</td>
                  <td className="px-3 py-2.5 font-mono tabular-nums">
                    {dinhDangSo(vt._count.taiSan)}
                  </td>
                </tr>
              ))}
            </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

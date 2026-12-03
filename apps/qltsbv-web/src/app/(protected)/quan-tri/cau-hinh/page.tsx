'use client';

import type { CauHinhHeThongItem } from '@qltsbv/types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Save, Settings2 } from '@/components/icons/qltsbv-icons';
import { useState } from 'react';
import { toast } from 'sonner';
import { ConfirmDestructiveDialog } from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { ErrorState, Skeleton } from '@/components/ui/empty-error-state';
import { Input } from '@/components/ui/input';
import { goiApi } from '@/lib/api-client';
import { dinhDangNgayGio } from '@/lib/format';

const CAU_HINH_CHO_CAP_NHAT = new Set(['HEARTBEAT_MAT_LIEN_LAC_PHUT']);

export default function CauHinhHeThongPage() {
  const queryClient = useQueryClient();
  const [nhapGiaTri, setNhapGiaTri] = useState<Record<string, string>>({});
  const [cauHinhCanLuu, setCauHinhCanLuu] = useState<{
    item: CauHinhHeThongItem;
    giaTriMoi: string;
  } | null>(null);

  const query = useQuery<CauHinhHeThongItem[]>({
    queryKey: ['cau-hinh', 'list'],
    queryFn: () => goiApi<CauHinhHeThongItem[]>('/cau-hinh'),
  });

  const luuMutation = useMutation({
    mutationFn: ({ khoa, giaTri }: { khoa: string; giaTri: string }) =>
      goiApi(`/cau-hinh/${encodeURIComponent(khoa)}`, {
        method: 'PATCH',
        body: JSON.stringify({ giaTri }),
      }),
    onSuccess: () => {
      toast.success('Đã cập nhật cấu hình hệ thống.');
      setCauHinhCanLuu(null);
      void queryClient.invalidateQueries({ queryKey: ['cau-hinh'] });
    },
    onError: (err) => {
      setCauHinhCanLuu(null);
      toast.error(err instanceof Error ? err.message : 'Lỗi lưu cấu hình');
    },
  });

  return (
    <div className="mx-auto max-w-4xl space-y-4">
      <h1 className="text-xl font-semibold">Cấu hình</h1>

      {query.isLoading ? (
        <Skeleton className="h-64 w-full" />
      ) : query.isError ? (
        <ErrorState thongDiep="Không thể tải cấu hình hệ thống." onThuLai={() => void query.refetch()} />
      ) : (
        <div className="space-y-3">
          {(query.data ?? []).map((item) => {
            const val = nhapGiaTri[item.khoaCauHinh] ?? item.giaTri;
            return (
              <div
                key={item.id}
                className="flex flex-col justify-between gap-3 rounded-[var(--radius-12)] border border-[var(--border)] bg-[var(--bg-surface)] p-4 sm:flex-row sm:items-center"
              >
                <div className="space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="flex items-center gap-2 font-mono text-xs font-semibold text-[var(--primary)]">
                      <Settings2 className="h-3.5 w-3.5" /> {item.khoaCauHinh}
                    </p>
                    {CAU_HINH_CHO_CAP_NHAT.has(item.khoaCauHinh) ? (
                      <span className="rounded-full bg-[var(--warning-soft)] px-2 py-0.5 text-[11px] font-medium text-[var(--warning)]">
                        Chờ cập nhật · Agent giám sát đang phát triển
                      </span>
                    ) : (
                      <span className="rounded-full bg-[var(--success-soft)] px-2 py-0.5 text-[11px] font-medium text-[var(--success)]">
                        Đang áp dụng
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[var(--text-primary)]">{item.moTa ?? 'Tham số hệ thống'}</p>
                  <p className="text-[11px] text-[var(--text-muted)]">
                    Nhóm: {item.nhom} · Cập nhật: {dinhDangNgayGio(item.ngayCapNhat)}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <Input
                    aria-label={item.khoaCauHinh}
                    className="w-36 font-mono"
                    value={val}
                    onChange={(e) =>
                      setNhapGiaTri((prev) => ({ ...prev, [item.khoaCauHinh]: e.target.value }))
                    }
                  />
                  <Button
                    type="button"
                    size="sm"
                    dangTai={
                      luuMutation.isPending &&
                      cauHinhCanLuu?.item.khoaCauHinh === item.khoaCauHinh
                    }
                    onClick={() => setCauHinhCanLuu({ item, giaTriMoi: val })}
                  >
                    <Save className="h-3.5 w-3.5" /> Lưu
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmDestructiveDialog
        open={Boolean(cauHinhCanLuu)}
        onOpenChange={(open) => !open && setCauHinhCanLuu(null)}
        tieuDe={`Cập nhật cấu hình "${cauHinhCanLuu?.item.khoaCauHinh ?? ''}"?`}
        moTa={
          cauHinhCanLuu
            ? `Thay đổi giá trị từ "${cauHinhCanLuu.item.giaTri}" sang "${cauHinhCanLuu.giaTriMoi}". Tham số có hiệu lực ngay trên toàn hệ thống.`
            : ''
        }
        nhanXacNhan="Lưu cấu hình"
        bienThe="primary"
        dangXuLy={luuMutation.isPending}
        onConfirm={() => {
          if (cauHinhCanLuu && !luuMutation.isPending) {
            luuMutation.mutate({
              khoa: cauHinhCanLuu.item.khoaCauHinh,
              giaTri: cauHinhCanLuu.giaTriMoi,
            });
          }
        }}
      />
    </div>
  );
}

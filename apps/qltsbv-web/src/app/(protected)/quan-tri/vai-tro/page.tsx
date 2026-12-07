'use client';

import { MA_QUYEN } from '@qltsbv/types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, ShieldCheck, Trash2 } from '@/components/icons/qltsbv-icons';
import Link from 'next/link';
import { useState } from 'react';
import { toast } from 'sonner';
import { BaoVeTrang } from '@/components/phan-quyen/bao-ve-quyen';
import { ConfirmDestructiveDialog } from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { ErrorState, Skeleton } from '@/components/ui/empty-error-state';
import { FormActions, FormField, FormSection } from '@/components/ui/form-section';
import { Input } from '@/components/ui/input';
import { goiApi } from '@/lib/api-client';

interface VaiTroRow {
  id: string;
  maVaiTro: string;
  tenVaiTro: string;
  moTa: string | null;
  laHeThong: boolean;
  soNguoiDung: number;
  quyen: Array<{ id: string; maQuyen: string; tenQuyen: string }>;
}

function QuanTriVaiTroNoiDung() {
  const queryClient = useQueryClient();
  const [moTao, setMoTao] = useState(false);
  const [maVaiTro, setMaVaiTro] = useState('');
  const [tenVaiTro, setTenVaiTro] = useState('');
  const [moTa, setMoTa] = useState('');
  const [vaiTroCanXoa, setVaiTroCanXoa] = useState<VaiTroRow | null>(null);

  const rolesQuery = useQuery<VaiTroRow[]>({
    queryKey: ['vai-tro', 'list'],
    queryFn: () => goiApi<VaiTroRow[]>('/vai-tro'),
  });

  const taoMutation = useMutation({
    mutationFn: () =>
      goiApi('/vai-tro', {
        method: 'POST',
        body: JSON.stringify({ maVaiTro, tenVaiTro, moTa: moTa || null, quyenIds: [] }),
      }),
    onSuccess: () => {
      toast.success('Đã tạo vai trò tùy chỉnh.');
      setMoTao(false);
      setMaVaiTro('');
      setTenVaiTro('');
      setMoTa('');
      void queryClient.invalidateQueries({ queryKey: ['vai-tro'] });
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : 'Lỗi tạo vai trò'),
  });

  const xoaMutation = useMutation({
    mutationFn: (id: string) => goiApi(`/vai-tro/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      toast.success('Đã xóa vai trò.');
      setVaiTroCanXoa(null);
      void queryClient.invalidateQueries({ queryKey: ['vai-tro'] });
    },
    onError: (err) => {
      setVaiTroCanXoa(null);
      toast.error(err instanceof Error ? err.message : 'Không thể xóa vai trò');
    },
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-semibold">Vai trò</h1>
        <div className="flex flex-wrap items-center gap-2">
          <Button asChild variant="outline" size="sm">
            <Link href="/quan-tri/phan-quyen">Ma trận phân quyền</Link>
          </Button>
          <Button type="button" size="sm" onClick={() => setMoTao(true)}>
            <Plus className="h-4 w-4" /> Tạo vai trò
          </Button>
        </div>
      </div>

      {rolesQuery.isLoading ? (
        <Skeleton className="h-64 w-full" />
      ) : rolesQuery.isError ? (
        <ErrorState thongDiep="Không thể tải danh sách vai trò." onThuLai={() => void rolesQuery.refetch()} />
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {(rolesQuery.data ?? []).map((vt) => (
            <div
              key={vt.id}
              className="flex flex-col justify-between rounded-[var(--radius-12)] border border-[var(--border)] bg-[var(--bg-surface)] p-4 space-y-3"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-[var(--primary)]">{vt.maVaiTro}</span>
                  <span className="rounded bg-[var(--bg-subtle)] px-2 py-0.5 text-[11px]">
                    {vt.laHeThong ? 'Hệ thống' : 'Tùy chỉnh'}
                  </span>
                </div>
                <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold">
                  <ShieldCheck className="h-4 w-4 text-[var(--primary)]" /> {vt.tenVaiTro}
                </p>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">{vt.moTa ?? '—'}</p>
              </div>
              <div className="flex items-center justify-between border-t border-[var(--border)] pt-2 text-xs">
                <span className="text-[var(--text-muted)]">
                  {vt.quyen.length} quyền · {vt.soNguoiDung} người dùng
                </span>
                {!vt.laHeThong ? (
                  <button
                    type="button"
                    onClick={() => setVaiTroCanXoa(vt)}
                    className="inline-flex items-center gap-1 text-[var(--error)] hover:underline cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Xóa
                  </button>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog
        open={moTao}
        onOpenChange={(open) => {
          if (!taoMutation.isPending) setMoTao(open);
        }}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Tạo vai trò tùy chỉnh</DialogTitle>
            <DialogDescription className="sr-only">
              Nhập mã vai trò, tên vai trò và mô tả để tạo vai trò mới.
            </DialogDescription>
          </DialogHeader>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (taoMutation.isPending) return;
              taoMutation.mutate();
            }}
            className="space-y-4"
          >
            <FormSection>
              <FormField nhan="Mã vai trò (snake_case)" htmlFor="vt-ma" batBuoc>
                <Input
                  id="vt-ma"
                  required
                  value={maVaiTro}
                  onChange={(e) => setMaVaiTro(e.target.value)}
                  placeholder="pho_khoa_phong"
                  className="font-mono"
                />
              </FormField>
              <FormField nhan="Tên vai trò" htmlFor="vt-ten" batBuoc>
                <Input
                  id="vt-ten"
                  required
                  value={tenVaiTro}
                  onChange={(e) => setTenVaiTro(e.target.value)}
                  placeholder="Phó trưởng khoa phòng"
                />
              </FormField>
              <FormField nhan="Mô tả" htmlFor="vt-mota">
                <Input
                  id="vt-mota"
                  value={moTa}
                  onChange={(e) => setMoTa(e.target.value)}
                  placeholder="Mô tả ngắn (tùy chọn)"
                />
              </FormField>
            </FormSection>
            <FormActions>
              <Button
                type="button"
                variant="outline"
                disabled={taoMutation.isPending}
                onClick={() => setMoTao(false)}
              >
                Hủy
              </Button>
              <Button type="submit" dangTai={taoMutation.isPending}>
                Lưu vai trò
              </Button>
            </FormActions>
          </form>
        </DialogContent>
      </Dialog>
      <ConfirmDestructiveDialog
        open={Boolean(vaiTroCanXoa)}
        onOpenChange={(open) => !open && setVaiTroCanXoa(null)}
        tieuDe={`Xóa vai trò "${vaiTroCanXoa?.tenVaiTro ?? ''}"?`}
        moTa={`Vai trò ${vaiTroCanXoa?.maVaiTro ?? ''} (${vaiTroCanXoa?.quyen.length ?? 0} quyền, ${vaiTroCanXoa?.soNguoiDung ?? 0} người dùng) sẽ bị xóa khỏi hệ thống và không thể hoàn tác.`}
        nhanXacNhan="Xóa vai trò"
        dangXuLy={xoaMutation.isPending}
        onConfirm={() => {
          if (vaiTroCanXoa && !xoaMutation.isPending) xoaMutation.mutate(vaiTroCanXoa.id);
        }}
      />
    </div>
  );
}

export default function QuanTriVaiTroPage() {
  return (
    <BaoVeTrang quyenYeuCau={MA_QUYEN.VAI_TRO_QUAN_LY} tenChucNang="Quản lý vai trò hệ thống">
      <QuanTriVaiTroNoiDung />
    </BaoVeTrang>
  );
}

'use client';

import { MA_QUYEN } from '@qltsbv/types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Save } from '@/components/icons/qltsbv-icons';
import { useState } from 'react';
import { toast } from 'sonner';
import { ConfirmDestructiveDialog } from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { ErrorState, Skeleton } from '@/components/ui/empty-error-state';
import { goiApi } from '@/lib/api-client';

interface QuyenItem {
  id: string;
  maQuyen: string;
  tenQuyen: string;
  nhomQuyen: string;
}

interface VaiTroFull {
  id: string;
  maVaiTro: string;
  tenVaiTro: string;
  quyen: QuyenItem[];
}

const QUYEN_PHAN_HE_DANG_PHAT_TRIEN = new Set<string>([
  MA_QUYEN.TAI_SAN_BAN_GIAO,
  MA_QUYEN.TAI_SAN_DIEU_CHUYEN,
  MA_QUYEN.TAI_SAN_THANH_LY,
  MA_QUYEN.BAO_TRI_QUAN_LY,
  MA_QUYEN.SUA_CHUA_PHAN_CONG,
  MA_QUYEN.KIEM_KE_QUAN_LY,
  MA_QUYEN.BAO_CAO_XUAT,
]);

export default function MaTranPhanQuyenPage() {
  const queryClient = useQueryClient();
  const [thayDoi, setThayDoi] = useState<Record<string, Set<string>>>({});
  const [roleDangChonLuu, setRoleDangChonLuu] = useState<string | null>(null);
  const [roleCanXacNhan, setRoleCanXacNhan] = useState<VaiTroFull | null>(null);

  const rolesQuery = useQuery<VaiTroFull[]>({
    queryKey: ['vai-tro', 'list'],
    queryFn: () => goiApi<VaiTroFull[]>('/vai-tro'),
  });

  const permsQuery = useQuery<QuyenItem[]>({
    queryKey: ['phan-quyen', 'list'],
    queryFn: () => goiApi<QuyenItem[]>('/phan-quyen'),
  });

  const luuMutation = useMutation({
    mutationFn: ({ vaiTroId, quyenIds }: { vaiTroId: string; quyenIds: string[] }) =>
      goiApi(`/vai-tro/${vaiTroId}/quyen`, {
        method: 'PUT',
        body: JSON.stringify({ quyenIds }),
      }),
    onSuccess: (_, vars) => {
      toast.success('Đã cập nhật ma trận phân quyền và ghi nhật ký kiểm toán.');
      setRoleDangChonLuu(null);
      setRoleCanXacNhan(null);
      setThayDoi((prev) => {
        const next = { ...prev };
        delete next[vars.vaiTroId];
        return next;
      });
      void queryClient.invalidateQueries({ queryKey: ['vai-tro'] });
    },
    onError: (err) => {
      setRoleDangChonLuu(null);
      setRoleCanXacNhan(null);
      toast.error(err instanceof Error ? err.message : 'Lỗi cập nhật phân quyền');
    },
  });

  function layTapQuyen(role: VaiTroFull): Set<string> {
    return thayDoi[role.id] ?? new Set(role.quyen.map((q) => q.id));
  }

  function toggleQuyen(role: VaiTroFull, quyenId: string, checked: boolean) {
    setThayDoi((prev) => {
      const base = prev[role.id] ?? new Set(role.quyen.map((q) => q.id));
      const nextSet = new Set(base);
      if (checked) nextSet.add(quyenId);
      else nextSet.delete(quyenId);
      return { ...prev, [role.id]: nextSet };
    });
  }

  if (rolesQuery.isLoading || permsQuery.isLoading) return <Skeleton className="h-96 w-full" />;
  if (rolesQuery.isError || permsQuery.isError) {
    return (
      <ErrorState
        thongDiep="Không thể tải ma trận phân quyền."
        onThuLai={() => {
          void rolesQuery.refetch();
          void permsQuery.refetch();
        }}
      />
    );
  }

  const roles = rolesQuery.data ?? [];
  const perms = permsQuery.data ?? [];

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Phân quyền</h1>

      <div className="mac-card overflow-hidden">
        <div className="max-h-[calc(100dvh-185px)] min-h-[280px] overflow-auto [scrollbar-gutter:stable]">
          <table className="w-full border-collapse text-left text-xs">
            <thead className="sticky top-0 z-10 border-b border-[var(--border)] bg-[var(--bg-surface-elevated)]">
            <tr>
              <th className="min-w-[240px] px-3 py-3 font-semibold">Quyền nghiệp vụ</th>
              {roles.map((r) => (
                <th key={r.id} className="min-w-[130px] px-2.5 py-2 text-center">
                  <p className="font-semibold text-[var(--text-primary)]">{r.tenVaiTro}</p>
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    className="mt-1.5 h-7 px-2 text-[11px]"
                    dangTai={roleDangChonLuu === r.id && luuMutation.isPending}
                    onClick={() => setRoleCanXacNhan(r)}
                  >
                    <Save className="h-3 w-3" /> Lưu
                  </Button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]">
            {perms.map((p) => (
              <tr key={p.id} className="hover:bg-[var(--bg-subtle)]">
                <td className="px-3 py-2.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <p className="font-mono text-[11px] font-semibold text-[var(--primary)]">
                      {p.maQuyen}
                    </p>
                    {QUYEN_PHAN_HE_DANG_PHAT_TRIEN.has(p.maQuyen) ? (
                      <span className="rounded-full bg-[var(--warning-soft)] px-2 py-0.5 text-[10px] font-medium text-[var(--warning)]">
                        Phân hệ đang phát triển
                      </span>
                    ) : null}
                  </div>
                  <p className="text-[var(--text-secondary)]">{p.tenQuyen}</p>
                </td>
                {roles.map((r) => {
                  const checked = layTapQuyen(r).has(p.id);
                  return (
                    <td key={r.id} className="px-2.5 py-2.5 text-center">
                      <div className="flex justify-center">
                        <Checkbox
                          aria-label={`${r.tenVaiTro} - ${p.maQuyen}`}
                          checked={checked}
                          onCheckedChange={(v) => toggleQuyen(r, p.id, Boolean(v))}
                        />
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
          </table>
        </div>
      </div>
      <ConfirmDestructiveDialog
        open={Boolean(roleCanXacNhan)}
        onOpenChange={(open) => !open && setRoleCanXacNhan(null)}
        tieuDe={`Lưu phân quyền cho vai trò "${roleCanXacNhan?.tenVaiTro ?? ''}"?`}
        moTa={
          roleCanXacNhan
            ? `Áp dụng ${layTapQuyen(roleCanXacNhan).size} quyền cho vai trò này và ghi nhật ký kiểm toán. Thay đổi có hiệu lực ngay với tất cả tài khoản thuộc vai trò.`
            : ''
        }
        nhanXacNhan="Lưu phân quyền"
        bienThe="primary"
        dangXuLy={luuMutation.isPending}
        onConfirm={() => {
          if (!roleCanXacNhan || luuMutation.isPending) return;
          setRoleDangChonLuu(roleCanXacNhan.id);
          luuMutation.mutate({
            vaiTroId: roleCanXacNhan.id,
            quyenIds: [...layTapQuyen(roleCanXacNhan)],
          });
        }}
      />
    </div>
  );
}

'use client';

import {
  MA_QUYEN,
  MA_VAI_TRO,
  NHAN_NHOM_QUYEN,
  QUYEN_QUAN_TRI_COT_LOI,
} from '@qltsbv/types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';
import { KeyRound, Lock, Save, Search, X } from '@/components/icons/qltsbv-icons';
import { BaoVeTrang } from '@/components/phan-quyen/bao-ve-quyen';
import { ConfirmDestructiveDialog } from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  DataTable,
  DataTableBody,
  DataTableCard,
  DataTableHead,
  DataTableRow,
  DataTableScroll,
  DataTableTd,
  DataTableTh,
} from '@/components/ui/data-table';
import { ErrorState, Skeleton } from '@/components/ui/empty-error-state';
import { Input } from '@/components/ui/input';
import { MacSelect } from '@/components/ui/mac-select';
import { NGUOI_DUNG_QUERY_KEY } from '@/hooks/use-nguoi-dung-hien-tai';
import { goiApi } from '@/lib/api-client';
import { xuLyEscOTimKiem } from '@/lib/keyboard-shortcuts';
import { cn } from '@/lib/utils';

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
  soNguoiDung: number;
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

const TAP_QUYEN_COT_LOI = new Set<string>(QUYEN_QUAN_TRI_COT_LOI);

function MaTranPhanQuyenNoiDung() {
  const queryClient = useQueryClient();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const quyenDinhVi = searchParams.get('quyen')?.trim() ?? '';
  const vaiTroDinhVi = searchParams.get('vaiTro')?.trim() ?? '';

  const [timKiem, setTimKiem] = useState('');
  const [nhomLoc, setNhomLoc] = useState('');
  const [thayDoi, setThayDoi] = useState<Record<string, Set<string>>>({});
  const [roleDangChonLuu, setRoleDangChonLuu] = useState<string | null>(null);
  const [roleCanXacNhan, setRoleCanXacNhan] = useState<VaiTroFull | null>(null);
  const rowRefs = useRef<Record<string, HTMLTableRowElement | null>>({});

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
      toast.success('Đã cập nhật ma trận phân quyền, ghi nhật ký và áp dụng ngay.');
      setRoleDangChonLuu(null);
      setRoleCanXacNhan(null);
      setThayDoi((prev) => {
        const next = { ...prev };
        delete next[vars.vaiTroId];
        return next;
      });
      void queryClient.invalidateQueries({ queryKey: ['vai-tro'] });
      void queryClient.invalidateQueries({ queryKey: NGUOI_DUNG_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: ['nguoi-dung'] });
    },
    onError: (err) => {
      setRoleDangChonLuu(null);
      setRoleCanXacNhan(null);
      toast.error(err instanceof Error ? err.message : 'Lỗi cập nhật phân quyền');
    },
  });

  const roles = useMemo(() => rolesQuery.data ?? [], [rolesQuery.data]);
  const perms = useMemo(() => permsQuery.data ?? [], [permsQuery.data]);

  // Cuon tu dong toi dong quyen duoc dinh vi tu link chup gui Admin
  useEffect(() => {
    if (!quyenDinhVi || perms.length === 0) return;
    const el = rowRefs.current[quyenDinhVi];
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [perms.length, quyenDinhVi]);

  const tuyChonNhom = useMemo(() => {
    const groups = [...new Set(perms.map((p) => p.nhomQuyen))];
    return [
      { value: '', label: 'Tất cả nhóm quyền' },
      ...groups.map((g) => ({ value: g, label: NHAN_NHOM_QUYEN[g] ?? g })),
    ];
  }, [perms]);

  const permsHienThi = useMemo(() => {
    const q = timKiem.trim().toLowerCase();
    return perms.filter((p) => {
      if (nhomLoc && p.nhomQuyen !== nhomLoc) return false;
      if (q) {
        const hay = `${p.maQuyen} ${p.tenQuyen} ${NHAN_NHOM_QUYEN[p.nhomQuyen] ?? p.nhomQuyen}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [nhomLoc, perms, timKiem]);

  function layTapQuyen(role: VaiTroFull): Set<string> {
    return thayDoi[role.id] ?? new Set(role.quyen.map((q) => q.id));
  }

  function coThayDoiChuaLuu(role: VaiTroFull): boolean {
    const draft = thayDoi[role.id];
    if (!draft) return false;
    const goc = new Set(role.quyen.map((q) => q.id));
    if (draft.size !== goc.size) return true;
    for (const id of draft) {
      if (!goc.has(id)) return true;
    }
    return false;
  }

  function toggleQuyen(role: VaiTroFull, perm: QuyenItem, checked: boolean) {
    if (
      role.maVaiTro === MA_VAI_TRO.QUAN_TRI_HE_THONG &&
      TAP_QUYEN_COT_LOI.has(perm.maQuyen) &&
      !checked
    ) {
      toast.warning(
        `Quyền "${perm.maQuyen}" là quyền quản trị cốt lõi, không thể gỡ khỏi Quản trị hệ thống.`,
      );
      return;
    }
    setThayDoi((prev) => {
      const base = prev[role.id] ?? new Set(role.quyen.map((q) => q.id));
      const nextSet = new Set(base);
      if (checked) nextSet.add(perm.id);
      else nextSet.delete(perm.id);
      return { ...prev, [role.id]: nextSet };
    });
  }

  function boThayDoiVaiTro(vaiTroId: string) {
    setThayDoi((prev) => {
      const next = { ...prev };
      delete next[vaiTroId];
      return next;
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

  const vaiTroDinhViObj = vaiTroDinhVi ? roles.find((r) => r.maVaiTro === vaiTroDinhVi) : undefined;
  const quyenDinhViObj = quyenDinhVi ? perms.find((p) => p.maQuyen === quyenDinhVi) : undefined;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold">Ma trận phân quyền</h1>
          <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
            Bật hoặc thu hồi quyền theo từng Vai trò. Thay đổi có hiệu lực ngay lập tức ở máy chủ.
          </p>
        </div>
      </div>

      {/* Thanh định vị khi Admin mở đường dẫn từ thông báo 403 của nhân viên */}
      {quyenDinhVi ? (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-12)] border border-[var(--primary)]/35 bg-[var(--primary-soft)] px-4 py-3 text-xs"
        >
          <div className="flex items-start gap-2.5 min-w-0">
            <KeyRound className="mt-0.5 h-4 w-4 shrink-0 text-[var(--primary)]" />
            <div className="min-w-0 space-y-0.5">
              <p className="font-semibold text-[var(--primary)]">
                Đang định vị đúng điểm mở quyền theo yêu cầu gửi Admin
              </p>
              <p className="text-[var(--text-primary)]">
                Quyền:{' '}
                <strong className="font-mono">{quyenDinhVi}</strong>
                {quyenDinhViObj ? ` (${quyenDinhViObj.tenQuyen})` : ''}
                {vaiTroDinhVi ? (
                  <>
                    {' '}
                    · Vai trò:{' '}
                    <strong>{vaiTroDinhViObj?.tenVaiTro ?? vaiTroDinhVi}</strong>
                  </>
                ) : null}
              </p>
            </div>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => router.replace(pathname, { scroll: false })}
          >
            <X className="h-3.5 w-3.5" /> Tắt định vị
          </Button>
        </div>
      ) : null}

      {/* Tìm kiếm & lọc nhóm quyền */}
      <div className="mac-card flex flex-wrap items-center gap-2 p-3">
        <div className="relative w-full min-w-0 sm:min-w-[220px] sm:flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
          <Input
            data-phim-tat-tim-kiem="true"
            className="pl-9"
            placeholder="Tìm mã quyền, tên chức năng..."
            value={timKiem}
            onChange={(e) => setTimKiem(e.target.value)}
            onKeyDown={(e) => xuLyEscOTimKiem(e, timKiem, () => setTimKiem(''))}
          />
        </div>
        <MacSelect
          size="sm"
          align="end"
          ariaLabel="Lọc theo nhóm quyền"
          value={nhomLoc}
          onChange={setNhomLoc}
          searchable={false}
          className="w-full sm:w-auto sm:min-w-[200px]"
          options={tuyChonNhom}
        />
      </div>

      <DataTableCard>
        <DataTableScroll className="max-h-[calc(100dvh-250px)] min-h-[280px]">
          <DataTable>
            <DataTableHead>
              <tr>
                <DataTableTh className="md:sticky md:left-0 md:z-20 min-w-[260px] md:bg-[var(--bg-surface-elevated)] py-3 md:shadow-[1px_0_0_var(--border)]">
                  Quyền nghiệp vụ ({permsHienThi.length})
                </DataTableTh>
                {roles.map((r) => {
                  const coSua = coThayDoiChuaLuu(r);
                  const laCotDinhVi = Boolean(vaiTroDinhVi && r.maVaiTro === vaiTroDinhVi);
                  return (
                    <DataTableTh
                      key={r.id}
                      className={cn(
                        'min-w-[136px] px-2.5 py-2 text-center align-top',
                        laCotDinhVi && 'bg-[var(--primary-soft)]/70',
                      )}
                    >
                      <p className="font-semibold text-[var(--text-primary)]">{r.tenVaiTro}</p>
                      <p className="text-xs font-normal text-[var(--text-muted)] tabular-nums">
                        {layTapQuyen(r).size}/{perms.length} quyền · {r.soNguoiDung} TK
                      </p>
                      <div className="mt-1.5 flex items-center justify-center gap-1">
                        <Button
                          type="button"
                          size="sm"
                          variant={coSua ? 'primary' : 'secondary'}
                          disabled={!coSua}
                          className="min-h-[30px] px-2.5 text-xs"
                          dangTai={roleDangChonLuu === r.id && luuMutation.isPending}
                          onClick={() => setRoleCanXacNhan(r)}
                        >
                          <Save className="h-3 w-3" /> {coSua ? 'Lưu*' : 'Lưu'}
                        </Button>
                        {coSua ? (
                          <button
                            type="button"
                            onClick={() => boThayDoiVaiTro(r.id)}
                            title="Hoàn tác thay đổi chưa lưu"
                            aria-label={`Hoàn tác thay đổi vai trò ${r.tenVaiTro}`}
                            className="inline-flex h-[30px] w-[30px] items-center justify-center rounded-full text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        ) : null}
                      </div>
                    </DataTableTh>
                  );
                })}
              </tr>
            </DataTableHead>
            <DataTableBody>
              {permsHienThi.map((p) => {
                const laDongDinhVi = Boolean(quyenDinhVi && p.maQuyen === quyenDinhVi);
                return (
                  <DataTableRow
                    key={p.id}
                    ref={(el) => {
                      rowRefs.current[p.maQuyen] = el;
                    }}
                    className={cn(laDongDinhVi && 'bg-[var(--primary-soft)]/60')}
                  >
                    <DataTableTd
                      className={cn(
                        'md:sticky md:left-0 md:z-[1] md:shadow-[1px_0_0_var(--border)] transition-colors duration-150',
                        laDongDinhVi
                          ? 'md:bg-[var(--primary-soft)]'
                          : 'md:bg-[var(--bg-surface)] [@media(hover:hover)_and_(pointer:fine)]:md:group-hover:bg-[var(--bg-surface-elevated)]',
                      )}
                    >
                      <div className="flex flex-wrap items-center gap-1.5">
                        <p className="font-mono text-xs font-semibold text-[var(--primary)]">
                          {p.maQuyen}
                        </p>
                        {laDongDinhVi ? (
                          <span className="rounded-full bg-[var(--primary-solid)] px-2 py-0.5 text-xs font-semibold text-[var(--text-on-primary)] whitespace-nowrap">
                            Cần mở
                          </span>
                        ) : null}
                        {QUYEN_PHAN_HE_DANG_PHAT_TRIEN.has(p.maQuyen) ? (
                          <span className="rounded-full bg-[var(--warning-soft)] px-2 py-0.5 text-xs font-medium text-[var(--warning)] whitespace-nowrap">
                            Đang phát triển
                          </span>
                        ) : null}
                      </div>
                      <p className="text-xs text-[var(--text-secondary)]">{p.tenQuyen}</p>
                      <p className="text-xs text-[var(--text-muted)]">
                        {NHAN_NHOM_QUYEN[p.nhomQuyen] ?? p.nhomQuyen}
                      </p>
                    </DataTableTd>
                    {roles.map((r) => {
                      const checked = layTapQuyen(r).has(p.id);
                      const laQuyenBaoVe =
                        r.maVaiTro === MA_VAI_TRO.QUAN_TRI_HE_THONG &&
                        TAP_QUYEN_COT_LOI.has(p.maQuyen);
                      const laODinhVi =
                        laDongDinhVi && Boolean(vaiTroDinhVi && r.maVaiTro === vaiTroDinhVi);
                      return (
                        <DataTableTd
                          key={r.id}
                          className={cn(
                            'px-2.5 text-center',
                            laODinhVi && 'bg-[var(--primary-soft)] ring-2 ring-inset ring-[var(--primary)]',
                          )}
                        >
                          <div className="flex items-center justify-center gap-1">
                            <Checkbox
                              aria-label={`${r.tenVaiTro} - ${p.maQuyen}`}
                              checked={checked}
                              disabled={laQuyenBaoVe}
                              onCheckedChange={(v) => toggleQuyen(r, p, Boolean(v))}
                            />
                            {laQuyenBaoVe ? (
                              <span title="Quyền quản trị cốt lõi được bảo vệ chống tự khóa">
                                <Lock
                                  className="h-3 w-3 text-[var(--text-muted)]"
                                  aria-hidden="true"
                                />
                              </span>
                            ) : null}
                          </div>
                        </DataTableTd>
                      );
                    })}
                  </DataTableRow>
                );
              })}
            </DataTableBody>
          </DataTable>
        </DataTableScroll>
      </DataTableCard>

      <ConfirmDestructiveDialog
        open={Boolean(roleCanXacNhan)}
        onOpenChange={(open) => !open && setRoleCanXacNhan(null)}
        tieuDe={`Lưu phân quyền cho vai trò "${roleCanXacNhan?.tenVaiTro ?? ''}"?`}
        moTa={
          roleCanXacNhan
            ? `Áp dụng ${layTapQuyen(roleCanXacNhan).size} quyền cho vai trò này (${roleCanXacNhan.soNguoiDung} tài khoản đang sử dụng) và ghi nhật ký kiểm toán. Thay đổi có hiệu lực ngay lập tức.`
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

export default function MaTranPhanQuyenPage() {
  return (
    <BaoVeTrang quyenYeuCau={MA_QUYEN.VAI_TRO_QUAN_LY} tenChucNang="Quản lý ma trận phân quyền">
      <Suspense fallback={<Skeleton className="h-96 w-full" />}>
        <MaTranPhanQuyenNoiDung />
      </Suspense>
    </BaoVeTrang>
  );
}

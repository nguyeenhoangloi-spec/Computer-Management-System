'use client';

import { MA_QUYEN, MA_VAI_TRO } from '@qltsbv/types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  IconChimNen,
  Plus,
  ShieldCheck,
  Trash2,
  UserCheck,
  type MacIconProps,
} from '@/components/icons/qltsbv-icons';
import Link from 'next/link';
import { useState, type ComponentType, type CSSProperties } from 'react';
import { toast } from 'sonner';
import { BaoVeTrang } from '@/components/phan-quyen/bao-ve-quyen';
import { ConfirmDestructiveDialog } from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogScrollEdge,
  DialogTitle,
} from '@/components/ui/dialog';
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/empty-error-state';
import { FormActions, FormField, FormSection } from '@/components/ui/form-section';
import { Input } from '@/components/ui/input';
import { PageHeader } from '@/components/ui/page-header';
import { goiApi } from '@/lib/api-client';
import { dinhDangSo } from '@/lib/format';
import { TEN_TRANG, chuanHoaTenVaiTro } from '@/lib/thuat-ngu';

interface VaiTroRow {
  id: string;
  maVaiTro: string;
  tenVaiTro: string;
  moTa: string | null;
  laHeThong: boolean;
  soNguoiDung: number;
  quyen: Array<{ id: string; maQuyen: string; tenQuyen: string }>;
}

const ICON_THEO_MA_VAI_TRO: Record<string, ComponentType<MacIconProps>> = {
  [MA_VAI_TRO.ROOT]: ShieldCheck,
  [MA_VAI_TRO.QUAN_TRI_CO_BAN]: UserCheck,
};

function layIconVaiTro(vt: VaiTroRow): ComponentType<MacIconProps> {
  return ICON_THEO_MA_VAI_TRO[vt.maVaiTro] ?? (vt.laHeThong ? ShieldCheck : UserCheck);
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
      toast.success('Đã tạo vai trò.');
      setMoTao(false);
      setMaVaiTro('');
      setTenVaiTro('');
      setMoTa('');
      void queryClient.invalidateQueries({ queryKey: ['vai-tro'] });
    },
    onError: (err) =>
      toast.error(err instanceof Error ? err.message : 'Không thể tạo vai trò. Vui lòng thử lại.'),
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
      toast.error(err instanceof Error ? err.message : 'Không thể xóa vai trò. Vui lòng thử lại.');
    },
  });

  return (
    <div className="space-y-4">
      <PageHeader
        title={TEN_TRANG.VAI_TRO}
        className="gap-3"
        actionsClassName="w-auto"
        actions={
          <>
            <Button asChild variant="outline" size="sm">
              <Link href="/quan-tri/phan-quyen">Phân quyền</Link>
            </Button>
            <Button type="button" size="sm" onClick={() => setMoTao(true)}>
              <Plus className="h-3.5 w-3.5" /> Tạo vai trò
            </Button>
          </>
        }
      />

      {rolesQuery.isLoading ? (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className="mac-card space-y-3 p-4">
              <div className="flex items-center justify-between gap-2">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-5 w-16 rounded-full" />
              </div>
              <Skeleton className="h-3.5 w-full" />
              <Skeleton className="h-3.5 w-2/3" />
            </div>
          ))}
        </div>
      ) : rolesQuery.isError ? (
        <ErrorState
          tieuDe="Chưa tải được danh sách vai trò"
          thongDiep={
            rolesQuery.error instanceof Error
              ? rolesQuery.error.message
              : 'Hệ thống tạm thời chưa phản hồi.\nNhấn "Thử lại" để tải lại danh sách.'
          }
          onThuLai={() => void rolesQuery.refetch()}
        />
      ) : (rolesQuery.data ?? []).length === 0 ? (
        <EmptyState
          bieuTuong={ShieldCheck}
          tieuDe="Chưa có vai trò"
          moTa="Tạo vai trò để gán tập quyền truy cập phù hợp cho các tài khoản trong bệnh viện."
          hanhDong={
            <Button type="button" variant="outline" size="sm" onClick={() => setMoTao(true)}>
              <Plus className="h-3.5 w-3.5" /> Tạo vai trò
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {(rolesQuery.data ?? []).map((vt, idx) => {
            const RoleIcon = layIconVaiTro(vt);
            return (
              <div
                key={vt.id}
                style={{ '--stagger-i': idx } as CSSProperties}
                className="mac-card mac-stagger-item relative min-w-0 overflow-hidden flex flex-col justify-between space-y-3 p-4"
              >
                <IconChimNen
                  tone={vt.laHeThong ? 'emerald' : 'blue'}
                  className="-bottom-4 -right-3 opacity-[0.07] dark:opacity-[0.09]"
                >
                  <RoleIcon className="h-24 w-24" strokeWidth={1.15} />
                </IconChimNen>
                <div className="relative z-10 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <p className="min-w-0 text-sm font-medium text-[var(--text-primary)] [overflow-wrap:anywhere]">
                      {chuanHoaTenVaiTro(vt.tenVaiTro, vt.maVaiTro)}
                    </p>
                    {vt.laHeThong ? (
                      <span className="shrink-0 whitespace-nowrap rounded-full bg-[var(--bg-subtle)] px-2 py-0.5 text-[length:var(--text-caption)] font-medium text-[var(--text-primary)] opacity-80">
                        Hệ thống
                      </span>
                    ) : (
                      <span className="shrink-0 whitespace-nowrap rounded-full bg-[var(--info-soft)] px-2 py-0.5 text-[length:var(--text-caption)] font-medium text-[var(--info)]">
                        Tùy chỉnh
                      </span>
                    )}
                  </div>
                  {vt.moTa ? (
                    <p className="mt-1.5 text-[length:var(--text-caption)] leading-relaxed text-[var(--text-primary)] [overflow-wrap:anywhere]">
                      {vt.moTa}
                    </p>
                  ) : null}
                </div>
                <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 pt-2 text-[length:var(--text-caption)]">
                  <span className="min-w-0 tabular-nums text-[var(--text-primary)] [overflow-wrap:anywhere]">
                    {dinhDangSo(vt.quyen.length)} quyền · {dinhDangSo(vt.soNguoiDung)} tài khoản
                  </span>
                  {!vt.laHeThong ? (
                    <button
                      type="button"
                      disabled={vt.soNguoiDung > 0}
                      title={
                        vt.soNguoiDung > 0
                          ? `Đang gán cho ${dinhDangSo(vt.soNguoiDung)} tài khoản — gỡ khỏi các tài khoản trước khi xóa`
                          : `Xóa vai trò ${chuanHoaTenVaiTro(vt.tenVaiTro, vt.maVaiTro)}`
                      }
                      onClick={() => setVaiTroCanXoa(vt)}
                      className="shrink-0 inline-flex min-h-[44px] md:min-h-0 items-center gap-1 rounded-full px-3 md:px-2 py-1 text-[var(--error)] transition-[background-color,transform] duration-[var(--duration-fast)] ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--error-soft)] active:scale-[0.97] cursor-pointer disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:bg-transparent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--error)]"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Xóa
                    </button>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Dialog
        open={moTao}
        onOpenChange={(open) => {
          if (!taoMutation.isPending) setMoTao(open);
        }}
      >
        <DialogContent className="relative flex max-w-[420px] flex-col overflow-hidden p-0">
          <DialogScrollEdge viTri="top" />
          <DialogHeader className="pointer-events-none absolute inset-x-0 top-0 z-20 mb-0 px-4 pb-2 pt-3.5 pr-12 sm:px-4 sm:pt-3.5 sm:pr-12">
            <DialogTitle>Tạo vai trò</DialogTitle>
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
            className="relative flex min-h-0 flex-1 flex-col overflow-hidden"
          >
            <div className="mac-scroll-clean min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-3.5 pb-[72px] pt-[48px] [scroll-padding-bottom:80px] [scroll-padding-top:56px] sm:px-4">
              <FormSection>
                <FormField nhan="Mã vai trò" htmlFor="vt-ma" batBuoc>
                  <Input
                    id="vt-ma"
                    required
                    kieuNhap="ma-snake-case"
                    maxLength={64}
                    value={maVaiTro}
                    onChange={(e) => setMaVaiTro(e.target.value)}
                    placeholder="Ví dụ: ky_thuat_vien"
                    className="font-mono placeholder:font-sans"
                  />
                </FormField>
                <FormField nhan="Tên vai trò" htmlFor="vt-ten" batBuoc>
                  <Input
                    id="vt-ten"
                    required
                    maxLength={120}
                    value={tenVaiTro}
                    onChange={(e) => setTenVaiTro(e.target.value)}
                    placeholder="Ví dụ: Kỹ thuật viên CNTT"
                  />
                </FormField>
                <FormField nhan="Mô tả" htmlFor="vt-mota">
                  <Input
                    id="vt-mota"
                    maxLength={500}
                    value={moTa}
                    onChange={(e) => setMoTa(e.target.value)}
                    placeholder="Mô tả chức năng, nhiệm vụ của vai trò"
                  />
                </FormField>
              </FormSection>
            </div>
            <DialogScrollEdge viTri="bottom" />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 px-3.5 pb-3.5 pt-4 sm:px-4">
              <FormActions className="pointer-events-auto gap-2 pt-0">
                <Button
                  type="button"
                  variant="outline"
                  disabled={taoMutation.isPending}
                  onClick={() => setMoTao(false)}
                  className="min-w-[80px] font-medium"
                >
                  Hủy
                </Button>
                <Button
                  type="submit"
                  dangTai={taoMutation.isPending}
                  className="min-w-[112px]">
                  Tạo vai trò
                </Button>
              </FormActions>
            </div>
          </form>
        </DialogContent>
      </Dialog>
      <ConfirmDestructiveDialog
        open={Boolean(vaiTroCanXoa)}
        onOpenChange={(open) => !open && setVaiTroCanXoa(null)}
        tieuDe={`Xóa vai trò "${chuanHoaTenVaiTro(vaiTroCanXoa?.tenVaiTro, vaiTroCanXoa?.maVaiTro)}"?`}
        moTa={
          (vaiTroCanXoa?.soNguoiDung ?? 0) > 0
            ? `Đang gán cho ${dinhDangSo(vaiTroCanXoa?.soNguoiDung ?? 0)} tài khoản. Hãy gỡ khỏi các tài khoản trước.`
            : 'Thao tác này không thể hoàn tác.'
        }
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
    <BaoVeTrang quyenYeuCau={MA_QUYEN.VAI_TRO_QUAN_LY} tenChucNang="Quản lý vai trò">
      <QuanTriVaiTroNoiDung />
    </BaoVeTrang>
  );
}

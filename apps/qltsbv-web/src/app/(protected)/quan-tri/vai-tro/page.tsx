'use client';

import { MA_QUYEN, MA_VAI_TRO } from '@qltsbv/types';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  KeyRound,
  Plus,
  Trash2,
} from '@/components/icons/qltsbv-icons';
import Link from 'next/link';
import { useState } from 'react';
import { toast } from 'sonner';
import {
  MobileFloatingFab,
  MobileTopPillActions,
} from '@/components/layout/mobile-header-slot';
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
import { RoleCustomIcon, RoleSystemIcon } from '@/components/ui/status-badge';
import { useHienSauTaiLanh } from '@/hooks/use-hien-sau-tai-lanh';
import { goiApi } from '@/lib/api-client';
import { dinhDangSo } from '@/lib/format';
import { TEN_TRANG, chuanHoaTenVaiTro } from '@/lib/thuat-ngu';
import { cn } from '@/lib/utils';

interface VaiTroRow {
  id: string;
  maVaiTro: string;
  tenVaiTro: string;
  moTa: string | null;
  laHeThong: boolean;
  soNguoiDung: number;
  quyen: Array<{ id: string; maQuyen: string; tenQuyen: string }>;
}

function laVaiTroHeThong(vt: VaiTroRow): boolean {
  return vt.laHeThong || vt.maVaiTro === MA_VAI_TRO.ROOT;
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
    placeholderData: keepPreviousData,
  });

  const canRevealSauTaiLanh = useHienSauTaiLanh(rolesQuery.isLoading);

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
    <div className="space-y-3 md:space-y-4">
      {/* Mobile (< 768px): Đưa lối tắt Phân quyền lên viên thuốc góc trên phải & nút + Tạo vai trò xuống FAB góc dưới phải */}
      <MobileTopPillActions>
        <Link
          href="/quan-tri/phan-quyen"
          aria-label="Mở ma trận phân quyền"
          title="Ma trận phân quyền"
          className="relative inline-flex h-[40px] w-[40px] shrink-0 items-center justify-center rounded-full bg-transparent text-[var(--text-primary)] transition-transform duration-[110ms] ease-[var(--ease-out)] active:scale-[0.9] after:absolute after:-inset-0.5 after:content-[''] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)]"
        >
          <KeyRound className="h-[19px] w-[19px]" aria-hidden="true" />
        </Link>
      </MobileTopPillActions>

      <MobileFloatingFab>
        <button
          type="button"
          aria-label="Tạo vai trò mới"
          onClick={() => setMoTao(true)}
          className="tg-primary-fab inline-flex h-[52px] w-[52px] cursor-pointer items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
        >
          <Plus className="h-6 w-6" strokeWidth={2.2} aria-hidden="true" />
        </button>
      </MobileFloatingFab>

      <div className="flex items-center justify-between gap-2 px-1 text-[length:var(--text-caption)] tabular-nums text-[var(--text-primary)] md:hidden">
        <span className="font-medium opacity-70">
          {rolesQuery.data ? `${dinhDangSo(rolesQuery.data.length)} vai trò` : 'Danh sách vai trò'}
        </span>
      </div>

      <PageHeader
        title={TEN_TRANG.VAI_TRO}
        className="hidden gap-3 md:flex"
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
        <div
          className="mac-skeleton-delayed grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3"
          aria-busy="true"
        >
          {Array.from({ length: 3 }).map((_, idx) => (
            <div key={idx} className="mac-card flex flex-col justify-between p-5">
              <div>
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <Skeleton className="h-7 w-7 rounded-lg" />
                    <Skeleton className="h-5 w-36" />
                  </div>
                  <Skeleton className="h-6 w-20 rounded-full" />
                </div>
                <Skeleton className="mt-3.5 h-4 w-full" />
                <Skeleton className="mt-1.5 h-4 w-2/3" />
              </div>
              <div className="mt-5 flex items-center justify-between border-t border-[var(--tg-mobile-hairline)] pt-3.5 md:border-[var(--border)]">
                <Skeleton className="h-4 w-40" />
                <Skeleton className="h-4 w-12" />
              </div>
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
          minhHoa="trang-thai/bao-mat"
          tieuDe="Chưa có vai trò"
          moTa="Tạo vai trò để gán tập quyền truy cập phù hợp cho các tài khoản trong bệnh viện."
          hanhDong={
            <Button type="button" variant="outline" size="sm" onClick={() => setMoTao(true)}>
              <Plus className="h-3.5 w-3.5" /> Tạo vai trò
            </Button>
          }
        />
      ) : (
        <div
          className={cn(
            'grid grid-cols-1 gap-4 md:grid-cols-2 transition-opacity duration-[var(--duration-fast)] ease-[var(--ease-out)]',
            (rolesQuery.data?.length ?? 0) >= 3 && 'lg:grid-cols-3',
            canRevealSauTaiLanh && 'mac-content-reveal',
            rolesQuery.isPlaceholderData && 'opacity-75',
          )}
        >
          {(rolesQuery.data ?? []).map((vt) => {
            const heThong = laVaiTroHeThong(vt);
            return (
              <article
                key={vt.id}
                className="mac-card flex min-w-0 flex-col justify-between p-5"
              >
                <div className="min-w-0">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-2.5">
                      {heThong ? (
                        <RoleSystemIcon className="h-7 w-7" />
                      ) : (
                        <RoleCustomIcon className="h-7 w-7" />
                      )}
                      <h2 className="min-w-0 text-[length:var(--text-section-title)] font-semibold leading-snug text-[var(--text-primary)] [overflow-wrap:anywhere]">
                        {chuanHoaTenVaiTro(vt.tenVaiTro, vt.maVaiTro)}
                      </h2>
                    </div>
                    {vt.laHeThong ? (
                      <span className="shrink-0 whitespace-nowrap rounded-full bg-[var(--bg-subtle)] px-2.5 py-0.5 text-[length:var(--text-caption)] font-medium text-[var(--text-primary)] opacity-80">
                        Hệ thống
                      </span>
                    ) : (
                      <span className="shrink-0 whitespace-nowrap rounded-full bg-[var(--primary-soft)] px-2.5 py-0.5 text-[length:var(--text-caption)] font-medium text-[var(--primary)]">
                        Tùy chỉnh
                      </span>
                    )}
                  </div>
                  {vt.moTa ? (
                    <p className="mt-3 text-[length:var(--text-label)] leading-relaxed text-[var(--text-primary)] opacity-80 [overflow-wrap:anywhere]">
                      {vt.moTa}
                    </p>
                  ) : null}
                </div>
                <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--tg-mobile-hairline)] pt-3.5 text-[length:var(--text-label)] md:border-[var(--border)]">
                  <div className="flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-0.5 tabular-nums text-[var(--text-primary)]">
                    <span>
                      <strong className="font-semibold">{dinhDangSo(vt.quyen.length)}</strong>{' '}
                      <span className="opacity-80">quyền</span>
                    </span>
                    <span aria-hidden="true" className="opacity-35">
                      │
                    </span>
                    <span>
                      <strong className="font-semibold">{dinhDangSo(vt.soNguoiDung)}</strong>{' '}
                      <span className="opacity-80">tài khoản</span>
                    </span>
                  </div>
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
                      className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 font-medium text-[var(--error)] transition-[background-color,opacity] duration-[var(--duration-fast)] ease-[var(--ease-out)] md:min-h-0 md:px-2.5 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--error-soft)] disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:bg-transparent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--error)]"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                      <span>Xóa</span>
                    </button>
                  ) : null}
                </div>
              </article>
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
                  variant="control"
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
            ? `Đang gán cho ${dinhDangSo(vaiTroCanXoa?.soNguoiDung ?? 0)} tài khoản.\nHãy gỡ khỏi các tài khoản trước khi xóa.`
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

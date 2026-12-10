'use client';

import {
  CHE_DO_QUYEN_RIENG,
  NHAN_NHOM_QUYEN,
  QUYEN_QUAN_TRI_COT_LOI,
  type CheDoQuyenRieng,
  type QuyenRiengItem,
} from '@qltsbv/types';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';
import { IconChimNen, KeyRound, Lock, Search } from '@/components/icons/qltsbv-icons';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogScrollEdge,
  DialogTitle,
} from '@/components/ui/dialog';
import { FormActions, FormSection } from '@/components/ui/form-section';
import { Input } from '@/components/ui/input';
import { NGUOI_DUNG_QUERY_KEY, useNguoiDungHienTai } from '@/hooks/use-nguoi-dung-hien-tai';
import { goiApi } from '@/lib/api-client';
import { cn } from '@/lib/utils';

export interface QuyenThamChieu {
  id: string;
  maQuyen: string;
  tenQuyen: string;
  nhomQuyen: string;
}

export interface TaiKhoanPhanQuyenTarget {
  id: string;
  tenDangNhap: string;
  hoTen: string;
  vaiTro: Array<{ id: string; maVaiTro: string; tenVaiTro: string }>;
  quyenTuVaiTro: string[];
  quyenRieng: QuyenRiengItem[];
}

type TrangThaiChon = 'MAC_DINH' | CheDoQuyenRieng;

const TAP_QUYEN_COT_LOI = new Set<string>(QUYEN_QUAN_TRI_COT_LOI);

export function QuyenRiengTaiKhoanDialog({
  taiKhoan,
  tatCaQuyen,
  quyenDinhVi,
  onDong,
}: {
  taiKhoan: TaiKhoanPhanQuyenTarget | null;
  tatCaQuyen: QuyenThamChieu[];
  quyenDinhVi?: string;
  onDong: () => void;
}) {
  if (!taiKhoan) return null;

  return (
    <QuyenRiengTaiKhoanDialogNoiDung
      key={`${taiKhoan.id}-${quyenDinhVi ?? ''}`}
      taiKhoan={taiKhoan}
      tatCaQuyen={tatCaQuyen}
      quyenDinhVi={quyenDinhVi}
      onDong={onDong}
    />
  );
}

function QuyenRiengTaiKhoanDialogNoiDung({
  taiKhoan,
  tatCaQuyen,
  quyenDinhVi,
  onDong,
}: {
  taiKhoan: TaiKhoanPhanQuyenTarget;
  tatCaQuyen: QuyenThamChieu[];
  quyenDinhVi?: string;
  onDong: () => void;
}) {
  const queryClient = useQueryClient();
  const { nguoiDung } = useNguoiDungHienTai();
  const [timKiem, setTimKiem] = useState('');
  const [lyDoChung, setLyDoChung] = useState(taiKhoan.quyenRieng[0]?.lyDo ?? '');
  const [thuHoiPhien, setThuHoiPhien] = useState(false);
  const [overrideMap, setOverrideMap] = useState<Record<string, CheDoQuyenRieng | undefined>>(() => {
    const init: Record<string, CheDoQuyenRieng | undefined> = {};
    for (const qr of taiKhoan.quyenRieng) {
      init[qr.quyenId] = qr.cheDo;
    }
    return init;
  });
  const itemRefs = useRef<Record<string, HTMLDivElement | null>>({});

  useEffect(() => {
    if (!quyenDinhVi) return;
    const t = setTimeout(() => {
      itemRefs.current[quyenDinhVi]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 120);
    return () => clearTimeout(t);
  }, [quyenDinhVi]);

  const rolePermSet = useMemo(() => new Set(taiKhoan.quyenTuVaiTro), [taiKhoan.quyenTuVaiTro]);

  const danhSachLoc = useMemo(() => {
    const q = timKiem.trim().toLowerCase();
    return tatCaQuyen.filter((p) => {
      if (!q) return true;
      return `${p.maQuyen} ${p.tenQuyen} ${NHAN_NHOM_QUYEN[p.nhomQuyen] ?? p.nhomQuyen}`
        .toLowerCase()
        .includes(q);
    });
  }, [tatCaQuyen, timKiem]);

  const luuMutation = useMutation({
    mutationFn: () => {
      const danhSach = Object.entries(overrideMap)
        .filter((entry): entry is [string, CheDoQuyenRieng] => entry[1] !== undefined)
        .map(([quyenId, cheDo]) => ({
          quyenId,
          cheDo,
          lyDo: lyDoChung.trim() || null,
        }));
      return goiApi<{
        soQuyenCapThem: number;
        soQuyenThuHoi: number;
        soPhienDaThuHoi: number;
      }>(`/nguoi-dung/${taiKhoan.id}/quyen-rieng`, {
        method: 'PUT',
        body: JSON.stringify({ danhSach, thuHoiPhien }),
      });
    },
    onSuccess: (res) => {
      toast.success(
        `Đã lưu phân quyền riêng (+${res.soQuyenCapThem} cấp thêm, −${res.soQuyenThuHoi} thu hồi). Hiệu lực ngay lập tức.`,
      );
      void queryClient.invalidateQueries({ queryKey: ['nguoi-dung'] });
      void queryClient.invalidateQueries({ queryKey: NGUOI_DUNG_QUERY_KEY });
      onDong();
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : 'Lỗi cập nhật quyền riêng');
    },
  });

  const laChinhMinh = nguoiDung?.id === taiKhoan.id;
  const soCapThem = Object.values(overrideMap).filter(
    (v) => v === CHE_DO_QUYEN_RIENG.CAP_THEM,
  ).length;
  const soThuHoi = Object.values(overrideMap).filter(
    (v) => v === CHE_DO_QUYEN_RIENG.THU_HOI,
  ).length;

  function datTrangThai(perm: QuyenThamChieu, next: TrangThaiChon) {
    if (
      laChinhMinh &&
      next === CHE_DO_QUYEN_RIENG.THU_HOI &&
      TAP_QUYEN_COT_LOI.has(perm.maQuyen)
    ) {
      toast.warning(`Không thể tự thu hồi quyền quản trị cốt lõi (${perm.maQuyen}) của chính mình.`);
      return;
    }
    setOverrideMap((prev) => {
      const copy = { ...prev };
      if (next === 'MAC_DINH') {
        delete copy[perm.id];
      } else {
        copy[perm.id] = next;
      }
      return copy;
    });
  }

  return (
    <Dialog open={Boolean(taiKhoan)} onOpenChange={(o) => !o && !luuMutation.isPending && onDong()}>
      <DialogContent className="relative flex max-w-[700px] flex-col overflow-hidden p-0">
        <div
          aria-hidden="true"
          className="khong-in pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]"
        >
          <IconChimNen tone="emerald" className="-bottom-6 -right-4">
            <KeyRound className="h-44 w-44" strokeWidth={1.15} />
          </IconChimNen>
        </div>

        <DialogScrollEdge viTri="top" className="h-[96px] sm:h-[82px]" />
        <DialogHeader className="pointer-events-none absolute inset-x-0 top-0 z-20 mb-0 px-4 pb-2.5 pt-3.5 pr-12 sm:px-4 sm:pt-3.5 sm:pr-12">
          <DialogTitle>Cấp thêm &amp; Thu hồi quyền riêng — {taiKhoan.hoTen}</DialogTitle>
          <DialogDescription>
            Tài khoản <span className="font-mono font-semibold">{taiKhoan.tenDangNhap}</span> (
            {taiKhoan.vaiTro.map((v) => v.tenVaiTro).join(', ') || 'Chưa gán vai trò'})
          </DialogDescription>
        </DialogHeader>

        <div className="mac-scroll-clean relative z-10 min-h-0 flex-1 space-y-2.5 overflow-y-auto overscroll-contain px-3.5 pb-[72px] pt-[84px] [scroll-padding-bottom:80px] [scroll-padding-top:88px] sm:px-4 sm:pt-[68px]">
          {quyenDinhVi ? (
            <div className="rounded-[var(--radius-8)] bg-[var(--primary-soft)] px-3.5 py-2.5 text-xs text-[var(--primary)]">
              Đang định vị quyền theo yêu cầu gửi Admin:{' '}
              <strong className="font-mono">{quyenDinhVi}</strong> — hãy chọn{' '}
              <strong>+ Cấp thêm</strong> để mở ngay cho tài khoản này.
            </div>
          ) : null}

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="relative min-w-[200px] flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
              <Input
                className="pl-9"
                placeholder="Tìm mã quyền hoặc tên chức năng..."
                value={timKiem}
                onChange={(e) => setTimKiem(e.target.value)}
              />
            </div>
            <div className="flex items-center gap-2 text-xs tabular-nums">
              <span className="rounded-full bg-[var(--success-soft)] px-2.5 py-1 font-medium text-[var(--success)]">
                +{soCapThem} cấp thêm
              </span>
              <span className="rounded-full bg-[var(--error-soft)] px-2.5 py-1 font-medium text-[var(--error)]">
                −{soThuHoi} thu hồi
              </span>
            </div>
          </div>

          <div className="space-y-2">
            {danhSachLoc.map((p) => {
              const coTuVaiTro = rolePermSet.has(p.maQuyen);
              const override = overrideMap[p.id];
              const trangThai: TrangThaiChon = override ?? 'MAC_DINH';
              const hieuLuc =
                trangThai === CHE_DO_QUYEN_RIENG.CAP_THEM
                  ? true
                  : trangThai === CHE_DO_QUYEN_RIENG.THU_HOI
                    ? false
                    : coTuVaiTro;
              const laDinhVi = Boolean(quyenDinhVi && p.maQuyen === quyenDinhVi);
              const baoVeTuThuHoi = laChinhMinh && TAP_QUYEN_COT_LOI.has(p.maQuyen);

              return (
                <div
                  key={p.id}
                  ref={(el) => {
                    itemRefs.current[p.maQuyen] = el;
                  }}
                  className={cn(
                    'flex flex-col justify-between gap-2 rounded-[var(--radius-8)] px-3.5 py-2.5 sm:flex-row sm:items-center',
                    laDinhVi
                      ? 'bg-[var(--primary-soft)] shadow-[inset_0_0_0_1.5px_var(--primary)]'
                      : 'bg-[var(--bg-inset)]',
                  )}
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-mono text-xs font-semibold text-[var(--text-primary)] [overflow-wrap:anywhere]">
                        {p.maQuyen}
                      </span>
                      <span
                        className={cn(
                          'rounded-full px-2 py-0.5 text-xs font-medium',
                          hieuLuc
                            ? 'bg-[var(--success-soft)] text-[var(--success)]'
                            : 'bg-[var(--bg-subtle)] text-[var(--text-muted)]',
                        )}
                      >
                        {hieuLuc ? 'Đang bật' : 'Đang ẩn/chặn'}
                      </span>
                      <span className="text-xs text-[var(--text-muted)]">
                        ({coTuVaiTro ? 'Có sẵn ở vai trò' : 'Vai trò chưa có'})
                      </span>
                    </div>
                    <p className="text-xs text-[var(--text-primary)] [overflow-wrap:anywhere]">
                      {p.tenQuyen}
                    </p>
                  </div>

                  <div className="inline-flex max-w-full flex-wrap shrink-0 items-center rounded-full bg-[var(--bg-subtle)] p-0.5 text-xs">
                    <button
                      type="button"
                      onClick={() => datTrangThai(p, 'MAC_DINH')}
                      className={cn(
                        'rounded-full px-2.5 py-1 font-medium transition-[background-color,color,transform] duration-150 ease-[var(--ease-out)] active:scale-[0.97] cursor-pointer',
                        trangThai === 'MAC_DINH'
                          ? 'bg-[var(--bg-canvas)] text-[var(--text-primary)] shadow-[var(--shadow-track-thumb)] dark:bg-[var(--apple-gray-4)]'
                          : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]',
                      )}
                    >
                      Theo vai trò
                    </button>
                    <button
                      type="button"
                      onClick={() => datTrangThai(p, CHE_DO_QUYEN_RIENG.CAP_THEM)}
                      className={cn(
                        'rounded-full px-2.5 py-1 font-medium transition-[background-color,color,transform] duration-150 ease-[var(--ease-out)] active:scale-[0.97] cursor-pointer',
                        trangThai === CHE_DO_QUYEN_RIENG.CAP_THEM
                          ? 'bg-[var(--success)] text-white shadow-[var(--shadow-subtle)]'
                          : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]',
                      )}
                    >
                      + Cấp thêm
                    </button>
                    <button
                      type="button"
                      disabled={baoVeTuThuHoi}
                      onClick={() => datTrangThai(p, CHE_DO_QUYEN_RIENG.THU_HOI)}
                      className={cn(
                        'inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-medium transition-[background-color,color,transform] duration-150 ease-[var(--ease-out)] active:scale-[0.97] cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed disabled:active:scale-100',
                        trangThai === CHE_DO_QUYEN_RIENG.THU_HOI
                          ? 'bg-[var(--error)] text-white shadow-[var(--shadow-subtle)]'
                          : 'text-[var(--text-secondary)] hover:text-[var(--error)]',
                      )}
                    >
                      {baoVeTuThuHoi ? <Lock className="h-3 w-3" /> : null}− Thu hồi
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <FormSection className="grid grid-cols-1 gap-3 space-y-0 sm:grid-cols-2 sm:items-center">
            <Input
              aria-label="Lý do điều chỉnh quyền riêng"
              placeholder="Lý do cấp thêm / thu hồi (ghi vào nhật ký)..."
              value={lyDoChung}
              onChange={(e) => setLyDoChung(e.target.value)}
            />
            <label className="flex items-center gap-2 text-xs text-[var(--text-secondary)] cursor-pointer">
              <Checkbox
                checked={thuHoiPhien}
                onCheckedChange={(v) => setThuHoiPhien(Boolean(v))}
              />
              <span>Đăng xuất toàn bộ phiên hiện tại của tài khoản sau khi lưu</span>
            </label>
          </FormSection>
        </div>

        <DialogScrollEdge viTri="bottom" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 px-3.5 pb-3.5 pt-4 sm:px-4">
          <FormActions className="pointer-events-auto gap-2 pt-0">
            <Button
              type="button"
              variant="outline"
              disabled={luuMutation.isPending}
              onClick={onDong}
              className="min-w-[80px] font-semibold"
            >
              Hủy
            </Button>
            <Button
              type="button"
              dangTai={luuMutation.isPending}
              onClick={() => luuMutation.mutate()}
              className="min-w-[136px] font-semibold shadow-[var(--shadow-glass)]"
            >
              Lưu phân quyền riêng
            </Button>
          </FormActions>
        </div>
      </DialogContent>
    </Dialog>
  );
}

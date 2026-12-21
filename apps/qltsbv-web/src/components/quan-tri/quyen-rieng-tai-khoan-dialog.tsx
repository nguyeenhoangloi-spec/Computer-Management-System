'use client';

import {
  CHE_DO_QUYEN_RIENG,
  QUYEN_QUAN_TRI_COT_LOI,
  laNguoiDungRoot,
  type CheDoQuyenRieng,
  type QuyenRiengItem,
} from '@qltsbv/types';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';
import { IconChimNen, KeyRound, Lock } from '@/components/icons/qltsbv-icons';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogScrollEdge,
  DialogTitle,
  useDialogSessionKey,
  useDialogValue,
} from '@/components/ui/dialog';
import { FormActions, FormSection } from '@/components/ui/form-section';
import { Input } from '@/components/ui/input';
import { MacSearchInput } from '@/components/ui/mac-search-input';
import { NGUOI_DUNG_QUERY_KEY, useNguoiDungHienTai } from '@/hooks/use-nguoi-dung-hien-tai';
import { goiApi } from '@/lib/api-client';
import { dinhDangSo } from '@/lib/format';
import {
  QUYEN_DANG_PHAT_TRIEN,
  chuanHoaTenNguoiDung,
  chuanHoaTenQuyen,
  chuanHoaTenVaiTro,
  layNhanNhomQuyen,
  soSanhThuTuQuyen,
} from '@/lib/thuat-ngu';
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
  const open = Boolean(taiKhoan);
  const taiKhoanHienThi = useDialogValue(taiKhoan, open);
  const quyenDinhViHienThi = useDialogValue(quyenDinhVi, open);
  const sessionKey = useDialogSessionKey(open, `${taiKhoan?.id ?? ''}-${quyenDinhVi ?? ''}`);
  const khoaDongRef = useRef(false);
  const xuLyKhoaDong = useCallback((locked: boolean) => {
    khoaDongRef.current = locked;
  }, []);

  return (
    <Dialog open={open} onOpenChange={(o) => !o && !khoaDongRef.current && onDong()}>
      <DialogContent className="relative flex max-w-[700px] flex-col overflow-hidden p-0">
        {taiKhoanHienThi ? (
          <QuyenRiengTaiKhoanDialogNoiDung
            key={sessionKey}
            taiKhoan={taiKhoanHienThi}
            tatCaQuyen={tatCaQuyen}
            quyenDinhVi={quyenDinhViHienThi}
            onKhoaDongChange={xuLyKhoaDong}
            onDong={onDong}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

function QuyenRiengTaiKhoanDialogNoiDung({
  taiKhoan,
  tatCaQuyen,
  quyenDinhVi,
  onKhoaDongChange,
  onDong,
}: {
  taiKhoan: TaiKhoanPhanQuyenTarget;
  tatCaQuyen: QuyenThamChieu[];
  quyenDinhVi?: string;
  onKhoaDongChange: (locked: boolean) => void;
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
      const reduceMotion =
        document.documentElement.dataset.uiLevel === '0' ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      itemRefs.current[quyenDinhVi]?.scrollIntoView({
        behavior: reduceMotion ? 'auto' : 'smooth',
        block: 'center',
      });
    }, 120);
    return () => clearTimeout(t);
  }, [quyenDinhVi]);

  const rolePermSet = useMemo(() => new Set(taiKhoan.quyenTuVaiTro), [taiKhoan.quyenTuVaiTro]);

  const danhSachLoc = useMemo(() => {
    const q = timKiem.trim().toLowerCase();
    return tatCaQuyen
      .filter((p) => {
        if (!q) return true;
        return `${p.maQuyen} ${chuanHoaTenQuyen(p.tenQuyen, p.maQuyen)} ${layNhanNhomQuyen(p.nhomQuyen)}`
          .toLowerCase()
          .includes(q);
      })
      .sort((a, b) => soSanhThuTuQuyen(a.maQuyen, b.maQuyen));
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
        `Đã lưu quyền riêng (+${dinhDangSo(res.soQuyenCapThem)} cấp thêm, −${dinhDangSo(res.soQuyenThuHoi)} thu hồi)${res.soPhienDaThuHoi > 0 ? ` và thu hồi ${dinhDangSo(res.soPhienDaThuHoi)} phiên đăng nhập` : ''}. Thay đổi có hiệu lực ngay.`,
      );
      void queryClient.invalidateQueries({ queryKey: ['nguoi-dung'] });
      void queryClient.invalidateQueries({ queryKey: NGUOI_DUNG_QUERY_KEY });
      onDong();
    },
    onError: (err) => {
      toast.error(
        err instanceof Error ? err.message : 'Không thể cập nhật quyền riêng. Vui lòng thử lại.',
      );
    },
  });

  const laChinhMinh = nguoiDung?.id === taiKhoan.id;
  const taiKhoanLaRoot = laNguoiDungRoot(taiKhoan.vaiTro);
  const quyenDinhViObj = quyenDinhVi
    ? tatCaQuyen.find((q) => q.maQuyen === quyenDinhVi)
    : undefined;
  const vaiTroHienThiStr =
    taiKhoan.vaiTro.map((v) => chuanHoaTenVaiTro(v.tenVaiTro, v.maVaiTro)).join(', ') ||
    'Chưa gán vai trò';
  const soCapThem = Object.values(overrideMap).filter(
    (v) => v === CHE_DO_QUYEN_RIENG.CAP_THEM,
  ).length;
  const soThuHoi = Object.values(overrideMap).filter(
    (v) => v === CHE_DO_QUYEN_RIENG.THU_HOI,
  ).length;

  function datTrangThai(perm: QuyenThamChieu, next: TrangThaiChon) {
    if (taiKhoanLaRoot) {
      toast.warning(
        'Tài khoản có vai trò Quản trị hệ thống luôn có toàn bộ quyền hệ thống và không thể điều chỉnh quyền riêng.',
      );
      return;
    }
    if (
      laChinhMinh &&
      next === CHE_DO_QUYEN_RIENG.THU_HOI &&
      TAP_QUYEN_COT_LOI.has(perm.maQuyen)
    ) {
      toast.warning(
        `Không thể tự thu hồi quyền quản trị cốt lõi "${chuanHoaTenQuyen(perm.tenQuyen, perm.maQuyen)}" của chính mình.`,
      );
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

  useEffect(() => {
    onKhoaDongChange(luuMutation.isPending);
    return () => onKhoaDongChange(false);
  }, [luuMutation.isPending, onKhoaDongChange]);

  return (
    <>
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
          <DialogTitle title={`Quyền riêng — ${chuanHoaTenNguoiDung(taiKhoan.hoTen)}`} className="truncate">
            Quyền riêng — {chuanHoaTenNguoiDung(taiKhoan.hoTen)}
          </DialogTitle>
          <DialogDescription
            title={`${taiKhoan.tenDangNhap} · ${vaiTroHienThiStr}`}
            className="truncate"
          >
            <span className="font-mono font-medium">{taiKhoan.tenDangNhap}</span> ·{' '}
            {vaiTroHienThiStr}
          </DialogDescription>
        </DialogHeader>

        <div className="mac-scroll-clean relative z-10 min-h-0 flex-1 space-y-2.5 overflow-y-auto overscroll-contain px-3.5 pb-[76px] pt-[84px] [scroll-padding-bottom:84px] [scroll-padding-top:88px] sm:px-4 sm:pt-[72px]">
          {taiKhoanLaRoot ? (
            <div className="rounded-[var(--radius-8)] bg-[var(--primary-soft)] px-3.5 py-2.5 text-[length:var(--text-caption)] text-[var(--primary)]">
              Tài khoản có vai trò <strong>Quản trị hệ thống</strong> luôn có toàn bộ quyền hệ thống
              và không thể điều chỉnh quyền riêng.
            </div>
          ) : null}

          {quyenDinhVi ? (
            <div className="rounded-[var(--radius-8)] bg-[var(--primary-soft)] px-3.5 py-2.5 text-[length:var(--text-caption)] text-[var(--primary)]">
              Đang định vị quyền:{' '}
              <strong className={cn(!quyenDinhViObj && 'font-mono')}>
                {quyenDinhViObj
                  ? chuanHoaTenQuyen(quyenDinhViObj.tenQuyen, quyenDinhViObj.maQuyen)
                  : quyenDinhVi}
              </strong>
            </div>
          ) : null}

          <div className="flex flex-wrap items-center justify-between gap-2">
            <MacSearchInput
              className="min-w-[200px] flex-1 sm:w-auto"
              phimTatTimKiem={false}
              placeholder="Tìm theo tên quyền hoặc phân hệ..."
              aria-label="Tìm kiếm theo tên quyền hoặc phân hệ"
              value={timKiem}
              onValueChange={setTimKiem}
              onClear={() => setTimKiem('')}
            />
            <div className="flex items-center gap-2 text-[length:var(--text-caption)] tabular-nums">
              <span className="rounded-full bg-[var(--success-soft)] px-2.5 py-1 font-medium text-[var(--success)]">
                +{dinhDangSo(soCapThem)} cấp thêm
              </span>
              <span className="rounded-full bg-[var(--error-soft)] px-2.5 py-1 font-medium text-[var(--error)]">
                −{dinhDangSo(soThuHoi)} thu hồi
              </span>
            </div>
          </div>

          <div className="space-y-2">
            {danhSachLoc.length === 0 ? (
              <p className="rounded-[var(--radius-8)] bg-[var(--bg-inset)] px-3.5 py-6 text-center text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-75">
                Không tìm thấy quyền phù hợp với từ khóa.
              </p>
            ) : null}
            {danhSachLoc.map((p) => {
              const coTuVaiTro = rolePermSet.has(p.maQuyen);
              const override = overrideMap[p.id];
              const trangThai: TrangThaiChon = override ?? 'MAC_DINH';
              const hieuLuc = taiKhoanLaRoot
                ? true
                : trangThai === CHE_DO_QUYEN_RIENG.CAP_THEM
                  ? true
                  : trangThai === CHE_DO_QUYEN_RIENG.THU_HOI
                    ? false
                    : coTuVaiTro;
              const laDinhVi = Boolean(quyenDinhVi && p.maQuyen === quyenDinhVi);
              const baoVeTuThuHoi = taiKhoanLaRoot || (laChinhMinh && TAP_QUYEN_COT_LOI.has(p.maQuyen));

              return (
                <div
                  key={p.id}
                  ref={(el) => {
                    itemRefs.current[p.maQuyen] = el;
                  }}
                  className={cn(
                    'flex flex-col justify-between gap-2 rounded-[var(--radius-8)] px-3.5 py-2.5 sm:flex-row sm:items-center',
                    laDinhVi
                      ? 'bg-[var(--primary-soft)] shadow-[var(--shadow-selection-soft)]'
                      : 'bg-[var(--bg-inset)]',
                  )}
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[length:var(--text-caption)] font-medium text-[var(--text-primary)] [overflow-wrap:anywhere]">
                        {chuanHoaTenQuyen(p.tenQuyen, p.maQuyen)}
                      </span>
                      {QUYEN_DANG_PHAT_TRIEN.has(p.maQuyen) ? (
                        <span
                          title="Phân hệ này đang phát triển; quyền đã cấp sẽ tự động có hiệu lực khi tính năng ra mắt."
                          className="rounded-full bg-[var(--warning-soft)] px-2 py-0.5 text-[length:var(--text-caption)] font-medium text-[var(--warning)] whitespace-nowrap"
                        >
                          Đang phát triển
                        </span>
                      ) : null}
                      <span
                        className={cn(
                          'rounded-full px-2 py-0.5 text-[length:var(--text-caption)] font-medium',
                          hieuLuc
                            ? 'bg-[var(--success-soft)] text-[var(--success)]'
                            : 'bg-[var(--bg-subtle)] text-[var(--text-primary)]',
                        )}
                      >
                        {hieuLuc ? 'Có quyền' : 'Không có quyền'}
                      </span>
                    </div>
                  </div>

                  <div className="inline-flex max-w-full flex-wrap shrink-0 items-center rounded-full bg-[var(--bg-subtle)] p-0.5 text-[length:var(--text-caption)]">
                    <button
                      type="button"
                      disabled={taiKhoanLaRoot}
                      onClick={() => datTrangThai(p, 'MAC_DINH')}
                      className={cn(
                        'min-h-[40px] sm:min-h-0 rounded-full px-2.5 py-1 font-medium transition-[background-color,color,transform] duration-[var(--duration-fast)] ease-[var(--ease-out)] active:scale-[0.97] cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed disabled:active:scale-100',
                        trangThai === 'MAC_DINH'
                          ? 'bg-[var(--bg-canvas)] text-[var(--text-primary)] shadow-[var(--shadow-track-thumb)] dark:bg-[var(--apple-gray-4)]'
                          : 'text-[var(--text-primary)]',
                      )}
                    >
                      Theo vai trò
                    </button>
                    <button
                      type="button"
                      disabled={taiKhoanLaRoot}
                      onClick={() => datTrangThai(p, CHE_DO_QUYEN_RIENG.CAP_THEM)}
                      className={cn(
                        'min-h-[40px] sm:min-h-0 rounded-full px-2.5 py-1 font-medium transition-[background-color,color,transform] duration-[var(--duration-fast)] ease-[var(--ease-out)] active:scale-[0.97] cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed disabled:active:scale-100',
                        trangThai === CHE_DO_QUYEN_RIENG.CAP_THEM
                          ? 'bg-[var(--primary-solid)] text-[var(--text-on-primary)] shadow-[var(--shadow-subtle)]'
                          : 'text-[var(--text-primary)]',
                      )}
                    >
                      + Cấp thêm
                    </button>
                    <button
                      type="button"
                      disabled={baoVeTuThuHoi}
                      title={
                        taiKhoanLaRoot
                          ? 'Tài khoản Quản trị hệ thống luôn có toàn bộ quyền hệ thống.'
                          : baoVeTuThuHoi
                            ? 'Không thể tự thu hồi quyền quản trị cốt lõi của chính mình.'
                            : undefined
                      }
                      onClick={() => datTrangThai(p, CHE_DO_QUYEN_RIENG.THU_HOI)}
                      className={cn(
                        'inline-flex min-h-[40px] sm:min-h-0 items-center gap-1 rounded-full px-2.5 py-1 font-medium transition-[background-color,color,transform] duration-[var(--duration-fast)] ease-[var(--ease-out)] active:scale-[0.97] cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed disabled:active:scale-100',
                        trangThai === CHE_DO_QUYEN_RIENG.THU_HOI
                          ? 'bg-[var(--error-solid)] text-[var(--text-on-primary)] shadow-[var(--shadow-subtle)]'
                          : 'text-[var(--text-primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--error)]',
                      )}
                    >
                      {baoVeTuThuHoi ? <Lock className="h-3 w-3 shrink-0" aria-hidden="true" /> : null}− Thu hồi
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <FormSection className="grid grid-cols-1 gap-3 space-y-0 sm:grid-cols-2 sm:items-center">
            <Input
              aria-label="Lý do điều chỉnh quyền riêng"
              placeholder="Lý do điều chỉnh quyền riêng (tùy chọn)"
              value={lyDoChung}
              onChange={(e) => setLyDoChung(e.target.value)}
            />
            <label className="flex items-center gap-2 text-[length:var(--text-caption)] text-[var(--text-primary)] cursor-pointer">
              <Checkbox
                checked={thuHoiPhien}
                onCheckedChange={(v) => setThuHoiPhien(Boolean(v))}
              />
              <span>Thu hồi toàn bộ phiên đăng nhập đang hoạt động sau khi lưu</span>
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
              className="min-w-[80px] font-medium"
            >
              Hủy
            </Button>
            <Button
              type="button"
              disabled={taiKhoanLaRoot}
              dangTai={luuMutation.isPending}
              onClick={() => luuMutation.mutate()}
              className="min-w-[116px]"
            >
              Lưu thay đổi
            </Button>
          </FormActions>
        </div>
    </>
  );
}

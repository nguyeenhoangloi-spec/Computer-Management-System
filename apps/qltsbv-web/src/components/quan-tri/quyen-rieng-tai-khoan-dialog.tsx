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
import { thongBao } from '@/lib/thong-bao';
import { Lock, RotateCcw } from '@/components/icons/qltsbv-icons';
import { QuyenRiengDanhSachSkeleton } from '@/components/quan-tri/quyen-rieng-skeleton';
import { Button } from '@/components/ui/button';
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
import { FormActions } from '@/components/ui/form-section';
import { MacSearchInput } from '@/components/ui/mac-search-input';
import { SegmentedCardGroup } from '@/components/ui/segmented-card-group';
import { MacSwitch } from '@/components/ui/switch';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { useHienSauTaiLanh } from '@/hooks/use-hien-sau-tai-lanh';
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

const TAP_QUYEN_COT_LOI = new Set<string>(QUYEN_QUAN_TRI_COT_LOI);

export function QuyenRiengTaiKhoanDialog({
  taiKhoan,
  tatCaQuyen,
  dangTaiQuyen = false,
  quyenDinhVi,
  onDong,
}: {
  taiKhoan: TaiKhoanPhanQuyenTarget | null;
  tatCaQuyen: QuyenThamChieu[];
  dangTaiQuyen?: boolean;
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
      <DialogContent className="relative flex max-w-[var(--popup-w-md)] flex-col overflow-hidden p-0">
        {taiKhoanHienThi ? (
          <QuyenRiengTaiKhoanDialogNoiDung
            key={sessionKey}
            taiKhoan={taiKhoanHienThi}
            tatCaQuyen={tatCaQuyen}
            dangTaiQuyen={dangTaiQuyen}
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
  dangTaiQuyen = false,
  quyenDinhVi,
  onKhoaDongChange,
  onDong,
}: {
  taiKhoan: TaiKhoanPhanQuyenTarget;
  tatCaQuyen: QuyenThamChieu[];
  dangTaiQuyen?: boolean;
  quyenDinhVi?: string;
  onKhoaDongChange: (locked: boolean) => void;
  onDong: () => void;
}) {
  const queryClient = useQueryClient();
  const { nguoiDung } = useNguoiDungHienTai();
  const dangTaiDanhSach = dangTaiQuyen && tatCaQuyen.length === 0;
  const canRevealSauTaiLanh = useHienSauTaiLanh(dangTaiDanhSach);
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

  const nhomQuyenLoc = useMemo(() => {
    const q = timKiem.trim().toLowerCase();
    const daLoc = tatCaQuyen
      .filter((p) => {
        if (!q) return true;
        return `${p.maQuyen} ${chuanHoaTenQuyen(p.tenQuyen, p.maQuyen)} ${layNhanNhomQuyen(p.nhomQuyen)}`
          .toLowerCase()
          .includes(q);
      })
      .sort((a, b) => soSanhThuTuQuyen(a.maQuyen, b.maQuyen));

    const groups: Array<{ nhom: string; nhan: string; items: QuyenThamChieu[] }> = [];
    const map = new Map<string, { nhom: string; nhan: string; items: QuyenThamChieu[] }>();
    for (const item of daLoc) {
      let group = map.get(item.nhomQuyen);
      if (!group) {
        group = {
          nhom: item.nhomQuyen,
          nhan: layNhanNhomQuyen(item.nhomQuyen),
          items: [],
        };
        map.set(item.nhomQuyen, group);
        groups.push(group);
      }
      group.items.push(item);
    }
    return groups;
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
      const chiTiet = [
        `${dinhDangSo(res.soQuyenCapThem)} cấp thêm`,
        `${dinhDangSo(res.soQuyenThuHoi)} thu hồi`,
        ...(res.soPhienDaThuHoi > 0
          ? [`đăng xuất ${dinhDangSo(res.soPhienDaThuHoi)} phiên`]
          : []),
      ].join(' · ');
      thongBao.thanhCong('Đã lưu quyền riêng.', {
        description: `${chiTiet}. Thay đổi có hiệu lực ngay.`,
      });
      void queryClient.invalidateQueries({ queryKey: ['nguoi-dung'] });
      void queryClient.invalidateQueries({ queryKey: NGUOI_DUNG_QUERY_KEY });
      onDong();
    },
    onError: (err) => {
      thongBao.loiApi(err, 'Không thể cập nhật quyền riêng.\nVui lòng thử lại.');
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

  const { soCapThem, soThuHoi } = useMemo(() => {
    let capThem = 0;
    let thuHoi = 0;
    for (const val of Object.values(overrideMap)) {
      if (val === CHE_DO_QUYEN_RIENG.CAP_THEM) capThem += 1;
      else if (val === CHE_DO_QUYEN_RIENG.THU_HOI) thuHoi += 1;
    }
    return { soCapThem: capThem, soThuHoi: thuHoi };
  }, [overrideMap]);
  const tongDieuChinh = soCapThem + soThuHoi;

  function doiBatTatQuyen(perm: QuyenThamChieu, bat: boolean) {
    if (taiKhoanLaRoot) {
      thongBao.canhBao('Không thể điều chỉnh quyền riêng.', {
        description: 'Tài khoản Quản trị hệ thống mặc định có toàn bộ quyền.',
      });
      return;
    }
    if (laChinhMinh && !bat && TAP_QUYEN_COT_LOI.has(perm.maQuyen)) {
      thongBao.canhBao('Không thể tự tắt quyền cốt lõi.', {
        description: `Quyền "${chuanHoaTenQuyen(perm.tenQuyen, perm.maQuyen)}" cần giữ lại cho tài khoản đang dùng.`,
      });
      return;
    }
    const coTuVaiTro = rolePermSet.has(perm.maQuyen);
    setOverrideMap((prev) => {
      const copy = { ...prev };
      if (bat === coTuVaiTro) {
        delete copy[perm.id];
      } else {
        copy[perm.id] = bat ? CHE_DO_QUYEN_RIENG.CAP_THEM : CHE_DO_QUYEN_RIENG.THU_HOI;
      }
      return copy;
    });
  }

  function hoanTacMotQuyen(quyenId: string) {
    if (taiKhoanLaRoot) return;
    setOverrideMap((prev) => {
      if (prev[quyenId] === undefined) return prev;
      const copy = { ...prev };
      delete copy[quyenId];
      return copy;
    });
  }

  function datLaiTheoVaiTro() {
    if (taiKhoanLaRoot) return;
    setOverrideMap({});
  }

  useEffect(() => {
    onKhoaDongChange(luuMutation.isPending);
    return () => onKhoaDongChange(false);
  }, [luuMutation.isPending, onKhoaDongChange]);

  return (
    <>
      <DialogScrollEdge viTri="top" />
      <DialogHeader className="pointer-events-none absolute inset-x-0 top-0 z-20 mb-0 px-4 pb-2 pt-3.5 pr-12 sm:px-4 sm:pt-3.5 sm:pr-12">
        <DialogTitle
          title={`Quyền riêng — ${chuanHoaTenNguoiDung(taiKhoan.hoTen)}`}
          className="truncate"
        >
          Quyền riêng — {chuanHoaTenNguoiDung(taiKhoan.hoTen)}
        </DialogTitle>
        <DialogDescription className="sr-only">
          {taiKhoan.tenDangNhap} — {vaiTroHienThiStr}
        </DialogDescription>
      </DialogHeader>

      <div className="mac-scroll-clean relative z-[1] min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-3.5 pb-[76px] pt-[54px] [scroll-padding-bottom:84px] [scroll-padding-top:60px] sm:px-4">
        <div className="space-y-2.5">
          <MacSearchInput
            className="w-full sm:w-full"
            inputClassName="mac-field-ring-borderless bg-[var(--bg-inset)] focus-visible:bg-[var(--bg-inset)] [[data-ui-panel-mode=right]_&]:bg-[var(--right-sheet-card-bg)] [[data-ui-panel-mode=right]_&]:focus-visible:bg-[var(--right-sheet-card-bg)]"
            phimTatTimKiem={false}
            placeholder="Tìm quyền hoặc phân hệ..."
            aria-label="Tìm kiếm quyền hoặc phân hệ"
            value={timKiem}
            onValueChange={setTimKiem}
            onClear={() => setTimKiem('')}
          />

          <div className="flex flex-wrap items-center justify-between gap-2 px-3 text-[length:var(--text-caption)] leading-snug text-[var(--text-primary)]">
            <span className="min-w-0 truncate opacity-65">
              {tongDieuChinh > 0 ? (
                <span className="tabular-nums opacity-100">
                  Đã điều chỉnh {dinhDangSo(tongDieuChinh)} quyền
                  {soCapThem > 0 && soThuHoi > 0
                    ? ` (${dinhDangSo(soCapThem)} cấp thêm, ${dinhDangSo(soThuHoi)} thu hồi)`
                    : soCapThem > 0
                      ? ` (${dinhDangSo(soCapThem)} cấp thêm)`
                      : ` (${dinhDangSo(soThuHoi)} thu hồi)`}
                </span>
              ) : (
                <>
                  Mặc định theo vai trò <strong className="font-medium">{vaiTroHienThiStr}</strong>
                </>
              )}
            </span>

            {tongDieuChinh > 0 && !taiKhoanLaRoot ? (
              <button
                type="button"
                onClick={datLaiTheoVaiTro}
                className="shrink-0 cursor-pointer rounded-full font-medium text-[var(--primary)] transition-opacity duration-[var(--duration-fast)] [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
              >
                Đặt lại mặc định
              </button>
            ) : null}
          </div>
        </div>

        {taiKhoanLaRoot ? (
          <div className="rounded-[var(--radius-card-sheet)] bg-[var(--primary-soft)] px-4 py-3 text-[length:var(--text-caption)] leading-relaxed text-[var(--primary)]">
            Tài khoản <strong>Quản trị hệ thống</strong> luôn có toàn bộ quyền và không thể điều chỉnh
            quyền riêng.
          </div>
        ) : null}

        {quyenDinhVi ? (
          <div className="rounded-[var(--radius-card-sheet)] bg-[var(--primary-soft)] px-4 py-2.5 text-[length:var(--text-caption)] text-[var(--primary)]">
            Đang định vị quyền:{' '}
            <strong className={cn(!quyenDinhViObj && 'font-mono')}>
              {quyenDinhViObj
                ? chuanHoaTenQuyen(quyenDinhViObj.tenQuyen, quyenDinhViObj.maQuyen)
                : quyenDinhVi}
            </strong>
          </div>
        ) : null}

        {dangTaiDanhSach ? (
          <QuyenRiengDanhSachSkeleton />
        ) : nhomQuyenLoc.length === 0 ? (
          <div className="rounded-[var(--radius-card-sheet)] bg-[var(--bg-inset)] px-4 py-8 text-center text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-70 [[data-ui-panel-mode=right]_&]:bg-[var(--right-sheet-card-bg)]">
            Không tìm thấy quyền phù hợp với từ khóa.
          </div>
        ) : (
          <div className={cn('space-y-[var(--seg-section-gap)]', canRevealSauTaiLanh && 'mac-content-reveal')}>
            {nhomQuyenLoc.map((group) => (
              <SegmentedCardGroup key={group.nhom} tieuDe={group.nhan}>
                {group.items.map((p) => {
                  const tenQuyen = chuanHoaTenQuyen(p.tenQuyen, p.maQuyen);
                  const coTuVaiTro = rolePermSet.has(p.maQuyen);
                  const override = overrideMap[p.id];
                  const hieuLuc = taiKhoanLaRoot
                    ? true
                    : override === CHE_DO_QUYEN_RIENG.CAP_THEM
                      ? true
                      : override === CHE_DO_QUYEN_RIENG.THU_HOI
                        ? false
                        : coTuVaiTro;
                  const daDieuChinh = !taiKhoanLaRoot && override !== undefined;
                  const laDinhVi = Boolean(quyenDinhVi && p.maQuyen === quyenDinhVi);
                  const dangPhatTrien = QUYEN_DANG_PHAT_TRIEN.has(p.maQuyen);
                  const khoaBatTat =
                    taiKhoanLaRoot || (laChinhMinh && TAP_QUYEN_COT_LOI.has(p.maQuyen));
                  const lyDoKhoa = taiKhoanLaRoot
                    ? 'Tài khoản Quản trị hệ thống luôn có toàn bộ quyền.'
                    : 'Không thể tự tắt quyền quản trị cốt lõi của chính mình.';

                  return (
                    <div
                      key={p.id}
                      ref={(el) => {
                        itemRefs.current[p.maQuyen] = el;
                      }}
                      className={cn(
                        'flex min-h-[var(--seg-card-min-h)] items-center justify-between gap-3 px-[var(--seg-card-px)] py-[var(--seg-card-py)] transition-colors duration-[var(--duration-fast)]',
                        laDinhVi
                          ? 'bg-[var(--primary-soft)]'
                          : 'bg-[var(--bg-inset)] [[data-ui-panel-mode=right]_&]:bg-[var(--right-sheet-card-bg)]',
                      )}
                    >
                      <div className="min-w-0 flex-1">
                        <p className="text-[length:var(--seg-card-text-size)] font-medium leading-snug text-[var(--text-primary)] [overflow-wrap:anywhere]">
                          {tenQuyen}
                        </p>
                        {dangPhatTrien || daDieuChinh ? (
                          <p className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-[length:var(--seg-card-label-size)] leading-snug">
                              {daDieuChinh ? (
                                <span
                                  className={
                                    override === CHE_DO_QUYEN_RIENG.CAP_THEM
                                      ? 'font-medium text-[var(--primary)]'
                                      : 'font-medium text-[var(--error)]'
                                  }
                                >
                                  {override === CHE_DO_QUYEN_RIENG.CAP_THEM
                                    ? 'Cấp thêm ngoài vai trò'
                                    : 'Thu hồi khỏi vai trò'}
                                </span>
                              ) : null}
                              {daDieuChinh && dangPhatTrien ? (
                                <span aria-hidden="true" className="opacity-40">
                                  ·
                                </span>
                              ) : null}
                              {dangPhatTrien ? (
                                <span className="text-[var(--text-primary)] opacity-55">
                                  Đang phát triển
                                </span>
                              ) : null}
                            </p>
                          ) : null}
                        </div>

                        <div className="flex shrink-0 items-center gap-2">
                          {daDieuChinh ? (
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <button
                                  type="button"
                                  aria-label={`Đặt lại "${tenQuyen}" theo vai trò`}
                                  onClick={() => hoanTacMotQuyen(p.id)}
                                  className="mac-btn-glass-press inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[var(--text-primary)] opacity-55 transition-[opacity,background-color,transform] duration-[var(--duration-fast)] ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)] [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
                                >
                                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                                </button>
                              </TooltipTrigger>
                              <TooltipContent side="left">Về mặc định vai trò</TooltipContent>
                            </Tooltip>
                          ) : null}

                          {khoaBatTat ? (
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <span className="inline-flex items-center gap-2">
                                  <Lock
                                    className="h-3.5 w-3.5 text-[var(--text-primary)] opacity-45"
                                    aria-hidden="true"
                                  />
                                  <MacSwitch
                                    checked={hieuLuc}
                                    disabled
                                    ariaLabel={tenQuyen}
                                    onCheckedChange={() => {}}
                                  />
                                </span>
                              </TooltipTrigger>
                              <TooltipContent side="left">{lyDoKhoa}</TooltipContent>
                            </Tooltip>
                          ) : (
                            <MacSwitch
                              checked={hieuLuc}
                              ariaLabel={tenQuyen}
                              onCheckedChange={(next) => doiBatTatQuyen(p, next)}
                            />
                          )}
                        </div>
                      </div>
                    );
                  })}
              </SegmentedCardGroup>
            ))}
          </div>
        )}

        <SegmentedCardGroup tieuDe="Tùy chọn áp dụng">
          <div className="flex min-h-[var(--seg-card-min-h)] items-center bg-[var(--bg-inset)] px-[var(--seg-card-px)] py-2.5 [[data-ui-panel-mode=right]_&]:bg-[var(--right-sheet-card-bg)]">
            <input
              type="text"
              data-inline-field="true"
              aria-label="Lý do điều chỉnh quyền riêng"
              placeholder="Lý do điều chỉnh..."
              value={lyDoChung}
              disabled={taiKhoanLaRoot}
              onChange={(e) => setLyDoChung(e.target.value)}
              className="w-full border-0 bg-transparent py-1 text-[length:var(--seg-card-text-size)] leading-snug text-[var(--text-primary)] placeholder:text-[var(--text-primary)] placeholder:opacity-50 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
            />
          </div>
          <div className="flex min-h-[var(--seg-card-min-h)] items-center justify-between gap-3 bg-[var(--bg-inset)] px-[var(--seg-card-px)] py-[var(--seg-card-py)] [[data-ui-panel-mode=right]_&]:bg-[var(--right-sheet-card-bg)]">
            <span className="min-w-0 text-[length:var(--seg-card-text-size)] leading-snug text-[var(--text-primary)]">
              Đăng xuất các phiên đang hoạt động sau khi lưu
            </span>
            <MacSwitch
              checked={thuHoiPhien}
              disabled={taiKhoanLaRoot}
              ariaLabel="Đăng xuất các phiên đang hoạt động sau khi lưu"
              onCheckedChange={setThuHoiPhien}
            />
          </div>
        </SegmentedCardGroup>
      </div>

      <DialogScrollEdge viTri="bottom" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 px-3.5 pb-3.5 pt-4 sm:px-4">
        <FormActions className="pointer-events-auto gap-2 pt-0">
          <Button
            type="button"
            variant="control"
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

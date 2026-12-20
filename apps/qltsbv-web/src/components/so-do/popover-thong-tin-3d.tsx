'use client';

import type { MayTinhListItem } from '@qltsbv/types';
import Link from 'next/link';
import { NavIconButton } from '@/components/ui/nav-icon-button';
import { StatusBadge } from '@/components/ui/status-badge';
import { boGhiChuNgoac, dinhDangSo } from '@/lib/format';
import { layNhomKhoaTheoMaDonVi, taoGiaTriNhomKhoa } from '@/lib/nhom-khoa-nhieu-tang';
import { cn } from '@/lib/utils';

export type DuLieuPopover3D =
  | {
      loai: 'tang';
      thuTu: number;
      nhanNgan: string;
      tenTang: string;
      tongMayTinh: number;
      dangSuDung: number;
      dangSuaChua: number;
      huHong: number;
      soDonVi: number;
      tomTatDonVi: string;
      /** true khi đang lọc cô lập 1 khoa/vị trí trên mô hình 3D */
      laDangLoc?: boolean;
    }
  | {
      loai: 'khoa';
      khoaId: string;
      khoaGocId?: string;
      maKhoaPhong: string;
      tenKhoaPhong: string;
      viTriKhuVuc: string;
      tongMayTinh: number;
      dangSuDung: number;
      dangSuaChua: number;
      huHong: number;
      soPhong: number;
      tomTatPhong: string;
    }
  | {
      loai: 'may';
      may: MayTinhListItem;
    };

/**
 * Thẻ thông tin nhanh neo gọn ở góc trên bên trái sân khấu 3D:
 * - Không che khuất khối tòa nhà hay mặt bằng ở trung tâm.
 * - Không dùng createPortal, không chạy vòng lặp rAF phụ, không dùng backdrop-filter nặng đè lên Canvas 60 FPS.
 */
export function PopoverThongTin3D({
  duLieu,
  dangMo,
  viTriTren = 'goc-trai',
  onMouseEnter,
  onMouseLeave,
  onMoSanTang,
  onMoGocPhong,
  onChonMay,
}: {
  duLieu: DuLieuPopover3D | null;
  dangMo: boolean;
  viTriTren?: 'goc-trai' | 'duoi-tab';
  onMouseEnter: () => void;
  onMouseLeave: () => void;
  onMoSanTang?: (thuTu: number) => void;
  onMoGocPhong?: (khoaId: string) => void;
  onChonMay?: (mayId: string) => void;
}) {
  if (!duLieu) {
    return null;
  }

  const ariaLabel =
    duLieu.loai === 'tang'
      ? `Thông tin nhanh ${duLieu.tenTang}`
      : duLieu.loai === 'khoa'
        ? `Thông tin nhanh ${boGhiChuNgoac(duLieu.tenKhoaPhong)}`
        : `Thông tin nhanh ${boGhiChuNgoac(duLieu.may.tenMay)}`;

  return (
    <div
      data-bv3d-hud="true"
      data-state={dangMo ? 'open' : 'closing'}
      role="region"
      aria-label={ariaLabel}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      className={cn(
        'mac-popover-3d mac-drawer-sheet select-text absolute left-3 z-25 hidden w-[264px] rounded-[var(--radius-popover)] p-3 text-[var(--text-primary)] shadow-[var(--shadow-drawer-glass)] sm:left-4 sm:block',
        viTriTren === 'duoi-tab' ? 'top-14 sm:top-14' : 'top-3 sm:top-4',
      )}
    >
        {duLieu.loai === 'tang' ? (
          <>
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0 pl-0.5">
                <h3 className="truncate text-sm font-semibold leading-snug">
                  {duLieu.tenTang}
                </h3>
              </div>
              <NavIconButton
                huong="tien"
                nhan={`Mở mặt bằng ${duLieu.tenTang}`}
                onClick={() => onMoSanTang?.(duLieu.thuTu)}
                variant="subtle"
                size="sm"
                tooltipSide="right"
              />
            </div>

            <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1.5 rounded-[var(--radius-4)] bg-[var(--bg-inset)] px-3 py-2">
              <div className="min-w-0">
                <span className="block text-xs text-[var(--text-primary)] opacity-70">Máy tính</span>
                <span className="mt-0.5 block text-[13px] font-semibold tabular-nums text-[var(--text-primary)]">
                  {dinhDangSo(duLieu.tongMayTinh)}
                </span>
              </div>
              <div className="min-w-0">
                <span className="block text-xs text-[var(--text-primary)] opacity-70">Đang sử dụng</span>
                <span className="mt-0.5 block text-[13px] font-medium tabular-nums text-[var(--text-primary)]">
                  {dinhDangSo(duLieu.dangSuDung)}/{dinhDangSo(duLieu.tongMayTinh)}
                </span>
              </div>
              <div className="col-span-2 min-w-0">
                <span className="block text-xs text-[var(--text-primary)] opacity-70">
                  {duLieu.laDangLoc ? 'Khu vực đang lọc' : 'Khoa phòng'}
                </span>
                <span className="mt-0.5 line-clamp-2 text-xs font-medium leading-snug text-[var(--text-primary)]">
                  {duLieu.tomTatDonVi}
                </span>
              </div>
            </div>
          </>
        ) : duLieu.loai === 'khoa' ? (
          <>
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0 pl-0.5">
                <span className="block font-mono text-xs font-semibold text-[var(--text-primary)] opacity-75">
                  {duLieu.maKhoaPhong}
                </span>
                <h3 className="mt-0.5 line-clamp-2 text-sm font-semibold leading-snug text-[var(--text-primary)]">
                  {boGhiChuNgoac(duLieu.tenKhoaPhong)}
                </h3>
              </div>
              <NavIconButton
                huong="tien"
                nhan={`Xem chi tiết ${boGhiChuNgoac(duLieu.tenKhoaPhong)}`}
                onClick={() => onMoGocPhong?.(duLieu.khoaId)}
                variant="subtle"
                size="sm"
                tooltipSide="right"
              />
            </div>

            <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1.5 rounded-[var(--radius-4)] bg-[var(--bg-inset)] px-3 py-2">
              <div className="min-w-0">
                <span className="block text-xs text-[var(--text-primary)] opacity-70">Tầng / Khu vực</span>
                <span className="mt-0.5 block truncate text-xs font-medium text-[var(--text-primary)]">
                  {duLieu.viTriKhuVuc}
                </span>
              </div>
              <div className="min-w-0">
                <span className="block text-xs text-[var(--text-primary)] opacity-70">Máy tính</span>
                <span className="mt-0.5 block truncate text-[13px] font-semibold tabular-nums text-[var(--text-primary)]">
                  {dinhDangSo(duLieu.tongMayTinh)}
                </span>
              </div>
              <div className="min-w-0">
                <span className="block text-xs text-[var(--text-primary)] opacity-70">Trạng thái</span>
                <span className="mt-0.5 block truncate text-xs font-medium tabular-nums text-[var(--text-primary)]">
                  {dinhDangSo(duLieu.dangSuDung)} đang dùng
                  {duLieu.dangSuaChua > 0 ? ` · ${dinhDangSo(duLieu.dangSuaChua)} đang sửa` : ''}
                  {duLieu.huHong > 0 ? ` · ${dinhDangSo(duLieu.huHong)} hư hỏng` : ''}
                </span>
              </div>
              <div className="min-w-0">
                <span className="block text-xs text-[var(--text-primary)] opacity-70">Số phòng</span>
                <span
                  title={duLieu.tomTatPhong}
                  className="mt-0.5 block truncate text-xs font-medium tabular-nums text-[var(--text-primary)]"
                >
                  {duLieu.soPhong > 0 ? dinhDangSo(duLieu.soPhong) : '—'}
                </span>
              </div>
            </div>

            <div className="mt-2 flex items-center justify-start gap-2">
              <Link
                href={`/may-tinh?khoaPhongId=${encodeURIComponent(
                  (() => {
                    const nhom = layNhomKhoaTheoMaDonVi(duLieu.maKhoaPhong);
                    return nhom
                      ? taoGiaTriNhomKhoa(nhom.maNhom)
                      : (duLieu.khoaGocId ?? duLieu.khoaId);
                  })(),
                )}`}
                className="inline-flex min-h-[32px] items-center rounded-full px-2.5 py-1 text-xs font-semibold text-[var(--primary)] transition-[background-color,transform] duration-[var(--duration-fast)] ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--primary-soft)] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
              >
                Xem danh sách máy tính
              </Link>
            </div>
          </>
        ) : (
          (() => {
            const mt = duLieu.may;
            const oCungHienThi =
              mt.tomTatOCung ??
              (mt.tongDungLuongLuuTruGb
                ? `${dinhDangSo(mt.tongDungLuongLuuTruGb)} GB`
                : null);
            const ramVaOCung =
              [mt.ramGb ? `${dinhDangSo(mt.ramGb)} GB` : null, oCungHienThi]
                .filter(Boolean)
                .join(' · ') || '—';

            return (
              <>
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 pl-0.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-mono text-xs font-semibold text-[var(--text-primary)] opacity-75">
                        {mt.maTaiSan}
                      </span>
                      <StatusBadge trangThai={mt.trangThai} />
                    </div>
                    <h3 className="mt-0.5 truncate text-sm font-semibold leading-snug text-[var(--text-primary)]">
                      {boGhiChuNgoac(mt.tenMay)}
                    </h3>
                  </div>
                  <NavIconButton
                    huong="tien"
                    href={`/may-tinh/${mt.id}`}
                    nhan="Mở hồ sơ máy tính"
                    variant="subtle"
                    size="sm"
                    tooltipSide="right"
                  />
                </div>

                <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1.5 rounded-[var(--radius-4)] bg-[var(--bg-inset)] px-3 py-2">
                  <div className="min-w-0">
                    <span className="block text-xs text-[var(--text-primary)] opacity-70">Hệ điều hành</span>
                    <span className="mt-0.5 block truncate text-xs font-medium text-[var(--text-primary)]">
                      {mt.heDieuHanh ?? '—'}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <span className="block text-xs text-[var(--text-primary)] opacity-70">Địa chỉ IP</span>
                    <span
                      className={cn(
                        'mt-0.5 block truncate text-xs font-semibold text-[var(--text-primary)]',
                        mt.ipChinh && 'font-mono',
                      )}
                    >
                      {mt.ipChinh ?? 'Tự động (DHCP)'}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <span className="block text-xs text-[var(--text-primary)] opacity-70">CPU</span>
                    <span className="mt-0.5 block truncate text-xs font-medium text-[var(--text-primary)]">
                      {mt.cpu ?? '—'}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <span className="block text-xs text-[var(--text-primary)] opacity-70">RAM · Ổ cứng</span>
                    <span className="mt-0.5 block truncate text-xs font-medium tabular-nums text-[var(--text-primary)]">
                      {ramVaOCung}
                    </span>
                  </div>
                </div>

                <div className="mt-2 flex items-center justify-start gap-2">
                  <button
                    type="button"
                    onClick={() => onChonMay?.(mt.id)}
                    className="inline-flex min-h-[32px] items-center rounded-full px-2.5 py-1 text-xs font-semibold text-[var(--primary)] transition-[background-color,transform] duration-[var(--duration-fast)] ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--primary-soft)] active:scale-[0.97] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
                  >
                    Định vị máy
                  </button>
                </div>
              </>
            );
          })()
        )}
    </div>
  );
}

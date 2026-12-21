'use client';

import type { MayTinhListItem } from '@qltsbv/types';
import Link from 'next/link';
import { NavIconButton } from '@/components/ui/nav-icon-button';
import { boGhiChuNgoac, dinhDangRamVaOCung, dinhDangSo } from '@/lib/format';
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
        'mac-popover-3d mac-drawer-sheet select-text absolute left-3 z-25 hidden w-[272px] rounded-[var(--radius-popover)] p-1 text-[var(--text-primary)] shadow-[var(--shadow-drawer-glass)] sm:left-4 sm:block',
        viTriTren === 'duoi-tab' ? 'top-14 sm:top-14' : 'top-3 sm:top-4',
      )}
    >
        {duLieu.loai === 'tang' ? (
          <>
            <div className="flex items-center justify-between gap-2 pl-3.5 pr-1.5 pt-1.5 pb-2">
              <div className="min-w-0">
                <h3 className="truncate text-[15px] font-semibold leading-snug tracking-[-0.014em]">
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

            <div className="grid grid-cols-2 gap-x-4 gap-y-2.5 rounded-t-[var(--radius-field)] rounded-b-[calc(var(--radius-popover)-4px)] bg-[var(--bg-inset)] px-3.5 py-3">
              <div className="min-w-0">
                <span className="block text-[length:var(--text-caption)] leading-tight text-[var(--text-primary)] opacity-65">
                  Máy tính
                </span>
                <span className="mt-1 block text-sm font-medium leading-tight tabular-nums text-[var(--text-primary)]">
                  {dinhDangSo(duLieu.tongMayTinh)}
                </span>
              </div>
              <div className="min-w-0">
                <span className="block text-[length:var(--text-caption)] leading-tight text-[var(--text-primary)] opacity-65">
                  Đang sử dụng
                </span>
                <span className="mt-1 block text-sm font-medium leading-tight tabular-nums text-[var(--text-primary)]">
                  {dinhDangSo(duLieu.dangSuDung)}/{dinhDangSo(duLieu.tongMayTinh)}
                </span>
              </div>
              <div className="col-span-2 min-w-0">
                <span className="block text-[length:var(--text-caption)] leading-tight text-[var(--text-primary)] opacity-65">
                  {duLieu.laDangLoc ? 'Khu vực đang lọc' : 'Khoa phòng'}
                </span>
                <span className="mt-1 line-clamp-2 text-[length:var(--text-label)] font-medium leading-[1.38] text-[var(--text-primary)] text-balance">
                  {duLieu.tomTatDonVi}
                </span>
              </div>
            </div>
          </>
        ) : duLieu.loai === 'khoa' ? (
          <>
            <div className="flex items-start justify-between gap-2 pl-3.5 pr-1.5 pt-2 pb-2">
              <div className="min-w-0">
                <span className="block font-mono text-[length:var(--text-caption)] font-medium text-[var(--text-primary)] opacity-70">
                  {duLieu.maKhoaPhong}
                </span>
                <h3 className="mt-0.5 line-clamp-2 text-[15px] font-semibold leading-snug tracking-[-0.014em] text-[var(--text-primary)]">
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

            <div className="grid grid-cols-2 gap-x-4 gap-y-2.5 rounded-[var(--radius-field)] bg-[var(--bg-inset)] px-3.5 py-2.5">
              <div className="min-w-0">
                <span className="block text-[length:var(--text-caption)] leading-tight text-[var(--text-primary)] opacity-65">
                  Tầng / Khu vực
                </span>
                <span className="mt-1 block truncate text-[length:var(--text-label)] font-medium leading-tight text-[var(--text-primary)]">
                  {duLieu.viTriKhuVuc}
                </span>
              </div>
              <div className="min-w-0">
                <span className="block text-[length:var(--text-caption)] leading-tight text-[var(--text-primary)] opacity-65">
                  Máy tính
                </span>
                <span className="mt-1 block truncate text-sm font-medium leading-tight tabular-nums text-[var(--text-primary)]">
                  {dinhDangSo(duLieu.tongMayTinh)}
                </span>
              </div>
              <div className="min-w-0">
                <span className="block text-[length:var(--text-caption)] leading-tight text-[var(--text-primary)] opacity-65">
                  Trạng thái
                </span>
                <span className="mt-1 block truncate text-[length:var(--text-label)] font-medium leading-tight tabular-nums text-[var(--text-primary)]">
                  {dinhDangSo(duLieu.dangSuDung)} đang dùng
                  {duLieu.dangSuaChua > 0 ? ` · ${dinhDangSo(duLieu.dangSuaChua)} đang sửa` : ''}
                  {duLieu.huHong > 0 ? ` · ${dinhDangSo(duLieu.huHong)} hư hỏng` : ''}
                </span>
              </div>
              <div className="min-w-0">
                <span className="block text-[length:var(--text-caption)] leading-tight text-[var(--text-primary)] opacity-65">
                  Số phòng
                </span>
                <span
                  title={duLieu.tomTatPhong}
                  className="mt-1 block truncate text-[length:var(--text-label)] font-medium leading-tight tabular-nums text-[var(--text-primary)]"
                >
                  {duLieu.soPhong > 0 ? dinhDangSo(duLieu.soPhong) : '—'}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-start gap-2 px-1.5 pt-1.5 pb-1">
              <Link
                href={`/may-tinh?khoaPhongId=${encodeURIComponent(
                  (() => {
                    const nhom = layNhomKhoaTheoMaDonVi(duLieu.maKhoaPhong);
                    return nhom
                      ? taoGiaTriNhomKhoa(nhom.maNhom)
                      : (duLieu.khoaGocId ?? duLieu.khoaId);
                  })(),
                )}`}
                className="inline-flex min-h-[32px] items-center rounded-full px-2.5 py-1 text-[length:var(--text-caption)] font-medium text-[var(--primary)] transition-[background-color,transform] duration-[var(--duration-fast)] ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--primary-soft)] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
              >
                Xem danh sách máy tính
              </Link>
            </div>
          </>
        ) : (
          (() => {
            const mt = duLieu.may;
            const ramVaOCung = dinhDangRamVaOCung(
              mt.ramGb,
              mt.tomTatOCung,
              mt.tongDungLuongLuuTruGb,
            );

            return (
              <>
                <div className="flex items-center justify-between gap-2 pl-3.5 pr-1.5 pt-1.5 pb-2">
                  <div className="min-w-0">
                    <h3
                      title={boGhiChuNgoac(mt.tenMay)}
                      className="truncate text-[15px] font-semibold leading-snug tracking-[-0.014em] text-[var(--text-primary)]"
                    >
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

                <div className="grid grid-cols-2 gap-x-4 gap-y-2.5 rounded-t-[var(--radius-field)] rounded-b-[calc(var(--radius-popover)-4px)] bg-[var(--bg-inset)] px-3.5 py-3">
                  <div className="min-w-0">
                    <span className="block text-[length:var(--text-caption)] leading-tight text-[var(--text-primary)] opacity-65">
                      Hệ điều hành
                    </span>
                    <span
                      title={mt.heDieuHanh ?? undefined}
                      className="mt-1 block truncate text-[length:var(--text-label)] font-medium leading-tight text-[var(--text-primary)]"
                    >
                      {mt.heDieuHanh ?? '—'}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <span className="block text-[length:var(--text-caption)] leading-tight text-[var(--text-primary)] opacity-65">
                      Địa chỉ IP
                    </span>
                    <span
                      title={mt.ipChinh ?? 'Tự động (DHCP)'}
                      className={cn(
                        'mt-1 block truncate text-[length:var(--text-label)] font-medium leading-tight text-[var(--text-primary)]',
                        mt.ipChinh && 'font-mono',
                      )}
                    >
                      {mt.ipChinh ?? 'Tự động (DHCP)'}
                    </span>
                  </div>
                  <div className="col-span-2 min-w-0">
                    <span className="block text-[length:var(--text-caption)] leading-tight text-[var(--text-primary)] opacity-65">
                      CPU
                    </span>
                    <span
                      title={mt.cpu ?? undefined}
                      className="mt-1 block truncate text-[length:var(--text-label)] font-medium leading-tight text-[var(--text-primary)]"
                    >
                      {mt.cpu ?? '—'}
                    </span>
                  </div>
                  <div className="col-span-2 min-w-0">
                    <span className="block text-[length:var(--text-caption)] leading-tight text-[var(--text-primary)] opacity-65">
                      RAM và ổ cứng
                    </span>
                    <span
                      title={ramVaOCung}
                      className="mt-1 block truncate text-[length:var(--text-label)] font-medium leading-tight tabular-nums text-[var(--text-primary)]"
                    >
                      {ramVaOCung}
                    </span>
                  </div>
                </div>
              </>
            );
          })()
        )}
    </div>
  );
}

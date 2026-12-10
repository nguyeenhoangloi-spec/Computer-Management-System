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

function TrangThaiTongQuanBadge({
  tongMayTinh,
  dangSuaChua,
  huHong,
}: {
  tongMayTinh: number;
  dangSuaChua: number;
  huHong: number;
}) {
  if (tongMayTinh === 0) {
    return (
      <span className="inline-flex shrink-0 items-center rounded-full bg-[var(--bg-subtle)] px-2 py-0.5 text-xs font-medium text-[var(--text-muted)]">
        Chưa có máy
      </span>
    );
  }
  const canXuLy = dangSuaChua + huHong;
  if (huHong > 0) {
    return (
      <span className="inline-flex shrink-0 items-center rounded-full bg-[var(--error-soft)] px-2 py-0.5 text-xs font-semibold tabular-nums text-[var(--error)]">
        {canXuLy} cần xử lý
      </span>
    );
  }
  if (dangSuaChua > 0) {
    return (
      <span className="inline-flex shrink-0 items-center rounded-full bg-[var(--warning-soft)] px-2 py-0.5 text-xs font-semibold tabular-nums text-[var(--warning)]">
        {dangSuaChua} đang sửa
      </span>
    );
  }
  return (
    <span className="inline-flex shrink-0 items-center rounded-full bg-[var(--primary-soft)] px-2 py-0.5 text-xs font-semibold text-[var(--primary)]">
      Hoạt động tốt
    </span>
  );
}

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
        ? `Thông tin nhanh ${duLieu.tenKhoaPhong}`
        : `Thông tin nhanh ${duLieu.may.tenMay}`;

  return (
    <div
      data-bv3d-hud="true"
      role="region"
      aria-label={ariaLabel}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      className={cn(
        'absolute left-3 z-25 hidden w-[264px] sm:left-4 sm:block',
        viTriTren === 'duoi-tab' ? 'top-14 sm:top-14' : 'top-3 sm:top-4',
        'origin-top-left transition-[opacity,transform] motion-reduce:transition-opacity',
        dangMo
          ? 'pointer-events-auto translate-y-0 scale-100 opacity-100 duration-[240ms] ease-[var(--ease-spring-sheet)]'
          : 'pointer-events-none -translate-y-1.5 scale-[0.9] opacity-0 duration-[175ms] ease-[var(--ease-apple-sheet)]',
      )}
    >
      <div className="mac-drawer-sheet rounded-[var(--radius-12)] p-3 text-[var(--text-primary)] shadow-[var(--shadow-popover)]">
        {duLieu.loai === 'tang' ? (
          <>
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <h3 className="truncate text-sm font-semibold leading-snug">
                  {duLieu.tenTang}
                </h3>
                {duLieu.laDangLoc ? (
                  <span className="block text-xs font-medium text-[var(--text-secondary)]">
                    Đang lọc
                  </span>
                ) : null}
              </div>
              <TrangThaiTongQuanBadge
                tongMayTinh={duLieu.tongMayTinh}
                dangSuaChua={duLieu.dangSuaChua}
                huHong={duLieu.huHong}
              />
            </div>

            <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1.5 rounded-[var(--radius-8)] bg-[var(--bg-inset)] px-3 py-2">
              <div className="min-w-0">
                <span className="block text-xs text-[var(--text-muted)]">Tổng máy</span>
                <span className="mt-0.5 block text-[13px] font-semibold tabular-nums text-[var(--text-primary)]">
                  {dinhDangSo(duLieu.tongMayTinh)} máy
                </span>
              </div>
              <div className="min-w-0">
                <span className="block text-xs text-[var(--text-muted)]">Hoạt động</span>
                <span className="mt-0.5 block text-[13px] font-medium tabular-nums text-[var(--text-primary)]">
                  {dinhDangSo(duLieu.dangSuDung)}/{dinhDangSo(duLieu.tongMayTinh)}
                </span>
              </div>
              <div className="col-span-2 min-w-0">
                <span className="block text-xs text-[var(--text-muted)]">
                  {duLieu.laDangLoc
                    ? `Vị trí đang lọc (${dinhDangSo(duLieu.soDonVi)})`
                    : `Đơn vị (${dinhDangSo(duLieu.soDonVi)})`}
                </span>
                <span className="mt-0.5 line-clamp-2 text-xs font-medium leading-snug text-[var(--text-primary)]">
                  {duLieu.tomTatDonVi}
                </span>
              </div>
            </div>

            <div className="mt-2 flex items-center justify-end gap-2">
              <NavIconButton
                huong="tien"
                nhan={`Mở mặt bằng ${duLieu.tenTang}`}
                onClick={() => onMoSanTang?.(duLieu.thuTu)}
                variant="subtle"
                size="sm"
                tooltipSide="left"
              />
            </div>
          </>
        ) : duLieu.loai === 'khoa' ? (
          <>
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <span className="block font-mono text-xs font-semibold text-[var(--text-secondary)]">
                  {duLieu.maKhoaPhong}
                </span>
                <h3 className="mt-0.5 line-clamp-2 text-sm font-semibold leading-snug">
                  {boGhiChuNgoac(duLieu.tenKhoaPhong)}
                </h3>
              </div>
              <TrangThaiTongQuanBadge
                tongMayTinh={duLieu.tongMayTinh}
                dangSuaChua={duLieu.dangSuaChua}
                huHong={duLieu.huHong}
              />
            </div>

            <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1.5 rounded-[var(--radius-8)] bg-[var(--bg-inset)] px-3 py-2">
              <div className="min-w-0">
                <span className="block text-xs text-[var(--text-muted)]">Vị trí</span>
                <span className="mt-0.5 block truncate text-xs font-medium text-[var(--text-primary)]">
                  {duLieu.viTriKhuVuc}
                </span>
              </div>
              <div className="min-w-0">
                <span className="block text-xs text-[var(--text-muted)]">Tổng máy</span>
                <span className="mt-0.5 block truncate text-[13px] font-semibold tabular-nums text-[var(--text-primary)]">
                  {dinhDangSo(duLieu.tongMayTinh)} máy
                </span>
              </div>
              <div className="min-w-0">
                <span className="block text-xs text-[var(--text-muted)]">Tình trạng</span>
                <span className="mt-0.5 block truncate text-xs font-medium tabular-nums text-[var(--text-primary)]">
                  {dinhDangSo(duLieu.dangSuDung)} dùng
                  {duLieu.dangSuaChua > 0 ? ` · ${duLieu.dangSuaChua} sửa` : ''}
                  {duLieu.huHong > 0 ? ` · ${duLieu.huHong} hỏng` : ''}
                </span>
              </div>
              <div className="min-w-0">
                <span className="block text-xs text-[var(--text-muted)]">Phòng</span>
                <span
                  title={duLieu.tomTatPhong}
                  className="mt-0.5 block truncate text-xs font-medium text-[var(--text-primary)]"
                >
                  {duLieu.soPhong > 0 ? `${duLieu.soPhong} phòng` : 'Chưa phân phòng'}
                </span>
              </div>
            </div>

            <div className="mt-2 flex items-center justify-between gap-2">
              <Link
                href={`/may-tinh?khoaPhongId=${encodeURIComponent(
                  (() => {
                    const nhom = layNhomKhoaTheoMaDonVi(duLieu.maKhoaPhong);
                    return nhom
                      ? taoGiaTriNhomKhoa(nhom.maNhom)
                      : (duLieu.khoaGocId ?? duLieu.khoaId);
                  })(),
                )}`}
                className="inline-flex min-h-[32px] items-center rounded-full px-2.5 py-1 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-subtle)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
              >
                Danh sách
              </Link>
              <NavIconButton
                huong="tien"
                nhan={`Mở phòng 3D ${duLieu.tenKhoaPhong}`}
                onClick={() => onMoGocPhong?.(duLieu.khoaId)}
                variant="subtle"
                size="sm"
                tooltipSide="left"
              />
            </div>
          </>
        ) : (
          (() => {
            const mt = duLieu.may;
            const oCungHienThi =
              mt.tomTatOCung ??
              (mt.tongDungLuongLuuTruGb ? `${mt.tongDungLuongLuuTruGb} GB` : null);
            const ramVaOCung =
              [mt.ramGb ? `${mt.ramGb} GB` : null, oCungHienThi].filter(Boolean).join(' · ') || '—';

            return (
              <>
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span className="block font-mono text-xs font-semibold text-[var(--text-primary)]">
                      {mt.maTaiSan}
                    </span>
                    <h3 className="mt-0.5 truncate text-sm font-semibold leading-snug">
                      {boGhiChuNgoac(mt.tenMay)}
                    </h3>
                  </div>
                  <StatusBadge trangThai={mt.trangThai} />
                </div>

                <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1.5 rounded-[var(--radius-8)] bg-[var(--bg-inset)] px-3 py-2">
                  <div className="min-w-0">
                    <span className="block text-xs text-[var(--text-muted)]">Hệ điều hành</span>
                    <span className="mt-0.5 block truncate text-xs font-medium text-[var(--text-primary)]">
                      {mt.heDieuHanh ?? '—'}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <span className="block text-xs text-[var(--text-muted)]">
                      {mt.ipChinh ? 'IP cố định' : 'Địa chỉ IP'}
                    </span>
                    <span
                      className={cn(
                        'mt-0.5 block truncate text-xs font-semibold text-[var(--text-primary)]',
                        mt.ipChinh && 'font-mono',
                      )}
                    >
                      {mt.ipChinh ?? 'Tự động'}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <span className="block text-xs text-[var(--text-muted)]">CPU</span>
                    <span className="mt-0.5 block truncate text-xs font-medium text-[var(--text-primary)]">
                      {mt.cpu ?? '—'}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <span className="block text-xs text-[var(--text-muted)]">RAM · Ổ cứng</span>
                    <span className="mt-0.5 block truncate text-xs font-medium tabular-nums text-[var(--text-primary)]">
                      {ramVaOCung}
                    </span>
                  </div>
                </div>

                <div className="mt-2 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onChonMay?.(mt.id)}
                    className="inline-flex min-h-[32px] items-center rounded-full px-2.5 py-1 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-subtle)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
                  >
                    Chọn máy
                  </button>
                  <NavIconButton
                    huong="tien"
                    href={`/may-tinh/${mt.id}`}
                    nhan={`Xem chi tiết ${mt.tenMay}`}
                    variant="subtle"
                    size="sm"
                    tooltipSide="left"
                  />
                </div>
              </>
            );
          })()
        )}
      </div>
    </div>
  );
}

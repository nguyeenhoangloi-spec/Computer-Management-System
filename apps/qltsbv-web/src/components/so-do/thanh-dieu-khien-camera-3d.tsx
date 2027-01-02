'use client';

import { memo, useRef, useState, type RefObject } from 'react';
import {
  Eye,
  LocateFixed,
  Maximize2,
  Minimize2,
  Minus,
  Move,
  Orbit,
  Pause,
  Plus,
  RotateCcw,
  RotateCw,
  SlidersHorizontal,
  X,
} from '@/components/icons/qltsbv-icons';
import type { CapXem3D } from '@/components/so-do/thanh-quan-ly-phai-3d';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { MacSegmentedControl, type MucSegmented } from '@/components/ui/segmented-control';
import { MacSwitchRow } from '@/components/ui/switch';
import { cn } from '@/lib/utils';

export type GocNhinPreset = '3d' | 'bang';

const CHE_DO_KEO_CHUOT: Array<MucSegmented<'xoay' | 'di-chuyen'>> = [
  {
    giaTri: 'xoay',
    nhan: 'Xoay',
    icon: (active) => <Orbit filled={active} className="h-3.5 w-3.5" aria-hidden="true" />,
  },
  {
    giaTri: 'di-chuyen',
    nhan: 'Di chuyển',
    icon: (active) => <Move filled={active} className="h-3.5 w-3.5" aria-hidden="true" />,
  },
];

export interface NutTuyChinhHienThi3DProps {
  capXem: CapXem3D;
  gocNhinDangChon: GocNhinPreset | null;
  dangCheDoDiChuyen: boolean;
  tuDongXoay360: boolean;
  hienNhan: boolean;
  onChonCheDoXoay: () => void;
  onChonCheDoDiChuyen: () => void;
  onXoayNhanh: (deltaYaw: number) => void;
  onBatTatXoay360: () => void;
  onBatTatNhan: () => void;
  onDatLaiGocNhin: () => void;
}

/**
 * Nút tròn gọn góc trên phải mở popover kính lỏng chuẩn macOS 27:
 * gom chế độ thao tác, xoay 45°, xoay 360° và ẩn/hiện nhãn
 * để mặt sân khấu 3D thoáng, không rải nút phụ ra ngoài.
 */
export const NutTuyChinhHienThi3D = memo(function NutTuyChinhHienThi3D({
  capXem,
  gocNhinDangChon,
  dangCheDoDiChuyen,
  tuDongXoay360,
  hienNhan,
  onChonCheDoXoay,
  onChonCheDoDiChuyen,
  onXoayNhanh,
  onBatTatXoay360,
  onBatTatNhan,
  onDatLaiGocNhin,
}: NutTuyChinhHienThi3DProps) {
  const [moPopover, setMoPopover] = useState(false);

  const dangCoCheDoPhu =
    tuDongXoay360 || !hienNhan || (dangCheDoDiChuyen && gocNhinDangChon !== 'bang');

  const hienChipThoatNhanh =
    tuDongXoay360 || (dangCheDoDiChuyen && gocNhinDangChon !== 'bang') || !hienNhan;

  return (
    <div className="inline-flex items-center gap-1.5">
      {/* Chỉ hiện 1 chip ngữ cảnh gọn khi người dùng đang bật chế độ tạm thời để tắt ngay 1 chạm */}
      {hienChipThoatNhanh ? (
        tuDongXoay360 ? (
          <button
            type="button"
            onClick={onBatTatXoay360}
            aria-label="Dừng tự xoay 360°"
            title="Dừng tự xoay 360° (Phím cách)"
            className="mac-hud-surface mac-btn-glass-press inline-flex h-11 md:h-9 items-center gap-1.5 whitespace-nowrap rounded-full px-3 text-[length:var(--text-caption)] font-medium text-[var(--text-primary)] transition-[background-color,transform] duration-[var(--duration-fast)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--glass-3d-hover)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
          >
            <Pause filled className="h-3 w-3 text-[var(--primary)]" aria-hidden="true" />
            <span className="hidden sm:inline">Dừng tự xoay</span>
          </button>
        ) : dangCheDoDiChuyen && gocNhinDangChon !== 'bang' ? (
          <button
            type="button"
            onClick={onChonCheDoXoay}
            aria-label="Thoát chế độ di chuyển, quay về xoay góc nhìn"
            title="Quay về chế độ xoay"
            className="mac-hud-surface mac-btn-glass-press inline-flex h-11 md:h-9 items-center gap-1.5 whitespace-nowrap rounded-full px-3 text-[length:var(--text-caption)] font-medium text-[var(--text-primary)] transition-[background-color,transform] duration-[var(--duration-fast)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--glass-3d-hover)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
          >
            <Move className="h-3.5 w-3.5 text-[var(--primary)]" aria-hidden="true" />
            <span className="hidden sm:inline">Di chuyển</span>
            <X className="h-3 w-3 text-[var(--text-primary)]" aria-hidden="true" />
          </button>
        ) : (
          <button
            type="button"
            onClick={onBatTatNhan}
            aria-label="Hiện lại nhãn trên mô hình"
            title="Hiện nhãn (L)"
            className="mac-hud-surface mac-btn-glass-press inline-flex h-11 md:h-9 items-center gap-1.5 whitespace-nowrap rounded-full px-3 text-[length:var(--text-caption)] font-medium text-[var(--text-primary)] transition-[background-color,transform] duration-[var(--duration-fast)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--glass-3d-hover)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
          >
            <Eye className="h-3.5 w-3.5 text-[var(--primary)]" aria-hidden="true" />
            <span className="hidden sm:inline">Hiện nhãn</span>
          </button>
        )
      ) : null}

      <Popover open={moPopover} onOpenChange={setMoPopover}>
        <PopoverTrigger asChild>
          <button
            type="button"
            aria-label="Tùy chỉnh góc nhìn và hiển thị"
            title="Tùy chỉnh góc nhìn & hiển thị"
            className={cn(
              'mac-hud-surface mac-btn-glass-press relative inline-flex h-11 w-11 md:h-9 md:w-9 shrink-0 items-center justify-center rounded-full text-[var(--text-primary)] transition-[background-color,transform] duration-[var(--duration-fast)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--glass-3d-hover)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]',
              moPopover && '!bg-[var(--glass-3d-hover)]',
            )}
          >
            <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
            {dangCoCheDoPhu ? (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-[var(--primary)] md:right-1.5 md:top-1.5"
              />
            ) : null}
          </button>
        </PopoverTrigger>

        <PopoverContent
          data-bv3d-hud="true"
          align="end"
          side="bottom"
          sideOffset={8}
          collisionPadding={12}
          onOpenAutoFocus={(e) => e.preventDefault()}
          className="w-[268px] max-w-[calc(100vw-24px)] p-3"
        >
            <div className="space-y-3.5">
              {/* Nhóm 1: Thao tác chuột & Xoay nhanh */}
              <div className="space-y-1.5">
                <p className="px-1 text-[length:var(--text-caption)] font-medium text-[var(--text-primary)]">
                  Điều khiển góc nhìn
                </p>
                <MacSegmentedControl
                  fullWidth
                  size="sm"
                  nhanAria="Chế độ kéo chuột"
                  danhSach={CHE_DO_KEO_CHUOT}
                  giaTri={dangCheDoDiChuyen ? 'di-chuyen' : 'xoay'}
                  onChange={(next) => {
                    if (next === 'di-chuyen') onChonCheDoDiChuyen();
                    else onChonCheDoXoay();
                  }}
                />

                <div className="grid grid-cols-3 gap-1.5 pt-0.5">
                  <button
                    type="button"
                    aria-label="Xoay trái 45 độ"
                    title="Xoay trái 45°"
                    onClick={() => onXoayNhanh(-45)}
                    className="mac-btn-glass-press inline-flex h-11 md:h-8 items-center justify-center gap-1 rounded-[var(--radius-6)] bg-[var(--bg-control)] px-2 text-[length:var(--text-caption)] font-medium text-[var(--text-primary)] transition-colors duration-[var(--duration-fast)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-control-hover)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)]"
                  >
                    <RotateCcw className="h-[13px] w-[13px] shrink-0" aria-hidden="true" />
                    <span className="tabular-nums">−45°</span>
                  </button>
                  <button
                    type="button"
                    aria-label="Xoay phải 45 độ"
                    title="Xoay phải 45°"
                    onClick={() => onXoayNhanh(45)}
                    className="mac-btn-glass-press inline-flex h-11 md:h-8 items-center justify-center gap-1 rounded-[var(--radius-6)] bg-[var(--bg-control)] px-2 text-[length:var(--text-caption)] font-medium text-[var(--text-primary)] transition-colors duration-[var(--duration-fast)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-control-hover)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)]"
                  >
                    <RotateCw className="h-[13px] w-[13px] shrink-0" aria-hidden="true" />
                    <span className="tabular-nums">+45°</span>
                  </button>
                  <button
                    type="button"
                    title="Đặt lại góc nhìn (R)"
                    onClick={onDatLaiGocNhin}
                    className="mac-btn-glass-press inline-flex h-11 md:h-8 items-center justify-center gap-1 rounded-[var(--radius-6)] bg-[var(--bg-control)] px-2 text-[length:var(--text-caption)] font-medium text-[var(--text-primary)] transition-colors duration-[var(--duration-fast)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-control-hover)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)]"
                  >
                    <LocateFixed className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>Đặt lại</span>
                  </button>
                </div>
              </div>

              {/* Nhóm 3: Hiển thị & Trình diễn */}
              <div className="space-y-1">
                <p className="px-1 pb-0.5 text-[length:var(--text-caption)] font-medium text-[var(--text-primary)]">Hiển thị</p>
                <MacSwitchRow
                  label="Nhãn trên mô hình"
                  shortcut="L"
                  checked={hienNhan}
                  onToggle={onBatTatNhan}
                />

                {capXem === 'toa-nha' ? (
                  <MacSwitchRow
                    label="Tự xoay 360°"
                    shortcut="Phím cách"
                    checked={tuDongXoay360}
                    onToggle={onBatTatXoay360}
                  />
                ) : null}
              </div>
            </div>
        </PopoverContent>
      </Popover>
    </div>
  );
});

export interface ThanhDieuKhienCamera3DProps {
  hienThanhPhai: boolean;
  gocNhinDangChon: GocNhinPreset | null;
  zoomLabelRef: RefObject<HTMLSpanElement | null>;
  toanManHinh: boolean;
  onDatPreset: (preset: GocNhinPreset) => void;
  onZoomIn: () => void;
  onZoomReset: () => void;
  onZoomOut: () => void;
  onDatLaiGocNhin: () => void;
  onToggleToanManHinh: () => void;
}

/**
 * Thanh điều khiển bản đồ 1 viên thuốc kính mờ duy nhất chuẩn Telegram ở góc phải dưới:
 * - Desktop (>= sm): [ 3D | 2D  │  −  100%  +  │  ⌖  ⛶ ] trong đúng 1 thanh bo đồng tâm 40px.
 * - Mobile (< sm): [ 3D/2D  │  ⌖  ⛶ ] gọn 1 thanh 48px (mỗi vùng chạm đủ 44×44px chuẩn WCAG).
 * - Khi mở ngăn phải trên xl, toàn bộ thanh dịch trái đồng nhịp qua `.mac-hud-shift`.
 */
export const ThanhDieuKhienCamera3D = memo(function ThanhDieuKhienCamera3D({
  hienThanhPhai,
  gocNhinDangChon,
  zoomLabelRef,
  toanManHinh,
  onDatPreset,
  onZoomIn,
  onZoomReset,
  onZoomOut,
  onDatLaiGocNhin,
  onToggleToanManHinh,
}: ThanhDieuKhienCamera3DProps) {
  const dang2D = gocNhinDangChon === 'bang';
  const dockRef = useRef<HTMLDivElement | null>(null);

  const danhDauConTro = () => {
    if (dockRef.current) {
      dockRef.current.dataset.inputModality = 'pointer';
    }
  };

  const xoaConTroKhiBanPhim = () => {
    if (dockRef.current) {
      delete dockRef.current.dataset.inputModality;
    }
  };

  return (
    <div
      data-bv3d-hud="true"
      data-bv3d-drawer-open={hienThanhPhai ? 'true' : 'false'}
      className="mac-hud-shift pointer-events-none absolute bottom-[max(0.75rem,env(safe-area-inset-bottom))] right-[max(0.75rem,env(safe-area-inset-right))] z-20 flex items-center motion-reduce:transition-none sm:bottom-4 sm:right-4"
    >
      <div
        ref={dockRef}
        role="toolbar"
        aria-label="Điều khiển góc nhìn mô hình 3D"
        onPointerDown={danhDauConTro}
        onKeyDown={xoaConTroKhiBanPhim}
        onBlur={(e) => {
          if (dockRef.current && (!e.relatedTarget || !dockRef.current.contains(e.relatedTarget as Node))) {
            delete dockRef.current.dataset.inputModality;
          }
        }}
        className="mac-hud-surface pointer-events-auto inline-flex h-12 items-center rounded-full p-0.5 sm:h-10 sm:p-1"
      >
        {/* Mobile (< sm): 1 nút chạm 44×44px chuyển nhanh 3D ↔ 2D */}
        <button
          type="button"
          aria-label={dang2D ? 'Chuyển sang góc nhìn 3D' : 'Chuyển sang mặt bằng 2D'}
          title={dang2D ? 'Chuyển sang góc nhìn 3D' : 'Chuyển sang mặt bằng 2D'}
          onClick={() => onDatPreset(dang2D ? '3d' : 'bang')}
          className="mac-btn-glass-press inline-flex h-11 min-w-11 items-center justify-center rounded-full px-2.5 text-[length:var(--text-tab)] font-semibold text-[var(--text-primary)] transition-[background-color,transform] duration-[var(--duration-fast)] ease-[var(--ease-out)] sm:hidden cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)] [[data-input-modality='pointer']_&]:focus-visible:outline-none"
        >
          {dang2D ? '3D' : '2D'}
        </button>

        {/* Desktop (>= sm): Công tắc trượt viên thuốc trắng 3D | 2D đồng tâm bên trong thanh kính */}
        <div
          role="group"
          aria-label="Chế độ 3D và 2D"
          className="relative hidden h-8 items-center rounded-full bg-[var(--bg-track)] p-0.5 sm:inline-flex"
        >
          <span
            aria-hidden="true"
            style={{
              transform: dang2D ? 'translate3d(38px, 0, 0)' : 'translate3d(0, 0, 0)',
            }}
            className="pointer-events-none absolute left-0.5 top-0.5 h-7 w-[38px] rounded-full bg-[var(--bg-track-thumb)] shadow-[var(--shadow-track-thumb)] transition-transform duration-[var(--duration-tab-in)] ease-[var(--ease-panel)] motion-reduce:transition-none"
          />
          <button
            type="button"
            aria-pressed={!dang2D}
            aria-label="Góc nhìn 3D"
            title="Góc nhìn 3D"
            onClick={() => onDatPreset('3d')}
            className={cn(
              "relative z-[1] inline-flex h-7 w-[38px] items-center justify-center rounded-full text-[length:var(--text-caption)] leading-none transition-[color,opacity] duration-[var(--duration-fast)] ease-[var(--ease-out)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)] [[data-input-modality='pointer']_&]:focus-visible:outline-none",
              !dang2D
                ? 'font-semibold text-[var(--bg-track-thumb-text)]'
                : 'font-medium text-[var(--text-primary)] opacity-75 [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-100',
            )}
          >
            3D
          </button>
          <button
            type="button"
            aria-pressed={dang2D}
            aria-label="Mặt bằng 2D"
            title="Mặt bằng 2D"
            onClick={() => onDatPreset('bang')}
            className={cn(
              "relative z-[1] inline-flex h-7 w-[38px] items-center justify-center rounded-full text-[length:var(--text-caption)] leading-none transition-[color,opacity] duration-[var(--duration-fast)] ease-[var(--ease-out)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)] [[data-input-modality='pointer']_&]:focus-visible:outline-none",
              dang2D
                ? 'font-semibold text-[var(--bg-track-thumb-text)]'
                : 'font-medium text-[var(--text-primary)] opacity-75 [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-100',
            )}
          >
            2D
          </button>
        </div>

        {/* Vạch chia mảnh giữa 3D|2D và cụm thu phóng / hành động */}
        <span
          aria-hidden="true"
          className="mx-0.5 h-5 w-px shrink-0 bg-[var(--border-strong)] sm:mx-1.5 sm:h-4"
        />

        {/* Desktop (>= sm): Cụm thu phóng ngang (− / 100% / +) */}
        <div role="group" aria-label="Thu phóng mô hình" className="hidden items-center sm:inline-flex">
          <button
            type="button"
            aria-label="Thu nhỏ"
            title="Thu nhỏ (−)"
            onClick={onZoomOut}
            className="mac-btn-glass-press inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--text-primary)] transition-[background-color,transform] duration-[var(--duration-fast)] ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)] [[data-input-modality='pointer']_&]:focus-visible:outline-none"
          >
            <Minus className="h-[15px] w-[15px]" aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Đặt tỷ lệ thu phóng về 100%"
            title="Đặt tỷ lệ thu phóng về 100%"
            onClick={onZoomReset}
            className="inline-flex h-8 min-w-[46px] items-center justify-center whitespace-nowrap rounded-full px-1.5 text-[length:var(--text-caption)] font-medium tabular-nums tracking-tight text-[var(--text-primary)] transition-[background-color,transform] duration-[var(--duration-fast)] ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)] [[data-input-modality='pointer']_&]:focus-visible:outline-none"
          >
            <span ref={zoomLabelRef}>100%</span>
          </button>
          <button
            type="button"
            aria-label="Phóng to"
            title="Phóng to (+)"
            onClick={onZoomIn}
            className="mac-btn-glass-press inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--text-primary)] transition-[background-color,transform] duration-[var(--duration-fast)] ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)] [[data-input-modality='pointer']_&]:focus-visible:outline-none"
          >
            <Plus className="h-[15px] w-[15px]" aria-hidden="true" />
          </button>
        </div>

        {/* Vạch chia mảnh giữa thu phóng và căn giữa / toàn màn hình (Desktop) */}
        <span
          aria-hidden="true"
          className="mx-1.5 hidden h-4 w-px shrink-0 bg-[var(--border-strong)] sm:block"
        />

        {/* Cụm hành động cuối thanh: Đặt lại góc nhìn + Toàn màn hình */}
        <div className="inline-flex items-center gap-0.5">
          <button
            type="button"
            aria-label="Đặt lại góc nhìn"
            title="Đặt lại góc nhìn (R)"
            onClick={onDatLaiGocNhin}
            className="mac-btn-glass-press inline-flex h-11 w-11 items-center justify-center rounded-full text-[var(--text-primary)] transition-[background-color,transform] duration-[var(--duration-fast)] ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)] sm:h-8 sm:w-8 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)] [[data-input-modality='pointer']_&]:focus-visible:outline-none"
          >
            <LocateFixed className="h-[17px] w-[17px] sm:h-[15px] sm:w-[15px]" aria-hidden="true" />
          </button>

          <button
            type="button"
            aria-pressed={toanManHinh}
            aria-label={toanManHinh ? 'Thu nhỏ màn hình' : 'Xem toàn màn hình'}
            title={toanManHinh ? 'Thu nhỏ (Esc hoặc F)' : 'Toàn màn hình (F)'}
            onClick={onToggleToanManHinh}
            className={cn(
              "mac-btn-glass-press inline-flex h-11 w-11 items-center justify-center rounded-full transition-[background-color,color,transform] duration-[var(--duration-fast)] ease-[var(--ease-out)] sm:h-8 sm:w-8 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)] [[data-input-modality='pointer']_&]:focus-visible:outline-none",
              toanManHinh
                ? 'bg-[var(--primary-soft)] text-[var(--primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--primary-soft-hover)]'
                : 'text-[var(--text-primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)]',
            )}
          >
            {toanManHinh ? (
              <Minimize2 className="h-[17px] w-[17px] sm:h-[15px] sm:w-[15px]" aria-hidden="true" />
            ) : (
              <Maximize2 className="h-[17px] w-[17px] sm:h-[15px] sm:w-[15px]" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
});

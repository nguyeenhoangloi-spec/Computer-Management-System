'use client';

import { memo, useState, type RefObject } from 'react';
import {
  Check,
  Eye,
  LocateFixed,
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

export type GocNhinPreset = '3d' | 'mat-tien' | 'tren-cao' | 'bang';

const CHE_DO_NHANH_3D_2D: Array<{ giaTri: '3d' | 'bang'; nhan: string }> = [
  { giaTri: '3d', nhan: '3D' },
  { giaTri: 'bang', nhan: '2D' },
];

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

const DANH_SACH_GOC_NHIN: ReadonlyArray<{
  giaTri: GocNhinPreset;
  nhan: string;
}> = [
  { giaTri: '3d', nhan: '3D chuẩn' },
  { giaTri: 'mat-tien', nhan: 'Mặt tiền' },
  { giaTri: 'tren-cao', nhan: 'Trên cao' },
  { giaTri: 'bang', nhan: 'Mặt bằng 2D' },
];

export interface NutTuyChinhHienThi3DProps {
  capXem: CapXem3D;
  gocNhinDangChon: GocNhinPreset | null;
  dangCheDoDiChuyen: boolean;
  tuDongXoay360: boolean;
  hienNhan: boolean;
  onDatPreset: (preset: GocNhinPreset) => void;
  onChonCheDoXoay: () => void;
  onChonCheDoDiChuyen: () => void;
  onXoayNhanh: (deltaYaw: number) => void;
  onBatTatXoay360: () => void;
  onBatTatNhan: () => void;
  onDatLaiGocNhin: () => void;
}

/**
 * Nút tròn gọn góc trên phải mở popover kính lỏng chuẩn macOS 27:
 * gom toàn bộ góc nhìn phụ, chế độ thao tác, xoay 45°, xoay 360° và ẩn/hiện nhãn
 * để mặt sân khấu 3D thoáng, không rải nút phụ ra ngoài.
 */
export const NutTuyChinhHienThi3D = memo(function NutTuyChinhHienThi3D({
  capXem,
  gocNhinDangChon,
  dangCheDoDiChuyen,
  tuDongXoay360,
  hienNhan,
  onDatPreset,
  onChonCheDoXoay,
  onChonCheDoDiChuyen,
  onXoayNhanh,
  onBatTatXoay360,
  onBatTatNhan,
  onDatLaiGocNhin,
}: NutTuyChinhHienThi3DProps) {
  const [moPopover, setMoPopover] = useState(false);

  const dangCoCheDoPhu =
    tuDongXoay360 ||
    !hienNhan ||
    (dangCheDoDiChuyen && gocNhinDangChon !== 'bang') ||
    gocNhinDangChon === 'mat-tien' ||
    gocNhinDangChon === 'tren-cao';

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
              {/* Nhóm 1: Góc nhìn nhanh */}
              <div className="space-y-1.5">
                <p className="px-1 text-[length:var(--text-caption)] font-medium text-[var(--text-primary)]">Góc nhìn</p>
                <div className="grid grid-cols-2 gap-1.5" role="group" aria-label="Chọn góc nhìn">
                  {DANH_SACH_GOC_NHIN.map((preset) => {
                    const active = gocNhinDangChon === preset.giaTri;
                    return (
                      <button
                        key={preset.giaTri}
                        type="button"
                        aria-pressed={active}
                        onClick={() => onDatPreset(preset.giaTri)}
                        className={cn(
                          'mac-btn-glass-press flex min-h-[44px] md:min-h-[36px] items-center justify-between gap-1.5 rounded-[var(--radius-6)] px-3 py-1.5 text-left text-[length:var(--text-caption)] transition-colors duration-[var(--duration-fast)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)]',
                          active
                            ? 'bg-[var(--primary-soft)] font-medium text-[var(--primary)]'
                            : 'bg-[var(--bg-control)] font-normal text-[var(--text-primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-control-hover)]',
                        )}
                      >
                        <span className="truncate">{preset.nhan}</span>
                        {active ? (
                          <Check className="h-3.5 w-3.5 shrink-0 text-[var(--primary)]" strokeWidth={2.4} aria-hidden="true" />
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Nhóm 2: Thao tác chuột & Xoay nhanh */}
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
  onDatPreset: (preset: GocNhinPreset) => void;
  onZoomIn: () => void;
  onZoomReset: () => void;
  onZoomOut: () => void;
  onDatLaiGocNhin: () => void;
}

/**
 * Cụm điều khiển bản đồ mảnh nằm ngang ở góc phải dưới (chiều cao đúng bằng cụm góc trên phải):
 * - Bỏ hoàn toàn dải 9 nút đáy giữa để mặt tiền bệnh viện thoáng tuyệt đối.
 * - Nằm gọn ở dải đáy cao 36px (desktop) / 44px (mobile) nên không bao giờ chạm vào nhãn tầng Hầm bên phải.
 */
export const ThanhDieuKhienCamera3D = memo(function ThanhDieuKhienCamera3D({
  hienThanhPhai,
  gocNhinDangChon,
  zoomLabelRef,
  onDatPreset,
  onZoomIn,
  onZoomReset,
  onZoomOut,
  onDatLaiGocNhin,
}: ThanhDieuKhienCamera3DProps) {
  const dang2D = gocNhinDangChon === 'bang';

  return (
    <div
      data-bv3d-hud="true"
      data-bv3d-drawer-open={hienThanhPhai ? 'true' : 'false'}
      className="mac-hud-shift pointer-events-none absolute bottom-[max(0.75rem,env(safe-area-inset-bottom))] right-[max(0.75rem,env(safe-area-inset-right))] z-20 flex items-center gap-1.5 motion-reduce:transition-none sm:bottom-3.5 sm:right-3.5"
    >
      {/* Mobile (< sm): Nút tròn 44×44px chuyển nhanh 3D ↔ 2D */}
      <button
        type="button"
        aria-label={dang2D ? 'Chuyển sang góc nhìn 3D' : 'Chuyển sang mặt bằng 2D'}
        title={dang2D ? 'Chuyển sang góc nhìn 3D' : 'Chuyển sang mặt bằng 2D'}
        onClick={() => onDatPreset(dang2D ? '3d' : 'bang')}
        className="mac-hud-surface mac-btn-glass-press pointer-events-auto inline-flex h-11 w-11 items-center justify-center rounded-full text-[length:var(--text-caption)] font-medium text-[var(--text-primary)] transition-[background-color,transform] duration-[var(--duration-fast)] sm:hidden cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
      >
        {dang2D ? '3D' : '2D'}
      </button>

      {/* Desktop (>= sm): Công tắc ngang 3D | 2D dùng MacSegmentedControl viên thuốc trượt mượt */}
      <MacSegmentedControl
        nhanAria="Chuyển nhanh 3D và 2D"
        giaTri={dang2D ? 'bang' : '3d'}
        onChange={(next) => onDatPreset(next)}
        danhSach={CHE_DO_NHANH_3D_2D}
        size="sm"
        className="mac-hud-surface pointer-events-auto hidden sm:inline-flex"
      />

      {/* Desktop (>= sm): Cụm thu phóng ngang (− / 100% / +) */}
      <div
        role="group"
        aria-label="Thu phóng mô hình"
        className="mac-hud-surface pointer-events-auto hidden h-9 items-center gap-0.5 rounded-full p-1 sm:inline-flex"
      >
        <button
          type="button"
          aria-label="Thu nhỏ"
          title="Thu nhỏ (−)"
          onClick={onZoomOut}
          className="mac-btn-glass-press inline-flex h-7 w-7 items-center justify-center rounded-full text-[var(--nav-icon-color)] transition-colors [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--nav-icon-bg-hover)] active:bg-[var(--nav-icon-bg-active)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)]"
        >
          <Minus className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
        <button
          type="button"
          aria-label="Đặt tỷ lệ thu phóng về 100%"
          title="Đặt tỷ lệ thu phóng về 100%"
          onClick={onZoomReset}
          className="inline-flex h-7 min-w-[42px] items-center justify-center whitespace-nowrap rounded-full px-1 text-[length:var(--text-caption)] font-medium tabular-nums tracking-tight text-[var(--text-primary)] transition-[background-color,transform] duration-[var(--duration-fast)] ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)] active:scale-[0.96] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)]"
        >
          <span ref={zoomLabelRef}>100%</span>
        </button>
        <button
          type="button"
          aria-label="Phóng to"
          title="Phóng to (+)"
          onClick={onZoomIn}
          className="mac-btn-glass-press inline-flex h-7 w-7 items-center justify-center rounded-full text-[var(--nav-icon-color)] transition-colors [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--nav-icon-bg-hover)] active:bg-[var(--nav-icon-bg-active)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)]"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      {/* Nút tròn căn giữa góc nhìn tách độc lập (cùng kích thước với nút Tùy chỉnh ở góc trên) */}
      <button
        type="button"
        aria-label="Đặt lại góc nhìn"
        title="Đặt lại góc nhìn (R)"
        onClick={onDatLaiGocNhin}
        className="mac-hud-surface mac-btn-glass-press pointer-events-auto inline-flex h-11 w-11 sm:h-9 sm:w-9 items-center justify-center rounded-full text-[var(--text-primary)] transition-[background-color,transform] duration-[var(--duration-fast)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--glass-3d-hover)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
      >
        <LocateFixed className="h-4 w-4 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
      </button>
    </div>
  );
});

'use client';

import type { ReactNode } from 'react';
import { RefreshCw } from '@/components/icons/qltsbv-icons';
import { AppDialogButton } from '@/components/ui/app-dialog';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { DialogScrollEdge } from '@/components/ui/dialog';
import { MyDncIcon } from '@/components/ui/mydnc-icon';
import { cn } from '@/lib/utils';

export interface ImportFileDropzoneProps {
  /** Tệp hiện đang chọn (nếu có) */
  file: File | null;
  /** Trạng thái đang kéo tệp qua vùng thả */
  dangKeoTha: boolean;
  /** Đang kiểm tra / phân tích tệp */
  dangKiemTra: boolean;
  /** Vô hiệu hóa thao tác khi đang bận */
  dangBan: boolean;
  /** Hiển thị nút "Kiểm tra lại" khi đã chọn tệp nhưng chưa có kết quả kiểm tra */
  hienNutKiemTraLai?: boolean;
  /** Trạng thái đang tải tệp mẫu */
  dangTaiMau?: boolean;
  /** Tiêu đề mặc định khi chưa chọn tệp */
  tieuDeMacDinh?: string;
  /** Tiêu đề khi đang kiểm tra tệp */
  tieuDeDangKiemTra?: string;
  /** Mô tả giới hạn dung lượng / số dòng */
  moTaGioiHan: string;
  /** Ẩn nút tải tệp mẫu trong vùng thả (nếu caller đặt ở vị trí khác) */
  anNutTaiMau?: boolean;
  /** Biến thể thu gọn nhẹ khi nằm chung cùng trường chọn loại dịch vụ */
  thuGon?: boolean;
  /** Nội dung bổ sung tùy chọn phía dưới cụm nút */
  phuTro?: ReactNode;
  onDragOver: (e: React.DragEvent<HTMLDivElement>) => void;
  onDragLeave: (e: React.DragEvent<HTMLDivElement>) => void;
  onDrop: (e: React.DragEvent<HTMLDivElement>) => void;
  onChonTep: () => void;
  onKiemTraLai?: () => void;
  onTaiMau?: () => void;
  className?: string;
}

/**
 * Vùng kéo thả tệp Excel/CSV chuẩn hệ thống MyDNC:
 * - Nền xanh ngọc nhẹ + viền nét đứt vector sắc nét bo 22px (không răng cưa).
 * - Biểu tượng bảng tính SVG Sáng/Tối 72×72px (hoặc 60×60px khi thu gọn).
 * - Cụm nút hành động "Chọn tệp" (viền tròn nổi) + "Tải tệp mẫu" dùng bộ icon SVG Mini.
 */
export function ImportFileDropzone({
  file,
  dangKeoTha,
  dangKiemTra,
  dangBan,
  hienNutKiemTraLai = false,
  dangTaiMau = false,
  tieuDeMacDinh = 'Chọn hoặc kéo thả tệp .xlsx, .csv',
  tieuDeDangKiemTra = 'Đang kiểm tra dữ liệu...',
  moTaGioiHan,
  anNutTaiMau = false,
  thuGon = false,
  phuTro,
  onDragOver,
  onDragLeave,
  onDrop,
  onChonTep,
  onKiemTraLai,
  onTaiMau,
  className,
}: ImportFileDropzoneProps) {
  const iconSize = thuGon ? 60 : 72;

  return (
    <div
      data-dragging={dangKeoTha ? 'true' : undefined}
      onDragOver={onDragOver}
      onDragLeave={(e) => {
        const nextTarget = e.relatedTarget as Node | null;
        if (nextTarget && e.currentTarget.contains(nextTarget)) return;
        onDragLeave(e);
      }}
      onDrop={onDrop}
      onClick={(e) => {
        if (dangBan) return;
        const target = e.target as HTMLElement | null;
        if (target?.closest('button, a, input, label')) return;
        onChonTep();
      }}
      className={cn(
        'mac-import-dropzone flex flex-col items-center justify-center text-center',
        !dangBan && 'cursor-pointer',
        thuGon
          ? 'min-h-[188px] px-4 py-4 sm:px-5 sm:py-5'
          : 'min-h-[220px] px-4 py-5 sm:px-6 sm:py-5',
        className,
      )}
    >
      <svg className="mac-import-dropzone-border" aria-hidden="true">
        <rect />
      </svg>

      <div className="relative z-[1] flex w-full flex-col items-center">
        <div className={cn('mac-import-dropzone-icon', thuGon ? 'mb-2' : 'mb-2.5')}>
          <MyDncIcon id="nhap-du-lieu-may-tinh" size={iconSize} />
        </div>

        {dangKiemTra ? (
          <>
            <p className="text-[length:var(--text-subheading)] font-semibold leading-snug tracking-[-0.015em] text-[var(--text-primary)] text-balance sm:text-[length:var(--popup-body-size)]">
              {tieuDeDangKiemTra}
            </p>
            {file ? (
              <p className="mt-1 max-w-full truncate text-[length:var(--text-caption)] leading-5 text-[var(--text-primary)] opacity-75">
                {file.name}
              </p>
            ) : null}
          </>
        ) : file ? (
          <>
            <p className="max-w-full text-[length:var(--text-subheading)] font-semibold leading-snug tracking-[-0.015em] text-[var(--primary)] [overflow-wrap:anywhere] sm:text-[length:var(--popup-body-size)]">
              {file.name}
            </p>
            <p className="mt-1 text-[length:var(--text-caption)] leading-5 text-[var(--text-primary)] opacity-75 tabular-nums">
              {new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 1 }).format(
                file.size / 1024,
              )}{' '}
              KB
            </p>
          </>
        ) : (
          <>
            <p className="text-[length:var(--text-subheading)] font-semibold leading-snug tracking-[-0.015em] text-[var(--text-primary)] text-balance sm:text-[length:var(--popup-body-size)]">
              {tieuDeMacDinh}
            </p>
            <p className="mt-1 text-[length:var(--text-caption)] leading-5 text-[var(--text-primary)] opacity-75 text-pretty">
              {moTaGioiHan}
            </p>
          </>
        )}

        <div
          className={cn(
            'flex flex-wrap items-center justify-center gap-x-5 gap-y-2.5 sm:gap-x-6',
            thuGon ? 'mt-3.5' : 'mt-4',
          )}
        >
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={dangBan}
            onClick={onChonTep}
            className="mac-import-browse-btn min-h-[var(--control-h-toolbar)] min-w-[132px] px-4 text-[length:var(--text-control)] font-semibold md:min-h-[var(--control-h-toolbar)]"
          >
            <MyDncIcon id="chon-tep" size={19} />
            <span>{file ? 'Đổi tệp' : 'Chọn tệp'}</span>
          </Button>

          {hienNutKiemTraLai && onKiemTraLai ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={dangBan}
              onClick={onKiemTraLai}
              className="mac-import-browse-btn min-h-[var(--control-h-toolbar)] px-4 text-[length:var(--text-control)] font-semibold md:min-h-[var(--control-h-toolbar)]"
            >
              <RefreshCw className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Kiểm tra lại</span>
            </Button>
          ) : null}

          {!anNutTaiMau && onTaiMau ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              dangTai={dangTaiMau}
              disabled={dangBan}
              onClick={onTaiMau}
              className="min-h-[var(--control-h-toolbar)] px-3 text-[length:var(--text-control)] font-semibold text-[var(--primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--primary-soft)] md:min-h-[var(--control-h-toolbar)]"
            >
              <MyDncIcon id="tai-tep-mau" size={19} />
              <span>Tải tệp mẫu</span>
            </Button>
          ) : null}
        </div>

        {phuTro}
      </div>
    </div>
  );
}

/**
 * Dòng tùy chọn Checkbox chuẩn trong các hộp thoại nhập tệp Excel/CSV:
 * căn thẳng cột giữa ô chọn 18×18px, tiêu đề đậm 15px và mô tả phụ 14px.
 */
export function ImportCheckboxOption({
  checked,
  disabled = false,
  tieuDe,
  moTa,
  onCheckedChange,
  className,
}: {
  checked: boolean;
  disabled?: boolean;
  tieuDe: string;
  moTa: string;
  onCheckedChange: (checked: boolean) => void;
  className?: string;
}) {
  return (
    <label
      className={cn(
        'grid min-h-11 cursor-pointer select-none grid-cols-[18px_minmax(0,1fr)] items-start gap-x-3 px-0.5 py-1',
        disabled && 'cursor-not-allowed opacity-60',
        className,
      )}
    >
      <Checkbox
        checked={checked}
        disabled={disabled}
        className="mt-0.5 h-[18px] w-[18px]"
        onCheckedChange={(val) => onCheckedChange(val === true)}
      />
      <span className="min-w-0 space-y-1">
        <span className="block text-[length:var(--text-body)] font-semibold leading-[1.45] text-[var(--text-primary)]">
          {tieuDe}
        </span>
        <span className="block text-[length:var(--text-caption)] font-medium leading-[1.45] text-[var(--text-primary)] opacity-75 text-pretty">
          {moTa}
        </span>
      </span>
    </label>
  );
}

/**
 * Thanh nút chân hộp thoại nhập dữ liệu chuẩn hệ thống:
 * 2 nút AppDialogButton cao 54px, bo tròn hai đầu, cách nhau 12px kèm lớp hòa tan cuộn đáy.
 */
export function ImportDialogFooter({
  nhanHuy = 'Hủy',
  nhanChinh = 'Nhập dữ liệu',
  anNutChinh = false,
  voHieuHoaHuy = false,
  voHieuHoaChinh = false,
  dangTaiChinh = false,
  onHuy,
  onXacNhan,
}: {
  nhanHuy?: string;
  nhanChinh?: string;
  anNutChinh?: boolean;
  voHieuHoaHuy?: boolean;
  voHieuHoaChinh?: boolean;
  dangTaiChinh?: boolean;
  onHuy: () => void;
  onXacNhan?: () => void;
}) {
  return (
    <>
      <DialogScrollEdge
        viTri="bottom"
        data-footer-size="lg"
        className="h-[var(--right-sheet-footer-lg-h)]"
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 px-4 pb-4 pt-3 sm:px-6 sm:pb-5">
        <div className="pointer-events-auto flex items-center gap-3 sm:justify-end">
          <AppDialogButton
            tone="cancel"
            disabled={voHieuHoaHuy}
            onClick={onHuy}
            className="flex-[0_1_120px] min-w-[96px] sm:w-auto sm:flex-none sm:min-w-[116px]"
          >
            {nhanHuy}
          </AppDialogButton>
          {!anNutChinh ? (
            <AppDialogButton
              tone="primary"
              loading={dangTaiChinh}
              disabled={voHieuHoaChinh}
              onClick={onXacNhan}
              className="flex-1 sm:w-auto sm:flex-none sm:min-w-[172px]"
            >
              {nhanChinh}
            </AppDialogButton>
          ) : null}
        </div>
      </div>
    </>
  );
}


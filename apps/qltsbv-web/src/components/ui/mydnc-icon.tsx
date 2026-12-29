'use client';

import Image from 'next/image';
import {
  layDuongDanMyDncIcon,
  type MyDncIconId,
} from '@/lib/mydnc-icons';
import { cn } from '@/lib/utils';
import { useGiaoDienStore } from '@/stores/giao-dien.store';

export interface MyDncIconProps {
  id: MyDncIconId | string;
  /** Kích thước vuông (px): 16–20 cho hành động phụ, 32–36 cho biểu tượng chính của dòng */
  size?: number;
  className?: string;
}

export type MyDncAppIconId =
  | 'hoan-tat-thu-hoi'
  | 'khoi-phuc-nhan-vien'
  | 'xoa-ho-so'
  | 'nhan-vien'
  | 'them-nhan-vien'
  | 'sua-ho-so'
  | 'danh-dau-nghi-viec'
  | 'chuyen-khoa-phong'
  | 'cap-dich-vu'
  | 'thu-hoi-dich-vu'
  | 'cho-thu-hoi'
  | 'khoa-tai-khoan'
  | 'mo-khoa'
  | 'phan-quyen'
  | 'gia-han'
  | 'het-han'
  | 'xac-nhan-ban-giao'
  | 'ly-do-quyet-dinh'
  | 'xoa-thung-rac'
  | 'xoa-nap-mo'
  | 'dang-xuat'
  | 'dat-lai-mat-khau'
  | 'doi-vi-tri-may'
  | 'go-may-khoi-so-do'
  | 'may-chu-hoat-dong'
  | 'may-chu-ngoai-tuyen'
  | 'canh-bao-may-chu'
  | 'luu-thay-doi'
  | 'dieu-chuyen'
  | 'can-chu-y'
  | 'xac-nhan'
  | 'chan-truy-cap'
  | 'thong-tin';

export interface MyDncAppIconProps {
  id: MyDncAppIconId;
  /** Kích thước vuông (px): mặc định 64px cho hộp thoại xác nhận, 44px cho thẻ nhân sự */
  size?: number;
  /** `co-nen` có sẵn ô kính mờ bo góc 16px chuẩn Apple; `trong-suot` chỉ chứa nét hình bên trong */
  variant?: 'co-nen' | 'trong-suot';
  /** Tự động chuyển theo tùy chọn Bộ biểu tượng trong Cài đặt → Giao diện (mặc định true) */
  theoCaiDat?: boolean;
  className?: string;
}

const APP_ICON_CO_BAN_TOI_GIAN: ReadonlySet<MyDncAppIconId> = new Set([
  'hoan-tat-thu-hoi',
  'khoi-phuc-nhan-vien',
  'xoa-ho-so',
  'nhan-vien',
  'them-nhan-vien',
  'sua-ho-so',
  'danh-dau-nghi-viec',
  'chuyen-khoa-phong',
  'cap-dich-vu',
  'thu-hoi-dich-vu',
  'cho-thu-hoi',
  'khoa-tai-khoan',
  'mo-khoa',
  'phan-quyen',
  'gia-han',
  'het-han',
  'xac-nhan-ban-giao',
  'ly-do-quyet-dinh',
  'xoa-thung-rac',
  'xoa-nap-mo',
  'dang-xuat',
  'dat-lai-mat-khau',
  'doi-vi-tri-may',
  'go-may-khoi-so-do',
  'may-chu-hoat-dong',
  'may-chu-ngoai-tuyen',
  'canh-bao-may-chu',
  'luu-thay-doi',
  'dieu-chuyen',
  'can-chu-y',
  'xac-nhan',
  'chan-truy-cap',
  'thong-tin',
]);

/** 20 biểu tượng nhân sự & xóa có bản SVG-nho riêng (16–24px) cho cả Sáng và Tối */
const APP_ICON_MINI_SET: ReadonlySet<MyDncAppIconId> = new Set([
  'hoan-tat-thu-hoi',
  'khoi-phuc-nhan-vien',
  'xoa-ho-so',
  'nhan-vien',
  'them-nhan-vien',
  'sua-ho-so',
  'danh-dau-nghi-viec',
  'chuyen-khoa-phong',
  'cap-dich-vu',
  'thu-hoi-dich-vu',
  'cho-thu-hoi',
  'khoa-tai-khoan',
  'mo-khoa',
  'phan-quyen',
  'gia-han',
  'het-han',
  'xac-nhan-ban-giao',
  'ly-do-quyet-dinh',
  'xoa-thung-rac',
  'xoa-nap-mo',
]);

const APP_ICON_TONE: Record<MyDncAppIconId, 'primary' | 'danger' | 'warning' | 'success'> = {
  'hoan-tat-thu-hoi': 'primary',
  'khoi-phuc-nhan-vien': 'primary',
  'xoa-ho-so': 'danger',
  'nhan-vien': 'primary',
  'them-nhan-vien': 'primary',
  'sua-ho-so': 'primary',
  'danh-dau-nghi-viec': 'danger',
  'chuyen-khoa-phong': 'primary',
  'cap-dich-vu': 'primary',
  'thu-hoi-dich-vu': 'danger',
  'cho-thu-hoi': 'warning',
  'khoa-tai-khoan': 'danger',
  'mo-khoa': 'primary',
  'phan-quyen': 'primary',
  'gia-han': 'primary',
  'het-han': 'warning',
  'xac-nhan-ban-giao': 'primary',
  'ly-do-quyet-dinh': 'primary',
  'xoa-thung-rac': 'danger',
  'xoa-nap-mo': 'danger',
  'dang-xuat': 'danger',
  'dat-lai-mat-khau': 'primary',
  'doi-vi-tri-may': 'primary',
  'go-may-khoi-so-do': 'danger',
  'may-chu-hoat-dong': 'primary',
  'may-chu-ngoai-tuyen': 'danger',
  'canh-bao-may-chu': 'warning',
  'luu-thay-doi': 'primary',
  'dieu-chuyen': 'primary',
  'can-chu-y': 'warning',
  'xac-nhan': 'success',
  'chan-truy-cap': 'danger',
  'thong-tin': 'primary',
};

const APP_ICON_FRAME_STYLE: Record<'primary' | 'danger' | 'warning' | 'success', string> = {
  primary: 'bg-[var(--popup-icon-primary-bg)] border-0 shadow-none',
  danger: 'bg-[var(--popup-icon-danger-bg)] border-0 shadow-none',
  warning: 'bg-[var(--popup-icon-warning-bg)] border-0 shadow-none',
  success: 'bg-[var(--popup-icon-success-bg)] border-0 shadow-none',
};

function layDuongDanAppIconSvg(id: MyDncAppIconId, renderSize: number) {
  const dungBanNho = renderSize <= 24 && APP_ICON_MINI_SET.has(id);
  const tienTo = dungBanNho ? '/brand/mydnc-app-icon/mini' : '/brand/mydnc-app-icon';
  return {
    light: `${tienTo}/trong-suot/${id}.svg`,
    dark: `${tienTo}/trong-suot-toi/${id}.svg`,
  };
}

/**
 * Hiển thị biểu tượng SVG từ bộ MyDNC:
 * - `co-nen`: dùng khung kính mờ CSS thuần không viền (tỉ lệ bo 1/4 cạnh) bọc cặp lõi SVG Sáng (`trong-suot`) / Tối (`trong-suot-toi`) căn giữa.
 * - `trong-suot`: chỉ hiển thị cặp lõi nét SVG Sáng / Tối (dùng khi caller tự cung cấp khung bao).
 * Tự chọn bản SVG-nho cho cỡ <= 24px và tự đồng bộ theo tùy chọn Bộ biểu tượng trong Cài đặt → Giao diện.
 */
export function MyDncAppIcon({
  id,
  size = 64,
  variant = 'co-nen',
  theoCaiDat = true,
  className,
}: MyDncAppIconProps) {
  const boBieuTuong = useGiaoDienStore((s) => s.boBieuTuong);

  if (theoCaiDat && variant === 'co-nen' && boBieuTuong === 'toi-gian' && APP_ICON_CO_BAN_TOI_GIAN.has(id)) {
    return <MyDncIcon id={id} size={size} className={className} />;
  }

  if (variant === 'co-nen') {
    const tone = APP_ICON_TONE[id];
    const radius = Math.round(size * 0.25);
    const glyphSize = Math.round(size * 0.52);
    const pair = layDuongDanAppIconSvg(id, glyphSize);

    return (
      <span
        aria-hidden="true"
        style={{ width: size, height: size, borderRadius: radius }}
        className={cn(
          'relative inline-flex shrink-0 items-center justify-center overflow-hidden',
          APP_ICON_FRAME_STYLE[tone],
          className,
        )}
      >
        <Image
          src={pair.light}
          alt=""
          width={glyphSize}
          height={glyphSize}
          loading="eager"
          unoptimized
          draggable={false}
          className="mac-theme-img-light select-none object-contain"
          style={{ width: glyphSize, height: glyphSize }}
        />
        <Image
          src={pair.dark}
          alt=""
          width={glyphSize}
          height={glyphSize}
          loading="eager"
          unoptimized
          draggable={false}
          className="mac-theme-img-dark select-none object-contain"
          style={{ width: glyphSize, height: glyphSize }}
        />
      </span>
    );
  }

  const pair = layDuongDanAppIconSvg(id, size);

  return (
    <span
      aria-hidden="true"
      style={{ width: size, height: size }}
      className={cn('relative inline-flex shrink-0 items-center justify-center', className)}
    >
      <Image
        src={pair.light}
        alt=""
        width={size}
        height={size}
        loading="eager"
        unoptimized
        draggable={false}
        className="mac-theme-img-light h-full w-full select-none object-contain"
      />
      <Image
        src={pair.dark}
        alt=""
        width={size}
        height={size}
        loading="eager"
        unoptimized
        draggable={false}
        className="mac-theme-img-dark h-full w-full select-none object-contain"
      />
    </span>
  );
}

/**
 * Hiển thị biểu tượng vector SVG từ kho MyDNC (Sáng / Tối),
 * giữ kích thước cố định chống giật bố cục.
 */
export function MyDncIcon({ id, size = 34, className }: MyDncIconProps) {
  const pair = layDuongDanMyDncIcon(id, size);

  return (
    <span
      aria-hidden="true"
      style={{ width: size, height: size }}
      className={cn('relative inline-flex shrink-0 items-center justify-center', className)}
    >
      <Image
        src={pair.light}
        alt=""
        width={size}
        height={size}
        loading="eager"
        unoptimized
        draggable={false}
        className="mac-theme-img-light h-full w-full select-none object-contain"
      />
      <Image
        src={pair.dark}
        alt=""
        width={size}
        height={size}
        loading="eager"
        unoptimized
        draggable={false}
        className="mac-theme-img-dark h-full w-full select-none object-contain"
      />
    </span>
  );
}

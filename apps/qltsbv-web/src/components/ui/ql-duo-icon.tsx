'use client';

import type { CSSProperties } from 'react';
import { cn } from '@/lib/utils';

export const QL_DUO_SPRITE_PATH = '/icons/duo/ql-duo.svg';

/** Ánh xạ tên nội bộ dự án sang đúng symbol id trong `Code/danh-muc.json` của gói Đen & xám */
const QL_DUO_ALIAS_MAP: Readonly<Record<string, string>> = {
  'danh-dau-nghi-viec': 'nghi-viec',
  'xoa-thung-rac': 'thung-rac',
  'xoa-nap-mo': 'nap-mo',
};

/** Ánh xạ đường dẫn menu thanh bên chuẩn theo `Code/menu-qlht.json` */
export const DUO_MENU_ICON_BY_HREF: Readonly<Record<string, string>> = {
  '/tong-quan': 'tong-quan',
  '/giam-sat': 'giam-sat-he-thong',
  '/dich-vu-cntt': 'dich-vu',
  '/tai-san': 'tong-hop',
  '/may-tinh': 'may-tinh',
  '/thiet-bi-cntt': 'thiet-bi-cntt',
  '/nhom-tai-san': 'nhom-tai-san',
  '/vi-tri': 'vi-tri',
  '/khoa-phong': 'khoa-phong',
  '/quan-tri/nguoi-dung': 'tai-khoan',
  '/quan-tri/vai-tro': 'vai-tro',
  '/quan-tri/phan-quyen': 'phan-quyen',
  '/quan-tri/nhat-ky': 'nhat-ky',
  '/quan-tri/cau-hinh': 'cai-dat',
};

export function chuanHoaMaIconDuo(id: string): string {
  const sach = id.trim();
  return QL_DUO_ALIAS_MAP[sach] ?? sach;
}

export interface QlDuoIconProps {
  id: string;
  size?: number;
  selected?: boolean;
  danger?: boolean;
  /** Bật khi đặt trên nền nút màu đặc (VD: nút chính xanh thương hiệu chữ trắng) */
  onSolid?: boolean;
  className?: string;
}

/**
 * Hiển thị biểu tượng vector 2 sắc độ (Đen & xám) từ sprite dùng chung `/icons/duo/ql-duo.svg`.
 * Tự thích ứng Light / Dark Mode, trạng thái đang chọn (`[aria-current="page"]` / `selected`) và `danger`.
 */
export function QlDuoIcon({
  id,
  size = 24,
  selected = false,
  danger = false,
  onSolid = false,
  className,
}: QlDuoIconProps) {
  const symbolId = chuanHoaMaIconDuo(id);

  return (
    <svg
      aria-hidden="true"
      focusable="false"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      style={{ '--ql-icon-size': `${size}px` } as CSSProperties}
      className={cn(
        'ql-duo shrink-0 select-none',
        selected && 'is-selected',
        danger && 'is-danger',
        onSolid && 'is-on-solid',
        className,
      )}
    >
      <use href={`${QL_DUO_SPRITE_PATH}#ql-${symbolId}`} />
    </svg>
  );
}

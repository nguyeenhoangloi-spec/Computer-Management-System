'use client';

import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { useMacIconPopRef, type MacIconProps } from './icon-base';

export interface RetroSvgFrameProps extends MacIconProps {
  /** Lớp biến thể để khớp CSS keyframes theo ngữ nghĩa (ví dụ: `ql-retro-icon--radar`) */
  variantClass: string;
  viewBox?: string;
  children: ReactNode;
}

/**
 * Khung SVG Retro 2.5D dùng chung: đơn sắc theo `currentColor`, phối cảnh nghiêng nhẹ,
 * viền dày góc phải-dưới (`evenodd`), tương thích đầy đủ hợp đồng `MacIconProps` & a11y.
 */
export function RetroSvgFrame({
  size,
  filled = false,
  pop = true,
  strokeWidth: _strokeWidth,
  className,
  fill = 'none',
  ref,
  variantClass,
  viewBox = '1.5 1.5 21.5 21.5',
  children,
  ...props
}: RetroSvgFrameProps) {
  void _strokeWidth;
  const setRef = useMacIconPopRef(filled, pop, ref);

  return (
    <svg
      ref={setRef}
      viewBox={viewBox}
      width={size}
      height={size}
      fill={fill}
      data-filled={filled ? 'true' : undefined}
      data-no-motion={pop === false ? 'true' : undefined}
      aria-hidden={props['aria-label'] ? undefined : true}
      className={cn(
        'ql-retro-icon shrink-0',
        variantClass,
        filled && 'is-active',
        className,
      )}
      {...props}
    >
      {children}
    </svg>
  );
}

/** Tổng quan — Bố cục 4 khung nghiêng 2.5D với hiệu ứng gợn sóng chéo */
export function RetroLayoutDashboard(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--dashboard" viewBox="1.5 1.5 21 21" {...props}>
      <path
        className="ql-retro-tile ql-retro-tile--1"
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
        d="M3.2 4.1L10.8 3.2V12.6L3.2 13.2Z M4.3 5.2V11.2L8.9 10.8V4.7Z"
      />
      <path
        className="ql-retro-tile ql-retro-tile--2"
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
        d="M12.6 3L21.2 2V8.8L12.6 9.5Z M13.7 4V7.6L19.1 7.1V3.4Z"
      />
      <path
        className="ql-retro-tile ql-retro-tile--3"
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
        d="M12.6 11.2L21.2 10.5V20.8L12.6 21.4Z M13.7 12.2V19.3L19.1 18.9V11.8Z"
      />
      <path
        className="ql-retro-tile ql-retro-tile--4"
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
        d="M3.2 15L10.8 14.5V21.5L3.2 21.9Z M4.3 16V19.9L8.9 19.6V15.7Z"
      />
    </RetroSvgFrame>
  );
}

/** Lưới 2×2 / Hub — 4 ô vuông nghiêng 2.5D với hiệu ứng gợn sóng chéo */
export function RetroLayoutGrid(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--grid" viewBox="1.5 1.5 21 21" {...props}>
      <path
        className="ql-retro-tile ql-retro-tile--1"
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
        d="M3.2 4L10.8 3.1V10.7L3.2 11.4Z M4.3 5V9.6L8.9 9.1V4.5Z"
      />
      <path
        className="ql-retro-tile ql-retro-tile--2"
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
        d="M12.8 2.9L20.8 2V9.8L12.8 10.5Z M13.9 3.9V8.6L18.8 8.1V3.4Z"
      />
      <path
        className="ql-retro-tile ql-retro-tile--3"
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
        d="M3.2 13.4L10.8 12.7V20.5L3.2 21.1Z M4.3 14.4V19.3L8.9 18.8V14Z"
      />
      <path
        className="ql-retro-tile ql-retro-tile--4"
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
        d="M12.8 12.4L20.8 11.6V19.8L12.8 20.4Z M13.9 13.4V18.5L18.8 18V13Z"
      />
    </RetroSvgFrame>
  );
}

/** Giám sát hạ tầng — Vòng radar 2.5D cân nét + kim quét xoay */
export function RetroRadar(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--radar" {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
        d="M12.2 2.9C17.2 2.4 21.5 6.2 21.5 11.8C21.5 17.4 17 21.4 11.9 20.8C7.4 20.3 4.2 16.5 4.2 12C4.2 7.5 7.5 3.4 12.2 2.9ZM11.8 4.1C8.2 4.5 5.4 7.7 5.4 11.6C5.4 15.4 8.2 18.6 11.8 18.9C15.9 19.3 19.4 16 19.4 11.6C19.4 7.1 15.9 3.8 11.8 4.1Z"
      />
      <circle cx="12" cy="11.8" r="3.6" stroke="currentColor" strokeWidth="1.2" opacity="0.52" />
      <g className="ql-retro-radar-sweep">
        <path
          d="M12 11.8L17.2 6.4"
          stroke="currentColor"
          strokeWidth="1.65"
          strokeLinecap="round"
        />
        <circle cx="12" cy="11.8" r="1.4" fill="currentColor" />
      </g>
    </RetroSvgFrame>
  );
}

/** Dịch vụ CNTT — Cặp công vụ 2.5D nghiêng cân nét */
export function RetroBriefcaseBusiness(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--briefcase" {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
        d="M8.8 6.1V4.6C8.8 3.9 9.3 3.4 9.9 3.3L14.4 2.9C15.1 2.8 15.6 3.3 15.6 4V5.5L20.4 5.1C21.1 5.05 21.6 5.5 21.6 6.2V18.8C21.6 19.5 21 20 20.3 19.9L4 18.9C3.4 18.85 3 18.4 3 17.8V7.6C3 7 3.4 6.55 4 6.5L8.8 6.1ZM10 4.5V5.9L14.3 5.5V4.2L10 4.5ZM4.2 7.6V17.4L19.6 18.2V6.5L4.2 7.6Z"
      />
      <path
        d="M4.2 11.8L19.6 11.2"
        stroke="currentColor"
        strokeWidth="1.25"
        opacity="0.7"
      />
      <path
        className="ql-retro-clasp"
        fill="currentColor"
        d="M10.7 10.6L13.3 10.4V12.8L10.7 13Z"
      />
    </RetroSvgFrame>
  );
}

/** Tổng hợp tài sản / Biểu đồ — 3 cột 2.5D nghiêng dày nét + dâng cột bậc thang */
export function RetroChartColumn(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--chart" {...props}>
      <path
        className="ql-retro-bar ql-retro-bar--1"
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
        d="M4.2 12.2L8.4 11.8V19.6L4.2 19.2Z M5.2 13.2V17.9L6.8 18V13Z"
      />
      <path
        className="ql-retro-bar ql-retro-bar--2"
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
        d="M9.9 8.2L14.4 7.7V20.2L9.9 19.7Z M11 9.2V18.4L12.8 18.6V9Z"
      />
      <path
        className="ql-retro-bar ql-retro-bar--3"
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
        d="M15.9 3.6L20.8 3V20.8L15.9 20.3Z M17 4.7V18.9L18.9 19.1V4.5Z"
      />
      <path fill="currentColor" d="M3 19.8L22 21.4L21.8 22.5L3 20.9Z" />
    </RetroSvgFrame>
  );
}

/** Máy tính — Màn hình 2.5D phối cảnh nghiêng cân nét */
export function RetroMonitor(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--monitor" {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
        d="M3.4 4.8L21 3.4C21.6 3.35 22 3.75 22 4.4V16.6C22 17.2 21.5 17.6 20.9 17.55L3.4 16.3C2.9 16.25 2.6 15.85 2.6 15.3V5.7C2.6 5.15 2.95 4.85 3.4 4.8ZM3.8 5.9V14.8L20 15.8V4.7L3.8 5.9Z"
      />
      <path
        fill="currentColor"
        d="M11.1 16.8L13.3 17V19.6L16.8 20L16.6 21.3L7.8 20.6L8 19.4L11.1 19.6Z"
      />
    </RetroSvgFrame>
  );
}

/** Thiết bị CNTT — 2 tầng rack máy chủ 2.5D nghiêng cân nét + đèn trạng thái */
export function RetroServerCog(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--server" {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
        d="M3.4 4.3L21 3V10.4L3.4 11.1Z M4.5 5.4V9.6L19.4 9V4.3L4.5 5.4Z"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
        d="M3.4 13.7L21 12.9V20.5L3.4 21Z M4.5 14.8V19.4L19.4 19V14.1L4.5 14.8Z"
      />
      <circle className="ql-retro-led ql-retro-led--1" cx="7.2" cy="7.3" r="1.05" fill="currentColor" />
      <circle className="ql-retro-led ql-retro-led--2" cx="7.2" cy="16.9" r="1.05" fill="currentColor" />
      <path
        d="M12.6 6.9L17.2 6.6M12.6 16.7L17.2 16.5"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
      />
    </RetroSvgFrame>
  );
}

/** Nhóm tài sản — Nhãn phân loại 2.5D nghiêng với hiệu ứng lắc thẻ */
export function RetroTags(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--tags" {...props}>
      <g className="ql-retro-tag-body">
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          fill="currentColor"
          d="M4.2 4.4L12.1 3.5L21.4 12.4C22 13 22 13.9 21.4 14.5L14.8 21.1C14.2 21.7 13.2 21.7 12.6 21.1L3.6 12.2L4.2 4.4ZM5.4 5.6L5 11.4L13.1 19L18.7 13.4L11.2 5.1L5.4 5.6Z"
        />
        <circle cx="8.6" cy="8.7" r="1.55" fill="currentColor" />
      </g>
    </RetroSvgFrame>
  );
}

/** Vị trí — Ghim định vị 2.5D lệch dày + nhún cắm */
export function RetroMapPin(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--pin" {...props}>
      <g className="ql-retro-pin-body">
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          fill="currentColor"
          d="M12.3 2.5C16.9 2.1 20.5 5.4 20.5 10.1C20.5 14.7 15.8 18.8 12.3 21.5C8.9 18.7 4.4 14.6 4.4 10.2C4.4 5.7 7.8 2.9 12.3 2.5ZM11.8 4.1C8.3 4.4 5.8 6.8 5.8 10C5.8 13.1 9.1 16.4 11.9 18.6C14.9 16.2 18.1 13 18.1 9.8C18.1 6.5 15.3 3.8 11.8 4.1Z"
        />
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          fill="currentColor"
          d="M12.2 6.8C14.1 6.6 15.6 8 15.6 10C15.6 12 14 13.4 12.1 13.2C10.3 13 9 11.6 9 9.8C9 8.1 10.3 7 12.2 6.8ZM11.9 8.2C10.9 8.3 10.2 9 10.2 9.9C10.2 10.8 10.9 11.5 11.9 11.6C13 11.7 13.8 10.9 13.8 9.8C13.8 8.8 13 8.1 11.9 8.2Z"
        />
      </g>
    </RetroSvgFrame>
  );
}

/** Khoa phòng / Tòa nhà bệnh viện — Khối 2.5D nghiêng cân nét + chữ thập y tế */
export function RetroHospital(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--hospital" {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
        d="M5 4.6L19.8 3.2V20.9L5 19.9Z M6.2 5.7V18.7L10.3 19V15.5L14.1 15.7V19.2L18 19.4V4.6L6.2 5.7Z"
      />
      <path fill="currentColor" d="M2.8 19.7L21.8 21.1L21.6 22.1L2.8 20.7Z" />
      <g className="ql-retro-cross">
        <path
          d="M12.1 7.6V12.8M9.5 10.3L14.7 10"
          stroke="currentColor"
          strokeWidth="1.65"
          strokeLinecap="round"
        />
      </g>
    </RetroSvgFrame>
  );
}

/** Người dùng — Nhóm tài khoản 2.5D rỗng nét đồng đều cả 2 người */
export function RetroUsersRound(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--users" viewBox="2 1.8 20.8 20.8" {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
        d="M9.6 3.7C11.9 3.5 13.8 5.2 13.8 7.6C13.8 10 11.8 11.7 9.5 11.5C7.4 11.3 5.8 9.7 5.8 7.5C5.8 5.4 7.5 3.9 9.6 3.7ZM9.3 4.8C7.8 4.9 6.9 6 6.9 7.5C6.9 9 7.8 10.1 9.3 10.2C11 10.3 12.3 9.1 12.3 7.5C12.3 5.9 11 4.7 9.3 4.8Z"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
        d="M9.6 13.1C13 12.8 15.8 15 16.2 18.6L16.4 20.4L3.5 19.4L3.8 17.7C4.4 14.9 6.7 13.3 9.6 13.1ZM9.4 14.3C7.2 14.5 5.6 15.7 5 18L14.6 18.8C14.2 16 12.1 14.1 9.4 14.3Z"
      />
      <path
        d="M15.4 5.2C17.1 5.1 18.5 6.3 18.5 8.1C18.5 9.8 17.2 11 15.5 11"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinecap="round"
      />
      <path
        d="M16.5 13.4C18.8 13.6 20.6 15.3 20.9 18.6L21 19.8H18.1"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </RetroSvgFrame>
  );
}

/** Vai trò — Thẻ đeo dây định danh 2.5D nghiêng cân nét */
export function RetroIdCardLanyard(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--badge" {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
        d="M10.2 2.5L13.8 2.2V5.4L10.2 5.7V2.5ZM11.3 3.4V4.7L12.7 4.6V3.3L11.3 3.4Z"
      />
      <g className="ql-retro-badge-swing">
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          fill="currentColor"
          d="M5.2 5.7L19.4 4.4C20 4.35 20.4 4.8 20.4 5.4V20.3C20.4 20.9 19.9 21.4 19.3 21.3L5.2 20.2C4.6 20.15 4.2 19.7 4.2 19.1V6.7C4.2 6.1 4.6 5.75 5.2 5.7ZM5.4 6.8V18.8L18.6 19.7V5.7L5.4 6.8Z"
        />
        <circle cx="11.9" cy="10.4" r="1.95" stroke="currentColor" strokeWidth="1.45" />
        <path
          d="M8.4 15.8C8.9 14.3 10.2 13.5 11.9 13.5C13.6 13.5 14.9 14.3 15.4 15.8"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </g>
    </RetroSvgFrame>
  );
}

/** Phân quyền — Chìa khóa 2.5D nghiêng cân nét */
export function RetroKeyRound(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--key" {...props}>
      <g className="ql-retro-key-body">
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          fill="currentColor"
          d="M8.7 3.3C11.6 3 14 5.1 14 8.2C14 11.2 11.5 13.5 8.5 13.2C5.7 12.9 3.8 10.8 3.8 8.2C3.8 5.6 5.9 3.6 8.7 3.3ZM8.4 4.5C6.4 4.7 5 6.2 5 8.2C5 10.2 6.4 11.8 8.4 12C10.7 12.2 12.4 10.5 12.4 8.2C12.4 5.9 10.6 4.3 8.4 4.5Z"
        />
        <path
          d="M12.6 11.5L20.4 19.2M18.3 17.2L16.3 19.2M15.9 14.8L14.2 16.5"
          stroke="currentColor"
          strokeWidth="1.95"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </RetroSvgFrame>
  );
}

/** Nhật ký hoạt động — Tài liệu 2.5D cân nét kèm đồng hồ xoay ngược */
export function RetroFileClock(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--file-clock" {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
        d="M4.6 3.7L13.9 2.8L18.2 6.8V11L16.9 10.8V7.6L13.2 4.2L5.7 4.9V18.5L10.3 18.9V20.2L4.6 19.7C4 19.65 3.6 19.2 3.6 18.6V4.8C3.6 4.2 4 3.75 4.6 3.7Z"
      />
      <path
        d="M7.6 8.8L12.6 8.4M7.6 12L11 11.7"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
      />
      <g className="ql-retro-clock-rotor">
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          fill="currentColor"
          d="M16.5 11.5C19.5 11.2 21.9 13.4 21.9 16.6C21.9 19.8 19.4 22 16.3 21.7C13.6 21.4 11.7 19.2 11.7 16.6C11.7 13.9 13.7 11.8 16.5 11.5ZM16.3 12.6C14.2 12.8 12.8 14.4 12.8 16.5C12.8 18.6 14.2 20.2 16.3 20.4C18.7 20.6 20.4 18.9 20.4 16.5C20.4 14.1 18.6 12.4 16.3 12.6Z"
        />
        <path
          d="M16.4 14.5V16.8L18.1 17.7"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </RetroSvgFrame>
  );
}

/** Lịch sử — Vòng đồng hồ mũi tên quay ngược 2.5D */
export function RetroHistory(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--history" {...props}>
      <g className="ql-retro-clock-rotor">
        <path
          fill="currentColor"
          d="M12.4 3.2C17.4 2.7 21.6 6.5 21.6 12C21.6 17.6 17.2 21.4 12.1 20.8C8.6 20.4 5.9 17.9 5 14.5L7.1 14.2C7.8 16.6 9.8 18.4 12.1 18.6C15.9 19 19.1 16 19.1 11.7C19.1 7.4 15.9 4.5 12.2 4.9C9.8 5.1 7.8 6.5 6.8 8.6L9.4 8.8L4.2 11.3L3.4 5.9L5.3 7.3C6.8 4.9 9.4 3.5 12.4 3.2Z"
        />
      </g>
      <path
        d="M12 7.6V12.2L15.4 14"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </RetroSvgFrame>
  );
}

/** Cấu hình hệ thống — Bánh răng rỗng sắc nét full khung + xoay mượt 90° */
export function RetroSettings2(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--gear" viewBox="1 1 22 22" {...props}>
      <g className="ql-retro-gear-rotor">
        <path
          d="M10.1 5.5L10.4 2.9H13.6L13.9 5.5A6.8 6.8 0 0 1 16.7 7.1L19.1 6.1L20.7 8.9L18.6 10.4A6.8 6.8 0 0 1 18.6 13.6L20.7 15.1L19.1 17.9L16.7 16.9A6.8 6.8 0 0 1 13.9 18.5L13.6 21.1H10.4L10.1 18.5A6.8 6.8 0 0 1 7.3 16.9L4.9 17.9L3.3 15.1L5.4 13.6A6.8 6.8 0 0 1 5.4 10.4L3.3 8.9L4.9 6.1L7.3 7.1A6.8 6.8 0 0 1 10.1 5.5Z"
          stroke="currentColor"
          strokeWidth="1.65"
          strokeLinejoin="round"
        />
        <circle cx="12" cy="12" r="2.95" stroke="currentColor" strokeWidth="1.65" />
      </g>
    </RetroSvgFrame>
  );
}

/** Tìm kiếm nhanh — Kính lúp 2.5D + hiệu ứng soi khi hover */
export function RetroSearch(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--search" viewBox="1.5 1.5 21.5 21.5" {...props}>
      <g className="ql-retro-search-body">
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          fill="currentColor"
          d="M10.4 3.2C14.7 2.7 18.2 5.9 18.2 10.4C18.2 14.9 14.6 18.2 10.3 17.7C6.4 17.3 3.6 14.1 3.6 10.2C3.6 6.3 6.5 3.6 10.4 3.2ZM9.9 4.5C6.8 4.8 4.6 7.4 4.6 10.2C4.6 13 6.8 15.5 9.9 15.8C13.3 16.1 15.9 13.5 15.9 10C15.9 6.5 13.3 4.2 9.9 4.5Z"
        />
        <path fill="currentColor" d="M15.4 14.4L21.2 19.6L19.1 21.8L13.8 16.2Z" />
      </g>
    </RetroSvgFrame>
  );
}

/** Thông báo / Nhắc hạn — Chuông 2.5D + 2 tia sáng 2 bên bật ra khi hover */
export function RetroBell(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--bell" viewBox="1.5 1 21.8 21.8" {...props}>
      <path
        className="ql-retro-bell-spark ql-retro-bell-spark--left"
        d="M3.9 7.7L5.7 8.4L5.3 9.4L3.6 8.6Z"
        fill="currentColor"
      />
      <path
        className="ql-retro-bell-spark ql-retro-bell-spark--right"
        d="M22.1 6.7L19.5 7.7L20.1 8.9L22.5 7.7Z"
        fill="currentColor"
      />
      <g className="ql-retro-bell-body">
        <path
          d="M10.5 4.4C10.5 3.3 11.2 2.4 12 2.3C12.8 2.2 13.5 2.9 13.5 4.1V4.8L10.5 5.1Z"
          fill="currentColor"
        />
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M12 4.6C15.6 4.3 18.2 6.6 18.7 11L19.3 15.4L21 17.1C21.6 17.6 21.2 19.1 20.3 19L5.1 17.8C4.5 17.8 4.3 16.7 4.7 16.2L5.8 14.9L6.3 11.2C6.7 7.3 8.7 4.9 12 4.6ZM11.7 5.9C9.1 6.1 7.5 8.2 7.2 11.5L6.8 16L16.3 16.5L15.8 11.4C15.4 7.8 13.8 5.7 11.7 5.9Z"
          fill="currentColor"
        />
        <path
          d="M9.8 18.7L14.3 19.1C14.2 20.7 13.2 21.8 12 21.6C10.8 21.5 9.9 20.3 9.8 18.7Z"
          fill="currentColor"
        />
      </g>
    </RetroSvgFrame>
  );
}

/** Bảo mật / Xác thực — Khiên 2.5D nghiêng kèm dấu tích */
export function RetroShieldCheck(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--shield" {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
        d="M12.3 2.5L20.8 5.2V12.1C20.8 16.7 17.3 20.1 12.2 21.8C7.4 20.1 4.1 16.6 4.1 12.2V5.8L12.3 2.5ZM12 4.1L5.4 6.6V11.8C5.4 15.3 8.1 18.1 11.9 19.5C15.7 18.1 18.4 15.2 18.4 11.6V6.2L12 4.1Z"
      />
      <path
        d="M8.6 11.8L10.9 14.2L15.8 9"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </RetroSvgFrame>
  );
}

/** Xuất báo cáo Excel — Trang bảng tính 2.5D nghiêng + lưới ô */
export function RetroFileSpreadsheet(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--spreadsheet" {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
        d="M4.8 3.7L14.5 2.7L20.2 7.8V20.5C20.2 21.1 19.7 21.6 19.1 21.5L4.8 20.2C4.2 20.1 3.8 19.7 3.8 19.1V4.8C3.8 4.2 4.2 3.8 4.8 3.7ZM5.1 5V18.4L17.9 19.5V8.6L13.7 4.4L5.1 5Z"
      />
      <path
        d="M7.6 11.1L15.2 10.6M7.6 14.6L15.2 14.2M11.3 10.9V17.4"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinecap="round"
      />
    </RetroSvgFrame>
  );
}

RetroLayoutDashboard.displayName = 'LayoutDashboard';
RetroLayoutGrid.displayName = 'LayoutGrid';
RetroRadar.displayName = 'Radar';
RetroBriefcaseBusiness.displayName = 'BriefcaseBusiness';
RetroChartColumn.displayName = 'ChartColumn';
RetroMonitor.displayName = 'Monitor';
RetroServerCog.displayName = 'ServerCog';
RetroTags.displayName = 'Tags';
RetroMapPin.displayName = 'MapPin';
RetroHospital.displayName = 'Hospital';
RetroUsersRound.displayName = 'UsersRound';
RetroIdCardLanyard.displayName = 'IdCardLanyard';
RetroKeyRound.displayName = 'KeyRound';
RetroFileClock.displayName = 'FileClock';
RetroHistory.displayName = 'History';
RetroSettings2.displayName = 'Settings2';
RetroSearch.displayName = 'Search';
RetroBell.displayName = 'Bell';
RetroShieldCheck.displayName = 'ShieldCheck';
RetroFileSpreadsheet.displayName = 'FileSpreadsheet';

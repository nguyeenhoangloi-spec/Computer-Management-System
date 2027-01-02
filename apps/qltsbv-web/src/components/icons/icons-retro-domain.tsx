'use client';

import type { MacIconProps } from './icon-base';
import { RetroSvgFrame } from './icons-retro';

/* ============================================================================
 * Nhóm 4: Nghiệp vụ phần cứng, điều hướng mở rộng & biểu tượng trạng thái 2.5D
 * ============================================================================ */

/** Bảo trì / Sửa chữa — Cờ-lê 2.5D xoay nhẹ khi hover */
export function RetroWrench(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--key" viewBox="1.5 1.5 21.5 21.5" {...props}>
      <g className="ql-retro-key-body">
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          fill="currentColor"
          d="M15 3.1C16.2 3 17.4 3.3 18.4 4L15.1 7.2L17.1 9.3L20.4 6C21.1 7 21.4 8.2 21.2 9.5C20.9 12.1 18.5 13.9 15.8 13.7C15.1 13.6 14.4 13.4 13.8 13.1L7.3 19.7C6.4 20.6 4.9 20.6 4 19.7C3.1 18.8 3.1 17.3 4 16.4L10.7 9.9C10.4 9.3 10.2 8.6 10.2 7.8C10.2 5.2 12.3 3.3 15 3.1ZM12.3 10.8L5.6 17.5C5.2 17.9 5.2 18.4 5.6 18.7C6 19 6.5 19 6.9 18.6L13.5 11.9L14.4 12.3C16.2 13 18.3 12 19.1 10.1L16.8 11.4L13.4 8L15.1 5.1C13.2 5.3 11.8 6.8 11.9 8.7L12.3 10.8Z"
        />
      </g>
    </RetroSvgFrame>
  );
}

/** Mã QR / In tem QR — 3 góc định vị + ô mã 2.5D */
export function RetroQrCode(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--pop" viewBox="1.5 1.5 21.5 21.5" {...props}>
      <path fillRule="evenodd" clipRule="evenodd" fill="currentColor" d="M3.4 4.1L10.8 3.4V10.7L3.4 11.2Z M4.6 5.2V9.5L8.9 9.1V4.8Z" />
      <path fillRule="evenodd" clipRule="evenodd" fill="currentColor" d="M13.2 3.2L20.8 2.5V9.9L13.2 10.4Z M14.4 4.3V8.7L18.9 8.3V3.9Z" />
      <path fillRule="evenodd" clipRule="evenodd" fill="currentColor" d="M3.4 13.5L10.8 13V20.5L3.4 20.9Z M4.6 14.6V19.1L8.9 18.8V14.3Z" />
      <path fill="currentColor" d="M13.2 12.8H16.2V15.6H13.2ZM17.6 12.6H20.8V16H17.6ZM13.2 17.3H16.6V20.6H13.2ZM18 17.5H20.8V20.7H18Z" />
    </RetroSvgFrame>
  );
}

/** Quét mã QR bằng camera — 4 góc khung quét 2.5D + khối mã trung tâm */
export function RetroScanQrCode(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--pop" viewBox="1.5 1.2 21.8 21.8" {...props}>
      <path
        fill="currentColor"
        d="M3.8 8.7V5.1C3.8 4.4 4.3 3.8 5 3.7L8.6 3.3V4.9L5.2 5.2V8.6ZM15.6 2.7L20 2.2C20.7 2.1 21.3 2.6 21.3 3.3V7.5L19.4 7.7V3.9L15.6 4.3ZM3.8 15.6L5.2 15.7V19L8.7 19.3V21L4.9 20.6C4.2 20.5 3.8 20 3.8 19.3ZM19.4 15.8L21.3 15.7V20.2C21.3 20.9 20.7 21.5 20 21.4L15.6 21V19.3L19.4 19.6Z"
      />
      <path fill="currentColor" d="M7.6 8H11.2V11.4H7.6ZM12.8 7.7H16.6V11.2H12.8ZM7.6 12.9H11.2V16.4H7.6ZM13 13H16.6V16.6H13Z" />
    </RetroSvgFrame>
  );
}

/** Tài khoản đơn lẻ — Đầu & vai 2.5D lệch dày (khớp UsersRound) */
export function RetroUser(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--pop" viewBox="2 1.8 20.5 20.5" {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
        d="M12.2 3.3C15 3 17.2 4.9 17.2 7.8C17.2 10.6 14.9 12.6 12.1 12.4C9.5 12.2 7.6 10.3 7.6 7.7C7.6 5.2 9.6 3.5 12.2 3.3ZM11.8 4.7C10.1 4.8 8.9 6.1 8.9 7.7C8.9 9.3 10.1 10.6 11.8 10.7C13.7 10.8 15.1 9.5 15.1 7.6C15.1 5.8 13.7 4.5 11.8 4.7Z"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
        d="M12.2 13.6C16.3 13.3 19.6 15.8 20 19.9L20.2 21.3L4.4 20.2L4.7 18.6C5.4 15.4 8.5 13.9 12.2 13.6ZM11.9 15C9 15.2 6.8 16.5 6.2 18.6L17.6 19.4C17.1 16.5 14.8 14.8 11.9 15Z"
      />
    </RetroSvgFrame>
  );
}

/** Người phụ trách / Đã xác thực — User 2.5D kèm dấu tích */
export function RetroUserCheck(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--pop" viewBox="1.8 1.8 21 21" {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
        d="M9.8 3.5C12.3 3.2 14.2 5 14.2 7.6C14.2 10.2 12.1 12 9.7 11.8C7.4 11.6 5.7 9.9 5.7 7.5C5.7 5.2 7.5 3.7 9.8 3.5ZM9.4 4.8C7.9 4.9 6.8 6 6.8 7.5C6.8 9 7.9 10.1 9.4 10.2C11.1 10.3 12.3 9.2 12.3 7.4C12.3 5.8 11.1 4.7 9.4 4.8Z"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
        d="M9.7 13.1C13.1 12.8 15.9 15 16.3 18.6L16.5 20.6L3.4 19.6L3.7 17.8C4.3 14.9 6.7 13.3 9.7 13.1ZM9.5 14.4C7.3 14.6 5.6 15.8 5.1 17.9L14.2 18.6C13.8 15.9 11.9 14.2 9.5 14.4Z"
      />
      <path
        d="M15.8 11.6L17.9 13.7L21.6 9.5"
        stroke="currentColor"
        strokeWidth="1.95"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </RetroSvgFrame>
  );
}

/** Thêm tài khoản — User 2.5D kèm dấu cộng */
export function RetroUserPlus(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--pop" viewBox="1.8 1.8 21 21" {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
        d="M9.8 3.5C12.3 3.2 14.2 5 14.2 7.6C14.2 10.2 12.1 12 9.7 11.8C7.4 11.6 5.7 9.9 5.7 7.5C5.7 5.2 7.5 3.7 9.8 3.5ZM9.4 4.8C7.9 4.9 6.8 6 6.8 7.5C6.8 9 7.9 10.1 9.4 10.2C11.1 10.3 12.3 9.2 12.3 7.4C12.3 5.8 11.1 4.7 9.4 4.8Z"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
        d="M9.7 13.1C13.1 12.8 15.9 15 16.3 18.6L16.5 20.6L3.4 19.6L3.7 17.8C4.3 14.9 6.7 13.3 9.7 13.1ZM9.5 14.4C7.3 14.6 5.6 15.8 5.1 17.9L14.2 18.6C13.8 15.9 11.9 14.2 9.5 14.4Z"
      />
      <path
        d="M18.6 8.6V14.2M15.8 11.4H21.4"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
    </RetroSvgFrame>
  );
}

/** Nhóm tài sản — 3 khối hộp chồng 2.5D */
export function RetroBoxes(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--pop" viewBox="1.5 1.5 21.5 21.5" {...props}>
      <path fillRule="evenodd" clipRule="evenodd" fill="currentColor" d="M8.1 3.4L16.3 2.6V10.1L8.1 10.7Z M9.2 4.5V9.1L14.3 8.7V4Z" />
      <path fillRule="evenodd" clipRule="evenodd" fill="currentColor" d="M3.1 12.2L11.4 11.6V19.9L3.1 20.4Z M4.2 13.3V18.6L9.5 18.2V12.9Z" />
      <path fillRule="evenodd" clipRule="evenodd" fill="currentColor" d="M12.9 11.6L21.3 10.9V19.6L12.9 20.2Z M14 12.7V18.2L19.4 17.8V12.3Z" />
    </RetroSvgFrame>
  );
}

/** Đơn vị / Nhà cung cấp — Tòa nhà doanh nghiệp 2.5D */
export function RetroBuilding2(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--pop" viewBox="1.5 1.5 21.5 21.5" {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
        d="M5.6 4.4L16.8 3.2V10.4L21 10V21.1L3.4 20V11.2L5.6 11V4.4ZM6.8 5.6V18.5L14.8 19V4.7L6.8 5.6ZM16.3 11.6V19.1L18.9 19.3V11.4L16.3 11.6Z"
      />
      <path fill="currentColor" d="M8.6 7.8H10.3V9.6H8.6ZM11.7 7.5H13.4V9.3H11.7ZM8.6 11.5H10.3V13.3H8.6ZM11.7 11.2H13.4V13H11.7Z" />
    </RetroSvgFrame>
  );
}

/** Phân tầng / Nhóm máy chủ — 3 tầng xếp lớp 2.5D */
export function RetroLayers(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--pop" viewBox="1.5 1.5 21.5 21.5" {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
        d="M12.2 2.8L21.5 7.4L12.1 12.2L2.8 7.6L12.2 2.8ZM12.1 4.5L5.8 7.6L12 10.4L18.2 7.4L12.1 4.5Z"
      />
      <path fill="currentColor" d="M3.2 11.6L12.1 15.8L20.9 11.4L21.6 13.1L12.1 17.9L2.7 13.3Z" />
      <path fill="currentColor" d="M3.2 15.8L12.1 19.9L20.9 15.6L21.6 17.3L12.1 22L2.7 17.5Z" />
    </RetroSvgFrame>
  );
}

/** Ứng dụng / Dịch vụ số — Cửa sổ phần mềm 2.5D nghiêng */
export function RetroAppWindow(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--pop" viewBox="1.5 1.5 21.5 21.5" {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
        d="M3.6 4.6L20.9 3.2C21.5 3.15 22 3.6 22 4.2V19.6C22 20.2 21.5 20.7 20.8 20.6L3.6 19.4C3 19.35 2.6 18.9 2.6 18.3V5.7C2.6 5.1 3 4.65 3.6 4.6ZM4 8.9V17.7L19.6 18.7V8L4 8.9ZM4 5.8V7.6L19.6 6.7V4.6L4 5.8Z"
      />
    </RetroSvgFrame>
  );
}

/** Nhịp sóng hoạt động (Zabbix) — Sóng xung 2.5D trong khung nhẹ */
export function RetroActivityPulse(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--hospital" viewBox="1.5 1.5 21.5 21.5" {...props}>
      <path
        className="ql-retro-cross"
        d="M3 12.4H6.8L9.6 4.8L14.2 19.2L17.1 11.8H21.2"
        stroke="currentColor"
        strokeWidth="2.15"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </RetroSvgFrame>
  );
}

/** Hỗ trợ trực tuyến — Tai nghe 2.5D nghiêng */
export function RetroHeadset(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--pop" viewBox="1.5 1.5 21.5 21.5" {...props}>
      <path
        fill="currentColor"
        d="M12.2 2.9C17.1 2.5 20.8 6 20.8 11.1V16.6C20.8 17.5 20.1 18.2 19.2 18.1L16.4 17.9V11.2L18.7 11V10.7C18.7 6.8 15.9 4.2 12.1 4.5C8.5 4.8 6 7.5 6 11.3V11.5L8.2 11.4V17.7L5.1 17.4C4.2 17.3 3.7 16.6 3.7 15.8V11.4C3.7 6.5 7.4 3.3 12.2 2.9Z"
      />
      <path
        d="M18.6 17.6C18.4 19.9 16.6 21.1 13.8 21.1H12.2"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </RetroSvgFrame>
  );
}

/** Phiếu kiểm kê — Bảng kẹp giấy 2.5D nghiêng */
export function RetroItHardware(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--pop" viewBox="1.5 1.2 21.8 21.8" {...props}>
      <path fill="currentColor" d="M9.1 2.9L14.8 2.2C15.3 2.15 15.7 2.5 15.7 3V4.8L8.5 5.4V3.6C8.5 3.2 8.7 2.95 9.1 2.9Z" />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
        d="M5.1 4.9L7.6 4.7V6.3L16.6 5.6V4L19.1 3.8C19.8 3.75 20.3 4.2 20.3 4.8V20.5C20.3 21.1 19.8 21.6 19.1 21.5L5.1 20.3C4.5 20.25 4.1 19.8 4.1 19.2V6C4.1 5.4 4.5 4.95 5.1 4.9ZM5.4 6.2V18.6L17.9 19.6V5.3L5.4 6.2Z"
      />
      <path d="M8.1 10.6L15.1 10.1M8.1 14.3L13.6 13.9" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" />
    </RetroSvgFrame>
  );
}

/* --- Trạng thái (Status) --- */

/** Thành công — Vòng tròn 2.5D lệch dày kèm dấu tích */
export function RetroCheckCircle2(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--pop" viewBox="2 1 21.8 21.8" {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
        d="M12.2 2.8C17.4 2.2 21.9 6.1 21.9 11.8C21.9 17.6 17.2 21.6 12 21C7.4 20.5 4.2 16.7 4.2 12.1C4.2 7.5 7.6 3.3 12.2 2.8ZM11.6 4C7.9 4.4 5.2 7.6 5.2 11.4C5.2 15.1 7.9 18.3 11.6 18.6C15.7 19 19.2 15.7 19.2 11.2C19.2 6.7 15.7 3.6 11.6 4Z"
      />
      <path
        d="M8.2 11.7L10.5 14.2L15.7 8.6"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </RetroSvgFrame>
  );
}

/** Lỗi / Không hợp lệ — Vòng tròn 2.5D lệch dày kèm dấu chéo */
export function RetroXCircle(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--alert" viewBox="2 1 21.8 21.8" {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
        d="M12.2 2.8C17.4 2.2 21.9 6.1 21.9 11.8C21.9 17.6 17.2 21.6 12 21C7.4 20.5 4.2 16.7 4.2 12.1C4.2 7.5 7.6 3.3 12.2 2.8ZM11.6 4C7.9 4.4 5.2 7.6 5.2 11.4C5.2 15.1 7.9 18.3 11.6 18.6C15.7 19 19.2 15.7 19.2 11.2C19.2 6.7 15.7 3.6 11.6 4Z"
      />
      <path
        d="M9 8.7L15 14.7M15 8.7L9 14.7"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
    </RetroSvgFrame>
  );
}

/** Cảnh báo — Tam giác 2.5D lệch dày kèm chấm than */
export function RetroAlertTriangle(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--alert" viewBox="1.5 1.5 21.5 21.5" {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
        d="M12.2 3L21.9 19.9C22.3 20.6 21.8 21.4 21 21.3L3.6 20.1C2.8 20.05 2.4 19.2 2.8 18.5L11 3.3C11.3 2.7 11.9 2.6 12.2 3ZM11.7 5.5L4.8 18.4L19 19.3L11.7 5.5Z"
      />
      <path d="M11.9 9.7V14.2" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
      <circle cx="11.9" cy="16.9" r="1.15" fill="currentColor" />
    </RetroSvgFrame>
  );
}

/** Thông tin — Vòng tròn 2.5D lệch dày kèm chữ i */
export function RetroInfoCircle(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--pop" viewBox="2 1 21.8 21.8" {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
        d="M12.2 2.8C17.4 2.2 21.9 6.1 21.9 11.8C21.9 17.6 17.2 21.6 12 21C7.4 20.5 4.2 16.7 4.2 12.1C4.2 7.5 7.6 3.3 12.2 2.8ZM11.6 4C7.9 4.4 5.2 7.6 5.2 11.4C5.2 15.1 7.9 18.3 11.6 18.6C15.7 19 19.2 15.7 19.2 11.2C19.2 6.7 15.7 3.6 11.6 4Z"
      />
      <circle cx="12" cy="8.1" r="1.15" fill="currentColor" />
      <path d="M12 10.9V15.4" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
    </RetroSvgFrame>
  );
}

/** Cảnh báo bảo mật / từ chối quyền — Khiên 2.5D kèm chấm than */
export function RetroShieldAlert(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--alert" viewBox="1.5 1.5 21.5 21.5" {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
        d="M12.3 2.5L20.8 5.2V12.1C20.8 16.7 17.3 20.1 12.2 21.8C7.4 20.1 4.1 16.6 4.1 12.2V5.8L12.3 2.5ZM12 4.1L5.4 6.6V11.8C5.4 15.3 8.1 18.1 11.9 19.5C15.7 18.1 18.4 15.2 18.4 11.6V6.2L12 4.1Z"
      />
      <path d="M12 8.2V12.7" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
      <circle cx="12" cy="15.6" r="1.1" fill="currentColor" />
    </RetroSvgFrame>
  );
}

/** Khay trống mặc định — Hộp thư 2.5D nghiêng */
export function RetroInbox(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--pop" viewBox="1.5 1.5 21.5 21.5" {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
        d="M5.2 4.6L19.4 3.4L22 12.8V19.9C22 20.6 21.4 21.1 20.7 21L3.7 19.7C3.1 19.65 2.7 19.2 2.7 18.6V12.8L5.2 4.6ZM6.3 5.8L4.2 12.3L9 12.6L10.3 14.9L14.3 15.1L15.4 12.6L19.6 12.3L17.9 4.8L6.3 5.8ZM4.1 13.7V18L19.6 19.1V13.6L16.5 13.8L15.2 16.5L9.3 16.2L8 13.9L4.1 13.7Z"
      />
    </RetroSvgFrame>
  );
}

/* --- Phần cứng & Điều khiển bản đồ 3D/2D (2.5D đồng bộ) --- */

/** Bản vẽ mặt bằng CAD — Bản đồ gấp 3 nếp 2.5D */
export function RetroMapPlan(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--pop" viewBox="1.5 1.5 21.5 21.5" {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
        d="M3.2 5.4L9.3 3.2L15.2 5.2L21.3 2.9V18.7L15.2 21.2L9.3 19.1L3.2 21.1V5.4ZM4.5 6.4V19.1L8.4 17.8V5.1L4.5 6.4ZM9.7 5.1V17.7L14.1 19.3V6.6L9.7 5.1ZM15.5 6.6V19.3L19.3 17.7V5.1L15.5 6.6Z"
      />
    </RetroSvgFrame>
  );
}

/** Căn giữa / Đặt lại góc nhìn camera — Tâm định vị 2.5D */
export function RetroLocateFixed(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--pop" viewBox="1.5 1.5 21.5 21.5" {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
        d="M12.2 4.8C16.2 4.4 19.4 7.5 19.4 11.9C19.4 16.3 16 19.4 12 18.9C8.3 18.5 5.6 15.6 5.6 12C5.6 8.3 8.4 5.2 12.2 4.8ZM11.7 6.1C8.8 6.4 6.8 8.8 6.8 11.7C6.8 14.5 8.8 16.9 11.7 17.2C14.9 17.5 17.4 15 17.4 11.6C17.4 8.2 14.9 5.8 11.7 6.1Z"
      />
      <circle cx="12" cy="11.9" r="2.2" fill="currentColor" />
      <path d="M12 2.4V5.2M12 18.6V21.5M2.4 12H5.4M18.9 12H21.6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </RetroSvgFrame>
  );
}

/** Di chuyển (Pan) — 4 mũi tên chữ thập 2.5D */
export function RetroMove(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--pop" viewBox="1.5 1.5 21.5 21.5" {...props}>
      <path
        fill="currentColor"
        d="M12 2.6L15.4 6.2H13.1V10.8H17.8V8.6L21.5 12L17.8 15.6V13.2H13.1V17.9H15.4L12 21.5L8.6 17.9H10.9V13.2H6.2V15.6L2.5 12L6.2 8.6V10.8H10.9V6.2H8.6Z"
      />
    </RetroSvgFrame>
  );
}

/** Xoay quỹ đạo 3D — Quỹ đạo elip + hành tinh 2.5D */
export function RetroOrbit(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--pop" viewBox="1.5 1.5 21.5 21.5" {...props}>
      <circle cx="12" cy="12" r="2.9" fill="currentColor" />
      <path
        d="M18.5 5.7C21.5 8.7 21.1 13.7 17.6 17.2C14.1 20.7 9 21.1 6 18.1C3 15.1 3.4 10 6.9 6.5C9.4 4 12.8 3.2 15.6 4.2"
        stroke="currentColor"
        strokeWidth="1.85"
        strokeLinecap="round"
      />
      <circle cx="17.8" cy="6.2" r="2.05" fill="currentColor" />
    </RetroSvgFrame>
  );
}

/** Gỡ định vị khỏi sơ đồ — Ghim 2.5D gạch chéo */
export function RetroMapPinOff(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--pop" viewBox="1.5 1.5 21.5 21.5" {...props}>
      <path
        fill="currentColor"
        d="M12.3 2.5C16.9 2.1 20.5 5.4 20.5 10.1C20.5 12.2 19.6 14.2 18.2 15.9L16.7 14.4C17.6 13.1 18.1 11.5 18.1 9.8C18.1 6.5 15.3 3.8 11.8 4.1C10.5 4.2 9.4 4.6 8.5 5.3L7.2 4C8.6 3.1 10.3 2.7 12.3 2.5ZM5.9 7.8L7.2 9.1C6.9 9.5 6.8 9.9 6.8 10.3C6.8 13.2 9.8 16.3 12 18.5C12.9 17.8 13.8 17 14.6 16.1L16 17.5C14.8 18.9 13.5 20.2 12.3 21.3C8.9 18.5 4.4 14.5 4.4 10.1C4.4 9.3 4.9 8.4 5.9 7.8Z"
      />
      <path fill="currentColor" d="M3.6 4.7L5 3.3L20.8 19.1L19.3 20.6Z" />
    </RetroSvgFrame>
  );
}

/** CPU — Chip xử lý 2.5D nghiêng kèm chân pin */
export function RetroCpu(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--pop" viewBox="1.5 1.5 21.5 21.5" {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
        d="M6.4 6.2L18.4 5.2C19 5.15 19.4 5.6 19.4 6.2V18.2C19.4 18.8 18.9 19.3 18.3 19.2L6.4 18.3C5.8 18.25 5.4 17.8 5.4 17.2V7.2C5.4 6.6 5.8 6.25 6.4 6.2ZM6.8 7.4V16.7L17.1 17.4V6.6L6.8 7.4Z"
      />
      <path fill="currentColor" d="M9.4 9.6L14.7 9.2V14.7L9.4 14.4Z" />
      <path
        d="M9.2 3V5.5M14.8 2.6V5.1M9.2 18.8V21.3M14.8 19.2V21.7M2.8 9.4H5.3M2.8 14.6H5.3M19.5 9H21.9M19.5 14.4H21.9"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </RetroSvgFrame>
  );
}

/** RAM — Thanh bộ nhớ 2.5D nghiêng + chip & chân tiếp xúc */
export function RetroMemoryStick(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--pop" viewBox="1.5 1.5 21.5 21.5" {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
        d="M3.2 7.2L21.3 5.8C21.9 5.75 22.3 6.2 22.3 6.8V16.3C22.3 16.9 21.8 17.4 21.2 17.3L3.2 16.2C2.6 16.15 2.2 15.7 2.2 15.1V8.3C2.2 7.7 2.6 7.25 3.2 7.2ZM3.6 8.4V14.7L19.8 15.6V7.3L3.6 8.4Z"
      />
      <path fill="currentColor" d="M6.4 10H9V13.4H6.4ZM10.8 9.7H13.4V13.4H10.8ZM15.2 9.4H17.8V13.4H15.2Z" />
      <path d="M5.8 16.8V19.6M9.8 17V19.8M14.2 17.3V20.1M18.2 17.5V20.3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </RetroSvgFrame>
  );
}

/** Ổ cứng lưu trữ — Khối ổ cứng 2.5D nghiêng */
export function RetroHardDrive(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--pop" viewBox="1.5 1.5 21.5 21.5" {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
        d="M5.4 4.2L19.2 3L22 12.7V19.5C22 20.1 21.5 20.6 20.8 20.5L3.6 19.3C3 19.25 2.6 18.8 2.6 18.2V12.8L5.4 4.2ZM6.4 5.4L4.2 12.2L19.8 12.8L17.9 4.5L6.4 5.4ZM4 13.6V17.7L19.6 18.7V14L4 13.6Z"
      />
      <circle cx="7.4" cy="16" r="1.15" fill="currentColor" />
      <circle cx="11" cy="16.2" r="1.15" fill="currentColor" />
    </RetroSvgFrame>
  );
}

/** Mạng LAN / IP — Sơ đồ nút mạng 2.5D */
export function RetroNetwork(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--pop" viewBox="1.5 1.5 21.5 21.5" {...props}>
      <path fillRule="evenodd" clipRule="evenodd" fill="currentColor" d="M8.8 3.2L15.6 2.6V8.9L8.8 9.4Z M9.9 4.3V8L13.9 7.7V3.9Z" />
      <path fillRule="evenodd" clipRule="evenodd" fill="currentColor" d="M3.1 15.2L9.7 14.8V21.1L3.1 21.4Z M4.2 16.3V19.9L8.1 19.7V16Z" />
      <path fillRule="evenodd" clipRule="evenodd" fill="currentColor" d="M14.6 14.6L21.4 14.1V20.7L14.6 21.1Z M15.7 15.7V19.5L19.7 19.3V15.4Z" />
      <path d="M12.2 9.4V12.4M6.4 14.9V12.4H18V14.5" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" />
    </RetroSvgFrame>
  );
}

/** Máy chủ (ServerStack) — 2 khay rack 2.5D đồng bộ ServerCog */
export function RetroServerStack(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--server" viewBox="1.5 1.5 21.5 21.5" {...props}>
      <path fillRule="evenodd" clipRule="evenodd" fill="currentColor" d="M3.2 4.3L21.4 2.8V10.7L3.2 11.4Z M4.3 5.4V9.4L19.4 8.9V4.3Z" />
      <path fillRule="evenodd" clipRule="evenodd" fill="currentColor" d="M3.2 13.4L21.4 12.6V20.7L3.2 21.2Z M4.3 14.4V19.2L19.4 18.8V14Z" />
      <circle className="ql-retro-led ql-retro-led--1" cx="7.2" cy="7.2" r="1.25" fill="currentColor" />
      <circle className="ql-retro-led ql-retro-led--2" cx="7.2" cy="16.7" r="1.25" fill="currentColor" />
    </RetroSvgFrame>
  );
}

/** Văn bản / Quyết định / Ghi chú — Tờ tài liệu 2.5D nghiêng */
export function RetroFileText(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--pop" viewBox="1.5 1.5 21.5 21.5" {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
        d="M4.8 3.7L14.5 2.7L20.2 7.8V20.5C20.2 21.1 19.7 21.6 19.1 21.5L4.8 20.2C4.2 20.1 3.8 19.7 3.8 19.1V4.8C3.8 4.2 4.2 3.8 4.8 3.7ZM5.1 5V18.4L17.9 19.5V8.6L13.7 4.4L5.1 5Z"
      />
      <path d="M7.6 10.6L15 10.1M7.6 14.2L15 13.8M7.6 17.4L12.4 17.2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </RetroSvgFrame>
  );
}

/** Bàn phím / Phím tắt — Khối bàn phím 2.5D nghiêng */
export function RetroKeyboard(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--pop" viewBox="1.5 1.5 21.5 21.5" {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
        d="M3.2 6.3L21.3 4.8C21.9 4.75 22.3 5.2 22.3 5.8V18.3C22.3 18.9 21.8 19.4 21.2 19.3L3.2 18.1C2.6 18.05 2.2 17.6 2.2 17V7.4C2.2 6.8 2.6 6.35 3.2 6.3ZM3.6 7.5V16.5L19.9 17.5V6.3L3.6 7.5Z"
      />
      <path fill="currentColor" d="M6.2 9.6H8V11.3H6.2ZM9.4 9.4H11.2V11.1H9.4ZM12.6 9.2H14.4V10.9H12.6ZM15.8 9H17.6V10.7H15.8ZM7.6 13.4H16.2V15.1H7.6Z" />
    </RetroSvgFrame>
  );
}

/** Máy tính xách tay — Laptop 2.5D nghiêng */
export function RetroLaptop(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--pop" viewBox="1.5 1.5 21.5 21.5" {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
        d="M4.8 5.4L19.8 4.1C20.4 4.05 20.8 4.5 20.8 5.1V15.6L3.8 14.7V6.4C3.8 5.8 4.2 5.45 4.8 5.4ZM5.1 6.6V13.4L18.6 14.1V5.5L5.1 6.6Z"
      />
      <path fill="currentColor" d="M2.2 15.8L22.2 17.1L21.4 19.7L2.8 18.4Z" />
    </RetroSvgFrame>
  );
}

/** Điện thoại di động 2.5D */
export function RetroSmartphone(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--pop" viewBox="1.5 1.5 21.5 21.5" {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
        d="M6.8 3.5L17.4 2.5C18.1 2.45 18.6 2.9 18.6 3.6V20.5C18.6 21.2 18 21.7 17.3 21.6L6.8 20.5C6.1 20.45 5.6 19.9 5.6 19.2V4.7C5.6 4 6.1 3.55 6.8 3.5ZM7 4.7V18.8L16.3 19.6V4L7 4.7Z"
      />
      <circle cx="11.8" cy="17.1" r="1.1" fill="currentColor" />
    </RetroSvgFrame>
  );
}

/** Máy tính bảng 2.5D */
export function RetroTablet(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--pop" viewBox="1.5 1.5 21.5 21.5" {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
        d="M4.8 3.8L19.6 2.6C20.2 2.55 20.7 3 20.7 3.6V20.4C20.7 21 20.2 21.5 19.5 21.4L4.8 20.2C4.2 20.15 3.8 19.7 3.8 19.1V4.9C3.8 4.3 4.2 3.85 4.8 3.8ZM5.1 5V18.5L18.4 19.4V4.1L5.1 5Z"
      />
      <circle cx="11.9" cy="16.9" r="1.1" fill="currentColor" />
    </RetroSvgFrame>
  );
}

/** Đa thiết bị (Màn hình + Di động) 2.5D */
export function RetroMonitorSmartphone(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--pop" viewBox="1.5 1.5 21.5 21.5" {...props}>
      <path
        fill="currentColor"
        d="M3.4 4.8L18.6 3.5V7.9L16.8 8V5L4.7 6V14.3L12.6 14.8V16.6L3.4 15.9C2.8 15.85 2.4 15.4 2.4 14.8V5.8C2.4 5.2 2.8 4.85 3.4 4.8ZM7.8 16.5H12.4V19.6L6.6 19.1V17.6H7.8Z"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
        d="M14.4 9.5L21.2 8.9C21.8 8.85 22.2 9.3 22.2 9.9V20.4C22.2 21 21.7 21.5 21.1 21.4L14.4 20.7C13.8 20.65 13.4 20.2 13.4 19.6V10.5C13.4 9.9 13.8 9.55 14.4 9.5ZM14.7 10.6V19.1L20.1 19.6V10.2L14.7 10.6Z"
      />
    </RetroSvgFrame>
  );
}

/** Trình duyệt web / Toàn cầu — Quả địa cầu 2.5D */
export function RetroGlobe(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--pop" viewBox="2 1 21.8 21.8" {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
        d="M12.2 2.8C17.4 2.2 21.9 6.1 21.9 11.8C21.9 17.6 17.2 21.6 12 21C7.4 20.5 4.2 16.7 4.2 12.1C4.2 7.5 7.6 3.3 12.2 2.8ZM11.6 4C7.9 4.4 5.2 7.6 5.2 11.4C5.2 15.1 7.9 18.3 11.6 18.6C15.7 19 19.2 15.7 19.2 11.2C19.2 6.7 15.7 3.6 11.6 4Z"
      />
      <path
        d="M5 11.5H19.4M12 3.8C14.2 6.1 15.2 8.7 15.2 11.4C15.2 14.2 14.1 16.8 12 18.9M12 3.8C9.8 6.1 8.8 8.7 8.8 11.4C8.8 14.2 9.9 16.8 12 18.9"
        stroke="currentColor"
        strokeWidth="1.45"
      />
    </RetroSvgFrame>
  );
}

/** Thiết bị ngoại vi — Đầu cáp USB / kết nối 2.5D */
export function RetroPeripherals(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--pop" viewBox="1.5 1.5 21.5 21.5" {...props}>
      <path fill="currentColor" d="M15.2 3.4L20.8 8.4L17.9 11.4L12.4 6.4Z" />
      <path
        d="M14.7 8.7L12.3 11.1C11 12.4 10.6 14.4 11.6 15.9C12.6 17.4 10.9 19.5 9.2 18.4L6.6 16.6C5 15.5 3.8 16.9 4.5 18.7"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </RetroSvgFrame>
  );
}

RetroWrench.displayName = 'Wrench';
RetroQrCode.displayName = 'QrCode';
RetroScanQrCode.displayName = 'ScanQrCode';
RetroUser.displayName = 'User';
RetroUserCheck.displayName = 'UserCheck';
RetroUserPlus.displayName = 'UserPlus';
RetroBoxes.displayName = 'Boxes';
RetroBuilding2.displayName = 'Building2';
RetroLayers.displayName = 'Layers';
RetroAppWindow.displayName = 'AppWindow';
RetroActivityPulse.displayName = 'ActivityPulse';
RetroHeadset.displayName = 'Headset';
RetroItHardware.displayName = 'ItHardware';
RetroCheckCircle2.displayName = 'CheckCircle2';
RetroXCircle.displayName = 'XCircle';
RetroAlertTriangle.displayName = 'AlertTriangle';
RetroInfoCircle.displayName = 'InfoCircle';
RetroShieldAlert.displayName = 'ShieldAlert';
RetroInbox.displayName = 'Inbox';
RetroMapPlan.displayName = 'MapPlan';
RetroLocateFixed.displayName = 'LocateFixed';
RetroMove.displayName = 'Move';
RetroOrbit.displayName = 'Orbit';
RetroMapPinOff.displayName = 'MapPinOff';
RetroCpu.displayName = 'Cpu';
RetroMemoryStick.displayName = 'MemoryStick';
RetroHardDrive.displayName = 'HardDrive';
RetroNetwork.displayName = 'Network';
RetroServerStack.displayName = 'ServerStack';
RetroFileText.displayName = 'FileText';
RetroKeyboard.displayName = 'Keyboard';
RetroLaptop.displayName = 'Laptop';
RetroSmartphone.displayName = 'Smartphone';
RetroTablet.displayName = 'Tablet';
RetroMonitorSmartphone.displayName = 'MonitorSmartphone';
RetroGlobe.displayName = 'Globe';
RetroPeripherals.displayName = 'Peripherals';

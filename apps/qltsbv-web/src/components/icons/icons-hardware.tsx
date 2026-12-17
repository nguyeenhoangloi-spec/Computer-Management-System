'use client';

import { DEFAULT_ICON_STROKE_WIDTH, MacIcon, type MacIconProps } from './icon-base';

function numStroke(strokeWidth: MacIconProps['strokeWidth']): number {
  if (typeof strokeWidth === 'number') return strokeWidth;
  if (typeof strokeWidth === 'string') {
    const parsed = Number.parseFloat(strokeWidth);
    if (Number.isFinite(parsed)) return parsed;
  }
  return DEFAULT_ICON_STROKE_WIDTH;
}

/** Bộ xử lý CPU — Lõi silicon squircle kèm chân tiếp điểm đối xứng */
export function Cpu({ filled = false, ...props }: MacIconProps) {
  return (
    <MacIcon filled={filled} {...props}>
      <g stroke="currentColor">
        <path d="M9 2.75v2.35M15 2.75v2.35M9 18.9v2.35M15 18.9v2.35M2.75 9h2.35M2.75 15h2.35M18.9 9h2.35M18.9 15h2.35" />
        {filled ? (
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M7.65 5.1h8.7a2.55 2.55 0 0 1 2.55 2.55v8.7a2.55 2.55 0 0 1-2.55 2.55h-8.7a2.55 2.55 0 0 1-2.55-2.55v-8.7A2.55 2.55 0 0 1 7.65 5.1Zm2.35 3.65A1.25 1.25 0 0 0 8.75 10v4c0 .69.56 1.25 1.25 1.25h4c.69 0 1.25-.56 1.25-1.25v-4c0-.69-.56-1.25-1.25-1.25h-4Z"
            fill="currentColor"
            stroke="none"
          />
        ) : (
          <>
            <rect x="5.25" y="5.25" width="13.5" height="13.5" rx="2.75" />
            <rect x="9.15" y="9.15" width="5.7" height="5.7" rx="1.25" />
          </>
        )}
      </g>
    </MacIcon>
  );
}

/** Ổ cứng lưu trữ — Khoang đĩa nghiêng có khe đọc và đèn báo (chỉ dùng cho Ổ cứng) */
export function HardDrive({ filled = false, ...props }: MacIconProps) {
  return (
    <MacIcon filled={filled} {...props}>
      {filled ? (
        <g fill="currentColor">
          <path
            d="M4.3 11.4L6.35 5.7A2.85 2.85 0 0 1 9.03 3.8h5.94a2.85 2.85 0 0 1 2.68 1.9l2.05 5.7H4.3Z"
            opacity="0.65"
          />
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M5.6 12.65h12.8a3.1 3.1 0 0 1 3.1 3.1v1.45a3.1 3.1 0 0 1-3.1 3.1H5.6a3.1 3.1 0 0 1-3.1-3.1v-1.45a3.1 3.1 0 0 1 3.1-3.1Zm1.65 2.75a1.05 1.05 0 1 0 0 2.1 1.05 1.05 0 0 0 0-2.1Zm3.55 0a1.05 1.05 0 1 0 0 2.1 1.05 1.05 0 0 0 0-2.1Z"
          />
        </g>
      ) : (
        <g stroke="currentColor">
          <path d="M3.45 13.45l2.2-6.85A2.75 2.75 0 0 1 8.27 4.7h7.46a2.75 2.75 0 0 1 2.62 1.9l2.2 6.85" />
          <rect x="3" y="12.75" width="18" height="7" rx="2.8" />
          <circle cx="7.2" cy="16.25" r="0.9" fill="currentColor" stroke="none" />
          <circle cx="10.7" cy="16.25" r="0.9" fill="currentColor" stroke="none" />
        </g>
      )}
    </MacIcon>
  );
}

/** Máy chủ (Server) — 2 khay rack máy chủ xếp chồng có đèn tín hiệu (tách hẳn Ổ cứng & ItHardware) */
export function ServerStack({ filled = false, ...props }: MacIconProps) {
  return (
    <MacIcon filled={filled} {...props}>
      {filled ? (
        <g fill="currentColor">
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M5.6 3.25h12.8A2.85 2.85 0 0 1 21.25 6.1v2.15a2.85 2.85 0 0 1-2.85 2.85H5.6a2.85 2.85 0 0 1-2.85-2.85V6.1A2.85 2.85 0 0 1 5.6 3.25Zm1.75 2.9a1.05 1.05 0 1 0 0 2.1 1.05 1.05 0 0 0 0-2.1Zm6.65.15a.85.85 0 1 0 0 1.7h3.25a.85.85 0 1 0 0-1.7H14Z"
          />
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M5.6 12.9h12.8a2.85 2.85 0 0 1 2.85 2.85v2.15a2.85 2.85 0 0 1-2.85 2.85H5.6a2.85 2.85 0 0 1-2.85-2.85v-2.15a2.85 2.85 0 0 1 2.85-2.85Zm1.75 2.9a1.05 1.05 0 1 0 0 2.1 1.05 1.05 0 0 0 0-2.1Zm6.65.15a.85.85 0 1 0 0 1.7h3.25a.85.85 0 1 0 0-1.7H14Z"
          />
        </g>
      ) : (
        <g stroke="currentColor">
          <rect x="3" y="3.5" width="18" height="7.25" rx="2.55" />
          <rect x="3" y="13.25" width="18" height="7.25" rx="2.55" />
          <circle cx="7.25" cy="7.12" r="0.9" fill="currentColor" stroke="none" />
          <circle cx="7.25" cy="16.88" r="0.9" fill="currentColor" stroke="none" />
          <path d="M13.8 7.12h3.4M13.8 16.88h3.4" />
        </g>
      )}
    </MacIcon>
  );
}

/** Mạng LAN / Kết nối — Sơ đồ 3 nút thiết bị liên kết trục trung tâm */
export function Network({ filled = false, ...props }: MacIconProps) {
  return (
    <MacIcon filled={filled} {...props}>
      <g stroke="currentColor">
        <path d="M12 8.75V12M12 12H6.5a1.5 1.5 0 0 0-1.5 1.5v1.75M12 12h5.5a1.5 1.5 0 0 1 1.5 1.5v1.75" />
        <rect
          x="9"
          y="3.25"
          width="6"
          height="5.5"
          rx="1.8"
          fill={filled ? 'currentColor' : 'none'}
        />
        <rect
          x="3"
          y="15.25"
          width="6"
          height="5.5"
          rx="1.8"
          fill={filled ? 'currentColor' : 'none'}
        />
        <rect
          x="15"
          y="15.25"
          width="6"
          height="5.5"
          rx="1.8"
          fill={filled ? 'currentColor' : 'none'}
        />
      </g>
    </MacIcon>
  );
}

/** Bảo trì / Sửa chữa — Cờ lê đầu bo mềm hiện đại */
export function Wrench({ ...props }: MacIconProps) {
  return (
    <MacIcon {...props}>
      <path
        d="M15.75 4.35a4.9 4.9 0 0 0-5.4 6.55l-5.35 5.35a1.95 1.95 0 1 0 2.75 2.75l5.35-5.35A4.9 4.9 0 0 0 19.65 8.25l-2.65 2.65-2.15-.7-.7-2.15 2.65-2.65c-.34-.42-.68-.77-1.05-1.05Z"
        stroke="currentColor"
      />
    </MacIcon>
  );
}

/** Mã QR — 3 khung định vị squircle kèm điểm mã hóa */
export function QrCode({ ...props }: MacIconProps) {
  return (
    <MacIcon {...props}>
      <g stroke="currentColor">
        <rect x="3.25" y="3.25" width="6.5" height="6.5" rx="1.8" />
        <rect x="14.25" y="3.25" width="6.5" height="6.5" rx="1.8" />
        <rect x="3.25" y="14.25" width="6.5" height="6.5" rx="1.8" />
        <path d="M14.25 14.25h2.25v2.25M20.75 14.25v2.25h-2.25M14.25 20.75h2.25M18.5 18.5h2.25v2.25" />
      </g>
      <circle cx="6.5" cy="6.5" r="1.15" fill="currentColor" />
      <circle cx="17.5" cy="6.5" r="1.15" fill="currentColor" />
      <circle cx="6.5" cy="17.5" r="1.15" fill="currentColor" />
    </MacIcon>
  );
}

/** Bảng tính Excel / Báo cáo — Tờ tài liệu góc gập kèm lưới ô */
export function FileSpreadsheet({ ...props }: MacIconProps) {
  return (
    <MacIcon {...props}>
      <g stroke="currentColor">
        <path d="M14.25 3.15H7.25a2.65 2.65 0 0 0-2.65 2.65v12.4a2.65 2.65 0 0 0 2.65 2.65h9.5a2.65 2.65 0 0 0 2.65-2.65V8.3l-5.15-5.15Z" />
        <path d="M14 3.25v4a1.25 1.25 0 0 0 1.25 1.25h4" />
        <rect x="7.85" y="11.75" width="8.3" height="5.6" rx="1.15" />
        <path d="M11.6 11.85v5.4M8 14.55h8" />
      </g>
    </MacIcon>
  );
}

/** Đa thiết bị (Màn hình + Di động) */
export function MonitorSmartphone({ ...props }: MacIconProps) {
  return (
    <MacIcon {...props}>
      <g stroke="currentColor">
        <path d="M18 8V6.2a2.45 2.45 0 0 0-2.45-2.45H5.2A2.45 2.45 0 0 0 2.75 6.2v7.6a2.45 2.45 0 0 0 2.45 2.45H11" />
        <path d="M7.5 19.85h3.5M9.5 16.25v3.6" />
        <rect x="14.25" y="10.25" width="7" height="10.5" rx="2.1" />
        <path d="M17.25 18.1h1" />
      </g>
    </MacIcon>
  );
}

/** Thiết bị ngoại vi — Chuột không dây bo mềm kèm cáp/đầu thu USB (tách hẳn khỏi Tài sản) */
export function Peripherals({ ...props }: MacIconProps) {
  return (
    <MacIcon {...props}>
      <g stroke="currentColor">
        <rect x="12.5" y="4" width="8" height="14.25" rx="4" />
        <path d="M16.5 7.4v2.6" />
        <rect x="3.5" y="12.25" width="5.5" height="6.25" rx="1.65" />
        <path d="M4.85 12.25V9.5a1 1 0 0 1 1-1h.8a1 1 0 0 1 1 1v2.75" />
        <path d="M6.25 18.5v1.75" />
      </g>
    </MacIcon>
  );
}

/** Bản vẽ mặt bằng CAD — Bản đồ gấp 3 nếp bo mềm */
export function MapPlan({ ...props }: MacIconProps) {
  return (
    <MacIcon {...props}>
      <g stroke="currentColor">
        <path d="M3.25 6.4a1.5 1.5 0 0 1 .92-1.38l4.4-1.85a1.5 1.5 0 0 1 1.18 0l4.5 1.88a1.5 1.5 0 0 0 1.16 0l3.72-1.56A1.25 1.25 0 0 1 20.85 4.64v12.96a1.5 1.5 0 0 1-.92 1.38l-4.4 1.85a1.5 1.5 0 0 1-1.18 0l-4.5-1.88a1.5 1.5 0 0 0-1.16 0l-3.72 1.56a1.25 1.25 0 0 1-1.72-1.15V6.4Z" />
        <path d="M9.15 3.35v15.4M14.85 5.25v15.4" />
      </g>
    </MacIcon>
  );
}

/** Xoay quỹ đạo 3D — Hành tinh tâm + vòng quỹ đạo mượt */
export function Orbit({ filled = false, strokeWidth, ...props }: MacIconProps) {
  const sw = numStroke(strokeWidth);
  return (
    <MacIcon filled={filled} strokeWidth={strokeWidth} {...props}>
      <circle
        cx="12"
        cy="12"
        r={filled ? 3.2 : 2.75}
        fill={filled ? 'currentColor' : 'none'}
        stroke="currentColor"
      />
      <circle cx="18.6" cy="6.2" r={filled ? 1.85 : 1.55} fill={filled ? 'currentColor' : 'none'} stroke="currentColor" />
      <path
        d="M15.4 4.15a8.45 8.45 0 0 0-11.25 11.25M8.6 19.85a8.45 8.45 0 0 0 11.25-11.25"
        stroke="currentColor"
        strokeWidth={filled ? sw + 0.35 : sw}
      />
    </MacIcon>
  );
}

/** Di chuyển (Pan) — Chữ thập 4 mũi tên cân đối */
export function Move({ filled = false, strokeWidth, ...props }: MacIconProps) {
  const sw = numStroke(strokeWidth);
  return (
    <MacIcon filled={filled} strokeWidth={strokeWidth} {...props}>
      <g stroke="currentColor" strokeWidth={filled ? sw + 0.35 : sw}>
        <path d="M12 3.5v17M3.5 12h17" />
        <path d="M9.4 6.1L12 3.5l2.6 2.6M9.4 17.9L12 20.5l2.6-2.6M6.1 9.4L3.5 12l2.6 2.6M17.9 9.4L20.5 12l-2.6 2.6" />
      </g>
      {filled ? <circle cx="12" cy="12" r="2.1" fill="currentColor" /> : null}
    </MacIcon>
  );
}

/** Căn giữa / Định vị camera 3D */
export function LocateFixed({ ...props }: MacIconProps) {
  return (
    <MacIcon {...props}>
      <g stroke="currentColor">
        <circle cx="12" cy="12" r="6.35" />
        <path d="M12 2.75v2.8M12 18.45v2.8M2.75 12h2.8M18.45 12h2.8" />
      </g>
      <circle cx="12" cy="12" r="2.15" fill="currentColor" />
    </MacIcon>
  );
}

/** Bàn phím / Phím tắt */
export function Keyboard({ ...props }: MacIconProps) {
  return (
    <MacIcon {...props}>
      <g stroke="currentColor">
        <rect x="2.75" y="5.5" width="18.5" height="13" rx="3" />
        <path d="M6.75 9.75h.01M10.25 9.75h.01M13.75 9.75h.01M17.25 9.75h.01M7.75 13h.01M12 13h.01M16.25 13h.01" />
        <path d="M8.5 15.65h7" />
      </g>
    </MacIcon>
  );
}

/** Hồ sơ người dùng đã xác thực */
export function UserCheck({ ...props }: MacIconProps) {
  return (
    <MacIcon {...props}>
      <g stroke="currentColor">
        <circle cx="9.5" cy="7.75" r="3.45" />
        <path d="M3.25 19.85c.4-3.35 2.95-5.45 6.25-5.45 1.85 0 3.5.68 4.65 1.85" />
        <path d="M15.4 13.6l1.85 1.85 3.65-3.8" />
      </g>
    </MacIcon>
  );
}

/** Bộ lọc đã lưu / Đánh dấu kiểu Instagram Save (Outline ↔ Solid) */
export function Bookmark({ filled = false, ...props }: MacIconProps) {
  return (
    <MacIcon filled={filled} {...props}>
      {filled ? (
        <path
          d="M6.65 3.1h10.7A2.4 2.4 0 0 1 19.75 5.5v14.85c0 .84-.95 1.32-1.62.82l-5.55-4.12a.98.98 0 0 0-1.16 0l-5.55 4.12c-.67.5-1.62.02-1.62-.82V5.5a2.4 2.4 0 0 1 2.4-2.4Z"
          fill="currentColor"
        />
      ) : (
        <path
          d="M6.9 3.5h10.2a2.15 2.15 0 0 1 2.15 2.15v14.4a.75.75 0 0 1-1.2.6l-5.4-4a1.1 1.1 0 0 0-1.3 0l-5.4 4a.75.75 0 0 1-1.2-.6V5.65A2.15 2.15 0 0 1 6.9 3.5Z"
          stroke="currentColor"
        />
      )}
    </MacIcon>
  );
}

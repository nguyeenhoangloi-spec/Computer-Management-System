'use client';

import { useId } from 'react';

/**
 * Bộ biểu tượng thông báo độc bản chuẩn macOS 27 Liquid Glass × Telegram:
 * - Khối ngọc chuyển sắc 3 nấc lấy trực tiếp từ CSS tokens (tự động thích ứng Sáng/Tối).
 * - Phản quang đỉnh kính lỏng siêu dịu + nét trắng vẽ mượt bằng `pathLength="1"`.
 * - Dùng `useId()` riêng cho từng thể hiện để không bao giờ trùng ID gradient khi xếp chồng nhiều toast.
 */

export function MacToastIconSuccess() {
  const uid = useId();
  const gradId = `${uid}-grad`;
  const sheenId = `${uid}-sheen`;

  return (
    <svg
      viewBox="0 0 24 24"
      className="mac-toast-svg mac-toast-svg-pop"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="3" y1="2" x2="21" y2="22" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="var(--toast-success-from)" />
          <stop offset="52%" stopColor="var(--toast-success-mid)" />
          <stop offset="100%" stopColor="var(--toast-success-to)" />
        </linearGradient>
        <linearGradient id={sheenId} x1="12" y1="2.5" x2="12" y2="11" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.44" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <circle cx="12" cy="12" r="10.25" fill={`url(#${gradId})`} />
      <ellipse cx="12" cy="6.6" rx="6.4" ry="3.2" fill={`url(#${sheenId})`} />
      <path
        d="M7.65 12.35L10.55 15.25L16.55 9.15"
        stroke="#ffffff"
        strokeWidth="2.35"
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={1}
        className="mac-toast-stroke mac-toast-stroke-1"
      />
    </svg>
  );
}

export function MacToastIconError() {
  const uid = useId();
  const gradId = `${uid}-grad`;
  const sheenId = `${uid}-sheen`;

  return (
    <svg
      viewBox="0 0 24 24"
      className="mac-toast-svg mac-toast-svg-pop"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="3" y1="2" x2="21" y2="22" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="var(--toast-error-from)" />
          <stop offset="52%" stopColor="var(--toast-error-mid)" />
          <stop offset="100%" stopColor="var(--toast-error-to)" />
        </linearGradient>
        <linearGradient id={sheenId} x1="12" y1="2.5" x2="12" y2="11" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.42" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <circle cx="12" cy="12" r="10.25" fill={`url(#${gradId})`} />
      <ellipse cx="12" cy="6.6" rx="6.4" ry="3.2" fill={`url(#${sheenId})`} />
      <path
        d="M8.9 8.9L15.1 15.1"
        stroke="#ffffff"
        strokeWidth="2.35"
        strokeLinecap="round"
        pathLength={1}
        className="mac-toast-stroke mac-toast-stroke-1"
      />
      <path
        d="M15.1 8.9L8.9 15.1"
        stroke="#ffffff"
        strokeWidth="2.35"
        strokeLinecap="round"
        pathLength={1}
        className="mac-toast-stroke mac-toast-stroke-2"
      />
    </svg>
  );
}

export function MacToastIconWarning() {
  const uid = useId();
  const gradId = `${uid}-grad`;
  const sheenId = `${uid}-sheen`;

  return (
    <svg
      viewBox="0 0 24 24"
      className="mac-toast-svg mac-toast-svg-pop"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="4" y1="2" x2="20" y2="21" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="var(--toast-warning-from)" />
          <stop offset="54%" stopColor="var(--toast-warning-mid)" />
          <stop offset="100%" stopColor="var(--toast-warning-to)" />
        </linearGradient>
        <linearGradient id={sheenId} x1="12" y1="3.5" x2="12" y2="11.5" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.44" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path
        d="M9.95 3.65c.91-1.58 3.19-1.58 4.1 0l7.52 13.02c.91 1.58-.23 3.55-2.05 3.55H4.48c-1.82 0-2.96-1.97-2.05-3.55L9.95 3.65Z"
        fill={`url(#${gradId})`}
      />
      <ellipse cx="12" cy="7.6" rx="3.1" ry="2.5" fill={`url(#${sheenId})`} />
      <path
        d="M12 8.75v4.35"
        stroke="#ffffff"
        strokeWidth="2.3"
        strokeLinecap="round"
        pathLength={1}
        className="mac-toast-stroke mac-toast-stroke-1"
      />
      <circle cx="12" cy="16.35" r="1.28" fill="#ffffff" className="mac-toast-dot" />
    </svg>
  );
}

export function MacToastIconInfo() {
  const uid = useId();
  const gradId = `${uid}-grad`;
  const sheenId = `${uid}-sheen`;

  return (
    <svg
      viewBox="0 0 24 24"
      className="mac-toast-svg mac-toast-svg-pop"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="3" y1="2" x2="21" y2="22" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="var(--toast-info-from)" />
          <stop offset="52%" stopColor="var(--toast-info-mid)" />
          <stop offset="100%" stopColor="var(--toast-info-to)" />
        </linearGradient>
        <linearGradient id={sheenId} x1="12" y1="2.5" x2="12" y2="11" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.44" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <circle cx="12" cy="12" r="10.25" fill={`url(#${gradId})`} />
      <ellipse cx="12" cy="6.6" rx="6.4" ry="3.2" fill={`url(#${sheenId})`} />
      <circle cx="12" cy="7.75" r="1.32" fill="#ffffff" className="mac-toast-dot" />
      <path
        d="M12 11.15v5.3"
        stroke="#ffffff"
        strokeWidth="2.35"
        strokeLinecap="round"
        pathLength={1}
        className="mac-toast-stroke mac-toast-stroke-1"
      />
    </svg>
  );
}

export function MacToastIconLoading() {
  const uid = useId();
  const arcId = `${uid}-arc`;

  return (
    <svg viewBox="0 0 24 24" className="mac-toast-svg" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={arcId} x1="12" y1="20.4" x2="19.27" y2="7.8" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="var(--toast-accent)" stopOpacity="0" />
          <stop offset="48%" stopColor="var(--toast-accent)" stopOpacity="0.52" />
          <stop offset="100%" stopColor="var(--toast-accent)" stopOpacity="1" />
        </linearGradient>
      </defs>
      <circle
        cx="12"
        cy="12"
        r="8.4"
        stroke="var(--toast-accent)"
        strokeOpacity="0.16"
        strokeWidth="2.35"
      />
      <g className="mac-toast-orbit">
        <path
          d="M12 20.4A8.4 8.4 0 1 1 19.27 7.8"
          stroke={`url(#${arcId})`}
          strokeWidth="2.45"
          strokeLinecap="round"
        />
        <circle cx="19.27" cy="7.8" r="1.25" fill="var(--toast-accent)" />
      </g>
    </svg>
  );
}

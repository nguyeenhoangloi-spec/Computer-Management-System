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

export function ArrowLeft({ ...props }: MacIconProps) {
  return (
    <MacIcon {...props}>
      <path d="M19 12H5.25M10.75 6.5L5.25 12l5.5 5.5" stroke="currentColor" />
    </MacIcon>
  );
}

export function ArrowRight({ ...props }: MacIconProps) {
  return (
    <MacIcon {...props}>
      <path d="M5 12h13.75M13.25 6.5L18.75 12l-5.5 5.5" stroke="currentColor" />
    </MacIcon>
  );
}

export function ArrowUp({ ...props }: MacIconProps) {
  return (
    <MacIcon {...props}>
      <path d="M12 19V5.25M6.5 10.75L12 5.25l5.5 5.5" stroke="currentColor" />
    </MacIcon>
  );
}

export function ArrowDown({ ...props }: MacIconProps) {
  return (
    <MacIcon {...props}>
      <path d="M12 5v13.75M6.5 13.25L12 18.75l5.5-5.5" stroke="currentColor" />
    </MacIcon>
  );
}

export function ArrowDownUp({ ...props }: MacIconProps) {
  return (
    <MacIcon {...props}>
      <path
        d="M7.5 4.25v15.5M4.5 16.75l3 3 3-3M16.5 19.75V4.25M13.5 7.25l3-3 3 3"
        stroke="currentColor"
      />
    </MacIcon>
  );
}

export function ArrowLeftRight({ ...props }: MacIconProps) {
  return (
    <MacIcon {...props}>
      <path
        d="M4.25 8.25h15.5M16.75 5.25l3 3-3 3M19.75 15.75H4.25M7.25 12.75l-3 3 3 3"
        stroke="currentColor"
      />
    </MacIcon>
  );
}

export function ChevronRight({ ...props }: MacIconProps) {
  return (
    <MacIcon {...props}>
      <path d="M9.25 6.25L15 12l-5.75 5.75" stroke="currentColor" />
    </MacIcon>
  );
}

export function ChevronsLeft({ ...props }: MacIconProps) {
  return (
    <MacIcon {...props}>
      <path d="M11.75 6.75L6.5 12l5.25 5.25M17.5 6.75L12.25 12l5.25 5.25" stroke="currentColor" />
    </MacIcon>
  );
}

export function ChevronsRight({ ...props }: MacIconProps) {
  return (
    <MacIcon {...props}>
      <path d="M6.5 6.75L11.75 12 6.5 17.25M12.25 6.75L17.5 12l-5.25 5.25" stroke="currentColor" />
    </MacIcon>
  );
}

export function ChevronsDownUp({ ...props }: MacIconProps) {
  return (
    <MacIcon {...props}>
      <path d="M7.5 4.75L12 9.25l4.5-4.5M7.5 19.25L12 14.75l4.5 4.5" stroke="currentColor" />
    </MacIcon>
  );
}

export function ChevronsUpDown({ ...props }: MacIconProps) {
  return (
    <MacIcon {...props}>
      <path d="M7.5 9.25L12 4.75l4.5 4.5M7.5 14.75L12 19.25l4.5-4.5" stroke="currentColor" />
    </MacIcon>
  );
}

export function Menu({ ...props }: MacIconProps) {
  return (
    <MacIcon {...props}>
      <path d="M4.25 6.75h15.5M4.25 12h15.5M4.25 17.25h15.5" stroke="currentColor" />
    </MacIcon>
  );
}

export function PanelLeftClose({ ...props }: MacIconProps) {
  return (
    <MacIcon {...props}>
      <g stroke="currentColor">
        <rect x="3" y="4" width="18" height="16" rx="3.2" />
        <path d="M9.15 4.25v15.5" />
        <path d="M15.4 9.65L13.15 12l2.25 2.35" />
      </g>
    </MacIcon>
  );
}

export function PanelLeftOpen({ ...props }: MacIconProps) {
  return (
    <MacIcon {...props}>
      <g stroke="currentColor">
        <rect x="3" y="4" width="18" height="16" rx="3.2" />
        <path d="M9.15 4.25v15.5" />
        <path d="M13.25 9.65L15.5 12l-2.25 2.35" />
      </g>
    </MacIcon>
  );
}

export function MoreHorizontal({ ...props }: MacIconProps) {
  return (
    <MacIcon {...props}>
      <circle cx="5.75" cy="12" r="1.45" fill="currentColor" />
      <circle cx="12" cy="12" r="1.45" fill="currentColor" />
      <circle cx="18.25" cy="12" r="1.45" fill="currentColor" />
    </MacIcon>
  );
}

/** Thanh trượt điều chỉnh hiển thị / bộ lọc (3 thanh ngang kèm nút tròn, khác hẳn bánh răng Cấu hình) */
export function SlidersHorizontal({ filled = false, strokeWidth, ...props }: MacIconProps) {
  const sw = numStroke(strokeWidth);
  return (
    <MacIcon filled={filled} strokeWidth={strokeWidth} {...props}>
      <g stroke="currentColor" strokeWidth={filled ? sw + 0.25 : sw}>
        <path d="M3.5 6.5h4.25M12.25 6.5h8.25M3.5 12h10.25M18.25 12h2.25M3.5 17.5h5.75M13.75 17.5h6.75" />
        <circle cx="10" cy="6.5" r="2.25" fill={filled ? 'currentColor' : 'none'} />
        <circle cx="16" cy="12" r="2.25" fill={filled ? 'currentColor' : 'none'} />
        <circle cx="11.5" cy="17.5" r="2.25" fill={filled ? 'currentColor' : 'none'} />
      </g>
    </MacIcon>
  );
}

/** Phễu lọc nâng cao (Outline ↔ Solid) */
export function Filter({ filled = false, ...props }: MacIconProps) {
  return (
    <MacIcon filled={filled} {...props}>
      {filled ? (
        <path
          d="M4.85 3.6h14.3c1.38 0 2.13 1.62 1.24 2.68l-5.54 6.57c-.23.27-.35.62-.35.98v5.12c0 .66-.48 1.23-1.13 1.35l-2.3.42c-.86.16-1.65-.5-1.65-1.37v-5.52c0-.36-.12-.71-.35-.98L3.61 6.28C2.72 5.22 3.47 3.6 4.85 3.6Z"
          fill="currentColor"
        />
      ) : (
        <path
          d="M4.65 4.25h14.7c.94 0 1.45 1.1.85 1.82l-5.7 6.75a1.5 1.5 0 0 0-.35.97v4.96a1 1 0 0 1-.82.98l-2.15.4a1 1 0 0 1-1.18-.98v-5.36c0-.36-.13-.7-.35-.97L3.8 6.07c-.6-.72-.09-1.82.85-1.82Z"
          stroke="currentColor"
        />
      )}
    </MacIcon>
  );
}

/** Tìm kiếm kiểu Instagram Search (đậm quang học khi focus/đang gõ) */
export function Search({ filled = false, strokeWidth, ...props }: MacIconProps) {
  const sw = numStroke(strokeWidth);
  return (
    <MacIcon filled={filled} strokeWidth={strokeWidth} {...props}>
      <g stroke="currentColor" strokeWidth={filled ? sw + 0.65 : sw}>
        <circle cx="10.75" cy="10.75" r="6.75" />
        <path d="M15.75 15.75L20.1 20.1" />
      </g>
    </MacIcon>
  );
}

export function Plus({ ...props }: MacIconProps) {
  return (
    <MacIcon {...props}>
      <path d="M12 5v14M5 12h14" stroke="currentColor" />
    </MacIcon>
  );
}

export function Minus({ ...props }: MacIconProps) {
  return (
    <MacIcon {...props}>
      <path d="M5.25 12h13.5" stroke="currentColor" />
    </MacIcon>
  );
}

export function X({ ...props }: MacIconProps) {
  return (
    <MacIcon {...props}>
      <path d="M6.25 6.25l11.5 11.5M17.75 6.25l-11.5 11.5" stroke="currentColor" />
    </MacIcon>
  );
}

export function Check({ ...props }: MacIconProps) {
  return (
    <MacIcon {...props}>
      <path d="M5 12.6l4.6 4.65L19.25 7.25" stroke="currentColor" />
    </MacIcon>
  );
}

/** Hiển thị / Nhãn 3D (Outline ↔ Solid khoét đồng tử) */
export function Eye({ filled = false, ...props }: MacIconProps) {
  return (
    <MacIcon filled={filled} {...props}>
      {filled ? (
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M12 5.1c-4.78 0-8.46 2.86-9.82 6.32a1.62 1.62 0 0 0 0 1.16C3.54 16.04 7.22 18.9 12 18.9s8.46-2.86 9.82-6.32a1.62 1.62 0 0 0 0-1.16C20.46 7.96 16.78 5.1 12 5.1Zm0 3.7a3.2 3.2 0 1 0 0 6.4 3.2 3.2 0 0 0 0-6.4Zm0 1.85a1.35 1.35 0 1 1 0 2.7 1.35 1.35 0 0 1 0-2.7Z"
          fill="currentColor"
        />
      ) : (
        <g stroke="currentColor">
          <path d="M2.65 12c1.45-3.65 4.95-6.25 9.35-6.25S19.9 8.35 21.35 12c-1.45 3.65-4.95 6.25-9.35 6.25S4.1 15.65 2.65 12Z" />
          <circle cx="12" cy="12" r="2.85" />
        </g>
      )}
    </MacIcon>
  );
}

export function EyeOff({ ...props }: MacIconProps) {
  return (
    <MacIcon {...props}>
      <g stroke="currentColor">
        <path d="M10.15 6.05A10.1 10.1 0 0 1 12 5.75c4.4 0 7.9 2.6 9.35 6.25a11.3 11.3 0 0 1-2.85 4.05" />
        <path d="M6.4 7.65A11.4 11.4 0 0 0 2.65 12c1.45 3.65 4.95 6.25 9.35 6.25 1.3 0 2.55-.24 3.68-.68" />
        <path d="M14.3 14.3a2.85 2.85 0 0 1-4.05-4.05" />
        <path d="M3.75 3.75l16.5 16.5" />
      </g>
    </MacIcon>
  );
}

export function Edit({ ...props }: MacIconProps) {
  return (
    <MacIcon {...props}>
      <g stroke="currentColor">
        <path d="M12.25 4.5H6.5A2.75 2.75 0 0 0 3.75 7.25v10.25a2.75 2.75 0 0 0 2.75 2.75h10.25a2.75 2.75 0 0 0 2.75-2.75v-5.75" />
        <path d="M16.9 3.85a2.05 2.05 0 0 1 2.9 2.9l-7.95 7.95-3.45.85.85-3.45 7.65-8.25Z" />
      </g>
    </MacIcon>
  );
}

export function Trash2({ ...props }: MacIconProps) {
  return (
    <MacIcon {...props}>
      <g stroke="currentColor">
        <path d="M4.25 6.5h15.5" />
        <path d="M9.15 6.5V4.85A1.6 1.6 0 0 1 10.75 3.25h2.5a1.6 1.6 0 0 1 1.6 1.6V6.5" />
        <path d="M6.25 6.5l.85 11.5a2.4 2.4 0 0 0 2.4 2.25h5a2.4 2.4 0 0 0 2.4-2.25l.85-11.5" />
        <path d="M10.15 10.75v5.5M13.85 10.75v5.5" />
      </g>
    </MacIcon>
  );
}

export function Save({ ...props }: MacIconProps) {
  return (
    <MacIcon {...props}>
      <g stroke="currentColor">
        <path d="M16.25 3.5H6.5A2.75 2.75 0 0 0 3.75 6.25v11.5a2.75 2.75 0 0 0 2.75 2.75h11a2.75 2.75 0 0 0 2.75-2.75V7.5L16.25 3.5Z" />
        <path d="M8 3.65v4.6a1.15 1.15 0 0 0 1.15 1.15h5.45" />
        <rect x="7.5" y="13.25" width="9" height="7.1" rx="1.35" />
      </g>
    </MacIcon>
  );
}

export function Copy({ ...props }: MacIconProps) {
  return (
    <MacIcon {...props}>
      <g stroke="currentColor">
        <rect x="8.75" y="8.75" width="11.5" height="11.5" rx="2.65" />
        <path d="M5.75 15.25H5.5A2.25 2.25 0 0 1 3.25 13V5.5A2.25 2.25 0 0 1 5.5 3.25H13a2.25 2.25 0 0 1 2.25 2.25v.25" />
      </g>
    </MacIcon>
  );
}

export function Printer({ ...props }: MacIconProps) {
  return (
    <MacIcon {...props}>
      <g stroke="currentColor">
        <path d="M7.25 8.5V4.75a1.5 1.5 0 0 1 1.5-1.5h6.5a1.5 1.5 0 0 1 1.5 1.5V8.5" />
        <path d="M7 16.75H5.5a2.5 2.5 0 0 1-2.5-2.5V11a2.5 2.5 0 0 1 2.5-2.5h13A2.5 2.5 0 0 1 21 11v3.25a2.5 2.5 0 0 1-2.5 2.5H17" />
        <rect x="7.25" y="13.5" width="9.5" height="7" rx="1.65" />
        <circle cx="17.25" cy="11.5" r="0.8" fill="currentColor" stroke="none" />
      </g>
    </MacIcon>
  );
}

export function Download({ ...props }: MacIconProps) {
  return (
    <MacIcon {...props}>
      <g stroke="currentColor">
        <path d="M12 4.25v10.5M8 11l4 4 4-4" />
        <path d="M4.25 16.5v1.25a2.5 2.5 0 0 0 2.5 2.5h10.5a2.5 2.5 0 0 0 2.5-2.5V16.5" />
      </g>
    </MacIcon>
  );
}

export function Upload({ ...props }: MacIconProps) {
  return (
    <MacIcon {...props}>
      <g stroke="currentColor">
        <path d="M12 15V4.5M8 8.25l4-4 4 4" />
        <path d="M4.25 16.5v1.25a2.5 2.5 0 0 0 2.5 2.5h10.5a2.5 2.5 0 0 0 2.5-2.5V16.5" />
      </g>
    </MacIcon>
  );
}

export function RefreshCw({ ...props }: MacIconProps) {
  return (
    <MacIcon {...props}>
      <g stroke="currentColor">
        <path d="M19.75 11.75a7.75 7.75 0 0 0-13.5-5.2L4.25 8.5" />
        <path d="M4.25 4.75v3.75h3.75" />
        <path d="M4.25 12.25a7.75 7.75 0 0 0 13.5 5.2l2-1.95" />
        <path d="M19.75 19.25V15.5H16" />
      </g>
    </MacIcon>
  );
}

export function LogOut({ ...props }: MacIconProps) {
  return (
    <MacIcon {...props}>
      <g stroke="currentColor">
        <path d="M10 20H6.5A2.75 2.75 0 0 1 3.75 17.25V6.75A2.75 2.75 0 0 1 6.5 4H10" />
        <path d="M15.75 8.25L19.75 12l-4 3.75M19.5 12H9.75" />
      </g>
    </MacIcon>
  );
}

/** Ổ khóa bảo mật (hỗ trợ API filled Solid, giữ Outline mặc định trên badge khóa quyền) */
export function Lock({ filled = false, ...props }: MacIconProps) {
  return (
    <MacIcon filled={filled} {...props}>
      {filled ? (
        <>
          <path d="M8.1 10.5V7.4a3.9 3.9 0 0 1 7.8 0v3.1" stroke="currentColor" />
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M7 10.15h10a2.9 2.9 0 0 1 2.9 2.9v5.2a2.9 2.9 0 0 1-2.9 2.9H7a2.9 2.9 0 0 1-2.9-2.9v-5.2a2.9 2.9 0 0 1 2.9-2.9Zm5 3.6a1.35 1.35 0 0 0-.75 2.47v1.28a.75.75 0 1 0 1.5 0v-1.28a1.35 1.35 0 0 0-.75-2.47Z"
            fill="currentColor"
          />
        </>
      ) : (
        <g stroke="currentColor">
          <rect x="4.5" y="10.5" width="15" height="10" rx="2.75" />
          <path d="M8.25 10.5V7.5a3.75 3.75 0 0 1 7.5 0v3" />
          <circle cx="12" cy="15.35" r="0.95" fill="currentColor" stroke="none" />
        </g>
      )}
    </MacIcon>
  );
}

export function Unlock({ ...props }: MacIconProps) {
  return (
    <MacIcon {...props}>
      <g stroke="currentColor">
        <rect x="4.5" y="10.5" width="15" height="10" rx="2.75" />
        <path d="M8.25 10.5V7.5a3.75 3.75 0 0 1 7.15-1.55" />
        <circle cx="12" cy="15.35" r="0.95" fill="currentColor" stroke="none" />
      </g>
    </MacIcon>
  );
}

/** Thông báo chuông (Outline ↔ Solid) */
export function Bell({ filled = false, ...props }: MacIconProps) {
  return (
    <MacIcon filled={filled} {...props}>
      {filled ? (
        <g fill="currentColor">
          <path d="M12 3a6.25 6.25 0 0 0-6.25 6.25v2.9c0 1.24-.42 2.44-1.19 3.4l-.45.57A1.2 1.2 0 0 0 5.05 18h13.9a1.2 1.2 0 0 0 .94-1.88l-.45-.57a5.5 5.5 0 0 1-1.19-3.4v-2.9A6.25 6.25 0 0 0 12 3Z" />
          <path d="M9.75 19.25a2.35 2.35 0 0 0 4.5 0h-4.5Z" />
        </g>
      ) : (
        <g stroke="currentColor">
          <path d="M6.25 9.5a5.75 5.75 0 1 1 11.5 0v2.8c0 1.25.43 2.47 1.21 3.45l.34.43a.85.85 0 0 1-.66 1.37H5.36a.85.85 0 0 1-.66-1.37l.34-.43a5.5 5.5 0 0 0 1.21-3.45V9.5Z" />
          <path d="M9.85 20.1a2.35 2.35 0 0 0 4.3 0" />
        </g>
      )}
    </MacIcon>
  );
}

/** Giao diện Sáng — Mặt trời bo tròn tinh gọn */
export function Sun({ filled = false, ...props }: MacIconProps) {
  return (
    <MacIcon filled={filled} {...props}>
      <g stroke="currentColor">
        <circle cx="12" cy="12" r="4.1" fill={filled ? 'currentColor' : 'none'} />
        <path d="M12 2.9v2.1M12 19v2.1M2.9 12H5M19 12h2.1M5.55 5.55l1.5 1.5M16.95 16.95l1.5 1.5M18.45 5.55l-1.5 1.5M7.05 16.95l-1.5 1.5" />
      </g>
    </MacIcon>
  );
}

/** Giao diện Tối — Trăng lưỡi liềm bo mềm */
export function Moon({ filled = false, ...props }: MacIconProps) {
  return (
    <MacIcon filled={filled} {...props}>
      <path
        d="M19.85 14.35A7.95 7.95 0 0 1 9.65 4.15a8.15 8.15 0 1 0 10.2 10.2Z"
        fill={filled ? 'currentColor' : 'none'}
        stroke={filled ? 'none' : 'currentColor'}
      />
    </MacIcon>
  );
}

/** Hiệu ứng giao diện — Quả cầu chuyển động kèm 3 vệt quỹ đạo kiểu Telegram Web A */
export function MotionComet({ filled = false, ...props }: MacIconProps) {
  return (
    <MacIcon filled={filled} {...props}>
      <circle
        cx="14.4"
        cy="9.6"
        r="4.55"
        fill={filled ? 'currentColor' : 'none'}
        stroke="currentColor"
      />
      <g stroke="currentColor">
        <path d="M4.6 13.1L8.65 9.05" />
        <path d="M5.7 18.3L9.85 14.15" />
        <path d="M10.9 19.4L14.95 15.35" />
      </g>
    </MacIcon>
  );
}

/** Phát / Bắt đầu xoay 360° — Tam giác bo tròn kiểu Instagram Reels */
export function Play({ filled = false, ...props }: MacIconProps) {
  return (
    <MacIcon filled={filled} {...props}>
      <path
        d="M6.6 6.6a1.8 1.8 0 0 1 2.7-1.55l9.15 5.4a1.8 1.8 0 0 1 0 3.1l-9.15 5.4A1.8 1.8 0 0 1 6.6 17.4V6.6Z"
        fill={filled ? 'currentColor' : 'none'}
        stroke={filled ? 'none' : 'currentColor'}
      />
    </MacIcon>
  );
}

/** Tạm dừng — 2 thanh viên thuốc bo mềm */
export function Pause({ filled = false, ...props }: MacIconProps) {
  return (
    <MacIcon filled={filled} {...props}>
      {filled ? (
        <g fill="currentColor">
          <rect x="6" y="4.5" width="4.4" height="15" rx="2" />
          <rect x="13.6" y="4.5" width="4.4" height="15" rx="2" />
        </g>
      ) : (
        <g stroke="currentColor">
          <rect x="6.25" y="4.75" width="4" height="14.5" rx="1.65" />
          <rect x="13.75" y="4.75" width="4" height="14.5" rx="1.65" />
        </g>
      )}
    </MacIcon>
  );
}

/** Mở toàn trang / Phóng rộng khung chi tiết — 2 mũi tên chéo đối xứng chuẩn Apple HIG */
export function Maximize2({ ...props }: MacIconProps) {
  return (
    <MacIcon {...props}>
      <path
        d="M14.25 4.75h5v5M19.25 4.75l-5.75 5.75M9.75 19.25h-5v-5M4.75 19.25l5.75-5.75"
        stroke="currentColor"
      />
    </MacIcon>
  );
}

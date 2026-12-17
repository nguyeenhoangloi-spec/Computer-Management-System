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

/** Tổng quan — 4 ô bento squircle bất đối xứng kiểu Instagram × Apple */
export function LayoutDashboard({ filled = false, ...props }: MacIconProps) {
  return (
    <MacIcon filled={filled} {...props}>
      {filled ? (
        <g fill="currentColor">
          <rect x="2.75" y="2.75" width="8.25" height="10.25" rx="2.8" />
          <rect x="13" y="2.75" width="8.25" height="6.75" rx="2.8" />
          <rect x="13" y="11.25" width="8.25" height="10" rx="2.8" />
          <rect x="2.75" y="14.75" width="8.25" height="6.5" rx="2.8" />
        </g>
      ) : (
        <g stroke="currentColor">
          <rect x="3.25" y="3.25" width="7.4" height="9.4" rx="2.4" />
          <rect x="13.35" y="3.25" width="7.4" height="6" rx="2.4" />
          <rect x="13.35" y="11.6" width="7.4" height="9.15" rx="2.4" />
          <rect x="3.25" y="15" width="7.4" height="5.75" rx="2.4" />
        </g>
      )}
    </MacIcon>
  );
}

/** Tài sản — Hộp hồ sơ tài sản bo mềm có nắp đậy và khe nhãn nhận diện */
export function Boxes({ filled = false, ...props }: MacIconProps) {
  return (
    <MacIcon filled={filled} {...props}>
      {filled ? (
        <g fill="currentColor">
          <rect x="2.4" y="3.1" width="19.2" height="4.5" rx="2.1" />
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M3.6 9.15h16.8v8.45a3.3 3.3 0 0 1-3.3 3.3H6.9a3.3 3.3 0 0 1-3.3-3.3V9.15Zm5.55 3.15a.95.95 0 1 0 0 1.9h5.7a.95.95 0 1 0 0-1.9h-5.7Z"
          />
        </g>
      ) : (
        <g stroke="currentColor">
          <rect x="2.75" y="3.5" width="18.5" height="4.25" rx="1.85" />
          <path d="M4.25 7.75v9.85a2.9 2.9 0 0 0 2.9 2.9h9.7a2.9 2.9 0 0 0 2.9-2.9V7.75" />
          <path d="M9.5 12.25h5" />
        </g>
      )}
    </MacIcon>
  );
}

/** Máy tính — Dáng màn hình Studio Display thanh mảnh */
export function Monitor({ filled = false, ...props }: MacIconProps) {
  return (
    <MacIcon filled={filled} {...props}>
      {filled ? (
        <g fill="currentColor">
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M5.5 3h13A3.25 3.25 0 0 1 21.75 6.25v7.5A3.25 3.25 0 0 1 18.5 17h-13a3.25 3.25 0 0 1-3.25-3.25v-7.5A3.25 3.25 0 0 1 5.5 3Zm-.25 10.65a.85.85 0 1 0 0 1.7h13.5a.85.85 0 1 0 0-1.7H5.25Z"
          />
          <path d="M10.55 17h2.9l.55 2.4h-4l.55-2.4Z" />
          <rect x="7.5" y="19.15" width="9" height="2" rx="1" />
        </g>
      ) : (
        <g stroke="currentColor">
          <rect x="2.85" y="3.5" width="18.3" height="12.6" rx="2.9" />
          <path d="M12 16.1v4.15" />
          <path d="M8.1 20.25h7.8" />
          <circle cx="12" cy="13.55" r="0.6" fill="currentColor" stroke="none" />
        </g>
      )}
    </MacIcon>
  );
}

/** Thiết bị CNTT — Cụm thiết bị mạng/ngoại vi có 2 sóng tín hiệu và đèn cổng (tách hẳn Ổ cứng) */
export function ItHardware({ filled = false, strokeWidth, ...props }: MacIconProps) {
  const sw = numStroke(strokeWidth);
  return (
    <MacIcon filled={filled} strokeWidth={strokeWidth} {...props}>
      {filled ? (
        <>
          <path
            d="M9.15 9.15a4.35 4.35 0 0 1 5.7 0M6.25 6.35a8.35 8.35 0 0 1 11.5 0"
            stroke="currentColor"
            strokeWidth={sw + 0.35}
          />
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M6.1 12.15h11.8a3.6 3.6 0 0 1 3.6 3.6v1.45a3.6 3.6 0 0 1-3.6 3.6H6.1a3.6 3.6 0 0 1-3.6-3.6v-1.45a3.6 3.6 0 0 1 3.6-3.6Zm1.45 3.15a1.15 1.15 0 1 0 0 2.3 1.15 1.15 0 0 0 0-2.3Zm3.65 0a1.15 1.15 0 1 0 0 2.3 1.15 1.15 0 0 0 0-2.3Zm3.75.25a.9.9 0 1 0 0 1.8h2.6a.9.9 0 1 0 0-1.8h-2.6Z"
            fill="currentColor"
          />
        </>
      ) : (
        <g stroke="currentColor">
          <path d="M9.2 9.45a4.2 4.2 0 0 1 5.6 0" />
          <path d="M6.35 6.55a8.15 8.15 0 0 1 11.3 0" />
          <rect x="3" y="12.5" width="18" height="7.75" rx="3.2" />
          <circle cx="7.45" cy="16.38" r="0.95" fill="currentColor" stroke="none" />
          <circle cx="11.05" cy="16.38" r="0.95" fill="currentColor" stroke="none" />
          <path d="M14.75 16.38h2.6" />
        </g>
      )}
    </MacIcon>
  );
}

/** Nhóm tài sản — Xấp thẻ thư mục phân loại xếp lớp (tách hẳn Tài sản & Mô hình 3D) */
export function CategoryStack({ filled = false, ...props }: MacIconProps) {
  return (
    <MacIcon filled={filled} {...props}>
      {filled ? (
        <g fill="currentColor">
          <path
            d="M5.75 5.6a2.1 2.1 0 0 1 2.1-2.1h8.3a2.1 2.1 0 0 1 2.1 2.1v.65h-12.5V5.6Z"
            opacity="0.62"
          />
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M2.75 9.65a2.65 2.65 0 0 1 2.65-2.65h3.55c.78 0 1.52.36 1.99.98l.62.81c.24.31.61.5 1 .5h6.04a2.65 2.65 0 0 1 2.65 2.65v6.25a2.85 2.85 0 0 1-2.85 2.85H5.6a2.85 2.85 0 0 1-2.85-2.85V9.65Zm4.65 4.45a.95.95 0 1 0 0 1.9h9.2a.95.95 0 1 0 0-1.9H7.4Z"
          />
        </g>
      ) : (
        <g stroke="currentColor">
          <path d="M5.85 6.8V5.65a2 2 0 0 1 2-2h8.3a2 2 0 0 1 2 2V6.8" />
          <path d="M3.25 9.6a2.4 2.4 0 0 1 2.4-2.4h3.35c.72 0 1.4.33 1.84.9l.68.88c.24.31.6.49.99.49h5.84a2.4 2.4 0 0 1 2.4 2.4v6a2.55 2.55 0 0 1-2.55 2.55H5.8a2.55 2.55 0 0 1-2.55-2.55V9.6Z" />
          <path d="M7.65 14.95h8.7" />
        </g>
      )}
    </MacIcon>
  );
}

/** Vị trí — Ghim định vị giọt nước bo mềm khoét tâm tròn */
export function MapPin({ filled = false, ...props }: MacIconProps) {
  return (
    <MacIcon filled={filled} {...props}>
      {filled ? (
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M12 2.4a7.75 7.75 0 0 0-7.75 7.75c0 4.08 3.05 8.05 6.36 11.08.78.71 2 .71 2.78 0 3.31-3.03 6.36-7 6.36-11.08A7.75 7.75 0 0 0 12 2.4Zm0 4.85a2.95 2.95 0 1 0 0 5.9 2.95 2.95 0 0 0 0-5.9Z"
          fill="currentColor"
        />
      ) : (
        <g stroke="currentColor">
          <path d="M12 21.1c-.45 0-.88-.18-1.22-.5C7.6 17.6 4.8 13.9 4.8 10.15a7.2 7.2 0 1 1 14.4 0c0 3.75-2.8 7.45-5.98 10.45-.34.32-.77.5-1.22.5Z" />
          <circle cx="12" cy="10.1" r="2.65" />
        </g>
      )}
    </MacIcon>
  );
}

/** Khoa phòng — Kiến trúc tòa nhà bệnh viện kèm chữ thập y tế tinh tế */
export function Building2({ filled = false, ...props }: MacIconProps) {
  return (
    <MacIcon filled={filled} {...props}>
      {filled ? (
        <g fill="currentColor">
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M8.6 2.85h6.8a2.35 2.35 0 0 1 2.35 2.35v15.95h-3.9v-3.55a1.85 1.85 0 1 0-3.7 0v3.55h-3.9V5.2A2.35 2.35 0 0 1 8.6 2.85Zm2.55 3.75a.85.85 0 0 1 1.7 0v1.45h1.45a.85.85 0 1 1 0 1.7h-1.45v1.45a.85.85 0 1 1-1.7 0V9.75H9.7a.85.85 0 1 1 0-1.7h1.45V6.6Z"
          />
          <path
            d="M2.5 12.6a2.1 2.1 0 0 1 2.1-2.1h.65v10.65H4.1a1.6 1.6 0 0 1-1.6-1.6V12.6Zm16.25-2.1h.65a2.1 2.1 0 0 1 2.1 2.1v6.95a1.6 1.6 0 0 1-1.6 1.6h-1.15V10.5Z"
            opacity="0.72"
          />
        </g>
      ) : (
        <g stroke="currentColor">
          <path d="M6.6 20.75V5.4a2.15 2.15 0 0 1 2.15-2.15h6.5a2.15 2.15 0 0 1 2.15 2.15v15.35" />
          <path d="M6.6 11.1H4.5a1.75 1.75 0 0 0-1.75 1.75v6.4a1.5 1.5 0 0 0 1.5 1.5h15.5a1.5 1.5 0 0 0 1.5-1.5v-6.4a1.75 1.75 0 0 0-1.75-1.75h-2.1" />
          <path d="M12 6.85v4.1M9.95 8.9h4.1" />
          <path d="M10.2 20.75v-3.4a1.8 1.8 0 0 1 3.6 0v3.4" />
        </g>
      )}
    </MacIcon>
  );
}

/** Người dùng — Hai bóng người bo tròn hữu cơ kiểu Instagram */
export function UsersRound({ filled = false, ...props }: MacIconProps) {
  return (
    <MacIcon filled={filled} {...props}>
      {filled ? (
        <g fill="currentColor">
          <circle cx="9.35" cy="7.75" r="3.75" />
          <path d="M2.65 19.35c.4-3.55 3.2-5.65 6.7-5.65s6.3 2.1 6.7 5.65a1.3 1.3 0 0 1-1.28 1.45H3.93a1.3 1.3 0 0 1-1.28-1.45Z" />
          <g opacity="0.72">
            <circle cx="16.7" cy="8.7" r="2.75" />
            <path d="M16.15 13.75c2.65.15 4.9 1.85 5.25 4.85a1.2 1.2 0 0 1-1.18 1.35h-2.8c-.1-2.5-1.08-4.65-2.77-6.02.48-.12.99-.18 1.5-.18Z" />
          </g>
        </g>
      ) : (
        <g stroke="currentColor">
          <circle cx="9.35" cy="7.8" r="3.3" />
          <path d="M3.15 19.9c.38-3.3 2.95-5.35 6.2-5.35s5.82 2.05 6.2 5.35" />
          <circle cx="16.55" cy="8.7" r="2.35" />
          <path d="M17.25 14.8c2.05.45 3.4 1.95 3.65 4.5" />
        </g>
      )}
    </MacIcon>
  );
}

/** Vai trò — Khiên bảo mật bo mềm khoét dấu kiểm */
export function ShieldCheck({ filled = false, ...props }: MacIconProps) {
  return (
    <MacIcon filled={filled} {...props}>
      {filled ? (
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M11.35 2.55a1.45 1.45 0 0 1 1.3 0c2.35 1.2 4.88 1.82 7.22 2.02.77.07 1.38.7 1.38 1.48v4.85c0 5.25-3.45 9.08-7.68 10.72a4.3 4.3 0 0 1-3.14 0C6.2 19.98 2.75 16.15 2.75 10.9V6.05c0-.78.61-1.41 1.38-1.48 2.34-.2 4.87-.82 7.22-2.02Zm4.42 7.22a.95.95 0 0 0-1.36-1.32l-3.34 3.45-1.48-1.48a.95.95 0 0 0-1.34 1.34l2.17 2.17a.95.95 0 0 0 1.35-.01l4-4.15Z"
          fill="currentColor"
        />
      ) : (
        <g stroke="currentColor">
          <path d="M12 2.85c2.45 1.35 5.1 2 7.5 2.2.44.04.75.4.75.84v4.95c0 4.9-3.2 8.5-7.15 10.05a3 3 0 0 1-2.2 0C6.95 19.34 3.75 15.74 3.75 10.84V5.89c0-.44.31-.8.75-.84 2.4-.2 5.05-.85 7.5-2.2Z" />
          <path d="M9.1 12.15l2 2 4-4.2" />
        </g>
      )}
    </MacIcon>
  );
}

/** Phân quyền — Chìa khóa đầu tròn bo mềm */
export function KeyRound({ filled = false, strokeWidth, ...props }: MacIconProps) {
  const sw = numStroke(strokeWidth);
  return (
    <MacIcon filled={filled} strokeWidth={strokeWidth} {...props}>
      {filled ? (
        <>
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M8.1 10.45a5.1 5.1 0 1 0 0 10.2 5.1 5.1 0 0 0 0-10.2Zm-.35 3.4a1.65 1.65 0 1 0 0 3.3 1.65 1.65 0 0 0 0-3.3Z"
            fill="currentColor"
          />
          <path
            d="M11.6 12.05L19.8 3.85M16.55 7.1l2.45 2.45M19.1 4.55l2.15 2.15"
            stroke="currentColor"
            strokeWidth={sw + 0.55}
          />
        </>
      ) : (
        <g stroke="currentColor">
          <circle cx="8.15" cy="15.55" r="4.35" />
          <circle cx="7.75" cy="15.95" r="0.85" fill="currentColor" stroke="none" />
          <path d="M11.3 12.4l8.45-8.45" />
          <path d="M16.65 7.05l2.35 2.35" />
          <path d="M19.2 4.5l2.05 2.05" />
        </g>
      )}
    </MacIcon>
  );
}

/** Nhật ký — Vòng cung dòng thời gian kèm mũi tên quay ngược và kim đồng hồ */
export function History({ filled = false, strokeWidth, ...props }: MacIconProps) {
  const sw = numStroke(strokeWidth);
  return (
    <MacIcon filled={filled} strokeWidth={strokeWidth} {...props}>
      {filled ? (
        <>
          <path
            d="M4.2 12.15a7.8 7.8 0 1 0 2.05-5.3L4.4 8.7"
            stroke="currentColor"
            strokeWidth={sw + 0.5}
          />
          <path
            d="M3.25 4.45a.8.8 0 0 1 1.35-.57l4.15 4.15a.8.8 0 0 1-.57 1.37H4.05a.8.8 0 0 1-.8-.8V4.45Z"
            fill="currentColor"
          />
          <path
            d="M12 7.65v4.45l2.9 1.85"
            stroke="currentColor"
            strokeWidth={sw + 0.45}
          />
          <circle cx="12" cy="12.1" r="1.55" fill="currentColor" />
        </>
      ) : (
        <g stroke="currentColor">
          <path d="M4.15 12a7.85 7.85 0 1 0 2.1-5.35L4.15 8.75" />
          <path d="M4.15 4.65v4.1h4.1" />
          <path d="M12 7.75v4.35l2.85 1.8" />
        </g>
      )}
    </MacIcon>
  );
}

const GEAR_OUTER_PATH =
  'M10.42 3.65a1.65 1.65 0 0 1 3.16 0l.35 1.15c.2.67.92 1.05 1.59.84l1.15-.37a1.65 1.65 0 0 1 2.06 2.06l-.37 1.15c-.21.67.17 1.39.84 1.59l1.15.35a1.65 1.65 0 0 1 0 3.16l-1.15.35c-.67.2-1.05.92-.84 1.59l.37 1.15a1.65 1.65 0 0 1-2.06 2.06l-1.15-.37c-.67-.21-1.39.17-1.59.84l-.35 1.15a1.65 1.65 0 0 1-3.16 0l-.35-1.15c-.2-.67-.92-1.05-1.59-.84l-1.15.37a1.65 1.65 0 0 1-2.06-2.06l.37-1.15c.21-.67-.17-1.39-.84-1.59l-1.15-.35a1.65 1.65 0 0 1 0-3.16l1.15-.35c.67-.2 1.05-.92.84-1.59l-.37-1.15a1.65 1.65 0 0 1 2.06-2.06l1.15.37c.67.21 1.39-.17 1.59-.84l.35-1.15Z';

/** Cấu hình — Bánh răng 8 cánh bo mềm chuẩn Apple Settings (tách hẳn khỏi SlidersHorizontal) */
export function Settings2({ filled = false, ...props }: MacIconProps) {
  return (
    <MacIcon filled={filled} {...props}>
      {filled ? (
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d={`${GEAR_OUTER_PATH} M12 8.75a3.25 3.25 0 1 0 0 6.5 3.25 3.25 0 0 0 0-6.5Z`}
          fill="currentColor"
        />
      ) : (
        <g stroke="currentColor">
          <path d={GEAR_OUTER_PATH} />
          <circle cx="12" cy="12" r="2.85" />
        </g>
      )}
    </MacIcon>
  );
}

/** Mô hình 3D / Tổng thể / Xem 3D — Khối lập phương isometric 3D độc bản (tách hẳn khỏi Tài sản) */
export function Cube3D({ filled = false, ...props }: MacIconProps) {
  return (
    <MacIcon filled={filled} {...props}>
      {filled ? (
        <g fill="currentColor">
          {/* 3 mặt lập thể tách khe sáng tự nhiên tạo chiều sâu trên mọi nền Sáng/Tối/Xanh */}
          <path
            d="M11.15 2.75a1.75 1.75 0 0 1 1.7 0l6.85 3.85c.55.31.55 1.1 0 1.41l-7.25 4.08a.92.92 0 0 1-.9 0L4.3 8.01c-.55-.31-.55-1.1 0-1.41l6.85-3.85Z"
            opacity="0.7"
          />
          <path d="M3.45 9.95c0-.61.66-.99 1.19-.69l6.06 3.41a.9.9 0 0 1 .46.79v7.12c0 .62-.67 1-1.2.69l-5.75-3.24a1.5 1.5 0 0 1-.76-1.31V9.95Z" />
          <path
            d="M20.55 9.95c0-.61-.66-.99-1.19-.69l-6.06 3.41a.9.9 0 0 0-.46.79v7.12c0 .62.67 1 1.2.69l5.75-3.24c.47-.27.76-.77.76-1.31V9.95Z"
            opacity="0.88"
          />
        </g>
      ) : (
        <g stroke="currentColor">
          <path d="M11.2 2.95a1.65 1.65 0 0 1 1.6 0l6.85 3.9a1.65 1.65 0 0 1 .83 1.43v7.44a1.65 1.65 0 0 1-.83 1.43l-6.85 3.9a1.65 1.65 0 0 1-1.6 0l-6.85-3.9a1.65 1.65 0 0 1-.83-1.43V8.28a1.65 1.65 0 0 1 .83-1.43l6.85-3.9Z" />
          <path d="M4.05 7.55L12 12.05l7.95-4.5" />
          <path d="M12 12.05v9.1" />
        </g>
      )}
    </MacIcon>
  );
}

/** Thống kê — 3 cột biểu đồ bo tròn tăng dần độc bản (tách hẳn khỏi Tổng quan) */
export function BarChartStats({ filled = false, ...props }: MacIconProps) {
  return (
    <MacIcon filled={filled} {...props}>
      {filled ? (
        <g fill="currentColor">
          <rect x="3.5" y="12" width="4.4" height="7.5" rx="1.75" opacity="0.72" />
          <rect x="9.8" y="8" width="4.4" height="11.5" rx="1.75" opacity="0.88" />
          <rect x="16.1" y="4" width="4.4" height="15.5" rx="1.75" />
          <rect x="2.75" y="19.3" width="18.5" height="1.8" rx="0.9" />
        </g>
      ) : (
        <g stroke="currentColor">
          <rect x="4" y="12.5" width="3.6" height="7" rx="1.35" />
          <rect x="10.2" y="8.6" width="3.6" height="10.9" rx="1.35" />
          <rect x="16.4" y="4.5" width="3.6" height="15" rx="1.35" />
          <path d="M3 19.65h18" />
        </g>
      )}
    </MacIcon>
  );
}

/** Sơ đồ tầng / Sơ đồ cây — Cây nút squircle phân nhánh mềm */
export function FolderTree({ filled = false, strokeWidth, ...props }: MacIconProps) {
  const sw = numStroke(strokeWidth);
  return (
    <MacIcon filled={filled} strokeWidth={strokeWidth} {...props}>
      {filled ? (
        <>
          <rect x="2.75" y="3.25" width="6.35" height="5.6" rx="1.95" fill="currentColor" />
          <path
            d="M5.9 8.85v7.35a2 2 0 0 0 2 2h4.7M5.9 11.45h6.7"
            stroke="currentColor"
            strokeWidth={sw + 0.25}
          />
          <rect x="12.35" y="8.2" width="8.9" height="5.65" rx="2" fill="currentColor" opacity="0.82" />
          <rect x="12.35" y="15.25" width="8.9" height="5.65" rx="2" fill="currentColor" />
        </>
      ) : (
        <g stroke="currentColor">
          <rect x="3.25" y="3.75" width="5.5" height="4.95" rx="1.65" />
          <path d="M6 8.7v7.5a2 2 0 0 0 2 2h4.75" />
          <path d="M6 11.35h6.75" />
          <rect x="12.75" y="8.5" width="8" height="5.1" rx="1.75" />
          <rect x="12.75" y="15.55" width="8" height="5.1" rx="1.75" />
        </g>
      )}
    </MacIcon>
  );
}

/** Theo tầng / Tách tầng — 3 lớp mặt sàn isometric xếp chồng */
export function Layers({ filled = false, strokeWidth, ...props }: MacIconProps) {
  const sw = numStroke(strokeWidth);
  return (
    <MacIcon filled={filled} strokeWidth={strokeWidth} {...props}>
      {filled ? (
        <>
          <path
            d="M11.3 2.95a1.5 1.5 0 0 1 1.4 0l8.2 4.35a.95.95 0 0 1 0 1.68l-8.2 4.35a1.5 1.5 0 0 1-1.4 0L3.1 8.98a.95.95 0 0 1 0-1.68l8.2-4.35Z"
            fill="currentColor"
          />
          <path
            d="M3.65 12.85L12 17.25l8.35-4.4M3.65 16.65L12 21.05l8.35-4.4"
            stroke="currentColor"
            strokeWidth={sw + 0.3}
          />
        </>
      ) : (
        <g stroke="currentColor">
          <path d="M11.45 3.35a1.15 1.15 0 0 1 1.1 0l7.75 4.1a.75.75 0 0 1 0 1.32l-7.75 4.1a1.15 1.15 0 0 1-1.1 0L3.7 8.77a.75.75 0 0 1 0-1.32l7.75-4.1Z" />
          <path d="M3.75 12.75L12 17.1l8.25-4.35" />
          <path d="M3.75 16.55L12 20.9l8.25-4.35" />
        </g>
      )}
    </MacIcon>
  );
}

/** Danh sách / Bảng — Khung bảng dữ liệu bo mềm */
export function Table2({ filled = false, ...props }: MacIconProps) {
  return (
    <MacIcon filled={filled} {...props}>
      {filled ? (
        <>
          <path
            d="M6.15 3.75h11.7A3.15 3.15 0 0 1 21 6.9v2.75H3V6.9a3.15 3.15 0 0 1 3.15-3.15Z"
            fill="currentColor"
          />
          <g stroke="currentColor">
            <rect x="3.25" y="4" width="17.5" height="16" rx="2.9" />
            <path d="M3.5 14.5h17" />
            <path d="M9.4 9.5V20" />
          </g>
        </>
      ) : (
        <g stroke="currentColor">
          <rect x="3.25" y="4" width="17.5" height="16" rx="2.9" />
          <path d="M3.5 9.35h17" />
          <path d="M3.5 14.65h17" />
          <path d="M9.4 9.35V20" />
        </g>
      )}
    </MacIcon>
  );
}

/** Lưới thẻ — 4 ô squircle đều nhau 2×2 */
export function LayoutGrid({ filled = false, ...props }: MacIconProps) {
  return (
    <MacIcon filled={filled} {...props}>
      {filled ? (
        <g fill="currentColor">
          <rect x="3" y="3" width="8" height="8" rx="2.55" />
          <rect x="13" y="3" width="8" height="8" rx="2.55" />
          <rect x="3" y="13" width="8" height="8" rx="2.55" />
          <rect x="13" y="13" width="8" height="8" rx="2.55" />
        </g>
      ) : (
        <g stroke="currentColor">
          <rect x="3.4" y="3.4" width="7.2" height="7.2" rx="2.2" />
          <rect x="13.4" y="3.4" width="7.2" height="7.2" rx="2.2" />
          <rect x="3.4" y="13.4" width="7.2" height="7.2" rx="2.2" />
          <rect x="13.4" y="13.4" width="7.2" height="7.2" rx="2.2" />
        </g>
      )}
    </MacIcon>
  );
}

/** Bố cục ngang / Mật độ dòng — 3 dải ngang bo tròn */
export function Rows3({ filled = false, ...props }: MacIconProps) {
  return (
    <MacIcon filled={filled} {...props}>
      {filled ? (
        <g fill="currentColor">
          <rect x="3" y="3.6" width="18" height="4.4" rx="1.8" />
          <rect x="3" y="9.8" width="18" height="4.4" rx="1.8" opacity="0.82" />
          <rect x="3" y="16" width="18" height="4.4" rx="1.8" opacity="0.65" />
        </g>
      ) : (
        <g stroke="currentColor">
          <rect x="3.5" y="4" width="17" height="3.8" rx="1.45" />
          <rect x="3.5" y="10.1" width="17" height="3.8" rx="1.45" />
          <rect x="3.5" y="16.2" width="17" height="3.8" rx="1.45" />
        </g>
      )}
    </MacIcon>
  );
}

/** Bố cục dọc / Cột hiển thị — 3 cột dọc bo tròn */
export function Columns3({ filled = false, ...props }: MacIconProps) {
  return (
    <MacIcon filled={filled} {...props}>
      {filled ? (
        <g fill="currentColor">
          <rect x="3.6" y="3" width="4.4" height="18" rx="1.8" />
          <rect x="9.8" y="3" width="4.4" height="18" rx="1.8" opacity="0.82" />
          <rect x="16" y="3" width="4.4" height="18" rx="1.8" opacity="0.65" />
        </g>
      ) : (
        <g stroke="currentColor">
          <rect x="4" y="3.5" width="3.8" height="17" rx="1.45" />
          <rect x="10.1" y="3.5" width="3.8" height="17" rx="1.45" />
          <rect x="16.2" y="3.5" width="3.8" height="17" rx="1.45" />
        </g>
      )}
    </MacIcon>
  );
}

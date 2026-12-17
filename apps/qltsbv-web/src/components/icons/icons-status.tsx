'use client';

import { MacIcon, type MacIconProps } from './icon-base';

/** Cảnh báo — Tam giác bo góc mềm với chấm than quang học */
export function AlertTriangle({ filled = false, ...props }: MacIconProps) {
  return (
    <MacIcon filled={filled} {...props}>
      {filled ? (
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M9.92 4.35a2.4 2.4 0 0 1 4.16 0l6.85 11.95a2.4 2.4 0 0 1-2.08 3.6H5.15a2.4 2.4 0 0 1-2.08-3.6L9.92 4.35ZM12 8.85a.95.95 0 0 0-.95.95v3.4a.95.95 0 1 0 1.9 0V9.8a.95.95 0 0 0-.95-.95Zm0 6.85a1.1 1.1 0 1 0 0 2.2 1.1 1.1 0 0 0 0-2.2Z"
          fill="currentColor"
        />
      ) : (
        <g stroke="currentColor">
          <path d="M10.2 4.75a2.08 2.08 0 0 1 3.6 0l6.65 11.6a2.08 2.08 0 0 1-1.8 3.12H5.35a2.08 2.08 0 0 1-1.8-3.12L10.2 4.75Z" />
          <path d="M12 9.35v3.85" />
          <circle cx="12" cy="16.35" r="0.95" fill="currentColor" stroke="none" />
        </g>
      )}
    </MacIcon>
  );
}

/** Thành công — Vòng tròn tích bo mềm */
export function CheckCircle2({ filled = false, ...props }: MacIconProps) {
  return (
    <MacIcon filled={filled} {...props}>
      {filled ? (
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M12 2.65a9.35 9.35 0 1 0 0 18.7 9.35 9.35 0 0 0 0-18.7Zm4.22 7.22a.95.95 0 0 0-1.36-1.32l-3.78 3.92-1.84-1.84a.95.95 0 1 0-1.34 1.34l2.52 2.52a.95.95 0 0 0 1.36-.01l4.44-4.61Z"
          fill="currentColor"
        />
      ) : (
        <g stroke="currentColor">
          <circle cx="12" cy="12" r="8.85" />
          <path d="M8.75 12.2l2.2 2.2 4.35-4.5" />
        </g>
      )}
    </MacIcon>
  );
}

/** Lỗi — Vòng tròn gạch chéo bo mềm */
export function XCircle({ filled = false, ...props }: MacIconProps) {
  return (
    <MacIcon filled={filled} {...props}>
      {filled ? (
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M12 2.65a9.35 9.35 0 1 0 0 18.7 9.35 9.35 0 0 0 0-18.7Zm3.32 6.03a.95.95 0 0 1 0 1.34L13.34 12l1.98 1.98a.95.95 0 1 1-1.34 1.34L12 13.34l-1.98 1.98a.95.95 0 1 1-1.34-1.34L10.66 12 8.68 10.02a.95.95 0 0 1 1.34-1.34L12 10.66l1.98-1.98a.95.95 0 0 1 1.34 0Z"
          fill="currentColor"
        />
      ) : (
        <g stroke="currentColor">
          <circle cx="12" cy="12" r="8.85" />
          <path d="M9.35 9.35l5.3 5.3M14.65 9.35l-5.3 5.3" />
        </g>
      )}
    </MacIcon>
  );
}

/** Thông tin — Vòng tròn chữ i cân đối */
export function InfoCircle({ filled = false, ...props }: MacIconProps) {
  return (
    <MacIcon filled={filled} {...props}>
      {filled ? (
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M12 2.65a9.35 9.35 0 1 0 0 18.7 9.35 9.35 0 0 0 0-18.7Zm0 4.6a1.1 1.1 0 1 0 0 2.2 1.1 1.1 0 0 0 0-2.2Zm0 3.7a.95.95 0 0 0-.95.95v4.35a.95.95 0 1 0 1.9 0V11.9a.95.95 0 0 0-.95-.95Z"
          fill="currentColor"
        />
      ) : (
        <g stroke="currentColor">
          <circle cx="12" cy="12" r="8.85" />
          <path d="M12 11.45v4.65" />
          <circle cx="12" cy="8.25" r="0.95" fill="currentColor" stroke="none" />
        </g>
      )}
    </MacIcon>
  );
}

/** Cảnh báo bảo mật / từ chối quyền — Khiên mềm kèm chấm than */
export function ShieldAlert({ filled = false, ...props }: MacIconProps) {
  return (
    <MacIcon filled={filled} {...props}>
      {filled ? (
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M11.35 2.55a1.45 1.45 0 0 1 1.3 0c2.35 1.2 4.88 1.82 7.22 2.02.77.07 1.38.7 1.38 1.48v4.85c0 5.25-3.45 9.08-7.68 10.72a4.3 4.3 0 0 1-3.14 0C6.2 19.98 2.75 16.15 2.75 10.9V6.05c0-.78.61-1.41 1.38-1.48 2.34-.2 4.87-.82 7.22-2.02Zm.65 5.1a.95.95 0 0 0-.95.95v3.85a.95.95 0 1 0 1.9 0V8.6a.95.95 0 0 0-.95-.95Zm0 6.85a1.1 1.1 0 1 0 0 2.2 1.1 1.1 0 0 0 0-2.2Z"
          fill="currentColor"
        />
      ) : (
        <g stroke="currentColor">
          <path d="M12 2.85c2.45 1.35 5.1 2 7.5 2.2.44.04.75.4.75.84v4.95c0 4.9-3.2 8.5-7.15 10.05a3 3 0 0 1-2.2 0C6.95 19.34 3.75 15.74 3.75 10.84V5.89c0-.44.31-.8.75-.84 2.4-.2 5.05-.85 7.5-2.2Z" />
          <path d="M12 8.5v4.1" />
          <circle cx="12" cy="15.75" r="0.95" fill="currentColor" stroke="none" />
        </g>
      )}
    </MacIcon>
  );
}

/** Khay trống mặc định */
export function Inbox({ ...props }: MacIconProps) {
  return (
    <MacIcon {...props}>
      <g stroke="currentColor">
        <path d="M3.5 13.5l2-6.6A2.6 2.6 0 0 1 8 5.05h8a2.6 2.6 0 0 1 2.5 1.85l2 6.6" />
        <path d="M3.25 13.4h4.9a1.4 1.4 0 0 1 1.25.78l.55 1.07a1.5 1.5 0 0 0 1.34.82h1.42a1.5 1.5 0 0 0 1.34-.82l.55-1.07a1.4 1.4 0 0 1 1.25-.78h4.9v3.45a2.6 2.6 0 0 1-2.6 2.6H5.85a2.6 2.6 0 0 1-2.6-2.6V13.4Z" />
      </g>
    </MacIcon>
  );
}

/** Vòng tròn đang tải (tương thích `animate-spin`) */
export function Loader2({ ...props }: MacIconProps) {
  return (
    <MacIcon {...props}>
      <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeOpacity="0.22" />
      <path d="M12 3.5a8.5 8.5 0 0 1 8.5 8.5" stroke="currentColor" />
    </MacIcon>
  );
}

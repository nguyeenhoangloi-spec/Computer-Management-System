'use client';

import { memo } from 'react';
import { boDauTiengViet } from '@/lib/dich-vu-cntt/cccd-qr';
import { cn } from '@/lib/utils';

export type IconDichVuCnttId =
  | 'his-viettel'
  | 'chu-ky-so'
  | 'gmail'
  | 'windows'
  | 'microsoft-office'
  | 'tai-khoan-ai'
  | 'phan-mem-diet-virus'
  | 'domain'
  | 'pacs'
  | 'vpn'
  | 'dich-vu-khac';

const QUY_TAC_ICON_DANH_MUC: ReadonlyArray<readonly [RegExp, IconDichVuCnttId]> = [
  [/\bpacs\b|\bris\b|chan doan hinh anh|dicom/, 'pacs'],
  [/\bhis\b|his viet|his_viettel|kham chua benh/, 'his-viettel'],
  [/chu ky so|chu_ky_so|\bcks\b|chung thu so|usb token|\btoken\b/, 'chu-ky-so'],
  [/gmail|email|\bmail\b|thu dien tu|outlook|exchange/, 'gmail'],
  [/windows|\bwin\b|he dieu hanh/, 'windows'],
  [/microsoft office|\boffice\b|\bm365\b|microsoft 365/, 'microsoft-office'],
  [/tai khoan ai|tai_khoan_ai|\bai\b|chatgpt|gemini|claude|copilot/, 'tai-khoan-ai'],
  [
    /diet virus|diet_virus|antivirus|kaspersky|crowdstrike|\bedr\b|bao mat|firewall|tuong lua/,
    'phan-mem-diet-virus',
  ],
  [/domain|ten mien|domain_ten_mien|\bdns\b|\bssl\b/, 'domain'],
  [/\bvpn\b|truy cap tu xa|wireguard|openvpn|forticlient/, 'vpn'],
];

function chuanHoaTuKhoaDichVu(giaTri: string): string {
  return boDauTiengViet(giaTri)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/**
 * Ánh xạ tên / mã danh mục dịch vụ CNTT về đúng 1 trong 10 biểu tượng vector MyDNC 2 màu.
 */
export function timIconDanhMucDichVu(
  tenDichVu: string | null | undefined,
  maDichVu?: string | null,
  maKhoa?: string | null,
): IconDichVuCnttId {
  const combined = chuanHoaTuKhoaDichVu(`${tenDichVu ?? ''} ${maKhoa ?? ''} ${maDichVu ?? ''}`);
  if (!combined) return 'dich-vu-khac';
  for (const [pattern, iconId] of QUY_TAC_ICON_DANH_MUC) {
    if (pattern.test(combined)) return iconId;
  }
  return 'dich-vu-khac';
}

export interface IconDichVuCnttProps {
  id?: IconDichVuCnttId;
  tenDichVu?: string | null;
  maDichVu?: string | null;
  maKhoa?: string | null;
  /** Cỡ ≤ 20px tự dùng bản Mini (lưới 20×20, nét 1.6); cỡ > 20px dùng bản chuẩn (lưới 32×32, nét 1.95) */
  size?: number;
  className?: string;
}

function VeIconMini({ iconId }: { iconId: IconDichVuCnttId }) {
  const primary = 'var(--mydnc-icon-mini-stroke)';
  const accent = 'var(--mydnc-icon-mini-accent)';

  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.6">
      {iconId === 'his-viettel' ? (
        <>
          <g stroke={primary}>
            <rect x="1.5" y="2.5" width="17" height="12" rx="2" />
            <path d="M10 14.5v3M6.5 17.5h7" />
          </g>
          <g stroke={accent}>
            <path d="M7 8.5h6M10 5.5v6" />
          </g>
        </>
      ) : iconId === 'chu-ky-so' ? (
        <>
          <g stroke={primary}>
            <path d="M2 17h16M3 12q6-8 4 0-.7 3 2.5 0" />
          </g>
          <g stroke={accent}>
            <path d="m9.5 8.3 5.9-6.2 2.5 2.5-5.9 6.2-3 .5Z" />
          </g>
        </>
      ) : iconId === 'gmail' ? (
        <>
          <g stroke={primary}>
            <rect x="1.5" y="3.4" width="17" height="13.2" rx="3.1" />
          </g>
          <g stroke={accent}>
            <path d="M2.3 5.7 9 10q1 .7 2 0l6.7-4.3" />
          </g>
        </>
      ) : iconId === 'windows' ? (
        <>
          <g stroke={primary}>
            <path d="M2 4.1 18 2v16L2 15.9Z" />
          </g>
          <g stroke={accent}>
            <path d="M9 3.4v13.2M2.4 10h15.2" />
          </g>
        </>
      ) : iconId === 'microsoft-office' ? (
        <>
          <g stroke={primary}>
            <path d="M8 4.5 4.1 6q-1 .4-1 1.4v5.2q0 1 .9 1.4l4 1.4Z" />
          </g>
          <g stroke={accent}>
            <path d="M8 4.5q0-.9 1.2-1.2l4-1.3q.5-.2 1.3 0l1.4.5q1.1.4 1.1 1.7v11.6q0 1.3-1.1 1.7l-1.4.5q-.8.2-1.3 0l-4-1.3" />
          </g>
        </>
      ) : iconId === 'tai-khoan-ai' ? (
        <>
          <g stroke={primary}>
            <circle cx="6.9" cy="6.7" r="3" />
            <path d="M1.6 16.9q0-5 5.3-5t5.3 5Z" />
          </g>
          <g stroke={accent}>
            <path d="M15 2q.5 3 3.3 3.9Q15.5 6.7 15 10q-.6-3.3-3.3-4.1Q14.4 5.1 15 2Z" />
          </g>
        </>
      ) : iconId === 'phan-mem-diet-virus' ? (
        <>
          <g stroke={primary}>
            <path d="M10 1.8Q13.5 4 17 4v5q0 6-7 9.2Q3 15 3 9V4q3.5 0 7-2.2Z" />
          </g>
          <g stroke={accent}>
            <path d="m6.8 9.8 2.3 2.3 4.3-4.7" />
          </g>
        </>
      ) : iconId === 'domain' ? (
        <>
          <g stroke={primary}>
            <circle cx="10" cy="10" r="8.1" />
          </g>
          <g stroke={accent}>
            <ellipse cx="10" cy="10" rx="3.45" ry="7.85" />
            <path d="M2.4 10h15.2" />
          </g>
        </>
      ) : iconId === 'pacs' ? (
        <>
          <g stroke={primary}>
            <rect x="1.5" y="2.5" width="17" height="12" rx="2" />
            <path d="M10 14.5v3M6.5 17.5h7" />
          </g>
          <g stroke={accent}>
            <path d="M10 5v3.3M7.8 7.4Q5 10 6.2 11.5l2.4-1M12.2 7.4Q15 10 13.8 11.5l-2.4-1" />
          </g>
        </>
      ) : iconId === 'vpn' ? (
        <>
          <g stroke={primary}>
            <circle cx="10" cy="10" r="8.15" />
            <path d="M2.1 10h1.6m12.6 0h1.6" />
          </g>
          <g stroke={accent}>
            <rect x="6.7" y="9" width="6.6" height="5.1" rx=".9" />
            <path d="M8 9V7.3a2 2 0 0 1 4 0V9" />
          </g>
        </>
      ) : (
        <>
          <g stroke={primary}>
            <rect x="2.5" y="2.5" width="6.2" height="6.2" rx="1.4" />
            <rect x="2.5" y="11.3" width="6.2" height="6.2" rx="1.4" />
            <rect x="11.3" y="11.3" width="6.2" height="6.2" rx="1.4" />
          </g>
          <g stroke={accent}>
            <rect x="11.3" y="2.5" width="6.2" height="6.2" rx="1.4" />
          </g>
        </>
      )}
    </g>
  );
}

function VeIconChuan({ iconId }: { iconId: IconDichVuCnttId }) {
  const primary = 'var(--mydnc-icon-stroke)';
  const accent = 'var(--mydnc-icon-accent)';

  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.95">
      {iconId === 'his-viettel' ? (
        <>
          <g stroke={primary}>
            <rect x="2" y="4" width="28" height="19" rx="2.7" />
            <path d="M16 23v5m-6 0h12" />
          </g>
          <g stroke={accent}>
            <path d="M11 13h10M16 8v10" />
          </g>
        </>
      ) : iconId === 'chu-ky-so' ? (
        <>
          <g stroke={primary}>
            <path d="M3 27h26M5 19c5-8 10-10 6 0q-1 5 4 0" />
          </g>
          <g stroke={accent}>
            <path d="M15 13l9-10 4 4-9 10-5 1Z" />
          </g>
        </>
      ) : iconId === 'gmail' ? (
        <>
          <g stroke={primary}>
            <path d="M24.9592 5.0317L7.1048 5.0317C5.2532 5.0317 3.6914 5.9215 2.8003 7.3189L2.2779 8.4171C2.1002 8.9488 2.004 9.526 2.004 10.1339L2.004 21.6101C2.004 24.5186 4.1977 26.7123 7.1048 26.7123L24.9592 26.7123C27.8663 26.7123 30.06 24.5186 30.06 21.6101L30.06 10.1339C30.06 9.526 29.9638 8.9488 29.7861 8.4171L29.2637 7.3189C28.3726 5.9215 26.8108 5.0317 24.9592 5.0317Z" />
          </g>
          <g stroke={accent}>
            <path d="M3.2598 8.2301L14.0935 15.0557Q16.032 16.5093 17.9705 15.0557L28.8042 8.2301" />
          </g>
        </>
      ) : iconId === 'windows' ? (
        <>
          <g stroke={primary}>
            <path d="M3 6.7 28.5 3v26L3 25.3Z" />
          </g>
          <g stroke={accent}>
            <path d="M14 5.4v21.2M3.5 16H28" />
          </g>
        </>
      ) : iconId === 'microsoft-office' ? (
        <>
          <g stroke={primary}>
            <path d="M13 7 7 9.1a2.6 2.6 0 0 0-1.7 2.4v9a2.6 2.6 0 0 0 1.7 2.4l3.9 1.3a1.6 1.6 0 0 0 2.1-1.5V7Z" />
          </g>
          <g stroke={accent}>
            <path d="M13 7q0-1.3 1.9-1.9l6.1-2a3.4 3.4 0 0 1 2.1 0l2 .7q1.9.6 1.9 2.7v19q0 2.1-1.9 2.7l-2 .7a3.4 3.4 0 0 1-2.1 0L14 26.5" />
          </g>
        </>
      ) : iconId === 'tai-khoan-ai' ? (
        <>
          <g stroke={primary}>
            <circle cx="11.5" cy="10.8" r="5.1" />
            <path d="M2.5 27q0-8 9-8t9 8Z" />
          </g>
          <g stroke={accent}>
            <path d="M24 3c.6 4.4 1.7 5.7 5.5 6.5-3.8.8-4.9 2.1-5.5 6.5-.6-4.4-1.7-5.7-5.5-6.5C22.3 8.7 23.4 7.4 24 3Z" />
          </g>
        </>
      ) : iconId === 'phan-mem-diet-virus' ? (
        <>
          <g stroke={primary}>
            <path d="M16 3q5 3 11 3v9q0 9-11 14Q5 24 5 15V6q6 0 11-3Z" />
          </g>
          <g stroke={accent}>
            <path d="M11 16l4 4 7-8" />
          </g>
        </>
      ) : iconId === 'domain' ? (
        <>
          <g stroke={primary}>
            <circle cx="16" cy="16" r="13" />
          </g>
          <g stroke={accent}>
            <ellipse cx="16" cy="16" rx="5.6" ry="12.8" />
            <path d="M3.3 16h25.4" />
          </g>
        </>
      ) : iconId === 'pacs' ? (
        <>
          <g stroke={primary}>
            <rect x="2" y="4" width="28" height="19" rx="2.7" />
            <path d="M16 23v5m-6 0h12" />
          </g>
          <g stroke={accent}>
            <path d="M16 8v6M13 12q-6 5-3 7l4-2m5-5q6 5 3 7l-4-2" />
          </g>
        </>
      ) : iconId === 'vpn' ? (
        <>
          <g stroke={primary}>
            <circle cx="16" cy="16" r="13" />
            <path d="M3 16h5m16 0h5M16 3l-4 4m4 22 4-4" />
          </g>
          <g stroke={accent}>
            <rect x="11" y="14" width="10" height="8" rx="1" />
            <path d="M13 14v-3a3 3 0 0 1 6 0v3" />
          </g>
        </>
      ) : (
        <>
          <g stroke={primary}>
            <rect x="4" y="4" width="10" height="10" rx="2.2" />
            <rect x="4" y="18" width="10" height="10" rx="2.2" />
            <rect x="18" y="18" width="10" height="10" rx="2.2" />
          </g>
          <g stroke={accent}>
            <rect x="18" y="4" width="10" height="10" rx="2.2" />
          </g>
        </>
      )}
    </g>
  );
}

/**
 * Bộ 10 biểu tượng vector danh mục dịch vụ CNTT chuẩn 2 màu MyDNC:
 * - Cỡ > 20px dùng bản chuẩn (32×32, nét 1.95, Sáng `#40484A`/`#077454`, Tối `#EDF2F4`/`#55D8AA`)
 * - Cỡ ≤ 20px dùng bản Mini vẽ riêng (20×20, nét 1.6, Sáng `#263039`/`#00855B`, Tối `#F3F7F6`/`#48DEAB`)
 */
export const IconDichVuCntt = memo(function IconDichVuCntt({
  id,
  tenDichVu,
  maDichVu,
  maKhoa,
  size = 24,
  className,
}: IconDichVuCnttProps) {
  const iconId = id ?? timIconDanhMucDichVu(tenDichVu, maDichVu, maKhoa);
  const dungMini = size <= 20;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox={dungMini ? '0 0 20 20' : '0 0 32 32'}
      fill="none"
      aria-hidden="true"
      className={cn('shrink-0 select-none', className)}
    >
      {dungMini ? <VeIconMini iconId={iconId} /> : <VeIconChuan iconId={iconId} />}
    </svg>
  );
});

/**
 * Biểu tượng phong bì email Mini 2 màu chuẩn MyDNC (lưới 20×20, nét 1.6, hiển thị 15–16px cạnh địa chỉ email phụ).
 */
export const IconThuDienTuNho = memo(function IconThuDienTuNho({
  size = 16,
  className,
}: {
  size?: number;
  className?: string;
}) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      className={cn('shrink-0 select-none', className)}
    >
      <VeIconMini iconId="gmail" />
    </svg>
  );
});

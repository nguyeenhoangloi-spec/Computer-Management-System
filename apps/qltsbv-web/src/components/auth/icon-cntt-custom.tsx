import type { SVGProps } from 'react';
import { cn } from '@/lib/utils';

export type CustomItIconProps = SVGProps<SVGSVGElement> & {
  /** Tiền tố tránh trùng ID gradient/filter khi render song song bản mobile & desktop */
  idPrefix?: string;
};

/**
 * 1. Trạm máy tính y tế (Hero cánh trái) — Màn hình nhôm xước phong cách Apple Studio
 *    với biểu trưng chữ thập y tế bằng kính mờ xanh ngọc phát sáng nhẹ.
 */
export function IconTramMayTinh({ className, idPrefix = 'd', ...props }: CustomItIconProps) {
  const p = `${idPrefix}-itws`;
  return (
    <svg
      viewBox="0 0 128 128"
      fill="none"
      aria-hidden="true"
      className={cn('shrink-0', className)}
      {...props}
    >
      <defs>
        <linearGradient id={`${p}-alu`} x1="16" y1="18" x2="112" y2="96" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F5F5F8" />
          <stop offset="52%" stopColor="#D6D6DD" />
          <stop offset="100%" stopColor="#A6A6B0" />
        </linearGradient>
        <linearGradient id={`${p}-stand`} x1="50" y1="86" x2="78" y2="112" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#D8D8DF" />
          <stop offset="55%" stopColor="#9E9EA7" />
          <stop offset="100%" stopColor="#72727A" />
        </linearGradient>
        <linearGradient id={`${p}-scr`} x1="20" y1="22" x2="108" y2="82" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#48484F" />
          <stop offset="52%" stopColor="#26262B" />
          <stop offset="100%" stopColor="#161619" />
        </linearGradient>
        <linearGradient id={`${p}-em`} x1="48" y1="32" x2="80" y2="66" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#3DD698" />
          <stop offset="55%" stopColor="#148456" />
          <stop offset="100%" stopColor="#095034" />
        </linearGradient>
        <linearGradient id={`${p}-sheen`} x1="20" y1="22" x2="82" y2="68" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
        <filter id={`${p}-sh`} x="6" y="12" width="116" height="110" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
          <feDropShadow dx="0" dy="6" stdDeviation="4.5" floodColor="#1D1D1F" floodOpacity="0.18" />
        </filter>
      </defs>
      <g filter={`url(#${p}-sh)`}>
        {/* Chân đế nhôm vát */}
        <path d="M54 88H74L78 106H50L54 88Z" fill={`url(#${p}-stand)`} />
        <rect x="38" y="104" width="52" height="6.5" rx="3.25" fill={`url(#${p}-alu)`} />
        <rect x="39" y="104.5" width="50" height="1.5" rx="0.75" fill="#FFFFFF" fillOpacity="0.75" />
        {/* Thân màn hình & cằm nhôm bạc */}
        <rect x="14" y="18" width="100" height="72" rx="12" fill={`url(#${p}-alu)`} />
        <rect x="14.75" y="18.75" width="98.5" height="70.5" rx="11.25" stroke="#FFFFFF" strokeOpacity="0.72" strokeWidth="1.5" />
        {/* Màn hình titan đen mờ */}
        <rect x="19" y="23" width="90" height="53" rx="7.5" fill={`url(#${p}-scr)`} />
        {/* Ánh kính chéo */}
        <path d="M19 30.5C19 26.358 22.358 23 26.5 23H101.5C105.642 23 109 26.358 109 30.5V39L19 57V30.5Z" fill={`url(#${p}-sheen)`} />
        {/* Chữ thập y tế kính ngọc nổi */}
        <rect x="59" y="32" width="10" height="28" rx="3.2" fill={`url(#${p}-em)`} />
        <rect x="50" y="41" width="28" height="10" rx="3.2" fill={`url(#${p}-em)`} />
        <rect x="60.5" y="33.5" width="7" height="2.4" rx="1.2" fill="#B8F7DC" fillOpacity="0.7" />
        {/* Hai thanh tín hiệu số bên dưới */}
        <rect x="49" y="64" width="30" height="3.2" rx="1.6" fill="#4CE0A3" fillOpacity="0.88" />
        <rect x="55" y="69.5" width="18" height="2.6" rx="1.3" fill="#4CE0A3" fillOpacity="0.48" />
        {/* Chấm nguồn trên cằm nhôm */}
        <circle cx="64" cy="83" r="2.2" fill="#0E6B45" fillOpacity="0.75" />
      </g>
    </svg>
  );
}

/**
 * 2. Vi xử lý trung tâm (Cánh trái trên) — Chip silicon đa tầng với chân kim loại & lõi tinh thể xanh ngọc.
 */
export function IconViXuLy({ className, idPrefix = 'd', ...props }: CustomItIconProps) {
  const p = `${idPrefix}-itcpu`;
  return (
    <svg
      viewBox="0 0 128 128"
      fill="none"
      aria-hidden="true"
      className={cn('shrink-0', className)}
      {...props}
    >
      <defs>
        <linearGradient id={`${p}-base`} x1="22" y1="22" x2="106" y2="106" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F5F5F8" />
          <stop offset="50%" stopColor="#D6D6DE" />
          <stop offset="100%" stopColor="#A6A6B0" />
        </linearGradient>
        <linearGradient id={`${p}-die`} x1="34" y1="34" x2="94" y2="94" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#525259" />
          <stop offset="55%" stopColor="#2B2B30" />
          <stop offset="100%" stopColor="#18181B" />
        </linearGradient>
        <linearGradient id={`${p}-core`} x1="44" y1="44" x2="84" y2="84" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#3BD496" />
          <stop offset="52%" stopColor="#148456" />
          <stop offset="100%" stopColor="#094D32" />
        </linearGradient>
        <linearGradient id={`${p}-sheen`} x1="44" y1="44" x2="76" y2="74" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.52" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
        <filter id={`${p}-sh`} x="10" y="10" width="108" height="114" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
          <feDropShadow dx="0" dy="6" stdDeviation="4.5" floodColor="#1D1D1F" floodOpacity="0.17" />
        </filter>
      </defs>
      <g filter={`url(#${p}-sh)`}>
        {/* Hàng chân tiếp xúc kim loại 4 cạnh */}
        <g fill="#9E9EA8">
          {[38, 48, 58, 68, 78, 88].map((pos) => (
            <g key={pos}>
              <rect x={pos - 2.2} y="14" width="4.4" height="12" rx="2.2" />
              <rect x={pos - 2.2} y="102" width="4.4" height="12" rx="2.2" />
              <rect x="14" y={pos - 2.2} width="12" height="4.4" rx="2.2" />
              <rect x="102" y={pos - 2.2} width="12" height="4.4" rx="2.2" />
            </g>
          ))}
        </g>
        {/* Đế gốm nhôm vát cạnh */}
        <rect x="23" y="23" width="82" height="82" rx="18" fill={`url(#${p}-base)`} />
        <rect x="23.75" y="23.75" width="80.5" height="80.5" rx="17.25" stroke="#FFFFFF" strokeOpacity="0.8" strokeWidth="1.5" />
        {/* Khối die titan mờ */}
        <rect x="34" y="34" width="60" height="60" rx="12" fill={`url(#${p}-die)`} />
        {/* Mạch vi dẫn bên trong */}
        <path
          d="M44 50H50M44 64H49M44 78H50M78 50H84M79 64H84M78 78H84M50 44V50M64 44V49M78 44V50M50 78V84M64 79V84M78 78V84"
          stroke="#4BE0A5"
          strokeOpacity="0.45"
          strokeWidth="2"
          strokeLinecap="round"
        />
        {/* Lõi tinh thể kính ngọc nổi */}
        <rect x="46" y="46" width="36" height="36" rx="9" fill={`url(#${p}-core)`} />
        <path d="M46 55C46 50.03 50.03 46 55 46H73C77.97 46 82 50.03 82 55V59L46 72V55Z" fill={`url(#${p}-sheen)`} />
        <rect x="55" y="55" width="18" height="18" rx="4.5" fill="#B6F7DB" fillOpacity="0.45" />
      </g>
    </svg>
  );
}

/**
 * 3. Cụm máy chủ & lưu trữ NAS (Cánh trái dưới) — 2 tầng khay máy chủ nhôm titan kèm đèn quang xanh.
 */
export function IconMayChuLuuTru({ className, idPrefix = 'd', ...props }: CustomItIconProps) {
  const p = `${idPrefix}-itsv`;
  return (
    <svg
      viewBox="0 0 128 128"
      fill="none"
      aria-hidden="true"
      className={cn('shrink-0', className)}
      {...props}
    >
      <defs>
        <linearGradient id={`${p}-alu`} x1="18" y1="22" x2="110" y2="104" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F8F8FA" />
          <stop offset="55%" stopColor="#D8D8E0" />
          <stop offset="100%" stopColor="#ABABB5" />
        </linearGradient>
        <linearGradient id={`${p}-bay`} x1="22" y1="26" x2="106" y2="62" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#4D4D54" />
          <stop offset="55%" stopColor="#2A2A2F" />
          <stop offset="100%" stopColor="#19191C" />
        </linearGradient>
        <linearGradient id={`${p}-em`} x1="28" y1="36" x2="48" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#44DE9F" />
          <stop offset="100%" stopColor="#0E6B45" />
        </linearGradient>
        <filter id={`${p}-sh`} x="10" y="16" width="108" height="104" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
          <feDropShadow dx="0" dy="6" stdDeviation="4.5" floodColor="#1D1D1F" floodOpacity="0.18" />
        </filter>
      </defs>
      <g filter={`url(#${p}-sh)`}>
        {/* Khớp nối âm giữa 2 tầng */}
        <rect x="30" y="54" width="68" height="20" rx="5" fill="#8E8E98" />
        {/* Tầng máy chủ trên */}
        <rect x="18" y="22" width="92" height="38" rx="11" fill={`url(#${p}-alu)`} />
        <rect x="18.75" y="22.75" width="90.5" height="36.5" rx="10.25" stroke="#FFFFFF" strokeOpacity="0.8" strokeWidth="1.5" />
        <rect x="24" y="28" width="80" height="26" rx="7" fill={`url(#${p}-bay)`} />
        <rect x="31" y="37" width="16" height="8" rx="4" fill={`url(#${p}-em)`} />
        <circle cx="55" cy="41" r="2.8" fill="#5EEAB1" fillOpacity="0.85" />
        <g fill="#6E6E78">
          <rect x="70" y="36" width="26" height="3.2" rx="1.6" />
          <rect x="76" y="42.5" width="20" height="3.2" rx="1.6" />
        </g>

        {/* Tầng máy chủ dưới */}
        <rect x="18" y="68" width="92" height="38" rx="11" fill={`url(#${p}-alu)`} />
        <rect x="18.75" y="68.75" width="90.5" height="36.5" rx="10.25" stroke="#FFFFFF" strokeOpacity="0.8" strokeWidth="1.5" />
        <rect x="24" y="74" width="80" height="26" rx="7" fill={`url(#${p}-bay)`} />
        <rect x="31" y="83" width="16" height="8" rx="4" fill={`url(#${p}-em)`} />
        <circle cx="55" cy="87" r="2.8" fill="#A0A0AA" />
        <g fill="#6E6E78">
          <rect x="70" y="82" width="26" height="3.2" rx="1.6" />
          <rect x="76" y="88.5" width="20" height="3.2" rx="1.6" />
        </g>
      </g>
    </svg>
  );
}

/**
 * 4. Khối mã định danh tài sản QR (Cánh trái biên ngoài) — Thẻ gốm trắng nổi khối QR titan & tia quét kính ngọc.
 */
export function IconTemMaQr({ className, idPrefix = 'd', ...props }: CustomItIconProps) {
  const p = `${idPrefix}-itqr`;
  return (
    <svg
      viewBox="0 0 128 128"
      fill="none"
      aria-hidden="true"
      className={cn('shrink-0', className)}
      {...props}
    >
      <defs>
        <linearGradient id={`${p}-tile`} x1="20" y1="18" x2="108" y2="110" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ECECF2" />
          <stop offset="55%" stopColor="#D2D2DC" />
          <stop offset="100%" stopColor="#AEAEB8" />
        </linearGradient>
        <linearGradient id={`${p}-blk`} x1="28" y1="28" x2="98" y2="98" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#4C4C54" />
          <stop offset="100%" stopColor="#1F1F24" />
        </linearGradient>
        <linearGradient id={`${p}-beam`} x1="14" y1="64" x2="114" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#3DD698" stopOpacity="0.25" />
          <stop offset="50%" stopColor="#148456" />
          <stop offset="100%" stopColor="#3DD698" stopOpacity="0.25" />
        </linearGradient>
        <filter id={`${p}-sh`} x="10" y="14" width="108" height="110" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
          <feDropShadow dx="0" dy="6" stdDeviation="4.5" floodColor="#1D1D1F" floodOpacity="0.16" />
        </filter>
      </defs>
      <g filter={`url(#${p}-sh)`}>
        {/* Thẻ nhôm vát cạnh & mặt trắng bên trong */}
        <rect x="18" y="18" width="92" height="92" rx="22" fill={`url(#${p}-tile)`} />
        <rect x="18.75" y="18.75" width="90.5" height="90.5" rx="21.25" stroke="#8E8E9A" strokeOpacity="0.32" strokeWidth="1.5" />
        <rect x="24" y="24" width="80" height="80" rx="16" fill="#F8F8FA" />
        {/* 3 góc định vị QR điêu khắc nổi */}
        <rect x="33" y="33" width="24" height="24" rx="6" fill={`url(#${p}-blk)`} />
        <rect x="39" y="39" width="12" height="12" rx="3" fill="#F5F5F8" />
        <rect x="42.5" y="42.5" width="5" height="5" rx="1.5" fill="#0E6B45" />

        <rect x="71" y="33" width="24" height="24" rx="6" fill={`url(#${p}-blk)`} />
        <rect x="77" y="39" width="12" height="12" rx="3" fill="#F5F5F8" />
        <rect x="80.5" y="42.5" width="5" height="5" rx="1.5" fill="#1F1F24" />

        <rect x="33" y="71" width="24" height="24" rx="6" fill={`url(#${p}-blk)`} />
        <rect x="39" y="77" width="12" height="12" rx="3" fill="#F5F5F8" />
        <rect x="42.5" y="80.5" width="5" height="5" rx="1.5" fill="#1F1F24" />

        {/* Ma trận điểm góc phải dưới */}
        <rect x="71" y="71" width="10" height="10" rx="3" fill={`url(#${p}-blk)`} />
        <rect x="85" y="71" width="10" height="10" rx="3" fill="#8C8C96" />
        <rect x="71" y="85" width="10" height="10" rx="3" fill="#8C8C96" />
        <rect x="85" y="85" width="10" height="10" rx="3" fill="#0E6B45" />

        {/* Thanh tia quét kính xanh ngọc nổi ngang tâm */}
        <rect x="14" y="60.5" width="100" height="7" rx="3.5" fill={`url(#${p}-beam)`} />
        <rect x="26" y="62.2" width="76" height="2.2" rx="1.1" fill="#C9FCE6" fillOpacity="0.85" />
      </g>
    </svg>
  );
}

/**
 * 5. Mô-đun bảo trì kỹ thuật (Cánh trái dưới-ngoài) — Bánh răng titan xám & cờ-lê nhôm có vòng nắm xanh ngọc.
 */
export function IconBaoTriKyThuat({ className, idPrefix = 'd', ...props }: CustomItIconProps) {
  const p = `${idPrefix}-itmt`;
  return (
    <svg
      viewBox="0 0 128 128"
      fill="none"
      aria-hidden="true"
      className={cn('shrink-0', className)}
      {...props}
    >
      <defs>
        <linearGradient id={`${p}-ti`} x1="22" y1="22" x2="94" y2="94" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#585860" />
          <stop offset="55%" stopColor="#323238" />
          <stop offset="100%" stopColor="#1C1C20" />
        </linearGradient>
        <linearGradient id={`${p}-alu`} x1="42" y1="36" x2="108" y2="108" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="52%" stopColor="#D6D6DF" />
          <stop offset="100%" stopColor="#9A9AA4" />
        </linearGradient>
        <linearGradient id={`${p}-em`} x1="56" y1="54" x2="94" y2="94" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#3BD496" />
          <stop offset="100%" stopColor="#0C5B3B" />
        </linearGradient>
        <filter id={`${p}-sh`} x="10" y="12" width="110" height="110" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
          <feDropShadow dx="0" dy="6" stdDeviation="4.5" floodColor="#1D1D1F" floodOpacity="0.18" />
        </filter>
      </defs>
      <g filter={`url(#${p}-sh)`}>
        {/* Bánh răng kỹ thuật titan ở nền sau */}
        <path
          d="M50 18H62L64.6 27.6C67 28.4 69.2 29.5 71.3 30.8L80 26.7L88.5 35.2L84.4 43.9C85.7 46 86.8 48.2 87.6 50.6L97.2 53.2V65.2L87.6 67.8C86.8 70.2 85.7 72.4 84.4 74.5L88.5 83.2L80 91.7L71.3 87.6C69.2 88.9 67 90 64.6 90.8L62 100.4H50L47.4 90.8C45 90 42.8 88.9 40.7 87.6L32 91.7L23.5 83.2L27.6 74.5C26.3 72.4 25.2 70.2 24.4 67.8L14.8 65.2V53.2L24.4 50.6C25.2 48.2 26.3 46 27.6 43.9L23.5 35.2L32 26.7L40.7 30.8C42.8 29.5 45 28.4 47.4 27.6L50 18Z"
          fill={`url(#${p}-ti)`}
        />
        <circle cx="56" cy="59.2" r="17" fill="#E8E8EE" />
        <circle cx="56" cy="59.2" r="9.5" fill={`url(#${p}-em)`} />
        {/* Cờ-lê nhôm vát chéo nổi phía trước */}
        <g transform="rotate(-45 84 82)">
          <rect x="76" y="42" width="16" height="66" rx="8" fill={`url(#${p}-alu)`} />
          <rect x="77" y="43" width="14" height="64" rx="7" stroke="#FFFFFF" strokeOpacity="0.7" strokeWidth="1.2" />
          <rect x="76" y="76" width="16" height="16" rx="3.5" fill={`url(#${p}-em)`} />
          <circle cx="84" cy="99" r="3" fill="#70707A" />
        </g>
      </g>
    </svg>
  );
}

/**
 * 6. Khiên bảo mật kính ngọc (Hero cánh phải) — Lớp kính xanh ngọc mờ phủ trên lõi nhôm bạc & dấu tích nổi.
 */
export function IconKhienBaoMat({ className, idPrefix = 'd', ...props }: CustomItIconProps) {
  const p = `${idPrefix}-itsc`;
  return (
    <svg
      viewBox="0 0 128 128"
      fill="none"
      aria-hidden="true"
      className={cn('shrink-0', className)}
      {...props}
    >
      <defs>
        <linearGradient id={`${p}-alu`} x1="22" y1="14" x2="106" y2="112" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F5F5F8" />
          <stop offset="55%" stopColor="#D4D4DC" />
          <stop offset="100%" stopColor="#A2A2AC" />
        </linearGradient>
        <linearGradient id={`${p}-em`} x1="28" y1="20" x2="100" y2="108" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#32C488" />
          <stop offset="48%" stopColor="#127C51" />
          <stop offset="100%" stopColor="#08482E" />
        </linearGradient>
        <linearGradient id={`${p}-sheen`} x1="28" y1="18" x2="86" y2="74" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.46" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
        <filter id={`${p}-sh`} x="14" y="10" width="100" height="114" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
          <feDropShadow dx="0" dy="6" stdDeviation="4.8" floodColor="#0E4A31" floodOpacity="0.22" />
        </filter>
      </defs>
      <g filter={`url(#${p}-sh)`}>
        {/* Khung vỏ nhôm vát ngoài */}
        <path
          d="M64 14L104 28V60.5C104 86.2 86.8 105.8 64 114C41.2 105.8 24 86.2 24 60.5V28L64 14Z"
          fill={`url(#${p}-alu)`}
        />
        <path
          d="M64 15.2L102.8 28.8V60.5C102.8 85.4 86.2 104.5 64 112.7C41.8 104.5 25.2 85.4 25.2 60.5V28.8L64 15.2Z"
          stroke="#FFFFFF"
          strokeOpacity="0.82"
          strokeWidth="1.5"
        />
        {/* Lõi khiên kính ngọc */}
        <path
          d="M64 21L97 32.6V60C97 82 82.4 98.8 64 106C45.6 98.8 31 82 31 60V32.6L64 21Z"
          fill={`url(#${p}-em)`}
        />
        {/* Ánh phản chiếu kính lỏng */}
        <path
          d="M64 21L97 32.6V52L31 70V32.6L64 21Z"
          fill={`url(#${p}-sheen)`}
        />
        {/* Dấu xác nhận trắng gốm nổi */}
        <path
          d="M47.5 63.5L59 75L81.5 51.5"
          stroke="#FFFFFF"
          strokeWidth="8.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  );
}

/**
 * 7. Bộ chuyển mạch mạng quang (Cánh phải trên) — Hub gốm nhôm trắng bạc + 3 đèn cổng quang & sóng kính ngọc.
 */
export function IconMangQuang({ className, idPrefix = 'd', ...props }: CustomItIconProps) {
  const p = `${idPrefix}-itnw`;
  return (
    <svg
      viewBox="0 0 128 128"
      fill="none"
      aria-hidden="true"
      className={cn('shrink-0', className)}
      {...props}
    >
      <defs>
        <linearGradient id={`${p}-top`} x1="20" y1="54" x2="108" y2="86" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#E4E4EC" />
        </linearGradient>
        <linearGradient id={`${p}-body`} x1="18" y1="68" x2="110" y2="110" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#D6D6DE" />
          <stop offset="100%" stopColor="#9C9CA6" />
        </linearGradient>
        <linearGradient id={`${p}-arc`} x1="34" y1="18" x2="94" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#3ED799" />
          <stop offset="100%" stopColor="#0E6B45" />
        </linearGradient>
        <filter id={`${p}-sh`} x="10" y="14" width="108" height="106" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
          <feDropShadow dx="0" dy="6" stdDeviation="4.5" floodColor="#1D1D1F" floodOpacity="0.17" />
        </filter>
      </defs>
      <g filter={`url(#${p}-sh)`}>
        {/* Hai vòng sóng kính ngọc nổi phía trên */}
        <path
          d="M35 42C43 32.5 53 28 64 28C75 28 85 32.5 93 42"
          stroke={`url(#${p}-arc)`}
          strokeWidth="7.5"
          strokeLinecap="round"
        />
        <path
          d="M46 53.5C51.2 47.8 57.2 45 64 45C70.8 45 76.8 47.8 82 53.5"
          stroke={`url(#${p}-arc)`}
          strokeOpacity="0.82"
          strokeWidth="7.5"
          strokeLinecap="round"
        />
        {/* Thân bộ chuyển mạch 2 lớp nhôm - gốm */}
        <rect x="18" y="66" width="92" height="40" rx="14" fill={`url(#${p}-body)`} />
        <rect x="18" y="60" width="92" height="28" rx="13" fill={`url(#${p}-top)`} />
        <rect x="18.75" y="60.75" width="90.5" height="26.5" rx="12.25" stroke="#FFFFFF" strokeOpacity="0.9" strokeWidth="1.5" />
        {/* Dải cổng quang titan tối + 3 đèn LED xanh ngọc */}
        <rect x="28" y="88" width="72" height="11" rx="5.5" fill="#28282E" />
        <circle cx="42" cy="93.5" r="3.4" fill="#3ED799" />
        <circle cx="56" cy="93.5" r="3.4" fill="#3ED799" />
        <circle cx="70" cy="93.5" r="3.4" fill="#3ED799" fillOpacity="0.6" />
        <rect x="82" y="91.5" width="12" height="4" rx="2" fill="#70707A" />
      </g>
    </svg>
  );
}

/**
 * 8. Khóa bảo mật phần cứng FIDO (Cánh phải biên ngoài) — Khóa xác thực titan đầu USB-C & cảm biến kính ngọc.
 */
export function IconKhoaPhanQuyen({ className, idPrefix = 'd', ...props }: CustomItIconProps) {
  const p = `${idPrefix}-itky`;
  return (
    <svg
      viewBox="0 0 128 128"
      fill="none"
      aria-hidden="true"
      className={cn('shrink-0', className)}
      {...props}
    >
      <defs>
        <linearGradient id={`${p}-ti`} x1="20" y1="22" x2="108" y2="106" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#56565E" />
          <stop offset="52%" stopColor="#2F2F35" />
          <stop offset="100%" stopColor="#1A1A1E" />
        </linearGradient>
        <linearGradient id={`${p}-alu`} x1="70" y1="22" x2="108" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FAFAFC" />
          <stop offset="55%" stopColor="#D4D4DC" />
          <stop offset="100%" stopColor="#9C9CA6" />
        </linearGradient>
        <linearGradient id={`${p}-em`} x1="40" y1="48" x2="78" y2="86" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#3DD698" />
          <stop offset="55%" stopColor="#148456" />
          <stop offset="100%" stopColor="#094D32" />
        </linearGradient>
        <filter id={`${p}-sh`} x="12" y="14" width="104" height="106" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
          <feDropShadow dx="0" dy="6" stdDeviation="4.5" floodColor="#1D1D1F" floodOpacity="0.18" />
        </filter>
      </defs>
      <g filter={`url(#${p}-sh)`} transform="rotate(-40 64 64)">
        {/* Đầu cắm kim loại USB-C */}
        <rect x="52" y="12" width="24" height="24" rx="5" fill={`url(#${p}-alu)`} />
        <rect x="57" y="18" width="14" height="4" rx="2" fill="#6E6E78" />
        {/* Thân khóa FIDO bo mềm */}
        <rect x="38" y="32" width="52" height="80" rx="18" fill={`url(#${p}-ti)`} />
        <rect x="38.75" y="32.75" width="50.5" height="78.5" rx="17.25" stroke="#FFFFFF" strokeOpacity="0.24" strokeWidth="1.5" />
        {/* Vòng cảm biến sinh trắc học kính ngọc */}
        <circle cx="64" cy="65" r="17" fill={`url(#${p}-em)`} />
        <circle cx="64" cy="65" r="11" stroke="#C4F9E3" strokeOpacity="0.72" strokeWidth="2.2" />
        <circle cx="64" cy="65" r="5" fill="#C4F9E3" fillOpacity="0.88" />
        {/* Lỗ móc khóa cuối thân */}
        <circle cx="64" cy="98" r="5.5" fill="#E8E8EE" />
      </g>
    </svg>
  );
}

/**
 * 9. Đám mây nội bộ & đồng bộ đa thiết bị (Cánh phải dưới) — Khối mây gốm trắng + thiết bị nhôm & vòng đồng bộ xanh.
 */
export function IconDongBoDamMay({ className, idPrefix = 'd', ...props }: CustomItIconProps) {
  const p = `${idPrefix}-itcl`;
  return (
    <svg
      viewBox="0 0 128 128"
      fill="none"
      aria-hidden="true"
      className={cn('shrink-0', className)}
      {...props}
    >
      <defs>
        <linearGradient id={`${p}-cloud`} x1="18" y1="18" x2="108" y2="78" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E4E4EE" />
          <stop offset="52%" stopColor="#BDBDCA" />
          <stop offset="100%" stopColor="#8E8E9E" />
        </linearGradient>
        <linearGradient id={`${p}-dev`} x1="40" y1="54" x2="108" y2="108" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#525259" />
          <stop offset="55%" stopColor="#2C2C32" />
          <stop offset="100%" stopColor="#18181B" />
        </linearGradient>
        <linearGradient id={`${p}-em`} x1="58" y1="68" x2="90" y2="96" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#3FD89A" />
          <stop offset="100%" stopColor="#0E6B45" />
        </linearGradient>
        <filter id={`${p}-sh`} x="10" y="16" width="110" height="104" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
          <feDropShadow dx="0" dy="6" stdDeviation="4.5" floodColor="#1D1D1F" floodOpacity="0.17" />
        </filter>
      </defs>
      <g filter={`url(#${p}-sh)`}>
        {/* Đám mây nhôm bạc nổi khối rõ trên khay sáng */}
        <path
          d="M36 74H92C101.94 74 110 65.94 110 56C110 46.84 103.16 39.28 94.3 38.15C90.7 26.5 79.86 18 67 18C52.4 18 40.38 29 38.72 43.16C28.18 44.4 20 53.36 20 64.2C20 69.62 24.38 74 29.8 74H36Z"
          fill={`url(#${p}-cloud)`}
        />
        <path
          d="M36 73.25H92C101.52 73.25 109.25 65.52 109.25 56C109.25 47.22 102.69 39.96 94.2 38.89L93.72 38.83L93.58 38.37C90.08 27.04 79.54 18.75 67 18.75C52.8 18.75 41.1 29.46 39.46 43.25L39.39 43.84L38.8 43.91C28.64 45.1 20.75 53.75 20.75 64.2C20.75 69.2 24.8 73.25 29.8 73.25H36Z"
          stroke="#7A7A88"
          strokeOpacity="0.28"
          strokeWidth="1.5"
        />
        {/* Thiết bị bảng nhôm titan nổi góc phải dưới */}
        <rect x="44" y="58" width="64" height="48" rx="11" fill="#D8D8E0" />
        <rect x="48" y="62" width="56" height="40" rx="7.5" fill={`url(#${p}-dev)`} />
        {/* Vòng đồng bộ kép kính xanh ngọc */}
        <circle cx="76" cy="82" r="11.5" stroke={`url(#${p}-em)`} strokeWidth="4.2" strokeDasharray="28 9" strokeLinecap="round" />
        <circle cx="76" cy="82" r="4" fill="#4CE0A3" />
      </g>
    </svg>
  );
}

/**
 * 10. Trung tâm hạ tầng Bệnh viện số (Cánh phải dưới-ngoài) — Khối tòa nhà gốm bạc & chữ thập kính ngọc.
 */
export function IconHaTangBenhVien({ className, idPrefix = 'd', ...props }: CustomItIconProps) {
  const p = `${idPrefix}-ithp`;
  return (
    <svg
      viewBox="0 0 128 128"
      fill="none"
      aria-hidden="true"
      className={cn('shrink-0', className)}
      {...props}
    >
      <defs>
        <linearGradient id={`${p}-main`} x1="28" y1="20" x2="100" y2="108" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="55%" stopColor="#E4E4EC" />
          <stop offset="100%" stopColor="#BABAC4" />
        </linearGradient>
        <linearGradient id={`${p}-wing`} x1="16" y1="48" x2="112" y2="108" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E6E6EE" />
          <stop offset="100%" stopColor="#AEAEB8" />
        </linearGradient>
        <linearGradient id={`${p}-win`} x1="36" y1="54" x2="92" y2="96" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#4E4E56" />
          <stop offset="100%" stopColor="#24242A" />
        </linearGradient>
        <linearGradient id={`${p}-em`} x1="52" y1="24" x2="76" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#3CD698" />
          <stop offset="100%" stopColor="#0E6B45" />
        </linearGradient>
        <filter id={`${p}-sh`} x="10" y="14" width="108" height="106" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
          <feDropShadow dx="0" dy="6" stdDeviation="4.5" floodColor="#1D1D1F" floodOpacity="0.17" />
        </filter>
      </defs>
      <g filter={`url(#${p}-sh)`}>
        {/* Hai cánh tòa nhà phụ */}
        <rect x="16" y="54" width="24" height="52" rx="8" fill={`url(#${p}-wing)`} />
        <rect x="88" y="54" width="24" height="52" rx="8" fill={`url(#${p}-wing)`} />
        {/* Khối tháp trung tâm */}
        <rect x="33" y="20" width="62" height="86" rx="13" fill={`url(#${p}-main)`} />
        <rect x="33.75" y="20.75" width="60.5" height="84.5" rx="12.25" stroke="#FFFFFF" strokeOpacity="0.88" strokeWidth="1.5" />
        {/* Biểu trưng chữ thập y tế kính ngọc trên mặt tiền */}
        <rect x="60.5" y="29" width="7" height="20" rx="2.5" fill={`url(#${p}-em)`} />
        <rect x="54" y="35.5" width="20" height="7" rx="2.5" fill={`url(#${p}-em)`} />
        {/* Các dải cửa kính kiến trúc hiện đại */}
        <rect x="44" y="57" width="40" height="7.5" rx="3.2" fill={`url(#${p}-win)`} />
        <rect x="44" y="69.5" width="40" height="7.5" rx="3.2" fill={`url(#${p}-win)`} />
        {/* Sảnh chính phát sáng xanh ngọc */}
        <rect x="54" y="84" width="20" height="22" rx="5" fill={`url(#${p}-em)`} />
        <rect x="58" y="88" width="12" height="18" rx="3" fill="#B8F7DC" fillOpacity="0.32" />
        {/* Cửa sổ 2 cánh phụ */}
        <rect x="22" y="64" width="8" height="10" rx="2.5" fill={`url(#${p}-win)`} fillOpacity="0.72" />
        <rect x="22" y="80" width="8" height="10" rx="2.5" fill={`url(#${p}-win)`} fillOpacity="0.72" />
        <rect x="98" y="64" width="8" height="10" rx="2.5" fill={`url(#${p}-win)`} fillOpacity="0.72" />
        <rect x="98" y="80" width="8" height="10" rx="2.5" fill={`url(#${p}-win)`} fillOpacity="0.72" />
      </g>
    </svg>
  );
}

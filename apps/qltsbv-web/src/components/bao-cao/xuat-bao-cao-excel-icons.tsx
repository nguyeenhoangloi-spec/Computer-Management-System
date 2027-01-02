'use client';

import { useId } from 'react';
import { cn } from '@/lib/utils';

interface ExcelLayoutIconProps {
  active?: boolean;
  className?: string;
}

/**
 * Biểu tượng minh họa bố cục "Gộp theo mục" — giữ nguyên hình học, góc gấp & lưới bảng từ Gop-theo-muc.svg,
 * tự đổi dải tiêu đề bảng theo màu thương hiệu khi thẻ đang được chọn.
 */
export function GopTheoMucExcelIcon({ active = false, className }: ExcelLayoutIconProps) {
  const uid = useId().replace(/:/g, '');
  const paperId = `${uid}-paper`;
  const edgeId = `${uid}-edge`;
  const foldId = `${uid}-fold`;
  const bandMutedId = `${uid}-band-muted`;
  const bandActiveId = `${uid}-band-active`;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="128"
      height="104"
      viewBox="0 0 128 104"
      aria-hidden="true"
      style={{
        transform: active
          ? 'translate3d(0, -1.5px, 0) scale(1.03)'
          : 'translate3d(0, 0, 0) scale(1)',
      }}
      className={cn(
        'h-auto w-[108px] select-none transition-[transform,opacity] duration-[var(--duration-tab-in)] ease-[var(--ease-panel)] motion-reduce:transform-none! dark:brightness-[0.94] sm:w-[116px]',
        active ? 'opacity-100' : 'opacity-90',
        className,
      )}
    >
      <defs>
        <linearGradient id={paperId} x2="95%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="45%" stopColor="#fcfdff" />
          <stop offset="100%" stopColor="#eff2f9" />
        </linearGradient>
        <linearGradient id={edgeId} x2="0%" y2="100%">
          <stop offset="0%" stopColor="#c3ccdb" />
          <stop offset="50%" stopColor="#b6c1d3" />
          <stop offset="100%" stopColor="#aab5ca" />
        </linearGradient>
        <linearGradient id={foldId} x1="22%" y1="82%" x2="65%" y2="38%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="41%" stopColor="#f6f8fe" />
          <stop offset="100%" stopColor="#d6dce8" />
        </linearGradient>
        <linearGradient id={bandMutedId} x2="0%" y2="100%">
          <stop offset="0%" stopColor="#e3e7f0" />
          <stop offset="100%" stopColor="#d3d8e5" />
        </linearGradient>
        <linearGradient id={bandActiveId} x2="0%" y2="100%">
          <stop
            offset="0%"
            style={{ stopColor: 'color-mix(in srgb, var(--primary) 26%, #ffffff)' }}
          />
          <stop
            offset="100%"
            style={{ stopColor: 'color-mix(in srgb, var(--primary) 42%, #ffffff)' }}
          />
        </linearGradient>
      </defs>
      <g transform="translate(10.5 7.5)">
        <g fill="#334c78">
          <path
            opacity="0.016"
            transform="translate(0 2.6)"
            d="M5 -4H92Q93.4 -4 98.5 -2.5L109.5 8.5Q111 14 111 15.5V81q0 9 -9 9H5q-9 0 -9 -9V5q0 -9 9 -9Z"
          />
          <path
            opacity="0.022"
            transform="translate(0 2.5)"
            d="M5 -3H92Q93.4 -3 97.5 -1.5L108.5 9.5Q110 14 110 15.5V81q0 8 -8 8H5q-8 0 -8 -8V5q0 -8 8 -8Z"
          />
          <path
            opacity="0.036"
            transform="translate(0 2.2)"
            d="M5 -2H92Q93.4 -2 96.5 -0.5L107.5 10.5Q109 14 109 15.5V81q0 7 -7 7H5q-7 0 -7 -7V5q0 -7 7 -7Z"
          />
          <path
            opacity="0.055"
            transform="translate(0 1.8)"
            d="M5 -1H92Q93.4 -1 95.5 0.5L106.5 11.5Q108 14 108 15.5V81q0 6 -6 6H5q-6 0 -6 -6V5q0 -6 6 -6Z"
          />
          <path
            opacity="0.075"
            transform="translate(0 1.1)"
            d="M5 -0.5H92Q93.4 -0.5 95 1L106 12Q107.5 14 107.5 15.5V81q0 5.5 -5.5 5.5H5q-5.5 0 -5.5 -5.5V5q0 -5.5 5.5 -5.5Z"
          />
        </g>
        <path
          fill={`url(#${paperId})`}
          stroke={`url(#${edgeId})`}
          d="M5 0H92Q93.4 0 94.5 1.5L105.5 12.5Q107 14 107 15.5V81q0 5 -5 5H5q-5 0 -5 -5V5q0 -5 5 -5Z"
        />
        <g transform="translate(93 0)">
          <path fill="#48628a" opacity=".045" d="M-2 .6H0L13.5 14v4H5q-7 0-7-7Z" />
          <path fill="#455a80" opacity=".095" d="M-1 .75H0L13.5 14v2.5H5q-6 0-6-6Z" />
          <path
            fill={`url(#${foldId})`}
            stroke="#b3bdce"
            strokeWidth=".85"
            strokeLinejoin="round"
            d="M0 .16Q.7 .56 1.5 1.5l11 11q1 1 1.28 1.5H5a5 5 0 0 1-5-5Z"
          />
        </g>
      </g>
      <g transform="translate(20.5 23.5)">
        <rect width="87" height="25" rx="1" fill="#ffffff" fillOpacity=".72" />
        <path fill={`url(#${bandMutedId})`} d="M0 7V1Q0 0 1 0H86Q87 0 87 1V7Z" />
        <path
          fill={`url(#${bandActiveId})`}
          d="M0 7V1Q0 0 1 0H86Q87 0 87 1V7Z"
          className={cn(
            'transition-opacity duration-[var(--duration-tab-in)] ease-[var(--ease-panel)]',
            active ? 'opacity-100' : 'opacity-0',
          )}
        />
        <path
          fill="none"
          stroke="#b5bfd1"
          strokeWidth=".85"
          d="M21 0V25M37 0V25M53 0V25M69 0V25M0 7H87M0 13H87M0 19H87"
        />
        <rect width="87" height="25" rx="1" stroke="#aab6cb" strokeWidth=".95" fill="none" />
      </g>
      <g transform="translate(20.5 57.5)">
        <rect width="87" height="25" rx="1" fill="#ffffff" fillOpacity=".72" />
        <path fill={`url(#${bandMutedId})`} d="M0 7V1Q0 0 1 0H86Q87 0 87 1V7Z" />
        <path
          fill={`url(#${bandActiveId})`}
          d="M0 7V1Q0 0 1 0H86Q87 0 87 1V7Z"
          className={cn(
            'transition-opacity duration-[var(--duration-tab-in)] ease-[var(--ease-panel)]',
            active ? 'opacity-100' : 'opacity-0',
          )}
        />
        <path
          fill="none"
          stroke="#b5bfd1"
          strokeWidth=".85"
          d="M21 0V25M37 0V25M53 0V25M69 0V25M0 7H87M0 13H87M0 19H87"
        />
        <rect width="87" height="25" rx="1" stroke="#aab6cb" strokeWidth=".95" fill="none" />
      </g>
    </svg>
  );
}

/**
 * Biểu tượng minh họa bố cục "Mỗi khoa một trang" — giữ nguyên 3 trang xếp lớp & lưới bảng từ Moi-khoa-mot-trang.svg,
 * tự đổi dải tiêu đề bảng theo màu thương hiệu và xòe nhẹ 3 lớp trang khi thẻ đang được chọn.
 */
export function MoiKhoaMotTrangExcelIcon({ active = false, className }: ExcelLayoutIconProps) {
  const uid = useId().replace(/:/g, '');
  const paperId = `${uid}-paper`;
  const edgeId = `${uid}-edge`;
  const foldId = `${uid}-fold`;
  const bandMutedId = `${uid}-band-muted`;
  const bandActiveId = `${uid}-band-active`;

  const sheets = [
    { base: 'translate(26.5 7.5)', activeOffset: 'translate3d(2px, -2px, 0)' },
    { base: 'translate(17.5 16.5)', activeOffset: 'translate3d(1px, -1px, 0)' },
    { base: 'translate(8.5 25.5)', activeOffset: 'translate3d(0px, 0px, 0)' },
  ] as const;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="128"
      height="104"
      viewBox="0 0 128 104"
      aria-hidden="true"
      style={{
        transform: active
          ? 'translate3d(0, -1.5px, 0) scale(1.03)'
          : 'translate3d(0, 0, 0) scale(1)',
      }}
      className={cn(
        'h-auto w-[108px] select-none transition-[transform,opacity] duration-[var(--duration-tab-in)] ease-[var(--ease-panel)] motion-reduce:transform-none! dark:brightness-[0.94] sm:w-[116px]',
        active ? 'opacity-100' : 'opacity-90',
        className,
      )}
    >
      <defs>
        <linearGradient id={paperId} x2="95%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="45%" stopColor="#fcfdff" />
          <stop offset="100%" stopColor="#eff2f9" />
        </linearGradient>
        <linearGradient id={edgeId} x2="0%" y2="100%">
          <stop offset="0%" stopColor="#c3ccdb" />
          <stop offset="50%" stopColor="#b6c1d3" />
          <stop offset="100%" stopColor="#aab5ca" />
        </linearGradient>
        <linearGradient id={foldId} x1="22%" y1="82%" x2="65%" y2="38%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="41%" stopColor="#f6f8fe" />
          <stop offset="100%" stopColor="#d6dce8" />
        </linearGradient>
        <linearGradient id={bandMutedId} x2="0%" y2="100%">
          <stop offset="0%" stopColor="#e3e7f0" />
          <stop offset="100%" stopColor="#d3d8e5" />
        </linearGradient>
        <linearGradient id={bandActiveId} x2="0%" y2="100%">
          <stop
            offset="0%"
            style={{ stopColor: 'color-mix(in srgb, var(--primary) 26%, #ffffff)' }}
          />
          <stop
            offset="100%"
            style={{ stopColor: 'color-mix(in srgb, var(--primary) 42%, #ffffff)' }}
          />
        </linearGradient>
      </defs>
      {sheets.map((sheet) => (
        <g key={sheet.base} transform={sheet.base}>
          <g
            style={{
              transform: active ? sheet.activeOffset : 'translate3d(0px, 0px, 0)',
            }}
            className="transition-transform duration-[var(--duration-tab-in)] ease-[var(--ease-panel)] motion-reduce:transform-none!"
          >
            <g fill="#334c78">
              <path
                opacity="0.016"
                transform="translate(0 2.6)"
                d="M5 -4H79Q80.4 -4 85.5 -2.5L96.5 8.5Q98 14 98 15.5V63q0 9 -9 9H5q-9 0 -9 -9V5q0 -9 9 -9Z"
              />
              <path
                opacity="0.022"
                transform="translate(0 2.5)"
                d="M5 -3H79Q80.4 -3 84.5 -1.5L95.5 9.5Q97 14 97 15.5V63q0 8 -8 8H5q-8 0 -8 -8V5q0 -8 8 -8Z"
              />
              <path
                opacity="0.036"
                transform="translate(0 2.2)"
                d="M5 -2H79Q80.4 -2 83.5 -0.5L94.5 10.5Q96 14 96 15.5V63q0 7 -7 7H5q-7 0 -7 -7V5q0 -7 7 -7Z"
              />
              <path
                opacity="0.055"
                transform="translate(0 1.8)"
                d="M5 -1H79Q80.4 -1 82.5 0.5L93.5 11.5Q95 14 95 15.5V63q0 6 -6 6H5q-6 0 -6 -6V5q0 -6 6 -6Z"
              />
              <path
                opacity="0.075"
                transform="translate(0 1.1)"
                d="M5 -0.5H79Q80.4 -0.5 82 1L93 12Q94.5 14 94.5 15.5V63q0 5.5 -5.5 5.5H5q-5.5 0 -5.5 -5.5V5q0 -5.5 5.5 -5.5Z"
              />
            </g>
            <path
              fill={`url(#${paperId})`}
              stroke={`url(#${edgeId})`}
              d="M5 0H79Q80.4 0 81.5 1.5L92.5 12.5Q94 14 94 15.5V63q0 5 -5 5H5q-5 0 -5 -5V5q0 -5 5 -5Z"
            />
            <g transform="translate(80 0)">
              <path fill="#48628a" opacity=".045" d="M-2 .6H0L13.5 14v4H5q-7 0-7-7Z" />
              <path fill="#455a80" opacity=".095" d="M-1 .75H0L13.5 14v2.5H5q-6 0-6-6Z" />
              <path
                fill={`url(#${foldId})`}
                stroke="#b3bdce"
                strokeWidth=".85"
                strokeLinejoin="round"
                d="M0 .16Q.7 .56 1.5 1.5l11 11q1 1 1.28 1.5H5a5 5 0 0 1-5-5Z"
              />
            </g>
          </g>
        </g>
      ))}
      <g transform="translate(16.5 40.5)">
        <rect width="78" height="43" rx="1" fill="#ffffff" fillOpacity=".72" />
        <path fill={`url(#${bandMutedId})`} d="M0 7V1Q0 0 1 0H77Q78 0 78 1V7Z" />
        <path
          fill={`url(#${bandActiveId})`}
          d="M0 7V1Q0 0 1 0H77Q78 0 78 1V7Z"
          className={cn(
            'transition-opacity duration-[var(--duration-tab-in)] ease-[var(--ease-panel)]',
            active ? 'opacity-100' : 'opacity-0',
          )}
        />
        <path
          fill="none"
          stroke="#b5bfd1"
          strokeWidth=".85"
          d="M18 0V43M33 0V43M48 0V43M63 0V43M0 7H78M0 13H78M0 19H78M0 25H78M0 31H78M0 37H78"
        />
        <rect width="78" height="43" rx="1" stroke="#aab6cb" strokeWidth=".95" fill="none" />
      </g>
    </svg>
  );
}

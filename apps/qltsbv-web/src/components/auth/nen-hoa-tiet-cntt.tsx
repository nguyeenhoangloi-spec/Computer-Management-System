import type { ComponentType } from 'react';
import {
  IconBaoTriKyThuat,
  IconDongBoDamMay,
  IconHaTangBenhVien,
  IconKhienBaoMat,
  IconKhoaPhanQuyen,
  IconMangQuang,
  IconMayChuLuuTru,
  IconTemMaQr,
  IconTramMayTinh,
  IconViXuLy,
  type CustomItIconProps,
} from '@/components/auth/icon-cntt-custom';
import { cn } from '@/lib/utils';

type MocHienThi = 'md' | 'lg' | 'xl';

interface NutHoaTietCntt {
  id: string;
  x: number;
  y: number;
  icon: ComponentType<CustomItIconProps>;
  noiBat?: boolean;
  mocHienThi: MocHienThi;
}

const LOP_MOC_HIEN_THI: Record<MocHienThi, string> = {
  md: 'block',
  lg: 'hidden lg:block',
  xl: 'hidden xl:block',
};

/**
 * 10 nút biểu tượng 3D đa lớp thiết kế riêng cho Phòng CNTT Bệnh viện
 * đặt trên hệ tọa độ 1440x900 khớp tâm tuyệt đối với sơ đồ đường nối trực giao
 * phía sau thẻ đăng nhập (x = 520..920).
 */
const NUT_HOA_TIET_DESKTOP: NutHoaTietCntt[] = [
  // Cánh trái — Phần cứng, thiết bị & bảo trì
  { id: 'cpu', x: 260, y: 176, icon: IconViXuLy, mocHienThi: 'lg' },
  { id: 'workstation', x: 392, y: 316, icon: IconTramMayTinh, noiBat: true, mocHienThi: 'md' },
  { id: 'asset-qr', x: 164, y: 452, icon: IconTemMaQr, mocHienThi: 'xl' },
  { id: 'server', x: 384, y: 586, icon: IconMayChuLuuTru, mocHienThi: 'md' },
  { id: 'maintenance', x: 260, y: 734, icon: IconBaoTriKyThuat, mocHienThi: 'lg' },

  // Cánh phải — Mạng, bảo mật & hạ tầng bệnh viện số
  { id: 'network', x: 1180, y: 176, icon: IconMangQuang, mocHienThi: 'lg' },
  { id: 'security', x: 1048, y: 316, icon: IconKhienBaoMat, noiBat: true, mocHienThi: 'md' },
  { id: 'access-key', x: 1276, y: 452, icon: IconKhoaPhanQuyen, mocHienThi: 'xl' },
  { id: 'cloud-sync', x: 1056, y: 586, icon: IconDongBoDamMay, mocHienThi: 'md' },
  { id: 'hospital', x: 1180, y: 734, icon: IconHaTangBenhVien, mocHienThi: 'lg' },
];

const DAU_CONG_KY_THUAT: Array<{ x: number; y: number; mocHienThi: MocHienThi }> = [
  { x: 124, y: 116, mocHienThi: 'xl' },
  { x: 484, y: 116, mocHienThi: 'md' },
  { x: 956, y: 116, mocHienThi: 'md' },
  { x: 1316, y: 116, mocHienThi: 'xl' },
  { x: 124, y: 788, mocHienThi: 'xl' },
  { x: 484, y: 788, mocHienThi: 'md' },
  { x: 956, y: 788, mocHienThi: 'md' },
  { x: 1316, y: 788, mocHienThi: 'xl' },
];

/**
 * Họa tiết nền kiến trúc hạ tầng Phòng CNTT dành riêng cho trang Đăng nhập.
 * Hoàn toàn tĩnh (0 chuyển động lặp), pointer-events-none và aria-hidden.
 */
export function NenHoaTietCntt() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      {/* Lớp lưới chấm kỹ thuật + vầng sáng trung tính chuẩn macOS 27 */}
      <div className="mac-it-grid-bg absolute inset-0" />
      <div className="mac-it-ambient absolute inset-0" />

      {/* Họa tiết gọn nhẹ cho màn hình nhỏ (< 768px): 4 góc biểu tượng 3D CNTT + nét nối gạch đứt */}
      <div className="absolute inset-0 md:hidden">
        <div className="absolute inset-x-4 top-6 flex items-center">
          <div className="mac-it-tile mac-it-tile--accent flex h-12 w-12 shrink-0 items-center justify-center rounded-[14px] p-1.5 opacity-90">
            <IconTramMayTinh idPrefix="m" className="h-full w-full" />
          </div>
          <div className="mx-3 flex flex-1 items-center">
            <span className="h-px flex-1 border-t border-dashed border-[var(--it-trace-accent)]" />
            <span className="mx-2 h-1.5 w-1.5 rounded-full bg-[var(--it-node-accent)]" />
            <span className="h-px flex-1 border-t border-dashed border-[var(--it-trace-accent)]" />
          </div>
          <div className="mac-it-tile mac-it-tile--accent flex h-12 w-12 shrink-0 items-center justify-center rounded-[14px] p-1.5 opacity-90">
            <IconKhienBaoMat idPrefix="m" className="h-full w-full" />
          </div>
        </div>

        <div className="absolute inset-x-4 bottom-6 flex items-center">
          <div className="mac-it-tile flex h-12 w-12 shrink-0 items-center justify-center rounded-[14px] p-1.5 opacity-80">
            <IconViXuLy idPrefix="m" className="h-full w-full" />
          </div>
          <div className="mx-3 flex flex-1 items-center">
            <span className="h-px flex-1 border-t border-dashed border-[var(--it-trace)]" />
            <span className="mx-2 h-1.5 w-1.5 rounded-full bg-[var(--it-node)]" />
            <span className="h-px flex-1 border-t border-dashed border-[var(--it-trace)]" />
          </div>
          <div className="mac-it-tile flex h-12 w-12 shrink-0 items-center justify-center rounded-[14px] p-1.5 opacity-80">
            <IconMangQuang idPrefix="m" className="h-full w-full" />
          </div>
        </div>
      </div>

      {/* Sân khấu sơ đồ mạch 1440x900 căn giữa tuyệt đối cho tablet & desktop (>= 768px) */}
      <div className="absolute left-1/2 top-1/2 hidden h-[900px] w-[1440px] -translate-x-1/2 -translate-y-1/2 md:block">
        <svg
          viewBox="0 0 1440 900"
          fill="none"
          className="h-full w-full"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Vòng tròn định hướng đồng tâm nhẹ ôm lấy vùng thẻ đăng nhập */}
          <circle
            cx="720"
            cy="450"
            r="312"
            stroke="var(--it-trace)"
            strokeWidth="1"
            strokeDasharray="4 6"
          />
          <circle
            cx="720"
            cy="450"
            r="438"
            stroke="var(--it-trace-faint)"
            strokeWidth="1"
          />

          {/* Tầng 1 (md+): Mạch dẫn gạch nối xanh từ 4 nút trung tâm về khung đăng nhập */}
          <g
            stroke="var(--it-trace-accent)"
            strokeWidth="1.35"
            strokeLinecap="round"
            strokeDasharray="4 5"
          >
            <path d="M 392 316 H 512" />
            <path d="M 384 586 H 512" />
            <path d="M 476 316 V 586" opacity="0.55" />
            <path d="M 1048 316 H 928" />
            <path d="M 1056 586 H 928" />
            <path d="M 964 316 V 586" opacity="0.55" />
          </g>
          <g fill="var(--it-node-accent)">
            <circle cx="476" cy="316" r="3.25" />
            <circle cx="476" cy="586" r="3.25" />
            <circle cx="964" cy="316" r="3.25" />
            <circle cx="964" cy="586" r="3.25" />
          </g>

          {/* Tầng 2 (lg+): Nhánh mạch trên/dưới nối tới Vi xử lý, Bảo trì, Mạng quang, Bệnh viện */}
          <g
            className="hidden lg:inline"
            stroke="var(--it-trace)"
            strokeWidth="1.25"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M 260 176 H 392 V 316" />
            <path d="M 260 734 H 384 V 586" />
            <path d="M 1180 176 H 1048 V 316" />
            <path d="M 1180 734 H 1056 V 586" />
          </g>
          <g className="hidden lg:inline" fill="var(--it-node)">
            <circle cx="392" cy="176" r="2.5" />
            <circle cx="384" cy="734" r="2.5" />
            <circle cx="1048" cy="176" r="2.5" />
            <circle cx="1056" cy="734" r="2.5" />
          </g>

          {/* Tầng 3 (xl+): Nhánh mạch biên ngoài nối tới Tem QR, Khóa FIDO & đuôi nét đứt mở rộng */}
          <g
            className="hidden xl:inline"
            stroke="var(--it-trace)"
            strokeWidth="1.25"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M 164 452 H 288 V 586 H 384" />
            <path d="M 1276 452 H 1152 V 586 H 1056" />
            <path d="M 96 176 H 260" strokeDasharray="3 5" opacity="0.65" />
            <path d="M 96 734 H 260" strokeDasharray="3 5" opacity="0.65" />
            <path d="M 1180 176 H 1344" strokeDasharray="3 5" opacity="0.65" />
            <path d="M 1180 734 H 1344" strokeDasharray="3 5" opacity="0.65" />
          </g>
          <g className="hidden xl:inline" fill="var(--it-node)">
            <circle cx="288" cy="452" r="2.5" />
            <circle cx="288" cy="586" r="2.5" />
            <circle cx="1152" cy="452" r="2.5" />
            <circle cx="1152" cy="586" r="2.5" />
          </g>

          {/* Dấu định vị kỹ thuật (+) kiểu bản vẽ CAD */}
          {DAU_CONG_KY_THUAT.map((c) => (
            <g
              key={`cross-${c.x}-${c.y}`}
              className={c.mocHienThi === 'xl' ? 'hidden xl:inline' : undefined}
              stroke="var(--it-cross)"
              strokeWidth="1.15"
              strokeLinecap="round"
            >
              <line x1={c.x - 5} y1={c.y} x2={c.x + 5} y2={c.y} />
              <line x1={c.x} y1={c.y - 5} x2={c.x} y2={c.y + 5} />
            </g>
          ))}
        </svg>

        {/* Các khay icon squircle 3D CNTT đặt chính xác tại từng nút sơ đồ */}
        {NUT_HOA_TIET_DESKTOP.map((nut) => {
          const Icon = nut.icon;
          return (
            <div
              key={nut.id}
              style={{ left: nut.x, top: nut.y }}
              className={cn(
                'absolute -translate-x-1/2 -translate-y-1/2',
                LOP_MOC_HIEN_THI[nut.mocHienThi],
              )}
            >
              <div
                className={cn(
                  'relative flex items-center justify-center',
                  nut.noiBat
                    ? 'mac-it-tile mac-it-tile--accent h-16 w-16 rounded-[18px] p-2'
                    : 'mac-it-tile h-14 w-14 rounded-[16px] p-1.5',
                )}
              >
                {nut.noiBat ? (
                  <span className="pointer-events-none absolute -inset-2 rounded-[26px] border border-dashed border-[var(--it-ring-accent)]" />
                ) : null}
                <Icon idPrefix="d" className="h-full w-full" />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

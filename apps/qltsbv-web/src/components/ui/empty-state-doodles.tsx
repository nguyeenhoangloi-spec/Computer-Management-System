import type { SVGProps } from 'react';
import { cn } from '@/lib/utils';

export type LoaiDoodleEmptyState =
  | 'tim-kiem'
  | 'may-tinh'
  | 'thiet-bi'
  | 'toa-nha'
  | 'bao-mat'
  | 'nguoi-dung'
  | 'nhat-ky';

type DoodleSvgProps = SVGProps<SVGSVGElement>;

/**
 * Bộ tranh minh họa nét đơn tối giản (monochrome editorial doodle) biến tấu riêng cho QLTSBV.
 * Giữ cùng ngôn ngữ thẩm mỹ: 1 mảng nền mềm khoét khoảng âm `evenodd` + nét vẽ tay tròn mềm,
 * mỗi ngữ cảnh là 1 câu chuyện đồ họa riêng biệt, tự thích ứng Sáng / Tối qua `currentColor`.
 */
function KhungDoodle({ className, children, ...props }: DoodleSvgProps) {
  return (
    <svg
      viewBox="0 0 160 112"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cn(
        'h-[104px] w-[148px] sm:h-[112px] sm:w-[160px] text-[var(--text-primary)] select-none',
        className,
      )}
      {...props}
    >
      {children}
    </svg>
  );
}

/** 1. Tìm kiếm / Lọc trống — Thẻ hồ sơ nghiêng mềm & kính lúp tinh nghịch ngó nghiêng tìm kiếm */
function DoodleTimKiem(props: DoodleSvgProps) {
  return (
    <KhungDoodle {...props}>
      {/* Thẻ hồ sơ nghiêng mềm khoét 2 dòng dữ liệu và chấm dấu hiệu */}
      <g transform="rotate(-7 49 52)">
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          fill="currentColor"
          fillOpacity="0.16"
          d="M32 24h24c2 0 3.8 1 4.9 2.6l8.5 8.5c1.1 1.1 1.6 2.5 1.6 4V72c0 5-4 9-9 9H32c-5 0-9-4-9-9V33c0-5 4-9 9-9Zm4.5 19.5a2.1 2.1 0 1 0 0 4.2h16a2.1 2.1 0 1 0 0-4.2h-16Zm0 10.5a2.1 2.1 0 1 0 0 4.2h23a2.1 2.1 0 1 0 0-4.2h-23Zm0 10.5a2.1 2.1 0 1 0 0 4.2h11a2.1 2.1 0 1 0 0-4.2h-11Z"
        />
      </g>

      {/* Kính lúp tinh nghịch nghiêng mặt cười híp nhìn sang tập hồ sơ */}
      <g stroke="currentColor" strokeOpacity="0.48" strokeWidth="2.8">
        <circle cx="105" cy="48" r="19.5" />
        {/* Tay cầm cong vui mắt */}
        <path d="M119.5 61.5c5.8 5.2 11.4 10.8 16.5 17.5 1.6 2.1.6 4.8-1.8 5.2-2.2.4-4-1-5.6-3-4.6-5.8-9.2-10.8-13.8-15.2" />
        {/* Cặp mắt híp tò mò liếc sang trái + miệng cười nhỏ */}
        <path d="M95.5 46.5c.8 2.8 3.2 4 5.5 3.3 2-.6 3.1-2.4 2.8-4.6" strokeWidth="2.4" />
        <path d="M107.2 45c.8 2.7 3 3.8 5.2 3.1 1.9-.6 2.9-2.2 2.7-4.3" strokeWidth="2.4" />
        <path d="M100.5 55.2c3.2 2.4 7.4 2.2 10.2-.6" strokeWidth="2.3" />
        {/* Vệt động lắc đầu tò mò & chấm lấp lánh */}
        <path d="M126 24.5c3.2 1.2 5.8 3.4 7.4 6.2" strokeWidth="2.1" />
        <path d="M84 22.5c-.4-2.8.8-5.2 3.4-6" strokeWidth="2.1" />
        <path d="M15.5 80.5h4.6M17.8 78.2v4.6" strokeWidth="2.1" />
      </g>
    </KhungDoodle>
  );
}

/** 2. Máy tính / Phiên đăng nhập trống — Màn hình đang ngủ ngon zZ cùng sợi dây cắm thả lỏng */
function DoodleMayTinh(props: DoodleSvgProps) {
  return (
    <KhungDoodle {...props}>
      {/* Màn hình bo tròn nghiêng nhẹ khoét gương mặt đang ngủ yên */}
      <g transform="rotate(-3 56 47)">
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          fill="currentColor"
          fillOpacity="0.16"
          d="M31 24h50c5.5 0 10 4.5 10 10v26c0 5.5-4.5 10-10 10H31c-5.5 0-10-4.5-10-10V34c0-5.5 4.5-10 10-10Zm13.2 19a2 2 0 0 0-3.4 2.1c1.3 2.1 3.5 3.3 6 3.3s4.7-1.2 6-3.3a2 2 0 0 0-3.4-2.1c-.6 1-1.5 1.5-2.6 1.5s-2-.5-2.6-1.5Zm22 0a2 2 0 0 0-3.4 2.1c1.3 2.1 3.5 3.3 6 3.3s4.7-1.2 6-3.3a2 2 0 0 0-3.4-2.1c-.6 1-1.5 1.5-2.6 1.5s-2-.5-2.6-1.5Zm-10.2 11a3.2 3.2 0 1 0 0 6.4 3.2 3.2 0 0 0 0-6.4Z"
        />
      </g>

      {/* Chân đế màn hình + zZ trôi nhẹ + sợi dây phích cắm uốn thả lỏng bên phải */}
      <g stroke="currentColor" strokeOpacity="0.48" strokeWidth="2.8">
        <path d="M56 70v10.5M43 80.5h26" />
        {/* Chữ zZ nhỏ trôi lên */}
        <path d="M89 19h6.4l-6.4 6.4h6.4" strokeWidth="2.1" />
        <path d="M99.5 12.5h4.6l-4.6 4.6h4.6" strokeWidth="1.9" />
        {/* Sợi dây cắm lượn mềm 1 vòng từ hông máy sang phải */}
        <path d="M91 56c9.5.5 14 6.5 11.5 14-1.8 5.2-7.8 6.4-9.4 2.8-1.4-3.2 2.4-6.8 8.2-6 7.5 1 11.8 6.8 18.2 7.2" />
        {/* Đầu phích cắm 2 chân nhỏ nằm nghỉ gọn bên phải */}
        <path d="M120 68.5h6.5a4.5 4.5 0 0 1 4.5 4.5v2a4.5 4.5 0 0 1-4.5 4.5H120v-11Z" />
        <path d="M131 71.5h5.5M131 76.5h5.5" strokeWidth="2.4" />
      </g>
    </KhungDoodle>
  );
}

/** 3. Tài sản / Thiết bị CNTT / Nhóm tài sản trống — Hộp kiểm kê mở nắp rộng & máy bay giấy bay lượn ra */
function DoodleThietBi(props: DoodleSvgProps) {
  return (
    <KhungDoodle {...props}>
      {/* Thân hộp tài sản mềm khoét tem mã thiết bị */}
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
        fillOpacity="0.16"
        d="M36 48h46c4.4 0 8 3.6 8 8v23c0 5-4 9-9 9H37c-5 0-9-4-9-9V56c0-4.4 3.6-8 8-8Zm12 14a2.1 2.1 0 1 0 0 4.2h22a2.1 2.1 0 1 0 0-4.2H48Zm-6.5 10.5a2.1 2.1 0 1 0 0 4.2 2.1 2.1 0 0 0 0-4.2Zm9.5 0a2.1 2.1 0 1 0 0 4.2h12a2.1 2.1 0 1 0 0-4.2H51Z"
      />

      {/* Hai cánh nắp mở rộng + đường bay lượn vòng + máy bay giấy nhỏ */}
      <g stroke="currentColor" strokeOpacity="0.48" strokeWidth="2.8">
        {/* Cánh nắp mở trái & phải */}
        <path d="M29 50L18.5 38.5a2 2 0 0 1 1.4-3.4l24.5-.8L55 48" />
        <path d="M89 50l10.5-11.5a2 2 0 0 0-1.4-3.4l-24.5-.8L63 48" />
        {/* Đường bay lượn nét đứt duyên dáng vút lên thoáng khỏi cánh nắp */}
        <path
          d="M59 38.5c-.4-11.5 6.2-19.5 13.8-17.5 6.4 1.7 6.8 8.6 1.8 9.8-4.8 1.2-6.6-4.2-2.2-9 6.8-7.4 19.6-9.8 32.2-5.4"
          strokeWidth="2.1"
          strokeDasharray="4 5"
        />
        {/* Máy bay giấy nghiêng bay vút lên góc phải */}
        <path d="M108 26.5L139 16l-11.5 25-7.8-8.2-11.7-6.3Z" />
        <path d="M139 16l-19.3 16.8v7.7l5.2-4.6" strokeWidth="2.2" />
        {/* Tia lấp lánh nhẹ */}
        <path d="M20 71h4.6M22.3 68.7v4.6" strokeWidth="2.1" />
        <path d="M107 62h4M109 60v4" strokeWidth="1.9" />
      </g>
    </KhungDoodle>
  );
}

/** 4. Khoa phòng / Vị trí / Sơ đồ 3D trống — Ghim chữ thập bệnh viện bay trên tấm bản đồ gấp vẽ tay */
function DoodleToaNha(props: DoodleSvgProps) {
  return (
    <KhungDoodle {...props}>
      {/* Ghim định vị mềm nghiêng nhẹ khoét chữ thập y tế, lơ lửng thoáng trên bản đồ */}
      <g transform="translate(0 -3) rotate(-6 58 39)">
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          fill="currentColor"
          fillOpacity="0.16"
          d="M58 14c-12 0-21.5 9.4-21.5 21 0 11.4 8.8 21 18.2 28.6 1.9 1.6 4.7 1.6 6.6 0 9.4-7.6 18.2-17.2 18.2-28.6C79.5 23.4 70 14 58 14Zm-2.3 12.2a2.3 2.3 0 0 1 4.6 0v5h5a2.3 2.3 0 1 1 0 4.6h-5v5a2.3 2.3 0 1 1-4.6 0v-5h-5a2.3 2.3 0 1 1 0-4.6h5v-5Z"
        />
      </g>

      {/* Tấm bản đồ gấp 3 nếp bên dưới + tuyến đường nét đứt + đám mây nhỏ góc phải */}
      <g stroke="currentColor" strokeOpacity="0.48" strokeWidth="2.8">
        {/* Khung bản đồ gấp 3 khúc */}
        <path d="M26 70l28-7.5 30 7.5 28-7.5c2-.5 4 1 4 3.1v21.8c0 1.4-1 2.7-2.4 3.1L84 98 54 90.5 26.4 98c-2 .5-4-1-4-3.1V73.1c0-1.4 1-2.7 2.4-3.1Z" />
        <path d="M54 62.5V90.5M84 70V98" strokeWidth="2.2" />
        {/* Vòng tròn điểm rơi dưới chân ghim & đường nét đứt đi dạo trên bản đồ */}
        <ellipse cx="64" cy="76.5" rx="6.5" ry="3.2" strokeWidth="2.2" />
        <path d="M72 79.5c9 4.5 18 4.2 28.5-2.8" strokeWidth="2.1" strokeDasharray="3.5 4.5" />
        {/* Đám mây doodle bồng bềnh bên góc phải */}
        <path
          d="M104 42.5h24.5a6.5 6.5 0 0 0 1.2-12.9 9 9 0 0 0-17-2.2 6.8 6.8 0 0 0-8.7 15.1Z"
          strokeWidth="2.4"
        />
        <path d="M24 31h4.5M26.25 28.75v4.5" strokeWidth="2" />
      </g>
    </KhungDoodle>
  );
}

/** 5. Vai trò / Phân quyền trống — Huy hiệu khiên khoét ổ khóa & chiếc chìa khóa bay nghiêng vui mắt */
function DoodleBaoMat(props: DoodleSvgProps) {
  return (
    <KhungDoodle {...props}>
      {/* Huy hiệu khiên bo tròn mềm nghiêng nhẹ khoét ổ khóa */}
      <g transform="rotate(-4 55 52)">
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          fill="currentColor"
          fillOpacity="0.16"
          d="M53.2 21a4 4 0 0 1 3.6 0c6.4 3.4 13.4 5 20 5.6 2.1.2 3.7 1.9 3.7 4.1v13c0 14.4-9.8 25-21.7 29.6a11.6 11.6 0 0 1-7.6 0C39.3 68.7 29.5 58.1 29.5 43.7v-13c0-2.2 1.6-3.9 3.7-4.1 6.6-.6 13.6-2.2 20-5.6ZM55 36.8a5 5 0 0 0-2.3 9.45v5.6a2.3 2.3 0 1 0 4.6 0v-5.6a5 5 0 0 0-2.3-9.45Z"
        />
      </g>

      {/* Chiếc chìa khóa bay nghiêng hướng về khiên + nét gió chuyển động */}
      <g stroke="currentColor" strokeOpacity="0.48" strokeWidth="2.8">
        <circle cx="119" cy="41" r="12.5" />
        {/* Mặt cười nhỏ cân đối trong vòng chìa khóa */}
        <circle cx="115.4" cy="38.6" r="1.25" fill="currentColor" fillOpacity="0.48" stroke="none" />
        <circle cx="122.6" cy="38.6" r="1.25" fill="currentColor" fillOpacity="0.48" stroke="none" />
        <path d="M116.2 43.2c1.6 1.8 4 1.8 5.6 0" strokeWidth="2.1" />
        {/* Thân chìa & 2 răng khóa bo tròn */}
        <path d="M110 50L88.5 71.5" />
        <path d="M97 63l6.5 6.5M91.5 68.5l5 5" />
        {/* Vệt gió nhẹ & tia sáng */}
        <path d="M117 62c5.5-1 10.2-3.6 13.8-7.5" strokeWidth="2.1" />
        <path d="M124 67.5c4.2-1 7.8-2.8 10.6-5.5" strokeWidth="2" />
        <path d="M87 24h4.6M89.3 21.7v4.6" strokeWidth="2.1" />
      </g>
    </KhungDoodle>
  );
}

/** 6. Tài khoản / Người dùng trống — Thẻ nhân viên đeo dây đung đưa & bong bóng chào mỉm cười */
function DoodleNguoiDung(props: DoodleSvgProps) {
  return (
    <KhungDoodle {...props}>
      {/* Thẻ nhân viên bo tròn đung đưa nghiêng nhẹ khoét khe dây, ảnh đại diện và dòng tên */}
      <g transform="rotate(-6 58 58)">
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          fill="currentColor"
          fillOpacity="0.16"
          d="M42 30h32c5.5 0 10 4.5 10 10v36c0 5.5-4.5 10-10 10H42c-5.5 0-10-4.5-10-10V40c0-5.5 4.5-10 10-10Zm10.5 6.5a2 2 0 1 0 0 4h11a2 2 0 1 0 0-4h-11ZM58 46.5a6.2 6.2 0 1 0 0 12.4 6.2 6.2 0 0 0 0-12.4Zm-10.5 23.2c0-4.4 4.7-7.7 10.5-7.7s10.5 3.3 10.5 7.7c0 1.4-1.1 2.3-2.5 2.3H50c-1.4 0-2.5-.9-2.5-2.3Zm3.5 6.8a1.9 1.9 0 1 0 0 3.8h14a1.9 1.9 0 1 0 0-3.8H51Z"
        />
      </g>

      {/* Dây đeo cổ uốn mềm + vệt đung đưa + bong bóng chào cười thân thiện bên phải */}
      <g stroke="currentColor" strokeOpacity="0.48" strokeWidth="2.8">
        {/* Móc và dây đeo thẻ */}
        <path d="M50.5 30.5c-2.2-7.5-4.4-13.5-8.8-18.5" strokeWidth="2.4" />
        <path d="M59 29.5c1.6-7.5 3.6-13.5 7.6-18.5" strokeWidth="2.4" />
        <path d="M50.5 30.5a4.4 4.4 0 0 1 8.5-1" strokeWidth="2.4" />
        {/* Hai vệt nhỏ tạo cảm giác thẻ đang đung đưa nhẹ */}
        <path d="M22.5 68c-.6 4.2.4 8.2 2.8 11.4" strokeWidth="2.1" />
        <path d="M17.5 72c-.3 2.8.4 5.4 1.8 7.5" strokeWidth="1.9" />
        {/* Bong bóng lời chào mềm mại có mặt cười híp mắt bên phải */}
        <path d="M114 27c12.5 0 22.5 8 22.5 18s-10 18-22.5 18c-3.5 0-6.8-.6-9.8-1.8l-9.2 4 2.4-8.2C93.8 53.8 91.5 49.6 91.5 45c0-10 10-18 22.5-18Z" />
        <path d="M105.5 43.2c1-2.2 3.2-2.2 4.2 0" strokeWidth="2.3" />
        <path d="M118.3 43.2c1-2.2 3.2-2.2 4.2 0" strokeWidth="2.3" />
        <path d="M108.8 49.8c2.6 2.8 7.8 2.8 10.4 0" strokeWidth="2.3" />
      </g>
    </KhungDoodle>
  );
}

/** 7. Nhật ký / Cấu hình trống — Đồng hồ yên tĩnh & cuốn sổ mở trang trắng tinh khôi */
function DoodleNhatKy(props: DoodleSvgProps) {
  return (
    <KhungDoodle {...props}>
      {/* Đồng hồ tròn mềm khoét kim đồng hồ yên tĩnh */}
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
        fillOpacity="0.16"
        d="M47 23a23 23 0 1 0 0 46 23 23 0 0 0 0-46Zm0 9.8a2 2 0 0 0-2 2v11.4c0 .68.34 1.32.9 1.7l7.3 4.9a2 2 0 1 0 2.24-3.32L49 45.15V34.8a2 2 0 0 0-2-2Z"
      />

      {/* Nút bấm đồng hồ nhỏ + cuốn sổ nhật ký mở trang trắng + dải đánh dấu & tia lấp lánh */}
      <g stroke="currentColor" strokeOpacity="0.48" strokeWidth="2.8">
        <path d="M41.5 17.5h11M47 17.5V22" strokeWidth="2.4" />
        <path d="M29.5 23.5l-4-3.5M64.5 23.5l4-3.5" strokeWidth="2.3" />
        {/* Cuốn sổ mở 2 trang cong êm bên phải */}
        <path d="M106 50.5c-6.5-4.5-15.5-5.5-24-3.5-1.6.4-2.8 1.8-2.8 3.5v27c0 2 1.8 3.4 3.8 3 8-1.6 16.5-.5 23 3.5" />
        <path d="M106 50.5c6.5-4.5 15.5-5.5 24-3.5 1.6.4 2.8 1.8 2.8 3.5v27c0 2-1.8 3.4-3.8 3-8-1.6-16.5-.5-23 3.5" />
        <path d="M106 50.5V84" strokeWidth="2.4" />
        {/* Dải ruy-băng đánh dấu trang cân giữa gáy sổ */}
        <path d="M102 82.8v11l4-2.8 4 2.8v-11" strokeWidth="2.2" />
        {/* 2 nét trang trống nhẹ bên phải */}
        <path d="M113 58c4.2-.8 8.2-.8 11.8 0M113 66c3.8-.7 7.4-.7 10.6 0" strokeWidth="2.1" />
        {/* Tia sáng yên tĩnh trên đầu cuốn sổ */}
        <path d="M97 27h5.2M99.6 24.4v5.2" strokeWidth="2.1" />
        <path d="M123 32h4M125 30v4" strokeWidth="1.9" />
      </g>
    </KhungDoodle>
  );
}

export function EmptyStateDoodle({
  loai,
  className,
}: {
  loai: LoaiDoodleEmptyState;
  className?: string;
}) {
  switch (loai) {
    case 'tim-kiem':
      return <DoodleTimKiem className={className} />;
    case 'may-tinh':
      return <DoodleMayTinh className={className} />;
    case 'thiet-bi':
      return <DoodleThietBi className={className} />;
    case 'toa-nha':
      return <DoodleToaNha className={className} />;
    case 'bao-mat':
      return <DoodleBaoMat className={className} />;
    case 'nguoi-dung':
      return <DoodleNguoiDung className={className} />;
    case 'nhat-ky':
      return <DoodleNhatKy className={className} />;
  }
}

import Image from 'next/image';
import { cn } from '@/lib/utils';

/**
 * 30 khóa minh họa trạng thái trống chính thức của MyDNC (`nhom/ten-tep`).
 * Dùng cả nhóm + tên tệp để phân biệt rõ các hình trùng tên giữa bộ lọc (`bo-loc/*`)
 * và trạng thái dữ liệu trống (`trang-thai/*`).
 */
export type MinhHoaTrangThaiTrong =
  // 15 mẫu bộ lọc không có kết quả (nhân vật đội mũ)
  | 'bo-loc/tim-kiem'
  | 'bo-loc/tai-san'
  | 'bo-loc/may-tinh'
  | 'bo-loc/thiet-bi'
  | 'bo-loc/khoa-phong'
  | 'bo-loc/vi-tri'
  | 'bo-loc/nhan-vien'
  | 'bo-loc/dich-vu'
  | 'bo-loc/hop-dong'
  | 'bo-loc/thoi-han'
  | 'bo-loc/may-chu'
  | 'bo-loc/su-co'
  | 'bo-loc/tai-khoan'
  | 'bo-loc/phan-quyen'
  | 'bo-loc/nhat-ky'
  // 14 mẫu trạng thái chưa có dữ liệu / trạng thái hệ thống
  | 'trang-thai/tim-kiem'
  | 'trang-thai/may-tinh'
  | 'trang-thai/thiet-bi'
  | 'trang-thai/toa-nha'
  | 'trang-thai/bao-mat'
  | 'trang-thai/nguoi-dung'
  | 'trang-thai/nhat-ky'
  | 'trang-thai/hop-dong'
  | 'trang-thai/thoi-han'
  | 'trang-thai/email-nhac'
  | 'trang-thai/zabbix-on-dinh'
  | 'trang-thai/zabbix-tam-dung'
  | 'trang-thai/zabbix-chua-ket-noi'
  | 'trang-thai/cau-hinh'
  // 1 mẫu bổ sung
  | 'bo-sung/the-nhan-vien';

/** Tất cả 60 tệp SVG (30 cặp Sáng/Tối) đều có tỷ lệ chuẩn viewBox 200 × 132 */
const SVG_NATURAL_WIDTH = 200;
const SVG_NATURAL_HEIGHT = 132;

export function layDuongDanMinhHoa(khoa: MinhHoaTrangThaiTrong): {
  light: string;
  dark: string;
} {
  const [nhom, tenTep] = khoa.split('/') as [string, string];
  return {
    light: `/brand/minh-hoa/${nhom}/light/${tenTep}.svg`,
    dark: `/brand/minh-hoa/${nhom}/dark/${tenTep}.svg`,
  };
}

/**
 * Hiển thị bộ 30 minh họa vector SVG MyDNC cho trạng thái trống.
 * Tự chuyển bản Sáng/Tối tức thì 0ms qua `.mac-theme-img-light` / `.mac-theme-img-dark`,
 * nền trong suốt, rộng chuẩn 144–156px (tỷ lệ 200:132), `alt=""` vì tiêu đề nằm kế bên.
 */
export function EmptyStateDoodle({
  loai,
  className,
}: {
  loai: MinhHoaTrangThaiTrong;
  className?: string;
}) {
  const { light, dark } = layDuongDanMinhHoa(loai);

  return (
    <span
      aria-hidden="true"
      data-minh-hoa={loai}
      className={cn(
        'relative inline-flex w-[144px] shrink-0 items-center justify-center select-none sm:w-[156px]',
        className,
      )}
    >
      <Image
        src={light}
        alt=""
        width={SVG_NATURAL_WIDTH}
        height={SVG_NATURAL_HEIGHT}
        unoptimized
        className="mac-theme-img-light h-auto w-full select-none object-contain"
      />
      <Image
        src={dark}
        alt=""
        width={SVG_NATURAL_WIDTH}
        height={SVG_NATURAL_HEIGHT}
        unoptimized
        className="mac-theme-img-dark h-auto w-full select-none object-contain"
      />
    </span>
  );
}

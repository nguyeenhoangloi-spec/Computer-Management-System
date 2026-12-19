import Image from 'next/image';

const NEN_DANG_NHAP_HIEN_TAI = '/background/14-pixel-yte-cntt.webp';

/**
 * Ảnh nền họa tiết lưới chấm + biểu tượng pixel Y tế & CNTT cho trang Đăng nhập (chỉ dùng giao diện Sáng).
 * Hoàn toàn tĩnh, thuần trang trí (aria-hidden, alt rỗng) và không cản thao tác.
 */
export function NenHoaTietCntt() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      <Image
        src={NEN_DANG_NHAP_HIEN_TAI}
        alt=""
        fill
        preload
        sizes="100vw"
        draggable={false}
        className="object-cover object-center"
      />
    </div>
  );
}

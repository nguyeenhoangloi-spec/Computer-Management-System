import Image from 'next/image';

/**
 * Ảnh nền trang Đăng nhập (chỉ dùng giao diện Sáng).
 * Hoàn toàn tĩnh, thuần trang trí (aria-hidden, alt rỗng) và không cản thao tác.
 */
export function NenHoaTietCntt() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      <Image
        src="/brand/nen-dang-nhap.webp"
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

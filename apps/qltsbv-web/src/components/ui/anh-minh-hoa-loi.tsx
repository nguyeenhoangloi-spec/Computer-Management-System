'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import { cn } from '@/lib/utils';

export type LoaiAnhMinhHoaLoi = 'mat-ket-noi' | 'loi-tai-du-lieu';

interface CauHinhAnhMinhHoa {
  url: string;
  storageKey: string;
  width: number;
  height: number;
}

const CAU_HINH_ANH: Record<LoaiAnhMinhHoaLoi, CauHinhAnhMinhHoa> = {
  'mat-ket-noi': {
    url: '/brand/minh-hoa/mat-ket-noi-may-chu.svg',
    storageKey: 'qltsbv-offline-art-v2:mat-ket-noi',
    width: 960,
    height: 330,
  },
  'loi-tai-du-lieu': {
    url: '/brand/minh-hoa/loi-tai-du-lieu.svg',
    storageKey: 'qltsbv-offline-art-v2:loi-tai-du-lieu',
    width: 540,
    height: 312,
  },
};

const TAT_CA_LOAI: ReadonlyArray<LoaiAnhMinhHoaLoi> = ['mat-ket-noi', 'loi-tai-du-lieu'];

const boNhoCache: Partial<Record<LoaiAnhMinhHoaLoi, string>> = {};
const listeners = new Set<() => void>();
let dangLamAm = false;
let daLamAmXong = false;

function thongBaoCapNhat() {
  for (const fn of listeners) {
    fn();
  }
}

function dangKyCapNhat(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function docNguonAnhClient(loai: LoaiAnhMinhHoaLoi): string {
  const tuRam = boNhoCache[loai];
  if (tuRam) return tuRam;

  const cfg = CAU_HINH_ANH[loai];
  if (typeof window !== 'undefined') {
    try {
      const luuSan = window.localStorage.getItem(cfg.storageKey);
      if (luuSan && luuSan.startsWith('data:image/')) {
        boNhoCache[loai] = luuSan;
        return luuSan;
      }
    } catch {
      // Bo qua neu trinh duyet chan localStorage
    }
  }
  return cfg.url;
}

function chuyenBlobSangDataUrl(blob: Blob): Promise<string | null> {
  return new Promise((resolve) => {
    if (typeof FileReader === 'undefined') {
      resolve(null);
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      resolve(typeof reader.result === 'string' && reader.result.startsWith('data:image/') ? reader.result : null);
    };
    reader.onerror = () => resolve(null);
    reader.readAsDataURL(blob);
  });
}

/**
 * Chủ động lưu sẵn 2 ảnh minh họa lỗi (SVG thuần ~11 KB) vào bộ nhớ + localStorage lúc đang có mạng.
 * Nhờ đó khi máy chủ khởi động lại hoặc mạng nội bộ bị ngắt, màn hình lỗi vẫn hiển thị
 * đúng ảnh SVG gốc mà không bao giờ gọi mạng thất bại hay hiện khung ảnh vỡ.
 */
export async function lamAmAnhMinhHoaLoi(epTaiLai = false): Promise<void> {
  if (typeof window === 'undefined' || typeof fetch !== 'function') return;
  if (dangLamAm) return;
  if (daLamAmXong && !epTaiLai) return;

  dangLamAm = true;
  let tatCaThanhCong = true;
  try {
    await Promise.all(
      TAT_CA_LOAI.map(async (loai) => {
        const cfg = CAU_HINH_ANH[loai];
        try {
          const res = await fetch(cfg.url, { cache: 'no-cache' });
          const contentType = res.headers.get('content-type') ?? '';
          if (!res.ok || !contentType.startsWith('image/')) {
            tatCaThanhCong = false;
            return;
          }
          const blob = await res.blob();
          const dataUrl = await chuyenBlobSangDataUrl(blob);
          if (!dataUrl) {
            tatCaThanhCong = false;
            return;
          }
          const cu = boNhoCache[loai];
          boNhoCache[loai] = dataUrl;
          try {
            window.localStorage.setItem(cfg.storageKey, dataUrl);
          } catch {
            // Bo qua neu localStorage day hoac bi chan
          }
          if (cu !== dataUrl) {
            thongBaoCapNhat();
          }
        } catch {
          tatCaThanhCong = false;
        }
      }),
    );
    if (tatCaThanhCong) {
      daLamAmXong = true;
    }
  } finally {
    dangLamAm = false;
  }
}

/** Minh họa vector dự phòng khi mở trình duyệt mới hoàn toàn trong lúc đã mất kết nối */
function SvgDuPhongMatKetNoi({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 320 110"
      width={296}
      height={102}
      fill="none"
      aria-hidden="true"
      className={cn('mx-auto block h-auto w-full max-w-[296px] select-none', className)}
    >
      {/* Màn hình trạm làm việc */}
      <rect
        x="16"
        y="16"
        width="88"
        height="60"
        rx="10"
        fill="var(--bg-subtle)"
        stroke="currentColor"
        strokeOpacity="0.28"
        strokeWidth="2.5"
      />
      <rect x="26" y="26" width="68" height="36" rx="5" fill="var(--primary-soft)" />
      <path
        d="M48 76v12m24-12v12M38 88h44"
        stroke="currentColor"
        strokeOpacity="0.38"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      {/* Dây mạng bị ngắt ở giữa */}
      <path
        d="M104 64c16 0 22 10 34 10h8"
        stroke="var(--primary)"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <rect x="146" y="66" width="12" height="16" rx="3" fill="var(--primary)" fillOpacity="0.22" stroke="var(--primary)" strokeWidth="2" />
      <rect x="172" y="66" width="12" height="16" rx="3" fill="var(--bg-subtle)" stroke="currentColor" strokeOpacity="0.38" strokeWidth="2" />
      <path
        d="M184 74h10c12 0 18-10 28-10"
        stroke="var(--primary)"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      {/* 3 tia cảnh báo ngắt kết nối */}
      <path
        d="M165 44v10m-11-6 6 8m16-8-6 8"
        stroke="var(--error)"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      {/* Cụm máy chủ */}
      <rect
        x="222"
        y="30"
        width="82"
        height="24"
        rx="7"
        fill="var(--bg-subtle)"
        stroke="currentColor"
        strokeOpacity="0.28"
        strokeWidth="2.5"
      />
      <rect
        x="222"
        y="60"
        width="82"
        height="24"
        rx="7"
        fill="var(--bg-subtle)"
        stroke="currentColor"
        strokeOpacity="0.28"
        strokeWidth="2.5"
      />
      <circle cx="288" cy="42" r="3.5" fill="var(--primary)" />
      <circle cx="288" cy="72" r="3.5" fill="var(--primary)" />
      <path
        d="M236 42h24m-24 30h24"
        stroke="currentColor"
        strokeOpacity="0.32"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function SvgDuPhongLoiTaiDuLieu({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 180 104"
      width={96}
      height={56}
      fill="none"
      aria-hidden="true"
      className={cn('block h-auto w-[76px] shrink-0 select-none sm:w-[96px]', className)}
    >
      <rect
        x="14"
        y="14"
        width="104"
        height="68"
        rx="10"
        fill="var(--bg-canvas)"
        stroke="currentColor"
        strokeOpacity="0.24"
        strokeWidth="2.5"
      />
      <rect x="24" y="24" width="84" height="44" rx="5" fill="var(--primary-soft)" />
      <rect
        x="68"
        y="34"
        width="86"
        height="58"
        rx="9"
        fill="var(--bg-canvas)"
        stroke="currentColor"
        strokeOpacity="0.28"
        strokeWidth="2.5"
      />
      <path
        d="M84 52h54M84 64h40M84 76h26"
        stroke="var(--primary)"
        strokeOpacity="0.65"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path
        d="M158 14l-5 10m14-2-9 6m11 6-10 1"
        stroke="var(--error)"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function AnhMinhHoaLoi({
  loai,
  className,
}: {
  loai: LoaiAnhMinhHoaLoi;
  className?: string;
}) {
  const cfg = CAU_HINH_ANH[loai];
  const src = useSyncExternalStore(
    dangKyCapNhat,
    () => docNguonAnhClient(loai),
    () => cfg.url,
  );
  const [srcBiLoi, setSrcBiLoi] = useState<string | null>(null);
  const dangLoiAnh = srcBiLoi === src;

  useEffect(() => {
    if (!dangLoiAnh) return;
    const khiCoMang = () => {
      void lamAmAnhMinhHoaLoi(true);
    };
    window.addEventListener('online', khiCoMang);
    return () => {
      window.removeEventListener('online', khiCoMang);
    };
  }, [dangLoiAnh]);

  if (dangLoiAnh) {
    return loai === 'mat-ket-noi' ? (
      <SvgDuPhongMatKetNoi className={className} />
    ) : (
      <SvgDuPhongLoiTaiDuLieu className={className} />
    );
  }

  return (
    /* eslint-disable-next-line @next/next/no-img-element */
    <img
      src={src}
      alt=""
      width={cfg.width}
      height={cfg.height}
      decoding="sync"
      onError={() => setSrcBiLoi(src)}
      className={cn('select-none object-contain', className)}
    />
  );
}

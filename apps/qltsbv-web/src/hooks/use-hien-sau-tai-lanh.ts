'use client';

import { useEffect, useState } from 'react';

const REVEAL_WINDOW_MS = 220;

/**
 * Chỉ bật hiệu ứng hòa tan `.mac-content-reveal` đúng 1 nhịp (160ms) khi dữ liệu thật sự đi qua trạng thái tải lạnh
 * (`isLoading === true` → `false`), rồi tự tắt sau khi hoàn tất để không bao giờ phát lại khi chuyển tab con,
 * đẩy màn `MacViewStack`, đổi bộ lọc hay đổi kích thước khung nhìn về sau.
 */
export function useHienSauTaiLanh(
  isLoading: boolean,
  resetKey: string | number | null = 'default',
): boolean {
  const [daTaiLanhKey, setDaTaiLanhKey] = useState<string | number | null>(null);
  const [daKetThucKey, setDaKetThucKey] = useState<string | number | null>(null);

  if (resetKey !== null && isLoading && daTaiLanhKey !== resetKey) {
    setDaTaiLanhKey(resetKey);
    if (daKetThucKey === resetKey) {
      setDaKetThucKey(null);
    }
  } else if (resetKey === null && (daTaiLanhKey !== null || daKetThucKey !== null)) {
    setDaTaiLanhKey(null);
    setDaKetThucKey(null);
  }

  const dangCanReveal =
    resetKey !== null && !isLoading && daTaiLanhKey === resetKey && daKetThucKey !== resetKey;

  useEffect(() => {
    if (!dangCanReveal || resetKey === null) return;
    const timer = window.setTimeout(() => {
      setDaKetThucKey(resetKey);
    }, REVEAL_WINDOW_MS);
    return () => window.clearTimeout(timer);
  }, [dangCanReveal, resetKey]);

  return dangCanReveal;
}

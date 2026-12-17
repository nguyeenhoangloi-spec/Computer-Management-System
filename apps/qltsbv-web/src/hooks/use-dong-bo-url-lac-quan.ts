'use client';

import { useCallback, useState } from 'react';

/**
 * Đồng bộ trạng thái lạc quan (0ms) với `useSearchParams()` bất đồng bộ của Next.js:
 * - Khi người dùng bấm chuyển tab / chế độ liên tiếp nhanh, mọi giá trị kỳ vọng được đẩy vào hàng đợi echo.
 * - Khi `useSearchParams()` trả về echo cũ từ thao tác trước đó, hàng đợi tự cắt bỏ mà KHÔNG kéo ngược UI (0 giật 1 frame).
 * - Khi URL đổi do Back/Forward trình duyệt hoặc link ngoài (không có trong hàng đợi), state tự đồng bộ tức thì theo URL.
 */
export function useDongBoUrlLacQuan<T extends string>(
  giaTriTuUrl: T,
): [T, (giaTriMoi: T) => void] {
  const [state, setState] = useState<{
    value: T;
    prevUrl: T;
    pending: T[];
  }>({
    value: giaTriTuUrl,
    prevUrl: giaTriTuUrl,
    pending: [],
  });

  if (state.prevUrl !== giaTriTuUrl) {
    const matchIdx = state.pending.indexOf(giaTriTuUrl);
    if (matchIdx !== -1) {
      // Echo từ pushState/replaceState nội bộ: xóa đến mốc khớp và giữ nguyên giá trị mới nhất người dùng đã chọn
      setState({
        value: state.value,
        prevUrl: giaTriTuUrl,
        pending: state.pending.slice(matchIdx + 1),
      });
    } else {
      // Thay đổi thật sự từ bên ngoài (Back/Forward trình duyệt hoặc điều hướng mới)
      setState({
        value: giaTriTuUrl,
        prevUrl: giaTriTuUrl,
        pending: [],
      });
    }
  }

  const datGiaTriLacQuan = useCallback((giaTriMoi: T) => {
    setState((prev) => {
      if (prev.value === giaTriMoi) return prev;
      return {
        value: giaTriMoi,
        prevUrl: prev.prevUrl,
        pending: [...prev.pending.slice(-7), giaTriMoi],
      };
    });
  }, []);

  return [state.value, datGiaTriLacQuan];
}

/**
 * Hàng đợi chống echo cho component có nhiều tham số URL gộp thành 1 khóa chuỗi (ví dụ Sơ đồ 2D / Mô hình 3D).
 * Trả về `laThayDoiNgoai`: `true` đúng một lần render khi `urlKey` đổi do Back/Forward hoặc link ngoài,
 * và `dangKyUrlKyVong(expectedKey)` để gọi ngay trước `pushState`/`replaceState`.
 */
export function useHangDoiEchoUrl(urlKey: string): {
  laThayDoiNgoai: boolean;
  dangKyUrlKyVong: (expectedKey: string) => void;
} {
  const [guard, setGuard] = useState<{
    prevUrlKey: string;
    pending: string[];
  }>({
    prevUrlKey: urlKey,
    pending: [],
  });

  let laThayDoiNgoai = false;
  if (guard.prevUrlKey !== urlKey) {
    const matchIdx = guard.pending.indexOf(urlKey);
    if (matchIdx !== -1) {
      setGuard({
        prevUrlKey: urlKey,
        pending: guard.pending.slice(matchIdx + 1),
      });
    } else {
      laThayDoiNgoai = true;
      setGuard({
        prevUrlKey: urlKey,
        pending: [],
      });
    }
  }

  const dangKyUrlKyVong = useCallback((expectedKey: string) => {
    setGuard((prev) => {
      if (prev.prevUrlKey === expectedKey && prev.pending.length === 0) return prev;
      return {
        prevUrlKey: prev.prevUrlKey,
        pending: [...prev.pending.slice(-7), expectedKey],
      };
    });
  }, []);

  return { laThayDoiNgoai, dangKyUrlKyVong };
}

'use client';

import { useEffect, useRef } from 'react';

const SU_KIEN_TIM_KIEM_OMNI = 'qltsbv:omni-search';
const HAN_CHO_OMNI_MS = 8_000;

interface ChiTietTimKiemOmni {
  duongDan: string;
  tuKhoa: string;
}

let pendingOmniQuery: (ChiTietTimKiemOmni & { at: number }) | null = null;

/**
 * Phát sự kiện tìm kiếm nhanh xuyên phân hệ từ Command Palette (`Ctrl+K`) / Tìm kiếm toàn cục Mobile.
 * Kết hợp cả bộ đệm một lần (`pendingOmniQuery`) cho điều hướng sang trang chưa mount
 * lẫn `CustomEvent` tức thì khi người dùng đang đứng sẵn tại phân hệ đích.
 */
export function phatSuKienTimKiemOmni(duongDan: string, tuKhoa: string): void {
  if (typeof window === 'undefined') return;
  pendingOmniQuery = { duongDan, tuKhoa, at: Date.now() };
  window.dispatchEvent(
    new CustomEvent<ChiTietTimKiemOmni>(SU_KIEN_TIM_KIEM_OMNI, {
      detail: { duongDan, tuKhoa },
    }),
  );
}

/**
 * Đồng bộ từ khóa `?timKiem=...` khi điều hướng từ `Ctrl+K` tới các trang danh sách
 * mà không gây lệch Hydration SSR hoặc buộc bọc thêm `<Suspense>`.
 */
export function useNhanTimKiemOmni(
  duongDan: string,
  onNhanTuKhoa: (tuKhoa: string) => void,
  options?: { docQueryLucMount?: boolean },
): void {
  const callbackRef = useRef(onNhanTuKhoa);
  useEffect(() => {
    callbackRef.current = onNhanTuKhoa;
  });

  const docLucMount = options?.docQueryLucMount ?? true;

  useEffect(() => {
    if (typeof window === 'undefined') return;

    if (
      pendingOmniQuery &&
      pendingOmniQuery.duongDan === duongDan &&
      Date.now() - pendingOmniQuery.at <= HAN_CHO_OMNI_MS
    ) {
      const qPending = pendingOmniQuery.tuKhoa.trim();
      pendingOmniQuery = null;
      if (qPending) {
        callbackRef.current(qPending);
      }
    } else if (docLucMount) {
      const q = new URLSearchParams(window.location.search).get('timKiem')?.trim() ?? '';
      if (q) {
        callbackRef.current(q);
      }
    }

    const xuLySuKien = (ev: Event) => {
      const detail = (ev as CustomEvent<ChiTietTimKiemOmni>).detail;
      if (!detail || detail.duongDan !== duongDan) return;
      if (pendingOmniQuery?.duongDan === duongDan) {
        pendingOmniQuery = null;
      }
      callbackRef.current(detail.tuKhoa);
    };

    window.addEventListener(SU_KIEN_TIM_KIEM_OMNI, xuLySuKien);
    return () => {
      window.removeEventListener(SU_KIEN_TIM_KIEM_OMNI, xuLySuKien);
    };
  }, [docLucMount, duongDan]);
}

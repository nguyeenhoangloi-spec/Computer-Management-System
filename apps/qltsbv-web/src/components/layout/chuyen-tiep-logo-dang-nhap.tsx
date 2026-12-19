'use client';

import { useQueryClient } from '@tanstack/react-query';
import { usePathname } from 'next/navigation';
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useSyncExternalStore,
} from 'react';
import { toast } from 'sonner';
import {
  dangKyChuyenTiepDangNhap,
  ketThucChuyenTiepDangNhap,
  laySnapshotChuyenTiepServer,
  layTrangThaiChuyenTiepDangNhap,
  type ToaDoLogoXuatPhat,
} from '@/lib/chuyen-tiep-dang-nhap';

const LOGO_STAGE_SIZE = 48;
const MIN_CENTER_DWELL_MS = 160;
const MIN_REDUCED_DWELL_MS = 80;
const QUIET_SETTLE_MS = 50;
const MAX_WAIT_DATA_MS = 2200;
const MAX_WAIT_ANCHOR_MS = 3500;
const EASE_GLIDE_FALLBACK = 'cubic-bezier(0.23, 1, 0.32, 1)';
const EASE_OUT_FALLBACK = 'cubic-bezier(0.23, 1, 0.32, 1)';

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

function nenGiamChuyenDong(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  return (
    document.documentElement.dataset.uiLevel === '0' ||
    (typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  );
}

function docThoiLuongCss(tenBien: string, macDinhMs: number): number {
  if (typeof window === 'undefined') return macDinhMs;
  const raw = getComputedStyle(document.documentElement).getPropertyValue(tenBien).trim();
  const parsed = Number.parseFloat(raw);
  if (!Number.isFinite(parsed) || parsed <= 0) return macDinhMs;
  if (raw.endsWith('ms')) return parsed;
  if (raw.endsWith('s')) return parsed * 1000;
  return parsed;
}

function docEasingCss(tenBien: string, macDinh: string): string {
  if (typeof window === 'undefined') return macDinh;
  const raw = getComputedStyle(document.documentElement).getPropertyValue(tenBien).trim();
  return raw || macDinh;
}

function tinhTamManHinh(): { x: number; y: number } {
  return {
    x: window.innerWidth / 2 - LOGO_STAGE_SIZE / 2,
    y: window.innerHeight / 2 - LOGO_STAGE_SIZE / 2,
  };
}

function PhienChuyenTiepLogo({
  phienId,
  originRect,
  loiChaoMung,
}: {
  phienId: number;
  originRect: ToaDoLogoXuatPhat | null;
  loiChaoMung: string | null;
}) {
  const pathname = usePathname();
  const queryClient = useQueryClient();

  const backdropRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLSpanElement | null>(null);
  const logoNodeRef = useRef<HTMLDivElement | null>(null);

  const startTimeRef = useRef<number>(0);
  const daBayRef = useRef(false);
  const daBanToastRef = useRef(false);
  const enterAnimRef = useRef<Animation | null>(null);
  const flightAnimRef = useRef<Animation | null>(null);
  const settleTimerRef = useRef<number | null>(null);
  const enterRafRef = useRef<number | null>(null);
  const launchRafRef = useRef<number | null>(null);
  const unmountedRef = useRef(false);

  const phatToastChaoMung = useCallback(() => {
    if (daBanToastRef.current || !loiChaoMung) return;
    daBanToastRef.current = true;
    toast.success(loiChaoMung);
  }, [loiChaoMung]);

  // Pha 1: Khởi đặt logo tại tọa độ gốc ngay trước frame đầu, sau đó lướt mượt về chính giữa màn hình
  useIsomorphicLayoutEffect(() => {
    unmountedRef.current = false;
    startTimeRef.current = performance.now();
    document.documentElement.dataset.logoHandoff = 'active';

    const el = logoNodeRef.current;
    if (!el) return;

    const { x: centerX, y: centerY } = tinhTamManHinh();
    const centerTransform = `translate3d(${centerX}px, ${centerY}px, 0) scale(1)`;
    const giamChuyenDong = nenGiamChuyenDong();

    if (!giamChuyenDong && originRect && originRect.width > 0) {
      const originScale = originRect.width / LOGO_STAGE_SIZE;
      const originX = originRect.left + originRect.width / 2 - LOGO_STAGE_SIZE / 2;
      const originY = originRect.top + originRect.height / 2 - LOGO_STAGE_SIZE / 2;
      const originTransform = `translate3d(${originX}px, ${originY}px, 0) scale(${originScale})`;

      el.style.transform = originTransform;
      const enterDuration = docThoiLuongCss('--duration-launch-enter', 240);
      const easeGlide = docEasingCss('--ease-exit-mid', EASE_GLIDE_FALLBACK);

      // Chờ đúng 1 nhịp rAF để đồng bộ khung hình GPU sau commit khởi tạo, tránh rơi frame đầu
      enterRafRef.current = requestAnimationFrame(() => {
        enterRafRef.current = null;
        if (unmountedRef.current || daBayRef.current || !logoNodeRef.current) return;
        const anim = logoNodeRef.current.animate(
          [{ transform: originTransform }, { transform: centerTransform }],
          {
            duration: enterDuration,
            easing: easeGlide,
            fill: 'forwards',
          },
        );
        enterAnimRef.current = anim;
        if (ringRef.current) {
          ringRef.current.dataset.visible = 'true';
        }
        void anim.finished
          .then(() => {
            if (unmountedRef.current || daBayRef.current || !logoNodeRef.current) return;
            logoNodeRef.current.style.transform = centerTransform;
            anim.cancel();
            enterAnimRef.current = null;
          })
          .catch(() => {
            // Bị hủy khi chuyển pha sớm hoặc unmount — an toàn bỏ qua
          });
      });
    } else {
      el.style.transform = centerTransform;
      const fadeDuration = docThoiLuongCss('--duration-reduced-in', 140);
      const easeOut = docEasingCss('--ease-out', EASE_OUT_FALLBACK);
      const anim = el.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: fadeDuration,
        easing: easeOut,
      });
      enterAnimRef.current = anim;
      enterRafRef.current = requestAnimationFrame(() => {
        enterRafRef.current = null;
        if (ringRef.current && !unmountedRef.current && !daBayRef.current) {
          ringRef.current.dataset.visible = 'true';
        }
      });
    }

    const onResizeLoading = () => {
      if (daBayRef.current || !logoNodeRef.current) return;
      enterAnimRef.current?.cancel();
      enterAnimRef.current = null;
      const { x, y } = tinhTamManHinh();
      logoNodeRef.current.style.transform = `translate3d(${x}px, ${y}px, 0) scale(1)`;
    };
    window.addEventListener('resize', onResizeLoading, { passive: true });

    return () => {
      unmountedRef.current = true;
      if (enterRafRef.current !== null) {
        cancelAnimationFrame(enterRafRef.current);
        enterRafRef.current = null;
      }
      if (launchRafRef.current !== null) {
        cancelAnimationFrame(launchRafRef.current);
        launchRafRef.current = null;
      }
      window.removeEventListener('resize', onResizeLoading);
      if (settleTimerRef.current !== null) {
        window.clearTimeout(settleTimerRef.current);
        settleTimerRef.current = null;
      }
      enterAnimRef.current?.cancel();
      flightAnimRef.current?.cancel();
      delete document.documentElement.dataset.logoHandoff;
    };
  }, [originRect]);

  // Pha 2: Khởi chạy đường bay 100% GPU compositor (0 React re-render, 0 toast giữa đường bay)
  const khoiChayDuongBay = useCallback(() => {
    if (daBayRef.current || unmountedRef.current) return;
    daBayRef.current = true;

    if (settleTimerRef.current !== null) {
      window.clearTimeout(settleTimerRef.current);
      settleTimerRef.current = null;
    }
    if (enterRafRef.current !== null) {
      cancelAnimationFrame(enterRafRef.current);
      enterRafRef.current = null;
    }

    const el = logoNodeRef.current;
    const anchor = document.querySelector<HTMLElement>('[data-logo-anchor="topbar"]');
    // Đọc toàn bộ layout geometry TRƯỚC khi ghi bất kỳ thuộc tính DOM nào (0 layout thrashing)
    const targetRect = anchor?.getBoundingClientRect() ?? null;
    const coNeoHopLe = Boolean(targetRect && targetRect.width > 0 && targetRect.height > 0);
    const giamChuyenDong = nenGiamChuyenDong();
    const handoffDuration = docThoiLuongCss('--duration-launch-handoff', 300);
    const fadeDuration = docThoiLuongCss('--duration-reduced-in', 140);
    const easeGlide = docEasingCss('--ease-exit-mid', EASE_GLIDE_FALLBACK);
    const easeOut = docEasingCss('--ease-out', EASE_OUT_FALLBACK);

    let startTransform = el?.style.transform ?? '';
    if (el && enterAnimRef.current) {
      const computed = getComputedStyle(el).transform;
      if (computed && computed !== 'none') {
        startTransform = computed;
      }
      enterAnimRef.current.cancel();
      enterAnimRef.current = null;
    }
    if (!startTransform) {
      const { x, y } = tinhTamManHinh();
      startTransform = `translate3d(${x}px, ${y}px, 0) scale(1)`;
    }
    if (el) {
      el.style.transform = startTransform;
    }

    const hoanTat = () => {
      if (unmountedRef.current) return;
      flightAnimRef.current?.cancel();
      flightAnimRef.current = null;
      ketThucChuyenTiepDangNhap(phienId);
      // Bắn thông báo chào mừng ngay sau khi hạ cánh để đường bay không bao giờ bị khựng vì blur toast
      phatToastChaoMung();
    };

    // Chuyển pha trực tiếp trên DOM ref (0 React re-render ngay thời điểm cất cánh)
    if (ringRef.current) {
      ringRef.current.dataset.visible = 'false';
    }
    if (stageRef.current) {
      stageRef.current.dataset.phase = 'flying';
      stageRef.current.setAttribute('aria-hidden', 'true');
      stageRef.current.removeAttribute('role');
      stageRef.current.removeAttribute('aria-live');
      stageRef.current.removeAttribute('aria-label');
    }
    if (backdropRef.current) {
      backdropRef.current.dataset.phase = 'flying';
    }

    if (!el || giamChuyenDong || !coNeoHopLe || !targetRect) {
      delete document.documentElement.dataset.logoHandoff;
      if (!el) {
        hoanTat();
        return;
      }
      const fadeAnim = el.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: fadeDuration,
        easing: easeOut,
        fill: 'forwards',
      });
      flightAnimRef.current = fadeAnim;
      void fadeAnim.finished.then(hoanTat).catch(hoanTat);
      return;
    }

    const targetScale = targetRect.width / LOGO_STAGE_SIZE;
    const targetX = targetRect.left + targetRect.width / 2 - LOGO_STAGE_SIZE / 2;
    const targetY = targetRect.top + targetRect.height / 2 - LOGO_STAGE_SIZE / 2;
    const endTransform = `translate3d(${targetX}px, ${targetY}px, 0) scale(${targetScale})`;

    const onResizeFlight = () => {
      window.removeEventListener('resize', onResizeFlight);
      hoanTat();
    };
    window.addEventListener('resize', onResizeFlight, { passive: true });

    // Đồng bộ khóa vsync 1 frame rAF để nền mờ tan và logo bay khởi động cùng 1 nhịp compositor
    launchRafRef.current = requestAnimationFrame(() => {
      launchRafRef.current = null;
      if (unmountedRef.current || !logoNodeRef.current) {
        window.removeEventListener('resize', onResizeFlight);
        return;
      }
      const flightAnim = logoNodeRef.current.animate(
        [{ transform: startTransform }, { transform: endTransform }],
        {
          duration: handoffDuration,
          easing: easeGlide,
          fill: 'forwards',
        },
      );
      flightAnimRef.current = flightAnim;

      void flightAnim.finished
        .then(() => {
          window.removeEventListener('resize', onResizeFlight);
          hoanTat();
        })
        .catch(() => {
          window.removeEventListener('resize', onResizeFlight);
        });
    });
  }, [phatToastChaoMung, phienId]);

  // Theo dõi sẵn sàng dữ liệu + neo Top Bar (không chặn request, chờ canvas 3D ổn định trước khi bay)
  useEffect(() => {
    if (daBayRef.current) return;

    const giamChuyenDong = nenGiamChuyenDong();
    const minDwell = giamChuyenDong ? MIN_REDUCED_DWELL_MS : MIN_CENTER_DWELL_MS;

    const lenLichBaySauKhiVe = () => {
      if (daBayRef.current || unmountedRef.current) return;
      if (settleTimerRef.current !== null) return;
      settleTimerRef.current = window.setTimeout(() => {
        settleTimerRef.current = null;
        if (daBayRef.current || unmountedRef.current) return;
        const elapsed = performance.now() - startTimeRef.current;
        if (queryClient.isFetching() > 0 && elapsed < MAX_WAIT_DATA_MS) {
          return;
        }
        // Chờ 2 khung hình sạch sau khi dữ liệu & canvas 3D đã render xong hẳn
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            khoiChayDuongBay();
          });
        });
      }, QUIET_SETTLE_MS);
    };

    const kiemTraSanSang = () => {
      if (daBayRef.current || unmountedRef.current) return;

      const daRoiTrangDangNhap = Boolean(pathname && !pathname.startsWith('/dang-nhap'));
      const elapsed = performance.now() - startTimeRef.current;

      if (elapsed >= MAX_WAIT_ANCHOR_MS) {
        khoiChayDuongBay();
        return;
      }

      if (!daRoiTrangDangNhap) return;

      const anchor = document.querySelector<HTMLElement>('[data-logo-anchor="topbar"]');
      const rect = anchor?.getBoundingClientRect();
      const coNeo = Boolean(rect && rect.width > 0 && rect.height > 0);
      if (!coNeo) return;

      if (elapsed < minDwell) return;

      if (queryClient.isFetching() === 0 || elapsed >= MAX_WAIT_DATA_MS) {
        lenLichBaySauKhiVe();
      } else if (settleTimerRef.current !== null) {
        window.clearTimeout(settleTimerRef.current);
        settleTimerRef.current = null;
      }
    };

    const unsubscribeCache = queryClient.getQueryCache().subscribe(() => {
      kiemTraSanSang();
    });

    const pollInterval = window.setInterval(kiemTraSanSang, 60);
    const minDwellTimer = window.setTimeout(kiemTraSanSang, minDwell + 10);
    const maxDataTimer = window.setTimeout(kiemTraSanSang, MAX_WAIT_DATA_MS + 10);
    const maxAnchorTimer = window.setTimeout(khoiChayDuongBay, MAX_WAIT_ANCHOR_MS);

    kiemTraSanSang();

    return () => {
      unsubscribeCache();
      window.clearInterval(pollInterval);
      window.clearTimeout(minDwellTimer);
      window.clearTimeout(maxDataTimer);
      window.clearTimeout(maxAnchorTimer);
    };
  }, [pathname, queryClient, khoiChayDuongBay]);

  return (
    <>
      <div
        ref={backdropRef}
        aria-hidden="true"
        data-launch-backdrop="true"
        data-phase="loading"
        className="mac-launch-backdrop"
      />
      <div
        ref={stageRef}
        role="status"
        aria-live="polite"
        aria-label="Đang tải dữ liệu hệ thống"
        data-launch-stage="true"
        data-phase="loading"
        className="mac-launch-logo-layer"
      >
        <div ref={logoNodeRef} data-launch-logo="true" className="mac-launch-logo-node">
          <span
            ref={ringRef}
            aria-hidden="true"
            data-visible="false"
            className="mac-launch-ring"
          >
            <svg viewBox="0 0 60 60" fill="none" className="mac-launch-ring-svg">
              <circle
                cx="30"
                cy="30"
                r="28.5"
                stroke="currentColor"
                strokeWidth="1.25"
                className="text-[var(--text-primary)] opacity-[0.07]"
              />
              <circle
                cx="30"
                cy="30"
                r="28.5"
                stroke="var(--primary)"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeDasharray="42 140"
                className="opacity-55"
              />
            </svg>
          </span>

          <span className="relative inline-flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full shadow-[var(--shadow-subtle)]">
            {/* Dùng <img> đồng bộ với /brand/logo-bvdnc.png đã nạp sẵn từ màn Đăng nhập để hiển thị tức thì 0ms */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/logo-bvdnc.png"
              alt=""
              width={48}
              height={48}
              decoding="sync"
              className="h-full w-full object-contain"
            />
          </span>
        </div>
      </div>
    </>
  );
}

/**
 * Lớp chuyển tiếp logo bệnh viện sau khi đăng nhập thành công:
 * đặt một lần tại `<Providers>` để duy trì liền mạch qua bước chuyển route `/dang-nhap` → trang chính.
 */
export function ChuyenTiepLogoDangNhap() {
  const trangThai = useSyncExternalStore(
    dangKyChuyenTiepDangNhap,
    layTrangThaiChuyenTiepDangNhap,
    laySnapshotChuyenTiepServer,
  );

  if (!trangThai.dangHoatDong) return null;

  return (
    <PhienChuyenTiepLogo
      key={trangThai.id}
      phienId={trangThai.id}
      originRect={trangThai.originRect}
      loiChaoMung={trangThai.loiChaoMung}
    />
  );
}

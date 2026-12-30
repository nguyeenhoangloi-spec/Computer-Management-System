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
import { thongBao } from '@/lib/thong-bao';
import {
  dangKyChuyenTiepDangNhap,
  ketThucChuyenTiepDangNhap,
  laySnapshotChuyenTiepServer,
  layTrangThaiChuyenTiepDangNhap,
  type ToaDoLogoXuatPhat,
} from '@/lib/chuyen-tiep-dang-nhap';

/** Khớp 1:1 kích thước gốc LogoQltsbv size="lg" (64px) — chỉ thu xuống (≤ 1.0), tuyệt đối không phóng mờ */
const LOGO_STAGE_SIZE = 64;
/** Kích thước hiển thị khi chờ ở giữa màn hình: 64 × 0.875 = 56px (56 × 1.25 = 70px chẵn ở Windows 125%) */
const LOGO_CENTER_SCALE = 56 / LOGO_STAGE_SIZE;
/** Vòng xoay tĩnh độc lập 72×72px (bội số của 8 → tâm xoay chẵn tuyệt đối ở 100%/125%/150%/200% DPI) */
const RING_ANCHOR_SIZE = 72;
const LOGO_CENTER_OFFSET_Y = 28;
const MIN_CENTER_DWELL_MS = 520;
const MIN_REDUCED_DWELL_MS = 240;
const MAX_WAIT_DATA_MS = 2200;
const MAX_WAIT_ANCHOR_MS = 3500;
/** Chờ tối đa 3 khung hình sạch liên tiếp (dt <= 40ms) để bố cục & canvas bên dưới hoàn tất rasterize trước khi cất cánh */
const CLEAN_FRAMES_REQUIRED = 3;
const CLEAN_FRAME_BUDGET_MS = 40;
const MAX_CLEAN_WAIT_MS = 750;
/** Độ mờ nền khi chờ: đặc hoàn toàn (1) để tuyệt đối không lọt bóng mờ giao diện phía sau */
const BACKDROP_DWELL_OPACITY = 1;
const EASE_GLIDE_FALLBACK = 'cubic-bezier(0.22, 1, 0.36, 1)';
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

function lamTronLuoiVatLy(giaTri: number): number {
  const dpr = window.devicePixelRatio || 1;
  return Math.round(giaTri * dpr) / dpr;
}

/**
 * Tính tọa độ tâm khung nhìn theo `clientWidth / clientHeight` (trùng tuyệt đối với `left: 50%` và flex center),
 * khớp lưới pixel vật lý theo `devicePixelRatio` để logo và vòng xoay không lệch ở mọi DPI (100%/125%/200%).
 */
function tinhTamKhungNhin(): { cx: number; cy: number } {
  const vw = document.documentElement.clientWidth || window.innerWidth;
  const vh = document.documentElement.clientHeight || window.innerHeight;
  return {
    cx: lamTronLuoiVatLy(vw / 2),
    cy: lamTronLuoiVatLy(vh / 2 - LOGO_CENTER_OFFSET_Y),
  };
}

function taoTransformLogoTam(): {
  logoTransform: string;
  ringTransform: string;
} {
  const { cx, cy } = tinhTamKhungNhin();
  return {
    logoTransform: `translate3d(${cx - LOGO_STAGE_SIZE / 2}px, ${cy - LOGO_STAGE_SIZE / 2}px, 0) scale(${LOGO_CENTER_SCALE})`,
    ringTransform: `translate3d(${cx - RING_ANCHOR_SIZE / 2}px, ${cy - RING_ANCHOR_SIZE / 2}px, 0)`,
  };
}

function huyDanhSachAnim(list: Animation[]) {
  for (const anim of list) {
    try {
      anim.cancel();
    } catch {
      // Bỏ qua nếu animation đã bị dọn
    }
  }
  list.length = 0;
}

function PhienChuyenTiepLogo({
  phienId,
  originRect,
  loiChaoMung,
  tieuDe,
  moTa,
}: {
  phienId: number;
  originRect: ToaDoLogoXuatPhat | null;
  loiChaoMung: string | null;
  tieuDe: string;
  moTa: string;
}) {
  const pathname = usePathname();
  const queryClient = useQueryClient();

  const backdropRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const ringAnchorRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLSpanElement | null>(null);
  const copyRef = useRef<HTMLDivElement | null>(null);
  const logoNodeRef = useRef<HTMLDivElement | null>(null);

  const startTimeRef = useRef<number>(0);
  const daBayRef = useRef(false);
  const daBanToastRef = useRef(false);
  const enterAnimsRef = useRef<Animation[]>([]);
  const flightAnimsRef = useRef<Animation[]>([]);
  const cleanGateRafRef = useRef<number | null>(null);
  const finishRafRef = useRef<number | null>(null);
  const unmountedRef = useRef(false);

  const phatToastChaoMung = useCallback(() => {
    if (daBanToastRef.current || !loiChaoMung) return;
    daBanToastRef.current = true;
    thongBao.thanhCong(loiChaoMung);
  }, [loiChaoMung]);

  const huyCongKhungHinhSach = useCallback(() => {
    if (cleanGateRafRef.current !== null) {
      cancelAnimationFrame(cleanGateRafRef.current);
      cleanGateRafRef.current = null;
    }
  }, []);

  // Pha 1: Khởi chạy tức thì 100% WAAPI ngay tại commit (0 khung hình đông cứng, 0 độ lệch ngang, vòng xoay tĩnh độc lập)
  useIsomorphicLayoutEffect(() => {
    unmountedRef.current = false;
    startTimeRef.current = performance.now();
    document.documentElement.dataset.logoHandoff = 'active';

    const el = logoNodeRef.current;
    const backdrop = backdropRef.current;
    const ringAnchor = ringAnchorRef.current;
    const ring = ringRef.current;
    const copy = copyRef.current;
    if (!el) return;

    const { logoTransform: centerTransform, ringTransform } = taoTransformLogoTam();
    const giamChuyenDong = nenGiamChuyenDong();
    const easeGlide = docEasingCss('--ease-panel', EASE_GLIDE_FALLBACK);
    const easeOut = docEasingCss('--ease-out', EASE_OUT_FALLBACK);
    const enterDuration = docThoiLuongCss('--duration-launch-enter', 320);
    const fadeDuration = docThoiLuongCss('--duration-reduced-in', 140);

    if (ringAnchor) {
      ringAnchor.style.transform = ringTransform;
    }

    const anims: Animation[] = [];

    if (backdrop) {
      backdrop.style.opacity = '0';
      anims.push(
        backdrop.animate([{ opacity: 0 }, { opacity: BACKDROP_DWELL_OPACITY }], {
          duration: giamChuyenDong ? fadeDuration : 210,
          easing: easeOut,
          fill: 'forwards',
        }),
      );
    }

    if (!giamChuyenDong && originRect && originRect.width > 0) {
      const originScale = originRect.width / LOGO_STAGE_SIZE;
      const originX = lamTronLuoiVatLy(originRect.left + originRect.width / 2 - LOGO_STAGE_SIZE / 2);
      const originY = lamTronLuoiVatLy(originRect.top + originRect.height / 2 - LOGO_STAGE_SIZE / 2);
      const originTransform = `translate3d(${originX}px, ${originY}px, 0) scale(${originScale})`;

      el.style.transform = originTransform;
      // Giữ fill: 'forwards' suốt pha chờ — không hủy giữa chừng để tránh snap re-rasterization
      anims.push(
        el.animate([{ transform: originTransform }, { transform: centerTransform }], {
          duration: enterDuration,
          easing: easeGlide,
          fill: 'forwards',
        }),
      );

      // Vòng xoay tĩnh hiện êm khi logo vừa cập bến tâm màn hình (tuyệt đối không bám theo logo đang trượt)
      if (ring) {
        anims.push(
          ring.animate(
            [
              { opacity: 0, transform: 'scale(0.94)' },
              { opacity: 1, transform: 'scale(1)' },
            ],
            {
              duration: 240,
              delay: Math.round(enterDuration * 0.52),
              easing: easeOut,
              fill: 'forwards',
            },
          ),
        );
      }

      if (copy) {
        anims.push(
          copy.animate(
            [
              { opacity: 0, transform: 'translate3d(-50%, 6px, 0)' },
              { opacity: 1, transform: 'translate3d(-50%, 0, 0)' },
            ],
            {
              duration: 240,
              delay: Math.round(enterDuration * 0.35),
              easing: easeOut,
              fill: 'forwards',
            },
          ),
        );
      }
    } else {
      el.style.transform = centerTransform;
      el.style.opacity = '0';
      anims.push(
        el.animate([{ opacity: 0 }, { opacity: 1 }], {
          duration: fadeDuration,
          easing: easeOut,
          fill: 'forwards',
        }),
      );
      if (copy) {
        copy.style.transform = 'translate3d(-50%, 0, 0)';
        anims.push(
          copy.animate([{ opacity: 0 }, { opacity: 1 }], {
            duration: fadeDuration,
            easing: easeOut,
            fill: 'forwards',
          }),
        );
      }
    }

    enterAnimsRef.current = anims;

    const onResizeLoading = () => {
      if (daBayRef.current || !logoNodeRef.current) return;
      const { logoTransform, ringTransform: nextRingTransform } = taoTransformLogoTam();
      huyDanhSachAnim(enterAnimsRef.current);
      if (backdropRef.current) backdropRef.current.style.opacity = String(BACKDROP_DWELL_OPACITY);
      if (ringAnchorRef.current) ringAnchorRef.current.style.transform = nextRingTransform;
      if (ringRef.current && !nenGiamChuyenDong()) {
        ringRef.current.style.opacity = '1';
        ringRef.current.style.transform = 'scale(1)';
      }
      if (copyRef.current) {
        copyRef.current.style.opacity = '1';
        copyRef.current.style.transform = 'translate3d(-50%, 0, 0)';
      }
      logoNodeRef.current.style.opacity = '1';
      logoNodeRef.current.style.transform = logoTransform;
    };
    window.addEventListener('resize', onResizeLoading, { passive: true });

    return () => {
      unmountedRef.current = true;
      huyCongKhungHinhSach();
      if (finishRafRef.current !== null) {
        cancelAnimationFrame(finishRafRef.current);
        finishRafRef.current = null;
      }
      window.removeEventListener('resize', onResizeLoading);
      huyDanhSachAnim(enterAnimsRef.current);
      huyDanhSachAnim(flightAnimsRef.current);
      delete document.documentElement.dataset.logoHandoff;
    };
  }, [originRect, huyCongKhungHinhSach]);

  // Pha 2: Cất cánh đồng bộ 1 nhịp duy nhất (logo + nền mờ + vòng xoay + chữ cùng xuất phát trên 1 tick compositor)
  const khoiChayDuongBay = useCallback(() => {
    if (daBayRef.current || unmountedRef.current) return;
    daBayRef.current = true;
    huyCongKhungHinhSach();

    const el = logoNodeRef.current;
    const backdrop = backdropRef.current;
    const ring = ringRef.current;
    const copy = copyRef.current;
    const anchor = document.querySelector<HTMLElement>('[data-logo-anchor="topbar"]');

    // Đọc toàn bộ geometry + trạng thái hiện tại TRƯỚC khi ghi bất kỳ style nào (0 layout thrashing)
    const targetRect = anchor?.getBoundingClientRect() ?? null;
    const coNeoHopLe = Boolean(targetRect && targetRect.width > 0 && targetRect.height > 0);
    const giamChuyenDong = nenGiamChuyenDong();
    const handoffDuration = docThoiLuongCss('--duration-launch-handoff', 420);
    const backdropDuration = docThoiLuongCss('--duration-launch-backdrop', 340);
    const fadeDuration = docThoiLuongCss('--duration-reduced-in', 140);
    const easeGlide = docEasingCss('--ease-panel', EASE_GLIDE_FALLBACK);
    const easeOut = docEasingCss('--ease-out', EASE_OUT_FALLBACK);

    const computedLogoTransform = el ? getComputedStyle(el).transform : '';
    const computedBgOpacity = backdrop ? Number.parseFloat(getComputedStyle(backdrop).opacity) : 1;
    const computedRingOpacity = ring ? Number.parseFloat(getComputedStyle(ring).opacity) : 0;
    const computedCopyOpacity = copy ? Number.parseFloat(getComputedStyle(copy).opacity) : 0;

    const { logoTransform: fallbackCenterTransform } = taoTransformLogoTam();
    const startTransform =
      computedLogoTransform && computedLogoTransform !== 'none'
        ? computedLogoTransform
        : el?.style.transform || fallbackCenterTransform;

    // Dọn toàn bộ animation pha 1 và chốt trạng thái khởi điểm ngay trước khi khởi tạo đường bay pha 2
    huyDanhSachAnim(enterAnimsRef.current);

    if (el) {
      el.style.opacity = '1';
      el.style.transform = startTransform;
    }
    if (backdrop) {
      backdrop.style.opacity = String(Number.isFinite(computedBgOpacity) ? computedBgOpacity : 1);
      backdrop.dataset.phase = 'flying';
    }
    if (stageRef.current) {
      stageRef.current.dataset.phase = 'flying';
      stageRef.current.setAttribute('aria-hidden', 'true');
      stageRef.current.removeAttribute('role');
      stageRef.current.removeAttribute('aria-live');
      stageRef.current.removeAttribute('aria-atomic');
    }

    const anims: Animation[] = [];

    // Vòng xoay tĩnh và dòng trạng thái tan êm ngay tại tâm (không kéo lê theo logo)
    if (ring && computedRingOpacity > 0.01) {
      anims.push(
        ring.animate(
          [
            { opacity: computedRingOpacity, transform: 'scale(1)' },
            { opacity: 0, transform: 'scale(0.92)' },
          ],
          {
            duration: 160,
            easing: easeOut,
            fill: 'forwards',
          },
        ),
      );
    } else if (ring) {
      ring.style.opacity = '0';
    }

    if (copy && computedCopyOpacity > 0.01) {
      anims.push(
        copy.animate(
          giamChuyenDong
            ? [{ opacity: computedCopyOpacity }, { opacity: 0 }]
            : [
                { opacity: computedCopyOpacity, transform: 'translate3d(-50%, 0, 0)' },
                { opacity: 0, transform: 'translate3d(-50%, -6px, 0)' },
              ],
          {
            duration: giamChuyenDong ? fadeDuration : 160,
            easing: easeOut,
            fill: 'forwards',
          },
        ),
      );
    } else if (copy) {
      copy.style.opacity = '0';
    }

    const hoanTatKhongSnap = (finalTransform?: string) => {
      if (unmountedRef.current) return;
      // 1. Chốt vị trí hạ cánh trước khi lộ logo thật trên Top Bar (tuyệt đối không hủy flightAnim trước khi ghi transform)
      if (el && finalTransform) {
        el.style.transform = finalTransform;
      }
      // 2. Lộ logo thật Top Bar ngay bên dưới cùng 1 tọa độ pixel 0.00px
      delete document.documentElement.dataset.logoHandoff;
      // 3. Nhường đúng 1 nhịp rAF để logo thật được composite xong rồi mới gỡ lớp chuyển tiếp & hiện toast
      finishRafRef.current = requestAnimationFrame(() => {
        finishRafRef.current = null;
        if (unmountedRef.current) return;
        huyDanhSachAnim(flightAnimsRef.current);
        ketThucChuyenTiepDangNhap(phienId);
        phatToastChaoMung();
      });
    };

    if (!el || giamChuyenDong || !coNeoHopLe || !targetRect) {
      if (backdrop) {
        anims.push(
          backdrop.animate([{ opacity: computedBgOpacity }, { opacity: 0 }], {
            duration: fadeDuration,
            easing: easeOut,
            fill: 'forwards',
          }),
        );
      }
      if (!el) {
        flightAnimsRef.current = anims;
        hoanTatKhongSnap();
        return;
      }
      const fadeAnim = el.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: fadeDuration,
        easing: easeOut,
        fill: 'forwards',
      });
      anims.push(fadeAnim);
      flightAnimsRef.current = anims;
      void fadeAnim.finished.then(() => hoanTatKhongSnap()).catch(() => hoanTatKhongSnap());
      return;
    }

    const targetScale = targetRect.width / LOGO_STAGE_SIZE;
    const targetX = targetRect.left + targetRect.width / 2 - LOGO_STAGE_SIZE / 2;
    const targetY = targetRect.top + targetRect.height / 2 - LOGO_STAGE_SIZE / 2;
    const endTransform = `translate3d(${targetX}px, ${targetY}px, 0) scale(${targetScale})`;

    const onResizeFlight = () => {
      window.removeEventListener('resize', onResizeFlight);
      hoanTatKhongSnap();
    };
    window.addEventListener('resize', onResizeFlight, { passive: true });

    // Khởi chạy nền tan + đường bay logo đồng bộ trên CÙNG 1 tick (0 độ trễ giữa nền và logo)
    if (backdrop) {
      anims.push(
        backdrop.animate([{ opacity: computedBgOpacity }, { opacity: 0 }], {
          duration: backdropDuration,
          easing: easeGlide,
          fill: 'forwards',
        }),
      );
    }

    const flightAnim = el.animate([{ transform: startTransform }, { transform: endTransform }], {
      duration: handoffDuration,
      easing: easeGlide,
      fill: 'forwards',
    });
    anims.push(flightAnim);
    flightAnimsRef.current = anims;

    void flightAnim.finished
      .then(() => {
        window.removeEventListener('resize', onResizeFlight);
        hoanTatKhongSnap(endTransform);
      })
      .catch(() => {
        window.removeEventListener('resize', onResizeFlight);
      });
  }, [huyCongKhungHinhSach, phatToastChaoMung, phienId]);

  // Theo dõi dữ liệu + neo Top Bar + cổng 3 khung hình sạch liên tiếp để tránh đóng băng giữa đường bay
  useEffect(() => {
    if (daBayRef.current) return;

    const giamChuyenDong = nenGiamChuyenDong();
    const minDwell = giamChuyenDong ? MIN_REDUCED_DWELL_MS : MIN_CENTER_DWELL_MS;

    const batDauCongKhungHinhSach = () => {
      if (daBayRef.current || unmountedRef.current) return;
      if (cleanGateRafRef.current !== null) return;

      const gateStart = performance.now();
      let lastFrame = gateStart;
      let cleanStreak = 0;

      const buocKiemTra = (now: number) => {
        cleanGateRafRef.current = null;
        if (daBayRef.current || unmountedRef.current) return;

        const elapsedTotal = now - startTimeRef.current;
        if (queryClient.isFetching() > 0 && elapsedTotal < MAX_WAIT_DATA_MS) {
          return;
        }

        const dt = now - lastFrame;
        lastFrame = now;

        if (dt <= CLEAN_FRAME_BUDGET_MS) {
          cleanStreak += 1;
        } else {
          cleanStreak = 0;
        }

        const daDuKhungSach = giamChuyenDong
          ? cleanStreak >= 2
          : cleanStreak >= CLEAN_FRAMES_REQUIRED;
        const daHetHanChoSach = now - gateStart >= MAX_CLEAN_WAIT_MS;

        if (daDuKhungSach || daHetHanChoSach) {
          khoiChayDuongBay();
          return;
        }

        cleanGateRafRef.current = requestAnimationFrame(buocKiemTra);
      };

      cleanGateRafRef.current = requestAnimationFrame(buocKiemTra);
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
        batDauCongKhungHinhSach();
      } else {
        huyCongKhungHinhSach();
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
      huyCongKhungHinhSach();
      window.clearInterval(pollInterval);
      window.clearTimeout(minDwellTimer);
      window.clearTimeout(maxDataTimer);
      window.clearTimeout(maxAnchorTimer);
    };
  }, [pathname, queryClient, khoiChayDuongBay, huyCongKhungHinhSach]);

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
        aria-atomic="true"
        data-launch-stage="true"
        data-phase="loading"
        className="mac-launch-logo-layer"
      >
        <div ref={ringAnchorRef} aria-hidden="true" className="mac-launch-ring-anchor">
          <span ref={ringRef} className="mac-launch-ring">
            <svg
              viewBox="0 0 72 72"
              width={72}
              height={72}
              fill="none"
              shapeRendering="geometricPrecision"
              className="mac-launch-ring-svg"
            >
              <circle
                cx="36"
                cy="36"
                r="34"
                stroke="currentColor"
                strokeWidth="1.5"
                className="text-[var(--text-primary)] opacity-[0.08]"
              />
              <circle
                cx="36"
                cy="36"
                r="34"
                stroke="var(--primary)"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeDasharray="54 160"
                className="opacity-65"
              />
            </svg>
          </span>
        </div>

        <div ref={logoNodeRef} data-launch-logo="true" className="mac-launch-logo-node">
          <span className="relative inline-flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full shadow-[var(--shadow-subtle)]">
            {/* Dùng <img> 64×64 đồng bộ 1:1 với LogoQltsbv size="lg" để nạp tức thì 0ms và không bị phóng mờ */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/logo-bvdnc.png"
              alt=""
              width={64}
              height={64}
              decoding="sync"
              className="h-full w-full object-contain"
            />
          </span>
        </div>

        <div ref={copyRef} data-launch-copy="true" className="mac-launch-copy">
          <p className="mac-launch-copy-title">{tieuDe}</p>
          {moTa ? <p className="mac-launch-copy-desc">{moTa}</p> : null}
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
      tieuDe={trangThai.tieuDe}
      moTa={trangThai.moTa}
    />
  );
}

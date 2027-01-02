'use client';

import QRCode from 'qrcode';
import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from 'react';
import { Copy, ShieldCheck } from '@/components/icons/qltsbv-icons';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { locGiaTriNhap } from '@/lib/kiem-soat-nhap-lieu';
import { thongBao } from '@/lib/thong-bao';
import { cn } from '@/lib/utils';

export interface DuLieuThietLapMfa {
  secretThuCong: string;
  qrDataUrl: string;
}

/**
 * Bộ đệm trong RAM theo người dùng cho phiên thiết lập MFA đang chờ xác nhận:
 * - Không lưu ra localStorage/sessionStorage và KHÔNG tự gọi trước khi người dùng nhấn "Bật xác thực 2 lớp"
 *   (vì endpoint POST /xac-thuc/mfa/thiet-lap ghi bí mật mới xuống DB).
 * - Khi người dùng đã khởi tạo rồi nhấn Hủy và mở lại (hoặc chuyển giữa Ngăn Cài đặt và /ho-so),
 *   hiển thị lại ngay mã QR đã giải mã sẵn ở 0ms và không làm vô hiệu hóa mã vừa quét trên Authenticator.
 */
let cacheMfaDangCho: { nguoiDungId: string; duLieu: DuLieuThietLapMfa } | null = null;

export function layMfaSetupDangCho(nguoiDungId: string): DuLieuThietLapMfa | null {
  if (!cacheMfaDangCho || cacheMfaDangCho.nguoiDungId !== nguoiDungId) return null;
  return cacheMfaDangCho.duLieu;
}

export function luuMfaSetupDangCho(nguoiDungId: string, duLieu: DuLieuThietLapMfa): void {
  cacheMfaDangCho = { nguoiDungId, duLieu };
}

export function xoaMfaSetupDangCho(nguoiDungId?: string): void {
  if (!nguoiDungId || cacheMfaDangCho?.nguoiDungId === nguoiDungId) {
    cacheMfaDangCho = null;
  }
}

async function giaiMaTruocAnhQr(dataUrl: string): Promise<void> {
  if (typeof window === 'undefined' || typeof window.Image === 'undefined') return;
  await new Promise<void>((resolve) => {
    const img = new window.Image();
    let xong = false;
    const ketThuc = () => {
      if (xong) return;
      xong = true;
      resolve();
    };
    const timer = window.setTimeout(ketThuc, 400);
    img.onload = () => {
      if (typeof img.decode === 'function') {
        void img
          .decode()
          .catch(() => undefined)
          .finally(() => {
            window.clearTimeout(timer);
            ketThuc();
          });
      } else {
        window.clearTimeout(timer);
        ketThuc();
      }
    };
    img.onerror = () => {
      window.clearTimeout(timer);
      ketThuc();
    };
    img.src = dataUrl;
  });
}

// Mã QR luôn dùng mực đen #1d1d1f trên nền trắng thuần #ffffff (kể cả Dark Mode) để đảm bảo vùng yên tĩnh ISO/IEC 18004 giúp camera điện thoại quét ổn định
export async function taoAnhQrMfa(otpauthUrl: string): Promise<string> {
  const dataUrl = await QRCode.toDataURL(otpauthUrl, {
    width: 400,
    margin: 2,
    errorCorrectionLevel: 'M',
    color: {
      dark: '#1d1d1f',
      light: '#ffffff',
    },
  });
  await giaiMaTruocAnhQr(dataUrl);
  return dataUrl;
}

function dinhDangKhoaThuCong(secret: string): string {
  const sach = secret.replace(/\s+/g, '').toUpperCase();
  return sach.replace(/(.{4})(?=.)/g, '$1 ');
}

function chuanHoaThongDiepLoiMfa(thongDiep: string): string {
  const sach = thongDiep.trim();
  if (!sach) return 'Mã xác thực chưa đúng hoặc đã hết hạn.';
  return sach.replace(/\bMã TOTP\b/gi, 'Mã xác thực').replace(/\bTOTP\b/g, 'xác thực');
}

function laMucTinhKhong(): boolean {
  if (typeof document === 'undefined') return false;
  return document.documentElement.dataset.uiLevel === '0';
}

function nenGiamChuyenDong(): boolean {
  if (typeof window === 'undefined') return false;
  if (laMucTinhKhong()) return true;
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
}

function docTokenMs(tenBien: string, macDinhMs: number): number {
  if (typeof window === 'undefined') return macDinhMs;
  const raw = getComputedStyle(document.documentElement).getPropertyValue(tenBien).trim();
  const parsed = Number.parseFloat(raw);
  if (Number.isFinite(parsed) && parsed >= 0) {
    return raw.endsWith('s') && !raw.endsWith('ms')
      ? Math.round(parsed * 1000)
      : Math.round(parsed);
  }
  return macDinhMs;
}

function docEasePanel(): string {
  if (typeof window === 'undefined') return 'cubic-bezier(0.22, 1, 0.36, 1)';
  return (
    getComputedStyle(document.documentElement).getPropertyValue('--ease-panel').trim() ||
    'cubic-bezier(0.22, 1, 0.36, 1)'
  );
}

function docEaseOut(): string {
  if (typeof window === 'undefined') return 'cubic-bezier(0.23, 1, 0.32, 1)';
  return (
    getComputedStyle(document.documentElement).getPropertyValue('--ease-out').trim() ||
    'cubic-bezier(0.23, 1, 0.32, 1)'
  );
}

function docEaseSoftFade(): string {
  if (typeof window === 'undefined') return 'cubic-bezier(0.33, 1, 0.68, 1)';
  return (
    getComputedStyle(document.documentElement).getPropertyValue('--ease-soft-fade').trim() ||
    'cubic-bezier(0.33, 1, 0.68, 1)'
  );
}

function docBoGocPhanTu(el: HTMLElement, macDinh: string): string {
  if (typeof window === 'undefined') return macDinh;
  const cs = getComputedStyle(el);
  const tl = cs.borderTopLeftRadius;
  const tr = cs.borderTopRightRadius;
  const br = cs.borderBottomRightRadius;
  const bl = cs.borderBottomLeftRadius;
  if (!tl && !tr && !br && !bl) return macDinh;
  return `${tl || '0px'} ${tr || '0px'} ${br || '0px'} ${bl || '0px'}`;
}

function docClipBottomDangChay(el: HTMLElement): number {
  if (typeof window === 'undefined') return 0;
  const cp = getComputedStyle(el).clipPath;
  if (!cp || cp === 'none') return 0;
  const m = /^inset\(\s*([^\s)]+)(?:\s+([^\s)]+))?(?:\s+([^\s)]+))?/.exec(cp);
  if (!m) return 0;
  const rawBottom = m[3] ?? m[1] ?? '0';
  const px = Number.parseFloat(rawBottom);
  return Number.isFinite(px) && px > 0 ? px : 0;
}

interface BoxToaDo {
  left: number;
  top: number;
  width: number;
  height: number;
}

type BuocMfa = 'intro' | 'qr' | 'otp' | 'enabled' | 'disable-otp';
type MauKhungGoc = 'neutral' | 'primary' | 'error';

const SO_O_OTP = 6;
const KICH_THUOC_GOC = 18;
const PAD_GOC_QR = 4;
const PAD_GOC_OTP = 2;
const BO_GOC_QR_TOKEN = 'var(--radius-field)';
const BO_GOC_OTP_TOKEN = 'var(--radius-8)';

export interface TheXacThucHaiLopProps {
  /** Tài khoản đã bật xác thực 2 lớp trên hệ thống hay chưa */
  mfaDaBat: boolean;
  /** Dữ liệu mã QR đang chờ xác nhận (sau khi gọi POST /xac-thuc/mfa/thiet-lap) */
  mfaSetup: DuLieuThietLapMfa | null;
  /** Đang gọi API khởi tạo mã QR */
  dangThietLap: boolean;
  /** Đang gọi API xác nhận bật hoặc tắt */
  dangXuLy: boolean;
  /** Vô hiệu hóa tương tác khi ngăn/tab đang đóng */
  voHieu?: boolean;
  /** Biến thể khung hiển thị cho Ngăn Cài đặt hay trang Hồ sơ */
  kieuKhung?: 'ngan-cai-dat' | 'trang';
  /** Gọi API khởi tạo QR */
  onBatDauThietLap: () => Promise<void> | void;
  /** Xác nhận bật 2FA với mã 6 chữ số; trả về null nếu thành công, hoặc chuỗi thông báo lỗi */
  onXacNhanBat: (maTotp: string) => Promise<string | null>;
  /** Hủy luồng thiết lập QR quay về trạng thái chưa bật */
  onHuyThietLap: () => void;
  /** Yêu cầu tắt 2FA với mã 6 chữ số (mở hộp thoại xác nhận hoặc gọi API); trả về chuỗi lỗi nếu không hợp lệ */
  onYeuCauTat: (maTotp: string) => Promise<string | null> | string | null;
  /** Tín hiệu lỗi trả về sau khi xác nhận hộp thoại tắt 2FA thất bại (mã sai/hết hạn) */
  loiTatTuBenNgoai?: { seq: number; thongDiep: string } | null;
}

/**
 * Thẻ Xác thực 2 lớp đồng bộ toàn diện với hệ thống nút viên thuốc QLHT-IT:
 * - Khung định vị 4 góc GPU (`⌜ ⌝ ⌞ ⌟`) ôm quanh mã QR, thu gọn bay thẳng vào ô OTP số 1 khi chuyển bước,
 *   trượt mượt theo từng chữ số đang nhập và bung ngược lại khi nhấn "Quay lại".
 * - Khi nhập sai mã: khung 4 góc bung ôm cả 6 ô chuyển đỏ, lắc ngang nhẹ, rồi quét ngược từ ô 6 về ô 1
 *   xóa dần từng số sai để nhập lại ngay.
 * - Khi bật thành công: dải 6 ô chuyển hóa mượt thành thanh viên thuốc xanh thương hiệu (`--primary-solid`)
 *   cùng nút viên thuốc "Tắt xác thực 2 lớp" bên dưới.
 */
export function TheXacThucHaiLop({
  mfaDaBat,
  mfaSetup,
  dangThietLap,
  dangXuLy,
  voHieu = false,
  kieuKhung = 'ngan-cai-dat',
  onBatDauThietLap,
  onXacNhanBat,
  onHuyThietLap,
  onYeuCauTat,
  loiTatTuBenNgoai,
}: TheXacThucHaiLopProps) {
  const autoId = useId();
  const inputId = `${autoId}-mfa-otp`;
  const errId = `${inputId}-err`;
  const copyGradId = `${autoId}-copy-ok-grad`;
  const copySheenId = `${autoId}-copy-ok-sheen`;

  // Bước nội bộ: 'qr' | 'otp' khi đang thiết lập; 'enabled' | 'disable-otp' khi đã bật
  const [buocSetup, setBuocSetup] = useState<'qr' | 'otp'>('qr');
  const [dangMoTat, setDangMoTat] = useState(false);

  const buocHienTai: BuocMfa = mfaDaBat
    ? dangMoTat
      ? 'disable-otp'
      : 'enabled'
    : mfaSetup
      ? buocSetup
      : 'intro';

  // Trạng thái nhập OTP & lỗi
  const [maOtp, setMaOtp] = useState('');
  const [dangFocusOtp, setDangFocusOtp] = useState(false);
  const [oConTro, setOConTro] = useState(0);
  const [loiOtp, setLoiOtp] = useState<string | null>(null);
  const [dangXacThucNoiBo, setDangXacThucNoiBo] = useState(false);
  const [dangQuetLoi, setDangQuetLoi] = useState(false);
  const [laHieuUngLoi, setLaHieuUngLoi] = useState(false);
  const [vuaBatThanhCong, setVuaBatThanhCong] = useState(false);
  const [daSaoChep, setDaSaoChep] = useState(false);

  // Refs cho khung hình & chuyển động GPU (clip-path + crossfade 2 lớp, không scaleY làm méo bo góc)
  const cardRef = useRef<HTMLDivElement | null>(null);
  const exitLayerRef = useRef<HTMLDivElement | null>(null);
  const activeBodyRef = useRef<HTMLDivElement | null>(null);
  const copyRef = useRef<HTMLDivElement | null>(null);
  const manualKeyRef = useRef<HTMLDivElement | null>(null);
  const actionsRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const qrFrameRef = useRef<HTMLDivElement | null>(null);
  const qrImgRef = useRef<HTMLImageElement | null>(null);
  const otpStripRef = useRef<HTMLDivElement | null>(null);
  const otpInputRef = useRef<HTMLInputElement | null>(null);
  const slotRefs = useRef<Array<HTMLDivElement | null>>([]);
  const cornerRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const ghostHostRef = useRef<HTMLDivElement | null>(null);

  // Snapshots giữa các nhịp chuyển bước & quản lý hủy hoạt ảnh để ngắt tức thì
  const prevCardHeightRef = useRef<number | null>(null);
  const lastSettledHeightRef = useRef<number | null>(null);
  const pendingExitCloneRef = useRef<{ node: HTMLElement; startOpacity: number } | null>(null);
  const cardClipAnimRef = useRef<Animation | null>(null);
  const contentAnimRefs = useRef<Animation[]>([]);
  const cardAnimSeqRef = useRef<number>(0);
  const pendingMorphRef = useRef<
    | { loai: 'qr-to-otp'; qrBox: BoxToaDo; qrDataUrl: string }
    | { loai: 'otp-to-qr'; slotBox: BoxToaDo }
    | { loai: 'otp-to-enabled' }
    | null
  >(null);
  const prevBuocRef = useRef<BuocMfa>(buocHienTai);
  const hasReticlePosRef = useRef(false);
  const morphRafRef = useRef<number | null>(null);
  const lastStageWidthRef = useRef<number>(0);
  const dangGuiAutoRef = useRef(false);
  const dangGoImeRef = useRef(false);
  const timersRef = useRef<number[]>([]);
  const copyTimerRef = useRef<number | null>(null);
  const lastLoiNgoaiSeqRef = useRef<number>(0);

  const huyChuyenDongKhungCard = useCallback(() => {
    cardAnimSeqRef.current += 1;
    if (cardClipAnimRef.current) {
      try {
        cardClipAnimRef.current.cancel();
      } catch {
        // Bỏ qua nếu hoạt ảnh đã kết thúc
      }
      cardClipAnimRef.current = null;
    }
    for (const anim of contentAnimRefs.current) {
      try {
        anim.cancel();
      } catch {
        // Bỏ qua nếu hoạt ảnh đã kết thúc
      }
    }
    contentAnimRefs.current = [];
    if (exitLayerRef.current) {
      exitLayerRef.current.innerHTML = '';
    }
    if (cardRef.current) {
      cardRef.current.style.minHeight = '';
    }
  }, []);

  const dangBan = dangXuLy || dangXacThucNoiBo;

  const datHenGio = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timersRef.current = timersRef.current.filter((t) => t !== id);
      fn();
    }, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  const huyTatCaHenGio = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  }, []);

  useEffect(() => {
    return () => {
      huyTatCaHenGio();
      huyChuyenDongKhungCard();
      pendingExitCloneRef.current = null;
      if (morphRafRef.current !== null) window.cancelAnimationFrame(morphRafRef.current);
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    };
  }, [huyChuyenDongKhungCard, huyTatCaHenGio]);

  // Đồng bộ bước nội bộ khi mfaDaBat hoặc mfaSetup thay đổi từ ngoài (tránh setState đồng bộ trong useEffect)
  const [prevMfaDaBat, setPrevMfaDaBat] = useState(mfaDaBat);
  const [prevCoSetup, setPrevCoSetup] = useState(Boolean(mfaSetup));
  if (mfaDaBat !== prevMfaDaBat || Boolean(mfaSetup) !== prevCoSetup) {
    setPrevMfaDaBat(mfaDaBat);
    setPrevCoSetup(Boolean(mfaSetup));
    if (mfaDaBat) {
      setBuocSetup('qr');
    } else {
      setDangMoTat(false);
      if (!mfaSetup) {
        setBuocSetup('qr');
        setMaOtp('');
        setOConTro(0);
        setLoiOtp(null);
        setDangQuetLoi(false);
        setLaHieuUngLoi(false);
      }
    }
  }

  const chupHinhHocCardTruocChuyen = useCallback(
    (tuyChon?: { anQr?: boolean; anGoc?: boolean }) => {
      const cardEl = cardRef.current;
      if (!cardEl) return;
      const rectH = cardEl.getBoundingClientRect().height;
      const liveClipB = docClipBottomDangChay(cardEl);
      prevCardHeightRef.current = Math.max(0, rectH - liveClipB);

      if (laMucTinhKhong() || !activeBodyRef.current) {
        pendingExitCloneRef.current = null;
        return;
      }

      const clone = activeBodyRef.current.cloneNode(true) as HTMLElement;
      clone.removeAttribute('id');
      clone.setAttribute('aria-hidden', 'true');
      clone.style.pointerEvents = 'none';
      clone.style.userSelect = 'none';
      clone.style.transformOrigin = 'top center';

      // Gỡ mọi thuộc tính tương tác/trợ năng và class keyframe trên bản sao thoát để không trùng ID hay phát lại animation
      clone.querySelectorAll<HTMLElement>('*').forEach((node) => {
        node.removeAttribute('id');
        node.removeAttribute('name');
        node.removeAttribute('role');
        node.removeAttribute('aria-live');
        node.removeAttribute('aria-busy');
        node.removeAttribute('aria-describedby');
        node.tabIndex = -1;
        node.classList.remove(
          'mac-mfa-copy-in',
          'mac-otp-digit-in',
          'mac-otp-caret',
          'mac-mfa-protected-bar',
          'mac-mfa-protected-label',
          'mac-mfa-pulse-pill',
        );
      });

      if (tuyChon?.anQr) {
        clone.querySelectorAll<HTMLElement>('[data-mfa-qr-frame="true"]').forEach((el) => {
          el.style.visibility = 'hidden';
        });
      }
      if (tuyChon?.anGoc) {
        clone.querySelectorAll<HTMLElement>('.mac-mfa-corner').forEach((el) => {
          el.style.opacity = '0';
        });
      }

      const liveOpacityRaw = Number.parseFloat(getComputedStyle(activeBodyRef.current).opacity);
      const startOpacity =
        Number.isFinite(liveOpacityRaw) && liveOpacityRaw > 0.02 ? Math.min(1, liveOpacityRaw) : 1;

      pendingExitCloneRef.current = { node: clone, startOpacity };
    },
    [],
  );

  // Đo tọa độ layout bất biến theo transform (miễn nhiễm với WAAPI scale/shake đang chạy)
  const doBoxTuongDoi = useCallback((el: HTMLElement | null): BoxToaDo | null => {
    const stageEl = stageRef.current;
    if (!stageEl || !el) return null;
    if (el.offsetWidth > 0 && el.offsetHeight > 0) {
      let left = 0;
      let top = 0;
      let node: HTMLElement | null = el;
      while (node && node !== stageEl) {
        left += node.offsetLeft - node.scrollLeft;
        top += node.offsetTop - node.scrollTop;
        node = node.offsetParent as HTMLElement | null;
      }
      if (node === stageEl) {
        return {
          left,
          top,
          width: el.offsetWidth,
          height: el.offsetHeight,
        };
      }
    }
    const sRect = stageEl.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) return null;
    return {
      left: r.left - sRect.left,
      top: r.top - sRect.top,
      width: r.width,
      height: r.height,
    };
  }, []);

  const doBoxDaiOtp = useCallback(
    (tuO: number, denO: number): BoxToaDo | null => {
      const firstBox = doBoxTuongDoi(slotRefs.current[Math.max(0, Math.min(SO_O_OTP - 1, tuO))] ?? null);
      const lastBox = doBoxTuongDoi(slotRefs.current[Math.max(0, Math.min(SO_O_OTP - 1, denO))] ?? null);
      if (!firstBox || !lastBox) return null;
      return {
        left: firstBox.left,
        top: firstBox.top,
        width: lastBox.left + lastBox.width - firstBox.left,
        height: firstBox.height,
      };
    },
    [doBoxTuongDoi],
  );

  const datKhungGoc = useCallback(
    (
      box: BoxToaDo | null,
      tuyChon: {
        hien: boolean;
        mau?: MauKhungGoc;
        pad?: number;
        cornerRadiusCss?: string;
        instant?: boolean;
        durationMs?: number;
      },
    ) => {
      const corners = cornerRefs.current;
      const mau = tuyChon.mau ?? 'primary';
      const pad = tuyChon.pad ?? 0;
      const cornerRadiusCss = tuyChon.cornerRadiusCss ?? BO_GOC_OTP_TOKEN;
      const colorCss =
        mau === 'error'
          ? 'var(--error)'
          : mau === 'neutral'
            ? 'var(--text-primary)'
            : 'var(--primary)';
      const opacityStr = tuyChon.hien ? (mau === 'neutral' ? '0.78' : '1') : '0';

      if (!box) {
        for (const el of corners) {
          if (!el) continue;
          el.style.opacity = '0';
        }
        return;
      }

      const xL = box.left - pad;
      const yT = box.top - pad;
      const xR = box.left + box.width + pad - KICH_THUOC_GOC;
      const yB = box.top + box.height + pad - KICH_THUOC_GOC;
      const coords: Array<[number, number]> = [
        [xL, yT],
        [xR, yT],
        [xL, yB],
        [xR, yB],
      ];
      const instant = tuyChon.instant || nenGiamChuyenDong();
      const dur = `${tuyChon.durationMs ?? docTokenMs('--duration-panel', 220)}ms`;

      for (let i = 0; i < 4; i += 1) {
        const el = corners[i];
        if (!el) continue;
        const [x, y] = coords[i]!;
        el.dataset.instant = instant ? 'true' : 'false';
        el.style.setProperty('--mfa-reticle-dur', dur);
        el.style.setProperty('--mfa-corner-r', cornerRadiusCss);
        el.style.color = colorCss;
        el.style.opacity = opacityStr;
        el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
      }
      hasReticlePosRef.current = true;
    },
    [],
  );

  // Đồng bộ khung 4 góc theo bước hiện tại & ô con trỏ (bo góc đồng tâm theo token: QR 14+4=18px, OTP 14+2=16px)
  const dongBoKhungGocHienTai = useCallback(
    (instant = false, durationMs?: number) => {
      const panelMs = durationMs ?? docTokenMs('--duration-panel', 210);
      if (buocHienTai === 'qr') {
        const qrBox = doBoxTuongDoi(qrFrameRef.current);
        datKhungGoc(qrBox, {
          hien: Boolean(qrBox),
          mau: 'neutral',
          pad: PAD_GOC_QR,
          cornerRadiusCss: BO_GOC_QR_TOKEN,
          instant: instant || !hasReticlePosRef.current,
          durationMs: panelMs,
        });
        return;
      }

      if (buocHienTai === 'otp' || buocHienTai === 'disable-otp') {
        if (dangQuetLoi) return;
        if (dangBan) {
          const allBox = doBoxDaiOtp(0, SO_O_OTP - 1);
          datKhungGoc(allBox, {
            hien: Boolean(allBox),
            mau: 'primary',
            pad: PAD_GOC_OTP,
            cornerRadiusCss: BO_GOC_OTP_TOKEN,
            instant: instant || !hasReticlePosRef.current,
            durationMs: panelMs,
          });
          return;
        }
        const idx = Math.max(0, Math.min(SO_O_OTP - 1, oConTro));
        const slotBox = doBoxTuongDoi(slotRefs.current[idx] ?? null);
        datKhungGoc(slotBox, {
          hien: Boolean(slotBox),
          mau: laHieuUngLoi ? 'error' : 'primary',
          pad: PAD_GOC_OTP,
          cornerRadiusCss: BO_GOC_OTP_TOKEN,
          instant: instant || !hasReticlePosRef.current,
          durationMs: panelMs,
        });
        return;
      }

      datKhungGoc(null, { hien: false, instant: true });
    },
    [buocHienTai, dangBan, dangQuetLoi, datKhungGoc, doBoxDaiOtp, doBoxTuongDoi, laHieuUngLoi, oConTro],
  );

  // Chạy chuỗi báo lỗi chuẩn mẫu: bung đỏ cả 6 ô + rung nhẹ → quét ngược từ ô 6 về ô 1 xóa từng số
  const kichHoatChuoiLoiOtp = useCallback(
    (thongDiep: string) => {
      huyTatCaHenGio();
      setLoiOtp(chuanHoaThongDiepLoiMfa(thongDiep));
      setLaHieuUngLoi(true);
      setDangQuetLoi(true);

      const giam = nenGiamChuyenDong();
      if (giam) {
        setMaOtp('');
        setOConTro(0);
        setDangQuetLoi(false);
        setLaHieuUngLoi(false);
        requestAnimationFrame(() => {
          otpInputRef.current?.focus({ preventScroll: true });
        });
        return;
      }

      // Pha 1 (0ms): 4 góc bung ôm đủ 6 ô màu đỏ + lắc ngang bằng WAAPI (không remount input nên giữ trọn focus)
      const allBox = doBoxDaiOtp(0, SO_O_OTP - 1);
      datKhungGoc(allBox, {
        hien: true,
        mau: 'error',
        pad: PAD_GOC_OTP,
        cornerRadiusCss: BO_GOC_OTP_TOKEN,
        durationMs: docTokenMs('--duration-panel', 220),
      });
      const stripEl = otpStripRef.current;
      if (stripEl && typeof stripEl.animate === 'function') {
        stripEl.animate(
          [
            { transform: 'translate3d(0, 0, 0)' },
            { transform: 'translate3d(-5px, 0, 0)', offset: 0.18 },
            { transform: 'translate3d(5px, 0, 0)', offset: 0.38 },
            { transform: 'translate3d(-3px, 0, 0)', offset: 0.58 },
            { transform: 'translate3d(2.5px, 0, 0)', offset: 0.78 },
            { transform: 'translate3d(0, 0, 0)' },
          ],
          { duration: 280, easing: docEasePanel() },
        );
      }

      // Pha 2 (390ms): Cạnh phải quét mượt từ ô 5 về ô 0, xóa từng chữ số đúng nhịp đường cong --ease-panel
      datHenGio(() => {
        const slot0Box = doBoxTuongDoi(slotRefs.current[0] ?? null);
        datKhungGoc(slot0Box, {
          hien: true,
          mau: 'error',
          pad: PAD_GOC_OTP,
          cornerRadiusCss: BO_GOC_OTP_TOKEN,
          durationMs: 260,
        });

        const mocXoaMs = [21, 44, 73, 109, 156, 213];
        mocXoaMs.forEach((delayMs, i) => {
          const conLai = Math.max(0, SO_O_OTP - (i + 1));
          datHenGio(() => {
            setMaOtp((prev) => prev.slice(0, conLai));
            setOConTro(Math.max(0, conLai - 1));
          }, delayMs);
        });

        // Pha 3 (680ms): Kết thúc quét, giữ thông báo lỗi tới khi người dùng gõ lại, đưa khung về ô 1 màu xanh & giữ focus
        datHenGio(() => {
          setMaOtp('');
          setOConTro(0);
          setDangQuetLoi(false);
          setLaHieuUngLoi(false);
          const s0 = doBoxTuongDoi(slotRefs.current[0] ?? null);
          datKhungGoc(s0, {
            hien: true,
            mau: 'primary',
            pad: PAD_GOC_OTP,
            cornerRadiusCss: BO_GOC_OTP_TOKEN,
            durationMs: 180,
          });
          requestAnimationFrame(() => {
            otpInputRef.current?.focus({ preventScroll: true });
          });
        }, 290);
      }, 390);
    },
    [datHenGio, datKhungGoc, doBoxDaiOtp, doBoxTuongDoi, huyTatCaHenGio],
  );

  // Lắng nghe lỗi tắt 2FA từ ConfirmDestructiveDialog bên ngoài (chờ hộp thoại đóng nhẹ 110ms để lộ trọn hiệu ứng quét lỗi)
  useEffect(() => {
    if (!loiTatTuBenNgoai || loiTatTuBenNgoai.seq === lastLoiNgoaiSeqRef.current) return;
    lastLoiNgoaiSeqRef.current = loiTatTuBenNgoai.seq;
    if (buocHienTai !== 'disable-otp') return;
    const thongDiep = loiTatTuBenNgoai.thongDiep;
    const id = window.setTimeout(() => {
      kichHoatChuoiLoiOtp(thongDiep);
    }, 110);
    return () => window.clearTimeout(id);
  }, [buocHienTai, kichHoatChuoiLoiOtp, loiTatTuBenNgoai]);

  // Chạy co giãn thẻ bằng GPU clip-path + crossfade 2 lớp (thoát bước cũ / vào bước mới)
  // theo token (--duration-modal cho khung đổi chiều cao lớn, --duration-disclosure-* cho thay đổi gọn)
  useLayoutEffect(() => {
    const buocCu = prevBuocRef.current;
    prevBuocRef.current = buocHienTai;
    const mucTinh = laMucTinhKhong();
    const giam = nenGiamChuyenDong();
    const ease = docEasePanel();
    const easeOut = docEaseOut();
    const easeFade = docEaseSoftFade();
    const openMs = docTokenMs('--duration-disclosure-open', 240);
    const closeMs = docTokenMs('--duration-disclosure-close', 195);
    const modalMs = docTokenMs('--duration-modal', 320);
    const reducedInMs = docTokenMs('--duration-reduced-in', 140);
    const reducedOutMs = docTokenMs('--duration-reduced', 110);
    const morph = pendingMorphRef.current;
    pendingMorphRef.current = null;
    const laMorphQrOtp = morph?.loai === 'qr-to-otp' || morph?.loai === 'otp-to-qr';

    // 1. Co giãn khung thẻ bằng clip-path: inset(... round <bo-góc-thật>) + crossfade thoát/vào đồng chiều
    if (buocCu !== buocHienTai) {
      const prevH = prevCardHeightRef.current ?? lastSettledHeightRef.current;
      const exitClone = pendingExitCloneRef.current;
      prevCardHeightRef.current = null;
      pendingExitCloneRef.current = null;
      huyChuyenDongKhungCard();

      const cardEl = cardRef.current;
      const exitHost = exitLayerRef.current;
      const activeBody = activeBodyRef.current;
      const copyEl = copyRef.current;
      const manualKeyEl = manualKeyRef.current;
      const actionsEl = actionsRef.current;

      if (cardEl) {
        const nextH = cardEl.getBoundingClientRect().height;
        lastSettledHeightRef.current = nextH;

        if (!mucTinh && giam && activeBody && typeof activeBody.animate === 'function') {
          // Chế độ giảm chuyển động hệ điều hành (không phải data-ui-level="0"): chỉ hòa tan độ mờ êm dịu, không dịch chuyển
          const seq = cardAnimSeqRef.current;
          if (exitHost && exitClone && typeof exitClone.node.animate === 'function') {
            exitHost.appendChild(exitClone.node);
            const outAnim = exitClone.node.animate(
              [{ opacity: exitClone.startOpacity }, { opacity: 0 }],
              { duration: reducedOutMs, easing: easeFade, fill: 'forwards' },
            );
            contentAnimRefs.current.push(outAnim);
            void outAnim.finished.catch(() => undefined).finally(() => {
              if (cardAnimSeqRef.current !== seq) return;
              exitClone.node.remove();
            });
          }
          const inAnim = activeBody.animate([{ opacity: 0 }, { opacity: 1 }], {
            duration: reducedInMs,
            easing: easeFade,
            fill: 'backwards',
          });
          contentAnimRefs.current.push(inAnim);
        } else if (!giam && prevH && prevH > 0 && typeof cardEl.animate === 'function') {
          const deltaH = nextH - prevH;
          const absDelta = Math.abs(deltaH);
          const coDoiChieuCao = absDelta > 1.5;
          const dangCoLai = deltaH < 0;
          // Biên độ đổi chiều cao lớn (Intro <-> QR ~320px, QR <-> OTP ~240px) dùng --duration-modal (320ms/215ms/0ms)
          // để đường bo góc đáy thẻ trượt êm một mạch và đồng pha 1:1 với nhịp morph QR <-> OTP
          const duration =
            laMorphQrOtp || absDelta > 80 ? modalMs : dangCoLai ? closeMs : openMs;
          const seq = cardAnimSeqRef.current;

          if (duration > 0) {
            // 1a. Lớp cũ tan mượt:
            // - Khi mở rộng (Intro → QR): tan gọn (~34% thời lượng) để nút xanh cũ biến mất sạch trước khi khung QR hiện rõ.
            // - Khi thu gọn (QR → Intro / QR → OTP): tan êm (~52% thời lượng) và cuốn lên trên cùng nhịp thu để không hở khoảng trắng rỗng.
            if (exitHost && exitClone && typeof exitClone.node.animate === 'function') {
              exitHost.appendChild(exitClone.node);
              const exitMs = Math.max(105, Math.round(duration * (dangCoLai ? 0.52 : 0.34)));
              const exitShiftY = dangCoLai ? -12 : -6;
              const exitGeomAnim = exitClone.node.animate(
                [
                  { transform: 'translate3d(0, 0, 0) scale(1)' },
                  { transform: `translate3d(0, ${exitShiftY}px, 0) scale(0.985)` },
                ],
                { duration: exitMs, easing: dangCoLai ? ease : easeOut, fill: 'forwards' },
              );
              const exitFadeAnim = exitClone.node.animate(
                [{ opacity: exitClone.startOpacity }, { opacity: 0 }],
                { duration: exitMs, easing: easeFade, fill: 'forwards' },
              );
              contentAnimRefs.current.push(exitGeomAnim, exitFadeAnim);
              void Promise.all([
                exitGeomAnim.finished.catch(() => undefined),
                exitFadeAnim.finished.catch(() => undefined),
              ]).finally(() => {
                if (cardAnimSeqRef.current !== seq) return;
                exitClone.node.remove();
              });
            }

            // 1b. Đường viền bo góc khung thẻ trượt mượt bằng GPU clip-path
            if (coDoiChieuCao) {
              const cardRadius = docBoGocPhanTu(cardEl, '18px');
              if (dangCoLai) {
                cardEl.style.minHeight = `${Math.ceil(prevH)}px`;
                const heldH = cardEl.getBoundingClientRect().height;
                const startBottom = Math.max(0, heldH - prevH);
                const endBottom = Math.max(0, heldH - nextH);

                const anim = cardEl.animate(
                  [
                    { clipPath: `inset(0px 0px ${startBottom.toFixed(2)}px 0px round ${cardRadius})` },
                    { clipPath: `inset(0px 0px ${endBottom.toFixed(2)}px 0px round ${cardRadius})` },
                  ],
                  { duration, easing: ease, fill: 'forwards' },
                );
                cardClipAnimRef.current = anim;
                void anim.finished.catch(() => undefined).finally(() => {
                  if (cardAnimSeqRef.current !== seq) return;
                  cardEl.style.minHeight = '';
                  try {
                    anim.cancel();
                  } catch {
                    // Bỏ qua nếu hoạt ảnh đã bị hủy
                  }
                  if (cardClipAnimRef.current === anim) {
                    cardClipAnimRef.current = null;
                  }
                });
              } else {
                const anim = cardEl.animate(
                  [
                    { clipPath: `inset(0px 0px ${deltaH.toFixed(2)}px 0px round ${cardRadius})` },
                    { clipPath: `inset(0px 0px 0px 0px round ${cardRadius})` },
                  ],
                  { duration, easing: ease },
                );
                cardClipAnimRef.current = anim;
                void anim.finished.catch(() => undefined).finally(() => {
                  if (cardClipAnimRef.current === anim) {
                    cardClipAnimRef.current = null;
                  }
                });
              }
            }

            // 1c. Lớp nội dung mới trượt ĐỒNG CHIỀU dòng chảy mở/thu:
            // - Mở rộng (mép đáy đi xuống): nội dung trượt nhẹ xuống (-10px → 0) kèm scale(0.985 → 1).
            // - Thu gọn (mép đáy đi lên): nội dung trượt nhẹ lên (+12px → 0) kèm scale(0.985 → 1).
            const enterDelay = Math.round(duration * (dangCoLai ? 0.14 : 0.18));
            const enterMs = Math.max(155, duration - Math.round(enterDelay * 0.45));
            if (!laMorphQrOtp && activeBody && typeof activeBody.animate === 'function') {
              activeBody.style.transformOrigin = 'top center';
              const enterShiftY = dangCoLai ? 12 : -10;
              const geomAnim = activeBody.animate(
                [
                  { transform: `translate3d(0, ${enterShiftY}px, 0) scale(0.985)` },
                  { transform: 'translate3d(0, 0, 0) scale(1)' },
                ],
                { duration: enterMs, delay: enterDelay, easing: ease, fill: 'backwards' },
              );
              const fadeAnim = activeBody.animate(
                [{ opacity: 0 }, { opacity: 1 }],
                { duration: Math.max(140, Math.round(enterMs * 0.85)), delay: enterDelay, easing: easeFade, fill: 'backwards' },
              );
              contentAnimRefs.current.push(geomAnim, fadeAnim);
            } else if (laMorphQrOtp) {
              // Giữ sân khấu QR/OTP hiện 100% để morph bay liền mạch;
              // tiêu đề, khóa thủ công & cụm nút đáy trượt đồng chiều theo mép đáy thẻ
              const copyShiftY = dangCoLai ? 6 : -6;
              const bottomShiftY = dangCoLai ? 16 : -14;
              const morphMs = Math.max(155, Math.round(duration * 0.78));
              if (copyEl && typeof copyEl.animate === 'function') {
                const a = copyEl.animate(
                  [
                    { opacity: 0, transform: `translate3d(0, ${copyShiftY}px, 0)` },
                    { opacity: 1, transform: 'translate3d(0, 0, 0)' },
                  ],
                  { duration: morphMs, delay: enterDelay, easing: ease, fill: 'backwards' },
                );
                contentAnimRefs.current.push(a);
              }
              if (manualKeyEl && typeof manualKeyEl.animate === 'function') {
                const a = manualKeyEl.animate(
                  [
                    { opacity: 0, transform: `translate3d(0, ${bottomShiftY}px, 0) scale(0.988)` },
                    { opacity: 1, transform: 'translate3d(0, 0, 0) scale(1)' },
                  ],
                  { duration: morphMs, delay: enterDelay, easing: ease, fill: 'backwards' },
                );
                contentAnimRefs.current.push(a);
              }
              if (actionsEl && typeof actionsEl.animate === 'function') {
                const actionDelay = enterDelay + (manualKeyEl && !dangCoLai ? 22 : 0);
                const a = actionsEl.animate(
                  [
                    { opacity: 0, transform: `translate3d(0, ${bottomShiftY}px, 0) scale(0.988)` },
                    { opacity: 1, transform: 'translate3d(0, 0, 0) scale(1)' },
                  ],
                  { duration: morphMs, delay: actionDelay, easing: ease, fill: 'backwards' },
                );
                contentAnimRefs.current.push(a);
              }
            }
          }
        }
      }
    } else {
      prevCardHeightRef.current = null;
      pendingExitCloneRef.current = null;
      if (cardRef.current) {
        lastSettledHeightRef.current = Math.max(
          0,
          cardRef.current.getBoundingClientRect().height - docClipBottomDangChay(cardRef.current),
        );
      }
    }

    // 2. Xử lý morph đặc trưng QR -> ô OTP 1 và ngược lại
    if (morphRafRef.current !== null) {
      window.cancelAnimationFrame(morphRafRef.current);
      morphRafRef.current = null;
    }

    if (morph && !giam && modalMs > 0) {
      if (morph.loai === 'qr-to-otp' && buocHienTai === 'otp') {
        const slot0Box = doBoxTuongDoi(slotRefs.current[0] ?? null);
        if (slot0Box) {
          // Đặt tức thì 4 góc ở đúng vị trí QR cũ ở khung 0, rồi trượt mượt sang ô OTP 1 ở khung rAF tiếp theo
          datKhungGoc(morph.qrBox, {
            hien: true,
            mau: 'neutral',
            pad: PAD_GOC_QR,
            cornerRadiusCss: BO_GOC_QR_TOKEN,
            instant: true,
          });
          morphRafRef.current = window.requestAnimationFrame(() => {
            morphRafRef.current = null;
            const latestSlot0 = doBoxTuongDoi(slotRefs.current[0] ?? null) ?? slot0Box;
            datKhungGoc(latestSlot0, {
              hien: true,
              mau: 'primary',
              pad: PAD_GOC_OTP,
              cornerRadiusCss: BO_GOC_OTP_TOKEN,
              durationMs: modalMs,
            });
          });

          // Ảnh QR bay thu nhỏ & mờ dần vào đúng tâm ô OTP 1
          const host = ghostHostRef.current;
          if (host) {
            host.innerHTML = '';
            const ghost = document.createElement('img');
            ghost.src = morph.qrDataUrl;
            ghost.alt = '';
            ghost.setAttribute('aria-hidden', 'true');
            ghost.style.cssText = `
              position:absolute;
              left:${slot0Box.left}px;
              top:${slot0Box.top}px;
              width:${slot0Box.width}px;
              height:${slot0Box.height}px;
              border-radius:var(--radius-otp);
              background:#ffffff;
              padding:3px;
              object-fit:contain;
              transform-origin:top left;
              pointer-events:none;
              will-change:transform,opacity;
            `;
            host.appendChild(ghost);
            const dx = morph.qrBox.left - slot0Box.left;
            const dy = morph.qrBox.top - slot0Box.top;
            const sx = morph.qrBox.width / slot0Box.width;
            const sy = morph.qrBox.height / slot0Box.height;
            const anim = ghost.animate(
              [
                {
                  transform: `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0) scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`,
                  opacity: 1,
                },
                {
                  transform: 'translate3d(0, 0, 0) scale(1, 1)',
                  opacity: 0,
                },
              ],
              { duration: modalMs, easing: ease, fill: 'forwards' },
            );
            anim.onfinish = () => ghost.remove();
            anim.oncancel = () => ghost.remove();
          }

          // Ô OTP 1 hiện êm dưới bóng QR đang thu gọn, các ô 2..6 tiếp nối nhịp nhàng
          const slot0El = slotRefs.current[0];
          if (slot0El && typeof slot0El.animate === 'function') {
            slot0El.animate(
              [{ opacity: 0.35 }, { opacity: 1 }],
              { duration: Math.max(140, Math.round(modalMs * 0.65)), easing: easeFade, fill: 'backwards' },
            );
          }
          for (let i = 1; i < SO_O_OTP; i += 1) {
            const slotEl = slotRefs.current[i];
            if (slotEl && typeof slotEl.animate === 'function') {
              slotEl.animate(
                [
                  { opacity: 0, transform: 'scale(0.92)' },
                  { opacity: 1, transform: 'scale(1)' },
                ],
                { duration: openMs, delay: 32 + (i - 1) * 20, easing: ease, fill: 'backwards' },
              );
            }
          }
          return;
        }
      }

      if (morph.loai === 'otp-to-qr' && buocHienTai === 'qr') {
        const qrBox = doBoxTuongDoi(qrFrameRef.current);
        if (qrBox) {
          datKhungGoc(morph.slotBox, {
            hien: true,
            mau: 'primary',
            pad: PAD_GOC_OTP,
            cornerRadiusCss: BO_GOC_OTP_TOKEN,
            instant: true,
          });
          morphRafRef.current = window.requestAnimationFrame(() => {
            morphRafRef.current = null;
            const latestQr = doBoxTuongDoi(qrFrameRef.current) ?? qrBox;
            datKhungGoc(latestQr, {
              hien: true,
              mau: 'neutral',
              pad: PAD_GOC_QR,
              cornerRadiusCss: BO_GOC_QR_TOKEN,
              durationMs: modalMs,
            });
          });

          const qrEl = qrFrameRef.current;
          if (qrEl && typeof qrEl.animate === 'function') {
            const dx = morph.slotBox.left + morph.slotBox.width / 2 - (qrBox.left + qrBox.width / 2);
            const dy = morph.slotBox.top + morph.slotBox.height / 2 - (qrBox.top + qrBox.height / 2);
            const scale = Math.max(0.22, morph.slotBox.width / qrBox.width);
            qrEl.animate(
              [
                {
                  transform: `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`,
                  opacity: 0.15,
                },
                {
                  transform: 'translate3d(0, 0, 0) scale(1)',
                  opacity: 1,
                },
              ],
              { duration: modalMs, easing: ease },
            );
          }
          return;
        }
      }
    }

    dongBoKhungGocHienTai(buocCu !== buocHienTai);
  }, [buocHienTai, datKhungGoc, doBoxTuongDoi, dongBoKhungGocHienTai, huyChuyenDongKhungCard]);

  // Cập nhật khung 4 góc khi người dùng gõ hoặc di chuyển con trỏ trên dải OTP
  useLayoutEffect(() => {
    if (buocHienTai !== 'otp' && buocHienTai !== 'disable-otp') return;
    if (morphRafRef.current !== null) return;
    dongBoKhungGocHienTai(false, 190);
  }, [buocHienTai, oConTro, dangBan, laHieuUngLoi, dongBoKhungGocHienTai]);

  // Giữ 4 góc luôn khớp 0px khi thay đổi chiều rộng khung / xoay màn hình (bỏ qua biến đổi chiều cao khi chuyển bước)
  useEffect(() => {
    const stageEl = stageRef.current;
    if (!stageEl || typeof ResizeObserver === 'undefined') return;
    lastStageWidthRef.current = stageEl.clientWidth;
    const ro = new ResizeObserver(() => {
      const nextW = stageEl.clientWidth;
      if (Math.abs(nextW - lastStageWidthRef.current) < 0.5) return;
      lastStageWidthRef.current = nextW;
      dongBoKhungGocHienTai(true);
    });
    ro.observe(stageEl);
    return () => ro.disconnect();
  }, [dongBoKhungGocHienTai]);

  // Gửi xác nhận mã 6 chữ số (dùng chung cho tự gửi ở số thứ 6 hoặc nhấn Enter/nút)
  const guiXacNhanMa = useCallback(
    async (maSach: string) => {
      if (voHieu || dangGuiAutoRef.current || dangBan || dangQuetLoi) return;
      if (maSach.length !== SO_O_OTP) {
        setLoiOtp('Vui lòng nhập đủ 6 chữ số từ ứng dụng xác thực.');
        otpInputRef.current?.focus({ preventScroll: true });
        return;
      }

      if (buocHienTai === 'disable-otp') {
        setLoiOtp(null);
        const loi = await onYeuCauTat(maSach);
        if (loi) {
          kichHoatChuoiLoiOtp(loi);
        }
        return;
      }

      if (buocHienTai !== 'otp') return;
      dangGuiAutoRef.current = true;
      setDangXacThucNoiBo(true);
      setLoiOtp(null);
      try {
        const loi = await onXacNhanBat(maSach);
        if (loi) {
          kichHoatChuoiLoiOtp(loi);
        } else {
          chupHinhHocCardTruocChuyen();
          pendingMorphRef.current = { loai: 'otp-to-enabled' };
          setVuaBatThanhCong(true);
          setMaOtp('');
          setOConTro(0);
          setLoiOtp(null);
        }
      } finally {
        dangGuiAutoRef.current = false;
        setDangXacThucNoiBo(false);
      }
    },
    [
      buocHienTai,
      chupHinhHocCardTruocChuyen,
      dangBan,
      dangQuetLoi,
      kichHoatChuoiLoiOtp,
      onXacNhanBat,
      onYeuCauTat,
      voHieu,
    ],
  );

  // Chuyển từ QR → nhập 6 chữ số
  const chuyenSangNhapOtp = () => {
    if (voHieu || !mfaSetup) return;
    chupHinhHocCardTruocChuyen({ anQr: true, anGoc: true });
    const qrBox = doBoxTuongDoi(qrFrameRef.current);
    if (qrBox) {
      pendingMorphRef.current = {
        loai: 'qr-to-otp',
        qrBox,
        qrDataUrl: mfaSetup.qrDataUrl,
      };
    }
    setMaOtp('');
    setOConTro(0);
    setLoiOtp(null);
    setLaHieuUngLoi(false);
    setDangQuetLoi(false);
    setBuocSetup('otp');
    requestAnimationFrame(() => {
      otpInputRef.current?.focus({ preventScroll: true });
    });
  };

  // Quay lại từ nhập 6 chữ số → QR
  const quayLaiQr = () => {
    if (voHieu || dangBan) return;
    huyTatCaHenGio();
    chupHinhHocCardTruocChuyen({ anGoc: true });
    const activeSlot = slotRefs.current[Math.max(0, Math.min(SO_O_OTP - 1, oConTro))] ?? slotRefs.current[0] ?? null;
    const slotBox = doBoxTuongDoi(activeSlot);
    if (slotBox) {
      pendingMorphRef.current = { loai: 'otp-to-qr', slotBox };
    }
    setMaOtp('');
    setOConTro(0);
    setLoiOtp(null);
    setLaHieuUngLoi(false);
    setDangQuetLoi(false);
    setBuocSetup('qr');
  };

  const xuLyHuyThietLap = () => {
    if (voHieu || dangBan) return;
    huyTatCaHenGio();
    chupHinhHocCardTruocChuyen();
    setMaOtp('');
    setOConTro(0);
    setLoiOtp(null);
    setBuocSetup('qr');
    onHuyThietLap();
  };

  const batDauTat = () => {
    if (voHieu || dangBan) return;
    chupHinhHocCardTruocChuyen();
    setVuaBatThanhCong(false);
    setMaOtp('');
    setOConTro(0);
    setLoiOtp(null);
    setLaHieuUngLoi(false);
    setDangQuetLoi(false);
    setDangMoTat(true);
    requestAnimationFrame(() => {
      otpInputRef.current?.focus({ preventScroll: true });
    });
  };

  const quayLaiDaBat = () => {
    if (voHieu || dangBan) return;
    huyTatCaHenGio();
    chupHinhHocCardTruocChuyen();
    setMaOtp('');
    setOConTro(0);
    setLoiOtp(null);
    setLaHieuUngLoi(false);
    setDangQuetLoi(false);
    setDangMoTat(false);
  };

  async function saoChepKhoa() {
    if (!mfaSetup) return;
    const giaTriSach = mfaSetup.secretThuCong.replace(/\s+/g, '');
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(giaTriSach);
      } else if (typeof document !== 'undefined') {
        const ta = document.createElement('textarea');
        ta.value = giaTriSach;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      setDaSaoChep(true);
      thongBao.thanhCong('Đã sao chép khóa thiết lập thủ công.');
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => {
        copyTimerRef.current = null;
        setDaSaoChep(false);
      }, 2000);
    } catch {
      thongBao.loi('Không thể sao chép tự động.', {
        description: 'Vui lòng chọn mã và nhấn Ctrl+C để sao chép thủ công.',
      });
    }
  }

  const capNhatGiaTriOtp = (raw: string) => {
    if (dangQuetLoi || dangBan) return;
    const sach = locGiaTriNhap(raw, 'chu-so').slice(0, SO_O_OTP);
    setMaOtp(sach);
    if (loiOtp) setLoiOtp(null);
    if (laHieuUngLoi) setLaHieuUngLoi(false);
    setOConTro(Math.min(sach.length, SO_O_OTP - 1));

    if (sach.length === SO_O_OTP && buocHienTai === 'otp') {
      datHenGio(() => {
        void guiXacNhanMa(sach);
      }, 110);
    }
  };

  const timChiSoOTheoToaDo = (clientX: number): number => {
    let ganNhat = 0;
    let minD = Number.POSITIVE_INFINITY;
    for (let i = 0; i < SO_O_OTP; i += 1) {
      const rect = slotRefs.current[i]?.getBoundingClientRect();
      if (!rect) continue;
      if (clientX >= rect.left && clientX <= rect.right) return i;
      const d = Math.abs(clientX - (rect.left + rect.width / 2));
      if (d < minD) {
        minD = d;
        ganNhat = i;
      }
    }
    return ganNhat;
  };

  const tieuDe =
    buocHienTai === 'intro'
      ? 'Xác thực 2 lớp'
      : buocHienTai === 'qr'
        ? 'Quét mã để bật xác thực 2 lớp'
        : buocHienTai === 'otp'
          ? 'Nhập mã 6 chữ số'
          : buocHienTai === 'enabled'
            ? 'Tài khoản đã được bảo vệ'
            : 'Nhập mã 6 chữ số để tắt';

  const phuDe =
    loiOtp && (buocHienTai === 'otp' || buocHienTai === 'disable-otp')
      ? loiOtp
      : dangBan && (buocHienTai === 'otp' || buocHienTai === 'disable-otp')
        ? 'Đang xác thực mã...'
        : buocHienTai === 'intro'
          ? 'Dùng Google hoặc Microsoft Authenticator để thêm lớp mã 6 chữ số mỗi khi đăng nhập.'
          : buocHienTai === 'enabled'
            ? 'Yêu cầu mã 6 chữ số mỗi khi đăng nhập mới'
            : 'Mở ứng dụng xác thực của bạn';

  const dangBaoLoiPhuDe = Boolean(
    loiOtp && (buocHienTai === 'otp' || buocHienTai === 'disable-otp'),
  );

  const laNgan = kieuKhung === 'ngan-cai-dat';

  const styleKhungGocBanDau: CSSProperties = {
    opacity: 0,
  };

  return (
    <div
      ref={cardRef}
      data-mfa-card="true"
      className={cn(
        'relative isolate w-full',
        laNgan
          ? 'rounded-[var(--radius-card-sheet)] bg-[var(--bg-settings-cell)] p-4'
          : 'mac-card mx-auto max-w-[440px] p-5 sm:p-6',
      )}
    >
      {/* Lớp thoát crossfade của bước cũ trong khi khung co giãn bằng GPU clip-path */}
      <div
        ref={exitLayerRef}
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute inset-x-0 top-0 z-0 select-none',
          laNgan ? 'p-4' : 'p-5 sm:p-6',
        )}
      />

      {/* Lớp nội dung hiện hành */}
      <div ref={activeBodyRef} className="relative z-[1]">
        {/* Phần tiêu đề & phụ đề đồng bộ căn giữa */}
        <div ref={copyRef} className="space-y-1.5 text-center">
          {buocHienTai === 'intro' ? (
            <div className="mb-1 flex justify-center">
              <span className="inline-flex items-center rounded-full bg-[var(--bg-subtle)] px-2.5 py-0.5 text-[length:var(--text-caption)] font-normal text-[var(--text-primary)] opacity-80">
                Chưa bật
              </span>
            </div>
          ) : null}
          <h3 className="text-[length:var(--text-subheading)] font-semibold leading-snug tracking-[-0.015em] text-[var(--text-primary)] text-balance">
            {tieuDe}
          </h3>
          <p
            key={`${buocHienTai}-${dangBaoLoiPhuDe ? 'err' : 'ok'}`}
            id={dangBaoLoiPhuDe ? errId : undefined}
            role={dangBaoLoiPhuDe ? 'alert' : undefined}
            aria-live={dangBaoLoiPhuDe ? 'polite' : undefined}
            className={cn(
              'text-[length:var(--text-caption)] leading-relaxed text-pretty',
              dangBaoLoiPhuDe
                ? 'mac-mfa-copy-in font-medium text-[var(--error)]'
                : 'font-normal text-[var(--text-primary)] opacity-75',
            )}
          >
            {phuDe}
          </p>
        </div>

      {/* Sân khấu trung tâm chứa khung định vị 4 góc GPU + QR / dải 6 ô OTP / thanh viên thuốc xanh */}
      <div
        ref={stageRef}
        className={cn(
          'relative',
          buocHienTai === 'intro' ? 'mt-0' : 'mt-5',
        )}
      >
        {/* Lớp chứa ảnh QR bay thu gọn vào ô OTP số 1 */}
        <div ref={ghostHostRef} aria-hidden="true" className="pointer-events-none absolute inset-0 z-10" />

        {/* 4 góc định vị GPU độc lập (⌜ ⌝ ⌞ ⌟) — bo góc đồng tâm theo token (QR 14+4=18px, OTP 14+2=16px) */}
        <span
          ref={(el) => {
            cornerRefs.current[0] = el;
          }}
          aria-hidden="true"
          style={styleKhungGocBanDau}
          className="mac-mfa-corner mac-mfa-corner-tl z-20 border-l-[2.25px] border-t-[2.25px] border-current"
        />
        <span
          ref={(el) => {
            cornerRefs.current[1] = el;
          }}
          aria-hidden="true"
          style={styleKhungGocBanDau}
          className="mac-mfa-corner mac-mfa-corner-tr z-20 border-r-[2.25px] border-t-[2.25px] border-current"
        />
        <span
          ref={(el) => {
            cornerRefs.current[2] = el;
          }}
          aria-hidden="true"
          style={styleKhungGocBanDau}
          className="mac-mfa-corner mac-mfa-corner-bl z-20 border-b-[2.25px] border-l-[2.25px] border-current"
        />
        <span
          ref={(el) => {
            cornerRefs.current[3] = el;
          }}
          aria-hidden="true"
          style={styleKhungGocBanDau}
          className="mac-mfa-corner mac-mfa-corner-br z-20 border-b-[2.25px] border-r-[2.25px] border-current"
        />

        {/* Bước QR: Mã QR trong vùng yên tĩnh trắng (6px + 8px = 14px) đồng tâm với 4 góc (14px + 4px = 18px) */}
        {buocHienTai === 'qr' && mfaSetup ? (
          <div className="flex flex-col items-center gap-4 pt-2 pb-1">
            <div
              ref={qrFrameRef}
              data-mfa-qr-frame="true"
              className="relative rounded-[var(--radius-item)] bg-[var(--preview-paper-bg)] p-2 shadow-[var(--shadow-subtle)]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                ref={qrImgRef}
                src={mfaSetup.qrDataUrl}
                alt="Mã QR thiết lập xác thực 2 lớp"
                width={176}
                height={176}
                className="block h-[176px] w-[176px] rounded-[var(--radius-checkbox)]"
              />
            </div>

            <div ref={manualKeyRef} className="w-full space-y-1">
              <p className="px-1 text-[length:var(--text-caption)] font-medium text-[var(--text-primary)] opacity-75">
                Hoặc nhập khóa thủ công
              </p>
              <div className="flex min-h-[44px] items-center justify-between gap-2 rounded-[var(--radius-pill)] bg-[var(--bg-surface)] py-1 pl-4 pr-1 dark:bg-[var(--bg-canvas)]">
                <code
                  title={mfaSetup.secretThuCong}
                  className="min-w-0 flex-1 break-all font-mono text-[length:var(--text-caption)] font-medium tracking-[0.06em] tabular-nums text-[var(--text-primary)] select-all"
                >
                  {dinhDangKhoaThuCong(mfaSetup.secretThuCong)}
                </code>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      type="button"
                      data-ripple="true"
                      data-copied={daSaoChep ? 'true' : 'false'}
                      disabled={voHieu}
                      onClick={() => void saoChepKhoa()}
                      aria-label={daSaoChep ? 'Đã sao chép khóa bí mật' : 'Sao chép khóa bí mật'}
                      className={cn(
                        "mac-copy-btn relative inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full after:absolute after:-inset-1 after:content-[''] [@media(hover:hover)_and_(pointer:fine)]:after:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]",
                        daSaoChep
                          ? 'bg-transparent opacity-100'
                          : 'text-[var(--text-primary)] opacity-75 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--icon-ghost-hover)] [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-100',
                      )}
                    >
                      <span className="inline-grid place-items-center [&>*]:col-start-1 [&>*]:row-start-1">
                        <Copy
                          className="mac-copy-glyph h-[17px] w-[17px]"
                          pop={false}
                          aria-hidden="true"
                        />
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          className="mac-check-glyph h-[22px] w-[22px]"
                          aria-hidden="true"
                        >
                          <defs>
                            <linearGradient
                              id={copyGradId}
                              x1="3"
                              y1="2"
                              x2="21"
                              y2="22"
                              gradientUnits="userSpaceOnUse"
                            >
                              <stop offset="0%" stopColor="var(--toast-success-from)" />
                              <stop offset="52%" stopColor="var(--toast-success-mid)" />
                              <stop offset="100%" stopColor="var(--toast-success-to)" />
                            </linearGradient>
                            <linearGradient
                              id={copySheenId}
                              x1="12"
                              y1="2.5"
                              x2="12"
                              y2="11"
                              gradientUnits="userSpaceOnUse"
                            >
                              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.44" />
                              <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
                            </linearGradient>
                          </defs>
                          <circle cx="12" cy="12" r="10.25" fill={`url(#${copyGradId})`} />
                          <ellipse cx="12" cy="6.6" rx="6.4" ry="3.2" fill={`url(#${copySheenId})`} />
                          <path
                            d="M7.65 12.35L10.55 15.25L16.55 9.15"
                            stroke="#ffffff"
                            strokeWidth={2.35}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            pathLength={1}
                            className="mac-check-stroke"
                          />
                        </svg>
                      </span>
                    </button>
                  </TooltipTrigger>
                  <TooltipContent side="top">
                    {daSaoChep ? 'Đã sao chép' : 'Sao chép khóa'}
                  </TooltipContent>
                </Tooltip>
                <span className="sr-only" aria-live="polite">
                  {daSaoChep ? 'Đã sao chép khóa bí mật.' : ''}
                </span>
              </div>
            </div>
          </div>
        ) : null}

        {/* Bước nhập 6 chữ số (dùng chung cho Bật & Tắt 2FA) */}
        {buocHienTai === 'otp' || buocHienTai === 'disable-otp' ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void guiXacNhanMa(maOtp);
            }}
            noValidate
          >
            <div ref={otpStripRef} className="relative w-full py-1">
              <label htmlFor={inputId} className="sr-only">
                Mã xác thực 6 chữ số
              </label>
              <input
                ref={otpInputRef}
                id={inputId}
                data-otp="true"
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                autoComplete="one-time-code"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                maxLength={SO_O_OTP}
                value={maOtp}
                disabled={voHieu}
                readOnly={dangBan || dangQuetLoi}
                aria-busy={dangBan || undefined}
                tabIndex={voHieu ? -1 : 0}
                aria-invalid={dangBaoLoiPhuDe || undefined}
                aria-describedby={dangBaoLoiPhuDe ? errId : undefined}
                onFocus={() => {
                  setDangFocusOtp(true);
                  setOConTro(Math.min(maOtp.length, SO_O_OTP - 1));
                }}
                onBlur={() => setDangFocusOtp(false)}
                onPointerDown={(e) => {
                  if (voHieu || dangBan || dangQuetLoi) return;
                  const idx = timChiSoOTheoToaDo(e.clientX);
                  setOConTro(Math.min(idx, Math.min(maOtp.length, SO_O_OTP - 1)));
                }}
                onKeyDown={(e) => {
                  if (voHieu || dangBan || dangQuetLoi) return;
                  if (dangGoImeRef.current || e.nativeEvent.isComposing) return;
                  if (e.key === 'ArrowLeft') {
                    e.preventDefault();
                    setOConTro((c) => Math.max(0, c - 1));
                    return;
                  }
                  if (e.key === 'ArrowRight') {
                    e.preventDefault();
                    setOConTro((c) => Math.min(Math.min(maOtp.length, SO_O_OTP - 1), c + 1));
                    return;
                  }
                  if (e.key === 'Backspace') {
                    if (maOtp.length > 0) {
                      e.preventDefault();
                      const next = maOtp.slice(0, -1);
                      setMaOtp(next);
                      setOConTro(Math.min(next.length, SO_O_OTP - 1));
                      if (loiOtp) setLoiOtp(null);
                    }
                    return;
                  }
                  if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
                    if (!/^[0-9]$/.test(e.key)) {
                      e.preventDefault();
                      return;
                    }
                    if (maOtp.length >= SO_O_OTP) {
                      e.preventDefault();
                      const next = `${maOtp.slice(0, oConTro)}${e.key}${maOtp.slice(oConTro + 1)}`.slice(
                        0,
                        SO_O_OTP,
                      );
                      capNhatGiaTriOtp(next);
                    }
                  }
                }}
                onPaste={(e) => {
                  e.preventDefault();
                  const text = e.clipboardData.getData('text');
                  capNhatGiaTriOtp(text);
                }}
                onCompositionStart={() => {
                  dangGoImeRef.current = true;
                }}
                onCompositionEnd={(e) => {
                  dangGoImeRef.current = false;
                  capNhatGiaTriOtp(e.currentTarget.value);
                }}
                onChange={(e) => {
                  if (dangGoImeRef.current) return;
                  capNhatGiaTriOtp(e.target.value);
                }}
                className="absolute inset-0 z-10 h-full w-full cursor-text rounded-[var(--radius-otp)] border-0 bg-transparent text-transparent caret-transparent opacity-0 outline-none select-none disabled:cursor-not-allowed"
              />

              <div aria-hidden="true" className="pointer-events-none grid grid-cols-6 gap-1.5 sm:gap-2">
                {Array.from({ length: SO_O_OTP }, (_, idx) => {
                  const kyTu = maOtp[idx] ?? '';
                  const laOChon = dangFocusOtp && !dangBan && !dangQuetLoi && idx === oConTro;
                  return (
                    <div
                      key={idx}
                      ref={(el) => {
                        slotRefs.current[idx] = el;
                      }}
                      data-active={laOChon ? 'true' : undefined}
                      data-filled={kyTu ? 'true' : undefined}
                      className={cn(
                        'relative flex h-[50px] items-center justify-center rounded-[var(--radius-otp)] font-mono text-[length:var(--text-otp)] font-semibold tabular-nums select-none transition-[background-color,color,opacity] duration-[var(--duration-fast)] ease-[var(--ease-out)]',
                        laHieuUngLoi
                          ? 'bg-[var(--error-soft)] text-[var(--error)]'
                          : 'bg-[var(--bg-control)] text-[var(--text-primary)]',
                        dangBan && 'opacity-75',
                      )}
                    >
                      {kyTu ? (
                        <span key={`${idx}-${kyTu}`} className="mac-otp-digit-in leading-none">
                          {kyTu}
                        </span>
                      ) : laOChon ? (
                        <span
                          aria-hidden="true"
                          className="mac-otp-caret h-5 w-[1.75px] rounded-full bg-[var(--primary)]"
                        />
                      ) : null}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Cụm nút hành động cho bước nhập mã */}
            <div ref={actionsRef} className="mt-4 space-y-2">
              {buocHienTai === 'disable-otp' ? (
                <>
                  <Button
                    type="submit"
                    variant="destructive"
                    size="lg"
                    dangTai={dangXuLy}
                    disabled={voHieu || dangQuetLoi}
                    onMouseDown={(e) => e.preventDefault()}
                    className="w-full"
                  >
                    Tắt xác thực 2 lớp
                  </Button>
                  <Button
                    type="button"
                    variant="control"
                    size="lg"
                    disabled={voHieu || dangBan}
                    onClick={quayLaiDaBat}
                    className="w-full"
                  >
                    Quay lại
                  </Button>
                </>
              ) : (
                <Button
                  type="button"
                  variant="control"
                  size="lg"
                  disabled={voHieu || dangBan}
                  onClick={quayLaiQr}
                  className="w-full"
                >
                  Quay lại
                </Button>
              )}
            </div>
          </form>
        ) : null}

        {/* Bước đã bật bảo vệ: thanh viên thuốc xanh đồng bộ hệt nút chính + nút Tắt bên dưới */}
        {buocHienTai === 'enabled' ? (
          <div className="space-y-2.5">
            <div
              role="status"
              className={cn(
                'relative flex min-h-[var(--control-h-button-lg)] w-full items-center justify-center overflow-hidden rounded-[var(--radius-pill)] bg-[var(--primary-solid)] px-6 text-[length:var(--text-button-lg)] font-semibold text-[var(--text-on-primary)] shadow-[var(--shadow-subtle)] select-none',
                vuaBatThanhCong && 'mac-mfa-protected-bar',
              )}
            >
              {vuaBatThanhCong ? (
                <span
                  aria-hidden="true"
                  className="mac-mfa-pulse-pill pointer-events-none absolute h-2.5 w-36 rounded-full bg-[var(--text-on-primary)]"
                />
              ) : null}
              <span
                className={cn(
                  'inline-flex items-center justify-center gap-2',
                  vuaBatThanhCong && 'mac-mfa-protected-label',
                )}
              >
                <ShieldCheck className="h-[19px] w-[19px] shrink-0" aria-hidden="true" />
                <span>Đã bật xác thực 2 lớp</span>
              </span>
            </div>

            <div ref={actionsRef}>
              <Button
                type="button"
                variant="control"
                size="lg"
                disabled={voHieu}
                onClick={batDauTat}
                className="w-full"
              >
                Tắt xác thực 2 lớp
              </Button>
            </div>
          </div>
        ) : null}
      </div>

      {/* Cụm nút hành động cho bước intro & QR */}
      {buocHienTai === 'intro' ? (
        <div ref={actionsRef} className="mt-4">
          <Button
            type="button"
            size="lg"
            dangTai={dangThietLap}
            disabled={voHieu}
            onClick={() => {
              chupHinhHocCardTruocChuyen();
              void onBatDauThietLap();
            }}
            className="w-full"
          >
            Bật xác thực 2 lớp
          </Button>
        </div>
      ) : null}

      {buocHienTai === 'qr' ? (
        <div ref={actionsRef} className="mt-4 space-y-2">
          <Button
            type="button"
            size="lg"
            disabled={voHieu}
            onClick={chuyenSangNhapOtp}
            className="w-full"
          >
            Tôi đã quét mã
          </Button>
          <Button
            type="button"
            variant="control"
            size="lg"
            disabled={voHieu}
            onClick={xuLyHuyThietLap}
            className="w-full"
          >
            Hủy
          </Button>
        </div>
      ) : null}
      </div>
    </div>
  );
}

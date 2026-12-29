'use client';

import QRCode from 'qrcode';
import { useEffect, useId, useRef, useState } from 'react';
import { toast } from 'sonner';
import { Copy } from '@/components/icons/qltsbv-icons';
import { Button } from '@/components/ui/button';
import { MacFluidDisclosure } from '@/components/ui/mac-fluid-disclosure';
import { OtpInput } from '@/components/ui/otp-input';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';

export interface DuLieuThietLapMfa {
  secretThuCong: string;
  qrDataUrl: string;
}

/**
 * Bộ đệm trong RAM theo người dùng cho phiên thiết lập MFA đang chờ xác nhận:
 * - Không lưu ra localStorage/sessionStorage và KHÔNG tự gọi trước khi người dùng bấm "Bật xác thực 2 lớp"
 *   (vì endpoint POST /xac-thuc/mfa/thiet-lap ghi bí mật mới xuống DB).
 * - Khi người dùng đã khởi tạo rồi bấm Hủy và mở lại (hoặc chuyển giữa Ngăn Cài đặt và /ho-so),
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
        void img.decode().catch(() => undefined).finally(() => {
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

export function KhoiThietLapMfaQr({
  qrDataUrl,
  secretThuCong,
  otpInputId,
  otpInputProps,
  otpError,
  dangXacNhan,
  onSubmit,
  onHuy,
  kieuKhung = 'ngan-cai-dat',
}: {
  qrDataUrl: string;
  secretThuCong: string;
  otpInputId?: string;
  otpInputProps: React.InputHTMLAttributes<HTMLInputElement> & {
    ref?: React.Ref<HTMLInputElement>;
  };
  otpError?: string;
  dangXacNhan: boolean;
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
  onHuy?: () => void;
  kieuKhung?: 'ngan-cai-dat' | 'trang';
}) {
  const autoId = useId();
  const inputId = otpInputId ?? `${autoId}-otp`;
  const errId = `${inputId}-err`;
  const copyGradId = `${autoId}-copy-ok-grad`;
  const copySheenId = `${autoId}-copy-ok-sheen`;
  const [daSaoChep, setDaSaoChep] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  async function saoChepKhoa() {
    const giaTriSach = secretThuCong.replace(/\s+/g, '');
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
      toast.success('Đã sao chép khóa thiết lập thủ công.');
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => {
        timerRef.current = null;
        setDaSaoChep(false);
      }, 2000);
    } catch {
      toast.error('Không thể sao chép tự động.', {
        description: 'Chọn mã và nhấn Ctrl+C để sao chép thủ công.',
      });
    }
  }

  const khoaHienThi = dinhDangKhoaThuCong(secretThuCong);
  const laNgan = kieuKhung === 'ngan-cai-dat';

  const hopQr = (
    <div
      className={cn(
        'flex flex-col items-center gap-2.5',
        laNgan
          ? 'bg-[var(--bg-settings-cell)] px-3.5 py-4'
          : 'rounded-[var(--radius-8)] bg-[var(--bg-canvas)] px-2 py-2.5 sm:p-3',
      )}
    >
      {/* Giữ vùng nền trắng tĩnh (bg-white) riêng quanh ảnh QR để không đảo ngược độ tương phản khi bật Dark Mode */}
      <div className="rounded-[var(--radius-6)] bg-white p-2.5">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={qrDataUrl}
          alt="Mã QR thiết lập xác thực 2 lớp"
          width={184}
          height={184}
          className="block h-[184px] w-[184px] rounded-[var(--radius-checkbox)]"
        />
      </div>
      <p className="text-center text-[length:var(--text-caption)] font-normal leading-snug text-[var(--text-primary)] opacity-75 text-pretty">
        Quét bằng Google hoặc Microsoft Authenticator
      </p>
    </div>
  );

  const hopKhoaThuCong = (
    <div className="space-y-1.5">
      <p className="text-[length:var(--text-label)] font-medium leading-snug text-[var(--text-primary)] opacity-85">
        Hoặc nhập khóa thủ công
      </p>
      <div className="flex min-h-[48px] items-center justify-between gap-2 rounded-[var(--radius-field)] bg-[var(--bg-surface)] dark:bg-[var(--bg-canvas)] py-1.5 pl-3.5 pr-1.5">
        <code
          title={secretThuCong}
          className="min-w-0 flex-1 break-all font-mono text-[length:var(--text-control)] font-medium tracking-[0.06em] tabular-nums text-[var(--text-primary)] select-all"
        >
          {khoaHienThi}
        </code>
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              type="button"
              data-ripple="true"
              data-copied={daSaoChep ? 'true' : 'false'}
              onClick={() => void saoChepKhoa()}
              aria-label={daSaoChep ? 'Đã sao chép khóa bí mật' : 'Sao chép khóa bí mật'}
              className={cn(
                "mac-copy-btn relative inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full after:absolute after:-inset-1 after:content-[''] [@media(hover:hover)_and_(pointer:fine)]:after:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] cursor-pointer",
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
  );

  const [otpErrorGiu, setOtpErrorGiu] = useState(otpError ?? '');
  if (otpError && otpError !== otpErrorGiu) {
    setOtpErrorGiu(otpError);
  }

  const oNhapOtp = (
    <div className="space-y-2">
      <label
        htmlFor={inputId}
        className="block text-[length:var(--text-label)] font-medium leading-snug text-[var(--text-primary)] opacity-85"
      >
        Mã xác thực 6 chữ số
      </label>
      <OtpInput
        id={inputId}
        soO={6}
        autoComplete="one-time-code"
        aria-invalid={Boolean(otpError) || undefined}
        aria-describedby={otpError ? errId : undefined}
        className={laNgan ? undefined : 'max-w-[320px]'}
        {...otpInputProps}
      />
      <MacFluidDisclosure open={Boolean(otpError)} contentClassName="pt-1.5" clipRadius="8px">
        {otpErrorGiu ? (
          <p id={errId} role="alert" aria-live="polite" className="text-[length:var(--text-caption)] font-medium leading-snug text-[var(--error)]">
            {otpErrorGiu}
          </p>
        ) : null}
      </MacFluidDisclosure>
    </div>
  );

  if (laNgan) {
    return (
      <form onSubmit={onSubmit} className="space-y-3.5" noValidate>
        <section aria-label="Thiết lập ứng dụng xác thực" className="space-y-1.5">
          <p className="px-3 text-[length:var(--text-label)] font-semibold leading-snug text-[var(--primary)]">
            Thiết lập ứng dụng xác thực
          </p>
          <div className="flex flex-col gap-[var(--seg-gap)] [&>*]:rounded-[var(--radius-seg-inner)] [&>*:first-child]:rounded-t-[var(--radius-card-sheet)] [&>*:last-child]:rounded-b-[var(--radius-card-sheet)]">
            {hopQr}
            <div className="bg-[var(--bg-settings-cell)] p-3.5">{hopKhoaThuCong}</div>
            <div data-disclosure-card="true" className="bg-[var(--bg-settings-cell)] p-3.5">{oNhapOtp}</div>
          </div>
        </section>

        <div className="space-y-2">
          <Button type="submit" size="lg" dangTai={dangXacNhan} className="w-full">
            Bật xác thực 2 lớp
          </Button>
          {onHuy ? (
            <Button
              type="button"
              variant="control"
              size="lg"
              disabled={dangXacNhan}
              onClick={onHuy}
              className="w-full"
            >
              Hủy
            </Button>
          ) : null}
        </div>
      </form>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="relative z-10 grid grid-cols-1 gap-5 rounded-[var(--radius-card-sheet)] bg-[var(--bg-canvas)] p-4 sm:grid-cols-[232px_minmax(0,1fr)] sm:items-start sm:p-5"
    >
      {hopQr}
      <div className="min-w-0 space-y-4">
        {hopKhoaThuCong}
        {oNhapOtp}
        <div className="flex flex-wrap items-center gap-2 pt-0.5">
          <Button type="submit" size="lg" dangTai={dangXacNhan}>
            Bật xác thực 2 lớp
          </Button>
          {onHuy ? (
            <Button
              type="button"
              variant="control"
              size="lg"
              disabled={dangXacNhan}
              onClick={onHuy}
            >
              Hủy
            </Button>
          ) : null}
        </div>
      </div>
    </form>
  );
}

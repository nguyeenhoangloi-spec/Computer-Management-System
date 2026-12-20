'use client';

import QRCode from 'qrcode';
import { useEffect, useId, useRef, useState } from 'react';
import { toast } from 'sonner';
import { Check, Copy } from '@/components/icons/qltsbv-icons';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';

// Mã QR luôn dùng mực đen #1d1d1f trên nền trắng thuần #ffffff (kể cả Dark Mode) để đảm bảo vùng yên tĩnh ISO/IEC 18004 giúp camera điện thoại quét ổn định
export async function taoAnhQrMfa(otpauthUrl: string): Promise<string> {
  return QRCode.toDataURL(otpauthUrl, {
    width: 400,
    margin: 2,
    errorCorrectionLevel: 'M',
    color: {
      dark: '#1d1d1f',
      light: '#ffffff',
    },
  });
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
      toast.error('Không thể tự động sao chép. Bạn hãy chọn mã và nhấn Ctrl+C.');
    }
  }

  const khoaHienThi = dinhDangKhoaThuCong(secretThuCong);
  const laNgan = kieuKhung === 'ngan-cai-dat';

  const hopQr = (
    <div
      className={cn(
        'flex flex-col items-center gap-2.5 rounded-[16px] px-2 py-2.5',
        laNgan ? 'bg-[var(--bg-settings-cell)]' : 'bg-[var(--bg-canvas)] sm:p-3',
      )}
    >
      {/* Giữ vùng nền trắng tĩnh (bg-white) riêng quanh ảnh QR để không đảo ngược độ tương phản khi bật Dark Mode */}
      <div className="rounded-[14px] bg-white p-2.5">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={qrDataUrl}
          alt="Mã QR thiết lập xác thực hai lớp"
          width={184}
          height={184}
          className="block h-[184px] w-[184px] rounded-[6px]"
        />
      </div>
      <p className="text-center text-[12.5px] leading-snug text-[var(--text-primary)] opacity-65 text-pretty">
        Quét bằng Google hoặc Microsoft Authenticator
      </p>
    </div>
  );

  const hopKhoaThuCong = (
    <div className="space-y-1.5">
      <p className="text-[12.5px] font-medium leading-snug text-[var(--text-primary)] opacity-70">
        Hoặc nhập khóa thủ công
      </p>
      <div className="flex min-h-[48px] items-center justify-between gap-2 rounded-[var(--radius-field)] bg-[var(--bg-surface)] dark:bg-[var(--bg-canvas)] py-1.5 pl-3.5 pr-1.5">
        <code
          title={secretThuCong}
          className="min-w-0 flex-1 break-all font-mono text-[14px] font-semibold tracking-[0.06em] tabular-nums text-[var(--text-primary)] select-all"
        >
          {khoaHienThi}
        </code>
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              type="button"
              data-ripple="true"
              onClick={() => void saoChepKhoa()}
              aria-label={daSaoChep ? 'Đã sao chép khóa bí mật' : 'Sao chép khóa bí mật'}
              className={cn(
                "mac-btn-glass-press relative inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] transition-[background-color,color,opacity,transform] duration-[var(--duration-fast)] ease-[var(--ease-apple)] after:absolute after:-inset-1 after:content-[''] [@media(hover:hover)_and_(pointer:fine)]:after:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] cursor-pointer",
                daSaoChep
                  ? 'bg-[var(--primary-soft)] text-[var(--primary)]'
                  : 'text-[var(--text-primary)] opacity-75 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle-hover)] [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-100',
              )}
            >
              <span className="inline-grid place-items-center [&>*]:col-start-1 [&>*]:row-start-1">
                <Copy
                  className={cn(
                    'h-[17px] w-[17px] transition-[opacity,transform] duration-[var(--duration-fast)] ease-[var(--ease-out)] motion-reduce:scale-100 motion-reduce:transition-opacity',
                    daSaoChep ? 'scale-75 opacity-0' : 'scale-100 opacity-100',
                  )}
                  aria-hidden="true"
                />
                <Check
                  className={cn(
                    'h-[17px] w-[17px] transition-[opacity,transform] duration-[var(--duration-fast)] ease-[var(--ease-out)] motion-reduce:scale-100 motion-reduce:transition-opacity',
                    daSaoChep ? 'scale-100 opacity-100' : 'scale-75 opacity-0',
                  )}
                  strokeWidth={2.4}
                  aria-hidden="true"
                />
              </span>
            </button>
          </TooltipTrigger>
          <TooltipContent side="top">
            {daSaoChep ? 'Đã sao chép' : 'Sao chép khóa'}
          </TooltipContent>
        </Tooltip>
      </div>
    </div>
  );

  const oNhapOtp = (
    <div className="space-y-1.5">
      <label
        htmlFor={inputId}
        className="block text-[13px] font-medium leading-snug text-[var(--text-primary)] opacity-85"
      >
        Mã xác thực 6 chữ số
      </label>
      <Input
        id={inputId}
        kieuNhap="chu-so"
        inputMode="numeric"
        autoComplete="one-time-code"
        maxLength={6}
        placeholder="Nhập mã 6 chữ số"
        aria-invalid={Boolean(otpError) || undefined}
        aria-describedby={otpError ? errId : undefined}
        className="font-mono text-[15px] font-semibold tracking-[0.22em] placeholder:font-sans placeholder:text-[14px] placeholder:font-normal placeholder:tracking-normal"
        {...otpInputProps}
      />
      {otpError ? (
        <p id={errId} role="alert" className="text-xs leading-snug text-[var(--error)]">
          {otpError}
        </p>
      ) : null}
    </div>
  );

  if (laNgan) {
    return (
      <form onSubmit={onSubmit} className="space-y-3.5" noValidate>
        <section aria-label="Thiết lập ứng dụng xác thực" className="space-y-1.5">
          <p className="px-3 text-[12.5px] font-semibold leading-snug text-[var(--primary)]">
            Thiết lập ứng dụng xác thực
          </p>
          <div className="space-y-4 rounded-[18px] bg-[var(--bg-settings-cell)] p-4">
            {hopQr}
            {hopKhoaThuCong}
            {oNhapOtp}
          </div>
        </section>

        <div className="space-y-2">
          <Button type="submit" size="lg" dangTai={dangXacNhan} className="w-full font-semibold">
            Bật xác thực hai lớp
          </Button>
          {onHuy ? (
            <Button
              type="button"
              variant="outline"
              size="lg"
              disabled={dangXacNhan}
              onClick={onHuy}
              className="w-full font-semibold"
            >
              Hủy thiết lập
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
      className="relative z-10 grid grid-cols-1 gap-5 rounded-[18px] bg-[var(--bg-canvas)] p-4 sm:grid-cols-[232px_minmax(0,1fr)] sm:items-start sm:p-5"
    >
      {hopQr}
      <div className="min-w-0 space-y-4">
        {hopKhoaThuCong}
        {oNhapOtp}
        <div className="flex flex-wrap items-center gap-2 pt-0.5">
          <Button type="submit" size="lg" dangTai={dangXacNhan} className="font-semibold">
            Bật xác thực hai lớp
          </Button>
          {onHuy ? (
            <Button
              type="button"
              variant="outline"
              size="lg"
              disabled={dangXacNhan}
              onClick={onHuy}
              className="font-semibold"
            >
              Hủy thiết lập
            </Button>
          ) : null}
        </div>
      </div>
    </form>
  );
}

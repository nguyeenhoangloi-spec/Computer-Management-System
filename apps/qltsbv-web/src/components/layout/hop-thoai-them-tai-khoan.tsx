'use client';

import type { KetQuaThemTaiKhoan } from '@qltsbv/types';
import { dangNhapSchema } from '@qltsbv/validation';
import { useEffect, useId, useRef, useState } from 'react';
import { Eye, EyeOff, KeyRound, Lock, User } from '@/components/icons/qltsbv-icons';
import { AppDialogButton } from '@/components/ui/app-dialog';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { MacFluidDisclosure } from '@/components/ui/mac-fluid-disclosure';
import { MyDncAppIcon, MyDncIcon } from '@/components/ui/mydnc-icon';
import { ApiClientError, goiApi } from '@/lib/api-client';
import { dinhDangSo } from '@/lib/format';
import { cn } from '@/lib/utils';
import { useGiaoDienStore, type BoBieuTuongGiaoDien } from '@/stores/giao-dien.store';

export interface HopThoaiThemTaiKhoanProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  tenDangNhapHienTai: string;
  gioiHanToiDa?: number;
  onThanhCong: (ketQua: KetQuaThemTaiKhoan) => Promise<void> | void;
}

interface LoiTruongThemTaiKhoan {
  tenDangNhap?: string;
  matKhau?: string;
  maMfa?: string;
}

const TK_INPUT_CLASS =
  'mac-login-input tk-input min-h-[54px] md:min-h-[54px] rounded-[var(--radius-pill)] pl-[48px] pr-5 py-3 text-[length:var(--text-field)] leading-6';

function ThongBaoTruongThemTaiKhoan({
  id,
  noiDung,
  laTrangThai = false,
}: {
  id?: string;
  noiDung?: string | null;
  laTrangThai?: boolean;
}) {
  const dangCo = Boolean(noiDung);
  const [textGiu, setTextGiu] = useState(noiDung ?? '');

  if (dangCo && noiDung && noiDung !== textGiu) {
    setTextGiu(noiDung);
  }

  return (
    <MacFluidDisclosure
      open={dangCo}
      contentKey={textGiu}
      durationPreset="field-error"
      fieldErrorSlot
      contentClassName="pt-2"
      clipRadius="8px"
    >
      {textGiu ? (
        <p
          id={id}
          role={laTrangThai ? 'status' : 'alert'}
          aria-live={laTrangThai ? 'polite' : 'assertive'}
          className={cn(
            'text-[length:var(--text-caption-sm)] font-medium leading-[1.4]',
            laTrangThai ? 'text-[var(--primary)]' : 'text-[var(--error)]',
          )}
        >
          {textGiu}
        </p>
      ) : null}
    </MacFluidDisclosure>
  );
}

function IconHeroThemTaiKhoan({ boBieuTuong }: { boBieuTuong: BoBieuTuongGiaoDien }) {
  if (boBieuTuong === 'kinh-mo') {
    return (
      <span aria-hidden="true" className="tk-hero tk-hero-glass">
        <MyDncAppIcon
          id="them-nhan-vien"
          variant="trong-suot"
          theoCaiDat={false}
          size={32}
        />
      </span>
    );
  }
  return (
    <span aria-hidden="true" className="tk-hero tk-hero-line">
      <MyDncIcon id="them-nhan-vien" size={50} />
    </span>
  );
}

export function HopThoaiThemTaiKhoan({
  open,
  onOpenChange,
  tenDangNhapHienTai,
  gioiHanToiDa = 3,
  onThanhCong,
}: HopThoaiThemTaiKhoanProps) {
  const idPrefix = useId();
  const boBieuTuong = useGiaoDienStore((s) => s.boBieuTuong);
  const kinhNoiHopThoai = useGiaoDienStore((s) => s.kinhNoiHopThoai);
  const [tenDangNhap, setTenDangNhap] = useState('');
  const [matKhau, setMatKhau] = useState('');
  const [ghiNho, setGhiNho] = useState(true);
  const [yeuCauMfa, setYeuCauMfa] = useState(false);
  const [maMfa, setMaMfa] = useState('');
  const [hienMatKhau, setHienMatKhau] = useState(false);
  const [dangGui, setDangGui] = useState(false);
  const [loiTruong, setLoiTruong] = useState<LoiTruongThemTaiKhoan>({});
  const [loiChung, setLoiChung] = useState<string | null>(null);

  const tenRef = useRef<HTMLInputElement | null>(null);
  const matKhauRef = useRef<HTMLInputElement | null>(null);
  const mfaRef = useRef<HTMLInputElement | null>(null);
  const dangGuiRef = useRef(false);

  // Đặt lại biểu mẫu sau khi hiệu ứng đóng hộp thoại (--duration-modal-out: 205ms) hoàn tất
  // để tránh kích hoạt thu gọn dòng lỗi giữa nhịp đóng gây giật khung
  useEffect(() => {
    if (open) return;
    const timer = window.setTimeout(() => {
      setTenDangNhap('');
      setMatKhau('');
      setGhiNho(true);
      setYeuCauMfa(false);
      setMaMfa('');
      setHienMatKhau(false);
      setLoiTruong({});
      setLoiChung(null);
    }, 280);
    return () => window.clearTimeout(timer);
  }, [open]);

  // Chuyển tiêu điểm sang ô MFA khi tài khoản yêu cầu xác thực 2 lớp
  useEffect(() => {
    if (!yeuCauMfa) return;
    const raf = requestAnimationFrame(() => {
      mfaRef.current?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(raf);
  }, [yeuCauMfa]);

  const kiemTraTenDangNhap = (val: string, kiemTraTrungHienTai = true): string | undefined => {
    const sach = val.trim();
    if (!sach) return 'Vui lòng nhập tên đăng nhập.';
    if (sach.length < 3) return 'Tên đăng nhập tối thiểu 3 ký tự.';
    if (sach.length > 64) return 'Tên đăng nhập tối đa 64 ký tự.';
    if (
      kiemTraTrungHienTai &&
      sach.toLowerCase() === tenDangNhapHienTai.trim().toLowerCase()
    ) {
      return 'Tài khoản này đang được sử dụng trên trình duyệt.';
    }
    return undefined;
  };

  const dangRoiDeHuy = (relatedTarget: EventTarget | null): boolean => {
    if (!(relatedTarget instanceof HTMLElement)) return true;
    return Boolean(relatedTarget.closest('[data-dialog-dismiss="true"], .mac-close-btn'));
  };

  const kiemTraMatKhau = (val: string): string | undefined => {
    if (!val) return 'Vui lòng nhập mật khẩu.';
    if (val.length < 6) return 'Mật khẩu tối thiểu 6 ký tự.';
    if (val.length > 128) return 'Mật khẩu tối đa 128 ký tự.';
    return undefined;
  };

  const kiemTraMfa = (val: string): string | undefined => {
    if (!yeuCauMfa) return undefined;
    const sach = val.trim();
    if (!/^\d{6}$/.test(sach)) return 'Vui lòng nhập đủ 6 chữ số mã xác thực.';
    return undefined;
  };

  async function xuLyGui(e: React.FormEvent) {
    e.preventDefault();
    if (dangGuiRef.current) return;

    const loiMoi: LoiTruongThemTaiKhoan = {
      tenDangNhap: kiemTraTenDangNhap(tenDangNhap),
      matKhau: kiemTraMatKhau(matKhau),
      maMfa: kiemTraMfa(maMfa),
    };
    setLoiTruong(loiMoi);
    setLoiChung(null);

    if (loiMoi.tenDangNhap) {
      tenRef.current?.focus({ preventScroll: true });
      return;
    }
    if (loiMoi.matKhau) {
      matKhauRef.current?.focus({ preventScroll: true });
      return;
    }
    if (loiMoi.maMfa) {
      mfaRef.current?.focus({ preventScroll: true });
      return;
    }

    const parsed = dangNhapSchema.safeParse({
      tenDangNhap: tenDangNhap.trim(),
      matKhau,
      ghiNho,
      ...(yeuCauMfa ? { maMfa: maMfa.trim() } : {}),
    });
    if (!parsed.success) {
      setLoiChung(parsed.error.issues[0]?.message ?? 'Thông tin đăng nhập chưa hợp lệ.');
      return;
    }

    dangGuiRef.current = true;
    setDangGui(true);
    try {
      const res = await goiApi<KetQuaThemTaiKhoan>('/xac-thuc/tai-khoan/them', {
        method: 'POST',
        body: JSON.stringify(parsed.data),
        boQuaHopThoai403: true,
      });
      await onThanhCong(res);
      onOpenChange(false);
    } catch (err) {
      if (err instanceof ApiClientError && err.maLoi === 'YEU_CAU_MFA') {
        setYeuCauMfa(true);
        setLoiChung('Tài khoản đã bật xác thực hai lớp. Nhập mã 6 chữ số để tiếp tục.');
      } else {
        setLoiChung(
          err instanceof ApiClientError
            ? err.message
            : 'Không thể đăng nhập tài khoản này lúc này. Vui lòng thử lại.',
        );
      }
    } finally {
      dangGuiRef.current = false;
      setDangGui(false);
    }
  }

  const tenId = `${idPrefix}-username`;
  const tenLoiId = `${idPrefix}-username-err`;
  const mkId = `${idPrefix}-password`;
  const mkLoiId = `${idPrefix}-password-err`;
  const mfaId = `${idPrefix}-mfa`;
  const mfaLoiId = `${idPrefix}-mfa-err`;
  const loiChungId = `${idPrefix}-form-err`;
  const ghiNhoId = `${idPrefix}-remember`;

  const laLoiXacThucChung = Boolean(loiChung && !yeuCauMfa);
  const tenCoLoi = Boolean(loiTruong.tenDangNhap) || laLoiXacThucChung;
  const mkCoLoi = Boolean(loiTruong.matKhau) || laLoiXacThucChung;
  const tenDescribedBy =
    [loiTruong.tenDangNhap ? tenLoiId : null, laLoiXacThucChung ? loiChungId : null]
      .filter(Boolean)
      .join(' ') || undefined;
  const mkDescribedBy =
    [loiTruong.matKhau ? mkLoiId : null, laLoiXacThucChung ? loiChungId : null]
      .filter(Boolean)
      .join(' ') || undefined;

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (dangGui) return;
        onOpenChange(nextOpen);
      }}
    >
      <DialogContent
        khongTruotPhai
        cheDoMobile="center"
        data-disclosure-card="true"
        data-disclosure-centered="true"
        onOpenAutoFocus={(e) => {
          e.preventDefault();
          tenRef.current?.focus({ preventScroll: true });
        }}
        className="tk-add tk-smooth-shell max-w-[var(--popup-w-form-sm)] p-5 sm:p-7"
      >
        <div
          data-smooth-card-bg="true"
          aria-hidden="true"
          className={cn(
            'mac-glass-surface pointer-events-none absolute inset-0 -z-10',
            kinhNoiHopThoai && 'qlht-glass',
          )}
        />
        <div className="mac-scroll-clean relative max-h-[calc(100dvh-max(2rem,env(safe-area-inset-top)+env(safe-area-inset-bottom)))] md:max-h-[var(--dialog-max-h)] overflow-y-auto overflow-x-hidden rounded-[inherit] p-5 sm:p-7">
          <div className="tk-header">
          <IconHeroThemTaiKhoan boBieuTuong={boBieuTuong} />
          <DialogTitle className="tk-title">Thêm tài khoản</DialogTitle>
          <DialogDescription className="tk-summary">
            Phiên của{' '}
            <strong className="font-semibold text-[var(--primary)]">@{tenDangNhapHienTai}</strong>{' '}
            vẫn được giữ.
            <br />
            Bạn có thể dùng tối đa {dinhDangSo(gioiHanToiDa)} tài khoản.
          </DialogDescription>
        </div>

        <form onSubmit={xuLyGui} noValidate>
          <div className="tk-field">
            <label
              htmlFor={tenId}
              className="mb-2 block text-[length:var(--text-label)] font-semibold text-[var(--text-primary)]"
            >
              Tên đăng nhập
            </label>
            <div className="tk-control">
              <User className="tk-leading" aria-hidden="true" />
              <Input
                ref={tenRef}
                id={tenId}
                name="tenDangNhap"
                kieuNhap="ten-dang-nhap"
                autoComplete="username"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                enterKeyHint="next"
                maxLength={64}
                placeholder="Nhập tên đăng nhập"
                value={tenDangNhap}
                aria-invalid={tenCoLoi || undefined}
                aria-describedby={tenDescribedBy}
                className={TK_INPUT_CLASS}
                onChange={(e) => {
                  const v = e.target.value;
                  setTenDangNhap(v);
                  if (loiTruong.tenDangNhap) {
                    setLoiTruong((prev) => ({ ...prev, tenDangNhap: undefined }));
                  }
                  if (loiChung) setLoiChung(null);
                  if (yeuCauMfa) {
                    setYeuCauMfa(false);
                    setMaMfa('');
                  }
                }}
                onBlur={(e) => {
                  if (dangRoiDeHuy(e.relatedTarget)) return;
                  if (!e.target.value.trim() && !loiTruong.tenDangNhap) return;
                  setLoiTruong((prev) => ({
                    ...prev,
                    tenDangNhap: kiemTraTenDangNhap(e.target.value, false),
                  }));
                }}
              />
            </div>
            <ThongBaoTruongThemTaiKhoan id={tenLoiId} noiDung={loiTruong.tenDangNhap} />
          </div>

          <div className="tk-field">
            <label
              htmlFor={mkId}
              className="mb-2 block text-[length:var(--text-label)] font-semibold text-[var(--text-primary)]"
            >
              Mật khẩu
            </label>
            <div className="tk-control">
              <Lock className="tk-leading" aria-hidden="true" />
              <Input
                ref={matKhauRef}
                id={mkId}
                name="matKhau"
                type={hienMatKhau ? 'text' : 'password'}
                autoComplete="current-password"
                enterKeyHint="go"
                maxLength={128}
                placeholder="Nhập mật khẩu"
                value={matKhau}
                aria-invalid={mkCoLoi || undefined}
                aria-describedby={mkDescribedBy}
                className={cn(TK_INPUT_CLASS, 'pr-[54px]')}
                onChange={(e) => {
                  setMatKhau(e.target.value);
                  if (loiTruong.matKhau) {
                    setLoiTruong((prev) => ({ ...prev, matKhau: undefined }));
                  }
                  if (loiChung) setLoiChung(null);
                }}
                onBlur={(e) => {
                  if (dangRoiDeHuy(e.relatedTarget)) return;
                  if (!e.target.value && !loiTruong.matKhau) return;
                  setLoiTruong((prev) => ({ ...prev, matKhau: kiemTraMatKhau(e.target.value) }));
                }}
              />
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => setHienMatKhau((prev) => !prev)}
                aria-label={hienMatKhau ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                className="absolute right-1.5 sm:right-2 top-1/2 -translate-y-1/2 inline-flex h-11 w-11 sm:h-10 sm:w-10 items-center justify-center rounded-full text-[var(--text-primary)] transition-[background-color,color,scale] duration-[var(--duration-fast)] ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] cursor-pointer"
              >
                <span className="inline-grid place-items-center [&>*]:col-start-1 [&>*]:row-start-1">
                  <Eye
                    className={cn(
                      'h-5 w-5 transition-[opacity,transform] duration-[var(--duration-fast)] ease-[var(--ease-out)] motion-reduce:scale-100 motion-reduce:transition-opacity',
                      hienMatKhau ? 'scale-90 opacity-0' : 'scale-100 opacity-100',
                    )}
                    aria-hidden="true"
                  />
                  <EyeOff
                    className={cn(
                      'h-5 w-5 transition-[opacity,transform] duration-[var(--duration-fast)] ease-[var(--ease-out)] motion-reduce:scale-100 motion-reduce:transition-opacity',
                      hienMatKhau ? 'scale-100 opacity-100' : 'scale-90 opacity-0',
                    )}
                    aria-hidden="true"
                  />
                </span>
              </button>
            </div>
            <ThongBaoTruongThemTaiKhoan id={mkLoiId} noiDung={loiTruong.matKhau} />
            <ThongBaoTruongThemTaiKhoan
              id={loiChungId}
              noiDung={!yeuCauMfa ? loiChung : null}
            />
          </div>

          <MacFluidDisclosure open={yeuCauMfa} contentClassName="pt-4" clipRadius="18px">
            <div className="tk-field">
              <label
                htmlFor={mfaId}
                className="mb-2 block text-[length:var(--text-label)] font-semibold text-[var(--text-primary)]"
              >
                Mã xác thực hai lớp (6 chữ số)
              </label>
              <div className="tk-control">
                <KeyRound className="tk-leading" aria-hidden="true" />
                <Input
                  ref={mfaRef}
                  id={mfaId}
                  name="maMfa"
                  kieuNhap="chu-so"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  placeholder="000000"
                  value={maMfa}
                  aria-invalid={Boolean(loiTruong.maMfa) || undefined}
                  aria-describedby={loiTruong.maMfa ? mfaLoiId : undefined}
                  className={cn(
                    TK_INPUT_CLASS,
                    'font-mono tracking-[0.25em] tabular-nums placeholder:font-sans placeholder:tracking-normal',
                  )}
                  onChange={(e) => {
                    const digits = e.target.value.replace(/\D/g, '').slice(0, 6);
                    setMaMfa(digits);
                    if (loiTruong.maMfa) {
                      setLoiTruong((prev) => ({ ...prev, maMfa: undefined }));
                    }
                    if (loiChung) setLoiChung(null);
                  }}
                  onBlur={(e) => {
                    if (dangRoiDeHuy(e.relatedTarget)) return;
                    if (!e.target.value.trim() && !loiTruong.maMfa) return;
                    setLoiTruong((prev) => ({ ...prev, maMfa: kiemTraMfa(e.target.value) }));
                  }}
                />
              </div>
              <ThongBaoTruongThemTaiKhoan id={mfaLoiId} noiDung={loiTruong.maMfa} />
              <ThongBaoTruongThemTaiKhoan noiDung={yeuCauMfa ? loiChung : null} laTrangThai />
            </div>
          </MacFluidDisclosure>

          <label
            htmlFor={ghiNhoId}
            className="mt-4 inline-flex min-h-[44px] md:min-h-[34px] items-center gap-2.5 text-[length:var(--text-body)] font-normal text-[var(--text-primary)] cursor-pointer select-none"
          >
            <Checkbox
              id={ghiNhoId}
              checked={ghiNho}
              onCheckedChange={(checked) => setGhiNho(Boolean(checked))}
            />
            <span>Ghi nhớ đăng nhập trên trình duyệt này</span>
          </label>

          <div className="tk-actions">
            <AppDialogButton
              tone="cancel"
              data-dialog-dismiss="true"
              disabled={dangGui}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => onOpenChange(false)}
            >
              Hủy
            </AppDialogButton>
            <AppDialogButton
              tone="primary"
              type="submit"
              loading={dangGui}
              onMouseDown={(e) => e.preventDefault()}
            >
              {yeuCauMfa ? 'Xác nhận' : 'Thêm tài khoản'}
            </AppDialogButton>
          </div>
        </form>
        </div>
      </DialogContent>
    </Dialog>
  );
}

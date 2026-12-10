'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { dangNhapSchema } from '@qltsbv/validation';
import { useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { NenHoaTietCntt } from '@/components/auth/nen-hoa-tiet-cntt';
import { Eye, EyeOff, Lock, LogoQltsbv } from '@/components/icons/qltsbv-icons';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { NGUOI_DUNG_QUERY_KEY } from '@/hooks/use-nguoi-dung-hien-tai';
import { ApiClientError, goiApi } from '@/lib/api-client';
import { timTrangMacDinhChoPhep } from '@/lib/phan-quyen';
import {
  coCookiePhien,
  dangKyThayDoiGhiNho,
  layTenDangNhapDaNho,
  luuGhiNhoDangNhap,
  xoaGhiNhoDangNhap,
} from '@/lib/remember-login';
import { cn } from '@/lib/utils';
import type { NguoiDungHienTai } from '@qltsbv/types';

type FormValues = z.input<typeof dangNhapSchema>;

const LOGIN_INPUT_CLASS =
  'min-h-[48px] md:min-h-[46px] px-4 py-2.5 text-base leading-6 border-[1.5px] border-dashed border-[var(--apple-gray-1)] transition-[border-color,box-shadow,background-color] hover:border-[var(--text-secondary)] focus-visible:border-[var(--ring-focus)] focus-visible:shadow-[0_0_0_3px_var(--primary-soft)] aria-[invalid=true]:border-[var(--error)] aria-[invalid=true]:bg-[var(--bg-control-focus)] aria-[invalid=true]:shadow-[0_0_0_3px_var(--error-soft)] aria-[invalid=true]:hover:border-[var(--error)] aria-[invalid=true]:focus-visible:border-[var(--error)] aria-[invalid=true]:focus-visible:shadow-[0_0_0_3px_var(--error-soft)]';

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

export default function DangNhapPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [hienMatKhau, setHienMatKhau] = useState(false);
  const [yeuCauMfa, setYeuCauMfa] = useState(false);
  const [loiHeThong, setLoiHeThong] = useState<string | null>(null);
  const [dangDangNhap, setDangDangNhap] = useState(false);
  const dangGuiRef = useRef(false);
  const taiKhoanDaNho = useSyncExternalStore(
    dangKyThayDoiGhiNho,
    layTenDangNhapDaNho,
    () => null,
  );
  const daKhoiPhucGhiNhoRef = useRef(false);
  const tenDangNhapInputRef = useRef<HTMLInputElement | null>(null);
  const matKhauInputRef = useRef<HTMLInputElement | null>(null);

  const form = useForm<FormValues>({
    resolver: zodResolver(dangNhapSchema),
    mode: 'onBlur',
    defaultValues: {
      tenDangNhap: '',
      matKhau: '',
      ghiNho: false,
      maMfa: undefined,
    },
  });

  const ghiNhoChecked = useWatch({ control: form.control, name: 'ghiNho' });
  const tenDangNhapField = form.register('tenDangNhap');
  const matKhauField = form.register('matKhau');

  // Dien ten dang nhap da ghi nho dong bo truoc khi ve (khong bao gio luu mat khau)
  useIsomorphicLayoutEffect(() => {
    if (daKhoiPhucGhiNhoRef.current || !taiKhoanDaNho) return;
    daKhoiPhucGhiNhoRef.current = true;
    form.setValue('tenDangNhap', taiKhoanDaNho, {
      shouldDirty: false,
      shouldTouch: false,
    });
    form.setValue('ghiNho', true, { shouldDirty: false, shouldTouch: false });
    if (document.activeElement === document.body) {
      matKhauInputRef.current?.focus({ preventScroll: true });
    }
  }, [form, taiKhoanDaNho]);

  // Tu dong chuyen vao /tong-quan neu da co cookie phien hop le (hoac refresh token Ghi nho con han)
  useEffect(() => {
    if (!coCookiePhien()) return;

    const cachedUser = queryClient.getQueryData<NguoiDungHienTai>(NGUOI_DUNG_QUERY_KEY);
    if (cachedUser) {
      router.replace(timTrangMacDinhChoPhep(cachedUser));
      return;
    }

    let cancelled = false;
    void goiApi<NguoiDungHienTai>('/xac-thuc/toi', { boQuaHopThoai403: true })
      .then((user) => {
        if (cancelled) return;
        queryClient.setQueryData(NGUOI_DUNG_QUERY_KEY, user);
        router.replace(timTrangMacDinhChoPhep(user));
      })
      .catch(() => {
        // Phien khong con hieu luc -> giu nguyen o man hinh dang nhap
      });

    return () => {
      cancelled = true;
    };
  }, [queryClient, router]);

  function xuLyXoaTaiKhoanDaNho() {
    xoaGhiNhoDangNhap();
    form.setValue('tenDangNhap', '', { shouldDirty: false, shouldValidate: false });
    form.setValue('ghiNho', false, { shouldDirty: false });
    form.clearErrors();
    tenDangNhapInputRef.current?.focus();
  }

  async function onSubmit(values: FormValues) {
    if (dangGuiRef.current) return;
    dangGuiRef.current = true;
    setDangDangNhap(true);
    const batDau = Date.now();
    let thanhCong = false;

    try {
      const payload = {
        ...values,
        tenDangNhap: values.tenDangNhap.trim(),
        ghiNho: Boolean(values.ghiNho),
        maMfa: values.maMfa?.trim() ? values.maMfa.trim() : undefined,
      };
      const res = await goiApi<{ nguoiDung: NguoiDungHienTai }>('/xac-thuc/dang-nhap', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      thanhCong = true;
      setLoiHeThong(null);
      if (payload.ghiNho) {
        luuGhiNhoDangNhap(payload.tenDangNhap);
      } else {
        xoaGhiNhoDangNhap();
      }
      queryClient.setQueryData(NGUOI_DUNG_QUERY_KEY, res.nguoiDung);
      if (res.nguoiDung.buocDoiMatKhau) {
        toast.info('Vui lòng đổi mật khẩu cá nhân trước khi sử dụng hệ thống.');
      } else {
        toast.success(`Chào mừng ${res.nguoiDung.hoTen}`);
      }
      router.replace(timTrangMacDinhChoPhep(res.nguoiDung));
    } catch (err) {
      const thongDiepLoi =
        err instanceof ApiClientError
          ? err.message
          : 'Không thể đăng nhập. Vui lòng thử lại.';
      if (err instanceof ApiClientError && err.maLoi === 'YEU_CAU_MFA') {
        setYeuCauMfa(true);
      }
      // Giữ trạng thái khóa tối thiểu 280ms khi lỗi phản hồi quá nhanh để tránh nhấp nháy & bấm dồn
      const conLai = 280 - (Date.now() - batDau);
      if (conLai > 0) {
        await new Promise((resolve) => setTimeout(resolve, conLai));
      }
      setLoiHeThong(thongDiepLoi);
    } finally {
      if (!thanhCong) {
        dangGuiRef.current = false;
        setDangDangNhap(false);
      }
    }
  }

  return (
    <div className="mac-backdrop-login relative flex min-h-dvh items-center justify-center overflow-hidden px-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] pb-[max(2.5rem,env(safe-area-inset-bottom))] pt-[max(2.5rem,env(safe-area-inset-top))] sm:px-6 sm:py-12">
      <NenHoaTietCntt />

      <main className="relative z-10 w-full max-w-[400px]">
        <div className="rounded-[var(--radius-sheet)] bg-[var(--bg-canvas)] p-7 shadow-[var(--shadow-popover)] sm:p-8 dark:bg-[var(--apple-gray-6)]">
          <div className="mb-6 flex flex-col items-center text-center">
            <LogoQltsbv size="lg" className="mb-3" />
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--text-secondary)]">
              Phòng CNTT
            </p>
            <h1 className="mt-1 text-xl font-semibold text-[var(--text-primary)]">Đăng nhập</h1>
          </div>

          <form
            onSubmit={(e) => {
              void form.handleSubmit(onSubmit)(e);
            }}
            className="space-y-3"
            noValidate
          >
            <div>
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <label
                  htmlFor="tenDangNhap"
                  className="block text-sm font-medium text-[var(--text-primary)]"
                >
                  Tên đăng nhập
                </label>
                {taiKhoanDaNho ? (
                  <button
                    type="button"
                    disabled={dangDangNhap}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={xuLyXoaTaiKhoanDaNho}
                    className="text-xs font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)] hover:underline disabled:pointer-events-none disabled:opacity-50 cursor-pointer"
                  >
                    Xóa tên đã nhớ
                  </button>
                ) : null}
              </div>
              <Input
                id="tenDangNhap"
                kieuNhap="ten-dang-nhap"
                maxLength={64}
                autoComplete="username"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                enterKeyHint="next"
                placeholder="quantri.cntt"
                className={LOGIN_INPUT_CLASS}
                aria-invalid={Boolean(form.formState.errors.tenDangNhap)}
                aria-describedby={
                  form.formState.errors.tenDangNhap ? 'tenDangNhap-error' : undefined
                }
                {...tenDangNhapField}
                onChange={(e) => {
                  if (loiHeThong) setLoiHeThong(null);
                  void tenDangNhapField.onChange(e);
                }}
                ref={(el) => {
                  tenDangNhapField.ref(el);
                  tenDangNhapInputRef.current = el;
                }}
              />
              <p
                id="tenDangNhap-error"
                aria-live="polite"
                className={
                  form.formState.errors.tenDangNhap
                    ? 'mt-1 text-xs leading-4 text-[var(--error)]'
                    : 'sr-only'
                }
              >
                {form.formState.errors.tenDangNhap?.message ?? ''}
              </p>
            </div>

            <div>
              <label
                htmlFor="matKhau"
                className="mb-1.5 block text-sm font-medium text-[var(--text-primary)]"
              >
                Mật khẩu
              </label>
              <div className="relative">
                <Input
                  id="matKhau"
                  type={hienMatKhau ? 'text' : 'password'}
                  maxLength={128}
                  autoComplete="current-password"
                  enterKeyHint="go"
                  placeholder="••••••••"
                  className={cn(LOGIN_INPUT_CLASS, 'pr-12')}
                  aria-invalid={Boolean(form.formState.errors.matKhau)}
                  aria-describedby={form.formState.errors.matKhau ? 'matKhau-error' : undefined}
                  {...matKhauField}
                  onChange={(e) => {
                    if (loiHeThong) setLoiHeThong(null);
                    void matKhauField.onChange(e);
                  }}
                  onBlur={(e) => {
                    // Khong hien loi som khi nguoi dung chua go gi va chi roi khoi o mat khau tu dong focus
                    if (!e.target.value && !form.getFieldState('matKhau').isDirty) return;
                    void matKhauField.onBlur(e);
                  }}
                  ref={(el) => {
                    matKhauField.ref(el);
                    matKhauInputRef.current = el;
                  }}
                />
                <button
                  type="button"
                  onClick={() => setHienMatKhau((v) => !v)}
                  aria-label={hienMatKhau ? 'Ẩn mật khẩu' : 'Hiển thị mật khẩu'}
                  className="absolute right-1 md:right-1.5 top-1/2 -translate-y-1/2 inline-flex h-11 w-11 md:h-9 md:w-9 items-center justify-center rounded-[8px] text-[var(--text-primary)] transition-[background-color,color,scale] duration-150 ease-[var(--ease-out)] hover:bg-[var(--bg-subtle)] active:scale-[0.94] cursor-pointer"
                >
                  {hienMatKhau ? (
                    <EyeOff className="h-[18px] w-[18px]" />
                  ) : (
                    <Eye className="h-[18px] w-[18px]" />
                  )}
                </button>
              </div>
              <p
                id="matKhau-error"
                aria-live="polite"
                className={
                  form.formState.errors.matKhau
                    ? 'mt-1 text-xs leading-4 text-[var(--error)]'
                    : 'sr-only'
                }
              >
                {form.formState.errors.matKhau?.message ?? ''}
              </p>
            </div>

            {yeuCauMfa ? (
              <div>
                <label
                  htmlFor="maMfa"
                  className="mb-1.5 block text-sm font-medium text-[var(--text-primary)]"
                >
                  Mã MFA (6 số)
                </label>
                <Input
                  id="maMfa"
                  kieuNhap="chu-so"
                  inputMode="numeric"
                  maxLength={6}
                  placeholder="000000"
                  className={cn(LOGIN_INPUT_CLASS, 'font-mono tracking-widest')}
                  {...form.register('maMfa')}
                />
              </div>
            ) : null}

            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="ghiNho"
                  className="inline-flex min-h-[44px] md:min-h-[32px] items-center gap-2 text-xs text-[var(--text-secondary)] cursor-pointer select-none"
                >
                  <Checkbox
                    id="ghiNho"
                    checked={Boolean(ghiNhoChecked)}
                    onCheckedChange={(checked) => {
                      const next = Boolean(checked);
                      form.setValue('ghiNho', next);
                      if (!next && taiKhoanDaNho) {
                        xoaGhiNhoDangNhap();
                      }
                    }}
                  />
                  <span>Ghi nhớ</span>
                </label>
                <Link
                  href="/quen-mat-khau"
                  className="inline-flex min-h-[44px] md:min-h-[32px] items-center text-xs font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)] hover:underline"
                >
                  Quên mật khẩu?
                </Link>
              </div>
            </div>

            <div>
              <Button
                type="submit"
                size="lg"
                className="w-full rounded-[14px]"
                dangTai={dangDangNhap}
              >
                <Lock className="h-4 w-4" aria-hidden="true" />
                Đăng nhập
              </Button>
              <div aria-live="polite">
                {loiHeThong ? (
                  <div
                    role="alert"
                    className={cn(
                      'mt-3 rounded-[14px] bg-[var(--error-soft)] px-3.5 py-2.5 text-xs font-medium text-[var(--error)] transition-opacity duration-150',
                      dangDangNhap && 'opacity-60',
                    )}
                  >
                    {loiHeThong}
                  </div>
                ) : null}
              </div>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}

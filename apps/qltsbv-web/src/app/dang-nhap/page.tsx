'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { dangNhapSchema } from '@qltsbv/validation';
import { useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { thongBao } from '@/lib/thong-bao';
import { z } from 'zod';
import { Eye, EyeOff, LogoQltsbv } from '@/components/icons/qltsbv-icons';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { AnimatedErrorBanner, InlineFieldError } from '@/components/ui/form-section';
import { Input } from '@/components/ui/input';
import { MacFluidDisclosure } from '@/components/ui/mac-fluid-disclosure';
import { NGUOI_DUNG_QUERY_KEY } from '@/hooks/use-nguoi-dung-hien-tai';
import { ApiClientError, goiApi } from '@/lib/api-client';
import { batDauChuyenTiepDangNhap } from '@/lib/chuyen-tiep-dang-nhap';
import { timTrangMacDinhChoPhep } from '@/lib/phan-quyen';
import { taoTieuDeTab } from '@/lib/thuat-ngu';
import {
  coCookiePhien,
  dangKyThayDoiGhiNho,
  layTenDangNhapDaNho,
  luuGhiNhoDangNhap,
  xoaCookiePhienClient,
  xoaGhiNhoDangNhap,
} from '@/lib/remember-login';
import { cn } from '@/lib/utils';
import type { NguoiDungHienTai } from '@qltsbv/types';

type FormValues = z.input<typeof dangNhapSchema>;

const LOGIN_INPUT_CLASS =
  'mac-login-input min-h-[var(--control-h-auth-field)] md:min-h-[var(--control-h-auth-field)] rounded-[var(--radius-pill)] px-[22px] py-3.5 text-[length:var(--text-subheading)] leading-6';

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
  const logoDangNhapRef = useRef<HTMLDivElement | null>(null);
  const routeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    document.title = taoTieuDeTab('Đăng nhập');
    return () => {
      if (routeTimerRef.current !== null) {
        window.clearTimeout(routeTimerRef.current);
        routeTimerRef.current = null;
      }
    };
  }, []);

  const form = useForm<FormValues>({
    resolver: zodResolver(dangNhapSchema),
    mode: 'onBlur',
    reValidateMode: 'onBlur',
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
    const queryState = queryClient.getQueryState<NguoiDungHienTai>(NGUOI_DUNG_QUERY_KEY);
    if (queryState?.status === 'error') {
      queryClient.removeQueries({ queryKey: NGUOI_DUNG_QUERY_KEY });
    }
    if (!coCookiePhien()) return;

    if (queryState?.status === 'success' && !queryState.error && queryState.data) {
      router.replace(timTrangMacDinhChoPhep(queryState.data));
      return;
    }

    let cancelled = false;
    void goiApi<NguoiDungHienTai>('/xac-thuc/toi', { boQuaHopThoai403: true })
      .then((user) => {
        if (cancelled) return;
        queryClient.setQueryData(NGUOI_DUNG_QUERY_KEY, user);
        router.replace(timTrangMacDinhChoPhep(user));
      })
      .catch((err) => {
        if (cancelled) return;
        if (err instanceof ApiClientError && err.status === 401) {
          xoaCookiePhienClient();
          queryClient.removeQueries({ queryKey: NGUOI_DUNG_QUERY_KEY });
        }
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
      const trangDich = timTrangMacDinhChoPhep(res.nguoiDung);
      if (res.nguoiDung.buocDoiMatKhau) {
        thongBao.thongTin('Yêu cầu đổi mật khẩu.', {
          description: 'Vui lòng đặt mật khẩu mới trước khi tiếp tục.',
        });
        router.replace(trangDich);
      } else {
        const logoEl = logoDangNhapRef.current?.querySelector<HTMLElement>('[data-logo-origin="login"]');
        const rect = logoEl?.getBoundingClientRect();
        router.prefetch(trangDich);
        batDauChuyenTiepDangNhap({
          originRect:
            rect && rect.width > 0
              ? { left: rect.left, top: rect.top, width: rect.width, height: rect.height }
              : null,
          loiChaoMung: 'Đăng nhập thành công.',
          tieuDe: 'Đang hoàn tất đăng nhập',
          moTa: 'Hệ thống đang xác nhận tài khoản và mở trang của bạn.',
        });
        // Đợi lớp nền phủ kín (210ms) rồi mới thay route để không chớp mất thẻ đăng nhập
        // và để pha logo lướt vào tâm màn hình chạy trọn vẹn trên GPU không bị 3D/layout chen ngang
        const giamChuyenDong =
          document.documentElement.dataset.uiLevel === '0' ||
          (typeof window.matchMedia === 'function' &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches);
        routeTimerRef.current = window.setTimeout(
          () => {
            routeTimerRef.current = null;
            router.replace(trangDich);
          },
          giamChuyenDong ? 140 : 210,
        );
      }
    } catch (err) {
      const thongDiepLoi =
        err instanceof ApiClientError
          ? err.message
          : 'Chưa thể đăng nhập lúc này.\nVui lòng kiểm tra thông tin và thử lại.';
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
    <div className="mac-backdrop-login mac-login-page-bg relative flex min-h-svh items-center justify-center overflow-hidden px-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] pb-[max(2.5rem,env(safe-area-inset-bottom))] pt-[max(2.5rem,env(safe-area-inset-top))] sm:px-6 sm:py-12">
      <main className="relative z-10 w-full max-w-[440px]">
        <div
          data-smooth-card="true"
          className="relative isolate rounded-[var(--radius-auth-card)] p-6 sm:p-9"
        >
          <div
            data-smooth-card-bg="true"
            aria-hidden="true"
            className="mac-login-card-surface pointer-events-none absolute inset-0 -z-10 rounded-[inherit]"
          />
          <div ref={logoDangNhapRef} className="mb-7 flex flex-col items-center text-center">
            <LogoQltsbv size="lg" data-logo-origin="login" className="mb-3.5" />
            <h1 className="text-[length:var(--text-page-title)] font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
              Đăng nhập
            </h1>
          </div>

          <form
            onSubmit={(e) => {
              void form.handleSubmit(onSubmit)(e);
            }}
            className="space-y-4"
            noValidate
          >
            <div>
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <label
                  htmlFor="tenDangNhap"
                  className="block text-[length:var(--text-label)] font-medium text-[var(--text-primary)]"
                >
                  Tên đăng nhập
                </label>
                {taiKhoanDaNho ? (
                  <button
                    type="button"
                    disabled={dangDangNhap}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={xuLyXoaTaiKhoanDaNho}
                    className="rounded-full px-2 py-0.5 text-[length:var(--text-caption)] font-medium text-[var(--text-primary)] transition-colors [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--error-soft)] [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--error)] active:bg-[var(--error-soft)] active:text-[var(--error)] disabled:pointer-events-none disabled:opacity-50 cursor-pointer focus-visible:text-[var(--error)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--error)]"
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
                placeholder="Nhập tên đăng nhập"
                className={LOGIN_INPUT_CLASS}
                aria-invalid={Boolean(form.formState.errors.tenDangNhap)}
                aria-describedby={
                  form.formState.errors.tenDangNhap ? 'tenDangNhap-error' : undefined
                }
                {...tenDangNhapField}
                onChange={(e) => {
                  if (loiHeThong) setLoiHeThong(null);
                  if (form.formState.errors.tenDangNhap) {
                    form.clearErrors('tenDangNhap');
                  }
                  void tenDangNhapField.onChange(e);
                }}
                onBlur={(e) => {
                  if (!e.target.value.trim() && !form.formState.isSubmitted) return;
                  void tenDangNhapField.onBlur(e);
                }}
                ref={(el) => {
                  tenDangNhapField.ref(el);
                  tenDangNhapInputRef.current = el;
                }}
              />
              <InlineFieldError
                id="tenDangNhap-error"
                loi={form.formState.errors.tenDangNhap?.message}
              />
            </div>

            <div>
              <label
                htmlFor="matKhau"
                className="mb-1.5 block text-[length:var(--text-label)] font-medium text-[var(--text-primary)]"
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
                  placeholder="Nhập mật khẩu"
                  className={cn(LOGIN_INPUT_CLASS, 'pr-[56px]')}
                  aria-invalid={Boolean(form.formState.errors.matKhau)}
                  aria-describedby={form.formState.errors.matKhau ? 'matKhau-error' : undefined}
                  {...matKhauField}
                  onChange={(e) => {
                    if (loiHeThong) setLoiHeThong(null);
                    if (form.formState.errors.matKhau) {
                      form.clearErrors('matKhau');
                    }
                    void matKhauField.onChange(e);
                  }}
                  onBlur={(e) => {
                    if (!e.target.value.trim() && !form.formState.isSubmitted) return;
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
                  className="absolute right-2 sm:right-2.5 top-1/2 -translate-y-1/2 inline-flex h-11 w-11 sm:h-10 sm:w-10 items-center justify-center rounded-full text-[var(--text-primary)] transition-[background-color,color,scale] duration-[var(--duration-fast)] ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] cursor-pointer"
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
              <InlineFieldError
                id="matKhau-error"
                loi={form.formState.errors.matKhau?.message}
              />
            </div>

            <MacFluidDisclosure open={yeuCauMfa} contentClassName="pb-4" clipRadius="18px">
              <div>
                <label
                  htmlFor="maMfa"
                  className="mb-1.5 block text-[length:var(--text-label)] font-medium text-[var(--text-primary)]"
                >
                  Mã xác thực 2 lớp (6 chữ số)
                </label>
                <Input
                  id="maMfa"
                  kieuNhap="chu-so"
                  inputMode="numeric"
                  maxLength={6}
                  placeholder="Nhập mã 6 chữ số từ ứng dụng xác thực"
                  className={cn(
                    LOGIN_INPUT_CLASS,
                    'font-mono tracking-widest placeholder:font-sans placeholder:tracking-normal',
                  )}
                  {...form.register('maMfa')}
                />
              </div>
            </MacFluidDisclosure>

            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="ghiNho"
                  className="inline-flex min-h-[44px] md:min-h-[32px] items-center gap-2 text-[length:var(--text-caption)] text-[var(--text-primary)] cursor-pointer select-none"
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
                  <span>Ghi nhớ đăng nhập</span>
                </label>
                <Link
                  href="/quen-mat-khau"
                  className="inline-flex min-h-[44px] md:min-h-[32px] items-center text-[length:var(--text-caption)] font-medium text-[var(--text-primary)] transition-colors hover:underline"
                >
                  Quên mật khẩu?
                </Link>
              </div>
            </div>

            <div>
              <Button
                type="submit"
                size="lg"
                className="min-h-[var(--control-h-auth-button)] w-full"
                dangTai={dangDangNhap}
              >
                Đăng nhập
              </Button>
              <AnimatedErrorBanner
                loi={loiHeThong}
                wrapperClassName="pt-3"
                bannerClassName={cn(dangDangNhap && 'opacity-60')}
              />
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}

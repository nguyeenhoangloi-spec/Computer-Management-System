'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import type {
  KetQuaDangXuat,
  KetQuaDoiMatKhau,
  NguoiDungHienTai,
} from '@qltsbv/types';
import { doiMatKhauSchema } from '@qltsbv/validation';
import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { thongBao } from '@/lib/thong-bao';
import { z } from 'zod';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  LogOut,
} from '@/components/icons/qltsbv-icons';
import { Button } from '@/components/ui/button';
import { AnimatedErrorBanner, FormField } from '@/components/ui/form-section';
import { Input } from '@/components/ui/input';
import { phatDongBoTaiKhoanLienTab, useTaiKhoanPhien } from '@/hooks/use-tai-khoan-phien';
import { ApiClientError, goiApi } from '@/lib/api-client';
import { cn } from '@/lib/utils';

const schemaBatBuocDoi = doiMatKhauSchema
  .extend({
    matKhauHienTai: z
      .string()
      .min(1, 'Vui lòng nhập mật khẩu hiện tại')
      .min(6, 'Mật khẩu hiện tại phải có ít nhất 6 ký tự'),
    xacNhanMatKhauMoi: z.string().min(1, 'Vui lòng nhập lại mật khẩu mới'),
  })
  .refine((d) => d.matKhauMoi !== d.matKhauHienTai, {
    path: ['matKhauMoi'],
    message: 'Mật khẩu mới phải khác mật khẩu hiện tại',
  })
  .refine((d) => d.matKhauMoi === d.xacNhanMatKhauMoi, {
    path: ['xacNhanMatKhauMoi'],
    message: 'Mật khẩu nhập lại chưa khớp',
  });

type FormValues = z.infer<typeof schemaBatBuocDoi>;

export function BuocDoiMatKhauGate({ nguoiDung }: { nguoiDung: NguoiDungHienTai }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { apDungNguoiDungMoi } = useTaiKhoanPhien({ enabled: false });
  const [hienCu, setHienCu] = useState(false);
  const [hienMoi, setHienMoi] = useState(false);
  const [hienXacNhan, setHienXacNhan] = useState(false);
  const [dangGui, setDangGui] = useState(false);
  const [dangDangXuat, setDangDangXuat] = useState(false);
  const [loiChung, setLoiChung] = useState<string | null>(null);
  const dangGuiRef = useRef(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(schemaBatBuocDoi),
    mode: 'onBlur',
    reValidateMode: 'onBlur',
    defaultValues: {
      matKhauHienTai: '',
      matKhauMoi: '',
      xacNhanMatKhauMoi: '',
    },
  });
  const mkCuField = form.register('matKhauHienTai');
  const mkMoiField = form.register('matKhauMoi');
  const mkXnField = form.register('xacNhanMatKhauMoi');

  const matKhauMoiValue = useWatch({ control: form.control, name: 'matKhauMoi' }) ?? '';

  const tieuChiMatKhau = [
    { nhan: 'Ít nhất 12 ký tự', dat: matKhauMoiValue.length >= 12 },
    { nhan: 'Có chữ in hoa (A–Z)', dat: /[A-Z]/.test(matKhauMoiValue) },
    { nhan: 'Có chữ thường (a–z)', dat: /[a-z]/.test(matKhauMoiValue) },
    { nhan: 'Có chữ số (0–9)', dat: /\d/.test(matKhauMoiValue) },
    { nhan: 'Có ký tự đặc biệt (!@#$...)', dat: /[^A-Za-z0-9]/.test(matKhauMoiValue) },
  ];

  async function onSubmit(values: FormValues) {
    if (dangGuiRef.current) return;
    dangGuiRef.current = true;
    setDangGui(true);
    setLoiChung(null);
    let thanhCong = false;

    try {
      const res = await goiApi<KetQuaDoiMatKhau>('/xac-thuc/doi-mat-khau', {
        method: 'POST',
        body: JSON.stringify({
          matKhauHienTai: values.matKhauHienTai,
          matKhauMoi: values.matKhauMoi,
        }),
      });
      thanhCong = true;
      if (res?.daChuyenSang) {
        const ndMoi = await apDungNguoiDungMoi(res.daChuyenSang);
        thongBao.thanhCong('Đã đổi mật khẩu.', {
          description: `Đang sử dụng tài khoản @${ndMoi.tenDangNhap}.`,
        });
        return;
      }
      thongBao.thanhCong('Đã đổi mật khẩu.', {
        description: 'Vui lòng đăng nhập lại bằng mật khẩu mới.',
      });
      phatDongBoTaiKhoanLienTab({ loai: 'DANG_XUAT', nguoiDungId: nguoiDung.id });
      queryClient.clear();
      router.replace('/dang-nhap');
    } catch (err) {
      const msg =
        err instanceof ApiClientError
          ? err.message
          : 'Chưa thể cập nhật mật khẩu.\nVui lòng kiểm tra thông tin và thử lại.';
      const norm = msg.toLowerCase();
      if (norm.includes('hiện tại') && (norm.includes('chính xác') || norm.includes('không đúng'))) {
        form.setError('matKhauHienTai', { type: 'server', message: msg });
        form.setFocus('matKhauHienTai');
      } else if (norm.includes('khác mật khẩu hiện tại') || norm.includes('mật khẩu mới')) {
        form.setError('matKhauMoi', { type: 'server', message: msg });
        form.setFocus('matKhauMoi');
      } else {
        setLoiChung(msg);
      }
      thongBao.loi(msg);
    } finally {
      if (!thanhCong) {
        dangGuiRef.current = false;
        setDangGui(false);
      }
    }
  }

  async function xuLyDangXuat() {
    if (dangDangXuat) return;
    setDangDangXuat(true);
    try {
      const res = await goiApi<KetQuaDangXuat>('/xac-thuc/dang-xuat', {
        method: 'POST',
        boQuaHopThoai403: true,
      });
      if (res?.daChuyenSang) {
        const ndMoi = await apDungNguoiDungMoi(res.daChuyenSang);
        thongBao.thanhCong('Đã đăng xuất khỏi phiên hiện tại.', {
          description: `Đang sử dụng tài khoản @${ndMoi.tenDangNhap}.`,
        });
        setDangDangXuat(false);
        return;
      }
    } catch {
      // Bo qua loi mang
    }
    thongBao.thongTin('Đã đăng xuất khỏi phiên hiện tại.');
    phatDongBoTaiKhoanLienTab({ loai: 'DANG_XUAT', nguoiDungId: nguoiDung.id });
    queryClient.clear();
    router.replace('/dang-nhap');
  }

  return (
    <div className="mac-backdrop-login mac-login-page-bg flex min-h-svh items-center justify-center px-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] pt-[max(1.5rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:px-[max(1.5rem,env(safe-area-inset-left))] sm:pr-[max(1.5rem,env(safe-area-inset-right))]">
      <main className="w-full max-w-md">
        <div
          data-smooth-card="true"
          className="relative isolate rounded-[var(--radius-sheet)] p-6 sm:p-8"
        >
          <div
            data-smooth-card-bg="true"
            aria-hidden="true"
            className="mac-login-card-surface pointer-events-none absolute inset-0 -z-10 rounded-[inherit]"
          />
          <div className="space-y-5">
            <div className="min-w-0 space-y-1.5">
              <h1 className="text-[length:var(--text-dialog-title)] font-semibold leading-snug text-[var(--text-primary)] text-balance">
                Đổi mật khẩu trước khi bắt đầu
              </h1>
              <div className="space-y-1 text-[length:var(--text-caption)] leading-relaxed text-[var(--text-primary)] opacity-85 text-pretty">
                <p>
                  Tài khoản <strong className="font-mono text-[var(--text-primary)]">{nguoiDung.tenDangNhap}</strong>{' '}
                  đang dùng mật khẩu mặc định hoặc mật khẩu tạm.
                </p>
                <p>Đặt mật khẩu cá nhân mới để bắt đầu sử dụng hệ thống.</p>
              </div>
            </div>

          <form
            onSubmit={(e) => {
              void form.handleSubmit(onSubmit)(e);
            }}
            className="space-y-3.5"
            noValidate
          >
            <FormField
              nhan="Mật khẩu hiện tại"
              htmlFor="force-mk-cu"
              batBuoc
              loi={form.formState.errors.matKhauHienTai?.message}
              loiId="force-mk-cu-err"
            >
              <div className="relative">
                <Input
                  id="force-mk-cu"
                  type={hienCu ? 'text' : 'password'}
                  autoComplete="current-password"
                  enterKeyHint="next"
                  placeholder="Mật khẩu đang dùng"
                  className="pr-11"
                  aria-invalid={Boolean(form.formState.errors.matKhauHienTai) || undefined}
                  aria-describedby={form.formState.errors.matKhauHienTai ? 'force-mk-cu-err' : undefined}
                  {...mkCuField}
                  onChange={(e) => {
                    if (loiChung) setLoiChung(null);
                    if (form.formState.errors.matKhauHienTai) {
                      form.clearErrors('matKhauHienTai');
                    }
                    if (
                      form.formState.errors.matKhauMoi?.message?.includes(
                        'khác mật khẩu hiện tại',
                      )
                    ) {
                      form.clearErrors('matKhauMoi');
                    }
                    void mkCuField.onChange(e);
                  }}
                  onBlur={(e) => {
                    if (!e.target.value.trim() && !form.formState.isSubmitted) return;
                    void mkCuField.onBlur(e);
                  }}
                />
                <button
                  type="button"
                  onClick={() => setHienCu((v) => !v)}
                  aria-label={hienCu ? 'Ẩn mật khẩu hiện tại' : 'Hiển thị mật khẩu hiện tại'}
                  className="absolute right-0.5 top-1/2 -translate-y-1/2 inline-flex h-11 w-11 sm:h-9 sm:w-9 items-center justify-center rounded-[var(--radius-4)] text-[var(--text-primary)] transition-[background-color,color,scale] duration-[var(--duration-fast)] ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] cursor-pointer"
                >
                  <span className="inline-grid place-items-center [&>*]:col-start-1 [&>*]:row-start-1">
                    <Eye
                      className={cn(
                        'h-4 w-4 transition-[opacity,transform] duration-[var(--duration-fast)] ease-[var(--ease-out)] motion-reduce:scale-100 motion-reduce:transition-opacity',
                        hienCu ? 'scale-90 opacity-0' : 'scale-100 opacity-100',
                      )}
                      aria-hidden="true"
                    />
                    <EyeOff
                      className={cn(
                        'h-4 w-4 transition-[opacity,transform] duration-[var(--duration-fast)] ease-[var(--ease-out)] motion-reduce:scale-100 motion-reduce:transition-opacity',
                        hienCu ? 'scale-100 opacity-100' : 'scale-90 opacity-0',
                      )}
                      aria-hidden="true"
                    />
                  </span>
                </button>
              </div>
            </FormField>

            <FormField
              nhan="Mật khẩu mới"
              htmlFor="force-mk-moi"
              batBuoc
              loi={form.formState.errors.matKhauMoi?.message}
              loiId="force-mk-moi-err"
            >
              <div className="relative">
                <Input
                  id="force-mk-moi"
                  type={hienMoi ? 'text' : 'password'}
                  autoComplete="new-password"
                  enterKeyHint="next"
                  placeholder="Ít nhất 12 ký tự"
                  className="pr-11"
                  aria-invalid={Boolean(form.formState.errors.matKhauMoi) || undefined}
                  aria-describedby={form.formState.errors.matKhauMoi ? 'force-mk-moi-err' : undefined}
                  {...mkMoiField}
                  onChange={(e) => {
                    if (loiChung) setLoiChung(null);
                    if (form.formState.errors.matKhauMoi) {
                      form.clearErrors('matKhauMoi');
                    }
                    if (form.formState.errors.xacNhanMatKhauMoi) {
                      form.clearErrors('xacNhanMatKhauMoi');
                    }
                    void mkMoiField.onChange(e);
                  }}
                  onBlur={(e) => {
                    if (!e.target.value.trim() && !form.formState.isSubmitted) return;
                    void mkMoiField.onBlur(e);
                  }}
                />
                <button
                  type="button"
                  onClick={() => setHienMoi((v) => !v)}
                  aria-label={hienMoi ? 'Ẩn mật khẩu mới' : 'Hiển thị mật khẩu mới'}
                  className="absolute right-0.5 top-1/2 -translate-y-1/2 inline-flex h-11 w-11 sm:h-9 sm:w-9 items-center justify-center rounded-[var(--radius-4)] text-[var(--text-primary)] transition-[background-color,color,scale] duration-[var(--duration-fast)] ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] cursor-pointer"
                >
                  <span className="inline-grid place-items-center [&>*]:col-start-1 [&>*]:row-start-1">
                    <Eye
                      className={cn(
                        'h-4 w-4 transition-[opacity,transform] duration-[var(--duration-fast)] ease-[var(--ease-out)] motion-reduce:scale-100 motion-reduce:transition-opacity',
                        hienMoi ? 'scale-90 opacity-0' : 'scale-100 opacity-100',
                      )}
                      aria-hidden="true"
                    />
                    <EyeOff
                      className={cn(
                        'h-4 w-4 transition-[opacity,transform] duration-[var(--duration-fast)] ease-[var(--ease-out)] motion-reduce:scale-100 motion-reduce:transition-opacity',
                        hienMoi ? 'scale-100 opacity-100' : 'scale-90 opacity-0',
                      )}
                      aria-hidden="true"
                    />
                  </span>
                </button>
              </div>
            </FormField>

            <ul className="grid grid-cols-1 gap-1 rounded-[var(--radius-6)] bg-[var(--bg-subtle)] px-3 py-2.5 text-[length:var(--text-caption)] sm:grid-cols-2">
              {tieuChiMatKhau.map((tc) => (
                <li
                  key={tc.nhan}
                  className={cn(
                    'flex items-center gap-1.5 font-medium transition-colors duration-[var(--duration-fast)]',
                    tc.dat ? 'text-[var(--success)]' : 'text-[var(--text-primary)] opacity-75',
                  )}
                >
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{tc.nhan}</span>
                </li>
              ))}
            </ul>

            <FormField
              nhan="Nhập lại mật khẩu mới"
              htmlFor="force-mk-xn"
              batBuoc
              loi={form.formState.errors.xacNhanMatKhauMoi?.message}
              loiId="force-mk-xn-err"
            >
              <div className="relative">
                <Input
                  id="force-mk-xn"
                  type={hienXacNhan ? 'text' : 'password'}
                  autoComplete="new-password"
                  enterKeyHint="done"
                  placeholder="Nhập lại mật khẩu mới"
                  className="pr-11"
                  aria-invalid={Boolean(form.formState.errors.xacNhanMatKhauMoi) || undefined}
                  aria-describedby={
                    form.formState.errors.xacNhanMatKhauMoi ? 'force-mk-xn-err' : undefined
                  }
                  {...mkXnField}
                  onChange={(e) => {
                    if (loiChung) setLoiChung(null);
                    if (form.formState.errors.xacNhanMatKhauMoi) {
                      form.clearErrors('xacNhanMatKhauMoi');
                    }
                    void mkXnField.onChange(e);
                  }}
                  onBlur={(e) => {
                    if (!e.target.value.trim() && !form.formState.isSubmitted) return;
                    void mkXnField.onBlur(e);
                  }}
                />
                <button
                  type="button"
                  onClick={() => setHienXacNhan((v) => !v)}
                  aria-label={hienXacNhan ? 'Ẩn xác nhận mật khẩu' : 'Hiển thị xác nhận mật khẩu'}
                  className="absolute right-0.5 top-1/2 -translate-y-1/2 inline-flex h-11 w-11 sm:h-9 sm:w-9 items-center justify-center rounded-[var(--radius-4)] text-[var(--text-primary)] transition-[background-color,color,scale] duration-[var(--duration-fast)] ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] cursor-pointer"
                >
                  <span className="inline-grid place-items-center [&>*]:col-start-1 [&>*]:row-start-1">
                    <Eye
                      className={cn(
                        'h-4 w-4 transition-[opacity,transform] duration-[var(--duration-fast)] ease-[var(--ease-out)] motion-reduce:scale-100 motion-reduce:transition-opacity',
                        hienXacNhan ? 'scale-90 opacity-0' : 'scale-100 opacity-100',
                      )}
                      aria-hidden="true"
                    />
                    <EyeOff
                      className={cn(
                        'h-4 w-4 transition-[opacity,transform] duration-[var(--duration-fast)] ease-[var(--ease-out)] motion-reduce:scale-100 motion-reduce:transition-opacity',
                        hienXacNhan ? 'scale-100 opacity-100' : 'scale-90 opacity-0',
                      )}
                      aria-hidden="true"
                    />
                  </span>
                </button>
              </div>
            </FormField>

            <div className="flex flex-col gap-2.5 pt-1">
              <Button
                type="submit"
                size="lg"
                className="min-h-[var(--control-h-auth-button)] w-full"
                dangTai={dangGui}
                onMouseDown={(e) => {
                  e.preventDefault();
                }}
              >
                <KeyRound className="h-[var(--icon-lg)] w-[var(--icon-lg)] shrink-0" aria-hidden="true" />
                Đổi mật khẩu
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="lg"
                className="min-h-[var(--control-h-auth-button)] w-full text-[var(--text-primary)]"
                dangTai={dangDangXuat}
                onClick={() => void xuLyDangXuat()}
              >
                <LogOut className="h-[var(--icon-lg)] w-[var(--icon-lg)] shrink-0" aria-hidden="true" />
                Đăng xuất
              </Button>
            </div>

            <AnimatedErrorBanner loi={loiChung} wrapperClassName="pt-3.5" />
          </form>
          </div>
        </div>
      </main>
    </div>
  );
}

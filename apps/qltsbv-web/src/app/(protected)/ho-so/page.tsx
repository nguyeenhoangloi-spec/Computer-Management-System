'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { doiMatKhauSchema, xacNhanMfaSchema } from '@qltsbv/validation';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { KeyRound, MonitorSmartphone, ShieldCheck, Trash2 } from '@/components/icons/qltsbv-icons';
import { useRouter, useSearchParams } from 'next/navigation';
import QRCode from 'qrcode';
import { Suspense, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { ConfirmDestructiveDialog } from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { ErrorState, Skeleton } from '@/components/ui/empty-error-state';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { NGUOI_DUNG_QUERY_KEY, useNguoiDungHienTai } from '@/hooks/use-nguoi-dung-hien-tai';
import { goiApi } from '@/lib/api-client';
import { dinhDangNgayGio } from '@/lib/format';

interface PhienItem {
  id: string;
  userAgent: string | null;
  diaChiIp: string | null;
  ghiNho: boolean;
  ngayTao: string;
  lanDungCuoi: string;
  hetHanLuc: string;
  laPhienHienTai: boolean;
}

const TAB_HO_SO_HOP_LE = new Set(['thong-tin', 'mat-khau', 'mfa', 'phien']);

function HoSoNoiDung() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const { nguoiDung } = useNguoiDungHienTai();
  const tabParam = searchParams.get('tab');
  const tabHienTai = tabParam && TAB_HO_SO_HOP_LE.has(tabParam) ? tabParam : 'thong-tin';
  const [mfaSetup, setMfaSetup] = useState<{
    secretThuCong: string;
    qrDataUrl: string;
  } | null>(null);
  const [phienCanThuHoi, setPhienCanThuHoi] = useState<PhienItem | null>(null);
  const [maTotpCanTatMfa, setMaTotpCanTatMfa] = useState<string | null>(null);
  const [duLieuDoiMkCanXacNhan, setDuLieuDoiMkCanXacNhan] = useState<z.infer<
    typeof doiMatKhauSchema
  > | null>(null);
  const [dangDoiMatKhau, setDangDoiMatKhau] = useState(false);
  const [dangThietLapMfa, setDangThietLapMfa] = useState(false);
  const [dangXacNhanMfa, setDangXacNhanMfa] = useState(false);
  const [dangTatMfa, setDangTatMfa] = useState(false);
  const dangDoiMkRef = useRef(false);
  const dangThietLapMfaRef = useRef(false);
  const dangXacNhanMfaRef = useRef(false);
  const dangTatMfaRef = useRef(false);

  const phienQuery = useQuery<PhienItem[]>({
    queryKey: ['xac-thuc', 'phien'],
    queryFn: () => goiApi<PhienItem[]>('/xac-thuc/phien-dang-nhap'),
  });

  const doiMkForm = useForm<z.infer<typeof doiMatKhauSchema>>({
    resolver: zodResolver(doiMatKhauSchema),
    mode: 'onBlur',
    defaultValues: { matKhauHienTai: '', matKhauMoi: '' },
  });

  const mfaForm = useForm<z.infer<typeof xacNhanMfaSchema>>({
    resolver: zodResolver(xacNhanMfaSchema),
    defaultValues: { maTotp: '' },
  });

  const thuHoiMutation = useMutation({
    mutationFn: (id: string) => goiApi(`/xac-thuc/phien-dang-nhap/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      toast.success('Đã đăng xuất từ xa khỏi phiên được chọn.');
      setPhienCanThuHoi(null);
      void phienQuery.refetch();
    },
    onError: (err) => {
      setPhienCanThuHoi(null);
      toast.error(err instanceof Error ? err.message : 'Lỗi thu hồi phiên');
    },
  });

  function onDoiMatKhau(values: z.infer<typeof doiMatKhauSchema>) {
    if (dangDoiMkRef.current) return;
    setDuLieuDoiMkCanXacNhan(values);
  }

  async function thucHienDoiMatKhau() {
    if (!duLieuDoiMkCanXacNhan || dangDoiMkRef.current) return;
    dangDoiMkRef.current = true;
    setDangDoiMatKhau(true);
    let thanhCong = false;
    try {
      await goiApi('/xac-thuc/doi-mat-khau', {
        method: 'POST',
        body: JSON.stringify(duLieuDoiMkCanXacNhan),
      });
      thanhCong = true;
      setDuLieuDoiMkCanXacNhan(null);
      toast.success('Đổi mật khẩu thành công. Vui lòng đăng nhập lại.');
      queryClient.clear();
      router.replace('/dang-nhap');
    } catch (err) {
      setDuLieuDoiMkCanXacNhan(null);
      toast.error(err instanceof Error ? err.message : 'Đổi mật khẩu thất bại');
    } finally {
      if (!thanhCong) {
        dangDoiMkRef.current = false;
        setDangDoiMatKhau(false);
      }
    }
  }

  async function batDauThietLapMfa() {
    if (dangThietLapMfaRef.current) return;
    dangThietLapMfaRef.current = true;
    setDangThietLapMfa(true);
    try {
      const res = await goiApi<{ secretThuCong: string; otpauthUrl: string }>(
        '/xac-thuc/mfa/thiet-lap',
        { method: 'POST' },
      );
      const qrDataUrl = await QRCode.toDataURL(res.otpauthUrl, { width: 180, margin: 1 });
      setMfaSetup({ secretThuCong: res.secretThuCong, qrDataUrl });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Không thể khởi tạo MFA');
    } finally {
      dangThietLapMfaRef.current = false;
      setDangThietLapMfa(false);
    }
  }

  async function xacNhanMfa(values: z.infer<typeof xacNhanMfaSchema>) {
    if (nguoiDung?.mfaDaBat) {
      if (dangTatMfaRef.current) return;
      setMaTotpCanTatMfa(values.maTotp);
      return;
    }
    if (dangXacNhanMfaRef.current) return;
    dangXacNhanMfaRef.current = true;
    setDangXacNhanMfa(true);
    try {
      await goiApi('/xac-thuc/mfa/xac-nhan', {
        method: 'POST',
        body: JSON.stringify(values),
      });
      toast.success('Đã kích hoạt MFA/TOTP.');
      setMfaSetup(null);
      mfaForm.reset();
      await queryClient.invalidateQueries({ queryKey: NGUOI_DUNG_QUERY_KEY });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Mã TOTP không hợp lệ');
    } finally {
      dangXacNhanMfaRef.current = false;
      setDangXacNhanMfa(false);
    }
  }

  async function thucHienTatMfa() {
    if (!maTotpCanTatMfa || dangTatMfaRef.current) return;
    dangTatMfaRef.current = true;
    setDangTatMfa(true);
    try {
      await goiApi('/xac-thuc/mfa/tat', {
        method: 'POST',
        body: JSON.stringify({ maTotp: maTotpCanTatMfa }),
      });
      toast.success('Đã tắt xác thực MFA.');
      setMaTotpCanTatMfa(null);
      mfaForm.reset();
      await queryClient.invalidateQueries({ queryKey: NGUOI_DUNG_QUERY_KEY });
    } catch (err) {
      setMaTotpCanTatMfa(null);
      toast.error(err instanceof Error ? err.message : 'Mã TOTP không hợp lệ');
    } finally {
      dangTatMfaRef.current = false;
      setDangTatMfa(false);
    }
  }

  if (!nguoiDung) return null;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <h1 className="text-xl font-semibold text-[var(--text-primary)]">Hồ sơ & Bảo mật</h1>

      <Tabs
        value={tabHienTai}
        onValueChange={(next) =>
          router.replace(next === 'thong-tin' ? '/ho-so' : `/ho-so?tab=${next}`, {
            scroll: false,
          })
        }
      >
        <TabsList>
          <TabsTrigger value="thong-tin">Thông tin</TabsTrigger>
          <TabsTrigger value="mat-khau">Đổi mật khẩu</TabsTrigger>
          <TabsTrigger value="mfa">MFA / TOTP</TabsTrigger>
          <TabsTrigger value="phien">Phiên ({phienQuery.data?.length ?? 0})</TabsTrigger>
        </TabsList>

        <TabsContent value="thong-tin">
          <div className="rounded-[var(--radius-12)] border border-[var(--border)] bg-[var(--bg-surface)] p-5 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <p className="text-xs text-[var(--text-muted)]">Họ và tên</p>
                <p className="text-sm font-medium">{nguoiDung.hoTen}</p>
              </div>
              <div>
                <p className="text-xs text-[var(--text-muted)]">Tên đăng nhập</p>
                <p className="font-mono text-sm">{nguoiDung.tenDangNhap}</p>
              </div>
              <div>
                <p className="text-xs text-[var(--text-muted)]">Email nội bộ</p>
                <p className="text-sm">{nguoiDung.email}</p>
              </div>
              <div>
                <p className="text-xs text-[var(--text-muted)]">Chức danh</p>
                <p className="text-sm">{nguoiDung.chucDanh ?? '—'}</p>
              </div>
            </div>
            <div className="border-t border-[var(--border)] pt-4">
              <p className="mb-2 text-xs font-medium text-[var(--text-secondary)]">Vai trò được cấp</p>
              <div className="flex flex-wrap gap-2">
                {nguoiDung.vaiTro.map((v) => (
                  <span
                    key={v.id}
                    className="rounded-[var(--radius-4)] bg-[var(--primary-soft)] px-2.5 py-1 text-xs font-medium text-[var(--primary)]"
                  >
                    {v.tenVaiTro}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="mat-khau">
          <form
            onSubmit={(e) => {
              void doiMkForm.handleSubmit(onDoiMatKhau)(e);
            }}
            className="max-w-md space-y-4 rounded-[var(--radius-8)] border border-[var(--border)] bg-[var(--bg-surface)] p-5"
          >
            <div className="space-y-1.5">
              <label htmlFor="mk-cu" className="block text-xs font-medium">
                Mật khẩu hiện tại
              </label>
              <Input
                id="mk-cu"
                type="password"
                autoComplete="current-password"
                aria-invalid={Boolean(doiMkForm.formState.errors.matKhauHienTai) || undefined}
                aria-describedby={
                  doiMkForm.formState.errors.matKhauHienTai ? 'mk-cu-error' : undefined
                }
                {...doiMkForm.register('matKhauHienTai')}
              />
              {doiMkForm.formState.errors.matKhauHienTai ? (
                <p id="mk-cu-error" role="alert" className="text-xs text-[var(--error)]">
                  {doiMkForm.formState.errors.matKhauHienTai.message}
                </p>
              ) : null}
            </div>
            <div className="space-y-1.5">
              <label htmlFor="mk-moi" className="block text-xs font-medium">
                Mật khẩu mới (tối thiểu 12 ký tự, gồm hoa, thường, số, ký tự đặc biệt)
              </label>
              <Input
                id="mk-moi"
                type="password"
                autoComplete="new-password"
                aria-invalid={Boolean(doiMkForm.formState.errors.matKhauMoi) || undefined}
                aria-describedby={doiMkForm.formState.errors.matKhauMoi ? 'mk-moi-error' : undefined}
                {...doiMkForm.register('matKhauMoi')}
              />
              {doiMkForm.formState.errors.matKhauMoi ? (
                <p id="mk-moi-error" role="alert" className="text-xs text-[var(--error)]">
                  {doiMkForm.formState.errors.matKhauMoi.message}
                </p>
              ) : null}
            </div>
            <Button type="submit" dangTai={dangDoiMatKhau}>
              <KeyRound className="h-4 w-4" />
              Cập nhật mật khẩu
            </Button>
          </form>
        </TabsContent>

        <TabsContent value="mfa">
          <div className="rounded-[var(--radius-8)] border border-[var(--border)] bg-[var(--bg-surface)] p-5 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <ShieldCheck className="h-5 w-5 text-[var(--primary)]" />
                <div>
                  <p className="text-sm font-semibold">
                    Trạng thái MFA/TOTP: {nguoiDung.mfaDaBat ? 'Đang bật' : 'Chưa bật'}
                  </p>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Bảo vệ bổ sung bằng mã TOTP 6 chữ số (Google Authenticator / Microsoft Authenticator).
                  </p>
                </div>
              </div>
              {!nguoiDung.mfaDaBat && !mfaSetup ? (
                <Button type="button" dangTai={dangThietLapMfa} onClick={batDauThietLapMfa}>
                  Thiết lập MFA
                </Button>
              ) : null}
            </div>

            {mfaSetup ? (
              <div className="flex flex-col gap-4 border-t border-[var(--border)] pt-4 sm:flex-row sm:items-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={mfaSetup.qrDataUrl}
                  alt="Mã QR thiết lập MFA"
                  width={180}
                  height={180}
                  className="rounded-[var(--radius-8)] border border-[var(--border)] bg-white p-2"
                />
                <div className="space-y-3">
                  <p className="text-xs text-[var(--text-secondary)]">
                    Quét mã QR hoặc nhập khóa bí mật thủ công:
                  </p>
                  <p className="rounded bg-[var(--bg-subtle)] px-3 py-1.5 font-mono text-xs select-all">
                    {mfaSetup.secretThuCong}
                  </p>
                  <form
                    onSubmit={(e) => {
                      void mfaForm.handleSubmit(xacNhanMfa)(e);
                    }}
                    className="flex gap-2"
                  >
                    <Input
                      maxLength={6}
                      placeholder="Mã 6 số"
                      className="w-36 font-mono"
                      {...mfaForm.register('maTotp')}
                    />
                    <Button type="submit" dangTai={dangXacNhanMfa}>
                      Xác nhận bật
                    </Button>
                  </form>
                </div>
              </div>
            ) : null}

            {nguoiDung.mfaDaBat ? (
              <form
                onSubmit={(e) => {
                  void mfaForm.handleSubmit(xacNhanMfa)(e);
                }}
                className="flex flex-wrap items-center gap-2 border-t border-[var(--border)] pt-4"
              >
                <Input
                  maxLength={6}
                  placeholder="Nhập mã 6 số để tắt MFA"
                  className="w-56 font-mono"
                  {...mfaForm.register('maTotp')}
                />
                <Button type="submit" variant="destructive" dangTai={dangTatMfa}>
                  Tắt MFA
                </Button>
              </form>
            ) : null}
          </div>
        </TabsContent>

        <TabsContent value="phien">
          <div className="space-y-3">
            {phienQuery.isLoading ? (
              <Skeleton className="h-32 w-full" />
            ) : phienQuery.isError ? (
              <ErrorState
                thongDiep="Không thể tải danh sách phiên đăng nhập."
                onThuLai={() => void phienQuery.refetch()}
              />
            ) : (
              (phienQuery.data ?? []).map((p) => (
                <div
                  key={p.id}
                  className="flex flex-col justify-between gap-3 rounded-[var(--radius-8)] border border-[var(--border)] bg-[var(--bg-surface)] p-4 sm:flex-row sm:items-center"
                >
                  <div className="flex items-start gap-3">
                    <MonitorSmartphone className="mt-0.5 h-5 w-5 shrink-0 text-[var(--primary)]" />
                    <div className="space-y-1 text-xs">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <p className="font-semibold text-[var(--text-primary)]">
                          {p.laPhienHienTai ? 'Phiên hiện tại' : 'Phiên khác'} · IP:{' '}
                          <span className="font-mono">{p.diaChiIp ?? '—'}</span>
                        </p>
                        <span
                          className={
                            p.ghiNho
                              ? 'rounded-full bg-[var(--primary-soft)] px-2 py-0.5 text-xs font-medium text-[var(--primary)]'
                              : 'rounded-full bg-[var(--bg-subtle)] px-2 py-0.5 text-xs font-medium text-[var(--text-secondary)]'
                          }
                        >
                          {p.ghiNho ? 'Ghi nhớ · 30 ngày' : 'Phiên tạm'}
                        </span>
                      </div>
                      <p className="text-[var(--text-secondary)] line-clamp-1">
                        {p.userAgent ?? 'Trình duyệt nội bộ'}
                      </p>
                      <p className="tabular-nums text-[var(--text-muted)]">
                        Hoạt động gần nhất: {dinhDangNgayGio(p.lanDungCuoi)} · Hết hạn:{' '}
                        {dinhDangNgayGio(p.hetHanLuc)}
                      </p>
                    </div>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={thuHoiMutation.isPending}
                    onClick={() => setPhienCanThuHoi(p)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Thu hồi phiên
                  </Button>
                </div>
              ))
            )}
          </div>
        </TabsContent>
      </Tabs>

      <ConfirmDestructiveDialog
        open={Boolean(phienCanThuHoi)}
        onOpenChange={(open) => !open && setPhienCanThuHoi(null)}
        tieuDe={
          phienCanThuHoi?.laPhienHienTai
            ? 'Thu hồi phiên đăng nhập hiện tại?'
            : `Thu hồi phiên đăng nhập (IP: ${phienCanThuHoi?.diaChiIp ?? '—'})?`
        }
        moTa={
          phienCanThuHoi?.laPhienHienTai
            ? 'Thiết bị hiện tại sẽ bị đăng xuất khỏi hệ thống và cần đăng nhập lại.'
            : 'Thiết bị gắn với phiên này sẽ bị đăng xuất từ xa ngay lập tức.'
        }
        nhanXacNhan="Thu hồi phiên"
        dangXuLy={thuHoiMutation.isPending}
        onConfirm={() => {
          if (phienCanThuHoi && !thuHoiMutation.isPending) {
            thuHoiMutation.mutate(phienCanThuHoi.id);
          }
        }}
      />

      <ConfirmDestructiveDialog
        open={Boolean(maTotpCanTatMfa)}
        onOpenChange={(open) => !open && setMaTotpCanTatMfa(null)}
        tieuDe="Tắt xác thực hai lớp (MFA/TOTP)?"
        moTa="Tài khoản sẽ giảm mức độ bảo vệ và chỉ yêu cầu mật khẩu khi đăng nhập."
        nhanXacNhan="Tắt MFA"
        dangXuLy={dangTatMfa}
        onConfirm={() => void thucHienTatMfa()}
      />

      <ConfirmDestructiveDialog
        open={Boolean(duLieuDoiMkCanXacNhan)}
        onOpenChange={(open) => !open && setDuLieuDoiMkCanXacNhan(null)}
        tieuDe="Đổi mật khẩu tài khoản?"
        moTa="Mật khẩu mới sẽ được áp dụng ngay và phiên làm việc hiện tại sẽ tự động đăng xuất. Bạn cần đăng nhập lại bằng mật khẩu mới."
        nhanXacNhan="Đổi mật khẩu"
        bienThe="primary"
        dangXuLy={dangDoiMatKhau}
        onConfirm={() => void thucHienDoiMatKhau()}
      />
    </div>
  );
}

export default function HoSoPage() {
  return (
    <Suspense fallback={<Skeleton className="h-72 w-full" />}>
      <HoSoNoiDung />
    </Suspense>
  );
}

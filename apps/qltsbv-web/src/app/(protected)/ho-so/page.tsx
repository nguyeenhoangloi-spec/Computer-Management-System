'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import {
  CHE_DO_QUYEN_RIENG,
  layThongTinQuyen,
} from '@qltsbv/types';
import { doiMatKhauSchema, xacNhanMfaSchema } from '@qltsbv/validation';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  KeyRound,
  MonitorSmartphone,
  RefreshCw,
  ShieldCheck,
  Trash2,
} from '@/components/icons/qltsbv-icons';
import { useRouter, useSearchParams } from 'next/navigation';
import QRCode from 'qrcode';
import { Suspense, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { ConfirmDestructiveDialog } from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/empty-error-state';
import { FormActions, FormField, FormSection } from '@/components/ui/form-section';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { NGUOI_DUNG_QUERY_KEY, useNguoiDungHienTai } from '@/hooks/use-nguoi-dung-hien-tai';
import { goiApi } from '@/lib/api-client';
import { dinhDangNgayGio, dinhDangSo } from '@/lib/format';
import { moTaPhamVi } from '@/lib/phan-quyen';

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

const TAB_HO_SO_HOP_LE = new Set(['thong-tin', 'quyen', 'mat-khau', 'mfa', 'phien']);

function HoSoNoiDung() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const { nguoiDung, lamMoiQuyen } = useNguoiDungHienTai();
  const [dangDongBoQuyen, setDangDongBoQuyen] = useState(false);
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
          <TabsTrigger value="quyen">Phân quyền ({dinhDangSo(nguoiDung.quyen.length)})</TabsTrigger>
          <TabsTrigger value="mat-khau">Đổi mật khẩu</TabsTrigger>
          <TabsTrigger value="mfa">MFA / TOTP</TabsTrigger>
          <TabsTrigger value="phien">Phiên ({dinhDangSo(phienQuery.data?.length ?? 0)})</TabsTrigger>
        </TabsList>

        <TabsContent value="thong-tin">
          <div className="mac-card min-w-0 overflow-hidden p-5 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="min-w-0">
                <p className="text-xs text-[var(--text-muted)]">Họ và tên</p>
                <p className="text-sm font-medium [overflow-wrap:anywhere]">{nguoiDung.hoTen}</p>
              </div>
              <div className="min-w-0">
                <p className="text-xs text-[var(--text-muted)]">Tên đăng nhập</p>
                <p className="font-mono text-sm [overflow-wrap:anywhere]">{nguoiDung.tenDangNhap}</p>
              </div>
              <div className="min-w-0">
                <p className="text-xs text-[var(--text-muted)]">Email nội bộ</p>
                <p className="text-sm [overflow-wrap:anywhere]">{nguoiDung.email}</p>
              </div>
              <div className="min-w-0">
                <p className="text-xs text-[var(--text-muted)]">Chức danh</p>
                <p className="text-sm [overflow-wrap:anywhere]">{nguoiDung.chucDanh ?? '—'}</p>
              </div>
            </div>
            <div className="border-t border-[var(--border)] pt-4">
              <p className="mb-2 text-xs font-medium text-[var(--text-secondary)]">Vai trò được cấp</p>
              {nguoiDung.vaiTro.length === 0 ? (
                <p className="text-xs text-[var(--text-muted)]">
                  Tài khoản chưa được gán vai trò nào.
                </p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {nguoiDung.vaiTro.map((v) => (
                    <span
                      key={v.id}
                      className="max-w-full rounded-[var(--radius-4)] bg-[var(--primary-soft)] px-2.5 py-1 text-xs font-medium text-[var(--primary)] [overflow-wrap:anywhere]"
                    >
                      {v.tenVaiTro}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="quyen">
          <div className="mac-card p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                  Phân quyền hiệu lực của tài khoản
                </h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  Phạm vi dữ liệu:{' '}
                  <strong className="font-medium text-[var(--text-primary)]">
                    {moTaPhamVi(
                      nguoiDung.phamViDuLieu,
                      nguoiDung.khoaPhongPhamVi.map((k) => k.tenKhoaPhong),
                      nguoiDung.coSoPhamVi?.map((c) => c.tenCoSo),
                    )}
                  </strong>
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                dangTai={dangDongBoQuyen}
                onClick={async () => {
                  setDangDongBoQuyen(true);
                  try {
                    await lamMoiQuyen();
                    toast.success('Đã đồng bộ phân quyền mới nhất từ máy chủ.');
                  } finally {
                    setDangDongBoQuyen(false);
                  }
                }}
              >
                <RefreshCw className="h-3.5 w-3.5" /> Đồng bộ quyền
              </Button>
            </div>

            {nguoiDung.quyenRieng.length > 0 ? (
              <div className="rounded-[var(--radius-8)] bg-[var(--bg-subtle)] p-3.5 space-y-2">
                <p className="text-xs font-semibold text-[var(--text-primary)]">
                  Điều chỉnh quyền riêng cho tài khoản ({dinhDangSo(nguoiDung.quyenRieng.length)})
                </p>
                <div className="space-y-1.5">
                  {nguoiDung.quyenRieng.map((qr) => (
                    <div
                      key={qr.quyenId}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-6)] bg-[var(--bg-surface)] px-3 py-2 text-xs"
                    >
                      <div className="min-w-0 [overflow-wrap:anywhere]">
                        <span className="font-mono font-semibold text-[var(--primary)]">
                          {qr.maQuyen}
                        </span>
                        <span className="ml-2 text-[var(--text-primary)]">{qr.tenQuyen}</span>
                        {qr.lyDo ? (
                          <p className="text-[var(--text-muted)]">Lý do: {qr.lyDo}</p>
                        ) : null}
                      </div>
                      <span
                        className={
                          qr.cheDo === CHE_DO_QUYEN_RIENG.CAP_THEM
                            ? 'rounded-full bg-[var(--success-soft)] px-2.5 py-0.5 font-medium text-[var(--success)]'
                            : 'rounded-full bg-[var(--error-soft)] px-2.5 py-0.5 font-medium text-[var(--error)]'
                        }
                      >
                        {qr.cheDo === CHE_DO_QUYEN_RIENG.CAP_THEM ? '+ Cấp thêm' : '− Đã thu hồi'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {nguoiDung.quyen.length === 0 ? (
                <p className="col-span-2 text-xs text-[var(--text-muted)]">
                  Tài khoản hiện chưa được cấp quyền nghiệp vụ nào. Vui lòng liên hệ Phòng CNTT.
                </p>
              ) : (
                nguoiDung.quyen.map((ma) => {
                  const meta = layThongTinQuyen(ma);
                  return (
                    <div
                      key={ma}
                      className="rounded-[var(--radius-6)] border border-[var(--border)] bg-[var(--bg-surface)] px-3 py-2 text-xs"
                    >
                      <p className="font-mono font-semibold text-[var(--primary)]">{ma}</p>
                      <p className="mt-0.5 text-[var(--text-primary)]">{meta.tenQuyen}</p>
                      <p className="text-[var(--text-muted)]">Nhóm: {meta.tenNhomQuyen}</p>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="mat-khau">
          <form
            onSubmit={(e) => {
              void doiMkForm.handleSubmit(onDoiMatKhau)(e);
            }}
            className="mac-card max-w-md space-y-4 p-5"
          >
            <FormSection tieuDe="Đổi mật khẩu">
              <FormField
                nhan="Mật khẩu hiện tại"
                htmlFor="mk-cu"
                batBuoc
                loi={doiMkForm.formState.errors.matKhauHienTai?.message}
                loiId="mk-cu-error"
              >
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
              </FormField>
              <FormField
                nhan="Mật khẩu mới"
                htmlFor="mk-moi"
                batBuoc
                loi={doiMkForm.formState.errors.matKhauMoi?.message}
                loiId="mk-moi-error"
              >
                <Input
                  id="mk-moi"
                  type="password"
                  autoComplete="new-password"
                  placeholder="Tối thiểu 12 ký tự (hoa, thường, số, ký tự)"
                  aria-invalid={Boolean(doiMkForm.formState.errors.matKhauMoi) || undefined}
                  aria-describedby={doiMkForm.formState.errors.matKhauMoi ? 'mk-moi-error' : undefined}
                  {...doiMkForm.register('matKhauMoi')}
                />
              </FormField>
            </FormSection>
            <FormActions>
              <Button type="submit" dangTai={dangDoiMatKhau}>
                <KeyRound className="h-4 w-4" />
                Cập nhật mật khẩu
              </Button>
            </FormActions>
          </form>
        </TabsContent>

        <TabsContent value="mfa">
          <div className="mac-card p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex min-w-0 items-start gap-3">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[var(--primary)]" />
                <div className="min-w-0">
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
                  className="shrink-0 rounded-[var(--radius-8)] border border-[var(--border)] bg-white p-2"
                />
                <div className="min-w-0 space-y-3">
                  <p className="text-xs text-[var(--text-secondary)]">
                    Quét mã QR hoặc nhập khóa bí mật thủ công:
                  </p>
                  <p className="break-all rounded bg-[var(--bg-subtle)] px-3 py-1.5 font-mono text-xs select-all">
                    {mfaSetup.secretThuCong}
                  </p>
                  <form
                    onSubmit={(e) => {
                      void mfaForm.handleSubmit(xacNhanMfa)(e);
                    }}
                    className="flex flex-wrap gap-2"
                  >
                    <Input
                      kieuNhap="chu-so"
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
                  kieuNhap="chu-so"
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
            ) : (phienQuery.data ?? []).length === 0 ? (
              <EmptyState
                tieuDe="Chưa có phiên đăng nhập hoạt động"
                moTa="Các phiên đăng nhập còn hiệu lực của tài khoản sẽ hiển thị tại đây để bạn theo dõi và thu hồi từ xa."
              />
            ) : (
              (phienQuery.data ?? []).map((p) => (
                <div
                  key={p.id}
                  className="mac-card flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center"
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <MonitorSmartphone className="mt-0.5 h-5 w-5 shrink-0 text-[var(--primary)]" />
                    <div className="min-w-0 space-y-1 text-xs">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <p className="min-w-0 font-semibold text-[var(--text-primary)] [overflow-wrap:anywhere]">
                          {p.laPhienHienTai ? 'Phiên hiện tại' : 'Phiên khác'} · IP:{' '}
                          <span className="font-mono [overflow-wrap:anywhere]">{p.diaChiIp ?? '—'}</span>
                        </p>
                        <span
                          className={
                            p.ghiNho
                              ? 'shrink-0 whitespace-nowrap rounded-full bg-[var(--primary-soft)] px-2 py-0.5 text-xs font-medium text-[var(--primary)]'
                              : 'shrink-0 whitespace-nowrap rounded-full bg-[var(--bg-subtle)] px-2 py-0.5 text-xs font-medium text-[var(--text-secondary)]'
                          }
                        >
                          {p.ghiNho ? 'Ghi nhớ · 30 ngày' : 'Phiên tạm'}
                        </span>
                      </div>
                      <p
                        title={p.userAgent ?? 'Trình duyệt nội bộ'}
                        className="text-[var(--text-secondary)] line-clamp-1"
                      >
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
                    className="shrink-0 self-start sm:self-center"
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

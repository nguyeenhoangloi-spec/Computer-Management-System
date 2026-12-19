'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import {
  CHE_DO_QUYEN_RIENG,
  layThongTinQuyen,
} from '@qltsbv/types';
import { doiMatKhauSchema, xacNhanMfaSchema } from '@qltsbv/validation';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Boxes,
  Building2,
  Check,
  FileSpreadsheet,
  IconChimNen,
  ItHardware,
  KeyRound,
  LayoutDashboard,
  Monitor,
  MonitorSmartphone,
  QrCode,
  RefreshCw,
  ShieldCheck,
  Trash2,
  UserCheck,
  Wrench,
  type MacIconProps,
} from '@/components/icons/qltsbv-icons';
import { useRouter, useSearchParams } from 'next/navigation';
import QRCode from 'qrcode';
import { Suspense, useMemo, useRef, useState, type ComponentType } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { ConfirmDestructiveDialog } from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/empty-error-state';
import { FormActions, FormField, FormSection } from '@/components/ui/form-section';
import { Input } from '@/components/ui/input';
import { PageHeader } from '@/components/ui/page-header';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useDongBoUrlLacQuan } from '@/hooks/use-dong-bo-url-lac-quan';
import { NGUOI_DUNG_QUERY_KEY, useNguoiDungHienTai } from '@/hooks/use-nguoi-dung-hien-tai';
import { goiApi } from '@/lib/api-client';
import { dinhDangNgayGio } from '@/lib/format';
import { thayTheUrlAnToan } from '@/lib/lich-su-dieu-huong';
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

const THU_TU_NHOM_QUYEN = [
  'tong_quan',
  'tai_san',
  'may_tinh',
  'thiet_bi_cntt',
  'khoa_phong',
  'van_hanh',
  'kiem_ke',
  'bao_cao',
  'quan_tri',
];

const ICON_NHOM_QUYEN: Record<string, ComponentType<MacIconProps>> = {
  tong_quan: LayoutDashboard,
  tai_san: Boxes,
  may_tinh: Monitor,
  thiet_bi_cntt: ItHardware,
  khoa_phong: Building2,
  van_hanh: Wrench,
  kiem_ke: QrCode,
  bao_cao: FileSpreadsheet,
  quan_tri: ShieldCheck,
};

function HoSoNoiDung() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const { nguoiDung, lamMoiQuyen } = useNguoiDungHienTai();
  const [dangDongBoQuyen, setDangDongBoQuyen] = useState(false);
  const tabParam = searchParams.get('tab');
  const tabTuUrl = tabParam && TAB_HO_SO_HOP_LE.has(tabParam) ? tabParam : 'thong-tin';
  const [tabLocal, setTabLocal] = useDongBoUrlLacQuan(tabTuUrl);
  const tabHienTai = tabLocal;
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
    staleTime: 30_000,
  });

  const doiMkForm = useForm<z.infer<typeof doiMatKhauSchema>>({
    resolver: zodResolver(doiMatKhauSchema),
    mode: 'onBlur',
    reValidateMode: 'onBlur',
    defaultValues: { matKhauHienTai: '', matKhauMoi: '' },
  });
  const mkCuField = doiMkForm.register('matKhauHienTai');
  const mkMoiField = doiMkForm.register('matKhauMoi');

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

  const nhomQuyenHieuLuc = useMemo(() => {
    const map = new Map<
      string,
      { nhomKey: string; tenNhom: string; items: Array<{ maQuyen: string; tenQuyen: string }> }
    >();
    for (const ma of nguoiDung?.quyen ?? []) {
      const meta = layThongTinQuyen(ma);
      const existing = map.get(meta.nhomQuyen);
      if (existing) {
        existing.items.push({ maQuyen: ma, tenQuyen: meta.tenQuyen });
      } else {
        map.set(meta.nhomQuyen, {
          nhomKey: meta.nhomQuyen,
          tenNhom: meta.tenNhomQuyen,
          items: [{ maQuyen: ma, tenQuyen: meta.tenQuyen }],
        });
      }
    }
    return [...map.values()].sort((a, b) => {
      const aLon = a.items.length >= 4 ? 1 : 0;
      const bLon = b.items.length >= 4 ? 1 : 0;
      if (aLon !== bLon) return bLon - aLon;
      if (a.items.length !== b.items.length) return b.items.length - a.items.length;
      const ia = THU_TU_NHOM_QUYEN.indexOf(a.nhomKey);
      const ib = THU_TU_NHOM_QUYEN.indexOf(b.nhomKey);
      if (ia === -1 && ib === -1) return a.tenNhom.localeCompare(b.tenNhom, 'vi');
      if (ia === -1) return 1;
      if (ib === -1) return -1;
      return ia - ib;
    });
  }, [nguoiDung?.quyen]);

  if (!nguoiDung) return null;

  return (
    <div className="mx-auto max-w-4xl space-y-4">
      <PageHeader title="Hồ sơ" />

      <Tabs
        value={tabHienTai}
        onValueChange={(next) => {
          setTabLocal(next);
          thayTheUrlAnToan(router, next === 'thong-tin' ? '/ho-so' : `/ho-so?tab=${next}`);
        }}
      >
        <TabsList>
          <TabsTrigger value="thong-tin">Thông tin</TabsTrigger>
          <TabsTrigger value="quyen">Phân quyền</TabsTrigger>
          <TabsTrigger value="mat-khau">Mật khẩu</TabsTrigger>
          <TabsTrigger value="mfa">MFA</TabsTrigger>
          <TabsTrigger value="phien">Phiên</TabsTrigger>
        </TabsList>

        <TabsContent value="thong-tin">
          <div className="mac-card relative min-w-0 overflow-hidden p-6 space-y-5">
            <IconChimNen
              tone="emerald"
              className="-bottom-6 -right-3 opacity-[0.07] dark:opacity-[0.09]"
            >
              <UserCheck className="h-32 w-32" strokeWidth={1.15} />
            </IconChimNen>
            <div className="relative z-10 grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="min-w-0 space-y-1">
                <p className="text-xs font-medium text-[var(--text-primary)]">Họ và tên</p>
                <p className="text-[14.5px] font-semibold text-[var(--text-primary)] [overflow-wrap:anywhere]">{nguoiDung.hoTen}</p>
              </div>
              <div className="min-w-0 space-y-1">
                <p className="text-xs font-medium text-[var(--text-primary)]">Tên đăng nhập</p>
                <p className="font-mono text-[14.5px] text-[var(--text-primary)] [overflow-wrap:anywhere]">{nguoiDung.tenDangNhap}</p>
              </div>
              <div className="min-w-0 space-y-1">
                <p className="text-xs font-medium text-[var(--text-primary)]">Email nội bộ</p>
                <p className="text-[14.5px] text-[var(--text-primary)] [overflow-wrap:anywhere]">{nguoiDung.email}</p>
              </div>
              <div className="min-w-0 space-y-1">
                <p className="text-xs font-medium text-[var(--text-primary)]">Chức danh</p>
                <p className="text-[14.5px] text-[var(--text-primary)] [overflow-wrap:anywhere]">{nguoiDung.chucDanh ?? '—'}</p>
              </div>
            </div>
            <div className="relative z-10 space-y-2 pt-1">
              <p className="text-xs font-medium text-[var(--text-primary)]">Vai trò được cấp</p>
              {nguoiDung.vaiTro.length === 0 ? (
                <p className="text-[14.5px] text-[var(--text-primary)]">—</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {nguoiDung.vaiTro.map((v) => (
                    <span
                      key={v.id}
                      className="max-w-full rounded-full bg-[var(--primary-soft)] px-3 py-1 text-xs font-semibold text-[var(--primary)] [overflow-wrap:anywhere]"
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
          <div className="space-y-4">
            <div className="mac-card relative overflow-hidden p-5">
              <IconChimNen
                tone="emerald"
                className="-bottom-5 -right-2 opacity-[0.07] dark:opacity-[0.09]"
              >
                <KeyRound className="h-24 w-24" strokeWidth={1.15} />
              </IconChimNen>
              <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0 space-y-1">
                  <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                    Phân quyền tài khoản
                  </h2>
                  <p className="text-xs text-[var(--text-primary)] [overflow-wrap:anywhere]">
                    Phạm vi:{' '}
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
                      toast.success('Đã đồng bộ phân quyền mới nhất.');
                    } finally {
                      setDangDongBoQuyen(false);
                    }
                  }}
                >
                  <RefreshCw className="h-3.5 w-3.5" /> Đồng bộ quyền
                </Button>
              </div>
            </div>

            {nguoiDung.quyenRieng.length > 0 ? (
              <div className="mac-card relative overflow-hidden p-5 space-y-3">
                <IconChimNen
                  tone="emerald"
                  className="-bottom-5 -right-3 opacity-[0.06] dark:opacity-[0.08]"
                >
                  <ShieldCheck className="h-24 w-24" strokeWidth={1.15} />
                </IconChimNen>
                <h3 className="relative z-10 text-sm font-semibold text-[var(--text-primary)]">
                  Điều chỉnh riêng
                </h3>
                <div className="relative z-10 space-y-1.5">
                  {nguoiDung.quyenRieng.map((qr) => (
                    <div
                      key={qr.quyenId}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-4)] bg-[var(--bg-inset)] px-3.5 py-2.5 text-xs"
                    >
                      <div className="min-w-0 [overflow-wrap:anywhere]">
                        <p className="font-medium text-[var(--text-primary)]">{qr.tenQuyen}</p>
                        {qr.lyDo ? (
                          <p className="mt-0.5 text-[var(--text-primary)]">{qr.lyDo}</p>
                        ) : null}
                      </div>
                      <span
                        className={
                          qr.cheDo === CHE_DO_QUYEN_RIENG.CAP_THEM
                            ? 'shrink-0 rounded-full bg-[var(--success-soft)] px-2.5 py-0.5 font-medium text-[var(--success)]'
                            : 'shrink-0 rounded-full bg-[var(--error-soft)] px-2.5 py-0.5 font-medium text-[var(--error)]'
                        }
                      >
                        {qr.cheDo === CHE_DO_QUYEN_RIENG.CAP_THEM ? '+ Cấp thêm' : '− Đã thu hồi'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}

            {nhomQuyenHieuLuc.length === 0 ? (
              <EmptyState
                bieuTuong={KeyRound}
                tieuDe="Chưa được cấp quyền"
                moTa="Liên hệ Phòng CNTT để được cấp quyền truy cập nghiệp vụ."
              />
            ) : (
              <div className="grid grid-cols-1 items-start gap-3 md:grid-cols-2">
                {nhomQuyenHieuLuc.map((nhom) => {
                  const GroupIcon = ICON_NHOM_QUYEN[nhom.nhomKey] ?? KeyRound;
                  const laNhomLon = nhom.items.length >= 4;
                  return (
                    <section
                      key={nhom.nhomKey}
                      aria-label={nhom.tenNhom}
                      className={
                        laNhomLon
                          ? 'mac-card relative overflow-hidden p-4 sm:p-5 space-y-3 md:col-span-2'
                          : 'mac-card relative overflow-hidden p-4 sm:p-5 space-y-3'
                      }
                    >
                      <IconChimNen
                        tone="emerald"
                        className="-bottom-5 -right-3 opacity-[0.06] dark:opacity-[0.08]"
                      >
                        <GroupIcon className="h-24 w-24" strokeWidth={1.15} />
                      </IconChimNen>
                      <h3 className="relative z-10 text-sm font-semibold text-[var(--text-primary)]">
                        {nhom.tenNhom}
                      </h3>
                      <ul
                        className={
                          laNhomLon
                            ? 'relative z-10 grid grid-cols-1 gap-1.5 sm:grid-cols-2'
                            : 'relative z-10 space-y-1.5'
                        }
                      >
                        {nhom.items.map((item) => (
                          <li
                            key={item.maQuyen}
                            className="flex items-start gap-2 rounded-[var(--radius-4)] bg-[var(--bg-inset)] px-3 py-2 text-xs text-[var(--text-primary)]"
                          >
                            <Check
                              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--text-primary)]"
                              strokeWidth={2.2}
                              aria-hidden="true"
                            />
                            <span className="min-w-0 leading-snug [overflow-wrap:anywhere]">{item.tenQuyen}</span>
                          </li>
                        ))}
                      </ul>
                    </section>
                  );
                })}
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="mat-khau">
          <form
            onSubmit={(e) => {
              void doiMkForm.handleSubmit(onDoiMatKhau)(e);
            }}
            className="mac-card relative overflow-hidden max-w-md space-y-5 p-6"
          >
            <IconChimNen
              tone="emerald"
              className="-bottom-5 -right-2 opacity-[0.07] dark:opacity-[0.09]"
            >
              <KeyRound className="h-28 w-28" strokeWidth={1.15} />
            </IconChimNen>
            <FormSection className="relative z-10">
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
                  placeholder="Mật khẩu đang dùng"
                  aria-invalid={Boolean(doiMkForm.formState.errors.matKhauHienTai) || undefined}
                  aria-describedby={
                    doiMkForm.formState.errors.matKhauHienTai ? 'mk-cu-error' : undefined
                  }
                  {...mkCuField}
                  onChange={(e) => {
                    if (doiMkForm.formState.errors.matKhauHienTai) {
                      doiMkForm.clearErrors('matKhauHienTai');
                    }
                    void mkCuField.onChange(e);
                  }}
                  onBlur={(e) => {
                    if (!e.target.value.trim() && !doiMkForm.formState.isSubmitted) return;
                    void mkCuField.onBlur(e);
                  }}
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
                  placeholder="Ít nhất 12 ký tự"
                  aria-invalid={Boolean(doiMkForm.formState.errors.matKhauMoi) || undefined}
                  aria-describedby={
                    doiMkForm.formState.errors.matKhauMoi
                      ? 'mk-moi-hint mk-moi-error'
                      : 'mk-moi-hint'
                  }
                  {...mkMoiField}
                  onChange={(e) => {
                    if (doiMkForm.formState.errors.matKhauMoi) {
                      doiMkForm.clearErrors('matKhauMoi');
                    }
                    void mkMoiField.onChange(e);
                  }}
                  onBlur={(e) => {
                    if (!e.target.value.trim() && !doiMkForm.formState.isSubmitted) return;
                    void mkMoiField.onBlur(e);
                  }}
                />
                <p
                  id="mk-moi-hint"
                  className="text-xs leading-4 text-[var(--text-primary)] opacity-65 text-pretty"
                >
                  Gồm chữ hoa, chữ thường, số và ký tự đặc biệt.
                </p>
              </FormField>
            </FormSection>
            <FormActions className="relative z-10">
              <Button type="submit" dangTai={dangDoiMatKhau} className="min-h-[42px] px-5 font-semibold">
                Cập nhật mật khẩu
              </Button>
            </FormActions>
          </form>
        </TabsContent>

        <TabsContent value="mfa">
          <div className="mac-card relative overflow-hidden p-6 space-y-5">
            <IconChimNen
              tone="emerald"
              className="-bottom-5 -right-2 opacity-[0.07] dark:opacity-[0.09]"
            >
              <ShieldCheck className="h-24 w-24" strokeWidth={1.15} />
            </IconChimNen>
            <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[var(--text-primary)]">
                  Trạng thái MFA/TOTP: {nguoiDung.mfaDaBat ? 'Đang bật' : 'Chưa bật'}
                </p>
              </div>
              {!nguoiDung.mfaDaBat && !mfaSetup ? (
                <Button type="button" dangTai={dangThietLapMfa} onClick={batDauThietLapMfa}>
                  Thiết lập MFA
                </Button>
              ) : null}
            </div>

            {mfaSetup ? (
              <div className="relative z-10 flex flex-col gap-4 rounded-[var(--radius-8)] bg-[var(--bg-inset)] p-4 sm:flex-row sm:items-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={mfaSetup.qrDataUrl}
                  alt="Mã QR thiết lập MFA"
                  width={180}
                  height={180}
                  className="shrink-0 rounded-[var(--radius-8)] bg-white p-2 shadow-[var(--shadow-subtle)]"
                />
                <div className="min-w-0 space-y-3">
                  <p className="text-xs text-[var(--text-primary)]">
                    Quét mã QR hoặc nhập khóa bí mật thủ công:
                  </p>
                  <p className="[overflow-wrap:anywhere] rounded bg-[var(--bg-subtle)] px-3 py-1.5 font-mono text-xs select-all">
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
                      className="w-36 max-w-full font-mono placeholder:font-sans"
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
                className="relative z-10 flex flex-wrap items-center gap-2 pt-2"
              >
                <Input
                  kieuNhap="chu-so"
                  maxLength={6}
                  placeholder="Mã xác thực 6 số"
                  className="w-56 max-w-full font-mono placeholder:font-sans"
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
                bieuTuong={MonitorSmartphone}
                tieuDe="Chưa có phiên đăng nhập hoạt động"
                moTa="Các phiên đăng nhập còn hiệu lực của tài khoản sẽ hiển thị tại đây để bạn theo dõi và thu hồi từ xa."
              />
            ) : (
              (phienQuery.data ?? []).map((p) => (
                <div
                  key={p.id}
                  className="mac-card relative overflow-hidden flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center"
                >
                  <IconChimNen
                    tone={p.laPhienHienTai ? 'emerald' : 'neutral'}
                    className="-bottom-5 -right-2 opacity-[0.07] dark:opacity-[0.09]"
                  >
                    <MonitorSmartphone className="h-24 w-24" strokeWidth={1.15} />
                  </IconChimNen>
                  <div className="relative z-10 min-w-0 space-y-1 text-xs">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <p className="min-w-0 font-semibold text-[var(--text-primary)] [overflow-wrap:anywhere]">
                        {p.laPhienHienTai ? 'Phiên hiện tại' : 'Phiên khác'} | IP:{' '}
                        <span className="font-mono [overflow-wrap:anywhere]">{p.diaChiIp ?? '—'}</span>
                      </p>
                      <span
                        className={
                          p.ghiNho
                            ? 'shrink-0 whitespace-nowrap rounded-full bg-[var(--primary-soft)] px-2 py-0.5 text-xs font-medium text-[var(--primary)]'
                            : 'shrink-0 whitespace-nowrap rounded-full bg-[var(--bg-subtle)] px-2 py-0.5 text-xs font-medium text-[var(--text-primary)]'
                        }
                      >
                        {p.ghiNho ? 'Ghi nhớ' : 'Phiên tạm'}
                      </span>
                    </div>
                    <p className="tabular-nums text-[var(--text-primary)]">
                      Hoạt động gần nhất: {dinhDangNgayGio(p.lanDungCuoi)}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="relative z-10 shrink-0 self-start sm:self-center"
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

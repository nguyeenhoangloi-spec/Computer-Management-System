'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import {
  CHE_DO_QUYEN_RIENG,
  type KetQuaDoiMatKhau,
  type KetQuaThuHoiPhien,
} from '@qltsbv/types';
import { doiMatKhauSchema, xacNhanMfaSchema } from '@qltsbv/validation';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Boxes,
  BriefcaseBusiness,
  Check,
  Eye,
  EyeOff,
  FileSpreadsheet,
  Hospital,
  IconChimNen,
  KeyRound,
  LayoutDashboard,
  Monitor,
  MonitorSmartphone,
  QrCode,
  ServerCog,
  ShieldCheck,
  Trash2,
  UserCheck,
  Wrench,
  type MacIconProps,
} from '@/components/icons/qltsbv-icons';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useMemo, useRef, useState, type ComponentType } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { ConfirmDestructiveDialog } from '@/components/ui/alert-dialog';
import {
  KhoiThietLapMfaQr,
  layMfaSetupDangCho,
  luuMfaSetupDangCho,
  taoAnhQrMfa,
  xoaMfaSetupDangCho,
  type DuLieuThietLapMfa,
} from '@/components/layout/khoi-thiet-lap-mfa-qr';
import { TheTuDongDangXuatPhienCu } from '@/components/layout/the-tu-dong-dang-xuat-phien-cu';
import { Button } from '@/components/ui/button';
import { RefreshSpinIcon } from '@/components/ui/refresh-spin-icon';
import {
  HoSoPhienListSkeleton,
  HoSoSkeleton,
} from '@/components/ho-so/ho-so-skeleton';
import { EmptyState, ErrorState } from '@/components/ui/empty-error-state';
import {
  AnimatedErrorBanner,
  FormActions,
  FormField,
  FormSection,
} from '@/components/ui/form-section';
import { Input } from '@/components/ui/input';
import { MacFluidDisclosure } from '@/components/ui/mac-fluid-disclosure';
import { PageHeader } from '@/components/ui/page-header';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useDongBoUrlLacQuan } from '@/hooks/use-dong-bo-url-lac-quan';
import { useHienSauTaiLanh } from '@/hooks/use-hien-sau-tai-lanh';
import { NGUOI_DUNG_QUERY_KEY, useNguoiDungHienTai } from '@/hooks/use-nguoi-dung-hien-tai';
import {
  phatDongBoTaiKhoanLienTab,
  useTaiKhoanPhien,
} from '@/hooks/use-tai-khoan-phien';
import { goiApi } from '@/lib/api-client';
import { dinhDangNgayGio } from '@/lib/format';
import { xoaCookiePhienClient } from '@/lib/remember-login';
import { thayTheUrlAnToan } from '@/lib/lich-su-dieu-huong';
import { moTaPhamVi } from '@/lib/phan-quyen';
import {
  TEN_TRANG,
  THU_TU_NHOM_QUYEN,
  chuanHoaTenQuyen,
  chuanHoaTenVaiTro,
  layThongTinQuyenHienThi,
  soSanhThuTuQuyen,
} from '@/lib/thuat-ngu';
import { cn } from '@/lib/utils';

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

const ICON_NHOM_QUYEN: Record<string, ComponentType<MacIconProps>> = {
  tong_quan: LayoutDashboard,
  dich_vu_cntt: BriefcaseBusiness,
  tai_san: Boxes,
  may_tinh: Monitor,
  thiet_bi_cntt: ServerCog,
  khoa_phong: Hospital,
  van_hanh: Wrench,
  kiem_ke: QrCode,
  bao_cao: FileSpreadsheet,
  quan_tri: ShieldCheck,
};

const doiMatKhauHoSoSchema = doiMatKhauSchema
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

type DoiMatKhauHoSoValues = z.infer<typeof doiMatKhauHoSoSchema>;

function HoSoNoiDung() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const { nguoiDung, lamMoiQuyen } = useNguoiDungHienTai();
  const { apDungNguoiDungMoi } = useTaiKhoanPhien({ enabled: false });
  const [dangDongBoQuyen, setDangDongBoQuyen] = useState(false);
  const tabParam = searchParams.get('tab');
  const tabTuUrl = tabParam && TAB_HO_SO_HOP_LE.has(tabParam) ? tabParam : 'thong-tin';
  const [tabLocal, setTabLocal] = useDongBoUrlLacQuan(tabTuUrl);
  const tabHienTai = tabLocal;
  const [mfaSetup, setMfaSetup] = useState<DuLieuThietLapMfa | null>(null);
  const [lastMfaSetup, setLastMfaSetup] = useState<DuLieuThietLapMfa | null>(null);
  if (mfaSetup && lastMfaSetup !== mfaSetup) {
    setLastMfaSetup(mfaSetup);
  }
  const [phienCanThuHoi, setPhienCanThuHoi] = useState<PhienItem | null>(null);
  const [maTotpCanTatMfa, setMaTotpCanTatMfa] = useState<string | null>(null);
  const [duLieuDoiMkCanXacNhan, setDuLieuDoiMkCanXacNhan] = useState<z.infer<
    typeof doiMatKhauSchema
  > | null>(null);
  const [hienMkCu, setHienMkCu] = useState(false);
  const [hienMkMoi, setHienMkMoi] = useState(false);
  const [hienMkXn, setHienMkXn] = useState(false);
  const [loiDoiMkChung, setLoiDoiMkChung] = useState<string | null>(null);
  const [dangDoiMatKhau, setDangDoiMatKhau] = useState(false);
  const [dangThietLapMfa, setDangThietLapMfa] = useState(false);
  const [dangXacNhanMfa, setDangXacNhanMfa] = useState(false);
  const [dangTatMfa, setDangTatMfa] = useState(false);
  const dangDoiMkRef = useRef(false);
  const dangThietLapMfaRef = useRef(false);
  const dangXacNhanMfaRef = useRef(false);
  const dangTatMfaRef = useRef(false);

  useEffect(() => {
    if (nguoiDung?.id && nguoiDung.mfaDaBat) {
      xoaMfaSetupDangCho(nguoiDung.id);
    }
  }, [nguoiDung?.id, nguoiDung?.mfaDaBat]);

  const phienQuery = useQuery<PhienItem[]>({
    queryKey: ['xac-thuc', 'phien'],
    queryFn: () => goiApi<PhienItem[]>('/xac-thuc/phien-dang-nhap'),
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });

  const canRevealPhien = useHienSauTaiLanh(phienQuery.isLoading);

  const doiMkForm = useForm<DoiMatKhauHoSoValues>({
    resolver: zodResolver(doiMatKhauHoSoSchema),
    mode: 'onBlur',
    reValidateMode: 'onBlur',
    defaultValues: { matKhauHienTai: '', matKhauMoi: '', xacNhanMatKhauMoi: '' },
  });
  const mkCuField = doiMkForm.register('matKhauHienTai');
  const mkMoiField = doiMkForm.register('matKhauMoi');
  const mkXnField = doiMkForm.register('xacNhanMatKhauMoi');

  const mfaForm = useForm<z.infer<typeof xacNhanMfaSchema>>({
    resolver: zodResolver(xacNhanMfaSchema),
    defaultValues: { maTotp: '' },
  });

  const thuHoiMutation = useMutation({
    mutationFn: (phien: { id: string; laPhienHienTai: boolean }) =>
      goiApi<KetQuaThuHoiPhien>(`/xac-thuc/phien-dang-nhap/${phien.id}`, { method: 'DELETE' }),
    onSuccess: async (res, phien) => {
      setPhienCanThuHoi(null);
      if (phien.laPhienHienTai) {
        if (res?.daChuyenSang) {
          const ndMoi = await apDungNguoiDungMoi(res.daChuyenSang);
          toast.success('Đã đăng xuất khỏi phiên hiện tại.', {
            description: `Đang sử dụng tài khoản @${ndMoi.tenDangNhap}.`,
          });
          return;
        }
        toast.success('Đã đăng xuất khỏi phiên hiện tại.');
        xoaCookiePhienClient();
        phatDongBoTaiKhoanLienTab({ loai: 'DANG_XUAT', nguoiDungId: null });
        queryClient.clear();
        router.replace('/dang-nhap');
        return;
      }
      toast.success('Đã đăng xuất từ xa khỏi phiên được chọn.');
      void phienQuery.refetch();
    },
    onError: (err) => {
      setPhienCanThuHoi(null);
      toast.error(
        err instanceof Error ? err.message : 'Chưa thể đăng xuất phiên này. Vui lòng thử lại.',
      );
    },
  });

  function onDoiMatKhau(values: DoiMatKhauHoSoValues) {
    if (dangDoiMkRef.current) return;
    setLoiDoiMkChung(null);
    setDuLieuDoiMkCanXacNhan({
      matKhauHienTai: values.matKhauHienTai,
      matKhauMoi: values.matKhauMoi,
    });
  }

  async function thucHienDoiMatKhau() {
    if (!duLieuDoiMkCanXacNhan || dangDoiMkRef.current) return;
    dangDoiMkRef.current = true;
    setDangDoiMatKhau(true);
    setLoiDoiMkChung(null);
    let thanhCong = false;
    try {
      const res = await goiApi<KetQuaDoiMatKhau>('/xac-thuc/doi-mat-khau', {
        method: 'POST',
        body: JSON.stringify(duLieuDoiMkCanXacNhan),
      });
      thanhCong = true;
      setDuLieuDoiMkCanXacNhan(null);
      if (res?.daChuyenSang) {
        const ndMoi = await apDungNguoiDungMoi(res.daChuyenSang);
        doiMkForm.reset();
        toast.success('Đã đổi mật khẩu.', {
          description: `Đang sử dụng tài khoản @${ndMoi.tenDangNhap}.`,
        });
        dangDoiMkRef.current = false;
        setDangDoiMatKhau(false);
        return;
      }
      toast.success('Đã đổi mật khẩu.', {
        description: 'Vui lòng đăng nhập lại bằng mật khẩu mới.',
      });
      xoaCookiePhienClient();
      phatDongBoTaiKhoanLienTab({ loai: 'DANG_XUAT', nguoiDungId: null });
      queryClient.clear();
      router.replace('/dang-nhap');
    } catch (err) {
      setDuLieuDoiMkCanXacNhan(null);
      const msg =
        err instanceof Error
          ? err.message
          : 'Chưa thể đổi mật khẩu. Vui lòng kiểm tra thông tin và thử lại.';
      const norm = msg.toLowerCase();
      if (norm.includes('hiện tại') && (norm.includes('chính xác') || norm.includes('không đúng'))) {
        doiMkForm.setError('matKhauHienTai', { type: 'server', message: msg });
        window.setTimeout(() => doiMkForm.setFocus('matKhauHienTai'), 120);
      } else if (norm.includes('khác mật khẩu hiện tại') || norm.includes('mật khẩu mới')) {
        doiMkForm.setError('matKhauMoi', { type: 'server', message: msg });
        window.setTimeout(() => doiMkForm.setFocus('matKhauMoi'), 120);
      } else {
        setLoiDoiMkChung(msg);
      }
      toast.error(msg);
    } finally {
      if (!thanhCong) {
        dangDoiMkRef.current = false;
        setDangDoiMatKhau(false);
      }
    }
  }

  async function batDauThietLapMfa() {
    if (dangThietLapMfaRef.current || !nguoiDung) return;
    const daSanSang = layMfaSetupDangCho(nguoiDung.id);
    if (daSanSang) {
      setMfaSetup(daSanSang);
      return;
    }
    dangThietLapMfaRef.current = true;
    setDangThietLapMfa(true);
    try {
      const res = await goiApi<{ secretThuCong: string; otpauthUrl: string }>(
        '/xac-thuc/mfa/thiet-lap',
        { method: 'POST' },
      );
      const qrDataUrl = await taoAnhQrMfa(res.otpauthUrl);
      const nextSetup: DuLieuThietLapMfa = { secretThuCong: res.secretThuCong, qrDataUrl };
      luuMfaSetupDangCho(nguoiDung.id, nextSetup);
      setMfaSetup(nextSetup);
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : 'Chưa thể thiết lập xác thực 2 lớp. Vui lòng thử lại.',
      );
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
      toast.success('Đã bật xác thực 2 lớp.');
      xoaMfaSetupDangCho(nguoiDung?.id);
      setMfaSetup(null);
      mfaForm.reset();
      await queryClient.invalidateQueries({ queryKey: NGUOI_DUNG_QUERY_KEY });
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : 'Mã xác thực 6 chữ số chưa đúng hoặc đã hết hạn. Vui lòng thử lại.',
      );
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
      toast.success('Đã tắt xác thực 2 lớp.');
      xoaMfaSetupDangCho(nguoiDung?.id);
      setMaTotpCanTatMfa(null);
      mfaForm.reset();
      await queryClient.invalidateQueries({ queryKey: NGUOI_DUNG_QUERY_KEY });
    } catch (err) {
      setMaTotpCanTatMfa(null);
      toast.error(
        err instanceof Error
          ? err.message
          : 'Mã xác thực 6 chữ số chưa đúng hoặc đã hết hạn. Vui lòng thử lại.',
      );
    } finally {
      dangTatMfaRef.current = false;
      setDangTatMfa(false);
    }
  }

  const nhomQuyenHieuLuc = useMemo(() => {
    const map = new Map<
      string,
      {
        nhomKey: string;
        tenNhom: string;
        items: Array<{ maQuyen: string; tenQuyen: string; dangPhatTrien: boolean }>;
      }
    >();
    for (const ma of nguoiDung?.quyen ?? []) {
      const meta = layThongTinQuyenHienThi(ma);
      const item = { maQuyen: ma, tenQuyen: meta.tenQuyen, dangPhatTrien: meta.dangPhatTrien };
      const existing = map.get(meta.nhomQuyen);
      if (existing) {
        existing.items.push(item);
      } else {
        map.set(meta.nhomQuyen, {
          nhomKey: meta.nhomQuyen,
          tenNhom: meta.tenNhomQuyen,
          items: [item],
        });
      }
    }
    return [...map.values()]
      .map((nhom) => ({
        ...nhom,
        items: [...nhom.items].sort((a, b) => soSanhThuTuQuyen(a.maQuyen, b.maQuyen)),
      }))
      .sort((a, b) => {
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

  if (!nguoiDung) return <HoSoSkeleton tab={tabHienTai} treHienThi={false} />;

  return (
    <div className="mx-auto max-w-4xl space-y-4">
      <PageHeader title={TEN_TRANG.HO_SO} />

      <Tabs
        keepVisited
        value={tabHienTai}
        onValueChange={(next) => {
          setTabLocal(next);
          thayTheUrlAnToan(router, next === 'thong-tin' ? '/ho-so' : `/ho-so?tab=${next}`);
        }}
      >
        <TabsList>
          <TabsTrigger value="thong-tin">Thông tin</TabsTrigger>
          <TabsTrigger value="quyen">Quyền của tôi</TabsTrigger>
          <TabsTrigger value="mat-khau">Mật khẩu</TabsTrigger>
          <TabsTrigger value="mfa">Xác thực 2 lớp</TabsTrigger>
          <TabsTrigger value="phien">Phiên đăng nhập</TabsTrigger>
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
                <p className="text-[length:var(--text-caption)] font-medium text-[var(--text-primary)]">Họ và tên</p>
                <p className="text-[length:var(--text-body)] font-medium text-[var(--text-primary)] [overflow-wrap:anywhere]">{nguoiDung.hoTen}</p>
              </div>
              <div className="min-w-0 space-y-1">
                <p className="text-[length:var(--text-caption)] font-medium text-[var(--text-primary)]">Tên đăng nhập</p>
                <p className="font-mono text-[length:var(--text-body)] text-[var(--text-primary)] [overflow-wrap:anywhere]">{nguoiDung.tenDangNhap}</p>
              </div>
              <div className="min-w-0 space-y-1">
                <p className="text-[length:var(--text-caption)] font-medium text-[var(--text-primary)]">Email</p>
                <p className="text-[length:var(--text-body)] text-[var(--text-primary)] [overflow-wrap:anywhere]">{nguoiDung.email}</p>
              </div>
              <div className="min-w-0 space-y-1">
                <p className="text-[length:var(--text-caption)] font-medium text-[var(--text-primary)]">Chức danh</p>
                <p className="text-[length:var(--text-body)] text-[var(--text-primary)] [overflow-wrap:anywhere]">{nguoiDung.chucDanh ?? '—'}</p>
              </div>
            </div>
            <div className="relative z-10 space-y-2 pt-1">
              <p className="text-[length:var(--text-caption)] font-medium text-[var(--text-primary)]">Vai trò được cấp</p>
              {nguoiDung.vaiTro.length === 0 ? (
                <p className="text-[length:var(--text-body)] text-[var(--text-primary)]">—</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {nguoiDung.vaiTro.map((v) => (
                    <span
                      key={v.id}
                      className="max-w-full rounded-full bg-[var(--primary-soft)] px-3 py-1 text-[length:var(--text-caption)] font-medium text-[var(--primary)] [overflow-wrap:anywhere]"
                    >
                      {chuanHoaTenVaiTro(v.tenVaiTro, v.maVaiTro)}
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
                  <h2 className="text-[length:var(--text-subheading)] font-semibold text-[var(--text-primary)] text-balance">
                    Phân quyền tài khoản
                  </h2>
                  <p className="text-[length:var(--text-caption)] text-[var(--text-primary)] [overflow-wrap:anywhere]">
                    Phạm vi dữ liệu:{' '}
                    <strong className="font-semibold text-[var(--text-primary)]">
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
                  disabled={dangDongBoQuyen}
                  aria-busy={dangDongBoQuyen || undefined}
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
                  <RefreshSpinIcon dangTai={dangDongBoQuyen} className="h-3.5 w-3.5" /> Đồng bộ quyền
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
                <h3 className="relative z-10 text-[length:var(--text-subheading)] font-semibold text-[var(--text-primary)]">
                  Quyền điều chỉnh riêng
                </h3>
                <div className="relative z-10 space-y-1.5">
                  {nguoiDung.quyenRieng.map((qr) => (
                    <div
                      key={qr.quyenId}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-4)] bg-[var(--bg-inset)] px-3.5 py-2.5 text-[length:var(--text-caption)]"
                    >
                      <div className="min-w-0 [overflow-wrap:anywhere]">
                        <p className="font-medium text-[var(--text-primary)]">
                          {chuanHoaTenQuyen(qr.tenQuyen, qr.maQuyen)}
                        </p>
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
                        {qr.cheDo === CHE_DO_QUYEN_RIENG.CAP_THEM ? '+ Cấp thêm' : '− Thu hồi'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}

            {nhomQuyenHieuLuc.length === 0 ? (
              <EmptyState
                minhHoa="trang-thai/bao-mat"
                tieuDe="Chưa được cấp quyền"
                moTa={'Tài khoản chưa có quyền nghiệp vụ.\nLiên hệ quản trị viên để được cấp quyền.'}
              />
            ) : (
              <div className="grid grid-cols-1 items-start gap-3 md:grid-cols-2">
                {nhomQuyenHieuLuc.map((nhom) => {
                  const GroupIcon = ICON_NHOM_QUYEN[nhom.nhomKey] ?? KeyRound;
                  const laNhomLon = nhom.items.length >= 4;
                  const caNhomDangPhatTrien = nhom.items.every((item) => item.dangPhatTrien);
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
                      <div className="relative z-10 flex flex-wrap items-center gap-2">
                        <h3 className="text-[length:var(--text-subheading)] font-semibold text-[var(--text-primary)]">
                          {nhom.tenNhom}
                        </h3>
                        {caNhomDangPhatTrien ? (
                          <span
                            title="Phân hệ này đang phát triển; quyền đã cấp sẽ tự động có hiệu lực khi tính năng ra mắt."
                            className="rounded-full bg-[var(--warning-soft)] px-2 py-0.5 text-[length:var(--text-caption)] font-normal text-[var(--warning)] whitespace-nowrap"
                          >
                            Đang phát triển
                          </span>
                        ) : null}
                      </div>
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
                            className="flex items-start gap-2 rounded-[var(--radius-4)] bg-[var(--bg-inset)] px-3 py-2 text-[length:var(--text-caption)] text-[var(--text-primary)]"
                          >
                            <Check
                              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--text-primary)]"
                              strokeWidth={2.2}
                              aria-hidden="true"
                            />
                            <span className="flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-0.5 leading-snug">
                              <span className="[overflow-wrap:anywhere]">{item.tenQuyen}</span>
                              {!caNhomDangPhatTrien && item.dangPhatTrien ? (
                                <span
                                  title="Tính năng này đang phát triển; quyền đã cấp sẽ tự động có hiệu lực khi ra mắt."
                                  className="shrink-0 whitespace-nowrap rounded-full bg-[var(--warning-soft)] px-2 py-0.5 text-[length:var(--text-caption)] font-normal text-[var(--warning)]"
                                >
                                  Đang phát triển
                                </span>
                              ) : null}
                            </span>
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
            noValidate
            onSubmit={(e) => {
              setLoiDoiMkChung(null);
              void doiMkForm.handleSubmit(onDoiMatKhau)(e);
            }}
            data-smooth-card="true"
            className="relative isolate max-w-md space-y-5 rounded-[var(--radius-10)] p-6"
          >
            <div
              data-smooth-card-bg="true"
              aria-hidden="true"
              className="mac-card pointer-events-none absolute inset-0 -z-10 overflow-hidden rounded-[inherit]"
            >
              <IconChimNen
                tone="emerald"
                className="-bottom-5 -right-2 opacity-[0.07] dark:opacity-[0.09]"
              >
                <KeyRound className="h-28 w-28" strokeWidth={1.15} />
              </IconChimNen>
            </div>
            <FormSection className="relative z-10">
              <FormField
                nhan="Mật khẩu hiện tại"
                htmlFor="mk-cu"
                batBuoc
                loi={doiMkForm.formState.errors.matKhauHienTai?.message}
                loiId="mk-cu-error"
              >
                <div className="relative">
                  <Input
                    id="mk-cu"
                    type={hienMkCu ? 'text' : 'password'}
                    autoComplete="current-password"
                    enterKeyHint="next"
                    placeholder="Nhập mật khẩu hiện tại"
                    className="pr-10"
                    aria-invalid={Boolean(doiMkForm.formState.errors.matKhauHienTai) || undefined}
                    aria-describedby={
                      doiMkForm.formState.errors.matKhauHienTai ? 'mk-cu-error' : undefined
                    }
                    {...mkCuField}
                    onChange={(e) => {
                      if (loiDoiMkChung) setLoiDoiMkChung(null);
                      if (doiMkForm.formState.errors.matKhauHienTai) {
                        doiMkForm.clearErrors('matKhauHienTai');
                      }
                      if (
                        doiMkForm.formState.errors.matKhauMoi?.message?.includes(
                          'khác mật khẩu hiện tại',
                        )
                      ) {
                        doiMkForm.clearErrors('matKhauMoi');
                      }
                      void mkCuField.onChange(e);
                    }}
                    onBlur={(e) => {
                      if (!e.target.value.trim() && !doiMkForm.formState.isSubmitted) return;
                      void mkCuField.onBlur(e);
                    }}
                  />
                  <button
                    type="button"
                    tabIndex={-1}
                    aria-label={hienMkCu ? 'Ẩn mật khẩu hiện tại' : 'Hiện mật khẩu hiện tại'}
                    onClick={() => setHienMkCu((v) => !v)}
                    className="absolute right-1.5 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-[var(--text-primary)] opacity-70 transition-[background-color,opacity] duration-[var(--duration-fast)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--icon-ghost-hover)] [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-100 cursor-pointer"
                  >
                    {hienMkCu ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </FormField>
              <FormField
                nhan="Mật khẩu mới"
                htmlFor="mk-moi"
                batBuoc
                loi={doiMkForm.formState.errors.matKhauMoi?.message}
                loiId="mk-moi-error"
              >
                <div className="relative">
                  <Input
                    id="mk-moi"
                    type={hienMkMoi ? 'text' : 'password'}
                    autoComplete="new-password"
                    enterKeyHint="next"
                    placeholder="Ít nhất 12 ký tự"
                    className="pr-10"
                    aria-invalid={Boolean(doiMkForm.formState.errors.matKhauMoi) || undefined}
                    aria-describedby={
                      doiMkForm.formState.errors.matKhauMoi
                        ? 'mk-moi-hint mk-moi-error'
                        : 'mk-moi-hint'
                    }
                    {...mkMoiField}
                    onChange={(e) => {
                      if (loiDoiMkChung) setLoiDoiMkChung(null);
                      if (doiMkForm.formState.errors.matKhauMoi) {
                        doiMkForm.clearErrors('matKhauMoi');
                      }
                      if (doiMkForm.formState.errors.xacNhanMatKhauMoi) {
                        doiMkForm.clearErrors('xacNhanMatKhauMoi');
                      }
                      void mkMoiField.onChange(e);
                    }}
                    onBlur={(e) => {
                      if (!e.target.value.trim() && !doiMkForm.formState.isSubmitted) return;
                      void mkMoiField.onBlur(e);
                    }}
                  />
                  <button
                    type="button"
                    tabIndex={-1}
                    aria-label={hienMkMoi ? 'Ẩn mật khẩu mới' : 'Hiện mật khẩu mới'}
                    onClick={() => setHienMkMoi((v) => !v)}
                    className="absolute right-1.5 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-[var(--text-primary)] opacity-70 transition-[background-color,opacity] duration-[var(--duration-fast)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--icon-ghost-hover)] [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-100 cursor-pointer"
                  >
                    {hienMkMoi ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                <p
                  id="mk-moi-hint"
                  className="text-[length:var(--text-caption)] leading-5 text-[var(--text-primary)] opacity-75 text-pretty"
                >
                  Gồm chữ in hoa, chữ thường, chữ số và ký tự đặc biệt.
                </p>
              </FormField>
              <FormField
                nhan="Nhập lại mật khẩu mới"
                htmlFor="mk-xn"
                batBuoc
                loi={doiMkForm.formState.errors.xacNhanMatKhauMoi?.message}
                loiId="mk-xn-error"
              >
                <div className="relative">
                  <Input
                    id="mk-xn"
                    type={hienMkXn ? 'text' : 'password'}
                    autoComplete="new-password"
                    enterKeyHint="done"
                    placeholder="Nhập lại mật khẩu mới"
                    className="pr-10"
                    aria-invalid={
                      Boolean(doiMkForm.formState.errors.xacNhanMatKhauMoi) || undefined
                    }
                    aria-describedby={
                      doiMkForm.formState.errors.xacNhanMatKhauMoi ? 'mk-xn-error' : undefined
                    }
                    {...mkXnField}
                    onChange={(e) => {
                      if (loiDoiMkChung) setLoiDoiMkChung(null);
                      if (doiMkForm.formState.errors.xacNhanMatKhauMoi) {
                        doiMkForm.clearErrors('xacNhanMatKhauMoi');
                      }
                      void mkXnField.onChange(e);
                    }}
                    onBlur={(e) => {
                      if (!e.target.value.trim() && !doiMkForm.formState.isSubmitted) return;
                      void mkXnField.onBlur(e);
                    }}
                  />
                  <button
                    type="button"
                    tabIndex={-1}
                    aria-label={hienMkXn ? 'Ẩn mật khẩu nhập lại' : 'Hiện mật khẩu nhập lại'}
                    onClick={() => setHienMkXn((v) => !v)}
                    className="absolute right-1.5 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-[var(--text-primary)] opacity-70 transition-[background-color,opacity] duration-[var(--duration-fast)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--icon-ghost-hover)] [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-100 cursor-pointer"
                  >
                    {hienMkXn ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </FormField>
              <AnimatedErrorBanner loi={loiDoiMkChung} />
            </FormSection>
            <FormActions className="relative z-10">
              <Button
                type="submit"
                size="lg"
                dangTai={dangDoiMatKhau}
                onMouseDown={(e) => {
                  e.preventDefault();
                }}
              >
                Đổi mật khẩu
              </Button>
            </FormActions>
          </form>
        </TabsContent>

        <TabsContent value="mfa">
          <div data-disclosure-card="true" className="mac-card relative overflow-hidden p-6">
            <IconChimNen
              tone="emerald"
              className="-bottom-5 -right-2 opacity-[0.07] dark:opacity-[0.09]"
            >
              <ShieldCheck className="h-24 w-24" strokeWidth={1.15} />
            </IconChimNen>
            <div className="relative z-10 flex min-h-[54px] flex-wrap items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="text-[length:var(--text-label)] font-medium text-[var(--text-primary)]">
                  Xác thực 2 lớp: {nguoiDung.mfaDaBat ? 'Đang bật' : 'Chưa bật'}
                </p>
              </div>
              {!nguoiDung.mfaDaBat && !mfaSetup ? (
                <Button type="button" size="lg" dangTai={dangThietLapMfa} onClick={batDauThietLapMfa}>
                  Bật xác thực 2 lớp
                </Button>
              ) : null}
            </div>

            <MacFluidDisclosure
              open={Boolean(mfaSetup)}
              contentClassName="pt-5"
              clipRadius="18px"
            >
              {(() => {
                const setupData = mfaSetup ?? lastMfaSetup;
                if (!setupData) return null;
                const dangDongSetup = !mfaSetup;
                return (
                  <KhoiThietLapMfaQr
                    qrDataUrl={setupData.qrDataUrl}
                    secretThuCong={setupData.secretThuCong}
                    otpInputProps={
                      dangDongSetup
                        ? { name: 'maTotp-closing', readOnly: true, tabIndex: -1 }
                        : mfaForm.register('maTotp')
                    }
                    otpError={dangDongSetup ? undefined : mfaForm.formState.errors.maTotp?.message}
                    dangXacNhan={dangXacNhanMfa}
                    kieuKhung="trang"
                    onSubmit={(e) => {
                      if (dangDongSetup) {
                        e.preventDefault();
                        return;
                      }
                      void mfaForm.handleSubmit(xacNhanMfa)(e);
                    }}
                    onHuy={() => {
                      setMfaSetup(null);
                      mfaForm.reset();
                    }}
                  />
                );
              })()}
            </MacFluidDisclosure>

            <MacFluidDisclosure
              open={nguoiDung.mfaDaBat}
              contentClassName="pt-5"
              clipRadius="var(--radius-field)"
            >
              <div className="relative z-10 space-y-2 pt-2">
                <p className="text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-80">
                  Nhập mã 6 chữ số từ ứng dụng xác thực để tắt xác thực 2 lớp.
                </p>
                <form
                  onSubmit={(e) => {
                    if (!nguoiDung.mfaDaBat) {
                      e.preventDefault();
                      return;
                    }
                    void mfaForm.handleSubmit(xacNhanMfa)(e);
                  }}
                  className="flex flex-wrap items-center gap-2"
                >
                  <Input
                    kieuNhap="chu-so"
                    maxLength={6}
                    aria-label="Mã xác thực 6 chữ số"
                    placeholder="Nhập mã 6 chữ số"
                    className="w-56 max-w-full font-mono placeholder:font-sans"
                    {...(nguoiDung.mfaDaBat
                      ? mfaForm.register('maTotp')
                      : { name: 'maTotp-disable-closing', readOnly: true, tabIndex: -1 })}
                  />
                  <Button
                    type="submit"
                    variant="destructive"
                    size="lg"
                    dangTai={dangTatMfa}
                  >
                    Tắt xác thực 2 lớp
                  </Button>
                </form>
              </div>
            </MacFluidDisclosure>
          </div>
        </TabsContent>

        <TabsContent value="phien">
          <div className="space-y-3">
            {phienQuery.isLoading ? (
              <HoSoPhienListSkeleton rows={1} />
            ) : phienQuery.isError ? (
              <ErrorState
                tieuDe="Chưa tải được danh sách phiên đăng nhập"
                thongDiep={
                  phienQuery.error instanceof Error
                    ? phienQuery.error.message
                    : 'Hệ thống tạm thời chưa phản hồi.\nNhấn "Thử lại" để tải lại danh sách.'
                }
                onThuLai={() => void phienQuery.refetch()}
              />
            ) : (phienQuery.data ?? []).length === 0 ? (
              <EmptyState
                minhHoa="trang-thai/may-tinh"
                tieuDe="Chưa có phiên đăng nhập hoạt động"
                moTa={'Các phiên đăng nhập còn hiệu lực sẽ hiển thị tại đây.\nBạn có thể theo dõi và đăng xuất từ xa khi cần.'}
              />
            ) : (
              <div
                className={cn(
                  'space-y-3 transition-opacity duration-[var(--duration-fast)] ease-[var(--ease-out)]',
                  canRevealPhien && 'mac-content-reveal',
                  phienQuery.isPlaceholderData && 'opacity-75',
                )}
              >
                {(phienQuery.data ?? []).map((p) => (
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
                    <div className="relative z-10 min-w-0 space-y-1 text-[length:var(--text-caption)]">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <p className="min-w-0 font-medium text-[var(--text-primary)] [overflow-wrap:anywhere]">
                          {p.laPhienHienTai ? 'Phiên hiện tại' : 'Thiết bị khác'} · IP:{' '}
                          <span className="font-mono [overflow-wrap:anywhere]">{p.diaChiIp ?? '—'}</span>
                        </p>
                        <span
                          className={
                            p.ghiNho
                              ? 'shrink-0 whitespace-nowrap rounded-full bg-[var(--primary-soft)] px-2 py-0.5 text-[length:var(--text-caption)] font-normal text-[var(--primary)]'
                              : 'shrink-0 whitespace-nowrap rounded-full bg-[var(--bg-subtle)] px-2 py-0.5 text-[length:var(--text-caption)] font-normal text-[var(--text-primary)]'
                          }
                        >
                          {p.ghiNho ? 'Phiên ghi nhớ' : 'Phiên tạm'}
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
                      Đăng xuất
                    </Button>
                  </div>
                ))}
              </div>
            )}
            <div className="pt-2">
              <TheTuDongDangXuatPhienCu
                hanHienTai={nguoiDung.hanKhongHoatDongPhienNgay}
                kieuKhung="trang"
                onDaThuHoiPhienCu={() => void phienQuery.refetch()}
              />
            </div>
          </div>
        </TabsContent>
      </Tabs>

      <ConfirmDestructiveDialog
        open={Boolean(phienCanThuHoi)}
        onOpenChange={(open) => !open && setPhienCanThuHoi(null)}
        bieuTuong="logout"
        tieuDe={
          phienCanThuHoi?.laPhienHienTai
            ? 'Đăng xuất khỏi QLHT-IT?'
            : `Đăng xuất phiên (${phienCanThuHoi?.diaChiIp ?? '—'})?`
        }
        moTa={
          phienCanThuHoi?.laPhienHienTai
            ? `Bạn sẽ cần đăng nhập lại để tiếp tục sử dụng tài khoản @${nguoiDung?.tenDangNhap ?? ''}.`
            : 'Thiết bị này sẽ cần đăng nhập lại để tiếp tục sử dụng.'
        }
        nhanXacNhan="Đăng xuất"
        bienThe="primary"
        dangXuLy={thuHoiMutation.isPending}
        onConfirm={() => {
          if (phienCanThuHoi && !thuHoiMutation.isPending) {
            thuHoiMutation.mutate({
              id: phienCanThuHoi.id,
              laPhienHienTai: phienCanThuHoi.laPhienHienTai,
            });
          }
        }}
      />

      <ConfirmDestructiveDialog
        open={Boolean(maTotpCanTatMfa)}
        onOpenChange={(open) => !open && setMaTotpCanTatMfa(null)}
        tieuDe="Tắt xác thực 2 lớp?"
        moTa="Khi đăng nhập sẽ chỉ yêu cầu mật khẩu."
        nhanXacNhan="Tắt xác thực"
        dangXuLy={dangTatMfa}
        onConfirm={() => void thucHienTatMfa()}
      />

      <ConfirmDestructiveDialog
        open={Boolean(duLieuDoiMkCanXacNhan)}
        onOpenChange={(open) => !open && setDuLieuDoiMkCanXacNhan(null)}
        tieuDe="Đổi mật khẩu?"
        moTa="Phiên hiện tại sẽ đăng xuất để bạn đăng nhập lại."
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
    <Suspense fallback={<HoSoSkeleton treHienThi={false} />}>
      <HoSoNoiDung />
    </Suspense>
  );
}

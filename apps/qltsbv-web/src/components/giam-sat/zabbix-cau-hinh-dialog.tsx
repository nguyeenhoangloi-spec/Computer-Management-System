'use client';

import type {
  CauHinhZabbixTrangThai,
  ZabbixAuthMode,
  ZabbixTestConnectionResponse,
} from '@qltsbv/types';
import { kiemTraZabbixUrlAnToan } from '@qltsbv/validation';
import { keepPreviousData, useMutation, useQuery } from '@tanstack/react-query';
import { useCallback, useId, useRef, useState, type FormEvent } from 'react';
import { thongBao } from '@/lib/thong-bao';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  ShieldAlert,
} from '@/components/icons/qltsbv-icons';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogScrollEdge,
  DialogTitle,
  useDialogSessionKey,
  useDialogValue,
} from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/empty-error-state';
import { SkeletonRegion } from '@/components/ui/skeleton-patterns';
import {
  AnimatedErrorBanner,
  FormActions,
  FormField,
  FormSection,
} from '@/components/ui/form-section';
import { Input } from '@/components/ui/input';
import { MacFluidDisclosure, MacFluidSwap } from '@/components/ui/mac-fluid-disclosure';
import { MacSegmentedControl } from '@/components/ui/segmented-control';
import { useHienSauTaiLanh } from '@/hooks/use-hien-sau-tai-lanh';
import { ApiClientError, goiApi } from '@/lib/api-client';
import { dinhDangSo } from '@/lib/format';
import { cn } from '@/lib/utils';

type LoiForm = Partial<Record<'zabbixUrl' | 'dashboardId' | 'tenDangNhap' | 'biMat', string>>;

function kiemTraUrlHopLe(raw: string): string | undefined {
  const val = raw.trim();
  if (!val) return 'Vui lòng nhập đường dẫn máy chủ Zabbix.';
  try {
    const parsed = new URL(val);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return 'Đường dẫn phải bắt đầu bằng http:// hoặc https://.';
    }
    if (!kiemTraZabbixUrlAnToan(val)) {
      return 'Đường dẫn Zabbix không được chứa mật khẩu nhúng hoặc trỏ tới địa chỉ/cổng nội bộ bị chặn.';
    }
    return undefined;
  } catch {
    return 'Đường dẫn máy chủ Zabbix không đúng định dạng URL.';
  }
}

function kiemTraDashboardId(raw: string): string | undefined {
  const val = raw.trim();
  if (!val) return 'Vui lòng nhập mã bảng giám sát.';
  if (!/^\d+$/.test(val)) return 'Mã bảng giám sát chỉ gồm chữ số.';
  return undefined;
}

function ZabbixCauHinhForm({
  initialData,
  reveal = false,
  onClose,
  onDaLuu,
}: {
  initialData?: CauHinhZabbixTrangThai;
  reveal?: boolean;
  onClose: () => void;
  onDaLuu: () => void;
}) {
  const formId = useId();
  const [zabbixUrl, setZabbixUrl] = useState(
    initialData?.zabbixUrl ?? 'http://192.168.1.20/zabbix',
  );
  const [dashboardId, setDashboardId] = useState(initialData?.dashboardId || '1');
  const [cheDoXacThuc, setCheDoXacThuc] = useState<ZabbixAuthMode>(
    initialData?.cheDoXacThuc ?? 'API_TOKEN',
  );
  const [tenDangNhap, setTenDangNhap] = useState(initialData?.tenDangNhap ?? '');
  const [biMat, setBiMat] = useState('');
  const [hienBiMat, setHienBiMat] = useState(false);
  const [loi, setLoi] = useState<LoiForm>({});
  const [loiChung, setLoiChung] = useState<string | null>(null);
  const [ketQuaKiemTra, setKetQuaKiemTra] = useState<ZabbixTestConnectionResponse | null>(null);
  const ketQuaKiemTraHienThi = useDialogValue(ketQuaKiemTra, Boolean(ketQuaKiemTra));

  const urlRef = useRef<HTMLInputElement | null>(null);
  const dashRef = useRef<HTMLInputElement | null>(null);
  const userRef = useRef<HTMLInputElement | null>(null);
  const secretRef = useRef<HTMLInputElement | null>(null);

  const coTheGiuBiMatCu = Boolean(
    initialData?.daCoBiMat &&
      initialData.zabbixUrl?.replace(/\/+$/, '') === zabbixUrl.trim().replace(/\/+$/, '') &&
      initialData.cheDoXacThuc === cheDoXacThuc,
  );

  const xacThucForm = useCallback((): boolean => {
    const next: LoiForm = {};
    const errUrl = kiemTraUrlHopLe(zabbixUrl);
    if (errUrl) next.zabbixUrl = errUrl;
    const errDash = kiemTraDashboardId(dashboardId);
    if (errDash) next.dashboardId = errDash;
    if (cheDoXacThuc === 'USER_PASSWORD' && !tenDangNhap.trim()) {
      next.tenDangNhap = 'Vui lòng nhập tên tài khoản chỉ đọc trên Zabbix.';
    }
    if (!biMat.trim() && !coTheGiuBiMatCu) {
      next.biMat =
        cheDoXacThuc === 'API_TOKEN'
          ? 'Vui lòng nhập API token Zabbix.'
          : 'Vui lòng nhập mật khẩu tài khoản Zabbix.';
    }
    setLoi(next);
    if (next.zabbixUrl) {
      urlRef.current?.focus();
      return false;
    }
    if (next.dashboardId) {
      dashRef.current?.focus();
      return false;
    }
    if (next.tenDangNhap) {
      userRef.current?.focus();
      return false;
    }
    if (next.biMat) {
      secretRef.current?.focus();
      return false;
    }
    return true;
  }, [zabbixUrl, dashboardId, cheDoXacThuc, tenDangNhap, biMat, coTheGiuBiMatCu]);

  const kiemTraMutation = useMutation({
    mutationFn: () =>
      goiApi<ZabbixTestConnectionResponse>('/giam-sat/zabbix/kiem-tra', {
        method: 'POST',
        body: JSON.stringify({
          zabbixUrl: zabbixUrl.trim(),
          dashboardId: dashboardId.trim() || '1',
          cheDoXacThuc,
          tenDangNhap: cheDoXacThuc === 'USER_PASSWORD' ? tenDangNhap.trim() : '',
          biMat: biMat.trim(),
        }),
      }),
    onSuccess: (res) => {
      setLoiChung(null);
      setKetQuaKiemTra(res);
    },
    onError: (err) => {
      setKetQuaKiemTra(null);
      setLoiChung(
        err instanceof ApiClientError
          ? err.message
          : 'Không thể kiểm tra kết nối Zabbix. Vui lòng thử lại.',
      );
    },
  });

  const luuMutation = useMutation({
    mutationFn: () =>
      goiApi<CauHinhZabbixTrangThai>('/giam-sat/zabbix/cau-hinh', {
        method: 'PATCH',
        body: JSON.stringify({
          zabbixUrl: zabbixUrl.trim(),
          dashboardId: dashboardId.trim() || '1',
          cheDoXacThuc,
          tenDangNhap: cheDoXacThuc === 'USER_PASSWORD' ? tenDangNhap.trim() : '',
          biMat: biMat.trim(),
          choPhepKetNoi: true,
        }),
      }),
    onSuccess: () => {
      thongBao.thanhCong('Đã lưu cấu hình và kết nối lại Zabbix.');
      onDaLuu();
      onClose();
    },
    onError: (err) => {
      setLoiChung(
        err instanceof ApiClientError
          ? err.message
          : 'Không thể lưu cấu hình Zabbix. Vui lòng thử lại.',
      );
    },
  });

  const xuLyKiemTra = () => {
    setLoiChung(null);
    setKetQuaKiemTra(null);
    if (!xacThucForm()) return;
    kiemTraMutation.mutate();
  };

  const xuLySubmit = (e: FormEvent) => {
    e.preventDefault();
    setLoiChung(null);
    if (!xacThucForm()) return;
    luuMutation.mutate();
  };

  const nguonNhan =
    initialData?.nguonCauHinh === 'DATABASE'
      ? 'Đang dùng cấu hình lưu trong hệ thống'
      : initialData?.nguonCauHinh === 'ENV'
        ? 'Đang dùng cấu hình mặc định trên máy chủ'
        : 'Chưa thiết lập kết nối';

  return (
    <form
      onSubmit={xuLySubmit}
      noValidate
      className={cn(
        'relative flex min-h-0 flex-1 flex-col overflow-hidden',
        reveal && 'mac-content-reveal',
      )}
    >
      <div className="mac-scroll-clean min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-3.5 pb-[76px] pt-[54px] [scroll-padding-bottom:84px] [scroll-padding-top:60px] sm:px-4">
        <AnimatedErrorBanner loi={loiChung} />

        <FormSection
          tieuDe="Máy chủ Zabbix"
          hanhDong={
            <span className="text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-75">{nguonNhan}</span>
          }
        >
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-[minmax(0,1fr)_124px]">
            <FormField
              nhan="Đường dẫn Zabbix"
              htmlFor={`${formId}-url`}
              batBuoc
              loi={loi.zabbixUrl}
              loiId={`${formId}-url-err`}
            >
              <Input
                ref={urlRef}
                id={`${formId}-url`}
                type="url"
                autoComplete="off"
                placeholder="http://192.168.1.20/zabbix"
                value={zabbixUrl}
                aria-invalid={Boolean(loi.zabbixUrl)}
                aria-describedby={loi.zabbixUrl ? `${formId}-url-err` : undefined}
                onChange={(e) => {
                  setZabbixUrl(e.target.value);
                  if (loi.zabbixUrl) setLoi((prev) => ({ ...prev, zabbixUrl: undefined }));
                  if (ketQuaKiemTra) setKetQuaKiemTra(null);
                }}
                onBlur={() => {
                  const err = kiemTraUrlHopLe(zabbixUrl);
                  setLoi((prev) => ({ ...prev, zabbixUrl: err }));
                }}
              />
            </FormField>

            <FormField
              nhan="Mã bảng giám sát"
              htmlFor={`${formId}-dash`}
              batBuoc
              loi={loi.dashboardId}
              loiId={`${formId}-dash-err`}
            >
              <Input
                ref={dashRef}
                id={`${formId}-dash`}
                type="text"
                inputMode="numeric"
                autoComplete="off"
                placeholder="1"
                value={dashboardId}
                aria-invalid={Boolean(loi.dashboardId)}
                aria-describedby={loi.dashboardId ? `${formId}-dash-err` : undefined}
                onChange={(e) => {
                  setDashboardId(e.target.value);
                  if (loi.dashboardId) setLoi((prev) => ({ ...prev, dashboardId: undefined }));
                }}
                onBlur={() => {
                  const err = kiemTraDashboardId(dashboardId);
                  setLoi((prev) => ({ ...prev, dashboardId: err }));
                }}
              />
            </FormField>
          </div>
        </FormSection>

        <FormSection data-disclosure-card="true" tieuDe="Phương thức xác thực">
          <MacSegmentedControl<ZabbixAuthMode>
            nhanAria="Chọn phương thức xác thực Zabbix"
            fullWidth
            size="sm"
            giaTri={cheDoXacThuc}
            onChange={(next) => {
              setCheDoXacThuc(next);
              setBiMat('');
              setLoi((prev) => ({ ...prev, tenDangNhap: undefined, biMat: undefined }));
              setKetQuaKiemTra(null);
            }}
            danhSach={[
              { giaTri: 'API_TOKEN', nhan: 'API token' },
              { giaTri: 'USER_PASSWORD', nhan: 'Tài khoản & mật khẩu' },
            ]}
          />

          <MacFluidSwap<ZabbixAuthMode>
            activeKey={cheDoXacThuc}
            order={['API_TOKEN', 'USER_PASSWORD']}
            clipRadius="var(--radius-field)"
            renderView={(modeKey, { isActive }) => {
              const coTheGiuChoMode = Boolean(
                initialData?.daCoBiMat &&
                  initialData.zabbixUrl?.replace(/\/+$/, '') ===
                    zabbixUrl.trim().replace(/\/+$/, '') &&
                  initialData.cheDoXacThuc === modeKey,
              );
              const laToken = modeKey === 'API_TOKEN';
              const secretInputId = isActive ? `${formId}-secret` : undefined;
              const secretErrId = isActive ? `${formId}-secret-err` : undefined;
              const userInputId = isActive ? `${formId}-user` : undefined;
              const userErrId = isActive ? `${formId}-user-err` : undefined;
              const loiUserHienThi = isActive ? loi.tenDangNhap : undefined;
              const loiBiMatHienThi = isActive ? loi.biMat : undefined;

              const khoiBiMat = (
                <FormField
                  nhan={laToken ? 'API token Zabbix' : 'Mật khẩu Zabbix'}
                  htmlFor={secretInputId}
                  batBuoc={!coTheGiuChoMode}
                  loi={loiBiMatHienThi}
                  loiId={secretErrId}
                >
                  <div className="relative">
                    <Input
                      ref={isActive ? secretRef : undefined}
                      id={secretInputId}
                      type={hienBiMat ? 'text' : 'password'}
                      autoComplete="new-password"
                      placeholder={
                        coTheGiuChoMode
                          ? laToken
                            ? 'Để trống nếu giữ nguyên API token hiện tại'
                            : 'Để trống nếu giữ nguyên mật khẩu hiện tại'
                          : laToken
                            ? 'Dán chuỗi API token chỉ đọc (64 ký tự)'
                            : 'Nhập mật khẩu tài khoản Zabbix'
                      }
                      value={isActive ? biMat : ''}
                      aria-invalid={Boolean(loiBiMatHienThi) || undefined}
                      aria-describedby={loiBiMatHienThi ? secretErrId : undefined}
                      className="pr-10"
                      onChange={(e) => {
                        if (!isActive) return;
                        setBiMat(e.target.value);
                        if (loi.biMat) setLoi((prev) => ({ ...prev, biMat: undefined }));
                        if (ketQuaKiemTra) setKetQuaKiemTra(null);
                      }}
                    />
                    <button
                      type="button"
                      tabIndex={isActive ? undefined : -1}
                      onClick={() => isActive && setHienBiMat((v) => !v)}
                      aria-label={hienBiMat ? 'Ẩn khóa xác thực' : 'Hiện khóa xác thực'}
                      className="absolute right-0.5 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-[var(--text-primary)] opacity-65 transition-opacity sm:right-1.5 sm:h-7 sm:w-7 [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
                    >
                      {hienBiMat ? (
                        <EyeOff className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Eye className="h-4 w-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                  <p className="flex items-start gap-1.5 text-[length:var(--text-caption)] leading-snug text-[var(--text-primary)] opacity-75">
                    <KeyRound className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>
                      {coTheGiuChoMode
                        ? 'Thông tin xác thực đã được lưu mã hóa trên máy chủ — chỉ nhập lại khi cần thay đổi.'
                        : 'Thông tin xác thực được lưu mã hóa an toàn trên máy chủ và chỉ dùng quyền đọc.'}
                    </span>
                  </p>
                </FormField>
              );

              if (laToken) {
                return khoiBiMat;
              }

              return (
                <div className="space-y-4">
                  <FormField
                    nhan="Tên tài khoản chỉ đọc"
                    htmlFor={userInputId}
                    batBuoc
                    loi={loiUserHienThi}
                    loiId={userErrId}
                  >
                    <Input
                      ref={isActive ? userRef : undefined}
                      id={userInputId}
                      type="text"
                      autoComplete="off"
                      placeholder="giamsat"
                      value={tenDangNhap}
                      aria-invalid={Boolean(loiUserHienThi) || undefined}
                      aria-describedby={loiUserHienThi ? userErrId : undefined}
                      onChange={(e) => {
                        if (!isActive) return;
                        setTenDangNhap(e.target.value);
                        if (loi.tenDangNhap) {
                          setLoi((prev) => ({ ...prev, tenDangNhap: undefined }));
                        }
                      }}
                      onBlur={() => {
                        if (!isActive) return;
                        if (!tenDangNhap.trim()) {
                          setLoi((prev) => ({
                            ...prev,
                            tenDangNhap: 'Vui lòng nhập tên tài khoản chỉ đọc trên Zabbix.',
                          }));
                        }
                      }}
                    />
                  </FormField>

                  {khoiBiMat}
                </div>
              );
            }}
          />
        </FormSection>

        <MacFluidDisclosure open={Boolean(ketQuaKiemTra)} contentClassName="pt-0" clipRadius="16px">
          {ketQuaKiemTraHienThi ? (
            <div
              role="status"
              aria-live="polite"
              className={cn(
                'flex items-start gap-2.5 rounded-[var(--radius-item)] px-3.5 py-2.5 text-[length:var(--text-label)] leading-snug',
                ketQuaKiemTraHienThi.thanhCong
                  ? 'bg-[var(--success-soft)] text-[var(--success)]'
                  : 'bg-[var(--error-soft)] text-[var(--error)]',
              )}
            >
              {ketQuaKiemTraHienThi.thanhCong ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              ) : (
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              )}
              <div className="min-w-0 space-y-0.5">
                <p className="font-medium">{ketQuaKiemTraHienThi.thongBao}</p>
                {ketQuaKiemTraHienThi.thanhCong && ketQuaKiemTraHienThi.tenDashboard && (
                  <p className="text-[length:var(--text-caption)] opacity-85">
                    Bảng giám sát: {ketQuaKiemTraHienThi.tenDashboard}
                    {ketQuaKiemTraHienThi.soSuCoDangMo !== null
                      ? ` · ${dinhDangSo(ketQuaKiemTraHienThi.soSuCoDangMo)} sự cố đang mở`
                      : ''}
                  </p>
                )}
              </div>
            </div>
          ) : null}
        </MacFluidDisclosure>
      </div>

      <DialogScrollEdge viTri="bottom" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 px-3.5 pb-3.5 pt-4 sm:px-4">
        <FormActions className="pointer-events-auto flex-wrap justify-between gap-2 pt-0 sm:flex-nowrap">
          <Button
            type="button"
            variant="outline"
            onClick={xuLyKiemTra}
            disabled={luuMutation.isPending}
            dangTai={kiemTraMutation.isPending}
            className="font-medium"
          >
            <span>Thử kết nối</span>
          </Button>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="control"
              onClick={onClose}
              disabled={luuMutation.isPending}
              className="min-w-[68px] font-medium sm:min-w-[80px]"
            >
              Hủy
            </Button>
            <Button
              type="submit"
              disabled={kiemTraMutation.isPending}
              dangTai={luuMutation.isPending}
              className="min-w-[116px]">
              Lưu &amp; kết nối
            </Button>
          </div>
        </FormActions>
      </div>
    </form>
  );
}

export function ZabbixCauHinhDialog({
  open,
  onOpenChange,
  onDaLuu,
}: {
  open: boolean;
  onOpenChange: (next: boolean) => void;
  onDaLuu: () => void;
}) {
  const cauHinhQuery = useQuery({
    queryKey: ['giam-sat', 'zabbix', 'cau-hinh'],
    queryFn: () => goiApi<CauHinhZabbixTrangThai>('/giam-sat/zabbix/cau-hinh'),
    enabled: open,
    placeholderData: keepPreviousData,
    staleTime: 0,
  });

  const canRevealForm = useHienSauTaiLanh(
    cauHinhQuery.isLoading && !cauHinhQuery.data,
    open ? 'zabbix-cau-hinh' : null,
  );

  const sessionKey = useDialogSessionKey(
    open,
    cauHinhQuery.data
      ? `${cauHinhQuery.data.capNhatLuc ?? 'loaded'}-${cauHinhQuery.data.nguonCauHinh}`
      : 'loading',
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="relative flex max-w-[var(--popup-w-md)] flex-col overflow-hidden p-0">
        <DialogScrollEdge viTri="top" />
        <DialogHeader className="pointer-events-none absolute inset-x-0 top-0 z-20 mb-0 px-4 pb-2 pt-3.5 pr-12 sm:px-4 sm:pt-3.5 sm:pr-12">
          <DialogTitle className="truncate">Cấu hình kết nối Zabbix</DialogTitle>
          <DialogDescription className="sr-only">
            Thiết lập đường dẫn máy chủ Zabbix và phương thức xác thực chỉ đọc được lưu mã hóa an toàn.
          </DialogDescription>
        </DialogHeader>

        {cauHinhQuery.isLoading && !cauHinhQuery.data ? (
          <SkeletonRegion
            treHienThi={false}
            ariaLabel="Đang tải cấu hình kết nối Zabbix"
            className="relative flex min-h-0 flex-1 flex-col overflow-hidden"
          >
            <div
              aria-hidden="true"
              className="mac-scroll-clean min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-3.5 pb-[76px] pt-[54px] sm:px-4"
            >
              {/* Section 1: Máy chủ Zabbix — khớp FormSection (tiêu đề ngoài thẻ + grid 1fr | 124px + Input 48px) */}
              <section className="mac-form-section flex flex-col gap-[var(--seg-heading-gap)]">
                <div className="mac-form-section-head flex flex-wrap items-center justify-between gap-2 px-[var(--seg-heading-px)]">
                  <div className="flex h-[20px] items-center">
                    <Skeleton className="h-3.5 w-28 rounded-[var(--radius-4)]" />
                  </div>
                  <div className="flex h-[18px] items-center">
                    <Skeleton className="h-3.5 w-[224px] max-w-full rounded-[var(--radius-4)]" />
                  </div>
                </div>
                <div
                  data-skeleton-surface="surface"
                  className="mac-inset space-y-4 p-4"
                >
                  <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-[minmax(0,1fr)_124px]">
                    <div className="space-y-2">
                      <div className="flex h-[20px] items-center">
                        <Skeleton className="h-3.5 w-32 rounded-[var(--radius-4)]" />
                      </div>
                      <div
                        data-skeleton-surface="canvas"
                        className="mac-field-ring flex h-[var(--control-h-field)] min-h-[var(--control-h-field)] w-full items-center rounded-[var(--radius-field)] bg-[var(--bg-input)] px-4"
                      >
                        <Skeleton className="h-3.5 w-44 max-w-full rounded-[var(--radius-4)]" />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="flex h-[20px] items-center">
                        <Skeleton className="h-3.5 w-24 rounded-[var(--radius-4)]" />
                      </div>
                      <div
                        data-skeleton-surface="canvas"
                        className="mac-field-ring flex h-[var(--control-h-field)] min-h-[var(--control-h-field)] w-full items-center rounded-[var(--radius-field)] bg-[var(--bg-input)] px-4"
                      >
                        <Skeleton className="h-3.5 w-6 rounded-[var(--radius-4)]" />
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              {/* Section 2: Phương thức xác thực — khớp FormSection (tiêu đề ngoài thẻ + MacSegmentedControl + 2 trường + ghi chú) */}
              <section className="mac-form-section flex flex-col gap-[var(--seg-heading-gap)]">
                <div className="mac-form-section-head flex h-[20px] items-center px-[var(--seg-heading-px)]">
                  <Skeleton className="h-3.5 w-36 rounded-[var(--radius-4)]" />
                </div>
                <div
                  data-skeleton-surface="surface"
                  className="mac-inset space-y-4 p-4"
                >
                  <div className="flex w-full items-center gap-[var(--seg-group-gap)]">
                    <span className="inline-flex min-h-[var(--control-h-toolbar)] flex-1 items-center justify-center rounded-l-[var(--seg-group-radius-outer-mobile)] rounded-r-[var(--seg-group-radius-inner)] bg-[var(--bg-track)] px-2 sm:px-3.5 md:h-[var(--control-h-toolbar)] md:rounded-l-[var(--seg-group-radius-outer)] md:rounded-r-[var(--seg-group-radius-inner)]">
                      <Skeleton className="h-3.5 w-16 rounded-[var(--radius-4)]" />
                    </span>
                    <span className="inline-flex min-h-[var(--control-h-toolbar)] flex-1 items-center justify-center rounded-[var(--seg-group-radius-outer-mobile)] bg-[var(--bg-track)] px-2 sm:px-3.5 md:h-[var(--control-h-toolbar)] md:rounded-[var(--seg-group-radius-outer)]">
                      <Skeleton className="h-3.5 w-28 max-w-full rounded-[var(--radius-4)]" />
                    </span>
                  </div>
                  <div className="space-y-2">
                    <div className="flex h-[20px] items-center">
                      <Skeleton className="h-3.5 w-36 rounded-[var(--radius-4)]" />
                    </div>
                    <div
                      data-skeleton-surface="canvas"
                      className="mac-field-ring flex h-[var(--control-h-field)] min-h-[var(--control-h-field)] w-full items-center rounded-[var(--radius-field)] bg-[var(--bg-input)] px-4"
                    >
                      <Skeleton className="h-3.5 w-24 rounded-[var(--radius-4)]" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex h-[20px] items-center">
                      <Skeleton className="h-3.5 w-32 rounded-[var(--radius-4)]" />
                    </div>
                    <div
                      data-skeleton-surface="canvas"
                      className="mac-field-ring flex h-[var(--control-h-field)] min-h-[var(--control-h-field)] w-full items-center justify-between gap-2 rounded-[var(--radius-field)] bg-[var(--bg-input)] px-4"
                    >
                      <Skeleton className="h-3.5 w-52 max-w-[80%] rounded-[var(--radius-4)]" />
                      <Skeleton className="h-4 w-4 shrink-0 rounded-full" />
                    </div>
                    <div className="flex items-start gap-1.5 pt-1">
                      <Skeleton className="mt-0.5 h-3.5 w-3.5 shrink-0 rounded-[var(--radius-4)]" />
                      <div className="min-w-0 flex-1 space-y-1.5">
                        <Skeleton className="h-3.5 w-full rounded-[var(--radius-4)]" />
                        <Skeleton className="h-3.5 w-2/3 sm:w-1/3 rounded-[var(--radius-4)]" />
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            </div>

            <DialogScrollEdge viTri="bottom" />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 z-20 px-3.5 pb-3.5 pt-4 sm:px-4"
            >
              <FormActions className="flex-wrap justify-between gap-2 pt-0 sm:flex-nowrap">
                <span className="inline-flex h-[var(--control-h-button)] items-center px-3.5">
                  <Skeleton className="h-3.5 w-[72px] rounded-[var(--radius-4)]" />
                </span>
                <div className="flex items-center gap-2">
                  <Skeleton className="h-[var(--control-h-button)] w-[68px] rounded-[var(--radius-pill)] sm:w-[80px]" />
                  <Skeleton className="h-[var(--control-h-button)] w-[124px] rounded-[var(--radius-pill)]" />
                </div>
              </FormActions>
            </div>
          </SkeletonRegion>
        ) : (
          <ZabbixCauHinhForm
            key={sessionKey}
            initialData={cauHinhQuery.data}
            reveal={canRevealForm}
            onClose={() => onOpenChange(false)}
            onDaLuu={onDaLuu}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

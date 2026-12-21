'use client';

import {
  MA_QUYEN,
  NHAN_LOAI_MAY_TINH,
  NHAN_TRANG_THAI_TAI_SAN,
  type KhoaPhongNode,
  type MayTinhChiTiet,
} from '@qltsbv/types';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ChevronRight,
  Cpu,
  Cube3D,
  Edit,
  HardDrive,
  History,
  Hospital,
  MapPin,
  Monitor,
  Network,
  Peripherals,
  QrCode,
  ShieldCheck,
  UserCheck,
} from '@/components/icons/qltsbv-icons';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';
import { InTemQrDialog } from '@/components/may-tinh/in-tem-qr-dialog';
import { MayTinhFormDialog } from '@/components/may-tinh/may-tinh-form-dialog';
import { BaoVeTrang, ChucNangTheoQuyen } from '@/components/phan-quyen/bao-ve-quyen';
import { KhongCoQuyenPanel } from '@/components/phan-quyen/khong-co-quyen-panel';
import { BackLink } from '@/components/ui/back-link';
import { Button } from '@/components/ui/button';
import { ErrorState, Skeleton } from '@/components/ui/empty-error-state';
import { StatusBadge } from '@/components/ui/status-badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useNguoiDungHienTai } from '@/hooks/use-nguoi-dung-hien-tai';
import { ApiClientError, goiApi } from '@/lib/api-client';
import { boGhiChuNgoac, dinhDangNgay, dinhDangNgayGio, dinhDangSo, dinhDangTienVnd } from '@/lib/format';
import { coOverlayDangMo, dangNhapLieu, laPhimTatBiChan } from '@/lib/keyboard-shortcuts';
import { quayLaiHoacMacDinh } from '@/lib/lich-su-dieu-huong';
import { taoThongTinTuChoiTuApiError } from '@/lib/phan-quyen';
import {
  TEN_TRANG,
  chuanHoaTenNguoiDung,
  layNhanHanhDongNhatKy,
  tinhTrangThaiBaoHanh,
} from '@/lib/thuat-ngu';
import { cn } from '@/lib/utils';

const TAB_HO_SO_MAY_TINH = [
  'tong-quan',
  'phan-cung',
  'phan-mem',
  'mang',
  'ngoai-vi',
  'bao-hanh',
  'lich-su',
] as const;

function lamSachTenNhaCungCap(ten: string | null | undefined): string {
  if (!ten) return '—';
  const cleaned = ten.replace(/\s*\[Giả lập\]\s*/gi, '').trim();
  return cleaned || '—';
}

function rutGonTenPhong(tenPhong: string | null | undefined): string | null {
  if (!tenPhong) return null;
  const trimmed = boGhiChuNgoac(tenPhong.split('—')[0] ?? tenPhong);
  return trimmed || boGhiChuNgoac(tenPhong);
}

function DongThongTin({
  nhan,
  giaTri,
  mono = false,
  className,
}: {
  nhan: string;
  giaTri: ReactNode;
  mono?: boolean;
  className?: string;
}) {
  return (
    <div className={cn('min-w-0', className)}>
      <dt className="text-[length:var(--text-caption)] text-[var(--text-primary)]">{nhan}</dt>
      <dd
        className={cn(
          'mt-1 text-sm font-medium text-[var(--text-primary)] tabular-nums [overflow-wrap:anywhere]',
          mono && 'font-mono text-[length:var(--text-label)]',
        )}
      >
        {giaTri}
      </dd>
    </div>
  );
}

function IconChimNen({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'khong-in pointer-events-none absolute -bottom-5 -right-5 select-none text-[var(--text-primary)] opacity-[0.06] dark:opacity-[0.08]',
        className,
      )}
    >
      {children}
    </span>
  );
}

function ChiTietMayTinhNoiDung() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { nguoiDung, coQuyen } = useNguoiDungHienTai();
  const [moSua, setMoSua] = useState(false);
  const [moQr, setMoQr] = useState(false);
  const [tabHienTai, setTabHienTai] = useState<string>('tong-quan');

  const coQuyenSua = coQuyen(MA_QUYEN.MAY_TINH_CAP_NHAT);
  const coQuyenXuatQr = coQuyen(MA_QUYEN.TAI_SAN_XUAT_DU_LIEU);
  const coQuyenXemKhoa = coQuyen(MA_QUYEN.KHOA_PHONG_XEM);

  const detailQuery = useQuery<MayTinhChiTiet>({
    queryKey: ['may-tinh', 'detail', params.id],
    queryFn: () => goiApi<MayTinhChiTiet>(`/may-tinh/${params.id}`, { boQuaHopThoai403: true }),
    staleTime: 30_000,
  });

  // Chỉ bật crossfade .mac-content-reveal khi tải lạnh (từ isLoading → có dữ liệu) để không chớp kép với nhịp trượt route đã prefetch
  const [mayVuaTaiLanhId, setMayVuaTaiLanhId] = useState<string | null>(null);
  if (params.id && detailQuery.isLoading && mayVuaTaiLanhId !== params.id) {
    setMayVuaTaiLanhId(params.id);
  }
  const canRevealSauTaiLanh =
    Boolean(params.id) && !detailQuery.isLoading && mayVuaTaiLanhId === params.id;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (laPhimTatBiChan(e)) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (dangNhapLieu(e.target) || coOverlayDangMo()) return;

      if (e.key === 'Escape') {
        e.preventDefault();
        quayLaiHoacMacDinh(router, '/may-tinh');
        return;
      }

      if (e.shiftKey || !detailQuery.data) return;
      const phim = e.key.toLowerCase();

      if (phim === 'e' && coQuyenSua) {
        e.preventDefault();
        setMoSua(true);
      } else if (phim === 'q' && coQuyenXuatQr) {
        e.preventDefault();
        setMoQr(true);
      } else if (e.key >= '1' && e.key <= '7') {
        const nextTab = TAB_HO_SO_MAY_TINH[Number(e.key) - 1];
        if (nextTab) {
          e.preventDefault();
          setTabHienTai(nextTab);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [coQuyenSua, coQuyenXuatQr, detailQuery.data, router]);

  const khoaPhongQuery = useQuery<KhoaPhongNode[]>({
    queryKey: ['khoa-phong', 'list'],
    queryFn: () => goiApi<KhoaPhongNode[]>('/khoa-phong'),
    enabled: coQuyenSua && coQuyenXemKhoa,
  });

  if (detailQuery.isLoading) {
    return (
      <div className="mac-skeleton-delayed space-y-4">
        <Skeleton className="h-28 w-full rounded-[22px]" />
        <Skeleton className="h-20 w-full rounded-[16px]" />
        <Skeleton className="h-80 w-full rounded-[22px]" />
      </div>
    );
  }

  if (detailQuery.isError || !detailQuery.data) {
    if (detailQuery.error instanceof ApiClientError && detailQuery.error.status === 403) {
      return (
        <KhongCoQuyenPanel
          thongTin={taoThongTinTuChoiTuApiError(detailQuery.error, nguoiDung)}
          cheDo="trang"
          onDaKiemTraQuyen={() => void detailQuery.refetch()}
        />
      );
    }
    return (
      <ErrorState
        tieuDe="Chưa tải được hồ sơ máy tính"
        thongDiep={
          detailQuery.error instanceof Error
            ? detailQuery.error.message
            : 'Hệ thống tạm thời chưa phản hồi.\nNhấn "Thử lại" để tải lại hồ sơ.'
        }
        onThuLai={() => void detailQuery.refetch()}
      />
    );
  }

  const m = detailQuery.data;

  const tenMayHienThi = boGhiChuNgoac(m.tenMay);
  const tenKhoaHienThi = boGhiChuNgoac(m.tenKhoaPhong);
  const tangHienThi = m.viTri.tang ? boGhiChuNgoac(m.viTri.tang) : null;
  const phongHienThi = rutGonTenPhong(m.viTri.phongLamViec);
  const nguoiSuDungGon = m.nguoiSuDung ? boGhiChuNgoac(m.nguoiSuDung) : null;
  const hienThiNguoiSuDung =
    nguoiSuDungGon &&
    nguoiSuDungGon.toLowerCase() !== tenMayHienThi.toLowerCase()
      ? nguoiSuDungGon
      : null;

  const ramHienThi = m.cauHinh?.ramGb
    ? `${dinhDangSo(m.cauHinh.ramGb)} GB${m.cauHinh.loaiRam ? ` ${m.cauHinh.loaiRam}` : ''}`
    : '—';

  const hangVaModel = [m.hangSanXuat, m.model].filter(Boolean).join(' ') || '—';

  const hanBaoHanhInfo = tinhTrangThaiBaoHanh(m.hanBaoHanh);
  const cpuThongSo = (() => {
    if (!m.cauHinh?.cpu) return '—';
    const chiTiet: string[] = [];
    if (m.cauHinh.soNhan != null) chiTiet.push(`${dinhDangSo(m.cauHinh.soNhan)} nhân`);
    if (m.cauHinh.soLuong != null) chiTiet.push(`${dinhDangSo(m.cauHinh.soLuong)} luồng`);
    return chiTiet.length > 0 ? `${m.cauHinh.cpu} · ${chiTiet.join(', ')}` : m.cauHinh.cpu;
  })();

  return (
    <div className={cn('space-y-4', canRevealSauTaiLanh && 'mac-content-reveal')}>
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="khong-in">
          <BackLink quayLaiThongMinh href="/may-tinh" nhan={TEN_TRANG.MAY_TINH} />
        </div>
        <span className="text-[length:var(--text-caption)] tabular-nums text-[var(--text-primary)]">
          Cập nhật lần cuối: {dinhDangNgayGio(m.ngayCapNhat)}
        </span>
      </div>

      {/* Header hồ sơ máy tính */}
      <section className="khoi-tranh-cat-in mac-card relative overflow-hidden p-5">
        <IconChimNen className="-bottom-6 -right-3">
          <Monitor className="h-32 w-32" strokeWidth={1.15} />
        </IconChimNen>

        <div className="relative z-10 flex flex-col gap-3">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <p className="font-mono text-sm text-[var(--text-primary)] [overflow-wrap:anywhere]">
                {m.maTaiSan}
              </p>
              <div className="shrink-0">
                <StatusBadge trangThai={m.trangThai} />
              </div>
            </div>
            <h1 className="text-2xl font-semibold leading-snug tracking-tight text-[var(--text-primary)] [overflow-wrap:anywhere]">
              {tenMayHienThi}
            </h1>
          </div>

          <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-end">
            <div className="min-w-0 space-y-2 text-sm text-[var(--text-primary)]">
              <div className="flex flex-wrap items-start gap-x-4 gap-y-1.5">
                <span className="inline-flex min-w-0 items-start gap-1.5">
                  <Hospital className="mt-[3px] h-3.5 w-3.5 shrink-0 text-[var(--text-primary)]" aria-hidden="true" />
                  <span className="min-w-0 [overflow-wrap:anywhere]">{tenKhoaHienThi}</span>
                </span>
                {hienThiNguoiSuDung ? (
                  <span className="inline-flex min-w-0 items-start gap-1.5">
                    <UserCheck className="mt-[3px] h-3.5 w-3.5 shrink-0 text-[var(--text-primary)]" aria-hidden="true" />
                    <span className="min-w-0 font-medium [overflow-wrap:anywhere]">
                      {hienThiNguoiSuDung}
                    </span>
                  </span>
                ) : null}
              </div>

              {tangHienThi || phongHienThi ? (
                <div className="inline-flex min-w-0 flex-wrap items-start gap-1.5">
                  <MapPin className="mt-[3px] h-3.5 w-3.5 shrink-0 text-[var(--text-primary)]" aria-hidden="true" />
                  {tangHienThi ? (
                    <span className="min-w-0 [overflow-wrap:anywhere]">{tangHienThi}</span>
                  ) : null}
                  {tangHienThi && phongHienThi ? (
                    <ChevronRight className="mt-[3px] h-3.5 w-3.5 shrink-0 text-[var(--text-primary)]" aria-hidden="true" />
                  ) : null}
                  {phongHienThi ? (
                    <span className="min-w-0 [overflow-wrap:anywhere]">{phongHienThi}</span>
                  ) : null}
                </div>
              ) : null}
            </div>

            <div className="khong-in flex shrink-0 flex-wrap items-center gap-2">
              <ChucNangTheoQuyen
                quyen={[MA_QUYEN.TONG_QUAN_XEM, MA_QUYEN.KHOA_PHONG_XEM]}
                tenChucNang="Xem vị trí máy tính trên mô hình 3D"
                nhanKhiKhoa="Xem trên 3D"
              >
                <Button asChild variant="outline" size="sm">
                  <Link
                    href={`/tong-quan?cheDo=mo-hinh-3d&khoa=${m.khoaPhongId}${m.phongLamViecId ? `&phong=${m.phongLamViecId}` : ''}&may=${m.id}`}
                  >
                    <Cube3D className="h-4 w-4" /> Xem trên 3D
                  </Link>
                </Button>
              </ChucNangTheoQuyen>
              <ChucNangTheoQuyen
                quyen={MA_QUYEN.TAI_SAN_XUAT_DU_LIEU}
                tenChucNang="In tem mã QR máy tính"
                nhanKhiKhoa="In tem QR"
              >
                <Button type="button" variant="outline" size="sm" onClick={() => setMoQr(true)}>
                  <QrCode className="h-4 w-4" /> In tem QR
                </Button>
              </ChucNangTheoQuyen>
              <ChucNangTheoQuyen
                quyen={MA_QUYEN.MAY_TINH_CAP_NHAT}
                tenChucNang="Chỉnh sửa hồ sơ máy tính"
                nhanKhiKhoa="Chỉnh sửa"
              >
                <Button type="button" size="sm" onClick={() => setMoSua(true)}>
                  <Edit className="h-4 w-4" /> Chỉnh sửa
                </Button>
              </ChucNangTheoQuyen>
            </div>
          </div>
        </div>
      </section>

      {/* Dải 6 thông số tóm tắt tách thẻ không đường kẻ chuẩn Apple macOS 27 */}
      <section className="khoi-tranh-cat-in grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
        <div className="mac-card min-w-0 px-4 py-3.5">
          <p className="text-[length:var(--text-caption)] text-[var(--text-primary)]">CPU</p>
          <p
            title={m.cauHinh?.cpu ?? undefined}
            className="mt-1 truncate text-sm font-medium text-[var(--text-primary)]"
          >
            {m.cauHinh?.cpu ?? '—'}
          </p>
        </div>
        <div className="mac-card min-w-0 px-4 py-3.5">
          <p className="text-[length:var(--text-caption)] text-[var(--text-primary)]">RAM</p>
          <p
            title={ramHienThi}
            className="mt-1 truncate text-sm font-medium tabular-nums text-[var(--text-primary)]"
          >
            {ramHienThi}
          </p>
        </div>
        <div className="mac-card min-w-0 px-4 py-3.5">
          <p className="text-[length:var(--text-caption)] text-[var(--text-primary)]">Ổ cứng</p>
          <p
            title={m.tomTatOCung ?? undefined}
            className="mt-1 truncate text-sm font-medium tabular-nums text-[var(--text-primary)]"
          >
            {m.tomTatOCung ?? '—'}
          </p>
        </div>
        <div className="mac-card min-w-0 px-4 py-3.5">
          <p className="text-[length:var(--text-caption)] text-[var(--text-primary)]">Hệ điều hành</p>
          <p
            title={m.cauHinh?.heDieuHanh ?? undefined}
            className="mt-1 truncate text-sm font-medium text-[var(--text-primary)]"
          >
            {m.cauHinh?.heDieuHanh ?? '—'}
          </p>
        </div>
        <div className="mac-card min-w-0 px-4 py-3.5">
          <p className="text-[length:var(--text-caption)] text-[var(--text-primary)]">Địa chỉ IP</p>
          <p
            title={m.ipChinh ?? 'Tự động (DHCP)'}
            className={cn(
              'mt-1 truncate text-sm font-medium text-[var(--text-primary)]',
              m.ipChinh && 'font-mono text-[length:var(--text-label)]',
            )}
          >
            {m.ipChinh ?? 'Tự động (DHCP)'}
          </p>
        </div>
        <div className="mac-card min-w-0 px-4 py-3.5">
          <p className="text-[length:var(--text-caption)] text-[var(--text-primary)]">Đánh giá cấu hình</p>
          <p
            title={m.canNangCap ? 'Cần nâng cấp' : 'Đạt chuẩn'}
            className={cn(
              'mt-1 truncate text-sm font-medium',
              m.canNangCap ? 'text-[var(--warning)]' : 'text-[var(--text-primary)]',
            )}
          >
            {m.canNangCap ? 'Cần nâng cấp' : 'Đạt chuẩn'}
          </p>
        </div>
      </section>

      <Tabs value={tabHienTai} onValueChange={setTabHienTai}>
        <TabsList className="khong-in">
          <TabsTrigger value="tong-quan">Tổng quan</TabsTrigger>
          <TabsTrigger value="phan-cung">Phần cứng</TabsTrigger>
          <TabsTrigger value="phan-mem">Hệ điều hành & bảo mật</TabsTrigger>
          <TabsTrigger value="mang">Mạng</TabsTrigger>
          <TabsTrigger value="ngoai-vi">Ngoại vi</TabsTrigger>
          <TabsTrigger value="bao-hanh">Bảo hành</TabsTrigger>
          <TabsTrigger value="lich-su">Lịch sử</TabsTrigger>
        </TabsList>

        <TabsContent value="tong-quan">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <div className="khoi-tranh-cat-in mac-card relative overflow-hidden p-5 lg:col-span-2">
              <IconChimNen>
                <Monitor className="h-36 w-36" strokeWidth={1.15} />
              </IconChimNen>
              <div className="relative z-10 space-y-5">
                <h2 className="text-base font-semibold text-[var(--text-primary)]">
                  Thông tin định danh & quản lý
                </h2>

                <dl className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
                  <DongThongTin nhan="Mã tài sản" giaTri={m.maTaiSan} mono />
                  <DongThongTin nhan="Mã máy tính" giaTri={m.maMayTinh} mono />
                  <DongThongTin nhan="Tên mạng (Hostname)" giaTri={m.hostname} mono />
                  <DongThongTin nhan="Loại máy" giaTri={NHAN_LOAI_MAY_TINH[m.loaiMay]} />
                  <DongThongTin nhan="Số sê-ri" giaTri={m.serialNumber ?? '—'} mono />
                  <DongThongTin nhan="Hãng & dòng máy (Model)" giaTri={hangVaModel} />
                  <DongThongTin nhan="Ngày mua" giaTri={dinhDangNgay(m.ngayMua)} />
                  <DongThongTin nhan="Giá trị mua" giaTri={dinhDangTienVnd(m.giaTriMua)} />
                  <DongThongTin
                    nhan="Hạn bảo hành"
                    giaTri={
                      hanBaoHanhInfo ? (
                        <span className="inline-flex flex-wrap items-center gap-1.5">
                          <span>{hanBaoHanhInfo.ngayText}</span>
                          <span
                            className={cn(
                              'rounded-full px-2 py-0.5 text-[length:var(--text-caption)] font-medium',
                              hanBaoHanhInfo.tone === 'danger'
                                ? 'bg-[var(--error-soft)] text-[var(--error)]'
                                : hanBaoHanhInfo.tone === 'warning'
                                  ? 'bg-[var(--warning-soft)] text-[var(--warning)]'
                                  : 'bg-[var(--success-soft)] text-[var(--success)]',
                            )}
                          >
                            {hanBaoHanhInfo.nhan}
                          </span>
                        </span>
                      ) : (
                        '—'
                      )
                    }
                  />
                  <DongThongTin
                    nhan="Nhà cung cấp"
                    giaTri={lamSachTenNhaCungCap(m.tenNhaCungCap)}
                    className="sm:col-span-2 lg:col-span-3"
                  />
                </dl>
              </div>
            </div>

            <div className="khoi-tranh-cat-in mac-card relative overflow-hidden p-5">
              <IconChimNen>
                <History className="h-32 w-32" strokeWidth={1.15} />
              </IconChimNen>
              <div className="relative z-10 space-y-3">
                <h2 className="text-base font-semibold text-[var(--text-primary)]">
                  Lịch sử trạng thái
                </h2>
                {m.lichSuTrangThai.length === 0 ? (
                  <p className="text-sm text-[var(--text-primary)]">Chưa có biến động trạng thái.</p>
                ) : (
                  <div className="space-y-2.5">
                    {m.lichSuTrangThai.map((ls) => (
                      <div
                        key={ls.id}
                        className="rounded-[var(--radius-4)] bg-[var(--bg-inset)] p-3.5"
                      >
                        <p className="text-[length:var(--text-caption)] font-medium tabular-nums text-[var(--text-primary)]">
                          {dinhDangNgayGio(ls.thoiGian)}
                        </p>
                        <p className="mt-1 text-sm font-medium text-[var(--text-primary)]">
                          {ls.trangThaiTruoc
                            ? `${NHAN_TRANG_THAI_TAI_SAN[ls.trangThaiTruoc]} → ${NHAN_TRANG_THAI_TAI_SAN[ls.trangThaiSau]}`
                            : NHAN_TRANG_THAI_TAI_SAN[ls.trangThaiSau]}
                        </p>
                        {ls.lyDo ? (
                          <p className="mt-0.5 text-[length:var(--text-caption)] text-[var(--text-primary)] [overflow-wrap:anywhere]">
                            {ls.lyDo}
                          </p>
                        ) : null}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="phan-cung">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="khoi-tranh-cat-in mac-card relative overflow-hidden p-5">
              <IconChimNen>
                <Cpu className="h-36 w-36" strokeWidth={1.15} />
              </IconChimNen>
              <div className="relative z-10 space-y-4">
                <h2 className="text-base font-semibold text-[var(--text-primary)]">
                  Bộ xử lý & bo mạch
                </h2>
                <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <DongThongTin
                    nhan="Bộ xử lý (CPU)"
                    giaTri={cpuThongSo}
                    className="sm:col-span-2"
                  />
                  <DongThongTin
                    nhan="Bo mạch chủ (Mainboard)"
                    giaTri={m.cauHinh?.mainboard ?? '—'}
                    className="sm:col-span-2"
                  />
                  <DongThongTin
                    nhan="Card đồ họa (GPU)"
                    giaTri={m.cauHinh?.gpu ?? '—'}
                    className="sm:col-span-2"
                  />
                  <DongThongTin
                    nhan="Bộ nhớ RAM"
                    giaTri={
                      m.cauHinh?.ramGb
                        ? `${dinhDangSo(m.cauHinh.ramGb)} GB${m.cauHinh.loaiRam ? ` ${m.cauHinh.loaiRam}` : ''}${
                            m.cauHinh.soKheRam ? ` · ${dinhDangSo(m.cauHinh.soKheRam)} khe` : ''
                          }`
                        : '—'
                    }
                  />
                  <DongThongTin nhan="BIOS / UEFI" giaTri={m.cauHinh?.biosUefi ?? '—'} />
                  <DongThongTin nhan="TPM" giaTri={m.cauHinh?.tpmPhienBan ?? '—'} />
                  <DongThongTin
                    nhan="Khởi động an toàn (Secure Boot)"
                    giaTri={
                      m.cauHinh?.secureBoot == null
                        ? '—'
                        : m.cauHinh.secureBoot
                          ? 'Đang bật'
                          : 'Đang tắt'
                    }
                  />
                </dl>
              </div>
            </div>

            <div className="khoi-tranh-cat-in mac-card relative overflow-hidden p-5">
              <IconChimNen>
                <HardDrive className="h-36 w-36" strokeWidth={1.15} />
              </IconChimNen>
              <div className="relative z-10 space-y-4">
                <h2 className="text-base font-semibold text-[var(--text-primary)]">
                  Danh sách ổ cứng
                </h2>
                {m.oCung.length === 0 ? (
                  <p className="text-sm text-[var(--text-primary)]">Chưa ghi nhận ổ cứng.</p>
                ) : (
                  <div className="space-y-2">
                    {m.oCung.map((o, i) => (
                      <div
                        key={o.id ?? i}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-8)] bg-[var(--bg-inset)] px-3.5 py-3"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium text-[var(--text-primary)] [overflow-wrap:anywhere]">
                            {o.tenOCung}
                          </p>
                          <p className="text-[length:var(--text-caption)] text-[var(--text-primary)] [overflow-wrap:anywhere]">{o.loaiOCung}</p>
                        </div>
                        <div className="shrink-0 text-right">
                          <p className="text-sm font-medium tabular-nums text-[var(--text-primary)]">
                            {dinhDangSo(o.dungLuongGb)} GB
                          </p>
                          <p className="text-[length:var(--text-caption)] text-[var(--text-primary)] [overflow-wrap:anywhere]">
                            Tình trạng: {o.sucKhoeSmart ?? 'Chưa kiểm tra'}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="phan-mem">
          <div className="khoi-tranh-cat-in mac-card relative overflow-hidden p-5">
            <IconChimNen>
              <ShieldCheck className="h-36 w-36" strokeWidth={1.15} />
            </IconChimNen>
            <div className="relative z-10 space-y-4">
              <h2 className="text-base font-semibold text-[var(--text-primary)]">
                Hệ điều hành & bảo mật
              </h2>
              <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <DongThongTin nhan="Hệ điều hành" giaTri={m.cauHinh?.heDieuHanh ?? '—'} />
                <DongThongTin
                  nhan="Trạng thái bản quyền"
                  giaTri={m.cauHinh?.trangThaiKichHoatOs ?? '—'}
                />
                <DongThongTin nhan="Miền / Nhóm làm việc" giaTri={m.cauHinh?.domainWorkgroup ?? '—'} />
                <DongThongTin
                  nhan="Phần mềm diệt virus"
                  giaTri={
                    m.cauHinh?.antivirus
                      ? `${m.cauHinh.antivirus}${
                          m.cauHinh.phienBanAntivirus ? ` · Phiên bản ${m.cauHinh.phienBanAntivirus}` : ''
                        }`
                      : '—'
                  }
                />
                <DongThongTin
                  nhan="Mã hóa ổ đĩa"
                  giaTri={
                    m.cauHinh?.maHoaODia == null
                      ? '—'
                      : m.cauHinh.maHoaODia
                        ? 'Đã bật'
                        : 'Chưa bật'
                  }
                />
                <DongThongTin nhan="Đánh giá bảo mật" giaTri={m.cauHinh?.trangThaiBaoMat ?? '—'} />
              </dl>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="mang">
          <div className="khoi-tranh-cat-in mac-card relative overflow-hidden p-5">
            <IconChimNen>
              <Network className="h-36 w-36" strokeWidth={1.15} />
            </IconChimNen>
            <div className="relative z-10 space-y-4">
              <h2 className="text-base font-semibold text-[var(--text-primary)]">
                Card mạng & địa chỉ IP
              </h2>
              {m.cardMang.length === 0 ? (
                <p className="text-sm text-[var(--text-primary)]">Chưa có thông tin card mạng.</p>
              ) : (
                <div className="space-y-2">
                  {m.cardMang.map((c, i) => (
                    <div
                      key={c.id ?? i}
                      className="grid grid-cols-1 gap-3 rounded-[var(--radius-8)] bg-[var(--bg-inset)] px-3.5 py-3 sm:grid-cols-2 lg:grid-cols-4"
                    >
                      <div className="min-w-0">
                        <p className="text-[length:var(--text-caption)] text-[var(--text-primary)]">Card mạng</p>
                        <p className="mt-0.5 text-sm font-medium text-[var(--text-primary)] [overflow-wrap:anywhere]">
                          {c.tenAdapter}
                          {c.laCardChinh ? (
                            <span className="ml-1.5 inline-flex whitespace-nowrap rounded-full bg-[var(--primary-soft)] px-2 py-0.5 text-[length:var(--text-caption)] font-medium text-[var(--primary)]">
                              Card chính
                            </span>
                          ) : null}
                        </p>
                      </div>
                      <div className="min-w-0">
                        <p className="text-[length:var(--text-caption)] text-[var(--text-primary)]">Địa chỉ IP</p>
                        <p
                          className={cn(
                            'mt-0.5 text-sm font-medium text-[var(--text-primary)] [overflow-wrap:anywhere]',
                            c.diaChiIp && 'font-mono text-[length:var(--text-label)]',
                          )}
                        >
                          {c.diaChiIp ?? 'Tự động (DHCP)'}
                        </p>
                      </div>
                      <div className="min-w-0">
                        <p className="text-[length:var(--text-caption)] text-[var(--text-primary)]">Địa chỉ MAC</p>
                        <p className="mt-0.5 font-mono text-[length:var(--text-label)] font-medium text-[var(--text-primary)] [overflow-wrap:anywhere]">
                          {c.diaChiMac ?? '—'}
                        </p>
                      </div>
                      <div className="min-w-0">
                        <p className="text-[length:var(--text-caption)] text-[var(--text-primary)]">VLAN / Cổng mạng (Gateway)</p>
                        <p className="mt-0.5 text-sm font-medium tabular-nums text-[var(--text-primary)] [overflow-wrap:anywhere]">
                          {[
                            c.vlan ? c.vlan.replace(/\s*\|\s*/g, ' · ') : null,
                            c.gateway ? `Gateway: ${c.gateway}` : null,
                          ]
                            .filter(Boolean)
                            .join(' · ') || '—'}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="ngoai-vi">
          <div className="mac-card relative overflow-hidden p-5">
            <IconChimNen>
              <Peripherals className="h-32 w-32" strokeWidth={1.15} />
            </IconChimNen>
            <div className="relative z-10 space-y-4">
              <h2 className="text-base font-semibold text-[var(--text-primary)]">
                Thiết bị ngoại vi
              </h2>
              {m.thietBiNgoaiVi.length === 0 ? (
                <p className="text-sm text-[var(--text-primary)]">
                  Chưa ghi nhận thiết bị ngoại vi đính kèm.
                </p>
              ) : (
                <div className="space-y-2">
                  {m.thietBiNgoaiVi.map((tb, i) => (
                    <div
                      key={tb.id ?? i}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-8)] bg-[var(--bg-inset)] px-3.5 py-3"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-[var(--text-primary)] [overflow-wrap:anywhere]">
                          {tb.tenThietBi}
                        </p>
                        <p className="text-[length:var(--text-caption)] text-[var(--text-primary)] [overflow-wrap:anywhere]">
                          {tb.loaiThietBi}
                          {tb.hangSanXuat ? ` · ${tb.hangSanXuat}` : ''}
                        </p>
                      </div>
                      <span
                        title={tb.tinhTrang ?? 'Chưa cập nhật'}
                        className="max-w-full shrink-0 truncate whitespace-nowrap rounded-full bg-[var(--bg-subtle)] px-2.5 py-0.5 text-[length:var(--text-caption)] font-medium text-[var(--text-primary)]"
                      >
                        {tb.tinhTrang ?? 'Chưa cập nhật'}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="bao-hanh">
          <div className="mac-card relative overflow-hidden p-5">
            <IconChimNen>
              <ShieldCheck className="h-32 w-32" strokeWidth={1.15} />
            </IconChimNen>
            <div className="relative z-10 space-y-4">
              <h2 className="text-base font-semibold text-[var(--text-primary)]">
                Hợp đồng bảo hành
              </h2>
              {m.baoHanh.length === 0 ? (
                <p className="text-sm text-[var(--text-primary)]">Chưa có thông tin hợp đồng bảo hành.</p>
              ) : (
                <div className="space-y-2">
                  {m.baoHanh.map((bh) => {
                    const trangThaiBh = tinhTrangThaiBaoHanh(bh.ngayKetThuc);
                    const khoangNgay =
                      bh.ngayBatDau || bh.ngayKetThuc
                        ? `${dinhDangNgay(bh.ngayBatDau)} → ${dinhDangNgay(bh.ngayKetThuc)}`
                        : '—';
                    return (
                      <div
                        key={bh.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-8)] bg-[var(--bg-inset)] px-3.5 py-3"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium text-[var(--text-primary)] [overflow-wrap:anywhere]">
                            Hợp đồng:{' '}
                            <span className="font-mono text-[length:var(--text-label)] font-medium">
                              {bh.soHopDong ?? '—'}
                            </span>
                          </p>
                          <p className="text-[length:var(--text-caption)] text-[var(--text-primary)] [overflow-wrap:anywhere]">
                            {lamSachTenNhaCungCap(bh.nhaCungCap)}
                          </p>
                        </div>
                        <div className="flex shrink-0 flex-wrap items-center gap-2">
                          <span className="whitespace-nowrap text-sm font-medium tabular-nums text-[var(--text-primary)]">
                            {khoangNgay}
                          </span>
                          {trangThaiBh ? (
                            <span
                              className={cn(
                                'rounded-full px-2 py-0.5 text-[length:var(--text-caption)] font-medium',
                                trangThaiBh.tone === 'danger'
                                  ? 'bg-[var(--error-soft)] text-[var(--error)]'
                                  : trangThaiBh.tone === 'warning'
                                    ? 'bg-[var(--warning-soft)] text-[var(--warning)]'
                                    : 'bg-[var(--success-soft)] text-[var(--success)]',
                              )}
                            >
                              {trangThaiBh.nhan}
                            </span>
                          ) : null}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="lich-su">
          <div className="mac-card relative overflow-hidden p-5">
            <IconChimNen>
              <History className="h-32 w-32" strokeWidth={1.15} />
            </IconChimNen>
            <div className="relative z-10 space-y-4">
              <h2 className="text-base font-semibold text-[var(--text-primary)]">
                Nhật ký thao tác gần đây
              </h2>
              {m.nhatKyGanDay.length === 0 ? (
                <p className="text-sm text-[var(--text-primary)]">Chưa có nhật ký thao tác gần đây.</p>
              ) : (
                <div className="space-y-2">
                  {m.nhatKyGanDay.map((nk) => (
                    <div
                      key={nk.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-8)] bg-[var(--bg-inset)] px-3.5 py-3"
                    >
                      <span className="min-w-0 text-sm text-[var(--text-primary)] [overflow-wrap:anywhere]">
                        <strong className="font-semibold">
                          {layNhanHanhDongNhatKy(nk.hanhDong)}
                        </strong>
                        {nk.tenNguoiThucHien
                          ? ` · Thực hiện bởi ${chuanHoaTenNguoiDung(nk.tenNguoiThucHien)}`
                          : ''}
                      </span>
                      <span className="shrink-0 text-[length:var(--text-caption)] tabular-nums text-[var(--text-primary)]">
                        {dinhDangNgayGio(nk.ngayTao)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </TabsContent>
      </Tabs>

      <MayTinhFormDialog
        open={moSua}
        onOpenChange={setMoSua}
        khoaPhongList={khoaPhongQuery.data ?? []}
        mayTinhSua={m}
        onSaved={() => void queryClient.invalidateQueries({ queryKey: ['may-tinh'] })}
      />

      <InTemQrDialog
        open={moQr}
        onOpenChange={setMoQr}
        danhSachMay={[
          { maTaiSan: m.maTaiSan, tenMay: m.tenMay, tenKhoaPhong: m.tenKhoaPhong },
        ]}
      />
    </div>
  );
}

export default function ChiTietMayTinhPage() {
  return (
    <BaoVeTrang quyenYeuCau={MA_QUYEN.MAY_TINH_XEM} tenChucNang="Xem hồ sơ chi tiết máy tính">
      <ChiTietMayTinhNoiDung />
    </BaoVeTrang>
  );
}

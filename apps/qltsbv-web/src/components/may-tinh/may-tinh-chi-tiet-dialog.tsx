'use client';

import {
  MA_QUYEN,
  NHAN_LOAI_MAY_TINH,
  NHAN_TRANG_THAI_TAI_SAN,
  type KhoaPhongNode,
  type MayTinhChiTiet,
} from '@qltsbv/types';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { memo, useState, type ReactNode } from 'react';
import {
  Building2,
  ChevronRight,
  Cpu,
  Cube3D,
  Edit,
  HardDrive,
  History,
  MapPin,
  Maximize2,
  Monitor,
  Network,
  Peripherals,
  QrCode,
  ShieldCheck,
  UserCheck,
} from '@/components/icons/qltsbv-icons';
import { InTemQrDialog } from '@/components/may-tinh/in-tem-qr-dialog';
import { MayTinhFormDialog, type ViTriLuaChon } from '@/components/may-tinh/may-tinh-form-dialog';
import { ChucNangTheoQuyen } from '@/components/phan-quyen/bao-ve-quyen';
import { KhongCoQuyenPanel } from '@/components/phan-quyen/khong-co-quyen-panel';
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
import { ErrorState, Skeleton } from '@/components/ui/empty-error-state';
import { StatusBadge } from '@/components/ui/status-badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { useNguoiDungHienTai } from '@/hooks/use-nguoi-dung-hien-tai';
import { ApiClientError, goiApi } from '@/lib/api-client';
import {
  boGhiChuNgoac,
  dinhDangNgay,
  dinhDangNgayGio,
  dinhDangSo,
  dinhDangTienVnd,
} from '@/lib/format';
import { taoThongTinTuChoiTuApiError } from '@/lib/phan-quyen';
import { cn } from '@/lib/utils';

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

function DongThongTinChiTiet({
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
      <dt className="text-xs text-[var(--text-primary)] opacity-70">{nhan}</dt>
      <dd
        className={cn(
          'mt-0.5 text-[13.5px] font-medium leading-snug text-[var(--text-primary)] tabular-nums [overflow-wrap:anywhere]',
          mono && 'font-mono text-[13px]',
        )}
      >
        {giaTri}
      </dd>
    </div>
  );
}

function MayTinhChiTietBody({
  mayTinhId,
  khoaPhongList,
  viTriList,
  onDong,
  onSua,
  onSaved,
}: {
  mayTinhId: string;
  khoaPhongList?: KhoaPhongNode[];
  viTriList?: ViTriLuaChon[];
  onDong: () => void;
  onSua?: (may: MayTinhChiTiet) => void;
  onSaved?: () => void;
}) {
  const queryClient = useQueryClient();
  const { nguoiDung, coQuyen } = useNguoiDungHienTai();
  const [tabHienTai, setTabHienTai] = useState('tong-quan');
  const [moQr, setMoQr] = useState(false);
  const [moSuaNoiBo, setMoSuaNoiBo] = useState(false);

  const coQuyenSua = coQuyen(MA_QUYEN.MAY_TINH_CAP_NHAT);
  const coQuyenXemKhoa = coQuyen(MA_QUYEN.KHOA_PHONG_XEM);

  const detailQuery = useQuery<MayTinhChiTiet>({
    queryKey: ['may-tinh', 'detail', mayTinhId],
    queryFn: () => goiApi<MayTinhChiTiet>(`/may-tinh/${mayTinhId}`, { boQuaHopThoai403: true }),
    staleTime: 30_000,
    enabled: Boolean(mayTinhId),
  });

  const khoaPhongNoiBoQuery = useQuery<KhoaPhongNode[]>({
    queryKey: ['khoa-phong', 'list'],
    queryFn: () => goiApi<KhoaPhongNode[]>('/khoa-phong'),
    enabled: !onSua && !khoaPhongList && moSuaNoiBo && coQuyenSua && coQuyenXemKhoa,
  });

  const m = detailQuery.data;

  const xuLyMoSua = () => {
    if (!m) return;
    if (onSua) {
      onSua(m);
    } else {
      setMoSuaNoiBo(true);
    }
  };

  if (detailQuery.isLoading) {
    return (
      <div className="mac-scroll-clean min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-6 pt-[54px]">
        <div className="mac-skeleton-delayed space-y-3">
          <Skeleton className="h-36 w-full rounded-[var(--radius-12)]" />
          <div className="grid grid-cols-2 gap-2">
            <Skeleton className="h-16 w-full rounded-[var(--radius-8)]" />
            <Skeleton className="h-16 w-full rounded-[var(--radius-8)]" />
            <Skeleton className="h-16 w-full rounded-[var(--radius-8)]" />
            <Skeleton className="h-16 w-full rounded-[var(--radius-8)]" />
          </div>
          <Skeleton className="h-10 w-full rounded-full" />
          <Skeleton className="h-52 w-full rounded-[var(--radius-12)]" />
        </div>
      </div>
    );
  }

  if (detailQuery.isError || !m) {
    return (
      <div className="mac-scroll-clean min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-6 pt-[54px]">
        {detailQuery.error instanceof ApiClientError && detailQuery.error.status === 403 ? (
          <KhongCoQuyenPanel
            thongTin={taoThongTinTuChoiTuApiError(detailQuery.error, nguoiDung)}
            cheDo="trang"
            onDaKiemTraQuyen={() => void detailQuery.refetch()}
          />
        ) : (
          <ErrorState
            thongDiep={
              detailQuery.error instanceof Error
                ? detailQuery.error.message
                : 'Không thể tải hồ sơ máy tính.'
            }
            onThuLai={() => void detailQuery.refetch()}
          />
        )}
      </div>
    );
  }

  const tenMayHienThi = boGhiChuNgoac(m.tenMay);
  const tenKhoaHienThi = boGhiChuNgoac(m.tenKhoaPhong);
  const tangHienThi = m.viTri.tang ? boGhiChuNgoac(m.viTri.tang) : null;
  const phongHienThi = rutGonTenPhong(m.viTri.phongLamViec);
  const nguoiSuDungGon = m.nguoiSuDung ? boGhiChuNgoac(m.nguoiSuDung) : null;
  const hienThiNguoiSuDung =
    nguoiSuDungGon && nguoiSuDungGon.toLowerCase() !== tenMayHienThi.toLowerCase()
      ? nguoiSuDungGon
      : null;

  const ramHienThi = m.cauHinh?.ramGb
    ? `${dinhDangSo(m.cauHinh.ramGb)} GB${m.cauHinh.loaiRam ? ` ${m.cauHinh.loaiRam}` : ''}`
    : '—';
  const hangVaModel = [m.hangSanXuat, m.model].filter(Boolean).join(' ') || '—';

  return (
    <>
      <div className="mac-scroll-clean min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-4 pb-[78px] pt-[52px] [scroll-padding-bottom:84px] [scroll-padding-top:58px]">
        {/* Thẻ hồ sơ đầu bảng trắng nổi trên nền kính mờ kiểu Telegram */}
        <section className="rounded-[var(--radius-12)] bg-[var(--right-sheet-card-bg)] p-4 shadow-[var(--right-sheet-card-shadow)]">
          <div className="flex items-start justify-between gap-2.5">
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs font-semibold text-[var(--text-primary)] opacity-80">
                  {m.maTaiSan}
                </span>
                <span className="text-xs tabular-nums text-[var(--text-primary)] opacity-60">
                  Cập nhật {dinhDangNgayGio(m.ngayCapNhat)}
                </span>
              </div>
              <h3 className="text-base font-semibold leading-snug text-[var(--text-primary)] [overflow-wrap:anywhere]">
                {tenMayHienThi}
              </h3>
              {m.hostname ? (
                <p className="truncate font-mono text-xs text-[var(--text-primary)] opacity-70">
                  {m.hostname}
                </p>
              ) : null}
            </div>
            <div className="shrink-0">
              <StatusBadge trangThai={m.trangThai} />
            </div>
          </div>

          <div className="mt-3 space-y-1.5 text-[13px] text-[var(--text-primary)]">
            <div className="flex items-start gap-2">
              <Building2 className="mt-0.5 h-3.5 w-3.5 shrink-0 opacity-75" aria-hidden="true" />
              <span className="min-w-0 leading-snug [overflow-wrap:anywhere]">{tenKhoaHienThi}</span>
            </div>
            {tangHienThi || phongHienThi ? (
              <div className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 opacity-75" aria-hidden="true" />
                <span className="inline-flex min-w-0 flex-wrap items-center gap-1 leading-snug">
                  {tangHienThi ? <span>{tangHienThi}</span> : null}
                  {tangHienThi && phongHienThi ? (
                    <ChevronRight className="h-3.5 w-3.5 shrink-0 opacity-65" aria-hidden="true" />
                  ) : null}
                  {phongHienThi ? <span>{phongHienThi}</span> : null}
                </span>
              </div>
            ) : null}
            {hienThiNguoiSuDung ? (
              <div className="flex items-start gap-2">
                <UserCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 opacity-75" aria-hidden="true" />
                <span className="min-w-0 font-medium leading-snug [overflow-wrap:anywhere]">
                  {hienThiNguoiSuDung}
                </span>
              </div>
            ) : null}
          </div>
        </section>

        {/* Lưới 6 thông số nhanh — thẻ trắng nổi sắc nét */}
        <section className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          <div className="min-w-0 rounded-[var(--radius-12)] bg-[var(--right-sheet-card-bg)] px-3 py-2.5 shadow-[var(--right-sheet-card-shadow)]">
            <p className="text-xs text-[var(--text-primary)] opacity-70">CPU</p>
            <p
              title={m.cauHinh?.cpu ?? undefined}
              className="mt-0.5 truncate text-[13px] font-medium text-[var(--text-primary)]"
            >
              {m.cauHinh?.cpu ?? '—'}
            </p>
          </div>
          <div className="min-w-0 rounded-[var(--radius-12)] bg-[var(--right-sheet-card-bg)] px-3 py-2.5 shadow-[var(--right-sheet-card-shadow)]">
            <p className="text-xs text-[var(--text-primary)] opacity-70">RAM</p>
            <p
              title={ramHienThi}
              className="mt-0.5 truncate text-[13px] font-medium tabular-nums text-[var(--text-primary)]"
            >
              {ramHienThi}
            </p>
          </div>
          <div className="min-w-0 rounded-[var(--radius-12)] bg-[var(--right-sheet-card-bg)] px-3 py-2.5 shadow-[var(--right-sheet-card-shadow)]">
            <p className="text-xs text-[var(--text-primary)] opacity-70">Lưu trữ</p>
            <p
              title={m.tomTatOCung ?? undefined}
              className="mt-0.5 truncate text-[13px] font-medium tabular-nums text-[var(--text-primary)]"
            >
              {m.tomTatOCung ?? '—'}
            </p>
          </div>
          <div className="min-w-0 rounded-[var(--radius-12)] bg-[var(--right-sheet-card-bg)] px-3 py-2.5 shadow-[var(--right-sheet-card-shadow)]">
            <p className="text-xs text-[var(--text-primary)] opacity-70">Hệ điều hành</p>
            <p
              title={m.cauHinh?.heDieuHanh ?? undefined}
              className="mt-0.5 truncate text-[13px] font-medium text-[var(--text-primary)]"
            >
              {m.cauHinh?.heDieuHanh ?? '—'}
            </p>
          </div>
          <div className="min-w-0 rounded-[var(--radius-12)] bg-[var(--right-sheet-card-bg)] px-3 py-2.5 shadow-[var(--right-sheet-card-shadow)]">
            <p className="text-xs text-[var(--text-primary)] opacity-70">Địa chỉ IP</p>
            <p
              title={m.ipChinh ?? 'Tự động'}
              className={cn(
                'mt-0.5 truncate text-[13px] font-medium text-[var(--text-primary)]',
                m.ipChinh && 'font-mono',
              )}
            >
              {m.ipChinh ?? 'Tự động'}
            </p>
          </div>
          <div className="min-w-0 rounded-[var(--radius-12)] bg-[var(--right-sheet-card-bg)] px-3 py-2.5 shadow-[var(--right-sheet-card-shadow)]">
            <p className="text-xs text-[var(--text-primary)] opacity-70">Đánh giá</p>
            <p
              className={cn(
                'mt-0.5 truncate text-[13px] font-semibold',
                m.canNangCap ? 'text-[var(--warning)]' : 'text-[var(--text-primary)]',
              )}
            >
              {m.canNangCap ? 'Cần nâng cấp' : 'Đạt chuẩn'}
            </p>
          </div>
        </section>

        {/* 7 tab chi tiết chuyển mượt kiểu Telegram */}
        <Tabs value={tabHienTai} onValueChange={setTabHienTai}>
          <TabsList className="w-full [&_[role=tab]]:px-2.5 [&_[role=tab]]:text-[12.5px]">
            <TabsTrigger value="tong-quan">Tổng quan</TabsTrigger>
            <TabsTrigger value="phan-cung">Phần cứng</TabsTrigger>
            <TabsTrigger value="phan-mem">HĐH</TabsTrigger>
            <TabsTrigger value="mang">Mạng</TabsTrigger>
            <TabsTrigger value="ngoai-vi">Ngoại vi</TabsTrigger>
            <TabsTrigger value="bao-hanh">Bảo hành</TabsTrigger>
            <TabsTrigger value="lich-su">Lịch sử</TabsTrigger>
          </TabsList>

          <TabsContent value="tong-quan" className="space-y-3">
            <div className="rounded-[var(--radius-12)] bg-[var(--right-sheet-card-bg)] p-4 shadow-[var(--right-sheet-card-shadow)]">
              <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
                <Monitor className="h-4 w-4 shrink-0 opacity-75" aria-hidden="true" />
                <span>Thông tin định danh & quản lý</span>
              </div>
              <dl className="grid grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-2">
                <DongThongTinChiTiet nhan="Mã tài sản" giaTri={m.maTaiSan} mono />
                <DongThongTinChiTiet nhan="Mã máy tính" giaTri={m.maMayTinh} mono />
                <DongThongTinChiTiet nhan="Tên máy (Hostname)" giaTri={m.hostname} mono />
                <DongThongTinChiTiet nhan="Loại máy" giaTri={NHAN_LOAI_MAY_TINH[m.loaiMay]} />
                <DongThongTinChiTiet
                  nhan="Số sê-ri (Serial)"
                  giaTri={m.serialNumber ?? '—'}
                  mono
                />
                <DongThongTinChiTiet nhan="Hãng & dòng máy" giaTri={hangVaModel} />
                <DongThongTinChiTiet nhan="Ngày mua" giaTri={dinhDangNgay(m.ngayMua)} />
                <DongThongTinChiTiet nhan="Giá trị mua" giaTri={dinhDangTienVnd(m.giaTriMua)} />
                <DongThongTinChiTiet nhan="Hạn bảo hành" giaTri={dinhDangNgay(m.hanBaoHanh)} />
                <DongThongTinChiTiet
                  nhan="Nhà cung cấp"
                  giaTri={lamSachTenNhaCungCap(m.tenNhaCungCap)}
                />
              </dl>
            </div>

            <div className="rounded-[var(--radius-12)] bg-[var(--right-sheet-card-bg)] p-4 shadow-[var(--right-sheet-card-shadow)]">
              <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
                <History className="h-4 w-4 shrink-0 opacity-75" aria-hidden="true" />
                <span>Lịch sử trạng thái</span>
              </div>
              {m.lichSuTrangThai.length === 0 ? (
                <p className="text-sm text-[var(--text-primary)] opacity-75">
                  Chưa có biến động trạng thái.
                </p>
              ) : (
                <div className="space-y-2">
                  {m.lichSuTrangThai.map((ls) => (
                    <div
                      key={ls.id}
                      className="rounded-[var(--radius-8)] bg-[var(--right-sheet-subcard-bg)] p-3"
                    >
                      <p className="text-xs font-medium tabular-nums text-[var(--text-primary)] opacity-70">
                        {dinhDangNgayGio(ls.thoiGian)}
                      </p>
                      <p className="mt-0.5 text-[13.5px] font-semibold text-[var(--text-primary)]">
                        {ls.trangThaiTruoc
                          ? `${NHAN_TRANG_THAI_TAI_SAN[ls.trangThaiTruoc]} → ${NHAN_TRANG_THAI_TAI_SAN[ls.trangThaiSau]}`
                          : NHAN_TRANG_THAI_TAI_SAN[ls.trangThaiSau]}
                      </p>
                      {ls.lyDo ? (
                        <p className="mt-0.5 text-xs text-[var(--text-primary)] opacity-80 [overflow-wrap:anywhere]">
                          {ls.lyDo}
                        </p>
                      ) : null}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="phan-cung" className="space-y-3">
            <div className="rounded-[var(--radius-12)] bg-[var(--right-sheet-card-bg)] p-4 shadow-[var(--right-sheet-card-shadow)]">
              <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
                <Cpu className="h-4 w-4 shrink-0 opacity-75" aria-hidden="true" />
                <span>Bộ xử lý & bo mạch</span>
              </div>
              <dl className="grid grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-2">
                <DongThongTinChiTiet
                  nhan="Bộ xử lý (CPU)"
                  giaTri={
                    m.cauHinh?.cpu
                      ? `${m.cauHinh.cpu}${
                          m.cauHinh.soNhan || m.cauHinh.soLuong
                            ? ` (${m.cauHinh.soNhan ?? '—'} nhân / ${m.cauHinh.soLuong ?? '—'} luồng)`
                            : ''
                        }`
                      : '—'
                  }
                  className="sm:col-span-2"
                />
                <DongThongTinChiTiet
                  nhan="Bo mạch chủ"
                  giaTri={m.cauHinh?.mainboard ?? '—'}
                  className="sm:col-span-2"
                />
                <DongThongTinChiTiet
                  nhan="Card đồ họa (GPU)"
                  giaTri={m.cauHinh?.gpu ?? '—'}
                  className="sm:col-span-2"
                />
                <DongThongTinChiTiet
                  nhan="Bộ nhớ RAM"
                  giaTri={
                    m.cauHinh?.ramGb
                      ? `${dinhDangSo(m.cauHinh.ramGb)} GB${m.cauHinh.loaiRam ? ` ${m.cauHinh.loaiRam}` : ''}${
                          m.cauHinh.soKheRam ? ` | ${dinhDangSo(m.cauHinh.soKheRam)} khe` : ''
                        }`
                      : '—'
                  }
                />
                <DongThongTinChiTiet nhan="BIOS / UEFI" giaTri={m.cauHinh?.biosUefi ?? '—'} />
                <DongThongTinChiTiet nhan="TPM" giaTri={m.cauHinh?.tpmPhienBan ?? '—'} />
                <DongThongTinChiTiet
                  nhan="Secure Boot"
                  giaTri={m.cauHinh?.secureBoot ? 'Đang bật' : 'Đang tắt'}
                />
              </dl>
            </div>

            <div className="rounded-[var(--radius-12)] bg-[var(--right-sheet-card-bg)] p-4 shadow-[var(--right-sheet-card-shadow)]">
              <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
                <HardDrive className="h-4 w-4 shrink-0 opacity-75" aria-hidden="true" />
                <span>Danh sách ổ cứng</span>
              </div>
              {m.oCung.length === 0 ? (
                <p className="text-sm text-[var(--text-primary)] opacity-75">
                  Chưa ghi nhận ổ cứng.
                </p>
              ) : (
                <div className="space-y-2">
                  {m.oCung.map((o, i) => (
                    <div
                      key={o.id ?? i}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-8)] bg-[var(--right-sheet-subcard-bg)] px-3 py-2.5"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="text-[13.5px] font-medium text-[var(--text-primary)] [overflow-wrap:anywhere]">
                          {o.tenOCung}
                        </p>
                        <p className="text-xs text-[var(--text-primary)] opacity-70">
                          {o.loaiOCung}
                        </p>
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="text-[13.5px] font-semibold tabular-nums text-[var(--text-primary)]">
                          {dinhDangSo(o.dungLuongGb)} GB
                        </p>
                        <p className="text-xs text-[var(--text-primary)] opacity-70">
                          {o.sucKhoeSmart ?? 'Tốt'}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="phan-mem">
            <div className="rounded-[var(--radius-12)] bg-[var(--right-sheet-card-bg)] p-4 shadow-[var(--right-sheet-card-shadow)]">
              <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
                <ShieldCheck className="h-4 w-4 shrink-0 opacity-75" aria-hidden="true" />
                <span>Hệ điều hành & bảo mật</span>
              </div>
              <dl className="grid grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-2">
                <DongThongTinChiTiet
                  nhan="Hệ điều hành"
                  giaTri={m.cauHinh?.heDieuHanh ?? '—'}
                />
                <DongThongTinChiTiet
                  nhan="Trạng thái bản quyền"
                  giaTri={m.cauHinh?.trangThaiKichHoatOs ?? '—'}
                />
                <DongThongTinChiTiet
                  nhan="Miền / Nhóm làm việc"
                  giaTri={m.cauHinh?.domainWorkgroup ?? '—'}
                />
                <DongThongTinChiTiet
                  nhan="Phần mềm diệt virus"
                  giaTri={
                    m.cauHinh?.antivirus
                      ? `${m.cauHinh.antivirus}${
                          m.cauHinh.phienBanAntivirus ? ` (${m.cauHinh.phienBanAntivirus})` : ''
                        }`
                      : '—'
                  }
                />
                <DongThongTinChiTiet
                  nhan="Mã hóa ổ đĩa"
                  giaTri={m.cauHinh?.maHoaODia ? 'Đã mã hóa' : 'Chưa bật'}
                />
                <DongThongTinChiTiet
                  nhan="Đánh giá bảo mật"
                  giaTri={m.cauHinh?.trangThaiBaoMat ?? '—'}
                />
              </dl>
            </div>
          </TabsContent>

          <TabsContent value="mang">
            <div className="rounded-[var(--radius-12)] bg-[var(--right-sheet-card-bg)] p-4 shadow-[var(--right-sheet-card-shadow)]">
              <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
                <Network className="h-4 w-4 shrink-0 opacity-75" aria-hidden="true" />
                <span>Card mạng & địa chỉ IP</span>
              </div>
              {m.cardMang.length === 0 ? (
                <p className="text-sm text-[var(--text-primary)] opacity-75">
                  Chưa có thông tin card mạng.
                </p>
              ) : (
                <div className="space-y-2">
                  {m.cardMang.map((c, i) => (
                    <div
                      key={c.id ?? i}
                      className="grid grid-cols-1 gap-2.5 rounded-[var(--radius-8)] bg-[var(--right-sheet-subcard-bg)] p-3 sm:grid-cols-2"
                    >
                      <div className="min-w-0 sm:col-span-2">
                        <p className="text-xs text-[var(--text-primary)] opacity-70">Card mạng</p>
                        <p className="mt-0.5 text-[13.5px] font-medium text-[var(--text-primary)] [overflow-wrap:anywhere]">
                          {c.tenAdapter}
                          {c.laCardChinh ? (
                            <span className="ml-1.5 rounded-full bg-[var(--primary-soft)] px-2 py-0.5 text-xs font-medium text-[var(--primary)]">
                              Chính
                            </span>
                          ) : null}
                        </p>
                      </div>
                      <DongThongTinChiTiet
                        nhan="Địa chỉ IP"
                        giaTri={c.diaChiIp ?? 'Tự động (DHCP)'}
                        mono={Boolean(c.diaChiIp)}
                      />
                      <DongThongTinChiTiet
                        nhan="Địa chỉ MAC"
                        giaTri={c.diaChiMac ?? '—'}
                        mono
                      />
                      <DongThongTinChiTiet
                        nhan="Dải mạng / Gateway"
                        giaTri={`${c.vlan ? c.vlan.replace(/\s*\u00B7\s*/g, ' | ') : '—'}${c.gateway ? ` | GW ${c.gateway}` : ''}`}
                        className="sm:col-span-2"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="ngoai-vi">
            <div className="rounded-[var(--radius-12)] bg-[var(--right-sheet-card-bg)] p-4 shadow-[var(--right-sheet-card-shadow)]">
              <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
                <Peripherals className="h-4 w-4 shrink-0 opacity-75" aria-hidden="true" />
                <span>Thiết bị ngoại vi</span>
              </div>
              {m.thietBiNgoaiVi.length === 0 ? (
                <p className="text-sm text-[var(--text-primary)] opacity-75">
                  Chưa ghi nhận thiết bị ngoại vi đính kèm.
                </p>
              ) : (
                <div className="space-y-2">
                  {m.thietBiNgoaiVi.map((tb, i) => (
                    <div
                      key={tb.id ?? i}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-8)] bg-[var(--right-sheet-subcard-bg)] px-3 py-2.5"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="text-[13.5px] font-medium text-[var(--text-primary)] [overflow-wrap:anywhere]">
                          {tb.tenThietBi}
                        </p>
                        <p className="text-xs text-[var(--text-primary)] opacity-70 [overflow-wrap:anywhere]">
                          {tb.loaiThietBi}
                          {tb.hangSanXuat ? ` | ${tb.hangSanXuat}` : ''}
                        </p>
                      </div>
                      <span className="shrink-0 rounded-full bg-[var(--bg-subtle)] px-2.5 py-0.5 text-xs font-medium text-[var(--text-primary)]">
                        {tb.tinhTrang ?? 'Tốt'}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="bao-hanh">
            <div className="rounded-[var(--radius-12)] bg-[var(--right-sheet-card-bg)] p-4 shadow-[var(--right-sheet-card-shadow)]">
              <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
                <ShieldCheck className="h-4 w-4 shrink-0 opacity-75" aria-hidden="true" />
                <span>Hợp đồng bảo hành</span>
              </div>
              {m.baoHanh.length === 0 ? (
                <p className="text-sm text-[var(--text-primary)] opacity-75">
                  Chưa có thông tin hợp đồng bảo hành.
                </p>
              ) : (
                <div className="space-y-2">
                  {m.baoHanh.map((bh) => (
                    <div
                      key={bh.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-8)] bg-[var(--right-sheet-subcard-bg)] px-3 py-2.5"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="text-[13.5px] font-medium text-[var(--text-primary)] [overflow-wrap:anywhere]">
                          Hợp đồng:{' '}
                          <span className="font-mono text-[13px] font-semibold">
                            {bh.soHopDong ?? '—'}
                          </span>
                        </p>
                        <p className="text-xs text-[var(--text-primary)] opacity-70 [overflow-wrap:anywhere]">
                          {lamSachTenNhaCungCap(bh.nhaCungCap)}
                        </p>
                      </div>
                      <span className="shrink-0 text-xs font-medium tabular-nums text-[var(--text-primary)]">
                        {dinhDangNgay(bh.ngayBatDau)} → {dinhDangNgay(bh.ngayKetThuc)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="lich-su">
            <div className="rounded-[var(--radius-12)] bg-[var(--right-sheet-card-bg)] p-4 shadow-[var(--right-sheet-card-shadow)]">
              <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
                <History className="h-4 w-4 shrink-0 opacity-75" aria-hidden="true" />
                <span>Nhật ký thao tác gần đây</span>
              </div>
              {m.nhatKyGanDay.length === 0 ? (
                <p className="text-sm text-[var(--text-primary)] opacity-75">
                  Chưa có nhật ký thao tác gần đây.
                </p>
              ) : (
                <div className="space-y-2">
                  {m.nhatKyGanDay.map((nk) => (
                    <div
                      key={nk.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-8)] bg-[var(--right-sheet-subcard-bg)] px-3 py-2.5"
                    >
                      <span className="min-w-0 text-[13.5px] text-[var(--text-primary)] [overflow-wrap:anywhere]">
                        <strong className="font-semibold">{nk.hanhDong}</strong> bởi{' '}
                        {nk.tenNguoiThucHien}
                      </span>
                      <span className="shrink-0 text-xs tabular-nums text-[var(--text-primary)] opacity-70">
                        {dinhDangNgayGio(nk.ngayTao)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* Thanh hành động ghim chân bảng */}
      <DialogScrollEdge viTri="bottom" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 px-3.5 pb-3.5 pt-4 sm:px-4">
        <div className="pointer-events-auto flex items-center justify-between gap-1.5 sm:gap-2">
          <div className="flex min-w-0 items-center gap-1.5">
            <ChucNangTheoQuyen
              quyen={[MA_QUYEN.TONG_QUAN_XEM, MA_QUYEN.KHOA_PHONG_XEM]}
              tenChucNang="Xem vị trí máy tính trên mô hình 3D"
              nhanKhiKhoa="3D"
            >
              <Button asChild variant="outline" size="sm" className="shrink-0 px-2.5 sm:px-3.5">
                <Link
                  href={`/tong-quan?cheDo=mo-hinh-3d&khoa=${m.khoaPhongId}${m.phongLamViecId ? `&phong=${m.phongLamViecId}` : ''}&may=${m.id}`}
                  onClick={onDong}
                >
                  <Cube3D className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span className="sm:hidden">3D</span>
                  <span className="hidden sm:inline">Vị trí 3D</span>
                </Link>
              </Button>
            </ChucNangTheoQuyen>

            <ChucNangTheoQuyen
              quyen={MA_QUYEN.TAI_SAN_XUAT_DU_LIEU}
              tenChucNang="In tem mã QR máy tính"
              nhanKhiKhoa="Tem QR"
            >
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="shrink-0 px-2.5 sm:px-3.5"
                onClick={() => setMoQr(true)}
              >
                <QrCode className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="sm:hidden">QR</span>
                <span className="hidden sm:inline">Tem QR</span>
              </Button>
            </ChucNangTheoQuyen>
          </div>

          <ChucNangTheoQuyen
            quyen={MA_QUYEN.MAY_TINH_CAP_NHAT}
            tenChucNang="Chỉnh sửa hồ sơ máy tính"
            nhanKhiKhoa="Chỉnh sửa"
          >
            <Button type="button" size="sm" className="shrink-0 px-3 sm:px-3.5" onClick={xuLyMoSua}>
              <Edit className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="sm:hidden">Sửa</span>
              <span className="hidden sm:inline">Chỉnh sửa</span>
            </Button>
          </ChucNangTheoQuyen>
        </div>
      </div>

      <InTemQrDialog
        open={moQr}
        onOpenChange={setMoQr}
        danhSachMay={[
          { maTaiSan: m.maTaiSan, tenMay: m.tenMay, tenKhoaPhong: m.tenKhoaPhong },
        ]}
      />

      {!onSua ? (
        <MayTinhFormDialog
          open={moSuaNoiBo}
          onOpenChange={setMoSuaNoiBo}
          khoaPhongList={khoaPhongList ?? khoaPhongNoiBoQuery.data ?? []}
          viTriList={viTriList}
          mayTinhSua={m}
          onSaved={() => {
            void queryClient.invalidateQueries({ queryKey: ['may-tinh'] });
            void queryClient.invalidateQueries({ queryKey: ['tai-san'] });
            onSaved?.();
          }}
        />
      ) : null}
    </>
  );
}

export const MayTinhChiTietDialog = memo(function MayTinhChiTietDialog({
  mayTinhId,
  open,
  onOpenChange,
  khoaPhongList,
  viTriList,
  onSua,
  onSaved,
}: {
  mayTinhId: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  khoaPhongList?: KhoaPhongNode[];
  viTriList?: ViTriLuaChon[];
  onSua?: (may: MayTinhChiTiet) => void;
  onSaved?: () => void;
}) {
  const idHienThi = useDialogValue(mayTinhId, open);
  const sessionKey = useDialogSessionKey(open, mayTinhId);

  return (
    <Dialog open={open && Boolean(idHienThi)} onOpenChange={onOpenChange}>
      <DialogContent className="relative flex max-w-[560px] flex-col overflow-hidden p-0">
        <DialogScrollEdge viTri="top" />
        <DialogHeader className="pointer-events-none absolute inset-x-0 top-0 z-20 mb-0 px-4 pb-2 pt-3.5 pr-[104px] sm:px-4 sm:pt-3.5 sm:pr-[104px] [[data-ui-panel-mode=right]_&]:pr-14">
          <DialogTitle className="truncate">Hồ sơ máy tính</DialogTitle>
          <DialogDescription className="sr-only">
            Xem nhanh cấu hình phần cứng, phần mềm, mạng, bảo hành và lịch sử máy tính.
          </DialogDescription>
        </DialogHeader>
        {idHienThi ? (
          <Tooltip>
            <TooltipTrigger asChild>
              <Link
                href={`/may-tinh/${idHienThi}`}
                aria-label="Mở toàn trang"
                onClick={() => onOpenChange(false)}
                className="khong-in absolute right-[56px] [[data-ui-panel-mode=right]_&]:right-[10px] top-[10px] z-30 inline-flex h-[var(--close-btn-size)] w-[var(--close-btn-size)] items-center justify-center rounded-full bg-transparent text-[var(--text-primary)] transition-[transform,background-color,color,opacity] duration-[var(--duration-fast)] ease-[var(--ease-apple)] active:scale-[0.94] active:bg-[var(--close-btn-hover)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--close-btn-hover)] focus-visible:bg-[var(--close-btn-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] after:pointer-events-auto after:absolute after:-inset-0.5 after:content-[''] [@media(hover:hover)_and_(pointer:fine)]:after:hidden"
              >
                <Maximize2 className="h-[18px] w-[18px]" aria-hidden="true" />
              </Link>
            </TooltipTrigger>
            <TooltipContent side="bottom">Mở toàn trang</TooltipContent>
          </Tooltip>
        ) : null}

        {idHienThi ? (
          <MayTinhChiTietBody
            key={sessionKey}
            mayTinhId={idHienThi}
            khoaPhongList={khoaPhongList}
            viTriList={viTriList}
            onDong={() => onOpenChange(false)}
            onSua={onSua}
            onSaved={onSaved}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
});

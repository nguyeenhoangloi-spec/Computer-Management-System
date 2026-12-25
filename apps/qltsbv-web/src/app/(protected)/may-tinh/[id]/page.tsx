'use client';

import {
  MA_QUYEN,
  NHAN_LOAI_MAY_TINH,
  NHAN_TRANG_THAI_TAI_SAN,
  TRANG_THAI_TAI_SAN,
  type KhoaPhongNode,
  type MayTinhChiTiet,
  type TrangThaiTaiSan,
} from '@qltsbv/types';
import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  Copy,
  Cube3D,
  Edit,
  MapPin,
  MoreVertical,
  QrCode,
  UserCheck,
} from '@/components/icons/qltsbv-icons';
import {
  MobileTopPillActions,
  MobileTopPillButton,
} from '@/components/layout/mobile-header-slot';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { memo, useEffect, useState, type ReactNode } from 'react';
import { toast } from 'sonner';
import { InTemQrDialog } from '@/components/may-tinh/in-tem-qr-dialog';
import { MayTinhFormDialog } from '@/components/may-tinh/may-tinh-form-dialog';
import { BaoVeTrang, ChucNangTheoQuyen } from '@/components/phan-quyen/bao-ve-quyen';
import { KhongCoQuyenPanel } from '@/components/phan-quyen/khong-co-quyen-panel';
import { BackLink } from '@/components/ui/back-link';
import { Button } from '@/components/ui/button';
import { ErrorState, Skeleton } from '@/components/ui/empty-error-state';
import { IconKhoaPhong } from '@/components/ui/icon-khoa-phong';
import { ComputerStatusIcon, StatusBadge } from '@/components/ui/status-badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useNguoiDungHienTai } from '@/hooks/use-nguoi-dung-hien-tai';
import { ApiClientError, goiApi } from '@/lib/api-client';
import {
  boGhiChuNgoac,
  chuanHoaDonViDungLuong,
  dinhDangGio,
  dinhDangNgay,
  dinhDangSo,
  dinhDangTienVnd,
} from '@/lib/format';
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

const LOP_THE_HO_SO =
  'khoi-tranh-cat-in rounded-[var(--radius-mobile-card)] bg-[var(--tg-mobile-card)] p-4 shadow-[var(--tg-card-shadow)] md:rounded-[var(--radius-8)] md:border md:border-[color-mix(in_srgb,var(--border-strong)_72%,transparent)] md:bg-[var(--bg-canvas)] md:p-5 md:shadow-none dark:md:border-[var(--border)] dark:md:bg-[var(--bg-surface)] print:border print:border-[var(--border)] print:bg-white';

const DOT_LICH_SU_TRANG_THAI: Record<TrangThaiTaiSan, string> = {
  [TRANG_THAI_TAI_SAN.DANG_SU_DUNG]: 'bg-[var(--primary)]',
  [TRANG_THAI_TAI_SAN.DU_PHONG]: 'bg-[var(--info)]',
  [TRANG_THAI_TAI_SAN.DANG_SUA_CHUA]: 'bg-[var(--warning)]',
  [TRANG_THAI_TAI_SAN.DANG_BAO_TRI]: 'bg-[var(--primary)]',
  [TRANG_THAI_TAI_SAN.HU_HONG]: 'bg-[var(--error)]',
  [TRANG_THAI_TAI_SAN.CHO_THANH_LY]: 'bg-[var(--apple-gray-1)]',
  [TRANG_THAI_TAI_SAN.DA_THANH_LY]: 'bg-[var(--apple-gray-1)]',
  [TRANG_THAI_TAI_SAN.DA_THU_HOI]: 'bg-[var(--apple-gray-1)]',
};

const CHU_LICH_SU_TRANG_THAI: Record<TrangThaiTaiSan, string> = {
  [TRANG_THAI_TAI_SAN.DANG_SU_DUNG]: 'text-[var(--primary)]',
  [TRANG_THAI_TAI_SAN.DU_PHONG]: 'text-[var(--info)]',
  [TRANG_THAI_TAI_SAN.DANG_SUA_CHUA]: 'text-[var(--warning)]',
  [TRANG_THAI_TAI_SAN.DANG_BAO_TRI]: 'text-[var(--primary)]',
  [TRANG_THAI_TAI_SAN.HU_HONG]: 'text-[var(--error)]',
  [TRANG_THAI_TAI_SAN.CHO_THANH_LY]: 'text-[var(--text-primary)]',
  [TRANG_THAI_TAI_SAN.DA_THANH_LY]: 'text-[var(--text-primary)]',
  [TRANG_THAI_TAI_SAN.DA_THU_HOI]: 'text-[var(--text-primary)]',
};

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
      <dt className="text-[length:var(--text-caption)] font-normal text-[var(--text-primary)] opacity-75">
        {nhan}
      </dt>
      <dd
        className={cn(
          'mt-1 text-[length:var(--text-body)] font-semibold leading-snug text-[var(--text-primary)] tabular-nums [overflow-wrap:anywhere]',
          mono && 'font-mono',
        )}
      >
        {giaTri}
      </dd>
    </div>
  );
}

function MocThoiGian({ iso, className }: { iso: string | Date | null | undefined; className?: string }) {
  const gio = dinhDangGio(iso);
  const ngay = dinhDangNgay(iso);
  if (gio === '—' || ngay === '—') {
    return <span className={className}>—</span>;
  }
  return (
    <span className={cn('inline-flex flex-wrap items-center gap-x-2 tabular-nums', className)}>
      <span className="font-medium text-[var(--text-primary)]">{gio}</span>
      <span aria-hidden="true" className="text-[var(--text-primary)] opacity-35">
        │
      </span>
      <span className="text-[var(--text-primary)] opacity-75">{ngay}</span>
    </span>
  );
}

const MayTinhChiTietTabs = memo(function MayTinhChiTietTabs({
  m,
  hangVaModel,
  hanBaoHanhInfo,
  cpuThongSo,
}: {
  m: MayTinhChiTiet;
  hangVaModel: string;
  hanBaoHanhInfo: ReturnType<typeof tinhTrangThaiBaoHanh>;
  cpuThongSo: string;
}) {
  const [tabHienTai, setTabHienTai] = useState<string>('tong-quan');

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (laPhimTatBiChan(e)) return;
      if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
      if (dangNhapLieu(e.target) || coOverlayDangMo()) return;
      if (e.key >= '1' && e.key <= '7') {
        const nextTab = TAB_HO_SO_MAY_TINH[Number(e.key) - 1];
        if (nextTab) {
          e.preventDefault();
          setTabHienTai(nextTab);
          if (document.activeElement?.getAttribute('role') === 'tab') {
            window.requestAnimationFrame(() => {
              const targetTab = document.querySelector<HTMLElement>(
                `[role="tab"][data-tab-value="${nextTab}"]`,
              );
              targetTab?.focus({ preventScroll: true });
            });
          }
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <Tabs keepVisited value={tabHienTai} onValueChange={setTabHienTai}>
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
          <div className={cn(LOP_THE_HO_SO, 'lg:col-span-2')}>
            <div className="space-y-5">
              <h2 className="text-[length:var(--text-section-title)] font-semibold text-[var(--text-primary)]">
                Thông tin định danh & quản lý
              </h2>

              <dl className="grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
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

          <div className={LOP_THE_HO_SO}>
            <div className="space-y-4">
              <h2 className="text-[length:var(--text-section-title)] font-semibold text-[var(--text-primary)]">
                Lịch sử trạng thái
              </h2>
              {m.lichSuTrangThai.length === 0 ? (
                <p className="text-[length:var(--text-label)] text-[var(--text-primary)] opacity-75">
                  Chưa có biến động trạng thái.
                </p>
              ) : (
                <ol className="space-y-4">
                  {m.lichSuTrangThai.map((ls) => {
                    const dotClass =
                      DOT_LICH_SU_TRANG_THAI[ls.trangThaiSau] ?? 'bg-[var(--apple-gray-1)]';
                    const textClass =
                      CHU_LICH_SU_TRANG_THAI[ls.trangThaiSau] ?? 'text-[var(--text-primary)]';
                    return (
                      <li key={ls.id} className="flex gap-3.5">
                        <div className="flex flex-col items-center pt-1.5" aria-hidden="true">
                          <span className={cn('h-2.5 w-2.5 shrink-0 rounded-full', dotClass)} />
                          <span className="mt-1.5 min-h-[28px] w-[1.5px] flex-1 rounded-full bg-[var(--border-strong)] opacity-45" />
                        </div>
                        <div className="min-w-0 flex-1 space-y-1 pb-1">
                          <p className="text-[length:var(--text-label)] leading-snug">
                            <MocThoiGian iso={ls.thoiGian} />
                          </p>
                          <p
                            className={cn(
                              'text-[length:var(--text-body)] font-semibold leading-snug',
                              textClass,
                            )}
                          >
                            {ls.trangThaiTruoc
                              ? `${NHAN_TRANG_THAI_TAI_SAN[ls.trangThaiTruoc]} → ${NHAN_TRANG_THAI_TAI_SAN[ls.trangThaiSau]}`
                              : NHAN_TRANG_THAI_TAI_SAN[ls.trangThaiSau]}
                          </p>
                          {ls.lyDo ? (
                            <p className="text-[length:var(--text-label)] leading-relaxed text-[var(--text-primary)] opacity-80 [overflow-wrap:anywhere]">
                              {ls.lyDo}
                            </p>
                          ) : null}
                        </div>
                      </li>
                    );
                  })}
                </ol>
              )}
            </div>
          </div>
        </div>
      </TabsContent>

      <TabsContent value="phan-cung">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className={LOP_THE_HO_SO}>
            <div className="space-y-5">
              <h2 className="text-[length:var(--text-section-title)] font-semibold text-[var(--text-primary)]">
                Bộ xử lý & bo mạch
              </h2>
              <dl className="grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-2">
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
                          m.cauHinh.soKheRam ? ` │ ${dinhDangSo(m.cauHinh.soKheRam)} khe` : ''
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

          <div className={LOP_THE_HO_SO}>
            <div className="space-y-4">
              <h2 className="text-[length:var(--text-section-title)] font-semibold text-[var(--text-primary)]">
                Danh sách ổ cứng
              </h2>
              {m.oCung.length === 0 ? (
                <p className="text-[length:var(--text-label)] text-[var(--text-primary)] opacity-75">
                  Chưa ghi nhận ổ cứng.
                </p>
              ) : (
                <div className="divide-y divide-[var(--border)]">
                  {m.oCung.map((o, i) => (
                    <div
                      key={o.id ?? i}
                      className="flex flex-wrap items-center justify-between gap-2 py-3 first:pt-0 last:pb-0"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="text-[length:var(--text-body)] font-semibold text-[var(--text-primary)] [overflow-wrap:anywhere]">
                          {o.tenOCung}
                        </p>
                        <p className="mt-0.5 text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-75 [overflow-wrap:anywhere]">
                          {o.loaiOCung}
                        </p>
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="text-[length:var(--text-body)] font-semibold tabular-nums text-[var(--text-primary)]">
                          {dinhDangSo(o.dungLuongGb)} GB
                        </p>
                        <p className="mt-0.5 text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-75 [overflow-wrap:anywhere]">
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
        <div className={LOP_THE_HO_SO}>
          <div className="space-y-5">
            <h2 className="text-[length:var(--text-section-title)] font-semibold text-[var(--text-primary)]">
              Hệ điều hành & bảo mật
            </h2>
            <dl className="grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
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
                        m.cauHinh.phienBanAntivirus ? ` │ Phiên bản ${m.cauHinh.phienBanAntivirus}` : ''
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
        <div className={LOP_THE_HO_SO}>
          <div className="space-y-4">
            <h2 className="text-[length:var(--text-section-title)] font-semibold text-[var(--text-primary)]">
              Card mạng & địa chỉ IP
            </h2>
            {m.cardMang.length === 0 ? (
              <p className="text-[length:var(--text-label)] text-[var(--text-primary)] opacity-75">
                Chưa có thông tin card mạng.
              </p>
            ) : (
              <div className="divide-y divide-[var(--border)]">
                {m.cardMang.map((c, i) => (
                  <div
                    key={c.id ?? i}
                    className="grid grid-cols-1 gap-4 py-3.5 first:pt-0 last:pb-0 sm:grid-cols-2 lg:grid-cols-4"
                  >
                    <div className="min-w-0">
                      <p className="text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-75">
                        Card mạng
                      </p>
                      <p className="mt-1 text-[length:var(--text-body)] font-semibold text-[var(--text-primary)] [overflow-wrap:anywhere]">
                        {c.tenAdapter}
                        {c.laCardChinh ? (
                          <span className="ml-1.5 inline-flex whitespace-nowrap rounded-full bg-[var(--primary-soft)] px-2 py-0.5 text-[length:var(--text-caption)] font-medium text-[var(--primary)]">
                            Card chính
                          </span>
                        ) : null}
                      </p>
                    </div>
                    <div className="min-w-0">
                      <p className="text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-75">
                        Địa chỉ IP
                      </p>
                      <p
                        className={cn(
                          'mt-1 text-[length:var(--text-body)] font-semibold text-[var(--text-primary)] [overflow-wrap:anywhere]',
                          c.diaChiIp && 'font-mono',
                        )}
                      >
                        {c.diaChiIp ?? 'Tự động (DHCP)'}
                      </p>
                    </div>
                    <div className="min-w-0">
                      <p className="text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-75">
                        Địa chỉ MAC
                      </p>
                      <p className="mt-1 font-mono text-[length:var(--text-body)] font-semibold text-[var(--text-primary)] [overflow-wrap:anywhere]">
                        {c.diaChiMac ?? '—'}
                      </p>
                    </div>
                    <div className="min-w-0">
                      <p className="text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-75">
                        VLAN / Cổng mạng (Gateway)
                      </p>
                      <p className="mt-1 text-[length:var(--text-body)] font-semibold tabular-nums text-[var(--text-primary)] [overflow-wrap:anywhere]">
                        {[
                          c.vlan ? c.vlan.replace(/\s*\|\s*/g, ' │ ') : null,
                          c.gateway ? `Gateway: ${c.gateway}` : null,
                        ]
                          .filter(Boolean)
                          .join(' │ ') || '—'}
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
        <div className={LOP_THE_HO_SO}>
          <div className="space-y-4">
            <h2 className="text-[length:var(--text-section-title)] font-semibold text-[var(--text-primary)]">
              Thiết bị ngoại vi
            </h2>
            {m.thietBiNgoaiVi.length === 0 ? (
              <p className="text-[length:var(--text-label)] text-[var(--text-primary)] opacity-75">
                Chưa ghi nhận thiết bị ngoại vi đính kèm.
              </p>
            ) : (
              <div className="divide-y divide-[var(--border)]">
                {m.thietBiNgoaiVi.map((tb, i) => (
                  <div
                    key={tb.id ?? i}
                    className="flex flex-wrap items-center justify-between gap-2 py-3 first:pt-0 last:pb-0"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-[length:var(--text-body)] font-semibold text-[var(--text-primary)] [overflow-wrap:anywhere]">
                        {tb.tenThietBi}
                      </p>
                      <p className="mt-0.5 text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-75 [overflow-wrap:anywhere]">
                        {tb.loaiThietBi}
                        {tb.hangSanXuat ? ` │ ${tb.hangSanXuat}` : ''}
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
        <div className={LOP_THE_HO_SO}>
          <div className="space-y-4">
            <h2 className="text-[length:var(--text-section-title)] font-semibold text-[var(--text-primary)]">
              Hợp đồng bảo hành
            </h2>
            {m.baoHanh.length === 0 ? (
              <p className="text-[length:var(--text-label)] text-[var(--text-primary)] opacity-75">
                Chưa có thông tin hợp đồng bảo hành.
              </p>
            ) : (
              <div className="divide-y divide-[var(--border)]">
                {m.baoHanh.map((bh) => {
                  const trangThaiBh = tinhTrangThaiBaoHanh(bh.ngayKetThuc);
                  const khoangNgay =
                    bh.ngayBatDau || bh.ngayKetThuc
                      ? `${dinhDangNgay(bh.ngayBatDau)} → ${dinhDangNgay(bh.ngayKetThuc)}`
                      : '—';
                  return (
                    <div
                      key={bh.id}
                      className="flex flex-wrap items-center justify-between gap-2 py-3 first:pt-0 last:pb-0"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="text-[length:var(--text-body)] font-semibold text-[var(--text-primary)] [overflow-wrap:anywhere]">
                          Hợp đồng:{' '}
                          <span className="font-mono font-semibold">
                            {bh.soHopDong ?? '—'}
                          </span>
                        </p>
                        <p className="mt-0.5 text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-75 [overflow-wrap:anywhere]">
                          {lamSachTenNhaCungCap(bh.nhaCungCap)}
                        </p>
                      </div>
                      <div className="flex shrink-0 flex-wrap items-center gap-2">
                        <span className="whitespace-nowrap text-[length:var(--text-body)] font-semibold tabular-nums text-[var(--text-primary)]">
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
        <div className={LOP_THE_HO_SO}>
          <div className="space-y-4">
            <h2 className="text-[length:var(--text-section-title)] font-semibold text-[var(--text-primary)]">
              Nhật ký thao tác gần đây
            </h2>
            {m.nhatKyGanDay.length === 0 ? (
              <p className="text-[length:var(--text-label)] text-[var(--text-primary)] opacity-75">
                Chưa có nhật ký thao tác gần đây.
              </p>
            ) : (
              <div className="divide-y divide-[var(--border)]">
                {m.nhatKyGanDay.map((nk) => (
                  <div
                    key={nk.id}
                    className="flex flex-wrap items-center justify-between gap-2 py-3 first:pt-0 last:pb-0"
                  >
                    <span className="min-w-0 text-[length:var(--text-body)] text-[var(--text-primary)] [overflow-wrap:anywhere]">
                      <strong className="font-semibold">
                        {layNhanHanhDongNhatKy(nk.hanhDong)}
                      </strong>
                      {nk.tenNguoiThucHien ? (
                        <span className="opacity-75">
                          {` │ Thực hiện bởi ${chuanHoaTenNguoiDung(nk.tenNguoiThucHien)}`}
                        </span>
                      ) : null}
                    </span>
                    <span className="shrink-0 text-[length:var(--text-caption)]">
                      <MocThoiGian iso={nk.ngayTao} />
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </TabsContent>
    </Tabs>
  );
});

function ChiTietMayTinhNoiDung() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { nguoiDung, coQuyen } = useNguoiDungHienTai();
  const [moSua, setMoSua] = useState(false);
  const [moQr, setMoQr] = useState(false);
  const [daSaoChepMa, setDaSaoChepMa] = useState(false);

  const saoChepMaTaiSan = async (ma: string) => {
    try {
      await navigator.clipboard.writeText(ma);
      setDaSaoChepMa(true);
      toast.success(`Đã sao chép mã ${ma}.`);
      window.setTimeout(() => setDaSaoChepMa(false), 1600);
    } catch {
      toast.error('Không thể sao chép mã tài sản. Vui lòng thử lại.');
    }
  };

  const coQuyenSua = coQuyen(MA_QUYEN.MAY_TINH_CAP_NHAT);
  const coQuyenXuatQr = coQuyen(MA_QUYEN.TAI_SAN_XUAT_DU_LIEU);
  const coQuyenXemKhoa = coQuyen(MA_QUYEN.KHOA_PHONG_XEM);
  const coQuyenXem3D = coQuyen(MA_QUYEN.TONG_QUAN_XEM) && coQuyenXemKhoa;

  const detailQuery = useQuery<MayTinhChiTiet>({
    queryKey: ['may-tinh', 'detail', params.id],
    queryFn: () => goiApi<MayTinhChiTiet>(`/may-tinh/${params.id}`, { boQuaHopThoai403: true }),
    placeholderData: keepPreviousData,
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
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [coQuyenSua, coQuyenXuatQr, detailQuery.data, router]);

  const khoaPhongQuery = useQuery<KhoaPhongNode[]>({
    queryKey: ['khoa-phong', 'list'],
    queryFn: () => goiApi<KhoaPhongNode[]>('/khoa-phong'),
    placeholderData: keepPreviousData,
    staleTime: 60_000,
    enabled: coQuyenSua && coQuyenXemKhoa,
  });

  if (detailQuery.isLoading) {
    return (
      <div
        aria-busy="true"
        aria-label="Đang tải hồ sơ máy tính"
        className="mac-skeleton-delayed space-y-4"
      >
        {/* Thanh điều hướng phụ khớp breadcrumb + thời gian cập nhật (Desktop) */}
        <div className="hidden items-center justify-between gap-2 md:flex">
          <div className="flex items-center gap-2">
            <Skeleton className="h-8 w-8 rounded-full" />
            <Skeleton className="h-4 w-36 rounded-[var(--radius-4)]" />
          </div>
          <Skeleton className="h-3.5 w-40 rounded-[var(--radius-4)]" />
        </div>

        {/* Hero Mobile (< 768px) khớp thẻ .tg-list-card thật */}
        <div className="tg-list-card p-4 md:hidden">
          <div className="flex items-center gap-3">
            <Skeleton className="h-11 w-11 shrink-0 rounded-[var(--radius-8)]" />
            <div className="min-w-0 flex-1 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <Skeleton className="h-5 w-40 rounded-[var(--radius-4)]" />
                <Skeleton className="h-5 w-20 shrink-0 rounded-full" />
              </div>
              <Skeleton className="h-3.5 w-32 rounded-[var(--radius-4)]" />
            </div>
          </div>
          <div className="mt-3.5 space-y-2 border-t border-[var(--tg-mobile-hairline)] pt-3">
            <Skeleton className="h-4 w-48 rounded-[var(--radius-4)]" />
            <Skeleton className="h-4 w-56 rounded-[var(--radius-4)]" />
            <Skeleton className="h-4 w-44 rounded-[var(--radius-4)]" />
          </div>
        </div>

        {/* Hero Desktop/Tablet (>= 768px) khớp tiêu đề + cụm nút hành động phải */}
        <div className="hidden flex-col justify-between gap-4 pb-1 pt-0.5 md:flex xl:flex-row xl:items-center">
          <div className="flex min-w-0 items-start gap-4">
            <Skeleton className="mt-0.5 h-[52px] w-[52px] shrink-0 rounded-[var(--radius-8)]" />
            <div className="min-w-0 flex-1 space-y-2">
              <div className="flex flex-wrap items-center gap-2.5">
                <Skeleton className="h-7 w-60 max-w-full rounded-[var(--radius-6)]" />
                <Skeleton className="h-6 w-24 rounded-full" />
              </div>
              <Skeleton className="h-4 w-44 rounded-[var(--radius-4)]" />
              <Skeleton className="h-4 w-80 max-w-full rounded-[var(--radius-4)]" />
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <Skeleton className="h-9 w-28 rounded-full" />
            <Skeleton className="h-9 w-28 rounded-full" />
            <Skeleton className="h-9 w-28 rounded-full" />
          </div>
        </div>

        {/* Dải 6 thông số nhanh khớp 1:1 thanh kẻ ngang trên/dưới chia 6 cột (xl) / 3×2 (sm) */}
        <div className="rounded-[var(--radius-mobile-card)] bg-[var(--tg-mobile-card)] p-4 shadow-[var(--tg-card-shadow)] md:rounded-none md:border-y md:border-[var(--border)] md:bg-transparent md:px-0 md:py-4 md:shadow-none">
          <div className="grid grid-cols-2 gap-x-4 gap-y-3.5 sm:grid-cols-3 sm:gap-x-6 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,0.85fr)_minmax(0,1.25fr)_minmax(0,0.9fr)_minmax(0,1.1fr)_minmax(0,1.05fr)] xl:gap-x-0 xl:gap-y-0">
            {[82, 54, 74, 68, 62, 70].map((w, idx) => (
              <div
                key={idx}
                className={cn(
                  'relative min-w-0 space-y-1.5',
                  idx === 0
                    ? 'xl:pr-5'
                    : 'xl:px-5 xl:before:absolute xl:before:bottom-0.5 xl:before:left-0 xl:before:top-0.5 xl:before:w-px xl:before:bg-[var(--border)]',
                )}
              >
                <Skeleton className="h-3.5 w-16 rounded-[var(--radius-4)]" />
                <Skeleton className="h-4 rounded-[var(--radius-4)]" style={{ width: `${w}%` }} />
              </div>
            ))}
          </div>
        </div>

        {/* Thanh 7 tab viên thuốc */}
        <Skeleton className="h-[var(--control-h-toolbar)] w-full max-w-[680px] rounded-full" />

        {/* Khung thẻ hồ sơ full-width (LOP_THE_HO_SO) khớp 1:1 bố cục lưới 3 cột */}
        <div className={LOP_THE_HO_SO}>
          <div className="space-y-4">
            <Skeleton className="h-5 w-52 rounded-[var(--radius-4)]" />
            <div className="grid grid-cols-1 gap-x-8 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
              {[76, 64, 82, 58, 70, 62, 74, 54, 68].map((w, idx) => (
                <div key={idx} className="space-y-1.5">
                  <Skeleton className="h-3.5 w-24 rounded-[var(--radius-4)]" />
                  <Skeleton className="h-4 rounded-[var(--radius-4)]" style={{ width: `${w}%` }} />
                </div>
              ))}
            </div>
          </div>
        </div>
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

  const oCungTomTatHienThi = chuanHoaDonViDungLuong(m.tomTatOCung) ?? '—';

  const hangVaModel = [m.hangSanXuat, m.model].filter(Boolean).join(' ') || '—';

  const hanBaoHanhInfo = tinhTrangThaiBaoHanh(m.hanBaoHanh);
  const cpuThongSo = (() => {
    if (!m.cauHinh?.cpu) return '—';
    const chiTiet: string[] = [];
    if (m.cauHinh.soNhan != null) chiTiet.push(`${dinhDangSo(m.cauHinh.soNhan)} nhân`);
    if (m.cauHinh.soLuong != null) chiTiet.push(`${dinhDangSo(m.cauHinh.soLuong)} luồng`);
    return chiTiet.length > 0 ? `${m.cauHinh.cpu} │ ${chiTiet.join(', ')}` : m.cauHinh.cpu;
  })();

  return (
    <div className={cn('space-y-4', canRevealSauTaiLanh && 'mac-content-reveal')}>
      {/* Mobile (< 1024px): Gom toàn bộ nút hành động lên 1 viên thuốc góc trên phải [✎ Sửa | ⋮ Khác] chuẩn Telegram */}
      <MobileTopPillActions>
        {coQuyenSua ? (
          <MobileTopPillButton
            ariaLabel="Chỉnh sửa hồ sơ máy tính"
            onClick={() => setMoSua(true)}
          >
            <Edit className="h-[18px] w-[18px]" aria-hidden="true" />
          </MobileTopPillButton>
        ) : null}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <MobileTopPillButton ariaLabel="Thao tác khác">
              <MoreVertical className="h-[19px] w-[19px]" aria-hidden="true" />
            </MobileTopPillButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" sideOffset={8}>
            {coQuyenXuatQr ? (
              <DropdownMenuItem onSelect={() => setMoQr(true)}>
                <QrCode className="h-4 w-4 shrink-0" aria-hidden="true" />
                In tem QR
              </DropdownMenuItem>
            ) : null}
            {coQuyenXem3D ? (
              <DropdownMenuItem
                onSelect={() =>
                  router.push(
                    `/tong-quan?cheDo=mo-hinh-3d&khoa=${m.khoaPhongId}${m.phongLamViecId ? `&phong=${m.phongLamViecId}` : ''}&may=${m.id}`,
                  )
                }
              >
                <Cube3D className="h-4 w-4 shrink-0" aria-hidden="true" />
                Xem trên mô hình 3D
              </DropdownMenuItem>
            ) : null}
            <DropdownMenuItem onSelect={() => void saoChepMaTaiSan(m.maTaiSan)}>
              {daSaoChepMa ? (
                <Check className="h-4 w-4 shrink-0 text-[var(--success)]" aria-hidden="true" />
              ) : (
                <Copy className="h-4 w-4 shrink-0" aria-hidden="true" />
              )}
              {daSaoChepMa ? 'Đã sao chép mã' : 'Sao chép mã tài sản'}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </MobileTopPillActions>

      {/* Thanh điều hướng quay lại & mốc cập nhật — chỉ Desktop >= 1024px (Mobile đã có < nổi ở Top Chrome & mốc cập nhật gọn trong thẻ) */}
      <div className="hidden flex-wrap items-center justify-between gap-2.5 lg:flex">
        <div className="khong-in">
          <BackLink quayLaiThongMinh href="/may-tinh" nhan={TEN_TRANG.MAY_TINH} />
        </div>
        <span className="inline-flex items-center gap-x-1.5 text-[length:var(--text-caption)] tabular-nums text-[var(--text-primary)]">
          <span className="opacity-75">Cập nhật</span>
          <MocThoiGian iso={m.ngayCapNhat} />
        </span>
      </div>

      {/* Hero hồ sơ Mobile (< 768px) tinh gọn chuẩn Telegram — đồng bộ thẻ hồ sơ ngăn trượt */}
      <section className="khong-in md:hidden">
        <div className="tg-list-card p-4">
          <div className="flex items-center gap-3">
            <ComputerStatusIcon trangThai={m.trangThai} className="h-11 w-11" ariaHidden />
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-2">
                <h1 className="min-w-0 text-[length:var(--text-section-title)] font-semibold leading-snug tracking-tight text-[var(--text-primary)] [overflow-wrap:anywhere]">
                  {tenMayHienThi}
                </h1>
                <StatusBadge trangThai={m.trangThai} className="mt-0.5 shrink-0" />
              </div>
              <p className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[length:var(--text-caption)] leading-snug text-[var(--text-primary)] opacity-75">
                <span className="whitespace-nowrap font-mono font-medium">{m.maTaiSan}</span>
                {m.hostname ? (
                  <span className="inline-flex min-w-0 items-center gap-1.5">
                    <span aria-hidden="true" className="opacity-45">
                      │
                    </span>
                    <span className="truncate font-mono">{m.hostname}</span>
                  </span>
                ) : null}
              </p>
            </div>
          </div>

          <div className="mt-3.5 space-y-2 border-t border-[var(--tg-mobile-hairline)] pt-3 text-[length:var(--text-label)] text-[var(--text-primary)]">
            <div className="flex items-start gap-2.5">
              <IconKhoaPhong
                tenKhoaPhong={m.tenKhoaPhong}
                size={18}
                className="mt-0.5"
                fallbackClassName="opacity-75"
              />
              <span className="min-w-0 leading-snug [overflow-wrap:anywhere]">{tenKhoaHienThi}</span>
            </div>
            {tangHienThi || phongHienThi ? (
              <div className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 opacity-75" aria-hidden="true" />
                <span className="inline-flex min-w-0 flex-wrap items-center gap-1 leading-snug">
                  {tangHienThi ? <span>{tangHienThi}</span> : null}
                  {tangHienThi && phongHienThi ? (
                    <ChevronRight className="h-3.5 w-3.5 shrink-0 opacity-55" aria-hidden="true" />
                  ) : null}
                  {phongHienThi ? <span>{phongHienThi}</span> : null}
                </span>
              </div>
            ) : null}
            {hienThiNguoiSuDung ? (
              <div className="flex items-start gap-2.5 font-medium">
                <UserCheck className="mt-0.5 h-4 w-4 shrink-0 opacity-75" aria-hidden="true" />
                <span className="min-w-0 leading-snug [overflow-wrap:anywhere]">
                  {hienThiNguoiSuDung}
                </span>
              </div>
            ) : null}
            <div className="flex items-start gap-2.5">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 opacity-75" aria-hidden="true" />
              <span className="inline-flex flex-wrap items-center gap-x-1.5 leading-snug tabular-nums">
                <span>Cập nhật</span>
                <MocThoiGian iso={m.ngayCapNhat} />
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Phần đầu hồ sơ máy tính (Desktop, Tablet & Bản in A4) */}
      <section className="khoi-tranh-cat-in hidden pb-1 pt-0.5 md:block print:block">
        <div className="flex flex-col justify-between gap-4 xl:flex-row xl:items-center">
          <div className="flex min-w-0 items-start gap-4">
            <ComputerStatusIcon
              trangThai={m.trangThai}
              className="mt-0.5 h-[52px] w-[52px]"
              ariaHidden
            />
            <div className="min-w-0 space-y-1.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-[length:var(--text-page-title)] font-semibold leading-tight tracking-tight text-[var(--text-primary)] [overflow-wrap:anywhere]">
                  {tenMayHienThi}
                </h1>
                <StatusBadge trangThai={m.trangThai} />
              </div>

              <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[length:var(--text-label)] leading-snug text-[var(--text-primary)] opacity-75">
                <span className="whitespace-nowrap font-mono font-medium">{m.maTaiSan}</span>
                {m.hostname ? (
                  <span className="inline-flex min-w-0 items-center gap-2">
                    <span aria-hidden="true" className="opacity-45">
                      │
                    </span>
                    <span
                      title={`Tên mạng (Hostname): ${m.hostname}`}
                      className="font-mono [overflow-wrap:anywhere]"
                    >
                      {m.hostname}
                    </span>
                  </span>
                ) : null}
              </p>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 pt-0.5 text-[length:var(--text-label)] text-[var(--text-primary)] opacity-80">
                <span className="inline-flex min-w-0 items-center gap-1.5">
                  <IconKhoaPhong
                    tenKhoaPhong={m.tenKhoaPhong}
                    size={18}
                    fallbackClassName="opacity-75"
                  />
                  <span className="min-w-0 [overflow-wrap:anywhere]">{tenKhoaHienThi}</span>
                </span>
                {tangHienThi || phongHienThi ? (
                  <>
                    <span aria-hidden="true" className="opacity-35">
                      │
                    </span>
                    <span className="inline-flex min-w-0 flex-wrap items-center gap-1">
                      <MapPin className="mr-0.5 h-4 w-4 shrink-0 opacity-75" aria-hidden="true" />
                      {tangHienThi ? (
                        <span className="min-w-0 [overflow-wrap:anywhere]">{tangHienThi}</span>
                      ) : null}
                      {tangHienThi && phongHienThi ? (
                        <ChevronRight className="h-3.5 w-3.5 shrink-0 opacity-55" aria-hidden="true" />
                      ) : null}
                      {phongHienThi ? (
                        <span className="min-w-0 [overflow-wrap:anywhere]">{phongHienThi}</span>
                      ) : null}
                    </span>
                  </>
                ) : null}
                {hienThiNguoiSuDung ? (
                  <>
                    <span aria-hidden="true" className="opacity-35">
                      │
                    </span>
                    <span className="inline-flex min-w-0 items-center gap-1.5 font-medium">
                      <UserCheck className="h-4 w-4 shrink-0 opacity-75" aria-hidden="true" />
                      <span className="min-w-0 [overflow-wrap:anywhere]">{hienThiNguoiSuDung}</span>
                    </span>
                  </>
                ) : null}
              </div>
            </div>
          </div>

          <div className="khong-in flex shrink-0 flex-wrap items-center gap-1.5">
            <ChucNangTheoQuyen
              quyen={[MA_QUYEN.TONG_QUAN_XEM, MA_QUYEN.KHOA_PHONG_XEM]}
              tenChucNang="Xem vị trí máy tính trên mô hình 3D"
              nhanKhiKhoa="Xem trên 3D"
            >
              <Button asChild variant="outline" size="sm" className="px-3">
                <Link
                  href={`/tong-quan?cheDo=mo-hinh-3d&khoa=${m.khoaPhongId}${m.phongLamViecId ? `&phong=${m.phongLamViecId}` : ''}&may=${m.id}`}
                >
                  <Cube3D className="h-4 w-4" /> Xem trên 3D
                </Link>
              </Button>
            </ChucNangTheoQuyen>
            <span
              aria-hidden="true"
              className="mx-0.5 hidden h-5 w-px bg-[var(--border-strong)] opacity-60 sm:inline-block"
            />
            <ChucNangTheoQuyen
              quyen={MA_QUYEN.TAI_SAN_XUAT_DU_LIEU}
              tenChucNang="In tem mã QR máy tính"
              nhanKhiKhoa="In tem QR"
            >
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="px-3"
                onClick={() => setMoQr(true)}
              >
                <QrCode className="h-4 w-4" /> In tem QR
              </Button>
            </ChucNangTheoQuyen>
            <span
              aria-hidden="true"
              className="mx-1 hidden h-5 w-px bg-[var(--border-strong)] opacity-60 sm:inline-block"
            />
            <ChucNangTheoQuyen
              quyen={MA_QUYEN.MAY_TINH_CAP_NHAT}
              tenChucNang="Chỉnh sửa hồ sơ máy tính"
              nhanKhiKhoa="Chỉnh sửa"
            >
              <Button type="button" size="sm" className="px-4" onClick={() => setMoSua(true)}>
                <Edit className="h-4 w-4" /> Chỉnh sửa
              </Button>
            </ChucNangTheoQuyen>
          </div>
        </div>
      </section>

      {/* Dải 6 thông số nhanh: thanh kẻ mảnh trên/dưới chia 6 cột từ xl (>= 1280px), 3×2 trên Tablet/Laptop nhỏ & thẻ gộp trắng bo 22px trên Mobile */}
      <section className="khoi-tranh-cat-in rounded-[var(--radius-mobile-card)] bg-[var(--tg-mobile-card)] p-4 shadow-[var(--tg-card-shadow)] md:rounded-none md:border-y md:border-[var(--border)] md:bg-transparent md:px-0 md:py-4 md:shadow-none">
        <dl className="grid grid-cols-2 gap-x-4 gap-y-3.5 sm:grid-cols-3 sm:gap-x-6 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,0.85fr)_minmax(0,1.25fr)_minmax(0,0.9fr)_minmax(0,1.1fr)_minmax(0,1.05fr)] xl:gap-x-0 xl:gap-y-0">
          <div className="min-w-0 xl:pr-5">
            <dt className="text-[length:var(--text-caption)] font-normal text-[var(--text-primary)] opacity-75">
              CPU
            </dt>
            <dd
              title={m.cauHinh?.cpu ?? undefined}
              className="mt-1 text-[length:var(--text-body)] font-semibold leading-snug text-[var(--text-primary)] [overflow-wrap:anywhere] md:truncate"
            >
              {m.cauHinh?.cpu ?? '—'}
            </dd>
          </div>

          <div className="relative min-w-0 xl:px-5 xl:before:absolute xl:before:bottom-0.5 xl:before:left-0 xl:before:top-0.5 xl:before:w-px xl:before:bg-[var(--border)]">
            <dt className="text-[length:var(--text-caption)] font-normal text-[var(--text-primary)] opacity-75">
              RAM
            </dt>
            <dd
              title={ramHienThi}
              className="mt-1 truncate text-[length:var(--text-body)] font-semibold tabular-nums text-[var(--text-primary)]"
            >
              {ramHienThi}
            </dd>
          </div>

          <div className="relative min-w-0 xl:px-5 xl:before:absolute xl:before:bottom-0.5 xl:before:left-0 xl:before:top-0.5 xl:before:w-px xl:before:bg-[var(--border)]">
            <dt className="text-[length:var(--text-caption)] font-normal text-[var(--text-primary)] opacity-75">
              Ổ cứng
            </dt>
            <dd
              title={oCungTomTatHienThi !== '—' ? oCungTomTatHienThi : undefined}
              className="mt-1 text-[length:var(--text-body)] font-semibold leading-snug tabular-nums text-[var(--text-primary)] [overflow-wrap:anywhere] md:truncate"
            >
              {oCungTomTatHienThi}
            </dd>
          </div>

          <div className="relative min-w-0 xl:px-5 xl:before:absolute xl:before:bottom-0.5 xl:before:left-0 xl:before:top-0.5 xl:before:w-px xl:before:bg-[var(--border)]">
            <dt className="text-[length:var(--text-caption)] font-normal text-[var(--text-primary)] opacity-75">
              Hệ điều hành
            </dt>
            <dd
              title={m.cauHinh?.heDieuHanh ?? undefined}
              className="mt-1 truncate text-[length:var(--text-body)] font-semibold text-[var(--text-primary)]"
            >
              {m.cauHinh?.heDieuHanh ?? '—'}
            </dd>
          </div>

          <div className="relative min-w-0 xl:px-5 xl:before:absolute xl:before:bottom-0.5 xl:before:left-0 xl:before:top-0.5 xl:before:w-px xl:before:bg-[var(--border)]">
            <dt className="text-[length:var(--text-caption)] font-normal text-[var(--text-primary)] opacity-75">
              Địa chỉ IP
            </dt>
            <dd
              title={m.ipChinh ?? 'Tự động (DHCP)'}
              className={cn(
                'mt-1 truncate text-[length:var(--text-body)] font-semibold text-[var(--text-primary)]',
                m.ipChinh && 'font-mono',
              )}
            >
              {m.ipChinh ?? 'Tự động (DHCP)'}
            </dd>
          </div>

          <div className="relative min-w-0 xl:pl-5 xl:before:absolute xl:before:bottom-0.5 xl:before:left-0 xl:before:top-0.5 xl:before:w-px xl:before:bg-[var(--border)]">
            <dt className="text-[length:var(--text-caption)] font-normal text-[var(--text-primary)] opacity-75">
              Đánh giá cấu hình
            </dt>
            <dd
              title={m.canNangCap ? 'Cần nâng cấp' : 'Đạt chuẩn'}
              className={cn(
                'mt-1 flex items-center gap-1.5 text-[length:var(--text-body)] font-semibold',
                m.canNangCap ? 'text-[var(--warning)]' : 'text-[var(--text-primary)]',
              )}
            >
              {m.canNangCap ? (
                <AlertTriangle className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
              ) : (
                <CheckCircle2
                  className="h-4 w-4 shrink-0 text-[var(--primary)]"
                  strokeWidth={2}
                  aria-hidden="true"
                />
              )}
              <span className="truncate">{m.canNangCap ? 'Cần nâng cấp' : 'Đạt chuẩn'}</span>
            </dd>
          </div>
        </dl>
      </section>

      <MayTinhChiTietTabs
        key={m.id}
        m={m}
        hangVaModel={hangVaModel}
        hanBaoHanhInfo={hanBaoHanhInfo}
        cpuThongSo={cpuThongSo}
      />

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

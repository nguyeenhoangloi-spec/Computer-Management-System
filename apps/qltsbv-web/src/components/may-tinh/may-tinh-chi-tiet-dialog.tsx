'use client';

import {
  MA_QUYEN,
  NHAN_TRANG_THAI_TAI_SAN,
  type KhoaPhongNode,
  type MayTinhChiTiet,
} from '@qltsbv/types';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import {
  memo,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from 'react';
import {
  ArrowLeft,
  ChevronRight,
  Cpu,
  Cube3D,
  Edit,
  HardDrive,
  History,
  Hospital,
  MapPin,
  Maximize2,
  Monitor,
  Network,
  Peripherals,
  QrCode,
  ShieldCheck,
  UserCheck,
  X,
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
import { cuonMuotDongBoTab, huyCuonMuotDongBoTab } from '@/components/ui/tab-transition-stage';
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
import {
  NHAN_LOAI_MAY_TINH_HIEN_THI,
  chuanHoaTenNguoiDung,
  layNhanHanhDongNhatKy,
  tinhTrangThaiBaoHanh,
} from '@/lib/thuat-ngu';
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
      <dt className="text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-70">{nhan}</dt>
      <dd
        className={cn(
          'mt-0.5 text-[length:var(--text-label)] font-medium leading-snug text-[var(--text-primary)] tabular-nums [overflow-wrap:anywhere]',
          mono && 'font-mono text-[length:var(--text-label)]',
        )}
      >
        {giaTri}
      </dd>
    </div>
  );
}

function NhomTheChiTiet({
  icon,
  tieuDe,
  coMuc,
  noiDungRong,
  children,
}: {
  icon: ReactNode;
  tieuDe: string;
  coMuc: boolean;
  noiDungRong?: string;
  children?: ReactNode;
}) {
  return (
    <section className="space-y-[3px]">
      <div
        className={cn(
          'bg-[var(--right-sheet-card-bg)] px-4 shadow-[var(--right-sheet-card-shadow)]',
          coMuc ? 'rounded-t-[18px] rounded-b-[4px] py-3' : 'rounded-[18px] py-3.5',
        )}
      >
        <div className="flex items-center gap-2 text-sm font-medium text-[var(--text-primary)]">
          {icon}
          <span>{tieuDe}</span>
        </div>
        {!coMuc && noiDungRong ? (
          <p className="mt-1.5 text-sm text-[var(--text-primary)] opacity-70">{noiDungRong}</p>
        ) : null}
      </div>
      {coMuc ? children : null}
    </section>
  );
}

function theChiTietClass(laCuoi: boolean, className?: string): string {
  return cn(
    'bg-[var(--right-sheet-card-bg)] px-4 py-3 shadow-[var(--right-sheet-card-shadow)]',
    laCuoi ? 'rounded-t-[4px] rounded-b-[18px]' : 'rounded-[4px]',
    className,
  );
}

const MayTinhChiTietBody = memo(function MayTinhChiTietBody({
  mayTinhId,
  khoaPhongList,
  viTriList,
  onGhimTabChange,
  dangKyQuayVeDau,
  onDong,
  onSua,
  onSaved,
}: {
  mayTinhId: string;
  khoaPhongList?: KhoaPhongNode[];
  viTriList?: ViTriLuaChon[];
  onGhimTabChange: (daGhim: boolean) => void;
  dangKyQuayVeDau: (fn: (() => void) | null) => void;
  onDong: () => void;
  onSua?: (may: MayTinhChiTiet) => void;
  onSaved?: () => void;
}) {
  const queryClient = useQueryClient();
  const { nguoiDung, coQuyen } = useNguoiDungHienTai();
  const [tabHienTai, setTabHienTai] = useState('tong-quan');
  const [moQr, setMoQr] = useState(false);
  const [moSuaNoiBo, setMoSuaNoiBo] = useState(false);
  const vungCuonRef = useRef<HTMLDivElement | null>(null);
  const khoiTomTatRef = useRef<HTMLDivElement | null>(null);
  const vungTabRef = useRef<HTMLDivElement | null>(null);
  const daGhimRef = useRef(false);
  const dangCuonTuDongRef = useRef(false);
  const choGhimSauDoiTabRef = useRef(false);

  const huyCuonTuDong = useCallback(() => {
    if (dangCuonTuDongRef.current) {
      dangCuonTuDongRef.current = false;
    }
    huyCuonMuotDongBoTab(vungCuonRef.current, 'top');
  }, []);

  useEffect(() => huyCuonTuDong, [huyCuonTuDong]);

  const datTrangThaiGhim = useCallback(
    (next: boolean) => {
      if (daGhimRef.current !== next) {
        daGhimRef.current = next;
        onGhimTabChange(next);
      }
    },
    [onGhimTabChange],
  );

  const layDichGhim = useCallback(() => {
    const scroller = vungCuonRef.current;
    const vungTab = vungTabRef.current;
    if (!scroller || !vungTab) return 0;
    const maxScroll = Math.max(0, scroller.scrollHeight - scroller.clientHeight);
    return Math.max(0, Math.min(vungTab.offsetTop, maxScroll));
  }, []);

  const dongBoMoKhoiTomTat = useCallback(
    (scrollTop: number, dichGhim: number) => {
      const khoiTomTat = khoiTomTatRef.current;
      if (!khoiTomTat || dichGhim <= 0) return;
      const tienDo = Math.max(0, Math.min(1, scrollTop / dichGhim));
      khoiTomTat.style.opacity = String(1 - tienDo * 0.92);
    },
    [],
  );

  const cuonDenViTriMuot = useCallback(
    (dich: number, mucTieuGhim: boolean) => {
      const scroller = vungCuonRef.current;
      if (!scroller) return;
      huyCuonTuDong();
      datTrangThaiGhim(mucTieuGhim);

      const dichGhim = layDichGhim();
      const maxScroll = Math.max(0, scroller.scrollHeight - scroller.clientHeight);
      const dichHopLe = Math.max(0, Math.min(dich, maxScroll));

      if (Math.abs(dichHopLe - scroller.scrollTop) <= 1.5) {
        scroller.scrollTop = dichHopLe;
        dongBoMoKhoiTomTat(dichHopLe, dichGhim);
        return;
      }

      dangCuonTuDongRef.current = true;
      cuonMuotDongBoTab(scroller, 'top', dichHopLe, {
        durationMs: 210,
        onStep: (viTri) => dongBoMoKhoiTomTat(viTri, dichGhim),
        onDone: () => {
          dangCuonTuDongRef.current = false;
        },
      });
    },
    [datTrangThaiGhim, dongBoMoKhoiTomTat, huyCuonTuDong, layDichGhim],
  );

  const capNhatTrangThaiGhim = useCallback(() => {
    const scroller = vungCuonRef.current;
    if (!scroller) return;
    const dichGhim = layDichGhim();
    if (dichGhim <= 0) return;
    dongBoMoKhoiTomTat(scroller.scrollTop, dichGhim);
    // Khóa cập nhật nút [×] ↔ [←] theo scrollTop trong lúc đang chạy nhịp cuộn tự động
    if (dangCuonTuDongRef.current) return;
    // Dùng vùng trễ (hysteresis) 40px khi người dùng tự cuộn gần ngưỡng để không bị nháy liên tục
    if (!daGhimRef.current && scroller.scrollTop >= Math.max(48, dichGhim - 24)) {
      datTrangThaiGhim(true);
    } else if (daGhimRef.current && scroller.scrollTop <= Math.max(0, dichGhim - 64)) {
      datTrangThaiGhim(false);
    }
  }, [datTrangThaiGhim, dongBoMoKhoiTomTat, layDichGhim]);

  const cuonGhimThanhTab = useCallback(() => {
    const scroller = vungCuonRef.current;
    if (!scroller) return;
    const dichGhim = layDichGhim();
    if (dichGhim <= 0) return;
    // Nếu đang cuộn sâu bên trong tab cũ (> dichGhim), đưa tức thì về đúng đầu thanh tab trước paint
    // để tab mới chỉ trượt ngang thuần 1 nhịp (0 giật clamp chiều cao, 0 nhịp đẩy dọc phụ).
    if (scroller.scrollTop > dichGhim + 1.5) {
      huyCuonTuDong();
      datTrangThaiGhim(true);
      scroller.scrollTop = dichGhim;
      dongBoMoKhoiTomTat(dichGhim, dichGhim);
      return;
    }
    if (daGhimRef.current && Math.abs(scroller.scrollTop - dichGhim) <= 1.5) {
      return;
    }
    cuonDenViTriMuot(dichGhim, true);
  }, [cuonDenViTriMuot, datTrangThaiGhim, dongBoMoKhoiTomTat, huyCuonTuDong, layDichGhim]);

  const quayVeDauTrang = useCallback(() => {
    cuonDenViTriMuot(0, false);
  }, [cuonDenViTriMuot]);

  const ganRefVungCuon = useCallback(
    (node: HTMLDivElement | null) => {
      vungCuonRef.current = node;
      dangKyQuayVeDau(node ? quayVeDauTrang : null);
    },
    [dangKyQuayVeDau, quayVeDauTrang],
  );

  const xuLyChuyenTab = useCallback((nextTab: string) => {
    choGhimSauDoiTabRef.current = true;
    setTabHienTai(nextTab);
  }, []);

  // Chạy đồng pha ngay trong useLayoutEffect (cùng khung hình 0ms với WAAPI nội dung và viên thuốc trượt)
  useLayoutEffect(() => {
    if (!choGhimSauDoiTabRef.current) return;
    choGhimSauDoiTabRef.current = false;
    cuonGhimThanhTab();
  }, [tabHienTai, cuonGhimThanhTab]);

  const xuLyBamTabDangChon = useCallback(
    (value: string) => (e: MouseEvent<HTMLButtonElement>) => {
      // Nếu bấm lại chính tab đang chọn (ví dụ bấm Tổng quan khi đang ở đầu trang) thì cuộn ghim ngay lúc nhấn
      if (e.button === 0 && !e.ctrlKey && value === tabHienTai) {
        cuonGhimThanhTab();
      }
    },
    [cuonGhimThanhTab, tabHienTai],
  );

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
            tieuDe="Chưa tải được hồ sơ máy tính"
            thongDiep={
              detailQuery.error instanceof Error
                ? detailQuery.error.message
                : 'Hệ thống tạm thời chưa phản hồi.\nNhấn "Thử lại" để tải lại hồ sơ.'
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
  const hanBaoHanhInfo = tinhTrangThaiBaoHanh(m.hanBaoHanh);
  const cpuThongSo = (() => {
    if (!m.cauHinh?.cpu) return '—';
    const chiTiet: string[] = [];
    if (m.cauHinh.soNhan != null) chiTiet.push(`${dinhDangSo(m.cauHinh.soNhan)} nhân`);
    if (m.cauHinh.soLuong != null) chiTiet.push(`${dinhDangSo(m.cauHinh.soLuong)} luồng`);
    return chiTiet.length > 0 ? `${m.cauHinh.cpu} · ${chiTiet.join(', ')}` : m.cauHinh.cpu;
  })();

  return (
    <>
      <div
        ref={ganRefVungCuon}
        onScroll={capNhatTrangThaiGhim}
        onWheel={huyCuonTuDong}
        onTouchStart={huyCuonTuDong}
        className="mac-scroll-clean relative mt-[60px] min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-[78px] !pt-1 !scroll-pt-0 [mask-image:none] [-webkit-mask-image:none] [scroll-padding-bottom:84px]"
      >
        <div ref={khoiTomTatRef} className="space-y-3 pb-3 will-change-[opacity]">
          {/* Thẻ hồ sơ đầu bảng trắng nổi trên nền kính mờ */}
          <section className="rounded-[var(--radius-12)] bg-[var(--right-sheet-card-bg)] p-4 shadow-[var(--right-sheet-card-shadow)]">
          <div className="flex items-start justify-between gap-2.5">
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-[length:var(--text-caption)] font-medium text-[var(--text-primary)] opacity-80">
                  {m.maTaiSan}
                </span>
                <span className="text-[length:var(--text-caption)] tabular-nums text-[var(--text-primary)] opacity-60">
                  Cập nhật: {dinhDangNgayGio(m.ngayCapNhat)}
                </span>
              </div>
              <h3 className="text-base font-semibold leading-snug text-[var(--text-primary)] [overflow-wrap:anywhere]">
                {tenMayHienThi}
              </h3>
              {m.hostname ? (
                <p
                  title={`Tên mạng (Hostname): ${m.hostname}`}
                  className="truncate font-mono text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-70"
                >
                  {m.hostname}
                </p>
              ) : null}
            </div>
            <div className="shrink-0">
              <StatusBadge trangThai={m.trangThai} />
            </div>
          </div>

          <div className="mt-3 space-y-1.5 text-[length:var(--text-label)] text-[var(--text-primary)]">
            <div className="flex items-start gap-2">
              <Hospital className="mt-0.5 h-3.5 w-3.5 shrink-0 opacity-75" aria-hidden="true" />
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
            <p className="text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-70">CPU</p>
            <p
              title={m.cauHinh?.cpu ?? undefined}
              className="mt-0.5 truncate text-[length:var(--text-label)] font-medium text-[var(--text-primary)]"
            >
              {m.cauHinh?.cpu ?? '—'}
            </p>
          </div>
          <div className="min-w-0 rounded-[var(--radius-12)] bg-[var(--right-sheet-card-bg)] px-3 py-2.5 shadow-[var(--right-sheet-card-shadow)]">
            <p className="text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-70">RAM</p>
            <p
              title={ramHienThi}
              className="mt-0.5 truncate text-[length:var(--text-label)] font-medium tabular-nums text-[var(--text-primary)]"
            >
              {ramHienThi}
            </p>
          </div>
          <div className="min-w-0 rounded-[var(--radius-12)] bg-[var(--right-sheet-card-bg)] px-3 py-2.5 shadow-[var(--right-sheet-card-shadow)]">
            <p className="text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-70">Ổ cứng</p>
            <p
              title={m.tomTatOCung ?? undefined}
              className="mt-0.5 truncate text-[length:var(--text-label)] font-medium tabular-nums text-[var(--text-primary)]"
            >
              {m.tomTatOCung ?? '—'}
            </p>
          </div>
          <div className="min-w-0 rounded-[var(--radius-12)] bg-[var(--right-sheet-card-bg)] px-3 py-2.5 shadow-[var(--right-sheet-card-shadow)]">
            <p className="text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-70">Hệ điều hành</p>
            <p
              title={m.cauHinh?.heDieuHanh ?? undefined}
              className="mt-0.5 truncate text-[length:var(--text-label)] font-medium text-[var(--text-primary)]"
            >
              {m.cauHinh?.heDieuHanh ?? '—'}
            </p>
          </div>
          <div className="min-w-0 rounded-[var(--radius-12)] bg-[var(--right-sheet-card-bg)] px-3 py-2.5 shadow-[var(--right-sheet-card-shadow)]">
            <p className="text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-70">Địa chỉ IP</p>
            <p
              title={m.ipChinh ?? 'Tự động (DHCP)'}
              className={cn(
                'mt-0.5 truncate text-[length:var(--text-label)] font-medium text-[var(--text-primary)]',
                m.ipChinh && 'font-mono',
              )}
            >
              {m.ipChinh ?? 'Tự động (DHCP)'}
            </p>
          </div>
          <div className="min-w-0 rounded-[var(--radius-12)] bg-[var(--right-sheet-card-bg)] px-3 py-2.5 shadow-[var(--right-sheet-card-shadow)]">
            <p className="text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-70">Đánh giá cấu hình</p>
            <p
              className={cn(
                'mt-0.5 truncate text-[length:var(--text-label)] font-medium',
                m.canNangCap ? 'text-[var(--warning)]' : 'text-[var(--text-primary)]',
              )}
            >
              {m.canNangCap ? 'Cần nâng cấp' : 'Đạt chuẩn'}
            </p>
          </div>
        </section>
        </div>

        {/* 7 tab chi tiết bám đỉnh ngay dưới thanh tiêu đề khi bấm/cuộn */}
        <div ref={vungTabRef} className="min-h-full">
          <Tabs value={tabHienTai} onValueChange={xuLyChuyenTab} className="-mx-3 px-3">
            <div className="sticky top-0 z-10 pb-2.5 pt-1.5">
              <TabsList className="w-full">
                <TabsTrigger value="tong-quan" onMouseDown={xuLyBamTabDangChon('tong-quan')}>
                  Tổng quan
                </TabsTrigger>
                <TabsTrigger value="phan-cung" onMouseDown={xuLyBamTabDangChon('phan-cung')}>
                  Phần cứng
                </TabsTrigger>
                <TabsTrigger value="phan-mem" onMouseDown={xuLyBamTabDangChon('phan-mem')}>
                  Hệ điều hành
                </TabsTrigger>
                <TabsTrigger value="mang" onMouseDown={xuLyBamTabDangChon('mang')}>
                  Mạng
                </TabsTrigger>
                <TabsTrigger value="ngoai-vi" onMouseDown={xuLyBamTabDangChon('ngoai-vi')}>
                  Ngoại vi
                </TabsTrigger>
                <TabsTrigger value="bao-hanh" onMouseDown={xuLyBamTabDangChon('bao-hanh')}>
                  Bảo hành
                </TabsTrigger>
                <TabsTrigger value="lich-su" onMouseDown={xuLyBamTabDangChon('lich-su')}>
                  Lịch sử
                </TabsTrigger>
              </TabsList>
            </div>

          <TabsContent value="tong-quan" className="space-y-3">
            <NhomTheChiTiet
              icon={<Monitor className="h-4 w-4 shrink-0 opacity-75" aria-hidden="true" />}
              tieuDe="Thông tin định danh & quản lý"
              coMuc
            >
              <dl className="space-y-[3px]">
                <div className={theChiTietClass(false, 'grid grid-cols-1 gap-x-4 gap-y-2.5 sm:grid-cols-2')}>
                  <DongThongTinChiTiet nhan="Mã tài sản" giaTri={m.maTaiSan} mono />
                  <DongThongTinChiTiet nhan="Mã máy tính" giaTri={m.maMayTinh} mono />
                </div>
                <div className={theChiTietClass(false, 'grid grid-cols-1 gap-x-4 gap-y-2.5 sm:grid-cols-2')}>
                  <DongThongTinChiTiet nhan="Tên mạng (Hostname)" giaTri={m.hostname} mono />
                  <DongThongTinChiTiet nhan="Loại máy" giaTri={NHAN_LOAI_MAY_TINH_HIEN_THI[m.loaiMay]} />
                </div>
                <div className={theChiTietClass(false, 'grid grid-cols-1 gap-x-4 gap-y-2.5 sm:grid-cols-2')}>
                  <DongThongTinChiTiet
                    nhan="Số sê-ri"
                    giaTri={m.serialNumber ?? '—'}
                    mono
                  />
                  <DongThongTinChiTiet nhan="Hãng & dòng máy (Model)" giaTri={hangVaModel} />
                </div>
                <div className={theChiTietClass(false, 'grid grid-cols-1 gap-x-4 gap-y-2.5 sm:grid-cols-2')}>
                  <DongThongTinChiTiet nhan="Ngày mua" giaTri={dinhDangNgay(m.ngayMua)} />
                  <DongThongTinChiTiet nhan="Giá trị mua" giaTri={dinhDangTienVnd(m.giaTriMua)} />
                </div>
                <div className={theChiTietClass(true, 'grid grid-cols-1 gap-x-4 gap-y-2.5 sm:grid-cols-2')}>
                  <DongThongTinChiTiet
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
                  <DongThongTinChiTiet
                    nhan="Nhà cung cấp"
                    giaTri={lamSachTenNhaCungCap(m.tenNhaCungCap)}
                  />
                </div>
              </dl>
            </NhomTheChiTiet>

            <NhomTheChiTiet
              icon={<History className="h-4 w-4 shrink-0 opacity-75" aria-hidden="true" />}
              tieuDe="Lịch sử trạng thái"
              coMuc={m.lichSuTrangThai.length > 0}
              noiDungRong="Chưa có biến động trạng thái."
            >
              {m.lichSuTrangThai.map((ls, idx) => (
                <div
                  key={ls.id}
                  className={theChiTietClass(idx === m.lichSuTrangThai.length - 1)}
                >
                  <p className="text-[length:var(--text-caption)] font-medium tabular-nums text-[var(--text-primary)] opacity-70">
                    {dinhDangNgayGio(ls.thoiGian)}
                  </p>
                  <p className="mt-0.5 text-[length:var(--text-label)] font-medium text-[var(--text-primary)]">
                    {ls.trangThaiTruoc
                      ? `${NHAN_TRANG_THAI_TAI_SAN[ls.trangThaiTruoc]} → ${NHAN_TRANG_THAI_TAI_SAN[ls.trangThaiSau]}`
                      : NHAN_TRANG_THAI_TAI_SAN[ls.trangThaiSau]}
                  </p>
                  {ls.lyDo ? (
                    <p className="mt-0.5 text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-80 [overflow-wrap:anywhere]">
                      {ls.lyDo}
                    </p>
                  ) : null}
                </div>
              ))}
            </NhomTheChiTiet>
          </TabsContent>

          <TabsContent value="phan-cung" className="space-y-3">
            <NhomTheChiTiet
              icon={<Cpu className="h-4 w-4 shrink-0 opacity-75" aria-hidden="true" />}
              tieuDe="Bộ xử lý & bo mạch"
              coMuc
            >
              <dl className="space-y-[3px]">
                <div className={theChiTietClass(false)}>
                  <DongThongTinChiTiet nhan="Bộ xử lý (CPU)" giaTri={cpuThongSo} />
                </div>
                <div className={theChiTietClass(false)}>
                  <DongThongTinChiTiet
                    nhan="Bo mạch chủ (Mainboard)"
                    giaTri={m.cauHinh?.mainboard ?? '—'}
                  />
                </div>
                <div className={theChiTietClass(false)}>
                  <DongThongTinChiTiet
                    nhan="Card đồ họa (GPU)"
                    giaTri={m.cauHinh?.gpu ?? '—'}
                  />
                </div>
                <div className={theChiTietClass(false, 'grid grid-cols-1 gap-x-4 gap-y-2.5 sm:grid-cols-2')}>
                  <DongThongTinChiTiet
                    nhan="Bộ nhớ RAM"
                    giaTri={
                      m.cauHinh?.ramGb
                        ? `${dinhDangSo(m.cauHinh.ramGb)} GB${m.cauHinh.loaiRam ? ` ${m.cauHinh.loaiRam}` : ''}${
                            m.cauHinh.soKheRam ? ` · ${dinhDangSo(m.cauHinh.soKheRam)} khe` : ''
                          }`
                        : '—'
                    }
                  />
                  <DongThongTinChiTiet nhan="BIOS / UEFI" giaTri={m.cauHinh?.biosUefi ?? '—'} />
                </div>
                <div className={theChiTietClass(true, 'grid grid-cols-1 gap-x-4 gap-y-2.5 sm:grid-cols-2')}>
                  <DongThongTinChiTiet nhan="TPM" giaTri={m.cauHinh?.tpmPhienBan ?? '—'} />
                  <DongThongTinChiTiet
                    nhan="Khởi động an toàn (Secure Boot)"
                    giaTri={
                      m.cauHinh?.secureBoot == null
                        ? '—'
                        : m.cauHinh.secureBoot
                          ? 'Đang bật'
                          : 'Đang tắt'
                    }
                  />
                </div>
              </dl>
            </NhomTheChiTiet>

            <NhomTheChiTiet
              icon={<HardDrive className="h-4 w-4 shrink-0 opacity-75" aria-hidden="true" />}
              tieuDe="Danh sách ổ cứng"
              coMuc={m.oCung.length > 0}
              noiDungRong="Chưa ghi nhận ổ cứng."
            >
              {m.oCung.map((o, i) => (
                <div
                  key={o.id ?? i}
                  className={theChiTietClass(
                    i === m.oCung.length - 1,
                    'flex flex-wrap items-center justify-between gap-2',
                  )}
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-[length:var(--text-label)] font-medium text-[var(--text-primary)] [overflow-wrap:anywhere]">
                      {o.tenOCung}
                    </p>
                    <p className="text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-70">
                      {o.loaiOCung}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-[length:var(--text-label)] font-medium tabular-nums text-[var(--text-primary)]">
                      {dinhDangSo(o.dungLuongGb)} GB
                    </p>
                    <p className="text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-70">
                      Tình trạng: {o.sucKhoeSmart ?? 'Chưa kiểm tra'}
                    </p>
                  </div>
                </div>
              ))}
            </NhomTheChiTiet>
          </TabsContent>

          <TabsContent value="phan-mem">
            <NhomTheChiTiet
              icon={<ShieldCheck className="h-4 w-4 shrink-0 opacity-75" aria-hidden="true" />}
              tieuDe="Hệ điều hành & bảo mật"
              coMuc
            >
              <dl className="space-y-[3px]">
                <div className={theChiTietClass(false, 'grid grid-cols-1 gap-x-4 gap-y-2.5 sm:grid-cols-2')}>
                  <DongThongTinChiTiet
                    nhan="Hệ điều hành"
                    giaTri={m.cauHinh?.heDieuHanh ?? '—'}
                  />
                  <DongThongTinChiTiet
                    nhan="Trạng thái bản quyền"
                    giaTri={m.cauHinh?.trangThaiKichHoatOs ?? '—'}
                  />
                </div>
                <div className={theChiTietClass(false, 'grid grid-cols-1 gap-x-4 gap-y-2.5 sm:grid-cols-2')}>
                  <DongThongTinChiTiet
                    nhan="Miền / Nhóm làm việc"
                    giaTri={m.cauHinh?.domainWorkgroup ?? '—'}
                  />
                  <DongThongTinChiTiet
                    nhan="Phần mềm diệt virus"
                    giaTri={
                      m.cauHinh?.antivirus
                        ? `${m.cauHinh.antivirus}${
                            m.cauHinh.phienBanAntivirus ? ` · Phiên bản ${m.cauHinh.phienBanAntivirus}` : ''
                          }`
                        : '—'
                    }
                  />
                </div>
                <div className={theChiTietClass(true, 'grid grid-cols-1 gap-x-4 gap-y-2.5 sm:grid-cols-2')}>
                  <DongThongTinChiTiet
                    nhan="Mã hóa ổ đĩa"
                    giaTri={
                      m.cauHinh?.maHoaODia == null
                        ? '—'
                        : m.cauHinh.maHoaODia
                          ? 'Đã bật'
                          : 'Chưa bật'
                    }
                  />
                  <DongThongTinChiTiet
                    nhan="Đánh giá bảo mật"
                    giaTri={m.cauHinh?.trangThaiBaoMat ?? '—'}
                  />
                </div>
              </dl>
            </NhomTheChiTiet>
          </TabsContent>

          <TabsContent value="mang">
            <NhomTheChiTiet
              icon={<Network className="h-4 w-4 shrink-0 opacity-75" aria-hidden="true" />}
              tieuDe="Card mạng & địa chỉ IP"
              coMuc={m.cardMang.length > 0}
              noiDungRong="Chưa có thông tin card mạng."
            >
              {m.cardMang.map((c, i) => (
                <dl
                  key={c.id ?? i}
                  className={theChiTietClass(
                    i === m.cardMang.length - 1,
                    'grid grid-cols-1 gap-2.5 sm:grid-cols-2',
                  )}
                >
                  <div className="min-w-0 sm:col-span-2">
                    <dt className="text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-70">Card mạng</dt>
                    <dd className="mt-0.5 text-[length:var(--text-label)] font-medium text-[var(--text-primary)] [overflow-wrap:anywhere]">
                      {c.tenAdapter}
                      {c.laCardChinh ? (
                        <span className="ml-1.5 rounded-full bg-[var(--primary-soft)] px-2 py-0.5 text-[length:var(--text-caption)] font-medium text-[var(--primary)]">
                          Card chính
                        </span>
                      ) : null}
                    </dd>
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
                    nhan="VLAN / Cổng mạng (Gateway)"
                    giaTri={
                      [
                        c.vlan ? c.vlan.replace(/\s*\|\s*/g, ' · ') : null,
                        c.gateway ? `Gateway: ${c.gateway}` : null,
                      ]
                        .filter(Boolean)
                        .join(' · ') || '—'
                    }
                    className="sm:col-span-2"
                  />
                </dl>
              ))}
            </NhomTheChiTiet>
          </TabsContent>

          <TabsContent value="ngoai-vi">
            <NhomTheChiTiet
              icon={<Peripherals className="h-4 w-4 shrink-0 opacity-75" aria-hidden="true" />}
              tieuDe="Thiết bị ngoại vi"
              coMuc={m.thietBiNgoaiVi.length > 0}
              noiDungRong="Chưa ghi nhận thiết bị ngoại vi đính kèm."
            >
              {m.thietBiNgoaiVi.map((tb, i) => (
                <div
                  key={tb.id ?? i}
                  className={theChiTietClass(
                    i === m.thietBiNgoaiVi.length - 1,
                    'flex flex-wrap items-center justify-between gap-2',
                  )}
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-[length:var(--text-label)] font-medium text-[var(--text-primary)] [overflow-wrap:anywhere]">
                      {tb.tenThietBi}
                    </p>
                    <p className="text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-70 [overflow-wrap:anywhere]">
                      {tb.loaiThietBi}
                      {tb.hangSanXuat ? ` · ${tb.hangSanXuat}` : ''}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-[var(--bg-subtle)] px-2.5 py-0.5 text-[length:var(--text-caption)] font-medium text-[var(--text-primary)]">
                    {tb.tinhTrang ?? 'Chưa cập nhật'}
                  </span>
                </div>
              ))}
            </NhomTheChiTiet>
          </TabsContent>

          <TabsContent value="bao-hanh">
            <NhomTheChiTiet
              icon={<ShieldCheck className="h-4 w-4 shrink-0 opacity-75" aria-hidden="true" />}
              tieuDe="Hợp đồng bảo hành"
              coMuc={m.baoHanh.length > 0}
              noiDungRong="Chưa có thông tin hợp đồng bảo hành."
            >
              {m.baoHanh.map((bh, idx) => {
                const trangThaiBh = tinhTrangThaiBaoHanh(bh.ngayKetThuc);
                const khoangNgay =
                  bh.ngayBatDau || bh.ngayKetThuc
                    ? `${dinhDangNgay(bh.ngayBatDau)} → ${dinhDangNgay(bh.ngayKetThuc)}`
                    : '—';
                return (
                  <div
                    key={bh.id}
                    className={theChiTietClass(
                      idx === m.baoHanh.length - 1,
                      'flex flex-wrap items-center justify-between gap-2',
                    )}
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-[length:var(--text-label)] font-medium text-[var(--text-primary)] [overflow-wrap:anywhere]">
                        Hợp đồng:{' '}
                        <span className="font-mono text-[length:var(--text-label)] font-medium">
                          {bh.soHopDong ?? '—'}
                        </span>
                      </p>
                      <p className="text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-70 [overflow-wrap:anywhere]">
                        {lamSachTenNhaCungCap(bh.nhaCungCap)}
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                      <span className="text-[length:var(--text-caption)] font-medium tabular-nums text-[var(--text-primary)]">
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
            </NhomTheChiTiet>
          </TabsContent>

          <TabsContent value="lich-su">
            <NhomTheChiTiet
              icon={<History className="h-4 w-4 shrink-0 opacity-75" aria-hidden="true" />}
              tieuDe="Nhật ký thao tác gần đây"
              coMuc={m.nhatKyGanDay.length > 0}
              noiDungRong="Chưa có nhật ký thao tác gần đây."
            >
              {m.nhatKyGanDay.map((nk, idx) => (
                <div
                  key={nk.id}
                  className={theChiTietClass(
                    idx === m.nhatKyGanDay.length - 1,
                    'flex flex-wrap items-center justify-between gap-2',
                  )}
                >
                  <span className="min-w-0 text-[length:var(--text-label)] text-[var(--text-primary)] [overflow-wrap:anywhere]">
                    <strong className="font-semibold">
                      {layNhanHanhDongNhatKy(nk.hanhDong)}
                    </strong>
                    {nk.tenNguoiThucHien
                      ? ` · Thực hiện bởi ${chuanHoaTenNguoiDung(nk.tenNguoiThucHien)}`
                      : ''}
                  </span>
                  <span className="shrink-0 text-[length:var(--text-caption)] tabular-nums text-[var(--text-primary)] opacity-70">
                    {dinhDangNgayGio(nk.ngayTao)}
                  </span>
                </div>
              ))}
            </NhomTheChiTiet>
          </TabsContent>
          </Tabs>
        </div>
      </div>

      {/* Thanh hành động ghim chân bảng */}
      <DialogScrollEdge viTri="bottom" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 px-3.5 pb-3.5 pt-4 sm:px-4">
        <div className="pointer-events-auto flex items-center justify-between gap-1.5 sm:gap-2">
          <div className="flex min-w-0 items-center gap-1.5">
            <ChucNangTheoQuyen
              quyen={[MA_QUYEN.TONG_QUAN_XEM, MA_QUYEN.KHOA_PHONG_XEM]}
              tenChucNang="Xem vị trí máy tính trên mô hình 3D"
              nhanKhiKhoa="Xem trên 3D"
            >
              <Button asChild variant="outline" size="sm" className="shrink-0 px-2.5 sm:px-3.5">
                <Link
                  href={`/tong-quan?cheDo=mo-hinh-3d&khoa=${m.khoaPhongId}${m.phongLamViecId ? `&phong=${m.phongLamViecId}` : ''}&may=${m.id}`}
                  onClick={onDong}
                  aria-label="Xem vị trí trên mô hình 3D"
                >
                  <Cube3D className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span className="sm:hidden">3D</span>
                  <span className="hidden sm:inline">Xem trên 3D</span>
                </Link>
              </Button>
            </ChucNangTheoQuyen>

            <ChucNangTheoQuyen
              quyen={MA_QUYEN.TAI_SAN_XUAT_DU_LIEU}
              tenChucNang="In tem mã QR máy tính"
              nhanKhiKhoa="In tem QR"
            >
              <Button
                type="button"
                variant="outline"
                size="sm"
                aria-label="In tem QR"
                className="shrink-0 px-2.5 sm:px-3.5"
                onClick={() => setMoQr(true)}
              >
                <QrCode className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="sm:hidden">In QR</span>
                <span className="hidden sm:inline">In tem QR</span>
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
});

function MayTinhChiTietDialogShell({
  idHienThi,
  khoaPhongList,
  viTriList,
  onDong,
  onSua,
  onSaved,
}: {
  idHienThi: string;
  khoaPhongList?: KhoaPhongNode[];
  viTriList?: ViTriLuaChon[];
  onDong: () => void;
  onSua?: (may: MayTinhChiTiet) => void;
  onSaved?: () => void;
}) {
  const [daGhimTab, setDaGhimTab] = useState(false);
  const quayVeDauRef = useRef<(() => void) | null>(null);

  const dangKyQuayVeDau = useCallback((fn: (() => void) | null) => {
    quayVeDauRef.current = fn;
  }, []);

  const xuLyNutTrai = useCallback(() => {
    if (daGhimTab && quayVeDauRef.current) {
      quayVeDauRef.current();
      return;
    }
    onDong();
  }, [daGhimTab, onDong]);

  return (
    <>
      <DialogScrollEdge viTri="top" className="!opacity-0" />
      <button
        type="button"
        onClick={xuLyNutTrai}
        aria-label={daGhimTab ? 'Quay lại đầu hồ sơ máy tính' : 'Đóng hộp thoại'}
        className="khong-in mac-close-btn absolute right-2 top-2 z-30"
      >
        <X
          aria-hidden="true"
          className={cn(
            'transition-[transform,opacity] duration-[var(--duration-normal)] ease-[var(--ease-out)] motion-reduce:transition-none',
            daGhimTab ? 'pointer-events-none rotate-45 scale-75 opacity-0' : 'rotate-0 scale-100 opacity-100',
          )}
        />
        <ArrowLeft
          aria-hidden="true"
          className={cn(
            'absolute transition-[transform,opacity] duration-[var(--duration-normal)] ease-[var(--ease-out)] motion-reduce:transition-none',
            daGhimTab ? 'rotate-0 scale-100 opacity-100' : 'pointer-events-none -rotate-45 scale-75 opacity-0',
          )}
        />
      </button>
      <DialogHeader className="pointer-events-none absolute inset-x-0 top-0 z-20 mb-0 px-4 pb-2 pt-3.5 pr-[104px] sm:px-4 sm:pt-3.5 sm:pr-[104px] [[data-ui-panel-mode=right]_&]:pr-14">
        <DialogTitle className="truncate">Hồ sơ máy tính</DialogTitle>
        <DialogDescription className="sr-only">
          Xem nhanh cấu hình phần cứng, phần mềm, mạng, bảo hành và lịch sử máy tính.
        </DialogDescription>
      </DialogHeader>
      <Tooltip>
        <TooltipTrigger asChild>
          <Link
            href={`/may-tinh/${idHienThi}`}
            aria-label="Mở trang hồ sơ chi tiết"
            onClick={onDong}
            className="khong-in absolute right-[56px] [[data-ui-panel-mode=right]_&]:right-[10px] top-[10px] z-30 inline-flex h-[var(--control-h-toolbar)] w-[var(--control-h-toolbar)] items-center justify-center rounded-full bg-transparent text-[var(--text-primary)] transition-[transform,background-color,color,opacity] duration-[var(--duration-fast)] ease-[var(--ease-out)] active:scale-[0.94] active:bg-[var(--nav-icon-bg-hover)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--nav-icon-bg-hover)] focus-visible:bg-[var(--nav-icon-bg-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] after:pointer-events-auto after:absolute after:-inset-0.5 after:content-[''] [@media(hover:hover)_and_(pointer:fine)]:after:hidden"
          >
            <Maximize2 className="h-[18px] w-[18px]" aria-hidden="true" />
          </Link>
        </TooltipTrigger>
        <TooltipContent side="bottom">Mở trang hồ sơ chi tiết</TooltipContent>
      </Tooltip>

      <MayTinhChiTietBody
        mayTinhId={idHienThi}
        khoaPhongList={khoaPhongList}
        viTriList={viTriList}
        onGhimTabChange={setDaGhimTab}
        dangKyQuayVeDau={dangKyQuayVeDau}
        onDong={onDong}
        onSua={onSua}
        onSaved={onSaved}
      />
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
  const dongHopThoai = useCallback(() => onOpenChange(false), [onOpenChange]);

  return (
    <Dialog open={open && Boolean(idHienThi)} onOpenChange={onOpenChange}>
      <DialogContent
        anNutDong
        className="relative flex max-w-[560px] flex-col overflow-hidden p-0"
      >
        {idHienThi ? (
          <MayTinhChiTietDialogShell
            key={sessionKey}
            idHienThi={idHienThi}
            khoaPhongList={khoaPhongList}
            viTriList={viTriList}
            onDong={dongHopThoai}
            onSua={onSua}
            onSaved={onSaved}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
});

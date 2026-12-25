'use client';

import { memo, useEffect, useId, useMemo, useRef, useState } from 'react';
import { TonePillBadge } from '@/components/dich-vu-cntt/trang-thai-dich-vu-badge';
import { Edit, Eye, Filter, Plus, Search, Trash2 } from '@/components/icons/qltsbv-icons';
import {
  MobileTopPillActions,
  MobileTopPillButton,
  useMobileHeaderSearch,
} from '@/components/layout/mobile-header-slot';
import { ConfirmDestructiveDialog } from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  DataTable,
  DataTableBody,
  DataTableHead,
  DataTableRow,
  DataTableTd,
  DataTableTh,
} from '@/components/ui/data-table';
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
import { EmptyState } from '@/components/ui/empty-error-state';
import {
  AnimatedErrorBanner,
  FormActions,
  FormField,
  FormSection,
  Textarea,
} from '@/components/ui/form-section';
import { Input } from '@/components/ui/input';
import { MacDatePicker } from '@/components/ui/mac-date-picker';
import { MacSearchInput } from '@/components/ui/mac-search-input';
import { MacSelect } from '@/components/ui/mac-select';
import { MobileBottomSheet } from '@/components/ui/mobile-bottom-sheet';
import { StatusDot } from '@/components/ui/status-badge';
import { TableActionIconButton } from '@/components/ui/table-action-button';
import { TableClearFilterButton, TableFilterButton, TableFilterField, TableToolbar } from '@/components/ui/table-toolbar';
import { useIsMobile } from '@/hooks/use-mobile-viewport';
import { layThongDiepLoiApi } from '@/lib/dich-vu-cntt/api';
import {
  MAU_TONE_CANH_BAO,
  NHAN_TRANG_THAI_HOP_DONG,
  congNamIso,
  dinhDangNgayIso,
  dinhDangThoiGianConLai,
  dinhDangTienVnd,
  khopTimKiemHopDong,
  kiemTraEmailHopLe,
  tinhTrangThaiHopDongHieuLuc,
  type CapNhatHopDongDichVuDto,
  type DinhNghiaDichVu,
  type HopDongDichVu,
  type TaoHopDongDichVuDto,
  type TrangThaiHopDong,
} from '@/lib/dich-vu-cntt/types';
import { dinhDangSo } from '@/lib/format';
import { cn } from '@/lib/utils';

type LocTrangThaiHopDong = 'TAT_CA' | TrangThaiHopDong;

const TUY_CHON_LOC_TRANG_THAI: Array<{
  value: LocTrangThaiHopDong;
  label: string;
  triggerLabel?: string;
}> = [
  { value: 'TAT_CA', label: 'Tất cả', triggerLabel: 'Trạng thái' },
  { value: 'HIEU_LUC', label: NHAN_TRANG_THAI_HOP_DONG.HIEU_LUC.nhan },
  { value: 'SAP_HET_HAN', label: NHAN_TRANG_THAI_HOP_DONG.SAP_HET_HAN.nhan },
  { value: 'HET_HAN', label: NHAN_TRANG_THAI_HOP_DONG.HET_HAN.nhan },
  { value: 'THANH_LY', label: NHAN_TRANG_THAI_HOP_DONG.THANH_LY.nhan },
];

function TrangThaiHopDongHienThi({ trangThai }: { trangThai: TrangThaiHopDong }) {
  const tt = NHAN_TRANG_THAI_HOP_DONG[trangThai];
  if (trangThai === 'HIEU_LUC') {
    const mau = MAU_TONE_CANH_BAO[tt.tone];
    return (
      <span className="inline-flex shrink-0 items-center gap-1.5 text-[length:var(--text-caption)] font-normal whitespace-nowrap text-[var(--text-primary)]">
        <StatusDot color={mau.dotColor} className="h-2 w-2" />
        <span>{tt.nhan}</span>
      </span>
    );
  }
  return <TonePillBadge nhan={tt.nhan} tone={tt.tone} />;
}

/* ============================================================================
 * 1. Hộp thoại thêm / chỉnh sửa hợp đồng dịch vụ
 * ============================================================================ */

export interface HopDongFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  chinhSua: HopDongDichVu | null;
  danhMucDichVu: ReadonlyArray<DinhNghiaDichVu>;
  ngayHienTaiIso: string;
  dangLuu?: boolean;
  loiServer?: string | null;
  onLuu: (payload: {
    id?: string;
    body: TaoHopDongDichVuDto | CapNhatHopDongDichVuDto;
  }) => Promise<void> | void;
}

interface LoiFormHopDong {
  maHopDong?: string;
  tenHopDong?: string;
  nhaCungCap?: string;
  giaTriVnd?: string;
  ngayKy?: string;
  ngayBatDau?: string;
  ngayHetHan?: string;
  emailLienHe?: string;
}

function HopDongFormNoiDung({
  chinhSua,
  danhMucDichVu,
  ngayHienTaiIso,
  dangLuu = false,
  loiServer,
  onDong,
  onLuu,
}: {
  chinhSua: HopDongDichVu | null;
  danhMucDichVu: ReadonlyArray<DinhNghiaDichVu>;
  ngayHienTaiIso: string;
  dangLuu?: boolean;
  loiServer?: string | null;
  onDong: () => void;
  onLuu: (payload: {
    id?: string;
    body: TaoHopDongDichVuDto | CapNhatHopDongDichVuDto;
  }) => Promise<void> | void;
}) {
  const formId = useId();
  const [maHopDong, setMaHopDong] = useState(chinhSua?.maHopDong ?? '');
  const [tenHopDong, setTenHopDong] = useState(chinhSua?.tenHopDong ?? '');
  const [nhaCungCap, setNhaCungCap] = useState(chinhSua?.nhaCungCap ?? '');
  const [giaTriRaw, setGiaTriRaw] = useState(
    chinhSua && chinhSua.giaTriVnd > 0 ? String(chinhSua.giaTriVnd) : '',
  );
  const [ngayKy, setNgayKy] = useState(chinhSua?.ngayKy ?? ngayHienTaiIso);
  const [ngayBatDau, setNgayBatDau] = useState(chinhSua?.ngayBatDau ?? ngayHienTaiIso);
  const [ngayHetHan, setNgayHetHan] = useState(
    chinhSua?.ngayHetHan ?? congNamIso(ngayHienTaiIso, 1),
  );
  const [trangThai, setTrangThai] = useState<'HIEU_LUC' | 'THANH_LY'>(
    chinhSua?.trangThai === 'THANH_LY' ? 'THANH_LY' : 'HIEU_LUC',
  );
  const [dichVuIds, setDichVuIds] = useState<string[]>(chinhSua?.dichVuLienQuanIds ?? []);
  const [nguoiPhuTrach, setNguoiPhuTrach] = useState(chinhSua?.nguoiPhuTrach ?? '');
  const [emailLienHe, setEmailLienHe] = useState(chinhSua?.emailLienHe ?? '');
  const [ghiChu, setGhiChu] = useState(chinhSua?.ghiChu ?? '');

  const [loi, setLoi] = useState<LoiFormHopDong>({});
  const [loiChung, setLoiChung] = useState<string | null>(null);
  const [dangGuiNoiBo, setDangGuiNoiBo] = useState(false);
  const [bodyChoThanhLy, setBodyChoThanhLy] = useState<TaoHopDongDichVuDto | null>(null);

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const maRef = useRef<HTMLInputElement | null>(null);
  const tenRef = useRef<HTMLInputElement | null>(null);
  const nccRef = useRef<HTMLInputElement | null>(null);
  const giaTriRef = useRef<HTMLInputElement | null>(null);
  const ngayKyRef = useRef<HTMLButtonElement | null>(null);
  const ngayBdRef = useRef<HTMLButtonElement | null>(null);
  const ngayHhRef = useRef<HTMLButtonElement | null>(null);
  const emailRef = useRef<HTMLInputElement | null>(null);

  const cuonLenDauLoi = () => {
    scrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    if (loiServer) {
      scrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [loiServer]);

  const danhMucChonDuoc = useMemo(() => {
    const linked = new Set(chinhSua?.dichVuLienQuanIds ?? []);
    return danhMucDichVu.filter((dm) => dm.dangSuDung || linked.has(dm.id));
  }, [danhMucDichVu, chinhSua]);

  const toggleDichVu = (id: string, checked: boolean) => {
    setDichVuIds((prev) =>
      checked ? (prev.includes(id) ? prev : [...prev, id]) : prev.filter((item) => item !== id),
    );
  };

  const kiemTraForm = (override?: {
    maHopDong?: string;
    tenHopDong?: string;
    nhaCungCap?: string;
    giaTriRaw?: string;
    ngayKy?: string;
    ngayBatDau?: string;
    ngayHetHan?: string;
    emailLienHe?: string;
  }): LoiFormHopDong => {
    const cMa = (override?.maHopDong ?? maHopDong).trim();
    const cTen = (override?.tenHopDong ?? tenHopDong).trim();
    const cNcc = (override?.nhaCungCap ?? nhaCungCap).trim();
    const cGia = (override?.giaTriRaw ?? giaTriRaw).replace(/[^\d]/g, '');
    const cKy = override?.ngayKy ?? ngayKy;
    const cBd = override?.ngayBatDau ?? ngayBatDau;
    const cHh = override?.ngayHetHan ?? ngayHetHan;
    const cEmail = (override?.emailLienHe ?? emailLienHe).trim();

    const next: LoiFormHopDong = {};
    if (cMa.length < 2) {
      next.maHopDong = 'Vui lòng nhập mã hợp đồng (tối thiểu 2 ký tự).';
    }
    if (cTen.length < 2) {
      next.tenHopDong = 'Vui lòng nhập tên hợp đồng (tối thiểu 2 ký tự).';
    }
    if (cNcc.length < 2) {
      next.nhaCungCap = 'Vui lòng nhập tên nhà cung cấp (tối thiểu 2 ký tự).';
    }
    if (cGia) {
      const val = Number(cGia);
      if (!Number.isFinite(val) || val < 0 || val > 999_999_999_999_999) {
        next.giaTriVnd = 'Giá trị hợp đồng không hợp lệ.';
      }
    }
    if (!cKy) {
      next.ngayKy = 'Vui lòng chọn ngày ký hợp đồng.';
    }
    if (!cBd) {
      next.ngayBatDau = 'Vui lòng chọn ngày bắt đầu hiệu lực.';
    }
    if (!cHh) {
      next.ngayHetHan = 'Vui lòng chọn ngày hết hạn hợp đồng.';
    } else if (cBd && cHh < cBd) {
      next.ngayHetHan = 'Ngày hết hạn phải sau hoặc bằng ngày bắt đầu.';
    }
    if (cEmail && !kiemTraEmailHopLe(cEmail)) {
      next.emailLienHe = 'Địa chỉ email liên hệ không hợp lệ.';
    }
    return next;
  };

  const xuLySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (dangLuu || dangGuiNoiBo) return;
    setLoiChung(null);

    const nextLoi = kiemTraForm();
    setLoi(nextLoi);
    if (nextLoi.maHopDong) {
      maRef.current?.focus();
      return;
    }
    if (nextLoi.tenHopDong) {
      tenRef.current?.focus();
      return;
    }
    if (nextLoi.nhaCungCap) {
      nccRef.current?.focus();
      return;
    }
    if (nextLoi.giaTriVnd) {
      giaTriRef.current?.focus();
      return;
    }
    if (nextLoi.ngayKy) {
      ngayKyRef.current?.focus();
      return;
    }
    if (nextLoi.ngayBatDau) {
      ngayBdRef.current?.focus();
      return;
    }
    if (nextLoi.ngayHetHan) {
      ngayHhRef.current?.focus();
      return;
    }
    if (nextLoi.emailLienHe) {
      emailRef.current?.focus();
      return;
    }

    const giaTriDigits = giaTriRaw.replace(/[^\d]/g, '');
    const body: TaoHopDongDichVuDto = {
      maHopDong: maHopDong.trim(),
      tenHopDong: tenHopDong.trim(),
      nhaCungCap: nhaCungCap.trim(),
      giaTriVnd: giaTriDigits ? Number(giaTriDigits) : 0,
      ngayKy,
      ngayBatDau,
      ngayHetHan,
      trangThai,
      dichVuLienQuanIds: dichVuIds,
      nguoiPhuTrach: nguoiPhuTrach.trim() || undefined,
      emailLienHe: emailLienHe.trim() || null,
      ghiChu: ghiChu.trim() || null,
    };

    if (chinhSua && chinhSua.trangThai !== 'THANH_LY' && trangThai === 'THANH_LY') {
      setBodyChoThanhLy(body);
      return;
    }

    await thucHienLuu(body);
  };

  const thucHienLuu = async (body: TaoHopDongDichVuDto) => {
    setDangGuiNoiBo(true);
    try {
      await onLuu({ id: chinhSua?.id, body });
      setBodyChoThanhLy(null);
      onDong();
    } catch (err) {
      setBodyChoThanhLy(null);
      setLoiChung(layThongDiepLoiApi(err, 'Không thể lưu hợp đồng.'));
      cuonLenDauLoi();
    } finally {
      setDangGuiNoiBo(false);
    }
  };

  const dangBan = dangLuu || dangGuiNoiBo;

  return (
    <>
      <form
        onSubmit={(e) => void xuLySubmit(e)}
        noValidate
        className="relative flex min-h-0 flex-1 flex-col overflow-hidden"
      >
      <div
        ref={scrollRef}
        className="mac-scroll-clean min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-3.5 pb-[76px] pt-[56px] [scroll-padding-bottom:84px] [scroll-padding-top:64px] sm:px-4"
      >
        <AnimatedErrorBanner loi={loiChung ?? loiServer} />

        <FormSection tieuDe="Thông tin hợp đồng" batBuoc>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <FormField
              nhan="Mã hợp đồng"
              batBuoc
              htmlFor={`${formId}-ma`}
              loi={loi.maHopDong}
              loiId={`${formId}-ma-loi`}
            >
              <Input
                ref={maRef}
                id={`${formId}-ma`}
                value={maHopDong}
                placeholder="Ví dụ: HD-CNTT-2026-01"
                aria-invalid={Boolean(loi.maHopDong) || undefined}
                aria-describedby={loi.maHopDong ? `${formId}-ma-loi` : undefined}
                onChange={(e) => {
                  setMaHopDong(e.target.value);
                  if (loi.maHopDong) setLoi((p) => ({ ...p, maHopDong: undefined }));
                }}
                onBlur={() => setLoi((p) => ({ ...p, maHopDong: kiemTraForm().maHopDong }))}
              />
            </FormField>

            <FormField nhan="Trạng thái">
              <MacSelect
                value={trangThai}
                searchable={false}
                className="w-full"
                onChange={(v) => setTrangThai(v as 'HIEU_LUC' | 'THANH_LY')}
                options={[
                  { value: 'HIEU_LUC', label: 'Đang hiệu lực' },
                  { value: 'THANH_LY', label: 'Đã thanh lý' },
                ]}
                ariaLabel="Chọn trạng thái hợp đồng"
              />
            </FormField>
          </div>

          <FormField
            nhan="Tên hợp đồng"
            batBuoc
            htmlFor={`${formId}-ten`}
            loi={loi.tenHopDong}
            loiId={`${formId}-ten-loi`}
          >
            <Input
              ref={tenRef}
              id={`${formId}-ten`}
              value={tenHopDong}
              placeholder="Nhập tên hợp đồng dịch vụ..."
              aria-invalid={Boolean(loi.tenHopDong) || undefined}
              aria-describedby={loi.tenHopDong ? `${formId}-ten-loi` : undefined}
              onChange={(e) => {
                setTenHopDong(e.target.value);
                if (loi.tenHopDong) setLoi((p) => ({ ...p, tenHopDong: undefined }));
              }}
              onBlur={() => setLoi((p) => ({ ...p, tenHopDong: kiemTraForm().tenHopDong }))}
            />
          </FormField>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <FormField
              nhan="Nhà cung cấp"
              batBuoc
              htmlFor={`${formId}-ncc`}
              loi={loi.nhaCungCap}
              loiId={`${formId}-ncc-loi`}
            >
              <Input
                ref={nccRef}
                id={`${formId}-ncc`}
                value={nhaCungCap}
                placeholder="Tên đơn vị cung cấp"
                aria-invalid={Boolean(loi.nhaCungCap) || undefined}
                aria-describedby={loi.nhaCungCap ? `${formId}-ncc-loi` : undefined}
                onChange={(e) => {
                  setNhaCungCap(e.target.value);
                  if (loi.nhaCungCap) setLoi((p) => ({ ...p, nhaCungCap: undefined }));
                }}
                onBlur={() => setLoi((p) => ({ ...p, nhaCungCap: kiemTraForm().nhaCungCap }))}
              />
            </FormField>

            <FormField
              nhan="Giá trị (VNĐ)"
              htmlFor={`${formId}-gia-tri`}
              loi={loi.giaTriVnd}
              loiId={`${formId}-gia-tri-loi`}
            >
              <Input
                ref={giaTriRef}
                id={`${formId}-gia-tri`}
                kieuNhap="so-nguyen"
                maxLength={15}
                value={giaTriRaw}
                placeholder="0"
                aria-invalid={Boolean(loi.giaTriVnd) || undefined}
                aria-describedby={loi.giaTriVnd ? `${formId}-gia-tri-loi` : undefined}
                onChange={(e) => {
                  const digits = e.target.value.replace(/[^\d]/g, '').slice(0, 15);
                  setGiaTriRaw(digits);
                  if (loi.giaTriVnd) setLoi((p) => ({ ...p, giaTriVnd: undefined }));
                }}
                onBlur={() => setLoi((p) => ({ ...p, giaTriVnd: kiemTraForm().giaTriVnd }))}
              />
              {giaTriRaw && Number(giaTriRaw) > 0 ? (
                <p className="text-[length:var(--text-caption)] tabular-nums text-[var(--text-primary)] opacity-75">
                  {dinhDangTienVnd(Number(giaTriRaw))}
                </p>
              ) : null}
            </FormField>
          </div>
        </FormSection>

        <FormSection
          tieuDe="Thời hạn & dịch vụ áp dụng"
          hanhDong={
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="min-h-[28px] md:min-h-[28px] px-2 text-[length:var(--text-caption)] text-[var(--primary)]"
              onClick={() => {
                const goc = ngayHetHan && ngayHetHan > ngayHienTaiIso ? ngayHetHan : ngayHienTaiIso;
                setNgayHetHan(congNamIso(goc, 1));
                setLoi((p) => ({ ...p, ngayHetHan: undefined }));
              }}
            >
              +1 năm
            </Button>
          }
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <FormField
              nhan="Ngày ký"
              batBuoc
              htmlFor={`${formId}-ngay-ky`}
              loi={loi.ngayKy}
              loiId={`${formId}-ngay-ky-loi`}
            >
              <MacDatePicker
                ref={ngayKyRef}
                id={`${formId}-ngay-ky`}
                value={ngayKy}
                ariaLabel="Chọn ngày ký hợp đồng"
                aria-invalid={Boolean(loi.ngayKy) || undefined}
                aria-describedby={loi.ngayKy ? `${formId}-ngay-ky-loi` : undefined}
                onChange={(iso) => {
                  setNgayKy(iso);
                  if (loi.ngayKy) setLoi((p) => ({ ...p, ngayKy: undefined }));
                }}
              />
            </FormField>

            <FormField
              nhan="Ngày bắt đầu"
              batBuoc
              htmlFor={`${formId}-ngay-bd`}
              loi={loi.ngayBatDau}
              loiId={`${formId}-ngay-bd-loi`}
            >
              <MacDatePicker
                ref={ngayBdRef}
                id={`${formId}-ngay-bd`}
                value={ngayBatDau}
                ariaLabel="Chọn ngày bắt đầu hiệu lực"
                aria-invalid={Boolean(loi.ngayBatDau) || undefined}
                aria-describedby={loi.ngayBatDau ? `${formId}-ngay-bd-loi` : undefined}
                onChange={(iso) => {
                  setNgayBatDau(iso);
                  const res = kiemTraForm({ ngayBatDau: iso });
                  setLoi((p) => ({ ...p, ngayBatDau: undefined, ngayHetHan: res.ngayHetHan }));
                }}
              />
            </FormField>

            <FormField
              nhan="Ngày hết hạn"
              batBuoc
              htmlFor={`${formId}-ngay-hh`}
              loi={loi.ngayHetHan}
              loiId={`${formId}-ngay-hh-loi`}
            >
              <MacDatePicker
                ref={ngayHhRef}
                id={`${formId}-ngay-hh`}
                value={ngayHetHan}
                align="end"
                ariaLabel="Chọn ngày hết hạn hợp đồng"
                aria-invalid={Boolean(loi.ngayHetHan) || undefined}
                aria-describedby={loi.ngayHetHan ? `${formId}-ngay-hh-loi` : undefined}
                onChange={(iso) => {
                  setNgayHetHan(iso);
                  const res = kiemTraForm({ ngayHetHan: iso });
                  setLoi((p) => ({ ...p, ngayHetHan: res.ngayHetHan }));
                }}
              />
            </FormField>
          </div>

          {danhMucChonDuoc.length > 0 ? (
            <FormField nhan="Dịch vụ áp dụng">
              <div className="grid grid-cols-1 gap-x-4 gap-y-2 pt-0.5 sm:grid-cols-2">
                {danhMucChonDuoc.map((dm) => (
                  <label
                    key={dm.id}
                    className="inline-flex cursor-pointer select-none items-center gap-2 text-[length:var(--text-label)] text-[var(--text-primary)]"
                  >
                    <Checkbox
                      checked={dichVuIds.includes(dm.id)}
                      onCheckedChange={(v) => toggleDichVu(dm.id, Boolean(v))}
                    />
                    <span className="truncate">{dm.tenDichVu}</span>
                  </label>
                ))}
              </div>
            </FormField>
          ) : null}
        </FormSection>

        <FormSection tieuDe="Phụ trách & ghi chú">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <FormField nhan="Người phụ trách" htmlFor={`${formId}-phu-trach`}>
              <Input
                id={`${formId}-phu-trach`}
                value={nguoiPhuTrach}
                placeholder="Nhập họ tên người phụ trách"
                onChange={(e) => setNguoiPhuTrach(e.target.value)}
              />
            </FormField>

            <FormField
              nhan="Email liên hệ"
              htmlFor={`${formId}-email`}
              loi={loi.emailLienHe}
              loiId={`${formId}-email-loi`}
            >
              <Input
                ref={emailRef}
                id={`${formId}-email`}
                type="email"
                value={emailLienHe}
                placeholder="email@donvi.vn"
                aria-invalid={Boolean(loi.emailLienHe) || undefined}
                aria-describedby={loi.emailLienHe ? `${formId}-email-loi` : undefined}
                onChange={(e) => {
                  setEmailLienHe(e.target.value);
                  if (loi.emailLienHe) setLoi((p) => ({ ...p, emailLienHe: undefined }));
                }}
                onBlur={() => setLoi((p) => ({ ...p, emailLienHe: kiemTraForm().emailLienHe }))}
              />
            </FormField>
          </div>

          <FormField nhan="Ghi chú" htmlFor={`${formId}-ghi-chu`}>
            <Textarea
              id={`${formId}-ghi-chu`}
              rows={2}
              value={ghiChu}
              placeholder="Điều khoản bảo trì, phạm vi gói bản quyền..."
              onChange={(e) => setGhiChu(e.target.value)}
            />
          </FormField>
        </FormSection>
      </div>

      <DialogScrollEdge viTri="bottom" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 px-3.5 pb-3.5 pt-4 sm:px-4">
        <FormActions className="pointer-events-auto gap-2 pt-0">
          <Button
            type="button"
            variant="control"
            onClick={onDong}
            disabled={dangBan}
            className="min-w-[80px] font-medium"
          >
            Hủy
          </Button>
          <Button
            type="submit"
            variant="primary"
            dangTai={dangBan}
            className="min-w-[132px]">
            {chinhSua ? 'Lưu thay đổi' : 'Thêm hợp đồng'}
          </Button>
        </FormActions>
      </div>
    </form>

      <ConfirmDestructiveDialog
        open={Boolean(bodyChoThanhLy)}
        onOpenChange={(next) => {
          if (!next && !dangBan) setBodyChoThanhLy(null);
        }}
        tieuDe={
          bodyChoThanhLy
            ? `Thanh lý "${bodyChoThanhLy.maHopDong}"?`
            : 'Thanh lý hợp đồng?'
        }
        moTa={
          bodyChoThanhLy
            ? `Hợp đồng "${bodyChoThanhLy.tenHopDong}" sẽ ngừng theo dõi hết hạn.`
            : ''
        }
        nhanXacNhan="Thanh lý"
        bienThe="destructive"
        dangXuLy={dangBan}
        onConfirm={() => {
          if (!bodyChoThanhLy) return;
          void thucHienLuu(bodyChoThanhLy);
        }}
      />
    </>
  );
}

export function HopDongFormDialog({
  open,
  onOpenChange,
  chinhSua,
  danhMucDichVu,
  ngayHienTaiIso,
  dangLuu = false,
  loiServer,
  onLuu,
}: HopDongFormDialogProps) {
  const sessionKey = useDialogSessionKey(open, chinhSua?.id ?? 'them-hop-dong');
  const item = useDialogValue(chinhSua, open);

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (dangLuu) return;
        onOpenChange(next);
      }}
    >
      <DialogContent
        onOpenAutoFocus={(e) => {
          e.preventDefault();
          (e.currentTarget as HTMLElement).focus();
        }}
        className="flex max-w-[620px] flex-col overflow-hidden p-0"
      >
        <DialogScrollEdge viTri="top" />
        <DialogHeader className="pointer-events-none absolute inset-x-0 top-0 z-20 mb-0 px-4 pb-2 pt-3.5 pr-12 sm:px-4 sm:pt-3.5 sm:pr-12">
          <DialogTitle className="truncate pr-12">
            {item ? `Chỉnh sửa ${item.maHopDong}` : 'Thêm hợp đồng'}
          </DialogTitle>
          <DialogDescription className="sr-only">
            Quản lý thông tin hợp đồng dịch vụ, thời hạn hiệu lực và phạm vi dịch vụ liên quan
          </DialogDescription>
        </DialogHeader>

        <HopDongFormNoiDung
          key={sessionKey}
          chinhSua={item}
          danhMucDichVu={danhMucDichVu}
          ngayHienTaiIso={ngayHienTaiIso}
          dangLuu={dangLuu}
          loiServer={loiServer}
          onDong={() => onOpenChange(false)}
          onLuu={onLuu}
        />
      </DialogContent>
    </Dialog>
  );
}

/* ============================================================================
 * 2. Bảng quản lý Hợp đồng (Tab Hợp đồng)
 * ============================================================================ */

export interface HopDongPanelProps {
  hopDongList: ReadonlyArray<HopDongDichVu>;
  danhMucDichVu: ReadonlyArray<DinhNghiaDichVu>;
  danhMucMap: ReadonlyMap<string, DinhNghiaDichVu>;
  ngayHienTaiIso: string;
  coQuyenQuanLy: boolean;
  dangHienThiMobile?: boolean;
  moForm: boolean;
  onMoFormChange: (open: boolean) => void;
  hopDongDangSua?: HopDongDichVu | null;
  onHopDongDangSuaChange?: (hd: HopDongDichVu | null) => void;
  dangLuu?: boolean;
  dangXoa?: boolean;
  loiServer?: string | null;
  onXemChiTiet: (hd: HopDongDichVu) => void;
  onLuuHopDong: (payload: {
    id?: string;
    body: TaoHopDongDichVuDto | CapNhatHopDongDichVuDto;
  }) => Promise<void> | void;
  onXoaHopDong: (id: string) => Promise<void> | void;
}

export const HopDongPanel = memo(function HopDongPanel({
  hopDongList,
  danhMucDichVu,
  danhMucMap,
  ngayHienTaiIso,
  coQuyenQuanLy,
  dangHienThiMobile = true,
  moForm,
  onMoFormChange,
  hopDongDangSua,
  onHopDongDangSuaChange,
  dangLuu = false,
  dangXoa = false,
  loiServer,
  onXemChiTiet,
  onLuuHopDong,
  onXoaHopDong,
}: HopDongPanelProps) {
  const [tuKhoa, setTuKhoa] = useState('');
  const [locTrangThai, setLocTrangThai] = useState<LocTrangThaiHopDong>('TAT_CA');
  const [moLocMobile, setMoLocMobile] = useState(false);
  const [moLocDesktop, setMoLocDesktop] = useState(false);
  const [noiBoDangSua, setNoiBoDangSua] = useState<HopDongDichVu | null>(null);
  const [xacNhanXoa, setXacNhanXoa] = useState<HopDongDichVu | null>(null);

  const { openSearch: moTimKiemHeader } = useMobileHeaderSearch(
    dangHienThiMobile
      ? {
          value: tuKhoa,
          placeholder: 'Tìm mã, tên hợp đồng, nhà cung cấp...',
          ariaLabel: 'Tìm hợp đồng theo mã, tên hoặc nhà cung cấp',
          onValueChange: setTuKhoa,
          onClear: () => setTuKhoa(''),
        }
      : null,
  );

  const isMobile = useIsMobile();
  const dangSuaHienTai =
    hopDongDangSua !== undefined ? hopDongDangSua : noiBoDangSua;
  const datDangSua = (next: HopDongDichVu | null) => {
    if (onHopDongDangSuaChange) {
      onHopDongDangSuaChange(next);
    } else {
      setNoiBoDangSua(next);
    }
  };

  const danhSachLoc = useMemo(() => {
    return hopDongList
      .filter((hd) => {
        const ttHieuLuc = tinhTrangThaiHopDongHieuLuc(hd, ngayHienTaiIso);
        if (locTrangThai !== 'TAT_CA' && ttHieuLuc !== locTrangThai) return false;
        return khopTimKiemHopDong(hd, tuKhoa);
      })
      .sort((a, b) => a.ngayHetHan.localeCompare(b.ngayHetHan));
  }, [hopDongList, ngayHienTaiIso, locTrangThai, tuKhoa]);

  const coLoc = Boolean(tuKhoa.trim()) || locTrangThai !== 'TAT_CA';

  const tomTatDichVu = (ids: ReadonlyArray<string>): { ngan: string; dayDu: string } => {
    if (ids.length === 0) return { ngan: '—', dayDu: '' };
    const names = ids.map((id) => danhMucMap.get(id)?.tenDichVu ?? id);
    const dayDu = names.join(', ');
    if (names.length <= 2) return { ngan: names.join(' · '), dayDu };
    return {
      ngan: `${names[0]} · ${names[1]} (+${dinhDangSo(names.length - 2)})`,
      dayDu,
    };
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3">
      {dangHienThiMobile ? (
        <MobileTopPillActions>
          <MobileTopPillButton ariaLabel="Tìm kiếm hợp đồng" onClick={moTimKiemHeader}>
            <Search className="h-[19px] w-[19px]" aria-hidden="true" />
          </MobileTopPillButton>
          <MobileTopPillButton
            ariaLabel="Lọc trạng thái hợp đồng"
            badgeCount={locTrangThai !== 'TAT_CA' ? 1 : 0}
            onClick={() => setMoLocMobile(true)}
          >
            <Filter filled={locTrangThai !== 'TAT_CA'} className="h-[19px] w-[19px]" aria-hidden="true" />
          </MobileTopPillButton>
        </MobileTopPillActions>
      ) : null}

      <MobileBottomSheet
        open={moLocMobile}
        onOpenChange={setMoLocMobile}
        title="Lọc hợp đồng"
        footer={
          <div className="flex items-center gap-2.5">
            {locTrangThai !== 'TAT_CA' ? (
              <Button
                type="button"
                variant="outline"
                size="lg"
                className="flex-1 rounded-full"
                onClick={() => {
                  setLocTrangThai('TAT_CA');
                  setMoLocMobile(false);
                }}
              >
                Đặt lại
              </Button>
            ) : null}
            <Button
              type="button"
              size="lg"
              className="flex-1 rounded-full"
              onClick={() => setMoLocMobile(false)}
            >
              Áp dụng
            </Button>
          </div>
        }
      >
        <div className="space-y-3 py-1">
          <TableFilterField label="Trạng thái">
            <MacSelect
              size="md"
              searchable={false}
              value={locTrangThai}
              onChange={(v) => {
                setLocTrangThai(v as LocTrangThaiHopDong);
                setMoLocMobile(false);
              }}
              options={TUY_CHON_LOC_TRANG_THAI}
              ariaLabel="Lọc hợp đồng theo trạng thái"
              className="w-full"
            />
          </TableFilterField>
        </div>
      </MobileBottomSheet>

      <TableToolbar
        wrap
        className="hidden md:block"
        search={
          <MacSearchInput
            value={tuKhoa}
            onValueChange={setTuKhoa}
            onClear={() => setTuKhoa('')}
            placeholder="Tìm mã, tên hợp đồng, nhà cung cấp..."
            aria-label="Tìm hợp đồng theo mã, tên hoặc nhà cung cấp"
          />
        }
        filter={
          <>
            {locTrangThai !== 'TAT_CA' ? (
              <TableClearFilterButton onClick={() => setLocTrangThai('TAT_CA')} />
            ) : null}
            <TableFilterButton
              title="Bộ lọc hợp đồng"
              open={moLocDesktop}
              onOpenChange={setMoLocDesktop}
              activeCount={locTrangThai !== 'TAT_CA' ? 1 : 0}
              onReset={() => setLocTrangThai('TAT_CA')}
            >
              <TableFilterField label="Trạng thái">
                <MacSelect
                  size="md"
                  searchable={false}
                  value={locTrangThai}
                  onChange={(v) => setLocTrangThai(v as LocTrangThaiHopDong)}
                  options={TUY_CHON_LOC_TRANG_THAI}
                  ariaLabel="Lọc hợp đồng theo trạng thái"
                  className="w-full"
                />
              </TableFilterField>
            </TableFilterButton>
          </>
        }
      />

      <div className="flex items-center justify-between gap-2 px-1 text-[length:var(--text-caption)] tabular-nums text-[var(--text-primary)] md:hidden">
        <span className="truncate font-medium opacity-75">
          {`${dinhDangSo(danhSachLoc.length)} hợp đồng`}
        </span>
        {coLoc ? (
          <button
            type="button"
            onClick={() => {
              setTuKhoa('');
              setLocTrangThai('TAT_CA');
            }}
            className="shrink-0 cursor-pointer font-medium text-[var(--primary)]"
          >
            Đặt lại
          </button>
        ) : null}
      </div>

      <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-[var(--radius-mobile-card)] bg-[var(--tg-mobile-card)] shadow-[var(--tg-card-shadow)] md:-mx-4 md:-mb-8 md:rounded-none md:border-t md:border-[var(--border)] md:bg-[var(--bg-canvas)] md:shadow-none lg:-mx-6 lg:-mb-3">
        {danhSachLoc.length === 0 ? (
          <EmptyState
            minhHoa={hopDongList.length === 0 ? 'trang-thai/hop-dong' : 'bo-loc/hop-dong'}
            tieuDe={
              hopDongList.length === 0
                ? 'Chưa có hợp đồng dịch vụ'
                : 'Không tìm thấy hợp đồng phù hợp'
            }
            moTa={
              hopDongList.length === 0
                ? 'Thêm hợp đồng để liên kết với dịch vụ nhân viên và theo dõi thời hạn gia hạn.'
                : 'Thử đổi từ khóa hoặc nhấn "Đặt lại" để xem toàn bộ hợp đồng.'
            }
            hanhDong={
              coLoc ? (
                <TableClearFilterButton
                  variant="control"
                  onClick={() => {
                    setTuKhoa('');
                    setLocTrangThai('TAT_CA');
                  }}
                />
              ) : coQuyenQuanLy ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    datDangSua(null);
                    onMoFormChange(true);
                  }}
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Thêm hợp đồng</span>
                </Button>
              ) : undefined
            }
            className="!rounded-none !bg-transparent !shadow-none min-h-[260px] md:min-h-[calc(100dvh-250px)] lg:min-h-0"
          />
        ) : !isMobile ? (
            /* Bảng Desktop */
            <div className="mac-scroll-clean hidden min-h-0 flex-1 overflow-x-auto bg-[var(--bg-canvas)] md:block lg:overflow-auto lg:overscroll-contain">
              <DataTable className="table-fixed min-w-[780px]">
                <DataTableHead>
                  <tr>
                    <DataTableTh className="pl-4 lg:pl-6">Hợp đồng</DataTableTh>
                    <DataTableTh className="w-[18%]">Nhà cung cấp</DataTableTh>
                    <DataTableTh className="w-[16%]">Dịch vụ liên quan</DataTableTh>
                    <DataTableTh className="w-[140px]">Thời hạn</DataTableTh>
                    <DataTableTh className="w-[120px] text-right">Giá trị</DataTableTh>
                    <DataTableTh className="w-[120px]">Trạng thái</DataTableTh>
                    <DataTableTh
                      className={cn(
                        'whitespace-nowrap pl-2 pr-4 text-right lg:pr-6',
                        coQuyenQuanLy ? 'w-[144px]' : 'w-[80px]',
                      )}
                    >
                      Thao tác
                    </DataTableTh>
                  </tr>
                </DataTableHead>
                <DataTableBody>
                  {danhSachLoc.map((hd, index) => {
                    const ttHieuLuc = tinhTrangThaiHopDongHieuLuc(hd, ngayHienTaiIso);
                    const conLai =
                      ttHieuLuc === 'THANH_LY'
                        ? null
                        : dinhDangThoiGianConLai(hd.ngayHetHan, ngayHienTaiIso);
                    const dvText = tomTatDichVu(hd.dichVuLienQuanIds);

                    return (
                      <DataTableRow
                        key={hd.id}
                        onClick={() => onXemChiTiet(hd)}
                        className={cn(
                          'cursor-pointer',
                          index % 2 === 0 ? 'bg-[var(--bg-canvas)]' : 'bg-[var(--bg-row-alt)]',
                        )}
                      >
                        <DataTableTd className="pl-4 lg:pl-6">
                          <p className="truncate font-mono text-[length:var(--text-caption)] font-medium text-[var(--primary)] tabular-nums">
                            {hd.maHopDong}
                          </p>
                          <p
                            title={hd.tenHopDong}
                            className="mt-0.5 truncate text-[length:var(--text-label)] font-medium text-[var(--text-primary)]"
                          >
                            {hd.tenHopDong}
                          </p>
                        </DataTableTd>

                        <DataTableTd>
                          <p
                            title={hd.nhaCungCap}
                            className="truncate text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-85"
                          >
                            {hd.nhaCungCap}
                          </p>
                        </DataTableTd>

                        <DataTableTd>
                          <p
                            title={dvText.dayDu || undefined}
                            className={cn(
                              'truncate text-[length:var(--text-caption)] text-[var(--text-primary)]',
                              dvText.ngan === '—' ? 'opacity-65' : 'opacity-75',
                            )}
                          >
                            {dvText.ngan}
                          </p>
                        </DataTableTd>

                        <DataTableTd>
                          <p className="text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-75 tabular-nums">
                            Hết hạn {dinhDangNgayIso(hd.ngayHetHan)}
                          </p>
                          {conLai ? (
                            <p
                              className={cn(
                                'mt-0.5 text-[length:var(--text-caption)] font-medium tabular-nums',
                                conLai.mucDo === 'danger' && 'text-[var(--error)]',
                                conLai.mucDo === 'warning' && 'text-[var(--warning)]',
                                conLai.mucDo === 'info' && 'text-[var(--info)]',
                                conLai.mucDo === 'ok' && 'text-[var(--success)]',
                              )}
                            >
                              {conLai.nhan}
                            </p>
                          ) : null}
                        </DataTableTd>

                        <DataTableTd className="whitespace-nowrap text-right text-[length:var(--text-caption)] font-medium text-[var(--text-primary)] tabular-nums">
                          {dinhDangTienVnd(hd.giaTriVnd)}
                        </DataTableTd>

                        <DataTableTd className="whitespace-nowrap">
                          <TrangThaiHopDongHienThi trangThai={ttHieuLuc} />
                        </DataTableTd>

                        <DataTableTd
                          className="whitespace-nowrap pl-2 pr-4 text-right lg:pr-6"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="inline-flex items-center justify-end gap-0.5">
                            <TableActionIconButton
                              tooltip="Xem chi tiết"
                              nhan={`Xem chi tiết ${hd.maHopDong}`}
                              icon={<Eye className="h-3.5 w-3.5" aria-hidden="true" />}
                              onClick={() => onXemChiTiet(hd)}
                            />
                            {coQuyenQuanLy ? (
                              <>
                                <TableActionIconButton
                                  tooltip="Chỉnh sửa"
                                  nhan={`Chỉnh sửa ${hd.maHopDong}`}
                                  icon={<Edit className="h-3.5 w-3.5" aria-hidden="true" />}
                                  onClick={() => {
                                    datDangSua(hd);
                                    onMoFormChange(true);
                                  }}
                                />
                                <TableActionIconButton
                                  tooltip="Xóa hợp đồng"
                                  nhan={`Xóa hợp đồng ${hd.maHopDong}`}
                                  tone="danger"
                                  icon={<Trash2 className="h-3.5 w-3.5" aria-hidden="true" />}
                                  onClick={() => setXacNhanXoa(hd)}
                                />
                              </>
                            ) : null}
                          </div>
                        </DataTableTd>
                      </DataTableRow>
                    );
                  })}
                </DataTableBody>
              </DataTable>
            </div>
        ) : (
            /* Danh sách Mobile — thẻ trắng thoáng chuẩn Telegram, không kẻ sọc xám */
            <div className="flex-1 divide-y divide-[var(--tg-mobile-hairline)] md:hidden">
              {danhSachLoc.map((hd) => {
                const ttHieuLuc = tinhTrangThaiHopDongHieuLuc(hd, ngayHienTaiIso);
                const conLai =
                  ttHieuLuc === 'THANH_LY'
                    ? null
                    : dinhDangThoiGianConLai(hd.ngayHetHan, ngayHienTaiIso);
                return (
                  <div
                    key={hd.id}
                    className="space-y-2.5 px-[var(--tg-row-px)] py-[var(--tg-row-py)]"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onXemChiTiet(hd)}
                        className="min-w-0 flex-1 cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-[var(--primary)]"
                      >
                        <p className="font-mono text-[length:var(--text-caption)] font-medium text-[var(--primary)] tabular-nums">
                          {hd.maHopDong}
                        </p>
                        <p className="mt-0.5 text-[length:var(--text-label)] font-medium text-[var(--text-primary)]">
                          {hd.tenHopDong}
                        </p>
                        <p className="mt-0.5 truncate text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-75">
                          {hd.nhaCungCap} · {dinhDangTienVnd(hd.giaTriVnd)}
                        </p>
                      </button>
                      <TrangThaiHopDongHienThi trangThai={ttHieuLuc} />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-[length:var(--text-caption)]">
                      <div className="tabular-nums">
                        <span className="text-[var(--text-primary)] opacity-75">
                          Hết hạn {dinhDangNgayIso(hd.ngayHetHan)}
                        </span>
                        {conLai ? (
                          <span
                            className={cn(
                              'ml-1.5 font-medium',
                              conLai.mucDo === 'danger' && 'text-[var(--error)]',
                              conLai.mucDo === 'warning' && 'text-[var(--warning)]',
                              conLai.mucDo === 'info' && 'text-[var(--info)]',
                              conLai.mucDo === 'ok' && 'text-[var(--success)]',
                            )}
                          >
                            ({conLai.nhan})
                          </span>
                        ) : null}
                      </div>

                      <div className="flex items-center gap-0.5">
                        <TableActionIconButton
                          tooltip="Xem chi tiết"
                          nhan={`Xem chi tiết ${hd.maHopDong}`}
                          icon={<Eye className="h-4 w-4" aria-hidden="true" />}
                          onClick={() => onXemChiTiet(hd)}
                        />
                        {coQuyenQuanLy ? (
                          <>
                            <TableActionIconButton
                              tooltip="Chỉnh sửa"
                              nhan={`Chỉnh sửa ${hd.maHopDong}`}
                              icon={<Edit className="h-4 w-4" aria-hidden="true" />}
                              onClick={() => {
                                datDangSua(hd);
                                onMoFormChange(true);
                              }}
                            />
                            <TableActionIconButton
                              tooltip="Xóa hợp đồng"
                              nhan={`Xóa hợp đồng ${hd.maHopDong}`}
                              tone="danger"
                              icon={<Trash2 className="h-4 w-4" aria-hidden="true" />}
                              onClick={() => setXacNhanXoa(hd)}
                            />
                          </>
                        ) : null}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
        )}
      </div>

      <HopDongFormDialog
        open={moForm}
        onOpenChange={(next) => {
          onMoFormChange(next);
          if (!next) datDangSua(null);
        }}
        chinhSua={dangSuaHienTai}
        danhMucDichVu={danhMucDichVu}
        ngayHienTaiIso={ngayHienTaiIso}
        dangLuu={dangLuu}
        loiServer={loiServer}
        onLuu={onLuuHopDong}
      />

      <ConfirmDestructiveDialog
        open={Boolean(xacNhanXoa)}
        onOpenChange={(next) => {
          if (!next) setXacNhanXoa(null);
        }}
        tieuDe={xacNhanXoa ? `Xóa hợp đồng "${xacNhanXoa.maHopDong}"?` : 'Xóa hợp đồng?'}
        moTa={
          xacNhanXoa
            ? `Hợp đồng "${xacNhanXoa.tenHopDong}" sẽ bị xóa và gỡ khỏi các dịch vụ.`
            : ''
        }
        nhanXacNhan="Xóa hợp đồng"
        bienThe="destructive"
        dangXuLy={dangXoa}
        onConfirm={() => {
          const targetId = xacNhanXoa?.id;
          if (!targetId) return;
          void Promise.resolve(onXoaHopDong(targetId)).then(
            () => setXacNhanXoa(null),
            () => undefined,
          );
        }}
      />
    </div>
  );
});

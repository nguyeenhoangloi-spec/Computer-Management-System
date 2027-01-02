'use client';

import { memo, useMemo, useRef, useState } from 'react';
import { IconDichVuCntt } from '@/components/dich-vu-cntt/icon-dich-vu-cntt';
import {
  TonePillBadge,
  TrangThaiDichVuBadge,
} from '@/components/dich-vu-cntt/trang-thai-dich-vu-badge';
import {
  Building2,
  Clock,
  Edit,
  Filter,
  InfinityIcon,
  Layers,
  Pause,
  Play,
  Plus,
  Search,
  Trash2,
  User,
} from '@/components/icons/qltsbv-icons';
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
} from '@/components/ui/form-section';
import { Input } from '@/components/ui/input';
import { MacFluidDisclosure } from '@/components/ui/mac-fluid-disclosure';
import { MacSearchInput } from '@/components/ui/mac-search-input';
import { MacSelect } from '@/components/ui/mac-select';
import { MobileBottomSheet } from '@/components/ui/mobile-bottom-sheet';
import {
  TableActionIconButton,
  tableActionIconClass,
} from '@/components/ui/table-action-button';
import { TableClearFilterButton, TableFilterButton, TableFilterField, TableToolbar } from '@/components/ui/table-toolbar';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { useIsMobile } from '@/hooks/use-mobile-viewport';
import { boDauTiengViet } from '@/lib/dich-vu-cntt/cccd-qr';
import {
  laDichVuDangCapTaiKhoa,
  parseDanhSachEmail,
  taoIdDichVuTuTen,
  taoMaDichVuTiepTheo,
  timEmailKhongHopLe,
  type DichVuHeThong,
  type DinhNghiaDichVu,
  type DinhNghiaTruongDichVu,
  type KieuTruongDichVu,
  type NhanVienDichVu,
  type PhamViDichVu,
  type TaoDanhMucDichVuDto,
} from '@/lib/dich-vu-cntt/types';
import { dinhDangSo } from '@/lib/format';
import { cn } from '@/lib/utils';

const NHAN_KIEU_TRUONG: Record<KieuTruongDichVu, string> = {
  text: 'Văn bản',
  email: 'Email',
  url: 'Đường dẫn URL',
  number: 'Số',
  date: 'Ngày tháng',
  select: 'Danh sách chọn',
};

const TUY_CHON_KIEU_TRUONG = (Object.keys(NHAN_KIEU_TRUONG) as KieuTruongDichVu[]).map((k) => ({
  value: k,
  label: NHAN_KIEU_TRUONG[k],
}));

function taoMaTruongHopLe(
  nhan: string,
  index: number,
  daTonTai: Set<string>,
): string {
  const words = boDauTiengViet(nhan)
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  let base = words
    .map((word, idx) => (idx === 0 ? word : word.charAt(0).toUpperCase() + word.slice(1)))
    .join('')
    .slice(0, 56);

  if (!base) {
    base = `truong${index + 1}`;
  } else if (!/^[a-zA-Z]/.test(base)) {
    base = `f${base}`;
  }

  let ungVien = base;
  let hauTo = 2;
  while (daTonTai.has(ungVien.toLowerCase())) {
    ungVien = `${base}_${hauTo}`;
    hauTo += 1;
  }
  daTonTai.add(ungVien.toLowerCase());
  return ungVien;
}

interface TruongDraft {
  id: string;
  /** Giữ nguyên mã trường khi chỉnh sửa trường đã có để không mất dữ liệu giaTriTruong đã lưu */
  maTruong?: string;
  nhan: string;
  loai: KieuTruongDichVu;
  placeholder: string;
  tuyChonRaw: string;
  batBuoc: boolean;
  hienThiTomTat: boolean;
}

interface LoiFormDanhMuc {
  tenDichVu?: string;
  nhanThongTinChinh?: string;
  emailThongBao?: string;
  truong?: Record<string, { nhan?: string; tuyChon?: string }>;
}

export interface LuuDanhMucDichVuPayload {
  id?: string;
  body: TaoDanhMucDichVuDto;
}

export interface DanhMucDichVuDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  chinhSua: DinhNghiaDichVu | null;
  danhMucHienTai: ReadonlyArray<DinhNghiaDichVu>;
  dangLuu?: boolean;
  loiServer?: string | null;
  onLuu: (payload: LuuDanhMucDichVuPayload) => Promise<void> | void;
}

export interface DanhMucDichVuPanelProps {
  danhMucDichVu: ReadonlyArray<DinhNghiaDichVu>;
  nhanVienList: ReadonlyArray<NhanVienDichVu>;
  dichVuHeThongList: ReadonlyArray<DichVuHeThong>;
  coQuyenQuanLy: boolean;
  dangHienThiMobile?: boolean;
  moForm: boolean;
  onMoFormChange: (open: boolean) => void;
  dangLuu?: boolean;
  dangXuLyTrangThai?: boolean;
  dangXoa?: boolean;
  loiServer?: string | null;
  onLuuDichVu: (payload: LuuDanhMucDichVuPayload) => Promise<void> | void;
  onDoiTrangThaiSuDung: (dichVuId: string, dangSuDung: boolean) => Promise<void> | void;
  onXoaDichVu: (dichVuId: string) => Promise<void> | void;
}

function DanhMucDichVuFormNoiDung({
  chinhSua,
  danhMucHienTai,
  dangLuu = false,
  loiServer,
  onDong,
  onLuu,
}: {
  chinhSua: DinhNghiaDichVu | null;
  danhMucHienTai: ReadonlyArray<DinhNghiaDichVu>;
  dangLuu?: boolean;
  loiServer?: string | null;
  onDong: () => void;
  onLuu: (payload: LuuDanhMucDichVuPayload) => Promise<void> | void;
}) {
  const isEdit = Boolean(chinhSua);
  const [tenDichVu, setTenDichVu] = useState(chinhSua?.tenDichVu ?? '');
  const [nhanThongTinChinh, setNhanThongTinChinh] = useState(
    chinhSua?.nhanThongTinChinh ?? 'Thông tin quản lý',
  );
  const [moTaQuanLy, setMoTaQuanLy] = useState(chinhSua?.moTaQuanLy ?? '');
  const [phamVi, setPhamVi] = useState<PhamViDichVu>(chinhSua?.phamVi ?? 'CA_NHAN');
  const [macDinhCoThoiHan, setMacDinhCoThoiHan] = useState<boolean>(
    chinhSua?.macDinhCoThoiHan ?? true,
  );
  const [macDinhHienThiNhanVien, setMacDinhHienThiNhanVien] = useState<boolean>(
    chinhSua?.macDinhHienThiNhanVien ?? false,
  );
  const [nguoiPhuTrach, setNguoiPhuTrach] = useState(chinhSua?.nguoiPhuTrachMacDinh ?? '');
  const [emailThongBaoRaw, setEmailThongBaoRaw] = useState(
    chinhSua?.emailThongBaoMacDinh?.join(', ') ?? '',
  );

  const [truongList, setTruongList] = useState<TruongDraft[]>(() =>
    (chinhSua?.truongThongTin ?? []).map((t) => ({
      id: t.id,
      maTruong: t.maTruong,
      nhan: t.nhan,
      loai: t.loai,
      placeholder: t.placeholder ?? '',
      tuyChonRaw: t.tuyChon?.join(', ') ?? '',
      batBuoc: Boolean(t.batBuoc),
      hienThiTomTat: t.hienThiTomTat !== false,
    })),
  );

  const [loi, setLoi] = useState<LoiFormDanhMuc>({});
  const [truongCanXoa, setTruongCanXoa] = useState<TruongDraft | null>(null);
  const tenRef = useRef<HTMLInputElement | null>(null);
  const nhanChinhRef = useRef<HTMLInputElement | null>(null);
  const emailRef = useRef<HTMLInputElement | null>(null);
  const truongNhanRefs = useRef<Record<string, HTMLInputElement | null>>({});
  const truongTuyChonRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const themTruongMoi = () => {
    setTruongList((prev) => [
      ...prev,
      {
        id: `tr-${Date.now()}-${prev.length + 1}`,
        nhan: '',
        loai: 'text',
        placeholder: '',
        tuyChonRaw: '',
        batBuoc: false,
        hienThiTomTat: true,
      },
    ]);
  };

  const capNhatTruong = (id: string, patch: Partial<TruongDraft>) => {
    setTruongList((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)));
    if (patch.nhan !== undefined || patch.tuyChonRaw !== undefined || patch.loai !== undefined) {
      setLoi((prev) => {
        if (!prev.truong?.[id]) return prev;
        const nextTruong = { ...prev.truong };
        const current = { ...nextTruong[id] };
        if (patch.nhan !== undefined) delete current.nhan;
        if (patch.tuyChonRaw !== undefined || patch.loai !== undefined) delete current.tuyChon;
        if (!current.nhan && !current.tuyChon) {
          delete nextTruong[id];
        } else {
          nextTruong[id] = current;
        }
        return { ...prev, truong: Object.keys(nextTruong).length > 0 ? nextTruong : undefined };
      });
    }
  };

  const xoaTruong = (id: string) => {
    setTruongList((prev) => prev.filter((t) => t.id !== id));
    setLoi((prev) => {
      if (!prev.truong?.[id]) return prev;
      const nextTruong = { ...prev.truong };
      delete nextTruong[id];
      return { ...prev, truong: Object.keys(nextTruong).length > 0 ? nextTruong : undefined };
    });
  };

  const yeuCauXoaTruong = (tr: TruongDraft) => {
    const laDongTrongMoi = !tr.maTruong && !tr.nhan.trim() && !tr.tuyChonRaw.trim();
    if (laDongTrongMoi) {
      xoaTruong(tr.id);
      return;
    }
    setTruongCanXoa(tr);
  };

  const kiemTraEmailField = (raw: string): string | undefined => {
    const ds = parseDanhSachEmail(raw);
    if (ds.length === 0) return undefined;
    const sai = timEmailKhongHopLe(ds);
    if (sai.length > 0) {
      return `Email không hợp lệ: ${sai.join(', ')}.`;
    }
    if (ds.length > 20) {
      return 'Tối đa 20 địa chỉ email nhận nhắc.';
    }
    return undefined;
  };

  const kiemTraForm = (): {
    nextLoi: LoiFormDanhMuc;
    focusTarget: HTMLElement | null;
  } => {
    const nextLoi: LoiFormDanhMuc = {};
    let focusTarget: HTMLElement | null = null;

    const tenTrim = tenDichVu.trim();
    if (!tenTrim) {
      nextLoi.tenDichVu = 'Vui lòng nhập tên dịch vụ.';
      focusTarget = focusTarget ?? tenRef.current;
    } else if (tenTrim.length < 2) {
      nextLoi.tenDichVu = 'Tên dịch vụ tối thiểu 2 ký tự.';
      focusTarget = focusTarget ?? tenRef.current;
    }

    const nhanChinhTrim = nhanThongTinChinh.trim();
    if (!nhanChinhTrim) {
      nextLoi.nhanThongTinChinh = 'Vui lòng nhập tên thông tin chính.';
      focusTarget = focusTarget ?? nhanChinhRef.current;
    }

    const loiTruong: Record<string, { nhan?: string; tuyChon?: string }> = {};
    for (const tr of truongList) {
      const entry: { nhan?: string; tuyChon?: string } = {};
      if (!tr.nhan.trim()) {
        entry.nhan = 'Vui lòng nhập tên trường hoặc xóa dòng trống.';
        focusTarget = focusTarget ?? truongNhanRefs.current[tr.id] ?? null;
      }
      if (tr.loai === 'select') {
        const opts = tr.tuyChonRaw
          .split(/[,;\n]+/)
          .map((x) => x.trim())
          .filter(Boolean);
        if (opts.length === 0) {
          entry.tuyChon = 'Danh sách chọn cần ít nhất 1 lựa chọn.';
          focusTarget = focusTarget ?? truongTuyChonRefs.current[tr.id] ?? null;
        }
      }
      if (entry.nhan || entry.tuyChon) {
        loiTruong[tr.id] = entry;
      }
    }
    if (Object.keys(loiTruong).length > 0) {
      nextLoi.truong = loiTruong;
    }

    const errEmail = kiemTraEmailField(emailThongBaoRaw);
    if (errEmail) {
      nextLoi.emailThongBao = errEmail;
      focusTarget = focusTarget ?? emailRef.current;
    }

    return { nextLoi, focusTarget };
  };

  const xuLySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (dangLuu) return;

    const { nextLoi, focusTarget } = kiemTraForm();
    setLoi(nextLoi);
    if (
      nextLoi.tenDichVu ||
      nextLoi.nhanThongTinChinh ||
      nextLoi.emailThongBao ||
      nextLoi.truong
    ) {
      focusTarget?.focus();
      return;
    }

    const tenTrim = tenDichVu.trim();
    const nhanChinhTrim = nhanThongTinChinh.trim();

    // Bảo toàn tuyệt đối maTruong của các trường đã tồn tại trước khi sinh mã cho trường mới
    const maTruongDaDung = new Set<string>();
    for (const tr of truongList) {
      if (tr.maTruong) {
        maTruongDaDung.add(tr.maTruong.toLowerCase());
      }
    }

    const truongHopLe: DinhNghiaTruongDichVu[] = truongList.map((t, idx) => ({
      id: t.id,
      maTruong: t.maTruong || taoMaTruongHopLe(t.nhan.trim(), idx, maTruongDaDung),
      nhan: t.nhan.trim(),
      loai: t.loai,
      placeholder: t.placeholder.trim() || undefined,
      batBuoc: t.batBuoc,
      hienThiTomTat: t.hienThiTomTat,
      tuyChon:
        t.loai === 'select'
          ? Array.from(
              new Set(
                t.tuyChonRaw
                  .split(/[,;\n]+/)
                  .map((x) => x.trim())
                  .filter(Boolean),
              ),
            )
          : undefined,
    }));

    const tapMaKhoaHienCo = new Set(danhMucHienTai.map((d) => d.maKhoa));
    const maKhoaMoi = taoIdDichVuTuTen(tenTrim, tapMaKhoaHienCo);
    const placeholderMacDinh =
      chinhSua?.placeholderThongTinChinh || `Nhập ${nhanChinhTrim.toLowerCase()}...`;

    const body: TaoDanhMucDichVuDto = {
      maKhoa: chinhSua ? chinhSua.maKhoa : maKhoaMoi.length >= 2 ? maKhoaMoi : `DV_${maKhoaMoi}`,
      maDichVu: chinhSua ? chinhSua.maDichVu : taoMaDichVuTiepTheo(danhMucHienTai),
      tenDichVu: tenTrim,
      moTaQuanLy: moTaQuanLy.trim(),
      nhanThongTinChinh: nhanChinhTrim,
      placeholderThongTinChinh: placeholderMacDinh,
      phamVi,
      macDinhCoThoiHan,
      macDinhHienThiNhanVien: phamVi === 'CA_NHAN' ? macDinhHienThiNhanVien : false,
      truongThongTin: truongHopLe,
      nguoiPhuTrachMacDinh: nguoiPhuTrach.trim() || null,
      emailThongBaoMacDinh: parseDanhSachEmail(emailThongBaoRaw),
    };

    try {
      await onLuu({ id: chinhSua?.id, body });
      onDong();
    } catch {
      // Giữ hộp thoại mở để người dùng xem thông báo lỗi và chỉnh sửa
    }
  };

  return (
    <>
      <form
        onSubmit={(e) => void xuLySubmit(e)}
        noValidate
        className="relative flex min-h-0 flex-1 flex-col overflow-hidden"
      >
      <div className="mac-scroll-clean min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-3.5 pb-[76px] pt-[56px] [scroll-padding-bottom:84px] [scroll-padding-top:64px] sm:px-4">
        <AnimatedErrorBanner loi={loiServer} />

        <FormSection data-disclosure-card="true" tieuDe="Thông tin dịch vụ" batBuoc>
          <FormField
            nhan="Tên dịch vụ"
            batBuoc
            htmlFor="dm-ten"
            loi={loi.tenDichVu}
            loiId="dm-ten-loi"
          >
            <Input
              ref={tenRef}
              id="dm-ten"
              value={tenDichVu}
              placeholder="Ví dụ: VPN Bệnh viện, PACS Cloud..."
              aria-invalid={Boolean(loi.tenDichVu) || undefined}
              aria-describedby={loi.tenDichVu ? 'dm-ten-loi' : undefined}
              onChange={(e) => {
                setTenDichVu(e.target.value);
                if (loi.tenDichVu) setLoi((p) => ({ ...p, tenDichVu: undefined }));
              }}
              onBlur={() => {
                const v = tenDichVu.trim();
                setLoi((p) => ({
                  ...p,
                  tenDichVu: !v
                    ? 'Vui lòng nhập tên dịch vụ.'
                    : v.length < 2
                      ? 'Tên dịch vụ tối thiểu 2 ký tự.'
                      : undefined,
                }));
              }}
            />
          </FormField>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <FormField nhan="Phạm vi áp dụng">
              <MacSelect
                value={phamVi}
                searchable={false}
                className="w-full"
                onChange={(v) => setPhamVi(v as PhamViDichVu)}
                options={[
                  { value: 'CA_NHAN', label: 'Theo nhân viên' },
                  { value: 'DON_VI_HE_THONG', label: 'Đơn vị / hệ thống' },
                ]}
                ariaLabel="Chọn phạm vi áp dụng dịch vụ"
              />
            </FormField>

            <FormField
              nhan="Tên thông tin chính"
              batBuoc
              htmlFor="dm-nhan-chinh"
              loi={loi.nhanThongTinChinh}
              loiId="dm-nhan-chinh-loi"
            >
              <Input
                ref={nhanChinhRef}
                id="dm-nhan-chinh"
                value={nhanThongTinChinh}
                placeholder="Ví dụ: Tài khoản HIS, Số chứng thư số, Tên miền..."
                aria-invalid={Boolean(loi.nhanThongTinChinh) || undefined}
                aria-describedby={loi.nhanThongTinChinh ? 'dm-nhan-chinh-loi' : undefined}
                onChange={(e) => {
                  setNhanThongTinChinh(e.target.value);
                  if (loi.nhanThongTinChinh) {
                    setLoi((p) => ({ ...p, nhanThongTinChinh: undefined }));
                  }
                }}
                onBlur={() => {
                  setLoi((p) => ({
                    ...p,
                    nhanThongTinChinh: nhanThongTinChinh.trim()
                      ? undefined
                      : 'Vui lòng nhập tên thông tin chính.',
                  }));
                }}
              />
            </FormField>
          </div>

          <FormField nhan="Mô tả ngắn" htmlFor="dm-mota">
            <Input
              id="dm-mota"
              value={moTaQuanLy}
              placeholder="Ví dụ: Tài khoản đăng nhập, hạn sử dụng..."
              onChange={(e) => setMoTaQuanLy(e.target.value)}
            />
          </FormField>

          <div className="pt-1">
            <label className="flex cursor-pointer select-none items-center gap-2.5 text-[length:var(--text-label)] text-[var(--text-primary)]">
              <Checkbox
                checked={macDinhCoThoiHan}
                onCheckedChange={(v) => setMacDinhCoThoiHan(Boolean(v))}
              />
              <span>Có thời hạn sử dụng</span>
            </label>

            <MacFluidDisclosure
              open={phamVi === 'CA_NHAN'}
              contentClassName="pt-2.5"
              clipRadius="8px"
            >
              <label className="flex cursor-pointer select-none items-center gap-2.5 text-[length:var(--text-label)] text-[var(--text-primary)]">
                <Checkbox
                  checked={macDinhHienThiNhanVien}
                  onCheckedChange={(v) => setMacDinhHienThiNhanVien(Boolean(v))}
                />
                <span>Hiện sẵn trên hồ sơ nhân viên</span>
              </label>
            </MacFluidDisclosure>
          </div>
        </FormSection>

        <section
          aria-labelledby="dm-truong-title"
          className="mac-form-section flex flex-col gap-[var(--seg-heading-gap)] [--bg-control:var(--bg-control-dialog)] [--bg-control-hover:var(--bg-control-dialog-hover)] [--shadow-control:none]"
        >
          <div className="mac-form-section-head flex flex-wrap items-center justify-between gap-2 px-[var(--seg-heading-px)]">
            <h3
              id="dm-truong-title"
              className="text-[length:var(--seg-heading-size)] font-semibold leading-snug tracking-[-0.015em] text-[var(--primary)]"
            >
              Trường bổ sung
            </h3>
            <TableActionIconButton
              tooltip="Thêm trường"
              onClick={themTruongMoi}
              icon={<Plus className="h-4 w-4" aria-hidden="true" />}
            />
          </div>

          {truongList.length === 0 ? (
            <div className="rounded-[var(--radius-card-sheet)] bg-[var(--bg-inset)] px-4 py-3.5 shadow-[var(--right-sheet-card-shadow)]">
              <p className="text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-75">
                Chưa có trường bổ sung.
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-[var(--seg-gap)]">
              {truongList.map((tr, idx) => {
                const errTr = loi.truong?.[tr.id];
                const nhanErrId = `dm-tr-nhan-loi-${tr.id}`;
                const optErrId = `dm-tr-opt-loi-${tr.id}`;
                const laDau = idx === 0;
                const laCuoi = idx === truongList.length - 1;

                return (
                  <div
                    key={tr.id}
                    data-disclosure-card="true"
                    className={cn(
                      'bg-[var(--bg-inset)] px-4 py-3.5 shadow-[var(--right-sheet-card-shadow)]',
                      laDau && laCuoi
                        ? 'rounded-[var(--radius-card-sheet)]'
                        : laDau
                          ? 'rounded-t-[var(--radius-card-sheet)] rounded-b-[var(--radius-seg-inner)]'
                          : laCuoi
                            ? 'rounded-t-[var(--radius-seg-inner)] rounded-b-[var(--radius-card-sheet)]'
                            : 'rounded-[var(--radius-seg-inner)]',
                    )}
                  >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[length:var(--text-caption)] font-medium text-[var(--text-primary)] opacity-75 tabular-nums">
                    Trường #{dinhDangSo(idx + 1)}
                  </span>
                  <TableActionIconButton
                    tooltip="Xóa trường"
                    nhan={`Xóa trường ${tr.nhan || idx + 1}`}
                    tone="danger"
                    onClick={() => yeuCauXoaTruong(tr)}
                    icon={<Trash2 className="h-3.5 w-3.5" aria-hidden="true" />}
                  />
                </div>

                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <FormField
                    nhan="Tên trường"
                    batBuoc
                    loi={errTr?.nhan}
                    loiId={nhanErrId}
                  >
                    <Input
                      ref={(el) => {
                        truongNhanRefs.current[tr.id] = el;
                      }}
                      value={tr.nhan}
                      placeholder="Ví dụ: Nhà cung cấp, thiết bị..."
                      aria-invalid={Boolean(errTr?.nhan) || undefined}
                      aria-describedby={errTr?.nhan ? nhanErrId : undefined}
                      onChange={(e) => capNhatTruong(tr.id, { nhan: e.target.value })}
                      onBlur={() => {
                        if (!tr.nhan.trim()) {
                          setLoi((prev) => ({
                            ...prev,
                            truong: {
                              ...prev.truong,
                              [tr.id]: {
                                ...prev.truong?.[tr.id],
                                nhan: 'Vui lòng nhập tên trường hoặc xóa dòng trống.',
                              },
                            },
                          }));
                        }
                      }}
                    />
                  </FormField>

                  <FormField nhan="Kiểu dữ liệu">
                    <MacSelect
                      value={tr.loai}
                      searchable={false}
                      className="w-full"
                      onChange={(val) =>
                        capNhatTruong(tr.id, { loai: val as KieuTruongDichVu })
                      }
                      options={TUY_CHON_KIEU_TRUONG}
                      ariaLabel="Chọn kiểu dữ liệu trường"
                    />
                  </FormField>
                </div>

                <MacFluidDisclosure
                  open={tr.loai === 'select'}
                  contentClassName="pt-3"
                  clipRadius="var(--radius-field)"
                >
                  <FormField
                    nhan="Các lựa chọn"
                    batBuoc
                    loi={errTr?.tuyChon}
                    loiId={optErrId}
                  >
                    <Input
                      ref={(el) => {
                        truongTuyChonRefs.current[tr.id] = el;
                      }}
                      value={tr.tuyChonRaw}
                      placeholder="Ví dụ: Viettel-CA, VNPT-CA, BKAV-CA"
                      aria-invalid={Boolean(errTr?.tuyChon) || undefined}
                      aria-describedby={errTr?.tuyChon ? optErrId : undefined}
                      onChange={(e) => capNhatTruong(tr.id, { tuyChonRaw: e.target.value })}
                      onBlur={() => {
                        const opts = tr.tuyChonRaw
                          .split(/[,;\n]+/)
                          .map((x) => x.trim())
                          .filter(Boolean);
                        if (opts.length === 0) {
                          setLoi((prev) => ({
                            ...prev,
                            truong: {
                              ...prev.truong,
                              [tr.id]: {
                                ...prev.truong?.[tr.id],
                                tuyChon: 'Danh sách chọn cần ít nhất 1 lựa chọn.',
                              },
                            },
                          }));
                        }
                      }}
                    />
                  </FormField>
                </MacFluidDisclosure>

                <div className="mt-3 flex flex-wrap items-center gap-4 text-[length:var(--text-label)] text-[var(--text-primary)]">
                  <label className="inline-flex cursor-pointer select-none items-center gap-2">
                    <Checkbox
                      checked={tr.batBuoc}
                      onCheckedChange={(v) => capNhatTruong(tr.id, { batBuoc: Boolean(v) })}
                    />
                    <span>Bắt buộc</span>
                  </label>
                  <label className="inline-flex cursor-pointer select-none items-center gap-2">
                    <Checkbox
                      checked={tr.hienThiTomTat}
                      onCheckedChange={(v) =>
                        capNhatTruong(tr.id, { hienThiTomTat: Boolean(v) })
                      }
                    />
                    <span>Hiện trên bảng</span>
                  </label>
                </div>
              </div>
                );
              })}
            </div>
          )}
        </section>

        <FormSection tieuDe="Phụ trách & nhận nhắc mặc định">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <FormField nhan="Người phụ trách" htmlFor="dm-phu-trach">
              <Input
                id="dm-phu-trach"
                value={nguoiPhuTrach}
                placeholder="Nhập tên người phụ trách"
                onChange={(e) => setNguoiPhuTrach(e.target.value)}
              />
            </FormField>
            <FormField
              nhan="Email nhận nhắc"
              htmlFor="dm-email"
              loi={loi.emailThongBao}
              loiId="dm-email-loi"
            >
              <Input
                ref={emailRef}
                id="dm-email"
                value={emailThongBaoRaw}
                placeholder="Phân tách nhiều email bằng dấu phẩy"
                aria-invalid={Boolean(loi.emailThongBao) || undefined}
                aria-describedby={loi.emailThongBao ? 'dm-email-loi' : undefined}
                onChange={(e) => {
                  setEmailThongBaoRaw(e.target.value);
                  if (loi.emailThongBao) setLoi((p) => ({ ...p, emailThongBao: undefined }));
                }}
                onBlur={() => {
                  setLoi((p) => ({ ...p, emailThongBao: kiemTraEmailField(emailThongBaoRaw) }));
                }}
              />
            </FormField>
          </div>
        </FormSection>
      </div>

      <DialogScrollEdge viTri="bottom" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 px-3.5 pb-3.5 pt-4 sm:px-4">
        <FormActions className="pointer-events-auto gap-2 pt-0">
          <Button
            type="button"
            variant="control"
            disabled={dangLuu}
            onClick={onDong}
            className="min-w-[80px] font-medium"
          >
            Hủy
          </Button>
          <Button
            type="submit"
            variant="primary"
            dangTai={dangLuu}
            className="min-w-[126px]">
            {isEdit ? 'Lưu thay đổi' : 'Thêm dịch vụ'}
          </Button>
        </FormActions>
      </div>
    </form>

      <ConfirmDestructiveDialog
        open={Boolean(truongCanXoa)}
        onOpenChange={(next) => {
          if (!next) setTruongCanXoa(null);
        }}
        tieuDe={
          truongCanXoa
            ? `Xóa trường "${truongCanXoa.nhan.trim() || 'Chưa đặt tên'}"?`
            : 'Xóa trường?'
        }
        moTa={
          truongCanXoa?.maTruong
            ? 'Trường sẽ bị gỡ khỏi biểu mẫu khi bạn lưu.'
            : 'Trường này sẽ bị gỡ khỏi danh sách ngay.'
        }
        nhanXacNhan="Xóa trường"
        bienThe="destructive"
        onConfirm={() => {
          if (!truongCanXoa) return;
          xoaTruong(truongCanXoa.id);
          setTruongCanXoa(null);
        }}
      />
    </>
  );
}

export function DanhMucDichVuDialog({
  open,
  onOpenChange,
  chinhSua,
  danhMucHienTai,
  dangLuu = false,
  loiServer,
  onLuu,
}: DanhMucDichVuDialogProps) {
  const sessionKey = useDialogSessionKey(open, chinhSua?.id ?? 'them-moi');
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
        className="flex max-w-[var(--popup-w-form-md)] flex-col overflow-hidden p-0"
      >
        <DialogScrollEdge viTri="top" />
        <DialogHeader className="pointer-events-none absolute inset-x-0 top-0 z-20 mb-0 px-4 pb-2 pt-3.5 pr-12 sm:px-4 sm:pt-3.5 sm:pr-12">
          <DialogTitle className="truncate pr-12">
            {item ? `Chỉnh sửa ${item.tenDichVu}` : 'Thêm dịch vụ'}
          </DialogTitle>
          <DialogDescription className="sr-only">
            Thiết lập thông tin dịch vụ và các trường bổ sung cần quản lý
          </DialogDescription>
        </DialogHeader>

        <DanhMucDichVuFormNoiDung
          key={sessionKey}
          chinhSua={item}
          danhMucHienTai={danhMucHienTai}
          dangLuu={dangLuu}
          loiServer={loiServer}
          onDong={() => onOpenChange(false)}
          onLuu={onLuu}
        />
      </DialogContent>
    </Dialog>
  );
}

function NutXoaDanhMuc({
  tenDichVu,
  soLuong,
  iconClassName = 'h-3.5 w-3.5',
  onChonXoa,
}: {
  tenDichVu: string;
  soLuong: number;
  iconClassName?: string;
  onChonXoa: () => void;
}) {
  if (soLuong > 0) {
    const thongBao = `Đang có ${dinhDangSo(soLuong)} lượt cấp — dùng Ngừng sử dụng thay vì xóa`;
    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <span className="inline-flex">
            <button
              type="button"
              disabled
              aria-label={`Không thể xóa ${tenDichVu}: ${thongBao}`}
              className={tableActionIconClass('danger', true)}
            >
              <Trash2 className={iconClassName} aria-hidden="true" />
            </button>
          </span>
        </TooltipTrigger>
        <TooltipContent side="top" sideOffset={6} size="sm">
          <span>{thongBao}</span>
        </TooltipContent>
      </Tooltip>
    );
  }

  return (
    <TableActionIconButton
      tooltip="Xóa khỏi danh mục"
      nhan={`Xóa dịch vụ ${tenDichVu}`}
      tone="danger"
      icon={<Trash2 className={iconClassName} aria-hidden="true" />}
      onClick={onChonXoa}
    />
  );
}

export const DanhMucDichVuPanel = memo(function DanhMucDichVuPanel({
  danhMucDichVu,
  nhanVienList,
  dichVuHeThongList,
  coQuyenQuanLy,
  dangHienThiMobile = true,
  moForm,
  onMoFormChange,
  dangLuu = false,
  dangXuLyTrangThai = false,
  dangXoa = false,
  loiServer,
  onLuuDichVu,
  onDoiTrangThaiSuDung,
  onXoaDichVu,
}: DanhMucDichVuPanelProps) {
  const isMobile = useIsMobile();
  const [tuKhoa, setTuKhoa] = useState('');
  const [locPhamVi, setLocPhamVi] = useState<'TAT_CA' | PhamViDichVu>('TAT_CA');
  const [moLocMobile, setMoLocMobile] = useState(false);
  const [moLocDesktop, setMoLocDesktop] = useState(false);
  const [dangSua, setDangSua] = useState<DinhNghiaDichVu | null>(null);
  const [xacNhanXoa, setXacNhanXoa] = useState<DinhNghiaDichVu | null>(null);
  const [xacNhanDoiTrangThai, setXacNhanDoiTrangThai] = useState<DinhNghiaDichVu | null>(null);

  const { openSearch: moTimKiemHeader } = useMobileHeaderSearch(
    dangHienThiMobile
      ? {
          value: tuKhoa,
          placeholder: 'Tìm dịch vụ...',
          ariaLabel: 'Tìm dịch vụ trong danh mục',
          onValueChange: setTuKhoa,
          onClear: () => setTuKhoa(''),
        }
      : null,
  );

  const demSuDung = useMemo(() => {
    const counts = new Map<string, number>();
    for (const nv of nhanVienList) {
      for (const [dvKey, dv] of Object.entries(nv.dichVu)) {
        if (laDichVuDangCapTaiKhoa(dv)) {
          const danhMucId = dv.danhMucDichVuId || dvKey;
          counts.set(danhMucId, (counts.get(danhMucId) ?? 0) + 1);
        }
      }
    }
    for (const ht of dichVuHeThongList) {
      const danhMucId = ht.danhMucDichVuId || ht.dichVuId;
      counts.set(danhMucId, (counts.get(danhMucId) ?? 0) + 1);
    }
    return counts;
  }, [nhanVienList, dichVuHeThongList]);

  const danhSachLoc = useMemo(() => {
    const q = boDauTiengViet(tuKhoa);
    return danhMucDichVu.filter((dm) => {
      if (locPhamVi !== 'TAT_CA' && dm.phamVi !== locPhamVi) return false;
      if (!q) return true;
      return (
        boDauTiengViet(dm.maDichVu).includes(q) ||
        boDauTiengViet(dm.tenDichVu).includes(q) ||
        boDauTiengViet(dm.moTaQuanLy).includes(q)
      );
    });
  }, [danhMucDichVu, tuKhoa, locPhamVi]);

  const coLoc = Boolean(tuKhoa.trim()) || locPhamVi !== 'TAT_CA';

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3">
      {dangHienThiMobile ? (
        <MobileTopPillActions>
          <MobileTopPillButton ariaLabel="Tìm dịch vụ" onClick={moTimKiemHeader}>
            <Search className="h-[19px] w-[19px]" aria-hidden="true" />
          </MobileTopPillButton>
          <MobileTopPillButton
            ariaLabel="Lọc theo phạm vi áp dụng"
            badgeCount={locPhamVi !== 'TAT_CA' ? 1 : 0}
            onClick={() => setMoLocMobile(true)}
          >
            <Filter filled={locPhamVi !== 'TAT_CA'} className="h-[19px] w-[19px]" aria-hidden="true" />
          </MobileTopPillButton>
        </MobileTopPillActions>
      ) : null}

      <MobileBottomSheet
        open={moLocMobile}
        onOpenChange={setMoLocMobile}
        title="Lọc danh mục dịch vụ"
        footer={
          <div className="flex items-center gap-2.5">
            {locPhamVi !== 'TAT_CA' ? (
              <Button
                type="button"
                variant="outline"
                size="lg"
                className="flex-1 rounded-full"
                onClick={() => {
                  setLocPhamVi('TAT_CA');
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
          <TableFilterField label="Phạm vi áp dụng">
            <MacSelect
              size="md"
              searchable={false}
              value={locPhamVi}
              onChange={(v) => {
                setLocPhamVi(v as 'TAT_CA' | PhamViDichVu);
                setMoLocMobile(false);
              }}
              options={[
                { value: 'TAT_CA', label: 'Tất cả', triggerLabel: 'Phạm vi' },
                { value: 'CA_NHAN', label: 'Theo nhân viên' },
                { value: 'DON_VI_HE_THONG', label: 'Đơn vị / hệ thống' },
              ]}
              ariaLabel="Lọc danh mục theo phạm vi áp dụng"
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
            placeholder="Tìm dịch vụ..."
            aria-label="Tìm dịch vụ trong danh mục"
          />
        }
        filter={
          <>
            {locPhamVi !== 'TAT_CA' ? (
              <TableClearFilterButton onClick={() => setLocPhamVi('TAT_CA')} />
            ) : null}
            <TableFilterButton
              title="Bộ lọc danh mục"
              open={moLocDesktop}
              onOpenChange={setMoLocDesktop}
              activeCount={locPhamVi !== 'TAT_CA' ? 1 : 0}
              onReset={() => setLocPhamVi('TAT_CA')}
            >
              <TableFilterField label="Phạm vi áp dụng">
                <MacSelect
                  size="md"
                  searchable={false}
                  value={locPhamVi}
                  onChange={(v) => setLocPhamVi(v as 'TAT_CA' | PhamViDichVu)}
                  options={[
                    { value: 'TAT_CA', label: 'Tất cả', triggerLabel: 'Phạm vi' },
                    { value: 'CA_NHAN', label: 'Theo nhân viên' },
                    { value: 'DON_VI_HE_THONG', label: 'Đơn vị / hệ thống' },
                  ]}
                  ariaLabel="Lọc danh mục theo phạm vi áp dụng"
                  className="w-full"
                />
              </TableFilterField>
            </TableFilterButton>
          </>
        }
      />

      <div className="flex items-center justify-between gap-2 px-1 text-[length:var(--text-caption)] tabular-nums text-[var(--text-primary)] md:hidden">
        <span className="truncate font-medium opacity-75">
          {`${dinhDangSo(danhSachLoc.length)} loại dịch vụ`}
        </span>
        {coLoc ? (
          <button
            type="button"
            onClick={() => {
              setTuKhoa('');
              setLocPhamVi('TAT_CA');
            }}
            className="shrink-0 cursor-pointer font-medium text-[var(--primary)]"
          >
            Đặt lại
          </button>
        ) : null}
      </div>

      <div
        className={cn(
          'flex min-h-0 flex-1 flex-col md:-mx-4 md:-mb-8 md:overflow-hidden md:rounded-none md:border-t md:border-[var(--border)] md:bg-[var(--bg-canvas)] md:shadow-none lg:-mx-6 lg:-mb-3',
          danhSachLoc.length === 0 &&
            'overflow-hidden rounded-[var(--radius-mobile-card)] bg-[var(--tg-mobile-card)] shadow-[var(--tg-card-shadow)]',
        )}
      >
        {danhSachLoc.length === 0 ? (
          <EmptyState
            minhHoa={coLoc ? 'bo-loc/dich-vu' : 'trang-thai/thiet-bi'}
            tieuDe={coLoc ? 'Không có dịch vụ phù hợp' : 'Chưa có dịch vụ trong danh mục'}
            moTa={
              coLoc
                ? 'Thử từ khóa khác hoặc nhấn "Đặt lại" để xem toàn bộ danh mục.'
                : 'Thêm loại dịch vụ cần theo dõi cho nhân viên hoặc đơn vị.'
            }
            hanhDong={
              coLoc ? (
                <TableClearFilterButton
                  variant="control"
                  onClick={() => {
                    setTuKhoa('');
                    setLocPhamVi('TAT_CA');
                  }}
                />
              ) : coQuyenQuanLy ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setDangSua(null);
                    onMoFormChange(true);
                  }}
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Thêm dịch vụ</span>
                </Button>
              ) : undefined
            }
            className="!rounded-none !bg-transparent !shadow-none min-h-[260px] md:min-h-[calc(100dvh-250px)] lg:min-h-0"
          />
        ) : !isMobile ? (
            <div className="mac-scroll-clean hidden min-h-0 flex-1 overflow-x-auto bg-[var(--bg-canvas)] md:block lg:overflow-auto lg:overscroll-contain">
              <DataTable className="table-fixed min-w-[820px]">
                <DataTableHead>
                  <tr>
                    <DataTableTh className="w-[54px] pl-4 lg:pl-6 xl:w-[68px]">STT</DataTableTh>
                    <DataTableTh className={coQuyenQuanLy ? 'w-[22%] xl:w-[24%]' : 'w-[26%]'}>
                      Dịch vụ
                    </DataTableTh>
                    <DataTableTh>Thông tin quản lý</DataTableTh>
                    <DataTableTh className="w-[132px] xl:w-[168px]">Phạm vi</DataTableTh>
                    <DataTableTh className="w-[82px] xl:w-[100px]">Lượt cấp</DataTableTh>
                    <DataTableTh
                      className={cn(
                        coQuyenQuanLy ? 'w-[108px] xl:w-[136px]' : 'w-[136px] pr-4 lg:pr-6',
                      )}
                    >
                      Trạng thái
                    </DataTableTh>
                    {coQuyenQuanLy ? (
                      <DataTableTh className="w-[136px] pl-3 pr-4 text-right lg:w-[144px] lg:pr-6">
                        Thao tác
                      </DataTableTh>
                    ) : null}
                  </tr>
                </DataTableHead>
                <DataTableBody>
                  {danhSachLoc.map((dm, index) => {
                    const soLuong = demSuDung.get(dm.id) ?? 0;
                    const stt = dm.maDichVu || String(index + 1).padStart(2, '0');
                    const thongTinQuanLy = dm.moTaQuanLy || dm.nhanThongTinChinh || '';

                    return (
                      <DataTableRow
                        key={dm.id}
                        className={cn(
                          index % 2 === 0 ? 'bg-[var(--bg-canvas)]' : 'bg-[var(--bg-row-alt)]',
                          !dm.dangSuDung && 'opacity-65',
                        )}
                      >
                        <DataTableTd className="pl-4 lg:pl-6">
                          <span className="font-mono text-[length:var(--text-caption)] font-medium text-[var(--text-primary)] opacity-75 tabular-nums">
                            {stt}
                          </span>
                        </DataTableTd>

                        <DataTableTd>
                          <div className="flex min-w-0 items-center gap-3">
                            <IconDichVuCntt
                              tenDichVu={dm.tenDichVu}
                              maDichVu={dm.maDichVu}
                              maKhoa={dm.maKhoa}
                              size={24}
                            />
                            <p
                              title={dm.tenDichVu}
                              className="min-w-0 truncate font-semibold text-[var(--text-primary)]"
                            >
                              {dm.tenDichVu}
                            </p>
                          </div>
                        </DataTableTd>

                        <DataTableTd>
                          {thongTinQuanLy ? (
                            <p
                              title={thongTinQuanLy}
                              className="truncate text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-75"
                            >
                              {thongTinQuanLy}
                            </p>
                          ) : (
                            <span className="text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-65">—</span>
                          )}
                        </DataTableTd>

                        <DataTableTd>
                          <p className="text-[length:var(--text-caption)] font-medium text-[var(--text-primary)]">
                            {dm.phamVi === 'CA_NHAN' ? 'Theo nhân viên' : 'Đơn vị / hệ thống'}
                          </p>
                          <p className="mt-0.5 text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-75">
                            {dm.macDinhCoThoiHan ? 'Có thời hạn' : 'Không thời hạn'}
                          </p>
                        </DataTableTd>

                        <DataTableTd>
                          <span className="text-[length:var(--text-label)] font-medium text-[var(--text-primary)] tabular-nums">
                            {dinhDangSo(soLuong)}
                          </span>
                        </DataTableTd>

                        <DataTableTd className={!coQuyenQuanLy ? 'pr-4 lg:pr-6' : undefined}>
                          {dm.dangSuDung ? (
                            <TrangThaiDichVuBadge
                              trangThai="DANG_HOAT_DONG"
                              nhanTuyChon="Đang áp dụng"
                              titleTuyChon="Dịch vụ đang được mở áp dụng cấp phát."
                            />
                          ) : (
                            <TonePillBadge nhan="Ngừng sử dụng" tone="yellow" />
                          )}
                        </DataTableTd>

                        {coQuyenQuanLy ? (
                          <DataTableTd className="pr-4 text-right lg:pr-6">
                            <div className="inline-flex items-center justify-end gap-0.5">
                              <TableActionIconButton
                                tooltip="Chỉnh sửa dịch vụ"
                                nhan={`Chỉnh sửa ${dm.tenDichVu}`}
                                icon={<Edit className="h-3.5 w-3.5" aria-hidden="true" />}
                                onClick={() => {
                                  setDangSua(dm);
                                  onMoFormChange(true);
                                }}
                              />
                              <TableActionIconButton
                                tooltip={
                                  dm.dangSuDung ? 'Ngừng sử dụng dịch vụ' : 'Kích hoạt lại dịch vụ'
                                }
                                nhan={`${dm.dangSuDung ? 'Ngừng sử dụng' : 'Kích hoạt lại'} ${dm.tenDichVu}`}
                                icon={
                                  dm.dangSuDung ? (
                                    <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                                  ) : (
                                    <Play className="h-3.5 w-3.5" aria-hidden="true" />
                                  )
                                }
                                onClick={() => setXacNhanDoiTrangThai(dm)}
                              />
                              <NutXoaDanhMuc
                                tenDichVu={dm.tenDichVu}
                                soLuong={soLuong}
                                onChonXoa={() => {
                                  if (soLuong === 0) setXacNhanXoa(dm);
                                }}
                              />
                            </div>
                          </DataTableTd>
                        ) : null}
                      </DataTableRow>
                    );
                  })}
                </DataTableBody>
              </DataTable>
            </div>
        ) : (
            /* Danh sách Mobile — thẻ trắng chia đầu/thân/chân thoáng, icon chuẩn hệ thống */
            <div className="flex-1 space-y-3 md:hidden">
              {danhSachLoc.map((dm, index) => {
                const soLuong = demSuDung.get(dm.id) ?? 0;
                const stt = dm.maDichVu || String(index + 1).padStart(2, '0');
                return (
                  <article
                    key={dm.id}
                    className={cn(
                      'rounded-[var(--radius-card-sheet)] bg-[var(--tg-mobile-card)] px-4 pt-3.5 pb-2.5 shadow-[var(--tg-card-shadow)]',
                      !dm.dangSuDung && 'opacity-70',
                    )}
                  >
                    <div className="flex items-center justify-between gap-2.5 border-b border-[var(--tg-mobile-hairline)] pb-3">
                      <div className="flex min-w-0 flex-1 items-center gap-2.5">
                        <IconDichVuCntt
                          tenDichVu={dm.tenDichVu}
                          maDichVu={dm.maDichVu}
                          maKhoa={dm.maKhoa}
                          size={24}
                        />
                        <span className="shrink-0 font-mono text-[length:var(--text-label)] font-medium text-[var(--text-primary)] opacity-60 tabular-nums">
                          {stt}
                        </span>
                        <h3 className="min-w-0 truncate text-[length:var(--text-subheading)] font-semibold leading-snug text-[var(--text-primary)]">
                          {dm.tenDichVu}
                        </h3>
                      </div>
                      {!dm.dangSuDung ? (
                        <TonePillBadge nhan="Ngừng sử dụng" tone="yellow" />
                      ) : null}
                    </div>

                    <div className="pt-3">
                      {dm.moTaQuanLy ? (
                        <p className="text-[length:var(--text-caption)] leading-snug text-[var(--text-primary)] opacity-75">
                          {dm.moTaQuanLy}
                        </p>
                      ) : null}

                      <div
                        className={cn(
                          'space-y-2 text-[length:var(--text-caption)] text-[var(--text-primary)]',
                          dm.moTaQuanLy && 'mt-3',
                        )}
                      >
                        <div className="flex items-center gap-2.5">
                          {dm.phamVi === 'CA_NHAN' ? (
                            <User className="h-4 w-4 shrink-0 opacity-65" aria-hidden="true" />
                          ) : (
                            <Building2 className="h-4 w-4 shrink-0 opacity-65" aria-hidden="true" />
                          )}
                          <span className="opacity-85">
                            {dm.phamVi === 'CA_NHAN' ? 'Theo nhân viên' : 'Đơn vị / hệ thống'}
                          </span>
                        </div>
                        <div className="flex items-center gap-2.5">
                          {dm.macDinhCoThoiHan ? (
                            <Clock className="h-4 w-4 shrink-0 opacity-65" aria-hidden="true" />
                          ) : (
                            <InfinityIcon
                              className="h-4 w-4 shrink-0 opacity-65"
                              aria-hidden="true"
                            />
                          )}
                          <span className="opacity-85">
                            {dm.macDinhCoThoiHan ? 'Có thời hạn' : 'Không thời hạn'}
                          </span>
                        </div>
                        <div className="flex items-center gap-2.5 tabular-nums">
                          <Layers className="h-4 w-4 shrink-0 opacity-65" aria-hidden="true" />
                          <span className="opacity-85">{dinhDangSo(soLuong)} lượt cấp</span>
                        </div>
                      </div>
                    </div>

                    {coQuyenQuanLy ? (
                      <div className="mt-2.5 flex items-center justify-end gap-1">
                        <TableActionIconButton
                          tooltip="Chỉnh sửa dịch vụ"
                          nhan={`Chỉnh sửa ${dm.tenDichVu}`}
                          icon={<Edit className="h-4 w-4" aria-hidden="true" />}
                          onClick={() => {
                            setDangSua(dm);
                            onMoFormChange(true);
                          }}
                        />
                        <TableActionIconButton
                          tooltip={dm.dangSuDung ? 'Ngừng sử dụng' : 'Kích hoạt lại'}
                          nhan={`${dm.dangSuDung ? 'Ngừng sử dụng' : 'Kích hoạt lại'} ${dm.tenDichVu}`}
                          icon={
                            dm.dangSuDung ? (
                              <Pause className="h-4 w-4" aria-hidden="true" />
                            ) : (
                              <Play className="h-4 w-4" aria-hidden="true" />
                            )
                          }
                          onClick={() => setXacNhanDoiTrangThai(dm)}
                        />
                        <NutXoaDanhMuc
                          tenDichVu={dm.tenDichVu}
                          soLuong={soLuong}
                          iconClassName="h-4 w-4"
                          onChonXoa={() => {
                            if (soLuong === 0) setXacNhanXoa(dm);
                          }}
                        />
                      </div>
                    ) : null}
                  </article>
                );
              })}
            </div>
        )}
      </div>

      <DanhMucDichVuDialog
        open={moForm}
        onOpenChange={(next) => {
          onMoFormChange(next);
          if (!next) setDangSua(null);
        }}
        chinhSua={dangSua}
        danhMucHienTai={danhMucDichVu}
        dangLuu={dangLuu}
        loiServer={loiServer}
        onLuu={onLuuDichVu}
      />

      <ConfirmDestructiveDialog
        open={Boolean(xacNhanXoa)}
        onOpenChange={(next) => {
          if (!next) setXacNhanXoa(null);
        }}
        tieuDe={xacNhanXoa ? `Xóa dịch vụ "${xacNhanXoa.tenDichVu}"?` : 'Xóa dịch vụ?'}
        moTa="Dịch vụ sẽ bị xóa khỏi danh mục."
        nhanXacNhan="Xóa dịch vụ"
        bienThe="destructive"
        dangXuLy={dangXoa}
        onConfirm={() => {
          if (!xacNhanXoa) return;
          const target = xacNhanXoa;
          if ((demSuDung.get(target.id) ?? 0) > 0) {
            setXacNhanXoa(null);
            return;
          }
          void Promise.resolve(onXoaDichVu(target.id))
            .then(() => {
              setXacNhanXoa(null);
            })
            .catch(() => {
              // Giữ dialog để người dùng thấy thông báo lỗi
            });
        }}
      />

      <ConfirmDestructiveDialog
        open={Boolean(xacNhanDoiTrangThai)}
        onOpenChange={(next) => {
          if (!next) setXacNhanDoiTrangThai(null);
        }}
        tieuDe={
          xacNhanDoiTrangThai
            ? xacNhanDoiTrangThai.dangSuDung
              ? `Ngừng dùng "${xacNhanDoiTrangThai.tenDichVu}"?`
              : `Kích hoạt lại "${xacNhanDoiTrangThai.tenDichVu}"?`
            : 'Cập nhật dịch vụ?'
        }
        moTa={
          xacNhanDoiTrangThai
            ? xacNhanDoiTrangThai.dangSuDung
              ? (demSuDung.get(xacNhanDoiTrangThai.id) ?? 0) > 0
                ? `Dịch vụ sẽ ẩn khỏi danh sách cấp mới.\nGiữ nguyên ${dinhDangSo(demSuDung.get(xacNhanDoiTrangThai.id) ?? 0)} lượt đã cấp.`
                : 'Dịch vụ sẽ ẩn khỏi danh sách cấp mới.'
              : 'Dịch vụ sẽ hiện lại trong danh sách cấp mới.'
            : ''
        }
        nhanXacNhan={xacNhanDoiTrangThai?.dangSuDung ? 'Ngừng dùng' : 'Kích hoạt'}
        bienThe={xacNhanDoiTrangThai?.dangSuDung ? 'destructive' : 'primary'}
        dangXuLy={dangXuLyTrangThai}
        onConfirm={() => {
          if (!xacNhanDoiTrangThai) return;
          const target = xacNhanDoiTrangThai;
          void Promise.resolve(onDoiTrangThaiSuDung(target.id, !target.dangSuDung))
            .then(() => {
              setXacNhanDoiTrangThai(null);
            })
            .catch(() => {
              // Giữ dialog nếu thao tác thất bại
            });
        }}
      />
    </div>
  );
});

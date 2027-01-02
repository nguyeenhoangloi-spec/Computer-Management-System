'use client';

import {
  MA_QUYEN,
  type KieuBoCucBaoCaoKhoaPhong,
  type KhoaPhongNode,
  type XemTruocBaoCaoKhoaPhongDto,
  type XuatBaoCaoKhoaPhongDto,
} from '@qltsbv/types';
import { useQuery } from '@tanstack/react-query';
import { memo, useCallback, useEffect, useMemo, useRef, useState, type ComponentType } from 'react';
import {
  Boxes,
  Check,
  ChevronDown,
  FileSpreadsheet,
  Monitor,
  User,
  UsersRound,
  type MacIconProps,
} from '@/components/icons/qltsbv-icons';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogScrollEdge,
  DialogTitle,
  useDialogSessionKey,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Skeleton } from '@/components/ui/empty-error-state';
import {
  AnimatedErrorBanner,
  FormActions,
  FormSection,
} from '@/components/ui/form-section';
import { MacFluidDisclosure } from '@/components/ui/mac-fluid-disclosure';
import { MacSearchInput } from '@/components/ui/mac-search-input';
import { useNguoiDungHienTai } from '@/hooks/use-nguoi-dung-hien-tai';
import { ApiClientError, goiApi, taiXuongFilePost } from '@/lib/api-client';
import { boDauTiengViet } from '@/lib/dich-vu-cntt/cccd-qr';
import { docBanNhapForm, luuBanNhapForm, xoaBanNhapForm } from '@/lib/form-draft';
import { boGhiChuNgoac, dinhDangSo } from '@/lib/format';
import { thongBao } from '@/lib/thong-bao';
import { cn } from '@/lib/utils';
import {
  GopTheoMucExcelIcon,
  MoiKhoaMotTrangExcelIcon,
} from './xuat-bao-cao-excel-icons';

type PhamViChonKhoa = 'CHON_KHOA' | 'TOAN_VIEN';

interface DraftXuatBaoCaoKhoaPhong {
  phamVi: PhamViChonKhoa;
  khoaChonIds: string[];
  kieuBoCuc: KieuBoCucBaoCaoKhoaPhong;
  gomMayTinh: boolean;
  gomTaiKhoanNv: boolean;
  gomTaiKhoanKhoa: boolean;
  gomTaiSanKhac: boolean;
}

export interface XuatBaoCaoKhoaPhongDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Danh sách ID khoa/phòng gợi ý chọn sẵn khi mở hộp thoại */
  khoaMacDinhIds?: ReadonlyArray<string>;
}

function taoVietTatChuDau(ten: string): string {
  return boDauTiengViet(ten)
    .split(/[^a-z0-9]+/)
    .filter(Boolean)
    .map((w) => w.charAt(0))
    .join('');
}

function khopTimKhoaPhong(
  item: { maKhoaPhong: string; tenKhoaPhong: string },
  tuKhoa: string,
): boolean {
  const q = boDauTiengViet(tuKhoa).trim();
  if (!q) return true;
  const tenNorm = boDauTiengViet(item.tenKhoaPhong);
  const maNorm = boDauTiengViet(item.maKhoaPhong);
  if (tenNorm.includes(q) || maNorm.includes(q)) return true;

  const initials = taoVietTatChuDau(item.tenKhoaPhong);
  if (initials.includes(q)) return true;

  // Bỏ tiền tố "khoa" / "phong" để gõ "cntt", "cskh", "khth" khớp nhanh
  const khongTienTo = tenNorm.replace(/^(khoa|phong|trung tam|don nguyen|khu)\s+/, '');
  const initialsKhongTienTo = taoVietTatChuDau(khongTienTo);
  if (initialsKhongTienTo.includes(q)) return true;

  const tokens = q.split(/\s+/).filter(Boolean);
  return tokens.length > 1 && tokens.every((tk) => tenNorm.includes(tk) || maNorm.includes(tk));
}

interface KhoaChecklistItem {
  khoaPhongId: string;
  maKhoaPhong: string;
  tenKhoaPhong: string;
  soMayTinh: number;
  soTaiKhoanCaNhan: number;
  soTaiKhoanKhoaPhong: number;
}

const KhoaChecklistRow = memo(function KhoaChecklistRow({
  kp,
  daChon,
  hienThongKe,
  quyenMayTinh,
  quyenDichVu,
  onToggle,
}: {
  kp: KhoaChecklistItem;
  daChon: boolean;
  hienThongKe: boolean;
  quyenMayTinh: boolean;
  quyenDichVu: boolean;
  onToggle: (id: string, checked: boolean) => void;
}) {
  const tongTk = kp.soTaiKhoanCaNhan + kp.soTaiKhoanKhoaPhong;
  return (
    <label
      data-selected={daChon ? 'true' : undefined}
      onMouseDown={(e) => {
        // Giữ click mượt mà không kích hoạt vòng focus bàn phím thừa khi nhấn chuột
        e.preventDefault();
      }}
      className={cn(
        'relative flex h-[54px] cursor-pointer items-center justify-between gap-2.5 rounded-[var(--radius-item)] px-3 transition-colors duration-[var(--duration-fast)] [content-visibility:auto] [contain-intrinsic-size:auto_54px] sm:gap-3 sm:px-3.5',
        'after:pointer-events-none after:absolute after:bottom-0 after:left-[calc(0.75rem+var(--checkbox-size)+0.625rem)] after:right-3 after:h-px after:transition-opacity after:duration-[var(--duration-fast)] last:after:hidden sm:after:left-[calc(0.875rem+var(--checkbox-size)+0.625rem)] sm:after:right-3.5',
        'focus-within:z-10 focus-within:outline-2 focus-within:-outline-offset-2 focus-within:outline-[var(--primary)] focus-within:after:opacity-0!',
        '[@media(hover:hover)_and_(pointer:fine)]:hover:after:opacity-0! [@media(hover:hover)_and_(pointer:fine)]:has-[+label:hover]:after:opacity-0!',
        daChon
          ? 'bg-[var(--primary-soft)] after:bg-[color-mix(in_srgb,var(--primary)_16%,transparent)] after:opacity-0 has-[+label[data-selected="true"]]:rounded-b-none has-[+label[data-selected="true"]]:after:opacity-100 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--primary-soft-hover)]'
          : 'after:bg-[var(--border)] has-[+label[data-selected="true"]]:after:opacity-0 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)]',
      )}
    >
      <span className="flex min-w-0 flex-1 items-center gap-2.5">
        <Checkbox
          checked={daChon}
          className="focus-visible:outline-none"
          onCheckedChange={(c) => onToggle(kp.khoaPhongId, c === true)}
        />
        <span className="min-w-0 flex-1">
          <span
            data-khoa-ten="true"
            className="block truncate text-[length:var(--text-label)] font-semibold leading-snug text-[var(--text-primary)]"
          >
            {boGhiChuNgoac(kp.tenKhoaPhong)}
          </span>
          <span className="block font-mono text-[length:var(--text-caption)] leading-tight text-[var(--text-primary)] opacity-60">
            {kp.maKhoaPhong}
          </span>
        </span>
      </span>

      {quyenMayTinh || quyenDichVu ? (
        <span className="flex shrink-0 items-center gap-3 text-[length:var(--text-caption)] font-medium tabular-nums text-[var(--text-primary)] opacity-75">
          {quyenMayTinh ? (
            <span
              data-stat-may="true"
              title={`${dinhDangSo(kp.soMayTinh)} máy tính`}
              aria-label={`${dinhDangSo(kp.soMayTinh)} máy tính`}
              className="inline-flex min-w-[38px] items-center justify-end gap-1.5 whitespace-nowrap"
            >
              {hienThongKe ? (
                <>
                  <Monitor className="h-3.5 w-3.5 shrink-0 opacity-70" aria-hidden="true" />
                  <span>{dinhDangSo(kp.soMayTinh)}</span>
                </>
              ) : (
                <Skeleton treHienThi={false} className="h-3.5 w-8 rounded-[var(--radius-4)]" />
              )}
            </span>
          ) : null}
          {quyenDichVu ? (
            <span
              data-stat-tk="true"
              title={`${dinhDangSo(tongTk)} tài khoản`}
              aria-label={`${dinhDangSo(tongTk)} tài khoản`}
              className="inline-flex min-w-[38px] items-center justify-end gap-1.5 whitespace-nowrap"
            >
              {hienThongKe ? (
                <>
                  <User className="h-3.5 w-3.5 shrink-0 opacity-70" aria-hidden="true" />
                  <span>{dinhDangSo(tongTk)}</span>
                </>
              ) : (
                <Skeleton treHienThi={false} className="h-3.5 w-8 rounded-[var(--radius-4)]" />
              )}
            </span>
          ) : null}
        </span>
      ) : null}
    </label>
  );
});

interface NoiDungBaoCaoItem {
  key: string;
  nhan: string;
  icon: ComponentType<MacIconProps>;
  checked: boolean;
  disabled: boolean;
  disabledTitle?: string;
  onToggle: () => void;
}

const XuatBaoCaoKhoaPhongForm = memo(
  function XuatBaoCaoKhoaPhongForm({
    macDinhKey,
    open,
    dangXuat,
    onDangXuatChange,
    onDong,
  }: {
    macDinhKey: string;
    open: boolean;
    dangXuat: boolean;
    onDangXuatChange: (next: boolean) => void;
    onDong: () => void;
  }) {
    const { coQuyen } = useNguoiDungHienTai();
    const draftKey = `xuat-bao-cao-khoa-phong:${macDinhKey || 'default'}`;
    const baselineDraft = useMemo<DraftXuatBaoCaoKhoaPhong>(
      () => ({
        phamVi: 'CHON_KHOA',
        khoaChonIds: macDinhKey ? macDinhKey.split(',').filter(Boolean) : [],
        kieuBoCuc: 'GOP_THEO_MUC',
        gomMayTinh: true,
        gomTaiKhoanNv: true,
        gomTaiKhoanKhoa: true,
        gomTaiSanKhac: true,
      }),
      [macDinhKey],
    );
    const baselineJson = useMemo(() => JSON.stringify(baselineDraft), [baselineDraft]);
    const [banNhapBanDau] = useState<DraftXuatBaoCaoKhoaPhong | null>(
      () => docBanNhapForm<DraftXuatBaoCaoKhoaPhong>(draftKey)?.data ?? null,
    );

    const [phamVi, setPhamVi] = useState<PhamViChonKhoa>(
      () => banNhapBanDau?.phamVi ?? baselineDraft.phamVi,
    );
    const [phamViMenuMo, setPhamViMenuMo] = useState(false);
    const [khoaChonIds, setKhoaChonIds] = useState<string[]>(() =>
      Array.isArray(banNhapBanDau?.khoaChonIds)
        ? banNhapBanDau.khoaChonIds
        : baselineDraft.khoaChonIds,
    );
    const [tuKhoa, setTuKhoa] = useState('');
    const [kieuBoCuc, setKieuBoCuc] = useState<KieuBoCucBaoCaoKhoaPhong>(
      () => banNhapBanDau?.kieuBoCuc ?? baselineDraft.kieuBoCuc,
    );
    const [gomMayTinh, setGomMayTinh] = useState(
      () => banNhapBanDau?.gomMayTinh ?? baselineDraft.gomMayTinh,
    );
    const [gomTaiKhoanNv, setGomTaiKhoanNv] = useState(
      () => banNhapBanDau?.gomTaiKhoanNv ?? baselineDraft.gomTaiKhoanNv,
    );
    const [gomTaiKhoanKhoa, setGomTaiKhoanKhoa] = useState(
      () => banNhapBanDau?.gomTaiKhoanKhoa ?? baselineDraft.gomTaiKhoanKhoa,
    );
    const [gomTaiSanKhac, setGomTaiSanKhac] = useState(
      () => banNhapBanDau?.gomTaiSanKhac ?? baselineDraft.gomTaiSanKhac,
    );
    const [loi, setLoi] = useState<string | null>(null);

    const daXuatHoacHuyRef = useRef(false);
    const currentDraft = useMemo<DraftXuatBaoCaoKhoaPhong>(
      () => ({
        phamVi,
        khoaChonIds,
        kieuBoCuc,
        gomMayTinh,
        gomTaiKhoanNv,
        gomTaiKhoanKhoa,
        gomTaiSanKhac,
      }),
      [phamVi, khoaChonIds, kieuBoCuc, gomMayTinh, gomTaiKhoanNv, gomTaiKhoanKhoa, gomTaiSanKhac],
    );

    useEffect(() => {
      if (daXuatHoacHuyRef.current) return;
      if (JSON.stringify(currentDraft) === baselineJson) {
        xoaBanNhapForm(draftKey);
      } else {
        luuBanNhapForm(draftKey, currentDraft);
      }
    }, [baselineJson, currentDraft, draftKey]);

    const xuLyHuyVaXoaNhap = useCallback(() => {
      daXuatHoacHuyRef.current = true;
      xoaBanNhapForm(draftKey);
      onDong();
    }, [draftKey, onDong]);

    const khoaQuery = useQuery<KhoaPhongNode[]>({
      queryKey: ['khoa-phong', 'list'],
      queryFn: () => goiApi<KhoaPhongNode[]>('/khoa-phong', { boQuaHopThoai403: true }),
      enabled: open,
      staleTime: 30_000,
    });

    const xemTruocQuery = useQuery<XemTruocBaoCaoKhoaPhongDto>({
      queryKey: ['bao-cao-khoa-phong', 'xem-truoc'],
      queryFn: () =>
        goiApi<XemTruocBaoCaoKhoaPhongDto>('/tong-quan/bao-cao-khoa-phong/xem-truoc', {
          method: 'POST',
          body: JSON.stringify({}),
        }),
      enabled: open,
      staleTime: 0,
      refetchOnMount: 'always',
    });

    const previewData = xemTruocQuery.data;
    const quyenMayTinh = previewData?.quyenXemMayTinh ?? coQuyen(MA_QUYEN.MAY_TINH_XEM);
    const quyenDichVu = previewData?.quyenXemDichVu ?? coQuyen(MA_QUYEN.DICH_VU_CNTT_XEM);
    const quyenTaiSan = previewData?.quyenXemTaiSan ?? coQuyen(MA_QUYEN.TAI_SAN_XEM);

    const danhSachKhoa = useMemo(() => {
      if (previewData?.chiTietKhoaPhong && previewData.chiTietKhoaPhong.length > 0) {
        return previewData.chiTietKhoaPhong;
      }
      return (khoaQuery.data ?? [])
        .map((kp) => ({
          khoaPhongId: kp.id,
          maKhoaPhong: kp.maKhoaPhong,
          tenKhoaPhong: kp.tenKhoaPhong,
          soMayTinh: kp.tongMayTinh ?? 0,
          soMayDangSuDung: kp.dangSuDung ?? 0,
          soNhanVien: 0,
          soTaiKhoanCaNhan: 0,
          soTaiKhoanKhoaPhong: 0,
          soTaiSanKhac: 0,
        }))
        .sort((a, b) => a.tenKhoaPhong.localeCompare(b.tenKhoaPhong, 'vi'));
    }, [khoaQuery.data, previewData?.chiTietKhoaPhong]);

    const khoaChonSet = useMemo(() => new Set(khoaChonIds), [khoaChonIds]);

    const danhSachKhoaLoc = useMemo(
      () => danhSachKhoa.filter((item) => khopTimKhoaPhong(item, tuKhoa)),
      [danhSachKhoa, tuKhoa],
    );

    const mucDangChon = useMemo(() => {
      if (phamVi === 'TOAN_VIEN') return danhSachKhoa;
      return danhSachKhoa.filter((k) => khoaChonSet.has(k.khoaPhongId));
    }, [danhSachKhoa, khoaChonSet, phamVi]);

    const thongKeChon = useMemo(() => {
      let may = 0;
      let tkCaNhan = 0;
      let tkKhoa = 0;
      let tsKhac = 0;
      for (const k of mucDangChon) {
        may += k.soMayTinh;
        tkCaNhan += k.soTaiKhoanCaNhan;
        tkKhoa += k.soTaiKhoanKhoaPhong;
        tsKhac += k.soTaiSanKhac;
      }
      return {
        soKhoa: mucDangChon.length,
        may,
        tkCaNhan,
        tkKhoa,
        tsKhac,
      };
    }, [mucDangChon]);

    const tomTatSoLieu = useMemo(() => {
      const parts: string[] = [];
      if (quyenMayTinh && gomMayTinh) {
        parts.push(`${dinhDangSo(thongKeChon.may)}\u00A0máy`);
      }
      const tongTkChon =
        (quyenDichVu && gomTaiKhoanNv ? thongKeChon.tkCaNhan : 0) +
        (quyenDichVu && gomTaiKhoanKhoa ? thongKeChon.tkKhoa : 0);
      if (quyenDichVu && (gomTaiKhoanNv || gomTaiKhoanKhoa)) {
        parts.push(`${dinhDangSo(tongTkChon)}\u00A0tài khoản`);
      }
      if (quyenTaiSan && gomTaiSanKhac) {
        parts.push(`${dinhDangSo(thongKeChon.tsKhac)}\u00A0tài sản`);
      }
      return parts;
    }, [
      quyenMayTinh,
      gomMayTinh,
      quyenDichVu,
      gomTaiKhoanNv,
      gomTaiKhoanKhoa,
      quyenTaiSan,
      gomTaiSanKhac,
      thongKeChon,
    ]);

    const danhSachNoiDung: NoiDungBaoCaoItem[] = [
      {
        key: 'may-tinh',
        nhan: 'Máy tính & hệ điều hành',
        icon: Monitor,
        checked: quyenMayTinh && gomMayTinh,
        disabled: !quyenMayTinh,
        disabledTitle: 'Tài khoản chưa có quyền xem máy tính',
        onToggle: () => {
          setLoi(null);
          setGomMayTinh((v) => !v);
        },
      },
      {
        key: 'tai-khoan-nv',
        nhan: 'Tài khoản nhân viên',
        icon: User,
        checked: quyenDichVu && gomTaiKhoanNv,
        disabled: !quyenDichVu,
        disabledTitle: 'Tài khoản chưa có quyền xem dịch vụ',
        onToggle: () => {
          setLoi(null);
          setGomTaiKhoanNv((v) => !v);
        },
      },
      {
        key: 'tai-khoan-khoa',
        nhan: 'Tài khoản dùng chung',
        icon: UsersRound,
        checked: quyenDichVu && gomTaiKhoanKhoa,
        disabled: !quyenDichVu,
        disabledTitle: 'Tài khoản chưa có quyền xem dịch vụ',
        onToggle: () => {
          setLoi(null);
          setGomTaiKhoanKhoa((v) => !v);
        },
      },
      {
        key: 'tai-san-khac',
        nhan: 'Tài sản khác',
        icon: Boxes,
        checked: quyenTaiSan && gomTaiSanKhac,
        disabled: !quyenTaiSan,
        disabledTitle: 'Tài khoản chưa có quyền xem tài sản',
        onToggle: () => {
          setLoi(null);
          setGomTaiSanKhac((v) => !v);
        },
      },
    ];

    const toggleKhoa = useCallback((id: string, checked: boolean) => {
      setLoi(null);
      setKhoaChonIds((prev) => {
        if (checked) return prev.includes(id) ? prev : [...prev, id];
        return prev.filter((item) => item !== id);
      });
    }, []);

    const chonTatCaDangLoc = () => {
      setLoi(null);
      setKhoaChonIds((prev) => {
        const next = new Set(prev);
        for (const k of danhSachKhoaLoc) next.add(k.khoaPhongId);
        return Array.from(next);
      });
    };

    const boChonTatCa = () => {
      setLoi(null);
      if (tuKhoa.trim()) {
        const locSet = new Set(danhSachKhoaLoc.map((k) => k.khoaPhongId));
        setKhoaChonIds((prev) => prev.filter((id) => !locSet.has(id)));
      } else {
        setKhoaChonIds([]);
      }
    };

    const xuLyXuatBaoCao = async (e: React.FormEvent) => {
      e.preventDefault();
      if (dangXuat) return;
      setLoi(null);

      if (phamVi === 'CHON_KHOA' && khoaChonIds.length === 0) {
        setLoi('Vui lòng chọn ít nhất 1 khoa, phòng hoặc chuyển sang "Toàn bệnh viện".');
        return;
      }

      const noiDung = {
        mayTinh: quyenMayTinh && gomMayTinh,
        taiKhoanNhanVien: quyenDichVu && gomTaiKhoanNv,
        taiKhoanKhoaPhong: quyenDichVu && gomTaiKhoanKhoa,
        taiSanKhac: quyenTaiSan && gomTaiSanKhac,
      };

      if (
        !noiDung.mayTinh &&
        !noiDung.taiKhoanNhanVien &&
        !noiDung.taiKhoanKhoaPhong &&
        !noiDung.taiSanKhac
      ) {
        setLoi('Vui lòng chọn ít nhất 1 mục nội dung báo cáo.');
        return;
      }

      const laTatCaKhoa =
        phamVi === 'TOAN_VIEN' ||
        (danhSachKhoa.length > 0 && khoaChonIds.length === danhSachKhoa.length);

      const payload: XuatBaoCaoKhoaPhongDto = {
        ...(laTatCaKhoa ? {} : { khoaPhongIds: khoaChonIds }),
        kieuBoCuc,
        noiDung,
      };

      onDangXuatChange(true);
      try {
        const ngay = previewData?.ngayBaoCaoIso || new Date().toISOString().slice(0, 10);
        const tenFile = await taiXuongFilePost(
          '/tong-quan/bao-cao-khoa-phong/xuat-excel',
          payload,
          `bao-cao-ha-tang-${ngay}.xlsx`,
        );
        thongBao.thanhCong('Đã xuất báo cáo Excel chuẩn biểu mẫu.', {
          description: tenFile,
        });
        daXuatHoacHuyRef.current = true;
        xoaBanNhapForm(draftKey);
        onDong();
      } catch (err) {
        const msg =
          err instanceof ApiClientError
            ? err.status === 404
              ? 'Máy chủ API chưa nạp dịch vụ xuất báo cáo. Vui lòng khởi động lại máy chủ API rồi thử lại.'
              : err.message
            : 'Không thể tạo tệp báo cáo lúc này. Vui lòng thử lại.';
        setLoi(msg);
      } finally {
        onDangXuatChange(false);
      }
    };

    const dangTaiDanhSach = xemTruocQuery.isLoading && !previewData && danhSachKhoa.length === 0;
    const daChonHetDangLoc =
      danhSachKhoaLoc.length > 0 && danhSachKhoaLoc.every((kp) => khoaChonSet.has(kp.khoaPhongId));
    const coChonTrongDangLoc = danhSachKhoaLoc.some((kp) => khoaChonSet.has(kp.khoaPhongId));
    const coNoiDungDuocChon = tomTatSoLieu.length > 0;

    return (
      <form
        onSubmit={(e) => void xuLyXuatBaoCao(e)}
        noValidate
        className="relative flex min-h-0 flex-1 flex-col overflow-hidden"
      >
        <div className="mac-scroll-clean min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-3.5 pb-[136px]! pt-[54px] [scroll-padding-bottom:144px] [scroll-padding-top:60px] sm:px-4 sm:pb-[88px]! sm:[scroll-padding-bottom:96px]">
          <AnimatedErrorBanner loi={loi} />

          {/* Phần 1: Chọn phạm vi (dropdown gọn trên tiêu đề + nút Chọn tất cả / Bỏ chọn bên phải) */}
          <section
            data-form-section="true"
            className="mac-form-section flex flex-col gap-[var(--seg-heading-gap)]"
          >
            <div className="mac-form-section-head flex flex-wrap items-center justify-between gap-2 px-[var(--seg-heading-px)]">
              <DropdownMenu open={phamViMenuMo} onOpenChange={setPhamViMenuMo}>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    aria-label="Chọn phạm vi xuất báo cáo"
                    className="-ml-1.5 inline-flex min-h-[32px] cursor-pointer items-center gap-1 rounded-[var(--radius-6)] px-1.5 text-[length:var(--seg-heading-size)] font-semibold leading-snug tracking-[-0.015em] text-[var(--primary)] transition-colors duration-[var(--duration-fast)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
                  >
                    <span>
                      {phamVi === 'TOAN_VIEN' ? 'Toàn bệnh viện' : 'Chọn khoa/phòng'}
                    </span>
                    <ChevronDown
                      aria-hidden="true"
                      className={cn(
                        'h-4 w-4 shrink-0 transition-transform duration-[var(--duration-popover)] ease-[var(--ease-out)] motion-reduce:transition-none',
                        phamViMenuMo && 'rotate-180',
                      )}
                    />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="start"
                  sideOffset={6}
                  className="z-[var(--z-popover)] min-w-[216px]"
                >
                  <DropdownMenuItem
                    onSelect={() => {
                      setPhamVi('CHON_KHOA');
                      setLoi(null);
                    }}
                    className={cn(
                      'justify-between',
                      phamVi === 'CHON_KHOA' && 'bg-[var(--primary-soft)] font-semibold text-[var(--primary)]',
                    )}
                  >
                    <span>Chọn khoa/phòng</span>
                    {phamVi === 'CHON_KHOA' ? (
                      <Check className="h-4 w-4 shrink-0 text-[var(--primary)]" strokeWidth={2.4} aria-hidden="true" />
                    ) : null}
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onSelect={() => {
                      setPhamVi('TOAN_VIEN');
                      setLoi(null);
                    }}
                    className={cn(
                      'justify-between',
                      phamVi === 'TOAN_VIEN' && 'bg-[var(--primary-soft)] font-semibold text-[var(--primary)]',
                    )}
                  >
                    <span>Toàn bệnh viện</span>
                    {phamVi === 'TOAN_VIEN' ? (
                      <Check className="h-4 w-4 shrink-0 text-[var(--primary)]" strokeWidth={2.4} aria-hidden="true" />
                    ) : danhSachKhoa.length > 0 ? (
                      <span className="text-[length:var(--text-caption)] tabular-nums opacity-65">
                        {dinhDangSo(danhSachKhoa.length)}
                      </span>
                    ) : null}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              {phamVi === 'CHON_KHOA' ? (
                <div className="flex shrink-0 items-center gap-1">
                  {(tuKhoa.trim() ? coChonTrongDangLoc : khoaChonIds.length > 0) ? (
                    <button
                      type="button"
                      onClick={boChonTatCa}
                      className="inline-flex min-h-[32px] cursor-pointer items-center rounded-[var(--radius-6)] px-2 text-[length:var(--text-caption)] font-medium text-[var(--text-primary)] opacity-70 transition-colors [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)] [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
                    >
                      Bỏ chọn
                    </button>
                  ) : null}
                  {!daChonHetDangLoc ? (
                    <button
                      type="button"
                      disabled={danhSachKhoaLoc.length === 0}
                      onClick={chonTatCaDangLoc}
                      className="inline-flex min-h-[32px] cursor-pointer items-center rounded-[var(--radius-6)] px-2 text-[length:var(--text-caption)] font-medium text-[var(--primary)] transition-colors [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--primary-soft)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] disabled:cursor-not-allowed disabled:opacity-45"
                    >
                      {tuKhoa.trim() ? 'Chọn kết quả' : 'Chọn tất cả'}
                    </button>
                  ) : null}
                </div>
              ) : (
                <span className="text-[length:var(--text-caption)] font-medium tabular-nums text-[var(--text-primary)] opacity-70">
                  Tất cả {dinhDangSo(danhSachKhoa.length)}&nbsp;khoa, phòng
                </span>
              )}
            </div>

            <div
              data-disclosure-card="true"
              className="mac-inset space-y-0!"
            >
              <MacFluidDisclosure
                open={phamVi === 'CHON_KHOA'}
                contentClassName="space-y-2.5"
                clipRadius="16px"
              >
                <MacSearchInput
                  value={tuKhoa}
                  onValueChange={setTuKhoa}
                  onClear={() => setTuKhoa('')}
                  phimTatTimKiem={false}
                  placeholder="Tìm khoa, phòng..."
                  aria-label="Tìm kiếm khoa, phòng để đưa vào báo cáo"
                  className="w-full sm:w-full"
                  inputClassName="md:h-[var(--control-h-toolbar)]! md:min-h-[var(--control-h-toolbar)]!"
                />

                {/* Danh sách checklist khoa, phòng — 4 dòng trọn vẹn (54px × 4 = 216px) */}
                <div
                  role="group"
                  aria-label="Danh sách khoa, phòng"
                  className="overflow-hidden rounded-[var(--radius-item)]"
                >
                  <div className="mac-scroll-clean max-h-[216px] overflow-y-auto overscroll-contain [&_label[data-selected='true']+label[data-selected='true']]:rounded-t-none">
                    {dangTaiDanhSach ? (
                      <div aria-hidden="true">
                        {[68, 56, 74, 52].map((w, i) => (
                          <div
                            key={i}
                            className="flex h-[54px] items-center justify-between gap-2.5 px-3 sm:gap-3 sm:px-3.5"
                          >
                            <div className="flex min-w-0 flex-1 items-center gap-2.5">
                              <Skeleton className="h-[var(--checkbox-size)] w-[var(--checkbox-size)] shrink-0 rounded-[var(--radius-2)]" />
                              <div className="min-w-0 flex-1 space-y-1.5">
                                <Skeleton
                                  className="h-3.5 rounded-[var(--radius-2)]"
                                  style={{ width: `${w}%` }}
                                />
                                <Skeleton className="h-3 w-12 rounded-[var(--radius-2)]" />
                              </div>
                            </div>
                            <div className="flex shrink-0 items-center gap-3">
                              <Skeleton className="h-3.5 w-8 rounded-[var(--radius-2)]" />
                              <Skeleton className="h-3.5 w-8 rounded-[var(--radius-2)]" />
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : danhSachKhoaLoc.length === 0 ? (
                      <p className="px-3.5 py-7 text-center text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-65">
                        Không tìm thấy khoa, phòng khớp từ khóa &ldquo;{tuKhoa}&rdquo;.
                      </p>
                    ) : (
                      danhSachKhoaLoc.map((kp) => (
                        <KhoaChecklistRow
                          key={kp.khoaPhongId}
                          kp={kp}
                          daChon={khoaChonSet.has(kp.khoaPhongId)}
                          hienThongKe={Boolean(previewData)}
                          quyenMayTinh={quyenMayTinh}
                          quyenDichVu={quyenDichVu}
                          onToggle={toggleKhoa}
                        />
                      ))
                    )}
                  </div>
                </div>
              </MacFluidDisclosure>

              <MacFluidDisclosure
                open={phamVi === 'TOAN_VIEN'}
                clipRadius="12px"
              >
                <p className="px-1 py-1 text-[length:var(--text-caption)] leading-relaxed text-[var(--text-primary)] opacity-75">
                  Xuất dữ liệu của toàn bộ{' '}
                  <strong className="font-semibold text-[var(--text-primary)]">
                    {dinhDangSo(danhSachKhoa.length)}&nbsp;khoa, phòng
                  </strong>{' '}
                  trong phạm vi được phân công.
                </p>
              </MacFluidDisclosure>
            </div>
          </section>

          {/* Phần 2: Nội dung báo cáo — danh sách dọc 1 cột (biểu tượng trái + tên + dấu tích phải) */}
          <FormSection className="space-y-0! p-1.5!" tieuDe="Nội dung báo cáo">
            <div role="group" aria-label="Nội dung báo cáo">
              {danhSachNoiDung.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.key}
                    type="button"
                    role="checkbox"
                    aria-checked={item.checked}
                    disabled={item.disabled}
                    title={item.disabled ? item.disabledTitle : undefined}
                    onClick={item.onToggle}
                    className={cn(
                      'relative flex min-h-[44px] w-full items-center justify-between gap-3 rounded-[var(--radius-6)] px-3 py-2 text-left transition-colors duration-[var(--duration-fast)] focus-visible:z-10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--primary)]',
                      'after:pointer-events-none after:absolute after:bottom-0 after:left-[2.625rem] after:right-3 after:h-px after:bg-[var(--border)] after:transition-opacity last:after:hidden',
                      '[@media(hover:hover)_and_(pointer:fine)]:hover:after:opacity-0 [@media(hover:hover)_and_(pointer:fine)]:has-[+button:hover]:after:opacity-0',
                      item.disabled
                        ? 'cursor-not-allowed opacity-45'
                        : 'cursor-pointer [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)]',
                    )}
                  >
                    <span className="flex min-w-0 flex-1 items-center gap-3">
                      <Icon
                        className={cn(
                          'h-[18px] w-[18px] shrink-0 transition-colors duration-[var(--duration-fast)]',
                          item.checked
                            ? 'text-[var(--primary)]'
                            : 'text-[var(--text-primary)] opacity-60',
                        )}
                        aria-hidden="true"
                      />
                      <span
                        className={cn(
                          'truncate text-[length:var(--text-label)] font-medium leading-snug text-[var(--text-primary)]',
                          !item.checked && 'opacity-70',
                        )}
                      >
                        {item.nhan}
                      </span>
                    </span>
                    <Check
                      strokeWidth={2.4}
                      aria-hidden="true"
                      className={cn(
                        'h-4 w-4 shrink-0 text-[var(--primary)] transition-[opacity,transform] duration-[var(--duration-fast)] ease-[var(--ease-out)] motion-reduce:transition-opacity',
                        item.checked ? 'scale-100 opacity-100' : 'scale-75 opacity-0',
                      )}
                    />
                  </button>
                );
              })}
            </div>
          </FormSection>

          {/* Phần 3: Bố cục Excel — 2 thẻ minh họa SVG không viền, bo góc đồng tâm (12px + 6px = 18px) & nền chọn trượt mượt GPU */}
          <FormSection className="space-y-0! p-1.5!" tieuDe="Bố cục Excel">
            <div
              role="radiogroup"
              aria-label="Bố cục Excel"
              className="relative grid grid-cols-2 gap-1.5!"
            >
              <span
                aria-hidden="true"
                data-excel-layout-thumb="true"
                style={{
                  transform:
                    kieuBoCuc === 'TACH_THEO_KHOA'
                      ? 'translate3d(calc(100% + 0.375rem), 0, 0)'
                      : 'translate3d(0, 0, 0)',
                }}
                className="mac-sliding-thumb pointer-events-none absolute inset-y-0 left-0 z-0 w-[calc(50%_-_0.1875rem)] rounded-[var(--radius-6)] bg-[var(--primary-soft)] transition-transform duration-[var(--duration-tab-in)] ease-[var(--ease-panel)] motion-reduce:transition-none"
              />
              {(
                [
                  {
                    value: 'GOP_THEO_MUC' as const,
                    label: 'Gộp theo mục',
                    Icon: GopTheoMucExcelIcon,
                  },
                  {
                    value: 'TACH_THEO_KHOA' as const,
                    label: 'Mỗi khoa một trang',
                    Icon: MoiKhoaMotTrangExcelIcon,
                  },
                ] as const
              ).map(({ value, label, Icon }) => {
                const isSelected = kieuBoCuc === value;
                return (
                  <button
                    key={value}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    data-ripple="true"
                    tabIndex={isSelected ? 0 : -1}
                    onClick={() => setKieuBoCuc(value)}
                    onKeyDown={(e) => {
                      let nextValue: KieuBoCucBaoCaoKhoaPhong | null = null;
                      let nextIdx = 0;
                      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
                        nextValue = 'TACH_THEO_KHOA';
                        nextIdx = 1;
                      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
                        nextValue = 'GOP_THEO_MUC';
                        nextIdx = 0;
                      }
                      if (!nextValue) return;
                      e.preventDefault();
                      setKieuBoCuc(nextValue);
                      const radios =
                        e.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>(
                          '[role="radio"]',
                        );
                      radios?.[nextIdx]?.focus();
                    }}
                    className={cn(
                      'apple-store-card apple-store-card-clean group relative z-10 flex flex-col items-center gap-2 rounded-[var(--radius-6)]! p-2.5 text-center cursor-pointer',
                      isSelected && 'before:opacity-0!',
                    )}
                  >
                    <span className="apple-icon-float flex w-full items-center justify-center py-0.5">
                      <Icon active={isSelected} />
                    </span>
                    <span
                      data-label={label}
                      className={cn(
                        'inline-flex flex-col items-center text-[length:var(--text-caption)] leading-snug transition-[color,opacity] duration-[var(--duration-tab-in)] ease-[var(--ease-panel)] after:pointer-events-none after:invisible after:h-0 after:select-none after:overflow-hidden after:font-semibold after:content-[attr(data-label)]',
                        isSelected
                          ? 'font-semibold text-[var(--primary)] opacity-100'
                          : 'font-medium text-[var(--text-primary)] opacity-85',
                      )}
                    >
                      {label}
                    </span>
                  </button>
                );
              })}
            </div>
          </FormSection>
        </div>

        <DialogScrollEdge viTri="bottom" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 border-t border-[var(--border)] bg-[var(--tg-mobile-surface)] px-3.5 pb-[max(0.875rem,env(safe-area-inset-bottom))] pt-2.5 sm:border-t-0 sm:bg-transparent sm:px-4 sm:pb-3.5 sm:pt-4">
          <div className="pointer-events-auto flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
            {/* Tóm tắt dự kiến xuất gọn 1 cụm ngay thanh chân */}
            <div
              aria-live="polite"
              className="min-w-0 flex-1 text-[length:var(--text-caption)] leading-snug tabular-nums"
            >
              {thongKeChon.soKhoa === 0 ? (
                <p className="truncate text-[var(--text-primary)] opacity-60">
                  Chưa chọn khoa/phòng
                </p>
              ) : !coNoiDungDuocChon ? (
                <p className="truncate text-[var(--text-primary)] opacity-65">
                  Chưa chọn nội dung báo cáo
                </p>
              ) : xemTruocQuery.isError && !previewData ? (
                <div className="flex items-center gap-2">
                  <span className="truncate text-[var(--error)]">Chưa tải được số liệu</span>
                  <button
                    type="button"
                    onClick={() => void xemTruocQuery.refetch()}
                    className="shrink-0 cursor-pointer font-semibold text-[var(--primary)] underline-offset-2 hover:underline"
                  >
                    Thử lại
                  </button>
                </div>
              ) : (
                <>
                  <p className="truncate font-semibold text-[var(--text-primary)]">
                    {phamVi === 'TOAN_VIEN'
                      ? `Toàn bệnh viện (${dinhDangSo(thongKeChon.soKhoa)}\u00A0khoa/phòng)`
                      : `Đã chọn ${dinhDangSo(thongKeChon.soKhoa)}\u00A0khoa/phòng`}
                  </p>
                  {xemTruocQuery.isLoading && !previewData ? (
                    <Skeleton
                      treHienThi={false}
                      className="mt-1 h-3 w-36 rounded-[var(--radius-4)]"
                    />
                  ) : (
                    <p className="truncate text-[var(--text-primary)] opacity-70">
                      {tomTatSoLieu.join(' · ')}
                    </p>
                  )}
                </>
              )}
            </div>

            <FormActions className="shrink-0 justify-end gap-2 pt-0">
              <Button
                type="button"
                variant="control"
                disabled={dangXuat}
                onClick={xuLyHuyVaXoaNhap}
                className="min-w-[72px] font-medium"
              >
                Hủy
              </Button>
              <Button
                type="submit"
                variant="primary"
                dangTai={dangXuat}
                disabled={dangXuat}
                className="min-w-[132px]"
              >
                <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
                <span>Xuất báo cáo</span>
              </Button>
            </FormActions>
          </div>
        </div>
      </form>
    );
  },
  (prev, next) =>
    // Đóng băng hoàn toàn thân form 60 khoa trong suốt nhịp trượt đóng 200ms để không re-render thừa
    !next.open && prev.macDinhKey === next.macDinhKey && prev.dangXuat === next.dangXuat,
);

export function XuatBaoCaoKhoaPhongDialog({
  open,
  onOpenChange,
  khoaMacDinhIds,
}: XuatBaoCaoKhoaPhongDialogProps) {
  const macDinhKey = (khoaMacDinhIds ?? []).filter(Boolean).join(',');
  const [dangXuat, setDangXuat] = useState(false);
  const sessionKey = useDialogSessionKey(open, macDinhKey);

  return (
    <Dialog open={open} onOpenChange={(next) => !dangXuat && onOpenChange(next)}>
      <DialogContent
        choPhepThuKhiDangNhap
        className="relative flex max-w-[var(--popup-w-md)] flex-col overflow-hidden p-0"
      >
        <DialogScrollEdge viTri="top" />
        <DialogHeader className="pointer-events-none absolute inset-x-0 top-0 z-20 mb-0 px-4 pb-2 pt-3.5 pr-12 sm:px-4 sm:pt-3.5 sm:pr-12">
          <DialogTitle className="truncate">Xuất báo cáo</DialogTitle>
          <DialogDescription className="sr-only">
            Chọn khoa/phòng, nội dung và bố cục trang tính để xuất tệp báo cáo Excel.
          </DialogDescription>
        </DialogHeader>

        <XuatBaoCaoKhoaPhongForm
          key={sessionKey}
          macDinhKey={macDinhKey}
          open={open}
          dangXuat={dangXuat}
          onDangXuatChange={setDangXuat}
          onDong={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
}

'use client';

import {
  MA_MAU_EMAIL_NHAC_HAN,
  type CapNhatCauHinhNhacHanDto,
  type CapNhatSmtpDto,
  type CauHinhNhacHanDto,
  type KetQuaKiemTraSmtpDto,
  type KetQuaXemTruocMauEmailDto,
  type KiemTraSmtpDto,
  type MaMauEmailNhacHan,
  type MauEmailNhacHanDto,
  type MocCanhBaoHanDto,
  type ToneCanhBaoHan,
  type TrangThaiSmtpDto,
} from '@qltsbv/types';
import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { thongBao } from '@/lib/thong-bao';
import { TonePillBadge } from '@/components/dich-vu-cntt/trang-thai-dich-vu-badge';
import {
  Bell,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Edit,
  ExternalLink,
  Eye,
  EyeOff,
  Monitor,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Send,
  ShieldAlert,
  Smartphone,
  Trash2,
  X,
} from '@/components/icons/qltsbv-icons';
import { ConfirmDestructiveDialog } from '@/components/ui/alert-dialog';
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
import {
  AnimatedErrorBanner,
  FormField,
  InlineFieldError,
  Textarea,
} from '@/components/ui/form-section';
import { Input } from '@/components/ui/input';
import { MacFluidDisclosure } from '@/components/ui/mac-fluid-disclosure';
import { MacSelect } from '@/components/ui/mac-select';
import { MacTimePicker } from '@/components/ui/mac-time-picker';
import { MyDncIcon } from '@/components/ui/mydnc-icon';
import { MacSegmentedControl } from '@/components/ui/segmented-control';
import { SegmentedCardGroup } from '@/components/ui/segmented-card-group';
import { MacSwitch } from '@/components/ui/switch';
import {
  TableActionIconButton,
  tableActionIconClass,
} from '@/components/ui/table-action-button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import {
  useCapNhatCauHinhNhacHanMutation,
  useCapNhatSmtpMutation,
  useKiemTraSmtpMutation,
  useXemTruocMauEmailMutation,
} from '@/lib/dich-vu-cntt/api';
import {
  BIEN_MAU_EMAIL_NHAC_HAN,
  MAU_DAI_DIEN_FORM_EMAIL,
  hopNhatDanhSachMauWeb,
  layMauEmailMacDinhWeb,
} from '@/lib/dich-vu-cntt/mau-email-mac-dinh';
import {
  CAU_HINH_NHAC_HAN_MAC_DINH,
  kiemTraEmailHopLe,
  parseDanhSachEmail,
  timEmailKhongHopLe,
} from '@/lib/dich-vu-cntt/types';
import { dinhDangSo } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { ManCauHinhHeThong } from '@/stores/giao-dien.store';

const TUY_CHON_TONE: Array<{ value: ToneCanhBaoHan; label: string }> = [
  { value: 'blue', label: 'Xanh dương' },
  { value: 'yellow', label: 'Vàng' },
  { value: 'orange', label: 'Cam' },
  { value: 'red', label: 'Đỏ' },
  { value: 'green', label: 'Xanh lá' },
];

const TUY_CHON_MAU_THEO_MOC: Array<{ value: string; label: string }> = [
  { value: '__MAC_DINH__', label: 'Dùng mẫu mặc định' },
  { value: MA_MAU_EMAIL_NHAC_HAN.HANH_CHINH, label: 'Hành chính Bệnh viện' },
  { value: MA_MAU_EMAIL_NHAC_HAN.NHANH_GON, label: 'Nhắc nhanh nội bộ IT' },
  { value: MA_MAU_EMAIL_NHAC_HAN.KHAN_CAP, label: 'Cảnh báo khẩn cấp' },
];

const MOC_MAC_DINH_CHUAN: ReadonlyArray<MocCanhBaoHanDto> =
  CAU_HINH_NHAC_HAN_MAC_DINH.mocCanhBao.map((m) => ({
    ...m,
    mauEmailId: m.soNgayToiDa <= 7 ? MA_MAU_EMAIL_NHAC_HAN.KHAN_CAP : null,
  }));

const GIO_HHMM_REGEX = /^([01]\d|2[0-3]):[0-5]\d$/;
const SMTP_HOST_REGEX = /^[a-zA-Z0-9.-]+$/;

function layTenNganMau(id: MaMauEmailNhacHan | null | undefined): string {
  if (!id) return 'Mặc định';
  return MAU_DAI_DIEN_FORM_EMAIL[id]?.nhanNgan ?? 'Hành chính';
}

/* ============================================================================
 * 1. Màn Hub: Nhắc hạn & Gmail SMTP (gọn 1 thẻ tổng quan + 3 mục điều hướng)
 * ============================================================================ */

export function ManNhacHanTongQuan({
  cauHinh,
  trangThaiSmtp,
  dangTai,
  onChuyenMan,
  onMoTrangDichVu,
}: {
  cauHinh?: CauHinhNhacHanDto;
  trangThaiSmtp?: TrangThaiSmtpDto;
  dangTai: boolean;
  onChuyenMan: (man: ManCauHinhHeThong) => void;
  onMoTrangDichVu: () => void;
}) {
  if (dangTai && !cauHinh) {
    return (
      <div className="space-y-[var(--seg-section-gap)]">
        <div className="rounded-[var(--radius-card-sheet)] bg-[var(--right-sheet-card-bg)] px-[var(--seg-card-px)] py-[var(--seg-card-py)] space-y-3 shadow-[var(--right-sheet-card-shadow)]">
          <div className="flex items-center justify-between gap-2">
            <Skeleton surface="canvas" className="h-4 w-36 rounded-[var(--radius-2)]" />
            <Skeleton surface="canvas" className="h-5 w-16 rounded-full" />
          </div>
          <div className="grid grid-cols-2 divide-x divide-[var(--border)] border-t border-[var(--border)] pt-3">
            <div className="space-y-1.5 pr-3">
              <Skeleton surface="canvas" className="h-3 w-14 rounded-[var(--radius-2)]" />
              <Skeleton surface="canvas" className="h-4 w-24 rounded-[var(--radius-2)]" />
            </div>
            <div className="space-y-1.5 pl-3">
              <Skeleton surface="canvas" className="h-3 w-14 rounded-[var(--radius-2)]" />
              <Skeleton surface="canvas" className="h-4 w-24 rounded-[var(--radius-2)]" />
            </div>
          </div>
        </div>
        <SegmentedCardGroup tieuDe="Thiết lập nhắc hạn">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="flex min-h-[60px] items-center gap-3 bg-[var(--right-sheet-card-bg)] px-[var(--seg-card-px)] py-[var(--seg-card-py)]"
            >
              <Skeleton surface="canvas" className="h-9 w-9 shrink-0 rounded-[var(--radius-4)]" />
              <div className="min-w-0 flex-1 space-y-1.5">
                <Skeleton surface="canvas" className="h-4 w-36 rounded-[var(--radius-2)]" />
                <Skeleton surface="canvas" className="h-3.5 w-52 rounded-[var(--radius-2)]" />
              </div>
              <Skeleton surface="canvas" className="h-5 w-16 rounded-full" />
            </div>
          ))}
        </SegmentedCardGroup>
      </div>
    );
  }

  const batTuDong = Boolean(cauHinh?.batNhacGmailTuDong);
  const gioGui = cauHinh?.gioGuiHangNgay || '08:00';
  const soMocBat = (cauHinh?.mocCanhBao ?? []).filter((m) => m.guiGmail).length;
  const tongMoc = (cauHinh?.mocCanhBao ?? []).length || 5;
  const guiTongHop = Boolean(cauHinh?.guiTongHopHangNgay);
  const mauMacDinh = cauHinh?.mauMacDinhId ?? MA_MAU_EMAIL_NHAC_HAN.HANH_CHINH;
  const smtpSanSang = Boolean(trangThaiSmtp?.sanSangGui);

  return (
    <div className="space-y-[var(--seg-section-gap)]">
      {/* Thẻ tóm tắt trạng thái vận hành thực tế — gọn 2 ô, nhìn là nắm ngay */}
      <div className="rounded-[var(--radius-card-sheet)] bg-[var(--right-sheet-card-bg)] px-[var(--seg-card-px)] py-[var(--seg-card-py)] shadow-[var(--right-sheet-card-shadow)]">
        <div className="flex items-center justify-between gap-2.5">
          <p className="min-w-0 truncate text-[length:var(--text-label)] font-semibold leading-snug text-[var(--text-primary)]">
            Trạng thái nhắc hạn
          </p>
          <span
            className={cn(
              'shrink-0 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[length:var(--text-caption)] font-medium',
              batTuDong
                ? 'bg-[var(--primary-soft)] text-[var(--primary)]'
                : 'bg-[var(--bg-subtle)] text-[var(--text-primary)] opacity-75',
            )}
          >
            {batTuDong ? 'Đang bật' : 'Đang tắt'}
          </span>
        </div>

        <div className="mt-3 grid grid-cols-2 divide-x divide-[var(--border)] border-t border-[var(--border)] pt-3">
          <div className="min-w-0 pr-3">
            <span className="block text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-65">
              Lịch gửi
            </span>
            <span className="mt-0.5 block text-[length:var(--text-label)] font-semibold tabular-nums text-[var(--text-primary)]">
              {batTuDong ? `${gioGui} · ${dinhDangSo(soMocBat)}/${dinhDangSo(tongMoc)} mốc` : 'Đang tắt'}
            </span>
          </div>
          <div className="min-w-0 pl-3">
            <span className="block text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-65">
              Kiểu gửi
            </span>
            <span className="mt-0.5 block truncate text-[length:var(--text-label)] font-semibold text-[var(--text-primary)]">
              {guiTongHop ? 'Gộp theo ngày' : layTenNganMau(mauMacDinh)}
            </span>
          </div>
        </div>
      </div>

      {/* 3 mục điều hướng đồng bộ biểu tượng 2 màu chuẩn MyDNC 36×36 giống màn Cấu hình gốc */}
      <SegmentedCardGroup tieuDe="Thiết lập nhắc hạn">
        <button
          type="button"
          onClick={() => onChuyenMan('dich-vu-cntt-lich')}
          className="flex min-h-[60px] w-full cursor-pointer items-center gap-3 bg-[var(--right-sheet-card-bg)] px-[var(--seg-card-px)] py-[var(--seg-card-py)] text-left text-[var(--text-primary)] transition-colors duration-[var(--duration-fast)] ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-settings-cell-hover)] active:bg-[var(--bg-settings-cell-hover)] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)]"
        >
          <MyDncIcon id="lich-gia-han" size={36} />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[length:var(--seg-card-text-size)] font-medium leading-snug">
              Lịch &amp; mốc nhắc hạn
            </span>
            <span className="mt-0.5 block truncate text-[length:var(--seg-card-label-size)] leading-snug opacity-70">
              Giờ gửi, email nhận và mốc cảnh báo
            </span>
          </span>
          <span className="inline-flex shrink-0 items-center gap-1.5">
            <span className="whitespace-nowrap text-[length:var(--text-caption)] tabular-nums text-[var(--text-primary)] opacity-75">
              {`${dinhDangSo(tongMoc)}\u00a0mốc`}
            </span>
            <ChevronRight className="h-4 w-4 shrink-0 opacity-45" aria-hidden="true" />
          </span>
        </button>

        <button
          type="button"
          onClick={() => onChuyenMan('dich-vu-cntt-mau')}
          className="flex min-h-[60px] w-full cursor-pointer items-center gap-3 bg-[var(--right-sheet-card-bg)] px-[var(--seg-card-px)] py-[var(--seg-card-py)] text-left text-[var(--text-primary)] transition-colors duration-[var(--duration-fast)] ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-settings-cell-hover)] active:bg-[var(--bg-settings-cell-hover)] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)]"
        >
          <MyDncIcon id="ly-do-quyet-dinh" size={36} />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[length:var(--seg-card-text-size)] font-medium leading-snug">
              Mẫu nhắc hạn
            </span>
            <span className="mt-0.5 block truncate text-[length:var(--seg-card-label-size)] leading-snug opacity-70">
              4 mẫu thư chuẩn BVDNC
            </span>
          </span>
          <span className="inline-flex shrink-0 items-center gap-1.5">
            <span className="whitespace-nowrap rounded-full bg-[var(--bg-subtle)] px-2 py-0.5 text-[length:var(--text-caption)] font-medium text-[var(--text-primary)] opacity-85">
              {layTenNganMau(mauMacDinh)}
            </span>
            <ChevronRight className="h-4 w-4 shrink-0 opacity-45" aria-hidden="true" />
          </span>
        </button>

        <button
          type="button"
          onClick={() => onChuyenMan('dich-vu-cntt-smtp')}
          className="flex min-h-[60px] w-full cursor-pointer items-center gap-3 bg-[var(--right-sheet-card-bg)] px-[var(--seg-card-px)] py-[var(--seg-card-py)] text-left text-[var(--text-primary)] transition-colors duration-[var(--duration-fast)] ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-settings-cell-hover)] active:bg-[var(--bg-settings-cell-hover)] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)]"
        >
          <MyDncIcon id="thu-dien-tu" size={36} />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[length:var(--seg-card-text-size)] font-medium leading-snug">
              Gmail SMTP
            </span>
            <span className="mt-0.5 block truncate text-[length:var(--seg-card-label-size)] leading-snug opacity-70">
              {trangThaiSmtp?.smtpUser
                ? trangThaiSmtp.smtpUser
                : 'Tài khoản gửi và kiểm tra kết nối'}
            </span>
          </span>
          <span className="inline-flex shrink-0 items-center gap-1.5">
            <span
              className={cn(
                'whitespace-nowrap rounded-full px-2 py-0.5 text-[length:var(--text-caption)] font-medium',
                smtpSanSang
                  ? 'bg-[var(--primary-soft)] text-[var(--primary)]'
                  : 'bg-[var(--warning-soft)] text-[var(--warning)]',
              )}
            >
              {smtpSanSang ? 'Sẵn sàng' : 'Chưa cấu hình'}
            </span>
            <ChevronRight className="h-4 w-4 shrink-0 opacity-45" aria-hidden="true" />
          </span>
        </button>
      </SegmentedCardGroup>

      {/* Đường dẫn nhanh sang bảng theo dõi thời hạn & nhật ký gửi */}
      <div className="flex items-center justify-between gap-3 rounded-[var(--radius-card-sheet)] bg-[var(--right-sheet-card-bg)] px-[var(--seg-card-px)] py-[var(--seg-card-py)] shadow-[var(--right-sheet-card-shadow)]">
        <p className="min-w-0 truncate text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-80">
          Thời hạn &amp; lịch sử gửi
        </p>
        <Button
          type="button"
          size="sm"
          variant="secondary"
          className="shrink-0"
          onClick={onMoTrangDichVu}
        >
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Mở Dịch vụ</span>
        </Button>
      </div>
    </div>
  );
}

/* ============================================================================
 * 2. Màn con 1: Lịch & Mốc nhắc hạn (gọn 1 dòng / mốc, bấm Sửa mới xổ form)
 * ============================================================================ */

function ManNhacHanLichMocForm({
  cauHinh,
}: {
  cauHinh: CauHinhNhacHanDto;
}) {
  const formId = useId();
  const luuMutation = useCapNhatCauHinhNhacHanMutation({ imLangLoi: true });

  const [batTuDong, setBatTuDong] = useState(cauHinh.batNhacGmailTuDong);
  const [gioGui, setGioGui] = useState(cauHinh.gioGuiHangNgay || '08:00');
  const [guiTongHop, setGuiTongHop] = useState(Boolean(cauHinh.guiTongHopHangNgay));
  const [guiToiGmailNhanVien, setGuiToiGmailNhanVien] = useState(
    cauHinh.guiToiGmailNhanVien !== false,
  );
  const [emailList, setEmailList] = useState<string[]>(() =>
    parseDanhSachEmail((cauHinh.emailNhanMacDinh ?? []).join(', ')),
  );
  const [emailDraft, setEmailDraft] = useState('');
  const [mocList, setMocList] = useState<MocCanhBaoHanDto[]>(() =>
    [...(cauHinh.mocCanhBao ?? MOC_MAC_DINH_CHUAN)].sort((a, b) => b.soNgayToiDa - a.soNgayToiDa),
  );
  const [dangSuaMocId, setDangSuaMocId] = useState<string | null>(null);
  const [mocCanXoa, setMocCanXoa] = useState<MocCanhBaoHanDto | null>(null);
  const [xacNhanKhoiPhuc, setXacNhanKhoiPhuc] = useState(false);

  const [loiChung, setLoiChung] = useState<string | null>(null);
  const [loiEmail, setLoiEmail] = useState<string | undefined>(undefined);
  const [loiGio, setLoiGio] = useState<string | undefined>(undefined);
  const [loiMoc, setLoiMoc] = useState<string | undefined>(undefined);
  const emailInputRef = useRef<HTMLInputElement | null>(null);

  const commitEmails = useCallback((raw: string) => {
    const parsed = parseDanhSachEmail(raw);
    if (parsed.length === 0) {
      setEmailDraft('');
      return;
    }
    setEmailList((prev) => {
      const seen = new Set(prev.map((e) => e.toLowerCase()));
      const next = [...prev];
      for (const item of parsed) {
        const key = item.toLowerCase();
        if (!seen.has(key)) {
          seen.add(key);
          next.push(item);
        }
      }
      return next;
    });
    setEmailDraft('');
    setLoiEmail(undefined);
    setLoiChung(null);
  }, []);

  const capNhatMoc = useCallback((id: string, patch: Partial<MocCanhBaoHanDto>) => {
    setMocList((prev) => prev.map((m) => (m.id === id ? { ...m, ...patch } : m)));
    setLoiMoc(undefined);
    setLoiChung(null);
  }, []);

  const themMocMoi = useCallback(() => {
    if (mocList.length >= 12) {
      setLoiMoc('Tối đa 12 mốc cảnh báo thời hạn.');
      return;
    }
    const daCo = new Set(mocList.map((m) => m.soNgayToiDa));
    let goiY = 45;
    while (daCo.has(goiY)) goiY += 15;
    const newId = `moc-${Date.now()}`;
    setMocList((prev) => [
      {
        id: newId,
        soNgayToiDa: goiY,
        nhan: `Còn ${goiY} ngày`,
        tone: 'blue',
        guiGmail: true,
        mauEmailId: null,
      },
      ...prev,
    ]);
    setDangSuaMocId(newId);
    setLoiMoc(undefined);
  }, [mocList]);

  const xuLyLuu = async () => {
    setLoiChung(null);
    const pendingEmail = emailDraft.trim();
    const mergedEmails = pendingEmail
      ? Array.from(new Set([...emailList, ...parseDanhSachEmail(pendingEmail)]))
      : emailList;
    if (pendingEmail) {
      setEmailList(mergedEmails);
      setEmailDraft('');
    }

    const emailSai = timEmailKhongHopLe(mergedEmails);
    if (emailSai.length > 0) {
      setLoiEmail(`Email không hợp lệ: ${emailSai.join(', ')}`);
      emailInputRef.current?.focus();
      return;
    }
    if (!GIO_HHMM_REGEX.test(gioGui.trim())) {
      setLoiGio('Vui lòng chọn đúng giờ định dạng HH:mm (ví dụ 08:00).');
      return;
    }
    if (mocList.length === 0) {
      setLoiMoc('Cần ít nhất 1 mốc cảnh báo thời hạn.');
      return;
    }
    const seenDays = new Set<number>();
    for (const m of mocList) {
      if (!m.nhan.trim()) {
        setLoiMoc('Tên mốc cảnh báo không được để trống.');
        setDangSuaMocId(m.id);
        return;
      }
      if (seenDays.has(m.soNgayToiDa)) {
        setLoiMoc(`Mốc ${dinhDangSo(m.soNgayToiDa)} ngày đang bị trùng lặp.`);
        setDangSuaMocId(m.id);
        return;
      }
      seenDays.add(m.soNgayToiDa);
    }

    const payload: CapNhatCauHinhNhacHanDto = {
      batNhacGmailTuDong: batTuDong,
      emailNhanMacDinh: mergedEmails,
      gioGuiHangNgay: gioGui.trim(),
      mocCanhBao: [...mocList].sort((a, b) => a.soNgayToiDa - b.soNgayToiDa),
      mauMacDinhId: cauHinh.mauMacDinhId ?? MA_MAU_EMAIL_NHAC_HAN.HANH_CHINH,
      guiTongHopHangNgay: guiTongHop,
      guiToiGmailNhanVien,
      danhSachMau: hopNhatDanhSachMauWeb(cauHinh.danhSachMau),
    };

    try {
      await luuMutation.mutateAsync(payload);
      thongBao.thanhCong('Đã lưu cấu hình nhắc hạn.');
    } catch (err) {
      setLoiChung(err instanceof Error ? err.message : 'Không thể lưu cấu hình nhắc hạn.');
    }
  };

  return (
    <div className="space-y-[var(--seg-section-gap)]">
      <AnimatedErrorBanner loi={loiChung} />

      {/* Nhóm 1: Lịch gửi & Kiểu gửi */}
      <SegmentedCardGroup tieuDe="Lịch gửi tự động">
        <div
          data-disclosure-card="true"
          className="bg-[var(--right-sheet-card-bg)] px-[var(--seg-card-px)] py-[var(--seg-card-py)] [--bg-control:var(--bg-control-dialog)] [--bg-control-hover:var(--bg-control-dialog-hover)] [--shadow-control:none]"
        >
          <div className="flex min-h-[24px] items-center justify-between gap-3">
            <p className="min-w-0 text-[length:var(--text-label)] font-medium leading-snug text-[var(--text-primary)]">
              Gửi Gmail hằng ngày
            </p>
            <MacSwitch
              checked={batTuDong}
              onCheckedChange={(v) => {
                setBatTuDong(v);
                setLoiChung(null);
              }}
              ariaLabel="Bật tắt tự động gửi Gmail nhắc hạn"
            />
          </div>

          <MacFluidDisclosure open={batTuDong} contentClassName="pt-3" clipRadius="12px">
            <div className="flex items-center justify-between gap-3 border-t border-[var(--border)] pt-3">
              <label
                htmlFor={`${formId}-gio`}
                className="min-w-0 text-[length:var(--text-label)] text-[var(--text-primary)]"
              >
                Giờ gửi
              </label>
              <MacTimePicker
                id={`${formId}-gio`}
                align="end"
                ariaLabel="Giờ gửi nhắc hạn hằng ngày"
                value={gioGui}
                onChange={(next) => {
                  setGioGui(next);
                  setLoiGio(undefined);
                }}
                className="w-[116px] shrink-0 min-h-[38px]! rounded-[var(--radius-6)]! px-3! py-1.5!"
              />
            </div>
            <InlineFieldError loi={loiGio} />
          </MacFluidDisclosure>
        </div>

        <div className="space-y-2.5 bg-[var(--right-sheet-card-bg)] px-[var(--seg-card-px)] py-[var(--seg-card-py)] [--bg-control:var(--bg-control-dialog)] [--bg-control-hover:var(--bg-control-dialog-hover)] [--shadow-control:none]">
          <p className="text-[length:var(--text-label)] font-medium leading-snug text-[var(--text-primary)]">
            Kiểu gửi
          </p>
          <MacSegmentedControl<'RIENG' | 'GOP'>
            nhanAria="Chọn kiểu gửi thư nhắc hạn"
            fullWidth
            size="sm"
            giaTri={guiTongHop ? 'GOP' : 'RIENG'}
            onChange={(next) => setGuiTongHop(next === 'GOP')}
            danhSach={[
              { giaTri: 'RIENG', nhan: 'Từng dịch vụ' },
              { giaTri: 'GOP', nhan: 'Gộp theo ngày' },
            ]}
          />
        </div>
      </SegmentedCardGroup>

      {/* Nhóm 2: Email nhận nhắc hạn */}
      <SegmentedCardGroup tieuDe="Email nhận nhắc hạn">
        <div className="flex min-h-[48px] items-center justify-between gap-3 bg-[var(--right-sheet-card-bg)] px-[var(--seg-card-px)] py-[var(--seg-card-py)]">
          <div className="min-w-0">
            <p className="text-[length:var(--text-label)] font-medium leading-snug text-[var(--text-primary)]">
              Gửi tới Gmail được cấp của nhân viên
            </p>
          </div>
          <MacSwitch
            checked={guiToiGmailNhanVien}
            onCheckedChange={(v) => {
              setGuiToiGmailNhanVien(v);
              setLoiChung(null);
            }}
            ariaLabel="Tự động gửi tới tài khoản Gmail được cấp của nhân viên"
          />
        </div>
        <div
          data-disclosure-card="true"
          className="space-y-2 bg-[var(--right-sheet-card-bg)] px-[var(--seg-card-px)] py-[var(--seg-card-py)] [--bg-control:var(--bg-control-dialog)] [--bg-control-hover:var(--bg-control-dialog-hover)] [--shadow-control:none]"
        >
          <p className="text-[length:var(--text-label)] font-medium leading-snug text-[var(--text-primary)]">
            Email nhận mặc định (dự phòng)
          </p>
          <div
            onClick={(e) => {
              if ((e.target as HTMLElement | null)?.closest('button')) return;
              emailInputRef.current?.focus();
            }}
            data-invalid={loiEmail ? 'true' : undefined}
            className="mac-field-ring mac-field-ring-within flex min-h-[var(--control-h-field)] w-full cursor-text flex-wrap items-center gap-1.5 rounded-[var(--radius-field)] bg-[var(--bg-input)] px-3 py-1.5 text-[length:var(--text-field)] text-[var(--text-primary)] motion-reduce:transition-none"
          >
            {emailList.map((email) => {
              const hopLe = kiemTraEmailHopLe(email);
              return (
                <span
                  key={email.toLowerCase()}
                  className={cn(
                    'inline-flex max-w-full items-center gap-1 rounded-full py-0.5 pl-2.5 pr-1 text-[length:var(--text-caption)] font-medium',
                    hopLe
                      ? 'bg-[var(--primary-soft)] text-[var(--primary)]'
                      : 'bg-[var(--error-soft)] text-[var(--error)]',
                  )}
                >
                  <span className="max-w-[220px] truncate">{email}</span>
                  <button
                    type="button"
                    aria-label={`Xóa email ${email}`}
                    onClick={() => setEmailList((prev) => prev.filter((x) => x !== email))}
                    className="inline-flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded-full opacity-75 hover:opacity-100"
                  >
                    <X className="h-3 w-3" aria-hidden="true" />
                  </button>
                </span>
              );
            })}
            <input
              ref={emailInputRef}
              data-inline-chip-input="true"
              type="text"
              inputMode="email"
              value={emailDraft}
              placeholder={emailList.length === 0 ? 'Nhập email, nhấn Enter...' : 'Thêm email...'}
              aria-label="Email nhận mặc định"
              onChange={(e) => {
                const v = e.target.value;
                if (/[;,\n]/.test(v)) commitEmails(v);
                else {
                  setEmailDraft(v);
                  setLoiEmail(undefined);
                }
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ',' || e.key === ';') {
                  e.preventDefault();
                  if (emailDraft.trim()) commitEmails(emailDraft);
                } else if (e.key === 'Backspace' && !emailDraft && emailList.length > 0) {
                  setEmailList((prev) => prev.slice(0, -1));
                }
              }}
              onBlur={() => {
                if (emailDraft.trim()) commitEmails(emailDraft);
              }}
              className="min-w-[110px] flex-1 border-0 bg-transparent px-1 py-0.5 text-[length:var(--text-field)] text-[var(--text-primary)] outline-none placeholder:opacity-65"
            />
          </div>
          <InlineFieldError loi={loiEmail} />
        </div>
      </SegmentedCardGroup>

      {/* Nhóm 3: Mốc cảnh báo — dùng chuẩn SegmentedCardGroup để thẳng lề & đồng nhất cỡ chữ tiêu đề */}
      <div className="space-y-2 [--bg-control:var(--bg-control-dialog)] [--bg-control-hover:var(--bg-control-dialog-hover)] [--shadow-control:none]">
        <SegmentedCardGroup
          tieuDe={`Mốc cảnh báo (${dinhDangSo(mocList.length)})`}
          phuDePhai={
            <div className="-my-1.5 flex items-center gap-0.5">
              <TableActionIconButton
                tooltip="Khôi phục mốc mặc định"
                nhan="Khôi phục mốc mặc định"
                onClick={() => setXacNhanKhoiPhuc(true)}
                icon={<RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />}
              />
              <TableActionIconButton
                tooltip="Thêm mốc"
                nhan="Thêm mốc cảnh báo"
                onClick={themMocMoi}
                icon={<Plus className="h-4 w-4" aria-hidden="true" />}
              />
            </div>
          }
        >
          {mocList.map((moc) => {
            const dangSua = dangSuaMocId === moc.id;
            return (
              <div
                key={moc.id}
                data-disclosure-card="true"
                className="bg-[var(--right-sheet-card-bg)] px-[var(--seg-card-px)] py-3 shadow-[var(--right-sheet-card-shadow)]"
              >
                <div className="flex min-h-[34px] items-center justify-between gap-2">
                  <div className="flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1">
                    <TonePillBadge nhan={moc.nhan || 'Chưa đặt tên'} tone={moc.tone} />
                    <span className="shrink-0 text-[length:var(--text-caption)] font-medium tabular-nums text-[var(--text-primary)] opacity-80">
                      {moc.soNgayToiDa === 0 ? '0 ngày' : `≤ ${dinhDangSo(moc.soNgayToiDa)} ngày`}
                    </span>
                    {moc.mauEmailId && !guiTongHop ? (
                      <span className="rounded-full bg-[var(--bg-subtle)] px-2 py-0.5 text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-75">
                        {layTenNganMau(moc.mauEmailId)}
                      </span>
                    ) : null}
                  </div>

                  <div className="flex shrink-0 items-center gap-0.5">
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <button
                          type="button"
                          aria-pressed={moc.guiGmail}
                          aria-label={
                            moc.guiGmail
                              ? `Tắt gửi Gmail cho mốc ${moc.nhan}`
                              : `Bật gửi Gmail cho mốc ${moc.nhan}`
                          }
                          onClick={() => capNhatMoc(moc.id, { guiGmail: !moc.guiGmail })}
                          className={tableActionIconClass(
                            'neutral',
                            false,
                            moc.guiGmail ? 'text-[var(--primary)]' : 'opacity-40',
                          )}
                        >
                          <Bell filled={moc.guiGmail} className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </TooltipTrigger>
                      <TooltipContent side="top" sideOffset={6} size="sm">
                        <span>{moc.guiGmail ? 'Gửi Gmail: Bật' : 'Gửi Gmail: Tắt'}</span>
                      </TooltipContent>
                    </Tooltip>

                    <button
                      type="button"
                      aria-expanded={dangSua}
                      aria-label={dangSua ? `Thu gọn mốc ${moc.nhan}` : `Chỉnh sửa mốc ${moc.nhan}`}
                      onClick={() => setDangSuaMocId((cur) => (cur === moc.id ? null : moc.id))}
                      className={tableActionIconClass(
                        'neutral',
                        false,
                        dangSua ? 'bg-[var(--primary-soft)] text-[var(--primary)]' : undefined,
                      )}
                    >
                      <Edit className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>

                    {mocList.length > 1 ? (
                      <TableActionIconButton
                        tooltip="Xóa mốc"
                        nhan={`Xóa mốc ${moc.nhan}`}
                        tone="danger"
                        onClick={() => setMocCanXoa(moc)}
                        icon={<Trash2 className="h-3.5 w-3.5" aria-hidden="true" />}
                      />
                    ) : null}
                  </div>
                </div>

                <MacFluidDisclosure open={dangSua} contentClassName="pt-3 pb-0.5" clipRadius="12px">
                  <div className="space-y-3 border-t border-[var(--border)] pt-3">
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-[88px_minmax(0,1fr)_126px]">
                      <FormField nhan="Số ngày">
                        <Input
                          kieuNhap="so-nguyen"
                          maxLength={4}
                          aria-label={`Số ngày tối đa mốc ${moc.nhan}`}
                          value={String(moc.soNgayToiDa)}
                          onChange={(e) => {
                            const clean = e.target.value.replace(/\D/g, '').slice(0, 4);
                            capNhatMoc(moc.id, { soNgayToiDa: Math.max(0, Number(clean) || 0) });
                          }}
                        />
                      </FormField>
                      <FormField nhan="Tên mốc">
                        <Input
                          value={moc.nhan}
                          placeholder="Ví dụ: Sắp hết hạn"
                          onChange={(e) => capNhatMoc(moc.id, { nhan: e.target.value })}
                        />
                      </FormField>
                      <FormField nhan="Màu nhãn">
                        <MacSelect
                          value={moc.tone}
                          searchable={false}
                          className="w-full"
                          onChange={(v) => capNhatMoc(moc.id, { tone: v as ToneCanhBaoHan })}
                          options={TUY_CHON_TONE}
                          ariaLabel="Chọn màu cảnh báo"
                        />
                      </FormField>
                    </div>
                    <FormField nhan="Mẫu thư">
                      <MacSelect
                        value={moc.mauEmailId ?? '__MAC_DINH__'}
                        searchable={false}
                        className="w-full"
                        onChange={(v) =>
                          capNhatMoc(moc.id, {
                            mauEmailId:
                              v === '__MAC_DINH__' ? null : (v as MaMauEmailNhacHan),
                          })
                        }
                        options={TUY_CHON_MAU_THEO_MOC}
                        ariaLabel="Chọn mẫu thư cho mốc cảnh báo"
                      />
                    </FormField>
                  </div>
                </MacFluidDisclosure>
              </div>
            );
          })}
        </SegmentedCardGroup>
        <InlineFieldError loi={loiMoc} />
      </div>

      <Button
        type="button"
        variant="primary"
        className="w-full"
        dangTai={luuMutation.isPending}
        onClick={() => void xuLyLuu()}
      >
        <Save className="h-4 w-4" aria-hidden="true" />
        <span>Lưu cấu hình</span>
      </Button>

      <ConfirmDestructiveDialog
        open={Boolean(mocCanXoa)}
        onOpenChange={(o) => !o && setMocCanXoa(null)}
        tieuDe={`Xóa mốc "${mocCanXoa?.nhan ?? ''}"?`}
        moTa="Dịch vụ thuộc khoảng ngày này sẽ chuyển sang mốc gần nhất kế tiếp."
        nhanXacNhan="Xóa mốc"
        onConfirm={() => {
          if (mocCanXoa) {
            setMocList((prev) => prev.filter((m) => m.id !== mocCanXoa.id));
            setMocCanXoa(null);
          }
        }}
      />

      <ConfirmDestructiveDialog
        open={xacNhanKhoiPhuc}
        onOpenChange={setXacNhanKhoiPhuc}
        tieuDe="Khôi phục 5 mốc mặc định?"
        moTa="Đặt lại 5 mốc chuẩn (30, 15, 7, 3, 0 ngày), gắn mẫu Khẩn cấp cho mốc ≤ 7 ngày."
        nhanXacNhan="Khôi phục"
        bienThe="primary"
        onConfirm={() => {
          setMocList([...MOC_MAC_DINH_CHUAN].sort((a, b) => b.soNgayToiDa - a.soNgayToiDa));
          setDangSuaMocId(null);
          setXacNhanKhoiPhuc(false);
        }}
      />
    </div>
  );
}

export function ManNhacHanLichMoc({
  cauHinh,
  dangTai,
}: {
  cauHinh?: CauHinhNhacHanDto;
  dangTai: boolean;
}) {
  if (dangTai && !cauHinh) {
    return (
      <div className="space-y-[var(--seg-section-gap)]">
        <Skeleton surface="canvas" className="h-28 w-full rounded-[var(--radius-card-sheet)]" />
        <Skeleton surface="canvas" className="h-24 w-full rounded-[var(--radius-card-sheet)]" />
        <Skeleton surface="canvas" className="h-44 w-full rounded-[var(--radius-card-sheet)]" />
      </div>
    );
  }
  const data: CauHinhNhacHanDto = cauHinh ?? {
    batNhacGmailTuDong: false,
    emailNhanMacDinh: [],
    gioGuiHangNgay: '08:00',
    mocCanhBao: [...MOC_MAC_DINH_CHUAN],
    mauMacDinhId: MA_MAU_EMAIL_NHAC_HAN.HANH_CHINH,
    guiTongHopHangNgay: false,
    guiToiGmailNhanVien: true,
  };
  const resetKey = JSON.stringify([
    data.batNhacGmailTuDong,
    data.gioGuiHangNgay,
    data.guiTongHopHangNgay,
    data.guiToiGmailNhanVien,
    data.emailNhanMacDinh,
    data.mocCanhBao,
  ]);
  return <ManNhacHanLichMocForm key={resetKey} cauHinh={data} />;
}

/* ============================================================================
 * 3. Hộp thoại Xem trước Email thực tế (Desktop 640px / Mobile 375px + Gửi thử)
 * ============================================================================ */

const PREVIEW_FLUSH_STYLE = `<style>
html {
  overflow-y: scroll;
  scrollbar-gutter: stable;
  scrollbar-width: thin;
  scrollbar-color: rgba(15, 23, 42, 0.22) transparent;
}
html, body {
  background-color: #FFFFFF !important;
  margin: 0 !important;
  padding: 0 !important;
  min-height: 100%;
  overflow-x: hidden;
}
::-webkit-scrollbar { width: 6px; height: 6px; }
::-webkit-scrollbar-track { background: transparent; }
::-webkit-scrollbar-thumb { background: rgba(15, 23, 42, 0.22); border-radius: 9999px; }
::-webkit-scrollbar-thumb:hover { background: rgba(15, 23, 42, 0.38); }
body > table { background-color: transparent !important; }
.em-outer { padding: 0 !important; background-color: transparent !important; }
.em-outer > table { max-width: 100% !important; width: 100% !important; border: 0 !important; border-radius: 0 !important; }
</style>`;

function chuanHoaHtmlXemTruoc(html: string): string {
  return html.includes('</head>')
    ? html.replace('</head>', `${PREVIEW_FLUSH_STYLE}</head>`)
    : `${PREVIEW_FLUSH_STYLE}${html}`;
}

function XemTruocMauEmailNoiDung({
  mau,
  preview,
  dangTai,
  loiPreview,
  emailGoiY,
  smtpSanSang,
  onGuiThuMau,
  dangGuiThu,
  ketQuaGuiThu,
}: {
  mau: MauEmailNhacHanDto;
  preview: KetQuaXemTruocMauEmailDto | null;
  dangTai: boolean;
  loiPreview: string | null;
  emailGoiY: string;
  smtpSanSang: boolean;
  onGuiThuMau: (email: string) => void;
  dangGuiThu: boolean;
  ketQuaGuiThu: KetQuaKiemTraSmtpDto | null;
}) {
  const [khungXem, setKhungXem] = useState<'desktop' | 'mobile'>('desktop');
  const [emailThu, setEmailThu] = useState(emailGoiY);
  const [loiEmailThu, setLoiEmailThu] = useState<string | undefined>(undefined);
  const [loadedHtml, setLoadedHtml] = useState<string | null>(null);
  const [daHanhTrinhMo, setDaHanhTrinhMo] = useState(() => {
    if (typeof window === 'undefined') return true;
    return (
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ||
      document.documentElement.dataset.uiLevel === '0'
    );
  });
  const [ketQuaGuiThuLuu, setKetQuaGuiThuLuu] = useState<KetQuaKiemTraSmtpDto | null>(
    ketQuaGuiThu,
  );
  if (ketQuaGuiThu && ketQuaGuiThu !== ketQuaGuiThuLuu) {
    setKetQuaGuiThuLuu(ketQuaGuiThu);
  }
  const ketQuaGuiThuHienThi = ketQuaGuiThu ?? ketQuaGuiThuLuu;

  // Chờ hộp thoại hoàn tất nhịp nổi lên (--duration-modal) ở tỷ lệ 1:1 rồi mới hiện <iframe>
  // để vừa giữ trọn hiệu ứng xuất hiện/biến mất chuẩn hệ thống, vừa tuyệt đối không rung nét chữ trong iframe khi scale(0.965 -> 1)
  useEffect(() => {
    if (daHanhTrinhMo) return;
    const raw = window.getComputedStyle(document.documentElement).getPropertyValue('--duration-modal').trim();
    const ms = raw.endsWith('ms')
      ? Number.parseFloat(raw)
      : raw.endsWith('s')
        ? Number.parseFloat(raw) * 1000
        : 320;
    const delay = !Number.isFinite(ms) || ms <= 0 ? 0 : Math.min(ms + 16, 360);
    const timer = window.setTimeout(() => setDaHanhTrinhMo(true), delay);
    return () => window.clearTimeout(timer);
  }, [daHanhTrinhMo]);

  const previewHtmlPhang = useMemo(
    () => (preview?.html ? chuanHoaHtmlXemTruoc(preview.html) : null),
    [preview],
  );
  const dangChoTai = !previewHtmlPhang && !loiPreview;
  const iframeSanSang = Boolean(daHanhTrinhMo && previewHtmlPhang && loadedHtml === previewHtmlPhang);

  const xuLyGui = () => {
    const sach = emailThu.trim();
    if (!sach || !kiemTraEmailHopLe(sach)) {
      setLoiEmailThu('Vui lòng nhập địa chỉ email nhận thử hợp lệ.');
      return;
    }
    setLoiEmailThu(undefined);
    onGuiThuMau(sach);
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3.5 overflow-hidden px-5 pb-5 pt-[60px] [--bg-control:var(--bg-control-dialog)] [--bg-control-hover:var(--bg-control-dialog-hover)] [--shadow-control:none]">
      {/* Thanh tiêu đề + chuyển chế độ Máy tính / Điện thoại (giữ cứng chiều cao 2 dòng để không nhảy bố cục khi tải xong) */}
      <div className="flex shrink-0 flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
        <div className="min-w-0 flex-1">
          <span className="block text-[length:var(--text-caption)] font-medium text-[var(--text-primary)] opacity-65">
            Tiêu đề thư
          </span>
          <div className="mt-0.5 min-h-[2.625rem]">
            {preview?.subject ? (
              <p
                title={preview.subject}
                className="line-clamp-2 text-[length:var(--text-label)] font-semibold leading-snug text-[var(--text-primary)] [overflow-wrap:anywhere]"
              >
                {preview.subject}
              </p>
            ) : dangTai || dangChoTai ? (
              <div className="w-full space-y-1.5 pt-0.5" aria-label="Đang tải tiêu đề thư">
                <Skeleton className="h-3.5 w-11/12 rounded-[var(--radius-2)]" />
                <Skeleton className="h-3.5 w-2/3 rounded-[var(--radius-2)]" />
              </div>
            ) : (
              <p
                title={mau.tieuDeMau}
                className="line-clamp-2 text-[length:var(--text-label)] font-semibold leading-snug text-[var(--text-primary)] [overflow-wrap:anywhere]"
              >
                {mau.tieuDeMau}
              </p>
            )}
          </div>
        </div>
        <div className="hidden shrink-0 sm:block">
          <MacSegmentedControl<'desktop' | 'mobile'>
            vaiTro="tablist"
            chiIcon
            nhanAria="Chuyển khung xem trước máy tính hoặc điện thoại"
            size="sm"
            giaTri={khungXem}
            onChange={setKhungXem}
            danhSach={[
              {
                giaTri: 'desktop',
                nhan: 'Xem giao diện máy tính',
                icon: <Monitor className="h-[17px] w-[17px]" aria-hidden="true" />,
              },
              {
                giaTri: 'mobile',
                nhan: 'Xem giao diện điện thoại',
                icon: <Smartphone className="h-[17px] w-[17px]" aria-hidden="true" />,
              },
            ]}
          />
        </div>
      </div>

      <AnimatedErrorBanner loi={loiPreview} />

      {/* Khung xem trước cố định vị trí và chuyển mượt Máy tính ↔ Điện thoại bằng GPU opacity/scale (không co giật width) */}
      <div className="relative h-[min(420px,46dvh)] w-full shrink-0 md:h-auto md:min-h-0 md:flex-1 md:shrink">
        <div
          data-active={khungXem === 'desktop' ? 'true' : 'false'}
          aria-hidden={khungXem !== 'desktop' || undefined}
          inert={khungXem !== 'desktop' ? true : undefined}
          className="mac-preview-viewport-layer"
        >
          <div className="mac-preview-viewport-frame border border-[var(--border)]">
            {!loiPreview ? (
              <div
                aria-hidden="true"
                className={cn(
                  'pointer-events-none absolute inset-0 z-0 space-y-4 bg-[var(--bg-canvas)] p-6 transition-opacity duration-[var(--duration-fade-normal)] ease-[var(--ease-out)] motion-reduce:transition-none sm:p-7',
                  iframeSanSang ? 'opacity-0' : 'opacity-100',
                )}
              >
                <div className="flex items-center gap-3">
                  <Skeleton className="h-10 w-10 shrink-0 rounded-full" />
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <Skeleton className="h-4 w-56 rounded-[var(--radius-2)]" />
                    <Skeleton className="h-3.5 w-36 rounded-[var(--radius-2)]" />
                  </div>
                </div>
                <Skeleton className="h-6 w-3/4 rounded-[var(--radius-seg-inner)]" />
                <div className="space-y-2">
                  <Skeleton className="h-4 w-full rounded-[var(--radius-2)]" />
                  <Skeleton className="h-4 w-11/12 rounded-[var(--radius-2)]" />
                </div>
                <div className="space-y-2.5 pt-2">
                  <Skeleton className="mb-3 h-px w-full rounded-none" />
                  <Skeleton className="h-4 w-1/3 rounded-[var(--radius-2)]" />
                  <Skeleton className="h-9 w-full rounded-[var(--radius-3)]" />
                  <Skeleton className="h-9 w-full rounded-[var(--radius-3)]" />
                  <Skeleton className="h-9 w-full rounded-[var(--radius-3)]" />
                  <Skeleton className="h-9 w-4/5 rounded-[var(--radius-3)]" />
                </div>
              </div>
            ) : null}

            {previewHtmlPhang ? (
              <iframe
                title={`Bản xem trước mẫu ${mau.tenMau} (Máy tính)`}
                sandbox=""
                srcDoc={previewHtmlPhang}
                onLoad={() => setLoadedHtml(previewHtmlPhang)}
                className={cn(
                  'relative z-10 block h-full w-full border-0 bg-[var(--preview-paper-bg)] transition-opacity duration-[var(--duration-fade-normal)] ease-[var(--ease-out)] motion-reduce:transition-none',
                  iframeSanSang ? 'opacity-100' : 'opacity-0',
                )}
              />
            ) : null}
          </div>
        </div>

        <div
          data-active={khungXem === 'mobile' ? 'true' : 'false'}
          aria-hidden={khungXem !== 'mobile' || undefined}
          inert={khungXem !== 'mobile' ? true : undefined}
          className="mac-preview-viewport-layer"
        >
          <div className="mac-preview-viewport-frame max-w-[375px] border border-[var(--border)]">
            {previewHtmlPhang ? (
              <iframe
                title={`Bản xem trước mẫu ${mau.tenMau} (Điện thoại)`}
                sandbox=""
                srcDoc={previewHtmlPhang}
                className={cn(
                  'relative z-10 block h-full w-full border-0 bg-[var(--preview-paper-bg)] transition-opacity duration-[var(--duration-fade-normal)] ease-[var(--ease-out)] motion-reduce:transition-none',
                  iframeSanSang ? 'opacity-100' : 'opacity-0',
                )}
              />
            ) : null}
          </div>
        </div>
      </div>

      {/* Gửi thử mẫu vào Gmail (hợp nhất 1 ô viên thuốc bo full không viền) */}
      <div className="shrink-0 space-y-2 border-t border-[var(--border)] pt-3.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[length:var(--text-label)] font-medium text-[var(--text-primary)]">
            Gửi thử
          </span>
          {!smtpSanSang ? (
            <span className="text-[length:var(--text-caption)] text-[var(--warning)]">
              Chưa cấu hình SMTP
            </span>
          ) : null}
        </div>
        <div
          data-invalid={loiEmailThu ? 'true' : undefined}
          className="mac-inline-pill-field"
        >
          <Input
            type="email"
            data-pill="true"
            value={emailThu}
            placeholder="Email nhận..."
            aria-label="Email nhận thử mẫu nhắc hạn"
            aria-invalid={loiEmailThu ? true : undefined}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                if (smtpSanSang && !dangGuiThu) xuLyGui();
              }
            }}
            onChange={(e) => {
              setEmailThu(e.target.value);
              setLoiEmailThu(undefined);
            }}
            className="mac-inline-pill-input min-w-0 flex-1"
          />
          <Button
            type="button"
            size="sm"
            variant="primary"
            disabled={!smtpSanSang}
            dangTai={dangGuiThu}
            onClick={xuLyGui}
            className="mac-inline-pill-action shrink-0 px-3.5 sm:px-4"
          >
            <Send className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Gửi thử</span>
          </Button>
        </div>
        <InlineFieldError loi={loiEmailThu} />
        <MacFluidDisclosure
          open={Boolean(ketQuaGuiThu)}
          contentKey={ketQuaGuiThuHienThi?.thongDiep ?? ''}
          durationPreset="field-error"
          contentClassName="pt-0"
          clipRadius="var(--radius-item)"
        >
          {ketQuaGuiThuHienThi ? (
            <div
              role={ketQuaGuiThu ? 'status' : undefined}
              aria-live="polite"
              className={cn(
                'flex items-start gap-2 rounded-[var(--radius-item)] px-3 py-2 text-[length:var(--text-caption)] leading-snug',
                ketQuaGuiThuHienThi.thanhCong
                  ? 'bg-[var(--primary-soft)] text-[var(--primary)]'
                  : 'bg-[var(--error-soft)] text-[var(--error)]',
              )}
            >
              {ketQuaGuiThuHienThi.thanhCong ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              ) : (
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              )}
              <span>{ketQuaGuiThuHienThi.thongDiep}</span>
            </div>
          ) : null}
        </MacFluidDisclosure>
      </div>
    </div>
  );
}

function XemTruocMauEmailDialog({
  open,
  onOpenChange,
  mau,
  preview,
  dangTai,
  loiPreview,
  emailGoiY,
  smtpSanSang,
  onGuiThuMau,
  dangGuiThu,
  ketQuaGuiThu,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mau: MauEmailNhacHanDto;
  preview: KetQuaXemTruocMauEmailDto | null;
  dangTai: boolean;
  loiPreview: string | null;
  emailGoiY: string;
  smtpSanSang: boolean;
  onGuiThuMau: (email: string) => void;
  dangGuiThu: boolean;
  ketQuaGuiThu: KetQuaKiemTraSmtpDto | null;
}) {
  const latchedMau = useDialogValue(mau, open);
  const latchedPreview = useDialogValue(preview, open);
  const sessionKey = useDialogSessionKey(open, latchedMau.id);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        khongTruotPhai
        data-static-embed="true"
        className="relative flex max-w-[var(--popup-w-form-lg)] flex-col overflow-hidden p-0"
      >
        <DialogScrollEdge viTri="top" />
        <DialogHeader className="pointer-events-none absolute inset-x-0 top-0 z-20 mb-0 px-5 pb-2.5 pt-4 pr-12">
          <DialogTitle className="truncate">Xem trước: {latchedMau.tenMau}</DialogTitle>
          <DialogDescription className="sr-only">
            Xem trước hình thức hiển thị thực tế của mẫu email nhắc hạn Bệnh viện Đại học Nam Cần Thơ và gửi thử vào Gmail.
          </DialogDescription>
        </DialogHeader>

        <XemTruocMauEmailNoiDung
          key={sessionKey}
          mau={latchedMau}
          preview={latchedPreview}
          dangTai={dangTai}
          loiPreview={loiPreview}
          emailGoiY={emailGoiY}
          smtpSanSang={smtpSanSang}
          onGuiThuMau={onGuiThuMau}
          dangGuiThu={dangGuiThu}
          ketQuaGuiThu={ketQuaGuiThu}
        />
      </DialogContent>
    </Dialog>
  );
}

/* ============================================================================
 * 4. Màn con 2: Mẫu nhắc hạn (4 Form chuẩn BVDNC + Tùy chỉnh thu gọn + Xem trước)
 * ============================================================================ */

type TruongBienTapMau =
  | 'tieuDeMau'
  | 'tieuDeHeader'
  | 'loiMoDau'
  | 'loiNhacHanhDong'
  | 'chuKyChanTrang';

function ManNhacHanMauEmailForm({
  cauHinh,
  trangThaiSmtp,
}: {
  cauHinh: CauHinhNhacHanDto;
  trangThaiSmtp?: TrangThaiSmtpDto;
}) {
  const luuMutation = useCapNhatCauHinhNhacHanMutation({ imLangLoi: true });
  const previewMutation = useXemTruocMauEmailMutation({ imLangLoi: true });
  const kiemTraSmtpMutation = useKiemTraSmtpMutation({ imLangLoi: true });

  const [danhSachMau, setDanhSachMau] = useState<MauEmailNhacHanDto[]>(() =>
    hopNhatDanhSachMauWeb(cauHinh.danhSachMau),
  );
  const [mauMacDinhId, setMauMacDinhId] = useState<MaMauEmailNhacHan>(
    cauHinh.mauMacDinhId ?? MA_MAU_EMAIL_NHAC_HAN.HANH_CHINH,
  );
  const [guiTongHop, setGuiTongHop] = useState(Boolean(cauHinh.guiTongHopHangNgay));
  const [mauDangChonId, setMauDangChonId] = useState<MaMauEmailNhacHan>(
    cauHinh.mauMacDinhId ?? MA_MAU_EMAIL_NHAC_HAN.HANH_CHINH,
  );
  const [moTuyChinh, setMoTuyChinh] = useState(false);
  const [truongDangFocus, setTruongDangFocus] = useState<TruongBienTapMau>('loiMoDau');
  const [loiChung, setLoiChung] = useState<string | null>(null);
  const [xacNhanKhoiPhucMau, setXacNhanKhoiPhucMau] = useState(false);

  // Trạng thái hộp thoại Xem trước
  const [moXemTruoc, setMoXemTruoc] = useState(false);
  const [duLieuPreview, setDuLieuPreview] = useState<KetQuaXemTruocMauEmailDto | null>(null);
  const previewCacheRef = useRef<{ sig: string; data: KetQuaXemTruocMauEmailDto } | null>(null);
  const [loiPreview, setLoiPreview] = useState<string | null>(null);
  const [ketQuaGuiThu, setKetQuaGuiThu] = useState<KetQuaKiemTraSmtpDto | null>(null);

  const mauDangChon = useMemo(
    () => danhSachMau.find((m) => m.id === mauDangChonId) ?? danhSachMau[0]!,
    [danhSachMau, mauDangChonId],
  );

  const laTongHop = mauDangChon.id === MA_MAU_EMAIL_NHAC_HAN.TONG_HOP_NGAY;
  const laMacDinh = mauDangChon.id === mauMacDinhId;

  const capNhatMauHienTai = useCallback(
    (patch: Partial<MauEmailNhacHanDto>) => {
      setDanhSachMau((prev) =>
        prev.map((m) => (m.id === mauDangChonId ? { ...m, ...patch } : m)),
      );
      setLoiChung(null);
    },
    [mauDangChonId],
  );

  const chenBienVaoTruong = useCallback(
    (token: string) => {
      const hienTai = mauDangChon[truongDangFocus] ?? '';
      const sep = hienTai && !hienTai.endsWith(' ') && !hienTai.endsWith('\n') ? ' ' : '';
      capNhatMauHienTai({ [truongDangFocus]: `${hienTai}${sep}${token}` });
    },
    [capNhatMauHienTai, mauDangChon, truongDangFocus],
  );

  const luuToanBo = async (overrides?: {
    nextDefault?: MaMauEmailNhacHan;
    nextGuiTongHop?: boolean;
    nextList?: MauEmailNhacHanDto[];
    thongBao?: string;
  }) => {
    setLoiChung(null);
    const listToSave = overrides?.nextList ?? danhSachMau;
    for (const m of listToSave) {
      if (!m.tieuDeMau.trim() || !m.tieuDeHeader.trim() || !m.loiMoDau.trim()) {
        setLoiChung(`Mẫu "${m.tenMau}" cần có đủ tiêu đề và lời mở đầu.`);
        setMauDangChonId(m.id);
        setMoTuyChinh(true);
        return;
      }
    }

    const payload: CapNhatCauHinhNhacHanDto = {
      batNhacGmailTuDong: cauHinh.batNhacGmailTuDong,
      emailNhanMacDinh: cauHinh.emailNhanMacDinh,
      gioGuiHangNgay: cauHinh.gioGuiHangNgay || '08:00',
      mocCanhBao: cauHinh.mocCanhBao,
      mauMacDinhId: overrides?.nextDefault ?? mauMacDinhId,
      guiTongHopHangNgay: overrides?.nextGuiTongHop ?? guiTongHop,
      guiToiGmailNhanVien: cauHinh.guiToiGmailNhanVien !== false,
      danhSachMau: listToSave,
    };

    try {
      await luuMutation.mutateAsync(payload);
      thongBao.thanhCong(overrides?.thongBao ?? `Đã lưu cấu hình mẫu "${mauDangChon.tenMau}".`);
    } catch (err) {
      setLoiChung(err instanceof Error ? err.message : 'Không thể lưu cấu hình mẫu email.');
    }
  };

  const moHopThoaiXemTruoc = async () => {
    const payloadPreview = {
      mauEmailId: mauDangChon.id,
      mauTuyChinh: {
        tenMau: mauDangChon.tenMau,
        moTaNgan: mauDangChon.moTaNgan,
        tieuDeMau: mauDangChon.tieuDeMau,
        tieuDeHeader: mauDangChon.tieuDeHeader,
        loiMoDau: mauDangChon.loiMoDau,
        loiNhacHanhDong: mauDangChon.loiNhacHanhDong,
        chuKyChanTrang: mauDangChon.chuKyChanTrang,
        hienThiLogo: mauDangChon.hienThiLogo,
        hienThiBangChiTiet: mauDangChon.hienThiBangChiTiet,
        hienThiThongTinQuanLy: mauDangChon.hienThiThongTinQuanLy,
        hienThiNguoiPhuTrach: mauDangChon.hienThiNguoiPhuTrach,
      },
      tenDonViGui: trangThaiSmtp?.fromName,
    };
    const sig = JSON.stringify(payloadPreview);

    setLoiPreview(null);
    setKetQuaGuiThu(null);
    if (previewCacheRef.current?.sig === sig) {
      setDuLieuPreview(previewCacheRef.current.data);
      setMoXemTruoc(true);
      return;
    }

    setDuLieuPreview(null);
    setMoXemTruoc(true);
    try {
      const res = await previewMutation.mutateAsync(payloadPreview);
      previewCacheRef.current = { sig, data: res };
      setDuLieuPreview(res);
    } catch (err) {
      setLoiPreview(err instanceof Error ? err.message : 'Không thể tải bản xem trước email.');
    }
  };

  const xuLyGuiThuMau = async (emailNhanThu: string) => {
    setKetQuaGuiThu(null);
    try {
      const res = await kiemTraSmtpMutation.mutateAsync({
        emailNhanThu,
        mauEmailId: mauDangChon.id,
        mauTuyChinh: {
          tenMau: mauDangChon.tenMau,
          tieuDeMau: mauDangChon.tieuDeMau,
          tieuDeHeader: mauDangChon.tieuDeHeader,
          loiMoDau: mauDangChon.loiMoDau,
          loiNhacHanhDong: mauDangChon.loiNhacHanhDong,
          chuKyChanTrang: mauDangChon.chuKyChanTrang,
          hienThiLogo: mauDangChon.hienThiLogo,
          hienThiBangChiTiet: mauDangChon.hienThiBangChiTiet,
          hienThiThongTinQuanLy: mauDangChon.hienThiThongTinQuanLy,
          hienThiNguoiPhuTrach: mauDangChon.hienThiNguoiPhuTrach,
        },
      });
      setKetQuaGuiThu(res);
    } catch (err) {
      setKetQuaGuiThu({
        thanhCong: false,
        thongDiep: err instanceof Error ? err.message : 'Không thể gửi email thử.',
        emailNhanThu,
        thoiGianGui: new Date().toISOString(),
      });
    }
  };

  const bienPhuHop = useMemo(
    () => BIEN_MAU_EMAIL_NHAC_HAN.filter((b) => (laTongHop ? true : !b.chiTongHop)),
    [laTongHop],
  );

  return (
    <div className="space-y-[var(--seg-section-gap)]">
      <AnimatedErrorBanner loi={loiChung} />

      {/* 4 mẫu chuẩn BVDNC — gọn, rõ bố cục văn bản, bấm để chọn */}
      <SegmentedCardGroup tieuDe="Mẫu thư (4)">
        {danhSachMau.map((mau) => {
          const dangChon = mau.id === mauDangChonId;
          const laMauMacDinh = mau.id === mauMacDinhId;
          const laMauTongHopDangBat =
            mau.id === MA_MAU_EMAIL_NHAC_HAN.TONG_HOP_NGAY && guiTongHop;
          return (
            <button
              key={mau.id}
              type="button"
              aria-pressed={dangChon}
              onClick={() => {
                setMauDangChonId(mau.id);
                setLoiChung(null);
              }}
              className={cn(
                'flex min-h-[60px] w-full cursor-pointer items-center gap-3 px-[var(--seg-card-px)] py-[var(--seg-card-py)] text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)]',
                dangChon
                  ? 'bg-[var(--bg-row-selected)]'
                  : 'bg-[var(--right-sheet-card-bg)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-settings-cell-hover)]',
              )}
            >
              {/* Biểu trưng trang văn bản tối giản phản ánh đúng bố cục thực tế từng mẫu */}
              <span
                aria-hidden="true"
                className="flex h-10 w-9 shrink-0 flex-col justify-between overflow-hidden rounded-[var(--radius-seg-inner)] border border-[var(--border)] bg-[var(--bg-canvas)]"
              >
                {mau.id === MA_MAU_EMAIL_NHAC_HAN.KHAN_CAP ? (
                  <>
                    <span className="h-[5px] w-full shrink-0 bg-[var(--error-soft)]" />
                    <span className="flex flex-1 flex-col justify-center gap-1 px-1.5 py-1">
                      <span className="flex items-center gap-1">
                        <span className="h-1.5 w-1.5 rounded-full bg-[var(--primary)]" />
                        <span className="h-1 w-4 rounded-full bg-[var(--primary)] opacity-60" />
                      </span>
                      <span className="h-1.5 w-4/5 rounded-[var(--radius-1)] bg-[var(--text-primary)] opacity-55" />
                      <span className="h-1 w-full rounded-full bg-[var(--text-primary)] opacity-20" />
                    </span>
                  </>
                ) : mau.id === MA_MAU_EMAIL_NHAC_HAN.NHANH_GON ? (
                  <>
                    <span className="flex items-center gap-1 px-1.5 pt-1.5">
                      <span className="h-1.5 w-1.5 rounded-full bg-[var(--primary)]" />
                      <span className="h-1 w-4 rounded-full bg-[var(--primary)] opacity-60" />
                    </span>
                    <span className="h-[5px] w-full bg-[var(--bg-subtle)]" />
                    <span className="flex flex-1 flex-col items-center justify-center gap-1 px-1.5 pb-1">
                      <span className="h-1.5 w-4/5 rounded-[var(--radius-1)] bg-[var(--primary)] opacity-85" />
                      <span className="h-[1px] w-full bg-[var(--border-strong)]" />
                      <span className="h-1 w-3/4 rounded-full bg-[var(--text-primary)] opacity-20" />
                    </span>
                  </>
                ) : mau.id === MA_MAU_EMAIL_NHAC_HAN.TONG_HOP_NGAY ? (
                  <>
                    <span className="flex flex-1 flex-col justify-between p-1.5">
                      <span className="flex items-center gap-1">
                        <span className="h-1.5 w-1.5 rounded-full bg-[var(--primary)]" />
                        <span className="h-1 w-4 rounded-full bg-[var(--text-primary)] opacity-35" />
                      </span>
                      <span className="grid grid-cols-3 gap-0.5 border-y border-[var(--border)] py-0.5">
                        <span className="h-1.5 rounded-[var(--radius-1)] bg-[var(--text-primary)] opacity-30" />
                        <span className="h-1.5 rounded-[var(--radius-1)] bg-[var(--error)] opacity-75" />
                        <span className="h-1.5 rounded-[var(--radius-1)] bg-[var(--warning)] opacity-70" />
                      </span>
                      <span className="h-1 w-full rounded-full bg-[var(--text-primary)] opacity-20" />
                    </span>
                    <span className="ml-auto h-[2.5px] w-4 bg-[var(--primary)]" />
                  </>
                ) : (
                  <>
                    <span className="flex flex-1 flex-col justify-between p-1.5">
                      <span className="flex items-center gap-1">
                        <span className="h-1.5 w-1.5 rounded-full bg-[var(--primary)]" />
                        <span className="h-1 w-4 rounded-full bg-[var(--primary)] opacity-60" />
                      </span>
                      <span className="flex flex-col gap-1">
                        <span className="h-1 w-full rounded-full bg-[var(--text-primary)] opacity-35" />
                        <span className="h-[1px] w-full bg-[var(--border-strong)]" />
                        <span className="h-1 w-4/5 rounded-full bg-[var(--text-primary)] opacity-20" />
                      </span>
                    </span>
                    <span className="ml-auto h-[2.5px] w-4 bg-[var(--primary)]" />
                  </>
                )}
              </span>

              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-center gap-1.5">
                  <span className="truncate text-[length:var(--text-label)] font-semibold leading-snug text-[var(--text-primary)]">
                    {mau.tenMau}
                  </span>
                  {laMauMacDinh ? (
                    <span className="rounded-full bg-[var(--primary-soft)] px-2 py-0.5 text-[length:var(--text-caption)] font-medium text-[var(--primary)]">
                      Mặc định
                    </span>
                  ) : null}
                  {laMauTongHopDangBat ? (
                    <span className="rounded-full bg-[var(--primary-soft)] px-2 py-0.5 text-[length:var(--text-caption)] font-medium text-[var(--primary)]">
                      Đang gộp ngày
                    </span>
                  ) : null}
                </span>
              </span>

              <span
                aria-hidden="true"
                className={cn(
                  'inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors',
                  dangChon
                    ? 'border-[var(--primary)] bg-[var(--primary-solid)] text-[var(--text-on-primary)]'
                    : 'border-[var(--border-input)] bg-transparent',
                )}
              >
                {dangChon ? <Check className="h-3 w-3" strokeWidth={2.5} /> : null}
              </span>
            </button>
          );
        })}
      </SegmentedCardGroup>

      {/* Nhóm thao tác mẫu đang chọn — tách từng hàng gọn theo chuẩn SegmentedCardGroup */}
      <SegmentedCardGroup tieuDe={mauDangChon.tenMau}>
        {!laTongHop ? (
          laMacDinh ? (
            <div className="flex min-h-[52px] items-center justify-between gap-3 bg-[var(--right-sheet-card-bg)] px-[var(--seg-card-px)] py-[var(--seg-card-py)]">
              <span className="min-w-0 truncate text-[length:var(--text-label)] font-medium text-[var(--text-primary)]">
                Mẫu mặc định
              </span>
              <span className="inline-flex shrink-0 items-center gap-1 text-[length:var(--text-caption)] font-medium text-[var(--primary)]">
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Đang dùng</span>
              </span>
            </div>
          ) : (
            <button
              type="button"
              disabled={luuMutation.isPending}
              onClick={() => {
                setMauMacDinhId(mauDangChon.id);
                void luuToanBo({
                  nextDefault: mauDangChon.id,
                  thongBao: `Đã đặt "${mauDangChon.tenMau}" làm mặc định.`,
                });
              }}
              className="flex min-h-[52px] w-full cursor-pointer items-center justify-between gap-3 bg-[var(--right-sheet-card-bg)] px-[var(--seg-card-px)] py-[var(--seg-card-py)] text-left transition-colors duration-[var(--duration-fast)] ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-settings-cell-hover)] active:bg-[var(--bg-settings-cell-hover)] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)] disabled:cursor-wait disabled:opacity-60"
            >
              <span className="min-w-0 truncate text-[length:var(--text-label)] font-medium text-[var(--text-primary)]">
                Mẫu mặc định
              </span>
              <span className="shrink-0 text-[length:var(--text-caption)] font-semibold text-[var(--primary)]">
                Đặt làm mặc định
              </span>
            </button>
          )
        ) : (
          <div className="flex min-h-[52px] items-center justify-between gap-3 bg-[var(--right-sheet-card-bg)] px-[var(--seg-card-px)] py-[var(--seg-card-py)]">
            <span className="min-w-0 truncate text-[length:var(--text-label)] font-medium text-[var(--text-primary)]">
              Gửi gộp theo ngày
            </span>
            <MacSwitch
              checked={guiTongHop}
              disabled={luuMutation.isPending}
              onCheckedChange={(next) => {
                setGuiTongHop(next);
                void luuToanBo({
                  nextGuiTongHop: next,
                  thongBao: next ? 'Đã bật gửi gộp theo ngày.' : 'Đã tắt gửi gộp theo ngày.',
                });
              }}
              ariaLabel="Bật tắt gửi gộp nhắc hạn theo ngày"
            />
          </div>
        )}

        <button
          type="button"
          onClick={() => void moHopThoaiXemTruoc()}
          className="flex min-h-[52px] w-full cursor-pointer items-center justify-between gap-3 bg-[var(--right-sheet-card-bg)] px-[var(--seg-card-px)] py-[var(--seg-card-py)] text-left text-[var(--text-primary)] transition-colors duration-[var(--duration-fast)] ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-settings-cell-hover)] active:bg-[var(--bg-settings-cell-hover)] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)]"
        >
          <span className="min-w-0 truncate text-[length:var(--text-label)] font-medium">
            Xem trước &amp; gửi thử
          </span>
          <ChevronRight className="h-4 w-4 shrink-0 opacity-45" aria-hidden="true" />
        </button>

        <div
          data-disclosure-card="true"
          className="overflow-hidden bg-[var(--right-sheet-card-bg)] [--bg-control:var(--bg-control-dialog)] [--bg-control-hover:var(--bg-control-dialog-hover)] [--shadow-control:none]"
        >
          <button
            type="button"
            aria-expanded={moTuyChinh}
            onClick={() => setMoTuyChinh((v) => !v)}
            className="flex min-h-[52px] w-full cursor-pointer items-center justify-between gap-3 px-[var(--seg-card-px)] py-[var(--seg-card-py)] text-left text-[var(--text-primary)] transition-colors duration-[var(--duration-fast)] ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-settings-cell-hover)] active:bg-[var(--bg-settings-cell-hover)] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)]"
          >
            <span className="min-w-0 truncate text-[length:var(--text-label)] font-medium">
              Chỉnh sửa nội dung
            </span>
            <ChevronDown
              className={cn(
                'h-4 w-4 shrink-0 opacity-45 transition-transform duration-[var(--duration-fast)] ease-[var(--ease-out)]',
                moTuyChinh && 'rotate-180',
              )}
              aria-hidden="true"
            />
          </button>

          {/* Khung biên tập nội dung mẫu — chỉ xổ khi người dùng cần chỉnh */}
          <MacFluidDisclosure
            open={moTuyChinh}
            contentClassName="px-[var(--seg-card-px)] pb-[var(--seg-card-py)]"
            clipRadius="12px"
          >
            <div className="space-y-3 border-t border-[var(--border)] pt-3">
              {/* Chip chèn biến tự động */}
              <div className="space-y-1.5">
                <span className="block text-[length:var(--text-caption)] font-medium text-[var(--text-primary)] opacity-75">
                  Chèn biến
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {bienPhuHop.map((b) => (
                    <button
                      key={b.ma}
                      type="button"
                      onClick={() => chenBienVaoTruong(b.token)}
                      className="inline-flex min-h-[28px] cursor-pointer items-center rounded-full bg-[var(--primary-soft)] px-2.5 py-0.5 text-[length:var(--text-caption)] font-medium text-[var(--primary)] transition-colors [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--primary-soft-hover)] focus-visible:outline-2 focus-visible:outline-[var(--primary)]"
                    >
                      + {b.nhan}
                    </button>
                  ))}
                </div>
              </div>

              <FormField nhan="Tiêu đề thư">
                <Input
                  value={mauDangChon.tieuDeMau}
                  onFocus={() => setTruongDangFocus('tieuDeMau')}
                  onChange={(e) => capNhatMauHienTai({ tieuDeMau: e.target.value })}
                  placeholder="[BVDNC] ..."
                />
              </FormField>

              <FormField nhan="Tiêu đề nội dung">
                <Input
                  value={mauDangChon.tieuDeHeader}
                  onFocus={() => setTruongDangFocus('tieuDeHeader')}
                  onChange={(e) => capNhatMauHienTai({ tieuDeHeader: e.target.value })}
                />
              </FormField>

              <FormField nhan="Lời mở đầu">
                <Textarea
                  rows={4}
                  value={mauDangChon.loiMoDau}
                  onFocus={() => setTruongDangFocus('loiMoDau')}
                  onChange={(e) => capNhatMauHienTai({ loiMoDau: e.target.value })}
                />
              </FormField>

              <FormField nhan="Hướng dẫn xử lý">
                <Textarea
                  rows={3}
                  value={mauDangChon.loiNhacHanhDong}
                  onFocus={() => setTruongDangFocus('loiNhacHanhDong')}
                  onChange={(e) => capNhatMauHienTai({ loiNhacHanhDong: e.target.value })}
                />
              </FormField>

              <FormField nhan="Chân trang">
                <Textarea
                  rows={2}
                  value={mauDangChon.chuKyChanTrang}
                  onFocus={() => setTruongDangFocus('chuKyChanTrang')}
                  onChange={(e) => capNhatMauHienTai({ chuKyChanTrang: e.target.value })}
                />
              </FormField>

              {/* Tùy chọn thành phần hiển thị trong email (đặt thẳng hàng, không lồng khung con) */}
              <div className="space-y-2.5 border-t border-[var(--border)] pt-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[length:var(--text-caption)] font-medium text-[var(--text-primary)]">
                    Logo bệnh viện
                  </span>
                  <MacSwitch
                    checked={mauDangChon.hienThiLogo}
                    onCheckedChange={(v) => capNhatMauHienTai({ hienThiLogo: v })}
                    ariaLabel="Bật tắt logo bệnh viện trong mẫu email"
                  />
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[length:var(--text-caption)] font-medium text-[var(--text-primary)]">
                    Bảng chi tiết
                  </span>
                  <MacSwitch
                    checked={mauDangChon.hienThiBangChiTiet}
                    onCheckedChange={(v) => capNhatMauHienTai({ hienThiBangChiTiet: v })}
                    ariaLabel="Bật tắt bảng thông tin chi tiết"
                  />
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[length:var(--text-caption)] font-medium text-[var(--text-primary)]">
                    Thông tin quản lý
                  </span>
                  <MacSwitch
                    checked={mauDangChon.hienThiThongTinQuanLy}
                    onCheckedChange={(v) => capNhatMauHienTai({ hienThiThongTinQuanLy: v })}
                    ariaLabel="Bật tắt thông tin quản lý"
                  />
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[length:var(--text-caption)] font-medium text-[var(--text-primary)]">
                    Người phụ trách
                  </span>
                  <MacSwitch
                    checked={mauDangChon.hienThiNguoiPhuTrach}
                    onCheckedChange={(v) => capNhatMauHienTai({ hienThiNguoiPhuTrach: v })}
                    ariaLabel="Bật tắt người phụ trách"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] pt-3">
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => setXacNhanKhoiPhucMau(true)}
                  className="text-[var(--text-primary)] opacity-80"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Khôi phục gốc</span>
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="primary"
                  dangTai={luuMutation.isPending}
                  onClick={() => void luuToanBo()}
                >
                  <Save className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Lưu mẫu</span>
                </Button>
              </div>
            </div>
          </MacFluidDisclosure>
        </div>
      </SegmentedCardGroup>

      <XemTruocMauEmailDialog
        open={moXemTruoc}
        onOpenChange={setMoXemTruoc}
        mau={mauDangChon}
        preview={duLieuPreview}
        dangTai={previewMutation.isPending}
        loiPreview={loiPreview}
        emailGoiY={cauHinh.emailNhanMacDinh[0] ?? trangThaiSmtp?.smtpUser ?? ''}
        smtpSanSang={Boolean(trangThaiSmtp?.sanSangGui)}
        onGuiThuMau={(em) => void xuLyGuiThuMau(em)}
        dangGuiThu={kiemTraSmtpMutation.isPending}
        ketQuaGuiThu={ketQuaGuiThu}
      />

      <ConfirmDestructiveDialog
        open={xacNhanKhoiPhucMau}
        onOpenChange={setXacNhanKhoiPhucMau}
        tieuDe={`Khôi phục mẫu "${mauDangChon.tenMau}"?`}
        moTa="Đưa tiêu đề và nội dung mẫu này về mặc định chuẩn BVDNC."
        nhanXacNhan="Khôi phục"
        bienThe="primary"
        onConfirm={() => {
          const def = layMauEmailMacDinhWeb(mauDangChon.id);
          const nextList = danhSachMau.map((m) => (m.id === def.id ? def : m));
          setDanhSachMau(nextList);
          setXacNhanKhoiPhucMau(false);
          thongBao.thongTin(`Đã đặt lại mẫu "${def.tenMau}".`, {
            description: 'Nhấn "Lưu mẫu" để áp dụng thay đổi.',
          });
        }}
      />
    </div>
  );
}

export function ManNhacHanMauEmail({
  cauHinh,
  trangThaiSmtp,
  dangTai,
}: {
  cauHinh?: CauHinhNhacHanDto;
  trangThaiSmtp?: TrangThaiSmtpDto;
  dangTai: boolean;
}) {
  if (dangTai && !cauHinh) {
    return (
      <div className="space-y-[var(--seg-section-gap)]">
        <Skeleton surface="canvas" className="h-64 w-full rounded-[var(--radius-card-sheet)]" />
        <Skeleton surface="canvas" className="h-28 w-full rounded-[var(--radius-card-sheet)]" />
      </div>
    );
  }
  const data: CauHinhNhacHanDto = cauHinh ?? {
    batNhacGmailTuDong: false,
    emailNhanMacDinh: [],
    gioGuiHangNgay: '08:00',
    mocCanhBao: [...MOC_MAC_DINH_CHUAN],
    mauMacDinhId: MA_MAU_EMAIL_NHAC_HAN.HANH_CHINH,
    guiTongHopHangNgay: false,
  };
  const resetKey = JSON.stringify([data.mauMacDinhId, data.guiTongHopHangNgay, data.danhSachMau]);
  return (
    <ManNhacHanMauEmailForm key={resetKey} cauHinh={data} trangThaiSmtp={trangThaiSmtp} />
  );
}

/* ============================================================================
 * 5. Màn con 3: Kết nối Gmail SMTP (gọn, giấu Host/Port trong Nâng cao)
 * ============================================================================ */

function ManNhacHanSmtpForm({
  trangThaiSmtp,
  emailGoiY,
}: {
  trangThaiSmtp: TrangThaiSmtpDto;
  emailGoiY: string;
}) {
  const luuSmtpMutation = useCapNhatSmtpMutation({ imLangLoi: true });
  const kiemTraMutation = useKiemTraSmtpMutation({ imLangLoi: true });

  const [smtpUser, setSmtpUser] = useState(trangThaiSmtp.smtpUser ?? '');
  const [fromName, setFromName] = useState(
    trangThaiSmtp.fromName || 'Phòng Công nghệ thông tin, Bệnh viện Đại học Nam Cần Thơ',
  );
  const [appPassword, setAppPassword] = useState('');
  const [hienMatKhau, setHienMatKhau] = useState(false);

  const [moNangCao, setMoNangCao] = useState(false);
  const [smtpHost, setSmtpHost] = useState(trangThaiSmtp.smtpHost || 'smtp.gmail.com');
  const [smtpPort, setSmtpPort] = useState(String(trangThaiSmtp.smtpPort || 465));
  const [smtpSecure, setSmtpSecure] = useState(trangThaiSmtp.smtpSecure);

  const [emailNhanThu, setEmailNhanThu] = useState(emailGoiY || trangThaiSmtp.smtpUser || '');
  const [loaiThuThu, setLoaiThuThu] = useState<string>('KET_NOI');
  const [ketQuaKiemTra, setKetQuaKiemTra] = useState<KetQuaKiemTraSmtpDto | null>(null);
  const [ketQuaKiemTraLuu, setKetQuaKiemTraLuu] = useState<KetQuaKiemTraSmtpDto | null>(null);
  const [loiChung, setLoiChung] = useState<string | null>(null);
  if (ketQuaKiemTra && ketQuaKiemTra !== ketQuaKiemTraLuu) {
    setKetQuaKiemTraLuu(ketQuaKiemTra);
  }
  const ketQuaKiemTraHienThi = ketQuaKiemTra ?? ketQuaKiemTraLuu;

  const coTheGiuMatKhauCu = Boolean(
    trangThaiSmtp.daCoMatKhau &&
      (trangThaiSmtp.smtpHost || 'smtp.gmail.com').trim().toLowerCase() ===
        smtpHost.trim().toLowerCase() &&
      (trangThaiSmtp.smtpUser ?? '').trim().toLowerCase() === smtpUser.trim().toLowerCase(),
  );

  const kiemTraNhapSmtp = (): string | null => {
    if (!smtpHost.trim() || !SMTP_HOST_REGEX.test(smtpHost.trim())) {
      setMoNangCao(true);
      return 'Địa chỉ máy chủ SMTP không hợp lệ (ví dụ: smtp.gmail.com).';
    }
    const portNum = Number(smtpPort);
    if (!Number.isInteger(portNum) || portNum < 1 || portNum > 65535) {
      setMoNangCao(true);
      return 'Cổng SMTP phải nằm trong khoảng 1–65535 (thường là 465 hoặc 587).';
    }
    if (!smtpUser.trim() || !kiemTraEmailHopLe(smtpUser.trim())) {
      return 'Vui lòng nhập địa chỉ Gmail gửi hợp lệ.';
    }
    if (!appPassword.trim() && !coTheGiuMatKhauCu) {
      return 'Vui lòng nhập mật khẩu ứng dụng Gmail (16 ký tự).';
    }
    return null;
  };

  const xuLyLuuSmtp = async () => {
    setLoiChung(null);
    const errMsg = kiemTraNhapSmtp();
    if (errMsg) {
      setLoiChung(errMsg);
      return;
    }
    const body: CapNhatSmtpDto = {
      smtpHost: smtpHost.trim(),
      smtpPort: Number(smtpPort),
      smtpSecure,
      smtpUser: smtpUser.trim(),
      fromName: fromName.trim() || 'Phòng Công nghệ thông tin, Bệnh viện Đại học Nam Cần Thơ',
      ...(appPassword.trim() ? { appPassword: appPassword.trim() } : {}),
    };
    try {
      await luuSmtpMutation.mutateAsync(body);
      setAppPassword('');
      thongBao.thanhCong('Đã lưu kết nối Gmail SMTP.');
    } catch (err) {
      setLoiChung(err instanceof Error ? err.message : 'Không thể lưu kết nối Gmail SMTP.');
    }
  };

  const xuLyGuiThu = async () => {
    setLoiChung(null);
    setKetQuaKiemTra(null);
    const emailSach = emailNhanThu.trim();
    if (!emailSach || !kiemTraEmailHopLe(emailSach)) {
      setLoiChung('Vui lòng nhập địa chỉ email nhận thử hợp lệ.');
      return;
    }
    const body: KiemTraSmtpDto = {
      emailNhanThu: emailSach,
      smtpHost: smtpHost.trim() || undefined,
      smtpPort: Number(smtpPort) || undefined,
      smtpSecure,
      smtpUser: smtpUser.trim() || undefined,
      fromName: fromName.trim() || undefined,
      ...(appPassword.trim() ? { appPassword: appPassword.trim() } : {}),
      ...(loaiThuThu !== 'KET_NOI' ? { mauEmailId: loaiThuThu as MaMauEmailNhacHan } : {}),
    };
    try {
      const res = await kiemTraMutation.mutateAsync(body);
      setKetQuaKiemTra(res);
      if (res.thanhCong) {
        thongBao.thanhCong('Đã gửi email kiểm tra kết nối Gmail.', {
          description: `Người nhận: ${emailSach}`,
        });
      } else {
        thongBao.loi(res.thongDiep || 'Không thể gửi email kiểm tra.\nVui lòng kiểm tra lại kết nối SMTP.');
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Không thể gửi email kiểm tra.\nVui lòng thử lại.';
      setKetQuaKiemTra({
        thanhCong: false,
        thongDiep: msg,
        emailNhanThu: emailSach,
        thoiGianGui: new Date().toISOString(),
      });
      thongBao.loi(msg);
    }
  };

  return (
    <div className="space-y-[var(--seg-section-gap)]">
      <AnimatedErrorBanner loi={loiChung} />

      {/* Trạng thái hiện tại */}
      <div className="flex items-center justify-between gap-3 rounded-[var(--radius-card-sheet)] bg-[var(--right-sheet-card-bg)] px-[var(--seg-card-px)] py-[var(--seg-card-py)] shadow-[var(--right-sheet-card-shadow)]">
        <div className="min-w-0">
          <p className="text-[length:var(--text-label)] font-semibold text-[var(--text-primary)]">
            {trangThaiSmtp.sanSangGui ? 'Gmail SMTP' : 'Chưa cấu hình SMTP'}
          </p>
          {trangThaiSmtp.smtpUser ? (
            <p className="mt-0.5 truncate text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-70">
              {trangThaiSmtp.smtpUser}
            </p>
          ) : null}
        </div>
        <span
          className={cn(
            'shrink-0 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[length:var(--text-caption)] font-medium',
            trangThaiSmtp.sanSangGui
              ? 'bg-[var(--primary-soft)] text-[var(--primary)]'
              : 'bg-[var(--warning-soft)] text-[var(--warning)]',
          )}
        >
          {trangThaiSmtp.sanSangGui ? 'Sẵn sàng' : 'Chưa cấu hình'}
        </span>
      </div>

      {/* Tài khoản gửi */}
      <SegmentedCardGroup tieuDe="Tài khoản gửi">
        <div
          data-disclosure-card="true"
          className="bg-[var(--right-sheet-card-bg)] px-[var(--seg-card-px)] py-[var(--seg-card-py)] [--bg-control:var(--bg-control-dialog)] [--bg-control-hover:var(--bg-control-dialog-hover)] [--shadow-control:none]"
        >
          <div className="space-y-3">
            <FormField nhan="Email gửi">
              <Input
                type="email"
                value={smtpUser}
                placeholder="cntt@bv.nctu.edu.vn"
                onChange={(e) => {
                  setSmtpUser(e.target.value);
                  setLoiChung(null);
                }}
              />
            </FormField>

            <FormField nhan="Tên hiển thị">
              <Input
                value={fromName}
                placeholder="Phòng CNTT, Bệnh viện Đại học Nam Cần Thơ"
                onChange={(e) => setFromName(e.target.value)}
              />
            </FormField>

            <FormField nhan="Mật khẩu ứng dụng">
              <div className="relative">
                <Input
                  type={hienMatKhau ? 'text' : 'password'}
                  value={appPassword}
                  placeholder={
                    coTheGiuMatKhauCu
                      ? 'Để trống để giữ mật khẩu cũ'
                      : 'Nhập 16 ký tự mật khẩu ứng dụng'
                  }
                  onChange={(e) => {
                    setAppPassword(e.target.value);
                    setLoiChung(null);
                  }}
                  className="pr-10 font-mono placeholder:font-sans"
                />
                <button
                  type="button"
                  aria-label={hienMatKhau ? 'Ẩn mật khẩu ứng dụng' : 'Hiện mật khẩu ứng dụng'}
                  onClick={() => setHienMatKhau((v) => !v)}
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[var(--text-primary)] opacity-75 transition-colors [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)] [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-100 focus-visible:outline-none focus-visible:shadow-[var(--shadow-focus-inset)]"
                >
                  {hienMatKhau ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </FormField>

            {/* Mục cấu hình máy chủ thu gọn mặc định */}
            <div className="border-t border-[var(--border)] pt-2">
              <div className="-mx-2">
                <button
                  type="button"
                  aria-expanded={moNangCao}
                  onClick={() => setMoNangCao((v) => !v)}
                  className="flex min-h-[38px] w-full cursor-pointer items-center justify-between gap-2 rounded-[var(--radius-item)] px-2 text-[length:var(--text-caption)] font-medium text-[var(--text-primary)] opacity-80 transition-[background-color,opacity] duration-[var(--duration-fast)] ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)] [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-100 focus-visible:outline-none focus-visible:shadow-[var(--shadow-focus-inset)]"
                >
                  <span className="truncate">Cấu hình máy chủ</span>
                  <span className="inline-flex shrink-0 items-center gap-1.5">
                    <span className="font-mono text-[length:var(--text-caption)] tabular-nums opacity-70">
                      {smtpHost}:{smtpPort}
                    </span>
                    <ChevronDown
                      className={cn(
                        'h-4 w-4 transition-transform duration-[var(--duration-normal)]',
                        moNangCao && 'rotate-180',
                      )}
                      aria-hidden="true"
                    />
                  </span>
                </button>
              </div>
            </div>
          </div>

          <MacFluidDisclosure open={moNangCao} contentClassName="pt-2.5 space-y-2.5" clipRadius="12px">
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-[minmax(0,1fr)_96px]">
              <FormField nhan="Máy chủ">
                <Input
                  value={smtpHost}
                  placeholder="smtp.gmail.com"
                  onChange={(e) => setSmtpHost(e.target.value)}
                />
              </FormField>
              <FormField nhan="Cổng">
                <Input
                  kieuNhap="so-nguyen-duong"
                  maxLength={5}
                  value={smtpPort}
                  onChange={(e) => {
                    const v = e.target.value.replace(/\D/g, '').slice(0, 5);
                    setSmtpPort(v);
                    if (v === '465') setSmtpSecure(true);
                    if (v === '587') setSmtpSecure(false);
                  }}
                />
              </FormField>
            </div>
            <div className="flex items-center justify-between gap-2 pt-0.5">
              <span className="text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-85">
                Kết nối TLS (cổng 465)
              </span>
              <MacSwitch
                checked={smtpSecure}
                onCheckedChange={setSmtpSecure}
                ariaLabel="Bật tắt kết nối TLS trực tiếp cho SMTP"
              />
            </div>
          </MacFluidDisclosure>
        </div>
      </SegmentedCardGroup>

      <Button
        type="button"
        variant="primary"
        className="w-full"
        dangTai={luuSmtpMutation.isPending}
        onClick={() => void xuLyLuuSmtp()}
      >
        <Save className="h-4 w-4" aria-hidden="true" />
        <span>Lưu kết nối</span>
      </Button>

      {/* Gửi thử */}
      <SegmentedCardGroup tieuDe="Gửi thử">
        <div
          data-disclosure-card="true"
          className="space-y-3 bg-[var(--right-sheet-card-bg)] px-[var(--seg-card-px)] py-[var(--seg-card-py)] [--bg-control:var(--bg-control-dialog)] [--bg-control-hover:var(--bg-control-dialog-hover)] [--shadow-control:none]"
        >
          <FormField nhan="Mẫu thư">
            <MacSelect
              value={loaiThuThu}
              searchable={false}
              className="w-full"
              onChange={setLoaiThuThu}
              ariaLabel="Chọn mẫu thư gửi thử"
              options={[
                { value: 'KET_NOI', label: 'Kiểm tra kết nối SMTP' },
                { value: MA_MAU_EMAIL_NHAC_HAN.HANH_CHINH, label: 'Hành chính Bệnh viện' },
                { value: MA_MAU_EMAIL_NHAC_HAN.NHANH_GON, label: 'Nhắc nhanh nội bộ IT' },
                { value: MA_MAU_EMAIL_NHAC_HAN.KHAN_CAP, label: 'Cảnh báo khẩn cấp' },
                { value: MA_MAU_EMAIL_NHAC_HAN.TONG_HOP_NGAY, label: 'Tổng hợp trong ngày' },
              ]}
            />
          </FormField>

          <div className="flex flex-wrap items-center gap-2 sm:flex-nowrap">
            <Input
              type="email"
              value={emailNhanThu}
              placeholder="Email nhận..."
              aria-label="Email nhận thử kiểm tra SMTP"
              onChange={(e) => setEmailNhanThu(e.target.value)}
              className="min-w-0 flex-1"
            />
            <Button
              type="button"
              size="sm"
              variant="secondary"
              dangTai={kiemTraMutation.isPending}
              onClick={() => void xuLyGuiThu()}
              className="shrink-0 md:min-h-[var(--control-h-field)]"
            >
              <Send className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Gửi thử</span>
            </Button>
          </div>

          <MacFluidDisclosure
            open={Boolean(ketQuaKiemTra)}
            contentKey={ketQuaKiemTraHienThi?.thongDiep ?? ''}
            durationPreset="field-error"
            contentClassName="pt-0"
            clipRadius="var(--radius-item)"
          >
            {ketQuaKiemTraHienThi ? (
              <div
                role={ketQuaKiemTra ? 'status' : undefined}
                aria-live="polite"
                className={cn(
                  'flex items-start gap-2 rounded-[var(--radius-item)] px-3 py-2 text-[length:var(--text-caption)] leading-snug',
                  ketQuaKiemTraHienThi.thanhCong
                    ? 'bg-[var(--primary-soft)] text-[var(--primary)]'
                    : 'bg-[var(--error-soft)] text-[var(--error)]',
                )}
              >
                {ketQuaKiemTraHienThi.thanhCong ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                ) : (
                  <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                )}
                <span>{ketQuaKiemTraHienThi.thongDiep}</span>
              </div>
            ) : null}
          </MacFluidDisclosure>
        </div>
      </SegmentedCardGroup>
    </div>
  );
}

export function ManNhacHanSmtp({
  trangThaiSmtp,
  emailGoiY,
  dangTai,
}: {
  trangThaiSmtp?: TrangThaiSmtpDto;
  emailGoiY: string;
  dangTai: boolean;
}) {
  if (dangTai && !trangThaiSmtp) {
    return (
      <div className="space-y-[var(--seg-section-gap)]">
        <Skeleton surface="canvas" className="h-16 w-full rounded-[var(--radius-card-sheet)]" />
        <Skeleton surface="canvas" className="h-56 w-full rounded-[var(--radius-card-sheet)]" />
      </div>
    );
  }
  const smtp: TrangThaiSmtpDto = trangThaiSmtp ?? {
    smtpHost: 'smtp.gmail.com',
    smtpPort: 465,
    smtpSecure: true,
    smtpUser: null,
    fromName: 'Phòng Công nghệ thông tin, Bệnh viện Đại học Nam Cần Thơ',
    daCoMatKhau: false,
    sanSangGui: false,
    nguonCauHinh: 'CHUA_CAU_HINH',
    capNhatLuc: null,
  };
  const resetKey = JSON.stringify([
    smtp.smtpHost,
    smtp.smtpPort,
    smtp.smtpSecure,
    smtp.smtpUser,
    smtp.fromName,
    smtp.daCoMatKhau,
  ]);
  return <ManNhacHanSmtpForm key={resetKey} trangThaiSmtp={smtp} emailGoiY={emailGoiY} />;
}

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
import { useCallback, useId, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';
import { TonePillBadge } from '@/components/dich-vu-cntt/trang-thai-dich-vu-badge';
import {
  Bell,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Edit,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  Mail,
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
  { value: '__MAC_DINH__', label: 'Theo mẫu mặc định' },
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
      <div className="space-y-4">
        <div className="rounded-[var(--radius-8)] bg-[var(--right-sheet-card-bg)] p-4 space-y-2.5">
          <Skeleton surface="canvas" className="h-4 w-40 rounded-[4px]" />
          <Skeleton surface="canvas" className="h-3.5 w-full rounded-[4px]" />
          <div className="grid grid-cols-2 gap-2 pt-1">
            <Skeleton surface="canvas" className="h-12 rounded-[10px]" />
            <Skeleton surface="canvas" className="h-12 rounded-[10px]" />
          </div>
        </div>
        <SegmentedCardGroup tieuDe="Thiết lập nhắc hạn">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="flex min-h-[60px] items-center gap-3 bg-[var(--right-sheet-card-bg)] px-[var(--seg-card-px)] py-[var(--seg-card-py)]"
            >
              <Skeleton surface="canvas" className="h-9 w-9 shrink-0 rounded-[11px]" />
              <div className="min-w-0 flex-1 space-y-1.5">
                <Skeleton surface="canvas" className="h-4 w-36 rounded-[4px]" />
                <Skeleton surface="canvas" className="h-3.5 w-52 rounded-[4px]" />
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
    <div className="space-y-4">
      {/* Thẻ tóm tắt trạng thái vận hành thực tế — gọn 2 ô, nhìn là nắm ngay */}
      <div className="rounded-[var(--radius-card-sheet)] bg-[var(--right-sheet-card-bg)] p-3.5 shadow-[var(--right-sheet-card-shadow)]">
        <div className="flex items-start justify-between gap-2.5">
          <div className="min-w-0">
            <p className="text-[length:var(--text-label)] font-semibold leading-snug text-[var(--text-primary)]">
              Nhắc hạn Dịch vụ CNTT qua Gmail
            </p>
            <p className="mt-0.5 text-[length:var(--text-caption)] leading-relaxed text-[var(--text-primary)] opacity-70 text-pretty">
              Bệnh viện Đại học Nam Cần Thơ · Tự động rà soát Chữ ký số, Office, SSL và tài khoản có thời hạn.
            </p>
          </div>
          <span
            className={cn(
              'shrink-0 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[length:var(--text-caption)] font-medium',
              batTuDong
                ? 'bg-[var(--primary-soft)] text-[var(--primary)]'
                : 'bg-[var(--bg-subtle)] text-[var(--text-primary)] opacity-75',
            )}
          >
            {batTuDong ? 'Đang chạy' : 'Đang tắt'}
          </span>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2">
          <div className="rounded-[var(--radius-item)] bg-[var(--bg-subtle)] px-3 py-2">
            <span className="block text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-65">
              Lịch quét hằng ngày
            </span>
            <span className="mt-0.5 block text-[length:var(--text-label)] font-semibold tabular-nums text-[var(--text-primary)]">
              {batTuDong ? `${gioGui} · ${dinhDangSo(soMocBat)}/${dinhDangSo(tongMoc)} mốc` : 'Chưa bật tự động'}
            </span>
          </div>
          <div className="rounded-[var(--radius-item)] bg-[var(--bg-subtle)] px-3 py-2">
            <span className="block text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-65">
              Kiểu gửi &amp; Mẫu
            </span>
            <span className="mt-0.5 block truncate text-[length:var(--text-label)] font-semibold text-[var(--text-primary)]">
              {guiTongHop ? 'Gộp 1 thư / ngày' : layTenNganMau(mauMacDinh)}
            </span>
          </div>
        </div>
      </div>

      {/* 3 mục điều hướng gọn gàng theo chuẩn Apple Settings */}
      <SegmentedCardGroup tieuDe="Thiết lập nhắc hạn">
        <button
          type="button"
          onClick={() => onChuyenMan('dich-vu-cntt-lich')}
          className="flex min-h-[62px] w-full cursor-pointer items-center gap-3 bg-[var(--right-sheet-card-bg)] px-[var(--seg-card-px)] py-[var(--seg-card-py)] text-left text-[var(--text-primary)] transition-colors duration-[var(--duration-fast)] ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-settings-cell-hover)] active:bg-[var(--bg-settings-cell-hover)] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)]"
        >
          <span
            aria-hidden="true"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[11px] bg-[var(--primary-soft)] text-[var(--primary)]"
          >
            <Clock className="h-[19px] w-[19px]" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[length:var(--seg-card-text-size)] font-medium leading-snug">
              Lịch &amp; Mốc nhắc hạn
            </span>
            <span className="mt-0.5 block line-clamp-2 text-pretty text-[length:var(--seg-card-label-size)] leading-snug opacity-70">
              Giờ quét, email nhận mặc định và các mốc 30, 15, 7, 3 ngày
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
          className="flex min-h-[62px] w-full cursor-pointer items-center gap-3 bg-[var(--right-sheet-card-bg)] px-[var(--seg-card-px)] py-[var(--seg-card-py)] text-left text-[var(--text-primary)] transition-colors duration-[var(--duration-fast)] ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-settings-cell-hover)] active:bg-[var(--bg-settings-cell-hover)] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)]"
        >
          <span
            aria-hidden="true"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[11px] bg-[var(--primary-soft)] text-[var(--primary)]"
          >
            <FileText className="h-[19px] w-[19px]" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[length:var(--seg-card-text-size)] font-medium leading-snug">
              Mẫu nhắc hạn (Form)
            </span>
            <span className="mt-0.5 block line-clamp-2 text-pretty text-[length:var(--seg-card-label-size)] leading-snug opacity-70">
              4 mẫu chuẩn BVDNC kèm logo, tùy chỉnh nội dung &amp; xem trước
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
          className="flex min-h-[62px] w-full cursor-pointer items-center gap-3 bg-[var(--right-sheet-card-bg)] px-[var(--seg-card-px)] py-[var(--seg-card-py)] text-left text-[var(--text-primary)] transition-colors duration-[var(--duration-fast)] ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-settings-cell-hover)] active:bg-[var(--bg-settings-cell-hover)] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)]"
        >
          <span
            aria-hidden="true"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[11px] bg-[var(--primary-soft)] text-[var(--primary)]"
          >
            <Mail className="h-[19px] w-[19px]" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[length:var(--seg-card-text-size)] font-medium leading-snug">
              Kết nối Gmail SMTP
            </span>
            <span className="mt-0.5 block line-clamp-2 text-pretty text-[length:var(--seg-card-label-size)] leading-snug opacity-70">
              {trangThaiSmtp?.smtpUser
                ? trangThaiSmtp.smtpUser
                : 'Tài khoản Gmail gửi thư, mật khẩu ứng dụng & kiểm tra kết nối'}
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
              {smtpSanSang ? 'Sẵn sàng' : 'Chưa xong'}
            </span>
            <ChevronRight className="h-4 w-4 shrink-0 opacity-45" aria-hidden="true" />
          </span>
        </button>
      </SegmentedCardGroup>

      {/* Đường dẫn nhanh sang bảng theo dõi thời hạn & nhật ký gửi */}
      <div className="flex items-center justify-between gap-3 rounded-[var(--radius-8)] bg-[var(--right-sheet-card-bg)] px-3.5 py-3">
        <p className="min-w-0 text-[length:var(--text-caption)] leading-relaxed text-[var(--text-primary)] opacity-80">
          Theo dõi các dịch vụ sắp đến hạn và nhật ký lịch sử gửi Gmail.
        </p>
        <Button
          type="button"
          size="sm"
          variant="outline"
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
        setLoiMoc('Tên mức cảnh báo không được để trống.');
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
      danhSachMau: hopNhatDanhSachMauWeb(cauHinh.danhSachMau),
    };

    try {
      await luuMutation.mutateAsync(payload);
      toast.success('Đã lưu lịch quét và các mốc nhắc hạn.');
    } catch (err) {
      setLoiChung(err instanceof Error ? err.message : 'Không thể lưu lịch nhắc hạn.');
    }
  };

  return (
    <div className="space-y-4">
      <AnimatedErrorBanner loi={loiChung} />

      {/* Nhóm 1: Lịch quét & Kiểu gửi */}
      <SegmentedCardGroup tieuDe="Lịch quét tự động">
        <div
          data-disclosure-card="true"
          className="bg-[var(--right-sheet-card-bg)] px-3.5 py-3 [--bg-control:var(--bg-control-dialog)] [--bg-control-hover:var(--bg-control-dialog-hover)] [--shadow-control:none]"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[length:var(--text-label)] font-medium leading-snug text-[var(--text-primary)]">
                Tự động gửi Gmail hằng ngày
              </p>
              <p className="mt-0.5 text-[length:var(--text-caption)] leading-snug text-[var(--text-primary)] opacity-70">
                Chống gửi trùng trong cùng ngày cho từng dịch vụ và mốc
              </p>
            </div>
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
                Giờ quét (GMT+7)
              </label>
              <MacTimePicker
                id={`${formId}-gio`}
                align="end"
                ariaLabel="Giờ quét nhắc hạn hằng ngày"
                value={gioGui}
                onChange={(next) => {
                  setGioGui(next);
                  setLoiGio(undefined);
                }}
                className="w-[116px] shrink-0 !min-h-[38px] !rounded-[12px] !px-3 !py-1.5"
              />
            </div>
            <InlineFieldError loi={loiGio} />
          </MacFluidDisclosure>
        </div>

        <div className="space-y-2 bg-[var(--right-sheet-card-bg)] px-3.5 py-3">
          <p className="text-[length:var(--text-label)] font-medium leading-snug text-[var(--text-primary)]">
            Cách gửi khi có nhiều dịch vụ đến hạn
          </p>
          <MacSegmentedControl<'RIENG' | 'GOP'>
            nhanAria="Chọn cách gửi thư nhắc hạn tự động"
            fullWidth
            size="sm"
            giaTri={guiTongHop ? 'GOP' : 'RIENG'}
            onChange={(next) => setGuiTongHop(next === 'GOP')}
            danhSach={[
              { giaTri: 'RIENG', nhan: 'Từng dịch vụ' },
              { giaTri: 'GOP', nhan: 'Gộp 1 thư / ngày' },
            ]}
          />
          <p className="text-[length:var(--text-caption)] leading-snug text-[var(--text-primary)] opacity-70 text-pretty">
            {guiTongHop
              ? 'Gom toàn bộ dịch vụ đến mốc của cùng người nhận vào 1 bản tin tổng hợp (dùng mẫu Tổng hợp trong ngày).'
              : 'Mỗi dịch vụ đến mốc gửi 1 thư riêng theo mẫu đã gán cho mốc ngày đó.'}
          </p>
        </div>
      </SegmentedCardGroup>

      {/* Nhóm 2: Email nhận mặc định dạng chip */}
      <SegmentedCardGroup tieuDe="Email nhận mặc định">
        <div className="space-y-1.5 bg-[var(--right-sheet-card-bg)] px-3.5 py-3">
          <div
            onClick={(e) => {
              if ((e.target as HTMLElement | null)?.closest('button')) return;
              emailInputRef.current?.focus();
            }}
            className={cn(
              'flex min-h-[42px] w-full cursor-text flex-wrap items-center gap-1.5 rounded-[var(--radius-field)] bg-[var(--bg-input)] px-2.5 py-1.5 text-[length:var(--text-field)] text-[var(--text-primary)] shadow-[var(--shadow-input-rest)] transition-shadow focus-within:shadow-[var(--shadow-input-focus)]',
              loiEmail && 'shadow-[var(--shadow-input-error)]',
            )}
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
              type="text"
              inputMode="email"
              value={emailDraft}
              placeholder={emailList.length === 0 ? 'Nhập email rồi nhấn Enter...' : 'Thêm email...'}
              aria-label="Email nhận nhắc hạn mặc định"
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
              className="min-w-[110px] flex-1 border-0 bg-transparent px-1 py-0.5 text-[length:var(--text-label)] text-[var(--text-primary)] outline-none placeholder:opacity-55"
            />
          </div>
          <p className="text-[length:var(--text-caption)] leading-snug text-[var(--text-primary)] opacity-65">
            Áp dụng khi dịch vụ chưa khai báo email phụ trách riêng.
          </p>
          <InlineFieldError loi={loiEmail} />
        </div>
      </SegmentedCardGroup>

      {/* Nhóm 3: Các mốc ngày cảnh báo + Gán mẫu riêng theo mốc */}
      <section className="space-y-[var(--seg-gap)] [--bg-control:var(--bg-control-dialog)] [--bg-control-hover:var(--bg-control-dialog-hover)] [--shadow-control:none]">
        <div className="flex items-center justify-between gap-2 px-1">
          <span className="text-[length:var(--text-caption)] font-semibold text-[var(--primary)]">
            Các mốc ngày cảnh báo ({dinhDangSo(mocList.length)})
          </span>
          <div className="flex items-center gap-0.5">
            <TableActionIconButton
              tooltip="Khôi phục 5 mốc chuẩn (30, 15, 7, 3, 0 ngày)"
              nhan="Khôi phục 5 mốc cảnh báo chuẩn"
              onClick={() => setXacNhanKhoiPhuc(true)}
              icon={<RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />}
            />
            <TableActionIconButton
              tooltip="Thêm mốc cảnh báo mới"
              nhan="Thêm mốc cảnh báo mới"
              onClick={themMocMoi}
              icon={<Plus className="h-4 w-4" aria-hidden="true" />}
            />
          </div>
        </div>

        <InlineFieldError loi={loiMoc} />

        <div className="space-y-[var(--seg-gap)]">
          {mocList.map((moc, idx) => {
            const laDau = idx === 0;
            const laCuoi = idx === mocList.length - 1;
            const dangSua = dangSuaMocId === moc.id;
            return (
              <div
                key={moc.id}
                data-disclosure-card="true"
                className={cn(
                  'bg-[var(--right-sheet-card-bg)] px-3.5 py-2.5 shadow-[var(--right-sheet-card-shadow)]',
                  laDau && laCuoi
                    ? 'rounded-[var(--radius-card-sheet)]'
                    : laDau
                      ? 'rounded-t-[var(--radius-card-sheet)] rounded-b-[var(--radius-seg-inner)]'
                      : laCuoi
                        ? 'rounded-t-[var(--radius-seg-inner)] rounded-b-[var(--radius-card-sheet)]'
                        : 'rounded-[var(--radius-seg-inner)]',
                )}
              >
                <div className="flex min-h-[36px] items-center justify-between gap-2">
                  <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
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

                <MacFluidDisclosure open={dangSua} contentClassName="pt-2.5 pb-1" clipRadius="12px">
                  <div className="space-y-2.5 border-t border-[var(--border)] pt-2.5">
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-[84px_minmax(0,1fr)_126px]">
                      <FormField nhan="Ngày (≤)">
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
                      <FormField nhan="Tên mức">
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
                    <FormField nhan="Mẫu email áp dụng cho mốc này">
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
                        ariaLabel="Chọn mẫu email cho mốc cảnh báo"
                      />
                    </FormField>
                  </div>
                </MacFluidDisclosure>
              </div>
            );
          })}
        </div>
      </section>

      <div className="pt-1">
        <Button
          type="button"
          variant="primary"
          className="w-full"
          dangTai={luuMutation.isPending}
          onClick={() => void xuLyLuu()}
        >
          <Save className="h-4 w-4" aria-hidden="true" />
          <span>Lưu lịch &amp; mốc nhắc hạn</span>
        </Button>
      </div>

      <ConfirmDestructiveDialog
        open={Boolean(mocCanXoa)}
        onOpenChange={(o) => !o && setMocCanXoa(null)}
        tieuDe={`Xóa mốc "${mocCanXoa?.nhan ?? ''}"?`}
        moTa="Các dịch vụ nằm trong khoảng ngày này sẽ chuyển sang mốc cảnh báo gần nhất kế tiếp."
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
        tieuDe="Khôi phục 5 mốc cảnh báo chuẩn?"
        moTa="Thay thế danh sách mốc hiện tại bằng 5 mốc chuẩn (30, 15, 7, 3, 0 ngày), trong đó mốc ≤ 7 ngày gắn mẫu Cảnh báo khẩn cấp."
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
      <div className="space-y-3">
        <Skeleton surface="canvas" className="h-28 w-full rounded-[16px]" />
        <Skeleton surface="canvas" className="h-24 w-full rounded-[16px]" />
        <Skeleton surface="canvas" className="h-44 w-full rounded-[16px]" />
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
  const resetKey = JSON.stringify([
    data.batNhacGmailTuDong,
    data.gioGuiHangNgay,
    data.guiTongHopHangNgay,
    data.emailNhanMacDinh,
    data.mocCanhBao,
  ]);
  return <ManNhacHanLichMocForm key={resetKey} cauHinh={data} />;
}

/* ============================================================================
 * 3. Hộp thoại Xem trước Email thực tế (Desktop 640px / Mobile 375px + Gửi thử)
 * ============================================================================ */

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
  const [khungXem, setKhungXem] = useState<'desktop' | 'mobile'>('desktop');
  const [emailThu, setEmailThu] = useState(emailGoiY);
  const [loiEmailThu, setLoiEmailThu] = useState<string | undefined>(undefined);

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
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="relative flex max-h-[min(90dvh,820px)] max-w-[780px] flex-col overflow-hidden p-0">
        <DialogScrollEdge viTri="top" />
        <DialogHeader className="pointer-events-none absolute inset-x-0 top-0 z-20 mb-0 px-4 pb-2 pt-3.5 pr-12">
          <DialogTitle className="truncate">Xem trước: {mau.tenMau}</DialogTitle>
          <DialogDescription className="sr-only">
            Xem trước hình thức hiển thị thực tế của mẫu email nhắc hạn Bệnh viện Đại học Nam Cần Thơ và gửi thử vào Gmail.
          </DialogDescription>
        </DialogHeader>

        <div className="mac-scroll-clean min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-4 pb-4 pt-[56px]">
          {/* Thanh tiêu đề Subject + chuyển chế độ Máy tính / Điện thoại */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-[var(--radius-item)] bg-[var(--bg-inset)] px-3.5 py-2.5">
            <div className="min-w-0 flex-1">
              <span className="block text-[length:var(--text-caption)] font-medium text-[var(--text-primary)] opacity-65">
                Tiêu đề thư (Subject)
              </span>
              <p className="mt-0.5 truncate text-[length:var(--text-label)] font-semibold text-[var(--text-primary)]">
                {preview?.subject ?? (dangTai ? 'Đang dựng bản xem trước...' : mau.tieuDeMau)}
              </p>
            </div>
            <div className="shrink-0">
              <MacSegmentedControl<'desktop' | 'mobile'>
                nhanAria="Chuyển khung xem trước máy tính hoặc điện thoại"
                size="sm"
                giaTri={khungXem}
                onChange={setKhungXem}
                danhSach={[
                  {
                    giaTri: 'desktop',
                    nhan: 'Máy tính',
                    icon: <Monitor className="h-3.5 w-3.5" aria-hidden="true" />,
                  },
                  {
                    giaTri: 'mobile',
                    nhan: 'Điện thoại',
                    icon: <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />,
                  },
                ]}
              />
            </div>
          </div>

          <AnimatedErrorBanner loi={loiPreview} />

          {/* Khung hiển thị HTML thật (an toàn sandbox) */}
          <div className="flex justify-center rounded-[16px] bg-[var(--bg-subtle)] p-2.5 sm:p-4">
            {dangTai && !preview ? (
              <div className="w-full max-w-[660px] space-y-3 rounded-[12px] bg-[var(--bg-canvas)] p-6">
                <Skeleton className="h-16 w-full rounded-[10px]" />
                <Skeleton className="h-10 w-full rounded-[8px]" />
                <Skeleton className="h-4 w-3/4 rounded-[4px]" />
                <Skeleton className="h-40 w-full rounded-[8px]" />
              </div>
            ) : preview ? (
              <div
                className={cn(
                  'w-full overflow-hidden rounded-[12px] bg-white shadow-sm',
                  khungXem === 'mobile' ? 'max-w-[375px]' : 'max-w-[680px]',
                )}
              >
                <iframe
                  title={`Bản xem trước mẫu ${mau.tenMau}`}
                  sandbox=""
                  srcDoc={preview.html}
                  className="block h-[min(420px,50dvh)] w-full border-0 bg-[#F1F5F9]"
                />
              </div>
            ) : null}
          </div>

          {/* Gửi thử đúng mẫu này vào Gmail */}
          <div className="rounded-[var(--radius-item)] bg-[var(--bg-inset)] p-3.5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[length:var(--text-label)] font-medium text-[var(--text-primary)]">
                Gửi thử mẫu này vào Gmail
              </span>
              {!smtpSanSang ? (
                <span className="text-[length:var(--text-caption)] text-[var(--warning)]">
                  Cần thiết lập Gmail SMTP trước
                </span>
              ) : null}
            </div>
            <div className="flex flex-wrap items-center gap-2 sm:flex-nowrap">
              <Input
                type="email"
                value={emailThu}
                placeholder="Nhập Gmail nhận thử (VD: cntt@bv.nctu.edu.vn)"
                aria-label="Email nhận thử mẫu nhắc hạn"
                onChange={(e) => {
                  setEmailThu(e.target.value);
                  setLoiEmailThu(undefined);
                }}
                className="min-w-0 flex-1"
              />
              <Button
                type="button"
                size="sm"
                variant="primary"
                disabled={!smtpSanSang}
                dangTai={dangGuiThu}
                onClick={xuLyGui}
                className="shrink-0"
              >
                <Send className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Gửi thử</span>
              </Button>
            </div>
            <InlineFieldError loi={loiEmailThu} />
            {ketQuaGuiThu ? (
              <div
                role="status"
                className={cn(
                  'flex items-start gap-2 rounded-[10px] px-3 py-2 text-[length:var(--text-caption)] leading-snug',
                  ketQuaGuiThu.thanhCong
                    ? 'bg-[var(--primary-soft)] text-[var(--primary)]'
                    : 'bg-[var(--error-soft)] text-[var(--error)]',
                )}
              >
                {ketQuaGuiThu.thanhCong ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                ) : (
                  <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                )}
                <span>{ketQuaGuiThu.thongDiep}</span>
              </div>
            ) : null}
          </div>
        </div>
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
      danhSachMau: listToSave,
    };

    try {
      await luuMutation.mutateAsync(payload);
      toast.success(overrides?.thongBao ?? `Đã lưu cấu hình mẫu "${mauDangChon.tenMau}".`);
    } catch (err) {
      setLoiChung(err instanceof Error ? err.message : 'Không thể lưu cấu hình mẫu email.');
    }
  };

  const moHopThoaiXemTruoc = async () => {
    setMoXemTruoc(true);
    setLoiPreview(null);
    setKetQuaGuiThu(null);
    setDuLieuPreview(null);
    try {
      const res = await previewMutation.mutateAsync({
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
      });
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
    <div className="space-y-4">
      <AnimatedErrorBanner loi={loiChung} />

      {/* 4 mẫu chuẩn BVDNC — gọn, rõ màu sắc đại diện, bấm để chọn */}
      <SegmentedCardGroup tieuDe="4 mẫu nhắc hạn chuẩn BVDNC">
        {danhSachMau.map((mau) => {
          const meta = MAU_DAI_DIEN_FORM_EMAIL[mau.id];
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
                'flex min-h-[64px] w-full cursor-pointer items-center gap-3 px-3.5 py-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)]',
                dangChon
                  ? 'bg-[var(--bg-row-selected)]'
                  : 'bg-[var(--right-sheet-card-bg)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-settings-cell-hover)]',
              )}
            >
              {/* Biểu trưng hình dáng form thu nhỏ */}
              <span
                aria-hidden="true"
                className="flex h-10 w-9 shrink-0 flex-col overflow-hidden rounded-[8px] border border-[var(--border)] bg-[var(--bg-canvas)]"
              >
                <span className="h-2.5 w-full" style={{ backgroundColor: meta.mauNhan }} />
                <span className="flex flex-1 flex-col justify-center gap-1 px-1.5">
                  <span className="h-1 w-full rounded-full bg-[var(--text-primary)] opacity-25" />
                  <span className="h-1 w-3/4 rounded-full bg-[var(--text-primary)] opacity-15" />
                </span>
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
                      Đang bật gộp ngày
                    </span>
                  ) : null}
                </span>
                <span className="mt-0.5 block line-clamp-2 text-[length:var(--text-caption)] leading-snug text-[var(--text-primary)] opacity-70 text-pretty">
                  {mau.moTaNgan}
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

      {/* Khối thao tác cho mẫu đang chọn (thu gọn khung sửa mặc định để giao diện sạch mắt) */}
      <div
        data-disclosure-card="true"
        className="rounded-[var(--radius-card-sheet)] bg-[var(--right-sheet-card-bg)] p-3.5 shadow-[var(--right-sheet-card-shadow)] space-y-3 [--bg-control:var(--bg-control-dialog)] [--bg-control-hover:var(--bg-control-dialog-hover)] [--shadow-control:none]"
      >
        <div className="flex items-center justify-between gap-2.5">
          <div className="min-w-0 flex-1">
            <p className="truncate text-[length:var(--text-label)] font-semibold text-[var(--text-primary)]">
              {mauDangChon.tenMau}
            </p>
            <p className="truncate text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-65">
              {mauDangChon.hienThiLogo ? 'Có logo BVDNC' : 'Đã ẩn logo'}
              {' · '}
              {mauDangChon.hienThiBangChiTiet ? 'Bảng chi tiết' : 'Văn bản gọn'}
            </p>
          </div>
          <Button
            type="button"
            size="sm"
            variant="primary"
            className="shrink-0"
            onClick={() => void moHopThoaiXemTruoc()}
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Xem trước</span>
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!laTongHop ? (
            <Button
              type="button"
              size="sm"
              variant="control"
              disabled={laMacDinh || luuMutation.isPending}
              onClick={() => {
                setMauMacDinhId(mauDangChon.id);
                void luuToanBo({
                  nextDefault: mauDangChon.id,
                  thongBao: `Đã đặt "${mauDangChon.tenMau}" làm mẫu nhắc hạn mặc định.`,
                });
              }}
              className="flex-1"
            >
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{laMacDinh ? 'Đang là mặc định' : 'Đặt làm mặc định'}</span>
            </Button>
          ) : (
            <Button
              type="button"
              size="sm"
              variant="control"
              disabled={luuMutation.isPending}
              onClick={() => {
                const next = !guiTongHop;
                setGuiTongHop(next);
                void luuToanBo({
                  nextGuiTongHop: next,
                  thongBao: next
                    ? 'Đã bật gửi gộp 1 bản tin tổng hợp mỗi ngày.'
                    : 'Đã chuyển về chế độ gửi riêng từng dịch vụ.',
                });
              }}
              className="flex-1"
            >
              <span>{guiTongHop ? 'Tắt chế độ gộp ngày' : 'Bật gửi gộp hằng ngày'}</span>
            </Button>
          )}

          <Button
            type="button"
            size="sm"
            variant="control"
            aria-expanded={moTuyChinh}
            onClick={() => setMoTuyChinh((v) => !v)}
            className="flex-1"
          >
            <Edit className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{moTuyChinh ? 'Thu gọn chỉnh sửa' : 'Tùy chỉnh nội dung'}</span>
          </Button>
        </div>

        {/* Khung biên tập nội dung mẫu — chỉ xổ khi người dùng cần chỉnh */}
        <MacFluidDisclosure open={moTuyChinh} contentClassName="pt-2" clipRadius="12px">
          <div className="space-y-3 border-t border-[var(--border)] pt-3">
            {/* Chip chèn biến tự động */}
            <div className="space-y-1.5">
              <span className="block text-[length:var(--text-caption)] font-medium text-[var(--text-primary)] opacity-75">
                Bấm chèn nhanh biến tự động vào ô đang chọn:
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

            <FormField nhan="Tiêu đề email (Subject)">
              <Input
                value={mauDangChon.tieuDeMau}
                onFocus={() => setTruongDangFocus('tieuDeMau')}
                onChange={(e) => capNhatMauHienTai({ tieuDeMau: e.target.value })}
                placeholder="[BVDNC] ..."
              />
            </FormField>

            <FormField nhan="Tiêu đề đầu thư (Banner)">
              <Input
                value={mauDangChon.tieuDeHeader}
                onFocus={() => setTruongDangFocus('tieuDeHeader')}
                onChange={(e) => capNhatMauHienTai({ tieuDeHeader: e.target.value })}
              />
            </FormField>

            <FormField nhan="Lời mở đầu (nhấn Enter để xuống dòng chủ đích)">
              <Textarea
                rows={4}
                value={mauDangChon.loiMoDau}
                onFocus={() => setTruongDangFocus('loiMoDau')}
                onChange={(e) => capNhatMauHienTai({ loiMoDau: e.target.value })}
              />
            </FormField>

            <FormField nhan="Khung hướng dẫn xử lý">
              <Textarea
                rows={3}
                value={mauDangChon.loiNhacHanhDong}
                onFocus={() => setTruongDangFocus('loiNhacHanhDong')}
                onChange={(e) => capNhatMauHienTai({ loiNhacHanhDong: e.target.value })}
              />
            </FormField>

            <FormField nhan="Chân trang ký tên">
              <Textarea
                rows={2}
                value={mauDangChon.chuKyChanTrang}
                onFocus={() => setTruongDangFocus('chuKyChanTrang')}
                onChange={(e) => capNhatMauHienTai({ chuKyChanTrang: e.target.value })}
              />
            </FormField>

            {/* Tùy chọn thành phần hiển thị trong email */}
            <div className="space-y-2 rounded-[var(--radius-item)] bg-[var(--bg-canvas)] p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[length:var(--text-caption)] font-medium text-[var(--text-primary)]">
                  Hiển thị Logo Bệnh viện Đại học Nam Cần Thơ
                </span>
                <MacSwitch
                  checked={mauDangChon.hienThiLogo}
                  onCheckedChange={(v) => capNhatMauHienTai({ hienThiLogo: v })}
                  ariaLabel="Bật tắt logo bệnh viện trong mẫu email"
                />
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[length:var(--text-caption)] font-medium text-[var(--text-primary)]">
                  Hiển thị bảng thông tin chi tiết
                </span>
                <MacSwitch
                  checked={mauDangChon.hienThiBangChiTiet}
                  onCheckedChange={(v) => capNhatMauHienTai({ hienThiBangChiTiet: v })}
                  ariaLabel="Bật tắt bảng thông tin chi tiết"
                />
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[length:var(--text-caption)] font-medium text-[var(--text-primary)]">
                  Hiển thị tài khoản / mã quản lý
                </span>
                <MacSwitch
                  checked={mauDangChon.hienThiThongTinQuanLy}
                  onCheckedChange={(v) => capNhatMauHienTai({ hienThiThongTinQuanLy: v })}
                  ariaLabel="Bật tắt thông tin quản lý"
                />
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[length:var(--text-caption)] font-medium text-[var(--text-primary)]">
                  Hiển thị tên người phụ trách
                </span>
                <MacSwitch
                  checked={mauDangChon.hienThiNguoiPhuTrach}
                  onCheckedChange={(v) => capNhatMauHienTai({ hienThiNguoiPhuTrach: v })}
                  ariaLabel="Bật tắt người phụ trách"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => setXacNhanKhoiPhucMau(true)}
                className="text-[var(--text-primary)] opacity-80"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Khôi phục mẫu gốc</span>
              </Button>
              <Button
                type="button"
                size="sm"
                variant="primary"
                dangTai={luuMutation.isPending}
                onClick={() => void luuToanBo()}
              >
                <Save className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Lưu nội dung mẫu</span>
              </Button>
            </div>
          </div>
        </MacFluidDisclosure>
      </div>

      <XemTruocMauEmailDialog
        key={`${mauDangChon.id}-${moXemTruoc ? '1' : '0'}`}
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
        tieuDe={`Khôi phục nội dung gốc "${mauDangChon.tenMau}"?`}
        moTa="Toàn bộ tiêu đề, lời mở đầu, hướng dẫn xử lý và chân trang của mẫu này sẽ trở về chuẩn Bệnh viện Đại học Nam Cần Thơ."
        nhanXacNhan="Khôi phục"
        bienThe="primary"
        onConfirm={() => {
          const def = layMauEmailMacDinhWeb(mauDangChon.id);
          const nextList = danhSachMau.map((m) => (m.id === def.id ? def : m));
          setDanhSachMau(nextList);
          setXacNhanKhoiPhucMau(false);
          toast.info(`Đã đặt lại mẫu "${def.tenMau}". Bấm "Lưu nội dung mẫu" để áp dụng.`);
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
      <div className="space-y-3">
        <Skeleton surface="canvas" className="h-64 w-full rounded-[16px]" />
        <Skeleton surface="canvas" className="h-28 w-full rounded-[16px]" />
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
    trangThaiSmtp.fromName || 'Phòng Công nghệ thông tin — Bệnh viện Đại học Nam Cần Thơ',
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
  const [loiChung, setLoiChung] = useState<string | null>(null);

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
      return 'Vui lòng nhập Mật khẩu ứng dụng Gmail (App Password 16 ký tự).';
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
      fromName: fromName.trim() || 'Phòng Công nghệ thông tin — Bệnh viện Đại học Nam Cần Thơ',
      ...(appPassword.trim() ? { appPassword: appPassword.trim() } : {}),
    };
    try {
      await luuSmtpMutation.mutateAsync(body);
      setAppPassword('');
      toast.success('Đã lưu kết nối Gmail SMTP.');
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
    } catch (err) {
      setKetQuaKiemTra({
        thanhCong: false,
        thongDiep: err instanceof Error ? err.message : 'Không thể gửi email kiểm tra.',
        emailNhanThu: emailSach,
        thoiGianGui: new Date().toISOString(),
      });
    }
  };

  return (
    <div className="space-y-4">
      <AnimatedErrorBanner loi={loiChung} />

      {/* Trạng thái hiện tại */}
      <div className="flex items-center justify-between gap-3 rounded-[var(--radius-card-sheet)] bg-[var(--right-sheet-card-bg)] px-3.5 py-3 shadow-[var(--right-sheet-card-shadow)]">
        <div className="min-w-0">
          <p className="text-[length:var(--text-label)] font-semibold text-[var(--text-primary)]">
            {trangThaiSmtp.sanSangGui ? 'Gmail SMTP đã sẵn sàng' : 'Chưa hoàn tất kết nối SMTP'}
          </p>
          <p className="mt-0.5 truncate text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-70">
            {trangThaiSmtp.daCoMatKhau
              ? 'Mật khẩu ứng dụng đang được mã hóa AES-256 trong hệ thống'
              : 'Cần tài khoản Gmail và Mật khẩu ứng dụng (App Password)'}
          </p>
        </div>
        <span
          className={cn(
            'shrink-0 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[length:var(--text-caption)] font-medium',
            trangThaiSmtp.sanSangGui
              ? 'bg-[var(--primary-soft)] text-[var(--primary)]'
              : 'bg-[var(--warning-soft)] text-[var(--warning)]',
          )}
        >
          {trangThaiSmtp.sanSangGui ? 'Sẵn sàng' : 'Cần cấu hình'}
        </span>
      </div>

      {/* Tài khoản gửi */}
      <SegmentedCardGroup tieuDe="Tài khoản Gmail gửi thông báo">
        <div className="space-y-3 bg-[var(--right-sheet-card-bg)] px-3.5 py-3.5 [--bg-control:var(--bg-control-dialog)] [--bg-control-hover:var(--bg-control-dialog-hover)] [--shadow-control:none]">
          <FormField nhan="Địa chỉ Gmail gửi">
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

          <FormField nhan="Tên đơn vị hiển thị">
            <Input
              value={fromName}
              placeholder="Phòng Công nghệ thông tin — Bệnh viện Đại học Nam Cần Thơ"
              onChange={(e) => setFromName(e.target.value)}
            />
          </FormField>

          <FormField nhan="Mật khẩu ứng dụng Gmail (App Password)">
            <div className="relative">
              <Input
                type={hienMatKhau ? 'text' : 'password'}
                value={appPassword}
                placeholder={
                  coTheGiuMatKhauCu
                    ? 'Để trống để giữ nguyên mật khẩu đã lưu'
                    : 'Nhập 16 ký tự App Password của Google'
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
                className="absolute right-1 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[var(--radius-4)] text-[var(--text-primary)] opacity-75 hover:bg-[var(--bg-subtle)] hover:opacity-100"
              >
                {hienMatKhau ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </FormField>

          {/* Mục máy chủ nâng cao thu gọn mặc định */}
          <div data-disclosure-card="true" className="border-t border-[var(--border)] pt-2">
            <button
              type="button"
              aria-expanded={moNangCao}
              onClick={() => setMoNangCao((v) => !v)}
              className="flex min-h-[36px] w-full cursor-pointer items-center justify-between text-[length:var(--text-caption)] font-medium text-[var(--text-primary)] opacity-75 hover:opacity-100"
            >
              <span>
                Máy chủ nâng cao ({smtpHost}:{smtpPort} · {smtpSecure ? 'TLS' : 'STARTTLS'})
              </span>
              <ChevronDown
                className={cn(
                  'h-4 w-4 transition-transform duration-200',
                  moNangCao && 'rotate-180',
                )}
                aria-hidden="true"
              />
            </button>
            <MacFluidDisclosure open={moNangCao} contentClassName="pt-2.5 space-y-2.5" clipRadius="10px">
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-[minmax(0,1fr)_96px]">
                <FormField nhan="Máy chủ SMTP">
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
              <div className="flex items-center justify-between gap-2">
                <span className="text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-80">
                  Kết nối TLS trực tiếp (bật cho cổng 465)
                </span>
                <MacSwitch
                  checked={smtpSecure}
                  onCheckedChange={setSmtpSecure}
                  ariaLabel="Bật tắt kết nối TLS trực tiếp cho SMTP"
                />
              </div>
            </MacFluidDisclosure>
          </div>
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
        <span>Lưu kết nối Gmail SMTP</span>
      </Button>

      {/* Gửi thử kiểm tra kết nối / gửi thử mẫu */}
      <SegmentedCardGroup tieuDe="Kiểm tra gửi thư thực tế">
        <div className="space-y-2.5 bg-[var(--right-sheet-card-bg)] px-3.5 py-3.5 [--bg-control:var(--bg-control-dialog)] [--bg-control-hover:var(--bg-control-dialog-hover)] [--shadow-control:none]">
          <FormField nhan="Nội dung gửi thử">
            <MacSelect
              value={loaiThuThu}
              searchable={false}
              className="w-full"
              onChange={setLoaiThuThu}
              ariaLabel="Chọn nội dung email gửi thử"
              options={[
                { value: 'KET_NOI', label: 'Thư xác nhận kết nối SMTP' },
                { value: MA_MAU_EMAIL_NHAC_HAN.HANH_CHINH, label: 'Mẫu: Hành chính Bệnh viện' },
                { value: MA_MAU_EMAIL_NHAC_HAN.NHANH_GON, label: 'Mẫu: Nhắc nhanh nội bộ IT' },
                { value: MA_MAU_EMAIL_NHAC_HAN.KHAN_CAP, label: 'Mẫu: Cảnh báo khẩn cấp' },
                { value: MA_MAU_EMAIL_NHAC_HAN.TONG_HOP_NGAY, label: 'Mẫu: Tổng hợp trong ngày' },
              ]}
            />
          </FormField>

          <div className="flex flex-wrap items-center gap-2 sm:flex-nowrap">
            <Input
              type="email"
              value={emailNhanThu}
              placeholder="Email nhận thử..."
              aria-label="Email nhận thử kiểm tra SMTP"
              onChange={(e) => setEmailNhanThu(e.target.value)}
              className="min-w-0 flex-1"
            />
            <Button
              type="button"
              size="sm"
              variant="outline"
              dangTai={kiemTraMutation.isPending}
              onClick={() => void xuLyGuiThu()}
              className="shrink-0"
            >
              <Send className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Gửi thử</span>
            </Button>
          </div>

          {ketQuaKiemTra ? (
            <div
              role="status"
              className={cn(
                'flex items-start gap-2 rounded-[10px] px-3 py-2 text-[length:var(--text-caption)] leading-snug',
                ketQuaKiemTra.thanhCong
                  ? 'bg-[var(--primary-soft)] text-[var(--primary)]'
                  : 'bg-[var(--error-soft)] text-[var(--error)]',
              )}
            >
              {ketQuaKiemTra.thanhCong ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              ) : (
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              )}
              <span>{ketQuaKiemTra.thongDiep}</span>
            </div>
          ) : null}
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
      <div className="space-y-3">
        <Skeleton surface="canvas" className="h-16 w-full rounded-[16px]" />
        <Skeleton surface="canvas" className="h-56 w-full rounded-[16px]" />
      </div>
    );
  }
  const smtp: TrangThaiSmtpDto = trangThaiSmtp ?? {
    smtpHost: 'smtp.gmail.com',
    smtpPort: 465,
    smtpSecure: true,
    smtpUser: null,
    fromName: 'Phòng Công nghệ thông tin — Bệnh viện Đại học Nam Cần Thơ',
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

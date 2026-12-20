'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  GoiYHopDongDropdown,
  locHopDongTheoTuKhoa,
} from '@/components/dich-vu-cntt/hop-dong-tim-kiem';
import {
  MucCanhBaoHanBadge,
  TonePillBadge,
} from '@/components/dich-vu-cntt/trang-thai-dich-vu-badge';
import {
  Bell,
  CheckCircle2,
  ChevronRight,
  Edit,
  Eye,
  EyeOff,
  Plus,
  RefreshCw,
  Send,
  Settings2,
  ShieldAlert,
  SlidersHorizontal,
  Trash2,
  X,
} from '@/components/icons/qltsbv-icons';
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
import { MacSwitch } from '@/components/ui/switch';
import {
  TableActionIconButton,
  tableActionIconClass,
} from '@/components/ui/table-action-button';
import { TableClearFilterButton, TableToolbar } from '@/components/ui/table-toolbar';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { layThongDiepLoiApi } from '@/lib/dich-vu-cntt/api';
import { boDauTiengViet } from '@/lib/dich-vu-cntt/cccd-qr';
import { chuanHoaTenNguoiDung } from '@/lib/thuat-ngu';
import {
  CAU_HINH_NHAC_HAN_MAC_DINH,
  NHAN_CHE_DO_GUI_GMAIL,
  NHAN_TRANG_THAI_GUI_GMAIL,
  congNamIso,
  dinhDangNgayIso,
  dinhDangThoiGianConLai,
  kiemTraEmailHopLe,
  layDanhSachTheoDoiHan,
  parseDanhSachEmail,
  timEmailKhongHopLe,
  type BanGhiGuiGmail,
  type CapNhatCauHinhNhacHanDto,
  type CapNhatDichVuHeThongDto,
  type CapNhatSmtpDto,
  type CauHinhNhacHan,
  type DichVuCnttStoreData,
  type DichVuHeThong,
  type DinhNghiaDichVu,
  type HopDongDichVu,
  type KetQuaKiemTraSmtpDto,
  type KhoaPhongNode,
  type KiemTraSmtpDto,
  type MocCanhBaoHan,
  type MucTheoDoiHan,
  type TaoDichVuHeThongDto,
  type ToneCanhBaoHan,
  type TrangThaiSmtp,
} from '@/lib/dich-vu-cntt/types';
import { dinhDangNgayGio, dinhDangSo } from '@/lib/format';
import { cn } from '@/lib/utils';

const TUY_CHON_TONE: Array<{ value: ToneCanhBaoHan; label: string }> = [
  { value: 'blue', label: 'Xanh dương' },
  { value: 'yellow', label: 'Vàng' },
  { value: 'orange', label: 'Cam' },
  { value: 'red', label: 'Đỏ' },
  { value: 'green', label: 'Xanh lá' },
];

const TOAN_BENH_VIEN_VALUE = '__TOAN_BENH_VIEN__';
const GIO_HHMM_REGEX = /^([01]\d|2[0-3]):[0-5]\d$/;
const SMTP_HOST_REGEX = /^[a-zA-Z0-9.-]+$/;

const MOC_CANH_BAO_MAC_DINH_SAP_XEP: ReadonlyArray<MocCanhBaoHan> = [
  ...CAU_HINH_NHAC_HAN_MAC_DINH.mocCanhBao,
].sort((a, b) => b.soNgayToiDa - a.soNgayToiDa);

function laDanhSachMocMacDinh(danhSach: ReadonlyArray<MocCanhBaoHan>): boolean {
  if (danhSach.length !== MOC_CANH_BAO_MAC_DINH_SAP_XEP.length) return false;
  const sapXep = [...danhSach].sort((a, b) => b.soNgayToiDa - a.soNgayToiDa);
  return sapXep.every((item, idx) => {
    const def = MOC_CANH_BAO_MAC_DINH_SAP_XEP[idx];
    if (!def) return false;
    return (
      Math.round(item.soNgayToiDa) === def.soNgayToiDa &&
      item.nhan.trim() === def.nhan &&
      item.tone === def.tone &&
      item.guiGmail === def.guiGmail
    );
  });
}

/* ============================================================================
 * 1. Hộp thoại cấu hình SMTP Gmail thật & mốc cảnh báo thời hạn
 * ============================================================================ */

export interface CauHinhNhacHanDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  cauHinh: CauHinhNhacHan;
  trangThaiSmtp: TrangThaiSmtp;
  coQuyenCauHinh: boolean;
  dangLuu?: boolean;
  dangKiemTraSmtp?: boolean;
  loiServer?: string | null;
  onLuuCauHinh: (body: CapNhatCauHinhNhacHanDto) => Promise<void> | void;
  onLuuSmtp: (body: CapNhatSmtpDto) => Promise<void> | void;
  onKiemTraSmtp: (body: KiemTraSmtpDto) => Promise<KetQuaKiemTraSmtpDto>;
}

interface LoiCauHinhForm {
  smtpHost?: string;
  smtpPort?: string;
  smtpUser?: string;
  appPassword?: string;
  emailNhanThu?: string;
  emailMacDinh?: string;
  gioGui?: string;
  moc?: string;
}

function CauHinhNhacHanNoiDung({
  cauHinh,
  trangThaiSmtp,
  coQuyenCauHinh,
  dangLuu = false,
  dangKiemTraSmtp = false,
  loiServer,
  onDong,
  onLuuCauHinh,
  onLuuSmtp,
  onKiemTraSmtp,
}: {
  cauHinh: CauHinhNhacHan;
  trangThaiSmtp: TrangThaiSmtp;
  coQuyenCauHinh: boolean;
  dangLuu?: boolean;
  dangKiemTraSmtp?: boolean;
  loiServer?: string | null;
  onDong: () => void;
  onLuuCauHinh: (body: CapNhatCauHinhNhacHanDto) => Promise<void> | void;
  onLuuSmtp: (body: CapNhatSmtpDto) => Promise<void> | void;
  onKiemTraSmtp: (body: KiemTraSmtpDto) => Promise<KetQuaKiemTraSmtpDto>;
}) {
  const formId = useId();

  // Trạng thái SMTP Gmail thật
  const [smtpHost, setSmtpHost] = useState(trangThaiSmtp.smtpHost || 'smtp.gmail.com');
  const [smtpPort, setSmtpPort] = useState(String(trangThaiSmtp.smtpPort || 465));
  const [smtpSecure, setSmtpSecure] = useState<boolean>(trangThaiSmtp.smtpSecure);
  const [smtpUser, setSmtpUser] = useState(trangThaiSmtp.smtpUser ?? '');
  const [fromName, setFromName] = useState(trangThaiSmtp.fromName || 'Phòng CNTT Bệnh viện');
  const [appPassword, setAppPassword] = useState('');
  const [hienMatKhau, setHienMatKhau] = useState(false);
  const [hienMayChu, setHienMayChu] = useState(false);
  const [hienGuiThu, setHienGuiThu] = useState(false);

  // Kiểm tra gửi email thử (để trống mặc định để nút gửi hiện mượt ngay khi người dùng nhập)
  const [emailNhanThu, setEmailNhanThu] = useState('');
  const [ketQuaKiemTra, setKetQuaKiemTra] = useState<KetQuaKiemTraSmtpDto | null>(null);

  // Lịch & mốc cảnh báo
  const [batTuDong, setBatTuDong] = useState(cauHinh.batNhacGmailTuDong);
  const [gioGui, setGioGui] = useState(cauHinh.gioGuiHangNgay || '08:00');
  const [emailRaw, setEmailRaw] = useState(cauHinh.emailNhanMacDinh.join(', '));
  const [mocList, setMocList] = useState<MocCanhBaoHan[]>(() =>
    [...cauHinh.mocCanhBao].sort((a, b) => b.soNgayToiDa - a.soNgayToiDa),
  );
  const [dangSuaMocId, setDangSuaMocId] = useState<string | null>(null);
  const [mocCanXoa, setMocCanXoa] = useState<MocCanhBaoHan | null>(null);
  const [xacNhanKhoiPhucMoc, setXacNhanKhoiPhucMoc] = useState(false);
  const [xacNhanTatTuDong, setXacNhanTatTuDong] = useState(false);

  const [loi, setLoi] = useState<LoiCauHinhForm>({});
  const [loiChung, setLoiChung] = useState<string | null>(null);
  const [dangGuiNoiBo, setDangGuiNoiBo] = useState(false);

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const hostRef = useRef<HTMLInputElement | null>(null);
  const portRef = useRef<HTMLInputElement | null>(null);
  const userRef = useRef<HTMLInputElement | null>(null);
  const passRef = useRef<HTMLInputElement | null>(null);
  const testEmailRef = useRef<HTMLInputElement | null>(null);
  const emailMacDinhRef = useRef<HTMLInputElement | null>(null);
  const gioRef = useRef<HTMLInputElement | null>(null);

  const cuonLenDauLoi = () => {
    scrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    if (loiServer) {
      scrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [loiServer]);

  const coTheGiuMatKhauCu = Boolean(
    trangThaiSmtp.daCoMatKhau &&
      (trangThaiSmtp.smtpHost || 'smtp.gmail.com').trim().toLowerCase() ===
        smtpHost.trim().toLowerCase() &&
      (trangThaiSmtp.smtpUser ?? '').trim().toLowerCase() === smtpUser.trim().toLowerCase(),
  );

  const coThayDoiSmtp = Boolean(
    appPassword.trim().length > 0 ||
      smtpHost.trim() !== (trangThaiSmtp.smtpHost || 'smtp.gmail.com') ||
      Number(smtpPort) !== (trangThaiSmtp.smtpPort || 465) ||
      smtpSecure !== trangThaiSmtp.smtpSecure ||
      smtpUser.trim() !== (trangThaiSmtp.smtpUser ?? '') ||
      fromName.trim() !== (trangThaiSmtp.fromName || 'Phòng CNTT Bệnh viện'),
  );

  const capNhatMoc = (id: string, patch: Partial<MocCanhBaoHan>) => {
    setMocList((prev) => prev.map((m) => (m.id === id ? { ...m, ...patch } : m)));
    if (loi.moc) setLoi((prev) => ({ ...prev, moc: undefined }));
  };

  const themMocMoi = () => {
    const daCo = new Set(mocList.map((m) => m.soNgayToiDa));
    let ngayGoiY = 45;
    while (daCo.has(ngayGoiY)) ngayGoiY += 15;
    const newId = `moc-${Date.now()}`;
    setMocList((prev) => [
      {
        id: newId,
        soNgayToiDa: ngayGoiY,
        nhan: 'Nhắc sớm',
        tone: 'blue',
        guiGmail: true,
      },
      ...prev,
    ]);
    setDangSuaMocId(newId);
    if (loi.moc) setLoi((prev) => ({ ...prev, moc: undefined }));
  };

  const xoaMoc = (id: string) => {
    setMocList((prev) => prev.filter((m) => m.id !== id));
    setDangSuaMocId((cur) => (cur === id ? null : cur));
    if (loi.moc) setLoi((prev) => ({ ...prev, moc: undefined }));
  };

  const khoiPhucMocMacDinh = () => {
    setMocList(MOC_CANH_BAO_MAC_DINH_SAP_XEP.map((m) => ({ ...m })));
    setDangSuaMocId(null);
    if (loi.moc) setLoi((prev) => ({ ...prev, moc: undefined }));
  };

  const dangDungMocMacDinh = useMemo(() => laDanhSachMocMacDinh(mocList), [mocList]);

  const kiemTraSmtpFields = (batBuocThietLap: boolean): LoiCauHinhForm => {
    const next: LoiCauHinhForm = {};
    const host = smtpHost.trim();
    const portNum = Number(smtpPort);
    const user = smtpUser.trim();
    const pass = appPassword.trim();

    if (!batBuocThietLap && !user && !pass) {
      return next;
    }

    if (host.length < 3 || !SMTP_HOST_REGEX.test(host)) {
      next.smtpHost = 'Địa chỉ máy chủ SMTP không hợp lệ (VD: smtp.gmail.com).';
    }
    if (!Number.isInteger(portNum) || portNum < 1 || portNum > 65535) {
      next.smtpPort = 'Cổng SMTP phải từ 1 đến 65535 (thường là 465 hoặc 587).';
    }
    if (!user || !kiemTraEmailHopLe(user)) {
      next.smtpUser = 'Vui lòng nhập địa chỉ email gửi hợp lệ.';
    }
    if (!pass && !coTheGiuMatKhauCu) {
      next.appPassword = 'Vui lòng nhập Mật khẩu ứng dụng (App Password) để xác thực SMTP.';
    }
    return next;
  };

  const xuLyKiemTraSmtp = async () => {
    if (!coQuyenCauHinh) return;
    setLoiChung(null);
    setKetQuaKiemTra(null);

    const smtpErrs = kiemTraSmtpFields(true);
    const emailThu = emailNhanThu.trim();
    if (!emailThu || !kiemTraEmailHopLe(emailThu)) {
      smtpErrs.emailNhanThu = 'Vui lòng nhập địa chỉ email nhận thử hợp lệ.';
    }

    setLoi((prev) => ({
      ...prev,
      smtpHost: smtpErrs.smtpHost,
      smtpPort: smtpErrs.smtpPort,
      smtpUser: smtpErrs.smtpUser,
      appPassword: smtpErrs.appPassword,
      emailNhanThu: smtpErrs.emailNhanThu,
    }));

    if (smtpErrs.smtpHost) {
      setHienMayChu(true);
      requestAnimationFrame(() => hostRef.current?.focus());
      return;
    }
    if (smtpErrs.smtpPort) {
      setHienMayChu(true);
      requestAnimationFrame(() => portRef.current?.focus());
      return;
    }
    if (smtpErrs.smtpUser) {
      userRef.current?.focus();
      return;
    }
    if (smtpErrs.appPassword) {
      passRef.current?.focus();
      return;
    }
    if (smtpErrs.emailNhanThu) {
      setHienGuiThu(true);
      requestAnimationFrame(() => testEmailRef.current?.focus());
      return;
    }

    try {
      const ketQua = await onKiemTraSmtp({
        emailNhanThu: emailThu,
        smtpHost: smtpHost.trim(),
        smtpPort: Number(smtpPort),
        smtpSecure,
        smtpUser: smtpUser.trim(),
        fromName: fromName.trim() || undefined,
        appPassword: appPassword.trim() || undefined,
      });
      setKetQuaKiemTra(ketQua);
    } catch (err) {
      setLoiChung(layThongDiepLoiApi(err, 'Không thể gửi email kiểm tra kết nối SMTP.'));
      cuonLenDauLoi();
    }
  };

  const xuLySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!coQuyenCauHinh || dangLuu || dangGuiNoiBo) return;
    setLoiChung(null);

    const nextLoi: LoiCauHinhForm = {};
    const canLuuSmtp = coThayDoiSmtp && Boolean(smtpUser.trim() || appPassword.trim());

    if (canLuuSmtp) {
      Object.assign(nextLoi, kiemTraSmtpFields(true));
    }

    const emailMacDinh = parseDanhSachEmail(emailRaw);
    const emailSai = timEmailKhongHopLe(emailMacDinh);
    if (emailSai.length > 0) {
      nextLoi.emailMacDinh = `Email không hợp lệ: ${emailSai.join(', ')}.`;
    }

    const gioTrim = gioGui.trim();
    const gioLuu = batTuDong
      ? gioTrim
      : GIO_HHMM_REGEX.test(gioTrim)
        ? gioTrim
        : cauHinh.gioGuiHangNgay || '08:00';
    if (batTuDong && !GIO_HHMM_REGEX.test(gioTrim)) {
      nextLoi.gioGui = 'Giờ gửi phải đúng định dạng HH:mm (00:00–23:59).';
    }

    const mocHopLe: MocCanhBaoHan[] = [];
    const seenDays = new Set<number>();
    let mocLoiId: string | null = null;
    for (const m of mocList) {
      const nhan = m.nhan.trim();
      const soNgay = Math.round(m.soNgayToiDa);
      if (!nhan) {
        nextLoi.moc = 'Vui lòng nhập tên cho tất cả các mốc cảnh báo.';
        mocLoiId = m.id;
        break;
      }
      if (!Number.isFinite(soNgay) || soNgay < 0 || soNgay > 3650) {
        nextLoi.moc = 'Mốc ngày phải nằm trong khoảng từ 0 đến 3650 ngày.';
        mocLoiId = m.id;
        break;
      }
      if (seenDays.has(soNgay)) {
        nextLoi.moc = `Mốc cảnh báo ${dinhDangSo(soNgay)} ngày bị trùng lặp.`;
        mocLoiId = m.id;
        break;
      }
      seenDays.add(soNgay);
      mocHopLe.push({
        id: m.id,
        soNgayToiDa: soNgay,
        nhan,
        tone: m.tone,
        guiGmail: m.guiGmail,
      });
    }
    if (!nextLoi.moc && mocHopLe.length === 0) {
      nextLoi.moc = 'Phải có ít nhất 1 mốc cảnh báo thời hạn.';
    }

    setLoi(nextLoi);
    if (nextLoi.smtpHost) {
      setHienMayChu(true);
      requestAnimationFrame(() => hostRef.current?.focus());
      return;
    }
    if (nextLoi.smtpPort) {
      setHienMayChu(true);
      requestAnimationFrame(() => portRef.current?.focus());
      return;
    }
    if (nextLoi.smtpUser) {
      userRef.current?.focus();
      return;
    }
    if (nextLoi.appPassword) {
      passRef.current?.focus();
      return;
    }
    if (nextLoi.emailMacDinh) {
      emailMacDinhRef.current?.focus();
      return;
    }
    if (nextLoi.gioGui) {
      gioRef.current?.focus();
      return;
    }
    if (nextLoi.moc) {
      if (mocLoiId) setDangSuaMocId(mocLoiId);
      return;
    }

    setDangGuiNoiBo(true);
    try {
      if (canLuuSmtp) {
        await onLuuSmtp({
          smtpHost: smtpHost.trim(),
          smtpPort: Number(smtpPort),
          smtpSecure,
          smtpUser: smtpUser.trim(),
          fromName: fromName.trim() || undefined,
          appPassword: appPassword.trim() || undefined,
        });
      }
      await onLuuCauHinh({
        batNhacGmailTuDong: batTuDong,
        gioGuiHangNgay: gioLuu,
        emailNhanMacDinh: emailMacDinh,
        mocCanhBao: [...mocHopLe].sort((a, b) => a.soNgayToiDa - b.soNgayToiDa),
      });
      onDong();
    } catch (err) {
      setLoiChung(layThongDiepLoiApi(err, 'Không thể lưu cấu hình nhắc hạn.'));
      cuonLenDauLoi();
    } finally {
      setDangGuiNoiBo(false);
    }
  };

  const moGuiThu = () => {
    setHienGuiThu((cur) => {
      const next = !cur;
      if (next) {
        requestAnimationFrame(() => testEmailRef.current?.focus());
      } else {
        setKetQuaKiemTra(null);
      }
      return next;
    });
  };

  const dangBan = dangLuu || dangGuiNoiBo;
  const hienKhoiGuiThu = coQuyenCauHinh && hienGuiThu;
  const coPhanMoRongGmail = hienMayChu || hienKhoiGuiThu;
  const coEmailNhanThu = emailNhanThu.trim().length > 0 || dangKiemTraSmtp;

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

        {/* Phần 1: Tài khoản Gmail (dạng nhóm thẻ tách có khoảng hở khi mở phần nâng cao / gửi thử) */}
        <section
          aria-labelledby={`${formId}-gmail-title`}
          className="space-y-[3px] [--bg-control:var(--bg-control-dialog)] [--bg-control-focus:var(--bg-control-dialog)] [--bg-control-hover:var(--bg-control-dialog-hover)] [--shadow-control:none]"
        >
          <div
            className={cn(
              'space-y-4 bg-[var(--bg-inset)] p-4 shadow-[var(--right-sheet-card-shadow)]',
              coPhanMoRongGmail ? 'rounded-t-[18px] rounded-b-[4px]' : 'rounded-[18px]',
            )}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3
                id={`${formId}-gmail-title`}
                className="text-[14px] font-semibold tracking-[-0.015em] text-[var(--text-primary)]"
              >
                Tài khoản Gmail
              </h3>
              {coQuyenCauHinh ? (
                <div className="flex items-center gap-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    aria-expanded={hienGuiThu}
                    onClick={moGuiThu}
                    className={cn(
                      'min-h-[32px] md:min-h-[30px] px-2.5 text-xs font-semibold',
                      hienGuiThu
                        ? 'bg-[var(--primary-soft)] text-[var(--primary)]'
                        : 'text-[var(--primary)]',
                    )}
                  >
                    Gửi thử
                  </Button>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        type="button"
                        aria-label={hienMayChu ? 'Ẩn cấu hình máy chủ SMTP' : 'Cấu hình máy chủ SMTP'}
                        aria-expanded={hienMayChu}
                        onClick={() => setHienMayChu((v) => !v)}
                        className={tableActionIconClass(
                          'neutral',
                          false,
                          hienMayChu
                            ? 'bg-[var(--primary-soft)] text-[var(--primary)]'
                            : undefined,
                        )}
                      >
                        <SlidersHorizontal
                          filled={hienMayChu}
                          className="h-4 w-4"
                          aria-hidden="true"
                        />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent side="top" sideOffset={6} size="sm">
                      <span className="truncate">Máy chủ SMTP</span>
                    </TooltipContent>
                  </Tooltip>
                </div>
              ) : null}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <FormField
                nhan="Email gửi"
                htmlFor={`${formId}-user`}
                loi={loi.smtpUser}
                loiId={`${formId}-user-err`}
              >
                <Input
                  ref={userRef}
                  id={`${formId}-user`}
                  disabled={!coQuyenCauHinh}
                  type="email"
                  autoComplete="off"
                  placeholder="thongbao@gmail.com"
                  value={smtpUser}
                  aria-invalid={Boolean(loi.smtpUser) || undefined}
                  aria-describedby={loi.smtpUser ? `${formId}-user-err` : undefined}
                  onChange={(e) => {
                    setSmtpUser(e.target.value);
                    if (loi.smtpUser) setLoi((p) => ({ ...p, smtpUser: undefined }));
                    if (ketQuaKiemTra) setKetQuaKiemTra(null);
                  }}
                />
              </FormField>

              <FormField nhan="Tên hiển thị" htmlFor={`${formId}-from`}>
                <Input
                  id={`${formId}-from`}
                  disabled={!coQuyenCauHinh}
                  autoComplete="off"
                  placeholder="Phòng CNTT Bệnh viện"
                  value={fromName}
                  onChange={(e) => setFromName(e.target.value)}
                />
              </FormField>
            </div>

            <FormField
              nhan="Mật khẩu ứng dụng"
              htmlFor={`${formId}-pass`}
              loi={loi.appPassword}
              loiId={`${formId}-pass-err`}
            >
              <div className="relative">
                <Input
                  ref={passRef}
                  id={`${formId}-pass`}
                  disabled={!coQuyenCauHinh}
                  type={hienMatKhau ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder={
                    coTheGiuMatKhauCu
                      ? 'Đã lưu — nhập mới để thay đổi'
                      : 'Nhập 16 ký tự App Password'
                  }
                  value={appPassword}
                  aria-invalid={Boolean(loi.appPassword) || undefined}
                  aria-describedby={loi.appPassword ? `${formId}-pass-err` : undefined}
                  className="pr-10"
                  onChange={(e) => {
                    setAppPassword(e.target.value);
                    if (loi.appPassword) setLoi((p) => ({ ...p, appPassword: undefined }));
                    if (ketQuaKiemTra) setKetQuaKiemTra(null);
                  }}
                />
                <button
                  type="button"
                  disabled={!coQuyenCauHinh}
                  onClick={() => setHienMatKhau((v) => !v)}
                  aria-label={hienMatKhau ? 'Ẩn mật khẩu ứng dụng' : 'Hiện mật khẩu ứng dụng'}
                  className="absolute right-1.5 top-1/2 inline-flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-[var(--text-primary)] opacity-65 transition-opacity [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] disabled:pointer-events-none disabled:opacity-35"
                >
                  {hienMatKhau ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </FormField>
          </div>

          {hienMayChu ? (
            <div
              className={cn(
                'space-y-3 bg-[var(--bg-inset)] p-4 shadow-[var(--right-sheet-card-shadow)]',
                hienKhoiGuiThu ? 'rounded-[4px]' : 'rounded-t-[4px] rounded-b-[18px]',
              )}
            >
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_104px]">
                <FormField
                  nhan="Máy chủ SMTP"
                  htmlFor={`${formId}-host`}
                  loi={loi.smtpHost}
                  loiId={`${formId}-host-err`}
                >
                  <Input
                    ref={hostRef}
                    id={`${formId}-host`}
                    disabled={!coQuyenCauHinh}
                    autoComplete="off"
                    placeholder="smtp.gmail.com"
                    value={smtpHost}
                    aria-invalid={Boolean(loi.smtpHost) || undefined}
                    aria-describedby={loi.smtpHost ? `${formId}-host-err` : undefined}
                    onChange={(e) => {
                      setSmtpHost(e.target.value);
                      if (loi.smtpHost) setLoi((p) => ({ ...p, smtpHost: undefined }));
                      if (ketQuaKiemTra) setKetQuaKiemTra(null);
                    }}
                  />
                </FormField>

                <FormField
                  nhan="Cổng"
                  htmlFor={`${formId}-port`}
                  loi={loi.smtpPort}
                  loiId={`${formId}-port-err`}
                >
                  <Input
                    ref={portRef}
                    id={`${formId}-port`}
                    disabled={!coQuyenCauHinh}
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    placeholder="465"
                    value={smtpPort}
                    aria-invalid={Boolean(loi.smtpPort) || undefined}
                    aria-describedby={loi.smtpPort ? `${formId}-port-err` : undefined}
                    onChange={(e) => {
                      const clean = e.target.value.replace(/\D/g, '').slice(0, 5);
                      setSmtpPort(clean);
                      if (clean === '465') setSmtpSecure(true);
                      if (clean === '587') setSmtpSecure(false);
                      if (loi.smtpPort) setLoi((p) => ({ ...p, smtpPort: undefined }));
                      if (ketQuaKiemTra) setKetQuaKiemTra(null);
                    }}
                  />
                </FormField>
              </div>

              <label className="inline-flex cursor-pointer select-none items-center gap-2 text-[13px] text-[var(--text-primary)]">
                <Checkbox
                  checked={smtpSecure}
                  disabled={!coQuyenCauHinh}
                  onCheckedChange={(v) => {
                    setSmtpSecure(Boolean(v));
                    if (ketQuaKiemTra) setKetQuaKiemTra(null);
                  }}
                />
                <span>Kết nối SSL/TLS trực tiếp</span>
              </label>
            </div>
          ) : null}

          {hienKhoiGuiThu ? (
            <div className="space-y-2.5 rounded-t-[4px] rounded-b-[18px] bg-[var(--bg-inset)] p-4 shadow-[var(--right-sheet-card-shadow)]">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor={`${formId}-test-email`}
                    className="mac-field-label block text-xs font-semibold text-[var(--text-primary)]"
                  >
                    Email nhận thử
                  </label>
                  <TableActionIconButton
                    tooltip="Đóng gửi thử"
                    onClick={moGuiThu}
                    className="h-7 w-7 md:h-7 md:w-7"
                    icon={<X className="h-3.5 w-3.5" aria-hidden="true" />}
                  />
                </div>

                <div className="relative">
                  <Input
                    ref={testEmailRef}
                    id={`${formId}-test-email`}
                    data-pill="true"
                    type="email"
                    autoComplete="off"
                    placeholder="Nhập email nhận thử..."
                    value={emailNhanThu}
                    aria-invalid={Boolean(loi.emailNhanThu) || undefined}
                    aria-describedby={loi.emailNhanThu ? `${formId}-test-email-err` : undefined}
                    className="rounded-[var(--radius-pill)] pr-[62px]"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        void xuLyKiemTraSmtp();
                      }
                    }}
                    onChange={(e) => {
                      setEmailNhanThu(e.target.value);
                      if (loi.emailNhanThu) setLoi((p) => ({ ...p, emailNhanThu: undefined }));
                    }}
                  />
                  <div
                    aria-hidden={!coEmailNhanThu || undefined}
                    className={cn(
                      'absolute right-[5px] top-1/2 -translate-y-1/2 transition-[transform,opacity] duration-[var(--duration-panel)] ease-[var(--ease-spring-snappy)] motion-reduce:transition-opacity motion-reduce:duration-[var(--duration-reduced)]',
                      coEmailNhanThu
                        ? 'scale-100 translate-x-0 opacity-100'
                        : 'pointer-events-none scale-[0.72] translate-x-2 opacity-0 motion-reduce:scale-100 motion-reduce:translate-x-0',
                    )}
                  >
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          type="button"
                          variant="outline"
                          size="icon"
                          tabIndex={coEmailNhanThu ? 0 : -1}
                          aria-label="Gửi email thử"
                          onClick={() => void xuLyKiemTraSmtp()}
                          disabled={dangBan || !coEmailNhanThu}
                          dangTai={dangKiemTraSmtp}
                          className="h-[36px] min-h-0 w-[48px] rounded-full px-0 md:h-[34px] md:min-h-0"
                        >
                          <Send filled className="h-4 w-4" aria-hidden="true" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent side="top" sideOffset={6} size="sm">
                        <span className="truncate">Gửi email thử</span>
                      </TooltipContent>
                    </Tooltip>
                  </div>
                </div>

                {loi.emailNhanThu ? (
                  <p
                    id={`${formId}-test-email-err`}
                    role="alert"
                    aria-live="polite"
                    className="pt-1 text-xs font-medium leading-4 text-[var(--error)]"
                  >
                    {loi.emailNhanThu}
                  </p>
                ) : null}
              </div>

              {ketQuaKiemTra ? (
                <div
                  role="status"
                  aria-live="polite"
                  className={cn(
                    'flex items-start gap-2.5 rounded-[var(--radius-field)] px-3.5 py-2.5 text-[13px] leading-snug',
                    ketQuaKiemTra.thanhCong
                      ? 'bg-[var(--success-soft)] text-[var(--success)]'
                      : 'bg-[var(--error-soft)] text-[var(--error)]',
                  )}
                >
                  {ketQuaKiemTra.thanhCong ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  ) : (
                    <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  )}
                  <p className="min-w-0 font-medium">{ketQuaKiemTra.thongDiep}</p>
                </div>
              ) : null}
            </div>
          ) : null}
        </section>

        {/* Phần 2: Lịch nhắc tự động */}
        <FormSection
          tieuDe="Lịch nhắc tự động"
          hanhDong={
            <MacSwitch
              checked={batTuDong}
              disabled={!coQuyenCauHinh}
              onCheckedChange={(next) => {
                if (!next && batTuDong) {
                  setXacNhanTatTuDong(true);
                  return;
                }
                setBatTuDong(next);
              }}
              ariaLabel="Bật tắt tự động gửi nhắc hạn qua Gmail"
            />
          }
        >
          <div
            className={cn(
              'grid grid-cols-1 gap-3',
              batTuDong && 'sm:grid-cols-[minmax(0,1fr)_140px]',
            )}
          >
            <FormField
              nhan="Email nhận mặc định"
              htmlFor={`${formId}-email`}
              loi={loi.emailMacDinh}
              loiId={`${formId}-email-err`}
            >
              <Input
                ref={emailMacDinhRef}
                id={`${formId}-email`}
                disabled={!coQuyenCauHinh}
                value={emailRaw}
                placeholder="email1@donvi.vn, email2@donvi.vn"
                aria-invalid={Boolean(loi.emailMacDinh) || undefined}
                aria-describedby={loi.emailMacDinh ? `${formId}-email-err` : undefined}
                onChange={(e) => {
                  setEmailRaw(e.target.value);
                  if (loi.emailMacDinh) setLoi((p) => ({ ...p, emailMacDinh: undefined }));
                }}
              />
            </FormField>

            {batTuDong ? (
              <FormField
                nhan="Giờ gửi"
                htmlFor={`${formId}-gio`}
                loi={loi.gioGui}
                loiId={`${formId}-gio-err`}
              >
                <Input
                  ref={gioRef}
                  id={`${formId}-gio`}
                  type="time"
                  disabled={!coQuyenCauHinh}
                  value={gioGui}
                  aria-invalid={Boolean(loi.gioGui) || undefined}
                  aria-describedby={loi.gioGui ? `${formId}-gio-err` : undefined}
                  onChange={(e) => {
                    setGioGui(e.target.value);
                    if (loi.gioGui) setLoi((p) => ({ ...p, gioGui: undefined }));
                  }}
                />
              </FormField>
            ) : null}
          </div>
        </FormSection>

        {/* Phần 3: Mốc cảnh báo (dạng nhóm thẻ tách có khoảng hở) */}
        <section
          aria-labelledby={`${formId}-moc-title`}
          className="space-y-[3px] [--bg-control:var(--bg-control-dialog)] [--bg-control-focus:var(--bg-control-dialog)] [--bg-control-hover:var(--bg-control-dialog-hover)] [--shadow-control:none]"
        >
          <div
            className={cn(
              'bg-[var(--bg-inset)] px-4 py-2.5 shadow-[var(--right-sheet-card-shadow)]',
              mocList.length > 0 ? 'rounded-t-[18px] rounded-b-[4px]' : 'rounded-[18px]',
            )}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3
                id={`${formId}-moc-title`}
                className="text-[14px] font-semibold tracking-[-0.015em] text-[var(--text-primary)]"
              >
                Mốc cảnh báo
              </h3>
              {coQuyenCauHinh ? (
                <div className="flex items-center gap-0.5">
                  {dangDungMocMacDinh ? (
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <span className="inline-flex">
                          <button
                            type="button"
                            disabled
                            aria-label="Đang dùng 5 mốc cảnh báo mặc định"
                            className={tableActionIconClass('neutral', true)}
                          >
                            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </span>
                      </TooltipTrigger>
                      <TooltipContent side="top" sideOffset={6} size="sm">
                        <span className="truncate">Đang dùng 5 mốc mặc định</span>
                      </TooltipContent>
                    </Tooltip>
                  ) : (
                    <TableActionIconButton
                      tooltip="Khôi phục 5 mốc mặc định"
                      nhan="Khôi phục 5 mốc cảnh báo mặc định"
                      onClick={() => setXacNhanKhoiPhucMoc(true)}
                      className="text-[var(--primary)]"
                      icon={<RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />}
                    />
                  )}
                  <TableActionIconButton
                    tooltip="Thêm mốc cảnh báo"
                    onClick={themMocMoi}
                    icon={<Plus className="h-4 w-4" aria-hidden="true" />}
                  />
                </div>
              ) : null}
            </div>

            {loi.moc ? (
              <p role="alert" className="mt-2 text-xs font-medium text-[var(--error)]">
                {loi.moc}
              </p>
            ) : null}
          </div>

          {mocList.map((moc, idx) => {
            const dangSua = dangSuaMocId === moc.id;
            const laCuoi = idx === mocList.length - 1;
            return (
              <div
                key={moc.id}
                className={cn(
                  'bg-[var(--bg-inset)] px-4 py-2.5 shadow-[var(--right-sheet-card-shadow)]',
                  laCuoi ? 'rounded-t-[4px] rounded-b-[18px]' : 'rounded-[4px]',
                )}
              >
                <div className="flex min-h-[36px] items-center justify-between gap-2">
                  <div className="flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1">
                    <TonePillBadge nhan={moc.nhan || 'Chưa đặt tên'} tone={moc.tone} />
                    <span className="shrink-0 text-xs font-medium tabular-nums text-[var(--text-primary)] opacity-65">
                      {moc.soNgayToiDa === 0
                        ? '0 ngày'
                        : `≤ ${dinhDangSo(moc.soNgayToiDa)} ngày`}
                    </span>
                  </div>

                  <div className="flex shrink-0 items-center gap-0.5">
                    {coQuyenCauHinh ? (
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
                            <Bell
                              filled={moc.guiGmail}
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                          </button>
                        </TooltipTrigger>
                        <TooltipContent side="top" sideOffset={6} size="sm">
                          <span className="truncate">
                            {moc.guiGmail ? 'Gửi Gmail: Bật' : 'Gửi Gmail: Tắt'}
                          </span>
                        </TooltipContent>
                      </Tooltip>
                    ) : moc.guiGmail ? (
                      <span
                        aria-label="Có gửi nhắc qua Gmail"
                        className="inline-flex h-8 w-8 items-center justify-center text-[var(--primary)]"
                      >
                        <Bell filled className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                    ) : null}

                    {coQuyenCauHinh ? (
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <button
                            type="button"
                            aria-expanded={dangSua}
                            aria-label={
                              dangSua
                                ? `Thu gọn mốc ${moc.nhan}`
                                : `Chỉnh sửa mốc ${moc.nhan}`
                            }
                            onClick={() =>
                              setDangSuaMocId((cur) => (cur === moc.id ? null : moc.id))
                            }
                            className={tableActionIconClass(
                              'neutral',
                              false,
                              dangSua
                                ? 'bg-[var(--primary-soft)] text-[var(--primary)]'
                                : undefined,
                            )}
                          >
                            <Edit className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </TooltipTrigger>
                        <TooltipContent side="top" sideOffset={6} size="sm">
                          <span className="truncate">{dangSua ? 'Thu gọn' : 'Chỉnh sửa'}</span>
                        </TooltipContent>
                      </Tooltip>
                    ) : null}

                    {coQuyenCauHinh && mocList.length > 1 ? (
                      <TableActionIconButton
                        tooltip="Xóa mốc"
                        nhan={`Xóa mốc ${moc.nhan || 'chưa đặt tên'}`}
                        tone="danger"
                        onClick={() => setMocCanXoa(moc)}
                        icon={<Trash2 className="h-3.5 w-3.5" aria-hidden="true" />}
                      />
                    ) : null}
                  </div>
                </div>

                {coQuyenCauHinh && dangSua ? (
                  <div className="mt-2.5 grid grid-cols-1 gap-2.5 pb-1 sm:grid-cols-[88px_minmax(0,1fr)_156px]">
                    <FormField nhan="Số ngày (≤)">
                      <Input
                        type="number"
                        min={0}
                        max={3650}
                        value={String(moc.soNgayToiDa)}
                        onChange={(e) =>
                          capNhatMoc(moc.id, {
                            soNgayToiDa: Math.max(0, Number(e.target.value) || 0),
                          })
                        }
                      />
                    </FormField>
                    <FormField nhan="Tên mức">
                      <Input
                        value={moc.nhan}
                        placeholder="VD: Sắp đến hạn"
                        onChange={(e) => capNhatMoc(moc.id, { nhan: e.target.value })}
                      />
                    </FormField>
                    <FormField nhan="Màu">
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
                ) : null}
              </div>
            );
          })}
        </section>
      </div>

      <DialogScrollEdge viTri="bottom" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 px-3.5 pb-3.5 pt-4 sm:px-4">
        <FormActions className="pointer-events-auto gap-2 pt-0">
          {coQuyenCauHinh ? (
            <>
              <Button
                type="button"
                variant="outline"
                onClick={onDong}
                disabled={dangBan}
                className="min-w-[80px] font-semibold"
              >
                Hủy
              </Button>
              <Button
                type="submit"
                variant="primary"
                disabled={dangKiemTraSmtp}
                dangTai={dangBan}
                className="min-w-[132px] font-semibold"
              >
                Lưu cấu hình
              </Button>
            </>
          ) : (
            <Button type="button" variant="outline" onClick={onDong} className="min-w-[96px] font-semibold">
              Đóng
            </Button>
          )}
        </FormActions>
      </div>
    </form>

      <ConfirmDestructiveDialog
        open={Boolean(mocCanXoa)}
        onOpenChange={(next) => {
          if (!next) setMocCanXoa(null);
        }}
        tieuDe={
          mocCanXoa
            ? `Xóa mốc cảnh báo "${mocCanXoa.nhan.trim() || 'Chưa đặt tên'}"?`
            : 'Xóa mốc cảnh báo?'
        }
        moTa={
          mocCanXoa
            ? `Mốc "${mocCanXoa.nhan.trim() || 'Chưa đặt tên'}" (${mocCanXoa.soNgayToiDa === 0 ? '0 ngày' : `≤ ${dinhDangSo(mocCanXoa.soNgayToiDa)} ngày`}) sẽ bị gỡ khỏi danh sách nhắc hạn. Thay đổi có hiệu lực sau khi bấm Lưu cấu hình.`
            : ''
        }
        nhanXacNhan="Xóa mốc"
        bienThe="destructive"
        onConfirm={() => {
          if (!mocCanXoa) return;
          xoaMoc(mocCanXoa.id);
          setMocCanXoa(null);
        }}
      />

      <ConfirmDestructiveDialog
        open={xacNhanKhoiPhucMoc}
        onOpenChange={setXacNhanKhoiPhucMoc}
        tieuDe="Khôi phục 5 mốc cảnh báo mặc định?"
        moTa="Khôi phục đầy đủ 5 mốc chuẩn (30, 15, 7, 3 và 0 ngày) và thay thế danh sách mốc đang chỉnh sửa. Bấm Lưu cấu hình sau đó để áp dụng."
        nhanXacNhan="Khôi phục"
        bienThe="primary"
        onConfirm={() => {
          khoiPhucMocMacDinh();
          setXacNhanKhoiPhucMoc(false);
        }}
      />

      <ConfirmDestructiveDialog
        open={xacNhanTatTuDong}
        onOpenChange={setXacNhanTatTuDong}
        tieuDe="Tắt lịch gửi Gmail tự động?"
        moTa="Hệ thống sẽ ngừng tự động gửi email nhắc hạn hàng ngày sau khi bạn bấm Lưu cấu hình."
        nhanXacNhan="Tắt tự động"
        bienThe="destructive"
        onConfirm={() => {
          setBatTuDong(false);
          setXacNhanTatTuDong(false);
        }}
      />
    </>
  );
}

export function CauHinhNhacHanDialog({
  open,
  onOpenChange,
  cauHinh,
  trangThaiSmtp,
  coQuyenCauHinh,
  dangLuu = false,
  dangKiemTraSmtp = false,
  loiServer,
  onLuuCauHinh,
  onLuuSmtp,
  onKiemTraSmtp,
}: CauHinhNhacHanDialogProps) {
  const sessionKey = useDialogSessionKey(
    open,
    `cau-hinh-nhac-han-${trangThaiSmtp.capNhatLuc ?? 'init'}`,
  );

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (dangLuu || dangKiemTraSmtp) return;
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
          <DialogTitle className="truncate pr-12">Cấu hình nhắc hạn &amp; Gmail</DialogTitle>
          <DialogDescription className="sr-only">
            Thiết lập kết nối SMTP Gmail, lịch gửi tự động và các mốc cảnh báo thời hạn dịch vụ
          </DialogDescription>
        </DialogHeader>
        <CauHinhNhacHanNoiDung
          key={sessionKey}
          cauHinh={cauHinh}
          trangThaiSmtp={trangThaiSmtp}
          coQuyenCauHinh={coQuyenCauHinh}
          dangLuu={dangLuu}
          dangKiemTraSmtp={dangKiemTraSmtp}
          loiServer={loiServer}
          onDong={() => onOpenChange(false)}
          onLuuCauHinh={onLuuCauHinh}
          onLuuSmtp={onLuuSmtp}
          onKiemTraSmtp={onKiemTraSmtp}
        />
      </DialogContent>
    </Dialog>
  );
}

/* ============================================================================
 * 2. Hộp thoại thêm / sửa dịch vụ Đơn vị & Hệ thống
 * ============================================================================ */

export interface DichVuHeThongDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  chinhSua: DichVuHeThong | null;
  danhMucDichVu: ReadonlyArray<DinhNghiaDichVu>;
  khoaPhongList: ReadonlyArray<KhoaPhongNode>;
  hopDongList: ReadonlyArray<HopDongDichVu>;
  ngayHienTaiIso: string;
  dangLuu?: boolean;
  loiServer?: string | null;
  onLuu: (payload: {
    id?: string;
    body: TaoDichVuHeThongDto | CapNhatDichVuHeThongDto;
  }) => Promise<void> | void;
}

interface LoiDichVuHeThong {
  tenDoiTuong?: string;
  thongTinQuanLy?: string;
  ngayHetHan?: string;
  email?: string;
  truong: Record<string, string>;
}

function DichVuHeThongFormNoiDung({
  chinhSua,
  danhMucDichVu,
  khoaPhongList,
  hopDongList,
  ngayHienTaiIso,
  dangLuu = false,
  loiServer,
  onDong,
  onLuu,
}: {
  chinhSua: DichVuHeThong | null;
  danhMucDichVu: ReadonlyArray<DinhNghiaDichVu>;
  khoaPhongList: ReadonlyArray<KhoaPhongNode>;
  hopDongList: ReadonlyArray<HopDongDichVu>;
  ngayHienTaiIso: string;
  dangLuu?: boolean;
  loiServer?: string | null;
  onDong: () => void;
  onLuu: (payload: {
    id?: string;
    body: TaoDichVuHeThongDto | CapNhatDichVuHeThongDto;
  }) => Promise<void> | void;
}) {
  const formId = useId();
  const danhMucActive = useMemo(
    () =>
      danhMucDichVu.filter(
        (d) => d.dangSuDung || (chinhSua && (d.id === chinhSua.danhMucDichVuId || d.id === chinhSua.dichVuId)),
      ),
    [danhMucDichVu, chinhSua],
  );

  const defaultDanhMucId =
    chinhSua?.danhMucDichVuId ??
    chinhSua?.dichVuId ??
    danhMucActive.find((d) => d.phamVi === 'DON_VI_HE_THONG')?.id ??
    danhMucActive[0]?.id ??
    '';

  const [danhMucId, setDanhMucId] = useState(defaultDanhMucId);
  const dinhNghia = useMemo(
    () => danhMucDichVu.find((d) => d.id === danhMucId),
    [danhMucDichVu, danhMucId],
  );

  const khoaPhongSapXep = useMemo(
    () => [...khoaPhongList].sort((a, b) => a.tenKhoaPhong.localeCompare(b.tenKhoaPhong, 'vi')),
    [khoaPhongList],
  );

  const initialDonViValue = useMemo(() => {
    if (!chinhSua) return TOAN_BENH_VIEN_VALUE;
    if (chinhSua.khoaPhongId && khoaPhongList.some((kp) => kp.id === chinhSua.khoaPhongId)) {
      return chinhSua.khoaPhongId;
    }
    if (chinhSua.donViSuDung === 'Toàn bệnh viện') return TOAN_BENH_VIEN_VALUE;
    const matchedByName = khoaPhongList.find(
      (kp) => boDauTiengViet(kp.tenKhoaPhong) === boDauTiengViet(chinhSua.donViSuDung),
    );
    if (matchedByName) return matchedByName.id;
    return `legacy:${chinhSua.donViSuDung}`;
  }, [chinhSua, khoaPhongList]);

  const tuyChonDonVi = useMemo(() => {
    const opts: Array<{ value: string; label: string }> = [
      { value: TOAN_BENH_VIEN_VALUE, label: 'Toàn bệnh viện' },
      ...khoaPhongSapXep.map((kp) => ({ value: kp.id, label: kp.tenKhoaPhong })),
    ];
    if (initialDonViValue.startsWith('legacy:')) {
      const label = initialDonViValue.slice('legacy:'.length);
      opts.push({ value: initialDonViValue, label });
    }
    return opts;
  }, [khoaPhongSapXep, initialDonViValue]);

  const [tenDoiTuong, setTenDoiTuong] = useState(chinhSua?.tenDoiTuong ?? '');
  const [donViValue, setDonViValue] = useState(initialDonViValue);
  const [thongTinQuanLy, setThongTinQuanLy] = useState(chinhSua?.thongTinQuanLy ?? '');
  const [ngayBatDau, setNgayBatDau] = useState(chinhSua?.ngayBatDau ?? ngayHienTaiIso);
  const [ngayHetHan, setNgayHetHan] = useState(
    chinhSua?.ngayHetHan ?? congNamIso(ngayHienTaiIso, 1),
  );
  const [hopDongId, setHopDongId] = useState(chinhSua?.hopDongId ?? '');
  const [nguoiPhuTrach, setNguoiPhuTrach] = useState(
    chinhSua?.nguoiPhuTrach ?? dinhNghia?.nguoiPhuTrachMacDinh ?? '',
  );
  const [emailRaw, setEmailRaw] = useState(
    chinhSua?.emailThongBao.join(', ') ?? dinhNghia?.emailThongBaoMacDinh?.join(', ') ?? '',
  );
  const [giaTriTruong, setGiaTriTruong] = useState<Record<string, string>>(
    chinhSua?.giaTriTruong ?? {},
  );
  const [ghiChu, setGhiChu] = useState(chinhSua?.ghiChu ?? '');
  const [loi, setLoi] = useState<LoiDichVuHeThong>({ truong: {} });
  const [loiChung, setLoiChung] = useState<string | null>(null);
  const [dangGuiNoiBo, setDangGuiNoiBo] = useState(false);

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const tenRef = useRef<HTMLInputElement | null>(null);
  const thongTinRef = useRef<HTMLInputElement | null>(null);
  const hanRef = useRef<HTMLButtonElement | null>(null);
  const emailRef = useRef<HTMLInputElement | null>(null);

  const cuonLenDauLoi = () => {
    scrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    if (loiServer) {
      scrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [loiServer]);

  const xuLySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (dangLuu || dangGuiNoiBo) return;
    setLoiChung(null);

    const nextLoi: LoiDichVuHeThong = { truong: {} };
    if (tenDoiTuong.trim().length < 2) {
      nextLoi.tenDoiTuong = 'Vui lòng nhập tên hệ thống hoặc đối tượng áp dụng (tối thiểu 2 ký tự).';
    }
    if (!thongTinQuanLy.trim()) {
      nextLoi.thongTinQuanLy = `Vui lòng nhập ${(dinhNghia?.nhanThongTinChinh ?? 'thông tin quản lý').toLowerCase()}.`;
    }
    if (dinhNghia) {
      for (const tr of dinhNghia.truongThongTin) {
        if (tr.batBuoc && !(giaTriTruong[tr.maTruong] ?? '').trim()) {
          nextLoi.truong[tr.maTruong] = `Vui lòng nhập ${tr.nhan.toLowerCase()}.`;
        }
      }
    }
    if (ngayBatDau && ngayHetHan && ngayHetHan < ngayBatDau) {
      nextLoi.ngayHetHan = 'Ngày hết hạn phải sau hoặc bằng ngày bắt đầu.';
    }
    const emailList = parseDanhSachEmail(emailRaw);
    const emailSai = timEmailKhongHopLe(emailList);
    if (emailSai.length > 0) {
      nextLoi.email = `Email không hợp lệ: ${emailSai.join(', ')}.`;
    }

    setLoi(nextLoi);
    if (nextLoi.tenDoiTuong) {
      tenRef.current?.focus();
      return;
    }
    if (nextLoi.thongTinQuanLy) {
      thongTinRef.current?.focus();
      return;
    }
    if (Object.keys(nextLoi.truong).length > 0) {
      const firstKey = Object.keys(nextLoi.truong)[0];
      if (firstKey) {
        document.getElementById(`${formId}-tr-${firstKey}`)?.focus();
      }
      return;
    }
    if (nextLoi.ngayHetHan) {
      hanRef.current?.focus();
      return;
    }
    if (nextLoi.email) {
      emailRef.current?.focus();
      return;
    }

    let khoaPhongId: string | null = null;
    let donViSuDung = 'Toàn bệnh viện';
    if (donViValue !== TOAN_BENH_VIEN_VALUE) {
      if (donViValue.startsWith('legacy:')) {
        donViSuDung = donViValue.slice('legacy:'.length);
      } else {
        const kp = khoaPhongList.find((item) => item.id === donViValue);
        if (kp) {
          khoaPhongId = kp.id;
          donViSuDung = kp.tenKhoaPhong;
        }
      }
    }

    const body: TaoDichVuHeThongDto = {
      danhMucDichVuId: danhMucId,
      khoaPhongId,
      donViSuDung,
      tenDoiTuong: tenDoiTuong.trim(),
      thongTinQuanLy: thongTinQuanLy.trim(),
      daKichHoat: true,
      ngayBatDau: ngayBatDau || null,
      ngayHetHan: ngayHetHan || null,
      hopDongId: hopDongId || null,
      nguoiPhuTrach: nguoiPhuTrach.trim() || undefined,
      emailThongBao: emailList,
      giaTriTruong,
      ghiChu: ghiChu.trim() || null,
    };

    setDangGuiNoiBo(true);
    try {
      await onLuu({ id: chinhSua?.id, body });
      onDong();
    } catch (err) {
      setLoiChung(layThongDiepLoiApi(err, 'Không thể lưu dịch vụ hệ thống.'));
      cuonLenDauLoi();
    } finally {
      setDangGuiNoiBo(false);
    }
  };

  const dangBan = dangLuu || dangGuiNoiBo;

  return (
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

        <FormSection tieuDe="Thông tin dịch vụ đơn vị / hệ thống" batBuoc>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <FormField nhan="Loại dịch vụ">
              <MacSelect
                value={danhMucId}
                className="w-full"
                onChange={(nextId) => {
                  setDanhMucId(nextId);
                  setLoi((p) => ({ ...p, truong: {} }));
                  const nextDm = danhMucDichVu.find((d) => d.id === nextId);
                  if (!chinhSua && nextDm) {
                    if (nextDm.nguoiPhuTrachMacDinh) setNguoiPhuTrach(nextDm.nguoiPhuTrachMacDinh);
                    if (nextDm.emailThongBaoMacDinh.length > 0) {
                      setEmailRaw(nextDm.emailThongBaoMacDinh.join(', '));
                    }
                  }
                }}
                options={danhMucActive.map((d) => ({
                  value: d.id,
                  label: d.tenDichVu,
                }))}
                ariaLabel="Chọn loại dịch vụ"
              />
            </FormField>

            <FormField nhan="Đơn vị sử dụng">
              <MacSelect
                value={donViValue}
                className="w-full"
                onChange={setDonViValue}
                options={tuyChonDonVi}
                ariaLabel="Chọn đơn vị sử dụng"
              />
            </FormField>
          </div>

          <FormField
            nhan="Tên hệ thống / Đối tượng áp dụng"
            batBuoc
            htmlFor={`${formId}-ten`}
            loi={loi.tenDoiTuong}
            loiId={`${formId}-ten-loi`}
          >
            <Input
              ref={tenRef}
              id={`${formId}-ten`}
              value={tenDoiTuong}
              placeholder="VD: Cổng thông tin bệnh viện, Diệt virus toàn viện"
              aria-invalid={Boolean(loi.tenDoiTuong) || undefined}
              aria-describedby={loi.tenDoiTuong ? `${formId}-ten-loi` : undefined}
              onChange={(e) => {
                setTenDoiTuong(e.target.value);
                if (loi.tenDoiTuong) setLoi((p) => ({ ...p, tenDoiTuong: undefined }));
              }}
            />
          </FormField>

          <FormField
            nhan={dinhNghia?.nhanThongTinChinh ?? 'Thông tin quản lý'}
            batBuoc
            htmlFor={`${formId}-thong-tin`}
            loi={loi.thongTinQuanLy}
            loiId={`${formId}-thong-tin-loi`}
          >
            <Input
              ref={thongTinRef}
              id={`${formId}-thong-tin`}
              value={thongTinQuanLy}
              placeholder={dinhNghia?.placeholderThongTinChinh || 'Nhập mã bản quyền, tên miền hoặc định danh...'}
              aria-invalid={Boolean(loi.thongTinQuanLy) || undefined}
              aria-describedby={loi.thongTinQuanLy ? `${formId}-thong-tin-loi` : undefined}
              onChange={(e) => {
                setThongTinQuanLy(e.target.value);
                if (loi.thongTinQuanLy) setLoi((p) => ({ ...p, thongTinQuanLy: undefined }));
              }}
            />
          </FormField>

          {dinhNghia && dinhNghia.truongThongTin.length > 0 ? (
            <div
              className={cn(
                'grid grid-cols-1 gap-3',
                dinhNghia.truongThongTin.length > 1 && 'sm:grid-cols-2',
              )}
            >
              {dinhNghia.truongThongTin.map((tr, idx) => {
                const laTruongLeCuoi =
                  dinhNghia.truongThongTin.length > 1 &&
                  dinhNghia.truongThongTin.length % 2 === 1 &&
                  idx === dinhNghia.truongThongTin.length - 1;
                const loiTruong = loi.truong[tr.maTruong];
                const fieldInputId = `${formId}-tr-${tr.maTruong}`;
                const loiTruongId = `${formId}-tr-${tr.maTruong}-loi`;
                return (
                  <FormField
                    key={tr.id}
                    nhan={tr.nhan}
                    htmlFor={fieldInputId}
                    batBuoc={tr.batBuoc}
                    loi={loiTruong}
                    loiId={loiTruongId}
                    className={laTruongLeCuoi ? 'sm:col-span-2' : undefined}
                  >
                    {tr.loai === 'select' && tr.tuyChon && tr.tuyChon.length > 0 ? (
                      <MacSelect
                        value={giaTriTruong[tr.maTruong] ?? ''}
                        placeholder={`Chọn ${tr.nhan.toLowerCase()}...`}
                        searchable={false}
                        className="w-full"
                        onChange={(val) => {
                          setGiaTriTruong((prev) => ({ ...prev, [tr.maTruong]: val }));
                          if (loiTruong) {
                            setLoi((p) => {
                              const nextTruong = { ...p.truong };
                              delete nextTruong[tr.maTruong];
                              return { ...p, truong: nextTruong };
                            });
                          }
                        }}
                        options={tr.tuyChon.map((opt) => ({ value: opt, label: opt }))}
                        ariaLabel={tr.nhan}
                      />
                    ) : tr.loai === 'date' ? (
                      <MacDatePicker
                        id={fieldInputId}
                        value={giaTriTruong[tr.maTruong] ?? ''}
                        allowClear
                        ariaLabel={tr.nhan}
                        onChange={(iso) => {
                          setGiaTriTruong((prev) => ({ ...prev, [tr.maTruong]: iso }));
                          if (loiTruong) {
                            setLoi((p) => {
                              const nextTruong = { ...p.truong };
                              delete nextTruong[tr.maTruong];
                              return { ...p, truong: nextTruong };
                            });
                          }
                        }}
                      />
                    ) : (
                      <Input
                        id={fieldInputId}
                        type={
                          tr.loai === 'number'
                            ? 'number'
                            : tr.loai === 'email'
                              ? 'email'
                              : tr.loai === 'url'
                                ? 'url'
                                : 'text'
                        }
                        value={giaTriTruong[tr.maTruong] ?? ''}
                        placeholder={tr.placeholder ?? `Nhập ${tr.nhan.toLowerCase()}...`}
                        aria-invalid={Boolean(loiTruong) || undefined}
                        aria-describedby={loiTruong ? loiTruongId : undefined}
                        onChange={(e) => {
                          setGiaTriTruong((prev) => ({ ...prev, [tr.maTruong]: e.target.value }));
                          if (loiTruong) {
                            setLoi((p) => {
                              const nextTruong = { ...p.truong };
                              delete nextTruong[tr.maTruong];
                              return { ...p, truong: nextTruong };
                            });
                          }
                        }}
                      />
                    )}
                  </FormField>
                );
              })}
            </div>
          ) : null}
        </FormSection>

        <FormSection
          tieuDe="Thời hạn, phụ trách & hợp đồng"
          hanhDong={
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="min-h-[28px] md:min-h-[28px] px-2 text-xs text-[var(--primary)]"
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
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <FormField nhan="Ngày bắt đầu sử dụng" htmlFor={`${formId}-ngay-bd`}>
              <MacDatePicker
                id={`${formId}-ngay-bd`}
                value={ngayBatDau}
                ariaLabel="Chọn ngày bắt đầu sử dụng"
                onChange={(iso) => {
                  setNgayBatDau(iso);
                  if (loi.ngayHetHan && (!ngayHetHan || ngayHetHan >= iso)) {
                    setLoi((p) => ({ ...p, ngayHetHan: undefined }));
                  }
                }}
              />
            </FormField>
            <FormField
              nhan="Ngày hết hạn"
              htmlFor={`${formId}-ngay-hh`}
              loi={loi.ngayHetHan}
              loiId={`${formId}-ngay-hh-loi`}
            >
              <MacDatePicker
                ref={hanRef}
                id={`${formId}-ngay-hh`}
                value={ngayHetHan}
                allowClear
                align="end"
                placeholder="Không thời hạn"
                ariaLabel="Chọn ngày hết hạn"
                aria-invalid={Boolean(loi.ngayHetHan) || undefined}
                aria-describedby={loi.ngayHetHan ? `${formId}-ngay-hh-loi` : undefined}
                onChange={(iso) => {
                  setNgayHetHan(iso);
                  if (loi.ngayHetHan) setLoi((p) => ({ ...p, ngayHetHan: undefined }));
                }}
              />
            </FormField>
          </div>

          <FormField nhan="Hợp đồng liên quan">
            <MacSelect
              value={hopDongId}
              placeholder="Không gắn hợp đồng"
              className="w-full"
              onChange={setHopDongId}
              options={[
                { value: '', label: 'Không gắn hợp đồng' },
                ...hopDongList.map((hd) => ({
                  value: hd.id,
                  label: `${hd.maHopDong} · ${hd.tenHopDong}`,
                })),
              ]}
              ariaLabel="Chọn hợp đồng liên quan"
            />
          </FormField>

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
              nhan="Email nhận nhắc hạn"
              htmlFor={`${formId}-email`}
              loi={loi.email}
              loiId={`${formId}-email-loi`}
            >
              <Input
                ref={emailRef}
                id={`${formId}-email`}
                value={emailRaw}
                placeholder="email@donvi.vn"
                aria-invalid={Boolean(loi.email) || undefined}
                aria-describedby={loi.email ? `${formId}-email-loi` : undefined}
                onChange={(e) => {
                  setEmailRaw(e.target.value);
                  if (loi.email) setLoi((p) => ({ ...p, email: undefined }));
                }}
              />
            </FormField>
          </div>

          <FormField nhan="Ghi chú" htmlFor={`${formId}-ghi-chu`}>
            <Textarea
              id={`${formId}-ghi-chu`}
              rows={2}
              value={ghiChu}
              placeholder="Ghi chú gia hạn hoặc cấu hình..."
              onChange={(e) => setGhiChu(e.target.value)}
            />
          </FormField>
        </FormSection>

        {chinhSua && chinhSua.lichSuGiaHan.length > 0 ? (
          <FormSection tieuDe={`Lịch sử gia hạn (${dinhDangSo(chinhSua.lichSuGiaHan.length)})`}>
            <div className="divide-y divide-[var(--border)] text-xs">
              {chinhSua.lichSuGiaHan.map((ls) => (
                <div
                  key={ls.id}
                  className="flex items-start justify-between gap-2 py-2 first:pt-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <p className="font-medium text-[var(--text-primary)] tabular-nums">
                      {dinhDangNgayIso(ls.hanCu)} → {dinhDangNgayIso(ls.hanMoi)}
                    </p>
                    {ls.ghiChu ? (
                      <p className="mt-0.5 text-[var(--text-primary)] opacity-65">{ls.ghiChu}</p>
                    ) : null}
                  </div>
                  <div className="shrink-0 text-right text-[var(--text-primary)] opacity-60 tabular-nums">
                    <p>{dinhDangNgayIso(ls.ngayGiaHan)}</p>
                    <p>{chuanHoaTenNguoiDung(ls.nguoiThucHien)}</p>
                  </div>
                </div>
              ))}
            </div>
          </FormSection>
        ) : null}
      </div>

      <DialogScrollEdge viTri="bottom" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 px-3.5 pb-3.5 pt-4 sm:px-4">
        <FormActions className="pointer-events-auto gap-2 pt-0">
          <Button
            type="button"
            variant="outline"
            onClick={onDong}
            disabled={dangBan}
            className="min-w-[80px] font-semibold"
          >
            Hủy
          </Button>
          <Button
            type="submit"
            variant="primary"
            dangTai={dangBan}
            className="min-w-[126px] font-semibold"
          >
            {chinhSua ? 'Lưu thay đổi' : 'Thêm dịch vụ'}
          </Button>
        </FormActions>
      </div>
    </form>
  );
}

export function DichVuHeThongDialog({
  open,
  onOpenChange,
  chinhSua,
  danhMucDichVu,
  khoaPhongList,
  hopDongList,
  ngayHienTaiIso,
  dangLuu = false,
  loiServer,
  onLuu,
}: DichVuHeThongDialogProps) {
  const sessionKey = useDialogSessionKey(open, chinhSua?.id ?? 'them-ht');
  const item = useDialogValue(chinhSua, open);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        onOpenAutoFocus={(e) => {
          e.preventDefault();
          (e.currentTarget as HTMLElement).focus();
        }}
        className="flex max-w-[600px] flex-col overflow-hidden p-0"
      >
        <DialogScrollEdge viTri="top" />
        <DialogHeader className="pointer-events-none absolute inset-x-0 top-0 z-20 mb-0 px-4 pb-2 pt-3.5 pr-12 sm:px-4 sm:pt-3.5 sm:pr-12">
          <DialogTitle className="truncate pr-12">
            {item ? `Cập nhật ${item.tenDoiTuong}` : 'Thêm dịch vụ hệ thống'}
          </DialogTitle>
          <DialogDescription className="sr-only">
            Quản lý thời hạn và người phụ trách cho dịch vụ đơn vị hoặc toàn bệnh viện
          </DialogDescription>
        </DialogHeader>
        <DichVuHeThongFormNoiDung
          key={sessionKey}
          chinhSua={item}
          danhMucDichVu={danhMucDichVu}
          khoaPhongList={khoaPhongList}
          hopDongList={hopDongList}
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
 * 3. Bảng chính Quản lý thời hạn & Nhắc hẹn Gmail thật
 * ============================================================================ */

export interface NhacHanGmailPanelProps {
  store: DichVuCnttStoreData;
  khoaPhongList: ReadonlyArray<KhoaPhongNode>;
  ngayHienTaiIso: string;
  coQuyenQuanLy: boolean;
  coQuyenCauHinh: boolean;
  moCauHinh: boolean;
  onMoCauHinhChange: (open: boolean) => void;
  moFormHeThong: boolean;
  onMoFormHeThongChange: (open: boolean) => void;
  dangLuuCauHinh?: boolean;
  dangKiemTraSmtp?: boolean;
  dangLuuHeThong?: boolean;
  dangXoaHeThong?: boolean;
  loiCauHinhServer?: string | null;
  loiHeThongServer?: string | null;
  onLuuCauHinh: (body: CapNhatCauHinhNhacHanDto) => Promise<void> | void;
  onLuuSmtp: (body: CapNhatSmtpDto) => Promise<void> | void;
  onKiemTraSmtp: (body: KiemTraSmtpDto) => Promise<KetQuaKiemTraSmtpDto>;
  onGiaHanNhanh: (item: MucTheoDoiHan) => void;
  onGuiNhacGmail: (item: MucTheoDoiHan) => void;
  onSuaDichVuNhanVien: (nhanVienId: string, dichVuId: string) => void;
  onLuuDichVuHeThong: (payload: {
    id?: string;
    body: TaoDichVuHeThongDto | CapNhatDichVuHeThongDto;
  }) => Promise<void> | void;
  onXoaDichVuHeThong: (id: string) => Promise<void> | void;
  onChonHopDong: (hd: HopDongDichVu) => void;
}

function NutGuiNhacVoiTrangThai({
  item,
  smtpSanSang,
  iconClassName,
  onGui,
}: {
  item: MucTheoDoiHan;
  smtpSanSang: boolean;
  iconClassName: string;
  onGui: () => void;
}) {
  const thieuEmail = item.emailThongBao.length === 0;
  if (!smtpSanSang || thieuEmail) {
    const lyDo = !smtpSanSang
      ? 'Chưa cấu hình SMTP Gmail để gửi nhắc'
      : 'Chưa có email nhận thông báo';
    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <span className="inline-flex">
            <button
              type="button"
              disabled
              aria-label={`${lyDo} (${item.tenDichVu})`}
              className={tableActionIconClass('neutral', true)}
            >
              <Bell className={iconClassName} aria-hidden="true" />
            </button>
          </span>
        </TooltipTrigger>
        <TooltipContent side="top" sideOffset={6} size="sm">
          <span className="truncate">{lyDo}</span>
        </TooltipContent>
      </Tooltip>
    );
  }

  return (
    <TableActionIconButton
      tooltip="Gửi email nhắc gia hạn"
      nhan={`Gửi email nhắc gia hạn ${item.tenDichVu} cho ${item.doiTuong}`}
      icon={<Bell className={iconClassName} aria-hidden="true" />}
      onClick={onGui}
    />
  );
}

export function NhacHanGmailPanel({
  store,
  khoaPhongList,
  ngayHienTaiIso,
  coQuyenQuanLy,
  coQuyenCauHinh,
  moCauHinh,
  onMoCauHinhChange,
  moFormHeThong,
  onMoFormHeThongChange,
  dangLuuCauHinh = false,
  dangKiemTraSmtp = false,
  dangLuuHeThong = false,
  dangXoaHeThong = false,
  loiCauHinhServer,
  loiHeThongServer,
  onLuuCauHinh,
  onLuuSmtp,
  onKiemTraSmtp,
  onGiaHanNhanh,
  onGuiNhacGmail,
  onSuaDichVuNhanVien,
  onLuuDichVuHeThong,
  onXoaDichVuHeThong,
  onChonHopDong,
}: NhacHanGmailPanelProps) {
  const [tuKhoa, setTuKhoa] = useState('');
  const [moGoiYHopDong, setMoGoiYHopDong] = useState(false);
  const [hopDongActiveIdx, setHopDongActiveIdx] = useState(0);
  const hopDongListboxId = useId();
  const [locMocId, setLocMocId] = useState<string>('TAT_CA');
  const [locDichVuId, setLocDichVuId] = useState<string>('TAT_CA');
  const [dangSuaHeThong, setDangSuaHeThong] = useState<DichVuHeThong | null>(null);
  const [mucCanXoa, setMucCanXoa] = useState<MucTheoDoiHan | null>(null);
  const [moLichSuGmail, setMoLichSuGmail] = useState(false);

  const smtpSanSang = store.trangThaiSmtp.sanSangGui;

  const hopDongKhopTimKiem = useMemo(
    () => locHopDongTheoTuKhoa(store.hopDong, tuKhoa),
    [store.hopDong, tuKhoa],
  );

  const danhSachHan = useMemo(
    () => layDanhSachTheoDoiHan(store, ngayHienTaiIso),
    [store, ngayHienTaiIso],
  );

  const tuyChonMoc = useMemo(() => {
    const sapXep = [...store.cauHinhNhacHan.mocCanhBao].sort(
      (a, b) => a.soNgayToiDa - b.soNgayToiDa,
    );
    return [
      { value: 'TAT_CA', label: 'Tất cả mức hạn' },
      { value: 'CAN_NHAC_GMAIL', label: 'Đến mốc nhắc Gmail' },
      ...sapXep.map((m) => ({
        value: m.id,
        label:
          m.soNgayToiDa === 0
            ? 'Đã hết hạn'
            : `${m.nhan} (≤ ${dinhDangSo(m.soNgayToiDa)} ngày)`,
      })),
      { value: 'con-han', label: 'Còn hạn' },
    ];
  }, [store.cauHinhNhacHan.mocCanhBao]);

  const tuyChonDichVu = useMemo(
    () => [
      { value: 'TAT_CA', label: 'Tất cả dịch vụ' },
      ...store.danhMucDichVu
        .filter((d) => d.dangSuDung)
        .map((d) => ({ value: d.id, label: d.tenDichVu })),
    ],
    [store.danhMucDichVu],
  );

  const danhSachLoc = useMemo(() => {
    const q = boDauTiengViet(tuKhoa);
    return danhSachHan.filter((item) => {
      if (locMocId === 'CAN_NHAC_GMAIL' && !item.mucCanhBao.guiGmail) return false;
      if (
        locMocId !== 'TAT_CA' &&
        locMocId !== 'CAN_NHAC_GMAIL' &&
        item.mucCanhBao.mocId !== locMocId
      ) {
        return false;
      }
      if (locDichVuId !== 'TAT_CA' && item.dichVuId !== locDichVuId) return false;
      if (!q) return true;
      return (
        boDauTiengViet(item.tenDichVu).includes(q) ||
        boDauTiengViet(item.doiTuong).includes(q) ||
        boDauTiengViet(item.donVi).includes(q) ||
        boDauTiengViet(item.thongTinQuanLy).includes(q) ||
        boDauTiengViet(item.nguoiPhuTrach).includes(q)
      );
    });
  }, [danhSachHan, locMocId, locDichVuId, tuKhoa]);

  const moSuaMuc = (item: MucTheoDoiHan) => {
    if (item.nguon === 'NHAN_VIEN' && item.nhanVienId) {
      onSuaDichVuNhanVien(item.nhanVienId, item.dichVuId);
      return;
    }
    const ht = store.dichVuHeThong.find((x) => x.id === item.dichVuHeThongId);
    if (ht) {
      setDangSuaHeThong(ht);
      onMoFormHeThongChange(true);
    }
  };

  const coLoc = Boolean(tuKhoa.trim()) || locMocId !== 'TAT_CA' || locDichVuId !== 'TAT_CA';

  const formatEmailHienThi = (emails: ReadonlyArray<string>): string | null => {
    if (emails.length === 0) return null;
    if (emails.length === 1) return emails[0] ?? null;
    return `${emails[0]} (+${dinhDangSo(emails.length - 1)})`;
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3">
      <TableToolbar
        wrap
        search={
          <MacSearchInput
            value={tuKhoa}
            onValueChange={(val) => {
              setTuKhoa(val);
              setHopDongActiveIdx(0);
              setMoGoiYHopDong(val.trim().length > 0);
            }}
            onClear={() => {
              setTuKhoa('');
              setMoGoiYHopDong(false);
            }}
            onFocus={() => {
              if (tuKhoa.trim().length > 0) setMoGoiYHopDong(true);
            }}
            onBlur={() => setMoGoiYHopDong(false)}
            onKeyDown={(e) => {
              if (!moGoiYHopDong || hopDongKhopTimKiem.length === 0) return;
              if (e.key === 'Escape') {
                e.preventDefault();
                setMoGoiYHopDong(false);
              } else if (e.key === 'ArrowDown') {
                e.preventDefault();
                setHopDongActiveIdx((prev) => (prev + 1) % hopDongKhopTimKiem.length);
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setHopDongActiveIdx(
                  (prev) => (prev - 1 + hopDongKhopTimKiem.length) % hopDongKhopTimKiem.length,
                );
              } else if (e.key === 'Enter') {
                const target =
                  hopDongKhopTimKiem[Math.min(hopDongActiveIdx, hopDongKhopTimKiem.length - 1)];
                if (target) {
                  e.preventDefault();
                  setMoGoiYHopDong(false);
                  onChonHopDong(target);
                }
              }
            }}
            placeholder="Tìm dịch vụ, đơn vị, hợp đồng..."
            aria-label="Tìm dịch vụ theo thời hạn hoặc hợp đồng"
          >
            <GoiYHopDongDropdown
              open={moGoiYHopDong}
              tuKhoa={tuKhoa}
              ketQua={hopDongKhopTimKiem}
              activeIdx={hopDongActiveIdx}
              listboxId={hopDongListboxId}
              onHoverIdx={setHopDongActiveIdx}
              onChonHopDong={(hd) => {
                setMoGoiYHopDong(false);
                onChonHopDong(hd);
              }}
            />
          </MacSearchInput>
        }
        filter={
          <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto sm:justify-end">
            {!smtpSanSang ? (
              <div className="inline-flex items-center gap-1.5 rounded-full bg-[var(--warning-soft)] px-2.5 py-1 text-xs font-medium text-[var(--warning)]">
                <span>Chưa cấu hình Gmail</span>
                {coQuyenCauHinh ? (
                  <button
                    type="button"
                    onClick={() => onMoCauHinhChange(true)}
                    className="inline-flex cursor-pointer items-center gap-1 font-semibold underline decoration-current/50 underline-offset-2 hover:decoration-current focus-visible:outline-2 focus-visible:outline-[var(--primary)]"
                  >
                    <Settings2 className="h-3 w-3" aria-hidden="true" />
                    <span>Cấu hình</span>
                  </button>
                ) : null}
              </div>
            ) : null}

            <MacSelect
              size="sm"
              align="end"
              searchable={false}
              active={locMocId !== 'TAT_CA'}
              value={locMocId}
              onChange={setLocMocId}
              options={tuyChonMoc}
              ariaLabel="Lọc theo mức cảnh báo thời hạn"
              className="sm:w-auto"
            />
            <MacSelect
              size="sm"
              align="end"
              searchable={false}
              active={locDichVuId !== 'TAT_CA'}
              value={locDichVuId}
              onChange={setLocDichVuId}
              options={tuyChonDichVu}
              ariaLabel="Lọc theo loại dịch vụ"
              className="sm:w-auto"
            />
            {locMocId !== 'TAT_CA' || locDichVuId !== 'TAT_CA' ? (
              <TableClearFilterButton
                onClick={() => {
                  setLocMocId('TAT_CA');
                  setLocDichVuId('TAT_CA');
                }}
              />
            ) : null}
          </div>
        }
      />

      <div className="-mx-[0.875rem] -mb-8 flex min-h-0 flex-1 flex-col border-t border-[var(--border)] bg-[var(--bg-canvas)] sm:-mx-4 lg:-mx-6 lg:-mb-3">
        {danhSachLoc.length === 0 ? (
          <EmptyState
            tieuDe={
              danhSachHan.length === 0
                ? 'Chưa có dịch vụ theo dõi thời hạn'
                : 'Không có dịch vụ phù hợp'
            }
            moTa={
              danhSachHan.length === 0
                ? 'Các dịch vụ nhân viên có ngày hết hạn và dịch vụ hệ thống sẽ hiển thị tập trung tại đây.'
                : 'Thử đổi bộ lọc hoặc xóa từ khóa tìm kiếm.'
            }
            hanhDong={
              coLoc ? (
                <TableClearFilterButton
                  onClick={() => {
                    setTuKhoa('');
                    setLocMocId('TAT_CA');
                    setLocDichVuId('TAT_CA');
                  }}
                />
              ) : coQuyenQuanLy ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setDangSuaHeThong(null);
                    onMoFormHeThongChange(true);
                  }}
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Thêm theo dõi</span>
                </Button>
              ) : undefined
            }
            className="!rounded-none !bg-transparent !shadow-none min-h-[calc(100dvh-290px)]"
          />
        ) : (
          <>
            {/* Bảng Desktop */}
            <div className="mac-scroll-clean hidden min-h-0 flex-1 overflow-auto overscroll-contain bg-[var(--bg-table)] md:block">
              <DataTable className="table-fixed min-w-[740px]">
                <DataTableHead>
                  <tr>
                    <DataTableTh className="pl-4 lg:pl-6">Dịch vụ</DataTableTh>
                    <DataTableTh className="w-[152px]">Thời hạn</DataTableTh>
                    <DataTableTh className="w-[132px]">Trạng thái</DataTableTh>
                    <DataTableTh className={coQuyenQuanLy ? 'w-[22%]' : 'w-[28%] pr-4 lg:pr-6'}>
                      Phụ trách
                    </DataTableTh>
                    {coQuyenQuanLy ? (
                      <DataTableTh className="w-[172px] whitespace-nowrap pl-2 pr-4 text-right lg:pr-6">
                        Thao tác
                      </DataTableTh>
                    ) : null}
                  </tr>
                </DataTableHead>
                <DataTableBody>
                  {danhSachLoc.map((item, index) => {
                    const conLai = dinhDangThoiGianConLai(item.ngayHetHan, ngayHienTaiIso);
                    const emailTomTat = formatEmailHienThi(item.emailThongBao);
                    const hienThongTinNgan =
                      item.nguon === 'HE_THONG' &&
                      item.thongTinQuanLy !== '—' &&
                      item.thongTinQuanLy.length <= 42;
                    const dongPhuDichVu = hienThongTinNgan
                      ? `${item.donVi} · ${item.thongTinQuanLy}`
                      : item.donVi;

                    return (
                      <DataTableRow
                        key={item.key}
                        className={
                          index % 2 === 0 ? 'bg-[var(--bg-row)]' : 'bg-[var(--bg-row-alt)]'
                        }
                      >
                        <DataTableTd className="pl-4 lg:pl-6">
                          <p
                            title={`${item.tenDichVu} · ${item.doiTuong}`}
                            className="truncate font-semibold text-[var(--text-primary)]"
                          >
                            {item.tenDichVu} · {item.doiTuong}
                          </p>
                          <p
                            title={
                              item.thongTinQuanLy !== '—'
                                ? `${item.donVi} · ${item.thongTinQuanLy}`
                                : item.donVi
                            }
                            className="mt-0.5 truncate text-xs text-[var(--text-primary)] opacity-60"
                          >
                            {dongPhuDichVu}
                          </p>
                        </DataTableTd>

                        <DataTableTd>
                          <p className="text-xs text-[var(--text-primary)] opacity-75 tabular-nums">
                            Hết hạn {dinhDangNgayIso(item.ngayHetHan)}
                          </p>
                          <p
                            className={cn(
                              'mt-0.5 text-xs font-semibold tabular-nums',
                              conLai.mucDo === 'danger' && 'text-[var(--error)]',
                              conLai.mucDo === 'warning' && 'text-[var(--warning)]',
                              conLai.mucDo === 'info' && 'text-[var(--svc-upcoming-text)]',
                              conLai.mucDo === 'ok' && 'text-[var(--success)]',
                            )}
                          >
                            {conLai.nhan}
                          </p>
                        </DataTableTd>

                        <DataTableTd>
                          <MucCanhBaoHanBadge muc={item.mucCanhBao} />
                        </DataTableTd>

                        <DataTableTd className={!coQuyenQuanLy ? 'pr-4 lg:pr-6' : undefined}>
                          <p className="truncate text-xs font-medium text-[var(--text-primary)]">
                            {item.nguoiPhuTrach || '—'}
                          </p>
                          {emailTomTat ? (
                            <p
                              title={item.emailThongBao.join(', ')}
                              className="mt-0.5 truncate font-mono text-xs text-[var(--text-primary)] opacity-60"
                            >
                              {emailTomTat}
                            </p>
                          ) : null}
                        </DataTableTd>

                        {coQuyenQuanLy ? (
                          <DataTableTd className="whitespace-nowrap pl-2 pr-4 text-right lg:pr-6">
                            <div className="inline-flex items-center justify-end gap-0.5">
                              {item.mucCanhBao.mocId !== 'con-han' ? (
                                <TableActionIconButton
                                  tooltip="Gia hạn thêm 1 năm"
                                  nhan={`Gia hạn ${item.tenDichVu} cho ${item.doiTuong}`}
                                  icon={<RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />}
                                  onClick={() => onGiaHanNhanh(item)}
                                />
                              ) : null}
                              {item.mucCanhBao.mocId !== 'con-han' ? (
                                <NutGuiNhacVoiTrangThai
                                  item={item}
                                  smtpSanSang={smtpSanSang}
                                  iconClassName="h-3.5 w-3.5"
                                  onGui={() => onGuiNhacGmail(item)}
                                />
                              ) : null}
                              <TableActionIconButton
                                tooltip="Chỉnh sửa"
                                nhan={`Chỉnh sửa ${item.tenDichVu} của ${item.doiTuong}`}
                                icon={<Edit className="h-3.5 w-3.5" aria-hidden="true" />}
                                onClick={() => moSuaMuc(item)}
                              />
                              {item.nguon === 'HE_THONG' && item.dichVuHeThongId ? (
                                <TableActionIconButton
                                  tooltip="Xóa dịch vụ hệ thống"
                                  nhan={`Xóa ${item.doiTuong}`}
                                  tone="danger"
                                  icon={<Trash2 className="h-3.5 w-3.5" aria-hidden="true" />}
                                  onClick={() => setMucCanXoa(item)}
                                />
                              ) : null}
                            </div>
                          </DataTableTd>
                        ) : null}
                      </DataTableRow>
                    );
                  })}
                </DataTableBody>
              </DataTable>
            </div>

            {/* Danh sách Mobile */}
            <div className="mac-scroll-clean flex-1 divide-y divide-[var(--border)] overflow-y-auto overscroll-contain md:hidden">
              {danhSachLoc.map((item, index) => {
                const conLai = dinhDangThoiGianConLai(item.ngayHetHan, ngayHienTaiIso);
                const emailTomTat = formatEmailHienThi(item.emailThongBao);
                return (
                  <div
                    key={item.key}
                    className={cn(
                      'space-y-2 px-3.5 py-3.5',
                      index % 2 === 0 ? 'bg-[var(--bg-row)]' : 'bg-[var(--bg-row-alt)]',
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-[14px] font-semibold text-[var(--text-primary)]">
                          {item.tenDichVu} · {item.doiTuong}
                        </p>
                        <p className="mt-0.5 truncate text-xs text-[var(--text-primary)] opacity-65">
                          {item.donVi}
                          {emailTomTat ? ` · ${emailTomTat}` : ''}
                        </p>
                      </div>
                      <MucCanhBaoHanBadge muc={item.mucCanhBao} />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="tabular-nums">
                        <span className="text-[var(--text-primary)] opacity-70">
                          Hết hạn {dinhDangNgayIso(item.ngayHetHan)}
                        </span>
                        <span
                          className={cn(
                            'ml-1.5 font-semibold',
                            conLai.mucDo === 'danger' && 'text-[var(--error)]',
                            conLai.mucDo === 'warning' && 'text-[var(--warning)]',
                            conLai.mucDo === 'info' && 'text-[var(--svc-upcoming-text)]',
                            conLai.mucDo === 'ok' && 'text-[var(--success)]',
                          )}
                        >
                          ({conLai.nhan})
                        </span>
                      </div>

                      {coQuyenQuanLy ? (
                        <div className="flex items-center gap-0.5">
                          {item.mucCanhBao.mocId !== 'con-han' ? (
                            <TableActionIconButton
                              tooltip="Gia hạn thêm 1 năm"
                              nhan={`Gia hạn ${item.tenDichVu} cho ${item.doiTuong}`}
                              icon={<RefreshCw className="h-4 w-4" aria-hidden="true" />}
                              onClick={() => onGiaHanNhanh(item)}
                            />
                          ) : null}
                          {item.mucCanhBao.mocId !== 'con-han' ? (
                            <NutGuiNhacVoiTrangThai
                              item={item}
                              smtpSanSang={smtpSanSang}
                              iconClassName="h-4 w-4"
                              onGui={() => onGuiNhacGmail(item)}
                            />
                          ) : null}
                          <TableActionIconButton
                            tooltip="Chỉnh sửa"
                            nhan={`Chỉnh sửa ${item.tenDichVu} của ${item.doiTuong}`}
                            icon={<Edit className="h-4 w-4" aria-hidden="true" />}
                            onClick={() => moSuaMuc(item)}
                          />
                          {item.nguon === 'HE_THONG' && item.dichVuHeThongId ? (
                            <TableActionIconButton
                              tooltip="Xóa dịch vụ hệ thống"
                              nhan={`Xóa ${item.doiTuong}`}
                              tone="danger"
                              icon={<Trash2 className="h-4 w-4" aria-hidden="true" />}
                              onClick={() => setMucCanXoa(item)}
                            />
                          ) : null}
                        </div>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {/* Nhật ký gửi email nhắc hạn thật (thu gọn mặc định) */}
        <div className="shrink-0 border-t border-[var(--border)] bg-[var(--bg-canvas)]">
          <button
            type="button"
            aria-expanded={moLichSuGmail}
            onClick={() => setMoLichSuGmail((v) => !v)}
            className="flex w-full cursor-pointer items-center justify-between gap-2 px-3.5 py-2.5 text-left text-xs font-semibold text-[var(--text-primary)] transition-colors sm:px-4 lg:px-6 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-row-hover)] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)]"
          >
            <span className="flex items-center gap-2">
              <ChevronRight
                className={cn(
                  'h-3.5 w-3.5 opacity-60 transition-transform duration-[var(--duration-normal)] ease-[var(--ease-apple)] motion-reduce:transition-none',
                  moLichSuGmail && 'rotate-90',
                )}
                aria-hidden="true"
              />
              <span>Lịch sử gửi email nhắc ({dinhDangSo(store.lichSuGuiGmail.length)})</span>
            </span>
          </button>

          {moLichSuGmail ? (
            <div className="mac-scroll-clean max-h-[220px] divide-y divide-[var(--border)] overflow-y-auto border-t border-[var(--border)] px-3.5 sm:px-4 lg:px-6">
              {store.lichSuGuiGmail.length === 0 ? (
                <p className="py-4 text-xs text-[var(--text-primary)] opacity-60">
                  Chưa có email nhắc nào được gửi.
                </p>
              ) : (
                store.lichSuGuiGmail.map((log: BanGhiGuiGmail) => {
                  const ttGui = NHAN_TRANG_THAI_GUI_GMAIL[log.trangThaiGui];
                  const cheDo = NHAN_CHE_DO_GUI_GMAIL[log.cheDoGui];
                  return (
                    <div
                      key={log.id}
                      className="flex flex-col gap-1.5 py-2.5 text-xs sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-medium text-[var(--text-primary)]">
                          {log.tieuDe}
                        </p>
                        <p className="mt-0.5 truncate font-mono text-[var(--text-primary)] opacity-60">
                          Đến: {log.emailNhan.join(', ')}
                        </p>
                        {log.trangThaiGui === 'THAT_BAI' && log.thongBaoLoi ? (
                          <p className="mt-0.5 text-[var(--error)]">{log.thongBaoLoi}</p>
                        ) : null}
                      </div>
                      <div className="flex shrink-0 flex-wrap items-center gap-2 sm:justify-end">
                        <span className="text-[var(--text-primary)] opacity-60 tabular-nums">
                          {dinhDangNgayGio(log.thoiGianGuiIso)} · {cheDo}
                        </span>
                        <TonePillBadge nhan={ttGui.nhan} tone={ttGui.tone} />
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          ) : null}
        </div>
      </div>

      <CauHinhNhacHanDialog
        open={moCauHinh}
        onOpenChange={onMoCauHinhChange}
        cauHinh={store.cauHinhNhacHan}
        trangThaiSmtp={store.trangThaiSmtp}
        coQuyenCauHinh={coQuyenCauHinh}
        dangLuu={dangLuuCauHinh}
        dangKiemTraSmtp={dangKiemTraSmtp}
        loiServer={loiCauHinhServer}
        onLuuCauHinh={onLuuCauHinh}
        onLuuSmtp={onLuuSmtp}
        onKiemTraSmtp={onKiemTraSmtp}
      />

      <DichVuHeThongDialog
        open={moFormHeThong}
        onOpenChange={(next) => {
          onMoFormHeThongChange(next);
          if (!next) setDangSuaHeThong(null);
        }}
        chinhSua={dangSuaHeThong}
        danhMucDichVu={store.danhMucDichVu}
        khoaPhongList={khoaPhongList}
        hopDongList={store.hopDong}
        ngayHienTaiIso={ngayHienTaiIso}
        dangLuu={dangLuuHeThong}
        loiServer={loiHeThongServer}
        onLuu={onLuuDichVuHeThong}
      />

      <ConfirmDestructiveDialog
        open={Boolean(mucCanXoa)}
        onOpenChange={(next) => {
          if (!next) setMucCanXoa(null);
        }}
        tieuDe={mucCanXoa ? `Xóa dịch vụ "${mucCanXoa.doiTuong}"?` : 'Xóa dịch vụ hệ thống?'}
        moTa={
          mucCanXoa
            ? `Dịch vụ ${mucCanXoa.tenDichVu} (${mucCanXoa.donVi}) sẽ bị gỡ khỏi danh sách theo dõi thời hạn.`
            : ''
        }
        nhanXacNhan="Xóa dịch vụ"
        bienThe="destructive"
        dangXuLy={dangXoaHeThong}
        onConfirm={() => {
          const targetId = mucCanXoa?.dichVuHeThongId;
          if (!targetId) return;
          void Promise.resolve(onXoaDichVuHeThong(targetId)).then(
            () => setMucCanXoa(null),
            () => undefined,
          );
        }}
      />
    </div>
  );
}

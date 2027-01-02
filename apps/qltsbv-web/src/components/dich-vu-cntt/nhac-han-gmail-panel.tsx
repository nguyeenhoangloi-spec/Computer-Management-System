'use client';

import { memo, useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  IconDichVuCntt,
  IconThuDienTuNho,
} from '@/components/dich-vu-cntt/icon-dich-vu-cntt';
import {
  MucCanhBaoHanBadge,
  TonePillBadge,
} from '@/components/dich-vu-cntt/trang-thai-dich-vu-badge';
import {
  Bell,
  CheckCircle2,
  Edit,
  Eye,
  EyeOff,
  Filter,
  History,
  MoreVertical,
  Plus,
  RefreshCw,
  Search,
  Send,
  Settings2,
  ShieldAlert,
  SlidersHorizontal,
  Trash2,
  X,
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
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
  InlineFieldError,
  Textarea,
} from '@/components/ui/form-section';
import { Input } from '@/components/ui/input';
import { MacDatePicker } from '@/components/ui/mac-date-picker';
import { MacFluidDisclosure } from '@/components/ui/mac-fluid-disclosure';
import { MacSearchInput } from '@/components/ui/mac-search-input';
import { MacSelect } from '@/components/ui/mac-select';
import { MacSuggestInput } from '@/components/ui/mac-suggest-input';
import { MacTimePicker } from '@/components/ui/mac-time-picker';
import { MobileBottomSheet } from '@/components/ui/mobile-bottom-sheet';
import { MacSwitch } from '@/components/ui/switch';
import {
  TableActionIconButton,
  tableActionIconClass,
} from '@/components/ui/table-action-button';
import { TableClearFilterButton, TableFilterButton, TableFilterField, TableToolbar } from '@/components/ui/table-toolbar';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { useIsMobile } from '@/hooks/use-mobile-viewport';
import {
  layThongDiepLoiApi,
  taiMayTinhGoiYTheoKhoa,
  type MayTinhGoiYDto,
} from '@/lib/dich-vu-cntt/api';
import { boDauTiengViet } from '@/lib/dich-vu-cntt/cccd-qr';
import {
  taoGoiYEmailNhacHan,
  taoGoiYNguoiPhuTrach,
  taoGoiYTenDoiTuong,
  taoGoiYTruongDongDichVu,
} from '@/lib/dich-vu-cntt/goi-y-nhap';
import { docBanNhapForm, luuBanNhapForm, xoaBanNhapForm } from '@/lib/form-draft';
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

function kiemTraUrlHopLe(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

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

const KhoiLichNhacTuDong = memo(function KhoiLichNhacTuDong({
  formId,
  coQuyenCauHinh,
  batTuDong,
  guiToiGmailNhanVien,
  gioGui,
  emailList,
  emailDraft,
  loiEmailMacDinh,
  loiGioGui,
  emailMacDinhRef,
  gioRef,
  onToggleTuDong,
  onToggleGuiToiGmailNhanVien,
  onChangeEmailDraft,
  onCommitEmails,
  onRemoveEmail,
  onChangeGioGui,
}: {
  formId: string;
  coQuyenCauHinh: boolean;
  batTuDong: boolean;
  guiToiGmailNhanVien: boolean;
  gioGui: string;
  emailList: ReadonlyArray<string>;
  emailDraft: string;
  loiEmailMacDinh?: string;
  loiGioGui?: string;
  emailMacDinhRef: React.RefObject<HTMLInputElement | null>;
  gioRef: React.RefObject<HTMLButtonElement | null>;
  onToggleTuDong: (next: boolean) => void;
  onToggleGuiToiGmailNhanVien: (next: boolean) => void;
  onChangeEmailDraft: (value: string) => void;
  onCommitEmails: (raw: string) => void;
  onRemoveEmail: (email: string) => void;
  onChangeGioGui: (value: string) => void;
}) {
  const coLoiEmail = Boolean(loiEmailMacDinh);

  return (
    <section
      aria-labelledby={`${formId}-schedule-title`}
      className="mac-form-section flex flex-col gap-[var(--seg-heading-gap)]"
    >
      <div className="mac-form-section-head flex items-center justify-between gap-3 px-[var(--seg-heading-px)]">
        <h3
          id={`${formId}-schedule-title`}
          className="min-w-0 truncate text-[length:var(--seg-heading-size)] font-semibold leading-snug tracking-[-0.015em] text-[var(--primary)]"
        >
          Lịch nhắc tự động
        </h3>
        <MacSwitch
          checked={batTuDong}
          disabled={!coQuyenCauHinh}
          onCheckedChange={onToggleTuDong}
          ariaLabel="Bật tắt tự động gửi nhắc hạn qua Gmail"
        />
      </div>

      <div
        data-disclosure-card="true"
        className="space-y-3.5 rounded-[var(--radius-card-sheet)] bg-[var(--bg-inset)] p-4 shadow-[var(--right-sheet-card-shadow)] [--bg-control:var(--bg-control-dialog)] [--bg-control-hover:var(--bg-control-dialog-hover)] [--shadow-control:none]"
      >
        <div className="flex items-center justify-between gap-3">
          <span className="min-w-0 text-[length:var(--text-field)] font-normal leading-snug text-[var(--text-primary)]">
            Gửi tới Gmail được cấp của nhân viên
          </span>
          <MacSwitch
            checked={guiToiGmailNhanVien}
            disabled={!coQuyenCauHinh}
            onCheckedChange={onToggleGuiToiGmailNhanVien}
            ariaLabel="Tự động gửi tới tài khoản Gmail được cấp của nhân viên"
          />
        </div>

        <FormField
          nhan="Email nhận mặc định"
          htmlFor={`${formId}-email`}
          loi={loiEmailMacDinh}
          loiId={`${formId}-email-err`}
        >
          <div
            onClick={(e) => {
              if (!coQuyenCauHinh) return;
              const target = e.target as HTMLElement | null;
              if (target?.closest('button')) return;
              emailMacDinhRef.current?.focus();
            }}
            aria-invalid={coLoiEmail || undefined}
            className={cn(
              'flex min-h-[var(--control-h-field)] w-full flex-wrap items-center gap-1.5 rounded-[var(--radius-field)] border-0 bg-[var(--bg-input)] px-3 py-1.5 text-[length:var(--text-field)] text-[var(--text-primary)] motion-reduce:transition-none',
              coQuyenCauHinh
                ? 'mac-field-ring mac-field-ring-within cursor-text'
                : 'cursor-not-allowed border-[1.5px] border-dashed border-[var(--border-control-disabled)] bg-[var(--bg-control-disabled)] shadow-none opacity-70',
            )}
          >
            {emailList.map((email) => {
              const hopLe = kiemTraEmailHopLe(email);
              return (
                <span
                  key={email.toLowerCase()}
                  className={cn(
                    'inline-flex max-w-full items-center gap-1 rounded-[var(--radius-pill)] py-1 pl-3 pr-1.5 text-[length:var(--text-label)] font-medium leading-snug',
                    hopLe
                      ? 'bg-[var(--primary-soft)] text-[var(--primary)]'
                      : 'bg-[var(--error-soft)] text-[var(--error)]',
                  )}
                >
                  <span title={email} className="truncate">
                    {email}
                  </span>
                  {coQuyenCauHinh ? (
                    <button
                      type="button"
                      aria-label={`Xóa email ${email}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        onRemoveEmail(email);
                      }}
                      className={cn(
                        'inline-flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded-full opacity-75 transition-[background-color,opacity] duration-[var(--duration-fast)] ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--primary)]',
                        hopLe
                          ? '[@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--primary-soft-hover)]'
                          : '[@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--error-soft-hover)]',
                      )}
                    >
                      <X className="h-3 w-3" strokeWidth={2.2} aria-hidden="true" />
                    </button>
                  ) : null}
                </span>
              );
            })}

            {coQuyenCauHinh ? (
              <input
                ref={emailMacDinhRef}
                id={`${formId}-email`}
                data-inline-chip-input="true"
                type="text"
                inputMode="email"
                autoComplete="off"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                value={emailDraft}
                placeholder={emailList.length === 0 ? 'Nhập email rồi nhấn Enter...' : undefined}
                aria-label="Email nhận mặc định"
                aria-invalid={coLoiEmail || undefined}
                aria-describedby={coLoiEmail ? `${formId}-email-err` : undefined}
                onChange={(e) => {
                  const next = e.target.value;
                  if (/[;,\n]/.test(next)) {
                    onCommitEmails(next);
                  } else {
                    onChangeEmailDraft(next);
                  }
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ',' || e.key === ';') {
                    if (emailDraft.trim()) {
                      e.preventDefault();
                      onCommitEmails(emailDraft);
                    } else if (e.key === 'Enter') {
                      e.preventDefault();
                    }
                    return;
                  }
                  if (e.key === 'Backspace' && !emailDraft && emailList.length > 0) {
                    const last = emailList[emailList.length - 1];
                    if (last) {
                      e.preventDefault();
                      onRemoveEmail(last);
                    }
                  }
                }}
                onPaste={(e) => {
                  const text = e.clipboardData.getData('text');
                  if (/[;,\n]/.test(text)) {
                    e.preventDefault();
                    onCommitEmails(`${emailDraft}${text}`);
                  }
                }}
                onBlur={() => {
                  if (emailDraft.trim()) {
                    onCommitEmails(emailDraft);
                  }
                }}
                className={cn(
                  'border-0 bg-transparent px-1 py-1 text-[length:var(--text-field)] leading-snug text-[var(--text-primary)] shadow-none outline-none placeholder:text-[var(--text-primary)] placeholder:opacity-55',
                  emailList.length === 0 ? 'min-w-[140px] flex-1' : 'min-w-[48px] flex-1',
                )}
              />
            ) : emailList.length === 0 ? (
              <span className="px-1 text-[length:var(--text-label)] opacity-60">
                Chưa thiết lập email nhận mặc định
              </span>
            ) : null}
          </div>
        </FormField>

        <MacFluidDisclosure
          open={batTuDong}
          contentClassName="pt-0"
          clipRadius="var(--radius-field)"
        >
          <div>
            <div className="flex items-center justify-between gap-2.5">
              <label
                htmlFor={`${formId}-gio`}
                className="min-w-0 text-[length:var(--text-field)] font-normal leading-snug text-[var(--text-primary)]"
              >
                Giờ gửi hằng ngày
              </label>
              <MacTimePicker
                ref={gioRef}
                id={`${formId}-gio`}
                align="end"
                ariaLabel="Chọn giờ gửi hằng ngày"
                disabled={!coQuyenCauHinh}
                value={gioGui}
                aria-invalid={Boolean(loiGioGui) || undefined}
                aria-describedby={loiGioGui ? `${formId}-gio-err` : undefined}
                onChange={onChangeGioGui}
                className="w-[118px] sm:w-[126px] shrink-0 !min-h-[40px] !rounded-[var(--radius-item)] !px-3.5 !py-2"
              />
            </div>
            <InlineFieldError id={`${formId}-gio-err`} loi={loiGioGui} />
          </div>
        </MacFluidDisclosure>
      </div>
    </section>
  );
});

const MocCanhBaoRow = memo(function MocCanhBaoRow({
  moc,
  laDau,
  laCuoi,
  dangSua,
  coQuyenCauHinh,
  choPhepXoa,
  onCapNhatMoc,
  onToggleSuaMoc,
  onYeuCauXoaMoc,
}: {
  moc: MocCanhBaoHan;
  laDau: boolean;
  laCuoi: boolean;
  dangSua: boolean;
  coQuyenCauHinh: boolean;
  choPhepXoa: boolean;
  onCapNhatMoc: (id: string, patch: Partial<MocCanhBaoHan>) => void;
  onToggleSuaMoc: (id: string) => void;
  onYeuCauXoaMoc: (moc: MocCanhBaoHan) => void;
}) {
  return (
    <div
      data-disclosure-card="true"
      className={cn(
        'bg-[var(--bg-inset)] px-4 py-2.5 shadow-[var(--right-sheet-card-shadow)]',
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
        <div className="flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1">
          <TonePillBadge nhan={moc.nhan || 'Chưa đặt tên'} tone={moc.tone} />
          <span className="shrink-0 text-[length:var(--text-caption)] font-medium tabular-nums text-[var(--text-primary)] opacity-75">
            {moc.soNgayToiDa === 0 ? '0 ngày' : `≤ ${dinhDangSo(moc.soNgayToiDa)} ngày`}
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
                  onClick={() => onCapNhatMoc(moc.id, { guiGmail: !moc.guiGmail })}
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
                    dangSua ? `Thu gọn mốc ${moc.nhan}` : `Chỉnh sửa mốc ${moc.nhan}`
                  }
                  onClick={() => onToggleSuaMoc(moc.id)}
                  className={tableActionIconClass(
                    'neutral',
                    false,
                    dangSua ? 'bg-[var(--primary-soft)] text-[var(--primary)]' : undefined,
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

          {coQuyenCauHinh && choPhepXoa ? (
            <TableActionIconButton
              tooltip="Xóa mốc"
              nhan={`Xóa mốc ${moc.nhan || 'chưa đặt tên'}`}
              tone="danger"
              onClick={() => onYeuCauXoaMoc(moc)}
              icon={<Trash2 className="h-3.5 w-3.5" aria-hidden="true" />}
            />
          ) : null}
        </div>
      </div>

      <MacFluidDisclosure
        open={coQuyenCauHinh && dangSua}
        contentClassName="pt-2.5 pb-1"
        clipRadius="var(--radius-field)"
      >
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-[88px_minmax(0,1fr)_156px]">
          <FormField nhan="Số ngày">
            <Input
              kieuNhap="so-nguyen"
              maxLength={4}
              aria-label={`Số ngày tối đa cho mốc ${moc.nhan || 'cảnh báo'}`}
              value={String(moc.soNgayToiDa)}
              onChange={(e) => {
                const clean = e.target.value.replace(/\D/g, '').slice(0, 4);
                onCapNhatMoc(moc.id, {
                  soNgayToiDa: Math.max(0, Number(clean) || 0),
                });
              }}
            />
          </FormField>
          <FormField nhan="Tên mức">
            <Input
              value={moc.nhan}
              placeholder="Ví dụ: Sắp đến hạn"
              onChange={(e) => onCapNhatMoc(moc.id, { nhan: e.target.value })}
            />
          </FormField>
          <FormField nhan="Màu">
            <MacSelect
              value={moc.tone}
              searchable={false}
              className="w-full"
              onChange={(v) => onCapNhatMoc(moc.id, { tone: v as ToneCanhBaoHan })}
              options={TUY_CHON_TONE}
              ariaLabel="Chọn màu cảnh báo"
            />
          </FormField>
        </div>
      </MacFluidDisclosure>
    </div>
  );
});

const KhoiMocCanhBao = memo(function KhoiMocCanhBao({
  formId,
  coQuyenCauHinh,
  mocList,
  dangSuaMocId,
  dangDungMocMacDinh,
  loiMoc,
  onThemMoc,
  onYeuCauKhoiPhuc,
  onCapNhatMoc,
  onToggleSuaMoc,
  onYeuCauXoaMoc,
}: {
  formId: string;
  coQuyenCauHinh: boolean;
  mocList: ReadonlyArray<MocCanhBaoHan>;
  dangSuaMocId: string | null;
  dangDungMocMacDinh: boolean;
  loiMoc?: string;
  onThemMoc: () => void;
  onYeuCauKhoiPhuc: () => void;
  onCapNhatMoc: (id: string, patch: Partial<MocCanhBaoHan>) => void;
  onToggleSuaMoc: (id: string) => void;
  onYeuCauXoaMoc: (moc: MocCanhBaoHan) => void;
}) {
  return (
    <section
      aria-labelledby={`${formId}-moc-title`}
      className="mac-form-section flex flex-col gap-[var(--seg-heading-gap)] [--bg-control:var(--bg-control-dialog)] [--bg-control-hover:var(--bg-control-dialog-hover)] [--shadow-control:none]"
    >
      <div className="mac-form-section-head flex flex-wrap items-center justify-between gap-2 px-[var(--seg-heading-px)]">
        <h3
          id={`${formId}-moc-title`}
          className="text-[length:var(--seg-heading-size)] font-semibold leading-snug tracking-[-0.015em] text-[var(--primary)]"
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
                onClick={onYeuCauKhoiPhuc}
                className="text-[var(--primary)]"
                icon={<RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />}
              />
            )}
            <TableActionIconButton
              tooltip="Thêm mốc cảnh báo"
              onClick={onThemMoc}
              icon={<Plus className="h-4 w-4" aria-hidden="true" />}
            />
          </div>
        ) : null}
      </div>

      <InlineFieldError loi={loiMoc ?? undefined} className="px-[var(--seg-heading-px)]" />

      <div className="flex flex-col gap-[var(--seg-gap)]">
        {mocList.map((moc, idx) => (
          <MocCanhBaoRow
            key={moc.id}
            moc={moc}
            laDau={idx === 0}
            laCuoi={idx === mocList.length - 1}
            dangSua={dangSuaMocId === moc.id}
            coQuyenCauHinh={coQuyenCauHinh}
            choPhepXoa={mocList.length > 1}
            onCapNhatMoc={onCapNhatMoc}
            onToggleSuaMoc={onToggleSuaMoc}
            onYeuCauXoaMoc={onYeuCauXoaMoc}
          />
        ))}
      </div>
    </section>
  );
});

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

  // Kiểm tra gửi email thử (luôn hiện thành thẻ riêng bên dưới Lịch nhắc tự động)
  const [emailNhanThu, setEmailNhanThu] = useState('');
  const [ketQuaKiemTra, setKetQuaKiemTra] = useState<KetQuaKiemTraSmtpDto | null>(null);

  // Lịch & mốc cảnh báo
  const [batTuDong, setBatTuDong] = useState(cauHinh.batNhacGmailTuDong);
  const [guiToiGmailNhanVien, setGuiToiGmailNhanVien] = useState(
    cauHinh.guiToiGmailNhanVien !== false,
  );
  const [gioGui, setGioGui] = useState(cauHinh.gioGuiHangNgay || '08:00');
  const [emailList, setEmailList] = useState<string[]>(() =>
    parseDanhSachEmail(cauHinh.emailNhanMacDinh.join(', ')),
  );
  const [emailDraft, setEmailDraft] = useState('');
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
  const gioRef = useRef<HTMLButtonElement | null>(null);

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

  const capNhatMoc = useCallback((id: string, patch: Partial<MocCanhBaoHan>) => {
    setMocList((prev) => prev.map((m) => (m.id === id ? { ...m, ...patch } : m)));
    setLoi((prev) => (prev.moc ? { ...prev, moc: undefined } : prev));
  }, []);

  const themMocMoi = useCallback(() => {
    const newId = `moc-${Date.now()}`;
    setMocList((prev) => {
      const daCo = new Set(prev.map((m) => m.soNgayToiDa));
      let ngayGoiY = 45;
      while (daCo.has(ngayGoiY)) ngayGoiY += 15;
      return [
        {
          id: newId,
          soNgayToiDa: ngayGoiY,
          nhan: 'Nhắc sớm',
          tone: 'blue',
          guiGmail: true,
        },
        ...prev,
      ];
    });
    setDangSuaMocId(newId);
    setLoi((prev) => (prev.moc ? { ...prev, moc: undefined } : prev));
  }, []);

  const toggleSuaMoc = useCallback((id: string) => {
    setDangSuaMocId((cur) => (cur === id ? null : id));
  }, []);

  const yeuCauXoaMoc = useCallback((moc: MocCanhBaoHan) => {
    setMocCanXoa(moc);
  }, []);

  const yeuCauKhoiPhucMoc = useCallback(() => {
    setXacNhanKhoiPhucMoc(true);
  }, []);

  const xuLyToggleTuDong = useCallback((next: boolean) => {
    if (!next) {
      setBatTuDong((cur) => {
        if (cur) setXacNhanTatTuDong(true);
        return cur;
      });
      return;
    }
    setBatTuDong(true);
  }, []);

  const xuLyDoiEmailDraft = useCallback((value: string) => {
    setEmailDraft(value);
    setLoi((p) => (p.emailMacDinh ? { ...p, emailMacDinh: undefined } : p));
  }, []);

  const xuLyThemEmails = useCallback((raw: string) => {
    const parsed = parseDanhSachEmail(raw);
    if (parsed.length === 0) {
      setEmailDraft('');
      return;
    }
    setEmailList((prev) => {
      const seen = new Set(prev.map((item) => item.toLowerCase()));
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
    setLoi((p) => (p.emailMacDinh ? { ...p, emailMacDinh: undefined } : p));
  }, []);

  const xuLyXoaEmail = useCallback((emailCanXoa: string) => {
    const key = emailCanXoa.toLowerCase();
    setEmailList((prev) => prev.filter((item) => item.toLowerCase() !== key));
    setLoi((p) => (p.emailMacDinh ? { ...p, emailMacDinh: undefined } : p));
  }, []);

  const xuLyDoiGioGui = useCallback((value: string) => {
    setGioGui(value);
    setLoi((p) => (p.gioGui ? { ...p, gioGui: undefined } : p));
  }, []);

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
      next.smtpHost = 'Địa chỉ máy chủ SMTP không hợp lệ (Ví dụ: smtp.gmail.com).';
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
      testEmailRef.current?.focus();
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

    const emailMacDinh = parseDanhSachEmail([...emailList, emailDraft].join(', '));
    if (emailDraft.trim()) {
      setEmailList(emailMacDinh);
      setEmailDraft('');
    }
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
        guiToiGmailNhanVien,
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

  const [lastKetQuaKiemTra, setLastKetQuaKiemTra] = useState(ketQuaKiemTra);
  if (ketQuaKiemTra && lastKetQuaKiemTra !== ketQuaKiemTra) {
    setLastKetQuaKiemTra(ketQuaKiemTra);
  }
  const ketQuaHienThi = ketQuaKiemTra ?? lastKetQuaKiemTra;

  const dangBan = dangLuu || dangGuiNoiBo;
  const coPhanMoRongGmail = hienMayChu;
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
        className="mac-scroll-clean min-h-0 flex-1 space-y-[var(--seg-section-gap)] overflow-y-auto overscroll-contain px-3.5 pb-[76px] pt-[56px] [scroll-padding-bottom:84px] [scroll-padding-top:64px] sm:px-4"
      >
        <AnimatedErrorBanner loi={loiChung ?? loiServer} />

        {/* Phần 1: Tài khoản Gmail (tiêu đề xanh ở ngoài + thẻ trắng phân đoạn khi mở phần nâng cao) */}
        <section
          aria-labelledby={`${formId}-gmail-title`}
          className="mac-form-section flex flex-col gap-[var(--seg-heading-gap)] [--bg-control:var(--bg-control-dialog)] [--bg-control-hover:var(--bg-control-dialog-hover)] [--shadow-control:none]"
        >
          <div className="mac-form-section-head flex flex-wrap items-center justify-between gap-2 px-[var(--seg-heading-px)]">
            <h3
              id={`${formId}-gmail-title`}
              className="text-[length:var(--seg-heading-size)] font-semibold leading-snug tracking-[-0.015em] text-[var(--primary)]"
            >
              Tài khoản Gmail
            </h3>
            {coQuyenCauHinh ? (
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
            ) : null}
          </div>

          <div>
          <div
            data-disclosure-card="true"
            className={cn(
              'space-y-4 bg-[var(--bg-inset)] p-4 shadow-[var(--right-sheet-card-shadow)]',
              coPhanMoRongGmail ? 'rounded-t-[var(--radius-card-sheet)] rounded-b-[var(--radius-seg-inner)]' : 'rounded-[var(--radius-card-sheet)]',
            )}
          >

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

          <MacFluidDisclosure
            open={hienMayChu}
            contentClassName="pt-[var(--seg-gap)]"
            clipRadius="6px 6px 18px 18px"
          >
            <div
              data-disclosure-card="true"
              className="space-y-3 rounded-t-[var(--radius-seg-inner)] rounded-b-[var(--radius-card-sheet)] bg-[var(--bg-inset)] p-4 shadow-[var(--right-sheet-card-shadow)]"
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
                    kieuNhap="hostname"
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
                    kieuNhap="so-nguyen-duong"
                    maxLength={5}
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
                    onBlur={() => {
                      if (!smtpPort) return;
                      const portNum = Number(smtpPort);
                      setLoi((p) => ({
                        ...p,
                        smtpPort:
                          !Number.isInteger(portNum) || portNum < 1 || portNum > 65535
                            ? 'Cổng SMTP phải từ 1 đến 65535 (thường là 465 hoặc 587).'
                            : undefined,
                      }));
                    }}
                  />
                </FormField>
              </div>

              <label className="inline-flex cursor-pointer select-none items-center gap-2 text-[length:var(--text-label)] text-[var(--text-primary)]">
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
          </MacFluidDisclosure>
          </div>
        </section>

        {/* Phần 2: Lịch nhắc tự động (chip email + giờ gửi cùng hàng) */}
        <KhoiLichNhacTuDong
          formId={formId}
          coQuyenCauHinh={coQuyenCauHinh}
          batTuDong={batTuDong}
          guiToiGmailNhanVien={guiToiGmailNhanVien}
          gioGui={gioGui}
          emailList={emailList}
          emailDraft={emailDraft}
          loiEmailMacDinh={loi.emailMacDinh}
          loiGioGui={loi.gioGui}
          emailMacDinhRef={emailMacDinhRef}
          gioRef={gioRef}
          onToggleTuDong={xuLyToggleTuDong}
          onToggleGuiToiGmailNhanVien={setGuiToiGmailNhanVien}
          onChangeEmailDraft={xuLyDoiEmailDraft}
          onCommitEmails={xuLyThemEmails}
          onRemoveEmail={xuLyXoaEmail}
          onChangeGioGui={xuLyDoiGioGui}
        />

        {/* Phần 3: Gửi email thử (tiêu đề xanh ở ngoài + thẻ trắng với nút gửi tròn xanh nổi bên trong ô nhập) */}
        {coQuyenCauHinh ? (
          <section
            aria-labelledby={`${formId}-test-email-title`}
            className="mac-form-section flex flex-col gap-[var(--seg-heading-gap)]"
          >
            <h3
              id={`${formId}-test-email-title`}
              className="mac-form-section-head truncate px-[var(--seg-heading-px)] text-[length:var(--seg-heading-size)] font-semibold leading-snug tracking-[-0.015em] text-[var(--primary)]"
            >
              Gửi email thử
            </h3>

            <div
              data-disclosure-card="true"
              className="rounded-[var(--radius-card-sheet)] bg-[var(--bg-inset)] p-4 shadow-[var(--right-sheet-card-shadow)]"
            >
            <div className="relative">
              <Input
                ref={testEmailRef}
                id={`${formId}-test-email`}
                data-pill="true"
                type="email"
                autoComplete="off"
                placeholder="Nhập email nhận thử"
                aria-label="Nhập email nhận thử"
                value={emailNhanThu}
                aria-invalid={Boolean(loi.emailNhanThu) || undefined}
                aria-describedby={loi.emailNhanThu ? `${formId}-test-email-err` : undefined}
                className="rounded-[var(--radius-pill)] pr-[54px]"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    void xuLyKiemTraSmtp();
                  }
                }}
                onChange={(e) => {
                  setEmailNhanThu(e.target.value);
                  if (loi.emailNhanThu) setLoi((p) => ({ ...p, emailNhanThu: undefined }));
                  if (ketQuaKiemTra) setKetQuaKiemTra(null);
                }}
              />
              <div className="absolute right-[6px] top-1/2 -translate-y-1/2">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      type="button"
                      variant="primary"
                      size="icon"
                      aria-label="Gửi email thử"
                      onClick={() => void xuLyKiemTraSmtp()}
                      disabled={dangBan || !coEmailNhanThu}
                      dangTai={dangKiemTraSmtp}
                      className="h-9 min-h-0 w-9 min-w-0 rounded-full p-0 disabled:opacity-100 md:h-9 md:min-h-0 md:w-9 md:min-w-0"
                    >
                      <Send className="h-4 w-4 -translate-x-[0.5px] translate-y-[0.5px]" aria-hidden="true" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="top" sideOffset={6} size="sm">
                    <span className="truncate">Gửi email thử</span>
                  </TooltipContent>
                </Tooltip>
              </div>
            </div>

            <InlineFieldError id={`${formId}-test-email-err`} loi={loi.emailNhanThu} />

            <MacFluidDisclosure
              open={Boolean(ketQuaKiemTra)}
              contentClassName="pt-2.5"
              clipRadius="var(--radius-item)"
            >
              {ketQuaHienThi ? (
                <div
                  role="status"
                  aria-live="polite"
                  className={cn(
                    'flex items-start gap-2.5 rounded-[var(--radius-item)] px-3.5 py-2.5 text-[length:var(--text-label)] leading-snug',
                    ketQuaHienThi.thanhCong
                      ? 'bg-[var(--success-soft)] text-[var(--success)]'
                      : 'bg-[var(--error-soft)] text-[var(--error)]',
                  )}
                >
                  {ketQuaHienThi.thanhCong ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  ) : (
                    <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  )}
                  <p className="min-w-0 font-medium">{ketQuaHienThi.thongDiep}</p>
                </div>
              ) : null}
            </MacFluidDisclosure>
            </div>
          </section>
        ) : null}

        {/* Phần 3: Mốc cảnh báo (memo từng hàng để không dựng lại 15+ Tooltip khi đổi mục khác) */}
        <KhoiMocCanhBao
          formId={formId}
          coQuyenCauHinh={coQuyenCauHinh}
          mocList={mocList}
          dangSuaMocId={dangSuaMocId}
          dangDungMocMacDinh={dangDungMocMacDinh}
          loiMoc={loi.moc}
          onThemMoc={themMocMoi}
          onYeuCauKhoiPhuc={yeuCauKhoiPhucMoc}
          onCapNhatMoc={capNhatMoc}
          onToggleSuaMoc={toggleSuaMoc}
          onYeuCauXoaMoc={yeuCauXoaMoc}
        />
      </div>

      <DialogScrollEdge viTri="bottom" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 px-3.5 pb-3.5 pt-4 sm:px-4">
        <FormActions className="pointer-events-auto gap-2 pt-0">
          {coQuyenCauHinh ? (
            <>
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
                disabled={dangKiemTraSmtp}
                dangTai={dangBan}
                className="min-w-[132px]">
                Lưu cấu hình
              </Button>
            </>
          ) : (
            <Button type="button" variant="control" onClick={onDong} className="min-w-[96px] font-medium">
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
            ? `Xóa mốc "${mocCanXoa.nhan.trim() || 'Chưa đặt tên'}"?`
            : 'Xóa mốc cảnh báo?'
        }
        moTa={mocCanXoa ? 'Mốc cảnh báo sẽ bị gỡ sau khi bạn nhấn "Lưu cấu hình".' : ''}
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
        tieuDe="Khôi phục mốc mặc định?"
        moTa={'Đặt lại 5 mốc chuẩn (30, 15, 7, 3, 0 ngày).\nNhấn "Lưu cấu hình" để áp dụng.'}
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
        tieuDe="Tắt gửi Gmail tự động?"
        moTa='Ngừng gửi email nhắc hạn hằng ngày sau khi nhấn "Lưu cấu hình".'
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
  macDinhKhoaPhongId?: string | null;
  macDinhDanhMucId?: string | null;
  danhMucDichVu: ReadonlyArray<DinhNghiaDichVu>;
  khoaPhongList: ReadonlyArray<KhoaPhongNode>;
  dichVuHeThongList?: ReadonlyArray<DichVuHeThong>;
  emailNhacHanMacDinh?: ReadonlyArray<string>;
  ngayHienTaiIso: string;
  dangLuu?: boolean;
  loiServer?: string | null;
  onLuu: (payload: {
    id?: string;
    body: TaoDichVuHeThongDto | CapNhatDichVuHeThongDto;
  }) => Promise<void> | void;
}

interface DraftDichVuHeThong {
  danhMucId: string;
  donViValue: string;
  tenDoiTuong: string;
  thongTinQuanLy: string;
  daKichHoat: boolean;
  ngayBatDau: string;
  ngayHetHan: string;
  nguoiPhuTrach: string;
  emailRaw: string;
  giaTriTruong: Record<string, string>;
  ghiChu: string;
}

interface LoiDichVuHeThong {
  tenDoiTuong?: string;
  thongTinQuanLy?: string;
  ngayHetHan?: string;
  email?: string;
  truong: Record<string, string>;
}

const EMPTY_HE_THONG_LIST: ReadonlyArray<DichVuHeThong> = [];
const EMPTY_EMAIL_LIST: ReadonlyArray<string> = [];

function DichVuHeThongFormNoiDung({
  chinhSua,
  macDinhKhoaPhongId,
  macDinhDanhMucId,
  danhMucDichVu,
  khoaPhongList,
  dichVuHeThongList = EMPTY_HE_THONG_LIST,
  emailNhacHanMacDinh = EMPTY_EMAIL_LIST,
  ngayHienTaiIso,
  dangLuu = false,
  loiServer,
  onDong,
  onLuu,
}: {
  chinhSua: DichVuHeThong | null;
  macDinhKhoaPhongId?: string | null;
  macDinhDanhMucId?: string | null;
  danhMucDichVu: ReadonlyArray<DinhNghiaDichVu>;
  khoaPhongList: ReadonlyArray<KhoaPhongNode>;
  dichVuHeThongList?: ReadonlyArray<DichVuHeThong>;
  emailNhacHanMacDinh?: ReadonlyArray<string>;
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
  const [draftKey] = useState(() =>
    chinhSua
      ? `dich-vu-he-thong:real:sua:${chinhSua.id}`
      : `dich-vu-he-thong:real:them:${macDinhKhoaPhongId ?? 'all'}:${macDinhDanhMucId ?? 'def'}`,
  );
  const [banNhapBanDau] = useState<DraftDichVuHeThong | null>(
    () => docBanNhapForm<DraftDichVuHeThong>(draftKey)?.data ?? null,
  );
  const [daKhoiPhucBanNhap, setDaKhoiPhucBanNhap] = useState(() => Boolean(banNhapBanDau));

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
    (macDinhDanhMucId && danhMucActive.some((d) => d.id === macDinhDanhMucId)
      ? macDinhDanhMucId
      : undefined) ??
    danhMucActive.find((d) => d.maKhoa === 'MICROSOFT_OFFICE')?.id ??
    danhMucActive.find((d) => d.phamVi === 'DON_VI_HE_THONG')?.id ??
    danhMucActive[0]?.id ??
    '';

  const defaultDinhNghia = useMemo(
    () => danhMucDichVu.find((d) => d.id === defaultDanhMucId),
    [danhMucDichVu, defaultDanhMucId],
  );

  const [danhMucId, setDanhMucId] = useState(() =>
    banNhapBanDau?.danhMucId && danhMucActive.some((d) => d.id === banNhapBanDau.danhMucId)
      ? banNhapBanDau.danhMucId
      : defaultDanhMucId,
  );
  const dinhNghia = useMemo(
    () => danhMucDichVu.find((d) => d.id === danhMucId),
    [danhMucDichVu, danhMucId],
  );
  const laOffice = dinhNghia?.maKhoa === 'MICROSOFT_OFFICE';

  const truongHienThi = useMemo(() => {
    const base = dinhNghia?.truongThongTin ?? [];
    if (!laOffice) return base;
    const daCoGoi = base.some((t) => t.maTruong === 'goiBanQuyen');
    const daCoMay = base.some((t) => t.maTruong === 'mayDangNhap');
    const boSung = [...base];
    if (!daCoGoi) {
      boSung.push({
        id: 'office-goi-fallback',
        maTruong: 'goiBanQuyen',
        nhan: 'Gói bản quyền',
        loai: 'text',
        placeholder: 'Ví dụ: Office 365 A3, Microsoft 365 Business',
        batBuoc: false,
        hienThiTomTat: true,
      });
    }
    if (!daCoMay) {
      boSung.push({
        id: 'office-may-fallback',
        maTruong: 'mayDangNhap',
        nhan: 'Máy đăng nhập',
        loai: 'text',
        placeholder: 'Ví dụ: P36, Quay02, MT-BV-0102',
        batBuoc: false,
        hienThiTomTat: true,
      });
    }
    return boSung;
  }, [dinhNghia, laOffice]);

  const khoaPhongSapXep = useMemo(
    () => [...khoaPhongList].sort((a, b) => a.tenKhoaPhong.localeCompare(b.tenKhoaPhong, 'vi')),
    [khoaPhongList],
  );

  const initialDonViValue = useMemo(() => {
    if (!chinhSua) {
      if (macDinhKhoaPhongId && khoaPhongList.some((kp) => kp.id === macDinhKhoaPhongId)) {
        return macDinhKhoaPhongId;
      }
      return TOAN_BENH_VIEN_VALUE;
    }
    if (chinhSua.khoaPhongId && khoaPhongList.some((kp) => kp.id === chinhSua.khoaPhongId)) {
      return chinhSua.khoaPhongId;
    }
    if (chinhSua.donViSuDung === 'Toàn bệnh viện') return TOAN_BENH_VIEN_VALUE;
    const matchedByName = khoaPhongList.find(
      (kp) => boDauTiengViet(kp.tenKhoaPhong) === boDauTiengViet(chinhSua.donViSuDung),
    );
    if (matchedByName) return matchedByName.id;
    return `legacy:${chinhSua.donViSuDung}`;
  }, [chinhSua, khoaPhongList, macDinhKhoaPhongId]);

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

  const defaultGiaTriTruong = useMemo<Record<string, string>>(() => {
    const base = { ...(chinhSua?.giaTriTruong ?? {}) };
    if (!base.mayDangNhap && chinhSua?.chiTietPhu) {
      base.mayDangNhap = chinhSua.chiTietPhu;
    }
    return base;
  }, [chinhSua]);

  const defaultNgayHetHan = chinhSua
    ? (chinhSua.ngayHetHan ?? '')
    : defaultDinhNghia?.macDinhCoThoiHan === false
      ? ''
      : congNamIso(ngayHienTaiIso, 1);
  const defaultNguoiPhuTrach = chinhSua?.nguoiPhuTrach ?? defaultDinhNghia?.nguoiPhuTrachMacDinh ?? '';
  const defaultEmailRaw =
    chinhSua?.emailThongBao.join(', ') ?? defaultDinhNghia?.emailThongBaoMacDinh?.join(', ') ?? '';

  const baselineDraft = useMemo<DraftDichVuHeThong>(
    () => ({
      danhMucId: defaultDanhMucId,
      donViValue: initialDonViValue,
      tenDoiTuong: chinhSua?.tenDoiTuong ?? '',
      thongTinQuanLy: chinhSua?.thongTinQuanLy ?? '',
      daKichHoat: chinhSua ? chinhSua.daKichHoat : true,
      ngayBatDau: chinhSua?.ngayBatDau ?? ngayHienTaiIso,
      ngayHetHan: defaultNgayHetHan,
      nguoiPhuTrach: defaultNguoiPhuTrach,
      emailRaw: defaultEmailRaw,
      giaTriTruong: defaultGiaTriTruong,
      ghiChu: chinhSua?.ghiChu ?? '',
    }),
    [
      chinhSua,
      defaultDanhMucId,
      defaultEmailRaw,
      defaultGiaTriTruong,
      defaultNgayHetHan,
      defaultNguoiPhuTrach,
      initialDonViValue,
      ngayHienTaiIso,
    ],
  );
  const baselineJson = useMemo(() => JSON.stringify(baselineDraft), [baselineDraft]);

  const [tenDoiTuong, setTenDoiTuong] = useState(
    () => banNhapBanDau?.tenDoiTuong ?? baselineDraft.tenDoiTuong,
  );
  const [donViValue, setDonViValue] = useState(() =>
    banNhapBanDau?.donViValue && tuyChonDonVi.some((opt) => opt.value === banNhapBanDau.donViValue)
      ? banNhapBanDau.donViValue
      : baselineDraft.donViValue,
  );
  const [thongTinQuanLy, setThongTinQuanLy] = useState(
    () => banNhapBanDau?.thongTinQuanLy ?? baselineDraft.thongTinQuanLy,
  );
  const [daKichHoat, setDaKichHoat] = useState<boolean>(
    () => banNhapBanDau?.daKichHoat ?? baselineDraft.daKichHoat,
  );
  const [ngayBatDau, setNgayBatDau] = useState(
    () => banNhapBanDau?.ngayBatDau ?? baselineDraft.ngayBatDau,
  );
  const [ngayHetHan, setNgayHetHan] = useState(
    () => banNhapBanDau?.ngayHetHan ?? baselineDraft.ngayHetHan,
  );
  const [nguoiPhuTrach, setNguoiPhuTrach] = useState(
    () => banNhapBanDau?.nguoiPhuTrach ?? baselineDraft.nguoiPhuTrach,
  );
  const [emailRaw, setEmailRaw] = useState(
    () => banNhapBanDau?.emailRaw ?? baselineDraft.emailRaw,
  );
  const [giaTriTruong, setGiaTriTruong] = useState<Record<string, string>>(
    () => (banNhapBanDau?.giaTriTruong ? { ...banNhapBanDau.giaTriTruong } : { ...baselineDraft.giaTriTruong }),
  );
  const [ghiChu, setGhiChu] = useState(() => banNhapBanDau?.ghiChu ?? baselineDraft.ghiChu);
  const [mayTinhGoiY, setMayTinhGoiY] = useState<MayTinhGoiYDto[]>([]);
  const [loi, setLoi] = useState<LoiDichVuHeThong>({ truong: {} });
  const [loiChung, setLoiChung] = useState<string | null>(null);
  const [dangGuiNoiBo, setDangGuiNoiBo] = useState(false);

  const daLuuHoacHuyRef = useRef(false);
  const currentDraft = useMemo<DraftDichVuHeThong>(
    () => ({
      danhMucId,
      donViValue,
      tenDoiTuong,
      thongTinQuanLy,
      daKichHoat,
      ngayBatDau,
      ngayHetHan,
      nguoiPhuTrach,
      emailRaw,
      giaTriTruong,
      ghiChu,
    }),
    [
      daKichHoat,
      danhMucId,
      donViValue,
      emailRaw,
      ghiChu,
      giaTriTruong,
      ngayBatDau,
      ngayHetHan,
      nguoiPhuTrach,
      tenDoiTuong,
      thongTinQuanLy,
    ],
  );
  const currentDraftRef = useRef(currentDraft);
  const baselineJsonRef = useRef(baselineJson);
  useEffect(() => {
    currentDraftRef.current = currentDraft;
    baselineJsonRef.current = baselineJson;
  }, [baselineJson, currentDraft]);

  useEffect(() => {
    if (daLuuHoacHuyRef.current) return;
    const snapJson = JSON.stringify(currentDraft);
    const timer = window.setTimeout(() => {
      if (daLuuHoacHuyRef.current) return;
      if (snapJson === baselineJson) {
        xoaBanNhapForm(draftKey);
      } else {
        luuBanNhapForm(draftKey, currentDraft);
      }
    }, 150);
    return () => window.clearTimeout(timer);
  }, [baselineJson, currentDraft, draftKey]);

  useEffect(() => {
    return () => {
      if (daLuuHoacHuyRef.current) return;
      const latest = currentDraftRef.current;
      if (JSON.stringify(latest) === baselineJsonRef.current) {
        xoaBanNhapForm(draftKey);
      } else {
        luuBanNhapForm(draftKey, latest);
      }
    };
  }, [draftKey]);

  const xuLyXoaBanNhap = useCallback(() => {
    xoaBanNhapForm(draftKey);
    setDaKhoiPhucBanNhap(false);
    setDanhMucId(baselineDraft.danhMucId);
    setDonViValue(baselineDraft.donViValue);
    setTenDoiTuong(baselineDraft.tenDoiTuong);
    setThongTinQuanLy(baselineDraft.thongTinQuanLy);
    setDaKichHoat(baselineDraft.daKichHoat);
    setNgayBatDau(baselineDraft.ngayBatDau);
    setNgayHetHan(baselineDraft.ngayHetHan);
    setNguoiPhuTrach(baselineDraft.nguoiPhuTrach);
    setEmailRaw(baselineDraft.emailRaw);
    setGiaTriTruong({ ...baselineDraft.giaTriTruong });
    setGhiChu(baselineDraft.ghiChu);
    setLoi({ truong: {} });
    setLoiChung(null);
  }, [baselineDraft, draftKey]);

  const xuLyHuyVaXoaNhap = useCallback(() => {
    daLuuHoacHuyRef.current = true;
    xoaBanNhapForm(draftKey);
    onDong();
  }, [draftKey, onDong]);

  const tenDonViDangChon = useMemo(
    () => tuyChonDonVi.find((opt) => opt.value === donViValue)?.label ?? null,
    [donViValue, tuyChonDonVi],
  );

  const goiYTenDoiTuong = useMemo(
    () =>
      taoGoiYTenDoiTuong({
        dinhNghia,
        tenDonViDangChon,
        dichVuHeThongList,
      }),
    [dichVuHeThongList, dinhNghia, tenDonViDangChon],
  );

  const goiYNguoiPhuTrach = useMemo(
    () =>
      taoGoiYNguoiPhuTrach({
        dinhNghia,
        dichVuHeThongList,
      }),
    [dichVuHeThongList, dinhNghia],
  );

  const goiYEmailNhacHan = useMemo(
    () =>
      taoGoiYEmailNhacHan({
        dinhNghia,
        emailNhacHanMacDinh,
        dichVuHeThongList,
      }),
    [dichVuHeThongList, dinhNghia, emailNhacHanMacDinh],
  );

  const goiYTruongDongMap = useMemo(() => {
    const map = new Map<string, ReturnType<typeof taoGoiYTruongDongDichVu>>();
    for (const tr of truongHienThi) {
      if (tr.loai === 'date') continue;
      if (!(laOffice && tr.maTruong === 'goiBanQuyen') && tr.loai === 'select' && tr.tuyChon?.length) {
        continue;
      }
      map.set(
        tr.maTruong,
        taoGoiYTruongDongDichVu({
          maTruong: tr.maTruong,
          placeholder: tr.placeholder,
          danhMucId,
          laOffice,
          dichVuHeThongList,
          mayTinhGoiY,
        }),
      );
    }
    return map;
  }, [danhMucId, dichVuHeThongList, laOffice, mayTinhGoiY, truongHienThi]);

  const coTruongMayDangNhap = useMemo(
    () => truongHienThi.some((tr) => tr.maTruong === 'mayDangNhap'),
    [truongHienThi],
  );
  const khoaDangChonId =
    donViValue !== TOAN_BENH_VIEN_VALUE && !donViValue.startsWith('legacy:') ? donViValue : null;

  useEffect(() => {
    if (!coTruongMayDangNhap) return;
    let active = true;
    void taiMayTinhGoiYTheoKhoa(khoaDangChonId).then((items) => {
      if (active) setMayTinhGoiY(items);
    });
    return () => {
      active = false;
    };
  }, [coTruongMayDangNhap, khoaDangChonId]);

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
        const val = (giaTriTruong[tr.maTruong] ?? '').trim();
        if (tr.batBuoc && !val) {
          nextLoi.truong[tr.maTruong] = `Vui lòng nhập ${tr.nhan.toLowerCase()}.`;
        } else if (val && tr.loai === 'number' && !/^\d+(\.\d+)?$/.test(val)) {
          nextLoi.truong[tr.maTruong] = `${tr.nhan} chỉ được nhập số hợp lệ.`;
        } else if (val && tr.loai === 'email' && !kiemTraEmailHopLe(val)) {
          nextLoi.truong[tr.maTruong] = `${tr.nhan} không đúng định dạng email.`;
        } else if (val && tr.loai === 'url' && !kiemTraUrlHopLe(val)) {
          nextLoi.truong[tr.maTruong] = `${tr.nhan} cần bắt đầu bằng http:// hoặc https://.`;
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

    const mayDangNhapClean = (giaTriTruong.mayDangNhap ?? '').trim() || null;
    const giaTriTruongClean: Record<string, string> = {};
    for (const [k, v] of Object.entries(giaTriTruong)) {
      const trimmed = v.trim();
      if (trimmed) giaTriTruongClean[k] = trimmed;
    }

    const body: TaoDichVuHeThongDto = {
      danhMucDichVuId: danhMucId,
      khoaPhongId,
      donViSuDung,
      tenDoiTuong: tenDoiTuong.trim(),
      thongTinQuanLy: thongTinQuanLy.trim(),
      chiTietPhu: mayDangNhapClean,
      daKichHoat,
      ngayBatDau: ngayBatDau || null,
      ngayHetHan: ngayHetHan || null,
      nguoiPhuTrach: nguoiPhuTrach.trim() || undefined,
      emailThongBao: emailList,
      giaTriTruong: giaTriTruongClean,
      ghiChu: ghiChu.trim() || null,
    };

    setDangGuiNoiBo(true);
    try {
      await onLuu({ id: chinhSua?.id, body });
      daLuuHoacHuyRef.current = true;
      xoaBanNhapForm(draftKey);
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

        {daKhoiPhucBanNhap ? (
          <div
            role="status"
            className="flex items-center justify-between gap-2 rounded-[var(--radius-item)] bg-[var(--primary-soft)] px-3.5 py-2 text-[length:var(--text-caption)] text-[var(--primary)]"
          >
            <span className="min-w-0 font-medium">
              Đang tiếp tục nội dung bạn đã nhập trước đó
            </span>
            <button
              type="button"
              onClick={xuLyXoaBanNhap}
              className="shrink-0 cursor-pointer rounded-[var(--radius-pill)] px-2.5 py-1 font-semibold transition-colors [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--primary-soft-hover)] focus-visible:outline-2 focus-visible:outline-[var(--primary)]"
            >
              Xóa nháp
            </button>
          </div>
        ) : null}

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
                    if (!nextDm.macDinhCoThoiHan) {
                      setNgayHetHan('');
                    } else if (!ngayHetHan) {
                      setNgayHetHan(congNamIso(ngayHienTaiIso, 1));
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
            <MacSuggestInput
              ref={tenRef}
              id={`${formId}-ten`}
              value={tenDoiTuong}
              suggestions={goiYTenDoiTuong}
              ariaLabelSuggestions="Gợi ý tên hệ thống hoặc đối tượng áp dụng"
              placeholder="Ví dụ: Cổng thông tin bệnh viện, Diệt virus toàn viện"
              aria-invalid={Boolean(loi.tenDoiTuong) || undefined}
              aria-describedby={loi.tenDoiTuong ? `${formId}-ten-loi` : undefined}
              onChange={(val) => {
                setTenDoiTuong(val);
                if (loi.tenDoiTuong) setLoi((p) => ({ ...p, tenDoiTuong: undefined }));
              }}
            />
          </FormField>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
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
                placeholder={
                  dinhNghia?.placeholderThongTinChinh || 'Nhập tài khoản, mã bản quyền hoặc tên miền...'
                }
                aria-invalid={Boolean(loi.thongTinQuanLy) || undefined}
                aria-describedby={loi.thongTinQuanLy ? `${formId}-thong-tin-loi` : undefined}
                onChange={(e) => {
                  const val = e.target.value;
                  setThongTinQuanLy(val);
                  if (!chinhSua && !tenDoiTuong.trim() && val.includes('@')) {
                    setTenDoiTuong(val.split('@')[0] ?? '');
                  }
                  if (loi.thongTinQuanLy) setLoi((p) => ({ ...p, thongTinQuanLy: undefined }));
                }}
              />
            </FormField>

            <FormField nhan="Trạng thái sử dụng">
              <MacSelect
                value={daKichHoat ? 'DANG_DUNG' : 'CON_TRONG'}
                searchable={false}
                className="w-full"
                onChange={(val) => setDaKichHoat(val === 'DANG_DUNG')}
                options={[
                  { value: 'DANG_DUNG', label: 'Đang sử dụng' },
                  { value: 'CON_TRONG', label: 'Chưa kích hoạt (còn trống)' },
                ]}
                ariaLabel="Chọn trạng thái sử dụng dịch vụ"
              />
            </FormField>
          </div>

          {truongHienThi.length > 0 ? (
            <div
              className={cn(
                'grid grid-cols-1 gap-3',
                truongHienThi.length > 1 && 'sm:grid-cols-2',
              )}
            >
              {truongHienThi.map((tr, idx) => {
                const laTruongLeCuoi =
                  truongHienThi.length > 1 &&
                  truongHienThi.length % 2 === 1 &&
                  idx === truongHienThi.length - 1;
                const loiTruong = loi.truong[tr.maTruong];
                const fieldInputId = `${formId}-tr-${tr.maTruong}`;
                const loiTruongId = `${formId}-tr-${tr.maTruong}-loi`;
                const dungInputTuDo = laOffice && tr.maTruong === 'goiBanQuyen';
                const goiYTruong = goiYTruongDongMap.get(tr.maTruong) ?? [];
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
                    {!dungInputTuDo && tr.loai === 'select' && tr.tuyChon && tr.tuyChon.length > 0 ? (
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
                      <MacSuggestInput
                        id={fieldInputId}
                        suggestions={goiYTruong}
                        ariaLabelSuggestions={`Gợi ý ${tr.nhan.toLowerCase()}`}
                        kieuNhap={
                          tr.loai === 'number'
                            ? 'so-thap-phan'
                            : tr.loai === 'email'
                              ? 'email'
                              : undefined
                        }
                        type={
                          tr.loai === 'email'
                            ? 'email'
                            : tr.loai === 'url'
                              ? 'url'
                              : 'text'
                        }
                        value={giaTriTruong[tr.maTruong] ?? ''}
                        placeholder={tr.placeholder ?? `Nhập ${tr.nhan.toLowerCase()}...`}
                        aria-invalid={Boolean(loiTruong) || undefined}
                        aria-describedby={loiTruong ? loiTruongId : undefined}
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
                        onBlur={() => {
                          const val = (giaTriTruong[tr.maTruong] ?? '').trim();
                          let err: string | undefined;
                          if (tr.batBuoc && !val) {
                            err = `Vui lòng nhập ${tr.nhan.toLowerCase()}.`;
                          } else if (val && tr.loai === 'number' && !/^\d+(\.\d+)?$/.test(val)) {
                            err = `${tr.nhan} chỉ được nhập số hợp lệ.`;
                          } else if (val && tr.loai === 'email' && !kiemTraEmailHopLe(val)) {
                            err = `${tr.nhan} không đúng định dạng email.`;
                          } else if (val && tr.loai === 'url' && !kiemTraUrlHopLe(val)) {
                            err = `${tr.nhan} cần bắt đầu bằng http:// hoặc https://.`;
                          }
                          setLoi((p) => {
                            const nextTruong = { ...p.truong };
                            if (err) nextTruong[tr.maTruong] = err;
                            else delete nextTruong[tr.maTruong];
                            return { ...p, truong: nextTruong };
                          });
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
          tieuDe="Thời hạn & phụ trách"
          hanhDong={
            <div className="flex flex-wrap items-center gap-0.5">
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
              {ngayHetHan ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="min-h-[28px] md:min-h-[28px] px-2 text-[length:var(--text-caption)] opacity-75"
                  onClick={() => {
                    setNgayHetHan('');
                    setLoi((p) => ({ ...p, ngayHetHan: undefined }));
                  }}
                >
                  Không thời hạn
                </Button>
              ) : null}
            </div>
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

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <FormField nhan="Người phụ trách" htmlFor={`${formId}-phu-trach`}>
              <MacSuggestInput
                id={`${formId}-phu-trach`}
                value={nguoiPhuTrach}
                suggestions={goiYNguoiPhuTrach}
                ariaLabelSuggestions="Gợi ý người phụ trách"
                placeholder="Nhập họ tên người phụ trách"
                onChange={setNguoiPhuTrach}
              />
            </FormField>
            <FormField
              nhan="Email nhận nhắc hạn"
              htmlFor={`${formId}-email`}
              loi={loi.email}
              loiId={`${formId}-email-loi`}
            >
              <MacSuggestInput
                ref={emailRef}
                id={`${formId}-email`}
                value={emailRaw}
                suggestions={goiYEmailNhacHan}
                ariaLabelSuggestions="Gợi ý email nhận nhắc hạn"
                placeholder="email@donvi.vn"
                aria-invalid={Boolean(loi.email) || undefined}
                aria-describedby={loi.email ? `${formId}-email-loi` : undefined}
                onChange={(val) => {
                  setEmailRaw(val);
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
            <div className="divide-y divide-[var(--border)] text-[length:var(--text-caption)]">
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
                      <p className="mt-0.5 text-[var(--text-primary)] opacity-75">{ls.ghiChu}</p>
                    ) : null}
                  </div>
                  <div className="shrink-0 text-right text-[var(--text-primary)] opacity-75 tabular-nums">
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
            variant="control"
            onClick={xuLyHuyVaXoaNhap}
            disabled={dangBan}
            className="min-w-[80px] font-medium"
          >
            Hủy
          </Button>
          <Button
            type="submit"
            variant="primary"
            dangTai={dangBan}
            className="min-w-[126px]">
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
  macDinhKhoaPhongId,
  macDinhDanhMucId,
  danhMucDichVu,
  khoaPhongList,
  dichVuHeThongList,
  emailNhacHanMacDinh,
  ngayHienTaiIso,
  dangLuu = false,
  loiServer,
  onLuu,
}: DichVuHeThongDialogProps) {
  const item = useDialogValue(chinhSua, open);
  const latchedKhoaId = useDialogValue(macDinhKhoaPhongId, open);
  const latchedDmId = useDialogValue(macDinhDanhMucId, open);
  const sessionKey = useDialogSessionKey(
    open,
    item?.id ?? `them-ht-${latchedKhoaId ?? 'all'}-${latchedDmId ?? 'def'}`,
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        choPhepThuKhiDangNhap
        onOpenAutoFocus={(e) => {
          e.preventDefault();
          (e.currentTarget as HTMLElement).focus();
        }}
        className="flex max-w-[var(--popup-w-form-md)] flex-col overflow-hidden p-0"
      >
        <DialogScrollEdge viTri="top" />
        <DialogHeader className="pointer-events-none absolute inset-x-0 top-0 z-20 mb-0 px-4 pb-2 pt-3.5 pr-12 sm:px-4 sm:pt-3.5 sm:pr-12">
          <DialogTitle className="truncate pr-12">
            {item ? `Cập nhật ${item.tenDoiTuong}` : 'Thêm dịch vụ khoa / hệ thống'}
          </DialogTitle>
          <DialogDescription className="sr-only">
            Quản lý tài khoản, máy đăng nhập, thời hạn và người phụ trách cho dịch vụ đơn vị hoặc toàn bệnh viện
          </DialogDescription>
        </DialogHeader>
        <DichVuHeThongFormNoiDung
          key={sessionKey}
          chinhSua={item}
          macDinhKhoaPhongId={latchedKhoaId}
          macDinhDanhMucId={latchedDmId}
          danhMucDichVu={danhMucDichVu}
          khoaPhongList={khoaPhongList}
          dichVuHeThongList={dichVuHeThongList}
          emailNhacHanMacDinh={emailNhacHanMacDinh}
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

type TrangThaiIconEmail = 'THANH_CONG' | 'DANG_CHO' | 'THAT_BAI';

/**
 * Biểu tượng phong bì vector nét gốc (từ bộ Gmail-Net-Goc) theo 3 trạng thái gửi email:
 * - THANH_CONG: dấu tích xanh
 * - DANG_CHO: đồng hồ xám
 * - THAT_BAI: dấu nhân xám đậm
 * Dùng `useId()` cho clipPath để an toàn khi hiển thị nhiều thẻ trong cùng danh sách,
 * tự thích ứng tương phản trên cả Chế độ sáng và Chế độ tối.
 */
const IconTrangThaiGuiEmail = memo(function IconTrangThaiGuiEmail({
  trangThai,
  className,
}: {
  trangThai: TrangThaiIconEmail;
  className?: string;
}) {
  const rawId = useId();
  const clipId = `ql-mail-clip-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 40 40"
      aria-hidden="true"
      className={cn('h-10 w-10 shrink-0 text-[var(--mail-status-glyph)]', className)}
    >
      <defs>
        <clipPath id={clipId}>
          <path
            clipRule="evenodd"
            d="M0 0H40V40H0ZM22.4 28.2a8.6 8.6 0 1 0 17.2 0a8.6 8.6 0 1 0-17.2 0Z"
          />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clipId})`}>
        <g transform="translate(.29 .14) scale(1.515)">
          <g
            fill="none"
            stroke="currentColor"
            strokeWidth="1.43"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M18.682 3.886L5.318 3.886C3.932 3.886 2.763 4.552 2.096 5.598L1.705 6.42C1.572 6.818 1.5 7.25 1.5 7.705L1.5 16.295C1.5 18.472 3.142 20.114 5.318 20.114L18.682 20.114C20.858 20.114 22.5 18.472 22.5 16.295L22.5 7.705C22.5 7.25 22.428 6.818 22.295 6.42L21.904 5.598C21.237 4.552 20.068 3.886 18.682 3.886Z" />
            <path d="M2.44 6.28L10.549 11.389Q12 12.477 13.451 11.389L21.56 6.28" />
          </g>
        </g>
      </g>

      {trangThai === 'THANH_CONG' ? (
        <g transform="translate(31 28.2) scale(1.35) translate(-17.143 -16.804)">
          <path
            className="fill-[var(--mail-status-success)]"
            d="M17.143 22.161C20.102 22.161 22.5 19.763 22.5 16.804C22.5 13.846 20.102 11.448 17.143 11.448C14.185 11.448 11.787 13.846 11.787 16.804C11.787 19.763 14.185 22.161 17.143 22.161Z"
          />
          <path
            fill="var(--text-on-primary)"
            d="M16.058 17.9L19.974 14.004Q20.027 13.952 20.088 13.911Q20.15 13.87 20.218 13.842Q20.286 13.814 20.358 13.8Q20.431 13.785 20.505 13.786Q20.578 13.786 20.651 13.8Q20.723 13.815 20.791 13.843Q20.859 13.872 20.92 13.913Q20.982 13.954 21.034 14.006Q21.086 14.059 21.126 14.12Q21.167 14.182 21.195 14.25Q21.223 14.318 21.238 14.39Q21.252 14.463 21.252 14.537Q21.251 14.61 21.237 14.683Q21.222 14.755 21.194 14.823Q21.165 14.891 21.124 14.952Q21.083 15.014 21.031 15.066L16.582 19.492L16.581 19.493Q16.475 19.598 16.337 19.654Q16.199 19.711 16.05 19.71Q15.901 19.709 15.763 19.651Q15.626 19.593 15.521 19.487L13.433 17.377Q13.381 17.324 13.341 17.263Q13.3 17.201 13.272 17.133Q13.244 17.064 13.23 16.992Q13.216 16.92 13.217 16.846Q13.217 16.772 13.232 16.7Q13.247 16.627 13.275 16.559Q13.304 16.491 13.345 16.43Q13.386 16.369 13.439 16.317Q13.545 16.213 13.683 16.156Q13.821 16.1 13.97 16.101Q14.119 16.102 14.256 16.159Q14.393 16.217 14.498 16.323L16.058 17.9Z"
          />
        </g>
      ) : trangThai === 'DANG_CHO' ? (
        <g transform="translate(31 28.2) scale(1.35) translate(-16.167 -17.155)">
          <path
            className="fill-[var(--mail-status-pending)]"
            d="M16.167 22.5C19.119 22.5 21.511 20.107 21.511 17.155C21.511 14.204 19.119 11.811 16.167 11.811C13.215 11.811 10.822 14.204 10.822 17.155C10.822 20.107 13.215 22.5 16.167 22.5Z"
          />
          <path
            fill="var(--text-on-primary)"
            d="M16.846 16.75L18.754 17.781Q18.873 17.845 18.959 17.95Q19.044 18.054 19.083 18.184Q19.121 18.313 19.107 18.448Q19.094 18.582 19.029 18.701Q18.998 18.76 18.955 18.812Q18.912 18.863 18.86 18.905Q18.808 18.948 18.749 18.979Q18.69 19.01 18.626 19.029Q18.562 19.048 18.495 19.055Q18.429 19.061 18.362 19.054Q18.296 19.047 18.232 19.028Q18.168 19.008 18.109 18.976L15.844 17.753Q15.763 17.71 15.697 17.646Q15.63 17.582 15.583 17.503Q15.536 17.425 15.512 17.336Q15.487 17.247 15.487 17.155L15.487 13.894Q15.487 13.827 15.501 13.762Q15.514 13.696 15.539 13.634Q15.565 13.572 15.602 13.517Q15.639 13.461 15.686 13.414Q15.734 13.367 15.789 13.329Q15.845 13.292 15.907 13.267Q15.969 13.241 16.034 13.228Q16.1 13.215 16.167 13.215Q16.234 13.215 16.299 13.228Q16.365 13.241 16.427 13.267Q16.489 13.292 16.544 13.329Q16.6 13.367 16.647 13.414Q16.695 13.461 16.732 13.517Q16.769 13.572 16.795 13.634Q16.82 13.696 16.833 13.762Q16.846 13.827 16.846 13.894L16.846 16.75Z"
          />
        </g>
      ) : (
        <g transform="translate(31 28.2) scale(1.35) translate(-16.167 -17.155)">
          <path
            className="fill-[var(--error-solid)]"
            d="M16.167 22.5C19.119 22.5 21.511 20.107 21.511 17.155C21.511 14.204 19.119 11.811 16.167 11.811C13.215 11.811 10.822 14.204 10.822 17.155C10.822 20.107 13.215 22.5 16.167 22.5Z"
          />
          <path
            fill="var(--text-on-primary)"
            d="M17.352 17.155L18.777 18.581Q18.895 18.698 18.959 18.852Q19.023 19.006 19.023 19.173Q19.023 19.34 18.959 19.494Q18.895 19.648 18.777 19.766Q18.659 19.883 18.505 19.947Q18.351 20.011 18.185 20.011Q18.018 20.011 17.864 19.947Q17.71 19.883 17.592 19.766L16.167 18.34L14.742 19.766Q14.624 19.883 14.47 19.947Q14.316 20.011 14.149 20.011Q13.983 20.011 13.829 19.947Q13.675 19.883 13.557 19.766Q13.439 19.648 13.375 19.494Q13.311 19.34 13.311 19.173Q13.311 19.006 13.375 18.852Q13.439 18.698 13.557 18.581L14.982 17.155L13.557 15.73Q13.498 15.672 13.452 15.603Q13.407 15.535 13.375 15.458Q13.343 15.382 13.327 15.301Q13.311 15.22 13.311 15.138Q13.311 15.055 13.327 14.974Q13.343 14.893 13.375 14.817Q13.407 14.741 13.452 14.672Q13.498 14.604 13.557 14.545Q13.615 14.487 13.684 14.441Q13.752 14.395 13.829 14.364Q13.905 14.332 13.986 14.316Q14.067 14.3 14.149 14.3Q14.232 14.3 14.313 14.316Q14.394 14.332 14.47 14.364Q14.546 14.395 14.615 14.441Q14.683 14.487 14.742 14.545L16.167 15.97L17.592 14.545Q17.71 14.427 17.864 14.364Q18.018 14.3 18.185 14.3Q18.351 14.3 18.505 14.364Q18.659 14.427 18.777 14.545Q18.895 14.663 18.959 14.817Q19.023 14.971 19.023 15.138Q19.023 15.304 18.959 15.458Q18.895 15.612 18.777 15.73L17.352 17.155Z"
          />
        </g>
      )}
    </svg>
  );
});

export interface LichSuGuiGmailDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  lichSuGuiGmail: ReadonlyArray<BanGhiGuiGmail>;
}

export function LichSuGuiGmailDialog({
  open,
  onOpenChange,
  lichSuGuiGmail,
}: LichSuGuiGmailDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="mac-grouped-modal flex max-w-[var(--popup-w-md)] flex-col overflow-hidden p-0">
        <DialogScrollEdge viTri="top" />
        <DialogHeader className="pointer-events-none absolute inset-x-0 top-0 z-20 mb-0 px-4 pb-2 pt-3.5 pr-12 sm:px-4 sm:pt-3.5 sm:pr-12">
          <DialogTitle className="truncate pr-12">
            Lịch sử gửi email nhắc ({dinhDangSo(lichSuGuiGmail.length)})
          </DialogTitle>
          <DialogDescription className="sr-only">
            Danh sách các lần gửi thử và email nhắc gia hạn dịch vụ đã gửi qua Gmail
          </DialogDescription>
        </DialogHeader>
        <div className="mac-scroll-clean min-h-0 flex-1 overflow-y-auto overscroll-contain px-3.5 pb-6 pt-[56px] sm:px-4">
          {lichSuGuiGmail.length === 0 ? (
            <EmptyState
              minhHoa="trang-thai/email-nhac"
              tieuDe="Chưa có email nhắc nào"
              moTa="Các lần gửi thử và email nhắc gia hạn dịch vụ sẽ được ghi lại tại đây."
              className="!rounded-none !bg-transparent !shadow-none min-h-[260px]"
            />
          ) : (
            <div className="flex flex-col gap-3">
              {lichSuGuiGmail.map((log: BanGhiGuiGmail) => {
                const ttGui = NHAN_TRANG_THAI_GUI_GMAIL[log.trangThaiGui];
                const cheDo = NHAN_CHE_DO_GUI_GMAIL[log.cheDoGui];
                return (
                  <article
                    key={log.id}
                    className="grid grid-cols-[40px_minmax(0,1fr)] items-center gap-x-3.5 rounded-[var(--radius-field)] bg-[var(--right-sheet-card-bg)] px-4 py-3 text-left"
                  >
                    <IconTrangThaiGuiEmail trangThai={log.trangThaiGui} />
                    <div className="min-w-0 space-y-1.5">
                      <div className="flow-root">
                        <TonePillBadge
                          nhan={ttGui.nhan}
                          tone={ttGui.tone}
                          className="float-right -mt-0.5 ml-2.5"
                        />
                        <h3 className="[text-wrap:wrap] text-[length:var(--text-body)] font-semibold leading-snug tracking-[-0.01em] text-[var(--text-primary)] [overflow-wrap:anywhere]">
                          {log.tieuDe}
                        </h3>
                      </div>
                      <p className="text-[length:var(--text-body)] leading-snug text-[var(--text-primary)] opacity-80 [overflow-wrap:anywhere]">
                        Đến: <bdi>{log.emailNhan.join(', ')}</bdi>
                      </p>
                      <p className="flex flex-wrap items-center gap-x-1.5 text-[length:var(--text-caption)] tabular-nums text-[var(--text-primary)] opacity-65 sm:text-[length:var(--text-caption-sm)]">
                        <time dateTime={log.thoiGianGuiIso}>
                          {dinhDangNgayGio(log.thoiGianGuiIso)}
                        </time>
                        <span aria-hidden="true">·</span>
                        <span>{cheDo}</span>
                      </p>
                      {log.trangThaiGui === 'THAT_BAI' && log.thongBaoLoi ? (
                        <p className="text-[length:var(--text-caption)] leading-snug text-[var(--error)] [overflow-wrap:anywhere]">
                          {log.thongBaoLoi}
                        </p>
                      ) : null}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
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
  dangHienThiMobile?: boolean;
  soLuongCanGuiGmail?: number;
  onGuiNhacHangLoat?: () => void;
  moCauHinh: boolean;
  onMoCauHinhChange: (open: boolean) => void;
  moLichSuGmail?: boolean;
  onMoLichSuGmailChange?: (open: boolean) => void;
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

export const NhacHanGmailPanel = memo(function NhacHanGmailPanel({
  store,
  khoaPhongList,
  ngayHienTaiIso,
  coQuyenQuanLy,
  coQuyenCauHinh,
  dangHienThiMobile = true,
  soLuongCanGuiGmail = 0,
  onGuiNhacHangLoat,
  moCauHinh,
  onMoCauHinhChange,
  moLichSuGmail: moLichSuGmailProp,
  onMoLichSuGmailChange,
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
}: NhacHanGmailPanelProps) {
  const [tuKhoa, setTuKhoa] = useState('');
  const [locMocId, setLocMocId] = useState<string>('TAT_CA');
  const [locDichVuId, setLocDichVuId] = useState<string>('TAT_CA');
  const [moLocMobile, setMoLocMobile] = useState(false);
  const [moLocDesktop, setMoLocDesktop] = useState(false);
  const [dangSuaHeThong, setDangSuaHeThong] = useState<DichVuHeThong | null>(null);
  const [mucCanXoa, setMucCanXoa] = useState<MucTheoDoiHan | null>(null);
  const [moLichSuNoiBo, setMoLichSuNoiBo] = useState(false);
  const moLichSuGmail = moLichSuGmailProp ?? moLichSuNoiBo;
  const datMoLichSuGmail = onMoLichSuGmailChange ?? setMoLichSuNoiBo;

  const { openSearch: moTimKiemHeader } = useMobileHeaderSearch(
    dangHienThiMobile
      ? {
          value: tuKhoa,
          placeholder: 'Tìm dịch vụ, đơn vị...',
          ariaLabel: 'Tìm dịch vụ theo thời hạn',
          onValueChange: setTuKhoa,
          onClear: () => setTuKhoa(''),
        }
      : null,
  );

  const smtpSanSang = store.trangThaiSmtp.sanSangGui;

  const danhSachHan = useMemo(
    () => layDanhSachTheoDoiHan(store, ngayHienTaiIso),
    [store, ngayHienTaiIso],
  );

  const tuyChonMoc = useMemo(() => {
    const sapXep = [...store.cauHinhNhacHan.mocCanhBao].sort(
      (a, b) => a.soNgayToiDa - b.soNgayToiDa,
    );
    return [
      { value: 'TAT_CA', label: 'Tất cả', triggerLabel: 'Thời hạn' },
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
      { value: 'TAT_CA', label: 'Tất cả', triggerLabel: 'Dịch vụ' },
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

  const isMobile = useIsMobile();
  const soBoLocMobile = (locMocId !== 'TAT_CA' ? 1 : 0) + (locDichVuId !== 'TAT_CA' ? 1 : 0);

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3">
      {dangHienThiMobile ? (
        <MobileTopPillActions>
          <MobileTopPillButton ariaLabel="Tìm dịch vụ theo thời hạn" onClick={moTimKiemHeader}>
            <Search className="h-[19px] w-[19px]" aria-hidden="true" />
          </MobileTopPillButton>
          <MobileTopPillButton
            ariaLabel="Bộ lọc theo dõi thời hạn"
            badgeCount={soBoLocMobile}
            onClick={() => setMoLocMobile(true)}
          >
            <Filter filled={soBoLocMobile > 0} className="h-[19px] w-[19px]" aria-hidden="true" />
          </MobileTopPillButton>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <MobileTopPillButton ariaLabel="Tùy chọn nhắc hạn" title="Tùy chọn khác">
                <MoreVertical className="h-[19px] w-[19px]" aria-hidden="true" />
              </MobileTopPillButton>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" sideOffset={8} className="z-[70] w-[240px]">
              {coQuyenQuanLy && soLuongCanGuiGmail > 0 && onGuiNhacHangLoat ? (
                <DropdownMenuItem
                  disabled={!smtpSanSang}
                  onSelect={() => {
                    if (smtpSanSang) onGuiNhacHangLoat();
                  }}
                >
                  <Bell className="h-4 w-4 shrink-0 text-[var(--primary)]" aria-hidden="true" />
                  <span className="truncate">
                    Gửi nhắc ({dinhDangSo(soLuongCanGuiGmail)})
                  </span>
                </DropdownMenuItem>
              ) : null}
              <DropdownMenuItem onSelect={() => datMoLichSuGmail(true)}>
                <History className="h-4 w-4 shrink-0 text-[var(--text-primary)]" aria-hidden="true" />
                <span className="truncate">
                  Lịch sử gửi email ({dinhDangSo(store.lichSuGuiGmail.length)})
                </span>
              </DropdownMenuItem>
              {coQuyenCauHinh ? (
                <DropdownMenuItem onSelect={() => onMoCauHinhChange(true)}>
                  <Settings2 className="h-4 w-4 shrink-0 text-[var(--text-primary)]" aria-hidden="true" />
                  <span>Cấu hình nhắc hạn</span>
                </DropdownMenuItem>
              ) : null}
            </DropdownMenuContent>
          </DropdownMenu>
        </MobileTopPillActions>
      ) : null}

      <MobileBottomSheet
        open={moLocMobile}
        onOpenChange={setMoLocMobile}
        title="Lọc theo dõi thời hạn"
        footer={
          <div className="flex items-center gap-2.5">
            {soBoLocMobile > 0 ? (
              <Button
                type="button"
                variant="outline"
                size="lg"
                className="flex-1 rounded-full"
                onClick={() => {
                  setLocMocId('TAT_CA');
                  setLocDichVuId('TAT_CA');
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
          <TableFilterField label="Mức cảnh báo">
            <MacSelect
              size="md"
              searchable={false}
              value={locMocId}
              onChange={setLocMocId}
              options={tuyChonMoc}
              ariaLabel="Lọc theo mức cảnh báo thời hạn"
              className="w-full"
            />
          </TableFilterField>
          <TableFilterField label="Loại dịch vụ">
            <MacSelect
              size="md"
              searchable={false}
              value={locDichVuId}
              onChange={setLocDichVuId}
              options={tuyChonDichVu}
              ariaLabel="Lọc theo loại dịch vụ"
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
            placeholder="Tìm dịch vụ, đơn vị..."
            aria-label="Tìm dịch vụ theo thời hạn"
          />
        }
        filter={
          <>
            {!smtpSanSang ? (
              <div className="inline-flex items-center gap-1.5 rounded-full bg-[var(--warning-soft)] px-2.5 py-1 text-[length:var(--text-caption)] font-normal text-[var(--warning)]">
                <span>Chưa cấu hình Gmail</span>
                {coQuyenCauHinh ? (
                  <button
                    type="button"
                    onClick={() => onMoCauHinhChange(true)}
                    className="inline-flex cursor-pointer items-center gap-1 font-medium underline decoration-current/50 underline-offset-2 hover:decoration-current focus-visible:outline-2 focus-visible:outline-[var(--primary)]"
                  >
                    <Settings2 className="h-3 w-3" aria-hidden="true" />
                    <span>Cấu hình</span>
                  </button>
                ) : null}
              </div>
            ) : null}

            {locMocId !== 'TAT_CA' || locDichVuId !== 'TAT_CA' ? (
              <TableClearFilterButton
                onClick={() => {
                  setLocMocId('TAT_CA');
                  setLocDichVuId('TAT_CA');
                }}
              />
            ) : null}
            <TableFilterButton
              title="Bộ lọc nhắc hạn"
              open={moLocDesktop}
              onOpenChange={setMoLocDesktop}
              activeCount={soBoLocMobile}
              onReset={() => {
                setLocMocId('TAT_CA');
                setLocDichVuId('TAT_CA');
              }}
            >
              <TableFilterField label="Mức cảnh báo">
                <MacSelect
                  size="md"
                  searchable={false}
                  value={locMocId}
                  onChange={setLocMocId}
                  options={tuyChonMoc}
                  ariaLabel="Lọc theo mức cảnh báo thời hạn"
                  className="w-full"
                />
              </TableFilterField>
              <TableFilterField label="Loại dịch vụ">
                <MacSelect
                  size="md"
                  searchable={false}
                  value={locDichVuId}
                  onChange={setLocDichVuId}
                  options={tuyChonDichVu}
                  ariaLabel="Lọc theo loại dịch vụ"
                  className="w-full"
                />
              </TableFilterField>
            </TableFilterButton>
          </>
        }
      />

      <div className="flex items-center justify-between gap-2 px-1 text-[length:var(--text-caption)] tabular-nums text-[var(--text-primary)] md:hidden">
        <span className="truncate font-medium opacity-75">
          {`${dinhDangSo(danhSachLoc.length)} mục theo dõi`}
        </span>
        {(soBoLocMobile > 0 || Boolean(tuKhoa.trim())) ? (
          <button
            type="button"
            onClick={() => {
              setTuKhoa('');
              setLocMocId('TAT_CA');
              setLocDichVuId('TAT_CA');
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
            minhHoa={danhSachHan.length === 0 ? 'trang-thai/thoi-han' : 'bo-loc/thoi-han'}
            tieuDe={
              danhSachHan.length === 0
                ? 'Chưa có dịch vụ theo dõi thời hạn'
                : 'Không có dịch vụ phù hợp'
            }
            moTa={
              danhSachHan.length === 0
                ? 'Các dịch vụ nhân viên có ngày hết hạn và dịch vụ hệ thống sẽ hiển thị tập trung tại đây.'
                : 'Thử đổi từ khóa hoặc nhấn "Đặt lại" để xem toàn bộ danh sách.'
            }
            hanhDong={
              coLoc ? (
                <TableClearFilterButton
                  variant="control"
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
                  <span>Thêm lịch hạn</span>
                </Button>
              ) : undefined
            }
            className="!rounded-none !bg-transparent !shadow-none min-h-[260px] md:min-h-[calc(100dvh-250px)] lg:min-h-0"
          />
        ) : !isMobile ? (
            /* Bảng Desktop */
            <div className="mac-scroll-clean hidden min-h-0 flex-1 overflow-x-auto bg-[var(--bg-canvas)] md:block lg:overflow-auto lg:overscroll-contain">
              <DataTable className="thoi-han-clean-table table-fixed min-w-[960px]">
                <DataTableHead>
                  <tr>
                    <DataTableTh className="pl-4 pr-4 lg:pl-6 xl:pr-5">Dịch vụ</DataTableTh>
                    <DataTableTh className="w-[164px] px-3.5 xl:w-[184px] xl:px-5">
                      Thời hạn
                    </DataTableTh>
                    <DataTableTh className="w-[144px] px-3.5 xl:w-[164px] xl:px-5">
                      Trạng thái
                    </DataTableTh>
                    <DataTableTh
                      className={
                        coQuyenQuanLy
                          ? 'w-[196px] px-3.5 xl:w-[20%] xl:px-5'
                          : 'w-[240px] pl-3.5 pr-4 xl:w-[26%] xl:pl-5 xl:pr-6'
                      }
                    >
                      Phụ trách
                    </DataTableTh>
                    {coQuyenQuanLy ? (
                      <DataTableTh className="w-[172px] whitespace-nowrap pl-3 pr-4 text-right xl:w-[184px] xl:pl-4 xl:pr-6">
                        Thao tác
                      </DataTableTh>
                    ) : null}
                  </tr>
                </DataTableHead>
                <DataTableBody>
                  {(() => {
                    const coDongXoaHeThong = danhSachLoc.some(
                      (it) => it.nguon === 'HE_THONG' && Boolean(it.dichVuHeThongId),
                    );
                    return danhSachLoc.map((item) => {
                    const conLai = dinhDangThoiGianConLai(item.ngayHetHan, ngayHienTaiIso);
                    const emailTomTat = formatEmailHienThi(item.emailThongBao);
                    const hienThongTinNgan =
                      item.nguon === 'HE_THONG' &&
                      item.thongTinQuanLy !== '—' &&
                      item.thongTinQuanLy.length <= 42;
                    const laEmailPhu = hienThongTinNgan && item.thongTinQuanLy.includes('@');
                    const dongPhuDichVu =
                      hienThongTinNgan && !laEmailPhu
                        ? `${item.donVi} · ${item.thongTinQuanLy}`
                        : item.donVi;

                    return (
                      <DataTableRow key={item.key}>
                        <DataTableTd className="py-3.5 pl-4 pr-4 lg:pl-6 xl:pr-5">
                          <div className="flex min-w-0 items-center gap-3.5">
                            <IconDichVuCntt
                              tenDichVu={item.tenDichVu}
                              maDichVu={item.maDichVu}
                              size={28}
                            />
                            <div className="min-w-0 flex-1">
                              <div
                                title={`${item.tenDichVu} | ${item.doiTuong}`}
                                className="flex min-w-0 items-center gap-2 text-[length:var(--text-body)] font-semibold leading-snug text-[var(--text-primary)]"
                              >
                                <span className="max-w-[52%] shrink-0 truncate">
                                  {item.tenDichVu}
                                </span>
                                <span
                                  aria-hidden="true"
                                  className="h-3.5 w-px shrink-0 bg-[color-mix(in_srgb,var(--text-primary)_28%,transparent)]"
                                />
                                <span className="min-w-0 truncate">{item.doiTuong}</span>
                              </div>
                              {laEmailPhu ? (
                                <div
                                  title={`${item.donVi} · ${item.thongTinQuanLy}`}
                                  className="mt-0.5 flex min-w-0 items-center gap-x-2.5 text-[length:var(--text-caption)] leading-snug text-[var(--text-primary)]"
                                >
                                  <span className="min-w-0 truncate opacity-65">{item.donVi}</span>
                                  <span className="inline-flex max-w-[54%] shrink-0 items-center gap-1.5">
                                    <IconThuDienTuNho size={16} />
                                    <span className="truncate opacity-65">
                                      {item.thongTinQuanLy}
                                    </span>
                                  </span>
                                </div>
                              ) : (
                                <p
                                  title={
                                    item.thongTinQuanLy !== '—'
                                      ? `${item.donVi} · ${item.thongTinQuanLy}`
                                      : item.donVi
                                  }
                                  className="mt-0.5 truncate text-[length:var(--text-caption)] leading-snug text-[var(--text-primary)] opacity-65"
                                >
                                  {dongPhuDichVu}
                                </p>
                              )}
                            </div>
                          </div>
                        </DataTableTd>

                        <DataTableTd className="whitespace-nowrap px-3.5 py-3.5 xl:px-5">
                          <p className="text-[length:var(--text-label)] font-normal leading-snug text-[var(--text-primary)] opacity-80 tabular-nums">
                            Hết hạn {dinhDangNgayIso(item.ngayHetHan)}
                          </p>
                          <p
                            className={cn(
                              'mt-0.5 text-[length:var(--text-label)] font-semibold leading-snug tabular-nums',
                              conLai.mucDo === 'danger' && 'text-[var(--error)]',
                              conLai.mucDo === 'warning' && 'text-[var(--warning)]',
                              conLai.mucDo === 'info' && 'text-[var(--info)]',
                              conLai.mucDo === 'ok' && 'text-[var(--success)]',
                            )}
                          >
                            {conLai.nhan}
                          </p>
                        </DataTableTd>

                        <DataTableTd className="whitespace-nowrap px-3.5 py-3.5 xl:px-5">
                          <MucCanhBaoHanBadge muc={item.mucCanhBao} />
                        </DataTableTd>

                        <DataTableTd
                          className={cn(
                            'px-3.5 py-3.5 xl:px-5',
                            !coQuyenQuanLy && 'pr-4 lg:pr-6',
                          )}
                        >
                          <p className="truncate text-[length:var(--text-label)] font-semibold leading-snug text-[var(--text-primary)]">
                            {item.nguoiPhuTrach || '—'}
                          </p>
                          {emailTomTat ? (
                            <p
                              title={item.emailThongBao.join(', ')}
                              className="mt-0.5 truncate text-[length:var(--text-caption)] leading-snug text-[var(--text-primary)] opacity-65"
                            >
                              {emailTomTat}
                            </p>
                          ) : null}
                        </DataTableTd>

                        {coQuyenQuanLy ? (
                          <DataTableTd className="whitespace-nowrap py-3.5 pl-3 pr-4 text-right xl:pl-4 xl:pr-6">
                            <div className="inline-flex items-center justify-end gap-0.5">
                              {item.mucCanhBao.mocId !== 'con-han' ? (
                                <>
                                  <TableActionIconButton
                                    tooltip="Gia hạn thêm 1 năm"
                                    nhan={`Gia hạn ${item.tenDichVu} cho ${item.doiTuong}`}
                                    icon={<RefreshCw className="h-4 w-4" aria-hidden="true" />}
                                    onClick={() => onGiaHanNhanh(item)}
                                  />
                                  <NutGuiNhacVoiTrangThai
                                    item={item}
                                    smtpSanSang={smtpSanSang}
                                    iconClassName="h-4 w-4"
                                    onGui={() => onGuiNhacGmail(item)}
                                  />
                                </>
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
                              ) : coDongXoaHeThong ? (
                                <span
                                  aria-hidden="true"
                                  className="inline-block h-[var(--control-h-action-sm)] w-[var(--control-h-action-sm)] shrink-0"
                                />
                              ) : null}
                            </div>
                          </DataTableTd>
                        ) : null}
                      </DataTableRow>
                    );
                  });
                  })()}
                </DataTableBody>
              </DataTable>
            </div>
        ) : (
            /* Danh sách Mobile — thẻ trắng chia đầu/thân/chân thoáng, icon 2 màu MyDNC chuẩn */
            <div className="flex-1 space-y-3 md:hidden">
              {danhSachLoc.map((item) => {
                const conLai = dinhDangThoiGianConLai(item.ngayHetHan, ngayHienTaiIso);
                const emailTomTat = formatEmailHienThi(item.emailThongBao);
                const emailHienThiMobile =
                  item.nguon === 'HE_THONG' && item.thongTinQuanLy.includes('@')
                    ? item.thongTinQuanLy
                    : emailTomTat;
                const khopMaDoiTuong = item.doiTuong.match(/^(.+?)\s+(\([^()]+\))$/);
                const tenDoiTuong = khopMaDoiTuong ? khopMaDoiTuong[1] : item.doiTuong;
                const maDoiTuong = khopMaDoiTuong ? khopMaDoiTuong[2] : null;
                return (
                  <article
                    key={item.key}
                    className="rounded-[var(--radius-card-sheet)] bg-[var(--tg-mobile-card)] px-4 pt-3.5 pb-2.5 shadow-[var(--tg-card-shadow)]"
                  >
                    <div className="flex items-center justify-between gap-2.5 border-b border-[var(--tg-mobile-hairline)] pb-3">
                      <div className="flex min-w-0 flex-1 items-center gap-2.5">
                        <IconDichVuCntt
                          tenDichVu={item.tenDichVu}
                          maDichVu={item.maDichVu}
                          size={24}
                        />
                        <h3 className="min-w-0 truncate text-[length:var(--text-subheading)] font-semibold leading-snug text-[var(--text-primary)]">
                          {item.tenDichVu}
                        </h3>
                      </div>
                      <MucCanhBaoHanBadge muc={item.mucCanhBao} />
                    </div>

                    <div className="pt-3">
                      <p className="text-[length:var(--text-body)] leading-snug text-[var(--text-primary)] [overflow-wrap:anywhere]">
                        <span className="font-semibold">{tenDoiTuong}</span>
                        {maDoiTuong ? (
                          <span className="ml-1.5 font-normal opacity-65 tabular-nums">
                            {maDoiTuong}
                          </span>
                        ) : null}
                      </p>
                      <p className="mt-1 text-[length:var(--text-caption)] leading-snug text-[var(--text-primary)] opacity-70 [overflow-wrap:anywhere]">
                        {item.donVi}
                      </p>
                      {emailHienThiMobile ? (
                        <div className="mt-1.5 flex min-w-0 items-center gap-1.5 text-[length:var(--text-caption)] leading-snug text-[var(--text-primary)]">
                          <IconThuDienTuNho size={15} />
                          <span className="min-w-0 truncate opacity-70">{emailHienThiMobile}</span>
                        </div>
                      ) : null}

                      <div className="mt-3.5 space-y-0.5 tabular-nums">
                        <p className="text-[length:var(--text-caption)] leading-snug text-[var(--text-primary)] opacity-75">
                          Hết hạn {dinhDangNgayIso(item.ngayHetHan)}
                        </p>
                        <p
                          className={cn(
                            'text-[length:var(--text-label)] font-semibold leading-snug',
                            conLai.mucDo === 'danger' && 'text-[var(--error)]',
                            conLai.mucDo === 'warning' && 'text-[var(--warning)]',
                            conLai.mucDo === 'info' && 'text-[var(--info)]',
                            conLai.mucDo === 'ok' && 'text-[var(--success)]',
                          )}
                        >
                          {conLai.nhan}
                        </p>
                      </div>
                    </div>

                    {coQuyenQuanLy ? (
                      <div className="mt-2.5 flex items-center justify-end gap-1">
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
                  </article>
                );
              })}
            </div>
        )}

      </div>

      <LichSuGuiGmailDialog
        open={moLichSuGmail}
        onOpenChange={datMoLichSuGmail}
        lichSuGuiGmail={store.lichSuGuiGmail}
      />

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
        dichVuHeThongList={store.dichVuHeThong}
        emailNhacHanMacDinh={store.cauHinhNhacHan.emailNhanMacDinh}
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
        tieuDe={mucCanXoa ? `Xóa "${mucCanXoa.doiTuong}"?` : 'Xóa dịch vụ?'}
        moTa={
          mucCanXoa
            ? `Gỡ ${mucCanXoa.tenDichVu} khỏi danh sách theo dõi hạn.`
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
});

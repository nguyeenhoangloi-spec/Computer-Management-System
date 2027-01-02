'use client';

import {
  MUC_THOI_GIAN_MUON,
  TINH_TRANG_TRA_THIET_BI,
  type PhieuMuonThietBiCnttItem,
  type TinhTrangTraThietBi,
} from '@qltsbv/types';
import { useId, useRef, useState } from 'react';
import { ThietBiCnttRowIcon } from '@/components/icons/mobile-row-icons';
import {
  AlertTriangle,
  Calendar,
  Clock,
  FileText,
  Hash,
  ShieldCheck,
} from '@/components/icons/qltsbv-icons';
import { AppDialogButton } from '@/components/ui/app-dialog';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  useDialogSessionKey,
  useDialogValue,
} from '@/components/ui/dialog';
import { AnimatedErrorBanner, InlineFieldError } from '@/components/ui/form-section';
import { MacDatePicker } from '@/components/ui/mac-date-picker';
import { MacFluidDisclosure } from '@/components/ui/mac-fluid-disclosure';
import { MacSegmentedControl } from '@/components/ui/segmented-control';
import { dinhDangNgayIso } from '@/lib/dich-vu-cntt/types';
import { dinhDangSo } from '@/lib/format';
import { cn } from '@/lib/utils';

export interface TraThietBiFormPayload {
  ngayTraThucTe: string;
  soLuongTra: number;
  tinhTrangLucTra: TinhTrangTraThietBi;
  ghiChuTra: string | null;
}

type FieldErrorKey = 'ngayTraThucTe' | 'soLuongTra';

function layHomNayIsoLocal(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function ThietBiCnttTraBody({
  phieu,
  dangLuu,
  loiMayChu,
  onCancel,
  onSubmit,
}: {
  phieu: PhieuMuonThietBiCnttItem;
  dangLuu: boolean;
  loiMayChu: string | null;
  onCancel: () => void;
  onSubmit: (payload: TraThietBiFormPayload) => Promise<void> | void;
}) {
  const uid = useId();
  const homNay = layHomNayIsoLocal();
  const [ngayTraThucTe, setNgayTraThucTe] = useState(
    homNay < phieu.tuNgay ? phieu.tuNgay : homNay,
  );
  const [soLuongTra, setSoLuongTra] = useState(String(phieu.soLuong));
  const [tinhTrangLucTra, setTinhTrangLucTra] = useState<TinhTrangTraThietBi>(
    TINH_TRANG_TRA_THIET_BI.BINH_THUONG,
  );
  const [ghiChuTra, setGhiChuTra] = useState('');
  const [errors, setErrors] = useState<Partial<Record<FieldErrorKey, string>>>({});
  const soLuongInputRef = useRef<HTMLInputElement | null>(null);

  const tenNgan = phieu.tenThietBi.split('\n')[0] ?? phieu.tenThietBi;
  const slTraSo = Number(soLuongTra.trim());
  const laTraMotPhan =
    phieu.soLuong > 1 &&
    Number.isInteger(slTraSo) &&
    slTraSo >= 1 &&
    slTraSo < phieu.soLuong;
  const coHuHong = tinhTrangLucTra === TINH_TRANG_TRA_THIET_BI.HU_HONG;
  const laQuaHan = phieu.mucThoiGian === MUC_THOI_GIAN_MUON.QUA_HAN;
  const laSapDenHan = phieu.mucThoiGian === MUC_THOI_GIAN_MUON.SAP_DEN_HAN;

  function kiemTraNgayTra(val: string): string | undefined {
    if (!val) return 'Vui lòng chọn ngày thu hồi thực tế.';
    if (val < phieu.tuNgay) {
      return `Ngày thu hồi không được nhỏ hơn ngày bàn giao (${dinhDangNgayIso(phieu.tuNgay)}).`;
    }
    return undefined;
  }

  function kiemTraSoLuongTra(raw: string): string | undefined {
    if (phieu.soLuong <= 1) return undefined;
    const trimmed = raw.trim();
    if (!trimmed) return 'Vui lòng nhập số lượng thu hồi.';
    const n = Number(trimmed);
    if (!Number.isInteger(n) || n < 1 || n > phieu.soLuong) {
      return `Số lượng thu hồi phải từ 1 đến ${dinhDangSo(phieu.soLuong)}.`;
    }
    return undefined;
  }

  async function xuLyGuiForm(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (dangLuu) return;
    const errNgay = kiemTraNgayTra(ngayTraThucTe);
    const errSl = kiemTraSoLuongTra(soLuongTra);
    if (errNgay || errSl) {
      setErrors({
        ...(errNgay ? { ngayTraThucTe: errNgay } : {}),
        ...(errSl ? { soLuongTra: errSl } : {}),
      });
      if (!errNgay && errSl) {
        soLuongInputRef.current?.focus();
      }
      return;
    }

    await onSubmit({
      ngayTraThucTe,
      soLuongTra: phieu.soLuong > 1 ? Number(soLuongTra.trim()) : phieu.soLuong,
      tinhTrangLucTra,
      ghiChuTra: ghiChuTra.trim() || null,
    });
  }

  const thoiLuongText =
    phieu.soNgayDaMuon === 0
      ? 'Bàn giao hôm nay'
      : `Đã lưu hành ${dinhDangSo(phieu.soNgayDaMuon)} ngày`;

  return (
    <form
      onSubmit={(e) => void xuLyGuiForm(e)}
      noValidate
      className="flex min-h-0 flex-1 flex-col gap-3"
    >
      <AnimatedErrorBanner loi={loiMayChu} />

      {/* Thẻ 1: Nhận diện thiết bị & dải thời gian gắn liền mép dưới chuẩn macOS 27 */}
      <section className="overflow-hidden rounded-[var(--radius-card-sheet)] bg-[var(--right-sheet-card-bg)] shadow-[var(--right-sheet-card-shadow)]">
        <div className="flex items-center gap-3.5 p-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--radius-8)] bg-[var(--bg-subtle)]">
            <ThietBiCnttRowIcon
              tenThietBi={tenNgan}
              nhom={phieu.nhomThietBi}
              size={34}
              className="h-[34px] w-[34px]"
            />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <p className="min-w-0 truncate text-[length:var(--text-subheading)] font-semibold leading-snug text-[var(--text-primary)]">
                {tenNgan}
              </p>
              <span className="shrink-0 rounded-full bg-[var(--primary-soft)] px-2.5 py-0.5 text-[length:var(--text-caption-sm)] font-semibold text-[var(--primary)] tabular-nums whitespace-nowrap">
                SL {dinhDangSo(phieu.soLuong)}
              </span>
            </div>
            <p className="mt-0.5 truncate text-[length:var(--text-label)] text-[var(--text-primary)] opacity-65">
              {phieu.donViMuon} · {phieu.nguoiMuon}
            </p>
          </div>
        </div>

        <div
          className={cn(
            'flex flex-wrap items-center justify-between gap-x-3 gap-y-1 px-4 py-2.5 text-[length:var(--text-caption-sm)] leading-snug tabular-nums',
            laQuaHan
              ? 'bg-[var(--error-soft)] text-[var(--error)]'
              : laSapDenHan
                ? 'bg-[var(--warning-soft)] text-[var(--warning)]'
                : 'bg-[var(--bg-subtle)] text-[var(--text-primary)] opacity-80',
          )}
        >
          <span className="inline-flex items-center gap-1.5 font-medium">
            {laQuaHan ? (
              <AlertTriangle pop={false} className="h-4 w-4 shrink-0" aria-hidden="true" />
            ) : (
              <Clock pop={false} className="h-4 w-4 shrink-0 opacity-75" aria-hidden="true" />
            )}
            <span>
              Từ {dinhDangNgayIso(phieu.tuNgay)} · {thoiLuongText}
            </span>
          </span>
          <span className="font-semibold">
            {laQuaHan
              ? `Quá hạn ${dinhDangSo(Math.abs(phieu.soNgayConLai ?? 0))} ngày`
              : phieu.denNgay
                ? `Hẹn thu hồi ${dinhDangNgayIso(phieu.denNgay)}`
                : 'Không kỳ hạn'}
          </span>
        </div>
      </section>

      {/* Thẻ 2: Khối nhóm cài đặt thu hồi chuẩn macOS 27 Settings */}
      <section className="overflow-hidden rounded-[var(--radius-card-sheet)] bg-[var(--right-sheet-card-bg)] shadow-[var(--right-sheet-card-shadow)]">
        {/* Hàng 1: Ngày thu hồi thực tế */}
        <div className="p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label
              htmlFor={`${uid}-ngaytra`}
              className="inline-flex items-center gap-2.5 text-[length:var(--text-body)] font-medium text-[var(--text-primary)]"
            >
              <Calendar
                pop={false}
                className="h-[18px] w-[18px] shrink-0 text-[var(--text-primary)] opacity-55"
                aria-hidden="true"
              />
              <span>Ngày thu hồi</span>
            </label>
            <MacDatePicker
              id={`${uid}-ngaytra`}
              bienThe="compact"
              align="end"
              value={ngayTraThucTe}
              allowClear={false}
              ariaLabel="Chọn ngày thu hồi thiết bị"
              aria-invalid={Boolean(errors.ngayTraThucTe)}
              aria-describedby={errors.ngayTraThucTe ? `${uid}-ngaytra-err` : undefined}
              onChange={(val) => {
                setNgayTraThucTe(val);
                const msg = kiemTraNgayTra(val);
                setErrors((prev) => {
                  if (!msg) {
                    const next = { ...prev };
                    delete next.ngayTraThucTe;
                    return next;
                  }
                  return { ...prev, ngayTraThucTe: msg };
                });
              }}
            />
          </div>
          <InlineFieldError id={`${uid}-ngaytra-err`} loi={errors.ngayTraThucTe} />
        </div>

        {/* Hàng 2: Số lượng thu hồi (chỉ xuất hiện khi phiếu mượn nhiều hơn 1 thiết bị) */}
        {phieu.soLuong > 1 ? (
          <>
            <div className="mx-4 h-px bg-[var(--border)]" aria-hidden="true" />
            <div className="p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <label
                  htmlFor={`${uid}-sltra`}
                  className="inline-flex items-center gap-2.5 text-[length:var(--text-body)] font-medium text-[var(--text-primary)]"
                >
                  <Hash
                    pop={false}
                    className="h-[18px] w-[18px] shrink-0 text-[var(--text-primary)] opacity-55"
                    aria-hidden="true"
                  />
                  <span>Số lượng thu hồi</span>
                </label>
                <div className="flex items-center gap-2">
                  <input
                    id={`${uid}-sltra`}
                    ref={soLuongInputRef}
                    data-compact="true"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={soLuongTra}
                    onChange={(e) => {
                      const digits = e.target.value.replace(/\D/g, '');
                      setSoLuongTra(digits);
                      if (errors.soLuongTra) {
                        setErrors((prev) => {
                          const next = { ...prev };
                          delete next.soLuongTra;
                          return next;
                        });
                      }
                    }}
                    onBlur={() => {
                      const msg = kiemTraSoLuongTra(soLuongTra);
                      setErrors((prev) => {
                        if (!msg) {
                          const next = { ...prev };
                          delete next.soLuongTra;
                          return next;
                        }
                        return { ...prev, soLuongTra: msg };
                      });
                    }}
                    aria-invalid={Boolean(errors.soLuongTra)}
                    aria-describedby={errors.soLuongTra ? `${uid}-sltra-err` : undefined}
                    className="h-9 w-20 rounded-[var(--radius-6)] bg-[var(--bg-control)] px-3 text-center text-[length:var(--text-body)] font-semibold text-[var(--text-primary)] tabular-nums focus-visible:outline-2 focus-visible:outline-[var(--primary)]"
                  />
                  <span className="text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-60 tabular-nums">
                    / {dinhDangSo(phieu.soLuong)}
                  </span>
                </div>
              </div>
              <InlineFieldError id={`${uid}-sltra-err`} loi={errors.soLuongTra} />
              <MacFluidDisclosure
                open={laTraMotPhan}
                contentKey={`partial-${phieu.soLuong - slTraSo}`}
                clipRadius="var(--radius-6)"
              >
                {laTraMotPhan ? (
                  <p className="mt-2.5 rounded-[var(--radius-6)] bg-[var(--info-soft)] px-3 py-2 text-[length:var(--text-caption-sm)] leading-snug text-[var(--info)]">
                    Thu hồi một phần: còn {dinhDangSo(phieu.soLuong - slTraSo)} thiết bị tiếp tục
                    lưu hành trên phiếu đang cho mượn.
                  </p>
                ) : null}
              </MacFluidDisclosure>
            </div>
          </>
        ) : null}

        <div className="mx-4 h-px bg-[var(--border)]" aria-hidden="true" />

        {/* Hàng 3: Tình trạng kiểm nhận */}
        <div className="space-y-2.5 p-4">
          <span className="inline-flex items-center gap-2.5 text-[length:var(--text-body)] font-medium text-[var(--text-primary)]">
            <ShieldCheck
              pop={false}
              className="h-[18px] w-[18px] shrink-0 text-[var(--text-primary)] opacity-55"
              aria-hidden="true"
            />
            <span>Tình trạng kiểm nhận</span>
          </span>
          <MacSegmentedControl<TinhTrangTraThietBi>
            size="sm"
            fullWidth
            nhanAria="Tình trạng kiểm nhận thiết bị khi thu hồi"
            giaTri={tinhTrangLucTra}
            onChange={setTinhTrangLucTra}
            danhSach={[
              { giaTri: TINH_TRANG_TRA_THIET_BI.BINH_THUONG, nhan: 'Nguyên vẹn' },
              { giaTri: TINH_TRANG_TRA_THIET_BI.HU_HONG, nhan: 'Phát sinh hư hỏng' },
            ]}
          />
          <MacFluidDisclosure
            open={coHuHong}
            contentKey="hu-hong-note"
            clipRadius="var(--radius-6)"
          >
            {coHuHong ? (
              <p className="rounded-[var(--radius-6)] bg-[var(--warning-soft)] px-3 py-2 text-[length:var(--text-caption-sm)] leading-snug text-[var(--warning)]">
                Sau khi xác nhận thu hồi, nhớ cập nhật Số lượng hỏng ở mục Danh mục theo biên bản
                kiểm nhận kỹ thuật.
              </p>
            ) : null}
          </MacFluidDisclosure>
        </div>

        <div className="mx-4 h-px bg-[var(--border)]" aria-hidden="true" />

        {/* Hàng 4: Ghi chú kiểm nhận */}
        <div className="p-4 transition-[background-color,box-shadow] duration-[var(--duration-fast)] focus-within:bg-[var(--hover-neutral)]/35 focus-within:ring-2 focus-within:ring-inset focus-within:ring-[var(--primary)]/35">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor={`${uid}-ghichutra`}
              className="inline-flex items-center gap-2.5 text-[length:var(--text-body)] font-medium text-[var(--text-primary)]"
            >
              <FileText
                pop={false}
                className="h-[18px] w-[18px] shrink-0 text-[var(--text-primary)] opacity-55"
                aria-hidden="true"
              />
              <span>Ghi chú kiểm nhận</span>
            </label>
            <span className="shrink-0 text-[length:var(--text-caption-sm)] text-[var(--text-primary)] opacity-55">
              Không bắt buộc
            </span>
          </div>
          <textarea
            id={`${uid}-ghichutra`}
            data-inline-field="true"
            rows={2}
            maxLength={1500}
            value={ghiChuTra}
            placeholder="Ghi nhận tình trạng phần cứng, phụ kiện khi nhập kho..."
            onChange={(e) => setGhiChuTra(e.target.value)}
            className="mt-2 block w-full resize-none border-0 bg-transparent pl-[28px] pr-1 py-0.5 text-[length:var(--text-body)] font-medium leading-relaxed text-[var(--text-primary)] placeholder:text-[var(--text-primary)]/45 focus:outline-none"
          />
        </div>
      </section>

      {/* Thanh hành động chuẩn popup macOS 27: cao 54px, chữ 17px, 2 nút cân đối */}
      <div className="grid grid-cols-[minmax(0,112fr)_minmax(0,216fr)] gap-3 pt-1 sm:grid-cols-[minmax(0,140fr)_minmax(0,264fr)] sm:pt-2">
        <AppDialogButton
          tone="cancel"
          disabled={dangLuu}
          onClick={onCancel}
          className="!px-4 sm:!px-6"
        >
          Hủy
        </AppDialogButton>
        <AppDialogButton
          type="submit"
          tone="primary"
          loading={dangLuu}
          className="!px-4 sm:!px-6"
        >
          Xác nhận thu hồi
        </AppDialogButton>
      </div>
    </form>
  );
}

export function ThietBiCnttTraDialog({
  open,
  onOpenChange,
  phieu,
  dangLuu,
  loiMayChu,
  onSubmit,
}: {
  open: boolean;
  onOpenChange: (nextOpen: boolean) => void;
  phieu: PhieuMuonThietBiCnttItem | null;
  dangLuu: boolean;
  loiMayChu: string | null;
  onSubmit: (payload: TraThietBiFormPayload) => Promise<void> | void;
}) {
  const phieuHienThi = useDialogValue(phieu, open);
  const sessionKey = useDialogSessionKey(open, phieu?.id ?? 'return-loan');

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (dangLuu) return;
        onOpenChange(nextOpen);
      }}
    >
      <DialogContent
        khongTruotPhai
        cheDoMobile="center"
        onOpenAutoFocus={(e) => {
          e.preventDefault();
          (e.currentTarget as HTMLElement).focus();
        }}
        className="mac-grouped-modal relative flex max-w-[var(--popup-w-form-sm)] flex-col gap-3.5 overflow-hidden p-5 sm:p-6"
      >
        <DialogHeader className="mb-0 pr-12">
          <DialogTitle className="truncate text-[length:var(--text-alert-title)]">
            Thu hồi thiết bị
          </DialogTitle>
          <DialogDescription className="sr-only">
            Ghi nhận ngày thu hồi thực tế và tình trạng kiểm nhận thiết bị về kho Phòng CNTT.
          </DialogDescription>
        </DialogHeader>

        {phieuHienThi ? (
          <ThietBiCnttTraBody
            key={sessionKey}
            phieu={phieuHienThi}
            dangLuu={dangLuu}
            loiMayChu={loiMayChu}
            onCancel={() => onOpenChange(false)}
            onSubmit={onSubmit}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

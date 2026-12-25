'use client';

import { useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  FileText,
  KeyRound,
  Lock,
  RefreshCw,
  ShieldAlert,
} from '@/components/icons/qltsbv-icons';
import { MyDncAppIcon } from '@/components/ui/mydnc-icon';
import { ConfirmDestructiveDialog } from '@/components/ui/alert-dialog';
import { AppDialogButton } from '@/components/ui/app-dialog';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  useDialogSessionKey,
  useDialogValue,
} from '@/components/ui/dialog';
import { AnimatedErrorBanner } from '@/components/ui/form-section';
import { MacDatePicker } from '@/components/ui/mac-date-picker';
import {
  dinhDangNgayIso,
  tinhTienDoThuHoi,
  type DanhDauNghiViecDto,
  type DinhNghiaDichVu,
  type NhanVienDichVu,
} from '@/lib/dich-vu-cntt/types';
import { dinhDangSo } from '@/lib/format';
import { cn } from '@/lib/utils';

/* ============================================================================
 * Hộp thoại đánh dấu nhân viên nghỉ việc (xác nhận rõ họ tên & mã NV)
 * ============================================================================ */

export interface DanhDauNghiViecDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  nhanVien: NhanVienDichVu | null;
  danhMucMap: ReadonlyMap<string, DinhNghiaDichVu>;
  ngayHienTaiIso: string;
  dangXuLy?: boolean;
  loiServer?: string | null;
  onXacNhan: (nhanVienId: string, body: DanhDauNghiViecDto) => Promise<void> | void;
}

function DanhDauNghiViecNoiDung({
  nhanVien,
  danhMucMap,
  ngayHienTaiIso,
  dangXuLy = false,
  loiServer,
  onDong,
  onXacNhan,
}: {
  nhanVien: NhanVienDichVu;
  danhMucMap: ReadonlyMap<string, DinhNghiaDichVu>;
  ngayHienTaiIso: string;
  dangXuLy?: boolean;
  loiServer?: string | null;
  onDong: () => void;
  onXacNhan: (nhanVienId: string, body: DanhDauNghiViecDto) => Promise<void> | void;
}) {
  const [ngayNghi, setNgayNghi] = useState(ngayHienTaiIso);
  const [lyDo, setLyDo] = useState('');
  const tienDo = tinhTienDoThuHoi(nhanVien);

  const xuLySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (dangXuLy) return;
    try {
      await onXacNhan(nhanVien.id, {
        ngayNghiViec: ngayNghi || ngayHienTaiIso,
        lyDoNghiViec: lyDo.trim() || undefined,
      });
      onDong();
    } catch {
      // Lỗi đã được xử lý bởi parent / toast hoặc loiServer
    }
  };

  const tenDichVuChuaThuHoi = tienDo.danhSachChuaThuHoi
    .map((loai) => danhMucMap.get(loai)?.tenDichVu ?? loai)
    .join(', ');

  return (
    <form
      onSubmit={(e) => void xuLySubmit(e)}
      className="flex min-h-0 flex-1 flex-col gap-3"
    >
      <AnimatedErrorBanner loi={loiServer} />

      {/* Thẻ 1: Thông tin nhân sự gắn liền dải cảnh báo thu hồi dịch vụ ở mép dưới */}
      <section className="overflow-hidden rounded-[var(--radius-card-sheet)] border-0 bg-[var(--right-sheet-card-bg)] shadow-none">
        <div className="flex items-center gap-3.5 p-4">
          <MyDncAppIcon id="nhan-vien" size={44} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[length:var(--text-subheading)] font-semibold leading-snug text-[var(--text-primary)]">
              {nhanVien.hoTen}
            </p>
            <div className="mt-0.5 flex min-w-0 items-center gap-2 text-[length:var(--text-label)] text-[var(--text-primary)] opacity-65">
              <span className="shrink-0 font-mono tabular-nums">{nhanVien.maNhanVien}</span>
              <span aria-hidden="true" className="h-3 w-px shrink-0 bg-[var(--border-strong)]" />
              <span className="truncate">{nhanVien.khoaPhong}</span>
            </div>
          </div>
        </div>

        {tienDo.chuaThuHoi > 0 ? (
          <div
            role="status"
            className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 bg-[var(--error-soft)] px-4 py-3 text-[length:var(--text-label)] leading-snug"
          >
            <span className="inline-flex items-center gap-2 font-medium text-[var(--error)]">
              <KeyRound className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
              <span>Cần thu hồi {dinhDangSo(tienDo.chuaThuHoi)} dịch vụ</span>
            </span>
            <span className="min-w-0 text-right font-semibold text-[var(--text-primary)] [overflow-wrap:anywhere]">
              {tenDichVuChuaThuHoi}
            </span>
          </div>
        ) : null}
      </section>

      {/* Thẻ 2: Khối gom nhóm Ngày nghỉ việc & Lý do / số quyết định chuẩn macOS Settings */}
      <section className="overflow-hidden rounded-[var(--radius-card-sheet)] border-0 bg-[var(--right-sheet-card-bg)] shadow-none">
        <div className="flex flex-wrap items-center justify-between gap-3 p-4">
          <label
            htmlFor="nghi-viec-ngay"
            className="inline-flex items-center gap-2.5 text-[length:var(--text-body)] font-medium text-[var(--text-primary)]"
          >
            <Calendar
              pop={false}
              className="h-[18px] w-[18px] shrink-0 text-[var(--text-primary)] opacity-55"
              aria-hidden="true"
            />
            <span>Ngày nghỉ việc</span>
          </label>
          <MacDatePicker
            id="nghi-viec-ngay"
            bienThe="compact"
            align="end"
            value={ngayNghi}
            ariaLabel="Chọn ngày nghỉ việc"
            onChange={setNgayNghi}
          />
        </div>

        <div className="mx-4 h-px bg-[var(--border)]" aria-hidden="true" />

        <div className="p-4 transition-colors duration-[var(--duration-fast)] focus-within:bg-[var(--hover-neutral)]/35">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="nghi-viec-ly-do"
              className="inline-flex items-center gap-2.5 text-[length:var(--text-body)] font-medium text-[var(--text-primary)]"
            >
              <FileText
                pop={false}
                className="h-[18px] w-[18px] shrink-0 text-[var(--text-primary)] opacity-55"
                aria-hidden="true"
              />
              <span>Lý do hoặc số quyết định</span>
            </label>
            <span className="shrink-0 text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-55">
              Không bắt buộc
            </span>
          </div>
          <textarea
            id="nghi-viec-ly-do"
            data-inline-field="true"
            rows={2}
            value={lyDo}
            placeholder="Nhập nội dung..."
            onChange={(e) => setLyDo(e.target.value)}
            className="mt-2 block w-full resize-none border-0 bg-transparent pl-[28px] pr-1 py-0.5 text-[length:var(--text-body)] font-medium leading-relaxed text-[var(--text-primary)] placeholder:text-[var(--text-primary)]/45 focus:outline-none"
          />
        </div>
      </section>

      {/* Thanh hành động: trên Mobile dàn phẳng toàn chiều rộng khớp 2 mép thẻ, trên Desktop căn phải */}
      <div className="flex items-center gap-2.5 pt-1.5 sm:justify-end">
        <AppDialogButton
          tone="cancel"
          disabled={dangXuLy}
          onClick={onDong}
          className="!h-[46px] !min-h-[46px] flex-[0_1_116px] min-w-[92px] px-5 text-[length:var(--text-field)] sm:flex-none sm:!w-auto sm:min-w-[96px] sm:px-6 sm:text-[length:var(--text-subheading)]"
        >
          Hủy
        </AppDialogButton>
        <AppDialogButton
          type="submit"
          tone="danger"
          loading={dangXuLy}
          className="!h-[46px] !min-h-[46px] flex-1 px-5 text-[length:var(--text-field)] sm:flex-none sm:!w-auto sm:px-6 sm:text-[length:var(--text-subheading)]"
        >
          Đánh dấu nghỉ việc
        </AppDialogButton>
      </div>
    </form>
  );
}

export function DanhDauNghiViecDialog({
  open,
  onOpenChange,
  nhanVien,
  danhMucMap,
  ngayHienTaiIso,
  dangXuLy = false,
  loiServer,
  onXacNhan,
}: DanhDauNghiViecDialogProps) {
  const latchedNv = useDialogValue(nhanVien, open);
  const sessionKey = useDialogSessionKey(open, latchedNv?.id ?? null);

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (dangXuLy) return;
        onOpenChange(nextOpen);
      }}
    >
      <DialogContent
        khongTruotPhai
        onOpenAutoFocus={(e) => {
          e.preventDefault();
          (e.currentTarget as HTMLElement).focus();
        }}
        className="mac-grouped-modal relative flex max-w-[468px] flex-col gap-4 overflow-hidden p-5 sm:p-6"
      >
        <DialogHeader className="mb-0 pr-12">
          <DialogTitle className="truncate text-[length:var(--text-alert-title)]">
            Đánh dấu nghỉ việc
          </DialogTitle>
          <DialogDescription className="sr-only">
            {latchedNv
              ? `Đánh dấu nghỉ việc cho ${latchedNv.hoTen} (${latchedNv.maNhanVien}) và theo dõi thu hồi dịch vụ.`
              : 'Đánh dấu nhân viên nghỉ việc.'}
          </DialogDescription>
        </DialogHeader>

        {latchedNv ? (
          <DanhDauNghiViecNoiDung
            key={sessionKey}
            nhanVien={latchedNv}
            danhMucMap={danhMucMap}
            ngayHienTaiIso={ngayHienTaiIso}
            dangXuLy={dangXuLy}
            loiServer={loiServer}
            onDong={() => onOpenChange(false)}
            onXacNhan={onXacNhan}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

/* ============================================================================
 * Dải theo dõi thu hồi gọn gàng phía trên bảng dịch vụ nhân viên
 * - Cho phép "Khôi phục" ngay cả khi chưa hoàn tất thu hồi để xử lý trường hợp đánh dấu nhầm
 * ============================================================================ */

export interface ThuHoiNghiViecPanelProps {
  nhanVien: NhanVienDichVu;
  danhMucMap: ReadonlyMap<string, DinhNghiaDichVu>;
  coQuyenQuanLy: boolean;
  dangXuLy?: boolean;
  onThuHoiTatCa: (nhanVienId: string) => Promise<void> | void;
  onXacNhanHoanTat: (nhanVienId: string) => Promise<void> | void;
  onKhoiPhucLamViec: (nhanVienId: string) => Promise<void> | void;
}

export function ThuHoiNghiViecPanel({
  nhanVien,
  danhMucMap,
  coQuyenQuanLy,
  dangXuLy = false,
  onThuHoiTatCa,
  onXacNhanHoanTat,
  onKhoiPhucLamViec,
}: ThuHoiNghiViecPanelProps) {
  const [moConfirmThuHoiTatCa, setMoConfirmThuHoiTatCa] = useState(false);
  const [moConfirmHoanTat, setMoConfirmHoanTat] = useState(false);
  const [moConfirmKhoiPhuc, setMoConfirmKhoiPhuc] = useState(false);

  if (nhanVien.trangThaiLamViec !== 'DA_NGHI_VIEC') return null;

  const tienDo = tinhTienDoThuHoi(nhanVien);
  const tenDichVuChuaThuHoi = tienDo.danhSachChuaThuHoi
    .map((loai) => danhMucMap.get(loai)?.tenDichVu ?? loai)
    .join(', ');

  return (
    <>
      <section
        aria-label="Tiến độ thu hồi dịch vụ nhân viên nghỉ việc"
        className={cn(
          'space-y-2.5 px-3.5 py-3 sm:px-4 lg:px-6',
          nhanVien.daHoanTatThuHoi ? 'bg-[var(--bg-surface)]' : 'bg-[var(--error-soft)]',
        )}
      >
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-start gap-2.5">
            {nhanVien.daHoanTatThuHoi ? (
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0 text-[var(--success)]"
                aria-hidden="true"
              />
            ) : (
              <ShieldAlert
                className="mt-0.5 h-4 w-4 shrink-0 text-[var(--error)]"
                aria-hidden="true"
              />
            )}

            <div className="min-w-0 text-[length:var(--text-caption)] leading-relaxed text-[var(--text-primary)]">
              <p className="font-medium">
                {nhanVien.daHoanTatThuHoi
                  ? `Đã hoàn tất thu hồi (${dinhDangNgayIso(nhanVien.ngayHoanTatThuHoi)})`
                  : tienDo.chuaThuHoi > 0
                    ? `Nghỉ việc từ ${dinhDangNgayIso(nhanVien.ngayNghiViec)} · Chưa thu hồi ${dinhDangSo(tienDo.chuaThuHoi)}/${dinhDangSo(tienDo.tongCanThuHoi)} dịch vụ`
                    : `Nghỉ việc từ ${dinhDangNgayIso(nhanVien.ngayNghiViec)} · Đã thu hồi đủ ${dinhDangSo(tienDo.tongCanThuHoi)}/${dinhDangSo(tienDo.tongCanThuHoi)} dịch vụ`}
              </p>
              {!nhanVien.daHoanTatThuHoi && tienDo.chuaThuHoi > 0 ? (
                <p className="mt-0.5 opacity-85">
                  Chưa thu hồi: <span className="font-medium">{tenDichVuChuaThuHoi}</span>
                  {nhanVien.lyDoNghiViec ? ` · ${nhanVien.lyDoNghiViec}` : '.'}
                </p>
              ) : nhanVien.lyDoNghiViec ? (
                <p className="mt-0.5 opacity-75">{nhanVien.lyDoNghiViec}</p>
              ) : null}
            </div>
          </div>

          {coQuyenQuanLy ? (
            <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={dangXuLy}
                aria-label="Khôi phục trạng thái đang làm việc"
                onClick={() => setMoConfirmKhoiPhuc(true)}
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Khôi phục</span>
              </Button>

              {!nhanVien.daHoanTatThuHoi && tienDo.chuaThuHoi > 0 ? (
                <>
                  <span
                    aria-hidden="true"
                    className="h-4 w-px shrink-0 bg-[var(--border-strong)]"
                  />
                  <Button
                    type="button"
                    variant="destructive-ghost"
                    size="sm"
                    disabled={dangXuLy}
                    onClick={() => setMoConfirmThuHoiTatCa(true)}
                  >
                    <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Thu hồi tất cả</span>
                  </Button>
                </>
              ) : null}

              {!nhanVien.daHoanTatThuHoi ? (
                <>
                  <span
                    aria-hidden="true"
                    className="h-4 w-px shrink-0 bg-[var(--border-strong)]"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={dangXuLy || !tienDo.coTheXacNhanHoanTat}
                    title={
                      tienDo.coTheXacNhanHoanTat
                        ? 'Xác nhận hoàn tất thu hồi toàn bộ dịch vụ'
                        : `Cần thu hồi đủ ${tienDo.chuaThuHoi} dịch vụ còn lại bên dưới trước khi xác nhận`
                    }
                    onClick={() => setMoConfirmHoanTat(true)}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Hoàn tất thu hồi</span>
                  </Button>
                </>
              ) : null}
            </div>
          ) : null}
        </div>

        {/* Thanh tiến độ khóa tài khoản & thu hồi bản quyền */}
        {tienDo.tongCanThuHoi > 0 ? (
          <div className="flex items-center gap-3">
            <div
              role="progressbar"
              aria-valuenow={tienDo.phanTram}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Tiến độ thu hồi dịch vụ"
              className="h-1.5 flex-1 overflow-hidden rounded-full bg-[var(--bg-canvas)]/75"
            >
              <div
                className="h-full w-full origin-left rounded-full transition-transform duration-[var(--duration-normal)] ease-[var(--ease-out)] motion-reduce:transition-none"
                style={{
                  transform: `scaleX(${tienDo.phanTram / 100})`,
                  backgroundColor:
                    tienDo.phanTram === 100 ? 'var(--success)' : 'var(--error-solid)',
                }}
              />
            </div>
            <span className="shrink-0 text-[length:var(--text-caption)] font-medium tabular-nums text-[var(--text-primary)]">
              {dinhDangSo(tienDo.daThuHoi)}/{dinhDangSo(tienDo.tongCanThuHoi)} (
              {dinhDangSo(tienDo.phanTram)}%)
            </span>
          </div>
        ) : null}
      </section>

      <ConfirmDestructiveDialog
        open={moConfirmThuHoiTatCa}
        onOpenChange={setMoConfirmThuHoiTatCa}
        bieuTuong="thu-hoi-dich-vu"
        tieuDe={`Thu hồi ${dinhDangSo(tienDo.chuaThuHoi)} dịch vụ?`}
        moTa={`Khóa và thu hồi dịch vụ của ${nhanVien.hoTen}: ${tenDichVuChuaThuHoi}.`}
        nhanXacNhan="Thu hồi tất cả"
        bienThe="destructive"
        dangXuLy={dangXuLy}
        onConfirm={() => {
          void Promise.resolve(onThuHoiTatCa(nhanVien.id))
            .then(() => setMoConfirmThuHoiTatCa(false))
            .catch(() => undefined);
        }}
      />

      <ConfirmDestructiveDialog
        open={moConfirmHoanTat}
        onOpenChange={setMoConfirmHoanTat}
        bieuTuong="hoan-tat-thu-hoi"
        tieuDe={`Hoàn tất thu hồi cho "${nhanVien.hoTen}"?`}
        moTa={`Xác nhận đã thu hồi đủ ${dinhDangSo(tienDo.tongCanThuHoi)} dịch vụ.`}
        nhanXacNhan="Hoàn tất"
        bienThe="primary"
        dangXuLy={dangXuLy}
        onConfirm={() => {
          void Promise.resolve(onXacNhanHoanTat(nhanVien.id))
            .then(() => setMoConfirmHoanTat(false))
            .catch(() => undefined);
        }}
      />

      <ConfirmDestructiveDialog
        open={moConfirmKhoiPhuc}
        onOpenChange={setMoConfirmKhoiPhuc}
        bieuTuong="khoi-phuc-nhan-vien"
        tieuDe={`Chuyển "${nhanVien.hoTen}" về đang làm việc?`}
        moTa={
          tienDo.daThuHoi > 0
            ? 'Gỡ trạng thái nghỉ việc cho nhân viên.\nCác dịch vụ đã thu hồi sẽ giữ nguyên.'
            : 'Gỡ trạng thái nghỉ việc cho nhân viên.\nCác dịch vụ hiện có tiếp tục hoạt động.'
        }
        nhanXacNhan="Khôi phục"
        bienThe="primary"
        dangXuLy={dangXuLy}
        onConfirm={() => {
          void Promise.resolve(onKhoiPhucLamViec(nhanVien.id))
            .then(() => setMoConfirmKhoiPhuc(false))
            .catch(() => undefined);
        }}
      />
    </>
  );
}

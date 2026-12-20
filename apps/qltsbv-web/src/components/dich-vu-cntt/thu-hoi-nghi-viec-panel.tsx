'use client';

import { useState } from 'react';
import {
  CheckCircle2,
  Hospital,
  Lock,
  RefreshCw,
  ShieldAlert,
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
import {
  AnimatedErrorBanner,
  FormActions,
  FormField,
  FormSection,
  Textarea,
} from '@/components/ui/form-section';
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

  return (
    <form
      onSubmit={(e) => void xuLySubmit(e)}
      className="relative flex min-h-0 flex-1 flex-col overflow-hidden"
    >
      <div className="mac-scroll-clean min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-3.5 pb-[72px] pt-[54px] [scroll-padding-bottom:80px] [scroll-padding-top:62px] sm:px-4">
        <AnimatedErrorBanner loi={loiServer} />

        <div className="mac-inset flex flex-col gap-0.5 px-4 py-3">
          <p className="truncate text-[14.5px] font-semibold leading-snug text-[var(--text-primary)]">
            {nhanVien.hoTen}
          </p>
          <div className="mt-0.5 flex min-w-0 items-center gap-2 text-xs text-[var(--text-primary)] opacity-65">
            <span className="shrink-0 font-mono tabular-nums">{nhanVien.maNhanVien}</span>
            <span aria-hidden="true" className="h-3 w-px shrink-0 bg-[var(--border-strong)]" />
            <span className="inline-flex min-w-0 items-center gap-1.5">
              <Hospital className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">{nhanVien.khoaPhong}</span>
            </span>
          </div>
        </div>

        {tienDo.chuaThuHoi > 0 ? (
          <div
            role="status"
            className="rounded-[var(--radius-field)] bg-[var(--error-soft)] px-3.5 py-2.5 text-xs leading-relaxed text-[var(--error)]"
          >
            <span className="font-semibold">
              Cần thu hồi {dinhDangSo(tienDo.chuaThuHoi)} dịch vụ:{' '}
            </span>
            <span>
              {tienDo.danhSachChuaThuHoi
                .map((loai) => danhMucMap.get(loai)?.tenDichVu ?? loai)
                .join(', ')}
              .
            </span>
          </div>
        ) : null}

        <FormSection>
          <FormField nhan="Ngày nghỉ việc" htmlFor="nghi-viec-ngay">
            <MacDatePicker
              id="nghi-viec-ngay"
              value={ngayNghi}
              ariaLabel="Chọn ngày nghỉ việc"
              onChange={setNgayNghi}
            />
          </FormField>

          <FormField nhan="Lý do / Số quyết định" htmlFor="nghi-viec-ly-do">
            <Textarea
              id="nghi-viec-ly-do"
              rows={2}
              value={lyDo}
              placeholder="Nhập lý do hoặc số quyết định (không bắt buộc)"
              onChange={(e) => setLyDo(e.target.value)}
            />
          </FormField>
        </FormSection>
      </div>

      <DialogScrollEdge viTri="bottom" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 px-3.5 pb-3.5 pt-4 sm:px-4">
        <FormActions className="pointer-events-auto gap-2 pt-0">
          <Button
            type="button"
            variant="outline"
            disabled={dangXuLy}
            onClick={onDong}
            className="min-w-[80px] font-semibold"
          >
            Hủy
          </Button>
          <Button
            type="submit"
            variant="destructive"
            dangTai={dangXuLy}
            className="min-w-[140px] font-semibold"
          >
            Xác nhận nghỉ việc
          </Button>
        </FormActions>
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
        className="relative flex max-w-[460px] flex-col overflow-hidden p-0"
      >
        <DialogScrollEdge viTri="top" />
        <DialogHeader className="pointer-events-none absolute inset-x-0 top-0 z-20 mb-0 px-4 pb-2 pt-3.5 pr-12 sm:px-4 sm:pt-3.5 sm:pr-12">
          <DialogTitle className="truncate">Đánh dấu nghỉ việc</DialogTitle>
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

            <div className="min-w-0 text-xs leading-relaxed text-[var(--text-primary)]">
              <p className="font-semibold">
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
            <div className="flex flex-wrap items-center gap-1.5 sm:shrink-0">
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
              ) : null}

              {!nhanVien.daHoanTatThuHoi ? (
                <Button
                  type="button"
                  variant="primary"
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
            <span className="shrink-0 text-xs font-semibold tabular-nums text-[var(--text-primary)]">
              {dinhDangSo(tienDo.daThuHoi)}/{dinhDangSo(tienDo.tongCanThuHoi)} (
              {dinhDangSo(tienDo.phanTram)}%)
            </span>
          </div>
        ) : null}
      </section>

      <ConfirmDestructiveDialog
        open={moConfirmThuHoiTatCa}
        onOpenChange={setMoConfirmThuHoiTatCa}
        tieuDe={`Thu hồi toàn bộ ${dinhDangSo(tienDo.chuaThuHoi)} dịch vụ?`}
        moTa={`Xác nhận khóa và thu hồi toàn bộ dịch vụ chưa thu hồi của ${nhanVien.hoTen} (${nhanVien.maNhanVien}): ${tenDichVuChuaThuHoi}.`}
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
        tieuDe={`Xác nhận hoàn tất thu hồi cho "${nhanVien.hoTen}"?`}
        moTa={`Toàn bộ ${dinhDangSo(tienDo.tongCanThuHoi)} dịch vụ đã cấp cho ${nhanVien.maNhanVien} đã được khóa và thu hồi.`}
        nhanXacNhan="Hoàn tất thu hồi"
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
        tieuDe={`Chuyển "${nhanVien.hoTen}" về trạng thái đang làm việc?`}
        moTa={
          tienDo.daThuHoi > 0
            ? `Trạng thái nghỉ việc của ${nhanVien.maNhanVien} sẽ được gỡ bỏ. Các dịch vụ đã thu hồi giữ nguyên để Phòng CNTT chủ động cấp lại.`
            : `Trạng thái nghỉ việc của ${nhanVien.maNhanVien} sẽ được gỡ bỏ và các dịch vụ hiện có tiếp tục hoạt động bình thường.`
        }
        nhanXacNhan="Khôi phục đang làm việc"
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

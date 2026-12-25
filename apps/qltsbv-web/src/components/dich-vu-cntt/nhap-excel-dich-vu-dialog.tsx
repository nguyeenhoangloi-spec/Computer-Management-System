'use client';

import type {
  KetQuaKiemTraNhapDichVuHeThongDto,
  KetQuaThucHienNhapDichVuHeThongDto,
  TrangThaiDongNhapDichVuHeThong,
} from '@qltsbv/types';
import { useId, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';
import { TonePillBadge } from '@/components/dich-vu-cntt/trang-thai-dich-vu-badge';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  ShieldCheck,
  Upload,
} from '@/components/icons/qltsbv-icons';
import { ConfirmDestructiveDialog } from '@/components/ui/alert-dialog';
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
import { AnimatedErrorBanner, FormActions, FormField, FormSection } from '@/components/ui/form-section';
import { MacSelect } from '@/components/ui/mac-select';
import {
  layThongDiepLoiApi,
  taiMauNhapExcelDichVuHeThong,
  useKiemTraNhapExcelHeThongMutation,
  useThucHienNhapExcelHeThongMutation,
} from '@/lib/dich-vu-cntt/api';
import type { DinhNghiaDichVu } from '@/lib/dich-vu-cntt/types';
import { dinhDangSo } from '@/lib/format';
import { cn } from '@/lib/utils';

type LocXemTruoc = 'TAT_CA' | TrangThaiDongNhapDichVuHeThong;

export interface NhapExcelDichVuKhoaDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  danhMucDichVu: ReadonlyArray<DinhNghiaDichVu>;
  macDinhDanhMucId?: string;
}

function chonDanhMucMacDinh(
  danhMucDichVu: ReadonlyArray<DinhNghiaDichVu>,
  macDinhDanhMucId?: string,
): string {
  const active = danhMucDichVu.filter((d) => d.dangSuDung);
  if (macDinhDanhMucId && active.some((d) => d.id === macDinhDanhMucId)) {
    return macDinhDanhMucId;
  }
  const office = active.find((d) => d.maKhoa === 'MICROSOFT_OFFICE');
  if (office) return office.id;
  return active[0]?.id ?? '';
}

function NhapExcelDichVuNoiDung({
  danhMucDichVu,
  macDinhDanhMucId,
  onDong,
  onDangXuLyChange,
}: {
  danhMucDichVu: ReadonlyArray<DinhNghiaDichVu>;
  macDinhDanhMucId?: string;
  onDong: () => void;
  onDangXuLyChange: (busy: boolean) => void;
}) {
  const formId = useId();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const danhMucActive = useMemo(
    () => danhMucDichVu.filter((d) => d.dangSuDung),
    [danhMucDichVu],
  );

  const [danhMucId, setDanhMucId] = useState(() =>
    chonDanhMucMacDinh(danhMucDichVu, macDinhDanhMucId),
  );
  const [file, setFile] = useState<File | null>(null);
  const [dangKeoTha, setDangKeoTha] = useState(false);
  const [ghiDeTrungLap, setGhiDeTrungLap] = useState(true);
  const [locXemTruoc, setLocXemTruoc] = useState<LocXemTruoc>('TAT_CA');
  const [ketQuaKiemTra, setKetQuaKiemTra] = useState<KetQuaKiemTraNhapDichVuHeThongDto | null>(null);
  const [ketQuaNhap, setKetQuaNhap] = useState<KetQuaThucHienNhapDichVuHeThongDto | null>(null);
  const [loi, setLoi] = useState<string | null>(null);
  const [dangTaiMau, setDangTaiMau] = useState(false);
  const [moXacNhanNhap, setMoXacNhanNhap] = useState(false);

  const kiemTraMutation = useKiemTraNhapExcelHeThongMutation({ imLangLoi: true });
  const nhapMutation = useThucHienNhapExcelHeThongMutation({ imLangLoi: true });

  const dangBan = kiemTraMutation.isPending || nhapMutation.isPending;

  const chayKiemTra = async (nextFile: File, targetDanhMucId: string) => {
    setLoi(null);
    setKetQuaNhap(null);
    setLocXemTruoc('TAT_CA');
    onDangXuLyChange(true);
    try {
      const res = await kiemTraMutation.mutateAsync({
        file: nextFile,
        danhMucDichVuId: targetDanhMucId || undefined,
      });
      setKetQuaKiemTra(res);
    } catch (err) {
      setKetQuaKiemTra(null);
      setLoi(
        layThongDiepLoiApi(
          err,
          'Chưa thể đọc tệp dữ liệu. Vui lòng kiểm tra định dạng .xlsx hoặc .csv.',
        ),
      );
    } finally {
      onDangXuLyChange(false);
    }
  };

  const xuLyChonTep = (picked: File | null | undefined) => {
    if (!picked) return;
    const lower = picked.name.toLowerCase();
    if (!lower.endsWith('.xlsx') && !lower.endsWith('.csv')) {
      setLoi('Chỉ chấp nhận tệp định dạng .xlsx hoặc .csv.');
      return;
    }
    if (picked.size > 5 * 1024 * 1024) {
      setLoi('Tệp vượt quá dung lượng tối đa 5 MB.');
      return;
    }
    setFile(picked);
    void chayKiemTra(picked, danhMucId);
  };

  const xuLyDoiDanhMuc = (nextId: string) => {
    setDanhMucId(nextId);
    setKetQuaNhap(null);
    if (file) {
      void chayKiemTra(file, nextId);
    }
  };

  const xuLyTaiMau = async () => {
    setDangTaiMau(true);
    try {
      await taiMauNhapExcelDichVuHeThong();
      toast.success('Đã tải tệp mẫu Excel tài khoản dịch vụ khoa phòng.');
    } catch (err) {
      toast.error(layThongDiepLoiApi(err, 'Không thể tải tệp mẫu Excel.'));
    } finally {
      setDangTaiMau(false);
    }
  };

  const xuLyThucHienNhap = async () => {
    if (!file || !ketQuaKiemTra) return;
    setLoi(null);
    onDangXuLyChange(true);
    try {
      const res = await nhapMutation.mutateAsync({
        file,
        danhMucDichVuId: danhMucId || undefined,
        ghiDeTrungLap,
      });
      setKetQuaNhap(res);
      setMoXacNhanNhap(false);
      const parts: string[] = [];
      if (res.daTaoMoi > 0) parts.push(`${dinhDangSo(res.daTaoMoi)} tạo mới`);
      if (res.daCapNhat > 0) parts.push(`${dinhDangSo(res.daCapNhat)} cập nhật`);
      if (res.boQua > 0) parts.push(`${dinhDangSo(res.boQua)} bỏ qua`);
      toast.success(
        parts.length > 0
          ? `Nhập Excel ${res.tenDichVu} hoàn tất: ${parts.join(', ')}.`
          : `Đã xử lý xong tệp nhập ${res.tenDichVu}.`,
      );
    } catch (err) {
      setMoXacNhanNhap(false);
      setLoi(layThongDiepLoiApi(err, 'Không thể nhập dữ liệu từ tệp Excel.'));
    } finally {
      onDangXuLyChange(false);
    }
  };

  const soDongSeGhi = ketQuaKiemTra
    ? ketQuaKiemTra.soTaoMoi + (ghiDeTrungLap ? ketQuaKiemTra.soCapNhat : 0)
    : 0;

  const danhSachLoc = useMemo(() => {
    if (!ketQuaKiemTra) return [];
    if (locXemTruoc === 'TAT_CA') return ketQuaKiemTra.danhSachXemTruoc;
    return ketQuaKiemTra.danhSachXemTruoc.filter((d) => d.trangThai === locXemTruoc);
  }, [ketQuaKiemTra, locXemTruoc]);

  return (
    <>
      <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden">
        <div className="mac-scroll-clean min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-3.5 pb-[76px] pt-[64px] [scroll-padding-bottom:84px] [scroll-padding-top:68px] sm:px-4 sm:pt-[56px]">
          <AnimatedErrorBanner loi={loi} />

          <FormSection
            tieuDe="Tệp danh sách"
            hanhDong={
              <Button
                type="button"
                variant="ghost"
                size="sm"
                dangTai={dangTaiMau}
                disabled={dangBan}
                onClick={() => void xuLyTaiMau()}
                className="min-h-[32px] px-2 text-[length:var(--text-control)] font-medium text-[var(--primary)] md:min-h-[28px]"
              >
                <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Tải tệp mẫu</span>
              </Button>
            }
          >
            <FormField nhan="Áp dụng cho loại dịch vụ" htmlFor={`${formId}-dm`}>
              <MacSelect
                value={danhMucId}
                disabled={dangBan}
                className="w-full"
                onChange={xuLyDoiDanhMuc}
                options={danhMucActive.map((d) => ({ value: d.id, label: d.tenDichVu }))}
                ariaLabel="Chọn loại dịch vụ cần nhập từ Excel"
              />
            </FormField>

            <div>
              <input
                ref={fileInputRef}
                id={`${formId}-file`}
                type="file"
                accept=".xlsx,.csv"
                className="sr-only"
                onChange={(e) => {
                  const picked = e.target.files?.[0];
                  e.target.value = '';
                  xuLyChonTep(picked);
                }}
              />
              <button
                type="button"
                disabled={dangBan}
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => {
                  e.preventDefault();
                  if (!dangBan) setDangKeoTha(true);
                }}
                onDragLeave={() => setDangKeoTha(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDangKeoTha(false);
                  if (dangBan) return;
                  xuLyChonTep(e.dataTransfer.files?.[0]);
                }}
                className={cn(
                  'flex w-full min-w-0 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-[var(--radius-item)] border border-dashed px-4 py-5 text-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] disabled:pointer-events-none disabled:opacity-55',
                  dangKeoTha
                    ? 'border-[var(--primary)] bg-[var(--primary-soft)]'
                    : 'border-[var(--border-strong)] bg-[var(--tg-mobile-canvas)] md:bg-[var(--bg-canvas)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)]',
                )}
              >
                {file ? (
                  <FileSpreadsheet className="h-5 w-5 text-[var(--primary)]" aria-hidden="true" />
                ) : (
                  <Upload className="h-5 w-5 text-[var(--text-primary)] opacity-60" aria-hidden="true" />
                )}
                <span className="max-w-full truncate text-[length:var(--text-label)] font-semibold text-[var(--text-primary)]">
                  {kiemTraMutation.isPending
                    ? 'Đang phân tích tệp...'
                    : file
                      ? file.name
                      : 'Chọn hoặc kéo thả tệp .xlsx / .csv'}
                </span>
                <span className="max-w-full text-pretty text-[length:var(--text-caption)] leading-relaxed text-[var(--text-primary)] opacity-75">
                  Hỗ trợ trực tiếp tệp Excel xuất tài khoản Office 365 (tối đa 5 MB, 1.000 dòng).
                </span>
              </button>
            </div>
          </FormSection>

          {ketQuaKiemTra ? (
            <FormSection
              tieuDe={`Xem trước (${dinhDangSo(ketQuaKiemTra.tongDong)} dòng)`}
              hanhDong={
                <MacSelect
                  size="sm"
                  align="end"
                  searchable={false}
                  value={locXemTruoc}
                  onChange={(v) => setLocXemTruoc(v as LocXemTruoc)}
                  options={[
                    { value: 'TAT_CA', label: `Tất cả (${dinhDangSo(ketQuaKiemTra.tongDong)})` },
                    { value: 'TAO_MOI', label: `Thêm mới (${dinhDangSo(ketQuaKiemTra.soTaoMoi)})` },
                    { value: 'CAP_NHAT', label: `Cập nhật (${dinhDangSo(ketQuaKiemTra.soCapNhat)})` },
                    { value: 'LOI', label: `Có lỗi (${dinhDangSo(ketQuaKiemTra.soLoi)})` },
                  ]}
                  ariaLabel="Lọc danh sách xem trước nhập Excel"
                />
              }
            >
              {ketQuaKiemTra.daBoQuaCotMatKhau ? (
                <div
                  role="status"
                  className="flex items-start gap-2 rounded-[var(--radius-item)] bg-[var(--success-soft)] px-3 py-2 text-[length:var(--text-caption)] leading-relaxed text-[var(--success)] text-pretty"
                >
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>
                    Đã phát hiện cột mật khẩu (Password) và tự động bỏ qua — hệ thống không lưu mật khẩu vào cơ sở dữ liệu.
                  </span>
                </div>
              ) : null}

              {ketQuaKiemTra.soChuaKhopKhoa > 0 ? (
                <div
                  role="status"
                  className="flex items-start gap-2 rounded-[var(--radius-item)] bg-[var(--warning-soft)] px-3 py-2 text-[length:var(--text-caption)] leading-relaxed text-[var(--warning)] text-pretty"
                >
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>
                    Có {dinhDangSo(ketQuaKiemTra.soChuaKhopKhoa)} dòng chưa khớp tên khoa trong danh mục hệ thống (sẽ lưu theo tên đơn vị gốc).
                  </span>
                </div>
              ) : null}

              <div className="flex flex-wrap items-center justify-between gap-2 text-[length:var(--text-caption)] text-[var(--text-primary)] tabular-nums">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span className="font-semibold text-[var(--success)]">
                    {dinhDangSo(ketQuaKiemTra.soTaoMoi)} thêm mới
                  </span>
                  <span className="font-semibold text-[var(--info)]">
                    {dinhDangSo(ketQuaKiemTra.soCapNhat)} cập nhật
                  </span>
                  {ketQuaKiemTra.soLoi > 0 ? (
                    <span className="font-semibold text-[var(--error)]">
                      {dinhDangSo(ketQuaKiemTra.soLoi)} lỗi
                    </span>
                  ) : null}
                </div>

                {ketQuaKiemTra.soCapNhat > 0 ? (
                  <label className="inline-flex cursor-pointer select-none items-center gap-2 text-[length:var(--text-caption)] text-[var(--text-primary)]">
                    <Checkbox
                      checked={ghiDeTrungLap}
                      disabled={dangBan}
                      onCheckedChange={(v) => setGhiDeTrungLap(Boolean(v))}
                    />
                    <span>Cập nhật tài khoản đã tồn tại</span>
                  </label>
                ) : null}
              </div>

              {ketQuaNhap ? (
                <div
                  role="status"
                  className="flex items-start gap-2 rounded-[var(--radius-item)] bg-[var(--success-soft)] px-3 py-2.5 text-[length:var(--text-caption)] font-medium text-[var(--success)] text-pretty"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>
                    Đã hoàn tất: {dinhDangSo(ketQuaNhap.daTaoMoi)} thêm mới,{' '}
                    {dinhDangSo(ketQuaNhap.daCapNhat)} cập nhật
                    {ketQuaNhap.boQua > 0 ? `, ${dinhDangSo(ketQuaNhap.boQua)} bỏ qua` : ''}
                    {ketQuaNhap.thatBai > 0 ? `, ${dinhDangSo(ketQuaNhap.thatBai)} lỗi` : ''}.
                  </span>
                </div>
              ) : null}

              <div className="mac-scroll-clean max-h-[280px] max-w-full overflow-x-hidden overflow-y-auto rounded-[var(--radius-item)] bg-[var(--tg-mobile-canvas)] md:border md:border-[var(--border)] md:bg-[var(--bg-canvas)]">
                {danhSachLoc.length === 0 ? (
                  <p className="px-3 py-6 text-center text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-75">
                    Không có dòng nào trong mục lọc này.
                  </p>
                ) : (
                  <div className="divide-y divide-[var(--border)]">
                    {danhSachLoc.slice(0, 150).map((row) => (
                      <div
                        key={`${row.soDong}-${row.thongTinQuanLy}`}
                        className="flex flex-col gap-1 px-3 py-2 text-[length:var(--text-caption)] sm:flex-row sm:items-center sm:justify-between sm:gap-3"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                            <span className="font-mono text-[length:var(--text-caption)] opacity-75 tabular-nums">
                              #{row.soDong}
                            </span>
                            <span className="truncate font-semibold text-[var(--text-primary)]">
                              {row.thongTinQuanLy || '—'}
                            </span>
                            {row.mayDangNhap ? (
                              <span className="rounded bg-[var(--bg-subtle)] px-1.5 py-0.5 font-mono text-[length:var(--text-caption)] text-[var(--text-primary)]">
                                {row.mayDangNhap}
                              </span>
                            ) : null}
                          </div>
                          <p className="mt-0.5 truncate text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-75">
                            {row.donViSuDung}
                            {row.ghiChu ? ` · ${row.ghiChu}` : ''}
                          </p>
                          {row.loi.length > 0 ? (
                            <p className="mt-0.5 text-[length:var(--text-caption)] font-medium text-[var(--error)]">
                              {row.loi.join(' ')}
                            </p>
                          ) : row.canhBao.length > 0 ? (
                            <p className="mt-0.5 text-[length:var(--text-caption)] text-[var(--warning)]">
                              {row.canhBao.join(' ')}
                            </p>
                          ) : null}
                        </div>

                        <div className="flex shrink-0 items-center gap-1.5">
                          <span className="whitespace-nowrap text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-75">
                            {row.daKichHoat ? 'Đang dùng' : 'Còn trống'}
                          </span>
                          <TonePillBadge
                            nhan={
                              row.trangThai === 'LOI'
                                ? 'Lỗi'
                                : row.trangThai === 'CAP_NHAT'
                                  ? 'Cập nhật'
                                  : 'Thêm mới'
                            }
                            tone={
                              row.trangThai === 'LOI'
                                ? 'red'
                                : row.trangThai === 'CAP_NHAT'
                                  ? 'blue'
                                  : 'green'
                            }
                          />
                        </div>
                      </div>
                    ))}
                    {danhSachLoc.length > 150 ? (
                      <p className="px-3 py-2 text-center text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-75 text-pretty">
                        Đang hiển thị 150/{dinhDangSo(danhSachLoc.length)} dòng đầu. Toàn bộ dòng hợp lệ vẫn sẽ được nhập đầy đủ.
                      </p>
                    ) : null}
                  </div>
                )}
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
              disabled={dangBan}
              onClick={onDong}
              className="min-w-[84px] font-medium"
            >
              {ketQuaNhap ? 'Đóng' : 'Hủy'}
            </Button>
            {!ketQuaNhap ? (
              <Button
                type="button"
                variant="primary"
                disabled={dangBan || !ketQuaKiemTra || soDongSeGhi === 0}
                dangTai={nhapMutation.isPending}
                onClick={() => setMoXacNhanNhap(true)}
                className="min-w-[144px] font-semibold"
              >
                {soDongSeGhi > 0
                  ? `Nhập ${dinhDangSo(soDongSeGhi)} tài khoản`
                  : 'Nhập dữ liệu'}
              </Button>
            ) : null}
          </FormActions>
        </div>
      </div>

      <ConfirmDestructiveDialog
        open={moXacNhanNhap}
        onOpenChange={(next) => {
          if (!next && !nhapMutation.isPending) setMoXacNhanNhap(false);
        }}
        tieuDe={
          ketQuaKiemTra
            ? `Nhập ${dinhDangSo(soDongSeGhi)} tài khoản ${ketQuaKiemTra.tenDichVu}?`
            : 'Xác nhận nhập dữ liệu?'
        }
        moTa={
          ketQuaKiemTra
            ? `Hệ thống sẽ thêm mới ${dinhDangSo(ketQuaKiemTra.soTaoMoi)} bản ghi${ghiDeTrungLap && ketQuaKiemTra.soCapNhat > 0 ? ` và cập nhật ${dinhDangSo(ketQuaKiemTra.soCapNhat)} tài khoản đã tồn tại` : ''}.${ketQuaKiemTra.daBoQuaCotMatKhau ? '\nCột mật khẩu không được lưu vào hệ thống.' : ''}`
            : ''
        }
        nhanXacNhan="Xác nhận nhập"
        bienThe="primary"
        dangXuLy={nhapMutation.isPending}
        onConfirm={() => {
          void xuLyThucHienNhap();
        }}
      />
    </>
  );
}

export function NhapExcelDichVuKhoaDialog({
  open,
  onOpenChange,
  danhMucDichVu,
  macDinhDanhMucId,
}: NhapExcelDichVuKhoaDialogProps) {
  const [dangXuLy, setDangXuLy] = useState(false);
  const sessionKey = useDialogSessionKey(open, macDinhDanhMucId ?? 'excel-dv-khoa');

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (dangXuLy) return;
        onOpenChange(next);
      }}
    >
      <DialogContent
        onOpenAutoFocus={(e) => {
          e.preventDefault();
          (e.currentTarget as HTMLElement).focus();
        }}
        className="relative flex max-w-[680px] flex-col overflow-hidden p-0"
      >
        <DialogScrollEdge viTri="top" />
        <DialogHeader className="pointer-events-none absolute inset-x-0 top-0 z-20 mb-0 px-4 pb-2 pt-3.5 pr-12 sm:px-4 sm:pt-3.5 sm:pr-12">
          <DialogTitle className="truncate">Nhập Excel tài khoản khoa</DialogTitle>
          <DialogDescription className="sr-only">
            Tải lên tệp Excel hoặc CSV danh sách tài khoản dịch vụ theo khoa phòng, kiểm tra xem trước và xác nhận nhập
          </DialogDescription>
        </DialogHeader>

        <NhapExcelDichVuNoiDung
          key={sessionKey}
          danhMucDichVu={danhMucDichVu}
          macDinhDanhMucId={macDinhDanhMucId}
          onDong={() => onOpenChange(false)}
          onDangXuLyChange={setDangXuLy}
        />
      </DialogContent>
    </Dialog>
  );
}

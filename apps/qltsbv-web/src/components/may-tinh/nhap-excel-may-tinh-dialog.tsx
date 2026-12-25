'use client';

import type {
  KetQuaKiemTraNhapExcel,
  KetQuaThucHienNhapExcel,
} from '@qltsbv/types';
import { useId, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';
import {
  CheckCircle2,
  Download,
  FileSpreadsheet,
  RefreshCw,
  XCircle,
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
import { AnimatedErrorBanner, FormActions, FormSection } from '@/components/ui/form-section';
import { MacSelect } from '@/components/ui/mac-select';
import { goiApi, taiXuongFile } from '@/lib/api-client';
import { dinhDangSo } from '@/lib/format';
import { cn } from '@/lib/utils';

type LocXemTruocMayTinh = 'TAT_CA' | 'HOP_LE' | 'TRUNG_MA' | 'LOI';

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;
const MAX_PREVIEW_ROWS = 150;

export interface NhapExcelMayTinhDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onImported?: () => void;
}

function taiBaoCaoDongLoiCsv(ketQuaKiemTra: KetQuaKiemTraNhapExcel) {
  const dongLoi = ketQuaKiemTra.danhSachXemTruoc.filter((d) => !d.hopLe);
  if (dongLoi.length === 0) return;

  const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
  const lines = [
    [
      'Dòng tệp',
      'Mã tài sản',
      'Mã máy tính',
      'Tên máy tính',
      'Tên mạng (Hostname)',
      'Mã khoa phòng',
      'Địa chỉ IP',
      'Địa chỉ MAC',
      'Chi tiết lỗi cần sửa',
    ]
      .map(esc)
      .join(','),
    ...dongLoi.map((r) =>
      [
        r.soDong,
        r.maTaiSan,
        r.maMayTinh,
        r.tenMay,
        r.hostname,
        r.khoaPhongMa,
        r.ip,
        r.mac,
        r.loi.join('; '),
      ]
        .map(esc)
        .join(','),
    ),
  ];

  const blob = new Blob(['\uFEFF' + lines.join('\r\n')], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'danh-sach-dong-loi-nhap-may-tinh.csv';
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function NhapExcelMayTinhNoiDung({
  onDong,
  onImported,
  onDangXuLyChange,
}: {
  onDong: () => void;
  onImported?: () => void;
  onDangXuLyChange: (busy: boolean) => void;
}) {
  const formId = useId();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const dangKiemTraRef = useRef(false);
  const dangNhapRef = useRef(false);
  const dangTaiMauRef = useRef(false);

  const [file, setFile] = useState<File | null>(null);
  const [dangKeoTha, setDangKeoTha] = useState(false);
  const [dangKiemTra, setDangKiemTra] = useState(false);
  const [dangNhap, setDangNhap] = useState(false);
  const [dangTaiMau, setDangTaiMau] = useState(false);
  const [ghiDeTrungLap, setGhiDeTrungLap] = useState(false);
  const [locXemTruoc, setLocXemTruoc] = useState<LocXemTruocMayTinh>('TAT_CA');
  const [ketQuaKiemTra, setKetQuaKiemTra] = useState<KetQuaKiemTraNhapExcel | null>(null);
  const [ketQuaNhap, setKetQuaNhap] = useState<KetQuaThucHienNhapExcel | null>(null);
  const [loi, setLoi] = useState<string | null>(null);
  const [moXacNhanNhap, setMoXacNhanNhap] = useState(false);

  const dangBan = dangKiemTra || dangNhap;

  const chayKiemTra = async (nextFile: File) => {
    if (dangKiemTraRef.current) return;
    dangKiemTraRef.current = true;
    setDangKiemTra(true);
    setLoi(null);
    setKetQuaNhap(null);
    setLocXemTruoc('TAT_CA');
    onDangXuLyChange(true);

    try {
      const form = new FormData();
      form.append('file', nextFile);
      const res = await goiApi<KetQuaKiemTraNhapExcel>('/may-tinh/nhap-excel/kiem-tra', {
        method: 'POST',
        body: form,
      });
      setKetQuaKiemTra(res);
    } catch (err) {
      setKetQuaKiemTra(null);
      setLoi(
        err instanceof Error
          ? err.message
          : 'Chưa thể đọc tệp dữ liệu. Vui lòng kiểm tra định dạng .xlsx hoặc .csv.',
      );
    } finally {
      dangKiemTraRef.current = false;
      setDangKiemTra(false);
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
    if (picked.size > MAX_FILE_SIZE_BYTES) {
      setLoi('Tệp vượt quá dung lượng tối đa 10 MB.');
      return;
    }
    setFile(picked);
    void chayKiemTra(picked);
  };

  const xuLyTaiMau = async () => {
    if (dangTaiMauRef.current) return;
    dangTaiMauRef.current = true;
    setDangTaiMau(true);
    try {
      await taiXuongFile('/may-tinh/nhap-excel/mau', 'mau-nhap-may-tinh-qltsbv.xlsx');
      toast.success('Đã tải tệp mẫu nhập máy tính.');
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : 'Không thể tải tệp mẫu. Vui lòng thử lại.',
      );
    } finally {
      dangTaiMauRef.current = false;
      setDangTaiMau(false);
    }
  };

  const xuLyThucHienNhap = async () => {
    if (!file || !ketQuaKiemTra || dangNhapRef.current) return;
    dangNhapRef.current = true;
    setDangNhap(true);
    setLoi(null);
    onDangXuLyChange(true);

    try {
      const form = new FormData();
      form.append('file', file);
      form.append('ghiDeTrungLap', ghiDeTrungLap ? 'true' : 'false');
      const res = await goiApi<KetQuaThucHienNhapExcel>('/may-tinh/nhap-excel/thuc-hien', {
        method: 'POST',
        body: form,
      });
      setKetQuaNhap(res);
      setMoXacNhanNhap(false);
      if (res.daTaoMoi > 0 || res.daCapNhatGhiDe > 0) {
        onImported?.();
      }
      toast.success(
        `Đã thêm ${dinhDangSo(res.daTaoMoi)} và cập nhật ${dinhDangSo(res.daCapNhatGhiDe)} máy tính.`,
      );
    } catch (err) {
      setMoXacNhanNhap(false);
      setLoi(
        err instanceof Error
          ? err.message
          : 'Không thể nhập dữ liệu máy tính. Vui lòng thử lại.',
      );
    } finally {
      dangNhapRef.current = false;
      setDangNhap(false);
      onDangXuLyChange(false);
    }
  };

  const soDongThemMoi = ketQuaKiemTra
    ? Math.max(0, ketQuaKiemTra.soDongHopLe - ketQuaKiemTra.soDongTrungDb)
    : 0;
  const soDongThucNhap = ketQuaKiemTra
    ? ghiDeTrungLap
      ? ketQuaKiemTra.soDongHopLe
      : soDongThemMoi
    : 0;
  const coGhiDeThucTe = Boolean(
    ghiDeTrungLap && ketQuaKiemTra && ketQuaKiemTra.soDongTrungDb > 0,
  );

  const danhSachLoc = useMemo(() => {
    if (!ketQuaKiemTra) return [];
    if (locXemTruoc === 'TAT_CA') return ketQuaKiemTra.danhSachXemTruoc;
    if (locXemTruoc === 'LOI') {
      return ketQuaKiemTra.danhSachXemTruoc.filter((d) => !d.hopLe);
    }
    if (locXemTruoc === 'TRUNG_MA') {
      return ketQuaKiemTra.danhSachXemTruoc.filter((d) => d.hopLe && d.trungTrongDb);
    }
    return ketQuaKiemTra.danhSachXemTruoc.filter((d) => d.hopLe && !d.trungTrongDb);
  }, [ketQuaKiemTra, locXemTruoc]);

  return (
    <>
      <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden">
        <div className="mac-scroll-clean min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-3.5 pb-[88px] pt-[56px] [scroll-padding-bottom:96px] [scroll-padding-top:64px] sm:px-4">
          <AnimatedErrorBanner loi={loi} />

          <FormSection className="space-y-3">
            <input
              ref={fileInputRef}
              id={`${formId}-file`}
              type="file"
              tabIndex={-1}
              accept=".xlsx,.csv"
              aria-label="Chọn tệp Excel hoặc CSV để nhập máy tính"
              className="sr-only"
              onChange={(e) => {
                const picked = e.target.files?.[0];
                e.target.value = '';
                xuLyChonTep(picked);
              }}
            />

            <div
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
                'flex flex-col items-center justify-center gap-2 rounded-[var(--radius-8)] px-4 py-6 text-center transition-colors',
                dangKeoTha
                  ? 'bg-[var(--primary-soft)] shadow-[var(--shadow-focus-inset)]'
                  : 'bg-[var(--bg-control)]',
              )}
            >
              <FileSpreadsheet
                className={cn(
                  'h-7 w-7',
                  file ? 'text-[var(--primary)]' : 'text-[var(--text-primary)]',
                )}
                aria-hidden="true"
              />

              {dangKiemTra ? (
                <>
                  <p className="text-[length:var(--text-label)] font-medium text-[var(--text-primary)]">
                    Đang kiểm tra dữ liệu...
                  </p>
                  {file ? (
                    <p className="max-w-full truncate text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-75">
                      {file.name}
                    </p>
                  ) : null}
                </>
              ) : file ? (
                <>
                  <p className="max-w-full text-[length:var(--text-label)] font-medium text-[var(--text-primary)] [overflow-wrap:anywhere]">
                    {file.name}
                  </p>
                  <p className="text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-75 tabular-nums">
                    {new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 1 }).format(
                      file.size / 1024,
                    )}{' '}
                    KB
                  </p>
                </>
              ) : (
                <>
                  <p className="text-[length:var(--text-label)] font-medium text-[var(--text-primary)]">
                    Chọn hoặc kéo thả tệp .xlsx, .csv
                  </p>
                  <p className="text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-75 text-pretty">
                    Dung lượng tối đa 10 MB, tối đa 2.000 dòng dữ liệu.
                  </p>
                </>
              )}

              <div className="mt-1 flex flex-wrap items-center justify-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={dangBan}
                  className="rounded-full font-medium"
                  onClick={() => fileInputRef.current?.click()}
                >
                  {file ? 'Đổi tệp' : 'Chọn tệp'}
                </Button>

                {file && !ketQuaKiemTra && !dangKiemTra ? (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={dangBan}
                    className="rounded-full font-medium"
                    onClick={() => void chayKiemTra(file)}
                  >
                    <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                    Kiểm tra lại
                  </Button>
                ) : null}

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  dangTai={dangTaiMau}
                  disabled={dangBan}
                  className="rounded-full font-medium"
                  onClick={() => void xuLyTaiMau()}
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  Tải tệp mẫu
                </Button>
              </div>
            </div>

            <div className="space-y-0.5">
              <label className="flex min-h-11 cursor-pointer select-none items-start gap-2.5 py-2.5 text-[length:var(--text-caption)] leading-5 text-[var(--text-primary)]">
                <Checkbox
                  checked={ghiDeTrungLap}
                  disabled={dangBan}
                  className="mt-0.5"
                  onCheckedChange={(checked) => setGhiDeTrungLap(checked === true)}
                />
                <span>Ghi đè thông tin các máy tính trùng mã tài sản đã có</span>
              </label>
              <p className="pl-[26px] text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-75 text-pretty">
                Nếu không chọn, các dòng trùng mã hiện có sẽ được bỏ qua.
              </p>
            </div>
          </FormSection>

          {ketQuaNhap ? (
            <div
              role="status"
              aria-live="polite"
              className={cn(
                'space-y-2.5 rounded-[var(--radius-12)] p-4 text-[length:var(--text-caption)]',
                ketQuaNhap.thatBai > 0 ? 'bg-[var(--warning-soft)]' : 'bg-[var(--success-soft)]',
              )}
            >
              <div
                className={cn(
                  'flex items-center gap-2 font-medium',
                  ketQuaNhap.thatBai > 0 ? 'text-[var(--warning)]' : 'text-[var(--success)]',
                )}
              >
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Hoàn tất nhập dữ liệu máy tính</span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-center tabular-nums sm:grid-cols-4">
                <div className="rounded-[var(--radius-6)] bg-[var(--bg-inset)] py-2">
                  <p className="text-[var(--text-primary)] opacity-75">Thêm mới</p>
                  <p className="font-semibold text-[var(--text-primary)]">
                    {dinhDangSo(ketQuaNhap.daTaoMoi)}
                  </p>
                </div>
                <div className="rounded-[var(--radius-6)] bg-[var(--bg-inset)] py-2">
                  <p className="text-[var(--text-primary)] opacity-75">Cập nhật</p>
                  <p className="font-semibold text-[var(--text-primary)]">
                    {dinhDangSo(ketQuaNhap.daCapNhatGhiDe)}
                  </p>
                </div>
                <div className="rounded-[var(--radius-6)] bg-[var(--bg-inset)] py-2">
                  <p className="text-[var(--text-primary)] opacity-75">Bỏ qua</p>
                  <p className="font-semibold text-[var(--text-primary)]">
                    {dinhDangSo(ketQuaNhap.boQua)}
                  </p>
                </div>
                <div className="rounded-[var(--radius-6)] bg-[var(--bg-inset)] py-2">
                  <p className="text-[var(--text-primary)] opacity-75">Thất bại</p>
                  <p
                    className={cn(
                      'font-semibold',
                      ketQuaNhap.thatBai > 0
                        ? 'text-[var(--error)]'
                        : 'text-[var(--text-primary)]',
                    )}
                  >
                    {dinhDangSo(ketQuaNhap.thatBai)}
                  </p>
                </div>
              </div>

              {ketQuaNhap.chiTietLoi.length > 0 ? (
                <div className="mac-scroll-clean max-h-28 space-y-1 overflow-y-auto overscroll-contain rounded-[var(--radius-6)] bg-[var(--error-soft)] p-2.5 text-[var(--error)]">
                  {ketQuaNhap.chiTietLoi.map((item) => (
                    <p
                      key={`${item.soDong}-${item.maTaiSan}`}
                      className="tabular-nums [overflow-wrap:anywhere]"
                    >
                      Dòng {dinhDangSo(item.soDong)}
                      {item.maTaiSan ? ` · ${item.maTaiSan}` : ''}: {item.lyDo}
                    </p>
                  ))}
                </div>
              ) : null}
            </div>
          ) : null}

          {ketQuaKiemTra ? (
            <FormSection
              tieuDe={`Xem trước (${dinhDangSo(ketQuaKiemTra.tongDong)} dòng)`}
              className="space-y-3"
              hanhDong={
                <MacSelect
                  size="sm"
                  align="end"
                  searchable={false}
                  value={locXemTruoc}
                  onChange={(v) => setLocXemTruoc(v as LocXemTruocMayTinh)}
                  options={[
                    { value: 'TAT_CA', label: `Tất cả (${dinhDangSo(ketQuaKiemTra.tongDong)})` },
                    { value: 'HOP_LE', label: `Thêm mới (${dinhDangSo(soDongThemMoi)})` },
                    {
                      value: 'TRUNG_MA',
                      label: `Trùng mã (${dinhDangSo(ketQuaKiemTra.soDongTrungDb)})`,
                    },
                    { value: 'LOI', label: `Có lỗi (${dinhDangSo(ketQuaKiemTra.soDongLoi)})` },
                  ]}
                  ariaLabel="Lọc danh sách xem trước nhập máy tính"
                />
              }
            >
              <div className="grid grid-cols-2 gap-2 text-center text-[length:var(--text-caption)] tabular-nums sm:grid-cols-4">
                <div className="rounded-[var(--radius-6)] bg-[var(--bg-control)] py-2">
                  <p className="text-[var(--text-primary)] opacity-75">Tổng dòng</p>
                  <p className="font-semibold text-[var(--text-primary)]">
                    {dinhDangSo(ketQuaKiemTra.tongDong)}
                  </p>
                </div>
                <div className="rounded-[var(--radius-6)] bg-[var(--bg-control)] py-2">
                  <p className="text-[var(--text-primary)] opacity-75">Thêm mới</p>
                  <p className="font-semibold text-[var(--success)]">
                    {dinhDangSo(soDongThemMoi)}
                  </p>
                </div>
                <div className="rounded-[var(--radius-6)] bg-[var(--bg-control)] py-2">
                  <p className="text-[var(--text-primary)] opacity-75">Trùng mã</p>
                  <p
                    className={cn(
                      'font-semibold',
                      ketQuaKiemTra.soDongTrungDb > 0
                        ? 'text-[var(--warning)]'
                        : 'text-[var(--text-primary)]',
                    )}
                  >
                    {dinhDangSo(ketQuaKiemTra.soDongTrungDb)}
                  </p>
                </div>
                <div className="rounded-[var(--radius-6)] bg-[var(--bg-control)] py-2">
                  <p className="text-[var(--text-primary)] opacity-75">Có lỗi</p>
                  <p
                    className={cn(
                      'font-semibold',
                      ketQuaKiemTra.soDongLoi > 0
                        ? 'text-[var(--error)]'
                        : 'text-[var(--text-primary)]',
                    )}
                  >
                    {dinhDangSo(ketQuaKiemTra.soDongLoi)}
                  </p>
                </div>
              </div>

              {ketQuaKiemTra.soDongLoi > 0 ? (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-8)] bg-[var(--error-soft)] px-3 py-2 text-[length:var(--text-caption)]">
                  <span className="font-medium text-[var(--error)] tabular-nums">
                    Có {dinhDangSo(ketQuaKiemTra.soDongLoi)} dòng chưa hợp lệ cần kiểm tra lại.
                  </span>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="rounded-full font-medium"
                    onClick={() => taiBaoCaoDongLoiCsv(ketQuaKiemTra)}
                  >
                    <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    Tải dòng lỗi
                  </Button>
                </div>
              ) : null}

              <div className="mac-scroll-clean max-h-[260px] max-w-full overflow-x-hidden overflow-y-auto overscroll-contain rounded-[var(--radius-8)] bg-[var(--tg-mobile-canvas)] md:bg-[var(--bg-canvas)]">
                {danhSachLoc.length === 0 ? (
                  <p className="px-3 py-6 text-center text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-75">
                    Không có dòng nào trong mục lọc này.
                  </p>
                ) : (
                  <div className="divide-y divide-[var(--border)]">
                    {danhSachLoc.slice(0, MAX_PREVIEW_ROWS).map((row) => (
                      <div
                        key={row.soDong}
                        className={cn(
                          'flex flex-col gap-1.5 px-3 py-2.5 text-[length:var(--text-caption)] sm:flex-row sm:items-start sm:justify-between sm:gap-3',
                          !row.hopLe && 'bg-[var(--error-soft)]/40',
                        )}
                      >
                        <div className="min-w-0 flex-1 space-y-0.5">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                            <span className="font-mono opacity-75 tabular-nums">
                              #{dinhDangSo(row.soDong)}
                            </span>
                            <span className="truncate font-semibold text-[var(--text-primary)]">
                              {row.maTaiSan || '—'}
                            </span>
                            {row.maMayTinh ? (
                              <span className="rounded bg-[var(--bg-subtle)] px-1.5 py-0.5 font-mono text-[var(--text-primary)]">
                                {row.maMayTinh}
                              </span>
                            ) : null}
                          </div>

                          <p className="truncate text-[var(--text-primary)] opacity-75">
                            {[row.tenMay || '—', row.khoaPhongMa, row.ip]
                              .filter(Boolean)
                              .join(' · ')}
                          </p>

                          {!row.hopLe ? (
                            <ul className="space-y-0.5 pt-0.5 text-[var(--error)]">
                              {row.loi.map((msg, idx) => (
                                <li key={idx} className="flex items-start gap-1.5 leading-snug">
                                  <XCircle
                                    className="mt-0.5 h-3.5 w-3.5 shrink-0"
                                    aria-hidden="true"
                                  />
                                  <span className="[overflow-wrap:anywhere]">{msg}</span>
                                </li>
                              ))}
                            </ul>
                          ) : row.trungTrongDb && row.canhBao.length > 0 ? (
                            <p className="pt-0.5 leading-snug text-[var(--warning)] [overflow-wrap:anywhere]">
                              {row.canhBao.join('; ')}
                            </p>
                          ) : null}
                        </div>

                        <div className="shrink-0">
                          {!row.hopLe ? (
                            <span className="inline-flex items-center rounded-full bg-[var(--error-soft)] px-2.5 py-0.5 font-medium text-[var(--error)] whitespace-nowrap">
                              Lỗi
                            </span>
                          ) : row.trungTrongDb ? (
                            <span className="inline-flex items-center rounded-full bg-[var(--warning-soft)] px-2.5 py-0.5 font-medium text-[var(--warning)] whitespace-nowrap">
                              Trùng mã
                            </span>
                          ) : (
                            <span className="inline-flex items-center rounded-full bg-[var(--success-soft)] px-2.5 py-0.5 font-medium text-[var(--success)] whitespace-nowrap">
                              Hợp lệ
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                    {danhSachLoc.length > MAX_PREVIEW_ROWS ? (
                      <p className="px-3 py-2 text-center text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-75 text-pretty">
                        Đang hiển thị {dinhDangSo(MAX_PREVIEW_ROWS)}/{dinhDangSo(danhSachLoc.length)}{' '}
                        dòng đầu. Toàn bộ dòng hợp lệ vẫn sẽ được nhập đầy đủ.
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
              className="min-w-[80px] font-medium"
            >
              {ketQuaNhap ? 'Đóng' : 'Hủy'}
            </Button>
            {!ketQuaNhap ? (
              <Button
                type="button"
                variant="primary"
                dangTai={dangNhap}
                disabled={dangBan || !ketQuaKiemTra || soDongThucNhap === 0}
                onClick={() => setMoXacNhanNhap(true)}
                className="min-w-[132px] font-semibold"
              >
                {ketQuaKiemTra && soDongThucNhap > 0
                  ? `Nhập ${dinhDangSo(soDongThucNhap)} máy tính`
                  : 'Nhập dữ liệu'}
              </Button>
            ) : null}
          </FormActions>
        </div>
      </div>

      <ConfirmDestructiveDialog
        open={moXacNhanNhap}
        onOpenChange={(next) => {
          if (!next && !dangNhap) setMoXacNhanNhap(false);
        }}
        tieuDe={`Nhập ${dinhDangSo(soDongThucNhap)} máy tính từ "${file?.name ?? ''}"?`}
        moTa={
          coGhiDeThucTe
            ? `Thêm ${dinhDangSo(soDongThemMoi)} máy mới và ghi đè ${dinhDangSo(ketQuaKiemTra?.soDongTrungDb ?? 0)} máy trùng mã.\nThao tác này không thể hoàn tác.`
            : `Thêm ${dinhDangSo(soDongThemMoi)} máy mới, bỏ qua dòng trùng mã.`
        }
        nhanXacNhan={coGhiDeThucTe ? 'Ghi đè & nhập' : 'Nhập dữ liệu'}
        bienThe={coGhiDeThucTe ? 'destructive' : 'primary'}
        dangXuLy={dangNhap}
        onConfirm={() => {
          void xuLyThucHienNhap();
        }}
      />
    </>
  );
}

export function NhapExcelMayTinhDialog({
  open,
  onOpenChange,
  onImported,
}: NhapExcelMayTinhDialogProps) {
  const [dangXuLy, setDangXuLy] = useState(false);
  const sessionKey = useDialogSessionKey(open, 'nhap-excel-may-tinh');

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (dangXuLy) return;
        onOpenChange(next);
      }}
    >
      <DialogContent
        khongTruotPhai
        className="relative flex max-w-[560px] flex-col overflow-hidden p-0"
      >
        <DialogScrollEdge viTri="top" />
        <DialogHeader className="pointer-events-none absolute inset-x-0 top-0 z-20 mb-0 px-4 pb-2 pt-3.5 pr-12 sm:px-4 sm:pt-3.5 sm:pr-12">
          <DialogTitle className="truncate">Nhập dữ liệu máy tính</DialogTitle>
          <DialogDescription className="sr-only">
            Tải lên tệp Excel hoặc CSV danh sách máy tính, kiểm tra xem trước và xác nhận nhập vào hệ thống.
          </DialogDescription>
        </DialogHeader>

        <NhapExcelMayTinhNoiDung
          key={sessionKey}
          onDong={() => onOpenChange(false)}
          onImported={onImported}
          onDangXuLyChange={setDangXuLy}
        />
      </DialogContent>
    </Dialog>
  );
}

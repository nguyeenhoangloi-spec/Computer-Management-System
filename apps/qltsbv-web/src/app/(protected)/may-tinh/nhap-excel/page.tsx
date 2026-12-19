'use client';

import {
  MA_QUYEN,
  type KetQuaKiemTraNhapExcel,
  type KetQuaThucHienNhapExcel,
} from '@qltsbv/types';
import { CheckCircle2, Download, FileSpreadsheet, IconChimNen, Upload, XCircle } from '@/components/icons/qltsbv-icons';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { BaoVeTrang } from '@/components/phan-quyen/bao-ve-quyen';
import { ConfirmDestructiveDialog } from '@/components/ui/alert-dialog';
import { BackLink } from '@/components/ui/back-link';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  DataTable,
  DataTableBody,
  DataTableHead,
  DataTablePagination,
  DataTableRow,
  DataTableScroll,
  DataTableTd,
  DataTableTh,
} from '@/components/ui/data-table';
import { goiApi, taiXuongFile } from '@/lib/api-client';
import { dinhDangSo } from '@/lib/format';
import { coOverlayDangMo, dangNhapLieu, laPhimTatBiChan } from '@/lib/keyboard-shortcuts';
import { quayLaiHoacMacDinh } from '@/lib/lich-su-dieu-huong';
import { cn } from '@/lib/utils';

function NhapExcelMayTinhNoiDung() {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [dangKiemTra, setDangKiemTra] = useState(false);
  const [dangNhap, setDangNhap] = useState(false);
  const [dangTaiMau, setDangTaiMau] = useState(false);
  const dangKiemTraRef = useRef(false);
  const dangNhapRef = useRef(false);
  const dangTaiMauRef = useRef(false);
  const [ghiDeTrungLap, setGhiDeTrungLap] = useState(false);
  const [ketQuaKiemTra, setKetQuaKiemTra] = useState<KetQuaKiemTraNhapExcel | null>(null);
  const [trangXemTruoc, setTrangXemTruoc] = useState(1);
  const [ketQuaNhap, setKetQuaNhap] = useState<KetQuaThucHienNhapExcel | null>(null);
  const [moXacNhanNhap, setMoXacNhanNhap] = useState(false);
  const KICH_THUOC_TRANG_XEM_TRUOC = 50;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (laPhimTatBiChan(e)) return;
      if (e.key !== 'Escape' || e.ctrlKey || e.metaKey || e.altKey) return;
      if (dangNhapLieu(e.target) || coOverlayDangMo()) return;
      e.preventDefault();
      quayLaiHoacMacDinh(router, '/may-tinh');
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [router]);

  async function xuLyTaiMau() {
    if (dangTaiMauRef.current) return;
    dangTaiMauRef.current = true;
    setDangTaiMau(true);
    try {
      await taiXuongFile('/may-tinh/nhap-excel/mau', 'mau-nhap-may-tinh-qltsbv.xlsx');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Không thể tải tệp mẫu');
    } finally {
      dangTaiMauRef.current = false;
      setDangTaiMau(false);
    }
  }

  async function xuLyKiemTra() {
    if (!file || dangKiemTraRef.current) return;
    dangKiemTraRef.current = true;
    setDangKiemTra(true);
    try {
      const form = new FormData();
      form.append('file', file);
      const res = await goiApi<KetQuaKiemTraNhapExcel>('/may-tinh/nhap-excel/kiem-tra', {
        method: 'POST',
        body: form,
      });
      setKetQuaNhap(null);
      setTrangXemTruoc(1);
      setKetQuaKiemTra(res);
      toast.success(`Đã phân tích ${dinhDangSo(res.tongDong)} dòng dữ liệu.`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Lỗi phân tích tệp Excel');
    } finally {
      dangKiemTraRef.current = false;
      setDangKiemTra(false);
    }
  }

  async function xuLyThucHienNhap() {
    if (!file || dangNhapRef.current) return;
    dangNhapRef.current = true;
    setDangNhap(true);
    try {
      const form = new FormData();
      form.append('file', file);
      form.append('ghiDeTrungLap', ghiDeTrungLap ? 'true' : 'false');
      const res = await goiApi<KetQuaThucHienNhapExcel>('/may-tinh/nhap-excel/thuc-hien', {
        method: 'POST',
        body: form,
      });
      setKetQuaNhap(res);
      toast.success(
        `Đã nhập mới ${dinhDangSo(res.daTaoMoi)} và cập nhật ${dinhDangSo(res.daCapNhatGhiDe)} máy tính.`,
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Nhập dữ liệu thất bại');
    } finally {
      dangNhapRef.current = false;
      setDangNhap(false);
      setMoXacNhanNhap(false);
    }
  }

  function taiBaoCaoDongLoi() {
    if (!ketQuaKiemTra) return;
    const dongLoi = ketQuaKiemTra.danhSachXemTruoc.filter((d) => !d.hopLe);
    if (dongLoi.length === 0) return;
    const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
    const lines = [
      ['Dòng tệp', 'Mã tài sản', 'Mã máy tính', 'Tên máy', 'Hostname', 'Mã khoa phòng', 'IP', 'MAC', 'Chi tiết lỗi cần sửa']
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
    const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'danh-sach-dong-loi-nhap-may-tinh.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="mx-auto max-w-5xl space-y-4">
      <div className="space-y-3">
        <div>
          <BackLink quayLaiThongMinh href="/may-tinh" nhan="Danh sách máy tính" />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-xl font-semibold text-[var(--text-primary)]">Nhập dữ liệu máy tính</h1>

          <Button
            type="button"
            variant="outline"
            dangTai={dangTaiMau}
            onClick={() => void xuLyTaiMau()}
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            File mẫu (.xlsx)
          </Button>
        </div>
      </div>

      {/* Buoc tai tep & kiem tra */}
      <div className="mac-card relative overflow-hidden p-4 sm:p-5 space-y-4">
        <IconChimNen
          tone="emerald"
          className="-bottom-6 -right-3 opacity-[0.06] dark:opacity-[0.08]"
        >
          <FileSpreadsheet className="h-32 w-32" strokeWidth={1.15} />
        </IconChimNen>
        <div className="relative z-10 flex flex-col gap-3 sm:flex-row sm:items-center">
          <label className="flex min-h-11 min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-[var(--radius-8)] bg-[var(--bg-inset)] px-4 py-3 text-xs transition-colors [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-[var(--primary)] has-[:focus-visible]:outline-offset-2">
            <FileSpreadsheet className="h-5 w-5 shrink-0 text-[var(--text-primary)]" aria-hidden="true" />
            <span
              title={file ? `${file.name} (${dinhDangSo(Math.max(1, Math.round(file.size / 1024)))} KB)` : undefined}
              className="min-w-0 flex-1 truncate font-medium tabular-nums"
            >
              {file
                ? `${file.name} (${dinhDangSo(Math.max(1, Math.round(file.size / 1024)))} KB)`
                : 'Chọn tệp .xlsx hoặc .csv (≤ 10MB, tối đa 2.000 dòng)'}
            </span>
            <input
              type="file"
              accept=".xlsx,.csv"
              aria-label="Chọn tệp Excel hoặc CSV để kiểm tra"
              className="sr-only"
              onChange={(e) => {
                setFile(e.target.files?.[0] ?? null);
                setKetQuaKiemTra(null);
                setKetQuaNhap(null);
              }}
            />
          </label>
          <Button
            type="button"
            disabled={!file}
            dangTai={dangKiemTra}
            onClick={() => void xuLyKiemTra()}
          >
            <Upload className="h-4 w-4" /> Phân tích & Xem trước
          </Button>
        </div>

        {ketQuaKiemTra ? (() => {
          const tongTrangXemTruoc = Math.max(
            1,
            Math.ceil(ketQuaKiemTra.danhSachXemTruoc.length / KICH_THUOC_TRANG_XEM_TRUOC),
          );
          const trangHienTaiXemTruoc = Math.min(trangXemTruoc, tongTrangXemTruoc);
          const danhSachXemTruocTrang = ketQuaKiemTra.danhSachXemTruoc.slice(
            (trangHienTaiXemTruoc - 1) * KICH_THUOC_TRANG_XEM_TRUOC,
            trangHienTaiXemTruoc * KICH_THUOC_TRANG_XEM_TRUOC,
          );
          return (
          <div className="relative z-10 space-y-4 pt-2">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 text-xs">
              <div className="min-w-0 rounded-[var(--radius-8)] bg-[var(--bg-inset)] p-3.5">
                <p className="text-[var(--text-primary)]">Tổng số dòng</p>
                <p className="font-mono text-lg font-bold tabular-nums [overflow-wrap:anywhere]">{dinhDangSo(ketQuaKiemTra.tongDong)}</p>
              </div>
              <div className="min-w-0 rounded-[var(--radius-8)] bg-[var(--bg-inset)] p-3.5">
                <p className="text-[var(--text-primary)]">Hợp lệ</p>
                <p className="font-mono text-lg font-bold tabular-nums text-[var(--text-primary)] [overflow-wrap:anywhere]">
                  {dinhDangSo(ketQuaKiemTra.soDongHopLe)}
                </p>
              </div>
              <div className="min-w-0 rounded-[var(--radius-8)] bg-[var(--bg-inset)] p-3.5">
                <p className="text-[var(--text-primary)]">Trùng mã hiện có</p>
                <p className="font-mono text-lg font-bold tabular-nums text-[var(--warning)] [overflow-wrap:anywhere]">
                  {dinhDangSo(ketQuaKiemTra.soDongTrungDb)}
                </p>
              </div>
              <div className="min-w-0 rounded-[var(--radius-8)] bg-[var(--bg-inset)] p-3.5">
                <p className="text-[var(--text-primary)]">Lỗi cần sửa</p>
                <p className="font-mono text-lg font-bold tabular-nums text-[var(--error)] [overflow-wrap:anywhere]">
                  {dinhDangSo(ketQuaKiemTra.soDongLoi)}
                </p>
              </div>
            </div>

            {/* Bảng xem trước trên Tablet & Desktop (>= 768px) */}
            <div className="hidden overflow-hidden rounded-[var(--radius-8)] bg-[var(--bg-inset)] md:block">
              <DataTableScroll className="max-h-96 min-h-0">
                <DataTable>
                  <DataTableHead>
                    <tr>
                      <DataTableTh className="w-12 whitespace-nowrap">Dòng</DataTableTh>
                      <DataTableTh className="whitespace-nowrap">Mã tài sản</DataTableTh>
                      <DataTableTh className="whitespace-nowrap">Mã máy</DataTableTh>
                      <DataTableTh className="min-w-[140px]">Tên máy</DataTableTh>
                      <DataTableTh className="whitespace-nowrap">Khoa</DataTableTh>
                      <DataTableTh className="whitespace-nowrap">IP</DataTableTh>
                      <DataTableTh className="min-w-[220px]">Trạng thái kiểm tra</DataTableTh>
                    </tr>
                  </DataTableHead>
                  <DataTableBody>
                    {danhSachXemTruocTrang.map((row) => (
                      <DataTableRow
                        key={row.soDong}
                        className={cn(!row.hopLe && 'bg-[var(--error-soft)]/50')}
                      >
                        <DataTableTd className="align-top font-mono text-xs tabular-nums whitespace-nowrap">
                          {dinhDangSo(row.soDong)}
                        </DataTableTd>
                        <DataTableTd className="align-top max-w-[150px] font-mono text-xs font-semibold">
                          <span className="block truncate" title={row.maTaiSan || undefined}>
                            {row.maTaiSan || '—'}
                          </span>
                        </DataTableTd>
                        <DataTableTd className="align-top max-w-[130px] font-mono text-xs">
                          <span className="block truncate" title={row.maMayTinh || undefined}>
                            {row.maMayTinh || '—'}
                          </span>
                        </DataTableTd>
                        <DataTableTd className="align-top max-w-[180px] [overflow-wrap:anywhere]">
                          {row.tenMay || '—'}
                        </DataTableTd>
                        <DataTableTd className="align-top max-w-[120px] font-mono text-xs">
                          <span className="block truncate" title={row.khoaPhongMa || undefined}>
                            {row.khoaPhongMa || '—'}
                          </span>
                        </DataTableTd>
                        <DataTableTd className="align-top max-w-[140px] font-mono text-xs tabular-nums">
                          <span className="block truncate" title={row.ip || undefined}>
                            {row.ip || '—'}
                          </span>
                        </DataTableTd>
                        <DataTableTd className="align-top text-xs [overflow-wrap:anywhere]">
                          {!row.hopLe ? (
                            <ul className="space-y-1 text-[var(--error)]">
                              {row.loi.map((msg, idx) => (
                                <li key={idx} className="flex items-start gap-1.5 leading-snug">
                                  <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                  <span>{msg}</span>
                                </li>
                              ))}
                            </ul>
                          ) : row.trungTrongDb ? (
                            <span className="leading-snug text-[var(--warning)] [overflow-wrap:anywhere]">
                              {row.canhBao.join('; ')}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[var(--success-soft)] px-2.5 py-0.5 font-medium text-[var(--success)] whitespace-nowrap">
                              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" /> Hợp lệ
                            </span>
                          )}
                        </DataTableTd>
                      </DataTableRow>
                    ))}
                  </DataTableBody>
                </DataTable>
              </DataTableScroll>
            </div>

            {/* Danh sách thẻ dọc trên Mobile (< 768px) — thấy ngay lỗi mà không phải cuộn ngang 7 cột */}
            <div className="mac-scroll-clean max-h-96 space-y-2.5 overflow-y-auto overscroll-contain md:hidden">
              {danhSachXemTruocTrang.map((row) => (
                <article
                  key={row.soDong}
                  className={cn(
                    'rounded-[var(--radius-8)] p-3 text-xs space-y-2',
                    !row.hopLe ? 'bg-[var(--error-soft)]/55' : 'bg-[var(--bg-inset)]',
                  )}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="min-w-0 font-mono font-semibold text-[var(--text-primary)] tabular-nums [overflow-wrap:anywhere]">
                      Dòng #{dinhDangSo(row.soDong)} · {row.maTaiSan || '—'}
                    </span>
                    <span className="min-w-0 font-mono text-[var(--text-primary)] [overflow-wrap:anywhere]">
                      {row.khoaPhongMa || '—'}
                    </span>
                  </div>
                  <p className="font-medium text-[var(--text-primary)] [overflow-wrap:anywhere]">
                    {row.tenMay || '—'}
                    {row.maMayTinh ? ` (${row.maMayTinh})` : ''}
                    {row.ip ? ` · ${row.ip}` : ''}
                  </p>
                  {!row.hopLe ? (
                    <ul className="space-y-1 text-[var(--error)]">
                      {row.loi.map((msg, idx) => (
                        <li key={idx} className="flex items-start gap-1.5 leading-snug">
                          <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span className="[overflow-wrap:anywhere]">{msg}</span>
                        </li>
                      ))}
                    </ul>
                  ) : row.trungTrongDb ? (
                    <p className="leading-snug text-[var(--warning)] [overflow-wrap:anywhere]">
                      {row.canhBao.join('; ')}
                    </p>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[var(--success-soft)] px-2.5 py-0.5 font-medium text-[var(--success)] whitespace-nowrap">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" /> Hợp lệ
                    </span>
                  )}
                </article>
              ))}
            </div>

            {tongTrangXemTruoc > 1 ? (
              <DataTablePagination
                trang={trangHienTaiXemTruoc}
                tongTrang={tongTrangXemTruoc}
                onChuyenTrang={setTrangXemTruoc}
                flush
              />
            ) : null}

            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="flex min-h-11 items-center gap-2 text-xs cursor-pointer">
                <Checkbox
                  checked={ghiDeTrungLap}
                  onCheckedChange={(v) => setGhiDeTrungLap(Boolean(v))}
                />
                <span>Xác nhận ghi đè bản ghi trùng mã tài sản</span>
              </label>
              <div className="flex flex-wrap items-center gap-2">
                {ketQuaKiemTra.soDongLoi > 0 ? (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={taiBaoCaoDongLoi}
                  >
                    <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
                    Tải dòng lỗi (.csv)
                  </Button>
                ) : null}
                <Button
                  type="button"
                  disabled={ketQuaKiemTra.soDongHopLe === 0}
                  dangTai={dangNhap}
                  className="max-w-full whitespace-normal text-center"
                  onClick={() => setMoXacNhanNhap(true)}
                >
                  Xác nhận Import ({dinhDangSo(ketQuaKiemTra.soDongHopLe)} dòng hợp lệ)
                </Button>
              </div>
            </div>
          </div>
          );
        })() : null}

        {ketQuaNhap ? (
          <div className="relative z-10 rounded-[var(--radius-6)] bg-[var(--success-soft)] p-4 text-xs space-y-2">
            <p className="font-semibold text-[var(--text-primary)]">Kết quả Import dữ liệu:</p>
            <p className="tabular-nums">
              Tạo mới: <strong>{dinhDangSo(ketQuaNhap.daTaoMoi)}</strong> | Cập nhật ghi đè:{' '}
              <strong>{dinhDangSo(ketQuaNhap.daCapNhatGhiDe)}</strong> | Bỏ qua trùng:{' '}
              <strong>{dinhDangSo(ketQuaNhap.boQua)}</strong> | Thất bại:{' '}
              <strong>{dinhDangSo(ketQuaNhap.thatBai)}</strong>
            </p>
            {ketQuaNhap.chiTietLoi.length > 0 ? (
              <div className="mac-scroll-clean max-h-32 overflow-y-auto rounded-[var(--radius-6)] bg-[var(--error-soft)] p-2.5 text-[var(--error)] space-y-1">
                {ketQuaNhap.chiTietLoi.map((item) => (
                  <p key={`${item.soDong}-${item.maTaiSan}`} className="tabular-nums [overflow-wrap:anywhere]">
                    Dòng {dinhDangSo(item.soDong)} ({item.maTaiSan || '—'}): {item.lyDo}
                  </p>
                ))}
              </div>
            ) : null}
          </div>
        ) : null}
      </div>

      <ConfirmDestructiveDialog
        open={moXacNhanNhap}
        onOpenChange={setMoXacNhanNhap}
        tieuDe={`Nhập ${dinhDangSo(ketQuaKiemTra?.soDongHopLe ?? 0)} dòng từ tệp "${file?.name ?? ''}"?`}
        moTa={
          ghiDeTrungLap
            ? `Chế độ ghi đè đang bật (${dinhDangSo(ketQuaKiemTra?.soDongTrungDb ?? 0)} dòng trùng mã trong CSDL sẽ bị ghi đè dữ liệu hiện tại).`
            : 'Các dòng hợp lệ mới sẽ được thêm vào danh mục máy tính; các mã đã tồn tại sẽ được bỏ qua.'
        }
        nhanXacNhan="Tiến hành nhập"
        bienThe={ghiDeTrungLap ? 'destructive' : 'primary'}
        dangXuLy={dangNhap}
        onConfirm={() => void xuLyThucHienNhap()}
      />
    </div>
  );
}

export default function NhapExcelMayTinhPage() {
  return (
    <BaoVeTrang
      quyenYeuCau={MA_QUYEN.TAI_SAN_NHAP_DU_LIEU}
      tenChucNang="Nhập dữ liệu máy tính từ Excel"
    >
      <NhapExcelMayTinhNoiDung />
    </BaoVeTrang>
  );
}

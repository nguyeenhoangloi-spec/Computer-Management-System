'use client';

import {
  MA_QUYEN,
  type KetQuaKiemTraNhapExcel,
  type KetQuaThucHienNhapExcel,
} from '@qltsbv/types';
import { CheckCircle2, Download, Upload, XCircle } from '@/components/icons/qltsbv-icons';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { thongBao } from '@/lib/thong-bao';
import {
  MobileTopPillActions,
  MobileTopPillButton,
} from '@/components/layout/mobile-header-slot';
import { BaoVeTrang } from '@/components/phan-quyen/bao-ve-quyen';
import { ConfirmDestructiveDialog } from '@/components/ui/alert-dialog';
import { BackLink } from '@/components/ui/back-link';
import { Button } from '@/components/ui/button';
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
import { AnimatedErrorBanner } from '@/components/ui/form-section';
import { ImportCheckboxOption, ImportFileDropzone } from '@/components/ui/import-file-dropzone';
import {
  NhapExcelMayTinhPageSkeleton,
  NhapExcelPagePreviewSkeleton,
} from '@/components/may-tinh/nhap-excel-preview-skeleton';
import { goiApi, taiXuongFile } from '@/lib/api-client';
import { dinhDangSo } from '@/lib/format';
import { coOverlayDangMo, dangNhapLieu, laPhimTatBiChan } from '@/lib/keyboard-shortcuts';
import { quayLaiHoacMacDinh } from '@/lib/lich-su-dieu-huong';
import { TEN_TRANG } from '@/lib/thuat-ngu';
import { cn } from '@/lib/utils';

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;

function NhapExcelMayTinhNoiDung() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [loiTep, setLoiTep] = useState<string | null>(null);
  const [dangKeoTha, setDangKeoTha] = useState(false);
  const [dangKiemTra, setDangKiemTra] = useState(false);
  const [dangNhap, setDangNhap] = useState(false);
  const [dangTaiMau, setDangTaiMau] = useState(false);
  const dangKiemTraRef = useRef(false);
  const dangNhapRef = useRef(false);
  const dangTaiMauRef = useRef(false);
  const [ghiDeTrungLap, setGhiDeTrungLap] = useState(false);
  const [ketQuaKiemTra, setKetQuaKiemTra] = useState<KetQuaKiemTraNhapExcel | null>(null);
  const [trangXemTruoc, setTrangXemTruoc] = useState(1);
  const [kichThuocTrangXemTruoc, setKichThuocTrangXemTruoc] = useState(50);
  const [ketQuaNhap, setKetQuaNhap] = useState<KetQuaThucHienNhapExcel | null>(null);
  const [moXacNhanNhap, setMoXacNhanNhap] = useState(false);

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

  function xuLyChonTep(picked: File | null | undefined) {
    if (!picked) return;
    const lower = picked.name.toLowerCase();
    if (!lower.endsWith('.xlsx') && !lower.endsWith('.csv')) {
      setLoiTep('Chỉ chấp nhận tệp định dạng .xlsx hoặc .csv.');
      return;
    }
    if (picked.size > MAX_FILE_SIZE_BYTES) {
      setLoiTep('Tệp vượt quá dung lượng tối đa 10 MB.');
      return;
    }
    setLoiTep(null);
    setFile(picked);
    setKetQuaKiemTra(null);
    setKetQuaNhap(null);
  }

  async function xuLyTaiMau() {
    if (dangTaiMauRef.current) return;
    dangTaiMauRef.current = true;
    setDangTaiMau(true);
    try {
      const tenFile = await taiXuongFile('/may-tinh/nhap-excel/mau', 'mau-nhap-may-tinh-qltsbv.xlsx');
      thongBao.thanhCong('Đã tải tệp mẫu nhập máy tính.', { description: tenFile });
    } catch (err) {
      thongBao.loiApi(err, 'Không thể tải tệp mẫu.\nVui lòng thử lại.');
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
      if (res.soDongLoi > 0) {
        thongBao.canhBao(`Đã kiểm tra ${dinhDangSo(res.tongDong)} dòng dữ liệu.`, {
          description: `Có ${dinhDangSo(res.soDongLoi)} dòng lỗi cần kiểm tra trước khi nhập.`,
        });
      } else {
        thongBao.thanhCong(`Đã kiểm tra ${dinhDangSo(res.tongDong)} dòng dữ liệu.`, {
          description: 'Tất cả dòng đều hợp lệ.',
        });
      }
    } catch (err) {
      thongBao.loiApi(
        err,
        'Không thể đọc tệp dữ liệu.\nVui lòng kiểm tra định dạng .xlsx hoặc .csv.',
      );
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
      const chiTiet: string[] = [];
      if (res.daTaoMoi > 0) chiTiet.push(`Thêm mới ${dinhDangSo(res.daTaoMoi)} máy`);
      if (res.daCapNhatGhiDe > 0) chiTiet.push(`Cập nhật ${dinhDangSo(res.daCapNhatGhiDe)} máy`);
      if (chiTiet.length === 0) {
        thongBao.canhBao('Chưa có máy tính nào được nhập mới.', {
          description: 'Các dòng trong tệp đều trùng mã hoặc không hợp lệ.',
        });
      } else {
        thongBao.thanhCong('Đã nhập dữ liệu máy tính.', {
          description: `${chiTiet.join(' · ')}.`,
        });
      }
    } catch (err) {
      thongBao.loiApi(err, 'Không thể nhập dữ liệu.\nVui lòng thử lại.');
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
      ['Dòng tệp', 'Mã tài sản', 'Mã máy tính', 'Tên máy tính', 'Tên mạng (Hostname)', 'Mã khoa phòng', 'Địa chỉ IP', 'Địa chỉ MAC', 'Chi tiết lỗi cần sửa']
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
    thongBao.thanhCong('Đã tải danh sách dòng lỗi.', {
      description: `${dinhDangSo(dongLoi.length)} dòng cần chỉnh sửa.`,
    });
  }

  const soDongThemMoi = ketQuaKiemTra
    ? Math.max(0, ketQuaKiemTra.soDongHopLe - ketQuaKiemTra.soDongTrungDb)
    : 0;
  const soDongThucNhap = ketQuaKiemTra
    ? ghiDeTrungLap
      ? ketQuaKiemTra.soDongHopLe
      : soDongThemMoi
    : 0;

  return (
    <div className="mx-auto max-w-5xl space-y-3 md:space-y-4">
      <MobileTopPillActions>
        <MobileTopPillButton
          ariaLabel="Tải tệp mẫu Excel"
          title="Tải tệp mẫu"
          disabled={dangTaiMau}
          onClick={() => void xuLyTaiMau()}
        >
          <Download className="h-[19px] w-[19px]" aria-hidden="true" />
        </MobileTopPillButton>
      </MobileTopPillActions>

      <div className="space-y-2 md:space-y-3">
        <div className="hidden lg:block">
          <BackLink quayLaiThongMinh href="/may-tinh" nhan={TEN_TRANG.MAY_TINH} />
        </div>

        <div className="space-y-0.5">
          <h1 className="sr-only text-[length:var(--text-page-title)] font-semibold leading-snug tracking-tight text-[var(--text-primary)] text-balance lg:not-sr-only">
            {TEN_TRANG.MAY_TINH_NHAP_EXCEL}
          </h1>
          <p className="px-1 text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-75 text-pretty lg:px-0">
            Bước 1: Tải tệp mẫu → Bước 2: Chọn tệp để kiểm tra lỗi → Bước 3: Xác nhận nhập vào hệ thống.
          </p>
        </div>
      </div>

      {/* Buoc tai tep & kiem tra */}
      <div className="mac-card relative overflow-hidden p-4 sm:p-5 space-y-4">
        <AnimatedErrorBanner loi={loiTep} />
        <input
          ref={fileInputRef}
          type="file"
          tabIndex={-1}
          accept=".xlsx,.csv"
          aria-label="Chọn tệp Excel hoặc CSV để kiểm tra"
          className="sr-only"
          onChange={(e) => {
            const picked = e.target.files?.[0];
            e.target.value = '';
            xuLyChonTep(picked);
          }}
        />
        <ImportFileDropzone
          file={file}
          dangKeoTha={dangKeoTha}
          dangKiemTra={dangKiemTra}
          dangBan={dangKiemTra || dangNhap}
          dangTaiMau={dangTaiMau}
          moTaGioiHan="Dung lượng tối đa 10 MB, tối đa 2.000 dòng dữ liệu."
          onDragOver={(e) => {
            e.preventDefault();
            if (!dangKiemTra && !dangNhap) setDangKeoTha(true);
          }}
          onDragLeave={() => setDangKeoTha(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDangKeoTha(false);
            if (dangKiemTra || dangNhap) return;
            xuLyChonTep(e.dataTransfer.files?.[0]);
          }}
          onChonTep={() => fileInputRef.current?.click()}
          onTaiMau={() => void xuLyTaiMau()}
          phuTro={
            file ? (
              <div className="mt-3">
                <Button
                  type="button"
                  variant={ketQuaKiemTra ? 'outline' : 'primary'}
                  disabled={!file}
                  dangTai={dangKiemTra}
                  onClick={() => void xuLyKiemTra()}
                >
                  <Upload className="h-4 w-4" aria-hidden="true" />
                  {ketQuaKiemTra ? 'Kiểm tra lại' : 'Kiểm tra dữ liệu'}
                </Button>
              </div>
            ) : null
          }
        />

        {dangKiemTra && !ketQuaKiemTra ? (
          <NhapExcelPagePreviewSkeleton />
        ) : ketQuaKiemTra ? (() => {
          const tongTrangXemTruoc = Math.max(
            1,
            Math.ceil(ketQuaKiemTra.danhSachXemTruoc.length / kichThuocTrangXemTruoc),
          );
          const trangHienTaiXemTruoc = Math.min(trangXemTruoc, tongTrangXemTruoc);
          const danhSachXemTruocTrang = ketQuaKiemTra.danhSachXemTruoc.slice(
            (trangHienTaiXemTruoc - 1) * kichThuocTrangXemTruoc,
            trangHienTaiXemTruoc * kichThuocTrangXemTruoc,
          );
          return (
          <div className="relative z-10 space-y-4 pt-2">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 text-[length:var(--text-caption)]">
              <div className="min-w-0 rounded-[var(--radius-8)] bg-[var(--bg-inset)] p-3.5">
                <p className="text-[var(--text-primary)]">Tổng số dòng</p>
                <p className="font-mono text-[length:var(--text-section-title)] font-semibold tabular-nums [overflow-wrap:anywhere]">{dinhDangSo(ketQuaKiemTra.tongDong)}</p>
              </div>
              <div className="min-w-0 rounded-[var(--radius-8)] bg-[var(--bg-inset)] p-3.5">
                <p className="text-[var(--text-primary)]">Hợp lệ (thêm mới)</p>
                <p className="font-mono text-[length:var(--text-section-title)] font-semibold tabular-nums text-[var(--text-primary)] [overflow-wrap:anywhere]">
                  {dinhDangSo(soDongThemMoi)}
                </p>
              </div>
              <div className="min-w-0 rounded-[var(--radius-8)] bg-[var(--bg-inset)] p-3.5">
                <p className="text-[var(--text-primary)]">Trùng mã hiện có</p>
                <p className="font-mono text-[length:var(--text-section-title)] font-semibold tabular-nums text-[var(--warning)] [overflow-wrap:anywhere]">
                  {dinhDangSo(ketQuaKiemTra.soDongTrungDb)}
                </p>
              </div>
              <div className="min-w-0 rounded-[var(--radius-8)] bg-[var(--bg-inset)] p-3.5">
                <p className="text-[var(--text-primary)]">Lỗi cần sửa</p>
                <p className="font-mono text-[length:var(--text-section-title)] font-semibold tabular-nums text-[var(--error)] [overflow-wrap:anywhere]">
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
                      <DataTableTh className="whitespace-nowrap">Mã máy tính</DataTableTh>
                      <DataTableTh className="min-w-[140px]">Tên máy tính</DataTableTh>
                      <DataTableTh className="whitespace-nowrap">Mã khoa phòng</DataTableTh>
                      <DataTableTh className="whitespace-nowrap">Địa chỉ IP</DataTableTh>
                      <DataTableTh className="min-w-[220px]">Kết quả kiểm tra</DataTableTh>
                    </tr>
                  </DataTableHead>
                  <DataTableBody>
                    {danhSachXemTruocTrang.map((row) => (
                      <DataTableRow
                        key={row.soDong}
                        className={cn(!row.hopLe && 'bg-[var(--error-soft)]/50')}
                      >
                        <DataTableTd className="align-top font-mono text-[length:var(--text-caption)] tabular-nums whitespace-nowrap">
                          {dinhDangSo(row.soDong)}
                        </DataTableTd>
                        <DataTableTd className="align-top max-w-[150px] font-mono text-[length:var(--text-caption)] font-medium">
                          <span className="block truncate" title={row.maTaiSan || undefined}>
                            {row.maTaiSan || '—'}
                          </span>
                        </DataTableTd>
                        <DataTableTd className="align-top max-w-[130px] font-mono text-[length:var(--text-caption)]">
                          <span className="block truncate" title={row.maMayTinh || undefined}>
                            {row.maMayTinh || '—'}
                          </span>
                        </DataTableTd>
                        <DataTableTd className="align-top max-w-[180px] [overflow-wrap:anywhere]">
                          {row.tenMay || '—'}
                        </DataTableTd>
                        <DataTableTd className="align-top max-w-[120px] font-mono text-[length:var(--text-caption)]">
                          <span className="block truncate" title={row.khoaPhongMa || undefined}>
                            {row.khoaPhongMa || '—'}
                          </span>
                        </DataTableTd>
                        <DataTableTd className="align-top max-w-[140px] font-mono text-[length:var(--text-caption)] tabular-nums">
                          <span className="block truncate" title={row.ip || undefined}>
                            {row.ip || '—'}
                          </span>
                        </DataTableTd>
                        <DataTableTd className="align-top text-[length:var(--text-caption)] [overflow-wrap:anywhere]">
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
                            <span className="inline-flex items-center gap-1 rounded-full bg-[var(--success-soft)] px-2.5 py-0.5 font-normal text-[var(--success)] whitespace-nowrap">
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

            {/* Danh sách thẻ dọc trên Mobile (< 768px) — gộp 1 thẻ nguyên khối chuẩn Telegram, thấy ngay lỗi không cần cuộn ngang */}
            <div className="mac-scroll-clean tg-list-card max-h-96 overflow-y-auto overscroll-contain md:hidden">
              {danhSachXemTruocTrang.map((row) => (
                <article
                  key={row.soDong}
                  className={cn(
                    'tg-list-row space-y-2 px-[var(--tg-row-px)] py-3 text-[length:var(--text-caption)]',
                    !row.hopLe && 'bg-[var(--error-soft)]/45',
                  )}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="min-w-0 font-mono font-medium text-[var(--text-primary)] tabular-nums [overflow-wrap:anywhere]">
                      Dòng {dinhDangSo(row.soDong)} · {row.maTaiSan || '—'}
                    </span>
                    <span className="min-w-0 font-mono text-[var(--text-primary)] [overflow-wrap:anywhere]">
                      Khoa: {row.khoaPhongMa || '—'}
                    </span>
                  </div>
                  <p className="font-medium text-[var(--text-primary)] [overflow-wrap:anywhere]">
                    {row.tenMay || '—'}
                    {row.maMayTinh ? ` · ${row.maMayTinh}` : ''}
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
                    <span className="inline-flex items-center gap-1 rounded-full bg-[var(--success-soft)] px-2.5 py-0.5 font-normal text-[var(--success)] whitespace-nowrap">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" /> Hợp lệ
                    </span>
                  )}
                </article>
              ))}
            </div>

            {ketQuaKiemTra.danhSachXemTruoc.length > 0 ? (
              <DataTablePagination
                trang={trangHienTaiXemTruoc}
                tongTrang={tongTrangXemTruoc}
                onChuyenTrang={setTrangXemTruoc}
                kichThuocTrang={kichThuocTrangXemTruoc}
                onDoiKichThuocTrang={(size) => {
                  setKichThuocTrangXemTruoc(size);
                  setTrangXemTruoc(1);
                }}
                flush
              />
            ) : null}

            <div className="flex flex-wrap items-center justify-between gap-3">
              <ImportCheckboxOption
                checked={ghiDeTrungLap}
                disabled={dangNhap}
                tieuDe="Ghi đè thông tin các máy tính trùng mã tài sản đã có"
                moTa="Nếu không chọn, các dòng trùng mã hiện có sẽ được bỏ qua."
                onCheckedChange={setGhiDeTrungLap}
              />
              <div className="flex flex-wrap items-center gap-2">
                {ketQuaKiemTra.soDongLoi > 0 ? (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={taiBaoCaoDongLoi}
                  >
                    <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
                    Tải dòng lỗi
                  </Button>
                ) : null}
                <Button
                  type="button"
                  disabled={soDongThucNhap === 0}
                  dangTai={dangNhap}
                  className="max-w-full whitespace-normal text-center"
                  onClick={() => setMoXacNhanNhap(true)}
                >
                  Nhập {dinhDangSo(soDongThucNhap)} dòng
                </Button>
              </div>
            </div>
          </div>
          );
        })() : null}

        {ketQuaNhap ? (
          <div
            className={cn(
              'relative z-10 rounded-[var(--radius-6)] p-4 text-[length:var(--text-caption)] space-y-2',
              ketQuaNhap.thatBai > 0 ? 'bg-[var(--warning-soft)]' : 'bg-[var(--success-soft)]',
            )}
          >
            <p className="font-medium text-[var(--text-primary)]">Kết quả nhập dữ liệu</p>
            <p className="tabular-nums">
              Thêm mới: <strong>{dinhDangSo(ketQuaNhap.daTaoMoi)}</strong> · Cập nhật:{' '}
              <strong>{dinhDangSo(ketQuaNhap.daCapNhatGhiDe)}</strong> · Bỏ qua:{' '}
              <strong>{dinhDangSo(ketQuaNhap.boQua)}</strong> · Thất bại:{' '}
              <strong>{dinhDangSo(ketQuaNhap.thatBai)}</strong>
            </p>
            {ketQuaNhap.chiTietLoi.length > 0 ? (
              <div className="mac-scroll-clean max-h-32 overflow-y-auto rounded-[var(--radius-6)] bg-[var(--error-soft)] p-2.5 text-[var(--error)] space-y-1">
                {ketQuaNhap.chiTietLoi.map((item) => (
                  <p key={`${item.soDong}-${item.maTaiSan}`} className="tabular-nums [overflow-wrap:anywhere]">
                    Dòng {dinhDangSo(item.soDong)}
                    {item.maTaiSan ? ` · ${item.maTaiSan}` : ''}: {item.lyDo}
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
        tieuDe={`Nhập ${dinhDangSo(soDongThucNhap)} dòng từ "${file?.name ?? ''}"?`}
        moTa={
          ghiDeTrungLap
            ? `Thêm ${dinhDangSo(soDongThemMoi)} máy mới và ghi đè ${dinhDangSo(ketQuaKiemTra?.soDongTrungDb ?? 0)} máy trùng mã.\nThao tác này không thể hoàn tác.`
            : `Thêm ${dinhDangSo(soDongThemMoi)} máy mới, bỏ qua dòng trùng mã.`
        }
        nhanXacNhan={ghiDeTrungLap ? 'Ghi đè & nhập' : 'Nhập dữ liệu'}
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
      tenChucNang="Nhập dữ liệu máy tính từ Excel / CSV"
      fallback={<NhapExcelMayTinhPageSkeleton treHienThi={false} />}
    >
      <NhapExcelMayTinhNoiDung />
    </BaoVeTrang>
  );
}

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
      setKetQuaKiemTra(res);
      toast.success(`Đã phân tích ${res.tongDong} dòng dữ liệu.`);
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
      toast.success(`Đã nhập mới ${res.daTaoMoi} và cập nhật ${res.daCapNhatGhiDe} máy tính.`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Nhập dữ liệu thất bại');
    } finally {
      dangNhapRef.current = false;
      setDangNhap(false);
      setMoXacNhanNhap(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <div className="space-y-3">
        <div>
          <BackLink quayLaiThongMinh href="/may-tinh" nhan="Danh sách máy tính" />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-xl font-semibold text-[var(--text-primary)]">Nhập Excel</h1>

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
      <div className="mac-card relative overflow-hidden p-5 space-y-4">
        <IconChimNen
          tone="emerald"
          className="-bottom-6 -right-3 opacity-[0.06] dark:opacity-[0.08]"
        >
          <FileSpreadsheet className="h-32 w-32" strokeWidth={1.15} />
        </IconChimNen>
        <div className="relative z-10 flex flex-col gap-3 sm:flex-row sm:items-center">
          <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-[var(--radius-8)] bg-[var(--bg-inset)] px-4 py-3 text-xs transition-colors [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)]">
            <FileSpreadsheet className="h-5 w-5 shrink-0 text-[var(--text-primary)]" aria-hidden="true" />
            <span
              title={file ? `${file.name} (${dinhDangSo(Math.max(1, Math.round(file.size / 1024)))} KB)` : undefined}
              className="min-w-0 flex-1 truncate font-medium tabular-nums"
            >
              {file
                ? `${file.name} (${dinhDangSo(Math.max(1, Math.round(file.size / 1024)))} KB)`
                : 'Chọn tệp .xlsx (≤ 10MB, 2.000 dòng)'}
            </span>
            <input
              type="file"
              accept=".xlsx"
              className="hidden"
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

        {ketQuaKiemTra ? (
          <div className="relative z-10 space-y-4 pt-2">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 text-xs">
              <div className="min-w-0 rounded-[var(--radius-8)] bg-[var(--bg-inset)] p-3.5">
                <p className="text-[var(--text-primary)]">Tổng số dòng</p>
                <p className="font-mono text-lg font-bold tabular-nums">{dinhDangSo(ketQuaKiemTra.tongDong)}</p>
              </div>
              <div className="min-w-0 rounded-[var(--radius-8)] bg-[var(--bg-inset)] p-3.5">
                <p className="text-[var(--text-primary)]">Hợp lệ</p>
                <p className="font-mono text-lg font-bold tabular-nums text-[var(--text-primary)]">
                  {dinhDangSo(ketQuaKiemTra.soDongHopLe)}
                </p>
              </div>
              <div className="min-w-0 rounded-[var(--radius-8)] bg-[var(--bg-inset)] p-3.5">
                <p className="text-[var(--text-primary)]">Trùng mã hiện có</p>
                <p className="font-mono text-lg font-bold tabular-nums text-[var(--warning)]">
                  {dinhDangSo(ketQuaKiemTra.soDongTrungDb)}
                </p>
              </div>
              <div className="min-w-0 rounded-[var(--radius-8)] bg-[var(--bg-inset)] p-3.5">
                <p className="text-[var(--text-primary)]">Lỗi cần sửa</p>
                <p className="font-mono text-lg font-bold tabular-nums text-[var(--error)]">
                  {dinhDangSo(ketQuaKiemTra.soDongLoi)}
                </p>
              </div>
            </div>

            <div className="overflow-hidden rounded-[var(--radius-8)] bg-[var(--bg-inset)]">
              <DataTableScroll className="max-h-80 min-h-0">
                <DataTable>
                  <DataTableHead>
                    <tr>
                      <DataTableTh>Dòng</DataTableTh>
                      <DataTableTh>Mã tài sản</DataTableTh>
                      <DataTableTh>Tên máy</DataTableTh>
                      <DataTableTh>Khoa</DataTableTh>
                      <DataTableTh>IP</DataTableTh>
                      <DataTableTh>Trạng thái kiểm tra</DataTableTh>
                    </tr>
                  </DataTableHead>
                  <DataTableBody>
                    {ketQuaKiemTra.danhSachXemTruoc.map((row) => (
                      <DataTableRow
                        key={row.soDong}
                        className={cn(!row.hopLe && 'bg-[var(--error-soft)]/50')}
                      >
                        <DataTableTd className="font-mono text-xs tabular-nums">
                          {row.soDong}
                        </DataTableTd>
                        <DataTableTd className="font-mono text-xs font-semibold">
                          {row.maTaiSan || '—'}
                        </DataTableTd>
                        <DataTableTd>{row.tenMay || '—'}</DataTableTd>
                        <DataTableTd className="font-mono text-xs">
                          {row.khoaPhongMa || '—'}
                        </DataTableTd>
                        <DataTableTd className="font-mono text-xs tabular-nums">
                          {row.ip || '—'}
                        </DataTableTd>
                        <DataTableTd className="text-xs">
                          {!row.hopLe ? (
                            <span className="inline-flex items-center gap-1 text-[var(--error)]">
                              <XCircle className="h-3.5 w-3.5 shrink-0" /> {row.loi.join('; ')}
                            </span>
                          ) : row.trungTrongDb ? (
                            <span className="text-[var(--warning)]">{row.canhBao.join('; ')}</span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[var(--success-soft)] px-2.5 py-0.5 font-medium text-[var(--success)]">
                              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" /> Hợp lệ
                            </span>
                          )}
                        </DataTableTd>
                      </DataTableRow>
                    ))}
                  </DataTableBody>
                </DataTable>
              </DataTableScroll>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="flex items-center gap-2 text-xs cursor-pointer">
                <Checkbox
                  checked={ghiDeTrungLap}
                  onCheckedChange={(v) => setGhiDeTrungLap(Boolean(v))}
                />
                <span>Xác nhận ghi đè bản ghi trùng mã tài sản</span>
              </label>
              <Button
                type="button"
                disabled={ketQuaKiemTra.soDongHopLe === 0}
                dangTai={dangNhap}
                onClick={() => setMoXacNhanNhap(true)}
              >
                Xác nhận Import ({dinhDangSo(ketQuaKiemTra.soDongHopLe)} dòng hợp lệ)
              </Button>
            </div>
          </div>
        ) : null}

        {ketQuaNhap ? (
          <div className="relative z-10 rounded-[var(--radius-6)] bg-[var(--success-soft)] p-4 text-xs space-y-1">
            <p className="font-semibold text-[var(--text-primary)]">Kết quả Import dữ liệu:</p>
            <p>
              Tạo mới: <strong>{ketQuaNhap.daTaoMoi}</strong> | Cập nhật ghi đè:{' '}
              <strong>{ketQuaNhap.daCapNhatGhiDe}</strong> | Bỏ qua trùng:{' '}
              <strong>{ketQuaNhap.boQua}</strong> | Thất bại: <strong>{ketQuaNhap.thatBai}</strong>
            </p>
          </div>
        ) : null}
      </div>

      <ConfirmDestructiveDialog
        open={moXacNhanNhap}
        onOpenChange={setMoXacNhanNhap}
        tieuDe={`Nhập ${ketQuaKiemTra?.soDongHopLe ?? 0} dòng từ tệp "${file?.name ?? ''}"?`}
        moTa={
          ghiDeTrungLap
            ? `Chế độ ghi đè đang bật (${ketQuaKiemTra?.soDongTrungDb ?? 0} dòng trùng mã trong CSDL sẽ bị ghi đè dữ liệu hiện tại).`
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

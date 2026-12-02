'use client';

import type { KetQuaKiemTraNhapExcel, KetQuaThucHienNhapExcel } from '@qltsbv/types';
import { CheckCircle2, Download, FileSpreadsheet, Upload, XCircle } from '@/components/icons/qltsbv-icons';
import { useState } from 'react';
import { toast } from 'sonner';
import { ConfirmDestructiveDialog } from '@/components/ui/alert-dialog';
import { BackLink } from '@/components/ui/back-link';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { goiApi, taiXuongFile } from '@/lib/api-client';
import { cn } from '@/lib/utils';

export default function NhapExcelMayTinhPage() {
  const [file, setFile] = useState<File | null>(null);
  const [dangKiemTra, setDangKiemTra] = useState(false);
  const [dangNhap, setDangNhap] = useState(false);
  const [ghiDeTrungLap, setGhiDeTrungLap] = useState(false);
  const [ketQuaKiemTra, setKetQuaKiemTra] = useState<KetQuaKiemTraNhapExcel | null>(null);
  const [ketQuaNhap, setKetQuaNhap] = useState<KetQuaThucHienNhapExcel | null>(null);
  const [moXacNhanNhap, setMoXacNhanNhap] = useState(false);

  async function xuLyKiemTra() {
    if (!file) return;
    setDangKiemTra(true);
    setKetQuaNhap(null);
    try {
      const form = new FormData();
      form.append('file', file);
      const res = await goiApi<KetQuaKiemTraNhapExcel>('/may-tinh/nhap-excel/kiem-tra', {
        method: 'POST',
        body: form,
      });
      setKetQuaKiemTra(res);
      toast.success(`Đã phân tích ${res.tongDong} dòng dữ liệu.`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Lỗi phân tích tệp Excel');
    } finally {
      setDangKiemTra(false);
    }
  }

  async function xuLyThucHienNhap() {
    if (!file) return;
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
      setDangNhap(false);
      setMoXacNhanNhap(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <div className="space-y-3">
        <div>
          <BackLink href="/may-tinh" nhan="Danh sách máy tính" />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-xl font-semibold text-[var(--text-primary)]">Nhập Excel</h1>

          <Button
            type="button"
            variant="outline"
            onClick={() =>
              void taiXuongFile('/may-tinh/nhap-excel/mau', 'mau-nhap-may-tinh-qltsbv.xlsx')
            }
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            File mẫu (.xlsx)
          </Button>
        </div>
      </div>

      {/* Buoc tai tep & kiem tra */}
      <div className="rounded-[var(--radius-12)] border border-[var(--border)] bg-[var(--bg-surface)] p-5 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <label className="flex flex-1 cursor-pointer items-center gap-3 rounded-[var(--radius-6)] border border-dashed border-[var(--border-strong)] bg-[var(--bg-subtle)] px-4 py-3 text-xs">
            <FileSpreadsheet className="h-5 w-5 text-[var(--primary)]" />
            <span className="truncate font-medium">
              {file ? `${file.name} (${Math.round(file.size / 1024)} KB)` : 'Chọn tệp .xlsx (≤ 10MB, 2.000 dòng)'}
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
          <div className="space-y-4 border-t border-[var(--border)] pt-4">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 text-xs">
              <div className="rounded-[var(--radius-6)] border border-[var(--border)] p-3">
                <p className="text-[var(--text-muted)]">Tổng số dòng</p>
                <p className="font-mono text-lg font-bold">{ketQuaKiemTra.tongDong}</p>
              </div>
              <div className="rounded-[var(--radius-6)] border border-[var(--border)] p-3">
                <p className="text-[var(--text-muted)]">Hợp lệ</p>
                <p className="font-mono text-lg font-bold text-[var(--success)]">
                  {ketQuaKiemTra.soDongHopLe}
                </p>
              </div>
              <div className="rounded-[var(--radius-6)] border border-[var(--border)] p-3">
                <p className="text-[var(--text-muted)]">Trùng mã trong DB</p>
                <p className="font-mono text-lg font-bold text-[var(--warning)]">
                  {ketQuaKiemTra.soDongTrungDb}
                </p>
              </div>
              <div className="rounded-[var(--radius-6)] border border-[var(--border)] p-3">
                <p className="text-[var(--text-muted)]">Lỗi cần sửa</p>
                <p className="font-mono text-lg font-bold text-[var(--error)]">
                  {ketQuaKiemTra.soDongLoi}
                </p>
              </div>
            </div>

            <div className="max-h-80 overflow-auto rounded-[var(--radius-6)] border border-[var(--border)]">
              <table className="w-full border-collapse text-left text-xs">
                <thead className="sticky top-0 bg-[var(--bg-subtle)] text-[var(--text-secondary)]">
                  <tr className="border-b border-[var(--border)]">
                    <th className="px-3 py-2">Dòng</th>
                    <th className="px-3 py-2">Mã tài sản</th>
                    <th className="px-3 py-2">Tên máy</th>
                    <th className="px-3 py-2">Khoa</th>
                    <th className="px-3 py-2">IP</th>
                    <th className="px-3 py-2">Trạng thái kiểm tra</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border)]">
                  {ketQuaKiemTra.danhSachXemTruoc.map((row) => (
                    <tr
                      key={row.soDong}
                      className={cn(!row.hopLe && 'bg-[var(--error-soft)]/50')}
                    >
                      <td className="px-3 py-2 font-mono">{row.soDong}</td>
                      <td className="px-3 py-2 font-mono font-semibold">{row.maTaiSan || '—'}</td>
                      <td className="px-3 py-2">{row.tenMay || '—'}</td>
                      <td className="px-3 py-2 font-mono">{row.khoaPhongMa || '—'}</td>
                      <td className="px-3 py-2 font-mono">{row.ip || '—'}</td>
                      <td className="px-3 py-2">
                        {!row.hopLe ? (
                          <span className="inline-flex items-center gap-1 text-[var(--error)]">
                            <XCircle className="h-3.5 w-3.5" /> {row.loi.join('; ')}
                          </span>
                        ) : row.trungTrongDb ? (
                          <span className="text-[var(--warning)]">{row.canhBao.join('; ')}</span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[var(--success)]">
                            <CheckCircle2 className="h-3.5 w-3.5" /> Hợp lệ
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="flex items-center gap-2 text-xs cursor-pointer">
                <Checkbox
                  checked={ghiDeTrungLap}
                  onCheckedChange={(v) => setGhiDeTrungLap(Boolean(v))}
                />
                <span>
                  Xác nhận ghi đè bản ghi trùng mã tài sản (mặc định: bỏ qua dòng đã tồn tại)
                </span>
              </label>
              <Button
                type="button"
                disabled={ketQuaKiemTra.soDongHopLe === 0}
                dangTai={dangNhap}
                onClick={() => setMoXacNhanNhap(true)}
              >
                Xác nhận Import ({ketQuaKiemTra.soDongHopLe} dòng hợp lệ)
              </Button>
            </div>
          </div>
        ) : null}

        {ketQuaNhap ? (
          <div className="rounded-[var(--radius-6)] border border-[var(--success)] bg-[var(--success-soft)] p-4 text-xs space-y-1">
            <p className="font-semibold text-[var(--text-primary)]">Kết quả Import dữ liệu:</p>
            <p>
              Tạo mới: <strong>{ketQuaNhap.daTaoMoi}</strong> · Cập nhật ghi đè:{' '}
              <strong>{ketQuaNhap.daCapNhatGhiDe}</strong> · Bỏ qua trùng:{' '}
              <strong>{ketQuaNhap.boQua}</strong> · Thất bại: <strong>{ketQuaNhap.thatBai}</strong>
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

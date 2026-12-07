'use client';

import { MA_QUYEN } from '@qltsbv/types';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';
import {
  ArrowLeft,
  Check,
  Copy,
  KeyRound,
  MacIconTile,
  RefreshCw,
  ShieldAlert,
} from '@/components/icons/qltsbv-icons';
import { Button } from '@/components/ui/button';
import { useNguoiDungHienTai } from '@/hooks/use-nguoi-dung-hien-tai';
import { dinhDangNgayGio } from '@/lib/format';
import {
  moTaPhamVi,
  taoNoiDungGuiAdmin,
  timTrangMacDinhChoPhep,
  type ThongTinTuChoiHienThi,
} from '@/lib/phan-quyen';
import { cn } from '@/lib/utils';

export function KhongCoQuyenPanel({
  thongTin,
  cheDo = 'trang',
  onDong,
  onDaKiemTraQuyen,
}: {
  thongTin: ThongTinTuChoiHienThi;
  cheDo?: 'trang' | 'hop-thoai';
  onDong?: () => void;
  onDaKiemTraQuyen?: () => void;
}) {
  const router = useRouter();
  const { nguoiDung, coQuyen, lamMoiQuyen } = useNguoiDungHienTai();
  const [daSaoChep, setDaSaoChep] = useState(false);
  const [dangKiemTra, setDangKiemTra] = useState(false);

  const laPhamVi = thongTin.loaiTuChoi === 'PHAM_VI_DU_LIEU';
  const trangMacDinh = timTrangMacDinhChoPhep(nguoiDung);
  const coTheMoPhanQuyenVaiTro = coQuyen(MA_QUYEN.VAI_TRO_QUAN_LY);
  const coTheMoNguoiDung = coQuyen(MA_QUYEN.NGUOI_DUNG_QUAN_LY);

  async function xuLySaoChep() {
    const noiDung = taoNoiDungGuiAdmin(thongTin);
    try {
      await navigator.clipboard.writeText(noiDung);
      setDaSaoChep(true);
      toast.success('Đã sao chép đầy đủ thông tin và đường dẫn gửi Quản trị viên.');
      setTimeout(() => setDaSaoChep(false), 2400);
    } catch {
      toast.error('Trình duyệt không hỗ trợ sao chép tự động. Vui lòng chụp màn hình khung này gửi Quản trị viên.');
    }
  }

  async function xuLyKiemTraLai() {
    if (dangKiemTra) return;
    setDangKiemTra(true);
    try {
      const res = await lamMoiQuyen();
      const quyenMoi = new Set(res.data?.quyen ?? []);
      const daCoDu =
        thongTin.quyenThieu.length > 0 &&
        thongTin.quyenThieu.every((q) => quyenMoi.has(q.maQuyen));
      if (daCoDu) {
        toast.success('Đã đồng bộ phân quyền mới — bạn đã có quyền truy cập chức năng này.');
        onDaKiemTraQuyen?.();
        onDong?.();
      } else {
        toast.info('Đã cập nhật quyền mới nhất từ máy chủ. Tài khoản hiện vẫn chưa được mở quyền này.');
      }
    } catch {
      toast.error('Không thể đồng bộ quyền lúc này. Vui lòng thử lại.');
    } finally {
      setDangKiemTra(false);
    }
  }

  return (
    <section
      role="alert"
      aria-live="polite"
      className={cn(
        'w-full text-[var(--text-primary)]',
        cheDo === 'trang'
          ? 'mx-auto max-w-2xl mac-card p-5 sm:p-6 space-y-5'
          : 'space-y-4',
      )}
    >
      {/* Phần đầu rõ ràng để chụp màn hình gửi Admin */}
      <div className="flex items-start gap-3.5">
        <MacIconTile tone={laPhamVi ? 'amber' : 'red'} size="md" className="mt-0.5">
          <ShieldAlert className="h-5 w-5" aria-hidden="true" />
        </MacIconTile>
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-base font-semibold leading-snug text-balance">
              {laPhamVi
                ? 'Ngoài phạm vi dữ liệu được cấp phép'
                : 'Tài khoản chưa được cấp quyền chức năng này'}
            </h2>
            <span className="inline-flex shrink-0 items-center rounded-full bg-[var(--error-soft)] px-2.5 py-0.5 font-mono text-xs font-semibold text-[var(--error)]">
              {thongTin.maLoi}
            </span>
          </div>
          <p className="text-sm leading-relaxed text-[var(--text-secondary)] text-pretty">
            {thongTin.thongDiep} Chụp màn hình này hoặc bấm{' '}
            <strong className="font-medium text-[var(--text-primary)]">Sao chép gửi Admin</strong>{' '}
            để Phòng CNTT mở phân quyền đúng điểm.
          </p>
        </div>
      </div>

      {/* Bảng thông tin định vị điểm phân quyền (thiết kế tối ưu cho ảnh chụp gửi Admin) */}
      <div className="rounded-[var(--radius-8)] border border-[var(--border)] bg-[var(--bg-subtle)]/75 p-4 space-y-3.5 text-xs">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="min-w-0">
            <p className="font-medium text-[var(--text-muted)]">Tài khoản yêu cầu</p>
            <p className="mt-0.5 text-sm font-semibold text-[var(--text-primary)] break-words">
              {thongTin.taiKhoan?.hoTen ?? nguoiDung?.hoTen ?? '—'}
            </p>
            <p className="font-mono text-xs text-[var(--primary)] [overflow-wrap:anywhere]">
              {thongTin.taiKhoan?.tenDangNhap ?? nguoiDung?.tenDangNhap ?? '—'}
            </p>
          </div>

          <div className="min-w-0">
            <p className="font-medium text-[var(--text-muted)]">Vai trò & Phạm vi hiện tại</p>
            <p className="mt-0.5 font-medium text-[var(--text-primary)] break-words">
              {(thongTin.taiKhoan?.vaiTro ?? nguoiDung?.vaiTro ?? [])
                .map((v) => v.tenVaiTro)
                .join(', ') || 'Chưa gán vai trò'}
            </p>
            <p className="mt-0.5 text-[var(--text-secondary)] break-words">
              {moTaPhamVi(thongTin.phamViHienTai, thongTin.khoaPhongPhamVi, thongTin.coSoPhamVi)}
            </p>
          </div>
        </div>

        <div className="border-t border-[var(--border)] pt-3 space-y-2.5">
          <div className="min-w-0">
            <p className="font-medium text-[var(--text-muted)]">
              Đường dẫn màn hình bị chặn ({thongTin.tenManHinh})
            </p>
            <p className="mt-1 rounded-[var(--radius-4)] bg-[var(--bg-surface)] px-2.5 py-1.5 font-mono text-xs font-medium text-[var(--text-primary)] select-all [overflow-wrap:anywhere]">
              {thongTin.duongDanTrang}
            </p>
            {thongTin.duongDanApi ? (
              <p className="mt-1 font-mono text-xs text-[var(--text-muted)] [overflow-wrap:anywhere]">
                API: {thongTin.phuongThuc ?? 'GET'} {thongTin.duongDanApi}
              </p>
            ) : null}
          </div>

          {thongTin.quyenThieu.length > 0 ? (
            <div className="min-w-0">
              <p className="font-medium text-[var(--text-muted)]">
                Mã quyền cần mở ({thongTin.quyenThieu.length})
              </p>
              <div className="mt-1.5 space-y-1.5">
                {thongTin.quyenThieu.map((q) => (
                  <div
                    key={q.maQuyen}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-4)] bg-[var(--bg-surface)] px-2.5 py-2"
                  >
                    <div className="min-w-0">
                      <span className="font-mono text-xs font-semibold text-[var(--error)] select-all">
                        {q.maQuyen}
                      </span>
                      <p className="text-xs font-medium text-[var(--text-primary)]">{q.tenQuyen}</p>
                    </div>
                    <span className="inline-flex shrink-0 rounded-full bg-[var(--bg-subtle)] px-2 py-0.5 text-xs text-[var(--text-secondary)]">
                      Nhóm: {q.tenNhomQuyen}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ) : thongTin.doiTuongBiChan ? (
            <div className="min-w-0">
              <p className="font-medium text-[var(--text-muted)]">Đối tượng ngoài phạm vi</p>
              <p className="mt-1 rounded-[var(--radius-4)] bg-[var(--bg-surface)] px-2.5 py-1.5 font-medium text-[var(--warning)] break-words">
                {thongTin.doiTuongBiChan}
              </p>
            </div>
          ) : null}
        </div>

        {/* Đường dẫn trực tiếp dành cho Quản trị viên mở đúng điểm phân quyền */}
        {thongTin.duongDanQuanTriNguoiDung || thongTin.duongDanQuanTriVaiTro ? (
          <div className="border-t border-[var(--border)] pt-3 space-y-2">
            <p className="flex items-center gap-1.5 font-semibold text-[var(--primary)]">
              <KeyRound className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              Đường dẫn mở đúng điểm cho Quản trị viên
            </p>
            {thongTin.duongDanQuanTriNguoiDung ? (
              <div className="rounded-[var(--radius-4)] bg-[var(--bg-surface)] px-2.5 py-2 space-y-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-medium text-[var(--text-secondary)]">
                    {laPhamVi
                      ? '1. Mở phạm vi khoa phòng / cơ sở cho tài khoản:'
                      : '1. Cấp riêng cho tài khoản này (Quản trị › Người dùng):'}
                  </span>
                  {coTheMoNguoiDung ? (
                    <Link
                      href={thongTin.duongDanQuanTriNguoiDung}
                      onClick={() => onDong?.()}
                      className="rounded text-xs font-semibold text-[var(--primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
                    >
                      Mở ngay
                    </Link>
                  ) : null}
                </div>
                <p className="font-mono text-xs text-[var(--text-primary)] select-all [overflow-wrap:anywhere]">
                  {thongTin.duongDanQuanTriNguoiDung}
                </p>
              </div>
            ) : null}
            {thongTin.duongDanQuanTriVaiTro ? (
              <div className="rounded-[var(--radius-4)] bg-[var(--bg-surface)] px-2.5 py-2 space-y-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-medium text-[var(--text-secondary)]">
                    2. Mở cho cả vai trò (Quản trị › Phân quyền):
                  </span>
                  {coTheMoPhanQuyenVaiTro ? (
                    <Link
                      href={thongTin.duongDanQuanTriVaiTro}
                      onClick={() => onDong?.()}
                      className="rounded text-xs font-semibold text-[var(--primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
                    >
                      Mở ngay
                    </Link>
                  ) : null}
                </div>
                <p className="font-mono text-xs text-[var(--text-primary)] select-all [overflow-wrap:anywhere]">
                  {thongTin.duongDanQuanTriVaiTro}
                </p>
              </div>
            ) : null}
          </div>
        ) : null}

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] pt-2.5 text-xs text-[var(--text-muted)] tabular-nums">
          <span>Thời điểm: {dinhDangNgayGio(thongTin.thoiDiem)}</span>
          {thongTin.requestId ? (
            <span className="font-mono select-all">Mã tra cứu: {thongTin.requestId}</span>
          ) : null}
        </div>
      </div>

      {/* Thanh hành động */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" size="sm" onClick={() => void xuLySaoChep()}>
            {daSaoChep ? (
              <>
                <Check className="h-3.5 w-3.5" /> Đã sao chép
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" /> Sao chép gửi Admin
              </>
            )}
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            dangTai={dangKiemTra}
            onClick={() => void xuLyKiemTraLai()}
          >
            <RefreshCw className="h-3.5 w-3.5" /> Kiểm tra lại quyền
          </Button>
        </div>

        {cheDo === 'trang' ? (
          <div className="flex flex-wrap items-center gap-2">
            <Button type="button" variant="outline" size="sm" onClick={() => router.back()}>
              <ArrowLeft className="h-3.5 w-3.5" /> Quay lại
            </Button>
            {trangMacDinh !== thongTin.duongDanTrang.split('?')[0] ? (
              <Button asChild variant="ghost" size="sm">
                <Link href={trangMacDinh}>Về trang được phép</Link>
              </Button>
            ) : null}
          </div>
        ) : (
          <Button type="button" variant="outline" size="sm" onClick={onDong}>
            Đóng
          </Button>
        )}
      </div>
    </section>
  );
}

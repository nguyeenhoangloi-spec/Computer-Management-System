'use client';

import type { PhieuBanGiaoTaiKhoan } from '@qltsbv/types';
import { useEffect, useRef, useState } from 'react';
import { thongBao } from '@/lib/thong-bao';
import {
  Check,
  Copy,
  Eye,
  EyeOff,
} from '@/components/icons/qltsbv-icons';
import { AppDialogButton, AppDialogIcon } from '@/components/ui/app-dialog';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  useDialogValue,
} from '@/components/ui/dialog';
import { moTaPhamVi } from '@/lib/phan-quyen';
import { chuanHoaTenNguoiDung, chuanHoaTenVaiTro } from '@/lib/thuat-ngu';

export function PhieuBanGiaoTaiKhoanDialog({
  phieu,
  tieuDe = 'Bàn giao thông tin tài khoản',
  loaiPhieu = 'tao-moi',
  onDong,
}: {
  phieu: PhieuBanGiaoTaiKhoan | null;
  tieuDe?: string;
  loaiPhieu?: 'tao-moi' | 'dat-lai-mat-khau';
  onDong: () => void;
}) {
  const [hienMatKhau, setHienMatKhau] = useState(true);
  const [daSaoChep, setDaSaoChep] = useState(false);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    },
    [],
  );
  const open = Boolean(phieu);
  const phieuHienThi = useDialogValue(phieu, open);
  const tieuDeHienThi = useDialogValue(tieuDe, open);
  const loaiPhieuHienThi = useDialogValue(loaiPhieu, open);
  const laDatLai = loaiPhieuHienThi === 'dat-lai-mat-khau';
  const nhanMatKhau = laDatLai ? 'Mật khẩu mới' : 'Mật khẩu khởi tạo';

  const phamViStr = phieuHienThi
    ? moTaPhamVi(
        phieuHienThi.phamViDuLieu,
        phieuHienThi.khoaPhongPhamVi.map((k) => k.tenKhoaPhong),
        phieuHienThi.coSoPhamVi.map((c) => c.tenCoSo),
      )
    : '';
  const vaiTroStr = phieuHienThi
    ? phieuHienThi.vaiTro
        .map((v) => chuanHoaTenVaiTro(v.tenVaiTro, v.maVaiTro))
        .join(', ') || 'Chưa gán vai trò'
    : '';
  const origin = typeof window !== 'undefined' ? window.location.origin : '';

  async function saoChepThongTin() {
    if (!phieuHienThi) return;
    const text = [
      laDatLai ? '[QLHT-IT — THÔNG TIN ĐẶT LẠI MẬT KHẨU]' : '[QLHT-IT — THÔNG TIN TẠO TÀI KHOẢN]',
      `• Đường dẫn đăng nhập: ${origin}/dang-nhap`,
      `• Họ và tên: ${chuanHoaTenNguoiDung(phieuHienThi.hoTen)}`,
      `• Tên đăng nhập: ${phieuHienThi.tenDangNhap}`,
      `• ${nhanMatKhau}: ${phieuHienThi.matKhauKhoiTao}`,
      `• Vai trò: ${vaiTroStr}`,
      `• Phạm vi dữ liệu: ${phamViStr}`,
      phieuHienThi.buocDoiMatKhau
        ? `• Lưu ý bảo mật: Hệ thống yêu cầu đổi sang mật khẩu cá nhân mạnh (tối thiểu 12 ký tự gồm chữ hoa, chữ thường, số và ký tự đặc biệt) ở lần đăng nhập ${laDatLai ? 'tiếp theo' : 'đầu tiên'}.`
        : '• Lưu ý bảo mật: Vui lòng đổi mật khẩu và bật xác thực 2 lớp trong mục Hồ sơ cá nhân.',
    ].join('\n');

    try {
      await navigator.clipboard.writeText(text);
      setDaSaoChep(true);
      thongBao.thanhCong(
        laDatLai
          ? 'Đã sao chép thông tin đặt lại mật khẩu.'
          : 'Đã sao chép phiếu bàn giao tài khoản.',
      );
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => {
        setDaSaoChep(false);
        copyTimerRef.current = null;
      }, 2400);
    } catch {
      thongBao.loi('Không thể sao chép tự động.', {
        description: 'Vui lòng chọn nội dung và sao chép thủ công.',
      });
    }
  }

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onDong()}>
      <DialogContent
        khongTruotPhai
        cheDoMobile="center"
        className="max-w-[var(--popup-w-form-sm)] p-5 sm:p-7"
      >
        {phieuHienThi ? (
          <>
            <DialogHeader className="mb-5 grid grid-cols-[48px_minmax(0,1fr)] items-center gap-x-3 gap-y-2.5 pr-0 sm:mb-6 sm:grid-cols-[56px_minmax(0,1fr)] sm:gap-x-3.5 sm:gap-y-0.5">
              <AppDialogIcon
                icon="xac-nhan"
                className="!h-12 !w-12 rounded-[var(--radius-item)] sm:row-span-2 sm:!h-14 sm:!w-14 sm:rounded-[var(--radius-8)]"
              />
              <DialogTitle
                title={tieuDeHienThi}
                className="pr-9 text-[length:var(--text-otp)] leading-[1.28] tracking-[-0.02em] sm:pr-10 sm:text-[length:var(--popup-title-size)]"
              >
                {tieuDeHienThi}
              </DialogTitle>
              <DialogDescription className="col-span-2 text-[length:var(--text-body)] font-normal leading-[1.45] opacity-80 sm:col-span-1 sm:col-start-2">
                {laDatLai
                  ? 'Mật khẩu mới chỉ hiển thị một lần tại đây.'
                  : 'Mật khẩu khởi tạo chỉ hiển thị một lần tại đây.'}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-3.5 text-[length:var(--text-caption)]">
              <div className="grid grid-cols-1 gap-3 rounded-[var(--radius-12)] bg-[var(--bg-inset)] p-3.5 sm:grid-cols-2">
                <div className="min-w-0">
                  <p className="text-[var(--text-primary)] opacity-65">Họ và tên</p>
                  <p className="mt-0.5 text-[length:var(--text-body)] font-medium text-[var(--text-primary)] [overflow-wrap:anywhere]">
                    {chuanHoaTenNguoiDung(phieuHienThi.hoTen)}
                  </p>
                </div>
                <div className="min-w-0">
                  <p className="text-[var(--text-primary)] opacity-65">Tên đăng nhập</p>
                  <p className="mt-0.5 font-mono text-[length:var(--text-body)] font-medium text-[var(--text-primary)] select-all [overflow-wrap:anywhere]">
                    {phieuHienThi.tenDangNhap}
                  </p>
                </div>
              </div>

              <div className="rounded-[var(--radius-12)] bg-[var(--primary-soft)] p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="min-w-0 font-medium text-[var(--primary)]">
                    {nhanMatKhau}
                  </span>
                  <button
                    type="button"
                    onClick={() => setHienMatKhau((v) => !v)}
                    aria-label={hienMatKhau ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                    className="shrink-0 inline-flex h-10 w-10 sm:h-8 sm:w-8 items-center justify-center rounded-full text-[var(--nav-icon-color)] transition-[background-color,color,transform] duration-[var(--duration-fast)] ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--icon-ghost-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] cursor-pointer"
                  >
                    <span className="inline-grid place-items-center [&>*]:col-start-1 [&>*]:row-start-1">
                      <Eye
                        className={
                          !hienMatKhau
                            ? 'h-4 w-4 scale-100 opacity-100 transition-[opacity,transform] duration-[var(--duration-fast)] ease-[var(--ease-out)] motion-reduce:scale-100 motion-reduce:transition-opacity'
                            : 'h-4 w-4 scale-90 opacity-0 transition-[opacity,transform] duration-[var(--duration-fast)] ease-[var(--ease-out)] motion-reduce:scale-100 motion-reduce:transition-opacity'
                        }
                        aria-hidden="true"
                      />
                      <EyeOff
                        className={
                          hienMatKhau
                            ? 'h-4 w-4 scale-100 opacity-100 transition-[opacity,transform] duration-[var(--duration-fast)] ease-[var(--ease-out)] motion-reduce:scale-100 motion-reduce:transition-opacity'
                            : 'h-4 w-4 scale-90 opacity-0 transition-[opacity,transform] duration-[var(--duration-fast)] ease-[var(--ease-out)] motion-reduce:scale-100 motion-reduce:transition-opacity'
                        }
                        aria-hidden="true"
                      />
                    </span>
                  </button>
                </div>
                <p className="mt-1 break-all font-mono text-[length:var(--text-subheading)] font-semibold tracking-wide text-[var(--text-primary)] select-all">
                  {hienMatKhau
                    ? phieuHienThi.matKhauKhoiTao
                    : '•'.repeat(Math.max(8, phieuHienThi.matKhauKhoiTao.length))}
                </p>
                {phieuHienThi.buocDoiMatKhau ? (
                  <p className="mt-1.5 text-[var(--text-primary)] opacity-80">
                    Bắt buộc đổi mật khẩu ở lần đăng nhập {laDatLai ? 'tiếp theo' : 'đầu tiên'}.
                  </p>
                ) : null}
              </div>

              <div className="grid grid-cols-1 gap-3 rounded-[var(--radius-12)] bg-[var(--bg-inset)] p-3.5 sm:grid-cols-2">
                <div className="min-w-0">
                  <p className="text-[var(--text-primary)] opacity-65">Vai trò</p>
                  <p className="mt-0.5 text-[length:var(--text-label)] font-medium text-[var(--text-primary)] [overflow-wrap:anywhere]">
                    {vaiTroStr}
                  </p>
                </div>
                <div className="min-w-0">
                  <p className="text-[var(--text-primary)] opacity-65">Phạm vi dữ liệu</p>
                  <p className="mt-0.5 text-[length:var(--text-label)] font-medium text-[var(--text-primary)] [overflow-wrap:anywhere]">
                    {phamViStr}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-[minmax(0,112fr)_minmax(0,216fr)] gap-3 pt-5 sm:grid-cols-[minmax(0,148fr)_minmax(0,264fr)] sm:pt-6">
              <AppDialogButton
                tone="cancel"
                onClick={onDong}
                className="!px-4 sm:!px-6"
              >
                Đóng
              </AppDialogButton>
              <AppDialogButton
                tone="primary"
                onClick={() => void saoChepThongTin()}
                className="!px-4 sm:!px-6"
              >
                <span className="inline-grid place-items-center [&>*]:col-start-1 [&>*]:row-start-1">
                  <span
                    className={
                      daSaoChep
                        ? 'inline-flex items-center gap-2 transition-[opacity,transform] duration-[var(--duration-fast)] ease-[var(--ease-out)] scale-100 opacity-100 motion-reduce:scale-100 motion-reduce:transition-opacity'
                        : 'inline-flex items-center gap-2 transition-[opacity,transform] duration-[var(--duration-fast)] ease-[var(--ease-out)] scale-95 opacity-0 pointer-events-none motion-reduce:scale-100 motion-reduce:transition-opacity'
                    }
                    aria-hidden={!daSaoChep}
                  >
                    <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Đã sao chép</span>
                  </span>
                  <span
                    className={
                      !daSaoChep
                        ? 'inline-flex items-center gap-2 transition-[opacity,transform] duration-[var(--duration-fast)] ease-[var(--ease-out)] scale-100 opacity-100 motion-reduce:scale-100 motion-reduce:transition-opacity'
                        : 'inline-flex items-center gap-2 transition-[opacity,transform] duration-[var(--duration-fast)] ease-[var(--ease-out)] scale-95 opacity-0 pointer-events-none motion-reduce:scale-100 motion-reduce:transition-opacity'
                    }
                    aria-hidden={daSaoChep}
                  >
                    <Copy className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="sm:hidden">Sao chép</span>
                    <span className="hidden sm:inline">
                      {laDatLai ? 'Sao chép thông tin' : 'Sao chép phiếu'}
                    </span>
                  </span>
                </span>
              </AppDialogButton>
            </div>
          </>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

'use client';

import type { PhieuBanGiaoTaiKhoan } from '@qltsbv/types';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import {
  Check,
  CheckCircle2,
  Copy,
  Eye,
  EyeOff,
  IconChimNen,
} from '@/components/icons/qltsbv-icons';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogScrollEdge,
  DialogTitle,
  useDialogValue,
} from '@/components/ui/dialog';
import { FormActions, FormSection } from '@/components/ui/form-section';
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
      toast.success(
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
      toast.error('Không thể sao chép tự động.', {
        description: 'Vui lòng chọn nội dung và sao chép thủ công.',
      });
    }
  }

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onDong()}>
      <DialogContent khongTruotPhai className="relative flex max-w-[480px] flex-col overflow-hidden p-0">
        {phieuHienThi ? (
          <>
            <div
              aria-hidden="true"
              className="khong-in pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]"
            >
              <IconChimNen tone="emerald" className="-bottom-6 -right-4">
                <CheckCircle2 className="h-40 w-40" strokeWidth={1.15} />
              </IconChimNen>
            </div>

            <DialogScrollEdge viTri="top" className="h-[96px] sm:h-[82px]" />
            <DialogHeader className="pointer-events-none absolute inset-x-0 top-0 z-20 mb-0 px-4 pb-2.5 pt-3.5 pr-12 sm:px-4 sm:pt-3.5 sm:pr-12">
              <DialogTitle title={tieuDeHienThi} className="truncate">
                {tieuDeHienThi}
              </DialogTitle>
              <DialogDescription className="line-clamp-2">
                {laDatLai
                  ? 'Mật khẩu mới chỉ hiển thị một lần tại đây để gửi cho chủ tài khoản.'
                  : 'Mật khẩu khởi tạo chỉ hiển thị một lần tại đây để gửi cho người dùng.'}
              </DialogDescription>
            </DialogHeader>

            <div className="mac-scroll-clean relative z-10 min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-3.5 pb-[76px] pt-[92px] [scroll-padding-bottom:84px] [scroll-padding-top:96px] sm:px-4 sm:pt-[76px]">
              <FormSection className="space-y-3.5 text-[length:var(--text-caption)]">
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <div className="min-w-0">
                    <p className="text-[var(--text-primary)]">Họ và tên</p>
                    <p className="mt-0.5 text-[length:var(--text-body)] font-medium text-[var(--text-primary)] [overflow-wrap:anywhere]">
                      {chuanHoaTenNguoiDung(phieuHienThi.hoTen)}
                    </p>
                  </div>
                  <div className="min-w-0">
                    <p className="text-[var(--text-primary)]">Tên đăng nhập</p>
                    <p className="mt-0.5 font-mono text-[length:var(--text-body)] font-medium text-[var(--text-primary)] select-all [overflow-wrap:anywhere]">
                      {phieuHienThi.tenDangNhap}
                    </p>
                  </div>
                </div>

                <div className="rounded-[var(--radius-8)] bg-[var(--primary-soft)] p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="min-w-0 font-medium text-[var(--primary)]">
                      {nhanMatKhau}
                    </span>
                    <button
                      type="button"
                      onClick={() => setHienMatKhau((v) => !v)}
                      aria-label={hienMatKhau ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                      className="shrink-0 inline-flex h-11 w-11 sm:h-8 sm:w-8 items-center justify-center rounded-full text-[var(--nav-icon-color)] transition-[background-color,color,transform] duration-[var(--duration-fast)] ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--icon-ghost-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] cursor-pointer"
                    >
                      <span className="inline-grid place-items-center [&>*]:col-start-1 [&>*]:row-start-1">
                        <Eye
                          className={
                            !hienMatKhau
                              ? 'h-3.5 w-3.5 scale-100 opacity-100 transition-[opacity,transform] duration-[var(--duration-fast)] ease-[var(--ease-out)] motion-reduce:scale-100 motion-reduce:transition-opacity'
                              : 'h-3.5 w-3.5 scale-90 opacity-0 transition-[opacity,transform] duration-[var(--duration-fast)] ease-[var(--ease-out)] motion-reduce:scale-100 motion-reduce:transition-opacity'
                          }
                          aria-hidden="true"
                        />
                        <EyeOff
                          className={
                            hienMatKhau
                              ? 'h-3.5 w-3.5 scale-100 opacity-100 transition-[opacity,transform] duration-[var(--duration-fast)] ease-[var(--ease-out)] motion-reduce:scale-100 motion-reduce:transition-opacity'
                              : 'h-3.5 w-3.5 scale-90 opacity-0 transition-[opacity,transform] duration-[var(--duration-fast)] ease-[var(--ease-out)] motion-reduce:scale-100 motion-reduce:transition-opacity'
                          }
                          aria-hidden="true"
                        />
                      </span>
                    </button>
                  </div>
                  <p className="mt-1 break-all font-mono text-[length:var(--text-subheading)] font-medium tracking-wide text-[var(--text-primary)] select-all">
                    {hienMatKhau ? phieuHienThi.matKhauKhoiTao : '•'.repeat(Math.max(8, phieuHienThi.matKhauKhoiTao.length))}
                  </p>
                  {phieuHienThi.buocDoiMatKhau ? (
                    <p className="mt-1.5 text-[var(--text-primary)]">
                      Bắt buộc đổi mật khẩu ở lần đăng nhập {laDatLai ? 'tiếp theo' : 'đầu tiên'}.
                    </p>
                  ) : null}
                </div>

                <div className="grid grid-cols-1 gap-2.5 rounded-[var(--radius-6)] bg-[var(--bg-control)] p-3 sm:grid-cols-2">
                  <div className="min-w-0">
                    <p className="text-[var(--text-primary)]">Vai trò</p>
                    <p className="mt-0.5 font-medium text-[var(--text-primary)] [overflow-wrap:anywhere]">
                      {vaiTroStr}
                    </p>
                  </div>
                  <div className="min-w-0">
                    <p className="text-[var(--text-primary)]">Phạm vi dữ liệu</p>
                    <p className="mt-0.5 font-medium text-[var(--text-primary)] [overflow-wrap:anywhere]">
                      {phamViStr}
                    </p>
                  </div>
                </div>
              </FormSection>
            </div>

            <DialogScrollEdge viTri="bottom" />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 px-3.5 pb-3.5 pt-4 sm:px-4">
              <FormActions className="pointer-events-auto gap-2 pt-0">
                <Button
                  type="button"
                  variant="control"
                  onClick={onDong}
                  className="min-w-[80px] font-medium"
                >
                  Đóng
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  onClick={() => void saoChepThongTin()}
                  className="min-w-[136px]"
                >
                  <span className="inline-grid place-items-center [&>*]:col-start-1 [&>*]:row-start-1">
                    <span
                      className={
                        daSaoChep
                          ? 'inline-flex items-center gap-1.5 transition-[opacity,transform] duration-[var(--duration-fast)] ease-[var(--ease-out)] scale-100 opacity-100 motion-reduce:scale-100 motion-reduce:transition-opacity'
                          : 'inline-flex items-center gap-1.5 transition-[opacity,transform] duration-[var(--duration-fast)] ease-[var(--ease-out)] scale-95 opacity-0 pointer-events-none motion-reduce:scale-100 motion-reduce:transition-opacity'
                      }
                      aria-hidden={!daSaoChep}
                    >
                      <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" /> Đã sao chép
                    </span>
                    <span
                      className={
                        !daSaoChep
                          ? 'inline-flex items-center gap-1.5 transition-[opacity,transform] duration-[var(--duration-fast)] ease-[var(--ease-out)] scale-100 opacity-100 motion-reduce:scale-100 motion-reduce:transition-opacity'
                          : 'inline-flex items-center gap-1.5 transition-[opacity,transform] duration-[var(--duration-fast)] ease-[var(--ease-out)] scale-95 opacity-0 pointer-events-none motion-reduce:scale-100 motion-reduce:transition-opacity'
                      }
                      aria-hidden={daSaoChep}
                    >
                      <Copy className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span className="sm:hidden">Sao chép</span>
                      <span className="hidden sm:inline">
                        {laDatLai ? 'Sao chép thông tin' : 'Sao chép phiếu bàn giao'}
                      </span>
                    </span>
                  </span>
                </Button>
              </FormActions>
            </div>
          </>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

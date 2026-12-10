'use client';

import {
  CHE_DO_MAT_KHAU_KHOI_TAO,
  type PhieuBanGiaoTaiKhoan,
} from '@qltsbv/types';
import { useState } from 'react';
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
} from '@/components/ui/dialog';
import { FormActions, FormSection } from '@/components/ui/form-section';
import { moTaPhamVi } from '@/lib/phan-quyen';

const NHAN_CHE_DO_MK: Record<string, string> = {
  [CHE_DO_MAT_KHAU_KHOI_TAO.MAC_DINH]: 'Mật khẩu mặc định hệ thống',
  [CHE_DO_MAT_KHAU_KHOI_TAO.NGAU_NHIEN]: 'Mật khẩu mạnh sinh ngẫu nhiên',
  [CHE_DO_MAT_KHAU_KHOI_TAO.TUY_CHON]: 'Mật khẩu quản trị viên tự nhập',
};

export function PhieuBanGiaoTaiKhoanDialog({
  phieu,
  tieuDe = 'Bàn giao thông tin tài khoản',
  onDong,
}: {
  phieu: PhieuBanGiaoTaiKhoan | null;
  tieuDe?: string;
  onDong: () => void;
}) {
  const [hienMatKhau, setHienMatKhau] = useState(true);
  const [daSaoChep, setDaSaoChep] = useState(false);

  if (!phieu) return null;

  const phamViStr = moTaPhamVi(
    phieu.phamViDuLieu,
    phieu.khoaPhongPhamVi.map((k) => k.tenKhoaPhong),
    phieu.coSoPhamVi.map((c) => c.tenCoSo),
  );
  const vaiTroStr = phieu.vaiTro.map((v) => v.tenVaiTro).join(', ') || 'Chưa gán';
  const origin = typeof window !== 'undefined' ? window.location.origin : '';

  async function saoChepThongTin() {
    if (!phieu) return;
    const text = [
      '[QLTSBV — THÔNG TIN CẤP TÀI KHOẢN]',
      `• Đường dẫn đăng nhập: ${origin}/dang-nhap`,
      `• Họ và tên: ${phieu.hoTen}`,
      `• Tên đăng nhập: ${phieu.tenDangNhap}`,
      `• Mật khẩu khởi tạo: ${phieu.matKhauKhoiTao}`,
      `• Vai trò: ${vaiTroStr}`,
      `• Phạm vi dữ liệu: ${phamViStr}`,
      phieu.buocDoiMatKhau
        ? '• Lưu ý bảo mật: Hệ thống yêu cầu đổi sang mật khẩu cá nhân mạnh (tối thiểu 12 ký tự gồm chữ hoa, chữ thường, số và ký tự đặc biệt) ngay lần đăng nhập đầu tiên.'
        : '• Lưu ý bảo mật: Vui lòng đổi mật khẩu và bật MFA/TOTP trong mục Hồ sơ & Bảo mật.',
    ].join('\n');

    try {
      await navigator.clipboard.writeText(text);
      setDaSaoChep(true);
      toast.success('Đã sao chép phiếu bàn giao tài khoản.');
      setTimeout(() => setDaSaoChep(false), 2400);
    } catch {
      toast.error('Không thể sao chép tự động. Vui lòng chọn và sao chép trực tiếp.');
    }
  }

  return (
    <Dialog open={Boolean(phieu)} onOpenChange={(o) => !o && onDong()}>
      <DialogContent className="relative flex max-w-[480px] flex-col overflow-hidden p-0">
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
          <DialogTitle>{tieuDe}</DialogTitle>
          <DialogDescription>
            Mật khẩu khởi tạo chỉ hiển thị một lần tại đây để gửi cho người dùng.
          </DialogDescription>
        </DialogHeader>

        <div className="mac-scroll-clean relative z-10 min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-3.5 pb-[72px] pt-[84px] [scroll-padding-bottom:80px] [scroll-padding-top:88px] sm:px-4 sm:pt-[68px]">
          <FormSection className="space-y-3.5 text-xs">
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <div className="min-w-0">
                <p className="text-[var(--text-muted)]">Họ và tên</p>
                <p className="mt-0.5 text-sm font-semibold text-[var(--text-primary)] [overflow-wrap:anywhere]">
                  {phieu.hoTen}
                </p>
              </div>
              <div className="min-w-0">
                <p className="text-[var(--text-muted)]">Tên đăng nhập</p>
                <p className="mt-0.5 font-mono text-sm font-semibold text-[var(--text-primary)] select-all [overflow-wrap:anywhere]">
                  {phieu.tenDangNhap}
                </p>
              </div>
            </div>

            <div className="rounded-[var(--radius-8)] bg-[var(--primary-soft)] p-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="min-w-0 font-medium text-[var(--primary)]">
                  Mật khẩu khởi tạo ({NHAN_CHE_DO_MK[phieu.cheDoMatKhau] ?? phieu.cheDoMatKhau})
                </span>
                <button
                  type="button"
                  onClick={() => setHienMatKhau((v) => !v)}
                  aria-label={hienMatKhau ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                  className="shrink-0 inline-flex h-11 w-11 sm:h-8 sm:w-8 items-center justify-center rounded-full text-[var(--text-secondary)] transition-[background-color,color,transform] duration-150 ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)] active:scale-[0.94] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] cursor-pointer"
                >
                  {hienMatKhau ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                </button>
              </div>
              <p className="mt-1 break-all font-mono text-base font-bold tracking-wide text-[var(--text-primary)] select-all">
                {hienMatKhau ? phieu.matKhauKhoiTao : '•'.repeat(Math.max(8, phieu.matKhauKhoiTao.length))}
              </p>
              <p className="mt-1.5 text-[var(--text-secondary)]">
                {phieu.buocDoiMatKhau
                  ? 'Đang bật bắt buộc đổi sang mật khẩu mạnh (≥12 ký tự) ở lần đăng nhập đầu tiên.'
                  : 'Không bắt buộc đổi mật khẩu ở lần đăng nhập đầu tiên.'}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-2.5 rounded-[var(--radius-6)] bg-[var(--bg-control)] p-3 sm:grid-cols-2">
              <div className="min-w-0">
                <p className="text-[var(--text-muted)]">Vai trò</p>
                <p className="mt-0.5 font-medium text-[var(--text-primary)] [overflow-wrap:anywhere]">
                  {vaiTroStr}
                </p>
              </div>
              <div className="min-w-0">
                <p className="text-[var(--text-muted)]">Phạm vi dữ liệu</p>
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
              variant="outline"
              onClick={onDong}
              className="min-w-[80px] font-semibold"
            >
              Đóng
            </Button>
            <Button
              type="button"
              variant="primary"
              onClick={() => void saoChepThongTin()}
              className="min-w-[136px] font-semibold shadow-[var(--shadow-glass)]"
            >
              <span className="inline-grid place-items-center [&>*]:col-start-1 [&>*]:row-start-1">
                <span
                  className={
                    daSaoChep
                      ? 'inline-flex items-center gap-1.5 transition-[opacity,filter] duration-150 opacity-100 blur-0'
                      : 'inline-flex items-center gap-1.5 transition-[opacity,filter] duration-150 opacity-0 blur-[2px] pointer-events-none'
                  }
                  aria-hidden={!daSaoChep}
                >
                  <Check className="h-3.5 w-3.5" /> Đã sao chép
                </span>
                <span
                  className={
                    !daSaoChep
                      ? 'inline-flex items-center gap-1.5 transition-[opacity,filter] duration-150 opacity-100 blur-0'
                      : 'inline-flex items-center gap-1.5 transition-[opacity,filter] duration-150 opacity-0 blur-[2px] pointer-events-none'
                  }
                  aria-hidden={daSaoChep}
                >
                  <Copy className="h-3.5 w-3.5" /> Sao chép phiếu bàn giao
                </span>
              </span>
            </Button>
          </FormActions>
        </div>
      </DialogContent>
    </Dialog>
  );
}

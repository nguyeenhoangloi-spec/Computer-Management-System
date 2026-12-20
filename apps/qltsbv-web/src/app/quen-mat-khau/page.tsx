import type { Metadata } from 'next';
import { NavIconButton } from '@/components/ui/nav-icon-button';
import { GlassPanel } from '@/components/ui/surface';

export const metadata: Metadata = {
  title: 'Khôi phục truy cập',
};

export default function QuenMatKhauPage() {
  return (
    <main className="mac-backdrop-login mac-login-page-bg flex min-h-svh items-center justify-center px-4 pt-[max(1.5rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:p-6">
      <GlassPanel radius="sheet" className="w-full max-w-[380px] p-7 sm:p-8 text-center">
        <h1 className="text-lg font-semibold leading-6 text-[var(--text-primary)]">Khôi phục truy cập</h1>
        <p className="mt-2 text-sm leading-5 [text-wrap:normal] text-[var(--text-primary)]">
          Vui lòng liên hệ Phòng CNTT để xác minh danh tính và được cấp mật khẩu tạm.
        </p>
        <div className="mt-6 flex justify-center">
          <NavIconButton
            huong="lui"
            href="/dang-nhap"
            nhan="Quay lại đăng nhập"
            variant="subtle"
            size="md"
            tooltipSide="bottom"
          />
        </div>
      </GlassPanel>
    </main>
  );
}

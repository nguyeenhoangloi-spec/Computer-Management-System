import { MacIconTile, ShieldAlert } from '@/components/icons/qltsbv-icons';
import { NavIconButton } from '@/components/ui/nav-icon-button';

export default function QuenMatKhauPage() {
  return (
    <main className="mac-backdrop-login flex min-h-screen items-center justify-center p-4 sm:p-6">
      <div className="mac-glass-surface w-full max-w-[380px] rounded-[var(--radius-sheet)] p-7 sm:p-8 text-center">
        <MacIconTile tone="emerald" size="lg" className="mx-auto mb-4">
          <ShieldAlert className="h-6 w-6" aria-hidden="true" />
        </MacIconTile>
        <h1 className="text-lg font-semibold text-[var(--text-primary)]">Khôi phục truy cập</h1>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">
          Liên hệ Phòng CNTT để xác minh danh tính và cấp mật khẩu tạm.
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
      </div>
    </main>
  );
}

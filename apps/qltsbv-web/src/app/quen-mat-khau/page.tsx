import { IconChimNen, ShieldAlert } from '@/components/icons/qltsbv-icons';
import { NavIconButton } from '@/components/ui/nav-icon-button';
import { GlassPanel } from '@/components/ui/surface';

export default function QuenMatKhauPage() {
  return (
    <main className="mac-backdrop-login flex min-h-svh items-center justify-center px-4 pt-[max(1.5rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:p-6">
      <GlassPanel radius="sheet" className="relative w-full max-w-[380px] overflow-hidden p-7 sm:p-8 text-center">
        <IconChimNen
          tone="emerald"
          className="-bottom-6 -right-3 opacity-[0.07] dark:opacity-[0.09]"
        >
          <ShieldAlert className="h-32 w-32" strokeWidth={1.15} />
        </IconChimNen>
        <div className="relative z-10">
          <h1 className="text-lg font-semibold leading-6 text-[var(--text-primary)]">Khôi phục truy cập</h1>
          <p className="mt-2 text-sm leading-5 [text-wrap:normal] text-[var(--text-primary)]">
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
      </GlassPanel>
    </main>
  );
}

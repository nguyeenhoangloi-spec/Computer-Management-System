import Link from 'next/link';
import { ArrowLeft, MacIconTile, ShieldAlert } from '@/components/icons/qltsbv-icons';
import { Button } from '@/components/ui/button';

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
        <div className="mt-6">
          <Button asChild variant="outline" size="lg" className="w-full rounded-[14px]">
            <Link href="/dang-nhap">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Quay lại đăng nhập
            </Link>
          </Button>
        </div>
      </div>
    </main>
  );
}

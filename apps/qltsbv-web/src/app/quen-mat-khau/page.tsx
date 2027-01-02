import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { GlassPanel } from '@/components/ui/surface';
import { TEN_HE_THONG_NGAN } from '@/lib/thuat-ngu';

export const metadata: Metadata = {
  title: TEN_HE_THONG_NGAN,
};

export default function QuenMatKhauPage() {
  return (
    <main className="mac-backdrop-login mac-login-page-bg flex min-h-svh items-center justify-center px-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] pt-[max(1.5rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:p-6">
      <GlassPanel
        radius="sheet"
        className="mac-empty-enter w-full max-w-[440px] p-6 text-center sm:p-9"
      >
        <div className="flex flex-col items-center">
          <div className="pt-1">
            <Image
              src="/brand/minh-hoa/khoi-phuc-truy-cap.svg"
              alt=""
              width={960}
              height={330}
              priority
              unoptimized
              className="mx-auto h-auto w-full max-w-[296px] select-none object-contain"
            />
          </div>
          <h1 className="mt-5 text-[length:var(--text-alert-title)] font-semibold leading-tight tracking-[-0.02em] text-[var(--text-primary)] text-balance">
            Khôi phục truy cập
          </h1>
          <p className="mt-2 whitespace-pre-line text-[length:var(--text-label)] leading-relaxed text-[var(--text-primary)] opacity-75 text-pretty [overflow-wrap:anywhere]">
            {'Hệ thống không hỗ trợ tự đặt lại mật khẩu.\nVui lòng liên hệ quản trị viên để nhận mật khẩu tạm.'}
          </p>
          <div className="mt-7 w-full">
            <Button
              asChild
              variant="primary"
              size="lg"
              className="min-h-[var(--control-h-auth-button)] w-full"
            >
              <Link href="/dang-nhap">Quay lại đăng nhập</Link>
            </Button>
          </div>
        </div>
      </GlassPanel>
    </main>
  );
}

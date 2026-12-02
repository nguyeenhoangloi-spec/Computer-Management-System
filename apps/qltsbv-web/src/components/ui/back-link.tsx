import Link from 'next/link';
import { ArrowLeft } from '@/components/icons/qltsbv-icons';
import { cn } from '@/lib/utils';

export interface BackLinkProps {
  href: string;
  nhan: string;
  className?: string;
}

/**
 * Navigation back control matching the clean macOS 27 pill style used in "Sơ đồ tầng".
 */
export function BackLink({ href, nhan, className }: BackLinkProps) {
  return (
    <Link
      href={href}
      className={cn(
        'mac-btn-glass-press mac-back-link inline-flex min-h-[44px] max-w-full min-w-0 items-center gap-1.5 rounded-full bg-[var(--bg-surface)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)] shadow-[var(--shadow-subtle)] select-none md:min-h-[32px] md:px-3.5 md:py-2',
        className,
      )}
    >
      <ArrowLeft className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span className="truncate">{nhan}</span>
    </Link>
  );
}

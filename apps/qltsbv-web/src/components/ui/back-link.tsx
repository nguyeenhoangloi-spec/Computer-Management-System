import Link from 'next/link';
import { ArrowLeft } from '@/components/icons/qltsbv-icons';
import { cn } from '@/lib/utils';

export interface BackLinkProps {
  href: string;
  nhan: string;
  className?: string;
}

/**
 * Navigation back control styled after macOS 27 tactile pill with a concentric circular arrow well.
 */
export function BackLink({ href, nhan, className }: BackLinkProps) {
  return (
    <Link
      href={href}
      className={cn(
        'mac-back-link inline-flex min-h-[44px] max-w-full min-w-0 items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--bg-surface)] py-2 pl-2 pr-4 text-[13px] font-medium leading-[1.35] text-[var(--text-primary)] shadow-[var(--shadow-subtle)] select-none md:min-h-[34px] md:py-[5px] md:pl-[5px] md:pr-3.5',
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="mac-back-link-well inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--bg-subtle)] text-[var(--text-secondary)] md:h-6 md:w-6"
      >
        <ArrowLeft className="mac-back-link-arrow h-3.5 w-3.5" strokeWidth={1.9} />
      </span>
      <span className="truncate">{nhan}</span>
    </Link>
  );
}

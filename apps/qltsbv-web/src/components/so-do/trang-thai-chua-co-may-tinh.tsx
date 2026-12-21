import { ICON_CHUA_CO_MAY_TINH } from '@/components/so-do/icon-khoa-phong';
import { cn } from '@/lib/utils';

export function TrangThaiChuaCoMayTinh({ coNho = false }: { coNho?: boolean }) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center text-center select-none',
        coNho ? 'gap-1.5 py-6 sm:py-7' : 'gap-2 py-8 sm:py-10',
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          'inline-block shrink-0 bg-[var(--text-primary)] opacity-55',
          coNho
            ? 'h-[84px] w-[84px] sm:h-[96px] sm:w-[96px]'
            : 'h-[104px] w-[104px] sm:h-[112px] sm:w-[112px]',
        )}
        style={{
          maskImage: `url('${ICON_CHUA_CO_MAY_TINH}')`,
          WebkitMaskImage: `url('${ICON_CHUA_CO_MAY_TINH}')`,
          maskRepeat: 'no-repeat',
          WebkitMaskRepeat: 'no-repeat',
          maskPosition: 'center',
          WebkitMaskPosition: 'center',
          maskSize: 'contain',
          WebkitMaskSize: 'contain',
        }}
      />
      <p className="text-[length:var(--text-body)] font-medium leading-snug tracking-[-0.014em] text-[var(--text-primary)] opacity-85">
        Chưa có máy tính
      </p>
    </div>
  );
}

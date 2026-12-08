'use client';

import * as Tooltip from '@radix-ui/react-tooltip';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';
import { Check, Copy, IconChimNen, ShieldAlert } from '@/components/icons/qltsbv-icons';
import { Button } from '@/components/ui/button';
import { useNguoiDungHienTai } from '@/hooks/use-nguoi-dung-hien-tai';
import {
  taoNoiDungGuiAdmin,
  taoThanhPhanThongBaoNgan,
  timTrangMacDinhChoPhep,
  type ThongTinTuChoiHienThi,
} from '@/lib/phan-quyen';
import { cn } from '@/lib/utils';

export function KhongCoQuyenPanel({
  thongTin,
  cheDo = 'trang',
  onDong,
}: {
  thongTin: ThongTinTuChoiHienThi;
  cheDo?: 'trang' | 'hop-thoai';
  onDong?: () => void;
  onDaKiemTraQuyen?: () => void;
}) {
  const router = useRouter();
  const { nguoiDung } = useNguoiDungHienTai();
  const [daSaoChep, setDaSaoChep] = useState(false);

  const laPhamVi = thongTin.loaiTuChoi === 'PHAM_VI_DU_LIEU';
  const tomTat = taoThanhPhanThongBaoNgan(thongTin);
  const trangMacDinh = timTrangMacDinhChoPhep(nguoiDung);

  async function xuLySaoChep() {
    const noiDung = taoNoiDungGuiAdmin(thongTin);
    try {
      await navigator.clipboard.writeText(noiDung);
      setDaSaoChep(true);
      toast.success('Đã sao chép thông báo và đường dẫn gửi Quản trị viên.');
      setTimeout(() => setDaSaoChep(false), 2400);
    } catch {
      toast.error(
        'Trình duyệt không hỗ trợ sao chép tự động. Vui lòng chụp màn hình thông báo này gửi Quản trị viên.',
      );
    }
  }

  function xuLyDongY() {
    if (cheDo === 'hop-thoai') {
      onDong?.();
      return;
    }
    const currentPath = thongTin.duongDanTrang.split('?')[0];
    if (trangMacDinh !== currentPath) {
      router.replace(trangMacDinh);
    } else {
      router.back();
    }
  }

  return (
    <section
      role="alert"
      aria-live="polite"
      className={cn(
        'w-full text-[var(--text-primary)]',
        cheDo === 'trang'
          ? 'mx-auto my-8 sm:my-14 max-w-lg mac-card relative overflow-hidden p-5 sm:p-6'
          : 'relative',
      )}
    >
      {cheDo === 'trang' ? (
        <IconChimNen tone={laPhamVi ? 'amber' : 'red'} className="-bottom-6 -right-4">
          <ShieldAlert className="h-36 w-36" strokeWidth={1.15} />
        </IconChimNen>
      ) : null}

      <div className="relative z-10 space-y-4">
        <div className="space-y-2 pr-6">
          <h2 className="text-base font-semibold leading-snug text-[var(--text-primary)]">
            Thông báo
          </h2>
          <p className="text-sm leading-relaxed text-[var(--text-primary)] text-pretty select-text [overflow-wrap:anywhere]">
            Bạn không có quyền{' '}
            <strong className="font-semibold text-[var(--text-primary)]">{tomTat.diemChan}</strong>
            {' - Loại quyền '}
            <strong
              className={cn(
                'font-mono text-[13px] font-semibold',
                laPhamVi ? 'text-[var(--warning)]' : 'text-[var(--error)]',
              )}
            >
              {tomTat.loaiQuyen}
            </strong>
            {' - Chức năng '}
            <strong className="font-semibold text-[var(--text-primary)]">{tomTat.chucNang}</strong>
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2 pt-0.5">
          <Tooltip.Root disableHoverableContent>
            <Tooltip.Trigger asChild>
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="rounded-full"
                aria-label={daSaoChep ? 'Đã sao chép gửi Admin' : 'Sao chép thông báo gửi Admin'}
                onClick={() => void xuLySaoChep()}
              >
                <span className="inline-grid place-items-center [&>*]:col-start-1 [&>*]:row-start-1">
                  <Copy
                    className={cn(
                      'h-4 w-4 transition-[opacity,transform,filter] duration-150 ease-[var(--ease-out)] motion-reduce:transition-opacity',
                      daSaoChep ? 'scale-75 opacity-0 blur-[2px]' : 'scale-100 opacity-100 blur-0',
                    )}
                    aria-hidden="true"
                  />
                  <Check
                    className={cn(
                      'h-4 w-4 text-[var(--text-primary)] transition-[opacity,transform,filter] duration-150 ease-[var(--ease-out)] motion-reduce:transition-opacity',
                      daSaoChep ? 'scale-100 opacity-100 blur-0' : 'scale-75 opacity-0 blur-[2px]',
                    )}
                    aria-hidden="true"
                  />
                </span>
              </Button>
            </Tooltip.Trigger>
            <Tooltip.Portal>
              <Tooltip.Content
                side="top"
                sideOffset={8}
                collisionPadding={12}
                className="mac-tooltip-content pointer-events-none z-[90] inline-flex max-w-[260px] items-center rounded-full bg-[var(--bg-surface-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] shadow-[var(--shadow-popover)] select-none"
              >
                {daSaoChep ? 'Đã sao chép' : 'Sao chép gửi Admin'}
              </Tooltip.Content>
            </Tooltip.Portal>
          </Tooltip.Root>
          <Button type="button" variant="primary" size="sm" onClick={xuLyDongY}>
            Đồng ý
          </Button>
        </div>
      </div>
    </section>
  );
}

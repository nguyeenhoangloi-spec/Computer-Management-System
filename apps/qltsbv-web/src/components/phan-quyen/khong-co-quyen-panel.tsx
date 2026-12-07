'use client';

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
          <Button type="button" variant="outline" size="sm" onClick={() => void xuLySaoChep()}>
            {daSaoChep ? (
              <>
                <Check className="h-3.5 w-3.5" /> Đã sao chép
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" /> Sao chép gửi Admin
              </>
            )}
          </Button>
          <Button type="button" variant="primary" size="sm" onClick={xuLyDongY}>
            Đồng ý
          </Button>
        </div>
      </div>
    </section>
  );
}

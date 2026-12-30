'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { thongBao } from '@/lib/thong-bao';
import { Check, Copy, IconChimNen, ShieldAlert } from '@/components/icons/qltsbv-icons';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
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
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    },
    [],
  );

  const laPhamVi = thongTin.loaiTuChoi === 'PHAM_VI_DU_LIEU';
  const tomTat = taoThanhPhanThongBaoNgan(thongTin);
  const trangMacDinh = timTrangMacDinhChoPhep(nguoiDung);

  async function xuLySaoChep() {
    const noiDung = taoNoiDungGuiAdmin(thongTin);
    try {
      await navigator.clipboard.writeText(noiDung);
      setDaSaoChep(true);
      thongBao.thanhCong('Đã sao chép thông tin gửi quản trị viên.');
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => {
        setDaSaoChep(false);
        copyTimerRef.current = null;
      }, 2400);
    } catch {
      thongBao.loi('Không thể sao chép tự động.', {
        description: 'Vui lòng chụp màn hình này gửi quản trị viên.',
      });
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
          <h2 className="text-[length:var(--text-subheading)] font-semibold leading-snug text-[var(--text-primary)] text-balance">
            {laPhamVi ? 'Ngoài phạm vi dữ liệu được phép' : 'Chưa có quyền truy cập'}
          </h2>
          <p className="text-[length:var(--text-body)] leading-relaxed text-[var(--text-primary)] text-pretty select-text [overflow-wrap:anywhere]">
            {tomTat.cauDayDu}
          </p>
          <p className="text-[length:var(--text-caption)] leading-relaxed text-[var(--text-primary)] opacity-75 text-pretty">
            {laPhamVi
              ? 'Sao chép thông tin bên dưới để gửi quản trị viên khi cần mở rộng phạm vi truy cập.'
              : 'Sao chép thông tin bên dưới để gửi quản trị viên hỗ trợ cấp quyền.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2 pt-0.5">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="rounded-full"
                aria-label={
                  daSaoChep
                    ? 'Đã sao chép gửi quản trị viên'
                    : 'Sao chép thông báo gửi quản trị viên'
                }
                onClick={() => void xuLySaoChep()}
              >
                <span className="inline-grid place-items-center [&>*]:col-start-1 [&>*]:row-start-1">
                  <Copy
                    className={cn(
                      'h-4 w-4 transition-[opacity,transform] duration-[var(--duration-fast)] ease-[var(--ease-out)] motion-reduce:scale-100 motion-reduce:transition-opacity',
                      daSaoChep ? 'scale-95 opacity-0' : 'scale-100 opacity-100',
                    )}
                    aria-hidden="true"
                  />
                  <Check
                    className={cn(
                      'h-4 w-4 text-[var(--text-primary)] transition-[opacity,transform] duration-[var(--duration-fast)] ease-[var(--ease-out)] motion-reduce:scale-100 motion-reduce:transition-opacity',
                      daSaoChep ? 'scale-100 opacity-100' : 'scale-95 opacity-0',
                    )}
                    aria-hidden="true"
                  />
                </span>
              </Button>
            </TooltipTrigger>
            <TooltipContent side="top">
              {daSaoChep ? 'Đã sao chép' : 'Sao chép gửi quản trị viên'}
            </TooltipContent>
          </Tooltip>
          <Button type="button" variant="control" size="sm" onClick={xuLyDongY}>
            {cheDo === 'hop-thoai' ? 'Đóng' : 'Quay lại'}
          </Button>
        </div>
      </div>
    </section>
  );
}

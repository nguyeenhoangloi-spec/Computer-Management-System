'use client';

import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import { thongBao } from '@/lib/thong-bao';
import { AppAlertDialog, AppDialogButton } from '@/components/ui/app-dialog';
import { useDialogValue } from '@/components/ui/dialog';
import { NGUOI_DUNG_QUERY_KEY, useNguoiDungHienTai } from '@/hooks/use-nguoi-dung-hien-tai';
import { dangKyLangNgheLoi403 } from '@/lib/api-client';
import {
  dangKySuKienTuChoiQuyen,
  taoNoiDungGuiAdmin,
  taoThanhPhanThongBaoNgan,
  taoThongTinTuChoiTuApiError,
  type ThongTinTuChoiHienThi,
} from '@/lib/phan-quyen';

export function HopThoaiTuChoiToanCuc() {
  const queryClient = useQueryClient();
  const { nguoiDung } = useNguoiDungHienTai();
  const [thongTin, setThongTin] = useState<ThongTinTuChoiHienThi | null>(null);
  const [daSaoChep, setDaSaoChep] = useState(false);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const thongTinHienThi = useDialogValue(thongTin, Boolean(thongTin));

  useEffect(
    () => () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    },
    [],
  );

  useEffect(() => {
    const huyClient = dangKySuKienTuChoiQuyen((info) => {
      setDaSaoChep(false);
      setThongTin(info);
    });

    const huyApi = dangKyLangNgheLoi403((err) => {
      void queryClient.invalidateQueries({ queryKey: NGUOI_DUNG_QUERY_KEY });

      if (err.maLoi === 'BUOC_DOI_MAT_KHAU') {
        return;
      }

      const info = taoThongTinTuChoiTuApiError(err, nguoiDung);
      setDaSaoChep(false);
      setThongTin(info);
    });

    return () => {
      huyClient();
      huyApi();
    };
  }, [nguoiDung, queryClient]);

  async function xuLySaoChep() {
    if (!thongTinHienThi) return;
    const noiDung = taoNoiDungGuiAdmin(thongTinHienThi);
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

  const laPhamVi = thongTinHienThi?.loaiTuChoi === 'PHAM_VI_DU_LIEU';
  const tomTat = thongTinHienThi ? taoThanhPhanThongBaoNgan(thongTinHienThi) : null;

  return (
    <AppAlertDialog
      open={Boolean(thongTin)}
      onOpenChange={(open) => {
        if (!open) {
          setThongTin(null);
          setDaSaoChep(false);
        }
      }}
      icon={laPhamVi ? 'warning' : 'error'}
      tieuDe={laPhamVi ? 'Ngoài phạm vi dữ liệu được phép' : 'Chưa có quyền truy cập'}
      moTa={
        tomTat
          ? `${tomTat.cauDayDu}\n${
              laPhamVi
                ? 'Sao chép thông tin để gửi quản trị viên khi cần mở rộng phạm vi.'
                : 'Sao chép thông tin để gửi quản trị viên hỗ trợ cấp quyền.'
            }`
          : undefined
      }
      nhanDong="Đóng"
      hanhDongPhu={
        <AppDialogButton tone="cancel" onClick={() => void xuLySaoChep()}>
          {daSaoChep ? 'Đã sao chép' : 'Sao chép'}
        </AppDialogButton>
      }
    />
  );
}

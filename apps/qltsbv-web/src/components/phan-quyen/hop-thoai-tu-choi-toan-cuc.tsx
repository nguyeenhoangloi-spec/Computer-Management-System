'use client';

import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { NGUOI_DUNG_QUERY_KEY, useNguoiDungHienTai } from '@/hooks/use-nguoi-dung-hien-tai';
import { dangKyLangNgheLoi403 } from '@/lib/api-client';
import {
  dangKySuKienTuChoiQuyen,
  taoThongTinTuChoiTuApiError,
  type ThongTinTuChoiHienThi,
} from '@/lib/phan-quyen';
import { KhongCoQuyenPanel } from './khong-co-quyen-panel';

export function HopThoaiTuChoiToanCuc() {
  const queryClient = useQueryClient();
  const { nguoiDung } = useNguoiDungHienTai();
  const [thongTin, setThongTin] = useState<ThongTinTuChoiHienThi | null>(null);

  useEffect(() => {
    const huyClient = dangKySuKienTuChoiQuyen((info) => {
      setThongTin(info);
    });

    const huyApi = dangKyLangNgheLoi403((err) => {
      // Dong bo lai quyen moi nhat tu server ngay lap tuc khi phat hien 403 (vi du: Admin vua thu hoi quyen)
      void queryClient.invalidateQueries({ queryKey: NGUOI_DUNG_QUERY_KEY });

      if (err.maLoi === 'BUOC_DOI_MAT_KHAU') {
        return;
      }

      const info = taoThongTinTuChoiTuApiError(err, nguoiDung);
      setThongTin(info);
    });

    return () => {
      huyClient();
      huyApi();
    };
  }, [nguoiDung, queryClient]);

  return (
    <Dialog open={Boolean(thongTin)} onOpenChange={(open) => !open && setThongTin(null)}>
      <DialogContent className="max-w-2xl">
        <DialogHeader className="sr-only">
          <DialogTitle>Thông báo giới hạn phân quyền</DialogTitle>
          <DialogDescription>
            Chi tiết mã quyền thiếu và đường dẫn hỗ trợ Quản trị viên mở phân quyền đúng điểm.
          </DialogDescription>
        </DialogHeader>
        {thongTin ? (
          <KhongCoQuyenPanel
            thongTin={thongTin}
            cheDo="hop-thoai"
            onDong={() => setThongTin(null)}
            onDaKiemTraQuyen={() => {
              void queryClient.invalidateQueries();
            }}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

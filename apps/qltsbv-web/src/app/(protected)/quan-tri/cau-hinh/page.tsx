'use client';

import { MA_QUYEN } from '@qltsbv/types';
import { useEffect } from 'react';
import { Settings2 } from '@/components/icons/qltsbv-icons';
import { BaoVeTrang } from '@/components/phan-quyen/bao-ve-quyen';
import { CauHinhPageSkeleton } from '@/components/quan-tri/cau-hinh-skeleton';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-error-state';
import { PageHeader } from '@/components/ui/page-header';
import { TEN_TRANG } from '@/lib/thuat-ngu';
import { useGiaoDienStore } from '@/stores/giao-dien.store';

function CauHinhHeThongChuyenHuongNoiDung() {
  const moCauHinhHeThong = useGiaoDienStore((s) => s.moCauHinhHeThong);

  useEffect(() => {
    moCauHinhHeThong('goc');
  }, [moCauHinhHeThong]);

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <PageHeader title={TEN_TRANG.CAU_HINH} />
      <EmptyState
        minhHoa="trang-thai/cau-hinh"
        tieuDe="Cấu hình hệ thống mở ở ngăn cạnh phải"
        moTa={
          'Toàn bộ tham số hệ thống đã được gom vào ngăn Cấu hình hệ thống đẩy từ cạnh phải.\nBạn có thể mở nhanh bất cứ lúc nào từ biểu tượng bánh răng ở góc trên phải.'
        }
        hanhDong={
          <Button type="button" onClick={() => moCauHinhHeThong('goc')}>
            <Settings2 className="h-4 w-4" aria-hidden="true" />
            Mở Cấu hình hệ thống
          </Button>
        }
      />
    </div>
  );
}

export default function CauHinhHeThongPage() {
  return (
    <BaoVeTrang
      quyenYeuCau={MA_QUYEN.CAU_HINH_QUAN_LY}
      tenChucNang="Quản lý cấu hình hệ thống"
      fallback={<CauHinhPageSkeleton />}
    >
      <CauHinhHeThongChuyenHuongNoiDung />
    </BaoVeTrang>
  );
}

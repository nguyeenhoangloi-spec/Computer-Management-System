'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useRef } from 'react';
import { UserCheck } from '@/components/icons/qltsbv-icons';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-error-state';
import { PageHeader } from '@/components/ui/page-header';
import { useNguoiDungHienTai } from '@/hooks/use-nguoi-dung-hien-tai';
import { timTrangMacDinhChoPhep } from '@/lib/phan-quyen';
import { TEN_TRANG } from '@/lib/thuat-ngu';
import { useGiaoDienStore, type ManCaiDatSidebar } from '@/stores/giao-dien.store';

const ANH_XA_TAB_SANG_MAN: Record<string, ManCaiDatSidebar> = {
  'thong-tin': 'thong-tin',
  quyen: 'quyen',
  'mat-khau': 'mat-khau',
  mfa: 'mfa',
  phien: 'phien',
};

function HoSoChuyenHuongNoiDung() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { nguoiDung } = useNguoiDungHienTai();
  const moCaiDatTaiKhoan = useGiaoDienStore((s) => s.moCaiDatTaiKhoan);
  const daXuLyRef = useRef<string | null>(null);

  const tabParam = searchParams.get('tab');
  const manDich: ManCaiDatSidebar = (tabParam && ANH_XA_TAB_SANG_MAN[tabParam]) || 'goc';
  const trangMacDinh = nguoiDung ? timTrangMacDinhChoPhep(nguoiDung) : null;
  const chiConTrangHoSo = trangMacDinh === '/ho-so';

  useEffect(() => {
    if (!nguoiDung || !trangMacDinh) return;
    const khoa = `${nguoiDung.id}:${manDich}:${trangMacDinh}`;
    if (daXuLyRef.current === khoa) return;
    daXuLyRef.current = khoa;

    moCaiDatTaiKhoan(manDich);
    if (trangMacDinh !== '/ho-so') {
      router.replace(trangMacDinh);
    }
  }, [manDich, moCaiDatTaiKhoan, nguoiDung, router, trangMacDinh]);

  if (!nguoiDung || !chiConTrangHoSo) {
    return <div className="min-h-[40vh]" aria-hidden="true" />;
  }

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <PageHeader title={TEN_TRANG.HO_SO} />
      <EmptyState
        minhHoa="trang-thai/nguoi-dung"
        tieuDe="Hồ sơ cá nhân mở ở ngăn cạnh trái"
        moTa={
          'Toàn bộ thông tin tài khoản, bảo mật và thiết bị đã được chuyển vào ngăn Cài đặt bên trái.\nBạn có thể mở nhanh bất cứ lúc nào từ mục tài khoản ở góc dưới trái.'
        }
        hanhDong={
          <Button type="button" onClick={() => moCaiDatTaiKhoan(manDich)}>
            <UserCheck className="h-4 w-4" aria-hidden="true" />
            Mở Cài đặt tài khoản
          </Button>
        }
      />
    </div>
  );
}

export default function HoSoPage() {
  return (
    <Suspense fallback={<div className="min-h-[40vh]" aria-hidden="true" />}>
      <HoSoChuyenHuongNoiDung />
    </Suspense>
  );
}

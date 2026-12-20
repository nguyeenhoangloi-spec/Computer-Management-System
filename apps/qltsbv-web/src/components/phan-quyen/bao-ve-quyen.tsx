'use client';

import { type MaQuyen } from '@qltsbv/types';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { Lock } from '@/components/icons/qltsbv-icons';
import { Button, type ButtonProps } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/empty-error-state';
import { useNguoiDungHienTai } from '@/hooks/use-nguoi-dung-hien-tai';
import {
  layDuongDanHienTai,
  phatSuKienTuChoiQuyen,
  taoThongTinTuChoiTuClient,
} from '@/lib/phan-quyen';
import { layThongTinQuyenHienThi } from '@/lib/thuat-ngu';
import { cn } from '@/lib/utils';
import { KhongCoQuyenPanel } from './khong-co-quyen-panel';

export function useBaoCaoThieuQuyen() {
  const { nguoiDung } = useNguoiDungHienTai();
  const pathname = usePathname();

  return (
    quyenYeuCau: MaQuyen | string | ReadonlyArray<MaQuyen | string>,
    tenChucNang?: string,
    duongDanTuChon?: string,
  ) => {
    const list = Array.isArray(quyenYeuCau) ? [...quyenYeuCau] : [quyenYeuCau];
    const info = taoThongTinTuChoiTuClient({
      quyenYeuCau: list,
      tenChucNang,
      duongDanTrang: duongDanTuChon ?? layDuongDanHienTai() ?? pathname,
      nguoiDung,
    });
    phatSuKienTuChoiQuyen(info);
  };
}

export function BaoVeTrang({
  quyenYeuCau,
  tenChucNang,
  children,
}: {
  quyenYeuCau: MaQuyen | ReadonlyArray<MaQuyen>;
  tenChucNang?: string;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const { nguoiDung, isLoading, coTatCaQuyen } = useNguoiDungHienTai();
  const list = Array.isArray(quyenYeuCau) ? quyenYeuCau : [quyenYeuCau];

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-9 w-56" />
        <Skeleton className="h-72 w-full" />
      </div>
    );
  }

  if (!coTatCaQuyen(list)) {
    const info = taoThongTinTuChoiTuClient({
      quyenYeuCau: [...list],
      tenChucNang,
      duongDanTrang: layDuongDanHienTai() || pathname,
      nguoiDung,
    });
    return <KhongCoQuyenPanel thongTin={info} cheDo="trang" />;
  }

  return <>{children}</>;
}

export function ChucNangTheoQuyen({
  quyen,
  tenChucNang,
  nhanKhiKhoa,
  kichThuocNutKhoa = 'sm',
  classNameNutKhoa,
  renderKhiKhoa,
  children,
}: {
  quyen: MaQuyen | ReadonlyArray<MaQuyen>;
  tenChucNang: string;
  nhanKhiKhoa?: string;
  kichThuocNutKhoa?: ButtonProps['size'];
  classNameNutKhoa?: string;
  renderKhiKhoa?: (onMoThongBao: () => void) => ReactNode;
  children: ReactNode;
}) {
  const { coTatCaQuyen, laCheDoHienKhoa } = useNguoiDungHienTai();
  const baoCaoThieuQuyen = useBaoCaoThieuQuyen();
  const list = Array.isArray(quyen) ? quyen : [quyen];

  if (coTatCaQuyen(list)) {
    return <>{children}</>;
  }

  if (!laCheDoHienKhoa) {
    return null;
  }

  const moThongBao = () => baoCaoThieuQuyen(list, tenChucNang);

  if (renderKhiKhoa) {
    return <>{renderKhiKhoa(moThongBao)}</>;
  }

  return (
    <Button
      type="button"
      variant="outline"
      size={kichThuocNutKhoa}
      onClick={moThongBao}
      title={`Chức năng bị khóa — cần quyền: ${list.map((m) => layThongTinQuyenHienThi(m).tenQuyen).join(', ')}`}
      aria-label={`${nhanKhiKhoa ?? tenChucNang} (Chưa được cấp quyền)`}
      className={cn(
        'bg-[var(--bg-subtle)] text-[var(--text-primary)] opacity-80 [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-100',
        classNameNutKhoa,
      )}
    >
      <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{nhanKhiKhoa ?? tenChucNang}</span>
    </Button>
  );
}

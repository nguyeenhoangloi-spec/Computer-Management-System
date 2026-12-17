'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { NavIconButton } from '@/components/ui/nav-icon-button';
import {
  dangKyLichSuDieuHuong,
  danhDauHuongDieuHuong,
  layNhanTrangDieuHuong,
  layTrangTruoc,
  type MucLichSuDieuHuong,
} from '@/lib/lich-su-dieu-huong';

export interface BackLinkProps {
  href: string;
  nhan: string;
  className?: string;
  /** Khi bật, tự nhận diện trang nội bộ đứng ngay trước và gọi `router.back()` thay vì cố định `href` */
  quayLaiThongMinh?: boolean;
}

/**
 * Circular double-chevron back control — preserves smart history navigation
 * (`router.back()`) and falls back to `href` when opened directly in a new tab.
 */
export function BackLink({ href, nhan, className, quayLaiThongMinh = false }: BackLinkProps) {
  const router = useRouter();
  const [trangTruoc, setTrangTruoc] = useState<MucLichSuDieuHuong | null>(null);

  useEffect(() => {
    if (!quayLaiThongMinh) return;
    const capNhat = () => setTrangTruoc(layTrangTruoc());
    capNhat();
    return dangKyLichSuDieuHuong(capNhat);
  }, [quayLaiThongMinh]);

  if (quayLaiThongMinh && trangTruoc) {
    const nhanHienThi = layNhanTrangDieuHuong(trangTruoc);
    return (
      <NavIconButton
        huong="lui"
        nhan={nhanHienThi}
        phimTat="Esc"
        onClick={() => {
          danhDauHuongDieuHuong('back');
          router.back();
        }}
        variant="surface"
        size="md"
        tooltipSide="right"
        className={className}
      />
    );
  }

  return (
    <NavIconButton
      huong="lui"
      href={href}
      nhan={nhan}
      phimTat="Esc"
      variant="surface"
      size="md"
      tooltipSide="right"
      className={className}
    />
  );
}

import { ForbiddenException } from '@nestjs/common';
import { laNguoiDungRoot, PHAM_VI_DU_LIEU } from '@qltsbv/types';
import type { Prisma } from '@prisma/client';
import type { NguoiDungXacThuc } from '../decorators/auth.decorators';
import { taoChiTietTuChoiQuyen } from './phan-quyen-effective.helper';

export function taoDieuKienTaiSanTheoPhamVi(user: NguoiDungXacThuc): Prisma.TaiSanWhereInput {
  if (laNguoiDungRoot(user.vaiTro) || user.phamViDuLieu === PHAM_VI_DU_LIEU.TOAN_BENH_VIEN) {
    return {};
  }
  if (user.phamViDuLieu === PHAM_VI_DU_LIEU.THEO_CO_SO) {
    return {
      khoaPhong: {
        coSoId: { in: user.coSoIds },
      },
    };
  }
  return {
    khoaPhongId: { in: user.khoaPhongIds },
  };
}

export function taoDieuKienKhoaPhongTheoPhamVi(user: NguoiDungXacThuc): Prisma.KhoaPhongWhereInput {
  if (laNguoiDungRoot(user.vaiTro) || user.phamViDuLieu === PHAM_VI_DU_LIEU.TOAN_BENH_VIEN) {
    return {};
  }
  if (user.phamViDuLieu === PHAM_VI_DU_LIEU.THEO_CO_SO) {
    return {
      coSoId: { in: user.coSoIds },
    };
  }
  return {
    id: { in: user.khoaPhongIds },
  };
}

export function kiemTraQuyenTruyCapKhoaPhong(
  user: NguoiDungXacThuc,
  khoaPhongId: string,
  coSoId?: string | null,
  doiTuongBiChan?: string,
): void {
  if (laNguoiDungRoot(user.vaiTro) || user.phamViDuLieu === PHAM_VI_DU_LIEU.TOAN_BENH_VIEN) {
    return;
  }
  if (user.phamViDuLieu === PHAM_VI_DU_LIEU.THEO_CO_SO) {
    if (!coSoId || !user.coSoIds.includes(coSoId)) {
      throw new ForbiddenException({
        maLoi: 'NGOAI_PHAM_VI_DU_LIEU',
        thongDiep:
          'Dữ liệu này thuộc cơ sở nằm ngoài phạm vi được cấp phép cho tài khoản của bạn.',
        chiTiet: taoChiTietTuChoiQuyen({
          loaiTuChoi: 'PHAM_VI_DU_LIEU',
          user,
          tenChucNang: 'Truy cập dữ liệu ngoài phạm vi cơ sở',
          doiTuongBiChan: doiTuongBiChan ?? `Cơ sở (${coSoId ?? 'không xác định'})`,
        }),
      });
    }
    return;
  }
  if (!user.khoaPhongIds.includes(khoaPhongId)) {
    throw new ForbiddenException({
      maLoi: 'NGOAI_PHAM_VI_DU_LIEU',
      thongDiep:
        'Dữ liệu này thuộc khoa phòng nằm ngoài phạm vi được cấp phép cho tài khoản của bạn.',
      chiTiet: taoChiTietTuChoiQuyen({
        loaiTuChoi: 'PHAM_VI_DU_LIEU',
        user,
        tenChucNang: 'Truy cập dữ liệu ngoài phạm vi khoa phòng',
        doiTuongBiChan: doiTuongBiChan ?? `Khoa phòng (${khoaPhongId})`,
      }),
    });
  }
}

import { ForbiddenException } from '@nestjs/common';
import { PHAM_VI_DU_LIEU } from '@qltsbv/types';
import type { Prisma } from '@prisma/client';
import type { NguoiDungXacThuc } from '../decorators/auth.decorators';

export function taoDieuKienTaiSanTheoPhamVi(user: NguoiDungXacThuc): Prisma.TaiSanWhereInput {
  if (user.phamViDuLieu === PHAM_VI_DU_LIEU.TOAN_BENH_VIEN) {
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
  if (user.phamViDuLieu === PHAM_VI_DU_LIEU.TOAN_BENH_VIEN) {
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
): void {
  if (user.phamViDuLieu === PHAM_VI_DU_LIEU.TOAN_BENH_VIEN) {
    return;
  }
  if (user.phamViDuLieu === PHAM_VI_DU_LIEU.THEO_CO_SO) {
    if (!coSoId || !user.coSoIds.includes(coSoId)) {
      throw new ForbiddenException('Bạn không có quyền truy cập tài sản thuộc cơ sở này.');
    }
    return;
  }
  if (!user.khoaPhongIds.includes(khoaPhongId)) {
    throw new ForbiddenException('Bạn không có quyền truy cập tài sản thuộc khoa phòng này.');
  }
}

import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  Optional,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { KetQuaNhatKy } from '@prisma/client';
import { laNguoiDungRoot, layThongTinQuyen, type MaQuyen } from '@qltsbv/types';
import { AuditLogService } from '../audit/audit-log.service';
import {
  ALLOW_AUTHENTICATED_ONLY_KEY,
  IS_PUBLIC_KEY,
  REQUIRED_PERMISSIONS_KEY,
  type NguoiDungXacThuc,
} from '../decorators/auth.decorators';
import { taoChiTietTuChoiQuyen } from './phan-quyen-effective.helper';

interface HttpReqLike {
  user?: NguoiDungXacThuc;
  method?: string;
  originalUrl?: string;
  url?: string;
  ip?: string;
  requestId?: string;
}

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    @Optional() private readonly auditLog?: AuditLogService,
  ) {}

  canActivate(context: ExecutionContext): boolean {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    const req = context.switchToHttp().getRequest<HttpReqLike>();
    const user = req.user;
    const duongDanApi = req.originalUrl ?? req.url ?? '';
    const phuongThuc = req.method ?? 'GET';

    if (!user) {
      throw new ForbiddenException({
        maLoi: 'KHONG_CO_QUYEN',
        thongDiep: 'Không xác định được ngữ cảnh quyền truy cập.',
        chiTiet: taoChiTietTuChoiQuyen({
          loaiTuChoi: 'CHUA_CAU_HINH_QUYEN',
          duongDanApi,
          phuongThuc,
        }),
      });
    }

    const allowAuthenticatedOnly = this.reflector.getAllAndOverride<boolean>(
      ALLOW_AUTHENTICATED_ONLY_KEY,
      [context.getHandler(), context.getClass()],
    );

    const requiredPermissions = this.reflector.getAllAndOverride<MaQuyen[]>(
      REQUIRED_PERMISSIONS_KEY,
      [context.getHandler(), context.getClass()],
    );

    // Nguyen tac Deny by Default: route khong khai bao @Public/@AllowAuthenticatedOnly/@RequirePermissions se bi tu choi
    if (!requiredPermissions || requiredPermissions.length === 0) {
      if (allowAuthenticatedOnly) return true;
      const chiTiet = taoChiTietTuChoiQuyen({
        loaiTuChoi: 'CHUA_CAU_HINH_QUYEN',
        user,
        duongDanApi,
        phuongThuc,
      });
      this.ghiNhatKyTuChoi(user, req, chiTiet);
      throw new ForbiddenException({
        maLoi: 'KHONG_CO_QUYEN',
        thongDiep: 'Chức năng chưa được khai báo quyền truy cập (Deny by Default).',
        chiTiet,
      });
    }

    // Tai khoan root la cap cao nhat, luon duoc phep moi quyen he thong
    if (laNguoiDungRoot(user.vaiTro)) {
      return true;
    }

    const missingPermissions = requiredPermissions.filter((perm) => !user.quyen.includes(perm));
    if (missingPermissions.length > 0) {
      const primaryMeta = layThongTinQuyen(missingPermissions[0]!);
      const chiTiet = taoChiTietTuChoiQuyen({
        loaiTuChoi: 'THIEU_QUYEN',
        user,
        quyenYeuCau: requiredPermissions,
        quyenThieu: missingPermissions,
        duongDanApi,
        phuongThuc,
        tenChucNang: primaryMeta.tenQuyen,
      });
      this.ghiNhatKyTuChoi(user, req, chiTiet);
      throw new ForbiddenException({
        maLoi: 'KHONG_CO_QUYEN',
        thongDiep: `Bạn chưa được cấp quyền "${primaryMeta.tenQuyen}" (${primaryMeta.maQuyen}).`,
        chiTiet,
      });
    }

    return true;
  }

  private ghiNhatKyTuChoi(
    user: NguoiDungXacThuc,
    req: HttpReqLike,
    chiTiet: ReturnType<typeof taoChiTietTuChoiQuyen>,
  ): void {
    if (!this.auditLog) return;
    void this.auditLog
      .ghi({
        nguoiThucHienId: user.id,
        tenNguoiThucHien: user.tenDangNhap,
        hanhDong: 'TU_CHOI_TRUY_CAP',
        doiTuong: 'PHAN_QUYEN',
        ketQua: KetQuaNhatKy.TU_CHOI,
        diaChiIp: req.ip ?? null,
        requestId: req.requestId ?? null,
        duLieuSau: {
          loaiTuChoi: chiTiet.loaiTuChoi,
          duongDanApi: chiTiet.duongDanApi,
          phuongThuc: chiTiet.phuongThuc,
          quyenThieu: chiTiet.quyenThieu?.map((q) => q.maQuyen),
        },
      })
      .catch(() => {
        // Khong de loi ghi nhat ky che khuat phan hoi 403
      });
  }
}

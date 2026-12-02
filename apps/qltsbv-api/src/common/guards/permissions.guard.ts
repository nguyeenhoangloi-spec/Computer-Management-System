import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { MaQuyen } from '@qltsbv/types';
import {
  ALLOW_AUTHENTICATED_ONLY_KEY,
  IS_PUBLIC_KEY,
  REQUIRED_PERMISSIONS_KEY,
  type NguoiDungXacThuc,
} from '../decorators/auth.decorators';

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    const req = context.switchToHttp().getRequest<{ user?: NguoiDungXacThuc }>();
    const user = req.user;
    if (!user) {
      throw new ForbiddenException('Không xác định được ngữ cảnh quyền truy cập.');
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
      throw new ForbiddenException('Chức năng chưa được cấp phép quyền truy cập (Deny by Default).');
    }

    const hasAll = requiredPermissions.every((perm) => user.quyen.includes(perm));
    if (!hasAll) {
      throw new ForbiddenException('Bạn không có quyền thực hiện thao tác này.');
    }

    return true;
  }
}

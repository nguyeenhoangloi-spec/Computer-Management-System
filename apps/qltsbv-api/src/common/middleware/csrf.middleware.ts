import { Injectable, NestMiddleware } from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';
import { timingSafeEqual } from 'node:crypto';
import { damBaoRequestId } from './request-context.middleware';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);
const EXEMPT_PATHS = new Set([
  '/api/v1/xac-thuc/dang-nhap',
  '/api/v1/xac-thuc/lam-moi',
]);

@Injectable()
export class CsrfMiddleware implements NestMiddleware {
  use(req: Request & { requestId?: string }, res: Response, next: NextFunction): void {
    const requestId = damBaoRequestId(req, res);
    if (SAFE_METHODS.has(req.method.toUpperCase())) {
      next();
      return;
    }

    const reqPath = req.originalUrl.split('?')[0] ?? req.path;
    if (EXEMPT_PATHS.has(reqPath)) {
      next();
      return;
    }

    const cookieToken = req.cookies?.['qltsbv_csrf'];
    const headerRaw = req.headers['x-csrf-token'];
    const headerToken = Array.isArray(headerRaw) ? headerRaw[0] : headerRaw;

    if (!cookieToken || !headerToken || cookieToken.length !== headerToken.length) {
      res.status(403).json({
        thanhCong: false,
        maLoi: 'CSRF_KHONG_HOP_LE',
        thongDiep: 'Yêu cầu thiếu hoặc sai mã xác thực chống giả mạo CSRF.',
        requestId,
      });
      return;
    }

    const valid = timingSafeEqual(
      Buffer.from(cookieToken, 'utf8'),
      Buffer.from(headerToken, 'utf8'),
    );
    if (!valid) {
      res.status(403).json({
        thanhCong: false,
        maLoi: 'CSRF_KHONG_HOP_LE',
        thongDiep: 'Yêu cầu thiếu hoặc sai mã xác thực chống giả mạo CSRF.',
        requestId,
      });
      return;
    }

    next();
  }
}

import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { map, type Observable } from 'rxjs';
import { damBaoRequestId } from '../middleware/request-context.middleware';

function laEnvelopeChuan(data: unknown): data is Record<string, unknown> {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return false;
  const obj = data as Record<string, unknown>;
  if (typeof obj['thanhCong'] !== 'boolean') return false;
  return 'duLieu' in obj || 'maLoi' in obj;
}

@Injectable()
export class RequestIdInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const http = context.switchToHttp();
    const req = http.getRequest<Request & { requestId?: string }>();
    const res = http.getResponse<Response>();
    const requestId = damBaoRequestId(req, res);

    return next.handle().pipe(
      map((data) => {
        if (laEnvelopeChuan(data)) {
          return 'requestId' in data ? data : { ...data, requestId };
        }
        return {
          thanhCong: true,
          duLieu: data,
          requestId,
        };
      }),
    );
  }
}

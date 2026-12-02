import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import type { Request, Response } from 'express';

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const res = ctx.getResponse<Response>();
    const req = ctx.getRequest<Request & { requestId?: string }>();
    const requestId = req.requestId ?? 'unknown';

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let maLoi = 'LOI_HE_THONG';
    let thongDiep = 'Hệ thống gặp sự cố ngoài dự kiến. Vui lòng thử lại sau.';
    let chiTiet: Record<string, unknown> | undefined;

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const body = exception.getResponse();
      if (typeof body === 'string') {
        thongDiep = body;
      } else if (body && typeof body === 'object') {
        const obj = body as Record<string, unknown>;
        if (typeof obj['maLoi'] === 'string') maLoi = obj['maLoi'];
        if (Array.isArray(obj['message'])) {
          thongDiep = String(obj['message'][0] ?? thongDiep);
          chiTiet = { loiChiTiet: obj['message'] };
        } else if (typeof obj['thongDiep'] === 'string') {
          thongDiep = obj['thongDiep'];
        } else if (typeof obj['message'] === 'string') {
          thongDiep = obj['message'];
        }
        if (obj['chiTiet'] && typeof obj['chiTiet'] === 'object') {
          chiTiet = obj['chiTiet'] as Record<string, unknown>;
        }
      }
      if (maLoi === 'LOI_HE_THONG') {
        maLoi = status === 401 ? 'CHUA_XAC_THUC' : status === 403 ? 'KHONG_CO_QUYEN' : `HTTP_${status}`;
      }
    } else if (exception instanceof Prisma.PrismaClientKnownRequestError) {
      if (exception.code === 'P2002') {
        status = HttpStatus.CONFLICT;
        maLoi = 'DU_LIEU_TRUNG_LAP';
        thongDiep = 'Dữ liệu định danh (mã tài sản, mã máy, email hoặc mã duy nhất) đã tồn tại.';
      } else if (exception.code === 'P2025') {
        status = HttpStatus.NOT_FOUND;
        maLoi = 'KHONG_TIM_THAY';
        thongDiep = 'Không tìm thấy bản ghi dữ liệu được yêu cầu.';
      } else if (exception.code === 'P2003') {
        status = HttpStatus.CONFLICT;
        maLoi = 'RANG_BUOC_DU_LIEU';
        thongDiep = 'Không thể thực hiện do đang có dữ liệu liên kết ràng buộc.';
      }
    } else if (exception instanceof Prisma.PrismaClientInitializationError) {
      status = HttpStatus.SERVICE_UNAVAILABLE;
      maLoi = 'CSDL_MAT_KET_NOI';
      thongDiep = 'Không thể kết nối cơ sở dữ liệu PostgreSQL. Vui lòng kiểm tra dịch vụ CSDL.';
    }

    res.status(status).json({
      thanhCong: false,
      maLoi,
      thongDiep,
      ...(chiTiet ? { chiTiet } : {}),
      requestId,
    });
  }
}

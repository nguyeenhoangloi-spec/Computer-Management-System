import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { ThrottlerException } from '@nestjs/throttler';
import { Prisma } from '@prisma/client';
import type { Request, Response } from 'express';
import { damBaoRequestId } from '../middleware/request-context.middleware';

const PRISMA_LOI_KET_NOI = new Set(['P1000', 'P1001', 'P1002', 'P1008', 'P1017']);

function maLoiMacDinhTheoStatus(status: number): string {
  switch (status) {
    case HttpStatus.BAD_REQUEST:
      return 'DU_LIEU_KHONG_HOP_LE';
    case HttpStatus.UNAUTHORIZED:
      return 'CHUA_XAC_THUC';
    case HttpStatus.FORBIDDEN:
      return 'KHONG_CO_QUYEN';
    case HttpStatus.NOT_FOUND:
      return 'KHONG_TIM_THAY';
    case HttpStatus.CONFLICT:
      return 'XUNG_DOT_DU_LIEU';
    case HttpStatus.PAYLOAD_TOO_LARGE:
      return 'TEP_QUA_LON';
    case HttpStatus.UNSUPPORTED_MEDIA_TYPE:
      return 'DINH_DANG_KHONG_HO_TRO';
    case HttpStatus.UNPROCESSABLE_ENTITY:
      return 'KHONG_THE_XU_LY';
    case HttpStatus.TOO_MANY_REQUESTS:
      return 'QUA_NHIEU_YEU_CAU';
    case HttpStatus.SERVICE_UNAVAILABLE:
      return 'DICH_VU_TAM_NGUNG';
    default:
      return `HTTP_${status}`;
  }
}

function chuanHoaLoiTiengAnhMacDinh(
  status: number,
  maLoiHienTai: string,
  thongDiepRaw: string,
): { maLoi: string; thongDiep: string } {
  let maLoi = maLoiHienTai;
  let thongDiep = thongDiepRaw;

  if (status === HttpStatus.TOO_MANY_REQUESTS || /Too Many Requests/i.test(thongDiep)) {
    maLoi = maLoi === 'LOI_HE_THONG' ? 'QUA_NHIEU_YEU_CAU' : maLoi;
    if (/ThrottlerException|Too Many Requests/i.test(thongDiep)) {
      thongDiep =
        'Bạn đã gửi quá nhiều yêu cầu trong thời gian ngắn. Vui lòng thử lại sau ít phút.';
    }
    return { maLoi, thongDiep };
  }

  if (status === HttpStatus.BAD_REQUEST) {
    if (/uuid is expected/i.test(thongDiep)) {
      return {
        maLoi: 'DINH_DANG_ID_KHONG_HOP_LE',
        thongDiep: 'Mã định danh (UUID) không đúng định dạng.',
      };
    }
    if (
      /Unexpected token|in JSON at position|Expected property name|Unexpected end of JSON|Invalid JSON/i.test(
        thongDiep,
      )
    ) {
      return {
        maLoi: 'JSON_KHONG_HOP_LE',
        thongDiep: 'Dữ liệu JSON gửi lên không đúng cú pháp.',
      };
    }
    if (
      /Unexpected field|Multipart: Boundary not found|Too many files|Too many parts|Field name too long|Field value too long/i.test(
        thongDiep,
      )
    ) {
      return {
        maLoi: 'TEP_TAI_LEN_KHONG_HOP_LE',
        thongDiep:
          'Biểu mẫu tải tệp không đúng định dạng hoặc sai tên trường tệp đính kèm.',
      };
    }
    if (/numeric string is expected|boolean string is expected/i.test(thongDiep)) {
      return {
        maLoi: 'DU_LIEU_KHONG_HOP_LE',
        thongDiep: 'Tham số truy vấn không đúng kiểu dữ liệu.',
      };
    }
  }

  if (
    status === HttpStatus.PAYLOAD_TOO_LARGE ||
    /File too large|request entity too large/i.test(thongDiep)
  ) {
    return {
      maLoi: 'TEP_QUA_LON',
      thongDiep: 'Dung lượng tệp tải lên vượt quá giới hạn cho phép.',
    };
  }

  if (
    status === HttpStatus.NOT_FOUND &&
    /^Cannot\s+(GET|POST|PUT|PATCH|DELETE|HEAD|OPTIONS)\s+/i.test(thongDiep)
  ) {
    return {
      maLoi: 'KHONG_TIM_THAY_ENDPOINT',
      thongDiep: 'Không tìm thấy đường dẫn API được yêu cầu.',
    };
  }

  if (status === HttpStatus.SERVICE_UNAVAILABLE && /^Service Unavailable$/i.test(thongDiep)) {
    return {
      maLoi: maLoi === 'LOI_HE_THONG' ? 'DICH_VU_TAM_NGUNG' : maLoi,
      thongDiep: 'Dịch vụ tạm thời gián đoạn hoặc cơ sở dữ liệu chưa sẵn sàng.',
    };
  }

  if (maLoi === 'LOI_HE_THONG') {
    maLoi = maLoiMacDinhTheoStatus(status);
  }
  return { maLoi, thongDiep };
}

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(GlobalExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const res = ctx.getResponse<Response>();
    const req = ctx.getRequest<Request & { requestId?: string }>();
    const requestId = damBaoRequestId(req, res);

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let maLoi = 'LOI_HE_THONG';
    let thongDiep = 'Hệ thống gặp sự cố ngoài dự kiến. Vui lòng thử lại sau.';
    let chiTiet: Record<string, unknown> | undefined;

    if (exception instanceof ThrottlerException) {
      status = HttpStatus.TOO_MANY_REQUESTS;
      maLoi = 'QUA_NHIEU_YEU_CAU';
      thongDiep =
        'Bạn đã gửi quá nhiều yêu cầu trong thời gian ngắn. Vui lòng thử lại sau ít phút.';
    } else if (exception instanceof HttpException) {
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
      const normalized = chuanHoaLoiTiengAnhMacDinh(status, maLoi, thongDiep);
      maLoi = normalized.maLoi;
      thongDiep = normalized.thongDiep;
    } else if (
      exception instanceof SyntaxError &&
      'status' in exception &&
      (exception as { status?: unknown }).status === 400
    ) {
      status = HttpStatus.BAD_REQUEST;
      maLoi = 'JSON_KHONG_HOP_LE';
      thongDiep = 'Dữ liệu JSON gửi lên không đúng cú pháp.';
    } else if (
      exception &&
      typeof exception === 'object' &&
      (exception as { name?: unknown }).name === 'MulterError'
    ) {
      const code = String((exception as { code?: unknown }).code ?? '');
      if (code === 'LIMIT_FILE_SIZE') {
        status = HttpStatus.PAYLOAD_TOO_LARGE;
        maLoi = 'TEP_QUA_LON';
        thongDiep = 'Dung lượng tệp tải lên vượt quá giới hạn cho phép.';
      } else {
        status = HttpStatus.BAD_REQUEST;
        maLoi = 'TEP_TAI_LEN_KHONG_HOP_LE';
        thongDiep = 'Tệp tải lên không hợp lệ hoặc vượt số lượng cho phép.';
      }
    } else if (exception instanceof Prisma.PrismaClientKnownRequestError) {
      if (PRISMA_LOI_KET_NOI.has(exception.code)) {
        status = HttpStatus.SERVICE_UNAVAILABLE;
        maLoi = 'CSDL_MAT_KET_NOI';
        thongDiep = 'Kết nối cơ sở dữ liệu tạm thời gián đoạn. Vui lòng thử lại sau giây lát.';
      } else if (exception.code === 'P2024') {
        status = HttpStatus.SERVICE_UNAVAILABLE;
        maLoi = 'CSDL_QUA_TAI';
        thongDiep =
          'Hệ thống đang xử lý nhiều truy cập đồng thời. Vui lòng thử lại sau giây lát.';
      } else if (exception.code === 'P2034') {
        status = HttpStatus.CONFLICT;
        maLoi = 'XUNG_DOT_DONG_THOI';
        thongDiep = 'Dữ liệu đang được cập nhật đồng thời bởi phiên khác. Vui lòng thử lại.';
      } else if (exception.code === 'P2002') {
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
      } else if (exception.code === 'P2023') {
        status = HttpStatus.BAD_REQUEST;
        maLoi = 'DU_LIEU_KHONG_HOP_LE';
        thongDiep = 'Mã định danh hoặc tham số truy vấn không đúng định dạng.';
      } else if (exception.code === 'P2000') {
        status = HttpStatus.BAD_REQUEST;
        maLoi = 'DU_LIEU_QUA_DAI';
        thongDiep = 'Dữ liệu nhập vào vượt quá độ dài tối đa cho phép.';
      } else {
        this.logger.error(
          `Loi Prisma chua phan loai [${exception.code}] requestId=${requestId}`,
        );
      }
    } else if (exception instanceof Prisma.PrismaClientValidationError) {
      status = HttpStatus.BAD_REQUEST;
      maLoi = 'DU_LIEU_KHONG_HOP_LE';
      thongDiep = 'Tham số truy vấn hoặc dữ liệu gửi lên không hợp lệ.';
    } else if (exception instanceof Prisma.PrismaClientInitializationError) {
      status = HttpStatus.SERVICE_UNAVAILABLE;
      maLoi = 'CSDL_MAT_KET_NOI';
      thongDiep = 'Không thể kết nối cơ sở dữ liệu PostgreSQL. Vui lòng kiểm tra dịch vụ CSDL.';
    } else if (
      exception instanceof Prisma.PrismaClientUnknownRequestError ||
      exception instanceof Prisma.PrismaClientRustPanicError
    ) {
      status = HttpStatus.SERVICE_UNAVAILABLE;
      maLoi = 'CSDL_TAM_GIAN_DOAN';
      thongDiep = 'Dịch vụ cơ sở dữ liệu tạm thời gián đoạn. Vui lòng thử lại sau giây lát.';
      this.logger.error(`Loi engine Prisma requestId=${requestId}`);
    } else {
      this.logger.error(
        `Loi he thong ngoai du kien requestId=${requestId}: ${
          exception instanceof Error ? exception.message : 'Unknown error'
        }`,
      );
    }

    if (res.headersSent) {
      res.end();
      return;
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

import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  Req,
  Res,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags } from '@nestjs/swagger';
import { MA_QUYEN } from '@qltsbv/types';
import { capNhatThietBiCnttSchema, taoThietBiCnttSchema } from '@qltsbv/validation';
import type { Request, Response } from 'express';
import type { z } from 'zod';
import {
  CurrentUser,
  RequirePermissions,
  type NguoiDungXacThuc,
} from '../../common/decorators/auth.decorators';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe';
import { ThietBiCnttService } from './thiet-bi-cntt.service';

@ApiTags('Thiết bị CNTT')
@Controller('thiet-bi-cntt')
export class ThietBiCnttController {
  constructor(private readonly service: ThietBiCnttService) {}

  @RequirePermissions(MA_QUYEN.THIET_BI_CNTT_XEM)
  @Get()
  danhSach(
    @Query('timKiem') timKiem: string | undefined,
    @Query('nhomThietBi') nhomThietBi: string | undefined,
    @Query('tanSuatSuDung') tanSuatSuDung: string | undefined,
    @Query('tinhTrang') tinhTrang: string | undefined,
  ) {
    return this.service.danhSach({
      timKiem,
      nhomThietBi,
      tanSuatSuDung,
      tinhTrang,
    });
  }

  @RequirePermissions(MA_QUYEN.THIET_BI_CNTT_QUAN_LY)
  @Get('xuat-phieu')
  async xuatPhieu(
    @Query('dinhDang') dinhDang: string | undefined,
    @Query('thang') thangRaw: string | undefined,
    @Query('nam') namRaw: string | undefined,
    @CurrentUser() actor: NguoiDungXacThuc,
    @Req() req: Request & { requestId?: string },
    @Res() res: Response,
  ) {
    const format = dinhDang === 'csv' ? 'csv' : 'xlsx';
    const thang = thangRaw ? Number(thangRaw) : undefined;
    const nam = namRaw ? Number(namRaw) : undefined;

    const { buffer, filename } = await this.service.xuatPhieu(format, thang, nam, actor, {
      ip: req.ip ?? null,
      requestId: req.requestId ?? null,
    });

    if (format === 'csv') {
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    } else {
      res.setHeader(
        'Content-Type',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      );
    }
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(buffer);
  }

  @RequirePermissions(MA_QUYEN.THIET_BI_CNTT_QUAN_LY)
  @Post('nhap-file')
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: 5 * 1024 * 1024 } }))
  nhapFile(
    @UploadedFile() file: Express.Multer.File | undefined,
    @Body('ghiDeTrungTen') ghiDeRaw: string | undefined,
    @CurrentUser() actor: NguoiDungXacThuc,
    @Req() req: Request & { requestId?: string },
  ) {
    if (!file) {
      throw new BadRequestException('Vui lòng chọn tệp Excel (.xlsx) hoặc CSV (.csv).');
    }
    const lower = file.originalname.toLowerCase();
    if (!lower.endsWith('.xlsx') && !lower.endsWith('.csv')) {
      throw new BadRequestException('Chỉ chấp nhận tệp định dạng .xlsx hoặc .csv.');
    }
    return this.service.nhapFile(
      file.buffer,
      file.originalname,
      ghiDeRaw === 'true',
      actor,
      {
        ip: req.ip ?? null,
        requestId: req.requestId ?? null,
      },
    );
  }

  @RequirePermissions(MA_QUYEN.THIET_BI_CNTT_QUAN_LY)
  @Post()
  taoMoi(
    @Body(new ZodValidationPipe(taoThietBiCnttSchema))
    body: z.infer<typeof taoThietBiCnttSchema>,
    @CurrentUser() actor: NguoiDungXacThuc,
    @Req() req: Request & { requestId?: string },
  ) {
    return this.service.taoMoi(body, actor, {
      ip: req.ip ?? null,
      requestId: req.requestId ?? null,
    });
  }

  @RequirePermissions(MA_QUYEN.THIET_BI_CNTT_QUAN_LY)
  @Patch(':id')
  capNhat(
    @Param('id', ParseUUIDPipe) id: string,
    @Body(new ZodValidationPipe(capNhatThietBiCnttSchema))
    body: z.infer<typeof capNhatThietBiCnttSchema>,
    @CurrentUser() actor: NguoiDungXacThuc,
    @Req() req: Request & { requestId?: string },
  ) {
    return this.service.capNhat(id, body, actor, {
      ip: req.ip ?? null,
      requestId: req.requestId ?? null,
    });
  }

  @RequirePermissions(MA_QUYEN.THIET_BI_CNTT_QUAN_LY)
  @Delete(':id')
  xoaMem(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() actor: NguoiDungXacThuc,
    @Req() req: Request & { requestId?: string },
  ) {
    return this.service.xoaMem(id, actor, {
      ip: req.ip ?? null,
      requestId: req.requestId ?? null,
    });
  }
}

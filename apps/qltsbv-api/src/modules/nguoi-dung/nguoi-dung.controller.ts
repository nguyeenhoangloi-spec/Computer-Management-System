import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  Req,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { MA_QUYEN } from '@qltsbv/types';
import { capNhatNguoiDungSchema, taoNguoiDungSchema } from '@qltsbv/validation';
import type { Request } from 'express';
import { z } from 'zod';
import {
  CurrentUser,
  RequirePermissions,
  type NguoiDungXacThuc,
} from '../../common/decorators/auth.decorators';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe';
import { NguoiDungService } from './nguoi-dung.service';

@ApiTags('Người dùng')
@Controller('nguoi-dung')
export class NguoiDungController {
  constructor(private readonly service: NguoiDungService) {}

  @RequirePermissions(MA_QUYEN.NGUOI_DUNG_QUAN_LY)
  @Get()
  danhSach(
    @Query('trang') trang?: string,
    @Query('kichThuocTrang') kichThuocTrang?: string,
    @Query('timKiem') timKiem?: string,
  ) {
    return this.service.danhSach({
      trang: trang ? Number(trang) : undefined,
      kichThuocTrang: kichThuocTrang ? Number(kichThuocTrang) : undefined,
      timKiem,
    });
  }

  @RequirePermissions(MA_QUYEN.NGUOI_DUNG_QUAN_LY)
  @Post()
  taoMoi(
    @Body(new ZodValidationPipe(taoNguoiDungSchema)) body: z.infer<typeof taoNguoiDungSchema>,
    @CurrentUser() actor: NguoiDungXacThuc,
    @Req() req: Request & { requestId?: string },
  ) {
    return this.service.taoMoi(body, actor, {
      ip: req.ip ?? null,
      requestId: req.requestId ?? null,
    });
  }

  @RequirePermissions(MA_QUYEN.NGUOI_DUNG_QUAN_LY)
  @Patch(':id')
  capNhat(
    @Param('id', ParseUUIDPipe) id: string,
    @Body(new ZodValidationPipe(capNhatNguoiDungSchema))
    body: z.infer<typeof capNhatNguoiDungSchema>,
    @CurrentUser() actor: NguoiDungXacThuc,
    @Req() req: Request & { requestId?: string },
  ) {
    return this.service.capNhat(id, body, actor, {
      ip: req.ip ?? null,
      requestId: req.requestId ?? null,
    });
  }
}

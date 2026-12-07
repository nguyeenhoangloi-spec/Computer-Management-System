import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Put,
  Query,
  Req,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { MA_QUYEN } from '@qltsbv/types';
import {
  capNhatNguoiDungSchema,
  capNhatQuyenRiengSchema,
  datLaiMatKhauSchema,
  taoNguoiDungSchema,
} from '@qltsbv/validation';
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
  @Get('tham-chieu')
  thamChieu() {
    return this.service.layDuLieuThamChieu();
  }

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

  @RequirePermissions(MA_QUYEN.NGUOI_DUNG_QUAN_LY)
  @Post(':id/dat-lai-mat-khau')
  datLaiMatKhau(
    @Param('id', ParseUUIDPipe) id: string,
    @Body(new ZodValidationPipe(datLaiMatKhauSchema))
    body: z.infer<typeof datLaiMatKhauSchema>,
    @CurrentUser() actor: NguoiDungXacThuc,
    @Req() req: Request & { requestId?: string },
  ) {
    return this.service.datLaiMatKhau(id, body, actor, {
      ip: req.ip ?? null,
      requestId: req.requestId ?? null,
    });
  }

  @RequirePermissions(MA_QUYEN.VAI_TRO_QUAN_LY)
  @Put(':id/quyen-rieng')
  capNhatQuyenRieng(
    @Param('id', ParseUUIDPipe) id: string,
    @Body(new ZodValidationPipe(capNhatQuyenRiengSchema))
    body: z.infer<typeof capNhatQuyenRiengSchema>,
    @CurrentUser() actor: NguoiDungXacThuc,
    @Req() req: Request & { requestId?: string },
  ) {
    return this.service.capNhatQuyenRieng(id, body, actor, {
      ip: req.ip ?? null,
      requestId: req.requestId ?? null,
    });
  }

  @RequirePermissions(MA_QUYEN.NGUOI_DUNG_QUAN_LY)
  @Post(':id/thu-hoi-phien')
  thuHoiTatCaPhien(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() actor: NguoiDungXacThuc,
    @Req() req: Request & { requestId?: string },
  ) {
    return this.service.thuHoiTatCaPhien(id, actor, {
      ip: req.ip ?? null,
      requestId: req.requestId ?? null,
    });
  }
}

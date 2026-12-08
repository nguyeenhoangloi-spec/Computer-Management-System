import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
  Query,
  Req,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { MA_QUYEN } from '@qltsbv/types';
import {
  capNhatBoTriMaySoDoSchema,
  taoKhoaPhongSchema,
  taoPhongLamViecSchema,
} from '@qltsbv/validation';
import type { Request } from 'express';
import { z } from 'zod';
import {
  CurrentUser,
  RequirePermissions,
  type NguoiDungXacThuc,
} from '../../common/decorators/auth.decorators';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe';
import { KhoaPhongService } from './khoa-phong.service';

@ApiTags('Khoa phòng & Vị trí')
@Controller('khoa-phong')
export class KhoaPhongController {
  constructor(private readonly service: KhoaPhongService) {}

  @RequirePermissions(MA_QUYEN.KHOA_PHONG_XEM)
  @Get()
  danhSach(@CurrentUser() user: NguoiDungXacThuc) {
    return this.service.danhSachKhoaPhong(user);
  }

  @RequirePermissions(MA_QUYEN.KHOA_PHONG_XEM)
  @Get('cay-to-chuc')
  cayToChuc(@CurrentUser() user: NguoiDungXacThuc) {
    return this.service.cayToChuc(user);
  }

  @RequirePermissions(MA_QUYEN.KHOA_PHONG_QUAN_LY)
  @Post()
  taoMoi(
    @Body(new ZodValidationPipe(taoKhoaPhongSchema)) body: z.infer<typeof taoKhoaPhongSchema>,
    @CurrentUser() actor: NguoiDungXacThuc,
    @Req() req: Request & { requestId?: string },
  ) {
    return this.service.taoKhoaPhong(body, actor, {
      ip: req.ip ?? null,
      requestId: req.requestId ?? null,
    });
  }

  @RequirePermissions(MA_QUYEN.KHOA_PHONG_QUAN_LY)
  @Post(':id/phong')
  taoPhongLamViec(
    @Param('id', ParseUUIDPipe) id: string,
    @Body(new ZodValidationPipe(taoPhongLamViecSchema))
    body: z.infer<typeof taoPhongLamViecSchema>,
    @CurrentUser() actor: NguoiDungXacThuc,
    @Req() req: Request & { requestId?: string },
  ) {
    return this.service.taoPhongLamViec(id, body, actor, {
      ip: req.ip ?? null,
      requestId: req.requestId ?? null,
    });
  }

  @RequirePermissions(MA_QUYEN.KHOA_PHONG_XEM)
  @Get(':id/bo-tri-so-do')
  danhSachBoTriSoDo(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: NguoiDungXacThuc,
  ) {
    return this.service.danhSachBoTriSoDoTheoKhoa(id, user);
  }

  @RequirePermissions(MA_QUYEN.MAY_TINH_CAP_NHAT)
  @Put('bo-tri-so-do/:mayTinhId')
  capNhatBoTriSoDoMay(
    @Param('mayTinhId', ParseUUIDPipe) mayTinhId: string,
    @Body(new ZodValidationPipe(capNhatBoTriMaySoDoSchema))
    body: z.infer<typeof capNhatBoTriMaySoDoSchema>,
    @CurrentUser() actor: NguoiDungXacThuc,
    @Req() req: Request & { requestId?: string },
  ) {
    return this.service.capNhatBoTriSoDoMay(mayTinhId, body, actor, {
      ip: req.ip ?? null,
      requestId: req.requestId ?? null,
    });
  }

  @RequirePermissions(MA_QUYEN.MAY_TINH_CAP_NHAT)
  @Delete(':id/bo-tri-so-do')
  datLaiBoTriSoDoPhong(
    @Param('id', ParseUUIDPipe) id: string,
    @Query('khoaPhongKey') khoaPhongKey: string | undefined,
    @CurrentUser() actor: NguoiDungXacThuc,
    @Req() req: Request & { requestId?: string },
  ) {
    return this.service.datLaiBoTriSoDoPhong(id, khoaPhongKey, actor, {
      ip: req.ip ?? null,
      requestId: req.requestId ?? null,
    });
  }

  @RequirePermissions(MA_QUYEN.KHOA_PHONG_QUAN_LY)
  @Delete(':id')
  xoa(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() actor: NguoiDungXacThuc,
    @Req() req: Request & { requestId?: string },
  ) {
    return this.service.xoaKhoaPhong(id, actor, {
      ip: req.ip ?? null,
      requestId: req.requestId ?? null,
    });
  }
}

@ApiTags('Khoa phòng & Vị trí')
@Controller('vi-tri')
export class ViTriController {
  constructor(private readonly service: KhoaPhongService) {}

  @RequirePermissions(MA_QUYEN.KHOA_PHONG_XEM)
  @Get()
  danhSach(@CurrentUser() user: NguoiDungXacThuc) {
    return this.service.danhSachViTri(user);
  }
}

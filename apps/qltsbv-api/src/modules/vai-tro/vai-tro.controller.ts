import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
  Req,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { MA_QUYEN } from '@qltsbv/types';
import { capNhatQuyenVaiTroSchema, taoVaiTroSchema } from '@qltsbv/validation';
import type { Request } from 'express';
import { z } from 'zod';
import {
  CurrentUser,
  RequirePermissions,
  type NguoiDungXacThuc,
} from '../../common/decorators/auth.decorators';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe';
import { VaiTroService } from './vai-tro.service';

@ApiTags('Vai trò & Phân quyền')
@Controller('vai-tro')
export class VaiTroController {
  constructor(private readonly service: VaiTroService) {}

  @RequirePermissions(MA_QUYEN.VAI_TRO_QUAN_LY)
  @Get()
  danhSach() {
    return this.service.danhSachVaiTro();
  }

  @RequirePermissions(MA_QUYEN.VAI_TRO_QUAN_LY)
  @Post()
  taoMoi(
    @Body(new ZodValidationPipe(taoVaiTroSchema)) body: z.infer<typeof taoVaiTroSchema>,
    @CurrentUser() actor: NguoiDungXacThuc,
    @Req() req: Request & { requestId?: string },
  ) {
    return this.service.taoVaiTro(body, actor, {
      ip: req.ip ?? null,
      requestId: req.requestId ?? null,
    });
  }

  @RequirePermissions(MA_QUYEN.VAI_TRO_QUAN_LY)
  @Put(':id/quyen')
  capNhatQuyen(
    @Param('id', ParseUUIDPipe) id: string,
    @Body(new ZodValidationPipe(capNhatQuyenVaiTroSchema))
    body: z.infer<typeof capNhatQuyenVaiTroSchema>,
    @CurrentUser() actor: NguoiDungXacThuc,
    @Req() req: Request & { requestId?: string },
  ) {
    return this.service.capNhatQuyenVaiTro(id, body.quyenIds, actor, {
      ip: req.ip ?? null,
      requestId: req.requestId ?? null,
    });
  }

  @RequirePermissions(MA_QUYEN.VAI_TRO_QUAN_LY)
  @Delete(':id')
  xoa(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() actor: NguoiDungXacThuc,
    @Req() req: Request & { requestId?: string },
  ) {
    return this.service.xoaVaiTro(id, actor, {
      ip: req.ip ?? null,
      requestId: req.requestId ?? null,
    });
  }
}

@ApiTags('Vai trò & Phân quyền')
@Controller('phan-quyen')
export class PhanQuyenController {
  constructor(private readonly service: VaiTroService) {}

  @RequirePermissions(MA_QUYEN.VAI_TRO_QUAN_LY)
  @Get()
  danhSachQuyen() {
    return this.service.danhSachQuyen();
  }
}

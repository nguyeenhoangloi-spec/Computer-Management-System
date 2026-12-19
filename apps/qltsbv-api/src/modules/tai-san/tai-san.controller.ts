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
import { TrangThaiTaiSan } from '@prisma/client';
import { MA_QUYEN } from '@qltsbv/types';
import type { Request } from 'express';
import { z } from 'zod';
import {
  CurrentUser,
  RequirePermissions,
  type NguoiDungXacThuc,
} from '../../common/decorators/auth.decorators';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe';
import { TaiSanService } from './tai-san.service';

const taoNhomSchema = z.object({
  maNhom: z
    .string()
    .trim()
    .min(2)
    .max(40)
    .regex(
      /^[A-Za-z0-9_-]+$/,
      'Mã nhóm tài sản chỉ gồm chữ không dấu, số, dấu gạch ngang và dấu gạch dưới',
    ),
  tenNhom: z.string().trim().min(2).max(120),
  moTa: z.string().trim().max(400).optional(),
  laMayTinh: z.boolean().optional().default(false),
});

const chuyenTrangThaiSchema = z.object({
  trangThai: z.nativeEnum(TrangThaiTaiSan),
  lyDo: z.string().trim().min(2).max(500),
});

const luuTruSchema = z.object({
  lyDo: z.string().trim().min(2).max(500),
});

@ApiTags('Tài sản')
@Controller('tai-san')
export class TaiSanController {
  constructor(private readonly service: TaiSanService) {}

  @RequirePermissions(MA_QUYEN.TAI_SAN_XEM)
  @Get()
  danhSach(
    @Query('trang') trang: string | undefined,
    @Query('kichThuocTrang') kichThuocTrang: string | undefined,
    @Query('timKiem') timKiem: string | undefined,
    @Query('trangThai') trangThai: string | undefined,
    @Query('nhomTaiSanId') nhomTaiSanId: string | undefined,
    @Query('khoaPhongId') khoaPhongId: string | undefined,
    @CurrentUser() user: NguoiDungXacThuc,
  ) {
    return this.service.danhSachTaiSan(
      {
        trang: trang ? Number(trang) : undefined,
        kichThuocTrang: kichThuocTrang ? Number(kichThuocTrang) : undefined,
        timKiem,
        trangThai,
        nhomTaiSanId,
        khoaPhongId,
      },
      user,
    );
  }

  @RequirePermissions(MA_QUYEN.TAI_SAN_XEM)
  @Get('nhom')
  danhSachNhom() {
    return this.service.danhSachNhom();
  }

  @RequirePermissions(MA_QUYEN.TAI_SAN_THEM)
  @Post('nhom')
  taoNhom(
    @Body(new ZodValidationPipe(taoNhomSchema)) body: z.infer<typeof taoNhomSchema>,
    @CurrentUser() actor: NguoiDungXacThuc,
    @Req() req: Request & { requestId?: string },
  ) {
    return this.service.taoNhom(body, actor, {
      ip: req.ip ?? null,
      requestId: req.requestId ?? null,
    });
  }

  @RequirePermissions(MA_QUYEN.TAI_SAN_SUA)
  @Patch(':id/trang-thai')
  chuyenTrangThai(
    @Param('id', ParseUUIDPipe) id: string,
    @Body(new ZodValidationPipe(chuyenTrangThaiSchema))
    body: z.infer<typeof chuyenTrangThaiSchema>,
    @CurrentUser() actor: NguoiDungXacThuc,
    @Req() req: Request & { requestId?: string },
  ) {
    return this.service.chuyenTrangThai(id, body.trangThai, body.lyDo, actor, {
      ip: req.ip ?? null,
      requestId: req.requestId ?? null,
    });
  }

  @RequirePermissions(MA_QUYEN.TAI_SAN_LUU_TRU)
  @Post(':id/luu-tru')
  luuTru(
    @Param('id', ParseUUIDPipe) id: string,
    @Body(new ZodValidationPipe(luuTruSchema)) body: z.infer<typeof luuTruSchema>,
    @CurrentUser() actor: NguoiDungXacThuc,
    @Req() req: Request & { requestId?: string },
  ) {
    return this.service.luuTruMem(id, body.lyDo, actor, {
      ip: req.ip ?? null,
      requestId: req.requestId ?? null,
    });
  }
}

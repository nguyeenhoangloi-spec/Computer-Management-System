import { Body, Controller, Get, Param, Patch, Post, Query, Req } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import {
  MA_QUYEN,
  type CauHinhZabbixTrangThai,
  type GiamSatZabbixTongQuanResponse,
  type ZabbixHostDetailResponse,
  type ZabbixTestConnectionResponse,
} from '@qltsbv/types';
import {
  cauHinhZabbixSchema,
  kiemTraZabbixSchema,
  trangThaiZabbixSchema,
  type CauHinhZabbixInput,
  type KiemTraZabbixInput,
  type TrangThaiZabbixInput,
} from '@qltsbv/validation';
import type { Request } from 'express';
import {
  CurrentUser,
  RequirePermissions,
  type NguoiDungXacThuc,
} from '../../common/decorators/auth.decorators';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe';
import { GiamSatService } from './giam-sat.service';

@ApiTags('Giám sát')
@Controller('giam-sat')
export class GiamSatController {
  constructor(private readonly service: GiamSatService) {}

  @RequirePermissions(MA_QUYEN.TONG_QUAN_XEM)
  @Get('zabbix')
  layTongQuanAlias(@Query('lamMoi') lamMoi?: string): Promise<GiamSatZabbixTongQuanResponse> {
    return this.service.layTongQuanZabbix(lamMoi === '1' || lamMoi === 'true');
  }

  @RequirePermissions(MA_QUYEN.TONG_QUAN_XEM)
  @Get('zabbix/tong-quan')
  layTongQuanZabbix(@Query('lamMoi') lamMoi?: string): Promise<GiamSatZabbixTongQuanResponse> {
    return this.service.layTongQuanZabbix(lamMoi === '1' || lamMoi === 'true');
  }

  @RequirePermissions(MA_QUYEN.TONG_QUAN_XEM)
  @Get('zabbix/host/:hostId')
  layChiTietHost(
    @Param('hostId') hostId: string,
    @Query('range') range?: string,
  ): Promise<ZabbixHostDetailResponse> {
    return this.service.layChiTietHost(hostId, range);
  }

  @RequirePermissions(MA_QUYEN.CAU_HINH_QUAN_LY)
  @Get('zabbix/cau-hinh')
  layCauHinh(): Promise<CauHinhZabbixTrangThai> {
    return this.service.layCauHinhTrangThai();
  }

  @RequirePermissions(MA_QUYEN.CAU_HINH_QUAN_LY)
  @Patch('zabbix/cau-hinh')
  capNhatCauHinh(
    @Body(new ZodValidationPipe(cauHinhZabbixSchema)) body: CauHinhZabbixInput,
    @CurrentUser() actor: NguoiDungXacThuc,
    @Req() req: Request & { requestId?: string },
  ): Promise<CauHinhZabbixTrangThai> {
    return this.service.capNhatCauHinh(body, actor, {
      ip: req.ip ?? null,
      requestId: req.requestId ?? null,
    });
  }

  @RequirePermissions(MA_QUYEN.CAU_HINH_QUAN_LY)
  @Patch('zabbix/trang-thai')
  capNhatTrangThai(
    @Body(new ZodValidationPipe(trangThaiZabbixSchema)) body: TrangThaiZabbixInput,
    @CurrentUser() actor: NguoiDungXacThuc,
    @Req() req: Request & { requestId?: string },
  ): Promise<CauHinhZabbixTrangThai> {
    return this.service.capNhatTrangThai(body.choPhepKetNoi, actor, {
      ip: req.ip ?? null,
      requestId: req.requestId ?? null,
    });
  }

  @RequirePermissions(MA_QUYEN.CAU_HINH_QUAN_LY)
  @Post('zabbix/kiem-tra')
  kiemTraKetNoi(
    @Body(new ZodValidationPipe(kiemTraZabbixSchema)) body: KiemTraZabbixInput,
  ): Promise<ZabbixTestConnectionResponse> {
    return this.service.kiemTraKetNoi(body);
  }
}

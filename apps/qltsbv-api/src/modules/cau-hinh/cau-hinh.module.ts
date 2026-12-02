import {
  Body,
  Controller,
  Get,
  Injectable,
  Module,
  NotFoundException,
  Param,
  Patch,
  Req,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { MA_QUYEN } from '@qltsbv/types';
import { capNhatCauHinhSchema } from '@qltsbv/validation';
import type { Request } from 'express';
import { z } from 'zod';
import { AuditLogService } from '../../common/audit/audit-log.service';
import {
  CurrentUser,
  RequirePermissions,
  type NguoiDungXacThuc,
} from '../../common/decorators/auth.decorators';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe';
import { PrismaService } from '../../common/prisma/prisma.service';

@Injectable()
export class CauHinhService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditLog: AuditLogService,
  ) {}

  danhSach() {
    return this.prisma.cauHinhHeThong.findMany({
      orderBy: [{ nhom: 'asc' }, { khoaCauHinh: 'asc' }],
    });
  }

  async capNhat(
    khoa: string,
    giaTri: string,
    actor: NguoiDungXacThuc,
    context: { ip: string | null; requestId: string | null },
  ) {
    const existing = await this.prisma.cauHinhHeThong.findUnique({
      where: { khoaCauHinh: khoa },
    });
    if (!existing) throw new NotFoundException(`Không tìm thấy cấu hình "${khoa}".`);

    const updated = await this.prisma.cauHinhHeThong.update({
      where: { khoaCauHinh: khoa },
      data: { giaTri },
    });

    await this.auditLog.ghi({
      nguoiThucHienId: actor.id,
      tenNguoiThucHien: actor.tenDangNhap,
      hanhDong: 'CAP_NHAT_CAU_HINH',
      doiTuong: 'CAU_HINH_HE_THONG',
      doiTuongId: existing.id,
      diaChiIp: context.ip,
      requestId: context.requestId,
      duLieuTruoc: { khoa, giaTri: existing.giaTri },
      duLieuSau: { khoa, giaTri },
    });

    return updated;
  }
}

@ApiTags('Cấu hình hệ thống')
@Controller('cau-hinh')
export class CauHinhController {
  constructor(private readonly service: CauHinhService) {}

  @RequirePermissions(MA_QUYEN.CAU_HINH_QUAN_LY)
  @Get()
  danhSach() {
    return this.service.danhSach();
  }

  @RequirePermissions(MA_QUYEN.CAU_HINH_QUAN_LY)
  @Patch(':khoa')
  capNhat(
    @Param('khoa') khoa: string,
    @Body(new ZodValidationPipe(capNhatCauHinhSchema))
    body: z.infer<typeof capNhatCauHinhSchema>,
    @CurrentUser() actor: NguoiDungXacThuc,
    @Req() req: Request & { requestId?: string },
  ) {
    return this.service.capNhat(khoa, body.giaTri, actor, {
      ip: req.ip ?? null,
      requestId: req.requestId ?? null,
    });
  }
}

@Module({
  controllers: [CauHinhController],
  providers: [CauHinhService],
})
export class CauHinhModule {}

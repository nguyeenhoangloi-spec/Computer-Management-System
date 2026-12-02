import { Controller, Get, Injectable, Module, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Prisma } from '@prisma/client';
import { MA_QUYEN } from '@qltsbv/types';
import { RequirePermissions } from '../../common/decorators/auth.decorators';
import { PrismaService } from '../../common/prisma/prisma.service';

@Injectable()
export class NhatKyService {
  constructor(private readonly prisma: PrismaService) {}

  async danhSach(query: {
    trang?: number;
    kichThuocTrang?: number;
    timKiem?: string;
    doiTuong?: string;
  }) {
    const trang = Math.max(1, Number(query.trang ?? 1));
    const kichThuocTrang = Math.min(100, Math.max(1, Number(query.kichThuocTrang ?? 25)));
    const timKiem = query.timKiem?.trim();

    const where: Prisma.NhatKyHoatDongWhereInput = {
      ...(query.doiTuong ? { doiTuong: query.doiTuong } : {}),
      ...(timKiem
        ? {
            OR: [
              { tenNguoiThucHien: { contains: timKiem, mode: 'insensitive' } },
              { hanhDong: { contains: timKiem, mode: 'insensitive' } },
              { requestId: { contains: timKiem, mode: 'insensitive' } },
              { doiTuongId: { contains: timKiem, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const [tongSo, danhSach] = await this.prisma.$transaction([
      this.prisma.nhatKyHoatDong.count({ where }),
      this.prisma.nhatKyHoatDong.findMany({
        where,
        skip: (trang - 1) * kichThuocTrang,
        take: kichThuocTrang,
        orderBy: { ngayTao: 'desc' },
      }),
    ]);

    return {
      danhSach,
      tongSo,
      trang,
      kichThuocTrang,
      tongTrang: Math.max(1, Math.ceil(tongSo / kichThuocTrang)),
    };
  }
}

@ApiTags('Nhật ký hoạt động')
@Controller('nhat-ky')
export class NhatKyController {
  constructor(private readonly service: NhatKyService) {}

  @RequirePermissions(MA_QUYEN.NHAT_KY_XEM)
  @Get()
  danhSach(
    @Query('trang') trang?: string,
    @Query('kichThuocTrang') kichThuocTrang?: string,
    @Query('timKiem') timKiem?: string,
    @Query('doiTuong') doiTuong?: string,
  ) {
    return this.service.danhSach({
      trang: trang ? Number(trang) : undefined,
      kichThuocTrang: kichThuocTrang ? Number(kichThuocTrang) : undefined,
      timKiem,
      doiTuong,
    });
  }
}

@Module({
  controllers: [NhatKyController],
  providers: [NhatKyService],
})
export class NhatKyModule {}

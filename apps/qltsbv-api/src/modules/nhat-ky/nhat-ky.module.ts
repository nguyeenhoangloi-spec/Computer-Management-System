import { Controller, Get, Injectable, Module, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Prisma } from '@prisma/client';
import { MA_QUYEN } from '@qltsbv/types';
import { RequirePermissions } from '../../common/decorators/auth.decorators';
import { PrismaService } from '../../common/prisma/prisma.service';
import {
  chuanHoaChuoiQuery,
  chuanHoaPhanTrang,
} from '../../common/utils/query-sanitizer.util';

@Injectable()
export class NhatKyService {
  constructor(private readonly prisma: PrismaService) {}

  async danhSach(query: {
    trang?: number;
    kichThuocTrang?: number;
    timKiem?: string;
    doiTuong?: string;
  }) {
    const { trang, kichThuocTrang, skip } = chuanHoaPhanTrang(
      query.trang,
      query.kichThuocTrang,
      25,
      100,
    );
    const timKiem = chuanHoaChuoiQuery(query.timKiem, 'timKiem', 200);
    const doiTuong = chuanHoaChuoiQuery(query.doiTuong, 'doiTuong', 80);

    const where: Prisma.NhatKyHoatDongWhereInput = {
      ...(doiTuong ? { doiTuong } : {}),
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
        skip,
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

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
import {
  capNhatHangLoatMayTinhSchema,
  capNhatMayTinhSchema,
  taoMayTinhSchema,
  xoaHangLoatMayTinhSchema,
} from '@qltsbv/validation';
import type { Request, Response } from 'express';
import { z } from 'zod';
import {
  CurrentUser,
  RequirePermissions,
  type NguoiDungXacThuc,
} from '../../common/decorators/auth.decorators';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe';
import { MayTinhExcelService } from './may-tinh-excel.service';
import { MayTinhService } from './may-tinh.service';

@ApiTags('Máy tính')
@Controller('may-tinh')
export class MayTinhController {
  constructor(
    private readonly service: MayTinhService,
    private readonly excelService: MayTinhExcelService,
  ) {}

  @RequirePermissions(MA_QUYEN.MAY_TINH_XEM)
  @Get()
  danhSach(
    @Query('trang') trang: string | undefined,
    @Query('kichThuocTrang') kichThuocTrang: string | undefined,
    @Query('sapXep') sapXep: string | undefined,
    @Query('huongSapXep') huongSapXep: string | undefined,
    @Query('timKiem') timKiem: string | undefined,
    @Query('khoaPhongId') khoaPhongId: string | undefined,
    @Query('khoaPhongIds') khoaPhongIdsRaw: string | undefined,
    @Query('phongLamViecId') phongLamViecId: string | undefined,
    @Query('viTriId') viTriId: string | undefined,
    @Query('trangThai') trangThai: string | undefined,
    @Query('mucDoQuanTrong') mucDoQuanTrong: string | undefined,
    @Query('nhomCpu') nhomCpu: string | undefined,
    @Query('ramMinGb') ramMinGb: string | undefined,
    @Query('ramMaxGb') ramMaxGb: string | undefined,
    @Query('heDieuHanh') heDieuHanh: string | undefined,
    @Query('sapHetBaoHanh') sapHetBaoHanh: string | undefined,
    @Query('canNangCap') canNangCap: string | undefined,
    @Query('chuaKiemKe') chuaKiemKe: string | undefined,
    @CurrentUser() user: NguoiDungXacThuc,
  ) {
    const khoaPhongIds = khoaPhongIdsRaw
      ? khoaPhongIdsRaw
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
      : undefined;

    return this.service.danhSach(
      {
        trang: trang ? Number(trang) : undefined,
        kichThuocTrang: kichThuocTrang ? Number(kichThuocTrang) : undefined,
        sapXep,
        huongSapXep: huongSapXep === 'desc' ? 'desc' : 'asc',
        timKiem,
        khoaPhongId,
        khoaPhongIds,
        phongLamViecId,
        viTriId,
        trangThai,
        mucDoQuanTrong,
        nhomCpu,
        ramMinGb: ramMinGb ? Number(ramMinGb) : undefined,
        ramMaxGb: ramMaxGb ? Number(ramMaxGb) : undefined,
        heDieuHanh,
        sapHetBaoHanh: sapHetBaoHanh === 'true',
        canNangCap: canNangCap === 'true',
        chuaKiemKe: chuaKiemKe === 'true',
      },
      user,
    );
  }

  @RequirePermissions(MA_QUYEN.TAI_SAN_NHAP_DU_LIEU)
  @Get('nhap-excel/mau')
  async taiFileMau(@Res() res: Response) {
    const buffer = await this.excelService.taoFileMau();
    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    );
    res.setHeader('Content-Disposition', 'attachment; filename="mau-nhap-may-tinh-qltsbv.xlsx"');
    res.send(buffer);
  }

  @RequirePermissions(MA_QUYEN.TAI_SAN_NHAP_DU_LIEU)
  @Post('nhap-excel/kiem-tra')
  @UseInterceptors(
    FileInterceptor('file', { limits: { fileSize: 10 * 1024 * 1024 } }),
  )
  kiemTraNhapExcel(
    @UploadedFile() file: Express.Multer.File | undefined,
    @CurrentUser() user: NguoiDungXacThuc,
  ) {
    if (!file) {
      throw new BadRequestException('Vui lòng chọn tệp Excel (.xlsx) để kiểm tra.');
    }
    if (!file.originalname.toLowerCase().endsWith('.xlsx')) {
      throw new BadRequestException('Chỉ chấp nhận tệp định dạng .xlsx.');
    }
    return this.excelService.kiemTraNhapExcel(file.buffer, user);
  }

  @RequirePermissions(MA_QUYEN.TAI_SAN_NHAP_DU_LIEU)
  @Post('nhap-excel/thuc-hien')
  @UseInterceptors(
    FileInterceptor('file', { limits: { fileSize: 10 * 1024 * 1024 } }),
  )
  thucHienNhapExcel(
    @UploadedFile() file: Express.Multer.File | undefined,
    @Body('ghiDeTrungLap') ghiDeTrungLapRaw: string | undefined,
    @CurrentUser() user: NguoiDungXacThuc,
    @Req() req: Request & { requestId?: string },
  ) {
    if (!file) {
      throw new BadRequestException('Vui lòng chọn tệp Excel (.xlsx) để nhập dữ liệu.');
    }
    if (!file.originalname.toLowerCase().endsWith('.xlsx')) {
      throw new BadRequestException('Chỉ chấp nhận tệp định dạng .xlsx.');
    }
    const ghiDe = ghiDeTrungLapRaw === 'true';
    return this.excelService.thucHienNhapExcel(file.buffer, ghiDe, user, {
      ip: req.ip ?? null,
      requestId: req.requestId ?? null,
    });
  }

  @RequirePermissions(MA_QUYEN.TAI_SAN_XUAT_DU_LIEU)
  @Get('xuat')
  async xuatDuLieu(
    @Query('dinhDang') dinhDang: string | undefined,
    @Query('khoaPhongId') khoaPhongId: string | undefined,
    @Query('khoaPhongIds') khoaPhongIdsRaw: string | undefined,
    @Query('trangThai') trangThai: string | undefined,
    @CurrentUser() user: NguoiDungXacThuc,
    @Req() req: Request & { requestId?: string },
    @Res() res: Response,
  ) {
    const format = dinhDang === 'csv' ? 'csv' : 'xlsx';
    const khoaPhongIds = khoaPhongIdsRaw
      ? khoaPhongIdsRaw
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
      : undefined;
    const buffer = await this.excelService.xuatDuLieu(
      format,
      { khoaPhongId, khoaPhongIds, trangThai },
      user,
      { ip: req.ip ?? null, requestId: req.requestId ?? null },
    );

    if (format === 'csv') {
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment; filename="danh-sach-may-tinh-qltsbv.csv"');
    } else {
      res.setHeader(
        'Content-Type',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      );
      res.setHeader(
        'Content-Disposition',
        'attachment; filename="danh-sach-may-tinh-qltsbv.xlsx"',
      );
    }
    res.send(buffer);
  }

  @RequirePermissions(MA_QUYEN.MAY_TINH_CAP_NHAT)
  @Patch('cap-nhat-hang-loat')
  capNhatHangLoat(
    @Body(new ZodValidationPipe(capNhatHangLoatMayTinhSchema))
    body: z.infer<typeof capNhatHangLoatMayTinhSchema>,
    @CurrentUser() actor: NguoiDungXacThuc,
    @Req() req: Request & { requestId?: string },
  ) {
    return this.service.capNhatHangLoat(body, actor, {
      ip: req.ip ?? null,
      requestId: req.requestId ?? null,
    });
  }

  @RequirePermissions(MA_QUYEN.TAI_SAN_LUU_TRU)
  @Post('xoa-hang-loat')
  xoaHangLoat(
    @Body(new ZodValidationPipe(xoaHangLoatMayTinhSchema))
    body: z.infer<typeof xoaHangLoatMayTinhSchema>,
    @CurrentUser() actor: NguoiDungXacThuc,
    @Req() req: Request & { requestId?: string },
  ) {
    return this.service.xoaHangLoat(body, actor, {
      ip: req.ip ?? null,
      requestId: req.requestId ?? null,
    });
  }

  @RequirePermissions(MA_QUYEN.MAY_TINH_XEM)
  @Get(':id')
  chiTiet(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: NguoiDungXacThuc,
  ) {
    return this.service.chiTiet(id, user);
  }

  @RequirePermissions(MA_QUYEN.TAI_SAN_THEM)
  @Post()
  taoMoi(
    @Body(new ZodValidationPipe(taoMayTinhSchema)) body: z.infer<typeof taoMayTinhSchema>,
    @CurrentUser() actor: NguoiDungXacThuc,
    @Req() req: Request & { requestId?: string },
  ) {
    return this.service.taoMoi(body, actor, {
      ip: req.ip ?? null,
      requestId: req.requestId ?? null,
    });
  }

  @RequirePermissions(MA_QUYEN.MAY_TINH_CAP_NHAT)
  @Patch(':id')
  capNhat(
    @Param('id', ParseUUIDPipe) id: string,
    @Body(new ZodValidationPipe(capNhatMayTinhSchema))
    body: z.infer<typeof capNhatMayTinhSchema>,
    @CurrentUser() actor: NguoiDungXacThuc,
    @Req() req: Request & { requestId?: string },
  ) {
    return this.service.capNhat(id, body, actor, {
      ip: req.ip ?? null,
      requestId: req.requestId ?? null,
    });
  }

  @RequirePermissions(MA_QUYEN.TAI_SAN_LUU_TRU)
  @Delete(':id')
  xoaMem(
    @Param('id', ParseUUIDPipe) id: string,
    @Query('lyDo') lyDo: string | undefined,
    @CurrentUser() actor: NguoiDungXacThuc,
    @Req() req: Request & { requestId?: string },
  ) {
    return this.service.xoaMem(id, lyDo?.trim() || 'Xóa từ giao diện quản lý', actor, {
      ip: req.ip ?? null,
      requestId: req.requestId ?? null,
    });
  }
}

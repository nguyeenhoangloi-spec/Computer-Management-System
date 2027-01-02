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
  capNhatPhieuMuonThietBiCnttSchema,
  capNhatThietBiCnttSchema,
  taoPhieuMuonThietBiCnttSchema,
  taoThietBiCnttSchema,
  traThietBiCnttSchema,
} from '@qltsbv/validation';
import type { Request, Response } from 'express';
import type { z } from 'zod';
import {
  CurrentUser,
  RequirePermissions,
  type NguoiDungXacThuc,
} from '../../common/decorators/auth.decorators';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe';
import { chuanHoaSoNguyenTuyChon } from '../../common/utils/query-sanitizer.util';
import {
  CSV_MIME_TYPE,
  EXCEL_MIME_TYPE,
  taoContentDisposition,
} from '../../common/utils/spreadsheet.util';
import { ThietBiCnttService } from './thiet-bi-cntt.service';

@ApiTags('Thiết bị CNTT')
@Controller('thiet-bi-cntt')
export class ThietBiCnttController {
  constructor(private readonly service: ThietBiCnttService) {}

  @RequirePermissions(MA_QUYEN.THIET_BI_CNTT_XEM)
  @Get()
  danhSach(
    @Query('timKiem') timKiem: string | undefined,
    @Query('nhomThietBi') nhomThietBi: string | undefined,
    @Query('tanSuatSuDung') tanSuatSuDung: string | undefined,
    @Query('tinhTrang') tinhTrang: string | undefined,
  ) {
    return this.service.danhSach({
      timKiem,
      nhomThietBi,
      tanSuatSuDung,
      tinhTrang,
    });
  }

  @RequirePermissions(MA_QUYEN.THIET_BI_CNTT_QUAN_LY)
  @Get('mau-nhap')
  async taiMauNhap(@Res() res: Response) {
    const buffer = await this.service.taoFileMauNhap();
    res.setHeader('Content-Type', EXCEL_MIME_TYPE);
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader(
      'Content-Disposition',
      taoContentDisposition('mau-nhap-thiet-bi-cntt-qltsbv.xlsx'),
    );
    res.send(buffer);
  }

  @RequirePermissions(MA_QUYEN.THIET_BI_CNTT_QUAN_LY)
  @Get('xuat-phieu')
  async xuatPhieu(
    @Query('dinhDang') dinhDangRaw: string | undefined,
    @Query('thang') thangRaw: string | undefined,
    @Query('nam') namRaw: string | undefined,
    @CurrentUser() actor: NguoiDungXacThuc,
    @Req() req: Request & { requestId?: string },
    @Res() res: Response,
  ) {
    const dinhDangNorm = (dinhDangRaw ?? 'xlsx').trim().toLowerCase();
    if (dinhDangNorm !== 'xlsx' && dinhDangNorm !== 'csv') {
      throw new BadRequestException({
        maLoi: 'DU_LIEU_KHONG_HOP_LE',
        thongDiep: 'Định dạng xuất phiếu chỉ hỗ trợ "xlsx" hoặc "csv".',
      });
    }
    const format: 'xlsx' | 'csv' = dinhDangNorm;
    const thang =
      thangRaw !== undefined && thangRaw.trim() !== ''
        ? chuanHoaSoNguyenTuyChon(Number(thangRaw), 'thang', 1, 12)
        : undefined;
    const nam =
      namRaw !== undefined && namRaw.trim() !== ''
        ? chuanHoaSoNguyenTuyChon(Number(namRaw), 'nam', 2020, 2100)
        : undefined;

    const { buffer, filename } = await this.service.xuatPhieu(format, thang, nam, actor, {
      ip: req.ip ?? null,
      requestId: req.requestId ?? null,
    });

    res.setHeader('Content-Type', format === 'csv' ? CSV_MIME_TYPE : EXCEL_MIME_TYPE);
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Content-Disposition', taoContentDisposition(filename));
    res.send(buffer);
  }

  @RequirePermissions(MA_QUYEN.THIET_BI_CNTT_QUAN_LY)
  @Post('nhap-file')
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: 5 * 1024 * 1024 } }))
  nhapFile(
    @UploadedFile() file: Express.Multer.File | undefined,
    @Body('ghiDeTrungTen') ghiDeRaw: string | undefined,
    @CurrentUser() actor: NguoiDungXacThuc,
    @Req() req: Request & { requestId?: string },
  ) {
    if (!file || !file.buffer || file.buffer.length === 0) {
      throw new BadRequestException(
        'Vui lòng chọn tệp Excel (.xlsx) hoặc CSV (.csv) có dữ liệu để nhập.',
      );
    }
    const lower = file.originalname.toLowerCase();
    if (!lower.endsWith('.xlsx') && !lower.endsWith('.csv')) {
      throw new BadRequestException('Chỉ chấp nhận tệp định dạng .xlsx hoặc .csv.');
    }
    return this.service.nhapFile(
      file.buffer,
      file.originalname,
      ghiDeRaw === 'true',
      actor,
      {
        ip: req.ip ?? null,
        requestId: req.requestId ?? null,
      },
    );
  }

  @RequirePermissions(MA_QUYEN.THIET_BI_CNTT_XEM)
  @Get('cho-muon')
  danhSachPhieuMuon(
    @Query('timKiem') timKiem: string | undefined,
    @Query('trangThai') trangThai: string | undefined,
    @Query('thietBiId') thietBiId: string | undefined,
    @Query('khoaPhongId') khoaPhongId: string | undefined,
    @Query('loaiHan') loaiHan: string | undefined,
  ) {
    return this.service.danhSachPhieuMuon({
      timKiem,
      trangThai,
      thietBiId,
      khoaPhongId,
      loaiHan,
    });
  }

  @RequirePermissions(MA_QUYEN.THIET_BI_CNTT_QUAN_LY)
  @Post('cho-muon')
  taoPhieuMuon(
    @Body(new ZodValidationPipe(taoPhieuMuonThietBiCnttSchema))
    body: z.infer<typeof taoPhieuMuonThietBiCnttSchema>,
    @CurrentUser() actor: NguoiDungXacThuc,
    @Req() req: Request & { requestId?: string },
  ) {
    return this.service.taoPhieuMuon(body, actor, {
      ip: req.ip ?? null,
      requestId: req.requestId ?? null,
    });
  }

  @RequirePermissions(MA_QUYEN.THIET_BI_CNTT_QUAN_LY)
  @Patch('cho-muon/:id')
  capNhatPhieuMuon(
    @Param('id', ParseUUIDPipe) id: string,
    @Body(new ZodValidationPipe(capNhatPhieuMuonThietBiCnttSchema))
    body: z.infer<typeof capNhatPhieuMuonThietBiCnttSchema>,
    @CurrentUser() actor: NguoiDungXacThuc,
    @Req() req: Request & { requestId?: string },
  ) {
    return this.service.capNhatPhieuMuon(id, body, actor, {
      ip: req.ip ?? null,
      requestId: req.requestId ?? null,
    });
  }

  @RequirePermissions(MA_QUYEN.THIET_BI_CNTT_QUAN_LY)
  @Post('cho-muon/:id/tra')
  traThietBi(
    @Param('id', ParseUUIDPipe) id: string,
    @Body(new ZodValidationPipe(traThietBiCnttSchema))
    body: z.infer<typeof traThietBiCnttSchema>,
    @CurrentUser() actor: NguoiDungXacThuc,
    @Req() req: Request & { requestId?: string },
  ) {
    return this.service.traThietBi(id, body, actor, {
      ip: req.ip ?? null,
      requestId: req.requestId ?? null,
    });
  }

  @RequirePermissions(MA_QUYEN.THIET_BI_CNTT_QUAN_LY)
  @Delete('cho-muon/:id')
  xoaPhieuMuon(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() actor: NguoiDungXacThuc,
    @Req() req: Request & { requestId?: string },
  ) {
    return this.service.xoaPhieuMuon(id, actor, {
      ip: req.ip ?? null,
      requestId: req.requestId ?? null,
    });
  }

  @RequirePermissions(MA_QUYEN.THIET_BI_CNTT_QUAN_LY)
  @Post()
  taoMoi(
    @Body(new ZodValidationPipe(taoThietBiCnttSchema))
    body: z.infer<typeof taoThietBiCnttSchema>,
    @CurrentUser() actor: NguoiDungXacThuc,
    @Req() req: Request & { requestId?: string },
  ) {
    return this.service.taoMoi(body, actor, {
      ip: req.ip ?? null,
      requestId: req.requestId ?? null,
    });
  }

  @RequirePermissions(MA_QUYEN.THIET_BI_CNTT_QUAN_LY)
  @Patch(':id')
  capNhat(
    @Param('id', ParseUUIDPipe) id: string,
    @Body(new ZodValidationPipe(capNhatThietBiCnttSchema))
    body: z.infer<typeof capNhatThietBiCnttSchema>,
    @CurrentUser() actor: NguoiDungXacThuc,
    @Req() req: Request & { requestId?: string },
  ) {
    return this.service.capNhat(id, body, actor, {
      ip: req.ip ?? null,
      requestId: req.requestId ?? null,
    });
  }

  @RequirePermissions(MA_QUYEN.THIET_BI_CNTT_QUAN_LY)
  @Delete(':id')
  xoaMem(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() actor: NguoiDungXacThuc,
    @Req() req: Request & { requestId?: string },
  ) {
    return this.service.xoaMem(id, actor, {
      ip: req.ip ?? null,
      requestId: req.requestId ?? null,
    });
  }
}

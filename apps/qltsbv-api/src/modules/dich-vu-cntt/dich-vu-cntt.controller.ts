import {
  Body,
  Controller,
  Delete,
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
import {
  MA_QUYEN,
  type BanGhiGuiGmailDto,
  type CauHinhNhacHanDto,
  type DichVuCnttTongHopDto,
  type DichVuHeThongDto,
  type DinhNghiaDichVuDto,
  type HopDongDichVuDto,
  type KetQuaGuiNhacGmailDto,
  type KetQuaKiemTraSmtpDto,
  type NhanVienDichVuDto,
  type TrangThaiSmtpDto,
} from '@qltsbv/types';
import {
  capNhatCauHinhNhacHanSchema,
  capNhatDanhMucDichVuSchema,
  capNhatDichVuHeThongSchema,
  capNhatHopDongDichVuSchema,
  capNhatNhanVienDichVuSchema,
  capNhatSmtpSchema,
  capNhatThuHoiDichVuSchema,
  danhDauNghiViecSchema,
  doiTrangThaiDanhMucSchema,
  giaHanDichVuSchema,
  guiNhacGmailSchema,
  kiemTraSmtpSchema,
  luuDichVuNhanVienSchema,
  taoDanhMucDichVuSchema,
  taoDichVuHeThongSchema,
  taoHopDongDichVuSchema,
  taoNhanVienDichVuSchema,
  type CapNhatCauHinhNhacHanInput,
  type CapNhatDanhMucDichVuInput,
  type CapNhatDichVuHeThongInput,
  type CapNhatHopDongDichVuInput,
  type CapNhatNhanVienDichVuInput,
  type CapNhatSmtpInput,
  type CapNhatThuHoiDichVuInput,
  type DanhDauNghiViecInput,
  type DoiTrangThaiDanhMucInput,
  type GiaHanDichVuInput,
  type GuiNhacGmailInput,
  type KiemTraSmtpInput,
  type LuuDichVuNhanVienInput,
  type TaoDanhMucDichVuInput,
  type TaoDichVuHeThongInput,
  type TaoHopDongDichVuInput,
  type TaoNhanVienDichVuInput,
} from '@qltsbv/validation';
import type { Request } from 'express';
import {
  CurrentUser,
  RequirePermissions,
  type NguoiDungXacThuc,
} from '../../common/decorators/auth.decorators';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe';
import { DichVuCnttService } from './dich-vu-cntt.service';

@ApiTags('Dịch vụ CNTT')
@Controller('dich-vu-cntt')
export class DichVuCnttController {
  constructor(private readonly service: DichVuCnttService) {}

  private auditCtx(req: Request & { requestId?: string }) {
    return {
      ip: req.ip ?? null,
      requestId: req.requestId ?? null,
    };
  }

  // --- Bootstrap tong hop ---

  @RequirePermissions(MA_QUYEN.DICH_VU_CNTT_XEM)
  @Get('tong-hop')
  layTongHop(@CurrentUser() user: NguoiDungXacThuc): Promise<DichVuCnttTongHopDto> {
    return this.service.layTongHop(user);
  }

  // --- 1. Danh muc dich vu dong ---

  @RequirePermissions(MA_QUYEN.DICH_VU_CNTT_XEM)
  @Get('danh-muc')
  danhSachDanhMuc(): Promise<DinhNghiaDichVuDto[]> {
    return this.service.danhSachDanhMuc();
  }

  @RequirePermissions(MA_QUYEN.DICH_VU_CNTT_QUAN_LY)
  @Post('danh-muc')
  taoDanhMuc(
    @Body(new ZodValidationPipe(taoDanhMucDichVuSchema)) body: TaoDanhMucDichVuInput,
    @CurrentUser() actor: NguoiDungXacThuc,
    @Req() req: Request & { requestId?: string },
  ): Promise<DinhNghiaDichVuDto> {
    return this.service.taoDanhMuc(body, actor, this.auditCtx(req));
  }

  @RequirePermissions(MA_QUYEN.DICH_VU_CNTT_QUAN_LY)
  @Patch('danh-muc/:id')
  capNhatDanhMuc(
    @Param('id', ParseUUIDPipe) id: string,
    @Body(new ZodValidationPipe(capNhatDanhMucDichVuSchema)) body: CapNhatDanhMucDichVuInput,
    @CurrentUser() actor: NguoiDungXacThuc,
    @Req() req: Request & { requestId?: string },
  ): Promise<DinhNghiaDichVuDto> {
    return this.service.capNhatDanhMuc(id, body, actor, this.auditCtx(req));
  }

  @RequirePermissions(MA_QUYEN.DICH_VU_CNTT_QUAN_LY)
  @Patch('danh-muc/:id/trang-thai')
  doiTrangThaiDanhMuc(
    @Param('id', ParseUUIDPipe) id: string,
    @Body(new ZodValidationPipe(doiTrangThaiDanhMucSchema)) body: DoiTrangThaiDanhMucInput,
    @CurrentUser() actor: NguoiDungXacThuc,
    @Req() req: Request & { requestId?: string },
  ): Promise<DinhNghiaDichVuDto> {
    return this.service.doiTrangThaiDanhMuc(id, body.dangSuDung, actor, this.auditCtx(req));
  }

  @RequirePermissions(MA_QUYEN.DICH_VU_CNTT_QUAN_LY)
  @Delete('danh-muc/:id')
  xoaDanhMuc(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() actor: NguoiDungXacThuc,
    @Req() req: Request & { requestId?: string },
  ): Promise<{ id: string }> {
    return this.service.xoaDanhMuc(id, actor, this.auditCtx(req));
  }

  // --- 2. Hop dong dich vu ---

  @RequirePermissions(MA_QUYEN.DICH_VU_CNTT_XEM)
  @Get('hop-dong')
  danhSachHopDong(): Promise<HopDongDichVuDto[]> {
    return this.service.danhSachHopDong();
  }

  @RequirePermissions(MA_QUYEN.DICH_VU_CNTT_QUAN_LY)
  @Post('hop-dong')
  taoHopDong(
    @Body(new ZodValidationPipe(taoHopDongDichVuSchema)) body: TaoHopDongDichVuInput,
    @CurrentUser() actor: NguoiDungXacThuc,
    @Req() req: Request & { requestId?: string },
  ): Promise<HopDongDichVuDto> {
    return this.service.taoHopDong(body, actor, this.auditCtx(req));
  }

  @RequirePermissions(MA_QUYEN.DICH_VU_CNTT_QUAN_LY)
  @Patch('hop-dong/:id')
  capNhatHopDong(
    @Param('id', ParseUUIDPipe) id: string,
    @Body(new ZodValidationPipe(capNhatHopDongDichVuSchema)) body: CapNhatHopDongDichVuInput,
    @CurrentUser() actor: NguoiDungXacThuc,
    @Req() req: Request & { requestId?: string },
  ): Promise<HopDongDichVuDto> {
    return this.service.capNhatHopDong(id, body, actor, this.auditCtx(req));
  }

  @RequirePermissions(MA_QUYEN.DICH_VU_CNTT_QUAN_LY)
  @Delete('hop-dong/:id')
  xoaHopDong(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() actor: NguoiDungXacThuc,
    @Req() req: Request & { requestId?: string },
  ): Promise<{ id: string }> {
    return this.service.xoaHopDong(id, actor, this.auditCtx(req));
  }

  // --- 3. Nhan vien benh vien & dich vu nhan vien ---

  @RequirePermissions(MA_QUYEN.DICH_VU_CNTT_XEM)
  @Get('nhan-vien')
  danhSachNhanVien(@CurrentUser() user: NguoiDungXacThuc): Promise<NhanVienDichVuDto[]> {
    return this.service.danhSachNhanVien(user);
  }

  @RequirePermissions(MA_QUYEN.DICH_VU_CNTT_XEM)
  @Get('nhan-vien/tra-cuu-cccd/:cccd')
  traCuuCccd(
    @Param('cccd') cccd: string,
    @CurrentUser() user: NguoiDungXacThuc,
  ): Promise<NhanVienDichVuDto | null> {
    return this.service.traCuuCccd(cccd, user);
  }

  @RequirePermissions(MA_QUYEN.DICH_VU_CNTT_QUAN_LY)
  @Post('nhan-vien')
  taoNhanVien(
    @Body(new ZodValidationPipe(taoNhanVienDichVuSchema)) body: TaoNhanVienDichVuInput,
    @CurrentUser() actor: NguoiDungXacThuc,
    @Req() req: Request & { requestId?: string },
  ): Promise<NhanVienDichVuDto> {
    return this.service.taoNhanVien(body, actor, this.auditCtx(req));
  }

  @RequirePermissions(MA_QUYEN.DICH_VU_CNTT_QUAN_LY)
  @Patch('nhan-vien/:id')
  capNhatNhanVien(
    @Param('id', ParseUUIDPipe) id: string,
    @Body(new ZodValidationPipe(capNhatNhanVienDichVuSchema)) body: CapNhatNhanVienDichVuInput,
    @CurrentUser() actor: NguoiDungXacThuc,
    @Req() req: Request & { requestId?: string },
  ): Promise<NhanVienDichVuDto> {
    return this.service.capNhatNhanVien(id, body, actor, this.auditCtx(req));
  }

  @RequirePermissions(MA_QUYEN.DICH_VU_CNTT_QUAN_LY)
  @Delete('nhan-vien/:id')
  xoaNhanVien(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() actor: NguoiDungXacThuc,
    @Req() req: Request & { requestId?: string },
  ): Promise<{ id: string }> {
    return this.service.xoaNhanVien(id, actor, this.auditCtx(req));
  }

  @RequirePermissions(MA_QUYEN.DICH_VU_CNTT_QUAN_LY)
  @Put('nhan-vien/:id/dich-vu/:danhMucId')
  luuDichVuNhanVien(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('danhMucId', ParseUUIDPipe) danhMucId: string,
    @Body(new ZodValidationPipe(luuDichVuNhanVienSchema)) body: LuuDichVuNhanVienInput,
    @CurrentUser() actor: NguoiDungXacThuc,
    @Req() req: Request & { requestId?: string },
  ): Promise<NhanVienDichVuDto> {
    return this.service.luuDichVuNhanVien(id, danhMucId, body, actor, this.auditCtx(req));
  }

  @RequirePermissions(MA_QUYEN.DICH_VU_CNTT_QUAN_LY)
  @Post('nhan-vien/:id/dich-vu/:danhMucId/kich-hoat')
  kichHoatDichVuNhanVien(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('danhMucId', ParseUUIDPipe) danhMucId: string,
    @CurrentUser() actor: NguoiDungXacThuc,
    @Req() req: Request & { requestId?: string },
  ): Promise<NhanVienDichVuDto> {
    return this.service.kichHoatDichVuNhanVien(id, danhMucId, actor, this.auditCtx(req));
  }

  @RequirePermissions(MA_QUYEN.DICH_VU_CNTT_QUAN_LY)
  @Post('nhan-vien/:id/dich-vu/:danhMucId/gia-han')
  giaHanDichVuNhanVien(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('danhMucId', ParseUUIDPipe) danhMucId: string,
    @Body(new ZodValidationPipe(giaHanDichVuSchema)) body: GiaHanDichVuInput,
    @CurrentUser() actor: NguoiDungXacThuc,
    @Req() req: Request & { requestId?: string },
  ): Promise<NhanVienDichVuDto> {
    return this.service.giaHanDichVuNhanVien(id, danhMucId, body, actor, this.auditCtx(req));
  }

  @RequirePermissions(MA_QUYEN.DICH_VU_CNTT_QUAN_LY)
  @Patch('nhan-vien/:id/dich-vu/:danhMucId/thu-hoi')
  capNhatThuHoiDichVu(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('danhMucId', ParseUUIDPipe) danhMucId: string,
    @Body(new ZodValidationPipe(capNhatThuHoiDichVuSchema)) body: CapNhatThuHoiDichVuInput,
    @CurrentUser() actor: NguoiDungXacThuc,
    @Req() req: Request & { requestId?: string },
  ): Promise<NhanVienDichVuDto> {
    return this.service.capNhatThuHoiDichVu(id, danhMucId, body, actor, this.auditCtx(req));
  }

  @RequirePermissions(MA_QUYEN.DICH_VU_CNTT_QUAN_LY)
  @Post('nhan-vien/:id/nghi-viec')
  danhDauNghiViec(
    @Param('id', ParseUUIDPipe) id: string,
    @Body(new ZodValidationPipe(danhDauNghiViecSchema)) body: DanhDauNghiViecInput,
    @CurrentUser() actor: NguoiDungXacThuc,
    @Req() req: Request & { requestId?: string },
  ): Promise<NhanVienDichVuDto> {
    return this.service.danhDauNghiViec(id, body, actor, this.auditCtx(req));
  }

  @RequirePermissions(MA_QUYEN.DICH_VU_CNTT_QUAN_LY)
  @Post('nhan-vien/:id/thu-hoi-tat-ca')
  thuHoiTatCaDichVu(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() actor: NguoiDungXacThuc,
    @Req() req: Request & { requestId?: string },
  ): Promise<NhanVienDichVuDto> {
    return this.service.thuHoiTatCaDichVu(id, actor, this.auditCtx(req));
  }

  @RequirePermissions(MA_QUYEN.DICH_VU_CNTT_QUAN_LY)
  @Post('nhan-vien/:id/hoan-tat-thu-hoi')
  hoanTatThuHoi(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() actor: NguoiDungXacThuc,
    @Req() req: Request & { requestId?: string },
  ): Promise<NhanVienDichVuDto> {
    return this.service.hoanTatThuHoi(id, actor, this.auditCtx(req));
  }

  @RequirePermissions(MA_QUYEN.DICH_VU_CNTT_QUAN_LY)
  @Post('nhan-vien/:id/khoi-phuc-lam-viec')
  khoiPhucLamViec(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() actor: NguoiDungXacThuc,
    @Req() req: Request & { requestId?: string },
  ): Promise<NhanVienDichVuDto> {
    return this.service.khoiPhucLamViec(id, actor, this.auditCtx(req));
  }

  // --- 4. Dich vu don vi / he thong ---

  @RequirePermissions(MA_QUYEN.DICH_VU_CNTT_XEM)
  @Get('he-thong')
  danhSachDichVuHeThong(@CurrentUser() user: NguoiDungXacThuc): Promise<DichVuHeThongDto[]> {
    return this.service.danhSachDichVuHeThong(user);
  }

  @RequirePermissions(MA_QUYEN.DICH_VU_CNTT_QUAN_LY)
  @Post('he-thong')
  taoDichVuHeThong(
    @Body(new ZodValidationPipe(taoDichVuHeThongSchema)) body: TaoDichVuHeThongInput,
    @CurrentUser() actor: NguoiDungXacThuc,
    @Req() req: Request & { requestId?: string },
  ): Promise<DichVuHeThongDto> {
    return this.service.taoDichVuHeThong(body, actor, this.auditCtx(req));
  }

  @RequirePermissions(MA_QUYEN.DICH_VU_CNTT_QUAN_LY)
  @Patch('he-thong/:id')
  capNhatDichVuHeThong(
    @Param('id', ParseUUIDPipe) id: string,
    @Body(new ZodValidationPipe(capNhatDichVuHeThongSchema)) body: CapNhatDichVuHeThongInput,
    @CurrentUser() actor: NguoiDungXacThuc,
    @Req() req: Request & { requestId?: string },
  ): Promise<DichVuHeThongDto> {
    return this.service.capNhatDichVuHeThong(id, body, actor, this.auditCtx(req));
  }

  @RequirePermissions(MA_QUYEN.DICH_VU_CNTT_QUAN_LY)
  @Delete('he-thong/:id')
  xoaDichVuHeThong(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() actor: NguoiDungXacThuc,
    @Req() req: Request & { requestId?: string },
  ): Promise<{ id: string }> {
    return this.service.xoaDichVuHeThong(id, actor, this.auditCtx(req));
  }

  @RequirePermissions(MA_QUYEN.DICH_VU_CNTT_QUAN_LY)
  @Post('he-thong/:id/gia-han')
  giaHanDichVuHeThong(
    @Param('id', ParseUUIDPipe) id: string,
    @Body(new ZodValidationPipe(giaHanDichVuSchema)) body: GiaHanDichVuInput,
    @CurrentUser() actor: NguoiDungXacThuc,
    @Req() req: Request & { requestId?: string },
  ): Promise<DichVuHeThongDto> {
    return this.service.giaHanDichVuHeThong(id, body, actor, this.auditCtx(req));
  }

  // --- 5. Cau hinh nhac han & SMTP Gmail that ---

  @RequirePermissions(MA_QUYEN.DICH_VU_CNTT_XEM)
  @Get('nhac-han/cau-hinh')
  layCauHinhNhacHan(): Promise<{
    cauHinhNhacHan: CauHinhNhacHanDto;
    trangThaiSmtp: TrangThaiSmtpDto;
  }> {
    return this.service.layCauHinhNhacHanVaSmtp();
  }

  @RequirePermissions(MA_QUYEN.CAU_HINH_QUAN_LY)
  @Patch('nhac-han/cau-hinh')
  capNhatCauHinhNhacHan(
    @Body(new ZodValidationPipe(capNhatCauHinhNhacHanSchema)) body: CapNhatCauHinhNhacHanInput,
    @CurrentUser() actor: NguoiDungXacThuc,
    @Req() req: Request & { requestId?: string },
  ): Promise<{ cauHinhNhacHan: CauHinhNhacHanDto }> {
    return this.service.capNhatCauHinhNhacHan(body, actor, this.auditCtx(req));
  }

  @RequirePermissions(MA_QUYEN.CAU_HINH_QUAN_LY)
  @Patch('nhac-han/smtp')
  capNhatSmtp(
    @Body(new ZodValidationPipe(capNhatSmtpSchema)) body: CapNhatSmtpInput,
    @CurrentUser() actor: NguoiDungXacThuc,
    @Req() req: Request & { requestId?: string },
  ): Promise<{ trangThaiSmtp: TrangThaiSmtpDto }> {
    return this.service.capNhatSmtp(body, actor, this.auditCtx(req));
  }

  @RequirePermissions(MA_QUYEN.CAU_HINH_QUAN_LY)
  @Post('nhac-han/smtp/kiem-tra')
  kiemTraSmtp(
    @Body(new ZodValidationPipe(kiemTraSmtpSchema)) body: KiemTraSmtpInput,
    @CurrentUser() actor: NguoiDungXacThuc,
    @Req() req: Request & { requestId?: string },
  ): Promise<KetQuaKiemTraSmtpDto> {
    return this.service.kiemTraSmtp(body, actor, this.auditCtx(req));
  }

  @RequirePermissions(MA_QUYEN.DICH_VU_CNTT_QUAN_LY)
  @Post('nhac-han/gui')
  guiNhacGmail(
    @Body(new ZodValidationPipe(guiNhacGmailSchema)) body: GuiNhacGmailInput,
    @CurrentUser() actor: NguoiDungXacThuc,
    @Req() req: Request & { requestId?: string },
  ): Promise<KetQuaGuiNhacGmailDto> {
    return this.service.guiNhacGmailThuCong(body, actor, this.auditCtx(req));
  }

  @RequirePermissions(MA_QUYEN.DICH_VU_CNTT_XEM)
  @Get('nhac-han/lich-su')
  danhSachLichSuGmail(@Query('gioiHan') gioiHan?: string): Promise<BanGhiGuiGmailDto[]> {
    const parsed = gioiHan ? Number(gioiHan) : 100;
    return this.service.danhSachLichSuGmail(Number.isFinite(parsed) ? parsed : 100);
  }
}

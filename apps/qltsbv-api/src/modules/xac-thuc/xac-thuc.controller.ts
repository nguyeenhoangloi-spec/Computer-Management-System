import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Req,
  Res,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import {
  capNhatHanKhongHoatDongPhienSchema,
  capNhatHoSoCaNhanSchema,
  chuyenTaiKhoanSchema,
  dangNhapSchema,
  doiMatKhauSchema,
  xacNhanMfaSchema,
} from '@qltsbv/validation';
import type { Request, Response } from 'express';
import { z } from 'zod';
import {
  AllowAuthenticatedOnly,
  AllowDuringForcedPasswordChange,
  CurrentUser,
  Public,
  type NguoiDungXacThuc,
} from '../../common/decorators/auth.decorators';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe';
import {
  XacThucService,
  type KetQuaCapPhatToken,
  type KetQuaKhoPhien,
} from './xac-thuc.service';

@ApiTags('Xác thực')
@Controller('xac-thuc')
export class XacThucController {
  constructor(
    private readonly service: XacThucService,
    private readonly configService: ConfigService,
  ) {}

  private layCauHinhCookie() {
    const secure = this.configService.get<string>('COOKIE_SECURE') === 'true';
    const sameSiteRaw = this.configService.get<string>('COOKIE_SAME_SITE') ?? 'lax';
    const sameSite: 'strict' | 'lax' = sameSiteRaw === 'strict' ? 'strict' : 'lax';
    return { secure, sameSite };
  }

  private ganCookies(res: Response, tokens: KetQuaCapPhatToken): void {
    const { secure, sameSite } = this.layCauHinhCookie();
    const persistentRefreshMaxAge = (tokens.hanPhienNgay ?? 30) * 24 * 60 * 60 * 1000;

    // Khi khong chon "Ghi nho", tat ca cookie la session cookie (tu huy khi dong trinh duyet)
    res.cookie('qltsbv_at', tokens.accessToken, {
      httpOnly: true,
      secure,
      sameSite,
      path: '/',
      ...(tokens.ghiNho ? { maxAge: 15 * 60 * 1000 } : {}),
    });
    res.cookie('qltsbv_rt', tokens.refreshToken, {
      httpOnly: true,
      secure,
      sameSite,
      path: '/api/v1/xac-thuc',
      ...(tokens.ghiNho ? { maxAge: persistentRefreshMaxAge } : {}),
    });
    res.cookie('qltsbv_csrf', tokens.csrfToken, {
      httpOnly: false,
      secure,
      sameSite,
      path: '/',
      ...(tokens.ghiNho ? { maxAge: persistentRefreshMaxAge } : {}),
    });
  }

  private xoaCookies(res: Response, xoaKhoPhien = false): void {
    const { secure, sameSite } = this.layCauHinhCookie();
    res.clearCookie('qltsbv_at', { path: '/', httpOnly: true, secure, sameSite });
    res.clearCookie('qltsbv_rt', { path: '/api/v1/xac-thuc', httpOnly: true, secure, sameSite });
    res.clearCookie('qltsbv_csrf', { path: '/', httpOnly: false, secure, sameSite });
    if (xoaKhoPhien) {
      res.clearCookie('qltsbv_vault', { path: '/api/v1/xac-thuc', httpOnly: true, secure, sameSite });
    }
  }

  private ganKhoPhienCookie(res: Response, khoPhien: KetQuaKhoPhien | null): void {
    if (!khoPhien) return;
    const { secure, sameSite } = this.layCauHinhCookie();
    if (!khoPhien.cookieValue) {
      res.clearCookie('qltsbv_vault', { path: '/api/v1/xac-thuc', httpOnly: true, secure, sameSite });
      return;
    }
    res.cookie('qltsbv_vault', khoPhien.cookieValue, {
      httpOnly: true,
      secure,
      sameSite,
      path: '/api/v1/xac-thuc',
      ...(khoPhien.maxAgeMs ? { maxAge: khoPhien.maxAgeMs } : {}),
    });
  }

  @Public()
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @Post('dang-nhap')
  @HttpCode(HttpStatus.OK)
  async dangNhap(
    @Body(new ZodValidationPipe(dangNhapSchema)) body: z.infer<typeof dangNhapSchema>,
    @Req() req: Request & { requestId?: string },
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.service.dangNhap(body, {
      ip: req.ip ?? null,
      userAgent: req.headers['user-agent'] ?? null,
      requestId: req.requestId ?? null,
    });
    this.ganCookies(res, result);
    if (typeof this.service.capNhatKhoPhienSauCapPhat === 'function') {
      const khoPhien = this.service.capNhatKhoPhienSauCapPhat(
        req.cookies?.['qltsbv_vault'],
        result,
      );
      this.ganKhoPhienCookie(res, khoPhien);
    }
    return { nguoiDung: result.nguoiDung };
  }

  @Public()
  @Throttle({ default: { limit: 20, ttl: 60000 } })
  @Post('lam-moi')
  @HttpCode(HttpStatus.OK)
  async lamMoi(
    @Req() req: Request & { requestId?: string },
    @Res({ passthrough: true }) res: Response,
  ) {
    const rt = req.cookies?.['qltsbv_rt'];
    if (!rt) {
      this.xoaCookies(res);
      throw new UnauthorizedException('Không tìm thấy refresh token.');
    }
    try {
      const result = await this.service.lamMoiPhien(rt, {
        ip: req.ip ?? null,
        requestId: req.requestId ?? null,
      });
      this.ganCookies(res, result);
      const khoPhien = this.service.capNhatKhoPhienSauCapPhat(
        req.cookies?.['qltsbv_vault'],
        result,
      );
      this.ganKhoPhienCookie(res, khoPhien);
      return { nguoiDung: result.nguoiDung };
    } catch (err) {
      if (err instanceof UnauthorizedException) {
        this.xoaCookies(res);
      }
      throw err;
    }
  }

  @AllowAuthenticatedOnly()
  @AllowDuringForcedPasswordChange()
  @Post('dang-xuat')
  @HttpCode(HttpStatus.OK)
  async dangXuat(
    @CurrentUser() user: NguoiDungXacThuc,
    @Req() req: Request & { requestId?: string },
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.service.dangXuatHoacChuyenTaiKhoan(
      user,
      req.cookies?.['qltsbv_vault'],
      {
        ip: req.ip ?? null,
        requestId: req.requestId ?? null,
      },
    );
    if (result.tokensMoi) {
      this.ganCookies(res, result.tokensMoi);
      this.ganKhoPhienCookie(res, result.khoPhien);
      return { daDangXuat: true, daChuyenSang: result.tokensMoi.nguoiDung };
    }
    this.xoaCookies(res, true);
    return { daDangXuat: true, daChuyenSang: null };
  }

  @AllowAuthenticatedOnly()
  @AllowDuringForcedPasswordChange()
  @Get('tai-khoan')
  async danhSachTaiKhoanPhien(
    @CurrentUser() user: NguoiDungXacThuc,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.service.layDanhSachTaiKhoanPhien(
      user,
      req.cookies?.['qltsbv_vault'],
      req.cookies?.['qltsbv_rt'],
    );
    this.ganKhoPhienCookie(res, result.khoPhien);
    return {
      danhSach: result.danhSach,
      gioiHanToiDa: result.gioiHanToiDa,
    };
  }

  @AllowAuthenticatedOnly()
  @AllowDuringForcedPasswordChange()
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @Post('tai-khoan/them')
  @HttpCode(HttpStatus.OK)
  async themTaiKhoanPhien(
    @CurrentUser() user: NguoiDungXacThuc,
    @Body(new ZodValidationPipe(dangNhapSchema)) body: z.infer<typeof dangNhapSchema>,
    @Req() req: Request & { requestId?: string },
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.service.themTaiKhoanPhien(
      user,
      body,
      req.cookies?.['qltsbv_vault'],
      req.cookies?.['qltsbv_rt'],
      {
        ip: req.ip ?? null,
        userAgent: req.headers['user-agent'] ?? null,
        requestId: req.requestId ?? null,
      },
    );
    this.ganCookies(res, result.tokens);
    this.ganKhoPhienCookie(res, result.khoPhien);
    return {
      nguoiDung: result.tokens.nguoiDung,
      taiKhoan: result.taiKhoan,
    };
  }

  @AllowAuthenticatedOnly()
  @AllowDuringForcedPasswordChange()
  @Throttle({ default: { limit: 20, ttl: 60000 } })
  @Post('tai-khoan/chuyen')
  @HttpCode(HttpStatus.OK)
  async chuyenTaiKhoanPhien(
    @CurrentUser() user: NguoiDungXacThuc,
    @Body(new ZodValidationPipe(chuyenTaiKhoanSchema))
    body: z.infer<typeof chuyenTaiKhoanSchema>,
    @Req() req: Request & { requestId?: string },
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.service.chuyenTaiKhoanPhien(
      user,
      body.nguoiDungId,
      req.cookies?.['qltsbv_vault'],
      req.cookies?.['qltsbv_rt'],
      {
        ip: req.ip ?? null,
        requestId: req.requestId ?? null,
      },
    );
    this.ganKhoPhienCookie(res, result.khoPhien);
    if (!result.thanhCong) {
      throw new UnauthorizedException(result.thongDiep);
    }
    if (result.tokens) {
      this.ganCookies(res, result.tokens);
    }
    return {
      nguoiDung: result.nguoiDung,
      taiKhoan: result.taiKhoan,
    };
  }

  @AllowAuthenticatedOnly()
  @AllowDuringForcedPasswordChange()
  @Delete('tai-khoan/:nguoiDungId')
  async goTaiKhoanPhien(
    @CurrentUser() user: NguoiDungXacThuc,
    @Param('nguoiDungId', ParseUUIDPipe) nguoiDungId: string,
    @Req() req: Request & { requestId?: string },
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.service.goTaiKhoanPhien(
      user,
      nguoiDungId,
      req.cookies?.['qltsbv_vault'],
      req.cookies?.['qltsbv_rt'],
      {
        ip: req.ip ?? null,
        requestId: req.requestId ?? null,
      },
    );
    this.ganKhoPhienCookie(res, result.khoPhien);
    return {
      daGo: result.daGo,
      taiKhoan: result.taiKhoan,
    };
  }

  @AllowAuthenticatedOnly()
  @AllowDuringForcedPasswordChange()
  @Get('toi')
  layThongTinToi(@CurrentUser() user: NguoiDungXacThuc) {
    return {
      id: user.id,
      tenDangNhap: user.tenDangNhap,
      hoTen: user.hoTen,
      email: user.email,
      chucDanh: user.chucDanh,
      soDienThoai: user.soDienThoai ?? null,
      anhDaiDien: user.anhDaiDien ?? null,
      hanKhongHoatDongPhienNgay: user.hanKhongHoatDongPhienNgay,
      mfaDaBat: user.mfaDaBat,
      buocDoiMatKhau: user.buocDoiMatKhau,
      cheDoHienThiKhongCoQuyen: user.cheDoHienThiKhongCoQuyen,
      phamViDuLieu: user.phamViDuLieu,
      vaiTro: user.vaiTro,
      quyen: user.quyen,
      quyenTuVaiTro: user.quyenTuVaiTro,
      quyenRieng: user.quyenRieng,
      khoaPhongPhamVi: user.khoaPhongPhamVi,
      coSoPhamVi: user.coSoPhamVi,
    };
  }

  @AllowAuthenticatedOnly()
  @Patch('toi')
  async capNhatHoSoToi(
    @CurrentUser() user: NguoiDungXacThuc,
    @Body(new ZodValidationPipe(capNhatHoSoCaNhanSchema))
    body: z.infer<typeof capNhatHoSoCaNhanSchema>,
    @Req() req: Request & { requestId?: string },
  ) {
    return this.service.capNhatHoSoCaNhan(user.id, user.tenDangNhap, body, {
      ip: req.ip ?? null,
      requestId: req.requestId ?? null,
    });
  }

  @AllowAuthenticatedOnly()
  @AllowDuringForcedPasswordChange()
  @Post('doi-mat-khau')
  @HttpCode(HttpStatus.OK)
  async doiMatKhau(
    @CurrentUser() user: NguoiDungXacThuc,
    @Body(new ZodValidationPipe(doiMatKhauSchema)) body: z.infer<typeof doiMatKhauSchema>,
    @Req() req: Request & { requestId?: string },
    @Res({ passthrough: true }) res: Response,
  ) {
    if (typeof this.service.doiMatKhauHoacChuyenTaiKhoan === 'function') {
      const result = await this.service.doiMatKhauHoacChuyenTaiKhoan(
        user,
        body,
        req.cookies?.['qltsbv_vault'],
        {
          ip: req.ip ?? null,
          requestId: req.requestId ?? null,
        },
      );
      if (result.tokensMoi) {
        this.ganCookies(res, result.tokensMoi);
        this.ganKhoPhienCookie(res, result.khoPhien);
        return {
          thanhCong: true,
          thongBao: 'Đổi mật khẩu thành công. Đã chuyển sang tài khoản còn lại trên trình duyệt.',
          daChuyenSang: result.tokensMoi.nguoiDung,
        };
      }
      this.xoaCookies(res, true);
      return {
        thanhCong: true,
        thongBao: 'Đổi mật khẩu thành công. Vui lòng đăng nhập lại.',
        daChuyenSang: null,
      };
    }

    await this.service.doiMatKhau(user.id, user.tenDangNhap, user.phienId, body, {
      ip: req.ip ?? null,
      requestId: req.requestId ?? null,
    });
    const khoPhien = this.service.xoaNguoiDungKhoiKhoPhien(
      req.cookies?.['qltsbv_vault'],
      user.id,
    );
    this.xoaCookies(res);
    this.ganKhoPhienCookie(res, khoPhien);
    return { thanhCong: true, thongBao: 'Đổi mật khẩu thành công. Vui lòng đăng nhập lại.' };
  }

  @AllowAuthenticatedOnly()
  @Post('mfa/thiet-lap')
  thietLapMfa(@CurrentUser() user: NguoiDungXacThuc) {
    return this.service.thietLapMfa(user.id, user.tenDangNhap);
  }

  @AllowAuthenticatedOnly()
  @Post('mfa/xac-nhan')
  @HttpCode(HttpStatus.OK)
  xacNhanMfa(
    @CurrentUser() user: NguoiDungXacThuc,
    @Body(new ZodValidationPipe(xacNhanMfaSchema)) body: z.infer<typeof xacNhanMfaSchema>,
    @Req() req: Request & { requestId?: string },
  ) {
    return this.service.xacNhanBatMfa(user.id, user.tenDangNhap, body.maTotp, {
      ip: req.ip ?? null,
      requestId: req.requestId ?? null,
    });
  }

  @AllowAuthenticatedOnly()
  @Post('mfa/tat')
  @HttpCode(HttpStatus.OK)
  tatMfa(
    @CurrentUser() user: NguoiDungXacThuc,
    @Body(new ZodValidationPipe(xacNhanMfaSchema)) body: z.infer<typeof xacNhanMfaSchema>,
    @Req() req: Request & { requestId?: string },
  ) {
    return this.service.tatMfa(user.id, user.tenDangNhap, body.maTotp, {
      ip: req.ip ?? null,
      requestId: req.requestId ?? null,
    });
  }

  @AllowAuthenticatedOnly()
  @Get('phien-dang-nhap')
  danhSachPhien(@CurrentUser() user: NguoiDungXacThuc) {
    return this.service.danhSachPhien(user.id, user.phienId);
  }

  @AllowAuthenticatedOnly()
  @Patch('phien-dang-nhap/han-khong-hoat-dong')
  capNhatHanKhongHoatDongPhien(
    @CurrentUser() user: NguoiDungXacThuc,
    @Body(new ZodValidationPipe(capNhatHanKhongHoatDongPhienSchema))
    body: z.infer<typeof capNhatHanKhongHoatDongPhienSchema>,
    @Req() req: Request & { requestId?: string },
  ) {
    return this.service.capNhatHanKhongHoatDongPhien(
      user.id,
      user.tenDangNhap,
      user.phienId,
      body.hanKhongHoatDongPhienNgay,
      {
        ip: req.ip ?? null,
        requestId: req.requestId ?? null,
      },
    );
  }

  @AllowAuthenticatedOnly()
  @Delete('phien-dang-nhap/:id')
  async thuHoiPhien(
    @CurrentUser() user: NguoiDungXacThuc,
    @Param('id', ParseUUIDPipe) id: string,
    @Req() req: Request & { requestId?: string },
    @Res({ passthrough: true }) res: Response,
  ) {
    if (typeof this.service.thuHoiPhienHoacChuyenTaiKhoan === 'function') {
      const result = await this.service.thuHoiPhienHoacChuyenTaiKhoan(
        user,
        id,
        req.cookies?.['qltsbv_vault'],
        {
          ip: req.ip ?? null,
          requestId: req.requestId ?? null,
        },
      );
      if (!result.laPhienHienTai) {
        return { daThuHoi: true };
      }
      if (result.tokensMoi) {
        this.ganCookies(res, result.tokensMoi);
        this.ganKhoPhienCookie(res, result.khoPhien);
        return { daThuHoi: true, daChuyenSang: result.tokensMoi.nguoiDung };
      }
      this.xoaCookies(res, true);
      return { daThuHoi: true, daChuyenSang: null };
    }

    const result = await this.service.thuHoiPhienTuXa(user.id, user.tenDangNhap, id, {
      ip: req.ip ?? null,
      requestId: req.requestId ?? null,
    });
    if (id === user.phienId) {
      this.xoaCookies(res, true);
    }
    return result;
  }
}

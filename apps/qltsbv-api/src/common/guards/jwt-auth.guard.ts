import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import type { Request } from 'express';
import { IS_PUBLIC_KEY, type NguoiDungXacThuc } from '../decorators/auth.decorators';
import { PrismaService } from '../prisma/prisma.service';
import type { PhamViDuLieu } from '@qltsbv/types';

interface JwtAccessPayload {
  sub: string;
  sid: string;
  typ: 'access';
}

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    const req = context.switchToHttp().getRequest<Request & { user?: NguoiDungXacThuc }>();
    const token = req.cookies?.['qltsbv_at'];
    if (!token) {
      throw new UnauthorizedException('Phiên đăng nhập không tồn tại hoặc đã hết hạn.');
    }

    const secret = this.configService.get<string>('JWT_ACCESS_SECRET');
    if (!secret || secret.length < 32) {
      throw new UnauthorizedException('Cấu hình bảo mật JWT chưa hợp lệ.');
    }

    let payload: JwtAccessPayload;
    try {
      payload = await this.jwtService.verifyAsync<JwtAccessPayload>(token, { secret });
    } catch {
      throw new UnauthorizedException('Token truy cập không hợp lệ hoặc đã hết hạn.');
    }

    if (payload.typ !== 'access' || !payload.sub || !payload.sid) {
      throw new UnauthorizedException('Token truy cập không hợp lệ.');
    }

    const phien = await this.prisma.phienDangNhap.findUnique({
      where: { id: payload.sid },
      select: { id: true, nguoiDungId: true, daThuHoiLuc: true, hetHanLuc: true },
    });

    if (
      !phien ||
      phien.nguoiDungId !== payload.sub ||
      phien.daThuHoiLuc !== null ||
      phien.hetHanLuc <= new Date()
    ) {
      throw new UnauthorizedException('Phiên đăng nhập đã bị thu hồi hoặc hết hạn.');
    }

    const user = await this.prisma.nguoiDung.findUnique({
      where: { id: payload.sub },
      include: {
        vaiTro: {
          include: {
            vaiTro: {
              include: {
                quyen: {
                  include: { quyen: true },
                },
              },
            },
          },
        },
        phamViKhoaPhong: {
          include: {
            khoaPhong: { select: { id: true, maKhoaPhong: true, tenKhoaPhong: true } },
          },
        },
      },
    });

    if (!user || !user.dangHoatDong || user.ngayLuuTru !== null) {
      throw new UnauthorizedException('Tài khoản không tồn tại hoặc đã bị vô hiệu hóa.');
    }
    if (user.daKhoa && (!user.khoaDenLuc || user.khoaDenLuc > new Date())) {
      throw new UnauthorizedException('Tài khoản hiện đang bị khóa.');
    }

    const quyenSet = new Set<string>();
    const vaiTroList = user.vaiTro.map((uv) => {
      for (const vq of uv.vaiTro.quyen) {
        quyenSet.add(vq.quyen.maQuyen);
      }
      return {
        id: uv.vaiTro.id,
        maVaiTro: uv.vaiTro.maVaiTro,
        tenVaiTro: uv.vaiTro.tenVaiTro,
      };
    });

    const khoaPhongIds = user.phamViKhoaPhong
      .map((pv) => pv.khoaPhongId)
      .filter((id): id is string => Boolean(id));
    const coSoIds = user.phamViKhoaPhong
      .map((pv) => pv.coSoId)
      .filter((id): id is string => Boolean(id));
    const khoaPhongPhamVi = user.phamViKhoaPhong
      .map((pv) => pv.khoaPhong)
      .filter((k): k is { id: string; maKhoaPhong: string; tenKhoaPhong: string } => Boolean(k));

    req.user = {
      id: user.id,
      phienId: phien.id,
      tenDangNhap: user.tenDangNhap,
      hoTen: user.hoTen,
      email: user.email,
      chucDanh: user.chucDanh,
      mfaDaBat: user.mfaDaBat,
      phamViDuLieu: user.phamViDuLieu as PhamViDuLieu,
      vaiTro: vaiTroList,
      quyen: [...quyenSet],
      khoaPhongIds,
      coSoIds,
      khoaPhongPhamVi,
    };

    return true;
  }
}

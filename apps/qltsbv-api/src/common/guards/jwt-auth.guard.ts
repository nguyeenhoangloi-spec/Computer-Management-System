import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import {
  KHOA_CAU_HINH_PHAN_QUYEN,
  PHAM_VI_DU_LIEU,
  chuanHoaHanKhongHoatDongPhienNgay,
  laNguoiDungRoot,
  type CheDoQuyenRieng,
  type PhamViDuLieu,
} from '@qltsbv/types';
import type { Request } from 'express';
import {
  ALLOW_FORCED_PW_CHANGE_KEY,
  IS_PUBLIC_KEY,
  type NguoiDungXacThuc,
} from '../decorators/auth.decorators';
import { PrismaService } from '../prisma/prisma.service';
import {
  chuanHoaCheDoHienThi,
  taoChiTietTuChoiQuyen,
  tinhQuyenHieuLuc,
} from './phan-quyen-effective.helper';

interface JwtAccessPayload {
  sub: string;
  sid: string;
  typ: 'access';
}

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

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

    if (
      payload.typ !== 'access' ||
      typeof payload.sub !== 'string' ||
      !UUID_REGEX.test(payload.sub) ||
      typeof payload.sid !== 'string' ||
      !UUID_REGEX.test(payload.sid)
    ) {
      throw new UnauthorizedException('Token truy cập không hợp lệ.');
    }

    const phien = await this.prisma.phienDangNhap.findUnique({
      where: { id: payload.sid },
      select: {
        id: true,
        nguoiDungId: true,
        daThuHoiLuc: true,
        hetHanLuc: true,
        lanDungCuoi: true,
      },
    });

    if (
      !phien ||
      phien.nguoiDungId !== payload.sub ||
      phien.daThuHoiLuc !== null ||
      phien.hetHanLuc <= new Date()
    ) {
      throw new UnauthorizedException('Phiên đăng nhập đã bị thu hồi hoặc hết hạn.');
    }

    const [user, cheDoCfg] = await Promise.all([
      this.prisma.nguoiDung.findUnique({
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
          quyenRieng: {
            include: { quyen: true },
            orderBy: { ngayCapNhat: 'desc' },
          },
          phamViKhoaPhong: {
            include: {
              khoaPhong: { select: { id: true, maKhoaPhong: true, tenKhoaPhong: true } },
              coSo: { select: { id: true, maCoSo: true, tenCoSo: true } },
            },
          },
        },
      }),
      this.prisma.cauHinhHeThong.findUnique({
        where: { khoaCauHinh: KHOA_CAU_HINH_PHAN_QUYEN.CHE_DO_HIEN_THI_KHONG_CO_QUYEN },
        select: { giaTri: true },
      }),
    ]);

    if (!user || !user.dangHoatDong || user.ngayLuuTru !== null) {
      throw new UnauthorizedException('Tài khoản không tồn tại hoặc đã bị vô hiệu hóa.');
    }
    if (user.daKhoa && (!user.khoaDenLuc || user.khoaDenLuc > new Date())) {
      throw new UnauthorizedException('Tài khoản hiện đang bị khóa.');
    }

    const hanKhongHoatDongPhienNgay = chuanHoaHanKhongHoatDongPhienNgay(
      user.hanKhongHoatDongPhienNgay,
    );
    const hanKhongHoatDongMs = hanKhongHoatDongPhienNgay * 24 * 60 * 60_000;
    const nowMs = Date.now();
    if (phien.lanDungCuoi && nowMs - phien.lanDungCuoi.getTime() >= hanKhongHoatDongMs) {
      await this.prisma.phienDangNhap.updateMany({
        where: { id: phien.id, daThuHoiLuc: null },
        data: {
          daThuHoiLuc: new Date(nowMs),
          lyDoThuHoi: 'TU_DONG_THU_HOI_KHONG_HOAT_DONG',
        },
      });
      throw new UnauthorizedException(
        'Phiên đăng nhập đã tự động đăng xuất do không hoạt động quá thời hạn cho phép.',
      );
    }

    if (phien.lanDungCuoi && nowMs - phien.lanDungCuoi.getTime() >= 5 * 60_000) {
      void this.prisma.phienDangNhap
        .update({
          where: { id: phien.id },
          data: { lanDungCuoi: new Date(nowMs) },
        })
        .catch(() => undefined);
    }

    const quyenTuVaiTroSet = new Set<string>();
    const vaiTroList = user.vaiTro.map((uv) => {
      for (const vq of uv.vaiTro.quyen) {
        quyenTuVaiTroSet.add(vq.quyen.maQuyen);
      }
      return {
        id: uv.vaiTro.id,
        maVaiTro: uv.vaiTro.maVaiTro,
        tenVaiTro: uv.vaiTro.tenVaiTro,
      };
    });

    const quyenRiengList = user.quyenRieng.map((qr) => ({
      quyenId: qr.quyenId,
      maQuyen: qr.quyen.maQuyen,
      tenQuyen: qr.quyen.tenQuyen,
      nhomQuyen: qr.quyen.nhomQuyen,
      cheDo: qr.cheDo as CheDoQuyenRieng,
      lyDo: qr.lyDo ?? null,
      ngayCapNhat: qr.ngayCapNhat.toISOString(),
    }));

    const laRoot = laNguoiDungRoot(vaiTroList);
    const quyenHieuLuc = tinhQuyenHieuLuc(quyenTuVaiTroSet, quyenRiengList, { laRoot });

    const khoaPhongIds = [
      ...new Set(
        user.phamViKhoaPhong
          .map((pv) => pv.khoaPhongId)
          .filter((id): id is string => Boolean(id)),
      ),
    ];
    const coSoIds = [
      ...new Set(
        user.phamViKhoaPhong
          .map((pv) => pv.coSoId)
          .filter((id): id is string => Boolean(id)),
      ),
    ];
    const khoaPhongPhamVi = user.phamViKhoaPhong
      .map((pv) => pv.khoaPhong)
      .filter((k): k is { id: string; maKhoaPhong: string; tenKhoaPhong: string } => Boolean(k));
    const coSoMap = new Map<string, { id: string; maCoSo: string; tenCoSo: string }>();
    for (const pv of user.phamViKhoaPhong) {
      if (pv.coSo) coSoMap.set(pv.coSo.id, pv.coSo);
    }
    const coSoPhamVi = [...coSoMap.values()];

    const authUser: NguoiDungXacThuc = {
      id: user.id,
      phienId: phien.id,
      tenDangNhap: user.tenDangNhap,
      hoTen: user.hoTen,
      email: user.email,
      chucDanh: user.chucDanh,
      soDienThoai: user.soDienThoai ?? null,
      anhDaiDien: user.anhDaiDien ?? null,
      hanKhongHoatDongPhienNgay,
      mfaDaBat: user.mfaDaBat,
      buocDoiMatKhau: user.buocDoiMatKhau,
      cheDoHienThiKhongCoQuyen: chuanHoaCheDoHienThi(cheDoCfg?.giaTri),
      phamViDuLieu: laRoot
        ? PHAM_VI_DU_LIEU.TOAN_BENH_VIEN
        : (user.phamViDuLieu as PhamViDuLieu),
      vaiTro: vaiTroList,
      quyen: quyenHieuLuc,
      quyenTuVaiTro: laRoot ? quyenHieuLuc : [...quyenTuVaiTroSet].sort(),
      quyenRieng: quyenRiengList,
      khoaPhongIds,
      coSoIds,
      khoaPhongPhamVi,
      coSoPhamVi,
    };

    req.user = authUser;

    if (user.buocDoiMatKhau) {
      const allowDuringForced = this.reflector.getAllAndOverride<boolean>(
        ALLOW_FORCED_PW_CHANGE_KEY,
        [context.getHandler(), context.getClass()],
      );
      if (!allowDuringForced) {
        throw new ForbiddenException({
          maLoi: 'BUOC_DOI_MAT_KHAU',
          thongDiep:
            'Tài khoản đang sử dụng mật khẩu mặc định hoặc mật khẩu tạm. Vui lòng đổi sang mật khẩu mạnh (tối thiểu 12 ký tự) trước khi sử dụng hệ thống.',
          chiTiet: taoChiTietTuChoiQuyen({
            loaiTuChoi: 'BUOC_DOI_MAT_KHAU',
            user: authUser,
            duongDanApi: req.originalUrl ?? req.url,
            phuongThuc: req.method,
          }),
        });
      }
    }

    return true;
  }
}

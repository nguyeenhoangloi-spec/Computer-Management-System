import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';

@Injectable()
export class XacThucRepository {
  constructor(private readonly prisma: PrismaService) {}

  timNguoiDungTheoTenDangNhap(tenDangNhap: string) {
    return this.prisma.nguoiDung.findUnique({
      where: { tenDangNhap },
      include: {
        vaiTro: {
          include: {
            vaiTro: {
              include: { quyen: { include: { quyen: true } } },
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
    });
  }

  timNguoiDungTheoId(id: string) {
    return this.prisma.nguoiDung.findUnique({
      where: { id },
      include: {
        vaiTro: {
          include: {
            vaiTro: {
              include: { quyen: { include: { quyen: true } } },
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
    });
  }

  async layGiaTriCauHinhChuoi(khoaCauHinh: string): Promise<string | null> {
    const rec = await this.prisma.cauHinhHeThong.findUnique({
      where: { khoaCauHinh },
      select: { giaTri: true },
    });
    return rec?.giaTri ?? null;
  }

  async layGiaTriCauHinhSo(khoaCauHinh: string): Promise<number | null> {
    const rec = await this.prisma.cauHinhHeThong.findUnique({
      where: { khoaCauHinh },
      select: { giaTri: true },
    });
    if (!rec) return null;
    const parsed = Number(rec.giaTri);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
  }

  capNhatDangNhapSai(
    id: string,
    soLanSai: number,
    daKhoa: boolean,
    khoaDenLuc: Date | null,
  ) {
    return this.prisma.nguoiDung.update({
      where: { id },
      data: {
        soLanDangNhapSai: soLanSai,
        lanDangNhapSaiCuoi: new Date(),
        daKhoa,
        khoaDenLuc,
      },
    });
  }

  capNhatDangNhapThanhCong(id: string, ip: string | null) {
    return this.prisma.nguoiDung.update({
      where: { id },
      data: {
        soLanDangNhapSai: 0,
        daKhoa: false,
        khoaDenLuc: null,
        lanDangNhapCuoi: new Date(),
        ipDangNhapCuoi: ip,
      },
    });
  }

  taoPhien(data: {
    id: string;
    nguoiDungId: string;
    refreshTokenHash: string;
    userAgent: string | null;
    diaChiIp: string | null;
    ghiNho: boolean;
    hetHanLuc: Date;
  }) {
    return this.prisma.phienDangNhap.create({ data });
  }

  timPhienTheoId(id: string) {
    return this.prisma.phienDangNhap.findUnique({ where: { id } });
  }

  capNhatXoayVongRefreshToken(id: string, refreshTokenHash: string, hetHanLuc: Date) {
    return this.prisma.phienDangNhap.update({
      where: { id },
      data: {
        refreshTokenHash,
        hetHanLuc,
        lanDungCuoi: new Date(),
      },
    });
  }

  thuHoiPhien(id: string, lyDo: string) {
    return this.prisma.phienDangNhap.updateMany({
      where: { id, daThuHoiLuc: null },
      data: { daThuHoiLuc: new Date(), lyDoThuHoi: lyDo },
    });
  }

  thuHoiTatCaPhienCuaNguoiDung(nguoiDungId: string, lyDo: string) {
    return this.prisma.phienDangNhap.updateMany({
      where: { nguoiDungId, daThuHoiLuc: null },
      data: { daThuHoiLuc: new Date(), lyDoThuHoi: lyDo },
    });
  }

  danhSachPhienHoatDong(nguoiDungId: string) {
    return this.prisma.phienDangNhap.findMany({
      where: {
        nguoiDungId,
        daThuHoiLuc: null,
        hetHanLuc: { gt: new Date() },
      },
      orderBy: { lanDungCuoi: 'desc' },
      select: {
        id: true,
        userAgent: true,
        diaChiIp: true,
        ghiNho: true,
        ngayTao: true,
        lanDungCuoi: true,
        hetHanLuc: true,
      },
    });
  }

  capNhatMatKhau(id: string, matKhauHash: string) {
    return this.prisma.nguoiDung.update({
      where: { id },
      data: { matKhauHash, buocDoiMatKhau: false },
    });
  }

  capNhatMfa(id: string, mfaDaBat: boolean, mfaBiMatMaHoa: string | null) {
    return this.prisma.nguoiDung.update({
      where: { id },
      data: { mfaDaBat, mfaBiMatMaHoa },
    });
  }
}

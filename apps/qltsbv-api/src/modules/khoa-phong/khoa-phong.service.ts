import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { TrangThaiTaiSan } from '@prisma/client';
import { AuditLogService } from '../../common/audit/audit-log.service';
import type { NguoiDungXacThuc } from '../../common/decorators/auth.decorators';
import {
  kiemTraQuyenTruyCapKhoaPhong,
  taoDieuKienKhoaPhongTheoPhamVi,
} from '../../common/guards/khoa-phong-scope.helper';
import { PrismaService } from '../../common/prisma/prisma.service';

@Injectable()
export class KhoaPhongService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditLog: AuditLogService,
  ) {}

  async danhSachKhoaPhong(user: NguoiDungXacThuc) {
    const scopeWhere = taoDieuKienKhoaPhongTheoPhamVi(user);
    const depts = await this.prisma.khoaPhong.findMany({
      where: { ngayLuuTru: null, ...scopeWhere },
      orderBy: { tenKhoaPhong: 'asc' },
      include: {
        coSo: { select: { id: true, tenCoSo: true } },
        toaNha: { select: { id: true, tenToaNha: true } },
        tang: { select: { id: true, tenTang: true } },
        taiSan: {
          where: { ngayLuuTru: null },
          select: {
            id: true,
            trangThai: true,
            mayTinh: { select: { id: true } },
          },
        },
      },
    });

    return depts.map((d) => ({
      id: d.id,
      maKhoaPhong: d.maKhoaPhong,
      tenKhoaPhong: d.tenKhoaPhong,
      coSoId: d.coSoId,
      tenCoSo: d.coSo?.tenCoSo ?? null,
      toaNhaId: d.toaNhaId,
      tenToaNha: d.toaNha?.tenToaNha ?? null,
      tangId: d.tangId,
      tenTang: d.tang?.tenTang ?? null,
      truongKhoa: d.truongKhoa,
      soDienThoai: d.soDienThoai,
      tongTaiSan: d.taiSan.length,
      tongMayTinh: d.taiSan.filter((t) => t.mayTinh !== null).length,
      dangSuDung: d.taiSan.filter((t) => t.trangThai === TrangThaiTaiSan.DANG_SU_DUNG).length,
      dangSuaChua: d.taiSan.filter((t) => t.trangThai === TrangThaiTaiSan.DANG_SUA_CHUA).length,
      huHong: d.taiSan.filter((t) => t.trangThai === TrangThaiTaiSan.HU_HONG).length,
    }));
  }

  async cayToChuc(user: NguoiDungXacThuc) {
    const scopeWhere = taoDieuKienKhoaPhongTheoPhamVi(user);
    return this.prisma.coSo.findMany({
      orderBy: { tenCoSo: 'asc' },
      include: {
        toaNha: {
          orderBy: { tenToaNha: 'asc' },
          include: {
            tang: {
              orderBy: { thuTu: 'asc' },
              include: {
                khoaPhong: {
                  where: { ngayLuuTru: null, ...scopeWhere },
                  orderBy: { tenKhoaPhong: 'asc' },
                  include: {
                    _count: { select: { taiSan: { where: { ngayLuuTru: null } } } },
                    phongLamViec: {
                      orderBy: { tenPhong: 'asc' },
                      include: {
                        viTri: {
                          orderBy: { tenViTri: 'asc' },
                          include: { _count: { select: { taiSan: { where: { ngayLuuTru: null } } } } },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    });
  }

  async taoKhoaPhong(
    input: {
      maKhoaPhong: string;
      tenKhoaPhong: string;
      coSoId?: string | null;
      toaNhaId?: string | null;
      tangId?: string | null;
      truongKhoa?: string | null;
      soDienThoai?: string | null;
    },
    actor: NguoiDungXacThuc,
    context: { ip: string | null; requestId: string | null },
  ) {
    const ma = input.maKhoaPhong.trim().toUpperCase();
    const ten = input.tenKhoaPhong.trim();
    const existing = await this.prisma.khoaPhong.findUnique({
      where: { maKhoaPhong: ma },
      select: { id: true },
    });
    if (existing) {
      throw new ConflictException(`Mã khoa/phòng ${ma} đã tồn tại.`);
    }

    let coSoId = input.coSoId ?? null;
    let toaNhaId = input.toaNhaId ?? null;
    if (input.tangId && (!coSoId || !toaNhaId)) {
      const tang = await this.prisma.tang.findUnique({
        where: { id: input.tangId },
        include: { toaNha: { select: { id: true, coSoId: true } } },
      });
      if (tang) {
        toaNhaId = toaNhaId ?? tang.toaNha.id;
        coSoId = coSoId ?? tang.toaNha.coSoId;
      }
    }

    const created = await this.prisma.$transaction(async (tx) => {
      const kp = await tx.khoaPhong.create({
        data: {
          maKhoaPhong: ma,
          tenKhoaPhong: ten,
          coSoId,
          toaNhaId,
          tangId: input.tangId ?? null,
          truongKhoa: input.truongKhoa ?? null,
          soDienThoai: input.soDienThoai ?? null,
          nguoiTaoId: actor.id,
        },
      });
      const phong = await tx.phongLamViec.create({
        data: {
          khoaPhongId: kp.id,
          tangId: kp.tangId,
          maPhong: `P-${ma}-01`,
          tenPhong: ma.startsWith('Q')
            ? 'Quầy 01 — Tiếp nhận chính'
            : 'Phòng 01 — Làm việc chính',
        },
      });
      await tx.viTri.create({
        data: {
          phongLamViecId: phong.id,
          maViTri: `VT-${ma}-01`,
          tenViTri: 'Dãy bàn làm việc 01',
        },
      });
      return kp;
    });

    await this.auditLog.ghi({
      nguoiThucHienId: actor.id,
      tenNguoiThucHien: actor.tenDangNhap,
      hanhDong: 'TAO_KHOA_PHONG',
      doiTuong: 'KHOA_PHONG',
      doiTuongId: created.id,
      diaChiIp: context.ip,
      requestId: context.requestId,
      duLieuSau: created,
    });

    return created;
  }

  async xoaKhoaPhong(
    id: string,
    actor: NguoiDungXacThuc,
    context: { ip: string | null; requestId: string | null },
  ) {
    const kp = await this.prisma.khoaPhong.findUnique({
      where: { id },
      include: { _count: { select: { taiSan: true, phongLamViec: true } } },
    });
    if (!kp) throw new NotFoundException('Không tìm thấy khoa phòng.');

    kiemTraQuyenTruyCapKhoaPhong(actor, kp.id, kp.coSoId, kp.tenKhoaPhong);

    if (kp._count.taiSan > 0) {
      throw new ConflictException(
        `Không thể xóa khoa phòng "${kp.tenKhoaPhong}" vì đang có ${kp._count.taiSan} tài sản liên kết.`,
      );
    }

    await this.prisma.khoaPhong.delete({ where: { id } });
    await this.auditLog.ghi({
      nguoiThucHienId: actor.id,
      tenNguoiThucHien: actor.tenDangNhap,
      hanhDong: 'XOA_KHOA_PHONG',
      doiTuong: 'KHOA_PHONG',
      doiTuongId: id,
      diaChiIp: context.ip,
      requestId: context.requestId,
      duLieuTruoc: { maKhoaPhong: kp.maKhoaPhong, tenKhoaPhong: kp.tenKhoaPhong },
    });

    return { daXoa: true };
  }

  async taoPhongLamViec(
    khoaPhongId: string,
    input: { maPhong: string; tenPhong: string },
    actor: NguoiDungXacThuc,
    context: { ip: string | null; requestId: string | null },
  ) {
    const kp = await this.prisma.khoaPhong.findUnique({
      where: { id: khoaPhongId },
      select: { id: true, coSoId: true, tangId: true, ngayLuuTru: true },
    });
    if (!kp || kp.ngayLuuTru !== null) {
      throw new NotFoundException('Không tìm thấy khoa phòng.');
    }
    kiemTraQuyenTruyCapKhoaPhong(actor, kp.id, kp.coSoId);

    const maPhong = input.maPhong.trim().toUpperCase();
    const tenPhong = input.tenPhong.trim();
    if (maPhong.length < 2 || tenPhong.length < 2) {
      throw new BadRequestException('Mã phòng và tên phòng phải có ít nhất 2 ký tự.');
    }

    const exists = await this.prisma.phongLamViec.findUnique({
      where: { khoaPhongId_maPhong: { khoaPhongId, maPhong } },
      select: { id: true },
    });
    if (exists) {
      throw new ConflictException(`Mã phòng ${maPhong} đã tồn tại trong khoa này.`);
    }

    const created = await this.prisma.$transaction(async (tx) => {
      const phong = await tx.phongLamViec.create({
        data: {
          khoaPhongId,
          tangId: kp.tangId,
          maPhong,
          tenPhong,
        },
      });
      const viTri = await tx.viTri.create({
        data: {
          phongLamViecId: phong.id,
          maViTri: `VT-${maPhong}-01`,
          tenViTri: `Dãy bàn chính ${tenPhong}`,
        },
      });
      return { ...phong, viTri: [viTri] };
    });

    await this.auditLog.ghi({
      nguoiThucHienId: actor.id,
      tenNguoiThucHien: actor.tenDangNhap,
      hanhDong: 'TAO_PHONG_LAM_VIEC',
      doiTuong: 'PHONG_LAM_VIEC',
      doiTuongId: created.id,
      diaChiIp: context.ip,
      requestId: context.requestId,
      duLieuSau: { khoaPhongId, maPhong, tenPhong },
    });

    return created;
  }

  async danhSachViTri(user: NguoiDungXacThuc) {
    const scopeWhere = taoDieuKienKhoaPhongTheoPhamVi(user);
    return this.prisma.viTri.findMany({
      where: {
        phongLamViec: {
          khoaPhong: { ngayLuuTru: null, ...scopeWhere },
        },
      },
      include: {
        phongLamViec: {
          include: {
            khoaPhong: { select: { id: true, maKhoaPhong: true, tenKhoaPhong: true } },
            tang: { select: { id: true, tenTang: true } },
          },
        },
        _count: { select: { taiSan: true } },
      },
      orderBy: { tenViTri: 'asc' },
    });
  }
}

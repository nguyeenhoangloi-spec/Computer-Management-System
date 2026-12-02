import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { AuditLogService } from '../../common/audit/audit-log.service';
import type { NguoiDungXacThuc } from '../../common/decorators/auth.decorators';
import { PrismaService } from '../../common/prisma/prisma.service';

@Injectable()
export class VaiTroService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditLog: AuditLogService,
  ) {}

  async danhSachQuyen() {
    return this.prisma.quyen.findMany({
      orderBy: [{ nhomQuyen: 'asc' }, { maQuyen: 'asc' }],
    });
  }

  async danhSachVaiTro() {
    const roles = await this.prisma.vaiTro.findMany({
      orderBy: [{ laHeThong: 'desc' }, { tenVaiTro: 'asc' }],
      include: {
        quyen: { include: { quyen: true } },
        _count: { select: { nguoiDung: true } },
      },
    });

    return roles.map((r) => ({
      id: r.id,
      maVaiTro: r.maVaiTro,
      tenVaiTro: r.tenVaiTro,
      moTa: r.moTa,
      laHeThong: r.laHeThong,
      soNguoiDung: r._count.nguoiDung,
      quyen: r.quyen.map((vq) => vq.quyen),
    }));
  }

  async taoVaiTro(
    input: { maVaiTro: string; tenVaiTro: string; moTa?: string | null; quyenIds?: string[] },
    actor: NguoiDungXacThuc,
    context: { ip: string | null; requestId: string | null },
  ) {
    const tonTai = await this.prisma.vaiTro.findUnique({ where: { maVaiTro: input.maVaiTro } });
    if (tonTai) {
      throw new ConflictException('Mã vai trò đã tồn tại.');
    }

    const created = await this.prisma.$transaction(async (tx) => {
      const vt = await tx.vaiTro.create({
        data: {
          maVaiTro: input.maVaiTro,
          tenVaiTro: input.tenVaiTro,
          moTa: input.moTa ?? null,
          laHeThong: false,
        },
      });
      if (input.quyenIds && input.quyenIds.length > 0) {
        await tx.vaiTroQuyen.createMany({
          data: input.quyenIds.map((quyenId) => ({ vaiTroId: vt.id, quyenId })),
        });
      }
      return vt;
    });

    await this.auditLog.ghi({
      nguoiThucHienId: actor.id,
      tenNguoiThucHien: actor.tenDangNhap,
      hanhDong: 'TAO_VAI_TRO',
      doiTuong: 'VAI_TRO',
      doiTuongId: created.id,
      diaChiIp: context.ip,
      requestId: context.requestId,
      duLieuSau: input,
    });

    return created;
  }

  async capNhatQuyenVaiTro(
    vaiTroId: string,
    quyenIds: string[],
    actor: NguoiDungXacThuc,
    context: { ip: string | null; requestId: string | null },
  ) {
    const role = await this.prisma.vaiTro.findUnique({
      where: { id: vaiTroId },
      include: { quyen: { select: { quyenId: true } } },
    });
    if (!role) throw new NotFoundException('Không tìm thấy vai trò.');

    const quyenTruoc = role.quyen.map((q) => q.quyenId);

    await this.prisma.$transaction(async (tx) => {
      await tx.vaiTroQuyen.deleteMany({ where: { vaiTroId } });
      if (quyenIds.length > 0) {
        await tx.vaiTroQuyen.createMany({
          data: quyenIds.map((quyenId) => ({ vaiTroId, quyenId })),
        });
      }
    });

    await this.auditLog.ghi({
      nguoiThucHienId: actor.id,
      tenNguoiThucHien: actor.tenDangNhap,
      hanhDong: 'THAY_DOI_MA_TRAN_QUYEN',
      doiTuong: 'VAI_TRO',
      doiTuongId: vaiTroId,
      diaChiIp: context.ip,
      requestId: context.requestId,
      duLieuTruoc: { maVaiTro: role.maVaiTro, quyenIds: quyenTruoc },
      duLieuSau: { maVaiTro: role.maVaiTro, quyenIds },
    });

    return { vaiTroId, soQuyenMoi: quyenIds.length };
  }

  async xoaVaiTro(
    vaiTroId: string,
    actor: NguoiDungXacThuc,
    context: { ip: string | null; requestId: string | null },
  ) {
    const role = await this.prisma.vaiTro.findUnique({
      where: { id: vaiTroId },
      include: { _count: { select: { nguoiDung: true } } },
    });
    if (!role) throw new NotFoundException('Không tìm thấy vai trò.');
    if (role.laHeThong) {
      throw new BadRequestException('Không được xóa vai trò mặc định của hệ thống.');
    }
    if (role._count.nguoiDung > 0) {
      throw new ConflictException('Không thể xóa vai trò đang được gán cho người dùng.');
    }

    await this.prisma.vaiTro.delete({ where: { id: vaiTroId } });
    await this.auditLog.ghi({
      nguoiThucHienId: actor.id,
      tenNguoiThucHien: actor.tenDangNhap,
      hanhDong: 'XOA_VAI_TRO',
      doiTuong: 'VAI_TRO',
      doiTuongId: vaiTroId,
      diaChiIp: context.ip,
      requestId: context.requestId,
      duLieuTruoc: { maVaiTro: role.maVaiTro, tenVaiTro: role.tenVaiTro },
    });

    return { daXoa: true };
  }
}

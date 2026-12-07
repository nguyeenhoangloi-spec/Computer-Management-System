import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { MA_VAI_TRO, QUYEN_QUAN_TRI_COT_LOI } from '@qltsbv/types';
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

    const uniqueQuyenIds = [...new Set(quyenIds)];

    // Bao ve quyen quan tri cot loi tren vai tro quan_tri_he_thong tranh khoa chet he thong
    if (role.maVaiTro === MA_VAI_TRO.QUAN_TRI_HE_THONG) {
      const corePerms = await this.prisma.quyen.findMany({
        where: { maQuyen: { in: [...QUYEN_QUAN_TRI_COT_LOI] } },
        select: { id: true, maQuyen: true },
      });
      const missingCore = corePerms.filter((p) => !uniqueQuyenIds.includes(p.id));
      if (missingCore.length > 0) {
        throw new BadRequestException(
          `Vai trò Quản trị hệ thống không được phép gỡ bỏ các quyền cốt lõi: ${missingCore.map((p) => p.maQuyen).join(', ')}.`,
        );
      }
    }

    const quyenTruoc = role.quyen.map((q) => q.quyenId);

    await this.prisma.$transaction(async (tx) => {
      await tx.vaiTroQuyen.deleteMany({ where: { vaiTroId } });
      if (uniqueQuyenIds.length > 0) {
        await tx.vaiTroQuyen.createMany({
          data: uniqueQuyenIds.map((quyenId) => ({ vaiTroId, quyenId })),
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
      duLieuSau: { maVaiTro: role.maVaiTro, quyenIds: uniqueQuyenIds },
    });

    return { vaiTroId, soQuyenMoi: uniqueQuyenIds.length };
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

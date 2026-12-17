import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { laMaVaiTroRoot, laNguoiDungRoot } from '@qltsbv/types';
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

  private async xacThucDanhSachQuyen(quyenIds: string[]): Promise<string[]> {
    const uniqueIds = [...new Set(quyenIds)];
    if (uniqueIds.length === 0) return [];
    const validPerms = await this.prisma.quyen.findMany({
      where: { id: { in: uniqueIds } },
      select: { id: true },
    });
    if (validPerms.length !== uniqueIds.length) {
      throw new BadRequestException('Có mã quyền không tồn tại trong hệ thống.');
    }
    return uniqueIds;
  }

  async taoVaiTro(
    input: { maVaiTro: string; tenVaiTro: string; moTa?: string | null; quyenIds?: string[] },
    actor: NguoiDungXacThuc,
    context: { ip: string | null; requestId: string | null },
  ) {
    if (laMaVaiTroRoot(input.maVaiTro)) {
      throw new BadRequestException(
        'Mã vai trò "root" được dành riêng cho cấp quản trị tối cao của hệ thống.',
      );
    }

    const tonTai = await this.prisma.vaiTro.findUnique({ where: { maVaiTro: input.maVaiTro } });
    if (tonTai) {
      throw new ConflictException('Mã vai trò đã tồn tại.');
    }

    const uniqueQuyenIds = await this.xacThucDanhSachQuyen(input.quyenIds ?? []);

    const created = await this.prisma.$transaction(async (tx) => {
      const vt = await tx.vaiTro.create({
        data: {
          maVaiTro: input.maVaiTro,
          tenVaiTro: input.tenVaiTro,
          moTa: input.moTa ?? null,
          laHeThong: false,
        },
      });
      if (uniqueQuyenIds.length > 0) {
        await tx.vaiTroQuyen.createMany({
          data: uniqueQuyenIds.map((quyenId) => ({ vaiTroId: vt.id, quyenId })),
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

    // Vai tro Root luon giu toan bo quyen he thong va chi Root moi duoc thao tac
    if (laMaVaiTroRoot(role.maVaiTro)) {
      if (!laNguoiDungRoot(actor.vaiTro)) {
        throw new ForbiddenException('Chỉ tài khoản Root mới được phép quản lý vai trò Root.');
      }
      const uniqueRootIds = [...new Set(quyenIds)];
      const allPerms = await this.prisma.quyen.findMany({
        select: { id: true, maQuyen: true },
      });
      const allPermIdSet = new Set(allPerms.map((p) => p.id));
      if (uniqueRootIds.some((id) => !allPermIdSet.has(id))) {
        throw new BadRequestException('Có mã quyền không tồn tại trong hệ thống.');
      }
      const missingPerms = allPerms.filter((p) => !uniqueRootIds.includes(p.id));
      if (missingPerms.length > 0) {
        throw new BadRequestException(
          'Vai trò Root luôn giữ toàn bộ quyền hệ thống, không được phép gỡ bỏ bất kỳ quyền nào.',
        );
      }
    }

    const uniqueQuyenIds = await this.xacThucDanhSachQuyen(quyenIds);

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
    if (laMaVaiTroRoot(role.maVaiTro)) {
      throw new BadRequestException('Không được xóa vai trò Root tối cao của hệ thống.');
    }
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

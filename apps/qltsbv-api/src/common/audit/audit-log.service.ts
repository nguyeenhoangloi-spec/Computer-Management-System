import { Global, Injectable, Module } from '@nestjs/common';
import { KetQuaNhatKy, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { loaiBoDuLieuNhayCam } from '../security/sanitize.util';

export interface GhiNhatKyParams {
  nguoiThucHienId?: string | null;
  tenNguoiThucHien: string;
  hanhDong: string;
  doiTuong: string;
  doiTuongId?: string | null;
  ketQua?: KetQuaNhatKy;
  requestId?: string | null;
  diaChiIp?: string | null;
  duLieuTruoc?: unknown;
  duLieuSau?: unknown;
}

@Injectable()
export class AuditLogService {
  constructor(private readonly prisma: PrismaService) {}

  async ghi(params: GhiNhatKyParams): Promise<void> {
    const truoc = params.duLieuTruoc
      ? (loaiBoDuLieuNhayCam(params.duLieuTruoc) as Prisma.InputJsonValue)
      : Prisma.JsonNull;
    const sau = params.duLieuSau
      ? (loaiBoDuLieuNhayCam(params.duLieuSau) as Prisma.InputJsonValue)
      : Prisma.JsonNull;

    await this.prisma.nhatKyHoatDong.create({
      data: {
        nguoiThucHienId: params.nguoiThucHienId ?? null,
        tenNguoiThucHien: params.tenNguoiThucHien,
        hanhDong: params.hanhDong,
        doiTuong: params.doiTuong,
        doiTuongId: params.doiTuongId ?? null,
        ketQua: params.ketQua ?? KetQuaNhatKy.THANH_CONG,
        requestId: params.requestId ?? null,
        diaChiIp: params.diaChiIp ?? null,
        duLieuTruoc: truoc,
        duLieuSau: sau,
      },
    });
  }
}

@Global()
@Module({
  providers: [AuditLogService],
  exports: [AuditLogService],
})
export class AuditLogModule {}

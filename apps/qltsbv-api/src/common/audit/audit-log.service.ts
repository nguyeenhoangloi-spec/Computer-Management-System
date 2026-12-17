import { Global, Inject, Injectable, Logger, Module } from '@nestjs/common';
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

function catChuoiAnToan(val: string | null | undefined, maxLen: number): string | null {
  if (val === null || val === undefined) return null;
  const clean = (val.includes('\u0000') ? val.split('\u0000').join('') : val).trim();
  if (!clean) return null;
  return clean.length > maxLen ? clean.slice(0, maxLen) : clean;
}

@Injectable()
export class AuditLogService {
  private readonly logger = new Logger(AuditLogService.name);

  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  async ghi(params: GhiNhatKyParams): Promise<void> {
    try {
      const truoc = params.duLieuTruoc
        ? (loaiBoDuLieuNhayCam(params.duLieuTruoc) as Prisma.InputJsonValue)
        : Prisma.JsonNull;
      const sau = params.duLieuSau
        ? (loaiBoDuLieuNhayCam(params.duLieuSau) as Prisma.InputJsonValue)
        : Prisma.JsonNull;

      await this.prisma.nhatKyHoatDong.create({
        data: {
          nguoiThucHienId: params.nguoiThucHienId ?? null,
          tenNguoiThucHien: catChuoiAnToan(params.tenNguoiThucHien, 120) ?? 'he_thong',
          hanhDong: catChuoiAnToan(params.hanhDong, 80) ?? 'KHONG_XAC_DINH',
          doiTuong: catChuoiAnToan(params.doiTuong, 80) ?? 'HE_THONG',
          doiTuongId: catChuoiAnToan(params.doiTuongId, 80),
          ketQua: params.ketQua ?? KetQuaNhatKy.THANH_CONG,
          requestId: catChuoiAnToan(params.requestId, 80),
          diaChiIp: catChuoiAnToan(params.diaChiIp, 64),
          duLieuTruoc: truoc,
          duLieuSau: sau,
        },
      });
    } catch (err) {
      // Co lap loi ghi nhat ky de khong bao gio lam hong giao dich nghiep vu da commit
      this.logger.error(
        `Khong the ghi nhat ky hoat dong [${params.hanhDong}/${params.doiTuong}]: ${
          err instanceof Error ? err.message : 'Unknown error'
        }`,
      );
    }
  }
}

@Global()
@Module({
  providers: [AuditLogService],
  exports: [AuditLogService],
})
export class AuditLogModule {}

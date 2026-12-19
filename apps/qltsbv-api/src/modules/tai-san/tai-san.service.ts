import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, TrangThaiTaiSan } from '@prisma/client';
import { AuditLogService } from '../../common/audit/audit-log.service';
import type { NguoiDungXacThuc } from '../../common/decorators/auth.decorators';
import {
  kiemTraQuyenTruyCapKhoaPhong,
  taoDieuKienTaiSanTheoPhamVi,
} from '../../common/guards/khoa-phong-scope.helper';
import { PrismaService } from '../../common/prisma/prisma.service';
import {
  chuanHoaChuoiQuery,
  chuanHoaPhanTrang,
  kiemTraEnumTuyChon,
  kiemTraUuidTuyChon,
} from '../../common/utils/query-sanitizer.util';

@Injectable()
export class TaiSanService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditLog: AuditLogService,
  ) {}

  async danhSachTaiSan(
    query: {
      trang?: number;
      kichThuocTrang?: number;
      timKiem?: string;
      trangThai?: string;
      nhomTaiSanId?: string;
      khoaPhongId?: string;
    },
    user: NguoiDungXacThuc,
  ) {
    const { trang, kichThuocTrang, skip } = chuanHoaPhanTrang(
      query.trang,
      query.kichThuocTrang,
      25,
      100,
    );
    const timKiem = chuanHoaChuoiQuery(query.timKiem, 'timKiem', 200);
    const trangThai = kiemTraEnumTuyChon(
      query.trangThai,
      Object.values(TrangThaiTaiSan),
      'trangThai',
    );
    const nhomTaiSanId = kiemTraUuidTuyChon(query.nhomTaiSanId, 'nhomTaiSanId');
    const khoaPhongId = kiemTraUuidTuyChon(query.khoaPhongId, 'khoaPhongId');

    const where: Prisma.TaiSanWhereInput = {
      ngayLuuTru: null,
      ...taoDieuKienTaiSanTheoPhamVi(user),
      ...(trangThai ? { trangThai } : {}),
      ...(nhomTaiSanId ? { nhomTaiSanId } : {}),
      ...(khoaPhongId ? { khoaPhongId } : {}),
      ...(timKiem
        ? {
            OR: [
              { maTaiSan: { contains: timKiem, mode: 'insensitive' } },
              { tenTaiSan: { contains: timKiem, mode: 'insensitive' } },
              { serialNumber: { contains: timKiem, mode: 'insensitive' } },
              { nguoiSuDung: { contains: timKiem, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const [tongSo, danhSach] = await this.prisma.$transaction([
      this.prisma.taiSan.count({ where }),
      this.prisma.taiSan.findMany({
        where,
        skip,
        take: kichThuocTrang,
        orderBy: { ngayCapNhat: 'desc' },
        include: {
          nhomTaiSan: { select: { id: true, maNhom: true, tenNhom: true, laMayTinh: true } },
          khoaPhong: { select: { id: true, maKhoaPhong: true, tenKhoaPhong: true } },
          mayTinh: { select: { id: true } },
        },
      }),
    ]);

    return {
      danhSach,
      tongSo,
      trang,
      kichThuocTrang,
      tongTrang: Math.max(1, Math.ceil(tongSo / kichThuocTrang)),
    };
  }

  async danhSachNhom() {
    return this.prisma.nhomTaiSan.findMany({
      orderBy: { tenNhom: 'asc' },
      include: { _count: { select: { taiSan: true } } },
    });
  }

  async taoNhom(
    input: { maNhom: string; tenNhom: string; moTa?: string; laMayTinh?: boolean },
    actor: NguoiDungXacThuc,
    context: { ip: string | null; requestId: string | null },
  ) {
    const ma = input.maNhom.trim().toUpperCase();
    const tonTai = await this.prisma.nhomTaiSan.findUnique({ where: { maNhom: ma } });
    if (tonTai) throw new ConflictException('Mã nhóm tài sản đã tồn tại.');

    const created = await this.prisma.nhomTaiSan.create({
      data: {
        maNhom: ma,
        tenNhom: input.tenNhom.trim(),
        moTa: input.moTa?.trim() || null,
        laMayTinh: Boolean(input.laMayTinh),
      },
    });

    await this.auditLog.ghi({
      nguoiThucHienId: actor.id,
      tenNguoiThucHien: actor.tenDangNhap,
      hanhDong: 'TAO_NHOM_TAI_SAN',
      doiTuong: 'NHOM_TAI_SAN',
      doiTuongId: created.id,
      diaChiIp: context.ip,
      requestId: context.requestId,
      duLieuSau: created,
    });
    return created;
  }

  async chuyenTrangThai(
    taiSanId: string,
    trangThaiMoi: TrangThaiTaiSan,
    lyDo: string,
    actor: NguoiDungXacThuc,
    context: { ip: string | null; requestId: string | null },
  ) {
    const taiSan = await this.prisma.taiSan.findUnique({
      where: { id: taiSanId },
      include: { khoaPhong: { select: { coSoId: true } } },
    });
    if (!taiSan || taiSan.ngayLuuTru !== null) {
      throw new NotFoundException('Không tìm thấy tài sản.');
    }
    kiemTraQuyenTruyCapKhoaPhong(actor, taiSan.khoaPhongId, taiSan.khoaPhong.coSoId);

    if (taiSan.trangThai === trangThaiMoi) {
      throw new BadRequestException('Trạng thái mới phải khác trạng thái hiện tại.');
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.taiSan.update({
        where: { id: taiSanId },
        data: {
          trangThai: trangThaiMoi,
          nguoiCapNhatId: actor.id,
          phienBan: { increment: 1 },
        },
      });
      await tx.lichSuTrangThai.create({
        data: {
          taiSanId,
          trangThaiTruoc: taiSan.trangThai,
          trangThaiSau: trangThaiMoi,
          lyDo: lyDo || 'Cập nhật trạng thái vòng đời',
          nguoiThucHienId: actor.id,
        },
      });
    });

    await this.auditLog.ghi({
      nguoiThucHienId: actor.id,
      tenNguoiThucHien: actor.tenDangNhap,
      hanhDong: 'CHUYEN_TRANG_THAI_TAI_SAN',
      doiTuong: 'TAI_SAN',
      doiTuongId: taiSanId,
      diaChiIp: context.ip,
      requestId: context.requestId,
      duLieuTruoc: { trangThai: taiSan.trangThai },
      duLieuSau: { trangThai: trangThaiMoi, lyDo },
    });

    return { id: taiSanId, trangThai: trangThaiMoi };
  }

  async luuTruMem(
    taiSanId: string,
    lyDo: string,
    actor: NguoiDungXacThuc,
    context: { ip: string | null; requestId: string | null },
  ) {
    const taiSan = await this.prisma.taiSan.findUnique({
      where: { id: taiSanId },
      include: { khoaPhong: { select: { coSoId: true } } },
    });
    if (!taiSan || taiSan.ngayLuuTru !== null) {
      throw new NotFoundException('Không tìm thấy tài sản.');
    }
    kiemTraQuyenTruyCapKhoaPhong(actor, taiSan.khoaPhongId, taiSan.khoaPhong.coSoId);

    await this.prisma.taiSan.update({
      where: { id: taiSanId },
      data: {
        ngayLuuTru: new Date(),
        nguoiCapNhatId: actor.id,
        phienBan: { increment: 1 },
        ghiChuKyThuat: lyDo
          ? `${taiSan.ghiChuKyThuat ? `${taiSan.ghiChuKyThuat}\n` : ''}[Lưu trữ] ${lyDo}`
          : taiSan.ghiChuKyThuat,
      },
    });

    await this.auditLog.ghi({
      nguoiThucHienId: actor.id,
      tenNguoiThucHien: actor.tenDangNhap,
      hanhDong: 'LUU_TRU_TAI_SAN',
      doiTuong: 'TAI_SAN',
      doiTuongId: taiSanId,
      diaChiIp: context.ip,
      requestId: context.requestId,
      duLieuTruoc: { maTaiSan: taiSan.maTaiSan, trangThai: taiSan.trangThai },
      duLieuSau: { ngayLuuTru: new Date().toISOString(), lyDo },
    });

    return { id: taiSanId, daLuuTru: true };
  }
}

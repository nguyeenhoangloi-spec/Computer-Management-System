import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { KetQuaNhatKy, PhamViDuLieu } from '@prisma/client';
import { AuditLogService } from '../../common/audit/audit-log.service';
import type { NguoiDungXacThuc } from '../../common/decorators/auth.decorators';
import { PrismaService } from '../../common/prisma/prisma.service';
import { PasswordService } from '../../common/security/password.service';

@Injectable()
export class NguoiDungService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly passwordService: PasswordService,
    private readonly auditLog: AuditLogService,
  ) {}

  async danhSach(query: { trang?: number; kichThuocTrang?: number; timKiem?: string }) {
    const trang = Math.max(1, Number(query.trang ?? 1));
    const kichThuocTrang = Math.min(100, Math.max(1, Number(query.kichThuocTrang ?? 20)));
    const timKiem = query.timKiem?.trim();

    const where = {
      ngayLuuTru: null,
      ...(timKiem
        ? {
            OR: [
              { tenDangNhap: { contains: timKiem, mode: 'insensitive' as const } },
              { hoTen: { contains: timKiem, mode: 'insensitive' as const } },
              { email: { contains: timKiem, mode: 'insensitive' as const } },
            ],
          }
        : {}),
    };

    const [tongSo, rows] = await this.prisma.$transaction([
      this.prisma.nguoiDung.count({ where }),
      this.prisma.nguoiDung.findMany({
        where,
        skip: (trang - 1) * kichThuocTrang,
        take: kichThuocTrang,
        orderBy: { ngayTao: 'desc' },
        select: {
          id: true,
          tenDangNhap: true,
          hoTen: true,
          email: true,
          chucDanh: true,
          dangHoatDong: true,
          daKhoa: true,
          mfaDaBat: true,
          phamViDuLieu: true,
          lanDangNhapCuoi: true,
          ngayTao: true,
          vaiTro: {
            select: {
              vaiTro: { select: { id: true, maVaiTro: true, tenVaiTro: true } },
            },
          },
          phamViKhoaPhong: {
            select: {
              khoaPhong: { select: { id: true, maKhoaPhong: true, tenKhoaPhong: true } },
            },
          },
        },
      }),
    ]);

    return {
      danhSach: rows.map((u) => ({
        ...u,
        vaiTro: u.vaiTro.map((v) => v.vaiTro),
        khoaPhongPhamVi: u.phamViKhoaPhong
          .map((p) => p.khoaPhong)
          .filter((k): k is NonNullable<typeof k> => Boolean(k)),
      })),
      tongSo,
      trang,
      kichThuocTrang,
      tongTrang: Math.max(1, Math.ceil(tongSo / kichThuocTrang)),
    };
  }

  async taoMoi(
    input: {
      tenDangNhap: string;
      hoTen: string;
      email: string;
      matKhau: string;
      chucDanh?: string | null;
      phamViDuLieu: string;
      vaiTroIds: string[];
      khoaPhongIds?: string[];
    },
    actor: NguoiDungXacThuc,
    context: { ip: string | null; requestId: string | null },
  ) {
    const tonTai = await this.prisma.nguoiDung.findFirst({
      where: { OR: [{ tenDangNhap: input.tenDangNhap }, { email: input.email }] },
      select: { id: true },
    });
    if (tonTai) {
      throw new ConflictException('Tên đăng nhập hoặc email đã được sử dụng.');
    }

    const matKhauHash = await this.passwordService.bamMatKhau(input.matKhau);

    const created = await this.prisma.$transaction(async (tx) => {
      const user = await tx.nguoiDung.create({
        data: {
          tenDangNhap: input.tenDangNhap,
          hoTen: input.hoTen,
          email: input.email,
          matKhauHash,
          chucDanh: input.chucDanh ?? null,
          phamViDuLieu: input.phamViDuLieu as PhamViDuLieu,
          nguoiTaoId: actor.id,
        },
      });

      await tx.nguoiDungVaiTro.createMany({
        data: input.vaiTroIds.map((vaiTroId) => ({ nguoiDungId: user.id, vaiTroId })),
      });

      if (input.khoaPhongIds && input.khoaPhongIds.length > 0) {
        await tx.phamViKhoaPhong.createMany({
          data: input.khoaPhongIds.map((khoaPhongId) => ({
            nguoiDungId: user.id,
            khoaPhongId,
          })),
        });
      }

      return user;
    });

    await this.auditLog.ghi({
      nguoiThucHienId: actor.id,
      tenNguoiThucHien: actor.tenDangNhap,
      hanhDong: 'TAO_TAI_KHOAN',
      doiTuong: 'NGUOI_DUNG',
      doiTuongId: created.id,
      ketQua: KetQuaNhatKy.THANH_CONG,
      diaChiIp: context.ip,
      requestId: context.requestId,
      duLieuSau: {
        tenDangNhap: created.tenDangNhap,
        hoTen: created.hoTen,
        phamViDuLieu: created.phamViDuLieu,
        vaiTroIds: input.vaiTroIds,
      },
    });

    return {
      id: created.id,
      tenDangNhap: created.tenDangNhap,
      hoTen: created.hoTen,
      email: created.email,
    };
  }

  async capNhat(
    id: string,
    input: {
      hoTen?: string;
      email?: string;
      chucDanh?: string | null;
      dangHoatDong?: boolean;
      daKhoa?: boolean;
      phamViDuLieu?: string;
      vaiTroIds?: string[];
      khoaPhongIds?: string[];
    },
    actor: NguoiDungXacThuc,
    context: { ip: string | null; requestId: string | null },
  ) {
    const existing = await this.prisma.nguoiDung.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Không tìm thấy tài khoản người dùng.');

    await this.prisma.$transaction(async (tx) => {
      await tx.nguoiDung.update({
        where: { id },
        data: {
          ...(input.hoTen !== undefined ? { hoTen: input.hoTen } : {}),
          ...(input.email !== undefined ? { email: input.email } : {}),
          ...(input.chucDanh !== undefined ? { chucDanh: input.chucDanh } : {}),
          ...(input.dangHoatDong !== undefined ? { dangHoatDong: input.dangHoatDong } : {}),
          ...(input.daKhoa !== undefined
            ? {
                daKhoa: input.daKhoa,
                khoaDenLuc: null,
                soLanDangNhapSai: input.daKhoa ? existing.soLanDangNhapSai : 0,
              }
            : {}),
          ...(input.phamViDuLieu !== undefined
            ? { phamViDuLieu: input.phamViDuLieu as PhamViDuLieu }
            : {}),
          nguoiCapNhatId: actor.id,
        },
      });

      if (input.vaiTroIds) {
        await tx.nguoiDungVaiTro.deleteMany({ where: { nguoiDungId: id } });
        await tx.nguoiDungVaiTro.createMany({
          data: input.vaiTroIds.map((vaiTroId) => ({ nguoiDungId: id, vaiTroId })),
        });
      }

      if (input.khoaPhongIds) {
        await tx.phamViKhoaPhong.deleteMany({ where: { nguoiDungId: id } });
        if (input.khoaPhongIds.length > 0) {
          await tx.phamViKhoaPhong.createMany({
            data: input.khoaPhongIds.map((khoaPhongId) => ({
              nguoiDungId: id,
              khoaPhongId,
            })),
          });
        }
      }

      if (input.daKhoa === true || input.dangHoatDong === false) {
        await tx.phienDangNhap.updateMany({
          where: { nguoiDungId: id, daThuHoiLuc: null },
          data: { daThuHoiLuc: new Date(), lyDoThuHoi: 'QUAN_TRI_KHOA_TAI_KHOAN' },
        });
      }
    });

    await this.auditLog.ghi({
      nguoiThucHienId: actor.id,
      tenNguoiThucHien: actor.tenDangNhap,
      hanhDong: input.daKhoa ? 'KHOA_TAI_KHOAN' : 'CAP_NHAT_NGUOI_DUNG',
      doiTuong: 'NGUOI_DUNG',
      doiTuongId: id,
      diaChiIp: context.ip,
      requestId: context.requestId,
      duLieuTruoc: {
        hoTen: existing.hoTen,
        daKhoa: existing.daKhoa,
        dangHoatDong: existing.dangHoatDong,
        phamViDuLieu: existing.phamViDuLieu,
      },
      duLieuSau: input,
    });

    return { id, daCapNhat: true };
  }
}

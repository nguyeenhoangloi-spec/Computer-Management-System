import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CheDoQuyenRieng as PrismaCheDoQuyenRieng, KetQuaNhatKy, PhamViDuLieu } from '@prisma/client';
import {
  CHE_DO_MAT_KHAU_KHOI_TAO,
  CHE_DO_QUYEN_RIENG,
  KHOA_CAU_HINH_PHAN_QUYEN,
  MA_VAI_TRO,
  MAT_KHAU_MAC_DINH_FALLBACK,
  PHAM_VI_DU_LIEU,
  QUYEN_QUAN_TRI_COT_LOI,
  laMaVaiTroRoot,
  laNguoiDungRoot,
  type CheDoMatKhauKhoiTao,
  type CheDoQuyenRieng,
  type PhieuBanGiaoTaiKhoan,
} from '@qltsbv/types';
import { randomInt } from 'node:crypto';
import { AuditLogService } from '../../common/audit/audit-log.service';
import type { NguoiDungXacThuc } from '../../common/decorators/auth.decorators';
import { tinhQuyenHieuLuc } from '../../common/guards/phan-quyen-effective.helper';
import { PrismaService } from '../../common/prisma/prisma.service';
import { PasswordService } from '../../common/security/password.service';
import {
  chuanHoaChuoiQuery,
  chuanHoaPhanTrang,
} from '../../common/utils/query-sanitizer.util';

function taoMatKhauManhNgauNhien(doDai = 14): string {
  const upper = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const lower = 'abcdefghijkmnopqrstuvwxyz';
  const digits = '23456789';
  const symbols = '@#$!%&*?';
  const all = upper + lower + digits + symbols;

  const chars = [
    upper[randomInt(upper.length)]!,
    lower[randomInt(lower.length)]!,
    digits[randomInt(digits.length)]!,
    symbols[randomInt(symbols.length)]!,
  ];
  while (chars.length < doDai) {
    chars.push(all[randomInt(all.length)]!);
  }
  for (let i = chars.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    const tmp = chars[i]!;
    chars[i] = chars[j]!;
    chars[j] = tmp;
  }
  return chars.join('');
}

@Injectable()
export class NguoiDungService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly passwordService: PasswordService,
    private readonly auditLog: AuditLogService,
  ) {}

  private async layChinhSachMatKhauMacDinh(): Promise<{
    matKhauMacDinh: string;
    buocDoiMatKhauMacDinh: boolean;
  }> {
    const rows = await this.prisma.cauHinhHeThong.findMany({
      where: {
        khoaCauHinh: {
          in: [
            KHOA_CAU_HINH_PHAN_QUYEN.MAT_KHAU_MAC_DINH_TAI_KHOAN,
            KHOA_CAU_HINH_PHAN_QUYEN.BUOC_DOI_MAT_KHAU_LAN_DAU,
          ],
        },
      },
      select: { khoaCauHinh: true, giaTri: true },
    });
    const map = new Map(rows.map((r) => [r.khoaCauHinh, r.giaTri]));
    const rawPw = map.get(KHOA_CAU_HINH_PHAN_QUYEN.MAT_KHAU_MAC_DINH_TAI_KHOAN)?.trim();
    const rawForce = map.get(KHOA_CAU_HINH_PHAN_QUYEN.BUOC_DOI_MAT_KHAU_LAN_DAU)?.trim();

    return {
      matKhauMacDinh: rawPw && rawPw.length >= 6 ? rawPw : MAT_KHAU_MAC_DINH_FALLBACK,
      buocDoiMatKhauMacDinh: rawForce === undefined ? true : rawForce !== 'false',
    };
  }

  async layDuLieuThamChieu() {
    const [vaiTro, quyen, khoaPhong, coSo, chinhSach] = await Promise.all([
      this.prisma.vaiTro.findMany({
        orderBy: [{ laHeThong: 'desc' }, { tenVaiTro: 'asc' }],
        include: {
          quyen: {
            include: {
              quyen: { select: { id: true, maQuyen: true, tenQuyen: true, nhomQuyen: true } },
            },
          },
        },
      }),
      this.prisma.quyen.findMany({
        orderBy: [{ nhomQuyen: 'asc' }, { maQuyen: 'asc' }],
      }),
      this.prisma.khoaPhong.findMany({
        where: { ngayLuuTru: null },
        orderBy: { tenKhoaPhong: 'asc' },
        select: { id: true, maKhoaPhong: true, tenKhoaPhong: true, coSoId: true },
      }),
      this.prisma.coSo.findMany({
        orderBy: { tenCoSo: 'asc' },
        select: { id: true, maCoSo: true, tenCoSo: true },
      }),
      this.layChinhSachMatKhauMacDinh(),
    ]);

    return {
      vaiTro: vaiTro.map((r) => ({
        id: r.id,
        maVaiTro: r.maVaiTro,
        tenVaiTro: r.tenVaiTro,
        moTa: r.moTa,
        laHeThong: r.laHeThong,
        quyen: r.quyen.map((q) => q.quyen),
      })),
      quyen,
      khoaPhong,
      coSo,
      cauHinhMatKhau: {
        doDaiMatKhauMacDinh: chinhSach.matKhauMacDinh.length,
        buocDoiMatKhauMacDinh: chinhSach.buocDoiMatKhauMacDinh,
      },
    };
  }

  async danhSach(query: { trang?: number; kichThuocTrang?: number; timKiem?: string }) {
    const { trang, kichThuocTrang, skip } = chuanHoaPhanTrang(
      query.trang,
      query.kichThuocTrang,
      20,
      100,
    );
    const timKiem = chuanHoaChuoiQuery(query.timKiem, 'timKiem', 200);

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

    const now = new Date();
    const [tongSo, rows] = await this.prisma.$transaction([
      this.prisma.nguoiDung.count({ where }),
      this.prisma.nguoiDung.findMany({
        where,
        skip,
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
          buocDoiMatKhau: true,
          phamViDuLieu: true,
          lanDangNhapCuoi: true,
          ngayTao: true,
          vaiTro: {
            select: {
              vaiTro: {
                select: {
                  id: true,
                  maVaiTro: true,
                  tenVaiTro: true,
                  quyen: { select: { quyen: { select: { maQuyen: true } } } },
                },
              },
            },
          },
          quyenRieng: {
            include: {
              quyen: { select: { id: true, maQuyen: true, tenQuyen: true, nhomQuyen: true } },
            },
            orderBy: { ngayCapNhat: 'desc' },
          },
          phamViKhoaPhong: {
            select: {
              khoaPhong: { select: { id: true, maKhoaPhong: true, tenKhoaPhong: true } },
              coSo: { select: { id: true, maCoSo: true, tenCoSo: true } },
            },
          },
          _count: {
            select: {
              phienDangNhap: {
                where: { daThuHoiLuc: null, hetHanLuc: { gt: now } },
              },
            },
          },
        },
      }),
    ]);

    return {
      danhSach: rows.map((u) => {
        const rolePermSet = new Set<string>();
        const vaiTro = u.vaiTro.map((v) => {
          for (const q of v.vaiTro.quyen) rolePermSet.add(q.quyen.maQuyen);
          return {
            id: v.vaiTro.id,
            maVaiTro: v.vaiTro.maVaiTro,
            tenVaiTro: v.vaiTro.tenVaiTro,
          };
        });
        const quyenRieng = u.quyenRieng.map((qr) => ({
          quyenId: qr.quyenId,
          maQuyen: qr.quyen.maQuyen,
          tenQuyen: qr.quyen.tenQuyen,
          nhomQuyen: qr.quyen.nhomQuyen,
          cheDo: qr.cheDo as CheDoQuyenRieng,
          lyDo: qr.lyDo ?? null,
          ngayCapNhat: qr.ngayCapNhat.toISOString(),
        }));
        const laRoot = laNguoiDungRoot(vaiTro);
        const quyenHieuLuc = tinhQuyenHieuLuc(rolePermSet, quyenRieng, { laRoot });
        const coSoMap = new Map<string, { id: string; maCoSo: string; tenCoSo: string }>();
        for (const p of u.phamViKhoaPhong) {
          if (p.coSo) coSoMap.set(p.coSo.id, p.coSo);
        }

        return {
          id: u.id,
          tenDangNhap: u.tenDangNhap,
          hoTen: u.hoTen,
          email: u.email,
          chucDanh: u.chucDanh,
          dangHoatDong: u.dangHoatDong,
          daKhoa: u.daKhoa,
          mfaDaBat: u.mfaDaBat,
          buocDoiMatKhau: u.buocDoiMatKhau,
          phamViDuLieu: laRoot ? PhamViDuLieu.TOAN_BENH_VIEN : u.phamViDuLieu,
          lanDangNhapCuoi: u.lanDangNhapCuoi,
          ngayTao: u.ngayTao,
          vaiTro,
          quyenTuVaiTro: laRoot ? quyenHieuLuc : [...rolePermSet].sort(),
          quyenRieng,
          soQuyenHieuLuc: quyenHieuLuc.length,
          soQuyenCapThem: quyenRieng.filter((q) => q.cheDo === CHE_DO_QUYEN_RIENG.CAP_THEM).length,
          soQuyenThuHoi: quyenRieng.filter((q) => q.cheDo === CHE_DO_QUYEN_RIENG.THU_HOI).length,
          soPhienHoatDong: u._count.phienDangNhap,
          khoaPhongPhamVi: u.phamViKhoaPhong
            .map((p) => p.khoaPhong)
            .filter((k): k is NonNullable<typeof k> => Boolean(k)),
          coSoPhamVi: [...coSoMap.values()],
        };
      }),
      tongSo,
      trang,
      kichThuocTrang,
      tongTrang: Math.max(1, Math.ceil(tongSo / kichThuocTrang)),
    };
  }

  private async giaiQuyetMatKhauKhoiTao(
    cheDo: CheDoMatKhauKhoiTao,
    matKhauTuyChon?: string,
    buocDoiMatKhauInput?: boolean,
  ): Promise<{ matKhauThucTe: string; buocDoiMatKhau: boolean }> {
    const chinhSach = await this.layChinhSachMatKhauMacDinh();
    let matKhauThucTe: string;

    if (cheDo === CHE_DO_MAT_KHAU_KHOI_TAO.MAC_DINH) {
      matKhauThucTe = chinhSach.matKhauMacDinh;
    } else if (cheDo === CHE_DO_MAT_KHAU_KHOI_TAO.NGAU_NHIEN) {
      matKhauThucTe = taoMatKhauManhNgauNhien(14);
    } else {
      const trimmed = (matKhauTuyChon ?? '').trim();
      if (trimmed.length < 6) {
        throw new BadRequestException('Mật khẩu khởi tạo tối thiểu 6 ký tự.');
      }
      matKhauThucTe = trimmed;
    }

    const buocDoiMatKhau =
      buocDoiMatKhauInput !== undefined
        ? buocDoiMatKhauInput
        : cheDo === CHE_DO_MAT_KHAU_KHOI_TAO.MAC_DINH
          ? true
          : chinhSach.buocDoiMatKhauMacDinh;

    return { matKhauThucTe, buocDoiMatKhau };
  }

  private async taoPhieuBanGiao(
    userId: string,
    matKhauKhoiTao: string,
    cheDoMatKhau: CheDoMatKhauKhoiTao,
  ): Promise<PhieuBanGiaoTaiKhoan> {
    const user = await this.prisma.nguoiDung.findUniqueOrThrow({
      where: { id: userId },
      include: {
        vaiTro: {
          include: {
            vaiTro: { select: { id: true, maVaiTro: true, tenVaiTro: true } },
          },
        },
        phamViKhoaPhong: {
          include: {
            khoaPhong: { select: { id: true, maKhoaPhong: true, tenKhoaPhong: true } },
            coSo: { select: { id: true, maCoSo: true, tenCoSo: true } },
          },
        },
      },
    });

    const coSoMap = new Map<string, { id: string; maCoSo: string; tenCoSo: string }>();
    for (const pv of user.phamViKhoaPhong) {
      if (pv.coSo) coSoMap.set(pv.coSo.id, pv.coSo);
    }

    return {
      id: user.id,
      tenDangNhap: user.tenDangNhap,
      hoTen: user.hoTen,
      email: user.email,
      chucDanh: user.chucDanh,
      matKhauKhoiTao,
      cheDoMatKhau,
      buocDoiMatKhau: user.buocDoiMatKhau,
      phamViDuLieu: user.phamViDuLieu,
      vaiTro: user.vaiTro.map((v) => v.vaiTro),
      khoaPhongPhamVi: user.phamViKhoaPhong
        .map((p) => p.khoaPhong)
        .filter((k): k is NonNullable<typeof k> => Boolean(k)),
      coSoPhamVi: [...coSoMap.values()],
      thoiDiemTao: new Date().toISOString(),
    };
  }

  private async taoDanhSachBanGhiPhamVi(
    nguoiDungId: string,
    phamViDuLieu: PhamViDuLieu,
    khoaPhongIds?: string[],
    coSoIds?: string[],
  ): Promise<Array<{ nguoiDungId: string; khoaPhongId: string | null; coSoId: string | null }>> {
    if (phamViDuLieu === PHAM_VI_DU_LIEU.TOAN_BENH_VIEN) {
      return [];
    }
    if (phamViDuLieu === PHAM_VI_DU_LIEU.THEO_CO_SO) {
      const uniqueCoSo = [...new Set(coSoIds ?? [])];
      if (uniqueCoSo.length === 0) {
        throw new BadRequestException('Cần chọn ít nhất 1 cơ sở cho phạm vi theo cơ sở.');
      }
      const valid = await this.prisma.coSo.findMany({
        where: { id: { in: uniqueCoSo } },
        select: { id: true },
      });
      if (valid.length !== uniqueCoSo.length) {
        throw new BadRequestException('Có cơ sở không hợp lệ trong danh sách phạm vi.');
      }
      return uniqueCoSo.map((coSoId) => ({
        nguoiDungId,
        khoaPhongId: null,
        coSoId,
      }));
    }

    const uniqueKhoa = [...new Set(khoaPhongIds ?? [])];
    if (uniqueKhoa.length === 0) {
      throw new BadRequestException('Cần chọn ít nhất 1 khoa phòng cho phạm vi theo khoa phòng.');
    }
    const validDepts = await this.prisma.khoaPhong.findMany({
      where: { id: { in: uniqueKhoa }, ngayLuuTru: null },
      select: { id: true, coSoId: true },
    });
    if (validDepts.length !== uniqueKhoa.length) {
      throw new BadRequestException('Có khoa phòng không hợp lệ trong danh sách phạm vi.');
    }
    return validDepts.map((d) => ({
      nguoiDungId,
      khoaPhongId: d.id,
      coSoId: d.coSoId,
    }));
  }

  async taoMoi(
    input: {
      tenDangNhap: string;
      hoTen: string;
      email: string;
      cheDoMatKhau?: string;
      matKhau?: string;
      buocDoiMatKhau?: boolean;
      chucDanh?: string | null;
      phamViDuLieu: string;
      vaiTroIds: string[];
      khoaPhongIds?: string[];
      coSoIds?: string[];
    },
    actor: NguoiDungXacThuc,
    context: { ip: string | null; requestId: string | null },
  ): Promise<PhieuBanGiaoTaiKhoan> {
    const tenDangNhap = input.tenDangNhap.trim();
    const email = input.email.trim().toLowerCase();
    const tonTai = await this.prisma.nguoiDung.findFirst({
      where: {
        OR: [
          { tenDangNhap: { equals: tenDangNhap, mode: 'insensitive' } },
          { email: { equals: email, mode: 'insensitive' } },
        ],
      },
      select: { id: true },
    });
    if (tonTai) {
      throw new ConflictException('Tên đăng nhập hoặc email đã được sử dụng.');
    }

    const uniqueVaiTroIds = [...new Set(input.vaiTroIds)];
    const validRoles = await this.prisma.vaiTro.findMany({
      where: { id: { in: uniqueVaiTroIds } },
      select: { id: true, maVaiTro: true },
    });
    if (validRoles.length !== uniqueVaiTroIds.length) {
      throw new BadRequestException('Có vai trò không tồn tại trong hệ thống.');
    }

    const ganVaiTroRoot = validRoles.some((r) => laMaVaiTroRoot(r.maVaiTro));
    if (ganVaiTroRoot && !laNguoiDungRoot(actor.vaiTro)) {
      throw new ForbiddenException('Chỉ tài khoản Root mới được phép gán vai trò Root.');
    }

    const cheDoMatKhau = (input.cheDoMatKhau ??
      CHE_DO_MAT_KHAU_KHOI_TAO.MAC_DINH) as CheDoMatKhauKhoiTao;
    const { matKhauThucTe, buocDoiMatKhau } = await this.giaiQuyetMatKhauKhoiTao(
      cheDoMatKhau,
      input.matKhau,
      input.buocDoiMatKhau,
    );
    const matKhauHash = await this.passwordService.bamMatKhau(matKhauThucTe);

    const phamViDuLieu = ganVaiTroRoot
      ? PhamViDuLieu.TOAN_BENH_VIEN
      : (input.phamViDuLieu as PhamViDuLieu);
    const scopePreview = await this.taoDanhSachBanGhiPhamVi(
      '00000000-0000-0000-0000-000000000000',
      phamViDuLieu,
      input.khoaPhongIds,
      input.coSoIds,
    );

    const created = await this.prisma.$transaction(async (tx) => {
      const user = await tx.nguoiDung.create({
        data: {
          tenDangNhap,
          hoTen: input.hoTen.trim(),
          email,
          matKhauHash,
          buocDoiMatKhau,
          chucDanh: input.chucDanh?.trim() || null,
          phamViDuLieu,
          nguoiTaoId: actor.id,
        },
      });

      await tx.nguoiDungVaiTro.createMany({
        data: uniqueVaiTroIds.map((vaiTroId) => ({ nguoiDungId: user.id, vaiTroId })),
      });

      if (scopePreview.length > 0) {
        await tx.phamViKhoaPhong.createMany({
          data: scopePreview.map((row) => ({
            nguoiDungId: user.id,
            khoaPhongId: row.khoaPhongId,
            coSoId: row.coSoId,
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
        cheDoMatKhau,
        buocDoiMatKhau,
        vaiTro: validRoles.map((r) => r.maVaiTro),
        soKhoaPhong: input.khoaPhongIds?.length ?? 0,
        soCoSo: input.coSoIds?.length ?? 0,
      },
    });

    return this.taoPhieuBanGiao(created.id, matKhauThucTe, cheDoMatKhau);
  }

  private async kiemTraChongMatRootCuoiCung(targetUserId: string, nextVaiTroIds?: string[]) {
    const rootRole = await this.prisma.vaiTro.findUnique({
      where: { maVaiTro: MA_VAI_TRO.ROOT },
      select: { id: true },
    });
    if (!rootRole) return;

    const targetHasRoot = await this.prisma.nguoiDungVaiTro.findUnique({
      where: { nguoiDungId_vaiTroId: { nguoiDungId: targetUserId, vaiTroId: rootRole.id } },
      select: { nguoiDungId: true },
    });
    if (!targetHasRoot) return;

    const seMatRoot =
      nextVaiTroIds !== undefined ? !nextVaiTroIds.includes(rootRole.id) : true;
    if (!seMatRoot) return;

    const otherActiveRoots = await this.prisma.nguoiDung.count({
      where: {
        id: { not: targetUserId },
        dangHoatDong: true,
        daKhoa: false,
        ngayLuuTru: null,
        vaiTro: { some: { vaiTroId: rootRole.id } },
      },
    });
    if (otherActiveRoots === 0) {
      throw new BadRequestException(
        'Hệ thống phải còn ít nhất 1 tài khoản Root đang hoạt động. Không thể khóa, vô hiệu hóa hoặc gỡ vai trò của tài khoản Root cuối cùng.',
      );
    }
  }

  async capNhat(
    id: string,
    input: {
      hoTen?: string;
      email?: string;
      chucDanh?: string | null;
      dangHoatDong?: boolean;
      daKhoa?: boolean;
      buocDoiMatKhau?: boolean;
      phamViDuLieu?: string;
      vaiTroIds?: string[];
      khoaPhongIds?: string[];
      coSoIds?: string[];
    },
    actor: NguoiDungXacThuc,
    context: { ip: string | null; requestId: string | null },
  ) {
    const existing = await this.prisma.nguoiDung.findUnique({
      where: { id },
      include: {
        vaiTro: { include: { vaiTro: { select: { id: true, maVaiTro: true } } } },
        phamViKhoaPhong: { select: { khoaPhongId: true, coSoId: true } },
      },
    });
    if (!existing || existing.ngayLuuTru !== null) {
      throw new NotFoundException('Không tìm thấy tài khoản người dùng.');
    }

    const mucTieuLaRoot = (existing.vaiTro ?? []).some((v) => laMaVaiTroRoot(v.vaiTro.maVaiTro));
    if (mucTieuLaRoot && !laNguoiDungRoot(actor.vaiTro)) {
      throw new ForbiddenException('Chỉ tài khoản Root mới được phép chỉnh sửa tài khoản Root.');
    }

    if (id === actor.id && (input.daKhoa === true || input.dangHoatDong === false)) {
      throw new BadRequestException('Không thể tự khóa hoặc vô hiệu hóa tài khoản đang đăng nhập.');
    }

    if (input.daKhoa === true || input.dangHoatDong === false) {
      await this.kiemTraChongMatRootCuoiCung(id);
    }
    let coVaiTroRootMoi = mucTieuLaRoot;
    if (input.vaiTroIds) {
      const uniqueRoles = [...new Set(input.vaiTroIds)];
      const validRoles = await this.prisma.vaiTro.findMany({
        where: { id: { in: uniqueRoles } },
        select: { id: true, maVaiTro: true },
      });
      if (validRoles.length !== uniqueRoles.length) {
        throw new BadRequestException('Có vai trò không tồn tại trong hệ thống.');
      }
      coVaiTroRootMoi = validRoles.some((r) => laMaVaiTroRoot(r.maVaiTro));
      if (coVaiTroRootMoi && !laNguoiDungRoot(actor.vaiTro)) {
        throw new ForbiddenException('Chỉ tài khoản Root mới được phép gán vai trò Root.');
      }
      await this.kiemTraChongMatRootCuoiCung(id, uniqueRoles);
    }

    if (input.email && input.email.trim().toLowerCase() !== existing.email.toLowerCase()) {
      const dup = await this.prisma.nguoiDung.findFirst({
        where: {
          id: { not: id },
          email: { equals: input.email.trim().toLowerCase(), mode: 'insensitive' },
        },
        select: { id: true },
      });
      if (dup) throw new ConflictException('Email đã được sử dụng bởi tài khoản khác.');
    }

    const phamViMoi = coVaiTroRootMoi
      ? PhamViDuLieu.TOAN_BENH_VIEN
      : ((input.phamViDuLieu ?? existing.phamViDuLieu) as PhamViDuLieu);
    const canCapNhatPhamVi =
      coVaiTroRootMoi ||
      input.phamViDuLieu !== undefined ||
      input.khoaPhongIds !== undefined ||
      input.coSoIds !== undefined;

    let scopeRows: Array<{
      nguoiDungId: string;
      khoaPhongId: string | null;
      coSoId: string | null;
    }> | null = null;
    if (canCapNhatPhamVi) {
      const nextKhoaIds =
        input.khoaPhongIds ??
        existing.phamViKhoaPhong
          .map((p) => p.khoaPhongId)
          .filter((v): v is string => Boolean(v));
      const nextCoSoIds =
        input.coSoIds ??
        existing.phamViKhoaPhong.map((p) => p.coSoId).filter((v): v is string => Boolean(v));
      scopeRows = await this.taoDanhSachBanGhiPhamVi(id, phamViMoi, nextKhoaIds, nextCoSoIds);
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.nguoiDung.update({
        where: { id },
        data: {
          ...(input.hoTen !== undefined ? { hoTen: input.hoTen.trim() } : {}),
          ...(input.email !== undefined ? { email: input.email.trim().toLowerCase() } : {}),
          ...(input.chucDanh !== undefined ? { chucDanh: input.chucDanh?.trim() || null } : {}),
          ...(input.dangHoatDong !== undefined ? { dangHoatDong: input.dangHoatDong } : {}),
          ...(input.buocDoiMatKhau !== undefined ? { buocDoiMatKhau: input.buocDoiMatKhau } : {}),
          ...(input.daKhoa !== undefined
            ? {
                daKhoa: input.daKhoa,
                khoaDenLuc: null,
                soLanDangNhapSai: input.daKhoa ? existing.soLanDangNhapSai : 0,
              }
            : {}),
          ...(coVaiTroRootMoi || input.phamViDuLieu !== undefined
            ? { phamViDuLieu: phamViMoi }
            : {}),
          nguoiCapNhatId: actor.id,
        },
      });

      if (input.vaiTroIds) {
        const uniqueRoles = [...new Set(input.vaiTroIds)];
        await tx.nguoiDungVaiTro.deleteMany({ where: { nguoiDungId: id } });
        await tx.nguoiDungVaiTro.createMany({
          data: uniqueRoles.map((vaiTroId) => ({ nguoiDungId: id, vaiTroId })),
        });
      }

      if (scopeRows !== null) {
        await tx.phamViKhoaPhong.deleteMany({ where: { nguoiDungId: id } });
        if (scopeRows.length > 0) {
          await tx.phamViKhoaPhong.createMany({ data: scopeRows });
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
      hanhDong:
        input.daKhoa === true
          ? 'KHOA_TAI_KHOAN'
          : input.daKhoa === false
            ? 'MO_KHOA_TAI_KHOAN'
            : 'CAP_NHAT_NGUOI_DUNG',
      doiTuong: 'NGUOI_DUNG',
      doiTuongId: id,
      diaChiIp: context.ip,
      requestId: context.requestId,
      duLieuTruoc: {
        hoTen: existing.hoTen,
        email: existing.email,
        daKhoa: existing.daKhoa,
        dangHoatDong: existing.dangHoatDong,
        buocDoiMatKhau: existing.buocDoiMatKhau,
        phamViDuLieu: existing.phamViDuLieu,
        vaiTro: existing.vaiTro.map((v) => v.vaiTro.maVaiTro),
      },
      duLieuSau: input,
    });

    return { id, daCapNhat: true };
  }

  async datLaiMatKhau(
    id: string,
    input: {
      cheDoMatKhau?: string;
      matKhau?: string;
      buocDoiMatKhau?: boolean;
      thuHoiTatCaPhien?: boolean;
    },
    actor: NguoiDungXacThuc,
    context: { ip: string | null; requestId: string | null },
  ): Promise<PhieuBanGiaoTaiKhoan> {
    const existing = await this.prisma.nguoiDung.findUnique({
      where: { id },
      select: {
        id: true,
        tenDangNhap: true,
        ngayLuuTru: true,
        vaiTro: { select: { vaiTro: { select: { maVaiTro: true } } } },
      },
    });
    if (!existing || existing.ngayLuuTru !== null) {
      throw new NotFoundException('Không tìm thấy tài khoản người dùng.');
    }
    if (
      (existing.vaiTro ?? []).some((v) => laMaVaiTroRoot(v.vaiTro.maVaiTro)) &&
      !laNguoiDungRoot(actor.vaiTro)
    ) {
      throw new ForbiddenException(
        'Chỉ tài khoản Root mới được phép đặt lại mật khẩu cho tài khoản Root.',
      );
    }

    const cheDoMatKhau = (input.cheDoMatKhau ??
      CHE_DO_MAT_KHAU_KHOI_TAO.MAC_DINH) as CheDoMatKhauKhoiTao;
    const { matKhauThucTe, buocDoiMatKhau } = await this.giaiQuyetMatKhauKhoiTao(
      cheDoMatKhau,
      input.matKhau,
      input.buocDoiMatKhau ?? true,
    );
    const matKhauHash = await this.passwordService.bamMatKhau(matKhauThucTe);
    const thuHoiPhien = input.thuHoiTatCaPhien !== false;

    await this.prisma.$transaction(async (tx) => {
      await tx.nguoiDung.update({
        where: { id },
        data: {
          matKhauHash,
          buocDoiMatKhau,
          soLanDangNhapSai: 0,
          khoaDenLuc: null,
          nguoiCapNhatId: actor.id,
        },
      });
      if (thuHoiPhien) {
        await tx.phienDangNhap.updateMany({
          where: { nguoiDungId: id, daThuHoiLuc: null },
          data: { daThuHoiLuc: new Date(), lyDoThuHoi: 'QUAN_TRI_DAT_LAI_MAT_KHAU' },
        });
      }
    });

    await this.auditLog.ghi({
      nguoiThucHienId: actor.id,
      tenNguoiThucHien: actor.tenDangNhap,
      hanhDong: 'DAT_LAI_MAT_KHAU',
      doiTuong: 'NGUOI_DUNG',
      doiTuongId: id,
      diaChiIp: context.ip,
      requestId: context.requestId,
      duLieuSau: {
        tenDangNhap: existing.tenDangNhap,
        cheDoMatKhau,
        buocDoiMatKhau,
        thuHoiTatCaPhien: thuHoiPhien,
      },
    });

    return this.taoPhieuBanGiao(id, matKhauThucTe, cheDoMatKhau);
  }

  async capNhatQuyenRieng(
    id: string,
    input: {
      danhSach: Array<{ quyenId: string; cheDo: string; lyDo?: string | null }>;
      thuHoiPhien?: boolean;
    },
    actor: NguoiDungXacThuc,
    context: { ip: string | null; requestId: string | null },
  ) {
    const existing = await this.prisma.nguoiDung.findUnique({
      where: { id },
      include: {
        vaiTro: { include: { vaiTro: { select: { maVaiTro: true } } } },
        quyenRieng: { include: { quyen: { select: { id: true, maQuyen: true } } } },
      },
    });
    if (!existing || existing.ngayLuuTru !== null) {
      throw new NotFoundException('Không tìm thấy tài khoản người dùng.');
    }
    const mucTieuLaRoot = (existing.vaiTro ?? []).some((v) => laMaVaiTroRoot(v.vaiTro.maVaiTro));
    if (mucTieuLaRoot && !laNguoiDungRoot(actor.vaiTro)) {
      throw new ForbiddenException(
        'Chỉ tài khoản Root mới được phép thao tác quyền trên tài khoản Root.',
      );
    }

    const dedupMap = new Map<string, { quyenId: string; cheDo: PrismaCheDoQuyenRieng; lyDo: string | null }>();
    for (const item of input.danhSach) {
      dedupMap.set(item.quyenId, {
        quyenId: item.quyenId,
        cheDo: item.cheDo as PrismaCheDoQuyenRieng,
        lyDo: item.lyDo?.trim() || null,
      });
    }
    const entries = [...dedupMap.values()];

    const validPerms =
      entries.length > 0
        ? await this.prisma.quyen.findMany({
            where: { id: { in: entries.map((e) => e.quyenId) } },
            select: { id: true, maQuyen: true },
          })
        : [];
    if (validPerms.length !== entries.length) {
      throw new BadRequestException('Có mã quyền không tồn tại trong hệ thống.');
    }
    const maById = new Map(validPerms.map((p) => [p.id, p.maQuyen]));

    // Tai khoan Root luon giu toan bo quyen he thong, khong the thu hoi quyen rieng
    if (mucTieuLaRoot && entries.some((e) => e.cheDo === PrismaCheDoQuyenRieng.THU_HOI)) {
      throw new BadRequestException(
        'Tài khoản Root luôn giữ toàn bộ quyền hệ thống, không thể thu hồi quyền riêng.',
      );
    }

    // Chong tu thu hoi quyen quan tri cot loi cua chinh tai khoan dang dang nhap
    if (id === actor.id) {
      for (const item of entries) {
        const ma = maById.get(item.quyenId);
        if (
          item.cheDo === PrismaCheDoQuyenRieng.THU_HOI &&
          ma &&
          (QUYEN_QUAN_TRI_COT_LOI as readonly string[]).includes(ma)
        ) {
          throw new BadRequestException(
            `Không thể tự thu hồi quyền quản trị cốt lõi (${ma}) của chính tài khoản đang đăng nhập.`,
          );
        }
      }
    }

    let soPhienDaThuHoi = 0;
    await this.prisma.$transaction(async (tx) => {
      await tx.nguoiDungQuyen.deleteMany({ where: { nguoiDungId: id } });
      if (entries.length > 0) {
        await tx.nguoiDungQuyen.createMany({
          data: entries.map((e) => ({
            nguoiDungId: id,
            quyenId: e.quyenId,
            cheDo: e.cheDo,
            lyDo: e.lyDo,
            nguoiCapId: actor.id,
          })),
        });
      }
      if (input.thuHoiPhien) {
        const res = await tx.phienDangNhap.updateMany({
          where: { nguoiDungId: id, daThuHoiLuc: null },
          data: { daThuHoiLuc: new Date(), lyDoThuHoi: 'QUAN_TRI_THAY_DOI_QUYEN_RIENG' },
        });
        soPhienDaThuHoi = res.count;
      }
    });

    await this.auditLog.ghi({
      nguoiThucHienId: actor.id,
      tenNguoiThucHien: actor.tenDangNhap,
      hanhDong: 'CAP_NHAT_QUYEN_RIENG_TAI_KHOAN',
      doiTuong: 'NGUOI_DUNG',
      doiTuongId: id,
      diaChiIp: context.ip,
      requestId: context.requestId,
      duLieuTruoc: {
        tenDangNhap: existing.tenDangNhap,
        quyenRieng: existing.quyenRieng.map((q) => ({
          maQuyen: q.quyen.maQuyen,
          cheDo: q.cheDo,
          lyDo: q.lyDo,
        })),
      },
      duLieuSau: {
        tenDangNhap: existing.tenDangNhap,
        quyenRieng: entries.map((e) => ({
          maQuyen: maById.get(e.quyenId),
          cheDo: e.cheDo,
          lyDo: e.lyDo,
        })),
        thuHoiPhien: Boolean(input.thuHoiPhien),
        soPhienDaThuHoi,
      },
    });

    return {
      id,
      soQuyenCapThem: entries.filter((e) => e.cheDo === PrismaCheDoQuyenRieng.CAP_THEM).length,
      soQuyenThuHoi: entries.filter((e) => e.cheDo === PrismaCheDoQuyenRieng.THU_HOI).length,
      soPhienDaThuHoi,
    };
  }

  async thuHoiTatCaPhien(
    id: string,
    actor: NguoiDungXacThuc,
    context: { ip: string | null; requestId: string | null },
  ) {
    const existing = await this.prisma.nguoiDung.findUnique({
      where: { id },
      select: {
        id: true,
        tenDangNhap: true,
        ngayLuuTru: true,
        vaiTro: { select: { vaiTro: { select: { maVaiTro: true } } } },
      },
    });
    if (!existing || existing.ngayLuuTru !== null) {
      throw new NotFoundException('Không tìm thấy tài khoản người dùng.');
    }
    if (
      (existing.vaiTro ?? []).some((v) => laMaVaiTroRoot(v.vaiTro.maVaiTro)) &&
      !laNguoiDungRoot(actor.vaiTro)
    ) {
      throw new ForbiddenException(
        'Chỉ tài khoản Root mới được phép thu hồi phiên của tài khoản Root.',
      );
    }

    const result = await this.prisma.phienDangNhap.updateMany({
      where: {
        nguoiDungId: id,
        daThuHoiLuc: null,
        ...(id === actor.id ? { id: { not: actor.phienId } } : {}),
      },
      data: { daThuHoiLuc: new Date(), lyDoThuHoi: 'QUAN_TRI_THU_HOI_PHIEN' },
    });

    await this.auditLog.ghi({
      nguoiThucHienId: actor.id,
      tenNguoiThucHien: actor.tenDangNhap,
      hanhDong: 'THU_HOI_PHIEN_NGUOI_DUNG',
      doiTuong: 'NGUOI_DUNG',
      doiTuongId: id,
      diaChiIp: context.ip,
      requestId: context.requestId,
      duLieuSau: {
        tenDangNhap: existing.tenDangNhap,
        soPhienDaThuHoi: result.count,
      },
    });

    return { id, soPhienDaThuHoi: result.count };
  }
}

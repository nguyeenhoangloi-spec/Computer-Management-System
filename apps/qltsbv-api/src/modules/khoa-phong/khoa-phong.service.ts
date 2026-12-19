import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { TrangThaiTaiSan } from '@prisma/client';
import { PHAM_VI_DU_LIEU } from '@qltsbv/types';
import { AuditLogService } from '../../common/audit/audit-log.service';
import type { NguoiDungXacThuc } from '../../common/decorators/auth.decorators';
import {
  kiemTraQuyenTruyCapKhoaPhong,
  taoDieuKienKhoaPhongTheoPhamVi,
} from '../../common/guards/khoa-phong-scope.helper';
import { PrismaService } from '../../common/prisma/prisma.service';
import { chuanHoaChuoiQuery } from '../../common/utils/query-sanitizer.util';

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
    if (actor.phamViDuLieu === PHAM_VI_DU_LIEU.THEO_KHOA_PHONG) {
      throw new ForbiddenException(
        'Tài khoản phạm vi theo khoa phòng không được phép tạo mới khoa phòng.',
      );
    }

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

    if (input.tangId) {
      const tang = await this.prisma.tang.findUnique({
        where: { id: input.tangId },
        include: { toaNha: { select: { id: true, coSoId: true } } },
      });
      if (!tang) {
        throw new NotFoundException('Không tìm thấy tầng đã chọn.');
      }
      if (toaNhaId && toaNhaId !== tang.toaNha.id) {
        throw new BadRequestException('Tầng đã chọn không thuộc tòa nhà được chỉ định.');
      }
      if (coSoId && coSoId !== tang.toaNha.coSoId) {
        throw new BadRequestException('Tầng đã chọn không thuộc cơ sở được chỉ định.');
      }
      toaNhaId = tang.toaNha.id;
      coSoId = tang.toaNha.coSoId;
    } else if (toaNhaId && this.prisma.toaNha?.findUnique) {
      const toaNha = await this.prisma.toaNha.findUnique({
        where: { id: toaNhaId },
        select: { id: true, coSoId: true },
      });
      if (!toaNha) {
        throw new NotFoundException('Không tìm thấy tòa nhà đã chọn.');
      }
      if (coSoId && coSoId !== toaNha.coSoId) {
        throw new BadRequestException('Tòa nhà đã chọn không thuộc cơ sở được chỉ định.');
      }
      coSoId = toaNha.coSoId;
    } else if (coSoId && this.prisma.coSo?.findUnique) {
      const coSo = await this.prisma.coSo.findUnique({
        where: { id: coSoId },
        select: { id: true },
      });
      if (!coSo) {
        throw new NotFoundException('Không tìm thấy cơ sở đã chọn.');
      }
    }

    if (actor.phamViDuLieu === PHAM_VI_DU_LIEU.THEO_CO_SO) {
      if (!coSoId || !actor.coSoIds.includes(coSoId)) {
        throw new ForbiddenException(
          'Bạn không có quyền tạo khoa phòng ngoài cơ sở được phân công.',
        );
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
      include: {
        _count: {
          select: {
            taiSan: true,
            phongLamViec: true,
            banGiao: true,
            dieuChuyenTu: true,
            dieuChuyenDen: true,
            dotKiemKe: true,
          },
        },
      },
    });
    if (!kp || Boolean(kp.ngayLuuTru)) {
      throw new NotFoundException('Không tìm thấy khoa phòng.');
    }

    kiemTraQuyenTruyCapKhoaPhong(actor, kp.id, kp.coSoId, kp.tenKhoaPhong);

    if (kp._count.taiSan > 0) {
      throw new ConflictException(
        `Không thể xóa khoa phòng "${kp.tenKhoaPhong}" vì đang có ${kp._count.taiSan} tài sản liên kết.`,
      );
    }

    const soHoSoLichSu =
      (kp._count.banGiao ?? 0) +
      (kp._count.dieuChuyenTu ?? 0) +
      (kp._count.dieuChuyenDen ?? 0) +
      (kp._count.dotKiemKe ?? 0);
    if (soHoSoLichSu > 0) {
      throw new ConflictException(
        `Không thể xóa khoa phòng "${kp.tenKhoaPhong}" vì đang có ${soHoSoLichSu} biên bản bàn giao, điều chuyển hoặc kiểm kê liên kết.`,
      );
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.viTri.deleteMany({ where: { phongLamViec: { khoaPhongId: id } } });
      await tx.phongLamViec.deleteMany({ where: { khoaPhongId: id } });
      await tx.khoaPhong.delete({ where: { id } });
    });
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

  async danhSachBoTriSoDoTheoKhoa(khoaPhongId: string, user: NguoiDungXacThuc) {
    const kp = await this.prisma.khoaPhong.findUnique({
      where: { id: khoaPhongId },
      select: { id: true, coSoId: true, tenKhoaPhong: true, ngayLuuTru: true },
    });
    if (!kp || kp.ngayLuuTru !== null) {
      throw new NotFoundException('Không tìm thấy khoa phòng.');
    }
    kiemTraQuyenTruyCapKhoaPhong(user, kp.id, kp.coSoId, kp.tenKhoaPhong);

    const rows = await this.prisma.boTriMayTrenSoDo.findMany({
      where: {
        khoaPhongId,
        mayTinh: {
          taiSan: {
            ngayLuuTru: null,
            khoaPhongId,
          },
        },
      },
      orderBy: { ngayCapNhat: 'desc' },
    });

    return rows.map((r) => ({
      id: r.id,
      mayTinhId: r.mayTinhId,
      khoaPhongId: r.khoaPhongId,
      khoaPhongKey: r.khoaPhongKey,
      toaDoX: r.toaDoX,
      toaDoY: r.toaDoY,
      huongQuay: r.huongQuay,
      daThietLapHuong: r.daThietLapHuong,
      kieuBan: r.kieuBan as 'quay' | 'lanh-dao' | 'rack' | 'ban-may',
      anKhoiSoDo: r.anKhoiSoDo,
      moTaViTri: r.moTaViTri,
      ngayCapNhat: r.ngayCapNhat.toISOString(),
    }));
  }

  async capNhatBoTriSoDoMay(
    mayTinhId: string,
    input: {
      khoaPhongKey: string;
      toaDoX: number | null;
      toaDoY: number | null;
      huongQuay: number | null;
      daThietLapHuong: boolean;
      kieuBan?: 'quay' | 'lanh-dao' | 'rack' | 'ban-may';
      anKhoiSoDo: boolean;
      moTaViTri?: string | null;
    },
    actor: NguoiDungXacThuc,
    context: { ip: string | null; requestId: string | null },
  ) {
    const may = await this.prisma.mayTinh.findUnique({
      where: { id: mayTinhId },
      include: {
        taiSan: {
          select: {
            id: true,
            maTaiSan: true,
            khoaPhongId: true,
            ngayLuuTru: true,
            khoaPhong: { select: { id: true, coSoId: true, tenKhoaPhong: true } },
          },
        },
        boTriSoDo: true,
      },
    });
    if (!may || may.taiSan.ngayLuuTru !== null) {
      throw new NotFoundException('Không tìm thấy máy tính.');
    }

    kiemTraQuyenTruyCapKhoaPhong(
      actor,
      may.taiSan.khoaPhong.id,
      may.taiSan.khoaPhong.coSoId,
      may.taiSan.khoaPhong.tenKhoaPhong,
    );

    const kieuBan = input.kieuBan ?? 'ban-may';
    const dataToSave = {
      khoaPhongId: may.taiSan.khoaPhongId,
      khoaPhongKey: input.khoaPhongKey.trim(),
      toaDoX: input.anKhoiSoDo ? null : input.toaDoX,
      toaDoY: input.anKhoiSoDo ? null : input.toaDoY,
      huongQuay: input.anKhoiSoDo ? null : input.huongQuay,
      daThietLapHuong: input.anKhoiSoDo ? false : input.daThietLapHuong,
      kieuBan,
      anKhoiSoDo: input.anKhoiSoDo,
      moTaViTri: input.moTaViTri ?? null,
      nguoiCapNhatId: actor.id,
    };

    const saved = await this.prisma.boTriMayTrenSoDo.upsert({
      where: { mayTinhId },
      create: {
        mayTinhId,
        ...dataToSave,
      },
      update: dataToSave,
    });

    await this.auditLog.ghi({
      nguoiThucHienId: actor.id,
      tenNguoiThucHien: actor.tenDangNhap,
      hanhDong: input.anKhoiSoDo ? 'GO_MAY_KHOI_SO_DO' : 'CAP_NHAT_BO_TRI_SO_DO',
      doiTuong: 'BO_TRI_SO_DO',
      doiTuongId: may.id,
      diaChiIp: context.ip,
      requestId: context.requestId,
      duLieuTruoc: may.boTriSoDo
        ? {
            toaDoX: may.boTriSoDo.toaDoX,
            toaDoY: may.boTriSoDo.toaDoY,
            huongQuay: may.boTriSoDo.huongQuay,
            anKhoiSoDo: may.boTriSoDo.anKhoiSoDo,
          }
        : null,
      duLieuSau: {
        maTaiSan: may.taiSan.maTaiSan,
        khoaPhongKey: saved.khoaPhongKey,
        toaDoX: saved.toaDoX,
        toaDoY: saved.toaDoY,
        huongQuay: saved.huongQuay,
        anKhoiSoDo: saved.anKhoiSoDo,
      },
    });

    return {
      id: saved.id,
      mayTinhId: saved.mayTinhId,
      khoaPhongId: saved.khoaPhongId,
      khoaPhongKey: saved.khoaPhongKey,
      toaDoX: saved.toaDoX,
      toaDoY: saved.toaDoY,
      huongQuay: saved.huongQuay,
      daThietLapHuong: saved.daThietLapHuong,
      kieuBan: saved.kieuBan as 'quay' | 'lanh-dao' | 'rack' | 'ban-may',
      anKhoiSoDo: saved.anKhoiSoDo,
      moTaViTri: saved.moTaViTri,
      ngayCapNhat: saved.ngayCapNhat.toISOString(),
    };
  }

  async datLaiBoTriSoDoPhong(
    khoaPhongId: string,
    khoaPhongKey: string | undefined,
    actor: NguoiDungXacThuc,
    context: { ip: string | null; requestId: string | null },
  ) {
    const keyChuan = chuanHoaChuoiQuery(khoaPhongKey, 'khoaPhongKey', 120);
    const kp = await this.prisma.khoaPhong.findUnique({
      where: { id: khoaPhongId },
      select: { id: true, coSoId: true, tenKhoaPhong: true, ngayLuuTru: true },
    });
    if (!kp || kp.ngayLuuTru !== null) {
      throw new NotFoundException('Không tìm thấy khoa phòng.');
    }
    kiemTraQuyenTruyCapKhoaPhong(actor, kp.id, kp.coSoId, kp.tenKhoaPhong);

    const where = keyChuan
      ? { khoaPhongId, khoaPhongKey: keyChuan }
      : { khoaPhongId };
    const res = await this.prisma.boTriMayTrenSoDo.deleteMany({ where });

    await this.auditLog.ghi({
      nguoiThucHienId: actor.id,
      tenNguoiThucHien: actor.tenDangNhap,
      hanhDong: 'DAT_LAI_BO_TRI_SO_DO',
      doiTuong: 'BO_TRI_SO_DO',
      doiTuongId: khoaPhongId,
      diaChiIp: context.ip,
      requestId: context.requestId,
      duLieuSau: { khoaPhongKey: keyChuan ?? null, soBanGhiDatLai: res.count },
    });

    return { daDatLai: true, soBanGhi: res.count };
  }
}

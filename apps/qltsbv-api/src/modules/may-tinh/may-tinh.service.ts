import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  LoaiMayTinh,
  LoaiOCung,
  MucDoQuanTrong,
  Prisma,
  TrangThaiTaiSan,
} from '@prisma/client';
import type {
  MayTinhChiTiet,
  MayTinhListItem,
  PaginatedResponse,
} from '@qltsbv/types';
import {
  chuanHoaIpAddress,
  chuanHoaMaTaiSan,
  chuanHoaMacAddress,
  chuanHoaSerial,
} from '@qltsbv/validation';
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
  chuanHoaSoNguyenTuyChon,
  kiemTraDanhSachUuidTuyChon,
  kiemTraEnumTuyChon,
  kiemTraUuidTuyChon,
} from '../../common/utils/query-sanitizer.util';

const TEN_O_CUNG_CHUNG_CHUNG = /^(ổ\s*(hệ\s*thống|phụ|chính)(\s*\d+)?|disk\s*\d+|drive\s*\d+)$/i;

export function dinhDangTomTatOCung(
  oCung: Array<{ tenOCung?: string | null; loaiOCung: string; dungLuongGb: number }>,
): string | null {
  if (oCung.length === 0) return null;
  return oCung
    .map((o) => {
      const coBan = `${o.dungLuongGb}GB ${o.loaiOCung}`;
      const tenRaw = (o.tenOCung ?? '').trim();
      if (!tenRaw || TEN_O_CUNG_CHUNG_CHUNG.test(tenRaw)) return coBan;
      const tenGon = tenRaw
        .replace(new RegExp(`\\b${o.dungLuongGb}\\s*gb\\b`, 'gi'), '')
        .replace(new RegExp(`\\b${o.loaiOCung}\\b`, 'gi'), '')
        .replace(/\s+/g, ' ')
        .trim();
      return tenGon ? `${coBan} ${tenGon}` : coBan;
    })
    .join(' + ');
}

export interface LocMayTinhParams {
  trang?: number;
  kichThuocTrang?: number;
  sapXep?: string;
  huongSapXep?: 'asc' | 'desc';
  timKiem?: string;
  khoaPhongId?: string;
  khoaPhongIds?: string[];
  phongLamViecId?: string;
  viTriId?: string;
  trangThai?: string;
  mucDoQuanTrong?: string;
  nhomCpu?: string;
  ramMinGb?: number;
  ramMaxGb?: number;
  heDieuHanh?: string;
  sapHetBaoHanh?: boolean;
  canNangCap?: boolean;
  chuaKiemKe?: boolean;
}

export interface NguongCauHinhMayTinh {
  soNgayBaoHanh: number;
  ramToiThieuGb: number;
  tuoiDoiToiDaNam: number;
}

export async function docNguongCauHinhMayTinh(
  prisma: PrismaService,
): Promise<NguongCauHinhMayTinh> {
  if (!prisma?.cauHinhHeThong?.findMany) {
    return { soNgayBaoHanh: 60, ramToiThieuGb: 8, tuoiDoiToiDaNam: 6 };
  }
  const rows = await prisma.cauHinhHeThong.findMany({
    where: {
      khoaCauHinh: {
        in: [
          'CANH_BAO_BAO_HANH_NGAY',
          'NANG_CAP_RAM_TOI_THIEU_GB',
          'NANG_CAP_TUOI_DOI_NAM',
        ],
      },
    },
    select: { khoaCauHinh: true, giaTri: true },
  });
  const m = new Map(rows.map((r) => [r.khoaCauHinh, Number(r.giaTri)]));
  const lay = (k: string, def: number, maxSafe: number) => {
    const v = m.get(k);
    return typeof v === 'number' && Number.isFinite(v) && v > 0 ? Math.min(maxSafe, v) : def;
  };
  return {
    soNgayBaoHanh: lay('CANH_BAO_BAO_HANH_NGAY', 60, 3650),
    ramToiThieuGb: lay('NANG_CAP_RAM_TOI_THIEU_GB', 8, 1024),
    tuoiDoiToiDaNam: lay('NANG_CAP_TUOI_DOI_NAM', 6, 50),
  };
}

export function xayDungDieuKienLocMayTinh(
  params: LocMayTinhParams,
  user: NguoiDungXacThuc,
  nguong: NguongCauHinhMayTinh,
): Prisma.MayTinhWhereInput {
  const now = new Date();
  const hanBaoHanhCanhBao = new Date(now.getTime() + nguong.soNgayBaoHanh * 24 * 60 * 60_000);
  const mocQuaTuoiTruoc = new Date(now.getTime() - nguong.tuoiDoiToiDaNam * 365 * 24 * 60 * 60_000);

  const khoaPhongIds = kiemTraDanhSachUuidTuyChon(params.khoaPhongIds, 'khoaPhongIds');
  const khoaPhongId = kiemTraUuidTuyChon(params.khoaPhongId, 'khoaPhongId');
  const viTriId = kiemTraUuidTuyChon(params.viTriId, 'viTriId');
  const phongLamViecId = kiemTraUuidTuyChon(params.phongLamViecId, 'phongLamViecId');
  const trangThai = kiemTraEnumTuyChon(
    params.trangThai,
    Object.values(TrangThaiTaiSan),
    'trangThai',
  );
  const mucDoQuanTrong = kiemTraEnumTuyChon(
    params.mucDoQuanTrong,
    Object.values(MucDoQuanTrong),
    'mucDoQuanTrong',
  );
  const ramMinGb = chuanHoaSoNguyenTuyChon(params.ramMinGb, 'ramMinGb', 0, 16384);
  const ramMaxGb = chuanHoaSoNguyenTuyChon(params.ramMaxGb, 'ramMaxGb', 0, 16384);

  const khoaPhongFilter: Prisma.TaiSanWhereInput | undefined =
    khoaPhongIds && khoaPhongIds.length > 0
      ? { khoaPhongId: { in: khoaPhongIds } }
      : khoaPhongId
        ? { khoaPhongId }
        : undefined;

  const taiSanWhere: Prisma.TaiSanWhereInput = {
    AND: [
      { ngayLuuTru: null },
      taoDieuKienTaiSanTheoPhamVi(user),
      ...(khoaPhongFilter ? [khoaPhongFilter] : []),
    ],
    ...(viTriId ? { viTriId } : {}),
    ...(phongLamViecId ? { viTri: { phongLamViecId } } : {}),
    ...(trangThai ? { trangThai } : {}),
    ...(mucDoQuanTrong ? { mucDoQuanTrong } : {}),
    ...(params.sapHetBaoHanh
      ? { hanBaoHanh: { gte: now, lte: hanBaoHanhCanhBao } }
      : {}),
    ...(params.chuaKiemKe
      ? { chiTietKiemKe: { some: { daKiemKe: false } } }
      : {}),
  };

  const cauHinhFilters: Prisma.CauHinhMayTinhWhereInput = {};
  const nhomCpu = chuanHoaChuoiQuery(params.nhomCpu, 'nhomCpu', 160);
  const heDieuHanh = chuanHoaChuoiQuery(params.heDieuHanh, 'heDieuHanh', 120);
  const timKiem = chuanHoaChuoiQuery(params.timKiem, 'timKiem', 200);
  if (nhomCpu) {
    cauHinhFilters.cpu = { contains: nhomCpu, mode: 'insensitive' };
  }
  if (heDieuHanh) {
    cauHinhFilters.heDieuHanh = { contains: heDieuHanh, mode: 'insensitive' };
  }
  if (ramMinGb !== undefined || ramMaxGb !== undefined) {
    cauHinhFilters.ramGb = {
      ...(ramMinGb !== undefined ? { gte: ramMinGb } : {}),
      ...(ramMaxGb !== undefined ? { lte: ramMaxGb } : {}),
    };
  }

  const andConditions: Prisma.MayTinhWhereInput[] = [{ taiSan: taiSanWhere }];
  if (Object.keys(cauHinhFilters).length > 0) {
    andConditions.push({ cauHinh: cauHinhFilters });
  }

  if (params.canNangCap) {
    andConditions.push({
      OR: [
        { cauHinh: { ramGb: { lt: nguong.ramToiThieuGb } } },
        { taiSan: { ngayMua: { lt: mocQuaTuoiTruoc } } },
        {
          AND: [
            { oCung: { some: {} } },
            { oCung: { every: { loaiOCung: LoaiOCung.HDD } } },
          ],
        },
      ],
    });
  }

  if (timKiem) {
    const q = timKiem;
    andConditions.push({
      OR: [
        { maMayTinh: { contains: q, mode: 'insensitive' } },
        { tenMay: { contains: q, mode: 'insensitive' } },
        { hostname: { contains: q, mode: 'insensitive' } },
        { taiSan: { maTaiSan: { contains: q, mode: 'insensitive' } } },
        { taiSan: { serialNumber: { contains: q, mode: 'insensitive' } } },
        { taiSan: { nguoiSuDung: { contains: q, mode: 'insensitive' } } },
        { taiSan: { khoaPhong: { tenKhoaPhong: { contains: q, mode: 'insensitive' } } } },
        { cauHinh: { mainboard: { contains: q, mode: 'insensitive' } } },
        { cauHinh: { heDieuHanh: { contains: q, mode: 'insensitive' } } },
        { cardMang: { some: { diaChiIp: { contains: q, mode: 'insensitive' } } } },
        { cardMang: { some: { diaChiMac: { contains: q, mode: 'insensitive' } } } },
      ],
    });
  }

  return { AND: andConditions };
}

export function xayDungSapXepMayTinh(
  sapXep?: string,
  huong: 'asc' | 'desc' = 'asc',
): Prisma.MayTinhOrderByWithRelationInput {
  switch (sapXep) {
    case 'maTaiSan':
      return { taiSan: { maTaiSan: huong } };
    case 'tenMay':
      return { tenMay: huong };
    case 'khoaPhong':
      return { taiSan: { khoaPhong: { tenKhoaPhong: huong } } };
    case 'trangThai':
      return { taiSan: { trangThai: huong } };
    case 'ramGb':
      return { cauHinh: { ramGb: huong } };
    case 'ngayCapNhat':
    default:
      return { taiSan: { ngayCapNhat: sapXep ? huong : 'desc' } };
  }
}

@Injectable()
export class MayTinhService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditLog: AuditLogService,
  ) {}

  private docNguongCauHinh(): Promise<NguongCauHinhMayTinh> {
    return docNguongCauHinhMayTinh(this.prisma);
  }

  private kiemTraBatBienPhanCungVaNgay(input: {
    oCung?: Array<{ tenOCung: string; dungLuongGb: number; conTrongGb?: number | null }>;
    ngayMua?: string | null;
    ngayDuaVaoSuDung?: string | null;
    hanBaoHanh?: string | null;
  }): void {
    if (input.oCung) {
      for (const disk of input.oCung) {
        if (
          disk.conTrongGb !== undefined &&
          disk.conTrongGb !== null &&
          disk.conTrongGb > disk.dungLuongGb
        ) {
          throw new BadRequestException({
            maLoi: 'DU_LIEU_KHONG_HOP_LE',
            thongDiep: `Ổ cứng "${disk.tenOCung}" có dung lượng còn trống (${disk.conTrongGb} GB) lớn hơn tổng dung lượng (${disk.dungLuongGb} GB).`,
          });
        }
      }
    }

    const parseDate = (raw: string | null | undefined, nhan: string): Date | null => {
      if (!raw) return null;
      const d = new Date(raw);
      if (Number.isNaN(d.getTime())) {
        throw new BadRequestException({
          maLoi: 'DU_LIEU_KHONG_HOP_LE',
          thongDiep: `Trường "${nhan}" không đúng định dạng ngày tháng.`,
        });
      }
      return d;
    };

    const ngayMua = parseDate(input.ngayMua, 'ngayMua');
    const ngaySuDung = parseDate(input.ngayDuaVaoSuDung, 'ngayDuaVaoSuDung');
    const hanBaoHanh = parseDate(input.hanBaoHanh, 'hanBaoHanh');

    if (ngayMua && hanBaoHanh && hanBaoHanh.getTime() < ngayMua.getTime()) {
      throw new BadRequestException({
        maLoi: 'DU_LIEU_KHONG_HOP_LE',
        thongDiep: 'Hạn bảo hành không được nhỏ hơn ngày mua thiết bị.',
      });
    }
    if (ngayMua && ngaySuDung && ngaySuDung.getTime() < ngayMua.getTime()) {
      throw new BadRequestException({
        maLoi: 'DU_LIEU_KHONG_HOP_LE',
        thongDiep: 'Ngày đưa vào sử dụng không được nhỏ hơn ngày mua thiết bị.',
      });
    }
  }

  private chuanHoaDanhSachCardMang(
    cardMang: Array<{
      tenAdapter: string;
      diaChiIp?: string | null;
      diaChiIpv6?: string | null;
      diaChiMac?: string | null;
      gateway?: string | null;
      dns?: string | null;
      vlan?: string | null;
      laCardChinh?: boolean;
    }>,
  ) {
    let daCoCardChinh = false;
    const seenMac = new Set<string>();
    const seenIp = new Set<string>();
    const seenIpv6 = new Set<string>();
    const list = cardMang.map((cm) => {
      const laChinh = Boolean(cm.laCardChinh) && !daCoCardChinh;
      if (laChinh) daCoCardChinh = true;
      const diaChiIp = chuanHoaIpAddress(cm.diaChiIp);
      const diaChiIpv6 = chuanHoaIpAddress(cm.diaChiIpv6);
      const diaChiMac = chuanHoaMacAddress(cm.diaChiMac);

      if (diaChiMac) {
        if (seenMac.has(diaChiMac)) {
          throw new BadRequestException({
            maLoi: 'DU_LIEU_KHONG_HOP_LE',
            thongDiep: `Trùng địa chỉ MAC "${diaChiMac}" giữa các card mạng trên cùng một máy tính.`,
          });
        }
        seenMac.add(diaChiMac);
      }
      if (diaChiIp) {
        if (seenIp.has(diaChiIp)) {
          throw new BadRequestException({
            maLoi: 'DU_LIEU_KHONG_HOP_LE',
            thongDiep: `Trùng địa chỉ IP "${diaChiIp}" giữa các card mạng trên cùng một máy tính.`,
          });
        }
        seenIp.add(diaChiIp);
      }
      if (diaChiIpv6) {
        if (seenIpv6.has(diaChiIpv6)) {
          throw new BadRequestException({
            maLoi: 'DU_LIEU_KHONG_HOP_LE',
            thongDiep: `Trùng địa chỉ IPv6 "${diaChiIpv6}" giữa các card mạng trên cùng một máy tính.`,
          });
        }
        seenIpv6.add(diaChiIpv6);
      }

      return {
        tenAdapter: cm.tenAdapter,
        diaChiIp,
        diaChiIpv6,
        diaChiMac,
        gateway: cm.gateway ?? null,
        dns: cm.dns ?? null,
        vlan: cm.vlan ?? null,
        laCardChinh: laChinh,
      };
    });
    if (list.length > 0 && !daCoCardChinh) {
      list[0]!.laCardChinh = true;
    }
    return list;
  }

  private buildWhere(
    params: LocMayTinhParams,
    user: NguoiDungXacThuc,
    nguong: NguongCauHinhMayTinh,
  ): Prisma.MayTinhWhereInput {
    return xayDungDieuKienLocMayTinh(params, user, nguong);
  }

  private buildOrderBy(
    sapXep?: string,
    huong: 'asc' | 'desc' = 'asc',
  ): Prisma.MayTinhOrderByWithRelationInput {
    return xayDungSapXepMayTinh(sapXep, huong);
  }

  async danhSach(
    params: LocMayTinhParams,
    user: NguoiDungXacThuc,
  ): Promise<PaginatedResponse<MayTinhListItem>> {
    const { trang, kichThuocTrang, skip } = chuanHoaPhanTrang(
      params.trang,
      params.kichThuocTrang,
      25,
      100,
    );
    const nguong = await this.docNguongCauHinh();
    const where = this.buildWhere(params, user, nguong);
    const orderBy = this.buildOrderBy(params.sapXep, params.huongSapXep);

    const [tongSo, rows] = await this.prisma.$transaction([
      this.prisma.mayTinh.count({ where }),
      this.prisma.mayTinh.findMany({
        where,
        skip,
        take: kichThuocTrang,
        orderBy,
        include: {
          taiSan: {
            include: {
              khoaPhong: { select: { id: true, tenKhoaPhong: true } },
              viTri: {
                select: {
                  id: true,
                  tenViTri: true,
                  phongLamViec: { select: { id: true, tenPhong: true } },
                },
              },
            },
          },
          cauHinh: {
            select: { cpu: true, mainboard: true, ramGb: true, heDieuHanh: true, phienBanOs: true },
          },
          oCung: { select: { tenOCung: true, loaiOCung: true, dungLuongGb: true } },
          cardMang: {
            orderBy: { laCardChinh: 'desc' },
            take: 1,
            select: { diaChiIp: true, diaChiMac: true },
          },
        },
      }),
    ]);

    const mocQuaTuoiTruoc = Date.now() - nguong.tuoiDoiToiDaNam * 365 * 24 * 60 * 60_000;
    const danhSach: MayTinhListItem[] = rows.map((mt) => {
      const tongDungLuong = mt.oCung.reduce((sum, o) => sum + o.dungLuongGb, 0);
      const tomTatOCung = dinhDangTomTatOCung(mt.oCung);
      const ramGb = mt.cauHinh?.ramGb ?? null;
      const chiCoHdd = mt.oCung.length > 0 && mt.oCung.every((o) => o.loaiOCung === LoaiOCung.HDD);
      const quaTuoiDoi = mt.taiSan.ngayMua ? mt.taiSan.ngayMua.getTime() < mocQuaTuoiTruoc : false;

      return {
        id: mt.id,
        taiSanId: mt.taiSanId,
        maTaiSan: mt.taiSan.maTaiSan,
        maMayTinh: mt.maMayTinh,
        tenMay: mt.tenMay,
        hostname: mt.hostname,
        serialNumber: mt.taiSan.serialNumber,
        loaiMay: mt.loaiMay,
        hangSanXuat: mt.taiSan.hangSanXuat,
        model: mt.taiSan.model,
        cpu: mt.cauHinh?.cpu ?? null,
        mainboard: mt.cauHinh?.mainboard ?? null,
        ramGb,
        tongDungLuongLuuTruGb: tongDungLuong || null,
        tomTatOCung,
        heDieuHanh: mt.cauHinh?.heDieuHanh ?? null,
        phienBanOs: mt.cauHinh?.phienBanOs ?? null,
        ipChinh: mt.cardMang[0]?.diaChiIp ?? null,
        macChinh: mt.cardMang[0]?.diaChiMac ?? null,
        khoaPhongId: mt.taiSan.khoaPhongId,
        tenKhoaPhong: mt.taiSan.khoaPhong.tenKhoaPhong,
        phongLamViecId: mt.taiSan.viTri?.phongLamViec.id ?? null,
        tenPhong: mt.taiSan.viTri?.phongLamViec.tenPhong ?? null,
        viTriId: mt.taiSan.viTriId ?? null,
        tenViTri: mt.taiSan.viTri?.tenViTri ?? null,
        nguoiSuDung: mt.taiSan.nguoiSuDung,
        trangThai: mt.taiSan.trangThai,
        mucDoQuanTrong: mt.taiSan.mucDoQuanTrong,
        hanBaoHanh: mt.taiSan.hanBaoHanh ? mt.taiSan.hanBaoHanh.toISOString() : null,
        phienBan: mt.taiSan.phienBan,
        ngayCapNhat: mt.taiSan.ngayCapNhat.toISOString(),
        canNangCap: Boolean((ramGb !== null && ramGb < nguong.ramToiThieuGb) || chiCoHdd || quaTuoiDoi),
      };
    });

    return {
      danhSach,
      tongSo,
      trang,
      kichThuocTrang,
      tongTrang: Math.max(1, Math.ceil(tongSo / kichThuocTrang)),
    };
  }

  async chiTiet(id: string, user: NguoiDungXacThuc): Promise<MayTinhChiTiet> {
    const mt = await this.prisma.mayTinh.findUnique({
      where: { id },
      include: {
        taiSan: {
          include: {
            khoaPhong: {
              include: {
                coSo: true,
                toaNha: true,
                tang: true,
              },
            },
            viTri: { include: { phongLamViec: { include: { tang: true } } } },
            nhaCungCap: true,
            baoHanh: { include: { nhaCungCap: true }, orderBy: { ngayKetThuc: 'desc' } },
            lichSuTrangThai: { orderBy: { ngayTao: 'desc' }, take: 30 },
            _count: {
              select: {
                banGiao: true,
                dieuChuyen: true,
                phieuSuaChua: true,
                lichSuBaoTri: true,
                chiTietKiemKe: true,
              },
            },
          },
        },
        cauHinh: true,
        oCung: true,
        cardMang: { orderBy: { laCardChinh: 'desc' } },
        thietBiNgoaiVi: true,
        lichSuCauHinh: { orderBy: { ngayTao: 'desc' }, take: 25 },
      },
    });

    if (!mt || mt.taiSan.ngayLuuTru !== null) {
      throw new NotFoundException('Không tìm thấy hồ sơ máy tính.');
    }

    kiemTraQuyenTruyCapKhoaPhong(
      user,
      mt.taiSan.khoaPhongId,
      mt.taiSan.khoaPhong.coSoId,
    );

    const [soTepDinhKem, nhatKyRows, nguong] = await Promise.all([
      this.prisma.tepDinhKem.count({
        where: { doiTuong: 'TAI_SAN', doiTuongId: mt.taiSanId },
      }),
      this.prisma.nhatKyHoatDong.findMany({
        where: {
          OR: [{ doiTuongId: mt.id }, { doiTuongId: mt.taiSanId }],
        },
        orderBy: { ngayTao: 'desc' },
        take: 20,
      }),
      this.docNguongCauHinh(),
    ]);

    const tongDungLuong = mt.oCung.reduce((sum, o) => sum + o.dungLuongGb, 0);
    const mocQuaTuoiTruoc = Date.now() - nguong.tuoiDoiToiDaNam * 365 * 24 * 60 * 60_000;
    const ramGb = mt.cauHinh?.ramGb ?? null;
    const chiCoHdd = mt.oCung.length > 0 && mt.oCung.every((o) => o.loaiOCung === LoaiOCung.HDD);
    const quaTuoiDoi = mt.taiSan.ngayMua ? mt.taiSan.ngayMua.getTime() < mocQuaTuoiTruoc : false;

    return {
      id: mt.id,
      taiSanId: mt.taiSanId,
      maTaiSan: mt.taiSan.maTaiSan,
      maMayTinh: mt.maMayTinh,
      tenMay: mt.tenMay,
      hostname: mt.hostname,
      serialNumber: mt.taiSan.serialNumber,
      loaiMay: mt.loaiMay,
      hangSanXuat: mt.taiSan.hangSanXuat,
      model: mt.taiSan.model,
      cpu: mt.cauHinh?.cpu ?? null,
      mainboard: mt.cauHinh?.mainboard ?? null,
      ramGb,
      tongDungLuongLuuTruGb: tongDungLuong || null,
      tomTatOCung: dinhDangTomTatOCung(mt.oCung),
      heDieuHanh: mt.cauHinh?.heDieuHanh ?? null,
      phienBanOs: mt.cauHinh?.phienBanOs ?? null,
      ipChinh: mt.cardMang[0]?.diaChiIp ?? null,
      macChinh: mt.cardMang[0]?.diaChiMac ?? null,
      khoaPhongId: mt.taiSan.khoaPhongId,
      tenKhoaPhong: mt.taiSan.khoaPhong.tenKhoaPhong,
      phongLamViecId: mt.taiSan.viTri?.phongLamViec.id ?? null,
      tenPhong: mt.taiSan.viTri?.phongLamViec.tenPhong ?? null,
      viTriId: mt.taiSan.viTriId ?? null,
      tenViTri: mt.taiSan.viTri?.tenViTri ?? null,
      nguoiSuDung: mt.taiSan.nguoiSuDung,
      trangThai: mt.taiSan.trangThai,
      mucDoQuanTrong: mt.taiSan.mucDoQuanTrong,
      hanBaoHanh: mt.taiSan.hanBaoHanh ? mt.taiSan.hanBaoHanh.toISOString() : null,
      phienBan: mt.taiSan.phienBan,
      ngayCapNhat: mt.taiSan.ngayCapNhat.toISOString(),
      canNangCap: Boolean(
        (ramGb !== null && ramGb < nguong.ramToiThieuGb) || chiCoHdd || quaTuoiDoi,
      ),
      qrCode: mt.taiSan.qrCode,
      barcode: mt.taiSan.barcode,
      hinhAnhUrl: mt.taiSan.hinhAnhUrl,
      ngayMua: mt.taiSan.ngayMua ? mt.taiSan.ngayMua.toISOString() : null,
      ngayDuaVaoSuDung: mt.taiSan.ngayDuaVaoSuDung
        ? mt.taiSan.ngayDuaVaoSuDung.toISOString()
        : null,
      giaTriMua: mt.taiSan.giaTriMua ? Number(mt.taiSan.giaTriMua) : null,
      tenNhaCungCap: mt.taiSan.nhaCungCap?.tenNhaCungCap ?? null,
      nguoiPhuTrach: mt.taiSan.nguoiPhuTrach,
      mucDichSuDung: mt.taiSan.mucDichSuDung,
      ghiChuKyThuat: mt.taiSan.ghiChuKyThuat,
      viTri: {
        coSo: mt.taiSan.khoaPhong.coSo?.tenCoSo ?? null,
        toaNha: mt.taiSan.khoaPhong.toaNha?.tenToaNha ?? null,
        tang:
          mt.taiSan.viTri?.phongLamViec.tang?.tenTang ??
          mt.taiSan.khoaPhong.tang?.tenTang ??
          null,
        phongLamViec: mt.taiSan.viTri?.phongLamViec.tenPhong ?? null,
        viTriChiTiet: mt.taiSan.viTri?.tenViTri ?? null,
      },
      cauHinh: mt.cauHinh
        ? {
            cpu: mt.cauHinh.cpu,
            theHeCpu: mt.cauHinh.theHeCpu,
            soNhan: mt.cauHinh.soNhan,
            soLuong: mt.cauHinh.soLuong,
            ramGb: mt.cauHinh.ramGb,
            loaiRam: mt.cauHinh.loaiRam,
            soKheRam: mt.cauHinh.soKheRam,
            mainboard: mt.cauHinh.mainboard,
            biosUefi: mt.cauHinh.biosUefi,
            gpu: mt.cauHinh.gpu,
            tpmPhienBan: mt.cauHinh.tpmPhienBan,
            secureBoot: mt.cauHinh.secureBoot,
            manHinh: mt.cauHinh.manHinh,
            banPhim: mt.cauHinh.banPhim,
            chuot: mt.cauHinh.chuot,
            domainWorkgroup: mt.cauHinh.domainWorkgroup,
            heDieuHanh: mt.cauHinh.heDieuHanh,
            phienBanOs: mt.cauHinh.phienBanOs,
            osBuild: mt.cauHinh.osBuild,
            kienTrucOs: mt.cauHinh.kienTrucOs,
            trangThaiKichHoatOs: mt.cauHinh.trangThaiKichHoatOs,
            antivirus: mt.cauHinh.antivirus,
            phienBanAntivirus: mt.cauHinh.phienBanAntivirus,
            trangThaiCapNhat: mt.cauHinh.trangThaiCapNhat,
            maHoaODia: mt.cauHinh.maHoaODia,
            trangThaiBaoMat: mt.cauHinh.trangThaiBaoMat,
          }
        : null,
      oCung: mt.oCung,
      cardMang: mt.cardMang,
      thietBiNgoaiVi: mt.thietBiNgoaiVi,
      baoHanh: mt.taiSan.baoHanh.map((bh) => ({
        id: bh.id,
        nhaCungCap: bh.nhaCungCap?.tenNhaCungCap ?? null,
        soHopDong: bh.soHopDong,
        ngayBatDau: bh.ngayBatDau.toISOString(),
        ngayKetThuc: bh.ngayKetThuc.toISOString(),
        dieuKhoan: bh.dieuKhoan,
      })),
      lichSuTrangThai: mt.taiSan.lichSuTrangThai.map((ls) => ({
        id: ls.id,
        trangThaiTruoc: ls.trangThaiTruoc,
        trangThaiSau: ls.trangThaiSau,
        lyDo: ls.lyDo,
        nguoiThucHien: ls.nguoiThucHienId,
        thoiGian: ls.ngayTao.toISOString(),
      })),
      lichSuCauHinh: mt.lichSuCauHinh.map((lc) => ({
        id: lc.id,
        tomTatThayDoi: lc.tomTatThayDoi,
        nguonCapNhat: lc.nguonCapNhat,
        thoiGian: lc.ngayTao.toISOString(),
      })),
      thongTinVongDoi: {
        soBanGiao: mt.taiSan._count.banGiao,
        soDieuChuyen: mt.taiSan._count.dieuChuyen,
        soSuaChua: mt.taiSan._count.phieuSuaChua,
        soBaoTri: mt.taiSan._count.lichSuBaoTri,
        soKiemKe: mt.taiSan._count.chiTietKiemKe,
        soTepDinhKem,
      },
      nhatKyGanDay: nhatKyRows.map((n) => ({
        id: n.id,
        nguoiThucHienId: n.nguoiThucHienId,
        tenNguoiThucHien: n.tenNguoiThucHien,
        hanhDong: n.hanhDong,
        doiTuong: n.doiTuong,
        doiTuongId: n.doiTuongId,
        ketQua: n.ketQua,
        requestId: n.requestId,
        diaChiIp: n.diaChiIp,
        duLieuTruoc: n.duLieuTruoc as Record<string, unknown> | null,
        duLieuSau: n.duLieuSau as Record<string, unknown> | null,
        ngayTao: n.ngayTao.toISOString(),
      })),
    };
  }

  async taoMoi(
    input: {
      maTaiSan: string;
      maMayTinh: string;
      tenMay: string;
      hostname: string;
      serialNumber?: string | null;
      loaiMay: string;
      hangSanXuat?: string | null;
      model?: string | null;
      khoaPhongId: string;
      viTriId?: string | null;
      nguoiSuDung?: string | null;
      nguoiPhuTrach?: string | null;
      mucDichSuDung?: string | null;
      trangThai: string;
      mucDoQuanTrong: string;
      ngayMua?: string | null;
      ngayDuaVaoSuDung?: string | null;
      giaTriMua?: number | null;
      hanBaoHanh?: string | null;
      ghiChuKyThuat?: string | null;
      cauHinh?: Record<string, unknown>;
      oCung?: Array<{
        tenOCung: string;
        loaiOCung: string;
        dungLuongGb: number;
        conTrongGb?: number | null;
        sucKhoeSmart?: string | null;
      }>;
      cardMang?: Array<{
        tenAdapter: string;
        diaChiIp?: string | null;
        diaChiIpv6?: string | null;
        diaChiMac?: string | null;
        gateway?: string | null;
        dns?: string | null;
        vlan?: string | null;
        laCardChinh?: boolean;
      }>;
      thietBiNgoaiVi?: Array<{
        loaiThietBi: string;
        tenThietBi: string;
        hangSanXuat?: string | null;
        serialNumber?: string | null;
        tinhTrang?: string | null;
      }>;
    },
    actor: NguoiDungXacThuc,
    context: { ip: string | null; requestId: string | null },
  ) {
    this.kiemTraBatBienPhanCungVaNgay(input);

    const maTaiSan = chuanHoaMaTaiSan(input.maTaiSan);
    const maMayTinh = chuanHoaMaTaiSan(input.maMayTinh);
    const serialNumber = chuanHoaSerial(input.serialNumber);

    const khoaPhong = await this.prisma.khoaPhong.findUnique({
      where: { id: input.khoaPhongId },
      select: { id: true, coSoId: true, ngayLuuTru: true },
    });
    if (!khoaPhong || Boolean(khoaPhong.ngayLuuTru)) {
      throw new NotFoundException('Không tìm thấy khoa phòng.');
    }
    kiemTraQuyenTruyCapKhoaPhong(actor, khoaPhong.id, khoaPhong.coSoId);

    if (input.viTriId) {
      const vt = await this.prisma.viTri.findUnique({
        where: { id: input.viTriId },
        include: { phongLamViec: { select: { khoaPhongId: true } } },
      });
      if (!vt) throw new NotFoundException('Không tìm thấy vị trí / phòng làm việc.');
      if (vt.phongLamViec.khoaPhongId !== input.khoaPhongId) {
        throw new BadRequestException('Phòng / vị trí làm việc không thuộc khoa phòng đã chọn.');
      }
    }

    const [trungTaiSan, trungMayTinh, trungSerial] = await Promise.all([
      this.prisma.taiSan.findUnique({ where: { maTaiSan }, select: { id: true } }),
      this.prisma.mayTinh.findUnique({ where: { maMayTinh }, select: { id: true } }),
      serialNumber
        ? this.prisma.taiSan.findFirst({ where: { serialNumber }, select: { id: true } })
        : Promise.resolve(null),
    ]);
    if (trungTaiSan) throw new ConflictException(`Mã tài sản ${maTaiSan} đã tồn tại.`);
    if (trungMayTinh) throw new ConflictException(`Mã máy tính ${maMayTinh} đã tồn tại.`);
    if (trungSerial) throw new ConflictException(`Serial Number ${serialNumber} đã tồn tại.`);

    let nhomMayTinh = await this.prisma.nhomTaiSan.findFirst({
      where: { laMayTinh: true },
      select: { id: true },
    });
    if (!nhomMayTinh) {
      nhomMayTinh = await this.prisma.nhomTaiSan.create({
        data: { maNhom: 'MAY_TINH', tenNhom: 'Máy tính', laMayTinh: true },
        select: { id: true },
      });
    }

    const cardMangNormalized = this.chuanHoaDanhSachCardMang(input.cardMang ?? []);

    const created = await this.prisma.$transaction(async (tx) => {
      const ts = await tx.taiSan.create({
        data: {
          maTaiSan,
          tenTaiSan: input.tenMay.trim(),
          nhomTaiSanId: nhomMayTinh.id,
          khoaPhongId: input.khoaPhongId,
          viTriId: input.viTriId ?? null,
          serialNumber,
          hangSanXuat: input.hangSanXuat ?? null,
          model: input.model ?? null,
          qrCode: maTaiSan,
          barcode: maTaiSan,
          nguoiSuDung: input.nguoiSuDung ?? null,
          nguoiPhuTrach: input.nguoiPhuTrach ?? null,
          mucDichSuDung: input.mucDichSuDung ?? null,
          trangThai: input.trangThai as TrangThaiTaiSan,
          mucDoQuanTrong: input.mucDoQuanTrong as MucDoQuanTrong,
          ngayMua: input.ngayMua ? new Date(input.ngayMua) : null,
          ngayDuaVaoSuDung: input.ngayDuaVaoSuDung ? new Date(input.ngayDuaVaoSuDung) : null,
          giaTriMua: input.giaTriMua ?? null,
          hanBaoHanh: input.hanBaoHanh ? new Date(input.hanBaoHanh) : null,
          ghiChuKyThuat: input.ghiChuKyThuat ?? null,
          nguoiTaoId: actor.id,
        },
      });

      const mt = await tx.mayTinh.create({
        data: {
          taiSanId: ts.id,
          maMayTinh,
          tenMay: input.tenMay.trim(),
          hostname: input.hostname.trim(),
          loaiMay: input.loaiMay as LoaiMayTinh,
          ...(input.cauHinh ? { cauHinh: { create: input.cauHinh } } : {}),
          ...(input.oCung && input.oCung.length > 0
            ? {
                oCung: {
                  create: input.oCung.map((o) => ({
                    tenOCung: o.tenOCung,
                    loaiOCung: o.loaiOCung as LoaiOCung,
                    dungLuongGb: o.dungLuongGb,
                    conTrongGb: o.conTrongGb ?? null,
                    sucKhoeSmart: o.sucKhoeSmart ?? null,
                  })),
                },
              }
            : {}),
          ...(cardMangNormalized.length > 0 ? { cardMang: { create: cardMangNormalized } } : {}),
          ...(input.thietBiNgoaiVi && input.thietBiNgoaiVi.length > 0
            ? { thietBiNgoaiVi: { create: input.thietBiNgoaiVi } }
            : {}),
        },
      });

      await tx.lichSuTrangThai.create({
        data: {
          taiSanId: ts.id,
          trangThaiTruoc: null,
          trangThaiSau: ts.trangThai,
          lyDo: 'Tạo mới hồ sơ máy tính',
          nguoiThucHienId: actor.id,
        },
      });

      return { taiSan: ts, mayTinh: mt };
    });

    await this.auditLog.ghi({
      nguoiThucHienId: actor.id,
      tenNguoiThucHien: actor.tenDangNhap,
      hanhDong: 'TAO_MAY_TINH',
      doiTuong: 'MAY_TINH',
      doiTuongId: created.mayTinh.id,
      diaChiIp: context.ip,
      requestId: context.requestId,
      duLieuSau: {
        maTaiSan: created.taiSan.maTaiSan,
        maMayTinh: created.mayTinh.maMayTinh,
        tenMay: created.mayTinh.tenMay,
        khoaPhongId: created.taiSan.khoaPhongId,
      },
    });

    return { id: created.mayTinh.id, taiSanId: created.taiSan.id, maTaiSan };
  }

  async capNhat(
    id: string,
    input: {
      phienBan: number;
      lyDoThayDoi?: string;
      maMayTinh?: string;
      tenMay?: string;
      hostname?: string;
      serialNumber?: string | null;
      loaiMay?: string;
      hangSanXuat?: string | null;
      model?: string | null;
      khoaPhongId?: string;
      viTriId?: string | null;
      nguoiSuDung?: string | null;
      nguoiPhuTrach?: string | null;
      mucDichSuDung?: string | null;
      trangThai?: string;
      mucDoQuanTrong?: string;
      ngayMua?: string | null;
      ngayDuaVaoSuDung?: string | null;
      giaTriMua?: number | null;
      hanBaoHanh?: string | null;
      ghiChuKyThuat?: string | null;
      cauHinh?: Record<string, unknown>;
      oCung?: Array<{
        tenOCung: string;
        loaiOCung: string;
        dungLuongGb: number;
        conTrongGb?: number | null;
        sucKhoeSmart?: string | null;
      }>;
      cardMang?: Array<{
        tenAdapter: string;
        diaChiIp?: string | null;
        diaChiIpv6?: string | null;
        diaChiMac?: string | null;
        gateway?: string | null;
        dns?: string | null;
        vlan?: string | null;
        laCardChinh?: boolean;
      }>;
      thietBiNgoaiVi?: Array<{
        loaiThietBi: string;
        tenThietBi: string;
        hangSanXuat?: string | null;
        serialNumber?: string | null;
        tinhTrang?: string | null;
      }>;
    },
    actor: NguoiDungXacThuc,
    context: { ip: string | null; requestId: string | null },
  ) {
    const existing = await this.prisma.mayTinh.findUnique({
      where: { id },
      include: {
        taiSan: { include: { khoaPhong: { select: { coSoId: true } } } },
        cauHinh: true,
      },
    });
    if (!existing || existing.taiSan.ngayLuuTru !== null) {
      throw new NotFoundException('Không tìm thấy máy tính.');
    }

    kiemTraQuyenTruyCapKhoaPhong(
      actor,
      existing.taiSan.khoaPhongId,
      existing.taiSan.khoaPhong.coSoId,
    );

    const doiKhoaPhong = Boolean(
      input.khoaPhongId && input.khoaPhongId !== existing.taiSan.khoaPhongId,
    );
    const khoaPhongMucTieuId = input.khoaPhongId ?? existing.taiSan.khoaPhongId;

    if (doiKhoaPhong) {
      const destDept = await this.prisma.khoaPhong.findUnique({
        where: { id: input.khoaPhongId },
        select: { id: true, coSoId: true, ngayLuuTru: true },
      });
      if (!destDept || Boolean(destDept.ngayLuuTru)) {
        throw new NotFoundException('Không tìm thấy khoa phòng đích.');
      }
      kiemTraQuyenTruyCapKhoaPhong(actor, destDept.id, destDept.coSoId);
    }

    if (input.viTriId) {
      const vt = await this.prisma.viTri.findUnique({
        where: { id: input.viTriId },
        include: { phongLamViec: { select: { khoaPhongId: true } } },
      });
      if (!vt) throw new NotFoundException('Không tìm thấy vị trí / phòng làm việc.');
      if (vt.phongLamViec.khoaPhongId !== khoaPhongMucTieuId) {
        throw new BadRequestException('Phòng / vị trí làm việc không thuộc khoa phòng đã chọn.');
      }
    }

    const maMayTinhMoi =
      input.maMayTinh !== undefined ? chuanHoaMaTaiSan(input.maMayTinh) : undefined;
    if (maMayTinhMoi && maMayTinhMoi !== existing.maMayTinh) {
      const trungMaMt = await this.prisma.mayTinh.findUnique({
        where: { maMayTinh: maMayTinhMoi },
        select: { id: true },
      });
      if (trungMaMt && trungMaMt.id !== id) {
        throw new ConflictException(`Mã máy tính ${maMayTinhMoi} đã thuộc máy tính khác.`);
      }
    }

    const serialMoi =
      input.serialNumber !== undefined ? chuanHoaSerial(input.serialNumber) : undefined;
    if (serialMoi && serialMoi !== existing.taiSan.serialNumber) {
      const trung = await this.prisma.taiSan.findFirst({
        where: { serialNumber: serialMoi, NOT: { id: existing.taiSanId } },
        select: { id: true },
      });
      if (trung) throw new ConflictException(`Serial Number ${serialMoi} đã thuộc tài sản khác.`);
    }

    const effectiveNgayMua =
      input.ngayMua !== undefined
        ? input.ngayMua
        : existing.taiSan.ngayMua
          ? existing.taiSan.ngayMua.toISOString()
          : null;
    const effectiveNgaySuDung =
      input.ngayDuaVaoSuDung !== undefined
        ? input.ngayDuaVaoSuDung
        : existing.taiSan.ngayDuaVaoSuDung
          ? existing.taiSan.ngayDuaVaoSuDung.toISOString()
          : null;
    const effectiveHanBaoHanh =
      input.hanBaoHanh !== undefined
        ? input.hanBaoHanh
        : existing.taiSan.hanBaoHanh
          ? existing.taiSan.hanBaoHanh.toISOString()
          : null;

    this.kiemTraBatBienPhanCungVaNgay({
      oCung: input.oCung,
      ngayMua: effectiveNgayMua,
      ngayDuaVaoSuDung: effectiveNgaySuDung,
      hanBaoHanh: effectiveHanBaoHanh,
    });

    const cardMangNormalized = input.cardMang
      ? this.chuanHoaDanhSachCardMang(input.cardMang)
      : undefined;

    const phienBanMoi = await this.prisma.$transaction(async (tx) => {
      // Kiem soat xung dot cap nhat dong thoi (Optimistic Locking)
      const updated = await tx.taiSan.updateMany({
        where: { id: existing.taiSanId, phienBan: input.phienBan },
        data: {
          ...(input.tenMay !== undefined ? { tenTaiSan: input.tenMay.trim() } : {}),
          ...(serialMoi !== undefined ? { serialNumber: serialMoi } : {}),
          ...(input.hangSanXuat !== undefined ? { hangSanXuat: input.hangSanXuat } : {}),
          ...(input.model !== undefined ? { model: input.model } : {}),
          ...(input.khoaPhongId !== undefined ? { khoaPhongId: input.khoaPhongId } : {}),
          ...(input.viTriId !== undefined
            ? { viTriId: input.viTriId }
            : doiKhoaPhong
              ? { viTriId: null }
              : {}),
          ...(input.nguoiSuDung !== undefined ? { nguoiSuDung: input.nguoiSuDung } : {}),
          ...(input.nguoiPhuTrach !== undefined ? { nguoiPhuTrach: input.nguoiPhuTrach } : {}),
          ...(input.mucDichSuDung !== undefined ? { mucDichSuDung: input.mucDichSuDung } : {}),
          ...(input.trangThai !== undefined
            ? { trangThai: input.trangThai as TrangThaiTaiSan }
            : {}),
          ...(input.mucDoQuanTrong !== undefined
            ? { mucDoQuanTrong: input.mucDoQuanTrong as MucDoQuanTrong }
            : {}),
          ...(input.ngayMua !== undefined
            ? { ngayMua: input.ngayMua ? new Date(input.ngayMua) : null }
            : {}),
          ...(input.ngayDuaVaoSuDung !== undefined
            ? {
                ngayDuaVaoSuDung: input.ngayDuaVaoSuDung
                  ? new Date(input.ngayDuaVaoSuDung)
                  : null,
              }
            : {}),
          ...(input.giaTriMua !== undefined ? { giaTriMua: input.giaTriMua } : {}),
          ...(input.hanBaoHanh !== undefined
            ? { hanBaoHanh: input.hanBaoHanh ? new Date(input.hanBaoHanh) : null }
            : {}),
          ...(input.ghiChuKyThuat !== undefined ? { ghiChuKyThuat: input.ghiChuKyThuat } : {}),
          nguoiCapNhatId: actor.id,
          phienBan: { increment: 1 },
        },
      });

      if (updated.count === 0) {
        throw new ConflictException({
          maLoi: 'XUNG_DOT_PHIEN_BAN',
          thongDiep:
            'Dữ liệu máy tính đã bị người khác thay đổi trước khi bạn lưu. Vui lòng tải lại dữ liệu mới nhất.',
        });
      }

      await tx.mayTinh.update({
        where: { id },
        data: {
          ...(maMayTinhMoi !== undefined ? { maMayTinh: maMayTinhMoi } : {}),
          ...(input.tenMay !== undefined ? { tenMay: input.tenMay.trim() } : {}),
          ...(input.hostname !== undefined ? { hostname: input.hostname.trim() } : {}),
          ...(input.loaiMay !== undefined ? { loaiMay: input.loaiMay as LoaiMayTinh } : {}),
        },
      });

      if (doiKhoaPhong && tx.boTriMayTrenSoDo?.deleteMany) {
        await tx.boTriMayTrenSoDo.deleteMany({ where: { mayTinhId: id } });
      }

      if (input.cauHinh) {
        await tx.cauHinhMayTinh.upsert({
          where: { mayTinhId: id },
          update: input.cauHinh,
          create: { mayTinhId: id, ...input.cauHinh },
        });
        await tx.lichSuCauHinh.create({
          data: {
            mayTinhId: id,
            tomTatThayDoi: input.lyDoThayDoi ?? 'Cập nhật cấu hình phần cứng / phần mềm',
            duLieuTruoc: existing.cauHinh
              ? (existing.cauHinh as unknown as Prisma.InputJsonValue)
              : Prisma.JsonNull,
            duLieuSau: input.cauHinh as Prisma.InputJsonValue,
            nguonCapNhat: 'THU_CONG',
            nguoiThucHienId: actor.id,
          },
        });
      }

      if (input.oCung) {
        await tx.oCung.deleteMany({ where: { mayTinhId: id } });
        if (input.oCung.length > 0) {
          await tx.oCung.createMany({
            data: input.oCung.map((o) => ({
              mayTinhId: id,
              tenOCung: o.tenOCung,
              loaiOCung: o.loaiOCung as LoaiOCung,
              dungLuongGb: o.dungLuongGb,
              conTrongGb: o.conTrongGb ?? null,
              sucKhoeSmart: o.sucKhoeSmart ?? null,
            })),
          });
        }
      }

      if (cardMangNormalized) {
        await tx.cardMang.deleteMany({ where: { mayTinhId: id } });
        if (cardMangNormalized.length > 0) {
          await tx.cardMang.createMany({
            data: cardMangNormalized.map((cm) => ({ mayTinhId: id, ...cm })),
          });
        }
      }

      if (input.thietBiNgoaiVi) {
        await tx.thietBiNgoaiVi.deleteMany({ where: { mayTinhId: id } });
        if (input.thietBiNgoaiVi.length > 0) {
          await tx.thietBiNgoaiVi.createMany({
            data: input.thietBiNgoaiVi.map((tb) => ({ mayTinhId: id, ...tb })),
          });
        }
      }

      if (input.trangThai && input.trangThai !== existing.taiSan.trangThai) {
        await tx.lichSuTrangThai.create({
          data: {
            taiSanId: existing.taiSanId,
            trangThaiTruoc: existing.taiSan.trangThai,
            trangThaiSau: input.trangThai as TrangThaiTaiSan,
            lyDo: input.lyDoThayDoi ?? 'Cập nhật trạng thái máy tính',
            nguoiThucHienId: actor.id,
          },
        });
      }

      return input.phienBan + 1;
    });

    await this.auditLog.ghi({
      nguoiThucHienId: actor.id,
      tenNguoiThucHien: actor.tenDangNhap,
      hanhDong: 'CAP_NHAT_MAY_TINH',
      doiTuong: 'MAY_TINH',
      doiTuongId: id,
      diaChiIp: context.ip,
      requestId: context.requestId,
      duLieuTruoc: {
        tenMay: existing.tenMay,
        trangThai: existing.taiSan.trangThai,
        khoaPhongId: existing.taiSan.khoaPhongId,
        phienBan: existing.taiSan.phienBan,
      },
      duLieuSau: {
        tenMay: input.tenMay ?? existing.tenMay,
        trangThai: input.trangThai ?? existing.taiSan.trangThai,
        khoaPhongId: input.khoaPhongId ?? existing.taiSan.khoaPhongId,
        phienBan: phienBanMoi,
      },
    });

    return { id, phienBan: phienBanMoi };
  }

  async capNhatHangLoat(
    input: {
      ids: string[];
      trangThai?: string;
      khoaPhongId?: string;
      mucDoQuanTrong?: string;
      lyDo: string;
    },
    actor: NguoiDungXacThuc,
    context: { ip: string | null; requestId: string | null },
  ) {
    if (!input.trangThai && !input.khoaPhongId && !input.mucDoQuanTrong) {
      throw new BadRequestException({
        maLoi: 'DU_LIEU_KHONG_HOP_LE',
        thongDiep:
          'Vui lòng chọn ít nhất một thông tin cần cập nhật (trạng thái, khoa phòng hoặc mức độ quan trọng).',
      });
    }

    const list = await this.prisma.mayTinh.findMany({
      where: { id: { in: input.ids }, taiSan: { ngayLuuTru: null } },
      include: { taiSan: { include: { khoaPhong: { select: { coSoId: true } } } } },
    });

    if (list.length === 0) {
      throw new NotFoundException('Không tìm thấy máy tính hợp lệ để cập nhật.');
    }

    for (const item of list) {
      kiemTraQuyenTruyCapKhoaPhong(
        actor,
        item.taiSan.khoaPhongId,
        item.taiSan.khoaPhong.coSoId,
      );
    }

    if (input.khoaPhongId) {
      const destDept = await this.prisma.khoaPhong.findUnique({
        where: { id: input.khoaPhongId },
        select: { id: true, coSoId: true, ngayLuuTru: true },
      });
      if (!destDept || Boolean(destDept.ngayLuuTru)) {
        throw new NotFoundException('Không tìm thấy khoa phòng đích.');
      }
      kiemTraQuyenTruyCapKhoaPhong(actor, destDept.id, destDept.coSoId);
    }

    const movedMayTinhIds = input.khoaPhongId
      ? list.filter((m) => m.taiSan.khoaPhongId !== input.khoaPhongId).map((m) => m.id)
      : [];

    await this.prisma.$transaction(async (tx) => {
      if (movedMayTinhIds.length > 0 && tx.boTriMayTrenSoDo?.deleteMany) {
        await tx.boTriMayTrenSoDo.deleteMany({
          where: { mayTinhId: { in: movedMayTinhIds } },
        });
      }
      for (const item of list) {
        await tx.taiSan.update({
          where: { id: item.taiSanId },
          data: {
            ...(input.trangThai ? { trangThai: input.trangThai as TrangThaiTaiSan } : {}),
            ...(input.khoaPhongId
              ? {
                  khoaPhongId: input.khoaPhongId,
                  ...(input.khoaPhongId !== item.taiSan.khoaPhongId ? { viTriId: null } : {}),
                }
              : {}),
            ...(input.mucDoQuanTrong
              ? { mucDoQuanTrong: input.mucDoQuanTrong as MucDoQuanTrong }
              : {}),
            nguoiCapNhatId: actor.id,
            phienBan: { increment: 1 },
          },
        });

        if (input.trangThai && input.trangThai !== item.taiSan.trangThai) {
          await tx.lichSuTrangThai.create({
            data: {
              taiSanId: item.taiSanId,
              trangThaiTruoc: item.taiSan.trangThai,
              trangThaiSau: input.trangThai as TrangThaiTaiSan,
              lyDo: input.lyDo,
              nguoiThucHienId: actor.id,
            },
          });
        }
      }
    });

    await this.auditLog.ghi({
      nguoiThucHienId: actor.id,
      tenNguoiThucHien: actor.tenDangNhap,
      hanhDong: 'CAP_NHAT_HANG_LOAT_MAY_TINH',
      doiTuong: 'MAY_TINH',
      diaChiIp: context.ip,
      requestId: context.requestId,
      duLieuSau: { soLuong: list.length, ...input },
    });

    return { soLuongCapNhat: list.length };
  }

  async xoaMem(
    id: string,
    lyDo: string,
    actor: NguoiDungXacThuc,
    context: { ip: string | null; requestId: string | null },
  ) {
    const existing = await this.prisma.mayTinh.findUnique({
      where: { id },
      include: {
        taiSan: { include: { khoaPhong: { select: { coSoId: true } } } },
      },
    });
    if (!existing || existing.taiSan.ngayLuuTru !== null) {
      throw new NotFoundException('Không tìm thấy máy tính để xóa.');
    }

    kiemTraQuyenTruyCapKhoaPhong(
      actor,
      existing.taiSan.khoaPhongId,
      existing.taiSan.khoaPhong.coSoId,
    );

    const lyDoChuan = chuanHoaChuoiQuery(lyDo, 'lyDo', 500) ?? 'Xóa từ giao diện quản lý';
    const thoiDiemLuuTru = new Date();
    await this.prisma.$transaction(async (tx) => {
      if (tx.boTriMayTrenSoDo?.deleteMany) {
        await tx.boTriMayTrenSoDo.deleteMany({ where: { mayTinhId: existing.id } });
      }
      await tx.taiSan.update({
        where: { id: existing.taiSanId },
        data: {
          ngayLuuTru: thoiDiemLuuTru,
          nguoiCapNhatId: actor.id,
          phienBan: { increment: 1 },
        },
      });
    });

    await this.auditLog.ghi({
      nguoiThucHienId: actor.id,
      tenNguoiThucHien: actor.tenDangNhap,
      hanhDong: 'XOA_MEM_MAY_TINH',
      doiTuong: 'MAY_TINH',
      doiTuongId: existing.id,
      diaChiIp: context.ip,
      requestId: context.requestId,
      duLieuTruoc: {
        maTaiSan: existing.taiSan.maTaiSan,
        tenMay: existing.tenMay,
        khoaPhongId: existing.taiSan.khoaPhongId,
      },
      duLieuSau: {
        ngayLuuTru: thoiDiemLuuTru.toISOString(),
        lyDo: lyDoChuan,
      },
    });

    return { id: existing.id, taiSanId: existing.taiSanId, daXoa: true };
  }

  async xoaHangLoat(
    input: {
      ids?: string[];
      phongLamViecId?: string;
      khoaPhongId?: string;
      lyDo: string;
    },
    actor: NguoiDungXacThuc,
    context: { ip: string | null; requestId: string | null },
  ) {
    const hasFilter =
      (input.ids && input.ids.length > 0) ||
      Boolean(input.phongLamViecId) ||
      Boolean(input.khoaPhongId);
    if (!hasFilter) {
      throw new BadRequestException('Cần chọn máy tính, phòng làm việc hoặc khoa phòng để xóa.');
    }

    const where: Prisma.MayTinhWhereInput = {
      ...(input.ids && input.ids.length > 0 ? { id: { in: input.ids } } : {}),
      taiSan: {
        ngayLuuTru: null,
        ...(input.khoaPhongId ? { khoaPhongId: input.khoaPhongId } : {}),
        ...(input.phongLamViecId ? { viTri: { phongLamViecId: input.phongLamViecId } } : {}),
      },
    };

    const list = await this.prisma.mayTinh.findMany({
      where,
      include: {
        taiSan: { include: { khoaPhong: { select: { coSoId: true } } } },
      },
    });

    if (list.length === 0) {
      throw new NotFoundException('Không có máy tính đang hoạt động nào để xóa.');
    }

    for (const item of list) {
      kiemTraQuyenTruyCapKhoaPhong(
        actor,
        item.taiSan.khoaPhongId,
        item.taiSan.khoaPhong.coSoId,
      );
    }

    const thoiDiemLuuTru = new Date();
    const taiSanIds = list.map((m) => m.taiSanId);
    const mayTinhIds = list.map((m) => m.id);

    await this.prisma.$transaction(async (tx) => {
      if (tx.boTriMayTrenSoDo?.deleteMany) {
        await tx.boTriMayTrenSoDo.deleteMany({
          where: { mayTinhId: { in: mayTinhIds } },
        });
      }
      await tx.taiSan.updateMany({
        where: { id: { in: taiSanIds }, ngayLuuTru: null },
        data: {
          ngayLuuTru: thoiDiemLuuTru,
          nguoiCapNhatId: actor.id,
          phienBan: { increment: 1 },
        },
      });
    });

    await this.auditLog.ghi({
      nguoiThucHienId: actor.id,
      tenNguoiThucHien: actor.tenDangNhap,
      hanhDong: 'XOA_HANG_LOAT_MAY_TINH',
      doiTuong: 'MAY_TINH',
      diaChiIp: context.ip,
      requestId: context.requestId,
      duLieuSau: {
        soLuongDaXoa: list.length,
        phongLamViecId: input.phongLamViecId ?? null,
        khoaPhongId: input.khoaPhongId ?? null,
        lyDo: input.lyDo,
      },
    });

    return { soLuongDaXoa: list.length };
  }
}

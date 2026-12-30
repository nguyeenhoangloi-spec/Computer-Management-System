import { Body, Controller, Get, Injectable, Module, Post, Query, Req, Res } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { LoaiOCung, TrangThaiPhieu, TrangThaiTaiSan } from '@prisma/client';
import {
  MA_QUYEN,
  NHAN_TRANG_THAI_TAI_SAN,
  type DashboardTongQuanResponse,
  type XemTruocBaoCaoKhoaPhongDto,
} from '@qltsbv/types';
import {
  xuatBaoCaoKhoaPhongSchema,
  type XuatBaoCaoKhoaPhongInput,
} from '@qltsbv/validation';
import type { Request, Response } from 'express';
import {
  CurrentUser,
  RequirePermissions,
  type NguoiDungXacThuc,
} from '../../common/decorators/auth.decorators';
import { taoDieuKienTaiSanTheoPhamVi } from '../../common/guards/khoa-phong-scope.helper';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe';
import { PrismaService } from '../../common/prisma/prisma.service';
import {
  chuanHoaKhoangNgay,
  kiemTraDanhSachUuidTuyChon,
  kiemTraUuidTuyChon,
} from '../../common/utils/query-sanitizer.util';
import { EXCEL_MIME_TYPE, taoContentDisposition } from '../../common/utils/spreadsheet.util';
import { BaoCaoKhoaPhongExcelService } from './bao-cao-khoa-phong-excel.service';

@Injectable()
export class TongQuanService {
  constructor(private readonly prisma: PrismaService) {}

  async layDashboard(
    query: {
      khoaPhongId?: string;
      khoaPhongIds?: string[];
      coSoId?: string;
      nhomTaiSanId?: string;
      tuNgay?: string;
      denNgay?: string;
    },
    user: NguoiDungXacThuc,
  ): Promise<DashboardTongQuanResponse> {
    const khoaPhongIds = kiemTraDanhSachUuidTuyChon(query.khoaPhongIds, 'khoaPhongIds');
    const khoaPhongId = kiemTraUuidTuyChon(query.khoaPhongId, 'khoaPhongId');
    const coSoId = kiemTraUuidTuyChon(query.coSoId, 'coSoId');
    const nhomTaiSanId = kiemTraUuidTuyChon(query.nhomTaiSanId, 'nhomTaiSanId');
    const { tuNgay, denNgay } = chuanHoaKhoangNgay(query.tuNgay, query.denNgay);

    const scope = taoDieuKienTaiSanTheoPhamVi(user);
    const cauHinhRows = await this.prisma.cauHinhHeThong.findMany({
      where: {
        khoaCauHinh: {
          in: [
            'CANH_BAO_BAO_HANH_NGAY',
            'NANG_CAP_RAM_TOI_THIEU_GB',
            'NANG_CAP_TUOI_DOI_NAM',
            'HEARTBEAT_MAT_LIEN_LAC_PHUT',
          ],
        },
      },
      select: { khoaCauHinh: true, giaTri: true },
    });
    const cfgMap = new Map(cauHinhRows.map((c) => [c.khoaCauHinh, Number(c.giaTri)]));
    const layNguong = (k: string, def: number, maxSafe: number) => {
      const v = cfgMap.get(k);
      return typeof v === 'number' && Number.isFinite(v) && v > 0 ? Math.min(maxSafe, v) : def;
    };
    const soNgayBaoHanh = layNguong('CANH_BAO_BAO_HANH_NGAY', 60, 3650);
    const ramToiThieuGb = layNguong('NANG_CAP_RAM_TOI_THIEU_GB', 8, 1024);
    const tuoiDoiToiDaNam = layNguong('NANG_CAP_TUOI_DOI_NAM', 6, 50);
    const heartbeatPhut = layNguong('HEARTBEAT_MAT_LIEN_LAC_PHUT', 15, 10_080);

    const now = new Date();
    const ngayCanhBaoBh = new Date(now.getTime() + soNgayBaoHanh * 24 * 60 * 60_000);
    const mocQuaTuoi = new Date(now.getTime() - tuoiDoiToiDaNam * 365 * 24 * 60 * 60_000);
    const mocHeartbeat = new Date(now.getTime() - heartbeatPhut * 60_000);

    const khoaFilter =
      khoaPhongIds && khoaPhongIds.length > 0
        ? { khoaPhongId: { in: khoaPhongIds } }
        : khoaPhongId
          ? { khoaPhongId }
          : undefined;

    const baseTaiSanWhere = {
      AND: [{ ngayLuuTru: null }, scope, ...(khoaFilter ? [khoaFilter] : [])],
      ...(coSoId ? { khoaPhong: { coSoId } } : {}),
      ...(nhomTaiSanId ? { nhomTaiSanId } : {}),
      ...(tuNgay || denNgay
        ? {
            ngayTao: {
              ...(tuNgay ? { gte: tuNgay } : {}),
              ...(denNgay ? { lte: denNgay } : {}),
            },
          }
        : {}),
    };

    const [
      tongTaiSan,
      mayTinhRows,
      chuaKiemKe,
      yeuCauHoTroChuaXuLy,
      suaChuaRows,
    ] = await Promise.all([
      this.prisma.taiSan.count({ where: baseTaiSanWhere }),
      this.prisma.mayTinh.findMany({
        where: { taiSan: baseTaiSanWhere },
        include: {
          taiSan: {
            select: {
              trangThai: true,
              hanBaoHanh: true,
              ngayMua: true,
              khoaPhongId: true,
              khoaPhong: { select: { tenKhoaPhong: true } },
            },
          },
          cauHinh: { select: { cpu: true, ramGb: true, heDieuHanh: true } },
          oCung: { select: { loaiOCung: true } },
          agentGiamSat: { select: { heartbeatCuoi: true, daThuHoi: true } },
        },
      }),
      this.prisma.chiTietKiemKe.count({
        where: { daKiemKe: false, taiSan: baseTaiSanWhere },
      }),
      this.prisma.yeuCauHoTro.count({
        where: {
          trangThai: {
            in: [
              TrangThaiPhieu.MOI_TAO,
              TrangThaiPhieu.CHO_TIEP_NHAN,
              TrangThaiPhieu.DANG_XU_LY,
            ],
          },
          OR: [{ taiSan: baseTaiSanWhere }, { taiSanId: null }],
        },
      }),
      this.prisma.phieuSuaChua.findMany({
        where: { taiSan: baseTaiSanWhere },
        select: { ngayTao: true, chiPhi: true },
      }),
    ]);

    let dangSuDung = 0;
    let duPhong = 0;
    let dangSuaChua = 0;
    let dangBaoTri = 0;
    let huHong = 0;
    let choThanhLy = 0;
    let canNangCap = 0;
    let sapHetBaoHanh = 0;
    let chuaGuiHeartbeat = 0;

    const deptCounter = new Map<string, { ten: string; count: number }>();
    const statusCounter = new Map<TrangThaiTaiSan, number>();
    const cpuCounter = new Map<string, number>();
    const ramCounter = new Map<string, number>();
    const osCounter = new Map<string, number>();
    const ageCounter = new Map<string, number>([
      ['< 2 năm', 0],
      ['2–4 năm', 0],
      ['4–6 năm', 0],
      ['> 6 năm', 0],
      ['Chưa rõ', 0],
    ]);

    for (const mt of mayTinhRows) {
      const st = mt.taiSan.trangThai;
      statusCounter.set(st, (statusCounter.get(st) ?? 0) + 1);
      if (st === TrangThaiTaiSan.DANG_SU_DUNG) dangSuDung++;
      else if (st === TrangThaiTaiSan.DU_PHONG) duPhong++;
      else if (st === TrangThaiTaiSan.DANG_SUA_CHUA) dangSuaChua++;
      else if (st === TrangThaiTaiSan.DANG_BAO_TRI) dangBaoTri++;
      else if (st === TrangThaiTaiSan.HU_HONG) huHong++;
      else if (st === TrangThaiTaiSan.CHO_THANH_LY) choThanhLy++;

      if (mt.taiSan.hanBaoHanh && mt.taiSan.hanBaoHanh >= now && mt.taiSan.hanBaoHanh <= ngayCanhBaoBh) {
        sapHetBaoHanh++;
      }

      const ram = mt.cauHinh?.ramGb ?? null;
      const chiCoHdd = mt.oCung.length > 0 && mt.oCung.every((o) => o.loaiOCung === LoaiOCung.HDD);
      const quaTuoi = mt.taiSan.ngayMua ? mt.taiSan.ngayMua < mocQuaTuoi : false;
      if ((ram !== null && ram < ramToiThieuGb) || chiCoHdd || quaTuoi) {
        canNangCap++;
      }

      if (
        !mt.agentGiamSat ||
        mt.agentGiamSat.daThuHoi ||
        !mt.agentGiamSat.heartbeatCuoi ||
        mt.agentGiamSat.heartbeatCuoi < mocHeartbeat
      ) {
        chuaGuiHeartbeat++;
      }

      const dEntry = deptCounter.get(mt.taiSan.khoaPhongId) ?? {
        ten: mt.taiSan.khoaPhong.tenKhoaPhong,
        count: 0,
      };
      dEntry.count++;
      deptCounter.set(mt.taiSan.khoaPhongId, dEntry);

      const cpuRaw = mt.cauHinh?.cpu ?? 'Khác';
      const nhomCpu = cpuRaw.includes('i7')
        ? 'Core i7'
        : cpuRaw.includes('i5')
          ? 'Core i5'
          : cpuRaw.includes('i3')
            ? 'Core i3'
            : cpuRaw.includes('Ryzen')
              ? 'AMD Ryzen'
              : 'Khác';
      cpuCounter.set(nhomCpu, (cpuCounter.get(nhomCpu) ?? 0) + 1);

      const nhomRam =
        ram === null
          ? 'Chưa rõ'
          : ram <= 4
            ? '≤ 4 GB'
            : ram === 8
              ? '8 GB'
              : ram === 16
                ? '16 GB'
                : '≥ 32 GB';
      ramCounter.set(nhomRam, (ramCounter.get(nhomRam) ?? 0) + 1);

      const osName = mt.cauHinh?.heDieuHanh ?? 'Chưa xác định';
      osCounter.set(osName, (osCounter.get(osName) ?? 0) + 1);

      if (!mt.taiSan.ngayMua) {
        ageCounter.set('Chưa rõ', (ageCounter.get('Chưa rõ') ?? 0) + 1);
      } else {
        const years = (now.getTime() - mt.taiSan.ngayMua.getTime()) / (365 * 24 * 60 * 60_000);
        const key =
          years < 2 ? '< 2 năm' : years <= 4 ? '2–4 năm' : years <= 6 ? '4–6 năm' : '> 6 năm';
        ageCounter.set(key, (ageCounter.get(key) ?? 0) + 1);
      }
    }

    const monthlyMap = new Map<string, { soPhieu: number; chiPhiVnd: number }>();
    for (const sc of suaChuaRows) {
      const m = `${sc.ngayTao.getUTCFullYear()}-${String(sc.ngayTao.getUTCMonth() + 1).padStart(2, '0')}`;
      const entry = monthlyMap.get(m) ?? { soPhieu: 0, chiPhiVnd: 0 };
      entry.soPhieu++;
      entry.chiPhiVnd += Number(sc.chiPhi ?? 0);
      monthlyMap.set(m, entry);
    }

    return {
      chiSo: {
        tongTaiSan,
        tongMayTinh: mayTinhRows.length,
        dangSuDung,
        duPhong,
        dangSuaChua,
        dangBaoTri,
        huHong,
        choThanhLy,
        canNangCap,
        sapHetBaoHanh,
        chuaKiemKe,
        chuaGuiHeartbeat,
        yeuCauHoTroChuaXuLy,
      },
      phanBoKhoaPhong: [...deptCounter.entries()]
        .map(([khoaPhongId, v]) => ({ khoaPhongId, tenKhoaPhong: v.ten, soLuong: v.count }))
        .sort((a, b) => b.soLuong - a.soLuong)
        .slice(0, 12),
      phanBoTrangThai: [...statusCounter.entries()].map(([trangThai, soLuong]) => ({
        trangThai,
        nhan: NHAN_TRANG_THAI_TAI_SAN[trangThai],
        soLuong,
      })),
      phanBoCpu: [...cpuCounter.entries()].map(([nhom, soLuong]) => ({ nhom, soLuong })),
      phanBoRam: [...ramCounter.entries()].map(([nhom, soLuong]) => ({ nhom, soLuong })),
      phanBoHeDieuHanh: [...osCounter.entries()].map(([heDieuHanh, soLuong]) => ({
        heDieuHanh,
        soLuong,
      })),
      phanBoTuoiDoi: [...ageCounter.entries()].map(([nhomTuoi, soLuong]) => ({
        nhomTuoi,
        soLuong,
      })),
      suaChuaTheoThang: [...monthlyMap.entries()]
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([thang, v]) => ({ thang, ...v })),
    };
  }
}

@ApiTags('Tổng quan')
@Controller('tong-quan')
export class TongQuanController {
  constructor(
    private readonly service: TongQuanService,
    private readonly baoCaoExcelService: BaoCaoKhoaPhongExcelService,
  ) {}

  @RequirePermissions(MA_QUYEN.TONG_QUAN_XEM)
  @Get('dashboard')
  dashboard(
    @Query('khoaPhongId') khoaPhongId: string | undefined,
    @Query('khoaPhongIds') khoaPhongIdsRaw: string | undefined,
    @Query('coSoId') coSoId: string | undefined,
    @Query('nhomTaiSanId') nhomTaiSanId: string | undefined,
    @Query('tuNgay') tuNgay: string | undefined,
    @Query('denNgay') denNgay: string | undefined,
    @CurrentUser() user: NguoiDungXacThuc,
  ) {
    const khoaPhongIds = khoaPhongIdsRaw
      ? khoaPhongIdsRaw
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
      : undefined;
    return this.service.layDashboard(
      { khoaPhongId, khoaPhongIds, coSoId, nhomTaiSanId, tuNgay, denNgay },
      user,
    );
  }

  @RequirePermissions(MA_QUYEN.KHOA_PHONG_XEM)
  @Post('bao-cao-khoa-phong/xem-truoc')
  xemTruocBaoCaoKhoaPhong(
    @Body(new ZodValidationPipe(xuatBaoCaoKhoaPhongSchema)) body: XuatBaoCaoKhoaPhongInput,
    @CurrentUser() user: NguoiDungXacThuc,
  ): Promise<XemTruocBaoCaoKhoaPhongDto> {
    return this.baoCaoExcelService.xemTruocBaoCao(body, user);
  }

  @RequirePermissions(MA_QUYEN.KHOA_PHONG_XEM)
  @Post('bao-cao-khoa-phong/xuat-excel')
  async xuatBaoCaoKhoaPhongExcel(
    @Body(new ZodValidationPipe(xuatBaoCaoKhoaPhongSchema)) body: XuatBaoCaoKhoaPhongInput,
    @CurrentUser() user: NguoiDungXacThuc,
    @Req() req: Request & { requestId?: string },
    @Res() res: Response,
  ) {
    const { buffer, fileName } = await this.baoCaoExcelService.xuatBaoCaoExcel(body, user, {
      ip: req.ip ?? null,
      requestId: req.requestId ?? null,
    });
    res.setHeader('Content-Type', EXCEL_MIME_TYPE);
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Content-Disposition', taoContentDisposition(fileName));
    res.send(buffer);
  }
}

@Module({
  controllers: [TongQuanController],
  providers: [TongQuanService, BaoCaoKhoaPhongExcelService],
})
export class TongQuanModule {}

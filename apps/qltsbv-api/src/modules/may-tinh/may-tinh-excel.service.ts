import { BadRequestException, Injectable } from '@nestjs/common';
import {
  LoaiMayTinh,
  LoaiOCung,
  MucDoQuanTrong,
  Prisma,
  TrangThaiTaiSan,
} from '@prisma/client';
import type {
  DongKiemTraNhapExcel,
  KetQuaKiemTraNhapExcel,
  KetQuaThucHienNhapExcel,
} from '@qltsbv/types';
import {
  chongExcelFormulaInjection,
  chuanHoaIpAddress,
  chuanHoaMaTaiSan,
  chuanHoaMacAddress,
  chuanHoaSerial,
} from '@qltsbv/validation';
import ExcelJS from 'exceljs';
import { AuditLogService } from '../../common/audit/audit-log.service';
import type { NguoiDungXacThuc } from '../../common/decorators/auth.decorators';
import {
  kiemTraQuyenTruyCapKhoaPhong,
  taoDieuKienTaiSanTheoPhamVi,
} from '../../common/guards/khoa-phong-scope.helper';
import { PrismaService } from '../../common/prisma/prisma.service';
import {
  kiemTraDanhSachUuidTuyChon,
  kiemTraEnumTuyChon,
  kiemTraUuidTuyChon,
} from '../../common/utils/query-sanitizer.util';
import { dinhDangTomTatOCung, type LocMayTinhParams } from './may-tinh.service';

interface ParsedRow {
  soDong: number;
  maTaiSan: string;
  maMayTinh: string;
  tenMay: string;
  hostname: string;
  serialNumber: string;
  maKhoaPhong: string;
  loaiMay: LoaiMayTinh;
  trangThai: TrangThaiTaiSan;
  mucDoQuanTrong: MucDoQuanTrong;
  hangSanXuat: string;
  model: string;
  cpu: string;
  ramGb: number | null;
  loaiOCung: LoaiOCung;
  dungLuongOCungGb: number | null;
  heDieuHanh: string;
  ip: string;
  mac: string;
  nguoiSuDung: string;
  hanBaoHanh: string;
}

@Injectable()
export class MayTinhExcelService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditLog: AuditLogService,
  ) {}

  async taoFileMau(): Promise<Buffer> {
    const wb = new ExcelJS.Workbook();
    const ws = wb.addWorksheet('MayTinh');
    ws.columns = [
      { header: 'maTaiSan', key: 'maTaiSan', width: 16 },
      { header: 'maMayTinh', key: 'maMayTinh', width: 16 },
      { header: 'tenMay', key: 'tenMay', width: 24 },
      { header: 'hostname', key: 'hostname', width: 20 },
      { header: 'serialNumber', key: 'serialNumber', width: 18 },
      { header: 'maKhoaPhong', key: 'maKhoaPhong', width: 14 },
      { header: 'loaiMay', key: 'loaiMay', width: 14 },
      { header: 'trangThai', key: 'trangThai', width: 18 },
      { header: 'hangSanXuat', key: 'hangSanXuat', width: 14 },
      { header: 'model', key: 'model', width: 22 },
      { header: 'cpu', key: 'cpu', width: 22 },
      { header: 'ramGb', key: 'ramGb', width: 10 },
      { header: 'loaiOCung', key: 'loaiOCung', width: 12 },
      { header: 'dungLuongOCungGb', key: 'dungLuongOCungGb', width: 18 },
      { header: 'heDieuHanh', key: 'heDieuHanh', width: 20 },
      { header: 'ip', key: 'ip', width: 16 },
      { header: 'mac', key: 'mac', width: 20 },
      { header: 'nguoiSuDung', key: 'nguoiSuDung', width: 22 },
      { header: 'hanBaoHanh', key: 'hanBaoHanh', width: 14 },
    ];
    ws.addRow({
      maTaiSan: 'MT-BV-0901',
      maMayTinh: 'PC-0901',
      tenMay: 'PC-KKB-0901',
      hostname: 'BV-KKB-0901',
      serialNumber: 'SN20260901',
      maKhoaPhong: 'KKB',
      loaiMay: 'MAY_BAN',
      trangThai: 'DANG_SU_DUNG',
      hangSanXuat: 'Dell',
      model: 'OptiPlex 7010',
      cpu: 'Intel Core i3-10105 @ 3.70GHz',
      ramGb: 8,
      loaiOCung: 'SSD',
      dungLuongOCungGb: 256,
      heDieuHanh: 'Windows 11 Pro',
      ip: '10.1.1.15',
      mac: 'A4:5E:60:C1:09:01',
      nguoiSuDung: 'BS. Nguyễn Văn B',
      hanBaoHanh: '2029-12-31',
    });

    const guide = wb.addWorksheet('HuongDan');
    guide.addRow(['Cột bắt buộc', 'maTaiSan, maMayTinh, tenMay, hostname, maKhoaPhong']);
    guide.addRow(['loaiMay hợp lệ', Object.values(LoaiMayTinh).join(', ')]);
    guide.addRow(['trangThai hợp lệ', Object.values(TrangThaiTaiSan).join(', ')]);
    guide.addRow(['loaiOCung hợp lệ', Object.values(LoaiOCung).join(', ')]);
    guide.addRow(['heDieuHanh chuẩn', 'Windows 11 Home, Windows 11 Pro, Windows 10 Pro, Linux']);
    guide.addRow(['ip', 'Để trống nếu dùng IP tự động (DHCP); nhập 10.1.<tầng>.x nếu IP cố định']);
    guide.addRow(['Định dạng ngày', 'YYYY-MM-DD (ví dụ 2028-06-30)']);

    const arrayBuffer = await wb.xlsx.writeBuffer();
    return Buffer.from(arrayBuffer);
  }

  private async docFileExcel(buffer: Buffer): Promise<ParsedRow[]> {
    const wb = new ExcelJS.Workbook();
    try {
      await wb.xlsx.load(buffer as unknown as ArrayBuffer);
    } catch {
      throw new BadRequestException({
        maLoi: 'TEP_EXCEL_KHONG_HOP_LE',
        thongDiep:
          'Không thể đọc tệp Excel. Vui lòng kiểm tra tệp đúng định dạng .xlsx và không đặt mật khẩu.',
      });
    }
    const ws = wb.getWorksheet('MayTinh') ?? wb.worksheets[0];
    if (!ws) {
      throw new BadRequestException('Tệp Excel không có sheet dữ liệu hợp lệ.');
    }

    const headerRow = ws.getRow(1);
    const colIndexByName = new Map<string, number>();
    headerRow.eachCell((cell, colNumber) => {
      const name = String(cell.value ?? '').trim();
      if (name) colIndexByName.set(name, colNumber);
    });

    for (const reqCol of ['maTaiSan', 'maMayTinh', 'tenMay', 'hostname', 'maKhoaPhong']) {
      if (!colIndexByName.has(reqCol)) {
        throw new BadRequestException(
          `File Excel thiếu cột bắt buộc "${reqCol}". Vui lòng sử dụng file mẫu chuẩn.`,
        );
      }
    }

    const rows: ParsedRow[] = [];
    const maxRows = Math.min(ws.rowCount, 2001);
    const cellText = (row: ExcelJS.Row, colName: string): string => {
      const idx = colIndexByName.get(colName);
      if (!idx) return '';
      const raw = row.getCell(idx).value;
      if (raw === null || raw === undefined) return '';
      if (raw instanceof Date) return raw.toISOString().slice(0, 10);
      if (typeof raw === 'object' && 'text' in raw) return String(raw.text).trim();
      return String(raw).trim();
    };

    for (let r = 2; r <= maxRows; r++) {
      const row = ws.getRow(r);
      const maTaiSanRaw = cellText(row, 'maTaiSan');
      const tenMayRaw = cellText(row, 'tenMay');
      if (!maTaiSanRaw && !tenMayRaw) continue;

      const ramRaw = cellText(row, 'ramGb');
      const diskCapRaw = cellText(row, 'dungLuongOCungGb');
      const loaiRaw = cellText(row, 'loaiMay').toUpperCase();
      const statusRaw = cellText(row, 'trangThai').toUpperCase();
      const oCungRaw = cellText(row, 'loaiOCung').toUpperCase();

      rows.push({
        soDong: r,
        maTaiSan: maTaiSanRaw ? chuanHoaMaTaiSan(maTaiSanRaw) : '',
        maMayTinh: cellText(row, 'maMayTinh') ? chuanHoaMaTaiSan(cellText(row, 'maMayTinh')) : '',
        tenMay: tenMayRaw,
        hostname: cellText(row, 'hostname'),
        serialNumber: chuanHoaSerial(cellText(row, 'serialNumber')) ?? '',
        maKhoaPhong: cellText(row, 'maKhoaPhong').toUpperCase(),
        loaiMay: (Object.values(LoaiMayTinh).includes(loaiRaw as LoaiMayTinh)
          ? loaiRaw
          : LoaiMayTinh.MAY_BAN) as LoaiMayTinh,
        trangThai: (Object.values(TrangThaiTaiSan).includes(statusRaw as TrangThaiTaiSan)
          ? statusRaw
          : TrangThaiTaiSan.DANG_SU_DUNG) as TrangThaiTaiSan,
        mucDoQuanTrong: MucDoQuanTrong.TRUNG_BINH,
        hangSanXuat: cellText(row, 'hangSanXuat'),
        model: cellText(row, 'model'),
        cpu: cellText(row, 'cpu'),
        ramGb: ramRaw ? Number(ramRaw) : null,
        loaiOCung: (Object.values(LoaiOCung).includes(oCungRaw as LoaiOCung)
          ? oCungRaw
          : LoaiOCung.SSD) as LoaiOCung,
        dungLuongOCungGb: diskCapRaw ? Number(diskCapRaw) : null,
        heDieuHanh: cellText(row, 'heDieuHanh'),
        ip: cellText(row, 'ip'),
        mac: cellText(row, 'mac'),
        nguoiSuDung: cellText(row, 'nguoiSuDung'),
        hanBaoHanh: cellText(row, 'hanBaoHanh'),
      });
    }

    if (rows.length === 0) {
      throw new BadRequestException('File Excel không có dòng dữ liệu nào để kiểm tra.');
    }
    if (ws.rowCount > 2001) {
      throw new BadRequestException('Mỗi lần nhập tối đa 2.000 dòng máy tính.');
    }

    return rows;
  }

  private thongDiepLoiDongNhap(err: unknown): string {
    if (err instanceof Prisma.PrismaClientKnownRequestError) {
      if (err.code === 'P2002') {
        return 'Trùng mã định danh duy nhất (mã tài sản, mã máy tính hoặc mã QR) trong CSDL.';
      }
      if (err.code === 'P2003') {
        return 'Dữ liệu tham chiếu khoa phòng hoặc nhóm tài sản không hợp lệ.';
      }
    }
    return 'Không thể ghi bản ghi vào cơ sở dữ liệu do xung đột hoặc sai ràng buộc.';
  }

  async kiemTraNhapExcel(
    buffer: Buffer,
    user: NguoiDungXacThuc,
  ): Promise<KetQuaKiemTraNhapExcel> {
    const parsed = await this.docFileExcel(buffer);
    return this.kiemTraTuDanhSachDong(parsed, user);
  }

  private async kiemTraTuDanhSachDong(
    parsed: ParsedRow[],
    user: NguoiDungXacThuc,
  ): Promise<KetQuaKiemTraNhapExcel> {
    const maKhoaSet = [...new Set(parsed.map((r) => r.maKhoaPhong).filter(Boolean))];
    const maTaiSanList = [...new Set(parsed.map((r) => r.maTaiSan).filter(Boolean))];
    const maMayTinhList = [...new Set(parsed.map((r) => r.maMayTinh).filter(Boolean))];
    const serialList = [...new Set(parsed.map((r) => r.serialNumber).filter(Boolean))];

    const taiSanConditions: Prisma.TaiSanWhereInput[] = [];
    if (maTaiSanList.length > 0) {
      taiSanConditions.push({ maTaiSan: { in: maTaiSanList } });
    }
    if (serialList.length > 0) {
      taiSanConditions.push({ serialNumber: { in: serialList } });
    }

    const [khoaPhongRows, taiSanDbRows, mayTinhDbRows] = await Promise.all([
      this.prisma.khoaPhong.findMany({
        where: { maKhoaPhong: { in: maKhoaSet }, ngayLuuTru: null },
        select: { id: true, maKhoaPhong: true, coSoId: true },
      }),
      taiSanConditions.length > 0
        ? this.prisma.taiSan.findMany({
            where:
              taiSanConditions.length === 1
                ? taiSanConditions[0]
                : { OR: taiSanConditions },
            select: {
              maTaiSan: true,
              serialNumber: true,
              khoaPhongId: true,
              khoaPhong: { select: { coSoId: true } },
            },
          })
        : Promise.resolve([]),
      maMayTinhList.length > 0 && this.prisma.mayTinh?.findMany
        ? this.prisma.mayTinh.findMany({
            where: { maMayTinh: { in: maMayTinhList } },
            select: { maMayTinh: true, taiSan: { select: { maTaiSan: true } } },
          })
        : Promise.resolve([]),
    ]);

    const khoaMap = new Map(khoaPhongRows.map((k) => [k.maKhoaPhong, k]));
    const dbAssetByMa = new Map<
      string,
      {
        maTaiSan: string;
        serialNumber?: string | null;
        khoaPhongId?: string;
        khoaPhong?: { coSoId: string | null } | null;
      }
    >();
    const dbMaBySerial = new Map<string, string>();
    for (const t of taiSanDbRows as Array<{
      maTaiSan: string;
      serialNumber?: string | null;
      khoaPhongId?: string;
      khoaPhong?: { coSoId: string | null } | null;
    }>) {
      dbAssetByMa.set(t.maTaiSan, t);
      if (t.serialNumber) {
        dbMaBySerial.set(t.serialNumber, t.maTaiSan);
      }
    }
    const dbMaTaiSanByMaMayTinh = new Map<string, string>();
    for (const m of mayTinhDbRows as Array<{
      maMayTinh: string;
      taiSan?: { maTaiSan: string } | null;
    }>) {
      if (m.taiSan?.maTaiSan) {
        dbMaTaiSanByMaMayTinh.set(m.maMayTinh, m.taiSan.maTaiSan);
      }
    }

    const seenMaInFile = new Set<string>();
    const seenMaMayTinhInFile = new Set<string>();
    const seenSerialInFile = new Set<string>();

    const preview: DongKiemTraNhapExcel[] = [];
    for (const r of parsed) {
      const loi: string[] = [];
      const canhBao: string[] = [];

      if (!r.maTaiSan) loi.push('Thiếu maTaiSan');
      if (!r.maMayTinh) loi.push('Thiếu maMayTinh');
      if (!r.tenMay) loi.push('Thiếu tenMay');
      if (!r.hostname) loi.push('Thiếu hostname');
      if (!r.maKhoaPhong) {
        loi.push('Thiếu maKhoaPhong');
      } else {
        const kp = khoaMap.get(r.maKhoaPhong);
        if (!kp) {
          loi.push(`Mã khoa phòng "${r.maKhoaPhong}" không tồn tại`);
        } else {
          try {
            kiemTraQuyenTruyCapKhoaPhong(user, kp.id, kp.coSoId);
          } catch {
            loi.push(`Không có quyền nhập máy cho khoa "${r.maKhoaPhong}"`);
          }
        }
      }

      if (r.ramGb !== null && (!Number.isInteger(r.ramGb) || r.ramGb <= 0 || r.ramGb > 4096)) {
        loi.push('ramGb phải là số nguyên dương (1–4096)');
      }
      if (
        r.dungLuongOCungGb !== null &&
        (!Number.isInteger(r.dungLuongOCungGb) ||
          r.dungLuongOCungGb <= 0 ||
          r.dungLuongOCungGb > 100_000)
      ) {
        loi.push('dungLuongOCungGb phải là số nguyên dương (1–100000)');
      }

      let ipChuan = r.ip;
      let macChuan = r.mac;
      if (r.ip) {
        try {
          ipChuan = chuanHoaIpAddress(r.ip) ?? '';
        } catch (e) {
          loi.push(e instanceof Error ? e.message : 'IP không hợp lệ');
        }
      }
      if (r.mac) {
        try {
          macChuan = chuanHoaMacAddress(r.mac) ?? '';
        } catch (e) {
          loi.push(e instanceof Error ? e.message : 'MAC không hợp lệ');
        }
      }
      if (r.hanBaoHanh && Number.isNaN(Date.parse(r.hanBaoHanh))) {
        loi.push('hanBaoHanh sai định dạng ngày (YYYY-MM-DD)');
      }

      if (r.maTaiSan) {
        if (seenMaInFile.has(r.maTaiSan)) {
          loi.push(`Trùng mã tài sản "${r.maTaiSan}" ngay trong tệp Excel`);
        }
        seenMaInFile.add(r.maTaiSan);
      }

      if (r.maMayTinh) {
        if (seenMaMayTinhInFile.has(r.maMayTinh)) {
          loi.push(`Trùng mã máy tính (maMayTinh) "${r.maMayTinh}" ngay trong tệp Excel`);
        }
        seenMaMayTinhInFile.add(r.maMayTinh);

        const ownerMaTs = dbMaTaiSanByMaMayTinh.get(r.maMayTinh);
        if (ownerMaTs && ownerMaTs !== r.maTaiSan) {
          loi.push(
            `Mã máy tính "${r.maMayTinh}" đã thuộc về tài sản "${ownerMaTs}" trong CSDL`,
          );
        }
      }

      if (r.serialNumber) {
        if (seenSerialInFile.has(r.serialNumber)) {
          loi.push(`Trùng Serial Number "${r.serialNumber}" ngay trong tệp Excel`);
        }
        seenSerialInFile.add(r.serialNumber);

        const ownerBySerial = dbMaBySerial.get(r.serialNumber);
        if (ownerBySerial && ownerBySerial !== r.maTaiSan) {
          loi.push(
            `Serial Number "${r.serialNumber}" đã thuộc về tài sản "${ownerBySerial}" trong CSDL`,
          );
        }
      }

      const existingDb = r.maTaiSan ? dbAssetByMa.get(r.maTaiSan) : undefined;
      const trungTrongDb = Boolean(existingDb);
      if (existingDb) {
        canhBao.push(`Mã tài sản "${r.maTaiSan}" đã tồn tại trong CSDL`);
        // Chong tan cong IDOR: chan ghi de tai san dang thuoc khoa phong ngoai pham vi cua user
        if (existingDb.khoaPhongId) {
          try {
            kiemTraQuyenTruyCapKhoaPhong(
              user,
              existingDb.khoaPhongId,
              existingDb.khoaPhong?.coSoId,
            );
          } catch {
            loi.push(
              `Tài sản "${r.maTaiSan}" đang thuộc khoa phòng ngoài phạm vi quản lý của bạn`,
            );
          }
        }
      }

      preview.push({
        soDong: r.soDong,
        maTaiSan: r.maTaiSan,
        maMayTinh: r.maMayTinh,
        tenMay: r.tenMay,
        hostname: r.hostname,
        serialNumber: r.serialNumber,
        khoaPhongMa: r.maKhoaPhong,
        ip: ipChuan,
        mac: macChuan,
        hopLe: loi.length === 0,
        trungTrongDb,
        loi,
        canhBao,
      });
    }

    return {
      tongDong: preview.length,
      soDongHopLe: preview.filter((p) => p.hopLe).length,
      soDongLoi: preview.filter((p) => !p.hopLe).length,
      soDongTrungDb: preview.filter((p) => p.trungTrongDb).length,
      danhSachXemTruoc: preview,
    };
  }

  async thucHienNhapExcel(
    buffer: Buffer,
    ghiDeTrungLap: boolean,
    user: NguoiDungXacThuc,
    context: { ip: string | null; requestId: string | null },
  ): Promise<KetQuaThucHienNhapExcel> {
    const parsed = await this.docFileExcel(buffer);
    const kiemTra = await this.kiemTraTuDanhSachDong(parsed, user);
    const hopLeSet = new Set(
      kiemTra.danhSachXemTruoc.filter((d) => d.hopLe).map((d) => d.soDong),
    );

    const khoaPhongRows = await this.prisma.khoaPhong.findMany({
      where: { ngayLuuTru: null },
      select: { id: true, maKhoaPhong: true },
    });
    const khoaMap = new Map(khoaPhongRows.map((k) => [k.maKhoaPhong, k.id]));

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

    let daTaoMoi = 0;
    let daCapNhatGhiDe = 0;
    let boQua = 0;
    let thatBai = 0;
    const chiTietLoi: Array<{ soDong: number; maTaiSan: string; lyDo: string }> = [];

    for (const d of kiemTra.danhSachXemTruoc) {
      if (!d.hopLe) {
        thatBai++;
        chiTietLoi.push({ soDong: d.soDong, maTaiSan: d.maTaiSan, lyDo: d.loi.join('; ') });
      }
    }

    for (const r of parsed) {
      if (!hopLeSet.has(r.soDong)) continue;
      const khoaPhongId = khoaMap.get(r.maKhoaPhong);
      if (!khoaPhongId) continue;

      try {
        const existing = await this.prisma.taiSan.findUnique({
          where: { maTaiSan: r.maTaiSan },
          include: { mayTinh: true, khoaPhong: { select: { coSoId: true } } },
        });

        if (existing) {
          if (!ghiDeTrungLap) {
            boQua++;
            continue;
          }
          if (existing.khoaPhongId) {
            kiemTraQuyenTruyCapKhoaPhong(
              user,
              existing.khoaPhongId,
              existing.khoaPhong?.coSoId,
            );
          }
          await this.prisma.$transaction(async (tx) => {
            await tx.taiSan.update({
              where: { id: existing.id },
              data: {
                tenTaiSan: r.tenMay,
                khoaPhongId,
                serialNumber: r.serialNumber || existing.serialNumber,
                hangSanXuat: r.hangSanXuat || existing.hangSanXuat,
                model: r.model || existing.model,
                nguoiSuDung: r.nguoiSuDung || existing.nguoiSuDung,
                trangThai: r.trangThai,
                hanBaoHanh: r.hanBaoHanh ? new Date(r.hanBaoHanh) : existing.hanBaoHanh,
                nguoiCapNhatId: user.id,
                phienBan: { increment: 1 },
              },
            });
            if (existing.mayTinh) {
              await tx.mayTinh.update({
                where: { id: existing.mayTinh.id },
                data: {
                  tenMay: r.tenMay,
                  hostname: r.hostname,
                  loaiMay: r.loaiMay,
                },
              });
              if (r.cpu || r.ramGb || r.heDieuHanh) {
                await tx.cauHinhMayTinh.upsert({
                  where: { mayTinhId: existing.mayTinh.id },
                  update: {
                    ...(r.cpu ? { cpu: r.cpu } : {}),
                    ...(r.ramGb ? { ramGb: r.ramGb } : {}),
                    ...(r.heDieuHanh ? { heDieuHanh: r.heDieuHanh } : {}),
                  },
                  create: {
                    mayTinhId: existing.mayTinh.id,
                    cpu: r.cpu || null,
                    ramGb: r.ramGb,
                    heDieuHanh: r.heDieuHanh || null,
                  },
                });
              }
            }
          });
          daCapNhatGhiDe++;
        } else {
          const ipChuan = r.ip ? chuanHoaIpAddress(r.ip) : null;
          const macChuan = r.mac ? chuanHoaMacAddress(r.mac) : null;
          await this.prisma.taiSan.create({
            data: {
              maTaiSan: r.maTaiSan,
              tenTaiSan: r.tenMay,
              nhomTaiSanId: nhomMayTinh.id,
              khoaPhongId,
              serialNumber: r.serialNumber || null,
              hangSanXuat: r.hangSanXuat || null,
              model: r.model || null,
              qrCode: r.maTaiSan,
              barcode: r.maTaiSan,
              nguoiSuDung: r.nguoiSuDung || null,
              trangThai: r.trangThai,
              hanBaoHanh: r.hanBaoHanh ? new Date(r.hanBaoHanh) : null,
              nguoiTaoId: user.id,
              mayTinh: {
                create: {
                  maMayTinh: r.maMayTinh,
                  tenMay: r.tenMay,
                  hostname: r.hostname,
                  loaiMay: r.loaiMay,
                  cauHinh: {
                    create: {
                      cpu: r.cpu || null,
                      gpu: 'Intel UHD Graphics 630',
                      ramGb: r.ramGb,
                      heDieuHanh: r.heDieuHanh || null,
                    },
                  },
                  ...(r.dungLuongOCungGb
                    ? {
                        oCung: {
                          create: [
                            {
                              tenOCung: 'Lexar',
                              loaiOCung: r.loaiOCung,
                              dungLuongGb: r.dungLuongOCungGb,
                            },
                          ],
                        },
                      }
                    : {}),
                  ...(ipChuan || macChuan
                    ? {
                        cardMang: {
                          create: [
                            {
                              tenAdapter: 'Realtek PCIe GbE Family Controller',
                              diaChiIp: ipChuan,
                              diaChiMac: macChuan,
                              laCardChinh: true,
                            },
                          ],
                        },
                      }
                    : {}),
                },
              },
              lichSuTrangThai: {
                create: [
                  {
                    trangThaiTruoc: null,
                    trangThaiSau: r.trangThai,
                    lyDo: 'Nhập hàng loạt từ Excel',
                    nguoiThucHienId: user.id,
                  },
                ],
              },
            },
          });
          daTaoMoi++;
        }
      } catch (err) {
        thatBai++;
        chiTietLoi.push({
          soDong: r.soDong,
          maTaiSan: r.maTaiSan,
          lyDo: this.thongDiepLoiDongNhap(err),
        });
      }
    }

    await this.auditLog.ghi({
      nguoiThucHienId: user.id,
      tenNguoiThucHien: user.tenDangNhap,
      hanhDong: 'IMPORT_EXCEL_MAY_TINH',
      doiTuong: 'MAY_TINH',
      diaChiIp: context.ip,
      requestId: context.requestId,
      duLieuSau: { ghiDeTrungLap, daTaoMoi, daCapNhatGhiDe, boQua, thatBai },
    });

    return { daTaoMoi, daCapNhatGhiDe, boQua, thatBai, chiTietLoi };
  }

  async xuatDuLieu(
    dinhDang: 'xlsx' | 'csv',
    params: LocMayTinhParams,
    user: NguoiDungXacThuc,
    context: { ip: string | null; requestId: string | null },
  ): Promise<Buffer> {
    const scope = taoDieuKienTaiSanTheoPhamVi(user);
    const khoaPhongIds = kiemTraDanhSachUuidTuyChon(params.khoaPhongIds, 'khoaPhongIds');
    const khoaPhongId = kiemTraUuidTuyChon(params.khoaPhongId, 'khoaPhongId');
    const trangThai = kiemTraEnumTuyChon(
      params.trangThai,
      Object.values(TrangThaiTaiSan),
      'trangThai',
    );
    const khoaFilter =
      khoaPhongIds && khoaPhongIds.length > 0
        ? { khoaPhongId: { in: khoaPhongIds } }
        : khoaPhongId
          ? { khoaPhongId }
          : undefined;

    const rows = await this.prisma.mayTinh.findMany({
      take: 5000,
      where: {
        taiSan: {
          AND: [{ ngayLuuTru: null }, scope, ...(khoaFilter ? [khoaFilter] : [])],
          ...(trangThai ? { trangThai } : {}),
        },
      },
      orderBy: { taiSan: { maTaiSan: 'asc' } },
      include: {
        taiSan: { include: { khoaPhong: true } },
        cauHinh: true,
        oCung: true,
        cardMang: { orderBy: { laCardChinh: 'desc' }, take: 1 },
      },
    });

    const mapped = rows.map((mt) => ({
      maTaiSan: chongExcelFormulaInjection(mt.taiSan.maTaiSan),
      tenMay: chongExcelFormulaInjection(mt.tenMay),
      hostname: chongExcelFormulaInjection(mt.hostname),
      serialNumber: chongExcelFormulaInjection(mt.taiSan.serialNumber ?? ''),
      cpu: chongExcelFormulaInjection(mt.cauHinh?.cpu ?? ''),
      ramGb: mt.cauHinh?.ramGb ?? '',
      oCung: chongExcelFormulaInjection(dinhDangTomTatOCung(mt.oCung) ?? ''),
      heDieuHanh: chongExcelFormulaInjection(mt.cauHinh?.heDieuHanh ?? ''),
      ip: chongExcelFormulaInjection(mt.cardMang[0]?.diaChiIp ?? ''),
      mac: chongExcelFormulaInjection(mt.cardMang[0]?.diaChiMac ?? ''),
      khoaPhong: chongExcelFormulaInjection(mt.taiSan.khoaPhong.tenKhoaPhong),
      nguoiSuDung: chongExcelFormulaInjection(mt.taiSan.nguoiSuDung ?? ''),
      trangThai: mt.taiSan.trangThai,
    }));

    await this.auditLog.ghi({
      nguoiThucHienId: user.id,
      tenNguoiThucHien: user.tenDangNhap,
      hanhDong: 'EXPORT_DU_LIEU_MAY_TINH',
      doiTuong: 'MAY_TINH',
      diaChiIp: context.ip,
      requestId: context.requestId,
      duLieuSau: { dinhDang, soBanGhi: mapped.length },
    });

    if (dinhDang === 'csv') {
      const headers = [
        'Mã tài sản',
        'Tên máy',
        'Hostname',
        'Serial Number',
        'CPU',
        'RAM (GB)',
        'Ổ cứng',
        'Hệ điều hành',
        'IP',
        'MAC',
        'Khoa phòng',
        'Người sử dụng',
        'Trạng thái',
      ];
      const csvEscape = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
      const lines = [
        headers.map(csvEscape).join(','),
        ...mapped.map((r) =>
          [
            r.maTaiSan,
            r.tenMay,
            r.hostname,
            r.serialNumber,
            r.cpu,
            r.ramGb,
            r.oCung,
            r.heDieuHanh,
            r.ip,
            r.mac,
            r.khoaPhong,
            r.nguoiSuDung,
            r.trangThai,
          ]
            .map(csvEscape)
            .join(','),
        ),
      ];
      return Buffer.from('\uFEFF' + lines.join('\r\n'), 'utf8');
    }

    const wb = new ExcelJS.Workbook();
    const ws = wb.addWorksheet('DanhSachMayTinh');
    ws.columns = [
      { header: 'Mã tài sản', key: 'maTaiSan', width: 16 },
      { header: 'Tên máy', key: 'tenMay', width: 22 },
      { header: 'Hostname', key: 'hostname', width: 20 },
      { header: 'Serial Number', key: 'serialNumber', width: 18 },
      { header: 'CPU', key: 'cpu', width: 22 },
      { header: 'RAM (GB)', key: 'ramGb', width: 10 },
      { header: 'Ổ cứng', key: 'oCung', width: 22 },
      { header: 'Hệ điều hành', key: 'heDieuHanh', width: 20 },
      { header: 'IP', key: 'ip', width: 16 },
      { header: 'MAC', key: 'mac', width: 20 },
      { header: 'Khoa phòng', key: 'khoaPhong', width: 24 },
      { header: 'Người sử dụng', key: 'nguoiSuDung', width: 22 },
      { header: 'Trạng thái', key: 'trangThai', width: 16 },
    ];
    ws.addRows(mapped);
    const out = await wb.xlsx.writeBuffer();
    return Buffer.from(out);
  }
}

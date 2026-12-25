import { BadRequestException } from '@nestjs/common';
import {
  LoaiMayTinh,
  LoaiOCung,
  MucDoQuanTrong,
  NhomThietBiCntt,
  PhamViDuLieu,
  TanSuatSuDung,
  TrangThaiTaiSan,
} from '@prisma/client';
import { MA_QUYEN, TAT_CA_MA_QUYEN } from '@qltsbv/types';
import ExcelJS from 'exceljs';
import { describe, expect, it, vi } from 'vitest';
import type { NguoiDungXacThuc } from './common/decorators/auth.decorators';
import {
  giaiMaBufferCsv,
  phanTichCsvDaBien,
  phanTichDungLuongGbChuan,
  phanTichNgayThangChuan,
  phanTichSoNguyenNghiengNgat,
  taoContentDisposition,
} from './common/utils/spreadsheet.util';
import { MayTinhExcelService } from './modules/may-tinh/may-tinh-excel.service';
import { ThietBiCnttService } from './modules/thiet-bi-cntt/thiet-bi-cntt.service';

function taoActorToanVien(): NguoiDungXacThuc {
  return {
    id: '00000000-0000-4000-8000-000000000001',
    tenDangNhap: 'admin.cntt',
    hoTen: 'Quản trị CNTT',
    email: 'admin@qltsbv.local',
    chucDanh: 'Trưởng phòng CNTT',
    mfaDaBat: false,
    buocDoiMatKhau: false,
    cheDoHienThiKhongCoQuyen: 'AN',
    phamViDuLieu: PhamViDuLieu.TOAN_BENH_VIEN,
    phienId: '00000000-0000-4000-8000-000000000099',
    vaiTro: [{ id: 'r-root', maVaiTro: 'root', tenVaiTro: 'Root' }],
    quyen: [...TAT_CA_MA_QUYEN],
    quyenTuVaiTro: [...TAT_CA_MA_QUYEN],
    quyenRieng: [],
    khoaPhongIds: [],
    coSoIds: [],
    khoaPhongPhamVi: [],
    coSoPhamVi: [],
  };
}

function taoActorKhoaLe(khoaId: string): NguoiDungXacThuc {
  return {
    ...taoActorToanVien(),
    id: '00000000-0000-4000-8000-000000000002',
    tenDangNhap: 'nv.kkb',
    phamViDuLieu: PhamViDuLieu.THEO_KHOA_PHONG,
    vaiTro: [{ id: 'r-nv', maVaiTro: 'quan_tri_co_ban', tenVaiTro: 'Nhân viên' }],
    quyen: [MA_QUYEN.TAI_SAN_NHAP_DU_LIEU, MA_QUYEN.TAI_SAN_XUAT_DU_LIEU],
    khoaPhongIds: [khoaId],
  };
}

describe('Ma trận biến số Xuất & Nhập tệp (Excel .xlsx & CSV/TSV đa bảng mã)', () => {
  it('1. Bộ giải mã CSV/Excel xử lý UTF-8 BOM, UTF-16LE BOM, dấu chấm phẩy (;), Tab, sep=, khử tiền tố Formula Injection và chặn tệp nhị phân/ngoặc kép hở', () => {
    // 1a. CSV dau cham phay (Excel tieng Viet) + sep=; + nhay don cong thuc + xuong dong trong ngoac kep
    const semicolonCsv =
      'sep=;\r\n"Mã tài sản";"Tên máy";"Ghi chú"\r\n"MT-01";"\'=PC-FORMULA";"Dòng 1\nDòng 2; có dấu ;"';
    const utf8BomBuf = Buffer.concat([
      Buffer.from([0xef, 0xbb, 0xbf]),
      Buffer.from(semicolonCsv, 'utf8'),
    ]);
    const matrix1 = phanTichCsvDaBien(giaiMaBufferCsv(utf8BomBuf));
    expect(matrix1).toHaveLength(2);
    expect(matrix1[0]).toEqual(['Mã tài sản', 'Tên máy', 'Ghi chú']);
    expect(matrix1[1]?.[1]).toBe('=PC-FORMULA');
    expect(matrix1[1]?.[2]).toBe('Dòng 1\nDòng 2; có dấu ;');

    // 1b. UTF-16LE BOM + Tab delimiter (Excel "Unicode Text")
    const tsvText = 'STT\tTên thiết bị y tế\tSố lượng bàn giao\r\n1\tMáy chủ HIS\t2';
    const utf16LeBuf = Buffer.concat([
      Buffer.from([0xff, 0xfe]),
      Buffer.from(tsvText, 'utf16le'),
    ]);
    const matrix2 = phanTichCsvDaBien(giaiMaBufferCsv(utf16LeBuf));
    expect(matrix2[1]).toEqual(['1', 'Máy chủ HIS', '2']);

    // 1c. Chan tep rỗng, tep ZIP (.xlsx) doi duoi thanh .csv, va CSV ngoac kep chua dong
    expect(() => giaiMaBufferCsv(Buffer.alloc(0))).toThrow(BadRequestException);
    const fakeZipAsCsv = Buffer.from([0x50, 0x4b, 0x03, 0x04, 0x14, 0x00]);
    expect(() => giaiMaBufferCsv(fakeZipAsCsv)).toThrow(BadRequestException);
    expect(() => phanTichCsvDaBien('"Mã tài sản","Tên máy\r\n"MT-01","PC-01"')).toThrow(
      BadRequestException,
    );

    // 1d. Header Content-Disposition chuan RFC 5987 va khong cho phep CRLF injection
    const cd = taoContentDisposition('danh-sach\r\nSet-Cookie:x=1.xlsx');
    expect(cd).not.toContain('\r');
    expect(cd).not.toContain('\n');
    expect(cd).toContain("filename*=UTF-8''");
  });

  it('2. Chuẩn hóa Ngày tháng (ISO, DD/MM/YYYY, Excel serial, chặn 31/02/2026) và Dung lượng / Số nguyên nghiêm ngặt', () => {
    expect(phanTichNgayThangChuan('2029-12-31', 'Hạn BH')).toEqual({
      hopLe: true,
      isoDate: '2029-12-31',
    });
    expect(phanTichNgayThangChuan('31/12/2029', 'Hạn BH')).toEqual({
      hopLe: true,
      isoDate: '2029-12-31',
    });
    // Excel serial 47482 = 2029-12-30
    const serialRes = phanTichNgayThangChuan('47482', 'Hạn BH');
    expect(serialRes.hopLe).toBe(true);
    if (serialRes.hopLe) expect(serialRes.isoDate).toBe('2029-12-30');

    // Chan ngay khong ton tai tren lich (31/02/2026, 29/02/2025 nam khong nhuan, nam 1800)
    expect(phanTichNgayThangChuan('31/02/2026', 'Hạn BH').hopLe).toBe(false);
    expect(phanTichNgayThangChuan('2025-02-29', 'Hạn BH').hopLe).toBe(false);
    expect(phanTichNgayThangChuan('1800-01-01', 'Hạn BH').hopLe).toBe(false);

    // Dung luong GB / TB
    expect(phanTichDungLuongGbChuan('16 GB', 'RAM', 4096)).toEqual({ hopLe: true, giaTri: 16 });
    expect(phanTichDungLuongGbChuan('1 TB', 'Ổ cứng', 100_000)).toEqual({
      hopLe: true,
      giaTri: 1024,
    });
    expect(phanTichDungLuongGbChuan('0', 'RAM', 4096).hopLe).toBe(false);
    expect(phanTichDungLuongGbChuan('-8', 'RAM', 4096).hopLe).toBe(false);
    expect(phanTichDungLuongGbChuan('8.5', 'RAM', 4096).hopLe).toBe(false);

    // So nguyen nghiem ngat: khong bien chuoi rac "abc" thanh 0/1
    expect(phanTichSoNguyenNghiengNgat('abc', 'Số lượng', 0, 1000).hopLe).toBe(false);
    expect(phanTichSoNguyenNghiengNgat('1.250', 'Số lượng', 0, 5000)).toEqual({
      hopLe: true,
      giaTri: 1250,
    });
  });

  it('3. Máy tính Round-Trip khép kín (Xuất .xlsx & Xuất .csv -> chỉnh sửa -> Nhập lại ghi đè đầy đủ RAM, ổ cứng, IP/MAC, trạng thái, không nhân đôi dấu nháy đơn)', async () => {
    const actor = taoActorToanVien();
    const dbRecord = {
      id: 'mt-01',
      maMayTinh: 'PC-KKB-01',
      tenMay: '+PC-KHAM-BENH-01', // Bat dau bang '+' de test chong Formula Injection & unescape round-trip
      hostname: 'BV-KKB-01',
      loaiMay: LoaiMayTinh.ALL_IN_ONE,
      taiSan: {
        id: 'ts-01',
        maTaiSan: 'MT-BV-0001',
        serialNumber: 'SN-KKB-0001',
        hangSanXuat: 'HP',
        model: 'ProOne 440 G9',
        nguoiSuDung: '@BS. Trần Thị Mai',
        trangThai: TrangThaiTaiSan.DANG_SU_DUNG,
        mucDoQuanTrong: MucDoQuanTrong.CAO,
        hanBaoHanh: new Date('2028-08-15T00:00:00.000Z'),
        khoaPhongId: 'kp-kkb',
        ngayLuuTru: null,
        khoaPhong: {
          id: 'kp-kkb',
          maKhoaPhong: 'KKB',
          tenKhoaPhong: 'Khoa Khám bệnh',
          coSoId: 'cs-1',
        },
      },
      cauHinh: { cpu: 'Intel Core i5-12500', ramGb: 16, heDieuHanh: 'Windows 11 Pro' },
      oCung: [{ id: 'disk-1', loaiOCung: LoaiOCung.NVME, dungLuongGb: 512 }],
      cardMang: [
        {
          id: 'nic-1',
          diaChiIp: '10.1.2.25',
          diaChiMac: 'A4:5E:60:11:22:33',
          laCardChinh: true,
        },
      ],
    };

    const txMock = {
      taiSan: { update: vi.fn().mockResolvedValue({}) },
      lichSuTrangThai: { create: vi.fn().mockResolvedValue({}) },
      mayTinh: { update: vi.fn().mockResolvedValue({}) },
      cauHinhMayTinh: { upsert: vi.fn().mockResolvedValue({}) },
      oCung: { update: vi.fn().mockResolvedValue({}), create: vi.fn() },
      cardMang: { update: vi.fn().mockResolvedValue({}), create: vi.fn() },
    };

    const mockPrisma = {
      cauHinhHeThong: { findMany: vi.fn().mockResolvedValue([]) },
      mayTinh: {
        findMany: vi.fn().mockImplementation((args?: { where?: { maMayTinh?: unknown } }) => {
          if (args?.where && 'maMayTinh' in args.where) {
            return Promise.resolve([
              { maMayTinh: 'PC-KKB-01', taiSan: { maTaiSan: 'MT-BV-0001' } },
            ]);
          }
          return Promise.resolve([dbRecord]);
        }),
      },
      khoaPhong: {
        findMany: vi.fn().mockResolvedValue([
          {
            id: 'kp-kkb',
            maKhoaPhong: 'KKB',
            tenKhoaPhong: 'Khoa Khám bệnh',
            coSoId: 'cs-1',
          },
        ]),
      },
      taiSan: {
        findMany: vi.fn().mockResolvedValue([
          {
            maTaiSan: 'MT-BV-0001',
            serialNumber: 'SN-KKB-0001',
            khoaPhongId: 'kp-kkb',
            ngayLuuTru: null,
            khoaPhong: { coSoId: 'cs-1' },
          },
        ]),
        findUnique: vi.fn().mockResolvedValue({
          ...dbRecord.taiSan,
          mayTinh: {
            id: 'mt-01',
            maMayTinh: 'PC-KKB-01',
            oCung: dbRecord.oCung,
            cardMang: dbRecord.cardMang,
          },
        }),
        create: vi.fn(),
      },
      nhomTaiSan: { findFirst: vi.fn().mockResolvedValue({ id: 'nhom-mt' }) },
      $transaction: vi.fn().mockImplementation(async (cb: (tx: typeof txMock) => Promise<void>) =>
        cb(txMock),
      ),
    };

    const svc = new MayTinhExcelService(mockPrisma as never, { ghi: vi.fn() } as never);

    // A. Xuat ra .xlsx (co 3 dong tieu de benh vien o tren + dong header thu 4) -> kiemTraNhapExcel doc thang duoc!
    const exportedXlsx = await svc.xuatDuLieu('xlsx', {}, actor, { ip: null, requestId: null });
    const previewFromXlsx = await svc.kiemTraNhapExcel(
      exportedXlsx,
      actor,
      'danh-sach-may-tinh.xlsx',
    );
    expect(previewFromXlsx.tongDong).toBe(1);
    expect(previewFromXlsx.soDongHopLe).toBe(1);
    expect(previewFromXlsx.soDongTrungDb).toBe(1);
    // Dam bao khong bi nhan doi dau nhay don ('+PC-KHAM-BENH-01 -> +PC-KHAM-BENH-01)
    expect(previewFromXlsx.danhSachXemTruoc[0]?.tenMay).toBe('+PC-KHAM-BENH-01');
    expect(previewFromXlsx.danhSachXemTruoc[0]?.maMayTinh).toBe('PC-KKB-01');

    // B. Xuat ra .csv -> sua Trang thai sang "Đang bảo trì", RAM sang 32, O cung sang 1024, IP sang 10.1.2.99 -> Nhap lai ghiDeTrungLap=true
    const exportedCsv = await svc.xuatDuLieu('csv', {}, actor, { ip: null, requestId: null });
    const editedCsvText = exportedCsv
      .toString('utf8')
      .replace('"Đang sử dụng"', '"Đang bảo trì"')
      .replace(',"16",', ',"32",')
      .replace(',"512",', ',"1024",')
      .replace('"10.1.2.25"', '"10.1.2.99"');

    const importCsvRes = await svc.thucHienNhapExcel(
      Buffer.from(editedCsvText, 'utf8'),
      true,
      actor,
      { ip: '127.0.0.1', requestId: 'req-rt-1' },
      'danh-sach-may-tinh.csv',
    );
    expect(importCsvRes.daCapNhatGhiDe).toBe(1);
    expect(importCsvRes.thatBai).toBe(0);
    expect(txMock.taiSan.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          tenTaiSan: '+PC-KHAM-BENH-01',
          nguoiSuDung: '@BS. Trần Thị Mai',
          trangThai: TrangThaiTaiSan.DANG_BAO_TRI,
          mucDoQuanTrong: MucDoQuanTrong.CAO,
        }),
      }),
    );
    expect(txMock.lichSuTrangThai.create).toHaveBeenCalledTimes(1);
    expect(txMock.cauHinhMayTinh.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        update: expect.objectContaining({ ramGb: 32 }),
      }),
    );
    expect(txMock.oCung.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: { loaiOCung: LoaiOCung.NVME, dungLuongGb: 1024 },
      }),
    );
    expect(txMock.cardMang.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ diaChiIp: '10.1.2.99' }),
      }),
    );
  });

  it('4. Máy tính bắt chính xác mọi biến số lỗi: sai Enum Loại máy/Trạng thái/Ổ cứng, trùng MAC trong file, Hostname có khoảng trắng, lỗi công thức #REF!, ngày ảo, tài sản đã lưu trữ mềm và vượt 2.000 dòng', async () => {
    const actor = taoActorKhoaLe('kp-kkb');
    const mockPrisma = {
      khoaPhong: {
        findMany: vi.fn().mockResolvedValue([
          { id: 'kp-kkb', maKhoaPhong: 'KKB', tenKhoaPhong: 'Khoa Khám bệnh', coSoId: 'cs-1' },
        ]),
      },
      taiSan: {
        findMany: vi.fn().mockResolvedValue([
          {
            maTaiSan: 'MT-ARCHIVED',
            serialNumber: null,
            khoaPhongId: 'kp-kkb',
            ngayLuuTru: new Date('2026-10-01T00:00:00Z'),
            khoaPhong: { coSoId: 'cs-1' },
          },
        ]),
      },
      mayTinh: { findMany: vi.fn().mockResolvedValue([]) },
    };
    const svc = new MayTinhExcelService(mockPrisma as never, { ghi: vi.fn() } as never);

    const wb = new ExcelJS.Workbook();
    const ws = wb.addWorksheet('MayTinh');
    ws.addRow([
      'Mã tài sản',
      'Mã máy tính',
      'Tên máy',
      'Hostname',
      'Mã khoa phòng',
      'Loại máy',
      'Trạng thái',
      'Loại ổ cứng',
      'RAM (GB)',
      'Địa chỉ MAC',
      'Hạn bảo hành',
    ]);
    // Dong 2: Sai loai may, sai trang thai, sai loai o cung, hostname co dau cach, ngay 31/02/2026
    ws.addRow([
      'MT-ERR-01',
      'PC-ERR-01',
      'Máy lỗi tổng hợp',
      'HOST CO DAU CACH',
      'KKB',
      'MAY_BAY',
      'TRANG_THAI_LA',
      'FLOPPY',
      '16GB',
      'A4-5E-60-00-00-11',
      '31/02/2026',
    ]);
    // Dong 3: Trung MAC voi dong 2 + o RAM chua loi cong thuc #REF! + ghi de tai san da xoa mem
    const row3 = ws.addRow([
      'MT-ARCHIVED',
      'PC-ERR-02',
      'Máy lưu trữ mềm',
      'BV-KKB-02',
      'KKB',
      'Laptop',
      'Đang sử dụng',
      'SSD',
      '',
      'a45e.6000.0011',
      '15/06/2029',
    ]);
    row3.getCell(9).value = { formula: '1/0', result: { error: '#DIV/0!' } } as never;

    const buf = Buffer.from(await wb.xlsx.writeBuffer());
    const res = await svc.kiemTraNhapExcel(buf, actor, 'kiem-tra-loi.xlsx');

    expect(res.tongDong).toBe(2);
    expect(res.soDongHopLe).toBe(0);
    expect(res.soDongLoi).toBe(2);

    const errRow1 = res.danhSachXemTruoc[0]!.loi.join(' | ');
    expect(errRow1).toContain('Hostname không được chứa khoảng trắng');
    expect(errRow1).toContain('Loại máy "MAY_BAY" không hợp lệ');
    expect(errRow1).toContain('Trạng thái "TRANG_THAI_LA" không hợp lệ');
    expect(errRow1).toContain('Loại ổ cứng "FLOPPY" không hợp lệ');
    expect(errRow1).toContain('không phải ngày lịch hợp lệ');

    const errRow2 = res.danhSachXemTruoc[1]!.loi.join(' | ');
    expect(errRow2).toContain('RAM (GB) chứa lỗi công thức Excel');
    expect(errRow2).toContain('Trùng địa chỉ MAC "A4:5E:60:00:00:11"');
    expect(errRow2).toContain('đã lưu trữ');

    // Kiem tra chan vuot 2.000 dong qua CSV
    const lines = ['maTaiSan,maMayTinh,tenMay,hostname,maKhoaPhong'];
    for (let i = 1; i <= 2005; i += 1) {
      lines.push(`MT-${i},PC-${i},May ${i},HOST-${i},KKB`);
    }
    await expect(
      svc.kiemTraNhapExcel(Buffer.from(lines.join('\n'), 'utf8'), actor, 'qua-tai.csv'),
    ).rejects.toThrow(BadRequestException);
  });

  it('5. Thiết bị Phòng CNTT: Round-trip Phiếu báo cáo tháng (.xlsx & .csv), bỏ qua dòng Tổng cộng & Chữ ký, bảo toàn Nhóm thiết bị hiện có và bắt lỗi số lượng hỏng > số lượng thực tế/bàn giao', async () => {
    const actor = taoActorToanVien();
    const now = new Date('2026-12-01T00:00:00Z');
    const existingItem = {
      id: 'tb-1',
      thuTu: 1,
      tenThietBi: 'Thiết bị lưu trữ đồng bộ dữ liệu tập trung', // Khong chua tu khoa "server/switch" -> neu khong bao toan se bi roi ve MAY_IN_NGOAI_VI
      nhomThietBi: NhomThietBiCntt.HA_TANG_CNTT,
      model: 'Synology RS1221+',
      serialNumber: '=SN-NAS-01',
      hangSanXuat: 'Synology',
      xuatXu: 'Đài Loan',
      namSanXuat: 2024,
      soLuongBanGiao: 2,
      soLuongThucTe: 2,
      soLuongHong: 0,
      tanSuatSuDung: TanSuatSuDung.THUONG_XUYEN,
      nguoiPhuTrach: 'KS. Lê Văn C',
      ghiChu: 'Hoạt động ổn định',
      nguoiTaoId: actor.id,
      ngayLuuTru: null,
      ngayTao: now,
      ngayCapNhat: now,
    };

    const updateMock = vi.fn().mockImplementation(({ data }) =>
      Promise.resolve({ ...existingItem, ...data }),
    );
    const createMock = vi.fn().mockImplementation(({ data }) =>
      Promise.resolve({ ...existingItem, id: 'tb-new', ...data }),
    );

    const mockPrisma = {
      thietBiPhongCntt: {
        findMany: vi.fn().mockResolvedValue([existingItem]),
        update: updateMock,
        create: createMock,
      },
    };

    const cnttSvc = new ThietBiCnttService(mockPrisma as never, { ghi: vi.fn() } as never);

    // 5a. File mau nhap dung chung khuon mau phieu bao cao 13 cot (A->M, dong bang A1:M8, khong cot 14) va doc/tao moi thanh cong 100%
    const sampleBuf = await cnttSvc.taoFileMauNhap();
    const sampleWb = new ExcelJS.Workbook();
    await sampleWb.xlsx.load(sampleBuf as unknown as Parameters<typeof sampleWb.xlsx.load>[0]);
    const sampleSheet = sampleWb.getWorksheet('Sheet1');
    expect(sampleSheet).toBeDefined();
    expect(sampleSheet?.views[0]).toMatchObject({ state: 'frozen', xSplit: 1, ySplit: 8 });
    expect(sampleSheet?.getCell('A7').value).toBe('Phòng QTTB - VTYT nhập');
    expect(sampleSheet?.getCell('I7').value).toBe('Đơn vị sử dụng nhập');
    expect(sampleSheet?.getRow(8).getCell(2).value).toBe('Tên thiết bị y tế');
    expect(sampleSheet?.getRow(8).getCell(13).value).toBe('Ghi chú');
    expect(sampleSheet?.getRow(8).getCell(14).value).toBeNull();

    const sampleImportRes = await cnttSvc.nhapFile(
      sampleBuf,
      'mau-nhap-thiet-bi-cntt.xlsx',
      false,
      actor,
      { ip: null, requestId: null },
    );
    expect(sampleImportRes.tongDong).toBe(1);
    expect(sampleImportRes.daTaoMoi).toBe(1);
    expect(sampleImportRes.loi).toHaveLength(0);

    // 5b. Xuat phieu bao cao thang .xlsx (dung mau 13 cot, khong chen dong Tong cong, co Chu ky) -> Nhap nguoc lai voi ghiDeTrungTen=true
    const { buffer: phieuXlsx } = await cnttSvc.xuatPhieu('xlsx', 10, 2026, actor, {
      ip: null,
      requestId: null,
    });
    const exportWb = new ExcelJS.Workbook();
    await exportWb.xlsx.load(phieuXlsx as unknown as Parameters<typeof exportWb.xlsx.load>[0]);
    const exportSheet = exportWb.getWorksheet('Sheet1');
    expect(exportSheet?.getCell('A3').value).toBe(
      'PHIẾU BÁO CÁO TÌNH TRẠNG TÀI SẢN THÁNG 10/2026',
    );
    expect(exportSheet?.getCell('K10').value).toBe('Cần Thơ, ngày ...... tháng ...... năm 2026');
    expect(exportSheet?.getCell('B12').value).toBe('Trưởng/ Phó đơn vị');
    expect(exportSheet?.getCell('K12').value).toBe('Người lập');

    const roundTripRes = await cnttSvc.nhapFile(
      phieuXlsx,
      'phieu-bao-cao-10-2026.xlsx',
      true,
      actor,
      { ip: null, requestId: null },
    );
    // Phai bo qua dong ngay thang va dong chu ky, chi xu ly dung 1 dong thiet bi!
    expect(roundTripRes.tongDong).toBe(1);
    expect(roundTripRes.daCapNhat).toBe(1);
    expect(roundTripRes.loi).toHaveLength(0);
    expect(updateMock).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          nhomThietBi: NhomThietBiCntt.HA_TANG_CNTT, // Bao toan nhom cu!
          serialNumber: '=SN-NAS-01', // Khong bi nhan doi nhay don!
        }),
      }),
    );

    // 5b2. Kiem tra nhap dong chua kiem ke (bo trong SL thuc te, SL hong, Tan suat, Nguoi phu trach) & chan trang bien the "Trưởng / Phó đơn vị"
    const hospitalSampleCsv = Buffer.from(
      '\uFEFFSTT,Tên thiết bị y tế,Chủng loại (Model),Số Serial,Hãng sản xuất,Xuất xứ,Năm sản xuất,Số lượng bàn giao,Số lượng thực tế,Số lượng hỏng,Tần suất sử dụng,Người phụ trách quản lý,Ghi chú\r\n' +
        '31,Đầu đọc vân tay,ZK9500,,ZKT,Trung Quốc,,52,,,,,51 cái trên biên bản\r\n' +
        ',,,,,,,,,,"Cần Thơ, ngày ...... tháng ......năm 2026",,\r\n' +
        ',Trưởng / Phó đơn vị,,,,,,,,,Người lập,,\r\n' +
        ',"(Ký, ghi rõ họ tên)",,,,,,,,,"(Ký, ghi rõ họ tên)",,',
      'utf8',
    );
    const hospitalSampleRes = await cnttSvc.nhapFile(
      hospitalSampleCsv,
      'phieu-benh-vien.csv',
      true,
      actor,
      { ip: null, requestId: null },
    );
    expect(hospitalSampleRes.tongDong).toBe(1);
    expect(hospitalSampleRes.daTaoMoi).toBe(1);
    expect(hospitalSampleRes.loi).toHaveLength(0);

    // 5c. Kiem tra bat loi soLuongHong > max(banGiao, thucTe), namSanXuat sai va tanSuat la qua CSV dau cham phay
    const badCsv = Buffer.from(
      '\uFEFFSTT;Tên thiết bị y tế;Năm sản xuất;Số lượng bàn giao;Số lượng thực tế;Số lượng hỏng;Tần suất sử dụng\r\n' +
        '1;Máy in laser khoa Dược;2099;2;2;5;Thỉnh thoảng mới dùng\r\n' +
        ';Tổng cộng;;2;2;5;',
      'utf8',
    );
    const badRes = await cnttSvc.nhapFile(badCsv, 'kiem-ke-loi.csv', true, actor, {
      ip: null,
      requestId: null,
    });
    expect(badRes.tongDong).toBe(1);
    expect(badRes.loi).toHaveLength(1);
    expect(badRes.loi[0]!.lyDo).toContain('Số lượng hỏng (5) vượt quá tổng số lượng thiết bị (2)');
    expect(badRes.loi[0]!.lyDo).toContain('Tần suất sử dụng "Thỉnh thoảng mới dùng" không hợp lệ');
  });
});

import { describe, expect, it } from 'vitest';
import {
  capNhatHangLoatMayTinhSchema,
  capNhatHoSoCaNhanSchema,
  chongExcelFormulaInjection,
  chuanHoaIpAddress,
  chuanHoaMaTaiSan,
  chuanHoaMacAddress,
  chuanHoaSerial,
  dangNhapSchema,
  matKhauManhSchema,
  taoMayTinhSchema,
} from './index';

describe('Chuan hoa du lieu & Bao ve Formula Injection', () => {
  it('chuan hoa ma tai san va serial number ve chu hoa', () => {
    expect(chuanHoaMaTaiSan('  mt bv 001  ')).toBe('MT-BV-001');
    expect(chuanHoaSerial('  sn001a ')).toBe('SN001A');
    expect(chuanHoaSerial('   ')).toBeNull();
  });

  it('chuan hoa dia chi MAC hop le va tu choi MAC sai', () => {
    expect(chuanHoaMacAddress('a4-5e-60-c1-8b-22')).toBe('A4:5E:60:C1:8B:22');
    expect(chuanHoaMacAddress('a45e.60c1.8b22')).toBe('A4:5E:60:C1:8B:22');
    expect(() => chuanHoaMacAddress('INVALID-MAC')).toThrow();
  });

  it('kiem tra dia chi IPv4 va IPv6 hop le', () => {
    expect(chuanHoaIpAddress(' 10.20.12.41 ')).toBe('10.20.12.41');
    expect(chuanHoaIpAddress('fe80::1')).toBe('fe80::1');
    expect(() => chuanHoaIpAddress('999.999.1.1')).toThrow();
  });

  it('vo hieu hoa CSV/Excel Formula Injection cho ky tu nguy hiem', () => {
    expect(chongExcelFormulaInjection('=HYPERLINK("http://evil.test")')).toBe(
      '\'=HYPERLINK("http://evil.test")',
    );
    expect(chongExcelFormulaInjection('+cmd|"/C calc"!A0')).toBe('\'+cmd|"/C calc"!A0');
    expect(chongExcelFormulaInjection('-2+3')).toBe('\'-2+3');
    expect(chongExcelFormulaInjection('@SUM(1+1)')).toBe('\'@SUM(1+1)');
    expect(chongExcelFormulaInjection('Khoa Khám bệnh')).toBe('Khoa Khám bệnh');
  });

  it('kiem tra Zod schemas cho dang nhap, mat khau manh va may tinh', () => {
    expect(dangNhapSchema.safeParse({ tenDangNhap: 'ab', matKhau: '123' }).success).toBe(false);
    expect(matKhauManhSchema.safeParse('123456').success).toBe(false);
    expect(matKhauManhSchema.safeParse('BenhVien@2026!').success).toBe(true);

    const validPc = taoMayTinhSchema.safeParse({
      maTaiSan: 'MT-BV-0100',
      maMayTinh: 'PC-0100',
      tenMay: 'PC-KKB-01',
      hostname: 'BV-KKB-01',
      khoaPhongId: '11111111-1111-4111-8111-111111111111',
      cardMang: [
        {
          tenAdapter: 'Eth0',
          diaChiIp: '10.20.10.10',
          diaChiMac: 'A4:5E:60:C1:00:01',
          laCardChinh: true,
        },
      ],
    });
    expect(validPc.success).toBe(true);

    // capNhatHangLoatMayTinhSchema phai tu choi khi khong chon bat ky truong cap nhat nao
    const emptyBulk = capNhatHangLoatMayTinhSchema.safeParse({
      ids: ['11111111-1111-4111-8111-111111111111'],
      lyDo: 'Thử không đổi gì',
    });
    expect(emptyBulk.success).toBe(false);

    // oCung phai tu choi khi conTrongGb > dungLuongGb va hanBaoHanh < ngayMua
    const invalidDiskAndWarranty = taoMayTinhSchema.safeParse({
      maTaiSan: 'MT-BV-0101',
      maMayTinh: 'PC-0101',
      tenMay: 'PC-KKB-02',
      khoaPhongId: '11111111-1111-4111-8111-111111111111',
      ngayMua: '2026-06-01',
      hanBaoHanh: '2025-01-01',
      oCung: [{ loaiOCung: 'NVMe', dungLuongGb: 512, conTrongGb: 1024 }],
    });
    expect(invalidDiskAndWarranty.success).toBe(false);

    expect(
      capNhatHoSoCaNhanSchema.safeParse({ hoTen: 'Nguyễn Văn A' }).success,
    ).toBe(true);
    expect(
      capNhatHoSoCaNhanSchema.safeParse({
        hoTen: 'Nguyễn Văn A',
        email: '  nguyenvana@gmail.com ',
      }).success,
    ).toBe(true);
    expect(
      capNhatHoSoCaNhanSchema.safeParse({
        hoTen: 'Nguyễn Văn A',
        email: 'khong-phai-email',
      }).success,
    ).toBe(false);
  });
});

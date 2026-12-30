import { MA_MAU_EMAIL_NHAC_HAN } from '@qltsbv/types';
import { describe, expect, it } from 'vitest';
import {
  DANH_SACH_MAU_EMAIL_MAC_DINH,
  LOGO_BVDNC_CID,
  docLogoBvdncBase64,
  hopNhatDanhSachMauEmail,
  taoEmailMauXemTruoc,
  taoNoiDungEmailKiemTra,
  taoNoiDungEmailNhacHan,
  taoNoiDungEmailTongHopNgay,
} from './dich-vu-cntt-email-template';

describe('dich-vu-cntt-email-template (4 mẫu chuẩn Bệnh viện Đại học Nam Cần Thơ)', () => {
  it('đọc được tệp logo Bệnh viện Đại học Nam Cần Thơ dạng base64 hợp lệ', () => {
    const b64 = docLogoBvdncBase64();
    expect(b64).toBeTruthy();
    expect((b64 ?? '').length).toBeGreaterThan(1000);
  });

  it('cung cấp đủ 4 mẫu mặc định có logo, ngắt dòng chủ đích và chuẩn BVDNC', () => {
    expect(DANH_SACH_MAU_EMAIL_MAC_DINH.map((m) => m.id)).toEqual([
      MA_MAU_EMAIL_NHAC_HAN.HANH_CHINH,
      MA_MAU_EMAIL_NHAC_HAN.NHANH_GON,
      MA_MAU_EMAIL_NHAC_HAN.KHAN_CAP,
      MA_MAU_EMAIL_NHAC_HAN.TONG_HOP_NGAY,
    ]);
    for (const mau of DANH_SACH_MAU_EMAIL_MAC_DINH) {
      expect(mau.hienThiLogo).toBe(true);
      expect(mau.chuKyChanTrang).toContain('Bệnh viện Đại học Nam Cần Thơ');
    }
  });

  it('dựng mẫu Hành chính (SMTP) có nhúng logo CID, thay thế biến và chống HTML/Header injection', () => {
    const mail = taoNoiDungEmailNhacHan({
      tenDichVu: 'Chữ ký số <script>alert(1)</script>',
      doiTuong: 'BS. Nguyễn Văn A\r\nBcc: attacker@evil.test',
      donVi: 'Khoa Khám bệnh',
      thongTinQuanLy: 'SN-2026-001',
      ngayHetHan: '2027-01-05',
      soNgayConLai: 7,
      mocNhan: 'Sắp hết hạn',
      nguoiPhuTrach: 'Nguyễn Hoàng An',
      cheDoAnh: 'smtp',
    });

    expect(mail.subject).not.toContain('\r');
    expect(mail.subject).not.toContain('\n');
    expect(mail.subject).toContain('05/01/2027');
    expect(mail.html).toContain(`cid:${LOGO_BVDNC_CID}`);
    expect(mail.inlineAttachments?.length).toBe(1);
    expect(mail.inlineAttachments?.[0]?.cid).toBe(LOGO_BVDNC_CID);
    expect(mail.html).not.toContain('<script>');
    expect(mail.html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
    expect(mail.html).toContain('BỆNH VIỆN ĐẠI HỌC NAM CẦN THƠ');
    // Kiểm tra ngắt dòng chủ đích thành thẻ <p> và <br />
    expect(mail.html).toContain('<br />');
  });

  it('dựng đủ 4 mẫu ở chế độ Xem trước (data:image/png) không đính kèm CID rời', () => {
    for (const id of Object.values(MA_MAU_EMAIL_NHAC_HAN)) {
      const preview = taoEmailMauXemTruoc({ mauEmailId: id, cheDoAnh: 'preview' });
      expect(preview.subject.length).toBeGreaterThan(10);
      expect(preview.html).toContain('data:image/png;base64,');
      expect(preview.inlineAttachments).toBeUndefined();
      expect(preview.text).toContain('BỆNH VIỆN ĐẠI HỌC NAM CẦN THƠ');
    }
  });

  it('dựng mẫu Tổng hợp trong ngày gom nhiều mục sắp xếp theo độ khẩn cấp', () => {
    const mail = taoNoiDungEmailTongHopNgay({
      ngayBaoCao: '2026-12-29',
      cheDoAnh: 'smtp',
      danhSachMuc: [
        {
          tenDichVu: 'SSL Portal',
          doiTuong: 'Cổng thông tin',
          donVi: 'Phòng CNTT',
          thongTinQuanLy: '*.bv.nctu.edu.vn',
          ngayHetHan: '2027-01-28',
          soNgayConLai: 30,
          mocNhan: 'Nhắc sớm',
          nguoiPhuTrach: 'Hy',
        },
        {
          tenDichVu: 'Chữ ký số',
          doiTuong: 'BS. Hà',
          donVi: 'Khoa Khám bệnh',
          thongTinQuanLy: 'SN-01',
          ngayHetHan: '2026-12-28',
          soNgayConLai: -1,
          mocNhan: 'Quá hạn',
          nguoiPhuTrach: 'An',
        },
      ],
    });

    expect(mail.subject).toContain('2 dịch vụ CNTT');
    expect(mail.subject).toContain('29/12/2026');
    expect(mail.html.indexOf('Chữ ký số')).toBeLessThan(mail.html.indexOf('SSL Portal'));
    expect(mail.html).toContain('Khẩn cấp (≤ 7 ngày): 1');
    expect(mail.inlineAttachments?.length).toBe(1);
  });

  it('hợp nhất tùy chỉnh giữ lại đầy đủ 4 mẫu và cho phép tắt logo / ẩn thông tin quản lý', () => {
    const merged = hopNhatDanhSachMauEmail([
      {
        id: MA_MAU_EMAIL_NHAC_HAN.NHANH_GON,
        tenMau: 'Nhắc nhanh Khoa CNTT',
        hienThiLogo: false,
        hienThiThongTinQuanLy: false,
      },
    ]);
    expect(merged).toHaveLength(4);
    const nhanhGon = merged.find((m) => m.id === MA_MAU_EMAIL_NHAC_HAN.NHANH_GON)!;
    expect(nhanhGon.tenMau).toBe('Nhắc nhanh Khoa CNTT');
    expect(nhanhGon.hienThiLogo).toBe(false);

    const rendered = taoNoiDungEmailNhacHan({
      tenDichVu: 'Microsoft 365',
      doiTuong: 'Phòng CSKH',
      donVi: 'Phòng Chăm sóc khách hàng',
      thongTinQuanLy: 'SECRET-KEY-999',
      ngayHetHan: '2027-01-10',
      soNgayConLai: 5,
      mocNhan: 'Sắp hết hạn',
      nguoiPhuTrach: 'Chiến',
      mau: nhanhGon,
      cheDoAnh: 'smtp',
    });
    expect(rendered.html).not.toContain('cid:');
    expect(rendered.inlineAttachments).toBeUndefined();
    expect(rendered.html).not.toContain('SECRET-KEY-999');
  });

  it('dựng email kiểm tra kết nối SMTP mang logo và thương hiệu BVDNC', () => {
    const mail = taoNoiDungEmailKiemTra({
      smtpUser: 'cntt@bv.nctu.edu.vn',
      thoiGianGui: '29/12/2026 21:30:00 (GMT+7)',
      cheDoAnh: 'smtp',
    });
    expect(mail.subject).toContain('[BVDNC]');
    expect(mail.html).toContain(`cid:${LOGO_BVDNC_CID}`);
    expect(mail.inlineAttachments?.length).toBe(1);
  });
});

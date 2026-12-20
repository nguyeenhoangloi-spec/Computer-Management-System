export interface NoiDungEmail {
  subject: string;
  html: string;
  text: string;
}

export interface ThamSoEmailNhacHan {
  tenDichVu: string;
  doiTuong: string;
  donVi: string;
  thongTinQuanLy: string;
  ngayHetHan: string;
  soNgayConLai: number;
  mocNhan: string;
  nguoiPhuTrach: string;
  tenDonViGui?: string;
}

export interface ThamSoEmailKiemTra {
  smtpUser: string;
  thoiGianGui: string;
  tenDonViGui?: string;
}

const TEN_DON_VI_GUI_MAC_DINH = 'Phòng Công nghệ thông tin Bệnh viện';

export function escapeHtml(giaTri: string): string {
  return giaTri
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function lamSachMotDong(giaTri: string): string {
  return giaTri.replace(/[\r\n\0]+/g, ' ').replace(/\s{2,}/g, ' ').trim();
}

function dinhDangNgayHienThi(ngay: string): string {
  const cleaned = lamSachMotDong(ngay);
  if (!cleaned) {
    return 'Chưa cập nhật';
  }
  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(cleaned);
  if (isoMatch) {
    const [, nam, thang, ngayTrongThang] = isoMatch;
    return `${ngayTrongThang}/${thang}/${nam}`;
  }
  return cleaned;
}

function moTaTrangThaiThoiHan(soNgayConLai: number): {
  nhanTrangThai: string;
  mauNen: string;
  mauVien: string;
  mauChu: string;
  tienToTieuDe: string;
} {
  if (soNgayConLai < 0) {
    const soNgayQuaHan = Math.abs(soNgayConLai);
    return {
      nhanTrangThai: `Đã quá hạn ${soNgayQuaHan} ngày`,
      mauNen: '#FEF2F2',
      mauVien: '#FCA5A5',
      mauChu: '#991B1B',
      tienToTieuDe: '[KHẨN - QUÁ HẠN]',
    };
  }
  if (soNgayConLai === 0) {
    return {
      nhanTrangThai: 'Hết hạn trong hôm nay',
      mauNen: '#FEF2F2',
      mauVien: '#FCA5A5',
      mauChu: '#991B1B',
      tienToTieuDe: '[KHẨN - HẾT HẠN HÔM NAY]',
    };
  }
  if (soNgayConLai <= 7) {
    return {
      nhanTrangThai: `Còn ${soNgayConLai} ngày`,
      mauNen: '#FFF7ED',
      mauVien: '#FDBA74',
      mauChu: '#9A3412',
      tienToTieuDe: `[SẮP HẾT HẠN - CÒN ${soNgayConLai} NGÀY]`,
    };
  }
  return {
    nhanTrangThai: `Còn ${soNgayConLai} ngày`,
    mauNen: '#EFF6FF',
    mauVien: '#93C5FD',
    mauChu: '#1E40AF',
    tienToTieuDe: `[NHẮC HẠN - CÒN ${soNgayConLai} NGÀY]`,
  };
}

function taoDongBangHtml(nhan: string, giaTri: string, inDam = false): string {
  const kieuChu = inDam ? 'font-weight:700;color:#0F172A;' : 'font-weight:500;color:#1E293B;';
  return [
    '<tr>',
    `<td style="padding:10px 14px;border-bottom:1px solid #E2E8F0;width:36%;font-size:13px;font-weight:600;color:#475569;vertical-align:top;background-color:#F8FAFC;">${escapeHtml(nhan)}</td>`,
    `<td style="padding:10px 14px;border-bottom:1px solid #E2E8F0;font-size:14px;${kieuChu}vertical-align:top;word-break:break-word;">${escapeHtml(giaTri)}</td>`,
    '</tr>',
  ].join('');
}

export function taoNoiDungEmailNhacHan(params: ThamSoEmailNhacHan): NoiDungEmail {
  const tenDichVu = lamSachMotDong(params.tenDichVu) || 'Dịch vụ CNTT';
  const doiTuong = lamSachMotDong(params.doiTuong) || 'Chưa xác định';
  const donVi = lamSachMotDong(params.donVi) || 'Toàn bệnh viện';
  const thongTinQuanLy = lamSachMotDong(params.thongTinQuanLy) || 'Chưa cập nhật';
  const ngayHetHan = dinhDangNgayHienThi(params.ngayHetHan);
  const mocNhan = lamSachMotDong(params.mocNhan) || 'Cảnh báo thời hạn';
  const nguoiPhuTrach = lamSachMotDong(params.nguoiPhuTrach) || 'Chưa phân công';
  const tenDonViGui = lamSachMotDong(params.tenDonViGui ?? '') || TEN_DON_VI_GUI_MAC_DINH;

  const trangThai = moTaTrangThaiThoiHan(params.soNgayConLai);
  const subject = lamSachMotDong(
    `${trangThai.tienToTieuDe} ${tenDichVu} — ${doiTuong} (Hạn ${ngayHetHan})`,
  );

  const hangThongTin = [
    taoDongBangHtml('Dịch vụ CNTT', tenDichVu, true),
    taoDongBangHtml('Đối tượng sử dụng', doiTuong, true),
    taoDongBangHtml('Khoa / Phòng / Đơn vị', donVi),
    taoDongBangHtml('Thông tin quản lý', thongTinQuanLy),
    taoDongBangHtml('Ngày hết hạn', ngayHetHan, true),
    taoDongBangHtml('Mốc cảnh báo', `${mocNhan} (${trangThai.nhanTrangThai})`, true),
    taoDongBangHtml('Người phụ trách', nguoiPhuTrach),
  ].join('');

  const html = `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(subject)}</title>
</head>
<body style="margin:0;padding:0;background-color:#F1F5F9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#0F172A;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#F1F5F9;padding:24px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="640" cellspacing="0" cellpadding="0" border="0" style="max-width:640px;width:100%;background-color:#FFFFFF;border:1px solid #CBD5E1;border-radius:8px;overflow:hidden;">
          <tr>
            <td style="background-color:#0F3D6E;padding:20px 24px;color:#FFFFFF;">
              <div style="font-size:12px;letter-spacing:0.06em;text-transform:uppercase;color:#CBD5E1;margin-bottom:6px;">${escapeHtml(tenDonViGui)}</div>
              <div style="font-size:19px;font-weight:700;line-height:1.35;color:#FFFFFF;">Thông báo nhắc hạn dịch vụ Công nghệ thông tin</div>
            </td>
          </tr>
          <tr>
            <td style="padding:20px 24px 8px 24px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:${trangThai.mauNen};border:1px solid ${trangThai.mauVien};border-radius:6px;">
                <tr>
                  <td style="padding:12px 16px;font-size:14px;line-height:1.5;color:${trangThai.mauChu};">
                    <strong>Mức cảnh báo:</strong> ${escapeHtml(mocNhan)} &mdash; <strong>${escapeHtml(trangThai.nhanTrangThai)}</strong> (Hạn sử dụng: ${escapeHtml(ngayHetHan)})
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:12px 24px 8px 24px;font-size:14px;line-height:1.6;color:#1E293B;">
              Kính gửi anh/chị phụ trách, hệ thống ghi nhận dịch vụ Công nghệ thông tin dưới đây đã đến mốc nhắc hạn và cần được rà soát xử lý:
            </td>
          </tr>
          <tr>
            <td style="padding:8px 24px 16px 24px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="border-collapse:collapse;border:1px solid #E2E8F0;border-radius:6px;">
                ${hangThongTin}
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:0 24px 20px 24px;">
              <div style="padding:12px 16px;background-color:#F8FAFC;border-left:4px solid #0F3D6E;font-size:13px;line-height:1.6;color:#334155;">
                Vui lòng kiểm tra nhu cầu sử dụng thực tế và thực hiện thủ tục gia hạn hoặc thu hồi dịch vụ kịp thời trên Hệ thống Quản lý Tài sản &amp; Dịch vụ CNTT để tránh gián đoạn công tác chuyên môn.
              </div>
            </td>
          </tr>
          <tr>
            <td style="padding:14px 24px;background-color:#F8FAFC;border-top:1px solid #E2E8F0;font-size:12px;line-height:1.5;color:#64748B;">
              Email được gửi tự động từ Hệ thống Quản lý Tài sản &amp; Dịch vụ CNTT Bệnh viện.<br />
              Đơn vị phát hành: ${escapeHtml(tenDonViGui)}.
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  const text = [
    `${tenDonViGui}`,
    'THÔNG BÁO NHẮC HẠN DỊCH VỤ CÔNG NGHỆ THÔNG TIN',
    '============================================================',
    `Mức cảnh báo     : ${mocNhan} (${trangThai.nhanTrangThai})`,
    `Dịch vụ CNTT     : ${tenDichVu}`,
    `Đối tượng sử dụng: ${doiTuong}`,
    `Khoa / Phòng     : ${donVi}`,
    `Thông tin quản lý: ${thongTinQuanLy}`,
    `Ngày hết hạn     : ${ngayHetHan}`,
    `Người phụ trách  : ${nguoiPhuTrach}`,
    '------------------------------------------------------------',
    'Vui lòng kiểm tra nhu cầu sử dụng thực tế và thực hiện thủ tục',
    'gia hạn hoặc thu hồi dịch vụ kịp thời trên Hệ thống Quản lý',
    'Tài sản & Dịch vụ CNTT để tránh gián đoạn công tác chuyên môn.',
    '',
    'Email được gửi tự động từ Hệ thống Quản lý Tài sản & Dịch vụ CNTT Bệnh viện.',
  ].join('\r\n');

  return { subject, html, text };
}

export function taoNoiDungEmailKiemTra(params: ThamSoEmailKiemTra): NoiDungEmail {
  const smtpUser = lamSachMotDong(params.smtpUser) || 'Chưa xác định';
  const thoiGianGui = lamSachMotDong(params.thoiGianGui) || 'Không xác định';
  const tenDonViGui = lamSachMotDong(params.tenDonViGui ?? '') || TEN_DON_VI_GUI_MAC_DINH;

  const subject = lamSachMotDong(
    `[${tenDonViGui}] Kiểm tra kết nối gửi email nhắc hạn dịch vụ CNTT thành công`,
  );

  const hangThongTin = [
    taoDongBangHtml('Tài khoản Gmail SMTP', smtpUser, true),
    taoDongBangHtml('Thời gian kiểm tra', thoiGianGui),
    taoDongBangHtml('Đơn vị gửi', tenDonViGui),
    taoDongBangHtml('Trạng thái kết nối', 'Xác thực và gửi thư thành công', true),
  ].join('');

  const html = `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(subject)}</title>
</head>
<body style="margin:0;padding:0;background-color:#F1F5F9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#0F172A;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#F1F5F9;padding:24px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="640" cellspacing="0" cellpadding="0" border="0" style="max-width:640px;width:100%;background-color:#FFFFFF;border:1px solid #CBD5E1;border-radius:8px;overflow:hidden;">
          <tr>
            <td style="background-color:#0F3D6E;padding:20px 24px;color:#FFFFFF;">
              <div style="font-size:12px;letter-spacing:0.06em;text-transform:uppercase;color:#CBD5E1;margin-bottom:6px;">${escapeHtml(tenDonViGui)}</div>
              <div style="font-size:19px;font-weight:700;line-height:1.35;color:#FFFFFF;">Xác nhận cấu hình gửi email nhắc hạn dịch vụ CNTT</div>
            </td>
          </tr>
          <tr>
            <td style="padding:20px 24px 8px 24px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#ECFDF5;border:1px solid #6EE7B7;border-radius:6px;">
                <tr>
                  <td style="padding:12px 16px;font-size:14px;line-height:1.5;color:#065F46;">
                    <strong>Kết nối SMTP Gmail hoạt động bình thường.</strong> Hệ thống đã sẵn sàng gửi thông báo nhắc hạn tự động và thủ công cho các dịch vụ Công nghệ thông tin.
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:12px 24px 16px 24px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="border-collapse:collapse;border:1px solid #E2E8F0;border-radius:6px;">
                ${hangThongTin}
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:14px 24px;background-color:#F8FAFC;border-top:1px solid #E2E8F0;font-size:12px;line-height:1.5;color:#64748B;">
              Đây là thư kiểm tra cấu hình từ Hệ thống Quản lý Tài sản &amp; Dịch vụ CNTT Bệnh viện.<br />
              Bạn không cần phản hồi lại email này.
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  const text = [
    `${tenDonViGui}`,
    'XÁC NHẬN CẤU HÌNH GỬI EMAIL NHẮC HẠN DỊCH VỤ CNTT',
    '============================================================',
    'Kết nối SMTP Gmail hoạt động bình thường. Hệ thống đã sẵn sàng',
    'gửi thông báo nhắc hạn tự động và thủ công cho các dịch vụ CNTT.',
    '------------------------------------------------------------',
    `Tài khoản Gmail SMTP: ${smtpUser}`,
    `Thời gian kiểm tra  : ${thoiGianGui}`,
    `Đơn vị gửi          : ${tenDonViGui}`,
    'Trạng thái          : Xác thực và gửi thư thành công',
    '',
    'Đây là thư kiểm tra cấu hình từ Hệ thống Quản lý Tài sản & Dịch vụ CNTT Bệnh viện.',
  ].join('\r\n');

  return { subject, html, text };
}

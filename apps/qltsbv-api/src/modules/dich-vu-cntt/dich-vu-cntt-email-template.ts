import * as fs from 'node:fs';
import * as path from 'node:path';
import {
  MA_MAU_EMAIL_NHAC_HAN,
  type MaMauEmailNhacHan,
  type MauEmailNhacHanDto,
} from '@qltsbv/types';

export interface InlineEmailAttachment {
  cid: string;
  filename: string;
  contentType: string;
  contentBase64: string;
}

export interface NoiDungEmail {
  subject: string;
  html: string;
  text: string;
  inlineAttachments?: InlineEmailAttachment[];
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
  /** Mẫu email cần dùng (mặc định HANH_CHINH) */
  mau?: Partial<MauEmailNhacHanDto> & { id?: MaMauEmailNhacHan };
  /** 'smtp' dùng cid:logo-bvdnc@bvdnc.vn + đính kèm inline; 'preview' dùng data URL để hiển thị trực tiếp */
  cheDoAnh?: 'smtp' | 'preview';
}

export interface MucEmailTongHopNgay {
  tenDichVu: string;
  doiTuong: string;
  donVi: string;
  thongTinQuanLy: string;
  ngayHetHan: string;
  soNgayConLai: number;
  mocNhan: string;
  nguoiPhuTrach: string;
}

export interface ThamSoEmailTongHopNgay {
  ngayBaoCao: string;
  danhSachMuc: ReadonlyArray<MucEmailTongHopNgay>;
  tenDonViGui?: string;
  mau?: Partial<MauEmailNhacHanDto>;
  cheDoAnh?: 'smtp' | 'preview';
}

export interface ThamSoEmailKiemTra {
  smtpUser: string;
  thoiGianGui: string;
  tenDonViGui?: string;
  cheDoAnh?: 'smtp' | 'preview';
}

export const TEN_BENH_VIEN_EMAIL = 'BỆNH VIỆN ĐẠI HỌC NAM CẦN THƠ';
export const TEN_DON_VI_GUI_MAC_DINH = 'Phòng Công nghệ thông tin — Bệnh viện Đại học Nam Cần Thơ';
export const LOGO_BVDNC_CID = 'logo-bvdnc@bvdnc.vn';

const THU_TU_MAU_MAC_DINH: readonly MaMauEmailNhacHan[] = [
  MA_MAU_EMAIL_NHAC_HAN.HANH_CHINH,
  MA_MAU_EMAIL_NHAC_HAN.NHANH_GON,
  MA_MAU_EMAIL_NHAC_HAN.KHAN_CAP,
  MA_MAU_EMAIL_NHAC_HAN.TONG_HOP_NGAY,
];

export const DANH_SACH_MAU_EMAIL_MAC_DINH: readonly MauEmailNhacHanDto[] = [
  {
    id: MA_MAU_EMAIL_NHAC_HAN.HANH_CHINH,
    tenMau: 'Hành chính Bệnh viện',
    moTaNgan: 'Trang trọng, đầy đủ bảng thông tin chuẩn công văn nội bộ Bệnh viện Đại học Nam Cần Thơ.',
    tieuDeMau: '[BVDNC · {{tienToTrangThai}}] {{tenDichVu}} — {{doiTuong}} (Hạn {{ngayHetHan}})',
    tieuDeHeader: 'Thông báo nhắc gia hạn dịch vụ CNTT',
    loiMoDau:
      'Kính gửi Anh/Chị phụ trách và Quý Khoa/Phòng,\n\nPhòng Công nghệ thông tin — Bệnh viện Đại học Nam Cần Thơ trân trọng thông báo dịch vụ CNTT phục vụ công tác chuyên môn dưới đây đã đến mốc rà soát thời hạn sử dụng:',
    loiNhacHanhDong:
      'Đề nghị Quý Khoa/Phòng kiểm tra nhu cầu sử dụng thực tế và phản hồi về Phòng Công nghệ thông tin để thực hiện thủ tục gia hạn hoặc thu hồi đúng quy định.\nViệc xử lý kịp thời giúp hoạt động khám chữa bệnh và ký số luôn thông suốt.',
    chuKyChanTrang:
      'Phòng Công nghệ thông tin — Bệnh viện Đại học Nam Cần Thơ\nHệ thống Quản lý Hạ tầng & Dịch vụ CNTT (QLHT-IT) · Thư gửi tự động',
    hienThiLogo: true,
    hienThiBangChiTiet: true,
    hienThiThongTinQuanLy: true,
    hienThiNguoiPhuTrach: true,
  },
  {
    id: MA_MAU_EMAIL_NHAC_HAN.NHANH_GON,
    tenMau: 'Nhắc nhanh nội bộ IT',
    moTaNgan: 'Gọn súc tích, nổi bật số ngày còn lại — dễ lướt nhanh trong 5 giây trên điện thoại.',
    tieuDeMau: '[Nhắc hạn {{soNgayConLai}}] {{tenDichVu}} — {{donVi}} ({{ngayHetHan}})',
    tieuDeHeader: 'Nhắc nhanh thời hạn dịch vụ CNTT',
    loiMoDau:
      'Chào Anh/Chị,\nHệ thống QLHT-IT ghi nhận dịch vụ sau tại {{donVi}} đang đến mốc cần lưu ý:',
    loiNhacHanhDong:
      'Vui lòng kiểm tra và cập nhật gia hạn trực tiếp trên hệ thống QLHT-IT trước ngày {{ngayHetHan}}.',
    chuKyChanTrang:
      'Phòng CNTT — Bệnh viện Đại học Nam Cần Thơ\nThông báo nội bộ tự động từ QLHT-IT',
    hienThiLogo: true,
    hienThiBangChiTiet: true,
    hienThiThongTinQuanLy: true,
    hienThiNguoiPhuTrach: false,
  },
  {
    id: MA_MAU_EMAIL_NHAC_HAN.KHAN_CAP,
    tenMau: 'Cảnh báo khẩn cấp',
    moTaNgan: 'Tông đỏ cảnh báo ưu tiên cao, phù hợp mốc ≤ 7 ngày hoặc dịch vụ đã quá hạn.',
    tieuDeMau: '[KHẨN · {{soNgayConLai}}] {{tenDichVu}} — {{doiTuong}} (Hạn {{ngayHetHan}})',
    tieuDeHeader: 'Cảnh báo khẩn: Dịch vụ sắp hết hạn / quá hạn',
    loiMoDau:
      'Kính gửi Quý Khoa/Phòng và Anh/Chị phụ trách,\n\nDịch vụ CNTT dưới đây đã chạm ngưỡng cảnh báo khẩn cấp và có thể ảnh hưởng trực tiếp đến quy trình khám chữa bệnh, ký số hoặc vận hành tại {{donVi}}.\nĐề nghị ưu tiên rà soát và xử lý ngay trong ngày:',
    loiNhacHanhDong:
      '1. Xác nhận ngay nhu cầu tiếp tục sử dụng để Phòng CNTT hỗ trợ gia hạn khẩn.\n2. Nếu nhân sự đã chuyển công tác hoặc ngừng sử dụng, vui lòng báo thu hồi kịp thời để đảm bảo an toàn thông tin bệnh viện.',
    chuKyChanTrang:
      'Phòng Công nghệ thông tin — Bệnh viện Đại học Nam Cần Thơ\nCảnh báo tự động mức ưu tiên cao · Hệ thống QLHT-IT',
    hienThiLogo: true,
    hienThiBangChiTiet: true,
    hienThiThongTinQuanLy: true,
    hienThiNguoiPhuTrach: true,
  },
  {
    id: MA_MAU_EMAIL_NHAC_HAN.TONG_HOP_NGAY,
    tenMau: 'Tổng hợp trong ngày',
    moTaNgan: 'Gom tất cả dịch vụ đến mốc cảnh báo trong ngày vào 1 bản tin duy nhất cho mỗi hộp thư.',
    tieuDeMau: '[BVDNC · Tổng hợp {{ngayBaoCao}}] {{soLuong}} dịch vụ CNTT đến mốc nhắc hạn',
    tieuDeHeader: 'Bản tin tổng hợp thời hạn dịch vụ CNTT',
    loiMoDau:
      'Kính gửi Ban Lãnh đạo Phòng CNTT và Anh/Chị phụ trách,\n\nTính đến ngày {{ngayBaoCao}}, Hệ thống QLHT-IT — Bệnh viện Đại học Nam Cần Thơ ghi nhận {{soLuong}} dịch vụ CNTT đã chạm mốc cảnh báo cần rà soát:',
    loiNhacHanhDong:
      'Đề nghị ưu tiên xử lý trước các mục Quá hạn và Sắp hết hạn (≤ 7 ngày) trên hệ thống QLHT-IT để đảm bảo hoạt động chuyên môn tại các Khoa/Phòng không bị gián đoạn.',
    chuKyChanTrang:
      'Phòng Công nghệ thông tin — Bệnh viện Đại học Nam Cần Thơ\nBản tin tổng hợp tự động hằng ngày · Hệ thống QLHT-IT',
    hienThiLogo: true,
    hienThiBangChiTiet: true,
    hienThiThongTinQuanLy: true,
    hienThiNguoiPhuTrach: true,
  },
];

const MAU_MAC_DINH_MAP = new Map<MaMauEmailNhacHan, MauEmailNhacHanDto>(
  DANH_SACH_MAU_EMAIL_MAC_DINH.map((m) => [m.id, m]),
);

let cachedLogoBase64: string | null | undefined;

export function docLogoBvdncBase64(): string | null {
  if (cachedLogoBase64 !== undefined) return cachedLogoBase64;
  const baseDir = typeof __dirname === 'string' ? __dirname : null;
  const candidates = [
    ...(baseDir
      ? [
          path.resolve(baseDir, '../../../../qltsbv-web/public/brand/logo-bvdnc.png'),
          path.resolve(baseDir, '../../../../../apps/qltsbv-web/public/brand/logo-bvdnc.png'),
          path.resolve(baseDir, '../../../assets/logo-bvdnc.png'),
        ]
      : []),
    path.resolve(process.cwd(), 'apps/qltsbv-web/public/brand/logo-bvdnc.png'),
    path.resolve(process.cwd(), '../qltsbv-web/public/brand/logo-bvdnc.png'),
    path.resolve(process.cwd(), 'public/brand/logo-bvdnc.png'),
  ];
  for (const p of candidates) {
    try {
      if (fs.existsSync(p)) {
        cachedLogoBase64 = fs.readFileSync(p).toString('base64');
        return cachedLogoBase64;
      }
    } catch {
      // Thử đường dẫn dự phòng tiếp theo
    }
  }
  cachedLogoBase64 = null;
  return null;
}

export function layTepLogoBvdncInline(): InlineEmailAttachment | null {
  const b64 = docLogoBvdncBase64();
  if (!b64) return null;
  return {
    cid: LOGO_BVDNC_CID,
    filename: 'logo-bvdnc.png',
    contentType: 'image/png',
    contentBase64: b64,
  };
}

export function layMauEmailMacDinh(id: MaMauEmailNhacHan): MauEmailNhacHanDto {
  return { ...(MAU_MAC_DINH_MAP.get(id) ?? DANH_SACH_MAU_EMAIL_MAC_DINH[0]!) };
}

export function hopNhatDanhSachMauEmail(
  rawList?: ReadonlyArray<Partial<MauEmailNhacHanDto> & { id?: string }> | null,
): MauEmailNhacHanDto[] {
  const incomingMap = new Map<string, Partial<MauEmailNhacHanDto>>();
  if (Array.isArray(rawList)) {
    for (const item of rawList) {
      if (item && typeof item.id === 'string') {
        incomingMap.set(item.id, item);
      }
    }
  }
  return THU_TU_MAU_MAC_DINH.map((id) => {
    const def = layMauEmailMacDinh(id);
    const custom = incomingMap.get(id);
    if (!custom) return def;
    return {
      id,
      tenMau: (custom.tenMau ?? '').trim() || def.tenMau,
      moTaNgan: (custom.moTaNgan ?? '').trim() || def.moTaNgan,
      tieuDeMau: (custom.tieuDeMau ?? '').trim() || def.tieuDeMau,
      tieuDeHeader: (custom.tieuDeHeader ?? '').trim() || def.tieuDeHeader,
      loiMoDau: (custom.loiMoDau ?? '').trim() || def.loiMoDau,
      loiNhacHanhDong:
        custom.loiNhacHanhDong !== undefined ? custom.loiNhacHanhDong.trim() : def.loiNhacHanhDong,
      chuKyChanTrang:
        custom.chuKyChanTrang !== undefined ? custom.chuKyChanTrang.trim() : def.chuKyChanTrang,
      hienThiLogo: typeof custom.hienThiLogo === 'boolean' ? custom.hienThiLogo : def.hienThiLogo,
      hienThiBangChiTiet:
        typeof custom.hienThiBangChiTiet === 'boolean'
          ? custom.hienThiBangChiTiet
          : def.hienThiBangChiTiet,
      hienThiThongTinQuanLy:
        typeof custom.hienThiThongTinQuanLy === 'boolean'
          ? custom.hienThiThongTinQuanLy
          : def.hienThiThongTinQuanLy,
      hienThiNguoiPhuTrach:
        typeof custom.hienThiNguoiPhuTrach === 'boolean'
          ? custom.hienThiNguoiPhuTrach
          : def.hienThiNguoiPhuTrach,
    };
  });
}

export function hopNhatMotMauEmail(
  id: MaMauEmailNhacHan,
  custom?: Partial<Omit<MauEmailNhacHanDto, 'id'>> | null,
): MauEmailNhacHanDto {
  const def = layMauEmailMacDinh(id);
  if (!custom) return def;
  return {
    id,
    tenMau: (custom.tenMau ?? '').trim() || def.tenMau,
    moTaNgan: (custom.moTaNgan ?? '').trim() || def.moTaNgan,
    tieuDeMau: (custom.tieuDeMau ?? '').trim() || def.tieuDeMau,
    tieuDeHeader: (custom.tieuDeHeader ?? '').trim() || def.tieuDeHeader,
    loiMoDau: (custom.loiMoDau ?? '').trim() || def.loiMoDau,
    loiNhacHanhDong:
      custom.loiNhacHanhDong !== undefined ? custom.loiNhacHanhDong.trim() : def.loiNhacHanhDong,
    chuKyChanTrang:
      custom.chuKyChanTrang !== undefined ? custom.chuKyChanTrang.trim() : def.chuKyChanTrang,
    hienThiLogo: typeof custom.hienThiLogo === 'boolean' ? custom.hienThiLogo : def.hienThiLogo,
    hienThiBangChiTiet:
      typeof custom.hienThiBangChiTiet === 'boolean'
        ? custom.hienThiBangChiTiet
        : def.hienThiBangChiTiet,
    hienThiThongTinQuanLy:
      typeof custom.hienThiThongTinQuanLy === 'boolean'
        ? custom.hienThiThongTinQuanLy
        : def.hienThiThongTinQuanLy,
    hienThiNguoiPhuTrach:
      typeof custom.hienThiNguoiPhuTrach === 'boolean'
        ? custom.hienThiNguoiPhuTrach
        : def.hienThiNguoiPhuTrach,
  };
}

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

function noiSuyBien(template: string, vars: Record<string, string>): string {
  return template.replace(/\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g, (match, key: string) =>
    Object.prototype.hasOwnProperty.call(vars, key) ? (vars[key] ?? '') : match,
  );
}

/**
 * Chuyển văn bản có ngắt dòng chủ đích (\n\n -> đoạn mới, \n -> xuống dòng <br />)
 * thành HTML an toàn tuyệt đối (escape toàn bộ ký tự đặc biệt trước).
 */
function renderDoanVanHtml(
  vanBan: string,
  styleP = 'margin:0 0 10px 0;font-size:14px;line-height:1.65;color:#1E293B;',
): string {
  const chuan = vanBan.replace(/\r\n/g, '\n').replace(/\r/g, '\n').trim();
  if (!chuan) return '';
  const paragraphs = chuan
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);
  return paragraphs
    .map((p, idx) => {
      const htmlLines = p
        .split('\n')
        .map((line) => escapeHtml(line.trim()))
        .join('<br />');
      const finalStyle =
        idx === paragraphs.length - 1 ? styleP.replace(/margin:0 0 \d+px 0;/, 'margin:0;') : styleP;
      return `<p style="${finalStyle}">${htmlLines}</p>`;
    })
    .join('');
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
  nhanNgan: string;
  tienToTrangThai: string;
  mauNen: string;
  mauVien: string;
  mauChu: string;
  mauBadgeBg: string;
  mauBadgeText: string;
  laKhanCap: boolean;
} {
  if (soNgayConLai < 0) {
    const soNgayQuaHan = Math.abs(soNgayConLai);
    return {
      nhanTrangThai: `Đã quá hạn ${soNgayQuaHan} ngày`,
      nhanNgan: `Quá hạn ${soNgayQuaHan} ngày`,
      tienToTrangThai: `KHẨN - QUÁ HẠN ${soNgayQuaHan} NGÀY`,
      mauNen: '#FEF2F2',
      mauVien: '#FCA5A5',
      mauChu: '#991B1B',
      mauBadgeBg: '#FEE2E2',
      mauBadgeText: '#991B1B',
      laKhanCap: true,
    };
  }
  if (soNgayConLai === 0) {
    return {
      nhanTrangThai: 'Hết hạn trong hôm nay',
      nhanNgan: 'Hết hạn hôm nay',
      tienToTrangThai: 'KHẨN - HẾT HẠN HÔM NAY',
      mauNen: '#FEF2F2',
      mauVien: '#FCA5A5',
      mauChu: '#991B1B',
      mauBadgeBg: '#FEE2E2',
      mauBadgeText: '#991B1B',
      laKhanCap: true,
    };
  }
  if (soNgayConLai <= 7) {
    return {
      nhanTrangThai: `Còn ${soNgayConLai} ngày`,
      nhanNgan: `Còn ${soNgayConLai} ngày`,
      tienToTrangThai: `SẮP HẾT HẠN - CÒN ${soNgayConLai} NGÀY`,
      mauNen: '#FFF7ED',
      mauVien: '#FDBA74',
      mauChu: '#9A3412',
      mauBadgeBg: '#FFEDD5',
      mauBadgeText: '#9A3412',
      laKhanCap: true,
    };
  }
  return {
    nhanTrangThai: `Còn ${soNgayConLai} ngày`,
    nhanNgan: `Còn ${soNgayConLai} ngày`,
    tienToTrangThai: `NHẮC HẠN - CÒN ${soNgayConLai} NGÀY`,
    mauNen: '#ECFDF5',
    mauVien: '#6EE7B7',
    mauChu: '#065F46',
    mauBadgeBg: '#D1FAE5',
    mauBadgeText: '#065F46',
    laKhanCap: false,
  };
}

function taoDongBangHtml(nhan: string, giaTri: string, inDam = false): string {
  const kieuChu = inDam ? 'font-weight:700;color:#0F172A;' : 'font-weight:500;color:#1E293B;';
  return [
    '<tr>',
    `<td style="padding:10px 14px;border-bottom:1px solid #E2E8F0;width:36%;font-size:13px;font-weight:600;color:#475569;vertical-align:top;background-color:#F8FAF9;">${escapeHtml(nhan)}</td>`,
    `<td style="padding:10px 14px;border-bottom:1px solid #E2E8F0;font-size:14px;${kieuChu}vertical-align:top;word-break:break-word;">${escapeHtml(giaTri)}</td>`,
    '</tr>',
  ].join('');
}

function taoLogoVaTieuDeHeader(params: {
  hienThiLogo: boolean;
  cheDoAnh: 'smtp' | 'preview';
  tenDonViGui: string;
  tieuDeHeader: string;
  headerBg: string;
  headerTextColor: string;
  subTextColor: string;
  borderBottom?: string;
}): { html: string; inlineAttachments: InlineEmailAttachment[] } {
  const inlineAttachments: InlineEmailAttachment[] = [];
  let logoSrc: string | null = null;
  if (params.hienThiLogo) {
    const inline = layTepLogoBvdncInline();
    if (inline) {
      if (params.cheDoAnh === 'preview') {
        logoSrc = `data:${inline.contentType};base64,${inline.contentBase64}`;
      } else {
        logoSrc = `cid:${inline.cid}`;
        inlineAttachments.push(inline);
      }
    }
  }

  const logoCell = logoSrc
    ? `<td width="56" valign="middle" style="padding-right:14px;">
         <img src="${logoSrc}" width="46" height="46" alt="Logo Bệnh viện Đại học Nam Cần Thơ" style="display:block;width:46px;height:46px;border-radius:50%;background-color:#FFFFFF;padding:2px;border:1px solid rgba(15,23,42,0.08);" />
       </td>`
    : '';

  const tenPhongBanPhu = params.tenDonViGui
    .replace(/\s*[—–-]\s*Bệnh viện Đại học Nam Cần Thơ/i, '')
    .trim();

  const html = `<tr>
  <td style="background-color:${params.headerBg};padding:20px 24px;${params.borderBottom ?? ''}">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
      <tr>
        ${logoCell}
        <td valign="middle">
          <div style="font-size:12px;font-weight:700;letter-spacing:0.06em;color:${params.subTextColor};line-height:1.35;">${escapeHtml(TEN_BENH_VIEN_EMAIL)}</div>
          ${tenPhongBanPhu ? `<div style="font-size:12px;font-weight:600;color:${params.subTextColor};opacity:0.92;margin-top:2px;margin-bottom:5px;line-height:1.3;">${escapeHtml(tenPhongBanPhu)}</div>` : ''}
          <div style="font-size:18px;font-weight:700;line-height:1.35;color:${params.headerTextColor};">${escapeHtml(params.tieuDeHeader)}</div>
        </td>
      </tr>
    </table>
  </td>
</tr>`;

  return { html, inlineAttachments };
}

export function taoNoiDungEmailNhacHan(params: ThamSoEmailNhacHan): NoiDungEmail {
  const mauId: MaMauEmailNhacHan = params.mau?.id ?? MA_MAU_EMAIL_NHAC_HAN.HANH_CHINH;
  const mau = hopNhatMotMauEmail(mauId, params.mau);
  const cheDoAnh = params.cheDoAnh ?? 'smtp';

  const tenDichVu = lamSachMotDong(params.tenDichVu) || 'Dịch vụ CNTT';
  const doiTuong = lamSachMotDong(params.doiTuong) || 'Chưa xác định';
  const donVi = lamSachMotDong(params.donVi) || 'Bệnh viện Đại học Nam Cần Thơ';
  const thongTinQuanLy = lamSachMotDong(params.thongTinQuanLy) || 'Chưa cập nhật';
  const ngayHetHan = dinhDangNgayHienThi(params.ngayHetHan);
  const mocNhan = lamSachMotDong(params.mocNhan) || 'Nhắc hạn';
  const nguoiPhuTrach = lamSachMotDong(params.nguoiPhuTrach) || 'Phòng Công nghệ thông tin';
  const tenDonViGui = lamSachMotDong(params.tenDonViGui ?? '') || TEN_DON_VI_GUI_MAC_DINH;

  const trangThai = moTaTrangThaiThoiHan(params.soNgayConLai);

  const vars: Record<string, string> = {
    tenDichVu,
    doiTuong,
    donVi,
    thongTinQuanLy,
    ngayHetHan,
    soNgayConLai: trangThai.nhanNgan,
    tienToTrangThai: trangThai.tienToTrangThai,
    mocNhan,
    nguoiPhuTrach,
    tenBenhVien: TEN_BENH_VIEN_EMAIL,
    ngayBaoCao: ngayHetHan,
    soLuong: '1',
  };

  const subject = lamSachMotDong(noiSuyBien(mau.tieuDeMau, vars));
  const tieuDeHeader = lamSachMotDong(noiSuyBien(mau.tieuDeHeader, vars));
  const loiMoDau = noiSuyBien(mau.loiMoDau, vars);
  const loiNhacHanhDong = noiSuyBien(mau.loiNhacHanhDong, vars);
  const chuKyChanTrang = noiSuyBien(mau.chuKyChanTrang, vars);

  const laKhanCapMau = mau.id === MA_MAU_EMAIL_NHAC_HAN.KHAN_CAP;
  const laNhanhGon = mau.id === MA_MAU_EMAIL_NHAC_HAN.NHANH_GON;

  const headerConfig = laKhanCapMau
    ? {
        headerBg: '#991B1B',
        headerTextColor: '#FFFFFF',
        subTextColor: '#FECACA',
        accentBar: '#B91C1C',
      }
    : laNhanhGon
      ? {
          headerBg: '#FFFFFF',
          headerTextColor: '#0F172A',
          subTextColor: '#0E6B45',
          accentBar: '#0E6B45',
          borderBottom: 'border-top:4px solid #0E6B45;border-bottom:1px solid #E2E8F0;',
        }
      : {
          headerBg: '#0E6B45',
          headerTextColor: '#FFFFFF',
          subTextColor: '#D1FAE5',
          accentBar: '#0E6B45',
        };

  const { html: headerHtml, inlineAttachments } = taoLogoVaTieuDeHeader({
    hienThiLogo: mau.hienThiLogo,
    cheDoAnh,
    tenDonViGui,
    tieuDeHeader,
    headerBg: headerConfig.headerBg,
    headerTextColor: headerConfig.headerTextColor,
    subTextColor: headerConfig.subTextColor,
    borderBottom: headerConfig.borderBottom,
  });

  const rowsHtml: string[] = [
    taoDongBangHtml('Dịch vụ CNTT', tenDichVu, true),
    taoDongBangHtml('Đối tượng sử dụng', doiTuong, true),
    taoDongBangHtml('Khoa / Phòng / Đơn vị', donVi),
  ];
  if (mau.hienThiThongTinQuanLy) {
    rowsHtml.push(taoDongBangHtml('Thông tin quản lý', thongTinQuanLy));
  }
  rowsHtml.push(taoDongBangHtml('Ngày hết hạn', ngayHetHan, true));
  rowsHtml.push(taoDongBangHtml('Mốc cảnh báo', `${mocNhan} (${trangThai.nhanTrangThai})`, true));
  if (mau.hienThiNguoiPhuTrach) {
    rowsHtml.push(taoDongBangHtml('Người phụ trách', nguoiPhuTrach));
  }

  const bangChiTietHtml = mau.hienThiBangChiTiet
    ? `<tr>
        <td style="padding:8px 24px 16px 24px;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="border-collapse:collapse;border:1px solid #E2E8F0;border-radius:8px;overflow:hidden;">
            ${rowsHtml.join('')}
          </table>
        </td>
      </tr>`
    : '';

  const khungHanhDongHtml = loiNhacHanhDong
    ? `<tr>
        <td style="padding:0 24px 20px 24px;">
          <div style="padding:12px 16px;background-color:${laKhanCapMau ? '#FEF2F2' : '#F8FAF9'};border-left:4px solid ${headerConfig.accentBar};border-radius:0 6px 6px 0;">
            ${renderDoanVanHtml(
              loiNhacHanhDong,
              `margin:0 0 8px 0;font-size:13px;line-height:1.65;color:${laKhanCapMau ? '#7F1D1D' : '#334155'};`,
            )}
          </div>
        </td>
      </tr>`
    : '';

  const bannerCanhBaoHtml = laNhanhGon
    ? `<tr>
        <td style="padding:18px 24px 8px 24px;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:${trangThai.mauNen};border:1px solid ${trangThai.mauVien};border-radius:8px;">
            <tr>
              <td style="padding:14px 16px;">
                <div style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.04em;color:${trangThai.mauChu};margin-bottom:4px;">${escapeHtml(mocNhan)}</div>
                <div style="font-size:20px;font-weight:700;line-height:1.25;color:${trangThai.mauChu};">${escapeHtml(trangThai.nhanTrangThai)}</div>
                <div style="font-size:13px;color:#334155;margin-top:4px;">Hạn sử dụng: <strong>${escapeHtml(ngayHetHan)}</strong> &middot; ${escapeHtml(tenDichVu)}</div>
              </td>
            </tr>
          </table>
        </td>
      </tr>`
    : `<tr>
        <td style="padding:18px 24px 8px 24px;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:${trangThai.mauNen};border:1px solid ${trangThai.mauVien};border-radius:8px;">
            <tr>
              <td style="padding:12px 16px;font-size:14px;line-height:1.55;color:${trangThai.mauChu};">
                <strong>Mức cảnh báo:</strong> ${escapeHtml(mocNhan)} &mdash; <strong>${escapeHtml(trangThai.nhanTrangThai)}</strong> (Hạn sử dụng: ${escapeHtml(ngayHetHan)})
              </td>
            </tr>
          </table>
        </td>
      </tr>`;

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
        <table role="presentation" width="640" cellspacing="0" cellpadding="0" border="0" style="max-width:640px;width:100%;background-color:#FFFFFF;border:1px solid #CBD5E1;border-radius:12px;overflow:hidden;">
          ${headerHtml}
          ${bannerCanhBaoHtml}
          <tr>
            <td style="padding:12px 24px 10px 24px;">
              ${renderDoanVanHtml(loiMoDau)}
            </td>
          </tr>
          ${bangChiTietHtml}
          ${khungHanhDongHtml}
          <tr>
            <td style="padding:14px 24px;background-color:#F8FAF9;border-top:1px solid #E2E8F0;">
              ${renderDoanVanHtml(
                chuKyChanTrang || TEN_DON_VI_GUI_MAC_DINH,
                'margin:0 0 4px 0;font-size:12px;line-height:1.55;color:#64748B;',
              )}
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  const textLines = [
    TEN_BENH_VIEN_EMAIL,
    tieuDeHeader.toUpperCase(),
    '============================================================',
    loiMoDau,
    '',
    `Mức cảnh báo     : ${mocNhan} (${trangThai.nhanTrangThai})`,
    `Dịch vụ CNTT     : ${tenDichVu}`,
    `Đối tượng sử dụng: ${doiTuong}`,
    `Khoa / Phòng     : ${donVi}`,
    ...(mau.hienThiThongTinQuanLy ? [`Thông tin quản lý: ${thongTinQuanLy}`] : []),
    `Ngày hết hạn     : ${ngayHetHan}`,
    ...(mau.hienThiNguoiPhuTrach ? [`Người phụ trách  : ${nguoiPhuTrach}`] : []),
    '------------------------------------------------------------',
    ...(loiNhacHanhDong ? [loiNhacHanhDong, ''] : []),
    chuKyChanTrang || TEN_DON_VI_GUI_MAC_DINH,
  ];

  return {
    subject,
    html,
    text: textLines.join('\r\n'),
    ...(inlineAttachments.length > 0 ? { inlineAttachments } : {}),
  };
}

export function taoNoiDungEmailTongHopNgay(params: ThamSoEmailTongHopNgay): NoiDungEmail {
  const mau = hopNhatMotMauEmail(MA_MAU_EMAIL_NHAC_HAN.TONG_HOP_NGAY, params.mau);
  const cheDoAnh = params.cheDoAnh ?? 'smtp';
  const ngayBaoCao = dinhDangNgayHienThi(params.ngayBaoCao);
  const tenDonViGui = lamSachMotDong(params.tenDonViGui ?? '') || TEN_DON_VI_GUI_MAC_DINH;

  const sapXep = [...params.danhSachMuc].sort((a, b) => a.soNgayConLai - b.soNgayConLai);
  const soLuong = String(sapXep.length);
  const soKhanCap = sapXep.filter((m) => m.soNgayConLai <= 7).length;
  const first = sapXep[0];

  const vars: Record<string, string> = {
    ngayBaoCao,
    soLuong,
    tenDichVu: first ? lamSachMotDong(first.tenDichVu) : 'Dịch vụ CNTT',
    doiTuong: first ? lamSachMotDong(first.doiTuong) : 'Các khoa/phòng',
    donVi: first ? lamSachMotDong(first.donVi) : 'Bệnh viện Đại học Nam Cần Thơ',
    thongTinQuanLy: first ? lamSachMotDong(first.thongTinQuanLy) || 'Chưa cập nhật' : '—',
    ngayHetHan: first ? dinhDangNgayHienThi(first.ngayHetHan) : ngayBaoCao,
    soNgayConLai: first ? moTaTrangThaiThoiHan(first.soNgayConLai).nhanNgan : '',
    mocNhan: first ? lamSachMotDong(first.mocNhan) : 'Tổng hợp ngày',
    nguoiPhuTrach: first ? lamSachMotDong(first.nguoiPhuTrach) : 'Phòng CNTT',
    tenBenhVien: TEN_BENH_VIEN_EMAIL,
  };

  const subject = lamSachMotDong(noiSuyBien(mau.tieuDeMau, vars));
  const tieuDeHeader = lamSachMotDong(noiSuyBien(mau.tieuDeHeader, vars));
  const loiMoDau = noiSuyBien(mau.loiMoDau, vars);
  const loiNhacHanhDong = noiSuyBien(mau.loiNhacHanhDong, vars);
  const chuKyChanTrang = noiSuyBien(mau.chuKyChanTrang, vars);

  const { html: headerHtml, inlineAttachments } = taoLogoVaTieuDeHeader({
    hienThiLogo: mau.hienThiLogo,
    cheDoAnh,
    tenDonViGui,
    tieuDeHeader,
    headerBg: '#0E6B45',
    headerTextColor: '#FFFFFF',
    subTextColor: '#D1FAE5',
  });

  const rowsHtml = sapXep
    .map((m, idx) => {
      const st = moTaTrangThaiThoiHan(m.soNgayConLai);
      const rowBg = idx % 2 === 1 ? '#F8FAF9' : '#FFFFFF';
      const detailSub = [
        lamSachMotDong(m.donVi),
        mau.hienThiThongTinQuanLy && lamSachMotDong(m.thongTinQuanLy)
          ? lamSachMotDong(m.thongTinQuanLy)
          : null,
        mau.hienThiNguoiPhuTrach && lamSachMotDong(m.nguoiPhuTrach)
          ? `PT: ${lamSachMotDong(m.nguoiPhuTrach)}`
          : null,
      ]
        .filter(Boolean)
        .join(' · ');

      return `<tr style="background-color:${rowBg};">
        <td style="padding:10px 10px;border-bottom:1px solid #E2E8F0;font-size:13px;color:#475569;text-align:center;vertical-align:top;">${idx + 1}</td>
        <td style="padding:10px 10px;border-bottom:1px solid #E2E8F0;vertical-align:top;">
          <div style="font-size:13.5px;font-weight:700;color:#0F172A;line-height:1.35;">${escapeHtml(lamSachMotDong(m.tenDichVu))}</div>
          <div style="font-size:13px;color:#334155;margin-top:2px;">${escapeHtml(lamSachMotDong(m.doiTuong))}</div>
          ${detailSub ? `<div style="font-size:12px;color:#64748B;margin-top:2px;">${escapeHtml(detailSub)}</div>` : ''}
        </td>
        <td style="padding:10px 10px;border-bottom:1px solid #E2E8F0;font-size:13px;font-weight:600;color:#0F172A;white-space:nowrap;text-align:center;vertical-align:top;">
          ${escapeHtml(dinhDangNgayHienThi(m.ngayHetHan))}
        </td>
        <td style="padding:10px 10px;border-bottom:1px solid #E2E8F0;text-align:right;vertical-align:top;white-space:nowrap;">
          <span style="display:inline-block;padding:3px 9px;border-radius:999px;font-size:12px;font-weight:700;background-color:${st.mauBadgeBg};color:${st.mauBadgeText};">${escapeHtml(st.nhanNgan)}</span>
        </td>
      </tr>`;
    })
    .join('');

  const bangTongHopHtml = mau.hienThiBangChiTiet
    ? `<tr>
        <td style="padding:8px 24px 16px 24px;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="border-collapse:collapse;border:1px solid #E2E8F0;border-radius:8px;overflow:hidden;">
            <thead>
              <tr style="background-color:#E6F4EC;">
                <th style="padding:9px 10px;font-size:12px;font-weight:700;color:#0B5335;text-align:center;border-bottom:1px solid #CBD5E1;width:36px;">#</th>
                <th style="padding:9px 10px;font-size:12px;font-weight:700;color:#0B5335;text-align:left;border-bottom:1px solid #CBD5E1;">Dịch vụ &amp; Đối tượng</th>
                <th style="padding:9px 10px;font-size:12px;font-weight:700;color:#0B5335;text-align:center;border-bottom:1px solid #CBD5E1;width:96px;">Ngày hết hạn</th>
                <th style="padding:9px 10px;font-size:12px;font-weight:700;color:#0B5335;text-align:right;border-bottom:1px solid #CBD5E1;width:116px;">Tình trạng</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml}
            </tbody>
          </table>
        </td>
      </tr>`
    : '';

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
        <table role="presentation" width="660" cellspacing="0" cellpadding="0" border="0" style="max-width:660px;width:100%;background-color:#FFFFFF;border:1px solid #CBD5E1;border-radius:12px;overflow:hidden;">
          ${headerHtml}
          <tr>
            <td style="padding:18px 24px 8px 24px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#F0F7F3;border:1px solid #BBF7D0;border-radius:8px;">
                <tr>
                  <td style="padding:12px 16px;font-size:13.5px;line-height:1.5;color:#0B5335;">
                    <strong>Ngày tổng hợp:</strong> ${escapeHtml(ngayBaoCao)} &nbsp;&middot;&nbsp;
                    <strong>Tổng cộng:</strong> ${escapeHtml(soLuong)} mục${soKhanCap > 0 ? ` &nbsp;&middot;&nbsp; <strong style="color:#991B1B;">Khẩn cấp (≤ 7 ngày): ${soKhanCap}</strong>` : ''}
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:12px 24px 10px 24px;">
              ${renderDoanVanHtml(loiMoDau)}
            </td>
          </tr>
          ${bangTongHopHtml}
          ${
            loiNhacHanhDong
              ? `<tr>
                  <td style="padding:0 24px 20px 24px;">
                    <div style="padding:12px 16px;background-color:#F8FAF9;border-left:4px solid #0E6B45;border-radius:0 6px 6px 0;">
                      ${renderDoanVanHtml(loiNhacHanhDong, 'margin:0 0 8px 0;font-size:13px;line-height:1.65;color:#334155;')}
                    </div>
                  </td>
                </tr>`
              : ''
          }
          <tr>
            <td style="padding:14px 24px;background-color:#F8FAF9;border-top:1px solid #E2E8F0;">
              ${renderDoanVanHtml(
                chuKyChanTrang || TEN_DON_VI_GUI_MAC_DINH,
                'margin:0 0 4px 0;font-size:12px;line-height:1.55;color:#64748B;',
              )}
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  const textItems = sapXep.map((m, idx) => {
    const st = moTaTrangThaiThoiHan(m.soNgayConLai);
    return `${idx + 1}. ${lamSachMotDong(m.tenDichVu)} — ${lamSachMotDong(m.doiTuong)} (${lamSachMotDong(m.donVi)}) | Hạn: ${dinhDangNgayHienThi(m.ngayHetHan)} | ${st.nhanNgan}`;
  });

  const text = [
    TEN_BENH_VIEN_EMAIL,
    tieuDeHeader.toUpperCase(),
    '============================================================',
    loiMoDau,
    '',
    ...textItems,
    '------------------------------------------------------------',
    ...(loiNhacHanhDong ? [loiNhacHanhDong, ''] : []),
    chuKyChanTrang || TEN_DON_VI_GUI_MAC_DINH,
  ].join('\r\n');

  return {
    subject,
    html,
    text,
    ...(inlineAttachments.length > 0 ? { inlineAttachments } : {}),
  };
}

export function taoNoiDungEmailKiemTra(params: ThamSoEmailKiemTra): NoiDungEmail {
  const smtpUser = lamSachMotDong(params.smtpUser) || 'Chưa xác định';
  const thoiGianGui = lamSachMotDong(params.thoiGianGui) || 'Không xác định';
  const tenDonViGui = lamSachMotDong(params.tenDonViGui ?? '') || TEN_DON_VI_GUI_MAC_DINH;
  const cheDoAnh = params.cheDoAnh ?? 'smtp';

  const subject = lamSachMotDong(
    `[BVDNC] Kiểm tra kết nối gửi email nhắc hạn dịch vụ CNTT thành công`,
  );

  const { html: headerHtml, inlineAttachments } = taoLogoVaTieuDeHeader({
    hienThiLogo: true,
    cheDoAnh,
    tenDonViGui,
    tieuDeHeader: 'Xác nhận kết nối Gmail SMTP nhắc hạn',
    headerBg: '#0E6B45',
    headerTextColor: '#FFFFFF',
    subTextColor: '#D1FAE5',
  });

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
        <table role="presentation" width="640" cellspacing="0" cellpadding="0" border="0" style="max-width:640px;width:100%;background-color:#FFFFFF;border:1px solid #CBD5E1;border-radius:12px;overflow:hidden;">
          ${headerHtml}
          <tr>
            <td style="padding:20px 24px 8px 24px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#ECFDF5;border:1px solid #6EE7B7;border-radius:8px;">
                <tr>
                  <td style="padding:12px 16px;font-size:14px;line-height:1.55;color:#065F46;">
                    <strong>Kết nối SMTP Gmail hoạt động ổn định.</strong><br />
                    Hệ thống QLHT-IT — Bệnh viện Đại học Nam Cần Thơ đã sẵn sàng gửi thông báo nhắc hạn tự động và thủ công.
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:12px 24px 16px 24px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="border-collapse:collapse;border:1px solid #E2E8F0;border-radius:8px;overflow:hidden;">
                ${hangThongTin}
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:14px 24px;background-color:#F8FAF9;border-top:1px solid #E2E8F0;font-size:12px;line-height:1.55;color:#64748B;">
              Phòng Công nghệ thông tin — Bệnh viện Đại học Nam Cần Thơ<br />
              Đây là thư kiểm tra cấu hình từ Hệ thống Quản lý Hạ tầng CNTT (QLHT-IT).
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  const text = [
    TEN_BENH_VIEN_EMAIL,
    'XÁC NHẬN CẤU HÌNH GỬI EMAIL NHẮC HẠN DỊCH VỤ CNTT',
    '============================================================',
    'Kết nối SMTP Gmail hoạt động ổn định.',
    'Hệ thống QLHT-IT — Bệnh viện Đại học Nam Cần Thơ đã sẵn sàng gửi thông báo nhắc hạn.',
    '------------------------------------------------------------',
    `Tài khoản Gmail SMTP: ${smtpUser}`,
    `Thời gian kiểm tra  : ${thoiGianGui}`,
    `Đơn vị gửi          : ${tenDonViGui}`,
    'Trạng thái          : Xác thực và gửi thư thành công',
    '',
    'Phòng Công nghệ thông tin — Bệnh viện Đại học Nam Cần Thơ',
  ].join('\r\n');

  return {
    subject,
    html,
    text,
    ...(inlineAttachments.length > 0 ? { inlineAttachments } : {}),
  };
}

/**
 * Tạo dữ liệu mẫu thực tế của Bệnh viện Đại học Nam Cần Thơ để xem trước / gửi thử mẫu email.
 */
export function taoEmailMauXemTruoc(params: {
  mauEmailId: MaMauEmailNhacHan;
  mauTuyChinh?: Partial<Omit<MauEmailNhacHanDto, 'id'>>;
  tenDonViGui?: string;
  soNgayConLaiMau?: number;
  cheDoAnh?: 'smtp' | 'preview';
}): NoiDungEmail {
  const cheDoAnh = params.cheDoAnh ?? 'preview';
  const todayIso = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' }).format(
    new Date(),
  );

  if (params.mauEmailId === MA_MAU_EMAIL_NHAC_HAN.TONG_HOP_NGAY) {
    return taoNoiDungEmailTongHopNgay({
      ngayBaoCao: todayIso,
      tenDonViGui: params.tenDonViGui,
      mau: params.mauTuyChinh,
      cheDoAnh,
      danhSachMuc: [
        {
          tenDichVu: 'Chữ ký số cá nhân (VNPT-CA)',
          doiTuong: 'BS.CKII Trần Thị Thu Hà (NV-0102)',
          donVi: 'Khoa Khám bệnh',
          thongTinQuanLy: 'SN-CKS-BVDNC-2026',
          ngayHetHan: todayIso,
          soNgayConLai: 0,
          mocNhan: 'Hết hạn hôm nay',
          nguoiPhuTrach: 'Nguyễn Hoàng An',
        },
        {
          tenDichVu: 'Microsoft 365 Khoa / Phòng',
          doiTuong: 'Bộ máy hành chính Khoa Cấp cứu',
          donVi: 'Khoa Cấp cứu',
          thongTinQuanLy: 'capcuu.o365@bv.nctu.edu.vn',
          ngayHetHan: '2027-01-05',
          soNgayConLai: 7,
          mocNhan: 'Sắp hết hạn',
          nguoiPhuTrach: 'Lê Đình Chiến',
        },
        {
          tenDichVu: 'Chứng chỉ bảo mật SSL Portal',
          doiTuong: 'Cổng thông tin Bệnh viện Đại học Nam Cần Thơ',
          donVi: 'Phòng Công nghệ thông tin',
          thongTinQuanLy: '*.bv.nctu.edu.vn',
          ngayHetHan: '2027-01-28',
          soNgayConLai: 30,
          mocNhan: 'Nhắc gia hạn sớm',
          nguoiPhuTrach: 'Phạm Quốc Hy',
        },
      ],
    });
  }

  const soNgayConLai =
    params.soNgayConLaiMau ??
    (params.mauEmailId === MA_MAU_EMAIL_NHAC_HAN.KHAN_CAP ? 3 : 7);

  const mocNhan =
    soNgayConLai < 0
      ? 'Đã quá hạn'
      : soNgayConLai === 0
        ? 'Hết hạn hôm nay'
        : soNgayConLai <= 3
          ? 'Khẩn cấp'
          : soNgayConLai <= 7
            ? 'Sắp hết hạn'
            : 'Nhắc gia hạn';

  return taoNoiDungEmailNhacHan({
    tenDichVu: 'Chữ ký số cá nhân (VNPT-CA)',
    doiTuong: 'BS.CKII Trần Thị Thu Hà (NV-0102)',
    donVi: 'Khoa Khám bệnh',
    thongTinQuanLy: 'SN-CKS-BVDNC-2026',
    ngayHetHan: '2027-01-05',
    soNgayConLai,
    mocNhan,
    nguoiPhuTrach: 'Nguyễn Hoàng An — Phòng CNTT',
    tenDonViGui: params.tenDonViGui,
    mau: { id: params.mauEmailId, ...params.mauTuyChinh },
    cheDoAnh,
  });
}

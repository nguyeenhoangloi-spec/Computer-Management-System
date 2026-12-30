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
export const TEN_DON_VI_GUI_MAC_DINH = 'Phòng Công nghệ thông tin, Bệnh viện Đại học Nam Cần Thơ';
export const LOGO_BVDNC_CID = 'logo-bvdnc@bvdnc.vn';

const EMAIL_FONT_STACK =
  "'Roboto','Segoe UI',-apple-system,BlinkMacSystemFont,'Helvetica Neue',Arial,sans-serif";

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
    moTaNgan: 'Trang trọng, thoáng sạch chuẩn công văn điện tử Bệnh viện Đại học Nam Cần Thơ.',
    tieuDeMau: '[BVDNC · {{tienToTrangThai}}] {{tenDichVu}} · {{doiTuong}} (Hạn {{ngayHetHan}})',
    tieuDeHeader: 'Thông báo nhắc gia hạn dịch vụ CNTT',
    loiMoDau:
      'Kính gửi Anh/Chị phụ trách và Quý Khoa/Phòng,\n\nPhòng Công nghệ thông tin, Bệnh viện Đại học Nam Cần Thơ thông báo dịch vụ CNTT dưới đây đã đến mốc rà soát thời hạn sử dụng.',
    loiNhacHanhDong:
      'Đề nghị Quý Khoa/Phòng kiểm tra nhu cầu sử dụng thực tế và phản hồi về Phòng Công nghệ thông tin để thực hiện gia hạn hoặc thu hồi đúng quy định.\nViệc xử lý kịp thời giúp hoạt động khám chữa bệnh và ký số luôn thông suốt.',
    chuKyChanTrang:
      'Phòng Công nghệ thông tin, Bệnh viện Đại học Nam Cần Thơ\nHệ thống Quản lý Hạ tầng & Dịch vụ CNTT (QLHT-IT) · Thư gửi tự động',
    hienThiLogo: true,
    hienThiBangChiTiet: true,
    hienThiThongTinQuanLy: true,
    hienThiNguoiPhuTrach: true,
  },
  {
    id: MA_MAU_EMAIL_NHAC_HAN.NHANH_GON,
    tenMau: 'Nhắc nhanh nội bộ IT',
    moTaNgan: 'Tối giản, thanh trạng thái rõ ràng và tóm tắt nhanh gọn cho điện thoại.',
    tieuDeMau: '[Nhắc hạn {{soNgayConLai}}] {{tenDichVu}} · {{donVi}} ({{ngayHetHan}})',
    tieuDeHeader: 'Nhắc nhanh thời hạn dịch vụ CNTT',
    loiMoDau:
      'Chào Anh/Chị,\n\nHệ thống QLHT-IT ghi nhận dịch vụ tại {{donVi}} đang đến mốc cần rà soát gia hạn.',
    loiNhacHanhDong:
      'Vui lòng kiểm tra và cập nhật thời hạn sử dụng trên hệ thống QLHT-IT trước ngày {{ngayHetHan}}.',
    chuKyChanTrang:
      'Phòng Công nghệ thông tin, Bệnh viện Đại học Nam Cần Thơ\nThông báo nội bộ tự động từ QLHT-IT',
    hienThiLogo: true,
    hienThiBangChiTiet: true,
    hienThiThongTinQuanLy: true,
    hienThiNguoiPhuTrach: false,
  },
  {
    id: MA_MAU_EMAIL_NHAC_HAN.KHAN_CAP,
    tenMau: 'Cảnh báo khẩn cấp',
    moTaNgan: 'Tiêu đề lớn nổi bật cùng dải cảnh báo trên cùng, dành cho mốc ≤ 7 ngày hoặc quá hạn.',
    tieuDeMau: '[KHẨN · {{soNgayConLai}}] {{tenDichVu}} · {{doiTuong}} (Hạn {{ngayHetHan}})',
    tieuDeHeader: 'Cảnh báo khẩn: Dịch vụ sắp hết hạn',
    loiMoDau:
      'Kính gửi Quý Khoa/Phòng và Anh/Chị phụ trách,\n\nDịch vụ CNTT tại {{donVi}} đã chạm ngưỡng cảnh báo khẩn cấp và có thể làm gián đoạn công tác khám chữa bệnh, ký số hoặc vận hành nếu chưa gia hạn kịp thời.',
    loiNhacHanhDong:
      'Xác nhận ngay nhu cầu tiếp tục sử dụng để Phòng CNTT hỗ trợ gia hạn trong ngày.\nTrường hợp nhân sự đã chuyển công tác hoặc ngừng sử dụng, vui lòng báo thu hồi để đảm bảo an toàn thông tin bệnh viện.',
    chuKyChanTrang:
      'Phòng Công nghệ thông tin, Bệnh viện Đại học Nam Cần Thơ\nCảnh báo ưu tiên cao · Hệ thống QLHT-IT',
    hienThiLogo: true,
    hienThiBangChiTiet: true,
    hienThiThongTinQuanLy: true,
    hienThiNguoiPhuTrach: true,
  },
  {
    id: MA_MAU_EMAIL_NHAC_HAN.TONG_HOP_NGAY,
    tenMau: 'Tổng hợp trong ngày',
    moTaNgan: 'Gom toàn bộ dịch vụ đến mốc trong ngày vào 1 bản tin duy nhất, trình bày sạch gọn.',
    tieuDeMau: '[BVDNC · Tổng hợp {{ngayBaoCao}}] {{soLuong}} dịch vụ CNTT đến mốc nhắc hạn',
    tieuDeHeader: 'Bản tin tổng hợp thời hạn dịch vụ CNTT',
    loiMoDau:
      'Kính gửi Ban Lãnh đạo Phòng CNTT và Anh/Chị phụ trách,\n\nTính đến ngày {{ngayBaoCao}}, hệ thống QLHT-IT ghi nhận {{soLuong}} dịch vụ CNTT đã chạm mốc cảnh báo cần rà soát.',
    loiNhacHanhDong:
      'Đề nghị ưu tiên xử lý trước các mục đã hết hạn và sắp hết hạn (≤ 7 ngày) trên hệ thống QLHT-IT để không gián đoạn chuyên môn tại các Khoa/Phòng.',
    chuKyChanTrang:
      'Phòng Công nghệ thông tin, Bệnh viện Đại học Nam Cần Thơ\nBản tin tổng hợp hằng ngày · Hệ thống QLHT-IT',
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
  styleP = 'margin:0 0 12px 0;font-size:14.5px;line-height:1.68;color:#3C4043;',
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

/**
 * Dựng danh sách gạch đầu dòng thoáng sạch khi hướng dẫn có từ 2 dòng riêng biệt trở lên
 * (giống mục "Lưu ý" trong văn bản thông báo chính thức).
 */
function renderHuongDanHtml(vanBan: string): string {
  const chuan = vanBan.replace(/\r\n/g, '\n').replace(/\r/g, '\n').trim();
  if (!chuan) return '';
  const lines = chuan
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length <= 1) {
    return renderDoanVanHtml(
      chuan,
      'margin:0;font-size:14px;line-height:1.65;color:#3C4043;',
    );
  }
  const items = lines
    .map((line, idx) => {
      const cleanLine = line.replace(/^(?:[-•*]|\d+[.)])\s+/, '');
      const pb = idx === lines.length - 1 ? '0' : '8px';
      return `<tr>
        <td width="16" valign="top" style="padding:0 0 ${pb} 0;font-size:14px;line-height:1.65;color:#5F6368;">&bull;</td>
        <td valign="top" style="padding:0 0 ${pb} 0;font-size:14px;line-height:1.65;color:#3C4043;">${escapeHtml(cleanLine)}</td>
      </tr>`;
    })
    .join('');
  return `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="border-collapse:collapse;">${items}</table>`;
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

function layTenPhongBanPhu(tenDonViGui: string): string {
  const clean = tenDonViGui
    .replace(/\s*[,·—–-]\s*Bệnh viện Đại học Nam Cần Thơ/i, '')
    .trim();
  return clean || 'Phòng Công nghệ thông tin';
}

function chuanBiLogoSrc(
  hienThiLogo: boolean,
  cheDoAnh: 'smtp' | 'preview',
): { logoSrc: string | null; inlineAttachments: InlineEmailAttachment[] } {
  const inlineAttachments: InlineEmailAttachment[] = [];
  if (!hienThiLogo) return { logoSrc: null, inlineAttachments };
  const inline = layTepLogoBvdncInline();
  if (!inline) return { logoSrc: null, inlineAttachments };
  if (cheDoAnh === 'preview') {
    return {
      logoSrc: `data:${inline.contentType};base64,${inline.contentBase64}`,
      inlineAttachments,
    };
  }
  inlineAttachments.push(inline);
  return { logoSrc: `cid:${inline.cid}`, inlineAttachments };
}

interface ThongTinTrangThaiHan {
  nhanTrangThai: string;
  nhanNgan: string;
  tienToTrangThai: string;
  mauChu: string;
  mauStripBg: string;
  mauStripText: string;
  laKhanCap: boolean;
  laQuaHanHoacHomNay: boolean;
}

function moTaTrangThaiThoiHan(soNgayConLai: number): ThongTinTrangThaiHan {
  if (soNgayConLai < 0) {
    const soNgayQuaHan = Math.abs(soNgayConLai);
    return {
      nhanTrangThai: `Đã quá hạn ${soNgayQuaHan} ngày`,
      nhanNgan: `Quá hạn ${soNgayQuaHan} ngày`,
      tienToTrangThai: `KHẨN · QUÁ HẠN ${soNgayQuaHan} NGÀY`,
      mauChu: '#C5221F',
      mauStripBg: '#FCE8E6',
      mauStripText: '#A50E0E',
      laKhanCap: true,
      laQuaHanHoacHomNay: true,
    };
  }
  if (soNgayConLai === 0) {
    return {
      nhanTrangThai: 'Hết hạn trong hôm nay',
      nhanNgan: 'Hết hạn hôm nay',
      tienToTrangThai: 'KHẨN · HẾT HẠN HÔM NAY',
      mauChu: '#C5221F',
      mauStripBg: '#FCE8E6',
      mauStripText: '#A50E0E',
      laKhanCap: true,
      laQuaHanHoacHomNay: true,
    };
  }
  if (soNgayConLai <= 3) {
    return {
      nhanTrangThai: `Còn ${soNgayConLai} ngày`,
      nhanNgan: `Còn ${soNgayConLai} ngày`,
      tienToTrangThai: `KHẨN · CÒN ${soNgayConLai} NGÀY`,
      mauChu: '#C5221F',
      mauStripBg: '#FCE8E6',
      mauStripText: '#A50E0E',
      laKhanCap: true,
      laQuaHanHoacHomNay: false,
    };
  }
  if (soNgayConLai <= 7) {
    return {
      nhanTrangThai: `Còn ${soNgayConLai} ngày`,
      nhanNgan: `Còn ${soNgayConLai} ngày`,
      tienToTrangThai: `SẮP HẾT HẠN · CÒN ${soNgayConLai} NGÀY`,
      mauChu: '#B45309',
      mauStripBg: '#FEF3C7',
      mauStripText: '#92400E',
      laKhanCap: true,
      laQuaHanHoacHomNay: false,
    };
  }
  return {
    nhanTrangThai: `Còn ${soNgayConLai} ngày`,
    nhanNgan: `Còn ${soNgayConLai} ngày`,
    tienToTrangThai: `NHẮC HẠN · CÒN ${soNgayConLai} NGÀY`,
    mauChu: '#0E6B45',
    mauStripBg: '#E6F4EA',
    mauStripText: '#0D652D',
    laKhanCap: false,
    laQuaHanHoacHomNay: false,
  };
}

function taoPreheaderHtml(noiDung: string): string {
  const sach = lamSachMotDong(noiDung);
  if (!sach) return '';
  const pad = '&nbsp;&zwnj;'.repeat(42);
  return `<div style="display:none;max-height:0;max-width:0;overflow:hidden;opacity:0;font-size:1px;line-height:1px;color:#FFFFFF;mso-hide:all;">${escapeHtml(sach)}${pad}</div>`;
}

function taoKhungTaiLieuEmail(params: {
  subject: string;
  preheader: string;
  maxWidth: number;
  topStripHtml?: string;
  bodyRowsHtml: string;
}): string {
  return `<!DOCTYPE html>
<html lang="vi" xmlns="http://www.w3.org/1999/xhtml">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="x-apple-disable-message-reformatting" />
  <meta name="color-scheme" content="light only" />
  <meta name="supported-color-schemes" content="light only" />
  <title>${escapeHtml(params.subject)}</title>
  <style type="text/css">
    body, table, td, p, a { -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%; }
    table, td { mso-table-lspace: 0pt; mso-table-rspace: 0pt; }
    img { -ms-interpolation-mode: bicubic; border: 0; height: auto; line-height: 100%; outline: none; text-decoration: none; }
    @media only screen and (max-width: 600px) {
      .em-outer { padding: 0 !important; }
      .em-px { padding-left: 12px !important; padding-right: 12px !important; }
      .em-header-pad { padding: 14px 12px 14px 12px !important; }
      .em-hero-pad { padding: 16px 12px 22px 12px !important; }
      .em-strip-wrap { padding: 8px 12px 4px 12px !important; }
      .em-display { font-size: 22px !important; line-height: 1.26 !important; }
      .em-title { font-size: 19px !important; line-height: 1.3 !important; }
      .em-kv-label { width: 42% !important; padding-right: 10px !important; font-size: 13px !important; }
      .em-kv-val { font-size: 13.5px !important; }
      .em-hide-mobile { display: none !important; width: 0 !important; max-height: 0 !important; overflow: hidden !important; }
      .em-show-mobile { display: block !important; }
      .em-digest-status { width: auto !important; }
      .em-metric-num { font-size: 20px !important; }
      .em-date-right { display: block !important; text-align: left !important; padding-top: 6px !important; }
      .em-stack { display: block !important; width: 100% !important; }
    }
  </style>
</head>
<body style="margin:0;padding:0;background-color:#FFFFFF;font-family:${EMAIL_FONT_STACK};color:#202124;">
  ${taoPreheaderHtml(params.preheader)}
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#FFFFFF;border-collapse:collapse;">
    <tr>
      <td align="center" class="em-outer" style="padding:0;">
        <table role="presentation" width="${params.maxWidth}" cellspacing="0" cellpadding="0" border="0" style="max-width:${params.maxWidth}px;width:100%;background-color:#FFFFFF;border:0;border-collapse:collapse;">
          ${params.topStripHtml ?? ''}
          ${params.bodyRowsHtml}
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

interface DongThongSoClean {
  nhan: string;
  giaTri: string;
  inDam?: boolean;
  mauGiaTri?: string;
}

/**
 * Bảng key-value tối giản chỉ dùng đường kẻ mảnh ngang (#E8EAED) — không khung viền dày,
 * không nền xám nặng nề, chữ căn hàng chuẩn tài liệu chính thức.
 */
function taoBangKeManhHtml(
  dongList: ReadonlyArray<DongThongSoClean>,
  options?: { canPhaiGiaTri?: boolean; coVienDau?: boolean },
): string {
  const alignVal = options?.canPhaiGiaTri ? 'right' : 'left';
  const topBorder = options?.coVienDau ? 'border-top:1px solid #E8EAED;' : '';
  const rows = dongList
    .map((d, idx) => {
      const isLast = idx === dongList.length - 1;
      const borderBottom = isLast ? '' : 'border-bottom:1px solid #E8EAED;';
      const weight = d.inDam ? '600' : '400';
      const color = d.mauGiaTri ?? '#202124';
      return `<tr>
        <td class="em-kv-label" style="padding:10px 14px 10px 0;${borderBottom}width:38%;font-size:13.5px;font-weight:400;color:#5F6368;vertical-align:top;line-height:1.5;">${escapeHtml(d.nhan)}</td>
        <td class="em-kv-val" align="${alignVal}" style="padding:10px 0;${borderBottom}font-size:14px;font-weight:${weight};color:${color};vertical-align:top;line-height:1.5;word-break:break-word;overflow-wrap:anywhere;font-variant-numeric:tabular-nums;">${escapeHtml(d.giaTri)}</td>
      </tr>`;
    })
    .join('');

  return `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="border-collapse:collapse;${topBorder}">
    ${rows}
  </table>`;
}

/**
 * Dải màu nhận diện mảnh ở mép dưới cùng góc phải (lấy đúng bảng màu từ quốc huy/logo BVDNC:
 * Xanh ngọc bệnh viện #0E6B45 · Xanh lá non #7CB342 · Vàng #EAB308 · Đỏ #C5221F).
 */
function taoDaiNhanDienDayTrangHtml(): string {
  return `<tr>
  <td align="right" class="em-px" style="padding:0 36px 20px 36px;font-size:0;line-height:0;">
    <table role="presentation" width="128" cellspacing="0" cellpadding="0" border="0" style="border-collapse:collapse;">
      <tr>
        <td width="48" height="3" style="height:3px;line-height:3px;font-size:0;background-color:#0E6B45;">&nbsp;</td>
        <td width="28" height="3" style="height:3px;line-height:3px;font-size:0;background-color:#689F38;">&nbsp;</td>
        <td width="26" height="3" style="height:3px;line-height:3px;font-size:0;background-color:#EAB308;">&nbsp;</td>
        <td width="26" height="3" style="height:3px;line-height:3px;font-size:0;background-color:#C5221F;">&nbsp;</td>
      </tr>
    </table>
  </td>
</tr>`;
}

/**
 * Đầu thư ngang căn trái chuẩn thương hiệu Bệnh viện Đại học Nam Cần Thơ:
 * dùng thống nhất cho toàn bộ 4 mẫu nhắc hạn và email kiểm tra SMTP.
 */
function taoNoiDungDauThuNgangHtml(
  logoSrc: string | null,
  tenPhongBan: string,
  marginBottomPx?: number,
): string {
  const mb = marginBottomPx ? `margin-bottom:${marginBottomPx}px;` : '';
  return `<table role="presentation" cellspacing="0" cellpadding="0" border="0" style="border-collapse:collapse;${mb}">
    <tr>
      ${
        logoSrc
          ? `<td width="50" valign="middle" style="padding-right:12px;">
               <img src="${logoSrc}" width="38" height="38" alt="Logo Bệnh viện Đại học Nam Cần Thơ" style="display:block;width:38px;height:38px;border-radius:50%;" />
             </td>`
          : ''
      }
      <td valign="middle">
        <div style="font-size:13.5px;font-weight:700;letter-spacing:0.03em;color:#0E6B45;line-height:1.35;">${escapeHtml(TEN_BENH_VIEN_EMAIL)}</div>
        <div style="font-size:12.5px;font-weight:400;color:#5F6368;margin-top:2px;line-height:1.35;">${escapeHtml(tenPhongBan)}</div>
      </td>
    </tr>
  </table>`;
}

function taoHangDauThuNgangHtml(params: {
  logoSrc: string | null;
  tenPhongBan: string;
  padding: string;
  benPhaiHtml?: string;
}): string {
  return `<tr>
  <td class="em-header-pad" style="padding:${params.padding};">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="border-collapse:collapse;">
      <tr>
        <td valign="middle"${params.benPhaiHtml ? ' class="em-stack"' : ''}>
          ${taoNoiDungDauThuNgangHtml(params.logoSrc, params.tenPhongBan)}
        </td>
        ${
          params.benPhaiHtml
            ? `<td valign="middle" align="right" class="em-date-right" style="font-size:12.5px;color:#5F6368;white-space:nowrap;font-variant-numeric:tabular-nums;">
                 ${params.benPhaiHtml}
               </td>`
            : ''
        }
      </tr>
    </table>
  </td>
</tr>`;
}

function taoChanTrangToiGianHtml(chuKyChanTrang: string, coDaiMau = false): string {
  const pb = coDaiMau ? '14px' : '24px';
  return `<tr>
  <td class="em-px" style="padding:18px 36px ${pb} 36px;">
    <div style="border-top:1px solid #E8EAED;padding-top:16px;">
      ${renderDoanVanHtml(
        chuKyChanTrang || TEN_DON_VI_GUI_MAC_DINH,
        'margin:0 0 3px 0;font-size:12px;line-height:1.6;color:#70757A;',
      )}
    </div>
  </td>
</tr>${coDaiMau ? taoDaiNhanDienDayTrangHtml() : ''}`;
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
  const tenPhongBan = layTenPhongBanPhu(tenDonViGui);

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

  const { logoSrc, inlineAttachments } = chuanBiLogoSrc(mau.hienThiLogo, cheDoAnh);

  const mocKhacTrangThai =
    mocNhan.toLowerCase() !== trangThai.nhanTrangThai.toLowerCase() &&
    mocNhan.toLowerCase() !== trangThai.nhanNgan.toLowerCase();
  const chuoiTrangThai = mocKhacTrangThai
    ? `${trangThai.nhanTrangThai} (${mocNhan})`
    : trangThai.nhanTrangThai;

  const dongChiTiet: DongThongSoClean[] = [
    { nhan: 'Dịch vụ CNTT', giaTri: tenDichVu, inDam: true },
    { nhan: 'Đối tượng sử dụng', giaTri: doiTuong, inDam: true },
    { nhan: 'Khoa / Phòng', giaTri: donVi },
  ];
  if (mau.hienThiThongTinQuanLy) {
    dongChiTiet.push({ nhan: 'Thông tin quản lý', giaTri: thongTinQuanLy });
  }
  dongChiTiet.push({
    nhan: 'Ngày hết hạn',
    giaTri: ngayHetHan,
    inDam: true,
    mauGiaTri: trangThai.laKhanCap ? trangThai.mauChu : '#202124',
  });
  dongChiTiet.push({
    nhan: 'Tình trạng',
    giaTri: chuoiTrangThai,
    inDam: true,
    mauGiaTri: trangThai.mauChu,
  });
  if (mau.hienThiNguoiPhuTrach) {
    dongChiTiet.push({ nhan: 'Người phụ trách', giaTri: nguoiPhuTrach });
  }

  const preheader = `${tenDichVu} · ${doiTuong} (${donVi}) · Hạn ${ngayHetHan} (${trangThai.nhanTrangThai})`;
  let html = '';

  if (mau.id === MA_MAU_EMAIL_NHAC_HAN.NHANH_GON) {
    // =========================================================================
    // MẪU 2 · NHẮC NHANH NỘI BỘ IT
    // Đầu thư ngang chuẩn BVDNC + dải thông báo phẳng #F1F3F4 + mục TÓM TẮT kẻ mảnh
    // =========================================================================
    const logoHeaderHtml = taoHangDauThuNgangHtml({
      logoSrc,
      tenPhongBan,
      padding: '24px 36px 18px 36px',
    });

    const statusBarHtml = `<tr>
      <td class="em-px" style="padding:0 36px;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#F1F3F4;border-radius:8px;border-collapse:separate;border-spacing:0;">
          <tr>
            <td style="padding:12px 16px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="border-collapse:collapse;">
                <tr>
                  <td width="28" valign="middle" style="padding-right:8px;">
                    <span style="display:inline-block;width:20px;height:20px;line-height:20px;text-align:center;border-radius:50%;border:1.5px solid ${trangThai.mauChu};font-size:12px;font-weight:700;color:${trangThai.mauChu};">!</span>
                  </td>
                  <td valign="middle" style="font-size:14.5px;font-weight:600;color:#202124;line-height:1.4;">
                    ${escapeHtml(tieuDeHeader)} &middot; <span style="color:${trangThai.mauChu};">${escapeHtml(trangThai.nhanTrangThai)}</span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </td>
    </tr>`;

    const highlightPillRow = `<tr>
      <td align="center" class="em-px" style="padding:24px 36px 8px 36px;">
        <div style="display:inline-block;background-color:#0E6B45;color:#FFFFFF;font-size:13px;font-weight:600;letter-spacing:0.05em;text-transform:uppercase;padding:11px 24px;border-radius:4px;line-height:1.3;font-variant-numeric:tabular-nums;">
          Hạn sử dụng: ${escapeHtml(ngayHetHan)}
        </div>
      </td>
    </tr>`;

    const bodyProseHtml = `<tr>
      <td class="em-px" style="padding:20px 36px 8px 36px;">
        ${renderDoanVanHtml(loiMoDau)}
        ${
          loiNhacHanhDong.trim()
            ? `<div style="margin-top:16px;">${renderHuongDanHtml(loiNhacHanhDong)}</div>`
            : ''
        }
      </td>
    </tr>`;

    const summaryHtml = mau.hienThiBangChiTiet
      ? `<tr>
          <td class="em-px" style="padding:20px 36px 24px 36px;">
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="border-collapse:collapse;margin-bottom:14px;">
              <tr>
                <td style="border-bottom:1px solid #DADCE0;font-size:0;line-height:0;">&nbsp;</td>
                <td width="104" align="center" style="padding:0 12px;font-size:11.5px;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;color:#5F6368;white-space:nowrap;">Tóm tắt</td>
                <td style="border-bottom:1px solid #DADCE0;font-size:0;line-height:0;">&nbsp;</td>
              </tr>
            </table>
            ${taoBangKeManhHtml(dongChiTiet, { canPhaiGiaTri: true })}
          </td>
        </tr>`
      : `<tr><td style="height:20px;font-size:0;line-height:0;">&nbsp;</td></tr>`;

    html = taoKhungTaiLieuEmail({
      subject,
      preheader,
      maxWidth: 600,
      bodyRowsHtml: [
        logoHeaderHtml,
        statusBarHtml,
        highlightPillRow,
        bodyProseHtml,
        summaryHtml,
        taoChanTrangToiGianHtml(chuKyChanTrang, false),
      ].join(''),
    });
  } else if (mau.id === MA_MAU_EMAIL_NHAC_HAN.KHAN_CAP) {
    // =========================================================================
    // MẪU 3 · CẢNH BÁO KHẨN CẤP
    // Dải cảnh báo mảnh trên cùng + đầu thư ngang chuẩn BVDNC + tiêu đề lớn 26px thoáng sạch
    // =========================================================================
    const topAlertStrip = `<tr>
      <td class="em-strip-wrap" style="padding:18px 36px 0 36px;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#FCE8E6;border-radius:8px;border-collapse:separate;border-spacing:0;">
          <tr>
            <td align="center" style="padding:10px 16px;font-size:12.5px;font-weight:500;color:#A50E0E;line-height:1.45;">
              <span style="color:#C5221F;font-size:13px;vertical-align:-1px;">&#9888;</span>&nbsp;&nbsp;Cảnh báo ưu tiên cao: ${escapeHtml(tenDichVu)} &middot; <strong>${escapeHtml(trangThai.nhanTrangThai)}</strong> (Hạn ${escapeHtml(ngayHetHan)})
            </td>
          </tr>
        </table>
      </td>
    </tr>`;

    const editorialMainHtml = `<tr>
      <td class="em-hero-pad" style="padding:26px 36px 24px 36px;">
        ${taoNoiDungDauThuNgangHtml(logoSrc, tenPhongBan, 22)}

        <h1 class="em-display" style="margin:0 0 20px 0;font-size:26px;font-weight:500;line-height:1.25;letter-spacing:-0.015em;color:#202124;">${escapeHtml(tieuDeHeader)}</h1>

        <p style="margin:0 0 16px 0;font-size:15px;line-height:1.6;color:#202124;">
          <strong style="color:#C5221F;">${escapeHtml(trangThai.nhanTrangThai)}.</strong> Hạn sử dụng <strong>${escapeHtml(ngayHetHan)}</strong> đối với <strong>${escapeHtml(tenDichVu)}</strong> (${escapeHtml(doiTuong)}).
        </p>

        ${renderDoanVanHtml(
          loiMoDau,
          'margin:0 0 12px 0;font-size:14.5px;line-height:1.68;color:#5F6368;',
        )}

        ${
          mau.hienThiBangChiTiet
            ? `<div style="margin-top:24px;">
                <div style="font-size:13.5px;font-weight:600;color:#202124;margin-bottom:8px;">Chi tiết dịch vụ</div>
                ${taoBangKeManhHtml(dongChiTiet, { coVienDau: true })}
              </div>`
            : ''
        }

        ${
          loiNhacHanhDong.trim()
            ? `<div style="margin-top:24px;">
                <div style="font-size:13.5px;font-weight:600;color:#202124;margin-bottom:8px;">Hành động cần thực hiện ngay</div>
                ${renderHuongDanHtml(loiNhacHanhDong)}
              </div>`
            : ''
        }
      </td>
    </tr>`;

    html = taoKhungTaiLieuEmail({
      subject,
      preheader,
      maxWidth: 600,
      topStripHtml: topAlertStrip,
      bodyRowsHtml: [
        editorialMainHtml,
        taoChanTrangToiGianHtml(chuKyChanTrang, false),
      ].join(''),
    });
  } else {
    // =========================================================================
    // MẪU 1 · HÀNH CHÍNH BỆNH VIỆN
    // Phong cách văn bản chính thức tinh gọn: nền giấy trắng thuần không khung thừa,
    // đầu thư ngang chuẩn BVDNC, phân cấp bằng chữ đậm & khoảng thở, dải nhận diện BVDNC góc dưới phải
    // =========================================================================
    const letterheadHtml = taoHangDauThuNgangHtml({
      logoSrc,
      tenPhongBan,
      padding: '28px 36px 18px 36px',
    });

    const contentHtml = `<tr>
      <td class="em-px" style="padding:6px 36px 26px 36px;">
        <h1 class="em-title" style="margin:0 0 18px 0;font-size:21px;font-weight:600;line-height:1.32;letter-spacing:-0.01em;color:#202124;">${escapeHtml(tieuDeHeader)}</h1>

        ${renderDoanVanHtml(loiMoDau)}

        ${
          mau.hienThiBangChiTiet
            ? `<div style="margin-top:24px;">
                <div style="font-size:14px;font-weight:700;color:#202124;margin-bottom:8px;">Thông tin dịch vụ</div>
                ${taoBangKeManhHtml(dongChiTiet, { coVienDau: true })}
              </div>`
            : ''
        }

        ${
          loiNhacHanhDong.trim()
            ? `<div style="margin-top:24px;">
                <div style="font-size:14px;font-weight:700;color:#202124;margin-bottom:8px;">Đề nghị phối hợp</div>
                ${renderHuongDanHtml(loiNhacHanhDong)}
              </div>`
            : ''
        }
      </td>
    </tr>`;

    html = taoKhungTaiLieuEmail({
      subject,
      preheader,
      maxWidth: 620,
      bodyRowsHtml: [
        letterheadHtml,
        contentHtml,
        taoChanTrangToiGianHtml(chuKyChanTrang, true),
      ].join(''),
    });
  }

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
  const tenPhongBan = layTenPhongBanPhu(tenDonViGui);

  const sapXep = [...params.danhSachMuc].sort((a, b) => a.soNgayConLai - b.soNgayConLai);
  const soLuong = String(sapXep.length);
  const soQuaHanHomNay = sapXep.filter((m) => m.soNgayConLai <= 0).length;
  const soKhanCap = sapXep.filter((m) => m.soNgayConLai <= 7).length;
  const first = sapXep[0];

  const vars: Record<string, string> = {
    ngayBaoCao,
    soLuong,
    tenDichVu: first ? lamSachMotDong(first.tenDichVu) : 'Dịch vụ CNTT',
    doiTuong: first ? lamSachMotDong(first.doiTuong) : 'Các khoa/phòng',
    donVi: first ? lamSachMotDong(first.donVi) : 'Bệnh viện Đại học Nam Cần Thơ',
    thongTinQuanLy: first ? lamSachMotDong(first.thongTinQuanLy) || 'Chưa cập nhật' : 'Chưa cập nhật',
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

  const { logoSrc, inlineAttachments } = chuanBiLogoSrc(mau.hienThiLogo, cheDoAnh);

  const headerHtml = taoHangDauThuNgangHtml({
    logoSrc,
    tenPhongBan,
    padding: '28px 36px 16px 36px',
    benPhaiHtml: `Ngày ${escapeHtml(ngayBaoCao)}`,
  });

  const metricsStripHtml = `<tr>
  <td class="em-px" style="padding:4px 36px 20px 36px;">
    <h1 class="em-title" style="margin:0 0 6px 0;font-size:22px;font-weight:600;line-height:1.3;letter-spacing:-0.015em;color:#202124;">${escapeHtml(tieuDeHeader)}</h1>
    <div style="font-size:13px;color:#5F6368;margin-bottom:20px;font-variant-numeric:tabular-nums;">
      Bản tin tự động hằng ngày${soKhanCap > 0 ? ` &middot; <span style="color:#C5221F;font-weight:600;">Khẩn cấp (≤ 7 ngày): ${soKhanCap}</span>` : ''}
    </div>

    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="border-collapse:collapse;border-top:1px solid #E8EAED;border-bottom:1px solid #E8EAED;">
      <tr>
        <td width="33%" align="left" style="padding:14px 8px 14px 0;">
          <div style="font-size:11px;font-weight:600;letter-spacing:0.05em;text-transform:uppercase;color:#5F6368;white-space:nowrap;">Tổng mục</div>
          <div class="em-metric-num" style="font-size:24px;font-weight:600;color:#202124;margin-top:3px;line-height:1.15;font-variant-numeric:tabular-nums;">${escapeHtml(soLuong)}</div>
        </td>
        <td width="34%" align="left" style="padding:14px 8px;border-left:1px solid #E8EAED;padding-left:16px;">
          <div style="font-size:11px;font-weight:600;letter-spacing:0.05em;text-transform:uppercase;color:#5F6368;white-space:nowrap;">Hết hạn</div>
          <div class="em-metric-num" style="font-size:24px;font-weight:600;color:${soQuaHanHomNay > 0 ? '#C5221F' : '#202124'};margin-top:3px;line-height:1.15;font-variant-numeric:tabular-nums;">${soQuaHanHomNay}</div>
        </td>
        <td width="33%" align="left" style="padding:14px 0 14px 16px;border-left:1px solid #E8EAED;">
          <div style="font-size:11px;font-weight:600;letter-spacing:0.05em;text-transform:uppercase;color:#5F6368;white-space:nowrap;">≤ 7 ngày</div>
          <div class="em-metric-num" style="font-size:24px;font-weight:600;color:${soKhanCap > 0 ? '#B45309' : '#202124'};margin-top:3px;line-height:1.15;font-variant-numeric:tabular-nums;">${soKhanCap}</div>
        </td>
      </tr>
    </table>
  </td>
</tr>`;

  const rowsHtml = sapXep
    .map((m, idx) => {
      const st = moTaTrangThaiThoiHan(m.soNgayConLai);
      const ngayHienThi = dinhDangNgayHienThi(m.ngayHetHan);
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

      return `<tr>
        <td class="em-hide-mobile" style="padding:13px 10px 13px 0;border-bottom:1px solid #E8EAED;font-size:12.5px;color:#70757A;vertical-align:top;font-variant-numeric:tabular-nums;">${idx + 1}</td>
        <td style="padding:13px 12px 13px 0;border-bottom:1px solid #E8EAED;vertical-align:top;word-break:break-word;overflow-wrap:anywhere;">
          <div style="font-size:14px;font-weight:600;color:#202124;line-height:1.38;">${escapeHtml(lamSachMotDong(m.tenDichVu))}</div>
          <div style="font-size:13px;color:#3C4043;margin-top:2px;line-height:1.42;">${escapeHtml(lamSachMotDong(m.doiTuong))}</div>
          ${detailSub ? `<div style="font-size:12px;color:#70757A;margin-top:3px;line-height:1.42;word-break:break-word;overflow-wrap:anywhere;">${escapeHtml(detailSub)}</div>` : ''}
        </td>
        <td class="em-hide-mobile" style="padding:13px 10px;border-bottom:1px solid #E8EAED;font-size:13.5px;font-weight:500;color:#202124;white-space:nowrap;text-align:right;vertical-align:top;font-variant-numeric:tabular-nums;">
          ${escapeHtml(ngayHienThi)}
        </td>
        <td class="em-digest-status" style="padding:13px 0 13px 10px;border-bottom:1px solid #E8EAED;text-align:right;vertical-align:top;white-space:nowrap;">
          <div style="font-size:13px;font-weight:600;color:${st.mauChu};line-height:1.4;">${escapeHtml(st.nhanNgan)}</div>
          <div class="em-show-mobile" style="display:none;mso-hide:all;font-size:12px;font-weight:400;color:#5F6368;margin-top:3px;font-variant-numeric:tabular-nums;">${escapeHtml(ngayHienThi)}</div>
        </td>
      </tr>`;
    })
    .join('');

  const bangTongHopHtml = mau.hienThiBangChiTiet
    ? `<tr>
        <td class="em-px" style="padding:0 36px 22px 36px;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="border-collapse:collapse;">
            <thead>
              <tr>
                <th class="em-hide-mobile" style="padding:0 10px 10px 0;font-size:11px;font-weight:600;letter-spacing:0.05em;text-transform:uppercase;color:#70757A;text-align:left;border-bottom:1px solid #DADCE0;width:24px;">#</th>
                <th style="padding:0 12px 10px 0;font-size:11px;font-weight:600;letter-spacing:0.05em;text-transform:uppercase;color:#70757A;text-align:left;border-bottom:1px solid #DADCE0;">Dịch vụ &amp; Đối tượng</th>
                <th class="em-hide-mobile" style="padding:0 10px 10px 10px;font-size:11px;font-weight:600;letter-spacing:0.05em;text-transform:uppercase;color:#70757A;text-align:right;border-bottom:1px solid #DADCE0;width:94px;">Hết hạn</th>
                <th class="em-digest-status" style="padding:0 0 10px 10px;font-size:11px;font-weight:600;letter-spacing:0.05em;text-transform:uppercase;color:#70757A;text-align:right;border-bottom:1px solid #DADCE0;width:118px;">Tình trạng</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml}
            </tbody>
          </table>
        </td>
      </tr>`
    : '';

  const loiMoDauHtml = loiMoDau.trim()
    ? `<tr>
        <td class="em-px" style="padding:0 36px 18px 36px;">
          ${renderDoanVanHtml(loiMoDau)}
        </td>
      </tr>`
    : '';

  const hanhDongHtml = loiNhacHanhDong.trim()
    ? `<tr>
        <td class="em-px" style="padding:0 36px 24px 36px;">
          <div style="font-size:13.5px;font-weight:700;color:#202124;margin-bottom:6px;">Ưu tiên xử lý</div>
          ${renderHuongDanHtml(loiNhacHanhDong)}
        </td>
      </tr>`
    : '';

  const preheader = `Ngày ${ngayBaoCao}: ${soLuong} dịch vụ đến mốc nhắc hạn${soKhanCap > 0 ? ` (${soKhanCap} mục khẩn cấp ≤ 7 ngày)` : ''}.`;

  const html = taoKhungTaiLieuEmail({
    subject,
    preheader,
    maxWidth: 640,
    bodyRowsHtml: [
      headerHtml,
      metricsStripHtml,
      loiMoDauHtml,
      bangTongHopHtml,
      hanhDongHtml,
      taoChanTrangToiGianHtml(chuKyChanTrang, true),
    ].join(''),
  });

  const textItems = sapXep.map((m, idx) => {
    const st = moTaTrangThaiThoiHan(m.soNgayConLai);
    return `${idx + 1}. ${lamSachMotDong(m.tenDichVu)} · ${lamSachMotDong(m.doiTuong)} (${lamSachMotDong(m.donVi)}) | Hạn: ${dinhDangNgayHienThi(m.ngayHetHan)} | ${st.nhanNgan}`;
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
  const tenPhongBan = layTenPhongBanPhu(tenDonViGui);
  const cheDoAnh = params.cheDoAnh ?? 'smtp';

  const subject = lamSachMotDong(
    `[BVDNC] Kiểm tra kết nối gửi email nhắc hạn dịch vụ CNTT thành công`,
  );

  const { logoSrc, inlineAttachments } = chuanBiLogoSrc(true, cheDoAnh);

  const topStrip = `<tr>
  <td class="em-strip-wrap" style="padding:18px 36px 0 36px;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#E6F4EA;border-radius:8px;border-collapse:separate;border-spacing:0;">
      <tr>
        <td align="center" style="padding:10px 16px;font-size:12.5px;font-weight:500;color:#0D652D;line-height:1.45;">
          &#10003;&nbsp;&nbsp;Kiểm tra SMTP thành công &middot; Kết nối Gmail hoạt động ổn định
        </td>
      </tr>
    </table>
  </td>
</tr>`;

  const bodyHtml = `<tr>
  <td class="em-hero-pad" style="padding:26px 36px 24px 36px;">
    ${taoNoiDungDauThuNgangHtml(logoSrc, tenPhongBan, 20)}

    <h1 class="em-title" style="margin:0 0 12px 0;font-size:22px;font-weight:600;line-height:1.3;letter-spacing:-0.015em;color:#202124;">Xác nhận kết nối Gmail SMTP</h1>
    <p style="margin:0 0 24px 0;font-size:14.5px;line-height:1.65;color:#3C4043;">
      Hệ thống Quản lý Hạ tầng &amp; Dịch vụ CNTT (QLHT-IT) đã xác thực thành công và sẵn sàng gửi thông báo nhắc hạn tự động qua Gmail.
    </p>

    <div style="font-size:13.5px;font-weight:700;color:#202124;margin-bottom:8px;">Thông số kết nối</div>
    ${taoBangKeManhHtml(
      [
        { nhan: 'Tài khoản gửi', giaTri: smtpUser, inDam: true },
        { nhan: 'Đơn vị hiển thị', giaTri: tenDonViGui },
        { nhan: 'Thời gian kiểm tra', giaTri: thoiGianGui },
        { nhan: 'Trạng thái', giaTri: 'Kết nối thành công', inDam: true, mauGiaTri: '#0E6B45' },
      ],
      { coVienDau: true },
    )}
  </td>
</tr>`;

  const html = taoKhungTaiLieuEmail({
    subject,
    preheader: `Kết nối Gmail SMTP (${smtpUser}) hoạt động ổn định · QLHT-IT Bệnh viện Đại học Nam Cần Thơ.`,
    maxWidth: 600,
    topStripHtml: topStrip,
    bodyRowsHtml: [
      bodyHtml,
      taoChanTrangToiGianHtml(
        'Phòng Công nghệ thông tin, Bệnh viện Đại học Nam Cần Thơ\nThư kiểm tra cấu hình từ Hệ thống Quản lý Hạ tầng & Dịch vụ CNTT (QLHT-IT)',
        true,
      ),
    ].join(''),
  });

  const text = [
    TEN_BENH_VIEN_EMAIL,
    'XÁC NHẬN CẤU HÌNH GỬI EMAIL NHẮC HẠN DỊCH VỤ CNTT',
    '============================================================',
    'Kết nối SMTP Gmail hoạt động ổn định.',
    'Hệ thống QLHT-IT, Bệnh viện Đại học Nam Cần Thơ đã sẵn sàng gửi thông báo nhắc hạn.',
    '------------------------------------------------------------',
    `Tài khoản Gmail SMTP: ${smtpUser}`,
    `Thời gian kiểm tra  : ${thoiGianGui}`,
    `Đơn vị gửi          : ${tenDonViGui}`,
    'Trạng thái          : Xác thực và gửi thư thành công',
    '',
    'Phòng Công nghệ thông tin, Bệnh viện Đại học Nam Cần Thơ',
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
          doiTuong: 'BS.CKII Trần Thị Thu Hà',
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
    doiTuong: 'BS.CKII Trần Thị Thu Hà',
    donVi: 'Khoa Khám bệnh',
    thongTinQuanLy: 'SN-CKS-BVDNC-2026',
    ngayHetHan: '2027-01-05',
    soNgayConLai,
    mocNhan,
    nguoiPhuTrach: 'Nguyễn Hoàng An (Phòng CNTT)',
    tenDonViGui: params.tenDonViGui,
    mau: { id: params.mauEmailId, ...params.mauTuyChinh },
    cheDoAnh,
  });
}

/**
 * Bản vẽ kỹ thuật chi tiết từng phòng/khu vực (Cấp 3 — Góc phòng 3D)
 * được số hóa trực tiếp từ 9 mặt bằng CAD `HETHONGMANGLAN-BVNCT-HC.pdf`
 * của Bệnh viện Đại học Nam Cần Thơ (kích thước mét thực, vách ngăn nội bộ,
 * cửa sổ, cửa mở, nội thất chuyên môn, tọa độ đặt máy, hướng xoay bàn/màn hình
 * và mã cổng LAN `Tx.SWxx.xx`).
 *
 * Quy ước hệ tọa độ phòng (nhìn từ trên xuống trong chế độ Bằng 2D):
 * - X: 0 (Tây/Trái)  -> rw (Đông/Phải)
 * - Y: 0 (Bắc/Sau)   -> rd (Nam/Trước)
 * - huongQuay (độ):
 *     0°   = Nhân viên ngồi phía Bắc nhìn về Nam (+Y), màn hình hướng về phía Nam (+Y) / hoặc bàn hướng Nam
 *            (Cụ thể trong veGocPhong3D: local +Y là phía người ngồi / ghế xoay; màn hình đặt ở local -Y hướng về người ngồi ở +Y)
 *     180° = Xoay ngược: ghế ở phía Bắc (-Y), màn hình sát mép Nam (+Y) nhìn lên Bắc
 *     90°  = Ghế phía Tây (-X), màn hình ở mép Đông (+X) sát tường Đông
 *    -90°  = Ghế phía Đông (+X), màn hình ở mép Tây (-X) sát tường Tây
 *     45° / -45° = Xoay dọc theo cánh chéo 45° đặc trưng của Khối Tháp Chữ V (Tầng 3–8)
 */

export interface TuongPhongCad {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  /** Chiều cao tường (m): 3.4 tường bao, 2.5 vách phòng, 1.15 vách lửng / quầy */
  cao: number;
  loai: 'vach' | 'kinh' | 'quay';
}

export interface CuaSoPhongCad {
  canh: 'bac' | 'nam' | 'tay' | 'dong';
  tu: number;
  den: number;
}

export interface CuaRaVaoPhongCad {
  canh: 'bac' | 'nam' | 'tay' | 'dong';
  viTri: number;
  rong: number;
}

export interface KhuLoiKetCauPhongCad {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  nhan?: string;
}

export interface NoiThatPhongCad {
  loai:
    | 'giuong-benh'
    | 'ban-mo'
    | 'may-cdha'
    | 'ban-lab'
    | 'ghe-nha'
    | 'tu-server'
    | 'ban-hop'
    | 'sofa'
    | 'tu-ho-so'
    | 'tu-thuoc'
    | 'ghe-cho'
    | 'ban-can-tin'
    | 'cay-xanh'
    | 'man-hinh-tv'
    | 'quay-dai';
  /** Tọa độ tâm (mét) */
  cx: number;
  cy: number;
  /** Rộng X (m) & Sâu Y (m) */
  w: number;
  d: number;
  /** Góc xoay quanh trục Z (độ) */
  goc?: number;
}

export interface NhanKhuTrongPhongCad {
  nhan: string;
  x: number;
  y: number;
  /** Đánh dấu phòng trống không đặt máy để luôn hiển thị tên phòng rõ nét ở cả góc nhìn 3D */
  laPhongTrong?: boolean;
}

export interface ViTriMayTheoCad {
  /** Từ khóa ưu tiên khớp tên máy (chữ thường); để trống sẽ gán theo thứ tự */
  khopTen?: string[];
  /** Nhãn hiển thị ngắn ưu tiên theo thực tế phòng (vd: "Phòng 17B") */
  nhanHienThi?: string;
  /** Tọa độ tâm bàn (mét) */
  x: number;
  y: number;
  /** Kích thước bàn (mét) */
  w: number;
  d: number;
  /** Góc xoay (độ): 0 = ghế phía Nam (+Y), 180 = ghế phía Bắc (-Y), 90 = ghế phía Tây (-X), -90 = ghế phía Đông (+X), ±45 = cánh chéo */
  huongQuay: number;
  kieuBan: 'quay' | 'lanh-dao' | 'rack' | 'ban-may';
  /** Mã ổ mạng LAN thực tế trên bản vẽ CAD (VD: T5.SW02.02, T3.SW02.11) */
  congLanCad: string;
  /** Mô tả góc vị trí cụ thể theo bản vẽ CAD */
  moTaGocCad: string;
}

export interface BanVePhongCad3D {
  rw: number;
  rd: number;
  trucCadPhong: string;
  huongHanhLang: string;
  loaiSan: 'gach-y-te' | 'go-lanh-dao' | 'vo-trung' | 'ky-thuat';
  /** Mã chìa khóa cửa thực tế trích từ lớp CHIA KHOA CUA* bản vẽ DWG */
  maChiaKhoaCad?: string;
  /** Mã tủ / nhánh điện cấp nguồn trích từ lớp E_Text Name Panel Electrical & E-BOXPHONG */
  maTuDienCad?: string;
  vachNoiBo: TuongPhongCad[];
  cuaSo: CuaSoPhongCad[];
  cuaRaVao: CuaRaVaoPhongCad[];
  /** Phần khuyết/lõi kết cấu góc phòng để khớp đúng hình dáng chữ L của mặt bằng tầng */
  khuLoiKetCau?: KhuLoiKetCauPhongCad[];
  noiThat: NoiThatPhongCad[];
  nhanKhu: NhanKhuTrongPhongCad[];
  /** Nhãn tên buồng/phòng vẽ trực tiếp trên mặt sàn (gồm cả phòng trống chưa có máy) */
  nhanBuongSan?: NhanKhuTrongPhongCad[];
  viTriMay: ViTriMayTheoCad[];
}

/**
 * Tạo khuôn chuẩn "Quầy Điều dưỡng trực cánh chéo 45° + Khối Phòng Trưởng khoa / Bác sĩ"
 * dùng chung cho các Khoa lâm sàng Khối Tháp Chữ V (Tầng 4, 5, 6, 7 — khớp 100% tang-4..6.webp).
 */
function taoKhuonQuayTrucThapChuV(opts: {
  tang: number;
  canh: 'trai' | 'phai';
  trucCad: string;
  coPhongTruongKhoa?: boolean;
  coGiuongBenh?: boolean;
  prefixLan: string;
  portsQuay: string[];
  portTruongKhoa?: string;
}): BanVePhongCad3D {
  const { canh, trucCad, coPhongTruongKhoa = false, coGiuongBenh = true, prefixLan, portsQuay, portTruongKhoa } = opts;
  const isLeft = canh === 'trai';

  // Mặt bằng 18m × 12m mô phỏng đúng ngã ba Hành lang chính (Bắc, Y=0..2.2) + Quầy Đ.D Trực chữ L / góc 45°
  // Chỉ dựng vách ngăn phòng riêng `P. TRƯỞNG KHOA` khi phòng thực tế có máy Trưởng khoa (`coPhongTruongKhoa = true`, VD: KUB).
  // Các phòng chỉ là Quầy Điều dưỡng trực (Nội, Ngoại, Tim mạch, Nhi, Sản, 3CK) giữ thông thoáng chuẩn bản vẽ tang-4..6.webp!
  const vachNoiBo: TuongPhongCad[] = [
    ...(coPhongTruongKhoa
      ? isLeft
        ? [
            { x1: 11.4, y1: 2.4, x2: 11.4, y2: 11.6, cao: 2.55, loai: 'vach' as const },
            { x1: 2.2, y1: 2.6, x2: 9.4, y2: 2.6, cao: 1.12, loai: 'quay' as const },
            { x1: 2.2, y1: 2.6, x2: 7.2, y2: 10.2, cao: 1.12, loai: 'quay' as const },
          ]
        : [
            { x1: 6.6, y1: 2.4, x2: 6.6, y2: 11.6, cao: 2.55, loai: 'vach' as const },
            { x1: 8.6, y1: 2.6, x2: 15.8, y2: 2.6, cao: 1.12, loai: 'quay' as const },
            { x1: 15.8, y1: 2.6, x2: 10.8, y2: 10.2, cao: 1.12, loai: 'quay' as const },
          ]
      : isLeft
        ? [
            // Không gian Quầy Đ.D Trực thông thoáng (không chia phòng giả phía sau!)
            { x1: 2.2, y1: 2.6, x2: 12.6, y2: 2.6, cao: 1.12, loai: 'quay' as const },
            { x1: 2.2, y1: 2.6, x2: 7.4, y2: 10.6, cao: 1.12, loai: 'quay' as const },
          ]
        : [
            { x1: 5.4, y1: 2.6, x2: 15.8, y2: 2.6, cao: 1.12, loai: 'quay' as const },
            { x1: 15.8, y1: 2.6, x2: 10.6, y2: 10.6, cao: 1.12, loai: 'quay' as const },
          ]),
  ];

  const noiThat: NoiThatPhongCad[] = [
    { loai: 'cay-xanh', cx: isLeft ? 1.1 : 16.9, cy: 1.2, w: 0.9, d: 0.9 },
    { loai: 'tu-thuoc', cx: isLeft ? (coPhongTruongKhoa ? 10.2 : 16.6) : coPhongTruongKhoa ? 7.8 : 1.4, cy: 5.4, w: 0.95, d: 3.2 },
  ];

  if (coGiuongBenh) {
    noiThat.push(
      { loai: 'giuong-benh', cx: isLeft ? 2.1 : 15.9, cy: 8.2, w: 2.1, d: 1.05, goc: isLeft ? 45 : -45 },
      { loai: 'giuong-benh', cx: isLeft ? 3.9 : 14.1, cy: 10.2, w: 2.1, d: 1.05, goc: isLeft ? 45 : -45 },
    );
  }
  if (coPhongTruongKhoa) {
    noiThat.push(
      { loai: 'tu-ho-so', cx: isLeft ? 17.0 : 1.0, cy: 4.5, w: 0.85, d: 2.6 },
      { loai: 'sofa', cx: isLeft ? 14.6 : 3.4, cy: 9.4, w: 2.6, d: 0.95 },
    );
  } else {
    noiThat.push({ loai: 'ban-lab', cx: isLeft ? 14.6 : 3.4, cy: 9.2, w: 3.0, d: 1.2 });
  }

  const nhanKhu: NhanKhuTrongPhongCad[] = isLeft
    ? coPhongTruongKhoa
      ? [
          { nhan: 'HÀNH LANG CHÍNH', x: 5.8, y: 1.1 },
          { nhan: 'QUẦY ĐIỀU DƯỠNG TRỰC', x: 6.6, y: 5.2 },
          { nhan: 'PHÒNG TRƯỞNG KHOA', x: 14.6, y: 3.1 },
        ]
      : [
          { nhan: 'HÀNH LANG CHÍNH', x: 7.4, y: 1.1 },
          { nhan: 'QUẦY ĐIỀU DƯỠNG TRỰC', x: 9.6, y: 5.6 },
        ]
    : coPhongTruongKhoa
      ? [
          { nhan: 'HÀNH LANG CHÍNH', x: 12.2, y: 1.1 },
          { nhan: 'QUẦY ĐIỀU DƯỠNG TRỰC', x: 11.4, y: 5.2 },
          { nhan: 'PHÒNG TRƯỞNG KHOA', x: 3.4, y: 3.1 },
        ]
      : [
          { nhan: 'HÀNH LANG CHÍNH', x: 10.6, y: 1.1 },
          { nhan: 'QUẦY ĐIỀU DƯỠNG TRỰC', x: 8.4, y: 5.6 },
        ];

  // Các vị trí đặt máy tại Quầy Điều dưỡng trực khớp chính xác T4/T5/T6.SW02.02..06 (trái) và .15..19 (phải)
  const viTriMay: ViTriMayTheoCad[] = [];

  if (coPhongTruongKhoa) {
    viTriMay.push({
      khopTen: ['trưởng khoa', 'trưởng phòng', 'bác sĩ', 'khám bác sĩ'],
      x: isLeft ? 14.4 : 3.6,
      y: 5.2,
      w: 2.2,
      d: 1.25,
      huongQuay: 180, // Ngồi phía Bắc nhìn ra khu tiếp khách phía Nam
      kieuBan: 'lanh-dao',
      congLanCad: portTruongKhoa ?? `${prefixLan}.09`,
      moTaGocCad: 'Phòng Trưởng khoa · Bàn làm việc',
    });
  }

  // Các vị trí dãy chính (ngồi quay ra hành lang chính = 0°)
  viTriMay.push(
    {
      khopTen: ['1', 'quầy 1'],
      x: isLeft ? 4.8 : 13.2,
      y: 3.55,
      w: 1.85,
      d: 1.0,
      huongQuay: 0,
      kieuBan: 'quay',
      congLanCad: portsQuay[0] ?? `${prefixLan}.02`,
      moTaGocCad: 'Quầy điều dưỡng trực · Vị trí\u00A01 (mặt\u00A0hành\u00A0lang)',
    },
    {
      khopTen: ['2', 'quầy 2'],
      x: isLeft ? 7.8 : 10.2,
      y: 3.55,
      w: 1.85,
      d: 1.0,
      huongQuay: 0,
      kieuBan: 'quay',
      congLanCad: portsQuay[1] ?? `${prefixLan}.03`,
      moTaGocCad: 'Quầy điều dưỡng trực · Vị trí\u00A02 (gần\u00A0thang\u00A0máy)',
    },
    // 3 vị trí dọc cạnh chéo hướng ra dãy buồng bệnh
    {
      khopTen: ['3', 'quầy 3'],
      x: isLeft ? 5.25 : 12.75,
      y: 5.55,
      w: 1.75,
      d: 0.96,
      huongQuay: isLeft ? -123 : 123,
      kieuBan: 'quay',
      congLanCad: portsQuay[2] ?? `${prefixLan}.04`,
      moTaGocCad: 'Quầy điều dưỡng trực · Vị trí\u00A03 (dãy\u00A0buồng\u00A0bệnh)',
    },
    {
      khopTen: ['4', 'quầy 4'],
      x: isLeft ? 6.65 : 11.35,
      y: 7.65,
      w: 1.75,
      d: 0.96,
      huongQuay: isLeft ? -123 : 123,
      kieuBan: 'quay',
      congLanCad: portsQuay[3] ?? `${prefixLan}.05`,
      moTaGocCad: 'Quầy điều dưỡng trực · Vị trí\u00A04 (góc\u00A0hành\u00A0lang)',
    },
    {
      khopTen: ['5', 'quầy 5'],
      x: isLeft ? 8.05 : 9.95,
      y: 9.75,
      w: 1.75,
      d: 0.96,
      huongQuay: isLeft ? -123 : 123,
      kieuBan: 'quay',
      congLanCad: portsQuay[4] ?? `${prefixLan}.06`,
      moTaGocCad: 'Quầy điều dưỡng trực · Vị trí\u00A05 (cuối\u00A0quầy)',
    },
    {
      khopTen: ['6', 'quầy 6', 'hành chính'],
      x: isLeft ? (coPhongTruongKhoa ? 14.3 : 10.8) : coPhongTruongKhoa ? 3.7 : 7.2,
      y: coPhongTruongKhoa ? 9.4 : 3.55,
      w: 1.85,
      d: 1.0,
      huongQuay: 0,
      kieuBan: 'quay',
      congLanCad: portsQuay[5] ?? `${prefixLan}.11`,
      moTaGocCad: 'Quầy điều dưỡng trực · Vị trí\u00A06 (mặt\u00A0hành\u00A0lang)',
    },
  );

  return {
    rw: 18,
    rd: 12,
    trucCadPhong: trucCad,
    huongHanhLang: 'Hành lang chính phía Bắc · Cánh chéo 45° phía Nam',
    loaiSan: 'gach-y-te',
    vachNoiBo,
    cuaSo: [{ canh: 'bac', tu: 2.5, den: 15.5 }],
    cuaRaVao: [{ canh: 'tay', viTri: 0.7, rong: 1.5 }],
    noiThat,
    nhanKhu,
    viTriMay,
  };
}

/** Khuôn chuẩn dãy Phòng Khám đối lưng (Khu Khám 1, Khu Khám 2, Khu Khám 3 — khớp tang-1.webp & tang-2.webp) */
function taoKhuonDayPhongKham(opts: {
  trucCad: string;
  soBuong: number;
  nhanBuong: string[];
  prefixLan: string;
  startPort: number;
  laVip?: boolean;
}): BanVePhongCad3D {
  const { trucCad, soBuong, nhanBuong, prefixLan, startPort, laVip = false } = opts;
  const cols = Math.min(5, Math.max(3, Math.ceil(soBuong / 2)));
  const rows = soBuong > cols ? 2 : 1;
  const rw = cols >= 5 ? 20 : 18;
  const rd = rows === 2 ? 13 : 11;
  const cellW = (rw - 1.2) / cols;

  const vachNoiBo: TuongPhongCad[] = [];
  const noiThat: NoiThatPhongCad[] = [];
  const nhanKhu: NhanKhuTrongPhongCad[] = [];
  const viTriMay: ViTriMayTheoCad[] = [];

  // Vách ngăn dọc hành lang giữa (khi có 2 dãy phòng khám đối diện)
  if (rows === 2) {
    vachNoiBo.push(
      { x1: 0.6, y1: 5.2, x2: rw - 0.6, y2: 5.2, cao: 2.35, loai: 'vach' },
      { x1: 0.6, y1: 7.8, x2: rw - 0.6, y2: 7.8, cao: 2.35, loai: 'vach' },
    );
    nhanKhu.push({ nhan: laVip ? 'SẢNH CHỜ KHÁM VIP' : 'HÀNH LANG CHỜ KHÁM BỆNH', x: rw * 0.5, y: 6.5 });
    noiThat.push(
      { loai: 'ghe-cho', cx: rw * 0.28, cy: 6.5, w: 3.4, d: 0.9 },
      { loai: 'ghe-cho', cx: rw * 0.72, cy: 6.5, w: 3.4, d: 0.9 },
    );
  } else {
    vachNoiBo.push({ x1: 0.6, y1: 6.4, x2: rw - 0.6, y2: 6.4, cao: 2.35, loai: 'vach' });
    nhanKhu.push({ nhan: laVip ? 'KHU CHỜ KHÁM VIP' : 'KHU CHỜ KHÁM BỆNH', x: rw * 0.5, y: 8.6 });
    noiThat.push(
      { loai: laVip ? 'sofa' : 'ghe-cho', cx: rw * 0.3, cy: 9.2, w: 3.4, d: 1.0 },
      { loai: laVip ? 'sofa' : 'ghe-cho', cx: rw * 0.7, cy: 9.2, w: 3.4, d: 1.0 },
    );
  }

  // Vách chia từng buồng khám + bàn bác sĩ đặt ĐỐI LƯNG sát vách chung đúng bản vẽ tang-1.webp / tang-2.webp!
  for (let c = 1; c < cols; c++) {
    const wx = 0.6 + c * cellW;
    if (rows === 2) {
      vachNoiBo.push(
        { x1: wx, y1: 0.2, x2: wx, y2: 5.2, cao: 2.4, loai: 'vach' },
        { x1: wx, y1: 7.8, x2: wx, y2: rd - 0.2, cao: 2.4, loai: 'vach' },
      );
    } else {
      vachNoiBo.push({ x1: wx, y1: 0.2, x2: wx, y2: 6.4, cao: 2.4, loai: 'vach' });
    }
  }

  for (let i = 0; i < soBuong; i++) {
    const r = rows === 2 ? Math.floor(i / cols) : 0;
    const c = i % cols;
    const x0 = 0.6 + c * cellW;
    const isEvenPair = c % 2 === 0;
    // Bàn bác sĩ đặt sát vách chia giữa 2 phòng kề nhau (đối lưng ổ mạng LAN đôi theo đúng bản vẽ CAD!)
    const deskX = isEvenPair ? x0 + cellW - 1.15 : x0 + 1.15;
    const bedX = isEvenPair ? x0 + 1.05 : x0 + cellW - 1.05;
    const deskY = rows === 2 ? (r === 0 ? 2.45 : 10.35) : 3.2;
    const bedY = rows === 2 ? (r === 0 ? 1.55 : 11.2) : 1.75;
    const tenBuong = nhanBuong[i] ?? `Phòng khám ${i + 1}`;
    const portNum = String(startPort + i).padStart(2, '0');

    nhanKhu.push({ nhan: tenBuong.toUpperCase(), x: x0 + cellW * 0.5, y: rows === 2 ? (r === 0 ? 4.4 : 8.5) : 5.55 });
    noiThat.push({ loai: 'giuong-benh', cx: bedX, cy: bedY, w: 1.55, d: 0.82 });

    viTriMay.push({
      khopTen: [tenBuong.toLowerCase()],
      x: deskX,
      y: deskY,
      w: 1.55,
      d: 0.95,
      // Đặt áp vách chung: phòng trái quay mặt sang Tây (ghế phía Tây, 90°), phòng phải quay mặt sang Đông (-90°)
      huongQuay: isEvenPair ? 90 : -90,
      kieuBan: laVip ? 'lanh-dao' : 'ban-may',
      congLanCad: `${prefixLan}.${portNum}`,
      moTaGocCad: `${tenBuong} · Bàn làm việc bác sĩ`,
    });
  }

  return {
    rw,
    rd,
    trucCadPhong: trucCad,
    huongHanhLang: rows === 2 ? 'Hành lang chờ ở giữa hai dãy buồng khám' : 'Cửa sổ mặt tiền phía Bắc · Khu chờ phía Nam',
    loaiSan: laVip ? 'go-lanh-dao' : 'gach-y-te',
    vachNoiBo,
    cuaSo: [
      { canh: 'bac', tu: 1.6, den: rw * 0.44 },
      { canh: 'bac', tu: rw * 0.56, den: rw - 1.6 },
    ],
    cuaRaVao: [{ canh: 'tay', viTri: rows === 2 ? 5.6 : 7.8, rong: 1.7 }],
    noiThat,
    nhanKhu,
    viTriMay,
  };
}

/** Khuôn chuẩn Văn phòng Hành chính đơn (1 phòng thông suốt — KHÔNG chia vách giả, khớp 100% t2-it-hc-bgd-vip.png!) */
function taoKhuonVanPhongHanhChinh(opts: {
  tenPhongNgan: string;
  trucCad: string;
  prefixLan: string;
  startPort: number;
  soMay: number;
}): BanVePhongCad3D {
  const { tenPhongNgan, trucCad, prefixLan, startPort, soMay } = opts;
  const rw = soMay >= 7 ? 18 : 16;
  const rd = 11.5;

  // Khối văn phòng hành chính trên bản vẽ CAD (P. Tài chính, KHTH, QTTB, TCHC, QLCL, ĐD...) đều là 1 phòng thông suốt
  const vachNoiBo: TuongPhongCad[] = [];

  const noiThat: NoiThatPhongCad[] = [
    { loai: 'cay-xanh', cx: 1.1, cy: 1.1, w: 0.85, d: 0.85 },
    { loai: 'tu-ho-so', cx: rw - 0.85, cy: 2.4, w: 0.85, d: 3.2 },
    { loai: 'tu-ho-so', cx: rw - 0.85, cy: 6.4, w: 0.85, d: 2.8 },
  ];

  const nhanKhu: NhanKhuTrongPhongCad[] = [
    { nhan: tenPhongNgan.toUpperCase(), x: rw * 0.5, y: 10.7 },
  ];

  // Trưởng/Phó phòng ngồi phía Bắc (gần cửa sổ) quay mặt ra phòng (180°); chuyên viên xếp cụm đấu lưng đối diện chuẩn CAD
  const slots: Array<{ khopTen?: string[]; x: number; y: number; huongQuay: number; kieuBan: ViTriMayTheoCad['kieuBan']; moTa: string }> = [
    { khopTen: ['trưởng phòng', 'trưởng khoa'], x: 4.0, y: 2.6, huongQuay: 180, kieuBan: 'lanh-dao', moTa: 'Bàn Trưởng phòng · Góc trong sát cửa sổ' },
    { khopTen: ['phó phòng'], x: soMay >= 5 ? 10.6 : 11.4, y: 2.6, huongQuay: 180, kieuBan: 'lanh-dao', moTa: 'Bàn Phó phòng · Góc trong sát cửa sổ' },
    { khopTen: ['hành chính 1', '1'], x: 4.0, y: 6.8, huongQuay: 180, kieuBan: 'ban-may', moTa: 'Dãy bàn nhân viên phía trên · Vị trí\u00A01' },
    { khopTen: ['hành chính 2', '2'], x: 7.4, y: 6.8, huongQuay: 180, kieuBan: 'ban-may', moTa: 'Dãy bàn nhân viên phía trên · Vị trí\u00A02' },
    { khopTen: ['hành chính 3', '3'], x: 10.8, y: 6.8, huongQuay: 180, kieuBan: 'ban-may', moTa: 'Dãy bàn nhân viên phía trên · Vị trí\u00A03' },
    { khopTen: ['hành chính 4', '4'], x: 4.0, y: 8.6, huongQuay: 0, kieuBan: 'ban-may', moTa: 'Dãy bàn nhân viên đối diện · Vị trí\u00A04' },
    { khopTen: ['hành chính 5', '5'], x: 7.4, y: 8.6, huongQuay: 0, kieuBan: 'ban-may', moTa: 'Dãy bàn nhân viên đối diện · Vị trí\u00A05' },
    { khopTen: ['hành chính 6', '6'], x: 10.8, y: 8.6, huongQuay: 0, kieuBan: 'ban-may', moTa: 'Dãy bàn nhân viên đối diện · Vị trí\u00A06' },
  ];

  const viTriMay: ViTriMayTheoCad[] = slots.map((s, idx) => ({
    khopTen: s.khopTen,
    x: s.x,
    y: s.y,
    w: s.kieuBan === 'lanh-dao' ? 2.2 : 1.85,
    d: s.kieuBan === 'lanh-dao' ? 1.2 : 1.05,
    huongQuay: s.huongQuay,
    kieuBan: s.kieuBan,
    congLanCad: `${prefixLan}.${String(startPort + idx).padStart(2, '0')}`,
    moTaGocCad: s.moTa,
  }));

  return {
    rw,
    rd,
    trucCadPhong: trucCad,
    huongHanhLang: 'Cửa sổ lấy sáng phía Bắc · Lối vào hành lang bên trái',
    loaiSan: 'gach-y-te',
    vachNoiBo,
    cuaSo: [
      { canh: 'bac', tu: 1.8, den: 5.6 },
      { canh: 'bac', tu: 7.6, den: rw - 2.2 },
    ],
    cuaRaVao: [{ canh: 'tay', viTri: 7.6, rong: 1.5 }],
    noiThat,
    nhanKhu,
    viTriMay,
  };
}

/** Mã chìa khóa cửa & tủ điện nguồn thực tế theo bản vẽ DWG chi tiết (Chìa khóa & Socket) */
const THONG_TIN_CHIA_KHOA_VA_DIEN_DWG: Record<string, { maChiaKhoaCad?: string; maTuDienCad?: string }> = {
  BQTTN: { maChiaKhoaCad: 'H-15' },
  KCC: { maChiaKhoaCad: 'T1-1..T1-99', maTuDienCad: 'LP-1F.2' },
  KKB: { maChiaKhoaCad: 'T1-104..T1-114', maTuDienCad: 'LP-1F' },
  CDHA: { maChiaKhoaCad: 'T1-8..T1-63', maTuDienCad: 'PM-1F (PM-1F.1..6)' },
  KNS: { maChiaKhoaCad: 'T1-24..T1-89', maTuDienCad: 'LP-1F.1' },
  QPT: { maChiaKhoaCad: 'T1-120..T1-124', maTuDienCad: 'LP-1F' },
  QDK: { maChiaKhoaCad: 'T1-126', maTuDienCad: 'LP-1F.1' },
  QTN: { maTuDienCad: 'LP-1F.1' },
  QTHU: { maTuDienCad: 'LP-1F.1' },
  QHD: { maTuDienCad: 'LP-1F' },
  KXN: { maChiaKhoaCad: 'T2-1..T2-58', maTuDienCad: 'LP-2F.3' },
  PDD: { maChiaKhoaCad: 'T2-13', maTuDienCad: 'LP-2F' },
  PCSKH: { maChiaKhoaCad: 'T2-14', maTuDienCad: 'LP-2F' },
  PKHDV: { maChiaKhoaCad: 'T2-16', maTuDienCad: 'LP-2F' },
  PQLCL: { maChiaKhoaCad: 'T2-17', maTuDienCad: 'LP-2F' },
  PTTR: { maChiaKhoaCad: 'T2-18', maTuDienCad: 'LP-2F' },
  PHCQT: { maChiaKhoaCad: 'T2-19, T2-20', maTuDienCad: 'LP-2F.1' },
  PQTTB: { maChiaKhoaCad: 'T2-36, T2-48', maTuDienCad: 'LP-2F.1' },
  PTCKT: { maChiaKhoaCad: 'T2-47, T2-49', maTuDienCad: 'LP-2F.1' },
  KRH: { maChiaKhoaCad: 'T2-61..T2-66, T2-109', maTuDienCad: 'LP-2F' },
  PTT: { maChiaKhoaCad: 'T2-67, T2-68', maTuDienCad: 'LP-2F' },
  PKHTH: { maChiaKhoaCad: 'T2-74', maTuDienCad: 'LP-2F.1' },
  PCNTT: { maChiaKhoaCad: 'T2-137, T2-69, T2-70', maTuDienCad: 'LP-2F' },
  PBGD: { maChiaKhoaCad: 'T2-75..80, T2-15, T2-50', maTuDienCad: 'LP-2F.1' },
  KK3: { maChiaKhoaCad: 'T2-83..T2-108', maTuDienCad: 'LP-2F.4' },
  KK2: { maChiaKhoaCad: 'T2-114..T2-132', maTuDienCad: 'LP-2F.2' },
  KDU: { maChiaKhoaCad: 'T3-20..T3-24', maTuDienCad: 'LP-3F' },
  KGM: { maChiaKhoaCad: 'T3-1..T3-136', maTuDienCad: 'LP-3F.2 · LP-3F.3 · UPS-3F' },
  KSN: { maChiaKhoaCad: 'T3-39..T3-71', maTuDienCad: 'LP-3F.1' },
  KTM: { maChiaKhoaCad: 'T4-1..T4-78', maTuDienCad: 'LP-4F.1' },
  KNT: { maChiaKhoaCad: 'T4-40..T4-105', maTuDienCad: 'LP-4F' },
  KUB: { maChiaKhoaCad: 'T5-4..T5-57', maTuDienCad: 'LP-5~6F.1' },
  KNK: { maChiaKhoaCad: 'T5-20..T5-84', maTuDienCad: 'LP-5~6F' },
  KMH: { maChiaKhoaCad: 'T6-4..T6-57', maTuDienCad: 'LP-5~6F.1' },
  KNH: { maChiaKhoaCad: 'T6-20..T6-84', maTuDienCad: 'LP-5~6F' },
  QTM: { maChiaKhoaCad: 'T7-4..T7-57', maTuDienCad: 'LP-5~6F.1' },
  DNTNT: { maChiaKhoaCad: 'T7-20..T7-84', maTuDienCad: 'LP-5~6F' },
  CTY: { maChiaKhoaCad: 'T8-24', maTuDienCad: 'LP-7F.1' },
  BTLCC: { maChiaKhoaCad: 'T8-35..T8-50', maTuDienCad: 'LP-7F' },
  KPH: { maChiaKhoaCad: 'T8-3..T8-34', maTuDienCad: 'LP-7F.1' },
  TDD: { maChiaKhoaCad: 'T9-8..T9-17', maTuDienCad: 'LP-8F' },
};

/**
 * TRẢ VỀ BẢN VẼ KỸ THUẬT PHÒNG CAD 3D CHÍNH XÁC CHO TỪNG KHOA & PHÒNG LÀM VIỆC
 * (Bao phủ 100% 43 đơn vị và ~60 phòng làm việc thực tế trong toàn bệnh viện).
 */
export function layBanVePhongCad3D(maKhoaPhong: string, tenPhong: string): BanVePhongCad3D {
  const banVe = taoBanVePhongCad3D(maKhoaPhong, tenPhong);
  const p = tenPhong.toLowerCase();
  const dwgMeta =
    maKhoaPhong === 'KK2' && p.includes('vip')
      ? { maChiaKhoaCad: 'T2-73, T2-135..T2-145', maTuDienCad: 'LP-2F.2' }
      : maKhoaPhong === 'PCNTT' && (p.includes('kiosk') || p.includes('bốc số') || p.includes('thông tin'))
        ? {
            maChiaKhoaCad: p.includes('thông tin') ? 'Sảnh chính T1 (Quầy HD)' : 'Sảnh chính T1',
            maTuDienCad: p.includes('thông tin') ? 'LP-1F' : 'LP-1F.2',
          }
        : maKhoaPhong === 'QTM' && (p.includes('tầng 1') || p.includes('tiếp nhận'))
          ? {
              maChiaKhoaCad: 'Sảnh chính T1 (Sát Thang 5)',
              maTuDienCad: 'LP-1F.2',
            }
          : THONG_TIN_CHIA_KHOA_VA_DIEN_DWG[maKhoaPhong];
  if (!dwgMeta) return banVe;
  return {
    ...banVe,
    maChiaKhoaCad: banVe.maChiaKhoaCad ?? dwgMeta.maChiaKhoaCad,
    maTuDienCad: banVe.maTuDienCad ?? dwgMeta.maTuDienCad,
  };
}

function taoBanVePhongCad3D(maKhoaPhong: string, tenPhong: string): BanVePhongCad3D {
  const p = tenPhong.toLowerCase();

  // ================= TẦNG HẦM (B) — BAN QUẢN TRỊ TÒA NHÀ (1 PHÒNG THÔNG SUỐT DUY NHẤT `P. THIẾT BỊ | BAN QUẢN LÝ TÒA NHÀ` — Khóa H-15) =================
  if (maKhoaPhong === 'BQTTN') {
    return {
      rw: 20,
      rd: 13,
      trucCadPhong: 'Trục 8–9 · E–D (Tầng Hầm · Bên trái P. Chiller · Ban QT Tòa nhà)',
      huongHanhLang: '1 phòng thông suốt duy nhất (không chia vách) · Màn hình Camera & BMS tường Bắc · Tủ Rack áp tường Đông',
      loaiSan: 'ky-thuat',
      vachNoiBo: [],
      cuaSo: [],
      cuaRaVao: [{ canh: 'bac', viTri: 1.6, rong: 1.8 }],
      noiThat: [
        { loai: 'man-hinh-tv', cx: 9.0, cy: 0.35, w: 3.8, d: 0.22 },
        { loai: 'man-hinh-tv', cx: 13.8, cy: 0.35, w: 3.8, d: 0.22 },
        { loai: 'tu-server', cx: 18.6, cy: 2.2, w: 1.35, d: 1.15 },
        { loai: 'tu-server', cx: 18.6, cy: 4.3, w: 1.35, d: 1.15 },
        { loai: 'tu-server', cx: 18.6, cy: 6.4, w: 1.35, d: 1.15 },
        { loai: 'tu-ho-so', cx: 18.8, cy: 9.6, w: 0.9, d: 3.4 },
      ],
      nhanKhu: [
        { nhan: 'P. THIẾT BỊ · BAN QT TÒA NHÀ (-3.150)', x: 9.2, y: 11.1 },
      ],
      viTriMay: [
        // Hàng Bắc: Trưởng phòng nhìn bao quát phòng (180°) + Phó phòng Camera & 2 trạm BMS quay thẳng tường màn hình Bắc (0°)
        { khopTen: ['trưởng phòng'], x: 3.4, y: 3.1, w: 2.2, d: 1.25, huongQuay: 180, kieuBan: 'lanh-dao', congLanCad: 'B1.SW02.01', moTaGocCad: 'Góc Tây-Bắc · Bàn Trưởng Ban Quản trị quay mặt bao quát phòng' },
        { khopTen: ['phó phòng', 'camera'], x: 8.6, y: 3.2, w: 2.2, d: 1.2, huongQuay: 0, kieuBan: 'rack', congLanCad: 'B1.SW02.02', moTaGocCad: 'Trước màn hình Camera tường Bắc · Trạm Phó phòng Giám sát' },
        { khopTen: ['hvac', 'tòa nhà 1'], x: 12.0, y: 3.2, w: 2.1, d: 1.2, huongQuay: 0, kieuBan: 'rack', congLanCad: 'B1.SW01.01', moTaGocCad: 'Trước màn hình BMS tường Bắc · Trạm điều khiển HVAC' },
        { khopTen: ['xlnt', 'tòa nhà 2'], x: 15.4, y: 3.2, w: 2.1, d: 1.2, huongQuay: 0, kieuBan: 'rack', congLanCad: 'B1.SW01.02', moTaGocCad: 'Trước màn hình BMS tường Bắc · Trạm điều khiển Xử lý nước thải' },
        // Cụm Hành chính giữa-Tây (5 bàn xếp cụm 3 đối diện 2 gọn gàng)
        { khopTen: ['hành chính 1'], x: 3.4, y: 7.1, w: 1.85, d: 1.05, huongQuay: 180, kieuBan: 'ban-may', congLanCad: 'B1.SW02.03', moTaGocCad: 'Cụm bàn kỹ thuật hành chính dãy trên · Vị trí 1' },
        { khopTen: ['hành chính 2'], x: 6.6, y: 7.1, w: 1.85, d: 1.05, huongQuay: 180, kieuBan: 'ban-may', congLanCad: 'B1.SW02.04', moTaGocCad: 'Cụm bàn kỹ thuật hành chính dãy trên · Vị trí 2' },
        { khopTen: ['hành chính 3'], x: 9.8, y: 7.1, w: 1.85, d: 1.05, huongQuay: 180, kieuBan: 'ban-may', congLanCad: 'B1.SW02.05', moTaGocCad: 'Cụm bàn kỹ thuật hành chính dãy trên · Vị trí 3' },
        { khopTen: ['hành chính 4'], x: 4.8, y: 9.3, w: 1.85, d: 1.05, huongQuay: 0, kieuBan: 'ban-may', congLanCad: 'B1.SW02.06', moTaGocCad: 'Cụm bàn kỹ thuật hành chính đối diện · Vị trí 4' },
        { khopTen: ['hành chính 5'], x: 8.2, y: 9.3, w: 1.85, d: 1.05, huongQuay: 0, kieuBan: 'ban-may', congLanCad: 'B1.SW02.07', moTaGocCad: 'Cụm bàn kỹ thuật hành chính đối diện · Vị trí 5' },
        // Cụm Kỹ thuật vận hành giữa-Đông (2 trạm hướng thẳng lên tường màn hình BMS)
        { khopTen: ['chuyển mẫu'], x: 13.8, y: 7.1, w: 2.2, d: 1.15, huongQuay: 0, kieuBan: 'rack', congLanCad: 'B1.SW01.03', moTaGocCad: 'Trạm vận chuyển mẫu bệnh phẩm khí nén · Dãy kỹ thuật Đông' },
        { khopTen: ['báo gọi'], x: 13.8, y: 9.3, w: 2.2, d: 1.15, huongQuay: 0, kieuBan: 'quay', congLanCad: 'B1.SW01.04', moTaGocCad: 'Trạm trực trung tâm Báo gọi y tá · Dãy kỹ thuật Đông' },
      ],
    };
  }

  // ================= TẦNG 1 — CẤP CỨU & HỒI SỨC TÍCH CỰC (ICU) =================
  if (maKhoaPhong === 'KCC') {
    if (p.includes('icu') || p.includes('hồi sức')) {
      return {
        rw: 18,
        rd: 12,
        trucCadPhong: 'Trục 1–4 · F–G (Tầng 1 · Khoa Hồi sức tích cực)',
        huongHanhLang: 'Dãy giường ICU sát tường Bắc · Bàn trực trung tâm quan sát toàn khu',
        loaiSan: 'vo-trung',
        vachNoiBo: [
          // Khu ICU 10 giường là 1 phòng lớn thông suốt (khớp 100% t1-capcuu-kham1.png!), chỉ có quầy giám sát trung tâm phía Nam
          { x1: 3.4, y1: 7.4, x2: 14.6, y2: 7.4, cao: 1.12, loai: 'quay' },
        ],
        cuaSo: [{ canh: 'bac', tu: 1.5, den: 16.5 }],
        cuaRaVao: [{ canh: 'tay', viTri: 8.4, rong: 1.8 }],
        noiThat: [
          { loai: 'giuong-benh', cx: 2.3, cy: 2.3, w: 1.35, d: 2.4 },
          { loai: 'giuong-benh', cx: 6.75, cy: 2.3, w: 1.35, d: 2.4 },
          { loai: 'giuong-benh', cx: 11.25, cy: 2.3, w: 1.35, d: 2.4 },
          { loai: 'giuong-benh', cx: 15.7, cy: 2.3, w: 1.35, d: 2.4 },
          { loai: 'tu-thuoc', cx: 16.8, cy: 9.4, w: 0.9, d: 2.8 },
        ],
        nhanKhu: [
          { nhan: 'KHU GIƯỜNG HỒI SỨC TÍCH CỰC (ICU)', x: 9.0, y: 5.2 },
          { nhan: 'TRẠM GIÁM SÁT TRUNG TÂM ICU', x: 9.0, y: 10.6 },
        ],
        viTriMay: [
          { khopTen: ['icu 1'], x: 5.2, y: 8.6, w: 2.2, d: 1.15, huongQuay: 0, kieuBan: 'quay', congLanCad: 'T1.SW02.20', moTaGocCad: 'Trạm trung tâm ICU · Vị trí 1 quan sát giường 1–2' },
          { khopTen: ['icu 2'], x: 9.0, y: 8.6, w: 2.2, d: 1.15, huongQuay: 0, kieuBan: 'quay', congLanCad: 'T1.SW02.21', moTaGocCad: 'Trạm trung tâm ICU · Vị trí 2 trung tâm monitor' },
          { khopTen: ['icu 3'], x: 12.8, y: 8.6, w: 2.2, d: 1.15, huongQuay: 0, kieuBan: 'quay', congLanCad: 'T1.SW02.22', moTaGocCad: 'Trạm trung tâm ICU · Vị trí 3 quan sát giường 3–4' },
        ],
      };
    }
    // Tiếp nhận & Phân loại Cấp cứu (t1-capcuu-kham1.png: T1.SW02.12..19)
    return {
      rw: 18,
      rd: 12.5,
      trucCadPhong: 'Trục 1–4 · C–F (Tầng 1 · Khoa Cấp cứu)',
      huongHanhLang: 'Cổng xe Cấp cứu bên Tây · Phòng Cấp cứu 15 giường phía Đông',
      loaiSan: 'gach-y-te',
      vachNoiBo: [
        // Quầy tiếp nhận cấp cứu dọc cổng Tây (T1.SW02.12..14)
        { x1: 4.6, y1: 6.2, x2: 4.6, y2: 11.4, cao: 1.12, loai: 'quay' },
        // Vách ngăn P. Trực cấp cứu phía Bắc (T1.SW02.15..19)
        { x1: 10.4, y1: 0.4, x2: 10.4, y2: 6.2, cao: 2.35, loai: 'kinh' },
      ],
      cuaSo: [{ canh: 'tay', tu: 1.4, den: 5.2 }],
      cuaRaVao: [{ canh: 'tay', viTri: 7.6, rong: 2.2 }],
      noiThat: [
        { loai: 'giuong-benh', cx: 13.4, cy: 2.2, w: 2.2, d: 1.05 },
        { loai: 'giuong-benh', cx: 13.4, cy: 4.5, w: 2.2, d: 1.05 },
        { loai: 'giuong-benh', cx: 13.4, cy: 7.4, w: 2.2, d: 1.05 },
        { loai: 'giuong-benh', cx: 13.4, cy: 9.8, w: 2.2, d: 1.05 },
        { loai: 'tu-thuoc', cx: 16.8, cy: 6.0, w: 0.9, d: 3.6 },
      ],
      nhanKhu: [
        { nhan: 'SẢNH TIẾP NHẬN CẤP CỨU', x: 2.3, y: 11.4 },
        { nhan: 'PHÒNG TRỰC CẤP CỨU', x: 6.2, y: 1.1 },
        { nhan: 'P. CẤP CỨU (15 GIƯỜNG)', x: 13.6, y: 11.6 },
      ],
      viTriMay: [
        { khopTen: ['tiếp nhận'], x: 5.8, y: 8.8, w: 2.2, d: 1.15, huongQuay: -90, kieuBan: 'quay', congLanCad: 'T1.SW02.13', moTaGocCad: 'Quầy Tiếp nhận Cấp cứu · Hướng mặt ra Cổng xe cứu thương (Tây)' },
        { khopTen: ['cấp cứu 1'], x: 3.4, y: 2.6, w: 1.85, d: 1.05, huongQuay: -90, kieuBan: 'quay', congLanCad: 'T1.SW02.17', moTaGocCad: 'Phòng Trực Cấp cứu · Tường Tây vị trí 1' },
        { khopTen: ['cấp cứu 2'], x: 3.4, y: 4.8, w: 1.85, d: 1.05, huongQuay: -90, kieuBan: 'quay', congLanCad: 'T1.SW02.16', moTaGocCad: 'Phòng Trực Cấp cứu · Tường Tây vị trí 2' },
        { khopTen: ['cấp cứu 3'], x: 8.4, y: 2.6, w: 1.85, d: 1.05, huongQuay: 90, kieuBan: 'quay', congLanCad: 'T1.SW02.19', moTaGocCad: 'Phòng Trực Cấp cứu · Tường kính Đông quan sát giường bệnh (1)' },
        { khopTen: ['cấp cứu 4'], x: 8.4, y: 4.8, w: 1.85, d: 1.05, huongQuay: 90, kieuBan: 'quay', congLanCad: 'T1.SW02.18', moTaGocCad: 'Phòng Trực Cấp cứu · Tường kính Đông quan sát giường bệnh (2)' },
      ],
    };
  }

  // ================= TẦNG 1 — KHOA KHÁM BỆNH KHU 1 =================
  if (maKhoaPhong === 'KKB') {
    if (p.includes('niệu') && !p.includes('phòng khám')) {
      return {
        rw: 14,
        rd: 10,
        trucCadPhong: 'Trục 2–4 · B–C (Tầng 1 · Khu Khám 1)',
        huongHanhLang: 'Phòng Niệu dòng đồ & khu hỗ trợ Khu Khám 1',
        loaiSan: 'gach-y-te',
        vachNoiBo: [],
        cuaSo: [{ canh: 'bac', tu: 2.0, den: 12.0 }],
        cuaRaVao: [{ canh: 'tay', viTri: 6.8, rong: 1.5 }],
        noiThat: [
          { loai: 'giuong-benh', cx: 10.6, cy: 2.6, w: 2.1, d: 1.0 },
          { loai: 'tu-thuoc', cx: 12.6, cy: 6.4, w: 0.85, d: 2.2 },
        ],
        nhanKhu: [],
        nhanBuongSan: [{ nhan: 'Phòng Niệu dòng đồ', x: 7.0, y: 7.8 }],
        viTriMay: [
          {
            khopTen: ['niệu'],
            x: 5.4,
            y: 3.4,
            w: 1.9,
            d: 1.05,
            huongQuay: 0,
            kieuBan: 'ban-may',
            congLanCad: 'T1.SW02.08',
            moTaGocCad: 'Phòng Niệu dòng đồ · Khu Khám 1',
          },
        ],
      };
    }

    return {
      rw: 24.0,
      rd: 12.6,
      trucCadPhong: 'Trục 1–5 · A–B (Tầng 1 · Khu Khám 1 · P. Sinh hiệu & P. Khám 1–8)',
      huongHanhLang: 'Dãy trái: P. đo sinh hiệu → P. 1 → P. 2, 3 (trống) → P. 4 → P. 5 (cuối) · Đối diện ngang P. sinh hiệu: P. 8 → P. 7 → P. 6',
      loaiSan: 'gach-y-te',
      vachNoiBo: [
        // Dãy trái (Bắc, Y = 0.2..4.8): P. đo sinh hiệu | P. 1 | P. 2 (trống) | P. 3 (trống) | P. 4 | P. 5 (cuối)
        { x1: 4.0, y1: 0.2, x2: 4.0, y2: 4.8, cao: 1.65, loai: 'vach' },
        { x1: 8.0, y1: 0.2, x2: 8.0, y2: 4.8, cao: 1.65, loai: 'vach' },
        { x1: 12.0, y1: 0.2, x2: 12.0, y2: 4.8, cao: 1.65, loai: 'vach' },
        { x1: 16.0, y1: 0.2, x2: 16.0, y2: 4.8, cao: 1.65, loai: 'vach' },
        { x1: 20.0, y1: 0.2, x2: 20.0, y2: 4.8, cao: 1.65, loai: 'vach' },
        // Mặt hành lang Dãy trái (khe cửa 1.0m vào từng phòng)
        { x1: 0.2, y1: 4.8, x2: 2.6, y2: 4.8, cao: 1.65, loai: 'vach' },
        { x1: 3.6, y1: 4.8, x2: 6.6, y2: 4.8, cao: 1.65, loai: 'vach' },
        { x1: 7.6, y1: 4.8, x2: 10.6, y2: 4.8, cao: 1.65, loai: 'vach' },
        { x1: 11.6, y1: 4.8, x2: 14.6, y2: 4.8, cao: 1.65, loai: 'vach' },
        { x1: 15.6, y1: 4.8, x2: 18.6, y2: 4.8, cao: 1.65, loai: 'vach' },
        { x1: 19.6, y1: 4.8, x2: 22.4, y2: 4.8, cao: 1.65, loai: 'vach' },
        { x1: 23.4, y1: 4.8, x2: 23.8, y2: 4.8, cao: 1.65, loai: 'vach' },

        // Dãy đối diện (Nam, Y = 7.8..12.4, bắt đầu ngang P. đo sinh hiệu): Phòng 8 | Phòng 7 | Phòng 6
        { x1: 4.0, y1: 7.8, x2: 4.0, y2: 12.4, cao: 1.65, loai: 'vach' },
        { x1: 8.0, y1: 7.8, x2: 8.0, y2: 12.4, cao: 1.65, loai: 'vach' },
        { x1: 12.0, y1: 7.8, x2: 12.0, y2: 12.4, cao: 1.65, loai: 'vach' },
        // Mặt hành lang Dãy đối diện (khe cửa 1.0m vào Phòng 8, 7, 6)
        { x1: 0.2, y1: 7.8, x2: 2.6, y2: 7.8, cao: 1.65, loai: 'vach' },
        { x1: 3.6, y1: 7.8, x2: 6.6, y2: 7.8, cao: 1.65, loai: 'vach' },
        { x1: 7.6, y1: 7.8, x2: 10.6, y2: 7.8, cao: 1.65, loai: 'vach' },
        { x1: 11.6, y1: 7.8, x2: 12.0, y2: 7.8, cao: 1.65, loai: 'vach' },
      ],
      cuaSo: [
        { canh: 'bac', tu: 1.0, den: 11.2 },
        { canh: 'bac', tu: 12.8, den: 23.0 },
      ],
      cuaRaVao: [{ canh: 'tay', viTri: 5.5, rong: 1.6 }],
      noiThat: [
        // Nội thất Dãy trái (P. sinh hiệu + giường khám P. 1..5)
        { loai: 'tu-thuoc', cx: 3.35, cy: 1.35, w: 0.72, d: 1.55 },
        { loai: 'giuong-benh', cx: 6.85, cy: 1.25, w: 1.5, d: 0.76 },
        { loai: 'giuong-benh', cx: 10.4, cy: 1.25, w: 1.6, d: 0.78 },
        { loai: 'giuong-benh', cx: 14.4, cy: 1.25, w: 1.6, d: 0.78 },
        { loai: 'giuong-benh', cx: 18.85, cy: 1.25, w: 1.5, d: 0.76 },
        { loai: 'giuong-benh', cx: 22.85, cy: 1.25, w: 1.5, d: 0.76 },
        // Nội thất Dãy đối diện (Phòng 8, 7, 6)
        { loai: 'giuong-benh', cx: 2.95, cy: 11.15, w: 1.5, d: 0.76 },
        { loai: 'giuong-benh', cx: 6.95, cy: 11.15, w: 1.5, d: 0.76 },
        { loai: 'giuong-benh', cx: 10.95, cy: 11.15, w: 1.5, d: 0.76 },
        // Khu ghế chờ khám thoáng rộng ở hành lang & sảnh cuối dãy
        { loai: 'ghe-cho', cx: 15.6, cy: 9.6, w: 3.4, d: 0.85 },
        { loai: 'ghe-cho', cx: 20.2, cy: 9.6, w: 3.4, d: 0.85 },
        { loai: 'cay-xanh', cx: 22.8, cy: 11.4, w: 0.9, d: 0.9 },
      ],
      nhanKhu: [],
      nhanBuongSan: [
        // Dãy trái (6 phòng)
        { nhan: 'P. đo sinh hiệu', x: 2.0, y: 4.15 },
        { nhan: 'Phòng 1', x: 6.0, y: 4.15 },
        { nhan: 'Phòng 2', x: 10.0, y: 2.95, laPhongTrong: true },
        { nhan: 'Phòng 3', x: 14.0, y: 2.95, laPhongTrong: true },
        { nhan: 'Phòng 4', x: 18.0, y: 4.15 },
        { nhan: 'Phòng 5', x: 22.0, y: 4.15 },
        // Dãy đối diện ngang P. đo sinh hiệu (Phòng 8, 7, 6)
        { nhan: 'Phòng 8', x: 2.0, y: 8.6 },
        { nhan: 'Phòng 7', x: 6.0, y: 8.6 },
        { nhan: 'Phòng 6', x: 10.0, y: 8.6 },
      ],
      viTriMay: [
        // Dãy trái: P. đo sinh hiệu (1), Phòng 1 (1), [Phòng 2 & 3 trống], Phòng 4 (1), Phòng 5 cuối (1)
        {
          khopTen: ['sinh hiệu'],
          nhanHienThi: 'Phòng đo sinh hiệu',
          x: 1.55,
          y: 2.2,
          w: 1.55,
          d: 0.88,
          huongQuay: 0,
          kieuBan: 'quay',
          congLanCad: 'T1.SW02.07',
          moTaGocCad: 'Phòng đo sinh hiệu · Đầu dãy trái Khu Khám 1 (1 máy)',
        },
        {
          khopTen: ['phòng 1'],
          x: 5.3,
          y: 2.25,
          w: 1.42,
          d: 0.86,
          huongQuay: 0,
          kieuBan: 'ban-may',
          congLanCad: 'T1.SW02.01',
          moTaGocCad: 'Phòng 1 · Dãy trái Khu Khám 1 (1 máy)',
        },
        {
          khopTen: ['phòng 4'],
          x: 17.3,
          y: 2.25,
          w: 1.42,
          d: 0.86,
          huongQuay: 0,
          kieuBan: 'ban-may',
          congLanCad: 'T1.SW02.02',
          moTaGocCad: 'Phòng 4 · Dãy trái Khu Khám 1 (1 máy)',
        },
        {
          khopTen: ['phòng 5'],
          x: 21.3,
          y: 2.25,
          w: 1.42,
          d: 0.86,
          huongQuay: 0,
          kieuBan: 'ban-may',
          congLanCad: 'T1.SW02.03',
          moTaGocCad: 'Phòng 5 · Phòng cuối dãy trái Khu Khám 1 (1 máy)',
        },
        // Dãy đối diện ngang Phòng đo sinh hiệu: Phòng 8 (1), Phòng 7 (1), Phòng 6 (1)
        {
          khopTen: ['phòng 8'],
          x: 1.35,
          y: 10.35,
          w: 1.42,
          d: 0.86,
          huongQuay: 0,
          kieuBan: 'ban-may',
          congLanCad: 'T1.SW02.06',
          moTaGocCad: 'Phòng 8 · Ngang đối diện Phòng đo sinh hiệu (1 máy)',
        },
        {
          khopTen: ['phòng 7'],
          x: 5.35,
          y: 10.35,
          w: 1.42,
          d: 0.86,
          huongQuay: 0,
          kieuBan: 'ban-may',
          congLanCad: 'T1.SW02.05',
          moTaGocCad: 'Phòng 7 · Dãy đối diện Khu Khám 1 (1 máy)',
        },
        {
          khopTen: ['phòng 6'],
          x: 9.35,
          y: 10.35,
          w: 1.42,
          d: 0.86,
          huongQuay: 0,
          kieuBan: 'ban-may',
          congLanCad: 'T1.SW02.04',
          moTaGocCad: 'Phòng 6 · Dãy đối diện Khu Khám 1 (1 máy)',
        },
      ],
    };
  }

  // ================= TẦNG 1 — CHẨN ĐOÁN HÌNH ẢNH (MRI, CT, X-QUANG, SIÊU ÂM) =================
  if (maKhoaPhong === 'CDHA') {
    if (p.includes('hành chính')) {
      return taoKhuonVanPhongHanhChinh({
        tenPhongNgan: 'Phòng Hành chính CĐHA',
        trucCad: 'Trục 8–9 · F–G (Tầng 1)',
        prefixLan: 'T1.SW02',
        startPort: 28,
        soMay: 2,
      });
    }
    return {
      rw: 20,
      rd: 13,
      trucCadPhong: 'Trục 5–9 · D–G (Tầng 1 · Khoa CĐHA)',
      huongHanhLang: 'Buồng chụp MRI/CT/X-Quang phía Bắc · Quầy tiếp nhận & trả KQ phía Nam',
      loaiSan: 'gach-y-te',
      vachNoiBo: [
        // 3 buồng chụp MRI, CT/X-Quang có vách kính chì quan sát (t1-cdha-duoc-sanh.png)
        { x1: 6.6, y1: 0.2, x2: 6.6, y2: 6.4, cao: 2.6, loai: 'vach' },
        { x1: 13.2, y1: 0.2, x2: 13.2, y2: 6.4, cao: 2.6, loai: 'vach' },
        { x1: 0.4, y1: 6.4, x2: 19.6, y2: 6.4, cao: 2.4, loai: 'kinh' },
        // Quầy tiếp nhận siêu âm phía Nam (T1.SW02.39..42)
        { x1: 2.6, y1: 9.6, x2: 9.6, y2: 9.6, cao: 1.12, loai: 'quay' },
      ],
      cuaSo: [{ canh: 'bac', tu: 2.0, den: 18.0 }],
      cuaRaVao: [{ canh: 'tay', viTri: 7.6, rong: 1.8 }],
      noiThat: [
        { loai: 'may-cdha', cx: 3.3, cy: 2.8, w: 3.4, d: 2.2 },
        { loai: 'may-cdha', cx: 9.9, cy: 2.8, w: 3.4, d: 2.2 },
        { loai: 'giuong-benh', cx: 16.4, cy: 2.6, w: 2.1, d: 1.05 },
        { loai: 'giuong-benh', cx: 16.4, cy: 4.8, w: 2.1, d: 1.05 },
        { loai: 'ghe-cho', cx: 14.2, cy: 11.4, w: 4.6, d: 1.0 },
      ],
      nhanKhu: [
        { nhan: 'P. CHỤP MRI & ĐỌC PHIM', x: 3.3, y: 5.5 },
        { nhan: 'P. CT SCAN & X-QUANG', x: 9.9, y: 5.5 },
        { nhan: 'P. SIÊU ÂM 1 & 2', x: 16.4, y: 5.5 },
        { nhan: 'QUẦY TIẾP NHẬN · TRẢ KQ', x: 6.1, y: 11.8 },
      ],
      viTriMay: [
        { khopTen: ['tiếp nhận'], x: 6.0, y: 10.6, w: 2.3, d: 1.15, huongQuay: 0, kieuBan: 'quay', congLanCad: 'T1.SW02.39', moTaGocCad: 'Quầy tiếp nhận & trả kết quả CĐHA · Quay mặt ra khu chờ phía Bắc (Trục 6–7)' },
        { khopTen: ['efilm 1'], x: 3.0, y: 7.7, w: 1.9, d: 1.05, huongQuay: 0, kieuBan: 'ban-may', congLanCad: 'T1.SW02.24', moTaGocCad: 'Bàn đọc phim eFilm 1 · Hướng Bắc nhìn xuyên kính chì vào phòng MRI' },
        { khopTen: ['efilm 2'], x: 6.2, y: 7.7, w: 1.9, d: 1.05, huongQuay: 0, kieuBan: 'ban-may', congLanCad: 'T1.SW02.25', moTaGocCad: 'Bàn đọc phim eFilm 2 · Hướng Bắc sát kính chì khu Chẩn đoán' },
        { khopTen: ['x-quang', 'ct'], x: 10.2, y: 7.7, w: 2.1, d: 1.1, huongQuay: 0, kieuBan: 'rack', congLanCad: 'T1.SW02.30', moTaGocCad: 'Bàn điều khiển CT Scan & X-Quang · Hướng Bắc nhìn xuyên kính chì vào phòng chụp' },
        { khopTen: ['siêu âm 1'], x: 14.4, y: 8.2, w: 1.85, d: 1.05, huongQuay: -90, kieuBan: 'ban-may', congLanCad: 'T1.SW02.31', moTaGocCad: 'Phòng Siêu âm 1 · Bàn bác sĩ cạnh giường siêu âm' },
        { khopTen: ['siêu âm 2'], x: 17.6, y: 8.2, w: 1.85, d: 1.05, huongQuay: 90, kieuBan: 'ban-may', congLanCad: 'T1.SW02.32', moTaGocCad: 'Phòng Siêu âm 2 · Bàn bác sĩ đối xứng vách ngăn' },
      ],
    };
  }

  // ================= TẦNG 1 — THĂM DÒ CHỨC NĂNG & NỘI SOI =================
  if (maKhoaPhong === 'KNS') {
    if (p.includes('43') || p.includes('44')) {
      return taoKhuonDayPhongKham({
        trucCad: 'Trục 11–13 · D–E (Tầng 1 · Siêu âm / TDCN)',
        soBuong: 4,
        nhanBuong: ['Phòng 43', 'Phòng 44', 'Phòng 45', 'Phòng 46'],
        prefixLan: 'T1.SW03',
        startPort: 29,
      });
    }
    if (p.includes('điện tim') || p.includes('điện cơ')) {
      return {
        rw: 16,
        rd: 11,
        trucCadPhong: 'Trục 13–15 · D–E (Tầng 1 · Điện tim & Điện cơ)',
        huongHanhLang: 'Hai buồng đo chuyên khoa chia vách · Cửa mở ra hành lang Bắc',
        loaiSan: 'gach-y-te',
        vachNoiBo: [{ x1: 8.0, y1: 0.2, x2: 8.0, y2: 9.0, cao: 2.45, loai: 'vach' }],
        cuaSo: [{ canh: 'bac', tu: 2.0, den: 14.0 }],
        cuaRaVao: [{ canh: 'tay', viTri: 8.4, rong: 1.6 }],
        noiThat: [
          { loai: 'giuong-benh', cx: 3.0, cy: 2.8, w: 2.1, d: 1.05 },
          { loai: 'giuong-benh', cx: 13.0, cy: 2.8, w: 2.1, d: 1.05 },
        ],
        nhanKhu: [
          { nhan: 'PHÒNG ĐIỆN TIM (ECG)', x: 4.0, y: 9.6 },
          { nhan: 'PHÒNG ĐIỆN CƠ / ĐIỆN NÃO', x: 12.0, y: 9.6 },
        ],
        viTriMay: [
          { khopTen: ['điện tim'], x: 6.4, y: 4.8, w: 1.9, d: 1.05, huongQuay: 90, kieuBan: 'ban-may', congLanCad: 'T1.SW03.35', moTaGocCad: 'Phòng Điện tim · Bàn máy đo áp vách ngăn giữa (T1.SW03.35)' },
          { khopTen: ['điện cơ'], x: 9.6, y: 4.8, w: 1.9, d: 1.05, huongQuay: -90, kieuBan: 'ban-may', congLanCad: 'T1.SW03.36', moTaGocCad: 'Phòng Điện cơ · Bàn máy đo đối lưng vách ngăn giữa (T1.SW03.36)' },
        ],
      };
    }
    // Khu Nội soi (Quầy, Hành chính & 2 Phòng Nội soi) — khớp t1-cdha-duoc-sanh.png (T1.SW02.35..38)
    return {
      rw: 18,
      rd: 12,
      trucCadPhong: 'Trục 11–14 · E–G (Tầng 1 · Khu Nội soi)',
      huongHanhLang: 'Quầy tiếp nhận & Hành chính bên Tây · 2 Phòng Nội soi & Hồi tỉnh phía Đông',
      loaiSan: 'vo-trung',
      vachNoiBo: [
        { x1: 7.2, y1: 0.2, x2: 7.2, y2: 11.4, cao: 2.45, loai: 'vach' },
        { x1: 7.2, y1: 6.0, x2: 17.6, y2: 6.0, cao: 2.45, loai: 'vach' },
        { x1: 1.2, y1: 7.4, x2: 6.4, y2: 7.4, cao: 1.12, loai: 'quay' },
      ],
      cuaSo: [{ canh: 'bac', tu: 2.0, den: 16.0 }],
      cuaRaVao: [{ canh: 'tay', viTri: 9.0, rong: 1.7 }],
      noiThat: [
        { loai: 'giuong-benh', cx: 14.5, cy: 2.4, w: 2.2, d: 1.05 },
        { loai: 'giuong-benh', cx: 14.5, cy: 8.6, w: 2.2, d: 1.05 },
        { loai: 'tu-thuoc', cx: 16.8, cy: 4.2, w: 0.9, d: 2.2 },
      ],
      nhanKhu: [
        { nhan: 'TIẾP NHẬN & HC NỘI SOI', x: 3.6, y: 10.6 },
        { nhan: 'PHÒNG NỘI SOI 1', x: 12.6, y: 4.8 },
        { nhan: 'PHÒNG NỘI SOI 2', x: 12.6, y: 10.8 },
      ],
      viTriMay: [
        { khopTen: ['quầy', 'tiếp nhận'], x: 3.8, y: 6.3, w: 2.2, d: 1.1, huongQuay: 180, kieuBan: 'quay', congLanCad: 'T1.SW02.35', moTaGocCad: 'Quầy Tiếp nhận Nội soi · Ngồi trong quầy quay mặt ra lối vào phía Nam' },
        { khopTen: ['hành chính'], x: 3.8, y: 2.8, w: 2.0, d: 1.1, huongQuay: 180, kieuBan: 'ban-may', congLanCad: 'T1.SW02.36', moTaGocCad: 'Phòng Hành chính Nội soi · Sát cửa sổ Bắc quay mặt vào phòng' },
        { khopTen: ['nội soi 1'], x: 9.8, y: 3.0, w: 1.9, d: 1.05, huongQuay: -90, kieuBan: 'ban-may', congLanCad: 'T1.SW02.37', moTaGocCad: 'Phòng Nội soi 1 · Bàn kết quả áp vách ngăn Tây' },
        { khopTen: ['nội soi 2'], x: 9.8, y: 8.8, w: 1.9, d: 1.05, huongQuay: -90, kieuBan: 'ban-may', congLanCad: 'T1.SW02.38', moTaGocCad: 'Phòng Nội soi 2 · Bàn kết quả áp vách ngăn Tây' },
      ],
    };
  }

  // ================= TẦNG 1 — NHÀ THUỐC / QUẦY PHÁT THUỐC (DỌC BẮC-NAM HƯỚNG ĐÔNG!) =================
  if (maKhoaPhong === 'QPT') {
    return {
      rw: 16,
      rd: 12.5,
      trucCadPhong: 'Trục 7–9 · B–D (Tầng 1 · Nhà thuốc)',
      huongHanhLang: 'Kho tủ thuốc bên Tây · Dãy quầy phát thuốc chạy dọc Bắc–Nam quay mặt sang Đông',
      loaiSan: 'gach-y-te',
      vachNoiBo: [
        // Quầy phát thuốc DỌC Bắc-Nam đúng 100% t1-cdha-duoc-sanh.png (T1.SW02.44..T1.SW03.08)!
        { x1: 10.5, y1: 1.0, x2: 10.5, y2: 11.4, cao: 1.15, loai: 'quay' },
      ],
      cuaSo: [],
      cuaRaVao: [{ canh: 'bac', viTri: 1.8, rong: 1.5 }],
      noiThat: [
        // 3 dãy kệ kho thuốc song song phía sau nhân viên dược sĩ
        { loai: 'tu-thuoc', cx: 2.0, cy: 3.4, w: 1.2, d: 4.4 },
        { loai: 'tu-thuoc', cx: 2.0, cy: 9.0, w: 1.2, d: 4.2 },
        { loai: 'tu-thuoc', cx: 5.2, cy: 3.4, w: 1.1, d: 4.2 },
        { loai: 'tu-thuoc', cx: 5.2, cy: 9.0, w: 1.1, d: 4.0 },
        // Ghế chờ lấy thuốc bên phía Đông (Sảnh chính)
        { loai: 'ghe-cho', cx: 13.8, cy: 3.8, w: 1.2, d: 3.8 },
        { loai: 'ghe-cho', cx: 13.8, cy: 8.8, w: 1.2, d: 3.8 },
      ],
      nhanKhu: [
        { nhan: 'KHO KỆ THUỐC', x: 3.6, y: 11.7 },
        { nhan: 'QUẦY PHÁT THUỐC (HƯỚNG ĐÔNG)', x: 8.6, y: 0.7 },
        { nhan: 'KHU CHỜ LẤY THUỐC', x: 13.8, y: 11.7 },
      ],
      viTriMay: [
        { khopTen: ['1-1', 'dược tầng 1-1'], x: 9.2, y: 2.9, w: 2.1, d: 1.15, huongQuay: 90, kieuBan: 'quay', congLanCad: 'T1.SW02.45', moTaGocCad: 'Quầy Phát thuốc cửa 1 (phía Bắc) · Quay mặt ra sảnh chờ Đông' },
        { khopTen: ['1-2', 'dược tầng 1-2'], x: 9.2, y: 6.2, w: 2.1, d: 1.15, huongQuay: 90, kieuBan: 'quay', congLanCad: 'T1.SW03.02', moTaGocCad: 'Quầy Phát thuốc cửa 2 (giữa) · Quay mặt ra sảnh chờ Đông' },
        { khopTen: ['bhyt', 'thu dược'], x: 9.2, y: 9.5, w: 2.1, d: 1.15, huongQuay: 90, kieuBan: 'quay', congLanCad: 'T1.SW03.06', moTaGocCad: 'Quầy Thu Dược - BHYT (phía Nam) · Quay mặt ra sảnh chờ Đông' },
      ],
    };
  }

  // ================= TẦNG 1 — SẢNH TIẾP NHẬN: ĐĂNG KÝ / TIẾP NHẬP / THU TIỀN / HƯỚNG DẪN =================
  if (maKhoaPhong === 'QHD') {
    return {
      rw: 16,
      rd: 11,
      trucCadPhong: 'Trục 10–11 · B–C (Tầng 1 · Trung tâm Sảnh chính)',
      huongHanhLang: 'Quầy đảo đón tiếp đối diện Lối vào chính phía Nam',
      loaiSan: 'gach-y-te',
      vachNoiBo: [{ x1: 3.6, y1: 6.4, x2: 12.4, y2: 6.4, cao: 1.12, loai: 'quay' }],
      cuaSo: [],
      cuaRaVao: [],
      noiThat: [
        { loai: 'cay-xanh', cx: 1.8, cy: 2.0, w: 1.1, d: 1.1 },
        { loai: 'cay-xanh', cx: 14.2, cy: 2.0, w: 1.1, d: 1.1 },
        { loai: 'ghe-cho', cx: 4.5, cy: 9.4, w: 3.6, d: 0.95 },
        { loai: 'ghe-cho', cx: 11.5, cy: 9.4, w: 3.6, d: 0.95 },
      ],
      nhanKhu: [
        { nhan: 'QUẦY HƯỚNG DẪN SẢNH CHÍNH', x: 8.0, y: 2.2 },
        { nhan: 'LỐI VÀO CHÍNH BỆNH VIỆN', x: 8.0, y: 10.4 },
      ],
      viTriMay: [
        { khopTen: ['1'], x: 5.8, y: 5.2, w: 2.3, d: 1.15, huongQuay: 180, kieuBan: 'quay', congLanCad: 'T1.SW03.12', moTaGocCad: 'Quầy Hướng dẫn bên trái · Quay mặt về Lối vào chính (Nam)' },
        { khopTen: ['2'], x: 10.2, y: 5.2, w: 2.3, d: 1.15, huongQuay: 180, kieuBan: 'quay', congLanCad: 'T1.SW03.13', moTaGocCad: 'Quầy Hướng dẫn bên phải · Quay mặt về Lối vào chính (Nam)' },
      ],
    };
  }

  if (maKhoaPhong === 'QDK' || maKhoaPhong === 'QTN' || maKhoaPhong === 'QTHU') {
    const startPort = maKhoaPhong === 'QDK' ? 15 : maKhoaPhong === 'QTN' ? 19 : 23;
    const labelZone =
      maKhoaPhong === 'QDK'
        ? 'DÃY QUẦY ĐĂNG KÝ KHÁM BỆNH (1–4)'
        : maKhoaPhong === 'QTN'
          ? 'DÃY QUẦY TIẾP NHẬP MỞ RỘNG'
          : 'DÃY QUẦY THU TIỀN · BHYT (1–4)';
    return {
      rw: 18,
      rd: 11.5,
      trucCadPhong:
        maKhoaPhong === 'QDK'
          ? 'Trục 11.1–11.8 · D (Tầng 1 · Dãy Quầy Đăng ký)'
          : maKhoaPhong === 'QTN'
            ? 'Trục 11.8–12.4 · D (Tầng 1 · Dãy Quầy Tiếp nhập)'
            : 'Trục 12.4–13.1 · D (Tầng 1 · Dãy Quầy Thu tiền)',
      huongHanhLang: 'Dãy quầy ngang mặt tiền Sảnh chính · Nhân viên ngồi phía Bắc quay về Nam',
      loaiSan: 'gach-y-te',
      vachNoiBo: [{ x1: 1.4, y1: 5.4, x2: 16.6, y2: 5.4, cao: 1.12, loai: 'quay' }],
      cuaSo: [],
      cuaRaVao: [{ canh: 'tay', viTri: 2.0, rong: 1.5 }],
      noiThat: [
        { loai: 'tu-ho-so', cx: 9.0, cy: 1.0, w: 8.4, d: 0.9 },
        { loai: 'ghe-cho', cx: 4.8, cy: 8.6, w: 4.4, d: 1.0 },
        { loai: 'ghe-cho', cx: 13.2, cy: 8.6, w: 4.4, d: 1.0 },
      ],
      nhanKhu: [
        { nhan: labelZone, x: 9.0, y: 2.3 },
        { nhan: 'SẢNH CHỜ TIẾP NHẬN BỆNH NHÂN', x: 9.0, y: 10.5 },
      ],
      viTriMay: [0, 1, 2, 3].map((i) => ({
        khopTen: [`-${i + 1}`, ` ${i + 1}`],
        x: 3.3 + i * 3.8,
        y: 4.3,
        w: 2.2,
        d: 1.15,
        huongQuay: 180, // Nhân viên ngồi phía Bắc nhìn xuống Nam ra sảnh chờ!
        kieuBan: 'quay',
        congLanCad: `T1.SW03.${String(startPort + i).padStart(2, '0')}`,
        moTaGocCad: `Ô quầy số ${i + 1} · Dãy quầy tiếp nhận mặt tiền Sảnh chính`,
      })),
    };
  }

  // ================= TẦNG 2 — KHOA XÉT NGHIỆM =================
  if (maKhoaPhong === 'KXN') {
    if (p.includes('hành chính') || p.includes('mẫu')) {
      return {
        rw: 18,
        rd: 12,
        trucCadPhong: 'Trục 1–4 · D–E (Tầng 2 · P. Lấy mẫu & Hành chính XN)',
        huongHanhLang: 'Quầy lấy mẫu & nhận phiếu phía Nam · Khu đọc kết quả & Hành chính phía Bắc',
        loaiSan: 'gach-y-te',
        vachNoiBo: [
          { x1: 0.4, y1: 6.4, x2: 17.6, y2: 6.4, cao: 1.12, loai: 'quay' },
          { x1: 11.2, y1: 0.2, x2: 11.2, y2: 6.4, cao: 2.35, loai: 'kinh' },
        ],
        cuaSo: [{ canh: 'tay', tu: 1.5, den: 5.5 }],
        cuaRaVao: [{ canh: 'tay', viTri: 8.4, rong: 1.8 }],
        noiThat: [
          { loai: 'ban-lab', cx: 14.5, cy: 3.2, w: 3.8, d: 1.4 },
          { loai: 'ghe-cho', cx: 5.4, cy: 9.8, w: 4.4, d: 0.95 },
          { loai: 'ghe-cho', cx: 13.0, cy: 9.8, w: 4.4, d: 0.95 },
        ],
        nhanKhu: [
          { nhan: 'HÀNH CHÍNH · P. ĐỌC KẾT QUẢ', x: 5.6, y: 1.0 },
          { nhan: 'KHU LY TÂM & MẪU BỆNH PHẨM', x: 14.5, y: 1.0 },
          { nhan: 'KHU CHỜ LẤY MẪU XÉT NGHIỆM', x: 9.0, y: 11.1 },
        ],
        viTriMay: [
          { khopTen: ['hành chính 1'], x: 2.6, y: 2.6, w: 1.9, d: 1.05, huongQuay: 180, kieuBan: 'ban-may', congLanCad: 'T2.SW03.43', moTaGocCad: 'Hành chính Xét nghiệm · Góc trái P. Đọc KQ quay mặt ra sảnh' },
          { khopTen: ['hành chính 2'], x: 5.8, y: 2.6, w: 1.9, d: 1.05, huongQuay: 180, kieuBan: 'ban-may', congLanCad: 'T2.SW03.44', moTaGocCad: 'Hành chính Xét nghiệm · Bàn giữa quay mặt ra quầy' },
          { khopTen: ['hành chính 3'], x: 9.0, y: 2.6, w: 1.9, d: 1.05, huongQuay: 180, kieuBan: 'ban-may', congLanCad: 'T2.SW03.45', moTaGocCad: 'Hành chính Xét nghiệm · Cạnh vách kính Lab' },
          { khopTen: ['nhận phiếu'], x: 5.2, y: 5.3, w: 2.2, d: 1.1, huongQuay: 180, kieuBan: 'quay', congLanCad: 'T2.SW02.22', moTaGocCad: 'Quầy nhận phiếu lấy mẫu · Ngồi bên trong quầy hướng mặt ra khu chờ (Nam)' },
          { khopTen: ['ly tâm'], x: 14.2, y: 5.3, w: 2.2, d: 1.1, huongQuay: 180, kieuBan: 'quay', congLanCad: 'T2.SW02.21', moTaGocCad: 'Quầy máy ly tâm phân loại mẫu · Ngồi bên trong quầy hướng mặt ra khu chờ (Nam)' },
        ],
      };
    }
    // Phòng Lab & Xét nghiệm VIP (t2-xn-kham2-nha.png: 1 phòng đặt máy XN tự động lớn thông suốt, KHÔNG chia vách giả!)
    return {
      rw: 19,
      rd: 12.5,
      trucCadPhong: 'Trục 1–4 · E–G (Tầng 2 · Khu đặt máy Xét nghiệm tự động)',
      huongHanhLang: '1 phòng Lab tự động thông suốt gồm 2 đảo phân tích Sinh hóa – Huyết học & khu VIP',
      loaiSan: 'vo-trung',
      vachNoiBo: [],
      cuaSo: [{ canh: 'bac', tu: 2.0, den: 17.0 }],
      cuaRaVao: [{ canh: 'tay', viTri: 9.2, rong: 1.8 }],
      noiThat: [
        { loai: 'ban-lab', cx: 6.8, cy: 2.2, w: 10.2, d: 1.4 },
        { loai: 'ban-lab', cx: 6.8, cy: 6.2, w: 10.2, d: 1.4 },
        { loai: 'ban-lab', cx: 15.8, cy: 2.6, w: 3.8, d: 1.4 },
        { loai: 'tu-thuoc', cx: 18.0, cy: 8.6, w: 0.9, d: 3.2 },
      ],
      nhanKhu: [
        { nhan: 'KHU MÁY XÉT NGHIỆM TỰ ĐỘNG (SINH HÓA · HUYẾT HỌC · VIP)', x: 9.5, y: 11.4 },
      ],
      viTriMay: [
        { khopTen: ['xét nghiệm 1'], x: 3.0, y: 4.1, w: 1.85, d: 1.0, huongQuay: 0, kieuBan: 'ban-may', congLanCad: 'T2.SW03.46', moTaGocCad: 'Đảo phân tích Sinh hóa 1 · Hướng Bắc đối diện bàn máy phân tích' },
        { khopTen: ['xét nghiệm 2'], x: 6.8, y: 4.1, w: 1.85, d: 1.0, huongQuay: 0, kieuBan: 'ban-may', congLanCad: 'T2.SW03.47', moTaGocCad: 'Đảo phân tích Sinh hóa 2 · Hướng Bắc đối diện bàn máy phân tích' },
        { khopTen: ['xét nghiệm 3'], x: 10.6, y: 4.1, w: 1.85, d: 1.0, huongQuay: 0, kieuBan: 'ban-may', congLanCad: 'T2.SW03.48', moTaGocCad: 'Đảo phân tích Huyết học · Hướng Bắc đối diện bàn máy phân tích' },
        { khopTen: ['lis', 'xét nghiệm 4'], x: 4.4, y: 8.2, w: 2.1, d: 1.05, huongQuay: 0, kieuBan: 'rack', congLanCad: 'T2.SW03.49', moTaGocCad: 'Trạm trung tâm kết nối máy phân tích (LIS) · Hướng Bắc vào đảo máy 2' },
        { khopTen: ['xét nghiệm 5'], x: 8.8, y: 8.2, w: 1.9, d: 1.05, huongQuay: 0, kieuBan: 'ban-may', congLanCad: 'T2.SW03.50', moTaGocCad: 'Trạm duyệt kết quả xét nghiệm · Hướng Bắc vào đảo máy 2' },
        { khopTen: ['vip'], x: 15.6, y: 4.8, w: 2.0, d: 1.1, huongQuay: 0, kieuBan: 'lanh-dao', congLanCad: 'T2.SW03.51', moTaGocCad: 'Khu Xét nghiệm VIP góc Đông · Hướng Bắc sát bàn phân tích VIP' },
      ],
    };
  }

  // ================= TẦNG 2 — KHU KHÁM 2, KHU KHÁM 3, KHU VIP =================
  if (maKhoaPhong === 'KK2') {
    if (p.includes('vip')) {
      return taoKhuonDayPhongKham({
        trucCad: 'Trục 10–13.1 · D–C (Tầng 2 · Khu Khám VIP)',
        soBuong: 6,
        nhanBuong: ['Phòng VIP 1', 'Phòng VIP 2', 'Phòng VIP 3', 'Phòng VIP 4', 'Phòng VIP 5', 'Phòng VIP 6'],
        prefixLan: 'T2.SW03',
        startPort: 1,
        laVip: true,
      });
    }
    if (p.includes('sinh hiệu')) {
      return {
        rw: 14,
        rd: 10,
        trucCadPhong: 'Trục 7–8 · B–C (Tầng 2 · Sảnh Khu Khám 2)',
        huongHanhLang: 'Bàn đo sinh hiệu ngay lối vào hành lang Khu Khám 2',
        loaiSan: 'gach-y-te',
        vachNoiBo: [],
        cuaSo: [{ canh: 'bac', tu: 2.4, den: 11.6 }],
        cuaRaVao: [{ canh: 'tay', viTri: 6.4, rong: 1.6 }],
        noiThat: [
          { loai: 'ghe-cho', cx: 4.5, cy: 7.8, w: 3.8, d: 0.95 },
          { loai: 'ghe-cho', cx: 9.8, cy: 7.8, w: 3.8, d: 0.95 },
          { loai: 'cay-xanh', cx: 1.2, cy: 1.2, w: 0.9, d: 0.9 },
        ],
        nhanKhu: [{ nhan: 'TRẠM ĐO SINH HIỆU KHU KHÁM 2', x: 7.0, y: 1.4 }],
        viTriMay: [
          { x: 7.0, y: 4.0, w: 2.4, d: 1.2, huongQuay: 180, kieuBan: 'quay', congLanCad: 'T2.SW02.07', moTaGocCad: 'Bàn đo sinh hiệu Tầng 2-1 · Sảnh giao Khu Khám 2' },
        ],
      };
    }
    return {
      rw: 21.6,
      rd: 18.2,
      trucCadPhong: 'Trục 7–10 · A–D (Tầng 2 · Khu Khám 2 · Dãy Phòng 9–18)',
      huongHanhLang: '3 dãy phòng khám liên hoàn · Phòng 10 & 11 chung 2 máy · Phòng 12, 15, 18 không đặt máy',
      loaiSan: 'gach-y-te',
      vachNoiBo: [
        // Dãy 1 (Bắc, Y = 0.2..4.6): Phòng 9 | Phòng 10 (chung 2 máy) | Phòng 11 (chung 2 máy) | Phòng 12 (trống)
        { x1: 4.8, y1: 0.2, x2: 4.8, y2: 4.6, cao: 1.65, loai: 'vach' },
        { x1: 10.8, y1: 0.2, x2: 10.8, y2: 4.6, cao: 1.65, loai: 'vach' },
        { x1: 16.8, y1: 0.2, x2: 16.8, y2: 4.6, cao: 1.65, loai: 'vach' },
        // Mặt hành lang 1 của Dãy 1 (có khe cửa vào từng phòng)
        { x1: 0.2, y1: 4.6, x2: 3.3, y2: 4.6, cao: 1.65, loai: 'vach' },
        { x1: 4.4, y1: 4.6, x2: 7.2, y2: 4.6, cao: 1.65, loai: 'vach' },
        { x1: 8.4, y1: 4.6, x2: 13.2, y2: 4.6, cao: 1.65, loai: 'vach' },
        { x1: 14.4, y1: 4.6, x2: 17.3, y2: 4.6, cao: 1.65, loai: 'vach' },
        { x1: 18.4, y1: 4.6, x2: 21.4, y2: 4.6, cao: 1.65, loai: 'vach' },

        // Dãy 2 (Giữa, Y = 7.2..11.4, bắt đầu ngang Phòng 9): Phòng 15 (trống) | Phòng 14 (1 máy) | Phòng 12A (1 máy)
        { x1: 4.8, y1: 7.2, x2: 4.8, y2: 11.4, cao: 1.65, loai: 'vach' },
        { x1: 10.8, y1: 7.2, x2: 10.8, y2: 11.4, cao: 1.65, loai: 'vach' },
        { x1: 16.8, y1: 7.2, x2: 16.8, y2: 11.4, cao: 1.65, loai: 'vach' },
        // Mặt Bắc Dãy 2 (khe cửa mở ra hành lang 1)
        { x1: 0.2, y1: 7.2, x2: 3.3, y2: 7.2, cao: 1.65, loai: 'vach' },
        { x1: 4.4, y1: 7.2, x2: 7.2, y2: 7.2, cao: 1.65, loai: 'vach' },
        { x1: 8.4, y1: 7.2, x2: 13.2, y2: 7.2, cao: 1.65, loai: 'vach' },
        { x1: 14.4, y1: 7.2, x2: 16.8, y2: 7.2, cao: 1.65, loai: 'vach' },
        // Vách hậu Nam của Dãy 2 ngăn với hành lang sang dãy 16–18
        { x1: 0.2, y1: 11.4, x2: 16.8, y2: 11.4, cao: 1.65, loai: 'vach' },

        // Dãy 3 (Nam, Y = 13.8..18.0): Phòng 16 (1 máy) | Phòng 17B (1 máy) | Phòng 18 (trống)
        { x1: 7.2, y1: 13.8, x2: 7.2, y2: 18.0, cao: 1.65, loai: 'vach' },
        { x1: 14.4, y1: 13.8, x2: 14.4, y2: 18.0, cao: 1.65, loai: 'vach' },
        // Mặt hành lang 2 của Dãy 3 (có khe cửa vào Phòng 16, 17B, 18)
        { x1: 0.2, y1: 13.8, x2: 3.0, y2: 13.8, cao: 1.65, loai: 'vach' },
        { x1: 4.2, y1: 13.8, x2: 10.2, y2: 13.8, cao: 1.65, loai: 'vach' },
        { x1: 11.4, y1: 13.8, x2: 17.4, y2: 13.8, cao: 1.65, loai: 'vach' },
        { x1: 18.6, y1: 13.8, x2: 21.4, y2: 13.8, cao: 1.65, loai: 'vach' },
      ],
      cuaSo: [
        { canh: 'bac', tu: 1.0, den: 9.8 },
        { canh: 'bac', tu: 11.8, den: 20.6 },
      ],
      cuaRaVao: [
        { canh: 'tay', viTri: 5.1, rong: 1.6 },
        { canh: 'tay', viTri: 11.8, rong: 1.5 },
      ],
      noiThat: [
        // Giường khám Dãy 1
        { loai: 'giuong-benh', cx: 3.65, cy: 1.35, w: 1.6, d: 0.78 },
        { loai: 'giuong-benh', cx: 7.75, cy: 0.92, w: 1.65, d: 0.78 },
        { loai: 'giuong-benh', cx: 13.85, cy: 0.92, w: 1.65, d: 0.78 },
        { loai: 'giuong-benh', cx: 19.75, cy: 1.15, w: 1.65, d: 0.78 },
        // Ghế chờ Hành lang 1
        { loai: 'ghe-cho', cx: 5.8, cy: 5.9, w: 2.5, d: 0.78 },
        { loai: 'ghe-cho', cx: 12.0, cy: 5.9, w: 2.5, d: 0.78 },
        { loai: 'ghe-cho', cx: 19.6, cy: 5.9, w: 2.3, d: 0.78 },
        // Giường khám Dãy 2 + cây xanh sảnh thông hành lang
        { loai: 'giuong-benh', cx: 2.35, cy: 10.2, w: 1.65, d: 0.78 },
        { loai: 'giuong-benh', cx: 9.35, cy: 9.95, w: 1.65, d: 0.8 },
        { loai: 'giuong-benh', cx: 15.35, cy: 9.95, w: 1.65, d: 0.8 },
        { loai: 'cay-xanh', cx: 20.3, cy: 9.3, w: 0.9, d: 0.9 },
        // Ghế chờ Hành lang 2 (lối sang dãy 16–18)
        { loai: 'ghe-cho', cx: 5.6, cy: 12.6, w: 2.5, d: 0.78 },
        { loai: 'ghe-cho', cx: 13.6, cy: 12.6, w: 2.5, d: 0.78 },
        // Giường khám Dãy 3 (Phòng 16, 17B, 18)
        { loai: 'giuong-benh', cx: 5.5, cy: 16.4, w: 1.65, d: 0.8 },
        { loai: 'giuong-benh', cx: 12.7, cy: 16.4, w: 1.65, d: 0.8 },
        { loai: 'giuong-benh', cx: 19.9, cy: 16.45, w: 1.65, d: 0.8 },
      ],
      nhanKhu: [],
      nhanBuongSan: [
        // Dãy 1
        { nhan: 'Phòng 9', x: 3.55, y: 3.75 },
        { nhan: 'Phòng 10', x: 7.75, y: 4.05 },
        { nhan: 'Phòng 11', x: 13.85, y: 4.05 },
        { nhan: 'Phòng 12', x: 19.2, y: 2.9, laPhongTrong: true },
        // Dãy 2 (ngang Phòng 9 là Phòng 15)
        { nhan: 'Phòng 15', x: 2.35, y: 8.6, laPhongTrong: true },
        { nhan: 'Phòng 14', x: 7.8, y: 8.05 },
        { nhan: 'Phòng 12A', x: 13.8, y: 8.05 },
        // Dãy 3 (16–18)
        { nhan: 'Phòng 16', x: 3.6, y: 14.75 },
        { nhan: 'Phòng 17B', x: 10.8, y: 14.75 },
        { nhan: 'Phòng 18', x: 17.15, y: 15.8, laPhongTrong: true },
      ],
      viTriMay: [
        // Dãy 1: Phòng 9 (1 máy), Phòng 10 (chung 1 phòng: 10-1 & 10-2), Phòng 11 (chung 1 phòng: 11-1 & 11-2)
        {
          khopTen: ['phòng 9'],
          x: 1.65,
          y: 2.15,
          w: 1.48,
          d: 0.88,
          huongQuay: 0,
          kieuBan: 'ban-may',
          congLanCad: 'T2.SW02.01',
          moTaGocCad: 'Phòng 9 · Dãy 1 (1 máy)',
        },
        {
          khopTen: ['phòng 10-1', '10-1'],
          x: 6.15,
          y: 2.25,
          w: 1.45,
          d: 0.88,
          huongQuay: 0,
          kieuBan: 'ban-may',
          congLanCad: 'T2.SW02.02',
          moTaGocCad: 'Phòng 10 · Vị trí 10-1 (chung phòng 2 máy)',
        },
        {
          khopTen: ['phòng 10-2', '10-2'],
          x: 9.25,
          y: 2.25,
          w: 1.45,
          d: 0.88,
          huongQuay: 0,
          kieuBan: 'ban-may',
          congLanCad: 'T2.SW02.03',
          moTaGocCad: 'Phòng 10 · Vị trí 10-2 (chung phòng 2 máy)',
        },
        {
          khopTen: ['phòng 11-1', '11-1'],
          x: 12.35,
          y: 2.25,
          w: 1.45,
          d: 0.88,
          huongQuay: 0,
          kieuBan: 'ban-may',
          congLanCad: 'T2.SW02.04',
          moTaGocCad: 'Phòng 11 · Vị trí 11-1 (chung phòng 2 máy)',
        },
        {
          khopTen: ['phòng 11-2', '11-2'],
          x: 15.45,
          y: 2.25,
          w: 1.45,
          d: 0.88,
          huongQuay: 0,
          kieuBan: 'ban-may',
          congLanCad: 'T2.SW02.05',
          moTaGocCad: 'Phòng 11 · Vị trí 11-2 (chung phòng 2 máy)',
        },
        // Dãy 2: Phòng 14 (1 máy), Phòng 12A (1 máy) — Phòng 15 ngang Phòng 9 không đặt máy
        {
          khopTen: ['phòng 14'],
          x: 6.55,
          y: 9.55,
          w: 1.48,
          d: 0.88,
          huongQuay: 0,
          kieuBan: 'ban-may',
          congLanCad: 'T2.SW02.07',
          moTaGocCad: 'Phòng 14 · Dãy giữa (1 máy)',
        },
        {
          khopTen: ['phòng 12a', '12a'],
          x: 12.55,
          y: 9.55,
          w: 1.48,
          d: 0.88,
          huongQuay: 0,
          kieuBan: 'ban-may',
          congLanCad: 'T2.SW02.06',
          moTaGocCad: 'Phòng 12A · Dãy giữa (1 máy)',
        },
        // Dãy 3: Phòng 16 (1 máy), Phòng 17B (1 máy) — Phòng 18 không đặt máy
        {
          khopTen: ['phòng 16'],
          x: 2.35,
          y: 16.1,
          w: 1.52,
          d: 0.9,
          huongQuay: 0,
          kieuBan: 'ban-may',
          congLanCad: 'T2.SW02.08',
          moTaGocCad: 'Phòng 16 · Dãy 16–18 (1 máy)',
        },
        {
          khopTen: ['phòng 17b', '17b', 'phòng 17'],
          nhanHienThi: 'Phòng 17B',
          x: 9.55,
          y: 16.1,
          w: 1.52,
          d: 0.9,
          huongQuay: 0,
          kieuBan: 'ban-may',
          congLanCad: 'T2.SW02.09',
          moTaGocCad: 'Phòng 17B · Dãy 16–18 (1 máy)',
        },
      ],
    };
  }

  if (maKhoaPhong === 'KK3') {
    return {
      rw: 27.6,
      rd: 22.6,
      trucCadPhong: 'Trục 1–5 · A–D (Tầng 2 · Khu Khám 3 · P. Sinh hiệu & P. 19–36)',
      huongHanhLang:
        'Dãy 1: P. Sinh hiệu (2 máy) → P. 19–21 → P. 22 (trống) → P. 23 (2 máy) · Ngang P. Sinh hiệu: P. 26 → P. 25 → P. 24 · Dãy kế: P. 27, 28, Phòng Sản, 30, 31 · Dãy gần Xét nghiệm: P. 32–36',
      loaiSan: 'gach-y-te',
      vachNoiBo: [
        // Dãy 4 (Bắc, gần Khoa Xét nghiệm, Y = 0.2..4.4): Phòng 32 | 33 | 34 | 35 | 36
        { x1: 5.6, y1: 0.2, x2: 5.6, y2: 4.4, cao: 1.65, loai: 'vach' },
        { x1: 11.0, y1: 0.2, x2: 11.0, y2: 4.4, cao: 1.65, loai: 'vach' },
        { x1: 16.4, y1: 0.2, x2: 16.4, y2: 4.4, cao: 1.65, loai: 'vach' },
        { x1: 21.8, y1: 0.2, x2: 21.8, y2: 4.4, cao: 1.65, loai: 'vach' },
        // Mặt hành lang Bắc của Dãy 4 (khe cửa 1.0m vào P. 32–36)
        { x1: 0.2, y1: 4.4, x2: 4.1, y2: 4.4, cao: 1.65, loai: 'vach' },
        { x1: 5.1, y1: 4.4, x2: 9.5, y2: 4.4, cao: 1.65, loai: 'vach' },
        { x1: 10.5, y1: 4.4, x2: 14.9, y2: 4.4, cao: 1.65, loai: 'vach' },
        { x1: 15.9, y1: 4.4, x2: 20.3, y2: 4.4, cao: 1.65, loai: 'vach' },
        { x1: 21.3, y1: 4.4, x2: 25.7, y2: 4.4, cao: 1.65, loai: 'vach' },
        { x1: 26.7, y1: 4.4, x2: 27.4, y2: 4.4, cao: 1.65, loai: 'vach' },

        // Dãy 3 (Y = 7.0..11.2): Phòng 27 | Phòng 28 | Phòng Sản (P.29 cũ) | Phòng 30 | Phòng 31
        { x1: 5.6, y1: 7.0, x2: 5.6, y2: 11.2, cao: 1.65, loai: 'vach' },
        { x1: 11.0, y1: 7.0, x2: 11.0, y2: 11.2, cao: 1.65, loai: 'vach' },
        { x1: 16.4, y1: 7.0, x2: 16.4, y2: 11.2, cao: 1.65, loai: 'vach' },
        { x1: 21.8, y1: 7.0, x2: 21.8, y2: 11.2, cao: 1.65, loai: 'vach' },
        // Mặt hành lang Bắc của Dãy 3 (khe cửa 1.0m vào P. 27, 28, Sản, 30, 31)
        { x1: 0.2, y1: 7.0, x2: 4.1, y2: 7.0, cao: 1.65, loai: 'vach' },
        { x1: 5.1, y1: 7.0, x2: 9.5, y2: 7.0, cao: 1.65, loai: 'vach' },
        { x1: 10.5, y1: 7.0, x2: 14.9, y2: 7.0, cao: 1.65, loai: 'vach' },
        { x1: 15.9, y1: 7.0, x2: 20.3, y2: 7.0, cao: 1.65, loai: 'vach' },
        { x1: 21.3, y1: 7.0, x2: 25.7, y2: 7.0, cao: 1.65, loai: 'vach' },
        { x1: 26.7, y1: 7.0, x2: 27.4, y2: 7.0, cao: 1.65, loai: 'vach' },
        // Vách lưng chung giữa Dãy 3 và Dãy 2 / sảnh chờ
        { x1: 0.2, y1: 11.2, x2: 27.4, y2: 11.2, cao: 1.65, loai: 'vach' },

        // Dãy 2 (Y = 11.2..15.2, ngang hàng P. Sinh hiệu → P. 20): Phòng 26 | Phòng 25 | Phòng 24
        { x1: 5.8, y1: 11.2, x2: 5.8, y2: 15.2, cao: 1.65, loai: 'vach' },
        { x1: 9.8, y1: 11.2, x2: 9.8, y2: 15.2, cao: 1.65, loai: 'vach' },
        { x1: 13.8, y1: 11.2, x2: 13.8, y2: 15.2, cao: 1.65, loai: 'vach' },
        // Mặt hành lang Nam của Dãy 2 (khe cửa 1.0m vào P. 26, 25, 24)
        { x1: 0.2, y1: 15.2, x2: 4.2, y2: 15.2, cao: 1.65, loai: 'vach' },
        { x1: 5.2, y1: 15.2, x2: 8.4, y2: 15.2, cao: 1.65, loai: 'vach' },
        { x1: 9.4, y1: 15.2, x2: 12.4, y2: 15.2, cao: 1.65, loai: 'vach' },
        { x1: 13.4, y1: 15.2, x2: 13.8, y2: 15.2, cao: 1.65, loai: 'vach' },

        // Dãy 1 (Nam, Y = 17.6..22.4): P. Sinh hiệu (2 máy) | P. 19 | P. 20 | P. 21 | P. 22 (trống) | P. 23 (2 máy)
        { x1: 5.8, y1: 17.6, x2: 5.8, y2: 22.4, cao: 1.65, loai: 'vach' },
        { x1: 9.8, y1: 17.6, x2: 9.8, y2: 22.4, cao: 1.65, loai: 'vach' },
        { x1: 13.8, y1: 17.6, x2: 13.8, y2: 22.4, cao: 1.65, loai: 'vach' },
        { x1: 17.8, y1: 17.6, x2: 17.8, y2: 22.4, cao: 1.65, loai: 'vach' },
        { x1: 21.8, y1: 17.6, x2: 21.8, y2: 22.4, cao: 1.65, loai: 'vach' },
        // Mặt hành lang Nam của Dãy 1 (khe cửa 1.0m vào P. Sinh hiệu và P. 19–23)
        { x1: 0.2, y1: 17.6, x2: 4.2, y2: 17.6, cao: 1.65, loai: 'vach' },
        { x1: 5.2, y1: 17.6, x2: 8.4, y2: 17.6, cao: 1.65, loai: 'vach' },
        { x1: 9.4, y1: 17.6, x2: 12.4, y2: 17.6, cao: 1.65, loai: 'vach' },
        { x1: 13.4, y1: 17.6, x2: 16.4, y2: 17.6, cao: 1.65, loai: 'vach' },
        { x1: 17.4, y1: 17.6, x2: 20.4, y2: 17.6, cao: 1.65, loai: 'vach' },
        { x1: 21.4, y1: 17.6, x2: 25.8, y2: 17.6, cao: 1.65, loai: 'vach' },
        { x1: 26.8, y1: 17.6, x2: 27.4, y2: 17.6, cao: 1.65, loai: 'vach' },
      ],
      cuaSo: [
        { canh: 'bac', tu: 1.2, den: 13.0 },
        { canh: 'bac', tu: 14.6, den: 26.4 },
      ],
      cuaRaVao: [
        { canh: 'tay', viTri: 5.0, rong: 1.5 },
        { canh: 'tay', viTri: 15.6, rong: 1.6 },
      ],
      noiThat: [
        // Giường khám Dãy 4 (P. 32–36 gần Xét nghiệm)
        { loai: 'giuong-benh', cx: 4.35, cy: 1.15, w: 1.6, d: 0.78 },
        { loai: 'giuong-benh', cx: 9.75, cy: 1.15, w: 1.6, d: 0.78 },
        { loai: 'giuong-benh', cx: 15.15, cy: 1.15, w: 1.6, d: 0.78 },
        { loai: 'giuong-benh', cx: 20.55, cy: 1.15, w: 1.6, d: 0.78 },
        { loai: 'giuong-benh', cx: 26.05, cy: 1.15, w: 1.6, d: 0.78 },
        // Ghế chờ Hành lang Bắc (giữa Dãy 4 & Dãy 3)
        { loai: 'ghe-cho', cx: 6.4, cy: 5.7, w: 2.8, d: 0.74 },
        { loai: 'ghe-cho', cx: 19.6, cy: 5.7, w: 2.8, d: 0.74 },
        // Giường khám Dãy 3 (P. 27, 28, Phòng Sản, 30, 31)
        { loai: 'giuong-benh', cx: 4.35, cy: 10.1, w: 1.6, d: 0.78 },
        { loai: 'giuong-benh', cx: 9.75, cy: 10.1, w: 1.6, d: 0.78 },
        { loai: 'giuong-benh', cx: 15.15, cy: 10.1, w: 1.6, d: 0.78 },
        { loai: 'giuong-benh', cx: 20.55, cy: 10.1, w: 1.6, d: 0.78 },
        { loai: 'giuong-benh', cx: 26.05, cy: 10.1, w: 1.6, d: 0.78 },
        // Giường khám Dãy 2 (P. 26, 25, 24) + sảnh ghế chờ thoáng bên phải
        { loai: 'giuong-benh', cx: 4.5, cy: 12.15, w: 1.6, d: 0.78 },
        { loai: 'giuong-benh', cx: 8.65, cy: 12.15, w: 1.45, d: 0.76 },
        { loai: 'giuong-benh', cx: 12.65, cy: 12.15, w: 1.45, d: 0.76 },
        { loai: 'ghe-cho', cx: 17.8, cy: 13.4, w: 3.4, d: 0.82 },
        { loai: 'ghe-cho', cx: 22.8, cy: 13.4, w: 3.4, d: 0.82 },
        { loai: 'cay-xanh', cx: 26.3, cy: 12.4, w: 0.9, d: 0.9 },
        // Nội thất Dãy 1 (P. Sinh hiệu + P. 19–23)
        { loai: 'tu-thuoc', cx: 0.85, cy: 18.75, w: 0.7, d: 1.4 },
        { loai: 'giuong-benh', cx: 8.85, cy: 20.55, w: 1.36, d: 0.74 },
        { loai: 'giuong-benh', cx: 12.85, cy: 20.55, w: 1.36, d: 0.74 },
        { loai: 'giuong-benh', cx: 16.85, cy: 20.55, w: 1.36, d: 0.74 },
        { loai: 'giuong-benh', cx: 19.8, cy: 21.15, w: 1.6, d: 0.78 },
        { loai: 'giuong-benh', cx: 26.25, cy: 21.65, w: 1.5, d: 0.74 },
      ],
      nhanKhu: [{ nhan: 'GẦN KHOA XÉT NGHIỆM', x: 13.7, y: 5.7 }],
      nhanBuongSan: [
        // Dãy 4 (Bắc — gần Khoa Xét nghiệm)
        { nhan: 'Phòng 32', x: 2.9, y: 3.65 },
        { nhan: 'Phòng 33', x: 8.3, y: 3.65 },
        { nhan: 'Phòng 34', x: 13.7, y: 3.65 },
        { nhan: 'Phòng 35', x: 19.1, y: 3.65 },
        { nhan: 'Phòng 36', x: 24.6, y: 3.65 },
        // Chỉ dẫn hành lang Bắc giáp Khoa Xét nghiệm (hiển thị trên bản vẽ 2D)
        { nhan: 'Gần Khoa Xét nghiệm', x: 13.7, y: 5.7 },
        // Dãy 3 (27 → 31, Phòng 29 đổi thành Phòng Sản) — đặt dưới bàn để không bị nhãn nổi che trên 2D
        { nhan: 'Phòng 27', x: 2.15, y: 10.35 },
        { nhan: 'Phòng 28', x: 7.55, y: 10.35 },
        { nhan: 'Phòng Sản', x: 12.95, y: 10.35 },
        { nhan: 'Phòng 30', x: 18.35, y: 10.35 },
        { nhan: 'Phòng 31', x: 23.75, y: 10.35 },
        // Dãy 2 (ngang hàng P. Sinh hiệu → P. 20)
        { nhan: 'Phòng 26', x: 2.9, y: 14.45 },
        { nhan: 'Phòng 25', x: 7.8, y: 14.45 },
        { nhan: 'Phòng 24', x: 11.8, y: 14.45 },
        // Dãy 1 (P. Sinh hiệu 2 máy → P. 19–21 → P. 22 trống → P. 23 2 máy)
        { nhan: 'P. Sinh hiệu', x: 3.05, y: 21.75 },
        { nhan: 'Phòng 19', x: 7.8, y: 21.78 },
        { nhan: 'Phòng 20', x: 11.8, y: 21.78 },
        { nhan: 'Phòng 21', x: 15.8, y: 21.78 },
        { nhan: 'Phòng 22', x: 19.8, y: 19.35, laPhongTrong: true },
        { nhan: 'Phòng 23', x: 23.35, y: 21.65 },
      ],
      viTriMay: [
        // Dãy 1: P. Sinh hiệu (2 máy chung phòng), P. 19, P. 20, P. 21, [P. 22 trống], P. 23 (2 máy chung phòng)
        {
          khopTen: ['kế p.19', 'sinh hiệu 1'],
          nhanHienThi: 'P. Sinh hiệu 1',
          x: 1.75,
          y: 20.45,
          w: 1.45,
          d: 0.86,
          huongQuay: 180,
          kieuBan: 'quay',
          congLanCad: 'T2.SW02.29',
          moTaGocCad: 'Phòng Sinh hiệu · Máy 1 (đầu dãy 1 Khu Khám 3)',
        },
        {
          khopTen: ['tầng 2-2', 'sinh hiệu 2'],
          nhanHienThi: 'P. Sinh hiệu 2',
          x: 4.35,
          y: 20.45,
          w: 1.45,
          d: 0.86,
          huongQuay: 180,
          kieuBan: 'quay',
          congLanCad: 'T2.SW02.30',
          moTaGocCad: 'Phòng Sinh hiệu · Máy 2 (đầu dãy 1 Khu Khám 3)',
        },
        {
          khopTen: ['phòng 19'],
          nhanHienThi: 'Phòng 19',
          x: 7.05,
          y: 20.25,
          w: 1.38,
          d: 0.84,
          huongQuay: 180,
          kieuBan: 'ban-may',
          congLanCad: 'T2.SW02.11',
          moTaGocCad: 'Phòng 19 · Kế Phòng Sinh hiệu (1 máy)',
        },
        {
          khopTen: ['phòng 20'],
          nhanHienThi: 'Phòng 20',
          x: 11.05,
          y: 20.25,
          w: 1.38,
          d: 0.84,
          huongQuay: 180,
          kieuBan: 'ban-may',
          congLanCad: 'T2.SW02.12',
          moTaGocCad: 'Phòng 20 · Dãy 1 Khu Khám 3 (1 máy)',
        },
        {
          khopTen: ['phòng 21'],
          nhanHienThi: 'Phòng 21',
          x: 15.05,
          y: 20.25,
          w: 1.38,
          d: 0.84,
          huongQuay: 180,
          kieuBan: 'ban-may',
          congLanCad: 'T2.SW02.13',
          moTaGocCad: 'Phòng 21 · Dãy 1 Khu Khám 3 (1 máy)',
        },
        {
          khopTen: ['phòng 23-1', '23-1', 'phòng 23'],
          nhanHienThi: 'Phòng 23-1',
          x: 23.25,
          y: 20.15,
          w: 1.42,
          d: 0.84,
          huongQuay: 180,
          kieuBan: 'ban-may',
          congLanCad: 'T2.SW02.15',
          moTaGocCad: 'Phòng 23 · Máy 1 (cuối dãy 1 · chung phòng 2 máy)',
        },
        {
          khopTen: ['phòng 23-2', '23-2', 'phòng 22'],
          nhanHienThi: 'Phòng 23-2',
          x: 25.85,
          y: 20.15,
          w: 1.42,
          d: 0.84,
          huongQuay: 180,
          kieuBan: 'ban-may',
          congLanCad: 'T2.SW02.14',
          moTaGocCad: 'Phòng 23 · Máy 2 (cuối dãy 1 · chung phòng 2 máy)',
        },

        // Dãy 2 (ngang hàng P. Sinh hiệu): Phòng 26, Phòng 25, Phòng 24
        {
          khopTen: ['phòng 26'],
          nhanHienThi: 'Phòng 26',
          x: 2.15,
          y: 12.95,
          w: 1.45,
          d: 0.86,
          huongQuay: 0,
          kieuBan: 'ban-may',
          congLanCad: 'T2.SW02.18',
          moTaGocCad: 'Phòng 26 · Ngang đối diện Phòng Sinh hiệu (1 máy)',
        },
        {
          khopTen: ['phòng 25'],
          nhanHienThi: 'Phòng 25',
          x: 7.05,
          y: 12.95,
          w: 1.38,
          d: 0.84,
          huongQuay: 0,
          kieuBan: 'ban-may',
          congLanCad: 'T2.SW02.17',
          moTaGocCad: 'Phòng 25 · Dãy 2 Khu Khám 3 (1 máy)',
        },
        {
          khopTen: ['phòng 24'],
          nhanHienThi: 'Phòng 24',
          x: 11.05,
          y: 12.95,
          w: 1.38,
          d: 0.84,
          huongQuay: 0,
          kieuBan: 'ban-may',
          congLanCad: 'T2.SW02.16',
          moTaGocCad: 'Phòng 24 · Dãy 2 Khu Khám 3 (1 máy)',
        },

        // Dãy 3: Phòng 27, Phòng 28, Phòng Sản (P.29 cũ), Phòng 30, Phòng 31
        {
          khopTen: ['phòng 27'],
          nhanHienThi: 'Phòng 27',
          x: 2.1,
          y: 9.3,
          w: 1.45,
          d: 0.86,
          huongQuay: 180,
          kieuBan: 'ban-may',
          congLanCad: 'T2.SW02.19',
          moTaGocCad: 'Phòng 27 · Dãy 3 Khu Khám 3 (1 máy)',
        },
        {
          khopTen: ['phòng 28'],
          nhanHienThi: 'Phòng 28',
          x: 7.5,
          y: 9.3,
          w: 1.45,
          d: 0.86,
          huongQuay: 180,
          kieuBan: 'ban-may',
          congLanCad: 'T2.SW02.20',
          moTaGocCad: 'Phòng 28 · Dãy 3 Khu Khám 3 (1 máy)',
        },
        {
          khopTen: ['phòng sản', 'phòng 29', 'soi cổ tử cung'],
          nhanHienThi: 'Phòng Sản',
          x: 12.9,
          y: 9.3,
          w: 1.45,
          d: 0.86,
          huongQuay: 180,
          kieuBan: 'ban-may',
          congLanCad: 'T2.SW02.32',
          moTaGocCad: 'Phòng Sản (Phòng 29 cũ) · Dãy 3 Khu Khám 3 (1 máy)',
        },
        {
          khopTen: ['phòng 30'],
          nhanHienThi: 'Phòng 30',
          x: 18.3,
          y: 9.3,
          w: 1.45,
          d: 0.86,
          huongQuay: 180,
          kieuBan: 'ban-may',
          congLanCad: 'T2.SW02.33',
          moTaGocCad: 'Phòng 30 · Dãy 3 Khu Khám 3 (1 máy)',
        },
        {
          khopTen: ['phòng 31', 'gần xét nghiệm'],
          nhanHienThi: 'Phòng 31',
          x: 23.8,
          y: 9.3,
          w: 1.45,
          d: 0.86,
          huongQuay: 180,
          kieuBan: 'ban-may',
          congLanCad: 'T2.SW02.31',
          moTaGocCad: 'Phòng 31 · Dãy 3 Khu Khám 3 (1 máy)',
        },

        // Dãy 4 (Bắc — sát Khoa Xét nghiệm): Phòng 32, Phòng 33, Phòng 34, Phòng 35, Phòng 36
        {
          khopTen: ['phòng 32'],
          nhanHienThi: 'Phòng 32',
          x: 2.1,
          y: 2.0,
          w: 1.45,
          d: 0.86,
          huongQuay: 0,
          kieuBan: 'ban-may',
          congLanCad: 'T2.SW02.34',
          moTaGocCad: 'Phòng 32 · Dãy gần Khoa Xét nghiệm (1 máy)',
        },
        {
          khopTen: ['phòng 33'],
          nhanHienThi: 'Phòng 33',
          x: 7.5,
          y: 2.0,
          w: 1.45,
          d: 0.86,
          huongQuay: 0,
          kieuBan: 'ban-may',
          congLanCad: 'T2.SW02.35',
          moTaGocCad: 'Phòng 33 · Dãy gần Khoa Xét nghiệm (1 máy)',
        },
        {
          khopTen: ['phòng 34'],
          nhanHienThi: 'Phòng 34',
          x: 12.9,
          y: 2.0,
          w: 1.45,
          d: 0.86,
          huongQuay: 0,
          kieuBan: 'ban-may',
          congLanCad: 'T2.SW02.36',
          moTaGocCad: 'Phòng 34 · Dãy gần Khoa Xét nghiệm (1 máy)',
        },
        {
          khopTen: ['phòng 35'],
          nhanHienThi: 'Phòng 35',
          x: 18.3,
          y: 2.0,
          w: 1.45,
          d: 0.86,
          huongQuay: 0,
          kieuBan: 'ban-may',
          congLanCad: 'T2.SW02.37',
          moTaGocCad: 'Phòng 35 · Dãy gần Khoa Xét nghiệm (1 máy)',
        },
        {
          khopTen: ['phòng 36'],
          nhanHienThi: 'Phòng 36',
          x: 23.8,
          y: 2.0,
          w: 1.45,
          d: 0.86,
          huongQuay: 0,
          kieuBan: 'ban-may',
          congLanCad: 'T2.SW02.38',
          moTaGocCad: 'Phòng 36 · Dãy gần Khoa Xét nghiệm (1 máy)',
        },
      ],
    };
  }

  // ================= TẦNG 2 — TRUNG TÂM NHA KHOA (t2-xn-kham2-nha.png: P. NHA + 3 GHẾ NHA + QUẦY T2.SW02.40) =================
  if (maKhoaPhong === 'KRH') {
    return {
      rw: 18,
      rd: 11.5,
      trucCadPhong: 'Trục 5.5–8.3 · E–D (Tầng 2 · Trung tâm Nha Khoa & Tiểu phẫu)',
      huongHanhLang: '3 khoang ghế Nha khoa dọc tường Bắc · Quầy tiếp nhận Nha góc Đông (T2.SW02.40)',
      loaiSan: 'gach-y-te',
      vachNoiBo: [
        // 3 vách kính lửng ngăn khoang ghế nha khoa đúng bản vẽ P. NHA
        { x1: 4.5, y1: 0.2, x2: 4.5, y2: 6.2, cao: 2.1, loai: 'kinh' },
        { x1: 9.0, y1: 0.2, x2: 9.0, y2: 6.2, cao: 2.1, loai: 'kinh' },
        { x1: 13.5, y1: 0.2, x2: 13.5, y2: 6.2, cao: 2.1, loai: 'kinh' },
        { x1: 13.8, y1: 7.4, x2: 17.4, y2: 7.4, cao: 1.12, loai: 'quay' },
      ],
      cuaSo: [{ canh: 'bac', tu: 1.5, den: 16.5 }],
      cuaRaVao: [{ canh: 'tay', viTri: 8.2, rong: 1.7 }],
      noiThat: [
        { loai: 'ghe-nha', cx: 2.2, cy: 2.6, w: 1.4, d: 2.3 },
        { loai: 'ghe-nha', cx: 6.7, cy: 2.6, w: 1.4, d: 2.3 },
        { loai: 'ghe-nha', cx: 11.2, cy: 2.6, w: 1.4, d: 2.3 },
        { loai: 'ghe-cho', cx: 5.4, cy: 9.6, w: 4.2, d: 0.95 },
      ],
      nhanKhu: [
        { nhan: 'PHÒNG KHÁM NHA 1 (SIDEXIS)', x: 2.2, y: 6.8 },
        { nhan: 'PHÒNG KHÁM NHA 2', x: 6.7, y: 6.8 },
        { nhan: 'PHÒNG KHÁM NHA 3', x: 11.2, y: 6.8 },
        { nhan: 'QUẦY NHA KHOA', x: 15.6, y: 9.6 },
      ],
      viTriMay: [
        { khopTen: ['quầy'], x: 15.6, y: 6.1, w: 2.2, d: 1.1, huongQuay: 180, kieuBan: 'quay', congLanCad: 'T2.SW02.40', moTaGocCad: 'Quầy Nha 1 · Góc cửa vào phía Đông sát hành lang thang máy' },
        { khopTen: ['khám 1', 'sidexis'], x: 3.4, y: 4.6, w: 1.5, d: 0.95, huongQuay: 90, kieuBan: 'ban-may', congLanCad: 'T2.SW02.40A', moTaGocCad: 'Khoang ghế Nha 1 (SIDEXIS) · Bàn bác sĩ áp vách kính' },
        { khopTen: ['khám 2'], x: 7.9, y: 4.6, w: 1.5, d: 0.95, huongQuay: 90, kieuBan: 'ban-may', congLanCad: 'T2.SW02.40B', moTaGocCad: 'Khoang ghế Nha 2 · Bàn bác sĩ áp vách kính' },
        { khopTen: ['khám 3'], x: 12.4, y: 4.6, w: 1.5, d: 0.95, huongQuay: 90, kieuBan: 'ban-may', congLanCad: 'T2.SW02.40C', moTaGocCad: 'Khoang ghế Nha 3 · Bàn bác sĩ áp vách kính' },
      ],
    };
  }

  // ================= TẦNG 2 & SẢNH CHÍNH TẦNG 1 — PHÒNG CÔNG NGHỆ THÔNG TIN (IT) =================
  if (maKhoaPhong === 'PCNTT') {
    if (p.includes('phòng họp') || p.includes('họp')) {
      return {
        rw: 14.4,
        rd: 9.4,
        trucCadPhong: 'Trục 11.8–13 · E–D (Tầng 2 · Phòng họp Tầng 2 — Cạnh Kế hoạch TH & Ban GĐ)',
        huongHanhLang: 'Hành lang chính Tầng 2 phía Bắc · Màn hình trình chiếu Windows 10 Pro của Phòng CNTT đặt đầu bàn họp phía Tây',
        loaiSan: 'go-lanh-dao',
        maChiaKhoaCad: 'T2-75',
        maTuDienCad: 'DB-T2-IT',
        vachNoiBo: [],
        cuaSo: [{ canh: 'nam', tu: 2.2, den: 12.2 }],
        cuaRaVao: [{ canh: 'bac', viTri: 2.2, rong: 1.6 }],
        noiThat: [
          { loai: 'ban-hop', cx: 8.2, cy: 4.9, w: 6.4, d: 2.8 },
          { loai: 'tu-ho-so', cx: 13.4, cy: 4.9, w: 0.78, d: 3.6 },
          { loai: 'cay-xanh', cx: 13.1, cy: 1.4, w: 0.9, d: 0.9 },
          { loai: 'cay-xanh', cx: 13.1, cy: 8.1, w: 0.9, d: 0.9 },
        ],
        nhanKhu: [
          { nhan: 'PHÒNG HỌP TẦNG 2', x: 8.2, y: 2.15 },
          { nhan: 'MÀN HÌNH TRÌNH CHIẾU (CNTT)', x: 2.8, y: 7.75 },
        ],
        viTriMay: [
          {
            khopTen: ['phòng họp', 'trình chiếu', 'màn hình'],
            x: 2.35,
            y: 4.9,
            w: 1.9,
            d: 1.1,
            huongQuay: -90,
            kieuBan: 'lanh-dao',
            congLanCad: 'T2.SW02.45',
            moTaGocCad: 'Bàn điều khiển màn hình trình chiếu Phòng họp Tầng 2 (Windows 10 Pro) · Quay hướng Đông về phía bàn họp',
          },
        ],
      };
    }
    if (p.includes('thông tin')) {
      return {
        rw: 15,
        rd: 10.5,
        trucCadPhong: 'Trục 10–11 · C–B (Tầng 1 · Cạnh Quầy Hướng dẫn · Kiosk Thông tin)',
        huongHanhLang: 'Đặt ngay sát bên phải Quầy Hướng dẫn tại Sảnh chính Tầng 1 để bệnh nhân tra cứu thông tin',
        loaiSan: 'gach-y-te',
        vachNoiBo: [{ x1: 1.4, y1: 5.4, x2: 7.4, y2: 5.4, cao: 1.12, loai: 'quay' }],
        cuaSo: [],
        cuaRaVao: [],
        noiThat: [
          { loai: 'cay-xanh', cx: 1.4, cy: 1.8, w: 1.0, d: 1.0 },
          { loai: 'cay-xanh', cx: 13.6, cy: 1.8, w: 1.0, d: 1.0 },
          { loai: 'ghe-cho', cx: 4.4, cy: 8.6, w: 4.2, d: 0.95 },
        ],
        nhanKhu: [
          { nhan: 'QUẦY HƯỚNG DẪN TẦNG 1', x: 4.4, y: 2.3 },
          { nhan: 'KIOSK THÔNG TIN', x: 10.6, y: 8.1 },
        ],
        viTriMay: [
          { khopTen: ['thông tin', 'kiosk'], x: 10.6, y: 5.3, w: 2.0, d: 1.2, huongQuay: 180, kieuBan: 'rack', congLanCad: 'T1.SW03.10', moTaGocCad: 'Trụ Kiosk tra cứu thông tin · Đặt ngay bên cạnh Quầy Hướng dẫn Sảnh chính Tầng 1' },
        ],
      };
    }
    if (p.includes('bốc số') || p.includes('kiosk')) {
      return {
        rw: 14,
        rd: 10,
        trucCadPhong: 'Trục 12–13 · C–B (Tầng 1 · Ngay cửa Lối vào chính · Kiosk Bốc số)',
        huongHanhLang: 'Đặt ngay sau cửa kính Lối vào chính Tầng 1 · Bước vào cửa bốc số thứ tự rồi tới Quầy Tiếp nhận',
        loaiSan: 'gach-y-te',
        vachNoiBo: [],
        cuaSo: [{ canh: 'bac', tu: 1.8, den: 12.2 }],
        cuaRaVao: [{ canh: 'tay', viTri: 7.6, rong: 2.2 }],
        noiThat: [
          { loai: 'cay-xanh', cx: 1.6, cy: 1.6, w: 1.0, d: 1.0 },
          { loai: 'cay-xanh', cx: 12.4, cy: 1.6, w: 1.0, d: 1.0 },
          { loai: 'ghe-cho', cx: 7.0, cy: 2.0, w: 5.4, d: 1.0 },
        ],
        nhanKhu: [
          { nhan: 'LỐI VÀO CHÍNH · KIOSK BỐC SỐ', x: 8.4, y: 8.0 },
        ],
        viTriMay: [
          { khopTen: ['bốc số', 'kiosk'], x: 7.0, y: 5.4, w: 2.0, d: 1.2, huongQuay: 180, kieuBan: 'rack', congLanCad: 'T1.SW03.09', moTaGocCad: 'Trụ Kiosk bốc số thứ tự tự động · Ngay sau cửa kính Lối vào chính Tầng 1' },
        ],
      };
    }
    // Giữ nguyên hướng mặt bằng Tầng 2 (Bắc = Phòng Server sau vách kính, Đông = Cửa ra vào + Bàn kỹ thuật + 2 bàn Phó phòng,
    // Tây = Dãy 4 bàn IT Hành chính 1..4, góc Tây-Nam khuyết chữ L khớp đúng bản vẽ DWG 61.7..65.15 × 20.65..31.75)
    return {
      rw: 9.6,
      rd: 15.6,
      trucCadPhong: 'Trục 10.5–11 · E–C (Tầng 2 · 1 P. Server phía Bắc sau vách kính & 1 P. CNTT chữ L phía Nam)',
      huongHanhLang: 'Hành lang Tầng 2 phía Bắc & cửa ra vào phía Đông — giữ nguyên 100% hướng mặt bằng tầng',
      loaiSan: 'ky-thuat',
      maChiaKhoaCad: 'T2-137 · T2-69/70',
      maTuDienCad: 'DB-T2-IT',
      khuLoiKetCau: [{ x1: 0, y1: 11.2, x2: 2.8, y2: 15.6 }],
      vachNoiBo: [
        // Vách kính ngăn Phòng Server (phía Bắc) với Phòng CNTT (phía Nam), chừa cửa kính mở ở x = 6.9..8.2
        { x1: 0.08, y1: 4.0, x2: 6.9, y2: 4.0, cao: 2.55, loai: 'kinh' },
        { x1: 8.2, y1: 4.0, x2: 9.52, y2: 4.0, cao: 2.55, loai: 'kinh' },
      ],
      cuaSo: [
        { canh: 'bac', tu: 1.4, den: 8.2 },
        { canh: 'nam', tu: 3.8, den: 8.4 },
      ],
      cuaRaVao: [{ canh: 'dong', viTri: 4.4, rong: 1.45 }],
      noiThat: [
        { loai: 'tu-server', cx: 2.2, cy: 1.5, w: 1.4, d: 1.1 },
        { loai: 'tu-server', cx: 4.8, cy: 1.5, w: 1.4, d: 1.1 },
        { loai: 'tu-server', cx: 7.4, cy: 1.5, w: 1.4, d: 1.1 },
        { loai: 'tu-ho-so', cx: 3.3, cy: 13.4, w: 0.72, d: 2.2 },
      ],
      nhanKhu: [
        { nhan: 'PHÒNG SERVER (T2-69/70)', x: 4.8, y: 3.05 },
        { nhan: 'PHÒNG CNTT (T2-137)', x: 4.8, y: 7.75 },
        { nhan: 'KHU PHÓ PHÒNG', x: 5.55, y: 12.85 },
      ],
      viTriMay: [
        { khopTen: ['hành chính 1'], x: 1.35, y: 5.1, w: 1.55, d: 0.95, huongQuay: -90, kieuBan: 'ban-may', congLanCad: 'T2.SW02.44A', moTaGocCad: 'Dãy bàn IT sát tường bên trái (Tây) · Vị trí 1 · Màn hình quay hướng Đông' },
        { khopTen: ['hành chính 2'], x: 1.35, y: 6.8, w: 1.55, d: 0.95, huongQuay: -90, kieuBan: 'ban-may', congLanCad: 'T2.SW02.44B', moTaGocCad: 'Dãy bàn IT sát tường bên trái (Tây) · Vị trí 2 · Màn hình quay hướng Đông' },
        { khopTen: ['hành chính 3'], x: 1.35, y: 8.5, w: 1.55, d: 0.95, huongQuay: -90, kieuBan: 'ban-may', congLanCad: 'T2.SW02.44C', moTaGocCad: 'Dãy bàn IT sát tường bên trái (Tây) · Vị trí 3 · Màn hình quay hướng Đông' },
        { khopTen: ['hành chính 4'], x: 1.35, y: 10.2, w: 1.55, d: 0.95, huongQuay: -90, kieuBan: 'ban-may', congLanCad: 'T2.SW02.44D', moTaGocCad: 'Dãy bàn IT sát tường bên trái (Tây) · Vị trí 4 · Màn hình quay hướng Đông' },
        { khopTen: ['mini pc', 'dự phòng'], x: 8.25, y: 7.1, w: 1.55, d: 0.95, huongQuay: 90, kieuBan: 'rack', congLanCad: 'T2.SW02.44E', moTaGocCad: 'Bàn kỹ thuật ngay cạnh cửa ra vào (tường Đông) · Màn hình quay hướng Tây' },
        { khopTen: ['phó phòng 1'], x: 8.25, y: 11.9, w: 1.75, d: 1.0, huongQuay: 90, kieuBan: 'lanh-dao', congLanCad: 'T2.SW02.43A', moTaGocCad: 'Góc Phó phòng sát tường Đông, hướng về cửa sổ Nam · Màn hình quay hướng Tây' },
        { khopTen: ['phó phòng 2'], x: 8.25, y: 13.9, w: 1.75, d: 1.0, huongQuay: 90, kieuBan: 'lanh-dao', congLanCad: 'T2.SW02.43B', moTaGocCad: 'Góc Phó phòng sát cửa sổ Nam & tường Đông · Màn hình quay hướng Tây' },
      ],
    };
  }

  // ================= TẦNG 2 — PHÒNG TÀI CHÍNH - KẾ TOÁN (t2-it-hc-bgd-vip.png: T2.SW03.16..24 & Quầy thu T2) =================
  if (maKhoaPhong === 'PTCKT') {
    if (p.includes('quầy thu')) {
      return {
        rw: 18,
        rd: 11,
        trucCadPhong: 'Trục 7–8 · B–C (Tầng 2 · Quầy thu Tầng 2)',
        huongHanhLang: 'Dãy 4 cửa Quầy thu ngân Tầng 2 hướng về Khu Khám 2–3',
        loaiSan: 'gach-y-te',
        vachNoiBo: [{ x1: 1.6, y1: 5.4, x2: 16.4, y2: 5.4, cao: 1.12, loai: 'quay' }],
        cuaSo: [],
        cuaRaVao: [{ canh: 'tay', viTri: 2.2, rong: 1.5 }],
        noiThat: [
          { loai: 'tu-ho-so', cx: 9.0, cy: 1.1, w: 7.6, d: 0.9 },
          { loai: 'ghe-cho', cx: 5.2, cy: 8.6, w: 4.0, d: 0.95 },
          { loai: 'ghe-cho', cx: 12.8, cy: 8.6, w: 4.0, d: 0.95 },
        ],
        nhanKhu: [
          { nhan: 'QUẦY THU NGÂN TẦNG 2 & TRỰC ĐÊM', x: 9.0, y: 2.4 },
          { nhan: 'HÀNH LANG CHỜ THANH TOÁN', x: 9.0, y: 10.2 },
        ],
        viTriMay: [
          { khopTen: ['2-1'], x: 3.3, y: 4.3, w: 2.1, d: 1.1, huongQuay: 180, kieuBan: 'quay', congLanCad: 'T2.SW01.17', moTaGocCad: 'Quầy thu Tầng 2 · Cửa số 1' },
          { khopTen: ['2-2'], x: 7.1, y: 4.3, w: 2.1, d: 1.1, huongQuay: 180, kieuBan: 'quay', congLanCad: 'T2.SW01.18', moTaGocCad: 'Quầy thu Tầng 2 · Cửa số 2' },
          { khopTen: ['2-3'], x: 10.9, y: 4.3, w: 2.1, d: 1.1, huongQuay: 180, kieuBan: 'quay', congLanCad: 'T2.SW02.26', moTaGocCad: 'Quầy thu Tầng 2 · Cửa số 3' },
          { khopTen: ['trực đêm'], x: 14.7, y: 4.3, w: 2.1, d: 1.1, huongQuay: 180, kieuBan: 'quay', congLanCad: 'T2.SW02.27', moTaGocCad: 'Quầy thu Trực đêm · Cửa góc phải sát hành lang' },
        ],
      };
    }
    return taoKhuonVanPhongHanhChinh({
      tenPhongNgan: 'Phòng Tài chính - Kế toán (P. Tài chính T2.SW03.11–25)',
      trucCad: 'Trục 12.2–13.5 · F–E (Tầng 2)',
      prefixLan: 'T2.SW03',
      startPort: 16,
      soMay: 8,
    });
  }

  // ================= TẦNG 2 — BAN GIÁM ĐỐC (z-t2-far-east-bgd-vip.png: P. Họp T2.SW03.03, P. GĐ T2.SW03.06, P. PGĐ T2.SW03.07 & .26) =================
  if (maKhoaPhong === 'PBGD') {
    if (p.includes('phó giám đốc')) {
      return {
        rw: 18,
        rd: 12,
        trucCadPhong: 'Trục 13.5–15 · D–F (Tầng 2 · Cụm Phòng Phó Giám đốc)',
        huongHanhLang: '3 phòng Phó Giám đốc ngăn vách kính độc lập dọc tường cửa sổ phía Bắc',
        loaiSan: 'go-lanh-dao',
        vachNoiBo: [
          { x1: 6.0, y1: 0.2, x2: 6.0, y2: 8.6, cao: 2.6, loai: 'kinh' },
          { x1: 12.0, y1: 0.2, x2: 12.0, y2: 8.6, cao: 2.6, loai: 'kinh' },
        ],
        cuaSo: [
          { canh: 'bac', tu: 1.2, den: 4.8 },
          { canh: 'bac', tu: 7.2, den: 10.8 },
          { canh: 'bac', tu: 13.2, den: 16.8 },
        ],
        cuaRaVao: [{ canh: 'tay', viTri: 9.4, rong: 1.6 }],
        noiThat: [
          { loai: 'tu-ho-so', cx: 3.0, cy: 0.9, w: 2.8, d: 0.75 },
          { loai: 'tu-ho-so', cx: 9.0, cy: 0.9, w: 2.8, d: 0.75 },
          { loai: 'tu-ho-so', cx: 15.0, cy: 0.9, w: 2.8, d: 0.75 },
          { loai: 'sofa', cx: 3.0, cy: 7.4, w: 2.4, d: 0.95 },
          { loai: 'sofa', cx: 9.0, cy: 7.4, w: 2.4, d: 0.95 },
          { loai: 'sofa', cx: 15.0, cy: 7.4, w: 2.4, d: 0.95 },
        ],
        nhanKhu: [
          { nhan: 'P. PHÓ GIÁM ĐỐC 1', x: 3.0, y: 9.6 },
          { nhan: 'P. PHÓ GIÁM ĐỐC 2', x: 9.0, y: 9.6 },
          { nhan: 'P. PHÓ GIÁM ĐỐC 3', x: 15.0, y: 9.6 },
        ],
        viTriMay: [
          { khopTen: ['1'], x: 3.0, y: 3.6, w: 2.3, d: 1.25, huongQuay: 180, kieuBan: 'lanh-dao', congLanCad: 'T2.SW03.07', moTaGocCad: 'Phòng Phó Giám đốc 1 · Bàn lãnh đạo quay mặt về sảnh tiếp khách' },
          { khopTen: ['2'], x: 9.0, y: 3.6, w: 2.3, d: 1.25, huongQuay: 180, kieuBan: 'lanh-dao', congLanCad: 'T2.SW03.26', moTaGocCad: 'Phòng Phó Giám đốc 2 · Bàn lãnh đạo trung tâm' },
          { khopTen: ['3'], x: 15.0, y: 3.6, w: 2.3, d: 1.25, huongQuay: 180, kieuBan: 'lanh-dao', congLanCad: 'T2.SW03.28', moTaGocCad: 'Phòng Phó Giám đốc 3 · Bàn lãnh đạo góc Đông' },
        ],
      };
    }
    // Phòng Giám đốc (z-t2-far-east-bgd-vip.png: P. Họp T2.SW03.03 + P. Giám đốc T2.SW03.06, Trục 12–14 · D–E)
    return {
      rw: 16,
      rd: 12,
      trucCadPhong: 'Trục 13–14 · D–E (Tầng 2 · Phòng Giám đốc)',
      huongHanhLang: 'Bàn Giám đốc góc trang trọng phía Bắc · Khu bàn họp & tiếp khách phía Nam',
      loaiSan: 'go-lanh-dao',
      vachNoiBo: [],
      cuaSo: [
        { canh: 'bac', tu: 2.0, den: 6.4 },
        { canh: 'bac', tu: 9.6, den: 14.0 },
      ],
      cuaRaVao: [{ canh: 'tay', viTri: 8.6, rong: 1.6 }],
      noiThat: [
        { loai: 'tu-ho-so', cx: 8.0, cy: 0.9, w: 4.8, d: 0.8 },
        { loai: 'cay-xanh', cx: 1.4, cy: 1.4, w: 0.95, d: 0.95 },
        { loai: 'cay-xanh', cx: 14.6, cy: 1.4, w: 0.95, d: 0.95 },
        { loai: 'ban-hop', cx: 5.2, cy: 8.6, w: 4.2, d: 1.8 },
        { loai: 'sofa', cx: 12.2, cy: 8.6, w: 3.2, d: 1.1 },
      ],
      nhanKhu: [
        { nhan: 'KHU LÀM VIỆC GIÁM ĐỐC', x: 8.0, y: 6.1 },
        { nhan: 'BÀN HỌP GIAO BAN', x: 5.2, y: 10.9 },
        { nhan: 'KHU TIẾP KHÁCH', x: 12.2, y: 10.9 },
      ],
      viTriMay: [
        { x: 8.0, y: 3.3, w: 3.0, d: 1.5, huongQuay: 180, kieuBan: 'lanh-dao', congLanCad: 'T2.SW03.06', moTaGocCad: 'Trung tâm Phòng Giám đốc · Bàn điều hành quay mặt về khu tiếp khách' },
      ],
    };
  }

  // ================= TẦNG 2 — CÁC PHÒNG HÀNH CHÍNH & KHO (Khớp 100% lớp TEN DIEU CHINH DWG) =================
  if (maKhoaPhong === 'PQTTB') {
    if (p.includes('kho')) {
      return {
        rw: 14, rd: 10, trucCadPhong: 'Trục 12.2–13.5 · F–E (Tầng 2 · Phía trên Kế toán · Kho VTYT)', huongHanhLang: 'Kệ vật tư y tế dọc tường Bắc & Đông · Bàn kiểm kê sát cửa',
        loaiSan: 'ky-thuat', vachNoiBo: [], cuaSo: [], cuaRaVao: [{ canh: 'tay', viTri: 6.4, rong: 1.6 }],
        noiThat: [
          { loai: 'tu-thuoc', cx: 5.0, cy: 1.3, w: 6.2, d: 1.1 },
          { loai: 'tu-thuoc', cx: 12.4, cy: 4.6, w: 1.1, d: 5.8 },
          { loai: 'ban-lab', cx: 6.8, cy: 5.2, w: 3.6, d: 1.3 },
        ],
        nhanKhu: [{ nhan: 'KHO VẬT TƯ Y TẾ · BÀN KIỂM KÊ', x: 7.0, y: 9.0 }],
        viTriMay: [{ x: 3.8, y: 7.2, w: 2.1, d: 1.1, huongQuay: 0, kieuBan: 'ban-may', congLanCad: 'T2.SW03.46', moTaGocCad: 'Bàn xuất nhập Kho VTYT · Cạnh cửa ra vào hành lang' }],
      };
    }
    return taoKhuonVanPhongHanhChinh({ tenPhongNgan: 'Phòng Quản trị thiết bị - VTYT', trucCad: 'Trục 12.2–13.5 · F–E (Tầng 2 · Phía trên Kế toán)', prefixLan: 'T2.SW03', startPort: 45, soMay: 8 });
  }
  if (maKhoaPhong === 'PKHTH') {
    if (p.includes('kho')) {
      return {
        rw: 14, rd: 10, trucCadPhong: 'Trục 11.5–12 · E–D (Tầng 2 · Sát Quầy Tiếp · Kho hồ sơ KHTH)', huongHanhLang: 'Hệ kệ lưu trữ bệnh án song song · Bàn tra cứu góc cửa',
        loaiSan: 'gach-y-te', vachNoiBo: [], cuaSo: [], cuaRaVao: [{ canh: 'tay', viTri: 6.6, rong: 1.5 }],
        noiThat: [
          { loai: 'tu-ho-so', cx: 7.6, cy: 1.4, w: 8.0, d: 1.0 },
          { loai: 'tu-ho-so', cx: 7.6, cy: 3.8, w: 8.0, d: 1.0 },
          { loai: 'tu-ho-so', cx: 12.6, cy: 7.2, w: 1.0, d: 3.8 },
        ],
        nhanKhu: [{ nhan: 'KHO HỒ SƠ BỆNH ÁN LƯU TRỮ', x: 7.4, y: 9.1 }],
        viTriMay: [{ x: 4.4, y: 7.2, w: 2.1, d: 1.1, huongQuay: 0, kieuBan: 'ban-may', congLanCad: 'T2.SW03.35', moTaGocCad: 'Bàn tra cứu & nhập kho hồ sơ lưu trữ · Sát cửa ra vào' }],
      };
    }
    return taoKhuonVanPhongHanhChinh({ tenPhongNgan: 'Phòng Kế hoạch tổng hợp', trucCad: 'Trục 11.5–12 · E–D (Tầng 2 · Sát Quầy Tiếp)', prefixLan: 'T2.SW03', startPort: 35, soMay: 6 });
  }
  if (maKhoaPhong === 'PHCQT') {
    return taoKhuonVanPhongHanhChinh({ tenPhongNgan: 'Phòng Tổ chức - Hành chính', trucCad: 'Trục 12–12.7 · G–F (Tầng 2)', prefixLan: 'T2.SW03', startPort: 28, soMay: 4 });
  }
  if (maKhoaPhong === 'PQLCL') {
    return taoKhuonVanPhongHanhChinh({ tenPhongNgan: 'Phòng Quản lý chất lượng', trucCad: 'Trục 11.4–11.7 · G–F (Tầng 2 · Dải Bắc)', prefixLan: 'T2.SW03', startPort: 40, soMay: 4 });
  }
  if (maKhoaPhong === 'PDD') {
    return taoKhuonVanPhongHanhChinh({ tenPhongNgan: 'Phòng Điều dưỡng', trucCad: 'Trục 9–9.5 · G–F (Tầng 2 · Dải Bắc bên trái Trực lãnh đạo)', prefixLan: 'T2.SW03', startPort: 27, soMay: 3 });
  }
  if (maKhoaPhong === 'PCSKH') {
    if (p.includes('tiếp nhận')) {
      return {
        rw: 14, rd: 10, trucCadPhong: 'Trục 10–10.5 · G–F (Tầng 2 · Dải Bắc · P. Chăm sóc khách hàng)', huongHanhLang: 'Dải Hành chính Bắc kế Phòng Trực lãnh đạo · Khu tiếp nhận CSKH',
        loaiSan: 'gach-y-te', vachNoiBo: [{ x1: 3.4, y1: 5.4, x2: 10.6, y2: 5.4, cao: 1.12, loai: 'quay' }],
        cuaSo: [{ canh: 'bac', tu: 2.5, den: 11.5 }], cuaRaVao: [{ canh: 'tay', viTri: 7.4, rong: 1.5 }],
        noiThat: [{ loai: 'sofa', cx: 7.0, cy: 8.2, w: 3.6, d: 1.0 }, { loai: 'cay-xanh', cx: 1.4, cy: 1.4, w: 0.9, d: 0.9 }],
        nhanKhu: [{ nhan: 'QUẦY TIẾP NHẬN CHĂM SÓC KHÁCH HÀNG', x: 7.0, y: 1.6 }],
        viTriMay: [{ x: 7.0, y: 4.3, w: 2.4, d: 1.15, huongQuay: 180, kieuBan: 'quay', congLanCad: 'T2.SW02.41', moTaGocCad: 'Quầy tiếp nhận khách hàng · Dải Hành chính Bắc Tầng 2 (T2.SW02.41)' }],
      };
    }
    return taoKhuonVanPhongHanhChinh({ tenPhongNgan: 'Phòng Chăm sóc khách hàng', trucCad: 'Trục 10–10.5 · G–F (Tầng 2 · Dải Bắc)', prefixLan: 'T2.SW02', startPort: 41, soMay: 3 });
  }
  if (maKhoaPhong === 'PKHDV') {
    return taoKhuonVanPhongHanhChinh({ tenPhongNgan: 'Phòng Phát triển dịch vụ', trucCad: 'Trục 11–11.4 · G–F (Tầng 2 · Dải Bắc)', prefixLan: 'T2.SW03', startPort: 47, soMay: 4 });
  }
  if (maKhoaPhong === 'PTTR') {
    return taoKhuonVanPhongHanhChinh({ tenPhongNgan: 'Ban Thanh tra - Kiểm tra', trucCad: 'Trục 11.7–12 · G–F (Tầng 2 · Dải Bắc sát Tổ chức HC)', prefixLan: 'T2.SW03', startPort: 42, soMay: 2 });
  }

  // ================= TẦNG 3 — KHOA PHẪU THUẬT - GÂY MÊ HỒI SỨC (t3-phauthuat-ksnk.png) =================
  if (maKhoaPhong === 'KGM') {
    if (p.includes('phòng mổ') || p.includes('pm')) {
      return {
        rw: 20,
        rd: 14,
        trucCadPhong: 'Trục 1–4 · B–G (Tầng 3 · Khu 5 Phòng mổ áp lực dương)',
        huongHanhLang: 'Hành lang vô trùng ở giữa · Các máy tính gắn đúng góc tường chì theo CAD',
        loaiSan: 'vo-trung',
        vachNoiBo: [
          // 5 buồng Phòng mổ chia ô lưới giống hệt t3-phauthuat-ksnk.png!
          { x1: 6.8, y1: 0.2, x2: 6.8, y2: 6.2, cao: 2.75, loai: 'vach' },
          { x1: 13.2, y1: 0.2, x2: 13.2, y2: 6.2, cao: 2.75, loai: 'vach' },
          { x1: 0.2, y1: 6.2, x2: 19.8, y2: 6.2, cao: 2.75, loai: 'vach' },
          { x1: 0.2, y1: 8.2, x2: 19.8, y2: 8.2, cao: 2.75, loai: 'vach' },
          { x1: 9.8, y1: 8.2, x2: 9.8, y2: 13.8, cao: 2.75, loai: 'vach' },
        ],
        cuaSo: [],
        cuaRaVao: [{ canh: 'tay', viTri: 6.4, rong: 1.7 }],
        noiThat: [
          // 5 bàn mổ trung tâm + đèn mổ LED tròn trong 5 phòng mổ (PM2, PM3, PM4, PM5, PM9)
          { loai: 'ban-mo', cx: 3.1, cy: 3.1, w: 2.4, d: 1.2 },
          { loai: 'ban-mo', cx: 10.0, cy: 3.1, w: 2.4, d: 1.2 },
          { loai: 'ban-mo', cx: 16.5, cy: 3.1, w: 2.4, d: 1.2 },
          { loai: 'ban-mo', cx: 4.8, cy: 11.0, w: 2.4, d: 1.2 },
          { loai: 'ban-mo', cx: 14.8, cy: 11.0, w: 2.4, d: 1.2 },
        ],
        nhanKhu: [
          { nhan: 'PHÒNG MỔ 2 (ỐP CHÌ)', x: 2.8, y: 1.1 },
          { nhan: 'PHÒNG MỔ 3', x: 10.0, y: 1.1 },
          { nhan: 'PHÒNG MỔ 4', x: 16.8, y: 1.1 },
          { nhan: 'HÀNH LANG VÔ TRÙNG', x: 10.0, y: 7.2 },
          { nhan: 'PHÒNG MỔ 5 (ỐP CHÌ)', x: 3.4, y: 13.0 },
          { nhan: 'PHÒNG MỔ 9', x: 16.4, y: 13.0 },
        ],
        viTriMay: [
          { khopTen: ['mổ 2'], x: 5.55, y: 4.5, w: 1.45, d: 0.9, huongQuay: 90, kieuBan: 'rack', congLanCad: 'T3.SW02.11', moTaGocCad: 'Phòng mổ 2 · Góc tường Đông cạnh cửa P. Chuẩn bị' },
          { khopTen: ['mổ 3'], x: 10.0, y: 5.1, w: 1.55, d: 0.9, huongQuay: 180, kieuBan: 'rack', congLanCad: 'T3.SW02.10', moTaGocCad: 'Phòng mổ 3 · Áp tường Nam giáp Hành lang vô trùng' },
          { khopTen: ['mổ 4'], x: 14.4, y: 4.5, w: 1.45, d: 0.9, huongQuay: -90, kieuBan: 'rack', congLanCad: 'T3.SW02.08', moTaGocCad: 'Phòng mổ 4 · Góc tường Tây gần hành lang sạch' },
          { khopTen: ['mổ 5'], x: 8.55, y: 11.0, w: 1.45, d: 0.9, huongQuay: 90, kieuBan: 'rack', congLanCad: 'T3.SW02.09', moTaGocCad: 'Phòng mổ 5 (ốp chì) · Áp vách chung phía Đông (đối lưng PM9)' },
          { khopTen: ['mổ 9'], x: 11.05, y: 11.0, w: 1.45, d: 0.9, huongQuay: -90, kieuBan: 'rack', congLanCad: 'T3.SW02.05', moTaGocCad: 'Phòng mổ 9 · Áp vách chung phía Tây (đối lưng PM5)' },
        ],
      };
    }
    // Hành chính & Chuẩn bị mổ (t3-duoc-san.png: P. Chuẩn bị mổ + Quầy T3.SW02.17..19 + P. Trưởng khoa T3.SW02.20)
    return {
      rw: 18,
      rd: 12.5,
      trucCadPhong: 'Trục 5–9 · C–F (Tầng 3 · Chuẩn bị mổ & Hành chính GMHS)',
      huongHanhLang: 'P. Chuẩn bị mổ phía Bắc · Quầy trực dọc phía Tây · P. Trưởng khoa & Hành chính phía Nam',
      loaiSan: 'vo-trung',
      vachNoiBo: [
        { x1: 0.4, y1: 5.6, x2: 17.6, y2: 5.6, cao: 2.45, loai: 'kinh' },
        { x1: 9.8, y1: 5.6, x2: 9.8, y2: 12.2, cao: 2.5, loai: 'vach' },
        { x1: 4.8, y1: 6.4, x2: 4.8, y2: 11.2, cao: 1.12, loai: 'quay' },
      ],
      cuaSo: [{ canh: 'bac', tu: 2.0, den: 16.0 }],
      cuaRaVao: [{ canh: 'tay', viTri: 7.4, rong: 1.8 }],
      noiThat: [
        { loai: 'giuong-benh', cx: 3.4, cy: 2.2, w: 2.2, d: 1.05 },
        { loai: 'giuong-benh', cx: 7.4, cy: 2.2, w: 2.2, d: 1.05 },
        { loai: 'giuong-benh', cx: 11.4, cy: 2.2, w: 2.2, d: 1.05 },
        { loai: 'giuong-benh', cx: 15.2, cy: 2.2, w: 2.2, d: 1.05 },
        { loai: 'tu-ho-so', cx: 17.0, cy: 8.8, w: 0.9, d: 3.2 },
      ],
      nhanKhu: [
        { nhan: 'PHÒNG CHUẨN BỊ MỔ & HỒI TỈNH', x: 9.0, y: 4.6 },
        { nhan: 'QUẦY ĐIỀU HÀNH PHẪU THUẬT', x: 7.2, y: 11.4 },
        { nhan: 'P. TRƯỞNG KHOA & HÀNH CHÍNH', x: 13.8, y: 11.4 },
      ],
      viTriMay: [
        { khopTen: ['chờ mổ'], x: 14.8, y: 4.4, w: 1.9, d: 1.0, huongQuay: 0, kieuBan: 'quay', congLanCad: 'T3.SW02.17', moTaGocCad: 'Phòng Chờ mổ · Bàn theo dõi quay mặt về dãy giường chuẩn bị mổ' },
        { khopTen: ['quầy 1'], x: 6.2, y: 7.5, w: 2.0, d: 1.15, huongQuay: -90, kieuBan: 'quay', congLanCad: 'T3.SW02.18', moTaGocCad: 'Quầy trực GMHS 1 · Dãy quầy dọc hướng hành lang vô trùng' },
        { khopTen: ['quầy 2'], x: 6.2, y: 10.1, w: 2.0, d: 1.15, huongQuay: -90, kieuBan: 'quay', congLanCad: 'T3.SW02.19', moTaGocCad: 'Quầy trực GMHS 2 · Cạnh cửa P. Hồi tỉnh' },
        { khopTen: ['trưởng khoa'], x: 13.4, y: 7.4, w: 2.2, d: 1.2, huongQuay: 180, kieuBan: 'lanh-dao', congLanCad: 'T3.SW02.20', moTaGocCad: 'Phòng Trưởng khoa Phẫu thuật - GMHS · Quay mặt về bàn hành chính' },
        { khopTen: ['hành chính'], x: 13.4, y: 10.2, w: 2.0, d: 1.1, huongQuay: 0, kieuBan: 'ban-may', congLanCad: 'T3.SW02.22', moTaGocCad: 'Bàn Hành chính tổng hợp lịch mổ · Hướng mặt vào phòng' },
      ],
    };
  }

  // ================= TẦNG 3 — KHOA KIỂM SOÁT NHIỄM KHUẨN (TIẾP LIỆU THANH TRÙNG — TRỤC 1–4, B–A, T3.SW02.01..02) =================
  if (maKhoaPhong === 'KKS') {
    return {
      rw: 18,
      rd: 11,
      trucCadPhong: 'Tầng 3 · Trục 1–4 · B–A (Tiếp liệu thanh trùng)',
      huongHanhLang: 'Quy trình 1 chiều Tây → Đông: Rửa phân loại → Đóng gói tiệt khuẩn → Kho tiệt trùng',
      loaiSan: 'vo-trung',
      vachNoiBo: [
        { x1: 6.0, y1: 0.2, x2: 6.0, y2: 10.6, cao: 2.5, loai: 'kinh' },
        { x1: 12.2, y1: 0.2, x2: 12.2, y2: 10.6, cao: 2.5, loai: 'kinh' },
      ],
      cuaSo: [{ canh: 'bac', tu: 1.5, den: 16.5 }],
      cuaRaVao: [{ canh: 'tay', viTri: 7.8, rong: 1.6 }],
      noiThat: [
        { loai: 'ban-lab', cx: 3.0, cy: 3.2, w: 4.0, d: 1.5 },
        { loai: 'ban-lab', cx: 9.1, cy: 6.2, w: 4.2, d: 1.6 },
        { loai: 'tu-thuoc', cx: 15.2, cy: 2.2, w: 4.2, d: 1.2 },
        { loai: 'tu-thuoc', cx: 15.2, cy: 5.2, w: 4.2, d: 1.2 },
      ],
      nhanKhu: [
        { nhan: 'KHU RỬA · PHÂN LOẠI', x: 3.0, y: 9.8 },
        { nhan: 'KHU ĐÓNG GÓI TIỆT KHUẨN', x: 9.1, y: 9.8 },
        { nhan: 'KHO TIỆT TRÙNG', x: 15.2, y: 9.8 },
      ],
      viTriMay: [
        { khopTen: ['1'], x: 9.0, y: 2.8, w: 2.0, d: 1.1, huongQuay: 180, kieuBan: 'ban-may', congLanCad: 'T3.SW02.01', moTaGocCad: 'Khu Đóng gói tiệt khuẩn · Bàn hành chính 1' },
        { khopTen: ['2'], x: 15.0, y: 8.2, w: 2.0, d: 1.1, huongQuay: 0, kieuBan: 'ban-may', congLanCad: 'T3.SW02.02', moTaGocCad: 'Cửa cấp phát Kho Tiệt trùng · Bàn hành chính 2' },
      ],
    };
  }

  // ================= TẦNG 3 — KHOA DƯỢC (t3-duoc-san.png: KHO CHẴN, KHO LẺ, P. HÀNH CHÍNH & CẤP PHÁT T3.SW02.14..16) =================
  if (maKhoaPhong === 'KDU') {
    if (p.includes('lãnh đạo') || p.includes('hành chính')) {
      return taoKhuonVanPhongHanhChinh({
        tenPhongNgan: 'Hành chính & Lãnh đạo Khoa Dược (T3.SW02.14–16)',
        trucCad: 'Trục 8–10 · F–G (Tầng 3 · Khoa Dược)',
        prefixLan: 'T3.SW02',
        startPort: 14,
        soMay: 3,
      });
    }
    return {
      rw: 19,
      rd: 12,
      trucCadPhong: 'Trục 7–10.3 · G–F (Tầng 3 · Kho Chẵn, Kho Lẻ & Cấp phát nội trú)',
      huongHanhLang: 'Kho Chẵn & Kho Lẻ bên Tây · Cửa Cấp phát thuốc nội trú bên Đông',
      loaiSan: 'gach-y-te',
      vachNoiBo: [
        { x1: 11.4, y1: 0.2, x2: 11.4, y2: 11.4, cao: 2.55, loai: 'vach' },
        { x1: 11.4, y1: 5.8, x2: 18.4, y2: 5.8, cao: 1.15, loai: 'quay' },
      ],
      cuaSo: [{ canh: 'bac', tu: 2.0, den: 17.0 }],
      cuaRaVao: [{ canh: 'tay', viTri: 8.6, rong: 1.7 }],
      noiThat: [
        { loai: 'tu-thuoc', cx: 3.4, cy: 2.0, w: 4.8, d: 1.1 },
        { loai: 'tu-thuoc', cx: 3.4, cy: 5.0, w: 4.8, d: 1.1 },
        { loai: 'tu-thuoc', cx: 8.8, cy: 2.0, w: 3.8, d: 1.1 },
        { loai: 'tu-thuoc', cx: 8.8, cy: 5.0, w: 3.8, d: 1.1 },
      ],
      nhanKhu: [
        { nhan: 'KHO CHẴN · KHO LẺ KHOA DƯỢC', x: 5.7, y: 11.0 },
        { nhan: 'CẤP PHÁT THUỐC NỘI TRÚ', x: 15.0, y: 11.0 },
      ],
      viTriMay: [
        { khopTen: ['kho chẵn 1'], x: 3.4, y: 8.4, w: 2.0, d: 1.1, huongQuay: 0, kieuBan: 'ban-may', congLanCad: 'T3.SW02.14A', moTaGocCad: 'Kho Chẵn Khoa Dược · Bàn nhập xuất 1' },
        { khopTen: ['kho chẵn 2'], x: 8.0, y: 8.4, w: 2.0, d: 1.1, huongQuay: 0, kieuBan: 'ban-may', congLanCad: 'T3.SW02.14B', moTaGocCad: 'Kho Lẻ & Kho Chẵn · Bàn kiểm kê 2' },
        { khopTen: ['nội trú 1'], x: 13.6, y: 4.6, w: 2.0, d: 1.1, huongQuay: 180, kieuBan: 'quay', congLanCad: 'T3.SW02.15', moTaGocCad: 'Quầy cấp phát thuốc nội trú 1 · Tường vách Đông (T3.SW02.15)' },
        { khopTen: ['nội trú 2'], x: 16.6, y: 4.6, w: 2.0, d: 1.1, huongQuay: 180, kieuBan: 'quay', congLanCad: 'T3.SW02.16', moTaGocCad: 'Quầy cấp phát thuốc nội trú 2 · Sát hành lang thang máy (T3.SW02.16)' },
      ],
    };
  }

  // ================= TẦNG 3 — KHOA SẢN PHỤ KHOA (t3-duoc-san.png: T3.SW02.28..35) =================
  if (maKhoaPhong === 'KSN') {
    if (p.includes('hành chính')) {
      return taoKhuonVanPhongHanhChinh({
        tenPhongNgan: 'Hành chính & Trưởng khoa Sản (T3.SW02.28–31)',
        trucCad: 'Trục 10–11 · C–E (Tầng 3 · Khoa Sản)',
        prefixLan: 'T3.SW02',
        startPort: 28,
        soMay: 2,
      });
    }
    return taoKhuonQuayTrucThapChuV({
      tang: 3,
      canh: 'phai',
      trucCad: 'Trục 11–14 · C–E (Tầng 3 · Quầy Đ.D Trực Khoa Sản)',
      prefixLan: 'T3.SW02',
      portsQuay: ['T3.SW02.32', 'T3.SW02.33', 'T3.SW02.34', 'T3.SW02.35', 'T3.SW02.36'],
    });
  }

  // ================= TẦNG 4 — TIM MẠCH & CAN THIỆP (DSA) + NỘI TỔNG HỢP (t4-timmach-noi.png) =================
  if (maKhoaPhong === 'KTM') {
    if (p.includes('dsa') || p.includes('can thiệp')) {
      return {
        rw: 18,
        rd: 12,
        trucCadPhong: 'Trục 7–9 · F–G (Tầng 4 · Phòng Chụp & Can thiệp DSA)',
        huongHanhLang: 'Phòng Điều khiển có vách kính chì nhìn thẳng sang Phòng Chụp DSA (T4.SW02.01)',
        loaiSan: 'vo-trung',
        vachNoiBo: [
          { x1: 6.8, y1: 0.2, x2: 6.8, y2: 11.4, cao: 2.7, loai: 'kinh' },
        ],
        cuaSo: [{ canh: 'bac', tu: 1.5, den: 5.5 }],
        cuaRaVao: [{ canh: 'tay', viTri: 8.2, rong: 1.6 }],
        noiThat: [
          // Máy chụp mạch DSA C-arm lớn giữa buồng can thiệp bên phải đúng bản vẽ t4-timmach-noi.png!
          { loai: 'may-cdha', cx: 12.6, cy: 5.2, w: 4.8, d: 2.8 },
          { loai: 'tu-thuoc', cx: 16.8, cy: 9.0, w: 0.9, d: 3.0 },
          { loai: 'man-hinh-tv', cx: 12.6, cy: 0.4, w: 3.6, d: 0.22 },
        ],
        nhanKhu: [
          { nhan: 'P. ĐIỀU KHIỂN DSA', x: 3.4, y: 10.6 },
          { nhan: 'PHÒNG CHỤP & CAN THIỆP MẠCH DSA', x: 12.6, y: 10.6 },
        ],
        viTriMay: [
          { x: 5.0, y: 5.6, w: 2.6, d: 1.25, huongQuay: 90, kieuBan: 'rack', congLanCad: 'T4.SW02.01', moTaGocCad: 'P. Điều khiển DSA · Bàn trạm hướng Đông nhìn xuyên kính chì vào bàn chụp DSA' },
        ],
      };
    }
    return taoKhuonQuayTrucThapChuV({
      tang: 4,
      canh: 'trai',
      trucCad: 'Trục 7–10 · C–E (Tầng 4 · Cánh Trái Khoa Tim mạch)',
      prefixLan: 'T4.SW02',
      portsQuay: ['T4.SW02.02', 'T4.SW02.03', 'T4.SW02.04', 'T4.SW02.05', 'T4.SW02.06'],
    });
  }

  if (maKhoaPhong === 'KNT') {
    return taoKhuonQuayTrucThapChuV({
      tang: 4,
      canh: 'phai',
      trucCad: 'Trục 11–14 · C–E (Tầng 4 · Cánh Phải Khoa Nội tổng quát)',
      prefixLan: 'T4.SW02',
      portsQuay: ['T4.SW02.15', 'T4.SW02.16', 'T4.SW02.17', 'T4.SW02.18', 'T4.SW02.19', 'T4.SW02.14'],
    });
  }

  // ================= TẦNG 5 — KHOA UNG BƯỚU (TRÁI) & KHOA NGOẠI TỔNG HỢP (PHẢI) (t5-ward-suite.png) =================
  if (maKhoaPhong === 'KUB') {
    return taoKhuonQuayTrucThapChuV({
      tang: 5,
      canh: 'trai',
      trucCad: 'Trục 7–10 · C–E (Tầng 5 · Cánh Trái Khoa Ung bướu)',
      coPhongTruongKhoa: true,
      prefixLan: 'T5.SW02',
      portsQuay: ['T5.SW02.02', 'T5.SW02.03', 'T5.SW02.04', 'T5.SW02.05'],
      portTruongKhoa: 'T5.SW02.09',
    });
  }

  if (maKhoaPhong === 'KNK') {
    if (p.includes('hành chính')) {
      return taoKhuonVanPhongHanhChinh({
        tenPhongNgan: 'Hành chính & P. Bác sĩ Khoa Ngoại (T5.SW02.12–14)',
        trucCad: 'Trục 10–11 · C–D (Tầng 5 · Khối Trung tâm)',
        prefixLan: 'T5.SW02',
        startPort: 12,
        soMay: 2,
      });
    }
    return taoKhuonQuayTrucThapChuV({
      tang: 5,
      canh: 'phai',
      trucCad: 'Trục 11–14 · C–E (Tầng 5 · Cánh Phải Khoa Ngoại tổng hợp)',
      prefixLan: 'T5.SW02',
      portsQuay: ['T5.SW02.15', 'T5.SW02.16', 'T5.SW02.17', 'T5.SW02.18', 'T5.SW02.19', 'T5.SW02.10'],
    });
  }

  // ================= TẦNG 6 — LIÊN CHUYÊN KHOA (TRÁI) & KHOA NHI (PHẢI) =================
  if (maKhoaPhong === 'KMH') {
    return taoKhuonQuayTrucThapChuV({
      tang: 6,
      canh: 'trai',
      trucCad: 'Trục 7–10 · C–E (Tầng 6 · Khoa 3CK — Mắt-TMH-RHM)',
      prefixLan: 'T6.SW02',
      portsQuay: ['T6.SW02.02', 'T6.SW02.03', 'T6.SW02.04', 'T6.SW02.05'],
    });
  }

  if (maKhoaPhong === 'KNH') {
    if (p.includes('sơ sinh')) {
      return {
        rw: 16,
        rd: 11,
        trucCadPhong: 'Trục 12–14 · C–D (Tầng 6 · Phòng Sơ sinh)',
        huongHanhLang: 'Khu lồng ấp / nôi sơ sinh sát vách kính · Bàn điều dưỡng trực góc cửa',
        loaiSan: 'vo-trung',
        vachNoiBo: [{ x1: 9.2, y1: 0.2, x2: 9.2, y2: 7.8, cao: 2.35, loai: 'kinh' }],
        cuaSo: [{ canh: 'bac', tu: 2.0, den: 14.0 }],
        cuaRaVao: [{ canh: 'tay', viTri: 8.2, rong: 1.5 }],
        noiThat: [
          { loai: 'giuong-benh', cx: 12.6, cy: 2.2, w: 1.8, d: 1.0 },
          { loai: 'giuong-benh', cx: 12.6, cy: 4.8, w: 1.8, d: 1.0 },
          { loai: 'giuong-benh', cx: 12.6, cy: 7.4, w: 1.8, d: 1.0 },
          { loai: 'tu-thuoc', cx: 1.0, cy: 2.4, w: 0.85, d: 2.4 },
        ],
        nhanKhu: [
          { nhan: 'TRẠM THEO DÕI SƠ SINH', x: 4.6, y: 9.8 },
          { nhan: 'KHU CHĂM SÓC SƠ SINH', x: 12.6, y: 9.8 },
        ],
        viTriMay: [
          { x: 5.4, y: 4.8, w: 2.2, d: 1.15, huongQuay: 90, kieuBan: 'quay', congLanCad: 'T6.SW02.19', moTaGocCad: 'Phòng Sơ sinh · Bàn trực hướng Đông nhìn xuyên vách kính sang khu sơ sinh' },
        ],
      };
    }
    return taoKhuonQuayTrucThapChuV({
      tang: 6,
      canh: 'phai',
      trucCad: 'Trục 11–14 · C–E (Tầng 6 · Cánh Phải Khoa Nhi)',
      prefixLan: 'T6.SW02',
      portsQuay: ['T6.SW02.15', 'T6.SW02.16', 'T6.SW02.17', 'T6.SW02.18'],
    });
  }

  // ================= TẦNG 7 & TẦNG 1 — TRUNG TÂM THẨM MỸ DNC - LA RATIO & ĐƠN VỊ THẬN NHÂN TẠO =================
  if (maKhoaPhong === 'QTM') {
    if (p.includes('tầng 1') || p.includes('tiếp nhận')) {
      return {
        rw: 16.4,
        rd: 10.4,
        trucCadPhong: 'Trục 9–11 · A–B (Tầng 1 · Sảnh chính · Quầy Dịch vụ Thẩm mỹ & Quầy BHYT)',
        huongHanhLang: 'Quầy Dịch vụ Thẩm mỹ bên trái sát thang bộ (Thang 5), kế bên qua cột trụ là Quầy BHYT',
        loaiSan: 'gach-y-te',
        vachNoiBo: [
          // Quầy Dịch vụ Thẩm mỹ bên trái
          { x1: 1.2, y1: 4.9, x2: 7.4, y2: 4.9, cao: 1.12, loai: 'quay' },
          // Cột kết cấu vuông giữa Quầy Thẩm mỹ và Quầy BHYT (khớp ảnh thực tế)
          { x1: 8.6, y1: 0.2, x2: 8.6, y2: 1.35, cao: 3.0, loai: 'vach' },
          // Bàn Quầy BHYT kế bên phải
          { x1: 10.4, y1: 4.9, x2: 14.8, y2: 4.9, cao: 0.92, loai: 'quay' },
        ],
        cuaSo: [
          { canh: 'bac', tu: 1.2, den: 7.2 },
          { canh: 'bac', tu: 9.8, den: 15.2 },
        ],
        cuaRaVao: [{ canh: 'tay', viTri: 7.4, rong: 1.8 }],
        noiThat: [
          { loai: 'cay-xanh', cx: 7.85, cy: 4.55, w: 0.72, d: 0.72 },
          { loai: 'tu-ho-so', cx: 11.4, cy: 1.05, w: 2.1, d: 0.72 },
          { loai: 'ghe-cho', cx: 5.2, cy: 8.4, w: 3.6, d: 0.9 },
          { loai: 'ghe-cho', cx: 12.2, cy: 8.4, w: 3.4, d: 0.9 },
        ],
        nhanKhu: [],
        nhanBuongSan: [
          { nhan: 'Quầy Thẩm mỹ', x: 4.3, y: 6.35 },
          { nhan: 'Quầy BHYT', x: 12.6, y: 6.35, laPhongTrong: true },
        ],
        viTriMay: [
          {
            nhanHienThi: 'Quầy Thẩm mỹ',
            x: 4.3,
            y: 3.7,
            w: 2.3,
            d: 1.1,
            huongQuay: 180,
            kieuBan: 'quay',
            congLanCad: 'T1.SW03.11',
            moTaGocCad: 'Quầy Dịch vụ Thẩm mỹ Tầng 1 · Kế bên là Quầy BHYT',
          },
        ],
      };
    }
    return {
      rw: 18,
      rd: 12,
      trucCadPhong: 'Trục 6–10 · C–E (Tầng 7 · Trung tâm Thẩm mỹ DNC - La Ratio)',
      huongHanhLang: 'Không gian đón tiếp & tư vấn Thẩm mỹ thông suốt · Quầy lễ tân 3 vị trí hướng sảnh chờ',
      loaiSan: 'go-lanh-dao',
      vachNoiBo: [
        { x1: 2.0, y1: 5.4, x2: 15.8, y2: 5.4, cao: 1.12, loai: 'quay' },
      ],
      cuaSo: [{ canh: 'bac', tu: 2.0, den: 16.0 }],
      cuaRaVao: [{ canh: 'tay', viTri: 8.4, rong: 1.7 }],
      noiThat: [
        { loai: 'sofa', cx: 6.2, cy: 9.2, w: 4.6, d: 1.1 },
        { loai: 'sofa', cx: 12.6, cy: 9.2, w: 3.6, d: 1.1 },
        { loai: 'cay-xanh', cx: 1.4, cy: 9.6, w: 0.95, d: 0.95 },
        { loai: 'tu-thuoc', cx: 17.0, cy: 2.6, w: 0.9, d: 2.8 },
      ],
      nhanKhu: [
        { nhan: 'QUẦY LỄ TÂN & TƯ VẤN THẨM MỸ DNC - LA RATIO', x: 9.0, y: 11.1 },
      ],
      viTriMay: [
        { khopTen: ['1'], x: 4.4, y: 4.2, w: 2.1, d: 1.1, huongQuay: 180, kieuBan: 'quay', congLanCad: 'T7.SW02.02', moTaGocCad: 'Quầy Trung tâm Thẩm mỹ · Vị trí 1 hướng sảnh đón khách' },
        { khopTen: ['2'], x: 9.0, y: 4.2, w: 2.1, d: 1.1, huongQuay: 180, kieuBan: 'quay', congLanCad: 'T7.SW02.03', moTaGocCad: 'Quầy Trung tâm Thẩm mỹ · Vị trí 2 trung tâm lễ tân' },
        { khopTen: ['3'], x: 13.6, y: 4.2, w: 2.1, d: 1.1, huongQuay: 180, kieuBan: 'quay', congLanCad: 'T7.SW02.04', moTaGocCad: 'Quầy Trung tâm Thẩm mỹ · Vị trí 3 tư vấn chuyên môn' },
      ],
    };
  }

  if (maKhoaPhong === 'DNTNT') {
    return {
      rw: 19,
      rd: 12.5,
      trucCadPhong: 'Trục 11–15 · C–F (Tầng 7 · Đơn vị Thận nhân tạo)',
      huongHanhLang: 'Khu giường lọc máu dọc tường Bắc · Trạm điều dưỡng trung tâm & Phòng khám bác sĩ',
      loaiSan: 'vo-trung',
      vachNoiBo: [
        { x1: 12.6, y1: 0.2, x2: 12.6, y2: 11.8, cao: 2.5, loai: 'kinh' },
        { x1: 12.6, y1: 6.2, x2: 18.6, y2: 6.2, cao: 2.5, loai: 'vach' },
        { x1: 2.6, y1: 7.6, x2: 10.6, y2: 7.6, cao: 1.12, loai: 'quay' },
      ],
      cuaSo: [{ canh: 'bac', tu: 1.8, den: 17.2 }],
      cuaRaVao: [{ canh: 'tay', viTri: 9.0, rong: 1.7 }],
      noiThat: [
        { loai: 'giuong-benh', cx: 2.4, cy: 2.5, w: 1.35, d: 2.3 },
        { loai: 'giuong-benh', cx: 5.4, cy: 2.5, w: 1.35, d: 2.3 },
        { loai: 'giuong-benh', cx: 8.4, cy: 2.5, w: 1.35, d: 2.3 },
        { loai: 'giuong-benh', cx: 11.0, cy: 2.5, w: 1.35, d: 2.3 },
        { loai: 'tu-thuoc', cx: 18.0, cy: 3.0, w: 0.85, d: 2.6 },
      ],
      nhanKhu: [
        { nhan: 'KHU GIƯỜNG LỌC MÁU THẬN NHÂN TẠO', x: 6.4, y: 5.4 },
        { nhan: 'QUẦY ĐIỀU DƯỠNG TRỰC THẬN', x: 6.6, y: 11.1 },
        { nhan: 'P. KHÁM BÁC SĨ', x: 15.6, y: 5.3 },
        { nhan: 'HÀNH CHÍNH', x: 15.6, y: 11.1 },
      ],
      viTriMay: [
        { khopTen: ['thận 1'], x: 4.8, y: 8.8, w: 2.2, d: 1.15, huongQuay: 0, kieuBan: 'quay', congLanCad: 'T7.SW02.27', moTaGocCad: 'Quầy Thận nhân tạo 1 · Quan sát trực diện giường lọc máu' },
        { khopTen: ['thận 2'], x: 8.6, y: 8.8, w: 2.2, d: 1.15, huongQuay: 0, kieuBan: 'quay', congLanCad: 'T7.SW02.28', moTaGocCad: 'Quầy Thận nhân tạo 2 · Theo dõi chu kỳ lọc máu' },
        { khopTen: ['bác sĩ'], x: 15.4, y: 2.8, w: 2.1, d: 1.15, huongQuay: 180, kieuBan: 'lanh-dao', congLanCad: 'T7.SW02.29', moTaGocCad: 'Phòng khám bác sĩ Thận nhân tạo · Quay mặt ra cửa vào phòng khám' },
        { khopTen: ['hành chính'], x: 15.4, y: 8.8, w: 2.1, d: 1.1, huongQuay: 0, kieuBan: 'ban-may', congLanCad: 'T7.SW02.30', moTaGocCad: 'Bàn Hành chính Thận nhân tạo · Quay mặt vào trong phòng' },
      ],
    };
  }

  // ================= TẦNG 8 — CHỦ TỊCH HĐT, HỌP HĐQT & PHÒNG TRUYỀN THÔNG (t8-exec-media.png) =================
  if (maKhoaPhong === 'CTY' || maKhoaPhong === 'BTLCC') {
    const laChuTich = maKhoaPhong === 'CTY';
    return {
      rw: 18,
      rd: 12.5,
      trucCadPhong: laChuTich ? 'Trục 5–6 · E–D (Tầng 8 · Góc Tây · Phòng Chủ tịch HĐQT)' : 'Trục 8–9 · F–E (Tầng 8 · Cánh Tây Bắc · Ban Trợ lý & Phòng Họp HĐQT)',
      huongHanhLang: '1 phòng lãnh đạo thông suốt (không chia vách) · Bàn họp HĐQT & Khu tiếp khách sang trọng',
      loaiSan: 'go-lanh-dao',
      vachNoiBo: [],
      cuaSo: [
        { canh: 'bac', tu: 2.0, den: 7.4 },
        { canh: 'bac', tu: 10.6, den: 16.0 },
      ],
      cuaRaVao: [{ canh: 'tay', viTri: 8.8, rong: 1.7 }],
      noiThat: [
        { loai: 'tu-ho-so', cx: 9.0, cy: 0.9, w: 5.2, d: 0.8 },
        { loai: 'ban-hop', cx: 6.2, cy: 8.8, w: 5.4, d: 2.0 },
        { loai: 'sofa', cx: 14.2, cy: 8.8, w: 3.2, d: 1.1 },
        { loai: 'cay-xanh', cx: 1.3, cy: 1.3, w: 1.0, d: 1.0 },
        { loai: 'cay-xanh', cx: 16.7, cy: 1.3, w: 1.0, d: 1.0 },
      ],
      nhanKhu: [
        { nhan: laChuTich ? 'PHÒNG CHỦ TỊCH HỘI ĐỒNG TRƯỜNG' : 'PHÒNG CỐ VẤN Y KHOA & TRỢ LÝ', x: 9.0, y: 5.6 },
        { nhan: 'BÀN HỌP HỘI ĐỒNG QUẢN TRỊ', x: 6.2, y: 11.4 },
      ],
      viTriMay: laChuTich
        ? [{ x: 9.0, y: 3.2, w: 3.2, d: 1.5, huongQuay: 180, kieuBan: 'lanh-dao', congLanCad: 'T8.SW02.19', moTaGocCad: 'Trung tâm Phòng Chủ tịch HĐT · Bàn gỗ lớn quay về bàn họp HĐQT' }]
        : [
            { khopTen: ['1'], x: 5.0, y: 3.2, w: 2.4, d: 1.25, huongQuay: 180, kieuBan: 'lanh-dao', congLanCad: 'T8.SW02.25', moTaGocCad: 'Phòng Cố vấn Y khoa · Bàn Cố vấn 1 sát cửa sổ trái' },
            { khopTen: ['2'], x: 13.0, y: 3.2, w: 2.4, d: 1.25, huongQuay: 180, kieuBan: 'lanh-dao', congLanCad: 'T8.SW02.26', moTaGocCad: 'Phòng Cố vấn Y khoa · Bàn Cố vấn 2 sát cửa sổ phải' },
          ],
    };
  }

  if (maKhoaPhong === 'PTT') {
    return {
      rw: 18,
      rd: 12,
      trucCadPhong: 'Trục 9.7–10.5 · E–D (Tầng 2 · Sát bên trái Phòng CNTT & Server)',
      huongHanhLang: '1 phòng Truyền thông thông suốt cạnh Phòng CNTT · TV trình chiếu áp tường Tây · Cụm thiết kế & bàn họp ý tưởng',
      loaiSan: 'gach-y-te',
      vachNoiBo: [],
      cuaSo: [{ canh: 'bac', tu: 2.0, den: 16.0 }],
      cuaRaVao: [{ canh: 'tay', viTri: 8.4, rong: 1.5 }],
      noiThat: [
        { loai: 'man-hinh-tv', cx: 0.35, cy: 3.4, w: 0.22, d: 3.6 },
        { loai: 'ban-hop', cx: 14.6, cy: 8.6, w: 3.6, d: 1.6 },
        { loai: 'tu-ho-so', cx: 17.1, cy: 2.8, w: 0.85, d: 2.8 },
      ],
      nhanKhu: [
        { nhan: 'P. TRUYỀN THÔNG · MEDIA', x: 10.2, y: 9.9 },
      ],
      viTriMay: [
        { khopTen: ['trưởng phòng'], x: 14.2, y: 2.7, w: 2.2, d: 1.2, huongQuay: 180, kieuBan: 'lanh-dao', congLanCad: 'T2.SW02.21', moTaGocCad: 'Góc trong phải sát cửa sổ · Bàn Trưởng phòng Truyền thông' },
        { khopTen: ['phó phòng'], x: 8.4, y: 2.7, w: 2.1, d: 1.15, huongQuay: 180, kieuBan: 'lanh-dao', congLanCad: 'T2.SW02.22', moTaGocCad: 'Góc giữa sát cửa sổ · Bàn Phó phòng Truyền thông' },
        { khopTen: ['tv', 'chiếu'], x: 2.4, y: 3.4, w: 2.0, d: 1.15, huongQuay: -90, kieuBan: 'rack', congLanCad: 'T2.SW02.23', moTaGocCad: 'Sát tường Tây dưới màn hình TV lớn · Máy chiếu TV Truyền thông' },
        { khopTen: ['thiết kế 1'], x: 4.4, y: 8.0, w: 2.2, d: 1.15, huongQuay: 0, kieuBan: 'ban-may', congLanCad: 'T2.SW02.24', moTaGocCad: 'Trạm đồ họa & dựng phim 1 · Cụm trung tâm' },
        { khopTen: ['thiết kế 2'], x: 8.4, y: 8.0, w: 2.2, d: 1.15, huongQuay: 0, kieuBan: 'ban-may', congLanCad: 'T2.SW02.25', moTaGocCad: 'Trạm đồ họa & dựng phim 2 · Cụm trung tâm' },
      ],
    };
  }

  // ================= TẦNG 9 — CĂN TIN / NHÀ HÀNG & KHU BẾP (TỔ DINH DƯỠNG — t9-hall-canteen.png: T9.SW02.02) =================
  if (maKhoaPhong === 'TDD') {
    return {
      rw: 19,
      rd: 12,
      trucCadPhong: 'Trục 11–15 · D–F (Tầng 9 · Căn tin / Nhà hàng & Khu Bếp)',
      huongHanhLang: 'Bàn Hành chính / Thu ngân đặt đúng góc Tây-Bắc sát cửa đôi hành lang (T9.SW02.02) · Bàn ăn giữa · Khu Bếp bên Đông',
      loaiSan: 'gach-y-te',
      vachNoiBo: [
        // Vách ngăn Khu Bếp cánh phải giống hệt t9-hall-canteen.png
        { x1: 13.8, y1: 0.2, x2: 13.8, y2: 11.4, cao: 2.55, loai: 'vach' },
        { x1: 1.2, y1: 4.2, x2: 4.8, y2: 4.2, cao: 1.12, loai: 'quay' },
      ],
      cuaSo: [{ canh: 'bac', tu: 5.5, den: 13.0 }],
      cuaRaVao: [{ canh: 'bac', viTri: 5.0, rong: 1.8 }],
      noiThat: [
        // Cụm 6 bàn ăn Căn tin 4 ghế khớp bản vẽ t9-hall-canteen.png
        { loai: 'ban-can-tin', cx: 7.4, cy: 3.4, w: 1.8, d: 1.8 },
        { loai: 'ban-can-tin', cx: 11.0, cy: 3.4, w: 1.8, d: 1.8 },
        { loai: 'ban-can-tin', cx: 4.0, cy: 8.2, w: 1.8, d: 1.8 },
        { loai: 'ban-can-tin', cx: 7.6, cy: 8.2, w: 1.8, d: 1.8 },
        { loai: 'ban-can-tin', cx: 11.2, cy: 8.2, w: 1.8, d: 1.8 },
        // Đảo bếp & quầy sơ chế trong Khu Bếp cánh Đông
        { loai: 'ban-lab', cx: 16.4, cy: 3.2, w: 3.2, d: 1.6 },
        { loai: 'ban-lab', cx: 16.4, cy: 7.8, w: 3.2, d: 1.6 },
      ],
      nhanKhu: [
        { nhan: 'KHU NHÀ HÀNG · CĂN TIN TẦNG 9', x: 7.8, y: 11.0 },
        { nhan: 'KHU BẾP DINH DƯỠNG', x: 16.4, y: 11.0 },
      ],
      viTriMay: [
        { x: 2.8, y: 2.6, w: 2.1, d: 1.15, huongQuay: 180, kieuBan: 'quay', congLanCad: 'T9.SW02.02', moTaGocCad: 'Góc Tây-Bắc Căn tin sát cửa đôi ra hành lang (đúng tọa độ ổ mạng T9.SW02.02)' },
      ],
    };
  }

  // ================= TẦNG 8 CÁNH PHẢI — KHOA Y HỌC CỔ TRUYỀN & PHCN (KPH) =================
  if (maKhoaPhong === 'KPH') {
    return {
      rw: 18, rd: 12, trucCadPhong: 'Trục 11–14 · E–C (Tầng 8 · Cánh Phải · Khoa YHCT & PHCN)', huongHanhLang: 'Quầy tiếp nhận phía trước · 2 phòng khám YHCT ngăn vách phía trong',
      loaiSan: 'gach-y-te',
      vachNoiBo: [
        { x1: 0.4, y1: 6.4, x2: 17.6, y2: 6.4, cao: 2.4, loai: 'vach' },
        { x1: 9.0, y1: 0.2, x2: 9.0, y2: 6.4, cao: 2.4, loai: 'vach' },
        { x1: 3.2, y1: 8.4, x2: 11.4, y2: 8.4, cao: 1.12, loai: 'quay' },
      ],
      cuaSo: [{ canh: 'bac', tu: 2.0, den: 16.0 }], cuaRaVao: [{ canh: 'tay', viTri: 8.8, rong: 1.7 }],
      noiThat: [{ loai: 'giuong-benh', cx: 2.8, cy: 2.6, w: 2.2, d: 1.05 }, { loai: 'giuong-benh', cx: 15.2, cy: 2.6, w: 2.2, d: 1.05 }],
      nhanKhu: [
        { nhan: 'PHÒNG KHÁM YHCT 1', x: 4.5, y: 5.5 },
        { nhan: 'PHÒNG KHÁM YHCT 2', x: 13.5, y: 5.5 },
        { nhan: 'QUẦY TIẾP NHẬN YHCT', x: 7.3, y: 11.1 },
      ],
      viTriMay: [
        { khopTen: ['khám 1'], x: 6.6, y: 3.4, w: 1.9, d: 1.05, huongQuay: 90, kieuBan: 'ban-may', congLanCad: 'YHCT.01', moTaGocCad: 'Phòng khám YHCT 1 · Áp vách giữa' },
        { khopTen: ['khám 2'], x: 11.4, y: 3.4, w: 1.9, d: 1.05, huongQuay: -90, kieuBan: 'ban-may', congLanCad: 'YHCT.02', moTaGocCad: 'Phòng khám YHCT 2 · Đối lưng vách giữa' },
        { khopTen: ['quầy', '1'], x: 5.4, y: 7.4, w: 2.0, d: 1.1, huongQuay: 180, kieuBan: 'quay', congLanCad: 'YHCT.03', moTaGocCad: 'Quầy YHCT 1 · Ngồi trong quầy quay mặt ra sảnh chờ' },
        { khopTen: ['quầy', '2'], x: 9.2, y: 7.4, w: 2.0, d: 1.1, huongQuay: 180, kieuBan: 'quay', congLanCad: 'YHCT.04', moTaGocCad: 'Quầy YHCT 2 · Ngồi trong quầy quay mặt ra sảnh chờ' },
      ],
    };
  }

  // ================= KHU NGOÀI TRỜI GẦN CỔNG — TRUNG TÂM TIÊM CHỦNG (GÓC TÂY-NAM) =================
  if (maKhoaPhong === 'TTTC') {
    return {
      rw: 16, rd: 11, trucCadPhong: 'Khu nhà riêng ngoài trời · Góc Tây-Nam gần cổng (Trung tâm Tiêm chủng)', huongHanhLang: 'Quầy đón tiếp tiêm chủng phía Nam · Buồng khám sàng lọc phía Bắc',
      loaiSan: 'gach-y-te',
      vachNoiBo: [{ x1: 8.6, y1: 0.2, x2: 8.6, y2: 10.4, cao: 2.45, loai: 'kinh' }, { x1: 1.8, y1: 6.4, x2: 7.6, y2: 6.4, cao: 1.12, loai: 'quay' }],
      cuaSo: [{ canh: 'bac', tu: 2.0, den: 14.0 }], cuaRaVao: [{ canh: 'tay', viTri: 8.0, rong: 1.6 }],
      noiThat: [{ loai: 'giuong-benh', cx: 13.6, cy: 2.8, w: 2.1, d: 1.05 }, { loai: 'tu-thuoc', cx: 14.8, cy: 8.2, w: 0.9, d: 2.4 }],
      nhanKhu: [
        { nhan: 'QUẦY ĐÓN TIẾP TIÊM CHỦNG', x: 4.5, y: 9.8 },
        { nhan: 'PHÒNG KHÁM SÀNG LỌC', x: 12.2, y: 9.8 },
      ],
      viTriMay: [
        { khopTen: ['quầy'], x: 4.8, y: 5.3, w: 2.3, d: 1.15, huongQuay: 180, kieuBan: 'quay', congLanCad: 'TTTC.01', moTaGocCad: 'Quầy tiêm chủng · Cạnh cửa ra vào' },
        { khopTen: ['khám', 'sàng lọc'], x: 11.4, y: 5.4, w: 2.0, d: 1.1, huongQuay: -90, kieuBan: 'ban-may', congLanCad: 'TTTC.02', moTaGocCad: 'Phòng khám sàng lọc · Bàn bác sĩ sát vách kính' },
      ],
    };
  }

  // Fallback chuẩn CAD cho khoa/phòng mới được người dùng thêm về sau
  return taoKhuonVanPhongHanhChinh({
    tenPhongNgan: tenPhong,
    trucCad: 'Mặt bằng chuẩn CAD',
    prefixLan: 'LAN',
    startPort: 1,
    soMay: 6,
  });
}

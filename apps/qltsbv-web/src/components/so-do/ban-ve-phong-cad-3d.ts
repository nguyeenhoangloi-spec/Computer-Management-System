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
      moTaGocCad: 'Phòng Trưởng khoa | Bàn làm việc',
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
      moTaGocCad: 'Quầy điều dưỡng trực | Vị trí\u00A01 (mặt\u00A0hành\u00A0lang)',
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
      moTaGocCad: 'Quầy điều dưỡng trực | Vị trí\u00A02 (gần\u00A0thang\u00A0máy)',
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
      moTaGocCad: 'Quầy điều dưỡng trực | Vị trí\u00A03 (dãy\u00A0buồng\u00A0bệnh)',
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
      moTaGocCad: 'Quầy điều dưỡng trực | Vị trí\u00A04 (góc\u00A0hành\u00A0lang)',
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
      moTaGocCad: 'Quầy điều dưỡng trực | Vị trí\u00A05 (cuối\u00A0quầy)',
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
      moTaGocCad: 'Quầy điều dưỡng trực | Vị trí\u00A06 (mặt\u00A0hành\u00A0lang)',
    },
  );

  return {
    rw: 18,
    rd: 12,
    trucCadPhong: trucCad,
    huongHanhLang: 'Hành lang chính phía Bắc | Cánh chéo 45° phía Nam',
    loaiSan: 'gach-y-te',
    vachNoiBo,
    cuaSo: [{ canh: 'bac', tu: 2.5, den: 15.5 }],
    cuaRaVao: [{ canh: 'tay', viTri: 0.7, rong: 1.5 }],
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
    { khopTen: ['trưởng phòng', 'trưởng khoa'], x: 4.0, y: 2.6, huongQuay: 180, kieuBan: 'lanh-dao', moTa: 'Bàn Trưởng phòng | Góc trong sát cửa sổ' },
    { khopTen: ['phó phòng'], x: soMay >= 5 ? 10.6 : 11.4, y: 2.6, huongQuay: 180, kieuBan: 'lanh-dao', moTa: 'Bàn Phó phòng | Góc trong sát cửa sổ' },
    { khopTen: ['hành chính 1', '1'], x: 4.0, y: 6.8, huongQuay: 180, kieuBan: 'ban-may', moTa: 'Dãy bàn nhân viên phía trên | Vị trí\u00A01' },
    { khopTen: ['hành chính 2', '2'], x: 7.4, y: 6.8, huongQuay: 180, kieuBan: 'ban-may', moTa: 'Dãy bàn nhân viên phía trên | Vị trí\u00A02' },
    { khopTen: ['hành chính 3', '3'], x: 10.8, y: 6.8, huongQuay: 180, kieuBan: 'ban-may', moTa: 'Dãy bàn nhân viên phía trên | Vị trí\u00A03' },
    { khopTen: ['hành chính 4', '4'], x: 4.0, y: 8.6, huongQuay: 0, kieuBan: 'ban-may', moTa: 'Dãy bàn nhân viên đối diện | Vị trí\u00A04' },
    { khopTen: ['hành chính 5', '5'], x: 7.4, y: 8.6, huongQuay: 0, kieuBan: 'ban-may', moTa: 'Dãy bàn nhân viên đối diện | Vị trí\u00A05' },
    { khopTen: ['hành chính 6', '6'], x: 10.8, y: 8.6, huongQuay: 0, kieuBan: 'ban-may', moTa: 'Dãy bàn nhân viên đối diện | Vị trí\u00A06' },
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
    huongHanhLang: 'Cửa sổ lấy sáng phía Bắc | Lối vào hành lang bên trái',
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
  KGM: { maChiaKhoaCad: 'T3-1..T3-136', maTuDienCad: 'LP-3F.2 | LP-3F.3 | UPS-3F' },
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
          : maKhoaPhong === 'PTCKT' && p.includes('trực đêm')
            ? {
                maChiaKhoaCad: 'T1 (Kế Nhà thuốc)',
                maTuDienCad: 'LP-1F.1',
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
      trucCadPhong: 'Trục 8–9 | E–D (Tầng Hầm | Bên trái P. Chiller | Ban QT Tòa nhà)',
      huongHanhLang: '1 phòng thông suốt duy nhất (không chia vách) | Màn hình Camera & BMS tường Bắc | Tủ Rack áp tường Đông',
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
        { nhan: 'P. THIẾT BỊ | BAN QT TÒA NHÀ (-3.150)', x: 9.2, y: 11.1 },
      ],
      viTriMay: [
        // Hàng Bắc: Trưởng phòng nhìn bao quát phòng (180°) + Phó phòng Camera & 2 trạm BMS quay thẳng tường màn hình Bắc (0°)
        { khopTen: ['trưởng phòng'], x: 3.4, y: 3.1, w: 2.2, d: 1.25, huongQuay: 180, kieuBan: 'lanh-dao', congLanCad: 'B1.SW02.01', moTaGocCad: 'Góc Tây-Bắc | Bàn Trưởng Ban Quản trị quay mặt bao quát phòng' },
        { khopTen: ['phó phòng', 'camera'], x: 8.6, y: 3.2, w: 2.2, d: 1.2, huongQuay: 0, kieuBan: 'rack', congLanCad: 'B1.SW02.02', moTaGocCad: 'Trước màn hình Camera tường Bắc | Trạm Phó phòng Giám sát' },
        { khopTen: ['hvac', 'tòa nhà 1'], x: 12.0, y: 3.2, w: 2.1, d: 1.2, huongQuay: 0, kieuBan: 'rack', congLanCad: 'B1.SW01.01', moTaGocCad: 'Trước màn hình BMS tường Bắc | Trạm điều khiển HVAC' },
        { khopTen: ['xlnt', 'tòa nhà 2'], x: 15.4, y: 3.2, w: 2.1, d: 1.2, huongQuay: 0, kieuBan: 'rack', congLanCad: 'B1.SW01.02', moTaGocCad: 'Trước màn hình BMS tường Bắc | Trạm điều khiển Xử lý nước thải' },
        // Cụm Hành chính giữa-Tây (5 bàn xếp cụm 3 đối diện 2 gọn gàng)
        { khopTen: ['hành chính 1'], x: 3.4, y: 7.1, w: 1.85, d: 1.05, huongQuay: 180, kieuBan: 'ban-may', congLanCad: 'B1.SW02.03', moTaGocCad: 'Cụm bàn kỹ thuật hành chính dãy trên | Vị trí 1' },
        { khopTen: ['hành chính 2'], x: 6.6, y: 7.1, w: 1.85, d: 1.05, huongQuay: 180, kieuBan: 'ban-may', congLanCad: 'B1.SW02.04', moTaGocCad: 'Cụm bàn kỹ thuật hành chính dãy trên | Vị trí 2' },
        { khopTen: ['hành chính 3'], x: 9.8, y: 7.1, w: 1.85, d: 1.05, huongQuay: 180, kieuBan: 'ban-may', congLanCad: 'B1.SW02.05', moTaGocCad: 'Cụm bàn kỹ thuật hành chính dãy trên | Vị trí 3' },
        { khopTen: ['hành chính 4'], x: 4.8, y: 9.3, w: 1.85, d: 1.05, huongQuay: 0, kieuBan: 'ban-may', congLanCad: 'B1.SW02.06', moTaGocCad: 'Cụm bàn kỹ thuật hành chính đối diện | Vị trí 4' },
        { khopTen: ['hành chính 5'], x: 8.2, y: 9.3, w: 1.85, d: 1.05, huongQuay: 0, kieuBan: 'ban-may', congLanCad: 'B1.SW02.07', moTaGocCad: 'Cụm bàn kỹ thuật hành chính đối diện | Vị trí 5' },
        // Cụm Kỹ thuật vận hành giữa-Đông (2 trạm hướng thẳng lên tường màn hình BMS)
        { khopTen: ['chuyển mẫu'], x: 13.8, y: 7.1, w: 2.2, d: 1.15, huongQuay: 0, kieuBan: 'rack', congLanCad: 'B1.SW01.03', moTaGocCad: 'Trạm vận chuyển mẫu bệnh phẩm khí nén | Dãy kỹ thuật Đông' },
        { khopTen: ['báo gọi'], x: 13.8, y: 9.3, w: 2.2, d: 1.15, huongQuay: 0, kieuBan: 'quay', congLanCad: 'B1.SW01.04', moTaGocCad: 'Trạm trực trung tâm Báo gọi y tá | Dãy kỹ thuật Đông' },
      ],
    };
  }

  // ================= TẦNG 1 — CẤP CỨU & HỒI SỨC TÍCH CỰC (ICU) =================
  // ================= TẦNG 1 — KHOA CẤP CỨU & HỒI SỨC TÍCH CỰC (ICU) (GỘP 1 KHU THỐNG NHẤT — 8 MÁY) =================
  if (maKhoaPhong === 'KCC') {
    return {
      rw: 24.4,
      rd: 22.8,
      trucCadPhong: 'Trục 1–4 | C–G (Tầng 1 | Khoa Cấp cứu | Hồi sức tích cực ICU)',
      huongHanhLang:
        'Khớp bản vẽ DWG & bảng Tầng 1 | Lối vào Cấp cứu (cửa Tây) bước thẳng vào Sảnh Tiếp nhận gặp ngay Quầy Tiếp nhận (1 máy, mặt quầy quay Tây đối diện cửa vào) | Bên trái cửa: P. Sơ cứu - Phân loại, P. Tẩy độc, P. Thủ thuật & Kho sạch | Phía Bắc: Hồi sức tích cực ICU (3 máy) | Trung tâm: Phòng Cấp cứu (4 máy) | Phía Nam: Kho sạch & P. Nhân viên / Bác sĩ / Trưởng khoa',
      loaiSan: 'vo-trung',
      vachNoiBo: [
        // Vách kính ngăn Phòng Hồi sức tích cực ICU (phía Bắc, Y = 0.2..5.4) với Khu Cấp cứu (cửa thông 2.0m)
        { x1: 0.2, y1: 5.4, x2: 12.6, y2: 5.4, cao: 2.35, loai: 'kinh' },
        { x1: 14.6, y1: 5.4, x2: 24.2, y2: 5.4, cao: 2.35, loai: 'kinh' },
        // Quầy giám sát trung tâm ICU
        { x1: 3.4, y1: 3.1, x2: 18.0, y2: 3.1, cao: 1.12, loai: 'quay' },

        // Cánh Tây dọc cổng xe cứu thương (X = 0.2..7.8, từ Bắc → Nam): Kho sạch | P. Thủ thuật | P. Tẩy độc | P. Sơ cứu - Phân loại (Y = 12.6..15.8)
        { x1: 7.8, y1: 5.4, x2: 7.8, y2: 15.8, cao: 2.0, loai: 'vach' },
        { x1: 0.2, y1: 8.0, x2: 7.8, y2: 8.0, cao: 2.0, loai: 'vach' },
        { x1: 0.2, y1: 10.4, x2: 7.8, y2: 10.4, cao: 2.0, loai: 'vach' },
        { x1: 0.2, y1: 12.6, x2: 7.8, y2: 12.6, cao: 2.0, loai: 'vach' },
        // Vách ngăn P. Sơ cứu - Phân loại với Sảnh Tiếp nhận (chừa cửa đôi mở vào từ Sảnh Tiếp nhận đúng DWG)
        { x1: 0.2, y1: 15.8, x2: 3.2, y2: 15.8, cao: 2.0, loai: 'vach' },
        { x1: 5.4, y1: 15.8, x2: 7.8, y2: 15.8, cao: 2.0, loai: 'vach' },
        // Quầy trực phân loại nhỏ phía Bắc P. Sơ cứu (khớp bảng T1)
        { x1: 1.2, y1: 13.3, x2: 5.4, y2: 13.3, cao: 1.12, loai: 'quay' },

        // Dải phụ trợ Bắc-Đông dưới ICU (Y = 5.4..8.4): Phòng Trực | Vệ sinh / Thang máy 1
        { x1: 7.8, y1: 8.4, x2: 15.2, y2: 8.4, cao: 2.0, loai: 'vach' },
        { x1: 15.2, y1: 5.4, x2: 15.2, y2: 8.4, cao: 2.0, loai: 'vach' },
        { x1: 18.2, y1: 5.4, x2: 18.2, y2: 8.4, cao: 2.0, loai: 'vach' },
        { x1: 18.2, y1: 8.4, x2: 24.2, y2: 8.4, cao: 2.0, loai: 'vach' },

        // Phòng Cấp cứu trung tâm (X = 7.8..20.2, Y = 8.4..16.0) & Vệ sinh Đông (20.2..24.2, Y = 12.2..16.0)
        { x1: 20.2, y1: 12.2, x2: 24.2, y2: 12.2, cao: 2.0, loai: 'vach' },
        { x1: 20.2, y1: 12.2, x2: 20.2, y2: 16.0, cao: 2.0, loai: 'vach' },
        // Quầy trực trung tâm Phòng Cấp cứu
        { x1: 9.2, y1: 11.9, x2: 16.2, y2: 11.9, cao: 1.12, loai: 'quay' },

        // Quầy Tiếp nhận (X = 7.6..13.8, Y = 16.0..19.2) ngay ĐỐI DIỆN Lối vào Cấp cứu (cửa Tây):
        // Mặt quầy mở trực diện sang Tây (x = 7.6) đón thẳng bệnh nhân vừa bước vào Sảnh Tiếp nhận (khớp DWG T1.SW02.12–14!)
        { x1: 7.6, y1: 16.1, x2: 7.6, y2: 19.1, cao: 1.12, loai: 'quay' },
        { x1: 7.6, y1: 16.0, x2: 13.8, y2: 16.0, cao: 1.9, loai: 'vach' },
        { x1: 13.8, y1: 16.0, x2: 13.8, y2: 17.6, cao: 1.9, loai: 'vach' },
        { x1: 7.6, y1: 19.2, x2: 13.8, y2: 19.2, cao: 1.9, loai: 'vach' },
        // Kho sạch nằm phía Đông Quầy Tiếp nhận (X = 14.8..21.4, Y = 16.0..18.9)
        { x1: 14.8, y1: 16.0, x2: 21.4, y2: 16.0, cao: 1.9, loai: 'vach' },
        { x1: 14.8, y1: 16.0, x2: 14.8, y2: 18.9, cao: 1.9, loai: 'vach' },
        { x1: 21.4, y1: 16.0, x2: 21.4, y2: 18.9, cao: 1.9, loai: 'vach' },
        { x1: 14.8, y1: 18.9, x2: 21.4, y2: 18.9, cao: 1.9, loai: 'vach' },

        // Hàng Nam cùng giáp Khu Khám 1 (Y = 19.8..22.6): P. Nhân viên | P. Bác sĩ | P. Trưởng khoa
        // (Sảnh Tiếp nhận mở rộng xuống góc Tây-Nam cạnh P. Nhân viên khớp bảng T1)
        { x1: 5.2, y1: 19.8, x2: 6.2, y2: 19.8, cao: 1.9, loai: 'vach' },
        { x1: 7.4, y1: 19.8, x2: 13.0, y2: 19.8, cao: 1.9, loai: 'vach' },
        { x1: 14.2, y1: 19.8, x2: 20.4, y2: 19.8, cao: 1.9, loai: 'vach' },
        { x1: 21.6, y1: 19.8, x2: 24.2, y2: 19.8, cao: 1.9, loai: 'vach' },
        { x1: 5.2, y1: 19.8, x2: 5.2, y2: 22.6, cao: 1.9, loai: 'vach' },
        { x1: 11.4, y1: 19.8, x2: 11.4, y2: 22.6, cao: 1.9, loai: 'vach' },
        { x1: 17.8, y1: 19.8, x2: 17.8, y2: 22.6, cao: 1.9, loai: 'vach' },
      ],
      cuaSo: [
        { canh: 'bac', tu: 1.4, den: 23.0 },
        { canh: 'tay', tu: 5.8, den: 14.8 },
      ],
      cuaRaVao: [
        // Lối vào Cấp cứu (cửa lớn mặt Tây, đi thẳng vào Sảnh Tiếp nhận nhìn thẳng thấy Quầy Tiếp nhận ngay trước mặt!)
        { canh: 'tay', viTri: 17.6, rong: 2.4 },
        { canh: 'dong', viTri: 10.2, rong: 1.8 },
      ],
      noiThat: [
        // 5 giường Hồi sức tích cực (ICU) dọc vách Bắc
        { loai: 'giuong-benh', cx: 3.4, cy: 1.3, w: 1.9, d: 0.96 },
        { loai: 'giuong-benh', cx: 7.4, cy: 1.3, w: 1.9, d: 0.96 },
        { loai: 'giuong-benh', cx: 11.4, cy: 1.3, w: 1.9, d: 0.96 },
        { loai: 'giuong-benh', cx: 15.4, cy: 1.3, w: 1.9, d: 0.96 },
        { loai: 'giuong-benh', cx: 19.4, cy: 1.3, w: 1.9, d: 0.96 },
        { loai: 'tu-thuoc', cx: 23.2, cy: 2.6, w: 0.9, d: 2.6 },
        // Nội thất cánh Tây (Kho sạch, P. Thủ thuật, P. Tẩy độc, P. Sơ cứu - Phân loại)
        { loai: 'tu-thuoc', cx: 3.8, cy: 6.5, w: 4.4, d: 0.85 },
        { loai: 'giuong-benh', cx: 3.8, cy: 9.1, w: 2.1, d: 0.9 },
        { loai: 'giuong-benh', cx: 3.8, cy: 11.45, w: 2.1, d: 0.9 },
        { loai: 'giuong-benh', cx: 3.8, cy: 14.55, w: 2.1, d: 0.9 },
        // Băng ghế chờ gọn sát tường Tây-Nam trong Sảnh Tiếp nhận (không chắn lối từ cửa vào Quầy Tiếp nhận)
        { loai: 'ghe-cho', cx: 2.4, cy: 20.9, w: 3.2, d: 0.85 },
        // Giường Phòng Cấp cứu trung tâm (3 giường bên Đông khu trực)
        { loai: 'giuong-benh', cx: 18.4, cy: 10.0, w: 2.0, d: 0.95 },
        { loai: 'giuong-benh', cx: 18.4, cy: 12.1, w: 2.0, d: 0.95 },
        { loai: 'giuong-benh', cx: 18.4, cy: 14.2, w: 2.0, d: 0.95 },
        { loai: 'tu-thuoc', cx: 18.2, cy: 17.4, w: 4.2, d: 0.85 },
        // Bàn các phòng hành chính Cấp cứu phía Nam (đặt sát nửa trên để nhường dải chữ sạch phía dưới)
        { loai: 'ban-hop', cx: 8.3, cy: 20.6, w: 2.1, d: 0.9 },
        { loai: 'ban-hop', cx: 14.6, cy: 20.6, w: 2.2, d: 0.9 },
        { loai: 'ban-hop', cx: 21.0, cy: 20.6, w: 2.1, d: 0.9 },
      ],
      nhanKhu: [],
      nhanBuongSan: [
        { nhan: 'Hồi sức tích cực (ICU)', x: 20.1, y: 4.45 },
        { nhan: 'Kho sạch', x: 3.8, y: 7.45, laPhongTrong: true },
        { nhan: 'P. Thủ thuật', x: 3.8, y: 9.95, laPhongTrong: true },
        { nhan: 'P. Tẩy độc', x: 3.8, y: 12.15, laPhongTrong: true },
        { nhan: 'P. Sơ cứu | Phân loại', x: 3.8, y: 15.35, laPhongTrong: true },
        { nhan: 'Sảnh Tiếp nhận', x: 3.6, y: 17.7, laPhongTrong: true },
        { nhan: 'P. Trực', x: 11.5, y: 6.45, laPhongTrong: true },
        { nhan: 'Thang 1 | VS', x: 21.2, y: 7.0, laPhongTrong: true },
        { nhan: 'Phòng Cấp cứu', x: 13.0, y: 15.25 },
        { nhan: 'Vệ sinh', x: 22.2, y: 14.2, laPhongTrong: true },
        { nhan: 'Quầy Tiếp nhận', x: 11.4, y: 18.65 },
        { nhan: 'Kho sạch', x: 18.1, y: 18.3, laPhongTrong: true },
        { nhan: 'P. Nhân viên', x: 8.3, y: 21.95, laPhongTrong: true },
        { nhan: 'P. Bác sĩ', x: 14.6, y: 21.95, laPhongTrong: true },
        { nhan: 'P. Trưởng khoa', x: 21.0, y: 21.95, laPhongTrong: true },
      ],
      viTriMay: [
        // Dãy Bắc: 3 trạm giám sát trung tâm ICU
        { khopTen: ['icu 1'], x: 5.0, y: 4.2, w: 1.8, d: 0.95, huongQuay: 180, kieuBan: 'quay', congLanCad: 'T1.SW02.20', moTaGocCad: 'Phòng Hồi sức tích cực (ICU) | Trạm 1' },
        { khopTen: ['icu 2'], x: 10.7, y: 4.2, w: 1.8, d: 0.95, huongQuay: 180, kieuBan: 'quay', congLanCad: 'T1.SW02.21', moTaGocCad: 'Phòng Hồi sức tích cực (ICU) | Trạm 2' },
        { khopTen: ['icu 3'], x: 16.4, y: 4.2, w: 1.8, d: 0.95, huongQuay: 180, kieuBan: 'quay', congLanCad: 'T1.SW02.22', moTaGocCad: 'Phòng Hồi sức tích cực (ICU) | Trạm 3' },
        // Trung tâm: 4 máy Phòng Cấp cứu
        { khopTen: ['cấp cứu 1'], x: 10.4, y: 10.3, w: 1.65, d: 0.92, huongQuay: 180, kieuBan: 'quay', congLanCad: 'T1.SW02.17', moTaGocCad: 'Phòng Cấp cứu trung tâm | Quầy 1' },
        { khopTen: ['cấp cứu 2'], x: 14.8, y: 10.3, w: 1.65, d: 0.92, huongQuay: 180, kieuBan: 'quay', congLanCad: 'T1.SW02.16', moTaGocCad: 'Phòng Cấp cứu trung tâm | Quầy 2' },
        { khopTen: ['cấp cứu 3'], x: 10.4, y: 13.2, w: 1.65, d: 0.92, huongQuay: 0, kieuBan: 'quay', congLanCad: 'T1.SW02.19', moTaGocCad: 'Phòng Cấp cứu trung tâm | Quầy 3' },
        { khopTen: ['cấp cứu 4'], x: 14.8, y: 13.2, w: 1.65, d: 0.92, huongQuay: 0, kieuBan: 'quay', congLanCad: 'T1.SW02.18', moTaGocCad: 'Phòng Cấp cứu trung tâm | Quầy 4' },
        // Ngay trước mặt Lối vào Cấp cứu (cửa Tây): Quầy Tiếp nhận hướng thẳng ra Sảnh Tiếp nhận (1 máy, T1.SW02.13)
        { khopTen: ['tiếp nhận'], x: 8.85, y: 17.6, w: 1.9, d: 1.0, huongQuay: -90, kieuBan: 'quay', congLanCad: 'T1.SW02.13', moTaGocCad: 'Quầy Tiếp nhận Cấp cứu | Ngay đối diện Lối vào Cấp cứu (Sảnh Tiếp nhận phía Tây)' },
      ],
    };
  }

  // ================= TẦNG 1 — KHOA KHÁM BỆNH KHU 1 (KHỚP 100% BẢNG TẦNG 1: DÃY NAM P. SINH HIỆU → P. 1–5 · DÃY BẮC P. 6 → 7 → 8 → NIỆU DÒNG ĐỒ + VỆ SINH) =================
  if (maKhoaPhong === 'KKB') {
    return {
      rw: 24.4,
      rd: 13.0,
      trucCadPhong: 'Trục 1–5 | A–B (Tầng 1 | Khu Khám 1 | P. Sinh hiệu, P. 1–8 & Niệu dòng đồ)',
      huongHanhLang:
        'Khớp bảng Tầng 1 (từ lối Đông cạnh Sân vườn đi sang Tây) | Dãy Nam mặt tiền: P. đo sinh hiệu → P. 1 → P. 2, 3 (trống) → P. 4 → P. 5 | Dãy Bắc đối diện: P. 6 → P. 7 → P. 8 → P. Niệu dòng đồ & Vệ sinh (Tây)',
      loaiSan: 'gach-y-te',
      vachNoiBo: [
        // Dãy Bắc (Y = 0.2..4.8, Tây → Đông): Vệ sinh | P. Niệu dòng đồ | P. 8 (Nhi) | P. 7 (Tiêm ngừa 1) | P. 6 (Tiêm ngừa 2)
        { x1: 4.6, y1: 0.2, x2: 4.6, y2: 4.8, cao: 1.65, loai: 'vach' },
        { x1: 9.6, y1: 0.2, x2: 9.6, y2: 4.8, cao: 1.65, loai: 'vach' },
        { x1: 14.4, y1: 0.2, x2: 14.4, y2: 4.8, cao: 1.65, loai: 'vach' },
        { x1: 19.2, y1: 0.2, x2: 19.2, y2: 4.8, cao: 1.65, loai: 'vach' },
        // Mặt hành lang Nam của Dãy Bắc (khe cửa 1.0m vào Vệ sinh, Niệu dòng đồ, P. 8, P. 7, P. 6)
        { x1: 0.2, y1: 4.8, x2: 2.0, y2: 4.8, cao: 1.65, loai: 'vach' },
        { x1: 3.0, y1: 4.8, x2: 6.4, y2: 4.8, cao: 1.65, loai: 'vach' },
        { x1: 7.4, y1: 4.8, x2: 11.4, y2: 4.8, cao: 1.65, loai: 'vach' },
        { x1: 12.4, y1: 4.8, x2: 16.2, y2: 4.8, cao: 1.65, loai: 'vach' },
        { x1: 17.2, y1: 4.8, x2: 21.0, y2: 4.8, cao: 1.65, loai: 'vach' },
        { x1: 22.0, y1: 4.8, x2: 24.2, y2: 4.8, cao: 1.65, loai: 'vach' },

        // Dãy Nam mặt tiền (Y = 8.0..12.8, Tây → Đông): P. 5 | P. 4 | P. 3 (trống) | P. 2 (trống) | P. 1 | P. đo sinh hiệu
        { x1: 4.2, y1: 8.0, x2: 4.2, y2: 12.8, cao: 1.65, loai: 'vach' },
        { x1: 8.2, y1: 8.0, x2: 8.2, y2: 12.8, cao: 1.65, loai: 'vach' },
        { x1: 12.2, y1: 8.0, x2: 12.2, y2: 12.8, cao: 1.65, loai: 'vach' },
        { x1: 16.2, y1: 8.0, x2: 16.2, y2: 12.8, cao: 1.65, loai: 'vach' },
        { x1: 20.2, y1: 8.0, x2: 20.2, y2: 12.8, cao: 1.65, loai: 'vach' },
        // Mặt hành lang Bắc của Dãy Nam (khe cửa 1.0m vào P. 5..1 & P. đo sinh hiệu)
        { x1: 0.2, y1: 8.0, x2: 1.6, y2: 8.0, cao: 1.65, loai: 'vach' },
        { x1: 2.6, y1: 8.0, x2: 5.6, y2: 8.0, cao: 1.65, loai: 'vach' },
        { x1: 6.6, y1: 8.0, x2: 9.6, y2: 8.0, cao: 1.65, loai: 'vach' },
        { x1: 10.6, y1: 8.0, x2: 13.6, y2: 8.0, cao: 1.65, loai: 'vach' },
        { x1: 14.6, y1: 8.0, x2: 17.6, y2: 8.0, cao: 1.65, loai: 'vach' },
        { x1: 18.6, y1: 8.0, x2: 21.6, y2: 8.0, cao: 1.65, loai: 'vach' },
        { x1: 22.6, y1: 8.0, x2: 24.2, y2: 8.0, cao: 1.65, loai: 'vach' },
      ],
      cuaSo: [
        // Cửa sổ mặt tiền phía Nam nhìn ra sân trước
        { canh: 'nam', tu: 1.0, den: 11.4 },
        { canh: 'nam', tu: 13.0, den: 23.4 },
      ],
      cuaRaVao: [{ canh: 'dong', viTri: 6.4, rong: 1.8 }],
      noiThat: [
        // Nội thất Dãy Bắc (P. Niệu dòng đồ, P. 8, P. 7, P. 6)
        { loai: 'giuong-benh', cx: 8.45, cy: 1.2, w: 1.5, d: 0.76 },
        { loai: 'giuong-benh', cx: 13.15, cy: 1.2, w: 1.5, d: 0.76 },
        { loai: 'giuong-benh', cx: 17.95, cy: 1.2, w: 1.5, d: 0.76 },
        { loai: 'giuong-benh', cx: 22.9, cy: 1.2, w: 1.5, d: 0.76 },
        // Ghế chờ hành lang Khu Khám 1
        { loai: 'ghe-cho', cx: 6.8, cy: 6.4, w: 3.4, d: 0.82 },
        { loai: 'ghe-cho', cx: 15.2, cy: 6.4, w: 3.4, d: 0.82 },
        // Nội thất Dãy Nam (P. 5, P. 4, P. 3 trống, P. 2 trống, P. 1, P. đo sinh hiệu)
        { loai: 'giuong-benh', cx: 3.35, cy: 11.85, w: 1.35, d: 0.72 },
        { loai: 'giuong-benh', cx: 7.35, cy: 11.85, w: 1.35, d: 0.72 },
        { loai: 'giuong-benh', cx: 10.2, cy: 11.4, w: 1.6, d: 0.78 },
        { loai: 'giuong-benh', cx: 14.2, cy: 11.4, w: 1.6, d: 0.78 },
        { loai: 'giuong-benh', cx: 19.35, cy: 11.85, w: 1.35, d: 0.72 },
        { loai: 'tu-thuoc', cx: 23.5, cy: 9.2, w: 0.72, d: 1.45 },
      ],
      nhanKhu: [],
      nhanBuongSan: [
        // Dãy Bắc (Tây → Đông): Vệ sinh | P. Niệu dòng đồ | P. 8 | P. 7 | P. 6
        { nhan: 'Vệ sinh', x: 2.4, y: 2.6, laPhongTrong: true },
        { nhan: 'P. Niệu dòng đồ', x: 7.0, y: 4.05 },
        { nhan: 'Phòng 8', x: 11.9, y: 4.05 },
        { nhan: 'Phòng 7', x: 16.7, y: 4.05 },
        { nhan: 'Phòng 6', x: 21.6, y: 4.05 },
        // Chỉ dẫn lối vào phía Đông (né cung mở cửa)
        { nhan: '← Lối Khu Khám 1', x: 19.6, y: 6.4 },
        // Dãy Nam (Tây → Đông): P. 5 | P. 4 | P. 3 trống | P. 2 trống | P. 1 | P. đo sinh hiệu
        { nhan: 'Phòng 5', x: 1.4, y: 11.95 },
        { nhan: 'Phòng 4', x: 5.4, y: 11.95 },
        { nhan: 'Phòng 3', x: 10.2, y: 9.8, laPhongTrong: true },
        { nhan: 'Phòng 2', x: 14.2, y: 9.8, laPhongTrong: true },
        { nhan: 'Phòng 1', x: 17.4, y: 11.95 },
        { nhan: 'P. đo sinh hiệu', x: 22.1, y: 12.1 },
      ],
      viTriMay: [
        // Dãy Nam mặt tiền (Đông → Tây): P. đo sinh hiệu (1), P. 1 (1), [P. 2 & 3 trống], P. 4 (1), P. 5 cuối (1)
        {
          khopTen: ['sinh hiệu'],
          nhanHienThi: 'Phòng đo sinh hiệu',
          x: 21.8,
          y: 10.3,
          w: 1.5,
          d: 0.86,
          huongQuay: 180,
          kieuBan: 'quay',
          congLanCad: 'T1.SW02.07',
          moTaGocCad: 'Phòng đo sinh hiệu | Đầu dãy mặt tiền phía Đông (1 máy)',
        },
        {
          khopTen: ['phòng 1'],
          x: 17.6,
          y: 10.3,
          w: 1.4,
          d: 0.84,
          huongQuay: 180,
          kieuBan: 'ban-may',
          congLanCad: 'T1.SW02.01',
          moTaGocCad: 'Phòng 1 (Chấn thương) | Dãy mặt tiền Khu Khám 1 (1 máy)',
        },
        {
          khopTen: ['phòng 4'],
          x: 5.6,
          y: 10.3,
          w: 1.4,
          d: 0.84,
          huongQuay: 180,
          kieuBan: 'ban-may',
          congLanCad: 'T1.SW02.02',
          moTaGocCad: 'Phòng 4 (Nam khoa) | Dãy mặt tiền Khu Khám 1 (1 máy)',
        },
        {
          khopTen: ['phòng 5'],
          x: 1.6,
          y: 10.3,
          w: 1.4,
          d: 0.84,
          huongQuay: 180,
          kieuBan: 'ban-may',
          congLanCad: 'T1.SW02.03',
          moTaGocCad: 'Phòng 5 | Phòng cuối dãy mặt tiền phía Tây (1 máy)',
        },
        // Dãy Bắc đối diện (Đông → Tây khớp bảng Tầng 1): P. 6 → P. 7 → P. 8 → P. Niệu dòng đồ
        {
          khopTen: ['phòng 6'],
          x: 20.9,
          y: 2.15,
          w: 1.42,
          d: 0.86,
          huongQuay: 0,
          kieuBan: 'ban-may',
          congLanCad: 'T1.SW02.04',
          moTaGocCad: 'Phòng 6 (Tiêm ngừa 2) | Đầu dãy đối diện phía Đông (1 máy)',
        },
        {
          khopTen: ['phòng 7'],
          x: 16.1,
          y: 2.15,
          w: 1.42,
          d: 0.86,
          huongQuay: 0,
          kieuBan: 'ban-may',
          congLanCad: 'T1.SW02.05',
          moTaGocCad: 'Phòng 7 (Tiêm ngừa 1) | Dãy đối diện Khu Khám 1 (1 máy)',
        },
        {
          khopTen: ['phòng 8'],
          x: 11.3,
          y: 2.15,
          w: 1.42,
          d: 0.86,
          huongQuay: 0,
          kieuBan: 'ban-may',
          congLanCad: 'T1.SW02.06',
          moTaGocCad: 'Phòng 8 (Nhi) | Dãy đối diện Khu Khám 1 (1 máy)',
        },
        {
          khopTen: ['niệu'],
          nhanHienThi: 'Phòng Niệu dòng đồ',
          x: 6.4,
          y: 2.15,
          w: 1.5,
          d: 0.86,
          huongQuay: 0,
          kieuBan: 'ban-may',
          congLanCad: 'T1.SW02.08',
          moTaGocCad: 'Phòng Đo Niệu dòng đồ | Kế Vệ sinh phía Tây Khu Khám 1 (1 máy)',
        },
      ],
    };
  }

  // ================= TẦNG 1 — CHẨN ĐOÁN HÌNH ẢNH (2 PHÂN KHU THỰC TẾ: KHU X-QUANG/CT/MRI & KHU SIÊU ÂM 1, 2, 5) =================
  if (maKhoaPhong === 'CDHA') {
    // Tab 2: Khu Siêu âm (Quầy tiếp nhận & Siêu âm 1, 2, 5) nằm ở dãy Nam Khu Đông Tầng 1 (xen kẽ P. 44, 45, 46 của Nội soi)
    if (p.includes('siêu âm')) {
      return {
        rw: 20.6,
        rd: 12.2,
        trucCadPhong: 'Trục 11.5–13 | E–D (Tầng 1 | Khu Siêu âm — Khoa Chẩn đoán hình ảnh)',
        huongHanhLang:
          'Dãy Nam Hành lang Nội soi – Siêu âm – Điện tim (sau Quầy Đăng ký – Tiếp nhận – Thu) | Gồm Quầy tiếp nhận siêu âm, 2 phòng đầu Siêu âm 1–2 và Phòng Siêu âm 5 (xen kẽ P. 44, 45, 46 của Nội soi)',
        loaiSan: 'gach-y-te',
        vachNoiBo: [
          // Quầy tiếp nhận siêu âm (X = 0.2..3.6, Y = 2.6..11.8)
          { x1: 3.6, y1: 2.6, x2: 3.6, y2: 11.8, cao: 2.1, loai: 'vach' },
          { x1: 0.7, y1: 3.2, x2: 3.1, y2: 3.2, cao: 1.12, loai: 'quay' },
          // Khối 1 (X = 3.6..12.2): 2 phòng đầu Siêu âm 1 (Bắc) & Siêu âm 2 (Nam) | kế tiếp P. 44 (Bắc) & P. 45 (Nam) thuộc Nội soi
          { x1: 3.6, y1: 2.6, x2: 12.2, y2: 2.6, cao: 2.1, loai: 'vach' },
          { x1: 3.6, y1: 7.2, x2: 12.2, y2: 7.2, cao: 2.1, loai: 'vach' },
          { x1: 8.2, y1: 2.6, x2: 8.2, y2: 11.8, cao: 2.1, loai: 'vach' },
          { x1: 12.2, y1: 2.6, x2: 12.2, y2: 4.1, cao: 2.1, loai: 'vach' },
          { x1: 12.2, y1: 5.5, x2: 12.2, y2: 8.7, cao: 2.1, loai: 'vach' },
          { x1: 12.2, y1: 10.1, x2: 12.2, y2: 11.8, cao: 2.1, loai: 'vach' },
          // Khối 2 (X = 14.4..20.2, sau lối đi dọc 12.2..14.4): Phòng Siêu âm 5 (Bắc) thuộc CĐHA & P. 46 (Nam) thuộc Nội soi
          { x1: 14.4, y1: 2.6, x2: 20.2, y2: 2.6, cao: 2.1, loai: 'vach' },
          { x1: 14.4, y1: 7.2, x2: 20.2, y2: 7.2, cao: 2.1, loai: 'vach' },
          { x1: 14.4, y1: 2.6, x2: 14.4, y2: 4.1, cao: 2.1, loai: 'vach' },
          { x1: 14.4, y1: 5.5, x2: 14.4, y2: 8.7, cao: 2.1, loai: 'vach' },
          { x1: 14.4, y1: 10.1, x2: 14.4, y2: 11.8, cao: 2.1, loai: 'vach' },
        ],
        cuaSo: [],
        cuaRaVao: [
          { canh: 'tay', viTri: 1.3, rong: 2.0 },
          { canh: 'dong', viTri: 1.3, rong: 1.8 },
        ],
        noiThat: [
          // Ghế chờ dọc hành lang phía Bắc
          { loai: 'ghe-cho', cx: 8.0, cy: 1.65, w: 4.2, d: 0.65 },
          // Giường siêu âm trong Phòng Siêu âm 1, Siêu âm 2 & Siêu âm 5 (áp mép Bắc để thoáng nhãn 2D phía dưới)
          { loai: 'giuong-benh', cx: 7.05, cy: 3.35, w: 1.65, d: 0.78 },
          { loai: 'giuong-benh', cx: 7.05, cy: 7.95, w: 1.65, d: 0.78 },
          { loai: 'giuong-benh', cx: 18.85, cy: 3.35, w: 1.65, d: 0.78 },
        ],
        nhanKhu: [],
        nhanBuongSan: [
          { nhan: 'Hành lang Siêu âm – Nội soi', x: 10.3, y: 0.9 },
          { nhan: 'Quầy Tiếp nhận', x: 1.9, y: 8.9 },
          { nhan: 'P. Siêu âm 1', x: 5.9, y: 6.6 },
          { nhan: 'P. Siêu âm 2', x: 5.9, y: 11.2 },
          { nhan: 'P. 44 (Nội soi)', x: 10.2, y: 5.0, laPhongTrong: true },
          { nhan: 'P. 45 (Nội soi)', x: 10.2, y: 9.6, laPhongTrong: true },
          { nhan: 'P. Siêu âm 5', x: 17.3, y: 6.6 },
          { nhan: 'P. 46 (Nội soi)', x: 17.3, y: 9.6, laPhongTrong: true },
        ],
        viTriMay: [
          { khopTen: ['tiếp nhận', 'quầy'], x: 1.9, y: 5.25, w: 1.85, d: 0.9, huongQuay: 180, kieuBan: 'quay', congLanCad: 'T1.SW02.39', moTaGocCad: 'Quầy tiếp nhận siêu âm (đầu dãy Tây, sát Khu chờ)' },
          { khopTen: ['siêu âm 1'], x: 5.1, y: 5.3, w: 1.48, d: 0.84, huongQuay: 180, kieuBan: 'ban-may', congLanCad: 'T1.SW02.31', moTaGocCad: 'Phòng Siêu âm 1 | Phòng đầu tiên hàng Bắc (CĐHA)' },
          { khopTen: ['siêu âm 2'], x: 5.1, y: 9.85, w: 1.48, d: 0.84, huongQuay: 180, kieuBan: 'ban-may', congLanCad: 'T1.SW02.32', moTaGocCad: 'Phòng Siêu âm 2 | Phòng đầu tiên hàng Nam (CĐHA)' },
          { khopTen: ['siêu âm 5'], x: 16.3, y: 5.3, w: 1.48, d: 0.84, huongQuay: 180, kieuBan: 'ban-may', congLanCad: 'T1.SW02.33', moTaGocCad: 'Phòng Siêu âm 5 | Hàng Bắc sau lối đi giữa, trên P. 46 (CĐHA)' },
        ],
      };
    }

    // Tab 1: Khu X-Quang | CT | MRI | Đọc phim eFilm & Hành chính CĐHA
    return {
      rw: 26.8,
      rd: 16.4,
      trucCadPhong: 'Trục 5–10 | D–G (Tầng 1 | Khoa Chẩn đoán hình ảnh — Khu X-Quang | CT | MRI)',
      huongHanhLang:
        'Khớp bảng Tầng 1 | Dãy Bắc: P. Kỹ thuật MRI, P. Chụp MRI, P. Máy, P. Trưởng khoa & P. Hành chính CĐHA | Hành lang Kỹ thuật giữa: Trạm đọc phim eFilm 1–2 & Điều khiển CT/X-Quang | Dãy Nam giáp Khu chờ: P. Chuẩn bị, P. Chụp CT, P. Tán sỏi & P. X-Quang 1–3',
      loaiSan: 'gach-y-te',
      vachNoiBo: [
        // Dãy Bắc (Y = 0.2..5.2): P. KT MRI | P. Chụp MRI | P. Máy | P. Trưởng khoa | P. Hành chính CĐHA
        { x1: 4.6, y1: 0.2, x2: 4.6, y2: 5.2, cao: 2.5, loai: 'vach' },
        { x1: 10.6, y1: 0.2, x2: 10.6, y2: 5.2, cao: 2.5, loai: 'vach' },
        { x1: 16.2, y1: 0.2, x2: 16.2, y2: 5.2, cao: 2.3, loai: 'vach' },
        { x1: 21.2, y1: 0.2, x2: 21.2, y2: 5.2, cao: 2.3, loai: 'vach' },
        // Vách kính chì ngăn Dãy Bắc với Hành lang Kỹ thuật CĐHA
        { x1: 0.2, y1: 5.2, x2: 26.6, y2: 5.2, cao: 2.3, loai: 'kinh' },

        // Dãy Nam giáp Khu chờ (Y = 9.4..14.4): P. Chuẩn bị | P. Chụp CT | P. Tán sỏi | P. X-Quang 3 | P. X-Quang 2 | P. X-Quang 1
        { x1: 0.2, y1: 9.4, x2: 26.6, y2: 9.4, cao: 2.3, loai: 'kinh' },
        { x1: 3.8, y1: 9.4, x2: 3.8, y2: 14.4, cao: 2.4, loai: 'vach' },
        { x1: 8.8, y1: 9.4, x2: 8.8, y2: 14.4, cao: 2.4, loai: 'vach' },
        { x1: 12.8, y1: 9.4, x2: 12.8, y2: 14.4, cao: 2.4, loai: 'vach' },
        { x1: 17.4, y1: 9.4, x2: 17.4, y2: 14.4, cao: 2.4, loai: 'vach' },
        { x1: 22.0, y1: 9.4, x2: 22.0, y2: 14.4, cao: 2.4, loai: 'vach' },
        // Mặt hành lang chờ phía Nam (khe cửa từng phòng chụp)
        { x1: 0.2, y1: 14.4, x2: 2.2, y2: 14.4, cao: 2.1, loai: 'vach' },
        { x1: 3.2, y1: 14.4, x2: 7.0, y2: 14.4, cao: 2.1, loai: 'vach' },
        { x1: 8.0, y1: 14.4, x2: 11.0, y2: 14.4, cao: 2.1, loai: 'vach' },
        { x1: 12.0, y1: 14.4, x2: 15.6, y2: 14.4, cao: 2.1, loai: 'vach' },
        { x1: 16.6, y1: 14.4, x2: 20.2, y2: 14.4, cao: 2.1, loai: 'vach' },
        { x1: 21.2, y1: 14.4, x2: 24.8, y2: 14.4, cao: 2.1, loai: 'vach' },
      ],
      cuaSo: [{ canh: 'bac', tu: 1.6, den: 25.2 }],
      cuaRaVao: [
        { canh: 'dong', viTri: 7.3, rong: 1.8 },
        { canh: 'nam', viTri: 24.8, rong: 1.6 },
      ],
      noiThat: [
        // Máy MRI & thiết bị Dãy Bắc
        { loai: 'tu-thuoc', cx: 2.4, cy: 2.2, w: 2.8, d: 1.2 },
        { loai: 'may-cdha', cx: 7.6, cy: 2.5, w: 3.6, d: 2.2 },
        { loai: 'ban-lab', cx: 13.4, cy: 2.4, w: 3.4, d: 1.3 },
        { loai: 'ban-hop', cx: 18.7, cy: 2.4, w: 2.6, d: 1.3 },
        { loai: 'tu-ho-so', cx: 25.8, cy: 2.6, w: 0.8, d: 2.8 },
        // Máy CT, Tán sỏi & X-Quang 1–3 Dãy Nam
        { loai: 'giuong-benh', cx: 2.0, cy: 11.4, w: 1.8, d: 0.9 },
        { loai: 'may-cdha', cx: 6.3, cy: 11.6, w: 3.2, d: 2.0 },
        { loai: 'may-cdha', cx: 10.8, cy: 11.6, w: 2.4, d: 1.8 },
        { loai: 'may-cdha', cx: 15.1, cy: 11.6, w: 2.6, d: 1.8 },
        { loai: 'may-cdha', cx: 19.7, cy: 11.6, w: 2.6, d: 1.8 },
        { loai: 'may-cdha', cx: 24.2, cy: 11.6, w: 2.4, d: 1.8 },
        // Ghế Khu chờ CĐHA phía Nam
        { loai: 'ghe-cho', cx: 8.6, cy: 15.5, w: 6.2, d: 0.8 },
        { loai: 'ghe-cho', cx: 18.0, cy: 15.5, w: 5.4, d: 0.8 },
      ],
      nhanKhu: [],
      nhanBuongSan: [
        { nhan: 'P. KT MRI', x: 2.4, y: 4.35, laPhongTrong: true },
        { nhan: 'P. Chụp MRI', x: 7.6, y: 4.45, laPhongTrong: true },
        { nhan: 'P. Máy', x: 13.4, y: 4.35, laPhongTrong: true },
        { nhan: 'P. Trưởng khoa', x: 18.7, y: 4.35, laPhongTrong: true },
        { nhan: 'P. Hành chính CĐHA', x: 24.0, y: 4.5 },
        { nhan: 'P. Kỹ thuật Khoa CĐHA', x: 3.2, y: 7.3 },
        { nhan: 'Chuẩn bị', x: 2.0, y: 13.5, laPhongTrong: true },
        { nhan: 'P. Chụp CT', x: 6.3, y: 13.6, laPhongTrong: true },
        { nhan: 'P. Tán sỏi', x: 10.8, y: 13.6, laPhongTrong: true },
        { nhan: 'P. X-Quang 3', x: 15.1, y: 13.6, laPhongTrong: true },
        { nhan: 'P. X-Quang 2', x: 19.7, y: 13.6, laPhongTrong: true },
        { nhan: 'P. X-Quang 1', x: 24.2, y: 13.6, laPhongTrong: true },
      ],
      viTriMay: [
        { khopTen: ['hành chính'], x: 23.4, y: 2.95, w: 1.8, d: 0.92, huongQuay: 180, kieuBan: 'ban-may', congLanCad: 'T1.SW02.28', moTaGocCad: 'Phòng Hành chính CĐHA (góc Đông-Bắc)' },
        { khopTen: ['efilm 1'], x: 7.5, y: 7.65, w: 1.8, d: 0.92, huongQuay: 180, kieuBan: 'ban-may', congLanCad: 'T1.SW02.24', moTaGocCad: 'Phòng Kỹ thuật CĐHA | Trạm đọc phim eFilm 1' },
        { khopTen: ['efilm 2'], x: 12.7, y: 7.65, w: 1.8, d: 0.92, huongQuay: 180, kieuBan: 'ban-may', congLanCad: 'T1.SW02.25', moTaGocCad: 'Phòng Kỹ thuật CĐHA | Trạm đọc phim eFilm 2' },
        { khopTen: ['x-quang', 'ct'], x: 18.6, y: 7.3, w: 2.0, d: 1.0, huongQuay: 0, kieuBan: 'rack', congLanCad: 'T1.SW02.30', moTaGocCad: 'Bàn điều khiển trung tâm CT Scan & X-Quang' },
      ],
    };
  }

  // ================= TẦNG 1 — THĂM DÒ CHỨC NĂNG & NỘI SOI (BẮC: NỘI SOI/XỬ LÝ DC/HỒI TỈNH | NAM: P. 44, 45, 46, ĐIỆN TIM, ĐIỆN NÃO, ĐIỆN CƠ — SA 1, 2, 5 THUỘC CĐHA) =================
  if (maKhoaPhong === 'KNS') {
    return {
      rw: 27.6,
      rd: 20.8,
      trucCadPhong: 'Trục 11–15 | D–G (Tầng 1 | Khoa Thăm dò chức năng & Nội soi)',
      huongHanhLang:
        'Khớp thực tế Tầng 1 | Phía Bắc: P. MDF, Khoa Nội soi & TDCN (HC), 2 P. Nội soi – P. Xử lý dụng cụ, Hồi tỉnh & Khu Khí nén/Oxy | Hành lang ngang | Phía Nam: Quầy Tiếp nhận, P. 44–46, Điện tim, Điện não & Điện cơ (2 phòng đầu SA 1–2 và SA 5 thuộc Khoa CĐHA)',
      loaiSan: 'vo-trung',
      vachNoiBo: [
        // Dãy Bắc (Y = 0.2..9.0): P. MDF & Khoa Nội soi-TDCN (0.2..6.6) | P. Nội soi 1 / Xử lý DC / Nội soi 2 (6.6..13.2) | Hành lang dọc (13.2..15.2) | Oxy/Khí nén/Hồi tỉnh (15.2..21.4) | Lưu xác/VS (21.4..27.4)
        { x1: 6.6, y1: 0.2, x2: 6.6, y2: 9.0, cao: 2.0, loai: 'vach' },
        { x1: 0.2, y1: 4.0, x2: 6.6, y2: 4.0, cao: 2.0, loai: 'vach' },
        { x1: 0.2, y1: 9.0, x2: 4.4, y2: 9.0, cao: 2.0, loai: 'vach' },
        { x1: 5.6, y1: 9.0, x2: 13.2, y2: 9.0, cao: 2.0, loai: 'vach' },
        // Cụm 2 Phòng Nội soi kẹp giữa P. Xử lý dụng cụ (cửa mở sang hành lang dọc 13.2)
        { x1: 6.6, y1: 3.4, x2: 13.2, y2: 3.4, cao: 2.0, loai: 'vach' },
        { x1: 6.6, y1: 5.8, x2: 13.2, y2: 5.8, cao: 2.0, loai: 'vach' },
        { x1: 13.2, y1: 0.2, x2: 13.2, y2: 1.4, cao: 2.0, loai: 'vach' },
        { x1: 13.2, y1: 2.4, x2: 13.2, y2: 4.2, cao: 2.0, loai: 'vach' },
        { x1: 13.2, y1: 5.2, x2: 13.2, y2: 7.0, cao: 2.0, loai: 'vach' },
        { x1: 13.2, y1: 8.0, x2: 13.2, y2: 9.0, cao: 2.0, loai: 'vach' },
        // Khối Trung tâm Oxy/CO2, Khí nén/Hút & Hồi tỉnh (15.2..21.4) + Lưu xác & Vệ sinh (21.4..27.4)
        { x1: 15.2, y1: 0.2, x2: 15.2, y2: 6.8, cao: 2.0, loai: 'vach' },
        { x1: 15.2, y1: 8.0, x2: 15.2, y2: 9.0, cao: 2.0, loai: 'vach' },
        { x1: 15.2, y1: 2.8, x2: 21.4, y2: 2.8, cao: 2.0, loai: 'vach' },
        { x1: 15.2, y1: 5.8, x2: 21.4, y2: 5.8, cao: 2.0, loai: 'vach' },
        { x1: 21.4, y1: 0.2, x2: 21.4, y2: 9.0, cao: 2.0, loai: 'vach' },
        { x1: 21.4, y1: 5.2, x2: 27.4, y2: 5.2, cao: 2.0, loai: 'vach' },
        { x1: 15.2, y1: 9.0, x2: 27.4, y2: 9.0, cao: 2.0, loai: 'vach' },

        // Dãy Nam (Y = 12.0..20.6, 2 hàng phòng đấu lưng nhau Y = 16.3): Quầy TN | [SA 1–2 (CĐHA)] + P. 44–45 | [SA 5 (CĐHA)] + P. 46 + Điện tim/P.43 | Điện não & Điện cơ
        { x1: 4.4, y1: 12.0, x2: 4.4, y2: 20.6, cao: 1.75, loai: 'vach' },
        { x1: 0.8, y1: 12.8, x2: 3.8, y2: 12.8, cao: 1.12, loai: 'quay' },
        // Cụm 1 (X = 4.4..11.8): Cột Tây = SA 1 & SA 2 (CĐHA) | Cột Đông = Phòng 44 (Bắc) & Phòng 45 (Nam) của Nội soi
        { x1: 4.4, y1: 12.0, x2: 11.8, y2: 12.0, cao: 1.75, loai: 'vach' },
        { x1: 4.4, y1: 16.3, x2: 11.8, y2: 16.3, cao: 1.75, loai: 'vach' },
        { x1: 8.1, y1: 12.0, x2: 8.1, y2: 20.6, cao: 1.75, loai: 'vach' },
        { x1: 11.8, y1: 12.0, x2: 11.8, y2: 13.4, cao: 1.75, loai: 'vach' },
        { x1: 11.8, y1: 14.4, x2: 11.8, y2: 17.7, cao: 1.75, loai: 'vach' },
        { x1: 11.8, y1: 18.7, x2: 11.8, y2: 20.6, cao: 1.75, loai: 'vach' },
        // Cụm 2 (X = 13.2..19.8, sau lối đi 11.8..13.2): Cột Tây = Siêu âm 5 (CĐHA) & Phòng 46 (Nội soi) | Cột Đông = Điện tim & P. 43 / Điện tim GS
        { x1: 13.2, y1: 12.0, x2: 19.8, y2: 12.0, cao: 1.75, loai: 'vach' },
        { x1: 13.2, y1: 16.3, x2: 19.8, y2: 16.3, cao: 1.75, loai: 'vach' },
        { x1: 16.5, y1: 12.0, x2: 16.5, y2: 20.6, cao: 1.75, loai: 'vach' },
        { x1: 13.2, y1: 12.0, x2: 13.2, y2: 13.4, cao: 1.75, loai: 'vach' },
        { x1: 13.2, y1: 14.4, x2: 13.2, y2: 17.7, cao: 1.75, loai: 'vach' },
        { x1: 13.2, y1: 18.7, x2: 13.2, y2: 20.6, cao: 1.75, loai: 'vach' },
        { x1: 19.8, y1: 12.0, x2: 19.8, y2: 13.4, cao: 1.75, loai: 'vach' },
        { x1: 19.8, y1: 14.4, x2: 19.8, y2: 17.7, cao: 1.75, loai: 'vach' },
        { x1: 19.8, y1: 18.7, x2: 19.8, y2: 20.6, cao: 1.75, loai: 'vach' },
        // Cụm 3 (X = 21.2..27.4, sau lối đi 19.8..21.2): Điện não & Điện cơ
        { x1: 21.2, y1: 12.0, x2: 27.4, y2: 12.0, cao: 1.75, loai: 'vach' },
        { x1: 21.2, y1: 16.3, x2: 27.4, y2: 16.3, cao: 1.75, loai: 'vach' },
        { x1: 24.8, y1: 12.0, x2: 24.8, y2: 20.6, cao: 1.75, loai: 'vach' },
        { x1: 21.2, y1: 12.0, x2: 21.2, y2: 13.4, cao: 1.75, loai: 'vach' },
        { x1: 21.2, y1: 14.4, x2: 21.2, y2: 17.7, cao: 1.75, loai: 'vach' },
        { x1: 21.2, y1: 18.7, x2: 21.2, y2: 20.6, cao: 1.75, loai: 'vach' },
      ],
      cuaSo: [
        { canh: 'bac', tu: 1.2, den: 12.4 },
        { canh: 'bac', tu: 15.6, den: 26.4 },
      ],
      cuaRaVao: [
        { canh: 'tay', viTri: 10.5, rong: 2.0 },
        { canh: 'dong', viTri: 10.5, rong: 1.8 },
      ],
      noiThat: [
        // Dãy Bắc
        { loai: 'tu-server', cx: 3.4, cy: 1.8, w: 3.2, d: 1.2 },
        { loai: 'giuong-benh', cx: 11.5, cy: 1.6, w: 1.9, d: 0.9 },
        { loai: 'ban-lab', cx: 9.8, cy: 4.35, w: 3.6, d: 0.85 },
        { loai: 'giuong-benh', cx: 11.5, cy: 7.55, w: 1.9, d: 0.9 },
        { loai: 'giuong-benh', cx: 17.4, cy: 7.4, w: 1.8, d: 0.9 },
        { loai: 'giuong-benh', cx: 19.8, cy: 7.4, w: 1.8, d: 0.9 },
        // Ghế chờ hành lang ngang đặt lệch phía Nam để không đè nhãn hành lang
        { loai: 'ghe-cho', cx: 8.6, cy: 11.2, w: 3.6, d: 0.65 },
        { loai: 'ghe-cho', cx: 20.4, cy: 11.2, w: 3.6, d: 0.65 },
        // Giường tham chiếu trong các buồng trống (SA 1, SA 2, SA 5 của CĐHA & Điện não)
        { loai: 'giuong-benh', cx: 6.2, cy: 13.8, w: 1.7, d: 0.85 },
        { loai: 'giuong-benh', cx: 6.2, cy: 18.0, w: 1.7, d: 0.85 },
        { loai: 'giuong-benh', cx: 14.8, cy: 13.8, w: 1.7, d: 0.85 },
        { loai: 'giuong-benh', cx: 23.0, cy: 13.7, w: 1.7, d: 0.85 },
      ],
      nhanKhu: [],
      nhanBuongSan: [
        { nhan: 'P. MDF', x: 3.4, y: 3.3, laPhongTrong: true },
        { nhan: 'Khoa Nội soi & TDCN', x: 3.4, y: 8.3 },
        { nhan: 'P. Nội soi 1', x: 9.8, y: 2.9 },
        { nhan: 'P. Xử lý DC', x: 10.9, y: 5.3, laPhongTrong: true },
        { nhan: 'P. Nội soi 2', x: 10.6, y: 8.55 },
        { nhan: 'TT Oxy | CO2', x: 18.3, y: 1.6, laPhongTrong: true },
        { nhan: 'TT Khí nén | Hút', x: 18.3, y: 4.4, laPhongTrong: true },
        { nhan: 'Hồi tỉnh', x: 18.3, y: 8.5, laPhongTrong: true },
        { nhan: 'P. Lưu xác', x: 24.4, y: 2.8, laPhongTrong: true },
        { nhan: 'Vệ sinh', x: 24.4, y: 7.2, laPhongTrong: true },
        { nhan: 'Hành lang Nội soi – Siêu âm – Điện tim', x: 14.2, y: 10.0 },
        { nhan: 'Quầy Tiếp nhận', x: 2.3, y: 17.5 },
        { nhan: 'SA 1 (CĐHA)', x: 6.2, y: 15.5, laPhongTrong: true },
        { nhan: 'SA 2 (CĐHA)', x: 6.2, y: 19.8, laPhongTrong: true },
        { nhan: 'Phòng 44', x: 9.9, y: 15.65 },
        { nhan: 'Phòng 45', x: 9.9, y: 19.95 },
        { nhan: 'SA 5 (CĐHA)', x: 14.8, y: 15.5, laPhongTrong: true },
        { nhan: 'Phòng 46', x: 14.8, y: 19.95 },
        { nhan: 'Điện tim', x: 18.1, y: 15.65 },
        { nhan: 'Phòng 43', x: 18.1, y: 19.95 },
        { nhan: 'Điện não', x: 23.0, y: 15.45, laPhongTrong: true },
        { nhan: 'Điện cơ', x: 23.0, y: 19.95 },
        { nhan: 'Thang 9', x: 26.1, y: 14.1, laPhongTrong: true },
        { nhan: 'Đồ dơ', x: 26.1, y: 18.5, laPhongTrong: true },
      ],
      viTriMay: [
        { khopTen: ['hành chính'], x: 3.4, y: 6.1, w: 1.85, d: 0.95, huongQuay: 0, kieuBan: 'ban-may', congLanCad: 'T1.SW02.36', moTaGocCad: 'Khoa Nội soi & TDCN | Máy Hành chính Nội soi' },
        { khopTen: ['nội soi 1'], x: 9.1, y: 1.75, w: 1.65, d: 0.9, huongQuay: 180, kieuBan: 'ban-may', congLanCad: 'T1.SW02.37', moTaGocCad: 'Phòng Nội soi 1 (phía Bắc P. Xử lý dụng cụ)' },
        { khopTen: ['nội soi 2'], x: 9.1, y: 7.55, w: 1.65, d: 0.9, huongQuay: 180, kieuBan: 'ban-may', congLanCad: 'T1.SW02.38', moTaGocCad: 'Phòng Nội soi 2 (phía Nam P. Xử lý dụng cụ)' },
        { khopTen: ['quầy', 'tiếp nhận'], x: 2.3, y: 14.4, w: 1.9, d: 0.95, huongQuay: 180, kieuBan: 'quay', congLanCad: 'T1.SW02.35', moTaGocCad: 'Quầy tiếp nhận Khu Nội soi (đầu hành lang Tây)' },
        { khopTen: ['phòng 44', '44'], x: 9.9, y: 14.2, w: 1.48, d: 0.84, huongQuay: 180, kieuBan: 'ban-may', congLanCad: 'T1.SW03.30', moTaGocCad: 'Phòng 44 | Cột kế bên Siêu âm 1 (Nội soi)' },
        { khopTen: ['phòng 45', '45'], x: 9.9, y: 18.5, w: 1.48, d: 0.84, huongQuay: 180, kieuBan: 'ban-may', congLanCad: 'T1.SW03.31', moTaGocCad: 'Phòng 45 | Cột kế bên Siêu âm 2 (Nội soi)' },
        { khopTen: ['phòng 46', '46'], x: 14.8, y: 18.5, w: 1.48, d: 0.84, huongQuay: 180, kieuBan: 'ban-may', congLanCad: 'T1.SW03.32', moTaGocCad: 'Phòng 46 | Hàng Nam bên dưới Siêu âm 5 (Nội soi)' },
        { khopTen: ['điện tim'], x: 18.1, y: 14.2, w: 1.5, d: 0.84, huongQuay: 180, kieuBan: 'ban-may', congLanCad: 'T1.SW03.35', moTaGocCad: 'Phòng Điện tim (ECG)' },
        { khopTen: ['phòng 43', '43'], x: 18.1, y: 18.5, w: 1.48, d: 0.84, huongQuay: 180, kieuBan: 'ban-may', congLanCad: 'T1.SW03.29', moTaGocCad: 'Phòng 43 | Hàng Nam cạnh Phòng 46 & Điện tim' },
        { khopTen: ['điện cơ'], x: 23.0, y: 18.5, w: 1.5, d: 0.84, huongQuay: 180, kieuBan: 'ban-may', congLanCad: 'T1.SW03.36', moTaGocCad: 'Phòng Điện cơ (cạnh Điện não & Thang 9)' },
      ],
    };
  }

  // ================= TẦNG 1 — NHÀ THUỐC · QUẦY CẤP PHÁT THUỐC BHYT (KHỚP DWG & BẢNG TẦNG 1: KHỐI CHỮ L · 5 MÁY) =================
  if (maKhoaPhong === 'QPT') {
    return {
      rw: 19.2,
      rd: 14.4,
      trucCadPhong: 'Trục 7–9.5 | B–D (Tầng 1 | Nhà thuốc Bệnh viện, P. Tư vấn Dược & Quầy Cấp phát thuốc BHYT)',
      huongHanhLang:
        'Khớp DWG & bảng Tầng 1 | Dãy Bắc: Kho thuốc | Nhà thuốc BV & ô góc Đông-Bắc P. Tư vấn Dược (2 máy) có cửa mở xuống Sảnh | Dọc Tây quay mặt sang Đông: Quầy Cấp phát thuốc BHYT (3 máy)',
      loaiSan: 'gach-y-te',
      vachNoiBo: [
        // Dãy Bắc chữ L (Y = 0.2..5.4): Kho thuốc & Nhà thuốc BV (0.2..7.8) | Ô góc Đông-Bắc P. Tư vấn Dược · Nhà thuốc BV (7.8..15.2, Y = 0.2..5.2)
        { x1: 7.8, y1: 0.2, x2: 7.8, y2: 5.4, cao: 2.1, loai: 'vach' },
        { x1: 15.2, y1: 0.2, x2: 15.2, y2: 5.2, cao: 2.1, loai: 'vach' },
        // Tường Nam ô Đông-Bắc (khe cửa 1.6m góc Tây-Nam tại X = 7.8..9.4 mở xuống Sảnh khớp 100% DWG)
        { x1: 9.4, y1: 5.2, x2: 15.2, y2: 5.2, cao: 2.1, loai: 'vach' },
        // Vách ngăn Kho thuốc với Quầy Phát thuốc BHYT (khe cửa thông nội bộ X = 5.6..7.0)
        { x1: 0.2, y1: 5.4, x2: 5.6, y2: 5.4, cao: 2.1, loai: 'vach' },
        { x1: 7.0, y1: 5.4, x2: 7.8, y2: 5.4, cao: 2.1, loai: 'vach' },
        // Dãy Quầy Cấp phát thuốc BHYT chạy dọc Bắc–Nam (X = 7.8, Y = 5.8..13.6) quay mặt sang Đông ra Sảnh chờ
        { x1: 7.8, y1: 5.8, x2: 7.8, y2: 13.6, cao: 1.15, loai: 'quay' },
      ],
      cuaSo: [],
      cuaRaVao: [{ canh: 'bac', viTri: 17.2, rong: 1.8 }],
      noiThat: [
        // Kệ Kho thuốc phía Bắc-Tây & sau quầy BHYT
        { loai: 'tu-thuoc', cx: 2.4, cy: 1.5, w: 3.4, d: 1.0 },
        { loai: 'tu-thuoc', cx: 2.4, cy: 3.7, w: 3.4, d: 1.0 },
        { loai: 'tu-thuoc', cx: 2.0, cy: 9.8, w: 1.2, d: 6.2 },
        // Tủ hồ sơ / tủ thuốc mẫu sau 2 máy P. Tư vấn Dược
        { loai: 'tu-thuoc', cx: 11.5, cy: 0.9, w: 4.8, d: 0.72 },
        // Khu chờ lấy thuốc phía Đông (Sảnh chính)
        { loai: 'ghe-cho', cx: 15.6, cy: 9.1, w: 2.8, d: 2.8 },
        { loai: 'ghe-cho', cx: 15.6, cy: 12.5, w: 2.8, d: 2.2 },
      ],
      nhanKhu: [],
      nhanBuongSan: [
        { nhan: 'Kho thuốc | Nhà thuốc BV', x: 4.0, y: 4.75, laPhongTrong: true },
        { nhan: 'P. Tư vấn Dược | Nhà thuốc BV', x: 12.1, y: 4.55 },
        { nhan: 'Quầy Phát thuốc BHYT', x: 4.2, y: 13.7 },
        { nhan: 'Khu chờ lấy thuốc', x: 14.2, y: 6.7 },
      ],
      viTriMay: [
        // Ô góc Đông-Bắc (P. Tư vấn Dược · Nhà thuốc BV — 2 máy)
        {
          khopTen: ['tư vấn dược 1', 'tvd01'],
          x: 9.6,
          y: 2.85,
          w: 1.75,
          d: 0.95,
          huongQuay: 180,
          kieuBan: 'ban-may',
          congLanCad: 'T1.SW03.08',
          moTaGocCad: 'P. Tư vấn Dược | Nhà thuốc BV (Ô góc Đông-Bắc | Máy 1)',
        },
        {
          khopTen: ['tư vấn dược 2', 'tvd02'],
          x: 13.3,
          y: 2.85,
          w: 1.75,
          d: 0.95,
          huongQuay: 180,
          kieuBan: 'ban-may',
          congLanCad: 'T1.SW03.09',
          moTaGocCad: 'P. Tư vấn Dược | Nhà thuốc BV (Ô góc Đông-Bắc | Máy 2)',
        },
        // Dãy dọc Tây (Quầy Cấp phát thuốc BHYT — 3 máy)
        {
          khopTen: ['1-1', 'dược tầng 1-1'],
          x: 6.4,
          y: 7.4,
          w: 1.95,
          d: 1.05,
          huongQuay: 90,
          kieuBan: 'quay',
          congLanCad: 'T1.SW02.45',
          moTaGocCad: 'Quầy Cấp phát thuốc BHYT | Cửa 1 (quay mặt sang Đông)',
        },
        {
          khopTen: ['1-2', 'dược tầng 1-2'],
          x: 6.4,
          y: 10.0,
          w: 1.95,
          d: 1.05,
          huongQuay: 90,
          kieuBan: 'quay',
          congLanCad: 'T1.SW03.02',
          moTaGocCad: 'Quầy Cấp phát thuốc BHYT | Cửa 2 (quay mặt sang Đông)',
        },
        {
          khopTen: ['bhyt', 'thu dược'],
          x: 6.4,
          y: 12.5,
          w: 1.95,
          d: 1.05,
          huongQuay: 90,
          kieuBan: 'quay',
          congLanCad: 'T1.SW03.06',
          moTaGocCad: 'Quầy Thu Dược - BHYT | Cửa 3 phía Nam (quay mặt sang Đông)',
        },
      ],
    };
  }

  // ================= TẦNG 1 — SẢNH TIẾP NHẬN: ĐĂNG KÝ / TIẾP NHẬP / THU TIỀN / HƯỚNG DẪN =================
  if (maKhoaPhong === 'QHD') {
    return {
      rw: 16,
      rd: 11,
      trucCadPhong: 'Trục 10–11 | B–C (Tầng 1 | Trung tâm Sảnh chính)',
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
        { khopTen: ['1'], x: 5.8, y: 5.2, w: 2.3, d: 1.15, huongQuay: 180, kieuBan: 'quay', congLanCad: 'T1.SW03.12', moTaGocCad: 'Quầy Hướng dẫn bên trái | Quay mặt về Lối vào chính (Nam)' },
        { khopTen: ['2'], x: 10.2, y: 5.2, w: 2.3, d: 1.15, huongQuay: 180, kieuBan: 'quay', congLanCad: 'T1.SW03.13', moTaGocCad: 'Quầy Hướng dẫn bên phải | Quay mặt về Lối vào chính (Nam)' },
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
          : 'DÃY QUẦY THU TIỀN | BHYT (1–4)';
    return {
      rw: 18,
      rd: 11.5,
      trucCadPhong:
        maKhoaPhong === 'QDK'
          ? 'Trục 11.1–11.8 | D (Tầng 1 | Dãy Quầy Đăng ký)'
          : maKhoaPhong === 'QTN'
            ? 'Trục 11.8–12.4 | D (Tầng 1 | Dãy Quầy Tiếp nhập)'
            : 'Trục 12.4–13.1 | D (Tầng 1 | Dãy Quầy Thu tiền)',
      huongHanhLang: 'Dãy quầy ngang mặt tiền Sảnh chính | Nhân viên ngồi phía Bắc quay về Nam',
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
        moTaGocCad: `Ô quầy số ${i + 1} | Dãy quầy tiếp nhận mặt tiền Sảnh chính`,
      })),
    };
  }

  // ================= TẦNG 2 — KHOA XÉT NGHIỆM (GỘP 1 KHU THỐNG NHẤT LAB + HÀNH CHÍNH & LẤY MẪU — 11 MÁY) =================
  if (maKhoaPhong === 'KXN') {
    return {
      rw: 26.4,
      rd: 19.6,
      trucCadPhong: 'Trục 1–7 | D–G (Tầng 2 | Khoa Xét nghiệm)',
      huongHanhLang:
        'Khớp bảng Tầng 2 | Cánh Tây: XN Tự động & Sinh hóa – Huyết học | Dải giữa: Tiệt trùng, Kho hóa chất & Ngân hàng máu | Cánh Đông: Lab GPB, Lab Vi sinh & Hành chính XN | Mặt Nam giáp Khu chờ: Đọc KQ, Lấy mẫu BP & Tiếp nhận',
      loaiSan: 'vo-trung',
      vachNoiBo: [
        // Cánh Tây (X = 0.2..11.2, Y = 0.2..12.6): 3 khu Lab XN tự động & Sinh hóa - Huyết học
        { x1: 11.2, y1: 0.2, x2: 11.2, y2: 12.6, cao: 2.2, loai: 'kinh' },
        { x1: 0.2, y1: 4.4, x2: 9.4, y2: 4.4, cao: 2.1, loai: 'kinh' },
        { x1: 0.2, y1: 8.6, x2: 9.4, y2: 8.6, cao: 2.1, loai: 'kinh' },
        { x1: 0.2, y1: 12.6, x2: 9.2, y2: 12.6, cao: 2.2, loai: 'kinh' },

        // Dải giữa (X = 11.2..15.0): Tiệt trùng / Kho hóa chất / Ngân hàng máu
        { x1: 15.0, y1: 0.2, x2: 15.0, y2: 12.6, cao: 2.2, loai: 'vach' },
        { x1: 11.2, y1: 4.4, x2: 15.0, y2: 4.4, cao: 2.1, loai: 'vach' },
        { x1: 11.2, y1: 8.4, x2: 15.0, y2: 8.4, cao: 2.1, loai: 'vach' },
        { x1: 11.2, y1: 12.6, x2: 13.6, y2: 12.6, cao: 2.2, loai: 'vach' },

        // Cánh Đông (X = 16.4..26.2, tách bởi hành lang Thang 1): Lab GPB, Lab Vi sinh (Bắc) & P. Hành chính XN, Tiệt trùng, Kho (Nam)
        { x1: 16.4, y1: 0.2, x2: 16.4, y2: 12.6, cao: 2.2, loai: 'vach' },
        { x1: 21.3, y1: 0.2, x2: 21.3, y2: 6.0, cao: 2.2, loai: 'vach' },
        { x1: 16.4, y1: 6.0, x2: 26.2, y2: 6.0, cao: 2.2, loai: 'vach' },
        { x1: 22.8, y1: 6.0, x2: 22.8, y2: 12.6, cao: 2.2, loai: 'vach' },
        { x1: 22.8, y1: 9.2, x2: 26.2, y2: 9.2, cao: 2.1, loai: 'vach' },
        { x1: 16.4, y1: 12.6, x2: 18.6, y2: 12.6, cao: 2.2, loai: 'vach' },
        { x1: 19.8, y1: 12.6, x2: 26.2, y2: 12.6, cao: 2.2, loai: 'vach' },

        // Dãy Nam giáp Khu chờ (Y = 14.6..17.2): Đọc KQ | Lấy mẫu BP (Quầy ly tâm) | Tiếp nhận (Quầy nhận phiếu)
        { x1: 0.2, y1: 14.6, x2: 21.8, y2: 14.6, cao: 1.85, loai: 'kinh' },
        { x1: 6.6, y1: 14.6, x2: 6.6, y2: 17.2, cao: 1.85, loai: 'vach' },
        { x1: 15.2, y1: 14.6, x2: 15.2, y2: 17.2, cao: 1.85, loai: 'vach' },
        { x1: 21.8, y1: 14.6, x2: 21.8, y2: 17.2, cao: 1.85, loai: 'vach' },
        { x1: 0.2, y1: 17.2, x2: 5.2, y2: 17.2, cao: 1.85, loai: 'vach' },
        // Quầy mở mặt Nam cho Lấy mẫu BP & Tiếp nhận
        { x1: 6.8, y1: 17.2, x2: 21.6, y2: 17.2, cao: 1.12, loai: 'quay' },
      ],
      cuaSo: [
        { canh: 'bac', tu: 1.2, den: 25.0 },
        { canh: 'tay', tu: 1.0, den: 12.0 },
      ],
      cuaRaVao: [
        { canh: 'dong', viTri: 13.6, rong: 1.8 },
        { canh: 'nam', viTri: 24.0, rong: 1.8 },
      ],
      noiThat: [
        // Bàn phân tích cánh Tây
        { loai: 'ban-lab', cx: 5.4, cy: 1.55, w: 8.2, d: 1.0 },
        { loai: 'ban-lab', cx: 5.4, cy: 5.75, w: 8.2, d: 1.0 },
        { loai: 'ban-lab', cx: 5.4, cy: 9.85, w: 8.2, d: 1.0 },
        // Tủ hóa chất & Ngân hàng máu dải giữa
        { loai: 'tu-thuoc', cx: 13.1, cy: 2.2, w: 1.8, d: 1.0 },
        { loai: 'tu-thuoc', cx: 13.1, cy: 6.4, w: 1.8, d: 1.0 },
        { loai: 'tu-thuoc', cx: 13.1, cy: 10.5, w: 1.8, d: 1.0 },
        // Bàn Lab GPB & Vi sinh cánh Đông + tủ Tiệt trùng & Kho XN
        { loai: 'ban-lab', cx: 18.8, cy: 2.6, w: 3.4, d: 1.4 },
        { loai: 'ban-lab', cx: 23.7, cy: 2.6, w: 3.4, d: 1.4 },
        { loai: 'tu-thuoc', cx: 24.5, cy: 7.1, w: 1.6, d: 1.0 },
        { loai: 'tu-thuoc', cx: 24.5, cy: 10.4, w: 1.6, d: 1.0 },
        // Bàn phòng Đọc KQ & Ghế Khu chờ Xét nghiệm phía Nam (giáp KK3)
        { loai: 'ban-lab', cx: 3.2, cy: 15.8, w: 3.6, d: 1.0 },
        { loai: 'ghe-cho', cx: 6.4, cy: 18.5, w: 5.2, d: 0.85 },
        { loai: 'ghe-cho', cx: 16.8, cy: 18.5, w: 5.2, d: 0.85 },
      ],
      nhanKhu: [],
      nhanBuongSan: [
        { nhan: 'XN Tự động', x: 5.4, y: 0.65 },
        { nhan: 'Sinh hóa | Huyết học', x: 5.4, y: 4.85 },
        { nhan: 'XN Tự động | VIP', x: 5.4, y: 8.95 },
        { nhan: 'Tiệt trùng', x: 13.1, y: 3.7, laPhongTrong: true },
        { nhan: 'Kho hóa chất', x: 13.1, y: 7.7, laPhongTrong: true },
        { nhan: 'NH Máu', x: 13.1, y: 11.9, laPhongTrong: true },
        { nhan: 'Lab GPB', x: 18.85, y: 5.05, laPhongTrong: true },
        { nhan: 'Lab Vi sinh', x: 23.7, y: 5.05, laPhongTrong: true },
        { nhan: 'Hành chính Khoa XN', x: 19.6, y: 12.0 },
        { nhan: 'Tiệt trùng', x: 24.5, y: 8.55, laPhongTrong: true },
        { nhan: 'Kho XN', x: 24.5, y: 11.9, laPhongTrong: true },
        { nhan: 'Đọc KQ', x: 3.3, y: 16.5, laPhongTrong: true },
        { nhan: 'Lấy mẫu BP', x: 10.9, y: 15.1 },
        { nhan: 'Tiếp nhận', x: 18.5, y: 15.1 },
        { nhan: 'Khu chờ Xét nghiệm (giáp P. 32–36)', x: 11.8, y: 19.15 },
      ],
      viTriMay: [
        { khopTen: ['xét nghiệm 1'], x: 3.0, y: 3.0, w: 1.65, d: 0.9, huongQuay: 0, kieuBan: 'ban-may', congLanCad: 'T2.SW03.46', moTaGocCad: 'Khu máy XN tự động (Bắc) | Máy 1' },
        { khopTen: ['xét nghiệm 2'], x: 7.8, y: 3.0, w: 1.65, d: 0.9, huongQuay: 0, kieuBan: 'ban-may', congLanCad: 'T2.SW03.47', moTaGocCad: 'Khu máy XN tự động (Bắc) | Máy 2' },
        { khopTen: ['xét nghiệm 3'], x: 3.0, y: 7.2, w: 1.65, d: 0.9, huongQuay: 0, kieuBan: 'ban-may', congLanCad: 'T2.SW03.48', moTaGocCad: 'Khu Sinh hóa – Huyết học | Máy 3' },
        { khopTen: ['lis', 'xét nghiệm 4'], x: 7.8, y: 7.2, w: 1.8, d: 0.92, huongQuay: 0, kieuBan: 'rack', congLanCad: 'T2.SW03.49', moTaGocCad: 'Trạm kết nối LIS | Sinh hóa – Huyết học (Máy 4)' },
        { khopTen: ['xét nghiệm 5'], x: 3.0, y: 11.2, w: 1.65, d: 0.9, huongQuay: 0, kieuBan: 'ban-may', congLanCad: 'T2.SW03.50', moTaGocCad: 'Khu máy XN tự động (Nam) | Máy 5' },
        { khopTen: ['vip'], x: 7.8, y: 11.2, w: 1.8, d: 0.95, huongQuay: 0, kieuBan: 'lanh-dao', congLanCad: 'T2.SW03.51', moTaGocCad: 'Trạm Xét nghiệm VIP' },
        { khopTen: ['hành chính 1'], x: 17.8, y: 7.9, w: 1.6, d: 0.88, huongQuay: 0, kieuBan: 'ban-may', congLanCad: 'T2.SW03.43', moTaGocCad: 'Phòng Hành chính Khoa XN | Máy 1' },
        { khopTen: ['hành chính 2'], x: 21.1, y: 7.9, w: 1.6, d: 0.88, huongQuay: 0, kieuBan: 'ban-may', congLanCad: 'T2.SW03.44', moTaGocCad: 'Phòng Hành chính Khoa XN | Máy 2' },
        { khopTen: ['hành chính 3'], x: 19.5, y: 10.6, w: 1.6, d: 0.88, huongQuay: 180, kieuBan: 'ban-may', congLanCad: 'T2.SW03.45', moTaGocCad: 'Phòng Hành chính Khoa XN | Máy 3' },
        { khopTen: ['ly tâm'], x: 10.9, y: 16.1, w: 2.0, d: 0.95, huongQuay: 0, kieuBan: 'quay', congLanCad: 'T2.SW02.21', moTaGocCad: 'Khu Lấy mẫu BP | Quầy máy ly tâm' },
        { khopTen: ['nhận phiếu'], x: 18.5, y: 16.1, w: 2.0, d: 0.95, huongQuay: 0, kieuBan: 'quay', congLanCad: 'T2.SW02.22', moTaGocCad: 'Quầy Tiếp nhận | Nhận phiếu Xét nghiệm' },
      ],
    };
  }

  // ================= TẦNG 2 — KHU KHÁM 2, KHU KHÁM 3, KHU VIP (KHỚP 100% BẢNG SƠ ĐỒ TẦNG 2) =================
  if (maKhoaPhong === 'KK2') {
    if (p.includes('vip')) {
      return {
        rw: 24.4,
        rd: 18.6,
        trucCadPhong: 'Trục 10–13.1 | B–D (Tầng 2 | Khu Khám Bệnh VIP)',
        huongHanhLang:
          'Khớp bảng Tầng 2 | Dãy Bắc (Trái → Phải): P. Lấy mẫu XN | VIP 1 | VIP 2 | VIP 3 | VIP 4 | Cạnh Đông vát: P. Tư vấn | VIP 5 | VIP 6 | Bên trái là Quầy Tiếp nhận sát Thông tầng',
        loaiSan: 'go-lanh-dao',
        vachNoiBo: [
          // Dãy ngang Bắc (Y = 0.2..4.6): P. Lấy mẫu XN | VIP 1 | VIP 2 | VIP 3 | VIP 4
          { x1: 4.4, y1: 0.2, x2: 4.4, y2: 4.6, cao: 1.75, loai: 'vach' },
          { x1: 9.0, y1: 0.2, x2: 9.0, y2: 4.6, cao: 1.75, loai: 'vach' },
          { x1: 13.6, y1: 0.2, x2: 13.6, y2: 4.6, cao: 1.75, loai: 'vach' },
          { x1: 18.2, y1: 0.2, x2: 18.2, y2: 4.6, cao: 1.75, loai: 'vach' },
          // Mặt hành lang Nam của dãy Bắc (khe cửa 1.0m vào P. Lấy mẫu & VIP 1–4)
          { x1: 0.2, y1: 4.6, x2: 2.8, y2: 4.6, cao: 1.75, loai: 'vach' },
          { x1: 3.8, y1: 4.6, x2: 7.4, y2: 4.6, cao: 1.75, loai: 'vach' },
          { x1: 8.4, y1: 4.6, x2: 12.0, y2: 4.6, cao: 1.75, loai: 'vach' },
          { x1: 13.0, y1: 4.6, x2: 16.6, y2: 4.6, cao: 1.75, loai: 'vach' },
          { x1: 17.6, y1: 4.6, x2: 20.6, y2: 4.6, cao: 1.75, loai: 'vach' },
          { x1: 21.6, y1: 4.6, x2: 24.2, y2: 4.6, cao: 1.75, loai: 'vach' },

          // Dãy cạnh Đông (X = 18.6..24.2): P. Tư vấn | Phòng VIP 5 | Phòng VIP 6
          { x1: 18.6, y1: 8.8, x2: 24.2, y2: 8.8, cao: 1.75, loai: 'vach' },
          { x1: 18.6, y1: 13.6, x2: 24.2, y2: 13.6, cao: 1.75, loai: 'vach' },
          // Mặt hành lang Tây của dãy Đông (khe cửa 1.0m mở ra Sảnh chờ VIP)
          { x1: 18.6, y1: 4.6, x2: 18.6, y2: 6.2, cao: 1.75, loai: 'vach' },
          { x1: 18.6, y1: 7.2, x2: 18.6, y2: 11.4, cao: 1.75, loai: 'vach' },
          { x1: 18.6, y1: 12.4, x2: 18.6, y2: 16.2, cao: 1.75, loai: 'vach' },
          { x1: 18.6, y1: 17.2, x2: 18.6, y2: 18.4, cao: 1.75, loai: 'vach' },

          // Quầy Tiếp nhận Khu VIP dọc mép trái sát Thông tầng
          { x1: 4.1, y1: 12.6, x2: 4.1, y2: 17.4, cao: 1.12, loai: 'quay' },
        ],
        cuaSo: [
          { canh: 'bac', tu: 1.2, den: 23.0 },
          { canh: 'dong', tu: 1.4, den: 17.2 },
        ],
        cuaRaVao: [{ canh: 'tay', viTri: 10.6, rong: 1.8 }],
        noiThat: [
          // Bàn lấy mẫu XN & Giường khám VIP 1–4 (dãy Bắc)
          { loai: 'ban-lab', cx: 2.3, cy: 1.5, w: 2.4, d: 1.0 },
          { loai: 'giuong-benh', cx: 7.85, cy: 1.15, w: 1.55, d: 0.78 },
          { loai: 'giuong-benh', cx: 12.45, cy: 1.15, w: 1.55, d: 0.78 },
          { loai: 'giuong-benh', cx: 17.05, cy: 1.15, w: 1.55, d: 0.78 },
          { loai: 'giuong-benh', cx: 22.8, cy: 1.15, w: 1.65, d: 0.78 },
          // P. Tư vấn + Giường khám VIP 5–6 (dãy Đông)
          { loai: 'ban-hop', cx: 21.5, cy: 6.1, w: 2.2, d: 1.15 },
          { loai: 'giuong-benh', cx: 22.9, cy: 12.2, w: 1.55, d: 0.8 },
          { loai: 'giuong-benh', cx: 22.9, cy: 17.0, w: 1.55, d: 0.8 },
          // Sảnh chờ Khám VIP trung tâm
          { loai: 'sofa', cx: 8.6, cy: 15.8, w: 4.0, d: 1.1 },
          { loai: 'sofa', cx: 14.0, cy: 15.8, w: 4.0, d: 1.1 },
          { loai: 'ban-hop', cx: 11.3, cy: 12.4, w: 3.4, d: 1.5 },
          { loai: 'cay-xanh', cx: 5.2, cy: 17.3, w: 1.0, d: 1.0 },
          { loai: 'cay-xanh', cx: 17.3, cy: 17.3, w: 1.0, d: 1.0 },
        ],
        nhanKhu: [],
        nhanBuongSan: [
          // Dãy Bắc: P. Lấy mẫu XN | VIP 1 | VIP 2 | VIP 3 | VIP 4
          { nhan: 'Lấy mẫu XN', x: 2.3, y: 3.4, laPhongTrong: true },
          { nhan: 'Phòng VIP 1', x: 6.3, y: 3.85 },
          { nhan: 'Phòng VIP 2', x: 10.9, y: 3.85 },
          { nhan: 'Phòng VIP 3', x: 15.5, y: 3.85 },
          { nhan: 'Phòng VIP 4', x: 20.6, y: 3.85 },
          // Cạnh Đông: P. Tư vấn | VIP 5 | VIP 6
          { nhan: 'P. Tư vấn', x: 21.4, y: 8.15, laPhongTrong: true },
          { nhan: 'Phòng VIP 5', x: 20.5, y: 12.85 },
          { nhan: 'Phòng VIP 6', x: 20.5, y: 17.65 },
          // Phụ trợ & sảnh
          { nhan: 'Quầy Tiếp nhận', x: 2.1, y: 15.0 },
          { nhan: 'Cửa vào VIP →', x: 2.8, y: 10.6 },
          { nhan: 'Khu chờ Khám VIP', x: 11.3, y: 9.2 },
        ],
        viTriMay: [
          // Dãy Bắc: VIP 1 → VIP 2 → VIP 3 → VIP 4
          { khopTen: ['vip 1'], nhanHienThi: 'Phòng VIP 1', x: 5.75, y: 2.1, w: 1.5, d: 0.88, huongQuay: 0, kieuBan: 'lanh-dao', congLanCad: 'T2.SW03.01', moTaGocCad: 'Phòng VIP 1 | Dãy Bắc Khu Khám VIP (kế P. Lấy mẫu XN)' },
          { khopTen: ['vip 2'], nhanHienThi: 'Phòng VIP 2', x: 10.35, y: 2.1, w: 1.5, d: 0.88, huongQuay: 0, kieuBan: 'lanh-dao', congLanCad: 'T2.SW03.02', moTaGocCad: 'Phòng VIP 2 | Dãy Bắc Khu Khám VIP' },
          { khopTen: ['vip 3'], nhanHienThi: 'Phòng VIP 3', x: 14.95, y: 2.1, w: 1.5, d: 0.88, huongQuay: 0, kieuBan: 'lanh-dao', congLanCad: 'T2.SW03.04', moTaGocCad: 'Phòng VIP 3 | Dãy Bắc Khu Khám VIP' },
          { khopTen: ['vip 4'], nhanHienThi: 'Phòng VIP 4', x: 20.1, y: 2.1, w: 1.55, d: 0.88, huongQuay: 0, kieuBan: 'lanh-dao', congLanCad: 'T2.SW03.05', moTaGocCad: 'Phòng VIP 4 | Cuối dãy Bắc góc Đông-Bắc Khu VIP' },
          // Cạnh Đông vát: VIP 5 → VIP 6 (dưới P. Tư vấn)
          { khopTen: ['vip 5'], nhanHienThi: 'Phòng VIP 5', x: 20.6, y: 10.55, w: 1.55, d: 0.88, huongQuay: -90, kieuBan: 'lanh-dao', congLanCad: 'T2.SW03.08', moTaGocCad: 'Phòng VIP 5 | Dãy cạnh Đông-Nam Khu VIP (dưới P. Tư vấn)' },
          { khopTen: ['vip 6'], nhanHienThi: 'Phòng VIP 6', x: 20.6, y: 15.35, w: 1.55, d: 0.88, huongQuay: -90, kieuBan: 'lanh-dao', congLanCad: 'T2.SW03.09', moTaGocCad: 'Phòng VIP 6 | Góc Nam cạnh vát Khu VIP' },
        ],
      };
    }
    if (p.includes('sinh hiệu')) {
      return {
        rw: 14,
        rd: 10,
        trucCadPhong: 'Trục 7–8 | B–C (Tầng 2 | Sảnh Khu Khám 2)',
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
          { x: 7.0, y: 4.0, w: 2.4, d: 1.2, huongQuay: 180, kieuBan: 'quay', congLanCad: 'T2.SW02.07', moTaGocCad: 'Bàn đo sinh hiệu Tầng 2-1 | Sảnh giao Khu Khám 2' },
        ],
      };
    }
    return {
      rw: 24.4,
      rd: 19.0,
      trucCadPhong: 'Trục 7–10 | A–C (Tầng 2 | Khu Khám 2 | P. 9–18 & Niệu đồ)',
      huongHanhLang:
        'Khớp bảng Tầng 2 (từ lối Đông cạnh Khu VIP đi sang Tây) | Dãy Nam mặt tiền: P. 9 → P. 10 (2 máy) → P. 11 (2 máy) → P. 12 (trống) | Dãy giữa đối diện 9–12: P. Sinh hiệu T2 (1 máy) → P. 15 (trống) → P. 14 → P. 12A | Dãy Bắc giáp sau Nha khoa: P. Niệu đồ (2 máy) → P. 16 → P. 17 → P. 18 (trống)',
      loaiSan: 'gach-y-te',
      vachNoiBo: [
        // Dãy 3 (Bắc, giáp sau Trung tâm Nha khoa, Y = 0.2..4.6 — Phải → Trái: P. Niệu đồ 2 máy | P. 16 | P. 17 | P. 18 trống)
        { x1: 5.8, y1: 0.2, x2: 5.8, y2: 4.6, cao: 1.65, loai: 'vach' },
        { x1: 11.4, y1: 0.2, x2: 11.4, y2: 4.6, cao: 1.65, loai: 'vach' },
        { x1: 17.0, y1: 0.2, x2: 17.0, y2: 4.6, cao: 1.65, loai: 'vach' },
        // Mặt hành lang trên (Nam của Dãy 3, khe cửa 1.0m vào P. 18, 17, 16, Niệu đồ)
        { x1: 0.2, y1: 4.6, x2: 2.2, y2: 4.6, cao: 1.65, loai: 'vach' },
        { x1: 3.2, y1: 4.6, x2: 7.8, y2: 4.6, cao: 1.65, loai: 'vach' },
        { x1: 8.8, y1: 4.6, x2: 13.4, y2: 4.6, cao: 1.65, loai: 'vach' },
        { x1: 14.4, y1: 4.6, x2: 19.8, y2: 4.6, cao: 1.65, loai: 'vach' },
        { x1: 20.8, y1: 4.6, x2: 24.2, y2: 4.6, cao: 1.65, loai: 'vach' },

        // Dãy 2 (Giữa, Y = 7.2..11.6 — Phải → Trái: P. Sinh hiệu T2 đối diện P.9 | P. 15 trống | P. 14 | P. 12A)
        { x1: 0.2, y1: 7.2, x2: 24.2, y2: 7.2, cao: 1.65, loai: 'vach' },
        { x1: 6.2, y1: 7.2, x2: 6.2, y2: 11.6, cao: 1.65, loai: 'vach' },
        { x1: 12.2, y1: 7.2, x2: 12.2, y2: 11.6, cao: 1.65, loai: 'vach' },
        { x1: 18.2, y1: 7.2, x2: 18.2, y2: 11.6, cao: 1.65, loai: 'vach' },
        // Mặt hành lang dưới (Nam của Dãy 2, cửa mở xuống đối diện 9–12)
        { x1: 0.2, y1: 11.6, x2: 2.4, y2: 11.6, cao: 1.65, loai: 'vach' },
        { x1: 3.4, y1: 11.6, x2: 8.4, y2: 11.6, cao: 1.65, loai: 'vach' },
        { x1: 9.4, y1: 11.6, x2: 14.6, y2: 11.6, cao: 1.65, loai: 'vach' },
        { x1: 15.6, y1: 11.6, x2: 20.6, y2: 11.6, cao: 1.65, loai: 'vach' },
        { x1: 21.6, y1: 11.6, x2: 24.2, y2: 11.6, cao: 1.65, loai: 'vach' },

        // Dãy 1 (Nam mặt tiền, Y = 14.2..18.8 — Phải → Trái: P. 9 | P. 10 2 máy | P. 11 2 máy | P. 12 trống)
        { x1: 5.8, y1: 14.2, x2: 5.8, y2: 18.8, cao: 1.65, loai: 'vach' },
        { x1: 12.4, y1: 14.2, x2: 12.4, y2: 18.8, cao: 1.65, loai: 'vach' },
        { x1: 19.0, y1: 14.2, x2: 19.0, y2: 18.8, cao: 1.65, loai: 'vach' },
        // Mặt hành lang dưới (Bắc của Dãy 1, khe cửa 1.0m vào P. 12, 11, 10, 9)
        { x1: 0.2, y1: 14.2, x2: 2.2, y2: 14.2, cao: 1.65, loai: 'vach' },
        { x1: 3.2, y1: 14.2, x2: 8.4, y2: 14.2, cao: 1.65, loai: 'vach' },
        { x1: 9.4, y1: 14.2, x2: 15.0, y2: 14.2, cao: 1.65, loai: 'vach' },
        { x1: 16.0, y1: 14.2, x2: 20.8, y2: 14.2, cao: 1.65, loai: 'vach' },
        { x1: 21.8, y1: 14.2, x2: 24.2, y2: 14.2, cao: 1.65, loai: 'vach' },
      ],
      cuaSo: [
        // Cửa sổ mặt tiền phía Nam (Dãy 1: P. 9–12)
        { canh: 'nam', tu: 1.0, den: 11.4 },
        { canh: 'nam', tu: 13.0, den: 23.4 },
      ],
      cuaRaVao: [
        // Lối hành lang Đông (cạnh Khu VIP & Thang 5) và lối thông Tây (sang Sảnh Thang 4 & KK3)
        { canh: 'dong', viTri: 5.9, rong: 1.6 },
        { canh: 'dong', viTri: 12.9, rong: 1.6 },
        { canh: 'tay', viTri: 5.9, rong: 1.5 },
        { canh: 'tay', viTri: 12.9, rong: 1.6 },
      ],
      noiThat: [
        // Nội thất Dãy 3 Bắc (P. 18 trống, P. 17, P. 16, Phòng Niệu đồ & Loa gọi Khu 2 — chung phòng 2 máy)
        { loai: 'giuong-benh', cx: 4.4, cy: 1.15, w: 1.55, d: 0.76 },
        { loai: 'giuong-benh', cx: 10.1, cy: 1.15, w: 1.55, d: 0.76 },
        { loai: 'giuong-benh', cx: 15.7, cy: 1.15, w: 1.55, d: 0.76 },
        { loai: 'giuong-benh', cx: 22.9, cy: 1.0, w: 1.5, d: 0.74 },
        { loai: 'tu-thuoc', cx: 17.55, cy: 3.45, w: 0.65, d: 1.3 },
        // Bàn máy thứ 2 tham chiếu trong phòng kế Phòng 16 (vị trí Máy loa gọi Khu 2 do Phòng Điều dưỡng quản lý)
        { loai: 'ban-lab', cx: 19.0, cy: 2.1, w: 1.5, d: 0.9 },
        // Ghế chờ Hành lang trên (giữa Dãy 3 và Dãy 2)
        { loai: 'ghe-cho', cx: 6.2, cy: 5.9, w: 2.6, d: 0.78 },
        { loai: 'ghe-cho', cx: 13.8, cy: 5.9, w: 2.6, d: 0.78 },
        // Nội thất Dãy 2 Giữa (P. 12A, P. 14, P. 15 trống, P. Sinh hiệu T2 đối diện P.9)
        { loai: 'giuong-benh', cx: 4.9, cy: 8.15, w: 1.55, d: 0.76 },
        { loai: 'giuong-benh', cx: 10.9, cy: 8.15, w: 1.55, d: 0.76 },
        { loai: 'giuong-benh', cx: 16.9, cy: 8.15, w: 1.55, d: 0.76 },
        { loai: 'tu-thuoc', cx: 23.5, cy: 8.45, w: 0.72, d: 1.35 },
        // Ghế chờ Hành lang dưới (giữa Dãy 2 và Dãy 1)
        { loai: 'ghe-cho', cx: 6.2, cy: 12.9, w: 2.6, d: 0.78 },
        { loai: 'ghe-cho', cx: 13.8, cy: 12.9, w: 2.6, d: 0.78 },
        { loai: 'ghe-cho', cx: 20.8, cy: 12.9, w: 2.4, d: 0.78 },
        // Giường khám Dãy 1 Nam (P. 12 trống, P. 11, P. 10, P. 9)
        { loai: 'giuong-benh', cx: 4.3, cy: 17.65, w: 1.6, d: 0.78 },
        { loai: 'giuong-benh', cx: 11.1, cy: 17.95, w: 1.55, d: 0.76 },
        { loai: 'giuong-benh', cx: 17.7, cy: 17.95, w: 1.55, d: 0.76 },
        { loai: 'giuong-benh', cx: 22.9, cy: 17.85, w: 1.5, d: 0.76 },
      ],
      nhanKhu: [],
      nhanBuongSan: [
        // Dãy 3 Bắc (kế sau Trung tâm Nha khoa — Phải → Trái: Niệu đồ → 16 → 17 → 18 trống)
        { nhan: 'Phòng 18', x: 2.9, y: 2.55, laPhongTrong: true },
        { nhan: 'Phòng 17', x: 7.7, y: 3.85 },
        { nhan: 'Phòng 16', x: 13.3, y: 3.85 },
        { nhan: 'Loa gọi (P.ĐD)', x: 19.45, y: 1.05, laPhongTrong: true },
        { nhan: 'P. Niệu đồ | Loa gọi', x: 20.8, y: 3.85 },
        // Chỉ dẫn lối hành lang trên sát Khu VIP (hiển thị trên 2D)
        { nhan: 'Lối Khu VIP →', x: 20.8, y: 5.9 },
        // Dãy 2 Giữa (đối diện 9–12 — Phải → Trái: P. Sinh hiệu T2 → 15 trống → 14 → 12A)
        { nhan: 'Phòng 12A', x: 2.4, y: 10.85 },
        { nhan: 'Phòng 14', x: 8.4, y: 10.85 },
        { nhan: 'Phòng 15', x: 15.2, y: 9.6, laPhongTrong: true },
        { nhan: 'P. Sinh hiệu T2', x: 20.6, y: 10.85 },
        // Dãy 1 Nam mặt tiền (Phải → Trái: 9 → 10 → 11 → 12 trống)
        { nhan: 'Phòng 12', x: 2.9, y: 16.3, laPhongTrong: true },
        { nhan: 'Phòng 11', x: 7.6, y: 18.05 },
        { nhan: 'Phòng 10', x: 14.2, y: 18.05 },
        { nhan: 'Phòng 9', x: 20.4, y: 18.05 },
      ],
      viTriMay: [
        // Dãy 1 (Nam mặt tiền, từ Phải/Đông → Trái/Tây): Phòng 9 (1 máy), Phòng 10 (2 máy), Phòng 11 (2 máy), [Phòng 12 trống]
        {
          khopTen: ['phòng 9'],
          nhanHienThi: 'Phòng 9',
          x: 20.8,
          y: 16.35,
          w: 1.48,
          d: 0.88,
          huongQuay: 180,
          kieuBan: 'ban-may',
          congLanCad: 'T2.SW02.23',
          moTaGocCad: 'Phòng 9 (Tư vấn Thẩm mỹ) | Đầu dãy 1 phía Đông (1 máy)',
        },
        {
          khopTen: ['phòng 10-1', '10-1'],
          nhanHienThi: 'Phòng 10-1',
          x: 17.0,
          y: 16.35,
          w: 1.45,
          d: 0.88,
          huongQuay: 180,
          kieuBan: 'ban-may',
          congLanCad: 'T2.SW02.24',
          moTaGocCad: 'Phòng 10 | Vị trí 10-1 (chung phòng 2 máy)',
        },
        {
          khopTen: ['phòng 10-2', '10-2'],
          nhanHienThi: 'Phòng 10-2',
          x: 14.0,
          y: 16.35,
          w: 1.45,
          d: 0.88,
          huongQuay: 180,
          kieuBan: 'ban-may',
          congLanCad: 'T2.SW02.25',
          moTaGocCad: 'Phòng 10 | Vị trí 10-2 (chung phòng 2 máy)',
        },
        {
          khopTen: ['phòng 11-1', '11-1'],
          nhanHienThi: 'Phòng 11-1',
          x: 10.4,
          y: 16.35,
          w: 1.45,
          d: 0.88,
          huongQuay: 180,
          kieuBan: 'ban-may',
          congLanCad: 'T2.SW01.19',
          moTaGocCad: 'Phòng 11 (Tai Mũi Họng) | Vị trí 11-1 (chung phòng 2 máy)',
        },
        {
          khopTen: ['phòng 11-2', '11-2'],
          nhanHienThi: 'Phòng 11-2',
          x: 7.4,
          y: 16.35,
          w: 1.45,
          d: 0.88,
          huongQuay: 180,
          kieuBan: 'ban-may',
          congLanCad: 'T2.SW02.26',
          moTaGocCad: 'Phòng 11 (Tai Mũi Họng) | Vị trí 11-2 (chung phòng 2 máy)',
        },
        // Dãy 2 (Giữa, cửa mở Nam đối diện 9–12, Phải → Trái): P. Sinh hiệu T2 (đối diện P.9), [P. 15 trống], P. 14 (Mắt), P. 12A (Mắt)
        {
          khopTen: ['sinh hiệu', 'đối diện 9'],
          nhanHienThi: 'P. Sinh hiệu T2',
          x: 20.6,
          y: 9.15,
          w: 1.5,
          d: 0.88,
          huongQuay: 0,
          kieuBan: 'quay',
          congLanCad: 'T2.SW02.29',
          moTaGocCad: 'Phòng đối diện Phòng 9 | Bàn đo sinh hiệu Tầng 2-1 (1 máy)',
        },
        {
          khopTen: ['phòng 14'],
          nhanHienThi: 'Phòng 14',
          x: 8.4,
          y: 9.15,
          w: 1.48,
          d: 0.88,
          huongQuay: 0,
          kieuBan: 'ban-may',
          congLanCad: 'T2.SW02.30',
          moTaGocCad: 'Phòng 14 (Khám Mắt) | Dãy giữa (1 máy)',
        },
        {
          khopTen: ['phòng 12a', '12a'],
          nhanHienThi: 'Phòng 12A',
          x: 2.4,
          y: 9.15,
          w: 1.48,
          d: 0.88,
          huongQuay: 0,
          kieuBan: 'ban-may',
          congLanCad: 'T2.SW02.31',
          moTaGocCad: 'Phòng 12A (Khám Mắt) | Dãy giữa phía Tây (1 máy)',
        },
        // Dãy 3 (Bắc giáp sau Nha khoa, cửa mở Nam, Phải → Trái): Phòng Niệu đồ (2 máy), Phòng 16 (1 máy), Phòng 17 (1 máy), [Phòng 18 trống]
        {
          khopTen: ['niệu đồ 1', 'niệu dòng đồ', 'niệu đồ', 'phòng 37'],
          nhanHienThi: 'Phòng Niệu đồ 1',
          x: 21.9,
          y: 2.15,
          w: 1.45,
          d: 0.88,
          huongQuay: 0,
          kieuBan: 'ban-may',
          congLanCad: 'T2.SW02.32',
          moTaGocCad: 'Phòng Niệu đồ | Máy 1 (đầu dãy trên cạnh lối Khu VIP | chung 2 máy)',
        },
        {
          khopTen: ['niệu đồ 2', 'niệu 2'],
          nhanHienThi: 'Phòng Niệu đồ 2',
          x: 18.9,
          y: 2.15,
          w: 1.45,
          d: 0.88,
          huongQuay: 0,
          kieuBan: 'ban-may',
          congLanCad: 'T2.SW02.33',
          moTaGocCad: 'Phòng Niệu đồ | Máy 2 (đầu dãy trên cạnh lối Khu VIP | chung 2 máy)',
        },
        {
          khopTen: ['phòng 16'],
          nhanHienThi: 'Phòng 16',
          x: 13.3,
          y: 2.15,
          w: 1.48,
          d: 0.88,
          huongQuay: 0,
          kieuBan: 'ban-may',
          congLanCad: 'T2.SW02.34',
          moTaGocCad: 'Phòng 16 | Dãy trên Khu Khám 2 (1 máy)',
        },
        {
          khopTen: ['phòng 17', '17b'],
          nhanHienThi: 'Phòng 17',
          x: 7.7,
          y: 2.15,
          w: 1.48,
          d: 0.88,
          huongQuay: 0,
          kieuBan: 'ban-may',
          congLanCad: 'T2.SW02.35',
          moTaGocCad: 'Phòng 17 | Dãy trên Khu Khám 2 (1 máy)',
        },
      ],
    };
  }

  if (maKhoaPhong === 'KK3') {
    return {
      rw: 27.6,
      rd: 25.6,
      trucCadPhong: 'Trục 1–5 | A–D (Tầng 2 | Khu Khám 3 | P. Sinh hiệu & P. 19–36)',
      huongHanhLang:
        'Lối từ Thang 4 bên phải nhìn sang trái | Hành lang Nam: P. Sinh hiệu (2 máy) → P. 19–23 (trái), P. 26–24 (phải) | Hành lang giữa: Dãy 27 → 28 → Phòng Sản → 30 → 31 (cửa mở Nam | tay phải) | Hành lang Bắc giáp Xét nghiệm: Dãy 32 → 36 (cửa mở Bắc | tay trái, Khoa Xét nghiệm tay phải)',
      loaiSan: 'gach-y-te',
      vachNoiBo: [
        // Dãy 4 (Y = 3.0..7.2 — cửa mở Bắc vào hành lang Xét nghiệm Y = 0.2..3.0; tay trái là P. 32 → 36, tay phải là Khoa Xét nghiệm)
        { x1: 5.6, y1: 3.0, x2: 5.6, y2: 7.2, cao: 1.65, loai: 'vach' },
        { x1: 11.0, y1: 3.0, x2: 11.0, y2: 7.2, cao: 1.65, loai: 'vach' },
        { x1: 16.4, y1: 3.0, x2: 16.4, y2: 7.2, cao: 1.65, loai: 'vach' },
        { x1: 21.8, y1: 3.0, x2: 21.8, y2: 7.2, cao: 1.65, loai: 'vach' },
        // Mặt hành lang Bắc của Dãy 4 (khe cửa 1.0m mở lên phía Bắc vào P. 32–36)
        { x1: 0.2, y1: 3.0, x2: 4.1, y2: 3.0, cao: 1.65, loai: 'vach' },
        { x1: 5.1, y1: 3.0, x2: 9.5, y2: 3.0, cao: 1.65, loai: 'vach' },
        { x1: 10.5, y1: 3.0, x2: 14.9, y2: 3.0, cao: 1.65, loai: 'vach' },
        { x1: 15.9, y1: 3.0, x2: 20.3, y2: 3.0, cao: 1.65, loai: 'vach' },
        { x1: 21.3, y1: 3.0, x2: 25.7, y2: 3.0, cao: 1.65, loai: 'vach' },
        { x1: 26.7, y1: 3.0, x2: 27.4, y2: 3.0, cao: 1.65, loai: 'vach' },
        // Vách lưng chung Trục C giữa Dãy 4 (P. 32–36) và Dãy 3 (P. 27–31)
        { x1: 0.2, y1: 7.2, x2: 27.4, y2: 7.2, cao: 1.65, loai: 'vach' },

        // Dãy 3 (Y = 7.2..11.4 — cửa mở Nam vào hành lang giữa Y = 11.4..14.2; từ cửa Đông đi vào thì P. 27 → 31 nằm bên tay phải)
        { x1: 5.6, y1: 7.2, x2: 5.6, y2: 11.4, cao: 1.65, loai: 'vach' },
        { x1: 11.0, y1: 7.2, x2: 11.0, y2: 11.4, cao: 1.65, loai: 'vach' },
        { x1: 16.4, y1: 7.2, x2: 16.4, y2: 11.4, cao: 1.65, loai: 'vach' },
        { x1: 21.8, y1: 7.2, x2: 21.8, y2: 11.4, cao: 1.65, loai: 'vach' },
        // Mặt hành lang Nam của Dãy 3 (khe cửa 1.0m mở xuống hành lang giữa vào P. 31, 30, Sản, 28, 27)
        { x1: 0.2, y1: 11.4, x2: 4.1, y2: 11.4, cao: 1.65, loai: 'vach' },
        { x1: 5.1, y1: 11.4, x2: 9.5, y2: 11.4, cao: 1.65, loai: 'vach' },
        { x1: 10.5, y1: 11.4, x2: 14.9, y2: 11.4, cao: 1.65, loai: 'vach' },
        { x1: 15.9, y1: 11.4, x2: 20.3, y2: 11.4, cao: 1.65, loai: 'vach' },
        { x1: 21.3, y1: 11.4, x2: 25.7, y2: 11.4, cao: 1.65, loai: 'vach' },
        { x1: 26.7, y1: 11.4, x2: 27.4, y2: 11.4, cao: 1.65, loai: 'vach' },

        // Dãy 2 (Y = 14.2..18.2, khớp cận cảnh bảng Tầng 2): Vệ sinh (Tây) liền kề Kho | P. 24 | P. 25 | P. 26 (Đông sát Thang 4)
        { x1: 0.2, y1: 14.2, x2: 27.4, y2: 14.2, cao: 1.65, loai: 'vach' },
        { x1: 9.2, y1: 14.2, x2: 9.2, y2: 18.2, cao: 1.65, loai: 'vach' },
        { x1: 13.8, y1: 14.2, x2: 13.8, y2: 18.2, cao: 1.65, loai: 'vach' },
        { x1: 17.8, y1: 14.2, x2: 17.8, y2: 18.2, cao: 1.65, loai: 'vach' },
        { x1: 21.8, y1: 14.2, x2: 21.8, y2: 18.2, cao: 1.65, loai: 'vach' },
        // Mặt hành lang Nam của Dãy 2 (khe cửa 1.0m vào Vệ sinh, Kho, P. 24, 25, 26)
        { x1: 0.2, y1: 18.2, x2: 4.0, y2: 18.2, cao: 1.65, loai: 'vach' },
        { x1: 5.0, y1: 18.2, x2: 11.0, y2: 18.2, cao: 1.65, loai: 'vach' },
        { x1: 12.0, y1: 18.2, x2: 14.2, y2: 18.2, cao: 1.65, loai: 'vach' },
        { x1: 15.2, y1: 18.2, x2: 18.2, y2: 18.2, cao: 1.65, loai: 'vach' },
        { x1: 19.2, y1: 18.2, x2: 22.4, y2: 18.2, cao: 1.65, loai: 'vach' },
        { x1: 23.4, y1: 18.2, x2: 27.4, y2: 18.2, cao: 1.65, loai: 'vach' },

        // Dãy 1 (Nam, Y = 20.6..25.4 — đi từ Phải sát Thang 4 → Trái): P. 23 (1 máy) | P. 22 (trống) | P. 21 | P. 20 | P. 19 | P. Sinh hiệu (2 máy)
        { x1: 5.8, y1: 20.6, x2: 5.8, y2: 25.4, cao: 1.65, loai: 'vach' },
        { x1: 9.8, y1: 20.6, x2: 9.8, y2: 25.4, cao: 1.65, loai: 'vach' },
        { x1: 13.8, y1: 20.6, x2: 13.8, y2: 25.4, cao: 1.65, loai: 'vach' },
        { x1: 17.8, y1: 20.6, x2: 17.8, y2: 25.4, cao: 1.65, loai: 'vach' },
        { x1: 21.8, y1: 20.6, x2: 21.8, y2: 25.4, cao: 1.65, loai: 'vach' },
        // Mặt hành lang Nam của Dãy 1 (khe cửa 1.0m vào P. 23–19 và P. Sinh hiệu)
        { x1: 0.2, y1: 20.6, x2: 0.8, y2: 20.6, cao: 1.65, loai: 'vach' },
        { x1: 1.8, y1: 20.6, x2: 6.4, y2: 20.6, cao: 1.65, loai: 'vach' },
        { x1: 7.4, y1: 20.6, x2: 10.4, y2: 20.6, cao: 1.65, loai: 'vach' },
        { x1: 11.4, y1: 20.6, x2: 14.4, y2: 20.6, cao: 1.65, loai: 'vach' },
        { x1: 15.4, y1: 20.6, x2: 18.4, y2: 20.6, cao: 1.65, loai: 'vach' },
        { x1: 19.4, y1: 20.6, x2: 22.4, y2: 20.6, cao: 1.65, loai: 'vach' },
        { x1: 23.4, y1: 20.6, x2: 27.4, y2: 20.6, cao: 1.65, loai: 'vach' },
      ],
      cuaSo: [
        // Cửa sổ mặt ngoài cánh Tây (Trục 1, khớp bản vẽ CAD Tầng 2)
        { canh: 'tay', tu: 3.4, den: 11.2 },
        { canh: 'tay', tu: 15.2, den: 24.4 },
      ],
      cuaRaVao: [
        // Ba lối vào từ hành lang Đông & Sảnh Thang 4: hành lang Xét nghiệm (trên), hành lang giữa (P.27–31), hành lang dưới (P.Sinh hiệu/19–26)
        { canh: 'dong', viTri: 1.6, rong: 1.6 },
        { canh: 'dong', viTri: 12.8, rong: 1.6 },
        { canh: 'dong', viTri: 19.4, rong: 1.6 },
      ],
      noiThat: [
        // Ghế chờ Hành lang Bắc giáp Khoa Xét nghiệm (bên phải là Khoa Xét nghiệm, bên trái là P. 32–36)
        { loai: 'ghe-cho', cx: 6.4, cy: 1.0, w: 2.8, d: 0.72 },
        { loai: 'ghe-cho', cx: 19.6, cy: 1.0, w: 2.8, d: 0.72 },
        // Giường khám Dãy 4 (P. 32–36, đặt sát vách lưng phía Nam Y = 7.2)
        { loai: 'giuong-benh', cx: 4.5, cy: 6.25, w: 1.5, d: 0.78 },
        { loai: 'giuong-benh', cx: 9.9, cy: 6.25, w: 1.5, d: 0.78 },
        { loai: 'giuong-benh', cx: 15.3, cy: 6.25, w: 1.5, d: 0.78 },
        { loai: 'giuong-benh', cx: 20.7, cy: 6.25, w: 1.5, d: 0.78 },
        { loai: 'giuong-benh', cx: 26.15, cy: 6.25, w: 1.5, d: 0.78 },
        // Giường khám Dãy 3 (P. 31, 30, Phòng Sản, 28, 27, đặt sát vách lưng phía Bắc Y = 7.2)
        { loai: 'giuong-benh', cx: 4.35, cy: 8.05, w: 1.55, d: 0.78 },
        { loai: 'giuong-benh', cx: 9.75, cy: 8.05, w: 1.55, d: 0.78 },
        { loai: 'giuong-benh', cx: 15.15, cy: 8.05, w: 1.55, d: 0.78 },
        { loai: 'giuong-benh', cx: 20.55, cy: 8.05, w: 1.55, d: 0.78 },
        { loai: 'giuong-benh', cx: 26.05, cy: 8.05, w: 1.55, d: 0.78 },
        // Ghế chờ Hành lang giữa (trước dãy P. 27–31)
        { loai: 'ghe-cho', cx: 6.4, cy: 12.8, w: 2.8, d: 0.74 },
        { loai: 'ghe-cho', cx: 19.6, cy: 12.8, w: 2.8, d: 0.74 },
        // Khu Vệ sinh / Kho liền kề phía Tây + Giường khám Dãy 2 phía Đông (P. 24, 25, 26)
        { loai: 'tu-thuoc', cx: 11.5, cy: 15.0, w: 2.8, d: 0.72 },
        { loai: 'giuong-benh', cx: 16.65, cy: 15.15, w: 1.45, d: 0.76 },
        { loai: 'giuong-benh', cx: 20.65, cy: 15.15, w: 1.45, d: 0.76 },
        { loai: 'giuong-benh', cx: 26.05, cy: 15.15, w: 1.6, d: 0.78 },
        // Nội thất Dãy 1 (P. 23, P. 22 trống, P. 21, P. 20, P. 19, P. Sinh hiệu)
        { loai: 'giuong-benh', cx: 4.55, cy: 24.65, w: 1.5, d: 0.74 },
        { loai: 'giuong-benh', cx: 7.8, cy: 24.45, w: 1.5, d: 0.72 },
        { loai: 'giuong-benh', cx: 12.85, cy: 23.55, w: 1.36, d: 0.74 },
        { loai: 'giuong-benh', cx: 16.85, cy: 23.55, w: 1.36, d: 0.74 },
        { loai: 'giuong-benh', cx: 20.85, cy: 23.55, w: 1.36, d: 0.74 },
        { loai: 'tu-thuoc', cx: 26.75, cy: 21.75, w: 0.7, d: 1.4 },
      ],
      nhanKhu: [{ nhan: 'KHOA XÉT NGHIỆM', x: 13.7, y: 1.45 }],
      nhanBuongSan: [
        // Chỉ dẫn hành lang Bắc: từ cửa Đông vào thì Khoa Xét nghiệm bên phải, Dãy 32–36 bên trái
        { nhan: '↑ Khoa Xét nghiệm (tay phải) | P. 32–36 (tay trái)', x: 13.7, y: 1.95 },
        // Dãy 4 (cửa mở Bắc vào hành lang Xét nghiệm, đi cùng chiều Phải → Trái: 32 → 36)
        { nhan: 'Phòng 32', x: 23.4, y: 6.45 },
        { nhan: 'Phòng 33', x: 18.0, y: 6.45 },
        { nhan: 'Phòng 34', x: 12.6, y: 6.45 },
        { nhan: 'Phòng 35', x: 7.2, y: 6.45 },
        { nhan: 'Phòng 36', x: 1.8, y: 6.45 },
        // Dãy 3 (cửa mở Nam vào hành lang giữa, từ cửa Đông đi vào thì P. 27 → 31 nằm bên tay phải)
        { nhan: 'Phòng 31', x: 2.15, y: 10.65 },
        { nhan: 'Phòng 30', x: 7.55, y: 10.65 },
        { nhan: 'Phòng Sản', x: 12.95, y: 10.65 },
        { nhan: 'Phòng 28', x: 18.35, y: 10.65 },
        { nhan: 'Phòng 27', x: 23.75, y: 10.65 },
        // Dãy 2 (khớp bảng Tầng 2: Vệ sinh liền kề Kho | P. 24 | P. 25 | P. 26)
        { nhan: 'Vệ sinh', x: 4.7, y: 16.2, laPhongTrong: true },
        { nhan: 'Kho', x: 11.5, y: 16.6, laPhongTrong: true },
        { nhan: 'Phòng 24', x: 15.8, y: 17.45 },
        { nhan: 'Phòng 25', x: 19.8, y: 17.45 },
        { nhan: 'Phòng 26', x: 24.6, y: 17.45 },
        // Chỉ dẫn đầu hành lang Nam từ Sảnh Thang 4 lầu 2 (hiển thị trên 2D)
        { nhan: '← Lối từ Thang 4', x: 23.6, y: 19.4 },
        // Dãy 1 (Phải → Trái: P. Sinh hiệu 2 máy → P. 19–21 → P. 22 trống → P. 23 1 máy)
        { nhan: 'Phòng 23', x: 2.35, y: 24.78 },
        { nhan: 'Phòng 22', x: 8.25, y: 23.0, laPhongTrong: true },
        { nhan: 'Phòng 21', x: 11.8, y: 24.78 },
        { nhan: 'Phòng 20', x: 15.8, y: 24.78 },
        { nhan: 'Phòng 19', x: 19.8, y: 24.78 },
        { nhan: 'P. Sinh hiệu', x: 24.45, y: 24.75 },
      ],
      viTriMay: [
        // Dãy 1 (Nam, đi từ Phải sát Thang 4 → Trái): P. Sinh hiệu (2 máy), P. 19, P. 20, P. 21, [P. 22 trống], P. 23 (1 máy)
        {
          khopTen: ['kế p.19', 'sinh hiệu 1'],
          nhanHienThi: 'P. Sinh hiệu 1',
          x: 23.15,
          y: 23.45,
          w: 1.45,
          d: 0.86,
          huongQuay: 180,
          kieuBan: 'quay',
          congLanCad: 'T2.SW02.06',
          moTaGocCad: 'Phòng Sinh hiệu | Máy 1 (sát Phòng 19 | đầu dãy 1 từ Thang 4)',
        },
        {
          khopTen: ['tầng 2-2', 'sinh hiệu 2'],
          nhanHienThi: 'P. Sinh hiệu 2',
          x: 25.65,
          y: 23.45,
          w: 1.45,
          d: 0.86,
          huongQuay: 180,
          kieuBan: 'quay',
          congLanCad: 'T2.SW02.07',
          moTaGocCad: 'Phòng Sinh hiệu | Máy 2 (góc lối vào Thang 4 lầu 2)',
        },
        {
          khopTen: ['phòng 19'],
          nhanHienThi: 'Phòng 19',
          x: 19.05,
          y: 23.25,
          w: 1.38,
          d: 0.84,
          huongQuay: 180,
          kieuBan: 'ban-may',
          congLanCad: 'T2.SW02.05',
          moTaGocCad: 'Phòng 19 | Kế Phòng Sinh hiệu (1 máy)',
        },
        {
          khopTen: ['phòng 20'],
          nhanHienThi: 'Phòng 20',
          x: 15.05,
          y: 23.25,
          w: 1.38,
          d: 0.84,
          huongQuay: 180,
          kieuBan: 'ban-may',
          congLanCad: 'T2.SW02.04',
          moTaGocCad: 'Phòng 20 | Dãy 1 Khu Khám 3 (1 máy)',
        },
        {
          khopTen: ['phòng 21'],
          nhanHienThi: 'Phòng 21',
          x: 11.05,
          y: 23.25,
          w: 1.38,
          d: 0.84,
          huongQuay: 180,
          kieuBan: 'ban-may',
          congLanCad: 'T2.SW02.03',
          moTaGocCad: 'Phòng 21 | Dãy 1 Khu Khám 3 (1 máy)',
        },
        {
          khopTen: ['phòng 23'],
          nhanHienThi: 'Phòng 23',
          x: 2.35,
          y: 23.25,
          w: 1.42,
          d: 0.84,
          huongQuay: 180,
          kieuBan: 'ban-may',
          congLanCad: 'T2.SW02.01',
          moTaGocCad: 'Phòng 23 | Cuối dãy 1 phía Tây (1 máy)',
        },

        // Dãy 2 (ngang hàng P. Sinh hiệu → P. 20, bên Phải sát Thang 4): Phòng 26, Phòng 25, Phòng 24
        {
          khopTen: ['phòng 26'],
          nhanHienThi: 'Phòng 26',
          x: 23.85,
          y: 15.95,
          w: 1.45,
          d: 0.86,
          huongQuay: 0,
          kieuBan: 'ban-may',
          congLanCad: 'T2.SW02.08',
          moTaGocCad: 'Phòng 26 | Ngang đối diện Phòng Sinh hiệu, sát lối Thang 4 (1 máy)',
        },
        {
          khopTen: ['phòng 25'],
          nhanHienThi: 'Phòng 25',
          x: 19.05,
          y: 15.95,
          w: 1.38,
          d: 0.84,
          huongQuay: 0,
          kieuBan: 'ban-may',
          congLanCad: 'T2.SW02.09',
          moTaGocCad: 'Phòng 25 | Dãy 2 Khu Khám 3 (1 máy)',
        },
        {
          khopTen: ['phòng 24'],
          nhanHienThi: 'Phòng 24',
          x: 15.05,
          y: 15.95,
          w: 1.38,
          d: 0.84,
          huongQuay: 0,
          kieuBan: 'ban-may',
          congLanCad: 'T2.SW02.10',
          moTaGocCad: 'Phòng 24 | Dãy 2 Khu Khám 3 (1 máy)',
        },

        // Dãy 3 (cửa mở Nam vào hành lang giữa; từ cửa Đông đi vào thì bên tay phải: Phòng 27 → 28 → Phòng Sản → 30 → 31)
        {
          khopTen: ['phòng 27'],
          nhanHienThi: 'Phòng 27',
          x: 23.8,
          y: 9.0,
          w: 1.45,
          d: 0.86,
          huongQuay: 0,
          kieuBan: 'ban-may',
          congLanCad: 'T2.SW02.11',
          moTaGocCad: 'Phòng 27 | Đầu dãy 3 phía Đông, tay phải từ cửa vào (1 máy)',
        },
        {
          khopTen: ['phòng 28'],
          nhanHienThi: 'Phòng 28',
          x: 18.3,
          y: 9.0,
          w: 1.45,
          d: 0.86,
          huongQuay: 0,
          kieuBan: 'ban-may',
          congLanCad: 'T2.SW02.12',
          moTaGocCad: 'Phòng 28 | Dãy 3 Khu Khám 3 (1 máy)',
        },
        {
          khopTen: ['phòng sản', 'phòng 29', 'soi cổ tử cung'],
          nhanHienThi: 'Phòng Sản',
          x: 12.9,
          y: 9.0,
          w: 1.45,
          d: 0.86,
          huongQuay: 0,
          kieuBan: 'ban-may',
          congLanCad: 'T2.SW02.13',
          moTaGocCad: 'Phòng Sản (Phòng 29 cũ) | Dãy 3 Khu Khám 3 (1 máy)',
        },
        {
          khopTen: ['phòng 30'],
          nhanHienThi: 'Phòng 30',
          x: 7.5,
          y: 9.0,
          w: 1.45,
          d: 0.86,
          huongQuay: 0,
          kieuBan: 'ban-may',
          congLanCad: 'T2.SW02.14',
          moTaGocCad: 'Phòng 30 | Dãy 3 Khu Khám 3 (1 máy)',
        },
        {
          khopTen: ['phòng 31', 'gần xét nghiệm'],
          nhanHienThi: 'Phòng 31',
          x: 2.1,
          y: 9.0,
          w: 1.45,
          d: 0.86,
          huongQuay: 0,
          kieuBan: 'ban-may',
          congLanCad: 'T2.SW02.15',
          moTaGocCad: 'Phòng 31 | Cuối dãy 3 phía Tây (1 máy)',
        },

        // Dãy 4 (cửa mở Bắc vào hành lang giáp Xét nghiệm; từ cửa Đông đi vào thì bên tay trái là P. 32 → 36, bên tay phải là Khoa Xét nghiệm)
        {
          khopTen: ['phòng 32'],
          nhanHienThi: 'Phòng 32',
          x: 23.8,
          y: 5.0,
          w: 1.45,
          d: 0.86,
          huongQuay: 180,
          kieuBan: 'ban-may',
          congLanCad: 'T2.SW02.20',
          moTaGocCad: 'Phòng 32 | Đầu dãy 4 phía Đông, tay trái từ cửa hành lang Xét nghiệm (1 máy)',
        },
        {
          khopTen: ['phòng 33'],
          nhanHienThi: 'Phòng 33',
          x: 18.3,
          y: 5.0,
          w: 1.45,
          d: 0.86,
          huongQuay: 180,
          kieuBan: 'ban-may',
          congLanCad: 'T2.SW02.19',
          moTaGocCad: 'Phòng 33 | Dãy gần Khoa Xét nghiệm (1 máy)',
        },
        {
          khopTen: ['phòng 34'],
          nhanHienThi: 'Phòng 34',
          x: 12.9,
          y: 5.0,
          w: 1.45,
          d: 0.86,
          huongQuay: 180,
          kieuBan: 'ban-may',
          congLanCad: 'T2.SW02.18',
          moTaGocCad: 'Phòng 34 | Dãy gần Khoa Xét nghiệm (1 máy)',
        },
        {
          khopTen: ['phòng 35'],
          nhanHienThi: 'Phòng 35',
          x: 7.5,
          y: 5.0,
          w: 1.45,
          d: 0.86,
          huongQuay: 180,
          kieuBan: 'ban-may',
          congLanCad: 'T2.SW02.17',
          moTaGocCad: 'Phòng 35 | Dãy gần Khoa Xét nghiệm (1 máy)',
        },
        {
          khopTen: ['phòng 36'],
          nhanHienThi: 'Phòng 36',
          x: 2.1,
          y: 5.0,
          w: 1.45,
          d: 0.86,
          huongQuay: 180,
          kieuBan: 'ban-may',
          congLanCad: 'T2.SW02.16',
          moTaGocCad: 'Phòng 36 | Cuối dãy 4 phía Tây, gần Khoa Xét nghiệm (1 máy)',
        },
      ],
    };
  }

  // ================= TẦNG 2 — TRUNG TÂM NHA KHOA (KHỚP 100% BẢNG TẦNG 2: LABO/P. NHA/QUẦY + 2 P. TIỂU PHẪU + DÃY P. RHM 1–2, VIP, TƯ VẤN) =================
  if (maKhoaPhong === 'KRH') {
    return {
      rw: 24.4,
      rd: 15.8,
      trucCadPhong: 'Trục 5.5–9.5 | C–E (Tầng 2 | Trung tâm Nha Khoa)',
      huongHanhLang:
        'Khớp bảng Tầng 2 | Dãy Bắc: Labo Răng giả – X-Quang – Vô trùng, Phòng Nha & Quầy Tiếp nhận (Đông) | Dãy Nam hành lang Nha (đấu lưng Khu Khám 2): 2 Phòng Tiểu phẫu (Tây) & P. VIP RHM | P. Khám 2 RHM | P. Khám 1 RHM | P. Tư vấn (Đông)',
      loaiSan: 'gach-y-te',
      vachNoiBo: [
        // Dãy Bắc (Y = 0.2..6.0): X-Quang | Điều khiển | Đồ dơ & Vô trùng + Labo Răng giả (Tây) | Phòng Nha (giữa) | Quầy Tiếp nhận (Đông)
        { x1: 7.8, y1: 0.2, x2: 7.8, y2: 6.0, cao: 2.1, loai: 'vach' },
        { x1: 3.0, y1: 0.2, x2: 3.0, y2: 3.4, cao: 2.0, loai: 'vach' },
        { x1: 5.4, y1: 0.2, x2: 5.4, y2: 3.4, cao: 2.0, loai: 'vach' },
        { x1: 5.4, y1: 1.7, x2: 7.8, y2: 1.7, cao: 1.9, loai: 'vach' },
        { x1: 0.2, y1: 3.4, x2: 7.8, y2: 3.4, cao: 2.0, loai: 'vach' },
        { x1: 0.2, y1: 6.0, x2: 5.8, y2: 6.0, cao: 2.1, loai: 'vach' },
        { x1: 7.0, y1: 6.0, x2: 7.8, y2: 6.0, cao: 2.1, loai: 'vach' },
        // 2 vách kính lửng chia 3 khoang ghế điều trị trong Phòng Nha (7.8..19.0)
        { x1: 11.5, y1: 0.2, x2: 11.5, y2: 5.2, cao: 1.9, loai: 'kinh' },
        { x1: 15.2, y1: 0.2, x2: 15.2, y2: 5.2, cao: 1.9, loai: 'kinh' },
        { x1: 19.0, y1: 0.2, x2: 19.0, y2: 6.0, cao: 2.1, loai: 'kinh' },
        // Quầy Tiếp nhận Nha khoa góc Đông (19.0..24.2)
        { x1: 19.4, y1: 5.8, x2: 23.8, y2: 5.8, cao: 1.12, loai: 'quay' },

        // Dãy Nam hành lang Nha (Y = 9.4..15.6 — đấu lưng KK2): 2 P. Tiểu phẫu | P. VIP RHM | P. Khám 2 RHM | P. Khám 1 RHM | P. Tư vấn
        { x1: 3.9, y1: 9.4, x2: 3.9, y2: 15.6, cao: 1.75, loai: 'vach' },
        { x1: 7.6, y1: 9.4, x2: 7.6, y2: 15.6, cao: 1.75, loai: 'vach' },
        { x1: 11.8, y1: 9.4, x2: 11.8, y2: 15.6, cao: 1.75, loai: 'vach' },
        { x1: 16.0, y1: 9.4, x2: 16.0, y2: 15.6, cao: 1.75, loai: 'vach' },
        { x1: 20.2, y1: 9.4, x2: 20.2, y2: 15.6, cao: 1.75, loai: 'vach' },
        // Mặt hành lang Bắc của Dãy Nam (khe cửa 1.0m vào từng phòng)
        { x1: 0.2, y1: 9.4, x2: 1.5, y2: 9.4, cao: 1.75, loai: 'vach' },
        { x1: 2.5, y1: 9.4, x2: 5.2, y2: 9.4, cao: 1.75, loai: 'vach' },
        { x1: 6.2, y1: 9.4, x2: 9.2, y2: 9.4, cao: 1.75, loai: 'vach' },
        { x1: 10.2, y1: 9.4, x2: 13.4, y2: 9.4, cao: 1.75, loai: 'vach' },
        { x1: 14.4, y1: 9.4, x2: 17.6, y2: 9.4, cao: 1.75, loai: 'vach' },
        { x1: 18.6, y1: 9.4, x2: 21.6, y2: 9.4, cao: 1.75, loai: 'vach' },
        { x1: 22.6, y1: 9.4, x2: 24.2, y2: 9.4, cao: 1.75, loai: 'vach' },
      ],
      cuaSo: [{ canh: 'bac', tu: 1.5, den: 22.8 }],
      cuaRaVao: [{ canh: 'dong', viTri: 7.7, rong: 1.8 }],
      noiThat: [
        // Labo & X-Quang / Điều khiển / Vô trùng
        { loai: 'ban-lab', cx: 1.6, cy: 1.5, w: 2.0, d: 1.0 },
        { loai: 'ban-lab', cx: 4.2, cy: 1.5, w: 1.6, d: 1.0 },
        { loai: 'tu-thuoc', cx: 6.6, cy: 2.4, w: 1.6, d: 0.85 },
        { loai: 'ban-lab', cx: 3.8, cy: 4.7, w: 5.4, d: 1.1 },
        // 3 ghế nha trong Phòng Nha (Bắc)
        { loai: 'ghe-nha', cx: 9.6, cy: 2.5, w: 1.35, d: 2.2 },
        { loai: 'ghe-nha', cx: 13.3, cy: 2.5, w: 1.35, d: 2.2 },
        { loai: 'ghe-nha', cx: 17.1, cy: 2.5, w: 1.35, d: 2.2 },
        // Ghế chờ hành lang Trung tâm Nha khoa
        { loai: 'ghe-cho', cx: 12.6, cy: 7.7, w: 4.4, d: 0.9 },
        // 2 Phòng Tiểu phẫu (Tây Nam)
        { loai: 'giuong-benh', cx: 2.0, cy: 13.0, w: 1.7, d: 0.9 },
        { loai: 'giuong-benh', cx: 5.8, cy: 13.0, w: 1.7, d: 0.9 },
        // Ghế nha trong dãy phòng RHM (P. VIP RHM, P. Khám 2 RHM, P. Khám 1 RHM) + bàn P. Tư vấn
        { loai: 'ghe-nha', cx: 10.7, cy: 13.15, w: 1.2, d: 1.9 },
        { loai: 'ghe-nha', cx: 14.9, cy: 13.15, w: 1.2, d: 1.9 },
        { loai: 'ghe-nha', cx: 19.1, cy: 13.15, w: 1.2, d: 1.9 },
        { loai: 'ban-hop', cx: 22.2, cy: 12.6, w: 2.2, d: 1.35 },
      ],
      nhanKhu: [],
      nhanBuongSan: [
        { nhan: 'X-Quang', x: 1.6, y: 2.8, laPhongTrong: true },
        { nhan: 'Đ.Khiển', x: 4.2, y: 2.8, laPhongTrong: true },
        { nhan: 'Đồ dơ', x: 6.6, y: 1.15, laPhongTrong: true },
        { nhan: 'Vô trùng', x: 6.6, y: 3.05, laPhongTrong: true },
        { nhan: 'Labo Răng giả', x: 3.9, y: 5.5, laPhongTrong: true },
        { nhan: 'Phòng Nha (3 ghế điều trị)', x: 13.4, y: 5.4 },
        { nhan: 'Quầy Tiếp nhận', x: 21.6, y: 2.2 },
        { nhan: 'Hành lang Trung tâm Nha khoa', x: 18.6, y: 7.7 },
        { nhan: 'P. Tiểu phẫu', x: 2.0, y: 14.8, laPhongTrong: true },
        { nhan: 'P. Tiểu phẫu', x: 5.8, y: 14.8, laPhongTrong: true },
        { nhan: 'P. VIP RHM', x: 9.7, y: 15.0 },
        { nhan: 'P. Khám 2 RHM', x: 13.9, y: 15.0 },
        { nhan: 'P. Khám 1 RHM', x: 18.1, y: 15.0 },
        { nhan: 'P. Tư vấn', x: 22.2, y: 14.9, laPhongTrong: true },
      ],
      viTriMay: [
        { khopTen: ['quầy'], nhanHienThi: 'Quầy Nha 1', x: 21.6, y: 4.5, w: 2.1, d: 1.0, huongQuay: 0, kieuBan: 'quay', congLanCad: 'T2.SW02.40', moTaGocCad: 'Quầy Tiếp nhận Trung tâm Nha khoa (góc Đông sát hành lang chính)' },
        { khopTen: ['khám 1', 'sidexis'], nhanHienThi: 'P. Khám 1 (SIDEXIS)', x: 17.3, y: 12.0, w: 1.42, d: 0.88, huongQuay: 180, kieuBan: 'ban-may', congLanCad: 'T2.SW02.40A', moTaGocCad: 'Phòng khám 1 Răng Hàm Mặt (SIDEXIS)' },
        { khopTen: ['khám 2'], nhanHienThi: 'P. Khám 2 RHM', x: 13.1, y: 12.0, w: 1.42, d: 0.88, huongQuay: 180, kieuBan: 'ban-may', congLanCad: 'T2.SW02.40B', moTaGocCad: 'Phòng khám 2 Răng Hàm Mặt' },
        { khopTen: ['khám 3'], nhanHienThi: 'P. VIP RHM', x: 8.9, y: 12.0, w: 1.42, d: 0.88, huongQuay: 180, kieuBan: 'ban-may', congLanCad: 'T2.SW02.40C', moTaGocCad: 'Phòng VIP Răng Hàm Mặt (Phòng khám 3)' },
      ],
    };
  }

  // ================= TẦNG 2 & SẢNH CHÍNH TẦNG 1 — PHÒNG CÔNG NGHỆ THÔNG TIN (IT) =================
  if (maKhoaPhong === 'PCNTT') {
    if (p.includes('phòng họp') || p.includes('họp')) {
      return {
        rw: 14.4,
        rd: 9.4,
        trucCadPhong: 'Trục 11.8–13 | E–D (Tầng 2 | Phòng họp Tầng 2 — Cạnh Kế hoạch TH & Ban GĐ)',
        huongHanhLang: 'Hành lang chính Tầng 2 phía Bắc | Màn hình trình chiếu Windows 10 Pro của Phòng CNTT đặt đầu bàn họp phía Tây',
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
            moTaGocCad: 'Bàn điều khiển màn hình trình chiếu Phòng họp Tầng 2 (Windows 10 Pro) | Quay hướng Đông về phía bàn họp',
          },
        ],
      };
    }
    if (p.includes('thông tin')) {
      return {
        rw: 15,
        rd: 10.5,
        trucCadPhong: 'Trục 10–11 | C–B (Tầng 1 | Cạnh Quầy Hướng dẫn | Kiosk Thông tin)',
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
          { khopTen: ['thông tin', 'kiosk'], x: 10.6, y: 5.3, w: 2.0, d: 1.2, huongQuay: 180, kieuBan: 'rack', congLanCad: 'T1.SW03.10', moTaGocCad: 'Trụ Kiosk tra cứu thông tin | Đặt ngay bên cạnh Quầy Hướng dẫn Sảnh chính Tầng 1' },
        ],
      };
    }
    if (p.includes('bốc số') || p.includes('kiosk')) {
      return {
        rw: 14,
        rd: 10,
        trucCadPhong: 'Trục 12–13 | C–B (Tầng 1 | Ngay cửa Lối vào chính | Kiosk Bốc số)',
        huongHanhLang: 'Đặt ngay sau cửa kính Lối vào chính Tầng 1 | Bước vào cửa bốc số thứ tự rồi tới Quầy Tiếp nhận',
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
          { nhan: 'LỐI VÀO CHÍNH | KIOSK BỐC SỐ', x: 8.4, y: 8.0 },
        ],
        viTriMay: [
          { khopTen: ['bốc số', 'kiosk'], x: 7.0, y: 5.4, w: 2.0, d: 1.2, huongQuay: 180, kieuBan: 'rack', congLanCad: 'T1.SW03.09', moTaGocCad: 'Trụ Kiosk bốc số thứ tự tự động | Ngay sau cửa kính Lối vào chính Tầng 1' },
        ],
      };
    }
    // Giữ nguyên hướng mặt bằng Tầng 2 (Bắc = Phòng Server sau vách kính, Tây = dãy thẳng 4 bàn Hành chính 1–4 → tường ngăn tại Y = 11.0 → 2 bàn Phó phòng 1–2 sát tường Tây,
    // tường cuối phòng phía Nam đặt tủ nhỏ cạnh Phó phòng 2, cửa gỗ tường Đông thông sang hành lang)
    return {
      rw: 9.6,
      rd: 15.6,
      trucCadPhong: 'Trục 10.5–11 | E–C (Tầng 2 | 1 P. Server phía Bắc sau vách kính & 1 P. CNTT phía Nam)',
      huongHanhLang: 'Hành lang Tầng 2 phía Bắc & cửa ra vào phía Đông — dãy 4 máy Hành chính 1–4 và 2 máy Phó phòng 1–2 thẳng hàng sát tường Tây, ngăn cách bởi vách ngăn ở giữa, tủ áp tường Nam cuối phòng',
      loaiSan: 'ky-thuat',
      maChiaKhoaCad: 'T2-137 | T2-69/70',
      maTuDienCad: 'DB-T2-IT',
      vachNoiBo: [
        // Vách kính ngăn Phòng Server (phía Bắc) với Phòng CNTT (phía Nam), chừa cửa kính mở ở x = 6.9..8.2
        { x1: 0.08, y1: 4.0, x2: 6.9, y2: 4.0, cao: 2.55, loai: 'kinh' },
        { x1: 8.2, y1: 4.0, x2: 9.52, y2: 4.0, cao: 2.55, loai: 'kinh' },
        // Bức tường ngăn cách phía tường Tây (Y = 11.0) ngăn trực tiếp giữa dãy 4 máy Hành chính 1–4 và 2 máy Phó phòng 1–2
        { x1: 0.08, y1: 11.0, x2: 4.5, y2: 11.0, cao: 2.45, loai: 'vach' },
      ],
      cuaSo: [
        { canh: 'bac', tu: 1.4, den: 8.2 },
      ],
      cuaRaVao: [
        { canh: 'dong', viTri: 4.4, rong: 1.45 },
        { canh: 'dong', viTri: 11.45, rong: 1.15 },
      ],
      noiThat: [
        { loai: 'tu-server', cx: 2.2, cy: 1.5, w: 1.4, d: 1.1 },
        { loai: 'tu-server', cx: 4.8, cy: 1.5, w: 1.4, d: 1.1 },
        { loai: 'tu-server', cx: 7.4, cy: 1.5, w: 1.4, d: 1.1 },
        // Tủ nhỏ đặt áp sát tường cuối phòng (tường Nam) cạnh góc Phó phòng 2
        { loai: 'ban-lab', cx: 3.9, cy: 15.05, w: 1.65, d: 0.72 },
      ],
      nhanKhu: [
        { nhan: 'PHÒNG SERVER (T2-69/70)', x: 4.8, y: 3.05 },
        { nhan: 'PHÒNG CNTT (T2-137)', x: 5.0, y: 7.75 },
        { nhan: 'GÓC PHÓ PHÒNG', x: 6.1, y: 12.9 },
      ],
      viTriMay: [
        { khopTen: ['hành chính 1'], x: 1.35, y: 5.1, w: 1.55, d: 0.95, huongQuay: -90, kieuBan: 'ban-may', congLanCad: 'T2.SW02.44A', moTaGocCad: 'Dãy bàn IT sát tường bên trái (Tây) | Vị trí 1 | Màn hình quay hướng Đông' },
        { khopTen: ['hành chính 2'], x: 1.35, y: 6.8, w: 1.55, d: 0.95, huongQuay: -90, kieuBan: 'ban-may', congLanCad: 'T2.SW02.44B', moTaGocCad: 'Dãy bàn IT sát tường bên trái (Tây) | Vị trí 2 | Màn hình quay hướng Đông' },
        { khopTen: ['hành chính 3'], x: 1.35, y: 8.5, w: 1.55, d: 0.95, huongQuay: -90, kieuBan: 'ban-may', congLanCad: 'T2.SW02.44C', moTaGocCad: 'Dãy bàn IT sát tường bên trái (Tây) | Vị trí 3 | Màn hình quay hướng Đông' },
        { khopTen: ['hành chính 4'], x: 1.35, y: 10.1, w: 1.55, d: 0.95, huongQuay: -90, kieuBan: 'ban-may', congLanCad: 'T2.SW02.44D', moTaGocCad: 'Dãy bàn IT sát tường bên trái (Tây) | Vị trí 4 | Màn hình quay hướng Đông' },
        { khopTen: ['mini pc', 'dự phòng'], x: 8.25, y: 7.1, w: 1.55, d: 0.95, huongQuay: 90, kieuBan: 'rack', congLanCad: 'T2.SW02.44E', moTaGocCad: 'Bàn kỹ thuật ngay cạnh cửa ra vào (tường Đông) | Màn hình quay hướng Tây' },
        { khopTen: ['phó phòng 1'], x: 1.35, y: 12.05, w: 1.55, d: 0.95, huongQuay: -90, kieuBan: 'lanh-dao', congLanCad: 'T2.SW02.43A', moTaGocCad: 'Góc Phó phòng sát tường Tây | Bàn 1 (thẳng hàng dãy Hành chính 1–4, sau vách ngăn, màn hình quay hướng Đông)' },
        { khopTen: ['phó phòng 2'], x: 1.35, y: 13.75, w: 1.55, d: 0.95, huongQuay: -90, kieuBan: 'lanh-dao', congLanCad: 'T2.SW02.43B', moTaGocCad: 'Góc Phó phòng sát tường Tây | Bàn 2 (thẳng hàng Phó phòng 1 & dãy Hành chính 1–4, màn hình quay hướng Đông)' },
      ],
    };
  }

  // ================= TẦNG 1 & TẦNG 2 — PHÒNG TÀI CHÍNH - KẾ TOÁN (P. Kế toán T2, Quầy thu T2 [3 máy] & Quầy thu Trực đêm T1 [2 máy]) =================
  if (maKhoaPhong === 'PTCKT') {
    if (p.includes('trực đêm')) {
      return {
        rw: 14.4,
        rd: 10.4,
        trucCadPhong: 'Trục 7–8 | C–D (Tầng 1 | Quầy thu Trực đêm — Giáp Sân vườn, kế Nhà thuốc)',
        huongHanhLang: 'Quầy thu Trực đêm Tầng 1 đối diện Khoa CĐHA | 2 máy Win 11 | Cửa nhân viên bên Đông sát lối Nhà thuốc',
        loaiSan: 'gach-y-te',
        vachNoiBo: [{ x1: 1.8, y1: 5.2, x2: 12.6, y2: 5.2, cao: 1.12, loai: 'quay' }],
        cuaSo: [],
        cuaRaVao: [{ canh: 'dong', viTri: 2.2, rong: 1.4 }],
        noiThat: [
          { loai: 'tu-ho-so', cx: 7.2, cy: 1.05, w: 6.4, d: 0.9 },
          { loai: 'ghe-cho', cx: 7.2, cy: 8.2, w: 5.0, d: 0.95 },
        ],
        nhanKhu: [
          { nhan: 'QUẦY THU TRỰC ĐÊM (TẦNG 1)', x: 7.2, y: 2.3 },
          { nhan: 'HÀNH LANG GIAO DỊCH', x: 7.2, y: 9.6 },
        ],
        viTriMay: [
          { khopTen: ['trực đêm 1', 'dem1', ' 1'], x: 4.9, y: 4.1, w: 2.2, d: 1.15, huongQuay: 180, kieuBan: 'quay', congLanCad: 'T1.SW02.27', moTaGocCad: 'Quầy thu Trực đêm | Vị trí số 1 (Windows 11)' },
          { khopTen: ['trực đêm 2', 'dem2', ' 2'], x: 9.5, y: 4.1, w: 2.2, d: 1.15, huongQuay: 180, kieuBan: 'quay', congLanCad: 'T1.SW02.28', moTaGocCad: 'Quầy thu Trực đêm | Vị trí số 2 (Windows 11)' },
        ],
      };
    }
    if (p.includes('quầy thu')) {
      return {
        rw: 16.2,
        rd: 11,
        trucCadPhong: 'Trục 7–8 | B–C (Tầng 2 | Quầy thu Tầng 2)',
        huongHanhLang: 'Dãy 3 cửa Quầy thu ngân Tầng 2 hướng về Khu Khám 2–3',
        loaiSan: 'gach-y-te',
        vachNoiBo: [{ x1: 1.8, y1: 5.4, x2: 14.4, y2: 5.4, cao: 1.12, loai: 'quay' }],
        cuaSo: [],
        cuaRaVao: [{ canh: 'tay', viTri: 2.2, rong: 1.5 }],
        noiThat: [
          { loai: 'tu-ho-so', cx: 8.1, cy: 1.1, w: 6.8, d: 0.9 },
          { loai: 'ghe-cho', cx: 4.8, cy: 8.6, w: 3.6, d: 0.95 },
          { loai: 'ghe-cho', cx: 11.4, cy: 8.6, w: 3.6, d: 0.95 },
        ],
        nhanKhu: [
          { nhan: 'QUẦY THU NGÂN TẦNG 2', x: 8.1, y: 2.4 },
          { nhan: 'HÀNH LANG CHỜ THANH TOÁN', x: 8.1, y: 10.2 },
        ],
        viTriMay: [
          { khopTen: ['2-1'], x: 3.9, y: 4.3, w: 2.1, d: 1.1, huongQuay: 180, kieuBan: 'quay', congLanCad: 'T2.SW01.17', moTaGocCad: 'Quầy thu Tầng 2 | Cửa số 1 (Windows 11)' },
          { khopTen: ['2-2'], x: 8.1, y: 4.3, w: 2.1, d: 1.1, huongQuay: 180, kieuBan: 'quay', congLanCad: 'T2.SW01.18', moTaGocCad: 'Quầy thu Tầng 2 | Cửa số 2 (Linux)' },
          { khopTen: ['2-3'], x: 12.3, y: 4.3, w: 2.1, d: 1.1, huongQuay: 180, kieuBan: 'quay', congLanCad: 'T2.SW02.26', moTaGocCad: 'Quầy thu Tầng 2 | Cửa số 3 (Linux)' },
        ],
      };
    }
    return {
      rw: 23.2,
      rd: 12.6,
      trucCadPhong: 'Trục 12.2–13.5 | F–E (Tầng 2 | Phòng Tài chính - Kế toán & Phòng Thủ quỹ)',
      huongHanhLang:
        'Khớp ảnh bảng Tầng 2 | Cửa chính mở xuống Hành lang Khu Hành chính (Nam) vào Phòng Tài chính Kế toán bên trái (7 máy) | Cửa liên thông nửa trên sang Phòng Thủ quỹ bên phải (1 máy)',
      loaiSan: 'gach-y-te',
      vachNoiBo: [
        // Vách ngăn giữa Phòng Tài chính Kế toán (Trái) và Phòng Thủ quỹ (Phải), cửa thông ở nửa trên khớp ảnh thực tế
        { x1: 15.8, y1: 0.2, x2: 15.8, y2: 2.2, cao: 2.4, loai: 'vach' },
        { x1: 15.8, y1: 4.0, x2: 15.8, y2: 12.4, cao: 2.4, loai: 'vach' },
      ],
      cuaSo: [],
      cuaRaVao: [{ canh: 'nam', viTri: 13.8, rong: 1.6 }],
      noiThat: [
        { loai: 'cay-xanh', cx: 1.1, cy: 1.1, w: 0.85, d: 0.85 },
        { loai: 'tu-ho-so', cx: 8.2, cy: 0.9, w: 6.8, d: 0.8 },
        { loai: 'tu-ho-so', cx: 14.9, cy: 8.2, w: 0.85, d: 4.2 },
        { loai: 'tu-ho-so', cx: 19.6, cy: 1.0, w: 5.4, d: 0.9 },
        { loai: 'tu-ho-so', cx: 22.1, cy: 7.0, w: 0.95, d: 5.2 },
        { loai: 'ban-hop', cx: 19.5, cy: 9.8, w: 2.8, d: 1.2 },
      ],
      nhanKhu: [],
      nhanBuongSan: [
        { nhan: 'Phòng Tài chính Kế toán', x: 7.4, y: 11.6 },
        { nhan: 'Phòng Thủ quỹ', x: 19.5, y: 11.6 },
      ],
      viTriMay: [
        { khopTen: ['trưởng phòng'], x: 3.6, y: 2.6, w: 2.1, d: 1.15, huongQuay: 180, kieuBan: 'lanh-dao', congLanCad: 'T2.SW03.16', moTaGocCad: 'Bàn Trưởng phòng Tài chính - Kế toán' },
        { khopTen: ['phó phòng'], x: 10.8, y: 2.6, w: 2.1, d: 1.15, huongQuay: 180, kieuBan: 'lanh-dao', congLanCad: 'T2.SW03.17', moTaGocCad: 'Bàn Phó phòng Tài chính - Kế toán' },
        { khopTen: ['hành chính 1'], x: 3.4, y: 6.2, w: 1.8, d: 1.0, huongQuay: 180, kieuBan: 'ban-may', congLanCad: 'T2.SW03.18', moTaGocCad: 'Kế toán viên 1 | Phòng Tài chính Kế toán' },
        { khopTen: ['hành chính 2'], x: 7.4, y: 6.2, w: 1.8, d: 1.0, huongQuay: 180, kieuBan: 'ban-may', congLanCad: 'T2.SW03.19', moTaGocCad: 'Kế toán viên 2 | Phòng Tài chính Kế toán' },
        { khopTen: ['hành chính 3'], x: 11.4, y: 6.2, w: 1.8, d: 1.0, huongQuay: 180, kieuBan: 'ban-may', congLanCad: 'T2.SW03.20', moTaGocCad: 'Kế toán viên 3 | Phòng Tài chính Kế toán' },
        { khopTen: ['hành chính 4'], x: 3.4, y: 8.9, w: 1.8, d: 1.0, huongQuay: 0, kieuBan: 'ban-may', congLanCad: 'T2.SW03.21', moTaGocCad: 'Kế toán viên 4 | Phòng Tài chính Kế toán' },
        { khopTen: ['hành chính 5'], x: 7.4, y: 8.9, w: 1.8, d: 1.0, huongQuay: 0, kieuBan: 'ban-may', congLanCad: 'T2.SW03.22', moTaGocCad: 'Kế toán viên 5 | Phòng Tài chính Kế toán' },
        { khopTen: ['hành chính 6', 'thủ quỹ'], x: 19.2, y: 5.6, w: 2.0, d: 1.05, huongQuay: 0, kieuBan: 'ban-may', congLanCad: 'T2.SW03.23', moTaGocCad: 'Phòng Thủ quỹ | Bàn quản lý quỹ (liên thông từ P. Kế toán)' },
      ],
    };
  }

  // ================= TẦNG 2 — BAN GIÁM ĐỐC (GỘP 1 KHU THỐNG NHẤT: P. GIÁM ĐỐC & 3 P. PHÓ GĐ — 4 MÁY) =================
  if (maKhoaPhong === 'PBGD') {
    return {
      rw: 24.0,
      rd: 12.6,
      trucCadPhong: 'Trục 13–15 | D–F (Tầng 2 | Ban Giám đốc & Các Phó Giám đốc)',
      huongHanhLang: 'Phòng Giám đốc & bàn họp giao ban bên trái | 3 Phòng Phó Giám đốc ngăn vách kính bên phải',
      loaiSan: 'go-lanh-dao',
      vachNoiBo: [
        { x1: 8.4, y1: 0.2, x2: 8.4, y2: 9.2, cao: 2.5, loai: 'kinh' },
        { x1: 13.6, y1: 0.2, x2: 13.6, y2: 9.2, cao: 2.5, loai: 'kinh' },
        { x1: 18.8, y1: 0.2, x2: 18.8, y2: 9.2, cao: 2.5, loai: 'kinh' },
      ],
      cuaSo: [
        { canh: 'bac', tu: 1.2, den: 7.2 },
        { canh: 'bac', tu: 9.4, den: 12.6 },
        { canh: 'bac', tu: 14.6, den: 17.8 },
        { canh: 'bac', tu: 19.8, den: 22.8 },
      ],
      cuaRaVao: [{ canh: 'tay', viTri: 9.8, rong: 1.6 }],
      noiThat: [
        { loai: 'tu-ho-so', cx: 4.2, cy: 0.9, w: 4.4, d: 0.75 },
        { loai: 'ban-hop', cx: 4.2, cy: 8.2, w: 4.4, d: 1.7 },
        { loai: 'tu-ho-so', cx: 11.0, cy: 0.9, w: 2.6, d: 0.75 },
        { loai: 'tu-ho-so', cx: 16.2, cy: 0.9, w: 2.6, d: 0.75 },
        { loai: 'tu-ho-so', cx: 21.4, cy: 0.9, w: 2.6, d: 0.75 },
        { loai: 'sofa', cx: 11.0, cy: 7.8, w: 2.4, d: 0.95 },
        { loai: 'sofa', cx: 16.2, cy: 7.8, w: 2.4, d: 0.95 },
        { loai: 'sofa', cx: 21.4, cy: 7.8, w: 2.4, d: 0.95 },
      ],
      nhanKhu: [],
      nhanBuongSan: [
        { nhan: 'Phòng Giám đốc', x: 4.2, y: 11.4 },
        { nhan: 'Phòng Phó GĐ 1', x: 11.0, y: 11.4 },
        { nhan: 'Phòng Phó GĐ 2', x: 16.2, y: 11.4 },
        { nhan: 'Phòng Phó GĐ 3', x: 21.4, y: 11.4 },
      ],
      viTriMay: [
        { khopTen: ['giám đốc'], x: 4.2, y: 3.5, w: 2.6, d: 1.35, huongQuay: 180, kieuBan: 'lanh-dao', congLanCad: 'T2.SW03.06', moTaGocCad: 'Phòng Giám đốc | Bàn điều hành' },
        { khopTen: ['phó giám đốc 1'], x: 11.0, y: 3.6, w: 2.1, d: 1.15, huongQuay: 180, kieuBan: 'lanh-dao', congLanCad: 'T2.SW03.07', moTaGocCad: 'Phòng Phó Giám đốc 1' },
        { khopTen: ['phó giám đốc 2'], x: 16.2, y: 3.6, w: 2.1, d: 1.15, huongQuay: 180, kieuBan: 'lanh-dao', congLanCad: 'T2.SW03.26', moTaGocCad: 'Phòng Phó Giám đốc 2' },
        { khopTen: ['phó giám đốc 3'], x: 21.4, y: 3.6, w: 2.1, d: 1.15, huongQuay: 180, kieuBan: 'lanh-dao', congLanCad: 'T2.SW03.28', moTaGocCad: 'Phòng Phó Giám đốc 3' },
      ],
    };
  }

  // ================= TẦNG 2 — CÁC PHÒNG HÀNH CHÍNH & KHO (GỘP 1 MẶT BẰNG THỐNG NHẤT CHO QTTB, KHTH, CSKH) =================
  if (maKhoaPhong === 'PQTTB') {
    return {
      rw: 23.2,
      rd: 12.6,
      trucCadPhong: 'Trục 12.2–13.5 | F–E (Tầng 2 | Phòng Quản trị Thiết bị - VTYT)',
      huongHanhLang:
        'Khớp ảnh bảng Tầng 2 | Cửa chính mở lên hành lang Bắc vào Phòng Quản trị Thiết bị VTYT bên trái (8 máy) | Cửa liên thông nửa dưới sang Phòng Quản trị Thiết bị / Kho VTYT bên phải (1 máy)',
      loaiSan: 'gach-y-te',
      vachNoiBo: [
        // Vách ngăn giữa P. Quản trị Thiết bị VTYT (Trái) & P. Quản trị Thiết bị / Kho VTYT (Phải), cửa thông ở nửa dưới khớp ảnh thực tế
        { x1: 15.8, y1: 0.2, x2: 15.8, y2: 7.4, cao: 2.4, loai: 'vach' },
        { x1: 15.8, y1: 9.2, x2: 15.8, y2: 12.4, cao: 2.4, loai: 'vach' },
      ],
      cuaSo: [{ canh: 'bac', tu: 1.4, den: 11.4 }],
      cuaRaVao: [{ canh: 'bac', viTri: 13.8, rong: 1.6 }],
      noiThat: [
        { loai: 'cay-xanh', cx: 1.1, cy: 1.1, w: 0.85, d: 0.85 },
        { loai: 'tu-ho-so', cx: 14.9, cy: 3.8, w: 0.85, d: 3.4 },
        { loai: 'tu-thuoc', cx: 19.5, cy: 1.3, w: 5.2, d: 1.0 },
        { loai: 'tu-thuoc', cx: 22.1, cy: 5.8, w: 1.0, d: 5.4 },
        { loai: 'ban-lab', cx: 19.2, cy: 4.8, w: 3.2, d: 1.2 },
      ],
      nhanKhu: [],
      nhanBuongSan: [
        { nhan: 'P. Quản trị Thiết bị VTYT', x: 7.8, y: 11.6 },
        { nhan: 'P. Quản trị Thiết bị | Kho VTYT', x: 19.5, y: 11.6 },
      ],
      viTriMay: [
        { khopTen: ['trưởng phòng'], x: 3.8, y: 2.5, w: 2.1, d: 1.15, huongQuay: 180, kieuBan: 'lanh-dao', congLanCad: 'T2.SW03.45', moTaGocCad: 'Bàn Trưởng phòng QTTB' },
        { khopTen: ['phó phòng'], x: 10.6, y: 2.5, w: 2.1, d: 1.15, huongQuay: 180, kieuBan: 'lanh-dao', congLanCad: 'T2.SW03.46', moTaGocCad: 'Bàn Phó phòng QTTB' },
        { khopTen: ['hành chính 1'], x: 3.6, y: 6.4, w: 1.8, d: 1.0, huongQuay: 180, kieuBan: 'ban-may', congLanCad: 'T2.SW03.47', moTaGocCad: 'Hành chính Thiết bị 1' },
        { khopTen: ['hành chính 2'], x: 7.4, y: 6.4, w: 1.8, d: 1.0, huongQuay: 180, kieuBan: 'ban-may', congLanCad: 'T2.SW03.48', moTaGocCad: 'Hành chính Thiết bị 2' },
        { khopTen: ['hành chính 3'], x: 11.2, y: 6.4, w: 1.8, d: 1.0, huongQuay: 180, kieuBan: 'ban-may', congLanCad: 'T2.SW03.49', moTaGocCad: 'Hành chính Thiết bị 3' },
        { khopTen: ['hành chính 4'], x: 3.6, y: 8.8, w: 1.8, d: 1.0, huongQuay: 0, kieuBan: 'ban-may', congLanCad: 'T2.SW03.50', moTaGocCad: 'Hành chính Thiết bị 4' },
        { khopTen: ['hành chính 5'], x: 7.4, y: 8.8, w: 1.8, d: 1.0, huongQuay: 0, kieuBan: 'ban-may', congLanCad: 'T2.SW03.51', moTaGocCad: 'Hành chính Thiết bị 5' },
        { khopTen: ['hành chính 6'], x: 11.2, y: 8.8, w: 1.8, d: 1.0, huongQuay: 0, kieuBan: 'ban-may', congLanCad: 'T2.SW03.52', moTaGocCad: 'Hành chính Thiết bị 6' },
        { khopTen: ['kho'], x: 19.0, y: 8.4, w: 2.0, d: 1.05, huongQuay: 0, kieuBan: 'ban-may', congLanCad: 'T2.SW03.53', moTaGocCad: 'Bàn kiểm kê Kho VTYT' },
      ],
    };
  }
  if (maKhoaPhong === 'PKHTH') {
    return {
      rw: 22.0,
      rd: 12.2,
      trucCadPhong: 'Trục 11.5–12 | E–D (Tầng 2 | Phòng Kế hoạch tổng hợp & Kho hồ sơ)',
      huongHanhLang: 'Phòng Hành chính KHTH bên trái (6 máy) | Buồng Kho hồ sơ lưu trữ liên thông bên phải (1 máy)',
      loaiSan: 'gach-y-te',
      vachNoiBo: [
        { x1: 14.8, y1: 0.2, x2: 14.8, y2: 7.4, cao: 2.4, loai: 'vach' },
        { x1: 14.8, y1: 9.0, x2: 14.8, y2: 12.0, cao: 2.4, loai: 'vach' },
      ],
      cuaSo: [{ canh: 'bac', tu: 1.8, den: 13.4 }],
      cuaRaVao: [{ canh: 'tay', viTri: 7.6, rong: 1.5 }],
      noiThat: [
        { loai: 'cay-xanh', cx: 1.1, cy: 1.1, w: 0.85, d: 0.85 },
        { loai: 'tu-ho-so', cx: 18.4, cy: 1.4, w: 5.6, d: 0.95 },
        { loai: 'tu-ho-so', cx: 18.4, cy: 3.8, w: 5.6, d: 0.95 },
        { loai: 'tu-ho-so', cx: 21.0, cy: 7.8, w: 0.95, d: 3.8 },
      ],
      nhanKhu: [],
      nhanBuongSan: [
        { nhan: 'Phòng Kế hoạch tổng hợp', x: 7.4, y: 11.2 },
        { nhan: 'Kho hồ sơ lưu trữ', x: 18.4, y: 11.2 },
      ],
      viTriMay: [
        { khopTen: ['phó phòng', 'trưởng phòng'], x: 7.4, y: 2.5, w: 2.2, d: 1.15, huongQuay: 180, kieuBan: 'lanh-dao', congLanCad: 'T2.SW03.35', moTaGocCad: 'Bàn Phó phòng KHTH' },
        { khopTen: ['hành chính 1'], x: 3.4, y: 6.2, w: 1.8, d: 1.0, huongQuay: 180, kieuBan: 'ban-may', congLanCad: 'T2.SW03.36', moTaGocCad: 'Hành chính KHTH 1' },
        { khopTen: ['hành chính 2'], x: 7.2, y: 6.2, w: 1.8, d: 1.0, huongQuay: 180, kieuBan: 'ban-may', congLanCad: 'T2.SW03.37', moTaGocCad: 'Hành chính KHTH 2' },
        { khopTen: ['hành chính 3'], x: 11.0, y: 6.2, w: 1.8, d: 1.0, huongQuay: 180, kieuBan: 'ban-may', congLanCad: 'T2.SW03.38', moTaGocCad: 'Hành chính KHTH 3' },
        { khopTen: ['hành chính 4'], x: 5.2, y: 8.8, w: 1.8, d: 1.0, huongQuay: 0, kieuBan: 'ban-may', congLanCad: 'T2.SW03.39', moTaGocCad: 'Hành chính KHTH 4' },
        { khopTen: ['hành chính 5'], x: 9.4, y: 8.8, w: 1.8, d: 1.0, huongQuay: 0, kieuBan: 'ban-may', congLanCad: 'T2.SW03.40', moTaGocCad: 'Hành chính KHTH 5' },
        { khopTen: ['kho'], x: 18.0, y: 8.2, w: 2.0, d: 1.05, huongQuay: 0, kieuBan: 'ban-may', congLanCad: 'T2.SW03.41', moTaGocCad: 'Bàn Kho hồ sơ lưu trữ KHTH' },
      ],
    };
  }
  if (maKhoaPhong === 'PHCQT') {
    return taoKhuonVanPhongHanhChinh({ tenPhongNgan: 'Phòng Tổ chức - Hành chính', trucCad: 'Trục 12–12.7 | G–F (Tầng 2)', prefixLan: 'T2.SW03', startPort: 28, soMay: 4 });
  }
  if (maKhoaPhong === 'PQLCL') {
    return taoKhuonVanPhongHanhChinh({ tenPhongNgan: 'Phòng Quản lý chất lượng', trucCad: 'Trục 11.4–11.7 | G–F (Tầng 2 | Dải Bắc)', prefixLan: 'T2.SW03', startPort: 40, soMay: 4 });
  }
  if (maKhoaPhong === 'PDD') {
    // Tab 2: Máy loa gọi Khu 2 (thuộc Phòng Điều dưỡng) đặt thực tế trong phòng 2 máy kế bên Phòng 16 (đầu dãy Bắc Khu Khám 2, chung phòng với Máy Niệu đồ)
    if (p.includes('loa gọi') || p.includes('16')) {
      return {
        rw: 16.4,
        rd: 10.4,
        trucCadPhong: 'Trục 8.8–9.4 | B–C (Tầng 2 | Phòng kế Phòng 16 — Khu Khám 2 | 2 máy)',
        huongHanhLang:
          'Đầu dãy Bắc Khu Khám 2 sát lối sang Khu VIP | Chung phòng 2 máy kế bên Phòng 16: Máy loa gọi Khu 2 (thuộc Phòng Điều dưỡng) & Máy Niệu đồ (thuộc Khu Khám 2)',
        loaiSan: 'gach-y-te',
        vachNoiBo: [
          // Vách ngăn giữa Phòng 16 (bên trái, X = 0.2..6.6) và Phòng kế P.16 chứa 2 máy (bên phải, X = 6.6..16.2)
          { x1: 6.6, y1: 0.2, x2: 6.6, y2: 7.2, cao: 2.2, loai: 'vach' },
          // Mặt hành lang Khu Khám 2 (Y = 7.2) chừa cửa vào P.16 & cửa vào Phòng Loa gọi / Niệu đồ
          { x1: 0.2, y1: 7.2, x2: 2.5, y2: 7.2, cao: 2.2, loai: 'vach' },
          { x1: 3.9, y1: 7.2, x2: 10.2, y2: 7.2, cao: 2.2, loai: 'vach' },
          { x1: 11.8, y1: 7.2, x2: 16.2, y2: 7.2, cao: 2.2, loai: 'vach' },
        ],
        cuaSo: [],
        cuaRaVao: [
          { canh: 'dong', viTri: 8.8, rong: 1.6 },
          { canh: 'tay', viTri: 8.8, rong: 1.5 },
        ],
        noiThat: [
          // Nội thất tham chiếu bên Phòng 16 (giường khám + bàn khám P.16)
          { loai: 'giuong-benh', cx: 2.2, cy: 1.6, w: 2.0, d: 0.9 },
          { loai: 'ban-lab', cx: 4.5, cy: 3.6, w: 1.6, d: 0.9 },
          // Nội thất trong phòng 2 máy kế Phòng 16: giường khám + tủ vật tư + bàn máy thứ 2 (Máy Niệu đồ thuộc KK2)
          { loai: 'giuong-benh', cx: 14.4, cy: 1.5, w: 2.0, d: 0.9 },
          { loai: 'tu-thuoc', cx: 7.35, cy: 5.5, w: 0.8, d: 1.7 },
          { loai: 'ban-lab', cx: 13.6, cy: 4.0, w: 1.7, d: 0.95 },
          // Ghế chờ hành lang Khu Khám 2
          { loai: 'ghe-cho', cx: 5.4, cy: 9.1, w: 3.6, d: 0.8 },
          { loai: 'ghe-cho', cx: 12.6, cy: 9.1, w: 3.2, d: 0.8 },
        ],
        nhanKhu: [],
        nhanBuongSan: [
          { nhan: 'Phòng 16 (Khu Khám 2)', x: 3.4, y: 6.1, laPhongTrong: true },
          { nhan: 'Máy Niệu đồ (KK2)', x: 13.6, y: 2.8, laPhongTrong: true },
          { nhan: 'Phòng kế P.16 (2 máy)', x: 11.4, y: 6.2 },
          { nhan: 'Hành lang Khu Khám 2 | Lối Khu VIP →', x: 8.6, y: 8.15 },
        ],
        viTriMay: [
          {
            khopTen: ['loa gọi', 'khu 2', 'kkb2'],
            nhanHienThi: 'Máy loa gọi Khu 2',
            x: 9.6,
            y: 4.0,
            w: 1.75,
            d: 0.95,
            huongQuay: 0,
            kieuBan: 'ban-may',
            congLanCad: 'T2.SW02.33',
            moTaGocCad: 'Phòng kế Phòng 16 (chung phòng 2 máy với Máy Niệu đồ) | Máy loa gọi Khu 2 thuộc Phòng Điều dưỡng',
          },
        ],
      };
    }
    // Tab 1: Phòng Điều dưỡng chính (dải Bắc Tầng 2 — 2 máy: Trưởng phòng & Hành chính 1)
    return taoKhuonVanPhongHanhChinh({
      tenPhongNgan: 'Phòng Điều dưỡng',
      trucCad: 'Trục 9–9.5 | G–F (Tầng 2 | Dải Bắc bên trái Trực lãnh đạo)',
      prefixLan: 'T2.SW03',
      startPort: 27,
      soMay: 2,
    });
  }
  if (maKhoaPhong === 'PCSKH') {
    return {
      rw: 18.6,
      rd: 12.4,
      trucCadPhong: 'Trục 10–10.5 | G–F (Tầng 2 | Phòng Chăm sóc khách hàng)',
      huongHanhLang: 'Khu điều hành CSKH phía Bắc (3 máy) | Quầy tiếp nhận & đón khách phía Nam (1 máy)',
      loaiSan: 'gach-y-te',
      vachNoiBo: [
        { x1: 0.4, y1: 6.4, x2: 11.2, y2: 6.4, cao: 2.2, loai: 'kinh' },
        { x1: 13.0, y1: 6.4, x2: 18.2, y2: 6.4, cao: 2.2, loai: 'kinh' },
        { x1: 3.4, y1: 9.2, x2: 10.6, y2: 9.2, cao: 1.12, loai: 'quay' },
      ],
      cuaSo: [{ canh: 'bac', tu: 2.0, den: 16.6 }],
      cuaRaVao: [{ canh: 'tay', viTri: 9.6, rong: 1.5 }],
      noiThat: [
        { loai: 'tu-ho-so', cx: 17.6, cy: 3.2, w: 0.85, d: 3.4 },
        { loai: 'sofa', cx: 14.6, cy: 10.4, w: 3.8, d: 1.0 },
        { loai: 'cay-xanh', cx: 1.2, cy: 1.2, w: 0.9, d: 0.9 },
      ],
      nhanKhu: [],
      nhanBuongSan: [
        { nhan: 'Phòng Điều hành CSKH', x: 9.3, y: 5.5 },
        { nhan: 'Quầy Tiếp nhận khách hàng', x: 7.0, y: 11.4 },
      ],
      viTriMay: [
        { khopTen: ['trưởng phòng'], x: 4.2, y: 2.8, w: 2.1, d: 1.15, huongQuay: 180, kieuBan: 'lanh-dao', congLanCad: 'T2.SW02.42', moTaGocCad: 'Bàn Trưởng phòng CSKH' },
        { khopTen: ['phó phòng'], x: 9.6, y: 2.8, w: 2.1, d: 1.15, huongQuay: 180, kieuBan: 'lanh-dao', congLanCad: 'T2.SW02.43', moTaGocCad: 'Bàn Phó phòng CSKH' },
        { khopTen: ['hành chính'], x: 14.8, y: 2.8, w: 1.9, d: 1.05, huongQuay: 180, kieuBan: 'ban-may', congLanCad: 'T2.SW02.44', moTaGocCad: 'Bàn Hành chính CSKH' },
        { khopTen: ['tiếp nhận'], x: 7.0, y: 8.1, w: 2.2, d: 1.1, huongQuay: 180, kieuBan: 'quay', congLanCad: 'T2.SW02.41', moTaGocCad: 'Quầy tiếp nhận khách hàng CSKH' },
      ],
    };
  }
  if (maKhoaPhong === 'PKHDV') {
    return taoKhuonVanPhongHanhChinh({ tenPhongNgan: 'Phòng Phát triển dịch vụ', trucCad: 'Trục 11–11.4 | G–F (Tầng 2 | Dải Bắc)', prefixLan: 'T2.SW03', startPort: 47, soMay: 4 });
  }
  if (maKhoaPhong === 'PTTR') {
    return taoKhuonVanPhongHanhChinh({ tenPhongNgan: 'Ban Thanh tra - Kiểm tra', trucCad: 'Trục 11.7–12 | G–F (Tầng 2 | Dải Bắc sát Tổ chức HC)', prefixLan: 'T2.SW03', startPort: 42, soMay: 2 });
  }

  // ================= TẦNG 3 — KHOA PHẪU THUẬT - GÂY MÊ HỒI SỨC (GỘP 1 KHU THỐNG NHẤT 5 PHÒNG MỔ + CHUẨN BỊ & HC — 10 MÁY) =================
  if (maKhoaPhong === 'KGM') {
    return {
      rw: 26.8,
      rd: 15.6,
      trucCadPhong: 'Trục 1–9 | B–G (Tầng 3 | Khoa Phẫu thuật - Gây mê hồi sức)',
      huongHanhLang: 'Nửa Tây: 5 Phòng mổ áp lực dương (PM 2, 3, 4, 5, 9) | Nửa Đông: Chuẩn bị mổ, Quầy trực GMHS & P. Trưởng khoa – Hành chính',
      loaiSan: 'vo-trung',
      vachNoiBo: [
        // 5 buồng Phòng mổ bên Tây (X = 0.2..16.2)
        { x1: 5.5, y1: 0.2, x2: 5.5, y2: 6.4, cao: 2.5, loai: 'vach' },
        { x1: 10.9, y1: 0.2, x2: 10.9, y2: 6.4, cao: 2.5, loai: 'vach' },
        { x1: 0.2, y1: 6.4, x2: 16.2, y2: 6.4, cao: 2.5, loai: 'vach' },
        { x1: 0.2, y1: 8.8, x2: 16.2, y2: 8.8, cao: 2.5, loai: 'vach' },
        { x1: 8.2, y1: 8.8, x2: 8.2, y2: 15.4, cao: 2.5, loai: 'vach' },
        // Vách kính ngăn Khu Phòng mổ và Khu Chuẩn bị – Điều hành (có cửa thông hành lang vô trùng)
        { x1: 16.2, y1: 0.2, x2: 16.2, y2: 6.4, cao: 2.45, loai: 'kinh' },
        { x1: 16.2, y1: 8.8, x2: 16.2, y2: 15.4, cao: 2.45, loai: 'kinh' },
        // Phân khu Đông: Chuẩn bị mổ phía Bắc, Quầy trực & P. Trưởng khoa/HC phía Nam
        { x1: 16.2, y1: 6.4, x2: 26.6, y2: 6.4, cao: 2.3, loai: 'kinh' },
        { x1: 21.4, y1: 6.4, x2: 21.4, y2: 15.4, cao: 2.3, loai: 'vach' },
        { x1: 17.6, y1: 7.6, x2: 17.6, y2: 14.2, cao: 1.12, loai: 'quay' },
      ],
      cuaSo: [{ canh: 'bac', tu: 17.4, den: 25.4 }],
      cuaRaVao: [{ canh: 'dong', viTri: 7.0, rong: 1.7 }],
      noiThat: [
        // 5 bàn mổ
        { loai: 'ban-mo', cx: 2.8, cy: 3.1, w: 2.2, d: 1.1 },
        { loai: 'ban-mo', cx: 8.2, cy: 3.1, w: 2.2, d: 1.1 },
        { loai: 'ban-mo', cx: 13.5, cy: 3.1, w: 2.2, d: 1.1 },
        { loai: 'ban-mo', cx: 4.1, cy: 12.1, w: 2.2, d: 1.1 },
        { loai: 'ban-mo', cx: 12.2, cy: 12.1, w: 2.2, d: 1.1 },
        // Giường chuẩn bị mổ phía Bắc-Đông
        { loai: 'giuong-benh', cx: 18.6, cy: 2.0, w: 2.0, d: 0.95 },
        { loai: 'giuong-benh', cx: 21.8, cy: 2.0, w: 2.0, d: 0.95 },
        { loai: 'giuong-benh', cx: 24.8, cy: 2.0, w: 2.0, d: 0.95 },
        { loai: 'tu-ho-so', cx: 25.9, cy: 11.0, w: 0.8, d: 3.0 },
      ],
      nhanKhu: [],
      nhanBuongSan: [
        { nhan: 'Phòng mổ 2', x: 2.8, y: 1.0 },
        { nhan: 'Phòng mổ 3', x: 8.2, y: 1.0 },
        { nhan: 'Phòng mổ 4', x: 13.5, y: 1.0 },
        { nhan: 'Hành lang vô trùng', x: 8.2, y: 7.6 },
        { nhan: 'Phòng mổ 5', x: 4.1, y: 14.5 },
        { nhan: 'Phòng mổ 9', x: 12.2, y: 14.5 },
        { nhan: 'Phòng Chuẩn bị mổ', x: 21.4, y: 5.5 },
        { nhan: 'Quầy GMHS', x: 19.4, y: 14.6 },
        { nhan: 'P. Trưởng khoa & HC', x: 24.0, y: 14.6 },
      ],
      viTriMay: [
        { khopTen: ['mổ 2'], x: 4.4, y: 5.1, w: 1.4, d: 0.85, huongQuay: 90, kieuBan: 'rack', congLanCad: 'T3.SW02.11', moTaGocCad: 'Phòng mổ 2 (ốp chì)' },
        { khopTen: ['mổ 3'], x: 8.2, y: 5.1, w: 1.45, d: 0.85, huongQuay: 180, kieuBan: 'rack', congLanCad: 'T3.SW02.10', moTaGocCad: 'Phòng mổ 3' },
        { khopTen: ['mổ 4'], x: 12.0, y: 5.1, w: 1.4, d: 0.85, huongQuay: -90, kieuBan: 'rack', congLanCad: 'T3.SW02.08', moTaGocCad: 'Phòng mổ 4' },
        { khopTen: ['mổ 5'], x: 6.9, y: 11.8, w: 1.4, d: 0.85, huongQuay: 90, kieuBan: 'rack', congLanCad: 'T3.SW02.09', moTaGocCad: 'Phòng mổ 5 (ốp chì)' },
        { khopTen: ['mổ 9'], x: 9.5, y: 11.8, w: 1.4, d: 0.85, huongQuay: -90, kieuBan: 'rack', congLanCad: 'T3.SW02.05', moTaGocCad: 'Phòng mổ 9' },
        { khopTen: ['chờ mổ'], x: 21.6, y: 4.1, w: 1.85, d: 0.95, huongQuay: 0, kieuBan: 'quay', congLanCad: 'T3.SW02.17', moTaGocCad: 'Phòng Chờ mổ | Bàn theo dõi chuẩn bị mổ' },
        { khopTen: ['quầy 1'], x: 19.3, y: 9.1, w: 1.75, d: 0.95, huongQuay: -90, kieuBan: 'quay', congLanCad: 'T3.SW02.18', moTaGocCad: 'Quầy trực GMHS 1' },
        { khopTen: ['quầy 2'], x: 19.3, y: 12.3, w: 1.75, d: 0.95, huongQuay: -90, kieuBan: 'quay', congLanCad: 'T3.SW02.19', moTaGocCad: 'Quầy trực GMHS 2' },
        { khopTen: ['trưởng khoa'], x: 23.8, y: 8.8, w: 2.0, d: 1.05, huongQuay: 180, kieuBan: 'lanh-dao', congLanCad: 'T3.SW02.20', moTaGocCad: 'Phòng Trưởng khoa Phẫu thuật - GMHS' },
        { khopTen: ['hành chính'], x: 23.8, y: 12.4, w: 1.85, d: 1.0, huongQuay: 0, kieuBan: 'ban-may', congLanCad: 'T3.SW02.22', moTaGocCad: 'Bàn Hành chính tổng hợp lịch mổ' },
      ],
    };
  }

  // ================= TẦNG 3 — KHOA KIỂM SOÁT NHIỄM KHUẨN (TIẾP LIỆU THANH TRÙNG — TRỤC 1–4, B–A, T3.SW02.01..02) =================
  if (maKhoaPhong === 'KKS') {
    return {
      rw: 18,
      rd: 11,
      trucCadPhong: 'Tầng 3 | Trục 1–4 | B–A (Tiếp liệu thanh trùng)',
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
        { nhan: 'KHU RỬA | PHÂN LOẠI', x: 3.0, y: 9.8 },
        { nhan: 'KHU ĐÓNG GÓI TIỆT KHUẨN', x: 9.1, y: 9.8 },
        { nhan: 'KHO TIỆT TRÙNG', x: 15.2, y: 9.8 },
      ],
      viTriMay: [
        { khopTen: ['1'], x: 9.0, y: 2.8, w: 2.0, d: 1.1, huongQuay: 180, kieuBan: 'ban-may', congLanCad: 'T3.SW02.01', moTaGocCad: 'Khu Đóng gói tiệt khuẩn | Bàn hành chính 1' },
        { khopTen: ['2'], x: 15.0, y: 8.2, w: 2.0, d: 1.1, huongQuay: 0, kieuBan: 'ban-may', congLanCad: 'T3.SW02.02', moTaGocCad: 'Cửa cấp phát Kho Tiệt trùng | Bàn hành chính 2' },
      ],
    };
  }

  // ================= TẦNG 3 — KHOA DƯỢC (GỘP 1 KHU: KHO CHẴN + CẤP PHÁT NỘI TRÚ + HÀNH CHÍNH & LÃNH ĐẠO — 7 MÁY) =================
  if (maKhoaPhong === 'KDU') {
    return {
      rw: 24.0,
      rd: 13.0,
      trucCadPhong: 'Trục 7–10.3 | G–F (Tầng 3 | Khoa Dược)',
      huongHanhLang: 'Kho Chẵn bên Tây | Quầy Cấp phát thuốc nội trú ở giữa | Phòng Hành chính & Lãnh đạo Khoa Dược bên Đông',
      loaiSan: 'gach-y-te',
      vachNoiBo: [
        { x1: 10.2, y1: 0.2, x2: 10.2, y2: 12.6, cao: 2.4, loai: 'vach' },
        { x1: 16.4, y1: 0.2, x2: 16.4, y2: 8.2, cao: 2.4, loai: 'kinh' },
        { x1: 16.4, y1: 10.0, x2: 16.4, y2: 12.8, cao: 2.4, loai: 'kinh' },
        { x1: 10.6, y1: 6.2, x2: 16.0, y2: 6.2, cao: 1.15, loai: 'quay' },
      ],
      cuaSo: [{ canh: 'bac', tu: 2.0, den: 22.0 }],
      cuaRaVao: [{ canh: 'tay', viTri: 9.2, rong: 1.7 }],
      noiThat: [
        { loai: 'tu-thuoc', cx: 3.0, cy: 2.0, w: 4.4, d: 1.05 },
        { loai: 'tu-thuoc', cx: 3.0, cy: 5.0, w: 4.4, d: 1.05 },
        { loai: 'tu-thuoc', cx: 7.8, cy: 2.0, w: 3.6, d: 1.05 },
        { loai: 'tu-thuoc', cx: 7.8, cy: 5.0, w: 3.6, d: 1.05 },
        { loai: 'tu-ho-so', cx: 23.1, cy: 6.2, w: 0.85, d: 4.0 },
      ],
      nhanKhu: [],
      nhanBuongSan: [
        { nhan: 'Kho Chẵn | Kho Lẻ', x: 5.2, y: 12.0 },
        { nhan: 'Cấp phát nội trú', x: 13.3, y: 12.0 },
        { nhan: 'Hành chính & Lãnh đạo Dược', x: 20.1, y: 12.0 },
      ],
      viTriMay: [
        { khopTen: ['kho chẵn 1'], x: 3.0, y: 8.6, w: 1.9, d: 1.0, huongQuay: 0, kieuBan: 'ban-may', congLanCad: 'T3.SW02.14A', moTaGocCad: 'Kho Chẵn Khoa Dược | Bàn 1' },
        { khopTen: ['kho chẵn 2'], x: 7.4, y: 8.6, w: 1.9, d: 1.0, huongQuay: 0, kieuBan: 'ban-may', congLanCad: 'T3.SW02.14B', moTaGocCad: 'Kho Chẵn Khoa Dược | Bàn 2' },
        { khopTen: ['nội trú 1'], x: 12.0, y: 4.8, w: 1.85, d: 1.0, huongQuay: 180, kieuBan: 'quay', congLanCad: 'T3.SW02.15', moTaGocCad: 'Quầy phát thuốc nội trú 1' },
        { khopTen: ['nội trú 2'], x: 14.8, y: 4.8, w: 1.85, d: 1.0, huongQuay: 180, kieuBan: 'quay', congLanCad: 'T3.SW02.16', moTaGocCad: 'Quầy phát thuốc nội trú 2' },
        { khopTen: ['trưởng khoa'], x: 19.6, y: 2.6, w: 2.1, d: 1.1, huongQuay: 180, kieuBan: 'lanh-dao', congLanCad: 'T3.SW02.14C', moTaGocCad: 'Bàn Trưởng khoa Dược' },
        { khopTen: ['phó khoa'], x: 19.6, y: 6.2, w: 2.0, d: 1.05, huongQuay: 180, kieuBan: 'lanh-dao', congLanCad: 'T3.SW02.14D', moTaGocCad: 'Bàn Phó khoa Dược' },
        { khopTen: ['hành chính'], x: 19.6, y: 9.6, w: 1.9, d: 1.0, huongQuay: 0, kieuBan: 'ban-may', congLanCad: 'T3.SW02.14E', moTaGocCad: 'Bàn Hành chính Khoa Dược' },
      ],
    };
  }

  // ================= TẦNG 3 — KHOA SẢN PHỤ KHOA (GỘP 1 KHU: QUẦY TRỰC + TRƯỞNG KHOA & HÀNH CHÍNH — 6 MÁY) =================
  if (maKhoaPhong === 'KSN') {
    return taoKhuonQuayTrucThapChuV({
      tang: 3,
      canh: 'phai',
      trucCad: 'Trục 10–14 | C–E (Tầng 3 | Khoa Sản phụ khoa)',
      coPhongTruongKhoa: true,
      prefixLan: 'T3.SW02',
      portsQuay: ['T3.SW02.31', 'T3.SW02.32', 'T3.SW02.33', 'T3.SW02.34', 'T3.SW02.35', 'T3.SW02.30'],
      portTruongKhoa: 'T3.SW02.28',
    });
  }

  // ================= TẦNG 4 — TIM MẠCH & CAN THIỆP (DSA) (GỘP 1 KHU: QUẦY TIM MẠCH + PHÒNG DSA — 5 MÁY) =================
  if (maKhoaPhong === 'KTM') {
    return {
      rw: 23.8,
      rd: 13.0,
      trucCadPhong: 'Trục 7–10 | C–G (Tầng 4 | Khoa Tim mạch & Can thiệp DSA)',
      huongHanhLang: 'Quầy Điều dưỡng trực Tim mạch bên trái (4 máy) | Phòng Điều khiển & Chụp mạch DSA bên phải (1 máy)',
      loaiSan: 'vo-trung',
      vachNoiBo: [
        // Quầy trực Tim mạch bên Tây
        { x1: 2.0, y1: 3.4, x2: 11.4, y2: 3.4, cao: 1.12, loai: 'quay' },
        { x1: 2.0, y1: 3.4, x2: 4.8, y2: 9.8, cao: 1.12, loai: 'quay' },
        // Vách kính chì sang Phòng Can thiệp mạch DSA bên Đông
        { x1: 13.4, y1: 0.2, x2: 13.4, y2: 12.6, cao: 2.6, loai: 'kinh' },
        { x1: 17.6, y1: 0.2, x2: 17.6, y2: 12.6, cao: 2.6, loai: 'kinh' },
      ],
      cuaSo: [{ canh: 'bac', tu: 2.0, den: 12.0 }],
      cuaRaVao: [{ canh: 'tay', viTri: 1.0, rong: 1.6 }],
      noiThat: [
        { loai: 'tu-thuoc', cx: 11.8, cy: 10.6, w: 1.8, d: 1.0 },
        { loai: 'may-cdha', cx: 20.6, cy: 5.6, w: 4.2, d: 2.6 },
        { loai: 'man-hinh-tv', cx: 20.6, cy: 0.5, w: 3.4, d: 0.22 },
        { loai: 'tu-thuoc', cx: 22.8, cy: 10.4, w: 0.85, d: 2.6 },
      ],
      nhanKhu: [],
      nhanBuongSan: [
        { nhan: 'Quầy Điều dưỡng Tim mạch', x: 7.4, y: 11.8 },
        { nhan: 'P. Điều khiển DSA', x: 15.5, y: 11.8 },
        { nhan: 'Phòng Chụp & Can thiệp DSA', x: 20.6, y: 11.8 },
      ],
      viTriMay: [
        { khopTen: ['tim mạch 1', '1'], x: 4.6, y: 4.6, w: 1.85, d: 1.0, huongQuay: 0, kieuBan: 'quay', congLanCad: 'T4.SW02.02', moTaGocCad: 'Quầy Tim mạch 1' },
        { khopTen: ['tim mạch 2', '2'], x: 8.6, y: 4.6, w: 1.85, d: 1.0, huongQuay: 0, kieuBan: 'quay', congLanCad: 'T4.SW02.03', moTaGocCad: 'Quầy Tim mạch 2' },
        { khopTen: ['tim mạch 3', '3'], x: 5.4, y: 7.2, w: 1.8, d: 0.96, huongQuay: -115, kieuBan: 'quay', congLanCad: 'T4.SW02.04', moTaGocCad: 'Quầy Tim mạch 3' },
        { khopTen: ['tim mạch 4', '4'], x: 6.8, y: 9.8, w: 1.8, d: 0.96, huongQuay: -115, kieuBan: 'quay', congLanCad: 'T4.SW02.05', moTaGocCad: 'Quầy Tim mạch 4' },
        { khopTen: ['dsa', 'can thiệp'], x: 15.5, y: 5.8, w: 2.2, d: 1.15, huongQuay: 90, kieuBan: 'rack', congLanCad: 'T4.SW02.01', moTaGocCad: 'Phòng Điều khiển & Can thiệp DSA' },
      ],
    };
  }

  if (maKhoaPhong === 'KNT') {
    return taoKhuonQuayTrucThapChuV({
      tang: 4,
      canh: 'phai',
      trucCad: 'Trục 11–14 | C–E (Tầng 4 | Cánh Phải Khoa Nội tổng quát)',
      prefixLan: 'T4.SW02',
      portsQuay: ['T4.SW02.15', 'T4.SW02.16', 'T4.SW02.17', 'T4.SW02.18', 'T4.SW02.19', 'T4.SW02.14'],
    });
  }

  // ================= TẦNG 5 — KHOA UNG BƯỚU (TRÁI) & KHOA NGOẠI TỔNG HỢP (GỘP QUẦY + HÀNH CHÍNH — 8 MÁY) =================
  if (maKhoaPhong === 'KUB') {
    return taoKhuonQuayTrucThapChuV({
      tang: 5,
      canh: 'trai',
      trucCad: 'Trục 7–10 | C–E (Tầng 5 | Cánh Trái Khoa Ung bướu)',
      coPhongTruongKhoa: true,
      prefixLan: 'T5.SW02',
      portsQuay: ['T5.SW02.02', 'T5.SW02.03', 'T5.SW02.04', 'T5.SW02.05'],
      portTruongKhoa: 'T5.SW02.09',
    });
  }

  if (maKhoaPhong === 'KNK') {
    return {
      rw: 23.6,
      rd: 13.0,
      trucCadPhong: 'Trục 10–14 | C–E (Tầng 5 | Khoa Ngoại tổng hợp)',
      huongHanhLang: 'Phòng Hành chính & Bác sĩ bên trái (2 máy) | Quầy Điều dưỡng trực Khoa Ngoại bên phải (6 máy)',
      loaiSan: 'gach-y-te',
      vachNoiBo: [
        // Phòng Hành chính & Bác sĩ Khoa Ngoại bên Tây
        { x1: 7.4, y1: 0.2, x2: 7.4, y2: 8.6, cao: 2.35, loai: 'kinh' },
        { x1: 7.4, y1: 10.4, x2: 7.4, y2: 12.8, cao: 2.35, loai: 'kinh' },
        // Quầy Điều dưỡng trực cánh phải chữ V
        { x1: 9.2, y1: 2.8, x2: 21.4, y2: 2.8, cao: 1.12, loai: 'quay' },
        { x1: 21.4, y1: 2.8, x2: 16.6, y2: 11.2, cao: 1.12, loai: 'quay' },
      ],
      cuaSo: [{ canh: 'bac', tu: 1.6, den: 22.0 }],
      cuaRaVao: [{ canh: 'dong', viTri: 0.9, rong: 1.5 }],
      noiThat: [
        { loai: 'tu-ho-so', cx: 1.0, cy: 5.6, w: 0.85, d: 3.6 },
        { loai: 'ban-hop', cx: 3.8, cy: 10.4, w: 3.4, d: 1.4 },
        { loai: 'tu-thuoc', cx: 10.4, cy: 10.4, w: 2.2, d: 1.0 },
        { loai: 'cay-xanh', cx: 22.4, cy: 11.6, w: 0.9, d: 0.9 },
      ],
      nhanKhu: [],
      nhanBuongSan: [
        { nhan: 'Phòng Hành chính Khoa Ngoại', x: 3.8, y: 12.1 },
        { nhan: 'Quầy Điều dưỡng Khoa Ngoại', x: 15.2, y: 12.1 },
      ],
      viTriMay: [
        { khopTen: ['hành chính 1'], x: 3.8, y: 3.2, w: 1.9, d: 1.05, huongQuay: 180, kieuBan: 'lanh-dao', congLanCad: 'T5.SW02.12', moTaGocCad: 'Phòng Hành chính Khoa Ngoại | Vị trí 1' },
        { khopTen: ['hành chính 2'], x: 3.8, y: 6.4, w: 1.9, d: 1.05, huongQuay: 0, kieuBan: 'ban-may', congLanCad: 'T5.SW02.13', moTaGocCad: 'Phòng Hành chính Khoa Ngoại | Vị trí 2' },
        { khopTen: ['ngoại 1'], x: 11.0, y: 4.1, w: 1.75, d: 0.96, huongQuay: 0, kieuBan: 'quay', congLanCad: 'T5.SW02.15', moTaGocCad: 'Quầy Khoa ngoại 1' },
        { khopTen: ['ngoại 2'], x: 14.4, y: 4.1, w: 1.75, d: 0.96, huongQuay: 0, kieuBan: 'quay', congLanCad: 'T5.SW02.16', moTaGocCad: 'Quầy Khoa ngoại 2' },
        { khopTen: ['ngoại 3'], x: 18.0, y: 4.1, w: 1.75, d: 0.96, huongQuay: 0, kieuBan: 'quay', congLanCad: 'T5.SW02.17', moTaGocCad: 'Quầy Khoa ngoại 3' },
        { khopTen: ['ngoại 4'], x: 18.2, y: 6.6, w: 1.7, d: 0.94, huongQuay: 120, kieuBan: 'quay', congLanCad: 'T5.SW02.18', moTaGocCad: 'Quầy Khoa ngoại 4' },
        { khopTen: ['ngoại 5'], x: 16.6, y: 9.1, w: 1.7, d: 0.94, huongQuay: 120, kieuBan: 'quay', congLanCad: 'T5.SW02.19', moTaGocCad: 'Quầy Khoa ngoại 5' },
        { khopTen: ['ngoại 6'], x: 12.6, y: 7.4, w: 1.75, d: 0.96, huongQuay: 0, kieuBan: 'quay', congLanCad: 'T5.SW02.10', moTaGocCad: 'Quầy Khoa ngoại 6' },
      ],
    };
  }

  // ================= TẦNG 6 — LIÊN CHUYÊN KHOA (TRÁI) & KHOA NHI (GỘP QUẦY NHI + PHÒNG SƠ SINH — 5 MÁY) =================
  if (maKhoaPhong === 'KMH') {
    return taoKhuonQuayTrucThapChuV({
      tang: 6,
      canh: 'trai',
      trucCad: 'Trục 7–10 | C–E (Tầng 6 | Khoa 3CK — Mắt-TMH-RHM)',
      prefixLan: 'T6.SW02',
      portsQuay: ['T6.SW02.02', 'T6.SW02.03', 'T6.SW02.04', 'T6.SW02.05'],
    });
  }

  if (maKhoaPhong === 'KNH') {
    return {
      rw: 23.8,
      rd: 13.0,
      trucCadPhong: 'Trục 11–14 | C–E (Tầng 6 | Khoa Nhi | Phòng Sơ sinh)',
      huongHanhLang: 'Phòng Sơ sinh ngăn kính bên trái (1 máy) | Quầy Điều dưỡng trực Khoa Nhi bên phải (4 máy)',
      loaiSan: 'vo-trung',
      vachNoiBo: [
        // Phòng Sơ sinh bên Tây
        { x1: 6.2, y1: 0.2, x2: 6.2, y2: 8.6, cao: 2.35, loai: 'kinh' },
        { x1: 10.8, y1: 0.2, x2: 10.8, y2: 8.6, cao: 2.4, loai: 'kinh' },
        { x1: 10.8, y1: 10.4, x2: 10.8, y2: 12.8, cao: 2.4, loai: 'kinh' },
        // Quầy trực Khoa Nhi bên Đông
        { x1: 12.6, y1: 3.4, x2: 21.8, y2: 3.4, cao: 1.12, loai: 'quay' },
        { x1: 21.8, y1: 3.4, x2: 18.8, y2: 10.2, cao: 1.12, loai: 'quay' },
      ],
      cuaSo: [{ canh: 'bac', tu: 1.6, den: 22.2 }],
      cuaRaVao: [{ canh: 'dong', viTri: 1.0, rong: 1.6 }],
      noiThat: [
        { loai: 'giuong-benh', cx: 3.1, cy: 2.2, w: 1.8, d: 1.0 },
        { loai: 'giuong-benh', cx: 3.1, cy: 4.8, w: 1.8, d: 1.0 },
        { loai: 'giuong-benh', cx: 3.1, cy: 7.4, w: 1.8, d: 1.0 },
        { loai: 'tu-thuoc', cx: 12.4, cy: 10.4, w: 1.8, d: 1.0 },
      ],
      nhanKhu: [],
      nhanBuongSan: [
        { nhan: 'Khu Nôi | Lồng ấp Sơ sinh', x: 3.2, y: 11.8 },
        { nhan: 'Phòng Sơ sinh', x: 8.5, y: 11.8 },
        { nhan: 'Quầy Điều dưỡng Khoa Nhi', x: 17.4, y: 11.8 },
      ],
      viTriMay: [
        { khopTen: ['sơ sinh'], x: 8.5, y: 5.0, w: 2.0, d: 1.1, huongQuay: -90, kieuBan: 'quay', congLanCad: 'T6.SW02.19', moTaGocCad: 'Phòng Sơ sinh | Bàn theo dõi sát vách kính' },
        { khopTen: ['nhi 1', '1'], x: 14.8, y: 4.7, w: 1.85, d: 1.0, huongQuay: 0, kieuBan: 'quay', congLanCad: 'T6.SW02.15', moTaGocCad: 'Quầy Khoa Nhi 1' },
        { khopTen: ['nhi 2', '2'], x: 18.6, y: 4.7, w: 1.85, d: 1.0, huongQuay: 0, kieuBan: 'quay', congLanCad: 'T6.SW02.16', moTaGocCad: 'Quầy Khoa Nhi 2' },
        { khopTen: ['nhi 3', '3'], x: 18.4, y: 7.4, w: 1.75, d: 0.96, huongQuay: 115, kieuBan: 'quay', congLanCad: 'T6.SW02.17', moTaGocCad: 'Quầy Khoa Nhi 3' },
        { khopTen: ['nhi 4', '4'], x: 17.0, y: 9.8, w: 1.75, d: 0.96, huongQuay: 115, kieuBan: 'quay', congLanCad: 'T6.SW02.18', moTaGocCad: 'Quầy Khoa Nhi 4' },
      ],
    };
  }

  // ================= TẦNG 7 & TẦNG 1 — TRUNG TÂM THẨM MỸ DNC - LA RATIO & ĐƠN VỊ THẬN NHÂN TẠO =================
  if (maKhoaPhong === 'QTM') {
    if (p.includes('tầng 1') || p.includes('tiếp nhận')) {
      return {
        rw: 16.4,
        rd: 10.4,
        trucCadPhong: 'Trục 9–11 | A–B (Tầng 1 | Sảnh chính | Quầy Dịch vụ Thẩm mỹ & Quầy BHYT)',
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
            moTaGocCad: 'Quầy Dịch vụ Thẩm mỹ Tầng 1 | Kế bên là Quầy BHYT',
          },
        ],
      };
    }
    return {
      rw: 18,
      rd: 12,
      trucCadPhong: 'Trục 6–10 | C–E (Tầng 7 | Trung tâm Thẩm mỹ DNC - La Ratio)',
      huongHanhLang: 'Không gian đón tiếp & tư vấn Thẩm mỹ thông suốt | Quầy lễ tân 3 vị trí hướng sảnh chờ',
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
        { khopTen: ['1'], x: 4.4, y: 4.2, w: 2.1, d: 1.1, huongQuay: 180, kieuBan: 'quay', congLanCad: 'T7.SW02.02', moTaGocCad: 'Quầy Trung tâm Thẩm mỹ | Vị trí 1 hướng sảnh đón khách' },
        { khopTen: ['2'], x: 9.0, y: 4.2, w: 2.1, d: 1.1, huongQuay: 180, kieuBan: 'quay', congLanCad: 'T7.SW02.03', moTaGocCad: 'Quầy Trung tâm Thẩm mỹ | Vị trí 2 trung tâm lễ tân' },
        { khopTen: ['3'], x: 13.6, y: 4.2, w: 2.1, d: 1.1, huongQuay: 180, kieuBan: 'quay', congLanCad: 'T7.SW02.04', moTaGocCad: 'Quầy Trung tâm Thẩm mỹ | Vị trí 3 tư vấn chuyên môn' },
      ],
    };
  }

  if (maKhoaPhong === 'DNTNT') {
    return {
      rw: 19,
      rd: 12.5,
      trucCadPhong: 'Trục 11–15 | C–F (Tầng 7 | Đơn vị Thận nhân tạo)',
      huongHanhLang: 'Khu giường lọc máu dọc tường Bắc | Trạm điều dưỡng trung tâm & Phòng khám bác sĩ',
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
        { khopTen: ['thận 1'], x: 4.8, y: 8.8, w: 2.2, d: 1.15, huongQuay: 0, kieuBan: 'quay', congLanCad: 'T7.SW02.27', moTaGocCad: 'Quầy Thận nhân tạo 1 | Quan sát trực diện giường lọc máu' },
        { khopTen: ['thận 2'], x: 8.6, y: 8.8, w: 2.2, d: 1.15, huongQuay: 0, kieuBan: 'quay', congLanCad: 'T7.SW02.28', moTaGocCad: 'Quầy Thận nhân tạo 2 | Theo dõi chu kỳ lọc máu' },
        { khopTen: ['bác sĩ'], x: 15.4, y: 2.8, w: 2.1, d: 1.15, huongQuay: 180, kieuBan: 'lanh-dao', congLanCad: 'T7.SW02.29', moTaGocCad: 'Phòng khám bác sĩ Thận nhân tạo | Quay mặt ra cửa vào phòng khám' },
        { khopTen: ['hành chính'], x: 15.4, y: 8.8, w: 2.1, d: 1.1, huongQuay: 0, kieuBan: 'ban-may', congLanCad: 'T7.SW02.30', moTaGocCad: 'Bàn Hành chính Thận nhân tạo | Quay mặt vào trong phòng' },
      ],
    };
  }

  // ================= TẦNG 8 — CHỦ TỊCH HĐT, HỌP HĐQT & PHÒNG TRUYỀN THÔNG (t8-exec-media.png) =================
  if (maKhoaPhong === 'CTY' || maKhoaPhong === 'BTLCC') {
    const laChuTich = maKhoaPhong === 'CTY';
    return {
      rw: 18,
      rd: 12.5,
      trucCadPhong: laChuTich ? 'Trục 5–6 | E–D (Tầng 8 | Góc Tây | Phòng Chủ tịch HĐQT)' : 'Trục 8–9 | F–E (Tầng 8 | Cánh Tây Bắc | Ban Trợ lý & Phòng Họp HĐQT)',
      huongHanhLang: '1 phòng lãnh đạo thông suốt (không chia vách) | Bàn họp HĐQT & Khu tiếp khách sang trọng',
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
        ? [{ x: 9.0, y: 3.2, w: 3.2, d: 1.5, huongQuay: 180, kieuBan: 'lanh-dao', congLanCad: 'T8.SW02.19', moTaGocCad: 'Trung tâm Phòng Chủ tịch HĐT | Bàn gỗ lớn quay về bàn họp HĐQT' }]
        : [
            { khopTen: ['1'], x: 5.0, y: 3.2, w: 2.4, d: 1.25, huongQuay: 180, kieuBan: 'lanh-dao', congLanCad: 'T8.SW02.25', moTaGocCad: 'Phòng Cố vấn Y khoa | Bàn Cố vấn 1 sát cửa sổ trái' },
            { khopTen: ['2'], x: 13.0, y: 3.2, w: 2.4, d: 1.25, huongQuay: 180, kieuBan: 'lanh-dao', congLanCad: 'T8.SW02.26', moTaGocCad: 'Phòng Cố vấn Y khoa | Bàn Cố vấn 2 sát cửa sổ phải' },
          ],
    };
  }

  if (maKhoaPhong === 'PTT') {
    return {
      rw: 18,
      rd: 12,
      trucCadPhong: 'Trục 9.7–10.5 | E–D (Tầng 2 | Sát bên trái Phòng CNTT & Server)',
      huongHanhLang: '1 phòng Truyền thông thông suốt cạnh Phòng CNTT | TV trình chiếu áp tường Tây | Cụm thiết kế & bàn họp ý tưởng',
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
        { nhan: 'P. TRUYỀN THÔNG | MEDIA', x: 10.2, y: 9.9 },
      ],
      viTriMay: [
        { khopTen: ['trưởng phòng'], x: 14.2, y: 2.7, w: 2.2, d: 1.2, huongQuay: 180, kieuBan: 'lanh-dao', congLanCad: 'T2.SW02.21', moTaGocCad: 'Góc trong phải sát cửa sổ | Bàn Trưởng phòng Truyền thông' },
        { khopTen: ['phó phòng'], x: 8.4, y: 2.7, w: 2.1, d: 1.15, huongQuay: 180, kieuBan: 'lanh-dao', congLanCad: 'T2.SW02.22', moTaGocCad: 'Góc giữa sát cửa sổ | Bàn Phó phòng Truyền thông' },
        { khopTen: ['tv', 'chiếu'], x: 2.4, y: 3.4, w: 2.0, d: 1.15, huongQuay: -90, kieuBan: 'rack', congLanCad: 'T2.SW02.23', moTaGocCad: 'Sát tường Tây dưới màn hình TV lớn | Máy chiếu TV Truyền thông' },
        { khopTen: ['thiết kế 1'], x: 4.4, y: 8.0, w: 2.2, d: 1.15, huongQuay: 0, kieuBan: 'ban-may', congLanCad: 'T2.SW02.24', moTaGocCad: 'Trạm đồ họa & dựng phim 1 | Cụm trung tâm' },
        { khopTen: ['thiết kế 2'], x: 8.4, y: 8.0, w: 2.2, d: 1.15, huongQuay: 0, kieuBan: 'ban-may', congLanCad: 'T2.SW02.25', moTaGocCad: 'Trạm đồ họa & dựng phim 2 | Cụm trung tâm' },
      ],
    };
  }

  // ================= TẦNG 9 — CĂN TIN / NHÀ HÀNG & KHU BẾP (TỔ DINH DƯỠNG — t9-hall-canteen.png: T9.SW02.02) =================
  if (maKhoaPhong === 'TDD') {
    return {
      rw: 19,
      rd: 12,
      trucCadPhong: 'Trục 11–15 | D–F (Tầng 9 | Căn tin / Nhà hàng & Khu Bếp)',
      huongHanhLang: 'Bàn Hành chính / Thu ngân đặt đúng góc Tây-Bắc sát cửa đôi hành lang (T9.SW02.02) | Bàn ăn giữa | Khu Bếp bên Đông',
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
        { nhan: 'KHU NHÀ HÀNG | CĂN TIN TẦNG 9', x: 7.8, y: 11.0 },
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
      rw: 18, rd: 12, trucCadPhong: 'Trục 11–14 | E–C (Tầng 8 | Cánh Phải | Khoa YHCT & PHCN)', huongHanhLang: 'Quầy tiếp nhận phía trước | 2 phòng khám YHCT ngăn vách phía trong',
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
        { khopTen: ['khám 1'], x: 6.6, y: 3.4, w: 1.9, d: 1.05, huongQuay: 90, kieuBan: 'ban-may', congLanCad: 'YHCT.01', moTaGocCad: 'Phòng khám YHCT 1 | Áp vách giữa' },
        { khopTen: ['khám 2'], x: 11.4, y: 3.4, w: 1.9, d: 1.05, huongQuay: -90, kieuBan: 'ban-may', congLanCad: 'YHCT.02', moTaGocCad: 'Phòng khám YHCT 2 | Đối lưng vách giữa' },
        { khopTen: ['quầy', '1'], x: 5.4, y: 7.4, w: 2.0, d: 1.1, huongQuay: 180, kieuBan: 'quay', congLanCad: 'YHCT.03', moTaGocCad: 'Quầy YHCT 1 | Ngồi trong quầy quay mặt ra sảnh chờ' },
        { khopTen: ['quầy', '2'], x: 9.2, y: 7.4, w: 2.0, d: 1.1, huongQuay: 180, kieuBan: 'quay', congLanCad: 'YHCT.04', moTaGocCad: 'Quầy YHCT 2 | Ngồi trong quầy quay mặt ra sảnh chờ' },
      ],
    };
  }

  // ================= KHU NGOÀI TRỜI GẦN CỔNG — TRUNG TÂM TIÊM CHỦNG (GÓC TÂY-NAM) =================
  if (maKhoaPhong === 'TTTC') {
    return {
      rw: 16, rd: 11, trucCadPhong: 'Khu nhà riêng ngoài trời | Góc Tây-Nam gần cổng (Trung tâm Tiêm chủng)', huongHanhLang: 'Quầy đón tiếp tiêm chủng phía Nam | Buồng khám sàng lọc phía Bắc',
      loaiSan: 'gach-y-te',
      vachNoiBo: [{ x1: 8.6, y1: 0.2, x2: 8.6, y2: 10.4, cao: 2.45, loai: 'kinh' }, { x1: 1.8, y1: 6.4, x2: 7.6, y2: 6.4, cao: 1.12, loai: 'quay' }],
      cuaSo: [{ canh: 'bac', tu: 2.0, den: 14.0 }], cuaRaVao: [{ canh: 'tay', viTri: 8.0, rong: 1.6 }],
      noiThat: [{ loai: 'giuong-benh', cx: 13.6, cy: 2.8, w: 2.1, d: 1.05 }, { loai: 'tu-thuoc', cx: 14.8, cy: 8.2, w: 0.9, d: 2.4 }],
      nhanKhu: [
        { nhan: 'QUẦY ĐÓN TIẾP TIÊM CHỦNG', x: 4.5, y: 9.8 },
        { nhan: 'PHÒNG KHÁM SÀNG LỌC', x: 12.2, y: 9.8 },
      ],
      viTriMay: [
        { khopTen: ['quầy'], x: 4.8, y: 5.3, w: 2.3, d: 1.15, huongQuay: 180, kieuBan: 'quay', congLanCad: 'TTTC.01', moTaGocCad: 'Quầy tiêm chủng | Cạnh cửa ra vào' },
        { khopTen: ['khám', 'sàng lọc'], x: 11.4, y: 5.4, w: 2.0, d: 1.1, huongQuay: -90, kieuBan: 'ban-may', congLanCad: 'TTTC.02', moTaGocCad: 'Phòng khám sàng lọc | Bàn bác sĩ sát vách kính' },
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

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
  /** Nhãn chỉ dẫn lối vào ngắn gọn đặt ngoài ô cửa (tùy chọn, vd: '← Lối vào Cấp cứu') */
  nhan?: string;
}

export interface KhoangMoTuongBaoCad {
  canh: 'bac' | 'nam' | 'tay' | 'dong';
  /** Tọa độ bắt đầu dọc theo cạnh (m); bỏ trống = 0 */
  tu?: number;
  /** Tọa độ kết thúc dọc theo cạnh (m); bỏ trống = hết chiều dài cạnh (rw hoặc rd) */
  den?: number;
  /** 'mo' = lối hành lang / sảnh mở không tường; 'lan-can' = lan can kính thông tầng; 'an' = bỏ tường hộp ở vùng sàn giật cấp ngoài biên */
  kieu?: 'mo' | 'lan-can' | 'an';
  /** Nhãn chỉ dẫn hướng thông thoáng hiển thị ngay mép sàn (vd: 'Sảnh chính →', 'Thông tầng') */
  nhanLoi?: string;
}

export interface CuaNoiBoPhongCad {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  /** Hướng cánh cửa mở vào trong phòng */
  huongMo: 'bac' | 'nam' | 'tay' | 'dong';
  /** Cửa 2 cánh mở đối xứng (chuẩn các phòng khám bệnh viện) */
  doiCanh?: boolean;
  /** Chiều cao cánh cửa 3D (m), mặc định 1.55m */
  cao?: number;
}

export interface KhuLoiKetCauPhongCad {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  nhan?: string;
}

export interface TuongNgoaiBoSungCad {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  /** Cạnh hướng tương ứng để tự động cắt thấp/dựng cao đồng bộ khi xoay 360° */
  canh: 'bac' | 'nam' | 'tay' | 'dong';
  /** 'tuong' = tường đặc (mặc định); 'kinh' = mặt dựng kính cường lực khung nhôm (lối vào chính / vách vát 45°); 'lan-can' = lan can kính Thông tầng */
  loai?: 'tuong' | 'kinh' | 'lan-can';
  /** Tự động bố trí dải cửa sổ kính kiến trúc dọc đoạn tường ngoài này */
  coCuaSo?: boolean;
  /** Nhãn chỉ dẫn đặt gọn bên ngoài mép tường/vách này (vd: 'Thông tầng', 'Lối vào chính') */
  nhanLoi?: string;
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
    | 'quay-dai'
    | 'thang-may'
    | 'cau-thang-bo'
    | 'cot-ket-cau';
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
  /** Đa giác sàn thực tế nếu mặt bằng phòng/khu có góc giật cấp hoặc vát cạnh khác hình chữ nhật */
  daGiacSan?: Array<[number, number]>;
  /** Các đoạn tường bao bổ sung dọc mép sàn giật cấp (tự cắt cao/thấp theo góc xoay 360°) */
  tuongNgoaiBoSung?: TuongNgoaiBoSungCad[];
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
  /** Các đoạn tường bao thực tế để hở (hành lang thông, sảnh đón tiếp mở) hoặc lan can kính Thông tầng */
  khoangMoTuongBao?: KhoangMoTuongBaoCad[];
  /** Cửa mở nội bộ trên các vách ngăn phòng (1 cánh hoặc 2 cánh chuẩn bản vẽ CAD) */
  cuaNoiBo?: CuaNoiBoPhongCad[];
  /** Phần khuyết/lõi kết cấu góc phòng để khớp đúng hình dáng chữ L của mặt bằng tầng */
  khuLoiKetCau?: KhuLoiKetCauPhongCad[];
  noiThat: NoiThatPhongCad[];
  nhanKhu: NhanKhuTrongPhongCad[];
  /** Nhãn tên buồng/phòng vẽ trực tiếp trên mặt sàn (gồm cả phòng trống chưa có máy) */
  nhanBuongSan?: NhanKhuTrongPhongCad[];
  viTriMay: ViTriMayTheoCad[];
}

/**
 * Tạo khuôn chuẩn "Quầy Điều dưỡng trực cánh chéo 45° + Hành lang chính + Lõi Thang (TM 4–5 cánh Trái / Thang bộ 2 & TM 8 cánh Phải)"
 * dùng chung cho các Khoa lâm sàng Khối Tháp Chữ V (Tầng 3–6 — khớp 1:1 tang-3..6.webp).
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
  const RW = 22.0;
  const RD = 15.2;
  const mx = (x: number) => (isLeft ? x : RW - x);

  const daGiacSan: Array<[number, number]> = isLeft
    ? [
        [0, 4.0],
        [15.8, 4.0],
        [15.8, 0],
        [RW, 0],
        [RW, RD],
        [9.8, RD],
        [1.4, 6.8],
        [0, 6.8],
      ]
    : [
        [0, 0],
        [6.2, 0],
        [6.2, 4.0],
        [RW, 4.0],
        [RW, 6.8],
        [20.6, 6.8],
        [12.2, RD],
        [0, RD],
      ];

  const tuongNgoaiBoSung: TuongNgoaiBoSungCad[] = isLeft
    ? [
        { x1: 0, y1: 4.0, x2: 15.8, y2: 4.0, canh: 'bac' },
        { x1: 15.8, y1: 4.0, x2: 15.8, y2: 0, canh: 'tay' },
        { x1: 0, y1: 6.8, x2: 1.4, y2: 6.8, canh: 'nam' },
        { x1: 1.4, y1: 6.8, x2: 9.8, y2: RD, canh: 'nam', coCuaSo: true, nhanLoi: 'Mặt ngoài cánh V 45°' },
      ]
    : [
        { x1: 6.2, y1: 4.0, x2: RW, y2: 4.0, canh: 'bac' },
        { x1: 6.2, y1: 0, x2: 6.2, y2: 4.0, canh: 'dong' },
        { x1: 20.6, y1: 6.8, x2: RW, y2: 6.8, canh: 'nam' },
        { x1: 20.6, y1: 6.8, x2: 12.2, y2: RD, canh: 'nam', coCuaSo: true, nhanLoi: 'Mặt ngoài cánh V 45°' },
      ];

  const khoangMoTuongBao: KhoangMoTuongBaoCad[] = isLeft
    ? [
        { canh: 'bac', tu: 0, den: 15.8, kieu: 'an' },
        { canh: 'tay', tu: 0, den: 4.0, kieu: 'an' },
        { canh: 'tay', tu: 4.0, den: 6.8, kieu: 'mo', nhanLoi: '← Hành lang · Buồng bệnh' },
        { canh: 'tay', tu: 6.8, den: RD, kieu: 'an' },
        { canh: 'dong', tu: 0, den: 6.8, kieu: 'mo', nhanLoi: 'Sảnh thang →' },
        { canh: 'nam', tu: 0, den: 9.8, kieu: 'an' },
        { canh: 'nam', tu: 9.8, den: 14.8, kieu: 'mo', nhanLoi: 'Dãy buồng bệnh 45°' },
      ]
    : [
        { canh: 'bac', tu: 6.2, den: RW, kieu: 'an' },
        { canh: 'dong', tu: 0, den: 4.0, kieu: 'an' },
        { canh: 'dong', tu: 4.0, den: 6.8, kieu: 'mo', nhanLoi: 'Hành lang · Buồng bệnh →' },
        { canh: 'dong', tu: 6.8, den: RD, kieu: 'an' },
        { canh: 'tay', tu: 0, den: 6.8, kieu: 'mo', nhanLoi: '← Sảnh thang' },
        { canh: 'nam', tu: 12.2, den: RW, kieu: 'an' },
        { canh: 'nam', tu: 7.2, den: 12.2, kieu: 'mo', nhanLoi: 'Dãy buồng bệnh 45°' },
      ];

  const vachNoiBo: TuongPhongCad[] = [
    // Quầy Điều dưỡng trực hình góc 45° tại ngã ba hành lang (khớp 100% tang-3..6.webp)
    { x1: mx(5.8), y1: 6.8, x2: mx(13.8), y2: 6.8, cao: 1.12, loai: 'quay' },
    { x1: mx(5.8), y1: 6.8, x2: mx(12.4), y2: 13.4, cao: 1.12, loai: 'quay' },
    ...(coPhongTruongKhoa
      ? [
          // Phòng Trưởng khoa / Đ.D Trưởng giáp trục lõi giữa (Axis 9–10 hoặc 10–11)
          { x1: mx(14.8), y1: 6.8, x2: mx(14.8), y2: 7.4, cao: 2.45, loai: 'vach' as const },
          { x1: mx(14.8), y1: 8.8, x2: mx(14.8), y2: 15.0, cao: 2.45, loai: 'vach' as const },
          { x1: mx(14.8), y1: 6.8, x2: mx(16.6), y2: 6.8, cao: 2.45, loai: 'vach' as const },
          { x1: mx(18.0), y1: 6.8, x2: mx(21.8), y2: 6.8, cao: 2.45, loai: 'vach' as const },
        ]
      : []),
  ];

  const cuaNoiBo: CuaNoiBoPhongCad[] = coPhongTruongKhoa
    ? [
        { x1: mx(14.8), y1: 7.4, x2: mx(14.8), y2: 8.8, huongMo: isLeft ? 'dong' : 'tay', cao: 2.1 },
        { x1: mx(16.6), y1: 6.8, x2: mx(18.0), y2: 6.8, huongMo: 'nam', cao: 2.1 },
      ]
    : [];

  const noiThat: NoiThatPhongCad[] = [
    // Lõi giao thông đứng thực tế đối diện Quầy trực qua Hành lang chính:
    // Cánh Trái = Thang máy 4 & 5 mở sang Sảnh thang; Cánh Phải = Cầu thang bộ 2 & Thang máy 8
    ...(isLeft
      ? [
          { loai: 'thang-may' as const, cx: 17.5, cy: 1.15, w: 2.0, d: 1.65, goc: -90 },
          { loai: 'thang-may' as const, cx: 17.5, cy: 2.95, w: 2.0, d: 1.65, goc: -90 },
        ]
      : [
          { loai: 'cau-thang-bo' as const, cx: 4.3, cy: 1.15, w: 3.0, d: 1.85 },
          { loai: 'thang-may' as const, cx: 4.5, cy: 3.0, w: 2.1, d: 1.65, goc: 90 },
        ]),
    // Cột kết cấu khớp đúng đỉnh góc giật cấp & góc cánh V
    { loai: 'cot-ket-cau', cx: mx(15.8), cy: 4.0, w: 0.54, d: 0.54 },
    { loai: 'cot-ket-cau', cx: mx(1.4), cy: 6.8, w: 0.54, d: 0.54 },
  ];

  if (coGiuongBenh) {
    noiThat.push(
      { loai: 'giuong-benh', cx: mx(4.8), cy: 8.3, w: 1.85, d: 0.9, goc: isLeft ? 45 : -45 },
      { loai: 'giuong-benh', cx: mx(7.3), cy: 10.8, w: 1.85, d: 0.9, goc: isLeft ? 45 : -45 },
    );
  }
  if (coPhongTruongKhoa) {
    noiThat.push(
      { loai: 'tu-thuoc', cx: mx(13.9), cy: 11.2, w: 0.85, d: 2.6 },
      { loai: 'tu-ho-so', cx: mx(21.1), cy: 9.0, w: 0.85, d: 2.8 },
      { loai: 'sofa', cx: mx(18.4), cy: 13.8, w: 2.8, d: 0.95 },
    );
  } else {
    noiThat.push(
      { loai: 'tu-thuoc', cx: mx(18.6), cy: 7.6, w: 3.2, d: 0.9 },
      { loai: 'ban-lab', cx: mx(18.4), cy: 11.8, w: 3.2, d: 1.2 },
    );
  }

  const nhanBuongSan: NhanKhuTrongPhongCad[] = [
    { nhan: 'Hành lang chính', x: mx(3.6), y: 5.4, laPhongTrong: true },
    { nhan: 'Quầy Điều dưỡng trực', x: mx(10.8), y: 13.9 },
    ...(isLeft
      ? [{ nhan: 'Thang máy 4–5', x: 20.2, y: 4.3, laPhongTrong: true }]
      : [
          { nhan: 'Thang 2', x: 1.7, y: 1.2, laPhongTrong: true },
          { nhan: 'TM 8', x: 1.7, y: 3.2, laPhongTrong: true },
        ]),
    ...(coPhongTruongKhoa
      ? [{ nhan: 'Phòng Trưởng khoa', x: mx(18.4), y: 7.8 }]
      : [{ nhan: 'P. Chuẩn bị', x: mx(18.4), y: 9.6, laPhongTrong: true }]),
  ];

  const viTriMay: ViTriMayTheoCad[] = [];

  if (coPhongTruongKhoa) {
    viTriMay.push({
      khopTen: ['trưởng khoa', 'trưởng phòng', 'bác sĩ', 'khám bác sĩ'],
      x: mx(18.4),
      y: 9.8,
      w: 2.2,
      d: 1.2,
      huongQuay: 180,
      kieuBan: 'lanh-dao',
      congLanCad: portTruongKhoa ?? `${prefixLan}.09`,
      moTaGocCad: 'Phòng Trưởng khoa | Bàn làm việc',
    });
  }

  viTriMay.push(
    {
      khopTen: ['1', 'quầy 1'],
      x: mx(8.8),
      y: 7.65,
      w: 1.75,
      d: 0.94,
      huongQuay: 0,
      kieuBan: 'quay',
      congLanCad: portsQuay[0] ?? `${prefixLan}.02`,
      moTaGocCad: 'Quầy điều dưỡng trực | Vị trí\u00A01 (mặt\u00A0hành\u00A0lang)',
    },
    {
      khopTen: ['2', 'quầy 2'],
      x: mx(11.8),
      y: 7.65,
      w: 1.75,
      d: 0.94,
      huongQuay: 0,
      kieuBan: 'quay',
      congLanCad: portsQuay[1] ?? `${prefixLan}.03`,
      moTaGocCad: 'Quầy điều dưỡng trực | Vị trí\u00A02 (gần\u00A0thang\u00A0máy)',
    },
    {
      khopTen: ['3', 'quầy 3'],
      x: mx(9.5),
      y: 9.6,
      w: 1.65,
      d: 0.92,
      huongQuay: isLeft ? -135 : 135,
      kieuBan: 'quay',
      congLanCad: portsQuay[2] ?? `${prefixLan}.04`,
      moTaGocCad: 'Quầy điều dưỡng trực | Vị trí\u00A03 (dãy\u00A0buồng\u00A0bệnh)',
    },
    {
      khopTen: ['4', 'quầy 4'],
      x: mx(11.0),
      y: 11.1,
      w: 1.65,
      d: 0.92,
      huongQuay: isLeft ? -135 : 135,
      kieuBan: 'quay',
      congLanCad: portsQuay[3] ?? `${prefixLan}.05`,
      moTaGocCad: 'Quầy điều dưỡng trực | Vị trí\u00A04 (góc\u00A0hành\u00A0lang)',
    },
    {
      khopTen: ['5', 'quầy 5'],
      x: mx(12.5),
      y: 12.6,
      w: 1.65,
      d: 0.92,
      huongQuay: isLeft ? -135 : 135,
      kieuBan: 'quay',
      congLanCad: portsQuay[4] ?? `${prefixLan}.06`,
      moTaGocCad: 'Quầy điều dưỡng trực | Vị trí\u00A05 (cuối\u00A0quầy)',
    },
    {
      khopTen: ['6', 'quầy 6', 'hành chính'],
      x: mx(coPhongTruongKhoa ? 18.4 : 13.6),
      y: coPhongTruongKhoa ? 12.2 : 9.4,
      w: 1.8,
      d: 0.96,
      huongQuay: 0,
      kieuBan: 'quay',
      congLanCad: portsQuay[5] ?? `${prefixLan}.11`,
      moTaGocCad: 'Quầy điều dưỡng trực | Vị trí\u00A06',
    },
  );

  return {
    rw: RW,
    rd: RD,
    daGiacSan,
    tuongNgoaiBoSung,
    trucCadPhong: trucCad,
    huongHanhLang: isLeft
      ? 'Hành lang chính giữa | Đối diện Thang máy 4–5 & Sảnh thang | Cánh buồng bệnh vát 45° phía Tây-Nam'
      : 'Hành lang chính giữa | Đối diện Cầu thang bộ 2 & Thang máy 8 | Cánh buồng bệnh vát 45° phía Đông-Nam',
    loaiSan: 'gach-y-te',
    vachNoiBo,
    cuaSo: [
      { canh: 'nam', tu: isLeft ? 15.6 : 1.0, den: isLeft ? 21.0 : 6.4 },
    ],
    cuaRaVao: [],
    khoangMoTuongBao,
    cuaNoiBo,
    noiThat,
    nhanKhu: [],
    nhanBuongSan,
    viTriMay,
  };
}

/** Khuôn chuẩn Văn phòng Hành chính đơn — xếp gọn áp dọc 2 bên tường, mở rộng lối đi thoáng ở giữa (không gom chụm giữa phòng) */
function taoKhuonVanPhongHanhChinh(opts: {
  tenPhongNgan: string;
  trucCad: string;
  prefixLan: string;
  startPort: number;
  soMay: number;
  canhCua?: 'bac' | 'nam' | 'tay' | 'dong';
  nhanCua?: string;
}): BanVePhongCad3D {
  const {
    tenPhongNgan,
    trucCad,
    prefixLan,
    startPort,
    soMay,
    canhCua = 'nam',
    nhanCua = '↓ Hành lang Khu Hành chính',
  } = opts;
  const rw = soMay >= 5 ? 14.4 : 13.8;
  const rd = soMay >= 5 ? 15.6 : 14.2;

  const vachNoiBo: TuongPhongCad[] = [];

  const noiThat: NoiThatPhongCad[] =
    soMay <= 2
      ? [
          { loai: 'cay-xanh', cx: rw - 1.05, cy: 1.05, w: 0.85, d: 0.85 },
          { loai: 'tu-ho-so', cx: 1.0, cy: 8.6, w: 0.85, d: 3.8 },
          { loai: 'tu-ho-so', cx: 4.0, cy: rd - 0.9, w: 4.0, d: 0.85 },
        ]
      : [
          { loai: 'cay-xanh', cx: 1.05, cy: 1.05, w: 0.85, d: 0.85 },
          { loai: 'tu-ho-so', cx: 3.6, cy: rd - 0.9, w: 4.4, d: 0.85 },
        ];

  const nhanKhu: NhanKhuTrongPhongCad[] = [];
  const nhanBuongSan: NhanKhuTrongPhongCad[] = [
    { nhan: tenPhongNgan, x: rw * 0.5, y: rd * 0.54, laPhongTrong: true },
  ];

  // Lãnh đạo ngồi góc trong gần cửa sổ Bắc quay xuống phòng; nhân viên xếp dọc áp 2 tường Tây – Đông, chừa lối đi giữa rộng rãi
  const slots: Array<{ khopTen?: string[]; x: number; y: number; huongQuay: number; kieuBan: ViTriMayTheoCad['kieuBan']; moTa: string }> =
    soMay <= 2
      ? [
          { khopTen: ['trưởng phòng', 'trưởng khoa'], x: 3.6, y: 2.6, huongQuay: 180, kieuBan: 'lanh-dao', moTa: 'Góc Bắc-Tây sát cửa sổ | Bàn Trưởng phòng' },
          { khopTen: ['phó phòng'], x: rw - 3.6, y: 2.6, huongQuay: 180, kieuBan: 'lanh-dao', moTa: 'Góc Bắc-Đông sát cửa sổ | Bàn Phó phòng' },
          { khopTen: ['hành chính 1', '1'], x: rw - 2.9, y: 7.4, huongQuay: -90, kieuBan: 'ban-may', moTa: 'Dãy tường Đông | Bàn Hành chính 1' },
          { khopTen: ['hành chính 2', '2'], x: 2.9, y: 7.4, huongQuay: 90, kieuBan: 'ban-may', moTa: 'Dãy tường Tây | Bàn Hành chính 2' },
        ]
      : [
          { khopTen: ['trưởng phòng', 'trưởng khoa'], x: 3.5, y: 2.5, huongQuay: 180, kieuBan: 'lanh-dao', moTa: 'Góc Bắc-Tây sát cửa sổ | Bàn Trưởng phòng' },
          { khopTen: ['phó phòng'], x: rw - 3.5, y: 2.5, huongQuay: 180, kieuBan: 'lanh-dao', moTa: 'Góc Bắc-Đông sát cửa sổ | Bàn Phó phòng' },
          { khopTen: ['hành chính 1', '1'], x: 2.9, y: 6.4, huongQuay: 90, kieuBan: 'ban-may', moTa: 'Dãy tường Tây phía trên | Hành chính 1' },
          { khopTen: ['hành chính 2', '2'], x: rw - 2.9, y: 6.4, huongQuay: -90, kieuBan: 'ban-may', moTa: 'Dãy tường Đông phía trên | Hành chính 2' },
          { khopTen: ['hành chính 3', '3'], x: 2.9, y: 10.2, huongQuay: 90, kieuBan: 'ban-may', moTa: 'Dãy tường Tây phía dưới | Hành chính 3' },
          { khopTen: ['hành chính 4', '4'], x: rw - 2.9, y: 10.2, huongQuay: -90, kieuBan: 'ban-may', moTa: 'Dãy tường Đông phía dưới | Hành chính 4' },
          { khopTen: ['hành chính 5', '5'], x: 2.9, y: 13.4, huongQuay: 90, kieuBan: 'ban-may', moTa: 'Dãy tường Tây cuối phòng | Hành chính 5' },
          { khopTen: ['hành chính 6', '6'], x: rw * 0.5, y: 13.4, huongQuay: 0, kieuBan: 'ban-may', moTa: 'Góc tường Nam | Hành chính 6' },
        ];

  const viTriMay: ViTriMayTheoCad[] = slots.map((s, idx) => ({
    khopTen: s.khopTen,
    x: s.x,
    y: s.y,
    w: s.kieuBan === 'lanh-dao' ? 2.15 : 2.0,
    d: s.kieuBan === 'lanh-dao' ? 1.15 : 1.0,
    huongQuay: s.huongQuay,
    kieuBan: s.kieuBan,
    congLanCad: `${prefixLan}.${String(startPort + idx).padStart(2, '0')}`,
    moTaGocCad: s.moTa,
  }));

  return {
    rw,
    rd,
    trucCadPhong: trucCad,
    huongHanhLang:
      'Khớp tang-2.webp | Cửa sổ lấy sáng mặt Bắc | Bàn xếp dọc 2 tường Tây – Đông chừa lối đi giữa thoáng rộng | Cửa ra vào mở xuống Hành lang Khu Hành chính phía Nam',
    loaiSan: 'gach-y-te',
    vachNoiBo,
    cuaSo: [
      { canh: 'bac', tu: 1.8, den: rw * 0.45 },
      { canh: 'bac', tu: rw * 0.55, den: rw - 1.8 },
    ],
    cuaRaVao: [
      {
        canh: canhCua,
        viTri: canhCua === 'nam' || canhCua === 'bac' ? rw - 3.1 : 7.6,
        rong: 1.6,
        nhan: nhanCua,
      },
    ],
    noiThat,
    nhanKhu,
    nhanBuongSan,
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
            : maKhoaPhong === 'PCSKH' && (p.includes('phát triển dịch vụ') || p.includes('ptdv'))
              ? {
                  maChiaKhoaCad: 'T2-16',
                  maTuDienCad: 'LP-2F',
                }
              : maKhoaPhong === 'PCSKH' && (p.includes('tư vấn') || p.includes('vip'))
                ? {
                    maChiaKhoaCad: 'T2-109 (Đối diện Khu VIP)',
                    maTuDienCad: 'LP-2F',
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
      trucCadPhong: 'Trục 8–9 | E–D (Tầng hầm | Bên trái Phòng điều hòa trung tâm | Ban Quản trị tòa nhà)',
      huongHanhLang: '1 phòng thông suốt duy nhất (không chia vách) | Màn hình Camera & BMS tường Bắc | Tủ Rack áp tường Đông',
      loaiSan: 'ky-thuat',
      vachNoiBo: [],
      cuaSo: [],
      cuaRaVao: [{ canh: 'bac', viTri: 1.6, rong: 2.0, nhan: '↑ Hành lang kỹ thuật · Bãi xe máy' }],
      noiThat: [
        { loai: 'cot-ket-cau', cx: 0.45, cy: 12.55, w: 0.65, d: 0.65 },
        { loai: 'cot-ket-cau', cx: 19.55, cy: 12.55, w: 0.65, d: 0.65 },
        { loai: 'man-hinh-tv', cx: 9.0, cy: 0.35, w: 3.8, d: 0.22 },
        { loai: 'man-hinh-tv', cx: 13.8, cy: 0.35, w: 3.8, d: 0.22 },
        { loai: 'tu-server', cx: 18.6, cy: 2.2, w: 1.35, d: 1.15 },
        { loai: 'tu-server', cx: 18.6, cy: 4.3, w: 1.35, d: 1.15 },
        { loai: 'tu-server', cx: 18.6, cy: 6.4, w: 1.35, d: 1.15 },
        { loai: 'tu-ho-so', cx: 18.8, cy: 9.8, w: 0.9, d: 3.4 },
      ],
      nhanKhu: [
        { nhan: 'P. THIẾT BỊ | BAN QT TÒA NHÀ (-3.150)', x: 9.4, y: 6.9 },
      ],
      viTriMay: [
        // Hàng Bắc sát màn hình Camera & BMS: Trưởng phòng + 3 trạm giám sát
        { khopTen: ['trưởng phòng'], x: 3.4, y: 3.0, w: 2.15, d: 1.2, huongQuay: 180, kieuBan: 'lanh-dao', congLanCad: 'B1.SW02.01', moTaGocCad: 'Góc Tây-Bắc | Bàn Trưởng Ban Quản trị quay mặt bao quát phòng' },
        { khopTen: ['phó phòng', 'camera'], x: 8.2, y: 3.0, w: 2.1, d: 1.15, huongQuay: 0, kieuBan: 'rack', congLanCad: 'B1.SW02.02', moTaGocCad: 'Trước màn hình Camera tường Bắc | Trạm Phó phòng Giám sát' },
        { khopTen: ['hvac', 'tòa nhà 1'], x: 11.6, y: 3.0, w: 2.05, d: 1.15, huongQuay: 0, kieuBan: 'rack', congLanCad: 'B1.SW01.01', moTaGocCad: 'Trước màn hình BMS tường Bắc | Trạm điều khiển HVAC' },
        { khopTen: ['xlnt', 'tòa nhà 2'], x: 15.0, y: 3.0, w: 2.05, d: 1.15, huongQuay: 0, kieuBan: 'rack', congLanCad: 'B1.SW01.02', moTaGocCad: 'Trước màn hình BMS tường Bắc | Trạm điều khiển Xử lý nước thải' },
        // Dãy tường Tây (áp tường trái): Hành chính 1–2
        { khopTen: ['hành chính 1'], x: 2.8, y: 6.6, w: 1.9, d: 1.0, huongQuay: 90, kieuBan: 'ban-may', congLanCad: 'B1.SW02.03', moTaGocCad: 'Dãy tường Tây phía trên | Hành chính kỹ thuật 1' },
        { khopTen: ['hành chính 2'], x: 2.8, y: 9.8, w: 1.9, d: 1.0, huongQuay: 90, kieuBan: 'ban-may', congLanCad: 'B1.SW02.04', moTaGocCad: 'Dãy tường Tây phía dưới | Hành chính kỹ thuật 2' },
        // Dãy tường Nam (áp tường dưới quay lên Bắc): Hành chính 3–5, mở trống hoàn toàn khoảng giữa phòng
        { khopTen: ['hành chính 3'], x: 6.4, y: 11.0, w: 1.9, d: 1.0, huongQuay: 0, kieuBan: 'ban-may', congLanCad: 'B1.SW02.05', moTaGocCad: 'Dãy tường Nam bên trái | Hành chính kỹ thuật 3' },
        { khopTen: ['hành chính 4'], x: 9.8, y: 11.0, w: 1.9, d: 1.0, huongQuay: 0, kieuBan: 'ban-may', congLanCad: 'B1.SW02.06', moTaGocCad: 'Dãy tường Nam ở giữa | Hành chính kỹ thuật 4' },
        { khopTen: ['hành chính 5'], x: 13.2, y: 11.0, w: 1.9, d: 1.0, huongQuay: 0, kieuBan: 'ban-may', congLanCad: 'B1.SW02.07', moTaGocCad: 'Dãy tường Nam bên phải | Hành chính kỹ thuật 5' },
        // Dãy kỹ thuật Đông (sát tủ Rack): Chuyển mẫu & Báo gọi y tá
        { khopTen: ['chuyển mẫu'], x: 15.8, y: 6.5, w: 2.0, d: 1.05, huongQuay: -90, kieuBan: 'rack', congLanCad: 'B1.SW01.03', moTaGocCad: 'Dãy kỹ thuật Đông phía trên | Trạm vận chuyển mẫu bệnh phẩm khí nén' },
        { khopTen: ['báo gọi'], x: 15.8, y: 9.4, w: 2.0, d: 1.05, huongQuay: -90, kieuBan: 'quay', congLanCad: 'B1.SW01.04', moTaGocCad: 'Dãy kỹ thuật Đông phía dưới | Trạm trực trung tâm Báo gọi y tá' },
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
        { canh: 'tay', tu: 5.8, den: 7.6 },
        { canh: 'tay', tu: 8.4, den: 10.0 },
        { canh: 'tay', tu: 10.8, den: 12.2 },
        { canh: 'tay', tu: 13.0, den: 15.2 },
      ],
      cuaRaVao: [
        // Lối vào Cấp cứu (cửa lớn mặt Tây, đi thẳng vào Sảnh Tiếp nhận nhìn thẳng thấy Quầy Tiếp nhận ngay trước mặt!)
        { canh: 'tay', viTri: 17.6, rong: 2.4, nhan: '← Lối vào Cấp cứu' },
        { canh: 'dong', viTri: 10.2, rong: 1.8, nhan: 'Hành lang → Khoa CĐHA' },
      ],
      cuaNoiBo: [
        { x1: 12.6, y1: 5.4, x2: 14.6, y2: 5.4, huongMo: 'bac', doiCanh: true, cao: 2.1 },
        { x1: 3.2, y1: 15.8, x2: 5.4, y2: 15.8, huongMo: 'bac', doiCanh: true, cao: 1.9 },
        { x1: 13.8, y1: 17.6, x2: 13.8, y2: 19.2, huongMo: 'tay', cao: 1.8 },
        { x1: 6.2, y1: 19.8, x2: 7.4, y2: 19.8, huongMo: 'nam', cao: 1.8 },
        { x1: 13.0, y1: 19.8, x2: 14.2, y2: 19.8, huongMo: 'nam', cao: 1.8 },
        { x1: 20.4, y1: 19.8, x2: 21.6, y2: 19.8, huongMo: 'nam', cao: 1.8 },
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
        // Giường Phòng Cấp cứu trung tâm (3 giường bên Đông khu trực) & lõi Thang máy 1
        { loai: 'thang-may', cx: 21.2, cy: 6.9, w: 2.8, d: 2.1, goc: 0 },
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
        // Cửa sổ mặt tiền phía Nam chia đúng từng phòng khám (không cắt ngang vách ngăn)
        { canh: 'nam', tu: 0.7, den: 3.5 },
        { canh: 'nam', tu: 4.8, den: 7.6 },
        { canh: 'nam', tu: 8.8, den: 11.6 },
        { canh: 'nam', tu: 12.8, den: 15.6 },
        { canh: 'nam', tu: 16.8, den: 19.6 },
        { canh: 'nam', tu: 20.8, den: 23.7 },
      ],
      cuaRaVao: [],
      khoangMoTuongBao: [
        // Hành lang Khu Khám 1 thông trực tiếp sang Sảnh chính & Sân vườn phía Đông (không đóng tường chặn!)
        { canh: 'dong', tu: 4.8, den: 8.0, kieu: 'mo', nhanLoi: 'Sảnh chính →' },
      ],
      cuaNoiBo: [
        // Dãy Bắc (mở vào trong từng phòng)
        { x1: 2.0, y1: 4.8, x2: 3.0, y2: 4.8, huongMo: 'bac', cao: 1.55 },
        { x1: 6.4, y1: 4.8, x2: 7.4, y2: 4.8, huongMo: 'bac', doiCanh: true, cao: 1.55 },
        { x1: 11.4, y1: 4.8, x2: 12.4, y2: 4.8, huongMo: 'bac', doiCanh: true, cao: 1.55 },
        { x1: 16.2, y1: 4.8, x2: 17.2, y2: 4.8, huongMo: 'bac', doiCanh: true, cao: 1.55 },
        { x1: 21.0, y1: 4.8, x2: 22.0, y2: 4.8, huongMo: 'bac', doiCanh: true, cao: 1.55 },
        // Dãy Nam (mở vào trong từng phòng)
        { x1: 1.6, y1: 8.0, x2: 2.6, y2: 8.0, huongMo: 'nam', doiCanh: true, cao: 1.55 },
        { x1: 5.6, y1: 8.0, x2: 6.6, y2: 8.0, huongMo: 'nam', doiCanh: true, cao: 1.55 },
        { x1: 9.6, y1: 8.0, x2: 10.6, y2: 8.0, huongMo: 'nam', doiCanh: true, cao: 1.55 },
        { x1: 13.6, y1: 8.0, x2: 14.6, y2: 8.0, huongMo: 'nam', doiCanh: true, cao: 1.55 },
        { x1: 17.6, y1: 8.0, x2: 18.6, y2: 8.0, huongMo: 'nam', doiCanh: true, cao: 1.55 },
        { x1: 21.6, y1: 8.0, x2: 22.6, y2: 8.0, huongMo: 'nam', cao: 1.55 },
      ],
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
          // Quầy tiếp nhận siêu âm chữ L (X = 0.2..3.6, Y = 2.6..11.8): 2 vị trí máy quay mặt ra Khu chờ phía Tây
          { x1: 3.6, y1: 2.6, x2: 3.6, y2: 11.8, cao: 2.1, loai: 'vach' },
          { x1: 0.9, y1: 3.1, x2: 3.4, y2: 3.1, cao: 1.12, loai: 'quay' },
          { x1: 0.9, y1: 3.1, x2: 0.9, y2: 10.35, cao: 1.12, loai: 'quay' },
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
        cuaRaVao: [],
        khoangMoTuongBao: [
          { canh: 'bac', tu: 0, den: 20.6, kieu: 'mo', nhanLoi: '↑ Hành lang · Thang máy 6–8 & Nội soi' },
          { canh: 'tay', tu: 0, den: 12.2, kieu: 'mo', nhanLoi: '← Khu chờ · Sảnh thang' },
          { canh: 'dong', tu: 0, den: 2.6, kieu: 'mo', nhanLoi: 'Điện tim · Nội soi →' },
        ],
        cuaNoiBo: [
          { x1: 12.2, y1: 4.1, x2: 12.2, y2: 5.5, huongMo: 'tay', cao: 1.85 },
          { x1: 12.2, y1: 8.7, x2: 12.2, y2: 10.1, huongMo: 'tay', cao: 1.85 },
          { x1: 14.4, y1: 4.1, x2: 14.4, y2: 5.5, huongMo: 'dong', cao: 1.85 },
          { x1: 14.4, y1: 8.7, x2: 14.4, y2: 10.1, huongMo: 'dong', cao: 1.85 },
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
          { nhan: 'Quầy Siêu âm', x: 2.1, y: 11.1 },
          { nhan: 'P. Siêu âm 1', x: 5.9, y: 6.6 },
          { nhan: 'P. Siêu âm 2', x: 5.9, y: 11.2 },
          { nhan: 'P. 44 (Nội soi)', x: 10.2, y: 5.0, laPhongTrong: true },
          { nhan: 'P. 45 (Nội soi)', x: 10.2, y: 9.6, laPhongTrong: true },
          { nhan: 'P. Siêu âm 5', x: 17.3, y: 6.6 },
          { nhan: 'P. 46 (Nội soi)', x: 17.3, y: 9.6, laPhongTrong: true },
        ],
        viTriMay: [
          { khopTen: ['quầy tiếp nhận siêu âm 1', 'tiếp nhận siêu âm 1', 'quầy siêu âm 1'], nhanHienThi: 'Quầy Siêu âm 1', x: 2.1, y: 4.4, w: 1.72, d: 0.88, huongQuay: -90, kieuBan: 'quay', congLanCad: 'T1.SW03.32', moTaGocCad: 'Quầy tiếp nhận siêu âm 1 (đầu dãy Tây, sát Khu chờ)' },
          { khopTen: ['quầy tiếp nhận siêu âm 2', 'tiếp nhận siêu âm 2', 'quầy siêu âm 2', 'tiếp nhận', 'quầy'], nhanHienThi: 'Quầy Siêu âm 2', x: 2.1, y: 8.95, w: 1.72, d: 0.88, huongQuay: -90, kieuBan: 'quay', congLanCad: 'T1.SW03.31', moTaGocCad: 'Quầy tiếp nhận siêu âm 2 (sát Phòng Siêu âm 2 & Khu chờ)' },
          { khopTen: ['phòng siêu âm 1', 'siêu âm 1'], x: 5.6, y: 5.35, w: 1.48, d: 0.84, huongQuay: 180, kieuBan: 'ban-may', congLanCad: 'T1.SW03.30', moTaGocCad: 'Phòng Siêu âm 1 | Phòng đầu tiên hàng Bắc (CĐHA)' },
          { khopTen: ['phòng siêu âm 2', 'siêu âm 2'], x: 5.6, y: 9.9, w: 1.48, d: 0.84, huongQuay: 180, kieuBan: 'ban-may', congLanCad: 'T1.SW03.29', moTaGocCad: 'Phòng Siêu âm 2 | Phòng đầu tiên hàng Nam (CĐHA)' },
          { khopTen: ['phòng siêu âm 5', 'siêu âm 5'], x: 16.3, y: 5.3, w: 1.48, d: 0.84, huongQuay: 180, kieuBan: 'ban-may', congLanCad: 'T1.SW03.34', moTaGocCad: 'Phòng Siêu âm 5 | Hàng Bắc sau lối đi giữa, trên P. 46 (CĐHA)' },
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
      cuaSo: [
        { canh: 'bac', tu: 0.7, den: 4.0 },
        { canh: 'bac', tu: 5.2, den: 10.0 },
        { canh: 'bac', tu: 11.2, den: 15.6 },
        { canh: 'bac', tu: 16.8, den: 20.6 },
        { canh: 'bac', tu: 21.8, den: 26.1 },
      ],
      cuaRaVao: [],
      khoangMoTuongBao: [
        { canh: 'nam', tu: 0, den: 26.8, kieu: 'mo', nhanLoi: 'Khu chờ Khoa CĐHA' },
        { canh: 'dong', tu: 5.2, den: 9.4, kieu: 'mo', nhanLoi: 'Sảnh thang 4–5 →' },
        { canh: 'dong', tu: 14.4, den: 16.4, kieu: 'mo' },
        { canh: 'tay', tu: 14.4, den: 16.4, kieu: 'mo', nhanLoi: '← Cấp cứu' },
      ],
      cuaNoiBo: [
        { x1: 2.2, y1: 14.4, x2: 3.2, y2: 14.4, huongMo: 'bac', cao: 1.9 },
        { x1: 7.0, y1: 14.4, x2: 8.0, y2: 14.4, huongMo: 'bac', cao: 1.9 },
        { x1: 11.0, y1: 14.4, x2: 12.0, y2: 14.4, huongMo: 'bac', cao: 1.9 },
        { x1: 15.6, y1: 14.4, x2: 16.6, y2: 14.4, huongMo: 'bac', cao: 1.9 },
        { x1: 20.2, y1: 14.4, x2: 21.2, y2: 14.4, huongMo: 'bac', cao: 1.9 },
        { x1: 24.8, y1: 14.4, x2: 26.0, y2: 14.4, huongMo: 'bac', cao: 1.9 },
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

  // ================= TẦNG 1 — THĂM DÒ CHỨC NĂNG & NỘI SOI (KHỚP 1:1 DWG CẤP 2 & BẢNG TẦNG 1: LÕI THANG MÁY 6–8 + CẦU THANG BỘ 2 ĐỐI DIỆN QUẦY TIẾP NHẬN, GIẬT CẤP ĐÔNG-BẮC + THANG BỘ 3 + THANG MÁY 9) =================
  if (maKhoaPhong === 'KNS') {
    return {
      rw: 38.0,
      rd: 22.8,
      // Đường biên sàn giật cấp Đông-Bắc & hốc Cầu thang bộ 3 + Thang máy 9 khớp 1:1 DA_GIAC_KHOI_DE (Trục 11–16, E–G)
      daGiacSan: [
        [0, 0],
        [28.0, 0],
        [28.0, 6.6],
        [34.6, 6.6],
        [34.6, 5.6],
        [38.0, 5.6],
        [38.0, 19.2],
        [34.6, 19.2],
        [34.6, 22.8],
        [0, 22.8],
      ],
      tuongNgoaiBoSung: [
        { x1: 28.0, y1: 0, x2: 28.0, y2: 6.6, canh: 'dong' },
        { x1: 28.0, y1: 6.6, x2: 34.6, y2: 6.6, canh: 'bac' },
        { x1: 34.6, y1: 5.6, x2: 34.6, y2: 6.6, canh: 'tay' },
        { x1: 34.6, y1: 5.6, x2: 38.0, y2: 5.6, canh: 'bac' },
        { x1: 34.6, y1: 19.2, x2: 38.0, y2: 19.2, canh: 'nam' },
        { x1: 34.6, y1: 19.2, x2: 34.6, y2: 22.8, canh: 'dong' },
      ],
      trucCadPhong: 'Trục 11–16 | D–G (Tầng 1 | Khoa Thăm dò chức năng & Nội soi — Khớp 1:1 mặt bằng Tầng 1)',
      huongHanhLang:
        'Khớp 1:1 bản vẽ Tầng 1 | Đối diện Quầy Siêu âm (CĐHA) & SA 1–2 là lõi Thang máy 6–8 & Cầu thang bộ 2 (P. MDF và Hành chính | Phòng họp nằm sau lõi thang, không đặt máy) | Giữa: P. Nội soi 1, P. Xử lý DC, P. Nội soi 2, Quầy tiếp nhận Nội soi (1 máy ngay trước cửa P. Nội soi 2) & Hồi tỉnh / Oxy / Khí nén | Đông giật cấp: P. Lưu xác, Vệ sinh, Cầu thang bộ 3 & Thang máy 9 | Dãy Nam: Khu chờ, Quầy Siêu âm (CĐHA), SA 1–2, P. 44–46, SA 5, Điện tim, P. 43, Điện não & Điện cơ',
      loaiSan: 'vo-trung',
      vachNoiBo: [
        // 1. Khối Tây-Bắc (X = 0.2..12.0, Y = 0.2..13.0): Hàng Bắc P. MDF (0.2..4.8) & Hành chính / Phòng họp (4.8..12.0, không máy) phía sau lõi Thang bộ 2 + Thang máy 6–8
        { x1: 4.8, y1: 0.2, x2: 4.8, y2: 5.2, cao: 2.1, loai: 'vach' },
        { x1: 0.2, y1: 5.2, x2: 2.0, y2: 5.2, cao: 2.1, loai: 'vach' },
        { x1: 3.2, y1: 5.2, x2: 4.8, y2: 5.2, cao: 2.1, loai: 'vach' },
        { x1: 5.0, y1: 6.0, x2: 12.0, y2: 6.0, cao: 2.1, loai: 'vach' },
        { x1: 12.0, y1: 1.6, x2: 12.0, y2: 13.0, cao: 2.1, loai: 'vach' },
        // Khung bao Cầu thang bộ 2 (X = 3.4..12.0, Y = 6.0..10.8) & dải kỹ thuật / P. Đệm / Thang máy 8 mặt hành lang
        { x1: 3.4, y1: 6.0, x2: 3.4, y2: 13.0, cao: 2.1, loai: 'vach' },
        { x1: 3.4, y1: 10.8, x2: 12.0, y2: 10.8, cao: 2.1, loai: 'vach' },
        { x1: 6.4, y1: 10.8, x2: 6.4, y2: 13.0, cao: 2.1, loai: 'vach' },
        { x1: 9.6, y1: 10.8, x2: 9.6, y2: 13.0, cao: 2.1, loai: 'vach' },
        // Tường mặt hành lang dải kỹ thuật (chừa cửa P. Đệm 4.2..5.4 & hở hoàn toàn trước Thang máy 8 tại 6.4..9.6!)
        { x1: 0.2, y1: 13.0, x2: 4.2, y2: 13.0, cao: 2.0, loai: 'vach' },
        { x1: 5.4, y1: 13.0, x2: 6.4, y2: 13.0, cao: 2.0, loai: 'vach' },
        { x1: 9.6, y1: 13.0, x2: 12.0, y2: 13.0, cao: 2.0, loai: 'vach' },

        // 2. Khối 3 phòng Nội soi giữa-Tây (X = 12.0..17.6, Y = 1.6..13.0, cửa mở sang sảnh hành lang dọc 17.6..21.2)
        { x1: 12.0, y1: 1.6, x2: 17.6, y2: 1.6, cao: 2.0, loai: 'vach' },
        { x1: 12.0, y1: 5.4, x2: 17.6, y2: 5.4, cao: 2.0, loai: 'vach' },
        { x1: 12.0, y1: 8.8, x2: 17.6, y2: 8.8, cao: 2.0, loai: 'vach' },
        { x1: 12.0, y1: 13.0, x2: 17.6, y2: 13.0, cao: 2.0, loai: 'vach' },
        { x1: 17.6, y1: 1.6, x2: 17.6, y2: 3.9, cao: 2.0, loai: 'vach' },
        { x1: 17.6, y1: 4.9, x2: 17.6, y2: 6.6, cao: 2.0, loai: 'vach' },
        { x1: 17.6, y1: 7.6, x2: 17.6, y2: 9.3, cao: 2.0, loai: 'vach' },
        { x1: 17.6, y1: 10.3, x2: 17.6, y2: 13.0, cao: 2.0, loai: 'vach' },

        // Quầy tiếp nhận Nội soi (1 máy) ngay trước cửa Phòng Nội soi 2 — mặt quầy hướng Nam ra hành lang chính, chừa lối 1.25m bên Đông vào Hồi tỉnh & Nội soi 1
        { x1: 17.95, y1: 12.92, x2: 19.95, y2: 12.92, cao: 1.12, loai: 'quay' },
        { x1: 19.95, y1: 11.82, x2: 19.95, y2: 12.92, cao: 1.12, loai: 'quay' },

        // 3. Khối TT Oxy/CO2, Khí nén/Hút & Hồi tỉnh (X = 21.2..28.0, Y = 0.2..13.0)
        { x1: 21.2, y1: 0.2, x2: 21.2, y2: 10.2, cao: 2.0, loai: 'vach' },
        { x1: 21.2, y1: 11.8, x2: 21.2, y2: 13.0, cao: 2.0, loai: 'vach' },
        { x1: 21.2, y1: 3.8, x2: 28.0, y2: 3.8, cao: 2.0, loai: 'vach' },
        { x1: 21.2, y1: 8.6, x2: 28.0, y2: 8.6, cao: 2.0, loai: 'vach' },
        { x1: 21.2, y1: 13.0, x2: 28.0, y2: 13.0, cao: 2.0, loai: 'vach' },

        // 4. Khối giật cấp Đông (X = 28.0..34.6, Y = 6.6..13.0): P. Lưu xác (Bắc) & Vệ sinh (Nam) + tường bao Cầu thang bộ 3 (34.6..37.8)
        { x1: 28.0, y1: 6.6, x2: 28.0, y2: 13.0, cao: 2.0, loai: 'vach' },
        { x1: 28.0, y1: 10.2, x2: 34.6, y2: 10.2, cao: 2.0, loai: 'vach' },
        { x1: 28.0, y1: 13.0, x2: 30.8, y2: 13.0, cao: 2.0, loai: 'vach' },
        { x1: 31.8, y1: 13.0, x2: 34.6, y2: 13.0, cao: 2.0, loai: 'vach' },
        { x1: 34.6, y1: 6.6, x2: 34.6, y2: 13.0, cao: 2.1, loai: 'vach' },
        { x1: 34.6, y1: 13.0, x2: 35.6, y2: 13.0, cao: 2.1, loai: 'vach' },
        { x1: 37.0, y1: 13.0, x2: 37.9, y2: 13.0, cao: 2.1, loai: 'vach' },

        // 5. Dãy Nam (Y = 15.6..22.6): Khu chờ mở (0..5.2) | Quầy Siêu âm (CĐHA, 5.2..7.6) | 3 cụm phòng đấu lưng nhau
        // Quầy Siêu âm (CĐHA) mở mặt Tây ra Khu chờ và mặt Bắc nhìn sang Thang máy 8 / Cầu thang bộ 2 (máy tính quản lý thuộc Khoa CĐHA)
        { x1: 5.3, y1: 16.0, x2: 5.3, y2: 20.0, cao: 1.12, loai: 'quay' },
        { x1: 5.3, y1: 16.0, x2: 7.5, y2: 16.0, cao: 1.12, loai: 'quay' },
        // Cụm 1 (X = 7.7..15.5): SA 1–2 (CĐHA) bên Tây | P. 44–45 (Nội soi) bên Đông
        { x1: 7.7, y1: 15.6, x2: 7.7, y2: 22.6, cao: 1.75, loai: 'vach' },
        { x1: 7.7, y1: 15.6, x2: 15.5, y2: 15.6, cao: 1.75, loai: 'vach' },
        { x1: 7.7, y1: 19.1, x2: 15.5, y2: 19.1, cao: 1.75, loai: 'vach' },
        { x1: 11.6, y1: 15.6, x2: 11.6, y2: 22.6, cao: 1.75, loai: 'vach' },
        { x1: 15.5, y1: 15.6, x2: 15.5, y2: 16.8, cao: 1.75, loai: 'vach' },
        { x1: 15.5, y1: 17.8, x2: 15.5, y2: 20.3, cao: 1.75, loai: 'vach' },
        { x1: 15.5, y1: 21.3, x2: 15.5, y2: 22.6, cao: 1.75, loai: 'vach' },
        // Cụm 2 (X = 17.3..25.1, sau lối đi 15.5..17.3): SA 5 (CĐHA) + P. 46 (Nội soi) | Điện tim + P. 43
        { x1: 17.3, y1: 15.6, x2: 25.1, y2: 15.6, cao: 1.75, loai: 'vach' },
        { x1: 17.3, y1: 19.1, x2: 25.1, y2: 19.1, cao: 1.75, loai: 'vach' },
        { x1: 21.2, y1: 15.6, x2: 21.2, y2: 22.6, cao: 1.75, loai: 'vach' },
        { x1: 17.3, y1: 15.6, x2: 17.3, y2: 16.8, cao: 1.75, loai: 'vach' },
        { x1: 17.3, y1: 17.8, x2: 17.3, y2: 20.3, cao: 1.75, loai: 'vach' },
        { x1: 17.3, y1: 21.3, x2: 17.3, y2: 22.6, cao: 1.75, loai: 'vach' },
        { x1: 25.1, y1: 15.6, x2: 25.1, y2: 16.8, cao: 1.75, loai: 'vach' },
        { x1: 25.1, y1: 17.8, x2: 25.1, y2: 20.3, cao: 1.75, loai: 'vach' },
        { x1: 25.1, y1: 21.3, x2: 25.1, y2: 22.6, cao: 1.75, loai: 'vach' },
        // Cụm 3 (X = 26.9..34.6, sau lối đi 25.1..26.9): Điện não + Điện cơ | Sảnh thang mở + P. Tập kết đồ dơ
        { x1: 26.9, y1: 15.6, x2: 30.75, y2: 15.6, cao: 1.75, loai: 'vach' },
        { x1: 26.9, y1: 19.1, x2: 34.6, y2: 19.1, cao: 1.75, loai: 'vach' },
        { x1: 30.75, y1: 15.6, x2: 30.75, y2: 22.6, cao: 1.75, loai: 'vach' },
        { x1: 26.9, y1: 15.6, x2: 26.9, y2: 16.8, cao: 1.75, loai: 'vach' },
        { x1: 26.9, y1: 17.8, x2: 26.9, y2: 20.3, cao: 1.75, loai: 'vach' },
        { x1: 26.9, y1: 21.3, x2: 26.9, y2: 22.6, cao: 1.75, loai: 'vach' },
      ],
      cuaSo: [
        { canh: 'bac', tu: 0.7, den: 4.1 },
        { canh: 'bac', tu: 5.5, den: 11.4 },
        { canh: 'bac', tu: 21.8, den: 27.2 },
      ],
      cuaRaVao: [],
      khoangMoTuongBao: [
        // Cạnh Bắc & Đông giật cấp ngoài biên (dùng 'an' để không vẽ tường hộp giả ngoài biên tòa nhà)
        { canh: 'bac', tu: 28.0, den: 38.0, kieu: 'an' },
        { canh: 'dong', tu: 0, den: 5.6, kieu: 'an' },
        { canh: 'dong', tu: 19.2, den: 22.8, kieu: 'an' },
        { canh: 'nam', tu: 34.6, den: 38.0, kieu: 'an' },
        // Các cạnh thực tế thông thoáng: Tây mở sang Sảnh thang 4–7 & Khu chờ; Nam-Tây mở sang Quầy Tiếp nhận bệnh
        { canh: 'tay', tu: 5.2, den: 22.8, kieu: 'mo', nhanLoi: '← Sảnh thang · Khu chờ' },
        { canh: 'nam', tu: 0, den: 7.7, kieu: 'mo', nhanLoi: 'Quầy Tiếp nhận bệnh – Thu tiền' },
      ],
      cuaNoiBo: [
        { x1: 2.0, y1: 5.2, x2: 3.2, y2: 5.2, huongMo: 'bac', cao: 1.85 },
        { x1: 4.2, y1: 13.0, x2: 5.4, y2: 13.0, huongMo: 'bac', cao: 1.85 },
        { x1: 17.6, y1: 3.9, x2: 17.6, y2: 4.9, huongMo: 'tay', cao: 1.85 },
        { x1: 17.6, y1: 6.6, x2: 17.6, y2: 7.6, huongMo: 'tay', cao: 1.85 },
        { x1: 17.6, y1: 9.3, x2: 17.6, y2: 10.3, huongMo: 'tay', cao: 1.85 },
        { x1: 21.2, y1: 10.2, x2: 21.2, y2: 11.8, huongMo: 'dong', doiCanh: true, cao: 1.85 },
        { x1: 30.8, y1: 13.0, x2: 31.8, y2: 13.0, huongMo: 'bac', cao: 1.85 },
        { x1: 35.6, y1: 13.0, x2: 37.0, y2: 13.0, huongMo: 'bac', cao: 1.9 },
        // Cửa các phòng dãy Nam (P. 44–45, SA 5 / P. 46, Điện tim / P. 43, Điện não / Điện cơ)
        { x1: 15.5, y1: 16.8, x2: 15.5, y2: 17.8, huongMo: 'tay', cao: 1.65 },
        { x1: 15.5, y1: 20.3, x2: 15.5, y2: 21.3, huongMo: 'tay', cao: 1.65 },
        { x1: 17.3, y1: 16.8, x2: 17.3, y2: 17.8, huongMo: 'dong', cao: 1.65 },
        { x1: 17.3, y1: 20.3, x2: 17.3, y2: 21.3, huongMo: 'dong', cao: 1.65 },
        { x1: 25.1, y1: 16.8, x2: 25.1, y2: 17.8, huongMo: 'tay', cao: 1.65 },
        { x1: 25.1, y1: 20.3, x2: 25.1, y2: 21.3, huongMo: 'tay', cao: 1.65 },
        { x1: 26.9, y1: 16.8, x2: 26.9, y2: 17.8, huongMo: 'dong', cao: 1.65 },
        { x1: 26.9, y1: 20.3, x2: 26.9, y2: 21.3, huongMo: 'dong', cao: 1.65 },
      ],
      noiThat: [
        // Lõi giao thông đứng thực tế 3D (khớp 1:1 Cấp 2 & bảng Tầng 1!)
        { loai: 'thang-may', cx: 1.65, cy: 7.45, w: 2.9, d: 2.2, goc: 90 },
        { loai: 'thang-may', cx: 1.65, cy: 9.85, w: 2.9, d: 2.1, goc: 90 },
        { loai: 'cau-thang-bo', cx: 7.7, cy: 8.4, w: 8.1, d: 4.3 },
        { loai: 'thang-may', cx: 8.0, cy: 11.9, w: 2.85, d: 2.0, goc: 0 },
        { loai: 'cau-thang-bo', cx: 36.25, cy: 9.3, w: 2.95, d: 6.8 },
        { loai: 'thang-may', cx: 36.25, cy: 17.45, w: 2.85, d: 2.35, goc: 90 },
        // Thiết bị chuyên môn Dãy Bắc (P. MDF, bàn họp Hành chính không máy, P. Nội soi 1–2, Xử lý DC, Hồi tỉnh)
        { loai: 'tu-server', cx: 2.4, cy: 2.1, w: 3.1, d: 1.15 },
        { loai: 'ban-hop', cx: 8.4, cy: 2.8, w: 3.8, d: 1.45 },
        { loai: 'giuong-benh', cx: 16.05, cy: 2.75, w: 1.8, d: 0.88 },
        { loai: 'ban-lab', cx: 14.6, cy: 6.9, w: 3.2, d: 0.85 },
        { loai: 'giuong-benh', cx: 16.05, cy: 11.65, w: 1.8, d: 0.88 },
        { loai: 'giuong-benh', cx: 23.6, cy: 10.7, w: 1.8, d: 0.9 },
        { loai: 'giuong-benh', cx: 26.1, cy: 10.7, w: 1.8, d: 0.9 },
        // Ghế Khu chờ phía Tây (trước Quầy Siêu âm) & ghế chờ dọc hành lang
        { loai: 'ghe-cho', cx: 2.4, cy: 18.0, w: 3.4, d: 0.85 },
        { loai: 'ghe-cho', cx: 2.4, cy: 20.6, w: 3.4, d: 0.85 },
        // Giường tham chiếu trong các buồng trống (SA 1–2, SA 5 của CĐHA)
        { loai: 'giuong-benh', cx: 9.6, cy: 17.2, w: 1.75, d: 0.85 },
        { loai: 'giuong-benh', cx: 9.6, cy: 20.7, w: 1.75, d: 0.85 },
        { loai: 'giuong-benh', cx: 19.2, cy: 17.2, w: 1.75, d: 0.85 },
      ],
      nhanKhu: [],
      nhanBuongSan: [
        // Dãy Bắc
        { nhan: 'P. MDF', x: 2.5, y: 4.15, laPhongTrong: true },
        { nhan: 'Hành chính | Phòng họp', x: 8.4, y: 5.1, laPhongTrong: true },
        { nhan: 'TM 6', x: 1.65, y: 7.45, laPhongTrong: true },
        { nhan: 'TM 7', x: 1.65, y: 9.85, laPhongTrong: true },
        { nhan: 'Cầu thang bộ 2', x: 7.7, y: 8.4, laPhongTrong: true },
        { nhan: 'P. Đệm', x: 4.9, y: 11.9, laPhongTrong: true },
        { nhan: 'Thang máy 8', x: 8.0, y: 11.9, laPhongTrong: true },
        { nhan: 'P. Nội soi 1', x: 14.8, y: 4.75 },
        { nhan: 'P. Xử lý DC', x: 15.7, y: 7.45, laPhongTrong: true },
        { nhan: 'P. Nội soi 2', x: 14.8, y: 12.3 },
        { nhan: 'Quầy Nội soi', x: 18.95, y: 13.7 },
        { nhan: 'TT Oxy | CO2', x: 24.6, y: 2.0, laPhongTrong: true },
        { nhan: 'TT Khí nén | Hút', x: 24.6, y: 6.2, laPhongTrong: true },
        { nhan: 'Hồi tỉnh', x: 24.6, y: 12.25, laPhongTrong: true },
        { nhan: 'P. Lưu xác', x: 31.3, y: 8.4, laPhongTrong: true },
        { nhan: 'Vệ sinh', x: 31.3, y: 11.6, laPhongTrong: true },
        { nhan: 'Thang 3', x: 36.25, y: 9.3, laPhongTrong: true },
        // Hành lang chính
        { nhan: 'Hành lang Nội soi – Siêu âm – Điện tim', x: 26.8, y: 14.35 },
        // Dãy Nam
        { nhan: 'Khu chờ', x: 2.4, y: 16.5, laPhongTrong: true },
        { nhan: 'Quầy Siêu âm', x: 5.35, y: 20.7, laPhongTrong: true },
        { nhan: 'SA 1 (CĐHA)', x: 9.6, y: 18.45, laPhongTrong: true },
        { nhan: 'SA 2 (CĐHA)', x: 9.6, y: 21.95, laPhongTrong: true },
        { nhan: 'Phòng 44', x: 13.5, y: 18.5 },
        { nhan: 'Phòng 45', x: 13.5, y: 22.0 },
        { nhan: 'SA 5 (CĐHA)', x: 19.2, y: 18.45, laPhongTrong: true },
        { nhan: 'Phòng 46', x: 19.2, y: 22.0 },
        { nhan: 'Điện tim', x: 23.1, y: 18.5 },
        { nhan: 'Phòng 43', x: 23.1, y: 22.0 },
        { nhan: 'Điện não', x: 28.8, y: 18.5 },
        { nhan: 'Điện cơ', x: 28.8, y: 22.0 },
        { nhan: 'Sảnh thang', x: 33.1, y: 18.2, laPhongTrong: true },
        { nhan: 'TM 9', x: 36.25, y: 17.45, laPhongTrong: true },
        { nhan: 'Đồ dơ', x: 32.7, y: 21.0, laPhongTrong: true },
      ],
      viTriMay: [
        // Cụm 2 Phòng Nội soi kẹp P. Xử lý DC
        { khopTen: ['nội soi 1'], x: 13.7, y: 3.3, w: 1.6, d: 0.88, huongQuay: 180, kieuBan: 'ban-may', congLanCad: 'T1.SW02.37', moTaGocCad: 'Phòng Nội soi 1 (phía Bắc P. Xử lý dụng cụ)' },
        { khopTen: ['nội soi 2'], x: 13.7, y: 10.6, w: 1.6, d: 0.88, huongQuay: 180, kieuBan: 'ban-may', congLanCad: 'T1.SW02.38', moTaGocCad: 'Phòng Nội soi 2 (phía Nam P. Xử lý dụng cụ)' },
        // Quầy tiếp nhận Nội soi (1 máy) đặt ngay trước cửa Phòng Nội soi 2, quay mặt Nam ra hành lang chính
        { khopTen: ['quầy', 'tiếp nhận'], nhanHienThi: 'Quầy Nội soi', x: 18.95, y: 12.15, w: 1.58, d: 0.86, huongQuay: 180, kieuBan: 'quay', congLanCad: 'T1.SW03.33', moTaGocCad: 'Quầy tiếp nhận Nội soi (ngay trước cửa Phòng Nội soi 2)' },
        // Các phòng dãy Nam
        { khopTen: ['phòng 44', '44'], x: 13.5, y: 17.2, w: 1.5, d: 0.85, huongQuay: 180, kieuBan: 'ban-may', congLanCad: 'T1.SW03.30', moTaGocCad: 'Phòng 44 | Kế bên Siêu âm 1 (Nội soi)' },
        { khopTen: ['phòng 45', '45'], x: 13.5, y: 20.7, w: 1.5, d: 0.85, huongQuay: 180, kieuBan: 'ban-may', congLanCad: 'T1.SW03.31', moTaGocCad: 'Phòng 45 | Kế bên Siêu âm 2 (Nội soi)' },
        { khopTen: ['phòng 46', '46'], x: 19.2, y: 20.7, w: 1.5, d: 0.85, huongQuay: 180, kieuBan: 'ban-may', congLanCad: 'T1.SW03.32', moTaGocCad: 'Phòng 46 | Dưới Siêu âm 5 (Nội soi)' },
        { khopTen: ['điện tim'], x: 23.1, y: 17.2, w: 1.5, d: 0.85, huongQuay: 180, kieuBan: 'ban-may', congLanCad: 'T1.SW03.35', moTaGocCad: 'Phòng Điện tim (ECG)' },
        { khopTen: ['phòng 43', '43'], x: 23.1, y: 20.7, w: 1.5, d: 0.85, huongQuay: 180, kieuBan: 'ban-may', congLanCad: 'T1.SW03.29', moTaGocCad: 'Phòng 43 | Cạnh Phòng 46 & Điện tim' },
        { khopTen: ['điện não'], x: 28.8, y: 17.2, w: 1.5, d: 0.85, huongQuay: 180, kieuBan: 'ban-may', congLanCad: 'T1.SW03.37', moTaGocCad: 'Phòng Điện não (EEG, trên Phòng Điện cơ, cạnh Sảnh thang 9)' },
        { khopTen: ['điện cơ'], x: 28.8, y: 20.7, w: 1.5, d: 0.85, huongQuay: 180, kieuBan: 'ban-may', congLanCad: 'T1.SW03.36', moTaGocCad: 'Phòng Điện cơ (dưới Điện não, cạnh Sảnh thang 9)' },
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
      cuaRaVao: [],
      khoangMoTuongBao: [
        { canh: 'dong', tu: 0, den: 14.4, kieu: 'mo', nhanLoi: 'Sảnh chính · Khu chờ →' },
        { canh: 'nam', tu: 7.8, den: 19.2, kieu: 'mo', nhanLoi: 'Khu chờ lấy thuốc' },
        { canh: 'bac', tu: 15.2, den: 19.2, kieu: 'mo' },
      ],
      cuaNoiBo: [
        { x1: 7.8, y1: 5.2, x2: 9.4, y2: 5.2, huongMo: 'bac', cao: 1.9 },
        { x1: 5.6, y1: 5.4, x2: 7.0, y2: 5.4, huongMo: 'bac', cao: 1.9 },
      ],
      noiThat: [
        // Kệ Kho thuốc phía Bắc-Tây & sau quầy BHYT
        { loai: 'tu-thuoc', cx: 2.4, cy: 1.5, w: 3.4, d: 1.0 },
        { loai: 'tu-thuoc', cx: 2.4, cy: 3.7, w: 3.4, d: 1.0 },
        { loai: 'tu-thuoc', cx: 2.0, cy: 9.8, w: 1.2, d: 6.2 },
        // Tủ hồ sơ / tủ thuốc mẫu sau 2 máy P. Tư vấn Dược & cột kết cấu Sảnh chính
        { loai: 'tu-thuoc', cx: 11.5, cy: 0.9, w: 4.8, d: 0.72 },
        { loai: 'cot-ket-cau', cx: 16.4, cy: 6.2, w: 0.65, d: 0.65 },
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
      khoangMoTuongBao: [
        { canh: 'bac', kieu: 'mo', nhanLoi: '↑ Sảnh chính · Khu chờ' },
        { canh: 'nam', kieu: 'mo', nhanLoi: '↓ Lối vào chính Bệnh viện' },
        { canh: 'tay', kieu: 'mo', nhanLoi: '← Nhà thuốc · Khu chờ' },
        { canh: 'dong', kieu: 'mo', nhanLoi: 'Kiosk Bốc số →' },
      ],
      noiThat: [
        { loai: 'cot-ket-cau', cx: 1.6, cy: 6.2, w: 0.65, d: 0.65 },
        { loai: 'cot-ket-cau', cx: 14.4, cy: 6.2, w: 0.65, d: 0.65 },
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

  if (maKhoaPhong === 'QDK' || maKhoaPhong === 'QTN') {
    const slots = [
      { idx: 1, khopTen: ['đăng ký 1', 'qdk-01', ' 1'] },
      { idx: 2, khopTen: ['đăng ký 2', 'qdk-02', ' 2'] },
      { idx: 3, khopTen: ['đăng ký 3', 'qdk-03', ' 3'] },
      { idx: 4, khopTen: ['đăng ký 4', 'qdk-q04', ' 4'] },
      { idx: 5, khopTen: ['đăng ký 5', 'đk 5', 'qdk-05', ' 5'] },
      { idx: 6, khopTen: ['đăng ký 6', 'đk 6', 'bvnct-q6', ' 6'] },
    ];
    return {
      rw: 22.8,
      rd: 11.5,
      trucCadPhong: 'Trục 11.1–12.4 | D (Tầng 1 | Quầy Đăng ký – Tiếp nhận · Phòng Kế hoạch tổng hợp)',
      huongHanhLang:
        'Nguyên 1 dãy quầy liền mạch mặt tiền Sảnh chính (6 máy xếp 1 hàng ngang 1–6, không ngăn vách) | Nhân viên ngồi phía Bắc quay mặt xuống Nam ra Sảnh chờ',
      loaiSan: 'gach-y-te',
      vachNoiBo: [{ x1: 1.0, y1: 5.4, x2: 21.8, y2: 5.4, cao: 1.12, loai: 'quay' }],
      cuaSo: [],
      cuaRaVao: [],
      khoangMoTuongBao: [
        { canh: 'nam', kieu: 'mo', nhanLoi: 'Sảnh chờ tiếp nhận bệnh nhân' },
        { canh: 'tay', kieu: 'mo', nhanLoi: '← Quầy Hướng dẫn · Khu chờ' },
        { canh: 'dong', kieu: 'mo', nhanLoi: 'Quầy Thu tiền →' },
      ],
      noiThat: [
        { loai: 'tu-ho-so', cx: 6.0, cy: 1.0, w: 6.4, d: 0.9 },
        { loai: 'tu-ho-so', cx: 16.8, cy: 1.0, w: 6.4, d: 0.9 },
        { loai: 'ghe-cho', cx: 4.8, cy: 8.6, w: 4.2, d: 0.95 },
        { loai: 'ghe-cho', cx: 11.4, cy: 8.6, w: 4.2, d: 0.95 },
        { loai: 'ghe-cho', cx: 18.0, cy: 8.6, w: 4.2, d: 0.95 },
      ],
      nhanKhu: [
        { nhan: 'DÃY QUẦY ĐĂNG KÝ – TIẾP NHẬN (1–6)', x: 11.4, y: 2.3 },
        { nhan: 'SẢNH CHỜ TIẾP NHẬN BỆNH NHÂN', x: 11.4, y: 10.5 },
      ],
      viTriMay: slots.map((s, i) => ({
        khopTen: s.khopTen,
        x: 2.9 + i * 3.4,
        y: 4.3,
        w: 2.0,
        d: 1.15,
        huongQuay: 180,
        kieuBan: 'quay',
        congLanCad: `T1.SW03.${String(15 + i).padStart(2, '0')}`,
        moTaGocCad: `Quầy Đăng ký – Tiếp nhận vị trí số ${s.idx} | Dãy hàng ngang mặt tiền Sảnh chính`,
      })),
    };
  }

  if (maKhoaPhong === 'QTHU') {
    const startPort = 23;
    return {
      rw: 18,
      rd: 11.5,
      trucCadPhong: 'Trục 12.4–13.1 | D (Tầng 1 | Dãy Quầy Thu tiền)',
      huongHanhLang: 'Dãy quầy ngang mặt tiền Sảnh chính | Nhân viên ngồi phía Bắc quay về Nam',
      loaiSan: 'gach-y-te',
      vachNoiBo: [{ x1: 1.4, y1: 5.4, x2: 16.6, y2: 5.4, cao: 1.12, loai: 'quay' }],
      cuaSo: [],
      cuaRaVao: [],
      khoangMoTuongBao: [
        { canh: 'nam', kieu: 'mo', nhanLoi: 'Sảnh chờ tiếp nhận bệnh nhân' },
        { canh: 'tay', kieu: 'mo', nhanLoi: '← Quầy Đăng ký – Tiếp nhận' },
        { canh: 'dong', kieu: 'mo', nhanLoi: 'Sảnh kính phía Đông →' },
      ],
      noiThat: [
        { loai: 'tu-ho-so', cx: 9.0, cy: 1.0, w: 8.4, d: 0.9 },
        { loai: 'ghe-cho', cx: 4.8, cy: 8.6, w: 4.4, d: 1.0 },
        { loai: 'ghe-cho', cx: 13.2, cy: 8.6, w: 4.4, d: 1.0 },
      ],
      nhanKhu: [
        { nhan: 'DÃY QUẦY THU TIỀN | BHYT (1–4)', x: 9.0, y: 2.3 },
        { nhan: 'SẢNH CHỜ TIẾP NHẬN BỆNH NHÂN', x: 9.0, y: 10.5 },
      ],
      viTriMay: [0, 1, 2, 3].map((i) => ({
        khopTen: [`-${i + 1}`, ` ${i + 1}`],
        x: 3.3 + i * 3.8,
        y: 4.3,
        w: 2.2,
        d: 1.15,
        huongQuay: 180,
        kieuBan: 'quay',
        congLanCad: `T1.SW03.${String(startPort + i).padStart(2, '0')}`,
        moTaGocCad: `Ô quầy thu tiền số ${i + 1} | Dãy quầy mặt tiền Sảnh chính`,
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
        { canh: 'bac', tu: 0.8, den: 10.4 },
        { canh: 'bac', tu: 17.0, den: 20.7 },
        { canh: 'bac', tu: 21.9, den: 25.6 },
        { canh: 'tay', tu: 0.8, den: 3.8 },
        { canh: 'tay', tu: 5.0, den: 8.0 },
        { canh: 'tay', tu: 9.2, den: 12.0 },
      ],
      cuaRaVao: [],
      khoangMoTuongBao: [
        { canh: 'nam', tu: 0, den: 26.4, kieu: 'mo', nhanLoi: 'Khu chờ Xét nghiệm · Giáp P. 32–36' },
        { canh: 'dong', tu: 12.6, den: 19.6, kieu: 'mo', nhanLoi: 'Hành lang Khoa XN →' },
      ],
      cuaNoiBo: [
        { x1: 9.2, y1: 12.6, x2: 11.2, y2: 12.6, huongMo: 'bac', doiCanh: true, cao: 2.0 },
        { x1: 13.6, y1: 12.6, x2: 15.0, y2: 12.6, huongMo: 'bac', cao: 2.0 },
        { x1: 18.6, y1: 12.6, x2: 19.8, y2: 12.6, huongMo: 'bac', cao: 2.0 },
        { x1: 5.2, y1: 17.2, x2: 6.6, y2: 17.2, huongMo: 'bac', cao: 1.75 },
      ],
      noiThat: [
        // Bàn phân tích cánh Tây
        { loai: 'ban-lab', cx: 5.4, cy: 1.55, w: 8.2, d: 1.0 },
        { loai: 'ban-lab', cx: 5.4, cy: 5.75, w: 8.2, d: 1.0 },
        { loai: 'ban-lab', cx: 5.4, cy: 9.85, w: 8.2, d: 1.0 },
        // Dải giữa (X = 11.2..15.0): Tiệt trùng | Kho hóa chất | Thang máy 1 | Ngân hàng máu (khớp ảnh bảng Tầng 2!)
        { loai: 'tu-thuoc', cx: 13.1, cy: 1.6, w: 2.0, d: 0.9 },
        { loai: 'tu-thuoc', cx: 13.1, cy: 4.5, w: 2.0, d: 0.9 },
        { loai: 'thang-may', cx: 13.1, cy: 7.2, w: 2.8, d: 2.1, goc: -90 },
        { loai: 'tu-thuoc', cx: 13.1, cy: 10.6, w: 2.0, d: 0.9 },
        // Cầu thang bộ 1 nằm giữa cánh Tây và cánh Đông (giáp Hành chính XN khớp bảng T2!)
        { loai: 'cau-thang-bo', cx: 15.7, cy: 7.2, w: 1.35, d: 5.4 },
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
        { nhan: 'Tiệt trùng', x: 13.1, y: 3.1, laPhongTrong: true },
        { nhan: 'Kho HC', x: 13.1, y: 5.5, laPhongTrong: true },
        { nhan: 'TM 1', x: 13.1, y: 7.2, laPhongTrong: true },
        { nhan: 'Thang 1', x: 15.7, y: 10.6, laPhongTrong: true },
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
        rw: 24.0,
        rd: 18.4,
        // Biên dạng vát góc 45° Đông-Nam chuẩn 1:1 DWG Tầng 2 (`KHUVIP` trong kien-truc-tang-cad.ts & tang-2.webp)
        daGiacSan: [
          [0, 0],
          [24.0, 0],
          [24.0, 14.4],
          [20.0, 18.4],
          [0, 18.4],
        ],
        tuongNgoaiBoSung: [
          {
            x1: 24.0,
            y1: 14.4,
            x2: 20.0,
            y2: 18.4,
            canh: 'dong',
            loai: 'kinh',
            nhanLoi: 'Mặt kính vát 45°',
          },
        ],
        trucCadPhong: 'Trục 10–13.1 | B–D (Tầng 2 | Khu Khám Bệnh VIP — Cạnh vát 45° & Thông tầng)',
        huongHanhLang:
          'Khớp 1:1 tang-2.webp | Dãy ngang Bắc: P. Lấy mẫu XN, VIP 1–3 | Dãy dọc Đông vát kính 45°: VIP 4 (góc Đông-Bắc mở cửa ra Sảnh), P. Tư vấn, VIP 5–6 | Mặt Nam: lan can kính Thông tầng | Lối mở Tây từ Hành lang · Thang 5',
        loaiSan: 'go-lanh-dao',
        vachNoiBo: [
          // Dãy ngang Bắc (X = 0.2..18.6, Y = 0.2..4.6): P. Lấy mẫu XN (4.0m) | VIP 1 (4.8m) | VIP 2 (4.8m) | VIP 3 (4.8m)
          { x1: 4.2, y1: 0.2, x2: 4.2, y2: 4.6, cao: 1.75, loai: 'vach' },
          { x1: 9.0, y1: 0.2, x2: 9.0, y2: 4.6, cao: 1.75, loai: 'vach' },
          { x1: 13.8, y1: 0.2, x2: 13.8, y2: 4.6, cao: 1.75, loai: 'vach' },
          { x1: 18.6, y1: 0.2, x2: 18.6, y2: 4.75, cao: 1.75, loai: 'vach' },
          // Mặt hành lang Nam của dãy ngang Bắc (khe cửa 1.0m vào P. Lấy mẫu XN & VIP 1–3)
          { x1: 0.2, y1: 4.6, x2: 2.8, y2: 4.6, cao: 1.75, loai: 'vach' },
          { x1: 3.8, y1: 4.6, x2: 7.6, y2: 4.6, cao: 1.75, loai: 'vach' },
          { x1: 8.6, y1: 4.6, x2: 9.4, y2: 4.6, cao: 1.75, loai: 'vach' },
          { x1: 10.4, y1: 4.6, x2: 17.2, y2: 4.6, cao: 1.75, loai: 'vach' },
          { x1: 18.2, y1: 4.6, x2: 18.6, y2: 4.6, cao: 1.75, loai: 'vach' },

          // Dãy dọc cạnh Đông gọn 5.2m (X = 18.6..23.8): VIP 4 (0.2..6.0) | P. Tư vấn (6.0..9.8) | VIP 5 (9.8..14.0) | VIP 6 (14.0..18.2)
          { x1: 18.6, y1: 6.0, x2: 23.8, y2: 6.0, cao: 1.75, loai: 'vach' },
          { x1: 18.6, y1: 9.8, x2: 23.8, y2: 9.8, cao: 1.75, loai: 'vach' },
          { x1: 18.6, y1: 14.0, x2: 23.8, y2: 14.0, cao: 1.75, loai: 'vach' },
          // Mặt hành lang Tây của dãy dọc Đông (khe cửa 1.0m mở trực tiếp ra Sảnh chờ VIP cho VIP 4, P. Tư vấn, VIP 5 & VIP 6)
          { x1: 18.6, y1: 5.75, x2: 18.6, y2: 7.4, cao: 1.75, loai: 'vach' },
          { x1: 18.6, y1: 8.4, x2: 18.6, y2: 11.4, cao: 1.75, loai: 'vach' },
          { x1: 18.6, y1: 12.4, x2: 18.6, y2: 16.5, cao: 1.75, loai: 'vach' },
          { x1: 18.6, y1: 17.5, x2: 18.6, y2: 18.2, cao: 1.75, loai: 'vach' },

          // Quầy Tiếp nhận Khu VIP dọc mép trái sát Thông tầng
          { x1: 3.9, y1: 12.4, x2: 3.9, y2: 17.2, cao: 1.12, loai: 'quay' },
        ],
        cuaSo: [
          { canh: 'bac', tu: 0.6, den: 3.6 },
          { canh: 'bac', tu: 4.8, den: 8.4 },
          { canh: 'bac', tu: 9.6, den: 13.2 },
          { canh: 'bac', tu: 14.4, den: 18.0 },
          { canh: 'bac', tu: 19.2, den: 23.4 },
          { canh: 'dong', tu: 0.8, den: 5.2 },
          { canh: 'dong', tu: 6.6, den: 9.2 },
          { canh: 'dong', tu: 10.4, den: 13.6 },
        ],
        cuaRaVao: [],
        khoangMoTuongBao: [
          // Lối vào Khu VIP mở từ Hành lang chính bên trái, mặt Nam là lan can kính Thông tầng, phần ngoài vát 45° ẩn
          { canh: 'tay', tu: 4.6, den: 18.4, kieu: 'mo', nhanLoi: '← Hành lang · Thang 5' },
          { canh: 'nam', tu: 0, den: 18.6, kieu: 'lan-can', nhanLoi: 'Thông tầng' },
          { canh: 'nam', tu: 20.0, den: 24.0, kieu: 'an' },
          { canh: 'dong', tu: 14.4, den: 18.4, kieu: 'an' },
        ],
        cuaNoiBo: [
          // Cửa dãy ngang Bắc (Lấy mẫu XN & VIP 1–3)
          { x1: 2.8, y1: 4.6, x2: 3.8, y2: 4.6, huongMo: 'bac', cao: 1.65 },
          { x1: 7.6, y1: 4.6, x2: 8.6, y2: 4.6, huongMo: 'bac', cao: 1.65 },
          { x1: 9.4, y1: 4.6, x2: 10.4, y2: 4.6, huongMo: 'bac', cao: 1.65 },
          { x1: 17.2, y1: 4.6, x2: 18.2, y2: 4.6, huongMo: 'bac', cao: 1.65 },
          // Cửa dãy dọc Đông (VIP 4, P. Tư vấn, VIP 5 & VIP 6 — tất cả mở trực tiếp từ Sảnh chờ VIP)
          { x1: 18.6, y1: 4.75, x2: 18.6, y2: 5.75, huongMo: 'dong', cao: 1.65 },
          { x1: 18.6, y1: 7.4, x2: 18.6, y2: 8.4, huongMo: 'dong', cao: 1.65 },
          { x1: 18.6, y1: 11.4, x2: 18.6, y2: 12.4, huongMo: 'dong', cao: 1.65 },
          { x1: 18.6, y1: 16.5, x2: 18.6, y2: 17.5, huongMo: 'dong', cao: 1.65 },
        ],
        noiThat: [
          // Bàn lấy mẫu XN & Giường khám VIP 1–3 (dãy ngang Bắc)
          { loai: 'ban-lab', cx: 2.2, cy: 1.5, w: 2.3, d: 0.95 },
          { loai: 'giuong-benh', cx: 7.8, cy: 1.15, w: 1.55, d: 0.78 },
          { loai: 'giuong-benh', cx: 12.6, cy: 1.15, w: 1.55, d: 0.78 },
          { loai: 'giuong-benh', cx: 17.4, cy: 1.15, w: 1.55, d: 0.78 },
          // Dãy dọc Đông: Giường VIP 4 | Bàn P. Tư vấn | Giường VIP 5 | Giường VIP 6 (song song mặt kính vát 45°)
          { loai: 'giuong-benh', cx: 21.85, cy: 1.15, w: 1.6, d: 0.78 },
          { loai: 'ban-hop', cx: 21.5, cy: 7.85, w: 2.1, d: 1.1 },
          { loai: 'giuong-benh', cx: 22.35, cy: 12.85, w: 1.55, d: 0.78 },
          { loai: 'giuong-benh', cx: 21.55, cy: 15.65, w: 1.48, d: 0.76, goc: -45 },
          // Sảnh chờ Khám VIP trung tâm
          { loai: 'sofa', cx: 8.4, cy: 15.6, w: 3.8, d: 1.08 },
          { loai: 'sofa', cx: 13.7, cy: 15.6, w: 3.8, d: 1.08 },
          { loai: 'ban-hop', cx: 11.05, cy: 12.2, w: 3.2, d: 1.45 },
          { loai: 'cay-xanh', cx: 5.0, cy: 17.1, w: 0.95, d: 0.95 },
          { loai: 'cay-xanh', cx: 17.2, cy: 17.1, w: 0.95, d: 0.95 },
        ],
        nhanKhu: [],
        nhanBuongSan: [
          // Dãy ngang Bắc: P. Lấy mẫu XN | VIP 1 | VIP 2 | VIP 3
          { nhan: 'Lấy mẫu XN', x: 2.2, y: 3.4, laPhongTrong: true },
          { nhan: 'Phòng VIP 1', x: 6.4, y: 3.85 },
          { nhan: 'Phòng VIP 2', x: 11.5, y: 3.85 },
          { nhan: 'Phòng VIP 3', x: 16.0, y: 3.85 },
          // Dãy dọc Đông: VIP 4 | P. Tư vấn | VIP 5 | VIP 6
          { nhan: 'Phòng VIP 4', x: 21.3, y: 5.35 },
          { nhan: 'P. Tư vấn', x: 22.1, y: 6.75, laPhongTrong: true },
          { nhan: 'Phòng VIP 5', x: 20.4, y: 13.3 },
          { nhan: 'Phòng VIP 6', x: 19.8, y: 16.95 },
          // Phụ trợ & sảnh
          { nhan: 'Quầy Tiếp nhận', x: 2.0, y: 14.8 },
          { nhan: 'Khu chờ Khám VIP', x: 11.05, y: 9.1 },
        ],
        viTriMay: [
          // Dãy ngang Bắc: VIP 1 → VIP 2 → VIP 3
          { khopTen: ['vip 1'], nhanHienThi: 'Phòng VIP 1', x: 5.65, y: 2.15, w: 1.5, d: 0.88, huongQuay: 0, kieuBan: 'lanh-dao', congLanCad: 'T2.SW03.01', moTaGocCad: 'Phòng VIP 1 | Dãy ngang Bắc Khu Khám VIP (kế P. Lấy mẫu XN)' },
          { khopTen: ['vip 2'], nhanHienThi: 'Phòng VIP 2', x: 10.45, y: 2.15, w: 1.5, d: 0.88, huongQuay: 0, kieuBan: 'lanh-dao', congLanCad: 'T2.SW03.02', moTaGocCad: 'Phòng VIP 2 | Dãy ngang Bắc Khu Khám VIP' },
          { khopTen: ['vip 3'], nhanHienThi: 'Phòng VIP 3', x: 15.25, y: 2.15, w: 1.5, d: 0.88, huongQuay: 0, kieuBan: 'lanh-dao', congLanCad: 'T2.SW03.04', moTaGocCad: 'Phòng VIP 3 | Cuối dãy ngang Bắc Khu Khám VIP' },
          // Dãy dọc Đông vát 45°: VIP 4 (góc Đông-Bắc) → P. Tư vấn → VIP 5 → VIP 6
          { khopTen: ['vip 4'], nhanHienThi: 'Phòng VIP 4', x: 21.15, y: 3.45, w: 1.5, d: 0.88, huongQuay: -90, kieuBan: 'lanh-dao', congLanCad: 'T2.SW03.05', moTaGocCad: 'Phòng VIP 4 | Đầu dãy dọc Đông góc Đông-Bắc Khu VIP (cửa mở ra Sảnh)' },
          { khopTen: ['vip 5'], nhanHienThi: 'Phòng VIP 5', x: 20.4, y: 11.15, w: 1.5, d: 0.86, huongQuay: -90, kieuBan: 'lanh-dao', congLanCad: 'T2.SW03.09', moTaGocCad: 'Phòng VIP 5 | Dãy dọc Đông Khu VIP (dưới P. Tư vấn)' },
          { khopTen: ['vip 6'], nhanHienThi: 'Phòng VIP 6', x: 19.7, y: 15.15, w: 1.42, d: 0.84, huongQuay: -90, kieuBan: 'lanh-dao', congLanCad: 'T2.SW03.10', moTaGocCad: 'Phòng VIP 6 | Góc Nam cạnh vát 45° Khu VIP' },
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
        cuaRaVao: [],
        khoangMoTuongBao: [
          { canh: 'nam', kieu: 'mo', nhanLoi: 'Sảnh chờ Khu Khám 2' },
          { canh: 'tay', kieu: 'mo', nhanLoi: '← Hành lang Khu Khám 2' },
          { canh: 'dong', kieu: 'mo', nhanLoi: 'Lối Thang 5 →' },
        ],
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
        // Cửa sổ mặt tiền phía Nam chia đúng từng phòng khám (P. 12, 11, 10, 9 — không cắt qua vách ngăn)
        { canh: 'nam', tu: 0.8, den: 5.0 },
        { canh: 'nam', tu: 6.6, den: 11.6 },
        { canh: 'nam', tu: 13.2, den: 18.2 },
        { canh: 'nam', tu: 19.8, den: 23.6 },
      ],
      cuaRaVao: [],
      khoangMoTuongBao: [
        // 2 hành lang thông thoáng hai đầu Đông (Khu VIP / Thang 5) và Tây (Thông tầng / Thang 4 / KK3)
        { canh: 'dong', tu: 4.6, den: 7.2, kieu: 'mo', nhanLoi: 'Khu VIP →' },
        { canh: 'dong', tu: 11.6, den: 14.2, kieu: 'mo', nhanLoi: 'Thang 5 →' },
        { canh: 'tay', tu: 4.6, den: 7.2, kieu: 'mo', nhanLoi: '← Thông tầng' },
        { canh: 'tay', tu: 11.6, den: 14.2, kieu: 'mo', nhanLoi: '← Thang 4 · KK3' },
      ],
      cuaNoiBo: [
        // Dãy 3 Bắc (P. 18, 17, 16, Niệu đồ)
        { x1: 2.2, y1: 4.6, x2: 3.2, y2: 4.6, huongMo: 'bac', doiCanh: true, cao: 1.55 },
        { x1: 7.8, y1: 4.6, x2: 8.8, y2: 4.6, huongMo: 'bac', doiCanh: true, cao: 1.55 },
        { x1: 13.4, y1: 4.6, x2: 14.4, y2: 4.6, huongMo: 'bac', doiCanh: true, cao: 1.55 },
        { x1: 19.8, y1: 4.6, x2: 20.8, y2: 4.6, huongMo: 'bac', cao: 1.55 },
        // Dãy 2 Giữa (P. 12A, 14, 15, P. Sinh hiệu T2)
        { x1: 2.4, y1: 11.6, x2: 3.4, y2: 11.6, huongMo: 'bac', doiCanh: true, cao: 1.55 },
        { x1: 8.4, y1: 11.6, x2: 9.4, y2: 11.6, huongMo: 'bac', doiCanh: true, cao: 1.55 },
        { x1: 14.6, y1: 11.6, x2: 15.6, y2: 11.6, huongMo: 'bac', doiCanh: true, cao: 1.55 },
        { x1: 20.6, y1: 11.6, x2: 21.6, y2: 11.6, huongMo: 'bac', cao: 1.55 },
        // Dãy 1 Nam (P. 12, 11, 10, 9)
        { x1: 2.2, y1: 14.2, x2: 3.2, y2: 14.2, huongMo: 'nam', doiCanh: true, cao: 1.55 },
        { x1: 8.4, y1: 14.2, x2: 9.4, y2: 14.2, huongMo: 'nam', doiCanh: true, cao: 1.55 },
        { x1: 15.0, y1: 14.2, x2: 16.0, y2: 14.2, huongMo: 'nam', doiCanh: true, cao: 1.55 },
        { x1: 20.8, y1: 14.2, x2: 21.8, y2: 14.2, huongMo: 'nam', doiCanh: true, cao: 1.55 },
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
        // Dãy 3 (Bắc giáp sau Nha khoa, cửa mở Nam, Phải → Trái): Phòng Niệu đồ, Phòng 16 (1 máy), Phòng 17 (1 máy), [Phòng 18 trống]
        {
          khopTen: ['niệu đồ 1', 'niệu dòng đồ', 'niệu đồ'],
          nhanHienThi: 'Phòng Niệu đồ',
          x: 21.9,
          y: 2.15,
          w: 1.45,
          d: 0.88,
          huongQuay: 0,
          kieuBan: 'ban-may',
          congLanCad: 'T2.SW02.32',
          moTaGocCad: 'Phòng Niệu đồ | Đầu dãy trên cạnh lối Khu VIP (cùng phòng Loa gọi P.ĐD)',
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
        // Cửa sổ mặt ngoài cánh Tây & mặt tiền phía Nam chia đúng từng phòng khám (không cắt ngang vách ngăn)
        { canh: 'tay', tu: 3.5, den: 6.7 },
        { canh: 'tay', tu: 7.7, den: 10.9 },
        { canh: 'tay', tu: 14.8, den: 17.6 },
        { canh: 'tay', tu: 21.2, den: 24.8 },
        { canh: 'nam', tu: 0.8, den: 5.0 },
        { canh: 'nam', tu: 6.4, den: 9.2 },
        { canh: 'nam', tu: 10.4, den: 13.2 },
        { canh: 'nam', tu: 14.4, den: 17.2 },
        { canh: 'nam', tu: 18.4, den: 21.2 },
        { canh: 'nam', tu: 22.6, den: 26.8 },
      ],
      cuaRaVao: [],
      khoangMoTuongBao: [
        // Mặt Bắc mở hoàn toàn sang Khu chờ Khoa Xét nghiệm; 3 đầu hành lang Đông mở sang Thông tầng & Sảnh Thang 4
        { canh: 'bac', tu: 0, den: 27.6, kieu: 'mo', nhanLoi: '↑ Khu chờ Khoa Xét nghiệm' },
        { canh: 'dong', tu: 0, den: 3.0, kieu: 'mo', nhanLoi: 'Hành lang XN →' },
        { canh: 'dong', tu: 11.4, den: 14.2, kieu: 'mo', nhanLoi: 'Thông tầng →' },
        { canh: 'dong', tu: 18.2, den: 20.6, kieu: 'mo', nhanLoi: 'Thang 4 →' },
      ],
      cuaNoiBo: [
        // Dãy 4 (P. 36 → 32, cửa 2 cánh mở vào Nam khớp ảnh cận cảnh)
        { x1: 4.1, y1: 3.0, x2: 5.1, y2: 3.0, huongMo: 'nam', doiCanh: true, cao: 1.55 },
        { x1: 9.5, y1: 3.0, x2: 10.5, y2: 3.0, huongMo: 'nam', doiCanh: true, cao: 1.55 },
        { x1: 14.9, y1: 3.0, x2: 15.9, y2: 3.0, huongMo: 'nam', doiCanh: true, cao: 1.55 },
        { x1: 20.3, y1: 3.0, x2: 21.3, y2: 3.0, huongMo: 'nam', doiCanh: true, cao: 1.55 },
        { x1: 25.7, y1: 3.0, x2: 26.7, y2: 3.0, huongMo: 'nam', doiCanh: true, cao: 1.55 },
        // Dãy 3 (P. 31 → 27, cửa 2 cánh mở vào Bắc)
        { x1: 4.1, y1: 11.4, x2: 5.1, y2: 11.4, huongMo: 'bac', doiCanh: true, cao: 1.55 },
        { x1: 9.5, y1: 11.4, x2: 10.5, y2: 11.4, huongMo: 'bac', doiCanh: true, cao: 1.55 },
        { x1: 14.9, y1: 11.4, x2: 15.9, y2: 11.4, huongMo: 'bac', doiCanh: true, cao: 1.55 },
        { x1: 20.3, y1: 11.4, x2: 21.3, y2: 11.4, huongMo: 'bac', doiCanh: true, cao: 1.55 },
        { x1: 25.7, y1: 11.4, x2: 26.7, y2: 11.4, huongMo: 'bac', doiCanh: true, cao: 1.55 },
        // Dãy 2 (Vệ sinh, Kho, P. 24, 25, 26)
        { x1: 4.0, y1: 18.2, x2: 5.0, y2: 18.2, huongMo: 'bac', cao: 1.55 },
        { x1: 11.0, y1: 18.2, x2: 12.0, y2: 18.2, huongMo: 'bac', cao: 1.55 },
        { x1: 14.2, y1: 18.2, x2: 15.2, y2: 18.2, huongMo: 'bac', doiCanh: true, cao: 1.55 },
        { x1: 18.2, y1: 18.2, x2: 19.2, y2: 18.2, huongMo: 'bac', doiCanh: true, cao: 1.55 },
        { x1: 22.4, y1: 18.2, x2: 23.4, y2: 18.2, huongMo: 'bac', doiCanh: true, cao: 1.55 },
        // Dãy 1 (P. 23 → 19 & P. Sinh hiệu)
        { x1: 0.8, y1: 20.6, x2: 1.8, y2: 20.6, huongMo: 'nam', doiCanh: true, cao: 1.55 },
        { x1: 6.4, y1: 20.6, x2: 7.4, y2: 20.6, huongMo: 'nam', doiCanh: true, cao: 1.55 },
        { x1: 10.4, y1: 20.6, x2: 11.4, y2: 20.6, huongMo: 'nam', doiCanh: true, cao: 1.55 },
        { x1: 14.4, y1: 20.6, x2: 15.4, y2: 20.6, huongMo: 'nam', doiCanh: true, cao: 1.55 },
        { x1: 18.4, y1: 20.6, x2: 19.4, y2: 20.6, huongMo: 'nam', doiCanh: true, cao: 1.55 },
        { x1: 22.4, y1: 20.6, x2: 23.4, y2: 20.6, huongMo: 'nam', cao: 1.55 },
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
      cuaSo: [
        { canh: 'bac', tu: 0.6, den: 2.6 },
        { canh: 'bac', tu: 8.6, den: 18.2 },
        { canh: 'bac', tu: 19.6, den: 23.6 },
      ],
      cuaRaVao: [],
      khoangMoTuongBao: [
        { canh: 'dong', tu: 6.0, den: 9.4, kieu: 'mo', nhanLoi: 'Hành lang chính →' },
        // Mép Tây hành lang Trung tâm Nha khoa mở lan can kính nhìn trực tiếp xuống ô Thông tầng Tầng 2!
        { canh: 'tay', tu: 6.0, den: 9.4, kieu: 'lan-can', nhanLoi: 'Thông tầng' },
      ],
      cuaNoiBo: [
        { x1: 5.8, y1: 6.0, x2: 7.0, y2: 6.0, huongMo: 'bac', cao: 1.85 },
        { x1: 1.5, y1: 9.4, x2: 2.5, y2: 9.4, huongMo: 'nam', cao: 1.65 },
        { x1: 5.2, y1: 9.4, x2: 6.2, y2: 9.4, huongMo: 'nam', cao: 1.65 },
        { x1: 9.2, y1: 9.4, x2: 10.2, y2: 9.4, huongMo: 'nam', doiCanh: true, cao: 1.65 },
        { x1: 13.4, y1: 9.4, x2: 14.4, y2: 9.4, huongMo: 'nam', doiCanh: true, cao: 1.65 },
        { x1: 17.6, y1: 9.4, x2: 18.6, y2: 9.4, huongMo: 'nam', doiCanh: true, cao: 1.65 },
        { x1: 21.6, y1: 9.4, x2: 22.6, y2: 9.4, huongMo: 'nam', cao: 1.65 },
      ],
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
        { nhan: 'P. Tư vấn (CSKH)', x: 22.2, y: 14.9, laPhongTrong: true },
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
        cuaRaVao: [{ canh: 'bac', viTri: 2.2, rong: 1.8, nhan: '↑ Hành lang Khu Hành chính' }],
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
        khoangMoTuongBao: [
          { canh: 'bac', kieu: 'mo', nhanLoi: '↑ Sảnh chính · Khu chờ' },
          { canh: 'nam', kieu: 'mo', nhanLoi: '↓ Lối vào chính' },
          { canh: 'tay', kieu: 'mo', nhanLoi: '← Quầy Hướng dẫn' },
          { canh: 'dong', kieu: 'mo', nhanLoi: 'Kiosk Bốc số →' },
        ],
        noiThat: [
          { loai: 'cot-ket-cau', cx: 1.4, cy: 5.4, w: 0.65, d: 0.65 },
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
        rd: 11.4,
        // Biên dạng vát chéo 45° mặt tiền Đông-Nam Sảnh chính khớp 1:1 DA_GIAC_KHOI_DE & tang-1.webp!
        daGiacSan: [
          [0, 0],
          [14, 0],
          [14, 4.2],
          [6.8, 11.4],
          [0, 11.4],
        ],
        tuongNgoaiBoSung: [
          {
            x1: 14,
            y1: 4.2,
            x2: 6.8,
            y2: 11.4,
            canh: 'nam',
            loai: 'kinh',
            nhanLoi: 'Lối vào chính Bệnh viện',
          },
        ],
        trucCadPhong: 'Trục 12–13 | C–B (Tầng 1 | Mặt dựng kính vát 45° Lối vào chính | Kiosk Bốc số)',
        huongHanhLang: 'Khớp 1:1 tang-1.webp | Đặt ngay sau mặt dựng kính vát 45° Lối vào chính Tầng 1 | Bước vào cửa bốc số thứ tự rồi tới Quầy Tiếp nhận',
        loaiSan: 'gach-y-te',
        vachNoiBo: [],
        cuaSo: [],
        cuaRaVao: [],
        khoangMoTuongBao: [
          { canh: 'bac', kieu: 'mo', nhanLoi: '↑ Khu chờ · Quầy Tiếp nhận' },
          { canh: 'tay', kieu: 'mo', nhanLoi: '← Quầy Hướng dẫn · Sảnh chính' },
          { canh: 'dong', tu: 0, den: 4.2, kieu: 'mo' },
          { canh: 'dong', tu: 4.2, den: 11.4, kieu: 'an' },
          { canh: 'nam', tu: 0, den: 6.8, kieu: 'mo' },
          { canh: 'nam', tu: 6.8, den: 14, kieu: 'an' },
        ],
        noiThat: [
          { loai: 'cot-ket-cau', cx: 1.8, cy: 1.8, w: 0.65, d: 0.65 },
          { loai: 'cay-xanh', cx: 12.2, cy: 1.6, w: 1.0, d: 1.0 },
          { loai: 'cay-xanh', cx: 2.0, cy: 9.6, w: 1.0, d: 1.0 },
          { loai: 'ghe-cho', cx: 7.0, cy: 2.0, w: 5.4, d: 0.95 },
        ],
        nhanKhu: [
          { nhan: 'LỐI VÀO CHÍNH | KIOSK BỐC SỐ', x: 7.0, y: 7.4 },
        ],
        viTriMay: [
          { khopTen: ['bốc số', 'kiosk'], x: 7.0, y: 5.2, w: 2.0, d: 1.2, huongQuay: 135, kieuBan: 'rack', congLanCad: 'T1.SW03.09', moTaGocCad: 'Trụ Kiosk bốc số thứ tự tự động | Quay thẳng 45° đón mặt dựng kính Lối vào chính Tầng 1' },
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
        { canh: 'dong', viTri: 4.4, rong: 1.45, nhan: 'Hành lang · Quầy Tiếp →' },
        { canh: 'dong', viTri: 11.45, rong: 1.15 },
      ],
      cuaNoiBo: [
        { x1: 6.9, y1: 4.0, x2: 8.2, y2: 4.0, huongMo: 'bac', cao: 2.15 },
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
        cuaRaVao: [],
        khoangMoTuongBao: [
          { canh: 'nam', kieu: 'mo', nhanLoi: 'Hành lang giao dịch · Đối diện CĐHA' },
          { canh: 'tay', kieu: 'mo', nhanLoi: '← Sân vườn' },
          { canh: 'dong', kieu: 'mo', nhanLoi: 'Nhà thuốc BV →' },
        ],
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
        cuaRaVao: [],
        khoangMoTuongBao: [
          { canh: 'nam', kieu: 'mo', nhanLoi: 'Hành lang chờ thanh toán Tầng 2' },
          { canh: 'tay', kieu: 'mo', nhanLoi: '← Sảnh Thang 4 · Khu Khám 3' },
          { canh: 'dong', kieu: 'mo', nhanLoi: 'Khu Khám 2 →' },
        ],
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
      cuaRaVao: [{ canh: 'nam', viTri: 13.8, rong: 1.6, nhan: '↓ Hành lang Khu Hành chính' }],
      cuaNoiBo: [
        { x1: 15.8, y1: 2.2, x2: 15.8, y2: 4.0, huongMo: 'dong', cao: 2.1 },
      ],
      noiThat: [
        { loai: 'cay-xanh', cx: 1.05, cy: 1.05, w: 0.85, d: 0.85 },
        { loai: 'tu-ho-so', cx: 14.9, cy: 7.8, w: 0.85, d: 4.0 },
        { loai: 'tu-ho-so', cx: 19.6, cy: 1.0, w: 5.4, d: 0.9 },
        { loai: 'tu-ho-so', cx: 22.1, cy: 7.0, w: 0.95, d: 5.2 },
        { loai: 'ban-hop', cx: 19.5, cy: 9.8, w: 2.8, d: 1.2 },
      ],
      nhanKhu: [],
      nhanBuongSan: [
        { nhan: 'Phòng Tài chính Kế toán', x: 7.2, y: 6.3, laPhongTrong: true },
        { nhan: 'Phòng Thủ quỹ', x: 19.5, y: 11.6 },
      ],
      viTriMay: [
        // Phòng Kế toán bên trái (7 máy xếp dọc theo 3 mặt tường Bắc – Tây – Nam, chừa lối đi rộng giữa phòng thông sang Phòng Thủ quỹ)
        // Dãy tường Bắc (sát vách PQTTB, hướng xuống lối đi giữa): Trưởng phòng, Hành chính 1, Hành chính 2
        { khopTen: ['trưởng phòng'], x: 3.4, y: 2.8, w: 2.05, d: 1.1, huongQuay: 180, kieuBan: 'lanh-dao', congLanCad: 'T2.SW03.16', moTaGocCad: 'Dãy Bắc góc Tây | Bàn Trưởng phòng Tài chính - Kế toán' },
        { khopTen: ['hành chính 1'], x: 7.5, y: 2.8, w: 1.85, d: 1.0, huongQuay: 180, kieuBan: 'ban-may', congLanCad: 'T2.SW03.17', moTaGocCad: 'Dãy Bắc ở giữa | Kế toán viên 1' },
        { khopTen: ['hành chính 2'], x: 11.6, y: 2.8, w: 1.85, d: 1.0, huongQuay: 180, kieuBan: 'ban-may', congLanCad: 'T2.SW03.18', moTaGocCad: 'Dãy Bắc bên phải | Kế toán viên 2' },
        // Dãy tường Tây (áp tường trái hướng ra lối đi giữa): Hành chính 5
        { khopTen: ['hành chính 5'], x: 2.6, y: 6.3, w: 1.9, d: 1.0, huongQuay: 90, kieuBan: 'ban-may', congLanCad: 'T2.SW03.15', moTaGocCad: 'Áp tường Tây | Kế toán viên 5' },
        // Dãy tường Nam (sát hành lang chính, hướng lên lối đi giữa): Phó phòng, Hành chính 3, Hành chính 4
        { khopTen: ['phó phòng'], x: 3.4, y: 9.8, w: 2.05, d: 1.1, huongQuay: 0, kieuBan: 'lanh-dao', congLanCad: 'T2.SW03.11', moTaGocCad: 'Dãy Nam góc Tây | Bàn Phó phòng Tài chính - Kế toán' },
        { khopTen: ['hành chính 3'], x: 7.3, y: 9.8, w: 1.85, d: 1.0, huongQuay: 0, kieuBan: 'ban-may', congLanCad: 'T2.SW03.12', moTaGocCad: 'Dãy Nam ở giữa | Kế toán viên 3' },
        { khopTen: ['hành chính 4'], x: 10.9, y: 9.8, w: 1.85, d: 1.0, huongQuay: 0, kieuBan: 'ban-may', congLanCad: 'T2.SW03.13', moTaGocCad: 'Dãy Nam bên phải | Kế toán viên 4' },
        // Phòng Thủ quỹ bên phải (1 máy)
        { khopTen: ['hành chính 6', 'thủ quỹ'], x: 19.2, y: 5.6, w: 2.0, d: 1.05, huongQuay: 0, kieuBan: 'ban-may', congLanCad: 'T2.SW03.23', moTaGocCad: 'Phòng Thủ quỹ | Bàn quản lý quỹ (liên thông từ P. Kế toán)' },
      ],
    };
  }

  // ================= TẦNG 2 — BAN GIÁM ĐỐC (KHỚP 1:1 BẢN VẼ TẦNG 2: 2 DÃY ĐỐI DIỆN QUA HÀNH LANG KHU HÀNH CHÍNH — 4 MÁY) =================
  if (maKhoaPhong === 'PBGD') {
    return {
      rw: 21.6,
      rd: 18.0,
      // Biên dạng sàn giật cấp khớp 1:1 góc Đông Hành lang Khu Hành chính Tầng 2 (Dãy Bắc: P. Phó GĐ 2 & 3 | Hành lang giữa | Dãy Nam: P. Giám đốc & P. Phó GĐ 1)
      daGiacSan: [
        [9.6, 0],
        [21.6, 0],
        [21.6, 10.6],
        [15.6, 10.6],
        [15.6, 18.0],
        [0, 18.0],
        [0, 7.4],
        [9.6, 7.4],
      ],
      tuongNgoaiBoSung: [
        { x1: 9.6, y1: 0, x2: 9.6, y2: 7.4, canh: 'tay' },
        { x1: 0, y1: 7.4, x2: 9.6, y2: 7.4, canh: 'bac', nhanLoi: '↑ P. Thủ quỹ | Kho HSBA' },
        { x1: 15.6, y1: 10.6, x2: 15.6, y2: 18.0, canh: 'dong', nhanLoi: 'Sảnh Thang máy 9 →' },
      ],
      trucCadPhong: 'Trục 13–16 | D–F (Tầng 2 | Ban Giám đốc — 2 dãy đối diện Hành lang Khu Hành chính)',
      huongHanhLang:
        'Khớp 1:1 bản vẽ Tầng 2 | Hành lang Khu Hành chính chạy ngang ở giữa nối ra Lô gia phía Đông | Dãy Bắc: Phòng Phó GĐ 2 & Phòng Phó GĐ 3 (WC đối xứng) | Dãy Nam đối diện: Phòng Giám đốc & Phòng Phó GĐ 1',
      loaiSan: 'go-lanh-dao',
      vachNoiBo: [
        // Dãy Bắc (Y = 0..7.4): vách giữa P. Phó GĐ 2 (9.6..15.6) & P. Phó GĐ 3 (15.6..21.6)
        { x1: 15.6, y1: 0.2, x2: 15.6, y2: 7.4, cao: 2.35, loai: 'vach' },
        // Cụm 2 WC khép kín đối xứng góc hành lang của P. Phó GĐ 2 (13.8..15.6) & P. Phó GĐ 3 (15.6..17.4)
        { x1: 13.8, y1: 5.4, x2: 17.4, y2: 5.4, cao: 2.2, loai: 'vach' },
        { x1: 13.8, y1: 5.4, x2: 13.8, y2: 7.4, cao: 2.2, loai: 'vach' },
        { x1: 17.4, y1: 5.4, x2: 17.4, y2: 7.4, cao: 2.2, loai: 'vach' },
        // Tường mặt hành lang Dãy Bắc (Y = 7.4, chừa cửa 1.4m mở vào 2 phòng Phó GĐ)
        { x1: 9.6, y1: 7.4, x2: 10.8, y2: 7.4, cao: 2.35, loai: 'vach' },
        { x1: 12.2, y1: 7.4, x2: 19.0, y2: 7.4, cao: 2.35, loai: 'vach' },
        { x1: 20.4, y1: 7.4, x2: 21.6, y2: 7.4, cao: 2.35, loai: 'vach' },

        // Dãy Nam (Y = 10.6..18.0): vách giữa P. Giám đốc (0..9.6) & P. Phó GĐ 1 (9.6..15.6)
        { x1: 9.6, y1: 10.6, x2: 9.6, y2: 17.8, cao: 2.35, loai: 'vach' },
        // WC riêng góc Đông-Bắc Phòng Giám đốc (7.8..9.6 × 10.6..12.6)
        { x1: 7.8, y1: 12.6, x2: 9.6, y2: 12.6, cao: 2.2, loai: 'vach' },
        { x1: 7.8, y1: 10.6, x2: 7.8, y2: 12.6, cao: 2.2, loai: 'vach' },
        // Tường mặt hành lang Dãy Nam (Y = 10.6, chừa cửa 2 cánh P. Giám đốc 5.4..7.0 & cửa P. Phó GĐ 1 tại 10.6..12.0)
        { x1: 0.2, y1: 10.6, x2: 5.4, y2: 10.6, cao: 2.35, loai: 'vach' },
        { x1: 7.0, y1: 10.6, x2: 10.6, y2: 10.6, cao: 2.35, loai: 'vach' },
        { x1: 12.0, y1: 10.6, x2: 15.6, y2: 10.6, cao: 2.35, loai: 'vach' },
      ],
      cuaSo: [
        // Cửa sổ mặt Bắc (P. Phó GĐ 2 & 3)
        { canh: 'bac', tu: 10.6, den: 14.6 },
        { canh: 'bac', tu: 16.6, den: 20.6 },
        // Cửa sổ mặt Nam (P. Giám đốc & P. Phó GĐ 1)
        { canh: 'nam', tu: 1.4, den: 8.2 },
        { canh: 'nam', tu: 10.6, den: 14.6 },
      ],
      cuaRaVao: [],
      khoangMoTuongBao: [
        // Ẩn tường hộp ở 2 góc giật cấp ngoài biên sàn
        { canh: 'bac', tu: 0, den: 9.6, kieu: 'an' },
        { canh: 'tay', tu: 0, den: 7.4, kieu: 'an' },
        { canh: 'dong', tu: 10.6, den: 18.0, kieu: 'an' },
        { canh: 'nam', tu: 15.6, den: 21.6, kieu: 'an' },
        // Hai đầu Hành lang Khu Hành chính thông thoáng thực tế
        { canh: 'tay', tu: 7.4, den: 10.6, kieu: 'mo', nhanLoi: '← Hành lang Khu Hành chính' },
        { canh: 'dong', tu: 7.4, den: 10.6, kieu: 'mo', nhanLoi: 'Lô gia →' },
      ],
      cuaNoiBo: [
        // Dãy Bắc mở vào trong về phía Bắc
        { x1: 10.8, y1: 7.4, x2: 12.2, y2: 7.4, huongMo: 'bac', cao: 2.05 },
        { x1: 19.0, y1: 7.4, x2: 20.4, y2: 7.4, huongMo: 'bac', cao: 2.05 },
        // Dãy Nam mở vào trong về phía Nam
        { x1: 5.4, y1: 10.6, x2: 7.0, y2: 10.6, huongMo: 'nam', doiCanh: true, cao: 2.1 },
        { x1: 10.6, y1: 10.6, x2: 12.0, y2: 10.6, huongMo: 'nam', cao: 2.05 },
      ],
      noiThat: [
        // Phòng Giám đốc (Dãy Nam trái): bàn họp giao ban bên trái, tủ hồ sơ áp vách hành lang, cây xanh góc cửa sổ
        { loai: 'ban-hop', cx: 2.6, cy: 14.4, w: 3.4, d: 1.75 },
        { loai: 'tu-ho-so', cx: 2.6, cy: 11.3, w: 3.0, d: 0.72 },
        { loai: 'cay-xanh', cx: 0.9, cy: 17.0, w: 0.8, d: 0.8 },
        // Phòng Phó GĐ 1 (Dãy Nam phải): sofa tiếp khách sát vách hành lang bên phải cửa, tủ hồ sơ áp tường Đông
        { loai: 'sofa', cx: 13.7, cy: 11.55, w: 2.2, d: 0.9 },
        { loai: 'tu-ho-so', cx: 14.9, cy: 13.8, w: 0.72, d: 2.3 },
        // Phòng Phó GĐ 2 (Dãy Bắc trái): tủ hồ sơ áp tường Tây, sofa tiếp khách phía dưới bàn
        { loai: 'tu-ho-so', cx: 10.25, cy: 3.1, w: 0.72, d: 2.3 },
        { loai: 'sofa', cx: 11.75, cy: 5.1, w: 2.05, d: 0.85 },
        // Phòng Phó GĐ 3 (Dãy Bắc phải): đối xứng gương qua vách ngăn
        { loai: 'tu-ho-so', cx: 20.95, cy: 3.1, w: 0.72, d: 2.3 },
        { loai: 'sofa', cx: 19.45, cy: 5.1, w: 2.05, d: 0.85 },
      ],
      nhanKhu: [],
      nhanBuongSan: [
        { nhan: 'Hành lang Khu Hành chính', x: 10.6, y: 9.0 },
        { nhan: 'WC', x: 14.7, y: 6.4, laPhongTrong: true },
        { nhan: 'WC', x: 16.5, y: 6.4, laPhongTrong: true },
        { nhan: 'WC', x: 8.7, y: 11.6, laPhongTrong: true },
        { nhan: 'Phòng Giám đốc', x: 3.2, y: 17.25 },
        { nhan: 'Phòng Phó GĐ 1', x: 12.6, y: 17.3 },
        { nhan: 'Phòng Phó GĐ 2', x: 12.6, y: 0.8 },
        { nhan: 'Phòng Phó GĐ 3', x: 18.6, y: 0.8 },
      ],
      viTriMay: [
        // Dãy Nam (quay mặt về Bắc hướng ra Hành lang Khu Hành chính)
        { khopTen: ['giám đốc'], x: 6.8, y: 14.85, w: 2.35, d: 1.25, huongQuay: 0, kieuBan: 'lanh-dao', congLanCad: 'T2.SW03.06', moTaGocCad: 'Dãy Nam bên trái | Phòng Giám đốc (bàn điều hành hướng Bắc)' },
        { khopTen: ['phó giám đốc 1'], x: 12.4, y: 14.85, w: 2.05, d: 1.12, huongQuay: 0, kieuBan: 'lanh-dao', congLanCad: 'T2.SW03.07', moTaGocCad: 'Dãy Nam bên phải (kề P. Giám đốc) | Phòng Phó Giám đốc 1' },
        // Dãy Bắc đối diện qua hành lang (quay mặt về Nam hướng ra Hành lang Khu Hành chính)
        { khopTen: ['phó giám đốc 2'], x: 13.1, y: 2.65, w: 2.05, d: 1.12, huongQuay: 180, kieuBan: 'lanh-dao', congLanCad: 'T2.SW03.26', moTaGocCad: 'Dãy Bắc đối diện P. Phó GĐ 1 | Phòng Phó Giám đốc 2' },
        { khopTen: ['phó giám đốc 3'], x: 18.1, y: 2.65, w: 2.05, d: 1.12, huongQuay: 180, kieuBan: 'lanh-dao', congLanCad: 'T2.SW03.27', moTaGocCad: 'Dãy Bắc góc Đông (cạnh Cầu thang bộ 3) | Phòng Phó Giám đốc 3' },
      ],
    };
  }

  // ================= TẦNG 2 — CÁC PHÒNG HÀNH CHÍNH & KHO =================
  if (maKhoaPhong === 'PQTTB') {
    if (p.includes('kho')) {
      return {
        rw: 14.4,
        rd: 10.6,
        trucCadPhong: 'Trục 1–2 | G–F (Tầng 2 | Kho Vật tư y tế)',
        huongHanhLang:
          'Khớp bảng sơ đồ Tầng 2 | Kho Vật tư y tế nằm tách riêng phía Tây-Bắc trên Phòng Huấn luyện | 1 máy kiểm kê Kho VTYT',
        loaiSan: 'gach-y-te',
        vachNoiBo: [],
        cuaSo: [{ canh: 'bac', tu: 2.2, den: 12.2 }],
        cuaRaVao: [{ canh: 'nam', viTri: 7.2, rong: 1.8, nhan: '↓ Hành lang phụ Tầng 2' }],
        noiThat: [
          { loai: 'tu-thuoc', cx: 7.2, cy: 1.1, w: 9.2, d: 1.0 },
          { loai: 'tu-thuoc', cx: 1.1, cy: 5.4, w: 1.0, d: 6.4 },
          { loai: 'tu-thuoc', cx: 13.3, cy: 5.4, w: 1.0, d: 6.4 },
          { loai: 'ban-lab', cx: 7.2, cy: 4.0, w: 4.4, d: 1.2 },
        ],
        nhanKhu: [],
        nhanBuongSan: [{ nhan: 'Kho Vật tư y tế', x: 7.2, y: 9.7 }],
        viTriMay: [
          {
            khopTen: ['kho'],
            x: 7.2,
            y: 7.1,
            w: 2.0,
            d: 1.05,
            huongQuay: 0,
            kieuBan: 'ban-may',
            congLanCad: 'T2.SW01.35',
            moTaGocCad: 'Bàn kiểm kê xuất nhập Kho Vật tư y tế',
          },
        ],
      };
    }
    return {
      rw: 23.2,
      rd: 12.6,
      trucCadPhong: 'Trục 12.2–13.5 | F–E (Tầng 2 | Phòng Quản trị Thiết bị - VTYT)',
      huongHanhLang:
        'Khớp bản vẽ Tầng 2 | Bên ngoài (trái): 6 máy xếp 2 dãy ngang (mỗi bên 3 máy; 2 máy Windows sát/đối diện phía Phòng Kế toán, 2 máy Linux Mint đối diện trực tiếp 2 máy Windows) | Trong phòng (phải): 2 máy (1 Linux, 1 Windows)',
      loaiSan: 'gach-y-te',
      vachNoiBo: [
        // Vách ngăn giữa P. Quản trị Thiết bị VTYT (bên ngoài, trái) & P. Quản trị Thiết bị (trong phòng, phải), cửa thông ở nửa dưới khớp ảnh thực tế
        { x1: 15.8, y1: 0.2, x2: 15.8, y2: 7.4, cao: 2.4, loai: 'vach' },
        { x1: 15.8, y1: 9.2, x2: 15.8, y2: 12.4, cao: 2.4, loai: 'vach' },
      ],
      cuaSo: [{ canh: 'bac', tu: 1.4, den: 11.4 }],
      cuaRaVao: [{ canh: 'bac', viTri: 13.8, rong: 1.6, nhan: '↑ Hành lang phụ' }],
      cuaNoiBo: [
        { x1: 15.8, y1: 7.4, x2: 15.8, y2: 9.2, huongMo: 'dong', cao: 2.1 },
      ],
      noiThat: [
        { loai: 'cay-xanh', cx: 1.0, cy: 1.1, w: 0.85, d: 0.85 },
        { loai: 'tu-ho-so', cx: 14.95, cy: 4.0, w: 0.85, d: 3.6 },
        { loai: 'tu-ho-so', cx: 22.3, cy: 6.2, w: 0.85, d: 3.8 },
        { loai: 'cay-xanh', cx: 22.2, cy: 1.1, w: 0.85, d: 0.85 },
      ],
      nhanKhu: [],
      nhanBuongSan: [
        { nhan: 'P. Quản trị Thiết bị VTYT', x: 7.0, y: 6.2 },
        { nhan: '↓ Phía Phòng Tài chính – Kế toán', x: 7.0, y: 11.75, laPhongTrong: true },
        { nhan: 'P. Quản trị Thiết bị', x: 19.5, y: 6.2 },
      ],
      viTriMay: [
        // Trong phòng (phòng riêng bên phải): 2 máy — 1 Linux (Trưởng phòng) + 1 Windows (Phó phòng)
        { khopTen: ['trưởng phòng'], x: 19.4, y: 3.0, w: 2.05, d: 1.1, huongQuay: 0, kieuBan: 'lanh-dao', congLanCad: 'T2.SW03.25', moTaGocCad: 'Phòng trong QTTB | Trưởng phòng (Linux)' },
        { khopTen: ['phó phòng'], x: 19.4, y: 9.4, w: 2.05, d: 1.1, huongQuay: 180, kieuBan: 'lanh-dao', congLanCad: 'T2.SW03.26', moTaGocCad: 'Phòng trong QTTB | Phó phòng (Windows 11)' },
        // Bên ngoài (phòng lớn bên trái): 6 máy xếp 2 dãy ngang, mỗi bên 3 máy
        // Dãy Bắc (đối diện trực tiếp dãy Nam): 2 máy Linux Mint (HC1, HC2) đối diện 2 máy Windows (HC3, HC4) + 1 máy Linux (HC5) đối diện Linux (HC6)
        { khopTen: ['hành chính 1'], x: 3.1, y: 3.0, w: 1.85, d: 1.0, huongQuay: 0, kieuBan: 'ban-may', congLanCad: 'T2.SW03.22', moTaGocCad: 'Dãy Bắc bên ngoài | Hành chính 1 (Linux Mint — đối diện Windows)' },
        { khopTen: ['hành chính 2'], x: 7.0, y: 3.0, w: 1.85, d: 1.0, huongQuay: 0, kieuBan: 'ban-may', congLanCad: 'T2.SW03.23', moTaGocCad: 'Dãy Bắc bên ngoài | Hành chính 2 (Linux Mint — đối diện Windows)' },
        { khopTen: ['hành chính 5'], x: 10.9, y: 3.0, w: 1.85, d: 1.0, huongQuay: 0, kieuBan: 'ban-may', congLanCad: 'T2.SW03.24', moTaGocCad: 'Dãy Bắc bên ngoài | Hành chính 5 (Linux)' },
        // Dãy Nam (hướng & sát vách Phòng Tài chính – Kế toán): 2 máy Windows (HC3, HC4) + 1 máy Linux (HC6)
        { khopTen: ['hành chính 3'], x: 3.1, y: 9.4, w: 1.85, d: 1.0, huongQuay: 180, kieuBan: 'ban-may', congLanCad: 'T2.SW03.19', moTaGocCad: 'Dãy Nam đối diện Kế toán | Hành chính 3 (Windows 11)' },
        { khopTen: ['hành chính 4'], x: 7.0, y: 9.4, w: 1.85, d: 1.0, huongQuay: 180, kieuBan: 'ban-may', congLanCad: 'T2.SW03.20', moTaGocCad: 'Dãy Nam đối diện Kế toán | Hành chính 4 (Windows 11)' },
        { khopTen: ['hành chính 6'], x: 10.9, y: 9.4, w: 1.85, d: 1.0, huongQuay: 180, kieuBan: 'ban-may', congLanCad: 'T2.SW03.21', moTaGocCad: 'Dãy Nam đối diện Kế toán | Hành chính 6 (Linux)' },
      ],
    };
  }
  if (maKhoaPhong === 'PKHTH') {
    if (p.includes('kho')) {
      return {
        rw: 14.0,
        rd: 10.6,
        trucCadPhong: 'Trục 12.8–13.5 | F–E (Tầng 2 | Kho hồ sơ bệnh án & lưu trữ — Phòng KHTH)',
        huongHanhLang:
          'Khớp bảng Tầng 2 | Kho hồ sơ lưu trữ tách riêng trên Tầng 2 | 1 máy kiểm kê & lưu trữ hồ sơ (Linux)',
        loaiSan: 'gach-y-te',
        vachNoiBo: [],
        cuaSo: [{ canh: 'bac', tu: 2.0, den: 12.0 }],
        cuaRaVao: [{ canh: 'nam', viTri: 7.0, rong: 1.6, nhan: '↓ Hành lang Khu Hành chính' }],
        noiThat: [
          { loai: 'tu-ho-so', cx: 7.0, cy: 1.1, w: 9.2, d: 0.95 },
          { loai: 'tu-ho-so', cx: 1.1, cy: 5.4, w: 0.95, d: 6.4 },
          { loai: 'tu-ho-so', cx: 12.9, cy: 5.4, w: 0.95, d: 6.4 },
          { loai: 'ban-lab', cx: 7.0, cy: 4.0, w: 4.2, d: 1.15 },
        ],
        nhanKhu: [],
        nhanBuongSan: [{ nhan: 'Kho hồ sơ lưu trữ (KHTH)', x: 7.0, y: 9.7 }],
        viTriMay: [
          {
            khopTen: ['kho'],
            x: 7.0,
            y: 7.1,
            w: 2.0,
            d: 1.05,
            huongQuay: 0,
            kieuBan: 'ban-may',
            congLanCad: 'T2.SW03.41',
            moTaGocCad: 'Bàn quản lý Kho hồ sơ lưu trữ KHTH (Linux)',
          },
        ],
      };
    }
    return {
      rw: 14.4,
      rd: 15.6,
      trucCadPhong: 'Trục 11.5–12 | E–D (Tầng 2 | Phòng Kế hoạch tổng hợp)',
      huongHanhLang:
        'Khớp sơ đồ thực tế | Cửa ra vào góc trên-phải (Bắc) mở lên Hành lang Khu Hành chính | Trên-trái: HC1 (Windows) | Dãy Trái: HC2 (Windows) & HC3 (Linux) | Dãy Phải: HC4 (Linux) & HC5 (Linux Mint) | Góc dưới-phải: Phó phòng (Windows)',
      loaiSan: 'gach-y-te',
      vachNoiBo: [],
      cuaSo: [{ canh: 'nam', tu: 1.8, den: 12.6 }],
      cuaRaVao: [{ canh: 'bac', viTri: 11.4, rong: 1.8, nhan: '↑ Hành lang Khu Hành chính' }],
      noiThat: [
        { loai: 'cay-xanh', cx: 1.05, cy: 1.05, w: 0.85, d: 0.85 },
        { loai: 'tu-ho-so', cx: 3.4, cy: 14.65, w: 4.4, d: 0.9 },
      ],
      nhanKhu: [],
      nhanBuongSan: [
        { nhan: 'Phòng Kế hoạch tổng hợp', x: 7.2, y: 8.5, laPhongTrong: true },
      ],
      viTriMay: [
        // Góc trên-trái (bên trái cửa ra vào): Hành chính 1 (Windows 11 Home)
        { khopTen: ['hành chính 1'], x: 3.8, y: 2.5, w: 2.15, d: 1.05, huongQuay: 180, kieuBan: 'ban-may', congLanCad: 'T2.SW03.36', moTaGocCad: 'Góc trên-trái cạnh cửa vào | Hành chính 1 (Windows 11)' },
        // Dãy Trái (tường Tây — 2 máy xếp dọc hướng ra lối đi giữa): Hành chính 2 (Win 11) ở trên, Hành chính 3 (Linux) ở dưới
        { khopTen: ['hành chính 2'], x: 3.0, y: 6.4, w: 2.0, d: 1.0, huongQuay: 90, kieuBan: 'ban-may', congLanCad: 'T2.SW03.37', moTaGocCad: 'Dãy Trái phía trên | Hành chính 2 (Windows 11)' },
        { khopTen: ['hành chính 3'], x: 3.0, y: 10.4, w: 2.0, d: 1.0, huongQuay: 90, kieuBan: 'ban-may', congLanCad: 'T2.SW03.38', moTaGocCad: 'Dãy Trái phía dưới | Hành chính 3 (Linux)' },
        // Dãy Phải (tường Đông — 2 máy xếp dọc đối diện dãy Trái): Hành chính 4 (Linux) ở trên, Hành chính 5 (Linux Mint) ở dưới
        { khopTen: ['hành chính 4'], x: 11.4, y: 6.4, w: 2.0, d: 1.0, huongQuay: -90, kieuBan: 'ban-may', congLanCad: 'T2.SW03.39', moTaGocCad: 'Dãy Phải phía trên | Hành chính 4 (Linux)' },
        { khopTen: ['hành chính 5'], x: 11.4, y: 10.2, w: 2.0, d: 1.0, huongQuay: -90, kieuBan: 'ban-may', congLanCad: 'T2.SW03.40', moTaGocCad: 'Dãy Phải phía dưới | Hành chính 5 (Linux Mint)' },
        // Góc dưới-phải cuối phòng: Phó phòng (Windows 11 Home) quay mặt lên Bắc nhìn bao quát phòng
        { khopTen: ['phó phòng', 'trưởng phòng'], x: 10.8, y: 13.7, w: 2.2, d: 1.15, huongQuay: 0, kieuBan: 'lanh-dao', congLanCad: 'T2.SW03.35', moTaGocCad: 'Góc dưới-phải | Bàn Phó phòng KHTH (Windows 11)' },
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
        cuaRaVao: [],
        khoangMoTuongBao: [
          { canh: 'nam', tu: 0, den: 16.4, kieu: 'mo', nhanLoi: 'Hành lang Khu Khám 2' },
          { canh: 'tay', tu: 7.2, den: 10.4, kieu: 'mo', nhanLoi: '← P. 17 · 18' },
          { canh: 'dong', tu: 7.2, den: 10.4, kieu: 'mo', nhanLoi: 'Khu VIP →' },
        ],
        cuaNoiBo: [
          { x1: 2.5, y1: 7.2, x2: 3.9, y2: 7.2, huongMo: 'bac', doiCanh: true, cao: 1.85 },
          { x1: 10.2, y1: 7.2, x2: 11.8, y2: 7.2, huongMo: 'bac', cao: 1.85 },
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
  if (maKhoaPhong === 'PCSKH' || maKhoaPhong === 'PKHDV') {
    if (p.includes('tư vấn') || p.includes('vip')) {
      return {
        rw: 16.4,
        rd: 10.6,
        trucCadPhong: 'Trục 8.8–9.4 | C–D (Tầng 2 | Phòng Tư vấn CSKH — Đối diện Khu VIP, giáp Nha khoa & P. Loa gọi)',
        huongHanhLang:
          'Khớp bảng Tầng 2 | Nằm đối diện Khu Khám Bệnh VIP qua hành lang giữa, đấu lưng sát Phòng Loa gọi Khu 2 và giáp Phòng khám 1 Răng Hàm Mặt (Nha khoa) | 1 máy CSKH (Linux)',
        loaiSan: 'gach-y-te',
        vachNoiBo: [
          // Vách ngăn giữa P. Khám 1 RHM (bên trái, X = 0.2..6.6) và Phòng Tư vấn CSKH (bên phải, X = 6.6..16.2)
          { x1: 6.6, y1: 3.2, x2: 6.6, y2: 10.4, cao: 2.2, loai: 'vach' },
          // Mặt hành lang Trung tâm Nha khoa phía Bắc (Y = 3.2) chừa cửa vào P. Khám 1 RHM & Phòng Tư vấn CSKH
          { x1: 0.2, y1: 3.2, x2: 2.4, y2: 3.2, cao: 2.2, loai: 'vach' },
          { x1: 3.8, y1: 3.2, x2: 10.2, y2: 3.2, cao: 2.2, loai: 'vach' },
          { x1: 11.8, y1: 3.2, x2: 16.2, y2: 3.2, cao: 2.2, loai: 'vach' },
        ],
        cuaSo: [],
        cuaRaVao: [],
        khoangMoTuongBao: [
          { canh: 'bac', tu: 0, den: 16.4, kieu: 'mo', nhanLoi: 'Hành lang Trung tâm Nha khoa' },
          { canh: 'tay', tu: 0, den: 3.2, kieu: 'mo', nhanLoi: '← Phòng Nha · RHM' },
          { canh: 'dong', tu: 0, den: 3.2, kieu: 'mo', nhanLoi: 'Đối diện Khu VIP →' },
        ],
        cuaNoiBo: [
          { x1: 2.4, y1: 3.2, x2: 3.8, y2: 3.2, huongMo: 'nam', doiCanh: true, cao: 1.9 },
          { x1: 10.2, y1: 3.2, x2: 11.8, y2: 3.2, huongMo: 'nam', cao: 1.9 },
        ],
        noiThat: [
          // Nội thất tham chiếu bên Phòng khám 1 RHM (Trung tâm Nha khoa)
          { loai: 'ghe-nha', cx: 3.2, cy: 6.8, w: 1.4, d: 2.2 },
          // Nội thất trong Phòng Tư vấn CSKH: tủ hồ sơ + sofa đón khách tư vấn + cây xanh
          { loai: 'tu-ho-so', cx: 15.35, cy: 6.8, w: 0.85, d: 3.2 },
          { loai: 'sofa', cx: 8.6, cy: 8.6, w: 2.8, d: 0.95 },
          { loai: 'cay-xanh', cx: 15.2, cy: 4.1, w: 0.85, d: 0.85 },
          // Ghế chờ hành lang Trung tâm Nha khoa
          { loai: 'ghe-cho', cx: 5.2, cy: 1.4, w: 3.6, d: 0.8 },
        ],
        nhanKhu: [],
        nhanBuongSan: [
          { nhan: 'P. Khám 1 RHM (Nha khoa)', x: 3.4, y: 9.45, laPhongTrong: true },
          { nhan: '↓ Giáp Phòng Loa gọi Khu 2', x: 11.4, y: 9.75, laPhongTrong: true },
        ],
        viTriMay: [
          {
            khopTen: ['tư vấn', 'tv01', 'vip'],
            nhanHienThi: 'Phòng Tư vấn CSKH',
            x: 11.4,
            y: 6.4,
            w: 1.95,
            d: 1.05,
            huongQuay: 0,
            kieuBan: 'ban-may',
            congLanCad: 'T2.SW02.34',
            moTaGocCad: 'Phòng Tư vấn CSKH (đối diện Khu VIP, giáp Nha khoa & Phòng Loa gọi) | 1 máy Linux',
          },
        ],
      };
    }
    if (maKhoaPhong === 'PKHDV' || p.includes('phát triển dịch vụ') || p.includes('ptdv')) {
      return {
        rw: 13.8,
        rd: 14.2,
        trucCadPhong: 'Trục 11–11.4 | G–F (Tầng 2 | Khu Phát triển dịch vụ — Phòng CSKH và PTDV)',
        huongHanhLang:
          'Khớp tang-2.webp | Dải Hành chính Bắc cạnh Phòng Quản lý chất lượng | 3 máy chuyên viên xếp dọc 2 tường Tây – Đông chừa lối đi giữa thoáng rộng (2 Linux Mint, 1 Windows 11)',
        loaiSan: 'gach-y-te',
        vachNoiBo: [],
        cuaSo: [
          { canh: 'bac', tu: 1.8, den: 6.2 },
          { canh: 'bac', tu: 7.6, den: 12.0 },
        ],
        cuaRaVao: [
          { canh: 'nam', viTri: 10.6, rong: 1.6, nhan: '↓ Hành lang Khu Hành chính' },
        ],
        noiThat: [
          { loai: 'cay-xanh', cx: 1.05, cy: 1.05, w: 0.85, d: 0.85 },
          { loai: 'tu-ho-so', cx: 3.6, cy: 13.3, w: 4.4, d: 0.85 },
          { loai: 'tu-ho-so', cx: 12.9, cy: 2.6, w: 0.85, d: 2.8 },
        ],
        nhanKhu: [],
        nhanBuongSan: [
          { nhan: 'Khu Phát triển dịch vụ', x: 6.9, y: 7.6, laPhongTrong: true },
        ],
        viTriMay: [
          // Dãy Trái (tường Tây — 2 máy Linux Mint xếp dọc)
          { khopTen: ['phát triển dịch vụ 1', 'ptdv 1', 'hành chính 1', '1'], x: 2.9, y: 4.6, w: 2.0, d: 1.0, huongQuay: 90, kieuBan: 'ban-may', congLanCad: 'T2.SW03.47', moTaGocCad: 'Dãy tường Tây phía trên | Phát triển dịch vụ 1 (Linux Mint)' },
          { khopTen: ['phát triển dịch vụ 2', 'ptdv 2', 'hành chính 2', '2'], x: 2.9, y: 9.0, w: 2.0, d: 1.0, huongQuay: 90, kieuBan: 'ban-may', congLanCad: 'T2.SW03.48', moTaGocCad: 'Dãy tường Tây phía dưới | Phát triển dịch vụ 2 (Linux Mint)' },
          // Dãy Phải (tường Đông — 1 máy Windows 11 đối diện qua lối đi giữa)
          { khopTen: ['phát triển dịch vụ 3', 'ptdv 3', 'hành chính 3', '3'], x: 10.9, y: 6.8, w: 2.0, d: 1.0, huongQuay: -90, kieuBan: 'ban-may', congLanCad: 'T2.SW03.49', moTaGocCad: 'Dãy tường Đông | Phát triển dịch vụ 3 (Windows 11)' },
        ],
      };
    }
    return {
      rw: 14.8,
      rd: 14.6,
      trucCadPhong: 'Trục 10–10.5 | G–F (Tầng 2 | Khu CSKH — Phòng CSKH và PTDV)',
      huongHanhLang:
        'Khu điều hành CSKH phía Bắc xếp 2 bên tường thoáng rộng (3 máy) | Quầy tiếp nhận & sofa đón khách phía Nam gần cửa ra vào (1 máy)',
      loaiSan: 'gach-y-te',
      vachNoiBo: [
        { x1: 0.3, y1: 8.6, x2: 8.6, y2: 8.6, cao: 2.1, loai: 'kinh' },
        { x1: 10.4, y1: 8.6, x2: 14.5, y2: 8.6, cao: 2.1, loai: 'kinh' },
        { x1: 2.2, y1: 11.4, x2: 8.4, y2: 11.4, cao: 1.12, loai: 'quay' },
      ],
      cuaSo: [{ canh: 'bac', tu: 1.8, den: 13.0 }],
      cuaRaVao: [{ canh: 'nam', viTri: 11.2, rong: 1.6, nhan: '↓ Hành lang Khu Hành chính' }],
      cuaNoiBo: [
        { x1: 8.6, y1: 8.6, x2: 10.4, y2: 8.6, huongMo: 'bac', doiCanh: true, cao: 2.0 },
      ],
      noiThat: [
        { loai: 'tu-ho-so', cx: 13.9, cy: 2.4, w: 0.85, d: 2.8 },
        { loai: 'sofa', cx: 12.2, cy: 12.4, w: 3.4, d: 1.0 },
        { loai: 'cay-xanh', cx: 1.05, cy: 1.05, w: 0.85, d: 0.85 },
      ],
      nhanKhu: [],
      nhanBuongSan: [
        { nhan: 'Phòng Điều hành CSKH', x: 7.4, y: 5.5, laPhongTrong: true },
        { nhan: 'Quầy Tiếp nhận khách hàng', x: 5.3, y: 13.5 },
      ],
      viTriMay: [
        // Góc Bắc-Tây: Trưởng phòng (Windows 11) | Dãy Trái: Hành chính 1 (Linux Mint) | Dãy Phải: Phó phòng (Linux Mint)
        { khopTen: ['trưởng phòng'], x: 3.6, y: 2.4, w: 2.1, d: 1.1, huongQuay: 180, kieuBan: 'lanh-dao', congLanCad: 'T2.SW02.42', moTaGocCad: 'Góc Bắc-Tây | Bàn Trưởng phòng CSKH và PTDV (Windows 11)' },
        { khopTen: ['phó phòng'], x: 11.8, y: 5.6, w: 2.05, d: 1.1, huongQuay: -90, kieuBan: 'lanh-dao', congLanCad: 'T2.SW02.43', moTaGocCad: 'Dãy tường Đông | Bàn Phó phòng CSKH và PTDV (Linux Mint)' },
        { khopTen: ['hành chính'], x: 2.9, y: 5.9, w: 1.95, d: 1.0, huongQuay: 90, kieuBan: 'ban-may', congLanCad: 'T2.SW02.44', moTaGocCad: 'Dãy tường Tây | Bàn Hành chính CSKH (Linux Mint)' },
        { khopTen: ['tiếp nhận'], x: 5.3, y: 10.3, w: 2.15, d: 1.05, huongQuay: 180, kieuBan: 'quay', congLanCad: 'T2.SW02.41', moTaGocCad: 'Quầy tiếp nhận khách hàng CSKH (Linux Mint)' },
      ],
    };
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
        // 5 buồng Phòng mổ bên Tây (X = 0.2..16.2) có khe cửa đôi vô trùng mở vào hành lang giữa
        { x1: 5.5, y1: 0.2, x2: 5.5, y2: 6.4, cao: 2.5, loai: 'vach' },
        { x1: 10.9, y1: 0.2, x2: 10.9, y2: 6.4, cao: 2.5, loai: 'vach' },
        { x1: 0.2, y1: 6.4, x2: 1.9, y2: 6.4, cao: 2.5, loai: 'vach' },
        { x1: 3.5, y1: 6.4, x2: 7.4, y2: 6.4, cao: 2.5, loai: 'vach' },
        { x1: 9.0, y1: 6.4, x2: 12.8, y2: 6.4, cao: 2.5, loai: 'vach' },
        { x1: 14.4, y1: 6.4, x2: 16.2, y2: 6.4, cao: 2.5, loai: 'vach' },
        { x1: 0.2, y1: 8.8, x2: 3.3, y2: 8.8, cao: 2.5, loai: 'vach' },
        { x1: 4.9, y1: 8.8, x2: 11.4, y2: 8.8, cao: 2.5, loai: 'vach' },
        { x1: 13.0, y1: 8.8, x2: 16.2, y2: 8.8, cao: 2.5, loai: 'vach' },
        { x1: 8.2, y1: 8.8, x2: 8.2, y2: 15.4, cao: 2.5, loai: 'vach' },
        // Vách kính ngăn Khu Phòng mổ và Khu Chuẩn bị – Điều hành (có cửa thông hành lang vô trùng)
        { x1: 16.2, y1: 0.2, x2: 16.2, y2: 6.4, cao: 2.45, loai: 'kinh' },
        { x1: 16.2, y1: 8.8, x2: 16.2, y2: 15.4, cao: 2.45, loai: 'kinh' },
        // Phân khu Đông: Chuẩn bị mổ phía Bắc, Quầy trực & P. Trưởng khoa/HC phía Nam
        { x1: 16.2, y1: 6.4, x2: 20.6, y2: 6.4, cao: 2.3, loai: 'kinh' },
        { x1: 22.2, y1: 6.4, x2: 26.6, y2: 6.4, cao: 2.3, loai: 'kinh' },
        { x1: 21.4, y1: 6.4, x2: 21.4, y2: 9.8, cao: 2.3, loai: 'vach' },
        { x1: 21.4, y1: 11.2, x2: 21.4, y2: 15.4, cao: 2.3, loai: 'vach' },
        { x1: 17.6, y1: 7.6, x2: 17.6, y2: 14.2, cao: 1.12, loai: 'quay' },
      ],
      cuaSo: [{ canh: 'bac', tu: 17.4, den: 25.4 }],
      cuaRaVao: [],
      khoangMoTuongBao: [
        // Hành lang vô trùng & Hành lang sạch thông sang Sảnh thang máy Tầng 3 phía Đông (khớp tang-3.webp)
        { canh: 'dong', tu: 6.4, den: 8.8, kieu: 'mo', nhanLoi: 'Sảnh thang Tầng 3 →' },
      ],
      cuaNoiBo: [
        { x1: 1.9, y1: 6.4, x2: 3.5, y2: 6.4, huongMo: 'bac', doiCanh: true, cao: 2.15 },
        { x1: 7.4, y1: 6.4, x2: 9.0, y2: 6.4, huongMo: 'bac', doiCanh: true, cao: 2.15 },
        { x1: 12.8, y1: 6.4, x2: 14.4, y2: 6.4, huongMo: 'bac', doiCanh: true, cao: 2.15 },
        { x1: 3.3, y1: 8.8, x2: 4.9, y2: 8.8, huongMo: 'nam', doiCanh: true, cao: 2.15 },
        { x1: 11.4, y1: 8.8, x2: 13.0, y2: 8.8, huongMo: 'nam', doiCanh: true, cao: 2.15 },
        { x1: 16.2, y1: 6.4, x2: 16.2, y2: 8.8, huongMo: 'tay', doiCanh: true, cao: 2.15 },
        { x1: 20.6, y1: 6.4, x2: 22.2, y2: 6.4, huongMo: 'bac', doiCanh: true, cao: 2.1 },
        { x1: 21.4, y1: 9.8, x2: 21.4, y2: 11.2, huongMo: 'dong', cao: 2.1 },
      ],
      noiThat: [
        // 5 bàn mổ + lõi Thang 1 / Thang máy 1 chuẩn tang-3.webp
        { loai: 'ban-mo', cx: 2.8, cy: 3.1, w: 2.2, d: 1.1 },
        { loai: 'ban-mo', cx: 8.2, cy: 3.1, w: 2.2, d: 1.1 },
        { loai: 'ban-mo', cx: 13.5, cy: 3.1, w: 2.2, d: 1.1 },
        { loai: 'ban-mo', cx: 4.1, cy: 12.1, w: 2.2, d: 1.1 },
        { loai: 'ban-mo', cx: 12.2, cy: 12.1, w: 2.2, d: 1.1 },
        { loai: 'thang-may', cx: 18.0, cy: 2.0, w: 1.85, d: 1.9, goc: 0 },
        { loai: 'cau-thang-bo', cx: 18.0, cy: 4.6, w: 1.85, d: 2.4 },
        // Giường chuẩn bị mổ phía Bắc-Đông
        { loai: 'giuong-benh', cx: 21.0, cy: 2.0, w: 2.0, d: 0.95 },
        { loai: 'giuong-benh', cx: 24.0, cy: 2.0, w: 2.0, d: 0.95 },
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
        { nhan: 'Phòng Chuẩn bị mổ', x: 21.8, y: 5.5 },
        { nhan: 'Quầy GMHS', x: 19.4, y: 14.6 },
        { nhan: 'P. Trưởng khoa & HC', x: 24.0, y: 14.6 },
      ],
      viTriMay: [
        { khopTen: ['mổ 2'], x: 4.4, y: 5.1, w: 1.4, d: 0.85, huongQuay: 90, kieuBan: 'rack', congLanCad: 'T3.SW02.11', moTaGocCad: 'Phòng mổ 2 (ốp chì)' },
        { khopTen: ['mổ 3'], x: 8.2, y: 5.1, w: 1.45, d: 0.85, huongQuay: 180, kieuBan: 'rack', congLanCad: 'T3.SW02.10', moTaGocCad: 'Phòng mổ 3' },
        { khopTen: ['mổ 4'], x: 12.0, y: 5.1, w: 1.4, d: 0.85, huongQuay: -90, kieuBan: 'rack', congLanCad: 'T3.SW02.08', moTaGocCad: 'Phòng mổ 4' },
        { khopTen: ['mổ 5'], x: 6.9, y: 11.8, w: 1.4, d: 0.85, huongQuay: 90, kieuBan: 'rack', congLanCad: 'T3.SW02.09', moTaGocCad: 'Phòng mổ 5 (ốp chì)' },
        { khopTen: ['mổ 9'], x: 9.5, y: 11.8, w: 1.4, d: 0.85, huongQuay: -90, kieuBan: 'rack', congLanCad: 'T3.SW02.05', moTaGocCad: 'Phòng mổ 9' },
        { khopTen: ['chờ mổ'], x: 22.0, y: 4.1, w: 1.85, d: 0.95, huongQuay: 0, kieuBan: 'quay', congLanCad: 'T3.SW02.17', moTaGocCad: 'Phòng Chờ mổ | Bàn theo dõi chuẩn bị mổ' },
        { khopTen: ['quầy 1'], x: 19.3, y: 9.1, w: 1.75, d: 0.95, huongQuay: -90, kieuBan: 'quay', congLanCad: 'T3.SW02.18', moTaGocCad: 'Quầy trực GMHS 1' },
        { khopTen: ['quầy 2'], x: 19.3, y: 12.3, w: 1.75, d: 0.95, huongQuay: -90, kieuBan: 'quay', congLanCad: 'T3.SW02.19', moTaGocCad: 'Quầy trực GMHS 2' },
        { khopTen: ['trưởng khoa'], x: 23.4, y: 9.4, w: 2.0, d: 1.05, huongQuay: 180, kieuBan: 'lanh-dao', congLanCad: 'T3.SW02.20', moTaGocCad: 'Phòng Trưởng khoa Phẫu thuật - GMHS' },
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
        { x1: 6.0, y1: 0.2, x2: 6.0, y2: 7.4, cao: 2.5, loai: 'kinh' },
        { x1: 6.0, y1: 9.0, x2: 6.0, y2: 10.8, cao: 2.5, loai: 'kinh' },
        { x1: 12.2, y1: 0.2, x2: 12.2, y2: 7.4, cao: 2.5, loai: 'kinh' },
        { x1: 12.2, y1: 9.0, x2: 12.2, y2: 10.8, cao: 2.5, loai: 'kinh' },
      ],
      cuaSo: [
        { canh: 'nam', tu: 1.2, den: 5.2 },
        { canh: 'nam', tu: 6.8, den: 11.4 },
        { canh: 'nam', tu: 13.0, den: 16.8 },
      ],
      cuaRaVao: [
        { canh: 'dong', viTri: 7.4, rong: 1.8, nhan: 'Sảnh Thang 4 →' },
        { canh: 'bac', viTri: 2.2, rong: 1.6, nhan: '↑ Hành lang dơ' },
      ],
      cuaNoiBo: [
        { x1: 6.0, y1: 7.4, x2: 6.0, y2: 9.0, huongMo: 'dong', cao: 2.15 },
        { x1: 12.2, y1: 7.4, x2: 12.2, y2: 9.0, huongMo: 'dong', cao: 2.15 },
      ],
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
        { x1: 10.2, y1: 0.2, x2: 10.2, y2: 8.2, cao: 2.4, loai: 'vach' },
        { x1: 10.2, y1: 10.0, x2: 10.2, y2: 12.8, cao: 2.4, loai: 'vach' },
        { x1: 16.4, y1: 0.2, x2: 16.4, y2: 8.2, cao: 2.4, loai: 'kinh' },
        { x1: 16.4, y1: 10.0, x2: 16.4, y2: 12.8, cao: 2.4, loai: 'kinh' },
        { x1: 10.6, y1: 6.2, x2: 16.0, y2: 6.2, cao: 1.15, loai: 'quay' },
      ],
      cuaSo: [
        { canh: 'bac', tu: 1.4, den: 9.4 },
        { canh: 'bac', tu: 11.0, den: 15.6 },
        { canh: 'bac', tu: 17.2, den: 22.6 },
      ],
      cuaRaVao: [
        { canh: 'nam', viTri: 12.4, rong: 1.8, nhan: '↓ Hành lang · Sảnh thang T3' },
        { canh: 'nam', viTri: 19.2, rong: 1.5 },
      ],
      cuaNoiBo: [
        { x1: 10.2, y1: 8.2, x2: 10.2, y2: 10.0, huongMo: 'tay', doiCanh: true, cao: 2.1 },
        { x1: 16.4, y1: 8.2, x2: 16.4, y2: 10.0, huongMo: 'dong', doiCanh: true, cao: 2.1 },
      ],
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

  // ================= TẦNG 4 — TIM MẠCH & CAN THIỆP (DSA) (KHỚP 1:1 tang-4.webp: DSA BẮC HÀNH LANG + TM 4–5 + QUẦY TIM MẠCH CÁNH V 45° NAM) =================
  if (maKhoaPhong === 'KTM') {
    return {
      rw: 22.4,
      rd: 16.2,
      daGiacSan: [
        [0, 0],
        [22.4, 0],
        [22.4, 16.2],
        [11.0, 16.2],
        [3.2, 8.4],
        [0, 8.4],
      ],
      tuongNgoaiBoSung: [
        { x1: 0, y1: 8.4, x2: 3.2, y2: 8.4, canh: 'nam' },
        { x1: 3.2, y1: 8.4, x2: 11.0, y2: 16.2, canh: 'nam', coCuaSo: true, nhanLoi: 'Mặt ngoài cánh V 45°' },
      ],
      trucCadPhong: 'Trục 7–10 | C–G (Tầng 4 | Khoa Tim mạch & Can thiệp DSA)',
      huongHanhLang: 'Phía Bắc hành lang: P. Điều khiển DSA, Phòng chụp DSA, P. Hồi tỉnh & Thang máy 4–5 | Phía Nam hành lang: Quầy trực Tim mạch cánh V 45°',
      loaiSan: 'vo-trung',
      vachNoiBo: [
        // Dãy Can thiệp DSA phía Bắc hành lang (Y = 0..6.0)
        { x1: 4.8, y1: 0.2, x2: 4.8, y2: 4.2, cao: 2.55, loai: 'kinh' },
        { x1: 4.8, y1: 5.5, x2: 4.8, y2: 6.0, cao: 2.55, loai: 'kinh' },
        { x1: 11.4, y1: 0.2, x2: 11.4, y2: 4.2, cao: 2.55, loai: 'kinh' },
        { x1: 11.4, y1: 5.5, x2: 11.4, y2: 6.0, cao: 2.55, loai: 'kinh' },
        { x1: 16.2, y1: 0.2, x2: 16.2, y2: 6.0, cao: 2.55, loai: 'vach' },
        // Tường mặt hành lang dãy DSA (Y = 6.0) chừa cửa P. Điều khiển, Phòng chụp DSA & P. Hồi tỉnh
        { x1: 0.2, y1: 6.0, x2: 1.6, y2: 6.0, cao: 2.5, loai: 'vach' },
        { x1: 3.0, y1: 6.0, x2: 7.2, y2: 6.0, cao: 2.5, loai: 'vach' },
        { x1: 8.8, y1: 6.0, x2: 13.0, y2: 6.0, cao: 2.5, loai: 'vach' },
        { x1: 14.6, y1: 6.0, x2: 16.2, y2: 6.0, cao: 2.5, loai: 'vach' },
        // Quầy Điều dưỡng trực Tim mạch góc 45° phía Nam hành lang
        { x1: 6.8, y1: 8.6, x2: 14.8, y2: 8.6, cao: 1.12, loai: 'quay' },
        { x1: 6.8, y1: 8.6, x2: 12.2, y2: 14.0, cao: 1.12, loai: 'quay' },
        // Phòng Thủ thuật nội trú bên Đông (giáp Sảnh thang)
        { x1: 15.8, y1: 8.4, x2: 17.4, y2: 8.4, cao: 2.45, loai: 'vach' },
        { x1: 19.0, y1: 8.4, x2: 22.2, y2: 8.4, cao: 2.45, loai: 'vach' },
        { x1: 15.8, y1: 8.4, x2: 15.8, y2: 16.0, cao: 2.45, loai: 'vach' },
      ],
      cuaSo: [
        { canh: 'bac', tu: 0.8, den: 4.2 },
        { canh: 'bac', tu: 12.2, den: 15.6 },
        { canh: 'nam', tu: 16.6, den: 21.4 },
      ],
      cuaRaVao: [],
      khoangMoTuongBao: [
        { canh: 'tay', tu: 6.0, den: 8.4, kieu: 'mo', nhanLoi: '← Hành lang · P. Cấp cứu' },
        { canh: 'tay', tu: 8.4, den: 16.2, kieu: 'an' },
        { canh: 'dong', tu: 0, den: 8.4, kieu: 'mo', nhanLoi: 'Sảnh thang Tầng 4 →' },
        { canh: 'nam', tu: 0, den: 11.0, kieu: 'an' },
        { canh: 'nam', tu: 11.0, den: 15.8, kieu: 'mo', nhanLoi: 'Dãy buồng bệnh Tim mạch' },
      ],
      cuaNoiBo: [
        { x1: 4.8, y1: 4.2, x2: 4.8, y2: 5.5, huongMo: 'dong', cao: 2.15 },
        { x1: 11.4, y1: 4.2, x2: 11.4, y2: 5.5, huongMo: 'dong', cao: 2.15 },
        { x1: 1.6, y1: 6.0, x2: 3.0, y2: 6.0, huongMo: 'bac', cao: 2.1 },
        { x1: 7.2, y1: 6.0, x2: 8.8, y2: 6.0, huongMo: 'bac', doiCanh: true, cao: 2.15 },
        { x1: 13.0, y1: 6.0, x2: 14.6, y2: 6.0, huongMo: 'bac', doiCanh: true, cao: 2.15 },
        { x1: 17.4, y1: 8.4, x2: 19.0, y2: 8.4, huongMo: 'nam', doiCanh: true, cao: 2.1 },
      ],
      noiThat: [
        // Hệ thống chụp mạch can thiệp DSA & giường hồi tỉnh phía Bắc
        { loai: 'may-cdha', cx: 8.1, cy: 3.0, w: 4.0, d: 2.3 },
        { loai: 'man-hinh-tv', cx: 8.1, cy: 0.45, w: 3.2, d: 0.22 },
        { loai: 'giuong-benh', cx: 13.8, cy: 1.7, w: 2.1, d: 0.95 },
        { loai: 'giuong-benh', cx: 13.8, cy: 3.8, w: 2.1, d: 0.95 },
        // Thang máy 4–5 mở sang Sảnh thang Tầng 4
        { loai: 'thang-may', cx: 18.0, cy: 1.6, w: 2.1, d: 1.75, goc: -90 },
        { loai: 'thang-may', cx: 18.0, cy: 3.7, w: 2.1, d: 1.75, goc: -90 },
        // Giường bệnh cánh vát 45° & nội thất P. Thủ thuật
        { loai: 'giuong-benh', cx: 6.4, cy: 10.1, w: 1.85, d: 0.9, goc: 45 },
        { loai: 'giuong-benh', cx: 8.9, cy: 12.6, w: 1.85, d: 0.9, goc: 45 },
        { loai: 'tu-thuoc', cx: 21.5, cy: 11.4, w: 0.85, d: 2.8 },
        { loai: 'ban-lab', cx: 18.8, cy: 12.6, w: 3.0, d: 1.2 },
        { loai: 'cot-ket-cau', cx: 16.2, cy: 6.0, w: 0.54, d: 0.54 },
        { loai: 'cot-ket-cau', cx: 3.2, cy: 8.4, w: 0.54, d: 0.54 },
      ],
      nhanKhu: [],
      nhanBuongSan: [
        { nhan: 'P. Điều khiển DSA', x: 2.4, y: 1.0 },
        { nhan: 'Phòng Chụp & Can thiệp DSA', x: 8.1, y: 5.2 },
        { nhan: 'P. Hồi tỉnh', x: 13.8, y: 5.2, laPhongTrong: true },
        { nhan: 'Thang máy 4–5', x: 20.6, y: 4.8, laPhongTrong: true },
        { nhan: 'Hành lang chính Tầng 4', x: 4.2, y: 7.2, laPhongTrong: true },
        { nhan: 'Quầy Tim mạch', x: 13.2, y: 14.8 },
        { nhan: 'P. Thủ thuật', x: 19.0, y: 10.0, laPhongTrong: true },
      ],
      viTriMay: [
        { khopTen: ['tim mạch 1', '1'], x: 9.2, y: 9.5, w: 1.75, d: 0.94, huongQuay: 0, kieuBan: 'quay', congLanCad: 'T4.SW02.02', moTaGocCad: 'Quầy Tim mạch 1 (mặt hành lang)' },
        { khopTen: ['tim mạch 2', '2'], x: 12.6, y: 9.5, w: 1.75, d: 0.94, huongQuay: 0, kieuBan: 'quay', congLanCad: 'T4.SW02.03', moTaGocCad: 'Quầy Tim mạch 2 (gần Sảnh thang)' },
        { khopTen: ['tim mạch 3', '3'], x: 10.1, y: 11.1, w: 1.65, d: 0.92, huongQuay: -135, kieuBan: 'quay', congLanCad: 'T4.SW02.04', moTaGocCad: 'Quầy Tim mạch 3 (cánh chéo 45°)' },
        { khopTen: ['tim mạch 4', '4'], x: 11.8, y: 12.8, w: 1.65, d: 0.92, huongQuay: -135, kieuBan: 'quay', congLanCad: 'T4.SW02.05', moTaGocCad: 'Quầy Tim mạch 4 (cánh chéo 45°)' },
        { khopTen: ['dsa', 'can thiệp'], x: 2.4, y: 2.5, w: 2.0, d: 1.05, huongQuay: -90, kieuBan: 'rack', congLanCad: 'T4.SW02.01', moTaGocCad: 'Phòng Điều khiển DSA (T4.SW02.01) nhìn xuyên kính sang Phòng chụp' },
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

  // ================= TẦNG 5 — KHOA UNG BƯỚU (TRÁI) & KHOA NGOẠI TỔNG HỢP (CÁNH PHẢI CHỮ V — KHỚP 1:1 tang-5.webp) =================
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
      rd: 15.8,
      daGiacSan: [
        [0, 0],
        [7.4, 0],
        [7.4, 4.4],
        [23.6, 4.4],
        [23.6, 7.2],
        [21.2, 7.2],
        [12.6, 15.8],
        [0, 15.8],
      ],
      tuongNgoaiBoSung: [
        { x1: 7.4, y1: 4.4, x2: 23.6, y2: 4.4, canh: 'bac' },
        { x1: 7.4, y1: 0, x2: 7.4, y2: 4.4, canh: 'dong' },
        { x1: 21.2, y1: 7.2, x2: 23.6, y2: 7.2, canh: 'nam' },
        { x1: 21.2, y1: 7.2, x2: 12.6, y2: 15.8, canh: 'nam', coCuaSo: true, nhanLoi: 'Mặt ngoài cánh V 45°' },
      ],
      trucCadPhong: 'Trục 10–14 | C–F (Tầng 5 | Cánh Phải Khoa Ngoại tổng hợp)',
      huongHanhLang: 'Đối diện Cầu thang bộ 2 & Thang máy 8 qua hành lang chính | P. Hành chính & Bác sĩ bên Tây | Quầy Điều dưỡng trực 45° bên Đông',
      loaiSan: 'gach-y-te',
      vachNoiBo: [
        // Phòng Hành chính & Bác sĩ Khoa Ngoại bên Tây (giáp trục lõi giữa)
        { x1: 0.2, y1: 7.2, x2: 2.8, y2: 7.2, cao: 2.45, loai: 'vach' },
        { x1: 4.4, y1: 7.2, x2: 8.0, y2: 7.2, cao: 2.45, loai: 'vach' },
        { x1: 8.0, y1: 7.2, x2: 8.0, y2: 10.6, cao: 2.4, loai: 'kinh' },
        { x1: 8.0, y1: 12.2, x2: 8.0, y2: 15.6, cao: 2.4, loai: 'kinh' },
        // Quầy Điều dưỡng trực cánh phải chữ V 45°
        { x1: 9.2, y1: 7.2, x2: 18.6, y2: 7.2, cao: 1.12, loai: 'quay' },
        { x1: 18.6, y1: 7.2, x2: 12.2, y2: 13.6, cao: 1.12, loai: 'quay' },
      ],
      cuaSo: [{ canh: 'nam', tu: 1.2, den: 7.0 }],
      cuaRaVao: [],
      khoangMoTuongBao: [
        { canh: 'bac', tu: 7.4, den: 23.6, kieu: 'an' },
        { canh: 'tay', tu: 0, den: 7.2, kieu: 'mo', nhanLoi: '← Sảnh thang Tầng 5' },
        { canh: 'dong', tu: 0, den: 4.4, kieu: 'an' },
        { canh: 'dong', tu: 4.4, den: 7.2, kieu: 'mo', nhanLoi: 'Hành lang · Buồng bệnh →' },
        { canh: 'dong', tu: 7.2, den: 15.8, kieu: 'an' },
        { canh: 'nam', tu: 8.0, den: 12.6, kieu: 'mo', nhanLoi: 'Dãy buồng bệnh Khoa Ngoại' },
        { canh: 'nam', tu: 12.6, den: 23.6, kieu: 'an' },
      ],
      cuaNoiBo: [
        { x1: 2.8, y1: 7.2, x2: 4.4, y2: 7.2, huongMo: 'nam', doiCanh: true, cao: 2.1 },
        { x1: 8.0, y1: 10.6, x2: 8.0, y2: 12.2, huongMo: 'tay', doiCanh: true, cao: 2.1 },
      ],
      noiThat: [
        { loai: 'cau-thang-bo', cx: 5.2, cy: 1.35, w: 3.4, d: 2.1 },
        { loai: 'thang-may', cx: 5.5, cy: 3.35, w: 2.2, d: 1.7, goc: 90 },
        { loai: 'cot-ket-cau', cx: 7.4, cy: 4.4, w: 0.54, d: 0.54 },
        { loai: 'cot-ket-cau', cx: 21.2, cy: 7.2, w: 0.54, d: 0.54 },
        { loai: 'tu-ho-so', cx: 0.95, cy: 10.6, w: 0.85, d: 3.6 },
        { loai: 'ban-hop', cx: 4.1, cy: 14.0, w: 3.4, d: 1.3 },
        { loai: 'tu-thuoc', cx: 9.2, cy: 13.6, w: 2.0, d: 0.95 },
        { loai: 'giuong-benh', cx: 18.0, cy: 8.8, w: 1.85, d: 0.9, goc: -45 },
        { loai: 'giuong-benh', cx: 15.2, cy: 11.6, w: 1.85, d: 0.9, goc: -45 },
      ],
      nhanKhu: [],
      nhanBuongSan: [
        { nhan: 'Thang 2', x: 1.9, y: 1.3, laPhongTrong: true },
        { nhan: 'TM 8', x: 1.9, y: 3.4, laPhongTrong: true },
        { nhan: 'Hành lang Tầng 5', x: 20.6, y: 5.8, laPhongTrong: true },
        { nhan: 'P. Hành chính Khoa Ngoại', x: 4.1, y: 8.3 },
        { nhan: 'Quầy Điều dưỡng Khoa Ngoại', x: 11.4, y: 14.8 },
      ],
      viTriMay: [
        { khopTen: ['hành chính 1'], x: 4.1, y: 9.6, w: 1.9, d: 1.0, huongQuay: 180, kieuBan: 'lanh-dao', congLanCad: 'T5.SW02.12', moTaGocCad: 'Phòng Hành chính Khoa Ngoại | Vị trí 1' },
        { khopTen: ['hành chính 2'], x: 4.1, y: 12.0, w: 1.9, d: 1.0, huongQuay: 0, kieuBan: 'ban-may', congLanCad: 'T5.SW02.13', moTaGocCad: 'Phòng Hành chính Khoa Ngoại | Vị trí 2' },
        { khopTen: ['ngoại 1'], x: 10.6, y: 8.2, w: 1.7, d: 0.94, huongQuay: 0, kieuBan: 'quay', congLanCad: 'T5.SW02.15', moTaGocCad: 'Quầy Khoa ngoại 1' },
        { khopTen: ['ngoại 2'], x: 13.4, y: 8.2, w: 1.7, d: 0.94, huongQuay: 0, kieuBan: 'quay', congLanCad: 'T5.SW02.16', moTaGocCad: 'Quầy Khoa ngoại 2' },
        { khopTen: ['ngoại 3'], x: 16.2, y: 8.2, w: 1.7, d: 0.94, huongQuay: 0, kieuBan: 'quay', congLanCad: 'T5.SW02.17', moTaGocCad: 'Quầy Khoa ngoại 3' },
        { khopTen: ['ngoại 4'], x: 14.8, y: 10.2, w: 1.65, d: 0.92, huongQuay: 135, kieuBan: 'quay', congLanCad: 'T5.SW02.18', moTaGocCad: 'Quầy Khoa ngoại 4 (cánh chéo 45°)' },
        { khopTen: ['ngoại 5'], x: 13.2, y: 11.8, w: 1.65, d: 0.92, huongQuay: 135, kieuBan: 'quay', congLanCad: 'T5.SW02.19', moTaGocCad: 'Quầy Khoa ngoại 5 (cánh chéo 45°)' },
        { khopTen: ['ngoại 6'], x: 11.0, y: 11.2, w: 1.75, d: 0.94, huongQuay: 0, kieuBan: 'quay', congLanCad: 'T5.SW02.10', moTaGocCad: 'Quầy Khoa ngoại 6' },
      ],
    };
  }

  // ================= TẦNG 6 — LIÊN CHUYÊN KHOA (TRÁI) & KHOA NHI (CÁNH PHẢI CHỮ V — KHỚP 1:1 tang-6.webp) =================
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
      rd: 15.8,
      daGiacSan: [
        [0, 0],
        [7.4, 0],
        [7.4, 4.4],
        [23.8, 4.4],
        [23.8, 7.2],
        [21.4, 7.2],
        [12.8, 15.8],
        [0, 15.8],
      ],
      tuongNgoaiBoSung: [
        { x1: 7.4, y1: 4.4, x2: 23.8, y2: 4.4, canh: 'bac' },
        { x1: 7.4, y1: 0, x2: 7.4, y2: 4.4, canh: 'dong' },
        { x1: 21.4, y1: 7.2, x2: 23.8, y2: 7.2, canh: 'nam' },
        { x1: 21.4, y1: 7.2, x2: 12.8, y2: 15.8, canh: 'nam', coCuaSo: true, nhanLoi: 'Mặt ngoài cánh V 45°' },
      ],
      trucCadPhong: 'Trục 11–14 | C–F (Tầng 6 | Khoa Nhi | Phòng Sơ sinh)',
      huongHanhLang: 'Đối diện Cầu thang bộ 2 & Thang máy 8 qua hành lang chính | Khu Nôi & Phòng Sơ sinh ngăn kính bên Tây | Quầy Khoa Nhi 45° bên Đông',
      loaiSan: 'vo-trung',
      vachNoiBo: [
        // Khu Nôi & Phòng Sơ sinh bên Tây (Y = 7.2..15.8)
        { x1: 0.2, y1: 7.2, x2: 7.4, y2: 7.2, cao: 2.4, loai: 'kinh' },
        { x1: 9.0, y1: 7.2, x2: 10.6, y2: 7.2, cao: 2.4, loai: 'kinh' },
        { x1: 5.8, y1: 7.2, x2: 5.8, y2: 15.6, cao: 2.35, loai: 'kinh' },
        { x1: 10.6, y1: 7.2, x2: 10.6, y2: 11.4, cao: 2.4, loai: 'kinh' },
        { x1: 10.6, y1: 13.0, x2: 10.6, y2: 15.6, cao: 2.4, loai: 'kinh' },
        // Quầy Điều dưỡng trực Khoa Nhi góc 45° bên Đông
        { x1: 11.8, y1: 7.2, x2: 19.2, y2: 7.2, cao: 1.12, loai: 'quay' },
        { x1: 19.2, y1: 7.2, x2: 13.2, y2: 13.2, cao: 1.12, loai: 'quay' },
      ],
      cuaSo: [
        { canh: 'nam', tu: 1.0, den: 5.0 },
        { canh: 'nam', tu: 6.6, den: 9.8 },
      ],
      cuaRaVao: [],
      khoangMoTuongBao: [
        { canh: 'bac', tu: 7.4, den: 23.8, kieu: 'an' },
        { canh: 'tay', tu: 0, den: 7.2, kieu: 'mo', nhanLoi: '← Sảnh thang Tầng 6' },
        { canh: 'dong', tu: 0, den: 4.4, kieu: 'an' },
        { canh: 'dong', tu: 4.4, den: 7.2, kieu: 'mo', nhanLoi: 'Hành lang · Buồng bệnh →' },
        { canh: 'dong', tu: 7.2, den: 15.8, kieu: 'an' },
        { canh: 'nam', tu: 10.6, den: 12.8, kieu: 'mo', nhanLoi: 'Dãy buồng bệnh Khoa Nhi' },
        { canh: 'nam', tu: 12.8, den: 23.8, kieu: 'an' },
      ],
      cuaNoiBo: [
        { x1: 7.4, y1: 7.2, x2: 9.0, y2: 7.2, huongMo: 'nam', doiCanh: true, cao: 2.1 },
        { x1: 10.6, y1: 11.4, x2: 10.6, y2: 13.0, huongMo: 'tay', doiCanh: true, cao: 2.1 },
      ],
      noiThat: [
        { loai: 'cau-thang-bo', cx: 5.2, cy: 1.35, w: 3.4, d: 2.1 },
        { loai: 'thang-may', cx: 5.5, cy: 3.35, w: 2.2, d: 1.7, goc: 90 },
        { loai: 'cot-ket-cau', cx: 7.4, cy: 4.4, w: 0.54, d: 0.54 },
        { loai: 'cot-ket-cau', cx: 21.4, cy: 7.2, w: 0.54, d: 0.54 },
        { loai: 'giuong-benh', cx: 3.0, cy: 8.8, w: 1.8, d: 0.95 },
        { loai: 'giuong-benh', cx: 3.0, cy: 11.2, w: 1.8, d: 0.95 },
        { loai: 'giuong-benh', cx: 3.0, cy: 13.6, w: 1.8, d: 0.95 },
        { loai: 'tu-thuoc', cx: 11.8, cy: 13.6, w: 1.8, d: 0.95 },
        { loai: 'giuong-benh', cx: 18.2, cy: 8.9, w: 1.85, d: 0.9, goc: -45 },
        { loai: 'giuong-benh', cx: 15.6, cy: 11.5, w: 1.85, d: 0.9, goc: -45 },
      ],
      nhanKhu: [],
      nhanBuongSan: [
        { nhan: 'Thang 2', x: 1.9, y: 1.3, laPhongTrong: true },
        { nhan: 'TM 8', x: 1.9, y: 3.4, laPhongTrong: true },
        { nhan: 'Hành lang Tầng 6', x: 20.8, y: 5.8, laPhongTrong: true },
        { nhan: 'Nôi | Lồng ấp Sơ sinh', x: 3.0, y: 15.0 },
        { nhan: 'Phòng Sơ sinh', x: 8.2, y: 15.0 },
        { nhan: 'Quầy Khoa Nhi', x: 14.2, y: 14.7 },
      ],
      viTriMay: [
        { khopTen: ['sơ sinh'], x: 8.2, y: 11.0, w: 1.95, d: 1.05, huongQuay: -90, kieuBan: 'quay', congLanCad: 'T6.SW02.19', moTaGocCad: 'Phòng Sơ sinh | Bàn theo dõi sát vách kính' },
        { khopTen: ['nhi 1', '1'], x: 13.2, y: 8.2, w: 1.75, d: 0.95, huongQuay: 0, kieuBan: 'quay', congLanCad: 'T6.SW02.15', moTaGocCad: 'Quầy Khoa Nhi 1' },
        { khopTen: ['nhi 2', '2'], x: 16.4, y: 8.2, w: 1.75, d: 0.95, huongQuay: 0, kieuBan: 'quay', congLanCad: 'T6.SW02.16', moTaGocCad: 'Quầy Khoa Nhi 2' },
        { khopTen: ['nhi 3', '3'], x: 15.6, y: 10.0, w: 1.7, d: 0.92, huongQuay: 135, kieuBan: 'quay', congLanCad: 'T6.SW02.17', moTaGocCad: 'Quầy Khoa Nhi 3 (cánh chéo 45°)' },
        { khopTen: ['nhi 4', '4'], x: 14.0, y: 11.6, w: 1.7, d: 0.92, huongQuay: 135, kieuBan: 'quay', congLanCad: 'T6.SW02.18', moTaGocCad: 'Quầy Khoa Nhi 4 (cánh chéo 45°)' },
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
        cuaRaVao: [],
        khoangMoTuongBao: [
          { canh: 'nam', kieu: 'mo', nhanLoi: 'Sảnh chính Tầng 1' },
          { canh: 'tay', kieu: 'mo', nhanLoi: '← Cầu thang 5' },
          { canh: 'dong', kieu: 'mo', nhanLoi: 'Sảnh đón tiếp →' },
        ],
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
      rw: 22.0,
      rd: 15.2,
      daGiacSan: [
        [0, 4.0],
        [15.8, 4.0],
        [15.8, 0],
        [22.0, 0],
        [22.0, 15.2],
        [10.0, 15.2],
        [1.6, 6.8],
        [0, 6.8],
      ],
      tuongNgoaiBoSung: [
        { x1: 0, y1: 4.0, x2: 15.8, y2: 4.0, canh: 'bac' },
        { x1: 15.8, y1: 4.0, x2: 15.8, y2: 0, canh: 'tay' },
        { x1: 0, y1: 6.8, x2: 1.6, y2: 6.8, canh: 'nam' },
        { x1: 1.6, y1: 6.8, x2: 10.0, y2: 15.2, canh: 'nam', loai: 'kinh', nhanLoi: 'Mặt kính cánh V 45°' },
      ],
      trucCadPhong: 'Trục 6–10 | C–F (Tầng 7 | Cánh Trái Trung tâm Thẩm mỹ DNC - La Ratio)',
      huongHanhLang: 'Đối diện Thang máy 4–5 & Sảnh thang Tầng 7 | Quầy lễ tân Thẩm mỹ 3 vị trí | Phòng tư vấn & sảnh đón khách sang trọng',
      loaiSan: 'go-lanh-dao',
      vachNoiBo: [
        // Quầy lễ tân thẩm mỹ đối diện hành lang chính Tầng 7
        { x1: 4.6, y1: 7.0, x2: 14.4, y2: 7.0, cao: 1.12, loai: 'quay' },
        // Phòng tư vấn riêng ngăn kính bên Đông (giáp lõi trung tâm)
        { x1: 15.2, y1: 7.0, x2: 15.2, y2: 11.4, cao: 2.45, loai: 'kinh' },
        { x1: 15.2, y1: 13.0, x2: 15.2, y2: 15.0, cao: 2.45, loai: 'kinh' },
        { x1: 15.2, y1: 7.0, x2: 17.0, y2: 7.0, cao: 2.45, loai: 'kinh' },
        { x1: 18.6, y1: 7.0, x2: 21.8, y2: 7.0, cao: 2.45, loai: 'kinh' },
      ],
      cuaSo: [{ canh: 'nam', tu: 16.0, den: 21.2 }],
      cuaRaVao: [],
      khoangMoTuongBao: [
        { canh: 'bac', tu: 0, den: 15.8, kieu: 'an' },
        { canh: 'tay', tu: 0, den: 4.0, kieu: 'an' },
        { canh: 'tay', tu: 4.0, den: 6.8, kieu: 'mo', nhanLoi: '← Khu Phẫu thuật · Điều trị thẩm mỹ' },
        { canh: 'tay', tu: 6.8, den: 15.2, kieu: 'an' },
        { canh: 'dong', tu: 0, den: 7.0, kieu: 'mo', nhanLoi: 'Sảnh thang Tầng 7 →' },
        { canh: 'nam', tu: 0, den: 10.0, kieu: 'an' },
        { canh: 'nam', tu: 10.0, den: 15.2, kieu: 'mo', nhanLoi: 'Khu chăm sóc da 45°' },
      ],
      cuaNoiBo: [
        { x1: 17.0, y1: 7.0, x2: 18.6, y2: 7.0, huongMo: 'nam', doiCanh: true, cao: 2.1 },
        { x1: 15.2, y1: 11.4, x2: 15.2, y2: 13.0, huongMo: 'dong', doiCanh: true, cao: 2.1 },
      ],
      noiThat: [
        { loai: 'thang-may', cx: 17.5, cy: 1.15, w: 2.0, d: 1.65, goc: -90 },
        { loai: 'thang-may', cx: 17.5, cy: 2.95, w: 2.0, d: 1.65, goc: -90 },
        { loai: 'cot-ket-cau', cx: 15.8, cy: 4.0, w: 0.54, d: 0.54 },
        { loai: 'cot-ket-cau', cx: 1.6, cy: 6.8, w: 0.54, d: 0.54 },
        { loai: 'sofa', cx: 6.8, cy: 10.0, w: 3.2, d: 1.0, goc: 45 },
        { loai: 'sofa', cx: 11.8, cy: 12.6, w: 3.8, d: 1.05 },
        { loai: 'ban-hop', cx: 18.6, cy: 11.2, w: 3.4, d: 1.5 },
        { loai: 'cay-xanh', cx: 14.2, cy: 14.0, w: 0.85, d: 0.85 },
        { loai: 'tu-thuoc', cx: 21.1, cy: 8.6, w: 0.85, d: 2.6 },
      ],
      nhanKhu: [],
      nhanBuongSan: [
        { nhan: 'Thang máy 4–5', x: 20.2, y: 4.3, laPhongTrong: true },
        { nhan: 'Hành lang Tầng 7', x: 3.6, y: 5.4, laPhongTrong: true },
        { nhan: 'Sảnh đón tiếp Thẩm mỹ La Ratio', x: 10.8, y: 14.3 },
        { nhan: 'P. Tư vấn thẩm mỹ', x: 18.6, y: 14.3, laPhongTrong: true },
      ],
      viTriMay: [
        { khopTen: ['1'], x: 6.4, y: 8.1, w: 2.0, d: 1.05, huongQuay: 0, kieuBan: 'quay', congLanCad: 'T7.SW02.02', moTaGocCad: 'Quầy Trung tâm Thẩm mỹ | Vị trí 1 hướng hành lang đón khách' },
        { khopTen: ['2'], x: 9.6, y: 8.1, w: 2.0, d: 1.05, huongQuay: 0, kieuBan: 'quay', congLanCad: 'T7.SW02.03', moTaGocCad: 'Quầy Trung tâm Thẩm mỹ | Vị trí 2 trung tâm lễ tân' },
        { khopTen: ['3'], x: 12.8, y: 8.1, w: 2.0, d: 1.05, huongQuay: 0, kieuBan: 'quay', congLanCad: 'T7.SW02.04', moTaGocCad: 'Quầy Trung tâm Thẩm mỹ | Vị trí 3 tư vấn chuyên môn' },
      ],
    };
  }

  if (maKhoaPhong === 'DNTNT') {
    return {
      rw: 23.4,
      rd: 15.6,
      daGiacSan: [
        [0, 0],
        [7.2, 0],
        [7.2, 4.2],
        [23.4, 4.2],
        [23.4, 7.0],
        [21.2, 7.0],
        [12.6, 15.6],
        [0, 15.6],
      ],
      tuongNgoaiBoSung: [
        { x1: 7.2, y1: 4.2, x2: 23.4, y2: 4.2, canh: 'bac' },
        { x1: 7.2, y1: 0, x2: 7.2, y2: 4.2, canh: 'dong' },
        { x1: 21.2, y1: 7.0, x2: 23.4, y2: 7.0, canh: 'nam' },
        { x1: 21.2, y1: 7.0, x2: 12.6, y2: 15.6, canh: 'nam', coCuaSo: true, nhanLoi: 'Mặt ngoài cánh V 45°' },
      ],
      trucCadPhong: 'Trục 11–15 | C–F (Tầng 7 | Cánh Phải Đơn vị Thận nhân tạo)',
      huongHanhLang: 'Đối diện Cầu thang bộ 2 & Thang máy 8 qua hành lang chính | P. Khám Bác sĩ & Hành chính bên Tây | Quầy trực & Giường lọc máu cánh V 45° bên Đông',
      loaiSan: 'vo-trung',
      vachNoiBo: [
        // Phòng Khám Bác sĩ (trên) & Hành chính Thận (dưới) bên Tây (X = 0..7.6)
        { x1: 0.2, y1: 7.0, x2: 3.0, y2: 7.0, cao: 2.45, loai: 'vach' },
        { x1: 4.6, y1: 7.0, x2: 7.6, y2: 7.0, cao: 2.45, loai: 'vach' },
        { x1: 7.6, y1: 7.0, x2: 7.6, y2: 9.0, cao: 2.45, loai: 'kinh' },
        { x1: 7.6, y1: 10.4, x2: 7.6, y2: 13.0, cao: 2.45, loai: 'kinh' },
        { x1: 7.6, y1: 14.4, x2: 7.6, y2: 15.4, cao: 2.45, loai: 'kinh' },
        { x1: 0.2, y1: 11.4, x2: 7.6, y2: 11.4, cao: 2.45, loai: 'vach' },
        // Quầy Điều dưỡng trực Thận nhân tạo tại góc cánh V 45° quan sát trực diện giường lọc máu
        { x1: 9.0, y1: 7.2, x2: 16.4, y2: 7.2, cao: 1.12, loai: 'quay' },
        { x1: 16.4, y1: 7.2, x2: 12.2, y2: 11.4, cao: 1.12, loai: 'quay' },
      ],
      cuaSo: [{ canh: 'nam', tu: 1.2, den: 6.6 }],
      cuaRaVao: [],
      khoangMoTuongBao: [
        { canh: 'bac', tu: 7.2, den: 23.4, kieu: 'an' },
        { canh: 'tay', tu: 0, den: 7.0, kieu: 'mo', nhanLoi: '← Sảnh thang Tầng 7' },
        { canh: 'dong', tu: 0, den: 4.2, kieu: 'an' },
        { canh: 'dong', tu: 4.2, den: 7.0, kieu: 'mo', nhanLoi: 'Hành lang · Khu lọc máu →' },
        { canh: 'dong', tu: 7.0, den: 15.6, kieu: 'an' },
        { canh: 'nam', tu: 7.6, den: 12.6, kieu: 'mo', nhanLoi: 'Khu giường lọc máu 45°' },
        { canh: 'nam', tu: 12.6, den: 23.4, kieu: 'an' },
      ],
      cuaNoiBo: [
        { x1: 3.0, y1: 7.0, x2: 4.6, y2: 7.0, huongMo: 'nam', doiCanh: true, cao: 2.1 },
        { x1: 7.6, y1: 9.0, x2: 7.6, y2: 10.4, huongMo: 'tay', cao: 2.1 },
        { x1: 7.6, y1: 13.0, x2: 7.6, y2: 14.4, huongMo: 'tay', cao: 2.1 },
      ],
      noiThat: [
        { loai: 'cau-thang-bo', cx: 5.0, cy: 1.3, w: 3.2, d: 2.0 },
        { loai: 'thang-may', cx: 5.3, cy: 3.2, w: 2.1, d: 1.65, goc: 90 },
        { loai: 'cot-ket-cau', cx: 7.2, cy: 4.2, w: 0.54, d: 0.54 },
        { loai: 'cot-ket-cau', cx: 21.2, cy: 7.0, w: 0.54, d: 0.54 },
        // 3 giường lọc máu dọc mặt vát 45° sáng tự nhiên + tủ thuốc
        { loai: 'giuong-benh', cx: 18.2, cy: 8.7, w: 1.85, d: 0.9, goc: -45 },
        { loai: 'giuong-benh', cx: 15.8, cy: 11.1, w: 1.85, d: 0.9, goc: -45 },
        { loai: 'giuong-benh', cx: 13.4, cy: 13.5, w: 1.85, d: 0.9, goc: -45 },
        { loai: 'tu-thuoc', cx: 9.4, cy: 13.4, w: 2.2, d: 0.95 },
        { loai: 'tu-ho-so', cx: 0.95, cy: 9.2, w: 0.85, d: 2.6 },
      ],
      nhanKhu: [],
      nhanBuongSan: [
        { nhan: 'Thang 2', x: 1.8, y: 1.2, laPhongTrong: true },
        { nhan: 'TM 8', x: 1.8, y: 3.2, laPhongTrong: true },
        { nhan: 'Hành lang Tầng 7', x: 19.6, y: 5.6, laPhongTrong: true },
        { nhan: 'P. Khám Bác sĩ', x: 4.0, y: 10.6 },
        { nhan: 'Hành chính Thận', x: 4.0, y: 14.9 },
        { nhan: 'Quầy trực & Giường lọc máu', x: 11.6, y: 14.8 },
      ],
      viTriMay: [
        { khopTen: ['thận 1'], x: 10.8, y: 8.3, w: 1.9, d: 1.0, huongQuay: 0, kieuBan: 'quay', congLanCad: 'T7.SW02.27', moTaGocCad: 'Quầy Thận nhân tạo 1 | Quan sát hành lang & khu lọc máu' },
        { khopTen: ['thận 2'], x: 13.4, y: 9.2, w: 1.85, d: 1.0, huongQuay: 135, kieuBan: 'quay', congLanCad: 'T7.SW02.28', moTaGocCad: 'Quầy Thận nhân tạo 2 | Quan sát trực diện dãy giường lọc máu 45°' },
        { khopTen: ['bác sĩ'], x: 4.1, y: 9.0, w: 2.0, d: 1.05, huongQuay: 180, kieuBan: 'lanh-dao', congLanCad: 'T7.SW02.29', moTaGocCad: 'Phòng khám bác sĩ Thận nhân tạo' },
        { khopTen: ['hành chính'], x: 4.1, y: 13.2, w: 2.0, d: 1.05, huongQuay: 0, kieuBan: 'ban-may', congLanCad: 'T7.SW02.30', moTaGocCad: 'Bàn Hành chính Thận nhân tạo' },
      ],
    };
  }

  // ================= TẦNG 8 — CHỦ TỊCH HĐT & BAN TRỢ LÝ / PHÒNG HỌP HĐQT (KHỚP 1:1 tang-8.webp) =================
  if (maKhoaPhong === 'CTY') {
    return {
      rw: 18.0,
      rd: 12.5,
      trucCadPhong: 'Trục 5–6 | E–D (Tầng 8 | Góc Tây-Nam | Phòng Chủ tịch HĐQT)',
      huongHanhLang: 'Cửa đôi mở lên Hành lang chính Tầng 8 (Bắc, gần Thang 1) | 2 mặt cửa sổ sáng Tây & Nam | Bàn điều hành & bàn họp HĐQT',
      loaiSan: 'go-lanh-dao',
      vachNoiBo: [],
      cuaSo: [
        { canh: 'nam', tu: 1.8, den: 7.4 },
        { canh: 'nam', tu: 10.4, den: 16.2 },
        { canh: 'tay', tu: 2.0, den: 9.8 },
      ],
      cuaRaVao: [{ canh: 'bac', viTri: 2.2, rong: 1.8, nhan: '↑ Hành lang chính · Thang 1' }],
      noiThat: [
        { loai: 'tu-ho-so', cx: 17.1, cy: 6.0, w: 0.85, d: 5.2 },
        { loai: 'ban-hop', cx: 5.2, cy: 7.8, w: 5.2, d: 1.9 },
        { loai: 'sofa', cx: 13.0, cy: 10.0, w: 3.4, d: 1.1 },
        { loai: 'cay-xanh', cx: 1.2, cy: 11.2, w: 0.95, d: 0.95 },
        { loai: 'cay-xanh', cx: 16.8, cy: 1.3, w: 0.95, d: 0.95 },
      ],
      nhanKhu: [],
      nhanBuongSan: [
        { nhan: 'Phòng Chủ tịch Hội đồng Trường', x: 11.8, y: 2.2 },
        { nhan: 'Bàn họp Hội đồng Quản trị', x: 5.2, y: 11.1 },
      ],
      viTriMay: [
        { x: 11.8, y: 5.2, w: 3.0, d: 1.45, huongQuay: 0, kieuBan: 'lanh-dao', congLanCad: 'T8.SW02.19', moTaGocCad: 'Trung tâm Phòng Chủ tịch HĐT | Bàn gỗ lớn hướng ra cửa chính & bàn họp HĐQT' },
      ],
    };
  }

  if (maKhoaPhong === 'BTLCC') {
    return {
      rw: 18.0,
      rd: 12.5,
      trucCadPhong: 'Trục 8–9 | F–E (Tầng 8 | Cánh Tây-Bắc sát Sảnh thang | Ban Trợ lý & Phòng Họp HĐQT)',
      huongHanhLang: 'Cửa đôi mở xuống Hành lang chính & Sảnh thang Tầng 8 (Nam) | Cửa sổ mặt Bắc | Bàn Cố vấn, Trợ lý & Khu tiếp khách',
      loaiSan: 'go-lanh-dao',
      vachNoiBo: [],
      cuaSo: [
        { canh: 'bac', tu: 2.0, den: 7.4 },
        { canh: 'bac', tu: 10.6, den: 16.0 },
      ],
      cuaRaVao: [{ canh: 'nam', viTri: 8.1, rong: 1.8, nhan: '↓ Hành lang chính · Sảnh thang T8' }],
      noiThat: [
        { loai: 'tu-ho-so', cx: 9.0, cy: 0.9, w: 4.8, d: 0.8 },
        { loai: 'ban-hop', cx: 4.2, cy: 8.4, w: 4.8, d: 1.8 },
        { loai: 'sofa', cx: 14.0, cy: 8.4, w: 3.4, d: 1.1 },
        { loai: 'cay-xanh', cx: 1.2, cy: 1.2, w: 0.95, d: 0.95 },
        { loai: 'cay-xanh', cx: 16.8, cy: 1.2, w: 0.95, d: 0.95 },
      ],
      nhanKhu: [],
      nhanBuongSan: [
        { nhan: 'Ban Trợ lý & Cố vấn Y khoa', x: 9.0, y: 5.5 },
        { nhan: 'Khu họp giao ban HĐQT', x: 4.2, y: 11.2 },
      ],
      viTriMay: [
        { khopTen: ['1'], x: 4.8, y: 3.2, w: 2.3, d: 1.2, huongQuay: 180, kieuBan: 'lanh-dao', congLanCad: 'T8.SW02.25', moTaGocCad: 'Ban Trợ lý & Cố vấn Y khoa | Bàn 1 sát cửa sổ Bắc' },
        { khopTen: ['2'], x: 13.2, y: 3.2, w: 2.3, d: 1.2, huongQuay: 180, kieuBan: 'lanh-dao', congLanCad: 'T8.SW02.26', moTaGocCad: 'Ban Trợ lý & Cố vấn Y khoa | Bàn 2 sát cửa sổ Bắc' },
      ],
    };
  }

  if (maKhoaPhong === 'PTT') {
    return {
      rw: 14.4,
      rd: 15.2,
      trucCadPhong: 'Trục 9.7–10.5 | E–D (Tầng 2 | Dải Nam sát bên trái Phòng CNTT & Server)',
      huongHanhLang:
        'Khớp bảng Tầng 2 | Cửa chính góc Bắc-Đông mở lên Hành lang Khu Hành chính | Dãy Trái áp tường Tây: Hành chính 1, 2, 3 | Dãy Phải áp tường Đông: Trưởng phòng & Phó phòng | Lối đi giữa thoáng rộng',
      loaiSan: 'gach-y-te',
      vachNoiBo: [],
      cuaSo: [{ canh: 'nam', tu: 1.8, den: 12.6 }],
      cuaRaVao: [{ canh: 'bac', viTri: 11.2, rong: 1.6, nhan: '↑ Hành lang Khu Hành chính' }],
      noiThat: [
        { loai: 'tu-ho-so', cx: 10.6, cy: 14.25, w: 4.4, d: 0.85 },
        { loai: 'cay-xanh', cx: 1.05, cy: 1.05, w: 0.85, d: 0.85 },
      ],
      nhanKhu: [],
      nhanBuongSan: [
        { nhan: 'Phòng Truyền thông', x: 7.2, y: 8.2, laPhongTrong: true },
      ],
      viTriMay: [
        // Dãy tường Tây (bên trái): 3 bàn máy thẳng hàng (Hành chính 1, Hành chính 2, Hành chính 3)
        { khopTen: ['hành chính 1', 'máy 1', 'm01'], x: 2.9, y: 3.8, w: 2.05, d: 1.05, huongQuay: 90, kieuBan: 'ban-may', congLanCad: 'T2.SW02.23', moTaGocCad: 'Dãy tường Tây phía trên | Bàn làm việc Hành chính 1' },
        { khopTen: ['hành chính 2', 'máy 2', 'm02'], x: 2.9, y: 7.8, w: 2.05, d: 1.05, huongQuay: 90, kieuBan: 'ban-may', congLanCad: 'T2.SW02.24', moTaGocCad: 'Dãy tường Tây ở giữa | Bàn làm việc Hành chính 2' },
        { khopTen: ['hành chính 3', 'máy 3', 'm03'], x: 2.9, y: 11.6, w: 2.05, d: 1.05, huongQuay: 90, kieuBan: 'ban-may', congLanCad: 'T2.SW02.25', moTaGocCad: 'Dãy tường Tây cuối phòng | Bàn làm việc Hành chính 3' },
        // Dãy tường Đông (bên phải đối diện qua lối đi giữa): Phó phòng trên, Trưởng phòng dưới
        { khopTen: ['phó phòng'], x: 11.4, y: 6.2, w: 2.05, d: 1.1, huongQuay: -90, kieuBan: 'lanh-dao', congLanCad: 'T2.SW02.22', moTaGocCad: 'Dãy tường Đông phía trên | Bàn Phó phòng Truyền thông' },
        { khopTen: ['trưởng phòng'], x: 11.4, y: 10.6, w: 2.15, d: 1.15, huongQuay: -90, kieuBan: 'lanh-dao', congLanCad: 'T2.SW02.21', moTaGocCad: 'Dãy tường Đông phía dưới | Bàn Trưởng phòng Truyền thông' },
      ],
    };
  }

  // ================= TẦNG 9 — NHÀ HÀNG / CĂN TIN, NHÀ HÀNG VIP & KHU BẾP (KHỚP 1:1 tang-9.webp: T9.SW02.02) =================
  if (maKhoaPhong === 'TDD') {
    return {
      rw: 27.2,
      rd: 15.6,
      trucCadPhong: 'Trục 11–15.5 | D–F (Tầng 9 | Nhà hàng / Căn tin, Nhà hàng VIP & Khu Bếp)',
      huongHanhLang: 'Hành lang chính giữa nối Sảnh thang & Hội trường | Bắc: Thang 2, TM 8, VS, Nhà hàng VIP & Khu Bếp | Nam: Nhà hàng/Căn tin (T9.SW02.02 sát cửa đôi Tây-Bắc), TM 9 & Kho',
      loaiSan: 'gach-y-te',
      vachNoiBo: [
        // Dãy Bắc hành lang (Y = 0..6.2): Thang 2 + TM 8 | VS | Nhà hàng VIP | Khu Bếp
        { x1: 6.4, y1: 0.2, x2: 6.4, y2: 6.2, cao: 2.5, loai: 'vach' },
        { x1: 9.8, y1: 0.2, x2: 9.8, y2: 6.2, cao: 2.5, loai: 'vach' },
        { x1: 19.4, y1: 0.2, x2: 19.4, y2: 6.2, cao: 2.5, loai: 'vach' },
        // Tường mặt hành lang phía Bắc (Y = 6.2) chừa cửa P. Đệm, VS, Nhà hàng VIP & cửa vào Khu Bếp
        { x1: 0.2, y1: 6.2, x2: 1.6, y2: 6.2, cao: 2.5, loai: 'vach' },
        { x1: 3.0, y1: 6.2, x2: 7.4, y2: 6.2, cao: 2.5, loai: 'vach' },
        { x1: 8.6, y1: 6.2, x2: 13.6, y2: 6.2, cao: 2.5, loai: 'vach' },
        { x1: 15.4, y1: 6.2, x2: 19.4, y2: 6.2, cao: 2.5, loai: 'vach' },
        // Tường mặt hành lang phía Nam (Y = 8.2) vào Nhà hàng / Căn tin (2 cửa đôi chuẩn tang-9.webp) & Khu Bếp
        { x1: 0.2, y1: 8.2, x2: 4.6, y2: 8.2, cao: 2.5, loai: 'vach' },
        { x1: 6.4, y1: 8.2, x2: 13.6, y2: 8.2, cao: 2.5, loai: 'vach' },
        { x1: 15.4, y1: 8.2, x2: 20.2, y2: 8.2, cao: 2.5, loai: 'vach' },
        { x1: 21.8, y1: 8.2, x2: 27.0, y2: 8.2, cao: 2.5, loai: 'vach' },
        // Vách ngăn Nhà hàng / Căn tin với Sảnh thang phụ (Thang máy 9) & Kho phía Đông
        { x1: 21.6, y1: 8.2, x2: 21.6, y2: 9.4, cao: 2.5, loai: 'vach' },
        { x1: 21.6, y1: 11.0, x2: 21.6, y2: 15.4, cao: 2.5, loai: 'vach' },
        { x1: 21.6, y1: 12.6, x2: 23.0, y2: 12.6, cao: 2.5, loai: 'vach' },
        { x1: 24.4, y1: 12.6, x2: 27.0, y2: 12.6, cao: 2.5, loai: 'vach' },
        // Quầy thu ngân Căn tin tại góc Tây-Bắc (T9.SW02.02)
        { x1: 0.6, y1: 11.0, x2: 4.1, y2: 11.0, cao: 1.12, loai: 'quay' },
      ],
      cuaSo: [
        { canh: 'bac', tu: 10.6, den: 18.6 },
        { canh: 'bac', tu: 20.2, den: 26.2 },
        { canh: 'nam', tu: 1.4, den: 20.6 },
      ],
      cuaRaVao: [],
      khoangMoTuongBao: [
        { canh: 'tay', tu: 6.2, den: 8.2, kieu: 'mo', nhanLoi: '← Sảnh thang · Hội trường' },
      ],
      cuaNoiBo: [
        { x1: 1.6, y1: 6.2, x2: 3.0, y2: 6.2, huongMo: 'bac', cao: 2.1 },
        { x1: 7.4, y1: 6.2, x2: 8.6, y2: 6.2, huongMo: 'bac', cao: 2.05 },
        { x1: 13.6, y1: 6.2, x2: 15.4, y2: 6.2, huongMo: 'bac', doiCanh: true, cao: 2.15 },
        { x1: 4.6, y1: 8.2, x2: 6.4, y2: 8.2, huongMo: 'nam', doiCanh: true, cao: 2.15 },
        { x1: 13.6, y1: 8.2, x2: 15.4, y2: 8.2, huongMo: 'nam', doiCanh: true, cao: 2.15 },
        { x1: 20.2, y1: 8.2, x2: 21.8, y2: 8.2, huongMo: 'bac', doiCanh: true, cao: 2.15 },
        { x1: 21.6, y1: 9.4, x2: 21.6, y2: 11.0, huongMo: 'dong', doiCanh: true, cao: 2.1 },
        { x1: 23.0, y1: 12.6, x2: 24.4, y2: 12.6, huongMo: 'nam', cao: 2.1 },
      ],
      noiThat: [
        // Lõi Cầu thang bộ 2 & Thang máy 8 phía Tây-Bắc + Thang máy 9 phía Đông-Nam chuẩn tang-9.webp
        { loai: 'cau-thang-bo', cx: 4.3, cy: 1.5, w: 3.4, d: 2.2 },
        { loai: 'thang-may', cx: 4.6, cy: 4.35, w: 2.2, d: 1.9, goc: 90 },
        { loai: 'thang-may', cx: 25.5, cy: 10.4, w: 2.1, d: 1.9, goc: 90 },
        // Nhà hàng VIP phía Bắc (4 bàn ăn)
        { loai: 'ban-can-tin', cx: 12.2, cy: 2.0, w: 1.85, d: 1.85 },
        { loai: 'ban-can-tin', cx: 16.8, cy: 2.0, w: 1.85, d: 1.85 },
        { loai: 'ban-can-tin', cx: 12.2, cy: 4.5, w: 1.85, d: 1.85 },
        { loai: 'ban-can-tin', cx: 16.8, cy: 4.5, w: 1.85, d: 1.85 },
        // Khu Bếp Dinh dưỡng phía Đông-Bắc (đảo bếp inox)
        { loai: 'ban-lab', cx: 23.2, cy: 2.3, w: 4.6, d: 1.5 },
        { loai: 'ban-lab', cx: 23.2, cy: 5.5, w: 4.6, d: 1.5 },
        // Nhà hàng / Căn tin phía Nam (7 cụm bàn ăn chuẩn tang-9.webp)
        { loai: 'ban-can-tin', cx: 8.6, cy: 10.6, w: 1.85, d: 1.85 },
        { loai: 'ban-can-tin', cx: 12.6, cy: 10.6, w: 1.85, d: 1.85 },
        { loai: 'ban-can-tin', cx: 17.6, cy: 10.6, w: 1.85, d: 1.85 },
        { loai: 'ban-can-tin', cx: 5.2, cy: 13.5, w: 1.85, d: 1.85 },
        { loai: 'ban-can-tin', cx: 9.6, cy: 13.5, w: 1.85, d: 1.85 },
        { loai: 'ban-can-tin', cx: 14.2, cy: 13.5, w: 1.85, d: 1.85 },
        { loai: 'ban-can-tin', cx: 18.6, cy: 13.5, w: 1.85, d: 1.85 },
        { loai: 'tu-ho-so', cx: 25.4, cy: 14.3, w: 2.4, d: 0.9 },
        { loai: 'cot-ket-cau', cx: 10.0, cy: 8.2, w: 0.5, d: 0.5 },
      ],
      nhanKhu: [],
      nhanBuongSan: [
        { nhan: 'Thang 2 | TM 8', x: 1.45, y: 4.4, laPhongTrong: true },
        { nhan: 'Vệ sinh', x: 8.1, y: 3.1, laPhongTrong: true },
        { nhan: 'Nhà hàng VIP', x: 14.5, y: 3.2, laPhongTrong: true },
        { nhan: 'Khu Bếp Dinh dưỡng', x: 23.2, y: 3.9, laPhongTrong: true },
        { nhan: 'Hành lang Tầng 9', x: 10.4, y: 7.2, laPhongTrong: true },
        { nhan: 'Nhà hàng | Căn tin Tầng 9', x: 11.4, y: 15.0 },
        { nhan: 'TM 9 | Kho', x: 23.6, y: 14.6, laPhongTrong: true },
      ],
      viTriMay: [
        { x: 2.3, y: 9.6, w: 2.1, d: 1.1, huongQuay: 180, kieuBan: 'quay', congLanCad: 'T9.SW02.02', moTaGocCad: 'Góc Tây-Bắc Nhà hàng / Căn tin sát cửa đôi hành lang (đúng tọa độ ổ mạng T9.SW02.02)' },
      ],
    };
  }

  // ================= TẦNG 8 CÁNH PHẢI — KHOA Y HỌC CỔ TRUYỀN & PHCN (KHỚP 1:1 tang-8.webp) =================
  if (maKhoaPhong === 'KPH') {
    return {
      rw: 23.2,
      rd: 15.6,
      daGiacSan: [
        [0, 0],
        [7.2, 0],
        [7.2, 4.2],
        [23.2, 4.2],
        [23.2, 6.8],
        [21.0, 6.8],
        [12.2, 15.6],
        [0, 15.6],
      ],
      tuongNgoaiBoSung: [
        { x1: 7.2, y1: 4.2, x2: 23.2, y2: 4.2, canh: 'bac' },
        { x1: 7.2, y1: 0, x2: 7.2, y2: 4.2, canh: 'dong' },
        { x1: 21.0, y1: 6.8, x2: 23.2, y2: 6.8, canh: 'nam' },
        { x1: 21.0, y1: 6.8, x2: 12.2, y2: 15.6, canh: 'nam', coCuaSo: true, nhanLoi: 'Mặt ngoài cánh V 45°' },
      ],
      trucCadPhong: 'Trục 11–14 | C–F (Tầng 8 | Cánh Phải | Khoa YHCT & PHCN)',
      huongHanhLang: 'Đối diện Cầu thang bộ 2 & Thang máy 8 qua hành lang chính | P. Khám YHCT 1 bên Tây | Quầy tiếp nhận & Khu Khám YHCT 2 – PHCN cánh V 45°',
      loaiSan: 'gach-y-te',
      vachNoiBo: [
        // Phòng Khám YHCT 1 bên Tây (X = 0..7.6, Y = 6.8..15.6)
        { x1: 0.2, y1: 6.8, x2: 3.0, y2: 6.8, cao: 2.45, loai: 'vach' },
        { x1: 4.6, y1: 6.8, x2: 7.6, y2: 6.8, cao: 2.45, loai: 'vach' },
        { x1: 7.6, y1: 6.8, x2: 7.6, y2: 11.4, cao: 2.4, loai: 'vach' },
        { x1: 7.6, y1: 12.8, x2: 7.6, y2: 15.4, cao: 2.4, loai: 'vach' },
        // Quầy tiếp nhận YHCT tại góc cánh V 45°
        { x1: 8.8, y1: 7.0, x2: 15.8, y2: 7.0, cao: 1.12, loai: 'quay' },
        { x1: 15.8, y1: 7.0, x2: 13.0, y2: 9.8, cao: 1.12, loai: 'quay' },
      ],
      cuaSo: [{ canh: 'nam', tu: 1.2, den: 6.6 }],
      cuaRaVao: [],
      khoangMoTuongBao: [
        { canh: 'bac', tu: 7.2, den: 23.2, kieu: 'an' },
        { canh: 'tay', tu: 0, den: 6.8, kieu: 'mo', nhanLoi: '← Sảnh thang Tầng 8' },
        { canh: 'dong', tu: 0, den: 4.2, kieu: 'an' },
        { canh: 'dong', tu: 4.2, den: 6.8, kieu: 'mo', nhanLoi: 'Hành lang Đông →' },
        { canh: 'dong', tu: 6.8, den: 15.6, kieu: 'an' },
        { canh: 'nam', tu: 7.6, den: 12.2, kieu: 'mo', nhanLoi: 'Khu tập PHCN 45°' },
        { canh: 'nam', tu: 12.2, den: 23.2, kieu: 'an' },
      ],
      cuaNoiBo: [
        { x1: 3.0, y1: 6.8, x2: 4.6, y2: 6.8, huongMo: 'nam', doiCanh: true, cao: 2.1 },
        { x1: 7.6, y1: 11.4, x2: 7.6, y2: 12.8, huongMo: 'tay', cao: 2.1 },
      ],
      noiThat: [
        { loai: 'cau-thang-bo', cx: 5.0, cy: 1.3, w: 3.2, d: 2.0 },
        { loai: 'thang-may', cx: 5.3, cy: 3.2, w: 2.1, d: 1.65, goc: 90 },
        { loai: 'cot-ket-cau', cx: 7.2, cy: 4.2, w: 0.54, d: 0.54 },
        { loai: 'cot-ket-cau', cx: 21.0, cy: 6.8, w: 0.54, d: 0.54 },
        { loai: 'giuong-benh', cx: 2.2, cy: 9.6, w: 2.1, d: 1.0 },
        { loai: 'giuong-benh', cx: 2.2, cy: 13.0, w: 2.1, d: 1.0 },
        { loai: 'giuong-benh', cx: 17.8, cy: 8.6, w: 1.85, d: 0.9, goc: -45 },
        { loai: 'giuong-benh', cx: 14.8, cy: 11.6, w: 1.85, d: 0.9, goc: -45 },
        { loai: 'tu-thuoc', cx: 9.4, cy: 13.4, w: 2.2, d: 0.95 },
      ],
      nhanKhu: [],
      nhanBuongSan: [
        { nhan: 'Thang 2', x: 1.8, y: 1.2, laPhongTrong: true },
        { nhan: 'TM 8', x: 1.8, y: 3.2, laPhongTrong: true },
        { nhan: 'Hành lang Tầng 8', x: 19.6, y: 5.5, laPhongTrong: true },
        { nhan: 'Phòng Khám YHCT 1', x: 4.0, y: 14.8 },
        { nhan: 'Quầy YHCT & Khu PHCN', x: 11.4, y: 14.8 },
      ],
      viTriMay: [
        { khopTen: ['khám 1'], x: 5.4, y: 10.4, w: 1.85, d: 1.0, huongQuay: 90, kieuBan: 'ban-may', congLanCad: 'T8.SW02.27', moTaGocCad: 'Phòng khám YHCT 1 | Áp vách giữa' },
        { khopTen: ['khám 2'], x: 12.6, y: 12.2, w: 1.85, d: 1.0, huongQuay: 135, kieuBan: 'ban-may', congLanCad: 'T8.SW02.30', moTaGocCad: 'Phòng khám YHCT 2 & PHCN (cánh chéo 45°)' },
        { khopTen: ['quầy', '1'], x: 10.6, y: 8.1, w: 1.9, d: 1.0, huongQuay: 0, kieuBan: 'quay', congLanCad: 'T8.SW02.28', moTaGocCad: 'Quầy YHCT 1 | Hướng mặt hành lang chính' },
        { khopTen: ['quầy', '2'], x: 13.8, y: 8.1, w: 1.9, d: 1.0, huongQuay: 0, kieuBan: 'quay', congLanCad: 'T8.SW02.29', moTaGocCad: 'Quầy YHCT 2 | Hướng mặt hành lang chính' },
      ],
    };
  }

  // ================= KHU NGOÀI TRỜI GẦN CỔNG — TRUNG TÂM TIÊM CHỦNG (GÓC TÂY-NAM — KHỚP MẶT TIỀN NAM MỞ RA SÂN CỔNG) =================
  if (maKhoaPhong === 'TTTC') {
    return {
      rw: 16.4,
      rd: 11.2,
      trucCadPhong: 'Khu nhà riêng ngoài trời | Góc Tây-Nam gần cổng (Trung tâm Tiêm chủng)',
      huongHanhLang: 'Cửa đôi mặt tiền phía Nam mở ra Sân trước & Cổng Bệnh viện | Quầy đón tiếp tiêm chủng bên Tây | Buồng khám sàng lọc ngăn kính bên Đông',
      loaiSan: 'gach-y-te',
      vachNoiBo: [
        { x1: 8.8, y1: 0.2, x2: 8.8, y2: 7.4, cao: 2.45, loai: 'kinh' },
        { x1: 8.8, y1: 8.8, x2: 8.8, y2: 11.0, cao: 2.45, loai: 'kinh' },
        { x1: 1.8, y1: 6.2, x2: 7.6, y2: 6.2, cao: 1.12, loai: 'quay' },
      ],
      cuaSo: [
        { canh: 'bac', tu: 1.4, den: 8.0 },
        { canh: 'bac', tu: 9.6, den: 15.0 },
        { canh: 'nam', tu: 9.8, den: 15.0 },
      ],
      cuaRaVao: [{ canh: 'nam', viTri: 3.8, rong: 1.9, nhan: '↓ Sân trước · Cổng Bệnh viện' }],
      cuaNoiBo: [
        { x1: 8.8, y1: 7.4, x2: 8.8, y2: 8.8, huongMo: 'dong', cao: 2.1 },
      ],
      noiThat: [
        { loai: 'ghe-cho', cx: 2.2, cy: 9.2, w: 2.4, d: 0.85 },
        { loai: 'cay-xanh', cx: 7.6, cy: 9.8, w: 0.85, d: 0.85 },
        { loai: 'giuong-benh', cx: 13.8, cy: 2.8, w: 2.1, d: 1.0 },
        { loai: 'tu-thuoc', cx: 15.3, cy: 8.0, w: 0.85, d: 2.6 },
      ],
      nhanKhu: [],
      nhanBuongSan: [
        { nhan: 'Quầy Đón tiếp Tiêm chủng', x: 4.5, y: 7.3 },
        { nhan: 'Phòng Khám sàng lọc', x: 12.6, y: 10.2 },
      ],
      viTriMay: [
        { khopTen: ['quầy'], x: 4.7, y: 5.1, w: 2.3, d: 1.1, huongQuay: 180, kieuBan: 'quay', congLanCad: 'TTTC.01', moTaGocCad: 'Quầy tiêm chủng | Hướng thẳng ra cửa đôi mặt tiền Nam' },
        { khopTen: ['khám', 'sàng lọc'], x: 11.6, y: 5.4, w: 2.0, d: 1.1, huongQuay: -90, kieuBan: 'ban-may', congLanCad: 'TTTC.02', moTaGocCad: 'Phòng khám sàng lọc | Bàn bác sĩ sát vách kính' },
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

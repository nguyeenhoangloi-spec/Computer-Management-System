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

import { VACH_NOI_BO_DWG_THEO_TANG } from './tuong-noi-bo-dwg';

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
 * Tạo khuôn chuẩn 1:1 mặt bằng Cánh Tháp Chữ V Tầng 4–6 (`tang-4/5/6.webp`):
 * - Dãy Bắc Hành lang chính: P. 5 Giường + P. Huấn luyện + VS + TM 4–5 (Cánh Trái) hoặc Sảnh thang + TM 6–7 + Thang 2 + TM 8 + P. CB Thức ăn + P. 5 Giường (Cánh Phải)
 * - Dãy Nam Hành lang chính: Lõi trung tâm 4 phòng xếp dọc (P. Đ.Dưỡng trưởng | P. Trưởng khoa | P. Bác sỹ | P. Nhân viên) + Sinh hoạt chung | Hành lang dọc | Cụm P. Chuẩn bị (hoặc P. Sơ sinh) + Kho + VS | Quầy Đ.D Trực góc 45° | Kho đồ sạch/dơ & 3 Phòng bệnh 5 giường vát 45°.
 */
function taoKhuonQuayTrucThapChuV(opts: {
  tang: number;
  canh: 'trai' | 'phai';
  trucCad: string;
  coPhongTruongKhoa?: boolean;
  coHanhChinh2May?: boolean;
  coPhongSoSinh?: boolean;
  soMayQuay?: 4 | 6;
  khopQuay?: string[][];
  prefixLan: string;
  portsQuay: string[];
  portTruongKhoa?: string;
  portsHanhChinh?: [string, string];
  portSoSinh?: string;
}): BanVePhongCad3D {
  const {
    tang,
    canh,
    trucCad,
    coPhongTruongKhoa = false,
    coHanhChinh2May = false,
    coPhongSoSinh = false,
    soMayQuay = 4,
    khopQuay,
    prefixLan,
    portsQuay,
    portTruongKhoa,
    portsHanhChinh,
    portSoSinh,
  } = opts;
  const isLeft = canh === 'trai';
  const RW = 30.0;
  const RD = 22.8;
  const mx = (x: number) => (isLeft ? x : RW - x);
  const seg = (x1: number, y1: number, x2: number, y2: number, cao = 2.2, loai: TuongPhongCad['loai'] = 'vach'): TuongPhongCad => ({
    x1: mx(x1),
    y1,
    x2: mx(x2),
    y2,
    cao,
    loai,
  });

  const daGiacSan: Array<[number, number]> = isLeft
    ? [
        [0, 0],
        [RW, 0],
        [RW, RD],
        [12.4, RD],
        [1.6, 12.0],
        [0, 12.0],
      ]
    : [
        [0, 0],
        [RW, 0],
        [RW, 12.0],
        [28.4, 12.0],
        [17.6, RD],
        [0, RD],
      ];

  const tuongNgoaiBoSung: TuongNgoaiBoSungCad[] = isLeft
    ? [
        { x1: 0, y1: 12.0, x2: 1.6, y2: 12.0, canh: 'nam' },
        { x1: 1.6, y1: 12.0, x2: 12.4, y2: RD, canh: 'nam', coCuaSo: true },
      ]
    : [
        { x1: 28.4, y1: 12.0, x2: RW, y2: 12.0, canh: 'nam' },
        { x1: 28.4, y1: 12.0, x2: 17.6, y2: RD, canh: 'nam', coCuaSo: true },
      ];

  const khoangMoTuongBao: KhoangMoTuongBaoCad[] = isLeft
    ? [
        { canh: 'tay', tu: 5.6, den: 7.8, kieu: 'mo', nhanLoi: '← Hành lang · Buồng bệnh' },
        { canh: 'tay', tu: 12.0, den: RD, kieu: 'an' },
        { canh: 'dong', tu: 0, den: 7.8, kieu: 'mo', nhanLoi: `Sảnh thang Tầng ${tang} →` },
        { canh: 'nam', tu: 0, den: 12.4, kieu: 'an' },
      ]
    : [
        { canh: 'dong', tu: 5.6, den: 7.8, kieu: 'mo', nhanLoi: 'Hành lang · Buồng bệnh →' },
        { canh: 'dong', tu: 12.0, den: RD, kieu: 'an' },
        { canh: 'tay', tu: 0, den: 7.8, kieu: 'mo', nhanLoi: `← Sảnh thang Tầng ${tang}` },
        { canh: 'nam', tu: 17.6, den: RW, kieu: 'an' },
      ];

  const vachNoiBo: TuongPhongCad[] = [
    // 1. DÃY BẮC HÀNH LANG CHÍNH (Y = 0..5.6)
    ...(isLeft
      ? [
          // Cánh Trái: P. 5 Giường (0..5.4) | P. Huấn luyện (5.4..13.8) | VS Nam/Nữ (13.8..16.8) | TM 4–5 (16.8..21.6) | Sảnh thang (21.6..30.0)
          { x1: 5.4, y1: 0.2, x2: 5.4, y2: 5.6, cao: 2.2, loai: 'vach' as const },
          { x1: 13.8, y1: 0.2, x2: 13.8, y2: 5.6, cao: 2.2, loai: 'vach' as const },
          { x1: 16.8, y1: 0.2, x2: 16.8, y2: 5.6, cao: 2.2, loai: 'vach' as const },
          { x1: 13.8, y1: 2.9, x2: 16.8, y2: 2.9, cao: 2.0, loai: 'vach' as const },
          { x1: 0.2, y1: 5.6, x2: 2.0, y2: 5.6, cao: 2.2, loai: 'vach' as const },
          { x1: 3.4, y1: 5.6, x2: 8.8, y2: 5.6, cao: 2.2, loai: 'vach' as const },
          { x1: 10.4, y1: 5.6, x2: 14.8, y2: 5.6, cao: 2.2, loai: 'vach' as const },
          { x1: 16.0, y1: 5.6, x2: 21.6, y2: 5.6, cao: 2.2, loai: 'vach' as const },
        ]
      : [
          // Cánh Phải: Sảnh thang (0..7.2) | TM 6–7 & P. Đệm + Thang 2 + TM 8 (7.2..18.2) | P. CB Thức ăn (18.2..21.8) | P. 5 Giường (21.8..29.8)
          { x1: 10.8, y1: 0.2, x2: 10.8, y2: 5.6, cao: 2.2, loai: 'vach' as const },
          { x1: 18.2, y1: 0.2, x2: 18.2, y2: 5.6, cao: 2.2, loai: 'vach' as const },
          { x1: 21.8, y1: 0.2, x2: 21.8, y2: 5.6, cao: 2.2, loai: 'vach' as const },
          { x1: 10.8, y1: 5.6, x2: 19.4, y2: 5.6, cao: 2.2, loai: 'vach' as const },
          { x1: 20.6, y1: 5.6, x2: 25.2, y2: 5.6, cao: 2.2, loai: 'vach' as const },
          { x1: 26.8, y1: 5.6, x2: 29.8, y2: 5.6, cao: 2.2, loai: 'vach' as const },
        ]),

    // 2. KHO ĐỒ SẠCH | KHO ĐỒ DƠ (X = 0..4.3, Y = 7.8..12.0) & 3 PHÒNG BỆNH 5 GIƯỜNG CÁNH V 45°
    seg(0.2, 7.8, 0.7, 7.8),
    seg(1.7, 7.8, 2.8, 7.8),
    seg(3.8, 7.8, 4.3, 7.8),
    seg(2.1, 7.8, 2.1, 11.5),
    seg(4.3, 7.8, 4.3, 9.3),
    seg(1.6, 12.0, 4.3, 9.3),
    // Tường dọc hành lang 45° (y - x = 5.0) chừa 3 cửa vào 3 Phòng 5 giường
    seg(4.3, 9.3, 5.6, 10.6),
    seg(6.6, 11.6, 9.2, 14.2),
    seg(10.2, 15.2, 12.8, 17.8),
    seg(13.8, 18.8, 15.1, 20.1),
    // Vách ngăn giữa 3 Phòng 5 giường & tường cuối phòng 3
    seg(5.2, 15.6, 7.9, 12.9),
    seg(8.8, 19.2, 11.5, 16.5),
    seg(12.4, 22.8, 15.1, 20.1),

    // 3. QUẦY ĐIỀU DƯỠNG TRỰC GÓC 45° NGAY NGÃ BA HÀNH LANG (X = 5.8..14.6, Y = 8.0..15.4)
    seg(5.8, 8.0, 14.2, 8.0, 1.12, 'quay'),
    seg(5.8, 8.0, 13.4, 15.6, 1.12, 'quay'),

    // 4. CỤM GIỮA: P. CHUẨN BỊ (hoặc P. SƠ SINH) (14.6..20.2, Y = 7.8..15.0) + KHO & VS (Y = 15.0..20.0)
    seg(14.6, 7.8, 16.6, 7.8, 2.2, coPhongSoSinh ? 'kinh' : 'vach'),
    seg(18.2, 7.8, 20.2, 7.8, 2.2, coPhongSoSinh ? 'kinh' : 'vach'),
    seg(14.6, 7.8, 14.6, 11.2, 2.2, coPhongSoSinh ? 'kinh' : 'vach'),
    seg(14.6, 12.6, 14.6, 16.6, 2.2, coPhongSoSinh ? 'kinh' : 'vach'),
    seg(20.2, 7.8, 20.2, 20.0),
    seg(14.6, 15.0, 20.2, 15.0),
    seg(14.6, 16.6, 18.0, 20.0),
    seg(18.0, 20.0, 20.2, 20.0),
    seg(17.4, 15.0, 17.4, 20.0, 2.0),

    // 5. LÕI TRUNG TÂM — 4 PHÒNG XẾP DỌC CHUẨN BẢN VẼ (X = 22.0..29.8, Y = 7.8..21.0)
    // Cách cụm P. Chuẩn bị bởi Hành lang dọc 1.8m (X = 20.2..22.0)!
    seg(22.0, 7.8, 29.8, 7.8),
    seg(22.0, 11.1, 29.8, 11.1),
    seg(22.0, 14.4, 29.8, 14.4),
    seg(22.0, 17.7, 29.8, 17.7),
    seg(22.0, 21.0, 29.8, 21.0),
    // Tường dọc mặt Hành lang (X = 22.0) chừa 4 cửa mở vào P. ĐDT, P. TK, P. BS, P. NV
    seg(22.0, 7.8, 22.0, 8.9),
    seg(22.0, 10.1, 22.0, 12.2),
    seg(22.0, 13.4, 22.0, 15.5),
    seg(22.0, 16.7, 22.0, 18.8),
    seg(22.0, 20.0, 22.0, 21.0),
  ];

  const cuaNoiBo: CuaNoiBoPhongCad[] = [
    ...(isLeft
      ? [
          { x1: 2.0, y1: 5.6, x2: 3.4, y2: 5.6, huongMo: 'bac' as const, cao: 2.0 },
          { x1: 8.8, y1: 5.6, x2: 10.4, y2: 5.6, huongMo: 'bac' as const, doiCanh: true, cao: 2.05 },
          { x1: 14.8, y1: 5.6, x2: 16.0, y2: 5.6, huongMo: 'bac' as const, cao: 1.95 },
        ]
      : [
          { x1: 19.4, y1: 5.6, x2: 20.6, y2: 5.6, huongMo: 'bac' as const, cao: 2.0 },
          { x1: 25.2, y1: 5.6, x2: 26.8, y2: 5.6, huongMo: 'bac' as const, doiCanh: true, cao: 2.05 },
        ]),
    // Cửa P. Chuẩn bị (hoặc P. Sơ sinh)
    { x1: mx(16.6), y1: 7.8, x2: mx(18.2), y2: 7.8, huongMo: 'nam', doiCanh: true, cao: 2.05 },
    { x1: mx(14.6), y1: 11.2, x2: mx(14.6), y2: 12.6, huongMo: isLeft ? 'dong' : 'tay', cao: 2.0 },
    // Cửa 4 phòng Lõi trung tâm mở từ Hành lang dọc
    { x1: mx(22.0), y1: 8.9, x2: mx(22.0), y2: 10.1, huongMo: isLeft ? 'dong' : 'tay', cao: 2.0 },
    { x1: mx(22.0), y1: 12.2, x2: mx(22.0), y2: 13.4, huongMo: isLeft ? 'dong' : 'tay', cao: 2.0 },
    { x1: mx(22.0), y1: 15.5, x2: mx(22.0), y2: 16.7, huongMo: isLeft ? 'dong' : 'tay', cao: 2.0 },
    { x1: mx(22.0), y1: 18.8, x2: mx(22.0), y2: 20.0, huongMo: isLeft ? 'dong' : 'tay', cao: 2.0 },
  ];

  const noiThat: NoiThatPhongCad[] = [
    // Lõi giao thông đứng & Dãy Bắc chuẩn bản vẽ
    ...(isLeft
      ? [
          { loai: 'giuong-benh' as const, cx: 1.7, cy: 1.8, w: 1.8, d: 0.85 },
          { loai: 'giuong-benh' as const, cx: 3.9, cy: 1.8, w: 1.8, d: 0.85 },
          { loai: 'ban-hop' as const, cx: 9.6, cy: 2.7, w: 5.2, d: 2.1 },
          { loai: 'thang-may' as const, cx: 19.2, cy: 1.5, w: 2.3, d: 1.8, goc: -90 },
          { loai: 'thang-may' as const, cx: 19.2, cy: 3.8, w: 2.3, d: 1.8, goc: -90 },
        ]
      : [
          { loai: 'thang-may' as const, cx: 8.8, cy: 1.5, w: 2.2, d: 1.75, goc: 90 },
          { loai: 'thang-may' as const, cx: 8.8, cy: 3.8, w: 2.2, d: 1.75, goc: 90 },
          { loai: 'cau-thang-bo' as const, cx: 14.5, cy: 1.5, w: 4.4, d: 2.0 },
          { loai: 'thang-may' as const, cx: 15.6, cy: 3.9, w: 2.3, d: 1.75, goc: 90 },
          { loai: 'tu-thuoc' as const, cx: 20.0, cy: 1.4, w: 2.4, d: 0.9 },
          { loai: 'giuong-benh' as const, cx: 24.0, cy: 1.8, w: 1.8, d: 0.85 },
          { loai: 'giuong-benh' as const, cx: 26.8, cy: 1.8, w: 1.8, d: 0.85 },
        ]),
    // Giường bệnh trong 3 Phòng 5 giường cánh vát 45° (mỗi phòng 2 giường chuẩn hướng 45°)
    { loai: 'giuong-benh', cx: mx(3.95), cy: 11.65, w: 1.75, d: 0.85, goc: isLeft ? 45 : -45 },
    { loai: 'giuong-benh', cx: mx(5.55), cy: 13.25, w: 1.75, d: 0.85, goc: isLeft ? 45 : -45 },
    { loai: 'giuong-benh', cx: mx(7.55), cy: 15.25, w: 1.75, d: 0.85, goc: isLeft ? 45 : -45 },
    { loai: 'giuong-benh', cx: mx(9.15), cy: 16.85, w: 1.75, d: 0.85, goc: isLeft ? 45 : -45 },
    { loai: 'giuong-benh', cx: mx(11.15), cy: 18.85, w: 1.75, d: 0.85, goc: isLeft ? 45 : -45 },
    { loai: 'giuong-benh', cx: mx(12.75), cy: 20.45, w: 1.75, d: 0.85, goc: isLeft ? 45 : -45 },
    // Nội thất trong P. Chuẩn bị hoặc P. Sơ sinh (14.6..20.2, Y = 7.8..15.0)
    ...(coPhongSoSinh
      ? [
          { loai: 'giuong-benh' as const, cx: mx(18.6), cy: 10.1, w: 1.65, d: 0.82 },
          { loai: 'giuong-benh' as const, cx: mx(18.6), cy: 12.2, w: 1.65, d: 0.82 },
          { loai: 'tu-thuoc' as const, cx: mx(17.4), cy: 14.3, w: 3.4, d: 0.78 },
        ]
      : [
          { loai: 'tu-thuoc' as const, cx: mx(19.35), cy: 11.4, w: 0.85, d: 3.4 },
          { loai: 'ban-lab' as const, cx: mx(16.8), cy: 11.4, w: 2.2, d: 1.1 },
        ]),
    // Nội thất Lõi 4 phòng dọc (chỉ đặt bàn họp/tủ ở các phòng không đặt PC để không vướng ghế)
    { loai: 'ban-hop', cx: mx(26.4), cy: 9.45, w: 2.4, d: 1.15 },
    ...(!coPhongTruongKhoa ? [{ loai: 'ban-hop' as const, cx: mx(26.4), cy: 12.75, w: 2.4, d: 1.15 }] : [{ loai: 'tu-ho-so' as const, cx: mx(29.0), cy: 12.75, w: 0.72, d: 2.2 }]),
    ...(!coHanhChinh2May
      ? [
          { loai: 'ban-hop' as const, cx: mx(26.4), cy: 16.05, w: 2.8, d: 1.2 },
          { loai: 'ban-hop' as const, cx: mx(26.4), cy: 19.35, w: 2.8, d: 1.2 },
        ]
      : [
          { loai: 'tu-ho-so' as const, cx: mx(29.0), cy: 16.05, w: 0.72, d: 2.2 },
          { loai: 'tu-ho-so' as const, cx: mx(29.0), cy: 19.35, w: 0.72, d: 2.2 },
        ]),
  ];

  const nhanBuongSan: NhanKhuTrongPhongCad[] = [
    ...(isLeft
      ? [
          { nhan: 'P. 5 Giường', x: 2.8, y: 4.4, laPhongTrong: true },
          { nhan: 'P. Huấn luyện', x: 9.6, y: 4.6, laPhongTrong: true },
          { nhan: 'VS', x: 15.3, y: 1.6, laPhongTrong: true },
          { nhan: 'TM 4–5', x: 19.2, y: 4.9, laPhongTrong: true },
        ]
      : [
          { nhan: 'TM 6–7', x: 8.8, y: 4.9, laPhongTrong: true },
          { nhan: 'Thang 2 | TM 8', x: 14.5, y: 4.9, laPhongTrong: true },
          { nhan: 'CB Thức ăn', x: 20.0, y: 4.4, laPhongTrong: true },
          { nhan: 'P. 5 Giường', x: 25.8, y: 4.4, laPhongTrong: true },
        ]),
    { nhan: 'Hành lang chính', x: mx(24.5), y: 6.7, laPhongTrong: true },
    { nhan: 'Kho sạch | dơ', x: mx(2.1), y: 9.6, laPhongTrong: true },
    { nhan: 'P. 5 Giường', x: mx(4.5), y: 14.4, laPhongTrong: true },
    { nhan: 'P. 5 Giường', x: mx(8.2), y: 18.0, laPhongTrong: true },
    { nhan: 'P. 5 Giường', x: mx(11.8), y: 21.5, laPhongTrong: true },
    ...(!coPhongSoSinh ? [{ nhan: 'P. Chuẩn bị', x: mx(17.4), y: 8.8, laPhongTrong: true }] : []),
    { nhan: 'VS', x: mx(18.8), y: 17.5, laPhongTrong: true },
    { nhan: 'P. Đ.Dưỡng trưởng', x: mx(26.2), y: 10.4, laPhongTrong: true },
    ...(!coPhongTruongKhoa ? [{ nhan: 'P. Trưởng khoa', x: mx(26.2), y: 13.7, laPhongTrong: true }] : []),
    ...(!coHanhChinh2May
      ? [
          { nhan: 'P. Bác sỹ', x: mx(26.2), y: 17.0, laPhongTrong: true },
          { nhan: 'P. Nhân viên', x: mx(26.2), y: 20.3, laPhongTrong: true },
        ]
      : []),
    { nhan: 'Sinh hoạt chung', x: mx(25.2), y: 21.9, laPhongTrong: true },
  ];

  const viTriMay: ViTriMayTheoCad[] = [];

  if (coPhongTruongKhoa) {
    viTriMay.push({
      khopTen: ['trưởng khoa', 'trưởng phòng'],
      x: mx(25.8),
      y: 12.75,
      w: 1.95,
      d: 1.0,
      huongQuay: isLeft ? -90 : 90,
      kieuBan: 'lanh-dao',
      congLanCad: portTruongKhoa ?? `${prefixLan}.09`,
      moTaGocCad: 'Phòng Trưởng khoa (Lõi trung tâm Trục 9.5–10.5 chuẩn bản vẽ)',
    });
  }

  if (coHanhChinh2May) {
    viTriMay.push(
      {
        khopTen: ['hành chính 1'],
        x: mx(25.8),
        y: 16.05,
        w: 1.85,
        d: 0.96,
        huongQuay: isLeft ? -90 : 90,
        kieuBan: 'lanh-dao',
        congLanCad: portsHanhChinh?.[0] ?? `${prefixLan}.12`,
        moTaGocCad: 'Phòng Bác sỹ (Lõi trung tâm Trục 10–10.5) | Hành chính 1',
      },
      {
        khopTen: ['hành chính 2'],
        x: mx(25.8),
        y: 19.35,
        w: 1.85,
        d: 0.96,
        huongQuay: isLeft ? -90 : 90,
        kieuBan: 'ban-may',
        congLanCad: portsHanhChinh?.[1] ?? `${prefixLan}.14`,
        moTaGocCad: 'Phòng Nhân viên (Lõi trung tâm Trục 10–10.5) | Hành chính 2',
      },
    );
  }

  if (coPhongSoSinh) {
    viTriMay.push({
      khopTen: ['sơ sinh'],
      x: mx(16.1),
      y: 11.4,
      w: 1.75,
      d: 0.92,
      huongQuay: isLeft ? 90 : -90,
      kieuBan: 'quay',
      congLanCad: portSoSinh ?? `${prefixLan}.19`,
      moTaGocCad: 'Phòng Sơ sinh (ngay sát Quầy trực Khoa Nhi, nhìn về khu nôi/lồng ấp)',
    });
  }

  if (soMayQuay === 6) {
    const slots6: Array<{ x: number; y: number; rot: number; desc: string }> = [
      { x: mx(9.7), y: 8.88, rot: 0, desc: 'Quầy điều dưỡng trực | Vị trí\u00A01 (mặt hành lang)' },
      { x: mx(11.7), y: 8.88, rot: 0, desc: 'Quầy điều dưỡng trực | Vị trí\u00A02 (giữa quầy ngang)' },
      { x: mx(13.7), y: 8.88, rot: 0, desc: 'Quầy điều dưỡng trực | Vị trí\u00A03 (sát P. Chuẩn bị)' },
      { x: mx(9.85), y: 11.25, rot: isLeft ? -135 : 135, desc: 'Quầy điều dưỡng trực | Vị trí\u00A04 (đầu cánh 45°)' },
      { x: mx(11.45), y: 12.85, rot: isLeft ? -135 : 135, desc: 'Quầy điều dưỡng trực | Vị trí\u00A05 (giữa cánh 45°)' },
      { x: mx(13.05), y: 14.45, rot: isLeft ? -135 : 135, desc: 'Quầy điều dưỡng trực | Vị trí\u00A06 (cuối cánh 45°)' },
    ];
    slots6.forEach((s, i) => {
      viTriMay.push({
        khopTen: khopQuay?.[i] ?? [`quầy ${i + 1}`, ` ${i + 1}`],
        x: s.x,
        y: s.y,
        w: 1.58,
        d: 0.86,
        huongQuay: s.rot,
        kieuBan: 'quay',
        congLanCad: portsQuay[i] ?? `${prefixLan}.${String(i + 2).padStart(2, '0')}`,
        moTaGocCad: s.desc,
      });
    });
  } else {
    const slots4: Array<{ x: number; y: number; rot: number; desc: string }> = [
      { x: mx(9.4), y: 8.9, rot: 0, desc: 'Quầy điều dưỡng trực | Vị trí\u00A01 (mặt hành lang)' },
      { x: mx(12.6), y: 8.9, rot: 0, desc: 'Quầy điều dưỡng trực | Vị trí\u00A02 (sát P. Chuẩn bị)' },
      { x: mx(9.95), y: 11.35, rot: isLeft ? -135 : 135, desc: 'Quầy điều dưỡng trực | Vị trí\u00A03 (cánh chéo 45°)' },
      { x: mx(12.25), y: 13.65, rot: isLeft ? -135 : 135, desc: 'Quầy điều dưỡng trực | Vị trí\u00A04 (cuối cánh 45°)' },
    ];
    slots4.forEach((s, i) => {
      viTriMay.push({
        khopTen: khopQuay?.[i] ?? [`quầy ${i + 1}`, ` ${i + 1}`],
        x: s.x,
        y: s.y,
        w: 1.66,
        d: 0.9,
        huongQuay: s.rot,
        kieuBan: 'quay',
        congLanCad: portsQuay[i] ?? `${prefixLan}.${String(i + 2).padStart(2, '0')}`,
        moTaGocCad: s.desc,
      });
    });
  }

  return {
    rw: RW,
    rd: RD,
    daGiacSan,
    tuongNgoaiBoSung,
    trucCadPhong: trucCad,
    huongHanhLang: isLeft
      ? `Khớp 1:1 tang-${tang}.webp | Cánh Trái Tháp chữ V: Dãy Bắc (P. 5 Giường, P. Huấn luyện, VS, TM 4–5) | Quầy Đ.D Trực 45° tại ngã ba | Kho sạch/dơ & 3 P. 5 Giường cánh 45° | P. Chuẩn bị + VS | Hành lang dọc & Lõi 4 phòng dọc (P. ĐDT, P. TK, P. BS, P. NV)`
      : `Khớp 1:1 tang-${tang}.webp | Cánh Phải Tháp chữ V: Dãy Bắc (Sảnh thang, TM 6–7, Thang 2, TM 8, CB Thức ăn, P. 5 Giường) | Lõi 4 phòng dọc (P. ĐDT, P. TK, P. BS, P. NV) | Hành lang dọc | ${coPhongSoSinh ? 'Phòng Sơ sinh' : 'P. Chuẩn bị'} + VS | Quầy Đ.D Trực 45° | Kho dơ/sạch & 3 P. 5 Giường cánh 45°`,
    loaiSan: coPhongSoSinh ? 'vo-trung' : 'gach-y-te',
    vachNoiBo,
    cuaSo: [
      ...(isLeft
        ? [
            { canh: 'bac' as const, tu: 0.8, den: 4.6 },
            { canh: 'bac' as const, tu: 6.2, den: 13.0 },
          ]
        : [{ canh: 'bac' as const, tu: 22.6, den: 29.0 }]),
      { canh: 'nam', tu: isLeft ? 22.6 : 0.8, den: isLeft ? 29.2 : 7.4 },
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

/**
 * Tạo khuôn chuẩn 1:1 mặt bằng Cánh Tháp Chữ V Tầng 7–8 (`tang-7.webp` & `tang-8.webp`):
 * - Khớp đúng quy hoạch thực tế T7–T8: Lõi Trung tâm (2 P. Giảng viên + P. Huấn luyện/Sinh hoạt) | Hành lang dọc | Cụm giữa (P. Hành chính + P. Họp + Kho/VS) | Quầy Lễ tân/Trực góc 45° | Cặp Kho | 3 Phòng lớn cánh vát 45°.
 */
function taoKhuonCanhThapChuVTang78Cad(opts: {
  tang: 7 | 8;
  canh: 'trai' | 'phai';
  trucCad: string;
  loaiSan?: BanVePhongCad3D['loaiSan'];
  nhanPhongBac: [string, string];
  nhanPhong45: [string, string, string];
  nhanPhongGiuaTren: string;
  nhanPhongGiuaDuoi: string;
  noiThat45: 'giuong-benh' | 'sofa';
  viTriMayBuilder: (mx: (x: number) => number, isLeft: boolean) => ViTriMayTheoCad[];
  anNhanPhongGiuaTren?: boolean;
  anNhanPhongGiuaDuoi?: boolean;
  anNhanPhong45Dau?: boolean;
}): BanVePhongCad3D {
  const {
    tang,
    canh,
    trucCad,
    loaiSan = 'gach-y-te',
    nhanPhongBac,
    nhanPhong45,
    nhanPhongGiuaTren,
    nhanPhongGiuaDuoi,
    noiThat45,
    viTriMayBuilder,
    anNhanPhongGiuaTren = false,
    anNhanPhongGiuaDuoi = false,
    anNhanPhong45Dau = false,
  } = opts;
  const isLeft = canh === 'trai';
  const RW = 30.0;
  const RD = 22.8;
  const mx = (x: number) => (isLeft ? x : RW - x);
  const seg = (x1: number, y1: number, x2: number, y2: number, cao = 2.2, loai: TuongPhongCad['loai'] = 'vach'): TuongPhongCad => ({
    x1: mx(x1),
    y1,
    x2: mx(x2),
    y2,
    cao,
    loai,
  });

  const daGiacSan: Array<[number, number]> = isLeft
    ? [
        [0, 0],
        [RW, 0],
        [RW, RD],
        [12.4, RD],
        [1.6, 12.0],
        [0, 12.0],
      ]
    : [
        [0, 0],
        [RW, 0],
        [RW, 12.0],
        [28.4, 12.0],
        [17.6, RD],
        [0, RD],
      ];

  const tuongNgoaiBoSung: TuongNgoaiBoSungCad[] = isLeft
    ? [
        { x1: 0, y1: 12.0, x2: 1.6, y2: 12.0, canh: 'nam' },
        { x1: 1.6, y1: 12.0, x2: 12.4, y2: RD, canh: 'nam', coCuaSo: true },
      ]
    : [
        { x1: 28.4, y1: 12.0, x2: RW, y2: 12.0, canh: 'nam' },
        { x1: 28.4, y1: 12.0, x2: 17.6, y2: RD, canh: 'nam', coCuaSo: true },
      ];

  const khoangMoTuongBao: KhoangMoTuongBaoCad[] = isLeft
    ? [
        { canh: 'tay', tu: 5.6, den: 7.8, kieu: 'mo', nhanLoi: '← Hành lang cánh Tây' },
        { canh: 'tay', tu: 12.0, den: RD, kieu: 'an' },
        { canh: 'dong', tu: 0, den: 7.8, kieu: 'mo', nhanLoi: `Sảnh thang Tầng ${tang} →` },
        { canh: 'nam', tu: 0, den: 12.4, kieu: 'an' },
      ]
    : [
        { canh: 'dong', tu: 5.6, den: 7.8, kieu: 'mo', nhanLoi: 'Hành lang cánh Đông →' },
        { canh: 'dong', tu: 12.0, den: RD, kieu: 'an' },
        { canh: 'tay', tu: 0, den: 7.8, kieu: 'mo', nhanLoi: `← Sảnh thang Tầng ${tang}` },
        { canh: 'nam', tu: 17.6, den: RW, kieu: 'an' },
      ];

  const vachNoiBo: TuongPhongCad[] = [
    // 1. DÃY BẮC HÀNH LANG CHÍNH (Y = 0..5.6)
    ...(isLeft
      ? [
          { x1: 6.8, y1: 0.2, x2: 6.8, y2: 5.6, cao: 2.2, loai: 'vach' as const },
          { x1: 13.8, y1: 0.2, x2: 13.8, y2: 5.6, cao: 2.2, loai: 'vach' as const },
          { x1: 16.8, y1: 0.2, x2: 16.8, y2: 5.6, cao: 2.2, loai: 'vach' as const },
          { x1: 13.8, y1: 2.9, x2: 16.8, y2: 2.9, cao: 2.0, loai: 'vach' as const },
          { x1: 0.2, y1: 5.6, x2: 2.8, y2: 5.6, cao: 2.2, loai: 'vach' as const },
          { x1: 4.2, y1: 5.6, x2: 9.6, y2: 5.6, cao: 2.2, loai: 'vach' as const },
          { x1: 11.0, y1: 5.6, x2: 14.8, y2: 5.6, cao: 2.2, loai: 'vach' as const },
          { x1: 16.0, y1: 5.6, x2: 21.6, y2: 5.6, cao: 2.2, loai: 'vach' as const },
        ]
      : [
          { x1: 10.8, y1: 0.2, x2: 10.8, y2: 5.6, cao: 2.2, loai: 'vach' as const },
          { x1: 18.2, y1: 0.2, x2: 18.2, y2: 5.6, cao: 2.2, loai: 'vach' as const },
          { x1: 24.0, y1: 0.2, x2: 24.0, y2: 5.6, cao: 2.2, loai: 'vach' as const },
          { x1: 10.8, y1: 5.6, x2: 20.4, y2: 5.6, cao: 2.2, loai: 'vach' as const },
          { x1: 21.8, y1: 5.6, x2: 26.2, y2: 5.6, cao: 2.2, loai: 'vach' as const },
          { x1: 27.6, y1: 5.6, x2: 29.8, y2: 5.6, cao: 2.2, loai: 'vach' as const },
        ]),

    // 2. CẶP KHO & 3 PHÒNG LỚN CÁNH V 45°
    seg(0.2, 7.8, 0.7, 7.8),
    seg(1.7, 7.8, 2.8, 7.8),
    seg(3.8, 7.8, 4.3, 7.8),
    seg(2.1, 7.8, 2.1, 11.5),
    seg(4.3, 7.8, 4.3, 9.3),
    seg(1.6, 12.0, 4.3, 9.3),
    seg(4.3, 9.3, 5.6, 10.6),
    seg(6.6, 11.6, 9.2, 14.2),
    seg(10.2, 15.2, 12.8, 17.8),
    seg(13.8, 18.8, 15.1, 20.1),
    seg(5.2, 15.6, 7.9, 12.9),
    seg(8.8, 19.2, 11.5, 16.5),
    seg(12.4, 22.8, 15.1, 20.1),

    // 3. QUẦY LỄ TÂN / TRỰC GÓC 45° NGÃ BA HÀNH LANG (X = 5.8..14.4, Y = 8.0..15.4)
    seg(5.8, 8.0, 14.0, 8.0, 1.12, 'quay'),
    seg(5.8, 8.0, 13.0, 15.2, 1.12, 'quay'),

    // 4. CỤM GIỮA (X = 14.6..20.2): P. HÀNH CHÍNH (7.8..11.8) | P. HỌP / KHÁM BS (11.8..15.8) | KHO & VS (15.8..20.0)
    seg(14.6, 7.8, 16.6, 7.8),
    seg(18.2, 7.8, 20.2, 7.8),
    seg(14.6, 7.8, 14.6, 9.1),
    seg(14.6, 10.5, 14.6, 13.1),
    seg(14.6, 14.5, 14.6, 16.6),
    seg(20.2, 7.8, 20.2, 20.0),
    seg(14.6, 11.8, 20.2, 11.8),
    seg(14.6, 15.8, 20.2, 15.8),
    seg(14.6, 16.6, 18.0, 20.0),
    seg(18.0, 20.0, 20.2, 20.0),
    seg(17.4, 15.8, 17.4, 20.0, 2.0),

    // 5. LÕI TRUNG TÂM T7–T8 (X = 22.0..29.8): 2 P. GIẢNG VIÊN (7.8..11.8 & 11.8..15.8) + P. HUẤN LUYỆN / SINH HOẠT (15.8..21.4)
    seg(22.0, 7.8, 29.8, 7.8),
    seg(22.0, 11.8, 29.8, 11.8),
    seg(22.0, 15.8, 29.8, 15.8),
    seg(22.0, 21.4, 29.8, 21.4),
    seg(22.0, 7.8, 22.0, 9.1),
    seg(22.0, 10.5, 22.0, 13.1),
    seg(22.0, 14.5, 22.0, 17.6),
    seg(22.0, 19.2, 22.0, 21.4),
  ];

  const cuaNoiBo: CuaNoiBoPhongCad[] = [
    ...(isLeft
      ? [
          { x1: 2.8, y1: 5.6, x2: 4.2, y2: 5.6, huongMo: 'bac' as const, cao: 2.0 },
          { x1: 9.6, y1: 5.6, x2: 11.0, y2: 5.6, huongMo: 'bac' as const, cao: 2.0 },
          { x1: 14.8, y1: 5.6, x2: 16.0, y2: 5.6, huongMo: 'bac' as const, cao: 1.95 },
        ]
      : [
          { x1: 20.4, y1: 5.6, x2: 21.8, y2: 5.6, huongMo: 'bac' as const, cao: 2.0 },
          { x1: 26.2, y1: 5.6, x2: 27.6, y2: 5.6, huongMo: 'bac' as const, cao: 2.0 },
        ]),
    { x1: mx(16.6), y1: 7.8, x2: mx(18.2), y2: 7.8, huongMo: 'nam', doiCanh: true, cao: 2.05 },
    { x1: mx(14.6), y1: 9.1, x2: mx(14.6), y2: 10.5, huongMo: isLeft ? 'dong' : 'tay', cao: 2.0 },
    { x1: mx(14.6), y1: 13.1, x2: mx(14.6), y2: 14.5, huongMo: isLeft ? 'dong' : 'tay', cao: 2.0 },
    { x1: mx(22.0), y1: 9.1, x2: mx(22.0), y2: 10.5, huongMo: isLeft ? 'dong' : 'tay', cao: 2.0 },
    { x1: mx(22.0), y1: 13.1, x2: mx(22.0), y2: 14.5, huongMo: isLeft ? 'dong' : 'tay', cao: 2.0 },
    { x1: mx(22.0), y1: 17.6, x2: mx(22.0), y2: 19.2, huongMo: isLeft ? 'dong' : 'tay', doiCanh: true, cao: 2.05 },
  ];

  const noiThat: NoiThatPhongCad[] = [
    ...(isLeft
      ? [
          { loai: noiThat45 === 'sofa' ? ('sofa' as const) : ('giuong-benh' as const), cx: 3.4, cy: 2.4, w: 2.4, d: 1.0 },
          { loai: noiThat45 === 'sofa' ? ('sofa' as const) : ('giuong-benh' as const), cx: 10.3, cy: 2.4, w: 2.4, d: 1.0 },
          { loai: 'thang-may' as const, cx: 19.2, cy: 1.5, w: 2.3, d: 1.8, goc: -90 },
          { loai: 'thang-may' as const, cx: 19.2, cy: 3.8, w: 2.3, d: 1.8, goc: -90 },
        ]
      : [
          { loai: 'thang-may' as const, cx: 8.8, cy: 1.5, w: 2.2, d: 1.75, goc: 90 },
          { loai: 'thang-may' as const, cx: 8.8, cy: 3.8, w: 2.2, d: 1.75, goc: 90 },
          { loai: 'cau-thang-bo' as const, cx: 14.5, cy: 1.5, w: 4.4, d: 2.0 },
          { loai: 'thang-may' as const, cx: 15.6, cy: 3.9, w: 2.3, d: 1.75, goc: 90 },
          { loai: 'giuong-benh' as const, cx: 21.0, cy: 2.2, w: 1.85, d: 0.9 },
          { loai: 'giuong-benh' as const, cx: 26.8, cy: 2.2, w: 1.85, d: 0.9 },
        ]),
    // Nội thất 3 phòng cánh 45° (phòng 1 để trống 1 góc nếu đặt PC Phòng khám 2)
    ...(!anNhanPhong45Dau
      ? [
          { loai: noiThat45, cx: mx(4.65), cy: 12.35, w: 2.1, d: 0.92, goc: isLeft ? 45 : -45 },
        ]
      : [
          { loai: 'giuong-benh' as const, cx: mx(3.65), cy: 11.75, w: 1.75, d: 0.85, goc: isLeft ? 45 : -45 },
        ]),
    { loai: noiThat45, cx: mx(7.55), cy: 15.25, w: 1.85, d: 0.88, goc: isLeft ? 45 : -45 },
    { loai: noiThat45, cx: mx(9.15), cy: 16.85, w: 1.85, d: 0.88, goc: isLeft ? 45 : -45 },
    { loai: noiThat45, cx: mx(11.15), cy: 18.85, w: 1.85, d: 0.88, goc: isLeft ? 45 : -45 },
    { loai: noiThat45, cx: mx(12.75), cy: 20.45, w: 1.85, d: 0.88, goc: isLeft ? 45 : -45 },
    // Nội thất cụm giữa (P. Hành chính & P. Họp) nếu không đặt PC
    ...(!anNhanPhongGiuaTren ? [{ loai: 'ban-hop' as const, cx: mx(17.4), cy: 9.8, w: 2.8, d: 1.2 }] : [{ loai: 'tu-ho-so' as const, cx: mx(19.4), cy: 9.8, w: 0.72, d: 2.2 }]),
    ...(!anNhanPhongGiuaDuoi ? [{ loai: 'ban-hop' as const, cx: mx(17.4), cy: 13.8, w: 2.8, d: 1.35 }] : [{ loai: 'tu-ho-so' as const, cx: mx(19.4), cy: 13.8, w: 0.72, d: 2.2 }]),
    // Nội thất Lõi Trung tâm (2 P. Giảng viên + P. Huấn luyện / Sinh hoạt)
    { loai: 'ban-hop', cx: mx(26.0), cy: 9.8, w: 3.0, d: 1.3 },
    { loai: 'ban-hop', cx: mx(26.0), cy: 13.8, w: 3.0, d: 1.3 },
    { loai: 'ban-hop', cx: mx(26.0), cy: 18.6, w: 4.4, d: 2.0 },
  ];

  const nhanBuongSan: NhanKhuTrongPhongCad[] = [
    ...(isLeft
      ? [
          { nhan: nhanPhongBac[0], x: 3.4, y: 4.5, laPhongTrong: true },
          { nhan: nhanPhongBac[1], x: 10.3, y: 4.5, laPhongTrong: true },
          { nhan: 'VS', x: 15.3, y: 1.6, laPhongTrong: true },
          { nhan: 'TM 4–5', x: 19.2, y: 4.9, laPhongTrong: true },
        ]
      : [
          { nhan: 'TM 6–7', x: 8.8, y: 4.9, laPhongTrong: true },
          { nhan: 'Thang 2 | TM 8', x: 14.5, y: 4.9, laPhongTrong: true },
          { nhan: nhanPhongBac[0], x: 21.1, y: 4.5, laPhongTrong: true },
          { nhan: nhanPhongBac[1], x: 26.9, y: 4.5, laPhongTrong: true },
        ]),
    { nhan: 'Hành lang chính', x: mx(24.5), y: 6.7, laPhongTrong: true },
    { nhan: 'Kho', x: mx(2.1), y: 9.6, laPhongTrong: true },
    ...(!anNhanPhong45Dau ? [{ nhan: nhanPhong45[0], x: mx(4.5), y: 14.4, laPhongTrong: true }] : []),
    { nhan: nhanPhong45[1], x: mx(8.2), y: 18.0, laPhongTrong: true },
    { nhan: nhanPhong45[2], x: mx(11.8), y: 21.5, laPhongTrong: true },
    ...(!anNhanPhongGiuaTren ? [{ nhan: nhanPhongGiuaTren, x: mx(17.4), y: 11.1, laPhongTrong: true }] : []),
    ...(!anNhanPhongGiuaDuoi ? [{ nhan: nhanPhongGiuaDuoi, x: mx(17.4), y: 15.1, laPhongTrong: true }] : []),
    { nhan: 'VS', x: mx(18.8), y: 17.9, laPhongTrong: true },
    { nhan: 'P. Giảng viên', x: mx(26.0), y: 11.1, laPhongTrong: true },
    { nhan: 'P. Giảng viên', x: mx(26.0), y: 15.1, laPhongTrong: true },
    { nhan: 'P. Huấn luyện | SHC', x: mx(26.0), y: 20.6, laPhongTrong: true },
  ];

  return {
    rw: RW,
    rd: RD,
    daGiacSan,
    tuongNgoaiBoSung,
    trucCadPhong: trucCad,
    huongHanhLang: `Khớp 1:1 tang-${tang}.webp | Cánh ${isLeft ? 'Trái' : 'Phải'} Tháp chữ V: Lõi P. Giảng viên – P. Huấn luyện | Hành lang dọc | Cụm ${nhanPhongGiuaTren} & ${nhanPhongGiuaDuoi} + VS | Quầy trực góc 45° | Cặp Kho & 3 phòng lớn cánh 45°`,
    loaiSan,
    vachNoiBo,
    cuaSo: [
      ...(isLeft
        ? [
            { canh: 'bac' as const, tu: 0.8, den: 6.0 },
            { canh: 'bac' as const, tu: 7.6, den: 13.0 },
          ]
        : [
            { canh: 'bac' as const, tu: 19.0, den: 23.2 },
            { canh: 'bac' as const, tu: 24.8, den: 29.0 },
          ]),
      { canh: 'nam', tu: isLeft ? 22.6 : 0.8, den: isLeft ? 29.2 : 7.4 },
    ],
    cuaRaVao: [],
    khoangMoTuongBao,
    cuaNoiBo,
    noiThat,
    nhanKhu: [],
    nhanBuongSan,
    viTriMay: viTriMayBuilder(mx, isLeft),
  };
}

/** Khuôn chuẩn 1:1 Dải Hành chính Bắc Tầng 2 (`tang-2.webp` Trục 9–12.7 | G–F): cửa sổ Bắc + phòng đúng tỷ lệ (ô đơn hẹp dọc hoặc ô đôi rộng) + Hành lang phụ Khu Hành chính phía Nam mở thông 2 đầu */
function taoKhuonVanPhongHanhChinh(opts: {
  tenPhongNgan: string;
  trucCad: string;
  prefixLan: string;
  startPort: number;
  soMay: number;
  rongDoi?: boolean;
  nhanTrai?: string;
  nhanPhai?: string;
  nhanDoiDien?: string;
}): BanVePhongCad3D {
  const {
    tenPhongNgan,
    trucCad,
    prefixLan,
    startPort,
    soMay,
    rongDoi = false,
    nhanTrai = '← Hành lang Khu Hành chính',
    nhanPhai = 'Hành lang Khu Hành chính →',
    nhanDoiDien = 'Hành lang phụ Khu Hành chính',
  } = opts;
  const rw = rongDoi ? 16.4 : soMay >= 5 ? 14.4 : 11.8;
  const roomD = rongDoi ? 11.6 : soMay >= 5 ? 14.2 : 12.2;
  const rd = roomD + 2.8;
  const doorX1 = rongDoi ? 7.4 : rw - 3.6;
  const doorX2 = rongDoi ? 9.0 : rw - 2.0;

  const vachNoiBo: TuongPhongCad[] = [
    // Tường mặt Hành lang phụ phía Nam (Y = roomD) chừa cửa 1.6m mở vào phòng
    { x1: 0.2, y1: roomD, x2: doorX1, y2: roomD, cao: 2.35, loai: 'vach' },
    { x1: doorX2, y1: roomD, x2: rw - 0.2, y2: roomD, cao: 2.35, loai: 'vach' },
  ];

  const cuaNoiBo: CuaNoiBoPhongCad[] = [
    { x1: doorX1, y1: roomD, x2: doorX2, y2: roomD, huongMo: 'bac', cao: 2.05 },
  ];

  const noiThat: NoiThatPhongCad[] =
    soMay <= 2
      ? [
          { loai: 'cay-xanh', cx: rw - 1.0, cy: 1.0, w: 0.82, d: 0.82 },
          { loai: 'tu-ho-so', cx: 0.95, cy: 7.4, w: 0.8, d: 3.4 },
          { loai: 'tu-ho-so', cx: 3.6, cy: roomD - 0.85, w: 3.6, d: 0.78 },
        ]
      : rongDoi
        ? [
            { loai: 'cay-xanh', cx: 1.0, cy: 1.0, w: 0.82, d: 0.82 },
            { loai: 'cay-xanh', cx: rw - 1.0, cy: 1.0, w: 0.82, d: 0.82 },
            { loai: 'tu-ho-so', cx: 3.4, cy: roomD - 0.85, w: 3.8, d: 0.78 },
            { loai: 'tu-ho-so', cx: rw - 3.4, cy: roomD - 0.85, w: 3.8, d: 0.78 },
          ]
        : [
            { loai: 'cay-xanh', cx: 1.0, cy: 1.0, w: 0.82, d: 0.82 },
            { loai: 'tu-ho-so', cx: 3.4, cy: roomD - 0.85, w: 3.8, d: 0.78 },
          ];

  const nhanBuongSan: NhanKhuTrongPhongCad[] = [
    { nhan: tenPhongNgan, x: rw * 0.5, y: roomD * 0.76, laPhongTrong: true },
    { nhan: nhanDoiDien, x: rw * 0.5, y: roomD + 1.45, laPhongTrong: true },
  ];

  // Lãnh đạo ngồi sát cửa sổ Bắc quay xuống phòng; nhân viên xếp dọc áp 2 tường Tây – Đông chừa lối đi thoáng ra cửa Nam
  const slots: Array<{ khopTen?: string[]; x: number; y: number; huongQuay: number; kieuBan: ViTriMayTheoCad['kieuBan']; moTa: string }> =
    soMay <= 2
      ? [
          { khopTen: ['trưởng phòng', 'trưởng khoa'], x: 3.4, y: 2.55, huongQuay: 180, kieuBan: 'lanh-dao', moTa: 'Góc Bắc-Tây sát cửa sổ | Bàn Trưởng phòng' },
          { khopTen: ['phó phòng'], x: rw - 3.4, y: 2.55, huongQuay: 180, kieuBan: 'lanh-dao', moTa: 'Góc Bắc-Đông sát cửa sổ | Bàn Phó phòng' },
          { khopTen: ['hành chính 1', '1'], x: rw - 2.6, y: 7.0, huongQuay: -90, kieuBan: 'ban-may', moTa: 'Dãy tường Đông | Bàn Hành chính 1' },
          { khopTen: ['hành chính 2', '2'], x: 2.6, y: 7.0, huongQuay: 90, kieuBan: 'ban-may', moTa: 'Dãy tường Tây | Bàn Hành chính 2' },
        ]
      : rongDoi
        ? [
            { khopTen: ['trưởng phòng', 'trưởng khoa'], x: 4.2, y: 2.45, huongQuay: 180, kieuBan: 'lanh-dao', moTa: 'Góc Bắc-Tây sát cửa sổ | Bàn Trưởng phòng' },
            { khopTen: ['phó phòng'], x: rw - 4.2, y: 2.45, huongQuay: 180, kieuBan: 'lanh-dao', moTa: 'Góc Bắc-Đông sát cửa sổ | Bàn Phó phòng' },
            { khopTen: ['hành chính 1', '1'], x: 4.2, y: 2.45, huongQuay: 180, kieuBan: 'ban-may', moTa: 'Góc Bắc-Tây sát cửa sổ | Bàn Hành chính 1' },
            { khopTen: ['hành chính 2', '2'], x: 2.8, y: 7.1, huongQuay: 90, kieuBan: 'ban-may', moTa: 'Dãy tường Tây | Bàn Hành chính 2' },
            { khopTen: ['hành chính 3', '3'], x: rw - 2.8, y: 7.1, huongQuay: -90, kieuBan: 'ban-may', moTa: 'Dãy tường Đông | Bàn Hành chính 3' },
            { khopTen: ['hành chính 4', '4'], x: 8.2, y: 7.1, huongQuay: 180, kieuBan: 'ban-may', moTa: 'Giữa phòng | Bàn Hành chính 4' },
          ]
        : [
            { khopTen: ['trưởng phòng', 'trưởng khoa'], x: 3.15, y: 2.45, huongQuay: 180, kieuBan: 'lanh-dao', moTa: 'Góc Bắc-Tây sát cửa sổ | Bàn Trưởng phòng' },
            { khopTen: ['phó phòng'], x: rw - 3.15, y: 2.45, huongQuay: 180, kieuBan: 'lanh-dao', moTa: 'Góc Bắc-Đông sát cửa sổ | Bàn Phó phòng' },
            { khopTen: ['hành chính 1', '1'], x: 2.6, y: 6.95, huongQuay: 90, kieuBan: 'ban-may', moTa: 'Dãy tường Tây | Bàn Hành chính 1' },
            { khopTen: ['hành chính 2', '2'], x: rw - 2.6, y: 6.95, huongQuay: -90, kieuBan: 'ban-may', moTa: 'Dãy tường Đông | Bàn Hành chính 2' },
            { khopTen: ['hành chính 3', '3'], x: 2.6, y: 10.4, huongQuay: 90, kieuBan: 'ban-may', moTa: 'Dãy tường Tây dưới | Bàn Hành chính 3' },
            { khopTen: ['hành chính 4', '4'], x: rw - 2.6, y: 10.4, huongQuay: -90, kieuBan: 'ban-may', moTa: 'Dãy tường Đông dưới | Bàn Hành chính 4' },
          ];

  const viTriMay: ViTriMayTheoCad[] = slots.map((s, idx) => ({
    khopTen: s.khopTen,
    x: s.x,
    y: s.y,
    w: s.kieuBan === 'lanh-dao' ? 1.95 : 1.82,
    d: s.kieuBan === 'lanh-dao' ? 1.04 : 0.94,
    huongQuay: s.huongQuay,
    kieuBan: s.kieuBan,
    congLanCad: `${prefixLan}.${String(startPort + idx).padStart(2, '0')}`,
    moTaGocCad: s.moTa,
  }));

  return {
    rw,
    rd,
    trucCadPhong: trucCad,
    huongHanhLang: `Khớp 1:1 tang-2.webp | Dải Hành chính Bắc: cửa sổ mặt Bắc, cửa mở xuống Hành lang phụ phía Nam (${nhanTrai} | ${nhanPhai})`,
    loaiSan: 'gach-y-te',
    vachNoiBo,
    cuaSo: [
      { canh: 'bac', tu: 1.4, den: rw * 0.46 },
      { canh: 'bac', tu: rw * 0.54, den: rw - 1.4 },
    ],
    cuaRaVao: [],
    khoangMoTuongBao: [
      { canh: 'tay', tu: roomD, den: rd, kieu: 'mo', nhanLoi: nhanTrai },
      { canh: 'dong', tu: roomD, den: rd, kieu: 'mo', nhanLoi: nhanPhai },
      { canh: 'nam', tu: 0, den: rw, kieu: 'mo' },
    ],
    cuaNoiBo,
    noiThat,
    nhanKhu: [],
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
      trucCadPhong: 'Trục 8–9 | E–D (Tầng hầm | Cửa đôi giữa Bắc mở ra Hành lang kỹ thuật -3.150 | Ban Quản trị tòa nhà)',
      huongHanhLang: 'Khớp 1:1 tang-0.webp & mặt bằng Hầm | 1 phòng thông suốt (không chia vách) | Cửa đôi chính giữa tường Bắc mở ra Hành lang kỹ thuật (-3.150) | Tủ Rack áp tường Đông',
      loaiSan: 'ky-thuat',
      vachNoiBo: [],
      cuaSo: [],
      cuaRaVao: [{ canh: 'bac', viTri: 9.0, rong: 2.0, nhan: '↑ Hành lang kỹ thuật (-3.150) · Bãi xe máy' }],
      noiThat: [
        { loai: 'cot-ket-cau', cx: 0.45, cy: 12.55, w: 0.65, d: 0.65 },
        { loai: 'cot-ket-cau', cx: 19.55, cy: 12.55, w: 0.65, d: 0.65 },
        { loai: 'man-hinh-tv', cx: 5.2, cy: 0.35, w: 3.4, d: 0.22 },
        { loai: 'man-hinh-tv', cx: 14.8, cy: 0.35, w: 3.4, d: 0.22 },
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
        // Dãy Bắc: 3 trạm giám sát trung tâm ICU (quay mặt Bắc quan sát trực diện 5 giường ICU)
        { khopTen: ['icu 1'], x: 5.0, y: 3.98, w: 1.8, d: 0.94, huongQuay: 0, kieuBan: 'quay', congLanCad: 'T1.SW02.20', moTaGocCad: 'Phòng Hồi sức tích cực (ICU) | Trạm 1 hướng dãy giường ICU' },
        { khopTen: ['icu 2'], x: 10.7, y: 3.98, w: 1.8, d: 0.94, huongQuay: 0, kieuBan: 'quay', congLanCad: 'T1.SW02.21', moTaGocCad: 'Phòng Hồi sức tích cực (ICU) | Trạm 2 hướng dãy giường ICU' },
        { khopTen: ['icu 3'], x: 16.4, y: 3.98, w: 1.8, d: 0.94, huongQuay: 0, kieuBan: 'quay', congLanCad: 'T1.SW02.22', moTaGocCad: 'Phòng Hồi sức tích cực (ICU) | Trạm 3 hướng dãy giường ICU' },
        // Trung tâm: 4 máy Phòng Cấp cứu áp sát quầy trung tâm
        { khopTen: ['cấp cứu 1'], x: 10.4, y: 10.75, w: 1.65, d: 0.92, huongQuay: 180, kieuBan: 'quay', congLanCad: 'T1.SW02.17', moTaGocCad: 'Phòng Cấp cứu trung tâm | Quầy 1' },
        { khopTen: ['cấp cứu 2'], x: 14.8, y: 10.75, w: 1.65, d: 0.92, huongQuay: 180, kieuBan: 'quay', congLanCad: 'T1.SW02.16', moTaGocCad: 'Phòng Cấp cứu trung tâm | Quầy 2' },
        { khopTen: ['cấp cứu 3'], x: 10.4, y: 13.05, w: 1.65, d: 0.92, huongQuay: 0, kieuBan: 'quay', congLanCad: 'T1.SW02.19', moTaGocCad: 'Phòng Cấp cứu trung tâm | Quầy 3' },
        { khopTen: ['cấp cứu 4'], x: 14.8, y: 13.05, w: 1.65, d: 0.92, huongQuay: 0, kieuBan: 'quay', congLanCad: 'T1.SW02.18', moTaGocCad: 'Phòng Cấp cứu trung tâm | Quầy 4' },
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

    // Tab 1: Khu X-Quang | CT | MRI | P. Đọc phim eFilm & Hành chính CĐHA + Thang máy 4–5 (khớp 1:1 tang-1.webp & bảng Tầng 1)
    return {
      rw: 29.8,
      rd: 16.4,
      trucCadPhong: 'Trục 5–10 | D–G (Tầng 1 | Khoa Chẩn đoán hình ảnh — Khu X-Quang | CT | MRI — Khớp 1:1 tang-1.webp)',
      huongHanhLang:
        'Khớp 1:1 tang-1.webp & bảng Tầng 1 | Dãy Bắc: P. KT MRI, P. Chụp MRI, P. Đọc phim (eFilm 1), P. Máy, P. Trưởng khoa & P. Hành chính CĐHA | Hành lang Kỹ thuật giữa: eFilm 2 & Điều khiển CT/X-Quang + Thang máy 4–5 đầu Đông | Dãy Nam giáp Khu chờ: P. Chuẩn bị, P. Chụp CT, P. Tán sỏi & P. X-Quang 1–3',
      loaiSan: 'gach-y-te',
      vachNoiBo: [
        // Dãy Bắc (Y = 0.2..5.2): P. KT MRI | P. Chụp MRI | P. Đọc phim | P. Máy | P. Trưởng khoa | P. Hành chính CĐHA
        { x1: 4.0, y1: 0.2, x2: 4.0, y2: 5.2, cao: 2.5, loai: 'vach' },
        { x1: 9.6, y1: 0.2, x2: 9.6, y2: 5.2, cao: 2.5, loai: 'vach' },
        { x1: 14.0, y1: 0.2, x2: 14.0, y2: 5.2, cao: 2.3, loai: 'vach' },
        { x1: 18.4, y1: 0.2, x2: 18.4, y2: 5.2, cao: 2.3, loai: 'vach' },
        { x1: 23.0, y1: 0.2, x2: 23.0, y2: 5.2, cao: 2.3, loai: 'vach' },
        // Vách kính chì ngăn Dãy Bắc với Hành lang Kỹ thuật CĐHA (chừa cửa P. Đọc phim & P. Hành chính)
        { x1: 0.2, y1: 5.2, x2: 11.2, y2: 5.2, cao: 2.3, loai: 'kinh' },
        { x1: 12.6, y1: 5.2, x2: 24.4, y2: 5.2, cao: 2.3, loai: 'kinh' },
        { x1: 25.8, y1: 5.2, x2: 29.6, y2: 5.2, cao: 2.3, loai: 'vach' },
        // Vách lõi Thang máy 4–5 phía Đông (X = 25.8..29.6, Y = 5.2..14.4) mở sang Sảnh thang Tầng 1
        { x1: 25.8, y1: 5.2, x2: 25.8, y2: 14.4, cao: 2.35, loai: 'vach' },
        { x1: 25.8, y1: 14.4, x2: 29.6, y2: 14.4, cao: 2.35, loai: 'vach' },

        // Dãy Nam giáp Khu chờ (Y = 9.4..14.4, X = 0.2..25.8): P. Chuẩn bị | P. Chụp CT | P. Tán sỏi | P. X-Quang 3 | P. X-Quang 2 | P. X-Quang 1
        { x1: 0.2, y1: 9.4, x2: 25.8, y2: 9.4, cao: 2.3, loai: 'kinh' },
        { x1: 3.6, y1: 9.4, x2: 3.6, y2: 14.4, cao: 2.4, loai: 'vach' },
        { x1: 8.4, y1: 9.4, x2: 8.4, y2: 14.4, cao: 2.4, loai: 'vach' },
        { x1: 12.4, y1: 9.4, x2: 12.4, y2: 14.4, cao: 2.4, loai: 'vach' },
        { x1: 16.8, y1: 9.4, x2: 16.8, y2: 14.4, cao: 2.4, loai: 'vach' },
        { x1: 21.2, y1: 9.4, x2: 21.2, y2: 14.4, cao: 2.4, loai: 'vach' },
        // Mặt hành lang chờ phía Nam (khe cửa từng phòng chụp)
        { x1: 0.2, y1: 14.4, x2: 2.0, y2: 14.4, cao: 2.1, loai: 'vach' },
        { x1: 3.0, y1: 14.4, x2: 6.6, y2: 14.4, cao: 2.1, loai: 'vach' },
        { x1: 7.6, y1: 14.4, x2: 10.6, y2: 14.4, cao: 2.1, loai: 'vach' },
        { x1: 11.6, y1: 14.4, x2: 15.0, y2: 14.4, cao: 2.1, loai: 'vach' },
        { x1: 16.0, y1: 14.4, x2: 19.4, y2: 14.4, cao: 2.1, loai: 'vach' },
        { x1: 20.4, y1: 14.4, x2: 23.8, y2: 14.4, cao: 2.1, loai: 'vach' },
        { x1: 24.8, y1: 14.4, x2: 25.8, y2: 14.4, cao: 2.1, loai: 'vach' },
      ],
      cuaSo: [
        { canh: 'bac', tu: 0.6, den: 3.4 },
        { canh: 'bac', tu: 4.6, den: 9.0 },
        { canh: 'bac', tu: 10.2, den: 13.4 },
        { canh: 'bac', tu: 14.6, den: 17.8 },
        { canh: 'bac', tu: 19.0, den: 22.4 },
        { canh: 'bac', tu: 23.6, den: 29.0 },
      ],
      cuaRaVao: [],
      khoangMoTuongBao: [
        { canh: 'nam', tu: 0, den: 29.8, kieu: 'mo', nhanLoi: 'Khu chờ Khoa CĐHA · Đối diện Quầy Trực đêm' },
        { canh: 'dong', tu: 5.2, den: 16.4, kieu: 'mo', nhanLoi: 'Sảnh thang Tầng 1 →' },
        { canh: 'tay', tu: 14.4, den: 16.4, kieu: 'mo', nhanLoi: '← Cấp cứu' },
      ],
      cuaNoiBo: [
        { x1: 11.2, y1: 5.2, x2: 12.6, y2: 5.2, huongMo: 'bac', cao: 1.95 },
        { x1: 24.4, y1: 5.2, x2: 25.8, y2: 5.2, huongMo: 'bac', cao: 1.95 },
        { x1: 2.0, y1: 14.4, x2: 3.0, y2: 14.4, huongMo: 'bac', cao: 1.9 },
        { x1: 6.6, y1: 14.4, x2: 7.6, y2: 14.4, huongMo: 'bac', cao: 1.9 },
        { x1: 10.6, y1: 14.4, x2: 11.6, y2: 14.4, huongMo: 'bac', cao: 1.9 },
        { x1: 15.0, y1: 14.4, x2: 16.0, y2: 14.4, huongMo: 'bac', cao: 1.9 },
        { x1: 19.4, y1: 14.4, x2: 20.4, y2: 14.4, huongMo: 'bac', cao: 1.9 },
        { x1: 23.8, y1: 14.4, x2: 24.8, y2: 14.4, huongMo: 'bac', cao: 1.9 },
      ],
      noiThat: [
        // Máy MRI & thiết bị Dãy Bắc + Lõi Thang máy 4–5 Đông
        { loai: 'tu-thuoc', cx: 2.0, cy: 2.2, w: 2.4, d: 1.2 },
        { loai: 'may-cdha', cx: 6.8, cy: 2.5, w: 3.4, d: 2.2 },
        { loai: 'ban-lab', cx: 16.2, cy: 2.4, w: 2.8, d: 1.2 },
        { loai: 'ban-hop', cx: 20.7, cy: 2.4, w: 2.6, d: 1.3 },
        { loai: 'tu-ho-so', cx: 28.8, cy: 2.6, w: 0.78, d: 2.8 },
        { loai: 'thang-may', cx: 27.7, cy: 7.6, w: 2.4, d: 2.1, goc: -90 },
        { loai: 'thang-may', cx: 27.7, cy: 11.4, w: 2.4, d: 2.1, goc: -90 },
        // Máy CT, Tán sỏi & X-Quang 1–3 Dãy Nam
        { loai: 'giuong-benh', cx: 1.9, cy: 11.4, w: 1.75, d: 0.9 },
        { loai: 'may-cdha', cx: 6.0, cy: 11.6, w: 3.0, d: 2.0 },
        { loai: 'may-cdha', cx: 10.4, cy: 11.6, w: 2.4, d: 1.8 },
        { loai: 'may-cdha', cx: 14.6, cy: 11.6, w: 2.6, d: 1.8 },
        { loai: 'may-cdha', cx: 19.0, cy: 11.6, w: 2.6, d: 1.8 },
        { loai: 'may-cdha', cx: 23.4, cy: 11.6, w: 2.4, d: 1.8 },
        // Ghế Khu chờ CĐHA phía Nam
        { loai: 'ghe-cho', cx: 8.6, cy: 15.5, w: 6.2, d: 0.8 },
        { loai: 'ghe-cho', cx: 18.0, cy: 15.5, w: 5.4, d: 0.8 },
      ],
      nhanKhu: [],
      nhanBuongSan: [
        { nhan: 'P. KT MRI', x: 2.0, y: 4.35, laPhongTrong: true },
        { nhan: 'P. Chụp MRI', x: 6.8, y: 4.45, laPhongTrong: true },
        { nhan: 'P. Đọc phim', x: 11.8, y: 4.55 },
        { nhan: 'P. Máy', x: 16.2, y: 4.35, laPhongTrong: true },
        { nhan: 'P. Trưởng khoa', x: 20.7, y: 4.35, laPhongTrong: true },
        { nhan: 'P. Hành chính CĐHA', x: 26.2, y: 4.5 },
        { nhan: 'P. Kỹ thuật Khoa CĐHA', x: 3.4, y: 7.25, laPhongTrong: true },
        { nhan: 'TM 4–5', x: 27.7, y: 13.7, laPhongTrong: true },
        { nhan: 'Chuẩn bị', x: 1.9, y: 13.5, laPhongTrong: true },
        { nhan: 'P. Chụp CT', x: 6.0, y: 13.6, laPhongTrong: true },
        { nhan: 'P. Tán sỏi', x: 10.4, y: 13.6, laPhongTrong: true },
        { nhan: 'P. X-Quang 3', x: 14.6, y: 13.6, laPhongTrong: true },
        { nhan: 'P. X-Quang 2', x: 19.0, y: 13.6, laPhongTrong: true },
        { nhan: 'P. X-Quang 1', x: 23.4, y: 13.6, laPhongTrong: true },
      ],
      viTriMay: [
        { khopTen: ['hành chính'], x: 25.8, y: 2.65, w: 1.85, d: 0.94, huongQuay: 180, kieuBan: 'ban-may', congLanCad: 'T1.SW02.28', moTaGocCad: 'Phòng Hành chính CĐHA (góc Đông-Bắc sát Sảnh thang)' },
        // eFilm 1 đặt đúng Phòng Đọc phim sát P. Chụp MRI (T1.SW02.25); eFilm 2 & CT/X-Quang dọc hành lang kính chì quan sát trực diện CT & X-Quang 1–3
        { khopTen: ['efilm 1'], x: 11.8, y: 2.55, w: 1.85, d: 0.94, huongQuay: 180, kieuBan: 'ban-may', congLanCad: 'T1.SW02.25', moTaGocCad: 'Phòng Đọc phim (sát P. Chụp MRI) | Trạm đọc phim eFilm 1' },
        { khopTen: ['efilm 2'], x: 10.6, y: 8.4, w: 1.85, d: 0.94, huongQuay: 180, kieuBan: 'ban-may', congLanCad: 'T1.SW02.31', moTaGocCad: 'Hành lang kỹ thuật kính chì | Trạm đọc phim eFilm 2' },
        { khopTen: ['x-quang', 'ct'], x: 18.8, y: 8.4, w: 1.85, d: 0.94, huongQuay: 180, kieuBan: 'ban-may', congLanCad: 'T1.SW02.33', moTaGocCad: 'Hành lang kỹ thuật kính chì | Trạm điều khiển CT & X-Quang 1–3' },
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

  // ================= TẦNG 2 — KHOA XÉT NGHIỆM (KHỚP 1:1 tang-2.webp & BẢNG TẦNG 2: LAB TÂY + TIỆT TRÙNG/TM1/NH MÁU + VS/THANG 1/LÔ GIA + LAB GPB/VI SINH/HC XN + ĐỌC KQ/LẤY MẪU/TIẾP NHẬN — 11 MÁY) =================
  if (maKhoaPhong === 'KXN') {
    return {
      rw: 27.8,
      rd: 19.6,
      trucCadPhong: 'Trục 1–7 | D–G (Tầng 2 | Khoa Xét nghiệm — Khớp 1:1 tang-2.webp)',
      huongHanhLang:
        'Khớp 1:1 tang-2.webp & bảng Tầng 2 | Cánh Tây: XN Tự động & Sinh hóa – Huyết học | Dải giữa: Tiệt trùng, Kho hóa chất, TM 1, Ngân hàng máu & Vệ sinh, Cầu thang bộ 1, Lô gia | Cánh Đông: Lab GPB, Lab Vi sinh & Hành chính XN | Mặt Nam giáp Khu chờ: Đọc KQ, Lấy mẫu BP & Tiếp nhận',
      loaiSan: 'vo-trung',
      vachNoiBo: [
        // Cánh Tây (X = 0.2..11.2, Y = 0.2..12.6): 3 khu Lab XN tự động & Sinh hóa - Huyết học
        { x1: 11.2, y1: 0.2, x2: 11.2, y2: 12.6, cao: 2.2, loai: 'kinh' },
        { x1: 0.2, y1: 4.4, x2: 9.4, y2: 4.4, cao: 2.1, loai: 'kinh' },
        { x1: 0.2, y1: 8.6, x2: 9.4, y2: 8.6, cao: 2.1, loai: 'kinh' },
        { x1: 0.2, y1: 12.6, x2: 9.2, y2: 12.6, cao: 2.2, loai: 'kinh' },

        // Dải giữa 1 (X = 11.2..15.0): Tiệt trùng / Kho hóa chất / TM 1 / Ngân hàng máu
        { x1: 15.0, y1: 0.2, x2: 15.0, y2: 12.6, cao: 2.2, loai: 'vach' },
        { x1: 11.2, y1: 4.4, x2: 15.0, y2: 4.4, cao: 2.1, loai: 'vach' },
        { x1: 11.2, y1: 8.4, x2: 15.0, y2: 8.4, cao: 2.1, loai: 'vach' },
        { x1: 11.2, y1: 12.6, x2: 13.6, y2: 12.6, cao: 2.2, loai: 'vach' },

        // Dải giữa 2 (X = 15.0..17.6): Vệ sinh (Bắc) | Cầu thang bộ 1 (giữa) | Lô gia (Nam) — khớp 1:1 tang-2.webp!
        { x1: 15.0, y1: 3.6, x2: 17.6, y2: 3.6, cao: 2.1, loai: 'vach' },
        { x1: 15.0, y1: 9.8, x2: 17.6, y2: 9.8, cao: 2.1, loai: 'vach' },

        // Cánh Đông (X = 17.6..27.6): Lab GPB, Lab Vi sinh (Bắc) & P. Hành chính XN, Tiệt trùng, Kho (Nam)
        { x1: 17.6, y1: 0.2, x2: 17.6, y2: 12.6, cao: 2.2, loai: 'vach' },
        { x1: 22.6, y1: 0.2, x2: 22.6, y2: 6.0, cao: 2.2, loai: 'vach' },
        { x1: 17.6, y1: 6.0, x2: 27.6, y2: 6.0, cao: 2.2, loai: 'vach' },
        { x1: 24.0, y1: 6.0, x2: 24.0, y2: 12.6, cao: 2.2, loai: 'vach' },
        { x1: 24.0, y1: 9.2, x2: 27.6, y2: 9.2, cao: 2.1, loai: 'vach' },
        { x1: 17.6, y1: 12.6, x2: 20.0, y2: 12.6, cao: 2.2, loai: 'vach' },
        { x1: 21.2, y1: 12.6, x2: 27.6, y2: 12.6, cao: 2.2, loai: 'vach' },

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
        { canh: 'bac', tu: 18.2, den: 22.0 },
        { canh: 'bac', tu: 23.2, den: 27.0 },
        { canh: 'tay', tu: 0.8, den: 3.8 },
        { canh: 'tay', tu: 5.0, den: 8.0 },
        { canh: 'tay', tu: 9.2, den: 12.0 },
      ],
      cuaRaVao: [],
      khoangMoTuongBao: [
        { canh: 'nam', tu: 0, den: 27.8, kieu: 'mo', nhanLoi: 'Khu chờ Xét nghiệm · Giáp P. 32–36' },
        { canh: 'dong', tu: 12.6, den: 19.6, kieu: 'mo', nhanLoi: 'Hành lang Khoa XN · Kho VTYT →' },
      ],
      cuaNoiBo: [
        { x1: 9.2, y1: 12.6, x2: 11.2, y2: 12.6, huongMo: 'bac', doiCanh: true, cao: 2.0 },
        { x1: 13.6, y1: 12.6, x2: 15.0, y2: 12.6, huongMo: 'bac', cao: 2.0 },
        { x1: 20.0, y1: 12.6, x2: 21.2, y2: 12.6, huongMo: 'bac', cao: 2.0 },
        { x1: 5.2, y1: 17.2, x2: 6.6, y2: 17.2, huongMo: 'bac', cao: 1.75 },
      ],
      noiThat: [
        // Bàn phân tích cánh Tây
        { loai: 'ban-lab', cx: 5.4, cy: 1.55, w: 8.2, d: 1.0 },
        { loai: 'ban-lab', cx: 5.4, cy: 5.75, w: 8.2, d: 1.0 },
        { loai: 'ban-lab', cx: 5.4, cy: 9.85, w: 8.2, d: 1.0 },
        // Dải giữa 1: Tiệt trùng | Kho hóa chất | Thang máy 1 | Ngân hàng máu
        { loai: 'tu-thuoc', cx: 13.1, cy: 1.6, w: 2.0, d: 0.9 },
        { loai: 'tu-thuoc', cx: 13.1, cy: 4.5, w: 2.0, d: 0.9 },
        { loai: 'thang-may', cx: 13.1, cy: 7.2, w: 2.8, d: 2.1, goc: -90 },
        { loai: 'tu-thuoc', cx: 13.1, cy: 10.6, w: 2.0, d: 0.9 },
        // Dải giữa 2: Cầu thang bộ 1 nằm dưới Vệ sinh & trên Lô gia (khớp 1:1 tang-2.webp)
        { loai: 'cau-thang-bo', cx: 16.3, cy: 6.7, w: 2.0, d: 5.2 },
        // Bàn Lab GPB & Vi sinh cánh Đông + tủ Tiệt trùng & Kho XN
        { loai: 'ban-lab', cx: 20.1, cy: 2.6, w: 3.4, d: 1.4 },
        { loai: 'ban-lab', cx: 25.1, cy: 2.6, w: 3.4, d: 1.4 },
        { loai: 'tu-thuoc', cx: 25.8, cy: 7.1, w: 1.6, d: 1.0 },
        { loai: 'tu-thuoc', cx: 25.8, cy: 10.4, w: 1.6, d: 1.0 },
        // Bàn phòng Đọc KQ & Ghế Khu chờ Xét nghiệm phía Nam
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
        { nhan: 'NH Máu', x: 13.1, y: 11.9, laPhongTrong: true },
        { nhan: 'VS', x: 16.3, y: 1.85, laPhongTrong: true },
        { nhan: 'Thang 1 | Lô gia', x: 16.3, y: 11.2, laPhongTrong: true },
        { nhan: 'Lab GPB', x: 20.1, y: 1.05, laPhongTrong: true },
        { nhan: 'Lab Vi sinh', x: 25.1, y: 1.05, laPhongTrong: true },
        { nhan: 'Hành chính Khoa XN', x: 20.8, y: 12.0 },
        { nhan: 'Tiệt trùng', x: 25.8, y: 8.55, laPhongTrong: true },
        { nhan: 'Kho XN', x: 25.8, y: 11.9, laPhongTrong: true },
        { nhan: 'Đọc KQ', x: 3.3, y: 16.5, laPhongTrong: true },
        { nhan: 'Lấy mẫu BP', x: 10.9, y: 15.1 },
        { nhan: 'Tiếp nhận', x: 18.5, y: 15.1 },
      ],
      viTriMay: [
        { khopTen: ['xét nghiệm 1'], x: 3.0, y: 3.0, w: 1.65, d: 0.9, huongQuay: 0, kieuBan: 'ban-may', congLanCad: 'T2.SW03.46', moTaGocCad: 'Khu máy XN tự động (Bắc) | Máy 1' },
        { khopTen: ['xét nghiệm 2'], x: 7.8, y: 3.0, w: 1.65, d: 0.9, huongQuay: 0, kieuBan: 'ban-may', congLanCad: 'T2.SW03.47', moTaGocCad: 'Khu máy XN tự động (Bắc) | Máy 2' },
        { khopTen: ['xét nghiệm 3'], x: 3.0, y: 7.2, w: 1.65, d: 0.9, huongQuay: 0, kieuBan: 'ban-may', congLanCad: 'T2.SW03.48', moTaGocCad: 'Khu Sinh hóa – Huyết học | Máy 3' },
        { khopTen: ['lis', 'xét nghiệm 4'], x: 7.8, y: 7.2, w: 1.75, d: 0.92, huongQuay: 0, kieuBan: 'ban-may', congLanCad: 'T2.SW03.49', moTaGocCad: 'Trạm kết nối LIS | Sinh hóa – Huyết học (Máy 4)' },
        { khopTen: ['xét nghiệm 5'], x: 3.0, y: 11.2, w: 1.65, d: 0.9, huongQuay: 0, kieuBan: 'ban-may', congLanCad: 'T2.SW03.50', moTaGocCad: 'Khu máy XN tự động (Nam) | Máy 5' },
        { khopTen: ['vip'], x: 7.8, y: 11.2, w: 1.75, d: 0.92, huongQuay: 0, kieuBan: 'lanh-dao', congLanCad: 'T2.SW03.51', moTaGocCad: 'Trạm Xét nghiệm VIP' },
        // Phòng Hành chính Khoa XN: xếp áp 2 vách Đông – Tây, mở thoáng hoàn toàn lối cửa ra vào phía Nam
        { khopTen: ['hành chính 1'], x: 19.0, y: 7.75, w: 1.6, d: 0.88, huongQuay: 90, kieuBan: 'ban-may', congLanCad: 'T2.SW03.43', moTaGocCad: 'Phòng Hành chính Khoa XN | Áp vách Tây (Máy 1)' },
        { khopTen: ['hành chính 2'], x: 22.55, y: 7.75, w: 1.6, d: 0.88, huongQuay: -90, kieuBan: 'ban-may', congLanCad: 'T2.SW03.44', moTaGocCad: 'Phòng Hành chính Khoa XN | Áp vách Đông trên (Máy 2)' },
        { khopTen: ['hành chính 3'], x: 22.55, y: 10.55, w: 1.6, d: 0.88, huongQuay: -90, kieuBan: 'ban-may', congLanCad: 'T2.SW03.45', moTaGocCad: 'Phòng Hành chính Khoa XN | Áp vách Đông dưới (Máy 3)' },
        // Quầy Lấy mẫu & Nhận phiếu quay mặt Nam ra Khu chờ tiếp nhận bệnh nhân
        { khopTen: ['ly tâm'], x: 10.9, y: 16.2, w: 2.0, d: 0.94, huongQuay: 180, kieuBan: 'quay', congLanCad: 'T2.SW02.21', moTaGocCad: 'Khu Lấy mẫu BP | Quầy máy ly tâm hướng ra Khu chờ' },
        { khopTen: ['nhận phiếu'], x: 18.5, y: 16.2, w: 2.0, d: 0.94, huongQuay: 180, kieuBan: 'quay', congLanCad: 'T2.SW02.22', moTaGocCad: 'Quầy Tiếp nhận | Nhận phiếu Xét nghiệm hướng ra Khu chờ' },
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

  // ================= TẦNG 2 — TRUNG TÂM NHA KHOA (KHỚP 1:1 tang-2.webp & BẢNG TẦNG 2: VS/LABO/P. NHA 4 GHẾ/QUẦY + 2 P. TIỂU PHẪU + DÃY P. RHM 1–2, VIP, TƯ VẤN) =================
  if (maKhoaPhong === 'KRH') {
    return {
      rw: 26.2,
      rd: 15.8,
      trucCadPhong: 'Trục 5.5–9.5 | C–E (Tầng 2 | Trung tâm Nha Khoa — Khớp 1:1 tang-2.webp)',
      huongHanhLang:
        'Khớp 1:1 tang-2.webp & bảng Tầng 2 | Dãy Bắc: Vệ sinh, Labo Răng giả – X-Quang – Vô trùng, Phòng Nha (4 ghế điều trị) & Quầy Tiếp nhận (Đông) | Dãy Nam hành lang Nha (đấu lưng Khu Khám 2): 2 Phòng Tiểu phẫu (Tây) & P. VIP RHM | P. Khám 2 RHM | P. Khám 1 RHM | P. Tư vấn (Đông)',
      loaiSan: 'gach-y-te',
      vachNoiBo: [
        // Dãy Bắc (Y = 0.2..6.0): VS (0.2..2.2) | X-Quang (2.2..4.8) | Đ.Khiển (4.8..6.8) | Đồ dơ & Vô trùng (6.8..9.0) + Labo Răng giả | Phòng Nha 4 ghế (9.0..21.0) | Quầy Tiếp nhận (21.0..26.0)
        { x1: 2.2, y1: 0.2, x2: 2.2, y2: 3.4, cao: 2.0, loai: 'vach' },
        { x1: 4.8, y1: 0.2, x2: 4.8, y2: 3.4, cao: 2.0, loai: 'vach' },
        { x1: 6.8, y1: 0.2, x2: 6.8, y2: 3.4, cao: 2.0, loai: 'vach' },
        { x1: 6.8, y1: 1.7, x2: 9.0, y2: 1.7, cao: 1.9, loai: 'vach' },
        { x1: 9.0, y1: 0.2, x2: 9.0, y2: 6.0, cao: 2.1, loai: 'vach' },
        { x1: 0.2, y1: 3.4, x2: 9.0, y2: 3.4, cao: 2.0, loai: 'vach' },
        { x1: 0.2, y1: 6.0, x2: 7.0, y2: 6.0, cao: 2.1, loai: 'vach' },
        { x1: 8.2, y1: 6.0, x2: 9.0, y2: 6.0, cao: 2.1, loai: 'vach' },
        // 3 vách kính lửng chia đủ 4 khoang ghế điều trị trong Phòng Nha (9.0..21.0 — khớp 1:1 tang-2.webp)
        { x1: 12.0, y1: 0.2, x2: 12.0, y2: 5.2, cao: 1.9, loai: 'kinh' },
        { x1: 15.0, y1: 0.2, x2: 15.0, y2: 5.2, cao: 1.9, loai: 'kinh' },
        { x1: 18.0, y1: 0.2, x2: 18.0, y2: 5.2, cao: 1.9, loai: 'kinh' },
        { x1: 21.0, y1: 0.2, x2: 21.0, y2: 6.0, cao: 2.1, loai: 'kinh' },
        // Quầy Tiếp nhận Nha khoa góc Đông (21.0..26.0)
        { x1: 21.4, y1: 5.8, x2: 25.6, y2: 5.8, cao: 1.12, loai: 'quay' },

        // Dãy Nam hành lang Nha (Y = 9.4..15.6 — đấu lưng KK2): 2 P. Tiểu phẫu | P. VIP RHM | P. Khám 2 RHM | P. Khám 1 RHM | P. Tư vấn
        { x1: 4.5, y1: 9.4, x2: 4.5, y2: 15.6, cao: 1.75, loai: 'vach' },
        { x1: 9.0, y1: 9.4, x2: 9.0, y2: 15.6, cao: 1.75, loai: 'vach' },
        { x1: 13.3, y1: 9.4, x2: 13.3, y2: 15.6, cao: 1.75, loai: 'vach' },
        { x1: 17.6, y1: 9.4, x2: 17.6, y2: 15.6, cao: 1.75, loai: 'vach' },
        { x1: 21.9, y1: 9.4, x2: 21.9, y2: 15.6, cao: 1.75, loai: 'vach' },
        // Mặt hành lang Bắc của Dãy Nam (khe cửa 1.0m vào từng phòng)
        { x1: 0.2, y1: 9.4, x2: 1.8, y2: 9.4, cao: 1.75, loai: 'vach' },
        { x1: 2.8, y1: 9.4, x2: 6.2, y2: 9.4, cao: 1.75, loai: 'vach' },
        { x1: 7.2, y1: 9.4, x2: 10.6, y2: 9.4, cao: 1.75, loai: 'vach' },
        { x1: 11.6, y1: 9.4, x2: 14.9, y2: 9.4, cao: 1.75, loai: 'vach' },
        { x1: 15.9, y1: 9.4, x2: 19.2, y2: 9.4, cao: 1.75, loai: 'vach' },
        { x1: 20.2, y1: 9.4, x2: 23.4, y2: 9.4, cao: 1.75, loai: 'vach' },
        { x1: 24.4, y1: 9.4, x2: 26.0, y2: 9.4, cao: 1.75, loai: 'vach' },
      ],
      cuaSo: [
        { canh: 'bac', tu: 2.6, den: 4.4 },
        { canh: 'bac', tu: 9.6, den: 20.4 },
        { canh: 'bac', tu: 21.6, den: 25.4 },
      ],
      cuaRaVao: [],
      khoangMoTuongBao: [
        { canh: 'dong', tu: 6.0, den: 9.4, kieu: 'mo', nhanLoi: 'Hành lang chính →' },
        // Mép Tây hành lang Trung tâm Nha khoa mở lan can kính nhìn trực tiếp xuống ô Thông tầng Tầng 2!
        { canh: 'tay', tu: 6.0, den: 9.4, kieu: 'lan-can', nhanLoi: 'Thông tầng' },
      ],
      cuaNoiBo: [
        { x1: 7.0, y1: 6.0, x2: 8.2, y2: 6.0, huongMo: 'bac', cao: 1.85 },
        { x1: 1.8, y1: 9.4, x2: 2.8, y2: 9.4, huongMo: 'nam', cao: 1.65 },
        { x1: 6.2, y1: 9.4, x2: 7.2, y2: 9.4, huongMo: 'nam', cao: 1.65 },
        { x1: 10.6, y1: 9.4, x2: 11.6, y2: 9.4, huongMo: 'nam', doiCanh: true, cao: 1.65 },
        { x1: 14.9, y1: 9.4, x2: 15.9, y2: 9.4, huongMo: 'nam', doiCanh: true, cao: 1.65 },
        { x1: 19.2, y1: 9.4, x2: 20.2, y2: 9.4, huongMo: 'nam', doiCanh: true, cao: 1.65 },
        { x1: 23.4, y1: 9.4, x2: 24.4, y2: 9.4, huongMo: 'nam', cao: 1.65 },
      ],
      noiThat: [
        // Labo & X-Quang / Điều khiển / Vô trùng
        { loai: 'ban-lab', cx: 3.5, cy: 1.5, w: 1.8, d: 1.0 },
        { loai: 'ban-lab', cx: 5.8, cy: 1.5, w: 1.4, d: 1.0 },
        { loai: 'tu-thuoc', cx: 7.9, cy: 2.4, w: 1.5, d: 0.85 },
        { loai: 'ban-lab', cx: 4.5, cy: 4.7, w: 6.2, d: 1.1 },
        // Đủ 4 ghế nha trong Phòng Nha (khớp 1:1 tang-2.webp)
        { loai: 'ghe-nha', cx: 10.5, cy: 2.5, w: 1.25, d: 2.15 },
        { loai: 'ghe-nha', cx: 13.5, cy: 2.5, w: 1.25, d: 2.15 },
        { loai: 'ghe-nha', cx: 16.5, cy: 2.5, w: 1.25, d: 2.15 },
        { loai: 'ghe-nha', cx: 19.5, cy: 2.5, w: 1.25, d: 2.15 },
        // Ghế chờ hành lang Trung tâm Nha khoa
        { loai: 'ghe-cho', cx: 13.6, cy: 7.7, w: 4.6, d: 0.9 },
        // 2 Phòng Tiểu phẫu (Tây Nam)
        { loai: 'giuong-benh', cx: 2.3, cy: 13.0, w: 1.7, d: 0.9 },
        { loai: 'giuong-benh', cx: 6.8, cy: 13.0, w: 1.7, d: 0.9 },
        // Ghế nha trong dãy phòng RHM (P. VIP RHM, P. Khám 2 RHM, P. Khám 1 RHM) + bàn P. Tư vấn
        { loai: 'ghe-nha', cx: 12.15, cy: 13.15, w: 1.2, d: 1.9 },
        { loai: 'ghe-nha', cx: 16.45, cy: 13.15, w: 1.2, d: 1.9 },
        { loai: 'ghe-nha', cx: 20.75, cy: 13.15, w: 1.2, d: 1.9 },
        { loai: 'ban-hop', cx: 23.95, cy: 12.6, w: 2.2, d: 1.35 },
      ],
      nhanKhu: [],
      nhanBuongSan: [
        { nhan: 'VS', x: 1.2, y: 1.8, laPhongTrong: true },
        { nhan: 'X-Quang', x: 3.5, y: 2.8, laPhongTrong: true },
        { nhan: 'Đ.Khiển', x: 5.8, y: 2.8, laPhongTrong: true },
        { nhan: 'Đồ dơ', x: 7.9, y: 1.15, laPhongTrong: true },
        { nhan: 'Vô trùng', x: 7.9, y: 3.05, laPhongTrong: true },
        { nhan: 'Labo Răng giả', x: 4.5, y: 5.5, laPhongTrong: true },
        { nhan: 'Phòng Nha (4 ghế điều trị)', x: 15.0, y: 5.4 },
        { nhan: 'Hành lang Trung tâm Nha khoa', x: 20.2, y: 7.7, laPhongTrong: true },
        { nhan: 'P. Tiểu phẫu', x: 2.3, y: 14.8, laPhongTrong: true },
        { nhan: 'P. Tiểu phẫu', x: 6.8, y: 14.8, laPhongTrong: true },
        { nhan: 'P. Tư vấn (CSKH)', x: 23.95, y: 14.9, laPhongTrong: true },
      ],
      viTriMay: [
        // Quầy Nha 1 quay mặt Nam đón bệnh nhân hành lang Nha khoa; 3 bàn bác sĩ áp vách Tây nhìn sang ghế nha bên Đông
        { khopTen: ['quầy'], nhanHienThi: 'Quầy Nha 1', x: 23.5, y: 4.75, w: 2.1, d: 0.98, huongQuay: 180, kieuBan: 'quay', congLanCad: 'T2.SW02.40', moTaGocCad: 'Quầy Tiếp nhận Trung tâm Nha khoa (quay mặt Nam ra hành lang)' },
        { khopTen: ['khám 1', 'sidexis'], nhanHienThi: 'P. Khám 1 (SIDEXIS)', x: 18.95, y: 12.2, w: 1.42, d: 0.88, huongQuay: 90, kieuBan: 'ban-may', congLanCad: 'T2.SW02.40A', moTaGocCad: 'Phòng khám 1 Răng Hàm Mặt (SIDEXIS) | Hướng về ghế nha' },
        { khopTen: ['khám 2'], nhanHienThi: 'P. Khám 2 RHM', x: 14.65, y: 12.2, w: 1.42, d: 0.88, huongQuay: 90, kieuBan: 'ban-may', congLanCad: 'T2.SW02.40B', moTaGocCad: 'Phòng khám 2 Răng Hàm Mặt | Hướng về ghế nha' },
        { khopTen: ['khám 3'], nhanHienThi: 'P. VIP RHM', x: 10.35, y: 12.2, w: 1.42, d: 0.88, huongQuay: 90, kieuBan: 'ban-may', congLanCad: 'T2.SW02.40C', moTaGocCad: 'Phòng VIP Răng Hàm Mặt (Phòng khám 3) | Hướng về ghế nha' },
      ],
    };
  }

  // ================= TẦNG 2 & SẢNH CHÍNH TẦNG 1 — PHÒNG CÔNG NGHỆ THÔNG TIN (IT) =================
  if (maKhoaPhong === 'PCNTT') {
    if (p.includes('phòng họp') || p.includes('họp')) {
      return {
        rw: 16.0,
        rd: 12.2,
        trucCadPhong: 'Trục 11.8–13 | E–D (Tầng 2 | Phòng họp Tầng 2 — Giữa P. KHTH & P. Giám đốc, lưng giáp Khu VIP — Khớp 1:1 tang-2.webp)',
        huongHanhLang: 'Khớp 1:1 tang-2.webp | Phía Bắc: Hành lang Khu Hành chính mở 2 cửa đôi vào Phòng họp | Phía Nam giáp Khu Khám Bệnh VIP (không cửa sổ) | Màn hình trình chiếu CNTT đặt đầu bàn họp phía Tây hướng về bàn họp',
        loaiSan: 'go-lanh-dao',
        maChiaKhoaCad: 'T2-75',
        maTuDienCad: 'DB-T2-IT',
        vachNoiBo: [
          // Tường mặt Hành lang Khu Hành chính phía Bắc (Y = 2.8) chừa 2 cửa đôi chuẩn tang-2.webp
          { x1: 0.2, y1: 2.8, x2: 2.6, y2: 2.8, cao: 2.35, loai: 'vach' },
          { x1: 4.4, y1: 2.8, x2: 11.6, y2: 2.8, cao: 2.35, loai: 'vach' },
          { x1: 13.4, y1: 2.8, x2: 15.8, y2: 2.8, cao: 2.35, loai: 'vach' },
        ],
        cuaSo: [],
        cuaRaVao: [],
        khoangMoTuongBao: [
          { canh: 'bac', tu: 0, den: 16.0, kieu: 'mo' },
          { canh: 'tay', tu: 0, den: 2.8, kieu: 'mo', nhanLoi: '← P. Kế hoạch tổng hợp' },
          { canh: 'dong', tu: 0, den: 2.8, kieu: 'mo', nhanLoi: 'Phòng Giám đốc →' },
        ],
        cuaNoiBo: [
          { x1: 2.6, y1: 2.8, x2: 4.4, y2: 2.8, huongMo: 'nam', doiCanh: true, cao: 2.1 },
          { x1: 11.6, y1: 2.8, x2: 13.4, y2: 2.8, huongMo: 'nam', doiCanh: true, cao: 2.1 },
        ],
        noiThat: [
          { loai: 'man-hinh-tv', cx: 0.45, cy: 7.4, w: 0.22, d: 3.6 },
          { loai: 'ban-hop', cx: 9.2, cy: 7.4, w: 6.8, d: 2.8 },
          { loai: 'tu-ho-so', cx: 15.0, cy: 7.4, w: 0.78, d: 3.8 },
          { loai: 'cay-xanh', cx: 14.8, cy: 3.9, w: 0.85, d: 0.85 },
          { loai: 'cay-xanh', cx: 14.8, cy: 11.0, w: 0.85, d: 0.85 },
        ],
        nhanKhu: [],
        nhanBuongSan: [
          { nhan: 'Hành lang Khu Hành chính', x: 8.0, y: 1.4, laPhongTrong: true },
          { nhan: 'Phòng họp Tầng 2', x: 9.2, y: 4.4, laPhongTrong: true },
          { nhan: '↓ Giáp Khu Khám Bệnh VIP (P. VIP 1–4)', x: 8.0, y: 11.3, laPhongTrong: true },
        ],
        viTriMay: [
          {
            khopTen: ['phòng họp', 'trình chiếu', 'màn hình'],
            x: 2.65,
            y: 7.4,
            w: 1.9,
            d: 1.05,
            huongQuay: 90,
            kieuBan: 'lanh-dao',
            congLanCad: 'T2.SW03.03',
            moTaGocCad: 'Bàn điều khiển màn hình trình chiếu Phòng họp Tầng 2 (Windows 10 Pro) | Quay mặt Đông hướng về bàn họp',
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
        rw: 15.2,
        rd: 12.2,
        trucCadPhong: 'Trục 7–8 | C–D (Tầng 1 | Quầy thu Trực đêm — Quay mặt Bắc đối diện CĐHA, Tây giáp Sân vườn, Đông giáp Nhà thuốc — Khớp 1:1 tang-1.webp)',
        huongHanhLang: 'Khớp 1:1 tang-1.webp & bảng Tầng 1 | Mặt quầy mở hướng Bắc ra Khu chờ đối diện Khoa CĐHA | 2 máy Win 11 | Tây giáp Sân vườn (+0.350), Đông giáp Kho thuốc · Nhà thuốc BV, sau lưng Nam là cụm Vệ sinh Nữ',
        loaiSan: 'gach-y-te',
        vachNoiBo: [
          // Quầy thu Trực đêm (T1.SW02.39–42) mở mặt Bắc đón Khu chờ CĐHA
          { x1: 1.8, y1: 4.4, x2: 13.4, y2: 4.4, cao: 1.12, loai: 'quay' },
          // Vách sau ngăn khu làm việc Quầy thu với cụm Vệ sinh Nữ phía Nam (khớp 1:1 tang-1.webp)
          { x1: 0.2, y1: 9.2, x2: 15.0, y2: 9.2, cao: 2.2, loai: 'vach' },
        ],
        cuaSo: [],
        cuaRaVao: [],
        khoangMoTuongBao: [
          { canh: 'bac', tu: 0, den: 15.2, kieu: 'mo' },
          { canh: 'tay', tu: 0, den: 9.2, kieu: 'mo', nhanLoi: '← Sân vườn (+0.350)' },
          { canh: 'dong', tu: 0, den: 9.2, kieu: 'mo', nhanLoi: 'Kho thuốc · Nhà thuốc BV →' },
        ],
        noiThat: [
          { loai: 'ghe-cho', cx: 7.6, cy: 1.65, w: 5.8, d: 0.9 },
          { loai: 'tu-ho-so', cx: 7.6, cy: 8.35, w: 6.4, d: 0.85 },
        ],
        nhanKhu: [],
        nhanBuongSan: [
          { nhan: 'Khu chờ · Đối diện Khoa CĐHA', x: 7.6, y: 3.05, laPhongTrong: true },
          { nhan: 'Vệ sinh Nữ', x: 7.6, y: 10.7, laPhongTrong: true },
        ],
        viTriMay: [
          { khopTen: ['trực đêm 1', 'dem1', ' 1'], x: 5.1, y: 5.5, w: 2.1, d: 1.1, huongQuay: 0, kieuBan: 'quay', congLanCad: 'T1.SW02.39', moTaGocCad: 'Quầy thu Trực đêm | Vị trí số 1 (Windows 11 — quay mặt Bắc ra Khu chờ CĐHA)' },
          { khopTen: ['trực đêm 2', 'dem2', ' 2'], x: 10.1, y: 5.5, w: 2.1, d: 1.1, huongQuay: 0, kieuBan: 'quay', congLanCad: 'T1.SW02.40', moTaGocCad: 'Quầy thu Trực đêm | Vị trí số 2 (Windows 11 — quay mặt Bắc ra Khu chờ CĐHA)' },
        ],
      };
    }
    if (p.includes('quầy thu')) {
      return {
        rw: 16.4,
        rd: 12.8,
        trucCadPhong: 'Trục 7–8 | B–C (Tầng 2 | Quầy thu Tầng 2 — Sau lưng Vệ sinh Nam, giữa Thang 4 & Khu Khám 2 — Khớp 1:1 tang-2.webp)',
        huongHanhLang: 'Khớp 1:1 tang-2.webp | Dãy 3 cửa Quầy thu ngân Tầng 2 tựa lưng vào cụm Vệ sinh Nam (+4.930), mở mặt Nam ra hành lang nối Thang 4 · Khu Khám 3 (Tây) với Khu Khám 2 (Đông)',
        loaiSan: 'gach-y-te',
        vachNoiBo: [
          // Vách ngăn cụm Vệ sinh Nam phía Bắc (Y = 2.6) & Quầy thu mở mặt Nam (Y = 6.8)
          { x1: 0.2, y1: 2.6, x2: 16.2, y2: 2.6, cao: 2.2, loai: 'vach' },
          { x1: 1.6, y1: 6.8, x2: 14.8, y2: 6.8, cao: 1.12, loai: 'quay' },
        ],
        cuaSo: [],
        cuaRaVao: [],
        khoangMoTuongBao: [
          { canh: 'nam', tu: 0, den: 16.4, kieu: 'mo', nhanLoi: 'Hành lang chờ thanh toán Tầng 2' },
          { canh: 'tay', tu: 2.6, den: 12.8, kieu: 'mo', nhanLoi: '← Thang 4 · Khu Khám 3' },
          { canh: 'dong', tu: 2.6, den: 12.8, kieu: 'mo', nhanLoi: 'Khu Khám 2 →' },
        ],
        noiThat: [
          { loai: 'tu-ho-so', cx: 8.2, cy: 3.45, w: 7.0, d: 0.85 },
          { loai: 'ghe-cho', cx: 4.8, cy: 10.2, w: 3.6, d: 0.9 },
          { loai: 'ghe-cho', cx: 11.6, cy: 10.2, w: 3.6, d: 0.9 },
        ],
        nhanKhu: [],
        nhanBuongSan: [
          { nhan: 'Vệ sinh Nam (+4.930)', x: 8.2, y: 1.35, laPhongTrong: true },
          { nhan: 'Quầy thu ngân Tầng 2', x: 8.2, y: 8.15 },
        ],
        viTriMay: [
          { khopTen: ['2-1'], x: 3.9, y: 5.65, w: 2.05, d: 1.05, huongQuay: 180, kieuBan: 'quay', congLanCad: 'T2.SW01.17', moTaGocCad: 'Quầy thu Tầng 2 | Cửa số 1 (Windows 11)' },
          { khopTen: ['2-2'], x: 8.2, y: 5.65, w: 2.05, d: 1.05, huongQuay: 180, kieuBan: 'quay', congLanCad: 'T2.SW01.18', moTaGocCad: 'Quầy thu Tầng 2 | Cửa số 2 (Linux)' },
          { khopTen: ['2-3'], x: 12.5, y: 5.65, w: 2.05, d: 1.05, huongQuay: 180, kieuBan: 'quay', congLanCad: 'T2.SW02.26', moTaGocCad: 'Quầy thu Tầng 2 | Cửa số 3 (Linux)' },
        ],
      };
    }
    return {
      rw: 23.2,
      rd: 12.6,
      trucCadPhong: 'Trục 12.2–13.5 | F–E (Tầng 2 | Phòng Tài chính - Kế toán)',
      huongHanhLang:
        'Khớp bản vẽ CAD Tầng 2 (T2.SW03.11–18) | Phòng ngoài (trái): 6 máy Hành chính 1–6 xếp 2 dãy ngang 3–3, cửa chính mở xuống Hành lang Khu Hành chính (Nam) | Phòng trong (phải): 2 máy Trưởng phòng & Phó phòng qua cửa liên thông',
      loaiSan: 'gach-y-te',
      vachNoiBo: [
        // Vách ngăn giữa khu nhân viên kế toán bên ngoài (Trái) và phòng Trưởng · Phó phòng bên trong (Phải)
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
        { loai: 'cay-xanh', cx: 22.2, cy: 1.1, w: 0.85, d: 0.85 },
        { loai: 'tu-ho-so', cx: 22.3, cy: 6.4, w: 0.85, d: 4.4 },
      ],
      nhanKhu: [],
      nhanBuongSan: [
        { nhan: 'Phòng Tài chính Kế toán', x: 7.0, y: 6.2 },
        { nhan: 'P. Trưởng · Phó phòng', x: 19.6, y: 6.35 },
      ],
      viTriMay: [
        // Phòng bên trong (phải): 2 máy lãnh đạo — Trưởng phòng & Phó phòng (khớp T2.SW03.14–15)
        { khopTen: ['trưởng phòng'], x: 19.6, y: 3.3, w: 2.05, d: 1.1, huongQuay: 180, kieuBan: 'lanh-dao', congLanCad: 'T2.SW03.15', moTaGocCad: 'Phòng trong Tài chính - Kế toán | Bàn Trưởng phòng' },
        { khopTen: ['phó phòng'], x: 19.6, y: 9.4, w: 2.05, d: 1.1, huongQuay: 0, kieuBan: 'lanh-dao', congLanCad: 'T2.SW03.14', moTaGocCad: 'Phòng trong Tài chính - Kế toán | Bàn Phó phòng' },
        // Phòng bên ngoài (trái): 6 máy Kế toán viên xếp 2 dãy ngang 3–3 đối diện qua lối đi giữa (khớp T2.SW03.11–13 & .16–18)
        // Dãy Bắc (sát vách PQTTB, quay mặt Nam nhìn ra lối đi giữa): Hành chính 1, Hành chính 2, Hành chính 3
        { khopTen: ['hành chính 1'], x: 3.1, y: 2.9, w: 1.85, d: 1.0, huongQuay: 180, kieuBan: 'ban-may', congLanCad: 'T2.SW03.16', moTaGocCad: 'Phòng ngoài · Dãy Bắc trái | Hành chính 1' },
        { khopTen: ['hành chính 2'], x: 7.0, y: 2.9, w: 1.85, d: 1.0, huongQuay: 180, kieuBan: 'ban-may', congLanCad: 'T2.SW03.17', moTaGocCad: 'Phòng ngoài · Dãy Bắc giữa | Hành chính 2' },
        { khopTen: ['hành chính 3'], x: 10.9, y: 2.9, w: 1.85, d: 1.0, huongQuay: 180, kieuBan: 'ban-may', congLanCad: 'T2.SW03.18', moTaGocCad: 'Phòng ngoài · Dãy Bắc phải | Hành chính 3' },
        // Dãy Nam (sát Hành lang Khu Hành chính, quay mặt Bắc nhìn ra lối đi giữa): Hành chính 4, Hành chính 5, Hành chính 6
        { khopTen: ['hành chính 4'], x: 3.1, y: 9.5, w: 1.85, d: 1.0, huongQuay: 0, kieuBan: 'ban-may', congLanCad: 'T2.SW03.11', moTaGocCad: 'Phòng ngoài · Dãy Nam trái | Hành chính 4' },
        { khopTen: ['hành chính 5'], x: 7.0, y: 9.5, w: 1.85, d: 1.0, huongQuay: 0, kieuBan: 'ban-may', congLanCad: 'T2.SW03.12', moTaGocCad: 'Phòng ngoài · Dãy Nam giữa | Hành chính 5' },
        { khopTen: ['hành chính 6', 'thủ quỹ'], x: 10.9, y: 9.5, w: 1.85, d: 1.0, huongQuay: 0, kieuBan: 'ban-may', congLanCad: 'T2.SW03.13', moTaGocCad: 'Phòng ngoài · Dãy Nam phải | Hành chính 6' },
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
        rw: 15.2,
        rd: 13.0,
        trucCadPhong: 'Trục 6–7.5 | G–F (Tầng 2 | Kho Vật tư y tế — Giáp Lab Vi sinh phía Tây, trên P. Huấn luyện — Khớp 1:1 bảng Tầng 2)',
        huongHanhLang:
          'Khớp 1:1 bảng sơ đồ Tầng 2 | Kho Vật tư y tế nằm phía Bắc trên Phòng Huấn luyện, cửa mở xuống Hành lang phụ nối Khoa Xét nghiệm (Tây) sang Khu Hành chính Bắc (Đông) | 1 máy kiểm kê Kho VTYT',
        loaiSan: 'gach-y-te',
        vachNoiBo: [
          // Tường mặt Hành lang phụ phía Nam (Y = 10.2) chừa cửa đôi nhập/xuất vật tư
          { x1: 0.2, y1: 10.2, x2: 11.4, y2: 10.2, cao: 2.3, loai: 'vach' },
          { x1: 13.2, y1: 10.2, x2: 15.0, y2: 10.2, cao: 2.3, loai: 'vach' },
        ],
        cuaSo: [{ canh: 'bac', tu: 2.0, den: 13.2 }],
        cuaRaVao: [],
        khoangMoTuongBao: [
          { canh: 'tay', tu: 10.2, den: 13.0, kieu: 'mo', nhanLoi: '← Lab Vi sinh · Khoa XN' },
          { canh: 'dong', tu: 10.2, den: 13.0, kieu: 'mo', nhanLoi: 'Khu Hành chính Bắc →' },
          { canh: 'nam', tu: 0, den: 15.2, kieu: 'mo' },
        ],
        cuaNoiBo: [
          { x1: 11.4, y1: 10.2, x2: 13.2, y2: 10.2, huongMo: 'bac', doiCanh: true, cao: 2.05 },
        ],
        noiThat: [
          { loai: 'tu-thuoc', cx: 7.6, cy: 1.1, w: 10.0, d: 1.0 },
          { loai: 'tu-thuoc', cx: 1.1, cy: 5.4, w: 1.0, d: 6.4 },
          { loai: 'tu-thuoc', cx: 14.1, cy: 5.4, w: 1.0, d: 6.4 },
          { loai: 'ban-lab', cx: 7.6, cy: 4.1, w: 4.6, d: 1.2 },
        ],
        nhanKhu: [],
        nhanBuongSan: [
          { nhan: 'Kho Vật tư y tế', x: 7.6, y: 9.25 },
          { nhan: 'Hành lang · Đối diện P. Huấn luyện', x: 7.6, y: 11.65, laPhongTrong: true },
        ],
        viTriMay: [
          {
            khopTen: ['kho'],
            x: 7.6,
            y: 7.0,
            w: 2.0,
            d: 1.05,
            huongQuay: 0,
            kieuBan: 'ban-may',
            congLanCad: 'T2.SW03.46',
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
        rw: 11.6,
        rd: 14.8,
        trucCadPhong: 'Trục 13.5–14 | F–E (Tầng 2 | Kho hồ sơ bệnh án & lưu trữ — Giữa P. QTTB/Thủ quỹ & Ban GĐ — Khớp 1:1 bảng Tầng 2)',
        huongHanhLang:
          'Khớp 1:1 bảng Tầng 2 | Ô lưu trữ hẹp dọc kẹp giữa P. Quản trị Thiết bị / P. Thủ quỹ (Tây) và Ban Cố vấn / Ban Giám đốc (Đông), mở cửa Nam thẳng ra Hành lang Khu Hành chính | 1 máy lưu trữ (Linux)',
        loaiSan: 'gach-y-te',
        vachNoiBo: [
          { x1: 0.2, y1: 12.0, x2: 5.0, y2: 12.0, cao: 2.35, loai: 'vach' },
          { x1: 6.6, y1: 12.0, x2: 11.4, y2: 12.0, cao: 2.35, loai: 'vach' },
        ],
        cuaSo: [],
        cuaRaVao: [],
        khoangMoTuongBao: [
          { canh: 'tay', tu: 12.0, den: 14.8, kieu: 'mo', nhanLoi: '← P. Thủ quỹ · P. Kế toán' },
          { canh: 'dong', tu: 12.0, den: 14.8, kieu: 'mo', nhanLoi: 'Ban Giám đốc →' },
          { canh: 'nam', tu: 0, den: 11.6, kieu: 'mo' },
        ],
        cuaNoiBo: [
          { x1: 5.0, y1: 12.0, x2: 6.6, y2: 12.0, huongMo: 'bac', cao: 2.05 },
        ],
        noiThat: [
          { loai: 'tu-ho-so', cx: 5.8, cy: 1.05, w: 7.4, d: 0.9 },
          { loai: 'tu-ho-so', cx: 1.05, cy: 6.0, w: 0.9, d: 7.6 },
          { loai: 'tu-ho-so', cx: 10.55, cy: 6.0, w: 0.9, d: 7.6 },
          { loai: 'ban-lab', cx: 5.8, cy: 4.3, w: 4.0, d: 1.15 },
        ],
        nhanKhu: [],
        nhanBuongSan: [
          { nhan: 'Kho hồ sơ bệnh án & lưu trữ', x: 5.8, y: 10.9 },
          { nhan: 'Hành lang Khu Hành chính', x: 5.8, y: 13.45, laPhongTrong: true },
        ],
        viTriMay: [
          {
            khopTen: ['kho'],
            x: 5.8,
            y: 7.85,
            w: 1.95,
            d: 1.0,
            huongQuay: 0,
            kieuBan: 'ban-may',
            congLanCad: 'T2.SW03.25',
            moTaGocCad: 'Bàn quản lý Kho hồ sơ bệnh án & lưu trữ KHTH (Linux)',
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
    return taoKhuonVanPhongHanhChinh({
      tenPhongNgan: 'Phòng Tổ chức - Hành chính',
      trucCad: 'Trục 12–12.7 | G–F (Tầng 2 | Dải Bắc — Ô rộng đôi — Khớp 1:1 tang-2.webp)',
      prefixLan: 'T2.SW03',
      startPort: 28,
      soMay: 4,
      rongDoi: true,
      nhanTrai: '← Ban Thanh tra',
      nhanPhai: 'Phòng Lưu trữ →',
      nhanDoiDien: 'Hành lang phụ · Đối diện P. QTTB',
    });
  }
  if (maKhoaPhong === 'PQLCL') {
    return taoKhuonVanPhongHanhChinh({
      tenPhongNgan: 'Phòng Quản lý chất lượng',
      trucCad: 'Trục 11.4–11.7 | G–F (Tầng 2 | Dải Bắc — Khớp 1:1 tang-2.webp)',
      prefixLan: 'T2.SW03',
      startPort: 34,
      soMay: 4,
      nhanTrai: '← Phát triển DV',
      nhanPhai: 'Ban Thanh tra →',
      nhanDoiDien: 'Hành lang phụ · Đối diện Thang 2',
    });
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
    // Tab 1: Phòng Điều dưỡng chính (dải Bắc Tầng 2 — 2 máy: Trưởng phòng & Hành chính 1 — khớp 1:1 tang-2.webp)
    return taoKhuonVanPhongHanhChinh({
      tenPhongNgan: 'Phòng Điều dưỡng',
      trucCad: 'Trục 9–9.5 | G–F (Tầng 2 | Dải Bắc bên trái Trực lãnh đạo — Khớp 1:1 tang-2.webp)',
      prefixLan: 'T2.SW03',
      startPort: 43,
      soMay: 2,
      nhanTrai: '← P. Hành chính',
      nhanPhai: 'P. Trực lãnh đạo →',
      nhanDoiDien: 'Hành lang phụ · Đối diện TM 4–5',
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
        rw: 11.8,
        rd: 15.0,
        trucCadPhong: 'Trục 11–11.4 | G–F (Tầng 2 | Khu Phát triển dịch vụ — Phòng CSKH và PTDV — Khớp 1:1 tang-2.webp)',
        huongHanhLang:
          'Khớp 1:1 tang-2.webp | Dải Hành chính Bắc cạnh Phòng Quản lý chất lượng, cửa mở xuống Hành lang phụ đối diện Cầu thang bộ 2 | 3 máy chuyên viên xếp dọc 2 tường Tây – Đông (2 Linux Mint, 1 Windows 11)',
        loaiSan: 'gach-y-te',
        vachNoiBo: [
          { x1: 0.2, y1: 12.2, x2: 8.2, y2: 12.2, cao: 2.35, loai: 'vach' },
          { x1: 9.8, y1: 12.2, x2: 11.6, y2: 12.2, cao: 2.35, loai: 'vach' },
        ],
        cuaSo: [
          { canh: 'bac', tu: 1.4, den: 5.4 },
          { canh: 'bac', tu: 6.4, den: 10.4 },
        ],
        cuaRaVao: [],
        khoangMoTuongBao: [
          { canh: 'tay', tu: 12.2, den: 15.0, kieu: 'mo', nhanLoi: '← Vệ sinh · Sảnh thang' },
          { canh: 'dong', tu: 12.2, den: 15.0, kieu: 'mo', nhanLoi: 'P. Quản lý chất lượng →' },
          { canh: 'nam', tu: 0, den: 11.8, kieu: 'mo' },
        ],
        cuaNoiBo: [
          { x1: 8.2, y1: 12.2, x2: 9.8, y2: 12.2, huongMo: 'bac', cao: 2.05 },
        ],
        noiThat: [
          { loai: 'cay-xanh', cx: 1.0, cy: 1.0, w: 0.82, d: 0.82 },
          { loai: 'tu-ho-so', cx: 3.4, cy: 11.35, w: 3.8, d: 0.78 },
          { loai: 'tu-ho-so', cx: 10.85, cy: 2.5, w: 0.78, d: 2.6 },
        ],
        nhanKhu: [],
        nhanBuongSan: [
          { nhan: 'Khu Phát triển dịch vụ', x: 6.4, y: 9.6, laPhongTrong: true },
          { nhan: 'Hành lang phụ · Đối diện Thang 2', x: 5.9, y: 13.65, laPhongTrong: true },
        ],
        viTriMay: [
          // Dãy Trái (tường Tây — 2 máy Linux Mint xếp dọc)
          { khopTen: ['phát triển dịch vụ 1', 'ptdv 1', 'hành chính 1', '1'], x: 2.65, y: 3.9, w: 1.85, d: 0.96, huongQuay: 90, kieuBan: 'ban-may', congLanCad: 'T2.SW03.38', moTaGocCad: 'Dãy tường Tây phía trên | Phát triển dịch vụ 1 (Linux Mint)' },
          { khopTen: ['phát triển dịch vụ 2', 'ptdv 2', 'hành chính 2', '2'], x: 2.65, y: 7.9, w: 1.85, d: 0.96, huongQuay: 90, kieuBan: 'ban-may', congLanCad: 'T2.SW03.39', moTaGocCad: 'Dãy tường Tây phía dưới | Phát triển dịch vụ 2 (Linux Mint)' },
          // Dãy Phải (tường Đông — 1 máy Windows 11 đối diện qua lối đi giữa)
          { khopTen: ['phát triển dịch vụ 3', 'ptdv 3', 'hành chính 3', '3'], x: 9.15, y: 6.1, w: 1.85, d: 0.96, huongQuay: -90, kieuBan: 'ban-may', congLanCad: 'T2.SW03.40', moTaGocCad: 'Dãy tường Đông | Phát triển dịch vụ 3 (Windows 11)' },
        ],
      };
    }
    return {
      rw: 14.4,
      rd: 17.0,
      trucCadPhong: 'Trục 10–10.5 | G–F (Tầng 2 | Khu CSKH — Phòng CSKH và PTDV — Khớp 1:1 tang-2.webp)',
      huongHanhLang:
        'Khớp 1:1 tang-2.webp | Dải Hành chính Bắc trên Sảnh thang (giữa P. Trực lãnh đạo & P. Tiếp dân) | Khu điều hành CSKH phía Bắc (3 máy) + vách kính + Quầy tiếp nhận phía Nam (1 máy) mở thẳng ra Hành lang phụ',
      loaiSan: 'gach-y-te',
      vachNoiBo: [
        { x1: 0.3, y1: 8.4, x2: 8.4, y2: 8.4, cao: 2.1, loai: 'kinh' },
        { x1: 10.2, y1: 8.4, x2: 14.1, y2: 8.4, cao: 2.1, loai: 'kinh' },
        { x1: 2.0, y1: 11.2, x2: 8.2, y2: 11.2, cao: 1.12, loai: 'quay' },
        // Tường mặt Hành lang phụ phía Nam (Y = 14.2) chừa cửa vào Khu CSKH
        { x1: 0.2, y1: 14.2, x2: 10.2, y2: 14.2, cao: 2.35, loai: 'vach' },
        { x1: 11.8, y1: 14.2, x2: 14.2, y2: 14.2, cao: 2.35, loai: 'vach' },
      ],
      cuaSo: [{ canh: 'bac', tu: 1.8, den: 12.6 }],
      cuaRaVao: [],
      khoangMoTuongBao: [
        { canh: 'tay', tu: 14.2, den: 17.0, kieu: 'mo', nhanLoi: '← P. Trực lãnh đạo' },
        { canh: 'dong', tu: 14.2, den: 17.0, kieu: 'mo', nhanLoi: 'P. Tiếp dân · Thang 2 →' },
        { canh: 'nam', tu: 0, den: 14.4, kieu: 'mo' },
      ],
      cuaNoiBo: [
        { x1: 8.4, y1: 8.4, x2: 10.2, y2: 8.4, huongMo: 'bac', doiCanh: true, cao: 2.0 },
        { x1: 10.2, y1: 14.2, x2: 11.8, y2: 14.2, huongMo: 'bac', cao: 2.05 },
      ],
      noiThat: [
        { loai: 'tu-ho-so', cx: 13.5, cy: 2.4, w: 0.82, d: 2.8 },
        { loai: 'sofa', cx: 12.6, cy: 11.4, w: 2.4, d: 0.92 },
        { loai: 'cay-xanh', cx: 1.05, cy: 1.05, w: 0.85, d: 0.85 },
      ],
      nhanKhu: [],
      nhanBuongSan: [
        { nhan: 'Phòng Điều hành CSKH', x: 7.2, y: 5.4, laPhongTrong: true },
        { nhan: 'Quầy Tiếp nhận khách hàng', x: 5.1, y: 13.2 },
        { nhan: 'Hành lang phụ · Đối diện Sảnh thang', x: 7.2, y: 15.65, laPhongTrong: true },
      ],
      viTriMay: [
        // Góc Bắc-Tây: Trưởng phòng (Windows 11) | Dãy Trái: Hành chính 1 (Linux Mint) | Dãy Phải: Phó phòng (Linux Mint)
        { khopTen: ['trưởng phòng'], x: 3.5, y: 2.4, w: 2.05, d: 1.08, huongQuay: 180, kieuBan: 'lanh-dao', congLanCad: 'T2.SW03.41', moTaGocCad: 'Góc Bắc-Tây | Bàn Trưởng phòng CSKH và PTDV (Windows 11)' },
        { khopTen: ['phó phòng'], x: 11.4, y: 5.5, w: 2.0, d: 1.06, huongQuay: -90, kieuBan: 'lanh-dao', congLanCad: 'T2.SW03.42', moTaGocCad: 'Dãy tường Đông | Bàn Phó phòng CSKH và PTDV (Linux Mint)' },
        { khopTen: ['hành chính'], x: 2.8, y: 5.8, w: 1.9, d: 0.98, huongQuay: 90, kieuBan: 'ban-may', congLanCad: 'T2.SW03.40', moTaGocCad: 'Dãy tường Tây | Bàn Hành chính CSKH (Linux Mint)' },
        { khopTen: ['tiếp nhận'], x: 5.1, y: 10.1, w: 2.1, d: 1.02, huongQuay: 180, kieuBan: 'quay', congLanCad: 'T2.SW02.41', moTaGocCad: 'Quầy tiếp nhận khách hàng CSKH (Linux Mint)' },
      ],
    };
  }
  if (maKhoaPhong === 'PTTR') {
    return taoKhuonVanPhongHanhChinh({
      tenPhongNgan: 'Ban Thanh tra - Kiểm tra',
      trucCad: 'Trục 11.7–12 | G–F (Tầng 2 | Dải Bắc sát Tổ chức HC — Khớp 1:1 tang-2.webp)',
      prefixLan: 'T2.SW03',
      startPort: 31,
      soMay: 2,
      nhanTrai: '← P. Quản lý chất lượng',
      nhanPhai: 'P. Tổ chức - Hành chính →',
      nhanDoiDien: 'Hành lang phụ · Đối diện Thang 2',
    });
  }

  // ================= TẦNG 3 — KHOA PHẪU THUẬT - GÂY MÊ HỒI SỨC (100% TƯỜNG VÁCH & BIÊN SÀN TRÍCH TRỰC TIẾP TỪ DWG GỐC TẦNG 3 — TỶ LỆ MÉT THỰC 57.6m × 40.56m — 10 MÁY) =================
  if (maKhoaPhong === 'KGM') {
    const OX = 0.55;
    const OY = 5.05;
    const RW = 57.6;
    const RD = 40.56;
    const vachDwgKgm: TuongPhongCad[] = [];

    for (const [rx1, ry1, rx2, ry2] of VACH_NOI_BO_DWG_THEO_TANG[3] ?? []) {
      const mx = (rx1 + rx2) * 0.5;
      const my = (ry1 + ry2) * 0.5;
      // Lọc đúng phạm vi Khoa Phẫu thuật - GMHS trên DWG Tầng 3 (bỏ Khoa Dược phía Bắc, KKS phía Nam Y > 45.65, Khoa Sản phía Đông X > 58.15)
      if (mx > 58.15 || my > 45.75) continue;
      if (mx > 20.8 && my < 11.5) continue;
      if (mx > 20.8 && my > 41.6) continue;
      // Bỏ các đoạn trùng khít biên ngoài phía Nam (Y = 45.61) & Đông (X = 58.08) vì tường bao ngoài đã vẽ
      if (Math.abs(ry1 - 45.61) < 0.08 && Math.abs(ry2 - 45.61) < 0.08) continue;
      if (Math.abs(rx1 - 58.08) < 0.08 && Math.abs(rx2 - 58.08) < 0.08) continue;

      let x1 = rx1 - OX;
      let y1 = ry1 - OY;
      let x2 = rx2 - OX;
      let y2 = ry2 - OY;

      // Cắt đoạn tường Đông Lô-gia (DWG X = 22.53) gọn từ biên Bắc khối Đông (Y_local = 6.58)
      if (Math.abs(rx1 - 22.53) < 0.05 && Math.abs(rx2 - 22.53) < 0.05) {
        y1 = Math.max(6.58, y1);
        y2 = Math.max(6.58, y2);
      }

      x1 = Math.max(0.05, Math.min(RW - 0.05, x1));
      x2 = Math.max(0.05, Math.min(RW - 0.05, x2));
      y1 = Math.max(0.05, Math.min(RD - 0.05, y1));
      y2 = Math.max(0.05, Math.min(RD - 0.05, y2));

      if (Math.hypot(x2 - x1, y2 - y1) < 0.25) continue;
      vachDwgKgm.push({
        x1: Number(x1.toFixed(2)),
        y1: Number(y1.toFixed(2)),
        x2: Number(x2.toFixed(2)),
        y2: Number(y2.toFixed(2)),
        cao: 2.35,
        loai: 'vach',
      });
    }

    // Quầy Hậu phẫu thật trong P. Hồi tỉnh (khớp ổ LAN T3.SW02.17–19 trên tang-3.webp)
    vachDwgKgm.push({ x1: 39.2, y1: 18.6, x2: 39.2, y2: 22.8, cao: 1.12, loai: 'quay' });

    return {
      rw: RW,
      rd: RD,
      // Đa giác sàn 1:1 trích trực tiếp từ DWG Tầng 3 (`KGM` trong kien-truc-tang-cad.ts, dịch gốc về [0.55, 5.05])
      daGiacSan: [
        [0, 0],
        [20.1, 0],
        [20.1, 6.58],
        [57.6, 6.58],
        [57.6, 32.95],
        [51.75, 32.95],
        [51.75, 32.15],
        [50.93, 32.15],
        [47.19, 36.3],
        [46.23, 36.3],
        [46.23, 35.87],
        [33.05, 22.6],
        [20.1, 22.6],
        [20.1, 40.56],
        [0, 40.56],
      ],
      tuongNgoaiBoSung: [
        // Góc giật cấp Đông của khối PM 1 (giáp ô Thông tầng Tây-Bắc)
        { x1: 20.1, y1: 0, x2: 20.1, y2: 6.58, canh: 'dong' },
        // Lan can Lô-gia phía Bắc nhìn ra ô Thông tầng nhỏ + nhãn hành lang sang Khoa Dược (tường Bắc Y = 6.58 dựng trực tiếp từ DWG kèm đủ cửa mở thật!)
        { x1: 20.1, y1: 6.58, x2: 21.98, y2: 6.58, canh: 'bac', loai: 'lan-can' },
        // Mặt tường Nam P. Hồi tỉnh có cửa sổ thật nhìn ra Thông tầng lớn + lan can dọc Hành lang sạch nhìn sang Thông tầng
        { x1: 20.1, y1: 22.6, x2: 33.05, y2: 22.6, canh: 'nam', coCuaSo: true, nhanLoi: 'Thông tầng' },
        { x1: 20.1, y1: 22.6, x2: 20.1, y2: 40.56, canh: 'dong', loai: 'lan-can' },
        // Mặt tiền vát 45° cánh chữ V (P. Hồi tỉnh góc 45°, P. Trưởng khoa, P. Bác sĩ, P. Nhân viên) nhìn ra Sân thượng Tầng 3
        { x1: 33.05, y1: 22.6, x2: 46.23, y2: 35.87, canh: 'nam', coCuaSo: true },
        { x1: 46.23, y1: 35.87, x2: 47.19, y2: 36.3, canh: 'nam' },
        { x1: 47.19, y1: 36.3, x2: 50.93, y2: 32.15, canh: 'nam', coCuaSo: true, nhanLoi: 'Sân thượng Tầng 3' },
        { x1: 50.93, y1: 32.15, x2: 51.75, y2: 32.15, canh: 'nam' },
        { x1: 51.75, y1: 32.15, x2: 51.75, y2: 32.95, canh: 'nam' },
        { x1: 51.75, y1: 32.95, x2: 57.6, y2: 32.95, canh: 'nam', coCuaSo: true },
      ],
      trucCadPhong: 'Trục 1–10 | B–G (Tầng 3 | Khoa Phẫu thuật - Gây mê hồi sức — 100% vách DWG chuẩn tỷ lệ 1:1)',
      huongHanhLang:
        'Khớp 100% bản vẽ DWG Tầng 3 (57,6m × 40,56m) | Hành lang sạch – vô trùng chạy thẳng một trục dọc Trục E (Y = 13,02..15,65m) từ Sảnh thang Tầng 3 vào thẳng khu 9 Phòng mổ (không cửa sổ ngoài tường Tây) | Đủ Hành lang dơ Tây, Thang 1, Lô gia, Kho TB, P. Huấn luyện, P. Chuẩn bị mổ (10 giường), P. Hồi tỉnh (14 giường + Quầy 1–2), Hành lang đệm, P. Thay đồ Nam/Nữ và cụm cánh 45° P. Trưởng khoa – P. Bác sĩ – P. Nhân viên',
      loaiSan: 'vo-trung',
      vachNoiBo: vachDwgKgm,
      // Không vẽ cửa sổ giả trên tường Tây phòng mổ hay tường Bắc giáp Khoa Dược
      cuaSo: [],
      cuaRaVao: [],
      khoangMoTuongBao: [
        // Ẩn tường hộp ở các vùng khoét đa giác; giữ mở thật Sảnh thang Tầng 3 (phía Đông Y = 6.58..15.65) và lối sang Khoa KSNK phía Nam
        { canh: 'bac', tu: 20.1, den: RW, kieu: 'an' },
        { canh: 'dong', tu: 0, den: 6.58, kieu: 'an' },
        { canh: 'dong', tu: 6.58, den: 15.65, kieu: 'mo', nhanLoi: 'Sảnh thang Tầng 3 →' },
        { canh: 'dong', tu: 32.95, den: RD, kieu: 'an' },
        { canh: 'nam', tu: 16.6, den: 19.8, kieu: 'mo', nhanLoi: '↓ Khoa KSNK · Sảnh Thang 4' },
        { canh: 'nam', tu: 20.1, den: RW, kieu: 'an' },
      ],
      cuaNoiBo: [],
      noiThat: [
        // Đủ 9 bàn mổ đúng vị trí & tỷ lệ thực trong 9 Phòng mổ (PM 1..9) theo tang-3.webp
        { loai: 'ban-mo', cx: 16.7, cy: 2.8, w: 2.5, d: 1.25 },
        { loai: 'ban-mo', cx: 5.4, cy: 3.4, w: 2.6, d: 1.3 },
        { loai: 'ban-mo', cx: 4.3, cy: 9.5, w: 2.4, d: 1.2 },
        { loai: 'ban-mo', cx: 4.9, cy: 19.1, w: 2.6, d: 1.3 },
        { loai: 'ban-mo', cx: 13.3, cy: 19.1, w: 2.6, d: 1.3 },
        { loai: 'ban-mo', cx: 5.3, cy: 27.9, w: 2.6, d: 1.3 },
        { loai: 'ban-mo', cx: 12.9, cy: 27.9, w: 2.6, d: 1.3 },
        { loai: 'ban-mo', cx: 5.3, cy: 37.6, w: 2.6, d: 1.3 },
        { loai: 'ban-mo', cx: 13.3, cy: 37.6, w: 2.6, d: 1.3 },

        // Lõi giao thông đứng thật nằm gọn trong đúng ô giếng DWG: TM 1, Thang bộ 1, TM 4 & TM 5
        { loai: 'thang-may', cx: 11.67, cy: 8.0, w: 2.4, d: 2.1, goc: 90 },
        { loai: 'cau-thang-bo', cx: 18.05, cy: 9.3, w: 2.6, d: 5.8 },
        { loai: 'thang-may', cx: 52.6, cy: 7.75, w: 2.6, d: 1.9, goc: -90 },
        { loai: 'thang-may', cx: 52.6, cy: 10.42, w: 2.6, d: 1.7, goc: -90 },

        // Kho đồ sạch (cạnh TM 1 & cạnh P. Hồi tỉnh), Kho Thiết bị & P. Huấn luyện
        { loai: 'tu-thuoc', cx: 11.0, cy: 11.2, w: 1.0, d: 2.6 },
        { loai: 'tu-thuoc', cx: 24.4, cy: 7.6, w: 3.4, d: 1.0 },
        { loai: 'ban-hop', cx: 33.2, cy: 8.7, w: 5.8, d: 1.35 },
        { loai: 'ban-hop', cx: 33.2, cy: 10.9, w: 5.8, d: 1.35 },
        { loai: 'tu-thuoc', cx: 43.0, cy: 19.8, w: 1.0, d: 2.6 },

        // Phòng Chuẩn bị mổ: đúng 6 giường hàng Bắc + 4 giường hàng Nam xếp dọc (khớp 1:1 tang-3.webp)
        { loai: 'giuong-benh', cx: 38.9, cy: 7.9, w: 2.0, d: 0.96, goc: 90 },
        { loai: 'giuong-benh', cx: 40.7, cy: 7.9, w: 2.0, d: 0.96, goc: 90 },
        { loai: 'giuong-benh', cx: 42.5, cy: 7.9, w: 2.0, d: 0.96, goc: 90 },
        { loai: 'giuong-benh', cx: 44.3, cy: 7.9, w: 2.0, d: 0.96, goc: 90 },
        { loai: 'giuong-benh', cx: 46.1, cy: 7.9, w: 2.0, d: 0.96, goc: 90 },
        { loai: 'giuong-benh', cx: 47.9, cy: 7.9, w: 2.0, d: 0.96, goc: 90 },
        { loai: 'giuong-benh', cx: 41.0, cy: 11.75, w: 2.0, d: 0.96, goc: -90 },
        { loai: 'giuong-benh', cx: 42.6, cy: 11.75, w: 2.0, d: 0.96, goc: -90 },
        { loai: 'giuong-benh', cx: 44.2, cy: 11.75, w: 2.0, d: 0.96, goc: -90 },
        { loai: 'giuong-benh', cx: 45.8, cy: 11.75, w: 2.0, d: 0.96, goc: -90 },

        // Phòng Hồi tỉnh: đúng 7 giường hàng Bắc + 5 giường hàng Nam xếp dọc + 2 giường góc vát 45° (khớp 1:1 tang-3.webp)
        { loai: 'giuong-benh', cx: 22.8, cy: 17.0, w: 2.0, d: 0.96, goc: 90 },
        { loai: 'giuong-benh', cx: 24.8, cy: 17.0, w: 2.0, d: 0.96, goc: 90 },
        { loai: 'giuong-benh', cx: 26.8, cy: 17.0, w: 2.0, d: 0.96, goc: 90 },
        { loai: 'giuong-benh', cx: 28.8, cy: 17.0, w: 2.0, d: 0.96, goc: 90 },
        { loai: 'giuong-benh', cx: 30.8, cy: 17.0, w: 2.0, d: 0.96, goc: 90 },
        { loai: 'giuong-benh', cx: 32.8, cy: 17.0, w: 2.0, d: 0.96, goc: 90 },
        { loai: 'giuong-benh', cx: 34.8, cy: 17.0, w: 2.0, d: 0.96, goc: 90 },
        { loai: 'giuong-benh', cx: 22.8, cy: 21.25, w: 2.0, d: 0.96, goc: -90 },
        { loai: 'giuong-benh', cx: 24.8, cy: 21.25, w: 2.0, d: 0.96, goc: -90 },
        { loai: 'giuong-benh', cx: 26.8, cy: 21.25, w: 2.0, d: 0.96, goc: -90 },
        { loai: 'giuong-benh', cx: 28.8, cy: 21.25, w: 2.0, d: 0.96, goc: -90 },
        { loai: 'giuong-benh', cx: 30.8, cy: 21.25, w: 2.0, d: 0.96, goc: -90 },
        { loai: 'giuong-benh', cx: 34.95, cy: 22.55, w: 2.0, d: 0.96, goc: -45 },
        { loai: 'giuong-benh', cx: 36.55, cy: 24.15, w: 2.0, d: 0.96, goc: -45 },

        // Bàn phòng Nhân viên góc 45° & P. Nhân viên Đông (khớp tang-3.webp)
        { loai: 'ban-hop', cx: 45.6, cy: 30.4, w: 2.8, d: 1.35, goc: 45 },
        { loai: 'ban-hop', cx: 53.5, cy: 26.6, w: 3.0, d: 1.4 },
      ],
      nhanKhu: [],
      nhanBuongSan: [
        // Chỉ gắn nhãn cho đúng các phòng/khu có thật trên bản vẽ DWG Tầng 3
        { nhan: 'Phòng mổ 1', x: 16.7, y: 4.7, laPhongTrong: true },
        { nhan: 'TM 1', x: 11.67, y: 8.0, laPhongTrong: true },
        { nhan: 'Thang 1', x: 18.05, y: 12.1, laPhongTrong: true },
        { nhan: 'Lô gia', x: 21.05, y: 9.8, laPhongTrong: true },
        { nhan: 'Kho TB', x: 24.4, y: 11.4, laPhongTrong: true },
        { nhan: '↑ Hành lang · Khoa Dược', x: 35.0, y: 5.5, laPhongTrong: true },
        { nhan: 'P. Huấn luyện', x: 33.2, y: 12.3, laPhongTrong: true },
        { nhan: 'P. Chuẩn bị mổ', x: 45.2, y: 9.8 },
        { nhan: 'TM 4–5', x: 52.6, y: 12.5, laPhongTrong: true },
        { nhan: 'Hành lang sạch', x: 31.0, y: 14.35, laPhongTrong: true },
        { nhan: 'Hành lang vô trùng', x: 6.2, y: 33.15, laPhongTrong: true },
        { nhan: 'Phòng mổ 6', x: 5.3, y: 25.4, laPhongTrong: true },
        { nhan: 'Phòng mổ 7', x: 12.9, y: 25.4, laPhongTrong: true },
        { nhan: 'Phòng mổ 8', x: 5.3, y: 39.5, laPhongTrong: true },
        { nhan: 'P. Hồi tỉnh', x: 28.8, y: 19.1 },
        { nhan: 'Thay đồ Nam', x: 51.0, y: 16.9, laPhongTrong: true },
        { nhan: 'Thay đồ Nữ', x: 51.0, y: 21.1, laPhongTrong: true },
        { nhan: 'P. Nhân viên', x: 45.6, y: 32.0, laPhongTrong: true },
        { nhan: 'P. Nhân viên', x: 53.5, y: 28.1, laPhongTrong: true },
        { nhan: 'Sinh hoạt chung', x: 54.6, y: 31.4, laPhongTrong: true },
      ],
      viTriMay: [
        // 5 trạm mini-PC phòng mổ đúng tọa độ ổ mạng LAN thực tế T3.SW02.11, .10, .08, .09, .05
        { khopTen: ['mổ 2'], x: 8.75, y: 3.4, w: 1.9, d: 1.0, huongQuay: -90, kieuBan: 'ban-may', congLanCad: 'T3.SW02.11', moTaGocCad: 'Phòng mổ 2 (ốp chì) | Áp vách Đông đúng ổ LAN T3.SW02.11' },
        { khopTen: ['mổ 3'], x: 4.3, y: 11.75, w: 1.9, d: 1.0, huongQuay: 0, kieuBan: 'ban-may', congLanCad: 'T3.SW02.10', moTaGocCad: 'Phòng mổ 3 | Áp vách Nam đúng ổ LAN T3.SW02.10' },
        { khopTen: ['mổ 4'], x: 7.75, y: 20.1, w: 1.9, d: 1.0, huongQuay: -90, kieuBan: 'ban-may', congLanCad: 'T3.SW02.08', moTaGocCad: 'Phòng mổ 4 | Áp vách Đông đúng ổ LAN T3.SW02.08' },
        { khopTen: ['mổ 5'], x: 10.4, y: 18.2, w: 1.9, d: 1.0, huongQuay: 90, kieuBan: 'ban-may', congLanCad: 'T3.SW02.09', moTaGocCad: 'Phòng mổ 5 (ốp chì) | Áp vách Tây đúng ổ LAN T3.SW02.09' },
        { khopTen: ['mổ 9'], x: 10.4, y: 37.6, w: 1.9, d: 1.0, huongQuay: 90, kieuBan: 'ban-may', congLanCad: 'T3.SW02.05', moTaGocCad: 'Phòng mổ 9 | Áp vách Tây đúng ổ LAN T3.SW02.05' },
        // Trạm theo dõi Phòng Chuẩn bị mổ (góc Tây sát vách P. Huấn luyện, hướng Đông nhìn bao quát cả 10 giường)
        { khopTen: ['chờ mổ'], x: 38.95, y: 10.65, w: 1.9, d: 1.0, huongQuay: 90, kieuBan: 'quay', congLanCad: 'T3.SW02.17A', moTaGocCad: 'Phòng Chuẩn bị mổ | Trạm theo dõi sát vách Tây hướng Đông về 10 giường chuẩn bị mổ' },
        // Quầy Hậu phẫu 1–2 ngay phía Đông Phòng Hồi tỉnh (đúng ổ T3.SW02.17–18)
        { khopTen: ['quầy 1'], x: 40.45, y: 19.65, w: 1.95, d: 1.0, huongQuay: -90, kieuBan: 'quay', congLanCad: 'T3.SW02.17', moTaGocCad: 'Phòng Hồi tỉnh | Quầy Hậu phẫu 1 đúng ổ LAN T3.SW02.17' },
        { khopTen: ['quầy 2'], x: 40.45, y: 21.85, w: 1.95, d: 1.0, huongQuay: -90, kieuBan: 'quay', congLanCad: 'T3.SW02.18', moTaGocCad: 'Phòng Hồi tỉnh | Quầy Hậu phẫu 2 đúng ổ LAN T3.SW02.18' },
        // Phòng Hành chính & Phòng Trưởng khoa trong đúng 2 ô cánh vát 45° DWG (T3.SW02.20 & T3.SW02.22)
        { khopTen: ['hành chính'], x: 41.0, y: 25.7, w: 2.0, d: 1.05, huongQuay: 45, kieuBan: 'ban-may', congLanCad: 'T3.SW02.20', moTaGocCad: 'Phòng Hành chính GMHS (đúng buồng 45° DWG | ổ LAN T3.SW02.20)' },
        { khopTen: ['trưởng khoa'], x: 43.3, y: 28.1, w: 2.0, d: 1.05, huongQuay: 45, kieuBan: 'lanh-dao', congLanCad: 'T3.SW02.22', moTaGocCad: 'Phòng Trưởng khoa PT - GMHS (đúng buồng 45° DWG | ổ LAN T3.SW02.22)' },
      ],
    };
  }

  // ================= TẦNG 3 — KHOA KIỂM SOÁT NHIỄM KHUẨN (KHỚP 1:1 tang-3.webp: HÀNH LANG DƠ BẮC + RỬA-PHÂN LOẠI → ĐÓNG GÓI [T3.SW02.01] → KHO TIỆT TRÙNG [T3.SW02.02] + P. ĐỆM NAM + SẢNH THANG 4) =================
  if (maKhoaPhong === 'KKS') {
    return {
      rw: 24.0,
      rd: 11.8,
      trucCadPhong: 'Trục 1–4 | B–A (Tầng 3 | Tiếp liệu thanh trùng — Khớp 1:1 tang-3.webp)',
      huongHanhLang:
        'Khớp 1:1 tang-3.webp | Phía Bắc: Hành lang dơ nối sau Phòng mổ 8–9 | Quy trình 1 chiều Tây → Đông: Rửa - Phân loại → Đóng gói (T3.SW02.01) → Kho Tiệt trùng (T3.SW02.02) | Phía Nam: P. Đệm nhân viên | Phía Đông: Hành lang mở ra Sảnh Thang 4',
      loaiSan: 'vo-trung',
      vachNoiBo: [
        // Vách ngăn Hành lang dơ phía Bắc (Y = 2.2) chừa cửa nhận đồ dơ vào Rửa-Phân loại & P. Đệm Đông
        { x1: 0.2, y1: 2.2, x2: 2.0, y2: 2.2, cao: 2.25, loai: 'vach' },
        { x1: 3.4, y1: 2.2, x2: 19.2, y2: 2.2, cao: 2.25, loai: 'vach' },
        { x1: 19.2, y1: 0.2, x2: 19.2, y2: 2.2, cao: 2.25, loai: 'vach' },
        // Vách ngăn 3 khu 1 chiều: Rửa - Phân loại (0.2..5.4) | Đóng gói (5.4..13.2) | Kho Tiệt trùng (13.2..19.2)
        { x1: 5.4, y1: 2.2, x2: 5.4, y2: 7.4, cao: 2.25, loai: 'kinh' },
        { x1: 5.4, y1: 8.8, x2: 5.4, y2: 11.6, cao: 2.25, loai: 'kinh' },
        { x1: 13.2, y1: 2.2, x2: 13.2, y2: 7.4, cao: 2.25, loai: 'kinh' },
        { x1: 13.2, y1: 8.8, x2: 13.2, y2: 9.6, cao: 2.25, loai: 'kinh' },
        // Vách Đông Kho Tiệt trùng giáp Hành lang Sảnh Thang 4 (chừa cửa cấp phát tại y = 4.2..5.8)
        { x1: 19.2, y1: 2.2, x2: 19.2, y2: 4.2, cao: 2.25, loai: 'vach' },
        { x1: 19.2, y1: 5.8, x2: 19.2, y2: 9.6, cao: 2.25, loai: 'vach' },
        // Phòng Đệm nhân viên phía Nam (X = 9.8..15.4, Y = 9.6..11.6) khớp tang-3.webp
        { x1: 9.8, y1: 9.6, x2: 11.6, y2: 9.6, cao: 2.1, loai: 'vach' },
        { x1: 12.8, y1: 9.6, x2: 15.4, y2: 9.6, cao: 2.1, loai: 'vach' },
        { x1: 9.8, y1: 9.6, x2: 9.8, y2: 11.6, cao: 2.1, loai: 'vach' },
        { x1: 15.4, y1: 9.6, x2: 15.4, y2: 11.6, cao: 2.1, loai: 'vach' },
        // Tường ngăn Nam Kho Tiệt trùng chừa cửa ra Hành lang Đông-Nam
        { x1: 15.4, y1: 9.6, x2: 17.6, y2: 9.6, cao: 2.1, loai: 'vach' },
        { x1: 18.8, y1: 9.6, x2: 19.2, y2: 9.6, cao: 2.1, loai: 'vach' },
      ],
      cuaSo: [
        { canh: 'nam', tu: 1.0, den: 4.8 },
        { canh: 'nam', tu: 6.0, den: 9.2 },
        { canh: 'nam', tu: 16.0, den: 18.8 },
      ],
      cuaRaVao: [],
      khoangMoTuongBao: [
        { canh: 'bac', tu: 0, den: 19.2, kieu: 'mo', nhanLoi: '↑ Hành lang dơ · Phòng mổ 8–9' },
        { canh: 'dong', tu: 0, den: 4.4, kieu: 'mo', nhanLoi: 'Sảnh Thang 4 · P. Hội chẩn →' },
        { canh: 'dong', tu: 4.4, den: 11.8, kieu: 'mo' },
      ],
      cuaNoiBo: [
        { x1: 2.0, y1: 2.2, x2: 3.4, y2: 2.2, huongMo: 'nam', doiCanh: true, cao: 2.05 },
        { x1: 5.4, y1: 7.4, x2: 5.4, y2: 8.8, huongMo: 'dong', cao: 2.05 },
        { x1: 13.2, y1: 7.4, x2: 13.2, y2: 8.8, huongMo: 'dong', cao: 2.05 },
        { x1: 19.2, y1: 4.2, x2: 19.2, y2: 5.8, huongMo: 'dong', doiCanh: true, cao: 2.05 },
        { x1: 11.6, y1: 9.6, x2: 12.8, y2: 9.6, huongMo: 'bac', cao: 1.95 },
        { x1: 17.6, y1: 9.6, x2: 18.8, y2: 9.6, huongMo: 'nam', cao: 1.95 },
      ],
      noiThat: [
        // Bàn rửa phân loại, bàn đóng gói & hệ thống máy hấp 2 cửa, kệ kho tiệt trùng
        { loai: 'ban-lab', cx: 2.6, cy: 6.0, w: 3.6, d: 1.6 },
        { loai: 'ban-lab', cx: 9.4, cy: 6.4, w: 4.4, d: 1.5 },
        { loai: 'tu-thuoc', cx: 12.3, cy: 4.0, w: 1.1, d: 2.8 },
        { loai: 'tu-thuoc', cx: 15.8, cy: 3.4, w: 3.8, d: 0.95 },
        { loai: 'tu-thuoc', cx: 15.4, cy: 8.4, w: 3.4, d: 0.95 },
      ],
      nhanKhu: [],
      nhanBuongSan: [
        { nhan: 'Hành lang dơ', x: 9.6, y: 1.1, laPhongTrong: true },
        { nhan: 'Rửa | Phân loại', x: 2.8, y: 10.6, laPhongTrong: true },
        { nhan: 'Đóng gói tiệt khuẩn', x: 7.6, y: 10.6 },
        { nhan: 'P. Đệm', x: 12.6, y: 10.6, laPhongTrong: true },
        { nhan: 'Kho Tiệt trùng', x: 15.8, y: 5.8 },
      ],
      viTriMay: [
        // T3.SW02.01: góc Tây-Bắc phòng Đóng gói (sát vách Rửa - Phân loại & Hành lang dơ, đúng tang-3.webp)
        { khopTen: ['1'], x: 7.35, y: 3.55, w: 1.9, d: 0.96, huongQuay: 180, kieuBan: 'ban-may', congLanCad: 'T3.SW02.01', moTaGocCad: 'Khu Đóng gói | Trạm Hành chính 1 góc Tây-Bắc (T3.SW02.01)' },
        // T3.SW02.02: góc Đông Kho Tiệt trùng sát cửa cấp phát ra Hành lang & Sảnh Thang 4 (đúng tang-3.webp)
        { khopTen: ['2'], x: 20.65, y: 7.65, w: 1.9, d: 0.96, huongQuay: -90, kieuBan: 'quay', congLanCad: 'T3.SW02.02', moTaGocCad: 'Bàn cấp phát đồ tiệt trùng sát cửa Kho Tiệt trùng – Sảnh Thang 4 (T3.SW02.02)' },
      ],
    };
  }

  // ================= TẦNG 3 — KHOA DƯỢC (KHỚP 1:1 tang-3.webp TÂY → ĐÔNG: P. SINH VIÊN → KHO CHẴN → KHO LẺ → P. HÀNH CHÍNH → P. CẤP PHÁT THUỐC NỘI TRÚ — 7 MÁY) =================
  if (maKhoaPhong === 'KDU') {
    return {
      rw: 27.6,
      rd: 11.4,
      trucCadPhong: 'Trục 6–10.5 | G–F (Tầng 3 | Khoa Dược — Khớp 1:1 bản vẽ Tầng 3)',
      huongHanhLang:
        'Khớp 1:1 bản vẽ Tầng 3 (Tây → Đông) | P. Sinh viên | Kho Chẵn (2 máy) | Kho Lẻ | P. Hành chính & Lãnh đạo (3 máy) | P. Cấp phát thuốc nội trú (2 máy sát Sảnh thang & Khu Thân nhân chờ)',
      loaiSan: 'gach-y-te',
      vachNoiBo: [
        // 5 gian liền dải dọc mặt Bắc (Y = 0.2..8.4)
        { x1: 3.6, y1: 0.2, x2: 3.6, y2: 8.4, cao: 2.35, loai: 'vach' },
        { x1: 11.6, y1: 0.2, x2: 11.6, y2: 8.4, cao: 2.35, loai: 'vach' },
        { x1: 17.2, y1: 0.2, x2: 17.2, y2: 8.4, cao: 2.35, loai: 'vach' },
        { x1: 22.8, y1: 0.2, x2: 22.8, y2: 8.4, cao: 2.35, loai: 'kinh' },
        // Tường mặt Hành lang phía Nam (Y = 8.4, chừa cửa vào từng phòng)
        { x1: 0.2, y1: 8.4, x2: 1.4, y2: 8.4, cao: 2.35, loai: 'vach' },
        { x1: 2.6, y1: 8.4, x2: 6.6, y2: 8.4, cao: 2.35, loai: 'vach' },
        { x1: 8.2, y1: 8.4, x2: 13.6, y2: 8.4, cao: 2.35, loai: 'vach' },
        { x1: 15.2, y1: 8.4, x2: 19.3, y2: 8.4, cao: 2.35, loai: 'vach' },
        { x1: 20.7, y1: 8.4, x2: 22.8, y2: 8.4, cao: 2.35, loai: 'vach' },
        // Quầy Cấp phát thuốc nội trú mở thẳng mặt Nam ra Hành lang & Sảnh thang (T3.SW02.15–16)
        { x1: 23.0, y1: 8.2, x2: 27.3, y2: 8.2, cao: 1.12, loai: 'quay' },
      ],
      cuaSo: [
        { canh: 'bac', tu: 0.8, den: 3.0 },
        { canh: 'bac', tu: 4.4, den: 10.8 },
        { canh: 'bac', tu: 12.4, den: 16.4 },
        { canh: 'bac', tu: 18.0, den: 22.0 },
        { canh: 'bac', tu: 23.6, den: 26.8 },
      ],
      cuaRaVao: [],
      khoangMoTuongBao: [
        { canh: 'tay', tu: 8.4, den: 11.4, kieu: 'mo', nhanLoi: '← Khoa Phẫu thuật' },
        { canh: 'dong', tu: 8.4, den: 11.4, kieu: 'mo', nhanLoi: 'Thân nhân chờ · Sảnh thang →' },
        { canh: 'nam', tu: 0, den: 27.6, kieu: 'mo', nhanLoi: 'Hành lang Khoa Dược · Đối diện P. Chuẩn bị mổ' },
      ],
      cuaNoiBo: [
        { x1: 1.4, y1: 8.4, x2: 2.6, y2: 8.4, huongMo: 'bac', cao: 2.05 },
        { x1: 6.6, y1: 8.4, x2: 8.2, y2: 8.4, huongMo: 'bac', doiCanh: true, cao: 2.1 },
        { x1: 13.6, y1: 8.4, x2: 15.2, y2: 8.4, huongMo: 'bac', doiCanh: true, cao: 2.1 },
        { x1: 19.3, y1: 8.4, x2: 20.7, y2: 8.4, huongMo: 'bac', cao: 2.05 },
      ],
      noiThat: [
        // Bàn P. Sinh viên, hệ kệ thuốc Kho Chẵn & Kho Lẻ, tủ thuốc sau Quầy Cấp phát
        { loai: 'ban-hop', cx: 1.9, cy: 4.2, w: 2.0, d: 2.8 },
        { loai: 'tu-thuoc', cx: 5.7, cy: 1.75, w: 3.4, d: 0.95 },
        { loai: 'tu-thuoc', cx: 9.5, cy: 1.75, w: 3.4, d: 0.95 },
        { loai: 'tu-thuoc', cx: 5.7, cy: 4.1, w: 3.4, d: 0.95 },
        { loai: 'tu-thuoc', cx: 9.5, cy: 4.1, w: 3.4, d: 0.95 },
        { loai: 'tu-thuoc', cx: 14.4, cy: 2.0, w: 4.2, d: 1.0 },
        { loai: 'tu-thuoc', cx: 14.4, cy: 4.8, w: 4.2, d: 1.0 },
        { loai: 'tu-thuoc', cx: 25.1, cy: 1.8, w: 3.6, d: 0.95 },
        { loai: 'tu-thuoc', cx: 25.1, cy: 3.9, w: 3.6, d: 0.95 },
      ],
      nhanKhu: [],
      nhanBuongSan: [
        { nhan: 'P. Sinh viên', x: 1.9, y: 7.4, laPhongTrong: true },
        { nhan: 'Kho Chẵn', x: 7.6, y: 2.95 },
        { nhan: 'Kho Lẻ', x: 14.4, y: 7.4, laPhongTrong: true },
        { nhan: 'P. Hành chính Dược', x: 20.0, y: 7.85 },
        { nhan: 'Cấp phát thuốc', x: 25.1, y: 2.85 },
      ],
      viTriMay: [
        { khopTen: ['kho chẵn 1'], x: 5.6, y: 6.45, w: 1.75, d: 0.94, huongQuay: 0, kieuBan: 'ban-may', congLanCad: 'T3.SW02.14A', moTaGocCad: 'Kho Chẵn Khoa Dược | Bàn 1 hướng kệ thuốc' },
        { khopTen: ['kho chẵn 2'], x: 9.5, y: 6.45, w: 1.75, d: 0.94, huongQuay: 0, kieuBan: 'ban-may', congLanCad: 'T3.SW02.14B', moTaGocCad: 'Kho Chẵn Khoa Dược | Bàn 2 hướng kệ thuốc' },
        // P. Hành chính & Lãnh đạo Dược (giữa Kho Lẻ & Cấp phát, khớp T3.SW02.14)
        { khopTen: ['trưởng khoa'], x: 20.0, y: 1.85, w: 1.95, d: 1.0, huongQuay: 180, kieuBan: 'lanh-dao', congLanCad: 'T3.SW02.14C', moTaGocCad: 'P. Hành chính Dược | Bàn Trưởng khoa sát cửa sổ Bắc' },
        { khopTen: ['phó khoa'], x: 21.5, y: 5.2, w: 1.75, d: 0.94, huongQuay: -90, kieuBan: 'lanh-dao', congLanCad: 'T3.SW02.14D', moTaGocCad: 'P. Hành chính Dược | Bàn Phó khoa áp vách kính Đông' },
        { khopTen: ['hành chính'], x: 18.5, y: 5.2, w: 1.75, d: 0.94, huongQuay: 90, kieuBan: 'ban-may', congLanCad: 'T3.SW02.14E', moTaGocCad: 'P. Hành chính Dược | Bàn Hành chính áp tường Tây' },
        // P. Cấp phát thuốc nội trú sát Sảnh thang & Thân nhân chờ (khớp T3.SW02.15–16)
        { khopTen: ['nội trú 1'], x: 24.05, y: 6.95, w: 1.65, d: 0.92, huongQuay: 180, kieuBan: 'quay', congLanCad: 'T3.SW02.15', moTaGocCad: 'P. Cấp phát thuốc nội trú | Quầy 1 hướng ra Hành lang' },
        { khopTen: ['nội trú 2'], x: 26.25, y: 6.95, w: 1.65, d: 0.92, huongQuay: 180, kieuBan: 'quay', congLanCad: 'T3.SW02.16', moTaGocCad: 'P. Cấp phát thuốc nội trú | Quầy 2 sát Sảnh thang' },
      ],
    };
  }

  // ================= TẦNG 3 CÁNH PHẢI — KHOA SẢN PHỤ KHOA (KHỚP 1:1 tang-3.webp: 3 P. CHỜ SANH BẮC | LÕI 4 PHÒNG DỌC | KHU CHỜ + KHO SẠCH | QUẦY ĐD TRỰC 45° | P. TRẺ SƠ SINH + P. HẬU SẢN + 3 P. SANH — 6 MÁY) =================
  if (maKhoaPhong === 'KSN') {
    return {
      rw: 32.0,
      rd: 22.8,
      daGiacSan: [
        [0, 0],
        [32.0, 0],
        [32.0, 13.0],
        [26.0, 13.0],
        [16.2, 22.8],
        [0, 22.8],
      ],
      tuongNgoaiBoSung: [
        { x1: 26.0, y1: 13.0, x2: 32.0, y2: 13.0, canh: 'nam', coCuaSo: true },
        { x1: 26.0, y1: 13.0, x2: 16.2, y2: 22.8, canh: 'nam', coCuaSo: true },
      ],
      trucCadPhong: 'Trục 10–15 | C–F (Tầng 3 | Khoa Sản phụ khoa — Khớp 1:1 tang-3.webp)',
      huongHanhLang:
        'Khớp 1:1 tang-3.webp | Bắc: Sảnh thang, TM 6–7, Thang 2, TM 8, P. CB Thức ăn & 3 Phòng Chờ sanh | Tây-Nam: Lõi 4 phòng dọc (P. ĐDT [Trưởng khoa], P. Bác sỹ, P. Nhân viên [Hành chính], P. Dự phòng) | Giữa: Khu chờ, Kho đồ sạch, VS & Quầy Tiếp nhận – Quầy Đ.D Trực 45° (Quầy 2–5) | Đông-Nam: P. Trẻ sơ sinh, P. Hậu sản & 3 Phòng Sanh',
      loaiSan: 'gach-y-te',
      vachNoiBo: [
        // 1. DÃY BẮC HÀNH LANG CHÍNH (Y = 0..5.6): Sảnh thang (0..7.2) | TM 6–7 & Thang 2 + TM 8 (7.2..15.6) | P. CB Thức ăn (15.6..18.2) | 3 Phòng Chờ sanh (18.2..31.8)
        { x1: 10.4, y1: 0.2, x2: 10.4, y2: 5.6, cao: 2.2, loai: 'vach' },
        { x1: 15.6, y1: 0.2, x2: 15.6, y2: 5.6, cao: 2.2, loai: 'vach' },
        { x1: 18.2, y1: 0.2, x2: 18.2, y2: 5.6, cao: 2.2, loai: 'vach' },
        { x1: 22.8, y1: 0.2, x2: 22.8, y2: 5.6, cao: 2.2, loai: 'vach' },
        { x1: 27.4, y1: 0.2, x2: 27.4, y2: 5.6, cao: 2.2, loai: 'vach' },
        { x1: 10.4, y1: 5.6, x2: 16.4, y2: 5.6, cao: 2.2, loai: 'vach' },
        { x1: 17.4, y1: 5.6, x2: 19.8, y2: 5.6, cao: 2.2, loai: 'vach' },
        { x1: 21.2, y1: 5.6, x2: 24.4, y2: 5.6, cao: 2.2, loai: 'vach' },
        { x1: 25.8, y1: 5.6, x2: 29.0, y2: 5.6, cao: 2.2, loai: 'vach' },
        { x1: 30.4, y1: 5.6, x2: 31.8, y2: 5.6, cao: 2.2, loai: 'vach' },

        // 2. LÕI 4 PHÒNG DỌC PHÍA TÂY (X = 0.2..6.6, Y = 7.8..21.0): P. Đ.Dưỡng trưởng | P. Bác sỹ | P. Nhân viên | P. Dự phòng
        { x1: 0.2, y1: 7.8, x2: 6.6, y2: 7.8, cao: 2.2, loai: 'vach' },
        { x1: 0.2, y1: 11.1, x2: 6.6, y2: 11.1, cao: 2.2, loai: 'vach' },
        { x1: 0.2, y1: 14.4, x2: 6.6, y2: 14.4, cao: 2.2, loai: 'vach' },
        { x1: 0.2, y1: 17.7, x2: 6.6, y2: 17.7, cao: 2.2, loai: 'vach' },
        { x1: 0.2, y1: 21.0, x2: 6.6, y2: 21.0, cao: 2.2, loai: 'vach' },
        { x1: 6.6, y1: 7.8, x2: 6.6, y2: 8.9, cao: 2.2, loai: 'vach' },
        { x1: 6.6, y1: 10.1, x2: 6.6, y2: 12.2, cao: 2.2, loai: 'vach' },
        { x1: 6.6, y1: 13.4, x2: 6.6, y2: 15.5, cao: 2.2, loai: 'vach' },
        { x1: 6.6, y1: 16.7, x2: 6.6, y2: 18.8, cao: 2.2, loai: 'vach' },
        { x1: 6.6, y1: 20.0, x2: 6.6, y2: 21.0, cao: 2.2, loai: 'vach' },

        // 3. CỤM GIỮA (X = 8.2..13.8): KHU CHỜ (7.8..12.2) | KHO ĐỒ SẠCH (12.2..16.2) | VS NỮ / NAM (16.2..20.0)
        { x1: 8.2, y1: 7.8, x2: 8.2, y2: 20.0, cao: 2.2, loai: 'vach' },
        { x1: 8.2, y1: 12.2, x2: 13.8, y2: 12.2, cao: 2.2, loai: 'vach' },
        { x1: 8.2, y1: 16.2, x2: 13.8, y2: 16.2, cao: 2.2, loai: 'vach' },
        { x1: 13.8, y1: 7.8, x2: 13.8, y2: 13.4, cao: 2.2, loai: 'vach' },
        { x1: 13.8, y1: 14.8, x2: 13.8, y2: 16.4, cao: 2.2, loai: 'vach' },
        { x1: 13.8, y1: 16.4, x2: 10.2, y2: 20.0, cao: 2.2, loai: 'vach' },
        { x1: 8.2, y1: 20.0, x2: 10.2, y2: 20.0, cao: 2.2, loai: 'vach' },

        // 4. QUẦY TIẾP NHẬN & QUẦY Đ.D TRỰC GÓC 45° (X = 14.2..21.6, Y = 8.0..15.0)
        { x1: 14.2, y1: 8.0, x2: 21.6, y2: 8.0, cao: 1.12, loai: 'quay' },
        { x1: 21.6, y1: 8.0, x2: 14.6, y2: 15.0, cao: 1.12, loai: 'quay' },

        // 5. DÃY PHÒNG CÁNH 45° (P. TRẺ SƠ SINH | P. HẬU SẢN | P. SANH 1) & 2 PHÒNG SANH NGANG PHÍA ĐÔNG
        // Đường tường trong cánh 45° (x + y = 33.6): từ (13.5, 20.1) lên (23.3, 10.3)
        { x1: 13.5, y1: 20.1, x2: 14.6, y2: 19.0, cao: 2.2, loai: 'vach' },
        { x1: 15.6, y1: 18.0, x2: 17.9, y2: 15.7, cao: 2.2, loai: 'vach' },
        { x1: 18.9, y1: 14.7, x2: 21.2, y2: 12.4, cao: 2.2, loai: 'vach' },
        { x1: 22.2, y1: 11.4, x2: 23.3, y2: 10.3, cao: 2.2, loai: 'vach' },
        // Vách ngăn P. Trẻ sơ sinh / P. Hậu sản / P. Sanh 1
        { x1: 16.2, y1: 22.8, x2: 13.5, y2: 20.1, cao: 2.2, loai: 'vach' },
        { x1: 19.45, y1: 19.55, x2: 16.75, y2: 16.85, cao: 2.2, loai: 'vach' },
        { x1: 22.7, y1: 16.3, x2: 20.0, y2: 13.6, cao: 2.2, loai: 'vach' },
        { x1: 26.0, y1: 13.0, x2: 23.3, y2: 10.3, cao: 2.2, loai: 'vach' },
        // 2 Phòng Sanh ngang phía Đông (X = 26.0..31.8, Y = 8.4..13.0)
        { x1: 26.0, y1: 8.4, x2: 26.0, y2: 13.0, cao: 2.2, loai: 'vach' },
        { x1: 28.9, y1: 8.4, x2: 28.9, y2: 13.0, cao: 2.2, loai: 'vach' },
        { x1: 26.0, y1: 8.4, x2: 26.9, y2: 8.4, cao: 2.2, loai: 'vach' },
        { x1: 28.1, y1: 8.4, x2: 29.8, y2: 8.4, cao: 2.2, loai: 'vach' },
        { x1: 31.0, y1: 8.4, x2: 31.8, y2: 8.4, cao: 2.2, loai: 'vach' },
      ],
      cuaSo: [
        { canh: 'bac', tu: 18.8, den: 22.2 },
        { canh: 'bac', tu: 23.4, den: 26.8 },
        { canh: 'bac', tu: 28.0, den: 31.2 },
        { canh: 'nam', tu: 0.8, den: 6.2 },
      ],
      cuaRaVao: [],
      khoangMoTuongBao: [
        { canh: 'tay', tu: 0, den: 7.8, kieu: 'mo', nhanLoi: '← Sảnh thang Tầng 3' },
        { canh: 'dong', tu: 5.6, den: 8.4, kieu: 'mo', nhanLoi: 'P. Siêu âm · Thang 3 →' },
        { canh: 'dong', tu: 13.0, den: 22.8, kieu: 'an' },
        { canh: 'nam', tu: 16.2, den: 32.0, kieu: 'an' },
      ],
      cuaNoiBo: [
        { x1: 16.4, y1: 5.6, x2: 17.4, y2: 5.6, huongMo: 'bac', cao: 2.0 },
        { x1: 19.8, y1: 5.6, x2: 21.2, y2: 5.6, huongMo: 'bac', cao: 2.0 },
        { x1: 24.4, y1: 5.6, x2: 25.8, y2: 5.6, huongMo: 'bac', cao: 2.0 },
        { x1: 29.0, y1: 5.6, x2: 30.4, y2: 5.6, huongMo: 'bac', cao: 2.0 },
        { x1: 6.6, y1: 8.9, x2: 6.6, y2: 10.1, huongMo: 'tay', cao: 2.0 },
        { x1: 6.6, y1: 12.2, x2: 6.6, y2: 13.4, huongMo: 'tay', cao: 2.0 },
        { x1: 6.6, y1: 15.5, x2: 6.6, y2: 16.7, huongMo: 'tay', cao: 2.0 },
        { x1: 6.6, y1: 18.8, x2: 6.6, y2: 20.0, huongMo: 'tay', cao: 2.0 },
        { x1: 13.8, y1: 13.4, x2: 13.8, y2: 14.8, huongMo: 'tay', cao: 2.0 },
        { x1: 26.9, y1: 8.4, x2: 28.1, y2: 8.4, huongMo: 'nam', cao: 2.0 },
        { x1: 29.8, y1: 8.4, x2: 31.0, y2: 8.4, huongMo: 'nam', cao: 2.0 },
      ],
      noiThat: [
        // Lõi giao thông đứng & 3 Phòng Chờ sanh phía Bắc
        { loai: 'thang-may', cx: 8.4, cy: 1.5, w: 2.1, d: 1.75, goc: 90 },
        { loai: 'thang-may', cx: 8.4, cy: 3.8, w: 2.1, d: 1.75, goc: 90 },
        { loai: 'cau-thang-bo', cx: 13.0, cy: 1.5, w: 3.6, d: 2.0 },
        { loai: 'thang-may', cx: 13.8, cy: 3.9, w: 2.2, d: 1.75, goc: 90 },
        { loai: 'giuong-benh', cx: 20.5, cy: 2.2, w: 1.8, d: 0.88 },
        { loai: 'giuong-benh', cx: 25.1, cy: 2.2, w: 1.8, d: 0.88 },
        { loai: 'giuong-benh', cx: 29.6, cy: 2.2, w: 1.8, d: 0.88 },
        // Khu chờ & Kho đồ sạch
        { loai: 'ghe-cho', cx: 11.0, cy: 9.6, w: 3.4, d: 0.9 },
        { loai: 'tu-thuoc', cx: 11.0, cy: 14.2, w: 3.6, d: 0.95 },
        // Nội thất Lõi 4 phòng dọc (tủ cho P. ĐDT/NV có máy; bàn họp cho P. BS/Dự phòng)
        { loai: 'tu-ho-so', cx: 0.95, cy: 9.45, w: 0.72, d: 2.2 },
        { loai: 'ban-hop', cx: 3.2, cy: 12.75, w: 2.6, d: 1.15 },
        { loai: 'tu-ho-so', cx: 0.95, cy: 16.05, w: 0.72, d: 2.2 },
        { loai: 'ban-hop', cx: 3.2, cy: 19.35, w: 2.6, d: 1.15 },
        // Giường P. Trẻ sơ sinh, P. Hậu sản & 3 Phòng Sanh
        { loai: 'giuong-benh', cx: 16.4, cy: 19.8, w: 1.75, d: 0.85, goc: -45 },
        { loai: 'giuong-benh', cx: 19.6, cy: 16.6, w: 1.75, d: 0.85, goc: -45 },
        { loai: 'giuong-benh', cx: 22.8, cy: 13.4, w: 1.75, d: 0.85, goc: -45 },
        { loai: 'ban-mo', cx: 27.45, cy: 10.9, w: 1.75, d: 0.88 },
        { loai: 'ban-mo', cx: 30.35, cy: 10.9, w: 1.75, d: 0.88 },
      ],
      nhanKhu: [],
      nhanBuongSan: [
        { nhan: 'Thang 2 | TM 8', x: 12.8, y: 4.9, laPhongTrong: true },
        { nhan: 'P. Chờ sanh', x: 20.5, y: 4.4, laPhongTrong: true },
        { nhan: 'P. Chờ sanh', x: 25.1, y: 4.4, laPhongTrong: true },
        { nhan: 'P. Chờ sanh', x: 29.6, y: 4.4, laPhongTrong: true },
        { nhan: 'Hành lang chính', x: 26.5, y: 6.7, laPhongTrong: true },
        { nhan: 'P. Bác sỹ', x: 3.4, y: 13.7, laPhongTrong: true },
        { nhan: 'P. Dự phòng', x: 3.4, y: 20.3, laPhongTrong: true },
        { nhan: 'Sinh hoạt chung', x: 4.4, y: 21.9, laPhongTrong: true },
        { nhan: 'Khu chờ', x: 11.0, y: 11.2, laPhongTrong: true },
        { nhan: 'Kho đồ sạch', x: 11.0, y: 15.5, laPhongTrong: true },
        { nhan: 'VS', x: 9.8, y: 18.2, laPhongTrong: true },
        { nhan: 'P. Trẻ sơ sinh', x: 16.4, y: 21.3, laPhongTrong: true },
        { nhan: 'P. Hậu sản', x: 19.6, y: 18.1, laPhongTrong: true },
        { nhan: 'P. Sanh', x: 22.8, y: 14.9, laPhongTrong: true },
        { nhan: 'P. Sanh', x: 27.45, y: 12.3, laPhongTrong: true },
        { nhan: 'P. Sanh', x: 30.35, y: 12.3, laPhongTrong: true },
      ],
      viTriMay: [
        // Lõi trung tâm dọc: Trưởng khoa tại P. Đ.Dưỡng trưởng (T3.SW02.31), Hành chính tại P. Nhân viên (T3.SW02.29)
        { khopTen: ['trưởng khoa'], x: 3.4, y: 9.45, w: 1.9, d: 0.98, huongQuay: 90, kieuBan: 'lanh-dao', congLanCad: 'T3.SW02.31', moTaGocCad: 'Phòng Trưởng khoa / Điều dưỡng trưởng Khoa Sản (Lõi trục 10–11)' },
        { khopTen: ['hành chính'], x: 3.4, y: 16.05, w: 1.85, d: 0.96, huongQuay: 90, kieuBan: 'ban-may', congLanCad: 'T3.SW02.29', moTaGocCad: 'Phòng Nhân viên & Hành chính Khoa Sản (Lõi trục 10–11)' },
        // Quầy Tiếp nhận & Quầy Điều dưỡng trực 45° (Quầy Khoa sản 2–5, T3.SW02.33..35)
        { khopTen: ['sản 2', 'quầy 2'], x: 15.6, y: 8.92, w: 1.66, d: 0.9, huongQuay: 0, kieuBan: 'quay', congLanCad: 'T3.SW02.33', moTaGocCad: 'Quầy Tiếp nhận & Trực Khoa Sản 2 (mặt hành lang)' },
        { khopTen: ['sản 3', 'quầy 3'], x: 18.6, y: 8.92, w: 1.66, d: 0.9, huongQuay: 0, kieuBan: 'quay', congLanCad: 'T3.SW02.34', moTaGocCad: 'Quầy Trực Khoa Sản 3 (góc hành lang)' },
        { khopTen: ['sản 4', 'quầy 4'], x: 18.3, y: 11.15, w: 1.62, d: 0.88, huongQuay: 135, kieuBan: 'quay', congLanCad: 'T3.SW02.35', moTaGocCad: 'Quầy Trực Khoa Sản 4 (cánh chéo 45° hướng P. Sanh)' },
        { khopTen: ['sản 5', 'quầy 5'], x: 16.1, y: 13.35, w: 1.62, d: 0.88, huongQuay: 135, kieuBan: 'quay', congLanCad: 'T3.SW02.32', moTaGocCad: 'Quầy Trực Khoa Sản 5 (cánh chéo 45° hướng P. Hậu sản)' },
      ],
    };
  }

  // ================= TẦNG 4 CÁNH TRÁI — KHOA TIM MẠCH & CAN THIỆP DSA (KHỚP 1:1 tang-4.webp: BẮC 2 HÀNG DSA + P. CẤP CỨU/HỒI TỈNH | NAM QUẦY TRỰC 45° + P. THỦ THUẬT + LÕI 4 PHÒNG + 3 P. 5 GIƯỜNG — 5 MÁY) =================
  if (maKhoaPhong === 'KTM') {
    return {
      rw: 30.0,
      rd: 26.8,
      daGiacSan: [
        [0, 0],
        [30.0, 0],
        [30.0, 26.8],
        [12.4, 26.8],
        [1.6, 16.0],
        [0, 16.0],
      ],
      tuongNgoaiBoSung: [
        { x1: 0, y1: 16.0, x2: 1.6, y2: 16.0, canh: 'nam' },
        { x1: 1.6, y1: 16.0, x2: 12.4, y2: 26.8, canh: 'nam', coCuaSo: true },
      ],
      trucCadPhong: 'Trục 6–10 | C–G (Tầng 4 | Khoa Tim mạch & Can thiệp DSA — Khớp 1:1 tang-4.webp)',
      huongHanhLang:
        'Khớp 1:1 tang-4.webp | Dãy Bắc 2 hàng: Hàng trên (Kho sạch, P. Chuẩn bị & Điều khiển DSA [T4.SW02.01], Phòng Chụp DSA, P. CPU, P. Chuẩn bị) & Hàng giữa (P. Khám-Tư vấn, P. Cấp cứu Tim mạch, P. Hồi tỉnh, TM 4–5, Sảnh thang) | Dãy Nam: Kho sạch/dơ & 3 P. 5 Giường 45°, Quầy Đ.D Trực 45° (Quầy 1–4), P. Thủ thuật + VS, Hành lang dọc & Lõi 4 phòng dọc',
      loaiSan: 'vo-trung',
      vachNoiBo: [
        // 1. HÀNG 1 BẮC (Y = 0.2..5.4): Kho đồ sạch (0..4.6) | P. Chuẩn bị & Điều khiển DSA (4.6..10.2) | Phòng Chụp DSA (10.2..17.6) | P. CPU (17.6..21.2) | P. Chuẩn bị (21.2..29.8)
        { x1: 4.6, y1: 0.2, x2: 4.6, y2: 10.2, cao: 2.2, loai: 'vach' },
        { x1: 10.2, y1: 0.2, x2: 10.2, y2: 4.0, cao: 2.2, loai: 'kinh' },
        { x1: 10.2, y1: 5.2, x2: 10.2, y2: 10.2, cao: 2.2, loai: 'vach' },
        { x1: 17.6, y1: 0.2, x2: 17.6, y2: 10.2, cao: 2.2, loai: 'vach' },
        { x1: 21.2, y1: 0.2, x2: 21.2, y2: 5.4, cao: 2.2, loai: 'vach' },
        { x1: 0.2, y1: 5.4, x2: 7.4, y2: 5.4, cao: 2.2, loai: 'vach' },
        { x1: 8.8, y1: 5.4, x2: 13.4, y2: 5.4, cao: 2.2, loai: 'vach' },
        { x1: 14.8, y1: 5.4, x2: 21.2, y2: 5.4, cao: 2.2, loai: 'vach' },
        { x1: 21.2, y1: 5.4, x2: 25.0, y2: 5.4, cao: 2.2, loai: 'vach' },
        { x1: 26.6, y1: 5.4, x2: 29.8, y2: 5.4, cao: 2.2, loai: 'vach' },

        // 2. HÀNG 2 BẮC (Y = 5.4..10.2): P. Khám - Tư vấn | P. Cấp cứu Tim mạch | P. Hồi tỉnh | TM 4–5 | Sảnh thang
        { x1: 0.2, y1: 10.2, x2: 1.8, y2: 10.2, cao: 2.2, loai: 'vach' },
        { x1: 3.0, y1: 10.2, x2: 6.6, y2: 10.2, cao: 2.2, loai: 'vach' },
        { x1: 8.2, y1: 10.2, x2: 13.0, y2: 10.2, cao: 2.2, loai: 'vach' },
        { x1: 14.6, y1: 10.2, x2: 21.6, y2: 10.2, cao: 2.2, loai: 'vach' },

        // 3. KHO ĐỒ SẠCH/DƠ & 3 PHÒNG BỆNH 5 GIƯỜNG CÁNH V 45° (Y = 12.2..26.8)
        { x1: 0.2, y1: 12.2, x2: 0.7, y2: 12.2, cao: 2.2, loai: 'vach' },
        { x1: 1.7, y1: 12.2, x2: 2.8, y2: 12.2, cao: 2.2, loai: 'vach' },
        { x1: 3.8, y1: 12.2, x2: 4.3, y2: 12.2, cao: 2.2, loai: 'vach' },
        { x1: 2.1, y1: 12.2, x2: 2.1, y2: 15.5, cao: 2.2, loai: 'vach' },
        { x1: 4.3, y1: 12.2, x2: 4.3, y2: 13.3, cao: 2.2, loai: 'vach' },
        { x1: 1.6, y1: 16.0, x2: 4.3, y2: 13.3, cao: 2.2, loai: 'vach' },
        { x1: 4.3, y1: 13.3, x2: 5.6, y2: 14.6, cao: 2.2, loai: 'vach' },
        { x1: 6.6, y1: 15.6, x2: 9.2, y2: 18.2, cao: 2.2, loai: 'vach' },
        { x1: 10.2, y1: 19.2, x2: 12.8, y2: 21.8, cao: 2.2, loai: 'vach' },
        { x1: 13.8, y1: 22.8, x2: 15.1, y2: 24.1, cao: 2.2, loai: 'vach' },
        { x1: 5.2, y1: 19.6, x2: 7.9, y2: 16.9, cao: 2.2, loai: 'vach' },
        { x1: 8.8, y1: 23.2, x2: 11.5, y2: 20.5, cao: 2.2, loai: 'vach' },
        { x1: 12.4, y1: 26.8, x2: 15.1, y2: 24.1, cao: 2.2, loai: 'vach' },

        // 4. QUẦY Đ.D TRỰC GÓC 45° (X = 5.8..14.2, Y = 12.4..19.8)
        { x1: 5.8, y1: 12.4, x2: 14.2, y2: 12.4, cao: 1.12, loai: 'quay' },
        { x1: 5.8, y1: 12.4, x2: 13.4, y2: 20.0, cao: 1.12, loai: 'quay' },

        // 5. P. THỦ THUẬT (14.6..20.2, Y = 12.2..19.0) + KHO & VS (Y = 19.0..24.0)
        { x1: 14.6, y1: 12.2, x2: 16.6, y2: 12.2, cao: 2.2, loai: 'vach' },
        { x1: 18.2, y1: 12.2, x2: 20.2, y2: 12.2, cao: 2.2, loai: 'vach' },
        { x1: 14.6, y1: 12.2, x2: 14.6, y2: 15.6, cao: 2.2, loai: 'vach' },
        { x1: 14.6, y1: 17.0, x2: 14.6, y2: 20.6, cao: 2.2, loai: 'vach' },
        { x1: 20.2, y1: 12.2, x2: 20.2, y2: 24.0, cao: 2.2, loai: 'vach' },
        { x1: 14.6, y1: 19.0, x2: 20.2, y2: 19.0, cao: 2.2, loai: 'vach' },
        { x1: 14.6, y1: 20.6, x2: 18.0, y2: 24.0, cao: 2.2, loai: 'vach' },
        { x1: 18.0, y1: 24.0, x2: 20.2, y2: 24.0, cao: 2.2, loai: 'vach' },
        { x1: 17.4, y1: 19.0, x2: 17.4, y2: 24.0, cao: 2.0, loai: 'vach' },

        // 6. LÕI 4 PHÒNG DỌC (X = 22.0..29.8, Y = 12.2..25.0)
        { x1: 22.0, y1: 12.2, x2: 29.8, y2: 12.2, cao: 2.2, loai: 'vach' },
        { x1: 22.0, y1: 15.4, x2: 29.8, y2: 15.4, cao: 2.2, loai: 'vach' },
        { x1: 22.0, y1: 18.6, x2: 29.8, y2: 18.6, cao: 2.2, loai: 'vach' },
        { x1: 22.0, y1: 21.8, x2: 29.8, y2: 21.8, cao: 2.2, loai: 'vach' },
        { x1: 22.0, y1: 25.0, x2: 29.8, y2: 25.0, cao: 2.2, loai: 'vach' },
        { x1: 22.0, y1: 12.2, x2: 22.0, y2: 13.2, cao: 2.2, loai: 'vach' },
        { x1: 22.0, y1: 14.4, x2: 22.0, y2: 16.4, cao: 2.2, loai: 'vach' },
        { x1: 22.0, y1: 17.6, x2: 22.0, y2: 19.6, cao: 2.2, loai: 'vach' },
        { x1: 22.0, y1: 20.8, x2: 22.0, y2: 22.8, cao: 2.2, loai: 'vach' },
        { x1: 22.0, y1: 24.0, x2: 22.0, y2: 25.0, cao: 2.2, loai: 'vach' },
      ],
      cuaSo: [
        { canh: 'bac', tu: 0.8, den: 4.0 },
        { canh: 'bac', tu: 5.4, den: 9.4 },
        { canh: 'bac', tu: 22.0, den: 29.0 },
        { canh: 'nam', tu: 22.6, den: 29.2 },
      ],
      cuaRaVao: [],
      khoangMoTuongBao: [
        { canh: 'tay', tu: 10.2, den: 12.2, kieu: 'mo', nhanLoi: '← Hành lang · P. Bệnh Tây' },
        { canh: 'tay', tu: 16.0, den: 26.8, kieu: 'an' },
        { canh: 'dong', tu: 5.4, den: 12.2, kieu: 'mo', nhanLoi: 'Sảnh thang Tầng 4 →' },
        { canh: 'nam', tu: 0, den: 12.4, kieu: 'an' },
      ],
      cuaNoiBo: [
        { x1: 10.2, y1: 4.0, x2: 10.2, y2: 5.2, huongMo: 'dong', cao: 2.0 },
        { x1: 7.4, y1: 5.4, x2: 8.8, y2: 5.4, huongMo: 'nam', cao: 2.0 },
        { x1: 13.4, y1: 5.4, x2: 14.8, y2: 5.4, huongMo: 'nam', doiCanh: true, cao: 2.05 },
        { x1: 25.0, y1: 5.4, x2: 26.6, y2: 5.4, huongMo: 'bac', doiCanh: true, cao: 2.05 },
        { x1: 1.8, y1: 10.2, x2: 3.0, y2: 10.2, huongMo: 'bac', cao: 2.0 },
        { x1: 6.6, y1: 10.2, x2: 8.2, y2: 10.2, huongMo: 'bac', doiCanh: true, cao: 2.05 },
        { x1: 13.0, y1: 10.2, x2: 14.6, y2: 10.2, huongMo: 'bac', doiCanh: true, cao: 2.05 },
        { x1: 16.6, y1: 12.2, x2: 18.2, y2: 12.2, huongMo: 'nam', doiCanh: true, cao: 2.05 },
        { x1: 14.6, y1: 15.6, x2: 14.6, y2: 17.0, huongMo: 'dong', cao: 2.0 },
        { x1: 22.0, y1: 13.2, x2: 22.0, y2: 14.4, huongMo: 'dong', cao: 2.0 },
        { x1: 22.0, y1: 16.4, x2: 22.0, y2: 17.6, huongMo: 'dong', cao: 2.0 },
        { x1: 22.0, y1: 19.6, x2: 22.0, y2: 20.8, huongMo: 'dong', cao: 2.0 },
        { x1: 22.0, y1: 22.8, x2: 22.0, y2: 24.0, huongMo: 'dong', cao: 2.0 },
      ],
      noiThat: [
        // Hàng 1 Bắc: Kho đồ sạch, Máy chụp DSA, Tủ CPU, 3 giường P. Chuẩn bị
        { loai: 'tu-thuoc', cx: 2.3, cy: 1.5, w: 3.0, d: 0.9 },
        { loai: 'may-cdha', cx: 13.9, cy: 2.7, w: 4.2, d: 2.3 },
        { loai: 'man-hinh-tv', cx: 13.9, cy: 0.45, w: 3.0, d: 0.2 },
        { loai: 'tu-server', cx: 19.4, cy: 2.2, w: 1.4, d: 1.2 },
        { loai: 'giuong-benh', cx: 23.0, cy: 2.0, w: 1.75, d: 0.85 },
        { loai: 'giuong-benh', cx: 25.5, cy: 2.0, w: 1.75, d: 0.85 },
        { loai: 'giuong-benh', cx: 28.0, cy: 2.0, w: 1.75, d: 0.85 },
        // Hàng 2 Bắc: P. Khám - Tư vấn, P. Cấp cứu (4 giường), P. Hồi tỉnh (4 giường), TM 4–5
        { loai: 'ban-hop', cx: 2.3, cy: 7.4, w: 2.2, d: 1.1 },
        { loai: 'giuong-benh', cx: 6.2, cy: 6.8, w: 1.75, d: 0.82 },
        { loai: 'giuong-benh', cx: 8.8, cy: 6.8, w: 1.75, d: 0.82 },
        { loai: 'giuong-benh', cx: 6.2, cy: 8.9, w: 1.75, d: 0.82 },
        { loai: 'giuong-benh', cx: 8.8, cy: 8.9, w: 1.75, d: 0.82 },
        { loai: 'giuong-benh', cx: 12.2, cy: 6.8, w: 1.75, d: 0.82 },
        { loai: 'giuong-benh', cx: 15.6, cy: 6.8, w: 1.75, d: 0.82 },
        { loai: 'giuong-benh', cx: 12.2, cy: 8.9, w: 1.75, d: 0.82 },
        { loai: 'giuong-benh', cx: 15.6, cy: 8.9, w: 1.75, d: 0.82 },
        { loai: 'thang-may', cx: 19.6, cy: 6.8, w: 2.2, d: 1.7, goc: -90 },
        { loai: 'thang-may', cx: 19.6, cy: 8.9, w: 2.2, d: 1.7, goc: -90 },
        // Dãy Nam: 3 Phòng 5 giường cánh 45°, P. Thủ thuật, Lõi 4 phòng dọc
        { loai: 'giuong-benh', cx: 3.95, cy: 15.65, w: 1.75, d: 0.85, goc: 45 },
        { loai: 'giuong-benh', cx: 5.55, cy: 17.25, w: 1.75, d: 0.85, goc: 45 },
        { loai: 'giuong-benh', cx: 7.55, cy: 19.25, w: 1.75, d: 0.85, goc: 45 },
        { loai: 'giuong-benh', cx: 9.15, cy: 20.85, w: 1.75, d: 0.85, goc: 45 },
        { loai: 'giuong-benh', cx: 11.15, cy: 22.85, w: 1.75, d: 0.85, goc: 45 },
        { loai: 'giuong-benh', cx: 12.75, cy: 24.45, w: 1.75, d: 0.85, goc: 45 },
        { loai: 'ban-lab', cx: 17.2, cy: 15.6, w: 2.4, d: 1.1 },
        { loai: 'tu-thuoc', cx: 19.35, cy: 15.6, w: 0.82, d: 3.0 },
        { loai: 'ban-hop', cx: 26.2, cy: 13.8, w: 2.4, d: 1.1 },
        { loai: 'ban-hop', cx: 26.2, cy: 17.0, w: 2.4, d: 1.1 },
        { loai: 'ban-hop', cx: 26.2, cy: 20.2, w: 2.4, d: 1.1 },
        { loai: 'ban-hop', cx: 26.2, cy: 23.4, w: 2.4, d: 1.1 },
      ],
      nhanKhu: [],
      nhanBuongSan: [
        { nhan: 'Kho sạch', x: 2.3, y: 4.3, laPhongTrong: true },
        { nhan: 'Phòng Chụp DSA', x: 13.9, y: 4.7 },
        { nhan: 'P. CPU', x: 19.4, y: 4.4, laPhongTrong: true },
        { nhan: 'P. Chuẩn bị', x: 25.5, y: 4.4, laPhongTrong: true },
        { nhan: 'P. Khám', x: 2.3, y: 9.2, laPhongTrong: true },
        { nhan: 'P. Cấp cứu', x: 7.5, y: 7.85, laPhongTrong: true },
        { nhan: 'P. Hồi tỉnh', x: 13.9, y: 7.85, laPhongTrong: true },
        { nhan: 'TM 4–5', x: 19.6, y: 9.8, laPhongTrong: true },
        { nhan: 'Hành lang chính Tầng 4', x: 25.0, y: 11.2, laPhongTrong: true },
        { nhan: 'Kho sạch | dơ', x: 2.1, y: 13.8, laPhongTrong: true },
        { nhan: 'P. 5 Giường', x: 4.5, y: 18.4, laPhongTrong: true },
        { nhan: 'P. 5 Giường', x: 8.2, y: 22.0, laPhongTrong: true },
        { nhan: 'P. 5 Giường', x: 11.8, y: 25.5, laPhongTrong: true },
        { nhan: 'P. Thủ thuật', x: 17.4, y: 13.4, laPhongTrong: true },
        { nhan: 'VS', x: 18.8, y: 21.6, laPhongTrong: true },
        { nhan: 'P. Đ.Dưỡng trưởng', x: 26.2, y: 14.7, laPhongTrong: true },
        { nhan: 'P. Trưởng khoa', x: 26.2, y: 17.9, laPhongTrong: true },
        { nhan: 'P. Bác sỹ', x: 26.2, y: 21.1, laPhongTrong: true },
        { nhan: 'P. Nhân viên', x: 26.2, y: 24.3, laPhongTrong: true },
        { nhan: 'Sinh hoạt chung', x: 25.2, y: 25.9, laPhongTrong: true },
      ],
      viTriMay: [
        // P. Điều khiển DSA (T4.SW02.01): áp vách kính chì nhìn trực diện sang Phòng chụp DSA
        { khopTen: ['dsa', 'can thiệp'], x: 8.35, y: 2.7, w: 1.9, d: 0.96, huongQuay: 90, kieuBan: 'ban-may', congLanCad: 'T4.SW02.01', moTaGocCad: 'Phòng Điều khiển DSA (T4.SW02.01) nhìn xuyên kính chì sang Phòng chụp DSA' },
        // Quầy Đ.D Trực Tim mạch 45° (4 máy, T4.SW02.02..05)
        { khopTen: ['tim mạch 1', 'quầy 1'], x: 9.4, y: 13.3, w: 1.66, d: 0.9, huongQuay: 0, kieuBan: 'quay', congLanCad: 'T4.SW02.02', moTaGocCad: 'Quầy Tim mạch 1 (mặt hành lang chính)' },
        { khopTen: ['tim mạch 2', 'quầy 2'], x: 12.6, y: 13.3, w: 1.66, d: 0.9, huongQuay: 0, kieuBan: 'quay', congLanCad: 'T4.SW02.03', moTaGocCad: 'Quầy Tim mạch 2 (sát P. Thủ thuật)' },
        { khopTen: ['tim mạch 3', 'quầy 3'], x: 9.95, y: 15.75, w: 1.64, d: 0.88, huongQuay: -135, kieuBan: 'quay', congLanCad: 'T4.SW02.04', moTaGocCad: 'Quầy Tim mạch 3 (cánh chéo 45°)' },
        { khopTen: ['tim mạch 4', 'quầy 4'], x: 12.25, y: 18.05, w: 1.64, d: 0.88, huongQuay: -135, kieuBan: 'quay', congLanCad: 'T4.SW02.05', moTaGocCad: 'Quầy Tim mạch 4 (cuối cánh chéo 45°)' },
      ],
    };
  }

  if (maKhoaPhong === 'KNT') {
    return taoKhuonQuayTrucThapChuV({
      tang: 4,
      canh: 'phai',
      trucCad: 'Trục 10–15 | C–F (Tầng 4 | Cánh Phải Khoa Nội tổng quát — Khớp 1:1 tang-4.webp)',
      soMayQuay: 6,
      khopQuay: [['nội 1'], ['nội 2'], ['nội 3'], ['nội 4'], ['nội 5'], ['nội 6']],
      prefixLan: 'T4.SW02',
      portsQuay: ['T4.SW02.15', 'T4.SW02.16', 'T4.SW02.17', 'T4.SW02.18', 'T4.SW02.19', 'T4.SW02.14'],
    });
  }

  // ================= TẦNG 5 — KHOA UNG BƯỚU (TRÁI) & KHOA NGOẠI TỔNG HỢP (PHẢI — KHỚP 1:1 tang-5.webp) =================
  if (maKhoaPhong === 'KUB') {
    return taoKhuonQuayTrucThapChuV({
      tang: 5,
      canh: 'trai',
      trucCad: 'Trục 6–10 | C–F (Tầng 5 | Cánh Trái Khoa Ung bướu — Khớp 1:1 tang-5.webp)',
      coPhongTruongKhoa: true,
      soMayQuay: 4,
      khopQuay: [['ung bướu 1'], ['ung bướu 2'], ['ung bướu 3'], ['ung bướu 4']],
      prefixLan: 'T5.SW02',
      portsQuay: ['T5.SW02.02', 'T5.SW02.03', 'T5.SW02.04', 'T5.SW02.05'],
      portTruongKhoa: 'T5.SW02.09',
    });
  }

  if (maKhoaPhong === 'KNK') {
    return taoKhuonQuayTrucThapChuV({
      tang: 5,
      canh: 'phai',
      trucCad: 'Trục 10–15 | C–F (Tầng 5 | Cánh Phải Khoa Ngoại tổng hợp — Khớp 1:1 tang-5.webp)',
      coHanhChinh2May: true,
      soMayQuay: 6,
      khopQuay: [['ngoại 1'], ['ngoại 2'], ['ngoại 3'], ['ngoại 4'], ['ngoại 5'], ['ngoại 6']],
      prefixLan: 'T5.SW02',
      portsQuay: ['T5.SW02.15', 'T5.SW02.16', 'T5.SW02.17', 'T5.SW02.18', 'T5.SW02.19', 'T5.SW02.10'],
      portsHanhChinh: ['T5.SW02.12', 'T5.SW02.14'],
    });
  }

  // ================= TẦNG 6 — LIÊN CHUYÊN KHOA (TRÁI) & KHOA NHI (PHẢI — KHỚP 1:1 tang-6.webp) =================
  if (maKhoaPhong === 'KMH') {
    return taoKhuonQuayTrucThapChuV({
      tang: 6,
      canh: 'trai',
      trucCad: 'Trục 6–10 | C–F (Tầng 6 | Cánh Trái Khoa 3CK — Mắt-TMH-RHM — Khớp 1:1 tang-6.webp)',
      soMayQuay: 4,
      khopQuay: [['3ck 1'], ['3ck 2'], ['3ck 3'], ['3ck 4']],
      prefixLan: 'T6.SW02',
      portsQuay: ['T6.SW02.02', 'T6.SW02.03', 'T6.SW02.04', 'T6.SW02.05'],
    });
  }

  if (maKhoaPhong === 'KNH') {
    return taoKhuonQuayTrucThapChuV({
      tang: 6,
      canh: 'phai',
      trucCad: 'Trục 10–15 | C–F (Tầng 6 | Cánh Phải Khoa Nhi & Phòng Sơ sinh — Khớp 1:1 tang-6.webp)',
      coPhongSoSinh: true,
      soMayQuay: 4,
      khopQuay: [['nhi 1', 'quầy 1'], ['nhi 2', 'quầy 2'], ['nhi 3', 'quầy 3'], ['nhi 4', 'quầy 4']],
      prefixLan: 'T6.SW02',
      portsQuay: ['T6.SW02.15', 'T6.SW02.16', 'T6.SW02.17', 'T6.SW02.18'],
      portSoSinh: 'T6.SW02.19',
    });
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
    return taoKhuonCanhThapChuVTang78Cad({
      tang: 7,
      canh: 'trai',
      trucCad: 'Trục 6–10 | C–F (Tầng 7 | Cánh Trái Trung tâm Thẩm mỹ DNC - La Ratio — Khớp 1:1 tang-7.webp)',
      loaiSan: 'go-lanh-dao',
      nhanPhongBac: ['P. Thẩm mỹ 1', 'P. Thẩm mỹ 2'],
      nhanPhong45: ['P. Chăm sóc da 1', 'P. Chăm sóc da 2', 'P. Điều trị VIP'],
      nhanPhongGiuaTren: 'P. Hành chính',
      nhanPhongGiuaDuoi: 'P. Tư vấn | Họp',
      noiThat45: 'sofa',
      viTriMayBuilder: (mx) => [
        { khopTen: ['thẩm mỹ 1', ' 1'], x: mx(9.3), y: 8.92, w: 1.72, d: 0.92, huongQuay: 0, kieuBan: 'quay', congLanCad: 'T7.SW02.10', moTaGocCad: 'Quầy Lễ tân Trung tâm Thẩm mỹ | Vị trí 1 (mặt hành lang)' },
        { khopTen: ['thẩm mỹ 2', ' 2'], x: mx(12.2), y: 8.92, w: 1.72, d: 0.92, huongQuay: 0, kieuBan: 'quay', congLanCad: 'T7.SW02.11', moTaGocCad: 'Quầy Lễ tân Trung tâm Thẩm mỹ | Vị trí 2 (sát P. Hành chính)' },
        { khopTen: ['thẩm mỹ 3', ' 3'], x: mx(10.8), y: 12.15, w: 1.7, d: 0.92, huongQuay: -135, kieuBan: 'quay', congLanCad: 'T7.SW02.12', moTaGocCad: 'Quầy Lễ tân Trung tâm Thẩm mỹ | Vị trí 3 (cánh chéo 45°)' },
      ],
    });
  }

  if (maKhoaPhong === 'DNTNT') {
    return taoKhuonCanhThapChuVTang78Cad({
      tang: 7,
      canh: 'phai',
      trucCad: 'Trục 10–15 | C–F (Tầng 7 | Cánh Phải Đơn vị Thận nhân tạo — Khớp 1:1 tang-7.webp)',
      loaiSan: 'vo-trung',
      nhanPhongBac: ['P. Lọc máu Bắc 1', 'P. Lọc máu Bắc 2'],
      nhanPhong45: ['P. Lọc máu 1', 'P. Lọc máu 2', 'P. Lọc máu 3'],
      nhanPhongGiuaTren: 'P. Hành chính',
      nhanPhongGiuaDuoi: 'P. Khám Bác sĩ',
      noiThat45: 'giuong-benh',
      anNhanPhongGiuaTren: true,
      anNhanPhongGiuaDuoi: true,
      viTriMayBuilder: (mx) => [
        { khopTen: ['thận 1'], x: mx(10.6), y: 8.92, w: 1.75, d: 0.92, huongQuay: 0, kieuBan: 'quay', congLanCad: 'T7.SW02.27', moTaGocCad: 'Quầy Thận nhân tạo 1 (mặt hành lang chính Tầng 7)' },
        { khopTen: ['thận 2'], x: mx(10.85), y: 12.1, w: 1.72, d: 0.92, huongQuay: 135, kieuBan: 'quay', congLanCad: 'T7.SW02.28', moTaGocCad: 'Quầy Thận nhân tạo 2 (cánh chéo 45° nhìn về Khu lọc máu)' },
        { khopTen: ['hành chính'], x: mx(17.2), y: 9.8, w: 1.85, d: 0.96, huongQuay: 90, kieuBan: 'ban-may', congLanCad: 'T7.SW02.30', moTaGocCad: 'Phòng Hành chính Thận nhân tạo (cụm giữa cạnh Quầy trực)' },
        { khopTen: ['bác sĩ'], x: mx(17.2), y: 13.8, w: 1.9, d: 0.98, huongQuay: 90, kieuBan: 'lanh-dao', congLanCad: 'T7.SW02.29', moTaGocCad: 'Phòng khám bác sĩ Thận nhân tạo (cụm giữa cạnh Quầy trực)' },
      ],
    });
  }

  // ================= TẦNG 8 — CHỦ TỊCH HĐT & BAN TRỢ LÝ / PHÒNG HỌP HĐQT (KHỚP 1:1 tang-8.webp) =================
  if (maKhoaPhong === 'CTY') {
    return {
      rw: 21.6,
      rd: 15.2,
      trucCadPhong: 'Trục 5–7 | E–D (Tầng 8 | Góc Tây-Nam sát Thang 1 & Lô gia | Phòng Chủ tịch HĐQT — Khớp 1:1 tang-8.webp)',
      huongHanhLang: 'Khớp 1:1 tang-8.webp | Phía Bắc: Hành lang chính Tầng 8 nối Thang 1 & Lô gia phía Tây sang cánh Đông | Phía Nam: Phòng Chủ tịch HĐQT 2 mặt thoáng Tây & Nam',
      loaiSan: 'go-lanh-dao',
      vachNoiBo: [
        // Lô gia & Thang bộ 1 phía Tây (X = 0.2..3.6) + Tường Hành lang chính phía Bắc (Y = 2.6)
        { x1: 3.6, y1: 0.2, x2: 3.6, y2: 15.0, cao: 2.35, loai: 'vach' },
        { x1: 3.6, y1: 2.6, x2: 6.2, y2: 2.6, cao: 2.35, loai: 'vach' },
        { x1: 8.0, y1: 2.6, x2: 21.4, y2: 2.6, cao: 2.35, loai: 'vach' },
      ],
      cuaSo: [
        { canh: 'nam', tu: 5.0, den: 11.2 },
        { canh: 'nam', tu: 13.4, den: 19.8 },
      ],
      cuaRaVao: [],
      khoangMoTuongBao: [
        { canh: 'dong', tu: 0, den: 2.6, kieu: 'mo', nhanLoi: 'Hành lang chính Tầng 8 →' },
      ],
      cuaNoiBo: [
        { x1: 6.2, y1: 2.6, x2: 8.0, y2: 2.6, huongMo: 'nam', doiCanh: true, cao: 2.1 },
      ],
      noiThat: [
        { loai: 'cau-thang-bo', cx: 1.9, cy: 5.8, w: 2.5, d: 5.4 },
        { loai: 'tu-ho-so', cx: 20.5, cy: 8.8, w: 0.85, d: 5.2 },
        { loai: 'ban-hop', cx: 8.6, cy: 10.6, w: 5.2, d: 1.9 },
        { loai: 'sofa', cx: 16.4, cy: 12.6, w: 3.4, d: 1.1 },
        { loai: 'cay-xanh', cx: 4.6, cy: 13.9, w: 0.9, d: 0.9 },
        { loai: 'cay-xanh', cx: 20.4, cy: 3.8, w: 0.9, d: 0.9 },
      ],
      nhanKhu: [],
      nhanBuongSan: [
        { nhan: 'Thang 1 | Lô gia', x: 1.9, y: 12.0, laPhongTrong: true },
        { nhan: 'Bàn họp HĐQT', x: 8.6, y: 13.7, laPhongTrong: true },
      ],
      viTriMay: [
        { x: 15.2, y: 7.4, w: 2.9, d: 1.4, huongQuay: 0, kieuBan: 'lanh-dao', congLanCad: 'T8.SW02.01', moTaGocCad: 'Trung tâm Phòng Chủ tịch HĐQT (Tầng 8 góc Tây-Nam) | Bàn gỗ lớn hướng ra cửa chính' },
      ],
    };
  }

  if (maKhoaPhong === 'BTLCC') {
    return {
      rw: 23.6,
      rd: 14.8,
      trucCadPhong: 'Trục 8–9 | F–E (Tầng 8 | Cánh Tây-Bắc sát VS & Thang máy 4–5 | Ban Trợ lý & Phòng Họp HĐQT — Khớp 1:1 tang-8.webp)',
      huongHanhLang: 'Khớp 1:1 tang-8.webp | Phòng Ban Trợ lý & Họp HĐQT nằm dọc dải Bắc (Trục 8–9), kề cụm VS Nam/Nữ & Thang máy 4–5 mở sang Sảnh thang Tầng 8 bên Đông | Phía Nam là Hành lang chính',
      loaiSan: 'go-lanh-dao',
      vachNoiBo: [
        // Vách ngăn phòng với cụm VS Nam/Nữ (16.4..19.2) & Thang máy 4–5 (19.2..23.4) bên Đông
        { x1: 16.4, y1: 0.2, x2: 16.4, y2: 12.2, cao: 2.35, loai: 'vach' },
        { x1: 19.2, y1: 0.2, x2: 19.2, y2: 12.2, cao: 2.35, loai: 'vach' },
        { x1: 16.4, y1: 6.2, x2: 19.2, y2: 6.2, cao: 2.1, loai: 'vach' },
        // Tường mặt Hành lang chính phía Nam (Y = 12.2) chừa cửa đôi vào Ban Trợ lý & cửa VS
        { x1: 0.2, y1: 12.2, x2: 7.4, y2: 12.2, cao: 2.35, loai: 'vach' },
        { x1: 9.2, y1: 12.2, x2: 17.2, y2: 12.2, cao: 2.35, loai: 'vach' },
        { x1: 18.4, y1: 12.2, x2: 23.4, y2: 12.2, cao: 2.35, loai: 'vach' },
      ],
      cuaSo: [
        { canh: 'bac', tu: 1.8, den: 7.4 },
        { canh: 'bac', tu: 9.2, den: 15.0 },
      ],
      cuaRaVao: [],
      khoangMoTuongBao: [
        { canh: 'tay', tu: 12.2, den: 14.8, kieu: 'mo', nhanLoi: '← Hành lang · P. Chủ tịch' },
        { canh: 'dong', tu: 0, den: 12.2, kieu: 'mo' },
        { canh: 'dong', tu: 12.2, den: 14.8, kieu: 'mo', nhanLoi: 'Sảnh thang Tầng 8 →' },
      ],
      cuaNoiBo: [
        { x1: 7.4, y1: 12.2, x2: 9.2, y2: 12.2, huongMo: 'bac', doiCanh: true, cao: 2.1 },
        { x1: 17.2, y1: 12.2, x2: 18.4, y2: 12.2, huongMo: 'bac', cao: 2.0 },
      ],
      noiThat: [
        { loai: 'tu-ho-so', cx: 8.2, cy: 0.9, w: 4.4, d: 0.8 },
        { loai: 'ban-hop', cx: 4.4, cy: 8.4, w: 4.6, d: 1.75 },
        { loai: 'sofa', cx: 12.8, cy: 8.4, w: 3.2, d: 1.05 },
        { loai: 'cay-xanh', cx: 1.1, cy: 1.1, w: 0.85, d: 0.85 },
        { loai: 'cay-xanh', cx: 15.3, cy: 1.1, w: 0.85, d: 0.85 },
        { loai: 'thang-may', cx: 21.3, cy: 3.4, w: 2.4, d: 2.2, goc: -90 },
        { loai: 'thang-may', cx: 21.3, cy: 8.2, w: 2.4, d: 2.2, goc: -90 },
      ],
      nhanKhu: [],
      nhanBuongSan: [
        { nhan: 'Ban Trợ lý & Cố vấn Y khoa', x: 8.2, y: 5.4, laPhongTrong: true },
        { nhan: 'Khu họp HĐQT', x: 4.4, y: 11.2, laPhongTrong: true },
        { nhan: 'VS', x: 17.8, y: 3.2, laPhongTrong: true },
        { nhan: 'TM 4–5', x: 21.3, y: 11.2, laPhongTrong: true },
        { nhan: 'Hành lang chính Tầng 8', x: 10.6, y: 13.5, laPhongTrong: true },
      ],
      viTriMay: [
        { khopTen: ['1'], x: 4.4, y: 3.2, w: 2.2, d: 1.15, huongQuay: 180, kieuBan: 'lanh-dao', congLanCad: 'T8.SW02.06', moTaGocCad: 'Ban Trợ lý & Cố vấn Y khoa | Bàn 1 sát cửa sổ Bắc' },
        { khopTen: ['2'], x: 12.2, y: 3.2, w: 2.2, d: 1.15, huongQuay: 180, kieuBan: 'lanh-dao', congLanCad: 'T8.SW02.05', moTaGocCad: 'Ban Trợ lý & Cố vấn Y khoa | Bàn 2 sát cửa sổ Bắc' },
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
        // Quầy thu ngân Căn tin dọc góc Tây-Bắc quay mặt Đông đón cửa đôi thứ nhất (khớp 1:1 T9.SW02.02 trên tang-9.webp)
        { x1: 2.75, y1: 8.6, x2: 2.75, y2: 12.2, cao: 1.12, loai: 'quay' },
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
        { x: 1.65, y: 10.4, w: 2.0, d: 1.0, huongQuay: 90, kieuBan: 'quay', congLanCad: 'T9.SW02.02', moTaGocCad: 'Quầy thu ngân góc Tây-Bắc Nhà hàng / Căn tin quay mặt Đông đón cửa đôi hành lang (T9.SW02.02)' },
      ],
    };
  }

  // ================= TẦNG 8 CÁNH PHẢI — KHOA Y HỌC CỔ TRUYỀN & PHCN (KHỚP 1:1 tang-8.webp) =================
  if (maKhoaPhong === 'KPH') {
    return taoKhuonCanhThapChuVTang78Cad({
      tang: 8,
      canh: 'phai',
      trucCad: 'Trục 10–15 | C–F (Tầng 8 | Cánh Phải Khoa YHCT & PHCN — Khớp 1:1 tang-8.webp)',
      loaiSan: 'gach-y-te',
      nhanPhongBac: ['P. Tập PHCN 1', 'P. Tập PHCN 2'],
      nhanPhong45: ['P. Khám 2 & PHCN', 'P. Châm cứu', 'P. Điều trị PHCN'],
      nhanPhongGiuaTren: 'P. Khám YHCT 1',
      nhanPhongGiuaDuoi: 'P. Giao ban | Họp',
      noiThat45: 'giuong-benh',
      anNhanPhongGiuaTren: true,
      anNhanPhong45Dau: true,
      viTriMayBuilder: (mx) => [
        { khopTen: ['yhct 1', 'quầy 1'], x: mx(10.6), y: 8.92, w: 1.75, d: 0.92, huongQuay: 0, kieuBan: 'quay', congLanCad: 'T8.SW02.27', moTaGocCad: 'Quầy YHCT 1 (mặt hành lang chính Tầng 8)' },
        { khopTen: ['yhct 2', 'quầy 2'], x: mx(10.85), y: 12.1, w: 1.72, d: 0.92, huongQuay: 135, kieuBan: 'quay', congLanCad: 'T8.SW02.28', moTaGocCad: 'Quầy YHCT 2 (cánh chéo 45° hướng Khu điều trị)' },
        { khopTen: ['khám 1'], x: mx(17.2), y: 9.8, w: 1.85, d: 0.96, huongQuay: 90, kieuBan: 'ban-may', congLanCad: 'T8.SW02.29', moTaGocCad: 'Phòng khám YHCT 1 (cụm giữa cạnh Quầy trực)' },
        { khopTen: ['khám 2'], x: mx(5.65), y: 13.45, w: 1.72, d: 0.92, huongQuay: -45, kieuBan: 'ban-may', congLanCad: 'T8.SW02.30', moTaGocCad: 'Phòng khám YHCT 2 & PHCN (phòng đầu cánh 45° đối diện Quầy trực)' },
      ],
    });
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
        { loai: 'giuong-benh', cx: 13.8, cy: 2.3, w: 2.1, d: 1.0 },
        { loai: 'tu-thuoc', cx: 15.3, cy: 8.0, w: 0.85, d: 2.6 },
      ],
      nhanKhu: [],
      nhanBuongSan: [
        { nhan: 'Quầy Đón tiếp Tiêm chủng', x: 4.5, y: 7.3 },
        { nhan: 'Phòng Khám sàng lọc', x: 12.6, y: 10.2 },
      ],
      viTriMay: [
        { khopTen: ['quầy'], x: 4.7, y: 5.1, w: 2.3, d: 1.1, huongQuay: 180, kieuBan: 'quay', congLanCad: 'TTTC.01', moTaGocCad: 'Quầy tiêm chủng | Hướng thẳng ra cửa đôi mặt tiền Nam' },
        { khopTen: ['khám', 'sàng lọc'], x: 12.2, y: 5.4, w: 2.0, d: 1.08, huongQuay: 180, kieuBan: 'ban-may', congLanCad: 'TTTC.02', moTaGocCad: 'Phòng khám sàng lọc | Bàn bác sĩ quay mặt Nam đón khách từ cửa vào' },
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

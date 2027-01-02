/**
 * Lộ trình dẫn đường chuẩn hành lang & cửa mở thực tế cho toàn bộ các tầng (Hầm B → Tầng 9).
 *
 * Nguyên tắc thiết kế:
 * - Điểm xuất phát khớp thực tế từng tầng:
 *   + Tầng 1: Ngưỡng Lối vào chính mặt kính vát 45° Đông-Nam (`[75.8, 43.4]`).
 *   + Tầng Hầm & Tầng 2–9: Sảnh 4 thang máy trung tâm (`[58.3, 15.2]`).
 * - Mọi đoạn đường bám chính tâm hành lang thực tế (0°/90° hoặc ±45° theo cánh Tháp Chữ V),
 *   đi qua đúng khe cửa mở trên bản vẽ DWG (`tuong-noi-bo-dwg.ts`), dừng gọn trên khoảng sàn
 *   trống ngay trước mặt quầy / bàn làm việc bên trong phòng đích.
 * - Tuyệt đối không cắt xuyên tường ngăn, phòng lân cận, giếng thang máy, cầu thang bộ,
 *   ô thông tầng hay đè lên bàn/quầy/ghế chờ/giường bệnh.
 */

import type { Diem2D, VungKhoaKienTruc } from './kien-truc-tang-cad';

/** Điểm xuất phát chuẩn Sảnh thang máy trung tâm (TM 4–5 / TM 6–7) */
const SANH_THANG_TRUNG_TAM: Diem2D = [58.3, 15.2];

/** Ngưỡng Lối vào chính Bệnh viện tại Sảnh chính Tầng 1 (ngay trong mặt kính vát 45° Đông-Nam) */
const LOI_VAO_CHINH_T1: Diem2D = [75.8, 43.4];

/** Bảng lộ trình chuẩn theo từng tầng -> mã vùng khoa/phân khu (hỗ trợ nhiều nhánh lối vào nếu có) */
const LO_TRINH_THEO_TANG: Readonly<
  Record<number, Readonly<Record<string, ReadonlyArray<ReadonlyArray<Diem2D>>>>>
> = {
  // === TẦNG HẦM (0) ===
  0: {
    // Ban QT Tòa nhà: đi qua đúng cửa mở phía Bắc (X = 43.4..45.8, Y = 20.2), dừng ngay trước quầy trực
    BQTTN: [[SANH_THANG_TRUNG_TAM, [58.3, 19.3], [44.6, 19.3], [44.6, 21.35]]],
  },

  // === TẦNG 1 (Xuất phát từ Lối vào chính Bệnh viện) ===
  1: {
    // Khu Sảnh chính & Quầy đón tiếp — dừng gọn trước mặt Kiosk / Quầy giao dịch
    KIOSK: [[LOI_VAO_CHINH_T1, [75.55, 41.35]]],
    KIOSKTT: [[LOI_VAO_CHINH_T1, [72.0, 41.2], [66.5, 41.2], [66.5, 39.45]]],
    QHD: [[LOI_VAO_CHINH_T1, [72.0, 41.2], [62.65, 41.2], [62.65, 38.6]]],
    QTM_T1: [[LOI_VAO_CHINH_T1, [69.0, 43.4], [56.2, 43.4], [56.2, 48.0], [55.4, 48.0]]],
    // Quầy Đăng ký & Quầy Thu: vòng gọn ngoài dãy ghế chờ Sảnh chính, dừng đúng mặt trước quầy (Y = 31.05)
    QDK: [[LOI_VAO_CHINH_T1, [78.0, 41.2], [78.0, 31.8], [71.3, 31.8], [71.3, 31.05]]],
    QTHU: [[LOI_VAO_CHINH_T1, [80.35, 38.85], [80.35, 31.05]]],
    // Quầy Phát thuốc BHYT: bám Sảnh chính -> trục giữa -> mặt trước Quầy Phát thuốc mở hướng Đông
    QPT: [[LOI_VAO_CHINH_T1, [68.0, 43.4], [56.5, 43.4], [56.5, 38.0], [50.6, 38.0]]],
    // Khu Khám 1: đi thẳng dọc hành lang Nam (Y = 47.2) qua Quầy Thẩm mỹ, Quầy BHYT, Thang 4 vào hành lang Khu Khám 1
    KKB: [[LOI_VAO_CHINH_T1, [68.0, 43.4], [56.5, 43.4], [56.5, 47.2], [10.8, 47.2], [10.8, 47.8]]],
    // Quầy thu Trực đêm: lên hành lang Khu chờ CĐHA (Y = 22.6), rẽ lối giữa 2 dãy ghế chờ tới mặt Bắc quầy
    QTHU_DEM: [
      [
        LOI_VAO_CHINH_T1,
        [68.0, 43.4],
        [58.3, 43.4],
        [58.3, 22.6],
        [35.8, 22.6],
        [35.8, 26.6],
        [37.15, 26.6],
      ],
    ],
    // Khoa CĐHA (X-Quang, CT, MRI): bám Khu chờ CĐHA, rẽ Bắc qua tâm khe cửa mở X = 37.86 (cách đều vách 37.23 & 38.49)
    CDHA: [
      [
        LOI_VAO_CHINH_T1,
        [68.0, 43.4],
        [58.3, 43.4],
        [58.3, 22.6],
        [37.86, 22.6],
        [37.86, 13.8],
      ],
    ],
    // Khoa Cấp cứu: đi thẳng hành lang Khu chờ Tây (Y = 22.6) qua Thang 1 vào sảnh mở Khoa Cấp cứu
    KCC: [
      [
        LOI_VAO_CHINH_T1,
        [68.0, 43.4],
        [58.3, 43.4],
        [58.3, 22.6],
        [8.8, 22.6],
        [8.8, 22.0],
      ],
    ],
    // Khu Siêu âm 1–2: lên trục Sảnh chính -> rẽ Đông qua sảnh mở dừng đúng mặt trước Quầy tiếp nhận Siêu âm
    CDHA_SA: [[LOI_VAO_CHINH_T1, [68.0, 43.4], [58.3, 43.4], [58.3, 23.6], [67.15, 23.6]]],
    // Phòng Siêu âm 5: lên hành lang Đông (Y = 19.35) -> rẽ Nam xuống khe cửa thực tế Y = 23.55 -> vào P. Siêu âm 5
    CDHA_SA5: [
      [
        LOI_VAO_CHINH_T1,
        [68.0, 43.4],
        [58.3, 43.4],
        [58.3, 19.35],
        [77.6, 19.35],
        [77.6, 23.55],
        [80.6, 23.55],
      ],
    ],
    // Khoa TDCN & Nội soi: lên hành lang Đông (Y = 19.35) -> rẽ Bắc qua đúng cửa mở X = 81.73 dừng ngay trước Quầy Nội soi
    KNS: [
      [
        LOI_VAO_CHINH_T1,
        [68.0, 43.4],
        [58.3, 43.4],
        [58.3, 19.35],
        [81.73, 19.35],
        [81.73, 17.92],
      ],
    ],
  },

  // === TẦNG 2 (Xuất phát từ Sảnh thang máy trung tâm) ===
  2: {
    // Dải Hành chính Bắc (lên thẳng sảnh mở Bắc Y = 10.27 cách đều trụ thang 10.80 & tường 9.74, rẽ đúng cửa từng phòng)
    PDD: [[SANH_THANG_TRUNG_TAM, [58.3, 10.27], [54.3, 10.27], [54.3, 8.95]]],
    PCSKH: [[SANH_THANG_TRUNG_TAM, [58.3, 10.27], [61.0, 10.27], [61.0, 8.95]]],
    PKHDV: [[SANH_THANG_TRUNG_TAM, [58.3, 10.27], [67.26, 10.27], [67.26, 8.95]]],
    PQLCL: [[SANH_THANG_TRUNG_TAM, [58.3, 10.27], [68.8, 10.27], [68.8, 8.95]]],
    PTTR: [[SANH_THANG_TRUNG_TAM, [58.3, 10.27], [71.75, 10.27], [71.75, 8.95]]],
    PHCQT: [[SANH_THANG_TRUNG_TAM, [58.3, 10.27], [78.65, 10.27], [78.65, 8.95]]],
    PQTTB: [[SANH_THANG_TRUNG_TAM, [58.3, 10.27], [82.0, 10.27], [82.0, 12.1]]],

    // Dọc Hành lang Khu Hành chính Đông (tâm Y = 18.80 cách đều tường 18.06 & đầu vách 19.45)
    PTCKT: [[SANH_THANG_TRUNG_TAM, [58.3, 18.8], [81.98, 18.8], [81.98, 17.65]]],
    BGDDONG: [[SANH_THANG_TRUNG_TAM, [58.3, 18.8], [90.68, 18.8], [90.68, 16.4]]],
    PHOGD: [[SANH_THANG_TRUNG_TAM, [58.3, 18.8], [94.98, 18.8], [94.98, 16.4]]],
    PTT: [
      [
        SANH_THANG_TRUNG_TAM,
        [58.3, 19.35],
        [56.35, 19.35],
        [56.35, 26.45],
        [59.85, 26.45],
        [59.85, 26.0],
      ],
    ],
    PCNTT: [[SANH_THANG_TRUNG_TAM, [58.3, 18.8], [66.0, 18.8], [66.0, 24.95], [65.05, 24.95]]],
    PKHTH: [[SANH_THANG_TRUNG_TAM, [58.3, 18.8], [73.0, 18.8], [73.0, 22.15]]],
    PHONGHOP_T2: [[SANH_THANG_TRUNG_TAM, [58.3, 18.8], [74.6, 18.8], [74.6, 24.15]]],
    PBGD: [[SANH_THANG_TRUNG_TAM, [58.3, 18.8], [87.08, 18.8], [87.08, 22.15]]],
    // Khu Khám Bệnh VIP: giữ đúng 2 lối tiếp cận thực tế, hội tụ tại khoảng mở sảnh VIP giữa quầy đón tiếp và khu ghế chờ
    KHUVIP: [
      [
        SANH_THANG_TRUNG_TAM,
        [58.3, 19.35],
        [56.35, 19.35],
        [56.35, 36.52],
        [59.5, 36.52],
        [59.5, 37.35],
        [66.2, 37.35],
        [66.2, 35.0],
      ],
      [
        SANH_THANG_TRUNG_TAM,
        [58.3, 18.8],
        [66.0, 18.8],
        [66.0, 33.4],
        [66.2, 33.4],
        [66.2, 35.0],
      ],
    ],

    // Trục dọc Trung tâm Nam (X = 56.35): Nha khoa, Tư vấn CSKH, Loa gọi K2, Khu Khám 2 & Quầy thu Tầng 2
    KRH: [[SANH_THANG_TRUNG_TAM, [58.3, 19.35], [56.35, 19.35], [56.35, 29.3], [44.65, 29.3], [44.65, 26.8]]],
    PCSKH_TV: [
      [
        SANH_THANG_TRUNG_TAM,
        [58.3, 19.35],
        [56.35, 19.35],
        [56.35, 29.3],
        [52.45, 29.3],
        [52.45, 31.65],
      ],
    ],
    PDD_LOA: [[SANH_THANG_TRUNG_TAM, [58.3, 19.35], [56.35, 19.35], [56.35, 36.15], [54.6, 36.15]]],
    KK2: [
      [
        SANH_THANG_TRUNG_TAM,
        [58.3, 19.35],
        [56.35, 19.35],
        [56.35, 46.3],
        [46.5, 46.3],
        [46.5, 43.8],
        [48.2, 43.8],
      ],
    ],
    QTHU_T2: [[SANH_THANG_TRUNG_TAM, [58.3, 19.35], [56.35, 19.35], [56.35, 46.3], [37.8, 46.3], [37.8, 45.0]]],

    // Nhánh Tây Tầng 2: Khoa Xét nghiệm (qua sảnh mở X = 15.55) & Khu Khám 3
    KXN: [[SANH_THANG_TRUNG_TAM, [58.3, 19.35], [15.55, 19.35], [15.55, 15.6]]],
    KK3: [[SANH_THANG_TRUNG_TAM, [58.3, 19.35], [18.6, 19.35], [18.6, 39.8], [11.6, 39.8]]],
  },

  // === TẦNG 3 (Xuất phát từ Sảnh thang máy trung tâm) ===
  3: {
    // Khoa Dược: đi thẳng phía Bắc sảnh thang lên hành lang Bắc (Y = 10.65) -> rẽ Tây -> vào đúng cửa Kho lẻ (X = 47.33)
    KDU: [[SANH_THANG_TRUNG_TAM, [58.3, 10.65], [47.33, 10.65], [47.33, 8.95]]],
    // Khoa Phẫu thuật - GMHS: đi thẳng một trục dọc Hành lang sạch -> Hành lang vô trùng (Y = 19.4) vào cửa khu Phòng mổ
    KGM: [[SANH_THANG_TRUNG_TAM, [58.3, 19.4], [11.3, 19.4], [11.3, 22.15]]],
    // Khoa KSNK: dọc Hành lang sạch Tây -> xuống trục dọc X = 18.8 bên cạnh Thông tầng -> qua cửa Y = 45.61 vào khu Đóng gói
    KKS: [
      [
        SANH_THANG_TRUNG_TAM,
        [58.3, 19.4],
        [18.8, 19.4],
        [18.8, 44.5],
        [17.78, 44.5],
        [17.78, 46.65],
        [15.6, 46.65],
      ],
    ],
    // Khoa Sản phụ khoa: dọc Hành lang Đông (Y = 19.4) -> vào cửa mở X = 76.88 -> rẽ chéo 45° dừng trước Quầy trực Sản
    KSN: [[SANH_THANG_TRUNG_TAM, [58.3, 19.4], [76.88, 19.4], [76.88, 21.3], [75.3, 22.88]]],
  },

  // === TẦNG 4 (Khối Tháp Chữ V + DSA — dừng gọn trước Quầy điều dưỡng trực 2 cánh) ===
  4: {
    KTM: [[SANH_THANG_TRUNG_TAM, [58.3, 19.35], [42.6, 19.35], [42.6, 21.95]]],
    KNT: [[SANH_THANG_TRUNG_TAM, [58.3, 19.35], [73.5, 19.35], [73.5, 21.95]]],
  },

  // === TẦNG 5 (Khối Tháp Chữ V đối xứng) ===
  5: {
    KUB: [[SANH_THANG_TRUNG_TAM, [58.3, 19.35], [42.6, 19.35], [42.6, 21.95]]],
    KNK: [[SANH_THANG_TRUNG_TAM, [58.3, 19.35], [73.5, 19.35], [73.5, 21.95]]],
  },

  // === TẦNG 6 (Khối Tháp Chữ V đối xứng) ===
  6: {
    KMH: [[SANH_THANG_TRUNG_TAM, [58.3, 19.35], [42.6, 19.35], [42.6, 21.95]]],
    KNH: [[SANH_THANG_TRUNG_TAM, [58.3, 19.35], [73.5, 19.35], [73.5, 21.95]]],
  },

  // === TẦNG 7 (Khối Tháp Chữ V đối xứng) ===
  7: {
    QTM: [[SANH_THANG_TRUNG_TAM, [58.3, 19.35], [42.6, 19.35], [42.6, 21.95]]],
    DNTNT: [[SANH_THANG_TRUNG_TAM, [58.3, 19.35], [73.5, 19.35], [73.5, 21.95]]],
  },

  // === TẦNG 8 (Khối Tháp Chữ V — Ban Trợ lý, Chủ tịch HĐQT, YHCT & PHCN) ===
  8: {
    BTLCC: [[SANH_THANG_TRUNG_TAM, [58.3, 19.35], [46.23, 19.35], [46.23, 17.05]]],
    CTY: [[SANH_THANG_TRUNG_TAM, [58.3, 19.35], [26.3, 19.35], [26.3, 24.0]]],
    KPH: [[SANH_THANG_TRUNG_TAM, [58.3, 19.35], [73.5, 19.35], [73.5, 21.75]]],
  },

  // === TẦNG 9 (Hội trường & Nhà hàng / Tổ Dinh dưỡng) ===
  9: {
    // Vào đúng cửa đôi Nhà hàng / Căn tin (X = 68.58..70.28, Y = 20.68) -> đi dọc lối mở vào giữa khu bàn ăn
    TDD: [
      [
        SANH_THANG_TRUNG_TAM,
        [58.3, 19.35],
        [69.43, 19.35],
        [69.43, 21.55],
        [76.1, 21.55],
        [76.1, 24.0],
      ],
    ],
  },
};

/**
 * Trả về danh sách các tuyến đường chỉ dẫn (tọa độ thế giới mét) từ điểm xuất phát thực tế của tầng
 * tới cửa/vị trí đón tiếp của khoa mục tiêu, bám hoàn toàn hành lang thực tế và không cắt ngang tường.
 */
export function layLoTrinhChiDuongTang(
  thuTuTang: number,
  maTarget: string,
  vungTarget: VungKhoaKienTruc,
): Diem2D[][] {
  const routes = LO_TRINH_THEO_TANG[thuTuTang]?.[maTarget];
  if (routes && routes.length > 0) {
    return routes.map((r) => r.map(([x, y]) => [x, y] as Diem2D));
  }
  // Dự phòng an toàn cho đơn vị mới thêm sau này: đi theo trục hành lang ngang chuẩn của tầng
  const corridorY = thuTuTang === 1 ? 22.6 : thuTuTang === 0 ? 19.3 : 19.35;
  const start = thuTuTang === 1 ? LOI_VAO_CHINH_T1 : SANH_THANG_TRUNG_TAM;
  return [
    [
      start,
      [58.3, corridorY],
      [vungTarget.tamNhan[0], corridorY],
      [vungTarget.tamNhan[0], vungTarget.tamNhan[1]],
    ],
  ];
}

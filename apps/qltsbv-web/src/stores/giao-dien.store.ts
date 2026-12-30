'use client';

import { create } from 'zustand';

export type MatDoBang = 'chat' | 'vua' | 'thoang';

export type ManCauHinhHeThong =
  | 'goc'
  | 'bao-mat'
  | 'canh-bao'
  | 'dich-vu-cntt'
  | 'dich-vu-cntt-lich'
  | 'dich-vu-cntt-mau'
  | 'dich-vu-cntt-smtp'
  | 'giam-sat'
  | 'khac';

export type ManCaiDatSidebar =
  | 'goc'
  | 'thong-tin'
  | 'chinh-sua'
  | 'quyen'
  | 'bao-mat'
  | 'email'
  | 'mat-khau'
  | 'mfa'
  | 'phien'
  | 'giao-dien';

/**
 * 3 mức hiệu ứng giao diện của hệ thống (chỉ tác động đến chuyển động & nhịp tương tác,
 * không thay đổi màu nền, kính mờ, viền hay bóng đổ):
 * - 0 (Tối giản): Tắt chuyển động và sóng bấm để phản hồi tức thì 0ms
 * - 1 (Cân bằng): Giữ chuyển động mượt gọn gàng (nhanh hơn ~22%, lược bớt độ nảy lò xo)
 * - 2 (Đầy đủ): Bật đầy đủ chuyển động mượt và hiệu ứng tương tác
 */
export type MucHieuUngGiaoDien = 0 | 1 | 2;

/**
 * 2 bộ biểu tượng toàn hệ thống:
 * - 'kinh-mo': Bộ MyDNC đặt trong khung kính mờ bo góc dịu kiểu macOS
 * - 'toi-gian': Bộ MyDNC nét hai màu đặt trực tiếp trên nền trong suốt (không khung)
 */
export type BoBieuTuongGiaoDien = 'kinh-mo' | 'toi-gian';

/**
 * 2 chế độ chất liệu nền / kính mờ cho toàn bộ hộp thoại và ngăn trượt:
 * - 'mac-dinh': Nền hộp thoại chuẩn hệ thống
 * - 'kinh-trong': Lớp kính trắng trung tính có độ sâu và bóng nổi (.qlht-glass)
 */
export type KieuKinhHopThoai = 'mac-dinh' | 'kinh-trong';

export const STORAGE_KEY_MUC_HIEU_UNG = 'qltsbv-ui-level-v1';
export const STORAGE_KEY_BANG_TRUOT_PHAI = 'qltsbv-right-sheet-v1';
export const STORAGE_KEY_BO_BIEU_TUONG = 'qltsbv-icon-pack-v1';
export const STORAGE_KEY_KINH_NOI_HOP_THOAI = 'qltsbv-popup-glass-v1';

export const THU_TU_KIEU_KINH_HOP_THOAI: readonly KieuKinhHopThoai[] = [
  'mac-dinh',
  'kinh-trong',
];

export const NHAN_KIEU_KINH_HOP_THOAI: Record<
  KieuKinhHopThoai,
  { ten: string; tenNgan: string; moTa: string }
> = {
  'mac-dinh': {
    ten: 'Mặc định',
    tenNgan: 'Mặc định',
    moTa: 'Nền hộp thoại chuẩn hệ thống',
  },
  'kinh-trong': {
    ten: 'Kính trắng',
    tenNgan: 'Kính trắng',
    moTa: 'Kính trắng trong có độ sâu và bóng nổi',
  },
};

export const NHAN_BO_BIEU_TUONG: Record<
  BoBieuTuongGiaoDien,
  { ten: string; moTa: string }
> = {
  'kinh-mo': {
    ten: 'Kính mờ',
    moTa: 'Biểu tượng đặt trong ô kính bo góc dịu nhẹ kiểu macOS',
  },
  'toi-gian': {
    ten: 'Nét hai màu',
    moTa: 'Biểu tượng nét sắc gọn trên nền trong suốt, không khung bao',
  },
};

export const NHAN_MUC_HIEU_UNG: Record<
  MucHieuUngGiaoDien,
  { ten: string; moTa: string }
> = {
  0: { ten: 'Tối giản', moTa: 'Tắt chuyển động để chuyển cảnh tức thì' },
  1: { ten: 'Cân bằng', moTa: 'Giữ chuyển động mượt gọn, giảm bớt độ nảy' },
  2: { ten: 'Đầy đủ', moTa: 'Bật đầy đủ chuyển động và hiệu ứng tương tác' },
};

function apDungMucHieuUngLenDom(muc: MucHieuUngGiaoDien) {
  if (typeof document === 'undefined') return;
  document.documentElement.dataset.uiLevel = String(muc);
}

function apDungCheDoBangPhaiLenDom(bat: boolean) {
  if (typeof document === 'undefined') return;
  document.documentElement.dataset.uiPanelMode = bat ? 'right' : 'center';
}

function apDungBoBieuTuongLenDom(bo: BoBieuTuongGiaoDien) {
  if (typeof document === 'undefined') return;
  document.documentElement.dataset.uiIconPack = bo;
}

export function chuyenKieuKinhSangDataset(kieu: KieuKinhHopThoai): 'default' | 'qlht' {
  return kieu === 'kinh-trong' ? 'qlht' : 'default';
}

function chuanHoaKieuKinhHopThoai(raw: string | null): KieuKinhHopThoai {
  if (raw === '1' || raw === 'kinh-trong' || raw === 'qlht') return 'kinh-trong';
  return 'mac-dinh';
}

function apDungKinhNoiHopThoaiLenDom(kieu: KieuKinhHopThoai) {
  if (typeof document === 'undefined') return;
  document.documentElement.dataset.uiPopupGlass = chuyenKieuKinhSangDataset(kieu);
}

function ghiKinhNoiHopThoai(kieu: KieuKinhHopThoai) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      STORAGE_KEY_KINH_NOI_HOP_THOAI,
      kieu === 'kinh-trong' ? '1' : '0',
    );
  } catch {
    // Bo qua neu trinh duyet chan localStorage
  }
}

function ghiBoBieuTuong(bo: BoBieuTuongGiaoDien) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY_BO_BIEU_TUONG, bo);
  } catch {
    // Bo qua neu trinh duyet chan localStorage
  }
}

function ghiCheDoBangPhai(bat: boolean) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY_BANG_TRUOT_PHAI, bat ? '1' : '0');
  } catch {
    // Bo qua neu trinh duyet chan localStorage
  }
}

function docMucHieuUngMacDinhTheoHeThong(): MucHieuUngGiaoDien {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return 2;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return 0;
  return 2;
}

function ghiMucHieuUng(muc: MucHieuUngGiaoDien) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY_MUC_HIEU_UNG, String(muc));
  } catch {
    // Bo qua neu trinh duyet chan localStorage
  }
}

export interface BoLocDaLuu {
  id: string;
  ten: string;
  khoaPhongId: string;
  tangLoc?: string;
  trangThai: string;
  nhomCpu: string;
  ramMinGb?: string;
  heDieuHanh?: string;
  sapHetBaoHanh: boolean;
  canNangCap: boolean;
  chuaKiemKe?: boolean;
}

export interface BoCucBangNocoDaLuu {
  pinning?: { left?: string[]; right?: string[] };
  sizing?: Record<string, number>;
  visibility?: Record<string, boolean>;
}

export const STORAGE_PREFIX_NOCO_LAYOUT = 'qltsbv-noco-layout:';

const STORAGE_KEY_BO_LOC = 'qltsbv-bo-loc-da-luu-v1';

const BO_LOC_MAC_DINH: BoLocDaLuu[] = [];

function ghiBoLocTuyChinh(danhSach: BoLocDaLuu[]) {
  if (typeof window === 'undefined') return;
  try {
    const tuyChinh = danhSach.filter((b) => b.id.startsWith('custom-'));
    window.localStorage.setItem(STORAGE_KEY_BO_LOC, JSON.stringify(tuyChinh));
  } catch {
    // Bo qua neu trinh duyet chan localStorage
  }
}

interface GiaoDienState {
  sidebarThuGon: boolean;
  matDoBang: MatDoBang;
  mucHieuUng: MucHieuUngGiaoDien;
  daNapMucHieuUng: boolean;
  /** Chế độ thử nghiệm: mở các hộp thoại Thêm/Sửa/Xóa/Xem chi tiết dạng bảng trượt từ mép phải */
  bangTruotPhai: boolean;
  daNapBangTruotPhai: boolean;
  boBieuTuong: BoBieuTuongGiaoDien;
  daNapBoBieuTuong: boolean;
  /** Kiểu chất liệu kính mờ cho toàn bộ popup/hộp thoại và ngăn trượt */
  kieuKinhHopThoai: KieuKinhHopThoai;
  /** Cờ tương thích: true khi đang bật lớp kính trắng nổi (.qlht-glass) */
  kinhNoiHopThoai: boolean;
  daNapKinhNoiHopThoai: boolean;
  boLocDaLuu: BoLocDaLuu[];
  daNapBoLoc: boolean;
  boCucBangNoco: Record<string, BoCucBangNocoDaLuu>;
  daNapBoCucBangNoco: boolean;
  cauHinhHeThongMo: boolean;
  cauHinhHeThongMan: ManCauHinhHeThong;
  cauHinhHeThongHuong: 'none' | 'forward' | 'back';
  yeuCauMoCaiDatTrai: { seq: number; man: ManCaiDatSidebar } | null;
  xuatBaoCaoMo: boolean;
  xuatBaoCaoKhoaIds?: string[];
  toggleSidebar: () => void;
  setMatDoBang: (m: MatDoBang) => void;
  setMucHieuUng: (muc: MucHieuUngGiaoDien) => void;
  xoayVongMucHieuUng: () => void;
  napMucHieuUngTuBoNho: () => void;
  setBangTruotPhai: (bat: boolean) => void;
  toggleBangTruotPhai: () => void;
  napBangTruotPhaiTuBoNho: () => void;
  setBoBieuTuong: (bo: BoBieuTuongGiaoDien) => void;
  napBoBieuTuongTuBoNho: () => void;
  setKieuKinhHopThoai: (kieu: KieuKinhHopThoai) => void;
  xoayVongKieuKinhHopThoai: () => void;
  setKinhNoiHopThoai: (bat: boolean) => void;
  toggleKinhNoiHopThoai: () => void;
  napKinhNoiHopThoaiTuBoNho: () => void;
  /** Đồng bộ lại toàn bộ tùy chọn giao diện (hiệu ứng, khung trượt phải, bộ biểu tượng, kính mờ) từ localStorage khi có thay đổi từ tab khác */
  dongBoTuyChonGiaoDienTuBoNho: () => void;
  napBoLocTuBoNho: () => void;
  luuBoLoc: (item: BoLocDaLuu) => void;
  xoaBoLoc: (id: string) => void;
  napBoCucBangNocoTuBoNho: () => void;
  luuBoCucBangNoco: (khoa: string, boCuc: BoCucBangNocoDaLuu) => void;
  xoaBoCucBangNoco: (khoa: string) => void;
  moCauHinhHeThong: (man?: ManCauHinhHeThong) => void;
  chuyenManCauHinhHeThong: (man: ManCauHinhHeThong) => void;
  quayLaiCauHinhHeThong: () => void;
  dongCauHinhHeThong: () => void;
  moCaiDatTaiKhoan: (man?: ManCaiDatSidebar) => void;
  moXuatBaoCao: (opts?: { khoaMacDinhIds?: string[] }) => void;
  dongXuatBaoCao: () => void;
}

export const useGiaoDienStore = create<GiaoDienState>((set, get) => ({
  sidebarThuGon: false,
  matDoBang: 'chat',
  mucHieuUng: 2,
  daNapMucHieuUng: false,
  bangTruotPhai: false,
  daNapBangTruotPhai: false,
  boBieuTuong: 'kinh-mo',
  daNapBoBieuTuong: false,
  kieuKinhHopThoai: 'mac-dinh',
  kinhNoiHopThoai: false,
  daNapKinhNoiHopThoai: false,
  boLocDaLuu: BO_LOC_MAC_DINH,
  daNapBoLoc: false,
  boCucBangNoco: {},
  daNapBoCucBangNoco: false,
  cauHinhHeThongMo: false,
  cauHinhHeThongMan: 'goc',
  cauHinhHeThongHuong: 'none',
  yeuCauMoCaiDatTrai: null,
  xuatBaoCaoMo: false,
  xuatBaoCaoKhoaIds: undefined,
  toggleSidebar: () => set((s) => ({ sidebarThuGon: !s.sidebarThuGon })),
  setMatDoBang: (matDoBang) => set({ matDoBang }),
  setMucHieuUng: (muc) => {
    apDungMucHieuUngLenDom(muc);
    ghiMucHieuUng(muc);
    set({ mucHieuUng: muc, daNapMucHieuUng: true });
  },
  xoayVongMucHieuUng: () => {
    const tiepTheo = ((get().mucHieuUng + 1) % 3) as MucHieuUngGiaoDien;
    apDungMucHieuUngLenDom(tiepTheo);
    ghiMucHieuUng(tiepTheo);
    set({ mucHieuUng: tiepTheo, daNapMucHieuUng: true });
  },
  napMucHieuUngTuBoNho: () => {
    if (get().daNapMucHieuUng || typeof window === 'undefined') return;
    let mucKhoiTao: MucHieuUngGiaoDien | null = null;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY_MUC_HIEU_UNG);
      if (raw === '0' || raw === '1' || raw === '2') {
        mucKhoiTao = Number(raw) as MucHieuUngGiaoDien;
      }
    } catch {
      // Bo qua neu trinh duyet chan localStorage
    }
    const muc = mucKhoiTao ?? docMucHieuUngMacDinhTheoHeThong();
    apDungMucHieuUngLenDom(muc);
    set({ mucHieuUng: muc, daNapMucHieuUng: true });
  },
  setBangTruotPhai: (bat) => {
    apDungCheDoBangPhaiLenDom(bat);
    ghiCheDoBangPhai(bat);
    set({ bangTruotPhai: bat, daNapBangTruotPhai: true });
  },
  toggleBangTruotPhai: () => {
    const tiepTheo = !get().bangTruotPhai;
    apDungCheDoBangPhaiLenDom(tiepTheo);
    ghiCheDoBangPhai(tiepTheo);
    set({ bangTruotPhai: tiepTheo, daNapBangTruotPhai: true });
  },
  napBangTruotPhaiTuBoNho: () => {
    if (get().daNapBangTruotPhai || typeof window === 'undefined') return;
    let bat = false;
    try {
      bat = window.localStorage.getItem(STORAGE_KEY_BANG_TRUOT_PHAI) === '1';
    } catch {
      // Bo qua neu trinh duyet chan localStorage
    }
    apDungCheDoBangPhaiLenDom(bat);
    set({ bangTruotPhai: bat, daNapBangTruotPhai: true });
  },
  setBoBieuTuong: (bo) => {
    apDungBoBieuTuongLenDom(bo);
    ghiBoBieuTuong(bo);
    set({ boBieuTuong: bo, daNapBoBieuTuong: true });
  },
  napBoBieuTuongTuBoNho: () => {
    if (get().daNapBoBieuTuong || typeof window === 'undefined') return;
    let bo: BoBieuTuongGiaoDien = 'kinh-mo';
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY_BO_BIEU_TUONG);
      if (raw === 'toi-gian' || raw === 'kinh-mo') {
        bo = raw;
      } else if (raw !== null) {
        ghiBoBieuTuong(bo);
      }
    } catch {
      // Bo qua neu trinh duyet chan localStorage
    }
    apDungBoBieuTuongLenDom(bo);
    set({ boBieuTuong: bo, daNapBoBieuTuong: true });
  },
  setKieuKinhHopThoai: (kieu) => {
    apDungKinhNoiHopThoaiLenDom(kieu);
    ghiKinhNoiHopThoai(kieu);
    set({
      kieuKinhHopThoai: kieu,
      kinhNoiHopThoai: kieu !== 'mac-dinh',
      daNapKinhNoiHopThoai: true,
    });
  },
  xoayVongKieuKinhHopThoai: () => {
    const idx = THU_TU_KIEU_KINH_HOP_THOAI.indexOf(get().kieuKinhHopThoai);
    const tiepTheo = THU_TU_KIEU_KINH_HOP_THOAI[(idx + 1) % THU_TU_KIEU_KINH_HOP_THOAI.length];
    apDungKinhNoiHopThoaiLenDom(tiepTheo);
    ghiKinhNoiHopThoai(tiepTheo);
    set({
      kieuKinhHopThoai: tiepTheo,
      kinhNoiHopThoai: tiepTheo !== 'mac-dinh',
      daNapKinhNoiHopThoai: true,
    });
  },
  setKinhNoiHopThoai: (bat) => {
    const kieu: KieuKinhHopThoai = bat ? 'kinh-trong' : 'mac-dinh';
    apDungKinhNoiHopThoaiLenDom(kieu);
    ghiKinhNoiHopThoai(kieu);
    set({
      kieuKinhHopThoai: kieu,
      kinhNoiHopThoai: bat,
      daNapKinhNoiHopThoai: true,
    });
  },
  toggleKinhNoiHopThoai: () => {
    get().xoayVongKieuKinhHopThoai();
  },
  napKinhNoiHopThoaiTuBoNho: () => {
    if (get().daNapKinhNoiHopThoai || typeof window === 'undefined') return;
    let kieu: KieuKinhHopThoai = 'mac-dinh';
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY_KINH_NOI_HOP_THOAI);
      kieu = chuanHoaKieuKinhHopThoai(raw);
      if (raw !== null && raw !== '0' && raw !== '1' && raw !== 'mac-dinh' && raw !== 'kinh-trong' && raw !== 'qlht') {
        ghiKinhNoiHopThoai(kieu);
      }
    } catch {
      // Bo qua neu trinh duyet chan localStorage
    }
    apDungKinhNoiHopThoaiLenDom(kieu);
    set({
      kieuKinhHopThoai: kieu,
      kinhNoiHopThoai: kieu !== 'mac-dinh',
      daNapKinhNoiHopThoai: true,
    });
  },
  dongBoTuyChonGiaoDienTuBoNho: () => {
    if (typeof window === 'undefined') return;
    let muc: MucHieuUngGiaoDien = docMucHieuUngMacDinhTheoHeThong();
    let batPhai = false;
    let bo: BoBieuTuongGiaoDien = 'kinh-mo';
    let kieu: KieuKinhHopThoai = 'mac-dinh';
    try {
      const rawMuc = window.localStorage.getItem(STORAGE_KEY_MUC_HIEU_UNG);
      if (rawMuc === '0' || rawMuc === '1' || rawMuc === '2') {
        muc = Number(rawMuc) as MucHieuUngGiaoDien;
      }
      batPhai = window.localStorage.getItem(STORAGE_KEY_BANG_TRUOT_PHAI) === '1';
      const rawBo = window.localStorage.getItem(STORAGE_KEY_BO_BIEU_TUONG);
      if (rawBo === 'toi-gian' || rawBo === 'kinh-mo') {
        bo = rawBo;
      }
      const rawKinh = window.localStorage.getItem(STORAGE_KEY_KINH_NOI_HOP_THOAI);
      kieu = chuanHoaKieuKinhHopThoai(rawKinh);
      if (rawKinh !== null && rawKinh !== '0' && rawKinh !== '1' && rawKinh !== 'mac-dinh' && rawKinh !== 'kinh-trong' && rawKinh !== 'qlht') {
        ghiKinhNoiHopThoai(kieu);
      }
    } catch {
      // Bo qua neu trinh duyet chan localStorage
    }
    apDungMucHieuUngLenDom(muc);
    apDungCheDoBangPhaiLenDom(batPhai);
    apDungBoBieuTuongLenDom(bo);
    apDungKinhNoiHopThoaiLenDom(kieu);

    const state = get();
    const kinhNoi = kieu !== 'mac-dinh';
    if (
      state.mucHieuUng !== muc ||
      !state.daNapMucHieuUng ||
      state.bangTruotPhai !== batPhai ||
      !state.daNapBangTruotPhai ||
      state.boBieuTuong !== bo ||
      !state.daNapBoBieuTuong ||
      state.kieuKinhHopThoai !== kieu ||
      state.kinhNoiHopThoai !== kinhNoi ||
      !state.daNapKinhNoiHopThoai
    ) {
      set({
        mucHieuUng: muc,
        daNapMucHieuUng: true,
        bangTruotPhai: batPhai,
        daNapBangTruotPhai: true,
        boBieuTuong: bo,
        daNapBoBieuTuong: true,
        kieuKinhHopThoai: kieu,
        kinhNoiHopThoai: kinhNoi,
        daNapKinhNoiHopThoai: true,
      });
    }
  },
  napBoLocTuBoNho: () => {
    if (get().daNapBoLoc || typeof window === 'undefined') return;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY_BO_LOC);
      if (!raw) {
        set({ daNapBoLoc: true });
        return;
      }
      const parsed = JSON.parse(raw) as unknown;
      if (Array.isArray(parsed)) {
        const hopLe = parsed.filter(
          (x): x is BoLocDaLuu =>
            Boolean(x) &&
            typeof x === 'object' &&
            typeof (x as BoLocDaLuu).id === 'string' &&
            typeof (x as BoLocDaLuu).ten === 'string',
        );
        set({ boLocDaLuu: [...BO_LOC_MAC_DINH, ...hopLe], daNapBoLoc: true });
        return;
      }
    } catch {
      // Bo qua du lieu cu bi hong
    }
    set({ daNapBoLoc: true });
  },
  luuBoLoc: (item) =>
    set((s) => {
      const next = [...s.boLocDaLuu, item];
      ghiBoLocTuyChinh(next);
      return { boLocDaLuu: next };
    }),
  xoaBoLoc: (id) =>
    set((s) => {
      const next = s.boLocDaLuu.filter((b) => b.id !== id);
      ghiBoLocTuyChinh(next);
      return { boLocDaLuu: next };
    }),
  napBoCucBangNocoTuBoNho: () => {
    if (get().daNapBoCucBangNoco || typeof window === 'undefined') return;
    const ketQua: Record<string, BoCucBangNocoDaLuu> = {};
    try {
      for (let i = 0; i < window.localStorage.length; i++) {
        const fullKey = window.localStorage.key(i);
        if (!fullKey || !fullKey.startsWith(STORAGE_PREFIX_NOCO_LAYOUT)) continue;
        const shortKey = fullKey.slice(STORAGE_PREFIX_NOCO_LAYOUT.length);
        if (!shortKey) continue;
        const raw = window.localStorage.getItem(fullKey);
        if (!raw) continue;
        const parsed = JSON.parse(raw) as { v?: number } & BoCucBangNocoDaLuu;
        if (parsed && typeof parsed === 'object' && parsed.v === 1) {
          ketQua[shortKey] = {
            pinning: parsed.pinning,
            sizing: parsed.sizing,
            visibility: parsed.visibility,
          };
        }
      }
    } catch {
      // Bo qua neu localStorage bi chan hoac du lieu hong
    }
    set({ boCucBangNoco: ketQua, daNapBoCucBangNoco: true });
  },
  luuBoCucBangNoco: (khoa, boCuc) =>
    set((s) => {
      if (typeof window !== 'undefined') {
        try {
          window.localStorage.setItem(
            `${STORAGE_PREFIX_NOCO_LAYOUT}${khoa}`,
            JSON.stringify({ v: 1, ...boCuc }),
          );
        } catch {
          // Bo qua
        }
      }
      return {
        boCucBangNoco: {
          ...s.boCucBangNoco,
          [khoa]: boCuc,
        },
        daNapBoCucBangNoco: true,
      };
    }),
  xoaBoCucBangNoco: (khoa) =>
    set((s) => {
      if (typeof window !== 'undefined') {
        try {
          window.localStorage.removeItem(`${STORAGE_PREFIX_NOCO_LAYOUT}${khoa}`);
        } catch {
          // Bo qua
        }
      }
      const next = { ...s.boCucBangNoco };
      delete next[khoa];
      return { boCucBangNoco: next };
    }),
  moCauHinhHeThong: (man = 'goc') =>
    set((s) => ({
      cauHinhHeThongMo: true,
      cauHinhHeThongMan: man,
      cauHinhHeThongHuong: s.cauHinhHeThongMo && s.cauHinhHeThongMan !== man ? 'forward' : 'none',
    })),
  chuyenManCauHinhHeThong: (man) =>
    set({
      cauHinhHeThongMan: man,
      cauHinhHeThongHuong: 'forward',
    }),
  quayLaiCauHinhHeThong: () => {
    const hienTai = get().cauHinhHeThongMan;
    if (
      hienTai === 'dich-vu-cntt-lich' ||
      hienTai === 'dich-vu-cntt-mau' ||
      hienTai === 'dich-vu-cntt-smtp'
    ) {
      set({ cauHinhHeThongMan: 'dich-vu-cntt', cauHinhHeThongHuong: 'back' });
      return;
    }
    if (hienTai !== 'goc') {
      set({ cauHinhHeThongMan: 'goc', cauHinhHeThongHuong: 'back' });
      return;
    }
    set({ cauHinhHeThongMo: false });
  },
  dongCauHinhHeThong: () => set({ cauHinhHeThongMo: false }),
  moCaiDatTaiKhoan: (man = 'goc') =>
    set((s) => ({
      yeuCauMoCaiDatTrai: {
        seq: (s.yeuCauMoCaiDatTrai?.seq ?? 0) + 1,
        man,
      },
    })),
  moXuatBaoCao: (opts) =>
    set({
      xuatBaoCaoMo: true,
      xuatBaoCaoKhoaIds: opts?.khoaMacDinhIds,
    }),
  dongXuatBaoCao: () =>
    set({
      xuatBaoCaoMo: false,
    }),
}));

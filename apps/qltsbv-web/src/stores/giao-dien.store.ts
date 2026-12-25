'use client';

import { create } from 'zustand';

export type MatDoBang = 'chat' | 'vua' | 'thoang';

export type ManCauHinhHeThong =
  | 'goc'
  | 'bao-mat'
  | 'canh-bao'
  | 'dich-vu-cntt'
  | 'giam-sat'
  | 'khac';

/**
 * 3 mức hiệu ứng giao diện của hệ thống (UI Features):
 * - 0 (Tối giản): Tắt kính mờ, sóng bấm, shader và thu phóng (tối đa hiệu năng)
 * - 1 (Cân bằng): Giữ chuyển động & sóng bấm, tắt kính mờ nặng và shader WebGL
 * - 2 (Đầy đủ): Bật trọn bộ kính mờ, viền sáng nội kính 3 lớp, chuyển động và shader
 */
export type MucHieuUngGiaoDien = 0 | 1 | 2;

/**
 * 2 bộ biểu tượng nhân sự & hộp thoại xác nhận:
 * - 'kinh-mo': Bộ MyDNC-Icon đặt trong khung kính mờ bo góc 16px (64×64, icon 30px)
 * - 'toi-gian': Bộ MyDNC nét hai màu đặt trực tiếp trên nền trong suốt (48px, không khung)
 */
export type BoBieuTuongGiaoDien = 'kinh-mo' | 'toi-gian';

export const STORAGE_KEY_MUC_HIEU_UNG = 'qltsbv-ui-level-v1';
export const STORAGE_KEY_BANG_TRUOT_PHAI = 'qltsbv-right-sheet-v1';
export const STORAGE_KEY_BO_BIEU_TUONG = 'qltsbv-icon-pack-v1';

export const NHAN_BO_BIEU_TUONG: Record<
  BoBieuTuongGiaoDien,
  { ten: string; moTa: string }
> = {
  'kinh-mo': {
    ten: 'Kính mờ bo khung',
    moTa: 'Biểu tượng đặt trong ô kính bo góc dịu nhẹ kiểu macOS',
  },
  'toi-gian': {
    ten: 'Nét hai màu tối giản',
    moTa: 'Biểu tượng nét sắc gọn trên nền trong suốt, không khung bao',
  },
};

export const NHAN_MUC_HIEU_UNG: Record<
  MucHieuUngGiaoDien,
  { ten: string; moTa: string }
> = {
  0: { ten: 'Tối giản', moTa: 'Tắt kính mờ và chuyển động để tối ưu tốc độ' },
  1: { ten: 'Cân bằng', moTa: 'Giữ chuyển động mượt, tắt hiệu ứng kính mờ để nhẹ máy' },
  2: { ten: 'Đầy đủ', moTa: 'Bật kính mờ và đầy đủ hiệu ứng giao diện' },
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
  if (window.matchMedia('(prefers-reduced-transparency: reduce)').matches) return 1;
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
  boLocDaLuu: BoLocDaLuu[];
  daNapBoLoc: boolean;
  cauHinhHeThongMo: boolean;
  cauHinhHeThongMan: ManCauHinhHeThong;
  cauHinhHeThongHuong: 'none' | 'forward' | 'back';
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
  napBoLocTuBoNho: () => void;
  luuBoLoc: (item: BoLocDaLuu) => void;
  xoaBoLoc: (id: string) => void;
  moCauHinhHeThong: (man?: ManCauHinhHeThong) => void;
  chuyenManCauHinhHeThong: (man: ManCauHinhHeThong) => void;
  quayLaiCauHinhHeThong: () => void;
  dongCauHinhHeThong: () => void;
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
  boLocDaLuu: BO_LOC_MAC_DINH,
  daNapBoLoc: false,
  cauHinhHeThongMo: false,
  cauHinhHeThongMan: 'goc',
  cauHinhHeThongHuong: 'none',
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
      }
    } catch {
      // Bo qua neu trinh duyet chan localStorage
    }
    apDungBoBieuTuongLenDom(bo);
    set({ boBieuTuong: bo, daNapBoBieuTuong: true });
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
    if (get().cauHinhHeThongMan !== 'goc') {
      set({ cauHinhHeThongMan: 'goc', cauHinhHeThongHuong: 'back' });
      return;
    }
    set({ cauHinhHeThongMo: false });
  },
  dongCauHinhHeThong: () => set({ cauHinhHeThongMo: false }),
}));

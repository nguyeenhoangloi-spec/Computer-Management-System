'use client';

import { create } from 'zustand';

export type MatDoBang = 'chat' | 'vua' | 'thoang';

/**
 * 3 mức hiệu ứng giao diện lấy cảm hứng từ Telegram Web A (UI Features):
 * - 0 (Tối giản): Tắt kính mờ, sóng bấm, shader và thu phóng (tối đa hiệu năng)
 * - 1 (Cân bằng): Giữ chuyển động & sóng bấm, tắt kính mờ nặng và shader WebGL
 * - 2 (Đầy đủ): Bật trọn bộ kính mờ, viền sáng nội kính 3 lớp, chuyển động và shader
 */
export type MucHieuUngGiaoDien = 0 | 1 | 2;

export const STORAGE_KEY_MUC_HIEU_UNG = 'qltsbv-ui-level-v1';
export const STORAGE_KEY_BANG_TRUOT_PHAI = 'qltsbv-right-sheet-v1';

export const NHAN_MUC_HIEU_UNG: Record<
  MucHieuUngGiaoDien,
  { ten: string; moTa: string }
> = {
  0: { ten: 'Tối giản', moTa: 'Tắt kính mờ và chuyển động để tối ưu tốc độ' },
  1: { ten: 'Cân bằng', moTa: 'Giữ chuyển động mượt, tắt kính mờ nặng GPU' },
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
  /** Chế độ thử nghiệm: mở các hộp thoại Thêm/Sửa/Xóa/Xem chi tiết dạng bảng trượt từ mép phải kiểu Telegram */
  bangTruotPhai: boolean;
  daNapBangTruotPhai: boolean;
  boLocDaLuu: BoLocDaLuu[];
  daNapBoLoc: boolean;
  toggleSidebar: () => void;
  setMatDoBang: (m: MatDoBang) => void;
  setMucHieuUng: (muc: MucHieuUngGiaoDien) => void;
  xoayVongMucHieuUng: () => void;
  napMucHieuUngTuBoNho: () => void;
  setBangTruotPhai: (bat: boolean) => void;
  toggleBangTruotPhai: () => void;
  napBangTruotPhaiTuBoNho: () => void;
  napBoLocTuBoNho: () => void;
  luuBoLoc: (item: BoLocDaLuu) => void;
  xoaBoLoc: (id: string) => void;
}

export const useGiaoDienStore = create<GiaoDienState>((set, get) => ({
  sidebarThuGon: false,
  matDoBang: 'chat',
  mucHieuUng: 2,
  daNapMucHieuUng: false,
  bangTruotPhai: false,
  daNapBangTruotPhai: false,
  boLocDaLuu: BO_LOC_MAC_DINH,
  daNapBoLoc: false,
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
}));

'use client';

import { create } from 'zustand';

export type MatDoBang = 'chat' | 'vua' | 'thoang';
export type CheDoKinh = 'glass' | 'tinted';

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

const BO_LOC_MAC_DINH: BoLocDaLuu[] = [
  {
    id: 'preset-can-nang-cap',
    ten: 'Máy cần nâng cấp RAM/HDD',
    khoaPhongId: '',
    trangThai: '',
    nhomCpu: '',
    ramMinGb: '',
    heDieuHanh: '',
    sapHetBaoHanh: false,
    canNangCap: true,
    chuaKiemKe: false,
  },
  {
    id: 'preset-sap-het-bh',
    ten: 'Máy sắp hết bảo hành',
    khoaPhongId: '',
    trangThai: '',
    nhomCpu: '',
    ramMinGb: '',
    heDieuHanh: '',
    sapHetBaoHanh: true,
    canNangCap: false,
    chuaKiemKe: false,
  },
];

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
  cheDoKinh: CheDoKinh;
  boLocDaLuu: BoLocDaLuu[];
  daNapBoLoc: boolean;
  toggleSidebar: () => void;
  setMatDoBang: (m: MatDoBang) => void;
  setCheDoKinh: (c: CheDoKinh) => void;
  toggleCheDoKinh: () => void;
  napBoLocTuBoNho: () => void;
  luuBoLoc: (item: BoLocDaLuu) => void;
  xoaBoLoc: (id: string) => void;
}

export const useGiaoDienStore = create<GiaoDienState>((set, get) => ({
  sidebarThuGon: false,
  matDoBang: 'chat',
  cheDoKinh: 'glass',
  boLocDaLuu: BO_LOC_MAC_DINH,
  daNapBoLoc: false,
  toggleSidebar: () => set((s) => ({ sidebarThuGon: !s.sidebarThuGon })),
  setMatDoBang: (matDoBang) => set({ matDoBang }),
  setCheDoKinh: (cheDoKinh) => set({ cheDoKinh }),
  toggleCheDoKinh: () =>
    set((s) => ({ cheDoKinh: s.cheDoKinh === 'glass' ? 'tinted' : 'glass' })),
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

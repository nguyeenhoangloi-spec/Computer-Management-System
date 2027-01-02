'use client';

import { create } from 'zustand';

const STORAGE_PREFIX_THONG_BAO = 'qltsbv-thong-bao-da-doc-v1:';
const MAX_STORED_READ_IDS = 400;

function taoStorageKey(userId: string): string {
  return `${STORAGE_PREFIX_THONG_BAO}${userId}`;
}

function docDanhSachDaDoc(userId: string): Record<string, true> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(taoStorageKey(userId));
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return {};
    const map: Record<string, true> = {};
    for (const item of parsed) {
      if (typeof item === 'string' && item.length > 0) {
        map[item] = true;
      }
    }
    return map;
  } catch {
    return {};
  }
}

function ghiDanhSachDaDoc(userId: string, map: Record<string, true>) {
  if (typeof window === 'undefined') return;
  try {
    const ids = Object.keys(map).slice(-MAX_STORED_READ_IDS);
    window.localStorage.setItem(taoStorageKey(userId), JSON.stringify(ids));
  } catch {
    // Bo qua neu trinh duyet chan localStorage
  }
}

interface ThongBaoStoreState {
  userId: string | null;
  daDocMap: Record<string, true>;
  napChoNguoiDung: (userId: string | null) => void;
  dongBoTuBoNho: () => void;
  danhDauDaDoc: (id: string) => void;
  danhDauChuaDoc: (id: string) => void;
  danhDauTatCaDaDoc: (ids: ReadonlyArray<string>) => void;
}

export const useThongBaoStore = create<ThongBaoStoreState>((set, get) => ({
  userId: null,
  daDocMap: {},
  napChoNguoiDung: (userId) => {
    if (!userId) {
      if (get().userId !== null) {
        set({ userId: null, daDocMap: {} });
      }
      return;
    }
    if (get().userId === userId) return;
    set({
      userId,
      daDocMap: docDanhSachDaDoc(userId),
    });
  },
  dongBoTuBoNho: () => {
    const uid = get().userId;
    if (!uid) return;
    set({ daDocMap: docDanhSachDaDoc(uid) });
  },
  danhDauDaDoc: (id) => {
    const { userId, daDocMap } = get();
    if (!id || daDocMap[id]) return;
    const next: Record<string, true> = { ...daDocMap, [id]: true };
    if (userId) ghiDanhSachDaDoc(userId, next);
    set({ daDocMap: next });
  },
  danhDauChuaDoc: (id) => {
    const { userId, daDocMap } = get();
    if (!id || !daDocMap[id]) return;
    const next = { ...daDocMap };
    delete next[id];
    if (userId) ghiDanhSachDaDoc(userId, next);
    set({ daDocMap: next });
  },
  danhDauTatCaDaDoc: (ids) => {
    const { userId, daDocMap } = get();
    let changed = false;
    const next: Record<string, true> = { ...daDocMap };
    for (const id of ids) {
      if (id && !next[id]) {
        next[id] = true;
        changed = true;
      }
    }
    if (!changed) return;
    if (userId) ghiDanhSachDaDoc(userId, next);
    set({ daDocMap: next });
  },
}));

export function laKhoaStorageThongBao(key: string | null): boolean {
  return key === null || key.startsWith(STORAGE_PREFIX_THONG_BAO);
}

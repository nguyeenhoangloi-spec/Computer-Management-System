'use client';

const FORM_DRAFT_PREFIX = 'qltsbv-form-draft-v1:';
export const MAC_DINH_TTL_BAN_NHAP_MS = 30 * 60 * 1000; // 30 phut trong phien lam viec

interface GoiLuuBanNhap<T> {
  v: 1;
  savedAt: number;
  expiresAt: number;
  data: T;
}

export interface BanNhapDaDoc<T> {
  data: T;
  savedAt: number;
}

function khoaLuuTru(key: string): string {
  return `${FORM_DRAFT_PREFIX}${key}`;
}

export function docBanNhapForm<T>(key: string): BanNhapDaDoc<T> | null {
  if (typeof window === 'undefined' || !key) return null;
  try {
    const storageKey = khoaLuuTru(key);
    const raw = window.sessionStorage.getItem(storageKey);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<GoiLuuBanNhap<T>> | null;
    if (
      !parsed ||
      parsed.v !== 1 ||
      typeof parsed.savedAt !== 'number' ||
      typeof parsed.expiresAt !== 'number' ||
      !('data' in parsed)
    ) {
      window.sessionStorage.removeItem(storageKey);
      return null;
    }
    if (Date.now() > parsed.expiresAt) {
      window.sessionStorage.removeItem(storageKey);
      return null;
    }
    return {
      data: parsed.data as T,
      savedAt: parsed.savedAt,
    };
  } catch {
    return null;
  }
}

export function luuBanNhapForm<T>(
  key: string,
  data: T,
  ttlMs: number = MAC_DINH_TTL_BAN_NHAP_MS,
): void {
  if (typeof window === 'undefined' || !key) return;
  try {
    const now = Date.now();
    const payload: GoiLuuBanNhap<T> = {
      v: 1,
      savedAt: now,
      expiresAt: now + Math.max(60_000, ttlMs),
      data,
    };
    window.sessionStorage.setItem(khoaLuuTru(key), JSON.stringify(payload));
  } catch {
    // Bo qua khi trinh duyet gioi han sessionStorage
  }
}

export function xoaBanNhapForm(key: string): void {
  if (typeof window === 'undefined' || !key) return;
  try {
    window.sessionStorage.removeItem(khoaLuuTru(key));
  } catch {
    // Bo qua loi storage
  }
}

export function xoaTatCaBanNhapForm(): void {
  if (typeof window === 'undefined') return;
  try {
    const keysToDelete: string[] = [];
    for (let i = 0; i < window.sessionStorage.length; i += 1) {
      const k = window.sessionStorage.key(i);
      if (k && k.startsWith(FORM_DRAFT_PREFIX)) {
        keysToDelete.push(k);
      }
    }
    for (const k of keysToDelete) {
      window.sessionStorage.removeItem(k);
    }
  } catch {
    // Bo qua loi storage
  }
}

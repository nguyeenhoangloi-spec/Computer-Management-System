import { xoaTatCaBanNhapForm } from './form-draft';

const REMEMBER_LOGIN_STORAGE_KEY = 'qltsbv_remember_login_v1';
const REMEMBER_LOGIN_CHANGE_EVENT = 'qltsbv:remember-login-change';

export interface ThongTinGhiNhoDangNhap {
  tenDangNhap: string;
}

function thongBaoThayDoiGhiNho(): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new Event(REMEMBER_LOGIN_CHANGE_EVENT));
}

/**
 * Read remembered username from localStorage (never stores passwords or tokens).
 */
export function docGhiNhoDangNhap(): ThongTinGhiNhoDangNhap | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(REMEMBER_LOGIN_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as unknown;
    if (
      typeof parsed === 'object' &&
      parsed !== null &&
      'tenDangNhap' in parsed &&
      typeof (parsed as { tenDangNhap: unknown }).tenDangNhap === 'string'
    ) {
      const tenDangNhap = (parsed as { tenDangNhap: string }).tenDangNhap.trim();
      if (tenDangNhap.length > 0 && tenDangNhap.length <= 128) {
        return { tenDangNhap };
      }
    }
    return null;
  } catch {
    return null;
  }
}

export function layTenDangNhapDaNho(): string | null {
  return docGhiNhoDangNhap()?.tenDangNhap ?? null;
}

export function dangKyThayDoiGhiNho(onChange: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const onStorage = (e: StorageEvent) => {
    if (e.key === null || e.key === REMEMBER_LOGIN_STORAGE_KEY) {
      onChange();
    }
  };
  window.addEventListener('storage', onStorage);
  window.addEventListener(REMEMBER_LOGIN_CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener('storage', onStorage);
    window.removeEventListener(REMEMBER_LOGIN_CHANGE_EVENT, onChange);
  };
}

export function luuGhiNhoDangNhap(tenDangNhap: string): void {
  if (typeof window === 'undefined') return;
  const sach = tenDangNhap.trim();
  if (!sach) {
    xoaGhiNhoDangNhap();
    return;
  }
  try {
    window.localStorage.setItem(
      REMEMBER_LOGIN_STORAGE_KEY,
      JSON.stringify({ tenDangNhap: sach }),
    );
    thongBaoThayDoiGhiNho();
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
}

export function xoaGhiNhoDangNhap(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(REMEMBER_LOGIN_STORAGE_KEY);
    thongBaoThayDoiGhiNho();
  } catch {
    // Ignore storage restrictions
  }
}

/**
 * Check whether the non-HttpOnly CSRF companion cookie exists.
 * Issued alongside access/refresh cookies with the same lifetime and cleared on logout.
 */
export function coCookiePhien(): boolean {
  if (typeof document === 'undefined') return false;
  return /(?:^|;\s*)qltsbv_csrf=[^;]+/.test(document.cookie);
}

/**
 * Clear the non-HttpOnly CSRF companion cookie on the client when a session is confirmed 401.
 * Prevents /dang-nhap from mistaking a revoked session for an active one and bouncing back.
 */
export function xoaCookiePhienClient(): void {
  if (typeof document === 'undefined') return;
  const secureAttr =
    typeof window !== 'undefined' && window.location.protocol === 'https:' ? '; Secure' : '';
  document.cookie = `qltsbv_csrf=; Max-Age=0; path=/${secureAttr}`;
  xoaTatCaBanNhapForm();
}

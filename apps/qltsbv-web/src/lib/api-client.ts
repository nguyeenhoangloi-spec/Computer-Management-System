import type { ApiErrorResponse, ApiResponse } from '@qltsbv/types';
import { resolveBreakUiFixture } from './dev-break-ui-fixtures';
import { xoaCookiePhienClient } from './remember-login';

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';

const MAC_DINH_TIMEOUT_MS = 30_000;
const LAM_MOI_TIMEOUT_MS = 10_000;
const TRANSIENT_RETRY_STATUSES = new Set([502, 503, 504]);

export class ApiClientError extends Error {
  readonly status: number;
  readonly maLoi: string;
  readonly chiTiet?: Record<string, unknown>;
  readonly requestId?: string;

  constructor(
    status: number,
    maLoi: string,
    thongDiep: string,
    chiTiet?: Record<string, unknown>,
    requestId?: string,
  ) {
    super(thongDiep);
    this.status = status;
    this.maLoi = maLoi;
    this.chiTiet = chiTiet;
    this.requestId = requestId;
  }
}

type LangNgheLoi403 = (err: ApiClientError, path: string, method: string) => void;
const tapLangNghe403 = new Set<LangNgheLoi403>();

export function dangKyLangNgheLoi403(listener: LangNgheLoi403): () => void {
  tapLangNghe403.add(listener);
  return () => {
    tapLangNghe403.delete(listener);
  };
}

function laLoiTuChoiPhanQuyen403(maLoi: string): boolean {
  return maLoi !== 'CSRF_KHONG_HOP_LE' && maLoi !== 'TAI_KHOAN_BI_KHOA';
}

function phatLoi403(err: ApiClientError, path: string, method: string): void {
  if (!laLoiTuChoiPhanQuyen403(err.maLoi)) return;
  for (const fn of tapLangNghe403) {
    fn(err, path, method);
  }
}

export interface GoiApiOptions extends RequestInit {
  boQuaHopThoai403?: boolean;
  timeoutMs?: number;
}

function layCsrfCookie(): string | null {
  if (typeof document === 'undefined' || typeof document.cookie !== 'string') return null;
  const match = document.cookie.match(/(?:^|;\s*)qltsbv_csrf=([^;]+)/);
  return match?.[1] ? decodeURIComponent(match[1]) : null;
}

const MUTATING_METHODS = new Set(['POST', 'PATCH', 'PUT', 'DELETE']);

function choNghiNgan(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchCoGioiHanThoiGian(
  url: string,
  init: RequestInit,
  timeoutMs: number,
): Promise<Response> {
  const callerSignal = init.signal;
  const controller = new AbortController();
  let daHetThoiGian = false;

  const onCallerAbort = () => controller.abort();
  if (callerSignal) {
    if (callerSignal.aborted) {
      throw new ApiClientError(0, 'DA_HUY_YEU_CAU', 'Yêu cầu đã được hủy.');
    }
    callerSignal.addEventListener('abort', onCallerAbort, { once: true });
  }

  const timer = setTimeout(() => {
    daHetThoiGian = true;
    controller.abort();
  }, Math.max(10, timeoutMs));

  try {
    return await fetch(url, {
      ...init,
      signal: controller.signal,
    });
  } catch (err) {
    if (daHetThoiGian) {
      throw new ApiClientError(
        408,
        'YEU_CAU_HET_THOI_GIAN',
        'Máy chủ phản hồi chậm hơn dự kiến.\nVui lòng thử lại sau ít giây.',
      );
    }
    if (callerSignal?.aborted || (err instanceof Error && err.name === 'AbortError')) {
      throw new ApiClientError(0, 'DA_HUY_YEU_CAU', 'Yêu cầu đã được hủy.');
    }
    throw new ApiClientError(
      0,
      'MAT_KET_NOI_API',
      'Hệ thống tạm thời chưa phản hồi.\nKiểm tra lại kết nối mạng nội bộ rồi thử lại.',
    );
  } finally {
    clearTimeout(timer);
    if (callerSignal) {
      callerSignal.removeEventListener('abort', onCallerAbort);
    }
  }
}

let dangLamMoiPromise: Promise<boolean> | null = null;
let daMatPhien401 = false;
let mocMatPhien401 = 0;
let csrfLucMatPhien401: string | null = null;
const THOI_GIAN_CHAN_LAM_MOI_SAU_401_MS = 10_000;

export function datLaiTrangThaiPhienApi(): void {
  daMatPhien401 = false;
  mocMatPhien401 = 0;
  csrfLucMatPhien401 = null;
}

async function thuLamMoiPhien(): Promise<boolean> {
  if (dangLamMoiPromise) return dangLamMoiPromise;
  const csrfHienTai = layCsrfCookie();
  if (
    daMatPhien401 &&
    csrfHienTai === csrfLucMatPhien401 &&
    Date.now() - mocMatPhien401 < THOI_GIAN_CHAN_LAM_MOI_SAU_401_MS
  ) {
    return false;
  }
  dangLamMoiPromise = (async () => {
    try {
      const r = await fetchCoGioiHanThoiGian(
        `${API_BASE_URL}/xac-thuc/lam-moi`,
        {
          method: 'POST',
          credentials: 'include',
        },
        LAM_MOI_TIMEOUT_MS,
      );
      if (r.status === 401) {
        xoaCookiePhienClient();
        daMatPhien401 = true;
        mocMatPhien401 = Date.now();
        csrfLucMatPhien401 = layCsrfCookie();
        return false;
      }
      if (!r.ok) return false;
      const ct = r.headers.get('content-type') ?? '';
      if (ct.includes('application/json')) {
        const body = (await r.json().catch(() => null)) as { thanhCong?: boolean } | null;
        if (body && body.thanhCong === false) return false;
      }
      datLaiTrangThaiPhienApi();
      return true;
    } catch {
      return false;
    } finally {
      dangLamMoiPromise = null;
    }
  })();
  return dangLamMoiPromise;
}

export async function goiApi<T>(
  path: string,
  options: GoiApiOptions = {},
  choPhepThuLai = true,
): Promise<T> {
  const { boQuaHopThoai403 = false, timeoutMs = MAC_DINH_TIMEOUT_MS, ...fetchOptions } = options;
  const method = (fetchOptions.method ?? 'GET').toUpperCase();

  if (process.env.NODE_ENV === 'development') {
    const fixture = resolveBreakUiFixture(path, method);
    if (fixture !== undefined) {
      return fixture as T;
    }
  }
  const headers = new Headers(fetchOptions.headers);
  if (!(fetchOptions.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (MUTATING_METHODS.has(method)) {
    const csrf = layCsrfCookie();
    if (csrf) headers.set('X-CSRF-Token', csrf);
  }

  const response = await fetchCoGioiHanThoiGian(
    `${API_BASE_URL}${path}`,
    {
      ...fetchOptions,
      method,
      headers,
      credentials: 'include',
    },
    timeoutMs,
  );

  const laDuongDanXacThuc =
    path.startsWith('/xac-thuc/dang-nhap') || path.startsWith('/xac-thuc/lam-moi');

  if (response.status === 401 && choPhepThuLai && !laDuongDanXacThuc) {
    const refreshed = await thuLamMoiPhien();
    if (refreshed) {
      return goiApi<T>(path, options, false);
    }
  }

  // Tu dong phuc hoi 1 lan cho truy van chi doc (GET) khi gap loi tam thoi 502/503/504
  if (
    method === 'GET' &&
    choPhepThuLai &&
    TRANSIENT_RETRY_STATUSES.has(response.status) &&
    !laDuongDanXacThuc
  ) {
    await choNghiNgan(120);
    return goiApi<T>(path, options, false);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const headerRequestId = response.headers.get('x-request-id') ?? undefined;
  const contentType = response.headers.get('content-type') ?? '';
  if (!contentType.includes('application/json')) {
    if (!response.ok) {
      const err = new ApiClientError(
        response.status,
        `HTTP_${response.status}`,
        'Chưa thể xử lý yêu cầu lúc này.\nVui lòng thử lại sau ít giây.',
        undefined,
        headerRequestId,
      );
      if (response.status === 403 && !boQuaHopThoai403 && !laDuongDanXacThuc) {
        phatLoi403(err, path, method);
      }
      throw err;
    }
    return undefined as T;
  }

  let payload: ApiResponse<T> | ApiErrorResponse;
  try {
    const rawText = await response.text();
    if (rawText.trim() === '') {
      if (response.ok) {
        return undefined as T;
      }
      const emptyErr = new ApiClientError(
        response.status,
        `HTTP_${response.status}`,
        'Chưa thể xử lý yêu cầu lúc này.\nVui lòng thử lại sau ít giây.',
        undefined,
        headerRequestId,
      );
      if (response.status === 403 && !boQuaHopThoai403 && !laDuongDanXacThuc) {
        phatLoi403(emptyErr, path, method);
      }
      throw emptyErr;
    }
    payload = JSON.parse(rawText) as ApiResponse<T> | ApiErrorResponse;
  } catch (parseErr) {
    if (parseErr instanceof ApiClientError) {
      throw parseErr;
    }
    throw new ApiClientError(
      response.status,
      'PHAN_HOI_KHONG_HOP_LE',
      'Dữ liệu máy chủ trả về chưa đúng định dạng.\nThử tải lại trang sau ít giây.',
      undefined,
      headerRequestId,
    );
  }

  if (
    response.status === 403 &&
    payload.thanhCong === false &&
    payload.maLoi === 'CSRF_KHONG_HOP_LE' &&
    choPhepThuLai &&
    !laDuongDanXacThuc
  ) {
    const refreshed = await thuLamMoiPhien();
    if (refreshed) {
      return goiApi<T>(path, options, false);
    }
  }

  if (!response.ok || payload.thanhCong === false) {
    const errPayload = payload as ApiErrorResponse;
    const err = new ApiClientError(
      response.status,
      errPayload.maLoi ?? `HTTP_${response.status}`,
      errPayload.thongDiep ?? 'Chưa thể hoàn tất thao tác.\nVui lòng thử lại.',
      errPayload.chiTiet,
      errPayload.requestId ?? headerRequestId,
    );
    if (response.status === 403 && !boQuaHopThoai403 && !laDuongDanXacThuc) {
      phatLoi403(err, path, method);
    }
    throw err;
  }

  if (path.startsWith('/xac-thuc/dang-nhap')) {
    datLaiTrangThaiPhienApi();
  }

  return payload.duLieu;
}

function trichXuatTenFileTuDisposition(
  disposition: string | null,
  macDinh: string,
): string {
  if (!disposition) return macDinh;
  const utf8Match = /filename\*\s*=\s*UTF-8''([^;\r\n]+)/i.exec(disposition);
  if (utf8Match?.[1]) {
    try {
      const decoded = decodeURIComponent(utf8Match[1].trim()).replace(/[/\\]/g, '_');
      if (decoded) return decoded;
    } catch {
      // Fallback sang filename thuong ben duoi
    }
  }
  const asciiMatch = /filename\s*=\s*"?([^";\r\n]+)"?/i.exec(disposition);
  if (asciiMatch?.[1]) {
    const cleaned = asciiMatch[1].trim().replace(/[/\\]/g, '_');
    if (cleaned) return cleaned;
  }
  return macDinh;
}

export async function taiXuongFile(
  path: string,
  tenFileMacDinh: string,
  choPhepThuLai = true,
): Promise<string> {
  const response = await fetchCoGioiHanThoiGian(
    `${API_BASE_URL}${path}`,
    {
      method: 'GET',
      credentials: 'include',
    },
    MAC_DINH_TIMEOUT_MS * 2,
  );

  if (response.status === 401 && choPhepThuLai) {
    const refreshed = await thuLamMoiPhien();
    if (refreshed) {
      return taiXuongFile(path, tenFileMacDinh, false);
    }
  }

  if (choPhepThuLai && TRANSIENT_RETRY_STATUSES.has(response.status)) {
    await choNghiNgan(120);
    return taiXuongFile(path, tenFileMacDinh, false);
  }

  const headerRequestId = response.headers.get('x-request-id') ?? undefined;
  if (!response.ok) {
    const contentType = response.headers.get('content-type') ?? '';
    if (contentType.includes('application/json')) {
      try {
        const errPayload = (await response.json()) as ApiErrorResponse;
        const err = new ApiClientError(
          response.status,
          errPayload.maLoi ?? 'LOI_TAI_TEP',
          errPayload.thongDiep ?? 'Chưa thể tải tệp xuống lúc này.\nVui lòng thử lại sau ít giây.',
          errPayload.chiTiet,
          errPayload.requestId ?? headerRequestId,
        );
        if (response.status === 403) {
          phatLoi403(err, path, 'GET');
        }
        throw err;
      } catch (parsedErr) {
        if (parsedErr instanceof ApiClientError) throw parsedErr;
      }
    }
    const err = new ApiClientError(
      response.status,
      'LOI_TAI_TEP',
      'Chưa thể tải tệp xuống lúc này.\nVui lòng thử lại sau ít giây.',
      undefined,
      headerRequestId,
    );
    if (response.status === 403) {
      phatLoi403(err, path, 'GET');
    }
    throw err;
  }
  const tenFileThucTe = trichXuatTenFileTuDisposition(
    response.headers.get('content-disposition'),
    tenFileMacDinh,
  );
  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = tenFileThucTe;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  return tenFileThucTe;
}

export async function taiXuongFilePost(
  path: string,
  body: unknown,
  tenFileMacDinh: string,
  choPhepThuLai = true,
): Promise<string> {
  const headers = new Headers({ 'Content-Type': 'application/json' });
  const csrf = layCsrfCookie();
  if (csrf) headers.set('X-CSRF-Token', csrf);

  const response = await fetchCoGioiHanThoiGian(
    `${API_BASE_URL}${path}`,
    {
      method: 'POST',
      headers,
      body: JSON.stringify(body),
      credentials: 'include',
    },
    MAC_DINH_TIMEOUT_MS * 3,
  );

  if (response.status === 401 && choPhepThuLai) {
    const refreshed = await thuLamMoiPhien();
    if (refreshed) {
      return taiXuongFilePost(path, body, tenFileMacDinh, false);
    }
  }

  const headerRequestId = response.headers.get('x-request-id') ?? undefined;
  if (!response.ok) {
    const contentType = response.headers.get('content-type') ?? '';
    if (contentType.includes('application/json')) {
      try {
        const errPayload = (await response.json()) as ApiErrorResponse;
        if (
          response.status === 403 &&
          errPayload.maLoi === 'CSRF_KHONG_HOP_LE' &&
          choPhepThuLai
        ) {
          const refreshed = await thuLamMoiPhien();
          if (refreshed) {
            return taiXuongFilePost(path, body, tenFileMacDinh, false);
          }
        }
        const err = new ApiClientError(
          response.status,
          errPayload.maLoi ?? 'LOI_TAI_TEP',
          errPayload.thongDiep ?? 'Chưa thể xuất báo cáo lúc này.\nVui lòng thử lại sau ít giây.',
          errPayload.chiTiet,
          errPayload.requestId ?? headerRequestId,
        );
        if (response.status === 403) {
          phatLoi403(err, path, 'POST');
        }
        throw err;
      } catch (parsedErr) {
        if (parsedErr instanceof ApiClientError) throw parsedErr;
      }
    }
    const err = new ApiClientError(
      response.status,
      'LOI_TAI_TEP',
      'Chưa thể xuất báo cáo lúc này.\nVui lòng thử lại sau ít giây.',
      undefined,
      headerRequestId,
    );
    if (response.status === 403) {
      phatLoi403(err, path, 'POST');
    }
    throw err;
  }

  const tenFileThucTe = trichXuatTenFileTuDisposition(
    response.headers.get('content-disposition'),
    tenFileMacDinh,
  );
  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = tenFileThucTe;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  return tenFileThucTe;
}

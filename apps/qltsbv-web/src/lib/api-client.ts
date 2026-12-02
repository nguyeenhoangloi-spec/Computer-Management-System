import type { ApiErrorResponse, ApiResponse } from '@qltsbv/types';

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';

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

function layCsrfCookie(): string | null {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.match(/(?:^|;\s*)qltsbv_csrf=([^;]+)/);
  return match?.[1] ? decodeURIComponent(match[1]) : null;
}

const MUTATING_METHODS = new Set(['POST', 'PATCH', 'PUT', 'DELETE']);

let dangLamMoiPromise: Promise<boolean> | null = null;

async function thuLamMoiPhien(): Promise<boolean> {
  if (dangLamMoiPromise) return dangLamMoiPromise;
  dangLamMoiPromise = fetch(`${API_BASE_URL}/xac-thuc/lam-moi`, {
    method: 'POST',
    credentials: 'include',
  })
    .then((r) => r.ok)
    .catch(() => false)
    .finally(() => {
      dangLamMoiPromise = null;
    });
  return dangLamMoiPromise;
}

export async function goiApi<T>(
  path: string,
  options: RequestInit = {},
  choPhepThuLai = true,
): Promise<T> {
  const method = (options.method ?? 'GET').toUpperCase();
  const headers = new Headers(options.headers);
  if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (MUTATING_METHODS.has(method)) {
    const csrf = layCsrfCookie();
    if (csrf) headers.set('X-CSRF-Token', csrf);
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      method,
      headers,
      credentials: 'include',
    });
  } catch {
    throw new ApiClientError(
      0,
      'MAT_KET_NOI_API',
      'Không thể kết nối tới máy chủ API QLTSBV. Vui lòng kiểm tra dịch vụ Backend.',
    );
  }

  if (
    response.status === 401 &&
    choPhepThuLai &&
    !path.startsWith('/xac-thuc/dang-nhap') &&
    !path.startsWith('/xac-thuc/lam-moi')
  ) {
    const refreshed = await thuLamMoiPhien();
    if (refreshed) {
      return goiApi<T>(path, options, false);
    }
  }

  const contentType = response.headers.get('content-type') ?? '';
  if (!contentType.includes('application/json')) {
    if (!response.ok) {
      throw new ApiClientError(response.status, `HTTP_${response.status}`, 'Yêu cầu thất bại.');
    }
    return undefined as T;
  }

  const payload = (await response.json()) as ApiResponse<T> | ApiErrorResponse;
  if (!response.ok || payload.thanhCong === false) {
    const errPayload = payload as ApiErrorResponse;
    throw new ApiClientError(
      response.status,
      errPayload.maLoi ?? `HTTP_${response.status}`,
      errPayload.thongDiep ?? 'Thao tác không thành công.',
      errPayload.chiTiet,
      errPayload.requestId,
    );
  }

  return payload.duLieu;
}

export async function taiXuongFile(path: string, tenFileMacDinh: string): Promise<void> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: 'GET',
    credentials: 'include',
  });
  if (!response.ok) {
    throw new ApiClientError(response.status, 'LOI_TAI_TEP', 'Không thể tải tệp từ hệ thống.');
  }
  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = tenFileMacDinh;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

'use client';

/**
 * Theo dõi ngăn xếp điều hướng nội bộ trong phiên làm việc (`sessionStorage`)
 * để nút Lùi trong giao diện, phím Esc và nút Back trình duyệt luôn khớp nhau 1:1
 * mà không tạo vòng lặp lùi (ping-pong) hay làm rác lịch sử khi lọc/tìm kiếm.
 */

import { NHOM_DIEU_HUONG, TEN_TRANG } from './thuat-ngu';

export interface MucLichSuDieuHuong {
  url: string;
  pathname: string;
  search: string;
}

interface RouterCoBan {
  push: (href: string, options?: { scroll?: boolean }) => void;
  replace: (href: string, options?: { scroll?: boolean }) => void;
  back: () => void;
}

const STORAGE_KEY = 'qltsbv:lich-su-dieu-huong:v1';
const TOI_DA_MUC = 40;

let boNhoTam: MucLichSuDieuHuong[] | null = null;
const danhSachLangNghe = new Set<() => void>();
let huongDieuHuongRoute: 'none' | 'back' | 'forward' = 'none';
let thoiDiemDanhDauHuong = 0;
let daDangKyPopstate = false;

export function danhDauHuongDieuHuong(huong: 'none' | 'back' | 'forward') {
  huongDieuHuongRoute = huong;
  thoiDiemDanhDauHuong = huong === 'none' ? 0 : Date.now();
}

export function docHuongDieuHuongRoute(): 'none' | 'back' | 'forward' {
  const conHieuLuc = thoiDiemDanhDauHuong > 0 && Date.now() - thoiDiemDanhDauHuong < 1500;
  return conHieuLuc ? huongDieuHuongRoute : 'none';
}

export function xoaHuongDieuHuongRoute() {
  huongDieuHuongRoute = 'none';
  thoiDiemDanhDauHuong = 0;
}

function damBaoLangNghePopstate() {
  if (typeof window === 'undefined' || daDangKyPopstate) return;
  daDangKyPopstate = true;
  window.addEventListener('popstate', () => {
    const prev = layTrangTruoc();
    if (prev && prev.url === layUrlHienTai()) {
      danhDauHuongDieuHuong('back');
    }
  });
}

function thongBaoThayDoi() {
  for (const fn of danhSachLangNghe) {
    fn();
  }
}

function phanTichUrl(url: string): MucLichSuDieuHuong {
  const idx = url.indexOf('?');
  if (idx === -1) {
    return { url, pathname: url, search: '' };
  }
  const pathname = url.slice(0, idx);
  const search = url.slice(idx + 1);
  return {
    url: search ? `${pathname}?${search}` : pathname,
    pathname,
    search,
  };
}

function docNganXep(): MucLichSuDieuHuong[] {
  if (typeof window === 'undefined') return [];
  if (boNhoTam) return boNhoTam;
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) {
      boNhoTam = [];
      return boNhoTam;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      boNhoTam = parsed.filter(
        (m): m is MucLichSuDieuHuong =>
          Boolean(m) &&
          typeof m.url === 'string' &&
          typeof m.pathname === 'string' &&
          typeof m.search === 'string',
      );
      return boNhoTam;
    }
  } catch {
    // Bỏ qua nếu trình duyệt chặn sessionStorage
  }
  boNhoTam = [];
  return boNhoTam;
}

function luuNganXep(stack: MucLichSuDieuHuong[]) {
  const gon = stack.length > TOI_DA_MUC ? stack.slice(stack.length - TOI_DA_MUC) : stack;
  boNhoTam = gon;
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(gon));
  } catch {
    // Bỏ qua lỗi dung lượng/quyền sessionStorage
  }
}

export function taoUrlTuQuery(pathname: string, params: URLSearchParams): string {
  const qs = params.toString();
  return qs ? `${pathname}?${qs}` : pathname;
}

export function layUrlHienTai(): string {
  if (typeof window === 'undefined') return '';
  return `${window.location.pathname}${window.location.search}`;
}

/** Ghi nhận một bước điều hướng khi `pathname` hoặc `searchParams` thay đổi */
export function ghiNhanDieuHuong(pathname: string, search: string) {
  if (typeof window === 'undefined') return;
  damBaoLangNghePopstate();
  const cleanSearch = search.startsWith('?') ? search.slice(1) : search;
  const url = cleanSearch ? `${pathname}?${cleanSearch}` : pathname;
  const stack = [...docNganXep()];
  const top = stack[stack.length - 1];

  // Đã khớp đỉnh ngăn xếp (StrictMode chạy lại hoặc vừa gọi thayTheUrlAnToan)
  if (top && top.url === url) {
    return;
  }

  // Người dùng bấm nút Back trình duyệt -> lùi ngăn xếp tương ứng (hướng 'back' đã được popstate / nút Lùi gắn đồng bộ trước khi vẽ)
  const prev = stack[stack.length - 2];
  if (prev && prev.url === url) {
    stack.pop();
    luuNganXep(stack);
    thongBaoThayDoi();
    return;
  }

  // Điều hướng tiến mới (push / Link)
  stack.push({ url, pathname, search: cleanSearch });
  luuNganXep(stack);
  thongBaoThayDoi();
}

/** Cập nhật URL tại chỗ (không thêm bước lịch sử mới — dùng cho bộ lọc, tìm kiếm, chọn tab nhỏ) */
export function thayTheUrlAnToan(router: RouterCoBan, nextUrl: string) {
  if (typeof window === 'undefined') return;
  const parsed = phanTichUrl(nextUrl);
  if (layUrlHienTai() === parsed.url) return;

  const stack = [...docNganXep()];
  if (stack.length > 0) {
    stack[stack.length - 1] = parsed;
  } else {
    stack.push(parsed);
  }
  luuNganXep(stack);
  thongBaoThayDoi();

  // Cùng pathname: dùng native History API để Next.js cập nhật useSearchParams tức thì (0ms, không gọi lại RSC)
  if (parsed.pathname === window.location.pathname) {
    window.history.replaceState(null, '', parsed.url);
    return;
  }
  router.replace(parsed.url, { scroll: false });
}

/** Đẩy bước điều hướng mới vào lịch sử trình duyệt (dùng khi mở thẻ chi tiết, hộp thoại, cấp sâu hơn) */
export function dayUrlAnToan(router: RouterCoBan, nextUrl: string) {
  if (typeof window === 'undefined') return;
  const parsed = phanTichUrl(nextUrl);
  if (layUrlHienTai() === parsed.url) return;

  if (parsed.pathname === window.location.pathname) {
    const stack = [...docNganXep()];
    const top = stack[stack.length - 1];
    if (!top || top.url !== parsed.url) {
      stack.push(parsed);
      luuNganXep(stack);
      thongBaoThayDoi();
    }
    window.history.pushState(null, '', parsed.url);
    return;
  }
  router.push(parsed.url, { scroll: false });
}

/** Lấy mục đứng ngay trước trang hiện tại trong lịch sử nội bộ (hoặc null nếu mở trực tiếp ở tab mới) */
export function layTrangTruoc(): MucLichSuDieuHuong | null {
  const stack = docNganXep();
  if (stack.length < 2) return null;
  return stack[stack.length - 2] ?? null;
}

/** Kiểm tra trang đứng ngay trước có khớp đúng URL mong muốn hay không */
export function laTrangTruocKhopUrl(targetUrl: string): boolean {
  const prev = layTrangTruoc();
  if (!prev) return false;
  return prev.url === phanTichUrl(targetUrl).url;
}

/**
 * Lùi về đúng URL đích: nếu trang đứng ngay trước trong lịch sử chính là URL đích thì gọi `router.back()`
 * để giữ lịch sử trình duyệt sạch sẽ, ngược lại điều hướng tiến hoặc thay thế hợp lý.
 */
export function luiVeHoacDieuHuong(
  router: RouterCoBan,
  targetUrl: string,
  opts?: { thayTheNeuKhongKhop?: boolean },
) {
  if (laTrangTruocKhopUrl(targetUrl)) {
    const prev = layTrangTruoc();
    if (prev && typeof window !== 'undefined' && prev.pathname !== window.location.pathname) {
      danhDauHuongDieuHuong('back');
    }
    router.back();
    return;
  }
  if (opts?.thayTheNeuKhongKhop) {
    thayTheUrlAnToan(router, targetUrl);
  } else {
    dayUrlAnToan(router, targetUrl);
  }
}

/** Quay lại trang ngay trước đó trong ứng dụng, hoặc nhảy về đường dẫn mặc định khi mở trực tiếp tab mới */
export function quayLaiHoacMacDinh(router: RouterCoBan, fallbackHref: string) {
  danhDauHuongDieuHuong('back');
  if (layTrangTruoc()) {
    router.back();
  } else {
    router.push(fallbackHref);
  }
}

export function dangKyLichSuDieuHuong(listener: () => void): () => void {
  danhSachLangNghe.add(listener);
  return () => {
    danhSachLangNghe.delete(listener);
  };
}

/** Chuyển đường dẫn nội bộ thành nhãn tiếng Việt gọn, dễ hiểu cho nút Quay lại */
export function layNhanTrangDieuHuong(entry: MucLichSuDieuHuong): string {
  const params = new URLSearchParams(entry.search);
  const cheDo = params.get('cheDo');

  if (entry.pathname === '/tong-quan') {
    if (cheDo === 'so-do') return 'Sơ đồ tầng';
    if (cheDo === 'thong-ke') return 'Thống kê';
    return TEN_TRANG.TONG_QUAN;
  }
  if (entry.pathname === '/giam-sat') return TEN_TRANG.GIAM_SAT;
  if (entry.pathname === '/dich-vu-cntt') return TEN_TRANG.DICH_VU;
  if (entry.pathname === '/khoa-phong') {
    if (cheDo === 'cay') return 'Sơ đồ tầng';
    if (cheDo === 'bang') return TEN_TRANG.KHOA_PHONG;
    return TEN_TRANG.KHOA_PHONG;
  }
  if (entry.pathname === '/vi-tri') return TEN_TRANG.VI_TRI;
  if (entry.pathname === '/may-tinh') return TEN_TRANG.MAY_TINH;
  if (entry.pathname === '/may-tinh/nhap-excel') return TEN_TRANG.MAY_TINH_NHAP_EXCEL;
  if (entry.pathname.startsWith('/may-tinh/')) return TEN_TRANG.MAY_TINH_CHI_TIET;
  if (entry.pathname === '/thiet-bi-cntt') return TEN_TRANG.THIET_BI_CNTT;
  if (entry.pathname === '/tai-san') return TEN_TRANG.TAI_SAN;
  if (entry.pathname === '/nhom-tai-san') return TEN_TRANG.NHOM_TAI_SAN;
  if (entry.pathname === '/quan-tri/nguoi-dung') return TEN_TRANG.NGUOI_DUNG;
  if (entry.pathname === '/quan-tri/vai-tro') return TEN_TRANG.VAI_TRO;
  if (entry.pathname === '/quan-tri/phan-quyen') return TEN_TRANG.PHAN_QUYEN;
  if (entry.pathname === '/quan-tri/nhat-ky') return TEN_TRANG.NHAT_KY;
  if (entry.pathname === '/quan-tri/cau-hinh') return TEN_TRANG.CAU_HINH;
  if (entry.pathname.startsWith('/quan-tri')) return NHOM_DIEU_HUONG.QUAN_TRI;
  if (entry.pathname === '/ho-so') return TEN_TRANG.HO_SO;
  return 'Quay lại';
}

'use client';

import { MA_QUYEN } from '@qltsbv/types';
import type { QueryClient } from '@tanstack/react-query';
import { goiApi } from '@/lib/api-client';

const PREFETCH_STALE_MS = 60_000;

type KiemTraQuyen = (quyen?: string) => boolean;

interface MucPrefetch {
  queryKey: ReadonlyArray<unknown>;
  endpoint: string;
  quyen?: string;
}

const BANG_PREFETCH_THEO_ROUTE: Record<string, MucPrefetch[]> = {
  '/tong-quan': [
    {
      queryKey: ['khoa-phong', 'list'],
      endpoint: '/khoa-phong',
      quyen: MA_QUYEN.KHOA_PHONG_XEM,
    },
    {
      queryKey: ['khoa-phong', 'cay'],
      endpoint: '/khoa-phong/cay-to-chuc',
      quyen: MA_QUYEN.KHOA_PHONG_XEM,
    },
    {
      queryKey: ['tong-quan', 'dashboard', '', 'tat-ca'],
      endpoint: '/tong-quan/dashboard?',
      quyen: MA_QUYEN.TONG_QUAN_XEM,
    },
  ],
  '/giam-sat': [
    {
      queryKey: ['giam-sat', 'zabbix', 'tong-quan'],
      endpoint: '/giam-sat/zabbix/tong-quan',
      quyen: MA_QUYEN.TONG_QUAN_XEM,
    },
  ],
  '/thong-bao': [
    {
      queryKey: ['thiet-bi-cntt-cho-muon', 'thong-bao-can-chu-y'],
      endpoint: '/thiet-bi-cntt/cho-muon?trangThai=DANG_MUON&loaiHan=can_chu_y',
      quyen: MA_QUYEN.THIET_BI_CNTT_XEM,
    },
    {
      queryKey: ['dich-vu-cntt', 'tong-hop'],
      endpoint: '/dich-vu-cntt/tong-hop',
      quyen: MA_QUYEN.DICH_VU_CNTT_XEM,
    },
    {
      queryKey: ['giam-sat', 'zabbix', 'tong-quan'],
      endpoint: '/giam-sat/zabbix/tong-quan',
      quyen: MA_QUYEN.TONG_QUAN_XEM,
    },
  ],
  '/dich-vu-cntt': [
    {
      queryKey: ['dich-vu-cntt', 'tong-hop'],
      endpoint: '/dich-vu-cntt/tong-hop',
      quyen: MA_QUYEN.DICH_VU_CNTT_XEM,
    },
    {
      queryKey: ['khoa-phong', 'list'],
      endpoint: '/khoa-phong',
      quyen: MA_QUYEN.KHOA_PHONG_XEM,
    },
  ],
  '/tai-san': [
    {
      queryKey: ['tai-san', 'list', 'trang=1&kichThuocTrang=25'],
      endpoint: '/tai-san?trang=1&kichThuocTrang=25',
      quyen: MA_QUYEN.TAI_SAN_XEM,
    },
    {
      queryKey: ['khoa-phong', 'list'],
      endpoint: '/khoa-phong',
      quyen: MA_QUYEN.KHOA_PHONG_XEM,
    },
  ],
  '/may-tinh': [
    {
      queryKey: ['may-tinh', 'list', 'trang=1&kichThuocTrang=25'],
      endpoint: '/may-tinh?trang=1&kichThuocTrang=25',
      quyen: MA_QUYEN.MAY_TINH_XEM,
    },
    {
      queryKey: ['khoa-phong', 'list'],
      endpoint: '/khoa-phong',
      quyen: MA_QUYEN.KHOA_PHONG_XEM,
    },
  ],
  '/thiet-bi-cntt': [
    {
      queryKey: ['thiet-bi-cntt', '', '', '', ''],
      endpoint: '/thiet-bi-cntt',
      quyen: MA_QUYEN.THIET_BI_CNTT_XEM,
    },
  ],
  '/nhom-tai-san': [
    {
      queryKey: ['tai-san', 'nhom'],
      endpoint: '/tai-san/nhom',
      quyen: MA_QUYEN.TAI_SAN_XEM,
    },
  ],
  '/vi-tri': [
    {
      queryKey: ['vi-tri', 'list'],
      endpoint: '/vi-tri',
      quyen: MA_QUYEN.KHOA_PHONG_XEM,
    },
    {
      queryKey: ['khoa-phong', 'list'],
      endpoint: '/khoa-phong',
      quyen: MA_QUYEN.KHOA_PHONG_XEM,
    },
  ],
  '/khoa-phong': [
    {
      queryKey: ['khoa-phong', 'list'],
      endpoint: '/khoa-phong',
      quyen: MA_QUYEN.KHOA_PHONG_XEM,
    },
    {
      queryKey: ['khoa-phong', 'cay'],
      endpoint: '/khoa-phong/cay-to-chuc',
      quyen: MA_QUYEN.KHOA_PHONG_XEM,
    },
  ],
  '/quan-tri/nguoi-dung': [
    {
      queryKey: ['nguoi-dung', 'list', '', 1, 25],
      endpoint: '/nguoi-dung?timKiem=&trang=1&kichThuocTrang=25',
      quyen: MA_QUYEN.NGUOI_DUNG_QUAN_LY,
    },
    {
      queryKey: ['nguoi-dung', 'tham-chieu'],
      endpoint: '/nguoi-dung/tham-chieu',
      quyen: MA_QUYEN.NGUOI_DUNG_QUAN_LY,
    },
  ],
  '/quan-tri/vai-tro': [
    {
      queryKey: ['vai-tro', 'list'],
      endpoint: '/vai-tro',
      quyen: MA_QUYEN.VAI_TRO_QUAN_LY,
    },
  ],
  '/quan-tri/phan-quyen': [
    {
      queryKey: ['vai-tro', 'list'],
      endpoint: '/vai-tro',
      quyen: MA_QUYEN.VAI_TRO_QUAN_LY,
    },
    {
      queryKey: ['phan-quyen', 'list'],
      endpoint: '/phan-quyen',
      quyen: MA_QUYEN.VAI_TRO_QUAN_LY,
    },
  ],
  '/quan-tri/nhat-ky': [
    {
      queryKey: ['nhat-ky', 'list', 'trang=1&kichThuocTrang=25'],
      endpoint: '/nhat-ky?trang=1&kichThuocTrang=25',
      quyen: MA_QUYEN.NHAT_KY_XEM,
    },
  ],
  '/quan-tri/cau-hinh': [
    {
      queryKey: ['cau-hinh', 'list'],
      endpoint: '/cau-hinh',
      quyen: MA_QUYEN.CAU_HINH_QUAN_LY,
    },
  ],
  '/ho-so': [
    {
      queryKey: ['xac-thuc', 'phien'],
      endpoint: '/xac-thuc/phien-dang-nhap',
    },
  ],
};

/**
 * Làm ấm dữ liệu mặc định của tuyến đích vào TanStack Query cache trước khi chuyển trang:
 * - Khớp 1:1 với queryKey trên từng trang để tránh chớp skeleton và hiển thị ngay dữ liệu thật ở khung đầu.
 * - Luôn kiểm tra quyền (`coQuyen`) và dùng `boQuaHopThoai403: true` để không bao giờ phát sinh cảnh báo ngoài ý muốn.
 */
export function prefetchDuLieuMenu(
  queryClient: QueryClient,
  href: string,
  coQuyen: KiemTraQuyen,
): void {
  const path = href.split('?')[0] ?? href;
  const danhSach = BANG_PREFETCH_THEO_ROUTE[path];
  if (!danhSach || danhSach.length === 0) return;

  for (const muc of danhSach) {
    if (muc.quyen && !coQuyen(muc.quyen)) continue;
    void queryClient
      .prefetchQuery({
        queryKey: muc.queryKey,
        queryFn: () => goiApi(muc.endpoint, { boQuaHopThoai403: true }),
        staleTime: PREFETCH_STALE_MS,
      })
      .catch(() => {
        // Bỏ qua lỗi mạng khi prefetch nền — trang đích sẽ tự xử lý ErrorState nếu cần
      });
  }
}

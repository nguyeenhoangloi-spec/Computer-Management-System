'use client';

import {
  CHE_DO_HIEN_THI_KHONG_CO_QUYEN,
  type CheDoHienThiKhongCoQuyen,
  type MaQuyen,
  type NguoiDungHienTai,
} from '@qltsbv/types';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';
import { goiApi } from '@/lib/api-client';
import {
  chuanHoaChucDanh,
  chuanHoaTenNguoiDung,
  chuanHoaTenVaiTro,
} from '@/lib/thuat-ngu';

export const NGUOI_DUNG_QUERY_KEY = ['xac-thuc', 'toi'] as const;

export function useNguoiDungHienTai() {
  const queryClient = useQueryClient();
  const query = useQuery<NguoiDungHienTai>({
    queryKey: NGUOI_DUNG_QUERY_KEY,
    queryFn: async () => {
      const data = await goiApi<NguoiDungHienTai>('/xac-thuc/toi', { boQuaHopThoai403: true });
      return {
        ...data,
        hoTen: chuanHoaTenNguoiDung(data.hoTen),
        chucDanh: data.chucDanh ? chuanHoaChucDanh(data.chucDanh) : data.chucDanh,
        vaiTro: data.vaiTro.map((v) => ({
          ...v,
          tenVaiTro: chuanHoaTenVaiTro(v.tenVaiTro, v.maVaiTro),
        })),
      };
    },
    retry: false,
    staleTime: 60_000,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
  });

  const quyenList = query.data?.quyen;

  const coQuyen = useCallback(
    (quyen: MaQuyen | string): boolean => {
      return Boolean(quyenList?.includes(quyen));
    },
    [quyenList],
  );

  const coTatCaQuyen = useCallback(
    (danhSach: ReadonlyArray<MaQuyen | string>): boolean => {
      if (danhSach.length === 0) return true;
      return danhSach.every((q) => Boolean(quyenList?.includes(q)));
    },
    [quyenList],
  );

  const coBatKyQuyen = useCallback(
    (danhSach: ReadonlyArray<MaQuyen | string>): boolean => {
      if (danhSach.length === 0) return true;
      return danhSach.some((q) => Boolean(quyenList?.includes(q)));
    },
    [quyenList],
  );

  const lamMoiQuyen = useCallback(async () => {
    await queryClient.invalidateQueries({ queryKey: NGUOI_DUNG_QUERY_KEY });
    return query.refetch();
  }, [query, queryClient]);

  const cheDoHienThiKhongCoQuyen: CheDoHienThiKhongCoQuyen =
    query.data?.cheDoHienThiKhongCoQuyen ?? CHE_DO_HIEN_THI_KHONG_CO_QUYEN.AN;

  return {
    ...query,
    nguoiDung: query.data ?? null,
    coQuyen,
    coTatCaQuyen,
    coBatKyQuyen,
    cheDoHienThiKhongCoQuyen,
    laCheDoHienKhoa: cheDoHienThiKhongCoQuyen === CHE_DO_HIEN_THI_KHONG_CO_QUYEN.HIEN_KHOA,
    lamMoiQuyen,
  };
}

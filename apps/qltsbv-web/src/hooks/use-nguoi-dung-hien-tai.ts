'use client';

import type { MaQuyen, NguoiDungHienTai } from '@qltsbv/types';
import { useQuery } from '@tanstack/react-query';
import { goiApi } from '@/lib/api-client';

export const NGUOI_DUNG_QUERY_KEY = ['xac-thuc', 'toi'] as const;

export function useNguoiDungHienTai() {
  const query = useQuery<NguoiDungHienTai>({
    queryKey: NGUOI_DUNG_QUERY_KEY,
    queryFn: () => goiApi<NguoiDungHienTai>('/xac-thuc/toi'),
    retry: false,
    staleTime: 60_000,
  });

  const coQuyen = (quyen: MaQuyen | string): boolean => {
    return Boolean(query.data?.quyen.includes(quyen));
  };

  return {
    ...query,
    nguoiDung: query.data ?? null,
    coQuyen,
  };
}

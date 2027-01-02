'use client';

import {
  MA_QUYEN,
  type DanhSachPhieuMuonThietBiCnttResponse,
  type DichVuCnttTongHopDto,
  type GiamSatZabbixTongQuanResponse,
} from '@qltsbv/types';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useMemo } from 'react';
import { useNguoiDungHienTai } from '@/hooks/use-nguoi-dung-hien-tai';
import { goiApi } from '@/lib/api-client';
import { DICH_VU_CNTT_QUERY_KEY } from '@/lib/dich-vu-cntt/api';
import {
  sapXepThongBaoHeThong,
  taoThongBaoTuChoMuon,
  taoThongBaoTuDichVuCntt,
  taoThongBaoTuGiamSat,
  type NhomThongBao,
  type ThongBaoHeThongItem,
} from '@/lib/thong-bao/tong-hop';
import {
  laKhoaStorageThongBao,
  useThongBaoStore,
} from '@/stores/thong-bao.store';

export const THONG_BAO_CHO_MUON_QUERY_KEY = [
  'thiet-bi-cntt-cho-muon',
  'thong-bao-can-chu-y',
] as const;

export const THONG_BAO_GIAM_SAT_QUERY_KEY = [
  'giam-sat',
  'zabbix',
  'tong-quan',
] as const;

const STALE_TIME_MS = 60_000;

export function useThongBaoHeThong() {
  const queryClient = useQueryClient();
  const { nguoiDung, coQuyen } = useNguoiDungHienTai();

  const coQuyenMuon = coQuyen(MA_QUYEN.THIET_BI_CNTT_XEM);
  const coQuyenDichVu = coQuyen(MA_QUYEN.DICH_VU_CNTT_XEM);
  const coQuyenGiamSat = coQuyen(MA_QUYEN.TONG_QUAN_XEM);

  const daDocMap = useThongBaoStore((s) => s.daDocMap);
  const napChoNguoiDung = useThongBaoStore((s) => s.napChoNguoiDung);
  const dongBoTuBoNho = useThongBaoStore((s) => s.dongBoTuBoNho);
  const danhDauDaDoc = useThongBaoStore((s) => s.danhDauDaDoc);
  const danhDauChuaDoc = useThongBaoStore((s) => s.danhDauChuaDoc);
  const danhDauTatCaDaDoc = useThongBaoStore((s) => s.danhDauTatCaDaDoc);

  useEffect(() => {
    napChoNguoiDung(nguoiDung?.id ?? null);
  }, [napChoNguoiDung, nguoiDung?.id]);

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (laKhoaStorageThongBao(e.key)) {
        dongBoTuBoNho();
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [dongBoTuBoNho]);

  const muonQuery = useQuery<DanhSachPhieuMuonThietBiCnttResponse>({
    queryKey: THONG_BAO_CHO_MUON_QUERY_KEY,
    queryFn: () =>
      goiApi<DanhSachPhieuMuonThietBiCnttResponse>(
        '/thiet-bi-cntt/cho-muon?trangThai=DANG_MUON&loaiHan=can_chu_y',
        { boQuaHopThoai403: true },
      ),
    enabled: Boolean(nguoiDung) && coQuyenMuon,
    staleTime: STALE_TIME_MS,
    retry: false,
  });

  const dichVuQuery = useQuery<DichVuCnttTongHopDto>({
    queryKey: DICH_VU_CNTT_QUERY_KEY,
    queryFn: () =>
      goiApi<DichVuCnttTongHopDto>('/dich-vu-cntt/tong-hop', {
        boQuaHopThoai403: true,
      }),
    enabled: Boolean(nguoiDung) && coQuyenDichVu,
    staleTime: STALE_TIME_MS,
    retry: false,
  });

  const giamSatQuery = useQuery<GiamSatZabbixTongQuanResponse>({
    queryKey: THONG_BAO_GIAM_SAT_QUERY_KEY,
    queryFn: () =>
      goiApi<GiamSatZabbixTongQuanResponse>('/giam-sat/zabbix/tong-quan', {
        boQuaHopThoai403: true,
      }),
    enabled: Boolean(nguoiDung) && coQuyenGiamSat,
    staleTime: STALE_TIME_MS,
    retry: false,
  });

  const danhSach = useMemo<ThongBaoHeThongItem[]>(() => {
    const gom: ThongBaoHeThongItem[] = [];
    if (coQuyenMuon && muonQuery.data?.danhSach) {
      gom.push(...taoThongBaoTuChoMuon(muonQuery.data.danhSach));
    }
    if (coQuyenDichVu && dichVuQuery.data) {
      gom.push(...taoThongBaoTuDichVuCntt(dichVuQuery.data));
    }
    if (coQuyenGiamSat && giamSatQuery.data) {
      gom.push(...taoThongBaoTuGiamSat(giamSatQuery.data));
    }
    return sapXepThongBaoHeThong(gom);
  }, [
    coQuyenDichVu,
    coQuyenGiamSat,
    coQuyenMuon,
    dichVuQuery.data,
    giamSatQuery.data,
    muonQuery.data,
  ]);

  const soChuaDoc = useMemo(
    () => danhSach.reduce((acc, item) => (daDocMap[item.id] ? acc : acc + 1), 0),
    [daDocMap, danhSach],
  );

  const soLuongTheoNhom = useMemo<Record<NhomThongBao, number>>(() => {
    const counts: Record<NhomThongBao, number> = {
      'cho-muon': 0,
      'dich-vu': 0,
      'giam-sat': 0,
    };
    for (const item of danhSach) {
      counts[item.nhom] += 1;
    }
    return counts;
  }, [danhSach]);

  const activeQueries = [
    coQuyenMuon ? muonQuery : null,
    coQuyenDichVu ? dichVuQuery : null,
    coQuyenGiamSat ? giamSatQuery : null,
  ].filter((q): q is NonNullable<typeof q> => q !== null);

  const isLoading =
    activeQueries.length > 0 &&
    activeQueries.every((q) => q.isLoading) &&
    danhSach.length === 0;
  const isFetching = activeQueries.some((q) => q.isFetching);
  const isError =
    activeQueries.length > 0 &&
    activeQueries.every((q) => q.isError) &&
    danhSach.length === 0;

  const lamMoi = useCallback(async () => {
    const tasks: Array<Promise<unknown>> = [];
    if (coQuyenMuon) {
      tasks.push(queryClient.invalidateQueries({ queryKey: THONG_BAO_CHO_MUON_QUERY_KEY }));
    }
    if (coQuyenDichVu) {
      tasks.push(queryClient.invalidateQueries({ queryKey: DICH_VU_CNTT_QUERY_KEY }));
    }
    if (coQuyenGiamSat) {
      tasks.push(queryClient.invalidateQueries({ queryKey: THONG_BAO_GIAM_SAT_QUERY_KEY }));
    }
    await Promise.all(tasks);
  }, [coQuyenDichVu, coQuyenGiamSat, coQuyenMuon, queryClient]);

  return {
    danhSach,
    daDocMap,
    soChuaDoc,
    soLuongTheoNhom,
    coQuyenMuon,
    coQuyenDichVu,
    coQuyenGiamSat,
    coItNhatMotNguon: coQuyenMuon || coQuyenDichVu || coQuyenGiamSat,
    isLoading,
    isFetching,
    isError,
    lamMoi,
    danhDauDaDoc,
    danhDauChuaDoc,
    danhDauTatCaDaDoc,
  };
}

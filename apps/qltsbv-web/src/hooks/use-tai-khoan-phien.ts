'use client';

import {
  GIOI_HAN_TAI_KHOAN_SONG_SONG,
  type DanhSachTaiKhoanPhienResponse,
  type KetQuaChuyenTaiKhoan,
  type KetQuaGoTaiKhoan,
  type NguoiDungHienTai,
  type TaiKhoanPhienItem,
} from '@qltsbv/types';
import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query';
import { usePathname, useRouter } from 'next/navigation';
import { useCallback, useState } from 'react';
import { toast } from 'sonner';
import { NGUOI_DUNG_QUERY_KEY } from '@/hooks/use-nguoi-dung-hien-tai';
import { ApiClientError, datLaiTrangThaiPhienApi, goiApi } from '@/lib/api-client';
import { xoaTatCaBanNhapForm } from '@/lib/form-draft';
import {
  DANH_SACH_TRANG_CO_QUYEN,
  timTrangMacDinhChoPhep,
} from '@/lib/phan-quyen';
import {
  chuanHoaChucDanh,
  chuanHoaTenNguoiDung,
  chuanHoaTenVaiTro,
} from '@/lib/thuat-ngu';

export const TAI_KHOAN_PHIEN_QUERY_KEY = ['xac-thuc', 'tai-khoan'] as const;

const KENH_DONG_BO_TAI_KHOAN = 'qltsbv-auth-sync-v1';

export interface SuKienDongBoTaiKhoan {
  loai: 'CHUYEN_TAI_KHOAN' | 'DANG_XUAT';
  nguoiDungId?: string | null;
}

export function chuanHoaNguoiDungHienTai(data: NguoiDungHienTai): NguoiDungHienTai {
  return {
    ...data,
    hoTen: chuanHoaTenNguoiDung(data.hoTen),
    chucDanh: data.chucDanh ? chuanHoaChucDanh(data.chucDanh) : data.chucDanh,
    vaiTro: data.vaiTro.map((v) => ({
      ...v,
      tenVaiTro: chuanHoaTenVaiTro(v.tenVaiTro, v.maVaiTro),
    })),
  };
}

export function chuanHoaDanhSachTaiKhoanPhien(
  danhSach: TaiKhoanPhienItem[],
): TaiKhoanPhienItem[] {
  return danhSach.map((item) => ({
    ...item,
    hoTen: chuanHoaTenNguoiDung(item.hoTen),
  }));
}

export function phatDongBoTaiKhoanLienTab(suKien: SuKienDongBoTaiKhoan): void {
  if (typeof window === 'undefined' || typeof BroadcastChannel === 'undefined') return;
  try {
    const channel = new BroadcastChannel(KENH_DONG_BO_TAI_KHOAN);
    channel.postMessage(suKien);
    channel.close();
  } catch {
    // Bỏ qua nếu trình duyệt hạn chế BroadcastChannel
  }
}

export function dangKyDongBoTaiKhoanLienTab(
  onMessage: (suKien: SuKienDongBoTaiKhoan) => void,
): () => void {
  if (typeof window === 'undefined' || typeof BroadcastChannel === 'undefined') {
    return () => {};
  }
  try {
    const channel = new BroadcastChannel(KENH_DONG_BO_TAI_KHOAN);
    const handler = (event: MessageEvent<unknown>) => {
      const data = event.data;
      if (
        data &&
        typeof data === 'object' &&
        'loai' in data &&
        ((data as SuKienDongBoTaiKhoan).loai === 'CHUYEN_TAI_KHOAN' ||
          (data as SuKienDongBoTaiKhoan).loai === 'DANG_XUAT')
      ) {
        onMessage(data as SuKienDongBoTaiKhoan);
      }
    };
    channel.addEventListener('message', handler);
    return () => {
      channel.removeEventListener('message', handler);
      channel.close();
    };
  } catch {
    return () => {};
  }
}

export function timDuongDanSauChuyenTaiKhoan(
  nguoiDung: NguoiDungHienTai,
  pathnameHienTai: string,
): string | null {
  if (nguoiDung.buocDoiMatKhau) {
    return timTrangMacDinhChoPhep(nguoiDung);
  }
  const sorted = [...DANH_SACH_TRANG_CO_QUYEN].sort(
    (a, b) => b.prefix.length - a.prefix.length,
  );
  const trangHienTai = sorted.find(
    (item) => pathnameHienTai === item.prefix || pathnameHienTai.startsWith(`${item.prefix}/`),
  );
  if (!trangHienTai || trangHienTai.quyenYeuCau.length === 0) {
    return null;
  }
  const duQuyen = trangHienTai.quyenYeuCau.every((q) => nguoiDung.quyen.includes(q));
  if (duQuyen) {
    return null;
  }
  return timTrangMacDinhChoPhep(nguoiDung);
}

export function useTaiKhoanPhien(options?: { enabled?: boolean }) {
  const queryClient = useQueryClient();
  const router = useRouter();
  const pathname = usePathname();
  const [dangChuyenId, setDangChuyenId] = useState<string | null>(null);
  const [dangGoId, setDangGoId] = useState<string | null>(null);

  const query = useQuery<DanhSachTaiKhoanPhienResponse>({
    queryKey: TAI_KHOAN_PHIEN_QUERY_KEY,
    queryFn: async () => {
      const data = await goiApi<DanhSachTaiKhoanPhienResponse>('/xac-thuc/tai-khoan', {
        boQuaHopThoai403: true,
      });
      return {
        danhSach: chuanHoaDanhSachTaiKhoanPhien(data.danhSach ?? []),
        gioiHanToiDa: data.gioiHanToiDa ?? GIOI_HAN_TAI_KHOAN_SONG_SONG,
      };
    },
    enabled: options?.enabled ?? true,
    placeholderData: keepPreviousData,
    staleTime: 30_000,
    retry: false,
  });

  const apDungNguoiDungMoi = useCallback(
    async (
      nguoiDungMoi: NguoiDungHienTai,
      danhSachMoi?: TaiKhoanPhienItem[],
      onHoanTat?: (nd: NguoiDungHienTai) => void,
    ) => {
      const chuanHoa = chuanHoaNguoiDungHienTai(nguoiDungMoi);
      const dichMoi = timDuongDanSauChuyenTaiKhoan(chuanHoa, pathname ?? '/');
      const seDieuHuong = Boolean(dichMoi && dichMoi !== pathname);
      const laQueryNghiepVu = (q: { queryKey: readonly unknown[] }) =>
        q.queryKey[0] !== NGUOI_DUNG_QUERY_KEY[0];

      datLaiTrangThaiPhienApi();
      xoaTatCaBanNhapForm();
      await queryClient.cancelQueries();
      // Giữ lại các query xác thực đang có observer (['xac-thuc', ...]) để không tách rời
      // subscriber React khỏi cache khi cập nhật trực tiếp bằng setQueryData.
      queryClient.removeQueries({
        type: seDieuHuong ? 'all' : 'inactive',
        predicate: laQueryNghiepVu,
      });
      queryClient.getMutationCache().clear();
      queryClient.setQueryData(NGUOI_DUNG_QUERY_KEY, chuanHoa);
      if (danhSachMoi) {
        queryClient.setQueryData<DanhSachTaiKhoanPhienResponse>(
          TAI_KHOAN_PHIEN_QUERY_KEY,
          {
            danhSach: chuanHoaDanhSachTaiKhoanPhien(danhSachMoi),
            gioiHanToiDa: GIOI_HAN_TAI_KHOAN_SONG_SONG,
          },
        );
      } else {
        void queryClient.invalidateQueries({ queryKey: TAI_KHOAN_PHIEN_QUERY_KEY });
      }
      if (!seDieuHuong) {
        void queryClient.resetQueries({
          type: 'active',
          predicate: laQueryNghiepVu,
        });
      }
      phatDongBoTaiKhoanLienTab({ loai: 'CHUYEN_TAI_KHOAN', nguoiDungId: chuanHoa.id });
      onHoanTat?.(chuanHoa);
      if (seDieuHuong && dichMoi) {
        router.replace(dichMoi);
      }
      return chuanHoa;
    },
    [pathname, queryClient, router],
  );

  const chuyenTaiKhoan = useCallback(
    async (
      nguoiDungId: string,
      onHoanTat?: (nd: NguoiDungHienTai) => void,
    ): Promise<boolean> => {
      if (dangChuyenId || dangGoId) return false;
      setDangChuyenId(nguoiDungId);
      try {
        const res = await goiApi<KetQuaChuyenTaiKhoan>('/xac-thuc/tai-khoan/chuyen', {
          method: 'POST',
          body: JSON.stringify({ nguoiDungId }),
          boQuaHopThoai403: true,
        });
        const chuanHoa = await apDungNguoiDungMoi(res.nguoiDung, res.taiKhoan, onHoanTat);
        toast.success(`Đã chuyển sang tài khoản @${chuanHoa.tenDangNhap}.`);
        return true;
      } catch (err) {
        await queryClient.invalidateQueries({ queryKey: TAI_KHOAN_PHIEN_QUERY_KEY });
        toast.error(
          err instanceof ApiClientError
            ? err.message
            : 'Không thể chuyển tài khoản lúc này. Vui lòng thử lại.',
        );
        return false;
      } finally {
        setDangChuyenId(null);
      }
    },
    [apDungNguoiDungMoi, dangChuyenId, dangGoId, queryClient],
  );

  const goTaiKhoan = useCallback(
    async (nguoiDungId: string, tenDangNhap?: string): Promise<boolean> => {
      if (dangChuyenId || dangGoId) return false;
      setDangGoId(nguoiDungId);
      try {
        const res = await goiApi<KetQuaGoTaiKhoan>(
          `/xac-thuc/tai-khoan/${encodeURIComponent(nguoiDungId)}`,
          {
            method: 'DELETE',
            boQuaHopThoai403: true,
          },
        );
        queryClient.setQueryData<DanhSachTaiKhoanPhienResponse>(
          TAI_KHOAN_PHIEN_QUERY_KEY,
          {
            danhSach: chuanHoaDanhSachTaiKhoanPhien(res.taiKhoan),
            gioiHanToiDa: GIOI_HAN_TAI_KHOAN_SONG_SONG,
          },
        );
        toast.success(
          tenDangNhap
            ? `Đã đăng xuất tài khoản @${tenDangNhap}.`
            : 'Đã gỡ tài khoản khỏi trình duyệt.',
        );
        return true;
      } catch (err) {
        toast.error(
          err instanceof ApiClientError
            ? err.message
            : 'Không thể đăng xuất tài khoản phụ. Vui lòng thử lại.',
        );
        return false;
      } finally {
        setDangGoId(null);
      }
    },
    [dangChuyenId, dangGoId, queryClient],
  );

  const danhSach = query.data?.danhSach ?? [];
  const gioiHanToiDa = query.data?.gioiHanToiDa ?? GIOI_HAN_TAI_KHOAN_SONG_SONG;
  const daDatGioiHan = danhSach.length >= gioiHanToiDa;
  const soTaiKhoanKhac = danhSach.filter((item) => !item.laHienTai).length;

  return {
    ...query,
    danhSach,
    gioiHanToiDa,
    daDatGioiHan,
    soTaiKhoanKhac,
    dangChuyenId,
    dangGoId,
    dangXuLyBatKy: Boolean(dangChuyenId || dangGoId),
    apDungNguoiDungMoi,
    chuyenTaiKhoan,
    goTaiKhoan,
  };
}

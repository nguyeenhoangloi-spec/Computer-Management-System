'use client';

import {
  MA_QUYEN,
  NHAN_TRANG_THAI_TAI_SAN,
  type DanhSachThietBiCnttResponse,
  type DichVuCnttTongHopDto,
  type GiamSatZabbixTongQuanResponse,
  type KhoaPhongNode,
  type MayTinhListItem,
  type NhatKyHoatDongItem,
  type PaginatedResponse,
  type TrangThaiTaiSan,
} from '@qltsbv/types';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useMemo, useState } from 'react';
import { goiApi } from '@/lib/api-client';
import { DICH_VU_CNTT_QUERY_KEY } from '@/lib/dich-vu-cntt/api';
import { boGhiChuNgoac, dinhDangNgayGio, dinhDangSo } from '@/lib/format';
import {
  chuanHoaTenNguoiDung,
  chuanHoaTenVaiTro,
  layNhanHanhDongNhatKy,
} from '@/lib/thuat-ngu';

export type LoaiKetQuaTimKiem =
  | 'may-tinh'
  | 'thiet-bi-cntt'
  | 'tai-san'
  | 'khoa-phong'
  | 'vi-tri'
  | 'nhom-tai-san'
  | 'dich-vu-cntt'
  | 'giam-sat'
  | 'nguoi-dung'
  | 'vai-tro'
  | 'nhat-ky';

export interface KetQuaTimKiemTrucTiep {
  readonly id: string;
  readonly loai: LoaiKetQuaTimKiem;
  readonly nhom: string;
  readonly nhan: string;
  readonly moTa?: string;
  readonly nhanPhu?: string;
  readonly hanhDong:
    | { readonly loai: 'direct'; readonly href: string }
    | { readonly loai: 'omni'; readonly duongDan: string; readonly tuKhoa: string };
}

interface TaiSanTimKiemRow {
  id: string;
  maTaiSan: string;
  tenTaiSan: string;
  serialNumber: string | null;
  nguoiSuDung: string | null;
  trangThai: TrangThaiTaiSan;
  nhomTaiSan: { id: string; tenNhom: string; laMayTinh: boolean };
  khoaPhong: { id: string; tenKhoaPhong: string };
  mayTinh: { id: string } | null;
}

interface ViTriTimKiemRow {
  id: string;
  maViTri: string;
  tenViTri: string;
  phongLamViec: {
    id: string;
    maPhong: string;
    tenPhong: string;
    khoaPhong: { id: string; maKhoaPhong: string; tenKhoaPhong: string };
    tang: { id: string; tenTang: string } | null;
  };
  _count: { taiSan: number };
}

interface NhomTaiSanTimKiemRow {
  id: string;
  maNhom: string;
  tenNhom: string;
  moTa: string | null;
  _count: { taiSan: number };
}

interface NguoiDungTimKiemRow {
  id: string;
  tenDangNhap: string;
  hoTen: string;
  email: string;
  chucDanh: string | null;
  daKhoa: boolean;
  vaiTro: Array<{ id: string; maVaiTro: string; tenVaiTro: string }>;
}

interface VaiTroTimKiemRow {
  id: string;
  maVaiTro: string;
  tenVaiTro: string;
  moTa: string | null;
  soNguoiDung: number;
}

interface KetQuaServerTimKiem {
  mayTinh: MayTinhListItem[];
  thietBiCntt: DanhSachThietBiCnttResponse['danhSach'];
  taiSan: TaiSanTimKiemRow[];
  nguoiDung: NguoiDungTimKiemRow[];
  nhatKy: NhatKyHoatDongItem[];
}

const KET_QUA_SERVER_RONG: KetQuaServerTimKiem = {
  mayTinh: [],
  thietBiCntt: [],
  taiSan: [],
  nguoiDung: [],
  nhatKy: [],
};

function boDauTimKiem(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .toLowerCase();
}

function khopTatCaTu(vanBan: string, cacTu: readonly string[]): boolean {
  if (cacTu.length === 0) return false;
  const chuan = boDauTimKiem(vanBan);
  return cacTu.every((tu) => chuan.includes(tu));
}

function ghepMoTa(parts: Array<string | null | undefined>): string | undefined {
  const sach = parts
    .map((p) => (p ?? '').trim())
    .filter(Boolean);
  return sach.length > 0 ? sach.join(' · ') : undefined;
}

export interface UseTimKiemToanHeThongParams {
  enabled: boolean;
  tuKhoa: string;
  coQuyen: (maQuyen?: string) => boolean;
}

export interface UseTimKiemToanHeThongResult {
  ketQua: KetQuaTimKiemTrucTiep[];
  dangTai: boolean;
}

const DEBOUNCE_MS = 180;
const SERVER_TIMEOUT_MS = 8_000;

export function useTimKiemToanHeThong({
  enabled,
  tuKhoa,
  coQuyen,
}: UseTimKiemToanHeThongParams): UseTimKiemToanHeThongResult {
  const queryClient = useQueryClient();
  const qTrim = enabled ? tuKhoa.trim() : '';
  const [qDebounced, setQDebounced] = useState('');

  useEffect(() => {
    if (!enabled || qTrim.length < 2) {
      return;
    }
    const timer = window.setTimeout(() => {
      setQDebounced(qTrim);
    }, DEBOUNCE_MS);
    return () => window.clearTimeout(timer);
  }, [enabled, qTrim]);

  const tuKhoaServer = enabled && qTrim.length >= 2 ? qDebounced : '';
  const kichHoatDanhMuc = enabled && qTrim.length >= 1;

  const quyenMayTinh = coQuyen(MA_QUYEN.MAY_TINH_XEM);
  const quyenTaiSan = coQuyen(MA_QUYEN.TAI_SAN_XEM);
  const quyenThietBi = coQuyen(MA_QUYEN.THIET_BI_CNTT_XEM);
  const quyenKhoaPhong = coQuyen(MA_QUYEN.KHOA_PHONG_XEM);
  const quyenDichVu = coQuyen(MA_QUYEN.DICH_VU_CNTT_XEM);
  const quyenGiamSat = coQuyen(MA_QUYEN.TONG_QUAN_XEM);
  const quyenNguoiDung = coQuyen(MA_QUYEN.NGUOI_DUNG_QUAN_LY);
  const quyenVaiTro = coQuyen(MA_QUYEN.VAI_TRO_QUAN_LY);
  const quyenNhatKy = coQuyen(MA_QUYEN.NHAT_KY_XEM);

  // 1. Tìm kiếm phía máy chủ (chỉ chạy khi >= 2 ký tự, hủy yêu cầu cũ qua AbortSignal)
  const serverQuery = useQuery<KetQuaServerTimKiem>({
    queryKey: [
      'omni-search-server',
      tuKhoaServer,
      quyenMayTinh,
      quyenThietBi,
      quyenTaiSan,
      quyenNguoiDung,
      quyenNhatKy,
    ],
    enabled: Boolean(tuKhoaServer),
    staleTime: 20_000,
    retry: 0,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    queryFn: async ({ signal }) => {
      const encoded = encodeURIComponent(tuKhoaServer);
      const opts = { signal, boQuaHopThoai403: true, timeoutMs: SERVER_TIMEOUT_MS } as const;

      const [mayRes, tbRes, tsRes, ndRes, nkRes] = await Promise.allSettled([
        quyenMayTinh
          ? goiApi<PaginatedResponse<MayTinhListItem>>(
              `/may-tinh?timKiem=${encoded}&trang=1&kichThuocTrang=5`,
              opts,
            )
          : Promise.resolve(null),
        quyenThietBi
          ? goiApi<DanhSachThietBiCnttResponse>(`/thiet-bi-cntt?timKiem=${encoded}`, opts)
          : Promise.resolve(null),
        quyenTaiSan
          ? goiApi<PaginatedResponse<TaiSanTimKiemRow>>(
              `/tai-san?timKiem=${encoded}&trang=1&kichThuocTrang=5`,
              opts,
            )
          : Promise.resolve(null),
        quyenNguoiDung
          ? goiApi<PaginatedResponse<NguoiDungTimKiemRow>>(
              `/nguoi-dung?timKiem=${encoded}&trang=1&kichThuocTrang=4`,
              opts,
            )
          : Promise.resolve(null),
        quyenNhatKy
          ? goiApi<PaginatedResponse<NhatKyHoatDongItem>>(
              `/nhat-ky?timKiem=${encoded}&trang=1&kichThuocTrang=4`,
              opts,
            )
          : Promise.resolve(null),
      ]);

      return {
        mayTinh: mayRes.status === 'fulfilled' && mayRes.value ? mayRes.value.danhSach : [],
        thietBiCntt:
          tbRes.status === 'fulfilled' && tbRes.value ? tbRes.value.danhSach.slice(0, 4) : [],
        taiSan: tsRes.status === 'fulfilled' && tsRes.value ? tsRes.value.danhSach : [],
        nguoiDung: ndRes.status === 'fulfilled' && ndRes.value ? ndRes.value.danhSach : [],
        nhatKy: nkRes.status === 'fulfilled' && nkRes.value ? nkRes.value.danhSach : [],
      };
    },
  });

  // 2. Các danh mục dùng chung (chia sẻ queryKey với trang đích, chỉ nạp 1 lần khi người dùng gõ tìm)
  const khoaPhongQuery = useQuery<KhoaPhongNode[]>({
    queryKey: ['khoa-phong', 'list'],
    queryFn: ({ signal }) =>
      goiApi<KhoaPhongNode[]>('/khoa-phong', {
        signal,
        boQuaHopThoai403: true,
        timeoutMs: SERVER_TIMEOUT_MS,
      }),
    enabled: kichHoatDanhMuc && quyenKhoaPhong,
    staleTime: 60_000,
    retry: 0,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });

  const viTriQuery = useQuery<ViTriTimKiemRow[]>({
    queryKey: ['vi-tri', 'list'],
    queryFn: ({ signal }) =>
      goiApi<ViTriTimKiemRow[]>('/vi-tri', {
        signal,
        boQuaHopThoai403: true,
        timeoutMs: SERVER_TIMEOUT_MS,
      }),
    enabled: kichHoatDanhMuc && quyenKhoaPhong,
    staleTime: 60_000,
    retry: 0,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });

  const nhomTaiSanQuery = useQuery<NhomTaiSanTimKiemRow[]>({
    queryKey: ['tai-san', 'nhom'],
    queryFn: ({ signal }) =>
      goiApi<NhomTaiSanTimKiemRow[]>('/tai-san/nhom', {
        signal,
        boQuaHopThoai403: true,
        timeoutMs: SERVER_TIMEOUT_MS,
      }),
    enabled: kichHoatDanhMuc && quyenTaiSan,
    staleTime: 60_000,
    retry: 0,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });

  const vaiTroQuery = useQuery<VaiTroTimKiemRow[]>({
    queryKey: ['vai-tro', 'list'],
    queryFn: ({ signal }) =>
      goiApi<VaiTroTimKiemRow[]>('/vai-tro', {
        signal,
        boQuaHopThoai403: true,
        timeoutMs: SERVER_TIMEOUT_MS,
      }),
    enabled: kichHoatDanhMuc && quyenVaiTro,
    staleTime: 60_000,
    retry: 0,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });

  const dichVuCache = kichHoatDanhMuc && quyenDichVu
    ? queryClient.getQueryData<DichVuCnttTongHopDto>(DICH_VU_CNTT_QUERY_KEY)
    : undefined;

  const giamSatCache = kichHoatDanhMuc && quyenGiamSat
    ? queryClient.getQueryData<GiamSatZabbixTongQuanResponse>(['giam-sat', 'zabbix', 'tong-quan'])
    : undefined;
  const danhSachHostGiamSat = giamSatCache?.danhSachHost;

  const serverData =
    tuKhoaServer && qTrim === qDebounced
      ? (serverQuery.data ?? KET_QUA_SERVER_RONG)
      : KET_QUA_SERVER_RONG;

  const ketQua = useMemo<KetQuaTimKiemTrucTiep[]>(() => {
    if (!kichHoatDanhMuc) return [];
    const cacTu = boDauTimKiem(qTrim).split(/\s+/).filter(Boolean);
    if (cacTu.length === 0) return [];

    const out: KetQuaTimKiemTrucTiep[] = [];
    const mayTinhIds = new Set<string>();

    // Máy tính
    for (const m of serverData.mayTinh.slice(0, 5)) {
      mayTinhIds.add(m.id);
      const tenKhoa = boGhiChuNgoac(m.tenKhoaPhong);
      out.push({
        id: `live-may-${m.id}`,
        loai: 'may-tinh',
        nhom: 'Máy tính',
        nhan: `${m.maTaiSan} · ${m.tenMay}`,
        moTa: ghepMoTa([tenKhoa, m.hostname, m.ipChinh, m.nguoiSuDung]),
        nhanPhu: NHAN_TRANG_THAI_TAI_SAN[m.trangThai],
        hanhDong: { loai: 'direct', href: `/may-tinh/${m.id}` },
      });
    }

    // Thiết bị CNTT
    for (const tb of serverData.thietBiCntt.slice(0, 4)) {
      out.push({
        id: `live-tb-${tb.id}`,
        loai: 'thiet-bi-cntt',
        nhom: 'Thiết bị CNTT',
        nhan: tb.tenThietBi,
        moTa: ghepMoTa([tb.hangSanXuat, tb.model, tb.serialNumber, tb.nguoiPhuTrach]),
        nhanPhu: `SL ${dinhDangSo(tb.soLuongThucTe ?? tb.soLuongBanGiao)}`,
        hanhDong: { loai: 'omni', duongDan: '/thiet-bi-cntt', tuKhoa: tb.tenThietBi },
      });
    }

    // Tài sản khác (loại trùng máy tính đã hiển thị)
    let demTaiSan = 0;
    for (const ts of serverData.taiSan) {
      if (ts.mayTinh?.id && mayTinhIds.has(ts.mayTinh.id)) continue;
      if (demTaiSan >= 4) break;
      demTaiSan += 1;
      const tenKhoa = boGhiChuNgoac(ts.khoaPhong.tenKhoaPhong);
      out.push({
        id: `live-ts-${ts.id}`,
        loai: 'tai-san',
        nhom: 'Tài sản',
        nhan: `${ts.maTaiSan} · ${ts.tenTaiSan}`,
        moTa: ghepMoTa([ts.nhomTaiSan.tenNhom, tenKhoa, ts.nguoiSuDung]),
        nhanPhu: NHAN_TRANG_THAI_TAI_SAN[ts.trangThai],
        hanhDong:
          ts.mayTinh?.id && quyenMayTinh
            ? { loai: 'direct', href: `/may-tinh/${ts.mayTinh.id}` }
            : { loai: 'omni', duongDan: '/tai-san', tuKhoa: ts.maTaiSan },
      });
    }

    // Khoa phòng
    if (khoaPhongQuery.data) {
      let demKhoa = 0;
      for (const kp of khoaPhongQuery.data) {
        const tenSach = boGhiChuNgoac(kp.tenKhoaPhong);
        const chuoiTim = `${kp.maKhoaPhong} ${kp.tenKhoaPhong} ${kp.tenTang ?? ''} ${kp.tenToaNha ?? ''} ${kp.truongKhoa ?? ''}`;
        if (!khopTatCaTu(chuoiTim, cacTu)) continue;
        if (demKhoa >= 4) break;
        demKhoa += 1;
        out.push({
          id: `live-kp-${kp.id}`,
          loai: 'khoa-phong',
          nhom: 'Khoa phòng',
          nhan: tenSach,
          moTa: ghepMoTa([kp.maKhoaPhong, kp.tenTang, kp.truongKhoa]),
          nhanPhu: `${dinhDangSo(kp.tongMayTinh)} máy`,
          hanhDong: {
            loai: 'direct',
            href: quyenMayTinh
              ? `/khoa-phong?cheDo=cay&khoaCay=${encodeURIComponent(kp.id)}`
              : '/khoa-phong?cheDo=bang',
          },
        });
      }
    }

    // Vị trí / Phòng làm việc
    if (viTriQuery.data) {
      let demViTri = 0;
      for (const vt of viTriQuery.data) {
        const tenPhong = boGhiChuNgoac(vt.phongLamViec.tenPhong);
        const tenViTri = boGhiChuNgoac(vt.tenViTri);
        const tenKhoa = boGhiChuNgoac(vt.phongLamViec.khoaPhong.tenKhoaPhong);
        const tenTang = vt.phongLamViec.tang?.tenTang ?? '';
        const chuoiTim = `${vt.maViTri} ${vt.tenViTri} ${vt.phongLamViec.maPhong} ${vt.phongLamViec.tenPhong} ${tenKhoa} ${tenTang}`;
        if (!khopTatCaTu(chuoiTim, cacTu)) continue;
        if (demViTri >= 4) break;
        demViTri += 1;
        const tieuDe =
          tenViTri && boDauTimKiem(tenViTri) !== boDauTimKiem(tenPhong)
            ? `${tenPhong} · ${tenViTri}`
            : tenPhong || tenViTri;
        out.push({
          id: `live-vt-${vt.id}`,
          loai: 'vi-tri',
          nhom: 'Vị trí',
          nhan: tieuDe,
          moTa: ghepMoTa([tenKhoa, tenTang, vt.maViTri]),
          nhanPhu: `${dinhDangSo(vt._count.taiSan)} thiết bị`,
          hanhDong: { loai: 'direct', href: `/vi-tri?viTri=${encodeURIComponent(vt.id)}` },
        });
      }
    }

    // Dịch vụ CNTT (đọc từ cache nếu người dùng đã truy cập phân hệ — không hiển thị số CCCD thô)
    if (dichVuCache) {
      let demDichVu = 0;
      for (const nv of dichVuCache.nhanVien) {
        if (demDichVu >= 3) break;
        const thongTinDv = Object.values(nv.dichVu)
          .map((d) => `${d.thongTinQuanLy} ${d.chiTietPhu ?? ''}`)
          .join(' ');
        const chuoiTim = `${nv.maNhanVien} ${nv.hoTen} ${nv.khoaPhong} ${nv.chucDanh} ${nv.emailCaNhan ?? ''} ${thongTinDv}`;
        if (!khopTatCaTu(chuoiTim, cacTu)) continue;
        demDichVu += 1;
        out.push({
          id: `live-dv-nv-${nv.id}`,
          loai: 'dich-vu-cntt',
          nhom: 'Dịch vụ CNTT',
          nhan: nv.hoTen,
          moTa: ghepMoTa([nv.maNhanVien, boGhiChuNgoac(nv.khoaPhong), nv.chucDanh]),
          nhanPhu: 'Nhân viên',
          hanhDong: { loai: 'omni', duongDan: '/dich-vu-cntt', tuKhoa: nv.hoTen },
        });
      }
      for (const dv of dichVuCache.dichVuHeThong) {
        if (demDichVu >= 5) break;
        const chuoiTim = `${dv.tenDoiTuong} ${dv.donViSuDung} ${dv.thongTinQuanLy} ${dv.chiTietPhu ?? ''} ${dv.nguoiPhuTrach}`;
        if (!khopTatCaTu(chuoiTim, cacTu)) continue;
        demDichVu += 1;
        out.push({
          id: `live-dv-ht-${dv.id}`,
          loai: 'dich-vu-cntt',
          nhom: 'Dịch vụ CNTT',
          nhan: dv.tenDoiTuong,
          moTa: ghepMoTa([boGhiChuNgoac(dv.donViSuDung), dv.thongTinQuanLy, dv.nguoiPhuTrach]),
          nhanPhu: 'Hệ thống',
          hanhDong: { loai: 'omni', duongDan: '/dich-vu-cntt', tuKhoa: dv.tenDoiTuong },
        });
      }
    }

    // Nhóm tài sản
    if (nhomTaiSanQuery.data) {
      let demNhom = 0;
      for (const nhom of nhomTaiSanQuery.data) {
        const chuoiTim = `${nhom.maNhom} ${nhom.tenNhom} ${nhom.moTa ?? ''}`;
        if (!khopTatCaTu(chuoiTim, cacTu)) continue;
        if (demNhom >= 3) break;
        demNhom += 1;
        out.push({
          id: `live-nhom-${nhom.id}`,
          loai: 'nhom-tai-san',
          nhom: 'Nhóm tài sản',
          nhan: nhom.tenNhom,
          moTa: ghepMoTa([nhom.maNhom, nhom.moTa]),
          nhanPhu: `${dinhDangSo(nhom._count.taiSan)} tài sản`,
          hanhDong: { loai: 'direct', href: '/nhom-tai-san' },
        });
      }
    }

    // Giám sát Zabbix (đọc tức thì từ cache nếu đã nạp)
    if (danhSachHostGiamSat) {
      let demHost = 0;
      for (const host of danhSachHostGiamSat) {
        const chuoiTim = `${host.ten} ${host.maHost} ${host.ip ?? ''} ${host.heDieuHanh ?? ''} ${host.nhom.join(' ')}`;
        if (!khopTatCaTu(chuoiTim, cacTu)) continue;
        if (demHost >= 3) break;
        demHost += 1;
        out.push({
          id: `live-host-${host.id}`,
          loai: 'giam-sat',
          nhom: 'Giám sát',
          nhan: host.ten,
          moTa: ghepMoTa([host.ip, host.maHost, host.heDieuHanh]),
          nhanPhu: host.trangThai === 'HOAT_DONG' ? 'Trực tuyến' : 'Cảnh báo',
          hanhDong: { loai: 'omni', duongDan: '/giam-sat', tuKhoa: host.ten },
        });
      }
    }

    // Tài khoản
    for (const nd of serverData.nguoiDung.slice(0, 4)) {
      const vaiTroText = nd.vaiTro
        .map((vt) => chuanHoaTenVaiTro(vt.tenVaiTro, vt.maVaiTro))
        .join(', ');
      out.push({
        id: `live-nd-${nd.id}`,
        loai: 'nguoi-dung',
        nhom: 'Tài khoản',
        nhan: `${chuanHoaTenNguoiDung(nd.hoTen)} (@${nd.tenDangNhap})`,
        moTa: ghepMoTa([vaiTroText, nd.chucDanh, nd.email]),
        nhanPhu: nd.daKhoa ? 'Đã khóa' : undefined,
        hanhDong: { loai: 'omni', duongDan: '/quan-tri/nguoi-dung', tuKhoa: nd.tenDangNhap },
      });
    }

    // Vai trò
    if (vaiTroQuery.data) {
      let demVt = 0;
      for (const vt of vaiTroQuery.data) {
        const tenChuan = chuanHoaTenVaiTro(vt.tenVaiTro, vt.maVaiTro);
        const chuoiTim = `${vt.maVaiTro} ${vt.tenVaiTro} ${tenChuan} ${vt.moTa ?? ''}`;
        if (!khopTatCaTu(chuoiTim, cacTu)) continue;
        if (demVt >= 3) break;
        demVt += 1;
        out.push({
          id: `live-vaitro-${vt.id}`,
          loai: 'vai-tro',
          nhom: 'Vai trò',
          nhan: tenChuan,
          moTa: ghepMoTa([vt.maVaiTro, vt.moTa]),
          nhanPhu: `${dinhDangSo(vt.soNguoiDung)} tài khoản`,
          hanhDong: { loai: 'direct', href: '/quan-tri/vai-tro' },
        });
      }
    }

    // Nhật ký
    for (const nk of serverData.nhatKy.slice(0, 3)) {
      out.push({
        id: `live-nk-${nk.id}`,
        loai: 'nhat-ky',
        nhom: 'Nhật ký',
        nhan: layNhanHanhDongNhatKy(nk.hanhDong),
        moTa: ghepMoTa([
          chuanHoaTenNguoiDung(nk.tenNguoiThucHien),
          nk.doiTuong,
          dinhDangNgayGio(nk.ngayTao),
        ]),
        hanhDong: { loai: 'omni', duongDan: '/quan-tri/nhat-ky', tuKhoa: qTrim },
      });
    }

    return out;
  }, [
    danhSachHostGiamSat,
    dichVuCache,
    khoaPhongQuery.data,
    kichHoatDanhMuc,
    nhomTaiSanQuery.data,
    qTrim,
    quyenMayTinh,
    serverData,
    vaiTroQuery.data,
    viTriQuery.data,
  ]);

  const dangChoDebounce = enabled && qTrim.length >= 2 && qTrim !== qDebounced;
  const dangTai =
    kichHoatDanhMuc &&
    (dangChoDebounce ||
      (Boolean(tuKhoaServer) && serverQuery.isFetching) ||
      khoaPhongQuery.isLoading ||
      viTriQuery.isLoading ||
      nhomTaiSanQuery.isLoading ||
      vaiTroQuery.isLoading);

  return { ketQua, dangTai };
}

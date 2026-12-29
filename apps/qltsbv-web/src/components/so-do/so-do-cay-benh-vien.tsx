'use client';

import {
  MA_QUYEN,
  type KhoaPhongNode,
  type MayTinhChiTiet,
  type MayTinhListItem,
  type PaginatedResponse,
} from '@qltsbv/types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import {
  memo,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
} from 'react';
import { createPortal } from 'react-dom';
import { toast } from 'sonner';
import {
  Cube3D,
  Edit,
  Eye,
  Filter,
  LayoutGrid,
  List,
  Maximize2,
  MoreHorizontal,
  MoreVertical,
  Plus,
  Search,
  Trash2,
} from '@/components/icons/qltsbv-icons';
import {
  MobileFloatingFab,
  MobileTopPillActions,
  MobileTopPillButton,
  useMobileHeaderDrill,
  useMobileHeaderSearch,
} from '@/components/layout/mobile-header-slot';
import { MayTinhChiTietDialog } from '@/components/may-tinh/may-tinh-chi-tiet-dialog';
import {
  MayTinhFormDialog,
  type ViTriLuaChon,
} from '@/components/may-tinh/may-tinh-form-dialog';
import {
  MA_KHOA_AN_TREN_MO_HINH,
  MO_TA_TANG_3D,
  THU_TU_KHU_NGOAI,
  layThuTuTangChuan,
} from '@/components/so-do/bo-cuc-khong-gian-3d';
import {
  ICON_MAY_TINH_MINI,
  ICON_MAY_TINH_SO_DO,
  layIconKhoaPhong,
} from '@/components/so-do/icon-khoa-phong';
import { TrangThaiChuaCoMayTinh } from '@/components/so-do/trang-thai-chua-co-may-tinh';
import { ConfirmDestructiveDialog } from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { NavIconButton } from '@/components/ui/nav-icon-button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogScrollEdge,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  SoDoCayPhongSkeleton,
  SoDoCayTangSkeleton,
} from '@/components/so-do/so-do-skeleton';
import { EmptyState, ErrorState } from '@/components/ui/empty-error-state';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { FormActions, FormField, FormSection } from '@/components/ui/form-section';
import { Input } from '@/components/ui/input';
import { MacSearchInput } from '@/components/ui/mac-search-input';
import { MacSelect } from '@/components/ui/mac-select';
import {
  MacSegmentedControl,
  MacTabStage,
} from '@/components/ui/segmented-control';
import {
  chayHieuUngVaoTab,
  danhDauDaDanDungTab,
  huyHieuUngTab,
  layCheDoChuyenDongTab,
} from '@/components/ui/tab-transition-stage';
import { MobileBottomSheet } from '@/components/ui/mobile-bottom-sheet';
import { StatusBadge } from '@/components/ui/status-badge';
import { TableClearFilterButton, TableFilterButton, TableFilterField, TableToolbar } from '@/components/ui/table-toolbar';
import { useHangDoiEchoUrl } from '@/hooks/use-dong-bo-url-lac-quan';
import { useNguoiDungHienTai } from '@/hooks/use-nguoi-dung-hien-tai';
import { goiApi } from '@/lib/api-client';
import { boGhiChuNgoac, dinhDangSo } from '@/lib/format';
import {
  coOverlayDangMo,
  dangNhapLieu,
  laPhimTatBiChan,
} from '@/lib/keyboard-shortcuts';
import {
  danhDauHuongDieuHuong,
  dayUrlAnToan,
  luiVeHoacDieuHuong,
  taoUrlTuQuery,
  thayTheUrlAnToan,
} from '@/lib/lich-su-dieu-huong';
import {
  boDauTimKiem,
  giaiMaLocKhoaVaTang,
  layNhomKhoaTheoMaDonVi,
  taoTuyChonLocKhoa,
} from '@/lib/nhom-khoa-nhieu-tang';
import { cn } from '@/lib/utils';

export interface CoSoTreeNode {
  id: string;
  tenCoSo: string;
  toaNha: Array<{
    id: string;
    tenToaNha: string;
    tang: Array<{
      id: string;
      tenTang: string;
      thuTu: number;
      khoaPhong: Array<{
        id: string;
        maKhoaPhong: string;
        tenKhoaPhong: string;
        _count: { taiSan: number };
        phongLamViec: Array<{
          id: string;
          tenPhong: string;
          viTri: Array<{ id: string; tenViTri: string; _count: { taiSan: number } }>;
        }>;
      }>;
    }>;
  }>;
}

type MucTieuXoa =
  | { loai: 'may'; mayTinh: { id: string; tenMay: string } }
  | { loai: 'phong'; phongId: string; tenPhong: string; soLuong: number }
  | { loai: 'khoa'; khoaId: string; tenKhoa: string; soLuong: number };

interface KhoaPhangTrongCay {
  id: string;
  maKhoaPhong: string;
  tenKhoaPhong: string;
  tenToaNha: string;
  tenTang: string;
  thuTuTang: number;
  tongMayTinh: number;
  phongLamViec: Array<{
    id: string;
    tenPhong: string;
    viTri: Array<{ id: string; tenViTri: string; _count: { taiSan: number } }>;
  }>;
}

interface TangTrongCay {
  id: string;
  toaNhaId: string;
  tenTang: string;
  thuTu: number;
  khoaList: KhoaPhangTrongCay[];
}

export interface TrangThaiChuyenKhoaSoDo {
  dangXemKhoa: boolean;
  cheDoChuyen: 'none' | 'entering' | 'returning';
  scrollOffset: number;
}

interface SoDoCayBenhVienProps {
  onKhoaChonChange?: (dangChon: boolean) => void;
  onTrangThaiChuyenKhoaChange?: (state: TrangThaiChuyenKhoaSoDo) => void;
  stage1El?: HTMLElement | null;
  stage2Host?: HTMLElement | null;
  boHieuUngVaoBanDau?: boolean;
  dangHienThi?: boolean;
  anNutThemKhoa?: boolean;
  onDangKyMoThemKhoa?: (fn: (() => void) | null) => void;
}

interface SoDoCayNoiDungProps extends SoDoCayBenhVienProps {
  urlTangLoc: string;
  urlKhoaLoc: string;
  urlKhoaCay: string | null;
  urlPhongLoc: string;
  urlCheDo: string | null;
}

/** Lớp vỏ mỏng cách ly useSearchParams để khi Sơ đồ tầng đang ẩn nền (người dùng ở Mô hình 3D), đổi URL 3D không làm re-render 1,700 dòng Sơ đồ tầng */
export const SoDoCayBenhVien = memo(function SoDoCayBenhVien(props: SoDoCayBenhVienProps = {}) {
  const searchParams = useSearchParams();
  const dangHienThi = props.dangHienThi ?? true;
  const rawTangLoc = searchParams.get('tangLoc') ?? 'tat-ca';
  const rawKhoaLoc = searchParams.get('khoaLoc') ?? '';
  const rawKhoaCay = searchParams.get('khoaCay');
  const rawPhongLoc = searchParams.get('phongLoc') ?? 'tat-ca';
  const rawCheDo = searchParams.get('cheDo');

  const [lastVisibleParams, setLastVisibleParams] = useState({
    urlTangLoc: rawTangLoc,
    urlKhoaLoc: rawKhoaLoc,
    urlKhoaCay: rawKhoaCay,
    urlPhongLoc: rawPhongLoc,
    urlCheDo: rawCheDo,
  });

  if (
    dangHienThi &&
    (lastVisibleParams.urlTangLoc !== rawTangLoc ||
      lastVisibleParams.urlKhoaLoc !== rawKhoaLoc ||
      lastVisibleParams.urlKhoaCay !== rawKhoaCay ||
      lastVisibleParams.urlPhongLoc !== rawPhongLoc ||
      lastVisibleParams.urlCheDo !== rawCheDo)
  ) {
    setLastVisibleParams({
      urlTangLoc: rawTangLoc,
      urlKhoaLoc: rawKhoaLoc,
      urlKhoaCay: rawKhoaCay,
      urlPhongLoc: rawPhongLoc,
      urlCheDo: rawCheDo,
    });
  }

  return (
    <SoDoCayBenhVienNoiDung
      {...props}
      dangHienThi={dangHienThi}
      urlTangLoc={dangHienThi ? rawTangLoc : lastVisibleParams.urlTangLoc}
      urlKhoaLoc={dangHienThi ? rawKhoaLoc : lastVisibleParams.urlKhoaLoc}
      urlKhoaCay={dangHienThi ? rawKhoaCay : lastVisibleParams.urlKhoaCay}
      urlPhongLoc={dangHienThi ? rawPhongLoc : lastVisibleParams.urlPhongLoc}
      urlCheDo={dangHienThi ? rawCheDo : lastVisibleParams.urlCheDo}
    />
  );
});

const SoDoCayBenhVienNoiDung = memo(function SoDoCayBenhVienNoiDung({
  onKhoaChonChange,
  onTrangThaiChuyenKhoaChange,
  stage1El = null,
  stage2Host = null,
  boHieuUngVaoBanDau = false,
  dangHienThi = true,
  anNutThemKhoa = false,
  onDangKyMoThemKhoa,
  urlTangLoc,
  urlKhoaLoc,
  urlKhoaCay,
  urlPhongLoc,
  urlCheDo,
}: SoDoCayNoiDungProps) {
  const { coQuyen } = useNguoiDungHienTai();
  const queryClient = useQueryClient();
  const router = useRouter();
  const pathname = usePathname();

  const coTheThemMay = coQuyen(MA_QUYEN.TAI_SAN_THEM);
  const coTheSuaMay = coQuyen(MA_QUYEN.MAY_TINH_CAP_NHAT);
  const coTheXoaMay = coQuyen(MA_QUYEN.TAI_SAN_LUU_TRU);
  const coTheQuanLyPhong = coQuyen(MA_QUYEN.KHOA_PHONG_QUAN_LY);

  const [tangThuTuLoc, setTangThuTuLoc] = useState<string>(urlTangLoc);
  const [khoaLoc, setKhoaLoc] = useState<string>(urlKhoaLoc);
  const [tuKhoaKhoa, setTuKhoaKhoa] = useState('');
  const [khoaDangChonId, setKhoaDangChonId] = useState<string | null>(urlKhoaCay);
  const [huongChuyen, setHuongChuyen] = useState<'idle' | 'forward' | 'back'>('idle');
  const [phongLocId, setPhongLocId] = useState<string>(urlPhongLoc);
  const [boCucPhong, setBoCucPhong] = useState<'ngang' | 'doc'>('ngang');
  const [tuKhoaMay, setTuKhoaMay] = useState('');
  const [moLocKhoaMobile, setMoLocKhoaMobile] = useState(false);
  const [moLocKhoaDesktop, setMoLocKhoaDesktop] = useState(false);
  const [moLocPhong, setMoLocPhong] = useState(false);
  const [moLocPhongMobile, setMoLocPhongMobile] = useState(false);

  const taoUrlKeySoDo = useCallback(
    (next: { tangLoc?: string; khoaLoc?: string; khoaCay?: string | null; phongLoc?: string }) => {
      const tLoc = next.tangLoc ?? tangThuTuLoc;
      const kLoc = next.khoaLoc ?? khoaLoc;
      const kCay = next.khoaCay === undefined ? khoaDangChonId : next.khoaCay;
      const pLoc = next.phongLoc ?? phongLocId;
      return `${tLoc || 'tat-ca'}|${kLoc}|${kCay ?? ''}|${kCay ? (pLoc || 'tat-ca') : 'tat-ca'}`;
    },
    [khoaDangChonId, khoaLoc, phongLocId, tangThuTuLoc],
  );

  const taoUrlSoDo = useCallback(
    (next: { tangLoc?: string; khoaLoc?: string; khoaCay?: string | null; phongLoc?: string }) => {
      const current = new URLSearchParams(
        typeof window !== 'undefined' ? window.location.search : '',
      );
      const p = new URLSearchParams();
      const cheDoHienTai = current.get('cheDo') ?? urlCheDo;
      if (cheDoHienTai) p.set('cheDo', cheDoHienTai);
      const tLoc = next.tangLoc ?? tangThuTuLoc;
      const kLoc = next.khoaLoc ?? khoaLoc;
      const kCay = next.khoaCay === undefined ? khoaDangChonId : next.khoaCay;
      const pLoc = next.phongLoc ?? phongLocId;
      if (tLoc && tLoc !== 'tat-ca') p.set('tangLoc', tLoc);
      if (kLoc) p.set('khoaLoc', kLoc);
      if (kCay) {
        p.set('khoaCay', kCay);
        if (pLoc && pLoc !== 'tat-ca') p.set('phongLoc', pLoc);
      }
      return taoUrlTuQuery(pathname, p);
    },
    [khoaDangChonId, khoaLoc, pathname, phongLocId, tangThuTuLoc, urlCheDo],
  );

  // Dialog thêm khoa/phòng mới lên tầng
  const [moThemKhoa, setMoThemKhoa] = useState(false);
  const [maKhoaMoi, setMaKhoaMoi] = useState('');
  const [tenKhoaMoi, setTenKhoaMoi] = useState('');
  const [truongKhoaMoi, setTruongKhoaMoi] = useState('');
  const [tangIdMoi, setTangIdMoi] = useState('');

  // Khung trượt chi tiết & menu thao tác nhanh duy nhất (nút ⋯ hoặc chuột phải) cho từng máy tính
  const [mayXemChiTietId, setMayXemChiTietId] = useState<string | null>(null);
  const [menuTheMoId, setMenuTheMoId] = useState<string | null>(null);
  const [contextMenuMay, setContextMenuMay] = useState<{
    item: MayTinhListItem;
    x: number;
    y: number;
  } | null>(null);

  const dongMenuMay = useCallback(() => {
    setMenuTheMoId(null);
    setContextMenuMay(null);
  }, []);

  // Dialog states
  const [moFormMay, setMoFormMay] = useState(false);
  const [macDinhKhoaId, setMacDinhKhoaId] = useState<string | undefined>(undefined);
  const [macDinhViTriId, setMacDinhViTriId] = useState<string | undefined>(undefined);
  const [maySuaChiTiet, setMaySuaChiTiet] = useState<MayTinhChiTiet | null>(null);

  const [moThemPhong, setMoThemPhong] = useState(false);
  const [maPhongMoi, setMaPhongMoi] = useState('');
  const [tenPhongMoi, setTenPhongMoi] = useState('');

  const [mucTieuXoa, setMucTieuXoa] = useState<MucTieuXoa | null>(null);

  const cayQuery = useQuery<CoSoTreeNode[]>({
    queryKey: ['khoa-phong', 'cay'],
    queryFn: () => goiApi<CoSoTreeNode[]>('/khoa-phong/cay-to-chuc'),
    staleTime: 30_000,
  });

  const khoaPhongQuery = useQuery<KhoaPhongNode[]>({
    queryKey: ['khoa-phong', 'list'],
    queryFn: () => goiApi<KhoaPhongNode[]>('/khoa-phong'),
    staleTime: 30_000,
  });

  const viTriQuery = useQuery<ViTriLuaChon[]>({
    queryKey: ['vi-tri', 'list'],
    queryFn: () => goiApi<ViTriLuaChon[]>('/vi-tri'),
    staleTime: 30_000,
  });

  const { danhSachTang, danhSachTangTrongDb, tatCaKhoaTrongCay } = useMemo(() => {
    // Lưu ánh xạ ID tầng thật trong DB theo thứ tự để giữ nguyên hợp đồng khi Thêm đơn vị mới
    const dbTangByThuTu = new Map<
      number,
      { id: string; toaNhaId: string; tenTang: string; thuTu: number; coKhoa: boolean }
    >();
    const byThuTu = new Map<number, TangTrongCay>();
    for (let thuTu = THU_TU_KHU_NGOAI; thuTu <= 10; thuTu++) {
      const meta = MO_TA_TANG_3D[thuTu];
      byThuTu.set(thuTu, {
        id: `tang-chuan-${thuTu}`,
        toaNhaId: '',
        tenTang:
          meta?.tenTangChuan ??
          (thuTu === THU_TU_KHU_NGOAI
            ? 'Khu ngoài trời'
            : thuTu === 0
              ? 'Tầng hầm'
              : `Tầng ${thuTu}`),
        thuTu,
        khoaList: [],
      });
    }

    const tatCaKhoa: KhoaPhangTrongCay[] = [];
    for (const cs of cayQuery.data ?? []) {
      for (const tn of cs.toaNha) {
        for (const tg of tn.tang) {
          const prevDb = dbTangByThuTu.get(tg.thuTu);
          const coKhoa = tg.khoaPhong.length > 0;
          if (!prevDb || (coKhoa && !prevDb.coKhoa)) {
            dbTangByThuTu.set(tg.thuTu, {
              id: tg.id,
              toaNhaId: tn.id,
              tenTang: MO_TA_TANG_3D[tg.thuTu]?.tenTangChuan ?? tg.tenTang,
              thuTu: tg.thuTu,
              coKhoa,
            });
          }

          for (const kp of tg.khoaPhong) {
            const thuTuChuan = layThuTuTangChuan(kp.maKhoaPhong, tg.thuTu);
            const tenTangChuan =
              MO_TA_TANG_3D[thuTuChuan]?.tenTangChuan ??
              (thuTuChuan === 0 ? 'Tầng hầm' : `Tầng ${thuTuChuan}`);
            const item: KhoaPhangTrongCay = {
              id: kp.id,
              maKhoaPhong: kp.maKhoaPhong,
              tenKhoaPhong: kp.tenKhoaPhong,
              tenToaNha: tn.tenToaNha,
              tenTang: tenTangChuan,
              thuTuTang: thuTuChuan,
              tongMayTinh: kp._count.taiSan,
              phongLamViec: kp.phongLamViec,
            };
            tatCaKhoa.push(item);

            if (MA_KHOA_AN_TREN_MO_HINH.has(kp.maKhoaPhong)) continue;

            const bucket = byThuTu.get(thuTuChuan);
            if (bucket) {
              bucket.khoaList.push(item);
            }
          }
        }
      }
    }

    // Gắn ID tầng thật trong DB nếu tồn tại vào 11 tầng chuẩn
    for (const [thuTu, dbTang] of dbTangByThuTu.entries()) {
      const bucket = byThuTu.get(thuTu);
      if (bucket) {
        bucket.id = dbTang.id;
        bucket.toaNhaId = dbTang.toaNhaId;
      }
    }

    const tangList =
      tatCaKhoa.length > 0
        ? Array.from(byThuTu.values())
            .filter((t) => t.thuTu >= 0 || t.khoaList.length > 0)
            .sort((a, b) => a.thuTu - b.thuTu)
        : [];
    const tangDbList = Array.from(dbTangByThuTu.values()).sort((a, b) => a.thuTu - b.thuTu);

    return {
      danhSachTang: tangList,
      danhSachTangTrongDb: tangDbList,
      tatCaKhoaTrongCay: tatCaKhoa,
    };
  }, [cayQuery.data]);

  const moDialogThemKhoa = useCallback(() => {
    const tangHienTai =
      danhSachTangTrongDb.find((t) => String(t.thuTu) === tangThuTuLoc) ??
      danhSachTangTrongDb[0];
    setTangIdMoi(tangHienTai?.id ?? '');
    setMoThemKhoa(true);
  }, [danhSachTangTrongDb, tangThuTuLoc]);

  useEffect(() => {
    if (!onDangKyMoThemKhoa) return;
    onDangKyMoThemKhoa(moDialogThemKhoa);
    return () => onDangKyMoThemKhoa(null);
  }, [onDangKyMoThemKhoa, moDialogThemKhoa]);

  const tuyChonKhoa = useMemo(
    () => taoTuyChonLocKhoa(khoaPhongQuery.data ?? []),
    [khoaPhongQuery.data],
  );

  const khoaLocResolved = useMemo(
    () => giaiMaLocKhoaVaTang(khoaPhongQuery.data ?? [], khoaLoc, ''),
    [khoaPhongQuery.data, khoaLoc],
  );

  const locNhomTangTheoKhoa = useCallback(
    (tangKey: string): TangTrongCay[] => {
      const q = boDauTimKiem(tuKhoaKhoa.trim());
      const locIdSet =
        khoaLocResolved.khoaPhongIds !== null ? new Set(khoaLocResolved.khoaPhongIds) : null;
      const dangLocNangCao = q.length > 0 || locIdSet !== null;

      return danhSachTang
        .filter((tg) => q.length > 0 || tangKey === 'tat-ca' || String(tg.thuTu) === tangKey)
        .map((tg) => ({
          ...tg,
          khoaList: tg.khoaList.filter((kp) => {
            if (locIdSet !== null && !locIdSet.has(kp.id)) return false;
            if (!q) return true;
            if (
              boDauTimKiem(kp.tenKhoaPhong).includes(q) ||
              boDauTimKiem(kp.maKhoaPhong).includes(q)
            ) {
              return true;
            }
            const nhom = layNhomKhoaTheoMaDonVi(kp.maKhoaPhong);
            if (!nhom) return false;
            return (
              boDauTimKiem(nhom.tenKhoa).includes(q) ||
              nhom.tuKhoaTim.some((kw) => kw.includes(q))
            );
          }),
        }))
        .filter((tg) => (dangLocNangCao ? tg.khoaList.length > 0 : true));
    },
    [danhSachTang, khoaLocResolved.khoaPhongIds, tuKhoaKhoa],
  );

  const nhomTangHienThi = useMemo<TangTrongCay[]>(
    () => locNhomTangTheoKhoa(tangThuTuLoc),
    [locNhomTangTheoKhoa, tangThuTuLoc],
  );

  const khoaHienTai = useMemo(() => {
    if (!khoaDangChonId) return null;
    return tatCaKhoaTrongCay.find((k) => k.id === khoaDangChonId) ?? null;
  }, [khoaDangChonId, tatCaKhoaTrongCay]);

  const khoaCungTang = useMemo(() => {
    if (!khoaHienTai) return [];
    const tang = danhSachTang.find((t) => t.thuTu === khoaHienTai.thuTuTang);
    return tang?.khoaList ?? [];
  }, [danhSachTang, khoaHienTai]);

  const viTriCuonSoDoRef = useRef<number>(0);
  const pendingScrollActionRef = useRef<'none' | 'top' | 'restore'>('none');

  const urlKeySoDo = `${urlTangLoc}|${urlKhoaLoc}|${urlKhoaCay ?? ''}|${urlPhongLoc}`;
  const { laThayDoiNgoai: laThayDoiUrlNgoai, dangKyUrlKyVong } = useHangDoiEchoUrl(urlKeySoDo);
  if (laThayDoiUrlNgoai) {
    if (urlTangLoc !== tangThuTuLoc) {
      setTangThuTuLoc(urlTangLoc);
    }
    if (urlKhoaLoc !== khoaLoc) {
      setKhoaLoc(urlKhoaLoc);
    }
    if (urlKhoaCay !== khoaDangChonId) {
      setHuongChuyen(urlKhoaCay ? 'forward' : 'back');
      setKhoaDangChonId(urlKhoaCay);
      setTuKhoaMay('');
      setMenuTheMoId(null);
      setContextMenuMay(null);
      setMayXemChiTietId(null);
    }
    if (urlPhongLoc !== phongLocId) {
      setPhongLocId(urlPhongLoc);
    }
  }

  const [khoaDangChonPrev, setKhoaDangChonPrev] = useState<string | null>(khoaDangChonId);
  const [prevKhoaForAnim, setPrevKhoaForAnim] = useState<KhoaPhangTrongCay | null>(khoaHienTai);
  const [daChuyenTabTang, setDaChuyenTabTang] = useState(false);
  const [drillAnim, setDrillAnim] = useState<
    'none' | 'entering-khoa' | 'returning-tang' | 'switching-khoa'
  >('none');
  const [drillSeq, setDrillSeq] = useState<number>(0);
  const [exitingKhoaNode, setExitingKhoaNode] = useState<KhoaPhangTrongCay | null>(null);
  const [scrollOffsetChuyen, setScrollOffsetChuyen] = useState<number>(0);
  const [stage2ScrollOffsetChuyen, setStage2ScrollOffsetChuyen] = useState<number>(0);

  const stage1InternalRef = useRef<HTMLDivElement | null>(null);
  const stage2SectionRef = useRef<HTMLElement | null>(null);
  const lastDrillSeqAnimatedRef = useRef<number>(0);
  const drillPushAnimsRef = useRef<{
    s1: Animation | null;
    s2: Animation | null;
    dir: 'forward' | 'back' | null;
    s2StartPct: number;
    s2EndPct: number;
  }>({
    s1: null,
    s2: null,
    dir: null,
    s2StartPct: 0,
    s2EndPct: 0,
  });

  const huyDrillPushAnims = useCallback(
    (s1Node?: HTMLElement | null, s2Node?: HTMLElement | null) => {
      const rec = drillPushAnimsRef.current;
      if (rec.s1) {
        try {
          rec.s1.cancel();
        } catch {
          // Bỏ qua
        }
        rec.s1 = null;
      }
      if (rec.s2) {
        try {
          rec.s2.cancel();
        } catch {
          // Bỏ qua
        }
        rec.s2 = null;
      }
      rec.dir = null;
      for (const el of [s1Node, s2Node]) {
        if (!el) continue;
        el.style.willChange = '';
        el.style.maxHeight = '';
        el.style.overflow = '';
      }
    },
    [],
  );

  if (khoaDangChonPrev !== khoaDangChonId) {
    setKhoaDangChonPrev(khoaDangChonId);
    const tatChuyenDong = !dangHienThi || layCheDoChuyenDongTab() === 'none';
    if (tatChuyenDong) {
      setDrillAnim('none');
      setExitingKhoaNode(null);
      setDrillSeq((s) => s + 1);
    } else if (!khoaDangChonPrev && khoaDangChonId) {
      setDrillAnim('entering-khoa');
      setExitingKhoaNode(null);
      setDrillSeq((s) => s + 1);
    } else if (khoaDangChonPrev && !khoaDangChonId) {
      setDrillAnim('returning-tang');
      setExitingKhoaNode(prevKhoaForAnim);
      setDrillSeq((s) => s + 1);
    } else {
      setDrillAnim('switching-khoa');
      setExitingKhoaNode(null);
      setDrillSeq((s) => s + 1);
    }
  }

  if ((prevKhoaForAnim?.id ?? null) !== (khoaHienTai?.id ?? null)) {
    setPrevKhoaForAnim(khoaHienTai);
  }

  if (!dangHienThi && drillAnim !== 'none') {
    setDrillAnim('none');
    setExitingKhoaNode(null);
  }

  const dangThoatStage2 =
    dangHienThi && !khoaHienTai && drillAnim === 'returning-tang' && Boolean(exitingKhoaNode);
  const khoaStage2 = dangHienThi ? (khoaHienTai ?? (dangThoatStage2 ? exitingKhoaNode : null)) : null;

  useLayoutEffect(() => {
    onKhoaChonChange?.(Boolean(khoaDangChonId));
    onTrangThaiChuyenKhoaChange?.({
      dangXemKhoa: Boolean(khoaDangChonId),
      cheDoChuyen:
        drillAnim === 'entering-khoa'
          ? 'entering'
          : drillAnim === 'returning-tang'
            ? 'returning'
            : 'none',
      scrollOffset: scrollOffsetChuyen,
    });
  }, [
    drillAnim,
    khoaDangChonId,
    onKhoaChonChange,
    onTrangThaiChuyenKhoaChange,
    scrollOffsetChuyen,
  ]);

  // Chạy chuyển cảnh WAAPI Push-Pop 2 lớp thống nhất toàn hệ thống (chuẩn Telegram/iOS giống Ngăn Cài đặt & Ngăn 3D:
  // màn mới trượt 100% → 0 kèm bóng mép, màn cũ lùi parallax -14% & dịu 0.45 + rèm cắt clip-path khít 0px, ngắt tiếp đà giữa nhịp)
  useLayoutEffect(() => {
    const s1El = stage1El ?? stage1InternalRef.current;
    const s2El = stage2SectionRef.current;

    if (!dangHienThi) {
      huyDrillPushAnims(s1El, s2El);
      huyHieuUngTab(s1El);
      huyHieuUngTab(s2El);
      return;
    }

    if (drillAnim === 'none') {
      // Sau khi React đã tháo s2El (lùi xong) hoặc gắn hidden cho s1El (tiến xong), mới hủy sạch WAAPI đang giữ trạng thái cuối
      huyDrillPushAnims(s1El, s2El);
      if (layCheDoChuyenDongTab() === 'none') {
        huyHieuUngTab(s1El);
        huyHieuUngTab(s2El);
        return;
      }
      if (khoaHienTai && s1El) {
        huyHieuUngTab(s1El);
      }
      return;
    }

    if (drillSeq === 0 || drillSeq === lastDrillSeqAnimatedRef.current) return;
    lastDrillSeqAnimatedRef.current = drillSeq;
    const activeSeq = drillSeq;
    const vh = typeof window !== 'undefined' ? window.innerHeight : 900;

    // Không hủy animation `fill: 'forwards'` của lớp đang thoát trước khi React commit tháo/ẩn DOM
    // (nếu hủy sớm trước commit, lớp cũ `z-20` sẽ giật ngược về `translate3d(0,0,0)` gây chớp 1–3 frame)
    const ketThucThoat = (dangXemSauKhiXong: boolean) => {
      if (lastDrillSeqAnimatedRef.current !== activeSeq) return;
      onTrangThaiChuyenKhoaChange?.({
        dangXemKhoa: dangXemSauKhiXong,
        cheDoChuyen: 'none',
        scrollOffset: scrollOffsetChuyen,
      });
      setDrillAnim('none');
      setExitingKhoaNode(null);
    };

    if (drillAnim === 'switching-khoa') {
      huyDrillPushAnims(s1El, s2El);
      chayHieuUngVaoTab(
        s2El,
        huongChuyen === 'back' ? 'back' : 'forward',
        () => ketThucThoat(true),
        {
          offsetPx: 28,
          durationMs: 245,
          opacityDurationMs: 205,
          opacityDelayMs: 24,
        },
      );
      return;
    }

    const cheDo = layCheDoChuyenDongTab();
    if (cheDo === 'none' || typeof Element === 'undefined') {
      huyDrillPushAnims(s1El, s2El);
      ketThucThoat(drillAnim === 'entering-khoa');
      return;
    }

    const csRoot = window.getComputedStyle(document.documentElement);
    const readMs = (token: string, fallback: number) => {
      const raw = csRoot.getPropertyValue(token).trim();
      if (!raw) return fallback;
      const v = Number.parseFloat(raw);
      if (!Number.isFinite(v)) return fallback;
      return raw.endsWith('ms') ? v : raw.endsWith('s') ? Math.round(v * 1000) : v;
    };
    const readNum = (token: string, fallback: number) => {
      const v = Number.parseFloat(csRoot.getPropertyValue(token).trim());
      return Number.isFinite(v) ? v : fallback;
    };

    const easeTab = csRoot.getPropertyValue('--ease-panel').trim() || 'cubic-bezier(0.22, 1, 0.36, 1)';
    const easeOut = csRoot.getPropertyValue('--ease-panel-out').trim() || 'cubic-bezier(0.32, 0, 0.24, 1)';
    const pushMs = readMs('--duration-tab', 260);
    const parallaxPct = readNum('--motion-page-parallax', -14);
    const panelDim = readNum('--motion-panel-dim', 0.45);
    const maxClipRightPct = Math.max(0, Math.min(100, 100 + parallaxPct));

    // Đọc tọa độ % sống nếu người dùng đảo chiều giữa nhịp (forward ↔ back)
    const prevRec = drillPushAnimsRef.current;
    let liveS2Pct: number | null = null;
    if (prevRec.s2 && (prevRec.s2.playState === 'running' || prevRec.s2.pending)) {
      const p = prevRec.s2.effect?.getComputedTiming()?.progress;
      if (typeof p === 'number' && Number.isFinite(p)) {
        liveS2Pct = prevRec.s2StartPct + (prevRec.s2EndPct - prevRec.s2StartPct) * Math.max(0, Math.min(1, p));
      }
    }
    const prevDir = prevRec.dir;
    huyDrillPushAnims(s1El, s2El);
    huyHieuUngTab(s1El);
    huyHieuUngTab(s2El);

    const isForward = drillAnim === 'entering-khoa';
    danhDauDaDanDungTab(isForward ? s2El : s1El);

    if (cheDo === 'reduced') {
      const inMs = readMs('--duration-reduced-in', 140);
      const outMs = readMs('--duration-reduced', 120);
      if (isForward) {
        if (s1El && typeof s1El.animate === 'function') {
          s1El.style.willChange = 'opacity';
          s1El.style.maxHeight = `${Math.max(s2El?.offsetHeight ?? 0, vh) + scrollOffsetChuyen}px`;
          s1El.style.overflow = 'hidden';
          const a1 = s1El.animate([{ opacity: 1 }, { opacity: 0 }], {
            duration: outMs,
            easing: easeOut,
            fill: 'forwards',
          });
          drillPushAnimsRef.current.s1 = a1;
          void a1.finished.then(() => ketThucThoat(true)).catch(() => undefined);
        }
        if (s2El && typeof s2El.animate === 'function') {
          const a2 = s2El.animate([{ opacity: 0 }, { opacity: 1 }], {
            duration: inMs,
            easing: easeTab,
            fill: 'backwards',
          });
          drillPushAnimsRef.current.s2 = a2;
          void a2.finished.then(() => {
            if (drillPushAnimsRef.current.s2 === a2) {
              try {
                a2.cancel();
              } catch {
                // Bỏ qua
              }
              drillPushAnimsRef.current.s2 = null;
            }
          }).catch(() => undefined);
        }
      } else {
        if (s2El && typeof s2El.animate === 'function') {
          s2El.style.willChange = 'opacity';
          s2El.style.maxHeight = `${vh + stage2ScrollOffsetChuyen}px`;
          s2El.style.overflow = 'hidden';
          const a2 = s2El.animate([{ opacity: 1 }, { opacity: 0 }], {
            duration: outMs,
            easing: easeOut,
            fill: 'forwards',
          });
          drillPushAnimsRef.current.s2 = a2;
          void a2.finished.then(() => ketThucThoat(false)).catch(() => undefined);
        }
        if (s1El && typeof s1El.animate === 'function') {
          const a1 = s1El.animate([{ opacity: 0 }, { opacity: 1 }], {
            duration: inMs,
            easing: easeTab,
            fill: 'backwards',
          });
          drillPushAnimsRef.current.s1 = a1;
          void a1.finished.then(() => {
            if (drillPushAnimsRef.current.s1 === a1) {
              try {
                a1.cancel();
              } catch {
                // Bỏ qua
              }
              drillPushAnimsRef.current.s1 = null;
            }
          }).catch(() => undefined);
        }
      }
      return;
    }

    // Chế độ đầy đủ: tính điểm bắt đầu sống khi ngắt giữa nhịp để tiếp đà mượt không giật
    let s2StartPct = isForward ? 100 : 0;
    const s2EndPct = isForward ? 0 : 100;
    let s1StartFrac = isForward ? 0 : 1;
    const s1EndFrac = isForward ? 1 : 0;
    let duration = pushMs;

    if (liveS2Pct !== null) {
      const clamped = Math.max(0, Math.min(100, liveS2Pct));
      if (!isForward && prevDir === 'forward') {
        s2StartPct = clamped;
        s1StartFrac = Math.max(0, Math.min(1, 1 - clamped / 100));
        duration = Math.max(115, Math.round(pushMs * Math.max(0.35, (100 - clamped) / 100)));
      } else if (isForward && prevDir === 'back') {
        s2StartPct = clamped;
        s1StartFrac = Math.max(0, Math.min(1, 1 - clamped / 100));
        duration = Math.max(115, Math.round(pushMs * Math.max(0.35, clamped / 100)));
      }
    }

    const s1StartX = parallaxPct * s1StartFrac;
    const s1EndX = parallaxPct * s1EndFrac;
    const s1StartOp = 1 - (1 - panelDim) * s1StartFrac;
    const s1EndOp = 1 - (1 - panelDim) * s1EndFrac;
    const s1StartClip = maxClipRightPct * s1StartFrac;
    const s1EndClip = maxClipRightPct * s1EndFrac;

    const anims: Animation[] = [];
    drillPushAnimsRef.current.dir = isForward ? 'forward' : 'back';
    drillPushAnimsRef.current.s2StartPct = s2StartPct;
    drillPushAnimsRef.current.s2EndPct = s2EndPct;

    if (s1El && typeof s1El.animate === 'function') {
      if (isForward) {
        s1El.style.maxHeight = `${Math.max(s2El?.offsetHeight ?? 0, vh) + scrollOffsetChuyen}px`;
        s1El.style.overflow = 'hidden';
        s1El.style.willChange = 'transform, opacity, clip-path';
      }
      const a1 = s1El.animate(
        [
          {
            transform: `translate3d(${s1StartX.toFixed(3)}%, 0, 0)`,
            opacity: s1StartOp,
            clipPath: `inset(0 ${s1StartClip.toFixed(3)}% 0 0)`,
          },
          {
            transform: `translate3d(${s1EndX.toFixed(3)}%, 0, 0)`,
            opacity: s1EndOp,
            clipPath: `inset(0 ${s1EndClip.toFixed(3)}% 0 0)`,
          },
        ],
        {
          duration,
          easing: easeTab,
          fill: isForward ? 'forwards' : 'backwards',
        },
      );
      drillPushAnimsRef.current.s1 = a1;
      anims.push(a1);
    }

    if (s2El && typeof s2El.animate === 'function') {
      if (!isForward) {
        s2El.style.maxHeight = `${vh + stage2ScrollOffsetChuyen}px`;
        s2El.style.overflow = 'hidden';
        s2El.style.willChange = 'transform';
      }
      const a2 = s2El.animate(
        [
          { transform: `translate3d(${s2StartPct.toFixed(3)}%, 0, 0)` },
          { transform: `translate3d(${s2EndPct.toFixed(3)}%, 0, 0)` },
        ],
        {
          duration,
          easing: easeTab,
          fill: isForward ? 'backwards' : 'forwards',
        },
      );
      drillPushAnimsRef.current.s2 = a2;
      anims.push(a2);
    }

    if (anims.length > 0) {
      void Promise.all(anims.map((a) => a.finished.catch(() => undefined))).then(() =>
        ketThucThoat(isForward),
      );
    } else {
      ketThucThoat(isForward);
    }
  }, [
    dangHienThi,
    drillAnim,
    drillSeq,
    huongChuyen,
    huyDrillPushAnims,
    khoaHienTai,
    khoaStage2,
    onTrangThaiChuyenKhoaChange,
    scrollOffsetChuyen,
    stage1El,
    stage2ScrollOffsetChuyen,
  ]);

  // Dọn toàn bộ WAAPI khi unmount
  useEffect(() => {
    const s1External = stage1El;
    const s1Internal = stage1InternalRef.current;
    const s2Node = stage2SectionRef.current;
    return () => {
      huyDrillPushAnims(s1External ?? s1Internal, s2Node);
      huyHieuUngTab(s1External);
      huyHieuUngTab(s1Internal);
      huyHieuUngTab(s2Node);
    };
  }, [huyDrillPushAnims, stage1El]);

  useEffect(() => {
    if (drillAnim === 'none') return;
    const dangXemSau = drillAnim !== 'returning-tang';
    const timer = window.setTimeout(() => {
      // Để `useLayoutEffect(drillAnim === 'none')` hủy WAAPI sau khi React tháo/ẩn lớp cũ, tránh chớp 1 frame
      onTrangThaiChuyenKhoaChange?.({
        dangXemKhoa: dangXemSau,
        cheDoChuyen: 'none',
        scrollOffset: scrollOffsetChuyen,
      });
      setDrillAnim('none');
      setExitingKhoaNode(null);
    }, 460);
    return () => window.clearTimeout(timer);
  }, [drillAnim, drillSeq, onTrangThaiChuyenKhoaChange, scrollOffsetChuyen]);

  const prefetchKhoaPhong = useCallback(
    (kpId: string) => {
      void queryClient.prefetchQuery({
        queryKey: ['may-tinh', 'theo-khoa', kpId],
        queryFn: () =>
          goiApi<PaginatedResponse<MayTinhListItem>>(
            `/may-tinh?khoaPhongId=${kpId}&kichThuocTrang=100&sapXep=tenMay&huongSapXep=asc`,
          ),
        staleTime: 30_000,
      });
    },
    [queryClient],
  );

  const prevKhoaForScrollRef = useRef<string | null>(khoaDangChonId);
  useLayoutEffect(() => {
    if (typeof window === 'undefined') return;
    const prev = prevKhoaForScrollRef.current;
    prevKhoaForScrollRef.current = khoaDangChonId;
    const action = pendingScrollActionRef.current;
    pendingScrollActionRef.current = 'none';
    const khungCuon = document.getElementById('khung-noi-dung-chinh');
    const dungKhungChinh = khungCuon && khungCuon.scrollHeight > khungCuon.clientHeight;
    if (action === 'top' || (action === 'none' && !prev && khoaDangChonId)) {
      if (dungKhungChinh) khungCuon.scrollTo({ top: 0, behavior: 'instant' });
      window.scrollTo({ top: 0, behavior: 'instant' });
    } else if (action === 'restore' || (action === 'none' && prev && !khoaDangChonId)) {
      if (dungKhungChinh) khungCuon.scrollTo({ top: viTriCuonSoDoRef.current, behavior: 'instant' });
      else window.scrollTo({ top: viTriCuonSoDoRef.current, behavior: 'instant' });
    }
  }, [khoaDangChonId]);

  function chonKhoaPhong(kpId: string, thayTheLichSu = false) {
    const dangOLuoi = !khoaDangChonId;
    let curScroll = 0;
    if (dangOLuoi && typeof window !== 'undefined') {
      const khungCuon = document.getElementById('khung-noi-dung-chinh');
      curScroll =
        khungCuon && khungCuon.scrollHeight > khungCuon.clientHeight
          ? khungCuon.scrollTop
          : window.scrollY;
      viTriCuonSoDoRef.current = curScroll;
      setScrollOffsetChuyen(curScroll);
    }
    pendingScrollActionRef.current = 'top';
    let huongMoi: 'forward' | 'back' = 'forward';
    if (!dangOLuoi && khoaDangChonId) {
      const cuIdx = khoaCungTang.findIndex((k) => k.id === khoaDangChonId);
      const moiIdx = khoaCungTang.findIndex((k) => k.id === kpId);
      if (cuIdx !== -1 && moiIdx !== -1 && moiIdx < cuIdx) {
        huongMoi = 'back';
      }
    }
    setHuongChuyen(huongMoi);
    setKhoaDangChonId(kpId);
    setPhongLocId('tat-ca');
    setTuKhoaMay('');
    dongMenuMay();
    setMayXemChiTietId(null);
    onKhoaChonChange?.(true);
    if (dangOLuoi) {
      onTrangThaiChuyenKhoaChange?.({
        dangXemKhoa: true,
        cheDoChuyen: 'entering',
        scrollOffset: curScroll,
      });
    }

    const nextUrl = taoUrlSoDo({ khoaCay: kpId, phongLoc: 'tat-ca' });
    dangKyUrlKyVong(taoUrlKeySoDo({ khoaCay: kpId, phongLoc: 'tat-ca' }));
    if (thayTheLichSu || !dangOLuoi) {
      thayTheUrlAnToan(router, nextUrl);
    } else {
      dayUrlAnToan(router, nextUrl);
    }
  }

  const quayLaiSoDoTang = useCallback(() => {
    const savedScroll = viTriCuonSoDoRef.current;
    let curStage2Scroll = 0;
    if (typeof window !== 'undefined') {
      const khungCuon = document.getElementById('khung-noi-dung-chinh');
      curStage2Scroll =
        khungCuon && khungCuon.scrollHeight > khungCuon.clientHeight
          ? khungCuon.scrollTop
          : window.scrollY;
    }
    pendingScrollActionRef.current = 'restore';
    setScrollOffsetChuyen(savedScroll);
    setStage2ScrollOffsetChuyen(curStage2Scroll);
    setHuongChuyen('back');
    setKhoaDangChonId(null);
    setPhongLocId('tat-ca');
    setTuKhoaMay('');
    dongMenuMay();
    setMayXemChiTietId(null);
    onKhoaChonChange?.(false);
    onTrangThaiChuyenKhoaChange?.({
      dangXemKhoa: false,
      cheDoChuyen: 'returning',
      scrollOffset: savedScroll,
    });

    const targetUrl = taoUrlSoDo({ khoaCay: null, phongLoc: 'tat-ca' });
    dangKyUrlKyVong(taoUrlKeySoDo({ khoaCay: null, phongLoc: 'tat-ca' }));
    luiVeHoacDieuHuong(router, targetUrl);
  }, [
    dangKyUrlKyVong,
    dongMenuMay,
    onKhoaChonChange,
    onTrangThaiChuyenKhoaChange,
    router,
    taoUrlKeySoDo,
    taoUrlSoDo,
  ]);

  const mayTinhKhoaQuery = useQuery<PaginatedResponse<MayTinhListItem>>({
    queryKey: ['may-tinh', 'theo-khoa', khoaStage2?.id],
    queryFn: () =>
      goiApi<PaginatedResponse<MayTinhListItem>>(
        `/may-tinh?khoaPhongId=${khoaStage2?.id ?? ''}&kichThuocTrang=100&sapXep=tenMay&huongSapXep=asc`,
      ),
    enabled: Boolean(khoaStage2?.id),
    staleTime: 30_000,
  });

  // Chỉ bật crossfade .mac-content-reveal khi dữ liệu khoa thực sự tải lạnh (từ isLoading → xong), tránh chớp kép khi đã prefetch/cache
  const [khoaVuaTaiLanhId, setKhoaVuaTaiLanhId] = useState<string | null>(null);
  if (khoaStage2?.id && mayTinhKhoaQuery.isLoading && khoaVuaTaiLanhId !== khoaStage2.id) {
    setKhoaVuaTaiLanhId(khoaStage2.id);
  } else if (!khoaStage2?.id && khoaVuaTaiLanhId !== null) {
    setKhoaVuaTaiLanhId(null);
  }
  const canRevealKhoaSauTaiLanh =
    Boolean(khoaStage2?.id) && !mayTinhKhoaQuery.isLoading && khoaVuaTaiLanhId === khoaStage2?.id;

  function lamMoiDuLieuSauThaoTac() {
    void queryClient.invalidateQueries({ queryKey: ['may-tinh'] });
    void queryClient.invalidateQueries({ queryKey: ['khoa-phong'] });
    void queryClient.invalidateQueries({ queryKey: ['vi-tri'] });
    void queryClient.invalidateQueries({ queryKey: ['tong-quan'] });
  }

  const taoKhoaMutation = useMutation({
    mutationFn: () => {
      const tangChon =
        danhSachTangTrongDb.find((t) => t.id === tangIdMoi) ?? danhSachTangTrongDb[0];
      return goiApi<{ id: string }>('/khoa-phong', {
        method: 'POST',
        body: JSON.stringify({
          maKhoaPhong: maKhoaMoi,
          tenKhoaPhong: tenKhoaMoi,
          coSoId: cayQuery.data?.[0]?.id ?? null,
          toaNhaId: tangChon?.toaNhaId ?? null,
          tangId: tangChon?.id ?? null,
          truongKhoa: truongKhoaMoi.trim() || null,
        }),
      });
    },
    onSuccess: (created) => {
      const tangChon =
        danhSachTangTrongDb.find((t) => t.id === tangIdMoi) ?? danhSachTangTrongDb[0];
      toast.success(`Đã thêm khoa phòng "${tenKhoaMoi.trim()}".`);
      if (tangChon) setTangThuTuLoc(String(tangChon.thuTu));
      setKhoaDangChonId(created.id);
      const nextTangLoc = tangChon ? String(tangChon.thuTu) : tangThuTuLoc;
      dangKyUrlKyVong(
        taoUrlKeySoDo({
          tangLoc: nextTangLoc,
          khoaCay: created.id,
          phongLoc: 'tat-ca',
        }),
      );
      thayTheUrlAnToan(
        router,
        taoUrlSoDo({
          tangLoc: nextTangLoc,
          khoaCay: created.id,
          phongLoc: 'tat-ca',
        }),
      );
      setMoThemKhoa(false);
      setMaKhoaMoi('');
      setTenKhoaMoi('');
      setTruongKhoaMoi('');
      lamMoiDuLieuSauThaoTac();
    },
    onError: (err) =>
      toast.error(
        err instanceof Error ? err.message : 'Chưa thể tạo khoa phòng. Vui lòng thử lại.',
      ),
  });

  const taoPhongMutation = useMutation({
    mutationFn: () => {
      if (!khoaHienTai) throw new Error('Chưa chọn khoa phòng.');
      return goiApi(`/khoa-phong/${khoaHienTai.id}/phong`, {
        method: 'POST',
        body: JSON.stringify({ maPhong: maPhongMoi, tenPhong: tenPhongMoi }),
      });
    },
    onSuccess: () => {
      toast.success(`Đã tạo phòng "${tenPhongMoi.trim()}".`);
      setMoThemPhong(false);
      setMaPhongMoi('');
      setTenPhongMoi('');
      lamMoiDuLieuSauThaoTac();
    },
    onError: (err) =>
      toast.error(err instanceof Error ? err.message : 'Chưa thể tạo phòng. Vui lòng thử lại.'),
  });

  const xoaMutation = useMutation({
    mutationFn: async (target: MucTieuXoa) => {
      if (target.loai === 'may') {
        return goiApi(
          `/may-tinh/${target.mayTinh.id}?lyDo=${encodeURIComponent('Xóa từ sơ đồ tầng')}`,
          {
            method: 'DELETE',
          },
        );
      }
      if (target.loai === 'phong') {
        return goiApi('/may-tinh/xoa-hang-loat', {
          method: 'POST',
          body: JSON.stringify({
            phongLamViecId: target.phongId,
            lyDo: `Xóa tất cả máy tính trong ${boGhiChuNgoac(target.tenPhong)}`,
          }),
        });
      }
      return goiApi('/may-tinh/xoa-hang-loat', {
        method: 'POST',
        body: JSON.stringify({
          khoaPhongId: target.khoaId,
          lyDo: `Xóa tất cả máy tính trong ${boGhiChuNgoac(target.tenKhoa)}`,
        }),
      });
    },
    onSuccess: (_, target) => {
      if (target.loai === 'may') {
        toast.success(`Đã xóa máy tính "${boGhiChuNgoac(target.mayTinh.tenMay)}".`);
      } else if (target.loai === 'phong') {
        toast.success(
          `Đã xóa tất cả ${dinhDangSo(target.soLuong)} máy tính trong "${boGhiChuNgoac(target.tenPhong)}".`,
        );
      } else {
        toast.success(
          `Đã xóa tất cả ${dinhDangSo(target.soLuong)} máy tính trong "${boGhiChuNgoac(target.tenKhoa)}".`,
        );
      }
      setMucTieuXoa(null);
      if (target.loai === 'may' && mayXemChiTietId === target.mayTinh.id) {
        setMayXemChiTietId(null);
      } else if (target.loai !== 'may') {
        setMayXemChiTietId(null);
      }
      dongMenuMay();
      lamMoiDuLieuSauThaoTac();
    },
    onError: (err) =>
      toast.error(err instanceof Error ? err.message : 'Không thể xóa máy tính. Vui lòng thử lại.'),
  });

  const danhSachMayTrongKhoa = useMemo(() => {
    const rows = mayTinhKhoaQuery.data?.danhSach ?? [];
    const q = tuKhoaMay.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter(
      (m) =>
        m.tenMay.toLowerCase().includes(q) ||
        m.maTaiSan.toLowerCase().includes(q) ||
        m.hostname.toLowerCase().includes(q) ||
        (m.mainboard ?? '').toLowerCase().includes(q) ||
        (m.heDieuHanh ?? '').toLowerCase().includes(q) ||
        (m.ipChinh ?? '').toLowerCase().includes(q) ||
        (m.nguoiSuDung ?? '').toLowerCase().includes(q),
    );
  }, [mayTinhKhoaQuery.data, tuKhoaMay]);

  const tatCaNhomPhong = useMemo(() => {
    if (!khoaStage2) return [];
    const result = khoaStage2.phongLamViec.map((phong) => ({
      id: phong.id,
      tenPhong: phong.tenPhong,
      viTriMacDinhId: phong.viTri[0]?.id,
      mayTinh: danhSachMayTrongKhoa.filter((m) => m.phongLamViecId === phong.id),
    }));

    const mayChuaPhanPhong = danhSachMayTrongKhoa.filter((m) => !m.phongLamViecId);
    if (mayChuaPhanPhong.length > 0) {
      result.push({
        id: 'chua-phan-phong',
        tenPhong: 'Khu vực chung',
        viTriMacDinhId: khoaStage2.phongLamViec[0]?.viTri[0]?.id,
        mayTinh: mayChuaPhanPhong,
      });
    }

    return result;
  }, [khoaStage2, danhSachMayTrongKhoa]);

  const nhomTheoPhong = useMemo(() => {
    if (phongLocId !== 'tat-ca') {
      return tatCaNhomPhong.filter((p) => p.id === phongLocId);
    }
    return tatCaNhomPhong;
  }, [tatCaNhomPhong, phongLocId]);

  const prefetchMayTinh = useCallback(
    (mayId: string) => {
      void queryClient.prefetchQuery({
        queryKey: ['may-tinh', 'detail', mayId],
        queryFn: () => goiApi<MayTinhChiTiet>(`/may-tinh/${mayId}`, { boQuaHopThoai403: true }),
        staleTime: 30_000,
      });
      router.prefetch(`/may-tinh/${mayId}`);
    },
    [queryClient, router],
  );

  // Phím Esc đóng menu ngữ cảnh hoặc lùi từ chi tiết khoa phòng về sơ đồ tầng
  useEffect(() => {
    if (!dangHienThi) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (laPhimTatBiChan(e)) return;
      if (e.key !== 'Escape' || e.ctrlKey || e.metaKey || e.altKey) return;
      if (dangNhapLieu(e.target) || coOverlayDangMo()) return;

      if (contextMenuMay || menuTheMoId) {
        e.preventDefault();
        dongMenuMay();
        return;
      }
      if (mayXemChiTietId) return;
      if (khoaDangChonId) {
        e.preventDefault();
        quayLaiSoDoTang();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    contextMenuMay,
    dangHienThi,
    dongMenuMay,
    khoaDangChonId,
    mayXemChiTietId,
    menuTheMoId,
    quayLaiSoDoTang,
  ]);

  const xuLyMoChiTietMay = useCallback(
    (e: MouseEvent, id: string) => {
      dongMenuMay();
      // Trên Mobile/Tablet (< 1024px) mở thẳng trang hồ sơ đầy đủ để tối ưu diện tích
      if (typeof window !== 'undefined' && window.innerWidth < 1024) {
        danhDauHuongDieuHuong('forward');
        return;
      }
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      e.preventDefault();
      prefetchMayTinh(id);
      setMayXemChiTietId(id);
    },
    [dongMenuMay, prefetchMayTinh],
  );

  const moChiTietMayTuMenu = useCallback(
    (item: MayTinhListItem) => {
      dongMenuMay();
      if (typeof window !== 'undefined' && window.innerWidth < 1024) {
        danhDauHuongDieuHuong('forward');
        router.push(`/may-tinh/${item.id}`);
        return;
      }
      prefetchMayTinh(item.id);
      setMayXemChiTietId(item.id);
    },
    [dongMenuMay, prefetchMayTinh, router],
  );

  function moThemMayTaiPhong(khoaId: string, viTriId?: string) {
    setMaySuaChiTiet(null);
    setMacDinhKhoaId(khoaId);
    setMacDinhViTriId(viTriId);
    setMoFormMay(true);
  }

  async function moSuaMay(item: MayTinhListItem) {
    dongMenuMay();
    try {
      const detail = await goiApi<MayTinhChiTiet>(`/may-tinh/${item.id}`);
      setMaySuaChiTiet(detail);
      setMacDinhKhoaId(detail.khoaPhongId);
      setMacDinhViTriId(detail.viTriId ?? undefined);
      setMoFormMay(true);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : 'Không thể tải thông tin máy tính. Vui lòng thử lại.',
      );
    }
  }

  function moXacNhanXoaMay(item: { id: string; tenMay: string }) {
    dongMenuMay();
    setMucTieuXoa({ loai: 'may', mayTinh: item });
  }

  const thuTuTang = useMemo(
    () => ['tat-ca', ...danhSachTang.map((tg) => String(tg.thuTu))],
    [danhSachTang],
  );

  const thuTuPhong = useMemo(
    () => ['tat-ca', ...(khoaStage2?.phongLamViec.map((p) => p.id) ?? [])],
    [khoaStage2],
  );

  const thuTuChiTietKhoa = useMemo(
    () => [
      ...thuTuPhong.map((p) => `ngang::${p}`),
      ...thuTuPhong.map((p) => `doc::${p}`),
    ],
    [thuTuPhong],
  );

  const khoaChiTietKey = `${boCucPhong}::${phongLocId}`;

  const chonKhoaPhongRef = useRef(chonKhoaPhong);
  chonKhoaPhongRef.current = chonKhoaPhong;

  const luoiTangKhoaPhongJsx = useMemo(() => {
    if (nhomTangHienThi.length === 0) {
      return (
        <EmptyState
          minhHoa="bo-loc/khoa-phong"
          tieuDe="Không tìm thấy khoa phòng phù hợp"
          moTa='Thử đổi từ khóa hoặc nhấn "Đặt lại" để xem toàn bộ khoa phòng.'
          hanhDong={
            <TableClearFilterButton
              variant="control"
              onClick={() => {
                setHuongChuyen('idle');
                setTuKhoaKhoa('');
                setKhoaLoc('');
                setTangThuTuLoc('tat-ca');
                dongMenuMay();
                dangKyUrlKyVong(taoUrlKeySoDo({ khoaLoc: '', tangLoc: 'tat-ca', khoaCay: null }));
                thayTheUrlAnToan(
                  router,
                  taoUrlSoDo({ khoaLoc: '', tangLoc: 'tat-ca', khoaCay: null }),
                );
              }}
            />
          }
        />
      );
    }
    return (
      <MacTabStage
        activeKey={tangThuTuLoc}
        order={thuTuTang}
        clipHorizontal
        className="-mx-3 -my-2"
        panelClassName="space-y-8 px-3 py-2"
        renderPanel={(panelTangKey, { isExiting: isTabExiting }) => {
          const tangListPanel = locNhomTangTheoKhoa(panelTangKey);
          return tangListPanel.map((tang, idx) => {
            const delayMs = [0, 40, 72, 96][Math.min(idx, 3)];
            return (
              <section
                key={tang.id}
                aria-label={`${tang.tenTang} gồm ${dinhDangSo(tang.khoaList.length)} khoa phòng`}
                className={cn(
                  'space-y-3',
                  !boHieuUngVaoBanDau &&
                    !daChuyenTabTang &&
                    !isTabExiting &&
                    huongChuyen === 'idle' &&
                    'apple-floor-tier',
                )}
                style={{ '--tier-delay': `${delayMs}ms` } as CSSProperties}
              >
                <h2 className="text-[length:var(--text-section-title)] font-semibold tracking-[-0.022em] text-[var(--text-primary)]">
                  {tang.tenTang}
                </h2>

                {tang.khoaList.length === 0 ? (
                  <TrangThaiChuaCoMayTinh />
                ) : (
                  <div className="grid grid-cols-2 gap-x-2 gap-y-4 sm:grid-cols-3 sm:gap-x-3 sm:gap-y-5 lg:grid-cols-4 xl:grid-cols-5">
                    {tang.khoaList.map((kp) => {
                      const iconInfo = layIconKhoaPhong(kp.maKhoaPhong);
                      const tenKhoaHienThi = boGhiChuNgoac(kp.tenKhoaPhong);
                      return (
                        <button
                          key={kp.id}
                          type="button"
                          title={`${tenKhoaHienThi} — ${dinhDangSo(kp.tongMayTinh)} máy (${kp.maKhoaPhong})`}
                          onClick={() => chonKhoaPhongRef.current(kp.id)}
                          onPointerDown={() => prefetchKhoaPhong(kp.id)}
                          onMouseEnter={() => prefetchKhoaPhong(kp.id)}
                          onFocus={() => prefetchKhoaPhong(kp.id)}
                          className="apple-store-card apple-store-card-clean group flex min-w-0 flex-col items-center justify-start px-2.5 pt-3 pb-3 text-center sm:px-3 sm:pt-3.5 sm:pb-3.5 cursor-pointer"
                        >
                          <span className="apple-icon-float relative inline-flex h-[96px] w-[96px] shrink-0 items-center justify-center sm:h-[112px] sm:w-[112px] lg:h-[128px] lg:w-[128px]">
                            <Image
                              src={iconInfo.duongDanIcon}
                              alt=""
                              width={128}
                              height={128}
                              unoptimized
                              className="mac-theme-img-light h-full w-full object-contain"
                            />
                            <Image
                              src={iconInfo.duongDanIconDark}
                              alt=""
                              width={128}
                              height={128}
                              unoptimized
                              className="mac-theme-img-dark h-full w-full object-contain"
                            />
                          </span>
                          <p className="mt-2 line-clamp-2 w-full text-[length:var(--text-control)] font-medium leading-[1.35] tracking-[-0.01em] text-[var(--text-primary)]">
                            {tenKhoaHienThi}
                          </p>
                          <p className="mt-0.5 text-[length:var(--text-caption)] font-normal text-[var(--text-primary)] opacity-75 tabular-nums">
                            {dinhDangSo(kp.tongMayTinh)} máy
                          </p>
                        </button>
                      );
                    })}
                  </div>
                )}
              </section>
            );
          });
        }}
      />
    );
  }, [
    boHieuUngVaoBanDau,
    daChuyenTabTang,
    dangKyUrlKyVong,
    dongMenuMay,
    huongChuyen,
    locNhomTangTheoKhoa,
    nhomTangHienThi,
    prefetchKhoaPhong,
    router,
    tangThuTuLoc,
    taoUrlKeySoDo,
    taoUrlSoDo,
    thuTuTang,
  ]);

  const dangOStage1 = dangHienThi && !khoaHienTai;
  const dangOStage2 = dangHienThi && Boolean(khoaHienTai);

  const { openSearch: moTimKiemSoDoHeader } = useMobileHeaderSearch(
    !cayQuery.isLoading && !cayQuery.isError && dangOStage1
      ? {
          value: tuKhoaKhoa,
          placeholder: 'Tìm khoa phòng, mã khoa phòng...',
          ariaLabel: 'Tìm khoa phòng trên sơ đồ tầng',
          onValueChange: setTuKhoaKhoa,
          onClear: () => setTuKhoaKhoa(''),
        }
      : !cayQuery.isLoading && !cayQuery.isError && dangOStage2
        ? {
            value: tuKhoaMay,
            placeholder: 'Tìm máy tính, mã, IP...',
            ariaLabel: 'Tìm máy tính trong khoa phòng',
            onValueChange: (val) => {
              dongMenuMay();
              setTuKhoaMay(val);
            },
            onClear: () => {
              dongMenuMay();
              setTuKhoaMay('');
            },
          }
        : null,
  );

  useMobileHeaderDrill(
    !cayQuery.isLoading && !cayQuery.isError && dangOStage2 && khoaHienTai
      ? {
          title: boGhiChuNgoac(khoaHienTai.tenKhoaPhong),
          backAriaLabel: 'Quay lại sơ đồ tầng',
          onBack: quayLaiSoDoTang,
        }
      : null,
  );

  if (cayQuery.isLoading) {
    return <SoDoCayTangSkeleton hienNutThemKhoa={coTheQuanLyPhong && !anNutThemKhoa} />;
  }

  if (cayQuery.isError) {
    return (
      <ErrorState
        tieuDe="Chưa tải được sơ đồ tầng"
        thongDiep={
          cayQuery.error instanceof Error
            ? cayQuery.error.message
            : 'Hệ thống tạm thời chưa phản hồi.\nNhấn "Thử lại" để tải lại dữ liệu.'
        }
        onThuLai={() => void cayQuery.refetch()}
      />
    );
  }

  const tongMayHienCoTrongKhoa = (mayTinhKhoaQuery.data?.danhSach ?? []).length;
  const dungPortalStage2 = Boolean(stage2Host);

  const noiDungStage2 = khoaStage2 ? (
    /* GIAI ĐOẠN 2: PHÒNG & MÁY TÍNH — CHUYỂN CẢNH WAAPI 2 LỚP NGẮT MƯỢT (BẢO TOÀN VỊ TRÍ CUỘN 0PX GIẬT) */
    <section
      key={khoaStage2.id}
      ref={stage2SectionRef}
      data-sodo-stage2="true"
      data-sodo-exiting={dangThoatStage2 ? 'true' : undefined}
      aria-label={`Danh sách phòng và máy tính thuộc ${boGhiChuNgoac(khoaStage2.tenKhoaPhong)}`}
      aria-hidden={dangThoatStage2 || undefined}
      inert={dangThoatStage2 || undefined}
      style={
        dangThoatStage2
          ? { top: scrollOffsetChuyen - stage2ScrollOffsetChuyen }
          : undefined
      }
      className={cn(
        'space-y-4 pb-16 md:space-y-6 md:pb-0',
        dangThoatStage2
          ? 'pointer-events-none absolute inset-x-0 top-0 z-20 -mx-2 min-h-[calc(100dvh-110px)] select-none bg-[var(--tg-mobile-canvas)] px-2 shadow-[var(--shadow-push-edge)] lg:bg-[var(--bg-canvas)]'
          : drillAnim === 'entering-khoa'
            ? 'relative z-20 -mx-2 min-h-[calc(100dvh-110px)] bg-[var(--tg-mobile-canvas)] px-2 shadow-[var(--shadow-push-edge)] lg:bg-[var(--bg-canvas)]'
            : 'relative z-10',
      )}
    >
      {/* Mobile (< 768px): Dải tóm tắt lọc gọn 1 dòng khi đang lọc phòng hoặc tìm kiếm (tiêu đề + nút quay lại + lọc + thao tác đã gom lên Header Telegram) */}
      {(phongLocId !== 'tat-ca' || tuKhoaMay.trim()) ? (
        <div className="flex items-center justify-between gap-2 px-0.5 text-[length:var(--text-label)] text-[var(--text-primary)] md:hidden">
          <span className="truncate opacity-75">
            {phongLocId !== 'tat-ca'
              ? `Đang lọc: ${
                  boGhiChuNgoac(
                    (khoaStage2.phongLamViec.find((p) => p.id === phongLocId)?.tenPhong ?? '').split(
                      '—',
                    )[0] ?? '',
                  ) || 'Phòng đã chọn'
                }`
              : `Tìm kiếm: "${tuKhoaMay.trim()}"`}
          </span>
          <button
            type="button"
            onClick={() => {
              dongMenuMay();
              setTuKhoaMay('');
              setPhongLocId('tat-ca');
              dangKyUrlKyVong(taoUrlKeySoDo({ phongLoc: 'tat-ca' }));
              thayTheUrlAnToan(router, taoUrlSoDo({ phongLoc: 'tat-ca' }));
            }}
            className="-my-2 inline-flex min-h-[44px] shrink-0 cursor-pointer items-center px-1 font-medium text-[var(--primary)] focus-visible:outline-2 focus-visible:outline-[var(--primary)]"
          >
            Đặt lại
          </button>
        </div>
      ) : null}

      {/* Khối đầu trang Desktop & Tablet (>= 768px): giữ nguyên 100% */}
      <header className="hidden space-y-3.5 md:block">
        {/* Hàng 1: Nút quay lại + Tiêu đề duy nhất + cụm hành động chính/phụ */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <NavIconButton
              huong="lui"
              nhan="Quay lại sơ đồ tầng"
              phimTat="Esc"
              onClick={quayLaiSoDoTang}
              variant="surface"
              size="md"
              tooltipSide="right"
            />
            <h2
              title={boGhiChuNgoac(khoaStage2.tenKhoaPhong)}
              className="min-w-0 flex-1 truncate text-[length:var(--text-alert-title)] font-semibold leading-[1.2] tracking-[-0.025em] text-[var(--text-primary)] sm:text-[length:var(--text-page-title)]"
            >
              {boGhiChuNgoac(khoaStage2.tenKhoaPhong)}
            </h2>
          </div>

          <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">
            {coTheQuanLyPhong || (coTheXoaMay && tongMayHienCoTrongKhoa > 0) ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    aria-label="Thao tác khoa phòng"
                    className="rounded-full whitespace-nowrap"
                  >
                    <MoreHorizontal className="h-4 w-4" aria-hidden="true" /> Thao tác
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  {coTheQuanLyPhong ? (
                    <DropdownMenuItem onSelect={() => setMoThemPhong(true)}>
                      <Plus className="h-4 w-4 shrink-0 text-[var(--text-primary)]" aria-hidden="true" />
                      Thêm phòng
                    </DropdownMenuItem>
                  ) : null}
                  {coTheXoaMay && tongMayHienCoTrongKhoa > 0 ? (
                    <DropdownMenuItem
                      onSelect={() =>
                        setMucTieuXoa({
                          loai: 'khoa',
                          khoaId: khoaStage2.id,
                          tenKhoa: khoaStage2.tenKhoaPhong,
                          soLuong: tongMayHienCoTrongKhoa,
                        })
                      }
                      className="text-[var(--error)] focus:bg-[var(--error-soft)] focus:text-[var(--error)]"
                    >
                      <Trash2 className="h-4 w-4 shrink-0 text-[var(--error)]" aria-hidden="true" />
                      Xóa toàn bộ máy
                    </DropdownMenuItem>
                  ) : null}
                </DropdownMenuContent>
              </DropdownMenu>
            ) : null}

            {coTheThemMay ? (
              <Button
                type="button"
                size="sm"
                onClick={() =>
                  moThemMayTaiPhong(
                    khoaStage2.id,
                    khoaStage2.phongLamViec[0]?.viTri[0]?.id,
                  )
                }
                className="rounded-full whitespace-nowrap"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" /> Thêm máy tính
              </Button>
            ) : null}
          </div>
        </div>

        {/* Hàng 2: Thanh tìm kiếm (Desktop >= md) + lọc phòng + chuyển kiểu xem */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="hidden md:block">
            <MacSearchInput
              phimTatTimKiem={dangHienThi && Boolean(khoaHienTai)}
              value={tuKhoaMay}
              onValueChange={(val) => {
                dongMenuMay();
                setTuKhoaMay(val);
              }}
              placeholder="Tìm máy tính, mã, IP..."
              aria-label="Tìm máy tính trong khoa phòng"
            />
          </div>

          <div className="flex w-full flex-wrap items-center justify-end gap-2 sm:w-auto">
            {khoaStage2.phongLamViec.length > 1 ? (
              <>
                {phongLocId !== 'tat-ca' ? (
                  <TableClearFilterButton
                    onClick={() => {
                      dongMenuMay();
                      setPhongLocId('tat-ca');
                      dangKyUrlKyVong(taoUrlKeySoDo({ phongLoc: 'tat-ca' }));
                      thayTheUrlAnToan(router, taoUrlSoDo({ phongLoc: 'tat-ca' }));
                    }}
                  />
                ) : null}
                <TableFilterButton
                  title="Bộ lọc phòng"
                  mobileTitle="Lọc theo phòng"
                  open={moLocPhong}
                  onOpenChange={setMoLocPhong}
                  activeCount={phongLocId !== 'tat-ca' ? 1 : 0}
                  onReset={() => {
                    dongMenuMay();
                    setPhongLocId('tat-ca');
                    dangKyUrlKyVong(taoUrlKeySoDo({ phongLoc: 'tat-ca' }));
                    thayTheUrlAnToan(router, taoUrlSoDo({ phongLoc: 'tat-ca' }));
                  }}
                >
                  <TableFilterField label="Phòng làm việc">
                    <MacSelect
                      size="md"
                      ariaLabel="Lọc theo phòng"
                      value={phongLocId}
                      onChange={(nextPhong) => {
                        dongMenuMay();
                        setPhongLocId(nextPhong);
                        dangKyUrlKyVong(taoUrlKeySoDo({ phongLoc: nextPhong }));
                        thayTheUrlAnToan(router, taoUrlSoDo({ phongLoc: nextPhong }));
                      }}
                      searchPlaceholder="Tìm phòng..."
                      className="w-full"
                      options={[
                        { value: 'tat-ca', label: 'Tất cả', triggerLabel: 'Phòng' },
                        ...khoaStage2.phongLamViec.map((p) => {
                          const tenNgan = boGhiChuNgoac(p.tenPhong.split('—')[0] ?? p.tenPhong);
                          return {
                            value: p.id,
                            label: tenNgan || p.tenPhong,
                          };
                        }),
                      ]}
                    />
                  </TableFilterField>
                </TableFilterButton>
              </>
            ) : null}

            <div
              role="tablist"
              aria-label="Kiểu hiển thị máy tính"
              className="relative hidden h-[var(--control-h-toolbar)] shrink-0 items-center gap-0.5 rounded-full bg-[var(--bg-track)] p-1 select-none sm:inline-flex"
            >
              <span
                aria-hidden="true"
                className={cn(
                  'mac-sliding-thumb pointer-events-none absolute left-1 top-1 h-8 w-9 rounded-full bg-[var(--bg-track-thumb)] shadow-[var(--shadow-track-thumb)] will-change-transform transition-transform duration-[var(--duration-tab)] ease-[var(--ease-panel)] motion-reduce:transition-none',
                  boCucPhong === 'doc'
                    ? '[transform:translate3d(38px,0,0)]'
                    : '[transform:translate3d(0,0,0)]',
                )}
              />
              {(
                [
                  { giaTri: 'ngang' as const, nhan: 'Dạng lưới', Icon: LayoutGrid },
                  { giaTri: 'doc' as const, nhan: 'Danh sách', Icon: List },
                ] as const
              ).map(({ giaTri, nhan, Icon }) => {
                const dangChon = boCucPhong === giaTri;
                return (
                  <button
                    key={giaTri}
                    type="button"
                    role="tab"
                    aria-selected={dangChon}
                    aria-label={nhan}
                    title={nhan}
                    tabIndex={dangChon ? 0 : -1}
                    data-ripple-tone="track"
                    onClick={() => {
                      if (boCucPhong === giaTri) return;
                      dongMenuMay();
                      setBoCucPhong(giaTri);
                    }}
                    onKeyDown={(e) => {
                      let next: 'ngang' | 'doc' | null = null;
                      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
                        next = boCucPhong === 'ngang' ? 'doc' : 'ngang';
                      } else if (e.key === 'Home') {
                        next = 'ngang';
                      } else if (e.key === 'End') {
                        next = 'doc';
                      }
                      if (!next || next === boCucPhong) return;
                      e.preventDefault();
                      dongMenuMay();
                      setBoCucPhong(next);
                      const sibling =
                        next === 'doc'
                          ? e.currentTarget.nextElementSibling
                          : e.currentTarget.previousElementSibling;
                      if (sibling instanceof HTMLElement) sibling.focus();
                    }}
                    className={cn(
                      'mac-btn-glass-press relative z-10 inline-flex h-8 w-9 items-center justify-center rounded-full transition-[color,background-color,opacity,transform] duration-[var(--duration-fast)] ease-[var(--ease-out)] cursor-pointer focus-visible:!outline-none focus-visible:!shadow-[var(--shadow-focus-inset)]',
                      dangChon
                        ? 'text-[var(--bg-track-thumb-text)] opacity-100'
                        : 'text-[var(--text-primary)] opacity-60 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-track-hover)] [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-100',
                    )}
                  >
                    <Icon className="relative z-[1] h-[16px] w-[16px]" aria-hidden="true" />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </header>

      {mayTinhKhoaQuery.isLoading ? (
        <SoDoCayPhongSkeleton boCucPhong={boCucPhong} />
      ) : mayTinhKhoaQuery.isError ? (
        <ErrorState
          tieuDe="Chưa tải được danh sách máy tính"
          thongDiep={
            mayTinhKhoaQuery.error instanceof Error
              ? mayTinhKhoaQuery.error.message
              : 'Hệ thống tạm thời chưa phản hồi.\nNhấn "Thử lại" để tải lại dữ liệu.'
          }
          onThuLai={() => void mayTinhKhoaQuery.refetch()}
        />
      ) : nhomTheoPhong.length === 0 ? (
        <EmptyState
          minhHoa="trang-thai/toa-nha"
          tieuDe="Chưa có phòng"
          moTa="Thêm phòng để sắp xếp máy tính."
          hanhDong={
            coTheQuanLyPhong ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="rounded-full"
                onClick={() => setMoThemPhong(true)}
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Thêm phòng
              </Button>
            ) : undefined
          }
        />
      ) : (
        <MacTabStage
          key={khoaStage2.id}
          activeKey={khoaChiTietKey}
          order={thuTuChiTietKhoa}
          clipHorizontal
          className={cn('-mx-3 -my-2', canRevealKhoaSauTaiLanh && 'mac-content-reveal')}
          panelClassName={(k) =>
            k.startsWith('ngang::')
              ? 'flex flex-col gap-6 px-3 py-2'
              : 'grid grid-cols-1 gap-6 px-3 py-2 md:grid-cols-2 xl:grid-cols-3'
          }
          renderPanel={(panelKey, { isExiting: isLayoutExiting }) => {
            const [panelBoCuc, panelPhongId] = panelKey.split('::') as ['ngang' | 'doc', string];
            const phongListPanel =
              panelPhongId !== 'tat-ca'
                ? tatCaNhomPhong.filter((p) => p.id === panelPhongId)
                : tatCaNhomPhong;
            return phongListPanel.map((phong) => {
              const tenPhongNgan = boGhiChuNgoac(phong.tenPhong.split('—')[0] ?? phong.tenPhong);
              const coMoHinh3D =
                !MA_KHOA_AN_TREN_MO_HINH.has(khoaStage2.maKhoaPhong) &&
                phong.id !== 'chua-phan-phong';
              const coMenuPhong =
                phong.id !== 'chua-phan-phong' &&
                (coMoHinh3D || coTheThemMay || (coTheXoaMay && phong.mayTinh.length > 0));
              return (
                <section key={phong.id} className="flex min-w-0 flex-col gap-3">
                  <div
                    className={cn(
                      'flex items-center gap-2',
                      panelBoCuc === 'ngang'
                        ? 'justify-between sm:justify-start sm:gap-1.5'
                        : 'justify-between',
                    )}
                  >
                    <h3 className="min-w-0 truncate text-[length:var(--text-subheading)] font-semibold tracking-[-0.015em] text-[var(--text-primary)]">
                      {tenPhongNgan}
                    </h3>

                    {coMenuPhong ? (
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <button
                            type="button"
                            aria-label={`Thao tác phòng ${tenPhongNgan}`}
                            title="Thao tác phòng"
                            className="mac-header-icon-btn !h-8 !w-8"
                          >
                            <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align={panelBoCuc === 'ngang' ? 'start' : 'end'}>
                          {coMoHinh3D ? (
                            <DropdownMenuItem asChild>
                              <Link
                                href={`${pathname}?cheDo=mo-hinh-3d&cap=goc-phong${khoaStage2.thuTuTang >= 0 ? `&tang=${khoaStage2.thuTuTang}` : ''}&khoa=${khoaStage2.id}&phong=${phong.id}`}
                              >
                                <Cube3D className="h-4 w-4 shrink-0 text-[var(--text-primary)]" aria-hidden="true" />
                                Xem trên 3D
                              </Link>
                            </DropdownMenuItem>
                          ) : null}
                          {coTheThemMay ? (
                            <DropdownMenuItem
                              onSelect={() =>
                                moThemMayTaiPhong(khoaStage2.id, phong.viTriMacDinhId)
                              }
                            >
                              <Plus className="h-4 w-4 shrink-0 text-[var(--text-primary)]" aria-hidden="true" />
                              Thêm máy tính
                            </DropdownMenuItem>
                          ) : null}
                          {coTheXoaMay && phong.mayTinh.length > 0 ? (
                            <DropdownMenuItem
                              onSelect={() =>
                                setMucTieuXoa({
                                  loai: 'phong',
                                  phongId: phong.id,
                                  tenPhong: phong.tenPhong,
                                  soLuong: phong.mayTinh.length,
                                })
                              }
                              className="text-[var(--error)] focus:bg-[var(--error-soft)] focus:text-[var(--error)]"
                            >
                              <Trash2 className="h-4 w-4 shrink-0 text-[var(--error)]" aria-hidden="true" />
                              Xóa toàn bộ máy
                            </DropdownMenuItem>
                          ) : null}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    ) : null}
                  </div>

                  {phong.mayTinh.length === 0 ? (
                    tuKhoaMay.trim() ? (
                      <div className="rounded-[var(--radius-12)] bg-[var(--bg-surface)] px-4 py-6 text-center text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-75">
                        Không có máy phù hợp.
                      </div>
                    ) : (
                      <TrangThaiChuaCoMayTinh coNho />
                    )
                  ) : (
                    <div
                      className={cn(
                        panelBoCuc === 'ngang'
                          ? 'grid grid-cols-2 gap-x-2.5 gap-y-4 sm:grid-cols-3 sm:gap-x-3.5 sm:gap-y-5 lg:grid-cols-4 xl:grid-cols-5'
                          : 'flex flex-col gap-2.5',
                      )}
                    >
                      {phong.mayTinh.map((mt) => {
                        const tenMayNgan = boGhiChuNgoac(mt.tenMay);
                        const dangChonThe =
                          !isLayoutExiting &&
                          (mayXemChiTietId === mt.id ||
                            menuTheMoId === mt.id ||
                            contextMenuMay?.item.id === mt.id);
                        return (
                          <div
                            key={mt.id}
                            onMouseEnter={() => !isLayoutExiting && prefetchMayTinh(mt.id)}
                            onPointerDown={() => !isLayoutExiting && prefetchMayTinh(mt.id)}
                            onContextMenu={(e) => {
                              if (isLayoutExiting) return;
                              e.preventDefault();
                              setMenuTheMoId(null);
                              prefetchMayTinh(mt.id);
                              setContextMenuMay({ item: mt, x: e.clientX, y: e.clientY });
                            }}
                            className="group relative"
                          >
                            <Link
                              href={`/may-tinh/${mt.id}`}
                              data-ripple="true"
                              data-selected={dangChonThe ? 'true' : undefined}
                              onClick={(e) => xuLyMoChiTietMay(e, mt.id)}
                              className={cn(
                                'w-full min-w-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)]',
                                panelBoCuc === 'ngang'
                                  ? 'mac-workstation-tile flex h-full flex-col items-center justify-start px-3 pb-3.5 pt-3.5 text-center sm:px-3.5 sm:pb-4 sm:pt-4'
                                  : 'apple-store-card flex items-center justify-between gap-2.5 px-3.5 py-3 pr-11',
                              )}
                            >
                              {panelBoCuc === 'ngang' ? (
                                <>
                                  <span className="mac-workstation-tile-icon relative inline-flex h-[88px] w-[88px] shrink-0 items-center justify-center sm:h-[104px] sm:w-[104px] lg:h-[116px] lg:w-[116px]">
                                    <Image
                                      src={ICON_MAY_TINH_SO_DO.light}
                                      alt=""
                                      width={116}
                                      height={116}
                                      unoptimized
                                      className="mac-theme-img-light h-full w-full object-contain"
                                    />
                                    <Image
                                      src={ICON_MAY_TINH_SO_DO.dark}
                                      alt=""
                                      width={116}
                                      height={116}
                                      unoptimized
                                      className="mac-theme-img-dark h-full w-full object-contain"
                                    />
                                  </span>
                                  <div className="mt-2.5 w-full min-w-0 space-y-0.5">
                                    <p
                                      title={tenMayNgan}
                                      className={cn(
                                        'truncate text-[length:var(--text-control)] tracking-[-0.01em] text-[var(--text-primary)]',
                                        dangChonThe ? 'font-semibold text-[var(--primary)]' : 'font-medium',
                                      )}
                                    >
                                      {tenMayNgan}
                                    </p>
                                    <p className="truncate font-mono text-[length:var(--text-caption)] font-normal leading-tight text-[var(--text-primary)] opacity-70">
                                      {mt.maTaiSan}
                                    </p>
                                  </div>
                                  <div className="mt-2 flex items-center justify-center">
                                    <StatusBadge trangThai={mt.trangThai} />
                                  </div>
                                </>
                              ) : (
                                <>
                                  <div className="flex min-w-0 flex-1 items-center gap-3.5">
                                    <span className="relative inline-flex h-8 w-8 shrink-0 items-center justify-center">
                                      <Image
                                        src={ICON_MAY_TINH_MINI.light}
                                        alt=""
                                        width={32}
                                        height={32}
                                        unoptimized
                                        className="mac-theme-img-light h-full w-full object-contain"
                                      />
                                      <Image
                                        src={ICON_MAY_TINH_MINI.dark}
                                        alt=""
                                        width={32}
                                        height={32}
                                        unoptimized
                                        className="mac-theme-img-dark h-full w-full object-contain"
                                      />
                                    </span>
                                    <div className="min-w-0 flex-1">
                                      <p
                                        className={cn(
                                          'truncate text-[length:var(--text-control)] tracking-[-0.01em] text-[var(--text-primary)]',
                                          dangChonThe ? 'font-semibold text-[var(--primary)]' : 'font-medium',
                                        )}
                                      >
                                        {tenMayNgan}
                                      </p>
                                      <p className="truncate text-[length:var(--text-caption)] font-normal text-[var(--text-primary)] opacity-75">
                                        <span className="font-mono">{mt.maTaiSan}</span>
                                        {' · '}
                                        {mt.ipChinh ? (
                                          <span className="font-mono">{mt.ipChinh}</span>
                                        ) : (
                                          'DHCP'
                                        )}
                                      </p>
                                    </div>
                                  </div>
                                  <div className="shrink-0">
                                    <StatusBadge trangThai={mt.trangThai} />
                                  </div>
                                </>
                              )}
                            </Link>

                            {/* 1 nút ⋯ duy nhất góc thẻ — gom Xem chi tiết, Mở trang hồ sơ, Sửa & Xóa (không trùng nút đỏ) */}
                            <DropdownMenu
                              open={!isLayoutExiting && menuTheMoId === mt.id}
                              onOpenChange={(open) => {
                                if (open) {
                                  setContextMenuMay(null);
                                  prefetchMayTinh(mt.id);
                                  setMenuTheMoId(mt.id);
                                } else if (menuTheMoId === mt.id) {
                                  setMenuTheMoId(null);
                                }
                              }}
                            >
                              <DropdownMenuTrigger asChild>
                                <button
                                  type="button"
                                  aria-label={`Thao tác máy tính ${tenMayNgan}`}
                                  title="Thao tác"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                  }}
                                  className={cn(
                                    'mac-btn-glass-press absolute z-10 inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--text-primary)] transition-[opacity,background-color,transform] duration-[var(--duration-fast)] ease-[var(--ease-out)] data-[state=open]:opacity-100 data-[state=open]:bg-[var(--bg-subtle)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle-hover)] focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] cursor-pointer after:absolute after:-inset-1.5 after:content-[""] md:after:hidden',
                                    panelBoCuc === 'ngang'
                                      ? cn(
                                          'right-2 top-2 opacity-80 [@media(hover:hover)_and_(pointer:fine)]:opacity-0 [@media(hover:hover)_and_(pointer:fine)]:group-hover:opacity-100 group-focus-within:opacity-100',
                                          dangChonThe && '[@media(hover:hover)_and_(pointer:fine)]:opacity-100',
                                        )
                                      : 'right-2 top-1/2 -translate-y-1/2 opacity-60 [@media(hover:hover)_and_(pointer:fine)]:group-hover:opacity-100 group-focus-within:opacity-100',
                                  )}
                                >
                                  <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
                                </button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end" sideOffset={6}>
                                <DropdownMenuItem onSelect={() => moChiTietMayTuMenu(mt)}>
                                  <Eye className="h-4 w-4 shrink-0 text-[var(--text-primary)]" aria-hidden="true" />
                                  <span>Xem chi tiết</span>
                                </DropdownMenuItem>
                                <DropdownMenuItem asChild>
                                  <Link
                                    href={`/may-tinh/${mt.id}`}
                                    onClick={() => {
                                      dongMenuMay();
                                      danhDauHuongDieuHuong('forward');
                                    }}
                                  >
                                    <Maximize2 className="h-4 w-4 shrink-0 text-[var(--text-primary)]" aria-hidden="true" />
                                    <span>Mở trang hồ sơ</span>
                                  </Link>
                                </DropdownMenuItem>
                                {coTheSuaMay ? (
                                  <DropdownMenuItem onSelect={() => void moSuaMay(mt)}>
                                    <Edit className="h-4 w-4 shrink-0 text-[var(--text-primary)]" aria-hidden="true" />
                                    <span>Chỉnh sửa</span>
                                  </DropdownMenuItem>
                                ) : null}
                                {coTheXoaMay ? (
                                  <DropdownMenuItem
                                    onSelect={() => moXacNhanXoaMay(mt)}
                                    className="text-[var(--error)] focus:bg-[var(--error-soft)] focus:text-[var(--error)]"
                                  >
                                    <Trash2 className="h-4 w-4 shrink-0 text-[var(--error)]" aria-hidden="true" />
                                    <span>Xóa máy tính</span>
                                  </DropdownMenuItem>
                                ) : null}
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </section>
              );
            });
          }}
        />
      )}
    </section>
  ) : null;

  return (
    <div
      className={cn(
        'mac-page-push-stage relative space-y-6',
        !dungPortalStage2 && drillAnim !== 'none' && 'overflow-x-clip',
      )}
    >
      {/* Mobile (< 768px): Gom Tìm kiếm + Lọc khoa phòng lên viên thuốc đỉnh phải chuẩn Telegram 2026 */}
      {dangOStage1 ? (
        <MobileTopPillActions>
          <MobileTopPillButton
            ariaLabel="Tìm khoa phòng"
            onClick={moTimKiemSoDoHeader}
          >
            <Search className="h-[19px] w-[19px]" aria-hidden="true" />
          </MobileTopPillButton>
          <MobileTopPillButton
            ariaLabel="Lọc theo khoa phòng"
            badgeCount={khoaLoc ? 1 : 0}
            onClick={() => setMoLocKhoaMobile(true)}
          >
            <Filter filled={Boolean(khoaLoc)} className="h-[19px] w-[19px]" aria-hidden="true" />
          </MobileTopPillButton>
        </MobileTopPillActions>
      ) : dangOStage2 && khoaHienTai ? (
        <>
          <MobileTopPillActions>
            <MobileTopPillButton
              ariaLabel="Tìm máy tính trong khoa phòng"
              onClick={moTimKiemSoDoHeader}
            >
              <Search className="h-[19px] w-[19px]" aria-hidden="true" />
            </MobileTopPillButton>
            {khoaHienTai.phongLamViec.length > 1 ? (
              <MobileTopPillButton
                ariaLabel="Lọc theo phòng"
                badgeCount={phongLocId !== 'tat-ca' ? 1 : 0}
                onClick={() => setMoLocPhongMobile(true)}
              >
                <Filter
                  filled={phongLocId !== 'tat-ca'}
                  className="h-[19px] w-[19px]"
                  aria-hidden="true"
                />
              </MobileTopPillButton>
            ) : null}
            {coTheQuanLyPhong || (coTheXoaMay && tongMayHienCoTrongKhoa > 0) ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <MobileTopPillButton ariaLabel="Thao tác khoa phòng">
                    <MoreVertical className="h-[19px] w-[19px]" aria-hidden="true" />
                  </MobileTopPillButton>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" sideOffset={8}>
                  {coTheQuanLyPhong ? (
                    <DropdownMenuItem onSelect={() => setMoThemPhong(true)}>
                      <Plus className="h-4 w-4 shrink-0 text-[var(--text-primary)]" aria-hidden="true" />
                      Thêm phòng
                    </DropdownMenuItem>
                  ) : null}
                  {coTheXoaMay && tongMayHienCoTrongKhoa > 0 ? (
                    <DropdownMenuItem
                      onSelect={() =>
                        setMucTieuXoa({
                          loai: 'khoa',
                          khoaId: khoaHienTai.id,
                          tenKhoa: khoaHienTai.tenKhoaPhong,
                          soLuong: tongMayHienCoTrongKhoa,
                        })
                      }
                      className="text-[var(--error)] focus:bg-[var(--error-soft)] focus:text-[var(--error)]"
                    >
                      <Trash2 className="h-4 w-4 shrink-0 text-[var(--error)]" aria-hidden="true" />
                      Xóa toàn bộ máy
                    </DropdownMenuItem>
                  ) : null}
                </DropdownMenuContent>
              </DropdownMenu>
            ) : null}
          </MobileTopPillActions>

          {coTheThemMay ? (
            <MobileFloatingFab>
              <button
                type="button"
                aria-label="Thêm máy tính mới"
                onClick={() =>
                  moThemMayTaiPhong(
                    khoaHienTai.id,
                    khoaHienTai.phongLamViec[0]?.viTri[0]?.id,
                  )
                }
                className="tg-primary-fab inline-flex h-[52px] w-[52px] cursor-pointer items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
              >
                <Plus className="h-6 w-6" strokeWidth={2.2} aria-hidden="true" />
              </button>
            </MobileFloatingFab>
          ) : null}

          {khoaHienTai.phongLamViec.length > 1 ? (
            <MobileBottomSheet
              open={moLocPhongMobile}
              onOpenChange={setMoLocPhongMobile}
              title="Lọc theo phòng"
              footer={
                <div className="flex items-center gap-2.5">
                  {phongLocId !== 'tat-ca' ? (
                    <Button
                      type="button"
                      variant="outline"
                      size="lg"
                      className="flex-1 rounded-full"
                      onClick={() => {
                        dongMenuMay();
                        setPhongLocId('tat-ca');
                        dangKyUrlKyVong(taoUrlKeySoDo({ phongLoc: 'tat-ca' }));
                        thayTheUrlAnToan(router, taoUrlSoDo({ phongLoc: 'tat-ca' }));
                        setMoLocPhongMobile(false);
                      }}
                    >
                      Đặt lại
                    </Button>
                  ) : null}
                  <Button
                    type="button"
                    size="lg"
                    className="flex-1 rounded-full"
                    onClick={() => setMoLocPhongMobile(false)}
                  >
                    Áp dụng
                  </Button>
                </div>
              }
            >
              <div className="space-y-3 py-1">
                <TableFilterField label="Phòng làm việc">
                  <MacSelect
                    size="md"
                    ariaLabel="Lọc theo phòng"
                    value={phongLocId}
                    onChange={(nextPhong) => {
                      dongMenuMay();
                      setPhongLocId(nextPhong);
                      dangKyUrlKyVong(taoUrlKeySoDo({ phongLoc: nextPhong }));
                      thayTheUrlAnToan(router, taoUrlSoDo({ phongLoc: nextPhong }));
                      setMoLocPhongMobile(false);
                    }}
                    searchPlaceholder="Tìm phòng..."
                    className="w-full"
                    options={[
                      { value: 'tat-ca', label: 'Tất cả', triggerLabel: 'Phòng' },
                      ...khoaHienTai.phongLamViec.map((p) => {
                        const tenNgan = boGhiChuNgoac(p.tenPhong.split('—')[0] ?? p.tenPhong);
                        return {
                          value: p.id,
                          label: tenNgan || p.tenPhong,
                        };
                      }),
                    ]}
                  />
                </TableFilterField>
              </div>
            </MobileBottomSheet>
          ) : null}
        </>
      ) : null}

      {/* Mobile Bottom Sheet chọn lọc Khoa phòng cho Sơ đồ tầng */}
      <MobileBottomSheet
        open={moLocKhoaMobile}
        onOpenChange={setMoLocKhoaMobile}
        title="Lọc sơ đồ tầng"
        footer={
          <div className="flex items-center gap-2.5">
            {khoaLoc ? (
              <Button
                type="button"
                variant="outline"
                size="lg"
                className="flex-1 rounded-full"
                onClick={() => {
                  setHuongChuyen('idle');
                  setKhoaLoc('');
                  dongMenuMay();
                  dangKyUrlKyVong(taoUrlKeySoDo({ khoaLoc: '', tangLoc: tangThuTuLoc, khoaCay: null }));
                  thayTheUrlAnToan(router, taoUrlSoDo({ khoaLoc: '', tangLoc: tangThuTuLoc, khoaCay: null }));
                  setMoLocKhoaMobile(false);
                }}
              >
                Đặt lại
              </Button>
            ) : null}
            <Button
              type="button"
              size="lg"
              className="flex-1 rounded-full"
              onClick={() => setMoLocKhoaMobile(false)}
            >
              Áp dụng
            </Button>
          </div>
        }
      >
        <div className="space-y-3 py-1">
          <TableFilterField label="Khoa phòng">
            <MacSelect
              size="md"
              ariaLabel="Lọc theo khoa phòng"
              value={khoaLoc}
              onChange={(val) => {
                setHuongChuyen('idle');
                setKhoaLoc(val);
                if (val) {
                  setTangThuTuLoc('tat-ca');
                }
                dongMenuMay();
                const nextTangLoc = val ? 'tat-ca' : tangThuTuLoc;
                dangKyUrlKyVong(taoUrlKeySoDo({ khoaLoc: val, tangLoc: nextTangLoc, khoaCay: null }));
                thayTheUrlAnToan(router, taoUrlSoDo({ khoaLoc: val, tangLoc: nextTangLoc, khoaCay: null }));
                setMoLocKhoaMobile(false);
              }}
              searchPlaceholder="Tìm khoa phòng..."
              className="w-full"
              options={tuyChonKhoa}
            />
          </TableFilterField>
        </div>
      </MobileBottomSheet>

      {/* GIAI ĐOẠN 1: SƠ ĐỒ 9 TẦNG — giữ DOM đã mount để lùi lại tức thì đúng vị trí cuộn, không giải mã lại icon */}
      <div
        ref={stage1InternalRef}
        hidden={!dungPortalStage2 && Boolean(khoaHienTai) && drillAnim !== 'entering-khoa'}
        aria-hidden={Boolean(khoaHienTai) || undefined}
        inert={(!dungPortalStage2 && Boolean(khoaHienTai)) || undefined}
        style={
          !dungPortalStage2 && khoaHienTai && drillAnim === 'entering-khoa' && scrollOffsetChuyen > 0
            ? { top: -scrollOffsetChuyen }
            : undefined
        }
        className={cn(
          'space-y-5 md:space-y-7',
          dungPortalStage2
            ? ''
            : khoaHienTai
              ? drillAnim === 'entering-khoa'
                ? 'pointer-events-none absolute inset-x-0 top-0 z-0 select-none'
                : 'hidden'
              : boHieuUngVaoBanDau
                ? ''
                : 'mac-stage-enter',
        )}
      >
        <div className="space-y-3">
          <TableToolbar
            wrap
            className="hidden md:block"
            search={
              <MacSearchInput
                phimTatTimKiem={dangHienThi && !khoaHienTai}
                value={tuKhoaKhoa}
                onValueChange={setTuKhoaKhoa}
                placeholder="Tìm khoa phòng, mã khoa phòng..."
                aria-label="Tìm khoa phòng"
              />
            }
            filter={
              <>
                {khoaLoc ? (
                  <TableClearFilterButton
                    onClick={() => {
                      setHuongChuyen('idle');
                      setKhoaLoc('');
                      dongMenuMay();
                      dangKyUrlKyVong(
                        taoUrlKeySoDo({
                          khoaLoc: '',
                          tangLoc: tangThuTuLoc,
                          khoaCay: null,
                        }),
                      );
                      thayTheUrlAnToan(
                        router,
                        taoUrlSoDo({
                          khoaLoc: '',
                          tangLoc: tangThuTuLoc,
                          khoaCay: null,
                        }),
                      );
                    }}
                  />
                ) : null}
                <TableFilterButton
                  title="Bộ lọc sơ đồ tầng"
                  open={moLocKhoaDesktop}
                  onOpenChange={setMoLocKhoaDesktop}
                  activeCount={khoaLoc ? 1 : 0}
                  onReset={() => {
                    setHuongChuyen('idle');
                    setKhoaLoc('');
                    dongMenuMay();
                    dangKyUrlKyVong(
                      taoUrlKeySoDo({
                        khoaLoc: '',
                        tangLoc: tangThuTuLoc,
                        khoaCay: null,
                      }),
                    );
                    thayTheUrlAnToan(
                      router,
                      taoUrlSoDo({
                        khoaLoc: '',
                        tangLoc: tangThuTuLoc,
                        khoaCay: null,
                      }),
                    );
                  }}
                >
                  <TableFilterField label="Khoa phòng">
                    <MacSelect
                      size="md"
                      ariaLabel="Lọc theo khoa phòng"
                      value={khoaLoc}
                      onChange={(val) => {
                        setHuongChuyen('idle');
                        setKhoaLoc(val);
                        if (val) {
                          setTangThuTuLoc('tat-ca');
                        }
                        dongMenuMay();
                        const nextTangLoc = val ? 'tat-ca' : tangThuTuLoc;
                        dangKyUrlKyVong(
                          taoUrlKeySoDo({
                            khoaLoc: val,
                            tangLoc: nextTangLoc,
                            khoaCay: null,
                          }),
                        );
                        thayTheUrlAnToan(
                          router,
                          taoUrlSoDo({
                            khoaLoc: val,
                            tangLoc: nextTangLoc,
                            khoaCay: null,
                          }),
                        );
                      }}
                      searchPlaceholder="Tìm khoa phòng..."
                      className="w-full"
                      options={tuyChonKhoa}
                    />
                  </TableFilterField>
                </TableFilterButton>
              </>
            }
            actions={
              coTheQuanLyPhong && !anNutThemKhoa ? (
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={moDialogThemKhoa}
                  className="rounded-full whitespace-nowrap"
                >
                  <Plus className="h-3.5 w-3.5" /> Thêm khoa phòng
                </Button>
              ) : undefined
            }
          />

          {/* Mobile (< 768px): Dải tóm tắt khi đang lọc khoa phòng hoặc tìm kiếm trên Sơ đồ tầng */}
          {(khoaLoc || tuKhoaKhoa.trim()) ? (
            <div className="flex items-center justify-between gap-2 px-0.5 text-[length:var(--text-label)] text-[var(--text-primary)] md:hidden">
              <span className="truncate opacity-75">
                {khoaLoc
                  ? `Đang lọc: ${tuyChonKhoa.find((o) => o.value === khoaLoc)?.label ?? khoaLoc}`
                  : `Tìm kiếm: "${tuKhoaKhoa.trim()}"`}
              </span>
              <button
                type="button"
                onClick={() => {
                  setHuongChuyen('idle');
                  setTuKhoaKhoa('');
                  setKhoaLoc('');
                  setTangThuTuLoc('tat-ca');
                  dongMenuMay();
                  dangKyUrlKyVong(taoUrlKeySoDo({ khoaLoc: '', tangLoc: 'tat-ca', khoaCay: null }));
                  thayTheUrlAnToan(router, taoUrlSoDo({ khoaLoc: '', tangLoc: 'tat-ca', khoaCay: null }));
                }}
                className="shrink-0 cursor-pointer font-medium text-[var(--primary)]"
              >
                Đặt lại
              </button>
            </div>
          ) : null}

          {danhSachTang.length > 0 ? (
            <MacSegmentedControl
              nhanAria="Chọn tầng bệnh viện"
              giaTri={tangThuTuLoc}
              onChange={(next) => {
                setDaChuyenTabTang(true);
                setHuongChuyen('idle');
                setTangThuTuLoc(next);
                setTuKhoaKhoa('');
                dongMenuMay();
                dangKyUrlKyVong(taoUrlKeySoDo({ tangLoc: next, khoaCay: null }));
                thayTheUrlAnToan(router, taoUrlSoDo({ tangLoc: next, khoaCay: null }));
              }}
              cuonNgang
              className="max-w-full"
              danhSach={[
                {
                  giaTri: 'tat-ca',
                  nhan: 'Tất cả',
                },
                ...danhSachTang.map((tg) => ({
                  giaTri: String(tg.thuTu),
                  nhan: tg.tenTang,
                })),
              ]}
            />
          ) : null}
        </div>

          {luoiTangKhoaPhongJsx}
      </div>

      {noiDungStage2 ? (stage2Host ? createPortal(noiDungStage2, stage2Host) : noiDungStage2) : null}

      {/* Menu chuột phải (Context Menu) neo đúng vị trí con trỏ cho thẻ máy tính */}
      <DropdownMenu
        open={Boolean(contextMenuMay)}
        onOpenChange={(open) => {
          if (!open) setContextMenuMay(null);
        }}
      >
        <DropdownMenuTrigger asChild>
          <span
            aria-hidden="true"
            style={{
              position: 'fixed',
              left: contextMenuMay?.x ?? 0,
              top: contextMenuMay?.y ?? 0,
              width: 1,
              height: 1,
              pointerEvents: 'none',
            }}
          />
        </DropdownMenuTrigger>
        {contextMenuMay ? (
          <DropdownMenuContent
            key={`${contextMenuMay.item.id}-${contextMenuMay.x}-${contextMenuMay.y}`}
            align="start"
            side="bottom"
            sideOffset={4}
            onCloseAutoFocus={(e) => e.preventDefault()}
          >
            <DropdownMenuItem onSelect={() => moChiTietMayTuMenu(contextMenuMay.item)}>
              <Eye className="h-4 w-4 shrink-0 text-[var(--text-primary)]" aria-hidden="true" />
              <span>Xem chi tiết</span>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link
                href={`/may-tinh/${contextMenuMay.item.id}`}
                onClick={() => {
                  dongMenuMay();
                  danhDauHuongDieuHuong('forward');
                }}
              >
                <Maximize2 className="h-4 w-4 shrink-0 text-[var(--text-primary)]" aria-hidden="true" />
                <span>Mở trang hồ sơ</span>
              </Link>
            </DropdownMenuItem>
            {coTheSuaMay ? (
              <DropdownMenuItem onSelect={() => void moSuaMay(contextMenuMay.item)}>
                <Edit className="h-4 w-4 shrink-0 text-[var(--text-primary)]" aria-hidden="true" />
                <span>Chỉnh sửa</span>
              </DropdownMenuItem>
            ) : null}
            {coTheXoaMay ? (
              <DropdownMenuItem
                onSelect={() => moXacNhanXoaMay(contextMenuMay.item)}
                className="text-[var(--error)] focus:bg-[var(--error-soft)] focus:text-[var(--error)]"
              >
                <Trash2 className="h-4 w-4 shrink-0 text-[var(--error)]" aria-hidden="true" />
                <span>Xóa máy tính</span>
              </DropdownMenuItem>
            ) : null}
          </DropdownMenuContent>
        ) : null}
      </DropdownMenu>

      {/* Khung trượt chi tiết máy tính bên phải (đủ 7 tab cấu hình, Sửa, Xóa, In QR, 3D gọn 1 chỗ) */}
      <MayTinhChiTietDialog
        mayTinhId={mayXemChiTietId}
        open={Boolean(mayXemChiTietId)}
        onOpenChange={(open) => {
          if (!open) setMayXemChiTietId(null);
        }}
        khoaPhongList={khoaPhongQuery.data ?? []}
        viTriList={viTriQuery.data ?? []}
        onSua={(may) => {
          setMayXemChiTietId(null);
          setMaySuaChiTiet(may);
          setMacDinhKhoaId(may.khoaPhongId);
          setMacDinhViTriId(may.viTriId ?? undefined);
          setMoFormMay(true);
        }}
        onXoa={
          coTheXoaMay
            ? (may) => {
                setMayXemChiTietId(null);
                moXacNhanXoaMay({ id: may.id, tenMay: may.tenMay });
              }
            : undefined
        }
        onSaved={lamMoiDuLieuSauThaoTac}
      />

      {/* Modal Thêm / Sửa máy tính */}
      <MayTinhFormDialog
        open={moFormMay}
        onOpenChange={setMoFormMay}
        khoaPhongList={khoaPhongQuery.data ?? []}
        viTriList={viTriQuery.data ?? []}
        macDinhKhoaPhongId={macDinhKhoaId}
        macDinhViTriId={macDinhViTriId}
        mayTinhSua={maySuaChiTiet}
        onSaved={lamMoiDuLieuSauThaoTac}
      />

      {/* Modal Thêm khoa / phòng / quầy mới vào tầng */}
      <Dialog
        open={moThemKhoa}
        onOpenChange={(open) => {
          if (!taoKhoaMutation.isPending) setMoThemKhoa(open);
        }}
      >
        <DialogContent className="relative flex max-w-[420px] flex-col overflow-hidden p-0">
          <DialogScrollEdge viTri="top" />
          <DialogHeader className="pointer-events-none absolute inset-x-0 top-0 z-20 mb-0 px-4 pb-2 pt-3.5 pr-12 sm:px-4 sm:pt-3.5 sm:pr-12">
            <DialogTitle>Thêm khoa phòng</DialogTitle>
            <DialogDescription className="sr-only">
              Thêm khoa phòng mới vào tầng đã chọn.
            </DialogDescription>
          </DialogHeader>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (taoKhoaMutation.isPending) return;
              taoKhoaMutation.mutate();
            }}
            className="relative flex min-h-0 flex-1 flex-col overflow-hidden"
          >
            <div className="mac-scroll-clean min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-3.5 pb-[72px] pt-[48px] [scroll-padding-bottom:80px] [scroll-padding-top:56px] sm:px-4">
              <FormSection>
                <FormField nhan="Thuộc tầng" batBuoc>
                  <MacSelect
                    ariaLabel="Chọn tầng"
                    value={tangIdMoi}
                    onChange={setTangIdMoi}
                    searchable={false}
                    className="w-full"
                    options={danhSachTangTrongDb.map((t) => ({
                      value: t.id,
                      label: t.tenTang,
                    }))}
                  />
                </FormField>
                <FormField nhan="Mã khoa phòng" htmlFor="sd-ma-khoa" batBuoc>
                  <Input
                    id="sd-ma-khoa"
                    required
                    kieuNhap="ma-dinh-danh"
                    maxLength={32}
                    value={maKhoaMoi}
                    onChange={(e) => setMaKhoaMoi(e.target.value)}
                    placeholder="Ví dụ: KNT, PCNTT (viết tắt không dấu)"
                    className="font-mono placeholder:font-sans"
                  />
                </FormField>
                <FormField nhan="Tên khoa phòng" htmlFor="sd-ten-khoa" batBuoc>
                  <Input
                    id="sd-ten-khoa"
                    required
                    value={tenKhoaMoi}
                    onChange={(e) => setTenKhoaMoi(e.target.value)}
                    placeholder="Ví dụ: Khoa Nội tổng hợp"
                  />
                </FormField>
                <FormField nhan="Người phụ trách" htmlFor="sd-phu-trach">
                  <Input
                    id="sd-phu-trach"
                    value={truongKhoaMoi}
                    onChange={(e) => setTruongKhoaMoi(e.target.value)}
                    placeholder="Họ và tên"
                  />
                </FormField>
              </FormSection>
            </div>
            <DialogScrollEdge viTri="bottom" />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 px-3.5 pb-3.5 pt-4 sm:px-4">
              <FormActions className="pointer-events-auto gap-2 pt-0">
                <Button
                  type="button"
                  variant="control"
                  disabled={taoKhoaMutation.isPending}
                  onClick={() => setMoThemKhoa(false)}
                  className="min-w-[80px]"
                >
                  Hủy
                </Button>
                <Button
                  type="submit"
                  dangTai={taoKhoaMutation.isPending}
                  className="min-w-[112px]"
                >
                  Thêm khoa phòng
                </Button>
              </FormActions>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Modal Thêm phòng mới */}
      <Dialog
        open={moThemPhong}
        onOpenChange={(open) => {
          if (!taoPhongMutation.isPending) setMoThemPhong(open);
        }}
      >
        <DialogContent className="relative flex max-w-[420px] flex-col overflow-hidden p-0">
          <DialogScrollEdge viTri="top" />
          <DialogHeader className="pointer-events-none absolute inset-x-0 top-0 z-20 mb-0 px-4 pb-2 pt-3.5 pr-12 sm:px-4 sm:pt-3.5 sm:pr-12">
            <DialogTitle>Thêm phòng</DialogTitle>
            <DialogDescription className="sr-only">
              Tạo phòng mới trực thuộc{' '}
              {khoaHienTai ? boGhiChuNgoac(khoaHienTai.tenKhoaPhong) : 'khoa phòng'}.
            </DialogDescription>
          </DialogHeader>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (taoPhongMutation.isPending) return;
              taoPhongMutation.mutate();
            }}
            className="relative flex min-h-0 flex-1 flex-col overflow-hidden"
          >
            <div className="mac-scroll-clean min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-3.5 pb-[72px] pt-[48px] [scroll-padding-bottom:80px] [scroll-padding-top:56px] sm:px-4">
              <FormSection
                tieuDe={khoaHienTai ? boGhiChuNgoac(khoaHienTai.tenKhoaPhong) : undefined}
              >
                <FormField nhan="Mã phòng" htmlFor="sd-ma-phong" batBuoc>
                  <Input
                    id="sd-ma-phong"
                    required
                    kieuNhap="ma-dinh-danh"
                    maxLength={32}
                    value={maPhongMoi}
                    onChange={(e) => setMaPhongMoi(e.target.value)}
                    placeholder="Ví dụ: P101, QTN1"
                    className="font-mono placeholder:font-sans"
                  />
                </FormField>
                <FormField nhan="Tên phòng" htmlFor="sd-ten-phong" batBuoc>
                  <Input
                    id="sd-ten-phong"
                    required
                    value={tenPhongMoi}
                    onChange={(e) => setTenPhongMoi(e.target.value)}
                    placeholder="Ví dụ: Phòng Khám 01, Quầy tiếp nhận"
                  />
                </FormField>
              </FormSection>
            </div>
            <DialogScrollEdge viTri="bottom" />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 px-3.5 pb-3.5 pt-4 sm:px-4">
              <FormActions className="pointer-events-auto gap-2 pt-0">
                <Button
                  type="button"
                  variant="control"
                  disabled={taoPhongMutation.isPending}
                  onClick={() => setMoThemPhong(false)}
                  className="min-w-[80px]"
                >
                  Hủy
                </Button>
                <Button
                  type="submit"
                  dangTai={taoPhongMutation.isPending}
                  className="min-w-[112px]"
                >
                  Thêm phòng
                </Button>
              </FormActions>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Dialog Xác nhận xóa (1 máy / cả phòng / cả khoa) */}
      <ConfirmDestructiveDialog
        open={Boolean(mucTieuXoa)}
        onOpenChange={(open) => !open && setMucTieuXoa(null)}
        tieuDe={
          mucTieuXoa?.loai === 'may'
            ? `Xóa máy "${boGhiChuNgoac(mucTieuXoa.mayTinh.tenMay)}"?`
            : mucTieuXoa?.loai === 'phong'
              ? `Xóa ${dinhDangSo(mucTieuXoa.soLuong)} máy trong "${boGhiChuNgoac(mucTieuXoa.tenPhong)}"?`
              : mucTieuXoa?.loai === 'khoa'
                ? `Xóa ${dinhDangSo(mucTieuXoa.soLuong)} máy trong "${boGhiChuNgoac(mucTieuXoa.tenKhoa)}"?`
                : 'Xác nhận xóa?'
        }
        moTa="Máy sẽ chuyển vào mục lưu trữ và có thể khôi phục."
        nhanXacNhan={
          mucTieuXoa?.loai === 'may' ? 'Xóa máy' : 'Xóa tất cả'
        }
        dangXuLy={xoaMutation.isPending}
        onConfirm={() => {
          if (mucTieuXoa && !xoaMutation.isPending) xoaMutation.mutate(mucTieuXoa);
        }}
      />
    </div>
  );
});

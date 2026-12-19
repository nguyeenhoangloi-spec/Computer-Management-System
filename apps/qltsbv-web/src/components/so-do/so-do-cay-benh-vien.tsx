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
} from 'react';
import { createPortal } from 'react-dom';
import { toast } from 'sonner';
import {
  Building2,
  ChevronRight,
  Cube3D,
  MapPin,
  MoreHorizontal,
  Plus,
  Trash2,
} from '@/components/icons/qltsbv-icons';
import {
  MayTinhFormDialog,
  type ViTriLuaChon,
} from '@/components/may-tinh/may-tinh-form-dialog';
import {
  PopoverThongTinMayTinh,
  type NeoPopoverRect,
} from '@/components/so-do/popover-thong-tin-may-tinh';
import {
  MA_KHOA_AN_TREN_MO_HINH,
  MO_TA_TANG_3D,
  THU_TU_KHU_NGOAI,
  layThuTuTangChuan,
} from '@/components/so-do/bo-cuc-khong-gian-3d';
import { layIconKhoaPhong } from '@/components/so-do/icon-khoa-phong';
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
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/empty-error-state';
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
  lopChuyenTab,
  useHuongChuyenTab,
  type HuongChuyenTab,
} from '@/components/ui/segmented-control';
import { StatusBadge } from '@/components/ui/status-badge';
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
  | { loai: 'may'; mayTinh: MayTinhListItem }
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
  stage2Host?: HTMLElement | null;
  boHieuUngVaoBanDau?: boolean;
  dangHienThi?: boolean;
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
  stage2Host = null,
  boHieuUngVaoBanDau = false,
  dangHienThi = true,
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

  // Hover Apple Inspector state (hỗ trợ lướt mượt giữa các máy + fade out khi rời chuột)
  const [hoveredMay, setHoveredMay] = useState<{
    item: MayTinhListItem;
    rect: NeoPopoverRect;
    dangMo: boolean;
  } | null>(null);
  const hidePopoverTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const unmountPopoverTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  /** Chặn sự kiện mouseenter giả khi danh sách máy mới tải trồi lên ngay dưới con trỏ chuột đang đứng yên sau khi bấm vào khoa */
  const choChuotDiChuyenRef = useRef<boolean>(false);
  const mocChuotRef = useRef<{ x: number; y: number } | null>(null);

  const huyHenAnPopover = useCallback(() => {
    if (hidePopoverTimer.current) {
      clearTimeout(hidePopoverTimer.current);
      hidePopoverTimer.current = null;
    }
    if (unmountPopoverTimer.current) {
      clearTimeout(unmountPopoverTimer.current);
      unmountPopoverTimer.current = null;
    }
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
              ? 'Tầng Hầm'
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
              (thuTuChuan === 0 ? 'Tầng Hầm' : `Tầng ${thuTuChuan}`);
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

  const tuyChonKhoa = useMemo(
    () => taoTuyChonLocKhoa(khoaPhongQuery.data ?? [], 'Tất cả khoa'),
    [khoaPhongQuery.data],
  );

  const khoaLocResolved = useMemo(
    () => giaiMaLocKhoaVaTang(khoaPhongQuery.data ?? [], khoaLoc, ''),
    [khoaPhongQuery.data, khoaLoc],
  );

  const nhomTangHienThi = useMemo<TangTrongCay[]>(() => {
    const q = boDauTimKiem(tuKhoaKhoa.trim());
    const locIdSet =
      khoaLocResolved.khoaPhongIds !== null ? new Set(khoaLocResolved.khoaPhongIds) : null;
    const dangLocNangCao = q.length > 0 || locIdSet !== null;

    return danhSachTang
      .filter((tg) => q.length > 0 || tangThuTuLoc === 'tat-ca' || String(tg.thuTu) === tangThuTuLoc)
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
  }, [danhSachTang, khoaLocResolved.khoaPhongIds, tangThuTuLoc, tuKhoaKhoa]);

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
      setHoveredMay(null);
    }
    if (urlPhongLoc !== phongLocId) {
      setPhongLocId(urlPhongLoc);
    }
  }

  const [khoaDangChonPrev, setKhoaDangChonPrev] = useState<string | null>(khoaDangChonId);
  const [prevKhoaForAnim, setPrevKhoaForAnim] = useState<KhoaPhangTrongCay | null>(khoaHienTai);
  const [drillAnim, setDrillAnim] = useState<
    'none' | 'entering-khoa' | 'returning-tang' | 'switching-khoa'
  >('none');
  const [exitingKhoaNode, setExitingKhoaNode] = useState<KhoaPhangTrongCay | null>(null);
  const [scrollOffsetChuyen, setScrollOffsetChuyen] = useState<number>(0);

  if (khoaDangChonPrev !== khoaDangChonId) {
    setKhoaDangChonPrev(khoaDangChonId);
    if (!dangHienThi) {
      setDrillAnim('none');
      setExitingKhoaNode(null);
    } else if (!khoaDangChonPrev && khoaDangChonId) {
      setDrillAnim('entering-khoa');
      setExitingKhoaNode(null);
    } else if (khoaDangChonPrev && !khoaDangChonId) {
      setDrillAnim('returning-tang');
      setExitingKhoaNode(prevKhoaForAnim);
    } else {
      setDrillAnim('switching-khoa');
      setExitingKhoaNode(null);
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
  const khoaCungTangStage2 = useMemo(() => {
    if (!khoaStage2) return [];
    const tang = danhSachTang.find((t) => t.thuTu === khoaStage2.thuTuTang);
    return tang?.khoaList ?? [];
  }, [danhSachTang, khoaStage2]);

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

  useEffect(() => {
    if (drillAnim === 'none') return;
    const timer = window.setTimeout(() => {
      setDrillAnim('none');
      setExitingKhoaNode(null);
    }, 310);
    return () => window.clearTimeout(timer);
  }, [drillAnim, khoaDangChonId]);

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
    huyHenAnPopover();
    setHoveredMay(null);
    choChuotDiChuyenRef.current = true;
    mocChuotRef.current = null;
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
    pendingScrollActionRef.current = 'restore';
    setScrollOffsetChuyen(savedScroll);
    setHuongChuyen('back');
    setKhoaDangChonId(null);
    setPhongLocId('tat-ca');
    setTuKhoaMay('');
    huyHenAnPopover();
    setHoveredMay(null);
    choChuotDiChuyenRef.current = true;
    mocChuotRef.current = null;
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
    huyHenAnPopover,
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
      toast.success(`Đã thêm đơn vị ${tenKhoaMoi.trim()}.`);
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
    onError: (err) => toast.error(err instanceof Error ? err.message : 'Không thể tạo đơn vị'),
  });

  const taoPhongMutation = useMutation({
    mutationFn: () => {
      if (!khoaHienTai) throw new Error('Chưa chọn đơn vị');
      return goiApi(`/khoa-phong/${khoaHienTai.id}/phong`, {
        method: 'POST',
        body: JSON.stringify({ maPhong: maPhongMoi, tenPhong: tenPhongMoi }),
      });
    },
    onSuccess: () => {
      toast.success(`Đã tạo phòng ${tenPhongMoi.trim()}.`);
      setMoThemPhong(false);
      setMaPhongMoi('');
      setTenPhongMoi('');
      lamMoiDuLieuSauThaoTac();
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : 'Không thể tạo phòng mới'),
  });

  const xoaMutation = useMutation({
    mutationFn: async (target: MucTieuXoa) => {
      if (target.loai === 'may') {
        return goiApi(`/may-tinh/${target.mayTinh.id}?lyDo=Xoa%20tu%20so%20do%20phong`, {
          method: 'DELETE',
        });
      }
      if (target.loai === 'phong') {
        return goiApi('/may-tinh/xoa-hang-loat', {
          method: 'POST',
          body: JSON.stringify({
            phongLamViecId: target.phongId,
            lyDo: `Xóa toàn bộ máy trong ${target.tenPhong}`,
          }),
        });
      }
      return goiApi('/may-tinh/xoa-hang-loat', {
        method: 'POST',
        body: JSON.stringify({
          khoaPhongId: target.khoaId,
          lyDo: `Xóa toàn bộ máy trong ${target.tenKhoa}`,
        }),
      });
    },
    onSuccess: (_, target) => {
      if (target.loai === 'may') {
        toast.success(`Đã xóa máy tính ${target.mayTinh.tenMay}.`);
      } else if (target.loai === 'phong') {
        toast.success(`Đã xóa toàn bộ ${target.soLuong} máy trong ${target.tenPhong}.`);
      } else {
        toast.success(`Đã xóa toàn bộ ${target.soLuong} máy trong ${target.tenKhoa}.`);
      }
      setMucTieuXoa(null);
      setHoveredMay(null);
      lamMoiDuLieuSauThaoTac();
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : 'Không thể xóa máy tính'),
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

  const nhomTheoPhong = useMemo(() => {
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

    if (phongLocId !== 'tat-ca') {
      return result.filter((p) => p.id === phongLocId);
    }
    return result;
  }, [khoaStage2, danhSachMayTrongKhoa, phongLocId]);

  useEffect(() => () => huyHenAnPopover(), [huyHenAnPopover]);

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

  // Phím Esc đóng thẻ thông tin nổi hoặc lùi từ chi tiết khoa phòng về sơ đồ tầng
  useEffect(() => {
    if (!dangHienThi) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (laPhimTatBiChan(e)) return;
      if (e.key !== 'Escape' || e.ctrlKey || e.metaKey || e.altKey) return;
      if (dangNhapLieu(e.target) || coOverlayDangMo()) return;

      if (hoveredMay) {
        e.preventDefault();
        huyHenAnPopover();
        setHoveredMay(null);
        return;
      }
      if (khoaDangChonId) {
        e.preventDefault();
        quayLaiSoDoTang();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [dangHienThi, hoveredMay, huyHenAnPopover, khoaDangChonId, quayLaiSoDoTang]);

  function datHenAnPopover() {
    huyHenAnPopover();
    hidePopoverTimer.current = setTimeout(() => {
      setHoveredMay((prev) => (prev ? { ...prev, dangMo: false } : null));
      unmountPopoverTimer.current = setTimeout(() => {
        setHoveredMay(null);
      }, 210);
    }, 150);
  }

  function moPopoverChoThe(item: MayTinhListItem, el: HTMLElement, boQuaChoChuot = false) {
    if (!boQuaChoChuot && choChuotDiChuyenRef.current) return;
    if (boQuaChoChuot) {
      choChuotDiChuyenRef.current = false;
      mocChuotRef.current = null;
    }
    huyHenAnPopover();
    prefetchMayTinh(item.id);
    const r = el.getBoundingClientRect();
    setHoveredMay({
      item,
      dangMo: true,
      rect: {
        left: r.left,
        top: r.top,
        right: r.right,
        bottom: r.bottom,
        width: r.width,
        height: r.height,
      },
    });
  }

  function moThemMayTaiPhong(khoaId: string, viTriId?: string) {
    setMaySuaChiTiet(null);
    setMacDinhKhoaId(khoaId);
    setMacDinhViTriId(viTriId);
    setMoFormMay(true);
  }

  async function moSuaMay(item: MayTinhListItem) {
    setHoveredMay(null);
    try {
      const detail = await goiApi<MayTinhChiTiet>(`/may-tinh/${item.id}`);
      setMaySuaChiTiet(detail);
      setMacDinhKhoaId(detail.khoaPhongId);
      setMacDinhViTriId(detail.viTriId ?? undefined);
      setMoFormMay(true);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Không thể tải thông tin máy tính');
    }
  }

  function moXacNhanXoaMay(item: MayTinhListItem) {
    setHoveredMay(null);
    setMucTieuXoa({ loai: 'may', mayTinh: item });
  }

  const thuTuTang = useMemo(
    () => ['tat-ca', ...danhSachTang.map((tg) => String(tg.thuTu))],
    [danhSachTang],
  );
  const huongLocTang = useHuongChuyenTab(tangThuTuLoc, thuTuTang);

  const thuTuPhong = useMemo(
    () => ['tat-ca', ...(khoaHienTai?.phongLamViec.map((p) => p.id) ?? [])],
    [khoaHienTai],
  );

  const [trangThaiChiTietKhoa, setTrangThaiChiTietKhoa] = useState<{
    khoaId: string | null;
    boCuc: 'ngang' | 'doc';
    phong: string;
    huong: HuongChuyenTab;
  }>({
    khoaId: khoaHienTai?.id ?? null,
    boCuc: boCucPhong,
    phong: phongLocId,
    huong: 'initial',
  });

  const khoaHienTaiId = khoaHienTai?.id ?? null;
  if (
    trangThaiChiTietKhoa.khoaId !== khoaHienTaiId ||
    trangThaiChiTietKhoa.boCuc !== boCucPhong ||
    trangThaiChiTietKhoa.phong !== phongLocId
  ) {
    let huongMoi: HuongChuyenTab = 'initial';
    if (trangThaiChiTietKhoa.khoaId === khoaHienTaiId) {
      if (trangThaiChiTietKhoa.boCuc !== boCucPhong) {
        huongMoi = boCucPhong === 'doc' ? 'forward' : 'back';
      } else if (trangThaiChiTietKhoa.phong !== phongLocId) {
        const prevIdx = thuTuPhong.indexOf(trangThaiChiTietKhoa.phong);
        const nextIdx = thuTuPhong.indexOf(phongLocId);
        if (prevIdx !== -1 && nextIdx !== -1 && prevIdx !== nextIdx) {
          huongMoi = nextIdx > prevIdx ? 'forward' : 'back';
        }
      }
    }
    setTrangThaiChiTietKhoa({
      khoaId: khoaHienTaiId,
      boCuc: boCucPhong,
      phong: phongLocId,
      huong: huongMoi,
    });
  }

  const chonKhoaPhongRef = useRef(chonKhoaPhong);
  chonKhoaPhongRef.current = chonKhoaPhong;

  const luoiTangKhoaPhongJsx = useMemo(() => {
    if (nhomTangHienThi.length === 0) {
      return (
        <EmptyState
          bieuTuong={Building2}
          tieuDe="Không tìm thấy đơn vị"
          moTa="Thử xóa từ khóa hoặc đặt lại bộ lọc khoa và tầng."
        />
      );
    }
    return (
      <div className="overflow-x-clip">
        <div
          key={`${tangThuTuLoc}-${khoaLoc}`}
          className={cn('space-y-8', lopChuyenTab(huongLocTang, { boFadeBanDau: true }))}
        >
          {nhomTangHienThi.map((tang, idx) => {
            const delayMs = [0, 40, 72, 96][Math.min(idx, 3)];
            const khongGianThem = MO_TA_TANG_3D[tang.thuTu]?.khongGianThem ?? [];
            return (
              <section
                key={tang.id}
                aria-label={`${tang.tenTang} gồm ${tang.khoaList.length} đơn vị`}
                className={cn(
                  'space-y-3',
                  !boHieuUngVaoBanDau &&
                    huongChuyen === 'idle' &&
                    huongLocTang === 'initial' &&
                    'apple-floor-tier',
                )}
                style={{ '--tier-delay': `${delayMs}ms` } as CSSProperties}
              >
                <h2 className="text-[18px] font-semibold tracking-[-0.022em] text-[var(--text-primary)]">
                  {tang.tenTang}
                </h2>

                {tang.khoaList.length === 0 ? (
                  <div className="rounded-[var(--radius-window)] bg-[var(--bg-surface)]/70 px-5 py-6 text-xs text-[var(--text-primary)]">
                    {khongGianThem.length > 0
                      ? khongGianThem.map((k) => k.ten).join(' | ')
                      : 'Chưa có đơn vị'}
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
                    {tang.khoaList.map((kp) => {
                      const iconInfo = layIconKhoaPhong(kp.maKhoaPhong);
                      const tenKhoaHienThi = boGhiChuNgoac(kp.tenKhoaPhong);
                      return (
                        <button
                          key={kp.id}
                          type="button"
                          title={tenKhoaHienThi}
                          onClick={() => chonKhoaPhongRef.current(kp.id)}
                          onPointerDown={() => prefetchKhoaPhong(kp.id)}
                          onMouseEnter={() => prefetchKhoaPhong(kp.id)}
                          onFocus={() => prefetchKhoaPhong(kp.id)}
                          className="apple-store-card group flex min-h-[164px] min-w-0 flex-col items-center justify-between px-3 py-4 text-center sm:min-h-[178px] sm:px-4 sm:py-5 cursor-pointer"
                        >
                          <span className="apple-icon-float relative h-16 w-16 shrink-0 overflow-hidden rounded-[var(--radius-12)]">
                            <Image
                              src={iconInfo.duongDanIcon}
                              alt=""
                              width={64}
                              height={64}
                              unoptimized
                              className="h-full w-full object-contain"
                            />
                          </span>
                          <div className="mt-3 flex min-h-[38px] w-full items-center justify-center">
                            <p className="line-clamp-2 text-[13.5px] font-semibold leading-[1.35] tracking-[-0.012em] text-[var(--text-primary)]">
                              {tenKhoaHienThi}
                            </p>
                          </div>
                          <p className="mt-1.5 text-xs font-medium text-[var(--text-primary)] tabular-nums">
                            {dinhDangSo(kp.tongMayTinh)} máy
                          </p>
                          <span
                            aria-hidden="true"
                            className="apple-card-chevron pointer-events-none absolute bottom-3.5 right-3.5 inline-flex h-6 w-6 items-center justify-center rounded-full bg-black/[0.05] text-[var(--text-primary)] dark:bg-white/[0.1]"
                          >
                            <ChevronRight className="h-3.5 w-3.5" strokeWidth={2.2} />
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      </div>
    );
  }, [
    boHieuUngVaoBanDau,
    huongChuyen,
    huongLocTang,
    khoaLoc,
    nhomTangHienThi,
    prefetchKhoaPhong,
    tangThuTuLoc,
  ]);

  if (cayQuery.isLoading) {
    return (
      <div className="mac-skeleton-delayed space-y-4">
        <Skeleton className="h-56 w-full rounded-[var(--radius-sheet)]" />
        <Skeleton className="h-80 w-full rounded-[var(--radius-sheet)]" />
      </div>
    );
  }

  if (cayQuery.isError) {
    return (
      <ErrorState
        thongDiep="Không thể tải sơ đồ cây khoa phòng."
        onThuLai={() => void cayQuery.refetch()}
      />
    );
  }

  const khoaIcon = khoaStage2 ? layIconKhoaPhong(khoaStage2.maKhoaPhong) : null;
  const tongMayHienCoTrongKhoa = (mayTinhKhoaQuery.data?.danhSach ?? []).length;
  const dungPortalStage2 = Boolean(stage2Host);

  const noiDungStage2 = khoaStage2 ? (
    /* GIAI ĐOẠN 2: PHÒNG & MÁY TÍNH — TẤM NỀN ĐẶC PUSH/POP CHUẨN TELEGRAM WEB A (0 CHỒNG CHỮ, 0 CHỚP) */
    <section
      key={khoaStage2.id}
      aria-label={`Danh sách phòng và máy tính thuộc ${khoaStage2.tenKhoaPhong}`}
      aria-hidden={dangThoatStage2 || undefined}
      inert={dangThoatStage2 || undefined}
      onPointerMove={(e) => {
        if (e.pointerType !== 'mouse' || !choChuotDiChuyenRef.current) return;
        const moc = mocChuotRef.current;
        if (!moc) {
          mocChuotRef.current = { x: e.clientX, y: e.clientY };
          return;
        }
        if (Math.hypot(e.clientX - moc.x, e.clientY - moc.y) >= 3) {
          choChuotDiChuyenRef.current = false;
          mocChuotRef.current = null;
        }
      }}
      onAnimationEnd={(e) => {
        if (e.target === e.currentTarget && drillAnim !== 'none') {
          setDrillAnim('none');
          setExitingKhoaNode(null);
        }
      }}
      style={
        dangThoatStage2 && scrollOffsetChuyen > 0
          ? { top: scrollOffsetChuyen }
          : undefined
      }
      className={cn(
        'space-y-6',
        dangThoatStage2
          ? 'pointer-events-none absolute inset-x-0 top-0 z-20 min-h-[calc(100dvh-76px)] bg-[var(--bg-canvas)] shadow-[var(--shadow-push-edge)] mac-panel-view-exit-back'
          : drillAnim === 'entering-khoa'
            ? 'relative z-20 min-h-[calc(100dvh-76px)] bg-[var(--bg-canvas)] shadow-[var(--shadow-push-edge)] mac-panel-view-forward'
            : drillAnim === 'switching-khoa'
              ? cn('relative z-10', huongChuyen === 'back' ? 'mac-tab-back' : 'mac-tab-forward')
              : 'relative z-10',
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2.5 sm:gap-3">
        <div className="flex min-w-0 max-w-full flex-wrap items-center gap-2">
          <NavIconButton
            huong="lui"
            nhan="Quay lại sơ đồ tầng"
            phimTat="Esc"
            onClick={quayLaiSoDoTang}
            variant="surface"
            size="md"
            tooltipSide="right"
          />
          <span className="text-xs font-medium text-[var(--text-primary)]">
            {khoaStage2.tenTang}
          </span>
          <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[var(--text-primary)]" aria-hidden="true" />
          {khoaCungTangStage2.length > 1 ? (
            <MacSelect
              size="sm"
              ariaLabel={`Chuyển đơn vị trong ${khoaStage2.tenTang}`}
              value={khoaStage2.id}
              onChange={(kpId) => chonKhoaPhong(kpId, true)}
              searchPlaceholder="Tìm đơn vị..."
              className="max-w-full sm:max-w-[260px]"
              options={khoaCungTangStage2.map((kp) => ({
                value: kp.id,
                label: boGhiChuNgoac(kp.tenKhoaPhong),
              }))}
            />
          ) : (
            <span
              title={boGhiChuNgoac(khoaStage2.tenKhoaPhong)}
              className="truncate text-xs font-semibold text-[var(--text-primary)]"
            >
              {boGhiChuNgoac(khoaStage2.tenKhoaPhong)}
            </span>
          )}
        </div>

        <div className="flex w-full flex-wrap items-center justify-end gap-2 sm:w-auto">
          {coTheQuanLyPhong || (coTheXoaMay && tongMayHienCoTrongKhoa > 0) ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  aria-label="Thao tác đơn vị"
                  className="rounded-full whitespace-nowrap"
                >
                  <MoreHorizontal className="h-4 w-4" aria-hidden="true" /> Thao tác
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {coTheQuanLyPhong ? (
                  <DropdownMenuItem onSelect={() => setMoThemPhong(true)}>
                    <Plus className="h-4 w-4 shrink-0 text-[var(--text-primary)]" aria-hidden="true" />
                    Thêm phòng làm việc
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
                    Xóa tất cả máy trong đơn vị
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
              <Plus className="h-3.5 w-3.5" aria-hidden="true" /> Thêm máy
            </Button>
          ) : null}
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 flex-1 items-center gap-3.5">
            {khoaIcon ? (
              <span className="relative h-13 w-13 sm:h-14 sm:w-14 shrink-0 overflow-hidden rounded-[18px]">
                <Image
                  src={khoaIcon.duongDanIcon}
                  alt=""
                  width={56}
                  height={56}
                  unoptimized
                  className="h-full w-full object-contain"
                />
              </span>
            ) : null}
            <div className="min-w-0 flex-1">
              <h2 className="text-lg sm:text-2xl font-semibold tracking-[-0.025em] leading-[1.2] text-[var(--text-primary)]">
                {boGhiChuNgoac(khoaStage2.tenKhoaPhong)}
              </h2>
            </div>
          </div>

          <div className="hidden shrink-0 sm:block">
            <MacSegmentedControl
              nhanAria="Hướng sắp xếp dãy máy tính"
              giaTri={boCucPhong}
              onChange={setBoCucPhong}
              danhSach={[
                { giaTri: 'ngang', nhan: 'Ngang' },
                { giaTri: 'doc', nhan: 'Dọc' },
              ]}
            />
          </div>
        </div>

        <div
          className={cn(
            'flex flex-wrap items-center gap-2.5',
            khoaStage2.phongLamViec.length > 1 ? 'justify-between' : 'sm:justify-end',
          )}
        >
          {khoaStage2.phongLamViec.length > 1 ? (
            <MacSegmentedControl
              nhanAria="Lọc theo phòng"
              giaTri={phongLocId}
              onChange={(nextPhong) => {
                setPhongLocId(nextPhong);
                dangKyUrlKyVong(taoUrlKeySoDo({ phongLoc: nextPhong }));
                thayTheUrlAnToan(router, taoUrlSoDo({ phongLoc: nextPhong }));
              }}
              cuonNgang
              danhSach={[
                { giaTri: 'tat-ca', nhan: 'Tất cả' },
                ...khoaStage2.phongLamViec.map((p) => {
                  const tenNgan = boGhiChuNgoac(p.tenPhong.split('—')[0] ?? p.tenPhong);
                  return {
                    giaTri: p.id,
                    nhan: tenNgan || p.tenPhong,
                  };
                }),
              ]}
            />
          ) : null}

          <MacSearchInput
            phimTatTimKiem={dangHienThi && Boolean(khoaHienTai)}
            value={tuKhoaMay}
            onValueChange={setTuKhoaMay}
            placeholder="Tìm máy, mã tài sản, IP..."
            aria-label="Tìm máy trong đơn vị"
          />
        </div>
      </div>

      {mayTinhKhoaQuery.isLoading ? (
        <div className="mac-skeleton-delayed space-y-4">
          <Skeleton className="h-44 w-full rounded-[var(--radius-window)]" />
          <Skeleton className="h-44 w-full rounded-[var(--radius-window)]" />
        </div>
      ) : mayTinhKhoaQuery.isError ? (
        <ErrorState
          thongDiep="Không thể tải danh sách máy tính."
          onThuLai={() => void mayTinhKhoaQuery.refetch()}
        />
      ) : nhomTheoPhong.length === 0 ? (
        <EmptyState
          bieuTuong={MapPin}
          tieuDe="Chưa có phòng làm việc"
          moTa="Thêm phòng làm việc để phân bổ máy tính."
        />
      ) : (
        <div className="overflow-x-clip">
          <div
            key={`${khoaStage2.id}-${boCucPhong}-${phongLocId}`}
            className={cn(
              lopChuyenTab(trangThaiChiTietKhoa.huong, {
                boFadeBanDau: drillAnim === 'entering-khoa' || dangThoatStage2,
              }),
              boCucPhong === 'ngang'
                ? 'flex flex-col gap-5'
                : 'grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3',
            )}
          >
            {nhomTheoPhong.map((phong) => (
              <div
                key={phong.id}
                className="flex min-w-0 flex-col gap-3.5 rounded-[var(--radius-window)] bg-[var(--bg-surface)]/55 p-4 sm:gap-4 sm:rounded-[36px] sm:p-5 dark:bg-white/[0.035]"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="min-w-0 line-clamp-2 text-[15px] font-semibold tracking-[-0.015em] text-[var(--text-primary)]">
                    {boGhiChuNgoac(phong.tenPhong.split('—')[0] ?? phong.tenPhong)}
                  </h3>

                  <div className="flex items-center gap-1.5">
                    {!MA_KHOA_AN_TREN_MO_HINH.has(khoaStage2.maKhoaPhong) &&
                    phong.id !== 'chua-phan-phong' ? (
                      <Button
                        asChild
                        variant="ghost"
                        size="sm"
                        className="rounded-full text-[var(--text-primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-surface)]"
                      >
                        <Link
                          href={`${pathname}?cheDo=mo-hinh-3d&cap=goc-phong${khoaStage2.thuTuTang >= 0 ? `&tang=${khoaStage2.thuTuTang}` : ''}&khoa=${khoaStage2.id}&phong=${phong.id}`}
                        >
                          <Cube3D className="h-3.5 w-3.5" aria-hidden="true" /> Sơ đồ 3D
                        </Link>
                      </Button>
                    ) : null}
                    {phong.id !== 'chua-phan-phong' &&
                    (coTheThemMay || (coTheXoaMay && phong.mayTinh.length > 0)) ? (
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <button
                            type="button"
                            aria-label={`Thao tác phòng ${boGhiChuNgoac(phong.tenPhong.split('—')[0] ?? phong.tenPhong)}`}
                            title="Thao tác phòng"
                            className="mac-nav-icon inline-flex h-11 w-11 md:h-8 md:w-8 shrink-0 items-center justify-center rounded-full cursor-pointer"
                          >
                            <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          {coTheThemMay ? (
                            <DropdownMenuItem
                              onSelect={() =>
                                moThemMayTaiPhong(khoaStage2.id, phong.viTriMacDinhId)
                              }
                            >
                              <Plus className="h-4 w-4 shrink-0 text-[var(--text-primary)]" aria-hidden="true" />
                              Thêm máy vào phòng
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
                              Xóa tất cả máy trong phòng
                            </DropdownMenuItem>
                          ) : null}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    ) : null}
                  </div>
                </div>

                {phong.mayTinh.length === 0 ? (
                  <div className="rounded-[var(--radius-sheet)] bg-[var(--bg-surface)]/75 px-4 py-7 text-center text-xs text-[var(--text-primary)]">
                    Phòng chưa có máy tính.
                  </div>
                ) : (
                  <div
                    className={cn(
                      boCucPhong === 'ngang'
                        ? 'grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5 xl:grid-cols-6'
                        : 'flex flex-col gap-2.5',
                    )}
                  >
                    {phong.mayTinh.map((mt) => (
                      <div
                        key={mt.id}
                        onPointerDown={() => prefetchMayTinh(mt.id)}
                        onPointerEnter={(e) => {
                          if (e.pointerType !== 'mouse') return;
                          moPopoverChoThe(mt, e.currentTarget);
                        }}
                        onPointerMove={(e) => {
                          if (e.pointerType !== 'mouse' || !choChuotDiChuyenRef.current) return;
                          const moc = mocChuotRef.current;
                          if (!moc) {
                            mocChuotRef.current = { x: e.clientX, y: e.clientY };
                            return;
                          }
                          if (Math.hypot(e.clientX - moc.x, e.clientY - moc.y) >= 3) {
                            moPopoverChoThe(mt, e.currentTarget, true);
                          }
                        }}
                        onPointerLeave={(e) => {
                          if (e.pointerType !== 'mouse') return;
                          datHenAnPopover();
                        }}
                        onFocus={(e) => moPopoverChoThe(mt, e.currentTarget, true)}
                        onBlur={datHenAnPopover}
                        className={cn(
                          'apple-store-card group relative [&:has(:focus-visible)]:outline-2 [&:has(:focus-visible)]:outline-offset-2 [&:has(:focus-visible)]:outline-[var(--primary)]',
                          boCucPhong === 'ngang'
                            ? 'flex min-h-[152px] flex-col items-center justify-between px-3.5 py-4 text-center'
                            : 'flex items-center justify-between gap-3 px-4 py-3',
                        )}
                      >
                        <Link
                          href={`/may-tinh/${mt.id}`}
                          className={cn(
                            'min-w-0 focus-visible:outline-none',
                            boCucPhong === 'ngang'
                              ? 'flex w-full flex-col items-center gap-2'
                              : 'flex flex-1 items-center gap-3.5',
                          )}
                        >
                          <Image
                            src="/brand/icons/apple-device-mac-pc.svg"
                            alt=""
                            width={boCucPhong === 'ngang' ? 54 : 36}
                            height={boCucPhong === 'ngang' ? 54 : 36}
                            unoptimized
                            className="apple-icon-float shrink-0"
                          />
                          <div className={cn('min-w-0', boCucPhong === 'ngang' ? 'w-full' : 'flex-1')}>
                            <p className="truncate text-[13px] font-semibold tracking-[-0.01em] text-[var(--text-primary)]">
                              {boGhiChuNgoac(mt.tenMay)}
                            </p>
                            {boCucPhong === 'doc' ? (
                              <p className="truncate text-xs text-[var(--text-primary)]">
                                {mt.ipChinh ? (
                                  <span className="font-mono">{mt.ipChinh}</span>
                                ) : (
                                  'IP tự động'
                                )}
                              </p>
                            ) : null}
                          </div>
                        </Link>

                        <div
                          className={cn(
                            'flex items-center',
                            boCucPhong === 'ngang'
                              ? 'mt-2 justify-center'
                              : 'shrink-0 gap-1.5',
                          )}
                        >
                          <StatusBadge trangThai={mt.trangThai} />
                          {coTheXoaMay ? (
                            <button
                              type="button"
                              aria-label={`Xóa máy ${mt.tenMay}`}
                              title={`Xóa ${mt.tenMay}`}
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                moXacNhanXoaMay(mt);
                              }}
                              className={cn(
                                'mac-btn-glass-press inline-flex h-9 w-9 md:h-7 md:w-7 items-center justify-center rounded-full text-[var(--error)] opacity-100 [@media(hover:hover)_and_(pointer:fine)]:opacity-0 transition-[opacity,background-color,transform] duration-[var(--duration-fast)] ease-[var(--ease-apple)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:opacity-100 focus-visible:opacity-100 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--error-soft)] cursor-pointer',
                                boCucPhong === 'ngang' && 'absolute right-2.5 top-2.5',
                              )}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          ) : null}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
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
      {/* GIAI ĐOẠN 1: SƠ ĐỒ 9 TẦNG — giữ DOM đã mount để lùi lại tức thì đúng vị trí cuộn, không giải mã lại icon */}
      <div
        hidden={!dungPortalStage2 && Boolean(khoaHienTai) && drillAnim !== 'entering-khoa'}
        aria-hidden={Boolean(khoaHienTai) || undefined}
        style={
          !dungPortalStage2 && khoaHienTai && drillAnim === 'entering-khoa' && scrollOffsetChuyen > 0
            ? { top: -scrollOffsetChuyen }
            : undefined
        }
        className={cn(
          'space-y-7',
          dungPortalStage2
            ? ''
            : khoaHienTai
              ? drillAnim === 'entering-khoa'
                ? 'pointer-events-none absolute inset-x-0 top-0 z-0 mac-panel-view-exit-forward'
                : 'hidden'
              : drillAnim === 'returning-tang'
                ? 'mac-panel-view-back'
                : boHieuUngVaoBanDau
                  ? ''
                  : 'mac-stage-enter',
        )}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          {danhSachTang.length > 0 ? (
            <MacSegmentedControl
              nhanAria="Chọn tầng bệnh viện"
              giaTri={tangThuTuLoc}
              onChange={(next) => {
                setHuongChuyen('idle');
                setTangThuTuLoc(next);
                setTuKhoaKhoa('');
                setHoveredMay(null);
                dangKyUrlKyVong(taoUrlKeySoDo({ tangLoc: next, khoaCay: null }));
                thayTheUrlAnToan(router, taoUrlSoDo({ tangLoc: next, khoaCay: null }));
              }}
                cuonNgang
                className="max-w-full bg-[var(--bg-subtle)] p-1"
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

            <div className="flex w-full min-w-0 flex-wrap items-center justify-between gap-2">
              <div className="flex w-full min-w-0 flex-wrap items-center gap-2 sm:w-auto">
                <MacSearchInput
                  phimTatTimKiem={dangHienThi && !khoaHienTai}
                  value={tuKhoaKhoa}
                  onValueChange={setTuKhoaKhoa}
                  placeholder="Tìm đơn vị, mã khoa..."
                  aria-label="Tìm đơn vị"
                />
                <MacSelect
                  size="sm"
                  align="start"
                  ariaLabel="Lọc theo khoa"
                  value={khoaLoc}
                  onChange={(val) => {
                    setHuongChuyen('idle');
                    setKhoaLoc(val);
                    if (val) {
                      setTangThuTuLoc('tat-ca');
                    }
                    setHoveredMay(null);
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
                  searchPlaceholder="Tìm khoa, đơn vị..."
                  className="w-full sm:w-auto sm:max-w-[220px]"
                  options={tuyChonKhoa}
                />
              </div>

              {coTheQuanLyPhong ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const tangHienTai =
                      danhSachTangTrongDb.find((t) => String(t.thuTu) === tangThuTuLoc) ??
                      danhSachTangTrongDb[0];
                    setTangIdMoi(tangHienTai?.id ?? '');
                    setMoThemKhoa(true);
                  }}
                  className="rounded-full whitespace-nowrap"
                >
                  <Plus className="h-3.5 w-3.5" /> Thêm đơn vị
                </Button>
              ) : null}
            </div>
          </div>

          {luoiTangKhoaPhongJsx}
      </div>

      {noiDungStage2 ? (stage2Host ? createPortal(noiDungStage2, stage2Host) : noiDungStage2) : null}

      {/* Floating Apple Inspector Popover */}
      <PopoverThongTinMayTinh
        mayTinh={hoveredMay?.item ?? null}
        anchorRect={hoveredMay?.rect ?? null}
        dangMo={hoveredMay?.dangMo ?? false}
        coTheSua={coTheSuaMay}
        coTheXoa={coTheXoaMay}
        onMouseEnter={huyHenAnPopover}
        onMouseLeave={datHenAnPopover}
        onSua={(item) => void moSuaMay(item)}
        onXoa={moXacNhanXoaMay}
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
            <DialogTitle>Thêm đơn vị</DialogTitle>
            <DialogDescription className="sr-only">
              Thêm đơn vị mới vào tầng đã chọn.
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
                <FormField nhan="Mã đơn vị" htmlFor="sd-ma-khoa" batBuoc>
                  <Input
                    id="sd-ma-khoa"
                    required
                    kieuNhap="ma-dinh-danh"
                    maxLength={32}
                    value={maKhoaMoi}
                    onChange={(e) => setMaKhoaMoi(e.target.value)}
                    placeholder="Viết tắt không dấu"
                    className="font-mono placeholder:font-sans"
                  />
                </FormField>
                <FormField nhan="Tên đơn vị" htmlFor="sd-ten-khoa" batBuoc>
                  <Input
                    id="sd-ten-khoa"
                    required
                    value={tenKhoaMoi}
                    onChange={(e) => setTenKhoaMoi(e.target.value)}
                    placeholder="Tên đầy đủ đơn vị"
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
                  variant="outline"
                  disabled={taoKhoaMutation.isPending}
                  onClick={() => setMoThemKhoa(false)}
                  className="min-w-[80px] font-semibold"
                >
                  Hủy
                </Button>
                <Button
                  type="submit"
                  dangTai={taoKhoaMutation.isPending}
                  className="min-w-[112px] font-semibold"
                >
                  Tạo đơn vị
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
            <DialogTitle>Thêm phòng làm việc</DialogTitle>
            <DialogDescription className="sr-only">
              Tạo phòng mới trực thuộc {khoaHienTai?.tenKhoaPhong ?? 'khoa phòng'}.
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
              <FormSection tieuDe={khoaHienTai?.tenKhoaPhong}>
                <FormField nhan="Mã phòng" htmlFor="sd-ma-phong" batBuoc>
                  <Input
                    id="sd-ma-phong"
                    required
                    kieuNhap="ma-dinh-danh"
                    maxLength={32}
                    value={maPhongMoi}
                    onChange={(e) => setMaPhongMoi(e.target.value)}
                    placeholder="Ký hiệu viết tắt"
                    className="font-mono placeholder:font-sans"
                  />
                </FormField>
                <FormField nhan="Tên phòng" htmlFor="sd-ten-phong" batBuoc>
                  <Input
                    id="sd-ten-phong"
                    required
                    value={tenPhongMoi}
                    onChange={(e) => setTenPhongMoi(e.target.value)}
                    placeholder="Ghi rõ phòng hoặc quầy"
                  />
                </FormField>
              </FormSection>
            </div>
            <DialogScrollEdge viTri="bottom" />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 px-3.5 pb-3.5 pt-4 sm:px-4">
              <FormActions className="pointer-events-auto gap-2 pt-0">
                <Button
                  type="button"
                  variant="outline"
                  disabled={taoPhongMutation.isPending}
                  onClick={() => setMoThemPhong(false)}
                  className="min-w-[80px] font-semibold"
                >
                  Hủy
                </Button>
                <Button
                  type="submit"
                  dangTai={taoPhongMutation.isPending}
                  className="min-w-[112px] font-semibold"
                >
                  Tạo phòng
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
            ? `Xóa máy tính "${mucTieuXoa.mayTinh.tenMay}"?`
            : mucTieuXoa?.loai === 'phong'
              ? `Xóa toàn bộ ${mucTieuXoa.soLuong} máy trong "${mucTieuXoa.tenPhong}"?`
              : mucTieuXoa?.loai === 'khoa'
                ? `Xóa toàn bộ ${mucTieuXoa.soLuong} máy trong "${mucTieuXoa.tenKhoa}"?`
                : 'Xác nhận xóa?'
        }
        moTa="Dữ liệu sẽ được ẩn khỏi sơ đồ và lưu trữ."
        nhanXacNhan={
          mucTieuXoa?.loai === 'may' ? 'Xóa máy tính' : 'Xóa toàn bộ'
        }
        dangXuLy={xoaMutation.isPending}
        onConfirm={() => {
          if (mucTieuXoa && !xoaMutation.isPending) xoaMutation.mutate(mucTieuXoa);
        }}
      />
    </div>
  );
});

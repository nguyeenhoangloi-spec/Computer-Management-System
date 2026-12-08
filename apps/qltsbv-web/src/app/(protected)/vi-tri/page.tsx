'use client';

import {
  MA_QUYEN,
  type KhoaPhongNode,
  type MayTinhListItem,
  type PaginatedResponse,
} from '@qltsbv/types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Fragment, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';
import {
  ArrowDownUp,
  Boxes,
  ChevronRight,
  ChevronsDownUp,
  ChevronsUpDown,
  Layers,
  MapPin,
  Monitor,
  Plus,
  Search,
  Table2,
  X,
} from '@/components/icons/qltsbv-icons';
import {
  BaoVeTrang,
  ChucNangTheoQuyen,
  useBaoCaoThieuQuyen,
} from '@/components/phan-quyen/bao-ve-quyen';
import {
  MA_KHOA_AN_TREN_MO_HINH,
  layTenTangChuan,
  layThuTuTangChuan,
} from '@/components/so-do/bo-cuc-khong-gian-3d';
import { Button } from '@/components/ui/button';
import { NavIconButton } from '@/components/ui/nav-icon-button';
import {
  DataTable,
  DataTableBody,
  DataTableCard,
  DataTableFooter,
  DataTableHead,
  DataTableRow,
  DataTableScroll,
  DataTableTd,
  DataTableTh,
} from '@/components/ui/data-table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/empty-error-state';
import {
  FormActions,
  FormErrorBanner,
  FormField,
  FormSection,
} from '@/components/ui/form-section';
import { Input } from '@/components/ui/input';
import { MacSelect } from '@/components/ui/mac-select';
import { MacSegmentedControl } from '@/components/ui/segmented-control';
import { StatusBadge } from '@/components/ui/status-badge';
import { TableActionIconButton } from '@/components/ui/table-action-button';
import { useNguoiDungHienTai } from '@/hooks/use-nguoi-dung-hien-tai';
import { goiApi } from '@/lib/api-client';
import { boGhiChuNgoac, dinhDangSo } from '@/lib/format';
import { xuLyEscOTimKiem } from '@/lib/keyboard-shortcuts';
import {
  dayUrlAnToan,
  luiVeHoacDieuHuong,
  taoUrlTuQuery,
  thayTheUrlAnToan,
} from '@/lib/lich-su-dieu-huong';
import { cn } from '@/lib/utils';

interface ViTriRow {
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

interface ViTriChuanHoa extends ViTriRow {
  thuTuTang: number;
  tenTang: string;
  tenPhongHienThi: string;
  tenViTriHienThi: string;
  tenKhoaHienThi: string;
  tenViTriKhacPhong: boolean;
  coMoHinh3D: boolean;
}

type CheDoXemViTri = 'theo-tang' | 'bang';
type LocThietBi = '' | 'co-thiet-bi' | 'trong';
type CotSapXep = 'tang' | 'maViTri' | 'tenPhong' | 'khoaPhong' | 'soTaiSan';

function boDauTiengViet(str: string): string {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
}

function chuanHoaSoSanh(text: string): string {
  return text.trim().replace(/\s+/g, ' ').toLowerCase();
}

function tachThuTuTuTenTang(tenTang?: string | null): number | null {
  if (!tenTang) return null;
  if (/hầm/i.test(tenTang)) return 0;
  const m = tenTang.match(/\d+/);
  return m ? Number(m[0]) : null;
}

function ViTriNoiDung() {
  const { coQuyen } = useNguoiDungHienTai();
  const baoCaoThieuQuyen = useBaoCaoThieuQuyen();
  const queryClient = useQueryClient();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const coQuyenQuanLy = coQuyen(MA_QUYEN.KHOA_PHONG_QUAN_LY);
  const coQuyenXemMay = coQuyen(MA_QUYEN.MAY_TINH_XEM);

  const cheDo: CheDoXemViTri = searchParams.get('cheDo') === 'bang' ? 'bang' : 'theo-tang';
  const urlTuKhoa = searchParams.get('tuKhoa') ?? '';
  const khoaPhongId = searchParams.get('khoaPhongId') ?? '';
  const locThietBiRaw = searchParams.get('tinhTrang');
  const locThietBi: LocThietBi =
    locThietBiRaw === 'co-thiet-bi' || locThietBiRaw === 'trong' ? locThietBiRaw : '';
  const viTriParam = searchParams.get('viTri');

  const [prevUrlTuKhoa, setPrevUrlTuKhoa] = useState(urlTuKhoa);
  const [tuKhoa, setTuKhoa] = useState(urlTuKhoa);
  if (urlTuKhoa !== prevUrlTuKhoa) {
    setPrevUrlTuKhoa(urlTuKhoa);
    setTuKhoa(urlTuKhoa);
  }
  const [cotSapXep, setCotSapXep] = useState<CotSapXep>('tang');
  const [huongSapXep, setHuongSapXep] = useState<'asc' | 'desc'>('asc');
  const [tangThuGon, setTangThuGon] = useState<Record<number, boolean>>({});

  const taoUrlViTri = useCallback(
    (next: {
      cheDo?: CheDoXemViTri;
      tuKhoa?: string;
      khoaPhongId?: string;
      locThietBi?: LocThietBi;
      viTriId?: string | null;
    }) => {
      // Đọc trực tiếp từ window.location.search để thao tác nhanh liên tiếp (đổi chế độ + gõ tìm kiếm) không ghi đè nhau
      const p = new URLSearchParams(
        typeof window !== 'undefined' ? window.location.search : searchParams.toString(),
      );
      if (next.cheDo !== undefined) {
        if (next.cheDo === 'bang') p.set('cheDo', 'bang');
        else p.delete('cheDo');
      }
      if (next.tuKhoa !== undefined) {
        const tk = next.tuKhoa.trim();
        if (tk) p.set('tuKhoa', tk);
        else p.delete('tuKhoa');
      }
      if (next.khoaPhongId !== undefined) {
        if (next.khoaPhongId) p.set('khoaPhongId', next.khoaPhongId);
        else p.delete('khoaPhongId');
      }
      if (next.locThietBi !== undefined) {
        if (next.locThietBi) p.set('tinhTrang', next.locThietBi);
        else p.delete('tinhTrang');
      }
      if (next.viTriId !== undefined) {
        if (next.viTriId) p.set('viTri', next.viTriId);
        else p.delete('viTri');
      }
      return taoUrlTuQuery(pathname, p);
    },
    [pathname, searchParams],
  );

  // Đồng bộ từ khóa gõ lên URL (replace để không làm rác lịch sử Back)
  useEffect(() => {
    if (tuKhoa.trim() === urlTuKhoa.trim()) return;
    const t = setTimeout(() => {
      thayTheUrlAnToan(router, taoUrlViTri({ tuKhoa }));
    }, 220);
    return () => clearTimeout(t);
  }, [router, taoUrlViTri, tuKhoa, urlTuKhoa]);

  // Hộp thêm phòng / vị trí mới
  const [moThem, setMoThem] = useState(false);
  const [khoaThemId, setKhoaThemId] = useState('');
  const [maPhongMoi, setMaPhongMoi] = useState('');
  const [tenPhongMoi, setTenPhongMoi] = useState('');
  const [loiForm, setLoiForm] = useState<{
    khoa?: string;
    maPhong?: string;
    tenPhong?: string;
    chung?: string;
  }>({});
  const dangGuiThemRef = useRef(false);
  const maPhongInputRef = useRef<HTMLInputElement | null>(null);
  const tenPhongInputRef = useRef<HTMLInputElement | null>(null);

  const query = useQuery<ViTriRow[]>({
    queryKey: ['vi-tri', 'list'],
    queryFn: () => goiApi<ViTriRow[]>('/vi-tri'),
  });

  const khoaPhongQuery = useQuery<KhoaPhongNode[]>({
    queryKey: ['khoa-phong', 'list'],
    queryFn: () => goiApi<KhoaPhongNode[]>('/khoa-phong'),
    enabled: coQuyenQuanLy && moThem,
  });

  const mayTaiViTriQuery = useQuery<PaginatedResponse<MayTinhListItem>>({
    queryKey: ['may-tinh', 'theo-vi-tri', viTriParam],
    queryFn: () =>
      goiApi<PaginatedResponse<MayTinhListItem>>(
        `/may-tinh?viTriId=${viTriParam ?? ''}&kichThuocTrang=100&sapXep=tenMay&huongSapXep=asc`,
      ),
    enabled: Boolean(viTriParam) && coQuyenXemMay,
  });

  const taoPhongMutation = useMutation({
    mutationFn: (payload: { khoaId: string; maPhong: string; tenPhong: string }) =>
      goiApi(`/khoa-phong/${payload.khoaId}/phong`, {
        method: 'POST',
        body: JSON.stringify({
          maPhong: payload.maPhong,
          tenPhong: payload.tenPhong,
        }),
      }),
    onSuccess: () => {
      toast.success('Đã tạo phòng và vị trí đặt thiết bị mới.');
      setMoThem(false);
      setKhoaThemId('');
      setMaPhongMoi('');
      setTenPhongMoi('');
      setLoiForm({});
      void queryClient.invalidateQueries({ queryKey: ['vi-tri'] });
      void queryClient.invalidateQueries({ queryKey: ['khoa-phong'] });
    },
    onError: (err) => {
      const msg = err instanceof Error ? err.message : 'Không thể tạo vị trí mới.';
      setLoiForm((prev) => ({ ...prev, chung: msg }));
      toast.error(msg);
    },
    onSettled: () => {
      dangGuiThemRef.current = false;
    },
  });

  const danhSachChuanHoa = useMemo<ViTriChuanHoa[]>(() => {
    return (query.data ?? [])
      .map((vt) => {
        const maKhoa = vt.phongLamViec.khoaPhong.maKhoaPhong;
        const thuTuTang = layThuTuTangChuan(
          maKhoa,
          tachThuTuTuTenTang(vt.phongLamViec.tang?.tenTang),
        );
        const tenTang =
          layTenTangChuan(maKhoa, vt.phongLamViec.tang?.tenTang) ??
          (thuTuTang === 0 ? 'Tầng Hầm' : `Tầng ${thuTuTang}`);
        const tenPhongHienThi = boGhiChuNgoac(vt.phongLamViec.tenPhong);
        const tenViTriHienThi = boGhiChuNgoac(vt.tenViTri);
        const tenKhoaHienThi = boGhiChuNgoac(vt.phongLamViec.khoaPhong.tenKhoaPhong);
        const tenViTriKhacPhong =
          chuanHoaSoSanh(tenViTriHienThi) !== chuanHoaSoSanh(tenPhongHienThi);
        return {
          ...vt,
          thuTuTang,
          tenTang: boGhiChuNgoac(tenTang),
          tenPhongHienThi,
          tenViTriHienThi,
          tenKhoaHienThi,
          tenViTriKhacPhong,
          coMoHinh3D: !MA_KHOA_AN_TREN_MO_HINH.has(maKhoa),
        };
      })
      .sort((a, b) => {
        if (a.thuTuTang !== b.thuTuTang) return a.thuTuTang - b.thuTuTang;
        const khoaCmp = a.phongLamViec.khoaPhong.tenKhoaPhong.localeCompare(
          b.phongLamViec.khoaPhong.tenKhoaPhong,
          'vi',
        );
        if (khoaCmp !== 0) return khoaCmp;
        return a.phongLamViec.tenPhong.localeCompare(b.phongLamViec.tenPhong, 'vi');
      });
  }, [query.data]);

  const viTriDangXem = useMemo(
    () => (viTriParam ? danhSachChuanHoa.find((vt) => vt.id === viTriParam) ?? null : null),
    [danhSachChuanHoa, viTriParam],
  );

  const moHopThoaiViTri = useCallback(
    (vt: ViTriChuanHoa) => {
      if (!coQuyenXemMay) {
        baoCaoThieuQuyen(
          MA_QUYEN.MAY_TINH_XEM,
          `Xem danh sách máy tính tại ${vt.phongLamViec.tenPhong}`,
        );
        return;
      }
      // Đảm bảo từ khóa đang gõ đã kịp ghi vào bước lịch sử trước khi mở hộp thoại
      if (tuKhoa.trim() !== urlTuKhoa.trim()) {
        thayTheUrlAnToan(router, taoUrlViTri({ tuKhoa, viTriId: null }));
      }
      dayUrlAnToan(router, taoUrlViTri({ viTriId: vt.id }));
    },
    [baoCaoThieuQuyen, coQuyenXemMay, router, taoUrlViTri, tuKhoa, urlTuKhoa],
  );

  const dongHopThoaiViTri = useCallback(() => {
    luiVeHoacDieuHuong(router, taoUrlViTri({ viTriId: null }), { thayTheNeuKhongKhop: true });
  }, [router, taoUrlViTri]);

  // Danh sách khoa phòng để lọc nhanh
  const tuyChonKhoaPhong = useMemo(() => {
    const map = new Map<string, { id: string; ten: string; ma: string; soViTri: number }>();
    for (const vt of danhSachChuanHoa) {
      const kp = vt.phongLamViec.khoaPhong;
      const cur = map.get(kp.id);
      if (cur) cur.soViTri += 1;
      else map.set(kp.id, { id: kp.id, ten: vt.tenKhoaHienThi, ma: kp.maKhoaPhong, soViTri: 1 });
    }
    return Array.from(map.values()).sort((a, b) => a.ten.localeCompare(b.ten, 'vi'));
  }, [danhSachChuanHoa]);

  const danhSachDaLoc = useMemo(() => {
    const q = boDauTiengViet(tuKhoa.trim());
    const filtered = danhSachChuanHoa.filter((vt) => {
      if (khoaPhongId && vt.phongLamViec.khoaPhong.id !== khoaPhongId) return false;
      if (locThietBi === 'co-thiet-bi' && vt._count.taiSan === 0) return false;
      if (locThietBi === 'trong' && vt._count.taiSan > 0) return false;
      if (q) {
        const hay = boDauTiengViet(
          `${vt.maViTri} ${vt.tenViTri} ${vt.phongLamViec.tenPhong} ${vt.phongLamViec.maPhong} ${vt.phongLamViec.khoaPhong.tenKhoaPhong} ${vt.phongLamViec.khoaPhong.maKhoaPhong} ${vt.tenTang}`,
        );
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (cheDo === 'theo-tang') return filtered;

    const dir = huongSapXep === 'asc' ? 1 : -1;
    return [...filtered].sort((a, b) => {
      if (cotSapXep === 'tang') {
        if (a.thuTuTang !== b.thuTuTang) return (a.thuTuTang - b.thuTuTang) * dir;
        return a.phongLamViec.tenPhong.localeCompare(b.phongLamViec.tenPhong, 'vi');
      }
      if (cotSapXep === 'maViTri') return a.maViTri.localeCompare(b.maViTri, 'vi') * dir;
      if (cotSapXep === 'tenPhong')
        return a.phongLamViec.tenPhong.localeCompare(b.phongLamViec.tenPhong, 'vi') * dir;
      if (cotSapXep === 'khoaPhong')
        return (
          a.phongLamViec.khoaPhong.tenKhoaPhong.localeCompare(
            b.phongLamViec.khoaPhong.tenKhoaPhong,
            'vi',
          ) * dir
        );
      return (a._count.taiSan - b._count.taiSan) * dir;
    });
  }, [danhSachChuanHoa, tuKhoa, khoaPhongId, locThietBi, cheDo, cotSapXep, huongSapXep]);

  const [gioiHanHienThi, setGioiHanHienThi] = useState(50);

  const danhSachHienThi = useMemo(
    () => danhSachDaLoc.slice(0, gioiHanHienThi),
    [danhSachDaLoc, gioiHanHienThi],
  );
  const conLaiChuaHien = Math.max(0, danhSachDaLoc.length - danhSachHienThi.length);

  const nhomTheoTang = useMemo(() => {
    const map = new Map<
      number,
      {
        thuTu: number;
        tenTang: string;
        soKhoa: number;
        soTaiSan: number;
        danhSach: ViTriChuanHoa[];
      }
    >();
    const khoaTheoTang = new Map<number, Set<string>>();

    for (const vt of danhSachHienThi) {
      let group = map.get(vt.thuTuTang);
      if (!group) {
        group = {
          thuTu: vt.thuTuTang,
          tenTang: vt.tenTang,
          soKhoa: 0,
          soTaiSan: 0,
          danhSach: [],
        };
        map.set(vt.thuTuTang, group);
        khoaTheoTang.set(vt.thuTuTang, new Set());
      }
      group.danhSach.push(vt);
      group.soTaiSan += vt._count.taiSan;
      khoaTheoTang.get(vt.thuTuTang)?.add(vt.phongLamViec.khoaPhong.id);
    }

    for (const [thuTu, group] of map.entries()) {
      group.soKhoa = khoaTheoTang.get(thuTu)?.size ?? 0;
    }

    return Array.from(map.values()).sort((a, b) => a.thuTu - b.thuTu);
  }, [danhSachHienThi]);

  const tongTaiSanDangHien = useMemo(
    () => danhSachDaLoc.reduce((acc, vt) => acc + vt._count.taiSan, 0),
    [danhSachDaLoc],
  );

  const dangCoBoLoc = Boolean(tuKhoa.trim() || khoaPhongId || locThietBi);

  function doiSapXep(cot: CotSapXep) {
    if (cotSapXep === cot) {
      setHuongSapXep((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setCotSapXep(cot);
      setHuongSapXep(cot === 'soTaiSan' ? 'desc' : 'asc');
    }
  }

  function datLaiBoLoc() {
    setTuKhoa('');
    thayTheUrlAnToan(
      router,
      taoUrlViTri({ tuKhoa: '', khoaPhongId: '', locThietBi: '', viTriId: null }),
    );
  }

  function kiemTraTruong(ten: 'khoa' | 'maPhong' | 'tenPhong', giaTri: string): string | undefined {
    const v = giaTri.trim();
    if (ten === 'khoa') {
      return v ? undefined : 'Vui lòng chọn khoa phòng quản lý.';
    }
    if (ten === 'maPhong') {
      if (v.length < 2) return 'Mã phòng cần tối thiểu 2 ký tự (ví dụ: P201).';
      if (v.length > 32) return 'Mã phòng tối đa 32 ký tự.';
      return undefined;
    }
    if (v.length < 2) return 'Tên phòng cần tối thiểu 2 ký tự.';
    if (v.length > 160) return 'Tên phòng tối đa 160 ký tự.';
    return undefined;
  }

  function xuLyTaoViTri(e: React.FormEvent) {
    e.preventDefault();
    if (dangGuiThemRef.current || taoPhongMutation.isPending) return;

    const errKhoa = kiemTraTruong('khoa', khoaThemId);
    const errMa = kiemTraTruong('maPhong', maPhongMoi);
    const errTen = kiemTraTruong('tenPhong', tenPhongMoi);

    if (errKhoa || errMa || errTen) {
      setLoiForm({ khoa: errKhoa, maPhong: errMa, tenPhong: errTen });
      if (!errKhoa && errMa) maPhongInputRef.current?.focus();
      else if (!errKhoa && !errMa && errTen) tenPhongInputRef.current?.focus();
      return;
    }

    setLoiForm({});
    dangGuiThemRef.current = true;
    taoPhongMutation.mutate({
      khoaId: khoaThemId,
      maPhong: maPhongMoi.trim().toUpperCase(),
      tenPhong: tenPhongMoi.trim(),
    });
  }

  const tatCaTangDangMo =
    nhomTheoTang.length > 0 && nhomTheoTang.every((g) => !tangThuGon[g.thuTu]);

  function chuyenMoThuTatCaTang() {
    if (tatCaTangDangMo) {
      const next: Record<number, boolean> = {};
      for (const g of nhomTheoTang) next[g.thuTu] = true;
      setTangThuGon(next);
    } else {
      setTangThuGon({});
    }
  }

  return (
    <div className="flex flex-col gap-3.5 md:h-[calc(100dvh-124px)] md:min-h-[480px]">
      {/* Tiêu đề & chuyển chế độ */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="text-xl font-semibold">Vị trí</h1>
          <span className="inline-flex min-w-[8.5rem] justify-center rounded-full bg-[var(--bg-surface)] px-2.5 py-0.5 text-xs font-medium tabular-nums text-[var(--text-secondary)] shadow-[var(--shadow-subtle)]">
            {!query.isLoading && !query.isError
              ? `${dinhDangSo(danhSachDaLoc.length)} vị trí · ${dinhDangSo(tongTaiSanDangHien)} thiết bị`
              : '—'}
          </span>
        </div>

        <div className="flex max-w-full flex-wrap items-center gap-2">
          <MacSegmentedControl
            nhanAria="Chế độ xem danh sách vị trí"
            giaTri={cheDo}
            onChange={(next) => thayTheUrlAnToan(router, taoUrlViTri({ cheDo: next }))}
            danhSach={[
              {
                giaTri: 'theo-tang',
                nhan: 'Theo tầng',
                icon: <Layers className="h-3.5 w-3.5 shrink-0" />,
              },
              {
                giaTri: 'bang',
                nhan: 'Danh sách',
                icon: <Table2 className="h-3.5 w-3.5 shrink-0" />,
              },
            ]}
          />

          <ChucNangTheoQuyen
            quyen={MA_QUYEN.KHOA_PHONG_QUAN_LY}
            tenChucNang="Thêm vị trí / phòng làm việc mới"
            nhanKhiKhoa="Thêm vị trí"
            classNameNutKhoa="rounded-full"
          >
            <Button
              type="button"
              size="sm"
              className="rounded-full"
              onClick={() => {
                setLoiForm({});
                setMoThem(true);
              }}
            >
              <Plus className="h-4 w-4" /> Thêm vị trí
            </Button>
          </ChucNangTheoQuyen>
        </div>
      </div>

      {/* Thanh tìm kiếm & lọc theo khoa / thiết bị */}
      <div className="mac-card shrink-0 p-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative w-full min-w-0 sm:min-w-[230px] sm:flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
            <Input
              data-phim-tat-tim-kiem="true"
              inputMode="search"
              enterKeyHint="search"
              autoComplete="off"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              className="pl-9 pr-8"
              placeholder="Tìm mã, tên phòng, khoa phòng..."
              aria-label="Tìm kiếm vị trí theo mã, tên phòng hoặc khoa phòng"
              value={tuKhoa}
              onChange={(e) => setTuKhoa(e.target.value)}
              onKeyDown={(e) => xuLyEscOTimKiem(e, tuKhoa, () => setTuKhoa(''))}
            />
            {tuKhoa ? (
              <button
                type="button"
                aria-label="Xóa từ khóa tìm kiếm"
                onClick={() => setTuKhoa('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-[var(--text-muted)] transition-[background-color,color,scale] duration-150 ease-[var(--ease-out)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] active:scale-[0.94] after:absolute after:-inset-2 after:content-[''] md:after:hidden cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            ) : null}
          </div>

          <MacSelect
            size="sm"
            align="end"
            ariaLabel="Lọc theo khoa phòng"
            value={khoaPhongId}
            onChange={(next) => thayTheUrlAnToan(router, taoUrlViTri({ khoaPhongId: next }))}
            searchPlaceholder="Tìm khoa phòng..."
            className="w-full sm:w-auto sm:min-w-[195px]"
            options={[
              { value: '', label: 'Tất cả khoa phòng' },
              ...tuyChonKhoaPhong.map((kp) => ({
                value: kp.id,
                label: kp.ten,
                meta: `${kp.soViTri} vị trí`,
              })),
            ]}
          />

          <MacSelect
            size="sm"
            align="end"
            ariaLabel="Lọc theo tình trạng thiết bị"
            value={locThietBi}
            onChange={(v) =>
              thayTheUrlAnToan(router, taoUrlViTri({ locThietBi: v as LocThietBi }))
            }
            searchable={false}
            className="w-full sm:w-auto"
            options={[
              { value: '', label: 'Mọi tình trạng' },
              { value: 'co-thiet-bi', label: 'Có thiết bị' },
              { value: 'trong', label: 'Chưa có thiết bị' },
            ]}
          />

          {cheDo === 'theo-tang' ? (
            <button
              type="button"
              disabled={nhomTheoTang.length <= 1}
              aria-pressed={!tatCaTangDangMo}
              aria-label={tatCaTangDangMo ? 'Thu gọn tất cả tầng' : 'Mở tất cả tầng'}
              title={tatCaTangDangMo ? 'Thu gọn tất cả tầng' : 'Mở tất cả tầng'}
              onClick={chuyenMoThuTatCaTang}
              className="mac-btn-glass-press hidden h-[34px] w-[34px] shrink-0 items-center justify-center rounded-full bg-[var(--bg-subtle)] text-[var(--text-secondary)] transition-colors [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle-hover)] [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--text-primary)] disabled:pointer-events-none disabled:opacity-40 cursor-pointer md:inline-flex focus-visible:outline-2 focus-visible:outline-[var(--primary)]"
            >
              {tatCaTangDangMo ? (
                <ChevronsDownUp className="h-4 w-4" />
              ) : (
                <ChevronsUpDown className="h-4 w-4" />
              )}
            </button>
          ) : null}

          {dangCoBoLoc ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="rounded-full"
              onClick={datLaiBoLoc}
            >
              Xóa bộ lọc
            </Button>
          ) : null}
        </div>
      </div>

      {/* Khu vực nội dung chính */}
      {query.isLoading ? (
        <Skeleton className="h-72 w-full" />
      ) : query.isError ? (
        <ErrorState
          thongDiep="Không thể tải danh sách vị trí."
          onThuLai={() => void query.refetch()}
        />
      ) : danhSachDaLoc.length === 0 ? (
        <EmptyState
          tieuDe="Không tìm thấy vị trí phù hợp"
          moTa={
            dangCoBoLoc
              ? 'Thử đổi từ khóa tìm kiếm hoặc bỏ bộ lọc đang chọn.'
              : 'Chưa có vị trí đặt thiết bị nào được khai báo.'
          }
          hanhDong={
            dangCoBoLoc ? (
              <Button type="button" variant="outline" size="sm" onClick={datLaiBoLoc}>
                Hiển thị tất cả vị trí
              </Button>
            ) : undefined
          }
        />
      ) : (
        <>
          {/* Giao diện thẻ gọn cho màn hình nhỏ (< md) */}
          <div className="space-y-3 md:hidden">
            {nhomTheoTang.map((group) => {
              const dangThu = Boolean(tangThuGon[group.thuTu]);
              return (
                <section key={group.thuTu} className="mac-card overflow-hidden">
                  <button
                    type="button"
                    aria-expanded={!dangThu}
                    onClick={() =>
                      setTangThuGon((prev) => ({ ...prev, [group.thuTu]: !prev[group.thuTu] }))
                    }
                    className="flex min-h-[46px] w-full items-center justify-between gap-2 bg-[var(--bg-inset)] px-3.5 py-2.5 text-left transition-colors duration-150 ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-inset-hover)] active:bg-[var(--bg-inset-hover)] cursor-pointer"
                  >
                    <div className="flex items-center gap-2">
                      <ChevronRight
                        className={cn(
                          'h-4 w-4 text-[var(--text-muted)] transition-transform duration-150',
                          !dangThu && 'rotate-90',
                        )}
                      />
                      <span className="text-sm font-semibold text-[var(--text-primary)]">
                        {group.tenTang}
                      </span>
                    </div>
                    <span className="shrink-0 whitespace-nowrap text-xs font-medium tabular-nums text-[var(--text-secondary)]">
                      {dinhDangSo(group.danhSach.length)} vị trí · {dinhDangSo(group.soTaiSan)} máy
                    </span>
                  </button>

                  {!dangThu ? (
                    <div className="divide-y divide-[var(--border)]">
                      {group.danhSach.map((vt) => (
                        <div key={vt.id} className="space-y-2 p-3.5">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <span className="font-mono text-xs font-semibold text-[var(--text-primary)] [overflow-wrap:anywhere]">
                                {vt.maViTri}
                              </span>
                              <p className="mt-0.5 text-sm font-semibold leading-snug text-[var(--text-primary)] [overflow-wrap:anywhere]">
                                {vt.tenPhongHienThi}
                              </p>
                              {vt.tenViTriKhacPhong ? (
                                <p className="text-xs text-[var(--text-muted)] [overflow-wrap:anywhere]">
                                  Vị trí: {vt.tenViTriHienThi}
                                </p>
                              ) : null}
                            </div>
                            <span
                              className={cn(
                                'shrink-0 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold tabular-nums',
                                vt._count.taiSan > 0
                                  ? 'bg-[var(--primary-soft)] text-[var(--primary)]'
                                  : 'bg-[var(--bg-subtle)] text-[var(--text-muted)]',
                              )}
                            >
                              {vt._count.taiSan > 0
                                ? `${dinhDangSo(vt._count.taiSan)} máy`
                                : 'Trống'}
                            </span>
                          </div>

                          <p className="text-xs text-[var(--text-secondary)] [overflow-wrap:anywhere]">
                            {vt.tenKhoaHienThi}
                          </p>

                          <div className="flex flex-wrap items-center gap-2 pt-0.5">
                            <Button
                              type="button"
                              variant="secondary"
                              size="sm"
                              className="rounded-full"
                              onClick={() => moHopThoaiViTri(vt)}
                            >
                              <Monitor className="h-3.5 w-3.5" /> Xem thiết bị
                            </Button>
                            {vt.coMoHinh3D ? (
                              <Button
                                asChild
                                variant="outline"
                                size="sm"
                                className="rounded-full"
                              >
                                <Link
                                  href={`/khoa-phong?cheDo=mo-hinh-3d&khoa=${vt.phongLamViec.khoaPhong.id}&phong=${vt.phongLamViec.id}`}
                                >
                                  <Boxes className="h-3.5 w-3.5" /> Xem 3D
                                </Link>
                              </Button>
                            ) : null}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : null}
                </section>
              );
            })}
          </div>

          {/* Giao diện bảng quản lý trên Tablet & Desktop (>= md) */}
          <DataTableCard className="hidden min-h-0 md:flex md:flex-initial md:flex-col">
            <DataTableScroll className="max-h-none min-h-0 flex-initial">
              <DataTable>
                <DataTableHead>
                  <tr>
                    <DataTableTh className="w-[162px]">
                      {cheDo === 'bang' ? (
                        <button
                          type="button"
                          onClick={() => doiSapXep('maViTri')}
                          className="inline-flex items-center gap-1 transition-[color,transform] duration-150 ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--text-primary)] active:scale-[0.97] cursor-pointer"
                        >
                          Mã vị trí <ArrowDownUp className="h-3 w-3 opacity-60" />
                        </button>
                      ) : (
                        'Mã vị trí'
                      )}
                    </DataTableTh>
                    <DataTableTh>
                      {cheDo === 'bang' ? (
                        <button
                          type="button"
                          onClick={() => doiSapXep('tenPhong')}
                          className="inline-flex items-center gap-1 transition-[color,transform] duration-150 ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--text-primary)] active:scale-[0.97] cursor-pointer"
                        >
                          Phòng / Vị trí <ArrowDownUp className="h-3 w-3 opacity-60" />
                        </button>
                      ) : (
                        'Phòng / Vị trí'
                      )}
                    </DataTableTh>
                    {cheDo === 'bang' ? (
                      <DataTableTh className="w-[144px]">
                        <button
                          type="button"
                          onClick={() => doiSapXep('tang')}
                          className="inline-flex items-center gap-1 transition-[color,transform] duration-150 ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--text-primary)] active:scale-[0.97] cursor-pointer"
                        >
                          Tầng <ArrowDownUp className="h-3 w-3 opacity-60" />
                        </button>
                      </DataTableTh>
                    ) : null}
                    <DataTableTh>
                      {cheDo === 'bang' ? (
                        <button
                          type="button"
                          onClick={() => doiSapXep('khoaPhong')}
                          className="inline-flex items-center gap-1 transition-[color,transform] duration-150 ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--text-primary)] active:scale-[0.97] cursor-pointer"
                        >
                          Khoa phòng <ArrowDownUp className="h-3 w-3 opacity-60" />
                        </button>
                      ) : (
                        'Khoa phòng'
                      )}
                    </DataTableTh>
                    <DataTableTh className="w-[104px] text-right">
                      {cheDo === 'bang' ? (
                        <button
                          type="button"
                          onClick={() => doiSapXep('soTaiSan')}
                          className="inline-flex items-center gap-1 transition-[color,transform] duration-150 ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--text-primary)] active:scale-[0.97] cursor-pointer"
                        >
                          Thiết bị <ArrowDownUp className="h-3 w-3 opacity-60" />
                        </button>
                      ) : (
                        'Thiết bị'
                      )}
                    </DataTableTh>
                    <DataTableTh className="w-[100px] text-right">Thao tác</DataTableTh>
                  </tr>
                </DataTableHead>

                <DataTableBody>
                  {cheDo === 'theo-tang'
                    ? nhomTheoTang.map((group) => {
                        const dangThu = Boolean(tangThuGon[group.thuTu]);
                        return (
                          <Fragment key={group.thuTu}>
                            <tr className="bg-[var(--bg-inset)]">
                              <td colSpan={5} className="p-0">
                                <button
                                  type="button"
                                  aria-expanded={!dangThu}
                                  onClick={() =>
                                    setTangThuGon((prev) => ({
                                      ...prev,
                                      [group.thuTu]: !prev[group.thuTu],
                                    }))
                                  }
                                  className="flex w-full items-center justify-between gap-3 px-3.5 py-2 text-left transition-colors duration-150 ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-inset-hover)] active:bg-[var(--bg-inset-hover)] cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[var(--primary)]"
                                >
                                  <span className="inline-flex items-center gap-2">
                                    <ChevronRight
                                      className={cn(
                                        'h-3.5 w-3.5 text-[var(--text-muted)] transition-transform duration-150',
                                        !dangThu && 'rotate-90',
                                      )}
                                    />
                                    <span className="text-[13px] font-semibold text-[var(--text-primary)]">
                                      {group.tenTang}
                                    </span>
                                  </span>
                                  <span className="whitespace-nowrap text-xs font-medium tabular-nums text-[var(--text-secondary)]">
                                    {dinhDangSo(group.soKhoa)} đơn vị · {dinhDangSo(group.danhSach.length)} vị trí ·{' '}
                                    <span className="font-semibold text-[var(--text-primary)]">
                                      {dinhDangSo(group.soTaiSan)} thiết bị
                                    </span>
                                  </span>
                                </button>
                              </td>
                            </tr>

                            {!dangThu
                              ? group.danhSach.map((vt) => (
                                  <DataTableRow key={vt.id}>
                                    <DataTableTd className="max-w-[180px] font-mono text-xs font-semibold text-[var(--text-primary)]">
                                      <span className="block truncate" title={vt.maViTri}>
                                        {vt.maViTri}
                                      </span>
                                    </DataTableTd>
                                    <DataTableTd className="max-w-[280px]">
                                      <div className="flex items-start gap-2">
                                        <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
                                        <div className="min-w-0">
                                          <p
                                            title={vt.tenPhongHienThi}
                                            className="line-clamp-2 text-[13px] font-medium leading-snug text-[var(--text-primary)] [overflow-wrap:anywhere]"
                                          >
                                            {vt.tenPhongHienThi}
                                          </p>
                                          {vt.tenViTriKhacPhong ? (
                                            <p
                                              title={vt.tenViTriHienThi}
                                              className="mt-0.5 line-clamp-1 text-xs text-[var(--text-muted)] [overflow-wrap:anywhere]"
                                            >
                                              Vị trí: {vt.tenViTriHienThi}
                                            </p>
                                          ) : null}
                                        </div>
                                      </div>
                                    </DataTableTd>
                                    <DataTableTd className="max-w-[220px] text-xs text-[var(--text-secondary)]">
                                      <p className="line-clamp-2 [overflow-wrap:anywhere]" title={vt.tenKhoaHienThi}>
                                        {vt.tenKhoaHienThi}
                                      </p>
                                    </DataTableTd>
                                    <DataTableTd className="whitespace-nowrap text-right">
                                      <button
                                        type="button"
                                        onClick={() => moHopThoaiViTri(vt)}
                                        className={cn(
                                          'inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold tabular-nums transition-opacity [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-85 cursor-pointer',
                                          vt._count.taiSan > 0
                                            ? 'bg-[var(--primary-soft)] text-[var(--primary)]'
                                            : 'bg-[var(--bg-subtle)] text-[var(--text-muted)]',
                                        )}
                                      >
                                        {vt._count.taiSan > 0
                                          ? `${dinhDangSo(vt._count.taiSan)} máy`
                                          : 'Trống'}
                                      </button>
                                    </DataTableTd>
                                    <DataTableTd className="whitespace-nowrap text-right">
                                      <div className="inline-flex items-center justify-end gap-1 whitespace-nowrap">
                                        <TableActionIconButton
                                          onClick={() => moHopThoaiViTri(vt)}
                                          nhan={`Xem thiết bị tại ${vt.tenPhongHienThi}`}
                                          tooltip="Xem thiết bị"
                                          tone="primary"
                                          icon={<Monitor className="h-4 w-4" aria-hidden="true" />}
                                        />
                                        {vt.coMoHinh3D ? (
                                          <TableActionIconButton
                                            href={`/khoa-phong?cheDo=mo-hinh-3d&khoa=${vt.phongLamViec.khoaPhong.id}&phong=${vt.phongLamViec.id}`}
                                            nhan={`Xem ${vt.tenPhongHienThi} trên mô hình 3D`}
                                            tooltip="Xem trên mô hình 3D"
                                            tone="neutral"
                                            icon={<Boxes className="h-4 w-4" aria-hidden="true" />}
                                          />
                                        ) : null}
                                      </div>
                                    </DataTableTd>
                                  </DataTableRow>
                                ))
                              : null}
                          </Fragment>
                        );
                      })
                    : danhSachHienThi.map((vt) => (
                        <DataTableRow key={vt.id}>
                          <DataTableTd className="max-w-[180px] font-mono text-xs font-semibold text-[var(--text-primary)]">
                            <span className="block truncate" title={vt.maViTri}>
                              {vt.maViTri}
                            </span>
                          </DataTableTd>
                          <DataTableTd className="max-w-[280px]">
                            <div className="flex items-start gap-2">
                              <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
                              <div className="min-w-0">
                                <p
                                  title={vt.tenPhongHienThi}
                                  className="line-clamp-2 text-[13px] font-medium leading-snug text-[var(--text-primary)] [overflow-wrap:anywhere]"
                                >
                                  {vt.tenPhongHienThi}
                                </p>
                                {vt.tenViTriKhacPhong ? (
                                  <p
                                    title={vt.tenViTriHienThi}
                                    className="mt-0.5 line-clamp-1 text-xs text-[var(--text-muted)] [overflow-wrap:anywhere]"
                                  >
                                    Vị trí: {vt.tenViTriHienThi}
                                  </p>
                                ) : null}
                              </div>
                            </div>
                          </DataTableTd>
                          <DataTableTd className="whitespace-nowrap">
                            <span
                              title={vt.tenTang}
                              className="inline-flex whitespace-nowrap rounded-full bg-[var(--bg-subtle)] px-2.5 py-0.5 text-xs font-medium text-[var(--text-primary)]"
                            >
                              {vt.tenTang}
                            </span>
                          </DataTableTd>
                          <DataTableTd className="max-w-[220px] text-xs text-[var(--text-secondary)]">
                            <p className="line-clamp-2 [overflow-wrap:anywhere]" title={vt.tenKhoaHienThi}>
                              {vt.tenKhoaHienThi}
                            </p>
                          </DataTableTd>
                          <DataTableTd className="whitespace-nowrap text-right">
                            <button
                              type="button"
                              onClick={() => moHopThoaiViTri(vt)}
                              className={cn(
                                'inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold tabular-nums transition-opacity [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-85 cursor-pointer',
                                vt._count.taiSan > 0
                                  ? 'bg-[var(--primary-soft)] text-[var(--primary)]'
                                  : 'bg-[var(--bg-subtle)] text-[var(--text-muted)]',
                              )}
                            >
                              {vt._count.taiSan > 0
                                ? `${dinhDangSo(vt._count.taiSan)} máy`
                                : 'Trống'}
                            </button>
                          </DataTableTd>
                          <DataTableTd className="whitespace-nowrap text-right">
                            <div className="inline-flex items-center justify-end gap-1 whitespace-nowrap">
                              <TableActionIconButton
                                onClick={() => moHopThoaiViTri(vt)}
                                nhan={`Xem thiết bị tại ${vt.tenPhongHienThi}`}
                                tooltip="Xem thiết bị"
                                tone="primary"
                                icon={<Monitor className="h-4 w-4" aria-hidden="true" />}
                              />
                              {vt.coMoHinh3D ? (
                                <TableActionIconButton
                                  href={`/khoa-phong?cheDo=mo-hinh-3d&khoa=${vt.phongLamViec.khoaPhong.id}&phong=${vt.phongLamViec.id}`}
                                  nhan={`Xem ${vt.tenPhongHienThi} trên mô hình 3D`}
                                  tooltip="Xem trên mô hình 3D"
                                  tone="neutral"
                                  icon={<Boxes className="h-4 w-4" aria-hidden="true" />}
                                />
                              ) : null}
                            </div>
                          </DataTableTd>
                        </DataTableRow>
                      ))}
                </DataTableBody>
              </DataTable>
            </DataTableScroll>
            {conLaiChuaHien > 0 ? (
              <DataTableFooter className="shrink-0">
                <span className="tabular-nums text-[var(--text-secondary)]">
                  Đang hiển thị {dinhDangSo(danhSachHienThi.length)} /{' '}
                  {dinhDangSo(danhSachDaLoc.length)} vị trí
                </span>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="rounded-full"
                  onClick={() => setGioiHanHienThi((n) => n + 50)}
                >
                  Tải thêm ({dinhDangSo(Math.min(50, conLaiChuaHien))})
                </Button>
              </DataTableFooter>
            ) : null}
          </DataTableCard>
          {conLaiChuaHien > 0 ? (
            <div className="flex justify-center md:hidden">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="rounded-full"
                onClick={() => setGioiHanHienThi((n) => n + 50)}
              >
                Hiển thị thêm ({dinhDangSo(danhSachHienThi.length)} / {dinhDangSo(danhSachDaLoc.length)})
              </Button>
            </div>
          ) : null}
        </>
      )}

      {/* Hộp thoại xem nhanh các máy tính đang đặt tại vị trí */}
      <Dialog open={Boolean(viTriDangXem)} onOpenChange={(open) => !open && dongHopThoaiViTri()}>
        <DialogContent className="max-w-2xl">
          {viTriDangXem ? (
            <>
              <DialogHeader>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[var(--primary-soft)] px-2.5 py-0.5 font-mono text-xs font-semibold text-[var(--primary)]">
                    {viTriDangXem.maViTri}
                  </span>
                  <span className="rounded-full bg-[var(--bg-subtle)] px-2.5 py-0.5 text-xs font-medium text-[var(--text-secondary)]">
                    {viTriDangXem.tenTang}
                  </span>
                </div>
                <DialogTitle className="mt-1">{viTriDangXem.tenPhongHienThi}</DialogTitle>
                <DialogDescription>
                  {viTriDangXem.tenKhoaHienThi}
                  {viTriDangXem.tenViTriKhacPhong ? ` · ${viTriDangXem.tenViTriHienThi}` : ''}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-3">
                {mayTaiViTriQuery.isLoading ? (
                  <div className="space-y-2">
                    <Skeleton className="h-14 w-full" />
                    <Skeleton className="h-14 w-full" />
                  </div>
                ) : mayTaiViTriQuery.isError ? (
                  <ErrorState
                    thongDiep="Không thể tải danh sách máy tính tại vị trí này."
                    onThuLai={() => void mayTaiViTriQuery.refetch()}
                  />
                ) : (mayTaiViTriQuery.data?.danhSach.length ?? 0) === 0 ? (
                  <div className="rounded-[var(--radius-6)] bg-[var(--bg-inset)] p-6 text-center">
                    <p className="text-sm font-medium text-[var(--text-primary)]">
                      Chưa có máy tính nào đặt tại vị trí này
                    </p>
                    <p className="mt-1 text-xs text-[var(--text-secondary)]">
                      Bạn có thể thêm hoặc điều chuyển máy tính vào phòng này trong mục Máy tính.
                    </p>
                  </div>
                ) : (
                  <div className="mac-scroll-clean max-h-[340px] space-y-2 overflow-y-auto overscroll-contain pr-0.5">
                    {(mayTaiViTriQuery.data?.danhSach ?? []).map((mt) => (
                      <div
                        key={mt.id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-4)] bg-[var(--bg-inset)] px-3.5 py-2.5"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-xs font-semibold text-[var(--text-primary)] [overflow-wrap:anywhere]">
                              {mt.maTaiSan}
                            </span>
                            <span
                              title={boGhiChuNgoac(mt.tenMay)}
                              className="min-w-0 truncate text-[13px] font-semibold text-[var(--text-primary)]"
                            >
                              {boGhiChuNgoac(mt.tenMay)}
                            </span>
                            <StatusBadge trangThai={mt.trangThai} />
                          </div>
                          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-[var(--text-secondary)]">
                            <span className="font-mono [overflow-wrap:anywhere]">{mt.hostname}</span>
                            <span className="[overflow-wrap:anywhere]">
                              IP:{' '}
                              <span className={cn(mt.ipChinh && 'font-mono font-medium')}>
                                {mt.ipChinh ?? 'Tự động'}
                              </span>
                            </span>
                            {mt.cpu ? <span className="[overflow-wrap:anywhere]">{mt.cpu}</span> : null}
                            {mt.ramGb ? (
                              <span className="tabular-nums">{dinhDangSo(mt.ramGb)} GB RAM</span>
                            ) : null}
                          </div>
                        </div>

                        <NavIconButton
                          huong="tien"
                          href={`/may-tinh/${mt.id}`}
                          nhan={`Mở hồ sơ ${mt.tenMay}`}
                          variant="surface"
                          size="sm"
                          tooltipSide="left"
                        />
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] pt-3">
                  <div className="flex flex-wrap items-center gap-2">
                    {viTriDangXem.coMoHinh3D ? (
                      <Button asChild size="sm" className="rounded-full">
                        <Link
                          href={`/khoa-phong?cheDo=mo-hinh-3d&khoa=${viTriDangXem.phongLamViec.khoaPhong.id}&phong=${viTriDangXem.phongLamViec.id}`}
                        >
                          <Boxes className="h-3.5 w-3.5" /> Mở phòng trên Mô hình 3D
                        </Link>
                      </Button>
                    ) : null}
                    <NavIconButton
                      huong="tien"
                      href={`/may-tinh?khoaPhongId=${viTriDangXem.phongLamViec.khoaPhong.id}`}
                      nhan="Mở ở trang Máy tính"
                      variant="subtle"
                      size="sm"
                      tooltipSide="top"
                    />
                  </div>

                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="rounded-full"
                    onClick={dongHopThoaiViTri}
                  >
                    Đóng
                  </Button>
                </div>
              </div>
            </>
          ) : null}
        </DialogContent>
      </Dialog>

      {/* Hộp thoại thêm phòng / vị trí đặt thiết bị mới */}
      <Dialog
        open={moThem}
        onOpenChange={(open) => {
          if (!taoPhongMutation.isPending) {
            setMoThem(open);
            if (!open) setLoiForm({});
          }
        }}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Thêm phòng &amp; vị trí</DialogTitle>
            <DialogDescription className="sr-only">
              Hệ thống sẽ tạo phòng làm việc mới thuộc khoa đã chọn kèm vị trí đặt thiết bị mặc
              định.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={xuLyTaoViTri} noValidate className="space-y-4">
            {loiForm.chung ? <FormErrorBanner>{loiForm.chung}</FormErrorBanner> : null}

            <FormSection>
              <FormField nhan="Khoa phòng quản lý" batBuoc loi={loiForm.khoa}>
                <MacSelect
                  ariaLabel="Chọn khoa phòng quản lý"
                  placeholder="Chọn khoa phòng..."
                  searchPlaceholder="Tìm khoa phòng..."
                  className="w-full"
                  value={khoaThemId}
                  disabled={taoPhongMutation.isPending}
                  onChange={(val) => {
                    setKhoaThemId(val);
                    if (loiForm.khoa) setLoiForm((prev) => ({ ...prev, khoa: undefined }));
                  }}
                  options={(khoaPhongQuery.data ?? []).map((kp) => ({
                    value: kp.id,
                    label: boGhiChuNgoac(kp.tenKhoaPhong),
                    meta: layTenTangChuan(kp.maKhoaPhong, kp.tenTang) ?? undefined,
                  }))}
                />
              </FormField>

              <FormField
                nhan="Mã phòng"
                htmlFor="vi-tri-ma-phong"
                batBuoc
                loi={loiForm.maPhong}
                loiId="vi-tri-ma-phong-err"
              >
                <Input
                  ref={maPhongInputRef}
                  id="vi-tri-ma-phong"
                  kieuNhap="ma-dinh-danh"
                  maxLength={32}
                  placeholder="Ví dụ: P201 hoặc QK-NHI"
                  className="font-mono"
                  value={maPhongMoi}
                  disabled={taoPhongMutation.isPending}
                  aria-invalid={Boolean(loiForm.maPhong) || undefined}
                  aria-describedby={loiForm.maPhong ? 'vi-tri-ma-phong-err' : undefined}
                  onChange={(e) => {
                    setMaPhongMoi(e.target.value);
                    if (loiForm.maPhong) setLoiForm((prev) => ({ ...prev, maPhong: undefined }));
                  }}
                  onBlur={() =>
                    setLoiForm((prev) => ({
                      ...prev,
                      maPhong: kiemTraTruong('maPhong', maPhongMoi),
                    }))
                  }
                />
              </FormField>

              <FormField
                nhan="Tên phòng / khu vực đặt máy"
                htmlFor="vi-tri-ten-phong"
                batBuoc
                loi={loiForm.tenPhong}
                loiId="vi-tri-ten-phong-err"
              >
                <Input
                  ref={tenPhongInputRef}
                  id="vi-tri-ten-phong"
                  maxLength={160}
                  placeholder="Ví dụ: Phòng khám chuyên khoa 05"
                  value={tenPhongMoi}
                  disabled={taoPhongMutation.isPending}
                  aria-invalid={Boolean(loiForm.tenPhong) || undefined}
                  aria-describedby={loiForm.tenPhong ? 'vi-tri-ten-phong-err' : undefined}
                  onChange={(e) => {
                    setTenPhongMoi(e.target.value);
                    if (loiForm.tenPhong) setLoiForm((prev) => ({ ...prev, tenPhong: undefined }));
                  }}
                  onBlur={() =>
                    setLoiForm((prev) => ({
                      ...prev,
                      tenPhong: kiemTraTruong('tenPhong', tenPhongMoi),
                    }))
                  }
                />
              </FormField>
            </FormSection>

            <FormActions>
              <Button
                type="button"
                variant="outline"
                disabled={taoPhongMutation.isPending}
                onClick={() => setMoThem(false)}
              >
                Hủy
              </Button>
              <Button type="submit" dangTai={taoPhongMutation.isPending}>
                Lưu vị trí mới
              </Button>
            </FormActions>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default function ViTriPage() {
  return (
    <BaoVeTrang quyenYeuCau={MA_QUYEN.KHOA_PHONG_XEM} tenChucNang="Xem danh mục vị trí đặt thiết bị">
      <Suspense fallback={<Skeleton className="h-96 w-full" />}>
        <ViTriNoiDung />
      </Suspense>
    </BaoVeTrang>
  );
}

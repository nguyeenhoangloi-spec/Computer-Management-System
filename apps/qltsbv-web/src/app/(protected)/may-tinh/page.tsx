'use client';

import {
  MA_QUYEN,
  NHAN_TRANG_THAI_TAI_SAN,
  TRANG_THAI_TAI_SAN,
  type KhoaPhongNode,
  type MayTinhChiTiet,
  type MayTinhListItem,
  type PaginatedResponse,
  type TrangThaiTaiSan,
} from '@qltsbv/types';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  type ColumnDef,
  type ColumnPinningState,
  type RowSelectionState,
  type VisibilityState,
} from '@tanstack/react-table';
import {
  Bookmark,
  ChevronRight,
  Download,
  Edit,
  Eye,
  FileSpreadsheet,
  Filter,
  IconChimNen,
  Lock,
  Monitor,
  MoreHorizontal,
  Plus,
  Printer,
  QrCode,
  SlidersHorizontal,
  Upload,
  X,
} from '@/components/icons/qltsbv-icons';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';
import { InTemQrDialog } from '@/components/may-tinh/in-tem-qr-dialog';
import { MayTinhFormDialog } from '@/components/may-tinh/may-tinh-form-dialog';
import {
  BaoVeTrang,
  ChucNangTheoQuyen,
  useBaoCaoThieuQuyen,
} from '@/components/phan-quyen/bao-ve-quyen';
import { ConfirmDestructiveDialog } from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { MacSearchInput } from '@/components/ui/mac-search-input';
import { MacSelect } from '@/components/ui/mac-select';
import { PageHeader } from '@/components/ui/page-header';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogScrollEdge,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  DataTable,
  DataTableBody,
  DataTableCard,
  DataTableHead,
  DataTablePagination,
  DataTableRow,
  DataTableScroll,
  DataTableTd,
  DataTableTh,
} from '@/components/ui/data-table';
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/empty-error-state';
import { FormActions, FormField, FormSection } from '@/components/ui/form-section';
import { Input } from '@/components/ui/input';
import {
  MacSegmentedControl,
  lopChuyenTab,
  useHuongChuyenTab,
} from '@/components/ui/segmented-control';
import { StatusBadge } from '@/components/ui/status-badge';
import { TableActionIconButton } from '@/components/ui/table-action-button';
import { useNguoiDungHienTai } from '@/hooks/use-nguoi-dung-hien-tai';
import { ApiClientError, goiApi, taiXuongFile } from '@/lib/api-client';
import { boGhiChuNgoac, dinhDangNgayGio, dinhDangSo } from '@/lib/format';
import {
  coOverlayDangMo,
  dangNhapLieu,
  laPhimTatBiChan,
} from '@/lib/keyboard-shortcuts';
import { taoUrlTuQuery, thayTheUrlAnToan } from '@/lib/lich-su-dieu-huong';
import {
  UUID_KHONG_KHOP,
  dinhDangNhanTangNgan,
  giaiMaLocKhoaVaTang,
  laGiaTriNhomKhoa,
  layThuTuTangDonVi,
  taoTuyChonLocKhoa,
  taoTuyChonLocTang,
} from '@/lib/nhom-khoa-nhieu-tang';
import { cn } from '@/lib/utils';
import { useGiaoDienStore, type MatDoBang } from '@/stores/giao-dien.store';

const TRANG_THAI_NGHIEM_TRONG = new Set<string>([
  TRANG_THAI_TAI_SAN.HU_HONG,
  TRANG_THAI_TAI_SAN.CHO_THANH_LY,
  TRANG_THAI_TAI_SAN.DA_THANH_LY,
  TRANG_THAI_TAI_SAN.DA_THU_HOI,
]);

const NHAN_COT_MAY_TINH: Record<string, string> = {
  maTaiSan: 'Mã tài sản',
  tenMay: 'Tên máy',
  cpu: 'CPU',
  ramGb: 'RAM',
  tomTatOCung: 'Ổ cứng',
  heDieuHanh: 'Hệ điều hành',
  ipChinh: 'IP',
  tenKhoaPhong: 'Khoa phòng',
  nguoiSuDung: 'Người sử dụng',
  trangThai: 'Tình trạng',
  ngayCapNhat: 'Cập nhật',
};

const COT_AN_MAC_DINH_MAY_TINH: VisibilityState = {
  heDieuHanh: false,
  nguoiSuDung: false,
  ngayCapNhat: false,
};

function laCauHinhCotKhacMacDinh(vis: VisibilityState): boolean {
  const tatCaKhoa = new Set([
    ...Object.keys(COT_AN_MAC_DINH_MAY_TINH),
    ...Object.keys(vis),
  ]);
  for (const k of tatCaKhoa) {
    const hienTai = vis[k] ?? true;
    const macDinh = COT_AN_MAC_DINH_MAY_TINH[k] ?? true;
    if (hienTai !== macDinh) return true;
  }
  return false;
}

const THU_TU_CHE_DO_MAY_TINH = ['bang', 'luoi'] as const;
const EMPTY_MAY_TINH: MayTinhListItem[] = [];
const EMPTY_KHOA_PHONG: KhoaPhongNode[] = [];
const DENSITY_PADDING: Record<MatDoBang, string> = {
  chat: 'py-2 px-2.5',
  vua: 'py-3 px-3',
  thoang: 'py-4 px-3.5',
};

function layNhanTangMay(
  item: Pick<MayTinhListItem, 'tenMay' | 'tenPhong' | 'hostname'>,
  kp: KhoaPhongNode | undefined,
): string | null {
  if (!kp) return null;
  const info = `${item.tenMay} ${item.tenPhong ?? ''} ${item.hostname}`.toLowerCase();
  if (kp.maKhoaPhong === 'PTCKT' && (info.includes('trực đêm') || info.includes('dem'))) {
    return 'T1';
  }
  if (kp.maKhoaPhong === 'PCNTT' && (info.includes('bốc số') || info.includes('thông tin') || info.includes('kiosk'))) {
    return 'T1';
  }
  if (kp.maKhoaPhong === 'QTM' && (info.includes('tầng 1') || info.includes('tiếp nhận'))) {
    return 'T1';
  }
  return dinhDangNhanTangNgan(layThuTuTangDonVi(kp));
}

function DanhSachMayTinhNoiDung() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const { coQuyen, laCheDoHienKhoa } = useNguoiDungHienTai();
  const baoCaoThieuQuyen = useBaoCaoThieuQuyen();
  const coQuyenThemMay = coQuyen(MA_QUYEN.TAI_SAN_THEM);
  const coQuyenSuaMay = coQuyen(MA_QUYEN.MAY_TINH_CAP_NHAT);
  const coQuyenNhapExcel = coQuyen(MA_QUYEN.TAI_SAN_NHAP_DU_LIEU);
  const coQuyenXuatDuLieu = coQuyen(MA_QUYEN.TAI_SAN_XUAT_DU_LIEU);
  const coQuyenXemKhoa = coQuyen(MA_QUYEN.KHOA_PHONG_XEM);
  const coThaoTacHangLoat = coQuyenSuaMay || coQuyenXuatDuLieu;
  const { matDoBang, setMatDoBang, boLocDaLuu, napBoLocTuBoNho, luuBoLoc, xoaBoLoc } =
    useGiaoDienStore();

  const [cheDoXem, setCheDoXem] = useState<'bang' | 'luoi'>(
    searchParams.get('cheDo') === 'luoi' ? 'luoi' : 'bang',
  );
  const huongCheDo = useHuongChuyenTab(cheDoXem, THU_TU_CHE_DO_MAY_TINH);
  const [trang, setTrang] = useState(() => {
    const n = Number(searchParams.get('trang'));
    return Number.isFinite(n) && n >= 1 ? Math.floor(n) : 1;
  });
  const [kichThuocTrang, setKichThuocTrang] = useState(25);

  const [oTimKiem, setOTimKiem] = useState(searchParams.get('timKiem') ?? '');
  const [timKiemDebounce, setTimKiemDebounce] = useState(searchParams.get('timKiem') ?? '');
  const [khoaPhongId, setKhoaPhongId] = useState(searchParams.get('khoaPhongId') ?? '');
  const [tangLoc, setTangLoc] = useState(searchParams.get('tang') ?? '');
  const [trangThai, setTrangThai] = useState(searchParams.get('trangThai') ?? '');
  const [nhomCpu, setNhomCpu] = useState(searchParams.get('nhomCpu') ?? '');
  const [ramMinGb, setRamMinGb] = useState(searchParams.get('ramMinGb') ?? '');
  const [heDieuHanh, setHeDieuHanh] = useState(searchParams.get('heDieuHanh') ?? '');
  const [sapHetBaoHanh, setSapHetBaoHanh] = useState(
    searchParams.get('sapHetBaoHanh') === 'true',
  );
  const [canNangCap, setCanNangCap] = useState(searchParams.get('canNangCap') === 'true');
  const [chuaKiemKe, setChuaKiemKe] = useState(searchParams.get('chuaKiemKe') === 'true');
  const [moLocNangCao, setMoLocNangCao] = useState(false);

  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>(
    () => ({ ...COT_AN_MAC_DINH_MAY_TINH }),
  );
  const [columnPinning] = useState<ColumnPinningState>({
    left: ['select', 'maTaiSan'],
    right: ['thaoTac'],
  });

  const yeuCauTaoTuUrl = searchParams.get('taoMoi') === '1';
  const moTuUrl = yeuCauTaoTuUrl && coQuyenThemMay;
  const daBaoChanTaoUrlRef = useRef(false);

  useEffect(() => {
    if (yeuCauTaoTuUrl && !coQuyenThemMay && !daBaoChanTaoUrlRef.current) {
      daBaoChanTaoUrlRef.current = true;
      baoCaoThieuQuyen(MA_QUYEN.TAI_SAN_THEM, 'Thêm mới máy tính từ đường dẫn /may-tinh?taoMoi=1');
      router.replace('/may-tinh', { scroll: false });
    }
  }, [baoCaoThieuQuyen, coQuyenThemMay, router, yeuCauTaoTuUrl]);
  const [moFormThem, setMoFormThem] = useState(false);
  const [maySuaChiTiet, setMaySuaChiTiet] = useState<MayTinhChiTiet | null>(null);
  const [moInQr, setMoInQr] = useState(false);
  const [moLuuBoLoc, setMoLuuBoLoc] = useState(false);
  const [tenBoLocMoi, setTenBoLocMoi] = useState('');
  const [moCapNhatHangLoat, setMoCapNhatHangLoat] = useState(false);
  const [moXacNhanHangLoat, setMoXacNhanHangLoat] = useState(false);
  const [bulkTrangThai, setBulkTrangThai] = useState('');
  const [bulkKhoaPhongId, setBulkKhoaPhongId] = useState('');
  const [bulkLyDo, setBulkLyDo] = useState('');
  const [moMenuBoLoc, setMoMenuBoLoc] = useState(false);
  const [moTuyBienHienThi, setMoTuyBienHienThi] = useState(false);
  const [boLocCanXoa, setBoLocCanXoa] = useState<{ id: string; ten: string } | null>(null);
  const dangMoXacNhanBoLocRef = useRef(false);

  useEffect(() => {
    napBoLocTuBoNho();
  }, [napBoLocTuBoNho]);

  useEffect(() => {
    if (oTimKiem === timKiemDebounce) return;
    const t = setTimeout(() => {
      setTimKiemDebounce(oTimKiem);
      setTrang(1);
    }, 300);
    return () => clearTimeout(t);
  }, [oTimKiem, timKiemDebounce]);

  // Đồng bộ bộ lọc, chế độ bảng/lưới & số trang lên URL (replace) để khi vào chi tiết máy rồi bấm Lùi giữ nguyên trạng thái
  useEffect(() => {
    const p = new URLSearchParams();
    if (moTuUrl) p.set('taoMoi', '1');
    if (cheDoXem === 'luoi') p.set('cheDo', 'luoi');
    if (trang > 1) p.set('trang', String(trang));
    if (timKiemDebounce.trim()) p.set('timKiem', timKiemDebounce.trim());
    if (khoaPhongId) p.set('khoaPhongId', khoaPhongId);
    if (tangLoc) p.set('tang', tangLoc);
    if (trangThai) p.set('trangThai', trangThai);
    if (nhomCpu.trim()) p.set('nhomCpu', nhomCpu.trim());
    if (ramMinGb) p.set('ramMinGb', ramMinGb);
    if (heDieuHanh.trim()) p.set('heDieuHanh', heDieuHanh.trim());
    if (sapHetBaoHanh) p.set('sapHetBaoHanh', 'true');
    if (canNangCap) p.set('canNangCap', 'true');
    if (chuaKiemKe) p.set('chuaKiemKe', 'true');
    thayTheUrlAnToan(router, taoUrlTuQuery(pathname, p));
  }, [
    canNangCap,
    cheDoXem,
    chuaKiemKe,
    heDieuHanh,
    khoaPhongId,
    moTuUrl,
    nhomCpu,
    pathname,
    ramMinGb,
    router,
    sapHetBaoHanh,
    tangLoc,
    timKiemDebounce,
    trang,
    trangThai,
  ]);

  const khoaPhongQuery = useQuery<KhoaPhongNode[]>({
    queryKey: ['khoa-phong', 'list'],
    queryFn: () => goiApi<KhoaPhongNode[]>('/khoa-phong'),
    enabled: coQuyenXemKhoa,
  });

  const khoaPhongList = useMemo(() => khoaPhongQuery.data ?? [], [khoaPhongQuery.data]);

  const khoaPhongById = useMemo(
    () => new Map(khoaPhongList.map((k) => [k.id, k])),
    [khoaPhongList],
  );

  const tuyChonKhoa = useMemo(() => taoTuyChonLocKhoa(khoaPhongList), [khoaPhongList]);
  const tuyChonTang = useMemo(() => taoTuyChonLocTang(khoaPhongList), [khoaPhongList]);

  const khoaTangResolved = useMemo(
    () => giaiMaLocKhoaVaTang(khoaPhongList, khoaPhongId, tangLoc),
    [khoaPhongList, khoaPhongId, tangLoc],
  );

  const choTaiKhoaPhong =
    (laGiaTriNhomKhoa(khoaPhongId) || Boolean(tangLoc)) && !khoaPhongQuery.data;

  const queryString = useMemo(() => {
    const p = new URLSearchParams();
    p.set('trang', String(trang));
    p.set('kichThuocTrang', String(kichThuocTrang));
    if (timKiemDebounce.trim()) p.set('timKiem', timKiemDebounce.trim());
    if (khoaTangResolved.khoaPhongIds !== null) {
      if (khoaTangResolved.khoaPhongIds.length === 0) {
        p.set('khoaPhongIds', UUID_KHONG_KHOP);
      } else if (khoaTangResolved.khoaPhongIds.length === 1) {
        p.set('khoaPhongId', khoaTangResolved.khoaPhongIds[0]!);
      } else {
        p.set('khoaPhongIds', khoaTangResolved.khoaPhongIds.join(','));
      }
    }
    if (trangThai) p.set('trangThai', trangThai);
    if (nhomCpu.trim()) p.set('nhomCpu', nhomCpu.trim());
    if (ramMinGb) p.set('ramMinGb', ramMinGb);
    if (heDieuHanh.trim()) p.set('heDieuHanh', heDieuHanh.trim());
    if (sapHetBaoHanh) p.set('sapHetBaoHanh', 'true');
    if (canNangCap) p.set('canNangCap', 'true');
    if (chuaKiemKe) p.set('chuaKiemKe', 'true');
    return p.toString();
  }, [
    trang,
    kichThuocTrang,
    timKiemDebounce,
    khoaTangResolved.khoaPhongIds,
    trangThai,
    nhomCpu,
    ramMinGb,
    heDieuHanh,
    sapHetBaoHanh,
    canNangCap,
    chuaKiemKe,
  ]);

  const exportFilterQuery = useMemo(() => {
    const p = new URLSearchParams();
    if (khoaTangResolved.khoaPhongIds !== null) {
      if (khoaTangResolved.khoaPhongIds.length === 0) {
        p.set('khoaPhongIds', UUID_KHONG_KHOP);
      } else if (khoaTangResolved.khoaPhongIds.length === 1) {
        p.set('khoaPhongId', khoaTangResolved.khoaPhongIds[0]!);
      } else {
        p.set('khoaPhongIds', khoaTangResolved.khoaPhongIds.join(','));
      }
    }
    if (trangThai) p.set('trangThai', trangThai);
    const qs = p.toString();
    return qs ? `&${qs}` : '';
  }, [khoaTangResolved.khoaPhongIds, trangThai]);

  const listQuery = useQuery<PaginatedResponse<MayTinhListItem>>({
    queryKey: ['may-tinh', 'list', queryString],
    queryFn: () => goiApi<PaginatedResponse<MayTinhListItem>>(`/may-tinh?${queryString}`),
    placeholderData: keepPreviousData,
    enabled: !choTaiKhoaPhong,
  });

  const bulkMutation = useMutation({
    mutationFn: () =>
      goiApi('/may-tinh/cap-nhat-hang-loat', {
        method: 'PATCH',
        body: JSON.stringify({
          ids: selectedItems.map((m) => m.id),
          ...(bulkTrangThai ? { trangThai: bulkTrangThai } : {}),
          ...(bulkKhoaPhongId ? { khoaPhongId: bulkKhoaPhongId } : {}),
          lyDo: bulkLyDo.trim(),
        }),
      }),
    onSuccess: () => {
      toast.success(`Đã cập nhật ${dinhDangSo(selectedItems.length)} máy tính.`);
      setMoXacNhanHangLoat(false);
      setMoCapNhatHangLoat(false);
      setRowSelection({});
      setBulkTrangThai('');
      setBulkKhoaPhongId('');
      setBulkLyDo('');
      void queryClient.invalidateQueries({ queryKey: ['may-tinh'] });
    },
    onError: (err) => {
      setMoXacNhanHangLoat(false);
      toast.error(err instanceof Error ? err.message : 'Cập nhật hàng loạt thất bại');
    },
  });

  const dangTaiSuaRef = useRef(false);

  const prefetchMayTinh = useCallback(
    (id: string) => {
      void queryClient.prefetchQuery({
        queryKey: ['may-tinh', 'detail', id],
        queryFn: () => goiApi<MayTinhChiTiet>(`/may-tinh/${id}`, { boQuaHopThoai403: true }),
        staleTime: 30_000,
      });
      router.prefetch(`/may-tinh/${id}`);
    },
    [queryClient, router],
  );

  const moSuaMayTinh = useCallback(async (id: string) => {
    if (dangTaiSuaRef.current) return;
    dangTaiSuaRef.current = true;
    try {
      const detail = await goiApi<MayTinhChiTiet>(`/may-tinh/${id}`);
      setMaySuaChiTiet(detail);
      setMoFormThem(true);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Không thể tải thông tin máy tính');
    } finally {
      dangTaiSuaRef.current = false;
    }
  }, []);

  const columns = useMemo<ColumnDef<MayTinhListItem>[]>(
    () => [
      ...(coThaoTacHangLoat
        ? [
            {
              id: 'select',
              size: 40,
              enableResizing: false,
              header: ({ table }) => (
                <Checkbox
                  aria-label="Chọn tất cả dòng trên trang"
                  checked={table.getIsAllPageRowsSelected()}
                  onCheckedChange={(v) => table.toggleAllPageRowsSelected(Boolean(v))}
                />
              ),
              cell: ({ row }) => (
                <Checkbox
                  aria-label={`Chọn máy ${row.original.maTaiSan}`}
                  checked={row.getIsSelected()}
                  onCheckedChange={(v) => row.toggleSelected(Boolean(v))}
                />
              ),
            } as ColumnDef<MayTinhListItem>,
          ]
        : []),
      {
        accessorKey: 'maTaiSan',
        header: 'Mã tài sản',
        size: 112,
        cell: ({ row }) => (
          <Link
            href={`/may-tinh/${row.original.id}`}
            onMouseEnter={() => prefetchMayTinh(row.original.id)}
            onPointerDown={() => prefetchMayTinh(row.original.id)}
            title={row.original.maTaiSan}
            className="block max-w-[130px] truncate font-mono text-xs font-semibold text-[var(--text-primary)] hover:underline"
          >
            {row.original.maTaiSan}
          </Link>
        ),
      },
      {
        accessorKey: 'tenMay',
        header: 'Tên máy',
        size: 184,
        cell: ({ row }) => {
          const tenMayHienThi = boGhiChuNgoac(row.original.tenMay);
          return (
            <div className="max-w-[190px]">
              <Link
                href={`/may-tinh/${row.original.id}`}
                onMouseEnter={() => prefetchMayTinh(row.original.id)}
                onPointerDown={() => prefetchMayTinh(row.original.id)}
                title={tenMayHienThi}
                className="block truncate font-medium text-[var(--text-primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:underline"
              >
                {tenMayHienThi}
              </Link>
              <p
                title={row.original.hostname}
                className="truncate font-mono text-xs text-[var(--text-primary)]"
              >
                {row.original.hostname}
              </p>
            </div>
          );
        },
      },
      {
        accessorKey: 'cpu',
        header: 'CPU',
        size: 156,
        cell: ({ row }) => (
          <span
            title={row.original.cpu ?? undefined}
            className="block max-w-[162px] truncate text-xs"
          >
            {row.original.cpu ?? '—'}
          </span>
        ),
      },
      {
        accessorKey: 'ramGb',
        header: 'RAM',
        size: 68,
        cell: ({ row }) => (
          <span className="text-xs tabular-nums">
            {row.original.ramGb ? `${dinhDangSo(row.original.ramGb)} GB` : '—'}
          </span>
        ),
      },
      {
        accessorKey: 'tomTatOCung',
        header: 'Ổ cứng',
        size: 132,
        cell: ({ row }) => (
          <span
            title={row.original.tomTatOCung ?? undefined}
            className="block max-w-[138px] truncate text-xs tabular-nums"
          >
            {row.original.tomTatOCung ?? '—'}
          </span>
        ),
      },
      {
        accessorKey: 'heDieuHanh',
        header: 'Hệ điều hành',
        size: 138,
        cell: ({ row }) => (
          <span
            title={row.original.heDieuHanh ?? undefined}
            className="block max-w-[148px] truncate text-xs text-[var(--text-primary)]"
          >
            {row.original.heDieuHanh ?? '—'}
          </span>
        ),
      },
      {
        accessorKey: 'ipChinh',
        header: 'IP',
        size: 92,
        cell: ({ row }) =>
          row.original.ipChinh ? (
            <span
              title={row.original.ipChinh}
              className="block max-w-[140px] truncate font-mono text-xs tabular-nums text-[var(--text-primary)]"
            >
              {row.original.ipChinh}
            </span>
          ) : (
            <span className="khong-ngat-dong-khi-in text-xs text-[var(--text-primary)]">Tự động</span>
          ),
      },
      {
        accessorKey: 'tenKhoaPhong',
        header: 'Khoa phòng',
        size: 180,
        cell: ({ row }) => {
          const kp = khoaPhongById.get(row.original.khoaPhongId);
          const nhanTang = layNhanTangMay(row.original, kp);
          const tenKhoaHienThi = boGhiChuNgoac(row.original.tenKhoaPhong);
          return (
            <div className="flex max-w-[186px] items-center gap-1.5">
              <span
                title={tenKhoaHienThi}
                className="truncate text-xs text-[var(--text-primary)]"
              >
                {tenKhoaHienThi}
              </span>
              {nhanTang ? (
                <span className="shrink-0 font-mono text-xs text-[var(--text-primary)] tabular-nums">
                  | {nhanTang}
                </span>
              ) : null}
            </div>
          );
        },
      },
      {
        accessorKey: 'nguoiSuDung',
        header: 'Người sử dụng',
        size: 145,
        cell: ({ row }) => {
          const nguoiSuDungHienThi = row.original.nguoiSuDung
            ? boGhiChuNgoac(row.original.nguoiSuDung)
            : null;
          return (
            <span
              title={nguoiSuDungHienThi ?? undefined}
              className="block max-w-[155px] truncate text-xs text-[var(--text-primary)]"
            >
              {nguoiSuDungHienThi ?? '—'}
            </span>
          );
        },
      },
      {
        accessorKey: 'trangThai',
        header: 'Tình trạng',
        size: 120,
        cell: ({ row }) => <StatusBadge trangThai={row.original.trangThai} />,
      },
      {
        accessorKey: 'ngayCapNhat',
        header: 'Cập nhật',
        size: 145,
        cell: ({ row }) => (
          <span className="text-xs tabular-nums text-[var(--text-primary)]">
            {dinhDangNgayGio(row.original.ngayCapNhat)}
          </span>
        ),
      },
      {
        id: 'thaoTac',
        header: 'Thao tác',
        size: 96,
        enableResizing: false,
        cell: ({ row }) => {
          const tenMayHienThi = boGhiChuNgoac(row.original.tenMay);
          return (
            <div
              className="inline-flex items-center justify-end gap-1"
              onMouseEnter={() => prefetchMayTinh(row.original.id)}
              onPointerDown={() => prefetchMayTinh(row.original.id)}
            >
              <TableActionIconButton
                href={`/may-tinh/${row.original.id}`}
                nhan={`Xem hồ sơ ${tenMayHienThi}`}
                tooltip="Xem hồ sơ"
                tone="primary"
                icon={<Eye className="h-4 w-4" aria-hidden="true" />}
              />
              {coQuyenSuaMay ? (
                <TableActionIconButton
                  onClick={() => void moSuaMayTinh(row.original.id)}
                  nhan={`Chỉnh sửa ${tenMayHienThi}`}
                  tooltip="Chỉnh sửa"
                  tone="neutral"
                  icon={<Edit className="h-3.5 w-3.5" aria-hidden="true" />}
                />
              ) : laCheDoHienKhoa ? (
                <TableActionIconButton
                  onClick={() =>
                    baoCaoThieuQuyen(
                      MA_QUYEN.MAY_TINH_CAP_NHAT,
                      `Chỉnh sửa máy tính ${row.original.maTaiSan}`,
                    )
                  }
                  nhan={`Chỉnh sửa ${row.original.maTaiSan} (Chưa được cấp quyền)`}
                  tooltip="Chưa được cấp quyền chỉnh sửa"
                  tone="muted"
                  icon={<Lock className="h-3.5 w-3.5" aria-hidden="true" />}
                />
              ) : null}
            </div>
          );
        },
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [khoaPhongById, coQuyenSuaMay, coThaoTacHangLoat, laCheDoHienKhoa],
  );

  const danhSach = listQuery.data?.danhSach ?? EMPTY_MAY_TINH;

  const table = useReactTable({
    data: danhSach,
    columns,
    getRowId: (row) => row.id,
    columnResizeMode: 'onChange',
    state: {
      rowSelection,
      columnVisibility,
      columnPinning,
    },
    onRowSelectionChange: setRowSelection,
    onColumnVisibilityChange: setColumnVisibility,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
    manualFiltering: true,
  });

  const selectedItems = table.getSelectedRowModel().rows.map((r) => r.original);
  const selectedCount = selectedItems.length;
  const columnSizing = table.getState().columnSizing;
  const columnSizingInfo = table.getState().columnSizingInfo;
  const trangHienThiData = listQuery.data?.trang ?? trang;
  const tongTrangHienTai = listQuery.data?.tongTrang ?? 1;

  // Tách render bảng 14 cột + thẻ mobile/lưới khỏi các state mở hộp thoại/popover để mở modal mượt < 16ms
  const noiDungDanhSachJsx = useMemo(
    () => (
      <div
        className={cn(
          'min-w-0',
          cheDoXem === 'bang' && 'flex min-h-0 flex-1 flex-col',
          cheDoXem === 'bang' && selectedCount === 0 && 'lg:-mt-3.5',
        )}
      >
        <div
          key={cheDoXem}
          className={cn(
            'min-w-0',
            cheDoXem === 'bang' && 'flex min-h-0 flex-1 flex-col',
            lopChuyenTab(huongCheDo, { boFadeBanDau: true }),
          )}
        >
          {cheDoXem === 'bang' ? (
            <>
              <DataTableCard className="hidden min-h-0 md:flex md:flex-1 md:flex-col print:block">
                <DataTableScroll className="khung-bang-in max-h-[calc(100dvh-250px)] min-h-0 flex-1 lg:max-h-none">
                  <DataTable>
                    <DataTableHead>
                      {table.getHeaderGroups().map((hg) => (
                        <tr key={hg.id}>
                          {hg.headers.map((header) => {
                            const anKhiIn =
                              header.column.id === 'select' || header.column.id === 'thaoTac';
                            const giuMotDongKhiIn =
                              header.column.id === 'maTaiSan' || header.column.id === 'ramGb';
                            const ghimPhai = header.column.id === 'thaoTac';
                            return (
                              <DataTableTh
                                key={header.id}
                                style={{ width: header.getSize() }}
                                className={cn(
                                  'relative select-none',
                                  ghimPhai &&
                                    'md:sticky md:right-0 md:z-20 md:bg-[var(--bg-table-head)] text-right',
                                  anKhiIn && 'khong-in',
                                  giuMotDongKhiIn && 'khong-ngat-dong-khi-in',
                                )}
                              >
                                {header.isPlaceholder
                                  ? null
                                  : flexRender(header.column.columnDef.header, header.getContext())}
                                {header.column.getCanResize() ? (
                                  <div
                                    onMouseDown={header.getResizeHandler()}
                                    onTouchStart={header.getResizeHandler()}
                                    className="khong-in absolute right-0 top-0 h-full w-1.5 cursor-col-resize [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--primary)]/40"
                                  />
                                ) : null}
                              </DataTableTh>
                            );
                          })}
                        </tr>
                      ))}
                    </DataTableHead>
                    <DataTableBody>
                      {table.getRowModel().rows.map((row) => (
                        <DataTableRow key={row.id} selected={row.getIsSelected()}>
                          {row.getVisibleCells().map((cell) => {
                            const anKhiIn =
                              cell.column.id === 'select' || cell.column.id === 'thaoTac';
                            const giuMotDongKhiIn =
                              cell.column.id === 'maTaiSan' || cell.column.id === 'ramGb';
                            const ghimPhai = cell.column.id === 'thaoTac';
                            return (
                              <DataTableTd
                                key={cell.id}
                                className={cn(
                                  'whitespace-nowrap text-[13px]',
                                  DENSITY_PADDING[matDoBang],
                                  ghimPhai &&
                                    cn(
                                      'md:sticky md:right-0 md:z-[1] text-right transition-colors duration-150',
                                      row.getIsSelected()
                                        ? 'md:bg-[var(--bg-row-selected)]'
                                        : 'md:bg-[var(--bg-row)] group-even:md:bg-[var(--bg-row-alt)] [@media(hover:hover)_and_(pointer:fine)]:md:group-hover:bg-[var(--bg-row-hover)]',
                                    ),
                                  anKhiIn && 'khong-in',
                                  giuMotDongKhiIn && 'khong-ngat-dong-khi-in',
                                )}
                              >
                                {flexRender(cell.column.columnDef.cell, cell.getContext())}
                              </DataTableTd>
                            );
                          })}
                        </DataTableRow>
                      ))}
                    </DataTableBody>
                  </DataTable>
                </DataTableScroll>

                {/* Phan trang server-side */}
                <DataTablePagination
                  trang={trangHienThiData}
                  tongTrang={tongTrangHienTai}
                  onChuyenTrang={setTrang}
                  kichThuocTrang={kichThuocTrang}
                  onDoiKichThuocTrang={(size) => {
                    setKichThuocTrang(size);
                    setTrang(1);
                  }}
                  coPhimTat
                  className="khong-in"
                />
              </DataTableCard>

              {/* Danh sách thẻ gọn trên Mobile (< 768px) — tránh bảng 9 cột bị cắt và cuộn lồng */}
              <div className="khong-in space-y-2.5 md:hidden">
                {danhSach.map((item) => {
                  const tenMayHienThi = boGhiChuNgoac(item.tenMay);
                  const tenKhoaHienThi = boGhiChuNgoac(item.tenKhoaPhong);
                  const kp = khoaPhongById.get(item.khoaPhongId);
                  const nhanTang = layNhanTangMay(item, kp);
                  const daChon = Boolean(rowSelection[item.id]);
                  const thongSoTomTat = [
                    item.cpu,
                    item.ramGb ? `${dinhDangSo(item.ramGb)} GB` : null,
                    item.ipChinh ?? 'IP tự động',
                  ]
                    .filter(Boolean)
                    .join(' | ');

                  return (
                    <article
                      key={item.id}
                      className={cn(
                        'mac-card p-3.5 space-y-2',
                        daChon && 'shadow-[var(--shadow-selection-soft)] bg-[var(--primary-soft)]/35',
                      )}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-2">
                          {coThaoTacHangLoat ? (
                            <Checkbox
                              checked={daChon}
                              onCheckedChange={(v) =>
                                setRowSelection((prev) => {
                                  const next = { ...prev };
                                  if (v) next[item.id] = true;
                                  else delete next[item.id];
                                  return next;
                                })
                              }
                              aria-label={`Chọn máy ${item.maTaiSan}`}
                            />
                          ) : null}
                          <Link
                            href={`/may-tinh/${item.id}`}
                            onPointerDown={() => prefetchMayTinh(item.id)}
                            title={item.maTaiSan}
                            className="min-w-0 truncate font-mono text-xs font-semibold text-[var(--text-primary)]"
                          >
                            {item.maTaiSan}
                          </Link>
                        </div>
                        <StatusBadge trangThai={item.trangThai} />
                      </div>

                      <Link
                        href={`/may-tinh/${item.id}`}
                        onPointerDown={() => prefetchMayTinh(item.id)}
                        className="block min-w-0 space-y-0.5"
                      >
                        <p
                          title={tenMayHienThi}
                          className="text-sm font-semibold leading-snug text-[var(--text-primary)] [overflow-wrap:anywhere]"
                        >
                          {tenMayHienThi}
                        </p>
                        <p
                          title={tenKhoaHienThi}
                          className="truncate text-xs text-[var(--text-primary)]"
                        >
                          {tenKhoaHienThi}
                          {nhanTang ? ` | ${nhanTang}` : ''}
                        </p>
                      </Link>

                      <div className="flex items-center justify-between gap-2 pt-0.5">
                        <p
                          title={thongSoTomTat}
                          className="min-w-0 flex-1 truncate text-xs tabular-nums text-[var(--text-primary)] opacity-80"
                        >
                          {thongSoTomTat}
                        </p>
                        <div className="flex shrink-0 items-center gap-1">
                          <TableActionIconButton
                            href={`/may-tinh/${item.id}`}
                            nhan={`Xem hồ sơ ${tenMayHienThi}`}
                            tooltip="Xem hồ sơ"
                            tone="primary"
                            icon={<Eye className="h-4 w-4" aria-hidden="true" />}
                          />
                          {coQuyenSuaMay ? (
                            <TableActionIconButton
                              onClick={() => void moSuaMayTinh(item.id)}
                              nhan={`Chỉnh sửa ${tenMayHienThi}`}
                              tooltip="Chỉnh sửa"
                              tone="neutral"
                              icon={<Edit className="h-3.5 w-3.5" aria-hidden="true" />}
                            />
                          ) : null}
                        </div>
                      </div>
                    </article>
                  );
                })}

                <DataTablePagination
                  trang={trangHienThiData}
                  tongTrang={tongTrangHienTai}
                  onChuyenTrang={setTrang}
                  kichThuocTrang={kichThuocTrang}
                  onDoiKichThuocTrang={(size) => {
                    setKichThuocTrang(size);
                    setTrang(1);
                  }}
                  flush
                />
              </div>
            </>
          ) : (
            <div className="luoi-the-in grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {danhSach.map((item) => {
                const toneNen: 'emerald' | 'blue' | 'amber' | 'red' | 'neutral' =
                  item.trangThai === TRANG_THAI_TAI_SAN.HU_HONG
                    ? 'red'
                    : item.trangThai === TRANG_THAI_TAI_SAN.DANG_SUA_CHUA ||
                        item.trangThai === TRANG_THAI_TAI_SAN.DANG_BAO_TRI
                      ? 'amber'
                      : item.trangThai === TRANG_THAI_TAI_SAN.DU_PHONG
                        ? 'blue'
                        : item.trangThai === TRANG_THAI_TAI_SAN.DANG_SU_DUNG
                          ? 'emerald'
                          : 'neutral';
                return (
                  <Link
                    key={item.id}
                    href={`/may-tinh/${item.id}`}
                    onMouseEnter={() => prefetchMayTinh(item.id)}
                    onPointerDown={() => prefetchMayTinh(item.id)}
                    className="apple-store-card group relative flex flex-col justify-between p-5"
                  >
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]"
                    >
                      <IconChimNen
                        tone={toneNen}
                        className="-bottom-5 -right-3 opacity-[0.07] dark:opacity-[0.09]"
                      >
                        <Monitor className="apple-icon-float h-28 w-28" strokeWidth={1.15} />
                      </IconChimNen>
                    </span>
                    <div className="relative z-10 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          title={item.maTaiSan}
                          className="min-w-0 truncate font-mono text-xs font-semibold text-[var(--text-primary)]"
                        >
                          {item.maTaiSan}
                        </span>
                        <StatusBadge trangThai={item.trangThai} />
                      </div>
                      <p
                        title={boGhiChuNgoac(item.tenMay)}
                        className="mt-2.5 truncate text-sm font-semibold text-[var(--text-primary)]"
                      >
                        {boGhiChuNgoac(item.tenMay)}
                      </p>
                      <p
                        title={boGhiChuNgoac(item.tenKhoaPhong)}
                        className="mt-1 truncate text-xs text-[var(--text-primary)]"
                      >
                        {boGhiChuNgoac(item.tenKhoaPhong)}
                        {(() => {
                          const kp = khoaPhongById.get(item.khoaPhongId);
                          const nhanTang = layNhanTangMay(item, kp);
                          return nhanTang ? ` | ${nhanTang}` : '';
                        })()}
                      </p>
                    </div>
                    <div className="relative z-10 mt-3 space-y-0.5 pt-1 pr-8 text-xs tabular-nums text-[var(--text-primary)]">
                      <p title={item.cpu ?? undefined} className="truncate">
                        CPU: {item.cpu ?? '—'}
                      </p>
                      <p
                        title={`RAM: ${item.ramGb ? `${dinhDangSo(item.ramGb)} GB` : '—'} | IP: ${item.ipChinh ?? 'Tự động'}`}
                        className="truncate"
                      >
                        RAM: {item.ramGb ? `${dinhDangSo(item.ramGb)} GB` : '—'} | IP:{' '}
                        {item.ipChinh ? <span className="font-mono">{item.ipChinh}</span> : 'Tự động'}
                      </p>
                    </div>
                    <span
                      aria-hidden="true"
                      className="khong-in apple-card-chevron pointer-events-none absolute bottom-4 right-4 z-20 inline-flex h-7 w-7 items-center justify-center rounded-full bg-[var(--nav-icon-bg)] text-[var(--nav-icon-color)]"
                    >
                      <ChevronRight className="h-3.5 w-3.5" strokeWidth={2.2} />
                    </span>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </div>
    ),
    // TanStack Table giữ nguyên tham chiếu `table` qua các lần render nên liệt kê đủ state/columns gây thay đổi hiển thị
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      cheDoXem,
      coQuyenSuaMay,
      coThaoTacHangLoat,
      columnPinning,
      columnSizing,
      columnSizingInfo,
      columnVisibility,
      columns,
      danhSach,
      huongCheDo,
      khoaPhongById,
      kichThuocTrang,
      matDoBang,
      moSuaMayTinh,
      prefetchMayTinh,
      rowSelection,
      selectedCount,
      table,
      tongTrangHienTai,
      trangHienThiData,
    ],
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (laPhimTatBiChan(e)) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (dangNhapLieu(e.target) || coOverlayDangMo()) return;

      if (e.key === 'Escape') {
        if (Object.keys(rowSelection).length > 0) {
          e.preventDefault();
          setRowSelection({});
        }
        return;
      }

      if (e.shiftKey) return;
      const phim = e.key.toLowerCase();

      if (phim === 'n' && coQuyenThemMay) {
        e.preventDefault();
        setMaySuaChiTiet(null);
        setMoFormThem(true);
      } else if (phim === 'f') {
        e.preventDefault();
        setMoLocNangCao((prev) => !prev);
      } else if (phim === 'v') {
        e.preventDefault();
        setCheDoXem((prev) => (prev === 'bang' ? 'luoi' : 'bang'));
      } else if (phim === 'q' && danhSach.length > 0 && coQuyenXuatDuLieu) {
        e.preventDefault();
        setMoInQr(true);
      } else if (e.key === '[' && trang > 1) {
        e.preventDefault();
        setTrang((p) => Math.max(1, p - 1));
      } else if (e.key === ']' && trang < tongTrangHienTai) {
        e.preventDefault();
        setTrang((p) => p + 1);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [coQuyenThemMay, coQuyenXuatDuLieu, danhSach.length, rowSelection, tongTrangHienTai, trang]);
  const soBoLocNangCao = [
    nhomCpu.trim(),
    ramMinGb,
    heDieuHanh.trim(),
    sapHetBaoHanh,
    canNangCap,
    chuaKiemKe,
  ].filter(Boolean).length;

  const soBoLocCoBan = [khoaPhongId, tangLoc, trangThai].filter(Boolean).length;
  const soBoLocMobile = soBoLocCoBan + soBoLocNangCao;

  const dangCoBoLoc = Boolean(
    oTimKiem.trim() ||
      timKiemDebounce.trim() ||
      khoaPhongId ||
      tangLoc ||
      trangThai ||
      soBoLocNangCao > 0,
  );

  function datLaiBoLocNangCao() {
    setNhomCpu('');
    setRamMinGb('');
    setHeDieuHanh('');
    setSapHetBaoHanh(false);
    setCanNangCap(false);
    setChuaKiemKe(false);
    setTrang(1);
  }

  function datLaiTatCaBoLoc() {
    setOTimKiem('');
    setTimKiemDebounce('');
    setKhoaPhongId('');
    setTangLoc('');
    setTrangThai('');
    datLaiBoLocNangCao();
  }

  function apDungPreset(id: string) {
    const p = boLocDaLuu.find((b) => b.id === id);
    if (!p) return;
    setKhoaPhongId(p.khoaPhongId);
    setTangLoc(p.tangLoc ?? '');
    setTrangThai(p.trangThai);
    setNhomCpu(p.nhomCpu);
    setRamMinGb(p.ramMinGb ?? '');
    setHeDieuHanh(p.heDieuHanh ?? '');
    setSapHetBaoHanh(p.sapHetBaoHanh);
    setCanNangCap(p.canNangCap);
    setChuaKiemKe(Boolean(p.chuaKiemKe));
    setTrang(1);
  }

  function moHopThoaiLuuBoLoc() {
    setTenBoLocMoi('');
    setMoLuuBoLoc(true);
  }

  function xacNhanLuuBoLoc(e: React.FormEvent) {
    e.preventDefault();
    const ten = tenBoLocMoi.trim();
    if (!ten) return;
    luuBoLoc({
      id: `custom-${Date.now()}`,
      ten,
      khoaPhongId,
      tangLoc,
      trangThai,
      nhomCpu,
      ramMinGb,
      heDieuHanh,
      sapHetBaoHanh,
      canNangCap,
      chuaKiemKe,
    });
    setMoLuuBoLoc(false);
    setTenBoLocMoi('');
    toast.success('Đã lưu bộ lọc vào trình duyệt.');
  }

  function xuLyChonKhoa(val: string) {
    setKhoaPhongId(val);
    if (val && tangLoc) {
      const kqMoi = giaiMaLocKhoaVaTang(khoaPhongList, val, tangLoc);
      if (kqMoi.khoaPhongIds !== null && kqMoi.khoaPhongIds.length === 0) {
        setTangLoc('');
      }
    }
    setTrang(1);
  }

  const boLocTomTatIn = [
    khoaTangResolved.tenKhoaHienThi ? `Khoa phòng: ${khoaTangResolved.tenKhoaHienThi}` : null,
    khoaTangResolved.tenTangHienThi ? `Tầng: ${khoaTangResolved.tenTangHienThi}` : null,
    trangThai
      ? `Tình trạng: ${NHAN_TRANG_THAI_TAI_SAN[trangThai as TrangThaiTaiSan] ?? trangThai}`
      : null,
    timKiemDebounce.trim() ? `Từ khóa: "${timKiemDebounce.trim()}"` : null,
    nhomCpu.trim() ? `CPU: ${nhomCpu.trim()}` : null,
    ramMinGb ? `RAM ≥ ${ramMinGb} GB` : null,
    heDieuHanh.trim() ? `HĐH: ${heDieuHanh.trim()}` : null,
    sapHetBaoHanh ? 'Hết BH ≤ 60 ngày' : null,
    canNangCap ? 'Cần nâng cấp' : null,
    chuaKiemKe ? 'Chưa kiểm kê' : null,
  ].filter(Boolean);

  return (
    <div
      className={cn(
        cheDoXem === 'bang'
          ? 'vung-in-ngang flex flex-col gap-3.5 lg:h-[calc(100dvh-84px)] lg:min-h-[480px]'
          : 'space-y-4',
      )}
    >
      {/* Tiêu đề trang in chuẩn báo cáo, chỉ hiển thị khi in */}
      <div className="chi-hien-khi-in tieu-de-in">
        <div className="flex items-baseline justify-between gap-4">
          <h1 className="text-base font-bold uppercase tracking-tight text-[var(--text-primary)]">
            Danh sách máy tính — QLTSBV
          </h1>
          <span className="text-xs font-medium tabular-nums text-[var(--text-primary)]">
            Trang {listQuery.data?.trang ?? trang}/{listQuery.data?.tongTrang ?? 1} | Hiển thị{' '}
            {dinhDangSo(danhSach.length)} / {dinhDangSo(listQuery.data?.tongSo ?? 0)} máy tính
          </span>
        </div>
        {boLocTomTatIn.length > 0 ? (
          <p className="mt-1 text-xs text-[var(--text-primary)]">
            Bộ lọc: {boLocTomTatIn.join(' | ')}
          </p>
        ) : null}
      </div>

      {/* Header tieu de & hanh dong nghiep vu — 1 hàng gọn trên mobile, đầy đủ trên desktop */}
      <PageHeader
        title="Máy tính"
        className="khong-in"
        actionsClassName="w-auto shrink-0"
        actions={
          <>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  aria-label="Thao tác"
                  className="w-10 px-0 sm:w-auto sm:px-3.5"
                >
                  <MoreHorizontal className="h-4 w-4 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">Thao tác</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {coQuyenNhapExcel ? (
                  <DropdownMenuItem onSelect={() => router.push('/may-tinh/nhap-excel')}>
                    <Upload className="h-4 w-4 shrink-0 text-[var(--text-primary)]" aria-hidden="true" />
                    Nhập Excel
                  </DropdownMenuItem>
                ) : laCheDoHienKhoa ? (
                  <DropdownMenuItem
                    onSelect={() =>
                      baoCaoThieuQuyen(
                        MA_QUYEN.TAI_SAN_NHAP_DU_LIEU,
                        'Nhập dữ liệu máy tính từ Excel',
                        '/may-tinh/nhap-excel',
                      )
                    }
                    className="text-[var(--text-primary)]"
                  >
                    <Lock className="h-4 w-4 shrink-0 text-[var(--text-primary)]" aria-hidden="true" />
                    Nhập Excel (Khóa)
                  </DropdownMenuItem>
                ) : null}
                {coQuyenXuatDuLieu ? (
                  <>
                    <DropdownMenuItem
                      onSelect={() =>
                        void taiXuongFile(
                          `/may-tinh/xuat?dinhDang=xlsx${exportFilterQuery}`,
                          'danh-sach-may-tinh-qltsbv.xlsx',
                        ).catch(() => {})
                      }
                    >
                      <FileSpreadsheet className="h-4 w-4 shrink-0 text-[var(--text-primary)]" aria-hidden="true" />
                      Xuất Excel (.xlsx)
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onSelect={() =>
                        void taiXuongFile(
                          `/may-tinh/xuat?dinhDang=csv${exportFilterQuery}`,
                          'danh-sach-may-tinh-qltsbv.csv',
                        ).catch(() => {})
                      }
                    >
                      <Download className="h-4 w-4 shrink-0 text-[var(--text-primary)]" aria-hidden="true" />
                      Xuất CSV (UTF-8)
                    </DropdownMenuItem>
                  </>
                ) : laCheDoHienKhoa ? (
                  <DropdownMenuItem
                    onSelect={() =>
                      baoCaoThieuQuyen(MA_QUYEN.TAI_SAN_XUAT_DU_LIEU, 'Xuất danh sách máy tính Excel/CSV')
                    }
                    className="text-[var(--text-primary)]"
                  >
                    <Lock className="h-4 w-4 shrink-0 text-[var(--text-primary)]" aria-hidden="true" />
                    Xuất dữ liệu (Khóa)
                  </DropdownMenuItem>
                ) : null}
                <DropdownMenuItem onSelect={() => window.print()}>
                  <Printer className="h-4 w-4 shrink-0 text-[var(--text-primary)]" aria-hidden="true" />
                  In danh sách
                </DropdownMenuItem>
                {coQuyenXuatDuLieu ? (
                  <DropdownMenuItem
                    disabled={danhSach.length === 0}
                    onSelect={() => setMoInQr(true)}
                  >
                    <QrCode className="h-4 w-4 shrink-0 text-[var(--text-primary)]" aria-hidden="true" />
                    In tem QR
                  </DropdownMenuItem>
                ) : laCheDoHienKhoa ? (
                  <DropdownMenuItem
                    onSelect={() =>
                      baoCaoThieuQuyen(MA_QUYEN.TAI_SAN_XUAT_DU_LIEU, 'In tem mã QR máy tính')
                    }
                    className="text-[var(--text-primary)]"
                  >
                    <Lock className="h-4 w-4 shrink-0 text-[var(--text-primary)]" aria-hidden="true" />
                    In tem QR (Khóa)
                  </DropdownMenuItem>
                ) : null}
              </DropdownMenuContent>
            </DropdownMenu>

            <ChucNangTheoQuyen
              quyen={MA_QUYEN.TAI_SAN_THEM}
              tenChucNang="Thêm máy tính mới"
              nhanKhiKhoa="Thêm máy"
              classNameNutKhoa="shrink-0"
            >
              <Button
                type="button"
                size="sm"
                className="shrink-0"
                onClick={() => {
                  setMaySuaChiTiet(null);
                  setMoFormThem(true);
                }}
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="sm:hidden">Thêm</span>
                <span className="hidden sm:inline">Thêm máy</span>
              </Button>
            </ChucNangTheoQuyen>
          </>
        }
      />

      {/* Thanh cong cu tim kiem, loc va tuy chinh bang — 1 hàng gọn trên mobile */}
      <div className="mac-table-toolbar min-w-0 shrink-0 space-y-2.5 khong-in">
        <div className="flex items-center gap-2 sm:flex-wrap sm:justify-between">
          <MacSearchInput
            value={oTimKiem}
            onValueChange={setOTimKiem}
            onClear={() => {
              setOTimKiem('');
              setTimKiemDebounce('');
              setTrang(1);
            }}
            className="min-w-0 flex-1 sm:flex-none sm:w-[280px]"
            placeholder="Tìm mã, tên máy, IP..."
            aria-label="Tìm kiếm nhanh máy tính"
          />

          <div className="flex shrink-0 items-center gap-1.5 sm:w-auto sm:flex-wrap sm:justify-end sm:gap-2">
            <div className="hidden sm:contents">
              <MacSelect
                size="sm"
                ariaLabel="Lọc theo khoa hoặc đơn vị"
                value={khoaPhongId}
                onChange={xuLyChonKhoa}
                searchPlaceholder="Tìm khoa, phòng, tầng..."
                className="sm:w-auto sm:max-w-[195px]"
                options={tuyChonKhoa}
              />

              <MacSelect
                size="sm"
                ariaLabel="Lọc theo tầng"
                value={tangLoc}
                onChange={(val) => {
                  setTangLoc(val);
                  setTrang(1);
                }}
                searchable={false}
                className="sm:w-auto"
                options={tuyChonTang}
              />

              <MacSelect
                size="sm"
                ariaLabel="Lọc tình trạng"
                value={trangThai}
                onChange={(val) => {
                  setTrangThai(val);
                  setTrang(1);
                }}
                searchable={false}
                className="sm:w-auto"
                options={[
                  { value: '', label: 'Tất cả tình trạng' },
                  ...Object.entries(NHAN_TRANG_THAI_TAI_SAN).map(([k, v]) => ({
                    value: k,
                    label: v,
                  })),
                ]}
              />
            </div>

          <Popover open={moLocNangCao} onOpenChange={setMoLocNangCao}>
            <PopoverTrigger asChild>
              <Button
                type="button"
                variant={moLocNangCao || soBoLocMobile > 0 ? 'secondary' : 'outline'}
                size="sm"
                aria-label={soBoLocMobile > 0 ? `Bộ lọc (${soBoLocMobile} đang bật)` : 'Bộ lọc'}
                className={cn(
                  'shrink-0',
                  soBoLocMobile > 0 ? 'px-3 sm:px-3.5' : 'w-10 px-0 sm:w-auto sm:px-3.5',
                )}
              >
                <Filter filled={moLocNangCao || soBoLocMobile > 0} className="h-4 w-4 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Bộ lọc</span>
                {soBoLocMobile > 0 ? (
                  <span className="inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[var(--primary)] px-1 font-mono text-xs font-semibold leading-none text-[var(--text-on-primary)] tabular-nums sm:hidden">
                    {soBoLocMobile}
                  </span>
                ) : null}
                {soBoLocNangCao > 0 ? (
                  <span className="hidden h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[var(--primary)] px-1 font-mono text-xs font-semibold leading-none text-[var(--text-on-primary)] tabular-nums sm:inline-flex">
                    {soBoLocNangCao}
                  </span>
                ) : null}
              </Button>
            </PopoverTrigger>
            <PopoverContent
              align="end"
              collisionPadding={16}
              className="z-[75] max-h-[min(78dvh,560px)] w-[min(440px,calc(100vw-24px))] overflow-y-auto overscroll-contain p-4"
            >
                <div className="mb-3.5 flex items-center justify-between gap-2">
                  <span className="text-[13.5px] font-semibold text-[var(--text-primary)]">
                    <span className="sm:hidden">Bộ lọc</span>
                    <span className="hidden sm:inline">Bộ lọc nâng cao</span>
                  </span>
                  {soBoLocMobile > 0 ? (
                    <button
                      type="button"
                      onClick={() => {
                        setKhoaPhongId('');
                        setTangLoc('');
                        setTrangThai('');
                        datLaiBoLocNangCao();
                      }}
                      className="text-xs font-medium text-[var(--primary)] transition-colors cursor-pointer sm:hidden"
                    >
                      Đặt lại
                    </button>
                  ) : null}
                  {soBoLocNangCao > 0 ? (
                    <button
                      type="button"
                      onClick={datLaiBoLocNangCao}
                      className="hidden text-xs font-medium text-[var(--text-primary)] transition-colors cursor-pointer sm:inline"
                    >
                      Đặt lại
                    </button>
                  ) : null}
                </div>

                {/* Bộ lọc chính gom gọn trên Mobile (< 640px) */}
                <div className="mb-3 space-y-2.5 sm:hidden">
                  <MacSelect
                    size="md"
                    ariaLabel="Lọc theo khoa hoặc đơn vị"
                    value={khoaPhongId}
                    onChange={xuLyChonKhoa}
                    searchPlaceholder="Tìm khoa, phòng, tầng..."
                    className="w-full"
                    options={tuyChonKhoa}
                  />
                  <div className="grid grid-cols-2 gap-2.5">
                    <MacSelect
                      size="md"
                      ariaLabel="Lọc theo tầng"
                      value={tangLoc}
                      onChange={(val) => {
                        setTangLoc(val);
                        setTrang(1);
                      }}
                      searchable={false}
                      className="w-full"
                      options={tuyChonTang}
                    />
                    <MacSelect
                      size="md"
                      ariaLabel="Lọc tình trạng"
                      value={trangThai}
                      onChange={(val) => {
                        setTrangThai(val);
                        setTrang(1);
                      }}
                      searchable={false}
                      className="w-full"
                      options={[
                        { value: '', label: 'Tất cả tình trạng' },
                        ...Object.entries(NHAN_TRANG_THAI_TAI_SAN).map(([k, v]) => ({
                          value: k,
                          label: v,
                        })),
                      ]}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <Input
                    aria-label="Lọc theo bộ xử lý CPU"
                    placeholder="CPU (Ví dụ: i5, Ryzen)"
                    value={nhomCpu}
                    onChange={(e) => {
                      setNhomCpu(e.target.value);
                      setTrang(1);
                    }}
                  />
                  <Input
                    aria-label="Dung lượng RAM tối thiểu tính bằng GB"
                    kieuNhap="so-nguyen-duong"
                    maxLength={4}
                    placeholder="RAM tối thiểu (GB)"
                    value={ramMinGb}
                    onChange={(e) => {
                      setRamMinGb(e.target.value);
                      setTrang(1);
                    }}
                  />
                  <div className="sm:col-span-2">
                    <MacSelect
                      size="md"
                      ariaLabel="Lọc hệ điều hành"
                      value={heDieuHanh}
                      onChange={(val) => {
                        setHeDieuHanh(val);
                        setTrang(1);
                      }}
                      searchable={false}
                      className="w-full"
                      options={[
                        { value: '', label: 'Tất cả hệ điều hành' },
                        { value: 'Windows 11 Home', label: 'Windows 11 Home' },
                        { value: 'Windows 11 Pro', label: 'Windows 11 Pro' },
                        { value: 'Windows 10 Pro', label: 'Windows 10 Pro' },
                        { value: 'Linux Mint', label: 'Linux Mint' },
                        { value: 'Linux', label: 'Linux' },
                      ]}
                    />
                  </div>
                  <label className="flex min-h-[44px] items-center gap-2.5 rounded-[var(--radius-field)] bg-[var(--bg-control)] px-4 py-2.5 text-[13.5px] transition-colors hover:bg-[var(--bg-control-hover)] cursor-pointer">
                    <Checkbox
                      checked={sapHetBaoHanh}
                      onCheckedChange={(v) => {
                        setSapHetBaoHanh(Boolean(v));
                        setTrang(1);
                      }}
                    />
                    <span>Hết BH ≤ 60 ngày</span>
                  </label>
                  <label className="flex min-h-[44px] items-center gap-2.5 rounded-[var(--radius-field)] bg-[var(--bg-control)] px-4 py-2.5 text-[13.5px] transition-colors hover:bg-[var(--bg-control-hover)] cursor-pointer">
                    <Checkbox
                      checked={canNangCap}
                      onCheckedChange={(v) => {
                        setCanNangCap(Boolean(v));
                        setTrang(1);
                      }}
                    />
                    <span>Cần nâng cấp</span>
                  </label>
                  <label className="flex min-h-[44px] items-center gap-2.5 rounded-[var(--radius-field)] bg-[var(--bg-control)] px-4 py-2.5 text-[13.5px] transition-colors hover:bg-[var(--bg-control-hover)] sm:col-span-2 cursor-pointer">
                    <Checkbox
                      checked={chuaKiemKe}
                      onCheckedChange={(v) => {
                        setChuaKiemKe(Boolean(v));
                        setTrang(1);
                      }}
                    />
                    <span>Chưa kiểm kê</span>
                  </label>
                </div>
            </PopoverContent>
          </Popover>

          {/* Bộ lọc đã lưu — hiện trên desktop; gọn khỏi thanh công cụ mobile */}
          <DropdownMenu
            open={moMenuBoLoc}
            onOpenChange={(open) => {
              if (open) dangMoXacNhanBoLocRef.current = false;
              setMoMenuBoLoc(open);
            }}
          >
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                aria-label="Bộ lọc đã lưu"
                title="Bộ lọc đã lưu"
                className={cn(
                  'mac-btn-glass-press hidden sm:inline-flex h-[40px] w-[40px] md:h-[34px] md:w-[34px] shrink-0 items-center justify-center rounded-full shadow-[var(--shadow-control)] transition-[background-color,color,transform] duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--primary)]',
                  moMenuBoLoc
                    ? 'bg-[var(--primary-soft)] text-[var(--primary)]'
                    : 'bg-[var(--bg-control)] text-[var(--text-primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-control-hover)]',
                )}
              >
                <Bookmark filled={moMenuBoLoc} className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              onCloseAutoFocus={(e) => {
                if (dangMoXacNhanBoLocRef.current) {
                  e.preventDefault();
                  dangMoXacNhanBoLocRef.current = false;
                }
              }}
            >
              {boLocDaLuu.map((b) =>
                b.id.startsWith('custom-') ? (
                  <div key={b.id} className="flex min-w-0 items-center gap-1">
                    <DropdownMenuItem
                      className="min-w-0 flex-1"
                      onSelect={() => apDungPreset(b.id)}
                    >
                      <span title={b.ten} className="truncate">{b.ten}</span>
                    </DropdownMenuItem>
                    <button
                      type="button"
                      aria-label={`Xóa bộ lọc ${b.ten}`}
                      className="mac-close-btn text-[var(--error)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--error-soft)] focus-visible:bg-[var(--error-soft)]"
                      onClick={() => {
                        dangMoXacNhanBoLocRef.current = true;
                        setMoMenuBoLoc(false);
                        setBoLocCanXoa({ id: b.id, ten: b.ten });
                      }}
                    >
                      <X aria-hidden="true" />
                    </button>
                  </div>
                ) : (
                  <DropdownMenuItem key={b.id} onSelect={() => apDungPreset(b.id)}>
                    <span className="flex-1">{b.ten}</span>
                  </DropdownMenuItem>
                ),
              )}
              <DropdownMenuItem onSelect={moHopThoaiLuuBoLoc}>
                <Plus className="h-4 w-4 shrink-0 text-[var(--primary)]" aria-hidden="true" />
                Lưu bộ lọc hiện tại
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Gộp Dạng xem (Bảng/Lưới) + Mật độ + Cột hiển thị thành 1 popover Hiển thị (chỉ hiện trên desktop vì mobile mặc định dùng thẻ gọn) */}
          <Popover open={moTuyBienHienThi} onOpenChange={setMoTuyBienHienThi}>
            <PopoverTrigger asChild>
              <Button
                type="button"
                variant="outline"
                size="sm"
                aria-label="Tùy chỉnh hiển thị bảng, mật độ và cột"
                className="hidden md:inline-flex"
              >
                <SlidersHorizontal
                  filled={
                    moTuyBienHienThi ||
                    cheDoXem === 'luoi' ||
                    laCauHinhCotKhacMacDinh(columnVisibility)
                  }
                  className="h-3.5 w-3.5"
                  aria-hidden="true"
                />{' '}
                Hiển thị
              </Button>
            </PopoverTrigger>
            <PopoverContent
              collisionPadding={16}
              className="z-[75] w-[264px] max-w-[calc(100vw-24px)] space-y-3.5 p-3.5"
            >
                <div className="space-y-1.5">
                  <p className="text-xs font-semibold text-[var(--text-primary)]">Chế độ xem</p>
                  <MacSegmentedControl
                    nhanAria="Chế độ xem máy tính"
                    giaTri={cheDoXem}
                    onChange={setCheDoXem}
                    size="sm"
                    fullWidth
                    danhSach={[
                      { giaTri: 'bang', nhan: 'Bảng' },
                      { giaTri: 'luoi', nhan: 'Lưới' },
                    ]}
                  />
                </div>

                <div className="space-y-1.5">
                  <p className="text-xs font-semibold text-[var(--text-primary)]">Mật độ dòng</p>
                  <MacSegmentedControl
                    nhanAria="Mật độ dòng bảng máy tính"
                    giaTri={matDoBang}
                    onChange={(m) => setMatDoBang(m)}
                    size="sm"
                    fullWidth
                    danhSach={[
                      { giaTri: 'chat', nhan: 'Chặt' },
                      { giaTri: 'vua', nhan: 'Vừa' },
                      { giaTri: 'thoang', nhan: 'Thoáng' },
                    ]}
                  />
                </div>

                {cheDoXem === 'bang' ? (
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-[var(--text-primary)]">Cột hiển thị</p>
                      {laCauHinhCotKhacMacDinh(columnVisibility) ? (
                        <button
                          type="button"
                          onClick={() => setColumnVisibility({ ...COT_AN_MAC_DINH_MAY_TINH })}
                          className="text-xs font-medium text-[var(--text-primary)] transition-colors cursor-pointer"
                        >
                          Mặc định
                        </button>
                      ) : null}
                    </div>
                    <div className="mac-scroll-clean max-h-[210px] space-y-0.5 overflow-y-auto overscroll-contain">
                      {table
                        .getAllLeafColumns()
                        .filter((col) => col.id !== 'select' && col.id !== 'thaoTac')
                        .map((col) => (
                          <label
                            key={col.id}
                            className="flex items-center gap-2 rounded-[var(--radius-6)] px-2 py-1.5 text-xs text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-subtle)] cursor-pointer"
                          >
                            <Checkbox
                              checked={col.getIsVisible()}
                              onCheckedChange={() => col.toggleVisibility()}
                            />
                            <span>
                              {NHAN_COT_MAY_TINH[col.id] ??
                                (typeof col.columnDef.header === 'string'
                                  ? col.columnDef.header
                                  : col.id)}
                            </span>
                          </label>
                        ))}
                    </div>
                  </div>
                ) : null}
            </PopoverContent>
          </Popover>
          </div>
        </div>

        {khoaTangResolved.cacTangCuaKhoa.length > 1 ? (
          <div
            role="group"
            aria-label={`Các tầng thuộc ${khoaTangResolved.tenKhoaHienThi ?? 'khoa đang chọn'}`}
            className="no-scrollbar flex flex-nowrap items-center gap-1.5 overflow-x-auto overscroll-x-contain pt-0.5 sm:flex-wrap"
          >
            <button
              type="button"
              aria-pressed={tangLoc === ''}
              onClick={() => {
                setTangLoc('');
                setTrang(1);
              }}
              className={cn(
                'inline-flex min-h-[36px] sm:min-h-[30px] shrink-0 whitespace-nowrap items-center rounded-full px-3 text-xs font-medium transition-[background-color,color,transform] duration-150 ease-[var(--ease-out)] active:scale-[0.97] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]',
                tangLoc === ''
                  ? 'bg-[var(--primary-soft)] font-semibold text-[var(--primary)]'
                  : 'bg-[var(--bg-control)] text-[var(--text-primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-control-hover)]',
              )}
            >
              <span
                data-label="Tất cả tầng"
                className="inline-flex flex-col items-center after:pointer-events-none after:invisible after:h-0 after:select-none after:overflow-hidden after:font-semibold after:content-[attr(data-label)]"
              >
                Tất cả tầng
              </span>
            </button>
            {khoaTangResolved.cacTangCuaKhoa.map((t) => {
              const active = tangLoc === String(t.thuTu);
              return (
                <button
                  key={t.thuTu}
                  type="button"
                  aria-pressed={active}
                  title={t.donVi.map((d) => d.tenKhoaPhong).join(' | ')}
                  onClick={() => {
                    setTangLoc(active ? '' : String(t.thuTu));
                    setTrang(1);
                  }}
                  className={cn(
                    'inline-flex min-h-[36px] sm:min-h-[30px] shrink-0 whitespace-nowrap items-center rounded-full px-3 text-xs font-medium transition-[background-color,color,transform] duration-150 ease-[var(--ease-out)] active:scale-[0.97] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]',
                    active
                      ? 'bg-[var(--primary-soft)] font-semibold text-[var(--primary)]'
                      : 'bg-[var(--bg-control)] text-[var(--text-primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-control-hover)]',
                  )}
                >
                  <span
                    data-label={t.tenTang}
                    className="inline-flex flex-col items-center after:pointer-events-none after:invisible after:h-0 after:select-none after:overflow-hidden after:font-semibold after:content-[attr(data-label)]"
                  >
                    {t.tenTang}
                  </span>
                </button>
              );
            })}
          </div>
        ) : null}
      </div>

      {/* Thanh thao tac hang loat */}
      {selectedItems.length > 0 ? (
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 rounded-[var(--radius-8)] bg-[var(--primary-soft)] px-4 py-2.5 khong-in">
          <p className="text-xs font-semibold text-[var(--primary)] tabular-nums">
            Đã chọn {dinhDangSo(selectedItems.length)} máy tính
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <ChucNangTheoQuyen
              quyen={MA_QUYEN.MAY_TINH_CAP_NHAT}
              tenChucNang="Cập nhật hàng loạt máy tính"
              nhanKhiKhoa="Cập nhật hàng loạt"
            >
              <Button type="button" size="sm" onClick={() => setMoCapNhatHangLoat(true)}>
                Cập nhật hàng loạt
              </Button>
            </ChucNangTheoQuyen>
            <ChucNangTheoQuyen
              quyen={MA_QUYEN.TAI_SAN_XUAT_DU_LIEU}
              tenChucNang="In tem QR hàng loạt"
              nhanKhiKhoa="In tem QR"
            >
              <Button type="button" size="sm" variant="outline" onClick={() => setMoInQr(true)}>
                In tem QR
              </Button>
            </ChucNangTheoQuyen>
            <Button type="button" size="sm" variant="ghost" onClick={() => setRowSelection({})}>
              Bỏ chọn
            </Button>
          </div>
        </div>
      ) : null}

      {/* Noi dung bang / luoi */}
      {listQuery.isLoading ? (
        <>
          <div className="hidden min-h-0 flex-1 flex-col md:flex">
            <DataTableCard className="flex min-h-0 flex-1 flex-col">
              <div className="space-y-2 px-4 py-3 lg:px-6">
                <Skeleton className="h-9 w-full rounded-[var(--radius-6)]" />
                {Array.from({ length: 10 }).map((_, i) => (
                  <Skeleton key={i} className="h-11 w-full rounded-[var(--radius-6)]" />
                ))}
              </div>
            </DataTableCard>
          </div>
          <div className="space-y-2.5 md:hidden">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="mac-card space-y-2.5 p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-5 w-20 rounded-full" />
                </div>
                <Skeleton className="h-4 w-44" />
                <Skeleton className="h-3.5 w-32" />
                <Skeleton className="h-3.5 w-52" />
              </div>
            ))}
          </div>
        </>
      ) : listQuery.isError ? (
        <ErrorState
          thongDiep={
            listQuery.error instanceof ApiClientError
              ? listQuery.error.message
              : 'Không thể tải danh sách máy tính. Vui lòng thử lại.'
          }
          onThuLai={() => void listQuery.refetch()}
        />
      ) : danhSach.length === 0 ? (
        <EmptyState
          bieuTuong={Monitor}
          tieuDe={dangCoBoLoc ? 'Không tìm thấy máy tính phù hợp' : 'Chưa có máy tính'}
          moTa={
            dangCoBoLoc
              ? 'Thử thay đổi từ khóa hoặc đặt lại bộ lọc hiện tại.'
              : 'Thêm máy tính mới hoặc nhập danh sách từ tệp Excel.'
          }
          hanhDong={
            dangCoBoLoc ? (
              <Button type="button" variant="outline" size="sm" onClick={datLaiTatCaBoLoc}>
                Đặt lại bộ lọc
              </Button>
            ) : undefined
          }
        />
      ) : (
        noiDungDanhSachJsx
      )}

      {/* Modal Them / Sua */}
      <MayTinhFormDialog
        open={moFormThem || moTuUrl}
        onOpenChange={(open) => {
          setMoFormThem(open);
          if (!open) {
            setMaySuaChiTiet(null);
            if (moTuUrl) router.replace('/may-tinh', { scroll: false });
          }
        }}
        khoaPhongList={khoaPhongQuery.data ?? EMPTY_KHOA_PHONG}
        mayTinhSua={moTuUrl && !moFormThem ? null : maySuaChiTiet}
        onSaved={() => void queryClient.invalidateQueries({ queryKey: ['may-tinh'] })}
      />

      {/* Modal Luu bo loc */}
      <Dialog open={moLuuBoLoc} onOpenChange={setMoLuuBoLoc}>
        <DialogContent className="relative flex max-w-[380px] flex-col overflow-hidden p-0">
          <DialogScrollEdge viTri="top" />
          <DialogHeader className="pointer-events-none absolute inset-x-0 top-0 z-20 mb-0 px-4 pb-2 pt-3.5 pr-12 sm:px-4 sm:pt-3.5 sm:pr-12">
            <DialogTitle>Lưu bộ lọc hiện tại</DialogTitle>
            <DialogDescription className="sr-only">
              Bộ lọc được lưu trên trình duyệt này để mở lại nhanh các lần sau.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={xacNhanLuuBoLoc} className="relative flex min-h-0 flex-1 flex-col overflow-hidden">
            <div className="mac-scroll-clean min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-3.5 pb-[72px] pt-[48px] [scroll-padding-bottom:80px] [scroll-padding-top:56px] sm:px-4">
              <FormSection>
                <FormField nhan="Tên bộ lọc" htmlFor="may-tinh-ten-bo-loc" batBuoc>
                  <Input
                    id="may-tinh-ten-bo-loc"
                    autoFocus
                    required
                    maxLength={60}
                    placeholder="Ví dụ: Máy Linux Tầng 2"
                    value={tenBoLocMoi}
                    onChange={(e) => setTenBoLocMoi(e.target.value)}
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
                  onClick={() => setMoLuuBoLoc(false)}
                  className="min-w-[80px] font-semibold"
                >
                  Hủy
                </Button>
                <Button
                  type="submit"
                  disabled={!tenBoLocMoi.trim()}
                  className="min-w-[108px] font-semibold"
                >
                  Lưu bộ lọc
                </Button>
              </FormActions>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Modal In Tem QR */}
      <InTemQrDialog
        open={moInQr}
        onOpenChange={setMoInQr}
        danhSachMay={selectedItems.length > 0 ? selectedItems : danhSach}
      />

      {/* Modal Cap nhat hang loat */}
      <Dialog
        open={moCapNhatHangLoat}
        onOpenChange={(open) => {
          if (!bulkMutation.isPending && !moXacNhanHangLoat) setMoCapNhatHangLoat(open);
        }}
      >
        <DialogContent className="relative flex max-w-[420px] flex-col overflow-hidden p-0">
          <DialogScrollEdge viTri="top" />
          <DialogHeader className="pointer-events-none absolute inset-x-0 top-0 z-20 mb-0 px-4 pb-2 pt-3.5 pr-12 sm:px-4 sm:pt-3.5 sm:pr-12">
            <DialogTitle>Cập nhật hàng loạt</DialogTitle>
            <DialogDescription className="sr-only">
              Thay đổi được ghi nhận vào nhật ký trạng thái và nhật ký kiểm toán.
            </DialogDescription>
          </DialogHeader>
          <div className="mac-scroll-clean min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-3.5 pb-[72px] pt-[48px] [scroll-padding-bottom:80px] [scroll-padding-top:56px] sm:px-4">
            <FormSection>
              <FormField nhan="Trạng thái mới">
                <MacSelect
                  ariaLabel="Chọn trạng thái mới"
                  value={bulkTrangThai}
                  onChange={setBulkTrangThai}
                  searchable={false}
                  className="w-full"
                  options={[
                    { value: '', label: 'Giữ nguyên trạng thái hiện tại' },
                    ...Object.entries(NHAN_TRANG_THAI_TAI_SAN).map(([k, v]) => ({
                      value: k,
                      label: v,
                    })),
                  ]}
                />
              </FormField>
              <FormField nhan="Chuyển khoa phòng">
                <MacSelect
                  ariaLabel="Chọn khoa phòng đích"
                  value={bulkKhoaPhongId}
                  onChange={setBulkKhoaPhongId}
                  searchPlaceholder="Tìm khoa, phòng, quầy..."
                  className="w-full"
                  options={[
                    { value: '', label: 'Giữ nguyên khoa phòng' },
                    ...(khoaPhongQuery.data ?? []).map((k) => ({
                      value: k.id,
                      label: k.tenKhoaPhong,
                    })),
                  ]}
                />
              </FormField>
              <FormField nhan="Lý do cập nhật" htmlFor="may-tinh-bulk-ly-do" batBuoc>
                <Input
                  id="may-tinh-bulk-ly-do"
                  value={bulkLyDo}
                  onChange={(e) => setBulkLyDo(e.target.value)}
                  placeholder="Nhập lý do cập nhật hàng loạt"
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
                disabled={bulkMutation.isPending}
                onClick={() => setMoCapNhatHangLoat(false)}
                className="min-w-[80px] font-semibold"
              >
                Hủy
              </Button>
              <Button
                type="button"
                disabled={
                  bulkLyDo.trim().length < 2 ||
                  (!bulkTrangThai && !bulkKhoaPhongId) ||
                  bulkMutation.isPending
                }
                onClick={() => setMoXacNhanHangLoat(true)}
                className="min-w-[104px] font-semibold"
              >
                Tiếp tục
              </Button>
            </FormActions>
          </div>
        </DialogContent>
      </Dialog>

      <ConfirmDestructiveDialog
        open={moXacNhanHangLoat}
        onOpenChange={setMoXacNhanHangLoat}
        tieuDe={`Cập nhật hàng loạt ${dinhDangSo(selectedItems.length)} máy tính?`}
        moTa={(() => {
          const muc: string[] = [];
          if (bulkTrangThai) {
            const nhan = NHAN_TRANG_THAI_TAI_SAN[bulkTrangThai as TrangThaiTaiSan] ?? bulkTrangThai;
            muc.push(`Chuyển trạng thái sang "${nhan}"`);
          }
          if (bulkKhoaPhongId) {
            const khoa = khoaPhongQuery.data?.find((k) => k.id === bulkKhoaPhongId)?.tenKhoaPhong;
            if (khoa) muc.push(`Điều chuyển sang "${khoa}"`);
          }
          if (bulkLyDo.trim()) {
            muc.push(`Lý do: "${bulkLyDo.trim()}"`);
          }
          return `${muc.join(' | ')}.`;
        })()}
        nhanXacNhan="Xác nhận cập nhật"
        bienThe={TRANG_THAI_NGHIEM_TRONG.has(bulkTrangThai) ? 'destructive' : 'primary'}
        dangXuLy={bulkMutation.isPending}
        onConfirm={() => {
          if (!bulkMutation.isPending) bulkMutation.mutate();
        }}
      />

      <ConfirmDestructiveDialog
        open={Boolean(boLocCanXoa)}
        onOpenChange={(open) => {
          if (!open) {
            dangMoXacNhanBoLocRef.current = false;
            setBoLocCanXoa(null);
          }
        }}
        tieuDe={`Xóa bộ lọc đã lưu "${boLocCanXoa?.ten ?? ''}"?`}
        moTa="Bộ lọc này sẽ bị xóa khỏi danh sách lưu nhanh trên trình duyệt hiện tại."
        nhanXacNhan="Xóa bộ lọc"
        bienThe="destructive"
        onConfirm={() => {
          if (!boLocCanXoa) return;
          xoaBoLoc(boLocCanXoa.id);
          toast.success(`Đã xóa bộ lọc "${boLocCanXoa.ten}".`);
          setBoLocCanXoa(null);
        }}
      />
    </div>
  );
}

export default function DanhSachMayTinhPage() {
  return (
    <BaoVeTrang quyenYeuCau={MA_QUYEN.MAY_TINH_XEM} tenChucNang="Xem danh sách máy tính">
      <Suspense fallback={<Skeleton className="h-96 w-full" />}>
        <DanhSachMayTinhNoiDung />
      </Suspense>
    </BaoVeTrang>
  );
}

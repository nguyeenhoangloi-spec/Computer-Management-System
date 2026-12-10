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
import * as Popover from '@radix-ui/react-popover';
import {
  ArrowDownUp,
  Bookmark,
  ChevronRight,
  Download,
  Edit,
  Eye,
  FileSpreadsheet,
  Filter,
  IconChimNen,
  LayoutGrid,
  Lock,
  Monitor,
  MoreHorizontal,
  Plus,
  Printer,
  QrCode,
  SlidersHorizontal,
  Table2,
  Upload,
} from '@/components/icons/qltsbv-icons';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  DataTable,
  DataTableBody,
  DataTableCard,
  DataTableFooter,
  DataTableHead,
  DataTableRow,
  DataTableScroll,
} from '@/components/ui/data-table';
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/empty-error-state';
import { FormActions, FormField, FormSection } from '@/components/ui/form-section';
import { Input } from '@/components/ui/input';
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
  ngayCapNhat: 'Cập nhật gần nhất',
};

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
  const [trang, setTrang] = useState(() => {
    const n = Number(searchParams.get('trang'));
    return Number.isFinite(n) && n >= 1 ? Math.floor(n) : 1;
  });
  const [kichThuocTrang, setKichThuocTrang] = useState(25);
  const [sapXep, setSapXep] = useState(searchParams.get('sapXep') || 'ngayCapNhat');
  const [huongSapXep, setHuongSapXep] = useState<'asc' | 'desc'>(
    searchParams.get('huongSapXep') === 'asc' ? 'asc' : 'desc',
  );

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
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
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

  // Đồng bộ bộ lọc, chế độ bảng/lưới, sắp xếp & số trang lên URL (replace) để khi vào chi tiết máy rồi bấm Lùi giữ nguyên trạng thái
  useEffect(() => {
    const p = new URLSearchParams();
    if (moTuUrl) p.set('taoMoi', '1');
    if (cheDoXem === 'luoi') p.set('cheDo', 'luoi');
    if (trang > 1) p.set('trang', String(trang));
    if (sapXep !== 'ngayCapNhat') p.set('sapXep', sapXep);
    if (huongSapXep !== 'desc') p.set('huongSapXep', huongSapXep);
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
    huongSapXep,
    khoaPhongId,
    moTuUrl,
    nhomCpu,
    pathname,
    ramMinGb,
    router,
    sapHetBaoHanh,
    sapXep,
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
    p.set('sapXep', sapXep);
    p.set('huongSapXep', huongSapXep);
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
    sapXep,
    huongSapXep,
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
      toast.success(`Đã cập nhật ${selectedItems.length} máy tính.`);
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

  async function moSuaMayTinh(id: string) {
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
  }

  function doiSapXep(cot: string) {
    if (sapXep === cot) {
      setHuongSapXep((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSapXep(cot);
      setHuongSapXep('asc');
    }
  }

  function renderNutSapXep(cot: string, nhan: string) {
    const dangSapXep = sapXep === cot;
    return (
      <>
        <button
          type="button"
          onClick={() => doiSapXep(cot)}
          aria-label={`Sắp xếp theo ${nhan}${dangSapXep ? (huongSapXep === 'asc' ? ' (đang tăng dần)' : ' (đang giảm dần)') : ''}`}
          className={cn(
            'khong-in inline-flex items-center gap-1 font-semibold transition-[color,transform] duration-150 ease-[var(--ease-out)] active:scale-[0.97] cursor-pointer',
            dangSapXep
              ? 'text-[var(--text-primary)]'
              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]',
          )}
        >
          <span>{nhan}</span>
          <span
            className="inline-flex h-3.5 w-3.5 items-center justify-center"
            aria-hidden="true"
          >
            {dangSapXep ? (
              <span className="text-xs leading-none">{huongSapXep === 'asc' ? '↑' : '↓'}</span>
            ) : (
              <ArrowDownUp className="h-3 w-3 opacity-60" />
            )}
          </span>
        </button>
        <span className="chi-hien-khi-in">{nhan}</span>
      </>
    );
  }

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
        header: () => renderNutSapXep('maTaiSan', 'Mã tài sản'),
        size: 125,
        cell: ({ row }) => (
          <Link
            href={`/may-tinh/${row.original.id}`}
            title={row.original.maTaiSan}
            className="block max-w-[165px] truncate font-mono text-xs font-semibold text-[var(--text-primary)] hover:underline"
          >
            {row.original.maTaiSan}
          </Link>
        ),
      },
      {
        accessorKey: 'tenMay',
        header: () => renderNutSapXep('tenMay', 'Tên máy'),
        size: 200,
        cell: ({ row }) => {
          const tenMayHienThi = boGhiChuNgoac(row.original.tenMay);
          return (
            <div className="max-w-[230px]">
              <Link
                href={`/may-tinh/${row.original.id}`}
                title={tenMayHienThi}
                className="block truncate font-medium text-[var(--text-primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:underline"
              >
                {tenMayHienThi}
              </Link>
              <p
                title={row.original.hostname}
                className="truncate font-mono text-xs text-[var(--text-muted)]"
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
        size: 185,
        cell: ({ row }) => (
          <span
            title={row.original.cpu ?? undefined}
            className="block max-w-[210px] truncate text-xs"
          >
            {row.original.cpu ?? '—'}
          </span>
        ),
      },
      {
        accessorKey: 'ramGb',
        header: () => renderNutSapXep('ramGb', 'RAM'),
        size: 86,
        cell: ({ row }) => (
          <span className="text-xs tabular-nums">
            {row.original.ramGb ? `${dinhDangSo(row.original.ramGb)} GB` : '—'}
          </span>
        ),
      },
      {
        accessorKey: 'tomTatOCung',
        header: 'Ổ cứng',
        size: 165,
        cell: ({ row }) => (
          <span
            title={row.original.tomTatOCung ?? undefined}
            className="block max-w-[180px] truncate text-xs tabular-nums"
          >
            {row.original.tomTatOCung ?? '—'}
          </span>
        ),
      },
      {
        accessorKey: 'heDieuHanh',
        header: 'Hệ điều hành',
        size: 150,
        cell: ({ row }) => (
          <span
            title={row.original.heDieuHanh ?? undefined}
            className="block max-w-[165px] truncate text-xs text-[var(--text-secondary)]"
          >
            {row.original.heDieuHanh ?? '—'}
          </span>
        ),
      },
      {
        accessorKey: 'ipChinh',
        header: 'IP',
        size: 160,
        cell: ({ row }) =>
          row.original.ipChinh ? (
            <span
              title={row.original.ipChinh}
              className="inline-flex max-w-[190px] items-center gap-1.5 font-mono text-xs text-[var(--text-primary)] print:flex-wrap print:gap-1"
            >
              <span className="truncate tabular-nums">{row.original.ipChinh}</span>
              <span className="shrink-0 rounded-full bg-[var(--primary-soft)] px-2 py-0.5 font-sans text-xs font-medium text-[var(--primary)]">
                Cố định
              </span>
            </span>
          ) : (
            <span className="khong-ngat-dong-khi-in text-xs text-[var(--text-muted)]">Tự động</span>
          ),
      },
      {
        accessorKey: 'tenKhoaPhong',
        header: () => renderNutSapXep('khoaPhong', 'Khoa phòng'),
        size: 195,
        cell: ({ row }) => {
          const kp = khoaPhongById.get(row.original.khoaPhongId);
          const nhanTang = kp ? dinhDangNhanTangNgan(layThuTuTangDonVi(kp)) : null;
          const tenKhoaHienThi = boGhiChuNgoac(row.original.tenKhoaPhong);
          return (
            <div className="flex max-w-[240px] items-center gap-1.5">
              <span
                title={tenKhoaHienThi}
                className="truncate text-xs text-[var(--text-primary)]"
              >
                {tenKhoaHienThi}
              </span>
              {nhanTang ? (
                <span className="shrink-0 font-mono text-xs text-[var(--text-muted)] tabular-nums">
                  · {nhanTang}
                </span>
              ) : null}
            </div>
          );
        },
      },
      {
        accessorKey: 'nguoiSuDung',
        header: 'Người sử dụng',
        size: 155,
        cell: ({ row }) => {
          const nguoiSuDungHienThi = row.original.nguoiSuDung
            ? boGhiChuNgoac(row.original.nguoiSuDung)
            : null;
          return (
            <span
              title={nguoiSuDungHienThi ?? undefined}
              className="block max-w-[175px] truncate text-xs text-[var(--text-secondary)]"
            >
              {nguoiSuDungHienThi ?? '—'}
            </span>
          );
        },
      },
      {
        accessorKey: 'trangThai',
        header: () => renderNutSapXep('trangThai', 'Tình trạng'),
        size: 140,
        cell: ({ row }) => <StatusBadge trangThai={row.original.trangThai} />,
      },
      {
        accessorKey: 'ngayCapNhat',
        header: () => renderNutSapXep('ngayCapNhat', 'Cập nhật gần nhất'),
        size: 145,
        cell: ({ row }) => (
          <span className="text-xs tabular-nums text-[var(--text-muted)]">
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
            <div className="inline-flex items-center justify-end gap-1">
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
    [sapXep, huongSapXep, khoaPhongById, coQuyenSuaMay, coThaoTacHangLoat, laCheDoHienKhoa],
  );

  const danhSach = listQuery.data?.danhSach ?? [];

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
    manualSorting: true,
    manualFiltering: true,
  });

  const selectedItems = table.getSelectedRowModel().rows.map((r) => r.original);
  const tongTrangHienTai = listQuery.data?.tongTrang ?? 1;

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

  const densityPadding: Record<MatDoBang, string> = {
    chat: 'py-2 px-2.5',
    vua: 'py-3 px-3',
    thoang: 'py-4 px-3.5',
  };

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
            Trang {listQuery.data?.trang ?? trang}/{listQuery.data?.tongTrang ?? 1} · Hiển thị{' '}
            {dinhDangSo(danhSach.length)} / {dinhDangSo(listQuery.data?.tongSo ?? 0)} máy tính
          </span>
        </div>
        {boLocTomTatIn.length > 0 ? (
          <p className="mt-1 text-xs text-[var(--text-primary)]">
            Bộ lọc: {boLocTomTatIn.join(' · ')}
          </p>
        ) : null}
      </div>

      {/* Header tieu de & hanh dong nghiep vu — tinh gọn chuẩn macOS 27 (Thao tác + Thêm máy) */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2.5 lg:min-h-9 khong-in">
        <h1 className="text-xl font-semibold text-[var(--text-primary)]">Máy tính</h1>

        <div className="flex w-full items-center gap-2 sm:w-auto sm:justify-end">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="flex-1 sm:flex-none"
              >
                <MoreHorizontal className="h-3.5 w-3.5" aria-hidden="true" /> Thao tác
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {coQuyenNhapExcel ? (
                <DropdownMenuItem onSelect={() => router.push('/may-tinh/nhap-excel')}>
                  <Upload className="h-3.5 w-3.5" /> Nhập Excel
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
                  className="text-[var(--text-muted)]"
                >
                  <Lock className="h-3.5 w-3.5" /> Nhập Excel (Khóa)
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
                    <FileSpreadsheet className="h-3.5 w-3.5" /> Xuất Excel (.xlsx)
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onSelect={() =>
                      void taiXuongFile(
                        `/may-tinh/xuat?dinhDang=csv${exportFilterQuery}`,
                        'danh-sach-may-tinh-qltsbv.csv',
                      ).catch(() => {})
                    }
                  >
                    <Download className="h-3.5 w-3.5" /> Xuất CSV (UTF-8)
                  </DropdownMenuItem>
                </>
              ) : laCheDoHienKhoa ? (
                <DropdownMenuItem
                  onSelect={() =>
                    baoCaoThieuQuyen(MA_QUYEN.TAI_SAN_XUAT_DU_LIEU, 'Xuất danh sách máy tính Excel/CSV')
                  }
                  className="text-[var(--text-muted)]"
                >
                  <Lock className="h-3.5 w-3.5" /> Xuất dữ liệu (Khóa)
                </DropdownMenuItem>
              ) : null}
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={() => window.print()}>
                <Printer className="h-3.5 w-3.5" /> In danh sách
              </DropdownMenuItem>
              {coQuyenXuatDuLieu ? (
                <DropdownMenuItem
                  disabled={danhSach.length === 0}
                  onSelect={() => setMoInQr(true)}
                >
                  <QrCode className="h-3.5 w-3.5" /> In tem QR
                </DropdownMenuItem>
              ) : laCheDoHienKhoa ? (
                <DropdownMenuItem
                  onSelect={() =>
                    baoCaoThieuQuyen(MA_QUYEN.TAI_SAN_XUAT_DU_LIEU, 'In tem mã QR máy tính')
                  }
                  className="text-[var(--text-muted)]"
                >
                  <Lock className="h-3.5 w-3.5" /> In tem QR (Khóa)
                </DropdownMenuItem>
              ) : null}
            </DropdownMenuContent>
          </DropdownMenu>

          <ChucNangTheoQuyen
            quyen={MA_QUYEN.TAI_SAN_THEM}
            tenChucNang="Thêm máy tính mới"
            nhanKhiKhoa="Thêm máy"
            classNameNutKhoa="flex-1 sm:flex-none"
          >
            <Button
              type="button"
              size="sm"
              className="flex-1 sm:flex-none"
              onClick={() => {
                setMaySuaChiTiet(null);
                setMoFormThem(true);
              }}
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" /> Thêm máy
            </Button>
          </ChucNangTheoQuyen>
        </div>
      </div>

      {/* Thanh cong cu tim kiem, loc va tuy chinh bang */}
      <div className="mac-table-toolbar min-w-0 shrink-0 space-y-3 khong-in">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <MacSearchInput
            value={oTimKiem}
            onValueChange={setOTimKiem}
            onClear={() => {
              setOTimKiem('');
              setTimKiemDebounce('');
              setTrang(1);
            }}
            placeholder="Mã, tên máy, IP, MAC, Serial..."
            aria-label="Tìm kiếm nhanh máy tính"
          />

          <div className="flex w-full min-w-0 flex-wrap items-center gap-2 sm:w-auto sm:justify-end">
            <div className="grid w-full min-w-0 grid-cols-2 gap-2 sm:contents">
              <MacSelect
                size="sm"
                ariaLabel="Lọc theo khoa hoặc đơn vị"
                value={khoaPhongId}
                onChange={xuLyChonKhoa}
                searchPlaceholder="Tìm khoa, phòng, tầng..."
                className="col-span-2 w-full sm:col-span-1 sm:w-auto sm:max-w-[195px]"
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
                className="w-full sm:w-auto"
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
                className="w-full sm:w-auto"
                options={[
                  { value: '', label: 'Tất cả tình trạng' },
                  ...Object.entries(NHAN_TRANG_THAI_TAI_SAN).map(([k, v]) => ({
                    value: k,
                    label: v,
                  })),
                ]}
              />
            </div>

          <Popover.Root open={moLocNangCao} onOpenChange={setMoLocNangCao} modal={false}>
            <Popover.Trigger asChild>
              <Button
                type="button"
                variant={moLocNangCao || soBoLocNangCao > 0 ? 'secondary' : 'outline'}
                size="sm"
              >
                <Filter className="h-3.5 w-3.5" />
                Bộ lọc
                {soBoLocNangCao > 0 ? (
                  <span className="inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[var(--primary)] px-1 font-mono text-xs font-semibold leading-none text-[var(--text-on-primary)] tabular-nums">
                    {soBoLocNangCao}
                  </span>
                ) : null}
              </Button>
            </Popover.Trigger>
            <Popover.Portal>
              <Popover.Content
                align="end"
                sideOffset={8}
                collisionPadding={16}
                className="mac-glass-popup mac-select-popover z-[75] w-[min(440px,calc(100vw-24px))] p-4 text-[var(--text-primary)] outline-none"
              >
                <div className="mb-3.5 flex items-center justify-between gap-2">
                  <span className="text-[13.5px] font-semibold text-[var(--text-primary)]">
                    Bộ lọc nâng cao
                  </span>
                  {soBoLocNangCao > 0 ? (
                    <button
                      type="button"
                      onClick={datLaiBoLocNangCao}
                      className="text-xs font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)] cursor-pointer"
                    >
                      Đặt lại
                    </button>
                  ) : null}
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <Input
                    placeholder="CPU (i3, i5, i7, Ryzen)"
                    value={nhomCpu}
                    onChange={(e) => {
                      setNhomCpu(e.target.value);
                      setTrang(1);
                    }}
                  />
                  <Input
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
              </Popover.Content>
            </Popover.Portal>
          </Popover.Root>

          {/* Bộ lọc đã lưu — nút icon tròn gọn 34px kiểu macOS */}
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
                  'mac-btn-glass-press inline-flex h-[40px] w-[40px] md:h-[34px] md:w-[34px] shrink-0 items-center justify-center rounded-full shadow-[var(--shadow-control)] transition-[background-color,color,transform] duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--primary)]',
                  moMenuBoLoc
                    ? 'bg-[var(--primary-soft)] text-[var(--primary)]'
                    : 'bg-[var(--bg-control)] text-[var(--text-secondary)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-control-hover)] [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--text-primary)]',
                )}
              >
                <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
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
                      className="relative inline-flex h-8 w-8 md:h-7 md:w-7 shrink-0 items-center justify-center rounded-[var(--radius-4)] text-sm font-medium text-[var(--error)] transition-[background-color,transform] duration-150 ease-[var(--ease-out)] hover:bg-[var(--error-soft)] active:scale-[0.94] after:absolute after:-inset-1.5 after:content-[''] md:after:hidden cursor-pointer"
                      onClick={() => {
                        dangMoXacNhanBoLocRef.current = true;
                        setMoMenuBoLoc(false);
                        setBoLocCanXoa({ id: b.id, ten: b.ten });
                      }}
                    >
                      ×
                    </button>
                  </div>
                ) : (
                  <DropdownMenuItem key={b.id} onSelect={() => apDungPreset(b.id)}>
                    <span className="flex-1">{b.ten}</span>
                  </DropdownMenuItem>
                ),
              )}
              <DropdownMenuItem onSelect={moHopThoaiLuuBoLoc}>+ Lưu bộ lọc hiện tại</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Gộp Dạng xem (Bảng/Lưới) + Mật độ + Cột hiển thị thành 1 popover Hiển thị chuẩn macOS 27 */}
          <Popover.Root modal={false}>
            <Popover.Trigger asChild>
              <Button
                type="button"
                variant="outline"
                size="sm"
                aria-label="Tùy chỉnh hiển thị bảng, mật độ và cột"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" /> Hiển thị
              </Button>
            </Popover.Trigger>
            <Popover.Portal>
              <Popover.Content
                align="end"
                sideOffset={8}
                collisionPadding={16}
                className="mac-glass-popup mac-select-popover z-[75] w-[264px] max-w-[calc(100vw-24px)] space-y-3.5 p-3.5 text-[var(--text-primary)] outline-none"
              >
                <div className="space-y-1.5">
                  <p className="text-xs font-semibold text-[var(--text-secondary)]">Chế độ xem</p>
                  <div className="grid grid-cols-2 gap-1 rounded-full bg-[var(--bg-track)] p-1">
                    <button
                      type="button"
                      aria-pressed={cheDoXem === 'bang'}
                      onClick={() => setCheDoXem('bang')}
                      className={cn(
                        'inline-flex h-7 items-center justify-center gap-1.5 rounded-full text-xs font-medium transition-[background-color,color,box-shadow] duration-150 cursor-pointer',
                        cheDoXem === 'bang'
                          ? 'bg-[var(--bg-track-thumb)] font-semibold text-[var(--text-primary)] shadow-[var(--shadow-track-thumb)]'
                          : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]',
                      )}
                    >
                      <Table2 className="h-3.5 w-3.5" aria-hidden="true" /> Bảng
                    </button>
                    <button
                      type="button"
                      aria-pressed={cheDoXem === 'luoi'}
                      onClick={() => setCheDoXem('luoi')}
                      className={cn(
                        'inline-flex h-7 items-center justify-center gap-1.5 rounded-full text-xs font-medium transition-[background-color,color,box-shadow] duration-150 cursor-pointer',
                        cheDoXem === 'luoi'
                          ? 'bg-[var(--bg-track-thumb)] font-semibold text-[var(--text-primary)] shadow-[var(--shadow-track-thumb)]'
                          : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]',
                      )}
                    >
                      <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" /> Lưới
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <p className="text-xs font-semibold text-[var(--text-secondary)]">Mật độ dòng</p>
                  <div className="grid grid-cols-3 gap-1 rounded-full bg-[var(--bg-track)] p-1">
                    {(['chat', 'vua', 'thoang'] as const).map((m) => (
                      <button
                        key={m}
                        type="button"
                        aria-pressed={matDoBang === m}
                        onClick={() => setMatDoBang(m)}
                        className={cn(
                          'inline-flex h-7 items-center justify-center rounded-full text-xs font-medium transition-[background-color,color,box-shadow] duration-150 cursor-pointer',
                          matDoBang === m
                            ? 'bg-[var(--bg-track-thumb)] font-semibold text-[var(--text-primary)] shadow-[var(--shadow-track-thumb)]'
                            : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]',
                        )}
                      >
                        {m === 'chat' ? 'Chặt' : m === 'vua' ? 'Vừa' : 'Thoáng'}
                      </button>
                    ))}
                  </div>
                </div>

                {cheDoXem === 'bang' ? (
                  <div className="space-y-1.5">
                    <p className="text-xs font-semibold text-[var(--text-secondary)]">Cột hiển thị</p>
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
              </Popover.Content>
            </Popover.Portal>
          </Popover.Root>
          </div>
        </div>

        {khoaTangResolved.cacTangCuaKhoa.length > 1 ? (
          <div
            role="group"
            aria-label={`Các tầng thuộc ${khoaTangResolved.tenKhoaHienThi ?? 'khoa đang chọn'}`}
            className="flex flex-wrap items-center gap-1.5 pt-0.5"
          >
            <span className="text-xs font-medium text-[var(--text-muted)]">
              {khoaTangResolved.tenKhoaHienThi}:
            </span>
            <button
              type="button"
              aria-pressed={tangLoc === ''}
              onClick={() => {
                setTangLoc('');
                setTrang(1);
              }}
              className={cn(
                'inline-flex min-h-[36px] sm:min-h-[30px] items-center gap-1 rounded-full px-3 text-xs font-medium transition-[background-color,color,transform] duration-150 ease-[var(--ease-out)] active:scale-[0.97] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]',
                tangLoc === ''
                  ? 'bg-[var(--primary-soft)] font-semibold text-[var(--primary)]'
                  : 'bg-[var(--bg-control)] text-[var(--text-secondary)] hover:bg-[var(--bg-control-hover)] hover:text-[var(--text-primary)]',
              )}
            >
              <span>Tất cả tầng</span>
              <span aria-hidden="true" className="opacity-50">
                ·
              </span>
              <span className="font-mono tabular-nums opacity-85">
                {dinhDangSo(khoaTangResolved.cacTangCuaKhoa.reduce((acc, t) => acc + t.tongMay, 0))}
              </span>
            </button>
            {khoaTangResolved.cacTangCuaKhoa.map((t) => {
              const active = tangLoc === String(t.thuTu);
              return (
                <button
                  key={t.thuTu}
                  type="button"
                  aria-pressed={active}
                  title={t.donVi.map((d) => d.tenKhoaPhong).join(' · ')}
                  onClick={() => {
                    setTangLoc(active ? '' : String(t.thuTu));
                    setTrang(1);
                  }}
                  className={cn(
                    'inline-flex min-h-[36px] sm:min-h-[30px] items-center gap-1 rounded-full px-3 text-xs font-medium transition-[background-color,color,transform] duration-150 ease-[var(--ease-out)] active:scale-[0.97] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]',
                    active
                      ? 'bg-[var(--primary-solid)] font-semibold text-[var(--text-on-primary)]'
                      : 'bg-[var(--bg-control)] text-[var(--text-secondary)] hover:bg-[var(--bg-control-hover)] hover:text-[var(--text-primary)]',
                  )}
                >
                  <span>{t.tenTang}</span>
                  <span aria-hidden="true" className="opacity-50">
                    ·
                  </span>
                  <span className="font-mono tabular-nums opacity-85">{dinhDangSo(t.tongMay)}</span>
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
        <div className="mac-card space-y-2 p-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-10 w-full" />
          ))}
        </div>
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
      ) : cheDoXem === 'bang' ? (
        <DataTableCard
          className={cn(
            'flex min-h-0 flex-1 flex-col',
            selectedItems.length === 0 && 'lg:-mt-3.5',
          )}
        >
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
                        <th
                          key={header.id}
                          style={{ width: header.getSize() }}
                          className={cn(
                            'relative select-none whitespace-nowrap px-3.5 py-2.5 font-semibold',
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
                        </th>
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
                        <td
                          key={cell.id}
                          className={cn(
                            'whitespace-nowrap text-[13px]',
                            densityPadding[matDoBang],
                            ghimPhai &&
                              cn(
                                'md:sticky md:right-0 md:z-[1] text-right transition-colors duration-150',
                                row.getIsSelected()
                                  ? 'md:bg-[var(--primary-soft)]'
                                  : 'md:bg-[var(--bg-table,var(--bg-surface))] group-even:md:bg-[var(--bg-row-alt)] [@media(hover:hover)_and_(pointer:fine)]:md:group-hover:bg-[var(--bg-row-hover)]',
                              ),
                            anKhiIn && 'khong-in',
                            giuMotDongKhiIn && 'khong-ngat-dong-khi-in',
                          )}
                        >
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </td>
                      );
                    })}
                  </DataTableRow>
                ))}
              </DataTableBody>
            </DataTable>
          </DataTableScroll>

          {/* Phan trang server-side */}
          <DataTableFooter className="khong-in mt-auto shrink-0">
            <div className="flex items-center gap-2 text-[var(--text-secondary)]">
              <span className="tabular-nums whitespace-nowrap">
                Trang <strong>{dinhDangSo(listQuery.data?.trang ?? trang)}</strong>/
                <strong>{dinhDangSo(listQuery.data?.tongTrang ?? 1)}</strong>
              </span>
              <MacSelect
                size="sm"
                ariaLabel="Số dòng mỗi trang"
                value={String(kichThuocTrang)}
                onChange={(val) => {
                  setKichThuocTrang(Number(val));
                  setTrang(1);
                }}
                searchable={false}
                className="shrink-0"
                options={[
                  { value: '25', label: '25 / trang' },
                  { value: '50', label: '50 / trang' },
                  { value: '100', label: '100 / trang' },
                ]}
              />
            </div>
            <div className="flex items-center gap-2">
              <NavIconButton
                huong="lui"
                nhan="Trang trước"
                phimTat="["
                variant="subtle"
                size="sm"
                disabled={trang <= 1}
                onClick={() => setTrang((p) => Math.max(1, p - 1))}
              />
              <NavIconButton
                huong="tien"
                nhan="Trang sau"
                phimTat="]"
                variant="subtle"
                size="sm"
                disabled={trang >= (listQuery.data?.tongTrang ?? 1)}
                onClick={() => setTrang((p) => p + 1)}
              />
            </div>
          </DataTableFooter>
        </DataTableCard>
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
                    className="mt-1 truncate text-xs text-[var(--text-secondary)]"
                  >
                    {boGhiChuNgoac(item.tenKhoaPhong)}
                    {(() => {
                      const kp = khoaPhongById.get(item.khoaPhongId);
                      return kp ? ` · ${dinhDangNhanTangNgan(layThuTuTangDonVi(kp))}` : '';
                    })()}
                  </p>
                </div>
                <div className="relative z-10 mt-3 space-y-0.5 pt-1 pr-8 text-xs tabular-nums text-[var(--text-muted)]">
                  <p title={item.cpu ?? undefined} className="truncate">
                    CPU: {item.cpu ?? '—'}
                  </p>
                  <p title={item.ipChinh ?? undefined} className="truncate">
                    RAM: {item.ramGb ? `${dinhDangSo(item.ramGb)} GB` : '—'} · IP:{' '}
                    {item.ipChinh ? (
                      <>
                        <span className="font-mono">{item.ipChinh}</span> · Cố định
                      </>
                    ) : (
                      'Tự động'
                    )}
                  </p>
                </div>
                <span
                  aria-hidden="true"
                  className="khong-in apple-card-chevron pointer-events-none absolute bottom-4 right-4 z-20 inline-flex h-7 w-7 items-center justify-center rounded-full bg-black/[0.05] text-[var(--text-primary)] dark:bg-white/[0.1]"
                >
                  <ChevronRight className="h-3.5 w-3.5" strokeWidth={2.2} />
                </span>
              </Link>
            );
          })}
        </div>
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
        khoaPhongList={khoaPhongQuery.data ?? []}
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
                  className="min-w-[108px] font-semibold shadow-[var(--shadow-glass)]"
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
            <DialogTitle>Cập nhật hàng loạt ({selectedItems.length} máy tính)</DialogTitle>
            <DialogDescription className="sr-only">
              Thay đổi được ghi nhận vào nhật ký trạng thái và nhật ký kiểm toán.
            </DialogDescription>
          </DialogHeader>
          <div className="mac-scroll-clean min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-3.5 pb-[72px] pt-[48px] [scroll-padding-bottom:80px] [scroll-padding-top:56px] sm:px-4">
            <FormSection>
              <FormField nhan="Trạng thái mới (tùy chọn)">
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
              <FormField nhan="Chuyển khoa phòng (tùy chọn)">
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
                className="min-w-[104px] font-semibold shadow-[var(--shadow-glass)]"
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
        tieuDe={`Cập nhật hàng loạt ${selectedItems.length} máy tính?`}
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
          return `${muc.join(' · ')}. Thay đổi sẽ áp dụng đồng loạt và ghi nhật ký kiểm toán.`;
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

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
import { Suspense, useCallback, useEffect, useMemo, useRef, useState, type MouseEvent } from 'react';
import { toast } from 'sonner';
import { InTemQrDialog } from '@/components/may-tinh/in-tem-qr-dialog';
import { MayTinhChiTietDialog } from '@/components/may-tinh/may-tinh-chi-tiet-dialog';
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
  MacTabStage,
} from '@/components/ui/segmented-control';
import { StatusBadge } from '@/components/ui/status-badge';
import { TableActionIconButton } from '@/components/ui/table-action-button';
import {
  TableClearFilterButton,
  TableFilterButton,
  TableFilterField,
  TableToolbar,
  type TableFilterChip,
} from '@/components/ui/table-toolbar';
import { useNguoiDungHienTai } from '@/hooks/use-nguoi-dung-hien-tai';
import { ApiClientError, goiApi, taiXuongFile } from '@/lib/api-client';
import { TUY_CHON_LOC_TRANG_THAI_TAI_SAN } from '@/lib/bo-loc-tai-san';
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
  dinhDangTenTangDayDu,
  giaiMaLocKhoaVaTang,
  laGiaTriNhomKhoa,
  layThuTuTangThucTeMay,
  taoTuyChonLocKhoa,
  taoTuyChonLocTang,
} from '@/lib/nhom-khoa-nhieu-tang';
import { TEN_TRANG } from '@/lib/thuat-ngu';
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
  tenMay: 'Tên máy tính',
  cpu: 'CPU',
  ramGb: 'RAM',
  tomTatOCung: 'Ổ cứng',
  heDieuHanh: 'Hệ điều hành',
  ipChinh: 'IP',
  tenKhoaPhong: 'Khoa phòng',
  nguoiSuDung: 'Người sử dụng',
  trangThai: 'Trạng thái',
  ngayCapNhat: 'Cập nhật lần cuối',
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

const TUY_CHON_HE_DIEU_HANH = [
  { value: '', label: 'Tất cả', triggerLabel: 'Hệ điều hành' },
  { value: 'Windows 11 Home', label: 'Windows 11 Home' },
  { value: 'Windows 11 Pro', label: 'Windows 11 Pro' },
  { value: 'Windows 10 Pro', label: 'Windows 10 Pro' },
  { value: 'Linux', label: 'Linux' },
  { value: 'Linux Mint', label: 'Linux Mint' },
];

const THU_TU_CHE_DO_MAY_TINH = ['bang', 'luoi'] as const;
const EMPTY_MAY_TINH: MayTinhListItem[] = [];
const EMPTY_KHOA_PHONG: KhoaPhongNode[] = [];
const DENSITY_PADDING: Record<MatDoBang, string> = {
  chat: 'py-2 px-2.5',
  vua: 'py-3 px-3',
  thoang: 'py-4 px-3.5',
};

function layThongTinTangMay(
  item: Pick<MayTinhListItem, 'tenMay' | 'tenPhong' | 'hostname'>,
  kp: KhoaPhongNode | undefined,
): { ngan: string; dayDu: string } | null {
  const thuTu = layThuTuTangThucTeMay(item, kp);
  if (thuTu === null) return null;
  return {
    ngan: dinhDangNhanTangNgan(thuTu),
    dayDu: dinhDangTenTangDayDu(thuTu),
  };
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
  const {
    matDoBang,
    setMatDoBang,
    bangTruotPhai,
    boLocDaLuu,
    napBoLocTuBoNho,
    luuBoLoc,
    xoaBoLoc,
  } = useGiaoDienStore();

  const [cheDoXem, setCheDoXem] = useState<'bang' | 'luoi'>(
    searchParams.get('cheDo') === 'luoi' ? 'luoi' : 'bang',
  );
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
      baoCaoThieuQuyen(MA_QUYEN.TAI_SAN_THEM, 'Thêm mới máy tính');
      router.replace('/may-tinh', { scroll: false });
    }
  }, [baoCaoThieuQuyen, coQuyenThemMay, router, yeuCauTaoTuUrl]);
  const [moFormThem, setMoFormThem] = useState(false);
  const [maySuaChiTiet, setMaySuaChiTiet] = useState<MayTinhChiTiet | null>(null);
  const [mayXemChiTietId, setMayXemChiTietId] = useState<string | null>(null);
  const [moInQr, setMoInQr] = useState(false);

  const xuLyMoChiTietMay = useCallback(
    (e: MouseEvent, id: string) => {
      if (!bangTruotPhai) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      e.preventDefault();
      setMayXemChiTietId(id);
    },
    [bangTruotPhai],
  );
  const [moLuuBoLoc, setMoLuuBoLoc] = useState(false);
  const [tenBoLocMoi, setTenBoLocMoi] = useState('');
  const [moCapNhatHangLoat, setMoCapNhatHangLoat] = useState(false);
  const [moXacNhanHangLoat, setMoXacNhanHangLoat] = useState(false);
  const [bulkTrangThai, setBulkTrangThai] = useState('');
  const [bulkKhoaPhongId, setBulkKhoaPhongId] = useState('');
  const [bulkLyDo, setBulkLyDo] = useState('');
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
    thayTheUrlAnToan(router, taoUrlTuQuery(pathname, p));
  }, [
    canNangCap,
    cheDoXem,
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
  ]);

  const dangXuatRef = useRef(false);

  const exportFilterQuery = useMemo(() => {
    const p = new URLSearchParams();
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
    const qs = p.toString();
    return qs ? `&${qs}` : '';
  }, [
    timKiemDebounce,
    khoaTangResolved.khoaPhongIds,
    trangThai,
    nhomCpu,
    ramMinGb,
    heDieuHanh,
    sapHetBaoHanh,
    canNangCap,
  ]);

  const xuLyXuatMayTinh = useCallback(
    async (dinhDang: 'xlsx' | 'csv') => {
      if (dangXuatRef.current) return;
      dangXuatRef.current = true;
      const toastId = toast.loading(
        dinhDang === 'xlsx' ? 'Đang xuất tệp Excel (.xlsx)...' : 'Đang xuất tệp CSV (.csv)...',
      );
      try {
        const tenFile = await taiXuongFile(
          `/may-tinh/xuat?dinhDang=${dinhDang}${exportFilterQuery}`,
          `danh-sach-may-tinh-qltsbv.${dinhDang}`,
        );
        toast.success(`Đã tải xuống ${tenFile}.`, { id: toastId });
      } catch (err) {
        toast.error(
          err instanceof Error ? err.message : 'Không thể xuất danh sách máy tính.',
          { id: toastId },
        );
      } finally {
        dangXuatRef.current = false;
      }
    },
    [exportFilterQuery],
  );

  const listQuery = useQuery<PaginatedResponse<MayTinhListItem>>({
    queryKey: khoaTangResolved.canLocTangTheoMay
      ? [
          'may-tinh',
          'list',
          'tang-thuc-te',
          khoaTangResolved.tangThuTu,
          exportFilterQuery,
          trang,
          kichThuocTrang,
        ]
      : ['may-tinh', 'list', queryString],
    queryFn: async () => {
      if (!khoaTangResolved.canLocTangTheoMay || khoaTangResolved.tangThuTu === null) {
        return goiApi<PaginatedResponse<MayTinhListItem>>(`/may-tinh?${queryString}`);
      }
      const tangCanLoc = khoaTangResolved.tangThuTu;
      const trangDau = await goiApi<PaginatedResponse<MayTinhListItem>>(
        `/may-tinh?trang=1&kichThuocTrang=100${exportFilterQuery}`,
      );
      let tatCa = trangDau.danhSach;
      if (trangDau.tongTrang > 1) {
        const cacTrangSau = await Promise.all(
          Array.from({ length: trangDau.tongTrang - 1 }, (_, i) =>
            goiApi<PaginatedResponse<MayTinhListItem>>(
              `/may-tinh?trang=${i + 2}&kichThuocTrang=100${exportFilterQuery}`,
            ),
          ),
        );
        tatCa = [
          ...trangDau.danhSach,
          ...cacTrangSau.flatMap((res) => res.danhSach),
        ];
      }
      const daLoc = tatCa.filter(
        (item) =>
          layThuTuTangThucTeMay(item, khoaPhongById.get(item.khoaPhongId)) === tangCanLoc,
      );
      const tongSo = daLoc.length;
      const tongTrang = Math.max(1, Math.ceil(tongSo / kichThuocTrang));
      const trangHopLe = Math.min(trang, tongTrang);
      const batDau = (trangHopLe - 1) * kichThuocTrang;
      return {
        danhSach: daLoc.slice(batDau, batDau + kichThuocTrang),
        tongSo,
        trang: trangHopLe,
        kichThuocTrang,
        tongTrang,
      };
    },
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
      toast.error(
        err instanceof Error
          ? err.message
          : 'Không thể cập nhật hàng loạt máy tính. Vui lòng thử lại.',
      );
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
      toast.error(
        err instanceof Error
          ? err.message
          : 'Không thể tải thông tin máy tính. Vui lòng thử lại.',
      );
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
            onClick={(e) => xuLyMoChiTietMay(e, row.original.id)}
            onMouseEnter={() => prefetchMayTinh(row.original.id)}
            onPointerDown={() => prefetchMayTinh(row.original.id)}
            title={row.original.maTaiSan}
            className="block max-w-[130px] truncate font-mono text-[length:var(--text-caption)] font-medium text-[var(--text-primary)] hover:underline"
          >
            {row.original.maTaiSan}
          </Link>
        ),
      },
      {
        accessorKey: 'tenMay',
        header: 'Tên máy tính',
        size: 176,
        cell: ({ row }) => {
          const tenMayHienThi = boGhiChuNgoac(row.original.tenMay);
          return (
            <div className="max-w-[190px]">
              <Link
                href={`/may-tinh/${row.original.id}`}
                onClick={(e) => xuLyMoChiTietMay(e, row.original.id)}
                onMouseEnter={() => prefetchMayTinh(row.original.id)}
                onPointerDown={() => prefetchMayTinh(row.original.id)}
                title={tenMayHienThi}
                className="block truncate font-medium text-[var(--text-primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:underline"
              >
                {tenMayHienThi}
              </Link>
              <p
                title={`Tên mạng (Hostname): ${row.original.hostname}`}
                className="truncate font-mono text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-70"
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
        size: 184,
        cell: ({ row }) => (
          <span
            title={row.original.cpu ?? undefined}
            className="block max-w-[196px] truncate text-[length:var(--text-caption)]"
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
          <span className="text-[length:var(--text-caption)] tabular-nums">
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
            className="block max-w-[138px] truncate text-[length:var(--text-caption)] tabular-nums"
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
            className="block max-w-[148px] truncate text-[length:var(--text-caption)] text-[var(--text-primary)]"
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
              className="block max-w-[140px] truncate font-mono text-[length:var(--text-caption)] tabular-nums text-[var(--text-primary)]"
            >
              {row.original.ipChinh}
            </span>
          ) : (
            <span className="khong-ngat-dong-khi-in text-[length:var(--text-caption)] text-[var(--text-primary)]">
              Tự động (DHCP)
            </span>
          ),
      },
      {
        accessorKey: 'tenKhoaPhong',
        header: 'Khoa phòng',
        size: 180,
        cell: ({ row }) => {
          const kp = khoaPhongById.get(row.original.khoaPhongId);
          const thongTinTang = layThongTinTangMay(row.original, kp);
          const tenKhoaHienThi = boGhiChuNgoac(row.original.tenKhoaPhong);
          return (
            <div className="flex min-w-0 max-w-[186px] items-center gap-1.5">
              <span
                title={tenKhoaHienThi}
                className="min-w-0 truncate text-[length:var(--text-caption)] text-[var(--text-primary)]"
              >
                {tenKhoaHienThi}
              </span>
              {thongTinTang ? (
                <span
                  title={thongTinTang.dayDu}
                  className="shrink-0 whitespace-nowrap font-mono text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-80 tabular-nums"
                >
                  · {thongTinTang.ngan}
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
              className="block max-w-[155px] truncate text-[length:var(--text-caption)] text-[var(--text-primary)]"
            >
              {nguoiSuDungHienThi ?? '—'}
            </span>
          );
        },
      },
      {
        accessorKey: 'trangThai',
        header: 'Trạng thái',
        size: 120,
        cell: ({ row }) => <StatusBadge trangThai={row.original.trangThai} />,
      },
      {
        accessorKey: 'ngayCapNhat',
        header: 'Cập nhật lần cuối',
        size: 145,
        cell: ({ row }) => (
          <span className="text-[length:var(--text-caption)] tabular-nums text-[var(--text-primary)]">
            {dinhDangNgayGio(row.original.ngayCapNhat)}
          </span>
        ),
      },
      {
        id: 'thaoTac',
        header: 'Thao tác',
        size: 92,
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
                onClick={(e) => xuLyMoChiTietMay(e, row.original.id)}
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
                  nhan={`Chỉnh sửa ${tenMayHienThi} (Chưa được cấp quyền)`}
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
    [khoaPhongById, coQuyenSuaMay, coThaoTacHangLoat, laCheDoHienKhoa, xuLyMoChiTietMay],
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
      <MacTabStage<'bang' | 'luoi'>
        activeKey={cheDoXem}
        order={THU_TU_CHE_DO_MAY_TINH}
        className={cn(cheDoXem === 'bang' && 'flex min-h-0 flex-1 flex-col')}
        panelClassName={(k) => (k === 'bang' ? 'flex min-h-0 flex-1 flex-col' : undefined)}
        renderPanel={(panelCheDo) => (
          <>
          {panelCheDo === 'bang' ? (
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
                                  'whitespace-nowrap text-[length:var(--text-label)]',
                                  DENSITY_PADDING[matDoBang],
                                  ghimPhai &&
                                    'mac-table-sticky-cell md:sticky md:right-0 md:z-[1] text-right',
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
                  const thongTinTang = layThongTinTangMay(item, kp);
                  const daChon = Boolean(rowSelection[item.id]);
                  const thongSoTomTat = [
                    item.cpu,
                    item.ramGb ? `${dinhDangSo(item.ramGb)} GB` : null,
                    item.ipChinh ?? 'IP tự động (DHCP)',
                  ]
                    .filter(Boolean)
                    .join(' · ');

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
                            onClick={(e) => xuLyMoChiTietMay(e, item.id)}
                            onPointerDown={() => prefetchMayTinh(item.id)}
                            title={item.maTaiSan}
                            className="min-w-0 truncate font-mono text-[length:var(--text-caption)] font-medium text-[var(--text-primary)]"
                          >
                            {item.maTaiSan}
                          </Link>
                        </div>
                        <StatusBadge trangThai={item.trangThai} />
                      </div>

                      <Link
                        href={`/may-tinh/${item.id}`}
                        onClick={(e) => xuLyMoChiTietMay(e, item.id)}
                        onPointerDown={() => prefetchMayTinh(item.id)}
                        className="block min-w-0 space-y-0.5"
                      >
                        <p
                          title={tenMayHienThi}
                          className="text-sm font-medium leading-snug text-[var(--text-primary)] [overflow-wrap:anywhere]"
                        >
                          {tenMayHienThi}
                        </p>
                        <p
                          title={
                            thongTinTang
                              ? `${tenKhoaHienThi} · ${thongTinTang.dayDu}`
                              : tenKhoaHienThi
                          }
                          className="truncate text-[length:var(--text-caption)] text-[var(--text-primary)]"
                        >
                          {tenKhoaHienThi}
                          {thongTinTang ? ` · ${thongTinTang.ngan}` : ''}
                        </p>
                      </Link>

                      <div className="flex items-center justify-between gap-2 pt-0.5">
                        <p
                          title={thongSoTomTat}
                          className="min-w-0 flex-1 truncate text-[length:var(--text-caption)] tabular-nums text-[var(--text-primary)] opacity-80"
                        >
                          {thongSoTomTat}
                        </p>
                        <div className="flex shrink-0 items-center gap-1">
                          <TableActionIconButton
                            href={`/may-tinh/${item.id}`}
                            onClick={(e) => xuLyMoChiTietMay(e, item.id)}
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
                    onClick={(e) => xuLyMoChiTietMay(e, item.id)}
                    onMouseEnter={() => prefetchMayTinh(item.id)}
                    onPointerDown={() => prefetchMayTinh(item.id)}
                    className="apple-store-card group relative flex min-w-0 flex-col justify-between p-5"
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
                          className="min-w-0 truncate font-mono text-[length:var(--text-caption)] font-medium text-[var(--text-primary)]"
                        >
                          {item.maTaiSan}
                        </span>
                        <StatusBadge trangThai={item.trangThai} />
                      </div>
                      <p
                        title={boGhiChuNgoac(item.tenMay)}
                        className="mt-2.5 truncate text-sm font-medium text-[var(--text-primary)]"
                      >
                        {boGhiChuNgoac(item.tenMay)}
                      </p>
                      {(() => {
                        const kp = khoaPhongById.get(item.khoaPhongId);
                        const thongTinTang = layThongTinTangMay(item, kp);
                        const tenKhoa = boGhiChuNgoac(item.tenKhoaPhong);
                        return (
                          <p
                            title={
                              thongTinTang ? `${tenKhoa} · ${thongTinTang.dayDu}` : tenKhoa
                            }
                            className="mt-1 truncate text-[length:var(--text-caption)] text-[var(--text-primary)]"
                          >
                            {tenKhoa}
                            {thongTinTang ? ` · ${thongTinTang.ngan}` : ''}
                          </p>
                        );
                      })()}
                    </div>
                    <div className="relative z-10 mt-3 space-y-0.5 pt-1 pr-8 text-[length:var(--text-caption)] tabular-nums text-[var(--text-primary)]">
                      <p title={item.cpu ?? undefined} className="truncate">
                        CPU: {item.cpu ?? '—'}
                      </p>
                      <p
                        title={`RAM: ${item.ramGb ? `${dinhDangSo(item.ramGb)} GB` : '—'} · IP: ${item.ipChinh ?? 'Tự động (DHCP)'}`}
                        className="truncate"
                      >
                        RAM: {item.ramGb ? `${dinhDangSo(item.ramGb)} GB` : '—'} · IP:{' '}
                        {item.ipChinh ? (
                          <span className="font-mono">{item.ipChinh}</span>
                        ) : (
                          'Tự động (DHCP)'
                        )}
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
          {panelCheDo === 'luoi' && tongTrangHienTai > 1 ? (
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
              flush
              className="mt-4"
            />
          ) : null}
          </>
        )}
      />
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
      xuLyMoChiTietMay,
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
    trangThai,
    nhomCpu.trim(),
    ramMinGb,
    sapHetBaoHanh,
    canNangCap,
  ].filter(Boolean).length;

  const soBoLocCoBan = [khoaPhongId, tangLoc, heDieuHanh.trim()].filter(Boolean).length;
  const soBoLocDangBat = soBoLocCoBan + soBoLocNangCao;

  const dangCoBoLoc = Boolean(
    oTimKiem.trim() || timKiemDebounce.trim() || soBoLocDangBat > 0,
  );

  function datLaiBoLocNangCao() {
    setTrangThai('');
    setNhomCpu('');
    setRamMinGb('');
    setSapHetBaoHanh(false);
    setCanNangCap(false);
    setTrang(1);
  }

  function datLaiBoLoc() {
    setKhoaPhongId('');
    setTangLoc('');
    setHeDieuHanh('');
    datLaiBoLocNangCao();
  }

  function datLaiTatCaBoLoc() {
    setOTimKiem('');
    setTimKiemDebounce('');
    datLaiBoLoc();
  }

  const chipBoLoc: TableFilterChip[] = [];
  if (khoaPhongId) {
    const nhanKhoa =
      tuyChonKhoa.find((o) => o.value === khoaPhongId)?.label ??
      khoaTangResolved.tenKhoaHienThi ??
      khoaPhongId;
    chipBoLoc.push({
      id: 'khoa',
      nhan: 'Khoa phòng',
      giaTri: nhanKhoa,
      mobileOnly: true,
      onRemove: () => {
        setKhoaPhongId('');
        setTrang(1);
      },
    });
  }
  if (tangLoc) {
    const nhanTang = tuyChonTang.find((o) => o.value === tangLoc)?.label ?? tangLoc;
    chipBoLoc.push({
      id: 'tang',
      nhan: 'Tầng',
      giaTri: nhanTang,
      mobileOnly: true,
      onRemove: () => {
        setTangLoc('');
        setTrang(1);
      },
    });
  }
  if (heDieuHanh.trim()) {
    chipBoLoc.push({
      id: 'hdh',
      nhan: 'Hệ điều hành',
      giaTri: heDieuHanh.trim(),
      mobileOnly: true,
      onRemove: () => {
        setHeDieuHanh('');
        setTrang(1);
      },
    });
  }
  if (trangThai) {
    chipBoLoc.push({
      id: 'trang-thai',
      nhan: 'Trạng thái',
      giaTri: NHAN_TRANG_THAI_TAI_SAN[trangThai as TrangThaiTaiSan] ?? trangThai,
      onRemove: () => {
        setTrangThai('');
        setTrang(1);
      },
    });
  }
  if (nhomCpu.trim()) {
    chipBoLoc.push({
      id: 'cpu',
      nhan: 'CPU',
      giaTri: nhomCpu.trim(),
      onRemove: () => {
        setNhomCpu('');
        setTrang(1);
      },
    });
  }
  if (ramMinGb) {
    chipBoLoc.push({
      id: 'ram',
      nhan: 'RAM',
      giaTri: `≥ ${ramMinGb} GB`,
      onRemove: () => {
        setRamMinGb('');
        setTrang(1);
      },
    });
  }
  if (sapHetBaoHanh) {
    chipBoLoc.push({
      id: 'bao-hanh',
      giaTri: 'Sắp hết bảo hành',
      onRemove: () => {
        setSapHetBaoHanh(false);
        setTrang(1);
      },
    });
  }
  if (canNangCap) {
    chipBoLoc.push({
      id: 'nang-cap',
      giaTri: 'Cần nâng cấp',
      onRemove: () => {
        setCanNangCap(false);
        setTrang(1);
      },
    });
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
    });
    setMoLuuBoLoc(false);
    setTenBoLocMoi('');
    toast.success('Đã lưu bộ lọc.');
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
    heDieuHanh.trim() ? `Hệ điều hành: ${heDieuHanh.trim()}` : null,
    trangThai
      ? `Trạng thái: ${NHAN_TRANG_THAI_TAI_SAN[trangThai as TrangThaiTaiSan] ?? trangThai}`
      : null,
    timKiemDebounce.trim() ? `Từ khóa: "${timKiemDebounce.trim()}"` : null,
    nhomCpu.trim() ? `CPU: ${nhomCpu.trim()}` : null,
    ramMinGb ? `RAM ≥ ${ramMinGb} GB` : null,
    sapHetBaoHanh ? 'Sắp hết bảo hành (≤ 60 ngày)' : null,
    canNangCap ? 'Cần nâng cấp' : null,
  ].filter(Boolean);

  return (
    <div
      className={cn(
        cheDoXem === 'bang'
          ? 'vung-in-ngang flex flex-col gap-4 lg:h-[calc(100dvh-84px)] lg:min-h-[480px]'
          : 'space-y-4',
      )}
    >
      {/* Tiêu đề trang in chuẩn báo cáo, chỉ hiển thị khi in */}
      <div className="chi-hien-khi-in tieu-de-in">
        <div className="flex items-baseline justify-between gap-4">
          <h1 className="text-base font-semibold uppercase tracking-tight text-[var(--text-primary)]">
            Danh sách máy tính — Bệnh viện Đại học Nam Cần Thơ
          </h1>
          <span className="text-[length:var(--text-caption)] font-medium tabular-nums text-[var(--text-primary)]">
            Trang {dinhDangSo(listQuery.data?.trang ?? trang)}/{dinhDangSo(listQuery.data?.tongTrang ?? 1)} · Hiển thị{' '}
            {dinhDangSo(danhSach.length)}/{dinhDangSo(listQuery.data?.tongSo ?? 0)} máy tính
          </span>
        </div>
        {boLocTomTatIn.length > 0 ? (
          <p className="mt-1 text-[length:var(--text-caption)] text-[var(--text-primary)]">
            Bộ lọc: {boLocTomTatIn.join(' · ')}
          </p>
        ) : null}
      </div>

      {/* Header tieu de & hanh dong nghiep vu — 1 hàng gọn trên mobile, đầy đủ trên desktop */}
      <PageHeader
        title={TEN_TRANG.MAY_TINH}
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
                  className="w-11 px-0 sm:w-auto sm:px-3.5"
                >
                  <MoreHorizontal className="h-4 w-4 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">Thao tác</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {coQuyenNhapExcel ? (
                  <DropdownMenuItem onSelect={() => router.push('/may-tinh/nhap-excel')}>
                    <Upload className="h-4 w-4 shrink-0 text-[var(--text-primary)]" aria-hidden="true" />
                    Nhập dữ liệu
                  </DropdownMenuItem>
                ) : laCheDoHienKhoa ? (
                  <DropdownMenuItem
                    onSelect={() =>
                      baoCaoThieuQuyen(
                        MA_QUYEN.TAI_SAN_NHAP_DU_LIEU,
                        'Nhập dữ liệu máy tính từ Excel / CSV',
                        '/may-tinh/nhap-excel',
                      )
                    }
                    className="text-[var(--text-primary)]"
                  >
                    <Lock className="h-4 w-4 shrink-0 text-[var(--text-primary)]" aria-hidden="true" />
                    Nhập dữ liệu (chưa có quyền)
                  </DropdownMenuItem>
                ) : null}
                {coQuyenXuatDuLieu ? (
                  <>
                    <DropdownMenuItem
                      onSelect={() => {
                        void xuLyXuatMayTinh('xlsx');
                      }}
                    >
                      <FileSpreadsheet className="h-4 w-4 shrink-0 text-[var(--text-primary)]" aria-hidden="true" />
                      Xuất Excel
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onSelect={() => {
                        void xuLyXuatMayTinh('csv');
                      }}
                    >
                      <Download className="h-4 w-4 shrink-0 text-[var(--text-primary)]" aria-hidden="true" />
                      Xuất CSV
                    </DropdownMenuItem>
                  </>
                ) : laCheDoHienKhoa ? (
                  <DropdownMenuItem
                    onSelect={() =>
                      baoCaoThieuQuyen(
                        MA_QUYEN.TAI_SAN_XUAT_DU_LIEU,
                        'Xuất danh sách máy tính ra Excel / CSV',
                      )
                    }
                    className="text-[var(--text-primary)]"
                  >
                    <Lock className="h-4 w-4 shrink-0 text-[var(--text-primary)]" aria-hidden="true" />
                    Xuất dữ liệu (chưa có quyền)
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
                    In tem QR (chưa có quyền)
                  </DropdownMenuItem>
                ) : null}
              </DropdownMenuContent>
            </DropdownMenu>

            <ChucNangTheoQuyen
              quyen={MA_QUYEN.TAI_SAN_THEM}
              tenChucNang="Thêm máy tính mới"
              nhanKhiKhoa="Thêm máy tính"
              classNameNutKhoa="shrink-0"
            >
              <Button
                type="button"
                variant={selectedItems.length > 0 ? 'outline' : 'primary'}
                size="sm"
                className="shrink-0"
                onClick={() => {
                  setMaySuaChiTiet(null);
                  setMoFormThem(true);
                }}
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="sm:hidden">Thêm</span>
                <span className="hidden sm:inline">Thêm máy tính</span>
              </Button>
            </ChucNangTheoQuyen>
          </>
        }
      />

      {/* Thanh công cụ tìm kiếm, bộ lọc gom gọn & tùy biến hiển thị chuẩn macOS 27 */}
      <TableToolbar
        search={
          <MacSearchInput
            value={oTimKiem}
            onValueChange={setOTimKiem}
            onClear={() => {
              setOTimKiem('');
              setTimKiemDebounce('');
              setTrang(1);
            }}
            className="min-w-0 flex-1 sm:flex-none"
            placeholder="Tìm mã tài sản, tên máy, IP..."
            aria-label="Tìm kiếm nhanh máy tính"
          />
        }
        filter={
          <>
            <div className="hidden sm:contents">
              <MacSelect
                size="sm"
                align="end"
                active={Boolean(khoaPhongId)}
                ariaLabel="Lọc theo khoa phòng"
                value={khoaPhongId}
                onChange={xuLyChonKhoa}
                searchPlaceholder="Tìm khoa phòng..."
                className="sm:w-auto sm:max-w-[195px]"
                options={tuyChonKhoa}
              />
              {khoaTangResolved.cacTangCuaKhoa.length > 1 ? (
                <MacSegmentedControl
                  size="sm"
                  cuonNgang
                  nhanAria={`Các tầng thuộc ${khoaTangResolved.tenKhoaHienThi ?? 'khoa đang chọn'}`}
                  giaTri={tangLoc}
                  onChange={(nextTang) => {
                    setTangLoc(nextTang);
                    setTrang(1);
                  }}
                  danhSach={[
                    { giaTri: '', nhan: 'Tất cả' },
                    ...khoaTangResolved.cacTangCuaKhoa.map((t) => ({
                      giaTri: String(t.thuTu),
                      nhan: t.tenTang,
                    })),
                  ]}
                />
              ) : (
                <MacSelect
                  size="sm"
                  align="end"
                  active={Boolean(tangLoc)}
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
              )}
              <MacSelect
                size="sm"
                align="end"
                active={Boolean(heDieuHanh)}
                ariaLabel="Lọc hệ điều hành"
                value={heDieuHanh}
                onChange={(val) => {
                  setHeDieuHanh(val);
                  setTrang(1);
                }}
                searchable={false}
                className="sm:w-auto"
                options={TUY_CHON_HE_DIEU_HANH}
              />
              {soBoLocDangBat > 0 ? (
                <TableClearFilterButton onClick={datLaiBoLoc} />
              ) : null}
            </div>
            <TableFilterButton
              label="Bộ lọc"
              title="Bộ lọc"
              mobileTitle="Bộ lọc"
              open={moLocNangCao}
              onOpenChange={(open) => {
                if (open) dangMoXacNhanBoLocRef.current = false;
                setMoLocNangCao(open);
              }}
              activeCount={soBoLocNangCao}
              mobileActiveCount={soBoLocDangBat}
              onReset={datLaiBoLocNangCao}
              onMobileReset={datLaiBoLoc}
              contentClassName="w-[min(440px,calc(100vw-24px))]"
              onCloseAutoFocus={(e) => {
                if (dangMoXacNhanBoLocRef.current) {
                  e.preventDefault();
                  dangMoXacNhanBoLocRef.current = false;
                }
              }}
            >
              <div className="space-y-4">
                {/* Nhóm 1 (chỉ mobile): Khoa, Tầng & Hệ điều hành — trên desktop đã xổ trực tiếp ra thanh công cụ */}
                <div className="space-y-2.5 sm:hidden">
                  <TableFilterField label="Khoa phòng">
                    <MacSelect
                      size="md"
                      ariaLabel="Lọc theo khoa phòng"
                      value={khoaPhongId}
                      onChange={xuLyChonKhoa}
                      searchPlaceholder="Tìm khoa phòng..."
                      className="w-full"
                      options={tuyChonKhoa}
                    />
                  </TableFilterField>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <TableFilterField label="Tầng">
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
                        options={
                          khoaTangResolved.cacTangCuaKhoa.length > 1
                            ? [
                                { value: '', label: 'Tất cả', triggerLabel: 'Tầng' },
                                ...khoaTangResolved.cacTangCuaKhoa.map((t) => ({
                                  value: String(t.thuTu),
                                  label: t.tenTang,
                                })),
                              ]
                            : tuyChonTang
                        }
                      />
                    </TableFilterField>
                    <TableFilterField label="Hệ điều hành">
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
                        options={TUY_CHON_HE_DIEU_HANH}
                      />
                    </TableFilterField>
                  </div>
                </div>

                {/* Nhóm 2: Trạng thái & cấu hình nâng cao */}
                <div className="space-y-2.5">
                  <TableFilterField label="Trạng thái">
                    <MacSelect
                      size="md"
                      ariaLabel="Lọc trạng thái máy tính"
                      value={trangThai}
                      onChange={(val) => {
                        setTrangThai(val);
                        setTrang(1);
                      }}
                      searchable={false}
                      className="w-full"
                      options={TUY_CHON_LOC_TRANG_THAI_TAI_SAN}
                    />
                  </TableFilterField>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <TableFilterField label="CPU" htmlFor="loc-may-cpu">
                      <Input
                        id="loc-may-cpu"
                        placeholder="Ví dụ: i5, Ryzen 5"
                        value={nhomCpu}
                        onChange={(e) => {
                          setNhomCpu(e.target.value);
                          setTrang(1);
                        }}
                      />
                    </TableFilterField>
                    <TableFilterField label="RAM tối thiểu (GB)" htmlFor="loc-may-ram">
                      <Input
                        id="loc-may-ram"
                        kieuNhap="so-nguyen-duong"
                        maxLength={4}
                        placeholder="Ví dụ: 8, 16"
                        value={ramMinGb}
                        onChange={(e) => {
                          setRamMinGb(e.target.value);
                          setTrang(1);
                        }}
                      />
                    </TableFilterField>
                  </div>
                  <div className="-mx-2 grid grid-cols-1 gap-1 sm:grid-cols-2">
                    <label
                      title="Còn từ 60 ngày bảo hành trở xuống"
                      className="flex min-h-[var(--control-h-touch)] md:min-h-[var(--control-h-item)] items-center gap-2.5 rounded-[var(--radius-6)] px-2 py-1.5 text-[length:var(--text-label)] text-[var(--text-primary)] transition-colors [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)] cursor-pointer"
                    >
                      <Checkbox
                        checked={sapHetBaoHanh}
                        onCheckedChange={(v) => {
                          setSapHetBaoHanh(Boolean(v));
                          setTrang(1);
                        }}
                      />
                      <span>Sắp hết bảo hành</span>
                    </label>
                    <label className="flex min-h-[var(--control-h-touch)] md:min-h-[var(--control-h-item)] items-center gap-2.5 rounded-[var(--radius-6)] px-2 py-1.5 text-[length:var(--text-label)] text-[var(--text-primary)] transition-colors [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)] cursor-pointer">
                      <Checkbox
                        checked={canNangCap}
                        onCheckedChange={(v) => {
                          setCanNangCap(Boolean(v));
                          setTrang(1);
                        }}
                      />
                      <span>Cần nâng cấp</span>
                    </label>
                  </div>
                </div>

                {/* Nhóm 3: Bộ lọc đã lưu của người dùng */}
                <div className="space-y-2 pt-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[length:var(--text-caption)] font-medium text-[var(--text-primary)]">
                      <Bookmark className="h-[var(--icon-sm)] w-[var(--icon-sm)] text-[var(--text-primary)]" aria-hidden="true" />
                      Bộ lọc đã lưu
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        dangMoXacNhanBoLocRef.current = true;
                        setMoLocNangCao(false);
                        moHopThoaiLuuBoLoc();
                      }}
                      className="inline-flex items-center gap-1 rounded-[var(--radius-checkbox)] text-[length:var(--text-caption)] font-medium text-[var(--primary)] transition-opacity [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-80 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
                    >
                      <Plus className="h-[var(--icon-sm)] w-[var(--icon-sm)]" aria-hidden="true" />
                      Lưu bộ lọc
                    </button>
                  </div>
                  {boLocDaLuu.length === 0 ? (
                    <p className="text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-75">
                      Chưa có bộ lọc đã lưu.
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-1.5">
                      {boLocDaLuu.map((b) => (
                        <span
                          key={b.id}
                          className="inline-flex h-[var(--control-h-action-sm)] max-w-full items-center rounded-[var(--radius-pill)] bg-[var(--bg-subtle)] pl-3 pr-1 text-[length:var(--text-caption)] font-medium text-[var(--text-primary)] transition-colors [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle-hover)]"
                        >
                          <button
                            type="button"
                            onClick={() => {
                              apDungPreset(b.id);
                              setMoLocNangCao(false);
                            }}
                            title={b.ten}
                            className="min-w-0 max-w-[180px] truncate pr-1.5 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--primary)]"
                          >
                            {b.ten}
                          </button>
                          <button
                            type="button"
                            aria-label={`Xóa bộ lọc ${b.ten}`}
                            onClick={() => {
                              dangMoXacNhanBoLocRef.current = true;
                              setMoLocNangCao(false);
                              setBoLocCanXoa({ id: b.id, ten: b.ten });
                            }}
                            className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[var(--error)] transition-colors [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--error-soft)] cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--primary)]"
                          >
                            <X className="h-3 w-3" aria-hidden="true" />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </TableFilterButton>
          </>
        }
        actions={
          <Popover open={moTuyBienHienThi} onOpenChange={setMoTuyBienHienThi}>
            <PopoverTrigger asChild>
              <Button
                type="button"
                variant="control"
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
                <p className="text-[length:var(--text-caption)] font-medium text-[var(--text-primary)]">Chế độ xem</p>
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
                <p className="text-[length:var(--text-caption)] font-medium text-[var(--text-primary)]">Mật độ dòng</p>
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
                    <p className="text-[length:var(--text-caption)] font-medium text-[var(--text-primary)]">Cột hiển thị</p>
                    {laCauHinhCotKhacMacDinh(columnVisibility) ? (
                      <button
                        type="button"
                        onClick={() => setColumnVisibility({ ...COT_AN_MAC_DINH_MAY_TINH })}
                        className="text-[length:var(--text-caption)] font-medium text-[var(--error)] transition-opacity [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-80 cursor-pointer"
                      >
                        Đặt lại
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
                          className="flex items-center gap-2 rounded-[var(--radius-6)] px-2 py-1.5 text-[length:var(--text-caption)] text-[var(--text-primary)] transition-colors [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)] cursor-pointer"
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
        }
        chips={chipBoLoc}
        onResetFilters={datLaiBoLoc}
      />

      {/* Thanh thao tac hang loat */}
      {selectedItems.length > 0 ? (
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 rounded-[var(--radius-8)] bg-[var(--primary-soft)] px-4 py-2.5 khong-in">
          <p className="min-w-0 text-[length:var(--text-caption)] font-medium text-[var(--primary)] tabular-nums [overflow-wrap:anywhere]">
            Đã chọn {dinhDangSo(selectedItems.length)} máy tính
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <ChucNangTheoQuyen
              quyen={MA_QUYEN.MAY_TINH_CAP_NHAT}
              tenChucNang="Cập nhật hàng loạt máy tính"
              nhanKhiKhoa="Cập nhật"
            >
              <Button type="button" size="sm" onClick={() => setMoCapNhatHangLoat(true)}>
                Cập nhật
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
            <DataTableCard reveal={false} className="flex min-h-0 flex-1 flex-col">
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
          tieuDe="Chưa tải được danh sách máy tính"
          thongDiep={
            listQuery.error instanceof ApiClientError
              ? listQuery.error.message
              : 'Hệ thống tạm thời chưa phản hồi.\nNhấn "Thử lại" để tải lại danh sách.'
          }
          onThuLai={() => void listQuery.refetch()}
        />
      ) : danhSach.length === 0 ? (
        <EmptyState
          bieuTuong={Monitor}
          tieuDe={dangCoBoLoc ? 'Không tìm thấy máy tính phù hợp' : 'Chưa có máy tính'}
          moTa={
            dangCoBoLoc
              ? 'Thử đổi từ khóa hoặc nhấn "Đặt lại" để xem toàn bộ danh sách.'
              : 'Thêm máy tính hoặc nhập danh sách từ tệp Excel / CSV.'
          }
          hanhDong={
            dangCoBoLoc ? (
              <TableClearFilterButton onClick={datLaiTatCaBoLoc} />
            ) : undefined
          }
        />
      ) : (
        noiDungDanhSachJsx
      )}

      {/* Bảng xem chi tiết máy tính trượt từ phải (khi bật chế độ thử nghiệm Khung trượt phải) */}
      <MayTinhChiTietDialog
        mayTinhId={mayXemChiTietId}
        open={Boolean(mayXemChiTietId)}
        onOpenChange={(open) => {
          if (!open) setMayXemChiTietId(null);
        }}
        khoaPhongList={khoaPhongQuery.data ?? EMPTY_KHOA_PHONG}
        onSua={(may) => {
          setMaySuaChiTiet(may);
          setMoFormThem(true);
        }}
      />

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
        <DialogContent khongTruotPhai className="relative flex max-w-[380px] flex-col overflow-hidden p-0">
          <DialogScrollEdge viTri="top" />
          <DialogHeader className="pointer-events-none absolute inset-x-0 top-0 z-20 mb-0 px-4 pb-2 pt-3.5 pr-12 sm:px-4 sm:pt-3.5 sm:pr-12">
            <DialogTitle>Lưu bộ lọc</DialogTitle>
            <DialogDescription className="sr-only">
              Lưu lại để áp dụng nhanh cho các lần lọc sau.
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
                    placeholder="Ví dụ: Máy RAM 8 GB khoa Khám bệnh"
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
                  className="min-w-[80px] font-medium"
                >
                  Hủy
                </Button>
                <Button
                  type="submit"
                  disabled={!tenBoLocMoi.trim()}
                  className="min-w-[108px]">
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
        <DialogContent khongTruotPhai className="relative flex max-w-[420px] flex-col overflow-hidden p-0">
          <DialogScrollEdge viTri="top" />
          <DialogHeader className="pointer-events-none absolute inset-x-0 top-0 z-20 mb-0 px-4 pb-2 pt-3.5 pr-12 sm:px-4 sm:pt-3.5 sm:pr-12">
            <DialogTitle>
              Cập nhật hàng loạt ({dinhDangSo(selectedItems.length)} máy tính)
            </DialogTitle>
            <DialogDescription className="sr-only">
              Thay đổi được ghi nhận vào nhật ký trạng thái và nhật ký hoạt động.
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
                    { value: '', label: 'Giữ nguyên' },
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
                  searchPlaceholder="Tìm khoa phòng..."
                  className="w-full"
                  options={[
                    { value: '', label: 'Giữ nguyên' },
                    ...(khoaPhongQuery.data ?? []).map((k) => ({
                      value: k.id,
                      label: boGhiChuNgoac(k.tenKhoaPhong),
                    })),
                  ]}
                />
              </FormField>
              <FormField nhan="Lý do thay đổi" htmlFor="may-tinh-bulk-ly-do" batBuoc>
                <Input
                  id="may-tinh-bulk-ly-do"
                  value={bulkLyDo}
                  onChange={(e) => setBulkLyDo(e.target.value)}
                  placeholder="Ví dụ: Điều chuyển phục vụ khám bệnh"
                />
              </FormField>
            </FormSection>
            <p className="px-1 text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-70">
              Chọn ít nhất một thông tin cần thay đổi và nhập lý do (tối thiểu 2 ký tự).
            </p>
          </div>
          <DialogScrollEdge viTri="bottom" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 px-3.5 pb-3.5 pt-4 sm:px-4">
            <FormActions className="pointer-events-auto gap-2 pt-0">
              <Button
                type="button"
                variant="outline"
                disabled={bulkMutation.isPending}
                onClick={() => setMoCapNhatHangLoat(false)}
                className="min-w-[80px] font-medium"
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
                className="min-w-[104px]"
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
        tieuDe={`Cập nhật ${dinhDangSo(selectedItems.length)} máy tính?`}
        moTa={(() => {
          const muc: string[] = [];
          if (bulkTrangThai) {
            const nhan = NHAN_TRANG_THAI_TAI_SAN[bulkTrangThai as TrangThaiTaiSan] ?? bulkTrangThai;
            muc.push(`Đổi trạng thái → "${nhan}".`);
          }
          if (bulkKhoaPhongId) {
            const khoa = khoaPhongQuery.data?.find((k) => k.id === bulkKhoaPhongId)?.tenKhoaPhong;
            if (khoa) muc.push(`Chuyển sang "${boGhiChuNgoac(khoa)}".`);
          }
          if (bulkLyDo.trim()) {
            muc.push(`Lý do: ${bulkLyDo.trim()}.`);
          }
          return muc.join('\n');
        })()}
        nhanXacNhan="Cập nhật"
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
        tieuDe={`Xóa bộ lọc "${boLocCanXoa?.ten ?? ''}"?`}
        moTa="Bộ lọc sẽ bị xóa khỏi danh sách đã lưu."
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

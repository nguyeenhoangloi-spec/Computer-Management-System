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
  getCoreRowModel,
  useReactTable,
  type ColumnDef,
  type ColumnPinningState,
  type RowSelectionState,
  type VisibilityState,
} from '@tanstack/react-table';
import {
  Bookmark,
  Check,
  CheckCircle2,
  Download,
  Edit,
  Eye,
  FileSpreadsheet,
  Filter,
  Lock,
  MoreHorizontal,
  Plus,
  Printer,
  QrCode,
  Search,
  Trash2,
  Upload,
  X,
} from '@/components/icons/qltsbv-icons';
import { MobileRowChevronSvg } from '@/components/icons/mobile-row-icons';
import {
  MobileFloatingFab,
  MobileTopPillActions,
  MobileTopPillButton,
  useMobileHeaderSearch,
} from '@/components/layout/mobile-header-slot';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useCallback, useEffect, useMemo, useRef, useState, type MouseEvent } from 'react';
import { toast } from 'sonner';
import { InTemQrDialog } from '@/components/may-tinh/in-tem-qr-dialog';
import { MayTinhChiTietDialog } from '@/components/may-tinh/may-tinh-chi-tiet-dialog';
import { MayTinhFormDialog } from '@/components/may-tinh/may-tinh-form-dialog';
import { NhapExcelMayTinhDialog } from '@/components/may-tinh/nhap-excel-may-tinh-dialog';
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
import { DataTablePagination } from '@/components/ui/data-table';
import {
  createNocoIndexColumn,
  NOCO_INDEX_COLUMN_ID,
  NocoDataGrid,
  useNocoGridLayout,
  type NocoColumnMeta,
} from '@/components/ui/noco-data-grid';
import { EmptyState, ErrorState } from '@/components/ui/empty-error-state';
import {
  MayTinhListSkeleton,
  MayTinhPageSuspenseSkeleton,
} from './may-tinh-skeleton';
import { FormActions, FormField, FormSection } from '@/components/ui/form-section';
import { Input } from '@/components/ui/input';
import { ComputerStatusIcon, StatusBadge } from '@/components/ui/status-badge';
import { TableActionIconButton } from '@/components/ui/table-action-button';
import {
  TableClearFilterButton,
  TableFilterButton,
  TableFilterField,
  TableFilterGroup,
  TableToolbar,
  type TableFilterChip,
} from '@/components/ui/table-toolbar';
import { useHienSauTaiLanh } from '@/hooks/use-hien-sau-tai-lanh';
import { useIsMobile } from '@/hooks/use-mobile-viewport';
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
import { useNhanTimKiemOmni } from '@/hooks/use-tim-kiem-omni';
import { useGiaoDienStore } from '@/stores/giao-dien.store';

const TRANG_THAI_NGHIEM_TRONG = new Set<string>([
  TRANG_THAI_TAI_SAN.HU_HONG,
  TRANG_THAI_TAI_SAN.CHO_THANH_LY,
  TRANG_THAI_TAI_SAN.DA_THANH_LY,
  TRANG_THAI_TAI_SAN.DA_THU_HOI,
]);

const COT_AN_MAC_DINH_MAY_TINH: VisibilityState = {
  heDieuHanh: false,
  nguoiSuDung: false,
  ngayCapNhat: false,
};

const TUY_CHON_HE_DIEU_HANH = [
  { value: '', label: 'Tất cả', triggerLabel: 'Hệ điều hành' },
  { value: 'Windows 11 Home', label: 'Windows 11 Home' },
  { value: 'Windows 11 Pro', label: 'Windows 11 Pro' },
  { value: 'Windows 10 Pro', label: 'Windows 10 Pro' },
  { value: 'Linux', label: 'Linux' },
  { value: 'Linux Mint', label: 'Linux Mint' },
];

const EMPTY_MAY_TINH: MayTinhListItem[] = [];
const EMPTY_KHOA_PHONG: KhoaPhongNode[] = [];
const GHIM_COT_MAC_DINH_MAY_TINH: ColumnPinningState = {
  left: [NOCO_INDEX_COLUMN_ID, 'maTaiSan'],
  right: ['thaoTac'],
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
  const isMobile = useIsMobile();
  const baoCaoThieuQuyen = useBaoCaoThieuQuyen();
  const coQuyenThemMay = coQuyen(MA_QUYEN.TAI_SAN_THEM);
  const coQuyenSuaMay = coQuyen(MA_QUYEN.MAY_TINH_CAP_NHAT);
  const coQuyenXoaMay = coQuyen(MA_QUYEN.TAI_SAN_LUU_TRU);
  const coQuyenNhapExcel = coQuyen(MA_QUYEN.TAI_SAN_NHAP_DU_LIEU);
  const coQuyenXuatDuLieu = coQuyen(MA_QUYEN.TAI_SAN_XUAT_DU_LIEU);
  const coQuyenXemKhoa = coQuyen(MA_QUYEN.KHOA_PHONG_XEM);
  const coThaoTacHangLoat = coQuyenSuaMay || coQuyenXuatDuLieu || coQuyenXoaMay;
  const {
    matDoBang,
    bangTruotPhai,
    boLocDaLuu,
    napBoLocTuBoNho,
    luuBoLoc,
    xoaBoLoc,
  } = useGiaoDienStore();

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
  const {
    rowHeight: chieuCaoDongHienTai,
    onRowHeightChange: xuLyDoiChieuCaoDong,
    columnPinning,
    setColumnPinning,
    columnSizing,
    setColumnSizing,
    columnVisibility,
    setColumnVisibility,
    hasLayoutChanges: coThayDoiBoCucCot,
    resetLayout: datLaiBoCucCot,
  } = useNocoGridLayout({
    storageKey: 'may-tinh',
    defaultPinning: GHIM_COT_MAC_DINH_MAY_TINH,
    defaultVisibility: COT_AN_MAC_DINH_MAY_TINH,
  });

  useNhanTimKiemOmni(
    '/may-tinh',
    (q) => {
      setOTimKiem(q);
      setTimKiemDebounce(q);
      setTrang(1);
    },
    { docQueryLucMount: false },
  );

  const yeuCauTaoTuUrl = searchParams.get('taoMoi') === '1';
  const moTuUrl = yeuCauTaoTuUrl && coQuyenThemMay;
  const daBaoChanTaoUrlRef = useRef(false);

  useEffect(() => {
    if (yeuCauTaoTuUrl && !coQuyenThemMay && !daBaoChanTaoUrlRef.current) {
      daBaoChanTaoUrlRef.current = true;
      baoCaoThieuQuyen(MA_QUYEN.TAI_SAN_THEM, 'Thêm máy tính');
      router.replace('/may-tinh', { scroll: false });
    }
  }, [baoCaoThieuQuyen, coQuyenThemMay, router, yeuCauTaoTuUrl]);
  const [moFormThem, setMoFormThem] = useState(false);
  const [maySuaChiTiet, setMaySuaChiTiet] = useState<MayTinhChiTiet | null>(null);
  const [mayXemChiTietId, setMayXemChiTietId] = useState<string | null>(null);
  const [moInQr, setMoInQr] = useState(false);
  const [moNhapExcel, setMoNhapExcel] = useState(false);

  const { openSearch: moTimKiemHeader } = useMobileHeaderSearch({
    value: oTimKiem,
    placeholder: 'Tìm mã tài sản, tên máy, IP...',
    ariaLabel: 'Tìm kiếm nhanh máy tính',
    onValueChange: setOTimKiem,
    onClear: () => {
      setOTimKiem('');
      setTimKiemDebounce('');
      setTrang(1);
    },
  });

  const xuLyMoChiTietMay = useCallback(
    (e: MouseEvent, id: string) => {
      // Trên Mobile/Tablet (< 1024px) luôn đẩy sang trang chi tiết đầy đủ /may-tinh/[id], không mở Dialog đè lên danh sách
      if (typeof window !== 'undefined' && window.innerWidth < 1024) return;
      if (!bangTruotPhai) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      e.preventDefault();
      setMayXemChiTietId(id);
    },
    [bangTruotPhai],
  );
  const [moCapNhatHangLoat, setMoCapNhatHangLoat] = useState(false);
  const [moXacNhanHangLoat, setMoXacNhanHangLoat] = useState(false);
  const [bulkTrangThai, setBulkTrangThai] = useState('');
  const [bulkKhoaPhongId, setBulkKhoaPhongId] = useState('');
  const [bulkLyDo, setBulkLyDo] = useState('');
  const [boLocCanXoa, setBoLocCanXoa] = useState<{ id: string; ten: string } | null>(null);
  const [mayCanXoa, setMayCanXoa] = useState<{ id: string; maTaiSan: string; tenMay: string } | null>(null);
  const [moXacNhanXoaHangLoat, setMoXacNhanXoaHangLoat] = useState(false);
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

  // Đồng bộ bộ lọc & số trang lên URL (replace) để khi vào chi tiết máy rồi bấm Lùi giữ nguyên trạng thái
  useEffect(() => {
    const p = new URLSearchParams();
    if (moTuUrl) p.set('taoMoi', '1');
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

  const xoaMayMutation = useMutation({
    mutationFn: (target: { id: string; maTaiSan: string; tenMay: string }) =>
      goiApi(`/may-tinh/${target.id}?lyDo=${encodeURIComponent('Xóa từ danh sách máy tính')}`, {
        method: 'DELETE',
      }),
    onSuccess: (_, target) => {
      toast.success(`Đã xóa máy tính "${boGhiChuNgoac(target.tenMay)}".`);
      setMayCanXoa(null);
      if (mayXemChiTietId === target.id) {
        setMayXemChiTietId(null);
      }
      setRowSelection((prev) => {
        if (!prev[target.id]) return prev;
        const next = { ...prev };
        delete next[target.id];
        return next;
      });
      void queryClient.invalidateQueries({ queryKey: ['may-tinh'] });
      void queryClient.invalidateQueries({ queryKey: ['khoa-phong'] });
      void queryClient.invalidateQueries({ queryKey: ['tai-san'] });
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : 'Không thể xóa máy tính. Vui lòng thử lại.');
    },
  });

  const xoaHangLoatMutation = useMutation({
    mutationFn: (ids: string[]) =>
      goiApi('/may-tinh/xoa-hang-loat', {
        method: 'POST',
        body: JSON.stringify({
          ids,
          lyDo: 'Xóa hàng loạt từ danh sách máy tính',
        }),
      }),
    onSuccess: (_, ids) => {
      toast.success(`Đã xóa ${dinhDangSo(ids.length)} máy tính.`);
      setMoXacNhanXoaHangLoat(false);
      setRowSelection({});
      if (mayXemChiTietId && ids.includes(mayXemChiTietId)) {
        setMayXemChiTietId(null);
      }
      void queryClient.invalidateQueries({ queryKey: ['may-tinh'] });
      void queryClient.invalidateQueries({ queryKey: ['khoa-phong'] });
      void queryClient.invalidateQueries({ queryKey: ['tai-san'] });
    },
    onError: (err) => {
      setMoXacNhanXoaHangLoat(false);
      toast.error(
        err instanceof Error ? err.message : 'Không thể xóa các máy tính đã chọn. Vui lòng thử lại.',
      );
    },
  });

  const canRevealSauTaiLanh = useHienSauTaiLanh(listQuery.isLoading);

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

  const moSuaMayTinh = useCallback(
    async (id: string) => {
      if (dangTaiSuaRef.current) return;
      dangTaiSuaRef.current = true;
      try {
        const detail = await queryClient.fetchQuery<MayTinhChiTiet>({
          queryKey: ['may-tinh', 'detail', id],
          queryFn: () => goiApi<MayTinhChiTiet>(`/may-tinh/${id}`),
          staleTime: 30_000,
        });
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
    },
    [queryClient],
  );

  const trangHienThiData = listQuery.data?.trang ?? trang;
  const tongTrangHienTai = listQuery.data?.tongTrang ?? 1;
  const sttBatDauTrang = (Math.max(1, trangHienThiData) - 1) * kichThuocTrang;

  const columns = useMemo<ColumnDef<MayTinhListItem>[]>(
    () => [
      createNocoIndexColumn<MayTinhListItem>({
        selectable: coThaoTacHangLoat,
        rowOffset: sttBatDauTrang,
        getRowLabel: (item) => `máy ${item.maTaiSan}`,
        onExpandRow: (item) => setMayXemChiTietId(item.id),
        expandTooltip: 'Xem hồ sơ máy tính',
      }),
      {
        accessorKey: 'maTaiSan',
        header: 'Mã tài sản',
        size: 156,
        minSize: 136,
        meta: {
          noWrapOnPrint: true,
          headerLabel: 'Mã tài sản',
        } satisfies NocoColumnMeta,
        cell: ({ row }) => (
          <Link
            href={`/may-tinh/${row.original.id}`}
            onClick={(e) => xuLyMoChiTietMay(e, row.original.id)}
            onMouseEnter={() => prefetchMayTinh(row.original.id)}
            onPointerDown={() => prefetchMayTinh(row.original.id)}
            title={row.original.maTaiSan}
            className="block w-full min-w-0 truncate font-mono text-[length:var(--text-caption)] font-medium text-[var(--text-primary)] no-underline transition-colors duration-[var(--duration-fast)] [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--primary)]"
          >
            {row.original.maTaiSan}
          </Link>
        ),
      },
      {
        accessorKey: 'tenMay',
        header: 'Tên máy tính',
        size: 210,
        minSize: 140,
        meta: {
          headerLabel: 'Tên máy tính',
        } satisfies NocoColumnMeta,
        cell: ({ row }) => {
          const tenMayHienThi = boGhiChuNgoac(row.original.tenMay);
          return (
            <div className="w-full min-w-0">
              <Link
                href={`/may-tinh/${row.original.id}`}
                onClick={(e) => xuLyMoChiTietMay(e, row.original.id)}
                onMouseEnter={() => prefetchMayTinh(row.original.id)}
                onPointerDown={() => prefetchMayTinh(row.original.id)}
                title={tenMayHienThi}
                className="block truncate font-medium text-[var(--text-primary)] no-underline transition-colors duration-[var(--duration-fast)] [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--primary)]"
              >
                {tenMayHienThi}
              </Link>
              <p
                title={`Tên mạng (Hostname): ${row.original.hostname}`}
                className="truncate font-mono text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-75"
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
        size: 210,
        minSize: 110,
        meta: {
          headerLabel: 'CPU',
        } satisfies NocoColumnMeta,
        cell: ({ row }) => (
          <span
            title={row.original.cpu ?? undefined}
            className="block w-full min-w-0 truncate text-[length:var(--text-caption)]"
          >
            {row.original.cpu ?? '—'}
          </span>
        ),
      },
      {
        accessorKey: 'ramGb',
        header: 'RAM',
        size: 108,
        minSize: 96,
        meta: {
          noWrapOnPrint: true,
          headerLabel: 'RAM',
        } satisfies NocoColumnMeta,
        cell: ({ row }) => (
          <span className="block w-full min-w-0 truncate text-[length:var(--text-caption)] tabular-nums">
            {row.original.ramGb ? `${dinhDangSo(row.original.ramGb)} GB` : '—'}
          </span>
        ),
      },
      {
        accessorKey: 'tomTatOCung',
        header: 'Ổ cứng',
        size: 156,
        minSize: 100,
        meta: {
          headerLabel: 'Ổ cứng',
        } satisfies NocoColumnMeta,
        cell: ({ row }) => (
          <span
            title={row.original.tomTatOCung ?? undefined}
            className="block w-full min-w-0 truncate text-[length:var(--text-caption)] tabular-nums"
          >
            {row.original.tomTatOCung ?? '—'}
          </span>
        ),
      },
      {
        accessorKey: 'heDieuHanh',
        header: 'Hệ điều hành',
        size: 164,
        minSize: 110,
        meta: {
          headerLabel: 'Hệ điều hành',
        } satisfies NocoColumnMeta,
        cell: ({ row }) => (
          <span
            title={row.original.heDieuHanh ?? undefined}
            className="block w-full min-w-0 truncate text-[length:var(--text-caption)] text-[var(--text-primary)]"
          >
            {row.original.heDieuHanh ?? '—'}
          </span>
        ),
      },
      {
        accessorKey: 'ipChinh',
        header: 'IP',
        size: 138,
        minSize: 104,
        meta: {
          headerLabel: 'IP',
        } satisfies NocoColumnMeta,
        cell: ({ row }) =>
          row.original.ipChinh ? (
            <span
              title={row.original.ipChinh}
              className="block w-full min-w-0 truncate font-mono text-[length:var(--text-caption)] tabular-nums text-[var(--text-primary)]"
            >
              {row.original.ipChinh}
            </span>
          ) : (
            <span className="khong-ngat-dong-khi-in block w-full min-w-0 truncate text-[length:var(--text-caption)] text-[var(--text-primary)]">
              Tự động (DHCP)
            </span>
          ),
      },
      {
        accessorKey: 'tenKhoaPhong',
        header: 'Khoa phòng',
        size: 210,
        minSize: 130,
        meta: {
          headerLabel: 'Khoa phòng',
        } satisfies NocoColumnMeta,
        cell: ({ row }) => {
          const kp = khoaPhongById.get(row.original.khoaPhongId);
          const thongTinTang = layThongTinTangMay(row.original, kp);
          const tenKhoaHienThi = boGhiChuNgoac(row.original.tenKhoaPhong);
          return (
            <div className="flex w-full min-w-0 items-center gap-1.5">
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
        size: 168,
        minSize: 110,
        meta: {
          headerLabel: 'Người sử dụng',
        } satisfies NocoColumnMeta,
        cell: ({ row }) => {
          const nguoiSuDungHienThi = row.original.nguoiSuDung
            ? boGhiChuNgoac(row.original.nguoiSuDung)
            : null;
          return (
            <span
              title={nguoiSuDungHienThi ?? undefined}
              className="block w-full min-w-0 truncate text-[length:var(--text-caption)] text-[var(--text-primary)]"
            >
              {nguoiSuDungHienThi ?? '—'}
            </span>
          );
        },
      },
      {
        accessorKey: 'trangThai',
        header: 'Trạng thái',
        size: 150,
        minSize: 120,
        meta: {
          headerLabel: 'Trạng thái',
        } satisfies NocoColumnMeta,
        cell: ({ row }) => <StatusBadge trangThai={row.original.trangThai} />,
      },
      {
        accessorKey: 'ngayCapNhat',
        header: 'Cập nhật lần cuối',
        size: 168,
        minSize: 130,
        meta: {
          headerLabel: 'Cập nhật lần cuối',
        } satisfies NocoColumnMeta,
        cell: ({ row }) => (
          <span className="block w-full min-w-0 truncate text-[length:var(--text-caption)] tabular-nums text-[var(--text-primary)]">
            {dinhDangNgayGio(row.original.ngayCapNhat)}
          </span>
        ),
      },
      {
        id: 'thaoTac',
        header: 'Thao tác',
        size: 140,
        minSize: 132,
        enableResizing: false,
        enableHiding: false,
        meta: {
          align: 'right',
          pinLocked: true,
          hideOnPrint: true,
          hideable: false,
          headerLabel: 'Thao tác',
        } satisfies NocoColumnMeta,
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
              {coQuyenXoaMay ? (
                <TableActionIconButton
                  onClick={() =>
                    setMayCanXoa({
                      id: row.original.id,
                      maTaiSan: row.original.maTaiSan,
                      tenMay: row.original.tenMay,
                    })
                  }
                  nhan={`Xóa máy tính ${row.original.maTaiSan}`}
                  tooltip="Xóa máy tính"
                  tone="danger"
                  icon={<Trash2 className="h-3.5 w-3.5" aria-hidden="true" />}
                />
              ) : laCheDoHienKhoa ? (
                <TableActionIconButton
                  onClick={() =>
                    baoCaoThieuQuyen(
                      MA_QUYEN.TAI_SAN_LUU_TRU,
                      `Xóa máy tính ${row.original.maTaiSan}`,
                    )
                  }
                  nhan={`Xóa máy tính ${row.original.maTaiSan} (Chưa được cấp quyền)`}
                  tooltip="Chưa được cấp quyền xóa máy tính"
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
    [
      khoaPhongById,
      coQuyenSuaMay,
      coQuyenXoaMay,
      coThaoTacHangLoat,
      laCheDoHienKhoa,
      sttBatDauTrang,
      xuLyMoChiTietMay,
    ],
  );

  const danhSach = listQuery.data?.danhSach ?? EMPTY_MAY_TINH;

  const table = useReactTable({
    data: danhSach,
    columns,
    getRowId: (row) => row.id,
    columnResizeMode: 'onChange',
    defaultColumn: {
      minSize: 76,
      maxSize: 520,
    },
    state: {
      rowSelection,
      columnVisibility,
      columnPinning,
      columnSizing,
    },
    onRowSelectionChange: setRowSelection,
    onColumnVisibilityChange: setColumnVisibility,
    onColumnPinningChange: setColumnPinning,
    onColumnSizingChange: setColumnSizing,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
    manualFiltering: true,
  });

  const selectedItems = table.getSelectedRowModel().rows.map((r) => r.original);
  const selectedCount = selectedItems.length;
  const columnSizingInfo = table.getState().columnSizingInfo;

  // Tách render bảng Desktop & danh sách Mobile theo viewport thực tế để tránh mount thừa 2 cây DOM song song
  const noiDungDanhSachJsx = useMemo(
    () => (
      <div className="flex min-h-0 flex-1 flex-col">
        {!isMobile ? (
          <NocoDataGrid
            table={table}
            rowHeight={chieuCaoDongHienTai}
            onRowHeightChange={xuLyDoiChieuCaoDong}
            selectable={coThaoTacHangLoat}
            hasLayoutChanges={coThayDoiBoCucCot}
            onResetLayout={datLaiBoCucCot}
            isPlaceholderData={listQuery.isPlaceholderData}
            reveal={canRevealSauTaiLanh}
            onRowMouseEnter={(row) => prefetchMayTinh(row.original.id)}
            ariaLabel="Danh sách máy tính"
            className="hidden min-h-0 md:flex md:flex-1 md:flex-col print:block"
            scrollClassName="max-h-[calc(100dvh-290px)] lg:max-h-none"
            footer={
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
            }
          />
        ) : (
          /* Danh sách gọn đúng 2 dòng cốt lõi chuẩn Telegram (< 768px) — thoáng, dễ quét nhanh */
          <div
            className={cn(
              'khong-in space-y-3 md:hidden transition-opacity duration-[var(--duration-fast)] ease-[var(--ease-out)]',
              canRevealSauTaiLanh && 'mac-content-reveal',
              listQuery.isPlaceholderData && 'opacity-75',
            )}
          >
          <div className="tg-list-card">
            {danhSach.map((item) => {
              const tenMayHienThi = boGhiChuNgoac(item.tenMay);
              const tenKhoaHienThi = boGhiChuNgoac(item.tenKhoaPhong);

              return (
                <Link
                  key={item.id}
                  href={`/may-tinh/${item.id}`}
                  onClick={(e) => xuLyMoChiTietMay(e, item.id)}
                  onPointerDown={() => prefetchMayTinh(item.id)}
                  className="tg-list-row flex items-center gap-3.5 px-[var(--tg-row-px)] py-[var(--tg-row-py)] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)]"
                >
                  <ComputerStatusIcon trangThai={item.trangThai} className="h-9 w-9" />

                  <div className="min-w-0 flex-1 space-y-1">
                    <p
                      title={tenMayHienThi}
                      className="truncate text-[length:var(--text-body)] font-semibold leading-snug text-[var(--text-primary)]"
                    >
                      {tenMayHienThi}
                    </p>

                    <p
                      title={`${item.maTaiSan} | ${tenKhoaHienThi}`}
                      className="truncate text-[length:var(--text-label)] leading-snug text-[var(--text-primary)]"
                    >
                      <span className="font-mono font-semibold text-[var(--primary)] tabular-nums">
                        {item.maTaiSan}
                      </span>
                      <span aria-hidden="true" className="mx-1.5 opacity-35">
                        |
                      </span>
                      <span className="opacity-75">{tenKhoaHienThi}</span>
                    </p>
                  </div>

                  <MobileRowChevronSvg />
                </Link>
              );
            })}
          </div>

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
        )}
      </div>
    ),
    // TanStack Table giữ nguyên tham chiếu `table` qua các lần render nên liệt kê đủ state/columns gây thay đổi hiển thị
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      canRevealSauTaiLanh,
      chieuCaoDongHienTai,
      coQuyenSuaMay,
      coThaoTacHangLoat,
      coThayDoiBoCucCot,
      columnPinning,
      columnSizing,
      columnSizingInfo,
      columnVisibility,
      columns,
      danhSach,
      datLaiBoCucCot,
      isMobile,
      kichThuocTrang,
      listQuery.isPlaceholderData,
      matDoBang,
      moSuaMayTinh,
      prefetchMayTinh,
      rowSelection,
      selectedCount,
      table,
      tongTrangHienTai,
      trangHienThiData,
      xuLyDoiChieuCaoDong,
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

  const nhomCpuChuan = nhomCpu.trim();
  const ramMinChuan = ramMinGb.trim();
  const heDieuHanhChuan = heDieuHanh.trim();

  const boLocTrungHienTai =
    soBoLocDangBat > 0
      ? (boLocDaLuu.find(
          (b) =>
            (b.khoaPhongId || '') === khoaPhongId &&
            (b.tangLoc || '') === tangLoc &&
            (b.trangThai || '') === trangThai &&
            (b.nhomCpu || '').trim().toLowerCase() === nhomCpuChuan.toLowerCase() &&
            (b.ramMinGb || '').trim() === ramMinChuan &&
            (b.heDieuHanh || '').trim().toLowerCase() === heDieuHanhChuan.toLowerCase() &&
            Boolean(b.sapHetBaoHanh) === sapHetBaoHanh &&
            Boolean(b.canNangCap) === canNangCap,
        ) ?? null)
      : null;

  const tenBoLocTuDong = chipBoLoc
    .map((c) => {
      if (c.id === 'cpu') return `CPU ${c.giaTri}`;
      if (c.id === 'ram') return `RAM ${c.giaTri}`;
      return c.giaTri;
    })
    .join(' · ');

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

  function luuBoLocHienTai() {
    if (soBoLocDangBat === 0 || boLocTrungHienTai) return;
    const ten = tenBoLocTuDong || `Bộ lọc ${boLocDaLuu.length + 1}`;
    luuBoLoc({
      id: `custom-${Date.now()}`,
      ten,
      khoaPhongId,
      tangLoc,
      trangThai,
      nhomCpu: nhomCpuChuan,
      ramMinGb: ramMinChuan,
      heDieuHanh: heDieuHanhChuan,
      sapHetBaoHanh,
      canNangCap,
    });
    toast.success(`Đã lưu bộ lọc "${ten}".`);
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
    <div className="vung-in-ngang flex flex-col gap-4 lg:h-[calc(100dvh-84px)] lg:min-h-[480px]">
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

      {/* Mobile (< 1024px): Gom Tìm kiếm + Bộ lọc lên viên thuốc góc trên phải chuẩn Telegram 2026 */}
      <MobileTopPillActions>
        <MobileTopPillButton
          ariaLabel="Tìm kiếm máy tính"
          onClick={moTimKiemHeader}
        >
          <Search className="h-[19px] w-[19px]" aria-hidden="true" />
        </MobileTopPillButton>
        <MobileTopPillButton
          ariaLabel="Bộ lọc máy tính"
          active={moLocNangCao || soBoLocDangBat > 0}
          badgeCount={soBoLocDangBat}
          onClick={() => setMoLocNangCao(true)}
        >
          <Filter filled={soBoLocDangBat > 0} className="h-[19px] w-[19px]" aria-hidden="true" />
        </MobileTopPillButton>
      </MobileTopPillActions>

      {/* Mobile (< 1024px): Nút FAB (+) tròn nổi góc dưới phải phía trên Bottom Dock chuẩn Telegram */}
      {coQuyenThemMay ? (
        <MobileFloatingFab>
          <button
            type="button"
            aria-label="Thêm máy tính mới"
            onClick={() => {
              setMaySuaChiTiet(null);
              setMoFormThem(true);
            }}
            className="tg-primary-fab inline-flex h-[52px] w-[52px] cursor-pointer items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
          >
            <Plus className="h-6 w-6" strokeWidth={2.2} aria-hidden="true" />
          </button>
        </MobileFloatingFab>
      ) : null}

      {/* Mobile: 1 dòng tóm tắt siêu gọn khi có dữ liệu hoặc đang lọc (thay cho cả 3 tầng tiêu đề + toolbar + filter pills thừa) */}
      <div className="khong-in flex items-center justify-between gap-2 px-1 text-[length:var(--text-caption)] tabular-nums text-[var(--text-primary)] md:hidden">
        <span className="font-medium opacity-75">
          {listQuery.data ? `${dinhDangSo(listQuery.data.tongSo)} máy tính` : 'Danh sách máy tính'}
        </span>
        <div className="flex shrink-0 items-center gap-2">
          {soBoLocDangBat > 0 ? (
            <button
              type="button"
              onClick={datLaiBoLoc}
              className="-my-2 inline-flex min-h-[44px] cursor-pointer items-center px-1 font-medium text-[var(--primary)] focus-visible:outline-2 focus-visible:outline-[var(--primary)]"
            >
              Xóa lọc ({soBoLocDangBat})
            </button>
          ) : null}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                aria-label="Thao tác"
                title="Thao tác"
                className="-my-2 -mr-1.5 inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-[var(--text-primary)] opacity-75 transition-[background-color,opacity] duration-[var(--duration-fast)] active:bg-[var(--tg-mobile-pill-active)] active:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
              >
                <MoreHorizontal className="h-[19px] w-[19px]" aria-hidden="true" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" sideOffset={6}>
              {coQuyenNhapExcel ? (
                <DropdownMenuItem onSelect={() => setMoNhapExcel(true)}>
                  <Upload className="h-4 w-4 shrink-0 text-[var(--text-primary)]" aria-hidden="true" />
                  Nhập dữ liệu
                </DropdownMenuItem>
              ) : null}
              {coQuyenXuatDuLieu ? (
                <>
                  <DropdownMenuItem onSelect={() => void xuLyXuatMayTinh('xlsx')}>
                    <FileSpreadsheet className="h-4 w-4 shrink-0 text-[var(--text-primary)]" aria-hidden="true" />
                    Xuất Excel
                  </DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => void xuLyXuatMayTinh('csv')}>
                    <Download className="h-4 w-4 shrink-0 text-[var(--text-primary)]" aria-hidden="true" />
                    Xuất CSV
                  </DropdownMenuItem>
                  <DropdownMenuItem disabled={danhSach.length === 0} onSelect={() => setMoInQr(true)}>
                    <QrCode className="h-4 w-4 shrink-0 text-[var(--text-primary)]" aria-hidden="true" />
                    In tem QR
                  </DropdownMenuItem>
                </>
              ) : null}
              <DropdownMenuItem onSelect={() => window.print()}>
                <Printer className="h-4 w-4 shrink-0 text-[var(--text-primary)]" aria-hidden="true" />
                In danh sách
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Header tieu de & hanh dong nghiep vu — Desktop & Tablet >= 768px giữ nguyên */}
      <PageHeader
        title={TEN_TRANG.MAY_TINH}
        className="khong-in hidden md:flex"
        actionsClassName="w-auto shrink-0 gap-1.5 sm:gap-2"
        actions={
          <>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  aria-label="Thao tác"
                  className="w-11 rounded-full px-0 sm:w-auto sm:px-3.5"
                >
                  <MoreHorizontal className="h-4 w-4 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">Thao tác</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {coQuyenNhapExcel ? (
                  <DropdownMenuItem onSelect={() => setMoNhapExcel(true)}>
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

      {/* Thanh công cụ tìm kiếm, bộ lọc gom gọn & tùy biến hiển thị — trên mobile < 768px ẩn thanh trùng, vẫn giữ Portal Bộ lọc hoạt động */}
      <TableToolbar
        className="hidden md:block"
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
            {soBoLocDangBat > 0 ? (
              <TableClearFilterButton onClick={datLaiBoLoc} />
            ) : null}
            <TableFilterButton
              label="Bộ lọc"
              title="Bộ lọc máy tính"
              mobileTitle="Bộ lọc"
              open={moLocNangCao}
              onOpenChange={(open) => {
                if (open) dangMoXacNhanBoLocRef.current = false;
                setMoLocNangCao(open);
              }}
              activeCount={soBoLocDangBat}
              onReset={datLaiBoLoc}
              tuDongBocThe={false}
              onCloseAutoFocus={(e) => {
                if (dangMoXacNhanBoLocRef.current) {
                  e.preventDefault();
                  dangMoXacNhanBoLocRef.current = false;
                }
              }}
            >
              <TableFilterGroup title="Phạm vi & hệ thống">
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
              </TableFilterGroup>

              <TableFilterGroup title="Trạng thái & cấu hình">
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
              </TableFilterGroup>

              <TableFilterGroup
                coDuongKeTieuDe
                title={
                  <span className="inline-flex items-center gap-2">
                    <Bookmark className="h-[var(--icon-md)] w-[var(--icon-md)] shrink-0 text-[var(--text-primary)]" aria-hidden="true" />
                    <span>Bộ lọc đã lưu</span>
                  </span>
                }
                headerExtra={
                  boLocTrungHienTai ? (
                    <span
                      title="Bộ lọc hiện tại đã có trong danh sách đã lưu"
                      className="inline-flex min-h-[32px] items-center gap-1 rounded-[var(--radius-pill)] px-2 -mr-2 text-[length:var(--text-caption)] font-semibold text-[var(--primary)] opacity-75 select-none"
                    >
                      <Check className="h-[var(--icon-sm)] w-[var(--icon-sm)]" aria-hidden="true" />
                      <span>Đã lưu</span>
                    </span>
                  ) : (
                    <button
                      type="button"
                      disabled={soBoLocDangBat === 0}
                      onClick={luuBoLocHienTai}
                      title={
                        soBoLocDangBat === 0
                          ? 'Chọn ít nhất 1 tiêu chí lọc để lưu'
                          : `Lưu nhanh: ${tenBoLocTuDong}`
                      }
                      className={cn(
                        'inline-flex min-h-[32px] items-center gap-1 rounded-[var(--radius-pill)] px-2 -mr-2 text-[length:var(--text-caption)] font-semibold text-[var(--primary)] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]',
                        soBoLocDangBat === 0
                          ? 'cursor-not-allowed opacity-45'
                          : 'cursor-pointer [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--primary-soft)]',
                      )}
                    >
                      <Plus className="h-[var(--icon-sm)] w-[var(--icon-sm)]" aria-hidden="true" />
                      <span>Lưu bộ lọc</span>
                    </button>
                  )
                }
              >
                {boLocDaLuu.length === 0 ? (
                  <p className="text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-75">
                    {soBoLocDangBat === 0
                      ? 'Chọn tiêu chí lọc ở trên rồi bấm Lưu bộ lọc.'
                      : 'Chưa có bộ lọc đã lưu.'}
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {boLocDaLuu.map((b) => {
                      const dangApDung = boLocTrungHienTai?.id === b.id;
                      return (
                        <span
                          key={b.id}
                          className={cn(
                            'inline-flex h-[var(--control-h-action-sm)] max-w-full items-center rounded-[var(--radius-pill)] pl-3 pr-1 text-[length:var(--text-caption)] font-medium transition-colors',
                            dangApDung
                              ? 'bg-[var(--primary-soft)] text-[var(--primary)] font-semibold'
                              : 'bg-[var(--bg-subtle)] text-[var(--text-primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle-hover)]',
                          )}
                        >
                          <button
                            type="button"
                            aria-pressed={dangApDung}
                            onClick={() => {
                              apDungPreset(b.id);
                              setMoLocNangCao(false);
                            }}
                            title={b.ten}
                            className="min-w-0 flex-1 truncate pr-1.5 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--primary)]"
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
                      );
                    })}
                  </div>
                )}
              </TableFilterGroup>
            </TableFilterButton>
          </>
        }
        chips={chipBoLoc}
        onResetFilters={datLaiBoLoc}
      />

      {/* Thanh thao tác hàng loạt (chỉ Desktop/Tablet khi chọn bảng) — dải tràn mép 2 bên đồng bộ Dịch vụ CNTT */}
      {selectedItems.length > 0 ? (
        <section
          aria-label="Thao tác hàng loạt máy tính đã chọn"
          className="noco-grid-full -mb-4 hidden shrink-0 flex-wrap items-center justify-between gap-3 border-t border-[var(--noco-grid-border-outer)] bg-[var(--primary-soft)] px-3.5 py-2.5 sm:px-4 md:flex lg:px-6 khong-in"
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <CheckCircle2
              className="h-4 w-4 shrink-0 text-[var(--primary)]"
              aria-hidden="true"
            />
            <p className="min-w-0 text-[length:var(--text-caption)] font-medium text-[var(--text-primary)] tabular-nums [overflow-wrap:anywhere]">
              Đã chọn {dinhDangSo(selectedItems.length)} máy tính
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
            <ChucNangTheoQuyen
              quyen={MA_QUYEN.MAY_TINH_CAP_NHAT}
              tenChucNang="Cập nhật hàng loạt máy tính"
              nhanKhiKhoa="Cập nhật"
            >
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setMoCapNhatHangLoat(true)}
                className="[@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--primary-soft-hover)]"
              >
                <Edit className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Cập nhật</span>
              </Button>
            </ChucNangTheoQuyen>
            {(coQuyenSuaMay || laCheDoHienKhoa) && (coQuyenXuatDuLieu || laCheDoHienKhoa) ? (
              <span
                aria-hidden="true"
                className="h-4 w-px shrink-0 bg-[var(--border-strong)]"
              />
            ) : null}
            <ChucNangTheoQuyen
              quyen={MA_QUYEN.TAI_SAN_XUAT_DU_LIEU}
              tenChucNang="In tem QR hàng loạt"
              nhanKhiKhoa="In tem QR"
            >
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setMoInQr(true)}
                className="[@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--primary-soft-hover)]"
              >
                <QrCode className="h-3.5 w-3.5" aria-hidden="true" />
                <span>In tem QR</span>
              </Button>
            </ChucNangTheoQuyen>
            {(coQuyenSuaMay || coQuyenXuatDuLieu || laCheDoHienKhoa) &&
            (coQuyenXoaMay || laCheDoHienKhoa) ? (
              <span
                aria-hidden="true"
                className="h-4 w-px shrink-0 bg-[var(--border-strong)]"
              />
            ) : null}
            <ChucNangTheoQuyen
              quyen={MA_QUYEN.TAI_SAN_LUU_TRU}
              tenChucNang="Xóa hàng loạt máy tính đã chọn"
              nhanKhiKhoa="Xóa"
            >
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setMoXacNhanXoaHangLoat(true)}
                className="text-[var(--error)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--error-soft)] [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--error)]"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Xóa</span>
              </Button>
            </ChucNangTheoQuyen>
            {(coQuyenSuaMay || coQuyenXuatDuLieu || coQuyenXoaMay || laCheDoHienKhoa) ? (
              <span
                aria-hidden="true"
                className="h-4 w-px shrink-0 bg-[var(--border-strong)]"
              />
            ) : null}
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => setRowSelection({})}
              className="[@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--primary-soft-hover)]"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Bỏ chọn</span>
            </Button>
          </div>
        </section>
      ) : null}

      {/* Noi dung bang / luoi */}
      {listQuery.isLoading ? (
        <MayTinhListSkeleton
          columnVisibility={columnVisibility}
          columnPinning={columnPinning}
          columnSizing={columnSizing}
          rowHeight={chieuCaoDongHienTai}
          selectable={coThaoTacHangLoat}
          actionCount={
            1 +
            (coQuyenSuaMay || laCheDoHienKhoa ? 1 : 0) +
            (coQuyenXoaMay || laCheDoHienKhoa ? 1 : 0)
          }
        />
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
          minhHoa={dangCoBoLoc ? 'bo-loc/may-tinh' : 'trang-thai/may-tinh'}
          tieuDe={dangCoBoLoc ? 'Không tìm thấy máy tính phù hợp' : 'Chưa có máy tính'}
          moTa={
            dangCoBoLoc
              ? 'Thử đổi từ khóa hoặc nhấn "Đặt lại" để xem toàn bộ danh sách.'
              : 'Thêm máy tính hoặc nhập danh sách từ tệp Excel / CSV.'
          }
          hanhDong={
            dangCoBoLoc ? (
              <TableClearFilterButton variant="control" onClick={datLaiTatCaBoLoc} />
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
        onXoa={
          coQuyenXoaMay
            ? (may) => {
                setMayCanXoa({
                  id: may.id,
                  maTaiSan: may.maTaiSan,
                  tenMay: may.tenMay,
                });
              }
            : undefined
        }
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

      {/* Modal In Tem QR */}
      <InTemQrDialog
        open={moInQr}
        onOpenChange={setMoInQr}
        danhSachMay={selectedItems.length > 0 ? selectedItems : danhSach}
      />

      {/* Modal Nhập dữ liệu máy tính từ Excel / CSV */}
      <NhapExcelMayTinhDialog
        open={moNhapExcel}
        onOpenChange={setMoNhapExcel}
        onImported={() => void queryClient.invalidateQueries({ queryKey: ['may-tinh'] })}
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
            <p className="px-1 text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-75">
              Chọn ít nhất một thông tin cần thay đổi và nhập lý do (tối thiểu 2 ký tự).
            </p>
          </div>
          <DialogScrollEdge viTri="bottom" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 px-3.5 pb-3.5 pt-4 sm:px-4">
            <FormActions className="pointer-events-auto gap-2 pt-0">
              <Button
                type="button"
                variant="control"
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

      <ConfirmDestructiveDialog
        open={Boolean(mayCanXoa)}
        onOpenChange={(o) => {
          if (!o && !xoaMayMutation.isPending) setMayCanXoa(null);
        }}
        tieuDe={`Xóa máy tính "${boGhiChuNgoac(mayCanXoa?.tenMay ?? '')}"?`}
        moTa={
          mayCanXoa
            ? `Máy tính mã ${mayCanXoa.maTaiSan} sẽ được chuyển khỏi danh sách đang hoạt động và lưu lịch sử kiểm toán.`
            : ''
        }
        nhanXacNhan="Xóa máy tính"
        dangXuLy={xoaMayMutation.isPending}
        onConfirm={() => {
          if (mayCanXoa && !xoaMayMutation.isPending) {
            xoaMayMutation.mutate(mayCanXoa);
          }
        }}
      />

      <ConfirmDestructiveDialog
        open={moXacNhanXoaHangLoat}
        onOpenChange={(o) => {
          if (!o && !xoaHangLoatMutation.isPending) setMoXacNhanXoaHangLoat(false);
        }}
        tieuDe={`Xóa ${dinhDangSo(selectedItems.length)} máy tính đã chọn?`}
        moTa="Các máy tính đã chọn sẽ được chuyển khỏi danh sách đang hoạt động và lưu lịch sử kiểm toán."
        nhanXacNhan={`Xóa ${dinhDangSo(selectedItems.length)} máy`}
        dangXuLy={xoaHangLoatMutation.isPending}
        onConfirm={() => {
          if (selectedItems.length > 0 && !xoaHangLoatMutation.isPending) {
            xoaHangLoatMutation.mutate(selectedItems.map((m) => m.id));
          }
        }}
      />
    </div>
  );
}

export default function DanhSachMayTinhPage() {
  return (
    <BaoVeTrang
      quyenYeuCau={MA_QUYEN.MAY_TINH_XEM}
      tenChucNang="Xem danh sách máy tính"
      fallback={<MayTinhPageSuspenseSkeleton />}
    >
      <Suspense fallback={<MayTinhPageSuspenseSkeleton />}>
        <DanhSachMayTinhNoiDung />
      </Suspense>
    </BaoVeTrang>
  );
}

'use client';

import {
  MA_QUYEN,
  NHAN_NHOM_THIET_BI_CNTT,
  NHAN_TAN_SUAT_SU_DUNG,
  NHOM_THIET_BI_CNTT,
  TAN_SUAT_SU_DUNG,
  TRANG_THAI_MUON_THIET_BI_CNTT,
  type DanhSachPhieuMuonThietBiCnttResponse,
  type DanhSachThietBiCnttResponse,
  type KetQuaNhapThietBiCntt,
  type KetQuaTraThietBiCntt,
  type PhieuMuonThietBiCnttItem,
  type TanSuatSuDung,
  type ThietBiPhongCnttItem,
} from '@qltsbv/types';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  getCoreRowModel,
  useReactTable,
  type ColumnDef,
} from '@tanstack/react-table';
import { useSearchParams } from 'next/navigation';
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { thongBao } from '@/lib/thong-bao';
import {
  ArrowLeftRight,
  CheckCircle2,
  Download,
  Edit,
  FileSpreadsheet,
  Filter,
  Lock,
  MoreHorizontal,
  Plus,
  Printer,
  Search,
  Trash2,
  Upload,
} from '@/components/icons/qltsbv-icons';
import {
  MobileRowDeleteSvg,
  MobileRowEditSvg,
  ThietBiCnttRowIcon,
} from '@/components/icons/mobile-row-icons';
import {
  MobileFloatingFab,
  MobileTopPillActions,
  MobileTopPillButton,
  useMobileHeaderSearch,
} from '@/components/layout/mobile-header-slot';
import {
  ThietBiCnttFormDialog,
  type ThietBiCnttFormPayload,
} from '@/components/thiet-bi-cntt/thiet-bi-cntt-form-dialog';
import { ThietBiCnttMuonDetailDialog } from '@/components/thiet-bi-cntt/thiet-bi-cntt-muon-detail-dialog';
import {
  ThietBiCnttMuonFormDialog,
  type CapNhatPhieuMuonFormPayload,
  type TaoPhieuMuonFormPayload,
} from '@/components/thiet-bi-cntt/thiet-bi-cntt-muon-form-dialog';
import {
  ThietBiCnttMuonPanel,
  type LoaiHanLoc,
  type TrangThaiLoc,
} from '@/components/thiet-bi-cntt/thiet-bi-cntt-muon-panel';
import {
  ThietBiCnttTraDialog,
  type TraThietBiFormPayload,
} from '@/components/thiet-bi-cntt/thiet-bi-cntt-tra-dialog';
import {
  BaoVeTrang,
  ChucNangTheoQuyen,
  useBaoCaoThieuQuyen,
} from '@/components/phan-quyen/bao-ve-quyen';
import { ConfirmDestructiveDialog } from '@/components/ui/alert-dialog';
import { AppDialogIcon } from '@/components/ui/app-dialog';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogScrollEdge,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  ImportCheckboxOption,
  ImportDialogFooter,
  ImportFileDropzone,
} from '@/components/ui/import-file-dropzone';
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
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/empty-error-state';
import { ThietBiCnttListSkeleton, ThietBiCnttPageSkeleton } from './thiet-bi-cntt-skeleton';
import { AnimatedErrorBanner, FormField, FormSection } from '@/components/ui/form-section';
import { MacFluidDisclosure } from '@/components/ui/mac-fluid-disclosure';
import { MacSearchInput } from '@/components/ui/mac-search-input';
import { MacSelect } from '@/components/ui/mac-select';
import { MacSegmentedControl, MacTabStage } from '@/components/ui/segmented-control';
import { TableActionIconButton } from '@/components/ui/table-action-button';
import {
  TableClearFilterButton,
  TableFilterButton,
  TableFilterField,
  TableToolbar,
  type TableFilterChip,
} from '@/components/ui/table-toolbar';
import { useHienSauTaiLanh } from '@/hooks/use-hien-sau-tai-lanh';
import { useIsMobile } from '@/hooks/use-mobile-viewport';
import { useNhanTimKiemOmni } from '@/hooks/use-tim-kiem-omni';
import { useNguoiDungHienTai } from '@/hooks/use-nguoi-dung-hien-tai';
import { ApiClientError, goiApi, taiXuongFile } from '@/lib/api-client';
import { useKhoaPhongListQuery } from '@/lib/dich-vu-cntt/api';
import { dinhDangNgayIso } from '@/lib/dich-vu-cntt/types';
import { dinhDangSo } from '@/lib/format';
import {
  NHAN_TAN_SUAT_SU_DUNG_HIEN_THI,
  TEN_TRANG,
} from '@/lib/thuat-ngu';
import { cn } from '@/lib/utils';

type TabThietBiCntt = 'DANH_MUC' | 'CHO_MUON';

const THU_TU_TAB: readonly TabThietBiCntt[] = ['DANH_MUC', 'CHO_MUON'];
const THIET_BI_CNTT_QUERY_KEY = ['thiet-bi-cntt'] as const;
const PHIEU_MUON_QUERY_KEY = ['thiet-bi-cntt-cho-muon'] as const;
const MAX_THIET_BI_IMPORT_BYTES = 5 * 1024 * 1024;

const TAN_SUAT_FILTER_OPTIONS = [
  { value: '', label: 'Tất cả', triggerLabel: 'Tần suất' },
  ...Object.values(TAN_SUAT_SU_DUNG).map((val) => ({
    value: val,
    label: NHAN_TAN_SUAT_SU_DUNG_HIEN_THI[val],
  })),
  { value: 'CHUA_CAP_NHAT', label: 'Chưa cập nhật' },
];

const THANG_OPTIONS = Array.from({ length: 12 }, (_, idx) => {
  const m = idx + 1;
  return { value: String(m), label: `Tháng ${String(m).padStart(2, '0')}` };
});

function taoDanhSachNam(): Array<{ value: string; label: string }> {
  const currentYear = new Date().getFullYear();
  const years: number[] = [];
  for (let y = currentYear - 2; y <= currentYear + 2; y += 1) {
    years.push(y);
  }
  return years.map((y) => ({ value: String(y), label: `Năm ${y}` }));
}

function coChenhLech(item: ThietBiPhongCnttItem): boolean {
  return item.soLuongThucTe === null || item.soLuongThucTe !== item.soLuongBanGiao;
}

function nhanVaMauTanSuat(tanSuat: TanSuatSuDung | null): {
  label: string;
  className: string;
} {
  if (tanSuat === TAN_SUAT_SU_DUNG.THUONG_XUYEN) {
    return {
      label: NHAN_TAN_SUAT_SU_DUNG_HIEN_THI.THUONG_XUYEN,
      className: 'bg-[var(--success-soft)] text-[var(--success)]',
    };
  }
  if (tanSuat === TAN_SUAT_SU_DUNG.IT_SU_DUNG) {
    return {
      label: NHAN_TAN_SUAT_SU_DUNG_HIEN_THI.IT_SU_DUNG,
      className: 'bg-[var(--info-soft)] text-[var(--info)]',
    };
  }
  if (tanSuat === TAN_SUAT_SU_DUNG.KHONG_SU_DUNG) {
    return {
      label: NHAN_TAN_SUAT_SU_DUNG_HIEN_THI.KHONG_SU_DUNG,
      className: 'bg-[var(--bg-subtle)] text-[var(--text-primary)]',
    };
  }
  return {
    label: 'Chưa cập nhật',
    className: 'bg-[var(--bg-subtle)] text-[var(--text-primary)]',
  };
}

function TrangThietBiCnttNoiDung() {
  const queryClient = useQueryClient();
  const { coQuyen, laCheDoHienKhoa } = useNguoiDungHienTai();
  const isMobile = useIsMobile();
  const baoCaoThieuQuyen = useBaoCaoThieuQuyen();

  const coQuyenXem = coQuyen(MA_QUYEN.THIET_BI_CNTT_XEM);
  const coQuyenQuanLy = coQuyen(MA_QUYEN.THIET_BI_CNTT_QUAN_LY);

  const searchParams = useSearchParams();
  const [tabHienTai, setTabHienTai] = useState<TabThietBiCntt>(() =>
    searchParams.get('tab') === 'cho-muon' ? 'CHO_MUON' : 'DANH_MUC',
  );
  const [timKiemInput, setTimKiemInput] = useState('');
  const [timKiem, setTimKiem] = useState('');
  const [nhomThietBi, setNhomThietBi] = useState('');
  const [tanSuatSuDung, setTanSuatSuDung] = useState('');
  const [tinhTrang, setTinhTrang] = useState('');
  const [moLocMobile, setMoLocMobile] = useState(false);
  const [trang, setTrang] = useState(1);

  // Bộ lọc & trạng thái hộp thoại Cho mượn
  const [timKiemMuonInput, setTimKiemMuonInput] = useState('');
  const [timKiemMuon, setTimKiemMuon] = useState('');
  const [trangThaiMuon, setTrangThaiMuon] = useState<TrangThaiLoc>('');
  const [loaiHanMuon, setLoaiHanMuon] = useState<LoaiHanLoc>('');
  const [thietBiLocMuonId, setThietBiLocMuonId] = useState('');
  const [moMuonFormDialog, setMoMuonFormDialog] = useState(false);
  const [phieuMuonDangSua, setPhieuMuonDangSua] = useState<PhieuMuonThietBiCnttItem | null>(null);
  const [thietBiMacDinhChoMuonId, setThietBiMacDinhChoMuonId] = useState<string | null>(null);
  const [loiMuonForm, setLoiMuonForm] = useState<string | null>(null);
  const [phieuXemChiTiet, setPhieuXemChiTiet] = useState<PhieuMuonThietBiCnttItem | null>(null);
  const [phieuCanTra, setPhieuCanTra] = useState<PhieuMuonThietBiCnttItem | null>(null);
  const [loiTraForm, setLoiTraForm] = useState<string | null>(null);
  const [phieuCanXoa, setPhieuCanXoa] = useState<PhieuMuonThietBiCnttItem | null>(null);
  const daCanhBaoQuaHanRef = useRef(false);

  useNhanTimKiemOmni('/thiet-bi-cntt', (q) => {
    setTabHienTai('DANH_MUC');
    setTimKiemInput(q);
    setTimKiem(q);
    setTrang(1);
  });

  const { openSearch: moTimKiemHeader } = useMobileHeaderSearch(
    tabHienTai === 'DANH_MUC'
      ? {
          value: timKiemInput,
          placeholder: 'Tìm tên thiết bị, chủng loại, hãng, số Serial...',
          ariaLabel: 'Tìm kiếm thiết bị CNTT',
          onValueChange: setTimKiemInput,
          onClear: () => {
            setTimKiemInput('');
            setTimKiem('');
          },
        }
      : null,
  );
  const [kichThuocTrang, setKichThuocTrang] = useState(25);
  const [dangChuanBiIn, setDangChuanBiIn] = useState(false);

  // Dialog states
  const [moFormDialog, setMoFormDialog] = useState(false);
  const [itemDangSua, setItemDangSua] = useState<ThietBiPhongCnttItem | null>(null);
  const [loiForm, setLoiForm] = useState<string | null>(null);
  const [itemCanXoa, setItemCanXoa] = useState<ThietBiPhongCnttItem | null>(null);

  // Export & Print period
  const now = useMemo(() => new Date(), []);
  const [thangBaoCao, setThangBaoCao] = useState(String(now.getMonth() + 1));
  const [namBaoCao, setNamBaoCao] = useState(String(now.getFullYear()));
  const [moDialogXuat, setMoDialogXuat] = useState(false);
  const [dangXuat, setDangXuat] = useState<'xlsx' | 'csv' | null>(null);

  // Import dialog
  const [moDialogNhap, setMoDialogNhap] = useState(false);
  const [moXacNhanGhiDeNhap, setMoXacNhanGhiDeNhap] = useState(false);
  const [tepNhap, setTepNhap] = useState<File | null>(null);
  const [loiTepNhap, setLoiTepNhap] = useState<string | null>(null);
  const [dangKeoThaNhap, setDangKeoThaNhap] = useState(false);
  const [ghiDeTrungTen, setGhiDeTrungTen] = useState(false);
  const [ketQuaNhap, setKetQuaNhap] = useState<KetQuaNhapThietBiCntt | null>(null);
  const [ketQuaNhapLuu, setKetQuaNhapLuu] = useState<KetQuaNhapThietBiCntt | null>(null);
  if (ketQuaNhap && ketQuaNhap !== ketQuaNhapLuu) {
    setKetQuaNhapLuu(ketQuaNhap);
  }
  const ketQuaNhapHienThi = ketQuaNhap ?? ketQuaNhapLuu;
  const [dangTaiMauNhap, setDangTaiMauNhap] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const xuLyChonTepNhap = useCallback((picked: File | null | undefined) => {
    if (!picked) return;
    const lower = picked.name.toLowerCase();
    if (!lower.endsWith('.xlsx') && !lower.endsWith('.csv')) {
      setLoiTepNhap('Chỉ chấp nhận tệp định dạng .xlsx hoặc .csv.');
      return;
    }
    if (picked.size > MAX_THIET_BI_IMPORT_BYTES) {
      setLoiTepNhap('Tệp vượt quá dung lượng tối đa 5 MB.');
      return;
    }
    setLoiTepNhap(null);
    setTepNhap(picked);
    setKetQuaNhap(null);
  }, []);

  const namOptions = useMemo(() => taoDanhSachNam(), []);

  useEffect(() => {
    const t = setTimeout(() => {
      setTimKiem(timKiemInput.trim());
      setTrang(1);
    }, 220);
    return () => clearTimeout(t);
  }, [timKiemInput]);

  useEffect(() => {
    const t = setTimeout(() => {
      setTimKiemMuon(timKiemMuonInput.trim());
    }, 220);
    return () => clearTimeout(t);
  }, [timKiemMuonInput]);

  useEffect(() => {
    const onBeforePrint = () => setDangChuanBiIn(true);
    const onAfterPrint = () => setDangChuanBiIn(false);
    window.addEventListener('beforeprint', onBeforePrint);
    window.addEventListener('afterprint', onAfterPrint);
    return () => {
      window.removeEventListener('beforeprint', onBeforePrint);
      window.removeEventListener('afterprint', onAfterPrint);
    };
  }, []);

  const queryParams = useMemo(() => {
    const sp = new URLSearchParams();
    if (timKiem) sp.set('timKiem', timKiem);
    if (nhomThietBi) sp.set('nhomThietBi', nhomThietBi);
    if (tanSuatSuDung) sp.set('tanSuatSuDung', tanSuatSuDung);
    if (tinhTrang) sp.set('tinhTrang', tinhTrang);
    const qs = sp.toString();
    return qs ? `?${qs}` : '';
  }, [timKiem, nhomThietBi, tanSuatSuDung, tinhTrang]);

  const { data, isLoading, isPlaceholderData, isError, error, refetch } = useQuery<DanhSachThietBiCnttResponse>({
    queryKey: [...THIET_BI_CNTT_QUERY_KEY, timKiem, nhomThietBi, tanSuatSuDung, tinhTrang],
    queryFn: () => goiApi<DanhSachThietBiCnttResponse>(`/thiet-bi-cntt${queryParams}`),
    enabled: coQuyenXem,
    placeholderData: keepPreviousData,
  });

  const queryParamsMuon = useMemo(() => {
    const sp = new URLSearchParams();
    if (timKiemMuon) sp.set('timKiem', timKiemMuon);
    if (trangThaiMuon) sp.set('trangThai', trangThaiMuon);
    if (loaiHanMuon) sp.set('loaiHan', loaiHanMuon);
    if (thietBiLocMuonId) sp.set('thietBiId', thietBiLocMuonId);
    const qs = sp.toString();
    return qs ? `?${qs}` : '';
  }, [timKiemMuon, trangThaiMuon, loaiHanMuon, thietBiLocMuonId]);

  const {
    data: dataMuon,
    isLoading: isLoadingMuon,
    isPlaceholderData: isPlaceholderDataMuon,
    isError: isErrorMuon,
    error: errorMuon,
    refetch: refetchMuon,
  } = useQuery<DanhSachPhieuMuonThietBiCnttResponse>({
    queryKey: [
      ...PHIEU_MUON_QUERY_KEY,
      timKiemMuon,
      trangThaiMuon,
      loaiHanMuon,
      thietBiLocMuonId,
    ],
    queryFn: () =>
      goiApi<DanhSachPhieuMuonThietBiCnttResponse>(
        `/thiet-bi-cntt/cho-muon${queryParamsMuon}`,
      ),
    enabled: coQuyenXem && tabHienTai === 'CHO_MUON',
    placeholderData: keepPreviousData,
  });

  // Tải danh sách đầy đủ thiết bị (không áp bộ lọc) khi mở hộp thoại cho mượn
  const { data: dataThietBiToanBo } = useQuery<DanhSachThietBiCnttResponse>({
    queryKey: [...THIET_BI_CNTT_QUERY_KEY, '', '', '', ''],
    queryFn: () => goiApi<DanhSachThietBiCnttResponse>('/thiet-bi-cntt'),
    enabled: coQuyenXem && (moMuonFormDialog || Boolean(thietBiLocMuonId)),
    staleTime: 30_000,
  });

  const { data: danhSachKhoaPhong = [] } = useKhoaPhongListQuery({
    enabled: coQuyenQuanLy && moMuonFormDialog,
  });

  // Nhắc 1 lần khi mở trang nếu có phiếu cho mượn đã quá hạn thu hồi
  useEffect(() => {
    const soQuaHan = data?.thongKe?.soPhieuQuaHan ?? 0;
    if (soQuaHan > 0 && !daCanhBaoQuaHanRef.current) {
      daCanhBaoQuaHanRef.current = true;
      thongBao.canhBao(
        `Có ${dinhDangSo(soQuaHan)} phiếu đã quá hạn thu hồi thiết bị.`,
        {
          description: 'Chuyển sang mục Cho mượn để kiểm tra và xác nhận thu hồi.',
        },
      );
    }
  }, [data?.thongKe?.soPhieuQuaHan]);

  const canRevealSauTaiLanh = useHienSauTaiLanh(isLoading);

  const taoHoacSuaMutation = useMutation({
    mutationFn: async (payload: ThietBiCnttFormPayload) => {
      if (itemDangSua) {
        return goiApi<ThietBiPhongCnttItem>(`/thiet-bi-cntt/${itemDangSua.id}`, {
          method: 'PATCH',
          body: JSON.stringify(payload),
        });
      }
      return goiApi<ThietBiPhongCnttItem>('/thiet-bi-cntt', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    },
    onSuccess: () => {
      setLoiForm(null);
      setMoFormDialog(false);
      setItemDangSua(null);
      void queryClient.invalidateQueries({ queryKey: THIET_BI_CNTT_QUERY_KEY });
      thongBao.thanhCong(itemDangSua ? 'Đã cập nhật thiết bị CNTT.' : 'Đã thêm thiết bị CNTT.');
    },
    onError: (err) => {
      const msg =
        err instanceof ApiClientError
          ? err.message
          : 'Không thể lưu thiết bị.\nVui lòng thử lại.';
      setLoiForm(msg);
      thongBao.loi(msg);
    },
  });

  const xoaMutation = useMutation({
    mutationFn: async (id: string) =>
      goiApi<{ thanhCong: true; id: string }>(`/thiet-bi-cntt/${id}`, {
        method: 'DELETE',
      }),
    onSuccess: () => {
      const tenDaXoa = itemCanXoa?.tenThietBi.split('\n')[0] ?? 'thiết bị';
      setItemCanXoa(null);
      void queryClient.invalidateQueries({ queryKey: THIET_BI_CNTT_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: PHIEU_MUON_QUERY_KEY });
      thongBao.thanhCong(`Đã xóa "${tenDaXoa}" khỏi danh mục thiết bị CNTT.`);
    },
    onError: (err) => {
      thongBao.loiApi(err, 'Không thể xóa thiết bị.\nVui lòng thử lại.');
    },
  });

  const taoHoacSuaMuonMutation = useMutation({
    mutationFn: async (
      payload: TaoPhieuMuonFormPayload | CapNhatPhieuMuonFormPayload,
    ) => {
      if (phieuMuonDangSua) {
        return goiApi<PhieuMuonThietBiCnttItem>(
          `/thiet-bi-cntt/cho-muon/${phieuMuonDangSua.id}`,
          {
            method: 'PATCH',
            body: JSON.stringify(payload),
          },
        );
      }
      return goiApi<PhieuMuonThietBiCnttItem>('/thiet-bi-cntt/cho-muon', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    },
    onSuccess: (res) => {
      const dangSua = Boolean(phieuMuonDangSua);
      const tenNgan = res.tenThietBi.split('\n')[0] ?? res.tenThietBi;
      setLoiMuonForm(null);
      setMoMuonFormDialog(false);
      setPhieuMuonDangSua(null);
      setThietBiMacDinhChoMuonId(null);
      void queryClient.invalidateQueries({ queryKey: THIET_BI_CNTT_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: PHIEU_MUON_QUERY_KEY });
      if (dangSua) {
        thongBao.thanhCong('Đã lưu điều chỉnh phiếu cho mượn.', {
          description: `${tenNgan} · ${res.donViMuon}`,
        });
      } else {
        const hanMoTa = res.denNgay
          ? `Hẹn thu hồi ${dinhDangNgayIso(res.denNgay)}`
          : 'Hỗ trợ không kỳ hạn';
        thongBao.thanhCong('Đã lập phiếu bàn giao cho mượn.', {
          description: `${tenNgan} (SL ${dinhDangSo(res.soLuong)}) → ${res.donViMuon} · ${hanMoTa}`,
        });
      }
    },
    onError: (err) => {
      const msg =
        err instanceof ApiClientError
          ? err.message
          : 'Không thể lưu phiếu cho mượn.\nVui lòng thử lại.';
      setLoiMuonForm(msg);
      thongBao.loi(msg);
    },
  });

  const traThietBiMutation = useMutation({
    mutationFn: async ({
      id,
      payload,
    }: {
      id: string;
      payload: TraThietBiFormPayload;
    }) =>
      goiApi<KetQuaTraThietBiCntt>(`/thiet-bi-cntt/cho-muon/${id}/tra`, {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    onSuccess: (res) => {
      const tenNgan =
        res.phieuDaTra.tenThietBi.split('\n')[0] ?? res.phieuDaTra.tenThietBi;
      setLoiTraForm(null);
      setPhieuCanTra(null);
      void queryClient.invalidateQueries({ queryKey: THIET_BI_CNTT_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: PHIEU_MUON_QUERY_KEY });
      if (res.phieuConLai) {
        thongBao.thanhCong(
          `Đã thu hồi một phần (${dinhDangSo(res.phieuDaTra.soLuong)} thiết bị).`,
          {
            description: `Còn ${dinhDangSo(res.phieuConLai.soLuong)} thiết bị đang lưu hành tại ${res.phieuDaTra.donViMuon}.`,
          },
        );
      } else {
        const thoiLuong =
          res.phieuDaTra.soNgayDaMuon === 0
            ? 'Thu hồi trong ngày'
            : `Lưu hành ${dinhDangSo(res.phieuDaTra.soNgayDaMuon)} ngày`;
        thongBao.thanhCong('Đã xác nhận thu hồi thiết bị về kho.', {
          description: `${tenNgan} · ${thoiLuong}`,
        });
      }
    },
    onError: (err) => {
      const msg =
        err instanceof ApiClientError
          ? err.message
          : 'Không thể xác nhận trả thiết bị.\nVui lòng thử lại.';
      setLoiTraForm(msg);
      thongBao.loi(msg);
    },
  });

  const xoaPhieuMuonMutation = useMutation({
    mutationFn: async (id: string) =>
      goiApi<{ thanhCong: true; id: string }>(`/thiet-bi-cntt/cho-muon/${id}`, {
        method: 'DELETE',
      }),
    onSuccess: () => {
      const tenNgan =
        phieuCanXoa?.tenThietBi.split('\n')[0] ?? 'thiết bị';
      setPhieuCanXoa(null);
      void queryClient.invalidateQueries({ queryKey: THIET_BI_CNTT_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: PHIEU_MUON_QUERY_KEY });
      thongBao.thanhCong(`Đã xóa phiếu cho mượn "${tenNgan}".`);
    },
    onError: (err) => {
      thongBao.loiApi(err, 'Không thể xóa phiếu cho mượn.\nVui lòng thử lại.');
    },
  });

  const nhapFileMutation = useMutation({
    mutationFn: async ({ file, ghiDe }: { file: File; ghiDe: boolean }) => {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('ghiDeTrungTen', ghiDe ? 'true' : 'false');
      return goiApi<KetQuaNhapThietBiCntt>('/thiet-bi-cntt/nhap-file', {
        method: 'POST',
        body: formData,
      });
    },
    onSuccess: (res) => {
      setKetQuaNhap(res);
      void queryClient.invalidateQueries({ queryKey: THIET_BI_CNTT_QUERY_KEY });
      const chiTiet: string[] = [];
      if (res.daTaoMoi > 0) chiTiet.push(`Thêm ${dinhDangSo(res.daTaoMoi)}`);
      if (res.daCapNhat > 0) chiTiet.push(`Cập nhật ${dinhDangSo(res.daCapNhat)}`);
      if (res.boQua > 0) chiTiet.push(`Bỏ qua ${dinhDangSo(res.boQua)}`);
      if (res.daTaoMoi === 0 && res.daCapNhat === 0 && res.boQua > 0) {
        thongBao.canhBao(`Đã kiểm tra ${dinhDangSo(res.tongDong)} dòng thiết bị CNTT.`, {
          description: `Bỏ qua ${dinhDangSo(res.boQua)} dòng trùng tên hoặc không đổi.`,
        });
      } else {
        thongBao.thanhCong(`Đã xử lý ${dinhDangSo(res.tongDong)} dòng thiết bị CNTT.`, {
          description: chiTiet.length > 0 ? `${chiTiet.join(' · ')}.` : undefined,
        });
      }
    },
    onError: (err) => {
      thongBao.loiApi(
        err,
        'Không thể nhập tệp thiết bị.\nVui lòng kiểm tra định dạng .xlsx hoặc .csv.',
      );
    },
  });

  const nhomOptions = useMemo(
    () => [
      { value: '', label: 'Tất cả', triggerLabel: 'Nhóm' },
      ...Object.values(NHOM_THIET_BI_CNTT).map((val) => ({
        value: val,
        label: NHAN_NHOM_THIET_BI_CNTT[val],
      })),
    ],
    [],
  );

  const soBoLocThanhCongCu = [nhomThietBi, tanSuatSuDung].filter(Boolean).length;
  const soBoLocDangBat = soBoLocThanhCongCu + (tinhTrang ? 1 : 0);
  const dangCoBoLoc = Boolean(timKiemInput || soBoLocDangBat > 0);
  const danhSach = useMemo(() => data?.danhSach ?? [], [data?.danhSach]);
  const tongTrang = Math.max(1, Math.ceil(danhSach.length / kichThuocTrang));
  const trangHienTai = Math.min(trang, tongTrang);
  const danhSachHienThi = useMemo(
    () =>
      danhSach.slice(
        (trangHienTai - 1) * kichThuocTrang,
        trangHienTai * kichThuocTrang,
      ),
    [danhSach, kichThuocTrang, trangHienTai],
  );
  const hienThiMauIn = dangChuanBiIn;
  const thongKe = data?.thongKe;
  const thangStr = thangBaoCao.padStart(2, '0');

  function datLaiChiBoLoc() {
    setNhomThietBi('');
    setTanSuatSuDung('');
    setTinhTrang('');
    setTrang(1);
  }

  function datLaiBoLoc() {
    setTimKiemInput('');
    setTimKiem('');
    datLaiChiBoLoc();
  }

  const chipBoLoc: TableFilterChip[] = [];
  if (nhomThietBi) {
    const labelNhom = nhomOptions.find((o) => o.value === nhomThietBi)?.label ?? nhomThietBi;
    chipBoLoc.push({
      id: 'nhom',
      nhan: 'Nhóm',
      giaTri: labelNhom,
      mobileOnly: true,
      onRemove: () => {
        setNhomThietBi('');
        setTrang(1);
      },
    });
  }
  if (tanSuatSuDung) {
    const labelTanSuat =
      TAN_SUAT_FILTER_OPTIONS.find((o) => o.value === tanSuatSuDung)?.label ?? tanSuatSuDung;
    chipBoLoc.push({
      id: 'tan-suat',
      nhan: 'Tần suất',
      giaTri: labelTanSuat,
      mobileOnly: true,
      onRemove: () => {
        setTanSuatSuDung('');
        setTrang(1);
      },
    });
  }
  if (tinhTrang) {
    const labelTinhTrang =
      tinhTrang === 'binh_thuong'
        ? 'Hoạt động tốt'
        : tinhTrang === 'hong'
          ? 'Có hư hỏng'
          : tinhTrang === 'dang_muon'
            ? 'Đang cho mượn'
            : 'Cần kiểm kê';
    chipBoLoc.push({
      id: 'tinh-trang',
      nhan: 'Tình trạng',
      giaTri: labelTinhTrang,
      mobileOnly: true,
      onRemove: () => {
        setTinhTrang('');
        setTrang(1);
      },
    });
  }

  function moThemMoi() {
    setItemDangSua(null);
    setLoiForm(null);
    setMoFormDialog(true);
  }

  const moChinhSua = useCallback((item: ThietBiPhongCnttItem) => {
    setItemDangSua(item);
    setLoiForm(null);
    setMoFormDialog(true);
  }, []);

  const moChoMuonMoi = useCallback((thietBiId?: string | null) => {
    setPhieuMuonDangSua(null);
    setThietBiMacDinhChoMuonId(thietBiId ?? null);
    setLoiMuonForm(null);
    setMoMuonFormDialog(true);
  }, []);

  const moSuaPhieuMuon = useCallback((item: PhieuMuonThietBiCnttItem) => {
    setPhieuMuonDangSua(item);
    setThietBiMacDinhChoMuonId(null);
    setLoiMuonForm(null);
    setMoMuonFormDialog(true);
  }, []);

  const moXacNhanTraPhieu = useCallback((item: PhieuMuonThietBiCnttItem) => {
    setLoiTraForm(null);
    setPhieuCanTra(item);
  }, []);

  const moXemPhieuDangMuonCuaThietBi = useCallback((thietBiId: string) => {
    setThietBiLocMuonId(thietBiId);
    setTrangThaiMuon(TRANG_THAI_MUON_THIET_BI_CNTT.DANG_MUON);
    setLoaiHanMuon('');
    setTimKiemMuonInput('');
    setTimKiemMuon('');
    setTabHienTai('CHO_MUON');
  }, []);

  function datLaiBoLocMuon() {
    setTimKiemMuonInput('');
    setTimKiemMuon('');
    setTrangThaiMuon('');
    setLoaiHanMuon('');
    setThietBiLocMuonId('');
  }

  const danhSachThietBiChoForm = useMemo(
    () => dataThietBiToanBo?.danhSach ?? danhSach,
    [dataThietBiToanBo?.danhSach, danhSach],
  );

  const tenThietBiLocMuon = useMemo(() => {
    if (!thietBiLocMuonId) return null;
    const found = danhSachThietBiChoForm.find((tb) => tb.id === thietBiLocMuonId);
    return found ? (found.tenThietBi.split('\n')[0] ?? found.tenThietBi) : null;
  }, [danhSachThietBiChoForm, thietBiLocMuonId]);

  const soPhieuDangMuonHienThi =
    dataMuon?.thongKe?.soPhieuDangMuon ?? thongKe?.soPhieuDangMuon ?? 0;

  const gridLayout = useNocoGridLayout({
    storageKey: 'thiet-bi-cntt',
    defaultPinning: {
      left: [NOCO_INDEX_COLUMN_ID, 'tenThietBi'],
      right: ['thaoTac'],
    },
  });

  const columns = useMemo<ColumnDef<ThietBiPhongCnttItem>[]>(
    () => [
      createNocoIndexColumn<ThietBiPhongCnttItem>({
        selectable: false,
        getRowIndex: (item) => item.thuTu,
        getRowLabel: (item) => item.tenThietBi.split('\n')[0] ?? item.tenThietBi,
        onExpandRow: coQuyenQuanLy ? (item) => moChinhSua(item) : undefined,
        expandTooltip: 'Mở thông tin thiết bị',
      }),
      {
        accessorKey: 'tenThietBi',
        header: 'Tên thiết bị',
        size: 240,
        minSize: 160,
        meta: { headerLabel: 'Tên thiết bị' } satisfies NocoColumnMeta,
        cell: ({ row }) => (
          <div
            title={row.original.tenThietBi}
            className="w-full min-w-0 line-clamp-3 whitespace-pre-line font-medium leading-snug text-[var(--text-primary)] [overflow-wrap:anywhere]"
          >
            {row.original.tenThietBi}
          </div>
        ),
      },
      {
        accessorKey: 'model',
        header: 'Chủng loại',
        size: 196,
        minSize: 150,
        meta: { headerLabel: 'Chủng loại' } satisfies NocoColumnMeta,
        cell: ({ row }) =>
          row.original.model ? (
            <span
              className="w-full min-w-0 line-clamp-2 text-[length:var(--text-caption)] leading-snug text-[var(--text-primary)] [overflow-wrap:anywhere]"
              title={row.original.model}
            >
              {row.original.model}
            </span>
          ) : (
            <span className="text-[length:var(--text-caption)] text-[var(--text-primary)]">—</span>
          ),
      },
      {
        accessorKey: 'serialNumber',
        header: 'Số Serial',
        size: 148,
        minSize: 116,
        meta: { headerLabel: 'Số Serial' } satisfies NocoColumnMeta,
        cell: ({ row }) =>
          row.original.serialNumber ? (
            <span
              className="w-full min-w-0 truncate font-mono text-[length:var(--text-caption)] text-[var(--text-primary)] tabular-nums"
              title={row.original.serialNumber}
            >
              {row.original.serialNumber}
            </span>
          ) : (
            <span className="text-[length:var(--text-caption)] text-[var(--text-primary)]">—</span>
          ),
      },
      {
        accessorKey: 'hangSanXuat',
        header: 'Hãng sản xuất',
        size: 172,
        minSize: 136,
        meta: { headerLabel: 'Hãng sản xuất' } satisfies NocoColumnMeta,
        cell: ({ row }) =>
          row.original.hangSanXuat ? (
            <span
              className="w-full min-w-0 truncate text-[length:var(--text-caption)] text-[var(--text-primary)]"
              title={row.original.hangSanXuat}
            >
              {row.original.hangSanXuat}
            </span>
          ) : (
            <span className="text-[length:var(--text-caption)] text-[var(--text-primary)]">—</span>
          ),
      },
      {
        accessorKey: 'xuatXu',
        header: 'Xuất xứ',
        size: 128,
        minSize: 104,
        meta: { headerLabel: 'Xuất xứ' } satisfies NocoColumnMeta,
        cell: ({ row }) =>
          row.original.xuatXu ? (
            <span
              className="w-full min-w-0 truncate text-[length:var(--text-caption)] text-[var(--text-primary)]"
              title={row.original.xuatXu}
            >
              {row.original.xuatXu}
            </span>
          ) : (
            <span className="text-[length:var(--text-caption)] text-[var(--text-primary)]">—</span>
          ),
      },
      {
        accessorKey: 'namSanXuat',
        header: 'Năm sản xuất',
        size: 164,
        minSize: 132,
        meta: { align: 'center', headerLabel: 'Năm sản xuất' } satisfies NocoColumnMeta,
        cell: ({ row }) =>
          row.original.namSanXuat !== null ? (
            <span className="text-[length:var(--text-caption)] text-[var(--text-primary)] tabular-nums whitespace-nowrap">
              {row.original.namSanXuat}
            </span>
          ) : (
            <span className="text-[length:var(--text-caption)] text-[var(--text-primary)]">—</span>
          ),
      },
      {
        accessorKey: 'soLuongBanGiao',
        header: 'Số lượng bàn giao',
        size: 196,
        minSize: 160,
        meta: { align: 'center', headerLabel: 'Số lượng bàn giao' } satisfies NocoColumnMeta,
        cell: ({ row }) => (
          <span className="font-medium text-[var(--text-primary)] tabular-nums whitespace-nowrap">
            {dinhDangSo(row.original.soLuongBanGiao)}
          </span>
        ),
      },
      {
        accessorKey: 'soLuongThucTe',
        header: 'Số lượng thực tế',
        size: 184,
        minSize: 152,
        meta: { align: 'center', headerLabel: 'Số lượng thực tế' } satisfies NocoColumnMeta,
        cell: ({ row }) => {
          const item = row.original;
          const lech = coChenhLech(item);
          if (item.soLuongThucTe === null) {
            return (
              <span className="inline-flex shrink-0 items-center rounded-full bg-[var(--warning-soft)] px-2 py-0.5 text-[length:var(--text-caption)] font-normal text-[var(--warning)] whitespace-nowrap">
                Chưa kiểm kê
              </span>
            );
          }
          if (lech) {
            return (
              <span className="inline-flex shrink-0 items-center rounded-full bg-[var(--warning-soft)] px-2 py-0.5 text-[length:var(--text-caption)] font-normal text-[var(--warning)] tabular-nums whitespace-nowrap">
                {dinhDangSo(item.soLuongThucTe)}
              </span>
            );
          }
          return (
            <span className="text-[var(--text-primary)] tabular-nums whitespace-nowrap">
              {dinhDangSo(item.soLuongThucTe)}
            </span>
          );
        },
      },
      {
        accessorKey: 'soLuongHong',
        header: 'Số lượng hỏng',
        size: 168,
        minSize: 140,
        meta: { align: 'center', headerLabel: 'Số lượng hỏng' } satisfies NocoColumnMeta,
        cell: ({ row }) => {
          const hong = row.original.soLuongHong > 0;
          return hong ? (
            <span className="inline-flex shrink-0 items-center rounded-full bg-[var(--error-soft)] px-2 py-0.5 text-[length:var(--text-caption)] font-normal text-[var(--error)] tabular-nums whitespace-nowrap">
              {dinhDangSo(row.original.soLuongHong)}
            </span>
          ) : (
            <span className="text-[var(--text-primary)] tabular-nums">0</span>
          );
        },
      },
      {
        accessorKey: 'soLuongDangMuon',
        header: 'Đang cho mượn',
        size: 164,
        minSize: 136,
        meta: {
          align: 'center',
          headerLabel: 'Đang cho mượn',
          fieldType: 'status',
        } satisfies NocoColumnMeta,
        cell: ({ row }) => {
          const item = row.original;
          if (item.soLuongDangMuon <= 0) {
            return (
              <span className="text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-50">
                —
              </span>
            );
          }
          const coQuaHan = item.soPhieuQuaHan > 0;
          return (
            <button
              type="button"
              onClick={() => moXemPhieuDangMuonCuaThietBi(item.id)}
              title={
                coQuaHan
                  ? `Có ${dinhDangSo(item.soPhieuQuaHan)} phiếu quá hạn — nhấn để xem`
                  : 'Nhấn để xem danh sách đang mượn'
              }
              className={cn(
                'inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[length:var(--text-caption)] font-normal tabular-nums whitespace-nowrap transition-opacity duration-[var(--duration-fast)] hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]',
                coQuaHan
                  ? 'bg-[var(--error-soft)] text-[var(--error)]'
                  : 'bg-[var(--info-soft)] text-[var(--info)]',
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  'h-1.5 w-1.5 shrink-0 rounded-full',
                  coQuaHan ? 'bg-[var(--error)]' : 'bg-[var(--info)]',
                )}
              />
              {dinhDangSo(item.soLuongDangMuon)}
            </button>
          );
        },
      },
      {
        accessorKey: 'tanSuatSuDung',
        header: 'Tần suất sử dụng',
        size: 186,
        minSize: 152,
        meta: { headerLabel: 'Tần suất sử dụng' } satisfies NocoColumnMeta,
        cell: ({ row }) => {
          const ts = nhanVaMauTanSuat(row.original.tanSuatSuDung);
          return (
            <span
              className={cn(
                'inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-[length:var(--text-caption)] font-normal whitespace-nowrap',
                ts.className,
              )}
            >
              {ts.label}
            </span>
          );
        },
      },
      {
        accessorKey: 'nguoiPhuTrach',
        header: 'Người phụ trách quản lý',
        size: 224,
        minSize: 176,
        meta: { headerLabel: 'Người phụ trách quản lý' } satisfies NocoColumnMeta,
        cell: ({ row }) =>
          row.original.nguoiPhuTrach ? (
            <span
              className="w-full min-w-0 line-clamp-2 text-[length:var(--text-caption)] leading-snug text-[var(--text-primary)] [overflow-wrap:anywhere]"
              title={row.original.nguoiPhuTrach}
            >
              {row.original.nguoiPhuTrach}
            </span>
          ) : (
            <span className="text-[length:var(--text-caption)] text-[var(--text-primary)]">—</span>
          ),
      },
      {
        accessorKey: 'ghiChu',
        header: 'Ghi chú',
        size: 196,
        minSize: 120,
        meta: { headerLabel: 'Ghi chú' } satisfies NocoColumnMeta,
        cell: ({ row }) =>
          row.original.ghiChu ? (
            <p
              className="w-full min-w-0 line-clamp-3 whitespace-pre-line text-[length:var(--text-caption)] leading-relaxed text-[var(--text-primary)] [overflow-wrap:anywhere]"
              title={row.original.ghiChu}
            >
              {row.original.ghiChu}
            </p>
          ) : (
            <span className="text-[length:var(--text-caption)] text-[var(--text-primary)]">—</span>
          ),
      },
      ...(coQuyenQuanLy
        ? [
            {
              id: 'thaoTac',
              header: 'Thao tác',
              size: 144,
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
                const item = row.original;
                const tenNgan = item.tenThietBi.split('\n')[0] ?? item.tenThietBi;
                const hetKhaDung = item.soLuongKhaDung <= 0;
                return (
                  <div className="inline-flex items-center justify-end gap-1">
                    <TableActionIconButton
                      onClick={() => moChoMuonMoi(item.id)}
                      disabled={hetKhaDung}
                      nhan={`Bàn giao cho mượn ${tenNgan}`}
                      tooltip={
                        hetKhaDung ? 'Hết tồn khả dụng' : 'Bàn giao cho mượn'
                      }
                      tone="primary"
                      icon={<ArrowLeftRight className="h-3.5 w-3.5" aria-hidden="true" />}
                    />
                    <TableActionIconButton
                      onClick={() => moChinhSua(item)}
                      nhan={`Chỉnh sửa ${tenNgan}`}
                      tooltip="Chỉnh sửa"
                      tone="neutral"
                      icon={<Edit className="h-3.5 w-3.5" aria-hidden="true" />}
                    />
                    <TableActionIconButton
                      onClick={() => setItemCanXoa(item)}
                      nhan={`Xóa ${tenNgan}`}
                      tooltip="Xóa thiết bị"
                      tone="danger"
                      icon={<Trash2 className="h-3.5 w-3.5" aria-hidden="true" />}
                    />
                  </div>
                );
              },
            } as ColumnDef<ThietBiPhongCnttItem>,
          ]
        : []),
    ],
    [coQuyenQuanLy, moChinhSua, moChoMuonMoi, moXemPhieuDangMuonCuaThietBi],
  );

  const table = useReactTable({
    data: danhSachHienThi,
    columns,
    getRowId: (row) => row.id,
    columnResizeMode: 'onChange',
    defaultColumn: { minSize: 76, maxSize: 520 },
    state: {
      columnPinning: gridLayout.columnPinning,
      columnSizing: gridLayout.columnSizing,
      columnVisibility: gridLayout.columnVisibility,
    },
    onColumnPinningChange: gridLayout.setColumnPinning,
    onColumnSizingChange: gridLayout.setColumnSizing,
    onColumnVisibilityChange: gridLayout.setColumnVisibility,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
  });

  const columnSizingInfo = table.getState().columnSizingInfo;

  const noiDungBangThietBiJsx = useMemo(
    () =>
      !isMobile ? (
        /* Bảng hiển thị trên Desktop & Tablet */
        <NocoDataGrid
          key="thiet-bi-ready"
          table={table}
          rowHeight={gridLayout.rowHeight}
          onRowHeightChange={gridLayout.onRowHeightChange}
          hasLayoutChanges={gridLayout.hasLayoutChanges}
          onResetLayout={gridLayout.resetLayout}
          isPlaceholderData={isPlaceholderData}
          reveal={canRevealSauTaiLanh}
          ariaLabel="Danh sách thiết bị phòng CNTT"
          className="khong-in hidden min-h-0 md:flex md:flex-1 md:flex-col"
          scrollClassName="max-h-[calc(100dvh-320px)] lg:max-h-none"
          footer={
            <DataTablePagination
              trang={trangHienTai}
              tongTrang={tongTrang}
              onChuyenTrang={setTrang}
              kichThuocTrang={kichThuocTrang}
              onDoiKichThuocTrang={(size) => {
                setKichThuocTrang(size);
                setTrang(1);
              }}
            />
          }
        />
      ) : (
        /* Danh sách trong 1 khối thẻ trắng bo tròn lớn chuẩn Telegram 2026 (< 768px) */
        <div
          className={cn(
            'khong-in space-y-2.5 md:hidden transition-opacity duration-[var(--duration-fast)] ease-[var(--ease-out)]',
            canRevealSauTaiLanh && 'mac-content-reveal',
            isPlaceholderData && 'opacity-75',
          )}
        >
          <div className="tg-list-card">
            {danhSachHienThi.map((item) => {
              const lech = coChenhLech(item);
              const hong = item.soLuongHong > 0;
              const tenNgan = item.tenThietBi.split('\n')[0] ?? item.tenThietBi;
              const tenModel = [item.hangSanXuat, item.model].filter(Boolean).join(' · ');

              return (
                <article
                  key={item.id}
                  className="tg-list-row flex items-center gap-3.5 px-[var(--tg-row-px)] py-[var(--tg-row-py)]"
                >
                  <ThietBiCnttRowIcon
                    tenThietBi={tenNgan}
                    nhom={item.nhomThietBi}
                    className="h-9 w-9"
                  />

                  <div className="min-w-0 flex-1 space-y-1">
                    <h2
                      title={item.tenThietBi}
                      className="line-clamp-2 text-[length:var(--text-body)] font-semibold leading-snug text-[var(--text-primary)] [overflow-wrap:anywhere]"
                    >
                      {tenNgan}
                    </h2>

                    {(hong || lech || item.soLuongDangMuon > 0) ? (
                      <div className="flex flex-wrap items-center gap-1">
                        {item.soLuongDangMuon > 0 ? (
                          <button
                            type="button"
                            onClick={() => moXemPhieuDangMuonCuaThietBi(item.id)}
                            className={cn(
                              'inline-flex cursor-pointer items-center whitespace-nowrap rounded-full px-2 py-0.5 text-[length:var(--text-caption)] font-normal tabular-nums',
                              item.soPhieuQuaHan > 0
                                ? 'bg-[var(--error-soft)] text-[var(--error)]'
                                : 'bg-[var(--info-soft)] text-[var(--info)]',
                            )}
                          >
                            Mượn {dinhDangSo(item.soLuongDangMuon)}
                          </button>
                        ) : null}
                        {hong ? (
                          <span className="inline-flex items-center whitespace-nowrap rounded-full bg-[var(--error-soft)] px-2 py-0.5 text-[length:var(--text-caption)] font-normal text-[var(--error)] tabular-nums">
                            Hỏng {dinhDangSo(item.soLuongHong)}
                          </span>
                        ) : null}
                        {lech ? (
                          <span className="inline-flex items-center whitespace-nowrap rounded-full bg-[var(--warning-soft)] px-2 py-0.5 text-[length:var(--text-caption)] font-normal text-[var(--warning)]">
                            {item.soLuongThucTe === null ? 'Chưa kiểm kê' : 'Lệch SL'}
                          </span>
                        ) : null}
                      </div>
                    ) : null}

                    {tenModel ? (
                      <p
                        title={tenModel}
                        className="truncate text-[length:var(--text-caption)] leading-snug text-[var(--text-primary)] opacity-65"
                      >
                        {tenModel}
                      </p>
                    ) : null}

                    <p
                      title={
                        item.nguoiPhuTrach
                          ? `Thực tế: ${item.soLuongThucTe === null ? '—' : dinhDangSo(item.soLuongThucTe)}/${dinhDangSo(item.soLuongBanGiao)} | ${item.nguoiPhuTrach}`
                          : undefined
                      }
                      className="truncate text-[length:var(--text-label)] leading-snug tabular-nums text-[var(--text-primary)]"
                    >
                      <span className="opacity-75">Thực tế: </span>
                      <strong
                        className={cn(
                          'font-semibold',
                          hong
                            ? 'text-[var(--error)]'
                            : lech
                              ? 'text-[var(--warning)]'
                              : 'text-[var(--primary)]',
                        )}
                      >
                        {item.soLuongThucTe === null ? '—' : dinhDangSo(item.soLuongThucTe)}/
                        {dinhDangSo(item.soLuongBanGiao)}
                      </strong>
                      {item.nguoiPhuTrach ? (
                        <>
                          <span aria-hidden="true" className="mx-1.5 opacity-35">
                            |
                          </span>
                          <span className="opacity-75">{item.nguoiPhuTrach}</span>
                        </>
                      ) : null}
                    </p>
                  </div>

                  {coQuyenQuanLy ? (
                    <div className="-mr-2 flex shrink-0 items-center">
                      <button
                        type="button"
                        onClick={() => moChinhSua(item)}
                        aria-label={`Chỉnh sửa ${tenNgan}`}
                        className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full text-[var(--text-primary)] opacity-75 transition-[background-color,opacity,transform] duration-[var(--duration-fast)] active:scale-[0.92] active:bg-[var(--bg-subtle)] active:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)]"
                      >
                        <MobileRowEditSvg />
                      </button>
                      <button
                        type="button"
                        onClick={() => setItemCanXoa(item)}
                        aria-label={`Xóa ${tenNgan}`}
                        className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full text-[var(--error)] opacity-90 transition-[background-color,opacity,transform] duration-[var(--duration-fast)] active:scale-[0.92] active:bg-[var(--error-soft)] active:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--error)]"
                      >
                        <MobileRowDeleteSvg />
                      </button>
                    </div>
                  ) : null}
                </article>
              );
            })}
          </div>
          <DataTablePagination
            trang={trangHienTai}
            tongTrang={tongTrang}
            onChuyenTrang={setTrang}
            kichThuocTrang={kichThuocTrang}
            onDoiKichThuocTrang={(size) => {
              setKichThuocTrang(size);
              setTrang(1);
            }}
            flush
          />
        </div>
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      canRevealSauTaiLanh,
      coQuyenQuanLy,
      columnSizingInfo,
      columns,
      danhSachHienThi,
      gridLayout.columnPinning,
      gridLayout.columnSizing,
      gridLayout.columnVisibility,
      gridLayout.hasLayoutChanges,
      gridLayout.onRowHeightChange,
      gridLayout.resetLayout,
      gridLayout.rowHeight,
      isMobile,
      isPlaceholderData,
      kichThuocTrang,
      moChinhSua,
      moXemPhieuDangMuonCuaThietBi,
      table,
      tongTrang,
      trangHienTai,
    ],
  );

  async function xuLyTaiMauNhapCntt() {
    if (dangTaiMauNhap) return;
    setDangTaiMauNhap(true);
    try {
      const tenFile = await taiXuongFile(
        '/thiet-bi-cntt/mau-nhap',
        'mau-nhap-thiet-bi-cntt-qltsbv.xlsx',
      );
      thongBao.thanhCong('Đã tải tệp mẫu thiết bị CNTT.', { description: tenFile });
    } catch (err) {
      thongBao.loiApi(err, 'Không thể tải tệp mẫu thiết bị CNTT.\nVui lòng thử lại.');
    } finally {
      setDangTaiMauNhap(false);
    }
  }

  async function xuLyXuatPhieu(dinhDang: 'xlsx' | 'csv') {
    setDangXuat(dinhDang);
    try {
      const tenFile = `phieu-bao-cao-tai-san-phong-cntt-${thangStr}-${namBaoCao}.${dinhDang}`;
      await taiXuongFile(
        `/thiet-bi-cntt/xuat-phieu?dinhDang=${dinhDang}&thang=${encodeURIComponent(thangBaoCao)}&nam=${encodeURIComponent(namBaoCao)}`,
        tenFile,
      );
      thongBao.thanhCong('Đã xuất phiếu báo cáo thiết bị CNTT.', { description: tenFile });
    } catch (err) {
      thongBao.loiApi(err, 'Không thể xuất phiếu báo cáo.\nVui lòng thử lại.');
    } finally {
      setDangXuat(null);
    }
  }

  function xuLyInPhieu() {
    setDangChuanBiIn(true);
    setMoDialogXuat(false);
    setTimeout(() => {
      window.print();
    }, 150);
  }

  return (
    <div className="vung-in-ngang flex flex-col gap-3.5 lg:h-[calc(100dvh-84px)] lg:min-h-[540px]">
      {/* Mobile (< 1024px) tab Danh mục: Gom Tìm kiếm + Bộ lọc lên viên thuốc góc trên phải */}
      {tabHienTai === 'DANH_MUC' ? (
        <MobileTopPillActions>
          <MobileTopPillButton
            ariaLabel="Tìm kiếm thiết bị CNTT"
            onClick={moTimKiemHeader}
          >
            <Search className="h-[19px] w-[19px]" aria-hidden="true" />
          </MobileTopPillButton>
          <MobileTopPillButton
            ariaLabel="Bộ lọc thiết bị CNTT"
            active={moLocMobile || soBoLocDangBat > 0}
            badgeCount={soBoLocDangBat}
            onClick={() => setMoLocMobile(true)}
          >
            <Filter filled={soBoLocDangBat > 0} className="h-[19px] w-[19px]" aria-hidden="true" />
          </MobileTopPillButton>
        </MobileTopPillActions>
      ) : null}

      {/* Mobile (< 1024px): Nút FAB (+) tròn nổi tự chuyển theo tab hiện tại */}
      {coQuyenQuanLy ? (
        <MobileFloatingFab>
          <button
            type="button"
            aria-label={
              tabHienTai === 'CHO_MUON'
                ? 'Lập phiếu cho mượn thiết bị CNTT'
                : 'Thêm thiết bị CNTT mới'
            }
            onClick={() => {
              if (tabHienTai === 'CHO_MUON') {
                moChoMuonMoi(null);
              } else {
                moThemMoi();
              }
            }}
            className="tg-primary-fab inline-flex h-[52px] w-[52px] cursor-pointer items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
          >
            <Plus className="h-6 w-6" strokeWidth={2.2} aria-hidden="true" />
          </button>
        </MobileFloatingFab>
      ) : null}

      {/* Thanh tiêu đề thống nhất + 2 tab Danh mục | Cho mượn & nút thao tác */}
      <div className="khong-in flex min-h-9 shrink-0 flex-wrap items-center justify-between gap-x-3 gap-y-2.5">
        <div className="flex min-w-0 max-w-full flex-wrap items-center gap-x-3 gap-y-2">
          <h1
            title={TEN_TRANG.THIET_BI_CNTT}
            className="sr-only min-w-0 whitespace-nowrap text-[length:var(--text-page-title)] font-semibold leading-snug tracking-tight text-[var(--text-primary)] lg:not-sr-only"
          >
            {TEN_TRANG.THIET_BI_CNTT}
          </h1>
          <MacSegmentedControl<TabThietBiCntt>
            vaiTro="tablist"
            nhanAria="Chuyển mục quản lý thiết bị Phòng CNTT"
            cuonNgang
            className="max-w-full"
            giaTri={tabHienTai}
            onChange={setTabHienTai}
            danhSach={[
              { giaTri: 'DANH_MUC', nhan: 'Danh mục' },
              {
                giaTri: 'CHO_MUON',
                nhan:
                  soPhieuDangMuonHienThi > 0
                    ? `Cho mượn (${dinhDangSo(soPhieuDangMuonHienThi)})`
                    : 'Cho mượn',
              },
            ]}
          />
        </div>

        <div className="hidden flex-wrap items-center justify-end gap-1.5 sm:gap-2 md:flex">
          {tabHienTai === 'DANH_MUC' ? (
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
                  {coQuyenQuanLy ? (
                    <>
                      <DropdownMenuItem
                        onSelect={() => {
                          setTepNhap(null);
                          setKetQuaNhap(null);
                          setGhiDeTrungTen(false);
                          setMoDialogNhap(true);
                        }}
                      >
                        <Upload className="h-4 w-4 shrink-0 text-[var(--text-primary)]" aria-hidden="true" />
                        Nhập dữ liệu
                      </DropdownMenuItem>
                      <DropdownMenuItem onSelect={() => setMoDialogXuat(true)}>
                        <Download className="h-4 w-4 shrink-0 text-[var(--text-primary)]" aria-hidden="true" />
                        Xuất báo cáo
                      </DropdownMenuItem>
                    </>
                  ) : laCheDoHienKhoa ? (
                    <>
                      <DropdownMenuItem
                        onSelect={() =>
                          baoCaoThieuQuyen(
                            MA_QUYEN.THIET_BI_CNTT_QUAN_LY,
                            'Nhập danh mục thiết bị CNTT từ Excel / CSV',
                          )
                        }
                        className="text-[var(--text-primary)]"
                      >
                        <Lock className="h-4 w-4 shrink-0 text-[var(--text-primary)]" aria-hidden="true" />
                        Nhập dữ liệu (chưa có quyền)
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onSelect={() =>
                          baoCaoThieuQuyen(
                            MA_QUYEN.THIET_BI_CNTT_QUAN_LY,
                            'Xuất phiếu báo cáo thiết bị CNTT',
                          )
                        }
                        className="text-[var(--text-primary)]"
                      >
                        <Lock className="h-4 w-4 shrink-0 text-[var(--text-primary)]" aria-hidden="true" />
                        Xuất báo cáo (chưa có quyền)
                      </DropdownMenuItem>
                    </>
                  ) : null}
                  <DropdownMenuItem onSelect={xuLyInPhieu}>
                    <Printer className="h-4 w-4 shrink-0 text-[var(--text-primary)]" aria-hidden="true" />
                    In phiếu
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              <ChucNangTheoQuyen
                quyen={MA_QUYEN.THIET_BI_CNTT_QUAN_LY}
                tenChucNang="Thêm thiết bị CNTT mới"
                nhanKhiKhoa="Thêm thiết bị"
                classNameNutKhoa="shrink-0 rounded-full"
              >
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  className="shrink-0 rounded-full"
                  onClick={moThemMoi}
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="sm:hidden">Thêm</span>
                  <span className="hidden sm:inline">Thêm thiết bị</span>
                </Button>
              </ChucNangTheoQuyen>
            </>
          ) : (
            <ChucNangTheoQuyen
              quyen={MA_QUYEN.THIET_BI_CNTT_QUAN_LY}
              tenChucNang="Lập phiếu bàn giao cho mượn thiết bị CNTT"
              nhanKhiKhoa="Lập phiếu mượn"
              classNameNutKhoa="shrink-0 rounded-full"
            >
              <Button
                type="button"
                variant="primary"
                size="sm"
                className="shrink-0 rounded-full"
                onClick={() => moChoMuonMoi(null)}
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Lập phiếu mượn</span>
              </Button>
            </ChucNangTheoQuyen>
          )}
        </div>
      </div>

      <MacTabStage<TabThietBiCntt>
        activeKey={tabHienTai}
        order={THU_TU_TAB}
        keepAliveKeys={THU_TU_TAB}
        fillHeight
        panelRole="tabpanel"
        panelClassName="gap-3.5"
        renderPanel={(panelTab, { isActive }) => {
          if (panelTab === 'CHO_MUON') {
            return (
              <ThietBiCnttMuonPanel
                isActive={isActive}
                data={dataMuon}
                isLoading={isLoadingMuon}
                isPlaceholderData={isPlaceholderDataMuon}
                isError={isErrorMuon}
                error={errorMuon}
                onRefetch={() => {
                  void refetchMuon();
                }}
                coQuyenQuanLy={coQuyenQuanLy}
                timKiemInput={timKiemMuonInput}
                onTimKiemInputChange={setTimKiemMuonInput}
                trangThai={trangThaiMuon}
                onTrangThaiChange={setTrangThaiMuon}
                loaiHan={loaiHanMuon}
                onLoaiHanChange={setLoaiHanMuon}
                thietBiLocId={thietBiLocMuonId}
                tenThietBiLoc={tenThietBiLocMuon}
                onXoaLocThietBi={() => setThietBiLocMuonId('')}
                onDatLaiBoLoc={datLaiBoLocMuon}
                onMoChoMuon={() => moChoMuonMoi(null)}
                onMoChiTiet={setPhieuXemChiTiet}
                onMoChinhSua={moSuaPhieuMuon}
                onMoXacNhanTra={moXacNhanTraPhieu}
                onChonXoa={setPhieuCanXoa}
              />
            );
          }

          return (
            <>
              {/* Mobile: 1 dòng tóm tắt gọn + nút Thao tác phụ (Nhập / Xuất / In) */}
              <div className="khong-in flex items-center justify-between gap-2 px-1 text-[length:var(--text-caption)] tabular-nums text-[var(--text-primary)] md:hidden">
                <span className="font-medium opacity-75">
                  {thongKe ? `${dinhDangSo(thongKe.tongDanhMuc)} mục thiết bị` : 'Danh mục thiết bị'}
                </span>
                <div className="flex shrink-0 items-center gap-2">
                  {soBoLocDangBat > 0 ? (
                    <button
                      type="button"
                      onClick={datLaiChiBoLoc}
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
                      {coQuyenQuanLy ? (
                        <>
                          <DropdownMenuItem
                            onSelect={() => {
                              setTepNhap(null);
                              setLoiTepNhap(null);
                              setKetQuaNhap(null);
                              setGhiDeTrungTen(false);
                              setMoDialogNhap(true);
                            }}
                          >
                            <Upload className="h-4 w-4 shrink-0 text-[var(--text-primary)]" aria-hidden="true" />
                            Nhập dữ liệu
                          </DropdownMenuItem>
                          <DropdownMenuItem onSelect={() => setMoDialogXuat(true)}>
                            <Download className="h-4 w-4 shrink-0 text-[var(--text-primary)]" aria-hidden="true" />
                            Xuất báo cáo
                          </DropdownMenuItem>
                        </>
                      ) : null}
                      <DropdownMenuItem onSelect={xuLyInPhieu}>
                        <Printer className="h-4 w-4 shrink-0 text-[var(--text-primary)]" aria-hidden="true" />
                        In phiếu
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>

              {/* 4 KPI Cards — hiển thị trên Tablet & Desktop, nhấn để lọc nhanh */}
      <div className="khong-in hidden shrink-0 grid-cols-2 gap-3 md:grid lg:grid-cols-4">
        <button
          type="button"
          onClick={() => {
            setTinhTrang('');
            setTrang(1);
          }}
          aria-pressed={tinhTrang === ''}
          aria-label="Hiển thị tất cả mục thiết bị"
          className="apple-store-card flex min-h-[88px] min-w-0 flex-col justify-between overflow-hidden px-4 py-3.5 text-left cursor-pointer"
        >
          <span className="flex min-w-0 items-center justify-between gap-2 text-[length:var(--text-caption)] font-medium text-[var(--text-primary)]">
            <span className="min-w-0 truncate">Tổng mục thiết bị</span>
            {tinhTrang === '' ? (
              <span
                aria-hidden="true"
                className="h-2 w-2 shrink-0 rounded-full bg-[var(--primary-solid)]"
              />
            ) : null}
          </span>
          <span className="mt-1.5 block truncate text-[length:var(--text-page-title)] font-semibold tracking-tight text-[var(--text-primary)] tabular-nums">
            {thongKe ? (
              dinhDangSo(thongKe.tongDanhMuc)
            ) : isLoading ? (
              <span className="flex h-[36px] items-center">
                <Skeleton className="h-7 w-14 rounded-[var(--radius-6)]" />
              </span>
            ) : (
              '—'
            )}
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            setTinhTrang(tinhTrang === 'binh_thuong' ? '' : 'binh_thuong');
            setTrang(1);
          }}
          aria-pressed={tinhTrang === 'binh_thuong'}
          aria-label="Lọc mục đủ số lượng và hoạt động tốt"
          className="apple-store-card flex min-h-[88px] min-w-0 flex-col justify-between overflow-hidden px-4 py-3.5 text-left cursor-pointer"
        >
          <span className="flex min-w-0 items-center justify-between gap-2 text-[length:var(--text-caption)] font-medium text-[var(--text-primary)]">
            <span className="min-w-0 truncate" title="Đủ số lượng · Hoạt động tốt (Thực tế / Bàn giao)">
              Đủ số lượng
            </span>
            {tinhTrang === 'binh_thuong' ? (
              <span
                aria-hidden="true"
                className="h-2 w-2 shrink-0 rounded-full bg-[var(--success)]"
              />
            ) : null}
          </span>
          <span className="mt-1.5 flex min-w-0 items-baseline gap-x-1.5 text-[length:var(--text-page-title)] font-semibold tracking-tight text-[var(--text-primary)] tabular-nums">
            {thongKe ? (
              <>
                <span className="shrink-0">{dinhDangSo(thongKe.tongSoLuongThucTe)}</span>
                <span className="min-w-0 truncate whitespace-nowrap text-[length:var(--text-label)] font-medium text-[var(--text-primary)]">
                  / {dinhDangSo(thongKe.tongSoLuongBanGiao)}
                </span>
              </>
            ) : isLoading ? (
              <span className="flex h-[36px] items-center">
                <Skeleton className="h-7 w-24 rounded-[var(--radius-6)]" />
              </span>
            ) : (
              <span className="shrink-0">—</span>
            )}
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            setTinhTrang(tinhTrang === 'hong' ? '' : 'hong');
            setTrang(1);
          }}
          aria-pressed={tinhTrang === 'hong'}
          aria-label="Lọc mục có thiết bị hư hỏng"
          className="apple-store-card flex min-h-[88px] min-w-0 flex-col justify-between overflow-hidden px-4 py-3.5 text-left cursor-pointer"
        >
          <span className="flex min-w-0 items-center justify-between gap-2 text-[length:var(--text-caption)] font-medium text-[var(--text-primary)]">
            <span className="min-w-0 truncate">Mục có hư hỏng</span>
            {tinhTrang === 'hong' ? (
              <span
                aria-hidden="true"
                className="h-2 w-2 shrink-0 rounded-full bg-[var(--error)]"
              />
            ) : null}
          </span>
          <span className="mt-1.5 flex min-w-0 items-baseline gap-x-1.5">
            {thongKe ? (
              <>
                <span
                  className={cn(
                    'shrink-0 text-[length:var(--text-page-title)] font-semibold tracking-tight tabular-nums',
                    thongKe.soMucHong > 0
                      ? 'text-[var(--error)]'
                      : 'text-[var(--text-primary)]',
                  )}
                >
                  {dinhDangSo(thongKe.soMucHong)}
                </span>
                {thongKe.tongSoLuongHong !== thongKe.soMucHong ? (
                  <span className="min-w-0 truncate text-[length:var(--text-caption)] text-[var(--text-primary)] tabular-nums">
                    ({dinhDangSo(thongKe.tongSoLuongHong)} thiết bị)
                  </span>
                ) : null}
              </>
            ) : isLoading ? (
              <span className="flex h-[36px] items-center">
                <Skeleton className="h-7 w-12 rounded-[var(--radius-6)]" />
              </span>
            ) : (
              <span className="shrink-0 text-[length:var(--text-page-title)] font-semibold tracking-tight tabular-nums text-[var(--text-primary)]">
                —
              </span>
            )}
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            setTinhTrang(tinhTrang === 'chenh_lech' ? '' : 'chenh_lech');
            setTrang(1);
          }}
          aria-pressed={tinhTrang === 'chenh_lech'}
          aria-label="Lọc mục lệch số lượng hoặc chưa kiểm kê"
          className="apple-store-card flex min-h-[88px] min-w-0 flex-col justify-between overflow-hidden px-4 py-3.5 text-left cursor-pointer"
        >
          <span className="flex min-w-0 items-center justify-between gap-2 text-[length:var(--text-caption)] font-medium text-[var(--text-primary)]">
            <span className="min-w-0 truncate">Cần kiểm kê</span>
            {tinhTrang === 'chenh_lech' ? (
              <span
                aria-hidden="true"
                className="h-2 w-2 shrink-0 rounded-full bg-[var(--warning)]"
              />
            ) : null}
          </span>
          <span
            className={cn(
              'mt-1.5 block truncate text-[length:var(--text-page-title)] font-semibold tracking-tight tabular-nums',
              (thongKe?.soMucChenhLech ?? 0) > 0
                ? 'text-[var(--warning)]'
                : 'text-[var(--text-primary)]',
            )}
          >
            {thongKe ? (
              dinhDangSo(thongKe.soMucChenhLech)
            ) : isLoading ? (
              <span className="flex h-[36px] items-center">
                <Skeleton className="h-7 w-12 rounded-[var(--radius-6)]" />
              </span>
            ) : (
              '—'
            )}
          </span>
        </button>
      </div>

      {/* Thanh công cụ tìm kiếm & 2 bộ lọc thực tế — ẩn thanh trên mobile vì đã gom lên viên thuốc đỉnh phải, giữ Portal Bộ lọc */}
      <TableToolbar
        className="hidden md:block"
        search={
          <MacSearchInput
            value={timKiemInput}
            onValueChange={setTimKiemInput}
            onClear={() => {
              setTimKiemInput('');
              setTimKiem('');
            }}
            className="min-w-0 flex-1 sm:flex-none"
            placeholder="Tìm tên thiết bị, chủng loại, hãng, số Serial..."
            aria-label="Tìm kiếm thiết bị CNTT"
          />
        }
        filter={
          <>
            {soBoLocDangBat > 0 ? (
              <TableClearFilterButton onClick={datLaiChiBoLoc} />
            ) : null}
            <TableFilterButton
              title="Bộ lọc thiết bị CNTT"
              mobileTitle="Bộ lọc"
              open={moLocMobile}
              onOpenChange={setMoLocMobile}
              activeCount={soBoLocDangBat}
              onReset={datLaiChiBoLoc}
            >
              <div className="space-y-3">
                <TableFilterField label="Tình trạng">
                  <MacSelect
                    size="md"
                    searchable={false}
                    value={tinhTrang}
                    onChange={(val) => {
                      setTinhTrang(
                        val as '' | 'binh_thuong' | 'hong' | 'chenh_lech' | 'dang_muon',
                      );
                      setTrang(1);
                    }}
                    options={[
                      { value: '', label: 'Tất cả', triggerLabel: 'Tình trạng' },
                      { value: 'binh_thuong', label: 'Hoạt động tốt' },
                      { value: 'dang_muon', label: 'Đang cho mượn' },
                      { value: 'hong', label: 'Có hư hỏng' },
                      { value: 'chenh_lech', label: 'Cần kiểm kê' },
                    ]}
                    ariaLabel="Lọc theo tình trạng"
                    className="w-full"
                  />
                </TableFilterField>
                <TableFilterField label="Nhóm thiết bị">
                  <MacSelect
                    size="md"
                    value={nhomThietBi}
                    onChange={(val) => {
                      setNhomThietBi(val);
                      setTrang(1);
                    }}
                    options={nhomOptions}
                    ariaLabel="Lọc theo nhóm thiết bị"
                    className="w-full"
                  />
                </TableFilterField>
                <TableFilterField label="Tần suất sử dụng">
                  <MacSelect
                    size="md"
                    value={tanSuatSuDung}
                    onChange={(val) => {
                      setTanSuatSuDung(val);
                      setTrang(1);
                    }}
                    options={TAN_SUAT_FILTER_OPTIONS}
                    ariaLabel="Lọc theo tần suất sử dụng"
                    className="w-full"
                  />
                </TableFilterField>
              </div>
            </TableFilterButton>
          </>
        }
        chips={chipBoLoc}
        onResetFilters={datLaiChiBoLoc}
      />

      {/* Trạng thái tải / lỗi / trống */}
      {isLoading ? (
        <ThietBiCnttListSkeleton
          columnVisibility={gridLayout.columnVisibility}
          columnPinning={gridLayout.columnPinning}
          columnSizing={gridLayout.columnSizing}
          rowHeight={gridLayout.rowHeight}
          coQuyenQuanLy={coQuyenQuanLy}
        />
      ) : isError ? (
        <ErrorState
          tieuDe="Chưa tải được danh mục thiết bị CNTT"
          thongDiep={
            error instanceof ApiClientError
              ? error.message
              : 'Hệ thống tạm thời chưa phản hồi.\nNhấn "Thử lại" để tải lại dữ liệu.'
          }
          onThuLai={() => {
            void refetch();
          }}
        />
      ) : danhSach.length === 0 ? (
        <EmptyState
          minhHoa={dangCoBoLoc ? 'bo-loc/thiet-bi' : 'trang-thai/thiet-bi'}
          tieuDe={dangCoBoLoc ? 'Không tìm thấy thiết bị phù hợp' : 'Chưa có thiết bị'}
          moTa={
            dangCoBoLoc
              ? 'Thử đổi từ khóa hoặc nhấn "Đặt lại" để xem toàn bộ danh sách.'
              : 'Thêm thiết bị hoặc nhập từ tệp Excel / CSV.'
          }
          hanhDong={
            dangCoBoLoc ? (
              <TableClearFilterButton variant="control" onClick={datLaiBoLoc} />
            ) : coQuyenQuanLy ? (
              <Button type="button" variant="outline" size="sm" onClick={moThemMoi}>
                <Plus className="h-3.5 w-3.5" />
                Thêm thiết bị
              </Button>
            ) : undefined
          }
        />
      ) : (
        <>
          {noiDungBangThietBiJsx}

          {/* Mẫu in chuẩn A4 ngang: PHIẾU BÁO CÁO TÌNH TRẠNG TÀI SẢN */}
          {hienThiMauIn ? (
          <section className="chi-hien-khi-in" aria-label="Bản in Phiếu báo cáo tình trạng tài sản">
            <div className="mb-3">
              <p className="text-[length:var(--text-caption)] font-medium uppercase">Bệnh viện Đại học Nam Cần Thơ</p>
              <p className="text-[length:var(--text-caption)] italic">
                168, đường song hành QL 1A, KDC Hồng Loan, Phường Cái Răng, TP. Cần Thơ
              </p>
              <h2 className="mt-2 text-center text-[length:var(--text-subheading)] font-semibold uppercase">
                Phiếu báo cáo tình trạng tài sản tháng {thangStr}/{namBaoCao}
              </h2>
              <p className="text-center text-[length:var(--text-caption)] italic">Số phiếu: ...............................</p>
              <p className="mt-2 text-[length:var(--text-caption)] font-medium uppercase">
                Đơn vị báo cáo: Phòng Công nghệ thông tin
              </p>
            </div>

            <div className="khung-bang-in">
              <table>
                <thead>
                  <tr>
                    <th colSpan={8} style={{ textAlign: 'center' }}>
                      Phòng QTTB - VTYT nhập
                    </th>
                    <th colSpan={5} style={{ textAlign: 'center' }}>
                      Đơn vị sử dụng nhập
                    </th>
                  </tr>
                  <tr>
                    <th style={{ textAlign: 'center' }}>STT</th>
                    <th>Tên thiết bị y tế</th>
                    <th>Chủng loại (Model)</th>
                    <th>Số Serial</th>
                    <th>Hãng sản xuất</th>
                    <th>Xuất xứ</th>
                    <th style={{ textAlign: 'center' }}>Năm sản xuất</th>
                    <th style={{ textAlign: 'center' }}>Số lượng bàn giao</th>
                    <th style={{ textAlign: 'center' }}>Số lượng thực tế</th>
                    <th style={{ textAlign: 'center' }}>Số lượng hỏng</th>
                    <th>Tần suất sử dụng</th>
                    <th>Người phụ trách quản lý</th>
                    <th>Ghi chú</th>
                  </tr>
                </thead>
                <tbody>
                  {danhSach.map((item, idx) => (
                    <tr key={item.id}>
                      <td style={{ textAlign: 'center' }}>{dinhDangSo(idx + 1)}</td>
                      <td style={{ whiteSpace: 'pre-line' }}>{item.tenThietBi}</td>
                      <td>{item.model ?? ''}</td>
                      <td>{item.serialNumber ?? ''}</td>
                      <td>{item.hangSanXuat ?? ''}</td>
                      <td>{item.xuatXu ?? ''}</td>
                      <td style={{ textAlign: 'center' }}>{item.namSanXuat ?? ''}</td>
                      <td style={{ textAlign: 'center' }}>{dinhDangSo(item.soLuongBanGiao)}</td>
                      <td style={{ textAlign: 'center' }}>
                        {item.soLuongThucTe !== null ? dinhDangSo(item.soLuongThucTe) : ''}
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        {item.soLuongThucTe === null && item.soLuongHong === 0
                          ? ''
                          : dinhDangSo(item.soLuongHong)}
                      </td>
                      <td>
                        {item.tanSuatSuDung ? NHAN_TAN_SUAT_SU_DUNG[item.tanSuatSuDung] : ''}
                      </td>
                      <td>{item.nguoiPhuTrach ?? ''}</td>
                      <td style={{ whiteSpace: 'pre-line' }}>{item.ghiChu ?? ''}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="khoi-tranh-cat-in mt-6 border-0 p-0">
              <div className="flex justify-end pr-6 text-[length:var(--text-caption)] italic">
                Cần Thơ, ngày ...... tháng ...... năm {namBaoCao}
              </div>
              <div className="mt-2 grid grid-cols-2 text-center text-[length:var(--text-caption)] font-medium">
                <div>
                  <p>Trưởng/ Phó đơn vị</p>
                  <p className="mt-14 font-normal italic">(Ký, ghi rõ họ tên)</p>
                </div>
                <div>
                  <p>Người lập</p>
                  <p className="mt-14 font-normal italic">(Ký, ghi rõ họ tên)</p>
                </div>
              </div>
            </div>
          </section>
          ) : null}
        </>
      )}
            </>
          );
        }}
      />

      {/* Dialog Thêm / Sửa thiết bị */}
      <ThietBiCnttFormDialog
        open={moFormDialog}
        onOpenChange={(nextOpen) => {
          setMoFormDialog(nextOpen);
          if (!nextOpen) {
            setItemDangSua(null);
            setLoiForm(null);
          }
        }}
        itemDangSua={itemDangSua}
        dangLuu={taoHoacSuaMutation.isPending}
        loiMayChu={loiForm}
        onSubmit={(payload) => {
          void taoHoacSuaMutation.mutateAsync(payload);
        }}
      />

      {/* Dialog Lập / Chỉnh sửa phiếu cho mượn */}
      <ThietBiCnttMuonFormDialog
        open={moMuonFormDialog}
        onOpenChange={(nextOpen) => {
          setMoMuonFormDialog(nextOpen);
          if (!nextOpen) {
            setPhieuMuonDangSua(null);
            setThietBiMacDinhChoMuonId(null);
            setLoiMuonForm(null);
          }
        }}
        phieuDangSua={phieuMuonDangSua}
        thietBiMacDinhId={thietBiMacDinhChoMuonId}
        danhSachThietBi={danhSachThietBiChoForm}
        danhSachKhoaPhong={danhSachKhoaPhong}
        dangLuu={taoHoacSuaMuonMutation.isPending}
        loiMayChu={loiMuonForm}
        onSubmit={(payload) => {
          void taoHoacSuaMuonMutation.mutateAsync(payload);
        }}
      />

      {/* Dialog Hồ sơ chi tiết phiếu cho mượn */}
      <ThietBiCnttMuonDetailDialog
        open={Boolean(phieuXemChiTiet)}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) setPhieuXemChiTiet(null);
        }}
        phieu={phieuXemChiTiet}
        coQuyenQuanLy={coQuyenQuanLy}
        onThuHoi={moXacNhanTraPhieu}
        onDieuChinh={moSuaPhieuMuon}
        onXoa={setPhieuCanXoa}
      />

      {/* Dialog Xác nhận thu hồi thiết bị */}
      <ThietBiCnttTraDialog
        open={Boolean(phieuCanTra)}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) {
            setPhieuCanTra(null);
            setLoiTraForm(null);
          }
        }}
        phieu={phieuCanTra}
        dangLuu={traThietBiMutation.isPending}
        loiMayChu={loiTraForm}
        onSubmit={(payload) => {
          if (!phieuCanTra) return;
          void traThietBiMutation.mutateAsync({ id: phieuCanTra.id, payload });
        }}
      />

      {/* Dialog Xuất phiếu báo cáo định kỳ */}
      <Dialog open={moDialogXuat} onOpenChange={setMoDialogXuat}>
        <DialogContent
          khongTruotPhai
          cheDoMobile="center"
          className="max-w-[var(--popup-w-form-sm)] p-5 sm:p-7"
        >
          <DialogHeader className="mb-5 grid grid-cols-[48px_minmax(0,1fr)] items-center gap-x-3 gap-y-2.5 pr-0 sm:mb-6 sm:grid-cols-[56px_minmax(0,1fr)] sm:gap-x-3.5 sm:gap-y-0.5">
            <AppDialogIcon
              icon="xac-nhan-ban-giao"
              className="!h-12 !w-12 rounded-[var(--radius-item)] sm:row-span-2 sm:!h-14 sm:!w-14 sm:rounded-[var(--radius-8)]"
            />
            <DialogTitle className="pr-9 text-[length:var(--text-otp)] leading-[1.28] tracking-[-0.02em] sm:pr-10 sm:text-[length:var(--popup-title-size)]">
              Xuất phiếu báo cáo
            </DialogTitle>
            <DialogDescription className="col-span-2 text-[length:var(--text-body)] font-normal leading-[1.45] opacity-80 sm:col-span-1 sm:col-start-2">
              Kỳ báo cáo tháng {thangStr}/{namBaoCao} — Phòng CNTT
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-3">
              <FormField nhan="Tháng">
                <MacSelect
                  value={thangBaoCao}
                  onChange={setThangBaoCao}
                  options={THANG_OPTIONS}
                  ariaLabel="Tháng báo cáo"
                  className="w-full"
                />
              </FormField>
              <FormField nhan="Năm">
                <MacSelect
                  value={namBaoCao}
                  onChange={setNamBaoCao}
                  options={namOptions}
                  ariaLabel="Năm báo cáo"
                  className="w-full"
                />
              </FormField>
            </div>

            <div className="space-y-3">
              <Button
                type="button"
                variant="primary"
                size="lg"
                className="w-full justify-center"
                dangTai={dangXuat === 'xlsx'}
                disabled={dangXuat !== null}
                onClick={() => {
                  void xuLyXuatPhieu('xlsx');
                }}
              >
                <FileSpreadsheet className="h-[var(--icon-lg)] w-[var(--icon-lg)]" aria-hidden="true" />
                Xuất Excel
              </Button>

              <Button
                type="button"
                variant="outline"
                size="lg"
                className="w-full justify-center font-medium"
                dangTai={dangXuat === 'csv'}
                disabled={dangXuat !== null}
                onClick={() => {
                  void xuLyXuatPhieu('csv');
                }}
              >
                <Download className="h-[var(--icon-lg)] w-[var(--icon-lg)]" aria-hidden="true" />
                Xuất CSV
              </Button>

              <Button
                type="button"
                variant="outline"
                size="lg"
                className="w-full justify-center font-medium"
                disabled={dangXuat !== null}
                onClick={xuLyInPhieu}
              >
                <Printer className="h-[var(--icon-lg)] w-[var(--icon-lg)]" aria-hidden="true" />
                In phiếu ({thangStr}/{namBaoCao})
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Dialog Nhập file Excel / CSV */}
      <Dialog
        open={moDialogNhap}
        onOpenChange={(nextOpen) => {
          if (nhapFileMutation.isPending) return;
          setMoDialogNhap(nextOpen);
          if (!nextOpen) setDangKeoThaNhap(false);
        }}
      >
        <DialogContent
          khongTruotPhai
          className="relative flex max-w-[var(--dialog-max-w)] flex-col overflow-hidden p-0"
        >
          <DialogScrollEdge viTri="top" />
          <DialogHeader className="pointer-events-none absolute inset-x-0 top-0 z-20 mb-0 px-4 pb-2 pt-3.5 pr-12 sm:px-4 sm:pt-3.5 sm:pr-12">
            <DialogTitle className="truncate">Nhập thiết bị CNTT</DialogTitle>
            <DialogDescription className="sr-only">
              Tệp .xlsx hoặc .csv theo mẫu phiếu báo cáo (tối đa 5 MB).
            </DialogDescription>
          </DialogHeader>

          <div className="mac-scroll-clean min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-3.5 pb-[96px] pt-[56px] [scroll-padding-bottom:104px] [scroll-padding-top:64px] sm:px-4 sm:pb-[102px] sm:[scroll-padding-bottom:110px]">
            <AnimatedErrorBanner loi={loiTepNhap} />
            <FormSection className="space-y-4">
              <input
                ref={fileInputRef}
                type="file"
                tabIndex={-1}
                accept=".xlsx,.csv"
                aria-label="Chọn tệp Excel hoặc CSV để nhập"
                className="sr-only"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  e.target.value = '';
                  xuLyChonTepNhap(f);
                }}
              />

              <ImportFileDropzone
                file={tepNhap}
                dangKeoTha={dangKeoThaNhap}
                dangKiemTra={false}
                dangBan={nhapFileMutation.isPending}
                dangTaiMau={dangTaiMauNhap}
                moTaGioiHan="Dung lượng tối đa 5 MB theo mẫu phiếu báo cáo."
                onDragOver={(e) => {
                  e.preventDefault();
                  if (!nhapFileMutation.isPending) setDangKeoThaNhap(true);
                }}
                onDragLeave={() => setDangKeoThaNhap(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDangKeoThaNhap(false);
                  if (nhapFileMutation.isPending) return;
                  xuLyChonTepNhap(e.dataTransfer.files?.[0]);
                }}
                onChonTep={() => fileInputRef.current?.click()}
                onTaiMau={() => {
                  void xuLyTaiMauNhapCntt();
                }}
              />

              <ImportCheckboxOption
                checked={ghiDeTrungTen}
                disabled={nhapFileMutation.isPending}
                tieuDe="Ghi đè thông tin nếu trùng tên thiết bị hiện có"
                moTa="Nếu không chọn, các thiết bị trùng tên sẽ được bỏ qua."
                onCheckedChange={setGhiDeTrungTen}
              />
            </FormSection>

            <MacFluidDisclosure
              open={Boolean(ketQuaNhap)}
              contentKey={
                ketQuaNhapHienThi
                  ? `${ketQuaNhapHienThi.tongDong}-${ketQuaNhapHienThi.loi.length}`
                  : ''
              }
              clipRadius="var(--radius-12)"
            >
              {ketQuaNhapHienThi ? (
                <div
                  role={ketQuaNhap ? 'status' : undefined}
                  aria-live="polite"
                  className={cn(
                    'rounded-[var(--radius-12)] p-4 text-[length:var(--text-caption)] space-y-2.5',
                    ketQuaNhapHienThi.loi.length > 0
                      ? 'bg-[var(--warning-soft)]'
                      : 'bg-[var(--success-soft)]',
                  )}
                >
                  <div
                    className={cn(
                      'flex items-center gap-2 font-medium',
                      ketQuaNhapHienThi.loi.length > 0
                        ? 'text-[var(--warning)]'
                        : 'text-[var(--success)]',
                    )}
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>
                      Hoàn tất xử lý {dinhDangSo(ketQuaNhapHienThi.tongDong)} dòng dữ liệu
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-center tabular-nums sm:grid-cols-4">
                    <div className="rounded-[var(--radius-6)] bg-[var(--bg-inset)] py-2">
                      <p className="text-[var(--text-primary)]">Thêm mới</p>
                      <p className="font-medium text-[var(--text-primary)]">
                        {dinhDangSo(ketQuaNhapHienThi.daTaoMoi)}
                      </p>
                    </div>
                    <div className="rounded-[var(--radius-6)] bg-[var(--bg-inset)] py-2">
                      <p className="text-[var(--text-primary)]">Cập nhật</p>
                      <p className="font-medium text-[var(--text-primary)]">
                        {dinhDangSo(ketQuaNhapHienThi.daCapNhat)}
                      </p>
                    </div>
                    <div className="rounded-[var(--radius-6)] bg-[var(--bg-inset)] py-2">
                      <p className="text-[var(--text-primary)]">Bỏ qua</p>
                      <p className="font-medium text-[var(--text-primary)]">
                        {dinhDangSo(ketQuaNhapHienThi.boQua)}
                      </p>
                    </div>
                    <div className="rounded-[var(--radius-6)] bg-[var(--bg-inset)] py-2">
                      <p className="text-[var(--text-primary)]">Lỗi</p>
                      <p
                        className={cn(
                          'font-medium',
                          ketQuaNhapHienThi.loi.length > 0
                            ? 'text-[var(--error)]'
                            : 'text-[var(--text-primary)]',
                        )}
                      >
                        {dinhDangSo(ketQuaNhapHienThi.loi.length)}
                      </p>
                    </div>
                  </div>
                  {ketQuaNhapHienThi.loi.length > 0 ? (
                    <div className="mac-scroll-clean max-h-28 overflow-y-auto overscroll-contain rounded-[var(--radius-6)] bg-[var(--error-soft)] p-2.5 text-[var(--error)] space-y-1">
                      {ketQuaNhapHienThi.loi.map((l) => (
                        <p
                          key={`${l.soDong}-${l.tenThietBi}`}
                          className="tabular-nums [overflow-wrap:anywhere]"
                        >
                          Dòng {dinhDangSo(l.soDong)}
                          {l.tenThietBi ? ` · ${l.tenThietBi}` : ''}: {l.lyDo}
                        </p>
                      ))}
                    </div>
                  ) : null}
                </div>
              ) : null}
            </MacFluidDisclosure>
          </div>

          <ImportDialogFooter
            nhanHuy={ketQuaNhap ? 'Đóng' : 'Hủy'}
            voHieuHoaHuy={nhapFileMutation.isPending}
            voHieuHoaChinh={!tepNhap}
            dangTaiChinh={nhapFileMutation.isPending}
            onHuy={() => setMoDialogNhap(false)}
            onXacNhan={() => {
              if (!tepNhap) return;
              if (ghiDeTrungTen) {
                setMoXacNhanGhiDeNhap(true);
                return;
              }
              void nhapFileMutation.mutateAsync({ file: tepNhap, ghiDe: false });
            }}
          />
        </DialogContent>
      </Dialog>

      <ConfirmDestructiveDialog
        open={moXacNhanGhiDeNhap}
        onOpenChange={setMoXacNhanGhiDeNhap}
        tieuDe={`Ghi đè từ "${tepNhap?.name ?? ''}"?`}
        moTa={'Thiết bị trùng tên sẽ bị ghi đè dữ liệu.\nThao tác này không thể hoàn tác.'}
        nhanXacNhan="Ghi đè & nhập"
        bienThe="destructive"
        dangXuLy={nhapFileMutation.isPending}
        onConfirm={() => {
          if (!tepNhap || nhapFileMutation.isPending) return;
          setMoXacNhanGhiDeNhap(false);
          void nhapFileMutation.mutateAsync({ file: tepNhap, ghiDe: true });
        }}
      />

      {/* Xác nhận xóa thiết bị */}
      <ConfirmDestructiveDialog
        open={Boolean(itemCanXoa)}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) setItemCanXoa(null);
        }}
        tieuDe={`Xóa "${itemCanXoa?.tenThietBi.split('\n')[0] ?? ''}"?`}
        moTa="Thiết bị sẽ bị gỡ khỏi danh mục hiện hành."
        nhanXacNhan="Xóa thiết bị"
        bienThe="destructive"
        dangXuLy={xoaMutation.isPending}
        onConfirm={() => {
          if (!itemCanXoa) return;
          void xoaMutation.mutateAsync(itemCanXoa.id);
        }}
      />

      {/* Xác nhận xóa phiếu cho mượn */}
      <ConfirmDestructiveDialog
        open={Boolean(phieuCanXoa)}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) setPhieuCanXoa(null);
        }}
        bieuTuong="xoa-ho-so"
        tieuDe={`Xóa phiếu mượn "${phieuCanXoa?.tenThietBi.split('\n')[0] ?? ''}"?`}
        moTa={
          phieuCanXoa?.trangThai === TRANG_THAI_MUON_THIET_BI_CNTT.DANG_MUON
            ? `Phiếu bàn giao cho ${phieuCanXoa.donViMuon} (${phieuCanXoa.nguoiMuon}) sẽ bị gỡ bỏ và tồn khả dụng sẽ được hoàn lại.`
            : `Hồ sơ thu hồi của ${phieuCanXoa?.donViMuon ?? ''} (${phieuCanXoa?.nguoiMuon ?? ''}) sẽ bị gỡ khỏi lịch sử.`
        }
        nhanXacNhan="Xóa phiếu"
        bienThe="destructive"
        dangXuLy={xoaPhieuMuonMutation.isPending}
        onConfirm={() => {
          if (!phieuCanXoa) return;
          void xoaPhieuMuonMutation.mutateAsync(phieuCanXoa.id);
        }}
      />
    </div>
  );
}

export default function TrangThietBiCntt() {
  return (
    <BaoVeTrang
      quyenYeuCau={MA_QUYEN.THIET_BI_CNTT_XEM}
      tenChucNang="Xem danh mục thiết bị CNTT"
      fallback={<ThietBiCnttPageSkeleton />}
    >
      <Suspense fallback={<ThietBiCnttPageSkeleton />}>
        <TrangThietBiCnttNoiDung />
      </Suspense>
    </BaoVeTrang>
  );
}

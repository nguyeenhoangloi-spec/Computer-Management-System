'use client';

import { MA_QUYEN } from '@qltsbv/types';
import { useCallback, useId, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';
import {
  DanhMucDichVuPanel,
  type LuuDanhMucDichVuPayload,
} from '@/components/dich-vu-cntt/danh-muc-dich-vu-panel';
import {
  DichVuFormDialog,
  NhanVienFormDialog,
} from '@/components/dich-vu-cntt/dich-vu-form-dialog';
import {
  HopDongFormDialog,
  HopDongPanel,
} from '@/components/dich-vu-cntt/hop-dong-panel';
import {
  GoiYHopDongDropdown,
  HopDongChiTietDialog,
  locHopDongTheoTuKhoa,
} from '@/components/dich-vu-cntt/hop-dong-tim-kiem';
import { KhoaPhongPanel } from '@/components/dich-vu-cntt/khoa-phong-panel';
import {
  DichVuHeThongDialog,
  NhacHanGmailPanel,
} from '@/components/dich-vu-cntt/nhac-han-gmail-panel';
import { NhapExcelDichVuKhoaDialog } from '@/components/dich-vu-cntt/nhap-excel-dich-vu-dialog';
import { QuetQrCccdModal } from '@/components/dich-vu-cntt/quet-qr-cccd-modal';
import {
  DanhDauNghiViecDialog,
  ThuHoiNghiViecPanel,
} from '@/components/dich-vu-cntt/thu-hoi-nghi-viec-panel';
import {
  ChamTrangThaiDichVu,
  MucCanhBaoHanBadge,
  TinhTrangThuHoiBadge,
  TrangThaiDichVuBadge,
} from '@/components/dich-vu-cntt/trang-thai-dich-vu-badge';
import {
  Bell,
  Check,
  Copy,
  Download,
  Edit,
  Eye,
  EyeOff,
  FileSpreadsheet,
  Filter,
  History,
  Hospital,
  Lock,
  LogOut,
  Plus,
  RefreshCw,
  ScanQrCode,
  Search,
  Settings2,
  Trash2,
  Upload,
  UserCheck,
  X,
} from '@/components/icons/qltsbv-icons';
import {
  MobileRowChevronSvg,
  MobileRowDeleteSvg,
  MobileRowEditSvg,
} from '@/components/icons/mobile-row-icons';
import { MyDncAppIcon, MyDncIcon } from '@/components/ui/mydnc-icon';
import {
  MobileFloatingFab,
  MobileTopPillActions,
  MobileTopPillButton,
  useMobileHeaderSearch,
} from '@/components/layout/mobile-header-slot';
import { BaoVeTrang } from '@/components/phan-quyen/bao-ve-quyen';
import { ConfirmDestructiveDialog, type AppDialogIconName } from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import {
  DataTable,
  DataTableBody,
  DataTableHead,
  DataTableRow,
  DataTableTd,
  DataTableTh,
} from '@/components/ui/data-table';
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/empty-error-state';
import { MacSearchInput } from '@/components/ui/mac-search-input';
import { MacSelect } from '@/components/ui/mac-select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import {
  MacSegmentedControl,
  MacTabStage,
} from '@/components/ui/segmented-control';
import { TableActionIconButton } from '@/components/ui/table-action-button';
import {
  TableClearFilterButton,
  TableFilterButton,
  TableFilterField,
  TableToolbar,
  type TableFilterChip,
} from '@/components/ui/table-toolbar';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { useMediaQuery } from '@/hooks/use-mobile-viewport';
import { useHienSauTaiLanh } from '@/hooks/use-hien-sau-tai-lanh';
import { useNguoiDungHienTai } from '@/hooks/use-nguoi-dung-hien-tai';
import { TEN_TRANG } from '@/lib/thuat-ngu';
import {
  layThongDiepLoiApi,
  useCapNhatCauHinhNhacHanMutation,
  useCapNhatDanhMucDichVuMutation,
  useCapNhatDichVuHeThongMutation,
  useCapNhatHopDongDichVuMutation,
  useCapNhatNhanVienDichVuMutation,
  useCapNhatSmtpMutation,
  useCapNhatThuHoiDichVuMutation,
  useDanhDauNghiViecMutation,
  useDichVuCnttTongHopQuery,
  useDoiTrangThaiDanhMucMutation,
  useGiaHanDichVuHeThongMutation,
  useGiaHanDichVuNhanVienMutation,
  useGuiNhacGmailMutation,
  useHoanTatThuHoiMutation,
  useKhoaPhongListQuery,
  useKhoiPhucLamViecMutation,
  useKichHoatDichVuNhanVienMutation,
  useKiemTraSmtpMutation,
  useLuuDichVuNhanVienMutation,
  useTaoDanhMucDichVuMutation,
  useTaoDichVuHeThongMutation,
  useTaoHopDongDichVuMutation,
  useTaoNhanVienDichVuMutation,
  useThuHoiTatCaDichVuMutation,
  useXoaDanhMucDichVuMutation,
  useXoaDichVuHeThongMutation,
  useXoaHopDongDichVuMutation,
  useXoaNhanVienDichVuMutation,
  xuatExcelDichVuHeThong,
} from '@/lib/dich-vu-cntt/api';
import {
  boDauTiengViet,
  cheBotSoCccd,
  khopTimKiemNhanVien,
  phanTichChuoiQrCccd,
  type KetQuaPhanTichQrCccd,
} from '@/lib/dich-vu-cntt/cccd-qr';
import {
  THONG_TIN_TRANG_THAI_DICH_VU,
  congNamIso,
  dinhDangNgayIso,
  dinhDangThoiGianConLai,
  layDanhSachTheoDoiHan,
  layDichVuNhanVienThuocHopDong,
  layNgayHomNayIso,
  layNguongCanhBaoLonNhat,
  taoDichVuNhanVienTrong,
  taoMucGuiNhacGmail,
  tinhMucCanhBaoHan,
  tinhSoNgayConLai,
  tinhTienDoThuHoi,
  tinhTrangThaiDichVu,
  tomTatTruongTuyChinh,
  type CapNhatCauHinhNhacHanDto,
  type CapNhatDichVuHeThongDto,
  type CapNhatHopDongDichVuDto,
  type CapNhatNhanVienDichVuDto,
  type CapNhatSmtpDto,
  type DanhDauNghiViecDto,
  type DichVuCnttStoreData,
  type DichVuHeThong,
  type DinhNghiaDichVu,
  type HopDongDichVu,
  type KetQuaGuiNhacGmailDto,
  type KetQuaKiemTraSmtpDto,
  type KhoaPhongNode,
  type KiemTraSmtpDto,
  type LuuDichVuNhanVienDto,
  type MucTheoDoiHan,
  type NhanVienDichVu,
  type TaoDichVuHeThongDto,
  type TaoHopDongDichVuDto,
  type TaoNhanVienDichVuDto,
  type TinhTrangThuHoi,
  type TrangThaiDichVu,
} from '@/lib/dich-vu-cntt/types';
import { dinhDangSo } from '@/lib/format';
import { timIconDichVuCntt } from '@/lib/mydnc-icons';
import { cn } from '@/lib/utils';

type TabDichVuCntt = 'NHAN_VIEN' | 'KHOA_PHONG' | 'NHAC_HAN' | 'HOP_DONG' | 'DANH_MUC';

const THU_TU_TAB: ReadonlyArray<TabDichVuCntt> = [
  'NHAN_VIEN',
  'KHOA_PHONG',
  'NHAC_HAN',
  'HOP_DONG',
  'DANH_MUC',
];

type BoLocNhanVien =
  | 'TAT_CA'
  | 'SAP_HET_HAN'
  | 'DA_HET_HAN'
  | 'CHUA_KICH_HOAT'
  | 'NGHI_VIEC_CHUA_THU_HOI'
  | 'NGHI_VIEC';

const NHAN_BO_LOC: Record<BoLocNhanVien, string> = {
  TAT_CA: 'Tất cả',
  SAP_HET_HAN: 'Sắp hết hạn',
  DA_HET_HAN: 'Đã hết hạn',
  CHUA_KICH_HOAT: 'Chưa kích hoạt',
  NGHI_VIEC_CHUA_THU_HOI: 'Chưa thu hồi',
  NGHI_VIEC: 'Đã nghỉ việc',
};

const TUY_CHON_BO_LOC = (Object.keys(NHAN_BO_LOC) as BoLocNhanVien[]).map((key) => ({
  value: key,
  label: NHAN_BO_LOC[key],
  ...(key === 'TAT_CA' ? { triggerLabel: 'Trạng thái' } : {}),
}));

function khopBoLocNhanVien(
  nv: NhanVienDichVu,
  boLoc: BoLocNhanVien,
  khoaPhongLoc: string,
  ngayHienTaiIso: string,
  nguongCanhBao: number,
): boolean {
  if (
    khoaPhongLoc !== 'TAT_CA' &&
    boDauTiengViet(nv.khoaPhong) !== boDauTiengViet(khoaPhongLoc)
  ) {
    return false;
  }
  if (boLoc === 'TAT_CA') return true;
  if (boLoc === 'NGHI_VIEC') return nv.trangThaiLamViec === 'DA_NGHI_VIEC';
  if (boLoc === 'NGHI_VIEC_CHUA_THU_HOI') {
    if (nv.trangThaiLamViec !== 'DA_NGHI_VIEC') return false;
    const td = tinhTienDoThuHoi(nv);
    return !nv.daHoanTatThuHoi || td.chuaThuHoi > 0;
  }

  if (nv.trangThaiLamViec !== 'DANG_LAM_VIEC') return false;
  const trangThaiList = Object.values(nv.dichVu).map((dv) =>
    tinhTrangThaiDichVu(dv, ngayHienTaiIso, nguongCanhBao),
  );

  if (boLoc === 'SAP_HET_HAN') return trangThaiList.includes('SAP_HET_HAN');
  if (boLoc === 'DA_HET_HAN') return trangThaiList.includes('DA_HET_HAN');
  if (boLoc === 'CHUA_KICH_HOAT') return trangThaiList.includes('CHUA_KICH_HOAT');
  return true;
}

function layCanhBaoCaoNhatNhanVien(
  nv: NhanVienDichVu,
  ngayHienTaiIso: string,
  nguongCanhBao: number,
): TrangThaiDichVu | null {
  const ds = Object.values(nv.dichVu).map((dv) =>
    tinhTrangThaiDichVu(dv, ngayHienTaiIso, nguongCanhBao),
  );
  if (ds.includes('DA_HET_HAN')) return 'DA_HET_HAN';
  if (ds.includes('SAP_HET_HAN')) return 'SAP_HET_HAN';
  if (ds.includes('CHUA_KICH_HOAT')) return 'CHUA_KICH_HOAT';
  return null;
}

function hienThiToastKetQuaGuiGmail(ketQua: KetQuaGuiNhacGmailDto, emailDon?: string): void {
  const { soThanhCong, soThatBai, soBoQua, tongYeuCau, chiTiet } = ketQua;
  const lyDoLoi =
    chiTiet.find((c) => c.trangThaiGui === 'THAT_BAI' && c.thongBaoLoi)?.thongBaoLoi ?? null;

  if (soThanhCong > 0 && soThatBai === 0) {
    if (tongYeuCau === 1 && emailDon) {
      toast.success(`Đã gửi email nhắc gia hạn qua Gmail tới ${emailDon}.`);
    } else if (soBoQua > 0) {
      toast.success(
        `Đã gửi ${dinhDangSo(soThanhCong)} email nhắc gia hạn qua Gmail (bỏ qua ${dinhDangSo(soBoQua)} mục chưa có email nhận).`,
      );
    } else {
      toast.success(`Đã gửi ${dinhDangSo(soThanhCong)} email nhắc gia hạn qua Gmail.`);
    }
    return;
  }

  if (soThanhCong > 0 && soThatBai > 0) {
    toast.warning(
      `Đã gửi ${dinhDangSo(soThanhCong)}/${dinhDangSo(tongYeuCau)} email nhắc hạn, ${dinhDangSo(soThatBai)} thất bại${lyDoLoi ? `: ${lyDoLoi}` : ''}.`,
    );
    return;
  }

  if (soThatBai > 0 && soThanhCong === 0) {
    toast.error(
      lyDoLoi
        ? `Gửi email nhắc hạn thất bại: ${lyDoLoi}`
        : `Gửi email nhắc hạn thất bại (${dinhDangSo(soThatBai)} mục).`,
    );
    return;
  }

  toast.warning(
    'Không có mục nào đủ điều kiện gửi email nhắc hạn. Vui lòng kiểm tra địa chỉ email nhận thông báo.',
  );
}

interface ThaoTacCanXacNhan {
  bieuTuong?: AppDialogIconName;
  tieuDe: string;
  moTa: string;
  nhanXacNhan: string;
  bienThe: 'destructive' | 'primary';
  thucHien: () => Promise<void>;
}

function KhungTaiDichVuCntt() {
  return (
    <div
      className="mac-skeleton-delayed flex min-h-0 flex-1 flex-col gap-3"
      aria-busy="true"
      aria-label="Đang tải dữ liệu dịch vụ"
    >
      <div className="flex min-h-9 shrink-0 flex-wrap items-center justify-between gap-x-4 gap-y-2.5">
        <div className="flex min-w-0 max-w-full flex-wrap items-center gap-x-4 gap-y-2">
          <h1
            title={TEN_TRANG.DICH_VU}
            className="min-w-0 whitespace-nowrap text-[length:var(--text-page-title)] font-semibold leading-snug tracking-tight text-[var(--text-primary)]"
          >
            {TEN_TRANG.DICH_VU}
          </h1>
          <Skeleton className="h-9 w-[360px] max-w-full rounded-[var(--radius-4)]" />
        </div>
        <div className="flex items-center gap-2">
          <Skeleton className="h-8 w-28 rounded-[var(--radius-pill)]" />
          <Skeleton className="h-8 w-28 rounded-[var(--radius-pill)]" />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <Skeleton className="h-9 w-full rounded-[var(--radius-pill)] sm:w-[320px]" />
        <div className="hidden items-center gap-2 sm:flex">
          <Skeleton className="h-8 w-40 rounded-[var(--radius-pill)]" />
          <Skeleton className="h-8 w-36 rounded-[var(--radius-pill)]" />
        </div>
      </div>

      <div className="grid min-h-0 min-w-0 flex-1 grid-cols-1 overflow-hidden rounded-[var(--radius-mobile-card)] bg-[var(--tg-mobile-card)] shadow-[var(--tg-card-shadow)] md:-mx-4 md:-mb-8 md:rounded-none md:border-t md:border-[var(--border)] md:bg-[var(--bg-canvas)] md:shadow-none lg:-mx-6 lg:-mb-3 lg:grid-cols-[272px_minmax(0,1fr)] xl:grid-cols-[288px_minmax(0,1fr)]">
        <div className="space-y-2 border-b border-[var(--border)] p-3.5 sm:p-4 lg:border-b-0 lg:border-r lg:pl-6 lg:pr-4">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="space-y-1.5 py-1.5">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-3 w-1/2" />
            </div>
          ))}
        </div>

        <div className="flex min-h-0 flex-col">
          <div className="flex flex-col gap-2 px-3.5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-4 lg:px-6">
            <div className="space-y-2">
              <Skeleton className="h-5 w-48" />
              <Skeleton className="h-3.5 w-72 max-w-full" />
            </div>
            <div className="flex items-center gap-2">
              <Skeleton className="h-8 w-28 rounded-[var(--radius-pill)]" />
              <Skeleton className="h-8 w-32 rounded-[var(--radius-pill)]" />
            </div>
          </div>

          <div className="space-y-3 border-t border-[var(--border)] px-3.5 py-4 sm:px-4 lg:px-6">
            <Skeleton className="h-8 w-full" />
            {Array.from({ length: 5 }).map((_, index) => (
              <div key={index} className="grid grid-cols-12 gap-3 py-1.5">
                <Skeleton className="col-span-3 h-4" />
                <Skeleton className="col-span-4 h-4" />
                <Skeleton className="col-span-3 h-4" />
                <Skeleton className="col-span-2 h-4" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function TrangDichVuCnttNoiDung({
  store,
  khoaPhongList,
  canRevealSauTaiLanh,
}: {
  store: DichVuCnttStoreData;
  khoaPhongList: KhoaPhongNode[];
  canRevealSauTaiLanh: boolean;
}) {
  const isBelowXl = useMediaQuery('(max-width: 1279px)');
  const { coQuyen } = useNguoiDungHienTai();
  const coQuyenQuanLy = coQuyen(MA_QUYEN.DICH_VU_CNTT_QUAN_LY);
  const coQuyenCauHinh = coQuyen(MA_QUYEN.CAU_HINH_QUAN_LY);

  const ngayHienTaiIso = store.ngayMayChuIso || layNgayHomNayIso();
  const danhSach = store.nhanVien;
  const danhMucDichVu = store.danhMucDichVu;

  const danhMucMap = useMemo(
    () => new Map(danhMucDichVu.map((dm) => [dm.id, dm])),
    [danhMucDichVu],
  );
  const nguongCanhBaoMax = useMemo(
    () => layNguongCanhBaoLonNhat(store.cauHinhNhacHan),
    [store.cauHinhNhacHan],
  );

  // Mutations (dialog forms dùng imLangLoi để hiển thị AnimatedErrorBanner nội tuyến, tránh toast trùng)
  const taoNhanVienMutation = useTaoNhanVienDichVuMutation({ imLangLoi: true });
  const capNhatNhanVienMutation = useCapNhatNhanVienDichVuMutation({ imLangLoi: true });
  const xoaNhanVienMutation = useXoaNhanVienDichVuMutation();
  const luuDichVuNhanVienMutation = useLuuDichVuNhanVienMutation({ imLangLoi: true });
  const kichHoatMutation = useKichHoatDichVuNhanVienMutation();
  const giaHanNhanVienMutation = useGiaHanDichVuNhanVienMutation();
  const capNhatThuHoiMutation = useCapNhatThuHoiDichVuMutation();
  const danhDauNghiViecMutation = useDanhDauNghiViecMutation({ imLangLoi: true });
  const thuHoiTatCaMutation = useThuHoiTatCaDichVuMutation();
  const hoanTatThuHoiMutation = useHoanTatThuHoiMutation();
  const khoiPhucLamViecMutation = useKhoiPhucLamViecMutation();

  const taoDanhMucMutation = useTaoDanhMucDichVuMutation({ imLangLoi: true });
  const capNhatDanhMucMutation = useCapNhatDanhMucDichVuMutation({ imLangLoi: true });
  const doiTrangThaiDanhMucMutation = useDoiTrangThaiDanhMucMutation();
  const xoaDanhMucMutation = useXoaDanhMucDichVuMutation();

  const taoDichVuHeThongMutation = useTaoDichVuHeThongMutation({ imLangLoi: true });
  const capNhatDichVuHeThongMutation = useCapNhatDichVuHeThongMutation({ imLangLoi: true });
  const xoaDichVuHeThongMutation = useXoaDichVuHeThongMutation();
  const giaHanHeThongMutation = useGiaHanDichVuHeThongMutation();

  const taoHopDongMutation = useTaoHopDongDichVuMutation({ imLangLoi: true });
  const capNhatHopDongMutation = useCapNhatHopDongDichVuMutation({ imLangLoi: true });
  const xoaHopDongMutation = useXoaHopDongDichVuMutation();

  const capNhatCauHinhMutation = useCapNhatCauHinhNhacHanMutation({ imLangLoi: true });
  const capNhatSmtpMutation = useCapNhatSmtpMutation({ imLangLoi: true });
  const kiemTraSmtpMutation = useKiemTraSmtpMutation({ imLangLoi: true });
  const guiNhacGmailMutation = useGuiNhacGmailMutation();

  const [tabHienTai, setTabHienTai] = useState<TabDichVuCntt>('NHAN_VIEN');

  const [tuKhoa, setTuKhoa] = useState('');
  const [boLoc, setBoLoc] = useState<BoLocNhanVien>('TAT_CA');
  const [locKhoaPhong, setLocKhoaPhong] = useState<string>('TAT_CA');
  const [nhanVienChonId, setNhanVienChonId] = useState<string | null>(null);
  const [hienDayDuCccd, setHienDayDuCccd] = useState(false);

  const [moQuetQr, setMoQuetQr] = useState(false);
  const [moLocMobile, setMoLocMobile] = useState(false);
  const [moFormNhanVien, setMoFormNhanVien] = useState(false);
  const [nhanVienDangSuaForm, setNhanVienDangSuaForm] = useState<NhanVienDichVu | null>(null);
  const [duLieuQrThemMoi, setDuLieuQrThemMoi] = useState<KetQuaPhanTichQrCccd | null>(null);
  const [loiFormNhanVien, setLoiFormNhanVien] = useState<string | null>(null);

  const [moNghiViecDialog, setMoNghiViecDialog] = useState(false);
  const [loiNghiViec, setLoiNghiViec] = useState<string | null>(null);
  const [moPopoverCapThem, setMoPopoverCapThem] = useState(false);

  const [moCauHinhNhacHan, setMoCauHinhNhacHan] = useState(false);
  const [moLichSuGmail, setMoLichSuGmail] = useState(false);
  const [loiCauHinhServer, setLoiCauHinhServer] = useState<string | null>(null);
  const [moFormDichVuHeThong, setMoFormDichVuHeThong] = useState(false);
  const [moFormDichVuKhoa, setMoFormDichVuKhoa] = useState(false);
  const [khoaMacDinhThemDichVu, setKhoaMacDinhThemDichVu] = useState<string | null>(null);
  const [dichVuHeThongSuaNgoai, setDichVuHeThongSuaNgoai] = useState<DichVuHeThong | null>(null);
  const [loiFormHeThong, setLoiFormHeThong] = useState<string | null>(null);
  const [moNhapExcelKhoa, setMoNhapExcelKhoa] = useState(false);
  const [dangXuatExcelKhoa, setDangXuatExcelKhoa] = useState(false);
  const [locDichVuKhoaId, setLocDichVuKhoaId] = useState<string>('TAT_CA');

  const [moFormHopDong, setMoFormHopDong] = useState(false);
  const [hopDongDangSua, setHopDongDangSua] = useState<HopDongDichVu | null>(null);
  const [loiFormHopDong, setLoiFormHopDong] = useState<string | null>(null);
  const [hopDongDangXemId, setHopDongDangXemId] = useState<string | null>(null);
  const [hopDongLocId, setHopDongLocId] = useState<string | null>(null);

  const [moFormThemDanhMuc, setMoFormThemDanhMuc] = useState(false);
  const [loiFormDanhMuc, setLoiFormDanhMuc] = useState<string | null>(null);

  const [dichVuDangSua, setDichVuDangSua] = useState<{
    nhanVienId: string;
    dichVuId: string;
  } | null>(null);
  const [loiFormDichVu, setLoiFormDichVu] = useState<string | null>(null);

  const [xacNhanThaoTac, setXacNhanThaoTac] = useState<ThaoTacCanXacNhan | null>(null);
  const [moGoiYHopDong, setMoGoiYHopDong] = useState(false);
  const [hopDongActiveIdx, setHopDongActiveIdx] = useState(0);
  const hopDongListboxId = useId();

  const [ketQuaQrGanNhat, setKetQuaQrGanNhat] = useState<{
    parsed: KetQuaPhanTichQrCccd;
    timThay: boolean;
  } | null>(null);

  const chiTietRef = useRef<HTMLDivElement | null>(null);

  const hopDongDangXem = useMemo(
    () => (hopDongDangXemId ? store.hopDong.find((h) => h.id === hopDongDangXemId) ?? null : null),
    [hopDongDangXemId, store.hopDong],
  );

  const hopDongDangLoc = useMemo(
    () => (hopDongLocId ? store.hopDong.find((h) => h.id === hopDongLocId) ?? null : null),
    [hopDongLocId, store.hopDong],
  );

  const hopDongKhopTimKiem = useMemo(
    () => locHopDongTheoTuKhoa(store.hopDong, tuKhoa, danhMucMap),
    [store.hopDong, tuKhoa, danhMucMap],
  );

  const demNhanVienTheoHopDong = useMemo(() => {
    const map = new Map<string, number>();
    if (hopDongKhopTimKiem.length === 0) return map;
    const dsTheoBoLoc = danhSach.filter((nv) =>
      khopBoLocNhanVien(nv, boLoc, locKhoaPhong, ngayHienTaiIso, nguongCanhBaoMax),
    );
    for (const hd of hopDongKhopTimKiem) {
      let count = 0;
      for (const nv of dsTheoBoLoc) {
        if (layDichVuNhanVienThuocHopDong(nv, hd).length > 0) {
          count += 1;
        }
      }
      map.set(hd.id, count);
    }
    return map;
  }, [hopDongKhopTimKiem, danhSach, boLoc, locKhoaPhong, ngayHienTaiIso, nguongCanhBaoMax]);

  const tuyChonKhoaPhong = useMemo(() => {
    const seen = new Map<string, string>();
    for (const kp of khoaPhongList) {
      const ten = kp.tenKhoaPhong.trim();
      if (!ten) continue;
      const norm = boDauTiengViet(ten);
      if (!seen.has(norm)) seen.set(norm, ten);
    }
    for (const nv of danhSach) {
      const ten = nv.khoaPhong.trim();
      if (!ten) continue;
      const norm = boDauTiengViet(ten);
      if (!seen.has(norm)) seen.set(norm, ten);
    }
    const tap = Array.from(seen.values()).sort((a, b) => a.localeCompare(b, 'vi'));
    return [
      { value: 'TAT_CA', label: 'Tất cả', triggerLabel: 'Khoa phòng' },
      ...tap.map((k) => ({ value: k, label: k })),
    ];
  }, [khoaPhongList, danhSach]);

  const danhSachTheoDoiHan = useMemo(
    () => layDanhSachTheoDoiHan(store, ngayHienTaiIso),
    [store, ngayHienTaiIso],
  );

  const danhSachCanGuiGmail = useMemo(
    () => danhSachTheoDoiHan.filter((item) => item.mucCanhBao.guiGmail),
    [danhSachTheoDoiHan],
  );

  const { danhSachLoc, dichVuKhopTheoNvMap } = useMemo(() => {
    const ketQua: NhanVienDichVu[] = [];
    const khopMap = new Map<string, string[]>();
    const coTuKhoa = tuKhoa.trim().length > 0;

    for (const nv of danhSach) {
      if (!khopBoLocNhanVien(nv, boLoc, locKhoaPhong, ngayHienTaiIso, nguongCanhBaoMax)) {
        continue;
      }

      const dvKhopSet = new Set<string>();

      if (hopDongDangLoc) {
        const dsKhopHd = layDichVuNhanVienThuocHopDong(nv, hopDongDangLoc);
        if (dsKhopHd.length === 0) continue;
        for (const item of dsKhopHd) {
          dvKhopSet.add(item.dichVuId);
        }
      }

      if (coTuKhoa) {
        const kq = khopTimKiemNhanVien(nv, tuKhoa, {
          danhMucMap,
          hopDongKhop: hopDongKhopTimKiem,
        });
        if (!kq.khop) continue;
        if (kq.dichVuIdsKhop) {
          for (const dvId of kq.dichVuIdsKhop) {
            dvKhopSet.add(dvId);
          }
        }
      }

      ketQua.push(nv);
      if (dvKhopSet.size > 0) {
        khopMap.set(nv.id, Array.from(dvKhopSet));
      }
    }

    return { danhSachLoc: ketQua, dichVuKhopTheoNvMap: khopMap };
  }, [
    danhSach,
    boLoc,
    locKhoaPhong,
    ngayHienTaiIso,
    nguongCanhBaoMax,
    tuKhoa,
    danhMucMap,
    hopDongDangLoc,
    hopDongKhopTimKiem,
  ]);

  const nhanVienHienTai = useMemo<NhanVienDichVu | null>(() => {
    if (danhSachLoc.length === 0) return null;
    if (nhanVienChonId) {
      const khop = danhSachLoc.find((n) => n.id === nhanVienChonId);
      if (khop) return khop;
    }
    return danhSachLoc[0] ?? null;
  }, [danhSachLoc, nhanVienChonId]);

  const dichVuKhopHienTaiSet = useMemo(
    () =>
      new Set(
        nhanVienHienTai ? (dichVuKhopTheoNvMap.get(nhanVienHienTai.id) ?? []) : [],
      ),
    [nhanVienHienTai, dichVuKhopTheoNvMap],
  );

  const dichVuHienThiNhanVien = useMemo<DinhNghiaDichVu[]>(() => {
    if (!nhanVienHienTai) return [];
    return danhMucDichVu.filter((dm) => {
      const dv = nhanVienHienTai.dichVu[dm.id];
      const daCap = Boolean(dv?.daCap);
      if (daCap) return true;
      return dm.dangSuDung && dm.phamVi === 'CA_NHAN' && dm.macDinhHienThiNhanVien;
    });
  }, [danhMucDichVu, nhanVienHienTai]);

  const dichVuCoTheCapThem = useMemo<DinhNghiaDichVu[]>(() => {
    if (!nhanVienHienTai) return [];
    const dangHienIds = new Set(dichVuHienThiNhanVien.map((d) => d.id));
    return danhMucDichVu.filter((dm) => dm.dangSuDung && !dangHienIds.has(dm.id));
  }, [danhMucDichVu, dichVuHienThiNhanVien, nhanVienHienTai]);

  const nhanVienDangSuaObj = useMemo(
    () =>
      dichVuDangSua ? danhSach.find((n) => n.id === dichVuDangSua.nhanVienId) ?? null : null,
    [danhSach, dichVuDangSua],
  );
  const dinhNghiaDangSuaObj = useMemo(
    () => (dichVuDangSua ? danhMucMap.get(dichVuDangSua.dichVuId) ?? null : null),
    [danhMucMap, dichVuDangSua],
  );

  const xuLyChonNhanVien = useCallback((id: string) => {
    setNhanVienChonId(id);
    setHienDayDuCccd(false);
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      requestAnimationFrame(() => {
        chiTietRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
  }, []);

  const moThemNhanVienMoi = useCallback(() => {
    setLoiFormNhanVien(null);
    setNhanVienDangSuaForm(null);
    setDuLieuQrThemMoi(null);
    setMoFormNhanVien(true);
  }, []);

  const moThemNhanVienTuQr = useCallback((parsed: KetQuaPhanTichQrCccd) => {
    setLoiFormNhanVien(null);
    setNhanVienDangSuaForm(null);
    setDuLieuQrThemMoi(parsed);
    setMoFormNhanVien(true);
  }, []);

  const moSuaNhanVien = useCallback((nv: NhanVienDichVu) => {
    setLoiFormNhanVien(null);
    setDuLieuQrThemMoi(null);
    setNhanVienDangSuaForm(nv);
    setMoFormNhanVien(true);
  }, []);

  const moSuaDichVuNhanVien = useCallback(
    (nhanVienId: string, dichVuId: string) => {
      if (!coQuyenQuanLy) return;
      setLoiFormDichVu(null);
      setDichVuDangSua({ nhanVienId, dichVuId });
    },
    [coQuyenQuanLy],
  );

  const xuLyChuoiQrNhanDuoc = useCallback(
    (chuoiQr: string) => {
      const parsed = phanTichChuoiQrCccd(chuoiQr);
      if (!parsed) {
        toast.error('Mã QR không chứa số CCCD 12 chữ số hợp lệ.', {
          description: 'Vui lòng quét lại mã trên mặt trước thẻ CCCD.',
        });
        return;
      }
      const timThayNv = danhSach.find((nv) => nv.soCccd === parsed.soCccd);
      setTabHienTai('NHAN_VIEN');
      setBoLoc('TAT_CA');
      setLocKhoaPhong('TAT_CA');
      setHopDongLocId(null);
      setTuKhoa(parsed.soCccd);
      setKetQuaQrGanNhat({ parsed, timThay: Boolean(timThayNv) });

      if (timThayNv) {
        xuLyChonNhanVien(timThayNv.id);
        toast.success(`Đã tra cứu ${timThayNv.hoTen} (${timThayNv.maNhanVien}) từ mã QR CCCD.`);
      } else {
        toast.warning(
          `Chưa có hồ sơ cho CCCD ${cheBotSoCccd(parsed.soCccd)}${parsed.hoTen ? ` (${parsed.hoTen})` : ''}.`,
          coQuyenQuanLy
            ? { description: 'Nhấn "Thêm nhân viên" để tạo hồ sơ mới.' }
            : undefined,
        );
      }
    },
    [coQuyenQuanLy, danhSach, xuLyChonNhanVien],
  );

  const xuLyThayDoiTimKiem = (giaTriMoi: string) => {
    if (giaTriMoi.includes('|')) {
      const parsed = phanTichChuoiQrCccd(giaTriMoi);
      if (parsed) {
        setMoGoiYHopDong(false);
        xuLyChuoiQrNhanDuoc(giaTriMoi);
        return;
      }
    }
    setTuKhoa(giaTriMoi);
    setHopDongActiveIdx(0);
    setMoGoiYHopDong(giaTriMoi.trim().length > 0);
    if (!giaTriMoi.trim()) setKetQuaQrGanNhat(null);
  };

  const chonLocHopDong = useCallback((hd: HopDongDichVu) => {
    setMoGoiYHopDong(false);
    setHopDongLocId(hd.id);
    setTuKhoa('');
    setKetQuaQrGanNhat(null);
  }, []);

  /* -------------------- Thao tác Nhân viên & Dịch vụ nhân viên -------------------- */

  const xuLyLuuNhanVien = useCallback(
    async (payload: { id?: string; body: TaoNhanVienDichVuDto | CapNhatNhanVienDichVuDto }) => {
      setLoiFormNhanVien(null);
      try {
        if (payload.id) {
          const nvDaSua = await capNhatNhanVienMutation.mutateAsync({
            id: payload.id,
            body: payload.body,
          });
          toast.success(`Đã cập nhật hồ sơ ${nvDaSua.hoTen} (${nvDaSua.maNhanVien}).`);
        } else {
          const nvMoi = await taoNhanVienMutation.mutateAsync(
            payload.body as TaoNhanVienDichVuDto,
          );
          setBoLoc('TAT_CA');
          setLocKhoaPhong('TAT_CA');
          setHopDongLocId(null);
          setTuKhoa('');
          setKetQuaQrGanNhat(null);
          setNhanVienChonId(nvMoi.id);
          toast.success(`Đã thêm nhân viên ${nvMoi.hoTen} (${nvMoi.maNhanVien}).`);
        }
      } catch (err) {
        setLoiFormNhanVien(
          layThongDiepLoiApi(
            err,
            payload.id ? 'Không thể cập nhật hồ sơ nhân viên.' : 'Không thể thêm hồ sơ nhân viên.',
          ),
        );
        throw err;
      }
    },
    [capNhatNhanVienMutation, taoNhanVienMutation],
  );

  const yeuCauXoaNhanVien = useCallback(
    (nv: NhanVienDichVu) => {
      setXacNhanThaoTac({
        bieuTuong: 'xoa-ho-so',
        tieuDe: `Xóa hồ sơ "${nv.hoTen}"?`,
        moTa: 'Hồ sơ và mọi dịch vụ của nhân viên này sẽ bị xóa vĩnh viễn.',
        nhanXacNhan: 'Xóa hồ sơ',
        bienThe: 'destructive',
        thucHien: async () => {
          await xoaNhanVienMutation.mutateAsync(nv.id);
          if (nhanVienChonId === nv.id) {
            setNhanVienChonId(null);
          }
          toast.success(`Đã xóa hồ sơ nhân viên ${nv.hoTen} (${nv.maNhanVien}).`);
        },
      });
    },
    [nhanVienChonId, xoaNhanVienMutation],
  );

  const xuLyLuuDichVu = useCallback(
    async (nhanVienId: string, danhMucId: string, body: LuuDichVuNhanVienDto) => {
      setLoiFormDichVu(null);
      const daCapTruocDo = Boolean(
        danhSach.find((nv) => nv.id === nhanVienId)?.dichVu[danhMucId]?.daCap,
      );
      try {
        await luuDichVuNhanVienMutation.mutateAsync({ nhanVienId, danhMucId, body });
        const tenDv = danhMucMap.get(danhMucId)?.tenDichVu ?? danhMucId;
        toast.success(
          !daCapTruocDo && body.daCap
            ? `Đã cấp dịch vụ ${tenDv}.`
            : `Đã cập nhật dịch vụ ${tenDv}.`,
        );
      } catch (err) {
        setLoiFormDichVu(layThongDiepLoiApi(err, 'Không thể lưu dịch vụ của nhân viên.'));
        throw err;
      }
    },
    [danhMucMap, danhSach, luuDichVuNhanVienMutation],
  );

  const xuLyKichHoatNhanh = useCallback(
    async (nv: NhanVienDichVu, dichVuId: string) => {
      await kichHoatMutation.mutateAsync({ nhanVienId: nv.id, danhMucId: dichVuId });
      const tenDv = danhMucMap.get(dichVuId)?.tenDichVu ?? dichVuId;
      toast.success(`Đã kích hoạt ${tenDv} cho ${nv.hoTen}.`);
    },
    [danhMucMap, kichHoatMutation],
  );

  const xuLyGiaHanNhanhNhanVien = useCallback(
    async (nv: NhanVienDichVu, dichVuId: string) => {
      const updated = await giaHanNhanVienMutation.mutateAsync({
        nhanVienId: nv.id,
        danhMucId: dichVuId,
        body: { soNam: 1 },
      });
      const tenDv = danhMucMap.get(dichVuId)?.tenDichVu ?? dichVuId;
      const hanMoi = updated.dichVu[dichVuId]?.ngayHetHan;
      toast.success(
        hanMoi
          ? `Đã gia hạn ${tenDv} cho ${nv.hoTen} đến ${dinhDangNgayIso(hanMoi)}.`
          : `Đã gia hạn ${tenDv} cho ${nv.hoTen} thêm 1 năm.`,
      );
    },
    [danhMucMap, giaHanNhanVienMutation],
  );

  const xuLyCapNhatThuHoi = useCallback(
    async (nhanVienId: string, dichVuId: string, tinhTrangMoi: TinhTrangThuHoi) => {
      await capNhatThuHoiMutation.mutateAsync({
        nhanVienId,
        danhMucId: dichVuId,
        body: {
          tinhTrangThuHoi: tinhTrangMoi,
          ngayThuHoi: tinhTrangMoi === 'DA_THU_HOI' ? ngayHienTaiIso : null,
        },
      });
      const tenDv = danhMucMap.get(dichVuId)?.tenDichVu ?? dichVuId;
      if (tinhTrangMoi === 'DA_THU_HOI') {
        toast.success(`Đã thu hồi ${tenDv}.`);
      } else {
        toast.info(`Đã chuyển ${tenDv} về trạng thái chưa thu hồi.`);
      }
    },
    [capNhatThuHoiMutation, danhMucMap, ngayHienTaiIso],
  );

  const xuLyDanhDauNghiViec = useCallback(
    async (nhanVienId: string, body: DanhDauNghiViecDto) => {
      setLoiNghiViec(null);
      try {
        await danhDauNghiViecMutation.mutateAsync({ nhanVienId, body });
        toast.warning('Đã báo nghỉ việc.', {
          description: 'Kiểm tra và thu hồi các dịch vụ đang cấp trong hồ sơ nhân viên.',
        });
      } catch (err) {
        setLoiNghiViec(layThongDiepLoiApi(err, 'Chưa thể cập nhật trạng thái nghỉ việc.'));
        throw err;
      }
    },
    [danhDauNghiViecMutation],
  );

  const xuLyThuHoiTatCa = useCallback(
    async (nhanVienId: string) => {
      await thuHoiTatCaMutation.mutateAsync(nhanVienId);
      toast.success('Đã thu hồi toàn bộ dịch vụ đã cấp.');
    },
    [thuHoiTatCaMutation],
  );

  const xuLyXacNhanHoanTatThuHoi = useCallback(
    async (nhanVienId: string) => {
      await hoanTatThuHoiMutation.mutateAsync(nhanVienId);
      toast.success('Đã hoàn tất thu hồi toàn bộ dịch vụ của nhân viên.');
    },
    [hoanTatThuHoiMutation],
  );

  const xuLyKhoiPhucLamViec = useCallback(
    async (nhanVienId: string) => {
      await khoiPhucLamViecMutation.mutateAsync(nhanVienId);
      toast.success('Đã chuyển nhân viên về trạng thái đang làm việc.');
    },
    [khoiPhucLamViecMutation],
  );

  /* -------------------- Thao tác Danh mục dịch vụ -------------------- */

  const xuLyLuuDanhMucDichVu = useCallback(
    async (payload: LuuDanhMucDichVuPayload) => {
      setLoiFormDanhMuc(null);
      try {
        if (payload.id) {
          const updated = await capNhatDanhMucMutation.mutateAsync({
            id: payload.id,
            body: payload.body,
          });
          toast.success(`Đã cập nhật dịch vụ "${updated.tenDichVu}".`);
        } else {
          const created = await taoDanhMucMutation.mutateAsync(payload.body);
          toast.success(`Đã thêm dịch vụ "${created.tenDichVu}" vào danh mục.`);
        }
      } catch (err) {
        setLoiFormDanhMuc(
          layThongDiepLoiApi(
            err,
            payload.id ? 'Không thể cập nhật thông tin dịch vụ.' : 'Không thể thêm dịch vụ vào danh mục.',
          ),
        );
        throw err;
      }
    },
    [capNhatDanhMucMutation, taoDanhMucMutation],
  );

  const xuLyDoiTrangThaiDanhMuc = useCallback(
    async (dichVuId: string, dangSuDung: boolean) => {
      await doiTrangThaiDanhMucMutation.mutateAsync({ id: dichVuId, dangSuDung });
      const ten = danhMucMap.get(dichVuId)?.tenDichVu ?? dichVuId;
      toast.info(
        dangSuDung
          ? `Đã mở lại sử dụng dịch vụ "${ten}".`
          : `Đã ngừng sử dụng dịch vụ "${ten}".`,
      );
    },
    [danhMucMap, doiTrangThaiDanhMucMutation],
  );

  const xuLyXoaDanhMuc = useCallback(
    async (dichVuId: string) => {
      const ten = danhMucMap.get(dichVuId)?.tenDichVu ?? dichVuId;
      await xoaDanhMucMutation.mutateAsync(dichVuId);
      toast.success(`Đã xóa dịch vụ "${ten}" khỏi danh mục.`);
    },
    [danhMucMap, xoaDanhMucMutation],
  );

  /* -------------------- Thao tác Hợp đồng -------------------- */

  const xuLyLuuHopDong = useCallback(
    async (payload: { id?: string; body: TaoHopDongDichVuDto | CapNhatHopDongDichVuDto }) => {
      setLoiFormHopDong(null);
      try {
        if (payload.id) {
          const updated = await capNhatHopDongMutation.mutateAsync({
            id: payload.id,
            body: payload.body,
          });
          toast.success(`Đã cập nhật hợp đồng ${updated.maHopDong}.`);
        } else {
          const created = await taoHopDongMutation.mutateAsync(payload.body as TaoHopDongDichVuDto);
          toast.success(`Đã thêm hợp đồng ${created.maHopDong}.`);
        }
      } catch (err) {
        setLoiFormHopDong(
          layThongDiepLoiApi(
            err,
            payload.id ? 'Không thể cập nhật hợp đồng.' : 'Không thể tạo hợp đồng mới.',
          ),
        );
        throw err;
      }
    },
    [capNhatHopDongMutation, taoHopDongMutation],
  );

  const xuLyXoaHopDong = useCallback(
    async (id: string) => {
      const hd = store.hopDong.find((item) => item.id === id);
      await xoaHopDongMutation.mutateAsync(id);
      if (hopDongDangXemId === id) {
        setHopDongDangXemId(null);
      }
      if (hopDongLocId === id) {
        setHopDongLocId(null);
      }
      toast.success(hd ? `Đã xóa hợp đồng ${hd.maHopDong}.` : 'Đã xóa hợp đồng.');
    },
    [hopDongDangXemId, hopDongLocId, store.hopDong, xoaHopDongMutation],
  );

  const yeuCauXoaHopDong = useCallback(
    (hd: HopDongDichVu) => {
      setXacNhanThaoTac({
        tieuDe: `Xóa hợp đồng "${hd.maHopDong}"?`,
        moTa: 'Hợp đồng sẽ bị xóa và gỡ liên kết khỏi các dịch vụ.',
        nhanXacNhan: 'Xóa hợp đồng',
        bienThe: 'destructive',
        thucHien: async () => {
          await xuLyXoaHopDong(hd.id);
        },
      });
    },
    [xuLyXoaHopDong],
  );

  /* -------------------- Thao tác Thời hạn, Dịch vụ hệ thống & Nhắc Gmail thật -------------------- */

  const xuLyLuuSmtp = useCallback(
    async (body: CapNhatSmtpDto) => {
      setLoiCauHinhServer(null);
      try {
        await capNhatSmtpMutation.mutateAsync(body);
      } catch (err) {
        setLoiCauHinhServer(layThongDiepLoiApi(err, 'Không thể lưu cấu hình SMTP Gmail.'));
        throw err;
      }
    },
    [capNhatSmtpMutation],
  );

  const xuLyLuuCauHinhNhacHan = useCallback(
    async (body: CapNhatCauHinhNhacHanDto) => {
      setLoiCauHinhServer(null);
      try {
        await capNhatCauHinhMutation.mutateAsync(body);
        toast.success('Đã lưu cấu hình mốc cảnh báo và lịch nhắc hạn qua Gmail.');
      } catch (err) {
        setLoiCauHinhServer(layThongDiepLoiApi(err, 'Không thể lưu cấu hình nhắc hạn.'));
        throw err;
      }
    },
    [capNhatCauHinhMutation],
  );

  const xuLyKiemTraSmtp = useCallback(
    async (body: KiemTraSmtpDto): Promise<KetQuaKiemTraSmtpDto> => {
      setLoiCauHinhServer(null);
      return kiemTraSmtpMutation.mutateAsync(body);
    },
    [kiemTraSmtpMutation],
  );

  const xuLyLuuDichVuHeThong = useCallback(
    async (payload: { id?: string; body: TaoDichVuHeThongDto | CapNhatDichVuHeThongDto }) => {
      setLoiFormHeThong(null);
      try {
        if (payload.id) {
          const updated = await capNhatDichVuHeThongMutation.mutateAsync({
            id: payload.id,
            body: payload.body,
          });
          toast.success(`Đã cập nhật "${updated.tenDoiTuong}".`);
        } else {
          const created = await taoDichVuHeThongMutation.mutateAsync(
            payload.body as TaoDichVuHeThongDto,
          );
          toast.success(`Đã thêm "${created.tenDoiTuong}" vào danh sách theo dõi thời hạn.`);
        }
      } catch (err) {
        setLoiFormHeThong(
          layThongDiepLoiApi(
            err,
            payload.id ? 'Không thể cập nhật dịch vụ hệ thống.' : 'Không thể thêm dịch vụ hệ thống.',
          ),
        );
        throw err;
      }
    },
    [capNhatDichVuHeThongMutation, taoDichVuHeThongMutation],
  );

  const xuLyXoaDichVuHeThong = useCallback(
    async (id: string) => {
      const ht = store.dichVuHeThong.find((item) => item.id === id);
      await xoaDichVuHeThongMutation.mutateAsync(id);
      toast.success(ht ? `Đã xóa dịch vụ "${ht.tenDoiTuong}".` : 'Đã xóa dịch vụ hệ thống.');
    },
    [store.dichVuHeThong, xoaDichVuHeThongMutation],
  );

  const yeuCauDoiTrangThaiDichVuHeThong = useCallback(
    (ht: DichVuHeThong) => {
      const nextActive = !ht.daKichHoat;
      setXacNhanThaoTac({
        bieuTuong: nextActive ? 'cap-dich-vu' : 'thu-hoi-dich-vu',
        tieuDe: nextActive
          ? `Đánh dấu "${ht.thongTinQuanLy}" đang sử dụng?`
          : `Chuyển "${ht.thongTinQuanLy}" sang còn trống?`,
        moTa: nextActive
          ? `Tài khoản thuộc ${ht.donViSuDung} sẽ được đánh dấu là Đang dùng.`
          : `Tài khoản thuộc ${ht.donViSuDung} sẽ chuyển sang trạng thái Còn trống (chưa kích hoạt).`,
        nhanXacNhan: nextActive ? 'Đang dùng' : 'Chuyển còn trống',
        bienThe: nextActive ? 'primary' : 'destructive',
        thucHien: async () => {
          await capNhatDichVuHeThongMutation.mutateAsync({
            id: ht.id,
            body: { daKichHoat: nextActive },
          });
          toast.success(
            nextActive
              ? `Đã chuyển "${ht.thongTinQuanLy}" sang Đang dùng.`
              : `Đã chuyển "${ht.thongTinQuanLy}" sang Còn trống.`,
          );
        },
      });
    },
    [capNhatDichVuHeThongMutation],
  );

  const yeuCauXoaDichVuHeThongKhoa = useCallback(
    (ht: DichVuHeThong) => {
      setXacNhanThaoTac({
        tieuDe: `Xóa tài khoản "${ht.thongTinQuanLy || ht.tenDoiTuong}"?`,
        moTa: `Bản ghi dịch vụ dùng chung thuộc ${ht.donViSuDung} sẽ bị xóa khỏi hệ thống.`,
        nhanXacNhan: 'Xóa',
        bienThe: 'destructive',
        thucHien: async () => {
          await xuLyXoaDichVuHeThong(ht.id);
        },
      });
    },
    [xuLyXoaDichVuHeThong],
  );

  const xuLyGiaHanNhanhTheoDoiHan = useCallback(
    async (item: MucTheoDoiHan) => {
      if (item.nguon === 'NHAN_VIEN' && item.nhanVienId) {
        const nv = danhSach.find((n) => n.id === item.nhanVienId);
        if (nv) {
          await xuLyGiaHanNhanhNhanVien(nv, item.dichVuId);
        }
        return;
      }
      if (item.nguon === 'HE_THONG' && item.dichVuHeThongId) {
        const updated = await giaHanHeThongMutation.mutateAsync({
          id: item.dichVuHeThongId,
          body: { soNam: 1 },
        });
        toast.success(
          updated.ngayHetHan
            ? `Đã gia hạn ${item.tenDichVu} — ${item.doiTuong} đến ${dinhDangNgayIso(updated.ngayHetHan)}.`
            : `Đã gia hạn ${item.tenDichVu} — ${item.doiTuong} thêm 1 năm.`,
        );
      }
    },
    [danhSach, giaHanHeThongMutation, xuLyGiaHanNhanhNhanVien],
  );

  const xuLyGuiNhacGmailDon = useCallback(
    async (item: MucTheoDoiHan) => {
      const muc = taoMucGuiNhacGmail(item);
      if (!muc) {
        toast.error('Không xác định được bản ghi dịch vụ để gửi email nhắc gia hạn.');
        return;
      }
      const ketQua = await guiNhacGmailMutation.mutateAsync({ danhSach: [muc] });
      const danhSachEmail = item.emailThongBao.filter(Boolean).join(', ');
      hienThiToastKetQuaGuiGmail(ketQua, danhSachEmail || undefined);
    },
    [guiNhacGmailMutation],
  );

  const xuLyGuiNhacGmailHangLoat = useCallback(
    async (items: MucTheoDoiHan[]) => {
      const danhSachMuc = items
        .map(taoMucGuiNhacGmail)
        .filter((m): m is NonNullable<typeof m> => m !== null);
      if (danhSachMuc.length === 0) {
        toast.warning('Không có dịch vụ hợp lệ để gửi email nhắc hạn.');
        return;
      }
      const ketQua = await guiNhacGmailMutation.mutateAsync({ danhSach: danhSachMuc });
      hienThiToastKetQuaGuiGmail(ketQua);
    },
    [guiNhacGmailMutation],
  );

  /* -------------------- Hộp thoại xác nhận cho thao tác 1 chạm -------------------- */

  const yeuCauKichHoatNhanh = useCallback(
    (nv: NhanVienDichVu, dichVuId: string) => {
      const dv = nv.dichVu[dichVuId];
      if (!dv) return;
      const tenDv = danhMucMap.get(dichVuId)?.tenDichVu ?? dichVuId;
      setXacNhanThaoTac({
        bieuTuong: 'cap-dich-vu',
        tieuDe: `Kích hoạt ${tenDv}?`,
        moTa: `Đánh dấu đã kích hoạt cho ${nv.hoTen} (${nv.maNhanVien}).`,
        nhanXacNhan: 'Kích hoạt',
        bienThe: 'primary',
        thucHien: () => xuLyKichHoatNhanh(nv, dichVuId),
      });
    },
    [danhMucMap, xuLyKichHoatNhanh],
  );

  const yeuCauGiaHanNhanVien = useCallback(
    (nv: NhanVienDichVu, dichVuId: string) => {
      const dv = nv.dichVu[dichVuId];
      if (!dv) return;
      const tenDv = danhMucMap.get(dichVuId)?.tenDichVu ?? dichVuId;
      const goc = dv.ngayHetHan && dv.ngayHetHan > ngayHienTaiIso ? dv.ngayHetHan : ngayHienTaiIso;
      const hanMoi = congNamIso(goc, 1);
      setXacNhanThaoTac({
        bieuTuong: 'gia-han',
        tieuDe: `Gia hạn ${tenDv}?`,
        moTa: `Gia hạn thêm 1 năm cho ${nv.hoTen} đến ${dinhDangNgayIso(hanMoi)}.`,
        nhanXacNhan: 'Gia hạn',
        bienThe: 'primary',
        thucHien: () => xuLyGiaHanNhanhNhanVien(nv, dichVuId),
      });
    },
    [danhMucMap, ngayHienTaiIso, xuLyGiaHanNhanhNhanVien],
  );

  const yeuCauCapNhatThuHoi = useCallback(
    (nv: NhanVienDichVu, dichVuId: string, tinhTrangMoi: TinhTrangThuHoi) => {
      const dv = nv.dichVu[dichVuId];
      if (!dv) return;
      const tenDv = danhMucMap.get(dichVuId)?.tenDichVu ?? dichVuId;
      if (tinhTrangMoi === 'DA_THU_HOI') {
        setXacNhanThaoTac({
          bieuTuong: 'thu-hoi-dich-vu',
          tieuDe: `Thu hồi ${tenDv}?`,
          moTa: `Xác nhận đã thu hồi ${tenDv} của ${nv.hoTen} (${nv.maNhanVien}).`,
          nhanXacNhan: 'Thu hồi',
          bienThe: 'destructive',
          thucHien: () => xuLyCapNhatThuHoi(nv.id, dichVuId, 'DA_THU_HOI'),
        });
      } else {
        setXacNhanThaoTac({
          bieuTuong: 'cho-thu-hoi',
          tieuDe: `Hoàn tác thu hồi ${tenDv}?`,
          moTa: `Chuyển ${tenDv} của ${nv.hoTen} về chưa thu hồi.`,
          nhanXacNhan: 'Hoàn tác',
          bienThe: 'primary',
          thucHien: () => xuLyCapNhatThuHoi(nv.id, dichVuId, 'CHUA_THU_HOI'),
        });
      }
    },
    [danhMucMap, xuLyCapNhatThuHoi],
  );

  const yeuCauGiaHanTheoDoiHan = useCallback(
    (item: MucTheoDoiHan) => {
      const goc = item.ngayHetHan <= ngayHienTaiIso ? ngayHienTaiIso : item.ngayHetHan;
      const hanMoi = congNamIso(goc, 1);
      setXacNhanThaoTac({
        bieuTuong: 'gia-han',
        tieuDe: `Gia hạn ${item.tenDichVu}?`,
        moTa: `Gia hạn thêm 1 năm cho ${item.doiTuong} đến ${dinhDangNgayIso(hanMoi)}.`,
        nhanXacNhan: 'Gia hạn',
        bienThe: 'primary',
        thucHien: () => xuLyGiaHanNhanhTheoDoiHan(item),
      });
    },
    [ngayHienTaiIso, xuLyGiaHanNhanhTheoDoiHan],
  );

  const yeuCauGuiGmailDon = useCallback(
    (item: MucTheoDoiHan) => {
      const danhSachEmail = item.emailThongBao.filter(Boolean).join(', ');
      setXacNhanThaoTac({
        bieuTuong: 'het-han',
        tieuDe: `Gửi nhắc hạn ${item.tenDichVu}?`,
        moTa: danhSachEmail
          ? `Gửi email nhắc cho ${item.doiTuong} tới ${danhSachEmail}.`
          : `Gửi email nhắc cho ${item.doiTuong}.`,
        nhanXacNhan: 'Gửi email',
        bienThe: 'primary',
        thucHien: () => xuLyGuiNhacGmailDon(item),
      });
    },
    [xuLyGuiNhacGmailDon],
  );

  const yeuCauGuiGmailHangLoat = useCallback(
    (items: MucTheoDoiHan[]) => {
      setXacNhanThaoTac({
        bieuTuong: 'het-han',
        tieuDe: `Gửi nhắc hạn ${dinhDangSo(items.length)} dịch vụ?`,
        moTa: 'Gửi email nhắc hạn qua Gmail tới các địa chỉ đã cấu hình.',
        nhanXacNhan: 'Gửi tất cả',
        bienThe: 'primary',
        thucHien: () => xuLyGuiNhacGmailHangLoat(items),
      });
    },
    [xuLyGuiNhacGmailHangLoat],
  );

  const xuLySaoChepCccd = async (soCccd: string) => {
    try {
      await navigator.clipboard.writeText(soCccd);
      toast.success('Đã sao chép số CCCD.');
    } catch {
      toast.error('Không thể sao chép tự động.', {
        description: 'Mở hiển thị đầy đủ số CCCD để sao chép thủ công.',
      });
    }
  };

  const xuLyXuatExcelDichVuKhoa = useCallback(async (danhMucId?: string) => {
    setDangXuatExcelKhoa(true);
    try {
      await xuatExcelDichVuHeThong(danhMucId);
      toast.success('Đã xuất danh sách dịch vụ khoa phòng ra tệp Excel.');
    } catch (err) {
      toast.error(layThongDiepLoiApi(err, 'Không thể xuất danh sách dịch vụ khoa phòng.'));
    } finally {
      setDangXuatExcelKhoa(false);
    }
  }, []);

  const datLaiBoLoc = useCallback(() => {
    setTuKhoa('');
    setBoLoc('TAT_CA');
    setLocKhoaPhong('TAT_CA');
    setHopDongLocId(null);
    setKetQuaQrGanNhat(null);
  }, []);

  const coBoLoc = boLoc !== 'TAT_CA' || locKhoaPhong !== 'TAT_CA' || Boolean(hopDongDangLoc);
  const chuaCoHoSoNao = danhSach.length === 0 && !coBoLoc && !tuKhoa.trim();

  const chipBoLoc = useMemo<TableFilterChip[]>(() => {
    const list: TableFilterChip[] = [];
    if (locKhoaPhong !== 'TAT_CA') {
      list.push({
        id: 'bo-loc-khoa',
        nhan: 'Khoa phòng',
        giaTri: locKhoaPhong,
        onRemove: () => setLocKhoaPhong('TAT_CA'),
        mobileOnly: true,
      });
    }
    if (boLoc !== 'TAT_CA') {
      list.push({
        id: 'bo-loc-trang-thai',
        nhan: 'Trạng thái',
        giaTri: NHAN_BO_LOC[boLoc],
        onRemove: () => setBoLoc('TAT_CA'),
        mobileOnly: true,
      });
    }
    return list;
  }, [boLoc, locKhoaPhong]);

  const dangXuLyXacNhan =
    kichHoatMutation.isPending ||
    giaHanNhanVienMutation.isPending ||
    giaHanHeThongMutation.isPending ||
    capNhatThuHoiMutation.isPending ||
    guiNhacGmailMutation.isPending ||
    xoaNhanVienMutation.isPending ||
    xoaHopDongMutation.isPending ||
    capNhatDichVuHeThongMutation.isPending ||
    xoaDichVuHeThongMutation.isPending;

  const dangXuLyThuHoiPanel =
    thuHoiTatCaMutation.isPending ||
    hoanTatThuHoiMutation.isPending ||
    khoiPhucLamViecMutation.isPending;

  const smtpSanSang = store.trangThaiSmtp.sanSangGui;
  const hienNutGuiNhacHeader = coQuyenQuanLy && danhSachCanGuiGmail.length > 0;

  const hanhDongHeader =
    tabHienTai === 'NHAN_VIEN' ? (
      <>
        <Button type="button" variant="outline" size="sm" onClick={() => setMoQuetQr(true)}>
          <ScanQrCode className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Quét CCCD</span>
        </Button>
        {coQuyenQuanLy ? (
          <Button type="button" variant="primary" size="sm" onClick={moThemNhanVienMoi}>
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Thêm nhân viên</span>
          </Button>
        ) : null}
      </>
    ) : tabHienTai === 'KHOA_PHONG' && (coQuyenQuanLy || store.dichVuHeThong.length > 0) ? (
      <>
        {store.dichVuHeThong.length > 0 ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            dangTai={dangXuatExcelKhoa}
            disabled={dangXuatExcelKhoa}
            onClick={() =>
              void xuLyXuatExcelDichVuKhoa(
                locDichVuKhoaId !== 'TAT_CA' ? locDichVuKhoaId : undefined,
              )
            }
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Xuất Excel</span>
          </Button>
        ) : null}
        {coQuyenQuanLy ? (
          <>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setMoNhapExcelKhoa(true)}
            >
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Nhập Excel</span>
            </Button>
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={() => {
                setLoiFormHeThong(null);
                setDichVuHeThongSuaNgoai(null);
                setKhoaMacDinhThemDichVu(null);
                setMoFormDichVuKhoa(true);
              }}
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Thêm dịch vụ khoa</span>
            </Button>
          </>
        ) : null}
      </>
    ) : tabHienTai === 'NHAC_HAN' ? (
      <>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={`Lịch sử gửi email nhắc (${dinhDangSo(store.lichSuGuiGmail.length)})`}
              onClick={() => setMoLichSuGmail(true)}
            >
              <History className="h-4 w-4" aria-hidden="true" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="bottom">
            Lịch sử gửi email nhắc ({dinhDangSo(store.lichSuGuiGmail.length)})
          </TooltipContent>
        </Tooltip>
        {coQuyenCauHinh ? (
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Cấu hình nhắc hạn"
                onClick={() => {
                  setLoiCauHinhServer(null);
                  setMoCauHinhNhacHan(true);
                }}
              >
                <Settings2 className="h-4 w-4" aria-hidden="true" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom">Cấu hình nhắc hạn</TooltipContent>
          </Tooltip>
        ) : null}
        {coQuyenQuanLy ? (
          <Button
            type="button"
            variant={hienNutGuiNhacHeader ? 'outline' : 'primary'}
            size="sm"
            onClick={() => {
              setLoiFormHeThong(null);
              setMoFormDichVuHeThong(true);
            }}
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Thêm lịch hạn</span>
          </Button>
        ) : null}
        {hienNutGuiNhacHeader ? (
          smtpSanSang ? (
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={() => yeuCauGuiGmailHangLoat(danhSachCanGuiGmail)}
            >
              <Bell className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Gửi nhắc ({dinhDangSo(danhSachCanGuiGmail.length)})</span>
            </Button>
          ) : (
            <Tooltip>
              <TooltipTrigger asChild>
                <span className="inline-flex">
                  <Button type="button" variant="primary" size="sm" disabled>
                    <Bell className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Gửi nhắc ({dinhDangSo(danhSachCanGuiGmail.length)})</span>
                  </Button>
                </span>
              </TooltipTrigger>
              <TooltipContent side="bottom">
                Vui lòng cấu hình Gmail SMTP trước khi gửi nhắc
              </TooltipContent>
            </Tooltip>
          )
        ) : null}
      </>
    ) : tabHienTai === 'HOP_DONG' && coQuyenQuanLy ? (
      <Button
        type="button"
        variant="primary"
        size="sm"
        onClick={() => {
          setLoiFormHopDong(null);
          setHopDongDangSua(null);
          setMoFormHopDong(true);
        }}
      >
        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Thêm hợp đồng</span>
      </Button>
    ) : tabHienTai === 'DANH_MUC' && coQuyenQuanLy ? (
      <Button
        type="button"
        variant="primary"
        size="sm"
        onClick={() => {
          setLoiFormDanhMuc(null);
          setMoFormThemDanhMuc(true);
        }}
      >
        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Thêm dịch vụ</span>
      </Button>
    ) : null;

  const soBoLocNhanVienMobile =
    (boLoc !== 'TAT_CA' ? 1 : 0) + (locKhoaPhong !== 'TAT_CA' ? 1 : 0);

  const { openSearch: moTimKiemHeader } = useMobileHeaderSearch(
    tabHienTai === 'NHAN_VIEN'
      ? {
          value: tuKhoa,
          placeholder: 'Tìm tên, CCCD, dịch vụ, hợp đồng...',
          ariaLabel: 'Tìm nhân viên, số CCCD, dịch vụ hoặc hợp đồng',
          onValueChange: xuLyThayDoiTimKiem,
          onClear: () => {
            setTuKhoa('');
            setMoGoiYHopDong(false);
            setKetQuaQrGanNhat(null);
          },
        }
      : null,
  );

  return (
    <div
      className={cn(
        'flex min-h-0 flex-1 flex-col gap-3 lg:h-[calc(100dvh-84px)] lg:min-h-[480px]',
        canRevealSauTaiLanh && 'mac-content-reveal',
      )}
    >
      {/* Mobile (< 1024px) tab Nhân viên: Gom Quét CCCD + Tìm kiếm + Bộ lọc lên 1 viên thuốc đỉnh phải & nút + FAB góc dưới phải */}
      {tabHienTai === 'NHAN_VIEN' ? (
        <>
          <MobileTopPillActions>
            <MobileTopPillButton
              ariaLabel="Quét mã QR CCCD"
              onClick={() => setMoQuetQr(true)}
            >
              <ScanQrCode className="h-[19px] w-[19px]" aria-hidden="true" />
            </MobileTopPillButton>
            <MobileTopPillButton
              ariaLabel="Tìm kiếm nhân viên"
              onClick={moTimKiemHeader}
            >
              <Search className="h-[19px] w-[19px]" aria-hidden="true" />
            </MobileTopPillButton>
            <MobileTopPillButton
              ariaLabel="Bộ lọc nhân viên"
              active={moLocMobile || soBoLocNhanVienMobile > 0}
              badgeCount={soBoLocNhanVienMobile}
              onClick={() => setMoLocMobile(true)}
            >
              <Filter
                filled={soBoLocNhanVienMobile > 0}
                className="h-[19px] w-[19px]"
                aria-hidden="true"
              />
            </MobileTopPillButton>
          </MobileTopPillActions>

          {coQuyenQuanLy ? (
            <MobileFloatingFab>
              <button
                type="button"
                aria-label="Thêm nhân viên mới"
                onClick={moThemNhanVienMoi}
                className="tg-primary-fab inline-flex h-[52px] w-[52px] cursor-pointer items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
              >
                <Plus className="h-6 w-6" strokeWidth={2.2} aria-hidden="true" />
              </button>
            </MobileFloatingFab>
          ) : null}
        </>
      ) : tabHienTai === 'NHAC_HAN' && coQuyenQuanLy ? (
        <MobileFloatingFab>
          <button
            type="button"
            aria-label="Thêm lịch hạn dịch vụ"
            onClick={() => {
              setLoiFormHeThong(null);
              setMoFormDichVuHeThong(true);
            }}
            className="tg-primary-fab inline-flex h-[52px] w-[52px] cursor-pointer items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
          >
            <Plus className="h-6 w-6" strokeWidth={2.2} aria-hidden="true" />
          </button>
        </MobileFloatingFab>
      ) : tabHienTai === 'HOP_DONG' && coQuyenQuanLy ? (
        <MobileFloatingFab>
          <button
            type="button"
            aria-label="Thêm hợp đồng mới"
            onClick={() => {
              setLoiFormHopDong(null);
              setHopDongDangSua(null);
              setMoFormHopDong(true);
            }}
            className="tg-primary-fab inline-flex h-[52px] w-[52px] cursor-pointer items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
          >
            <Plus className="h-6 w-6" strokeWidth={2.2} aria-hidden="true" />
          </button>
        </MobileFloatingFab>
      ) : tabHienTai === 'DANH_MUC' && coQuyenQuanLy ? (
        <MobileFloatingFab>
          <button
            type="button"
            aria-label="Thêm dịch vụ mới"
            onClick={() => {
              setLoiFormDanhMuc(null);
              setMoFormThemDanhMuc(true);
            }}
            className="tg-primary-fab inline-flex h-[52px] w-[52px] cursor-pointer items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
          >
            <Plus className="h-6 w-6" strokeWidth={2.2} aria-hidden="true" />
          </button>
        </MobileFloatingFab>
      ) : null}

      {/* Thanh tiêu đề thống nhất + 5 phân hệ + nút thao tác trên cùng 1 hàng */}
      <div className="flex min-h-9 shrink-0 flex-wrap items-center justify-between gap-x-4 gap-y-2.5">
        <div className="flex min-w-0 max-w-full flex-wrap items-center gap-x-4 gap-y-2">
          <h1
            title={TEN_TRANG.DICH_VU}
            className="sr-only min-w-0 whitespace-nowrap text-[length:var(--text-page-title)] font-semibold leading-snug tracking-tight text-[var(--text-primary)] lg:not-sr-only"
          >
            {TEN_TRANG.DICH_VU}
          </h1>
          <MacSegmentedControl<TabDichVuCntt>
            vaiTro="tablist"
            nhanAria="Chuyển mục quản lý dịch vụ"
            cuonNgang
            className="max-w-full"
            giaTri={tabHienTai}
            onChange={setTabHienTai}
            danhSach={[
              { giaTri: 'NHAN_VIEN', nhan: 'Nhân viên' },
              { giaTri: 'KHOA_PHONG', nhan: 'Khoa phòng' },
              { giaTri: 'NHAC_HAN', nhan: 'Thời hạn' },
              { giaTri: 'HOP_DONG', nhan: 'Hợp đồng' },
              { giaTri: 'DANH_MUC', nhan: 'Danh mục' },
            ]}
          />
        </div>

        {hanhDongHeader ? (
          <div className="hidden w-full flex-wrap items-center justify-end gap-2 md:flex sm:w-auto">
            {hanhDongHeader}
          </div>
        ) : null}
      </div>

      <MacTabStage<TabDichVuCntt>
        activeKey={tabHienTai}
        order={THU_TU_TAB}
        keepAliveKeys={THU_TU_TAB}
        fillHeight
        panelRole="tabpanel"
        panelClassName={(k) => (k === 'NHAN_VIEN' ? 'gap-3' : undefined)}
        renderPanel={(panelTab, { isActive }) => {
          if (panelTab === 'NHAN_VIEN') {
            return (
              <>
          {/* Mobile (< 768px): 1 dòng tóm tắt số lượng + Xóa lọc đồng nhất toàn hệ thống */}
          <div className="flex items-center justify-between gap-2 px-1 text-[length:var(--text-caption)] tabular-nums text-[var(--text-primary)] md:hidden">
            <span className="font-medium opacity-70">
              {`${dinhDangSo(danhSachLoc.length)} nhân viên`}
            </span>
            {coBoLoc || tuKhoa.trim() ? (
              <button
                type="button"
                onClick={datLaiBoLoc}
                className="-my-2 inline-flex min-h-[44px] cursor-pointer items-center px-1 font-medium text-[var(--primary)] focus-visible:outline-2 focus-visible:outline-[var(--primary)]"
              >
                {soBoLocNhanVienMobile > 0 ? `Xóa lọc (${soBoLocNhanVienMobile})` : 'Xóa tìm kiếm'}
              </button>
            ) : null}
          </div>

          <TableToolbar
            className="hidden md:block"
            search={
              <MacSearchInput
                value={tuKhoa}
                onValueChange={xuLyThayDoiTimKiem}
                onClear={() => {
                  setTuKhoa('');
                  setMoGoiYHopDong(false);
                  setKetQuaQrGanNhat(null);
                }}
                onFocus={() => {
                  if (tuKhoa.trim().length > 0) setMoGoiYHopDong(true);
                }}
                onBlur={() => setMoGoiYHopDong(false)}
                onKeyDown={(e) => {
                  if (!moGoiYHopDong || hopDongKhopTimKiem.length === 0) return;
                  if (e.key === 'Escape') {
                    e.preventDefault();
                    setMoGoiYHopDong(false);
                  } else if (e.key === 'ArrowDown') {
                    e.preventDefault();
                    setHopDongActiveIdx((prev) => (prev + 1) % hopDongKhopTimKiem.length);
                  } else if (e.key === 'ArrowUp') {
                    e.preventDefault();
                    setHopDongActiveIdx(
                      (prev) => (prev - 1 + hopDongKhopTimKiem.length) % hopDongKhopTimKiem.length,
                    );
                  } else if (e.key === 'Enter') {
                    const target =
                      hopDongKhopTimKiem[Math.min(hopDongActiveIdx, hopDongKhopTimKiem.length - 1)];
                    if (target) {
                      e.preventDefault();
                      chonLocHopDong(target);
                    }
                  }
                }}
                aria-expanded={
                  isActive && moGoiYHopDong && hopDongKhopTimKiem.length > 0 ? true : undefined
                }
                aria-controls={
                  isActive && moGoiYHopDong && hopDongKhopTimKiem.length > 0
                    ? hopDongListboxId
                    : undefined
                }
                placeholder="Tìm tên, CCCD, dịch vụ, hợp đồng..."
                aria-label="Tìm nhân viên, số CCCD, mã QR, dịch vụ hoặc hợp đồng"
                className="min-w-0 flex-1 sm:flex-none"
              >
                <GoiYHopDongDropdown
                  open={isActive && moGoiYHopDong}
                  tuKhoa={tuKhoa}
                  ketQua={hopDongKhopTimKiem}
                  activeIdx={hopDongActiveIdx}
                  listboxId={hopDongListboxId}
                  demNhanVienTheoHopDong={demNhanVienTheoHopDong}
                  onHoverIdx={setHopDongActiveIdx}
                  onChonHopDong={chonLocHopDong}
                  onXemChiTietHopDong={(hd) => {
                    setMoGoiYHopDong(false);
                    setHopDongDangXemId(hd.id);
                  }}
                />
              </MacSearchInput>
            }
            filter={
              <>
                {coBoLoc ? (
                  <TableClearFilterButton
                    onClick={() => {
                      setBoLoc('TAT_CA');
                      setLocKhoaPhong('TAT_CA');
                      setHopDongLocId(null);
                    }}
                  />
                ) : null}
                <TableFilterButton
                  title="Bộ lọc nhân viên"
                  mobileTitle="Bộ lọc"
                  open={isActive && moLocMobile}
                  onOpenChange={setMoLocMobile}
                  activeCount={(boLoc !== 'TAT_CA' ? 1 : 0) + (locKhoaPhong !== 'TAT_CA' ? 1 : 0)}
                  onReset={() => {
                    setBoLoc('TAT_CA');
                    setLocKhoaPhong('TAT_CA');
                    setHopDongLocId(null);
                  }}
                >
                  <TableFilterField label="Khoa phòng">
                    <MacSelect
                      size="md"
                      value={locKhoaPhong}
                      onChange={(val) => setLocKhoaPhong(val)}
                      options={tuyChonKhoaPhong}
                      ariaLabel="Lọc nhân viên theo khoa phòng"
                      className="w-full"
                    />
                  </TableFilterField>
                  <TableFilterField label="Trạng thái">
                    <MacSelect
                      size="md"
                      searchable={false}
                      value={boLoc}
                      onChange={(val) => setBoLoc(val as BoLocNhanVien)}
                      options={TUY_CHON_BO_LOC}
                      ariaLabel="Lọc danh sách nhân viên theo trạng thái dịch vụ"
                      className="w-full"
                    />
                  </TableFilterField>
                </TableFilterButton>
              </>
            }
            chips={chipBoLoc}
            onResetFilters={() => {
              setBoLoc('TAT_CA');
              setLocKhoaPhong('TAT_CA');
              setHopDongLocId(null);
            }}
          />

          {/* Dải lọc gọn khi đang chọn lọc theo một hợp đồng cụ thể */}
          {hopDongDangLoc ? (
            <div
              role="status"
              aria-live="polite"
              className="flex shrink-0 flex-wrap items-center justify-between gap-2 rounded-[var(--radius-8)] bg-[var(--primary-soft)] px-4 py-2 text-[length:var(--text-caption)] text-[var(--primary)] md:-mx-4 md:rounded-none md:px-4 lg:-mx-6 lg:px-6"
            >
              <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5">
                <FileSpreadsheet className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="font-medium">Hợp đồng:</span>
                <span className="font-mono font-medium tabular-nums">
                  {hopDongDangLoc.maHopDong}
                </span>
                <span
                  aria-hidden="true"
                  className="h-3 w-px shrink-0 bg-[var(--border-strong)]"
                />
                <span className="truncate text-[var(--text-primary)] opacity-85">
                  {hopDongDangLoc.tenHopDong}
                </span>
                <span
                  aria-hidden="true"
                  className="h-3 w-px shrink-0 bg-[var(--border-strong)]"
                />
                <span className="whitespace-nowrap text-[var(--text-primary)] opacity-75 tabular-nums">
                  {dinhDangSo(danhSachLoc.length)} nhân viên
                </span>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="min-h-[44px] px-2.5 text-[length:var(--text-caption)] font-medium text-current md:min-h-[28px] md:px-2"
                  onClick={() => setHopDongDangXemId(hopDongDangLoc.id)}
                >
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Chi tiết</span>
                </Button>
                <TableActionIconButton
                  tooltip="Bỏ lọc hợp đồng"
                  nhan="Bỏ lọc hợp đồng"
                  icon={<X className="h-3.5 w-3.5" aria-hidden="true" />}
                  onClick={() => setHopDongLocId(null)}
                />
              </div>
            </div>
          ) : null}

          {/* Phản hồi gọn khi vừa quét QR CCCD */}
          {ketQuaQrGanNhat ? (
            <div
              role="status"
              aria-live="polite"
              className={cn(
                'flex shrink-0 flex-wrap items-center justify-between gap-2 rounded-[var(--radius-8)] px-4 py-2.5 text-[length:var(--text-caption)] md:-mx-4 md:rounded-none md:px-4 lg:-mx-6 lg:px-6',
                ketQuaQrGanNhat.timThay
                  ? 'bg-[var(--primary-soft)] text-[var(--primary)]'
                  : 'bg-[var(--warning-soft)] text-[var(--warning)]',
              )}
            >
              <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5">
                <ScanQrCode className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="font-medium">
                  {ketQuaQrGanNhat.timThay
                    ? 'Đã nhận diện QR CCCD:'
                    : 'Chưa tìm thấy nhân viên:'}
                </span>
                <span className="font-mono font-medium">
                  {cheBotSoCccd(ketQuaQrGanNhat.parsed.soCccd)}
                </span>
                {ketQuaQrGanNhat.parsed.hoTen ? (
                  <span>· {ketQuaQrGanNhat.parsed.hoTen}</span>
                ) : null}
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                {!ketQuaQrGanNhat.timThay && coQuyenQuanLy ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="min-h-[44px] px-2.5 text-[length:var(--text-caption)] font-medium text-current md:min-h-[28px]"
                    onClick={() => moThemNhanVienTuQr(ketQuaQrGanNhat.parsed)}
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Thêm nhân viên</span>
                  </Button>
                ) : null}
                <TableActionIconButton
                  tooltip="Đóng"
                  nhan="Đóng thông báo quét QR"
                  icon={<X className="h-3.5 w-3.5" aria-hidden="true" />}
                  onClick={() => {
                    setKetQuaQrGanNhat(null);
                    setTuKhoa('');
                  }}
                />
              </div>
            </div>
          ) : null}

          {/* Trạng thái rỗng: phân biệt rõ chưa có dữ liệu gốc vs lọc không khớp */}
          {danhSachLoc.length === 0 ? (
            <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden rounded-[var(--radius-mobile-card)] bg-[var(--tg-mobile-card)] shadow-[var(--tg-card-shadow)] md:-mx-4 md:-mb-8 md:rounded-none md:border-t md:border-[var(--border)] md:bg-[var(--bg-canvas)] md:shadow-none lg:-mx-6 lg:-mb-3">
              {chuaCoHoSoNao ? (
                <EmptyState
                  minhHoa="trang-thai/nguoi-dung"
                  tieuDe="Chưa có hồ sơ nhân viên"
                  moTa="Thêm nhân viên hoặc quét mã QR trên CCCD để bắt đầu quản lý dịch vụ."
                  hanhDong={
                    <>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setMoQuetQr(true)}
                      >
                        <ScanQrCode className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Quét CCCD</span>
                      </Button>
                      {coQuyenQuanLy ? (
                        <Button
                          type="button"
                          variant="primary"
                          size="sm"
                          onClick={moThemNhanVienMoi}
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Thêm nhân viên</span>
                        </Button>
                      ) : null}
                    </>
                  }
                  className="!rounded-none !bg-transparent !shadow-none min-h-[260px] md:min-h-[calc(100dvh-250px)] lg:min-h-0"
                />
              ) : (
                <EmptyState
                  minhHoa={hopDongDangLoc ? 'trang-thai/hop-dong' : 'bo-loc/nhan-vien'}
                  tieuDe={
                    hopDongDangLoc
                      ? 'Chưa có nhân viên sử dụng hợp đồng này'
                      : 'Không tìm thấy nhân viên'
                  }
                  moTa={
                    hopDongDangLoc
                      ? `Hợp đồng ${hopDongDangLoc.maHopDong} chưa có nhân viên nào đang sử dụng dịch vụ thuộc phạm vi.`
                      : 'Thử đổi tên nhân viên, số CCCD, tên dịch vụ, hợp đồng hoặc nhấn "Đặt lại".'
                  }
                  hanhDong={
                    <>
                      {hopDongDangLoc ? (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setHopDongDangXemId(hopDongDangLoc.id)}
                        >
                          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Chi tiết hợp đồng</span>
                        </Button>
                      ) : null}
                      <TableClearFilterButton variant="control" onClick={datLaiBoLoc} />
                    </>
                  }
                  className="!rounded-none !bg-transparent !shadow-none min-h-[260px] md:min-h-[calc(100dvh-250px)] lg:min-h-0"
                />
              )}
            </div>
          ) : (
            <div className="grid min-h-0 min-w-0 flex-1 grid-cols-1 gap-3.5 md:-mx-4 md:-mb-8 md:gap-0 md:border-t md:border-[var(--border)] md:bg-[var(--bg-canvas)] lg:-mx-6 lg:-mb-3 lg:grid-cols-[272px_minmax(0,1fr)] xl:grid-cols-[288px_minmax(0,1fr)]">
              {/* Cột trái: Danh sách nhân viên */}
              <section
                aria-label="Danh sách nhân viên"
                className="flex min-h-0 min-w-0 flex-col overflow-hidden rounded-[var(--radius-mobile-card)] bg-[var(--tg-mobile-card)] shadow-[var(--tg-card-shadow)] md:rounded-none md:border-b md:border-[var(--border)] md:bg-[var(--bg-canvas)] md:shadow-none lg:border-b-0 lg:border-r"
              >
                <div
                  role="listbox"
                  aria-label="Kết quả nhân viên"
                  className="mac-scroll-clean flex max-h-[268px] min-h-0 flex-1 flex-col divide-y divide-[var(--tg-mobile-hairline)] overflow-y-auto py-1 md:divide-y-0 md:py-1.5 lg:max-h-none lg:overscroll-contain lg:pb-3"
                >
                  {danhSachLoc.map((nv) => {
                    const dangChon = nhanVienHienTai?.id === nv.id;
                    const nghiViec = nv.trangThaiLamViec === 'DA_NGHI_VIEC';
                    const tienDo = nghiViec ? tinhTienDoThuHoi(nv) : null;
                    const canhBao = nghiViec
                      ? null
                      : layCanhBaoCaoNhatNhanVien(nv, ngayHienTaiIso, nguongCanhBaoMax);
                    const dichVuKhopIds = dichVuKhopTheoNvMap.get(nv.id);
                    const mucDichVuKhop =
                      dichVuKhopIds && dichVuKhopIds.length > 0
                        ? dichVuKhopIds.length === 1
                          ? (() => {
                              const id = dichVuKhopIds[0]!;
                              const ten = danhMucMap.get(id)?.tenDichVu ?? id;
                              const tk = nv.dichVu[id]?.thongTinQuanLy?.trim() ?? '';
                              return {
                                phan: tk ? [ten, tk] : [ten],
                                laTaiKhoanCuoi: Boolean(tk),
                                tieuDe: tk ? `${ten} | ${tk}` : ten,
                              };
                            })()
                          : (() => {
                              const names = dichVuKhopIds.map(
                                (id) => danhMucMap.get(id)?.tenDichVu ?? id,
                              );
                              return {
                                phan: names,
                                laTaiKhoanCuoi: false,
                                tieuDe: names.join(' | '),
                              };
                            })()
                        : null;

                    return (
                      <button
                        key={nv.id}
                        type="button"
                        role="option"
                        aria-selected={dangChon}
                        onClick={() => xuLyChonNhanVien(nv.id)}
                        className={cn(
                          'flex w-full min-w-0 cursor-pointer items-center gap-3 px-4 py-3 text-left transition-colors duration-[var(--duration-fast)] active:bg-[var(--tg-mobile-card-active)] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)] md:py-2.5 lg:flex-col lg:items-stretch lg:gap-1 lg:pl-6 lg:pr-4',
                          dangChon
                            ? 'bg-transparent lg:bg-[var(--bg-row-selected)]'
                            : 'bg-transparent [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-row-hover)]',
                        )}
                      >
                        {/* Biểu tượng nhân sự kính mờ MyDNC-Icon (chỉ Mobile/Tablet < 1024px) */}
                        <MyDncAppIcon id="nhan-vien" size={38} className="lg:hidden" />

                        <div className="flex min-w-0 flex-1 flex-col gap-1">
                          <div className="flex min-w-0 items-center justify-between gap-2">
                            <p
                              className={cn(
                                'truncate text-[length:var(--text-body)] font-semibold leading-snug lg:text-[length:var(--text-label)] lg:font-medium',
                                dangChon ? 'text-[var(--primary)]' : 'text-[var(--text-primary)]',
                              )}
                            >
                              {nv.hoTen}
                            </p>

                            {nghiViec ? (
                              <span
                                className={cn(
                                  'hidden shrink-0 rounded-full px-2 py-0.5 text-[length:var(--text-caption)] font-normal leading-none whitespace-nowrap tabular-nums lg:inline-flex',
                                  nv.daHoanTatThuHoi
                                    ? 'bg-[var(--bg-subtle)] text-[var(--text-primary)] opacity-75'
                                    : (tienDo?.chuaThuHoi ?? 0) > 0
                                      ? 'bg-[var(--error-soft)] text-[var(--error)]'
                                      : 'bg-[var(--warning-soft)] text-[var(--warning)]',
                                )}
                              >
                                {nv.daHoanTatThuHoi
                                  ? 'Đã thu hồi'
                                  : (tienDo?.chuaThuHoi ?? 0) > 0
                                    ? `Còn ${dinhDangSo(tienDo!.chuaThuHoi)} chưa thu hồi`
                                    : 'Chờ hoàn tất thu hồi'}
                              </span>
                            ) : canhBao ? (
                              <span
                                title={THONG_TIN_TRANG_THAI_DICH_VU[canhBao].nhan}
                                className="inline-flex shrink-0 items-center"
                              >
                                <ChamTrangThaiDichVu trangThai={canhBao} size="sm" />
                              </span>
                            ) : null}
                          </div>

                          <div className="flex min-w-0 items-center gap-2 text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-75">
                            <span className="shrink-0 font-mono tabular-nums">{nv.maNhanVien}</span>
                            <span
                              aria-hidden="true"
                              className="h-3 w-px shrink-0 bg-[var(--border-strong)]"
                            />
                            <span className="inline-flex min-w-0 items-center gap-1.5">
                              <Hospital
                                className="hidden h-3.5 w-3.5 shrink-0 lg:inline-block"
                                aria-hidden="true"
                              />
                              <span className="truncate">{nv.khoaPhong}</span>
                            </span>
                          </div>

                          {nghiViec ? (
                            <div
                              className={cn(
                                'flex min-w-0 items-center gap-1.5 pt-0.5 text-[length:var(--text-caption)] font-medium leading-snug tabular-nums lg:hidden',
                                nv.daHoanTatThuHoi
                                  ? 'text-[var(--text-primary)] opacity-70'
                                  : (tienDo?.chuaThuHoi ?? 0) > 0
                                    ? 'text-[var(--error)]'
                                    : 'text-[var(--warning)]',
                              )}
                            >
                              <MyDncIcon
                                id={
                                  nv.daHoanTatThuHoi
                                    ? 'hoan-tat-thu-hoi'
                                    : (tienDo?.chuaThuHoi ?? 0) > 0
                                      ? 'thu-hoi-dich-vu'
                                      : 'cho-thu-hoi'
                                }
                                size={16}
                              />
                              <span className="truncate">
                                {nv.daHoanTatThuHoi
                                  ? 'Đã hoàn tất thu hồi'
                                  : (tienDo?.chuaThuHoi ?? 0) > 0
                                    ? `Còn ${dinhDangSo(tienDo!.chuaThuHoi)} chưa thu hồi`
                                    : 'Chờ hoàn tất thu hồi'}
                              </span>
                            </div>
                          ) : null}

                          {mucDichVuKhop ? (
                            <div
                              title={mucDichVuKhop.tieuDe}
                              className="flex min-w-0 items-center gap-2 text-[length:var(--text-caption)] font-medium text-[var(--primary)]"
                            >
                              {mucDichVuKhop.phan.map((part, idx) => (
                                <span
                                  key={`${idx}-${part}`}
                                  className={cn(
                                    'inline-flex items-center gap-2',
                                    idx === mucDichVuKhop.phan.length - 1 ? 'min-w-0' : 'shrink-0',
                                  )}
                                >
                                  {idx > 0 ? (
                                    <span
                                      aria-hidden="true"
                                      className="h-3 w-px shrink-0 bg-[var(--border-strong)]"
                                    />
                                  ) : null}
                                  <span
                                    className={cn(
                                      idx === mucDichVuKhop.phan.length - 1
                                        ? 'truncate'
                                        : 'whitespace-nowrap',
                                      mucDichVuKhop.laTaiKhoanCuoi &&
                                        idx === mucDichVuKhop.phan.length - 1 &&
                                        'font-mono',
                                    )}
                                  >
                                    {part}
                                  </span>
                                </span>
                              ))}
                            </div>
                          ) : null}
                        </div>

                        <MobileRowChevronSvg className="lg:hidden" />
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* Cột phải: Hồ sơ nhân viên + Bảng dịch vụ CNTT */}
              <div
                ref={chiTietRef}
                className="mb-14 flex min-h-0 min-w-0 flex-col overflow-hidden rounded-[var(--radius-mobile-card)] bg-[var(--tg-mobile-card)] shadow-[var(--tg-card-shadow)] scroll-mt-4 md:mb-0 md:rounded-none md:bg-[var(--bg-canvas)] md:shadow-none"
              >
                {nhanVienHienTai ? (
                  <section
                    aria-label="Hồ sơ nhân viên và danh sách dịch vụ"
                    className="flex min-h-0 flex-1 flex-col bg-transparent md:bg-[var(--bg-canvas)]"
                  >
                    {/* Dải đầu hồ sơ nhân viên — Mobile (< 768px): bố cục gọn chuẩn MyDNC × Telegram, không dấu | treo lẻ */}
                    <div className="space-y-3 bg-transparent px-4 py-4 md:hidden">
                      <div className="flex items-start gap-3">
                        <MyDncAppIcon id="nhan-vien" size={44} className="mt-0.5" />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <h2 className="truncate text-[length:var(--text-subheading)] font-semibold leading-snug tracking-tight text-[var(--text-primary)]">
                              {nhanVienHienTai.hoTen}
                            </h2>
                            {nhanVienHienTai.trangThaiLamViec === 'DA_NGHI_VIEC' ? (
                              <span
                                className={cn(
                                  'nhan-trang-thai-in inline-flex items-center rounded-full px-2 py-0.5 text-[length:var(--text-caption)] font-normal whitespace-nowrap',
                                  nhanVienHienTai.daHoanTatThuHoi
                                    ? 'bg-[var(--bg-subtle)] text-[var(--text-primary)]'
                                    : 'bg-[var(--error-soft)] text-[var(--error)]',
                                )}
                              >
                                {nhanVienHienTai.daHoanTatThuHoi
                                  ? 'Đã thu hồi'
                                  : 'Đã nghỉ việc'}
                              </span>
                            ) : null}
                          </div>
                          <p className="mt-0.5 flex min-w-0 items-center gap-1.5 text-[length:var(--text-caption)] leading-snug text-[var(--text-primary)] opacity-70">
                            <span className="shrink-0 font-mono font-medium tabular-nums">
                              {nhanVienHienTai.maNhanVien}
                            </span>
                            <span aria-hidden="true" className="opacity-45">
                              |
                            </span>
                            <span className="truncate">{nhanVienHienTai.khoaPhong}</span>
                          </p>
                        </div>

                        {coQuyenQuanLy ? (
                          <div className="-mr-2 -mt-1.5 flex shrink-0 items-center">
                            <button
                              type="button"
                              aria-label={`Chỉnh sửa hồ sơ ${nhanVienHienTai.hoTen}`}
                              onClick={() => moSuaNhanVien(nhanVienHienTai)}
                              className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full text-[var(--text-primary)] opacity-75 transition-[background-color,opacity,transform] duration-[var(--duration-fast)] active:scale-[0.92] active:bg-[var(--bg-subtle)] active:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)]"
                            >
                              <MobileRowEditSvg />
                            </button>
                            <button
                              type="button"
                              aria-label={`Xóa hồ sơ ${nhanVienHienTai.hoTen}`}
                              onClick={() => yeuCauXoaNhanVien(nhanVienHienTai)}
                              className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full text-[var(--error)] opacity-90 transition-[background-color,opacity,transform] duration-[var(--duration-fast)] active:scale-[0.92] active:bg-[var(--error-soft)] active:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--error)]"
                            >
                              <MobileRowDeleteSvg />
                            </button>
                          </div>
                        ) : null}
                      </div>

                      {/* Khối thông tin phụ gọn sạch: mỗi trường 1 hàng rõ nhãn-giá trị, không vỡ dấu | */}
                      <div className="divide-y divide-[var(--tg-mobile-hairline)] rounded-[16px] bg-[var(--tg-mobile-inset-bg)] px-3.5 text-[length:var(--text-caption)] text-[var(--text-primary)]">
                        <div className="flex min-h-[42px] items-center justify-between gap-2 py-1.5">
                          <span className="shrink-0 opacity-65">CCCD</span>
                          <div className="flex min-w-0 items-center">
                            <span className="truncate font-mono font-medium tabular-nums">
                              {hienDayDuCccd
                                ? nhanVienHienTai.soCccd
                                : cheBotSoCccd(nhanVienHienTai.soCccd)}
                            </span>
                            <div className="-my-2 -mr-2 ml-1 flex shrink-0 items-center">
                              <button
                                type="button"
                                aria-label={
                                  hienDayDuCccd ? 'Che bớt số CCCD' : 'Hiện đầy đủ số CCCD'
                                }
                                onClick={() => setHienDayDuCccd((v) => !v)}
                                className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full text-[var(--text-primary)] opacity-70 transition-[background-color,opacity,transform] duration-[var(--duration-fast)] active:scale-[0.92] active:bg-[var(--tg-mobile-card-active)] active:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)]"
                              >
                                {hienDayDuCccd ? (
                                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                                ) : (
                                  <Eye className="h-4 w-4" aria-hidden="true" />
                                )}
                              </button>
                              <button
                                type="button"
                                aria-label="Sao chép số CCCD"
                                onClick={() => void xuLySaoChepCccd(nhanVienHienTai.soCccd)}
                                className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full text-[var(--text-primary)] opacity-70 transition-[background-color,opacity,transform] duration-[var(--duration-fast)] active:scale-[0.92] active:bg-[var(--tg-mobile-card-active)] active:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)]"
                              >
                                <Copy className="h-4 w-4" aria-hidden="true" />
                              </button>
                            </div>
                          </div>
                        </div>

                        {nhanVienHienTai.chucDanh?.trim() ? (
                          <div className="flex min-h-[38px] items-center justify-between gap-3 py-1.5">
                            <span className="shrink-0 opacity-65">Chức danh</span>
                            <span className="min-w-0 truncate text-right font-medium">
                              {nhanVienHienTai.chucDanh}
                            </span>
                          </div>
                        ) : null}

                        {nhanVienHienTai.soDienThoai?.trim() ? (
                          <div className="flex min-h-[38px] items-center justify-between gap-3 py-1.5">
                            <span className="shrink-0 opacity-65">SĐT</span>
                            <span className="min-w-0 truncate text-right font-mono font-medium tabular-nums">
                              {nhanVienHienTai.soDienThoai}
                            </span>
                          </div>
                        ) : null}
                      </div>

                      {coQuyenQuanLy && nhanVienHienTai.trangThaiLamViec === 'DANG_LAM_VIEC' ? (
                        <div className="flex items-center gap-2">
                          {dichVuCoTheCapThem.length > 0 ? (
                            <Popover open={moPopoverCapThem} onOpenChange={setMoPopoverCapThem}>
                              <PopoverTrigger asChild>
                                <button
                                  type="button"
                                  className="inline-flex min-h-[44px] min-w-0 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[var(--primary-soft)] px-2.5 text-[length:var(--text-label)] font-semibold text-[var(--primary)] transition-[background-color,transform] duration-[110ms] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] min-[360px]:px-3.5"
                                >
                                  <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
                                  <span className="truncate">Cấp dịch vụ</span>
                                </button>
                              </PopoverTrigger>
                              <PopoverContent
                                align="start"
                                sideOffset={6}
                                className="w-[min(280px,calc(100vw-32px))] p-1.5"
                              >
                                <div className="mac-scroll-clean max-h-[240px] space-y-0.5 overflow-y-auto">
                                  {dichVuCoTheCapThem.map((dm) => (
                                    <button
                                      key={dm.id}
                                      type="button"
                                      onClick={() => {
                                        setMoPopoverCapThem(false);
                                        moSuaDichVuNhanVien(nhanVienHienTai.id, dm.id);
                                      }}
                                      className="flex min-h-[44px] w-full cursor-pointer items-center gap-2.5 rounded-[var(--radius-6)] px-3 py-2 text-left transition-colors active:bg-[var(--tg-mobile-card-active)] focus-visible:outline-2 focus-visible:outline-[var(--primary)]"
                                    >
                                      <MyDncIcon
                                        id={timIconDichVuCntt(dm.tenDichVu, dm.maDichVu)}
                                        size={24}
                                      />
                                      <span className="min-w-0 flex-1">
                                        <span className="block truncate text-[length:var(--text-label)] font-medium text-[var(--text-primary)]">
                                          {dm.tenDichVu}
                                        </span>
                                        {dm.moTaQuanLy ? (
                                          <span className="block truncate text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-70">
                                            {dm.moTaQuanLy}
                                          </span>
                                        ) : null}
                                      </span>
                                    </button>
                                  ))}
                                </div>
                              </PopoverContent>
                            </Popover>
                          ) : null}

                          <button
                            type="button"
                            onClick={() => {
                              setLoiNghiViec(null);
                              setMoNghiViecDialog(true);
                            }}
                            className="inline-flex min-h-[44px] min-w-0 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[var(--error-soft)] px-2.5 text-[length:var(--text-label)] font-semibold text-[var(--error)] transition-[background-color,transform] duration-[110ms] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--error)] min-[360px]:px-3.5"
                          >
                            <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
                            <span className="truncate">Báo nghỉ việc</span>
                          </button>
                        </div>
                      ) : null}
                    </div>

                    {/* Dải đầu hồ sơ nhân viên — Tablet & Desktop (>= 768px): giữ nguyên 100% */}
                    <div className="hidden shrink-0 flex-col gap-3 bg-[var(--bg-canvas)] px-4 py-4 md:flex sm:flex-row sm:items-center sm:justify-between lg:px-6">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="text-[length:var(--text-subheading)] font-semibold leading-snug tracking-tight text-[var(--text-primary)] text-balance">
                            {nhanVienHienTai.hoTen}
                          </h2>
                          {nhanVienHienTai.trangThaiLamViec === 'DA_NGHI_VIEC' ? (
                            <span
                              className={cn(
                                'nhan-trang-thai-in inline-flex items-center rounded-full px-2.5 py-0.5 text-[length:var(--text-caption)] font-normal whitespace-nowrap',
                                nhanVienHienTai.daHoanTatThuHoi
                                  ? 'bg-[var(--bg-subtle)] text-[var(--text-primary)]'
                                  : 'bg-[var(--error-soft)] text-[var(--error)]',
                              )}
                            >
                              {nhanVienHienTai.daHoanTatThuHoi
                                ? 'Đã nghỉ việc · Đã thu hồi'
                                : 'Đã nghỉ việc'}
                            </span>
                          ) : null}
                        </div>

                        <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-[length:var(--text-caption)] text-[var(--text-primary)]">
                          <span className="font-mono font-medium tabular-nums">
                            {nhanVienHienTai.maNhanVien}
                          </span>

                          <span className="inline-flex items-center gap-1">
                            <span
                              aria-hidden="true"
                              className="mr-1.5 h-3.5 w-px shrink-0 bg-[var(--border-strong)]"
                            />
                            <span className="opacity-75">CCCD:</span>
                            <span className="font-mono font-medium tabular-nums">
                              {hienDayDuCccd
                                ? nhanVienHienTai.soCccd
                                : cheBotSoCccd(nhanVienHienTai.soCccd)}
                            </span>
                            <span className="ml-0.5 inline-flex items-center gap-0.5">
                              <TableActionIconButton
                                tooltip={hienDayDuCccd ? 'Che bớt số CCCD' : 'Hiện đầy đủ số CCCD'}
                                nhan={hienDayDuCccd ? 'Che bớt số CCCD' : 'Hiện đầy đủ số CCCD'}
                                icon={
                                  hienDayDuCccd ? (
                                    <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                                  ) : (
                                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                                  )
                                }
                                onClick={() => setHienDayDuCccd((v) => !v)}
                                className="h-6 w-6"
                              />
                              <TableActionIconButton
                                tooltip="Sao chép số CCCD"
                                nhan="Sao chép số CCCD"
                                icon={<Copy className="h-3.5 w-3.5" aria-hidden="true" />}
                                onClick={() => void xuLySaoChepCccd(nhanVienHienTai.soCccd)}
                                className="h-6 w-6"
                              />
                            </span>
                          </span>

                          <span className="inline-flex items-center gap-1.5">
                            <span
                              aria-hidden="true"
                              className="mr-1 hidden h-3.5 w-px shrink-0 bg-[var(--border-strong)] sm:inline-block"
                            />
                            <Hospital
                              className="h-3.5 w-3.5 shrink-0 opacity-75"
                              aria-hidden="true"
                            />
                            <span>{nhanVienHienTai.khoaPhong}</span>
                          </span>

                          {nhanVienHienTai.chucDanh?.trim() ? (
                            <span className="inline-flex items-center gap-1.5">
                              <span
                                aria-hidden="true"
                                className="mr-1 h-3.5 w-px shrink-0 bg-[var(--border-strong)]"
                              />
                              <UserCheck
                                className="h-3.5 w-3.5 shrink-0 opacity-75"
                                aria-hidden="true"
                              />
                              <span>{nhanVienHienTai.chucDanh}</span>
                            </span>
                          ) : null}

                          {nhanVienHienTai.soDienThoai?.trim() ? (
                            <span className="inline-flex items-center gap-1">
                              <span
                                aria-hidden="true"
                                className="mr-1 h-3.5 w-px shrink-0 bg-[var(--border-strong)]"
                              />
                              <span className="opacity-75">SĐT:</span>
                              <span className="font-mono tabular-nums">
                                {nhanVienHienTai.soDienThoai}
                              </span>
                            </span>
                          ) : null}
                        </div>
                      </div>

                      {coQuyenQuanLy ? (
                        <div className="flex flex-wrap items-center gap-1 sm:shrink-0">
                          {nhanVienHienTai.trangThaiLamViec === 'DANG_LAM_VIEC' &&
                          dichVuCoTheCapThem.length > 0 ? (
                            <Popover open={moPopoverCapThem} onOpenChange={setMoPopoverCapThem}>
                              <PopoverTrigger asChild>
                                <Button type="button" variant="ghost" size="sm" className="shrink-0">
                                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>Cấp dịch vụ</span>
                                </Button>
                              </PopoverTrigger>
                              <PopoverContent
                                align="end"
                                sideOffset={6}
                                className="w-[min(260px,calc(100vw-24px))] p-1.5"
                              >
                                <div className="mac-scroll-clean max-h-[240px] space-y-0.5 overflow-y-auto">
                                  {dichVuCoTheCapThem.map((dm) => (
                                    <button
                                      key={dm.id}
                                      type="button"
                                      onClick={() => {
                                        setMoPopoverCapThem(false);
                                        moSuaDichVuNhanVien(nhanVienHienTai.id, dm.id);
                                      }}
                                      className="flex w-full cursor-pointer flex-col rounded-[var(--radius-4)] px-3 py-2 text-left transition-colors [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)] focus-visible:outline-2 focus-visible:outline-[var(--primary)]"
                                    >
                                      <span className="truncate text-[length:var(--text-label)] font-medium text-[var(--text-primary)]">
                                        {dm.tenDichVu}
                                      </span>
                                      {dm.moTaQuanLy ? (
                                        <span className="truncate text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-75">
                                          {dm.moTaQuanLy}
                                        </span>
                                      ) : null}
                                    </button>
                                  ))}
                                </div>
                              </PopoverContent>
                            </Popover>
                          ) : null}

                          <TableActionIconButton
                            tooltip="Chỉnh sửa hồ sơ nhân viên"
                            nhan={`Chỉnh sửa hồ sơ ${nhanVienHienTai.hoTen}`}
                            icon={<Edit className="h-3.5 w-3.5" aria-hidden="true" />}
                            onClick={() => moSuaNhanVien(nhanVienHienTai)}
                          />

                          <TableActionIconButton
                            tooltip="Xóa hồ sơ nhân viên"
                            nhan={`Xóa hồ sơ ${nhanVienHienTai.hoTen}`}
                            tone="danger"
                            icon={<Trash2 className="h-3.5 w-3.5" aria-hidden="true" />}
                            onClick={() => yeuCauXoaNhanVien(nhanVienHienTai)}
                          />

                          {nhanVienHienTai.trangThaiLamViec === 'DANG_LAM_VIEC' ? (
                            <Button
                              type="button"
                              variant="destructive-ghost"
                              size="sm"
                              className="shrink-0"
                              onClick={() => {
                                setLoiNghiViec(null);
                                setMoNghiViecDialog(true);
                              }}
                            >
                              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Báo nghỉ việc</span>
                            </Button>
                          ) : null}
                        </div>
                      ) : null}
                    </div>

                    {/* Dải theo dõi thu hồi (chỉ hiện khi nhân viên nghỉ việc) */}
                    <ThuHoiNghiViecPanel
                      nhanVien={nhanVienHienTai}
                      danhMucMap={danhMucMap}
                      coQuyenQuanLy={coQuyenQuanLy}
                      dangXuLy={dangXuLyThuHoiPanel}
                      onThuHoiTatCa={xuLyThuHoiTatCa}
                      onXacNhanHoanTat={xuLyXacNhanHoanTatThuHoi}
                      onKhoiPhucLamViec={xuLyKhoiPhucLamViec}
                    />

                    {dichVuHienThiNhanVien.length === 0 ? (
                      <EmptyState
                        minhHoa="trang-thai/thiet-bi"
                        tieuDe="Chưa có dịch vụ nào được cấp"
                        moTa="Chọn dịch vụ từ danh mục để bắt đầu cấp phát cho nhân viên này."
                        className="!rounded-none !bg-transparent !shadow-none min-h-[260px]"
                      />
                    ) : !isBelowXl ? (
                        /* Bảng dịch vụ CNTT — Desktop */
                        <div className="mac-scroll-clean hidden min-h-0 flex-1 overflow-auto overscroll-contain bg-[var(--bg-canvas)] xl:block">
                          <DataTable className="table-fixed">
                            <DataTableHead>
                              <tr>
                                <DataTableTh
                                  className={cn(
                                    'pl-6 pr-3',
                                    coQuyenQuanLy ? 'w-[21%]' : 'w-[23%]',
                                  )}
                                >
                                  Dịch vụ
                                </DataTableTh>
                                <DataTableTh
                                  className={cn('px-3', coQuyenQuanLy ? 'w-[29%]' : 'w-[33%]')}
                                >
                                  Thông tin quản lý
                                </DataTableTh>
                                <DataTableTh
                                  className={cn('px-3', coQuyenQuanLy ? 'w-[22%]' : 'w-[24%]')}
                                >
                                  Thời hạn
                                </DataTableTh>
                                <DataTableTh
                                  className={cn(
                                    coQuyenQuanLy ? 'w-[18%] px-3' : 'w-[20%] pl-3 pr-6',
                                  )}
                                >
                                  Trạng thái
                                </DataTableTh>
                                {coQuyenQuanLy ? (
                                  <DataTableTh className="w-[10%] min-w-[92px] pl-2 pr-6 text-right">
                                    Thao tác
                                  </DataTableTh>
                                ) : null}
                              </tr>
                            </DataTableHead>
                            <DataTableBody>
                              {dichVuHienThiNhanVien.map((dm) => {
                                const dv =
                                  nhanVienHienTai.dichVu[dm.id] ??
                                  taoDichVuNhanVienTrong(dm.id, nhanVienHienTai.id);
                                const trangThai = tinhTrangThaiDichVu(
                                  dv,
                                  ngayHienTaiIso,
                                  nguongCanhBaoMax,
                                );
                                const conLai = dinhDangThoiGianConLai(
                                  dv.ngayHetHan,
                                  ngayHienTaiIso,
                                  {
                                    daCap: dv.daCap,
                                    daThuHoi: dv.tinhTrangThuHoi === 'DA_THU_HOI',
                                    nguongCanhBao: nguongCanhBaoMax,
                                  },
                                );
                                const dangNghiViec =
                                  nhanVienHienTai.trangThaiLamViec === 'DA_NGHI_VIEC';
                                const daThuHoi = dv.tinhTrangThuHoi === 'DA_THU_HOI';
                                const daKhoaSauThuHoi =
                                  dangNghiViec && nhanVienHienTai.daHoanTatThuHoi;
                                const soNgay = dv.ngayHetHan
                                  ? tinhSoNgayConLai(dv.ngayHetHan, ngayHienTaiIso)
                                  : null;
                                const mucHan =
                                  dv.daCap &&
                                  dv.daKichHoat &&
                                  !daThuHoi &&
                                  soNgay !== null &&
                                  soNgay <= nguongCanhBaoMax
                                    ? tinhMucCanhBaoHan(soNgay, store.cauHinhNhacHan)
                                    : null;
                                const tomTatTruong = tomTatTruongTuyChinh(dm, dv.giaTriTruong);
                                const tieuDeTooltipThongTin = [
                                  dv.thongTinQuanLy,
                                  tomTatTruong,
                                  dv.ghiChu,
                                ]
                                  .filter(Boolean)
                                  .join(' · ');

                                const khopTimKiemDv = dichVuKhopHienTaiSet.has(dm.id);

                                return (
                                  <DataTableRow key={dm.id} selected={khopTimKiemDv}>
                                    <DataTableTd className="py-3 pl-6 pr-3 font-medium text-[var(--text-primary)]">
                                      <span className="block truncate">{dm.tenDichVu}</span>
                                    </DataTableTd>

                                    <DataTableTd className="px-3 py-3 text-[length:var(--text-caption)] text-[var(--text-primary)]">
                                      {dv.daCap && (dv.thongTinQuanLy || tomTatTruong) ? (
                                        <div
                                          title={tieuDeTooltipThongTin || undefined}
                                          className="min-w-0"
                                        >
                                          {dv.thongTinQuanLy ? (
                                            <span className="block truncate font-mono text-[length:var(--text-caption)]">
                                              {dv.thongTinQuanLy}
                                            </span>
                                          ) : null}
                                          {tomTatTruong ? (
                                            <span
                                              className={cn(
                                                'block truncate text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-75',
                                                dv.thongTinQuanLy && 'mt-0.5',
                                              )}
                                            >
                                              {tomTatTruong}
                                            </span>
                                          ) : null}
                                        </div>
                                      ) : (
                                        <span className="opacity-65">—</span>
                                      )}
                                    </DataTableTd>

                                    <DataTableTd className="whitespace-nowrap px-3 py-3 text-[length:var(--text-caption)] tabular-nums">
                                      {!dv.daCap ? (
                                        <span className="opacity-65">—</span>
                                      ) : daThuHoi ? (
                                        <span className="text-[var(--text-primary)] opacity-75">
                                          {dv.ngayThuHoi
                                            ? `Thu hồi ${dinhDangNgayIso(dv.ngayThuHoi)}`
                                            : 'Đã thu hồi'}
                                        </span>
                                      ) : dv.ngayHetHan ? (
                                        <>
                                          <p className="text-[var(--text-primary)]">
                                            Hết hạn {dinhDangNgayIso(dv.ngayHetHan)}
                                          </p>
                                          <p
                                            className={cn(
                                              'mt-0.5',
                                              conLai.mucDo === 'danger' &&
                                                'font-medium text-[var(--error)]',
                                              conLai.mucDo === 'warning' &&
                                                'font-medium text-[var(--warning)]',
                                              conLai.mucDo === 'info' &&
                                                'font-medium text-[var(--info)]',
                                              conLai.mucDo === 'ok' &&
                                                'text-[var(--text-primary)] opacity-75',
                                            )}
                                          >
                                            {conLai.nhan}
                                          </p>
                                        </>
                                      ) : (
                                        <span className="text-[var(--text-primary)] opacity-75">
                                          Không thời hạn
                                        </span>
                                      )}
                                    </DataTableTd>

                                    <DataTableTd
                                      className={cn(
                                        'whitespace-nowrap py-3',
                                        coQuyenQuanLy ? 'px-3' : 'pl-3 pr-6',
                                      )}
                                    >
                                      {dangNghiViec && dv.daCap ? (
                                        <TinhTrangThuHoiBadge
                                          tinhTrang={
                                            dv.tinhTrangThuHoi === 'KHONG_AP_DUNG'
                                              ? 'CHUA_THU_HOI'
                                              : dv.tinhTrangThuHoi
                                          }
                                          canhBaoNghiViec
                                        />
                                      ) : mucHan ? (
                                        <MucCanhBaoHanBadge muc={mucHan} />
                                      ) : (
                                        <TrangThaiDichVuBadge trangThai={trangThai} />
                                      )}
                                    </DataTableTd>

                                    {coQuyenQuanLy ? (
                                      <DataTableTd className="whitespace-nowrap py-3 pl-2 pr-6 text-right">
                                        {daKhoaSauThuHoi || (dangNghiViec && !dv.daCap) ? (
                                          <span className="text-[length:var(--text-caption)] opacity-65">—</span>
                                        ) : !dv.daCap ? (
                                          <div className="inline-flex items-center justify-end gap-1">
                                            <TableActionIconButton
                                              tooltip={`Cấp ${dm.tenDichVu}`}
                                              nhan={`Cấp ${dm.tenDichVu}`}
                                              icon={<Plus className="h-3.5 w-3.5" aria-hidden="true" />}
                                              onClick={() =>
                                                moSuaDichVuNhanVien(nhanVienHienTai.id, dm.id)
                                              }
                                            />
                                          </div>
                                        ) : (
                                          <div className="inline-flex items-center justify-end gap-1">
                                            {dangNghiViec ? (
                                              !daThuHoi ? (
                                                <TableActionIconButton
                                                  tooltip={`Thu hồi ${dm.tenDichVu}`}
                                                  nhan={`Thu hồi ${dm.tenDichVu}`}
                                                  tone="danger"
                                                  icon={
                                                    <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                                                  }
                                                  onClick={() =>
                                                    yeuCauCapNhatThuHoi(
                                                      nhanVienHienTai,
                                                      dm.id,
                                                      'DA_THU_HOI',
                                                    )
                                                  }
                                                />
                                              ) : (
                                                <TableActionIconButton
                                                  tooltip={`Hoàn tác thu hồi ${dm.tenDichVu}`}
                                                  nhan={`Hoàn tác thu hồi ${dm.tenDichVu}`}
                                                  icon={
                                                    <RefreshCw
                                                      className="h-3.5 w-3.5"
                                                      aria-hidden="true"
                                                    />
                                                  }
                                                  onClick={() =>
                                                    yeuCauCapNhatThuHoi(
                                                      nhanVienHienTai,
                                                      dm.id,
                                                      'CHUA_THU_HOI',
                                                    )
                                                  }
                                                />
                                              )
                                            ) : trangThai === 'CHUA_KICH_HOAT' ? (
                                              <TableActionIconButton
                                                tooltip={`Kích hoạt ${dm.tenDichVu}`}
                                                nhan={`Kích hoạt ${dm.tenDichVu}`}
                                                icon={
                                                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                                                }
                                                onClick={() =>
                                                  yeuCauKichHoatNhanh(nhanVienHienTai, dm.id)
                                                }
                                              />
                                            ) : trangThai === 'SAP_HET_HAN' ||
                                              trangThai === 'DA_HET_HAN' ? (
                                              <TableActionIconButton
                                                tooltip={`Gia hạn ${dm.tenDichVu} thêm 1 năm`}
                                                nhan={`Gia hạn ${dm.tenDichVu} thêm 1 năm`}
                                                icon={
                                                  <RefreshCw
                                                    className="h-3.5 w-3.5"
                                                    aria-hidden="true"
                                                  />
                                                }
                                                onClick={() =>
                                                  yeuCauGiaHanNhanVien(nhanVienHienTai, dm.id)
                                                }
                                              />
                                            ) : null}

                                            <TableActionIconButton
                                              tooltip={`Chỉnh sửa ${dm.tenDichVu}`}
                                              nhan={`Chỉnh sửa ${dm.tenDichVu}`}
                                              icon={
                                                <Edit className="h-3.5 w-3.5" aria-hidden="true" />
                                              }
                                              onClick={() =>
                                                moSuaDichVuNhanVien(nhanVienHienTai.id, dm.id)
                                              }
                                            />
                                          </div>
                                        )}
                                      </DataTableTd>
                                    ) : null}
                                  </DataTableRow>
                                );
                              })}
                            </DataTableBody>
                          </DataTable>
                        </div>
                    ) : (
                        /* Dạng hàng xếp dọc gọn cho màn hình < xl */
                        <div className="mac-scroll-clean flex-1 lg:overflow-y-auto lg:overscroll-contain xl:hidden">
                          {dichVuHienThiNhanVien.map((dm, index) => {
                            const dv =
                              nhanVienHienTai.dichVu[dm.id] ??
                              taoDichVuNhanVienTrong(dm.id, nhanVienHienTai.id);
                            const trangThai = tinhTrangThaiDichVu(
                              dv,
                              ngayHienTaiIso,
                              nguongCanhBaoMax,
                            );
                            const conLai = dinhDangThoiGianConLai(dv.ngayHetHan, ngayHienTaiIso, {
                              daCap: dv.daCap,
                              daThuHoi: dv.tinhTrangThuHoi === 'DA_THU_HOI',
                              nguongCanhBao: nguongCanhBaoMax,
                            });
                            const dangNghiViec =
                              nhanVienHienTai.trangThaiLamViec === 'DA_NGHI_VIEC';
                            const daThuHoi = dv.tinhTrangThuHoi === 'DA_THU_HOI';
                            const daKhoaSauThuHoi =
                              dangNghiViec && nhanVienHienTai.daHoanTatThuHoi;
                            const soNgay = dv.ngayHetHan
                              ? tinhSoNgayConLai(dv.ngayHetHan, ngayHienTaiIso)
                              : null;
                            const mucHan =
                              dv.daCap &&
                              dv.daKichHoat &&
                              !daThuHoi &&
                              soNgay !== null &&
                              soNgay <= nguongCanhBaoMax
                                ? tinhMucCanhBaoHan(soNgay, store.cauHinhNhacHan)
                                : null;
                            const tomTatTruong = tomTatTruongTuyChinh(dm, dv.giaTriTruong);
                            const khopTimKiemDv = dichVuKhopHienTaiSet.has(dm.id);

                            return (
                              <div
                                key={dm.id}
                                className={cn(
                                  'flex items-start gap-3 border-t border-[var(--tg-mobile-hairline)] px-4 py-3.5 md:border-0 md:py-3.5 lg:px-6',
                                  khopTimKiemDv
                                    ? 'bg-[var(--bg-row-selected)]'
                                    : index % 2 === 0
                                      ? 'bg-transparent md:bg-[var(--bg-canvas)]'
                                      : 'bg-transparent md:bg-[var(--bg-row-alt)]',
                                )}
                              >
                                <MyDncIcon
                                  id={timIconDichVuCntt(dm.tenDichVu, dm.maDichVu)}
                                  size={34}
                                  className="mt-0.5 md:hidden"
                                />

                                <div className="min-w-0 flex-1 space-y-1">
                                  <div className="flex items-start justify-between gap-2">
                                    <p className="min-w-0 truncate text-[length:var(--text-body)] font-semibold leading-snug text-[var(--text-primary)] md:text-[length:var(--text-label)] md:font-medium">
                                      {dm.tenDichVu}
                                    </p>
                                    <div className="shrink-0">
                                      {dangNghiViec && dv.daCap ? (
                                        <TinhTrangThuHoiBadge
                                          tinhTrang={
                                            dv.tinhTrangThuHoi === 'KHONG_AP_DUNG'
                                              ? 'CHUA_THU_HOI'
                                              : dv.tinhTrangThuHoi
                                          }
                                          canhBaoNghiViec
                                        />
                                      ) : mucHan ? (
                                        <MucCanhBaoHanBadge muc={mucHan} />
                                      ) : (
                                        <TrangThaiDichVuBadge trangThai={trangThai} />
                                      )}
                                    </div>
                                  </div>

                                  {dv.daCap && (dv.thongTinQuanLy || tomTatTruong) ? (
                                    <p className="truncate text-[length:var(--text-caption)] leading-snug text-[var(--text-primary)]">
                                      {dv.thongTinQuanLy ? (
                                        <span className="font-mono font-medium text-[var(--primary)]">
                                          {dv.thongTinQuanLy}
                                        </span>
                                      ) : null}
                                      {dv.thongTinQuanLy && tomTatTruong ? (
                                        <span aria-hidden="true" className="mx-1.5 opacity-35">
                                          |
                                        </span>
                                      ) : null}
                                      {tomTatTruong ? (
                                        <span className="opacity-75">{tomTatTruong}</span>
                                      ) : null}
                                    </p>
                                  ) : null}

                                  <div className="flex items-center justify-between gap-2">
                                    <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5 text-[length:var(--text-caption)] tabular-nums text-[var(--text-primary)]">
                                      {dv.daCap ? (
                                        daThuHoi ? (
                                          <span className="opacity-70">
                                            {dv.ngayThuHoi
                                              ? `Thu hồi ${dinhDangNgayIso(dv.ngayThuHoi)}`
                                              : 'Đã thu hồi'}
                                          </span>
                                        ) : dv.ngayHetHan ? (
                                          <>
                                            <span className="opacity-70">
                                              Hết hạn {dinhDangNgayIso(dv.ngayHetHan)}
                                            </span>
                                            <span
                                              className={cn(
                                                conLai.mucDo === 'danger' &&
                                                  'font-medium text-[var(--error)]',
                                                conLai.mucDo === 'warning' &&
                                                  'font-medium text-[var(--warning)]',
                                                conLai.mucDo === 'info' &&
                                                  'font-medium text-[var(--info)]',
                                                conLai.mucDo === 'ok' &&
                                                  'text-[var(--text-primary)] opacity-70',
                                              )}
                                            >
                                              {conLai.nhan}
                                            </span>
                                          </>
                                        ) : (
                                          <span className="opacity-70">Không thời hạn</span>
                                        )
                                      ) : (
                                        <span className="opacity-55">Chưa cấp tài khoản</span>
                                      )}
                                    </div>

                                    {coQuyenQuanLy &&
                                    !daKhoaSauThuHoi &&
                                    !(dangNghiViec && !dv.daCap) ? (
                                      <div className="-my-2 -mr-2 flex shrink-0 items-center">
                                        {!dv.daCap ? (
                                          <button
                                            type="button"
                                            aria-label={`Cấp ${dm.tenDichVu}`}
                                            onClick={() =>
                                              moSuaDichVuNhanVien(nhanVienHienTai.id, dm.id)
                                            }
                                            className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full text-[var(--primary)] transition-[background-color,transform] duration-[var(--duration-fast)] active:scale-[0.92] active:bg-[var(--primary-soft)] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)]"
                                          >
                                            <Plus className="h-[19px] w-[19px]" aria-hidden="true" />
                                          </button>
                                        ) : (
                                          <>
                                            {dangNghiViec ? (
                                              !daThuHoi ? (
                                                <button
                                                  type="button"
                                                  aria-label={`Thu hồi ${dm.tenDichVu}`}
                                                  onClick={() =>
                                                    yeuCauCapNhatThuHoi(
                                                      nhanVienHienTai,
                                                      dm.id,
                                                      'DA_THU_HOI',
                                                    )
                                                  }
                                                  className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full text-[var(--error)] opacity-90 transition-[background-color,opacity,transform] duration-[var(--duration-fast)] active:scale-[0.92] active:bg-[var(--error-soft)] active:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--error)]"
                                                >
                                                  <Lock className="h-4 w-4" aria-hidden="true" />
                                                </button>
                                              ) : (
                                                <button
                                                  type="button"
                                                  aria-label={`Hoàn tác thu hồi ${dm.tenDichVu}`}
                                                  onClick={() =>
                                                    yeuCauCapNhatThuHoi(
                                                      nhanVienHienTai,
                                                      dm.id,
                                                      'CHUA_THU_HOI',
                                                    )
                                                  }
                                                  className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full text-[var(--text-primary)] opacity-75 transition-[background-color,opacity,transform] duration-[var(--duration-fast)] active:scale-[0.92] active:bg-[var(--bg-subtle)] active:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)]"
                                                >
                                                  <RefreshCw
                                                    className="h-4 w-4"
                                                    aria-hidden="true"
                                                  />
                                                </button>
                                              )
                                            ) : trangThai === 'CHUA_KICH_HOAT' ? (
                                              <button
                                                type="button"
                                                aria-label={`Kích hoạt ${dm.tenDichVu}`}
                                                onClick={() =>
                                                  yeuCauKichHoatNhanh(nhanVienHienTai, dm.id)
                                                }
                                                className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full text-[var(--primary)] transition-[background-color,transform] duration-[var(--duration-fast)] active:scale-[0.92] active:bg-[var(--primary-soft)] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)]"
                                              >
                                                <Check className="h-4 w-4" aria-hidden="true" />
                                              </button>
                                            ) : trangThai === 'SAP_HET_HAN' ||
                                              trangThai === 'DA_HET_HAN' ? (
                                              <button
                                                type="button"
                                                aria-label={`Gia hạn ${dm.tenDichVu} thêm 1 năm`}
                                                onClick={() =>
                                                  yeuCauGiaHanNhanVien(nhanVienHienTai, dm.id)
                                                }
                                                className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full text-[var(--primary)] transition-[background-color,transform] duration-[var(--duration-fast)] active:scale-[0.92] active:bg-[var(--primary-soft)] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)]"
                                              >
                                                <RefreshCw
                                                  className="h-4 w-4"
                                                  aria-hidden="true"
                                                />
                                              </button>
                                            ) : null}

                                            <button
                                              type="button"
                                              aria-label={`Chỉnh sửa ${dm.tenDichVu}`}
                                              onClick={() =>
                                                moSuaDichVuNhanVien(nhanVienHienTai.id, dm.id)
                                              }
                                              className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full text-[var(--text-primary)] opacity-75 transition-[background-color,opacity,transform] duration-[var(--duration-fast)] active:scale-[0.92] active:bg-[var(--bg-subtle)] active:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)]"
                                            >
                                              <MobileRowEditSvg />
                                            </button>
                                          </>
                                        )}
                                      </div>
                                    ) : null}
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                    )}
                  </section>
                ) : null}
              </div>
            </div>
          )}
              </>
            );
          }

          if (panelTab === 'KHOA_PHONG') {
            return (
              <KhoaPhongPanel
                khoaPhongList={khoaPhongList}
                nhanVienList={danhSach}
                dichVuHeThongList={store.dichVuHeThong}
                danhMucDichVu={danhMucDichVu}
                danhMucMap={danhMucMap}
                cauHinhNhacHan={store.cauHinhNhacHan}
                ngayHienTaiIso={ngayHienTaiIso}
                coQuyenQuanLy={coQuyenQuanLy}
                dangHienThiMobile={isActive}
                dangHoatDong={isActive}
                onMoHoSoNhanVien={(nvId) => {
                  setTabHienTai('NHAN_VIEN');
                  setBoLoc('TAT_CA');
                  setLocKhoaPhong('TAT_CA');
                  setHopDongLocId(null);
                  setTuKhoa('');
                  setKetQuaQrGanNhat(null);
                  setNhanVienChonId(nvId);
                }}
                onSuaDichVuNhanVien={moSuaDichVuNhanVien}
                onMoNhapExcel={coQuyenQuanLy ? () => setMoNhapExcelKhoa(true) : undefined}
                onXuatExcel={
                  store.dichVuHeThong.length > 0
                    ? (dmId) => void xuLyXuatExcelDichVuKhoa(dmId)
                    : undefined
                }
                dangXuatExcel={dangXuatExcelKhoa}
                onDoiLocDichVu={setLocDichVuKhoaId}
                onThemDichVuKhoa={
                  coQuyenQuanLy
                    ? (kpId) => {
                        setLoiFormHeThong(null);
                        setDichVuHeThongSuaNgoai(null);
                        setKhoaMacDinhThemDichVu(kpId ?? null);
                        setMoFormDichVuKhoa(true);
                      }
                    : undefined
                }
                onSuaDichVuHeThong={
                  coQuyenQuanLy
                    ? (ht) => {
                        setLoiFormHeThong(null);
                        setDichVuHeThongSuaNgoai(ht);
                        setMoFormDichVuKhoa(true);
                      }
                    : undefined
                }
                onDoiTrangThaiDichVuHeThong={
                  coQuyenQuanLy ? yeuCauDoiTrangThaiDichVuHeThong : undefined
                }
                onXoaDichVuHeThong={coQuyenQuanLy ? yeuCauXoaDichVuHeThongKhoa : undefined}
              />
            );
          }

          if (panelTab === 'NHAC_HAN') {
            return (
              <NhacHanGmailPanel
                store={store}
                khoaPhongList={khoaPhongList}
                ngayHienTaiIso={ngayHienTaiIso}
                coQuyenQuanLy={coQuyenQuanLy}
                coQuyenCauHinh={coQuyenCauHinh}
                dangHienThiMobile={isActive}
                soLuongCanGuiGmail={danhSachCanGuiGmail.length}
                onGuiNhacHangLoat={() => yeuCauGuiGmailHangLoat(danhSachCanGuiGmail)}
                moCauHinh={isActive && moCauHinhNhacHan}
                onMoCauHinhChange={(open) => {
                  setMoCauHinhNhacHan(open);
                  if (!open) setLoiCauHinhServer(null);
                }}
                moLichSuGmail={isActive && moLichSuGmail}
                onMoLichSuGmailChange={setMoLichSuGmail}
                moFormHeThong={isActive && moFormDichVuHeThong}
                onMoFormHeThongChange={(open) => {
                  setMoFormDichVuHeThong(open);
                  if (!open) setLoiFormHeThong(null);
                }}
                dangLuuCauHinh={capNhatCauHinhMutation.isPending || capNhatSmtpMutation.isPending}
                dangKiemTraSmtp={kiemTraSmtpMutation.isPending}
                dangLuuHeThong={
                  taoDichVuHeThongMutation.isPending || capNhatDichVuHeThongMutation.isPending
                }
                dangXoaHeThong={xoaDichVuHeThongMutation.isPending}
                loiCauHinhServer={loiCauHinhServer}
                loiHeThongServer={loiFormHeThong}
                onLuuCauHinh={xuLyLuuCauHinhNhacHan}
                onLuuSmtp={xuLyLuuSmtp}
                onKiemTraSmtp={xuLyKiemTraSmtp}
                onGiaHanNhanh={yeuCauGiaHanTheoDoiHan}
                onGuiNhacGmail={yeuCauGuiGmailDon}
                onSuaDichVuNhanVien={moSuaDichVuNhanVien}
                onLuuDichVuHeThong={xuLyLuuDichVuHeThong}
                onXoaDichVuHeThong={xuLyXoaDichVuHeThong}
                onChonHopDong={(hd) => setHopDongDangXemId(hd.id)}
              />
            );
          }

          if (panelTab === 'HOP_DONG') {
            return (
              <HopDongPanel
                hopDongList={store.hopDong}
                danhMucDichVu={danhMucDichVu}
                danhMucMap={danhMucMap}
                ngayHienTaiIso={ngayHienTaiIso}
                coQuyenQuanLy={coQuyenQuanLy}
                dangHienThiMobile={isActive}
                moForm={isActive && moFormHopDong}
                onMoFormChange={(open) => {
                  setMoFormHopDong(open);
                  if (!open) {
                    setLoiFormHopDong(null);
                    setHopDongDangSua(null);
                  }
                }}
                hopDongDangSua={hopDongDangSua}
                onHopDongDangSuaChange={setHopDongDangSua}
                dangLuu={taoHopDongMutation.isPending || capNhatHopDongMutation.isPending}
                dangXoa={xoaHopDongMutation.isPending}
                loiServer={loiFormHopDong}
                onXemChiTiet={(hd) => setHopDongDangXemId(hd.id)}
                onLuuHopDong={xuLyLuuHopDong}
                onXoaHopDong={xuLyXoaHopDong}
              />
            );
          }

          return (
            <DanhMucDichVuPanel
              danhMucDichVu={danhMucDichVu}
              nhanVienList={danhSach}
              dichVuHeThongList={store.dichVuHeThong}
              coQuyenQuanLy={coQuyenQuanLy}
              dangHienThiMobile={isActive}
              moForm={isActive && moFormThemDanhMuc}
              onMoFormChange={(open) => {
                setMoFormThemDanhMuc(open);
                if (!open) setLoiFormDanhMuc(null);
              }}
              dangLuu={taoDanhMucMutation.isPending || capNhatDanhMucMutation.isPending}
              dangXuLyTrangThai={doiTrangThaiDanhMucMutation.isPending}
              dangXoa={xoaDanhMucMutation.isPending}
              loiServer={loiFormDanhMuc}
              onLuuDichVu={xuLyLuuDanhMucDichVu}
              onDoiTrangThaiSuDung={xuLyDoiTrangThaiDanhMuc}
              onXoaDichVu={xuLyXoaDanhMuc}
            />
          );
        }}
      />

      {/* Các hộp thoại dùng chung trên toàn phân hệ */}
      <QuetQrCccdModal
        open={moQuetQr}
        onClose={() => setMoQuetQr(false)}
        onQuetThanhCong={(chuoiQr) => xuLyChuoiQrNhanDuoc(chuoiQr)}
      />

      <HopDongChiTietDialog
        open={Boolean(hopDongDangXem)}
        onOpenChange={(next) => {
          if (!next) setHopDongDangXemId(null);
        }}
        hopDong={hopDongDangXem}
        danhMucMap={danhMucMap}
        nhanVienList={danhSach}
        dichVuHeThongList={store.dichVuHeThong}
        ngayHienTaiIso={ngayHienTaiIso}
        coQuyenQuanLy={coQuyenQuanLy}
        onChonNhanVien={(nvId) => {
          setHopDongDangXemId(null);
          setTabHienTai('NHAN_VIEN');
          setBoLoc('TAT_CA');
          setLocKhoaPhong('TAT_CA');
          setHopDongLocId(null);
          setTuKhoa('');
          setKetQuaQrGanNhat(null);
          setNhanVienChonId(nvId);
        }}
        onLocTheoHopDong={(hd) => {
          setHopDongDangXemId(null);
          setTabHienTai('NHAN_VIEN');
          setBoLoc('TAT_CA');
          setLocKhoaPhong('TAT_CA');
          setTuKhoa('');
          setKetQuaQrGanNhat(null);
          setHopDongLocId(hd.id);
        }}
        onChinhSua={
          coQuyenQuanLy
            ? (hd) => {
                setHopDongDangXemId(null);
                setLoiFormHopDong(null);
                setHopDongDangSua(hd);
                setMoFormHopDong(true);
              }
            : undefined
        }
        onXoa={coQuyenQuanLy ? yeuCauXoaHopDong : undefined}
      />

      {/* Hộp thoại chỉnh sửa hợp đồng khi mở từ HopDongChiTietDialog ở các tab khác Tab Hợp đồng */}
      {tabHienTai !== 'HOP_DONG' ? (
        <HopDongFormDialog
          open={moFormHopDong}
          onOpenChange={(next) => {
            setMoFormHopDong(next);
            if (!next) {
              setLoiFormHopDong(null);
              setHopDongDangSua(null);
            }
          }}
          chinhSua={hopDongDangSua}
          danhMucDichVu={danhMucDichVu}
          ngayHienTaiIso={ngayHienTaiIso}
          dangLuu={taoHopDongMutation.isPending || capNhatHopDongMutation.isPending}
          loiServer={loiFormHopDong}
          onLuu={xuLyLuuHopDong}
        />
      ) : null}

      {/* Hộp thoại thêm / chỉnh sửa dịch vụ khoa & hệ thống khi mở từ Tab Khoa phòng */}
      <DichVuHeThongDialog
        open={moFormDichVuKhoa || Boolean(dichVuHeThongSuaNgoai)}
        onOpenChange={(next) => {
          if (!next) {
            setMoFormDichVuKhoa(false);
            setDichVuHeThongSuaNgoai(null);
            setKhoaMacDinhThemDichVu(null);
            setLoiFormHeThong(null);
          }
        }}
        chinhSua={dichVuHeThongSuaNgoai}
        macDinhKhoaPhongId={khoaMacDinhThemDichVu}
        danhMucDichVu={danhMucDichVu}
        khoaPhongList={khoaPhongList}
        hopDongList={store.hopDong}
        ngayHienTaiIso={ngayHienTaiIso}
        dangLuu={taoDichVuHeThongMutation.isPending || capNhatDichVuHeThongMutation.isPending}
        loiServer={loiFormHeThong}
        onLuu={xuLyLuuDichVuHeThong}
      />

      <NhapExcelDichVuKhoaDialog
        open={moNhapExcelKhoa}
        onOpenChange={setMoNhapExcelKhoa}
        danhMucDichVu={danhMucDichVu}
      />

      <DichVuFormDialog
        open={Boolean(dichVuDangSua)}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) {
            setDichVuDangSua(null);
            setLoiFormDichVu(null);
          }
        }}
        nhanVien={nhanVienDangSuaObj}
        dinhNghia={dinhNghiaDangSuaObj}
        hopDongList={store.hopDong}
        danhMucMap={danhMucMap}
        danhSachNhanVien={danhSach}
        dichVuHeThongList={store.dichVuHeThong}
        emailNhacHanMacDinh={store.cauHinhNhacHan.emailNhanMacDinh}
        ngayHienTaiIso={ngayHienTaiIso}
        dangLuu={luuDichVuNhanVienMutation.isPending}
        loiServer={loiFormDichVu}
        onLuu={xuLyLuuDichVu}
      />

      <NhanVienFormDialog
        open={moFormNhanVien}
        onOpenChange={(next) => {
          setMoFormNhanVien(next);
          if (!next) {
            setLoiFormNhanVien(null);
            setNhanVienDangSuaForm(null);
            setDuLieuQrThemMoi(null);
          }
        }}
        chinhSua={nhanVienDangSuaForm}
        duLieuQr={duLieuQrThemMoi}
        khoaPhongList={khoaPhongList}
        danhSachHienCo={danhSach}
        dangLuu={taoNhanVienMutation.isPending || capNhatNhanVienMutation.isPending}
        loiServer={loiFormNhanVien}
        onLuu={xuLyLuuNhanVien}
      />

      <DanhDauNghiViecDialog
        open={moNghiViecDialog}
        onOpenChange={(next) => {
          setMoNghiViecDialog(next);
          if (!next) setLoiNghiViec(null);
        }}
        nhanVien={nhanVienHienTai}
        danhMucMap={danhMucMap}
        ngayHienTaiIso={ngayHienTaiIso}
        dangXuLy={danhDauNghiViecMutation.isPending}
        loiServer={loiNghiViec}
        onXacNhan={xuLyDanhDauNghiViec}
      />

      <ConfirmDestructiveDialog
        open={Boolean(xacNhanThaoTac)}
        onOpenChange={(next) => {
          if (!next) setXacNhanThaoTac(null);
        }}
        bieuTuong={xacNhanThaoTac?.bieuTuong}
        tieuDe={xacNhanThaoTac?.tieuDe ?? ''}
        moTa={xacNhanThaoTac?.moTa ?? ''}
        nhanXacNhan={xacNhanThaoTac?.nhanXacNhan ?? 'Xác nhận'}
        bienThe={xacNhanThaoTac?.bienThe ?? 'primary'}
        dangXuLy={dangXuLyXacNhan}
        onConfirm={() => {
          const fn = xacNhanThaoTac?.thucHien;
          if (!fn) return;
          void fn().then(
            () => setXacNhanThaoTac(null),
            () => undefined,
          );
        }}
      />
    </div>
  );
}

function TrangDichVuCnttTaiDuLieu() {
  const tongHopQuery = useDichVuCnttTongHopQuery();
  const khoaPhongQuery = useKhoaPhongListQuery();

  const store = tongHopQuery.data;
  const khoaPhongList = khoaPhongQuery.data ?? [];
  const canRevealSauTaiLanh = useHienSauTaiLanh(!store && !tongHopQuery.isError);

  if (tongHopQuery.isError && !store) {
    return (
      <div className="flex min-h-0 flex-1 flex-col gap-3">
        <div className="flex min-h-9 shrink-0 items-center justify-between gap-4">
          <h1
            title={TEN_TRANG.DICH_VU}
            className="min-w-0 whitespace-nowrap text-[length:var(--text-page-title)] font-semibold leading-snug tracking-tight text-[var(--text-primary)]"
          >
            {TEN_TRANG.DICH_VU}
          </h1>
        </div>
        <ErrorState
          tieuDe="Chưa tải được dữ liệu dịch vụ"
          thongDiep={layThongDiepLoiApi(
            tongHopQuery.error,
            'Hệ thống tạm thời chưa phản hồi.\nNhấn "Thử lại" để tải lại dữ liệu.',
          )}
          onThuLai={() => void tongHopQuery.refetch()}
        />
      </div>
    );
  }

  if (!store) {
    return <KhungTaiDichVuCntt />;
  }

  return (
    <TrangDichVuCnttNoiDung
      store={store}
      khoaPhongList={khoaPhongList}
      canRevealSauTaiLanh={canRevealSauTaiLanh}
    />
  );
}

export default function TrangDichVuCnttPage() {
  return (
    <BaoVeTrang quyenYeuCau={[MA_QUYEN.DICH_VU_CNTT_XEM]}>
      <TrangDichVuCnttTaiDuLieu />
    </BaoVeTrang>
  );
}

'use client';

import {
  MA_QUYEN,
  NHAN_NHOM_THIET_BI_CNTT,
  NHOM_THIET_BI_CNTT,
  TAN_SUAT_SU_DUNG,
  type DanhSachThietBiCnttResponse,
  type KetQuaNhapThietBiCntt,
  type TanSuatSuDung,
  type ThietBiPhongCnttItem,
} from '@qltsbv/types';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';
import {
  CheckCircle2,
  Download,
  Edit,
  FileSpreadsheet,
  ItHardware,
  Lock,
  MoreHorizontal,
  Plus,
  Printer,
  Trash2,
  Upload,
} from '@/components/icons/qltsbv-icons';
import {
  ThietBiCnttFormDialog,
  type ThietBiCnttFormPayload,
} from '@/components/thiet-bi-cntt/thiet-bi-cntt-form-dialog';
import {
  BaoVeTrang,
  ChucNangTheoQuyen,
  useBaoCaoThieuQuyen,
} from '@/components/phan-quyen/bao-ve-quyen';
import { ConfirmDestructiveDialog } from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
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
import { MacSearchInput } from '@/components/ui/mac-search-input';
import { MacSelect } from '@/components/ui/mac-select';
import { PageHeader } from '@/components/ui/page-header';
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
import { dinhDangSo } from '@/lib/format';
import {
  NHAN_TAN_SUAT_SU_DUNG_HIEN_THI,
  TEN_TRANG,
  layNhanTanSuatSuDung,
} from '@/lib/thuat-ngu';
import { cn } from '@/lib/utils';

const THIET_BI_CNTT_QUERY_KEY = ['thiet-bi-cntt'] as const;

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

function tomTatThongSo(item: ThietBiPhongCnttItem): string[] {
  const parts: string[] = [];
  if (item.hangSanXuat) parts.push(item.hangSanXuat);
  if (item.model) parts.push(item.model);
  if (item.xuatXu) parts.push(item.xuatXu);
  if (item.namSanXuat) parts.push(String(item.namSanXuat));
  if (item.serialNumber) parts.push(`Số sê-ri: ${item.serialNumber}`);
  return parts;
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
  const baoCaoThieuQuyen = useBaoCaoThieuQuyen();

  const coQuyenXem = coQuyen(MA_QUYEN.THIET_BI_CNTT_XEM);
  const coQuyenQuanLy = coQuyen(MA_QUYEN.THIET_BI_CNTT_QUAN_LY);

  const [timKiemInput, setTimKiemInput] = useState('');
  const [timKiem, setTimKiem] = useState('');
  const [nhomThietBi, setNhomThietBi] = useState('');
  const [tanSuatSuDung, setTanSuatSuDung] = useState('');
  const [tinhTrang, setTinhTrang] = useState('');
  const [moLocMobile, setMoLocMobile] = useState(false);
  const [trang, setTrang] = useState(1);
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
  const [ghiDeTrungTen, setGhiDeTrungTen] = useState(false);
  const [ketQuaNhap, setKetQuaNhap] = useState<KetQuaNhapThietBiCntt | null>(null);
  const [dangTaiMauNhap, setDangTaiMauNhap] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const namOptions = useMemo(() => taoDanhSachNam(), []);

  useEffect(() => {
    const t = setTimeout(() => {
      setTimKiem(timKiemInput.trim());
      setTrang(1);
    }, 220);
    return () => clearTimeout(t);
  }, [timKiemInput]);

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

  const { data, isLoading, isError, error, refetch } = useQuery<DanhSachThietBiCnttResponse>({
    queryKey: [...THIET_BI_CNTT_QUERY_KEY, timKiem, nhomThietBi, tanSuatSuDung, tinhTrang],
    queryFn: () => goiApi<DanhSachThietBiCnttResponse>(`/thiet-bi-cntt${queryParams}`),
    enabled: coQuyenXem,
    placeholderData: keepPreviousData,
  });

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
      toast.success(itemDangSua ? 'Đã cập nhật thiết bị CNTT.' : 'Đã thêm thiết bị CNTT.');
    },
    onError: (err) => {
      const msg =
        err instanceof ApiClientError
          ? err.message
          : 'Không thể lưu thiết bị. Vui lòng thử lại.';
      setLoiForm(msg);
      toast.error(msg);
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
      toast.success(`Đã xóa "${tenDaXoa}" khỏi danh mục thiết bị CNTT.`);
    },
    onError: (err) => {
      toast.error(
        err instanceof ApiClientError ? err.message : 'Không thể xóa thiết bị. Vui lòng thử lại.',
      );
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
      toast.success(
        `Đã xử lý ${dinhDangSo(res.tongDong)} dòng: thêm ${dinhDangSo(res.daTaoMoi)}, cập nhật ${dinhDangSo(res.daCapNhat)}, bỏ qua ${dinhDangSo(res.boQua)}.`,
      );
    },
    onError: (err) => {
      toast.error(
        err instanceof ApiClientError
          ? err.message
          : 'Không thể nhập tệp. Vui lòng kiểm tra định dạng tệp .xlsx hoặc .csv.',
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
  const danhSach = data?.danhSach ?? [];
  const tongTrang = Math.max(1, Math.ceil(danhSach.length / kichThuocTrang));
  const trangHienTai = Math.min(trang, tongTrang);
  const danhSachHienThi = danhSach.slice(
    (trangHienTai - 1) * kichThuocTrang,
    trangHienTai * kichThuocTrang,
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

  const noiDungBangThietBiJsx = useMemo(
    () => (
      <>
        {/* Bảng hiển thị trên Desktop & Tablet */}
        <DataTableCard className="khong-in hidden min-h-0 md:flex md:flex-1 md:flex-col">
          <DataTableScroll className="max-h-[calc(100dvh-285px)] min-h-0 flex-1 lg:max-h-none">
            <DataTable>
              <DataTableHead>
                <tr>
                  <DataTableTh className="w-12 text-center">STT</DataTableTh>
                  <DataTableTh className="min-w-[184px]">Tên thiết bị</DataTableTh>
                  <DataTableTh className="min-w-[148px]">Thông số & hãng sản xuất</DataTableTh>
                  <DataTableTh className="w-[86px] px-2.5 text-center">SL bàn giao</DataTableTh>
                  <DataTableTh className="w-[86px] px-2.5 text-center">SL thực tế</DataTableTh>
                  <DataTableTh className="w-[74px] px-2.5 text-center">SL hỏng</DataTableTh>
                  <DataTableTh className="w-[152px] px-3">Tần suất sử dụng</DataTableTh>
                  <DataTableTh className="min-w-[152px] max-w-[196px] px-3">Người phụ trách</DataTableTh>
                  <DataTableTh className="min-w-[132px]">Ghi chú</DataTableTh>
                  {coQuyenQuanLy ? (
                    <DataTableTh className="md:sticky md:right-0 md:z-20 w-[88px] md:bg-[var(--bg-table-head)] text-right">
                      Thao tác
                    </DataTableTh>
                  ) : null}
                </tr>
              </DataTableHead>
              <DataTableBody>
                {danhSachHienThi.map((item) => {
                  const specs = tomTatThongSo(item);
                  const lech = coChenhLech(item);
                  const hong = item.soLuongHong > 0;
                  const ts = nhanVaMauTanSuat(item.tanSuatSuDung);
                  const tenNgan = item.tenThietBi.split('\n')[0] ?? item.tenThietBi;

                  return (
                    <DataTableRow key={item.id}>
                      <DataTableTd className="text-center text-[length:var(--text-caption)] font-medium text-[var(--text-primary)] tabular-nums">
                        {dinhDangSo(item.thuTu)}
                      </DataTableTd>
                      <DataTableTd className="max-w-[300px]">
                        <div
                          title={item.tenThietBi}
                          className="line-clamp-3 whitespace-pre-line font-medium leading-snug text-[var(--text-primary)] [overflow-wrap:anywhere]"
                        >
                          {item.tenThietBi}
                        </div>
                      </DataTableTd>
                      <DataTableTd className="max-w-[220px] text-[length:var(--text-caption)] leading-relaxed text-[var(--text-primary)] [overflow-wrap:anywhere]">
                        {specs.length > 0 ? (
                          <span className="line-clamp-3" title={specs.join(' · ')}>
                            {specs.join(' · ')}
                          </span>
                        ) : (
                          <span className="text-[var(--text-primary)]">—</span>
                        )}
                      </DataTableTd>
                      <DataTableTd className="px-2.5 text-center font-medium text-[var(--text-primary)] tabular-nums whitespace-nowrap">
                        {dinhDangSo(item.soLuongBanGiao)}
                      </DataTableTd>
                      <DataTableTd className="px-2.5 text-center tabular-nums whitespace-nowrap">
                        {item.soLuongThucTe === null ? (
                          <span className="inline-flex shrink-0 items-center rounded-full bg-[var(--warning-soft)] px-2 py-0.5 text-[length:var(--text-caption)] font-medium text-[var(--warning)] whitespace-nowrap">
                            Chưa kiểm kê
                          </span>
                        ) : lech ? (
                          <span className="inline-flex shrink-0 items-center rounded-full bg-[var(--warning-soft)] px-2 py-0.5 text-[length:var(--text-caption)] font-medium text-[var(--warning)] tabular-nums whitespace-nowrap">
                            {dinhDangSo(item.soLuongThucTe)}
                          </span>
                        ) : (
                          <span className="text-[var(--text-primary)]">
                            {dinhDangSo(item.soLuongThucTe)}
                          </span>
                        )}
                      </DataTableTd>
                      <DataTableTd className="px-2.5 text-center tabular-nums whitespace-nowrap">
                        {hong ? (
                          <span className="inline-flex shrink-0 items-center rounded-full bg-[var(--error-soft)] px-2 py-0.5 text-[length:var(--text-caption)] font-medium text-[var(--error)] tabular-nums whitespace-nowrap">
                            {dinhDangSo(item.soLuongHong)}
                          </span>
                        ) : (
                          <span className="text-[var(--text-primary)]">0</span>
                        )}
                      </DataTableTd>
                      <DataTableTd className="px-3 whitespace-nowrap">
                        <span
                          className={cn(
                            'inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-[length:var(--text-caption)] font-medium whitespace-nowrap',
                            ts.className,
                          )}
                        >
                          {ts.label}
                        </span>
                      </DataTableTd>
                      <DataTableTd className="min-w-[152px] max-w-[196px] px-3 text-[length:var(--text-caption)] leading-snug text-[var(--text-primary)] [overflow-wrap:anywhere]">
                        {item.nguoiPhuTrach ? (
                          <span className="line-clamp-2" title={item.nguoiPhuTrach}>
                            {item.nguoiPhuTrach}
                          </span>
                        ) : (
                          <span className="text-[var(--text-primary)]">—</span>
                        )}
                      </DataTableTd>
                      <DataTableTd className="max-w-[220px] text-[length:var(--text-caption)] leading-relaxed text-[var(--text-primary)] [overflow-wrap:anywhere]">
                        {item.ghiChu ? (
                          <p className="line-clamp-3 whitespace-pre-line" title={item.ghiChu}>
                            {item.ghiChu}
                          </p>
                        ) : (
                          <span className="text-[var(--text-primary)]">—</span>
                        )}
                      </DataTableTd>
                      {coQuyenQuanLy ? (
                        <DataTableTd className="mac-table-sticky-cell md:sticky md:right-0 md:z-[1] text-right">
                          <div className="inline-flex items-center justify-end gap-1">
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
                        </DataTableTd>
                      ) : null}
                    </DataTableRow>
                  );
                })}
              </DataTableBody>
            </DataTable>
          </DataTableScroll>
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
        </DataTableCard>

        {/* Thẻ gọn trên Mobile (< 768px) — ưu tiên tên, số lượng thực tế/bàn giao, cảnh báo hỏng & thao tác */}
        <div className="khong-in space-y-2.5 md:hidden">
          {danhSachHienThi.map((item) => {
            const lech = coChenhLech(item);
            const hong = item.soLuongHong > 0;
            const tenNgan = item.tenThietBi.split('\n')[0] ?? item.tenThietBi;
            const tenModel = [item.hangSanXuat, item.model].filter(Boolean).join(' · ');

            return (
              <article key={item.id} className="mac-card space-y-2 p-3.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <h2
                      title={item.tenThietBi}
                      className="line-clamp-2 text-sm font-semibold leading-snug text-[var(--text-primary)] [overflow-wrap:anywhere]"
                    >
                      {tenNgan}
                    </h2>
                    {tenModel ? (
                      <p
                        title={tenModel}
                        className="mt-0.5 truncate text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-75"
                      >
                        {tenModel}
                      </p>
                    ) : null}
                  </div>
                  {(hong || lech) ? (
                    <div className="flex shrink-0 flex-wrap justify-end gap-1">
                      {hong ? (
                        <span className="inline-flex items-center whitespace-nowrap rounded-full bg-[var(--error-soft)] px-2 py-0.5 text-[length:var(--text-caption)] font-medium text-[var(--error)] tabular-nums">
                          Hỏng {dinhDangSo(item.soLuongHong)}
                        </span>
                      ) : null}
                      {lech ? (
                        <span className="inline-flex items-center whitespace-nowrap rounded-full bg-[var(--warning-soft)] px-2 py-0.5 text-[length:var(--text-caption)] font-medium text-[var(--warning)]">
                          {item.soLuongThucTe === null ? 'Chưa kiểm kê' : 'Lệch số lượng'}
                        </span>
                      ) : null}
                    </div>
                  ) : null}
                </div>

                <div className="flex items-center justify-between gap-2 pt-0.5">
                  <div className="flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[length:var(--text-caption)] tabular-nums text-[var(--text-primary)]">
                    <span className="whitespace-nowrap font-medium">
                      Thực tế:{' '}
                      <strong className={cn('font-semibold', lech && 'text-[var(--warning)]')}>
                        {item.soLuongThucTe === null ? '—' : dinhDangSo(item.soLuongThucTe)}
                      </strong>
                      {' / Bàn giao: '}
                      {dinhDangSo(item.soLuongBanGiao)}
                    </span>
                    {item.nguoiPhuTrach ? (
                      <span
                        title={item.nguoiPhuTrach}
                        className="min-w-0 max-w-[160px] truncate opacity-80"
                      >
                        {item.nguoiPhuTrach}
                      </span>
                    ) : null}
                  </div>

                  {coQuyenQuanLy ? (
                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => moChinhSua(item)}
                        aria-label={`Chỉnh sửa ${tenNgan}`}
                        className="mac-nav-icon inline-flex h-11 w-11 items-center justify-center rounded-full cursor-pointer"
                      >
                        <Edit className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setItemCanXoa(item)}
                        aria-label={`Xóa ${tenNgan}`}
                        className="mac-btn-glass-press inline-flex h-11 w-11 items-center justify-center rounded-full bg-[var(--error-soft)] text-[var(--error)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--error)]"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  ) : null}
                </div>
              </article>
            );
          })}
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
      </>
    ),
    [coQuyenQuanLy, danhSachHienThi, kichThuocTrang, moChinhSua, tongTrang, trangHienTai],
  );

  async function xuLyTaiMauNhapCntt() {
    if (dangTaiMauNhap) return;
    setDangTaiMauNhap(true);
    try {
      const tenFile = await taiXuongFile(
        '/thiet-bi-cntt/mau-nhap',
        'mau-nhap-thiet-bi-cntt-qltsbv.xlsx',
      );
      toast.success(`Đã tải xuống ${tenFile}.`);
    } catch (err) {
      toast.error(
        err instanceof ApiClientError
          ? err.message
          : 'Không thể tải tệp mẫu thiết bị CNTT. Vui lòng thử lại.',
      );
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
      toast.success(`Đã tải xuống ${tenFile}.`);
    } catch (err) {
      toast.error(
        err instanceof ApiClientError
          ? err.message
          : 'Không thể xuất phiếu báo cáo. Vui lòng thử lại.',
      );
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
    <div className="vung-in-ngang flex flex-col gap-4 lg:h-[calc(100dvh-84px)] lg:min-h-[540px]">
      {/* Header màn hình — 1 hàng gọn trên mobile, đầy đủ trên desktop */}
      <PageHeader
        title={TEN_TRANG.THIET_BI_CNTT}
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
        }
      />

      {/* Mobile (< md): 1 dòng tóm tắt gọn thay cho 4 thẻ KPI lớn chiếm màn hình */}
      <div className="khong-in flex flex-wrap items-center gap-x-3 gap-y-1 text-[length:var(--text-caption)] tabular-nums text-[var(--text-primary)] md:hidden">
        <span>
          <strong className="font-semibold">
            {thongKe ? dinhDangSo(thongKe.tongDanhMuc) : '—'}
          </strong>{' '}
          mục thiết bị
        </span>
        <span aria-hidden="true" className="opacity-35">
          ·
        </span>
        <span>
          Thực tế:{' '}
          <strong className="font-semibold">
            {thongKe ? dinhDangSo(thongKe.tongSoLuongThucTe) : '—'}
          </strong>
          {thongKe ? `/${dinhDangSo(thongKe.tongSoLuongBanGiao)}` : ''}
        </span>
        {(thongKe?.soMucHong ?? 0) > 0 ? (
          <>
            <span aria-hidden="true" className="opacity-35">
              ·
            </span>
            <span className="font-medium text-[var(--error)]">
              {dinhDangSo(thongKe!.soMucHong)} mục hư hỏng
            </span>
          </>
        ) : null}
        {(thongKe?.soMucChenhLech ?? 0) > 0 ? (
          <>
            <span aria-hidden="true" className="opacity-35">
              ·
            </span>
            <span className="font-medium text-[var(--warning)]">
              {dinhDangSo(thongKe!.soMucChenhLech)} mục lệch số lượng
            </span>
          </>
        ) : null}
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
          <p className="mt-1.5 truncate text-2xl font-semibold tracking-tight text-[var(--text-primary)] tabular-nums">
            {thongKe ? dinhDangSo(thongKe.tongDanhMuc) : '—'}
          </p>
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
              Đủ SL · Thực tế / Bàn giao
            </span>
            {tinhTrang === 'binh_thuong' ? (
              <span
                aria-hidden="true"
                className="h-2 w-2 shrink-0 rounded-full bg-[var(--success)]"
              />
            ) : null}
          </span>
          <p className="mt-1.5 flex min-w-0 items-baseline gap-x-1.5 text-2xl font-semibold tracking-tight text-[var(--text-primary)] tabular-nums">
            <span className="shrink-0">{thongKe ? dinhDangSo(thongKe.tongSoLuongThucTe) : '—'}</span>
            {thongKe ? (
              <span className="min-w-0 truncate whitespace-nowrap text-sm font-medium text-[var(--text-primary)]">
                / {dinhDangSo(thongKe.tongSoLuongBanGiao)}
              </span>
            ) : null}
          </p>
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
          <div className="mt-1.5 flex min-w-0 items-baseline gap-x-1.5">
            <p
              className={cn(
                'shrink-0 text-2xl font-semibold tracking-tight tabular-nums',
                (thongKe?.soMucHong ?? 0) > 0
                  ? 'text-[var(--error)]'
                  : 'text-[var(--text-primary)]',
              )}
            >
              {thongKe ? dinhDangSo(thongKe.soMucHong) : '—'}
            </p>
            {thongKe && thongKe.tongSoLuongHong !== thongKe.soMucHong ? (
              <span className="min-w-0 truncate text-[length:var(--text-caption)] text-[var(--text-primary)] tabular-nums">
                ({dinhDangSo(thongKe.tongSoLuongHong)} thiết bị)
              </span>
            ) : null}
          </div>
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
          <p
            className={cn(
              'mt-1.5 truncate text-2xl font-semibold tracking-tight tabular-nums',
              (thongKe?.soMucChenhLech ?? 0) > 0
                ? 'text-[var(--warning)]'
                : 'text-[var(--text-primary)]',
            )}
          >
            {thongKe ? dinhDangSo(thongKe.soMucChenhLech) : '—'}
          </p>
        </button>
      </div>

      {/* Thanh công cụ tìm kiếm & 2 bộ lọc thực tế (tình trạng đã bấm trực tiếp trên 4 thẻ KPI) */}
      <TableToolbar
        search={
          <MacSearchInput
            value={timKiemInput}
            onValueChange={setTimKiemInput}
            onClear={() => {
              setTimKiemInput('');
              setTimKiem('');
            }}
            className="min-w-0 flex-1 sm:flex-none"
            placeholder="Tìm tên thiết bị, dòng máy, hãng, số sê-ri..."
            aria-label="Tìm kiếm thiết bị CNTT"
          />
        }
        filter={
          <>
            <div className="hidden sm:contents">
              <MacSelect
                size="sm"
                align="end"
                active={Boolean(nhomThietBi)}
                value={nhomThietBi}
                onChange={(val) => {
                  setNhomThietBi(val);
                  setTrang(1);
                }}
                options={nhomOptions}
                ariaLabel="Lọc theo nhóm thiết bị"
                className="sm:w-auto sm:max-w-[210px]"
              />
              <MacSelect
                size="sm"
                align="end"
                active={Boolean(tanSuatSuDung)}
                value={tanSuatSuDung}
                onChange={(val) => {
                  setTanSuatSuDung(val);
                  setTrang(1);
                }}
                options={TAN_SUAT_FILTER_OPTIONS}
                ariaLabel="Lọc theo tần suất sử dụng"
                className="sm:w-auto"
              />
              {soBoLocDangBat > 0 ? (
                <TableClearFilterButton onClick={datLaiChiBoLoc} />
              ) : null}
            </div>
            <TableFilterButton
              triggerClassName="sm:hidden"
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
                      setTinhTrang(val as '' | 'binh_thuong' | 'hong' | 'chenh_lech');
                      setTrang(1);
                    }}
                    options={[
                      { value: '', label: 'Tất cả', triggerLabel: 'Tình trạng' },
                      { value: 'binh_thuong', label: 'Hoạt động tốt' },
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
        <>
          <div className="khong-in hidden min-h-0 flex-1 flex-col md:flex">
            <DataTableCard className="flex min-h-0 flex-1 flex-col">
              <div className="space-y-2 px-4 py-3 lg:px-6">
                <Skeleton className="h-9 w-full rounded-[var(--radius-6)]" />
                {Array.from({ length: 8 }).map((_, idx) => (
                  <Skeleton key={idx} className="h-12 w-full rounded-[var(--radius-6)]" />
                ))}
              </div>
            </DataTableCard>
          </div>
          <div className="khong-in space-y-3 md:hidden">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div key={idx} className="mac-card space-y-3 p-4">
                <div className="flex items-center justify-between gap-2">
                  <Skeleton className="h-5 w-10 rounded-full" />
                  <Skeleton className="h-5 w-20 rounded-full" />
                </div>
                <Skeleton className="h-4 w-48" />
                <Skeleton className="h-14 w-full rounded-[var(--radius-6)]" />
              </div>
            ))}
          </div>
        </>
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
          bieuTuong={ItHardware}
          tieuDe={dangCoBoLoc ? 'Không tìm thấy thiết bị phù hợp' : 'Chưa có thiết bị'}
          moTa={
            dangCoBoLoc
              ? 'Thử đổi từ khóa hoặc nhấn "Đặt lại" để xem toàn bộ danh sách.'
              : 'Thêm thiết bị hoặc nhập từ tệp Excel / CSV.'
          }
          hanhDong={
            dangCoBoLoc ? (
              <TableClearFilterButton onClick={datLaiBoLoc} />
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
              <h2 className="mt-2 text-center text-base font-semibold uppercase">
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
                      Phòng QTTB – VTYT nhập
                    </th>
                    <th colSpan={5} style={{ textAlign: 'center' }}>
                      Đơn vị sử dụng nhập
                    </th>
                  </tr>
                  <tr>
                    <th style={{ textAlign: 'center' }}>STT</th>
                    <th>Tên thiết bị</th>
                    <th>Dòng máy (Model)</th>
                    <th>Số sê-ri</th>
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
                      <td style={{ textAlign: 'center' }}>{dinhDangSo(item.soLuongHong)}</td>
                      <td>
                        {item.tanSuatSuDung ? layNhanTanSuatSuDung(item.tanSuatSuDung) : ''}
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
                  <p>Trưởng / Phó đơn vị</p>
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

      {/* Dialog Xuất phiếu báo cáo định kỳ */}
      <Dialog open={moDialogXuat} onOpenChange={setMoDialogXuat}>
        <DialogContent khongTruotPhai className="relative flex max-w-[420px] flex-col overflow-hidden p-0">
          <DialogScrollEdge viTri="top" />
          <DialogHeader className="pointer-events-none absolute inset-x-0 top-0 z-20 mb-0 px-4 pb-2 pt-3.5 pr-12 sm:px-4 sm:pt-3.5 sm:pr-12">
            <DialogTitle>Xuất phiếu báo cáo</DialogTitle>
            <DialogDescription className="sr-only">
              Chọn kỳ báo cáo tháng và năm để xuất hoặc in phiếu tình trạng tài sản Phòng CNTT.
            </DialogDescription>
          </DialogHeader>

          <div className="mac-scroll-clean min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-3.5 pb-4 pt-[48px] [scroll-padding-top:56px] sm:px-4">
            <FormSection className="grid grid-cols-2 gap-3 space-y-0">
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
            </FormSection>

            <div className="space-y-2.5">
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
        }}
      >
        <DialogContent khongTruotPhai className="relative flex max-w-[480px] flex-col overflow-hidden p-0">
          <DialogScrollEdge viTri="top" />
          <DialogHeader className="pointer-events-none absolute inset-x-0 top-0 z-20 mb-0 px-4 pb-2 pt-3.5 pr-12 sm:px-4 sm:pt-3.5 sm:pr-12">
            <DialogTitle>Nhập thiết bị CNTT</DialogTitle>
            <DialogDescription className="sr-only">
              Tệp .xlsx hoặc .csv theo mẫu phiếu báo cáo (tối đa 5 MB).
            </DialogDescription>
          </DialogHeader>

          <div className="mac-scroll-clean min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-3.5 pb-[72px] pt-[48px] [scroll-padding-bottom:80px] [scroll-padding-top:56px] sm:px-4">
            <FormSection className="space-y-3">
              <input
                ref={fileInputRef}
                type="file"
                tabIndex={-1}
                accept=".xlsx,.csv"
                aria-label="Chọn tệp Excel hoặc CSV để nhập"
                className="sr-only"
                onChange={(e) => {
                  const f = e.target.files?.[0] ?? null;
                  setTepNhap(f);
                  setKetQuaNhap(null);
                }}
              />

              <div className="flex flex-col items-center justify-center gap-2 rounded-[var(--radius-8)] bg-[var(--bg-control)] px-4 py-6 text-center">
                <FileSpreadsheet
                  className="h-7 w-7 text-[var(--text-primary)]"
                  aria-hidden="true"
                />
                {tepNhap ? (
                  <>
                    <p className="text-sm font-medium text-[var(--text-primary)] [overflow-wrap:anywhere]">
                      {tepNhap.name}
                    </p>
                    <p className="text-[length:var(--text-caption)] text-[var(--text-primary)] tabular-nums">
                      {new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 1 }).format(
                        tepNhap.size / 1024,
                      )}{' '}
                      KB
                    </p>
                  </>
                ) : (
                  <p className="text-sm font-medium text-[var(--text-primary)]">
                    Chọn tệp .xlsx hoặc .csv (≤ 5 MB)
                  </p>
                )}
                <div className="mt-1 flex flex-wrap items-center justify-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="rounded-full font-medium"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    {tepNhap ? 'Đổi tệp' : 'Chọn tệp'}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    dangTai={dangTaiMauNhap}
                    className="rounded-full font-medium"
                    onClick={() => {
                      void xuLyTaiMauNhapCntt();
                    }}
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    Tải tệp mẫu
                  </Button>
                </div>
              </div>

              <div className="space-y-0.5">
                <label className="flex min-h-11 items-center gap-2.5 text-[length:var(--text-caption)] text-[var(--text-primary)] cursor-pointer select-none">
                  <Checkbox
                    checked={ghiDeTrungTen}
                    onCheckedChange={(checked) => setGhiDeTrungTen(checked === true)}
                  />
                  <span>Ghi đè thông tin nếu trùng tên thiết bị hiện có</span>
                </label>
                <p className="pl-6 text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-70">
                  Nếu không chọn, các thiết bị trùng tên sẽ được bỏ qua.
                </p>
              </div>
            </FormSection>

            {ketQuaNhap ? (
              <div
                className={cn(
                  'rounded-[var(--radius-12)] p-4 text-[length:var(--text-caption)] space-y-2.5',
                  ketQuaNhap.loi.length > 0 ? 'bg-[var(--warning-soft)]' : 'bg-[var(--success-soft)]',
                )}
              >
                <div
                  className={cn(
                    'flex items-center gap-2 font-medium',
                    ketQuaNhap.loi.length > 0 ? 'text-[var(--warning)]' : 'text-[var(--success)]',
                  )}
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Hoàn tất xử lý {dinhDangSo(ketQuaNhap.tongDong)} dòng dữ liệu</span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-center tabular-nums sm:grid-cols-4">
                  <div className="rounded-[var(--radius-6)] bg-[var(--bg-inset)] py-2">
                    <p className="text-[var(--text-primary)]">Tạo mới</p>
                    <p className="font-medium text-[var(--text-primary)]">
                      {dinhDangSo(ketQuaNhap.daTaoMoi)}
                    </p>
                  </div>
                  <div className="rounded-[var(--radius-6)] bg-[var(--bg-inset)] py-2">
                    <p className="text-[var(--text-primary)]">Cập nhật</p>
                    <p className="font-medium text-[var(--text-primary)]">
                      {dinhDangSo(ketQuaNhap.daCapNhat)}
                    </p>
                  </div>
                  <div className="rounded-[var(--radius-6)] bg-[var(--bg-inset)] py-2">
                    <p className="text-[var(--text-primary)]">Bỏ qua</p>
                    <p className="font-medium text-[var(--text-primary)]">
                      {dinhDangSo(ketQuaNhap.boQua)}
                    </p>
                  </div>
                  <div className="rounded-[var(--radius-6)] bg-[var(--bg-inset)] py-2">
                    <p className="text-[var(--text-primary)]">Lỗi</p>
                    <p
                      className={cn(
                        'font-medium',
                        ketQuaNhap.loi.length > 0 ? 'text-[var(--error)]' : 'text-[var(--text-primary)]',
                      )}
                    >
                      {dinhDangSo(ketQuaNhap.loi.length)}
                    </p>
                  </div>
                </div>
                {ketQuaNhap.loi.length > 0 ? (
                  <div className="mac-scroll-clean max-h-28 overflow-y-auto overscroll-contain rounded-[var(--radius-6)] bg-[var(--error-soft)] p-2.5 text-[var(--error)] space-y-1">
                    {ketQuaNhap.loi.map((l) => (
                      <p key={`${l.soDong}-${l.tenThietBi}`} className="tabular-nums [overflow-wrap:anywhere]">
                        Dòng {dinhDangSo(l.soDong)}
                        {l.tenThietBi ? ` · ${l.tenThietBi}` : ''}: {l.lyDo}
                      </p>
                    ))}
                  </div>
                ) : null}
              </div>
            ) : null}
          </div>

          <DialogScrollEdge viTri="bottom" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 px-3.5 pb-3.5 pt-4 sm:px-4">
            <FormActions className="pointer-events-auto gap-2 pt-0">
              <Button
                type="button"
                variant="outline"
                disabled={nhapFileMutation.isPending}
                onClick={() => setMoDialogNhap(false)}
                className="min-w-[80px] font-medium"
              >
                Đóng
              </Button>
              <Button
                type="button"
                dangTai={nhapFileMutation.isPending}
                disabled={!tepNhap}
                onClick={() => {
                  if (!tepNhap) return;
                  if (ghiDeTrungTen) {
                    setMoXacNhanGhiDeNhap(true);
                    return;
                  }
                  void nhapFileMutation.mutateAsync({ file: tepNhap, ghiDe: false });
                }}
                className="min-w-[116px]"
              >
                Nhập dữ liệu
              </Button>
            </FormActions>
          </div>
        </DialogContent>
      </Dialog>

      <ConfirmDestructiveDialog
        open={moXacNhanGhiDeNhap}
        onOpenChange={setMoXacNhanGhiDeNhap}
        tieuDe={`Ghi đè từ "${tepNhap?.name ?? ''}"?`}
        moTa="Thiết bị trùng tên sẽ bị ghi đè. Không thể hoàn tác."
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
    </div>
  );
}

export default function TrangThietBiCntt() {
  return (
    <BaoVeTrang
      quyenYeuCau={MA_QUYEN.THIET_BI_CNTT_XEM}
      tenChucNang="Xem danh mục thiết bị CNTT"
    >
      <TrangThietBiCnttNoiDung />
    </BaoVeTrang>
  );
}

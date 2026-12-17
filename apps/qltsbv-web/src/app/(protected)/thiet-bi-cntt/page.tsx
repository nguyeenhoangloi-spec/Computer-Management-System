'use client';

import {
  MA_QUYEN,
  NHAN_NHOM_THIET_BI_CNTT,
  NHAN_TAN_SUAT_SU_DUNG,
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
  Filter,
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
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { TableActionIconButton } from '@/components/ui/table-action-button';
import { useNguoiDungHienTai } from '@/hooks/use-nguoi-dung-hien-tai';
import { ApiClientError, goiApi, taiXuongFile } from '@/lib/api-client';
import { dinhDangSo } from '@/lib/format';
import { cn } from '@/lib/utils';

const THIET_BI_CNTT_QUERY_KEY = ['thiet-bi-cntt'] as const;

const TINH_TRANG_OPTIONS = [
  { value: '', label: 'Tất cả tình trạng' },
  { value: 'hong', label: 'Có thiết bị hỏng' },
  { value: 'chenh_lech', label: 'Lệch SL / chưa kiểm kê' },
  { value: 'binh_thuong', label: 'Đủ & hoạt động tốt' },
];

const TAN_SUAT_FILTER_OPTIONS = [
  { value: '', label: 'Tất cả tần suất' },
  ...Object.values(TAN_SUAT_SU_DUNG).map((val) => ({
    value: val,
    label: NHAN_TAN_SUAT_SU_DUNG[val],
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
  if (item.model) parts.push(item.model);
  if (item.hangSanXuat) parts.push(item.hangSanXuat);
  if (item.xuatXu) parts.push(item.xuatXu);
  if (item.namSanXuat) parts.push(String(item.namSanXuat));
  if (item.serialNumber) parts.push(`S/N: ${item.serialNumber}`);
  return parts;
}

function nhanVaMauTanSuat(tanSuat: TanSuatSuDung | null): {
  label: string;
  className: string;
} {
  if (tanSuat === TAN_SUAT_SU_DUNG.THUONG_XUYEN) {
    return {
      label: NHAN_TAN_SUAT_SU_DUNG.THUONG_XUYEN,
      className: 'bg-[var(--success-soft)] text-[var(--success)]',
    };
  }
  if (tanSuat === TAN_SUAT_SU_DUNG.IT_SU_DUNG) {
    return {
      label: NHAN_TAN_SUAT_SU_DUNG.IT_SU_DUNG,
      className: 'bg-[var(--info-soft)] text-[var(--info)]',
    };
  }
  if (tanSuat === TAN_SUAT_SU_DUNG.KHONG_SU_DUNG) {
    return {
      label: NHAN_TAN_SUAT_SU_DUNG.KHONG_SU_DUNG,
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
  const [dangChuanBiIn, setDangChuanBiIn] = useState(false);
  const KICH_THUOC_TRANG = 50;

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
  const [tepNhap, setTepNhap] = useState<File | null>(null);
  const [ghiDeTrungTen, setGhiDeTrungTen] = useState(false);
  const [ketQuaNhap, setKetQuaNhap] = useState<KetQuaNhapThietBiCntt | null>(null);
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
      toast.success(
        itemDangSua ? 'Đã cập nhật thiết bị Phòng CNTT.' : 'Đã thêm thiết bị mới vào danh mục CNTT.',
      );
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
      toast.success(`Đã xóa "${tenDaXoa}" khỏi danh mục Phòng CNTT.`);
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
        `Đã xử lý ${res.tongDong} dòng: thêm ${res.daTaoMoi}, cập nhật ${res.daCapNhat}, bỏ qua ${res.boQua}.`,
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

  const nhomOptions = useMemo(() => {
    const demTheoNhom = new Map(
      (data?.thongKe.theoNhom ?? []).map((n) => [n.nhom, n.soMuc]),
    );
    return [
      { value: '', label: 'Tất cả nhóm' },
      ...Object.values(NHOM_THIET_BI_CNTT).map((val) => ({
        value: val,
        label: NHAN_NHOM_THIET_BI_CNTT[val],
        meta: demTheoNhom.has(val) ? String(demTheoNhom.get(val)) : undefined,
      })),
    ];
  }, [data?.thongKe.theoNhom]);

  const soBoLocMobile = [nhomThietBi, tanSuatSuDung, tinhTrang].filter(Boolean).length;
  const dangCoBoLoc = Boolean(timKiemInput || nhomThietBi || tanSuatSuDung || tinhTrang);
  const danhSach = data?.danhSach ?? [];
  const tongTrang = Math.max(1, Math.ceil(danhSach.length / KICH_THUOC_TRANG));
  const trangHienTai = Math.min(trang, tongTrang);
  const danhSachHienThi = danhSach.slice(
    (trangHienTai - 1) * KICH_THUOC_TRANG,
    trangHienTai * KICH_THUOC_TRANG,
  );
  const hienThiMauIn = dangChuanBiIn || moDialogXuat || danhSach.length <= 150;
  const thongKe = data?.thongKe;
  const thangStr = thangBaoCao.padStart(2, '0');

  function datLaiBoLoc() {
    setTimKiemInput('');
    setTimKiem('');
    setNhomThietBi('');
    setTanSuatSuDung('');
    setTinhTrang('');
    setTrang(1);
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
        <DataTableCard className="khong-in hidden min-h-0 md:flex md:flex-1 md:flex-col lg:-mt-3.5">
          <DataTableScroll className="max-h-[calc(100dvh-285px)] min-h-0 flex-1 lg:max-h-none">
            <DataTable>
              <DataTableHead>
                <tr>
                  <DataTableTh className="w-12 text-center">STT</DataTableTh>
                  <DataTableTh className="min-w-[200px]">Tên thiết bị</DataTableTh>
                  <DataTableTh className="min-w-[136px]">Model / Hãng</DataTableTh>
                  <DataTableTh className="w-[74px] px-2.5 text-center">Bàn giao</DataTableTh>
                  <DataTableTh className="w-[88px] px-2.5 text-center">Thực tế</DataTableTh>
                  <DataTableTh className="w-[64px] px-2.5 text-center">Hỏng</DataTableTh>
                  <DataTableTh className="w-[128px] px-3">Tần suất</DataTableTh>
                  <DataTableTh className="min-w-[124px] max-w-[168px] px-3">Phụ trách</DataTableTh>
                  <DataTableTh className="min-w-[140px]">Ghi chú</DataTableTh>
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
                      <DataTableTd className="text-center text-xs font-medium text-[var(--text-primary)] tabular-nums">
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
                      <DataTableTd className="max-w-[220px] text-xs leading-relaxed text-[var(--text-primary)] [overflow-wrap:anywhere]">
                        {specs.length > 0 ? (
                          <span className="line-clamp-3" title={specs.join(' | ')}>
                            {specs.join(' | ')}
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
                          <span className="inline-flex shrink-0 items-center rounded-full bg-[var(--warning-soft)] px-2 py-0.5 text-xs font-medium text-[var(--warning)] whitespace-nowrap">
                            Chưa KK
                          </span>
                        ) : lech ? (
                          <span className="inline-flex shrink-0 items-center rounded-full bg-[var(--warning-soft)] px-2 py-0.5 text-xs font-semibold text-[var(--warning)] tabular-nums whitespace-nowrap">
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
                          <span className="inline-flex shrink-0 items-center rounded-full bg-[var(--error-soft)] px-2 py-0.5 text-xs font-semibold text-[var(--error)] tabular-nums whitespace-nowrap">
                            {dinhDangSo(item.soLuongHong)}
                          </span>
                        ) : (
                          <span className="text-[var(--text-primary)]">0</span>
                        )}
                      </DataTableTd>
                      <DataTableTd className="px-3 whitespace-nowrap">
                        <span
                          className={cn(
                            'inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap',
                            ts.className,
                          )}
                        >
                          {ts.label}
                        </span>
                      </DataTableTd>
                      <DataTableTd className="min-w-[124px] max-w-[168px] px-3 text-xs leading-snug text-[var(--text-primary)] break-words">
                        {item.nguoiPhuTrach ?? <span className="text-[var(--text-primary)]">—</span>}
                      </DataTableTd>
                      <DataTableTd className="max-w-[220px] text-xs leading-relaxed text-[var(--text-primary)] [overflow-wrap:anywhere]">
                        {item.ghiChu ? (
                          <p className="line-clamp-3 whitespace-pre-line" title={item.ghiChu}>
                            {item.ghiChu}
                          </p>
                        ) : (
                          <span className="text-[var(--text-primary)]">—</span>
                        )}
                      </DataTableTd>
                      {coQuyenQuanLy ? (
                        <DataTableTd className="md:sticky md:right-0 md:z-[1] md:bg-[var(--bg-row)] group-even:md:bg-[var(--bg-row-alt)] text-right transition-colors duration-150 [@media(hover:hover)_and_(pointer:fine)]:md:group-hover:bg-[var(--bg-row-hover)]">
                          <div className="inline-flex items-center justify-end gap-1">
                            <TableActionIconButton
                              onClick={() => moChinhSua(item)}
                              nhan={`Sửa ${tenNgan}`}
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
          {tongTrang > 1 ? (
            <DataTablePagination
              trang={trangHienTai}
              tongTrang={tongTrang}
              onChuyenTrang={setTrang}
            />
          ) : null}
        </DataTableCard>

        {/* Thẻ hiển thị trên Mobile (< 768px) */}
        <div className="khong-in space-y-3 md:hidden">
          {danhSachHienThi.map((item) => {
            const specs = tomTatThongSo(item);
            const lech = coChenhLech(item);
            const hong = item.soLuongHong > 0;
            const ts = nhanVaMauTanSuat(item.tanSuatSuDung);
            const tenNgan = item.tenThietBi.split('\n')[0] ?? item.tenThietBi;

            return (
              <article key={item.id} className="mac-card p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center rounded-full bg-[var(--bg-subtle)] px-2 py-0.5 text-xs font-semibold text-[var(--text-primary)] tabular-nums">
                    #{dinhDangSo(item.thuTu)}
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {hong ? (
                      <span className="inline-flex items-center rounded-full bg-[var(--error-soft)] px-2 py-0.5 text-xs font-semibold text-[var(--error)] tabular-nums">
                        Hỏng {dinhDangSo(item.soLuongHong)}
                      </span>
                    ) : null}
                    {lech ? (
                      <span className="inline-flex items-center rounded-full bg-[var(--warning-soft)] px-2 py-0.5 text-xs font-semibold text-[var(--warning)]">
                        {item.soLuongThucTe === null ? 'Chưa kiểm kê' : 'Lệch SL'}
                      </span>
                    ) : null}
                  </div>
                </div>

                <div>
                  <h2 className="whitespace-pre-line text-sm font-semibold leading-snug text-[var(--text-primary)] [overflow-wrap:anywhere]">
                    {item.tenThietBi}
                  </h2>
                  {specs.length > 0 ? (
                    <p className="mt-1 text-xs leading-relaxed text-[var(--text-primary)] [overflow-wrap:anywhere]">
                      {specs.join(' | ')}
                    </p>
                  ) : null}
                </div>

                <div className="grid grid-cols-3 gap-2 rounded-[var(--radius-6)] bg-[var(--bg-subtle)] p-2.5 text-center">
                  <div className="min-w-0">
                    <p className="text-xs text-[var(--text-primary)]">Bàn giao</p>
                    <p className="mt-0.5 text-sm font-semibold text-[var(--text-primary)] tabular-nums [overflow-wrap:anywhere]">
                      {dinhDangSo(item.soLuongBanGiao)}
                    </p>
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs text-[var(--text-primary)]">Thực tế</p>
                    <p
                      className={cn(
                        'mt-0.5 text-sm font-semibold tabular-nums [overflow-wrap:anywhere]',
                        lech ? 'text-[var(--warning)]' : 'text-[var(--text-primary)]',
                      )}
                    >
                      {item.soLuongThucTe === null ? '—' : dinhDangSo(item.soLuongThucTe)}
                    </p>
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs text-[var(--text-primary)]">Hỏng</p>
                    <p
                      className={cn(
                        'mt-0.5 text-sm font-semibold tabular-nums [overflow-wrap:anywhere]',
                        hong ? 'text-[var(--error)]' : 'text-[var(--text-primary)]',
                      )}
                    >
                      {dinhDangSo(item.soLuongHong)}
                    </p>
                  </div>
                </div>

                {item.ghiChu ? (
                  <p className="rounded-[var(--radius-6)] bg-[var(--bg-inset)] px-3 py-2 text-xs leading-relaxed text-[var(--text-primary)] whitespace-pre-line [overflow-wrap:anywhere]">
                    {item.ghiChu}
                  </p>
                ) : null}

                <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                  <div className="flex flex-wrap items-center gap-2 min-w-0">
                    <span
                      className={cn(
                        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
                        ts.className,
                      )}
                    >
                      {ts.label}
                    </span>
                    {item.nguoiPhuTrach ? (
                      <span
                        title={item.nguoiPhuTrach}
                        className="truncate text-xs text-[var(--text-primary)]"
                      >
                        {item.nguoiPhuTrach}
                      </span>
                    ) : null}
                  </div>

                  {coQuyenQuanLy ? (
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => moChinhSua(item)}
                        aria-label={`Sửa ${tenNgan}`}
                        className="mac-nav-icon inline-flex h-11 w-11 items-center justify-center rounded-full cursor-pointer"
                      >
                        <Edit className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setItemCanXoa(item)}
                        aria-label={`Xóa ${tenNgan}`}
                        className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[var(--error-soft)] text-[var(--error)] cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  ) : null}
                </div>
              </article>
            );
          })}
          {tongTrang > 1 ? (
            <DataTablePagination
              trang={trangHienTai}
              tongTrang={tongTrang}
              onChuyenTrang={setTrang}
              flush
            />
          ) : null}
        </div>
      </>
    ),
    [coQuyenQuanLy, danhSachHienThi, moChinhSua, tongTrang, trangHienTai],
  );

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
        err instanceof ApiClientError ? err.message : 'Không thể xuất phiếu báo cáo.',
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
    <div className="vung-in-ngang flex flex-col gap-3.5 lg:h-[calc(100dvh-84px)] lg:min-h-[540px]">
      {/* Header màn hình — 1 hàng gọn trên mobile, đầy đủ trên desktop */}
      <PageHeader
        title="Thiết bị CNTT"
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
                  className="w-10 rounded-full px-0 sm:w-auto sm:px-3.5"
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
                      Nhập Excel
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
                          'Nhập Excel danh mục Thiết bị CNTT',
                        )
                      }
                      className="text-[var(--text-primary)]"
                    >
                      <Lock className="h-4 w-4 shrink-0 text-[var(--text-primary)]" aria-hidden="true" />
                      Nhập Excel (Khóa)
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onSelect={() =>
                        baoCaoThieuQuyen(
                          MA_QUYEN.THIET_BI_CNTT_QUAN_LY,
                          'Xuất phiếu báo cáo Thiết bị CNTT',
                        )
                      }
                      className="text-[var(--text-primary)]"
                    >
                      <Lock className="h-4 w-4 shrink-0 text-[var(--text-primary)]" aria-hidden="true" />
                      Xuất báo cáo (Khóa)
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
              tenChucNang="Thêm thiết bị mới vào danh mục Phòng CNTT"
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

      {/* 4 KPI Cards — nhấn để lọc nhanh */}
      <div className="khong-in grid shrink-0 grid-cols-2 gap-3 lg:grid-cols-4">
        <button
          type="button"
          onClick={() => setTinhTrang('')}
          aria-pressed={tinhTrang === ''}
          aria-label="Hiển thị tất cả danh mục thiết bị"
          className="apple-store-card flex flex-col justify-between px-4 py-3.5 text-left cursor-pointer"
        >
          <span className="flex items-center justify-between gap-2 text-xs font-medium text-[var(--text-primary)]">
            <span>Danh mục</span>
            {tinhTrang === '' ? (
              <span
                aria-hidden="true"
                className="h-2 w-2 shrink-0 rounded-full bg-[var(--primary-solid)]"
              />
            ) : null}
          </span>
          <p className="mt-1.5 text-2xl font-semibold tracking-tight text-[var(--text-primary)] tabular-nums">
            {thongKe ? dinhDangSo(thongKe.tongDanhMuc) : '—'}
          </p>
        </button>

        <button
          type="button"
          onClick={() => setTinhTrang(tinhTrang === 'binh_thuong' ? '' : 'binh_thuong')}
          aria-pressed={tinhTrang === 'binh_thuong'}
          aria-label="Lọc mục đủ số lượng và hoạt động tốt"
          className="apple-store-card flex flex-col justify-between px-4 py-3.5 text-left cursor-pointer"
        >
          <span className="flex items-center justify-between gap-2 text-xs font-medium text-[var(--text-primary)]">
            <span>Thực tế / Bàn giao</span>
            {tinhTrang === 'binh_thuong' ? (
              <span
                aria-hidden="true"
                className="h-2 w-2 shrink-0 rounded-full bg-[var(--success)]"
              />
            ) : null}
          </span>
          <p className="mt-1.5 flex flex-wrap items-baseline gap-x-1.5 text-2xl font-semibold tracking-tight text-[var(--text-primary)] tabular-nums">
            <span>{thongKe ? dinhDangSo(thongKe.tongSoLuongThucTe) : '—'}</span>
            {thongKe ? (
              <span className="whitespace-nowrap text-sm font-medium text-[var(--text-primary)]">
                / {dinhDangSo(thongKe.tongSoLuongBanGiao)}
              </span>
            ) : null}
          </p>
        </button>

        <button
          type="button"
          onClick={() => setTinhTrang(tinhTrang === 'hong' ? '' : 'hong')}
          aria-pressed={tinhTrang === 'hong'}
          aria-label="Lọc mục có thiết bị hư hỏng"
          className="apple-store-card flex flex-col justify-between px-4 py-3.5 text-left cursor-pointer"
        >
          <span className="flex items-center justify-between gap-2 text-xs font-medium text-[var(--text-primary)]">
            <span>Hư hỏng</span>
            {tinhTrang === 'hong' ? (
              <span
                aria-hidden="true"
                className="h-2 w-2 shrink-0 rounded-full bg-[var(--error)]"
              />
            ) : null}
          </span>
          <div className="mt-1.5 flex items-baseline gap-2">
            <p
              className={cn(
                'text-2xl font-semibold tracking-tight tabular-nums',
                (thongKe?.soMucHong ?? 0) > 0
                  ? 'text-[var(--error)]'
                  : 'text-[var(--text-primary)]',
              )}
            >
              {thongKe ? dinhDangSo(thongKe.soMucHong) : '—'}
            </p>
            {thongKe && thongKe.tongSoLuongHong !== thongKe.soMucHong ? (
              <span className="text-xs text-[var(--text-primary)] tabular-nums">
                ({dinhDangSo(thongKe.tongSoLuongHong)} cái)
              </span>
            ) : null}
          </div>
        </button>

        <button
          type="button"
          onClick={() => setTinhTrang(tinhTrang === 'chenh_lech' ? '' : 'chenh_lech')}
          aria-pressed={tinhTrang === 'chenh_lech'}
          aria-label="Lọc mục lệch số lượng hoặc chưa kiểm kê"
          className="apple-store-card flex flex-col justify-between px-4 py-3.5 text-left cursor-pointer"
        >
          <span className="flex items-center justify-between gap-2 text-xs font-medium text-[var(--text-primary)]">
            <span>Lệch SL / chưa KK</span>
            {tinhTrang === 'chenh_lech' ? (
              <span
                aria-hidden="true"
                className="h-2 w-2 shrink-0 rounded-full bg-[var(--warning)]"
              />
            ) : null}
          </span>
          <p
            className={cn(
              'mt-1.5 text-2xl font-semibold tracking-tight tabular-nums',
              (thongKe?.soMucChenhLech ?? 0) > 0
                ? 'text-[var(--warning)]'
                : 'text-[var(--text-primary)]',
            )}
          >
            {thongKe ? dinhDangSo(thongKe.soMucChenhLech) : '—'}
          </p>
        </button>
      </div>

      {/* Thanh tìm kiếm & bộ lọc — 1 hàng gọn trên mobile */}
      <div className="khong-in mac-table-toolbar shrink-0">
        <div className="flex items-center gap-2 sm:flex-wrap sm:justify-between">
          <MacSearchInput
            value={timKiemInput}
            onValueChange={setTimKiemInput}
            onClear={() => {
              setTimKiemInput('');
              setTimKiem('');
            }}
            className="min-w-0 flex-1 sm:flex-none sm:w-[280px]"
            placeholder="Tìm thiết bị, model, hãng..."
            aria-label="Tìm kiếm thiết bị Phòng CNTT"
          />

          {/* Mobile: gom 3 bộ lọc vào 1 nút Popover gọn */}
          <div className="shrink-0 sm:hidden">
            <Popover open={moLocMobile} onOpenChange={setMoLocMobile}>
              <PopoverTrigger asChild>
                <Button
                  type="button"
                  variant={moLocMobile || soBoLocMobile > 0 ? 'secondary' : 'outline'}
                  size="sm"
                  aria-label={soBoLocMobile > 0 ? `Bộ lọc (${soBoLocMobile} đang bật)` : 'Bộ lọc'}
                  className={cn(soBoLocMobile > 0 ? 'px-3' : 'w-10 px-0')}
                >
                  <Filter filled={moLocMobile || soBoLocMobile > 0} className="h-4 w-4" aria-hidden="true" />
                  {soBoLocMobile > 0 ? (
                    <span className="inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[var(--primary)] px-1 font-mono text-xs font-semibold leading-none text-[var(--text-on-primary)] tabular-nums">
                      {soBoLocMobile}
                    </span>
                  ) : null}
                </Button>
              </PopoverTrigger>
              <PopoverContent
                align="end"
                collisionPadding={16}
                className="z-[75] w-[min(340px,calc(100vw-24px))] space-y-3 p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[13.5px] font-semibold text-[var(--text-primary)]">
                    Bộ lọc
                  </span>
                  {dangCoBoLoc ? (
                    <button
                      type="button"
                      onClick={datLaiBoLoc}
                      className="text-xs font-medium text-[var(--primary)] cursor-pointer"
                    >
                      Đặt lại
                    </button>
                  ) : null}
                </div>
                <div className="space-y-2.5">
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
                  <MacSelect
                    size="md"
                    value={tinhTrang}
                    onChange={(val) => {
                      setTinhTrang(val);
                      setTrang(1);
                    }}
                    options={TINH_TRANG_OPTIONS}
                    ariaLabel="Lọc theo tình trạng thiết bị"
                    className="w-full"
                  />
                </div>
              </PopoverContent>
            </Popover>
          </div>

          <div className="hidden sm:flex sm:w-auto sm:flex-wrap sm:items-center sm:justify-end sm:gap-2">
            <MacSelect
              size="sm"
              value={nhomThietBi}
              onChange={(val) => {
                setNhomThietBi(val);
                setTrang(1);
              }}
              options={nhomOptions}
              ariaLabel="Lọc theo nhóm thiết bị"
              className="w-full sm:w-auto sm:max-w-[220px]"
            />
            <MacSelect
              size="sm"
              value={tanSuatSuDung}
              onChange={(val) => {
                setTanSuatSuDung(val);
                setTrang(1);
              }}
              options={TAN_SUAT_FILTER_OPTIONS}
              ariaLabel="Lọc theo tần suất sử dụng"
              className="w-full sm:w-auto"
            />
            <MacSelect
              size="sm"
              value={tinhTrang}
              onChange={(val) => {
                setTinhTrang(val);
                setTrang(1);
              }}
              options={TINH_TRANG_OPTIONS}
              ariaLabel="Lọc theo tình trạng thiết bị"
              className="w-full sm:w-auto"
            />
            {dangCoBoLoc ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={datLaiBoLoc}
                className="rounded-full text-[var(--text-primary)]"
              >
                Đặt lại
              </Button>
            ) : null}
          </div>
        </div>
      </div>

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
          tieuDe="Không tải được danh mục thiết bị CNTT"
          thongDiep={
            error instanceof ApiClientError
              ? error.message
              : 'Đã xảy ra lỗi khi kết nối máy chủ. Vui lòng thử lại.'
          }
          onThuLai={() => {
            void refetch();
          }}
        />
      ) : danhSach.length === 0 ? (
        <EmptyState
          bieuTuong={ItHardware}
          tieuDe={dangCoBoLoc ? 'Không có thiết bị khớp bộ lọc' : 'Chưa có thiết bị nào'}
          moTa={
            dangCoBoLoc
              ? 'Thử thay đổi từ khóa tìm kiếm hoặc đặt lại các điều kiện lọc hiện tại.'
              : 'Bắt đầu bằng cách thêm mới thiết bị hoặc nhập từ Phiếu báo cáo tình trạng tài sản (.xlsx / .csv).'
          }
          hanhDong={
            dangCoBoLoc ? (
              <Button type="button" variant="outline" size="sm" onClick={datLaiBoLoc}>
                Đặt lại bộ lọc
              </Button>
            ) : coQuyenQuanLy ? (
              <Button type="button" size="sm" onClick={moThemMoi}>
                <Plus className="h-3.5 w-3.5" />
                Thêm thiết bị đầu tiên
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
              <p className="text-xs font-bold uppercase">BỆNH VIỆN ĐẠI HỌC NAM CẦN THƠ</p>
              <p className="text-xs italic">
                168, đường song hành QL 1A, KDC Hồng Loan, Phường Cái Răng, TP. Cần Thơ
              </p>
              <h2 className="mt-2 text-center text-base font-bold uppercase">
                PHIẾU BÁO CÁO TÌNH TRẠNG TÀI SẢN THÁNG {thangStr}/{namBaoCao}
              </h2>
              <p className="text-center text-xs italic">Số phiếu:...............................</p>
              <p className="mt-2 text-xs font-bold">
                ĐƠN VỊ BÁO CÁO: PHÒNG CÔNG NGHỆ THÔNG TIN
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
                      <td style={{ textAlign: 'center' }}>{idx + 1}</td>
                      <td style={{ whiteSpace: 'pre-line' }}>{item.tenThietBi}</td>
                      <td>{item.model ?? ''}</td>
                      <td>{item.serialNumber ?? ''}</td>
                      <td>{item.hangSanXuat ?? ''}</td>
                      <td>{item.xuatXu ?? ''}</td>
                      <td style={{ textAlign: 'center' }}>{item.namSanXuat ?? ''}</td>
                      <td style={{ textAlign: 'center' }}>{item.soLuongBanGiao}</td>
                      <td style={{ textAlign: 'center' }}>{item.soLuongThucTe ?? ''}</td>
                      <td style={{ textAlign: 'center' }}>{item.soLuongHong}</td>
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
              <div className="flex justify-end pr-6 text-xs italic">
                Cần Thơ, ngày ...... tháng ...... năm {namBaoCao}
              </div>
              <div className="mt-2 grid grid-cols-2 text-center text-xs font-bold">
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
        <DialogContent className="relative flex max-w-[420px] flex-col overflow-hidden p-0">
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

            <div className="space-y-2">
              <Button
                type="button"
                variant="primary"
                className="w-full justify-center font-semibold"
                dangTai={dangXuat === 'xlsx'}
                disabled={dangXuat !== null}
                onClick={() => {
                  void xuLyXuatPhieu('xlsx');
                }}
              >
                <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
                Xuất Excel (.xlsx)
              </Button>

              <Button
                type="button"
                variant="outline"
                className="w-full justify-center font-semibold"
                dangTai={dangXuat === 'csv'}
                disabled={dangXuat !== null}
                onClick={() => {
                  void xuLyXuatPhieu('csv');
                }}
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                Xuất CSV (.csv)
              </Button>

              <Button
                type="button"
                variant="outline"
                className="w-full justify-center font-semibold"
                disabled={dangXuat !== null}
                onClick={xuLyInPhieu}
              >
                <Printer className="h-4 w-4" aria-hidden="true" />
                In khổ A4 ngang ({thangStr}/{namBaoCao})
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
        <DialogContent className="relative flex max-w-[480px] flex-col overflow-hidden p-0">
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
                    <p className="text-xs text-[var(--text-primary)] tabular-nums">
                      {(tepNhap.size / 1024).toFixed(1)} KB
                    </p>
                  </>
                ) : (
                  <p className="text-sm font-medium text-[var(--text-primary)]">
                    Chọn tệp .xlsx hoặc .csv
                  </p>
                )}
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="mt-1 rounded-full font-semibold"
                  onClick={() => fileInputRef.current?.click()}
                >
                  {tepNhap ? 'Đổi tệp khác' : 'Chọn tệp từ máy'}
                </Button>
              </div>

              <label className="flex items-start gap-2.5 text-xs text-[var(--text-primary)] cursor-pointer select-none">
                <Checkbox
                  checked={ghiDeTrungTen}
                  onCheckedChange={(checked) => setGhiDeTrungTen(checked === true)}
                  className="mt-0.5"
                />
                <span>Ghi đè nếu trùng tên thiết bị</span>
              </label>
            </FormSection>

            {ketQuaNhap ? (
              <div className="rounded-[var(--radius-12)] bg-[var(--success-soft)] p-4 text-xs space-y-2.5">
                <div className="flex items-center gap-2 font-semibold text-[var(--success)]">
                  <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Hoàn tất xử lý {dinhDangSo(ketQuaNhap.tongDong)} dòng dữ liệu</span>
                </div>
                <div className="grid grid-cols-3 gap-2 text-center tabular-nums">
                  <div className="rounded-[var(--radius-6)] bg-[var(--bg-inset)] py-2">
                    <p className="text-[var(--text-primary)]">Tạo mới</p>
                    <p className="font-semibold text-[var(--text-primary)]">
                      {dinhDangSo(ketQuaNhap.daTaoMoi)}
                    </p>
                  </div>
                  <div className="rounded-[var(--radius-6)] bg-[var(--bg-inset)] py-2">
                    <p className="text-[var(--text-primary)]">Cập nhật</p>
                    <p className="font-semibold text-[var(--text-primary)]">
                      {dinhDangSo(ketQuaNhap.daCapNhat)}
                    </p>
                  </div>
                  <div className="rounded-[var(--radius-6)] bg-[var(--bg-inset)] py-2">
                    <p className="text-[var(--text-primary)]">Bỏ qua</p>
                    <p className="font-semibold text-[var(--text-primary)]">
                      {dinhDangSo(ketQuaNhap.boQua)}
                    </p>
                  </div>
                </div>
                {ketQuaNhap.loi.length > 0 ? (
                  <div className="mac-scroll-clean max-h-28 overflow-y-auto overscroll-contain rounded-[var(--radius-6)] bg-[var(--error-soft)] p-2.5 text-[var(--error)] space-y-1">
                    {ketQuaNhap.loi.map((l) => (
                      <p key={`${l.soDong}-${l.tenThietBi}`}>
                        Dòng {l.soDong} ({l.tenThietBi}): {l.lyDo}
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
                className="min-w-[80px] font-semibold"
              >
                Đóng
              </Button>
              <Button
                type="button"
                dangTai={nhapFileMutation.isPending}
                disabled={!tepNhap}
                onClick={() => {
                  if (!tepNhap) return;
                  void nhapFileMutation.mutateAsync({ file: tepNhap, ghiDe: ghiDeTrungTen });
                }}
                className="min-w-[116px] font-semibold"
              >
                Nhập dữ liệu
              </Button>
            </FormActions>
          </div>
        </DialogContent>
      </Dialog>

      {/* Xác nhận xóa thiết bị */}
      <ConfirmDestructiveDialog
        open={Boolean(itemCanXoa)}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) setItemCanXoa(null);
        }}
        tieuDe={`Xóa thiết bị "${itemCanXoa?.tenThietBi.split('\n')[0] ?? ''}"?`}
        moTa="Thiết bị sẽ bị ẩn khỏi danh mục và các phiếu báo cáo tiếp theo."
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
      tenChucNang="Xem danh mục Thiết bị riêng Phòng CNTT"
    >
      <TrangThietBiCnttNoiDung />
    </BaoVeTrang>
  );
}

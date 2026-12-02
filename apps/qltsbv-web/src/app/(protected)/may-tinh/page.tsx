'use client';

import {
  MA_QUYEN,
  NHAN_TRANG_THAI_TAI_SAN,
  type KhoaPhongNode,
  type MayTinhChiTiet,
  type MayTinhListItem,
  type PaginatedResponse,
} from '@qltsbv/types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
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
  Columns3,
  Download,
  FileSpreadsheet,
  Filter,
  LayoutGrid,
  Monitor,
  Plus,
  Printer,
  QrCode,
  Search,
  SlidersHorizontal,
  Table2,
  Upload,
} from '@/components/icons/qltsbv-icons';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { InTemQrDialog } from '@/components/may-tinh/in-tem-qr-dialog';
import { MayTinhFormDialog } from '@/components/may-tinh/may-tinh-form-dialog';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { MacSelect } from '@/components/ui/mac-select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/empty-error-state';
import { Input } from '@/components/ui/input';
import { StatusBadge } from '@/components/ui/status-badge';
import { useNguoiDungHienTai } from '@/hooks/use-nguoi-dung-hien-tai';
import { goiApi, taiXuongFile } from '@/lib/api-client';
import { dinhDangNgayGio, dinhDangSo } from '@/lib/format';
import { cn } from '@/lib/utils';
import { useGiaoDienStore, type MatDoBang } from '@/stores/giao-dien.store';

function DanhSachMayTinhNoiDung() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const { coQuyen } = useNguoiDungHienTai();
  const { matDoBang, setMatDoBang, boLocDaLuu, napBoLocTuBoNho, luuBoLoc, xoaBoLoc } =
    useGiaoDienStore();

  const [cheDoXem, setCheDoXem] = useState<'bang' | 'luoi'>('bang');
  const [trang, setTrang] = useState(1);
  const [kichThuocTrang, setKichThuocTrang] = useState(25);
  const [sapXep, setSapXep] = useState('ngayCapNhat');
  const [huongSapXep, setHuongSapXep] = useState<'asc' | 'desc'>('desc');

  const [oTimKiem, setOTimKiem] = useState(searchParams.get('timKiem') ?? '');
  const [timKiemDebounce, setTimKiemDebounce] = useState(searchParams.get('timKiem') ?? '');
  const [khoaPhongId, setKhoaPhongId] = useState(searchParams.get('khoaPhongId') ?? '');
  const [trangThai, setTrangThai] = useState(searchParams.get('trangThai') ?? '');
  const [nhomCpu, setNhomCpu] = useState('');
  const [ramMinGb, setRamMinGb] = useState('');
  const [heDieuHanh, setHeDieuHanh] = useState('');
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

  const moTuUrl = searchParams.get('taoMoi') === '1';
  const [moFormThem, setMoFormThem] = useState(false);
  const [maySuaChiTiet, setMaySuaChiTiet] = useState<MayTinhChiTiet | null>(null);
  const [moInQr, setMoInQr] = useState(false);
  const [moLuuBoLoc, setMoLuuBoLoc] = useState(false);
  const [tenBoLocMoi, setTenBoLocMoi] = useState('');
  const [moCapNhatHangLoat, setMoCapNhatHangLoat] = useState(false);
  const [bulkTrangThai, setBulkTrangThai] = useState('');
  const [bulkKhoaPhongId, setBulkKhoaPhongId] = useState('');
  const [bulkLyDo, setBulkLyDo] = useState('');

  useEffect(() => {
    napBoLocTuBoNho();
  }, [napBoLocTuBoNho]);

  useEffect(() => {
    const t = setTimeout(() => {
      setTimKiemDebounce(oTimKiem);
      setTrang(1);
    }, 300);
    return () => clearTimeout(t);
  }, [oTimKiem]);

  const khoaPhongQuery = useQuery<KhoaPhongNode[]>({
    queryKey: ['khoa-phong', 'list'],
    queryFn: () => goiApi<KhoaPhongNode[]>('/khoa-phong'),
  });

  const queryString = useMemo(() => {
    const p = new URLSearchParams();
    p.set('trang', String(trang));
    p.set('kichThuocTrang', String(kichThuocTrang));
    p.set('sapXep', sapXep);
    p.set('huongSapXep', huongSapXep);
    if (timKiemDebounce.trim()) p.set('timKiem', timKiemDebounce.trim());
    if (khoaPhongId) p.set('khoaPhongId', khoaPhongId);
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
    khoaPhongId,
    trangThai,
    nhomCpu,
    ramMinGb,
    heDieuHanh,
    sapHetBaoHanh,
    canNangCap,
    chuaKiemKe,
  ]);

  const listQuery = useQuery<PaginatedResponse<MayTinhListItem>>({
    queryKey: ['may-tinh', 'list', queryString],
    queryFn: () => goiApi<PaginatedResponse<MayTinhListItem>>(`/may-tinh?${queryString}`),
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
      setMoCapNhatHangLoat(false);
      setRowSelection({});
      setBulkLyDo('');
      void queryClient.invalidateQueries({ queryKey: ['may-tinh'] });
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : 'Cập nhật hàng loạt thất bại'),
  });

  async function moSuaMayTinh(id: string) {
    try {
      const detail = await goiApi<MayTinhChiTiet>(`/may-tinh/${id}`);
      setMaySuaChiTiet(detail);
      setMoFormThem(true);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Không thể tải thông tin máy tính');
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

  const columns = useMemo<ColumnDef<MayTinhListItem>[]>(
    () => [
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
      },
      {
        accessorKey: 'maTaiSan',
        header: () => (
          <button
            type="button"
            onClick={() => doiSapXep('maTaiSan')}
            className="inline-flex items-center gap-1 font-semibold text-[var(--text-primary)] cursor-pointer"
          >
            Mã tài sản <ArrowDownUp className="h-3 w-3" />
          </button>
        ),
        size: 125,
        cell: ({ row }) => (
          <Link
            href={`/may-tinh/${row.original.id}`}
            className="font-mono text-xs font-semibold text-[var(--primary)] hover:underline"
          >
            {row.original.maTaiSan}
          </Link>
        ),
      },
      {
        accessorKey: 'tenMay',
        header: () => (
          <button
            type="button"
            onClick={() => doiSapXep('tenMay')}
            className="inline-flex items-center gap-1 font-semibold text-[var(--text-primary)] cursor-pointer"
          >
            Tên máy <ArrowDownUp className="h-3 w-3" />
          </button>
        ),
        size: 170,
        cell: ({ row }) => (
          <div>
            <Link
              href={`/may-tinh/${row.original.id}`}
              className="font-medium text-[var(--text-primary)] hover:underline"
            >
              {row.original.tenMay}
            </Link>
            <p className="font-mono text-[11px] text-[var(--text-muted)]">{row.original.hostname}</p>
          </div>
        ),
      },
      {
        accessorKey: 'cpu',
        header: 'CPU',
        size: 175,
        cell: ({ row }) => <span className="text-xs">{row.original.cpu ?? '—'}</span>,
      },
      {
        accessorKey: 'ramGb',
        header: () => (
          <button
            type="button"
            onClick={() => doiSapXep('ramGb')}
            className="inline-flex items-center gap-1 font-semibold text-[var(--text-primary)] cursor-pointer"
          >
            RAM <ArrowDownUp className="h-3 w-3" />
          </button>
        ),
        size: 86,
        cell: ({ row }) => (
          <span className="text-xs tabular-nums">
            {row.original.ramGb ? `${row.original.ramGb} GB` : '—'}
          </span>
        ),
      },
      {
        accessorKey: 'tomTatOCung',
        header: 'Ổ cứng',
        size: 150,
        cell: ({ row }) => (
          <span className="text-xs tabular-nums">{row.original.tomTatOCung ?? '—'}</span>
        ),
      },
      {
        accessorKey: 'heDieuHanh',
        header: 'Hệ điều hành',
        size: 145,
        cell: ({ row }) => (
          <span className="text-xs text-[var(--text-secondary)]">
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
            <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--text-primary)]">
              {row.original.ipChinh}
              <span className="rounded-full bg-[var(--primary-soft)] px-1.5 py-0.5 font-sans text-[10px] font-medium text-[var(--primary)]">
                Cố định
              </span>
            </span>
          ) : (
            <span className="text-xs text-[var(--text-muted)]">Tự động</span>
          ),
      },
      {
        accessorKey: 'tenKhoaPhong',
        header: () => (
          <button
            type="button"
            onClick={() => doiSapXep('khoaPhong')}
            className="inline-flex items-center gap-1 font-semibold text-[var(--text-primary)] cursor-pointer"
          >
            Khoa phòng <ArrowDownUp className="h-3 w-3" />
          </button>
        ),
        size: 170,
        cell: ({ row }) => <span className="text-xs">{row.original.tenKhoaPhong}</span>,
      },
      {
        accessorKey: 'nguoiSuDung',
        header: 'Người sử dụng',
        size: 150,
        cell: ({ row }) => (
          <span className="text-xs text-[var(--text-secondary)]">
            {row.original.nguoiSuDung ?? '—'}
          </span>
        ),
      },
      {
        accessorKey: 'trangThai',
        header: () => (
          <button
            type="button"
            onClick={() => doiSapXep('trangThai')}
            className="inline-flex items-center gap-1 font-semibold text-[var(--text-primary)] cursor-pointer"
          >
            Tình trạng <ArrowDownUp className="h-3 w-3" />
          </button>
        ),
        size: 140,
        cell: ({ row }) => <StatusBadge trangThai={row.original.trangThai} />,
      },
      {
        accessorKey: 'ngayCapNhat',
        header: () => (
          <button
            type="button"
            onClick={() => doiSapXep('ngayCapNhat')}
            className="inline-flex items-center gap-1 font-semibold text-[var(--text-primary)] cursor-pointer"
          >
            Cập nhật gần nhất <ArrowDownUp className="h-3 w-3" />
          </button>
        ),
        size: 145,
        cell: ({ row }) => (
          <span className="text-xs text-[var(--text-muted)]">
            {dinhDangNgayGio(row.original.ngayCapNhat)}
          </span>
        ),
      },
      {
        id: 'thaoTac',
        header: 'Thao tác',
        size: 135,
        enableResizing: false,
        cell: ({ row }) => (
          <div className="flex items-center gap-1.5">
            <Link
              href={`/may-tinh/${row.original.id}`}
              className="rounded-[var(--radius-4)] px-2 py-1 text-xs font-medium text-[var(--primary)] hover:bg-[var(--primary-soft)]"
            >
              Hồ sơ
            </Link>
            {coQuyen(MA_QUYEN.MAY_TINH_CAP_NHAT) ? (
              <button
                type="button"
                onClick={() => void moSuaMayTinh(row.original.id)}
                className="rounded-[var(--radius-4)] px-2 py-1 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
              >
                Sửa
              </button>
            ) : null}
          </div>
        ),
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [sapXep, huongSapXep],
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
  const soBoLocNangCao = [
    nhomCpu.trim(),
    ramMinGb,
    heDieuHanh.trim(),
    sapHetBaoHanh,
    canNangCap,
    chuaKiemKe,
  ].filter(Boolean).length;

  function datLaiBoLocNangCao() {
    setNhomCpu('');
    setRamMinGb('');
    setHeDieuHanh('');
    setSapHetBaoHanh(false);
    setCanNangCap(false);
    setChuaKiemKe(false);
    setTrang(1);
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

  return (
    <div className="space-y-4">
      {/* Header tieu de & hanh dong nghiep vu */}
      <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center khong-in">
        <div className="flex items-center gap-2.5">
          <h1 className="text-xl font-semibold text-[var(--text-primary)]">Máy tính</h1>
          <span className="rounded-full bg-[var(--bg-surface)] px-2.5 py-0.5 font-mono text-xs font-medium text-[var(--text-secondary)] shadow-[var(--shadow-subtle)] tabular-nums">
            {dinhDangSo(listQuery.data?.tongSo ?? 0)}
          </span>
        </div>

        {/* Mobile: gom gọn thành 1 hàng cân đối (Thao tác + Thêm máy) */}
        <div
          className={cn(
            'grid gap-2 sm:hidden',
            coQuyen(MA_QUYEN.TAI_SAN_THEM) ? 'grid-cols-2' : 'grid-cols-1',
          )}
        >
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button type="button" variant="outline" size="sm" className="w-full">
                <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" /> Thao tác
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              {coQuyen(MA_QUYEN.TAI_SAN_NHAP_DU_LIEU) ? (
                <DropdownMenuItem onSelect={() => router.push('/may-tinh/nhap-excel')}>
                  <Upload className="h-3.5 w-3.5" /> Nhập Excel
                </DropdownMenuItem>
              ) : null}
              {coQuyen(MA_QUYEN.TAI_SAN_XUAT_DU_LIEU) ? (
                <>
                  <DropdownMenuItem
                    onSelect={() =>
                      void taiXuongFile(
                        `/may-tinh/xuat?dinhDang=xlsx&khoaPhongId=${khoaPhongId}&trangThai=${trangThai}`,
                        'danh-sach-may-tinh-qltsbv.xlsx',
                      )
                    }
                  >
                    <FileSpreadsheet className="h-3.5 w-3.5" /> Xuất Excel (.xlsx)
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onSelect={() =>
                      void taiXuongFile(
                        `/may-tinh/xuat?dinhDang=csv&khoaPhongId=${khoaPhongId}&trangThai=${trangThai}`,
                        'danh-sach-may-tinh-qltsbv.csv',
                      )
                    }
                  >
                    <Download className="h-3.5 w-3.5" /> Xuất CSV (UTF-8)
                  </DropdownMenuItem>
                </>
              ) : null}
              <DropdownMenuItem onSelect={() => window.print()}>
                <Printer className="h-3.5 w-3.5" /> In danh sách
              </DropdownMenuItem>
              <DropdownMenuItem
                disabled={danhSach.length === 0}
                onSelect={() => setMoInQr(true)}
              >
                <QrCode className="h-3.5 w-3.5" /> In tem QR
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {coQuyen(MA_QUYEN.TAI_SAN_THEM) ? (
            <Button
              type="button"
              size="sm"
              className="w-full"
              onClick={() => {
                setMaySuaChiTiet(null);
                setMoFormThem(true);
              }}
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" /> Thêm máy
            </Button>
          ) : null}
        </div>

        {/* Tablet & Desktop: giữ đầy đủ các nút thao tác trực tiếp */}
        <div className="hidden sm:flex sm:flex-wrap sm:items-center sm:gap-2">
          {coQuyen(MA_QUYEN.TAI_SAN_NHAP_DU_LIEU) ? (
            <Button asChild variant="secondary" size="sm">
              <Link href="/may-tinh/nhap-excel">
                <Upload className="h-3.5 w-3.5" /> Nhập Excel
              </Link>
            </Button>
          ) : null}

          {coQuyen(MA_QUYEN.TAI_SAN_XUAT_DU_LIEU) ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button type="button" variant="outline" size="sm">
                  <Download className="h-3.5 w-3.5" /> Xuất
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem
                  onSelect={() =>
                    void taiXuongFile(
                      `/may-tinh/xuat?dinhDang=xlsx&khoaPhongId=${khoaPhongId}&trangThai=${trangThai}`,
                      'danh-sach-may-tinh-qltsbv.xlsx',
                    )
                  }
                >
                  <FileSpreadsheet className="h-3.5 w-3.5" /> Excel (.xlsx)
                </DropdownMenuItem>
                <DropdownMenuItem
                  onSelect={() =>
                    void taiXuongFile(
                      `/may-tinh/xuat?dinhDang=csv&khoaPhongId=${khoaPhongId}&trangThai=${trangThai}`,
                      'danh-sach-may-tinh-qltsbv.csv',
                    )
                  }
                >
                  <Download className="h-3.5 w-3.5" /> CSV (UTF-8)
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : null}

          <Button type="button" variant="outline" size="sm" onClick={() => window.print()}>
            <Printer className="h-3.5 w-3.5" /> In
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={danhSach.length === 0}
            onClick={() => setMoInQr(true)}
          >
            <QrCode className="h-3.5 w-3.5" /> Tem QR
          </Button>

          {coQuyen(MA_QUYEN.TAI_SAN_THEM) ? (
            <Button
              type="button"
              size="sm"
              onClick={() => {
                setMaySuaChiTiet(null);
                setMoFormThem(true);
              }}
            >
              <Plus className="h-3.5 w-3.5" /> Thêm máy
            </Button>
          ) : null}
        </div>
      </div>

      {/* Thanh cong cu tim kiem, loc va tuy chinh bang */}
      <div className="mac-card min-w-0 space-y-3 p-3 khong-in">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative w-full min-w-0 sm:min-w-[220px] sm:flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
            <Input
              aria-label="Tìm kiếm nhanh máy tính"
              className="pl-9"
              placeholder="Mã, tên máy, IP, MAC, Serial..."
              value={oTimKiem}
              onChange={(e) => setOTimKiem(e.target.value)}
            />
          </div>

          <div className="grid w-full min-w-0 grid-cols-2 gap-2 sm:contents">
            <MacSelect
              size="sm"
              ariaLabel="Lọc khoa phòng"
              value={khoaPhongId}
              onChange={(val) => {
                setKhoaPhongId(val);
                setTrang(1);
              }}
              searchPlaceholder="Tìm đơn vị..."
              className="w-full sm:w-auto sm:max-w-[230px]"
              options={[
                { value: '', label: 'Tất cả đơn vị' },
                ...(khoaPhongQuery.data ?? []).map((k) => ({
                  value: k.id,
                  label: k.tenKhoaPhong,
                })),
              ]}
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
                  <span className="inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[var(--primary)] px-1 font-mono text-[10px] font-semibold text-[var(--text-on-primary)] tabular-nums">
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
                className="mac-glass-popup mac-select-popover z-[75] w-[min(420px,calc(100vw-24px))] p-4 text-[var(--text-primary)] outline-none"
              >
                <div className="mb-3 flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[var(--text-primary)]">
                    Bộ lọc nâng cao
                  </span>
                  {soBoLocNangCao > 0 ? (
                    <button
                      type="button"
                      onClick={datLaiBoLocNangCao}
                      className="text-xs font-medium text-[var(--primary)] transition-opacity hover:opacity-80 cursor-pointer"
                    >
                      Đặt lại
                    </button>
                  ) : null}
                </div>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <Input
                    placeholder="CPU (i3, i5, i7, Ryzen)"
                    value={nhomCpu}
                    onChange={(e) => {
                      setNhomCpu(e.target.value);
                      setTrang(1);
                    }}
                  />
                  <Input
                    type="number"
                    min={1}
                    placeholder="RAM tối thiểu (GB)"
                    value={ramMinGb}
                    onChange={(e) => {
                      setRamMinGb(e.target.value);
                      setTrang(1);
                    }}
                  />
                  <div className="sm:col-span-2">
                    <MacSelect
                      size="sm"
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
                  <label className="flex items-center gap-2 rounded-[var(--radius-4)] bg-[var(--bg-subtle)] px-3 py-2 text-xs transition-colors hover:bg-[var(--bg-subtle-hover)] cursor-pointer">
                    <Checkbox
                      checked={sapHetBaoHanh}
                      onCheckedChange={(v) => {
                        setSapHetBaoHanh(Boolean(v));
                        setTrang(1);
                      }}
                    />
                    <span>Hết BH ≤ 60 ngày</span>
                  </label>
                  <label className="flex items-center gap-2 rounded-[var(--radius-4)] bg-[var(--bg-subtle)] px-3 py-2 text-xs transition-colors hover:bg-[var(--bg-subtle-hover)] cursor-pointer">
                    <Checkbox
                      checked={canNangCap}
                      onCheckedChange={(v) => {
                        setCanNangCap(Boolean(v));
                        setTrang(1);
                      }}
                    />
                    <span>Cần nâng cấp</span>
                  </label>
                  <label className="flex items-center gap-2 rounded-[var(--radius-4)] bg-[var(--bg-subtle)] px-3 py-2 text-xs transition-colors hover:bg-[var(--bg-subtle-hover)] sm:col-span-2 cursor-pointer">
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

          {/* Bo loc da luu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button type="button" variant="outline" size="sm">
                <Bookmark className="h-3.5 w-3.5" /> Đã lưu
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {boLocDaLuu.map((b) => (
                <DropdownMenuItem key={b.id} onSelect={() => apDungPreset(b.id)}>
                  <span className="flex-1">{b.ten}</span>
                  {b.id.startsWith('custom-') ? (
                    <button
                      type="button"
                      className="ml-2 text-[var(--error)]"
                      onClick={(e) => {
                        e.stopPropagation();
                        xoaBoLoc(b.id);
                      }}
                    >
                      ×
                    </button>
                  ) : null}
                </DropdownMenuItem>
              ))}
              <DropdownMenuItem onSelect={moHopThoaiLuuBoLoc}>+ Lưu bộ lọc hiện tại</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Hien thi cot */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button type="button" variant="outline" size="sm">
                <Columns3 className="h-3.5 w-3.5" /> Cột
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="max-h-72 overflow-y-auto">
              {table
                .getAllLeafColumns()
                .filter((col) => col.id !== 'select' && col.id !== 'thaoTac')
                .map((col) => (
                  <DropdownMenuItem
                    key={col.id}
                    onSelect={(e) => {
                      e.preventDefault();
                      col.toggleVisibility();
                    }}
                  >
                    <Checkbox checked={col.getIsVisible()} className="pointer-events-none" />
                    <span>{typeof col.columnDef.header === 'string' ? col.columnDef.header : col.id}</span>
                  </DropdownMenuItem>
                ))}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Mat do bang */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button type="button" variant="outline" size="sm">
                <SlidersHorizontal className="h-3.5 w-3.5" /> Mật độ
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {(['chat', 'vua', 'thoang'] as const).map((m) => (
                <DropdownMenuItem key={m} onSelect={() => setMatDoBang(m)}>
                  {m === 'chat' ? 'Chặt' : m === 'vua' ? 'Vừa' : 'Thoáng'}
                  {matDoBang === m ? ' ✓' : ''}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Chuyen Table / Grid View */}
          <div className="inline-flex rounded-full bg-[var(--bg-subtle)] p-0.5">
            <button
              type="button"
              aria-label="Hiển thị dạng bảng"
              onClick={() => setCheDoXem('bang')}
              className={cn(
                'rounded-full p-1.5 transition-[background-color,box-shadow,transform] duration-200 ease-[var(--ease-apple)] active:scale-95 cursor-pointer',
                cheDoXem === 'bang'
                  ? 'bg-[var(--bg-surface)] text-[var(--primary)] shadow-[var(--shadow-subtle)]'
                  : 'text-[var(--text-muted)]',
              )}
            >
              <Table2 className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="Hiển thị dạng lưới"
              onClick={() => setCheDoXem('luoi')}
              className={cn(
                'rounded-full p-1.5 transition-[background-color,box-shadow,transform] duration-200 ease-[var(--ease-apple)] active:scale-95 cursor-pointer',
                cheDoXem === 'luoi'
                  ? 'bg-[var(--bg-surface)] text-[var(--primary)] shadow-[var(--shadow-subtle)]'
                  : 'text-[var(--text-muted)]',
              )}
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Thanh thao tac hang loat */}
      {selectedItems.length > 0 ? (
        <div className="mac-stage-enter flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-8)] bg-[var(--primary-soft)] px-4 py-2.5 khong-in">
          <p className="text-xs font-semibold text-[var(--primary)]">
            Đã chọn {selectedItems.length} máy tính
          </p>
          <div className="flex flex-wrap items-center gap-2">
            {coQuyen(MA_QUYEN.MAY_TINH_CAP_NHAT) ? (
              <Button type="button" size="sm" onClick={() => setMoCapNhatHangLoat(true)}>
                Cập nhật hàng loạt
              </Button>
            ) : null}
            <Button type="button" size="sm" variant="outline" onClick={() => setMoInQr(true)}>
              In tem QR
            </Button>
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
            listQuery.error instanceof Error
              ? listQuery.error.message
              : 'Không thể tải danh sách máy tính.'
          }
          onThuLai={() => void listQuery.refetch()}
        />
      ) : danhSach.length === 0 ? (
        <EmptyState
          tieuDe="Không có máy tính nào khớp bộ lọc"
          moTa="Hãy điều chỉnh điều kiện tìm kiếm hoặc nhập danh sách máy tính từ Excel."
        />
      ) : cheDoXem === 'bang' ? (
        <div key="view-bang" className="mac-card mac-stage-enter overflow-hidden">
          <div className="max-h-[calc(100dvh-315px)] min-h-[260px] overflow-auto [scrollbar-gutter:stable]">
            <table className="w-full border-collapse text-left text-sm">
              <thead className="sticky top-0 z-10 border-b border-[var(--border)] bg-[var(--bg-surface-elevated)] text-xs font-semibold text-[var(--text-secondary)]">
                {table.getHeaderGroups().map((hg) => (
                  <tr key={hg.id}>
                    {hg.headers.map((header) => (
                      <th
                        key={header.id}
                        style={{ width: header.getSize() }}
                        className="relative select-none whitespace-nowrap px-3 py-2.5 border-r border-[var(--border)] last:border-r-0"
                      >
                        {header.isPlaceholder
                          ? null
                          : flexRender(header.column.columnDef.header, header.getContext())}
                        {header.column.getCanResize() ? (
                          <div
                            onMouseDown={header.getResizeHandler()}
                            onTouchStart={header.getResizeHandler()}
                            className="absolute right-0 top-0 h-full w-1.5 cursor-col-resize hover:bg-[var(--primary)]"
                          />
                        ) : null}
                      </th>
                    ))}
                  </tr>
                ))}
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {table.getRowModel().rows.map((row) => (
                  <tr
                    key={row.id}
                    className={cn(
                      'transition-colors duration-150 hover:bg-[var(--bg-subtle)]',
                      row.getIsSelected() && 'bg-[var(--primary-soft)]/50',
                    )}
                  >
                    {row.getVisibleCells().map((cell) => (
                      <td
                        key={cell.id}
                        className={cn(
                          'whitespace-nowrap text-xs',
                          densityPadding[matDoBang],
                        )}
                      >
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Phan trang server-side */}
          <div className="flex flex-col gap-2.5 border-t border-[var(--border)] px-3.5 py-3 text-xs sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-3 sm:px-4 khong-in">
            <div className="flex items-center justify-between gap-2 text-[var(--text-secondary)] sm:justify-start">
              <span className="tabular-nums">
                Trang <strong>{listQuery.data?.trang}</strong>/
                <strong>{listQuery.data?.tongTrang}</strong>
                <span className="hidden sm:inline"> · Tổng</span>
                <span className="sm:hidden"> ·</span>{' '}
                <strong className="font-mono">{dinhDangSo(listQuery.data?.tongSo)}</strong>{' '}
                <span className="hidden sm:inline">máy tính</span>
                <span className="sm:hidden">máy</span>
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
            <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="w-full sm:w-auto"
                disabled={trang <= 1}
                onClick={() => setTrang((p) => Math.max(1, p - 1))}
              >
                Trang trước
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="w-full sm:w-auto"
                disabled={trang >= (listQuery.data?.tongTrang ?? 1)}
                onClick={() => setTrang((p) => p + 1)}
              >
                Trang sau
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <div
          key="view-luoi"
          className="mac-stage-enter grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
        >
          {danhSach.map((item) => (
            <Link
              key={item.id}
              href={`/may-tinh/${item.id}`}
              className="apple-store-card group flex flex-col justify-between p-5"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-[var(--primary)]">
                    {item.maTaiSan}
                  </span>
                  <StatusBadge trangThai={item.trangThai} />
                </div>
                <p className="mt-2.5 flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
                  <Monitor className="apple-icon-float h-4 w-4 shrink-0 text-[var(--text-secondary)]" />
                  <span className="truncate">{item.tenMay}</span>
                </p>
                <p className="mt-1 truncate text-xs text-[var(--text-secondary)]">
                  {item.tenKhoaPhong}
                </p>
              </div>
              <div className="mt-3.5 space-y-0.5 border-t border-[var(--border)] pt-2.5 pr-8 text-xs tabular-nums text-[var(--text-muted)]">
                <p className="truncate">CPU: {item.cpu ?? '—'}</p>
                <p className="truncate">
                  RAM: {item.ramGb ? `${item.ramGb} GB` : '—'} · IP:{' '}
                  {item.ipChinh ? (
                    <>
                      <span className="font-mono">{item.ipChinh}</span> (Cố định)
                    </>
                  ) : (
                    'Tự động'
                  )}
                </p>
              </div>
              <span
                aria-hidden="true"
                className="apple-card-chevron pointer-events-none absolute bottom-4 right-4 inline-flex h-7 w-7 items-center justify-center rounded-full bg-black/[0.05] text-[var(--text-primary)] dark:bg-white/[0.1]"
              >
                <ChevronRight className="h-3.5 w-3.5" strokeWidth={2.2} />
              </span>
            </Link>
          ))}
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
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Lưu bộ lọc hiện tại</DialogTitle>
            <DialogDescription>
              Bộ lọc được lưu trên trình duyệt này để mở lại nhanh các lần sau.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={xacNhanLuuBoLoc} className="space-y-3">
            <Input
              autoFocus
              required
              placeholder="Ví dụ: Máy Linux Tầng 2"
              value={tenBoLocMoi}
              onChange={(e) => setTenBoLocMoi(e.target.value)}
            />
            <div className="flex justify-end gap-2 pt-1">
              <Button type="button" variant="outline" onClick={() => setMoLuuBoLoc(false)}>
                Hủy
              </Button>
              <Button type="submit" disabled={!tenBoLocMoi.trim()}>
                Lưu bộ lọc
              </Button>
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
      <Dialog open={moCapNhatHangLoat} onOpenChange={setMoCapNhatHangLoat}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Cập nhật hàng loạt ({selectedItems.length} máy tính)</DialogTitle>
            <DialogDescription>
              Thay đổi được ghi nhận vào nhật ký trạng thái và nhật ký kiểm toán.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <label className="mb-1 block text-xs font-medium">Trạng thái mới (tùy chọn)</label>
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
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Chuyển khoa phòng (tùy chọn)</label>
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
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Lý do cập nhật *</label>
              <Input
                value={bulkLyDo}
                onChange={(e) => setBulkLyDo(e.target.value)}
                placeholder="Nhập lý do cập nhật hàng loạt"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setMoCapNhatHangLoat(false)}>
                Hủy
              </Button>
              <Button
                type="button"
                disabled={bulkLyDo.trim().length < 2 || (!bulkTrangThai && !bulkKhoaPhongId)}
                dangTai={bulkMutation.isPending}
                onClick={() => bulkMutation.mutate()}
              >
                Xác nhận cập nhật
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default function DanhSachMayTinhPage() {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full" />}>
      <DanhSachMayTinhNoiDung />
    </Suspense>
  );
}

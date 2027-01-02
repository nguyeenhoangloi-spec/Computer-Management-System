'use client';

import {
  MUC_THOI_GIAN_MUON,
  TINH_TRANG_TRA_THIET_BI,
  TRANG_THAI_MUON_THIET_BI_CNTT,
  type DanhSachPhieuMuonThietBiCnttResponse,
  type PhieuMuonThietBiCnttItem,
} from '@qltsbv/types';
import {
  getCoreRowModel,
  useReactTable,
  type ColumnDef,
} from '@tanstack/react-table';
import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Edit,
  Eye,
  Filter,
  Plus,
  Search,
  Trash2,
} from '@/components/icons/qltsbv-icons';
import {
  MobileRowChevronSvg,
  ThietBiCnttRowIcon,
} from '@/components/icons/mobile-row-icons';
import {
  MobileTopPillActions,
  MobileTopPillButton,
  useMobileHeaderSearch,
} from '@/components/layout/mobile-header-slot';
import { PhieuMuonThietBiListSkeleton } from '@/app/(protected)/thiet-bi-cntt/thiet-bi-cntt-skeleton';
import { Button } from '@/components/ui/button';
import { DataTablePagination } from '@/components/ui/data-table';
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/empty-error-state';
import { MacFluidDisclosure } from '@/components/ui/mac-fluid-disclosure';
import { MacSearchInput } from '@/components/ui/mac-search-input';
import { MacSelect } from '@/components/ui/mac-select';
import { MyDncAppIcon } from '@/components/ui/mydnc-icon';
import {
  createNocoIndexColumn,
  NOCO_INDEX_COLUMN_ID,
  NocoDataGrid,
  useNocoGridLayout,
  type NocoColumnMeta,
} from '@/components/ui/noco-data-grid';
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
import { ApiClientError } from '@/lib/api-client';
import { dinhDangNgayIso } from '@/lib/dich-vu-cntt/types';
import { dinhDangSo } from '@/lib/format';
import { cn } from '@/lib/utils';

export type LoaiHanLoc = '' | 'khong_gioi_han' | 'co_han' | 'sap_den_han' | 'qua_han' | 'can_chu_y';
export type TrangThaiLoc = '' | 'DANG_MUON' | 'DA_TRA';

const TRANG_THAI_OPTIONS = [
  { value: '', label: 'Tất cả', triggerLabel: 'Trạng thái' },
  { value: TRANG_THAI_MUON_THIET_BI_CNTT.DANG_MUON, label: 'Đang lưu hành' },
  { value: TRANG_THAI_MUON_THIET_BI_CNTT.DA_TRA, label: 'Đã thu hồi' },
];

const LOAI_HAN_OPTIONS = [
  { value: '', label: 'Tất cả', triggerLabel: 'Kỳ hạn' },
  { value: 'khong_gioi_han', label: 'Hỗ trợ không kỳ hạn' },
  { value: 'co_han', label: 'Có hạn thu hồi' },
  { value: 'can_chu_y', label: 'Cần nhắc thu hồi' },
  { value: 'sap_den_han', label: 'Sắp đến hạn (≤ 3 ngày)' },
  { value: 'qua_han', label: 'Quá hạn thu hồi' },
];

export function moTaTrangThaiMuon(item: PhieuMuonThietBiCnttItem): {
  nhan: string;
  phu: string | null;
  pillClass: string;
  dotClass: string;
  laPill: boolean;
} {
  if (item.mucThoiGian === MUC_THOI_GIAN_MUON.QUA_HAN) {
    const soNgayQua = Math.abs(item.soNgayConLai ?? 0);
    return {
      nhan: `Quá hạn ${dinhDangSo(soNgayQua)} ngày`,
      phu:
        item.soNgayDaMuon > 0
          ? `Đã dùng ${dinhDangSo(item.soNgayDaMuon)} ngày`
          : null,
      pillClass: 'bg-[var(--error-soft)] text-[var(--error)]',
      dotClass: 'bg-[var(--error)]',
      laPill: true,
    };
  }

  if (item.mucThoiGian === MUC_THOI_GIAN_MUON.SAP_DEN_HAN) {
    const con = item.soNgayConLai ?? 0;
    return {
      nhan: con === 0 ? 'Đến hạn hôm nay' : `Còn ${dinhDangSo(con)} ngày`,
      phu:
        item.soNgayDaMuon === 0
          ? 'Bàn giao hôm nay'
          : `Đã dùng ${dinhDangSo(item.soNgayDaMuon)} ngày`,
      pillClass: 'bg-[var(--warning-soft)] text-[var(--warning)]',
      dotClass: 'bg-[var(--warning)]',
      laPill: true,
    };
  }

  if (item.mucThoiGian === MUC_THOI_GIAN_MUON.TRONG_HAN) {
    const con = item.soNgayConLai ?? 0;
    return {
      nhan: 'Đang lưu hành',
      phu: `Còn ${dinhDangSo(con)} ngày`,
      pillClass: 'bg-[var(--info-soft)] text-[var(--info)]',
      dotClass: 'bg-[var(--info)]',
      laPill: false,
    };
  }

  if (item.mucThoiGian === MUC_THOI_GIAN_MUON.KHONG_GIOI_HAN) {
    return {
      nhan: 'Đang lưu hành',
      phu:
        item.soNgayDaMuon === 0
          ? 'Hôm nay'
          : `Đã dùng ${dinhDangSo(item.soNgayDaMuon)} ngày`,
      pillClass: 'bg-[var(--primary-soft)] text-[var(--primary)]',
      dotClass: 'bg-[var(--primary-solid)]',
      laPill: false,
    };
  }

  return {
    nhan: 'Đã thu hồi',
    phu:
      item.soNgayDaMuon === 0
        ? 'Trong ngày'
        : `Tổng ${dinhDangSo(item.soNgayDaMuon)} ngày`,
    pillClass: 'bg-[var(--success-soft)] text-[var(--success)]',
    dotClass: 'bg-[var(--success)]',
    laPill: true,
  };
}

export function ThietBiCnttMuonPanel({
  isActive,
  data,
  isLoading,
  isPlaceholderData,
  isError,
  error,
  onRefetch,
  coQuyenQuanLy,
  timKiemInput,
  onTimKiemInputChange,
  trangThai,
  onTrangThaiChange,
  loaiHan,
  onLoaiHanChange,
  thietBiLocId,
  tenThietBiLoc,
  onXoaLocThietBi,
  onDatLaiBoLoc,
  onMoChoMuon,
  onMoChiTiet,
  onMoChinhSua,
  onMoXacNhanTra,
  onChonXoa,
}: {
  isActive: boolean;
  data?: DanhSachPhieuMuonThietBiCnttResponse;
  isLoading: boolean;
  isPlaceholderData: boolean;
  isError: boolean;
  error: unknown;
  onRefetch: () => void;
  coQuyenQuanLy: boolean;
  timKiemInput: string;
  onTimKiemInputChange: (val: string) => void;
  trangThai: TrangThaiLoc;
  onTrangThaiChange: (val: TrangThaiLoc) => void;
  loaiHan: LoaiHanLoc;
  onLoaiHanChange: (val: LoaiHanLoc) => void;
  thietBiLocId: string;
  tenThietBiLoc: string | null;
  onXoaLocThietBi: () => void;
  onDatLaiBoLoc: () => void;
  onMoChoMuon: () => void;
  onMoChiTiet: (item: PhieuMuonThietBiCnttItem) => void;
  onMoChinhSua: (item: PhieuMuonThietBiCnttItem) => void;
  onMoXacNhanTra: (item: PhieuMuonThietBiCnttItem) => void;
  onChonXoa: (item: PhieuMuonThietBiCnttItem) => void;
}) {
  const isMobile = useIsMobile();
  const canRevealSauTaiLanh = useHienSauTaiLanh(isLoading);
  const [moLocMobile, setMoLocMobile] = useState(false);
  const [trang, setTrang] = useState(1);
  const [kichThuocTrang, setKichThuocTrang] = useState(25);

  const { openSearch: moTimKiemHeader } = useMobileHeaderSearch(
    isActive
      ? {
          value: timKiemInput,
          placeholder: 'Tìm thiết bị, khoa phòng, người tiếp nhận...',
          ariaLabel: 'Tìm kiếm phiếu cho mượn thiết bị CNTT',
          onValueChange: onTimKiemInputChange,
          onClear: () => onTimKiemInputChange(''),
        }
      : null,
  );

  useEffect(() => {
    setTrang(1);
  }, [timKiemInput, trangThai, loaiHan, thietBiLocId]);

  const danhSach = useMemo(() => data?.danhSach ?? [], [data?.danhSach]);
  const thongKe = data?.thongKe;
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

  const soBoLocDangBat =
    (trangThai ? 1 : 0) + (loaiHan ? 1 : 0) + (thietBiLocId ? 1 : 0);
  const dangCoBoLoc = Boolean(timKiemInput.trim() || soBoLocDangBat > 0);
  const soCanChuY = (thongKe?.soPhieuQuaHan ?? 0) + (thongKe?.soPhieuSapDenHan ?? 0);

  const chipBoLoc: TableFilterChip[] = [];
  if (thietBiLocId && tenThietBiLoc) {
    chipBoLoc.push({
      id: 'thiet-bi',
      nhan: 'Thiết bị',
      giaTri: tenThietBiLoc,
      onRemove: onXoaLocThietBi,
    });
  }
  if (trangThai) {
    const label = TRANG_THAI_OPTIONS.find((o) => o.value === trangThai)?.label ?? trangThai;
    chipBoLoc.push({
      id: 'trang-thai',
      nhan: 'Trạng thái',
      giaTri: label,
      mobileOnly: true,
      onRemove: () => onTrangThaiChange(''),
    });
  }
  if (loaiHan) {
    const label = LOAI_HAN_OPTIONS.find((o) => o.value === loaiHan)?.label ?? loaiHan;
    chipBoLoc.push({
      id: 'loai-han',
      nhan: 'Kỳ hạn',
      giaTri: label,
      mobileOnly: true,
      onRemove: () => onLoaiHanChange(''),
    });
  }

  const gridLayout = useNocoGridLayout({
    storageKey: 'thiet-bi-cntt-cho-muon',
    defaultPinning: {
      left: [NOCO_INDEX_COLUMN_ID, 'tenThietBi'],
      right: ['thaoTac'],
    },
  });

  const columns = useMemo<ColumnDef<PhieuMuonThietBiCnttItem>[]>(
    () => [
      createNocoIndexColumn<PhieuMuonThietBiCnttItem>({
        selectable: false,
        getRowIndex: (_, rowIdx) => (trangHienTai - 1) * kichThuocTrang + rowIdx + 1,
        getRowLabel: (item) => item.tenThietBi.split('\n')[0] ?? item.tenThietBi,
        onExpandRow: (item) => onMoChiTiet(item),
        expandTooltip: 'Xem hồ sơ phiếu cho mượn',
      }),
      {
        accessorKey: 'tenThietBi',
        header: 'Thiết bị bàn giao',
        size: 210,
        minSize: 168,
        meta: {
          headerLabel: 'Thiết bị bàn giao',
          fieldType: 'equipment',
        } satisfies NocoColumnMeta,
        cell: ({ row }) => {
          const item = row.original;
          const tenNgan = item.tenThietBi.split('\n')[0] ?? item.tenThietBi;
          const phu = [item.model, item.serialNumber].filter(Boolean).join(' · ');
          return (
            <button
              type="button"
              onClick={() => onMoChiTiet(item)}
              className="group/cell w-full min-w-0 cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] rounded-[var(--radius-4)]"
            >
              <p
                title={item.tenThietBi}
                className="line-clamp-2 font-medium leading-snug text-[var(--text-primary)] transition-colors duration-[var(--duration-fast)] [@media(hover:hover)]:group-hover/cell:text-[var(--primary)] [overflow-wrap:anywhere]"
              >
                {tenNgan}
              </p>
              {phu ? (
                <p
                  title={phu}
                  className="mt-0.5 truncate text-[length:var(--text-caption-sm)] text-[var(--text-primary)] opacity-60 tabular-nums"
                >
                  {phu}
                </p>
              ) : null}
            </button>
          );
        },
      },
      {
        accessorKey: 'soLuong',
        header: 'Số lượng',
        size: 128,
        minSize: 120,
        meta: {
          align: 'center',
          headerLabel: 'Số lượng',
          fieldType: 'number',
        } satisfies NocoColumnMeta,
        cell: ({ row }) => (
          <span className="font-semibold text-[var(--text-primary)] tabular-nums whitespace-nowrap">
            {dinhDangSo(row.original.soLuong)}
          </span>
        ),
      },
      {
        accessorKey: 'donViMuon',
        header: 'Đơn vị tiếp nhận',
        size: 200,
        minSize: 168,
        meta: {
          headerLabel: 'Đơn vị tiếp nhận',
          fieldType: 'department',
        } satisfies NocoColumnMeta,
        cell: ({ row }) => {
          const item = row.original;
          const nguoiVaSdt = [item.nguoiMuon, item.soDienThoai].filter(Boolean).join(' · ');
          return (
            <div className="w-full min-w-0">
              <p
                title={item.donViMuon}
                className="truncate font-medium leading-snug text-[var(--text-primary)]"
              >
                {item.donViMuon}
              </p>
              <p
                title={nguoiVaSdt}
                className="mt-0.5 truncate text-[length:var(--text-caption-sm)] text-[var(--text-primary)] opacity-65 tabular-nums"
              >
                {nguoiVaSdt}
              </p>
            </div>
          );
        },
      },
      {
        id: 'thoiGian',
        header: 'Thời gian lưu hành',
        size: 194,
        minSize: 168,
        meta: {
          headerLabel: 'Thời gian lưu hành',
          fieldType: 'date',
        } satisfies NocoColumnMeta,
        cell: ({ row }) => {
          const item = row.original;
          const tuStr = dinhDangNgayIso(item.tuNgay);
          const daTra = item.trangThai === TRANG_THAI_MUON_THIET_BI_CNTT.DA_TRA;

          if (daTra) {
            return (
              <div className="w-full min-w-0 tabular-nums">
                <p className="truncate text-[length:var(--text-caption)] font-medium text-[var(--text-primary)]">
                  {tuStr} → {item.ngayTraThucTe ? dinhDangNgayIso(item.ngayTraThucTe) : '—'}
                </p>
                <p className="mt-0.5 truncate text-[length:var(--text-caption-sm)] text-[var(--text-primary)] opacity-60">
                  {item.denNgay
                    ? `Hẹn thu hồi: ${dinhDangNgayIso(item.denNgay)}`
                    : 'Hỗ trợ không kỳ hạn'}
                </p>
              </div>
            );
          }

          return (
            <div className="w-full min-w-0 tabular-nums">
              <p className="truncate text-[length:var(--text-caption)] font-medium text-[var(--text-primary)]">
                {item.denNgay ? `${tuStr} → ${dinhDangNgayIso(item.denNgay)}` : `Từ ${tuStr}`}
              </p>
              <p className="mt-0.5 truncate text-[length:var(--text-caption-sm)] text-[var(--text-primary)] opacity-60">
                {item.denNgay ? 'Có hạn thu hồi' : 'Hỗ trợ không kỳ hạn'}
              </p>
            </div>
          );
        },
      },
      {
        id: 'trangThai',
        header: 'Tình trạng',
        size: 166,
        minSize: 148,
        meta: {
          headerLabel: 'Tình trạng',
          fieldType: 'status',
        } satisfies NocoColumnMeta,
        cell: ({ row }) => {
          const item = row.original;
          const tt = moTaTrangThaiMuon(item);
          const biHuHongLucTra =
            item.trangThai === TRANG_THAI_MUON_THIET_BI_CNTT.DA_TRA &&
            item.tinhTrangLucTra === TINH_TRANG_TRA_THIET_BI.HU_HONG;

          return (
            <div className="flex flex-col items-start gap-1">
              <div className="flex flex-wrap items-center gap-1.5">
                {tt.laPill ? (
                  <span
                    className={cn(
                      'inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[length:var(--text-caption-sm)] font-normal whitespace-nowrap tabular-nums',
                      tt.pillClass,
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className={cn('h-1.5 w-1.5 shrink-0 rounded-full', tt.dotClass)}
                    />
                    {tt.nhan}
                  </span>
                ) : (
                  <span className="inline-flex shrink-0 items-center gap-1.5 text-[length:var(--text-caption)] font-medium text-[var(--text-primary)] whitespace-nowrap">
                    <span
                      aria-hidden="true"
                      className={cn('h-1.5 w-1.5 shrink-0 rounded-full', tt.dotClass)}
                    />
                    {tt.nhan}
                  </span>
                )}
                {biHuHongLucTra ? (
                  <span className="inline-flex shrink-0 items-center rounded-full bg-[var(--error-soft)] px-2 py-0.5 text-[length:var(--text-caption-sm)] font-normal text-[var(--error)] whitespace-nowrap">
                    Hư hỏng
                  </span>
                ) : null}
              </div>
              {tt.phu ? (
                <span className="text-[length:var(--text-caption-sm)] text-[var(--text-primary)] opacity-60 tabular-nums whitespace-nowrap">
                  {tt.phu}
                </span>
              ) : null}
            </div>
          );
        },
      },
      {
        accessorKey: 'ghiChu',
        header: 'Ghi chú',
        size: 184,
        minSize: 136,
        meta: {
          headerLabel: 'Ghi chú',
          fieldType: 'longText',
        } satisfies NocoColumnMeta,
        cell: ({ row }) => {
          const item = row.original;
          const noiDung =
            item.trangThai === TRANG_THAI_MUON_THIET_BI_CNTT.DA_TRA
              ? [item.ghiChuTra, item.ghiChu].filter(Boolean).join(' · ')
              : item.ghiChu ?? '';
          return noiDung ? (
            <p
              title={noiDung}
              className="w-full min-w-0 line-clamp-2 whitespace-pre-line text-[length:var(--text-caption-sm)] leading-relaxed text-[var(--text-primary)] opacity-85 [overflow-wrap:anywhere]"
            >
              {noiDung}
            </p>
          ) : (
            <span className="text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-45">
              —
            </span>
          );
        },
      },
      {
        id: 'thaoTac',
        header: 'Thao tác',
        size: coQuyenQuanLy ? 132 : 76,
        minSize: coQuyenQuanLy ? 124 : 68,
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
          const dangMuon = item.trangThai === TRANG_THAI_MUON_THIET_BI_CNTT.DANG_MUON;

          if (!coQuyenQuanLy) {
            return (
              <div className="inline-flex items-center justify-end gap-1">
                <TableActionIconButton
                  onClick={() => onMoChiTiet(item)}
                  nhan={`Xem hồ sơ phiếu mượn ${tenNgan}`}
                  tooltip="Xem hồ sơ"
                  tone="neutral"
                  icon={<Eye className="h-3.5 w-3.5" aria-hidden="true" />}
                />
              </div>
            );
          }

          return (
            <div className="inline-flex items-center justify-end gap-1">
              {dangMuon ? (
                <>
                  <TableActionIconButton
                    onClick={() => onMoXacNhanTra(item)}
                    nhan={`Thu hồi thiết bị ${tenNgan}`}
                    tooltip="Thu hồi thiết bị"
                    tone="primary"
                    icon={
                      <CheckCircle2
                        className="h-3.5 w-3.5 text-[var(--success)]"
                        aria-hidden="true"
                      />
                    }
                  />
                  <TableActionIconButton
                    onClick={() => onMoChinhSua(item)}
                    nhan={`Điều chỉnh phiếu mượn ${tenNgan}`}
                    tooltip="Điều chỉnh phiếu"
                    tone="neutral"
                    icon={<Edit className="h-3.5 w-3.5" aria-hidden="true" />}
                  />
                </>
              ) : (
                <TableActionIconButton
                  onClick={() => onMoChiTiet(item)}
                  nhan={`Xem hồ sơ thu hồi ${tenNgan}`}
                  tooltip="Xem hồ sơ"
                  tone="neutral"
                  icon={<Eye className="h-3.5 w-3.5" aria-hidden="true" />}
                />
              )}
              <TableActionIconButton
                onClick={() => onChonXoa(item)}
                nhan={`Xóa phiếu mượn ${tenNgan}`}
                tooltip="Xóa phiếu"
                tone="danger"
                icon={<Trash2 className="h-3.5 w-3.5" aria-hidden="true" />}
              />
            </div>
          );
        },
      } as ColumnDef<PhieuMuonThietBiCnttItem>,
    ],
    [
      coQuyenQuanLy,
      kichThuocTrang,
      onChonXoa,
      onMoChiTiet,
      onMoChinhSua,
      onMoXacNhanTra,
      trangHienTai,
    ],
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

  const thongBaoNhacHan = useMemo(() => {
    const quaHan = thongKe?.soPhieuQuaHan ?? 0;
    const sapHan = thongKe?.soPhieuSapDenHan ?? 0;
    if (quaHan > 0 && sapHan > 0) {
      return {
        tieuDe: `${dinhDangSo(quaHan)} phiếu quá hạn và ${dinhDangSo(sapHan)} phiếu sắp đến hạn thu hồi`,
        moTa: 'Liên hệ đơn vị tiếp nhận để thu hồi hoặc điều chỉnh lại kỳ hạn.',
        laQuaHan: true,
      };
    }
    if (quaHan > 0) {
      return {
        tieuDe: `${dinhDangSo(quaHan)} phiếu đã quá hạn thu hồi thiết bị`,
        moTa: 'Liên hệ đơn vị tiếp nhận để xác nhận thu hồi về kho Phòng CNTT.',
        laQuaHan: true,
      };
    }
    if (sapHan > 0) {
      return {
        tieuDe: `${dinhDangSo(sapHan)} phiếu sắp đến hạn thu hồi trong 3 ngày tới`,
        moTa: 'Kiểm tra tiến độ sử dụng tại đơn vị để chủ động thu hồi đúng hạn.',
        laQuaHan: false,
      };
    }
    return null;
  }, [thongKe?.soPhieuQuaHan, thongKe?.soPhieuSapDenHan]);

  const kpiDangMuonActive =
    trangThai === TRANG_THAI_MUON_THIET_BI_CNTT.DANG_MUON && loaiHan === '';
  const kpiKhongGioiHanActive =
    trangThai === TRANG_THAI_MUON_THIET_BI_CNTT.DANG_MUON && loaiHan === 'khong_gioi_han';
  const kpiCanChuYActive = loaiHan === 'can_chu_y';
  const kpiDaTraActive = trangThai === TRANG_THAI_MUON_THIET_BI_CNTT.DA_TRA && loaiHan === '';

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3.5">
      {/* Mobile (< 1024px): Gom Tìm kiếm + Bộ lọc lên viên thuốc góc trên phải chuẩn Telegram */}
      {isActive ? (
        <MobileTopPillActions>
          <MobileTopPillButton
            ariaLabel="Tìm kiếm phiếu cho mượn"
            onClick={moTimKiemHeader}
          >
            <Search className="h-[19px] w-[19px]" aria-hidden="true" />
          </MobileTopPillButton>
          <MobileTopPillButton
            ariaLabel="Bộ lọc phiếu cho mượn"
            active={moLocMobile || soBoLocDangBat > 0}
            badgeCount={soBoLocDangBat}
            onClick={() => setMoLocMobile(true)}
          >
            <Filter
              filled={soBoLocDangBat > 0}
              className="h-[19px] w-[19px]"
              aria-hidden="true"
            />
          </MobileTopPillButton>
        </MobileTopPillActions>
      ) : null}

      {/* Mobile: 1 dòng tóm tắt gọn + Xóa lọc */}
      <div className="khong-in flex items-center justify-between gap-2 px-1 text-[length:var(--text-caption)] tabular-nums text-[var(--text-primary)] md:hidden">
        <span className="font-medium opacity-75">
          {thongKe
            ? `${dinhDangSo(thongKe.soPhieuDangMuon)} phiếu đang lưu hành`
            : 'Theo dõi cho mượn'}
          {(thongKe?.soPhieuQuaHan ?? 0) > 0 ? (
            <span className="text-[var(--error)]">
              {' · '}
              {dinhDangSo(thongKe!.soPhieuQuaHan)} quá hạn
            </span>
          ) : null}
        </span>
        {soBoLocDangBat > 0 ? (
          <button
            type="button"
            onClick={onDatLaiBoLoc}
            className="-my-2 inline-flex min-h-[44px] cursor-pointer items-center px-1 font-medium text-[var(--primary)] focus-visible:outline-2 focus-visible:outline-[var(--primary)]"
          >
            Xóa lọc ({soBoLocDangBat})
          </button>
        ) : null}
      </div>

      {/* 4 KPI Cards chuẩn Apple — hỗ trợ nhấn lọc nhanh kèm phản hồi chọn `data-selected` */}
      <div className="khong-in hidden shrink-0 grid-cols-2 gap-3 md:grid lg:grid-cols-4">
        <button
          type="button"
          data-selected={kpiDangMuonActive ? 'true' : undefined}
          onClick={() => {
            if (kpiDangMuonActive) {
              onTrangThaiChange('');
            } else {
              onTrangThaiChange(TRANG_THAI_MUON_THIET_BI_CNTT.DANG_MUON);
              onLoaiHanChange('');
            }
          }}
          aria-pressed={kpiDangMuonActive}
          aria-label="Lọc các phiếu đang cho mượn"
          className="apple-store-card flex min-h-[88px] min-w-0 cursor-pointer flex-col justify-between overflow-hidden px-4 py-3.5 text-left transition-transform duration-[var(--duration-fast)] ease-[var(--ease-out)] active:scale-[0.985]"
        >
          <span className="flex min-w-0 items-center justify-between gap-2 text-[length:var(--text-caption)] font-medium text-[var(--text-primary)]">
            <span className="min-w-0 truncate">Đang cho mượn</span>
            {kpiDangMuonActive ? (
              <span
                aria-hidden="true"
                className="h-2 w-2 shrink-0 rounded-full bg-[var(--primary-solid)]"
              />
            ) : null}
          </span>
          <span className="mt-1.5 flex min-w-0 items-baseline gap-x-1.5">
            {thongKe ? (
              <>
                <span className="shrink-0 text-[length:var(--text-page-title)] font-semibold tracking-tight text-[var(--text-primary)] tabular-nums">
                  {dinhDangSo(thongKe.soPhieuDangMuon)}
                </span>
                {thongKe.tongSoLuongDangMuon !== thongKe.soPhieuDangMuon ? (
                  <span className="min-w-0 truncate text-[length:var(--text-caption-sm)] text-[var(--text-primary)] opacity-65 tabular-nums">
                    ({dinhDangSo(thongKe.tongSoLuongDangMuon)} thiết bị)
                  </span>
                ) : null}
              </>
            ) : isLoading ? (
              <span className="flex h-[36px] items-center">
                <Skeleton className="h-7 w-14 rounded-[var(--radius-6)]" />
              </span>
            ) : (
              <span className="text-[length:var(--text-page-title)] font-semibold text-[var(--text-primary)]">
                —
              </span>
            )}
          </span>
        </button>

        <button
          type="button"
          data-selected={kpiKhongGioiHanActive ? 'true' : undefined}
          onClick={() => {
            if (kpiKhongGioiHanActive) {
              onLoaiHanChange('');
            } else {
              onTrangThaiChange(TRANG_THAI_MUON_THIET_BI_CNTT.DANG_MUON);
              onLoaiHanChange('khong_gioi_han');
            }
          }}
          aria-pressed={kpiKhongGioiHanActive}
          aria-label="Lọc các phiếu hỗ trợ không kỳ hạn"
          className="apple-store-card flex min-h-[88px] min-w-0 cursor-pointer flex-col justify-between overflow-hidden px-4 py-3.5 text-left transition-transform duration-[var(--duration-fast)] ease-[var(--ease-out)] active:scale-[0.985]"
        >
          <span className="flex min-w-0 items-center justify-between gap-2 text-[length:var(--text-caption)] font-medium text-[var(--text-primary)]">
            <span className="min-w-0 truncate">Không kỳ hạn</span>
            {kpiKhongGioiHanActive ? (
              <span
                aria-hidden="true"
                className="h-2 w-2 shrink-0 rounded-full bg-[var(--info)]"
              />
            ) : null}
          </span>
          <span className="mt-1.5 block truncate text-[length:var(--text-page-title)] font-semibold tracking-tight text-[var(--text-primary)] tabular-nums">
            {thongKe ? (
              dinhDangSo(thongKe.soPhieuKhongGioiHan)
            ) : isLoading ? (
              <span className="flex h-[36px] items-center">
                <Skeleton className="h-7 w-12 rounded-[var(--radius-6)]" />
              </span>
            ) : (
              '—'
            )}
          </span>
        </button>

        <button
          type="button"
          data-selected={kpiCanChuYActive ? 'true' : undefined}
          onClick={() => {
            if (kpiCanChuYActive) {
              onLoaiHanChange('');
            } else {
              onTrangThaiChange(TRANG_THAI_MUON_THIET_BI_CNTT.DANG_MUON);
              onLoaiHanChange('can_chu_y');
            }
          }}
          aria-pressed={kpiCanChuYActive}
          aria-label="Lọc các phiếu cần nhắc thu hồi"
          className="apple-store-card flex min-h-[88px] min-w-0 cursor-pointer flex-col justify-between overflow-hidden px-4 py-3.5 text-left transition-transform duration-[var(--duration-fast)] ease-[var(--ease-out)] active:scale-[0.985]"
        >
          <span className="flex min-w-0 items-center justify-between gap-2 text-[length:var(--text-caption)] font-medium text-[var(--text-primary)]">
            <span className="min-w-0 truncate">Cần nhắc thu hồi</span>
            {kpiCanChuYActive ? (
              <span
                aria-hidden="true"
                className={cn(
                  'h-2 w-2 shrink-0 rounded-full',
                  (thongKe?.soPhieuQuaHan ?? 0) > 0 ? 'bg-[var(--error)]' : 'bg-[var(--warning)]',
                )}
              />
            ) : null}
          </span>
          <span className="mt-1.5 flex min-w-0 items-baseline gap-x-1.5">
            {thongKe ? (
              <>
                <span
                  className={cn(
                    'shrink-0 text-[length:var(--text-page-title)] font-semibold tracking-tight tabular-nums',
                    thongKe.soPhieuQuaHan > 0
                      ? 'text-[var(--error)]'
                      : thongKe.soPhieuSapDenHan > 0
                        ? 'text-[var(--warning)]'
                        : 'text-[var(--text-primary)]',
                  )}
                >
                  {dinhDangSo(soCanChuY)}
                </span>
                {thongKe.soPhieuQuaHan > 0 ? (
                  <span className="min-w-0 truncate text-[length:var(--text-caption-sm)] text-[var(--error)] tabular-nums">
                    ({dinhDangSo(thongKe.soPhieuQuaHan)} quá hạn)
                  </span>
                ) : null}
              </>
            ) : isLoading ? (
              <span className="flex h-[36px] items-center">
                <Skeleton className="h-7 w-12 rounded-[var(--radius-6)]" />
              </span>
            ) : (
              <span className="text-[length:var(--text-page-title)] font-semibold text-[var(--text-primary)]">
                —
              </span>
            )}
          </span>
        </button>

        <button
          type="button"
          data-selected={kpiDaTraActive ? 'true' : undefined}
          onClick={() => {
            if (kpiDaTraActive) {
              onTrangThaiChange('');
            } else {
              onTrangThaiChange(TRANG_THAI_MUON_THIET_BI_CNTT.DA_TRA);
              onLoaiHanChange('');
            }
          }}
          aria-pressed={kpiDaTraActive}
          aria-label="Lọc các phiếu đã thu hồi"
          className="apple-store-card flex min-h-[88px] min-w-0 cursor-pointer flex-col justify-between overflow-hidden px-4 py-3.5 text-left transition-transform duration-[var(--duration-fast)] ease-[var(--ease-out)] active:scale-[0.985]"
        >
          <span className="flex min-w-0 items-center justify-between gap-2 text-[length:var(--text-caption)] font-medium text-[var(--text-primary)]">
            <span className="min-w-0 truncate">Đã thu hồi</span>
            {kpiDaTraActive ? (
              <span
                aria-hidden="true"
                className="h-2 w-2 shrink-0 rounded-full bg-[var(--success)]"
              />
            ) : null}
          </span>
          <span className="mt-1.5 block truncate text-[length:var(--text-page-title)] font-semibold tracking-tight text-[var(--text-primary)] tabular-nums">
            {thongKe ? (
              dinhDangSo(thongKe.soPhieuDaTra)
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

      {/* Thẻ nhắc thu hồi chuẩn macOS 27 — mở/thu mượt bằng GPU MacFluidDisclosure, chỉ hiện khi cần chú ý */}
      <MacFluidDisclosure
        open={Boolean(thongBaoNhacHan)}
        contentKey={thongBaoNhacHan?.tieuDe ?? 'none'}
        clipRadius="var(--radius-12)"
        className="khong-in shrink-0"
      >
        {thongBaoNhacHan ? (
          <div
            role="status"
            aria-live="polite"
            className="flex flex-col items-stretch gap-2.5 rounded-[var(--radius-12)] bg-[var(--bg-surface)] px-3.5 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:px-4 sm:py-2.5"
          >
            <div className="flex min-w-0 flex-1 items-start gap-3 sm:items-center">
              <MyDncAppIcon
                id={thongBaoNhacHan.laQuaHan ? 'het-han' : 'can-chu-y'}
                size={36}
                className="shrink-0"
              />
              <div className="min-w-0 flex-1">
                <p
                  className={cn(
                    'text-[length:var(--text-caption)] font-semibold leading-snug text-pretty',
                    thongBaoNhacHan.laQuaHan
                      ? 'text-[var(--error)]'
                      : 'text-[var(--warning)]',
                  )}
                >
                  {thongBaoNhacHan.tieuDe}
                </p>
                <p className="mt-0.5 text-[length:var(--text-caption-sm)] leading-snug text-[var(--text-primary)] opacity-70 text-pretty">
                  {thongBaoNhacHan.moTa}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                if (kpiCanChuYActive) {
                  onDatLaiBoLoc();
                } else {
                  onTrangThaiChange(TRANG_THAI_MUON_THIET_BI_CNTT.DANG_MUON);
                  onLoaiHanChange('can_chu_y');
                }
              }}
              className={cn(
                'inline-flex min-h-[40px] w-full shrink-0 cursor-pointer items-center justify-center rounded-full px-3.5 py-1.5 text-[length:var(--text-caption-sm)] font-semibold transition-[background-color,transform] duration-[var(--duration-fast)] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] sm:min-h-0 sm:w-auto',
                kpiCanChuYActive
                  ? 'bg-[var(--bg-control)] text-[var(--text-primary)]'
                  : thongBaoNhacHan.laQuaHan
                    ? 'bg-[var(--error-soft)] text-[var(--error)] [@media(hover:hover)]:hover:bg-[var(--error-soft-hover)]'
                    : 'bg-[var(--warning-soft)] text-[var(--warning)]',
              )}
            >
              {kpiCanChuYActive ? 'Hiện tất cả' : 'Lọc phiếu cần nhắc'}
            </button>
          </div>
        ) : null}
      </MacFluidDisclosure>

      {/* Thanh tìm kiếm & bộ lọc */}
      <TableToolbar
        className="hidden md:block"
        search={
          <MacSearchInput
            value={timKiemInput}
            onValueChange={onTimKiemInputChange}
            onClear={() => onTimKiemInputChange('')}
            className="min-w-0 flex-1 sm:flex-none"
            placeholder="Tìm thiết bị, khoa phòng, người tiếp nhận..."
            aria-label="Tìm kiếm phiếu cho mượn thiết bị CNTT"
          />
        }
        filter={
          <>
            {soBoLocDangBat > 0 ? (
              <TableClearFilterButton onClick={onDatLaiBoLoc} />
            ) : null}
            <TableFilterButton
              title="Bộ lọc phiếu cho mượn"
              mobileTitle="Bộ lọc"
              open={moLocMobile}
              onOpenChange={setMoLocMobile}
              activeCount={soBoLocDangBat}
              onReset={onDatLaiBoLoc}
            >
              <div className="space-y-3">
                <TableFilterField label="Trạng thái">
                  <MacSelect
                    size="md"
                    searchable={false}
                    value={trangThai}
                    onChange={(val) => {
                      const next = val as TrangThaiLoc;
                      onTrangThaiChange(next);
                      if (next === TRANG_THAI_MUON_THIET_BI_CNTT.DA_TRA) {
                        onLoaiHanChange('');
                      }
                    }}
                    options={TRANG_THAI_OPTIONS}
                    ariaLabel="Lọc theo trạng thái lưu hành"
                    className="w-full"
                  />
                </TableFilterField>
                <TableFilterField label="Chế độ kỳ hạn">
                  <MacSelect
                    size="md"
                    searchable={false}
                    value={loaiHan}
                    onChange={(val) => {
                      const next = val as LoaiHanLoc;
                      onLoaiHanChange(next);
                      if (next) {
                        onTrangThaiChange(TRANG_THAI_MUON_THIET_BI_CNTT.DANG_MUON);
                      }
                    }}
                    options={LOAI_HAN_OPTIONS}
                    ariaLabel="Lọc theo chế độ kỳ hạn"
                    className="w-full"
                  />
                </TableFilterField>
              </div>
            </TableFilterButton>
          </>
        }
        chips={chipBoLoc}
        onResetFilters={onDatLaiBoLoc}
      />

      {/* Nội dung bảng / danh sách */}
      {isLoading ? (
        <PhieuMuonThietBiListSkeleton
          columnVisibility={gridLayout.columnVisibility}
          columnPinning={gridLayout.columnPinning}
          columnSizing={gridLayout.columnSizing}
          rowHeight={gridLayout.rowHeight}
          coQuyenQuanLy={coQuyenQuanLy}
        />
      ) : isError ? (
        <ErrorState
          tieuDe="Chưa tải được danh sách phiếu cho mượn"
          thongDiep={
            error instanceof ApiClientError
              ? error.message
              : 'Hệ thống tạm thời chưa phản hồi.\nNhấn "Thử lại" để tải lại dữ liệu.'
          }
          onThuLai={onRefetch}
        />
      ) : danhSach.length === 0 ? (
        <EmptyState
          minhHoa={
            dangCoBoLoc && (thongKe?.tongPhieu ?? 0) > 0
              ? 'bo-loc/thiet-bi'
              : 'trang-thai/thiet-bi'
          }
          tieuDe={
            dangCoBoLoc && (thongKe?.tongPhieu ?? 0) > 0
              ? 'Không có phiếu cho mượn phù hợp'
              : 'Chưa có thiết bị nào đang cho mượn'
          }
          moTa={
            dangCoBoLoc && (thongKe?.tongPhieu ?? 0) > 0
              ? 'Thử đổi từ khóa hoặc đặt lại bộ lọc để xem toàn bộ phiếu.'
              : 'Lập phiếu bàn giao khi cho các khoa, phòng mượn thiết bị hỗ trợ từ Phòng CNTT.'
          }
          hanhDong={
            dangCoBoLoc && (thongKe?.tongPhieu ?? 0) > 0 ? (
              <TableClearFilterButton variant="control" onClick={onDatLaiBoLoc} />
            ) : coQuyenQuanLy ? (
              <Button type="button" variant="outline" size="sm" onClick={onMoChoMuon}>
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Lập phiếu mượn
              </Button>
            ) : undefined
          }
        />
      ) : !isMobile ? (
        <NocoDataGrid
          key="phieu-muon-ready"
          table={table}
          rowHeight={gridLayout.rowHeight}
          onRowHeightChange={gridLayout.onRowHeightChange}
          hasLayoutChanges={gridLayout.hasLayoutChanges}
          onResetLayout={gridLayout.resetLayout}
          isPlaceholderData={isPlaceholderData}
          reveal={canRevealSauTaiLanh}
          ariaLabel="Danh sách phiếu cho mượn thiết bị Phòng CNTT"
          className="khong-in hidden min-h-0 md:flex md:flex-1 md:flex-col"
          scrollClassName="max-h-[calc(100dvh-340px)] lg:max-h-none"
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
        /* Danh sách thẻ chuẩn Telegram 2026 (< 768px): chạm hàng mở Hồ sơ chi tiết, 1 nút thu hồi nhanh */
        <div
          className={cn(
            'khong-in space-y-2.5 md:hidden transition-opacity duration-[var(--duration-fast)] ease-[var(--ease-out)]',
            canRevealSauTaiLanh && 'mac-content-reveal',
            isPlaceholderData && 'opacity-75',
          )}
        >
          <div className="tg-list-card">
            {danhSachHienThi.map((item) => {
              const tenNgan = item.tenThietBi.split('\n')[0] ?? item.tenThietBi;
              const dangMuon = item.trangThai === TRANG_THAI_MUON_THIET_BI_CNTT.DANG_MUON;
              const tt = moTaTrangThaiMuon(item);
              const thoiGianNgan = dangMuon
                ? item.denNgay
                  ? `${dinhDangNgayIso(item.tuNgay)} → ${dinhDangNgayIso(item.denNgay)}`
                  : `Từ ${dinhDangNgayIso(item.tuNgay)} · Không kỳ hạn`
                : `${dinhDangNgayIso(item.tuNgay)} → ${item.ngayTraThucTe ? dinhDangNgayIso(item.ngayTraThucTe) : '—'}`;

              return (
                <article
                  key={item.id}
                  className="tg-list-row flex items-center gap-2 px-[var(--tg-row-px)] py-[var(--tg-row-py)]"
                >
                  <button
                    type="button"
                    onClick={() => onMoChiTiet(item)}
                    aria-label={`Xem hồ sơ phiếu mượn ${tenNgan}`}
                    className="flex min-w-0 flex-1 cursor-pointer items-center gap-3.5 rounded-[var(--radius-6)] text-left transition-opacity duration-[var(--duration-fast)] active:opacity-75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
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

                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={cn(
                            'inline-flex shrink-0 items-center whitespace-nowrap rounded-full px-2 py-0.5 text-[length:var(--text-caption-sm)] font-normal tabular-nums',
                            tt.pillClass,
                          )}
                        >
                          {tt.laPill ? tt.nhan : (tt.phu ?? tt.nhan)}
                        </span>
                        <span className="text-[length:var(--text-caption-sm)] font-medium text-[var(--text-primary)] opacity-75 tabular-nums whitespace-nowrap">
                          SL {dinhDangSo(item.soLuong)}
                        </span>
                      </div>

                      <p
                        title={`${item.donViMuon} · ${item.nguoiMuon}`}
                        className="truncate text-[length:var(--text-caption-sm)] leading-snug text-[var(--text-primary)] opacity-75"
                      >
                        {item.donViMuon} · {item.nguoiMuon}
                      </p>

                      <p className="truncate text-[length:var(--text-caption-sm)] leading-snug text-[var(--text-primary)] opacity-60 tabular-nums">
                        {thoiGianNgan}
                      </p>
                    </div>
                  </button>

                  <div className="-mr-1.5 flex shrink-0 items-center">
                    {coQuyenQuanLy && dangMuon ? (
                      <button
                        type="button"
                        onClick={() => onMoXacNhanTra(item)}
                        aria-label={`Thu hồi thiết bị ${tenNgan}`}
                        className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full text-[var(--success)] transition-[background-color,transform] duration-[var(--duration-fast)] active:scale-[0.92] active:bg-[var(--success-soft)] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)]"
                      >
                        <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                      </button>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => onMoChiTiet(item)}
                      aria-label={`Mở chi tiết phiếu mượn ${tenNgan}`}
                      className="inline-flex h-11 w-8 cursor-pointer items-center justify-center rounded-full transition-opacity duration-[var(--duration-fast)] active:opacity-100 focus-visible:outline-2 focus-visible:outline-[var(--primary)]"
                    >
                      <MobileRowChevronSvg />
                    </button>
                  </div>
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
      )}
    </div>
  );
}

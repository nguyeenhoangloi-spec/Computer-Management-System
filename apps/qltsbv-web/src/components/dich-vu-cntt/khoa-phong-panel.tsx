'use client';

import { memo, useMemo, useState } from 'react';
import { IconDichVuCntt } from '@/components/dich-vu-cntt/icon-dich-vu-cntt';
import {
  ChamTrangThaiDichVu,
  NhanTrangThaiDichVu,
  TonePillBadge,
  TrangThaiTaiKhoanKhoaBadge,
} from '@/components/dich-vu-cntt/trang-thai-dich-vu-badge';
import {
  ArrowDownUp,
  Check,
  ChevronRight,
  Download,
  Edit,
  Filter,
  Monitor,
  MoreHorizontal,
  Pause,
  Play,
  Plus,
  Search,
  Trash2,
  Upload,
  User,
} from '@/components/icons/qltsbv-icons';
import {
  MobileFloatingFab,
  MobileTopPillActions,
  MobileTopPillButton,
  useMobileHeaderSearch,
} from '@/components/layout/mobile-header-slot';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { EmptyState } from '@/components/ui/empty-error-state';
import { IconKhoaPhong } from '@/components/ui/icon-khoa-phong';
import { useFlipAccordion } from '@/components/ui/mac-fluid-disclosure';
import { MacSearchInput } from '@/components/ui/mac-search-input';
import { MacSelect } from '@/components/ui/mac-select';
import { MobileBottomSheet } from '@/components/ui/mobile-bottom-sheet';
import { TableActionIconButton } from '@/components/ui/table-action-button';
import {
  TableClearFilterButton,
  TableFilterButton,
  TableFilterField,
  TableFilterGroup,
  TableToolbar,
} from '@/components/ui/table-toolbar';
import { useIsMobile } from '@/hooks/use-mobile-viewport';
import { boDauTiengViet } from '@/lib/dich-vu-cntt/cccd-qr';
import {
  THONG_TIN_TRANG_THAI_DICH_VU,
  dinhDangNgayIso,
  layDichVuHienThiKhoaPhong,
  layNguongCanhBaoLonNhat,
  thongKeTheoKhoaPhong,
  tinhMucCanhBaoHan,
  tinhSoNgayConLai,
  tinhTrangThaiDichVu,
  type CauHinhNhacHan,
  type DichVuHeThong,
  type DinhNghiaDichVu,
  type KhoaPhongNode,
  type NhanVienDichVu,
} from '@/lib/dich-vu-cntt/types';
import { dinhDangSo } from '@/lib/format';
import { cn } from '@/lib/utils';

type SapXepKhoa = 'TEN' | 'CANH_BAO_GIAM' | 'DICH_VU_GIAM' | 'NHAN_SU_GIAM';
type LocTrangThaiKhoa = 'TAT_CA' | 'DANG_DUNG' | 'CON_TRONG';

const TUY_CHON_TRANG_THAI_KHOA: ReadonlyArray<{
  value: LocTrangThaiKhoa;
  label: string;
  triggerLabel?: string;
}> = [
  { value: 'TAT_CA', label: 'Tất cả trạng thái', triggerLabel: 'Trạng thái' },
  { value: 'DANG_DUNG', label: 'Đang dùng' },
  { value: 'CON_TRONG', label: 'Còn trống' },
];

const TUY_CHON_SAP_XEP_KHOA: ReadonlyArray<{ value: SapXepKhoa; label: string }> = [
  { value: 'TEN', label: 'Tên A–Z' },
  { value: 'CANH_BAO_GIAM', label: 'Có cảnh báo' },
  { value: 'DICH_VU_GIAM', label: 'Nhiều dịch vụ' },
  { value: 'NHAN_SU_GIAM', label: 'Nhiều nhân viên' },
];

export interface KhoaPhongPanelProps {
  khoaPhongList: ReadonlyArray<Pick<KhoaPhongNode, 'id' | 'maKhoaPhong' | 'tenKhoaPhong'>>;
  nhanVienList: ReadonlyArray<NhanVienDichVu>;
  dichVuHeThongList: ReadonlyArray<DichVuHeThong>;
  danhMucDichVu: ReadonlyArray<DinhNghiaDichVu>;
  danhMucMap: ReadonlyMap<string, DinhNghiaDichVu>;
  cauHinhNhacHan: CauHinhNhacHan;
  ngayHienTaiIso: string;
  coQuyenQuanLy?: boolean;
  dangHienThiMobile?: boolean;
  /** Trạng thái tab đang hoạt động (tắt đo hình học FLIP khi tab ẩn trong keepAlive) */
  dangHoatDong?: boolean;
  onMoHoSoNhanVien: (nhanVienId: string) => void;
  onSuaDichVuNhanVien: (nhanVienId: string, dichVuId: string) => void;
  onThemDichVuKhoa?: (khoaPhongId?: string | null) => void;
  onMoNhapExcel?: () => void;
  onXuatExcel?: (danhMucDichVuId?: string) => void;
  dangXuatExcel?: boolean;
  onDoiLocDichVu?: (dichVuId: string) => void;
  onSuaDichVuHeThong?: (dichVuHeThong: DichVuHeThong) => void;
  onDoiTrangThaiDichVuHeThong?: (dichVuHeThong: DichVuHeThong) => void;
  onXoaDichVuHeThong?: (dichVuHeThong: DichVuHeThong) => void;
}

function layDanhMucIdHeThong(ht: DichVuHeThong): string {
  return ht.danhMucDichVuId || ht.dichVuId;
}

function layMayDangNhap(ht: DichVuHeThong): string {
  const tuTruong = (ht.giaTriTruong?.mayDangNhap || '').trim();
  if (tuTruong) return tuTruong;
  const chiTiet = (ht.chiTietPhu || '').trim();
  if (!chiTiet) return '';
  // Tránh lặp lại tên khoa phòng vào vị trí mã máy đăng nhập
  if (ht.donViSuDung && chiTiet.toLowerCase() === ht.donViSuDung.trim().toLowerCase()) {
    return '';
  }
  return chiTiet;
}

function layGoiBanQuyen(ht: DichVuHeThong, dm?: DinhNghiaDichVu): string {
  const goiTrucTiep = (ht.giaTriTruong?.goiBanQuyen || '').trim();
  if (goiTrucTiep) return goiTrucTiep;
  if (dm && ht.giaTriTruong) {
    for (const tr of dm.truongThongTin) {
      if (tr.maTruong === 'mayDangNhap' || tr.hienThiTomTat === false) continue;
      const val = ht.giaTriTruong[tr.maTruong]?.trim();
      if (val) return val;
    }
  }
  return '';
}

function rutGonGoiBanQuyen(raw: string): string {
  if (!raw) return '';
  if (raw.toLowerCase().includes('office 365 a3')) return 'Office 365 A3';
  const parts = raw
    .split(',')
    .map((p) => p.trim())
    .filter(Boolean);
  return parts[parts.length - 1] ?? raw;
}

function khopDichVuHeThongTheoTuKhoa(
  ht: DichVuHeThong,
  q: string,
  dm?: DinhNghiaDichVu,
): boolean {
  return (
    boDauTiengViet(ht.tenDoiTuong).includes(q) ||
    boDauTiengViet(ht.thongTinQuanLy).includes(q) ||
    boDauTiengViet(layMayDangNhap(ht)).includes(q) ||
    boDauTiengViet(layGoiBanQuyen(ht, dm)).includes(q) ||
    Object.values(ht.giaTriTruong ?? {}).some((v) => boDauTiengViet(v).includes(q)) ||
    (ht.ghiChu ? boDauTiengViet(ht.ghiChu).includes(q) : false)
  );
}

export const KhoaPhongPanel = memo(function KhoaPhongPanel({
  khoaPhongList,
  nhanVienList,
  dichVuHeThongList,
  danhMucDichVu,
  danhMucMap,
  cauHinhNhacHan,
  ngayHienTaiIso,
  coQuyenQuanLy = true,
  dangHienThiMobile = true,
  dangHoatDong = true,
  onMoHoSoNhanVien,
  onSuaDichVuNhanVien,
  onThemDichVuKhoa,
  onMoNhapExcel,
  onXuatExcel,
  dangXuatExcel = false,
  onDoiLocDichVu,
  onSuaDichVuHeThong,
  onDoiTrangThaiDichVuHeThong,
  onXoaDichVuHeThong,
}: KhoaPhongPanelProps) {
  const [tuKhoa, setTuKhoa] = useState('');
  const [locDichVuId, setLocDichVuIdState] = useState<string>('TAT_CA');
  const setLocDichVuId = (next: string) => {
    setLocDichVuIdState(next);
    onDoiLocDichVu?.(next);
  };
  const [locTrangThai, setLocTrangThai] = useState<LocTrangThaiKhoa>('TAT_CA');
  const [sapXep, setSapXep] = useState<SapXepKhoa>('TEN');
  const [khoaMoRong, setKhoaMoRong] = useState<Record<string, boolean>>({});
  const [daTungMo, setDaTungMo] = useState<Record<string, boolean>>({});
  const [moLocMobile, setMoLocMobile] = useState(false);
  const [moLocDesktop, setMoLocDesktop] = useState(false);

  const { openSearch: moTimKiemHeader } = useMobileHeaderSearch(
    dangHienThiMobile
      ? {
          value: tuKhoa,
          placeholder: 'Tìm khoa phòng, tài khoản, máy...',
          ariaLabel: 'Tìm theo khoa phòng, tài khoản hoặc máy đăng nhập',
          onValueChange: setTuKhoa,
          onClear: () => setTuKhoa(''),
        }
      : null,
  );

  const nguongMax = useMemo(() => layNguongCanhBaoLonNhat(cauHinhNhacHan), [cauHinhNhacHan]);

  const tuyChonDichVu = useMemo(
    () => [
      { value: 'TAT_CA', label: 'Tất cả', triggerLabel: 'Dịch vụ' },
      ...danhMucDichVu
        .filter((d) => d.dangSuDung)
        .map((d) => ({ value: d.id, label: d.tenDichVu })),
    ],
    [danhMucDichVu],
  );

  const danhSachKhoa = useMemo(() => {
    const thongKe = thongKeTheoKhoaPhong(nhanVienList, ngayHienTaiIso, cauHinhNhacHan, {
      khoaPhongList,
      dichVuHeThongList,
    });
    const q = boDauTiengViet(tuKhoa);

    const loc = thongKe
      .map((item) => {
        const khopTenKhoa =
          !q ||
          boDauTiengViet(item.khoaPhong).includes(q) ||
          Boolean(item.maKhoaPhong && boDauTiengViet(item.maKhoaPhong).includes(q));

        const dichVuHeThongTheoLoai =
          locDichVuId === 'TAT_CA'
            ? item.dichVuHeThong
            : item.dichVuHeThong.filter((ht) => layDanhMucIdHeThong(ht) === locDichVuId);

        const dichVuHeThongLoc = dichVuHeThongTheoLoai
          .filter((ht) => {
            if (locTrangThai === 'DANG_DUNG' && !ht.daKichHoat) return false;
            if (locTrangThai === 'CON_TRONG' && ht.daKichHoat) return false;
            if (!khopTenKhoa && !khopDichVuHeThongTheoTuKhoa(ht, q, danhMucMap.get(layDanhMucIdHeThong(ht)))) {
              return false;
            }
            return true;
          })
          .sort((a, b) => {
            if (a.daKichHoat !== b.daKichHoat) return a.daKichHoat ? -1 : 1;
            return a.thongTinQuanLy.localeCompare(b.thongTinQuanLy, 'vi');
          });

        const nhanVienTheoTuKhoa =
          locTrangThai !== 'TAT_CA'
            ? []
            : khopTenKhoa
              ? item.nhanVien
              : item.nhanVien.filter(
                  (nv) =>
                    boDauTiengViet(nv.hoTen).includes(q) ||
                    boDauTiengViet(nv.maNhanVien).includes(q),
                );

        const soDichVuNhanVienLoc =
          locTrangThai !== 'TAT_CA'
            ? 0
            : khopTenKhoa
              ? locDichVuId === 'TAT_CA'
                ? item.tongDichVuDaCap
                : (item.demTheoDichVu[locDichVuId] ?? 0)
              : nhanVienTheoTuKhoa.reduce(
                  (sum, nv) => sum + layDichVuHienThiKhoaPhong(nv, locDichVuId).length,
                  0,
                );

        const soDichVuLoc = soDichVuNhanVienLoc + dichVuHeThongLoc.length;
        const soHeThongDangDung = dichVuHeThongLoc.filter((ht) => ht.daKichHoat).length;
        const soHeThongConTrong = dichVuHeThongLoc.length - soHeThongDangDung;

        return {
          ...item,
          khoaKey: item.khoaPhongId ?? item.khoaPhong,
          khopTenKhoa,
          nhanVienLoc: nhanVienTheoTuKhoa,
          dichVuHeThongLoc,
          soDichVuLoc,
          soHeThongDangDung,
          soHeThongConTrong,
        };
      })
      .filter((item) => {
        if ((locDichVuId !== 'TAT_CA' || locTrangThai !== 'TAT_CA') && item.soDichVuLoc === 0) {
          return false;
        }
        if (!q) return true;
        return item.khopTenKhoa || item.nhanVienLoc.length > 0 || item.dichVuHeThongLoc.length > 0;
      });

    return [...loc].sort((a, b) => {
      if (sapXep === 'DICH_VU_GIAM') {
        return b.soDichVuLoc - a.soDichVuLoc || a.khoaPhong.localeCompare(b.khoaPhong, 'vi');
      }
      if (sapXep === 'CANH_BAO_GIAM') {
        const uuTienA = a.soQuaHan + a.soChuaThuHoi;
        const uuTienB = b.soQuaHan + b.soChuaThuHoi;
        if (uuTienB !== uuTienA) return uuTienB - uuTienA;
        if (b.soSapHetHan !== a.soSapHetHan) return b.soSapHetHan - a.soSapHetHan;
        return a.khoaPhong.localeCompare(b.khoaPhong, 'vi');
      }
      if (sapXep === 'NHAN_SU_GIAM') {
        return b.soNhanVien - a.soNhanVien || a.khoaPhong.localeCompare(b.khoaPhong, 'vi');
      }
      return a.khoaPhong.localeCompare(b.khoaPhong, 'vi');
    });
  }, [
    nhanVienList,
    ngayHienTaiIso,
    cauHinhNhacHan,
    khoaPhongList,
    dichVuHeThongList,
    danhMucMap,
    tuKhoa,
    locDichVuId,
    locTrangThai,
    sapXep,
  ]);

  const isMobile = useIsMobile();
  const coLoc =
    Boolean(tuKhoa.trim()) || locDichVuId !== 'TAT_CA' || locTrangThai !== 'TAT_CA';
  const soBoLocMobile = (locDichVuId !== 'TAT_CA' ? 1 : 0) + (locTrangThai !== 'TAT_CA' ? 1 : 0);
  const nhanSapXep =
    TUY_CHON_SAP_XEP_KHOA.find((item) => item.value === sapXep)?.label ?? 'Tên A–Z';

  const toggleKhoa = (khoaKey: string) => {
    const seMo = !khoaMoRong[khoaKey];
    if (seMo && !daTungMo[khoaKey]) {
      setDaTungMo((opened) => ({ ...opened, [khoaKey]: true }));
    }
    setKhoaMoRong((prev) => ({ ...prev, [khoaKey]: !prev[khoaKey] }));
  };

  const khoaMoKeys = useMemo(
    () => danhSachKhoa.filter((k) => Boolean(khoaMoRong[k.khoaKey])).map((k) => k.khoaKey),
    [danhSachKhoa, khoaMoRong],
  );
  const chuKyDanhSachKhoa = useMemo(
    () => danhSachKhoa.map((k) => k.khoaKey).join('|'),
    [danhSachKhoa],
  );

  const {
    setListRef: ganKhungAccordion,
    registerRow: dangKyHangAccordion,
    registerBody: dangKyNoiDungAccordion,
  } = useFlipAccordion(khoaMoKeys, {
    cardRadiusPx: 0,
    disabled: !dangHoatDong,
    exitingBg: 'inherit',
    exitingInsetX: 0,
    exitingOverlapTopPx: 0,
    exitingPaddingBottomPx: 0,
    layoutSignature: chuKyDanhSachKhoa,
  });

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3">
      {/* Mobile (< 768px): Gom Tìm kiếm + Lọc dịch vụ + Sắp xếp (Popup) lên viên thuốc góc trên phải chuẩn Telegram 2026 */}
      {dangHienThiMobile ? (
        <MobileTopPillActions>
          <MobileTopPillButton ariaLabel="Tìm khoa phòng, tài khoản" onClick={moTimKiemHeader}>
            <Search className="h-[19px] w-[19px]" aria-hidden="true" />
          </MobileTopPillButton>
          <MobileTopPillButton
            ariaLabel="Lọc khoa phòng"
            badgeCount={soBoLocMobile}
            onClick={() => setMoLocMobile(true)}
          >
            <Filter filled={soBoLocMobile > 0} className="h-[19px] w-[19px]" aria-hidden="true" />
          </MobileTopPillButton>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <MobileTopPillButton ariaLabel={`Sắp xếp (${nhanSapXep})`} title="Sắp xếp">
                <ArrowDownUp className="h-[18px] w-[18px]" aria-hidden="true" />
              </MobileTopPillButton>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" sideOffset={8} className="z-[70] w-[196px]">
              {TUY_CHON_SAP_XEP_KHOA.map((opt) => {
                const dangChon = sapXep === opt.value;
                return (
                  <DropdownMenuItem
                    key={opt.value}
                    onSelect={() => setSapXep(opt.value)}
                    className={cn(
                      'justify-between gap-2',
                      dangChon &&
                        'bg-[var(--primary-soft)] font-semibold text-[var(--primary)] focus:bg-[var(--primary-soft-hover)]',
                    )}
                  >
                    <span className={cn(dangChon ? 'font-semibold' : 'font-normal')}>
                      {opt.label}
                    </span>
                    {dangChon ? (
                      <Check className="h-4 w-4 shrink-0 text-[var(--primary)]" strokeWidth={2.4} aria-hidden="true" />
                    ) : null}
                  </DropdownMenuItem>
                );
              })}
            </DropdownMenuContent>
          </DropdownMenu>
        </MobileTopPillActions>
      ) : null}

      {dangHienThiMobile && coQuyenQuanLy && onThemDichVuKhoa ? (
        <MobileFloatingFab>
          <button
            type="button"
            aria-label="Thêm dịch vụ khoa phòng"
            onClick={() => onThemDichVuKhoa(null)}
            className="tg-primary-fab inline-flex h-[52px] w-[52px] cursor-pointer items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
          >
            <Plus className="h-6 w-6" strokeWidth={2.2} aria-hidden="true" />
          </button>
        </MobileFloatingFab>
      ) : null}

      <MobileBottomSheet
        open={moLocMobile}
        onOpenChange={setMoLocMobile}
        title="Bộ lọc khoa phòng"
        footer={
          <div className="flex items-center gap-2.5">
            {soBoLocMobile > 0 ? (
              <Button
                type="button"
                variant="outline"
                size="lg"
                className="flex-1 rounded-full"
                onClick={() => {
                  setLocDichVuId('TAT_CA');
                  setLocTrangThai('TAT_CA');
                  setMoLocMobile(false);
                }}
              >
                Đặt lại
              </Button>
            ) : null}
            <Button
              type="button"
              size="lg"
              className="flex-1 rounded-full"
              onClick={() => setMoLocMobile(false)}
            >
              Áp dụng
            </Button>
          </div>
        }
      >
        <div className="space-y-3 py-1">
          <TableFilterField label="Loại dịch vụ">
            <MacSelect
              size="md"
              searchable={false}
              value={locDichVuId}
              onChange={(val) => setLocDichVuId(val)}
              options={tuyChonDichVu}
              ariaLabel="Lọc khoa phòng theo loại dịch vụ"
              className="w-full"
            />
          </TableFilterField>
          <TableFilterField label="Trạng thái tài khoản khoa">
            <MacSelect
              size="md"
              searchable={false}
              value={locTrangThai}
              onChange={(val) => setLocTrangThai(val as LocTrangThaiKhoa)}
              options={[...TUY_CHON_TRANG_THAI_KHOA]}
              ariaLabel="Lọc theo trạng thái sử dụng tài khoản khoa"
              className="w-full"
            />
          </TableFilterField>
        </div>
      </MobileBottomSheet>

      <TableToolbar
        wrap
        className="hidden md:block"
        search={
          <MacSearchInput
            value={tuKhoa}
            onValueChange={setTuKhoa}
            onClear={() => setTuKhoa('')}
            placeholder="Tìm khoa phòng, tài khoản, máy..."
            aria-label="Tìm theo khoa phòng, tài khoản hoặc máy đăng nhập"
          />
        }
        filter={
          <>
            {locDichVuId !== 'TAT_CA' || locTrangThai !== 'TAT_CA' || sapXep !== 'TEN' ? (
              <TableClearFilterButton
                onClick={() => {
                  setLocDichVuId('TAT_CA');
                  setLocTrangThai('TAT_CA');
                  setSapXep('TEN');
                }}
              />
            ) : null}
            <TableFilterButton
              title="Bộ lọc & sắp xếp"
              open={moLocDesktop}
              onOpenChange={setMoLocDesktop}
              activeCount={
                (locDichVuId !== 'TAT_CA' ? 1 : 0) +
                (locTrangThai !== 'TAT_CA' ? 1 : 0) +
                (sapXep !== 'TEN' ? 1 : 0)
              }
              onReset={() => {
                setLocDichVuId('TAT_CA');
                setLocTrangThai('TAT_CA');
                setSapXep('TEN');
              }}
              tuDongBocThe={false}
            >
              <TableFilterGroup title="Lọc dữ liệu">
                <TableFilterField label="Loại dịch vụ">
                  <MacSelect
                    size="md"
                    searchable={false}
                    value={locDichVuId}
                    onChange={setLocDichVuId}
                    options={tuyChonDichVu}
                    ariaLabel="Lọc khoa phòng theo loại dịch vụ"
                    className="w-full"
                  />
                </TableFilterField>
                <TableFilterField label="Trạng thái tài khoản khoa">
                  <MacSelect
                    size="md"
                    searchable={false}
                    value={locTrangThai}
                    onChange={(v) => setLocTrangThai(v as LocTrangThaiKhoa)}
                    options={[...TUY_CHON_TRANG_THAI_KHOA]}
                    ariaLabel="Lọc theo trạng thái sử dụng tài khoản khoa"
                    className="w-full"
                  />
                </TableFilterField>
              </TableFilterGroup>
              <TableFilterGroup title="Sắp xếp">
                <TableFilterField label="Thứ tự hiển thị">
                  <MacSelect
                    size="md"
                    searchable={false}
                    value={sapXep}
                    onChange={(v) => setSapXep(v as SapXepKhoa)}
                    options={[...TUY_CHON_SAP_XEP_KHOA]}
                    ariaLabel="Sắp xếp danh sách khoa phòng"
                    className="w-full"
                  />
                </TableFilterField>
              </TableFilterGroup>
            </TableFilterButton>
          </>
        }
      />

      {/* Mobile: 1 dòng tóm tắt gọn + gom thao tác Excel vào nút 3 chấm không chữ */}
      <div className="flex items-center justify-between gap-2 px-1 text-[length:var(--text-caption)] tabular-nums text-[var(--text-primary)] md:hidden">
        <span className="truncate font-medium opacity-75">
          {`${dinhDangSo(danhSachKhoa.length)} khoa phòng`}
          {sapXep !== 'TEN' ? ` · ${nhanSapXep}` : ''}
        </span>
        <div className="flex shrink-0 items-center gap-2">
          {coLoc ? (
            <button
              type="button"
              onClick={() => {
                setTuKhoa('');
                setLocDichVuId('TAT_CA');
                setLocTrangThai('TAT_CA');
              }}
              className="-my-2 inline-flex min-h-[44px] cursor-pointer items-center px-1 font-medium text-[var(--primary)] focus-visible:outline-2 focus-visible:outline-[var(--primary)]"
            >
              Đặt lại
            </button>
          ) : null}
          {onXuatExcel || (coQuyenQuanLy && onMoNhapExcel) ? (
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
                {onXuatExcel ? (
                  <DropdownMenuItem
                    disabled={dangXuatExcel}
                    onSelect={() => onXuatExcel(locDichVuId !== 'TAT_CA' ? locDichVuId : undefined)}
                  >
                    <Download className="h-4 w-4 shrink-0 text-[var(--text-primary)]" aria-hidden="true" />
                    <span>{dangXuatExcel ? 'Đang xuất Excel...' : 'Xuất Excel'}</span>
                  </DropdownMenuItem>
                ) : null}
                {coQuyenQuanLy && onMoNhapExcel ? (
                  <DropdownMenuItem onSelect={onMoNhapExcel}>
                    <Upload className="h-4 w-4 shrink-0 text-[var(--text-primary)]" aria-hidden="true" />
                    <span>Nhập Excel</span>
                  </DropdownMenuItem>
                ) : null}
              </DropdownMenuContent>
            </DropdownMenu>
          ) : null}
        </div>
      </div>

      <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-[var(--radius-mobile-card)] bg-[var(--tg-mobile-card)] shadow-[var(--tg-card-shadow)] md:-mx-4 md:-mb-8 md:rounded-none md:border-t md:border-[var(--border)] md:bg-[var(--bg-canvas)] md:shadow-none lg:-mx-6 lg:-mb-3">
        {danhSachKhoa.length === 0 ? (
          <EmptyState
            minhHoa={coLoc ? 'bo-loc/khoa-phong' : 'trang-thai/toa-nha'}
            tieuDe={coLoc ? 'Không có khoa phòng phù hợp' : 'Chưa có dữ liệu khoa phòng'}
            moTa={
              coLoc
                ? 'Thử đổi bộ lọc hoặc nhấn "Đặt lại".'
                : 'Danh sách khoa phòng của bệnh viện sẽ hiển thị tại đây khi đã được thiết lập.'
            }
            hanhDong={
              coLoc ? (
                <TableClearFilterButton
                  variant="control"
                  onClick={() => {
                    setTuKhoa('');
                    setLocDichVuId('TAT_CA');
                    setLocTrangThai('TAT_CA');
                  }}
                />
              ) : undefined
            }
            className="!rounded-none !bg-transparent !shadow-none min-h-[260px] md:min-h-[calc(100dvh-250px)] lg:min-h-0"
          />
        ) : (
          <div
            ref={ganKhungAccordion}
            className="mac-scroll-clean relative min-h-0 flex-1 divide-y divide-[var(--tg-mobile-hairline)] md:divide-[var(--border)] lg:overflow-y-auto lg:overscroll-contain"
          >
            {danhSachKhoa.map((khoa) => {
              const dangMo = Boolean(khoaMoRong[khoa.khoaKey]);
              const nhanVienHienThi =
                locDichVuId === 'TAT_CA'
                  ? khoa.nhanVienLoc
                  : khoa.nhanVienLoc.filter(
                      (nv) => layDichVuHienThiKhoaPhong(nv, locDichVuId).length > 0,
                    );

              return (
                <section
                  key={khoa.khoaKey}
                  ref={(el) => dangKyHangAccordion(khoa.khoaKey, el)}
                  className="relative overflow-hidden bg-[var(--tg-mobile-card)] md:bg-[var(--bg-canvas)]"
                >
                  <button
                    type="button"
                    aria-expanded={dangMo}
                    onClick={() => toggleKhoa(khoa.khoaKey)}
                    className={cn(
                      'relative z-[2] flex min-h-[60px] w-full cursor-pointer flex-col items-stretch gap-2 px-[var(--tg-row-px)] py-[var(--tg-row-py)] text-left transition-colors duration-[var(--duration-fast)] active:bg-[var(--tg-mobile-card-active)] sm:flex-row sm:items-center sm:justify-between sm:gap-3 md:min-h-0 md:py-3.5 lg:px-6 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)]',
                      dangMo
                        ? 'bg-[color-mix(in_srgb,var(--primary)_7%,var(--tg-mobile-card))] md:bg-[color-mix(in_srgb,var(--primary)_7%,var(--bg-canvas))] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[color-mix(in_srgb,var(--primary)_11%,var(--bg-canvas))]'
                        : 'bg-inherit [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-row-hover)]',
                    )}
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <ChevronRight
                        className={cn(
                          'h-4 w-4 shrink-0 transition-[transform,color,opacity] duration-[var(--duration-normal)] ease-[var(--ease-out)] motion-reduce:transition-none',
                          dangMo
                            ? 'rotate-90 text-[var(--primary)] opacity-100'
                            : 'text-[var(--text-primary)] opacity-50',
                        )}
                        aria-hidden="true"
                      />
                      <IconKhoaPhong
                        maKhoaPhong={khoa.maKhoaPhong}
                        tenKhoaPhong={khoa.khoaPhong}
                        size={20}
                        fallbackClassName={cn(
                          'transition-[color,opacity] duration-[var(--duration-fast)]',
                          dangMo
                            ? 'text-[var(--primary)] opacity-100'
                            : 'text-[var(--text-primary)] opacity-70',
                        )}
                      />
                      <h3
                        className={cn(
                          'min-w-0 flex-1 truncate text-[length:var(--text-label)] font-semibold transition-colors duration-[var(--duration-fast)]',
                          dangMo ? 'text-[var(--primary)]' : 'text-[var(--text-primary)]',
                        )}
                      >
                        {khoa.khoaPhong}
                      </h3>
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center justify-start gap-2 pl-[26px] text-[length:var(--text-caption)] tabular-nums sm:justify-end sm:pl-0">
                      {khoa.soQuaHan > 0 ? (
                        <TonePillBadge
                          nhan={`${dinhDangSo(khoa.soQuaHan)} quá hạn`}
                          tone="red"
                          className="tabular-nums"
                        />
                      ) : null}
                      {khoa.soSapHetHan > 0 ? (
                        <TonePillBadge
                          nhan={`${dinhDangSo(khoa.soSapHetHan)} sắp hạn`}
                          tone="yellow"
                          className="tabular-nums"
                        />
                      ) : null}
                      {khoa.soChuaThuHoi > 0 ? (
                        <TonePillBadge
                          nhan={`${dinhDangSo(khoa.soChuaThuHoi)} chưa thu hồi`}
                          tone="red"
                          className="tabular-nums"
                        />
                      ) : null}
                      <span className="hidden text-[var(--text-primary)] opacity-75 sm:inline whitespace-nowrap">
                        {dinhDangSo(khoa.soNhanVien)} nhân sự
                      </span>
                      <span
                        aria-hidden="true"
                        className="hidden h-3 w-px bg-[var(--border-strong)] sm:inline-block"
                      />
                      <span
                        className={cn(
                          'text-[var(--text-primary)] whitespace-nowrap',
                          dangMo ? 'font-semibold opacity-95' : 'font-medium opacity-80',
                        )}
                      >
                        {dinhDangSo(khoa.soDichVuLoc)} dịch vụ
                      </span>
                    </div>
                  </button>

                  <div
                    ref={(el) => dangKyNoiDungAccordion(khoa.khoaKey, el)}
                    aria-hidden={!dangMo}
                    inert={!dangMo}
                    className={cn(
                      dangMo ? 'block' : 'hidden',
                      'bg-[var(--tg-mobile-inset-bg)] px-3 py-3 md:bg-[var(--bg-canvas)] md:px-4 md:py-2 lg:px-6',
                    )}
                  >
                    {dangMo || daTungMo[khoa.khoaKey] ? (
                      <>
                        {nhanVienHienThi.length === 0 && khoa.dichVuHeThongLoc.length === 0 ? (
                      <div className="flex flex-wrap items-center justify-between gap-2 py-3 md:pl-6">
                        <p className="text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-75">
                          Chưa có nhân viên hoặc dịch vụ trong khoa
                        </p>
                        {coQuyenQuanLy && onThemDichVuKhoa ? (
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => onThemDichVuKhoa(khoa.khoaPhongId)}
                            className="min-h-[28px] px-2 text-[length:var(--text-control)] text-[var(--primary)] md:min-h-[28px]"
                          >
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Thêm dịch vụ</span>
                          </Button>
                        ) : null}
                      </div>
                    ) : null}

                    {nhanVienHienThi.length > 0 ? (
                      <div className="space-y-2.5 md:space-y-0 md:divide-y md:divide-[var(--border)]">
                        {nhanVienHienThi.map((nv) => {
                          const dichVuDangCap = layDichVuHienThiKhoaPhong(nv, locDichVuId);
                          return (
                            <div
                              key={nv.id}
                              className="flex flex-col gap-3 rounded-[var(--radius-card-sheet)] bg-[var(--tg-mobile-card)] p-3.5 md:flex-row md:items-center md:justify-between md:gap-3 md:rounded-none md:bg-transparent md:px-0 md:py-2.5 md:pl-6"
                            >
                              <div className="flex min-w-0 items-center gap-3 md:w-[230px] md:shrink-0 md:block">
                                <span
                                  aria-hidden="true"
                                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--primary-soft)] text-[var(--primary)] md:hidden"
                                >
                                  <User className="h-5 w-5" />
                                </span>
                                <div className="min-w-0 flex-1">
                                  <button
                                    type="button"
                                    onClick={() => onMoHoSoNhanVien(nv.id)}
                                    className="block max-w-full cursor-pointer truncate text-left text-[length:var(--text-body)] font-semibold leading-snug text-[var(--text-primary)] transition-colors md:text-[length:var(--text-label)] md:font-medium [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--primary)] focus-visible:outline-2 focus-visible:outline-[var(--primary)]"
                                  >
                                    {nv.hoTen}
                                  </button>
                                  <div className="mt-0.5 flex min-w-0 items-center gap-2 text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-70">
                                    <span className="shrink-0 font-mono tabular-nums">
                                      {nv.maNhanVien}
                                    </span>
                                    {nv.chucDanh || nv.trangThaiLamViec === 'DA_NGHI_VIEC' ? (
                                      <>
                                        <span
                                          aria-hidden="true"
                                          className="h-3 w-px shrink-0 bg-[var(--border-strong)]"
                                        />
                                        <span className="truncate">
                                          {[
                                            nv.chucDanh || null,
                                            nv.trangThaiLamViec === 'DA_NGHI_VIEC'
                                              ? 'Đã nghỉ việc'
                                              : null,
                                          ]
                                            .filter(Boolean)
                                            .join(' · ')}
                                        </span>
                                      </>
                                    ) : null}
                                  </div>
                                </div>
                              </div>

                              <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5">
                                {dichVuDangCap.length === 0 ? (
                                  <span className="text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-75">
                                    Chưa cấp dịch vụ
                                  </span>
                                ) : (
                                  dichVuDangCap.map(({ danhMucId, dichVu: dv }) => {
                                    const dm = danhMucMap.get(danhMucId);
                                    const tt = tinhTrangThaiDichVu(
                                      dv,
                                      ngayHienTaiIso,
                                      nguongMax,
                                    );
                                    const metaTt = THONG_TIN_TRANG_THAI_DICH_VU[tt];
                                    const tenDv = dm?.tenDichVu ?? danhMucId;
                                    const moTaTitle = `${tenDv}: ${metaTt.nhan}`;
                                    const coCanhBao = tt !== 'DANG_HOAT_DONG';
                                    const chipStyle = coCanhBao
                                      ? { backgroundColor: metaTt.bgColor }
                                      : undefined;

                                    const chipContent = (
                                      <>
                                        <IconDichVuCntt
                                          tenDichVu={tenDv}
                                          maDichVu={dm?.maDichVu}
                                          maKhoa={dm?.maKhoa}
                                          size={16}
                                        />
                                        <span className="truncate">{tenDv}</span>
                                        {coCanhBao ? (
                                          <ChamTrangThaiDichVu
                                            trangThai={tt}
                                            size="xs"
                                            className="ml-0.5"
                                          />
                                        ) : null}
                                      </>
                                    );

                                    if (!coQuyenQuanLy) {
                                      return (
                                        <span
                                          key={danhMucId}
                                          title={moTaTitle}
                                          style={chipStyle}
                                          className={cn(
                                            'inline-flex min-h-[32px] max-w-full items-center gap-1.5 rounded-full px-3 py-1 text-[length:var(--text-caption)] font-medium text-[var(--text-primary)]',
                                            !coCanhBao && 'bg-[var(--bg-subtle)]',
                                          )}
                                        >
                                          {chipContent}
                                        </span>
                                      );
                                    }

                                    return (
                                      <button
                                        key={danhMucId}
                                        type="button"
                                        onClick={() => onSuaDichVuNhanVien(nv.id, danhMucId)}
                                        title={moTaTitle}
                                        style={chipStyle}
                                        className={cn(
                                          'inline-flex min-h-[32px] max-w-full cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-[length:var(--text-caption)] font-medium text-[var(--text-primary)] transition-colors focus-visible:outline-2 focus-visible:outline-[var(--primary)]',
                                          !coCanhBao &&
                                            'bg-[var(--bg-subtle)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle-hover)]',
                                        )}
                                      >
                                        {chipContent}
                                      </button>
                                    );
                                  })
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ) : null}

                    {khoa.dichVuHeThongLoc.length > 0 ? (
                      <div
                        className={cn(
                          'pt-3 md:py-4 md:pl-[26px]',
                          nhanVienHienThi.length > 0 &&
                            'mt-3 border-t border-[var(--tg-mobile-hairline)] md:mt-0 md:border-[var(--border)]',
                        )}
                      >
                        <div className="mb-3.5 flex items-center justify-between gap-2.5">
                          <div className="flex min-w-0 flex-wrap items-center gap-2">
                            <h4 className="text-[length:var(--text-subheading)] font-semibold leading-snug text-[var(--text-primary)]">
                              Tài khoản dùng chung
                            </h4>
                            {khoa.soHeThongDangDung > 0 ? (
                              <TonePillBadge
                                nhan={`${dinhDangSo(khoa.soHeThongDangDung)}/${dinhDangSo(khoa.dichVuHeThongLoc.length)} đang dùng`}
                                tone="green"
                                hienCham={false}
                                className="tabular-nums"
                              />
                            ) : (
                              <NhanTrangThaiDichVu
                                nhan={`${dinhDangSo(khoa.soHeThongDangDung)}/${dinhDangSo(khoa.dichVuHeThongLoc.length)} đang dùng`}
                                kieu="pill"
                                dotColor={THONG_TIN_TRANG_THAI_DICH_VU.CHUA_CAP.dotColor}
                                bgColor={THONG_TIN_TRANG_THAI_DICH_VU.CHUA_CAP.bgColor}
                                textColor={THONG_TIN_TRANG_THAI_DICH_VU.CHUA_CAP.textColor}
                                hienCham={false}
                                className="tabular-nums opacity-75"
                              />
                            )}
                          </div>
                          {coQuyenQuanLy && onThemDichVuKhoa ? (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => onThemDichVuKhoa(khoa.khoaPhongId)}
                              className="shrink-0"
                            >
                              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Thêm</span>
                            </Button>
                          ) : null}
                        </div>

                        {/* Bảng Desktop (>= md) nền trắng sạch 5 cột: Tài khoản · Dịch vụ · Gói · Trạng thái · Thao tác */}
                        {!isMobile ? (
                        <div className="hidden overflow-x-auto md:block">
                          <table className="w-full table-fixed border-collapse bg-[var(--bg-canvas)] text-[length:var(--text-label)]">
                            <thead>
                              <tr className="text-left text-[length:var(--text-caption)] font-medium text-[var(--text-primary)]">
                                <th
                                  scope="col"
                                  className={cn(
                                    'pb-2.5 pt-1 pr-3 font-medium opacity-75',
                                    coQuyenQuanLy ? 'w-[26%] lg:w-[27%]' : 'w-[32%] lg:w-[34%]',
                                  )}
                                >
                                  Tài khoản
                                </th>
                                <th
                                  scope="col"
                                  className="w-[18%] lg:w-[19%] pb-2.5 pt-1 pr-3 font-medium opacity-75"
                                >
                                  Dịch vụ
                                </th>
                                <th
                                  scope="col"
                                  className={cn(
                                    'pb-2.5 pt-1 pr-5 font-medium opacity-75',
                                    coQuyenQuanLy ? 'w-[26%] lg:w-[26%]' : 'w-[33%] lg:w-[30%]',
                                  )}
                                >
                                  Gói
                                </th>
                                <th
                                  scope="col"
                                  className="w-[16%] min-w-[136px] pb-2.5 pt-1 pr-3 font-medium opacity-75"
                                >
                                  Trạng thái
                                </th>
                                {coQuyenQuanLy ? (
                                  <th
                                    scope="col"
                                    className="w-[116px] pb-2.5 pt-1 pl-2 pr-1 text-center font-medium opacity-75"
                                  >
                                    Thao tác
                                  </th>
                                ) : null}
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-[var(--border)]">
                              {khoa.dichVuHeThongLoc.map((ht) => {
                                const danhMucId = layDanhMucIdHeThong(ht);
                                const dm = danhMucMap.get(danhMucId);
                                const soNgay = tinhSoNgayConLai(ht.ngayHetHan, ngayHienTaiIso);
                                const muc =
                                  ht.daKichHoat && soNgay !== null
                                    ? tinhMucCanhBaoHan(soNgay, cauHinhNhacHan)
                                    : null;
                                const mayDangNhap = layMayDangNhap(ht);
                                const goiDayDu = layGoiBanQuyen(ht, dm);
                                const goiNgan = rutGonGoiBanQuyen(goiDayDu);
                                const ngayHetHanText = ht.ngayHetHan ? dinhDangNgayIso(ht.ngayHetHan) : '';
                                const coCanhBaoHan = Boolean(muc && muc.mocId !== 'con-han');
                                const ghiChuClean =
                                  ht.ghiChu && ht.ghiChu.trim().toLowerCase() !== mayDangNhap.toLowerCase()
                                    ? ht.ghiChu.trim()
                                    : '';
                                const tooltipGoi = [
                                  goiDayDu || null,
                                  mayDangNhap || null,
                                  ngayHetHanText ? `Hết hạn ${ngayHetHanText}` : null,
                                  ghiChuClean || null,
                                ]
                                  .filter(Boolean)
                                  .join(' · ');
                                const nhanChinhGoi =
                                  goiNgan || mayDangNhap || ghiChuClean || ngayHetHanText || '';
                                const hienMayPhu = Boolean(goiNgan && mayDangNhap);
                                const hienHanPhu = Boolean(
                                  ngayHetHanText &&
                                    nhanChinhGoi !== ngayHetHanText &&
                                    (!hienMayPhu || coCanhBaoHan),
                                );

                                return (
                                  <tr
                                    key={ht.id}
                                    className="transition-colors [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-row-hover)]"
                                  >
                                    <td className="py-3.5 pr-3 align-middle">
                                      <span
                                        title={ht.thongTinQuanLy}
                                        className="block truncate font-semibold text-[var(--text-primary)]"
                                      >
                                        {ht.thongTinQuanLy || ht.tenDoiTuong}
                                      </span>
                                    </td>
                                    <td className="py-3.5 pr-3 align-middle">
                                      {dm ? (
                                        <div className="flex min-w-0 items-center gap-2">
                                          <IconDichVuCntt
                                            tenDichVu={dm.tenDichVu}
                                            maDichVu={dm.maDichVu}
                                            maKhoa={dm.maKhoa}
                                            size={20}
                                          />
                                          <span className="min-w-0 truncate text-[var(--text-primary)]">
                                            {dm.tenDichVu}
                                          </span>
                                        </div>
                                      ) : (
                                        <span className="block truncate text-[var(--text-primary)]">—</span>
                                      )}
                                    </td>
                                    <td className="overflow-hidden py-3.5 pr-5 align-middle">
                                      <div
                                        title={tooltipGoi || undefined}
                                        className="flex min-w-0 items-center text-[var(--text-primary)]"
                                      >
                                        <span
                                          className={cn(
                                            'min-w-0 truncate',
                                            nhanChinhGoi === ngayHetHanText &&
                                              'shrink-0 tabular-nums whitespace-nowrap',
                                          )}
                                        >
                                          {nhanChinhGoi || '—'}
                                        </span>
                                        {hienMayPhu ? (
                                          <span className="inline-flex shrink-0 items-center">
                                            <span
                                              aria-hidden="true"
                                              className="mx-2 h-3.5 w-px shrink-0 bg-[var(--border-strong)]"
                                            />
                                            <span className="shrink-0 font-mono text-[length:var(--text-label)] whitespace-nowrap opacity-75">
                                              {mayDangNhap}
                                            </span>
                                          </span>
                                        ) : null}
                                        {hienHanPhu ? (
                                          <span
                                            className={cn(
                                              'shrink-0 items-center',
                                              hienMayPhu ? 'hidden xl:inline-flex' : 'inline-flex',
                                            )}
                                          >
                                            <span
                                              aria-hidden="true"
                                              className="mx-2 h-3.5 w-px shrink-0 bg-[var(--border-strong)]"
                                            />
                                            <span className="shrink-0 text-[length:var(--text-label)] tabular-nums whitespace-nowrap opacity-75">
                                              {ngayHetHanText}
                                            </span>
                                          </span>
                                        ) : null}
                                      </div>
                                    </td>
                                    <td className="whitespace-nowrap py-3.5 pr-3 align-middle">
                                      <TrangThaiTaiKhoanKhoaBadge
                                        daKichHoat={ht.daKichHoat}
                                        mucCanhBao={muc}
                                      />
                                    </td>
                                    {coQuyenQuanLy ? (
                                      <td className="py-2 pl-2 pr-0 text-center align-middle">
                                        <div className="inline-flex items-center justify-center gap-0.5">
                                          {onDoiTrangThaiDichVuHeThong ? (
                                            <TableActionIconButton
                                              tooltip={
                                                ht.daKichHoat
                                                  ? 'Chuyển sang còn trống'
                                                  : 'Đánh dấu đang sử dụng'
                                              }
                                              nhan={
                                                ht.daKichHoat
                                                  ? `Chuyển ${ht.thongTinQuanLy} sang còn trống`
                                                  : `Đánh dấu ${ht.thongTinQuanLy} đang sử dụng`
                                              }
                                              className={
                                                !ht.daKichHoat
                                                  ? 'text-[var(--primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--primary-soft)] [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--primary)]'
                                                  : undefined
                                              }
                                              icon={
                                                ht.daKichHoat ? (
                                                  <Pause className="h-4 w-4" aria-hidden="true" />
                                                ) : (
                                                  <Play className="h-4 w-4" aria-hidden="true" />
                                                )
                                              }
                                              onClick={() => onDoiTrangThaiDichVuHeThong(ht)}
                                            />
                                          ) : null}
                                          {onSuaDichVuHeThong ? (
                                            <TableActionIconButton
                                              tooltip="Chỉnh sửa"
                                              nhan={`Chỉnh sửa ${ht.thongTinQuanLy}`}
                                              icon={<Edit className="h-4 w-4" aria-hidden="true" />}
                                              onClick={() => onSuaDichVuHeThong(ht)}
                                            />
                                          ) : null}
                                          {onXoaDichVuHeThong ? (
                                            <TableActionIconButton
                                              tooltip="Xóa"
                                              nhan={`Xóa ${ht.thongTinQuanLy}`}
                                              tone="danger"
                                              icon={<Trash2 className="h-4 w-4" aria-hidden="true" />}
                                              onClick={() => onXoaDichVuHeThong(ht)}
                                            />
                                          ) : null}
                                        </div>
                                      </td>
                                    ) : null}
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                        ) : (
                        /* Danh sách xếp dọc gọn cho Mobile (< md) — thẻ trắng nổi tách bạch trên nền phụ */
                        <div className="overflow-hidden rounded-[var(--radius-card-sheet)] bg-[var(--tg-mobile-card)] md:hidden">
                          <div className="divide-y divide-[var(--tg-mobile-hairline)]">
                            {khoa.dichVuHeThongLoc.map((ht) => {
                              const danhMucId = layDanhMucIdHeThong(ht);
                              const dm = danhMucMap.get(danhMucId);
                              const soNgay = tinhSoNgayConLai(ht.ngayHetHan, ngayHienTaiIso);
                              const muc =
                                ht.daKichHoat && soNgay !== null
                                  ? tinhMucCanhBaoHan(soNgay, cauHinhNhacHan)
                                  : null;
                              const mayDangNhap = layMayDangNhap(ht);
                              const goiDayDu = layGoiBanQuyen(ht, dm);
                              const goiNgan = rutGonGoiBanQuyen(goiDayDu);

                              return (
                                <div key={ht.id} className="flex flex-col gap-2 px-3.5 py-3">
                                  <div className="min-w-0">
                                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                                      <span
                                        title={ht.thongTinQuanLy}
                                        className="truncate text-[length:var(--text-label)] font-semibold text-[var(--text-primary)]"
                                      >
                                        {ht.thongTinQuanLy || ht.tenDoiTuong}
                                      </span>
                                      {dm ? (
                                        <span className="shrink-0 text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-75">
                                          {dm.tenDichVu}
                                        </span>
                                      ) : null}
                                    </div>

                                    <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-75">
                                      {mayDangNhap ? (
                                        <span className="inline-flex items-center gap-1 font-medium text-[var(--text-primary)]">
                                          <Monitor className="h-3.5 w-3.5 shrink-0 opacity-70" aria-hidden="true" />
                                          <span className="font-mono">{mayDangNhap}</span>
                                        </span>
                                      ) : null}
                                      {goiNgan ? (
                                        <span title={goiDayDu} className="truncate">
                                          {goiNgan}
                                        </span>
                                      ) : null}
                                      {ht.ngayHetHan ? (
                                        <span className="tabular-nums">
                                          Hết hạn {dinhDangNgayIso(ht.ngayHetHan)}
                                        </span>
                                      ) : null}
                                      {ht.ghiChu ? (
                                        <span title={ht.ghiChu} className="truncate">
                                          {ht.ghiChu}
                                        </span>
                                      ) : null}
                                    </div>
                                  </div>

                                  <div className="flex items-center justify-between gap-2">
                                    <TrangThaiTaiKhoanKhoaBadge
                                      daKichHoat={ht.daKichHoat}
                                      mucCanhBao={muc}
                                    />

                                    {coQuyenQuanLy ? (
                                      <div className="flex items-center gap-0.5">
                                        {onDoiTrangThaiDichVuHeThong ? (
                                          <TableActionIconButton
                                            tooltip={
                                              ht.daKichHoat
                                                ? 'Chuyển sang còn trống'
                                                : 'Đánh dấu đang sử dụng'
                                            }
                                            nhan={
                                              ht.daKichHoat
                                                ? `Chuyển ${ht.thongTinQuanLy} sang còn trống`
                                                : `Đánh dấu ${ht.thongTinQuanLy} đang sử dụng`
                                            }
                                            className={
                                              !ht.daKichHoat
                                                ? 'text-[var(--primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--primary-soft)] [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--primary)]'
                                                : undefined
                                            }
                                            icon={
                                              ht.daKichHoat ? (
                                                <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                                              ) : (
                                                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                                              )
                                            }
                                            onClick={() => onDoiTrangThaiDichVuHeThong(ht)}
                                          />
                                        ) : null}
                                        {onSuaDichVuHeThong ? (
                                          <TableActionIconButton
                                            tooltip="Chỉnh sửa"
                                            nhan={`Chỉnh sửa ${ht.thongTinQuanLy}`}
                                            icon={<Edit className="h-3.5 w-3.5" aria-hidden="true" />}
                                            onClick={() => onSuaDichVuHeThong(ht)}
                                          />
                                        ) : null}
                                        {onXoaDichVuHeThong ? (
                                          <TableActionIconButton
                                            tooltip="Xóa"
                                            nhan={`Xóa ${ht.thongTinQuanLy}`}
                                            tone="danger"
                                            icon={<Trash2 className="h-3.5 w-3.5" aria-hidden="true" />}
                                            onClick={() => onXoaDichVuHeThong(ht)}
                                          />
                                        ) : null}
                                      </div>
                                    ) : null}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                        )}
                      </div>
                    ) : null}
                      </>
                    ) : null}
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
});

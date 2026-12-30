'use client';

import { memo, useMemo, useState } from 'react';
import { IconDichVuCntt } from '@/components/dich-vu-cntt/icon-dich-vu-cntt';
import {
  ChamMauTrangThai,
  TonePillBadge,
  TrangThaiDichVuBadge,
} from '@/components/dich-vu-cntt/trang-thai-dich-vu-badge';
import {
  Edit,
  Filter,
  Loader2,
  Search,
} from '@/components/icons/qltsbv-icons';
import {
  MobileTopPillActions,
  MobileTopPillButton,
  useMobileHeaderSearch,
} from '@/components/layout/mobile-header-slot';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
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
import { EmptyState } from '@/components/ui/empty-error-state';
import { MacSearchInput } from '@/components/ui/mac-search-input';
import { MacSelect } from '@/components/ui/mac-select';
import { MobileBottomSheet } from '@/components/ui/mobile-bottom-sheet';
import { MacSwitchRow } from '@/components/ui/switch';
import {
  TableClearFilterButton,
  TableFilterButton,
  TableFilterField,
  TableToolbar,
} from '@/components/ui/table-toolbar';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { useIsMobile } from '@/hooks/use-mobile-viewport';
import { boDauTiengViet, khopTimKiemNhanVien } from '@/lib/dich-vu-cntt/cccd-qr';
import {
  THONG_TIN_TRANG_THAI_DICH_VU,
  dinhDangNgayIso,
  layNguongCanhBaoLonNhat,
  taoDichVuNhanVienTrong,
  tinhMucCanhBaoHan,
  tinhSoNgayConLai,
  tinhTrangThaiDichVu,
  tomTatTruongTuyChinh,
  type CauHinhNhacHan,
  type DichVuNhanVien,
  type DinhNghiaDichVu,
  type KhoaPhongNode,
  type NhanVienDichVu,
} from '@/lib/dich-vu-cntt/types';
import { dinhDangSo } from '@/lib/format';
import { cn } from '@/lib/utils';

type LocTrangThaiMaTran =
  | 'TAT_CA'
  | 'DANG_LAM_VIEC'
  | 'CHUA_CO_DICH_VU'
  | 'DA_NGHI_VIEC';

const TUY_CHON_TRANG_THAI_MA_TRAN: Array<{
  value: LocTrangThaiMaTran;
  label: string;
  triggerLabel?: string;
}> = [
  { value: 'TAT_CA', label: 'Tất cả', triggerLabel: 'Trạng thái' },
  { value: 'DANG_LAM_VIEC', label: 'Đang làm việc' },
  { value: 'CHUA_CO_DICH_VU', label: 'Chưa cấp dịch vụ' },
  { value: 'DA_NGHI_VIEC', label: 'Đã nghỉ việc' },
];

const KICH_THUOC_TRANG_MAC_DINH = 25;
const TUY_CHON_KICH_THUOC_TRANG = [25, 50, 100] as const;

export interface MaTranDichVuPanelProps {
  nhanVienList: ReadonlyArray<NhanVienDichVu>;
  khoaPhongList: ReadonlyArray<Pick<KhoaPhongNode, 'id' | 'maKhoaPhong' | 'tenKhoaPhong'>>;
  danhMucDichVu: ReadonlyArray<DinhNghiaDichVu>;
  danhMucMap: ReadonlyMap<string, DinhNghiaDichVu>;
  cauHinhNhacHan: CauHinhNhacHan;
  ngayHienTaiIso: string;
  coQuyenQuanLy: boolean;
  dangHienThiMobile?: boolean;
  dichVuDangTickKeys: ReadonlySet<string>;
  onTickNhanhDichVu: (
    nv: NhanVienDichVu,
    dm: DinhNghiaDichVu,
    dv: DichVuNhanVien,
    nextChecked: boolean,
  ) => void;
  onMoHoSoNhanVien: (nhanVienId: string) => void;
  onSuaDichVuNhanVien: (nhanVienId: string, dichVuId: string) => void;
}

function tinhThongTinTrangThaiOMaTran(
  nv: NhanVienDichVu,
  dv: DichVuNhanVien,
  ngayHienTaiIso: string,
  cauHinhNhacHan: CauHinhNhacHan,
  nguongCanhBaoMax: number,
): {
  nhanTrangThai: string;
  dotColor: string | null;
  coCanhBao: boolean;
} {
  const daCap = Boolean(dv.daCap);
  const daNghiViec = nv.trangThaiLamViec === 'DA_NGHI_VIEC';
  const daThuHoi = dv.tinhTrangThuHoi === 'DA_THU_HOI';

  if (daNghiViec && daCap) {
    if (daThuHoi) {
      return {
        nhanTrangThai: 'Đã thu hồi',
        dotColor: null,
        coCanhBao: false,
      };
    }
    if (dv.tinhTrangThuHoi === 'DANG_THU_HOI') {
      return {
        nhanTrangThai: 'Đang thu hồi',
        dotColor: THONG_TIN_TRANG_THAI_DICH_VU.CHUA_KICH_HOAT.dotColor,
        coCanhBao: true,
      };
    }
    return {
      nhanTrangThai: 'Chưa thu hồi',
      dotColor: THONG_TIN_TRANG_THAI_DICH_VU.DA_HET_HAN.dotColor,
      coCanhBao: true,
    };
  }

  const trangThai = tinhTrangThaiDichVu(dv, ngayHienTaiIso, nguongCanhBaoMax);
  const metaTrangThai = THONG_TIN_TRANG_THAI_DICH_VU[trangThai];

  if (!daCap) {
    return {
      nhanTrangThai: metaTrangThai.nhanNgan,
      dotColor: null,
      coCanhBao: false,
    };
  }

  if (trangThai === 'CHUA_KICH_HOAT') {
    return {
      nhanTrangThai: metaTrangThai.nhan,
      dotColor: metaTrangThai.dotColor,
      coCanhBao: true,
    };
  }

  const soNgay = dv.ngayHetHan ? tinhSoNgayConLai(dv.ngayHetHan, ngayHienTaiIso) : null;
  if (dv.daKichHoat && !daThuHoi && soNgay !== null && soNgay <= nguongCanhBaoMax) {
    const mucHan = tinhMucCanhBaoHan(soNgay, cauHinhNhacHan);
    return {
      nhanTrangThai: mucHan.nhan,
      dotColor: mucHan.dotColor,
      coCanhBao: true,
    };
  }

  return {
    nhanTrangThai: metaTrangThai.nhanNgan,
    dotColor: null,
    coCanhBao: false,
  };
}

export const MaTranDichVuPanel = memo(function MaTranDichVuPanel({
  nhanVienList,
  khoaPhongList,
  danhMucDichVu,
  danhMucMap,
  cauHinhNhacHan,
  ngayHienTaiIso,
  coQuyenQuanLy,
  dangHienThiMobile = false,
  dichVuDangTickKeys,
  onTickNhanhDichVu,
  onMoHoSoNhanVien,
  onSuaDichVuNhanVien,
}: MaTranDichVuPanelProps) {
  const isMobile = useIsMobile();
  const [tuKhoa, setTuKhoa] = useState('');
  const [locKhoaPhong, setLocKhoaPhong] = useState('TAT_CA');
  const [locTrangThai, setLocTrangThai] = useState<LocTrangThaiMaTran>('TAT_CA');
  const [hienTatCaDichVu, setHienTatCaDichVu] = useState(false);
  const [trang, setTrang] = useState(1);
  const [kichThuocTrang, setKichThuocTrang] = useState<number>(KICH_THUOC_TRANG_MAC_DINH);
  const [moLocDesktop, setMoLocDesktop] = useState(false);
  const [moLocMobile, setMoLocMobile] = useState(false);
  const [nhanVienMobileId, setNhanVienMobileId] = useState('');

  const nguongCanhBaoMax = useMemo(
    () => layNguongCanhBaoLonNhat(cauHinhNhacHan),
    [cauHinhNhacHan],
  );

  // Tập dịch vụ đã có ít nhất 1 nhân viên được cấp (kể cả nhóm Đơn vị / hệ thống như Dịch vụ khác)
  const dichVuDaCapIds = useMemo(() => {
    const set = new Set<string>();
    for (const nv of nhanVienList) {
      for (const [dvId, dv] of Object.entries(nv.dichVu)) {
        if (dv?.daCap) set.add(dv.danhMucDichVuId || dvId);
      }
    }
    return set;
  }, [nhanVienList]);

  const coDichVuMoRong = useMemo(
    () => danhMucDichVu.some((dm) => dm.dangSuDung && dm.phamVi !== 'CA_NHAN'),
    [danhMucDichVu],
  );

  // Đồng bộ động theo dữ liệu thực: luôn hiện dịch vụ Theo nhân viên đang dùng + tự động thêm cột
  // dịch vụ Đơn vị / hệ thống đã có nhân viên được cấp; bật "Hiện tất cả dịch vụ" trong Bộ lọc để xem đủ danh mục.
  const danhMucCot = useMemo(
    () =>
      danhMucDichVu.filter(
        (dm) =>
          (dm.dangSuDung && (hienTatCaDichVu || dm.phamVi === 'CA_NHAN')) ||
          dichVuDaCapIds.has(dm.id),
      ),
    [danhMucDichVu, dichVuDaCapIds, hienTatCaDichVu],
  );

  const tuyChonKhoaPhong = useMemo(() => {
    const seen = new Map<string, string>();
    for (const kp of khoaPhongList) {
      const ten = kp.tenKhoaPhong.trim();
      if (!ten) continue;
      const norm = boDauTiengViet(ten);
      if (!seen.has(norm)) seen.set(norm, ten);
    }
    for (const nv of nhanVienList) {
      const ten = nv.khoaPhong.trim();
      if (!ten) continue;
      const norm = boDauTiengViet(ten);
      if (!seen.has(norm)) seen.set(norm, ten);
    }
    const sorted = Array.from(seen.values()).sort((a, b) => a.localeCompare(b, 'vi'));
    return [
      { value: 'TAT_CA', label: 'Tất cả', triggerLabel: 'Khoa phòng' },
      ...sorted.map((ten) => ({ value: ten, label: ten })),
    ];
  }, [khoaPhongList, nhanVienList]);

  const nhanVienLoc = useMemo(() => {
    const coTuKhoa = tuKhoa.trim().length > 0;
    const khoaLocNorm = locKhoaPhong !== 'TAT_CA' ? boDauTiengViet(locKhoaPhong) : '';

    return nhanVienList.filter((nv) => {
      if (khoaLocNorm && boDauTiengViet(nv.khoaPhong) !== khoaLocNorm) {
        return false;
      }
      if (locTrangThai === 'DANG_LAM_VIEC' && nv.trangThaiLamViec !== 'DANG_LAM_VIEC') {
        return false;
      }
      if (locTrangThai === 'DA_NGHI_VIEC' && nv.trangThaiLamViec !== 'DA_NGHI_VIEC') {
        return false;
      }
      if (locTrangThai === 'CHUA_CO_DICH_VU') {
        const daCapBatKy = danhMucCot.some((dm) => Boolean(nv.dichVu[dm.id]?.daCap));
        if (daCapBatKy) return false;
      }
      if (coTuKhoa) {
        const kq = khopTimKiemNhanVien(nv, tuKhoa, { danhMucMap });
        if (!kq.khop) return false;
      }
      return true;
    });
  }, [nhanVienList, tuKhoa, locKhoaPhong, locTrangThai, danhMucCot, danhMucMap]);

  // Thống kê tổng quan từng cột dịch vụ trên tập nhân viên đang lọc
  const thongKeCot = useMemo(() => {
    const counts = new Map<string, number>();
    for (const dm of danhMucCot) {
      let soDaCap = 0;
      for (const nv of nhanVienLoc) {
        if (nv.dichVu[dm.id]?.daCap) soDaCap += 1;
      }
      counts.set(dm.id, soDaCap);
    }
    return counts;
  }, [danhMucCot, nhanVienLoc]);

  const tongTrang = Math.max(1, Math.ceil(nhanVienLoc.length / kichThuocTrang));
  const trangHieuLuc = Math.min(trang, tongTrang);

  const nhanVienTrangHienTai = useMemo(() => {
    const start = (trangHieuLuc - 1) * kichThuocTrang;
    return nhanVienLoc.slice(start, start + kichThuocTrang);
  }, [nhanVienLoc, trangHieuLuc, kichThuocTrang]);

  const coBoLoc =
    locKhoaPhong !== 'TAT_CA' || locTrangThai !== 'TAT_CA' || hienTatCaDichVu;
  const soBoLoc =
    (locKhoaPhong !== 'TAT_CA' ? 1 : 0) +
    (locTrangThai !== 'TAT_CA' ? 1 : 0) +
    (hienTatCaDichVu ? 1 : 0);

  const datLaiBoLoc = () => {
    setTuKhoa('');
    setLocKhoaPhong('TAT_CA');
    setLocTrangThai('TAT_CA');
    setHienTatCaDichVu(false);
    setTrang(1);
  };

  const { openSearch: moTimKiemHeader } = useMobileHeaderSearch(
    dangHienThiMobile
      ? {
          value: tuKhoa,
          placeholder: 'Tìm tên, khoa phòng, dịch vụ...',
          ariaLabel: 'Tìm nhân viên, khoa phòng hoặc dịch vụ',
          onValueChange: (val) => {
            setTuKhoa(val);
            setTrang(1);
          },
          onClear: () => {
            setTuKhoa('');
            setTrang(1);
          },
        }
      : null,
  );

  // Nhân viên đang chọn trên giao diện Mobile (< 768px)
  const nhanVienMobileDangXem = useMemo(() => {
    if (nhanVienLoc.length === 0) return null;
    if (nhanVienMobileId) {
      const khop = nhanVienLoc.find((n) => n.id === nhanVienMobileId);
      if (khop) return khop;
    }
    return nhanVienLoc[0] ?? null;
  }, [nhanVienLoc, nhanVienMobileId]);

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3">
      {dangHienThiMobile ? (
        <MobileTopPillActions>
          <MobileTopPillButton ariaLabel="Tìm kiếm nhân viên" onClick={moTimKiemHeader}>
            <Search className="h-[19px] w-[19px]" aria-hidden="true" />
          </MobileTopPillButton>
          <MobileTopPillButton
            ariaLabel="Bộ lọc"
            active={moLocMobile || soBoLoc > 0}
            badgeCount={soBoLoc}
            onClick={() => setMoLocMobile(true)}
          >
            <Filter filled={soBoLoc > 0} className="h-[19px] w-[19px]" aria-hidden="true" />
          </MobileTopPillButton>
        </MobileTopPillActions>
      ) : null}

      <MobileBottomSheet
        open={dangHienThiMobile && isMobile && moLocMobile}
        onOpenChange={setMoLocMobile}
        title="Bộ lọc"
        headerExtra={
          coBoLoc ? (
            <button
              type="button"
              onClick={() => {
                setLocKhoaPhong('TAT_CA');
                setLocTrangThai('TAT_CA');
                setHienTatCaDichVu(false);
                setTrang(1);
              }}
              className="inline-flex min-h-[36px] cursor-pointer items-center rounded-full px-2.5 text-[length:var(--text-caption)] font-medium text-[var(--error)] transition-colors active:bg-[var(--error-soft)]"
            >
              Đặt lại
            </button>
          ) : null
        }
        footer={
          <Button
            type="button"
            variant="primary"
            size="lg"
            className="w-full"
            onClick={() => setMoLocMobile(false)}
          >
            Áp dụng
          </Button>
        }
      >
        <div className="space-y-3.5 py-2">
          <TableFilterField label="Khoa phòng">
            <MacSelect
              size="md"
              value={locKhoaPhong}
              onChange={(val) => {
                setLocKhoaPhong(val);
                setTrang(1);
              }}
              options={tuyChonKhoaPhong}
              ariaLabel="Lọc theo khoa phòng"
              className="w-full"
            />
          </TableFilterField>
          <TableFilterField label="Trạng thái">
            <MacSelect
              size="md"
              searchable={false}
              value={locTrangThai}
              onChange={(val) => {
                setLocTrangThai(val as LocTrangThaiMaTran);
                setTrang(1);
              }}
              options={TUY_CHON_TRANG_THAI_MA_TRAN}
              ariaLabel="Lọc theo trạng thái nhân viên"
              className="w-full"
            />
          </TableFilterField>
          {coDichVuMoRong ? (
            <div className="border-t border-[var(--border)] pt-2">
              <MacSwitchRow
                label="Hiện tất cả dịch vụ"
                checked={hienTatCaDichVu}
                onToggle={() => setHienTatCaDichVu((prev) => !prev)}
                className="-mx-2.5 w-[calc(100%+20px)]"
              />
            </div>
          ) : null}
        </div>
      </MobileBottomSheet>

      {/* Thanh công cụ Desktop (>= 768px) đồng bộ 1:1 với các tab Dịch vụ CNTT & Phân quyền */}
      <TableToolbar
        className="hidden md:block"
        search={
          <MacSearchInput
            value={tuKhoa}
            onValueChange={(val) => {
              setTuKhoa(val);
              setTrang(1);
            }}
            onClear={() => {
              setTuKhoa('');
              setTrang(1);
            }}
            placeholder="Tìm tên, khoa phòng, dịch vụ..."
            aria-label="Tìm nhân viên, khoa phòng hoặc dịch vụ"
            className="min-w-0 flex-1 sm:flex-none"
          />
        }
        filter={
          <>
            {coBoLoc ? (
              <TableClearFilterButton
                onClick={() => {
                  setLocKhoaPhong('TAT_CA');
                  setLocTrangThai('TAT_CA');
                  setHienTatCaDichVu(false);
                  setTrang(1);
                }}
              />
            ) : null}
            <TableFilterButton
              title="Bộ lọc"
              mobileTitle="Bộ lọc"
              open={moLocDesktop}
              onOpenChange={setMoLocDesktop}
              activeCount={soBoLoc}
              onReset={() => {
                setLocKhoaPhong('TAT_CA');
                setLocTrangThai('TAT_CA');
                setHienTatCaDichVu(false);
                setTrang(1);
              }}
            >
              <TableFilterField label="Khoa phòng">
                <MacSelect
                  size="md"
                  value={locKhoaPhong}
                  onChange={(val) => {
                    setLocKhoaPhong(val);
                    setTrang(1);
                  }}
                  options={tuyChonKhoaPhong}
                  ariaLabel="Lọc theo khoa phòng"
                  className="w-full"
                />
              </TableFilterField>
              <TableFilterField label="Trạng thái">
                <MacSelect
                  size="md"
                  searchable={false}
                  value={locTrangThai}
                  onChange={(val) => {
                    setLocTrangThai(val as LocTrangThaiMaTran);
                    setTrang(1);
                  }}
                  options={TUY_CHON_TRANG_THAI_MA_TRAN}
                  ariaLabel="Lọc theo trạng thái nhân viên"
                  className="w-full"
                />
              </TableFilterField>
              {coDichVuMoRong ? (
                <div className="border-t border-[var(--border)] pt-2">
                  <MacSwitchRow
                    label="Hiện tất cả dịch vụ"
                    checked={hienTatCaDichVu}
                    onToggle={() => setHienTatCaDichVu((prev) => !prev)}
                    className="-mx-2.5 w-[calc(100%+20px)]"
                  />
                </div>
              ) : null}
            </TableFilterButton>
          </>
        }
      />

      {danhMucCot.length === 0 ? (
        <EmptyState
          minhHoa="bo-loc/phan-quyen"
          tieuDe="Chưa có dịch vụ theo nhân viên"
          moTa='Bật hoặc thêm dịch vụ áp dụng theo nhân viên ở tab "Danh mục" để đánh dấu tại đây.'
        />
      ) : nhanVienLoc.length === 0 ? (
        <EmptyState
          minhHoa={nhanVienList.length === 0 ? 'trang-thai/nguoi-dung' : 'bo-loc/nhan-vien'}
          tieuDe={
            nhanVienList.length === 0
              ? 'Chưa có hồ sơ nhân viên'
              : 'Không tìm thấy nhân viên'
          }
          moTa={
            nhanVienList.length === 0
              ? 'Thêm nhân viên để bắt đầu theo dõi dịch vụ.'
              : 'Thử đổi từ khóa hoặc nhấn "Đặt lại".'
          }
          hanhDong={
            coBoLoc || tuKhoa.trim() ? (
              <TableClearFilterButton variant="control" onClick={datLaiBoLoc} />
            ) : undefined
          }
        />
      ) : (
        <>
          {/* Desktop (>= 768px): Bảng Ma trận chuẩn NocoDataGrid đồng bộ Phân quyền & Dịch vụ CNTT */}
          <DataTableCard className="hidden min-h-0 md:flex md:flex-1 md:flex-col">
            <DataTableScroll className="max-h-[calc(100dvh-235px)] min-h-0 flex-1 lg:max-h-none">
              <DataTable>
                <DataTableHead>
                  <tr>
                    <DataTableTh
                      data-pin-edge="left"
                      className="md:sticky md:left-0 md:z-20 w-[252px] min-w-[220px] max-w-[268px] pl-4 pr-3 lg:pl-6 lg:pr-4 md:bg-[var(--noco-grid-header-bg)]"
                    >
                      Nhân viên
                    </DataTableTh>
                    {danhMucCot.map((dm) => {
                      const soDaCap = thongKeCot.get(dm.id) ?? 0;
                      const tongNv = nhanVienLoc.length;
                      return (
                        <DataTableTh
                          key={dm.id}
                          icon={false}
                          className="min-w-[112px] max-w-[184px] text-center"
                        >
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <span
                                className={cn(
                                  'inline-flex max-w-full items-center justify-center gap-1.5 align-middle',
                                  !dm.dangSuDung && 'opacity-65',
                                )}
                              >
                                <IconDichVuCntt
                                  tenDichVu={dm.tenDichVu}
                                  maDichVu={dm.maDichVu}
                                  maKhoa={dm.maKhoa}
                                  size={16}
                                  className="shrink-0"
                                />
                                <span className="min-w-0 truncate leading-[1.25]">
                                  {dm.tenDichVu}
                                </span>
                              </span>
                            </TooltipTrigger>
                            <TooltipContent side="bottom" sideOffset={6} size="sm">
                              <span className="tabular-nums">
                                {dm.tenDichVu} · {dinhDangSo(soDaCap)}/{dinhDangSo(tongNv)} nhân viên
                                {!dm.dangSuDung ? ' (Ngừng sử dụng)' : ''}
                              </span>
                            </TooltipContent>
                          </Tooltip>
                        </DataTableTh>
                      );
                    })}
                  </tr>
                </DataTableHead>
                <DataTableBody>
                  {nhanVienTrangHienTai.map((nv) => {
                    const daNghiViec = nv.trangThaiLamViec === 'DA_NGHI_VIEC';
                    return (
                      <DataTableRow key={nv.id}>
                        <DataTableTd
                          data-pin-edge="left"
                          className="md:sticky md:left-0 md:z-[1] w-[252px] min-w-[220px] max-w-[268px] py-3 pl-4 pr-3 lg:pl-6 lg:pr-4"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => onMoHoSoNhanVien(nv.id)}
                                title={`Mở hồ sơ ${nv.hoTen}`}
                                className="min-w-0 truncate text-left text-[length:var(--text-label)] font-semibold leading-snug text-[var(--text-primary)] transition-colors hover:text-[var(--primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] cursor-pointer"
                              >
                                {nv.hoTen}
                              </button>
                              {daNghiViec ? (
                                nv.daHoanTatThuHoi ? (
                                  <TrangThaiDichVuBadge trangThai="DA_THU_HOI" />
                                ) : (
                                  <TonePillBadge nhan="Đã nghỉ việc" tone="red" />
                                )
                              ) : null}
                            </div>
                            <p
                              title={nv.khoaPhong}
                              className="mt-0.5 truncate text-[length:var(--text-caption)] font-normal leading-snug text-[var(--text-primary)] opacity-70"
                            >
                              {nv.khoaPhong}
                            </p>
                          </div>
                        </DataTableTd>

                        {danhMucCot.map((dm) => {
                          const dv = nv.dichVu[dm.id] ?? taoDichVuNhanVienTrong(dm.id);
                          const daCap = Boolean(dv.daCap);
                          const rowKey = `${nv.id}:${dm.id}`;
                          const dangLuuO = dichVuDangTickKeys.has(rowKey);
                          const khoaCapMoi = !daCap && !dm.dangSuDung;
                          const khoaChinhSua = !coQuyenQuanLy || daNghiViec || khoaCapMoi;
                          const thongTinTomTat = dv.thongTinQuanLy.trim();
                          const tomTatTruong = tomTatTruongTuyChinh(dm, dv.giaTriTruong);
                          const chiTietHienThi = thongTinTomTat || tomTatTruong;
                          const { nhanTrangThai, dotColor, coCanhBao } =
                            tinhThongTinTrangThaiOMaTran(
                              nv,
                              dv,
                              ngayHienTaiIso,
                              cauHinhNhacHan,
                              nguongCanhBaoMax,
                            );

                          const checkboxEl = (
                            <div className="relative inline-flex items-center justify-center">
                              {dangLuuO ? (
                                <span
                                  aria-label={`Đang lưu ${dm.tenDichVu} cho ${nv.hoTen}`}
                                  className="inline-flex h-[var(--checkbox-size)] w-[var(--checkbox-size)] items-center justify-center text-[var(--primary)]"
                                >
                                  <Loader2
                                    className="h-3.5 w-3.5 animate-spin motion-reduce:animate-none"
                                    aria-hidden="true"
                                  />
                                </span>
                              ) : (
                                <Checkbox
                                  aria-label={`${nv.hoTen} — ${dm.tenDichVu} (${daCap ? nhanTrangThai : 'Chưa cấp'})`}
                                  checked={daCap}
                                  disabled={khoaChinhSua}
                                  onCheckedChange={(v) =>
                                    onTickNhanhDichVu(nv, dm, dv, Boolean(v))
                                  }
                                />
                              )}
                              {coCanhBao && dotColor ? (
                                <ChamMauTrangThai
                                  dotColor={dotColor}
                                  size="xs"
                                  className="pointer-events-none absolute left-full ml-1.5"
                                />
                              ) : null}
                            </div>
                          );

                          const hienTooltipChiTiet = daCap || daNghiViec;

                          return (
                            <DataTableTd
                              key={dm.id}
                              onDoubleClick={() => {
                                if (!daNghiViec && coQuyenQuanLy && (daCap || dm.dangSuDung)) {
                                  onSuaDichVuNhanVien(nv.id, dm.id);
                                }
                              }}
                              className="py-3 text-center"
                            >
                              {hienTooltipChiTiet ? (
                                <Tooltip>
                                  <TooltipTrigger asChild>{checkboxEl}</TooltipTrigger>
                                  <TooltipContent
                                    side="top"
                                    className="max-w-[var(--tooltip-max-w-md)] rounded-[var(--radius-6)] px-3 py-2"
                                  >
                                    {daCap ? (
                                      <div className="space-y-0.5 text-left leading-snug">
                                        <p className="font-semibold text-[var(--text-primary)]">
                                          {dm.tenDichVu} · {nhanTrangThai}
                                        </p>
                                        {chiTietHienThi ? (
                                          <p className="truncate font-normal opacity-80">
                                            {chiTietHienThi}
                                          </p>
                                        ) : null}
                                        {dv.ngayHetHan && !daNghiViec ? (
                                          <p className="font-normal tabular-nums opacity-75">
                                            Hết hạn {dinhDangNgayIso(dv.ngayHetHan)}
                                          </p>
                                        ) : null}
                                        {!daNghiViec && coQuyenQuanLy ? (
                                          <p className="font-normal opacity-65">
                                            Nhấp đúp để chỉnh sửa
                                          </p>
                                        ) : null}
                                      </div>
                                    ) : (
                                      <p className="text-left font-normal leading-snug">
                                        Đã nghỉ việc · Quản lý thu hồi trong hồ sơ
                                      </p>
                                    )}
                                  </TooltipContent>
                                </Tooltip>
                              ) : (
                                checkboxEl
                              )}
                            </DataTableTd>
                          );
                        })}
                      </DataTableRow>
                    );
                  })}
                </DataTableBody>
              </DataTable>
            </DataTableScroll>

            <DataTablePagination
              trang={trangHieuLuc}
              tongTrang={tongTrang}
              onChuyenTrang={setTrang}
              kichThuocTrang={kichThuocTrang}
              onDoiKichThuocTrang={(nextSize) => {
                setKichThuocTrang(nextSize);
                setTrang(1);
              }}
              tuyChonKichThuoc={TUY_CHON_KICH_THUOC_TRANG}
            />
          </DataTableCard>

          {/* Mobile (< 768px): Chọn 1 nhân viên rồi đánh dấu danh sách dịch vụ dọc */}
          {nhanVienMobileDangXem ? (
            <div className="space-y-3 md:hidden">
              <div className="flex items-center justify-between gap-2 px-1 text-[length:var(--text-caption)] tabular-nums text-[var(--text-primary)]">
                <span className="font-medium opacity-70">
                  {dinhDangSo(nhanVienLoc.length)}&nbsp;nhân viên · {dinhDangSo(danhMucCot.length)}&nbsp;dịch vụ
                </span>
                {coBoLoc || tuKhoa.trim() ? (
                  <button
                    type="button"
                    onClick={datLaiBoLoc}
                    className="-my-2 inline-flex min-h-[44px] cursor-pointer items-center px-1 font-medium text-[var(--primary)]"
                  >
                    {soBoLoc > 0 ? `Xóa lọc (${soBoLoc})` : 'Xóa tìm kiếm'}
                  </button>
                ) : null}
              </div>

              <div className="space-y-2">
                <MacSelect
                  size="md"
                  ariaLabel="Chọn nhân viên để đánh dấu dịch vụ"
                  value={nhanVienMobileDangXem.id}
                  onChange={setNhanVienMobileId}
                  className="w-full"
                  options={nhanVienLoc.map((nv) => ({
                    value: nv.id,
                    label:
                      nv.trangThaiLamViec === 'DA_NGHI_VIEC'
                        ? `${nv.hoTen} (Đã nghỉ việc)`
                        : nv.hoTen,
                  }))}
                />

                <div className="flex items-center justify-between gap-2 px-1 text-[length:var(--text-caption)] text-[var(--text-primary)]">
                  <span className="min-w-0 truncate opacity-70">
                    {nhanVienMobileDangXem.khoaPhong}
                  </span>
                  <button
                    type="button"
                    onClick={() => onMoHoSoNhanVien(nhanVienMobileDangXem.id)}
                    className="-my-2 inline-flex min-h-[44px] shrink-0 cursor-pointer items-center px-1 font-medium text-[var(--primary)] focus-visible:outline-2 focus-visible:outline-[var(--primary)]"
                  >
                    Xem hồ sơ
                  </button>
                </div>
              </div>

              {nhanVienMobileDangXem.trangThaiLamViec === 'DA_NGHI_VIEC' ? (
                <p className="rounded-[var(--radius-card-sheet)] bg-[var(--error-soft)] px-4 py-2.5 text-[length:var(--text-caption)] leading-snug text-[var(--error)]">
                  Đã nghỉ việc. Mở hồ sơ nhân viên để theo dõi thu hồi dịch vụ.
                </p>
              ) : null}

              <div className="tg-list-card">
                {danhMucCot.map((dm) => {
                  const dv =
                    nhanVienMobileDangXem.dichVu[dm.id] ?? taoDichVuNhanVienTrong(dm.id);
                  const daCap = Boolean(dv.daCap);
                  const daNghiViec =
                    nhanVienMobileDangXem.trangThaiLamViec === 'DA_NGHI_VIEC';
                  const rowKey = `${nhanVienMobileDangXem.id}:${dm.id}`;
                  const dangLuuO = dichVuDangTickKeys.has(rowKey);
                  const khoaCapMoi = !daCap && !dm.dangSuDung;
                  const khoaChinhSua = !coQuyenQuanLy || daNghiViec || khoaCapMoi;
                  const thongTinTomTat =
                    dv.thongTinQuanLy.trim() || tomTatTruongTuyChinh(dm, dv.giaTriTruong);
                  const { nhanTrangThai, dotColor, coCanhBao } =
                    tinhThongTinTrangThaiOMaTran(
                      nhanVienMobileDangXem,
                      dv,
                      ngayHienTaiIso,
                      cauHinhNhacHan,
                      nguongCanhBaoMax,
                    );
                  return (
                    <div
                      key={dm.id}
                      className="tg-list-row flex min-h-[56px] items-center justify-between gap-2 px-[var(--tg-row-px)] py-3"
                    >
                      <label
                        className={cn(
                          'flex min-w-0 flex-1 items-center gap-3',
                          !khoaChinhSua && 'cursor-pointer',
                        )}
                      >
                        {dangLuuO ? (
                          <span
                            aria-label={`Đang lưu ${dm.tenDichVu}`}
                            className="inline-flex h-[var(--checkbox-size)] w-[var(--checkbox-size)] shrink-0 items-center justify-center text-[var(--primary)]"
                          >
                            <Loader2
                              className="h-3.5 w-3.5 animate-spin motion-reduce:animate-none"
                              aria-hidden="true"
                            />
                          </span>
                        ) : (
                          <Checkbox
                            aria-label={`${nhanVienMobileDangXem.hoTen} — ${dm.tenDichVu} (${daCap ? nhanTrangThai : 'Chưa cấp'})`}
                            checked={daCap}
                            disabled={khoaChinhSua}
                            onCheckedChange={(v) =>
                              onTickNhanhDichVu(nhanVienMobileDangXem, dm, dv, Boolean(v))
                            }
                          />
                        )}
                        <IconDichVuCntt
                          tenDichVu={dm.tenDichVu}
                          maDichVu={dm.maDichVu}
                          maKhoa={dm.maKhoa}
                          size={20}
                          className="shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <span className="min-w-0 truncate text-[length:var(--text-label)] font-medium leading-snug text-[var(--text-primary)]">
                              {dm.tenDichVu}
                            </span>
                            {coCanhBao && dotColor ? (
                              <ChamMauTrangThai dotColor={dotColor} size="xs" />
                            ) : null}
                          </div>
                          {daCap && (thongTinTomTat || coCanhBao) ? (
                            <span className="mt-0.5 block truncate text-[length:var(--text-caption)] font-normal leading-snug text-[var(--text-primary)] opacity-70">
                              {thongTinTomTat
                                ? coCanhBao
                                  ? `${nhanTrangThai} · ${thongTinTomTat}`
                                  : thongTinTomTat
                                : nhanTrangThai}
                            </span>
                          ) : null}
                        </div>
                      </label>
                      {daCap && !khoaChinhSua ? (
                        <button
                          type="button"
                          aria-label={`Chỉnh sửa ${dm.tenDichVu}`}
                          onClick={() => onSuaDichVuNhanVien(nhanVienMobileDangXem.id, dm.id)}
                          className="-mr-2 inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-[var(--text-primary)] opacity-70 transition-[background-color,opacity] duration-[var(--duration-fast)] active:bg-[var(--bg-subtle)] active:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)]"
                        >
                          <Edit className="h-4 w-4" aria-hidden="true" />
                        </button>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            </div>
          ) : null}
        </>
      )}
    </div>
  );
});

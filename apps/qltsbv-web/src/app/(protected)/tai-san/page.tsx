'use client';

import {
  MA_QUYEN,
  type KhoaPhongNode,
  type PaginatedResponse,
  type TrangThaiTaiSan,
} from '@qltsbv/types';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Boxes, Eye, Lock } from '@/components/icons/qltsbv-icons';
import { useCallback, useMemo, useState, type MouseEvent } from 'react';
import { MayTinhChiTietDialog } from '@/components/may-tinh/may-tinh-chi-tiet-dialog';
import { BaoVeTrang, ChucNangTheoQuyen } from '@/components/phan-quyen/bao-ve-quyen';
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
import { MacSearchInput } from '@/components/ui/mac-search-input';
import { MacSelect } from '@/components/ui/mac-select';
import { PageHeader } from '@/components/ui/page-header';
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
import { ApiClientError, goiApi } from '@/lib/api-client';
import { TUY_CHON_LOC_TRANG_THAI_TAI_SAN } from '@/lib/bo-loc-tai-san';
import { boGhiChuNgoac } from '@/lib/format';
import { TEN_TRANG, tinhTrangThaiBaoHanh } from '@/lib/thuat-ngu';
import { cn } from '@/lib/utils';
import { useGiaoDienStore } from '@/stores/giao-dien.store';

interface TaiSanRow {
  id: string;
  maTaiSan: string;
  tenTaiSan: string;
  serialNumber: string | null;
  nguoiSuDung: string | null;
  trangThai: TrangThaiTaiSan;
  hanBaoHanh: string | null;
  nhomTaiSan: { id: string; tenNhom: string; laMayTinh: boolean };
  khoaPhong: { id: string; tenKhoaPhong: string };
  mayTinh: { id: string } | null;
}

function TatCaTaiSanNoiDung() {
  const { coQuyen } = useNguoiDungHienTai();
  const coQuyenXemKhoa = coQuyen(MA_QUYEN.KHOA_PHONG_XEM);
  const bangTruotPhai = useGiaoDienStore((s) => s.bangTruotPhai);
  const [trang, setTrang] = useState(1);
  const [kichThuocTrang, setKichThuocTrang] = useState(25);
  const [timKiem, setTimKiem] = useState('');
  const [khoaPhongId, setKhoaPhongId] = useState('');
  const [trangThai, setTrangThai] = useState('');
  const [moLocMobile, setMoLocMobile] = useState(false);
  const [mayXemChiTietId, setMayXemChiTietId] = useState<string | null>(null);

  const khoaPhongQuery = useQuery<KhoaPhongNode[]>({
    queryKey: ['khoa-phong', 'list'],
    queryFn: () => goiApi<KhoaPhongNode[]>('/khoa-phong'),
    enabled: coQuyenXemKhoa,
  });

  const tuyChonKhoa = useMemo(() => {
    const danhSachKhoa = (khoaPhongQuery.data ?? [])
      .map((kp) => ({
        value: kp.id,
        label: boGhiChuNgoac(kp.tenKhoaPhong),
      }))
      .sort((a, b) => a.label.localeCompare(b.label, 'vi'));
    return [{ value: '', label: 'Tất cả', triggerLabel: 'Khoa phòng' }, ...danhSachKhoa];
  }, [khoaPhongQuery.data]);

  const xuLyMoChiTietMay = useCallback(
    (e: MouseEvent, id: string) => {
      if (!bangTruotPhai) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      e.preventDefault();
      setMayXemChiTietId(id);
    },
    [bangTruotPhai],
  );

  const params = new URLSearchParams({
    trang: String(trang),
    kichThuocTrang: String(kichThuocTrang),
  });
  if (timKiem.trim()) params.set('timKiem', timKiem.trim());
  if (khoaPhongId) params.set('khoaPhongId', khoaPhongId);
  if (trangThai) params.set('trangThai', trangThai);

  const dangLoc = Boolean(khoaPhongId || trangThai);
  const soBoLocMobile = [coQuyenXemKhoa ? khoaPhongId : '', trangThai].filter(Boolean).length;
  const datLaiChiBoLoc = () => {
    setKhoaPhongId('');
    setTrangThai('');
    setTrang(1);
  };
  const chipBoLoc: TableFilterChip[] = [];
  if (coQuyenXemKhoa && khoaPhongId) {
    const tenKhoa = tuyChonKhoa.find((o) => o.value === khoaPhongId)?.label ?? khoaPhongId;
    chipBoLoc.push({
      id: 'khoa-phong',
      nhan: 'Khoa phòng',
      giaTri: tenKhoa,
      mobileOnly: true,
      onRemove: () => {
        setKhoaPhongId('');
        setTrang(1);
      },
    });
  }
  if (trangThai) {
    const tenTrangThai =
      TUY_CHON_LOC_TRANG_THAI_TAI_SAN.find((o) => o.value === trangThai)?.label ?? trangThai;
    chipBoLoc.push({
      id: 'trang-thai',
      nhan: 'Trạng thái',
      giaTri: tenTrangThai,
      mobileOnly: true,
      onRemove: () => {
        setTrangThai('');
        setTrang(1);
      },
    });
  }

  const query = useQuery<PaginatedResponse<TaiSanRow>>({
    queryKey: ['tai-san', 'list', params.toString()],
    queryFn: () => goiApi<PaginatedResponse<TaiSanRow>>(`/tai-san?${params}`),
    placeholderData: keepPreviousData,
  });

  return (
    <div className="flex flex-col gap-4 lg:h-[calc(100dvh-84px)] lg:min-h-[480px]">
      <PageHeader title={TEN_TRANG.TAI_SAN} />

      <TableToolbar
        search={
          <MacSearchInput
            value={timKiem}
            onValueChange={(nextVal) => {
              setTimKiem(nextVal);
              setTrang(1);
            }}
            onClear={() => {
              setTimKiem('');
              setTrang(1);
            }}
            className="min-w-0 flex-1 sm:flex-none"
            placeholder="Tìm mã tài sản, tên tài sản, số sê-ri..."
            aria-label="Tìm kiếm tài sản"
          />
        }
        filter={
          <>
            <div className="hidden sm:contents">
              {coQuyenXemKhoa ? (
                <MacSelect
                  size="sm"
                  align="end"
                  active={Boolean(khoaPhongId)}
                  disabled={khoaPhongQuery.isLoading && tuyChonKhoa.length <= 1}
                  ariaLabel="Lọc theo khoa phòng"
                  searchPlaceholder="Tìm khoa phòng..."
                  value={khoaPhongId}
                  onChange={(val) => {
                    setKhoaPhongId(val);
                    setTrang(1);
                  }}
                  className="sm:w-auto sm:max-w-[230px]"
                  options={tuyChonKhoa}
                />
              ) : null}
              <MacSelect
                size="sm"
                align="end"
                active={Boolean(trangThai)}
                ariaLabel="Lọc trạng thái tài sản"
                value={trangThai}
                onChange={(val) => {
                  setTrangThai(val);
                  setTrang(1);
                }}
                searchable={false}
                className="sm:w-auto"
                options={TUY_CHON_LOC_TRANG_THAI_TAI_SAN}
              />
              {dangLoc ? <TableClearFilterButton onClick={datLaiChiBoLoc} /> : null}
            </div>
            <TableFilterButton
              triggerClassName="sm:hidden"
              open={moLocMobile}
              onOpenChange={setMoLocMobile}
              activeCount={soBoLocMobile}
              onReset={datLaiChiBoLoc}
            >
              <div className="space-y-3">
                {coQuyenXemKhoa ? (
                  <TableFilterField label="Khoa phòng">
                    <MacSelect
                      size="md"
                      disabled={khoaPhongQuery.isLoading && tuyChonKhoa.length <= 1}
                      ariaLabel="Lọc theo khoa phòng"
                      searchPlaceholder="Tìm khoa phòng..."
                      value={khoaPhongId}
                      onChange={(val) => {
                        setKhoaPhongId(val);
                        setTrang(1);
                      }}
                      className="w-full"
                      options={tuyChonKhoa}
                    />
                  </TableFilterField>
                ) : null}
                <TableFilterField label="Trạng thái">
                  <MacSelect
                    size="md"
                    ariaLabel="Lọc trạng thái tài sản"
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
              </div>
            </TableFilterButton>
          </>
        }
        chips={chipBoLoc}
        onResetFilters={datLaiChiBoLoc}
      />

      {query.isLoading ? (
        <>
          <DataTableCard className="hidden min-h-0 md:flex md:flex-1 md:flex-col">
            <div className="space-y-2 px-4 py-3 lg:px-6">
              <Skeleton className="h-9 w-full rounded-[var(--radius-6)]" />
              {Array.from({ length: 8 }).map((_, idx) => (
                <Skeleton key={idx} className="h-11 w-full rounded-[var(--radius-6)]" />
              ))}
            </div>
          </DataTableCard>
          <div className="space-y-2.5 md:hidden">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div key={idx} className="mac-card space-y-2.5 p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-5 w-20 rounded-full" />
                </div>
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3.5 w-1/2" />
              </div>
            ))}
          </div>
        </>
      ) : query.isError ? (
        <ErrorState
          tieuDe="Chưa tải được danh sách tài sản"
          thongDiep={
            query.error instanceof ApiClientError
              ? query.error.message
              : 'Hệ thống tạm thời chưa phản hồi.\nNhấn "Thử lại" để tải lại danh sách.'
          }
          onThuLai={() => void query.refetch()}
        />
      ) : (query.data?.danhSach.length ?? 0) === 0 ? (
        <EmptyState
          bieuTuong={Boxes}
          tieuDe={
            timKiem.trim() || dangLoc
              ? 'Không tìm thấy tài sản phù hợp'
              : 'Chưa có tài sản'
          }
          moTa={
            timKiem.trim() || dangLoc
              ? 'Thử đổi từ khóa hoặc nhấn "Đặt lại" để xem toàn bộ danh sách.'
              : 'Chưa có tài sản được ghi nhận.\nThêm mới tại mục Máy tính hoặc Thiết bị CNTT.'
          }
          hanhDong={
            timKiem.trim() || dangLoc ? (
              <TableClearFilterButton
                onClick={() => {
                  setTimKiem('');
                  setKhoaPhongId('');
                  setTrangThai('');
                  setTrang(1);
                }}
              />
            ) : undefined
          }
        />
      ) : (
        <>
          <DataTableCard className="hidden min-h-0 md:flex md:flex-1 md:flex-col">
          <DataTableScroll className="max-h-[calc(100dvh-195px)] min-h-0 flex-1 lg:max-h-none">
            <DataTable>
              <DataTableHead>
                <tr>
                  <DataTableTh className="w-[11%] min-w-[116px]">Mã tài sản</DataTableTh>
                  <DataTableTh className="w-[19%] min-w-[170px]">Tên tài sản</DataTableTh>
                  <DataTableTh className="w-[10%] min-w-[104px]">Nhóm tài sản</DataTableTh>
                  <DataTableTh className="w-[18%] min-w-[160px]">Khoa phòng</DataTableTh>
                  <DataTableTh className="w-[16%] min-w-[150px]">Người sử dụng</DataTableTh>
                  <DataTableTh className="w-[10%] min-w-[112px]">Hạn bảo hành</DataTableTh>
                  <DataTableTh className="w-[10%] min-w-[126px]">Trạng thái</DataTableTh>
                  <DataTableTh className="w-[6%] min-w-[76px] text-right">Thao tác</DataTableTh>
                </tr>
              </DataTableHead>
              <DataTableBody
                className={
                  query.isPlaceholderData ? 'opacity-65 transition-opacity duration-[var(--duration-fast)]' : undefined
                }
              >
                {query.data?.danhSach.map((ts) => {
                  const tenTaiSanHienThi = boGhiChuNgoac(ts.tenTaiSan);
                  const tenKhoaHienThi = boGhiChuNgoac(ts.khoaPhong.tenKhoaPhong);
                  const nguoiSuDungHienThi = ts.nguoiSuDung
                    ? boGhiChuNgoac(ts.nguoiSuDung)
                    : '—';
                  return (
                    <DataTableRow key={ts.id}>
                      <DataTableTd className="max-w-[180px] font-mono text-[length:var(--text-caption)] font-medium text-[var(--text-primary)]">
                        <span className="block truncate" title={ts.maTaiSan}>
                          {ts.maTaiSan}
                        </span>
                      </DataTableTd>
                      <DataTableTd className="min-w-[180px] max-w-[260px] font-medium">
                        <p className="line-clamp-2 [overflow-wrap:anywhere]" title={tenTaiSanHienThi}>
                          {tenTaiSanHienThi}
                        </p>
                      </DataTableTd>
                      <DataTableTd className="max-w-[190px] text-[length:var(--text-caption)] text-[var(--text-primary)]">
                        <span className="block truncate" title={ts.nhomTaiSan.tenNhom}>
                          {ts.nhomTaiSan.tenNhom}
                        </span>
                      </DataTableTd>
                      <DataTableTd className="max-w-[220px]">
                        <p className="line-clamp-2 [overflow-wrap:anywhere]" title={tenKhoaHienThi}>
                          {tenKhoaHienThi}
                        </p>
                      </DataTableTd>
                      <DataTableTd className="max-w-[180px] text-[length:var(--text-caption)] text-[var(--text-primary)]">
                        <span className="block truncate" title={nguoiSuDungHienThi}>
                          {nguoiSuDungHienThi}
                        </span>
                      </DataTableTd>
                    <DataTableTd className="text-[length:var(--text-caption)] tabular-nums whitespace-nowrap">
                      {(() => {
                        const bh = tinhTrangThaiBaoHanh(ts.hanBaoHanh);
                        if (!bh) return <span className="font-mono">—</span>;
                        return (
                          <div className="space-y-0.5">
                            <span className="block font-mono">{bh.ngayText}</span>
                            {bh.tone === 'danger' ? (
                              <span className="block text-[length:var(--text-caption)] font-medium text-[var(--error)]">
                                {bh.nhan}
                              </span>
                            ) : bh.tone === 'warning' ? (
                              <span className="block text-[length:var(--text-caption)] font-medium text-[var(--warning)]">
                                {bh.nhan}
                              </span>
                            ) : null}
                          </div>
                        );
                      })()}
                    </DataTableTd>
                    <DataTableTd className="whitespace-nowrap">
                      <StatusBadge trangThai={ts.trangThai} />
                    </DataTableTd>
                      <DataTableTd className="text-right whitespace-nowrap">
                        {ts.mayTinh ? (
                          <ChucNangTheoQuyen
                            quyen={MA_QUYEN.MAY_TINH_XEM}
                            tenChucNang={`Xem hồ sơ máy tính ${ts.maTaiSan}`}
                            renderKhiKhoa={(mo) => (
                              <TableActionIconButton
                                onClick={mo}
                                nhan={`Xem hồ sơ ${tenTaiSanHienThi} (Chưa được cấp quyền)`}
                                tooltip="Chưa được cấp quyền xem hồ sơ"
                                tone="muted"
                                icon={<Lock className="h-3.5 w-3.5" aria-hidden="true" />}
                              />
                            )}
                          >
                            <TableActionIconButton
                              href={`/may-tinh/${ts.mayTinh.id}`}
                              onClick={(e) => {
                                if (ts.mayTinh) xuLyMoChiTietMay(e, ts.mayTinh.id);
                              }}
                              nhan={`Xem hồ sơ ${tenTaiSanHienThi}`}
                              tooltip="Xem hồ sơ"
                              tone="primary"
                              icon={<Eye className="h-4 w-4" aria-hidden="true" />}
                            />
                          </ChucNangTheoQuyen>
                        ) : (
                          <span
                            title="Chưa hỗ trợ xem hồ sơ chi tiết cho nhóm tài sản này"
                            className="text-[var(--text-primary)] opacity-60"
                          >
                            —
                          </span>
                        )}
                      </DataTableTd>
                  </DataTableRow>
                  );
                })}
              </DataTableBody>
            </DataTable>
          </DataTableScroll>
          <DataTablePagination
            trang={query.data?.trang ?? trang}
            tongTrang={query.data?.tongTrang ?? 1}
            onChuyenTrang={setTrang}
            kichThuocTrang={kichThuocTrang}
            onDoiKichThuocTrang={(size) => {
              setKichThuocTrang(size);
              setTrang(1);
            }}
          />
        </DataTableCard>

          {/* Danh sách thẻ gọn trên Mobile (< 768px) */}
          <div
            className={cn(
              'space-y-2.5 md:hidden transition-opacity duration-[var(--duration-fast)]',
              query.isPlaceholderData && 'opacity-65',
            )}
          >
            {query.data?.danhSach.map((ts) => {
              const tenTaiSanHienThi = boGhiChuNgoac(ts.tenTaiSan);
              const tenKhoaHienThi = boGhiChuNgoac(ts.khoaPhong.tenKhoaPhong);
              return (
                <article key={ts.id} className="mac-card space-y-2 p-3.5">
                  <div className="flex items-start justify-between gap-2">
                    <span
                      title={ts.maTaiSan}
                      className="min-w-0 truncate font-mono text-[length:var(--text-caption)] font-medium text-[var(--text-primary)]"
                    >
                      {ts.maTaiSan}
                    </span>
                    <StatusBadge trangThai={ts.trangThai} />
                  </div>
                  <div className="min-w-0 space-y-0.5">
                    <p
                      title={tenTaiSanHienThi}
                      className="text-sm font-medium leading-snug text-[var(--text-primary)] [overflow-wrap:anywhere]"
                    >
                      {tenTaiSanHienThi}
                    </p>
                    <p title={tenKhoaHienThi} className="truncate text-[length:var(--text-caption)] text-[var(--text-primary)]">
                      {tenKhoaHienThi}
                    </p>
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-0.5">
                    {(() => {
                      const bh = tinhTrangThaiBaoHanh(ts.hanBaoHanh);
                      const bhText = bh
                        ? bh.tone === 'danger'
                          ? `Hết bảo hành ${bh.ngayText}`
                          : `Bảo hành đến ${bh.ngayText}`
                        : '';
                      const fullMeta = `${ts.nhomTaiSan.tenNhom}${bhText ? ` · ${bhText}` : ''}`;
                      return (
                        <span
                          title={fullMeta}
                          className="min-w-0 truncate text-[length:var(--text-caption)] tabular-nums text-[var(--text-primary)] opacity-80"
                        >
                          {fullMeta}
                        </span>
                      );
                    })()}
                    {ts.mayTinh ? (
                      <ChucNangTheoQuyen
                        quyen={MA_QUYEN.MAY_TINH_XEM}
                        tenChucNang={`Xem hồ sơ máy tính ${ts.maTaiSan}`}
                        renderKhiKhoa={(mo) => (
                          <TableActionIconButton
                            onClick={mo}
                            nhan={`Xem hồ sơ ${tenTaiSanHienThi} (Chưa được cấp quyền)`}
                            tooltip="Chưa được cấp quyền xem hồ sơ"
                            tone="muted"
                            icon={<Lock className="h-3.5 w-3.5" aria-hidden="true" />}
                          />
                        )}
                      >
                        <TableActionIconButton
                          href={`/may-tinh/${ts.mayTinh.id}`}
                          onClick={(e) => {
                            if (ts.mayTinh) xuLyMoChiTietMay(e, ts.mayTinh.id);
                          }}
                          nhan={`Xem hồ sơ ${tenTaiSanHienThi}`}
                          tooltip="Xem hồ sơ"
                          tone="primary"
                          icon={<Eye className="h-4 w-4" aria-hidden="true" />}
                        />
                      </ChucNangTheoQuyen>
                    ) : null}
                  </div>
                </article>
              );
            })}
            <DataTablePagination
              trang={query.data?.trang ?? trang}
              tongTrang={query.data?.tongTrang ?? 1}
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
      )}

      <MayTinhChiTietDialog
        mayTinhId={mayXemChiTietId}
        open={Boolean(mayXemChiTietId)}
        onOpenChange={(open) => {
          if (!open) setMayXemChiTietId(null);
        }}
      />
    </div>
  );
}

export default function TatCaTaiSanPage() {
  return (
    <BaoVeTrang quyenYeuCau={MA_QUYEN.TAI_SAN_XEM} tenChucNang="Xem danh sách tài sản">
      <TatCaTaiSanNoiDung />
    </BaoVeTrang>
  );
}

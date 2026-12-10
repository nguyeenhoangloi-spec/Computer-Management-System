'use client';

import {
  MA_QUYEN,
  NHAN_TRANG_THAI_TAI_SAN,
  type PaginatedResponse,
  type TrangThaiTaiSan,
} from '@qltsbv/types';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Boxes, Eye, Lock } from '@/components/icons/qltsbv-icons';
import { useState } from 'react';
import { BaoVeTrang, ChucNangTheoQuyen } from '@/components/phan-quyen/bao-ve-quyen';
import {
  DataTable,
  DataTableBody,
  DataTableCard,
  DataTableFooter,
  DataTableHead,
  DataTableRow,
  DataTableScroll,
  DataTableTd,
  DataTableTh,
} from '@/components/ui/data-table';
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/empty-error-state';
import { MacSearchInput } from '@/components/ui/mac-search-input';
import { MacSelect } from '@/components/ui/mac-select';
import { NavIconButton } from '@/components/ui/nav-icon-button';
import { StatusBadge } from '@/components/ui/status-badge';
import { TableActionIconButton } from '@/components/ui/table-action-button';
import { ApiClientError, goiApi } from '@/lib/api-client';
import { boGhiChuNgoac, dinhDangNgay, dinhDangSo } from '@/lib/format';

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
  const [trang, setTrang] = useState(1);
  const [timKiem, setTimKiem] = useState('');
  const [trangThai, setTrangThai] = useState('');

  const params = new URLSearchParams({ trang: String(trang), kichThuocTrang: '25' });
  if (timKiem.trim()) params.set('timKiem', timKiem.trim());
  if (trangThai) params.set('trangThai', trangThai);

  const query = useQuery<PaginatedResponse<TaiSanRow>>({
    queryKey: ['tai-san', 'list', params.toString()],
    queryFn: () => goiApi<PaginatedResponse<TaiSanRow>>(`/tai-san?${params}`),
    placeholderData: keepPreviousData,
  });

  return (
    <div className="flex flex-col gap-3.5 lg:h-[calc(100dvh-84px)] lg:min-h-[480px]">
      <div className="flex min-h-9 shrink-0 flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5">
          <h1 className="text-xl font-semibold">Tất cả tài sản</h1>
          <span className="inline-flex min-w-[2.5rem] justify-center rounded-full bg-[var(--bg-subtle)] px-2.5 py-0.5 font-mono text-xs font-medium tabular-nums text-[var(--text-secondary)]">
            {query.data ? dinhDangSo(query.data.tongSo) : '—'}
          </span>
        </div>

        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto sm:justify-end">
          <MacSelect
            size="sm"
            align="end"
            ariaLabel="Lọc trạng thái tài sản"
            value={trangThai}
            onChange={(val) => {
              setTrangThai(val);
              setTrang(1);
            }}
            searchable={false}
            className="w-full sm:w-auto"
            options={[
              { value: '', label: 'Tất cả trạng thái' },
              ...Object.entries(NHAN_TRANG_THAI_TAI_SAN).map(([k, v]) => ({
                value: k,
                label: v,
              })),
            ]}
          />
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
            placeholder="Tìm mã tài sản, tên, serial, người dùng..."
            aria-label="Tìm kiếm tài sản"
          />
        </div>
      </div>

      {query.isLoading ? (
        <Skeleton className="h-[520px] w-full rounded-[var(--radius-12)]" />
      ) : query.isError ? (
        <ErrorState
          thongDiep={
            query.error instanceof ApiClientError
              ? query.error.message
              : 'Không thể tải danh sách tài sản. Vui lòng thử lại.'
          }
          onThuLai={() => void query.refetch()}
        />
      ) : (query.data?.danhSach.length ?? 0) === 0 ? (
        <EmptyState
          bieuTuong={Boxes}
          tieuDe="Chưa có tài sản nào"
          moTa="Không tìm thấy bản ghi tài sản phù hợp."
        />
      ) : (
        <DataTableCard className="flex min-h-0 flex-1 flex-col">
          <DataTableScroll className="max-h-[calc(100dvh-195px)] min-h-0 flex-1 lg:max-h-none">
            <DataTable>
              <DataTableHead>
                <tr>
                  <DataTableTh>Mã tài sản</DataTableTh>
                  <DataTableTh>Tên tài sản</DataTableTh>
                  <DataTableTh>Nhóm</DataTableTh>
                  <DataTableTh>Khoa phòng</DataTableTh>
                  <DataTableTh>Người sử dụng</DataTableTh>
                  <DataTableTh>Hạn bảo hành</DataTableTh>
                  <DataTableTh>Tình trạng</DataTableTh>
                  <DataTableTh className="w-[76px] text-right">Hồ sơ</DataTableTh>
                </tr>
              </DataTableHead>
              <DataTableBody
                className={
                  query.isPlaceholderData ? 'opacity-65 transition-opacity duration-150' : undefined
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
                      <DataTableTd className="max-w-[180px] font-mono text-xs font-semibold text-[var(--text-primary)]">
                        <span className="block truncate" title={ts.maTaiSan}>
                          {ts.maTaiSan}
                        </span>
                      </DataTableTd>
                      <DataTableTd className="min-w-[180px] max-w-[260px] font-medium">
                        <p className="line-clamp-2 [overflow-wrap:anywhere]" title={tenTaiSanHienThi}>
                          {tenTaiSanHienThi}
                        </p>
                      </DataTableTd>
                      <DataTableTd className="max-w-[190px] text-xs text-[var(--text-secondary)]">
                        <span className="flex min-w-0 items-center gap-1.5" title={ts.nhomTaiSan.tenNhom}>
                          <Boxes className="h-3.5 w-3.5 shrink-0" />
                          <span className="truncate">{ts.nhomTaiSan.tenNhom}</span>
                        </span>
                      </DataTableTd>
                      <DataTableTd className="max-w-[220px]">
                        <p className="line-clamp-2 [overflow-wrap:anywhere]" title={tenKhoaHienThi}>
                          {tenKhoaHienThi}
                        </p>
                      </DataTableTd>
                      <DataTableTd className="max-w-[180px] text-xs text-[var(--text-secondary)]">
                        <span className="block truncate" title={nguoiSuDungHienThi}>
                          {nguoiSuDungHienThi}
                        </span>
                      </DataTableTd>
                    <DataTableTd className="font-mono text-xs tabular-nums whitespace-nowrap">
                      {dinhDangNgay(ts.hanBaoHanh)}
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
                                nhan={`Xem hồ sơ ${ts.maTaiSan} (Chưa được cấp quyền)`}
                                tooltip="Chưa được cấp quyền xem hồ sơ"
                                tone="muted"
                                icon={<Lock className="h-3.5 w-3.5" aria-hidden="true" />}
                              />
                            )}
                          >
                            <TableActionIconButton
                              href={`/may-tinh/${ts.mayTinh.id}`}
                              nhan={`Xem hồ sơ ${tenTaiSanHienThi}`}
                              tooltip="Xem hồ sơ"
                              tone="primary"
                              icon={<Eye className="h-4 w-4" aria-hidden="true" />}
                            />
                          </ChucNangTheoQuyen>
                        ) : (
                          <span className="text-[var(--text-muted)]">—</span>
                        )}
                      </DataTableTd>
                  </DataTableRow>
                  );
                })}
              </DataTableBody>
            </DataTable>
          </DataTableScroll>
          <DataTableFooter className="mt-auto shrink-0">
            <span className="tabular-nums text-[var(--text-secondary)]">
              Trang <strong>{dinhDangSo(query.data?.trang ?? trang)}</strong>/
              <strong>{dinhDangSo(query.data?.tongTrang ?? 1)}</strong>
            </span>
            <div className="flex items-center gap-2">
              <NavIconButton
                huong="lui"
                nhan="Trang trước"
                variant="subtle"
                size="sm"
                disabled={trang <= 1}
                onClick={() => setTrang((p) => Math.max(1, p - 1))}
              />
              <NavIconButton
                huong="tien"
                nhan="Trang sau"
                variant="subtle"
                size="sm"
                disabled={trang >= (query.data?.tongTrang ?? 1)}
                onClick={() => setTrang((p) => p + 1)}
              />
            </div>
          </DataTableFooter>
        </DataTableCard>
      )}
    </div>
  );
}

export default function TatCaTaiSanPage() {
  return (
    <BaoVeTrang quyenYeuCau={MA_QUYEN.TAI_SAN_XEM} tenChucNang="Xem danh sách tất cả tài sản">
      <TatCaTaiSanNoiDung />
    </BaoVeTrang>
  );
}

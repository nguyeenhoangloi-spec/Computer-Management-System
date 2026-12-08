'use client';

import {
  MA_QUYEN,
  NHAN_TRANG_THAI_TAI_SAN,
  type PaginatedResponse,
  type TrangThaiTaiSan,
} from '@qltsbv/types';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Boxes, Eye, Lock, Search } from '@/components/icons/qltsbv-icons';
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
import { Input } from '@/components/ui/input';
import { MacSelect } from '@/components/ui/mac-select';
import { NavIconButton } from '@/components/ui/nav-icon-button';
import { StatusBadge } from '@/components/ui/status-badge';
import { TableActionIconButton } from '@/components/ui/table-action-button';
import { ApiClientError, goiApi } from '@/lib/api-client';
import { boGhiChuNgoac, dinhDangNgay, dinhDangSo } from '@/lib/format';
import { xuLyEscOTimKiem } from '@/lib/keyboard-shortcuts';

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
    <div className="space-y-4">
      <div className="flex items-center gap-2.5">
        <h1 className="text-xl font-semibold">Tất cả tài sản</h1>
        <span className="inline-flex min-w-[2.5rem] justify-center rounded-full bg-[var(--bg-surface)] px-2.5 py-0.5 font-mono text-xs font-medium tabular-nums text-[var(--text-secondary)] shadow-[var(--shadow-subtle)]">
          {query.data ? dinhDangSo(query.data.tongSo) : '—'}
        </span>
      </div>

      <div className="mac-card flex flex-wrap items-center gap-2 p-3">
        <div className="relative w-full min-w-0 sm:min-w-[220px] sm:flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
          <Input
            data-phim-tat-tim-kiem="true"
            inputMode="search"
            enterKeyHint="search"
            autoComplete="off"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            className="pl-9"
            placeholder="Tìm mã tài sản, tên, serial, người sử dụng..."
            value={timKiem}
            onChange={(e) => {
              setTimKiem(e.target.value);
              setTrang(1);
            }}
            onKeyDown={(e) =>
              xuLyEscOTimKiem(e, timKiem, () => {
                setTimKiem('');
                setTrang(1);
              })
            }
          />
        </div>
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
        <EmptyState tieuDe="Chưa có tài sản nào" moTa="Không tìm thấy bản ghi tài sản phù hợp." />
      ) : (
        <DataTableCard>
          <DataTableScroll className="max-h-[calc(100dvh-315px)]">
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
          <DataTableFooter>
            <span className="tabular-nums text-[var(--text-secondary)]">
              Trang {dinhDangSo(query.data?.trang ?? trang)} /{' '}
              {dinhDangSo(query.data?.tongTrang ?? 1)}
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

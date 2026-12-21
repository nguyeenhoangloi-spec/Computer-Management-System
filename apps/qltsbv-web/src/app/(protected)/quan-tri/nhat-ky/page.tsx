'use client';

import { MA_QUYEN, type NhatKyHoatDongItem, type PaginatedResponse } from '@qltsbv/types';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { ArrowLeftRight, History } from '@/components/icons/qltsbv-icons';
import { useState, type ReactNode } from 'react';
import { BaoVeTrang } from '@/components/phan-quyen/bao-ve-quyen';
import { Button } from '@/components/ui/button';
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogScrollEdge,
  DialogTitle,
  useDialogValue,
} from '@/components/ui/dialog';
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/empty-error-state';
import { FormActions } from '@/components/ui/form-section';
import { MacSearchInput } from '@/components/ui/mac-search-input';
import { PageHeader } from '@/components/ui/page-header';
import { TableActionIconButton } from '@/components/ui/table-action-button';
import { TableToolbar } from '@/components/ui/table-toolbar';
import { goiApi } from '@/lib/api-client';
import { dinhDangNgayGio } from '@/lib/format';
import {
  TEN_TRANG,
  chuanHoaTenNguoiDung,
  layNhanDoiTuongNhatKy,
  layNhanHanhDongNhatKy,
  phanTichDuLieuNhatKy,
  type DongChiTietNhatKy,
} from '@/lib/thuat-ngu';
import { cn } from '@/lib/utils';

const NHAN_KET_QUA_NHAT_KY: Record<string, string> = {
  THANH_CONG: 'Thành công',
  TU_CHOI: 'Từ chối',
  THAT_BAI: 'Thất bại',
};

function dinhDangIpNhatKy(ip?: string | null, kemGiaiThich = false): string {
  const clean = ip?.trim();
  if (!clean) return '—';
  const boTienTo = clean.replace(/^::ffff:/i, '');
  if (boTienTo === '::1' || boTienTo === '127.0.0.1') {
    return kemGiaiThich ? `${boTienTo} (Máy chủ nội bộ)` : boTienTo;
  }
  return boTienTo;
}

function dinhDangNguoiThucHienNhatKy(ten?: string | null): string {
  const chuan = chuanHoaTenNguoiDung(ten);
  if (!chuan) return 'Hệ thống';
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(chuan)) {
    return 'Hệ thống (tự động)';
  }
  return chuan;
}

const LOP_THE_PHAN_DOAN =
  'bg-[var(--bg-subtle)] px-4 py-3 in-data-[ui-panel-mode=right]:bg-[var(--right-sheet-card-bg)] in-data-[ui-panel-mode=right]:shadow-[var(--right-sheet-card-shadow)]';

/**
 * Tách phần ghi chú trong ngoặc cuối chuỗi (ví dụ "Không (chỉ trong phiên hiện tại)", "::1 (Máy chủ nội bộ)")
 * để giá trị chính nổi bật rõ ràng còn phần giải thích dịu nhẹ dễ quét.
 */
function GiaTriNhatKy({
  giaTri,
  daThayDoi = false,
}: {
  giaTri: string;
  daThayDoi?: boolean;
}) {
  const match = giaTri.match(/^(.+?)\s+(\([^()]+\))$/);
  if (!match) {
    return (
      <span className={daThayDoi ? 'font-semibold text-[var(--primary)]' : 'font-semibold text-[var(--text-primary)]'}>
        {giaTri}
      </span>
    );
  }
  const [, giaTriChinh, ghiChu] = match;
  return (
    <>
      <span className={daThayDoi ? 'font-semibold text-[var(--primary)]' : 'font-semibold text-[var(--text-primary)]'}>
        {giaTriChinh}
      </span>{' '}
      <span className="font-normal text-[var(--text-primary)] opacity-65">{ghiChu}</span>
    </>
  );
}

/**
 * Nhóm thẻ phân đoạn xếp tầng đồng bộ với Ngăn Cài đặt tài khoản & Hồ sơ máy tính:
 * - Tiêu đề nhóm màu thương hiệu ở ngoài;
 * - Từng dòng là 1 thẻ nổi tách nhau 2px, bo lớn 16px ở 2 đầu và bo nhẹ 4px ở cạnh tiếp giáp, không lồng hộp xám phụ.
 */
function NhomTheNhatKy({
  tieuDe,
  laDanhSach = true,
  children,
}: {
  tieuDe: string;
  laDanhSach?: boolean;
  children: ReactNode;
}) {
  const lopKhung =
    'flex flex-col gap-[2px] [&>*]:rounded-[4px] [&>*:first-child]:rounded-t-[16px] [&>*:last-child]:rounded-b-[16px]';
  return (
    <section className="space-y-1.5">
      <h3 className="px-3 text-[length:var(--text-label)] font-semibold leading-snug text-[var(--primary)]">
        {tieuDe}
      </h3>
      {laDanhSach ? (
        <dl className={lopKhung}>{children}</dl>
      ) : (
        <div className={lopKhung}>{children}</div>
      )}
    </section>
  );
}

function DongTheNhatKy({
  nhan,
  giaTri,
  mono = false,
  selectAll = false,
  daThayDoi = false,
}: {
  nhan: string;
  giaTri: ReactNode;
  mono?: boolean;
  selectAll?: boolean;
  daThayDoi?: boolean;
}) {
  return (
    <div
      className={cn(
        LOP_THE_PHAN_DOAN,
        'flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4',
      )}
    >
      <dt className="shrink-0 text-[length:var(--text-label)] font-normal leading-snug text-[var(--text-primary)] opacity-70">
        {nhan}
      </dt>
      <dd
        className={cn(
          'min-w-0 text-[length:var(--text-label)] leading-snug tabular-nums [overflow-wrap:anywhere] sm:text-right',
          mono && 'font-mono text-[length:var(--text-caption)] sm:text-[length:var(--text-label)]',
          selectAll && 'select-all',
        )}
      >
        {typeof giaTri === 'string' ? (
          <GiaTriNhatKy giaTri={giaTri} daThayDoi={daThayDoi} />
        ) : (
          giaTri
        )}
      </dd>
    </div>
  );
}

function BangDongChiTietNhatKy({
  tieuDe,
  danhSach,
  banDoDoiChieu,
}: {
  tieuDe: string;
  danhSach: DongChiTietNhatKy[];
  banDoDoiChieu?: Map<string, string>;
}) {
  return (
    <NhomTheNhatKy tieuDe={tieuDe}>
      {danhSach.map((dong) => {
        const giaTriDoiChieu = banDoDoiChieu?.get(dong.khoa);
        const daThayDoi =
          giaTriDoiChieu !== undefined && giaTriDoiChieu !== dong.giaTri;
        return (
          <DongTheNhatKy
            key={dong.khoa}
            nhan={dong.nhan}
            giaTri={dong.giaTri}
            mono={dong.laMa}
            daThayDoi={daThayDoi}
          />
        );
      })}
    </NhomTheNhatKy>
  );
}

function NhatKyHoatDongNoiDung() {
  const [trang, setTrang] = useState(1);
  const [kichThuocTrang, setKichThuocTrang] = useState(25);
  const [timKiem, setTimKiem] = useState('');
  const [chiTiet, setChiTiet] = useState<NhatKyHoatDongItem | null>(null);
  const chiTietHienThi = useDialogValue(chiTiet, Boolean(chiTiet));

  const params = new URLSearchParams({
    trang: String(trang),
    kichThuocTrang: String(kichThuocTrang),
  });
  if (timKiem.trim()) params.set('timKiem', timKiem.trim());

  const query = useQuery<PaginatedResponse<NhatKyHoatDongItem>>({
    queryKey: ['nhat-ky', 'list', params.toString()],
    queryFn: () => goiApi<PaginatedResponse<NhatKyHoatDongItem>>(`/nhat-ky?${params}`),
    placeholderData: keepPreviousData,
  });

  return (
    <div className="flex flex-col gap-4 lg:h-[calc(100dvh-84px)] lg:min-h-[480px]">
      <PageHeader title={TEN_TRANG.NHAT_KY} />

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
            placeholder="Tìm người thực hiện, hành động, mã tra cứu..."
            aria-label="Tìm kiếm nhật ký hoạt động"
          />
        }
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
              <div key={idx} className="mac-card space-y-2 p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <Skeleton className="h-4 w-36" />
                  <Skeleton className="h-5 w-20 rounded-full" />
                </div>
                <Skeleton className="h-3.5 w-3/4" />
                <Skeleton className="h-3.5 w-1/2" />
              </div>
            ))}
          </div>
        </>
      ) : query.isError ? (
        <ErrorState
          tieuDe="Chưa tải được nhật ký hoạt động"
          thongDiep={
            query.error instanceof Error
              ? query.error.message
              : 'Hệ thống tạm thời chưa phản hồi.\nNhấn "Thử lại" để tải lại dữ liệu.'
          }
          onThuLai={() => void query.refetch()}
        />
      ) : (query.data?.danhSach ?? []).length === 0 ? (
        <EmptyState
          bieuTuong={History}
          tieuDe={
            timKiem.trim()
              ? 'Không tìm thấy bản ghi nhật ký phù hợp'
              : 'Chưa có nhật ký hoạt động'
          }
          moTa={
            timKiem.trim()
              ? 'Không có bản ghi khớp từ khóa.\nThử đổi từ khóa hoặc nhấn "Đặt lại".'
              : 'Mọi thao tác quản trị và thay đổi dữ liệu sẽ được ghi nhận tự động tại đây.'
          }
          hanhDong={
            timKiem.trim() ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setTimKiem('');
                  setTrang(1);
                }}
              >
                Đặt lại
              </Button>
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
                  <DataTableTh className="w-[14%] min-w-[144px]">Thời gian</DataTableTh>
                  <DataTableTh className="w-[12%] min-w-[124px]">Người thực hiện</DataTableTh>
                  <DataTableTh className="w-[22%] min-w-[184px]">Hành động</DataTableTh>
                  <DataTableTh className="w-[17%] min-w-[156px]">Đối tượng</DataTableTh>
                  <DataTableTh className="w-[14%] min-w-[132px]">Kết quả</DataTableTh>
                  <DataTableTh className="w-[14%] min-w-[136px]">Địa chỉ IP / Mã tra cứu</DataTableTh>
                  <DataTableTh className="w-[7%] min-w-[84px] text-right">Chi tiết</DataTableTh>
                </tr>
              </DataTableHead>
              <DataTableBody
                className={
                  query.isPlaceholderData ? 'opacity-65 transition-opacity duration-[var(--duration-fast)]' : undefined
                }
              >
                {(query.data?.danhSach ?? []).map((nk) => {
                  const nhanHanhDong = layNhanHanhDongNhatKy(nk.hanhDong);
                  const nhanDoiTuong = layNhanDoiTuongNhatKy(nk.doiTuong);
                  const ipGon = dinhDangIpNhatKy(nk.diaChiIp);
                  const ipReqText = `${ipGon} · ${nk.requestId?.slice(0, 8) ?? '—'}`;
                  const ipReqTitle = `IP: ${dinhDangIpNhatKy(nk.diaChiIp, true)} · Mã tra cứu: ${nk.requestId ?? '—'}`;
                  return (
                    <DataTableRow key={nk.id}>
                      <DataTableTd className="font-mono text-[length:var(--text-caption)] tabular-nums whitespace-nowrap text-[var(--text-primary)]">
                        {dinhDangNgayGio(nk.ngayTao)}
                      </DataTableTd>
                      <DataTableTd className="max-w-[200px] font-medium">
                        <p
                          className="line-clamp-2 [overflow-wrap:anywhere]"
                          title={dinhDangNguoiThucHienNhatKy(nk.tenNguoiThucHien)}
                        >
                          {dinhDangNguoiThucHienNhatKy(nk.tenNguoiThucHien)}
                        </p>
                      </DataTableTd>
                      <DataTableTd className="max-w-[230px] text-[length:var(--text-caption)] font-medium text-[var(--text-primary)]">
                        <span className="block truncate" title={nhanHanhDong}>
                          {nhanHanhDong}
                        </span>
                      </DataTableTd>
                      <DataTableTd className="max-w-[200px] text-[length:var(--text-caption)] text-[var(--text-primary)]">
                        <p className="line-clamp-2 [overflow-wrap:anywhere]" title={nhanDoiTuong}>
                          {nhanDoiTuong}
                        </p>
                      </DataTableTd>
                      <DataTableTd className="whitespace-nowrap">
                        <span
                          className={
                            nk.ketQua === 'THANH_CONG'
                              ? 'inline-flex shrink-0 whitespace-nowrap items-center rounded-full bg-[var(--success-soft)] px-2.5 py-0.5 text-[length:var(--text-caption)] font-medium text-[var(--success)]'
                              : 'inline-flex shrink-0 whitespace-nowrap items-center rounded-full bg-[var(--error-soft)] px-2.5 py-0.5 text-[length:var(--text-caption)] font-medium text-[var(--error)]'
                          }
                        >
                          {NHAN_KET_QUA_NHAT_KY[nk.ketQua] ?? nk.ketQua}
                        </span>
                      </DataTableTd>
                      <DataTableTd className="max-w-[180px] font-mono text-[length:var(--text-caption)] text-[var(--text-primary)]">
                        <span className="block truncate" title={ipReqTitle}>
                          {ipReqText}
                        </span>
                      </DataTableTd>
                      <DataTableTd className="text-right whitespace-nowrap">
                        <TableActionIconButton
                          onClick={() => setChiTiet(nk)}
                          nhan={`Xem chi tiết nhật ký: ${nhanHanhDong}`}
                          tooltip="Xem chi tiết"
                          tone="primary"
                          icon={<ArrowLeftRight className="h-4 w-4" aria-hidden="true" />}
                        />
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

        {/* Thẻ nhật ký gọn trên Mobile (< 768px) */}
        <div
          className={cn(
            'space-y-2.5 md:hidden transition-opacity duration-[var(--duration-fast)]',
            query.isPlaceholderData && 'opacity-65',
          )}
        >
          {(query.data?.danhSach ?? []).map((nk) => {
            const nhanHanhDong = layNhanHanhDongNhatKy(nk.hanhDong);
            const nhanDoiTuong = layNhanDoiTuongNhatKy(nk.doiTuong);
            return (
              <article key={nk.id} className="mac-card space-y-1.5 p-3.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <p
                      title={nhanHanhDong}
                      className="truncate text-[length:var(--text-caption)] font-medium text-[var(--text-primary)]"
                    >
                      {nhanHanhDong}
                    </p>
                    <p
                      title={nhanDoiTuong}
                      className="mt-0.5 line-clamp-1 text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-85 [overflow-wrap:anywhere]"
                    >
                      {nhanDoiTuong}
                    </p>
                  </div>
                  <span
                    className={
                      nk.ketQua === 'THANH_CONG'
                        ? 'inline-flex shrink-0 whitespace-nowrap items-center rounded-full bg-[var(--success-soft)] px-2 py-0.5 text-[length:var(--text-caption)] font-medium text-[var(--success)]'
                        : 'inline-flex shrink-0 whitespace-nowrap items-center rounded-full bg-[var(--error-soft)] px-2 py-0.5 text-[length:var(--text-caption)] font-medium text-[var(--error)]'
                    }
                  >
                    {NHAN_KET_QUA_NHAT_KY[nk.ketQua] ?? nk.ketQua}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 pt-0.5">
                  <p className="min-w-0 truncate text-[length:var(--text-caption)] tabular-nums text-[var(--text-primary)] opacity-75">
                    <span className="font-medium">{dinhDangNguoiThucHienNhatKy(nk.tenNguoiThucHien)}</span> ·{' '}
                    {dinhDangNgayGio(nk.ngayTao)}
                  </p>
                  <TableActionIconButton
                    onClick={() => setChiTiet(nk)}
                    nhan={`Xem chi tiết nhật ký: ${nhanHanhDong}`}
                    tooltip="Xem chi tiết"
                    tone="primary"
                    icon={<ArrowLeftRight className="h-4 w-4" aria-hidden="true" />}
                  />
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

      <Dialog open={Boolean(chiTiet)} onOpenChange={(o) => !o && setChiTiet(null)}>
        <DialogContent className="relative flex max-w-[600px] flex-col overflow-hidden p-0">
          <DialogScrollEdge viTri="top" />
          <DialogHeader className="pointer-events-none absolute inset-x-0 top-0 z-20 mb-0 px-4 pb-2 pt-3.5 pr-12 sm:px-4 sm:pt-3.5 sm:pr-12">
            <DialogTitle
              title={`Chi tiết nhật ký — ${chiTietHienThi ? layNhanHanhDongNhatKy(chiTietHienThi.hanhDong) : ''}`}
              className="truncate"
            >
              Chi tiết nhật ký —{' '}
              {chiTietHienThi ? layNhanHanhDongNhatKy(chiTietHienThi.hanhDong) : ''}
            </DialogTitle>
            <DialogDescription className="sr-only">
              Thông tin chi tiết và dữ liệu trước, sau khi thực hiện thao tác.
            </DialogDescription>
          </DialogHeader>
          <div className="mac-scroll-clean min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-3.5 pb-[72px] pt-[48px] [scroll-padding-bottom:80px] [scroll-padding-top:56px] sm:px-4">
            {chiTietHienThi ? (
              <NhomTheNhatKy tieuDe="Thông tin chung">
                <DongTheNhatKy
                  nhan="Người thực hiện"
                  giaTri={dinhDangNguoiThucHienNhatKy(chiTietHienThi.tenNguoiThucHien)}
                />
                <DongTheNhatKy
                  nhan="Thời gian"
                  giaTri={dinhDangNgayGio(chiTietHienThi.ngayTao)}
                  mono
                />
                <DongTheNhatKy
                  nhan="Đối tượng"
                  giaTri={layNhanDoiTuongNhatKy(chiTietHienThi.doiTuong)}
                />
                <DongTheNhatKy
                  nhan="Kết quả"
                  giaTri={
                    <span
                      className={
                        chiTietHienThi.ketQua === 'THANH_CONG'
                          ? 'inline-flex shrink-0 whitespace-nowrap items-center rounded-full bg-[var(--success-soft)] px-2.5 py-0.5 text-[length:var(--text-caption)] font-medium text-[var(--success)]'
                          : 'inline-flex shrink-0 whitespace-nowrap items-center rounded-full bg-[var(--error-soft)] px-2.5 py-0.5 text-[length:var(--text-caption)] font-medium text-[var(--error)]'
                      }
                    >
                      {NHAN_KET_QUA_NHAT_KY[chiTietHienThi.ketQua] ?? chiTietHienThi.ketQua}
                    </span>
                  }
                />
                <DongTheNhatKy
                  nhan="Địa chỉ IP"
                  giaTri={dinhDangIpNhatKy(chiTietHienThi.diaChiIp, true)}
                  mono
                />
                <DongTheNhatKy
                  nhan="Mã tra cứu"
                  giaTri={chiTietHienThi.requestId ?? '—'}
                  mono
                  selectAll
                />
              </NhomTheNhatKy>
            ) : null}
            {(() => {
              const mucTruoc = phanTichDuLieuNhatKy(chiTietHienThi?.duLieuTruoc);
              const mucSau = phanTichDuLieuNhatKy(chiTietHienThi?.duLieuSau);
              const coTruoc = mucTruoc.length > 0;
              const coSau = mucSau.length > 0;

              if (coTruoc && coSau) {
                const mapTruoc = new Map(mucTruoc.map((m) => [m.khoa, m.giaTri]));
                return (
                  <>
                    <BangDongChiTietNhatKy
                      tieuDe="Trước khi thay đổi"
                      danhSach={mucTruoc}
                    />
                    <BangDongChiTietNhatKy
                      tieuDe="Sau khi thay đổi"
                      danhSach={mucSau}
                      banDoDoiChieu={mapTruoc}
                    />
                  </>
                );
              }

              if (coSau) {
                return (
                  <BangDongChiTietNhatKy
                    tieuDe="Chi tiết ghi nhận"
                    danhSach={mucSau}
                  />
                );
              }

              if (coTruoc) {
                return (
                  <BangDongChiTietNhatKy
                    tieuDe="Thông tin trước khi xóa"
                    danhSach={mucTruoc}
                  />
                );
              }

              return (
                <NhomTheNhatKy tieuDe="Chi tiết ghi nhận" laDanhSach={false}>
                  <div className={cn(LOP_THE_PHAN_DOAN, 'py-3.5')}>
                    <p className="text-[length:var(--text-label)] leading-relaxed text-[var(--text-primary)] opacity-65 text-pretty">
                      Thao tác này không phát sinh dữ liệu thay đổi chi tiết kèm theo.
                    </p>
                  </div>
                </NhomTheNhatKy>
              );
            })()}
          </div>
          <DialogScrollEdge viTri="bottom" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 px-3.5 pb-3.5 pt-4 sm:px-4">
            <FormActions className="pointer-events-auto gap-2 pt-0">
              <Button
                type="button"
                variant="outline"
                onClick={() => setChiTiet(null)}
                className="min-w-[80px] font-medium"
              >
                Đóng
              </Button>
            </FormActions>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default function NhatKyHoatDongPage() {
  return (
    <BaoVeTrang quyenYeuCau={MA_QUYEN.NHAT_KY_XEM} tenChucNang="Xem nhật ký hoạt động">
      <NhatKyHoatDongNoiDung />
    </BaoVeTrang>
  );
}

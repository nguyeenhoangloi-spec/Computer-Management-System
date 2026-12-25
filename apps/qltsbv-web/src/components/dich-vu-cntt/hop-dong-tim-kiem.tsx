'use client';

import { useMemo } from 'react';
import { TonePillBadge } from '@/components/dich-vu-cntt/trang-thai-dich-vu-badge';
import {
  Building2,
  ChevronRight,
  Edit,
  Eye,
  FileSpreadsheet,
  Trash2,
  UserCheck,
} from '@/components/icons/qltsbv-icons';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogScrollEdge,
  DialogTitle,
  useDialogValue,
} from '@/components/ui/dialog';
import { FormActions } from '@/components/ui/form-section';
import { FloatingPopup } from '@/components/ui/surface';
import {
  NHAN_TRANG_THAI_HOP_DONG,
  dinhDangNgayIso,
  dinhDangThoiGianConLai,
  dinhDangTienVnd,
  khopTimKiemHopDong,
  layDichVuNhanVienThuocHopDong,
  tinhTrangThaiHopDongHieuLuc,
  type DichVuHeThong,
  type DinhNghiaDichVu,
  type HopDongDichVu,
  type NhanVienDichVu,
} from '@/lib/dich-vu-cntt/types';
import { dinhDangSo } from '@/lib/format';
import { cn } from '@/lib/utils';

/* ============================================================================
 * 1. Danh sách gợi ý hợp đồng gắn trực tiếp vào slot children của MacSearchInput
 *    Chỉ hiển thị khi người dùng đã nhập từ khóa >= 2 ký tự và có hợp đồng khớp
 * ============================================================================ */

export interface GoiYHopDongDropdownProps {
  open: boolean;
  tuKhoa: string;
  ketQua: ReadonlyArray<HopDongDichVu>;
  activeIdx: number;
  listboxId: string;
  /** Số lượng nhân viên đang sử dụng từng hợp đồng (nếu có sẽ hiển thị gọn bên phải mã hợp đồng) */
  demNhanVienTheoHopDong?: ReadonlyMap<string, number>;
  onHoverIdx: (idx: number) => void;
  onChonHopDong: (hd: HopDongDichVu) => void;
  /** Nút phụ xem nhanh chi tiết hợp đồng ngay trên dòng gợi ý (dùng khi bấm dòng để lọc danh sách) */
  onXemChiTietHopDong?: (hd: HopDongDichVu) => void;
}

export function GoiYHopDongDropdown({
  open,
  tuKhoa,
  ketQua,
  activeIdx,
  listboxId,
  demNhanVienTheoHopDong,
  onHoverIdx,
  onChonHopDong,
  onXemChiTietHopDong,
}: GoiYHopDongDropdownProps) {
  const hienDropdown = open && tuKhoa.trim().length >= 2 && ketQua.length > 0;
  const ketQuaHienThi = useDialogValue(ketQua, hienDropdown);
  const safeActiveIdx =
    ketQuaHienThi.length > 0 ? Math.min(activeIdx, ketQuaHienThi.length - 1) : 0;

  return (
    <FloatingPopup
      open={hienDropdown}
      animated
      side="bottom"
      align="start"
      id={listboxId}
      role="listbox"
      aria-label="Hợp đồng phù hợp từ khóa"
      onMouseDown={(e) => e.preventDefault()}
      className="absolute left-0 right-0 top-[calc(100%+6px)] z-[var(--z-popover)] overflow-hidden p-2 sm:right-auto sm:w-[min(380px,calc(100vw-24px))]"
    >
      <div className="mac-scroll-clean max-h-[260px] overflow-y-auto overscroll-contain space-y-0.5">
        {ketQuaHienThi.map((hd, idx) => {
          const isActive = idx === safeActiveIdx;
          const soNhanVien = demNhanVienTheoHopDong?.get(hd.id);

          return (
            <div
              key={hd.id}
              role="option"
              aria-selected={isActive}
              onMouseEnter={() => onHoverIdx(idx)}
              className={cn(
                'flex w-full items-center gap-1 rounded-[var(--radius-item)] transition-[background-color,transform] duration-[var(--duration-item)] ease-[var(--ease-out)]',
                isActive
                  ? 'bg-[var(--bg-subtle)]'
                  : '[@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)]',
              )}
            >
              <button
                type="button"
                tabIndex={-1}
                onMouseDown={(e) => {
                  e.preventDefault();
                  onChonHopDong(hd);
                }}
                className="flex min-w-0 flex-1 cursor-pointer flex-col gap-0.5 rounded-[var(--radius-item)] px-3 py-2 text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)]"
              >
                <div className="flex min-w-0 items-center justify-between gap-2">
                  <span className="truncate font-mono text-[length:var(--text-caption)] font-medium text-[var(--primary)] tabular-nums">
                    {hd.maHopDong}
                  </span>
                  {soNhanVien !== undefined ? (
                    <span className="shrink-0 whitespace-nowrap text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-75 tabular-nums">
                      {dinhDangSo(soNhanVien)} nhân viên
                    </span>
                  ) : null}
                </div>
                <span className="truncate text-[length:var(--text-body)] text-[var(--text-primary)]">
                  {hd.tenHopDong}
                </span>
              </button>

              {onXemChiTietHopDong ? (
                <button
                  type="button"
                  tabIndex={-1}
                  title="Xem chi tiết hợp đồng"
                  aria-label={`Xem chi tiết hợp đồng ${hd.maHopDong}`}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    onXemChiTietHopDong(hd);
                  }}
                  className="mr-1.5 inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-[var(--text-primary)] opacity-60 transition-[background-color,opacity] duration-[var(--duration-fast)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--icon-ghost-hover)] [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-100 focus-visible:outline-2 focus-visible:outline-[var(--primary)]"
                >
                  <Eye className="h-4 w-4" aria-hidden="true" />
                </button>
              ) : null}
            </div>
          );
        })}
      </div>
    </FloatingPopup>
  );
}

export function locHopDongTheoTuKhoa(
  hopDongList: ReadonlyArray<HopDongDichVu>,
  tuKhoa: string,
  danhMucMap?: ReadonlyMap<string, Pick<DinhNghiaDichVu, 'tenDichVu' | 'maKhoa'>>,
): HopDongDichVu[] {
  const q = tuKhoa.trim();
  if (q.length < 2) return [];
  return hopDongList.filter((hd) => khopTimKiemHopDong(hd, q, danhMucMap));
}

/* ============================================================================
 * 2. Hộp thoại chi tiết hợp đồng & các dịch vụ liên quan
 * ============================================================================ */

export interface HopDongChiTietDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  hopDong: HopDongDichVu | null;
  danhMucMap: ReadonlyMap<string, DinhNghiaDichVu>;
  nhanVienList: ReadonlyArray<NhanVienDichVu>;
  dichVuHeThongList: ReadonlyArray<DichVuHeThong>;
  ngayHienTaiIso: string;
  coQuyenQuanLy?: boolean;
  onChonNhanVien: (nhanVienId: string) => void;
  onLocTheoHopDong?: (hd: HopDongDichVu) => void;
  onChinhSua?: (hd: HopDongDichVu) => void;
  onXoa?: (hd: HopDongDichVu) => void;
}

export function HopDongChiTietDialog({
  open,
  onOpenChange,
  hopDong,
  danhMucMap,
  nhanVienList,
  dichVuHeThongList,
  ngayHienTaiIso,
  coQuyenQuanLy = false,
  onChonNhanVien,
  onLocTheoHopDong,
  onChinhSua,
  onXoa,
}: HopDongChiTietDialogProps) {
  const hd = useDialogValue(hopDong, open);

  const dichVuNhanVienLienQuan = useMemo(() => {
    if (!hd) return [];
    const list: Array<{
      nhanVien: NhanVienDichVu;
      dichVuId: string;
      tenDichVu: string;
      thongTinQuanLy: string;
      ngayHetHan: string | null;
      daThuHoi: boolean;
    }> = [];
    for (const nv of nhanVienList) {
      const dsKhop = layDichVuNhanVienThuocHopDong(nv, hd, { baoGomDaThuHoiTrucTiep: true });
      for (const { dichVuId, dichVu: dv } of dsKhop) {
        list.push({
          nhanVien: nv,
          dichVuId,
          tenDichVu: danhMucMap.get(dichVuId)?.tenDichVu ?? dichVuId,
          thongTinQuanLy: dv.thongTinQuanLy,
          ngayHetHan: dv.ngayHetHan,
          daThuHoi: dv.tinhTrangThuHoi === 'DA_THU_HOI',
        });
      }
    }
    return list;
  }, [hd, nhanVienList, danhMucMap]);

  const dichVuHeThongLienQuan = useMemo(() => {
    if (!hd) return [];
    return dichVuHeThongList.filter((ht) => ht.hopDongId === hd.id);
  }, [hd, dichVuHeThongList]);

  const trangThaiHieuLuc = hd ? tinhTrangThaiHopDongHieuLuc(hd, ngayHienTaiIso) : null;
  const thoiHan =
    hd && trangThaiHieuLuc !== 'THANH_LY'
      ? dinhDangThoiGianConLai(hd.ngayHetHan, ngayHienTaiIso)
      : null;
  const tt = trangThaiHieuLuc ? NHAN_TRANG_THAI_HOP_DONG[trangThaiHieuLuc] : null;
  const coTheXoa = Boolean(coQuyenQuanLy && onXoa);
  const coTheSua = Boolean(coQuyenQuanLy && onChinhSua);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        cheDoMobile="full"
        onOpenAutoFocus={(e) => {
          e.preventDefault();
          (e.currentTarget as HTMLElement).focus();
        }}
        className="flex max-w-[600px] flex-col overflow-hidden p-0"
      >
        {hd && tt ? (
          <>
            <DialogScrollEdge viTri="top" />
            <DialogHeader className="pointer-events-none absolute inset-x-0 top-0 z-20 mb-0 px-4 pb-2 pt-3.5 pr-12 sm:px-4 sm:pt-3.5 sm:pr-12">
              <div className="flex min-w-0 items-center gap-2 pr-12">
                <DialogTitle className="truncate font-mono">{hd.maHopDong}</DialogTitle>
                <TonePillBadge nhan={tt.nhan} tone={tt.tone} />
              </div>
              <DialogDescription className="sr-only">
                Chi tiết hợp đồng và các dịch vụ liên quan
              </DialogDescription>
            </DialogHeader>

            <div className="mac-scroll-clean min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-3.5 pb-[76px] pt-[56px] [scroll-padding-bottom:84px] [scroll-padding-top:64px] sm:px-4">
              {/* Khối thông tin hợp đồng */}
              <div className="mac-inset space-y-3 p-4">
                <div>
                  <h3 className="text-[length:var(--text-body)] font-semibold leading-snug text-[var(--text-primary)] text-balance">
                    {hd.tenHopDong}
                  </h3>
                  <p className="mt-1 flex items-center gap-1.5 text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-75">
                    <Building2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{hd.nhaCungCap}</span>
                  </p>
                </div>

                <dl className="grid grid-cols-1 gap-x-4 gap-y-2.5 border-t border-[var(--border)] pt-3 text-[length:var(--text-caption)] sm:grid-cols-2">
                  <div>
                    <dt className="text-[var(--text-primary)] opacity-75">Giá trị hợp đồng</dt>
                    <dd className="mt-0.5 font-medium text-[var(--text-primary)] tabular-nums">
                      {dinhDangTienVnd(hd.giaTriVnd)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[var(--text-primary)] opacity-75">Hiệu lực hợp đồng</dt>
                    <dd className="mt-0.5 font-medium text-[var(--text-primary)] tabular-nums">
                      {dinhDangNgayIso(hd.ngayBatDau)} – {dinhDangNgayIso(hd.ngayHetHan)}
                      {thoiHan ? (
                        <span
                          className={cn(
                            'ml-1.5 font-medium',
                            thoiHan.mucDo === 'danger' && 'text-[var(--error)]',
                            thoiHan.mucDo === 'warning' && 'text-[var(--warning)]',
                            thoiHan.mucDo === 'info' && 'text-[var(--info)]',
                            thoiHan.mucDo === 'ok' && 'text-[var(--success)]',
                          )}
                        >
                          ({thoiHan.nhan})
                        </span>
                      ) : null}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[var(--text-primary)] opacity-75">Phụ trách nội bộ</dt>
                    <dd className="mt-0.5 flex items-center gap-1.5 font-medium text-[var(--text-primary)]">
                      <UserCheck className="h-3.5 w-3.5 shrink-0 opacity-70" aria-hidden="true" />
                      <span>{hd.nguoiPhuTrach || '—'}</span>
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[var(--text-primary)] opacity-75">Email liên hệ</dt>
                    <dd className="mt-0.5 truncate font-mono text-[var(--text-primary)]">
                      {hd.emailLienHe || '—'}
                    </dd>
                  </div>
                </dl>

                {hd.ghiChu ? (
                  <p className="border-t border-[var(--border)] pt-2.5 text-[length:var(--text-caption)] leading-relaxed text-[var(--text-primary)] opacity-75">
                    {hd.ghiChu}
                  </p>
                ) : null}
              </div>

              {/* Nhóm danh mục dịch vụ thuộc hợp đồng */}
              {hd.dichVuLienQuanIds.length > 0 ? (
                <div className="mac-inset space-y-2.5 p-4">
                  <h4 className="text-[length:var(--text-caption)] font-semibold text-[var(--text-primary)]">
                    Loại dịch vụ trong phạm vi hợp đồng
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {hd.dichVuLienQuanIds.map((id) => {
                      const dm = danhMucMap.get(id);
                      return (
                        <span
                          key={id}
                          className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-control)] px-3 py-1 text-[length:var(--text-caption)] font-medium text-[var(--text-primary)]"
                        >
                          <FileSpreadsheet className="h-3.5 w-3.5 opacity-70" aria-hidden="true" />
                          <span>{dm ? dm.tenDichVu : id}</span>
                        </span>
                      );
                    })}
                  </div>
                </div>
              ) : null}

              {/* Dịch vụ đơn vị / toàn bệnh viện gắn hợp đồng */}
              {dichVuHeThongLienQuan.length > 0 ? (
                <div className="mac-inset space-y-2 p-4">
                  <h4 className="text-[length:var(--text-caption)] font-semibold text-[var(--text-primary)]">
                    Dịch vụ hệ thống / đơn vị ({dinhDangSo(dichVuHeThongLienQuan.length)})
                  </h4>
                  <div className="divide-y divide-[var(--border)]">
                    {dichVuHeThongLienQuan.map((ht) => {
                      const dmId = ht.danhMucDichVuId || ht.dichVuId;
                      const dm = danhMucMap.get(dmId);
                      return (
                        <div key={ht.id} className="flex items-center justify-between gap-3 py-2">
                          <div className="min-w-0">
                            <p className="truncate text-[length:var(--text-label)] font-medium text-[var(--text-primary)]">
                              {dm?.tenDichVu ?? dmId} · {ht.tenDoiTuong}
                            </p>
                            <p className="truncate text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-75">
                              {ht.thongTinQuanLy} · {ht.donViSuDung}
                            </p>
                          </div>
                          <span className="shrink-0 text-[length:var(--text-caption)] font-medium text-[var(--text-primary)] opacity-75 tabular-nums">
                            {ht.ngayHetHan ? `Hết hạn ${dinhDangNgayIso(ht.ngayHetHan)}` : 'Không hạn'}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : null}

              {/* Danh sách nhân viên đang sử dụng dịch vụ theo hợp đồng */}
              <div className="mac-inset space-y-2 p-4">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-[length:var(--text-caption)] font-semibold text-[var(--text-primary)]">
                    Tài khoản / bản quyền đã cấp cho nhân viên (
                    {dinhDangSo(dichVuNhanVienLienQuan.length)})
                  </h4>
                  {onLocTheoHopDong && dichVuNhanVienLienQuan.length > 0 ? (
                    <button
                      type="button"
                      onClick={() => {
                        onLocTheoHopDong(hd);
                        onOpenChange(false);
                      }}
                      className="shrink-0 cursor-pointer text-[length:var(--text-caption)] font-medium text-[var(--primary)] hover:underline focus-visible:outline-2 focus-visible:outline-[var(--primary)]"
                    >
                      Lọc danh sách
                    </button>
                  ) : null}
                </div>

                {dichVuNhanVienLienQuan.length === 0 ? (
                  <p className="py-2 text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-75">
                    Chưa có nhân viên nào sử dụng dịch vụ thuộc hợp đồng này.
                  </p>
                ) : (
                  <div className="divide-y divide-[var(--border)]">
                    {dichVuNhanVienLienQuan.map((item) => (
                      <button
                        key={`${item.nhanVien.id}:${item.dichVuId}`}
                        type="button"
                        onClick={() => {
                          onChonNhanVien(item.nhanVien.id);
                          onOpenChange(false);
                        }}
                        className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-[8px] px-1.5 py-2 text-left transition-colors [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)] focus-visible:outline-2 focus-visible:outline-[var(--primary)]"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-[length:var(--text-label)] font-medium text-[var(--text-primary)]">
                            {item.nhanVien.hoTen}{' '}
                            <span className="font-mono text-[length:var(--text-caption)] opacity-75">
                              ({item.nhanVien.maNhanVien})
                            </span>
                          </p>
                          <p className="truncate text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-75">
                            {[
                              item.tenDichVu,
                              item.thongTinQuanLy || null,
                              item.daThuHoi ? 'Đã thu hồi' : null,
                            ]
                              .filter(Boolean)
                              .join(' · ')}
                          </p>
                        </div>
                        <ChevronRight
                          className="h-4 w-4 shrink-0 text-[var(--text-primary)] opacity-50"
                          aria-hidden="true"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <DialogScrollEdge viTri="bottom" />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 px-3.5 pb-3.5 pt-4 sm:px-4">
              <FormActions
                className={cn(
                  'pointer-events-auto gap-2 pt-0',
                  coTheXoa && 'justify-between',
                )}
              >
                {coTheXoa && onXoa ? (
                  <Button
                    type="button"
                    variant="destructive-ghost"
                    onClick={() => {
                      onOpenChange(false);
                      onXoa(hd);
                    }}
                    className="font-medium"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Xóa</span>
                  </Button>
                ) : null}

                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="control"
                    onClick={() => onOpenChange(false)}
                    className="min-w-[84px] font-medium"
                  >
                    Đóng
                  </Button>
                  {coTheSua && onChinhSua ? (
                    <Button
                      type="button"
                      variant="primary"
                      onClick={() => {
                        onOpenChange(false);
                        onChinhSua(hd);
                      }}
                    >
                      <Edit className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Chỉnh sửa</span>
                    </Button>
                  ) : null}
                </div>
              </FormActions>
            </div>
          </>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

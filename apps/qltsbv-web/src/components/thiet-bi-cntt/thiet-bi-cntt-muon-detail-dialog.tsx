'use client';

import {
  MUC_THOI_GIAN_MUON,
  TINH_TRANG_TRA_THIET_BI,
  TRANG_THAI_MUON_THIET_BI_CNTT,
  type PhieuMuonThietBiCnttItem,
} from '@qltsbv/types';
import { ThietBiCnttRowIcon } from '@/components/icons/mobile-row-icons';
import {
  AlertTriangle,
  ArrowLeftRight,
  CheckCircle2,
  Clock,
  Edit,
  Trash2,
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
import {
  SegmentedCardGroup,
  SegmentedKeyValueRow,
  lopThePhanDoan,
} from '@/components/ui/segmented-card-group';
import { dinhDangNgayIso } from '@/lib/dich-vu-cntt/types';
import { dinhDangSo } from '@/lib/format';
import { cn } from '@/lib/utils';

export function ThietBiCnttMuonDetailDialog({
  open,
  onOpenChange,
  phieu,
  coQuyenQuanLy,
  onThuHoi,
  onDieuChinh,
  onXoa,
}: {
  open: boolean;
  onOpenChange: (nextOpen: boolean) => void;
  phieu: PhieuMuonThietBiCnttItem | null;
  coQuyenQuanLy: boolean;
  onThuHoi: (item: PhieuMuonThietBiCnttItem) => void;
  onDieuChinh: (item: PhieuMuonThietBiCnttItem) => void;
  onXoa: (item: PhieuMuonThietBiCnttItem) => void;
}) {
  const item = useDialogValue(phieu, open);

  const tenNgan = item ? (item.tenThietBi.split('\n')[0] ?? item.tenThietBi) : '';
  const thongSo = item ? [item.model, item.serialNumber].filter(Boolean).join(' · ') : '';
  const dangMuon = item?.trangThai === TRANG_THAI_MUON_THIET_BI_CNTT.DANG_MUON;
  const laQuaHan = item?.mucThoiGian === MUC_THOI_GIAN_MUON.QUA_HAN;
  const laSapDenHan = item?.mucThoiGian === MUC_THOI_GIAN_MUON.SAP_DEN_HAN;
  const biHuHong = item?.tinhTrangLucTra === TINH_TRANG_TRA_THIET_BI.HU_HONG;

  const nhanTrangThaiDai = (() => {
    if (!item) return '';
    if (!dangMuon) {
      return item.soNgayDaMuon === 0
        ? 'Đã thu hồi nhập kho · Trong ngày'
        : `Đã thu hồi nhập kho · Tổng ${dinhDangSo(item.soNgayDaMuon)} ngày`;
    }
    if (laQuaHan) {
      return `Quá hạn thu hồi ${dinhDangSo(Math.abs(item.soNgayConLai ?? 0))} ngày`;
    }
    if (laSapDenHan) {
      const con = item.soNgayConLai ?? 0;
      return con === 0
        ? 'Đến hạn thu hồi hôm nay'
        : `Sắp đến hạn thu hồi · Còn ${dinhDangSo(con)} ngày`;
    }
    if (item.denNgay) {
      return `Đang lưu hành · Còn ${dinhDangSo(item.soNgayConLai ?? 0)} ngày`;
    }
    return item.soNgayDaMuon === 0
      ? 'Đang lưu hành · Hỗ trợ không kỳ hạn (Hôm nay)'
      : `Đang lưu hành · Đã sử dụng ${dinhDangSo(item.soNgayDaMuon)} ngày`;
  })();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="relative flex max-w-[var(--popup-w-form-md)] flex-col overflow-hidden p-0">
        <DialogScrollEdge viTri="top" />
        <DialogHeader className="pointer-events-none absolute inset-x-0 top-0 z-20 mb-0 px-4 pb-2 pt-3.5 pr-12 sm:px-4 sm:pt-3.5 sm:pr-12">
          <DialogTitle>Hồ sơ phiếu cho mượn</DialogTitle>
          <DialogDescription className="sr-only">
            Chi tiết bàn giao, thời gian lưu hành và trạng thái thu hồi thiết bị Phòng CNTT.
          </DialogDescription>
        </DialogHeader>

        {item ? (
          <>
            <div className="mac-scroll-clean min-h-0 flex-1 space-y-[var(--seg-section-gap)] overflow-y-auto overscroll-contain px-3.5 pb-[76px] pt-[52px] [scroll-padding-bottom:84px] [scroll-padding-top:60px] sm:px-4">
              {/* Khối 1: Nhận diện thiết bị & dải trạng thái gắn liền đáy thẻ */}
              <section className="overflow-hidden rounded-[var(--radius-card-sheet)] bg-[var(--right-sheet-card-bg)] shadow-[var(--right-sheet-card-shadow)]">
                <div className="flex items-center gap-3.5 p-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--radius-8)] bg-[var(--bg-subtle)]">
                    <ThietBiCnttRowIcon
                      tenThietBi={tenNgan}
                      nhom={item.nhomThietBi}
                      size={34}
                      className="h-[34px] w-[34px]"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="min-w-0 flex-1 text-[length:var(--text-subheading)] font-semibold leading-snug text-[var(--text-primary)] [overflow-wrap:anywhere]">
                        {tenNgan}
                      </p>
                      <span className="shrink-0 rounded-full bg-[var(--primary-soft)] px-2.5 py-0.5 text-[length:var(--text-caption-sm)] font-semibold text-[var(--primary)] tabular-nums whitespace-nowrap">
                        SL {dinhDangSo(item.soLuong)}
                      </span>
                    </div>
                    {thongSo ? (
                      <p className="mt-0.5 truncate text-[length:var(--text-caption-sm)] text-[var(--text-primary)] opacity-60 tabular-nums">
                        {thongSo}
                      </p>
                    ) : null}
                  </div>
                </div>

                <div
                  className={cn(
                    'flex items-center gap-2 px-4 py-2.5 text-[length:var(--text-caption-sm)] font-medium leading-snug tabular-nums',
                    !dangMuon
                      ? biHuHong
                        ? 'bg-[var(--warning-soft)] text-[var(--warning)]'
                        : 'bg-[var(--success-soft)] text-[var(--success)]'
                      : laQuaHan
                        ? 'bg-[var(--error-soft)] text-[var(--error)]'
                        : laSapDenHan
                          ? 'bg-[var(--warning-soft)] text-[var(--warning)]'
                          : 'bg-[var(--bg-subtle)] text-[var(--text-primary)] opacity-85',
                  )}
                >
                  {!dangMuon ? (
                    <CheckCircle2 pop={false} className="h-4 w-4 shrink-0" aria-hidden="true" />
                  ) : laQuaHan ? (
                    <AlertTriangle pop={false} className="h-4 w-4 shrink-0" aria-hidden="true" />
                  ) : (
                    <Clock pop={false} className="h-4 w-4 shrink-0 opacity-75" aria-hidden="true" />
                  )}
                  <span className="min-w-0 flex-1">{nhanTrangThaiDai}</span>
                </div>
              </section>

              {/* Khối 2: Tiến trình luân chuyển thiết bị */}
              <SegmentedCardGroup tieuDe="Tiến trình luân chuyển">
                <div className={lopThePhanDoan('card', 'space-y-4')}>
                  {/* Mốc 1: Bàn giao cho mượn */}
                  <div className="relative flex gap-3 pb-1">
                    <span
                      aria-hidden="true"
                      className="absolute left-[11px] top-6 bottom-[-18px] w-px bg-[var(--border-strong)]"
                    />
                    <span className="relative z-10 mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--primary-soft)] text-[var(--primary)]">
                      <ArrowLeftRight pop={false} className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <p className="text-[length:var(--text-body)] font-semibold leading-snug text-[var(--text-primary)]">
                          Bàn giao cho mượn
                        </p>
                        <span className="text-[length:var(--text-caption-sm)] text-[var(--text-primary)] opacity-60 tabular-nums">
                          {dinhDangNgayIso(item.tuNgay)}
                        </span>
                      </div>
                      <p className="text-[length:var(--text-caption)] leading-snug text-[var(--text-primary)] opacity-75">
                        {item.nguoiChoMuon
                          ? `Cán bộ bàn giao: ${item.nguoiChoMuon}`
                          : 'Bàn giao từ Phòng Công nghệ thông tin'}
                      </p>
                      {item.ghiChu ? (
                        <p className="pt-1 text-[length:var(--text-caption)] leading-relaxed text-[var(--text-primary)] opacity-70 whitespace-pre-line [overflow-wrap:anywhere]">
                          {item.ghiChu}
                        </p>
                      ) : null}
                    </div>
                  </div>

                  {/* Mốc 2: Trạng thái hiện tại hoặc Thu hồi nhập kho */}
                  {dangMuon ? (
                    <div className="relative flex gap-3">
                      <span
                        className={cn(
                          'relative z-10 mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full',
                          laQuaHan
                            ? 'bg-[var(--error-soft)] text-[var(--error)]'
                            : laSapDenHan
                              ? 'bg-[var(--warning-soft)] text-[var(--warning)]'
                              : 'bg-[var(--info-soft)] text-[var(--info)]',
                        )}
                      >
                        {laQuaHan ? (
                          <AlertTriangle pop={false} className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <Clock pop={false} className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                      </span>
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <p className="text-[length:var(--text-body)] font-semibold leading-snug text-[var(--text-primary)]">
                            Đang lưu hành tại đơn vị
                          </p>
                          <span className="text-[length:var(--text-caption-sm)] text-[var(--text-primary)] opacity-60 tabular-nums">
                            {item.denNgay
                              ? `Hẹn ${dinhDangNgayIso(item.denNgay)}`
                              : 'Không kỳ hạn'}
                          </span>
                        </div>
                        <p className="text-[length:var(--text-caption)] leading-snug text-[var(--text-primary)] opacity-75">
                          {item.donViMuon} · {item.nguoiMuon}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="relative flex gap-3">
                      <span
                        className={cn(
                          'relative z-10 mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full',
                          biHuHong
                            ? 'bg-[var(--error-soft)] text-[var(--error)]'
                            : 'bg-[var(--success-soft)] text-[var(--success)]',
                        )}
                      >
                        <CheckCircle2 pop={false} className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <p className="text-[length:var(--text-body)] font-semibold leading-snug text-[var(--text-primary)]">
                            Thu hồi nhập kho Phòng CNTT
                          </p>
                          <span className="text-[length:var(--text-caption-sm)] text-[var(--text-primary)] opacity-60 tabular-nums">
                            {item.ngayTraThucTe ? dinhDangNgayIso(item.ngayTraThucTe) : '—'}
                          </span>
                        </div>
                        <p className="text-[length:var(--text-caption)] leading-snug text-[var(--text-primary)] opacity-75">
                          Kiểm nhận:{' '}
                          <span
                            className={cn(
                              'font-semibold',
                              biHuHong ? 'text-[var(--error)]' : 'text-[var(--success)]',
                            )}
                          >
                            {biHuHong ? 'Phát sinh hư hỏng' : 'Nguyên vẹn'}
                          </span>
                          {item.nguoiNhanTra ? ` · ${item.nguoiNhanTra}` : ''}
                        </p>
                        {item.ghiChuTra ? (
                          <p className="pt-1 text-[length:var(--text-caption)] leading-relaxed text-[var(--text-primary)] opacity-70 whitespace-pre-line [overflow-wrap:anywhere]">
                            {item.ghiChuTra}
                          </p>
                        ) : null}
                      </div>
                    </div>
                  )}
                </div>
              </SegmentedCardGroup>

              {/* Khối 3: Thông tin tiếp nhận chi tiết */}
              <SegmentedCardGroup tieuDe="Thông tin tiếp nhận" asDl>
                <SegmentedKeyValueRow
                  nen="card"
                  nhan="Khoa / phòng tiếp nhận"
                  giaTri={item.donViMuon}
                />
                <SegmentedKeyValueRow
                  nen="card"
                  nhan="Người tiếp nhận"
                  giaTri={item.nguoiMuon}
                />
                {item.soDienThoai ? (
                  <SegmentedKeyValueRow
                    nen="card"
                    nhan="Số điện thoại"
                    giaTri={item.soDienThoai}
                    mono
                  />
                ) : null}
                <SegmentedKeyValueRow
                  nen="card"
                  nhan="Chế độ kỳ hạn"
                  giaTri={
                    item.denNgay
                      ? `Hẹn thu hồi ${dinhDangNgayIso(item.denNgay)}`
                      : 'Hỗ trợ không kỳ hạn'
                  }
                />
              </SegmentedCardGroup>
            </div>

            <DialogScrollEdge viTri="bottom" />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 px-3.5 pb-3.5 pt-4 sm:px-4">
              <FormActions className="pointer-events-auto justify-between gap-2 pt-0">
                {coQuyenQuanLy ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      onOpenChange(false);
                      onXoa(item);
                    }}
                    className="text-[var(--error)] hover:bg-[var(--error-soft)] hover:text-[var(--error)]"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Xóa phiếu</span>
                  </Button>
                ) : (
                  <span />
                )}

                <div className="flex items-center gap-2">
                  {coQuyenQuanLy && dangMuon ? (
                    <>
                      <Button
                        type="button"
                        variant="control"
                        onClick={() => {
                          onOpenChange(false);
                          onDieuChinh(item);
                        }}
                      >
                        <Edit className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Điều chỉnh</span>
                      </Button>
                      <Button
                        type="button"
                        variant="primary"
                        onClick={() => {
                          onOpenChange(false);
                          onThuHoi(item);
                        }}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Thu hồi thiết bị</span>
                      </Button>
                    </>
                  ) : (
                    <Button
                      type="button"
                      variant="control"
                      onClick={() => onOpenChange(false)}
                      className="min-w-[84px]"
                    >
                      Đóng
                    </Button>
                  )}
                </div>
              </FormActions>
            </div>
          </>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

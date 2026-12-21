'use client';

import { StatusDot } from '@/components/ui/status-badge';
import {
  MAU_TONE_CANH_BAO,
  NHAN_TINH_TRANG_THU_HOI,
  THONG_TIN_TRANG_THAI_DICH_VU,
  type KetQuaMucCanhBaoHan,
  type TinhTrangThuHoi,
  type ToneCanhBaoHan,
  type TrangThaiDichVu,
} from '@/lib/dich-vu-cntt/types';
import { cn } from '@/lib/utils';

export function ChamTrangThaiDichVu({
  trangThai,
  size = 'md',
  className,
}: {
  trangThai: TrangThaiDichVu;
  size?: 'sm' | 'md';
  className?: string;
}) {
  const meta = THONG_TIN_TRANG_THAI_DICH_VU[trangThai];
  if (meta.dotBorderColor) {
    return (
      <span
        aria-hidden="true"
        className={cn(
          'inline-block shrink-0 rounded-full',
          size === 'sm' ? 'h-2 w-2' : 'h-2.5 w-2.5',
          className,
        )}
        style={{
          backgroundColor: meta.dotColor,
          boxShadow: `inset 0 0 0 1.25px ${meta.dotBorderColor}`,
        }}
      />
    );
  }
  return (
    <StatusDot
      color={meta.dotColor}
      className={cn(size === 'sm' ? 'h-2 w-2' : 'h-2.5 w-2.5', className)}
    />
  );
}

export function TrangThaiDichVuBadge({
  trangThai,
  className,
}: {
  trangThai: TrangThaiDichVu;
  className?: string;
}) {
  const meta = THONG_TIN_TRANG_THAI_DICH_VU[trangThai];

  // Trạng thái bình thường hoặc chưa cấp hiển thị tinh gọn, không đóng khung màu để nhường nổi bật cho cảnh báo
  if (trangThai === 'DANG_HOAT_DONG') {
    return (
      <span
        title={meta.moTa}
        className={cn(
          'inline-flex shrink-0 items-center gap-1.5 text-[length:var(--text-caption)] font-medium whitespace-nowrap text-[var(--text-primary)] opacity-80',
          className,
        )}
      >
        <ChamTrangThaiDichVu trangThai={trangThai} size="sm" />
        <span>{meta.nhan}</span>
      </span>
    );
  }

  if (trangThai === 'CHUA_CAP') {
    return (
      <span
        title={meta.moTa}
        className={cn(
          'inline-flex shrink-0 items-center gap-1.5 text-[length:var(--text-caption)] whitespace-nowrap text-[var(--text-primary)] opacity-55',
          className,
        )}
      >
        <ChamTrangThaiDichVu trangThai={trangThai} size="sm" />
        <span>{meta.nhanNgan}</span>
      </span>
    );
  }

  return (
    <span
      title={meta.moTa}
      className={cn(
        'nhan-trang-thai-in inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[length:var(--text-caption)] font-medium whitespace-nowrap',
        className,
      )}
      style={{
        backgroundColor: meta.bgColor,
        color: meta.textColor,
      }}
    >
      <ChamTrangThaiDichVu trangThai={trangThai} size="sm" />
      <span>{meta.nhan}</span>
    </span>
  );
}

/**
 * Nhãn mức cảnh báo thời hạn:
 * - Mức bình thường ("Còn hạn") hiển thị tinh gọn; các mức đến hạn / khẩn cấp / hết hạn đóng pill rõ ràng.
 */
export function MucCanhBaoHanBadge({
  muc,
  className,
}: {
  muc: KetQuaMucCanhBaoHan;
  className?: string;
}) {
  if (muc.mocId === 'con-han') {
    return (
      <span
        title={muc.moTaThongBao}
        className={cn(
          'inline-flex shrink-0 items-center gap-1.5 text-[length:var(--text-caption)] font-medium whitespace-nowrap text-[var(--text-primary)] opacity-80',
          className,
        )}
      >
        <StatusDot color={muc.dotColor} className="h-2 w-2" />
        <span>{muc.nhan}</span>
      </span>
    );
  }

  return (
    <span
      title={muc.moTaThongBao}
      className={cn(
        'nhan-trang-thai-in inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[length:var(--text-caption)] font-medium whitespace-nowrap',
        className,
      )}
      style={{
        backgroundColor: muc.bgColor,
        color: muc.textColor,
      }}
    >
      <StatusDot color={muc.dotColor} className="h-2 w-2" />
      <span>{muc.nhan}</span>
    </span>
  );
}

export function TonePillBadge({
  nhan,
  tone,
  className,
}: {
  nhan: string;
  tone: ToneCanhBaoHan;
  className?: string;
}) {
  const mau = MAU_TONE_CANH_BAO[tone];
  return (
    <span
      className={cn(
        'nhan-trang-thai-in inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[length:var(--text-caption)] font-medium whitespace-nowrap',
        className,
      )}
      style={{
        backgroundColor: mau.bgColor,
        color: mau.textColor,
      }}
    >
      <StatusDot color={mau.dotColor} className="h-2 w-2" />
      <span>{nhan}</span>
    </span>
  );
}

/**
 * Nhãn tình trạng thu hồi dịch vụ:
 * - Với nhân viên đã nghỉ việc (`canhBaoNghiViec={true}`), hiển thị duy nhất nhãn này thay cho trạng thái hoạt động
 *   để tránh chồng 2 badge mâu thuẫn ("Đang hoạt động" + "Chưa thu hồi").
 * - Hỗ trợ đầy đủ cả 3 trạng thái nghiệp vụ: Chưa thu hồi, Đang thu hồi, Đã thu hồi.
 */
export function TinhTrangThuHoiBadge({
  tinhTrang,
  canhBaoNghiViec = false,
  hienThiDaThuHoi = false,
  className,
}: {
  tinhTrang: TinhTrangThuHoi;
  canhBaoNghiViec?: boolean;
  hienThiDaThuHoi?: boolean;
  className?: string;
}) {
  const nhan = NHAN_TINH_TRANG_THU_HOI[tinhTrang];

  if (tinhTrang === 'DANG_THU_HOI') {
    return (
      <span
        className={cn(
          'nhan-trang-thai-in inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[length:var(--text-caption)] font-medium whitespace-nowrap',
          className,
        )}
        style={{
          backgroundColor: 'var(--svc-inactive-bg)',
          color: 'var(--warning)',
        }}
      >
        <ChamTrangThaiDichVu trangThai="CHUA_KICH_HOAT" size="sm" />
        <span>{nhan}</span>
      </span>
    );
  }

  if (tinhTrang === 'CHUA_THU_HOI' && canhBaoNghiViec) {
    return (
      <span
        className={cn(
          'nhan-trang-thai-in inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[length:var(--text-caption)] font-medium whitespace-nowrap',
          className,
        )}
        style={{
          backgroundColor: 'var(--svc-expired-bg)',
          color: 'var(--error)',
        }}
      >
        <ChamTrangThaiDichVu trangThai="DA_HET_HAN" size="sm" />
        <span>Chưa thu hồi</span>
      </span>
    );
  }

  if (tinhTrang === 'DA_THU_HOI' && (canhBaoNghiViec || hienThiDaThuHoi)) {
    const meta = THONG_TIN_TRANG_THAI_DICH_VU.DA_THU_HOI;
    return (
      <span
        title={meta.moTa}
        className={cn(
          'nhan-trang-thai-in inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[length:var(--text-caption)] font-medium whitespace-nowrap',
          className,
        )}
        style={{
          backgroundColor: meta.bgColor,
          color: meta.textColor,
        }}
      >
        <ChamTrangThaiDichVu trangThai="DA_THU_HOI" size="sm" />
        <span>{nhan}</span>
      </span>
    );
  }

  return null;
}

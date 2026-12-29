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

type KichThuocCham = 'xs' | 'sm' | 'md';

const DOT_SIZE_CLASS: Record<KichThuocCham, string> = {
  xs: 'h-[var(--svc-badge-dot-sm)] w-[var(--svc-badge-dot-sm)]',
  sm: 'h-[var(--svc-badge-dot-md)] w-[var(--svc-badge-dot-md)]',
  md: 'h-[var(--svc-badge-dot-lg)] w-[var(--svc-badge-dot-lg)]',
};

/**
 * Chấm màu trạng thái dùng chung duy nhất cho toàn phân hệ Dịch vụ CNTT.
 * Hình học và màu sắc đọc trực tiếp từ bộ token `--svc-*` trong `packages/ui/src/tokens.css`.
 */
export function ChamMauTrangThai({
  dotColor,
  dotBorderColor,
  size = 'sm',
  className,
}: {
  dotColor: string;
  dotBorderColor?: string;
  size?: KichThuocCham;
  className?: string;
}) {
  if (dotBorderColor) {
    return (
      <span
        aria-hidden="true"
        className={cn('inline-block shrink-0 rounded-full', DOT_SIZE_CLASS[size], className)}
        style={{
          backgroundColor: dotColor,
          boxShadow: `inset 0 0 0 var(--svc-badge-dot-ring) ${dotBorderColor}`,
        }}
      />
    );
  }
  return <StatusDot color={dotColor} className={cn(DOT_SIZE_CLASS[size], className)} />;
}

export function ChamTrangThaiDichVu({
  trangThai,
  size = 'md',
  className,
}: {
  trangThai: TrangThaiDichVu;
  size?: KichThuocCham;
  className?: string;
}) {
  const meta = THONG_TIN_TRANG_THAI_DICH_VU[trangThai];
  return (
    <ChamMauTrangThai
      dotColor={meta.dotColor}
      dotBorderColor={meta.dotBorderColor}
      size={size}
      className={className}
    />
  );
}

/**
 * Primitive hiển thị nhãn trạng thái duy nhất toàn phân hệ Dịch vụ CNTT:
 * - `kieu="pill"`: Viên thuốc nền màu nhạt + chấm màu + chữ semantic (dành cho cảnh báo, hết hạn, tạm ngừng, thu hồi).
 * - `kieu="gon"`: Chấm màu + chữ gọn không nền (dành cho trạng thái bình thường / còn trống: Đang hoạt động, Đang dùng, Đang áp dụng, Còn hạn, Chưa cấp, Còn trống).
 */
export function NhanTrangThaiDichVu({
  nhan,
  kieu = 'pill',
  dotColor,
  dotBorderColor,
  textColor,
  bgColor,
  moText = false,
  hienCham = true,
  title,
  className,
}: {
  nhan: string;
  kieu?: 'pill' | 'gon';
  dotColor: string;
  dotBorderColor?: string;
  textColor?: string;
  bgColor?: string;
  moText?: boolean;
  hienCham?: boolean;
  title?: string;
  className?: string;
}) {
  if (kieu === 'gon') {
    return (
      <span
        title={title}
        style={textColor ? { color: textColor } : undefined}
        className={cn(
          'inline-flex shrink-0 items-center gap-[var(--svc-badge-gap)] text-[length:var(--text-caption)] font-normal leading-snug whitespace-nowrap text-[var(--text-primary)]',
          moText && 'opacity-75',
          className,
        )}
      >
        {hienCham ? (
          <ChamMauTrangThai dotColor={dotColor} dotBorderColor={dotBorderColor} size="sm" />
        ) : null}
        <span>{nhan}</span>
      </span>
    );
  }

  return (
    <span
      title={title}
      className={cn(
        'nhan-trang-thai-in inline-flex shrink-0 items-center gap-[var(--svc-badge-gap)] rounded-[var(--svc-badge-radius)] px-[var(--svc-badge-px)] py-[var(--svc-badge-py)] text-[length:var(--text-caption)] font-normal leading-snug whitespace-nowrap',
        className,
      )}
      style={{
        backgroundColor: bgColor,
        color: textColor,
      }}
    >
      {hienCham ? (
        <ChamMauTrangThai dotColor={dotColor} dotBorderColor={dotBorderColor} size="sm" />
      ) : null}
      <span>{nhan}</span>
    </span>
  );
}

export function TrangThaiDichVuBadge({
  trangThai,
  nhanTuyChon,
  titleTuyChon,
  className,
}: {
  trangThai: TrangThaiDichVu;
  nhanTuyChon?: string;
  titleTuyChon?: string;
  className?: string;
}) {
  const meta = THONG_TIN_TRANG_THAI_DICH_VU[trangThai];

  // Trạng thái bình thường hoặc chưa cấp hiển thị tinh gọn (chấm + chữ, không nền) để nhường nổi bật cho cảnh báo
  if (trangThai === 'DANG_HOAT_DONG') {
    return (
      <NhanTrangThaiDichVu
        nhan={nhanTuyChon ?? meta.nhan}
        kieu="gon"
        dotColor={meta.dotColor}
        title={titleTuyChon ?? meta.moTa}
        className={className}
      />
    );
  }

  if (trangThai === 'CHUA_CAP') {
    return (
      <NhanTrangThaiDichVu
        nhan={nhanTuyChon ?? meta.nhanNgan}
        kieu="gon"
        dotColor={meta.dotColor}
        dotBorderColor={meta.dotBorderColor}
        moText
        title={titleTuyChon ?? meta.moTa}
        className={className}
      />
    );
  }

  return (
    <NhanTrangThaiDichVu
      nhan={nhanTuyChon ?? meta.nhan}
      kieu="pill"
      dotColor={meta.dotColor}
      dotBorderColor={meta.dotBorderColor}
      bgColor={meta.bgColor}
      textColor={meta.textColor}
      title={titleTuyChon ?? meta.moTa}
      className={className}
    />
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
      <NhanTrangThaiDichVu
        nhan={muc.nhan}
        kieu="gon"
        dotColor={muc.dotColor}
        title={muc.moTaThongBao}
        className={className}
      />
    );
  }

  return (
    <NhanTrangThaiDichVu
      nhan={muc.nhan}
      kieu="pill"
      dotColor={muc.dotColor}
      bgColor={muc.bgColor}
      textColor={muc.textColor}
      title={muc.moTaThongBao}
      className={className}
    />
  );
}

/**
 * Nhãn trạng thái dùng chung cho tài khoản khoa phòng / dịch vụ đơn vị (Desktop, Mobile & xem trước Excel):
 * - Chưa kích hoạt: chấm rỗng + chữ "Còn trống" gọn.
 * - Có cảnh báo thời hạn / hết hạn: dùng trực tiếp `MucCanhBaoHanBadge` (pill + chấm đồng bộ 100% với Tab Nhân viên & Thời hạn).
 * - Đang dùng bình thường: chấm xanh + chữ "Đang dùng" gọn.
 */
export function TrangThaiTaiKhoanKhoaBadge({
  daKichHoat,
  mucCanhBao,
  className,
}: {
  daKichHoat: boolean;
  mucCanhBao?: KetQuaMucCanhBaoHan | null;
  className?: string;
}) {
  if (!daKichHoat) {
    return (
      <TrangThaiDichVuBadge
        trangThai="CHUA_CAP"
        nhanTuyChon="Còn trống"
        titleTuyChon="Tài khoản chưa kích hoạt hoặc chưa gán máy trạm sử dụng."
        className={className}
      />
    );
  }

  if (mucCanhBao && mucCanhBao.mocId !== 'con-han') {
    return <MucCanhBaoHanBadge muc={mucCanhBao} className={className} />;
  }

  return (
    <TrangThaiDichVuBadge
      trangThai="DANG_HOAT_DONG"
      nhanTuyChon="Đang dùng"
      titleTuyChon="Tài khoản đã kích hoạt và đang sử dụng ổn định."
      className={className}
    />
  );
}

export function TonePillBadge({
  nhan,
  tone,
  kieu = 'pill',
  hienCham = true,
  title,
  className,
}: {
  nhan: string;
  tone: ToneCanhBaoHan;
  kieu?: 'pill' | 'gon';
  hienCham?: boolean;
  title?: string;
  className?: string;
}) {
  const mau = MAU_TONE_CANH_BAO[tone];
  return (
    <NhanTrangThaiDichVu
      nhan={nhan}
      kieu={kieu}
      dotColor={mau.dotColor}
      bgColor={mau.bgColor}
      textColor={kieu === 'pill' ? mau.textColor : undefined}
      hienCham={hienCham}
      title={title}
      className={className}
    />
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
    const meta = THONG_TIN_TRANG_THAI_DICH_VU.CHUA_KICH_HOAT;
    return (
      <NhanTrangThaiDichVu
        nhan={nhan}
        kieu="pill"
        dotColor={meta.dotColor}
        bgColor={meta.bgColor}
        textColor={meta.textColor}
        className={className}
      />
    );
  }

  if (tinhTrang === 'CHUA_THU_HOI' && canhBaoNghiViec) {
    const meta = THONG_TIN_TRANG_THAI_DICH_VU.DA_HET_HAN;
    return (
      <NhanTrangThaiDichVu
        nhan="Chưa thu hồi"
        kieu="pill"
        dotColor={meta.dotColor}
        bgColor={meta.bgColor}
        textColor={meta.textColor}
        className={className}
      />
    );
  }

  if (tinhTrang === 'DA_THU_HOI' && (canhBaoNghiViec || hienThiDaThuHoi)) {
    const meta = THONG_TIN_TRANG_THAI_DICH_VU.DA_THU_HOI;
    return (
      <NhanTrangThaiDichVu
        nhan={nhan}
        kieu="pill"
        dotColor={meta.dotColor}
        dotBorderColor={meta.dotBorderColor}
        bgColor={meta.bgColor}
        textColor={meta.textColor}
        title={meta.moTa}
        className={className}
      />
    );
  }

  return null;
}

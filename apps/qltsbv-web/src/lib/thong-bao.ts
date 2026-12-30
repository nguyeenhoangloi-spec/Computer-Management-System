import { toast, type ExternalToast } from 'sonner';

const THOI_LUONG_MAC_DINH = {
  thanhCong: { ngan: 2800, coMoTa: 3600 },
  thongTin: { ngan: 3000, coMoTa: 3800 },
  canhBao: { ngan: 3800, coMoTa: 4600 },
  loi: { ngan: 4000, coMoTa: 4800 },
} as const;

const MAU_TACH_CAU_HUONG_DAN =
  /^(.+?[.!?])\s+((?:Vui lòng|Kiểm tra|Thử lại|Nhấn|Chọn|Tắt|Cấp quyền|Thay đổi|Đang|Còn|Đồng thời)\b.*)$/;

export interface NoiDungThongBaoDaTach {
  tieuDe: string;
  moTa?: string;
}

/**
 * Tách nội dung thông báo thành Dòng 1 (sự việc chính) và Dòng 2 (chi tiết / bước tiếp theo)
 * một cách có chủ đích:
 * - Nếu người gọi đã truyền `description` tường minh thì giữ nguyên.
 * - Nếu chuỗi có ký tự xuống dòng `\n`, tách ngay tại `\n` đầu tiên.
 * - Nếu chuỗi gồm 2 câu mà câu thứ hai là hướng dẫn / ghi chú tiếp theo, tách riêng sang `description`.
 */
export function tachNoiDungThongBao(
  noiDung: string,
  moTaSanCo?: ExternalToast['description'],
): NoiDungThongBaoDaTach {
  const sach = noiDung.trim();
  if (moTaSanCo !== undefined && moTaSanCo !== null && moTaSanCo !== '') {
    return { tieuDe: sach };
  }

  const viTriXuongDong = sach.indexOf('\n');
  if (viTriXuongDong !== -1) {
    const dongDau = sach.slice(0, viTriXuongDong).trim();
    const phanSau = sach
      .slice(viTriXuongDong + 1)
      .replace(/\n+/g, '\n')
      .trim();
    if (dongDau && phanSau) {
      return { tieuDe: dongDau, moTa: phanSau };
    }
    return { tieuDe: dongDau || phanSau };
  }

  const khopHaiCau = MAU_TACH_CAU_HUONG_DAN.exec(sach);
  if (khopHaiCau?.[1] && khopHaiCau[2]) {
    return {
      tieuDe: khopHaiCau[1].trim(),
      moTa: khopHaiCau[2].trim(),
    };
  }

  return { tieuDe: sach };
}

function gopTuyChon(
  loai: keyof typeof THOI_LUONG_MAC_DINH,
  moTaDaTach: string | undefined,
  tuyChon?: ExternalToast,
): ExternalToast {
  const description = tuyChon?.description ?? moTaDaTach;
  const coMoTa = Boolean(description);
  const thoiLuong =
    tuyChon?.duration ??
    (coMoTa ? THOI_LUONG_MAC_DINH[loai].coMoTa : THOI_LUONG_MAC_DINH[loai].ngan);

  return {
    ...tuyChon,
    ...(description !== undefined ? { description } : {}),
    duration: thoiLuong,
  };
}

function trichThongDiepLoi(err: unknown, macDinh: string): string {
  if (err instanceof Error && err.message.trim().length > 0) {
    return err.message.trim();
  }
  return macDinh;
}

/**
 * Hệ thống phát thông báo chuẩn hóa dùng chung toàn ứng dụng QLHT-IT:
 * - Đủ 5 loại ngữ nghĩa: `thanhCong`, `loi`, `canhBao`, `thongTin`, `dangTai`.
 * - Tự động tách 2 dòng có chủ đích (`title` + `description`) và thời lượng đọc phù hợp.
 */
export const thongBao = {
  thanhCong(noiDung: string, tuyChon?: ExternalToast) {
    const { tieuDe, moTa } = tachNoiDungThongBao(noiDung, tuyChon?.description);
    return toast.success(tieuDe, gopTuyChon('thanhCong', moTa, tuyChon));
  },

  loi(noiDung: string, tuyChon?: ExternalToast) {
    const { tieuDe, moTa } = tachNoiDungThongBao(noiDung, tuyChon?.description);
    return toast.error(tieuDe, gopTuyChon('loi', moTa, tuyChon));
  },

  loiApi(err: unknown, macDinh: string, tuyChon?: ExternalToast) {
    const noiDung = trichThongDiepLoi(err, macDinh);
    return thongBao.loi(noiDung, tuyChon);
  },

  canhBao(noiDung: string, tuyChon?: ExternalToast) {
    const { tieuDe, moTa } = tachNoiDungThongBao(noiDung, tuyChon?.description);
    return toast.warning(tieuDe, gopTuyChon('canhBao', moTa, tuyChon));
  },

  thongTin(noiDung: string, tuyChon?: ExternalToast) {
    const { tieuDe, moTa } = tachNoiDungThongBao(noiDung, tuyChon?.description);
    return toast.info(tieuDe, gopTuyChon('thongTin', moTa, tuyChon));
  },

  dangTai(noiDung: string, tuyChon?: ExternalToast) {
    const { tieuDe, moTa } = tachNoiDungThongBao(noiDung, tuyChon?.description);
    return toast.loading(tieuDe, {
      ...tuyChon,
      ...(tuyChon?.description !== undefined
        ? {}
        : moTa
          ? { description: moTa }
          : {}),
    });
  },

  dong(id?: string | number) {
    toast.dismiss(id);
  },
};

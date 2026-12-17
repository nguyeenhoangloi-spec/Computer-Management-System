import {
  CHE_DO_HIEN_THI_KHONG_CO_QUYEN,
  CHE_DO_QUYEN_RIENG,
  TAT_CA_MA_QUYEN,
  layThongTinQuyen,
  type CheDoHienThiKhongCoQuyen,
  type CheDoQuyenRieng,
  type ChiTietTuChoiQuyen,
} from '@qltsbv/types';
import type { NguoiDungXacThuc } from '../decorators/auth.decorators';

export function chuanHoaCheDoHienThi(raw?: string | null): CheDoHienThiKhongCoQuyen {
  return raw === CHE_DO_HIEN_THI_KHONG_CO_QUYEN.HIEN_KHOA
    ? CHE_DO_HIEN_THI_KHONG_CO_QUYEN.HIEN_KHOA
    : CHE_DO_HIEN_THI_KHONG_CO_QUYEN.AN;
}

export function tinhQuyenHieuLuc(
  quyenTuVaiTro: Iterable<string>,
  quyenRieng: Array<{ maQuyen: string; cheDo: CheDoQuyenRieng | string }>,
  options?: { laRoot?: boolean; tatCaQuyenHeThong?: Iterable<string> },
): string[] {
  if (options?.laRoot) {
    const all = new Set<string>(TAT_CA_MA_QUYEN);
    for (const q of quyenTuVaiTro) all.add(q);
    if (options.tatCaQuyenHeThong) {
      for (const q of options.tatCaQuyenHeThong) all.add(q);
    }
    return [...all].sort();
  }
  const effective = new Set<string>(quyenTuVaiTro);
  for (const item of quyenRieng) {
    if (item.cheDo === CHE_DO_QUYEN_RIENG.CAP_THEM) {
      effective.add(item.maQuyen);
    }
  }
  for (const item of quyenRieng) {
    if (item.cheDo === CHE_DO_QUYEN_RIENG.THU_HOI) {
      effective.delete(item.maQuyen);
    }
  }
  return [...effective].sort();
}

export function taoChiTietTuChoiQuyen(params: {
  loaiTuChoi: ChiTietTuChoiQuyen['loaiTuChoi'];
  user?: NguoiDungXacThuc;
  quyenYeuCau?: string[];
  quyenThieu?: string[];
  duongDanApi?: string;
  phuongThuc?: string;
  tenChucNang?: string;
  doiTuongBiChan?: string;
}): ChiTietTuChoiQuyen {
  const missingList = (params.quyenThieu ?? []).map((ma) => {
    const info = layThongTinQuyen(ma);
    return {
      maQuyen: info.maQuyen,
      tenQuyen: info.tenQuyen,
      nhomQuyen: info.nhomQuyen,
      tenNhomQuyen: info.tenNhomQuyen,
    };
  });

  const firstMissing = missingList[0]?.maQuyen;
  const firstRole = params.user?.vaiTro[0]?.maVaiTro;

  let duongDanQuanTriVaiTro: string | undefined;
  let duongDanQuanTriNguoiDung: string | undefined;

  if (params.loaiTuChoi === 'THIEU_QUYEN' && firstMissing) {
    const qsVaiTro = new URLSearchParams({ quyen: firstMissing });
    if (firstRole) qsVaiTro.set('vaiTro', firstRole);
    duongDanQuanTriVaiTro = `/quan-tri/phan-quyen?${qsVaiTro.toString()}`;

    if (params.user?.tenDangNhap) {
      const qsNd = new URLSearchParams({
        timKiem: params.user.tenDangNhap,
        moPhanQuyen: firstMissing,
      });
      duongDanQuanTriNguoiDung = `/quan-tri/nguoi-dung?${qsNd.toString()}`;
    }
  } else if (params.loaiTuChoi === 'PHAM_VI_DU_LIEU' && params.user?.tenDangNhap) {
    const qsNd = new URLSearchParams({
      timKiem: params.user.tenDangNhap,
      moPhamVi: '1',
    });
    duongDanQuanTriNguoiDung = `/quan-tri/nguoi-dung?${qsNd.toString()}`;
  }

  return {
    loaiTuChoi: params.loaiTuChoi,
    ...(params.quyenYeuCau ? { quyenYeuCau: params.quyenYeuCau } : {}),
    ...(missingList.length > 0 ? { quyenThieu: missingList } : {}),
    ...(params.duongDanApi ? { duongDanApi: params.duongDanApi } : {}),
    ...(params.phuongThuc ? { phuongThuc: params.phuongThuc } : {}),
    ...(params.tenChucNang ? { tenChucNang: params.tenChucNang } : {}),
    ...(params.doiTuongBiChan ? { doiTuongBiChan: params.doiTuongBiChan } : {}),
    ...(params.user
      ? {
          phamViHienTai: params.user.phamViDuLieu,
          khoaPhongPhamVi: params.user.khoaPhongPhamVi.map((k) => k.tenKhoaPhong),
          coSoPhamVi: (params.user.coSoPhamVi ?? []).map((c) => c.tenCoSo),
          taiKhoan: {
            id: params.user.id,
            tenDangNhap: params.user.tenDangNhap,
            hoTen: params.user.hoTen,
            vaiTro: params.user.vaiTro.map((v) => ({
              maVaiTro: v.maVaiTro,
              tenVaiTro: v.tenVaiTro,
            })),
          },
        }
      : {}),
    ...(duongDanQuanTriVaiTro ? { duongDanQuanTriVaiTro } : {}),
    ...(duongDanQuanTriNguoiDung ? { duongDanQuanTriNguoiDung } : {}),
    thoiDiem: new Date().toISOString(),
  };
}

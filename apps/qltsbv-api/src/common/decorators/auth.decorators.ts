import { createParamDecorator, ExecutionContext, SetMetadata } from '@nestjs/common';
import type {
  CheDoHienThiKhongCoQuyen,
  CoSoTomTat,
  HanKhongHoatDongPhienNgay,
  MaQuyen,
  PhamViDuLieu,
  QuyenRiengItem,
} from '@qltsbv/types';

export const IS_PUBLIC_KEY = 'qltsbv:isPublic';
export const ALLOW_AUTHENTICATED_ONLY_KEY = 'qltsbv:allowAuthenticatedOnly';
export const ALLOW_FORCED_PW_CHANGE_KEY = 'qltsbv:allowForcedPasswordChange';
export const REQUIRED_PERMISSIONS_KEY = 'qltsbv:requiredPermissions';

export interface NguoiDungXacThuc {
  id: string;
  phienId: string;
  tenDangNhap: string;
  hoTen: string;
  email: string;
  chucDanh: string | null;
  soDienThoai?: string | null;
  anhDaiDien?: string | null;
  hanKhongHoatDongPhienNgay?: HanKhongHoatDongPhienNgay;
  mfaDaBat: boolean;
  buocDoiMatKhau: boolean;
  cheDoHienThiKhongCoQuyen: CheDoHienThiKhongCoQuyen;
  phamViDuLieu: PhamViDuLieu;
  vaiTro: Array<{ id: string; maVaiTro: string; tenVaiTro: string }>;
  quyen: string[];
  quyenTuVaiTro: string[];
  quyenRieng: QuyenRiengItem[];
  khoaPhongIds: string[];
  coSoIds: string[];
  khoaPhongPhamVi: Array<{ id: string; maKhoaPhong: string; tenKhoaPhong: string }>;
  coSoPhamVi: CoSoTomTat[];
}

export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);
export const AllowAuthenticatedOnly = () => SetMetadata(ALLOW_AUTHENTICATED_ONLY_KEY, true);
export const AllowDuringForcedPasswordChange = () =>
  SetMetadata(ALLOW_FORCED_PW_CHANGE_KEY, true);
export const RequirePermissions = (...permissions: MaQuyen[]) =>
  SetMetadata(REQUIRED_PERMISSIONS_KEY, permissions);

export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): NguoiDungXacThuc => {
    const request = ctx.switchToHttp().getRequest<{ user: NguoiDungXacThuc }>();
    return request.user;
  },
);

export interface ThongTinXacThucNgoai {
  nhaCungCap: 'AD' | 'LDAP' | 'OIDC';
  maDinhDanhNgoai: string;
  tenDangNhap: string;
  email: string;
  hoTen: string;
  nhomQuyen?: string[];
}

export interface NhaCungCapXacThucNgoai {
  xacThuc(tenDangNhap: string, matKhau: string): Promise<ThongTinXacThucNgoai | null>;
}

export const NHA_CUNG_CAP_XAC_THUC_NGOAI = Symbol('NHA_CUNG_CAP_XAC_THUC_NGOAI');

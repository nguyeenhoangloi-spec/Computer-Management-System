import { z } from 'zod';
import {
  CHE_DO_MAT_KHAU_KHOI_TAO,
  CHE_DO_QUYEN_RIENG,
  LOAI_MAY_TINH,
  LOAI_O_CUNG,
  MUC_DO_QUAN_TRONG,
  NHOM_THIET_BI_CNTT,
  PHAM_VI_DU_LIEU,
  TAN_SUAT_SU_DUNG,
  TRANG_THAI_TAI_SAN,
} from '@qltsbv/types';
import { kiemTraIpHopLe, kiemTraMacHopLe } from './normalizers';

const trangThaiValues = Object.values(TRANG_THAI_TAI_SAN) as [string, ...string[]];
const mucDoValues = Object.values(MUC_DO_QUAN_TRONG) as [string, ...string[]];
const loaiMayValues = Object.values(LOAI_MAY_TINH) as [string, ...string[]];
const loaiOCungValues = Object.values(LOAI_O_CUNG) as [string, ...string[]];
const phamViValues = Object.values(PHAM_VI_DU_LIEU) as [string, ...string[]];
const nhomThietBiCnttValues = Object.values(NHOM_THIET_BI_CNTT) as [string, ...string[]];
const tanSuatSuDungValues = Object.values(TAN_SUAT_SU_DUNG) as [string, ...string[]];
const cheDoMatKhauValues = Object.values(CHE_DO_MAT_KHAU_KHOI_TAO) as [string, ...string[]];
const cheDoQuyenRiengValues = Object.values(CHE_DO_QUYEN_RIENG) as [string, ...string[]];

export const dangNhapSchema = z.object({
  tenDangNhap: z
    .string()
    .trim()
    .min(3, 'Tên đăng nhập tối thiểu 3 ký tự')
    .max(64, 'Tên đăng nhập tối đa 64 ký tự'),
  matKhau: z.string().min(6, 'Vui lòng nhập mật khẩu').max(128, 'Mật khẩu quá dài'),
  ghiNho: z.boolean().optional().default(false),
  maMfa: z
    .string()
    .trim()
    .regex(/^\d{6}$/, 'Mã MFA phải gồm đúng 6 chữ số')
    .optional(),
});

export const matKhauManhSchema = z
  .string()
  .min(12, 'Mật khẩu phải có ít nhất 12 ký tự')
  .max(128, 'Mật khẩu tối đa 128 ký tự')
  .regex(/[A-Z]/, 'Mật khẩu phải có ít nhất 1 chữ hoa')
  .regex(/[a-z]/, 'Mật khẩu phải có ít nhất 1 chữ thường')
  .regex(/\d/, 'Mật khẩu phải có ít nhất 1 chữ số')
  .regex(/[^A-Za-z0-9]/, 'Mật khẩu phải có ít nhất 1 ký tự đặc biệt');

export const matKhauMacDinhSchema = z
  .string()
  .trim()
  .min(6, 'Mật khẩu mặc định phải có ít nhất 6 ký tự')
  .max(64, 'Mật khẩu mặc định tối đa 64 ký tự');

export const doiMatKhauSchema = z.object({
  matKhauHienTai: z.string().min(1, 'Vui lòng nhập mật khẩu hiện tại'),
  matKhauMoi: matKhauManhSchema,
});

export const xacNhanMfaSchema = z.object({
  maTotp: z
    .string()
    .trim()
    .regex(/^\d{6}$/, 'Mã xác thực gồm đúng 6 chữ số'),
});

export const oCungInputSchema = z
  .object({
    tenOCung: z.string().trim().min(1, 'Tên ổ cứng không được để trống').max(120),
    loaiOCung: z.enum(loaiOCungValues),
    dungLuongGb: z.number().int().min(1, 'Dung lượng phải > 0').max(100000),
    conTrongGb: z.number().int().min(0).max(100000).nullable().optional(),
    sucKhoeSmart: z.string().trim().max(64).nullable().optional(),
  })
  .refine(
    (d) => d.conTrongGb === undefined || d.conTrongGb === null || d.conTrongGb <= d.dungLuongGb,
    {
      message: 'Dung lượng còn trống không được vượt quá tổng dung lượng ổ cứng',
      path: ['conTrongGb'],
    },
  );

export const cardMangInputSchema = z.object({
  tenAdapter: z.string().trim().min(1, 'Tên card mạng không được để trống').max(120),
  diaChiIp: z
    .string()
    .trim()
    .max(64)
    .refine((v) => kiemTraIpHopLe(v), 'Địa chỉ IPv4/IPv6 không hợp lệ')
    .nullable()
    .optional(),
  diaChiIpv6: z
    .string()
    .trim()
    .max(64)
    .refine((v) => kiemTraIpHopLe(v), 'Địa chỉ IPv6 không hợp lệ')
    .nullable()
    .optional(),
  diaChiMac: z
    .string()
    .trim()
    .max(32)
    .refine((v) => kiemTraMacHopLe(v), 'Địa chỉ MAC không hợp lệ')
    .nullable()
    .optional(),
  gateway: z.string().trim().max(64).nullable().optional(),
  dns: z.string().trim().max(128).nullable().optional(),
  vlan: z.string().trim().max(32).nullable().optional(),
  laCardChinh: z.boolean().default(false),
});

export const thietBiNgoaiViInputSchema = z.object({
  loaiThietBi: z.string().trim().min(1, 'Loại thiết bị không được trống').max(64),
  tenThietBi: z.string().trim().min(1, 'Tên thiết bị không được trống').max(160),
  hangSanXuat: z.string().trim().max(80).nullable().optional(),
  serialNumber: z.string().trim().max(100).nullable().optional(),
  tinhTrang: z.string().trim().max(64).nullable().optional(),
});

const taoMayTinhBaseSchema = z.object({
  maTaiSan: z.string().trim().min(3, 'Mã tài sản tối thiểu 3 ký tự').max(50),
  maMayTinh: z.string().trim().min(3, 'Mã máy tính tối thiểu 3 ký tự').max(50),
  tenMay: z.string().trim().min(2, 'Tên máy tính tối thiểu 2 ký tự').max(160),
  hostname: z
    .string()
    .trim()
    .min(2, 'Hostname tối thiểu 2 ký tự')
    .max(120)
    .refine((v) => !/\s/.test(v), 'Hostname không được chứa khoảng trắng'),
  serialNumber: z.string().trim().max(100).nullable().optional(),
  loaiMay: z.enum(loaiMayValues).default(LOAI_MAY_TINH.MAY_BAN),
  hangSanXuat: z.string().trim().max(100).nullable().optional(),
  model: z.string().trim().max(120).nullable().optional(),
  khoaPhongId: z.string().uuid('Khoa phòng không hợp lệ'),
  viTriId: z.string().uuid('Vị trí không hợp lệ').nullable().optional(),
  nguoiSuDung: z.string().trim().max(120).nullable().optional(),
  nguoiPhuTrach: z.string().trim().max(120).nullable().optional(),
  mucDichSuDung: z.string().trim().max(240).nullable().optional(),
  trangThai: z.enum(trangThaiValues).default(TRANG_THAI_TAI_SAN.DANG_SU_DUNG),
  mucDoQuanTrong: z.enum(mucDoValues).default(MUC_DO_QUAN_TRONG.TRUNG_BINH),
  ngayMua: z.string().datetime().nullable().optional(),
  ngayDuaVaoSuDung: z.string().datetime().nullable().optional(),
  giaTriMua: z.number().min(0).max(10000000000).nullable().optional(),
  hanBaoHanh: z.string().datetime().nullable().optional(),
  ghiChuKyThuat: z.string().trim().max(2000).nullable().optional(),
  cauHinh: z
    .object({
      cpu: z.string().trim().max(160).nullable().optional(),
      theHeCpu: z.string().trim().max(80).nullable().optional(),
      soNhan: z.number().int().min(1).max(256).nullable().optional(),
      soLuong: z.number().int().min(1).max(512).nullable().optional(),
      ramGb: z.number().int().min(1).max(4096).nullable().optional(),
      loaiRam: z.string().trim().max(64).nullable().optional(),
      soKheRam: z.number().int().min(1).max(32).nullable().optional(),
      mainboard: z.string().trim().max(160).nullable().optional(),
      biosUefi: z.string().trim().max(120).nullable().optional(),
      gpu: z.string().trim().max(160).nullable().optional(),
      tpmPhienBan: z.string().trim().max(32).nullable().optional(),
      secureBoot: z.boolean().optional().default(false),
      manHinh: z.string().trim().max(160).nullable().optional(),
      banPhim: z.string().trim().max(120).nullable().optional(),
      chuot: z.string().trim().max(120).nullable().optional(),
      domainWorkgroup: z.string().trim().max(120).nullable().optional(),
      heDieuHanh: z.string().trim().max(120).nullable().optional(),
      phienBanOs: z.string().trim().max(80).nullable().optional(),
      osBuild: z.string().trim().max(64).nullable().optional(),
      kienTrucOs: z.string().trim().max(32).nullable().optional(),
      trangThaiKichHoatOs: z.string().trim().max(64).nullable().optional(),
      antivirus: z.string().trim().max(120).nullable().optional(),
      phienBanAntivirus: z.string().trim().max(64).nullable().optional(),
      trangThaiCapNhat: z.string().trim().max(64).nullable().optional(),
      maHoaODia: z.boolean().optional().default(false),
      trangThaiBaoMat: z.string().trim().max(64).nullable().optional(),
    })
    .optional(),
  oCung: z.array(oCungInputSchema).optional().default([]),
  cardMang: z.array(cardMangInputSchema).optional().default([]),
  thietBiNgoaiVi: z.array(thietBiNgoaiViInputSchema).optional().default([]),
});

function kiemTraBatBienNgayMayTinhSchema(
  data: {
    ngayMua?: string | null;
    ngayDuaVaoSuDung?: string | null;
    hanBaoHanh?: string | null;
  },
  ctx: z.RefinementCtx,
): void {
  const tMua = typeof data.ngayMua === 'string' ? Date.parse(data.ngayMua) : Number.NaN;
  const tSuDung =
    typeof data.ngayDuaVaoSuDung === 'string' ? Date.parse(data.ngayDuaVaoSuDung) : Number.NaN;
  const tBaoHanh = typeof data.hanBaoHanh === 'string' ? Date.parse(data.hanBaoHanh) : Number.NaN;

  if (!Number.isNaN(tMua) && !Number.isNaN(tBaoHanh) && tBaoHanh < tMua) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['hanBaoHanh'],
      message: 'Hạn bảo hành không được nhỏ hơn ngày mua thiết bị',
    });
  }

  if (!Number.isNaN(tMua) && !Number.isNaN(tSuDung) && tSuDung < tMua) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['ngayDuaVaoSuDung'],
      message: 'Ngày đưa vào sử dụng không được nhỏ hơn ngày mua thiết bị',
    });
  }
}

export const taoMayTinhSchema = taoMayTinhBaseSchema.superRefine(kiemTraBatBienNgayMayTinhSchema);

export const capNhatMayTinhSchema = taoMayTinhBaseSchema
  .partial()
  .extend({
    phienBan: z.number().int().min(1, 'Thiếu số phiên bản chống xung đột'),
    lyDoThayDoi: z.string().trim().max(500).optional(),
  })
  .superRefine(kiemTraBatBienNgayMayTinhSchema);

export const capNhatHangLoatMayTinhSchema = z
  .object({
    ids: z.array(z.string().uuid()).min(1, 'Cần chọn ít nhất 1 máy tính').max(200),
    trangThai: z.enum(trangThaiValues).optional(),
    khoaPhongId: z.string().uuid().optional(),
    mucDoQuanTrong: z.enum(mucDoValues).optional(),
    lyDo: z.string().trim().min(2, 'Vui lòng nhập lý do cập nhật hàng loạt').max(500),
  })
  .refine((d) => Boolean(d.trangThai || d.khoaPhongId || d.mucDoQuanTrong), {
    message:
      'Vui lòng chọn ít nhất một thông tin cần cập nhật (trạng thái, khoa phòng hoặc mức độ quan trọng)',
  });

export const taoKhoaPhongSchema = z.object({
  maKhoaPhong: z.string().trim().min(2).max(32),
  tenKhoaPhong: z.string().trim().min(2).max(160),
  coSoId: z.string().uuid().nullable().optional(),
  toaNhaId: z.string().uuid().nullable().optional(),
  tangId: z.string().uuid().nullable().optional(),
  truongKhoa: z.string().trim().max(120).nullable().optional(),
  soDienThoai: z.string().trim().max(32).nullable().optional(),
});

export const taoNguoiDungSchema = z
  .object({
    tenDangNhap: z
      .string()
      .trim()
      .min(3, 'Tên đăng nhập tối thiểu 3 ký tự')
      .max(64, 'Tên đăng nhập tối đa 64 ký tự')
      .regex(/^[a-zA-Z0-9._-]+$/, 'Tên đăng nhập chỉ gồm chữ không dấu, số và ký tự . _ -'),
    hoTen: z.string().trim().min(2, 'Họ và tên tối thiểu 2 ký tự').max(120),
    email: z.string().trim().email('Email không hợp lệ').max(160),
    cheDoMatKhau: z.enum(cheDoMatKhauValues).default(CHE_DO_MAT_KHAU_KHOI_TAO.MAC_DINH),
    matKhau: z.string().optional(),
    buocDoiMatKhau: z.boolean().optional(),
    chucDanh: z.string().trim().max(120).nullable().optional(),
    phamViDuLieu: z.enum(phamViValues).default(PHAM_VI_DU_LIEU.THEO_KHOA_PHONG),
    vaiTroIds: z.array(z.string().uuid()).min(1, 'Phải chọn ít nhất 1 vai trò'),
    khoaPhongIds: z.array(z.string().uuid()).optional().default([]),
    coSoIds: z.array(z.string().uuid()).optional().default([]),
  })
  .superRefine((data, ctx) => {
    if (data.cheDoMatKhau === CHE_DO_MAT_KHAU_KHOI_TAO.TUY_CHON) {
      const mk = data.matKhau ?? '';
      if (!mk) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['matKhau'],
          message: 'Vui lòng nhập mật khẩu khởi tạo',
        });
      } else if (data.buocDoiMatKhau === false) {
        const parsed = matKhauManhSchema.safeParse(mk);
        if (!parsed.success) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ['matKhau'],
            message: parsed.error.issues[0]?.message ?? 'Mật khẩu chưa đủ mạnh',
          });
        }
      } else {
        const parsed = matKhauMacDinhSchema.safeParse(mk);
        if (!parsed.success) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ['matKhau'],
            message: parsed.error.issues[0]?.message ?? 'Mật khẩu tạm tối thiểu 6 ký tự',
          });
        }
      }
    }

    if (
      data.phamViDuLieu === PHAM_VI_DU_LIEU.THEO_KHOA_PHONG &&
      (!data.khoaPhongIds || data.khoaPhongIds.length === 0)
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['khoaPhongIds'],
        message: 'Cần chọn ít nhất 1 khoa phòng cho phạm vi theo khoa phòng',
      });
    }

    if (
      data.phamViDuLieu === PHAM_VI_DU_LIEU.THEO_CO_SO &&
      (!data.coSoIds || data.coSoIds.length === 0)
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['coSoIds'],
        message: 'Cần chọn ít nhất 1 cơ sở cho phạm vi theo cơ sở',
      });
    }
  });

export const capNhatNguoiDungSchema = z
  .object({
    hoTen: z.string().trim().min(2, 'Họ và tên tối thiểu 2 ký tự').max(120).optional(),
    email: z.string().trim().email('Email không hợp lệ').max(160).optional(),
    chucDanh: z.string().trim().max(120).nullable().optional(),
    dangHoatDong: z.boolean().optional(),
    daKhoa: z.boolean().optional(),
    buocDoiMatKhau: z.boolean().optional(),
    phamViDuLieu: z.enum(phamViValues).optional(),
    vaiTroIds: z.array(z.string().uuid()).min(1, 'Phải chọn ít nhất 1 vai trò').optional(),
    khoaPhongIds: z.array(z.string().uuid()).optional(),
    coSoIds: z.array(z.string().uuid()).optional(),
  })
  .superRefine((data, ctx) => {
    if (
      data.phamViDuLieu === PHAM_VI_DU_LIEU.THEO_KHOA_PHONG &&
      data.khoaPhongIds !== undefined &&
      data.khoaPhongIds.length === 0
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['khoaPhongIds'],
        message: 'Cần chọn ít nhất 1 khoa phòng cho phạm vi theo khoa phòng',
      });
    }
    if (
      data.phamViDuLieu === PHAM_VI_DU_LIEU.THEO_CO_SO &&
      data.coSoIds !== undefined &&
      data.coSoIds.length === 0
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['coSoIds'],
        message: 'Cần chọn ít nhất 1 cơ sở cho phạm vi theo cơ sở',
      });
    }
  });

export const datLaiMatKhauSchema = z
  .object({
    cheDoMatKhau: z.enum(cheDoMatKhauValues).default(CHE_DO_MAT_KHAU_KHOI_TAO.MAC_DINH),
    matKhau: z.string().optional(),
    buocDoiMatKhau: z.boolean().optional().default(true),
    thuHoiTatCaPhien: z.boolean().optional().default(true),
  })
  .superRefine((data, ctx) => {
    if (data.cheDoMatKhau === CHE_DO_MAT_KHAU_KHOI_TAO.TUY_CHON) {
      const mk = data.matKhau ?? '';
      if (!mk) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['matKhau'],
          message: 'Vui lòng nhập mật khẩu mới',
        });
      } else if (data.buocDoiMatKhau === false) {
        const parsed = matKhauManhSchema.safeParse(mk);
        if (!parsed.success) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ['matKhau'],
            message: parsed.error.issues[0]?.message ?? 'Mật khẩu chưa đủ mạnh',
          });
        }
      } else {
        const parsed = matKhauMacDinhSchema.safeParse(mk);
        if (!parsed.success) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ['matKhau'],
            message: parsed.error.issues[0]?.message ?? 'Mật khẩu tạm tối thiểu 6 ký tự',
          });
        }
      }
    }
  });

export const capNhatQuyenRiengSchema = z.object({
  danhSach: z.array(
    z.object({
      quyenId: z.string().uuid('Mã quyền không hợp lệ'),
      cheDo: z.enum(cheDoQuyenRiengValues),
      lyDo: z.string().trim().max(300).nullable().optional(),
    }),
  ),
  thuHoiPhien: z.boolean().optional().default(false),
});

export const taoVaiTroSchema = z.object({
  maVaiTro: z
    .string()
    .trim()
    .min(2)
    .max(64)
    .regex(/^[a-z0-9_]+$/, 'Mã vai trò chỉ gồm chữ thường không dấu, số và dấu _'),
  tenVaiTro: z.string().trim().min(2).max(120),
  moTa: z.string().trim().max(500).nullable().optional(),
  quyenIds: z.array(z.string().uuid()).optional().default([]),
});

export const capNhatQuyenVaiTroSchema = z.object({
  quyenIds: z.array(z.string().uuid()),
});

export const capNhatCauHinhSchema = z.object({
  giaTri: z.string().trim().min(1, 'Giá trị cấu hình không được rỗng').max(1000),
});

export const xoaHangLoatMayTinhSchema = z
  .object({
    ids: z.array(z.string().uuid()).max(200).optional(),
    phongLamViecId: z.string().uuid().optional(),
    khoaPhongId: z.string().uuid().optional(),
    lyDo: z
      .string()
      .trim()
      .min(2, 'Vui lòng nhập lý do')
      .max(500)
      .default('Lưu trữ khỏi sơ đồ phòng'),
  })
  .refine(
    (d) => (d.ids && d.ids.length > 0) || Boolean(d.phongLamViecId) || Boolean(d.khoaPhongId),
    { message: 'Cần chọn máy tính, phòng làm việc hoặc khoa phòng để xóa' },
  );

export const taoPhongLamViecSchema = z.object({
  maPhong: z.string().trim().min(2, 'Mã phòng tối thiểu 2 ký tự').max(32),
  tenPhong: z.string().trim().min(2, 'Tên phòng tối thiểu 2 ký tự').max(160),
});

export const taoThietBiCnttSchema = z.object({
  thuTu: z.number().int().min(1).max(9999).optional(),
  tenThietBi: z.string().trim().min(2, 'Tên thiết bị tối thiểu 2 ký tự').max(1000),
  nhomThietBi: z.enum(nhomThietBiCnttValues).default(NHOM_THIET_BI_CNTT.HA_TANG_CNTT),
  model: z.string().trim().max(160).nullable().optional(),
  serialNumber: z.string().trim().max(120).nullable().optional(),
  hangSanXuat: z.string().trim().max(120).nullable().optional(),
  xuatXu: z.string().trim().max(120).nullable().optional(),
  namSanXuat: z.number().int().min(1990).max(2100).nullable().optional(),
  soLuongBanGiao: z.number().int().min(0).max(100000).default(1),
  soLuongThucTe: z.number().int().min(0).max(100000).nullable().optional(),
  soLuongHong: z.number().int().min(0).max(100000).default(0),
  tanSuatSuDung: z.enum(tanSuatSuDungValues).nullable().optional(),
  nguoiPhuTrach: z.string().trim().max(160).nullable().optional(),
  ghiChu: z.string().trim().max(1500).nullable().optional(),
});

export const capNhatThietBiCnttSchema = taoThietBiCnttSchema.partial();

export const capNhatBoTriMaySoDoSchema = z
  .object({
    khoaPhongKey: z.string().trim().min(2, 'Thiếu khóa phòng').max(120),
    toaDoX: z.number().finite().min(0).max(120).nullable(),
    toaDoY: z.number().finite().min(0).max(120).nullable(),
    huongQuay: z.number().int().min(-180).max(360).nullable(),
    daThietLapHuong: z.boolean().default(true),
    kieuBan: z.enum(['quay', 'lanh-dao', 'rack', 'ban-may']).optional().default('ban-may'),
    anKhoiSoDo: z.boolean().default(false),
    moTaViTri: z.string().trim().max(300).nullable().optional(),
  })
  .refine(
    (d) => d.anKhoiSoDo || (typeof d.toaDoX === 'number' && typeof d.toaDoY === 'number'),
    { message: 'Cần có tọa độ (x, y) hợp lệ khi đặt máy lên sơ đồ phòng.' },
  );

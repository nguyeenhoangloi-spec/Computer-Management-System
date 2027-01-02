import { z } from 'zod';
import {
  CHE_DO_MAT_KHAU_KHOI_TAO,
  CHE_DO_QUYEN_RIENG,
  KIEU_TRUONG_DICH_VU_CNTT,
  LOAI_MAY_TINH,
  LOAI_O_CUNG,
  MA_MAU_EMAIL_NHAC_HAN,
  MUC_DO_QUAN_TRONG,
  NGUON_NHAC_HAN_GMAIL,
  NHOM_THIET_BI_CNTT,
  PHAM_VI_DICH_VU_CNTT,
  PHAM_VI_DU_LIEU,
  TAN_SUAT_SU_DUNG,
  TINH_TRANG_THU_HOI_DV,
  TINH_TRANG_TRA_THIET_BI,
  TONE_CANH_BAO_HAN,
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
const tinhTrangTraThietBiValues = Object.values(TINH_TRANG_TRA_THIET_BI) as [
  string,
  ...string[],
];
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

export const chuyenTaiKhoanSchema = z.object({
  nguoiDungId: z.string().uuid('Mã tài khoản không hợp lệ'),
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

const ANH_DAI_DIEN_DATA_URL_REGEX = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/;

export const capNhatHoSoCaNhanSchema = z.object({
  hoTen: z
    .string()
    .trim()
    .min(2, 'Họ và tên tối thiểu 2 ký tự')
    .max(120, 'Họ và tên tối đa 120 ký tự'),
  email: z
    .string()
    .trim()
    .email('Địa chỉ email không hợp lệ')
    .max(160, 'Địa chỉ email tối đa 160 ký tự')
    .optional(),
  chucDanh: z
    .string()
    .trim()
    .max(120, 'Chức danh tối đa 120 ký tự')
    .nullable()
    .optional(),
  soDienThoai: z
    .string()
    .trim()
    .max(32, 'Số điện thoại tối đa 32 ký tự')
    .regex(/^[0-9+\-().\s]*$/, 'Số điện thoại chỉ gồm chữ số và ký tự + - ( )')
    .nullable()
    .optional(),
  anhDaiDien: z
    .union([
      z
        .string()
        .max(90_000, 'Ảnh đại diện quá lớn, vui lòng chọn ảnh nhỏ hơn')
        .regex(
          ANH_DAI_DIEN_DATA_URL_REGEX,
          'Ảnh đại diện phải là định dạng PNG, JPEG hoặc WebP hợp lệ',
        ),
      z.null(),
    ])
    .optional(),
});
export type CapNhatHoSoCaNhanInput = z.infer<typeof capNhatHoSoCaNhanSchema>;

export const xacNhanMfaSchema = z.object({
  maTotp: z
    .string()
    .trim()
    .regex(/^\d{6}$/, 'Mã xác thực gồm đúng 6 chữ số'),
});

export const capNhatHanKhongHoatDongPhienSchema = z.object({
  hanKhongHoatDongPhienNgay: z.union(
    [z.literal(7), z.literal(30), z.literal(90), z.literal(180)],
    {
      errorMap: () => ({
        message: 'Thời hạn không hoạt động chỉ nhận 1 tuần, 1 tháng, 3 tháng hoặc 6 tháng',
      }),
    },
  ),
});
export type CapNhatHanKhongHoatDongPhienInput = z.infer<
  typeof capNhatHanKhongHoatDongPhienSchema
>;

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

// ============================================================================
// GIAM SAT HA TANG ZABBIX (READ-ONLY)
// ============================================================================

const CONG_NOI_BO_CAM_ZABBIX = new Set([
  '21',
  '22',
  '23',
  '25',
  '110',
  '143',
  '465',
  '587',
  '1433',
  '1521',
  '3306',
  '3389',
  '5432',
  '6379',
  '11211',
  '27017',
]);

export function kiemTraHostSsrfBiChan(hostnameRaw: string): boolean {
  const host = hostnameRaw.trim().toLowerCase().replace(/^\[|\]$/g, '');
  if (!host) return true;
  if (
    host === '0.0.0.0' ||
    host === '::' ||
    /^0(?::0){1,7}$/.test(host) ||
    host === '::ffff:0.0.0.0' ||
    host.startsWith('169.254.') ||
    host.startsWith('::ffff:169.254.') ||
    host.startsWith('fe80:') ||
    host === '100.100.100.200' ||
    host === 'metadata.google.internal' ||
    host.endsWith('.metadata.google.internal') ||
    host === 'metadata.goog'
  ) {
    return true;
  }
  return false;
}

export function kiemTraZabbixUrlAnToan(val: string): boolean {
  try {
    const u = new URL(val);
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return false;
    if (u.username !== '' || u.password !== '') return false;
    if (kiemTraHostSsrfBiChan(u.hostname)) return false;
    if (u.port && CONG_NOI_BO_CAM_ZABBIX.has(u.port)) return false;
    return true;
  } catch {
    return false;
  }
}

export const zabbixUrlSchema = z
  .string()
  .trim()
  .min(1, 'Vui lòng nhập đường dẫn máy chủ Zabbix')
  .max(300, 'Đường dẫn Zabbix quá dài')
  .refine(
    kiemTraZabbixUrlAnToan,
    'Đường dẫn Zabbix không hợp lệ hoặc trỏ tới địa chỉ/cổng nội bộ bị chặn',
  );

export const cauHinhZabbixSchema = z
  .object({
    zabbixUrl: zabbixUrlSchema,
    dashboardId: z
      .string()
      .trim()
      .regex(/^\d+$/, 'Dashboard ID phải là chữ số')
      .max(12)
      .default('1'),
    cheDoXacThuc: z.enum(['API_TOKEN', 'USER_PASSWORD']).default('API_TOKEN'),
    tenDangNhap: z.string().trim().max(120).optional().default(''),
    biMat: z.string().trim().max(512).optional().default(''),
    choPhepKetNoi: z.boolean().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.cheDoXacThuc === 'USER_PASSWORD' && !data.tenDangNhap) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['tenDangNhap'],
        message: 'Vui lòng nhập tên tài khoản Zabbix chỉ đọc',
      });
    }
  });

export type CauHinhZabbixInput = z.infer<typeof cauHinhZabbixSchema>;

export const trangThaiZabbixSchema = z.object({
  choPhepKetNoi: z.boolean(),
});

export type TrangThaiZabbixInput = z.infer<typeof trangThaiZabbixSchema>;

export const kiemTraZabbixSchema = cauHinhZabbixSchema;
export type KiemTraZabbixInput = CauHinhZabbixInput;

// ============================================================================
// QUAN LY DICH VU CNTT BENH VIEN (ZOD VALIDATION SCHEMAS)
// ============================================================================

const phamViDichVuCnttValues = Object.values(PHAM_VI_DICH_VU_CNTT) as [string, ...string[]];
const kieuTruongDichVuCnttValues = Object.values(KIEU_TRUONG_DICH_VU_CNTT) as [string, ...string[]];
const tinhTrangThuHoiDvValues = Object.values(TINH_TRANG_THU_HOI_DV) as [string, ...string[]];
const toneCanhBaoHanValues = Object.values(TONE_CANH_BAO_HAN) as [string, ...string[]];
const nguonNhacHanGmailValues = Object.values(NGUON_NHAC_HAN_GMAIL) as [string, ...string[]];

function kiemTraNgayIsoHopLe(val: string): boolean {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(val);
  if (!m) return false;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  if (y < 1900 || y > 2200 || mo < 1 || mo > 12 || d < 1 || d > 31) return false;
  const dt = new Date(Date.UTC(y, mo - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === mo - 1 && dt.getUTCDate() === d;
}

export const ngayIsoSchema = z
  .string()
  .trim()
  .refine(kiemTraNgayIsoHopLe, 'Ngày không hợp lệ (định dạng YYYY-MM-DD)');

const ngayIsoTuyChonSchema = z
  .union([z.literal(''), ngayIsoSchema])
  .transform((v) => (v === '' ? null : v))
  .nullable()
  .optional();

const uuidTuyChonSchema = (msg = 'Mã định danh không hợp lệ') =>
  z
    .union([z.literal(''), z.string().trim().uuid(msg)])
    .transform((v) => (v === '' ? null : v))
    .nullable()
    .optional();

export const emailChuanSchema = z
  .string()
  .trim()
  .email('Địa chỉ email không hợp lệ')
  .max(160, 'Địa chỉ email quá dài');

const emailTuyChonSchema = z
  .union([z.literal(''), emailChuanSchema])
  .transform((v) => (v === '' ? null : v))
  .nullable()
  .optional();

export const danhSachEmailSchema = z
  .array(emailChuanSchema)
  .max(20, 'Tối đa 20 địa chỉ email nhận thông báo')
  .transform((arr) => {
    const seen = new Set<string>();
    const out: string[] = [];
    for (const item of arr) {
      const key = item.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        out.push(item);
      }
    }
    return out;
  });

const giaTriTruongSchema = z.record(
  z.string().trim().min(1).max(64),
  z.string().max(1000),
);

export const smtpHostSchema = z
  .string()
  .trim()
  .min(3, 'Máy chủ SMTP tối thiểu 3 ký tự')
  .max(255, 'Máy chủ SMTP quá dài')
  .regex(/^[a-zA-Z0-9.-]+$/, 'Địa chỉ máy chủ SMTP không hợp lệ')
  .refine(
    (host) => !kiemTraHostSsrfBiChan(host),
    'Địa chỉ máy chủ SMTP nằm trong dải metadata hoặc địa chỉ không hợp lệ',
  );

export const gioGuiHhmmSchema = z
  .string()
  .trim()
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Giờ quét hàng ngày phải đúng định dạng HH:mm (00:00–23:59)');

// --- 1. Danh muc dich vu dong ---

export const dinhNghiaTruongDichVuSchema = z
  .object({
    id: z.string().trim().min(1, 'Thiếu mã định danh trường').max(80),
    maTruong: z
      .string()
      .trim()
      .min(1, 'Mã trường không được để trống')
      .max(64, 'Mã trường tối đa 64 ký tự')
      .regex(
        /^[a-zA-Z][a-zA-Z0-9_]*$/,
        'Mã trường chỉ gồm chữ không dấu, số, dấu _ và bắt đầu bằng chữ cái',
      ),
    nhan: z.string().trim().min(1, 'Tên hiển thị trường không được để trống').max(120),
    loai: z.enum(kieuTruongDichVuCnttValues),
    placeholder: z.string().trim().max(200).optional(),
    batBuoc: z.boolean().optional().default(false),
    tuyChon: z
      .array(z.string().trim().min(1, 'Lựa chọn không được để trống').max(160))
      .max(50, 'Tối đa 50 lựa chọn')
      .optional(),
    hienThiTomTat: z.boolean().optional().default(true),
  })
  .superRefine((data, ctx) => {
    if (data.loai === 'select' && (!data.tuyChon || data.tuyChon.length === 0)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['tuyChon'],
        message: 'Trường dạng danh sách chọn phải có ít nhất 1 lựa chọn',
      });
    }
  });

function kiemTraTrungMaTruong(
  truongThongTin: Array<{ maTruong: string }> | undefined,
  ctx: z.RefinementCtx,
): void {
  if (!truongThongTin || truongThongTin.length === 0) return;
  const seen = new Set<string>();
  truongThongTin.forEach((tr, idx) => {
    const key = tr.maTruong.toLowerCase();
    if (seen.has(key)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['truongThongTin', idx, 'maTruong'],
        message: `Mã trường "${tr.maTruong}" bị trùng lặp trong cùng dịch vụ`,
      });
    }
    seen.add(key);
  });
}

const danhMucDichVuBaseSchema = z.object({
  maKhoa: z
    .string()
    .trim()
    .min(2, 'Mã khóa dịch vụ tối thiểu 2 ký tự')
    .max(80, 'Mã khóa dịch vụ tối đa 80 ký tự')
    .regex(/^[A-Z0-9_]+$/, 'Mã khóa dịch vụ chỉ gồm chữ hoa không dấu, số và dấu _')
    .optional(),
  maDichVu: z.string().trim().min(1).max(20).optional(),
  tenDichVu: z
    .string()
    .trim()
    .min(2, 'Tên dịch vụ tối thiểu 2 ký tự')
    .max(160, 'Tên dịch vụ tối đa 160 ký tự'),
  moTaQuanLy: z.string().trim().max(400).optional().default(''),
  nhanThongTinChinh: z.string().trim().min(1).max(160).optional().default('Thông tin quản lý'),
  placeholderThongTinChinh: z.string().trim().max(240).optional().default(''),
  phamVi: z.enum(phamViDichVuCnttValues).default(PHAM_VI_DICH_VU_CNTT.CA_NHAN),
  macDinhCoThoiHan: z.boolean().optional().default(true),
  macDinhHienThiNhanVien: z.boolean().optional().default(false),
  thuTu: z.number().int().min(1).max(9999).optional(),
  truongThongTin: z
    .array(dinhNghiaTruongDichVuSchema)
    .max(30, 'Tối đa 30 trường thông tin tùy chỉnh')
    .optional()
    .default([]),
  nguoiPhuTrachMacDinh: z.string().trim().max(160).nullable().optional(),
  emailThongBaoMacDinh: danhSachEmailSchema.optional().default([]),
});

export const taoDanhMucDichVuSchema = danhMucDichVuBaseSchema.superRefine((data, ctx) => {
  kiemTraTrungMaTruong(data.truongThongTin, ctx);
});
export type TaoDanhMucDichVuInput = z.infer<typeof taoDanhMucDichVuSchema>;

export const capNhatDanhMucDichVuSchema = danhMucDichVuBaseSchema
  .partial()
  .extend({
    dangSuDung: z.boolean().optional(),
  })
  .superRefine((data, ctx) => {
    kiemTraTrungMaTruong(data.truongThongTin, ctx);
  });
export type CapNhatDanhMucDichVuInput = z.infer<typeof capNhatDanhMucDichVuSchema>;

export const doiTrangThaiDanhMucSchema = z.object({
  dangSuDung: z.boolean(),
});
export type DoiTrangThaiDanhMucInput = z.infer<typeof doiTrangThaiDanhMucSchema>;

// --- 2. Nhan vien benh vien & Dich vu nhan vien ---

const nhanVienDichVuBaseSchema = z.object({
  maNhanVien: z
    .string()
    .trim()
    .min(2, 'Mã nhân viên tối thiểu 2 ký tự')
    .max(40, 'Mã nhân viên tối đa 40 ký tự')
    .optional(),
  hoTen: z
    .string()
    .trim()
    .min(2, 'Họ và tên tối thiểu 2 ký tự')
    .max(160, 'Họ và tên tối đa 160 ký tự'),
  soCccd: z
    .string()
    .trim()
    .regex(/^\d{12}$/, 'Số CCCD phải gồm đúng 12 chữ số'),
  ngaySinh: ngayIsoTuyChonSchema,
  gioiTinh: z
    .union([z.literal(''), z.enum(['Nam', 'Nữ', 'Khác'])])
    .transform((v) => (v === '' ? null : v))
    .nullable()
    .optional(),
  khoaPhongId: uuidTuyChonSchema('Khoa phòng không hợp lệ'),
  tenKhoaPhong: z
    .string()
    .trim()
    .min(2, 'Vui lòng chọn hoặc nhập tên khoa phòng')
    .max(200, 'Tên khoa phòng tối đa 200 ký tự'),
  chucDanh: z.string().trim().max(160).optional().default(''),
  soDienThoai: z.string().trim().max(32).nullable().optional(),
  emailCaNhan: emailTuyChonSchema,
});

export const taoNhanVienDichVuSchema = nhanVienDichVuBaseSchema;
export type TaoNhanVienDichVuInput = z.infer<typeof taoNhanVienDichVuSchema>;

export const capNhatNhanVienDichVuSchema = nhanVienDichVuBaseSchema.partial();
export type CapNhatNhanVienDichVuInput = z.infer<typeof capNhatNhanVienDichVuSchema>;

export const luuDichVuNhanVienSchema = z
  .object({
    daCap: z.boolean(),
    daKichHoat: z.boolean(),
    chiDanhDauCo: z.boolean().optional(),
    thongTinQuanLy: z.string().trim().max(400).optional().default(''),
    chiTietPhu: z.string().trim().max(400).nullable().optional(),
    ngayCap: ngayIsoTuyChonSchema,
    ngayHetHan: ngayIsoTuyChonSchema,
    tinhTrangThuHoi: z.enum(tinhTrangThuHoiDvValues).optional(),
    ngayThuHoi: ngayIsoTuyChonSchema,
    ghiChuThuHoi: z.string().trim().max(500).nullable().optional(),
    nguoiPhuTrach: z.string().trim().max(160).nullable().optional(),
    emailThongBao: danhSachEmailSchema.optional().default([]),
    giaTriTruong: giaTriTruongSchema.optional().default({}),
    ghiChu: z.string().trim().max(2000).nullable().optional(),
    lyDoGiaHan: z.string().trim().max(500).nullable().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.daCap && data.ngayCap && data.ngayHetHan && data.ngayHetHan < data.ngayCap) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['ngayHetHan'],
        message: 'Ngày hết hạn phải sau hoặc bằng ngày bắt đầu',
      });
    }
  });
export type LuuDichVuNhanVienInput = z.infer<typeof luuDichVuNhanVienSchema>;

export const giaHanDichVuSchema = z.object({
  soNam: z.number().int().min(1, 'Số năm gia hạn tối thiểu là 1').max(20, 'Số năm gia hạn tối đa là 20').optional(),
  hanMoi: ngayIsoTuyChonSchema,
  ghiChu: z.string().trim().max(500).nullable().optional(),
});
export type GiaHanDichVuInput = z.infer<typeof giaHanDichVuSchema>;

export const capNhatThuHoiDichVuSchema = z.object({
  tinhTrangThuHoi: z.enum(tinhTrangThuHoiDvValues),
  ngayThuHoi: ngayIsoTuyChonSchema,
  ghiChuThuHoi: z.string().trim().max(500).nullable().optional(),
});
export type CapNhatThuHoiDichVuInput = z.infer<typeof capNhatThuHoiDichVuSchema>;

export const danhDauNghiViecSchema = z.object({
  ngayNghiViec: ngayIsoSchema,
  lyDoNghiViec: z.string().trim().max(500).nullable().optional(),
});
export type DanhDauNghiViecInput = z.infer<typeof danhDauNghiViecSchema>;

// --- 4. Dich vu don vi / he thong ---

const dichVuHeThongBaseSchema = z.object({
  danhMucDichVuId: z.string().uuid('Danh mục dịch vụ không hợp lệ'),
  khoaPhongId: uuidTuyChonSchema('Khoa phòng không hợp lệ'),
  donViSuDung: z
    .string()
    .trim()
    .min(2, 'Vui lòng chọn hoặc nhập đơn vị sử dụng')
    .max(200),
  tenDoiTuong: z
    .string()
    .trim()
    .min(2, 'Vui lòng nhập tên hệ thống hoặc đối tượng áp dụng')
    .max(240),
  thongTinQuanLy: z
    .string()
    .trim()
    .min(1, 'Vui lòng nhập thông tin quản lý')
    .max(400),
  chiTietPhu: z.string().trim().max(400).nullable().optional(),
  daKichHoat: z.boolean().optional().default(true),
  ngayBatDau: ngayIsoTuyChonSchema,
  ngayHetHan: ngayIsoTuyChonSchema,
  nguoiPhuTrach: z.string().trim().max(160).optional().default(''),
  emailThongBao: danhSachEmailSchema.optional().default([]),
  giaTriTruong: giaTriTruongSchema.optional().default({}),
  ghiChu: z.string().trim().max(2000).nullable().optional(),
});

function kiemTraNgayDichVuHeThong(
  data: { ngayBatDau?: string | null; ngayHetHan?: string | null },
  ctx: z.RefinementCtx,
): void {
  if (data.ngayBatDau && data.ngayHetHan && data.ngayHetHan < data.ngayBatDau) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['ngayHetHan'],
      message: 'Ngày hết hạn phải sau hoặc bằng ngày bắt đầu',
    });
  }
}

export const taoDichVuHeThongSchema = dichVuHeThongBaseSchema.superRefine(
  kiemTraNgayDichVuHeThong,
);
export type TaoDichVuHeThongInput = z.infer<typeof taoDichVuHeThongSchema>;

export const capNhatDichVuHeThongSchema = dichVuHeThongBaseSchema
  .partial()
  .extend({
    lyDoGiaHan: z.string().trim().max(500).nullable().optional(),
  })
  .superRefine(kiemTraNgayDichVuHeThong);
export type CapNhatDichVuHeThongInput = z.infer<typeof capNhatDichVuHeThongSchema>;

// --- 5. Cau hinh nhac han, SMTP Gmail that & Gui nhac ---

const maMauEmailNhacHanValues = Object.values(MA_MAU_EMAIL_NHAC_HAN) as [
  'HANH_CHINH',
  'NHANH_GON',
  'KHAN_CAP',
  'TONG_HOP_NGAY',
];

export const maMauEmailNhacHanSchema = z.enum(maMauEmailNhacHanValues);

export const mauEmailNhacHanSchema = z.object({
  id: maMauEmailNhacHanSchema,
  tenMau: z.string().trim().min(1, 'Tên mẫu không được để trống').max(100),
  moTaNgan: z.string().trim().max(200).optional().default(''),
  tieuDeMau: z.string().trim().min(1, 'Tiêu đề mẫu email không được để trống').max(240),
  tieuDeHeader: z.string().trim().min(1, 'Tiêu đề đầu thư không được để trống').max(160),
  loiMoDau: z.string().trim().min(1, 'Lời mở đầu không được để trống').max(1200),
  loiNhacHanhDong: z.string().trim().max(1200).optional().default(''),
  chuKyChanTrang: z.string().trim().max(600).optional().default(''),
  hienThiLogo: z.boolean().optional().default(true),
  hienThiBangChiTiet: z.boolean().optional().default(true),
  hienThiThongTinQuanLy: z.boolean().optional().default(true),
  hienThiNguoiPhuTrach: z.boolean().optional().default(true),
});
export type MauEmailNhacHanInput = z.infer<typeof mauEmailNhacHanSchema>;

export const mauEmailTuyChinhSchema = mauEmailNhacHanSchema.omit({ id: true }).partial();

export const xemTruocMauEmailSchema = z.object({
  mauEmailId: maMauEmailNhacHanSchema,
  mauTuyChinh: mauEmailTuyChinhSchema.optional(),
  tenDonViGui: z.string().trim().max(120).optional(),
  soNgayConLaiMau: z.number().int().min(-365).max(365).optional(),
});
export type XemTruocMauEmailInput = z.infer<typeof xemTruocMauEmailSchema>;

export const mocCanhBaoHanSchema = z.object({
  id: z.string().trim().min(1, 'Thiếu mã mốc cảnh báo').max(64),
  soNgayToiDa: z
    .number()
    .int('Số ngày cảnh báo phải là số nguyên')
    .min(0, 'Số ngày tối đa không được âm')
    .max(3650, 'Số ngày tối đa không vượt quá 3650'),
  nhan: z.string().trim().min(1, 'Tên mức cảnh báo không được để trống').max(120),
  tone: z.enum(toneCanhBaoHanValues),
  guiGmail: z.boolean(),
  canhBaoHeThong: z.boolean().optional().default(false),
  mauEmailId: maMauEmailNhacHanSchema.nullable().optional(),
});

export const capNhatCauHinhNhacHanSchema = z
  .object({
    batNhacGmailTuDong: z.boolean(),
    emailNhanMacDinh: danhSachEmailSchema.default([]),
    gioGuiHangNgay: gioGuiHhmmSchema,
    mocCanhBao: z
      .array(mocCanhBaoHanSchema)
      .min(1, 'Phải có ít nhất 1 mốc cảnh báo thời hạn')
      .max(12, 'Tối đa 12 mốc cảnh báo thời hạn'),
    mauMacDinhId: maMauEmailNhacHanSchema.optional(),
    guiTongHopHangNgay: z.boolean().optional(),
    guiToiGmailNhanVien: z.boolean().optional(),
    danhSachMau: z.array(mauEmailNhacHanSchema).max(4).optional(),
    smtpHost: smtpHostSchema.optional(),
    smtpPort: z.number().int().min(1).max(65535).optional(),
    smtpSecure: z.boolean().optional(),
    smtpUser: z
      .union([z.literal(''), emailChuanSchema])
      .optional(),
    fromName: z.string().trim().max(120).optional(),
    appPassword: z.string().trim().max(256).optional(),
  })
  .superRefine((data, ctx) => {
    const seenDays = new Set<number>();
    data.mocCanhBao.forEach((moc, idx) => {
      if (seenDays.has(moc.soNgayToiDa)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['mocCanhBao', idx, 'soNgayToiDa'],
          message: `Mốc cảnh báo ${moc.soNgayToiDa} ngày bị trùng lặp`,
        });
      }
      seenDays.add(moc.soNgayToiDa);
    });
  });
export type CapNhatCauHinhNhacHanInput = z.infer<typeof capNhatCauHinhNhacHanSchema>;

export const capNhatSmtpSchema = z.object({
  smtpHost: smtpHostSchema.default('smtp.gmail.com'),
  smtpPort: z.number().int().min(1, 'Cổng SMTP không hợp lệ').max(65535, 'Cổng SMTP không hợp lệ').default(465),
  smtpSecure: z.boolean().default(true),
  smtpUser: emailChuanSchema,
  fromName: z.string().trim().max(120).optional().default('Phòng CNTT Bệnh viện'),
  appPassword: z.string().trim().max(256).optional().default(''),
});
export type CapNhatSmtpInput = z.infer<typeof capNhatSmtpSchema>;

export const kiemTraSmtpSchema = z.object({
  emailNhanThu: emailChuanSchema,
  smtpHost: smtpHostSchema.optional(),
  smtpPort: z.number().int().min(1).max(65535).optional(),
  smtpSecure: z.boolean().optional(),
  smtpUser: z
    .union([z.literal(''), emailChuanSchema])
    .optional(),
  fromName: z.string().trim().max(120).optional(),
  appPassword: z.string().trim().max(256).optional(),
  mauEmailId: maMauEmailNhacHanSchema.optional(),
  mauTuyChinh: mauEmailTuyChinhSchema.optional(),
});
export type KiemTraSmtpInput = z.infer<typeof kiemTraSmtpSchema>;

export const mucGuiNhacGmailSchema = z
  .object({
    nguon: z.enum(nguonNhacHanGmailValues),
    dichVuNhanVienId: z.string().uuid('Mã dịch vụ nhân viên không hợp lệ').optional(),
    dichVuHeThongId: z.string().uuid('Mã dịch vụ hệ thống không hợp lệ').optional(),
    emailNhanTuyChon: danhSachEmailSchema.optional(),
  })
  .superRefine((data, ctx) => {
    if (data.nguon === NGUON_NHAC_HAN_GMAIL.NHAN_VIEN && !data.dichVuNhanVienId) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['dichVuNhanVienId'],
        message: 'Thiếu mã dịch vụ nhân viên cần gửi nhắc',
      });
    }
    if (data.nguon === NGUON_NHAC_HAN_GMAIL.HE_THONG && !data.dichVuHeThongId) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['dichVuHeThongId'],
        message: 'Thiếu mã dịch vụ hệ thống cần gửi nhắc',
      });
    }
  });

export const guiNhacGmailSchema = z.object({
  danhSach: z
    .array(mucGuiNhacGmailSchema)
    .min(1, 'Cần chọn ít nhất 1 dịch vụ để gửi nhắc Gmail')
    .max(100, 'Chỉ hỗ trợ gửi tối đa 100 thư nhắc mỗi lượt'),
});
export type GuiNhacGmailInput = z.infer<typeof guiNhacGmailSchema>;

export const kieuBoCucBaoCaoKhoaPhongValues = ['GOP_THEO_MUC', 'TACH_THEO_KHOA'] as const;

export const xuatBaoCaoKhoaPhongSchema = z.object({
  khoaPhongIds: z
    .array(z.string().uuid('Mã khoa phòng không hợp lệ'))
    .max(200, 'Chỉ hỗ trợ tối đa 200 khoa phòng mỗi lần xuất báo cáo')
    .optional(),
  kieuBoCuc: z.enum(kieuBoCucBaoCaoKhoaPhongValues).optional().default('GOP_THEO_MUC'),
  noiDung: z
    .object({
      mayTinh: z.boolean().optional().default(true),
      taiKhoanNhanVien: z.boolean().optional().default(true),
      taiKhoanKhoaPhong: z.boolean().optional().default(true),
      taiSanKhac: z.boolean().optional().default(true),
    })
    .optional(),
});
export type XuatBaoCaoKhoaPhongInput = z.infer<typeof xuatBaoCaoKhoaPhongSchema>;

// ============================================================================
// CHO MUON THIET BI PHONG CNTT
// ============================================================================

export const taoPhieuMuonThietBiCnttSchema = z
  .object({
    thietBiId: z.string().trim().uuid('Vui lòng chọn thiết bị hợp lệ'),
    soLuong: z
      .number()
      .int('Số lượng phải là số nguyên')
      .min(1, 'Số lượng cho mượn tối thiểu là 1')
      .max(100000, 'Số lượng cho mượn tối đa 100.000')
      .default(1),
    khoaPhongId: uuidTuyChonSchema('Mã khoa phòng không hợp lệ'),
    donViMuon: z
      .string()
      .trim()
      .min(2, 'Vui lòng nhập khoa / phòng mượn')
      .max(200, 'Tên đơn vị mượn tối đa 200 ký tự'),
    nguoiMuon: z
      .string()
      .trim()
      .min(2, 'Vui lòng nhập họ tên người mượn')
      .max(160, 'Tên người mượn tối đa 160 ký tự'),
    soDienThoai: z
      .string()
      .trim()
      .max(32, 'Số điện thoại tối đa 32 ký tự')
      .nullable()
      .optional(),
    tuNgay: ngayIsoSchema,
    denNgay: ngayIsoTuyChonSchema,
    ghiChu: z.string().trim().max(1500, 'Ghi chú tối đa 1.500 ký tự').nullable().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.denNgay && data.denNgay < data.tuNgay) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['denNgay'],
        message: 'Ngày hẹn trả không được nhỏ hơn ngày bắt đầu mượn',
      });
    }
  });
export type TaoPhieuMuonThietBiCnttInput = z.infer<typeof taoPhieuMuonThietBiCnttSchema>;

export const capNhatPhieuMuonThietBiCnttSchema = z
  .object({
    soLuong: z
      .number()
      .int('Số lượng phải là số nguyên')
      .min(1, 'Số lượng cho mượn tối thiểu là 1')
      .max(100000, 'Số lượng cho mượn tối đa 100.000')
      .optional(),
    khoaPhongId: uuidTuyChonSchema('Mã khoa phòng không hợp lệ'),
    donViMuon: z
      .string()
      .trim()
      .min(2, 'Vui lòng nhập khoa / phòng mượn')
      .max(200, 'Tên đơn vị mượn tối đa 200 ký tự')
      .optional(),
    nguoiMuon: z
      .string()
      .trim()
      .min(2, 'Vui lòng nhập họ tên người mượn')
      .max(160, 'Tên người mượn tối đa 160 ký tự')
      .optional(),
    soDienThoai: z
      .string()
      .trim()
      .max(32, 'Số điện thoại tối đa 32 ký tự')
      .nullable()
      .optional(),
    tuNgay: ngayIsoSchema.optional(),
    denNgay: ngayIsoTuyChonSchema,
    ghiChu: z.string().trim().max(1500, 'Ghi chú tối đa 1.500 ký tự').nullable().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.tuNgay && data.denNgay && data.denNgay < data.tuNgay) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['denNgay'],
        message: 'Ngày hẹn trả không được nhỏ hơn ngày bắt đầu mượn',
      });
    }
  });
export type CapNhatPhieuMuonThietBiCnttInput = z.infer<typeof capNhatPhieuMuonThietBiCnttSchema>;

export const traThietBiCnttSchema = z.object({
  ngayTraThucTe: ngayIsoSchema,
  soLuongTra: z
    .number()
    .int('Số lượng trả phải là số nguyên')
    .min(1, 'Số lượng trả tối thiểu là 1')
    .max(100000, 'Số lượng trả tối đa 100.000')
    .optional(),
  tinhTrangLucTra: z
    .enum(tinhTrangTraThietBiValues)
    .default(TINH_TRANG_TRA_THIET_BI.BINH_THUONG),
  ghiChuTra: z.string().trim().max(1500, 'Ghi chú tối đa 1.500 ký tự').nullable().optional(),
});
export type TraThietBiCnttInput = z.infer<typeof traThietBiCnttSchema>;

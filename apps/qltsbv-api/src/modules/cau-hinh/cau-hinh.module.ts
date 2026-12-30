import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Injectable,
  Module,
  NotFoundException,
  Optional,
  Param,
  Patch,
  Req,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import {
  CHE_DO_HIEN_THI_KHONG_CO_QUYEN,
  KHOA_CAU_HINH_DICH_VU_CNTT,
  KHOA_CAU_HINH_PHAN_QUYEN,
  MA_QUYEN,
  MAT_KHAU_MAC_DINH_FALLBACK,
} from '@qltsbv/types';
import {
  capNhatCauHinhSchema,
  danhSachEmailSchema,
  emailChuanSchema,
  gioGuiHhmmSchema,
  matKhauMacDinhSchema,
  mocCanhBaoHanSchema,
  smtpHostSchema,
  zabbixUrlSchema,
} from '@qltsbv/validation';
import type { Request } from 'express';
import { z } from 'zod';
import { AuditLogService } from '../../common/audit/audit-log.service';
import {
  CurrentUser,
  RequirePermissions,
  type NguoiDungXacThuc,
} from '../../common/decorators/auth.decorators';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe';
import { PrismaService } from '../../common/prisma/prisma.service';
import { GiamSatModule } from '../giam-sat/giam-sat.module';
import { GiamSatService, KHOA_ZABBIX } from '../giam-sat/giam-sat.service';

const CAU_HINH_BAT_BUOC: Array<{
  khoaCauHinh: string;
  giaTri: string;
  moTa: string;
  nhom: string;
}> = [
  {
    khoaCauHinh: KHOA_CAU_HINH_PHAN_QUYEN.MAT_KHAU_MAC_DINH_TAI_KHOAN,
    giaTri: MAT_KHAU_MAC_DINH_FALLBACK,
    moTa: 'Mật khẩu mặc định nội bộ khi cấp tài khoản mới hoặc đặt lại mật khẩu (tối thiểu 6 ký tự)',
    nhom: 'BAO_MAT',
  },
  {
    khoaCauHinh: KHOA_CAU_HINH_PHAN_QUYEN.BUOC_DOI_MAT_KHAU_LAN_DAU,
    giaTri: 'true',
    moTa: 'Bắt buộc người dùng đổi sang mật khẩu mạnh (≥12 ký tự) ngay lần đăng nhập đầu tiên',
    nhom: 'BAO_MAT',
  },
  {
    khoaCauHinh: 'KHOA_TAI_KHOAN_SO_LAN_SAI',
    giaTri: '5',
    moTa: 'Số lần nhập sai mật khẩu liên tiếp tối đa trước khi tạm khóa tài khoản (từ 3 đến 50 lần)',
    nhom: 'BAO_MAT',
  },
  {
    khoaCauHinh: KHOA_CAU_HINH_PHAN_QUYEN.CHE_DO_HIEN_THI_KHONG_CO_QUYEN,
    giaTri: CHE_DO_HIEN_THI_KHONG_CO_QUYEN.AN,
    moTa: 'Chế độ hiển thị chức năng chưa được cấp phép: AN (ẩn hoàn toàn) hoặc HIEN_KHOA (hiện kèm ổ khóa)',
    nhom: 'PHAN_QUYEN',
  },
  {
    khoaCauHinh: 'CANH_BAO_BAO_HANH_NGAY',
    giaTri: '60',
    moTa: 'Số ngày cảnh báo trước khi thiết bị hết hạn bảo hành',
    nhom: 'CANH_BAO',
  },
  {
    khoaCauHinh: 'NANG_CAP_RAM_TOI_THIEU_GB',
    giaTri: '8',
    moTa: 'Máy tính có dung lượng RAM thấp hơn mức này sẽ được đề xuất nâng cấp',
    nhom: 'KY_THUAT',
  },
  {
    khoaCauHinh: 'NANG_CAP_TUOI_DOI_NAM',
    giaTri: '5',
    moTa: 'Số năm sử dụng trước khi đề xuất nâng cấp hoặc thay thế thiết bị',
    nhom: 'KY_THUAT',
  },
  {
    khoaCauHinh: 'HEARTBEAT_MAT_LIEN_LAC_PHUT',
    giaTri: '30',
    moTa: 'Số phút không nhận tín hiệu trước khi đánh dấu thiết bị ngoại tuyến',
    nhom: 'GIAM_SAT',
  },
  {
    khoaCauHinh: KHOA_ZABBIX.ENABLED,
    giaTri: 'true',
    moTa: 'Bật hoặc tạm dừng đồng bộ dữ liệu giám sát từ máy chủ Zabbix',
    nhom: 'GIAM_SAT',
  },
];

const GIOI_HAN_CAU_HINH_SO: Record<string, { min: number; max: number }> = {
  CANH_BAO_BAO_HANH_NGAY: { min: 1, max: 3650 },
  NANG_CAP_RAM_TOI_THIEU_GB: { min: 1, max: 1024 },
  NANG_CAP_TUOI_DOI_NAM: { min: 1, max: 50 },
  HEARTBEAT_MAT_LIEN_LAC_PHUT: { min: 1, max: 10_080 },
  KHOA_TAI_KHOAN_SO_LAN_SAI: { min: 3, max: 50 },
  [KHOA_CAU_HINH_DICH_VU_CNTT.SMTP_PORT]: { min: 1, max: 65535 },
};

const KHOA_CAU_HINH_BOOLEAN = new Set<string>([
  KHOA_CAU_HINH_PHAN_QUYEN.BUOC_DOI_MAT_KHAU_LAN_DAU,
  KHOA_ZABBIX.ENABLED,
  KHOA_CAU_HINH_DICH_VU_CNTT.REMINDER_ENABLED,
  KHOA_CAU_HINH_DICH_VU_CNTT.SMTP_SECURE,
]);

const KHOA_CAU_HINH_BI_MAT_AN: string[] = [
  KHOA_ZABBIX.SECRET_ENC,
  KHOA_CAU_HINH_DICH_VU_CNTT.SMTP_APP_PASSWORD_ENC,
];

@Injectable()
export class CauHinhService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditLog: AuditLogService,
    @Optional() private readonly giamSatService?: GiamSatService,
  ) {}

  private async damBaoCauHinhMacDinh(): Promise<void> {
    await Promise.all(
      CAU_HINH_BAT_BUOC.map((item) =>
        this.prisma.cauHinhHeThong.upsert({
          where: { khoaCauHinh: item.khoaCauHinh },
          update: {},
          create: item,
        }),
      ),
    );
  }

  async danhSach() {
    await this.damBaoCauHinhMacDinh();
    return this.prisma.cauHinhHeThong.findMany({
      where: {
        khoaCauHinh: { notIn: KHOA_CAU_HINH_BI_MAT_AN },
      },
      orderBy: [{ nhom: 'asc' }, { khoaCauHinh: 'asc' }],
    });
  }

  async capNhat(
    khoa: string,
    giaTri: string,
    actor: NguoiDungXacThuc,
    context: { ip: string | null; requestId: string | null },
  ) {
    await this.damBaoCauHinhMacDinh();
    if (khoa === 'ZABBIX_SECRET_ENC') {
      throw new BadRequestException(
        'Vui lòng cập nhật bí mật kết nối Zabbix trực tiếp tại màn hình Giám sát.',
      );
    }
    if (khoa === KHOA_CAU_HINH_DICH_VU_CNTT.SMTP_APP_PASSWORD_ENC) {
      throw new BadRequestException(
        'Vui lòng cập nhật mật khẩu ứng dụng Gmail trực tiếp tại cấu hình nhắc hạn Dịch vụ CNTT.',
      );
    }
    const existing = await this.prisma.cauHinhHeThong.findUnique({
      where: { khoaCauHinh: khoa },
    });
    if (!existing) throw new NotFoundException(`Không tìm thấy cấu hình "${khoa}".`);

    const giaTriSach = giaTri.trim();
    if (khoa === KHOA_CAU_HINH_PHAN_QUYEN.MAT_KHAU_MAC_DINH_TAI_KHOAN) {
      const parsed = matKhauMacDinhSchema.safeParse(giaTriSach);
      if (!parsed.success) {
        throw new BadRequestException(
          parsed.error.issues[0]?.message ?? 'Mật khẩu mặc định không hợp lệ.',
        );
      }
    } else if (KHOA_CAU_HINH_BOOLEAN.has(khoa)) {
      if (giaTriSach !== 'true' && giaTriSach !== 'false') {
        throw new BadRequestException('Giá trị chỉ chấp nhận "true" hoặc "false".');
      }
    } else if (khoa === KHOA_CAU_HINH_PHAN_QUYEN.CHE_DO_HIEN_THI_KHONG_CO_QUYEN) {
      if (
        giaTriSach !== CHE_DO_HIEN_THI_KHONG_CO_QUYEN.AN &&
        giaTriSach !== CHE_DO_HIEN_THI_KHONG_CO_QUYEN.HIEN_KHOA
      ) {
        throw new BadRequestException('Giá trị chỉ chấp nhận "AN" hoặc "HIEN_KHOA".');
      }
    } else if (khoa === KHOA_ZABBIX.AUTH_MODE) {
      if (giaTriSach !== 'API_TOKEN' && giaTriSach !== 'USER_PASSWORD') {
        throw new BadRequestException('Chế độ xác thực Zabbix chỉ chấp nhận "API_TOKEN" hoặc "USER_PASSWORD".');
      }
    } else if (khoa === KHOA_ZABBIX.DASHBOARD_ID) {
      const dashNum = Number(giaTriSach);
      if (
        !/^\d{1,9}$/.test(giaTriSach) ||
        !Number.isInteger(dashNum) ||
        dashNum < 1 ||
        dashNum > 999_999_999
      ) {
        throw new BadRequestException(
          'Dashboard ID Zabbix phải là số nguyên dương từ 1 đến 999.999.999.',
        );
      }
    } else if (khoa === KHOA_ZABBIX.URL) {
      if (giaTriSach) {
        const parsed = zabbixUrlSchema.safeParse(giaTriSach);
        if (!parsed.success) {
          throw new BadRequestException(
            parsed.error.issues[0]?.message ?? 'Đường dẫn máy chủ Zabbix không hợp lệ.',
          );
        }
      }
    } else if (khoa === KHOA_CAU_HINH_DICH_VU_CNTT.REMINDER_TIME_HHMM) {
      const parsed = gioGuiHhmmSchema.safeParse(giaTriSach);
      if (!parsed.success) {
        throw new BadRequestException(
          parsed.error.issues[0]?.message ?? 'Giờ quét nhắc hạn phải đúng định dạng HH:mm.',
        );
      }
    } else if (khoa === KHOA_CAU_HINH_DICH_VU_CNTT.SMTP_HOST) {
      const parsed = smtpHostSchema.safeParse(giaTriSach);
      if (!parsed.success) {
        throw new BadRequestException(
          parsed.error.issues[0]?.message ?? 'Địa chỉ máy chủ SMTP không hợp lệ.',
        );
      }
    } else if (khoa === KHOA_CAU_HINH_DICH_VU_CNTT.SMTP_USER) {
      if (giaTriSach) {
        const parsed = emailChuanSchema.safeParse(giaTriSach);
        if (!parsed.success) {
          throw new BadRequestException(
            parsed.error.issues[0]?.message ?? 'Địa chỉ Gmail SMTP không hợp lệ.',
          );
        }
      }
    } else if (khoa === KHOA_CAU_HINH_DICH_VU_CNTT.REMINDER_DEFAULT_EMAILS) {
      let rawJson: unknown;
      try {
        rawJson = JSON.parse(giaTriSach);
      } catch {
        throw new BadRequestException('Danh sách email mặc định phải ở định dạng JSON hợp lệ.');
      }
      const parsed = danhSachEmailSchema.safeParse(rawJson);
      if (!parsed.success) {
        throw new BadRequestException(
          parsed.error.issues[0]?.message ?? 'Danh sách email nhận nhắc hạn không hợp lệ.',
        );
      }
    } else if (khoa === KHOA_CAU_HINH_DICH_VU_CNTT.REMINDER_MILESTONES_JSON) {
      let rawJson: unknown;
      try {
        rawJson = JSON.parse(giaTriSach);
      } catch {
        throw new BadRequestException('Cấu hình mốc cảnh báo phải ở định dạng JSON hợp lệ.');
      }
      const parsed = z.array(mocCanhBaoHanSchema).min(1).max(12).safeParse(rawJson);
      if (!parsed.success) {
        throw new BadRequestException(
          parsed.error.issues[0]?.message ?? 'Cấu hình mốc cảnh báo thời hạn không hợp lệ.',
        );
      }
    } else if (khoa === KHOA_CAU_HINH_DICH_VU_CNTT.REMINDER_TEMPLATES_JSON) {
      try {
        const rawJson = JSON.parse(giaTriSach) as unknown;
        if (!rawJson || typeof rawJson !== 'object' || Array.isArray(rawJson)) {
          throw new Error('invalid');
        }
      } catch {
        throw new BadRequestException('Cấu hình mẫu email nhắc hạn phải ở định dạng JSON hợp lệ.');
      }
    } else if (khoa in GIOI_HAN_CAU_HINH_SO) {
      const bound = GIOI_HAN_CAU_HINH_SO[khoa]!;
      const n = Number(giaTriSach);
      if (!Number.isFinite(n) || !Number.isInteger(n) || n < bound.min || n > bound.max) {
        throw new BadRequestException(
          `Giá trị cấu hình "${khoa}" phải là số nguyên trong khoảng ${bound.min}–${bound.max}.`,
        );
      }
    }

    const updated = await this.prisma.cauHinhHeThong.update({
      where: { khoaCauHinh: khoa },
      data: { giaTri: giaTriSach },
    });

    if (khoa.startsWith('ZABBIX_')) {
      this.giamSatService?.xoaCacheCongKhai();
    }

    const laBiMat = khoa === KHOA_CAU_HINH_PHAN_QUYEN.MAT_KHAU_MAC_DINH_TAI_KHOAN;
    await this.auditLog.ghi({
      nguoiThucHienId: actor.id,
      tenNguoiThucHien: actor.tenDangNhap,
      hanhDong: 'CAP_NHAT_CAU_HINH',
      doiTuong: 'CAU_HINH_HE_THONG',
      doiTuongId: existing.id,
      diaChiIp: context.ip,
      requestId: context.requestId,
      duLieuTruoc: { khoa, giaTri: laBiMat ? '[AN_BI_MAT]' : existing.giaTri },
      duLieuSau: { khoa, giaTri: laBiMat ? '[AN_BI_MAT]' : giaTriSach },
    });

    return updated;
  }
}

@ApiTags('Cấu hình hệ thống')
@Controller('cau-hinh')
export class CauHinhController {
  constructor(private readonly service: CauHinhService) {}

  @RequirePermissions(MA_QUYEN.CAU_HINH_QUAN_LY)
  @Get()
  danhSach() {
    return this.service.danhSach();
  }

  @RequirePermissions(MA_QUYEN.CAU_HINH_QUAN_LY)
  @Patch(':khoa')
  capNhat(
    @Param('khoa') khoa: string,
    @Body(new ZodValidationPipe(capNhatCauHinhSchema))
    body: z.infer<typeof capNhatCauHinhSchema>,
    @CurrentUser() actor: NguoiDungXacThuc,
    @Req() req: Request & { requestId?: string },
  ) {
    return this.service.capNhat(khoa, body.giaTri, actor, {
      ip: req.ip ?? null,
      requestId: req.requestId ?? null,
    });
  }
}

@Module({
  imports: [GiamSatModule],
  controllers: [CauHinhController],
  providers: [CauHinhService],
})
export class CauHinhModule {}

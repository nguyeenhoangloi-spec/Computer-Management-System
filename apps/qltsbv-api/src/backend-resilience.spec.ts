import {
  BadRequestException,
  Body,
  ConflictException,
  Controller,
  Delete,
  Get,
  type INestApplication,
  MiddlewareConsumer,
  Module,
  NestModule,
  NotFoundException,
  Param,
  ParseUUIDPipe,
  PayloadTooLargeException,
  Post,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import { ThrottlerException } from '@nestjs/throttler';
import { Prisma } from '@prisma/client';
import { MA_QUYEN } from '@qltsbv/types';
import cookieParser from 'cookie-parser';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { AuditLogService } from './common/audit/audit-log.service';
import {
  Public,
  RequirePermissions,
  type NguoiDungXacThuc,
} from './common/decorators/auth.decorators';
import { GlobalExceptionFilter } from './common/filters/global-exception.filter';
import { JwtAuthGuard } from './common/guards/jwt-auth.guard';
import { PermissionsGuard } from './common/guards/permissions.guard';
import { RequestIdInterceptor } from './common/interceptors/request-id.interceptor';
import { CsrfMiddleware } from './common/middleware/csrf.middleware';
import { RequestContextMiddleware } from './common/middleware/request-context.middleware';
import { PrismaService } from './common/prisma/prisma.service';
import { MayTinhExcelService } from './modules/may-tinh/may-tinh-excel.service';
import { MayTinhService } from './modules/may-tinh/may-tinh.service';
import { NguoiDungService } from './modules/nguoi-dung/nguoi-dung.service';
import { NhatKyService } from './modules/nhat-ky/nhat-ky.module';
import { PasswordService } from './common/security/password.service';
import { TaiSanService } from './modules/tai-san/tai-san.service';
import { ThietBiCnttService } from './modules/thiet-bi-cntt/thiet-bi-cntt.service';
import { TongQuanService } from './modules/tong-quan/tong-quan.module';
import { EncryptionService } from './common/security/encryption.service';
import { KhoaPhongService } from './modules/khoa-phong/khoa-phong.service';
import { VaiTroService } from './modules/vai-tro/vai-tro.service';
import { XacThucService } from './modules/xac-thuc/xac-thuc.service';

const TEST_ACCESS_SECRET = 'T'.repeat(40);
const TEST_USER_ID = '11111111-1111-4111-8111-111111111111';
const TEST_SESSION_ID = '22222222-2222-4222-8222-222222222222';

@Controller('kiem-thu-phan-hoi')
class KiemThuPhanHoiController {
  @RequirePermissions(MA_QUYEN.MAY_TINH_XEM)
  @Get('uuid/:id')
  layTheoUuid(@Param('id', ParseUUIDPipe) id: string) {
    return { id };
  }

  @RequirePermissions(MA_QUYEN.NGUOI_DUNG_QUAN_LY)
  @Get('chi-quan-tri')
  chiQuanTri() {
    return { ok: true };
  }

  @RequirePermissions(MA_QUYEN.THIET_BI_CNTT_QUAN_LY)
  @Delete('xoa-co-thanh-cong/:id')
  xoaCoTruongThanhCong(@Param('id', ParseUUIDPipe) id: string) {
    return { thanhCong: true as const, id };
  }

  @Public()
  @Post('json-echo')
  jsonEcho(@Body() body: Record<string, unknown>) {
    return body;
  }

  @Public()
  @Get('loi-throttler')
  loiThrottler() {
    throw new ThrottlerException();
  }

  @Public()
  @Get('loi-tep-qua-lon')
  loiTepQuaLon() {
    throw new PayloadTooLargeException('File too large');
  }

  @Public()
  @Get('loi-khong-tim-thay')
  loiKhongTimThay() {
    throw new NotFoundException('Không tìm thấy bản ghi kiểm thử.');
  }

  @Public()
  @Get('loi-xung-dot')
  loiXungDot() {
    throw new ConflictException('Mã kiểm thử đã tồn tại.');
  }

  @Public()
  @Get('loi-du-lieu')
  loiDuLieu() {
    throw new BadRequestException('Tham số đầu vào bị thiếu.');
  }

  @Public()
  @Get('loi-prisma-p2023')
  loiPrismaP2023() {
    throw new Prisma.PrismaClientKnownRequestError('Invalid UUID', {
      code: 'P2023',
      clientVersion: '6.19.3',
    });
  }

  @Public()
  @Get('loi-prisma-validation')
  loiPrismaValidation() {
    throw new Prisma.PrismaClientValidationError('Invalid argument skip: NaN', {
      clientVersion: '6.19.3',
    });
  }
}

describe('Batch 1: Vong doi RequestId, Envelope ApiResponse, CSRF & GlobalExceptionFilter', () => {
  const auditGhiMock = vi.fn().mockResolvedValue(undefined);
  const jwtService = new JwtService();
  let validAccessToken = '';
  let app: INestApplication;

  beforeAll(async () => {
    validAccessToken = await jwtService.signAsync(
      { sub: TEST_USER_ID, sid: TEST_SESSION_ID, typ: 'access' },
      { secret: TEST_ACCESS_SECRET, expiresIn: '15m' },
    );

    const mockPrisma = {
      phienDangNhap: {
        findUnique: vi.fn().mockResolvedValue({
          id: TEST_SESSION_ID,
          nguoiDungId: TEST_USER_ID,
          daThuHoiLuc: null,
          hetHanLuc: new Date(Date.now() + 600_000),
        }),
      },
      nguoiDung: {
        findUnique: vi.fn().mockResolvedValue({
          id: TEST_USER_ID,
          tenDangNhap: 'nhanvien.kiemthu',
          hoTen: 'Nhân viên Kiểm thử',
          email: 'kt@qltsbv.test',
          chucDanh: 'Kỹ thuật viên',
          dangHoatDong: true,
          daKhoa: false,
          khoaDenLuc: null,
          mfaDaBat: false,
          buocDoiMatKhau: false,
          ngayLuuTru: null,
          phamViDuLieu: 'TOAN_BENH_VIEN',
          vaiTro: [
            {
              vaiTro: {
                id: 'r-1',
                maVaiTro: 'quan_tri_co_ban',
                tenVaiTro: 'Quản trị cơ bản',
                quyen: [
                  { quyen: { maQuyen: MA_QUYEN.MAY_TINH_XEM } },
                  { quyen: { maQuyen: MA_QUYEN.THIET_BI_CNTT_QUAN_LY } },
                ],
              },
            },
          ],
          quyenRieng: [],
          phamViKhoaPhong: [],
        }),
      },
      cauHinhHeThong: {
        findUnique: vi.fn().mockResolvedValue(null),
      },
    };

    @Module({
      controllers: [KiemThuPhanHoiController],
      providers: [
        {
          provide: ConfigService,
          useValue: new ConfigService({ JWT_ACCESS_SECRET: TEST_ACCESS_SECRET }),
        },
        { provide: JwtService, useValue: jwtService },
        { provide: PrismaService, useValue: mockPrisma },
        { provide: AuditLogService, useValue: { ghi: auditGhiMock } },
        { provide: APP_GUARD, useClass: JwtAuthGuard },
        { provide: APP_GUARD, useClass: PermissionsGuard },
        { provide: APP_INTERCEPTOR, useClass: RequestIdInterceptor },
        { provide: APP_FILTER, useClass: GlobalExceptionFilter },
      ],
    })
    class TestAppModule implements NestModule {
      configure(consumer: MiddlewareConsumer): void {
        consumer.apply(RequestContextMiddleware, CsrfMiddleware).forRoutes('*');
      }
    }

    const moduleRef = await Test.createTestingModule({
      imports: [TestAppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    app.use(cookieParser());
    app.setGlobalPrefix('api/v1');
    await app.init();
  });

  afterAll(async () => {
    await app?.close();
  });

  it('gan requestId hop le va header X-Request-Id cho ca loi 401/403 tu Guard va ghi vao AuditLog', async () => {
    auditGhiMock.mockClear();

    const res401 = await request(app.getHttpServer())
      .get('/api/v1/kiem-thu-phan-hoi/chi-quan-tri')
      .set('X-Request-Id', 'req_client_401_test');

    expect(res401.status).toBe(401);
    expect(res401.headers['x-request-id']).toBe('req_client_401_test');
    expect(res401.body.thanhCong).toBe(false);
    expect(res401.body.maLoi).toBe('CHUA_XAC_THUC');
    expect(res401.body.requestId).toBe('req_client_401_test');

    const res403 = await request(app.getHttpServer())
      .get('/api/v1/kiem-thu-phan-hoi/chi-quan-tri')
      .set('Cookie', [`qltsbv_at=${validAccessToken}`]);

    expect(res403.status).toBe(403);
    expect(typeof res403.headers['x-request-id']).toBe('string');
    expect(res403.body.requestId).toBe(res403.headers['x-request-id']);
    expect(res403.body.requestId).not.toBe('unknown');
    expect(auditGhiMock).toHaveBeenCalledWith(
      expect.objectContaining({
        requestId: res403.body.requestId,
      }),
    );
  });

  it('gan requestId va header X-Request-Id khi bi CsrfMiddleware chan 403', async () => {
    const res = await request(app.getHttpServer())
      .delete(`/api/v1/kiem-thu-phan-hoi/xoa-co-thanh-cong/${TEST_USER_ID}`)
      .set('Cookie', [`qltsbv_at=${validAccessToken}`]);

    expect(res.status).toBe(403);
    expect(res.body.maLoi).toBe('CSRF_KHONG_HOP_LE');
    expect(typeof res.headers['x-request-id']).toBe('string');
    expect(res.body.requestId).toBe(res.headers['x-request-id']);
  });

  it('khong nuot mat truong duLieu va requestId khi payload nghiep vu co san thuoc tinh thanhCong', async () => {
    const csrf = 'csrf-token-hop-le-123456';
    const res = await request(app.getHttpServer())
      .delete(`/api/v1/kiem-thu-phan-hoi/xoa-co-thanh-cong/${TEST_USER_ID}`)
      .set('Cookie', [`qltsbv_at=${validAccessToken}`, `qltsbv_csrf=${csrf}`])
      .set('X-CSRF-Token', csrf);

    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      thanhCong: true,
      duLieu: { thanhCong: true, id: TEST_USER_ID },
      requestId: res.headers['x-request-id'],
    });
  });

  it('chuan hoa toan bo loi ParseUUIDPipe, 404 route, JSON sai, Throttler, Multer va Prisma sang tieng Viet', async () => {
    // 1. ParseUUIDPipe
    const badUuid = await request(app.getHttpServer())
      .get('/api/v1/kiem-thu-phan-hoi/uuid/khong-phai-uuid')
      .set('Cookie', [`qltsbv_at=${validAccessToken}`]);
    expect(badUuid.status).toBe(400);
    expect(badUuid.body.maLoi).toBe('DINH_DANG_ID_KHONG_HOP_LE');
    expect(badUuid.body.thongDiep).not.toMatch(/Validation failed/i);

    // 2. Route khong ton tai
    const unknownRoute = await request(app.getHttpServer())
      .get('/api/v1/duong-dan-khong-ton-tai')
      .set('Cookie', [`qltsbv_at=${validAccessToken}`]);
    expect(unknownRoute.status).toBe(404);
    expect(unknownRoute.body.maLoi).toBe('KHONG_TIM_THAY_ENDPOINT');
    expect(unknownRoute.body.thongDiep).not.toMatch(/Cannot GET/i);

    // 3. JSON sai cu phap
    const csrf = 'csrf-token-json-123456';
    const brokenJson = await request(app.getHttpServer())
      .post('/api/v1/kiem-thu-phan-hoi/json-echo')
      .set('Cookie', [`qltsbv_csrf=${csrf}`])
      .set('X-CSRF-Token', csrf)
      .set('Content-Type', 'application/json')
      .send('{ "broken": ');
    expect(brokenJson.status).toBe(400);
    expect(brokenJson.body.maLoi).toBe('JSON_KHONG_HOP_LE');
    expect(brokenJson.body.requestId).not.toBe('unknown');

    // 4. Throttler 429
    const throttled = await request(app.getHttpServer()).get(
      '/api/v1/kiem-thu-phan-hoi/loi-throttler',
    );
    expect(throttled.status).toBe(429);
    expect(throttled.body.maLoi).toBe('QUA_NHIEU_YEU_CAU');
    expect(throttled.body.thongDiep).not.toMatch(/Too Many Requests/i);

    // 5. PayloadTooLarge 413
    const tooLarge = await request(app.getHttpServer()).get(
      '/api/v1/kiem-thu-phan-hoi/loi-tep-qua-lon',
    );
    expect(tooLarge.status).toBe(413);
    expect(tooLarge.body.maLoi).toBe('TEP_QUA_LON');
    expect(tooLarge.body.thongDiep).not.toMatch(/File too large/i);

    // 6. Semantic maLoi cho 404 / 409 / 400
    const nf = await request(app.getHttpServer()).get(
      '/api/v1/kiem-thu-phan-hoi/loi-khong-tim-thay',
    );
    expect(nf.status).toBe(404);
    expect(nf.body.maLoi).toBe('KHONG_TIM_THAY');

    const cf = await request(app.getHttpServer()).get('/api/v1/kiem-thu-phan-hoi/loi-xung-dot');
    expect(cf.status).toBe(409);
    expect(cf.body.maLoi).toBe('XUNG_DOT_DU_LIEU');

    const br = await request(app.getHttpServer()).get('/api/v1/kiem-thu-phan-hoi/loi-du-lieu');
    expect(br.status).toBe(400);
    expect(br.body.maLoi).toBe('DU_LIEU_KHONG_HOP_LE');

    // 7. Prisma P2023 & PrismaClientValidationError -> 400 thay vi 500
    const p2023 = await request(app.getHttpServer()).get(
      '/api/v1/kiem-thu-phan-hoi/loi-prisma-p2023',
    );
    expect(p2023.status).toBe(400);
    expect(p2023.body.maLoi).toBe('DU_LIEU_KHONG_HOP_LE');

    const pVal = await request(app.getHttpServer()).get(
      '/api/v1/kiem-thu-phan-hoi/loi-prisma-validation',
    );
    expect(pVal.status).toBe(400);
    expect(pVal.body.maLoi).toBe('DU_LIEU_KHONG_HOP_LE');
  });
});

function taoActorKiemThu(): NguoiDungXacThuc {
  return {
    id: TEST_USER_ID,
    phienId: TEST_SESSION_ID,
    tenDangNhap: 'root',
    hoTen: 'Root Test',
    email: 'root@qltsbv.test',
    chucDanh: 'Root',
    mfaDaBat: false,
    buocDoiMatKhau: false,
    cheDoHienThiKhongCoQuyen: 'AN',
    phamViDuLieu: 'TOAN_BENH_VIEN',
    vaiTro: [{ id: 'r-root', maVaiTro: 'root', tenVaiTro: 'Root' }],
    quyen: Object.values(MA_QUYEN),
    quyenTuVaiTro: Object.values(MA_QUYEN),
    quyenRieng: [],
    khoaPhongIds: [],
    coSoIds: [],
    khoaPhongPhamVi: [],
    coSoPhamVi: [],
  };
}

describe('Batch 2: Chan bay ep bien Query Params (NaN, Invalid Date, UUID, Enum) & Tep Excel hong', () => {
  const actor = taoActorKiemThu();

  it('chuan hoa phan trang an toan khi nhan NaN hoac so am tren tat ca Service danh sach', async () => {
    const mayTinhFindMany = vi.fn().mockResolvedValue([]);
    const taiSanFindMany = vi.fn().mockResolvedValue([]);
    const nguoiDungFindMany = vi.fn().mockResolvedValue([]);
    const nhatKyFindMany = vi.fn().mockResolvedValue([]);

    const mockPrisma = {
      cauHinhHeThong: { findMany: vi.fn().mockResolvedValue([]) },
      mayTinh: { count: vi.fn().mockResolvedValue(0), findMany: mayTinhFindMany },
      taiSan: { count: vi.fn().mockResolvedValue(0), findMany: taiSanFindMany },
      nguoiDung: { count: vi.fn().mockResolvedValue(0), findMany: nguoiDungFindMany },
      nhatKyHoatDong: { count: vi.fn().mockResolvedValue(0), findMany: nhatKyFindMany },
      $transaction: vi.fn((ops: Array<Promise<unknown>>) => Promise.all(ops)),
    };

    const mtSvc = new MayTinhService(mockPrisma as never, { ghi: vi.fn() } as never);
    const tsSvc = new TaiSanService(mockPrisma as never, { ghi: vi.fn() } as never);
    const ndSvc = new NguoiDungService(
      mockPrisma as never,
      new PasswordService(),
      { ghi: vi.fn() } as never,
    );
    const nkSvc = new NhatKyService(mockPrisma as never);

    const r1 = await mtSvc.danhSach({ trang: Number('abc'), kichThuocTrang: Number('xyz') }, actor);
    expect(r1.trang).toBe(1);
    expect(r1.kichThuocTrang).toBe(25);
    expect(mayTinhFindMany).toHaveBeenCalledWith(
      expect.objectContaining({ skip: 0, take: 25 }),
    );

    const r2 = await tsSvc.danhSachTaiSan({ trang: Number('NaN'), kichThuocTrang: -10 }, actor);
    expect(r2.trang).toBe(1);
    expect(r2.kichThuocTrang).toBe(1);

    const r3 = await ndSvc.danhSach({ trang: Number('bad'), kichThuocTrang: Number('bad') });
    expect(r3.trang).toBe(1);
    expect(r3.kichThuocTrang).toBe(20);

    const r4 = await nkSvc.danhSach({ trang: Number('bad'), kichThuocTrang: 9999 });
    expect(r4.trang).toBe(1);
    expect(r4.kichThuocTrang).toBe(100);
  });

  it('tu choi 400 BadRequestException khi truyen UUID, Enum hoac so RAM sai dinh dang vao bo loc', async () => {
    const mockPrisma = {
      cauHinhHeThong: { findMany: vi.fn().mockResolvedValue([]) },
    };
    const mtSvc = new MayTinhService(mockPrisma as never, { ghi: vi.fn() } as never);
    const tsSvc = new TaiSanService(mockPrisma as never, { ghi: vi.fn() } as never);
    const excelSvc = new MayTinhExcelService(mockPrisma as never, { ghi: vi.fn() } as never);

    await expect(
      mtSvc.danhSach({ khoaPhongId: 'khong-phai-uuid' }, actor),
    ).rejects.toThrow(BadRequestException);

    await expect(
      mtSvc.danhSach({ trangThai: 'TRANG_THAI_AO' }, actor),
    ).rejects.toThrow(BadRequestException);

    await expect(
      mtSvc.danhSach({ ramMinGb: Number('khong-phai-so') }, actor),
    ).rejects.toThrow(BadRequestException);

    await expect(
      tsSvc.danhSachTaiSan({ nhomTaiSanId: 'bad-uuid' }, actor),
    ).rejects.toThrow(BadRequestException);

    await expect(
      excelSvc.xuatDuLieu('csv', { trangThai: 'SAI_ENUM' }, actor, { ip: null, requestId: null }),
    ).rejects.toThrow(BadRequestException);
  });

  it('TongQuanService chan tuNgay/denNgay khong hop le, tuNgay > denNgay va UUID sai', async () => {
    const mockPrisma = {
      cauHinhHeThong: { findMany: vi.fn().mockResolvedValue([]) },
    };
    const tqSvc = new TongQuanService(mockPrisma as never);

    await expect(
      tqSvc.layDashboard({ tuNgay: 'ngay-rac' }, actor),
    ).rejects.toThrow(BadRequestException);

    await expect(
      tqSvc.layDashboard({ tuNgay: '2026-12-25', denNgay: '2026-12-01' }, actor),
    ).rejects.toThrow(BadRequestException);

    await expect(
      tqSvc.layDashboard({ coSoId: 'khong-phai-uuid' }, actor),
    ).rejects.toThrow(BadRequestException);
  });

  it('bat gon loi tep .xlsx hong/gia mao thanh 400 TEP_EXCEL_KHONG_HOP_LE thay vi no 500', async () => {
    const corruptedBuffer = Buffer.from('day-khong-phai-tep-zip-xlsx-hop-le', 'utf8');
    const excelSvc = new MayTinhExcelService({} as never, { ghi: vi.fn() } as never);
    const cnttSvc = new ThietBiCnttService({} as never, { ghi: vi.fn() } as never);

    await expect(excelSvc.kiemTraNhapExcel(corruptedBuffer, actor)).rejects.toThrow(
      BadRequestException,
    );
    await expect(
      cnttSvc.nhapFile(corruptedBuffer, 'gia-mao.xlsx', false, actor, {
        ip: null,
        requestId: null,
      }),
    ).rejects.toThrow(BadRequestException);
  });
});

describe('Batch 3: Va 7 loi logic & rang buoc nghiep vu cot loi trong cac Service', () => {
  const actor = taoActorKiemThu();

  it('KhoaPhongService.xoaKhoaPhong don dep viTri & phongLamViec rong trong transaction truoc khi xoa khoaPhong (tranh P2003)', async () => {
    let viTriCleaned = false;
    let phongCleaned = false;

    const tx = {
      viTri: {
        deleteMany: vi.fn(async () => {
          viTriCleaned = true;
          return { count: 1 };
        }),
      },
      phongLamViec: {
        deleteMany: vi.fn(async () => {
          if (!viTriCleaned) {
            throw new Prisma.PrismaClientKnownRequestError('FK ViTri -> PhongLamViec', {
              code: 'P2003',
              clientVersion: '6.19.3',
            });
          }
          phongCleaned = true;
          return { count: 1 };
        }),
      },
      khoaPhong: {
        delete: vi.fn(async () => {
          if (!phongCleaned) {
            throw new Prisma.PrismaClientKnownRequestError('FK PhongLamViec -> KhoaPhong', {
              code: 'P2003',
              clientVersion: '6.19.3',
            });
          }
          return { id: 'kp-empty' };
        }),
      },
    };

    const mockPrisma = {
      khoaPhong: {
        findUnique: vi.fn().mockResolvedValue({
          id: 'kp-empty',
          maKhoaPhong: 'KMOI',
          tenKhoaPhong: 'Khoa Mới Tạo',
          coSoId: 'cs-1',
          _count: {
            taiSan: 0,
            phongLamViec: 1,
            banGiao: 0,
            dieuChuyenTu: 0,
            dieuChuyenDen: 0,
            dotKiemKe: 0,
          },
        }),
        delete: tx.khoaPhong.delete,
      },
      $transaction: vi.fn(async (cb: (client: typeof tx) => Promise<unknown>) => cb(tx)),
    };

    const svc = new KhoaPhongService(mockPrisma as never, { ghi: vi.fn() } as never);
    const res = await svc.xoaKhoaPhong('kp-empty', actor, { ip: null, requestId: null });
    expect(res).toEqual({ daXoa: true });
    expect(tx.viTri.deleteMany).toHaveBeenCalledTimes(1);
    expect(tx.phongLamViec.deleteMany).toHaveBeenCalledTimes(1);
    expect(tx.khoaPhong.delete).toHaveBeenCalledTimes(1);
  });

  it('XacThucService.lamMoiPhien chan tai khoan da luu tru mem va cho phep tai khoan da het thoi gian tam khoa 15 phut', async () => {
    const pw = new PasswordService();
    const jwt = new JwtService();
    const cfg = new ConfigService({
      JWT_ACCESS_SECRET: 'A'.repeat(40),
      JWT_REFRESH_SECRET: 'B'.repeat(40),
      APP_ENCRYPTION_KEY: '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef',
    });
    const rt = await jwt.signAsync(
      { sub: TEST_USER_ID, sid: TEST_SESSION_ID, typ: 'refresh' },
      { secret: 'B'.repeat(40), expiresIn: '1h' },
    );
    const rtHash = pw.bamTokenSha256(rt);

    const basePhien = {
      id: TEST_SESSION_ID,
      nguoiDungId: TEST_USER_ID,
      daThuHoiLuc: null,
      refreshTokenHash: rtHash,
      ghiNho: false,
      hetHanLuc: new Date(Date.now() + 3600_000),
    };

    // 1. Tai khoan bi luu tru mem (ngayLuuTru != null) -> phai bi tu choi 401
    const archivedRepo = {
      timPhienTheoId: vi.fn().mockResolvedValue(basePhien),
      timNguoiDungTheoId: vi.fn().mockResolvedValue({
        id: TEST_USER_ID,
        tenDangNhap: 'u.archived',
        hoTen: 'Archived',
        email: 'a@bv.test',
        dangHoatDong: true,
        daKhoa: false,
        khoaDenLuc: null,
        ngayLuuTru: new Date(),
        mfaDaBat: false,
        buocDoiMatKhau: false,
        phamViDuLieu: 'TOAN_BENH_VIEN',
        vaiTro: [],
        quyenRieng: [],
        phamViKhoaPhong: [],
      }),
      capNhatXoayVongRefreshToken: vi.fn(),
    };
    const archivedSvc = new XacThucService(
      archivedRepo as never,
      pw,
      new EncryptionService(cfg),
      jwt,
      cfg,
      { ghi: vi.fn() } as never,
    );
    await expect(
      archivedSvc.lamMoiPhien(rt, { ip: '127.0.0.1', requestId: 'req-arch' }),
    ).rejects.toThrow(UnauthorizedException);

    // 2. Tai khoan da het thoi gian tam khoa (khoaDenLuc trong qua khu) -> duoc phep lam moi phien
    const expiredLockRepo = {
      timPhienTheoId: vi.fn().mockResolvedValue(basePhien),
      timNguoiDungTheoId: vi.fn().mockResolvedValue({
        id: TEST_USER_ID,
        tenDangNhap: 'u.unlocked',
        hoTen: 'Unlocked',
        email: 'u@bv.test',
        chucDanh: null,
        dangHoatDong: true,
        daKhoa: true,
        khoaDenLuc: new Date(Date.now() - 60_000),
        ngayLuuTru: null,
        mfaDaBat: false,
        buocDoiMatKhau: false,
        phamViDuLieu: 'TOAN_BENH_VIEN',
        vaiTro: [],
        quyenRieng: [],
        phamViKhoaPhong: [],
      }),
      capNhatXoayVongRefreshToken: vi.fn().mockResolvedValue({}),
      capNhatDangNhapSai: vi.fn().mockResolvedValue({}),
    };
    const unlockedSvc = new XacThucService(
      expiredLockRepo as never,
      pw,
      new EncryptionService(cfg),
      jwt,
      cfg,
      { ghi: vi.fn() } as never,
    );
    const refreshed = await unlockedSvc.lamMoiPhien(rt, {
      ip: '127.0.0.1',
      requestId: 'req-unlock',
    });
    expect(refreshed.nguoiDung.tenDangNhap).toBe('u.unlocked');
  });

  it('MayTinhService.chiTiet dong bo nguong canNangCap tu CauHinhHeThong va bo loc canNangCap khong khop nham oCung rong', async () => {
    const mayTinhFindMany = vi.fn().mockResolvedValue([]);
    const mockPrisma = {
      cauHinhHeThong: {
        findMany: vi.fn().mockResolvedValue([
          { khoaCauHinh: 'NANG_CAP_RAM_TOI_THIEU_GB', giaTri: '16' },
          { khoaCauHinh: 'NANG_CAP_TUOI_DOI_NAM', giaTri: '6' },
        ]),
      },
      mayTinh: {
        count: vi.fn().mockResolvedValue(0),
        findMany: mayTinhFindMany,
        findUnique: vi.fn().mockResolvedValue({
          id: 'mt-12gb',
          taiSanId: 'ts-12gb',
          maMayTinh: 'PC-12GB',
          tenMay: 'PC-12GB',
          hostname: 'BV-12GB',
          loaiMay: 'MAY_BAN',
          taiSan: {
            maTaiSan: 'MT-12GB',
            serialNumber: null,
            hangSanXuat: 'Dell',
            model: 'OptiPlex',
            khoaPhongId: 'kp-1',
            viTriId: null,
            nguoiSuDung: null,
            trangThai: 'DANG_SU_DUNG',
            mucDoQuanTrong: 'TRUNG_BINH',
            hanBaoHanh: null,
            phienBan: 1,
            ngayCapNhat: new Date(),
            ngayLuuTru: null,
            qrCode: 'MT-12GB',
            barcode: 'MT-12GB',
            hinhAnhUrl: null,
            ngayMua: new Date(),
            ngayDuaVaoSuDung: new Date(),
            giaTriMua: null,
            nguoiPhuTrach: null,
            mucDichSuDung: null,
            ghiChuKyThuat: null,
            khoaPhong: { tenKhoaPhong: 'Khoa Khám bệnh', coSoId: 'cs-1', coSo: null, toaNha: null, tang: null },
            viTri: null,
            nhaCungCap: null,
            baoHanh: [],
            lichSuTrangThai: [],
            _count: { banGiao: 0, dieuChuyen: 0, phieuSuaChua: 0, lichSuBaoTri: 0, chiTietKiemKe: 0 },
          },
          cauHinh: {
            cpu: 'Core i5',
            theHeCpu: 'Gen 12',
            soNhan: 6,
            soLuong: 12,
            ramGb: 12,
            loaiRam: 'DDR4',
            soKheRam: 2,
            mainboard: 'Dell',
            biosUefi: 'UEFI',
            gpu: 'UHD',
            tpmPhienBan: '2.0',
            secureBoot: true,
            manHinh: null,
            banPhim: null,
            chuot: null,
            domainWorkgroup: null,
            heDieuHanh: 'Windows 11 Pro',
            phienBanOs: '24H2',
            osBuild: null,
            kienTrucOs: 'x64',
            trangThaiKichHoatOs: null,
            antivirus: null,
            phienBanAntivirus: null,
            trangThaiCapNhat: null,
            maHoaODia: false,
            trangThaiBaoMat: null,
          },
          oCung: [{ id: 'd-1', tenOCung: 'NVMe', loaiOCung: 'NVME', dungLuongGb: 512, conTrongGb: 200, sucKhoeSmart: 'Tốt' }],
          cardMang: [],
          thietBiNgoaiVi: [],
          lichSuCauHinh: [],
        }),
      },
      tepDinhKem: { count: vi.fn().mockResolvedValue(0) },
      nhatKyHoatDong: { findMany: vi.fn().mockResolvedValue([]) },
      $transaction: vi.fn((ops: Array<Promise<unknown>>) => Promise.all(ops)),
    };

    const svc = new MayTinhService(mockPrisma as never, { ghi: vi.fn() } as never);
    const detail = await svc.chiTiet('mt-12gb', actor);
    expect(detail.canNangCap).toBe(true);

    await svc.danhSach({ canNangCap: true }, actor);
    const whereArg = mayTinhFindMany.mock.calls[0]?.[0]?.where;
    expect(JSON.stringify(whereArg)).toContain('"some":{}');
  });

  it('MayTinhService.capNhat chan viTriId khac khoa phong, tu go viTriId cu khi chuyen khoa va chan capNhatHangLoat rong', async () => {
    const taiSanUpdateMany = vi.fn().mockResolvedValue({ count: 1 });
    const mockPrisma = {
      mayTinh: {
        findUnique: vi.fn().mockResolvedValue({
          id: 'mt-1',
          taiSanId: 'ts-1',
          tenMay: 'PC-01',
          taiSan: {
            khoaPhongId: 'kp-1',
            viTriId: 'vt-old-kp1',
            phienBan: 1,
            ngayLuuTru: null,
            serialNumber: null,
            trangThai: 'DANG_SU_DUNG',
            khoaPhong: { coSoId: 'cs-1' },
          },
          cauHinh: null,
        }),
      },
      khoaPhong: {
        findUnique: vi.fn().mockResolvedValue({ id: 'kp-2', coSoId: 'cs-1' }),
      },
      viTri: {
        findUnique: vi.fn().mockResolvedValue({
          id: 'vt-wrong',
          phongLamViec: { khoaPhongId: 'kp-other' },
        }),
      },
      $transaction: vi.fn(async (cb: (tx: unknown) => Promise<unknown>) =>
        cb({
          taiSan: { updateMany: taiSanUpdateMany },
          mayTinh: { update: vi.fn().mockResolvedValue({}) },
        }),
      ),
    };

    const svc = new MayTinhService(mockPrisma as never, { ghi: vi.fn().mockResolvedValue(undefined) } as never);

    // 1. viTriId khong thuoc khoaPhongId -> 400
    await expect(
      svc.capNhat('mt-1', { phienBan: 1, viTriId: 'vt-wrong' }, actor, {
        ip: null,
        requestId: null,
      }),
    ).rejects.toThrow(BadRequestException);

    // 2. Chuyen khoaPhongId sang kp-2 ma khong truyen viTriId -> tu dong reset viTriId = null
    await svc.capNhat('mt-1', { phienBan: 1, khoaPhongId: 'kp-2' }, actor, {
      ip: null,
      requestId: null,
    });
    expect(taiSanUpdateMany).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          khoaPhongId: 'kp-2',
          viTriId: null,
        }),
      }),
    );

    // 3. capNhatHangLoat khong co truong cap nhat -> 400
    await expect(
      svc.capNhatHangLoat(
        { ids: [TEST_USER_ID], lyDo: 'Không có trường nào thay đổi' },
        actor,
        { ip: null, requestId: null },
      ),
    ).rejects.toThrow(BadRequestException);
  });

  it('VaiTroService xac thuc quyenIds ton tai truoc khi tao hoac cap nhat ma tran quyen', async () => {
    const mockPrisma = {
      vaiTro: {
        findUnique: vi
          .fn()
          .mockResolvedValueOnce(null) // cho taoVaiTro
          .mockResolvedValueOnce({
            id: 'role-custom',
            maVaiTro: 'ky_thuat_vien',
            laHeThong: false,
            quyen: [],
          }),
      },
      quyen: {
        findMany: vi.fn().mockResolvedValue([]), // khong tim thay quyenId gia
      },
    };
    const svc = new VaiTroService(mockPrisma as never, { ghi: vi.fn() } as never);

    await expect(
      svc.taoVaiTro(
        { maVaiTro: 'ky_thuat_vien', tenVaiTro: 'Kỹ thuật viên', quyenIds: ['q-khong-ton-tai'] },
        actor,
        { ip: null, requestId: null },
      ),
    ).rejects.toThrow(BadRequestException);

    await expect(
      svc.capNhatQuyenVaiTro('role-custom', ['q-khong-ton-tai'], actor, {
        ip: null,
        requestId: null,
      }),
    ).rejects.toThrow(BadRequestException);
  });
});

interface ApiClientModuleShape {
  ApiClientError: new (
    status: number,
    maLoi: string,
    thongDiep: string,
    chiTiet?: Record<string, unknown>,
    requestId?: string,
  ) => Error & { status: number; maLoi: string; requestId?: string };
  dangKyLangNgheLoi403: (
    fn: (err: { maLoi: string }, path: string, method: string) => void,
  ) => () => void;
  goiApi: <T>(path: string, options?: RequestInit & { boQuaHopThoai403?: boolean }) => Promise<T>;
  taiXuongFile: (path: string, tenFileMacDinh: string) => Promise<void>;
}

describe('Batch 4: Tu phuc hoi phan hoi o api-client.ts & Dong bo hop dong dev-preview-api.mjs', () => {
  it('api-client.ts tu lam moi phien khi taiXuongFile gap 401, tu phuc hoi CSRF_KHONG_HOP_LE ma khong bat nham popup 403 RBAC, va boc an toan JSON cat cut', async () => {
    const webModulePath = path.resolve(
      __dirname,
      '../../qltsbv-web/src/lib/api-client.ts',
    );
    const apiClient = (await import(webModulePath)) as ApiClientModuleShape;

    const origFetch = globalThis.fetch;
    const origDoc = (globalThis as { document?: unknown }).document;
    const origCreateObjUrl = URL.createObjectURL;
    const origRevokeObjUrl = URL.revokeObjectURL;

    let cookieStore = 'qltsbv_csrf=old_csrf';
    const clickedDownloads: string[] = [];
    (globalThis as { document?: unknown }).document = {
      get cookie() {
        return cookieStore;
      },
      set cookie(v: string) {
        cookieStore = v;
      },
      createElement: () => ({
        href: '',
        download: '',
        click() {
          clickedDownloads.push(this.download);
        },
        remove() {},
      }),
      body: { appendChild() {} },
    };
    URL.createObjectURL = vi.fn(() => 'blob:test-download');
    URL.revokeObjectURL = vi.fn();

    const events403: string[] = [];
    const unsubscribe = apiClient.dangKyLangNgheLoi403((err) => {
      events403.push(err.maLoi);
    });

    try {
      // 1. taiXuongFile gap 401 -> tu goi /xac-thuc/lam-moi -> thu lai thanh cong
      let exportAttempt = 0;
      globalThis.fetch = vi.fn(async (input: RequestInfo | URL) => {
        const url = String(input);
        if (url.endsWith('/xac-thuc/lam-moi')) {
          cookieStore = 'qltsbv_csrf=fresh_csrf';
          return new Response(JSON.stringify({ thanhCong: true, duLieu: {} }), {
            status: 200,
            headers: { 'content-type': 'application/json' },
          });
        }
        exportAttempt++;
        if (exportAttempt === 1) {
          return new Response(
            JSON.stringify({ thanhCong: false, maLoi: 'CHUA_XAC_THUC', thongDiep: 'Hết hạn' }),
            { status: 401, headers: { 'content-type': 'application/json' } },
          );
        }
        return new Response('col1,col2\n1,2', {
          status: 200,
          headers: { 'content-type': 'text/csv; charset=utf-8' },
        });
      }) as typeof fetch;

      await apiClient.taiXuongFile('/may-tinh/xuat', 'may-tinh.csv');
      expect(exportAttempt).toBe(2);
      expect(clickedDownloads).toContain('may-tinh.csv');

      // 2. goiApi gap 403 CSRF_KHONG_HOP_LE -> tu goi /xac-thuc/lam-moi lay CSRF moi va thu lai, KHONG phat su kien 403 RBAC
      cookieStore = 'qltsbv_csrf=stale_csrf';
      let postAttempt = 0;
      let sentCsrfOnRetry = '';
      globalThis.fetch = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = String(input);
        if (url.endsWith('/xac-thuc/lam-moi')) {
          cookieStore = 'qltsbv_csrf=rotated_csrf_999';
          return new Response(JSON.stringify({ thanhCong: true, duLieu: {} }), {
            status: 200,
            headers: { 'content-type': 'application/json' },
          });
        }
        postAttempt++;
        const hdrs = new Headers(init?.headers);
        if (postAttempt === 1) {
          return new Response(
            JSON.stringify({
              thanhCong: false,
              maLoi: 'CSRF_KHONG_HOP_LE',
              thongDiep: 'Sai CSRF',
            }),
            { status: 403, headers: { 'content-type': 'application/json' } },
          );
        }
        sentCsrfOnRetry = hdrs.get('X-CSRF-Token') ?? '';
        return new Response(
          JSON.stringify({ thanhCong: true, duLieu: { id: 'created-ok' }, requestId: 'r-ok' }),
          { status: 200, headers: { 'content-type': 'application/json' } },
        );
      }) as typeof fetch;

      const created = await apiClient.goiApi<{ id: string }>('/may-tinh', {
        method: 'POST',
        body: JSON.stringify({ tenMay: 'PC-1' }),
      });
      expect(created.id).toBe('created-ok');
      expect(sentCsrfOnRetry).toBe('rotated_csrf_999');
      expect(events403).toHaveLength(0);

      // 3. goiApi nhan JSON bi cat cut tu proxy -> nem ApiClientError PHAN_HOI_KHONG_HOP_LE kem X-Request-Id
      globalThis.fetch = vi.fn(async () => {
        return new Response('{ "broken_json": ', {
          status: 502,
          headers: {
            'content-type': 'application/json',
            'x-request-id': 'req-gateway-502',
          },
        });
      }) as typeof fetch;

      let gatewayErr: unknown;
      try {
        await apiClient.goiApi('/tong-quan/dashboard');
      } catch (e) {
        gatewayErr = e;
      }
      expect(gatewayErr).toBeInstanceOf(apiClient.ApiClientError);
      expect((gatewayErr as { maLoi: string; requestId?: string }).maLoi).toBe(
        'PHAN_HOI_KHONG_HOP_LE',
      );
      expect((gatewayErr as { requestId?: string }).requestId).toBe('req-gateway-502');
    } finally {
      unsubscribe();
      globalThis.fetch = origFetch;
      (globalThis as { document?: unknown }).document = origDoc;
      URL.createObjectURL = origCreateObjUrl;
      URL.revokeObjectURL = origRevokeObjUrl;
    }
  });

  it('dev-preview-api.mjs dong bo day du cac endpoint giao dien Web su dung (PATCH bulk, thiet-bi-cntt, so-do, nguoi-dung, X-Request-Id)', async () => {
    process.env.QLTSBV_PREVIEW_NO_LISTEN = '1';
    const previewUrl = pathToFileURL(
      path.resolve(__dirname, '../../../scripts/dev-preview-api.mjs'),
    ).href;
    const { server: previewServer } = (await import(previewUrl)) as {
      server: import('node:http').Server;
    };

    const loginRes = await request(previewServer)
      .post('/api/v1/xac-thuc/dang-nhap')
      .send({ tenDangNhap: 'root', matKhau: process.env.SEED_DEFAULT_PASSWORD || '123456' });

    expect(loginRes.status).toBe(200);
    expect(typeof loginRes.headers['x-request-id']).toBe('string');
    const rawCookies = (loginRes.headers['set-cookie'] ?? []) as unknown as string[];
    const cookieHeader = rawCookies.map((c) => c.split(';')[0]!).join('; ');
    const csrfCookie = rawCookies
      .find((c) => c.startsWith('qltsbv_csrf='))
      ?.split(';')[0]
      ?.split('=')[1];

    // 1. /xac-thuc/toi co day du truong NguoiDungHienTai
    const meRes = await request(previewServer)
      .get('/api/v1/xac-thuc/toi')
      .set('Cookie', cookieHeader);
    expect(meRes.status).toBe(200);
    expect(meRes.body.duLieu).toEqual(
      expect.objectContaining({
        tenDangNhap: 'root',
        buocDoiMatKhau: false,
        cheDoHienThiKhongCoQuyen: expect.any(String),
        quyenTuVaiTro: expect.any(Array),
        quyenRieng: expect.any(Array),
        coSoPhamVi: expect.any(Array),
      }),
    );

    // 2. PATCH /may-tinh/cap-nhat-hang-loat phai tra 200 { soLuongCapNhat }
    const listMt = await request(previewServer)
      .get('/api/v1/may-tinh?kichThuocTrang=2')
      .set('Cookie', cookieHeader);
    const firstMtId = listMt.body.duLieu.danhSach[0].id as string;
    const firstKpId = listMt.body.duLieu.danhSach[0].khoaPhongId as string;

    const bulkPatch = await request(previewServer)
      .patch('/api/v1/may-tinh/cap-nhat-hang-loat')
      .set('Cookie', cookieHeader)
      .set('X-CSRF-Token', csrfCookie ?? '')
      .send({ ids: [firstMtId], trangThai: 'DANG_BAO_TRI', lyDo: 'Bảo trì định kỳ' });
    expect(bulkPatch.status).toBe(200);
    expect(bulkPatch.body.duLieu).toEqual({ soLuongCapNhat: 1 });

    // 3. /thiet-bi-cntt CRUD & xuat-phieu
    const tbList = await request(previewServer)
      .get('/api/v1/thiet-bi-cntt')
      .set('Cookie', cookieHeader);
    expect(tbList.status).toBe(200);
    expect(Array.isArray(tbList.body.duLieu.danhSach)).toBe(true);

    const tbCreate = await request(previewServer)
      .post('/api/v1/thiet-bi-cntt')
      .set('Cookie', cookieHeader)
      .set('X-CSRF-Token', csrfCookie ?? '')
      .send({ tenThietBi: 'Thiết bị kiểm thử CNTT', nhomThietBi: 'HA_TANG_CNTT', soLuongBanGiao: 2 });
    expect(tbCreate.status).toBe(201);
    const tbId = tbCreate.body.duLieu.id as string;

    const tbDel = await request(previewServer)
      .delete(`/api/v1/thiet-bi-cntt/${tbId}`)
      .set('Cookie', cookieHeader)
      .set('X-CSRF-Token', csrfCookie ?? '');
    expect(tbDel.status).toBe(200);
    expect(tbDel.body.duLieu).toEqual({ thanhCong: true, id: tbId });

    // 4. /khoa-phong/:id/bo-tri-so-do & /nguoi-dung/tham-chieu
    const soDoPut = await request(previewServer)
      .put(`/api/v1/khoa-phong/bo-tri-so-do/${firstMtId}`)
      .set('Cookie', cookieHeader)
      .set('X-CSRF-Token', csrfCookie ?? '')
      .send({
        khoaPhongKey: 'KKB-P01',
        toaDoX: 12,
        toaDoY: 18,
        huongQuay: 90,
        daThietLapHuong: true,
        anKhoiSoDo: false,
      });
    expect(soDoPut.status).toBe(200);

    const soDoGet = await request(previewServer)
      .get(`/api/v1/khoa-phong/${firstKpId}/bo-tri-so-do`)
      .set('Cookie', cookieHeader);
    expect(soDoGet.status).toBe(200);
    expect(soDoGet.body.duLieu.length).toBeGreaterThanOrEqual(1);

    const thamChieu = await request(previewServer)
      .get('/api/v1/nguoi-dung/tham-chieu')
      .set('Cookie', cookieHeader);
    expect(thamChieu.status).toBe(200);
    expect(Array.isArray(thamChieu.body.duLieu.vaiTro)).toBe(true);
  });
});

describe('Batch 5: Stress test dong thoi & Bao ve an toan GlobalExceptionFilter khi headersSent', () => {
  it('GlobalExceptionFilter khong nem ERR_HTTP_HEADERS_SENT khi response da gui header truoc khi phat sinh loi stream', () => {
    const filter = new GlobalExceptionFilter();
    const endMock = vi.fn();
    const statusMock = vi.fn();
    const mockHost = {
      switchToHttp: () => ({
        getRequest: () => ({ headers: {}, requestId: 'req-stream-err' }),
        getResponse: () => ({
          headersSent: true,
          status: statusMock,
          end: endMock,
        }),
      }),
    };

    expect(() =>
      filter.catch(new Error('Stream interrupted mid-download'), mockHost as never),
    ).not.toThrow();
    expect(statusMock).not.toHaveBeenCalled();
    expect(endMock).toHaveBeenCalledTimes(1);
  });

  it('api-client.ts gop chung 5 request 401 dong thoi (goiApi + taiXuongFile) thanh duy nhat 1 lan goi /xac-thuc/lam-moi (chong thu hoi nham Refresh Token)', async () => {
    const webModulePath = path.resolve(
      __dirname,
      '../../qltsbv-web/src/lib/api-client.ts',
    );
    const apiClient = (await import(webModulePath)) as ApiClientModuleShape;

    const origFetch = globalThis.fetch;
    const origDoc = (globalThis as { document?: unknown }).document;
    const origCreateObjUrl = URL.createObjectURL;
    const origRevokeObjUrl = URL.revokeObjectURL;

    (globalThis as { document?: unknown }).document = {
      cookie: 'qltsbv_csrf=init',
      createElement: () => ({ href: '', download: '', click() {}, remove() {} }),
      body: { appendChild() {} },
    };
    URL.createObjectURL = vi.fn(() => 'blob:storm');
    URL.revokeObjectURL = vi.fn();

    let refreshCount = 0;
    let tokenRefreshed = false;

    globalThis.fetch = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.endsWith('/xac-thuc/lam-moi')) {
        refreshCount++;
        await new Promise((r) => setTimeout(r, 25));
        tokenRefreshed = true;
        return new Response(JSON.stringify({ thanhCong: true, duLieu: {} }), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        });
      }
      if (!tokenRefreshed) {
        return new Response(
          JSON.stringify({ thanhCong: false, maLoi: 'CHUA_XAC_THUC', thongDiep: 'Expired' }),
          { status: 401, headers: { 'content-type': 'application/json' } },
        );
      }
      if (url.includes('/xuat')) {
        return new Response('a,b\n1,2', {
          status: 200,
          headers: { 'content-type': 'text/csv; charset=utf-8' },
        });
      }
      return new Response(
        JSON.stringify({ thanhCong: true, duLieu: { url }, requestId: 'r-storm' }),
        { status: 200, headers: { 'content-type': 'application/json' } },
      );
    }) as typeof fetch;

    try {
      const results = await Promise.all([
        apiClient.goiApi<{ url: string }>('/tong-quan/dashboard'),
        apiClient.goiApi<{ url: string }>('/khoa-phong'),
        apiClient.goiApi<{ url: string }>('/may-tinh'),
        apiClient.goiApi<{ url: string }>('/thiet-bi-cntt'),
        apiClient.taiXuongFile('/may-tinh/xuat', 'export.csv'),
      ]);

      expect(refreshCount).toBe(1);
      expect(results[0]?.url).toContain('/tong-quan/dashboard');
      expect(results[3]?.url).toContain('/thiet-bi-cntt');
    } finally {
      globalThis.fetch = origFetch;
      (globalThis as { document?: unknown }).document = origDoc;
      URL.createObjectURL = origCreateObjUrl;
      URL.revokeObjectURL = origRevokeObjUrl;
    }
  });
});

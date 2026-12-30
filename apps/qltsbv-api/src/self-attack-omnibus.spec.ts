import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  type INestApplication,
  MiddlewareConsumer,
  Module,
  NestModule,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { APP_FILTER, APP_INTERCEPTOR } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import { MA_QUYEN, PHAM_VI_DU_LIEU } from '@qltsbv/types';
import { capNhatMayTinhSchema, taoMayTinhSchema } from '@qltsbv/validation';
import cookieParser from 'cookie-parser';
import ExcelJS from 'exceljs';
import path from 'node:path';
import { authenticator } from 'otplib';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import type { NguoiDungXacThuc } from './common/decorators/auth.decorators';
import { GlobalExceptionFilter } from './common/filters/global-exception.filter';
import { RequestIdInterceptor } from './common/interceptors/request-id.interceptor';
import { RequestContextMiddleware } from './common/middleware/request-context.middleware';
import { EncryptionService } from './common/security/encryption.service';
import { PasswordService } from './common/security/password.service';
import { KhoaPhongService } from './modules/khoa-phong/khoa-phong.service';
import { MayTinhExcelService } from './modules/may-tinh/may-tinh-excel.service';
import { MayTinhController } from './modules/may-tinh/may-tinh.controller';
import { MayTinhService } from './modules/may-tinh/may-tinh.service';
import { NguoiDungService } from './modules/nguoi-dung/nguoi-dung.service';
import { NhatKyService } from './modules/nhat-ky/nhat-ky.module';
import { TaiSanController } from './modules/tai-san/tai-san.controller';
import { TaiSanService } from './modules/tai-san/tai-san.service';
import { ThietBiCnttService } from './modules/thiet-bi-cntt/thiet-bi-cntt.service';
import { XacThucService } from './modules/xac-thuc/xac-thuc.service';

const USER_ID = '11111111-1111-4111-8111-111111111111';
const SESSION_ID = '22222222-2222-4222-8222-222222222222';
const KP_ACTIVE = '33333333-3333-4333-8333-333333333333';
const KP_ARCHIVED = '44444444-4444-4444-8444-444444444444';
const KP_DEST = '55555555-5555-4555-8555-555555555555';
const CO_SO_1 = '66666666-6666-4666-8666-666666666666';
const CO_SO_2 = '77777777-7777-4777-8777-777777777777';
const TOA_NHA_1 = '88888888-8888-4888-8888-888888888888';
const TOA_NHA_2 = '99999999-9999-4999-8999-999999999999';
const TANG_1 = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const PC_ID = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
const ASSET_ID = 'cccccccc-cccc-4ccc-8ccc-cccccccccccc';

function makeActor(overrides: Partial<NguoiDungXacThuc> = {}): NguoiDungXacThuc {
  return {
    id: USER_ID,
    phienId: SESSION_ID,
    tenDangNhap: 'quantri.omnibus',
    hoTen: 'Quản trị Omnibus',
    email: 'omnibus@qltsbv.test',
    chucDanh: 'Kỹ sư hệ thống',
    mfaDaBat: false,
    buocDoiMatKhau: false,
    cheDoHienThiKhongCoQuyen: 'AN',
    phamViDuLieu: PHAM_VI_DU_LIEU.TOAN_BENH_VIEN,
    vaiTro: [{ id: 'r-1', maVaiTro: 'quan_tri_co_ban', tenVaiTro: 'Quản trị cơ bản' }],
    quyen: Object.values(MA_QUYEN),
    quyenTuVaiTro: Object.values(MA_QUYEN),
    quyenRieng: [],
    khoaPhongIds: [],
    coSoIds: [],
    khoaPhongPhamVi: [],
    coSoPhamVi: [],
    ...overrides,
  };
}

describe('Self-Attack Omnibus & Autonomous Self-Healing Verification Suite', () => {
  let app: INestApplication;
  const mockMayTinhService = {
    xoaMem: vi.fn().mockResolvedValue({ id: PC_ID, taiSanId: ASSET_ID, daXoa: true }),
  };
  const mockTaiSanService = {
    taoNhom: vi.fn().mockResolvedValue({ id: 'nhom-1', maNhom: 'MAY_TRAM' }),
  };

  beforeAll(async () => {
    @Module({
      controllers: [MayTinhController, TaiSanController],
      providers: [
        { provide: MayTinhService, useValue: mockMayTinhService },
        { provide: MayTinhExcelService, useValue: {} },
        { provide: TaiSanService, useValue: mockTaiSanService },
        { provide: APP_INTERCEPTOR, useClass: RequestIdInterceptor },
        { provide: APP_FILTER, useClass: GlobalExceptionFilter },
      ],
    })
    class OmnibusHttpModule implements NestModule {
      configure(consumer: MiddlewareConsumer): void {
        consumer.apply(RequestContextMiddleware).forRoutes('*');
      }
    }

    const mod = await Test.createTestingModule({ imports: [OmnibusHttpModule] }).compile();
    app = mod.createNestApplication();
    app.use(cookieParser());
    app.setGlobalPrefix('api/v1');
    await app.init();
  });

  afterAll(async () => {
    await app?.close();
  });

  it('1. [Auth & MFA] Chặn bypass tắt MFA qua thietLapMfa, chống phát lại mã TOTP trong 30s, xóa cache Grace Window khi đổi mật khẩu và kẹp biên cấu hình khóa tài khoản', async () => {
    const pw = new PasswordService();
    const jwt = new JwtService();
    const cfg = new ConfigService({
      JWT_ACCESS_SECRET: 'A'.repeat(40),
      JWT_REFRESH_SECRET: 'B'.repeat(40),
      APP_ENCRYPTION_KEY: '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef',
      AUTH_LOCKOUT_MAX_ATTEMPTS: '0',
      AUTH_LOCKOUT_MINUTES: '-50',
    });
    const enc = new EncryptionService(cfg);
    const totpSecret = authenticator.generateSecret();
    const encryptedSecret = enc.maHoa(totpSecret);
    const passwordHash = await pw.bamMatKhau('MatKhauCu@2026!');

    const initialRt = await jwt.signAsync(
      { sub: USER_ID, sid: SESSION_ID, typ: 'refresh', jti: 'jti-grace-pw' },
      { secret: 'B'.repeat(40), expiresIn: '1h' },
    );
    let currentDbRtHash = pw.bamTokenSha256(initialRt);
    let sessionRevokedAt: Date | null = null;

    const capNhatMfaMock = vi.fn();
    const capNhatDangNhapSaiMock = vi.fn();

    const mockRepo = {
      timNguoiDungTheoId: vi.fn(async () => ({
        id: USER_ID,
        tenDangNhap: 'admin.mfa',
        hoTen: 'Quản trị MFA',
        email: 'mfa@bv.test',
        chucDanh: null,
        matKhauHash: passwordHash,
        dangHoatDong: true,
        daKhoa: false,
        khoaDenLuc: null,
        soLanDangNhapSai: 0,
        ngayLuuTru: null,
        mfaDaBat: true,
        mfaBiMatMaHoa: encryptedSecret,
        buocDoiMatKhau: false,
        phamViDuLieu: 'TOAN_BENH_VIEN',
        vaiTro: [],
        quyenRieng: [],
        phamViKhoaPhong: [],
      })),
      timNguoiDungTheoTenDangNhap: vi.fn(async () => ({
        id: USER_ID,
        tenDangNhap: 'admin.mfa',
        hoTen: 'Quản trị MFA',
        email: 'mfa@bv.test',
        chucDanh: null,
        matKhauHash: passwordHash,
        dangHoatDong: true,
        daKhoa: false,
        khoaDenLuc: null,
        soLanDangNhapSai: 0,
        ngayLuuTru: null,
        mfaDaBat: true,
        mfaBiMatMaHoa: encryptedSecret,
        buocDoiMatKhau: false,
        phamViDuLieu: 'TOAN_BENH_VIEN',
        vaiTro: [],
        quyenRieng: [],
        phamViKhoaPhong: [],
      })),
      capNhatMfa: capNhatMfaMock,
      capNhatDangNhapSai: capNhatDangNhapSaiMock,
      taoPhien: vi.fn().mockResolvedValue({}),
      capNhatDangNhapThanhCong: vi.fn().mockResolvedValue({}),
      timPhienTheoId: vi.fn(async () => ({
        id: SESSION_ID,
        nguoiDungId: USER_ID,
        daThuHoiLuc: sessionRevokedAt,
        refreshTokenHash: currentDbRtHash,
        ghiNho: false,
        hetHanLuc: new Date(Date.now() + 3600_000),
      })),
      capNhatXoayVongRefreshToken: vi.fn(async (_sid: string, nextHash: string) => {
        currentDbRtHash = nextHash;
      }),
      capNhatMatKhau: vi.fn().mockResolvedValue({}),
      thuHoiTatCaPhienCuaNguoiDung: vi.fn(async () => {
        sessionRevokedAt = new Date();
      }),
    };

    const svc = new XacThucService(
      mockRepo as never,
      pw,
      enc,
      jwt,
      cfg,
      { ghi: vi.fn().mockResolvedValue(undefined) } as never,
    );

    // 1a. Tai khoan DA bat MFA -> goi thietLapMfa() KHONG duoc phep ghi de mfaDaBat=false!
    await expect(svc.thietLapMfa(USER_ID, 'admin.mfa')).rejects.toThrow(BadRequestException);
    expect(capNhatMfaMock).not.toHaveBeenCalled();

    // 1b. Chong TOTP Replay: Ma TOTP 6 so dung 1 lan de dangNhap -> phat lai lan 2 trong cung 30s phai bi chan!
    const validTotp = authenticator.generate(totpSecret);
    const firstLogin = await svc.dangNhap(
      { tenDangNhap: 'admin.mfa', matKhau: 'MatKhauCu@2026!', maMfa: validTotp },
      { ip: '10.0.0.10', userAgent: 'vitest', requestId: 'req-mfa-1' },
    );
    expect(firstLogin.accessToken).toBeTruthy();

    await expect(
      svc.dangNhap(
        { tenDangNhap: 'admin.mfa', matKhau: 'MatKhauCu@2026!', maMfa: validTotp },
        { ip: '10.0.0.10', userAgent: 'vitest', requestId: 'req-mfa-replay' },
      ),
    ).rejects.toThrow(UnauthorizedException);

    // 1c. Doi mat khau phai xoa sach Grace Window cache cua user (khong cho dung lai initialRt)
    await svc.lamMoiPhien(initialRt, { ip: '10.0.0.10', requestId: 'req-rot-1' });
    await svc.doiMatKhau(
      USER_ID,
      'admin.mfa',
      SESSION_ID,
      { matKhauHienTai: 'MatKhauCu@2026!', matKhauMoi: 'MatKhauMoiRatManh@2026!' },
      { ip: '10.0.0.10', requestId: 'req-pw-change' },
    );
    await expect(
      svc.lamMoiPhien(initialRt, { ip: '10.0.0.10', requestId: 'req-rot-after-pw' }),
    ).rejects.toThrow(UnauthorizedException);

    // 1d. Kep bien an toan AUTH_LOCKOUT_MAX_ATTEMPTS=0 & AUTH_LOCKOUT_MINUTES=-50 -> lan sai dau tien KHONG duoc bi khoa ngay!
    await expect(
      svc.dangNhap(
        { tenDangNhap: 'admin.mfa', matKhau: 'SaiMatKhau123!' },
        { ip: '10.0.0.10', userAgent: 'vitest', requestId: 'req-wrong-pw-1' },
      ),
    ).rejects.toThrow(UnauthorizedException);
    expect(capNhatDangNhapSaiMock).toHaveBeenCalledWith(USER_ID, 1, false, null);
  }, 15_000);

  it('2. [DB VarChar Alignment] Đồng bộ tuyệt đối giới hạn độ dài cột Excel/CSV với schema.prisma cho Máy tính & Thiết bị Phòng CNTT (chống tràn P2000)', async () => {
    const actor = makeActor();

    // 2a. MayTinhExcelService: tenMay <= 160, serialNumber <= 100, hangSanXuat <= 100, nguoiSuDung <= 120
    const mockMtPrisma = {
      khoaPhong: {
        findMany: vi.fn().mockResolvedValue([
          { id: KP_ACTIVE, maKhoaPhong: 'KKB', tenKhoaPhong: 'Khoa Khám bệnh', coSoId: CO_SO_1 },
        ]),
      },
      taiSan: { findMany: vi.fn().mockResolvedValue([]) },
      mayTinh: { findMany: vi.fn().mockResolvedValue([]) },
    };
    const mtExcelSvc = new MayTinhExcelService(
      mockMtPrisma as never,
      { ghi: vi.fn() } as never,
    );

    const csvHeader =
      'maTaiSan,maMayTinh,tenMay,hostname,serialNumber,maKhoaPhong,hangSanXuat,nguoiSuDung';
    const rowTooLong = [
      'MT-VC-01',
      'PC-VC-01',
      'T'.repeat(161), // > VarChar(160)
      'BV-VC-01',
      'S'.repeat(101), // > VarChar(100)
      'KKB',
      'H'.repeat(101), // > VarChar(100)
      'N'.repeat(121), // > VarChar(120)
    ].join(',');
    const rowExactMax = [
      'MT-VC-02',
      'PC-VC-02',
      'T'.repeat(160),
      'BV-VC-02',
      'S'.repeat(100),
      'KKB',
      'H'.repeat(100),
      'N'.repeat(120),
    ].join(',');

    const mtPreview = await mtExcelSvc.kiemTraNhapExcel(
      Buffer.from(`${csvHeader}\n${rowTooLong}\n${rowExactMax}`, 'utf8'),
      actor,
      'kiem-tra-varchar.csv',
    );
    expect(mtPreview.danhSachXemTruoc[0]?.hopLe).toBe(false);
    expect(mtPreview.danhSachXemTruoc[0]?.loi.length).toBeGreaterThanOrEqual(4);
    expect(mtPreview.danhSachXemTruoc[1]?.hopLe).toBe(true);

    // 2b. ThietBiCnttService: model <= 160, serialNumber <= 120, hangSanXuat <= 120, xuatXu <= 120, nguoiPhuTrach <= 160
    const createdCntt: unknown[] = [];
    const mockCnttPrisma = {
      thietBiPhongCntt: {
        findMany: vi.fn().mockResolvedValue([]),
        create: vi.fn(async ({ data }: { data: unknown }) => {
          createdCntt.push(data);
          return data;
        }),
      },
    };
    const cnttSvc = new ThietBiCnttService(
      mockCnttPrisma as never,
      { ghi: vi.fn().mockResolvedValue(undefined) } as never,
    );

    const wb = new ExcelJS.Workbook();
    const ws = wb.addWorksheet('ThietBiCNTT');
    ws.addRow([
      'STT',
      'Tên thiết bị',
      'Chủng loại (Model)',
      'Số Serial',
      'Hãng sản xuất',
      'Xuất xứ',
      'SL bàn giao',
      'Người phụ trách',
    ]);
    // Dong 2: Vuot VarChar CSDL (model 161, serial 121, hang 121, phuTrach 161) -> Phai bi chan
    ws.addRow([
      1,
      'Switch Core Lõi',
      'M'.repeat(161),
      'S'.repeat(121),
      'H'.repeat(121),
      'X'.repeat(121),
      2,
      'P'.repeat(161),
    ]);
    // Dong 3: Nam dung bien VarChar CSDL (xuatXu 115 <= 120, phuTrach 158 <= 160) -> Phai hop le!
    ws.addRow([
      2,
      'Tường lửa biên',
      'M'.repeat(160),
      'S'.repeat(120),
      'H'.repeat(120),
      'X'.repeat(115),
      1,
      'P'.repeat(158),
    ]);
    const cnttBuf = Buffer.from(await wb.xlsx.writeBuffer());
    const cnttImport = await cnttSvc.nhapFile(cnttBuf, 'cntt-varchar.xlsx', true, actor, {
      ip: null,
      requestId: null,
    });

    expect(cnttImport.loi.length).toBe(1);
    expect(cnttImport.loi[0]?.lyDo).toMatch(/Chủng loại/);
    expect(cnttImport.loi[0]?.lyDo).toMatch(/Số Serial/);
    expect(cnttImport.loi[0]?.lyDo).toMatch(/Hãng sản xuất/);
    expect(cnttImport.loi[0]?.lyDo).toMatch(/Xuất xứ/);
    expect(cnttImport.loi[0]?.lyDo).toMatch(/Người phụ trách/);
    expect(cnttImport.daTaoMoi).toBe(1);
  });

  it('3. [Domain Invariants] Chặn nghịch lý ngày tháng khi cập nhật từng phần, kiểm tra trùng maMayTinh khi sửa, chặn trùng IP/MAC nhiều card trên cùng 1 máy và siết Zod hostname/ngày tháng', async () => {
    // 3a. Zod schemas: hostname khong duoc co khoang trang & hanBaoHanh >= ngayMua
    expect(
      taoMayTinhSchema.safeParse({
        maTaiSan: 'MT-ZOD-01',
        maMayTinh: 'PC-ZOD-01',
        tenMay: 'Máy trạm 01',
        hostname: 'BV KKB 01',
        khoaPhongId: KP_ACTIVE,
      }).success,
    ).toBe(false);

    expect(
      taoMayTinhSchema.safeParse({
        maTaiSan: 'MT-ZOD-02',
        maMayTinh: 'PC-ZOD-02',
        tenMay: 'Máy trạm 02',
        hostname: 'BV-KKB-02',
        khoaPhongId: KP_ACTIVE,
        ngayMua: '2026-09-01T00:00:00.000Z',
        hanBaoHanh: '2026-03-01T00:00:00.000Z',
      }).success,
    ).toBe(false);

    expect(
      capNhatMayTinhSchema.safeParse({
        phienBan: 1,
        ngayMua: '2026-09-01T00:00:00.000Z',
        ngayDuaVaoSuDung: '2026-08-01T00:00:00.000Z',
      }).success,
    ).toBe(false);

    const actor = makeActor();
    const taiSanUpdateManyMock = vi.fn().mockResolvedValue({ count: 1 });
    const mayTinhUpdateMock = vi.fn().mockResolvedValue({});

    const mockPrisma = {
      khoaPhong: {
        findUnique: vi.fn().mockResolvedValue({ id: KP_ACTIVE, coSoId: CO_SO_1, ngayLuuTru: null }),
      },
      taiSan: {
        findUnique: vi.fn().mockResolvedValue(null),
        findFirst: vi.fn().mockResolvedValue(null),
      },
      mayTinh: {
        findUnique: vi.fn(async ({ where }: { where: { id?: string; maMayTinh?: string } }) => {
          if (where.maMayTinh === 'PC-EXIST-OTHER') {
            return { id: 'other-pc-id' };
          }
          if (where.id === PC_ID) {
            return {
              id: PC_ID,
              taiSanId: ASSET_ID,
              maMayTinh: 'PC-OLD-01',
              tenMay: 'Máy cũ',
              hostname: 'BV-OLD-01',
              cauHinh: null,
              taiSan: {
                id: ASSET_ID,
                maTaiSan: 'MT-OLD-01',
                khoaPhongId: KP_ACTIVE,
                serialNumber: 'SN-01',
                trangThai: 'DANG_SU_DUNG',
                ngayMua: new Date('2026-05-01T00:00:00.000Z'),
                ngayDuaVaoSuDung: new Date('2026-05-10T00:00:00.000Z'),
                hanBaoHanh: new Date('2026-12-31T00:00:00.000Z'),
                ngayLuuTru: null,
                phienBan: 2,
                khoaPhong: { coSoId: CO_SO_1 },
              },
            };
          }
          return null;
        }),
      },
      $transaction: vi.fn(async (cb: (tx: unknown) => Promise<unknown>) =>
        cb({
          taiSan: { updateMany: taiSanUpdateManyMock },
          mayTinh: { update: mayTinhUpdateMock },
        }),
      ),
    };

    const svc = new MayTinhService(
      mockPrisma as never,
      { ghi: vi.fn().mockResolvedValue(undefined) } as never,
    );

    // 3b. Chi sua ngayMua thanh 2027-06-01 (> hanBaoHanh hien co 2026-12-31) -> Phai bi chan 400!
    await expect(
      svc.capNhat(
        PC_ID,
        { phienBan: 2, ngayMua: '2027-06-01T00:00:00.000Z' } as never,
        actor,
        { ip: null, requestId: null },
      ),
    ).rejects.toThrow(BadRequestException);

    // 3c. Chi sua ngayDuaVaoSuDung thanh 2026-01-01 (< ngayMua hien co 2026-05-01) -> Phai bi chan 400!
    await expect(
      svc.capNhat(
        PC_ID,
        { phienBan: 2, ngayDuaVaoSuDung: '2026-01-01T00:00:00.000Z' } as never,
        actor,
        { ip: null, requestId: null },
      ),
    ).rejects.toThrow(BadRequestException);

    // 3d. Doi maMayTinh trung voi may khac -> Phai bi chan 409 ConflictException!
    await expect(
      svc.capNhat(
        PC_ID,
        { phienBan: 2, maMayTinh: 'pc-exist-other' } as never,
        actor,
        { ip: null, requestId: null },
      ),
    ).rejects.toThrow(ConflictException);

    // 3e. Khai bao 2 card mang trung MAC hoac trung IP tren cung 1 may -> Phai bi chan 400!
    await expect(
      svc.capNhat(
        PC_ID,
        {
          phienBan: 2,
          cardMang: [
            { tenAdapter: 'LAN 1', diaChiIp: '10.20.1.10', diaChiMac: 'AA-BB-CC-DD-EE-01' },
            { tenAdapter: 'LAN 2', diaChiIp: '10.20.1.11', diaChiMac: 'aa:bb:cc:dd:ee:01' },
          ],
        },
        actor,
        { ip: null, requestId: null },
      ),
    ).rejects.toThrow(BadRequestException);

    await expect(
      svc.capNhat(
        PC_ID,
        {
          phienBan: 2,
          cardMang: [
            { tenAdapter: 'LAN 1', diaChiIp: '10.20.1.50' },
            { tenAdapter: 'LAN 2', diaChiIp: '10.20.1.50' },
          ],
        },
        actor,
        { ip: null, requestId: null },
      ),
    ).rejects.toThrow(BadRequestException);
  });

  it('4. [Archived Department Guard] Chặn tạo mới, điều chuyển đơn lẻ và cập nhật hàng loạt máy tính vào Khoa phòng đã lưu trữ mềm', async () => {
    const actor = makeActor();
    const mockPrisma = {
      khoaPhong: {
        findUnique: vi.fn(async ({ where }: { where: { id: string } }) => {
          if (where.id === KP_ARCHIVED) {
            return { id: KP_ARCHIVED, coSoId: CO_SO_1, ngayLuuTru: new Date('2026-01-01') };
          }
          return { id: KP_ACTIVE, coSoId: CO_SO_1, ngayLuuTru: null };
        }),
      },
      mayTinh: {
        findUnique: vi.fn().mockResolvedValue({
          id: PC_ID,
          taiSanId: ASSET_ID,
          tenMay: 'PC-01',
          cauHinh: null,
          taiSan: {
            id: ASSET_ID,
            khoaPhongId: KP_ACTIVE,
            ngayLuuTru: null,
            phienBan: 1,
            khoaPhong: { coSoId: CO_SO_1 },
          },
        }),
        findMany: vi.fn().mockResolvedValue([
          {
            id: PC_ID,
            taiSanId: ASSET_ID,
            taiSan: {
              id: ASSET_ID,
              khoaPhongId: KP_ACTIVE,
              trangThai: 'DANG_SU_DUNG',
              ngayLuuTru: null,
              khoaPhong: { coSoId: CO_SO_1 },
            },
          },
        ]),
      },
    };

    const svc = new MayTinhService(mockPrisma as never, { ghi: vi.fn() } as never);

    await expect(
      svc.taoMoi(
        {
          maTaiSan: 'MT-ARC-01',
          maMayTinh: 'PC-ARC-01',
          tenMay: 'Máy khoa đã đóng',
          hostname: 'BV-ARC-01',
          loaiMay: 'MAY_BAN',
          khoaPhongId: KP_ARCHIVED,
          trangThai: 'DANG_SU_DUNG',
          mucDoQuanTrong: 'TRUNG_BINH',
        },
        actor,
        { ip: null, requestId: null },
      ),
    ).rejects.toThrow(NotFoundException);

    await expect(
      svc.capNhat(
        PC_ID,
        { phienBan: 1, khoaPhongId: KP_ARCHIVED },
        actor,
        { ip: null, requestId: null },
      ),
    ).rejects.toThrow(NotFoundException);

    await expect(
      svc.capNhatHangLoat(
        { ids: [PC_ID], khoaPhongId: KP_ARCHIVED, lyDo: 'Chuyển nhầm sang khoa đã giải thể' },
        actor,
        { ip: null, requestId: null },
      ),
    ).rejects.toThrow(NotFoundException);
  });

  it('5. [3D Floor Plan Integrity] Lọc bỏ và tự động dọn sạch ghim sơ đồ 3D (BoTriMayTrenSoDo) khi máy tính bị xóa mềm hoặc chuyển khoa phòng', async () => {
    const actor = makeActor();
    const boTriFindManyMock = vi.fn().mockResolvedValue([]);
    const kpPrisma = {
      khoaPhong: {
        findUnique: vi.fn().mockResolvedValue({
          id: KP_ACTIVE,
          coSoId: CO_SO_1,
          tenKhoaPhong: 'Khoa Khám bệnh',
          ngayLuuTru: null,
        }),
      },
      boTriMayTrenSoDo: {
        findMany: boTriFindManyMock,
      },
    };
    const kpSvc = new KhoaPhongService(kpPrisma as never, { ghi: vi.fn() } as never);
    await kpSvc.danhSachBoTriSoDoTheoKhoa(KP_ACTIVE, actor);

    // 5a. Truy van boTriMayTrenSoDo phai loc mayTinh.taiSan.ngayLuuTru === null va khoaPhongId === KP_ACTIVE
    const findManyArg = boTriFindManyMock.mock.calls[0]?.[0];
    expect(findManyArg?.where?.mayTinh).toEqual({
      taiSan: { ngayLuuTru: null, khoaPhongId: KP_ACTIVE },
    });

    // 5b. Khi dieu chuyen khoa hoac xoa mem -> tx.boTriMayTrenSoDo.deleteMany phai duoc goi de xoa ghim cu
    const boTriDeleteManyMock = vi.fn().mockResolvedValue({ count: 1 });
    const mtPrisma = {
      khoaPhong: {
        findUnique: vi.fn().mockResolvedValue({ id: KP_DEST, coSoId: CO_SO_1, ngayLuuTru: null }),
      },
      mayTinh: {
        findUnique: vi.fn().mockResolvedValue({
          id: PC_ID,
          taiSanId: ASSET_ID,
          maMayTinh: 'PC-PIN-01',
          tenMay: 'Máy có ghim 3D',
          cauHinh: null,
          taiSan: {
            id: ASSET_ID,
            maTaiSan: 'MT-PIN-01',
            khoaPhongId: KP_ACTIVE,
            trangThai: 'DANG_SU_DUNG',
            ngayMua: null,
            ngayDuaVaoSuDung: null,
            hanBaoHanh: null,
            ngayLuuTru: null,
            phienBan: 1,
            khoaPhong: { coSoId: CO_SO_1 },
          },
        }),
      },
      $transaction: vi.fn(async (cb: (tx: unknown) => Promise<unknown>) =>
        cb({
          taiSan: {
            updateMany: vi.fn().mockResolvedValue({ count: 1 }),
            update: vi.fn().mockResolvedValue({}),
          },
          mayTinh: { update: vi.fn().mockResolvedValue({}) },
          boTriMayTrenSoDo: { deleteMany: boTriDeleteManyMock },
        }),
      ),
    };
    const mtSvc = new MayTinhService(
      mtPrisma as never,
      { ghi: vi.fn().mockResolvedValue(undefined) } as never,
    );

    await mtSvc.capNhat(PC_ID, { phienBan: 1, khoaPhongId: KP_DEST }, actor, {
      ip: null,
      requestId: null,
    });
    expect(boTriDeleteManyMock).toHaveBeenCalledTimes(1);

    await mtSvc.xoaMem(PC_ID, 'Thanh lý máy trạm', actor, { ip: null, requestId: null });
    expect(boTriDeleteManyMock).toHaveBeenCalledTimes(2);
  });

  it('6. [Organization Scope & Hierarchy] Chặn tạo khoa phòng vượt phạm vi, chặn lệch cây Cơ sở -> Tòa nhà -> Tầng và chặn xóa khoa đã lưu trữ', async () => {
    const mockPrisma = {
      khoaPhong: {
        findUnique: vi.fn(async ({ where }: { where: { id?: string; maKhoaPhong?: string } }) => {
          if (where.id === KP_ARCHIVED) {
            return {
              id: KP_ARCHIVED,
              maKhoaPhong: 'KCU',
              tenKhoaPhong: 'Khoa Cũ',
              coSoId: CO_SO_1,
              ngayLuuTru: new Date('2025-12-01'),
              _count: {
                taiSan: 0,
                phongLamViec: 0,
                banGiao: 0,
                dieuChuyenTu: 0,
                dieuChuyenDen: 0,
                dotKiemKe: 0,
              },
            };
          }
          return null;
        }),
      },
      coSo: {
        findUnique: vi.fn(async ({ where }: { where: { id: string } }) =>
          where.id === CO_SO_1 || where.id === CO_SO_2 ? { id: where.id } : null,
        ),
      },
      toaNha: {
        findUnique: vi.fn(async ({ where }: { where: { id: string } }) => {
          if (where.id === TOA_NHA_1) return { id: TOA_NHA_1, coSoId: CO_SO_1 };
          if (where.id === TOA_NHA_2) return { id: TOA_NHA_2, coSoId: CO_SO_2 };
          return null;
        }),
      },
      tang: {
        findUnique: vi.fn(async ({ where }: { where: { id: string } }) => {
          if (where.id === TANG_1) {
            return { id: TANG_1, toaNhaId: TOA_NHA_1, toaNha: { id: TOA_NHA_1, coSoId: CO_SO_1 } };
          }
          return null;
        }),
      },
    };

    const svc = new KhoaPhongService(mockPrisma as never, { ghi: vi.fn() } as never);

    // 6a. User chi co pham vi THEO_KHOA_PHONG -> KHONG duoc phep tao khoa phong moi!
    const deptScopedActor = makeActor({
      phamViDuLieu: PHAM_VI_DU_LIEU.THEO_KHOA_PHONG,
      khoaPhongIds: [KP_ACTIVE],
    });
    await expect(
      svc.taoKhoaPhong(
        { maKhoaPhong: 'KMOI', tenKhoaPhong: 'Khoa Mới Trái Phép', coSoId: CO_SO_1 },
        deptScopedActor,
        { ip: null, requestId: null },
      ),
    ).rejects.toThrow(ForbiddenException);

    // 6b. User pham vi THEO_CO_SO = [CO_SO_1] nhung tao khoa phong o CO_SO_2 -> Chan 403!
    const campusScopedActor = makeActor({
      phamViDuLieu: PHAM_VI_DU_LIEU.THEO_CO_SO,
      coSoIds: [CO_SO_1],
    });
    await expect(
      svc.taoKhoaPhong(
        { maKhoaPhong: 'KCS2', tenKhoaPhong: 'Khoa Cơ Sở 2', coSoId: CO_SO_2 },
        campusScopedActor,
        { ip: null, requestId: null },
      ),
    ).rejects.toThrow(ForbiddenException);

    // 6c. Truyen tangId thuoc TOA_NHA_1 nhung toaNhaId lai la TOA_NHA_2 (lech phan cap) -> Chan 400!
    const globalActor = makeActor();
    await expect(
      svc.taoKhoaPhong(
        {
          maKhoaPhong: 'KLECH',
          tenKhoaPhong: 'Khoa Lệch Tòa Nhà',
          coSoId: CO_SO_2,
          toaNhaId: TOA_NHA_2,
          tangId: TANG_1,
        },
        globalActor,
        { ip: null, requestId: null },
      ),
    ).rejects.toThrow(BadRequestException);

    // 6d. Xoa khoa phong da luu tru mem -> 404 NotFoundException
    await expect(
      svc.xoaKhoaPhong(KP_ARCHIVED, globalActor, { ip: null, requestId: null }),
    ).rejects.toThrow(NotFoundException);
  });

  it('7. [Query DoS & Asset Guard] Chặn bom chuỗi tìm kiếm/lý do/khoaPhongKey/doiTuong quá dài, siết mã nhóm tài sản và tăng phienBan khi lưu trữ tài sản', async () => {
    const actor = makeActor();
    const oversizedSearch = 'Q'.repeat(250); // > 200 ky tu

    const mtSvc = new MayTinhService({} as never, { ghi: vi.fn() } as never);
    await expect(mtSvc.danhSach({ timKiem: oversizedSearch }, actor)).rejects.toThrow(
      BadRequestException,
    );

    const tsUpdateMock = vi.fn().mockResolvedValue({});
    const tsSvc = new TaiSanService(
      {
        taiSan: {
          findUnique: vi.fn().mockResolvedValue({
            id: ASSET_ID,
            maTaiSan: 'TS-01',
            khoaPhongId: KP_ACTIVE,
            trangThai: 'DANG_SU_DUNG',
            ghiChuKyThuat: null,
            ngayLuuTru: null,
            khoaPhong: { coSoId: CO_SO_1 },
          }),
          update: tsUpdateMock,
        },
      } as never,
      { ghi: vi.fn().mockResolvedValue(undefined) } as never,
    );
    await expect(tsSvc.danhSachTaiSan({ timKiem: oversizedSearch }, actor)).rejects.toThrow(
      BadRequestException,
    );

    // TaiSanService.luuTruMem phai tang phienBan: { increment: 1 }
    await tsSvc.luuTruMem(ASSET_ID, 'Hết khấu hao', actor, { ip: null, requestId: null });
    expect(tsUpdateMock.mock.calls[0]?.[0]?.data?.phienBan).toEqual({ increment: 1 });

    const cnttSvc = new ThietBiCnttService(
      { thietBiPhongCntt: { findMany: vi.fn().mockResolvedValue([]) } } as never,
      { ghi: vi.fn() } as never,
    );
    await expect(cnttSvc.danhSach({ timKiem: oversizedSearch })).rejects.toThrow(
      BadRequestException,
    );

    const ndSvc = new NguoiDungService(
      {} as never,
      new PasswordService(),
      { ghi: vi.fn() } as never,
    );
    await expect(ndSvc.danhSach({ timKiem: oversizedSearch })).rejects.toThrow(
      BadRequestException,
    );

    const nkSvc = new NhatKyService({} as never);
    await expect(nkSvc.danhSach({ timKiem: oversizedSearch })).rejects.toThrow(
      BadRequestException,
    );
    await expect(nkSvc.danhSach({ doiTuong: 'D'.repeat(100) })).rejects.toThrow(
      BadRequestException,
    );

    const kpSvc = new KhoaPhongService(
      {
        khoaPhong: {
          findUnique: vi.fn().mockResolvedValue({
            id: KP_ACTIVE,
            coSoId: CO_SO_1,
            tenKhoaPhong: 'Khoa Khám bệnh',
            ngayLuuTru: null,
          }),
        },
      } as never,
      { ghi: vi.fn() } as never,
    );
    await expect(
      kpSvc.datLaiBoTriSoDoPhong(KP_ACTIVE, 'K'.repeat(150), actor, {
        ip: null,
        requestId: null,
      }),
    ).rejects.toThrow(BadRequestException);

    // HTTP Integration: DELETE /api/v1/may-tinh/:id?lyDo=... qua 500 ky tu -> 400
    const delRes = await request(app.getHttpServer()).delete(
      `/api/v1/may-tinh/${PC_ID}?lyDo=${'L'.repeat(550)}`,
    );
    expect(delRes.status).toBe(400);
    expect(delRes.body.maLoi).toBe('DU_LIEU_KHONG_HOP_LE');

    // HTTP Integration: POST /api/v1/tai-san/nhom voi maNhom chua ky tu XSS/khoang trang -> 400
    const badNhomRes = await request(app.getHttpServer())
      .post('/api/v1/tai-san/nhom')
      .send({ maNhom: 'NHOM <script>', tenNhom: 'Nhóm lỗi' });
    expect(badNhomRes.status).toBe(400);
    expect(badNhomRes.body.maLoi).toBe('DU_LIEU_KHONG_HOP_LE');
  });

  it('8. [Client Resilience] api-client.ts xử lý êm phản hồi 204/body rỗng kèm Content-Type application/json và đọc lại CSRF cookie mới khi tự động retry sau 401', async () => {
    const webModulePath = path.resolve(__dirname, '../../qltsbv-web/src/lib/api-client.ts');
    const apiClient = (await import(webModulePath)) as {
      goiApi: <T>(
        path: string,
        options?: RequestInit & { boQuaHopThoai403?: boolean; timeoutMs?: number },
      ) => Promise<T>;
    };

    const origFetch = globalThis.fetch;
    const origDocument = (globalThis as { document?: unknown }).document;
    try {
      // 8a. 204 No Content & 200 empty body voi Content-Type: application/json -> tra undefined, KHONG nem PHAN_HOI_KHONG_HOP_LE
      globalThis.fetch = vi
        .fn()
        .mockResolvedValueOnce(
          new Response(null, {
            status: 204,
            headers: { 'content-type': 'application/json; charset=utf-8' },
          }),
        )
        .mockResolvedValueOnce(
          new Response('   ', {
            status: 200,
            headers: { 'content-type': 'application/json' },
          }),
        );

      await expect(apiClient.goiApi('/xac-thuc/dang-xuat', { method: 'POST' })).resolves.toBeUndefined();
      await expect(apiClient.goiApi('/health/noop')).resolves.toBeUndefined();

      // 8b. Mutating PATCH gap 401 -> /xac-thuc/lam-moi cap nhat document.cookie sang CSRF moi -> retry PATCH phai dinh kem CSRF moi!
      const fakeDoc = { cookie: 'qltsbv_csrf=csrf-old-token' };
      (globalThis as { document?: unknown }).document = fakeDoc;

      const observedCsrfHeaders: Array<string | null> = [];
      let step = 0;
      globalThis.fetch = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
        step += 1;
        const url = String(input);
        const hdrs = new Headers(init?.headers);
        if (url.endsWith('/xac-thuc/lam-moi')) {
          fakeDoc.cookie = 'qltsbv_csrf=csrf-rotated-fresh';
          return new Response(JSON.stringify({ thanhCong: true, duLieu: {} }), {
            status: 200,
            headers: { 'content-type': 'application/json' },
          });
        }
        observedCsrfHeaders.push(hdrs.get('X-CSRF-Token'));
        if (step === 1) {
          return new Response(
            JSON.stringify({ thanhCong: false, maLoi: 'CHUA_XAC_THUC', thongDiep: 'Hết hạn' }),
            { status: 401, headers: { 'content-type': 'application/json' } },
          );
        }
        return new Response(
          JSON.stringify({ thanhCong: true, duLieu: { phienBan: 3 } }),
          { status: 200, headers: { 'content-type': 'application/json' } },
        );
      });

      const res = await apiClient.goiApi<{ phienBan: number }>('/may-tinh/123', {
        method: 'PATCH',
        body: JSON.stringify({ phienBan: 2 }),
      });
      expect(res.phienBan).toBe(3);
      expect(observedCsrfHeaders).toEqual(['csrf-old-token', 'csrf-rotated-fresh']);
    } finally {
      globalThis.fetch = origFetch;
      if (origDocument === undefined) {
        delete (globalThis as { document?: unknown }).document;
      } else {
        (globalThis as { document?: unknown }).document = origDocument;
      }
    }
  });
});

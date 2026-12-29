import {
  BadRequestException,
  ConflictException,
  ExecutionContext,
  ForbiddenException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import {
  CHE_DO_HIEN_THI_KHONG_CO_QUYEN,
  CHE_DO_MAT_KHAU_KHOI_TAO,
  CHE_DO_QUYEN_RIENG,
  KHOA_CAU_HINH_PHAN_QUYEN,
  MA_QUYEN,
  MA_VAI_TRO,
  PHAM_VI_DU_LIEU,
  TAT_CA_MA_QUYEN,
  TRANG_THAI_TAI_SAN,
} from '@qltsbv/types';
import { capNhatHanKhongHoatDongPhienSchema } from '@qltsbv/validation';
import { describe, expect, it, vi } from 'vitest';
import {
  ALLOW_AUTHENTICATED_ONLY_KEY,
  IS_PUBLIC_KEY,
  REQUIRED_PERMISSIONS_KEY,
  type NguoiDungXacThuc,
} from './common/decorators/auth.decorators';
import { kiemTraQuyenTruyCapKhoaPhong } from './common/guards/khoa-phong-scope.helper';
import { JwtAuthGuard } from './common/guards/jwt-auth.guard';
import { tinhQuyenHieuLuc } from './common/guards/phan-quyen-effective.helper';
import { PermissionsGuard } from './common/guards/permissions.guard';
import { EncryptionService } from './common/security/encryption.service';
import { PasswordService } from './common/security/password.service';
import { loaiBoDuLieuNhayCam } from './common/security/sanitize.util';
import { KhoaPhongService } from './modules/khoa-phong/khoa-phong.service';
import { MayTinhExcelService } from './modules/may-tinh/may-tinh-excel.service';
import { MayTinhService } from './modules/may-tinh/may-tinh.service';
import { NguoiDungService } from './modules/nguoi-dung/nguoi-dung.service';
import { VaiTroService } from './modules/vai-tro/vai-tro.service';
import { XacThucController } from './modules/xac-thuc/xac-thuc.controller';
import { XacThucService } from './modules/xac-thuc/xac-thuc.service';

function makeUser(overrides: Partial<NguoiDungXacThuc> = {}): NguoiDungXacThuc {
  return {
    id: 'user-1',
    phienId: 'sid-1',
    tenDangNhap: 'quantri.test',
    hoTen: 'Nguyễn Văn Test',
    email: 'test@qltsbv.test',
    chucDanh: 'Quản trị',
    mfaDaBat: false,
    buocDoiMatKhau: false,
    cheDoHienThiKhongCoQuyen: CHE_DO_HIEN_THI_KHONG_CO_QUYEN.AN,
    phamViDuLieu: PHAM_VI_DU_LIEU.TOAN_BENH_VIEN,
    vaiTro: [{ id: 'role-1', maVaiTro: MA_VAI_TRO.QUAN_TRI_CO_BAN, tenVaiTro: 'Quản trị cơ bản' }],
    quyen: [MA_QUYEN.MAY_TINH_XEM, MA_QUYEN.MAY_TINH_CAP_NHAT],
    quyenTuVaiTro: [MA_QUYEN.MAY_TINH_XEM, MA_QUYEN.MAY_TINH_CAP_NHAT],
    quyenRieng: [],
    khoaPhongIds: [],
    coSoIds: [],
    khoaPhongPhamVi: [],
    coSoPhamVi: [],
    ...overrides,
  };
}

describe('QLTSBV Security & Domain Unit/Integration Suite', () => {
  it('PasswordService bam Argon2id PHC va tu choi mat khau sai', async () => {
    const svc = new PasswordService();
    const hash = await svc.bamMatKhau('BenhVien#2026!Strong');
    expect(hash.startsWith('$argon2id$v=19$')).toBe(true);
    expect(await svc.kiemTraMatKhau('BenhVien#2026!Strong', hash)).toBe(true);
    expect(await svc.kiemTraMatKhau('SaiMatKhau123', hash)).toBe(false);
  });

  it('EncryptionService ma hoa va giai ma AES-256-GCM an toan', () => {
    const config = new ConfigService({
      APP_ENCRYPTION_KEY: '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef',
    });
    const enc = new EncryptionService(config);
    const cipher = enc.maHoa('JBSWY3DPEHPK3PXP');
    expect(cipher.startsWith('v1:')).toBe(true);
    expect(enc.giaiMa(cipher)).toBe('JBSWY3DPEHPK3PXP');
    expect(() => enc.giaiMa(`${cipher}ff`)).toThrow();
  });

  it('loaiBoDuLieuNhayCam loc sach truong nhay cam khoi Audit Log', () => {
    const cleaned = loaiBoDuLieuNhayCam({
      tenDangNhap: 'admin',
      matKhau: 'bi-mat',
      accessToken: 'jwt-123',
      nested: { licenseKey: 'KEY-XYZ', trangThai: 'DANG_SU_DUNG' },
    }) as Record<string, unknown>;

    expect(cleaned['tenDangNhap']).toBe('admin');
    expect(cleaned['matKhau']).toBeUndefined();
    expect(cleaned['accessToken']).toBeUndefined();
    expect((cleaned['nested'] as Record<string, unknown>)['licenseKey']).toBeUndefined();
    expect((cleaned['nested'] as Record<string, unknown>)['trangThai']).toBe('DANG_SU_DUNG');
  });

  it('PermissionsGuard thuc thi Deny by Default va kiem tra quyen', () => {
    const reflector = new Reflector();
    const guard = new PermissionsGuard(reflector);
    const makeCtx = (meta: Record<string, unknown>, user?: NguoiDungXacThuc): ExecutionContext => {
      vi.spyOn(reflector, 'getAllAndOverride').mockImplementation((key) => meta[String(key)]);
      return {
        getHandler: () => (() => {}),
        getClass: () => class {},
        switchToHttp: () => ({ getRequest: () => ({ user }) }),
      } as unknown as ExecutionContext;
    };

    // Route khong khai bao @Public/@AllowAuthenticatedOnly/@RequirePermissions -> tu choi (Deny by Default)
    expect(() => guard.canActivate(makeCtx({}, makeUser()))).toThrow(ForbiddenException);

    // Thieu quyen -> tu choi
    expect(() =>
      guard.canActivate(
        makeCtx({ [REQUIRED_PERMISSIONS_KEY]: [MA_QUYEN.NGUOI_DUNG_QUAN_LY] }, makeUser()),
      ),
    ).toThrow(ForbiddenException);

    // Du quyen -> cho phep
    expect(
      guard.canActivate(
        makeCtx({ [REQUIRED_PERMISSIONS_KEY]: [MA_QUYEN.MAY_TINH_XEM] }, makeUser()),
      ),
    ).toBe(true);

    // @Public -> cho phep
    expect(guard.canActivate(makeCtx({ [IS_PUBLIC_KEY]: true }))).toBe(true);

    // @AllowAuthenticatedOnly -> cho phep nguoi da dang nhap
    expect(
      guard.canActivate(makeCtx({ [ALLOW_AUTHENTICATED_ONLY_KEY]: true }, makeUser())),
    ).toBe(true);

    // Tai khoan root luon duoc phep moi quyen ke ca khi danh sach quyen rong
    const rootUser = makeUser({
      tenDangNhap: 'root',
      vaiTro: [{ id: 'role-root', maVaiTro: MA_VAI_TRO.ROOT, tenVaiTro: 'Root — Quản trị tối cao' }],
      quyen: [],
      quyenTuVaiTro: [],
    });
    expect(
      guard.canActivate(
        makeCtx(
          { [REQUIRED_PERMISSIONS_KEY]: [MA_QUYEN.NGUOI_DUNG_QUAN_LY, MA_QUYEN.VAI_TRO_QUAN_LY] },
          rootUser,
        ),
      ),
    ).toBe(true);
  });

  it('KhoaPhongScopeHelper chan truy cap du lieu khoa phong khac (chong IDOR) nhung luon cho phep root', () => {
    const deptUser = makeUser({
      phamViDuLieu: PHAM_VI_DU_LIEU.THEO_KHOA_PHONG,
      khoaPhongIds: ['khoa-a'],
    });
    expect(() => kiemTraQuyenTruyCapKhoaPhong(deptUser, 'khoa-a')).not.toThrow();
    expect(() => kiemTraQuyenTruyCapKhoaPhong(deptUser, 'khoa-b')).toThrow(ForbiddenException);

    const rootUser = makeUser({
      vaiTro: [{ id: 'role-root', maVaiTro: MA_VAI_TRO.ROOT, tenVaiTro: 'Root — Quản trị tối cao' }],
      phamViDuLieu: PHAM_VI_DU_LIEU.THEO_KHOA_PHONG,
      khoaPhongIds: [],
    });
    expect(() => kiemTraQuyenTruyCapKhoaPhong(rootUser, 'khoa-b')).not.toThrow();
  });

  it('XacThucService khoa tai khoan sau 5 lan sai va thu hoi phien khi tai su dung Refresh Token', async () => {
    const pw = new PasswordService();
    const realHash = await pw.bamMatKhau('MatKhauDung@2026!');
    const mockRepo = {
      timNguoiDungTheoTenDangNhap: vi.fn().mockResolvedValue({
        id: 'u-1',
        tenDangNhap: 'test.user',
        hoTen: 'Test',
        email: 't@bv.local',
        matKhauHash: realHash,
        dangHoatDong: true,
        daKhoa: false,
        khoaDenLuc: null,
        soLanDangNhapSai: 4,
        mfaDaBat: false,
        ngayLuuTru: null,
        vaiTro: [],
        phamViKhoaPhong: [],
      }),
      capNhatDangNhapSai: vi.fn().mockResolvedValue({}),
      timPhienTheoId: vi.fn().mockResolvedValue({
        id: 'sid-1',
        nguoiDungId: 'u-1',
        daThuHoiLuc: new Date(),
        refreshTokenHash: 'abc',
        hetHanLuc: new Date(Date.now() + 60_000),
      }),
      thuHoiTatCaPhienCuaNguoiDung: vi.fn().mockResolvedValue({}),
    };
    const mockAudit = { ghi: vi.fn().mockResolvedValue(undefined) };
    const cfg = new ConfigService({
      JWT_ACCESS_SECRET: 'A'.repeat(40),
      JWT_REFRESH_SECRET: 'B'.repeat(40),
      APP_ENCRYPTION_KEY: '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef',
      AUTH_LOCKOUT_MAX_ATTEMPTS: 5,
      AUTH_LOCKOUT_MINUTES: 15,
    });
    const jwt = new JwtService();
    const svc = new XacThucService(
      mockRepo as never,
      pw,
      new EncryptionService(cfg),
      jwt,
      cfg,
      mockAudit as never,
    );

    // Lan thu 5 sai mat khau -> khoa tai khoan 403
    await expect(
      svc.dangNhap(
        { tenDangNhap: 'test.user', matKhau: 'SaiMatKhau' },
        { ip: '127.0.0.1', userAgent: 'jest', requestId: 'req-1' },
      ),
    ).rejects.toThrow(ForbiddenException);
    expect(mockRepo.capNhatDangNhapSai).toHaveBeenCalledWith('u-1', 5, true, expect.any(Date));

    // Phat hien tai su dung refresh token da thu hoi -> thu hoi tat ca phien
    const rt = await jwt.signAsync(
      { sub: 'u-1', sid: 'sid-1', typ: 'refresh' },
      { secret: 'B'.repeat(40), expiresIn: '1h' },
    );
    await expect(
      svc.lamMoiPhien(rt, { ip: '127.0.0.1', requestId: 'req-2' }),
    ).rejects.toThrow(UnauthorizedException);
    expect(mockRepo.thuHoiTatCaPhienCuaNguoiDung).toHaveBeenCalledWith(
      'u-1',
      'PHAT_HIEN_TAI_SU_DUNG_REFRESH_TOKEN',
    );
  });

  it('XacThucService.capNhatHoSoCaNhan chuan hoa email, cap nhat ho so va chan trung email 409', async () => {
    const existingUser = {
      id: 'u-email',
      tenDangNhap: 'nhanvien.it',
      hoTen: 'Nguyễn Văn A',
      email: 'cu@qltsbv.test',
      chucDanh: 'Kỹ sư CNTT',
      soDienThoai: '0912345678',
      anhDaiDien: null,
      hanKhongHoatDongPhienNgay: 30,
      mfaDaBat: false,
      buocDoiMatKhau: false,
      dangHoatDong: true,
      ngayLuuTru: null,
      phamViDuLieu: PHAM_VI_DU_LIEU.TOAN_BENH_VIEN,
      vaiTro: [],
      quyenRieng: [],
      phamViKhoaPhong: [],
    };
    const mockRepo = {
      timNguoiDungTheoId: vi.fn().mockResolvedValue(existingUser),
      timNguoiDungTheoEmail: vi.fn().mockResolvedValue(null),
      capNhatHoSoCaNhan: vi.fn().mockImplementation(async (_id: string, data: { hoTen: string; email?: string }) => ({
        ...existingUser,
        hoTen: data.hoTen,
        email: data.email ?? existingUser.email,
      })),
      layGiaTriCauHinhChuoi: vi.fn().mockResolvedValue(CHE_DO_HIEN_THI_KHONG_CO_QUYEN.AN),
    };
    const mockAudit = { ghi: vi.fn().mockResolvedValue(undefined) };
    const cfg = new ConfigService({
      JWT_ACCESS_SECRET: 'A'.repeat(40),
      JWT_REFRESH_SECRET: 'B'.repeat(40),
      APP_ENCRYPTION_KEY: '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef',
    });
    const svc = new XacThucService(
      mockRepo as never,
      new PasswordService(),
      new EncryptionService(cfg),
      new JwtService(),
      cfg,
      mockAudit as never,
    );

    const updated = await svc.capNhatHoSoCaNhan(
      'u-email',
      'nhanvien.it',
      { hoTen: 'Nguyễn Văn A', email: '  Moi.User@Gmail.com  ' },
      { ip: '127.0.0.1', requestId: 'req-email-ok' },
    );
    expect(updated.email).toBe('moi.user@gmail.com');
    expect(mockRepo.timNguoiDungTheoEmail).toHaveBeenCalledWith('moi.user@gmail.com', 'u-email');
    expect(mockRepo.capNhatHoSoCaNhan).toHaveBeenCalledWith(
      'u-email',
      expect.objectContaining({ email: 'moi.user@gmail.com' }),
    );
    expect(mockAudit.ghi).toHaveBeenCalledWith(
      expect.objectContaining({
        hanhDong: 'CAP_NHAT_HO_SO_CA_NHAN',
        duLieuTruoc: expect.objectContaining({ email: 'cu@qltsbv.test' }),
        duLieuSau: expect.objectContaining({ email: 'moi.user@gmail.com' }),
      }),
    );

    mockRepo.timNguoiDungTheoEmail.mockResolvedValueOnce({ id: 'u-other', email: 'trung@gmail.com' });
    await expect(
      svc.capNhatHoSoCaNhan(
        'u-email',
        'nhanvien.it',
        { hoTen: 'Nguyễn Văn A', email: 'TRUNG@gmail.com' },
        { ip: '127.0.0.1', requestId: 'req-email-dup' },
      ),
    ).rejects.toThrow(ConflictException);
  });

  it('XacThucService & XacThucController phan biet ro phien Ghi nho (30 ngay, persistent cookie) va phien thuong (1 ngay, session cookie)', async () => {
    const pw = new PasswordService();
    const realHash = await pw.bamMatKhau('MatKhauDung@2026!');
    const taoPhienMock = vi.fn().mockResolvedValue({});
    const mockRepo = {
      timNguoiDungTheoTenDangNhap: vi.fn().mockResolvedValue({
        id: 'u-2',
        tenDangNhap: 'quantri.cntt',
        hoTen: 'Quản trị CNTT',
        email: 'cntt@bv.local',
        chucDanh: 'Quản trị',
        matKhauHash: realHash,
        dangHoatDong: true,
        daKhoa: false,
        khoaDenLuc: null,
        soLanDangNhapSai: 0,
        mfaDaBat: false,
        ngayLuuTru: null,
        phamViDuLieu: PHAM_VI_DU_LIEU.TOAN_BENH_VIEN,
        vaiTro: [],
        phamViKhoaPhong: [],
      }),
      taoPhien: taoPhienMock,
      capNhatDangNhapThanhCong: vi.fn().mockResolvedValue({}),
    };
    const mockAudit = { ghi: vi.fn().mockResolvedValue(undefined) };
    const cfg = new ConfigService({
      JWT_ACCESS_SECRET: 'A'.repeat(40),
      JWT_REFRESH_SECRET: 'B'.repeat(40),
      APP_ENCRYPTION_KEY: '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef',
      COOKIE_SECURE: 'false',
      COOKIE_SAME_SITE: 'lax',
    });
    const jwt = new JwtService();
    const svc = new XacThucService(
      mockRepo as never,
      pw,
      new EncryptionService(cfg),
      jwt,
      cfg,
      mockAudit as never,
    );
    const ctrl = new XacThucController(svc, cfg);

    // 1. Khong chon Ghi nho -> phien DB ~1 ngay & tat ca cookie khong co maxAge (session cookie)
    const cookieShortCalls: Array<[string, string, Record<string, unknown>]> = [];
    const resShort = {
      cookie: vi.fn((name: string, val: string, opts: Record<string, unknown>) => {
        cookieShortCalls.push([name, val, opts]);
      }),
    };
    await ctrl.dangNhap(
      { tenDangNhap: 'quantri.cntt', matKhau: 'MatKhauDung@2026!', ghiNho: false },
      { ip: '127.0.0.1', headers: { 'user-agent': 'vitest' }, requestId: 'req-short' } as never,
      resShort as never,
    );

    const shortPhien = taoPhienMock.mock.calls[0]?.[0] as { ghiNho: boolean; hetHanLuc: Date };
    expect(shortPhien.ghiNho).toBe(false);
    const shortDays = (shortPhien.hetHanLuc.getTime() - Date.now()) / (24 * 60 * 60_000);
    expect(shortDays).toBeGreaterThan(0.95);
    expect(shortDays).toBeLessThan(1.05);
    expect(cookieShortCalls).toHaveLength(3);
    for (const [, , opts] of cookieShortCalls) {
      expect(opts['maxAge']).toBeUndefined();
    }

    // 2. Co chon Ghi nho -> phien DB ~30 ngay & persistent cookie 15m / 30d / 30d
    const cookieRememberCalls: Array<[string, string, Record<string, unknown>]> = [];
    const resRemember = {
      cookie: vi.fn((name: string, val: string, opts: Record<string, unknown>) => {
        cookieRememberCalls.push([name, val, opts]);
      }),
    };
    await ctrl.dangNhap(
      { tenDangNhap: 'quantri.cntt', matKhau: 'MatKhauDung@2026!', ghiNho: true },
      { ip: '127.0.0.1', headers: { 'user-agent': 'vitest' }, requestId: 'req-remember' } as never,
      resRemember as never,
    );

    const longPhien = taoPhienMock.mock.calls[1]?.[0] as { ghiNho: boolean; hetHanLuc: Date };
    expect(longPhien.ghiNho).toBe(true);
    const longDays = (longPhien.hetHanLuc.getTime() - Date.now()) / (24 * 60 * 60_000);
    expect(longDays).toBeGreaterThan(29.9);
    expect(longDays).toBeLessThan(30.1);
    const byName = Object.fromEntries(cookieRememberCalls.map(([n, , o]) => [n, o]));
    expect(byName['qltsbv_at']?.['maxAge']).toBe(15 * 60 * 1000);
    expect(byName['qltsbv_rt']?.['maxAge']).toBe(30 * 24 * 60 * 60 * 1000);
    expect(byName['qltsbv_csrf']?.['maxAge']).toBe(30 * 24 * 60 * 60 * 1000);
  });

  it('XacThucController.lamMoi xoa sach cookie phien khi bi 401 va giu nguyen cookie khi loi 5xx tam thoi', async () => {
    const cfg = new ConfigService({
      COOKIE_SECURE: 'false',
      COOKIE_SAME_SITE: 'lax',
    });
    const lamMoiPhienMock = vi.fn();
    const ctrl = new XacThucController({ lamMoiPhien: lamMoiPhienMock } as never, cfg);

    // 1. Thieu refresh cookie -> xoa sach 3 cookie va nem 401
    const resNoRt = { clearCookie: vi.fn() };
    await expect(
      ctrl.lamMoi({ cookies: {}, ip: '127.0.0.1' } as never, resNoRt as never),
    ).rejects.toThrow(UnauthorizedException);
    expect(resNoRt.clearCookie).toHaveBeenCalledWith('qltsbv_at', {
      path: '/',
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
    });
    expect(resNoRt.clearCookie).toHaveBeenCalledWith('qltsbv_rt', {
      path: '/api/v1/xac-thuc',
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
    });
    expect(resNoRt.clearCookie).toHaveBeenCalledWith('qltsbv_csrf', {
      path: '/',
      httpOnly: false,
      secure: false,
      sameSite: 'lax',
    });

    // 2. Refresh token bi thu hoi / het han (401) -> xoa sach 3 cookie va nem 401
    lamMoiPhienMock.mockRejectedValueOnce(new UnauthorizedException('Phiên đã bị thu hồi.'));
    const res401 = { clearCookie: vi.fn() };
    await expect(
      ctrl.lamMoi(
        { cookies: { qltsbv_rt: 'revoked-rt' }, ip: '127.0.0.1', requestId: 'req-401' } as never,
        res401 as never,
      ),
    ).rejects.toThrow(UnauthorizedException);
    expect(res401.clearCookie).toHaveBeenCalledTimes(3);

    // 3. Loi tam thoi khong phai 401 (vi du DB gian doan) -> KHONG xoa cookie
    lamMoiPhienMock.mockRejectedValueOnce(new Error('DB transient error'));
    const res500 = { clearCookie: vi.fn() };
    await expect(
      ctrl.lamMoi(
        { cookies: { qltsbv_rt: 'valid-rt' }, ip: '127.0.0.1', requestId: 'req-500' } as never,
        res500 as never,
      ),
    ).rejects.toThrow('DB transient error');
    expect(res500.clearCookie).not.toHaveBeenCalled();
  });

  it('XacThucService cap nhat han khong hoat dong phien (7/30/90/180 ngay), tu thu hoi phien cu va chan lamMoiPhien qua han', async () => {
    expect(capNhatHanKhongHoatDongPhienSchema.safeParse({ hanKhongHoatDongPhienNgay: 7 }).success).toBe(true);
    expect(capNhatHanKhongHoatDongPhienSchema.safeParse({ hanKhongHoatDongPhienNgay: 180 }).success).toBe(true);
    expect(capNhatHanKhongHoatDongPhienSchema.safeParse({ hanKhongHoatDongPhienNgay: 14 }).success).toBe(false);

    const pw = new PasswordService();
    const cfg = new ConfigService({
      JWT_ACCESS_SECRET: 'A'.repeat(40),
      JWT_REFRESH_SECRET: 'B'.repeat(40),
      APP_ENCRYPTION_KEY: '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef',
    });
    const jwt = new JwtService();
    const refreshToken = await jwt.signAsync(
      { sub: 'u-9', sid: 'sid-old', typ: 'refresh', jti: 'jti-1' },
      { secret: 'B'.repeat(40), expiresIn: '30d' },
    );
    const thuHoiQuaHanMock = vi.fn().mockResolvedValue({ count: 2 });
    const dongBoHetHanMock = vi.fn().mockResolvedValue(undefined);
    const capNhatHanMock = vi.fn().mockResolvedValue({ hanKhongHoatDongPhienNgay: 7 });
    const thuHoiPhienMock = vi.fn().mockResolvedValue({ count: 1 });
    const mockRepo = {
      layHanKhongHoatDongPhien: vi.fn().mockResolvedValue({ hanKhongHoatDongPhienNgay: 30 }),
      capNhatHanKhongHoatDongPhien: capNhatHanMock,
      thuHoiPhienKhongHoatDongQuaHan: thuHoiQuaHanMock,
      dongBoHetHanPhienGhiNho: dongBoHetHanMock,
      danhSachPhienHoatDong: vi.fn().mockResolvedValue([]),
      timPhienTheoId: vi.fn().mockResolvedValue({
        id: 'sid-old',
        nguoiDungId: 'u-9',
        refreshTokenHash: pw.bamTokenSha256(refreshToken),
        ghiNho: true,
        daThuHoiLuc: null,
        hetHanLuc: new Date(Date.now() + 20 * 24 * 60 * 60_000),
        lanDungCuoi: new Date(Date.now() - 10 * 24 * 60 * 60_000),
      }),
      timNguoiDungTheoId: vi.fn().mockResolvedValue({
        id: 'u-9',
        tenDangNhap: 'nhanvien.test',
        hoTen: 'Nhân viên kiểm thử',
        email: 'nv@bv.local',
        chucDanh: null,
        hanKhongHoatDongPhienNgay: 7,
        dangHoatDong: true,
        daKhoa: false,
        khoaDenLuc: null,
        mfaDaBat: false,
        ngayLuuTru: null,
        phamViDuLieu: PHAM_VI_DU_LIEU.TOAN_BENH_VIEN,
        vaiTro: [],
        phamViKhoaPhong: [],
      }),
      thuHoiPhien: thuHoiPhienMock,
    };
    const mockAudit = { ghi: vi.fn().mockResolvedValue(undefined) };
    const svc = new XacThucService(
      mockRepo as never,
      pw,
      new EncryptionService(cfg),
      jwt,
      cfg,
      mockAudit as never,
    );

    const updated = await svc.capNhatHanKhongHoatDongPhien('u-9', 'nhanvien.test', 'sid-cur', 7, {
      ip: '127.0.0.1',
      requestId: 'req-han',
    });
    expect(updated).toEqual({ hanKhongHoatDongPhienNgay: 7, soPhienCuDaThuHoi: 2 });
    expect(capNhatHanMock).toHaveBeenCalledWith('u-9', 7);
    expect(thuHoiQuaHanMock).toHaveBeenCalledWith('u-9', expect.any(Date), 'sid-cur');
    expect(dongBoHetHanMock).toHaveBeenCalledWith('u-9', 7);
    expect(mockAudit.ghi).toHaveBeenCalledWith(
      expect.objectContaining({
        hanhDong: 'CAP_NHAT_HAN_KHONG_HOAT_DONG_PHIEN',
        duLieuTruoc: { hanKhongHoatDongPhienNgay: 30 },
        duLieuSau: { hanKhongHoatDongPhienNgay: 7, soPhienCuDaThuHoi: 2 },
      }),
    );

    await expect(
      svc.lamMoiPhien(refreshToken, { ip: '127.0.0.1', requestId: 'req-refresh-old' }),
    ).rejects.toThrow(/không hoạt động/i);
    expect(thuHoiPhienMock).toHaveBeenCalledWith('sid-old', 'TU_DONG_THU_HOI_KHONG_HOAT_DONG');
  });

  it('MayTinhService tu choi trung ma tai san va phat hien xung dot phien ban dong thoi (409)', async () => {
    const mockPrisma = {
      khoaPhong: { findUnique: vi.fn().mockResolvedValue({ id: 'kp-1', coSoId: 'cs-1' }) },
      taiSan: {
        findUnique: vi.fn().mockResolvedValue({ id: 'ts-existing' }),
        findFirst: vi.fn().mockResolvedValue(null),
      },
      mayTinh: {
        findUnique: vi.fn().mockResolvedValue({
          id: 'mt-1',
          taiSanId: 'ts-1',
          tenMay: 'PC-1',
          taiSan: {
            khoaPhongId: 'kp-1',
            phienBan: 3,
            ngayLuuTru: null,
            serialNumber: null,
            trangThai: TRANG_THAI_TAI_SAN.DANG_SU_DUNG,
            khoaPhong: { coSoId: 'cs-1' },
          },
          cauHinh: null,
        }),
      },
      $transaction: vi.fn(async (cb: (tx: unknown) => Promise<unknown>) =>
        cb({
          taiSan: { updateMany: vi.fn().mockResolvedValue({ count: 0 }) },
        }),
      ),
    };
    const svc = new MayTinhService(mockPrisma as never, { ghi: vi.fn() } as never);
    const user = makeUser();

    // Trung ma tai san
    await expect(
      svc.taoMoi(
        {
          maTaiSan: 'mt-bv-0001',
          maMayTinh: 'PC-0001',
          tenMay: 'PC-1',
          hostname: 'BV-1',
          loaiMay: 'MAY_BAN',
          khoaPhongId: 'kp-1',
          trangThai: 'DANG_SU_DUNG',
          mucDoQuanTrong: 'TRUNG_BINH',
        },
        user,
        { ip: null, requestId: null },
      ),
    ).rejects.toThrow(ConflictException);

    // Xung dot phien ban (Optimistic Locking)
    await expect(
      svc.capNhat(
        'mt-1',
        { phienBan: 2, tenMay: 'PC-1-Edit' },
        user,
        { ip: null, requestId: null },
      ),
    ).rejects.toThrow(ConflictException);
  });

  it('MayTinhExcelService xuat CSV chong Formula Injection va KhoaPhongService chan xoa khoa con tai san', async () => {
    const mockPrisma = {
      mayTinh: {
        findMany: vi.fn().mockResolvedValue([
          {
            tenMay: '=CMD("calc")',
            hostname: 'BV-TEST-01',
            taiSan: {
              maTaiSan: 'MT-BV-9999',
              serialNumber: '+12345',
              nguoiSuDung: '@Admin',
              trangThai: TRANG_THAI_TAI_SAN.DANG_SU_DUNG,
              khoaPhong: { tenKhoaPhong: 'Khoa Khám bệnh' },
            },
            cauHinh: { cpu: 'Core i5', ramGb: 16, heDieuHanh: 'Windows 11 Pro' },
            oCung: [{ dungLuongGb: 512, loaiOCung: 'NVME' }],
            cardMang: [{ diaChiIp: '10.20.1.5', diaChiMac: 'A4:5E:60:00:00:01' }],
          },
        ]),
      },
      khoaPhong: {
        findUnique: vi.fn().mockResolvedValue({
          id: 'kp-1',
          maKhoaPhong: 'KKB',
          tenKhoaPhong: 'Khoa Khám bệnh',
          _count: { taiSan: 12, phongLamViec: 1 },
        }),
      },
    };
    const auditMock = { ghi: vi.fn().mockResolvedValue(undefined) };
    const excelSvc = new MayTinhExcelService(mockPrisma as never, auditMock as never);
    const csvBuf = await excelSvc.xuatDuLieu('csv', {}, makeUser(), { ip: null, requestId: null });
    const csvText = csvBuf.toString('utf8');

    expect(csvText).toContain('"\'=CMD(""calc"")"');
    expect(csvText).toContain('"\'+12345"');
    expect(csvText).toContain('"\'@Admin"');

    const deptSvc = new KhoaPhongService(mockPrisma as never, auditMock as never);
    await expect(deptSvc.xoaKhoaPhong('kp-1', makeUser(), { ip: null, requestId: null })).rejects.toThrow(
      ConflictException,
    );
  });

  it('MayTinhExcelService phat hien trung ma va khong ghi de du lieu cu khi ghiDeTrungLap=false', async () => {
    const templatePrisma = {
      khoaPhong: {
        findMany: vi.fn().mockResolvedValue([
          { id: 'kp-1', maKhoaPhong: 'KKB', coSoId: 'cs-1' },
        ]),
      },
      taiSan: {
        findMany: vi.fn().mockResolvedValue([{ maTaiSan: 'PC-KB-01' }]),
        findUnique: vi.fn().mockResolvedValue({ id: 'ts-old', mayTinh: { id: 'mt-old' } }),
        update: vi.fn(),
        create: vi.fn(),
      },
      nhomTaiSan: {
        findFirst: vi.fn().mockResolvedValue({ id: 'nhom-mt' }),
      },
    };
    const auditMock = { ghi: vi.fn().mockResolvedValue(undefined) };
    const excelSvc = new MayTinhExcelService(templatePrisma as never, auditMock as never);
    const sampleBuf = await excelSvc.taoFileMau();

    const preview = await excelSvc.kiemTraNhapExcel(sampleBuf, makeUser());
    expect(preview.tongDong).toBe(1);
    expect(preview.soDongTrungDb).toBe(1);
    expect(preview.danhSachXemTruoc[0]?.trungTrongDb).toBe(true);

    const execResult = await excelSvc.thucHienNhapExcel(sampleBuf, false, makeUser(), {
      ip: null,
      requestId: null,
    });
    expect(execResult.boQua).toBe(1);
    expect(execResult.daCapNhatGhiDe).toBe(0);
    expect(templatePrisma.taiSan.update).not.toHaveBeenCalled();
  });

  it('MayTinhService.xoaMem va xoaHangLoat luu tru mem dung pham vi khoa phong va ghi nhat ky', async () => {
    const taiSanUpdateMock = vi.fn().mockResolvedValue({ id: 'ts-1' });
    const taiSanUpdateManyMock = vi.fn().mockResolvedValue({ count: 2 });
    const auditMock = { ghi: vi.fn().mockResolvedValue(undefined) };

    const mockPrisma = {
      mayTinh: {
        findUnique: vi.fn().mockResolvedValue({
          id: 'mt-1',
          taiSanId: 'ts-1',
          tenMay: 'PC-KKB-001',
          taiSan: {
            id: 'ts-1',
            maTaiSan: 'MT-BV-0001',
            khoaPhongId: 'kp-1',
            ngayLuuTru: null,
            khoaPhong: { coSoId: 'cs-1' },
          },
        }),
        findMany: vi.fn().mockResolvedValue([
          {
            id: 'mt-1',
            taiSanId: 'ts-1',
            taiSan: { khoaPhongId: 'kp-1', khoaPhong: { coSoId: 'cs-1' } },
          },
          {
            id: 'mt-2',
            taiSanId: 'ts-2',
            taiSan: { khoaPhongId: 'kp-1', khoaPhong: { coSoId: 'cs-1' } },
          },
        ]),
      },
      $transaction: vi.fn().mockImplementation(async (cb: (tx: unknown) => unknown) =>
        cb({
          taiSan: {
            update: taiSanUpdateMock,
            updateMany: taiSanUpdateManyMock,
          },
        }),
      ),
    };

    const svc = new MayTinhService(mockPrisma as never, auditMock as never);
    const admin = makeUser({ quyen: [MA_QUYEN.TAI_SAN_LUU_TRU] });

    const singleRes = await svc.xoaMem('mt-1', 'Dọn dẹp phòng 01', admin, { ip: null, requestId: null });
    expect(singleRes.daXoa).toBe(true);
    expect(taiSanUpdateMock).toHaveBeenCalledTimes(1);

    const bulkRes = await svc.xoaHangLoat(
      { phongLamViecId: 'phong-1', lyDo: 'Thay mới loạt máy' },
      admin,
      { ip: null, requestId: null },
    );
    expect(bulkRes.soLuongDaXoa).toBe(2);
    expect(taiSanUpdateManyMock).toHaveBeenCalledTimes(1);
    expect(auditMock.ghi).toHaveBeenCalledTimes(2);

    // Nguoi dung pham vi khoa khac khong duoc phep xoa
    const deptUser = makeUser({
      phamViDuLieu: PHAM_VI_DU_LIEU.THEO_KHOA_PHONG,
      khoaPhongIds: ['kp-other'],
      quyen: [MA_QUYEN.TAI_SAN_LUU_TRU],
    });
    await expect(
      svc.xoaMem('mt-1', 'Thu xoa trai pham vi', deptUser, { ip: null, requestId: null }),
    ).rejects.toThrow(ForbiddenException);
  });

  it('tinhQuyenHieuLuc ap dung dung thu tu Vai tro + CAP_THEM - THU_HOI va luon cap toan quyen cho root', () => {
    const effective = tinhQuyenHieuLuc(
      [MA_QUYEN.TONG_QUAN_XEM, MA_QUYEN.MAY_TINH_XEM, MA_QUYEN.MAY_TINH_CAP_NHAT],
      [
        { maQuyen: MA_QUYEN.TAI_SAN_NHAP_DU_LIEU, cheDo: CHE_DO_QUYEN_RIENG.CAP_THEM },
        { maQuyen: MA_QUYEN.MAY_TINH_CAP_NHAT, cheDo: CHE_DO_QUYEN_RIENG.THU_HOI },
      ],
    );
    expect(effective).toContain(MA_QUYEN.TONG_QUAN_XEM);
    expect(effective).toContain(MA_QUYEN.MAY_TINH_XEM);
    expect(effective).toContain(MA_QUYEN.TAI_SAN_NHAP_DU_LIEU);
    expect(effective).not.toContain(MA_QUYEN.MAY_TINH_CAP_NHAT);

    // Root luon co toan bo TAT_CA_MA_QUYEN, khong bi THU_HOI anh huong
    const rootEffective = tinhQuyenHieuLuc(
      [],
      [{ maQuyen: MA_QUYEN.VAI_TRO_QUAN_LY, cheDo: CHE_DO_QUYEN_RIENG.THU_HOI }],
      { laRoot: true },
    );
    expect(rootEffective).toHaveLength(TAT_CA_MA_QUYEN.length);
    expect(rootEffective).toContain(MA_QUYEN.VAI_TRO_QUAN_LY);
    expect(rootEffective).toContain(MA_QUYEN.NGUOI_DUNG_QUAN_LY);
  });

  it('PermissionsGuard tra chiTiet 403 day du duong dan gui Admin va ghi AuditLog TU_CHOI', () => {
    const reflector = new Reflector();
    const auditMock = { ghi: vi.fn().mockResolvedValue(undefined) };
    const guard = new PermissionsGuard(reflector, auditMock as never);
    vi.spyOn(reflector, 'getAllAndOverride').mockImplementation((key) =>
      key === REQUIRED_PERMISSIONS_KEY ? [MA_QUYEN.TAI_SAN_NHAP_DU_LIEU] : undefined,
    );

    const ctx = {
      getHandler: () => (() => {}),
      getClass: () => class {},
      switchToHttp: () => ({
        getRequest: () => ({
          user: makeUser({
            tenDangNhap: 'quantri1',
            vaiTro: [
              { id: 'r-qtcb', maVaiTro: MA_VAI_TRO.QUAN_TRI_CO_BAN, tenVaiTro: 'Quản trị cơ bản' },
            ],
          }),
          method: 'POST',
          originalUrl: '/api/v1/may-tinh/nhap-excel/thuc-hien',
          ip: '127.0.0.1',
          requestId: 'req-403-1',
        }),
      }),
    } as unknown as ExecutionContext;

    let caught: unknown;
    try {
      guard.canActivate(ctx);
    } catch (err) {
      caught = err;
    }

    expect(caught).toBeInstanceOf(ForbiddenException);
    const resp = (caught as ForbiddenException).getResponse() as Record<string, unknown>;
    expect(resp['maLoi']).toBe('KHONG_CO_QUYEN');
    const chiTiet = resp['chiTiet'] as Record<string, unknown>;
    expect(chiTiet['loaiTuChoi']).toBe('THIEU_QUYEN');
    expect(chiTiet['duongDanQuanTriVaiTro']).toBe(
      '/quan-tri/phan-quyen?quyen=tai_san.nhap_du_lieu&vaiTro=quan_tri_co_ban',
    );
    expect(chiTiet['duongDanQuanTriNguoiDung']).toBe(
      '/quan-tri/nguoi-dung?timKiem=quantri1&moPhanQuyen=tai_san.nhap_du_lieu',
    );
    expect(auditMock.ghi).toHaveBeenCalledWith(
      expect.objectContaining({
        hanhDong: 'TU_CHOI_TRUY_CAP',
        ketQua: 'TU_CHOI',
      }),
    );
  });

  it('VaiTroService bao ve toan bo quyen vai tro root va chan nguoi khong phai root chinh sua root', async () => {
    const mockPrisma = {
      vaiTro: {
        findUnique: vi.fn().mockResolvedValue({
          id: 'role-root',
          maVaiTro: MA_VAI_TRO.ROOT,
          laHeThong: true,
          quyen: [{ quyenId: 'q-1' }, { quyenId: 'q-2' }],
          _count: { nguoiDung: 1 },
        }),
      },
      quyen: {
        findMany: vi.fn().mockResolvedValue([
          { id: 'q-1', maQuyen: MA_QUYEN.NGUOI_DUNG_QUAN_LY },
          { id: 'q-2', maQuyen: MA_QUYEN.VAI_TRO_QUAN_LY },
        ]),
      },
    };
    const svc = new VaiTroService(mockPrisma as never, { ghi: vi.fn() } as never);
    const rootActor = makeUser({
      vaiTro: [{ id: 'role-root', maVaiTro: MA_VAI_TRO.ROOT, tenVaiTro: 'Root — Quản trị tối cao' }],
    });

    // Nguoi khong phai root khong duoc sua vai tro root -> 403
    await expect(
      svc.capNhatQuyenVaiTro('role-root', ['q-1', 'q-2'], makeUser(), { ip: null, requestId: null }),
    ).rejects.toThrow(ForbiddenException);

    // Ke ca root cung khong duoc go bat ky quyen nao khoi vai tro root -> 400
    await expect(
      svc.capNhatQuyenVaiTro('role-root', ['q-1'], rootActor, { ip: null, requestId: null }),
    ).rejects.toThrow(BadRequestException);

    // Khong duoc xoa vai tro root -> 400
    await expect(
      svc.xoaVaiTro('role-root', rootActor, { ip: null, requestId: null }),
    ).rejects.toThrow(BadRequestException);
  });

  it('NguoiDungService tao tai khoan bang mat khau mac dinh tu CauHinhHeThong, chan tu khoa va bao ve tai khoan root', async () => {
    const createdUser = {
      id: 'u-new',
      tenDangNhap: 'nhanvien.moi',
      hoTen: 'Nguyễn Nhân Viên',
      email: 'nhanvien.moi@qltsbv.test',
      chucDanh: 'Quản trị viên cơ bản',
      buocDoiMatKhau: true,
      phamViDuLieu: PHAM_VI_DU_LIEU.TOAN_BENH_VIEN,
      vaiTro: [
        {
          vaiTro: {
            id: 'r-qtcb',
            maVaiTro: MA_VAI_TRO.QUAN_TRI_CO_BAN,
            tenVaiTro: 'Quản trị cơ bản',
          },
        },
      ],
      phamViKhoaPhong: [],
    };
    const mockPrisma = {
      nguoiDung: {
        findFirst: vi.fn().mockResolvedValue(null),
        findUnique: vi.fn().mockImplementation(({ where }: { where: { id: string } }) => {
          if (where.id === 'u-root') {
            return Promise.resolve({
              id: 'u-root',
              tenDangNhap: 'root',
              hoTen: 'Root',
              email: 'root@qltsbv.test',
              daKhoa: false,
              dangHoatDong: true,
              buocDoiMatKhau: false,
              ngayLuuTru: null,
              phamViDuLieu: PHAM_VI_DU_LIEU.TOAN_BENH_VIEN,
              soLanDangNhapSai: 0,
              vaiTro: [{ vaiTro: { id: 'role-root', maVaiTro: MA_VAI_TRO.ROOT } }],
              phamViKhoaPhong: [],
            });
          }
          return Promise.resolve({
            id: 'user-1',
            tenDangNhap: 'quantri.test',
            hoTen: 'Admin',
            email: 'test@qltsbv.test',
            daKhoa: false,
            dangHoatDong: true,
            buocDoiMatKhau: false,
            ngayLuuTru: null,
            phamViDuLieu: PHAM_VI_DU_LIEU.TOAN_BENH_VIEN,
            soLanDangNhapSai: 0,
            vaiTro: [],
            phamViKhoaPhong: [],
          });
        }),
        findUniqueOrThrow: vi.fn().mockResolvedValue(createdUser),
      },
      vaiTro: {
        findMany: vi
          .fn()
          .mockResolvedValue([{ id: 'r-qtcb', maVaiTro: MA_VAI_TRO.QUAN_TRI_CO_BAN }]),
      },
      cauHinhHeThong: {
        findMany: vi.fn().mockResolvedValue([
          { khoaCauHinh: KHOA_CAU_HINH_PHAN_QUYEN.MAT_KHAU_MAC_DINH_TAI_KHOAN, giaTri: 'Bvdnc@123' },
          { khoaCauHinh: KHOA_CAU_HINH_PHAN_QUYEN.BUOC_DOI_MAT_KHAU_LAN_DAU, giaTri: 'true' },
        ]),
      },
      $transaction: vi.fn().mockImplementation(async (cb: (tx: unknown) => unknown) =>
        cb({
          nguoiDung: { create: vi.fn().mockResolvedValue(createdUser) },
          nguoiDungVaiTro: { createMany: vi.fn().mockResolvedValue({ count: 1 }) },
          phamViKhoaPhong: { createMany: vi.fn().mockResolvedValue({ count: 0 }) },
        }),
      ),
    };
    const auditMock = { ghi: vi.fn().mockResolvedValue(undefined) };
    const svc = new NguoiDungService(mockPrisma as never, new PasswordService(), auditMock as never);

    const phieu = await svc.taoMoi(
      {
        tenDangNhap: 'nhanvien.moi',
        hoTen: 'Nguyễn Nhân Viên',
        email: 'nhanvien.moi@qltsbv.test',
        cheDoMatKhau: CHE_DO_MAT_KHAU_KHOI_TAO.MAC_DINH,
        phamViDuLieu: PHAM_VI_DU_LIEU.TOAN_BENH_VIEN,
        vaiTroIds: ['r-qtcb'],
      },
      makeUser(),
      { ip: '127.0.0.1', requestId: 'req-create' },
    );

    expect(phieu.matKhauKhoiTao).toBe('Bvdnc@123');
    expect(phieu.buocDoiMatKhau).toBe(true);
    expect(auditMock.ghi).toHaveBeenCalledTimes(1);

    // Chan tu khoa chinh minh
    await expect(
      svc.capNhat('user-1', { daKhoa: true }, makeUser({ id: 'user-1' }), {
        ip: null,
        requestId: null,
      }),
    ).rejects.toThrow(BadRequestException);

    // Chan tai khoan khong phai root chinh sua hoac dat lai mat khau cua root
    await expect(
      svc.capNhat('u-root', { hoTen: 'Bi sua trai phep' }, makeUser(), {
        ip: null,
        requestId: null,
      }),
    ).rejects.toThrow(ForbiddenException);
    await expect(
      svc.datLaiMatKhau('u-root', {}, makeUser(), { ip: null, requestId: null }),
    ).rejects.toThrow(ForbiddenException);

    // Chan tai khoan khong phai root tao tai khoan mang vai tro root
    mockPrisma.vaiTro.findMany.mockResolvedValueOnce([
      { id: 'role-root', maVaiTro: MA_VAI_TRO.ROOT },
    ]);
    await expect(
      svc.taoMoi(
        {
          tenDangNhap: 'fake.root',
          hoTen: 'Fake Root',
          email: 'fakeroot@qltsbv.test',
          phamViDuLieu: PHAM_VI_DU_LIEU.TOAN_BENH_VIEN,
          vaiTroIds: ['role-root'],
        },
        makeUser(),
        { ip: null, requestId: null },
      ),
    ).rejects.toThrow(ForbiddenException);
  });

  it('JwtAuthGuard tu choi ngay voi 401 Unauthorized khi sub hoac sid khong phai UUID hop le (khong de lot xuong Prisma P2023 400)', async () => {
    const secret = 'J'.repeat(40);
    const reflector = new Reflector();
    vi.spyOn(reflector, 'getAllAndOverride').mockReturnValue(false);
    const jwt = new JwtService();
    const config = new ConfigService({ JWT_ACCESS_SECRET: secret });
    const findUniquePhien = vi.fn().mockRejectedValue(new Error('PRISMA_P2023_LEAKED'));
    const mockPrisma = {
      phienDangNhap: { findUnique: findUniquePhien },
      nguoiDung: { findUnique: vi.fn() },
      cauHinhHeThong: { findUnique: vi.fn() },
    };

    const guard = new JwtAuthGuard(reflector, jwt, config, mockPrisma as never);
    const validUuid = '11111111-1111-4111-8111-111111111111';

    const badPayloads: Array<Record<string, unknown>> = [
      { sub: validUuid, sid: 'not-a-uuid', typ: 'access' },
      { sub: 'not-a-uuid', sid: validUuid, typ: 'access' },
      { sub: 123456, sid: validUuid, typ: 'access' },
      { sub: validUuid, sid: { nested: 'obj' }, typ: 'access' },
    ];

    for (const bad of badPayloads) {
      const token = await jwt.signAsync(bad, { secret, expiresIn: '15m' });
      const ctx = {
        getHandler: () => (() => {}),
        getClass: () => class {},
        switchToHttp: () => ({
          getRequest: () => ({ cookies: { qltsbv_at: token } }),
        }),
      } as unknown as ExecutionContext;

      await expect(guard.canActivate(ctx)).rejects.toThrow(UnauthorizedException);
    }

    expect(findUniquePhien).not.toHaveBeenCalled();
  });
});

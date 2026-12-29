import {
  BadRequestException,
  ConflictException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import {
  CHE_DO_HIEN_THI_KHONG_CO_QUYEN,
  MA_QUYEN,
  MA_VAI_TRO,
  PHAM_VI_DU_LIEU,
} from '@qltsbv/types';
import { describe, expect, it, vi } from 'vitest';
import type { NguoiDungXacThuc } from '../../common/decorators/auth.decorators';
import { EncryptionService } from '../../common/security/encryption.service';
import { PasswordService } from '../../common/security/password.service';
import { XacThucController } from './xac-thuc.controller';
import { XacThucService } from './xac-thuc.service';

interface MockDbUser {
  id: string;
  tenDangNhap: string;
  hoTen: string;
  email: string;
  chucDanh: string | null;
  soDienThoai: string | null;
  anhDaiDien: string | null;
  matKhauHash: string;
  dangHoatDong: boolean;
  daKhoa: boolean;
  khoaDenLuc: Date | null;
  soLanDangNhapSai: number;
  ngayLuuTru: Date | null;
  mfaDaBat: boolean;
  mfaBiMatMaHoa: string | null;
  buocDoiMatKhau: boolean;
  hanKhongHoatDongPhienNgay: number;
  phamViDuLieu: string;
  vaiTro: Array<{
    vaiTro: { id: string; maVaiTro: string; tenVaiTro: string; quyen: Array<{ quyen: { maQuyen: string } }> };
  }>;
  quyenRieng: never[];
  phamViKhoaPhong: never[];
}

interface MockDbSession {
  id: string;
  nguoiDungId: string;
  refreshTokenHash: string;
  userAgent: string | null;
  diaChiIp: string | null;
  ghiNho: boolean;
  hetHanLuc: Date;
  lanDungCuoi: Date;
  daThuHoiLuc: Date | null;
  lyDoThuHoi: string | null;
}

function taoMoiTruongDaTaiKhoan() {
  const pw = new PasswordService();
  const cfg = new ConfigService({
    JWT_ACCESS_SECRET: 'A'.repeat(40),
    JWT_REFRESH_SECRET: 'B'.repeat(40),
    APP_ENCRYPTION_KEY: '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef',
    COOKIE_SECURE: 'false',
    COOKIE_SAME_SITE: 'lax',
  });
  const enc = new EncryptionService(cfg);
  const jwt = new JwtService();
  const users = new Map<string, MockDbUser>();
  const sessions = new Map<string, MockDbSession>();
  const auditLogs: Array<{ hanhDong: string }> = [];

  const mockRepo = {
    timNguoiDungTheoTenDangNhap: vi.fn(async (username: string) => {
      for (const u of users.values()) {
        if (u.tenDangNhap === username) return u;
      }
      return null;
    }),
    timNguoiDungTheoId: vi.fn(async (id: string) => users.get(id) ?? null),
    layGiaTriCauHinhChuoi: vi.fn(async () => CHE_DO_HIEN_THI_KHONG_CO_QUYEN.AN),
    layGiaTriCauHinhSo: vi.fn(async () => 5),
    taoPhien: vi.fn(async (data: Omit<MockDbSession, 'lanDungCuoi' | 'daThuHoiLuc' | 'lyDoThuHoi'>) => {
      const s: MockDbSession = {
        ...data,
        lanDungCuoi: new Date(),
        daThuHoiLuc: null,
        lyDoThuHoi: null,
      };
      sessions.set(s.id, s);
      return s;
    }),
    timPhienTheoId: vi.fn(async (id: string) => sessions.get(id) ?? null),
    timNhieuPhienKemNguoiDung: vi.fn(async (ids: string[]) => {
      const now = new Date();
      return ids
        .map((id) => sessions.get(id))
        .filter((s): s is MockDbSession => Boolean(s && s.daThuHoiLuc === null && s.hetHanLuc > now))
        .map((s) => ({
          ...s,
          nguoiDung: users.get(s.nguoiDungId)!,
        }));
    }),
    capNhatXoayVongRefreshToken: vi.fn(async (id: string, hash: string, hetHanLuc: Date) => {
      const s = sessions.get(id);
      if (s) {
        s.refreshTokenHash = hash;
        s.hetHanLuc = hetHanLuc;
        s.lanDungCuoi = new Date();
      }
      return s;
    }),
    thuHoiPhien: vi.fn(async (id: string, lyDo: string) => {
      const s = sessions.get(id);
      if (s && s.daThuHoiLuc === null) {
        s.daThuHoiLuc = new Date();
        s.lyDoThuHoi = lyDo;
      }
      return { count: 1 };
    }),
    thuHoiTatCaPhienCuaNguoiDung: vi.fn(async (uid: string, lyDo: string) => {
      for (const s of sessions.values()) {
        if (s.nguoiDungId === uid && s.daThuHoiLuc === null) {
          s.daThuHoiLuc = new Date();
          s.lyDoThuHoi = lyDo;
        }
      }
      return { count: 1 };
    }),
    thuHoiPhienKhongHoatDongQuaHan: vi.fn(async () => ({ count: 0 })),
    capNhatDangNhapThanhCong: vi.fn(async () => ({})),
    capNhatDangNhapSai: vi.fn(async () => ({})),
    capNhatMatKhau: vi.fn(async (uid: string, hashMoi: string) => {
      const u = users.get(uid);
      if (u) {
        u.matKhauHash = hashMoi;
        u.buocDoiMatKhau = false;
      }
      return u;
    }),
  };

  const mockAudit = {
    ghi: vi.fn(async (entry: { hanhDong: string }) => {
      auditLogs.push({ hanhDong: entry.hanhDong });
    }),
  };

  const svc = new XacThucService(mockRepo as never, pw, enc, jwt, cfg, mockAudit as never);
  const ctrl = new XacThucController(svc, cfg);

  async function themNguoiDungMock(id: string, tenDangNhap: string, hoTen: string) {
    const hash = await pw.bamMatKhau('MatKhauTest@2026!');
    const u: MockDbUser = {
      id,
      tenDangNhap,
      hoTen,
      email: `${tenDangNhap}@qltsbv.test`,
      chucDanh: 'Kỹ thuật viên CNTT',
      soDienThoai: null,
      anhDaiDien: null,
      matKhauHash: hash,
      dangHoatDong: true,
      daKhoa: false,
      khoaDenLuc: null,
      soLanDangNhapSai: 0,
      ngayLuuTru: null,
      mfaDaBat: false,
      mfaBiMatMaHoa: null,
      buocDoiMatKhau: false,
      hanKhongHoatDongPhienNgay: 30,
      phamViDuLieu: PHAM_VI_DU_LIEU.TOAN_BENH_VIEN,
      vaiTro: [
        {
          vaiTro: {
            id: `role-${tenDangNhap}`,
            maVaiTro: MA_VAI_TRO.QUAN_TRI_CO_BAN,
            tenVaiTro: 'Quản trị',
            quyen: [{ quyen: { maQuyen: MA_QUYEN.TONG_QUAN_XEM } }],
          },
        },
      ],
      quyenRieng: [],
      phamViKhoaPhong: [],
    };
    users.set(id, u);
    return u;
  }

  function taoCookieJar() {
    const jar: Record<string, string> = {};
    const res = {
      cookie: vi.fn((name: string, val: string) => {
        jar[name] = val;
      }),
      clearCookie: vi.fn((name: string) => {
        delete jar[name];
      }),
    };
    return { jar, res };
  }

  function makeCurrentUser(u: MockDbUser, phienId: string): NguoiDungXacThuc {
    return {
      id: u.id,
      phienId,
      tenDangNhap: u.tenDangNhap,
      hoTen: u.hoTen,
      email: u.email,
      chucDanh: u.chucDanh,
      soDienThoai: u.soDienThoai,
      anhDaiDien: u.anhDaiDien,
      hanKhongHoatDongPhienNgay: 30,
      mfaDaBat: false,
      buocDoiMatKhau: false,
      cheDoHienThiKhongCoQuyen: CHE_DO_HIEN_THI_KHONG_CO_QUYEN.AN,
      phamViDuLieu: PHAM_VI_DU_LIEU.TOAN_BENH_VIEN,
      vaiTro: [{ id: `role-${u.tenDangNhap}`, maVaiTro: MA_VAI_TRO.QUAN_TRI_CO_BAN, tenVaiTro: 'Quản trị' }],
      quyen: [MA_QUYEN.TONG_QUAN_XEM],
      quyenTuVaiTro: [MA_QUYEN.TONG_QUAN_XEM],
      quyenRieng: [],
      khoaPhongIds: [],
      coSoIds: [],
      khoaPhongPhamVi: [],
      coSoPhamVi: [],
    };
  }

  return { ctrl, svc, users, sessions, auditLogs, themNguoiDungMock, taoCookieJar, makeCurrentUser };
}

describe('XacThuc đa tài khoản song song (qltsbv_vault HttpOnly)', () => {
  it('them, chuyen qua lai giua 3 tai khoan, chan tai khoan thu 4 va tu chuyen khi dang xuat', async () => {
    const env = taoMoiTruongDaTaiKhoan();
    const u1 = await env.themNguoiDungMock('11111111-1111-4111-8111-111111111111', 'user1', 'Tài khoản Một');
    const u2 = await env.themNguoiDungMock('22222222-2222-4222-8222-222222222222', 'user2', 'Tài khoản Hai');
    const u3 = await env.themNguoiDungMock('33333333-3333-4333-8333-333333333333', 'user3', 'Tài khoản Ba');
    await env.themNguoiDungMock('44444444-4444-4444-8444-444444444444', 'user4', 'Tài khoản Bốn');

    const { jar, res } = env.taoCookieJar();
    const makeReq = () => ({
      ip: '127.0.0.1',
      headers: { 'user-agent': 'vitest-chrome' },
      cookies: { ...jar },
      requestId: 'req-multi',
    });

    // 1. Đăng nhập tài khoản 1 (phiên đơn -> không tạo qltsbv_vault)
    await env.ctrl.dangNhap(
      { tenDangNhap: 'user1', matKhau: 'MatKhauTest@2026!', ghiNho: true },
      makeReq() as never,
      res as never,
    );
    expect(jar['qltsbv_rt']).toBeTruthy();
    expect(jar['qltsbv_vault']).toBeUndefined();

    const s1 = [...env.sessions.values()].find((s) => s.nguoiDungId === u1.id)!;

    // 2. Chặn thêm trùng tài khoản đang dùng
    await expect(
      env.ctrl.themTaiKhoanPhien(
        env.makeCurrentUser(u1, s1.id),
        { tenDangNhap: 'user1', matKhau: 'MatKhauTest@2026!', ghiNho: true },
        makeReq() as never,
        res as never,
      ),
    ).rejects.toThrow(ConflictException);

    // 3. Thêm tài khoản 2 -> tạo qltsbv_vault chứa đủ user1 + user2, chuyển active sang user2
    const add2 = await env.ctrl.themTaiKhoanPhien(
      env.makeCurrentUser(u1, s1.id),
      { tenDangNhap: 'user2', matKhau: 'MatKhauTest@2026!', ghiNho: true },
      makeReq() as never,
      res as never,
    );
    expect(add2.nguoiDung.tenDangNhap).toBe('user2');
    expect(add2.taiKhoan).toHaveLength(2);
    expect(jar['qltsbv_vault']).toMatch(/^v1:/);

    const s2 = [...env.sessions.values()].find((s) => s.nguoiDungId === u2.id)!;

    // 4. Thêm tài khoản 3 -> đạt mức tối đa 3/3
    const add3 = await env.ctrl.themTaiKhoanPhien(
      env.makeCurrentUser(u2, s2.id),
      { tenDangNhap: 'user3', matKhau: 'MatKhauTest@2026!', ghiNho: false },
      makeReq() as never,
      res as never,
    );
    expect(add3.taiKhoan).toHaveLength(3);
    const s3 = [...env.sessions.values()].find((s) => s.nguoiDungId === u3.id)!;

    // 5. Thêm tài khoản thứ 4 -> bị chặn rõ ràng bởi giới hạn 3 tài khoản
    await expect(
      env.ctrl.themTaiKhoanPhien(
        env.makeCurrentUser(u3, s3.id),
        { tenDangNhap: 'user4', matKhau: 'MatKhauTest@2026!', ghiNho: true },
        makeReq() as never,
        res as never,
      ),
    ).rejects.toThrow(BadRequestException);

    // 6. Chuyển qua lại user3 -> user1 -> user2 (xoay vòng RT đồng bộ, không báo reuse giả)
    const sw1 = await env.ctrl.chuyenTaiKhoanPhien(
      env.makeCurrentUser(u3, s3.id),
      { nguoiDungId: u1.id },
      makeReq() as never,
      res as never,
    );
    expect(sw1.nguoiDung.tenDangNhap).toBe('user1');
    expect(sw1.taiKhoan.find((a) => a.laHienTai)?.id).toBe(u1.id);

    const sw2 = await env.ctrl.chuyenTaiKhoanPhien(
      env.makeCurrentUser(u1, s1.id),
      { nguoiDungId: u2.id },
      makeReq() as never,
      res as never,
    );
    expect(sw2.nguoiDung.tenDangNhap).toBe('user2');

    // 7. Gỡ tài khoản phụ user3 -> thu hồi phiên user3 và còn 2 tài khoản
    const rm3 = await env.ctrl.goTaiKhoanPhien(
      env.makeCurrentUser(u2, s2.id),
      u3.id,
      makeReq() as never,
      res as never,
    );
    expect(rm3.daGo).toBe(true);
    expect(rm3.taiKhoan).toHaveLength(2);
    expect(env.sessions.get(s3.id)?.daThuHoiLuc).not.toBeNull();

    // 8. Đăng xuất tài khoản hiện tại (user2) -> tự chuyển mượt về user1 & dọn qltsbv_vault về đơn phiên
    const out2 = await env.ctrl.dangXuat(
      env.makeCurrentUser(u2, s2.id),
      makeReq() as never,
      res as never,
    );
    expect(out2.daDangXuat).toBe(true);
    expect(out2.daChuyenSang?.tenDangNhap).toBe('user1');
    expect(jar['qltsbv_vault']).toBeUndefined();
    expect(jar['qltsbv_at']).toBeTruthy();

    // 9. Đăng xuất tài khoản cuối cùng (user1) -> xóa sạch toàn bộ cookie
    const out1 = await env.ctrl.dangXuat(
      env.makeCurrentUser(u1, s1.id),
      makeReq() as never,
      res as never,
    );
    expect(out1.daDangXuat).toBe(true);
    expect(out1.daChuyenSang).toBeNull();
    expect(jar['qltsbv_at']).toBeUndefined();
    expect(jar['qltsbv_rt']).toBeUndefined();
    expect(jar['qltsbv_csrf']).toBeUndefined();
    expect(jar['qltsbv_vault']).toBeUndefined();
  });

  it('chuyen sang tai khoan phu da bi thu hoi tu xa se go rieng tai khoan do va giu nguyen phien hien tai', async () => {
    const env = taoMoiTruongDaTaiKhoan();
    const u1 = await env.themNguoiDungMock('11111111-1111-4111-8111-111111111111', 'user1', 'Tài khoản Một');
    const u2 = await env.themNguoiDungMock('22222222-2222-4222-8222-222222222222', 'user2', 'Tài khoản Hai');
    const { jar, res } = env.taoCookieJar();
    const makeReq = () => ({
      ip: '127.0.0.1',
      headers: { 'user-agent': 'vitest-chrome' },
      cookies: { ...jar },
      requestId: 'req-stale',
    });

    await env.ctrl.dangNhap(
      { tenDangNhap: 'user1', matKhau: 'MatKhauTest@2026!', ghiNho: true },
      makeReq() as never,
      res as never,
    );
    const s1 = [...env.sessions.values()].find((s) => s.nguoiDungId === u1.id)!;
    await env.ctrl.themTaiKhoanPhien(
      env.makeCurrentUser(u1, s1.id),
      { tenDangNhap: 'user2', matKhau: 'MatKhauTest@2026!', ghiNho: true },
      makeReq() as never,
      res as never,
    );
    const s2 = [...env.sessions.values()].find((s) => s.nguoiDungId === u2.id)!;

    // Thu hồi từ xa phiên của user1 trong DB
    s1.daThuHoiLuc = new Date();
    const activeAtBefore = jar['qltsbv_at'];

    await expect(
      env.ctrl.chuyenTaiKhoanPhien(
        env.makeCurrentUser(u2, s2.id),
        { nguoiDungId: u1.id },
        makeReq() as never,
        res as never,
      ),
    ).rejects.toThrow(UnauthorizedException);

    // Phiên user2 hiện tại vẫn được giữ nguyên 100%, qltsbv_vault đã tự dọn
    expect(jar['qltsbv_at']).toBe(activeAtBefore);
    expect(jar['qltsbv_vault']).toBeUndefined();
  });

  it('doi mat khau tren tai khoan dang dung se tu dong chuyen muot ve tai khoan song song con lai thay vi lam mat phien', async () => {
    const env = taoMoiTruongDaTaiKhoan();
    const u1 = await env.themNguoiDungMock('11111111-1111-4111-8111-111111111111', 'user1', 'Tài khoản Một');
    const u2 = await env.themNguoiDungMock('22222222-2222-4222-8222-222222222222', 'user2', 'Tài khoản Hai');
    const { jar, res } = env.taoCookieJar();
    const makeReq = () => ({
      ip: '127.0.0.1',
      headers: { 'user-agent': 'vitest-chrome' },
      cookies: { ...jar },
      requestId: 'req-pw-multi',
    });

    await env.ctrl.dangNhap(
      { tenDangNhap: 'user1', matKhau: 'MatKhauTest@2026!', ghiNho: true },
      makeReq() as never,
      res as never,
    );
    const s1 = [...env.sessions.values()].find((s) => s.nguoiDungId === u1.id)!;

    await env.ctrl.themTaiKhoanPhien(
      env.makeCurrentUser(u1, s1.id),
      { tenDangNhap: 'user2', matKhau: 'MatKhauTest@2026!', ghiNho: true },
      makeReq() as never,
      res as never,
    );
    const s2 = [...env.sessions.values()].find((s) => s.nguoiDungId === u2.id)!;

    // user2 đổi mật khẩu -> thu hồi phiên user2 nhưng TỰ ĐỘNG chuyển cookie active về user1
    const pwRes = await env.ctrl.doiMatKhau(
      env.makeCurrentUser(u2, s2.id),
      { matKhauHienTai: 'MatKhauTest@2026!', matKhauMoi: 'MatKhauMoiAnToan@2027!' },
      makeReq() as never,
      res as never,
    );

    expect(pwRes.thanhCong).toBe(true);
    expect(pwRes.daChuyenSang?.tenDangNhap).toBe('user1');
    expect(env.sessions.get(s2.id)?.daThuHoiLuc).not.toBeNull();
    expect(env.sessions.get(s1.id)?.daThuHoiLuc).toBeNull();
    expect(jar['qltsbv_at']).toBeTruthy();
    expect(jar['qltsbv_rt']).toBeTruthy();
    expect(jar['qltsbv_vault']).toBeUndefined();
  });

  it('thu hoi phien hien tai qua DELETE /xac-thuc/phien-dang-nhap/:id se tu chuyen sang tai khoan con lai hoac xoa sach cookie khi het tai khoan', async () => {
    const env = taoMoiTruongDaTaiKhoan();
    const u1 = await env.themNguoiDungMock('11111111-1111-4111-8111-111111111111', 'user1', 'Tài khoản Một');
    const u2 = await env.themNguoiDungMock('22222222-2222-4222-8222-222222222222', 'user2', 'Tài khoản Hai');
    const { jar, res } = env.taoCookieJar();
    const makeReq = () => ({
      ip: '127.0.0.1',
      headers: { 'user-agent': 'vitest-chrome' },
      cookies: { ...jar },
      requestId: 'req-revoke-self',
    });

    await env.ctrl.dangNhap(
      { tenDangNhap: 'user1', matKhau: 'MatKhauTest@2026!', ghiNho: true },
      makeReq() as never,
      res as never,
    );
    const s1 = [...env.sessions.values()].find((s) => s.nguoiDungId === u1.id)!;

    await env.ctrl.themTaiKhoanPhien(
      env.makeCurrentUser(u1, s1.id),
      { tenDangNhap: 'user2', matKhau: 'MatKhauTest@2026!', ghiNho: true },
      makeReq() as never,
      res as never,
    );
    const s2 = [...env.sessions.values()].find((s) => s.nguoiDungId === u2.id)!;
    const atUser2 = jar['qltsbv_at'];

    // 1. Thu hồi chính phiên hiện tại (s2) -> tự chuyển sang user1, xoay cookie active mới & dọn vault về phiên đơn
    const rev2 = (await env.ctrl.thuHoiPhien(
      env.makeCurrentUser(u2, s2.id),
      s2.id,
      makeReq() as never,
      res as never,
    )) as { daThuHoi: boolean; daChuyenSang?: { tenDangNhap: string } | null };

    expect(rev2.daThuHoi).toBe(true);
    expect(rev2.daChuyenSang?.tenDangNhap).toBe('user1');
    expect(jar['qltsbv_at']).toBeTruthy();
    expect(jar['qltsbv_at']).not.toBe(atUser2);
    expect(jar['qltsbv_vault']).toBeUndefined();

    // 2. Thu hồi chính phiên cuối cùng (s1) -> xóa sạch toàn bộ cookie phiên
    const rev1 = (await env.ctrl.thuHoiPhien(
      env.makeCurrentUser(u1, s1.id),
      s1.id,
      makeReq() as never,
      res as never,
    )) as { daThuHoi: boolean; daChuyenSang?: { tenDangNhap: string } | null };

    expect(rev1.daThuHoi).toBe(true);
    expect(rev1.daChuyenSang).toBeNull();
    expect(jar['qltsbv_at']).toBeUndefined();
    expect(jar['qltsbv_rt']).toBeUndefined();
    expect(jar['qltsbv_csrf']).toBeUndefined();
    expect(jar['qltsbv_vault']).toBeUndefined();
  });
});

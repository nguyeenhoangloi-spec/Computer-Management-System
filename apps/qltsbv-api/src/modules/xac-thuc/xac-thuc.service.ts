import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { KetQuaNhatKy, Prisma } from '@prisma/client';
import {
  KHOA_CAU_HINH_PHAN_QUYEN,
  PHAM_VI_DU_LIEU,
  chuanHoaHanKhongHoatDongPhienNgay,
  laNguoiDungRoot,
  type CheDoHienThiKhongCoQuyen,
  type CheDoQuyenRieng,
  type HanKhongHoatDongPhienNgay,
  type NguoiDungHienTai,
  type PhamViDuLieu,
} from '@qltsbv/types';
import { randomUUID } from 'node:crypto';
import { authenticator } from 'otplib';
import { AuditLogService } from '../../common/audit/audit-log.service';
import {
  chuanHoaCheDoHienThi,
  tinhQuyenHieuLuc,
} from '../../common/guards/phan-quyen-effective.helper';
import { EncryptionService } from '../../common/security/encryption.service';
import { PasswordService } from '../../common/security/password.service';
import { XacThucRepository } from './xac-thuc.repository';

export interface KetQuaCapPhatToken {
  accessToken: string;
  refreshToken: string;
  csrfToken: string;
  ghiNho: boolean;
  hanPhienNgay?: number;
  nguoiDung: NguoiDungHienTai;
}

const THOI_HAN_PHIEN_NGAN_NGAY = 1;
const THOI_GIAN_AN_HAN_XOAY_VONG_TOKEN_MS = 5_000;
const THOI_GIAN_CHONG_PHAT_LAI_TOTP_MS = 60_000;
const GIOI_HAN_BO_NHO_CACHE_PHIEN = 5_000;

interface BanGhiAnHanXoayVong {
  nguoiDungId: string;
  previousHash: string;
  ip: string | null;
  expiresAt: number;
  cachedTokens: Omit<KetQuaCapPhatToken, 'nguoiDung'>;
}

@Injectable()
export class XacThucService {
  private readonly anHanXoayVongMap = new Map<string, BanGhiAnHanXoayVong>();
  private readonly dangXoayVongMap = new Map<string, Promise<KetQuaCapPhatToken>>();
  private readonly totpDaSuDungMap = new Map<string, number>();

  constructor(
    private readonly repo: XacThucRepository,
    private readonly passwordService: PasswordService,
    private readonly encryptionService: EncryptionService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly auditLog: AuditLogService,
  ) {}

  private giaiMaMfaAnToan(cipherText: string | null | undefined): string {
    if (!cipherText) {
      throw new BadRequestException({
        maLoi: 'MFA_CHUA_THIET_LAP',
        thongDiep: 'Tài khoản chưa có dữ liệu khóa xác thực hai lớp.',
      });
    }
    try {
      return this.encryptionService.giaiMa(cipherText);
    } catch {
      throw new BadRequestException({
        maLoi: 'MFA_DU_LIEU_LOI',
        thongDiep:
          'Dữ liệu khóa xác thực hai lớp không hợp lệ hoặc khóa mã hóa đã thay đổi. Vui lòng liên hệ Quản trị viên để đặt lại MFA.',
      });
    }
  }

  private xacThucVaGhiNhanTotp(nguoiDungId: string, maTotpRaw: string, secret: string): boolean {
    const nowMs = Date.now();
    for (const [k, exp] of this.totpDaSuDungMap.entries()) {
      if (exp <= nowMs) this.totpDaSuDungMap.delete(k);
    }
    const maTotp = maTotpRaw.trim();
    const replayKey = `${nguoiDungId}:${maTotp}`;
    const existingExp = this.totpDaSuDungMap.get(replayKey);
    if (existingExp !== undefined && existingExp > nowMs) {
      return false;
    }
    if (!authenticator.check(maTotp, secret)) {
      return false;
    }
    if (this.totpDaSuDungMap.size >= GIOI_HAN_BO_NHO_CACHE_PHIEN) {
      const oldestKey = this.totpDaSuDungMap.keys().next().value;
      if (oldestKey !== undefined) this.totpDaSuDungMap.delete(oldestKey);
    }
    this.totpDaSuDungMap.set(replayKey, nowMs + THOI_GIAN_CHONG_PHAT_LAI_TOTP_MS);
    return true;
  }

  private xoaCacheAnHanCuaNguoiDung(nguoiDungId: string): void {
    for (const [phienId, entry] of this.anHanXoayVongMap.entries()) {
      if (entry.nguoiDungId === nguoiDungId) {
        this.anHanXoayVongMap.delete(phienId);
      }
    }
  }

  private layAccessSecret(): string {
    const s = this.configService.get<string>('JWT_ACCESS_SECRET') ?? '';
    if (s.length < 32) throw new Error('JWT_ACCESS_SECRET toi thieu 32 ky tu');
    return s;
  }

  private layRefreshSecret(): string {
    const s = this.configService.get<string>('JWT_REFRESH_SECRET') ?? '';
    if (s.length < 32) throw new Error('JWT_REFRESH_SECRET toi thieu 32 ky tu');
    return s;
  }

  private async layCheDoHienThiKhongCoQuyen(): Promise<CheDoHienThiKhongCoQuyen> {
    if (typeof this.repo.layGiaTriCauHinhChuoi !== 'function') {
      return chuanHoaCheDoHienThi(null);
    }
    const raw = await this.repo.layGiaTriCauHinhChuoi(
      KHOA_CAU_HINH_PHAN_QUYEN.CHE_DO_HIEN_THI_KHONG_CO_QUYEN,
    );
    return chuanHoaCheDoHienThi(raw);
  }

  private mapNguoiDung(
    user: NonNullable<Awaited<ReturnType<XacThucRepository['timNguoiDungTheoId']>>>,
    cheDoHienThiKhongCoQuyen: CheDoHienThiKhongCoQuyen,
  ): NguoiDungHienTai {
    const quyenTuVaiTroSet = new Set<string>();
    const vaiTro = (user.vaiTro ?? []).map((uv) => {
      for (const vq of uv.vaiTro.quyen) {
        quyenTuVaiTroSet.add(vq.quyen.maQuyen);
      }
      return {
        id: uv.vaiTro.id,
        maVaiTro: uv.vaiTro.maVaiTro,
        tenVaiTro: uv.vaiTro.tenVaiTro,
      };
    });

    const quyenRieng = (user.quyenRieng ?? []).map((qr) => ({
      quyenId: qr.quyenId,
      maQuyen: qr.quyen.maQuyen,
      tenQuyen: qr.quyen.tenQuyen,
      nhomQuyen: qr.quyen.nhomQuyen,
      cheDo: qr.cheDo as CheDoQuyenRieng,
      lyDo: qr.lyDo ?? null,
      ngayCapNhat:
        qr.ngayCapNhat instanceof Date ? qr.ngayCapNhat.toISOString() : String(qr.ngayCapNhat),
    }));

    const laRoot = laNguoiDungRoot(vaiTro);
    const quyen = tinhQuyenHieuLuc(quyenTuVaiTroSet, quyenRieng, { laRoot });

    const khoaPhongPhamVi = (user.phamViKhoaPhong ?? [])
      .map((pv) => pv.khoaPhong)
      .filter((k): k is { id: string; maKhoaPhong: string; tenKhoaPhong: string } => Boolean(k));

    const coSoMap = new Map<string, { id: string; maCoSo: string; tenCoSo: string }>();
    for (const pv of user.phamViKhoaPhong ?? []) {
      if (pv.coSo) coSoMap.set(pv.coSo.id, pv.coSo);
    }

    return {
      id: user.id,
      tenDangNhap: user.tenDangNhap,
      hoTen: user.hoTen,
      email: user.email,
      chucDanh: user.chucDanh,
      soDienThoai: user.soDienThoai ?? null,
      anhDaiDien: user.anhDaiDien ?? null,
      hanKhongHoatDongPhienNgay: chuanHoaHanKhongHoatDongPhienNgay(
        user.hanKhongHoatDongPhienNgay,
      ),
      mfaDaBat: user.mfaDaBat,
      buocDoiMatKhau: Boolean(user.buocDoiMatKhau),
      cheDoHienThiKhongCoQuyen,
      phamViDuLieu: laRoot
        ? PHAM_VI_DU_LIEU.TOAN_BENH_VIEN
        : (user.phamViDuLieu as PhamViDuLieu),
      vaiTro,
      quyen,
      quyenTuVaiTro: laRoot ? quyen : [...quyenTuVaiTroSet].sort(),
      quyenRieng,
      khoaPhongPhamVi,
      coSoPhamVi: [...coSoMap.values()],
    };
  }

  async dangNhap(
    input: { tenDangNhap: string; matKhau: string; ghiNho?: boolean; maMfa?: string },
    context: { ip: string | null; userAgent: string | null; requestId: string | null },
  ): Promise<KetQuaCapPhatToken> {
    const user = await this.repo.timNguoiDungTheoTenDangNhap(input.tenDangNhap.trim());
    if (!user || !user.dangHoatDong || user.ngayLuuTru !== null) {
      await this.passwordService.moPhongKiemTraChongDoThoiGian(input.matKhau);
      await this.auditLog.ghi({
        tenNguoiThucHien: input.tenDangNhap,
        hanhDong: 'DANG_NHAP_THAT_BAI',
        doiTuong: 'XAC_THUC',
        ketQua: KetQuaNhatKy.THAT_BAI,
        diaChiIp: context.ip,
        requestId: context.requestId,
        duLieuSau: { lyDo: 'TAI_KHOAN_KHONG_TON_TAI_HOAC_VO_HIEU' },
      });
      throw new UnauthorizedException('Tên đăng nhập hoặc mật khẩu không chính xác.');
    }

    const daHetHanTamKhoa =
      Boolean(user.daKhoa && user.khoaDenLuc && user.khoaDenLuc <= new Date());

    if (user.daKhoa && !daHetHanTamKhoa) {
      if (user.khoaDenLuc && user.khoaDenLuc > new Date()) {
        throw new ForbiddenException(
          'Tài khoản đang tạm khóa do đăng nhập sai nhiều lần. Vui lòng thử lại sau.',
        );
      }
      if (!user.khoaDenLuc) {
        throw new ForbiddenException('Tài khoản đã bị khóa bởi quản trị viên.');
      }
    }

    const matKhauHopLe = await this.passwordService.kiemTraMatKhau(
      input.matKhau,
      user.matKhauHash,
    );

    if (!matKhauHopLe) {
      const dbMaxAttempts =
        typeof this.repo.layGiaTriCauHinhSo === 'function'
          ? await this.repo.layGiaTriCauHinhSo('KHOA_TAI_KHOAN_SO_LAN_SAI')
          : null;
      const rawMaxAttempts =
        dbMaxAttempts ?? Number(this.configService.get('AUTH_LOCKOUT_MAX_ATTEMPTS') ?? 5);
      const maxAttempts = Number.isFinite(rawMaxAttempts)
        ? Math.min(50, Math.max(3, Math.trunc(rawMaxAttempts)))
        : 5;
      const rawLockoutMinutes = Number(this.configService.get('AUTH_LOCKOUT_MINUTES') ?? 15);
      const lockoutMinutes = Number.isFinite(rawLockoutMinutes)
        ? Math.min(1440, Math.max(1, Math.trunc(rawLockoutMinutes)))
        : 15;
      const soLanNen = daHetHanTamKhoa ? 0 : user.soLanDangNhapSai;
      const soLanMoi = soLanNen + 1;
      const biKhoa = soLanMoi >= maxAttempts;
      const khoaDen = biKhoa ? new Date(Date.now() + lockoutMinutes * 60_000) : null;

      await this.repo.capNhatDangNhapSai(user.id, soLanMoi, biKhoa, khoaDen);
      await this.auditLog.ghi({
        nguoiThucHienId: user.id,
        tenNguoiThucHien: user.tenDangNhap,
        hanhDong: biKhoa ? 'KHOA_TAI_KHOAN_TU_DONG' : 'DANG_NHAP_THAT_BAI',
        doiTuong: 'NGUOI_DUNG',
        doiTuongId: user.id,
        ketQua: KetQuaNhatKy.THAT_BAI,
        diaChiIp: context.ip,
        requestId: context.requestId,
        duLieuSau: { soLanSai: soLanMoi, daKhoa: biKhoa },
      });

      if (biKhoa) {
        throw new ForbiddenException(
          `Tài khoản bị tạm khóa ${lockoutMinutes} phút do nhập sai mật khẩu quá ${maxAttempts} lần.`,
        );
      }
      throw new UnauthorizedException('Tên đăng nhập hoặc mật khẩu không chính xác.');
    }

    if (user.mfaDaBat) {
      if (!input.maMfa) {
        throw new UnauthorizedException({
          maLoi: 'YEU_CAU_MFA',
          thongDiep: 'Tài khoản đã bật xác thực hai lớp. Vui lòng nhập mã TOTP 6 chữ số.',
        });
      }
      const secret = this.giaiMaMfaAnToan(user.mfaBiMatMaHoa);
      if (!secret || !this.xacThucVaGhiNhanTotp(user.id, input.maMfa, secret)) {
        await this.auditLog.ghi({
          nguoiThucHienId: user.id,
          tenNguoiThucHien: user.tenDangNhap,
          hanhDong: 'XAC_THUC_MFA_THAT_BAI',
          doiTuong: 'NGUOI_DUNG',
          doiTuongId: user.id,
          ketQua: KetQuaNhatKy.THAT_BAI,
          diaChiIp: context.ip,
          requestId: context.requestId,
        });
        throw new UnauthorizedException('Mã xác thực hai lớp (MFA) không hợp lệ.');
      }
    }

    const ghiNho = Boolean(input.ghiNho);
    const phienId = randomUUID();
    const hanKhongHoatDongNgay = chuanHoaHanKhongHoatDongPhienNgay(
      user.hanKhongHoatDongPhienNgay,
    );
    const soNgayHetHan = ghiNho ? hanKhongHoatDongNgay : THOI_HAN_PHIEN_NGAN_NGAY;
    const ngayHetHan = new Date(Date.now() + soNgayHetHan * 24 * 60 * 60_000);

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(
        { sub: user.id, sid: phienId, typ: 'access' },
        { secret: this.layAccessSecret(), expiresIn: '15m' },
      ),
      this.jwtService.signAsync(
        { sub: user.id, sid: phienId, typ: 'refresh', jti: randomUUID() },
        {
          secret: this.layRefreshSecret(),
          expiresIn: ghiNho ? `${hanKhongHoatDongNgay}d` : '1d',
        },
      ),
    ]);

    await this.repo.taoPhien({
      id: phienId,
      nguoiDungId: user.id,
      refreshTokenHash: this.passwordService.bamTokenSha256(refreshToken),
      userAgent: context.userAgent,
      diaChiIp: context.ip,
      ghiNho,
      hetHanLuc: ngayHetHan,
    });
    if (typeof this.repo.thuHoiPhienKhongHoatDongQuaHan === 'function') {
      const mocQuaHan = new Date(Date.now() - hanKhongHoatDongNgay * 24 * 60 * 60_000);
      await this.repo.thuHoiPhienKhongHoatDongQuaHan(user.id, mocQuaHan, phienId);
    }
    await this.repo.capNhatDangNhapThanhCong(user.id, context.ip);

    await this.auditLog.ghi({
      nguoiThucHienId: user.id,
      tenNguoiThucHien: user.tenDangNhap,
      hanhDong: 'DANG_NHAP_THANH_CONG',
      doiTuong: 'PHIEN_DANG_NHAP',
      doiTuongId: phienId,
      ketQua: KetQuaNhatKy.THANH_CONG,
      diaChiIp: context.ip,
      requestId: context.requestId,
      duLieuSau: { ghiNho },
    });

    const cheDoHienThi = await this.layCheDoHienThiKhongCoQuyen();
    return {
      accessToken,
      refreshToken,
      csrfToken: this.passwordService.taoChuoiNgauNhien(24),
      ghiNho,
      hanPhienNgay: soNgayHetHan,
      nguoiDung: this.mapNguoiDung(user, cheDoHienThi),
    };
  }

  async lamMoiPhien(
    refreshToken: string,
    context: { ip: string | null; requestId: string | null },
  ): Promise<KetQuaCapPhatToken> {
    let payload: { sub: string; sid: string; typ: string };
    try {
      payload = await this.jwtService.verifyAsync(refreshToken, {
        secret: this.layRefreshSecret(),
      });
    } catch {
      throw new UnauthorizedException('Phiên làm mới không hợp lệ hoặc đã hết hạn.');
    }

    if (payload.typ !== 'refresh' || !payload.sub || !payload.sid) {
      throw new UnauthorizedException('Refresh token không hợp lệ.');
    }

    const lockKey = `${payload.sid}:${context.ip ?? ''}:${this.passwordService.bamTokenSha256(refreshToken)}`;
    const inflight = this.dangXoayVongMap.get(lockKey);
    if (inflight) {
      return inflight;
    }

    const task = this.thucHienLamMoiPhien(refreshToken, payload, context).finally(() => {
      this.dangXoayVongMap.delete(lockKey);
    });
    this.dangXoayVongMap.set(lockKey, task);
    return task;
  }

  private async thucHienLamMoiPhien(
    refreshToken: string,
    payload: { sub: string; sid: string; typ: string },
    context: { ip: string | null; requestId: string | null },
  ): Promise<KetQuaCapPhatToken> {
    const nowMs = Date.now();
    for (const [k, v] of this.anHanXoayVongMap.entries()) {
      if (v.expiresAt <= nowMs) this.anHanXoayVongMap.delete(k);
    }

    const phien = await this.repo.timPhienTheoId(payload.sid);
    if (!phien || phien.nguoiDungId !== payload.sub) {
      throw new UnauthorizedException('Phiên đăng nhập không tồn tại.');
    }

    const incomingHash = this.passwordService.bamTokenSha256(refreshToken);

    if (phien.daThuHoiLuc === null && phien.refreshTokenHash !== incomingHash) {
      const grace = this.anHanXoayVongMap.get(phien.id);
      if (
        grace &&
        grace.expiresAt > nowMs &&
        grace.previousHash === incomingHash &&
        grace.ip === context.ip
      ) {
        const user = await this.repo.timNguoiDungTheoId(payload.sub);
        if (!user || !user.dangHoatDong || user.ngayLuuTru !== null) {
          throw new UnauthorizedException('Tài khoản hiện không khả dụng.');
        }
        const cheDoHienThi = await this.layCheDoHienThiKhongCoQuyen();
        return {
          ...grace.cachedTokens,
          nguoiDung: this.mapNguoiDung(user, cheDoHienThi),
        };
      }
    }

    if (phien.daThuHoiLuc !== null || phien.refreshTokenHash !== incomingHash) {
      this.anHanXoayVongMap.delete(phien.id);
      // Phat hien tai su dung refresh token -> thu hoi toan bo phien cua tai khoan
      await this.repo.thuHoiTatCaPhienCuaNguoiDung(
        payload.sub,
        'PHAT_HIEN_TAI_SU_DUNG_REFRESH_TOKEN',
      );
      const chuTaiKhoan =
        typeof this.repo.timNguoiDungTheoId === 'function'
          ? await Promise.resolve(this.repo.timNguoiDungTheoId(payload.sub)).catch(() => null)
          : null;
      await this.auditLog.ghi({
        nguoiThucHienId: payload.sub,
        tenNguoiThucHien: chuTaiKhoan?.tenDangNhap ?? 'Hệ thống',
        hanhDong: 'CANH_BAO_TAI_SU_DUNG_TOKEN',
        doiTuong: 'PHIEN_DANG_NHAP',
        doiTuongId: phien.id,
        ketQua: KetQuaNhatKy.TU_CHOI,
        diaChiIp: context.ip,
        requestId: context.requestId,
      });
      throw new UnauthorizedException(
        'Phiên đã bị thu hồi do phát hiện bất thường. Vui lòng đăng nhập lại.',
      );
    }

    if (phien.hetHanLuc <= new Date()) {
      throw new UnauthorizedException('Phiên đăng nhập đã hết hạn.');
    }

    const user = await this.repo.timNguoiDungTheoId(payload.sub);
    if (!user || !user.dangHoatDong || user.ngayLuuTru !== null) {
      throw new UnauthorizedException('Tài khoản hiện không khả dụng.');
    }
    if (user.daKhoa) {
      if (!user.khoaDenLuc || user.khoaDenLuc > new Date()) {
        throw new UnauthorizedException('Tài khoản hiện đang bị khóa.');
      }
      if (typeof this.repo.capNhatDangNhapSai === 'function') {
        await this.repo.capNhatDangNhapSai(user.id, 0, false, null);
      }
    }

    const hanKhongHoatDongNgay = chuanHoaHanKhongHoatDongPhienNgay(
      user.hanKhongHoatDongPhienNgay,
    );
    const hanKhongHoatDongMs = hanKhongHoatDongNgay * 24 * 60 * 60_000;
    if (
      phien.lanDungCuoi instanceof Date &&
      nowMs - phien.lanDungCuoi.getTime() >= hanKhongHoatDongMs
    ) {
      this.anHanXoayVongMap.delete(phien.id);
      await this.repo.thuHoiPhien(phien.id, 'TU_DONG_THU_HOI_KHONG_HOAT_DONG');
      throw new UnauthorizedException(
        'Phiên đăng nhập đã tự động đăng xuất do không hoạt động quá thời hạn cho phép.',
      );
    }

    const soNgayHetHan = phien.ghiNho ? hanKhongHoatDongNgay : THOI_HAN_PHIEN_NGAN_NGAY;
    const ngayHetHanMoi = new Date(Date.now() + soNgayHetHan * 24 * 60 * 60_000);
    const [newAccessToken, newRefreshToken] = await Promise.all([
      this.jwtService.signAsync(
        { sub: user.id, sid: phien.id, typ: 'access' },
        { secret: this.layAccessSecret(), expiresIn: '15m' },
      ),
      this.jwtService.signAsync(
        { sub: user.id, sid: phien.id, typ: 'refresh', jti: randomUUID() },
        {
          secret: this.layRefreshSecret(),
          expiresIn: phien.ghiNho ? `${hanKhongHoatDongNgay}d` : '1d',
        },
      ),
    ]);

    const csrfToken = this.passwordService.taoChuoiNgauNhien(24);
    await this.repo.capNhatXoayVongRefreshToken(
      phien.id,
      this.passwordService.bamTokenSha256(newRefreshToken),
      ngayHetHanMoi,
    );

    const cachedTokens = {
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
      csrfToken,
      ghiNho: phien.ghiNho,
      hanPhienNgay: soNgayHetHan,
    };
    if (
      !this.anHanXoayVongMap.has(phien.id) &&
      this.anHanXoayVongMap.size >= GIOI_HAN_BO_NHO_CACHE_PHIEN
    ) {
      const oldestKey = this.anHanXoayVongMap.keys().next().value;
      if (oldestKey !== undefined) this.anHanXoayVongMap.delete(oldestKey);
    }
    this.anHanXoayVongMap.set(phien.id, {
      nguoiDungId: user.id,
      previousHash: incomingHash,
      ip: context.ip,
      expiresAt: Date.now() + THOI_GIAN_AN_HAN_XOAY_VONG_TOKEN_MS,
      cachedTokens,
    });

    const cheDoHienThi = await this.layCheDoHienThiKhongCoQuyen();
    return {
      ...cachedTokens,
      nguoiDung: this.mapNguoiDung(user, cheDoHienThi),
    };
  }

  async dangXuat(
    nguoiDungId: string,
    tenDangNhap: string,
    phienId: string,
    context: { ip: string | null; requestId: string | null },
  ): Promise<void> {
    this.anHanXoayVongMap.delete(phienId);
    await this.repo.thuHoiPhien(phienId, 'NGUOI_DUNG_DANG_XUAT');
    await this.auditLog.ghi({
      nguoiThucHienId: nguoiDungId,
      tenNguoiThucHien: tenDangNhap,
      hanhDong: 'DANG_XUAT',
      doiTuong: 'PHIEN_DANG_NHAP',
      doiTuongId: phienId,
      diaChiIp: context.ip,
      requestId: context.requestId,
    });
  }

  async doiMatKhau(
    nguoiDungId: string,
    tenDangNhap: string,
    phienHienTaiId: string,
    input: { matKhauHienTai: string; matKhauMoi: string },
    context: { ip: string | null; requestId: string | null },
  ): Promise<void> {
    const user = await this.repo.timNguoiDungTheoId(nguoiDungId);
    if (!user) throw new UnauthorizedException('Không tìm thấy tài khoản.');

    const dungMatKhau = await this.passwordService.kiemTraMatKhau(
      input.matKhauHienTai,
      user.matKhauHash,
    );
    if (!dungMatKhau) {
      throw new BadRequestException('Mật khẩu hiện tại không chính xác.');
    }
    if (input.matKhauHienTai === input.matKhauMoi) {
      throw new BadRequestException('Mật khẩu mới phải khác mật khẩu hiện tại.');
    }

    const hashMoi = await this.passwordService.bamMatKhau(input.matKhauMoi);
    await this.repo.capNhatMatKhau(user.id, hashMoi);
    this.xoaCacheAnHanCuaNguoiDung(user.id);
    // Thu hoi cac phien khac sau khi doi mat khau
    await this.repo.thuHoiTatCaPhienCuaNguoiDung(user.id, 'DOI_MAT_KHAU');

    await this.auditLog.ghi({
      nguoiThucHienId: user.id,
      tenNguoiThucHien: tenDangNhap,
      hanhDong: 'DOI_MAT_KHAU',
      doiTuong: 'NGUOI_DUNG',
      doiTuongId: user.id,
      diaChiIp: context.ip,
      requestId: context.requestId,
      duLieuSau: { thuHoiPhienKhac: true, phienThucHien: phienHienTaiId },
    });
  }

  async thietLapMfa(nguoiDungId: string, tenDangNhap: string) {
    if (typeof this.repo.timNguoiDungTheoId === 'function') {
      const user = await this.repo.timNguoiDungTheoId(nguoiDungId);
      if (!user || !user.dangHoatDong || user.ngayLuuTru !== null) {
        throw new UnauthorizedException('Tài khoản hiện không khả dụng.');
      }
      if (user.mfaDaBat) {
        throw new BadRequestException({
          maLoi: 'MFA_DA_KICH_HOAT',
          thongDiep:
            'Tài khoản đã bật xác thực hai lớp. Vui lòng tắt MFA hiện tại bằng mã TOTP hợp lệ trước khi thiết lập lại.',
        });
      }
    }
    const secret = authenticator.generateSecret();
    const maHoa = this.encryptionService.maHoa(secret);
    await this.repo.capNhatMfa(nguoiDungId, false, maHoa);
    const otpauthUrl = authenticator.keyuri(tenDangNhap, 'QLTSBV-BenhVien', secret);
    return { secretThuCong: secret, otpauthUrl };
  }

  async xacNhanBatMfa(
    nguoiDungId: string,
    tenDangNhap: string,
    maTotp: string,
    context: { ip: string | null; requestId: string | null },
  ) {
    const user = await this.repo.timNguoiDungTheoId(nguoiDungId);
    if (!user?.mfaBiMatMaHoa) {
      throw new BadRequestException('Vui lòng khởi tạo thiết lập MFA trước.');
    }
    const secret = this.giaiMaMfaAnToan(user.mfaBiMatMaHoa);
    if (!this.xacThucVaGhiNhanTotp(nguoiDungId, maTotp, secret)) {
      throw new BadRequestException('Mã TOTP không đúng hoặc đã hết hạn.');
    }
    await this.repo.capNhatMfa(nguoiDungId, true, user.mfaBiMatMaHoa);
    await this.auditLog.ghi({
      nguoiThucHienId: nguoiDungId,
      tenNguoiThucHien: tenDangNhap,
      hanhDong: 'BAT_MFA_TOTP',
      doiTuong: 'NGUOI_DUNG',
      doiTuongId: nguoiDungId,
      diaChiIp: context.ip,
      requestId: context.requestId,
    });
    return { mfaDaBat: true };
  }

  async tatMfa(
    nguoiDungId: string,
    tenDangNhap: string,
    maTotp: string,
    context: { ip: string | null; requestId: string | null },
  ) {
    const user = await this.repo.timNguoiDungTheoId(nguoiDungId);
    if (!user?.mfaDaBat || !user.mfaBiMatMaHoa) {
      throw new BadRequestException('Tài khoản chưa bật xác thực hai lớp.');
    }
    const secret = this.giaiMaMfaAnToan(user.mfaBiMatMaHoa);
    if (!this.xacThucVaGhiNhanTotp(nguoiDungId, maTotp, secret)) {
      throw new BadRequestException('Mã TOTP không hợp lệ.');
    }
    await this.repo.capNhatMfa(nguoiDungId, false, null);
    await this.auditLog.ghi({
      nguoiThucHienId: nguoiDungId,
      tenNguoiThucHien: tenDangNhap,
      hanhDong: 'TAT_MFA_TOTP',
      doiTuong: 'NGUOI_DUNG',
      doiTuongId: nguoiDungId,
      diaChiIp: context.ip,
      requestId: context.requestId,
    });
    return { mfaDaBat: false };
  }

  async danhSachPhien(nguoiDungId: string, phienHienTaiId: string) {
    if (
      typeof this.repo.layHanKhongHoatDongPhien === 'function' &&
      typeof this.repo.thuHoiPhienKhongHoatDongQuaHan === 'function'
    ) {
      const cfg = await this.repo.layHanKhongHoatDongPhien(nguoiDungId);
      const hanNgay = chuanHoaHanKhongHoatDongPhienNgay(cfg?.hanKhongHoatDongPhienNgay);
      const mocQuaHan = new Date(Date.now() - hanNgay * 24 * 60 * 60_000);
      await this.repo.thuHoiPhienKhongHoatDongQuaHan(nguoiDungId, mocQuaHan, phienHienTaiId);
    }
    const list = await this.repo.danhSachPhienHoatDong(nguoiDungId);
    return list.map((p) => ({
      ...p,
      laPhienHienTai: p.id === phienHienTaiId,
    }));
  }

  async capNhatHanKhongHoatDongPhien(
    nguoiDungId: string,
    tenDangNhap: string,
    phienHienTaiId: string,
    hanMoiInput: HanKhongHoatDongPhienNgay,
    context: { ip: string | null; requestId: string | null },
  ): Promise<{ hanKhongHoatDongPhienNgay: HanKhongHoatDongPhienNgay; soPhienCuDaThuHoi: number }> {
    const hanMoi = chuanHoaHanKhongHoatDongPhienNgay(hanMoiInput);
    const cuCfg =
      typeof this.repo.layHanKhongHoatDongPhien === 'function'
        ? await this.repo.layHanKhongHoatDongPhien(nguoiDungId)
        : null;
    const hanCu = chuanHoaHanKhongHoatDongPhienNgay(cuCfg?.hanKhongHoatDongPhienNgay);

    await this.repo.capNhatHanKhongHoatDongPhien(nguoiDungId, hanMoi);

    let soPhienCuDaThuHoi = 0;
    if (typeof this.repo.thuHoiPhienKhongHoatDongQuaHan === 'function') {
      const mocQuaHan = new Date(Date.now() - hanMoi * 24 * 60 * 60_000);
      const res = await this.repo.thuHoiPhienKhongHoatDongQuaHan(
        nguoiDungId,
        mocQuaHan,
        phienHienTaiId,
      );
      soPhienCuDaThuHoi = res?.count ?? 0;
    }

    if (typeof this.repo.dongBoHetHanPhienGhiNho === 'function') {
      await this.repo.dongBoHetHanPhienGhiNho(nguoiDungId, hanMoi);
    }

    await this.auditLog.ghi({
      nguoiThucHienId: nguoiDungId,
      tenNguoiThucHien: tenDangNhap,
      hanhDong: 'CAP_NHAT_HAN_KHONG_HOAT_DONG_PHIEN',
      doiTuong: 'NGUOI_DUNG',
      doiTuongId: nguoiDungId,
      diaChiIp: context.ip,
      requestId: context.requestId,
      duLieuTruoc: { hanKhongHoatDongPhienNgay: hanCu },
      duLieuSau: {
        hanKhongHoatDongPhienNgay: hanMoi,
        soPhienCuDaThuHoi,
      },
    });

    return {
      hanKhongHoatDongPhienNgay: hanMoi,
      soPhienCuDaThuHoi,
    };
  }

  private kiemTraDuLieuAnhDaiDien(dataUrl: string): void {
    const match = /^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
    if (!match) {
      throw new BadRequestException('Ảnh đại diện phải là định dạng PNG, JPEG hoặc WebP hợp lệ.');
    }
    const loai = match[1];
    const buf = Buffer.from(match[2] ?? '', 'base64');
    if (buf.length === 0 || buf.length > 65_536) {
      throw new BadRequestException('Dung lượng ảnh đại diện không hợp lệ (tối đa 64 KB sau nén).');
    }
    const hopLePng =
      loai === 'png' &&
      buf.length >= 8 &&
      buf[0] === 0x89 &&
      buf[1] === 0x50 &&
      buf[2] === 0x4e &&
      buf[3] === 0x47 &&
      buf[4] === 0x0d &&
      buf[5] === 0x0a &&
      buf[6] === 0x1a &&
      buf[7] === 0x0a;
    const hopLeJpeg =
      loai === 'jpeg' && buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
    const hopLeWebp =
      loai === 'webp' &&
      buf.length >= 12 &&
      buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buf.subarray(8, 12).toString('ascii') === 'WEBP';
    if (!hopLePng && !hopLeJpeg && !hopLeWebp) {
      throw new BadRequestException('Nội dung tệp ảnh không khớp định dạng PNG, JPEG hoặc WebP.');
    }
  }

  async capNhatHoSoCaNhan(
    nguoiDungId: string,
    tenDangNhap: string,
    input: {
      hoTen: string;
      email?: string;
      chucDanh?: string | null;
      soDienThoai?: string | null;
      anhDaiDien?: string | null;
    },
    context: { ip: string | null; requestId: string | null },
  ): Promise<NguoiDungHienTai> {
    const existing = await this.repo.timNguoiDungTheoId(nguoiDungId);
    if (!existing || !existing.dangHoatDong || existing.ngayLuuTru !== null) {
      throw new UnauthorizedException('Tài khoản hiện không khả dụng.');
    }

    const hoTenMoi = input.hoTen.trim();
    let emailMoi: string | undefined = undefined;
    if (input.email !== undefined) {
      const chuanHoa = input.email.trim().toLowerCase();
      if (chuanHoa !== existing.email.toLowerCase()) {
        const trungEmail = await this.repo.timNguoiDungTheoEmail(chuanHoa, nguoiDungId);
        if (trungEmail) {
          throw new ConflictException('Email đã được sử dụng bởi tài khoản khác.');
        }
        emailMoi = chuanHoa;
      }
    }

    const chucDanhMoi =
      input.chucDanh !== undefined ? input.chucDanh?.trim() || null : undefined;
    const soDienThoaiMoi =
      input.soDienThoai !== undefined ? input.soDienThoai?.trim() || null : undefined;

    let anhDaiDienMoi: string | null | undefined = undefined;
    if (input.anhDaiDien !== undefined) {
      if (input.anhDaiDien === null) {
        anhDaiDienMoi = null;
      } else {
        this.kiemTraDuLieuAnhDaiDien(input.anhDaiDien);
        anhDaiDienMoi = input.anhDaiDien;
      }
    }

    let updated: Awaited<ReturnType<XacThucRepository['capNhatHoSoCaNhan']>>;
    let cheDoHienThi: CheDoHienThiKhongCoQuyen;
    try {
      [updated, cheDoHienThi] = await Promise.all([
        this.repo.capNhatHoSoCaNhan(nguoiDungId, {
          hoTen: hoTenMoi,
          email: emailMoi,
          chucDanh: chucDanhMoi,
          soDienThoai: soDienThoaiMoi,
          anhDaiDien: anhDaiDienMoi,
        }),
        this.layCheDoHienThiKhongCoQuyen(),
      ]);
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
        throw new ConflictException('Email đã được sử dụng bởi tài khoản khác.');
      }
      throw err;
    }

    await this.auditLog.ghi({
      nguoiThucHienId: nguoiDungId,
      tenNguoiThucHien: tenDangNhap,
      hanhDong: 'CAP_NHAT_HO_SO_CA_NHAN',
      doiTuong: 'NGUOI_DUNG',
      doiTuongId: nguoiDungId,
      diaChiIp: context.ip,
      requestId: context.requestId,
      duLieuTruoc: {
        hoTen: existing.hoTen,
        email: existing.email,
        chucDanh: existing.chucDanh,
        soDienThoai: existing.soDienThoai,
        coAnhDaiDien: Boolean(existing.anhDaiDien),
      },
      duLieuSau: {
        hoTen: updated.hoTen,
        email: updated.email,
        chucDanh: updated.chucDanh,
        soDienThoai: updated.soDienThoai,
        coAnhDaiDien: Boolean(updated.anhDaiDien),
      },
    });

    return this.mapNguoiDung(updated, cheDoHienThi);
  }

  async thuHoiPhienTuXa(
    nguoiDungId: string,
    tenDangNhap: string,
    phienMucTieuId: string,
    context: { ip: string | null; requestId: string | null },
  ) {
    const phien = await this.repo.timPhienTheoId(phienMucTieuId);
    if (!phien || phien.nguoiDungId !== nguoiDungId) {
      throw new ForbiddenException('Bạn không có quyền thu hồi phiên đăng nhập này.');
    }
    this.anHanXoayVongMap.delete(phienMucTieuId);
    await this.repo.thuHoiPhien(phienMucTieuId, 'NGUOI_DUNG_THU_HOI_TU_XA');
    await this.auditLog.ghi({
      nguoiThucHienId: nguoiDungId,
      tenNguoiThucHien: tenDangNhap,
      hanhDong: 'THU_HOI_PHIEN_TU_XA',
      doiTuong: 'PHIEN_DANG_NHAP',
      doiTuongId: phienMucTieuId,
      diaChiIp: context.ip,
      requestId: context.requestId,
    });
    return { daThuHoi: true };
  }
}

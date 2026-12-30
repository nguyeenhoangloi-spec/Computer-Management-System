import {
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  CheDoGuiNhacGmail,
  NguonNhacHanGmail,
  PhamViDichVuCntt,
  TinhTrangThuHoiDichVu,
  TrangThaiGuiNhacGmail,
  TrangThaiLamViec,
} from '@prisma/client';
import {
  CHE_DO_HIEN_THI_KHONG_CO_QUYEN,
  KHOA_CAU_HINH_DICH_VU_CNTT,
  MA_QUYEN,
  MA_VAI_TRO,
  PHAM_VI_DU_LIEU,
} from '@qltsbv/types';
import { describe, expect, it, vi } from 'vitest';
import type { AuditLogService } from '../../common/audit/audit-log.service';
import {
  REQUIRED_PERMISSIONS_KEY,
  type NguoiDungXacThuc,
} from '../../common/decorators/auth.decorators';
import type { PrismaService } from '../../common/prisma/prisma.service';
import { EncryptionService } from '../../common/security/encryption.service';
import { loaiBoDuLieuNhayCam } from '../../common/security/sanitize.util';
import { CauHinhService } from '../cau-hinh/cau-hinh.module';
import { DichVuCnttSchedulerService } from './dich-vu-cntt-scheduler.service';
import { DichVuCnttController } from './dich-vu-cntt.controller';
import { DichVuCnttService } from './dich-vu-cntt.service';
import type { SmtpGmailService, SmtpSendResult } from './smtp-gmail.service';

const TEST_ENC_KEY = '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef';

function makeActor(overrides: Partial<NguoiDungXacThuc> = {}): NguoiDungXacThuc {
  return {
    id: '11111111-1111-4111-8111-111111111111',
    phienId: 'sid-1',
    tenDangNhap: 'quantri.cntt',
    hoTen: 'Nguyễn Văn Quản Trị',
    email: 'quantri@benhvien.local',
    chucDanh: 'Quản trị CNTT',
    mfaDaBat: false,
    buocDoiMatKhau: false,
    cheDoHienThiKhongCoQuyen: CHE_DO_HIEN_THI_KHONG_CO_QUYEN.AN,
    phamViDuLieu: PHAM_VI_DU_LIEU.TOAN_BENH_VIEN,
    vaiTro: [{ id: 'role-1', maVaiTro: MA_VAI_TRO.ROOT, tenVaiTro: 'Root' }],
    quyen: [
      MA_QUYEN.DICH_VU_CNTT_XEM,
      MA_QUYEN.DICH_VU_CNTT_QUAN_LY,
      MA_QUYEN.CAU_HINH_QUAN_LY,
    ],
    quyenTuVaiTro: [],
    quyenRieng: [],
    khoaPhongIds: [],
    coSoIds: [],
    khoaPhongPhamVi: [],
    coSoPhamVi: [],
    ...overrides,
  };
}

const AUDIT_CTX = { ip: '127.0.0.1', requestId: 'req-test-1' };

function createTestHarness() {
  const configMap = new Map<string, { giaTri: string; ngayCapNhat: Date }>();
  const sentLogs: Array<Record<string, unknown>> = [];
  const renewalHistory: Array<Record<string, unknown>> = [];

  const mockPrisma = {
    $transaction: vi.fn(async (arg: unknown) => {
      if (typeof arg === 'function') {
        return (arg as (tx: unknown) => Promise<unknown>)(mockPrisma);
      }
      if (Array.isArray(arg)) {
        return Promise.all(arg);
      }
      return arg;
    }),
    cauHinhHeThong: {
      findMany: vi.fn(async (args?: { where?: { khoaCauHinh?: { in?: string[]; notIn?: string[] } } }) => {
        const rows: Array<{
          id: string;
          khoaCauHinh: string;
          giaTri: string;
          moTa: string | null;
          nhom: string;
          ngayCapNhat: Date;
        }> = [];
        for (const [k, v] of configMap.entries()) {
          if (args?.where?.khoaCauHinh?.in && !args.where.khoaCauHinh.in.includes(k)) continue;
          if (args?.where?.khoaCauHinh?.notIn && args.where.khoaCauHinh.notIn.includes(k)) continue;
          rows.push({
            id: `cfg-${k}`,
            khoaCauHinh: k,
            giaTri: v.giaTri,
            moTa: null,
            nhom: 'DICH_VU_CNTT',
            ngayCapNhat: v.ngayCapNhat,
          });
        }
        return rows;
      }),
      upsert: vi.fn(async (args: { where: { khoaCauHinh: string }; update: { giaTri?: string }; create: { khoaCauHinh: string; giaTri: string } }) => {
        const key = args.where.khoaCauHinh;
        const val = args.update.giaTri ?? args.create.giaTri;
        const now = new Date();
        configMap.set(key, { giaTri: val, ngayCapNhat: now });
        return { id: `cfg-${key}`, khoaCauHinh: key, giaTri: val, ngayCapNhat: now };
      }),
      findUnique: vi.fn(async (): Promise<unknown> => null),
    },
    danhMucDichVuCntt: {
      findMany: vi.fn(async (): Promise<unknown[]> => []),
      findFirst: vi.fn(async (): Promise<unknown> => null),
      findUnique: vi.fn(async (): Promise<unknown> => null),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
      count: vi.fn(async () => 0),
    },
    nhanVienBenhVien: {
      findMany: vi.fn(async (): Promise<unknown[]> => []),
      findFirst: vi.fn(async (): Promise<unknown> => null),
      findUnique: vi.fn(async (): Promise<unknown> => null),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
    dichVuNhanVien: {
      findMany: vi.fn(async (): Promise<unknown[]> => []),
      findUnique: vi.fn(async (): Promise<unknown> => null),
      count: vi.fn(async () => 0),
      upsert: vi.fn(),
      update: vi.fn(),
      updateMany: vi.fn(async () => ({ count: 0 })),
      deleteMany: vi.fn(async () => ({ count: 0 })),
    },
    dichVuHeThongCntt: {
      findMany: vi.fn(async (): Promise<unknown[]> => []),
      findFirst: vi.fn(async (): Promise<unknown> => null),
      count: vi.fn(async () => 0),
      create: vi.fn(),
      update: vi.fn(),
      updateMany: vi.fn(async () => ({ count: 0 })),
      delete: vi.fn(),
    },
    lichSuGiaHanDichVu: {
      create: vi.fn(async (args: { data: Record<string, unknown> }) => {
        renewalHistory.push(args.data);
        return { id: `ls-${renewalHistory.length}`, ...args.data, ngayTao: new Date() };
      }),
    },
    nhatKyNhacHanGmail: {
      findMany: vi.fn(async (): Promise<unknown[]> => []),
      create: vi.fn(async (args: { data: Record<string, unknown> }) => {
        const row = {
          id: `log-${sentLogs.length + 1}`,
          thoiGianGui: new Date('2026-12-19T02:00:00.000Z'),
          dichVuNhanVienId: null,
          dichVuHeThongId: null,
          danhMucDichVuId: null,
          smtpMessageId: null,
          thongBaoLoi: null,
          nguoiGuiId: null,
          ...args.data,
        };
        sentLogs.push(row);
        return row;
      }),
    },
    khoaPhong: {
      findFirst: vi.fn(async (): Promise<unknown> => null),
    },
  };

  const configService = new ConfigService({
    APP_ENCRYPTION_KEY: TEST_ENC_KEY,
  });
  const encryption = new EncryptionService(configService);
  const auditLog = {
    ghi: vi.fn(async () => undefined),
  };
  const smtpGmail = {
    guiEmail: vi.fn(
      async (_config?: unknown, _msg?: { to: string[]; subject?: string }): Promise<SmtpSendResult> => ({
        ok: true,
        messageId: '<msg-1@gmail.com>',
        accepted: ['cntt@benhvien.local'],
      }),
    ),
    kiemTraKetNoiVaGuiThu: vi.fn(
      async (): Promise<SmtpSendResult> => ({
        ok: true,
        messageId: '<test-msg@gmail.com>',
        accepted: ['admin@benhvien.local'],
      }),
    ),
  };

  const service = new DichVuCnttService(
    mockPrisma as unknown as PrismaService,
    configService,
    encryption,
    auditLog as unknown as AuditLogService,
    smtpGmail as unknown as SmtpGmailService,
  );

  return {
    service,
    mockPrisma,
    configMap,
    encryption,
    auditLog,
    smtpGmail,
    sentLogs,
    renewalHistory,
  };
}

describe('DichVuCnttService', () => {
  it('chan xoa danh muc dich vu (409 Conflict) khi dang co nhan vien hoac he thong su dung', async () => {
    const { service, mockPrisma } = createTestHarness();
    const actor = makeActor();

    mockPrisma.danhMucDichVuCntt.findFirst.mockResolvedValueOnce({
      id: 'dm-1',
      maKhoa: 'CHU_KY_SO',
      maDichVu: '02',
      tenDichVu: 'Chữ ký số',
      ngayLuuTru: null,
    });
    mockPrisma.dichVuNhanVien.count.mockResolvedValueOnce(3);
    mockPrisma.dichVuHeThongCntt.count.mockResolvedValueOnce(0);

    await expect(service.xoaDanhMuc('dm-1', actor, AUDIT_CTX)).rejects.toThrow(ConflictException);
    expect(mockPrisma.danhMucDichVuCntt.delete).not.toHaveBeenCalled();
    expect(mockPrisma.danhMucDichVuCntt.update).not.toHaveBeenCalled();
  });

  it('xoaNhanVien va xoaDichVuHeThong thuc hien hard-delete (giai phong khoa unique)', async () => {
    const { service, mockPrisma, auditLog } = createTestHarness();
    const actor = makeActor();

    // 1. xoaNhanVien -> hard-delete NhanVienBenhVien (giai phong maNhanVien & soCccd)
    mockPrisma.nhanVienBenhVien.findFirst.mockResolvedValueOnce({
      id: 'nv-1',
      maNhanVien: 'NV-TEST-01',
      hoTen: 'BS. Kiểm Thử',
      soCccd: '079099999901',
      khoaPhongId: null,
      tenKhoaPhong: 'Khoa Khám bệnh',
      khoaPhong: null,
      dichVu: [{ id: 'dv-1' }],
    });
    const resNv = await service.xoaNhanVien('nv-1', actor, AUDIT_CTX);
    expect(resNv).toEqual({ id: 'nv-1' });
    expect(mockPrisma.nhanVienBenhVien.delete).toHaveBeenCalledWith({ where: { id: 'nv-1' } });
    expect(mockPrisma.nhanVienBenhVien.update).not.toHaveBeenCalled();

    // 2. xoaDichVuHeThong -> hard-delete DichVuHeThongCntt
    mockPrisma.dichVuHeThongCntt.findFirst.mockResolvedValueOnce({
      id: 'ht-1',
      khoaPhongId: null,
      donViSuDung: 'Toàn bệnh viện',
      tenDoiTuong: 'Tên miền kiểm thử',
      thongTinQuanLy: 'test.benhvien.local',
      khoaPhong: null,
      lichSuGiaHan: [],
    });
    const resHt = await service.xoaDichVuHeThong('ht-1', actor, AUDIT_CTX);
    expect(resHt).toEqual({ id: 'ht-1' });
    expect(mockPrisma.dichVuHeThongCntt.delete).toHaveBeenCalledWith({ where: { id: 'ht-1' } });
    expect(mockPrisma.dichVuHeThongCntt.update).not.toHaveBeenCalled();

    // Ca 2 thao tac xoa deu ghi AuditLog duLieuTruoc
    expect(auditLog.ghi).toHaveBeenCalledTimes(2);
  });

  it('bao toan maTruong cu khi cap nhat nhan truong tuy chinh trong danh muc dich vu', async () => {
    const { service, mockPrisma } = createTestHarness();
    const actor = makeActor();

    mockPrisma.danhMucDichVuCntt.findFirst.mockResolvedValueOnce({
      id: 'dm-1',
      maKhoa: 'CHU_KY_SO',
      maDichVu: '02',
      tenDichVu: 'Chữ ký số',
      moTaQuanLy: 'Chứng thư số',
      nhanThongTinChinh: 'Serial',
      placeholderThongTinChinh: '',
      phamVi: PhamViDichVuCntt.CA_NHAN,
      macDinhCoThoiHan: true,
      macDinhHienThiNhanVien: true,
      dangSuDung: true,
      thuTu: 2,
      truongThongTin: [
        {
          id: 'cks-ncc',
          maTruong: 'nhaCungCapCa',
          nhan: 'Nhà cung cấp CA',
          loai: 'select',
          tuyChon: ['Viettel-CA', 'VNPT-CA'],
        },
      ],
      nguoiPhuTrachMacDinh: null,
      emailThongBaoMacDinh: [],
      ngayTao: new Date(),
      ngayCapNhat: new Date(),
      ngayLuuTru: null,
    });

    let savedFields: unknown;
    mockPrisma.danhMucDichVuCntt.update.mockImplementationOnce(
      async (args: { data: { truongThongTin?: unknown } }) => {
        savedFields = args.data.truongThongTin;
        return {
          id: 'dm-1',
          maKhoa: 'CHU_KY_SO',
          maDichVu: '02',
          tenDichVu: 'Chữ ký số',
          moTaQuanLy: 'Chứng thư số',
          nhanThongTinChinh: 'Serial',
          placeholderThongTinChinh: '',
          phamVi: PhamViDichVuCntt.CA_NHAN,
          macDinhCoThoiHan: true,
          macDinhHienThiNhanVien: true,
          dangSuDung: true,
          thuTu: 2,
          truongThongTin: savedFields,
          nguoiPhuTrachMacDinh: null,
          emailThongBaoMacDinh: [],
          ngayTao: new Date(),
          ngayCapNhat: new Date(),
          ngayLuuTru: null,
        };
      },
    );

    const updated = await service.capNhatDanhMuc(
      'dm-1',
      {
        truongThongTin: [
          {
            id: 'cks-ncc',
            maTruong: 'tenMoiKhacBiDoi',
            nhan: 'Đơn vị cấp chứng thư số',
            loai: 'select',
            tuyChon: ['Viettel-CA', 'VNPT-CA'],
            batBuoc: false,
            hienThiTomTat: true,
          },
        ],
      },
      actor,
      AUDIT_CTX,
    );

    expect(updated.truongThongTin[0]?.maTruong).toBe('nhaCungCapCa');
    expect(updated.truongThongTin[0]?.nhan).toBe('Đơn vị cấp chứng thư số');
  });

  it('danh dau nghi viec khong tu bia ly do va cho phep khoi phuc lam viec ngay lap tuc truoc khi thu hoi het', async () => {
    const { service, mockPrisma } = createTestHarness();
    const actor = makeActor();
    const baseNv = {
      id: 'nv-1',
      maNhanVien: 'NV-0001',
      hoTen: 'BS. Nguyễn Văn A',
      soCccd: '079090000001',
      ngaySinh: null,
      gioiTinh: 'Nam',
      khoaPhongId: null,
      tenKhoaPhong: 'Khoa Khám bệnh',
      chucDanh: 'Bác sĩ',
      soDienThoai: null,
      emailCaNhan: null,
      trangThaiLamViec: TrangThaiLamViec.DANG_LAM_VIEC,
      ngayNghiViec: null,
      lyDoNghiViec: null,
      daHoanTatThuHoi: false,
      ngayHoanTatThuHoi: null,
      nguoiXacNhanThuHoi: null,
      ngayTao: new Date(),
      ngayCapNhat: new Date(),
      ngayLuuTru: null,
      khoaPhong: null,
      dichVu: [],
    };

    mockPrisma.nhanVienBenhVien.findFirst.mockResolvedValueOnce(baseNv);
    mockPrisma.nhanVienBenhVien.update.mockImplementationOnce(
      async (args: { data: Record<string, unknown> }) => ({
        ...baseNv,
        ...args.data,
      }),
    );

    const offboarded = await service.danhDauNghiViec(
      'nv-1',
      { ngayNghiViec: '2026-12-19', lyDoNghiViec: '   ' },
      actor,
      AUDIT_CTX,
    );
    expect(offboarded.trangThaiLamViec).toBe(TrangThaiLamViec.DA_NGHI_VIEC);
    expect(offboarded.lyDoNghiViec).toBeNull();
    expect(offboarded.daHoanTatThuHoi).toBe(false);

    // Khoi phuc ngay lap tuc du daHoanTatThuHoi van la false
    const offboardedRow = {
      ...baseNv,
      trangThaiLamViec: TrangThaiLamViec.DA_NGHI_VIEC,
      ngayNghiViec: new Date('2026-12-19T00:00:00.000Z'),
      daHoanTatThuHoi: false,
    };
    mockPrisma.nhanVienBenhVien.findFirst.mockResolvedValueOnce(offboardedRow);
    mockPrisma.nhanVienBenhVien.update.mockImplementationOnce(
      async (args: { data: Record<string, unknown> }) => ({
        ...offboardedRow,
        ...args.data,
      }),
    );

    const restored = await service.khoiPhucLamViec('nv-1', actor, AUDIT_CTX);
    expect(restored.trangThaiLamViec).toBe(TrangThaiLamViec.DANG_LAM_VIEC);
    expect(restored.ngayNghiViec).toBeNull();
  });

  it('hoanTatThuHoi chan khi con dich vu chua thu hoi va ghi nguoiXacNhanThuHoi = actor.hoTen khi da thu hoi du', async () => {
    const { service, mockPrisma } = createTestHarness();
    const actor = makeActor({ hoTen: 'Trần Thị Quản Trị' });
    const offNv = {
      id: 'nv-2',
      maNhanVien: 'NV-0002',
      hoTen: 'ĐD. Lê Thị B',
      soCccd: '079192000002',
      ngaySinh: null,
      gioiTinh: 'Nữ',
      khoaPhongId: null,
      tenKhoaPhong: 'Khoa Nội',
      chucDanh: 'Điều dưỡng',
      soDienThoai: null,
      emailCaNhan: null,
      trangThaiLamViec: TrangThaiLamViec.DA_NGHI_VIEC,
      ngayNghiViec: new Date('2026-12-18T00:00:00.000Z'),
      lyDoNghiViec: null,
      daHoanTatThuHoi: false,
      ngayHoanTatThuHoi: null,
      nguoiXacNhanThuHoi: null,
      ngayTao: new Date(),
      ngayCapNhat: new Date(),
      ngayLuuTru: null,
      khoaPhong: null,
      dichVu: [],
    };

    mockPrisma.nhanVienBenhVien.findFirst.mockResolvedValueOnce(offNv);
    mockPrisma.dichVuNhanVien.count.mockResolvedValueOnce(2);
    await expect(service.hoanTatThuHoi('nv-2', actor, AUDIT_CTX)).rejects.toThrow(
      BadRequestException,
    );

    mockPrisma.nhanVienBenhVien.findFirst.mockResolvedValueOnce(offNv);
    mockPrisma.dichVuNhanVien.count.mockResolvedValueOnce(0);
    mockPrisma.nhanVienBenhVien.update.mockImplementationOnce(
      async (args: { data: Record<string, unknown> }) => ({
        ...offNv,
        ...args.data,
      }),
    );

    const completed = await service.hoanTatThuHoi('nv-2', actor, AUDIT_CTX);
    expect(completed.daHoanTatThuHoi).toBe(true);
    expect(completed.nguoiXacNhanThuHoi).toBe('Trần Thị Quản Trị');
  });

  it('giaHanDichVuNhanVien ghi LichSuGiaHanDichVu voi hoTen va id cua nguoi dang dang nhap', async () => {
    const { service, mockPrisma, renewalHistory } = createTestHarness();
    const actor = makeActor({ id: 'user-99', hoTen: 'Phạm Minh Quản Lý' });
    const dvRow = {
      id: 'dvnv-1',
      nhanVienId: 'nv-1',
      danhMucDichVuId: 'dm-cks',
      daCap: true,
      daKichHoat: true,
      thongTinQuanLy: 'Viettel-CA 001',
      chiTietPhu: null,
      ngayCap: new Date('2025-12-25T00:00:00.000Z'),
      ngayHetHan: new Date('2026-12-25T00:00:00.000Z'),
      tinhTrangThuHoi: TinhTrangThuHoiDichVu.CHUA_THU_HOI,
      ngayThuHoi: null,
      ghiChuThuHoi: null,
      nguoiPhuTrach: null,
      emailThongBao: [],
      giaTriTruong: {},
      ghiChu: null,
      ngayTao: new Date(),
      ngayCapNhat: new Date(),
      lichSuGiaHan: [],
    };
    const nvRow = {
      id: 'nv-1',
      maNhanVien: 'NV-0001',
      hoTen: 'BS. Nguyễn Văn A',
      soCccd: '079090000001',
      ngaySinh: null,
      gioiTinh: 'Nam',
      khoaPhongId: null,
      tenKhoaPhong: 'Khoa Cấp cứu',
      chucDanh: 'Bác sĩ',
      soDienThoai: null,
      emailCaNhan: null,
      trangThaiLamViec: TrangThaiLamViec.DANG_LAM_VIEC,
      ngayNghiViec: null,
      lyDoNghiViec: null,
      daHoanTatThuHoi: false,
      ngayHoanTatThuHoi: null,
      nguoiXacNhanThuHoi: null,
      ngayTao: new Date(),
      ngayCapNhat: new Date(),
      ngayLuuTru: null,
      khoaPhong: null,
      dichVu: [dvRow],
    };

    mockPrisma.nhanVienBenhVien.findFirst.mockResolvedValueOnce(nvRow).mockResolvedValueOnce(nvRow);
    mockPrisma.dichVuNhanVien.update.mockResolvedValueOnce(dvRow);

    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-06-15T08:00:00.000Z'));
    try {
      await service.giaHanDichVuNhanVien('nv-1', 'dm-cks', { soNam: 1 }, actor, AUDIT_CTX);
    } finally {
      vi.useRealTimers();
    }

    expect(renewalHistory).toHaveLength(1);
    expect(renewalHistory[0]?.['nguoiThucHien']).toBe('Phạm Minh Quản Lý');
    expect(renewalHistory[0]?.['nguoiThucHienId']).toBe('user-99');
    expect((renewalHistory[0]?.['hanMoi'] as Date).toISOString().slice(0, 10)).toBe('2027-12-25');
  });

  it('luuDichVuNhanVien kiem tra truong bat buoc (tr.batBuoc) khi daCap = true', async () => {
    const { service, mockPrisma } = createTestHarness();
    const actor = makeActor();
    mockPrisma.nhanVienBenhVien.findFirst.mockResolvedValueOnce({
      id: 'nv-1',
      maNhanVien: 'NV-0001',
      hoTen: 'BS. A',
      soCccd: '079090000001',
      khoaPhongId: null,
      tenKhoaPhong: 'Khoa Nội',
      khoaPhong: null,
      dichVu: [],
    });
    mockPrisma.danhMucDichVuCntt.findFirst.mockResolvedValueOnce({
      id: 'dm-ai',
      tenDichVu: 'Tài khoản AI',
      truongThongTin: [
        {
          id: 'ai-1',
          maTruong: 'nenTangAi',
          nhan: 'Nền tảng AI',
          loai: 'select',
          tuyChon: ['ChatGPT', 'Gemini'],
          batBuoc: true,
        },
      ],
    });

    await expect(
      service.luuDichVuNhanVien(
        'nv-1',
        'dm-ai',
        {
          daCap: true,
          daKichHoat: true,
          thongTinQuanLy: 'ai-user@benhvien.local',
          emailThongBao: [],
          giaTriTruong: {},
        },
        actor,
        AUDIT_CTX,
      ),
    ).rejects.toThrow(BadRequestException);
  });

  it('luuDichVuNhanVien cho phep danh dau nhanh da co (chiDanhDauCo = true) khi chua co thongTinQuanLy va truong bat buoc', async () => {
    const { service, mockPrisma } = createTestHarness();
    const actor = makeActor();
    const now = new Date('2026-12-29T08:00:00.000Z');
    const nvBase = {
      id: 'nv-1',
      maNhanVien: 'NV-0001',
      hoTen: 'BS. A',
      soCccd: '079090000001',
      ngaySinh: null,
      gioiTinh: null,
      khoaPhongId: null,
      tenKhoaPhong: 'Khoa Nội',
      chucDanh: 'Bác sĩ',
      soDienThoai: null,
      emailCaNhan: null,
      trangThaiLamViec: TrangThaiLamViec.DANG_LAM_VIEC,
      ngayNghiViec: null,
      lyDoNghiViec: null,
      daHoanTatThuHoi: false,
      ngayHoanTatThuHoi: null,
      nguoiXacNhanThuHoi: null,
      ngayTao: now,
      ngayCapNhat: now,
      khoaPhong: null,
      dichVu: [],
    };
    mockPrisma.nhanVienBenhVien.findFirst
      .mockResolvedValueOnce(nvBase)
      .mockResolvedValueOnce({
        ...nvBase,
        dichVu: [
          {
            id: 'dv-nv-1',
            nhanVienId: 'nv-1',
            danhMucDichVuId: 'dm-ai',
            daCap: true,
            daKichHoat: true,
            thongTinQuanLy: '',
            chiTietPhu: null,
            ngayCap: new Date('2026-12-29T00:00:00.000Z'),
            ngayHetHan: null,
            tinhTrangThuHoi: TinhTrangThuHoiDichVu.CHUA_THU_HOI,
            ngayThuHoi: null,
            ghiChuThuHoi: null,
            nguoiPhuTrach: null,
            emailThongBao: [],
            giaTriTruong: {},
            ghiChu: null,
            ngayTao: now,
            ngayCapNhat: now,
            lichSuGiaHan: [],
          },
        ],
      });
    mockPrisma.danhMucDichVuCntt.findFirst.mockResolvedValueOnce({
      id: 'dm-ai',
      tenDichVu: 'Tài khoản AI',
      truongThongTin: [
        {
          id: 'ai-1',
          maTruong: 'nenTangAi',
          nhan: 'Nền tảng AI',
          loai: 'select',
          tuyChon: ['ChatGPT', 'Gemini'],
          batBuoc: true,
        },
      ],
    });
    mockPrisma.dichVuNhanVien.upsert.mockResolvedValueOnce({ id: 'dv-nv-1' });

    const res = await service.luuDichVuNhanVien(
      'nv-1',
      'dm-ai',
      {
        daCap: true,
        daKichHoat: true,
        chiDanhDauCo: true,
        thongTinQuanLy: '',
        emailThongBao: [],
        giaTriTruong: {},
      },
      actor,
      AUDIT_CTX,
    );

    expect(mockPrisma.dichVuNhanVien.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        create: expect.objectContaining({
          daCap: true,
          daKichHoat: true,
          thongTinQuanLy: '',
        }),
      }),
    );
    expect(res.dichVu['dm-ai']?.daCap).toBe(true);
    expect(res.dichVu['dm-ai']?.thongTinQuanLy).toBe('');
  });

  it('ma hoa App Password bang AES-256-GCM, che khoi response/audit va chong lo sang host khac khi kiemTraSmtp', async () => {
    const { service, configMap, encryption, auditLog, smtpGmail, sentLogs } = createTestHarness();
    const actor = makeActor();
    const secretPw = 'abcd efgh ijkl mnop';

    const { trangThaiSmtp } = await service.capNhatSmtp(
      {
        smtpHost: 'smtp.gmail.com',
        smtpPort: 465,
        smtpSecure: true,
        smtpUser: 'cntt.bv@gmail.com',
        fromName: 'Phòng CNTT Bệnh viện',
        appPassword: secretPw,
      },
      actor,
      AUDIT_CTX,
    );

    expect(trangThaiSmtp.daCoMatKhau).toBe(true);
    expect(trangThaiSmtp.sanSangGui).toBe(true);
    expect(JSON.stringify(trangThaiSmtp)).not.toContain(secretPw);

    const encStored = configMap.get(KHOA_CAU_HINH_DICH_VU_CNTT.SMTP_APP_PASSWORD_ENC)?.giaTri ?? '';
    expect(encStored.startsWith('v1:')).toBe(true);
    expect(encryption.giaiMa(encStored)).toBe(secretPw);

    // Audit log khong bao gio chua plaintext password
    expect(JSON.stringify(auditLog.ghi.mock.calls)).not.toContain(secretPw);

    // Giu nguyen mat khau khi bo trong appPassword tren cung host + user
    const kept = await service.capNhatSmtp(
      {
        smtpHost: 'smtp.gmail.com',
        smtpPort: 587,
        smtpSecure: false,
        smtpUser: 'cntt.bv@gmail.com',
        fromName: 'Phòng CNTT',
        appPassword: '',
      },
      actor,
      AUDIT_CTX,
    );
    expect(kept.trangThaiSmtp.daCoMatKhau).toBe(true);

    // Chan doi host ma khong nhap mat khau moi
    await expect(
      service.capNhatSmtp(
        {
          smtpHost: 'evil-smtp.example.org',
          smtpPort: 587,
          smtpSecure: false,
          smtpUser: 'cntt.bv@gmail.com',
          fromName: 'Phòng CNTT',
          appPassword: '',
        },
        actor,
        AUDIT_CTX,
      ),
    ).rejects.toThrow(BadRequestException);

    // kiemTraSmtp khong gui mat khau da luu sang host khac
    const evilTest = await service.kiemTraSmtp(
      {
        emailNhanThu: 'admin@benhvien.local',
        smtpHost: 'evil-smtp.example.org',
      },
      actor,
      AUDIT_CTX,
    );
    expect(evilTest.thanhCong).toBe(false);
    expect(evilTest.maLoi).toBe('CHUA_CAU_HINH');
    expect(smtpGmail.kiemTraKetNoiVaGuiThu).not.toHaveBeenCalled();

    // kiemTraSmtp dung host/user da luu -> gui mail kiem tra that va luu nhat ky KIEM_TRA
    const okTest = await service.kiemTraSmtp(
      { emailNhanThu: 'admin@benhvien.local' },
      actor,
      AUDIT_CTX,
    );
    expect(okTest.thanhCong).toBe(true);
    expect(smtpGmail.kiemTraKetNoiVaGuiThu).toHaveBeenCalledTimes(1);
    expect(sentLogs).toHaveLength(1);
    expect(sentLogs[0]?.['cheDoGui']).toBe(CheDoGuiNhacGmail.KIEM_TRA);
    expect(sentLogs[0]?.['trangThaiGui']).toBe(TrangThaiGuiNhacGmail.THANH_CONG);
  });

  it('guiNhacGmailThuCong gui email that va ghi nhan THANH_CONG / THAT_BAI vao NhatKyNhacHanGmail', async () => {
    const { service, mockPrisma, configMap, encryption, smtpGmail, sentLogs } = createTestHarness();
    const actor = makeActor();

    // Chua cau hinh SMTP -> bao loi ro rang
    await expect(
      service.guiNhacGmailThuCong(
        {
          danhSach: [
            {
              nguon: NguonNhacHanGmail.NHAN_VIEN,
              dichVuNhanVienId: '22222222-2222-4222-8222-222222222222',
            },
          ],
        },
        actor,
        AUDIT_CTX,
      ),
    ).rejects.toThrow(BadRequestException);

    // Cau hinh SMTP hop le
    configMap.set(KHOA_CAU_HINH_DICH_VU_CNTT.SMTP_HOST, {
      giaTri: 'smtp.gmail.com',
      ngayCapNhat: new Date(),
    });
    configMap.set(KHOA_CAU_HINH_DICH_VU_CNTT.SMTP_USER, {
      giaTri: 'cntt@gmail.com',
      ngayCapNhat: new Date(),
    });
    configMap.set(KHOA_CAU_HINH_DICH_VU_CNTT.SMTP_APP_PASSWORD_ENC, {
      giaTri: encryption.maHoa('abcd efgh ijkl mnop'),
      ngayCapNhat: new Date(),
    });

    mockPrisma.dichVuNhanVien.findUnique.mockResolvedValueOnce({
      id: '22222222-2222-4222-8222-222222222222',
      danhMucDichVuId: 'dm-cks',
      daCap: true,
      daKichHoat: true,
      thongTinQuanLy: 'Viettel-CA #01',
      ngayHetHan: new Date('2026-12-22T00:00:00.000Z'),
      nguoiPhuTrach: 'Tổ CNTT',
      emailThongBao: ['it@benhvien.local'],
      nhanVien: {
        id: 'nv-1',
        maNhanVien: 'NV-0001',
        hoTen: 'BS. Nguyễn Văn A',
        khoaPhongId: null,
        tenKhoaPhong: 'Khoa Cấp cứu',
        ngayLuuTru: null,
        khoaPhong: null,
      },
      danhMucDichVu: {
        id: 'dm-cks',
        tenDichVu: 'Chữ ký số',
        nguoiPhuTrachMacDinh: null,
        emailThongBaoMacDinh: [],
      },
    });
    mockPrisma.dichVuHeThongCntt.findFirst.mockResolvedValueOnce({
      id: '33333333-3333-4333-8333-333333333333',
      danhMucDichVuId: 'dm-dom',
      khoaPhongId: null,
      donViSuDung: 'Toàn bệnh viện',
      tenDoiTuong: 'Cổng thông tin',
      thongTinQuanLy: 'benhvien.org',
      ngayHetHan: new Date('2026-12-20T00:00:00.000Z'),
      nguoiPhuTrach: 'Tổ Hạ tầng',
      emailThongBao: ['infra@benhvien.local'],
      khoaPhong: null,
      danhMucDichVu: {
        id: 'dm-dom',
        tenDichVu: 'Domain – Tên miền',
        nguoiPhuTrachMacDinh: null,
        emailThongBaoMacDinh: [],
      },
    });

    smtpGmail.guiEmail
      .mockResolvedValueOnce({
        ok: true,
        messageId: '<ok-1@gmail.com>',
        accepted: ['it@benhvien.local'],
      })
      .mockResolvedValueOnce({
        ok: false,
        maLoi: 'LOI_GUI_THU',
        thongDiep: 'Hộp thư không tồn tại',
      });

    const result = await service.guiNhacGmailThuCong(
      {
        danhSach: [
          {
            nguon: NguonNhacHanGmail.NHAN_VIEN,
            dichVuNhanVienId: '22222222-2222-4222-8222-222222222222',
          },
          {
            nguon: NguonNhacHanGmail.HE_THONG,
            dichVuHeThongId: '33333333-3333-4333-8333-333333333333',
          },
        ],
      },
      actor,
      AUDIT_CTX,
    );

    expect(result.tongYeuCau).toBe(2);
    expect(result.soThanhCong).toBe(1);
    expect(result.soThatBai).toBe(1);
    expect(result.soBoQua).toBe(0);
    expect(sentLogs).toHaveLength(2);
    expect(sentLogs[0]?.['trangThaiGui']).toBe(TrangThaiGuiNhacGmail.THANH_CONG);
    expect(sentLogs[1]?.['trangThaiGui']).toBe(TrangThaiGuiNhacGmail.THAT_BAI);
  });

  it('chayQuetNhacHanTuDong chong gui trung theo (ngayQuet, mocId, dichVuId) va mutex scheduler chong chay chong', async () => {
    const { service, mockPrisma, configMap, encryption, smtpGmail } = createTestHarness();

    configMap.set(KHOA_CAU_HINH_DICH_VU_CNTT.REMINDER_ENABLED, {
      giaTri: 'true',
      ngayCapNhat: new Date(),
    });
    configMap.set(KHOA_CAU_HINH_DICH_VU_CNTT.REMINDER_TIME_HHMM, {
      giaTri: '08:00',
      ngayCapNhat: new Date(),
    });
    configMap.set(KHOA_CAU_HINH_DICH_VU_CNTT.REMINDER_DEFAULT_EMAILS, {
      giaTri: JSON.stringify(['cntt@benhvien.local']),
      ngayCapNhat: new Date(),
    });
    configMap.set(KHOA_CAU_HINH_DICH_VU_CNTT.SMTP_HOST, {
      giaTri: 'smtp.gmail.com',
      ngayCapNhat: new Date(),
    });
    configMap.set(KHOA_CAU_HINH_DICH_VU_CNTT.SMTP_USER, {
      giaTri: 'cntt@gmail.com',
      ngayCapNhat: new Date(),
    });
    configMap.set(KHOA_CAU_HINH_DICH_VU_CNTT.SMTP_APP_PASSWORD_ENC, {
      giaTri: encryption.maHoa('abcd efgh ijkl mnop'),
      ngayCapNhat: new Date(),
    });

    // 2026-12-19 07:30 GMT+7 = 00:30 UTC -> chua den gio 08:00 -> khong chay
    const beforeTime = await service.chayQuetNhacHanTuDong(new Date('2026-12-19T00:30:00.000Z'));
    expect(beforeTime.daChay).toBe(false);

    // 2026-12-19 08:15 GMT+7 = 01:15 UTC -> den gio -> 1 muc da gui trung, 1 muc chua gui
    mockPrisma.dichVuNhanVien.findMany.mockResolvedValueOnce([
      {
        id: 'dv-da-gui',
        danhMucDichVuId: 'dm-1',
        thongTinQuanLy: 'CA-01',
        ngayHetHan: new Date('2026-12-22T00:00:00.000Z'), // con 3 ngay -> moc-3
        nguoiPhuTrach: 'CNTT',
        emailThongBao: ['it@benhvien.local'],
        nhanVien: { maNhanVien: 'NV-01', hoTen: 'BS. A', tenKhoaPhong: 'Khoa A', khoaPhong: null },
        danhMucDichVu: { tenDichVu: 'Chữ ký số', nguoiPhuTrachMacDinh: null, emailThongBaoMacDinh: [] },
      },
      {
        id: 'dv-moi',
        danhMucDichVuId: 'dm-1',
        thongTinQuanLy: 'CA-02',
        ngayHetHan: new Date('2026-12-21T00:00:00.000Z'), // con 2 ngay -> moc-3
        nguoiPhuTrach: 'CNTT',
        emailThongBao: [],
        nhanVien: { maNhanVien: 'NV-02', hoTen: 'BS. B', tenKhoaPhong: 'Khoa B', khoaPhong: null },
        danhMucDichVu: { tenDichVu: 'Chữ ký số', nguoiPhuTrachMacDinh: null, emailThongBaoMacDinh: [] },
      },
    ]);
    mockPrisma.dichVuHeThongCntt.findMany.mockResolvedValueOnce([]);
    mockPrisma.nhatKyNhacHanGmail.findMany.mockResolvedValueOnce([
      {
        mocId: 'moc-3',
        dichVuNhanVienId: 'dv-da-gui',
        dichVuHeThongId: null,
      },
    ]);

    const afterTime = await service.chayQuetNhacHanTuDong(new Date('2026-12-19T01:15:00.000Z'));
    expect(afterTime).toEqual({
      daChay: true,
      soThanhCong: 1,
      soThatBai: 0,
      soBoQuaTrung: 1,
    });
    expect(smtpGmail.guiEmail).toHaveBeenCalledTimes(1);

    // Kiem tra tu dong lay Gmail duoc cap cua nhan vien lam nguoi nhan khi dv.emailThongBao trong
    smtpGmail.guiEmail.mockClear();
    mockPrisma.dichVuNhanVien.findMany.mockResolvedValueOnce([
      {
        id: 'dv-cks-loi',
        danhMucDichVuId: 'dm-cks',
        thongTinQuanLy: 'CTS-LOI-01',
        ngayHetHan: new Date('2026-12-20T00:00:00.000Z'), // con 1 ngay -> moc-3
        nguoiPhuTrach: 'CNTT',
        emailThongBao: [],
        nhanVien: {
          maNhanVien: 'NV-0001',
          hoTen: 'Nguyễn Hoàng Lợi',
          tenKhoaPhong: 'Phòng CNTT',
          khoaPhong: null,
          dichVu: [
            {
              daCap: true,
              tinhTrangThuHoi: TinhTrangThuHoiDichVu.CHUA_THU_HOI,
              thongTinQuanLy: 'nguyenhoangloi070904@gmail.com',
              danhMucDichVu: { maKhoa: 'GMAIL', tenDichVu: 'Gmail' },
            },
          ],
        },
        danhMucDichVu: {
          tenDichVu: 'Chữ ký số',
          nguoiPhuTrachMacDinh: null,
          emailThongBaoMacDinh: [],
        },
      },
    ]);
    mockPrisma.dichVuHeThongCntt.findMany.mockResolvedValueOnce([]);
    mockPrisma.nhatKyNhacHanGmail.findMany.mockResolvedValueOnce([]);

    const resGmailCap = await service.chayQuetNhacHanTuDong(new Date('2026-12-19T01:20:00.000Z'));
    expect(resGmailCap.soThanhCong).toBe(1);
    expect(smtpGmail.guiEmail).toHaveBeenCalledTimes(1);
    expect(smtpGmail.guiEmail.mock.calls[0]?.[1]?.to).toEqual([
      'nguyenhoangloi070904@gmail.com',
    ]);

    // Kiem tra mutex cua DichVuCnttSchedulerService chong chay chong
    let resolvePending!: () => void;
    const slowService = {
      chayQuetNhacHanTuDong: vi.fn(
        () =>
          new Promise<{ daChay: boolean; soThanhCong: number; soThatBai: number; soBoQuaTrung: number }>(
            (resolve) => {
              resolvePending = () =>
                resolve({ daChay: true, soThanhCong: 0, soThatBai: 0, soBoQuaTrung: 0 });
            },
          ),
      ),
    };
    const scheduler = new DichVuCnttSchedulerService(
      slowService as unknown as DichVuCnttService,
    );
    const p1 = scheduler.thucThiChuKy();
    const p2 = scheduler.thucThiChuKy();
    expect(slowService.chayQuetNhacHanTuDong).toHaveBeenCalledTimes(1);
    resolvePending();
    await Promise.all([p1, p2]);
  });

  it('bao mat: CauHinhService chan doc/sua SMTP_APP_PASSWORD_ENC, sanitize loc appPassword va Controller gan du @RequirePermissions', async () => {
    const { mockPrisma, configMap, auditLog } = createTestHarness();
    configMap.set(KHOA_CAU_HINH_DICH_VU_CNTT.SMTP_APP_PASSWORD_ENC, {
      giaTri: 'v1:encrypted',
      ngayCapNhat: new Date(),
    });
    configMap.set('ZABBIX_SECRET_ENC', {
      giaTri: 'v1:zabbix-encrypted',
      ngayCapNhat: new Date(),
    });
    configMap.set(KHOA_CAU_HINH_DICH_VU_CNTT.SMTP_HOST, {
      giaTri: 'smtp.gmail.com',
      ngayCapNhat: new Date(),
    });

    const cauHinhSvc = new CauHinhService(
      mockPrisma as unknown as PrismaService,
      auditLog as unknown as AuditLogService,
    );
    const list = await cauHinhSvc.danhSach();
    const keys = list.map((r) => r.khoaCauHinh);
    expect(keys).not.toContain(KHOA_CAU_HINH_DICH_VU_CNTT.SMTP_APP_PASSWORD_ENC);
    expect(keys).not.toContain('ZABBIX_SECRET_ENC');
    expect(keys).toContain(KHOA_CAU_HINH_DICH_VU_CNTT.SMTP_HOST);

    await expect(
      cauHinhSvc.capNhat(
        KHOA_CAU_HINH_DICH_VU_CNTT.SMTP_APP_PASSWORD_ENC,
        'hacked',
        makeActor(),
        AUDIT_CTX,
      ),
    ).rejects.toThrow(BadRequestException);

    // Sanitize util loc sach cac khoa mat khau SMTP
    const sanitized = loaiBoDuLieuNhayCam({
      smtpHost: 'smtp.gmail.com',
      appPassword: 'secret-1',
      matKhauUngDung: 'secret-2',
      smtpPassword: 'secret-3',
      smtpAppPassword: 'secret-4',
    }) as Record<string, unknown>;
    expect(sanitized['smtpHost']).toBe('smtp.gmail.com');
    expect(sanitized['appPassword']).toBeUndefined();
    expect(sanitized['matKhauUngDung']).toBeUndefined();
    expect(sanitized['smtpPassword']).toBeUndefined();
    expect(sanitized['smtpAppPassword']).toBeUndefined();

    // Kiem tra tat ca handler cua DichVuCnttController deu co @RequirePermissions (Deny by Default)
    const proto = DichVuCnttController.prototype as unknown as Record<string, unknown>;
    const methodNames = Object.getOwnPropertyNames(DichVuCnttController.prototype).filter(
      (name) => name !== 'constructor' && name !== 'auditCtx' && typeof proto[name] === 'function',
    );
    expect(methodNames.length).toBeGreaterThanOrEqual(25);
    for (const method of methodNames) {
      const perms = Reflect.getMetadata(
        REQUIRED_PERMISSIONS_KEY,
        proto[method] as object,
      ) as string[] | undefined;
      expect(perms, `Route handler "${method}" phai khai bao @RequirePermissions`).toBeDefined();
      expect(perms!.length).toBeGreaterThan(0);
    }

    // Kiem tra dung quyen CAU_HINH_QUAN_LY cho cac route cau hinh nhac han / SMTP
    expect(
      Reflect.getMetadata(REQUIRED_PERMISSIONS_KEY, proto['capNhatCauHinhNhacHan'] as object),
    ).toEqual([MA_QUYEN.CAU_HINH_QUAN_LY]);
    expect(
      Reflect.getMetadata(REQUIRED_PERMISSIONS_KEY, proto['capNhatSmtp'] as object),
    ).toEqual([MA_QUYEN.CAU_HINH_QUAN_LY]);
    expect(
      Reflect.getMetadata(REQUIRED_PERMISSIONS_KEY, proto['kiemTraSmtp'] as object),
    ).toEqual([MA_QUYEN.CAU_HINH_QUAN_LY]);
  });
});

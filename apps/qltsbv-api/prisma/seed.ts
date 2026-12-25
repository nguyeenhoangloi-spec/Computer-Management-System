import {
  KetQuaNhatKy,
  LoaiMayTinh,
  LoaiOCung,
  MucDoQuanTrong,
  PhamViDichVuCntt,
  PhamViDuLieu,
  PrismaClient,
  TrangThaiTaiSan,
} from '@prisma/client';
import { argon2Sync, randomBytes } from 'node:crypto';
import {
  KHOA_CAU_HINH_DICH_VU_CNTT,
  MA_QUYEN,
  MA_VAI_TRO,
  QUYEN_QUAN_TRI_CO_BAN,
} from '@qltsbv/types';
import { DU_LIEU_9_TANG_BVDHNCT, OS_META } from './du-lieu-benh-vien';
import { DU_LIEU_THIET_BI_PHONG_CNTT } from './du-lieu-thiet-bi-cntt';
import { layMaNganKhoaPhong, layTienToLoaiMay, taoMaMayTinh } from './ma-may-tinh';

const prisma = new PrismaClient();

function bamMatKhauArgon2id(matKhau: string): string {
  const nonce = randomBytes(16);
  const dk = argon2Sync('argon2id', {
    message: matKhau,
    nonce,
    parallelism: 4,
    tagLength: 32,
    memory: 65536,
    passes: 3,
  });
  return `$argon2id$v=19$m=65536,t=3,p=4$${nonce.toString('base64')}$${dk.toString('base64')}`;
}

const DANH_SACH_QUYEN: Array<{ maQuyen: string; tenQuyen: string; nhomQuyen: string }> = [
  { maQuyen: MA_QUYEN.TONG_QUAN_XEM, tenQuyen: 'Xem bảng điều khiển tổng quan', nhomQuyen: 'tong_quan' },
  { maQuyen: MA_QUYEN.TAI_SAN_XEM, tenQuyen: 'Xem danh sách tài sản', nhomQuyen: 'tai_san' },
  { maQuyen: MA_QUYEN.TAI_SAN_THEM, tenQuyen: 'Thêm tài sản mới', nhomQuyen: 'tai_san' },
  { maQuyen: MA_QUYEN.TAI_SAN_SUA, tenQuyen: 'Chỉnh sửa thông tin tài sản', nhomQuyen: 'tai_san' },
  { maQuyen: MA_QUYEN.TAI_SAN_LUU_TRU, tenQuyen: 'Lưu trữ mềm tài sản', nhomQuyen: 'tai_san' },
  { maQuyen: MA_QUYEN.TAI_SAN_BAN_GIAO, tenQuyen: 'Lập phiếu bàn giao tài sản', nhomQuyen: 'tai_san' },
  { maQuyen: MA_QUYEN.TAI_SAN_DIEU_CHUYEN, tenQuyen: 'Điều chuyển tài sản giữa khoa phòng', nhomQuyen: 'tai_san' },
  { maQuyen: MA_QUYEN.TAI_SAN_THANH_LY, tenQuyen: 'Đề xuất và thanh lý tài sản', nhomQuyen: 'tai_san' },
  { maQuyen: MA_QUYEN.TAI_SAN_NHAP_DU_LIEU, tenQuyen: 'Nhập dữ liệu tài sản từ Excel', nhomQuyen: 'tai_san' },
  { maQuyen: MA_QUYEN.TAI_SAN_XUAT_DU_LIEU, tenQuyen: 'Xuất dữ liệu Excel/CSV/tem QR', nhomQuyen: 'tai_san' },
  { maQuyen: MA_QUYEN.MAY_TINH_XEM, tenQuyen: 'Xem danh sách & hồ sơ máy tính', nhomQuyen: 'may_tinh' },
  { maQuyen: MA_QUYEN.MAY_TINH_CAP_NHAT, tenQuyen: 'Cập nhật cấu hình & thông số máy tính', nhomQuyen: 'may_tinh' },
  { maQuyen: MA_QUYEN.KHOA_PHONG_XEM, tenQuyen: 'Xem cơ cấu khoa phòng và vị trí', nhomQuyen: 'khoa_phong' },
  { maQuyen: MA_QUYEN.KHOA_PHONG_QUAN_LY, tenQuyen: 'Quản lý khoa phòng và vị trí', nhomQuyen: 'khoa_phong' },
  { maQuyen: MA_QUYEN.BAO_TRI_QUAN_LY, tenQuyen: 'Quản lý bảo trì định kỳ', nhomQuyen: 'van_hanh' },
  { maQuyen: MA_QUYEN.SUA_CHUA_PHAN_CONG, tenQuyen: 'Phân công xử lý sửa chữa', nhomQuyen: 'van_hanh' },
  { maQuyen: MA_QUYEN.KIEM_KE_QUAN_LY, tenQuyen: 'Quản lý đợt kiểm kê', nhomQuyen: 'kiem_ke' },
  { maQuyen: MA_QUYEN.BAO_CAO_XUAT, tenQuyen: 'Xuất báo cáo thống kê', nhomQuyen: 'bao_cao' },
  { maQuyen: MA_QUYEN.NGUOI_DUNG_QUAN_LY, tenQuyen: 'Quản lý tài khoản người dùng', nhomQuyen: 'quan_tri' },
  { maQuyen: MA_QUYEN.VAI_TRO_QUAN_LY, tenQuyen: 'Quản lý vai trò & phân quyền', nhomQuyen: 'quan_tri' },
  { maQuyen: MA_QUYEN.NHAT_KY_XEM, tenQuyen: 'Xem nhật ký hoạt động hệ thống', nhomQuyen: 'quan_tri' },
  { maQuyen: MA_QUYEN.CAU_HINH_QUAN_LY, tenQuyen: 'Cấu hình tham số hệ thống', nhomQuyen: 'quan_tri' },
  {
    maQuyen: MA_QUYEN.THIET_BI_CNTT_XEM,
    tenQuyen: 'Xem danh mục thiết bị riêng Phòng CNTT',
    nhomQuyen: 'thiet_bi_cntt',
  },
  {
    maQuyen: MA_QUYEN.THIET_BI_CNTT_QUAN_LY,
    tenQuyen: 'Quản lý & xuất phiếu thiết bị riêng Phòng CNTT',
    nhomQuyen: 'thiet_bi_cntt',
  },
  {
    maQuyen: MA_QUYEN.DICH_VU_CNTT_XEM,
    tenQuyen: 'Xem danh sách dịch vụ CNTT & nhân viên',
    nhomQuyen: 'dich_vu_cntt',
  },
  {
    maQuyen: MA_QUYEN.DICH_VU_CNTT_QUAN_LY,
    tenQuyen: 'Quản lý dịch vụ CNTT, gia hạn & thu hồi',
    nhomQuyen: 'dich_vu_cntt',
  },
];

const CAU_HINH_VAI_TRO: Array<{
  maVaiTro: string;
  tenVaiTro: string;
  moTa: string;
  laHeThong: boolean;
  quyen: string[];
}> = [
  {
    maVaiTro: MA_VAI_TRO.ROOT,
    tenVaiTro: 'Root — Quản trị tối cao',
    moTa: 'Cấp quyền cao nhất hệ thống, sở hữu toàn bộ mọi quyền và không thể bị giới hạn.',
    laHeThong: true,
    quyen: DANH_SACH_QUYEN.map((q) => q.maQuyen),
  },
  {
    maVaiTro: MA_VAI_TRO.QUAN_TRI_CO_BAN,
    tenVaiTro: 'Quản trị cơ bản',
    moTa: 'Thao tác nghiệp vụ cơ bản (xem, thêm, sửa, nhập/xuất dữ liệu máy tính, tài sản, thiết bị CNTT, khoa phòng); không bao gồm xóa và quản trị hệ thống.',
    laHeThong: false,
    quyen: [...QUYEN_QUAN_TRI_CO_BAN],
  },
];

const MA_VAI_TRO_CU_CAN_DON = [
  'quan_tri_he_thong',
  'truong_phong_cntt',
  'quan_tri_cntt',
  'ky_thuat_vien',
  'nhan_vien_quan_ly_tai_san',
  'truong_khoa_phong',
  'nhan_vien_kiem_ke',
  'kiem_toan_vien',
  'nguoi_dung_chi_xem',
] as const;

const TEN_DANG_NHAP_CU_CAN_DON = [
  'quantri.hethong',
  'truongphong.cntt',
  'quantri.cntt',
  'kythuatvien.cntt',
  'quanly.taisan',
  'truongkhoa.khambenh',
  'nhanvien.kiemke',
  'kiemtoan.noibo',
  'chixem.hscc',
] as const;

function thongTinCpu(cpuStr?: string): { cpu: string; theHe: string; soNhan: number; soLuong: number } {
  const name = cpuStr ?? 'Intel Core i3-10105 @ 3.70GHz';
  if (name.includes('i7-13700')) return { cpu: name, theHe: 'Gen 13', soNhan: 16, soLuong: 24 };
  if (name.includes('i5-13500')) return { cpu: name, theHe: 'Gen 13', soNhan: 14, soLuong: 20 };
  if (name.includes('i5-12400')) return { cpu: name, theHe: 'Gen 12', soNhan: 6, soLuong: 12 };
  if (name.includes('i5-11400')) return { cpu: name, theHe: 'Gen 11', soNhan: 6, soLuong: 12 };
  if (name.includes('i5-10400')) return { cpu: name, theHe: 'Gen 10', soNhan: 6, soLuong: 12 };
  if (name.includes('i3-10105')) return { cpu: name, theHe: 'Gen 10', soNhan: 4, soLuong: 8 };
  return { cpu: name, theHe: 'Gen 10', soNhan: 4, soLuong: 8 };
}

function hangVaModelTuMainboard(mainboard: string, loaiMay?: LoaiMayTinh): { hang: string; model: string } {
  if (mainboard.startsWith('Dell')) return { hang: 'Dell', model: 'OptiPlex Tower' };
  if (loaiMay === LoaiMayTinh.MINI_PC) return { hang: 'Lenovo', model: 'ThinkCentre Mini PC' };
  if (mainboard.startsWith('ASUS')) return { hang: 'ASUS', model: 'Workstation PRIME H510' };
  if (mainboard.startsWith('Gigabyte')) return { hang: 'Gigabyte', model: 'Workstation H410M' };
  if (mainboard.includes('chuyên dụng')) return { hang: 'OEM Medical', model: 'Trạm chuyên dụng theo máy hãng' };
  return { hang: 'MSI', model: mainboard.replace(/^MSI\s+/i, '') };
}

async function main() {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('TUYET DOI KHONG chay seed du lieu phat trien trong moi truong production.');
  }

  const rawSeedPassword = process.env.SEED_DEFAULT_PASSWORD ?? '123456';
  if (rawSeedPassword.length < 6) {
    throw new Error(
      'SEED_DEFAULT_PASSWORD phai co it nhat 6 ky tu (khuyen nghi >= 12 ky tu cho moi truong that).',
    );
  }

  const matKhauHash = bamMatKhauArgon2id(rawSeedPassword);
  console.log('Bat dau dong bo co cau 9 tang & danh muc may tinh Benh vien Dai hoc Nam Can Tho...');

  // 1. Quyen & Vai tro
  const quyenMap = new Map<string, string>();
  for (const q of DANH_SACH_QUYEN) {
    const rec = await prisma.quyen.upsert({
      where: { maQuyen: q.maQuyen },
      update: { tenQuyen: q.tenQuyen, nhomQuyen: q.nhomQuyen },
      create: q,
    });
    quyenMap.set(q.maQuyen, rec.id);
  }

  const vaiTroMap = new Map<string, string>();
  for (const vt of CAU_HINH_VAI_TRO) {
    const role = await prisma.vaiTro.upsert({
      where: { maVaiTro: vt.maVaiTro },
      update: { tenVaiTro: vt.tenVaiTro, moTa: vt.moTa, laHeThong: vt.laHeThong },
      create: {
        maVaiTro: vt.maVaiTro,
        tenVaiTro: vt.tenVaiTro,
        moTa: vt.moTa,
        laHeThong: vt.laHeThong,
      },
    });
    vaiTroMap.set(vt.maVaiTro, role.id);

    await prisma.vaiTroQuyen.deleteMany({ where: { vaiTroId: role.id } });
    if (vt.quyen.length > 0) {
      await prisma.vaiTroQuyen.createMany({
        data: vt.quyen
          .map((ma) => quyenMap.get(ma))
          .filter((id): id is string => Boolean(id))
          .map((quyenId) => ({ vaiTroId: role.id, quyenId })),
      });
    }
  }

  // 2. Co so, Toa nha chinh 9 tang, 43 don vi & cac phong thuc te
  const coSo = await prisma.coSo.upsert({
    where: { maCoSo: 'CS-TRUNGTAM' },
    update: {
      tenCoSo: 'Bệnh viện Đại học Nam Cần Thơ',
      diaChi: 'TP. Cần Thơ',
    },
    create: {
      maCoSo: 'CS-TRUNGTAM',
      tenCoSo: 'Bệnh viện Đại học Nam Cần Thơ',
      diaChi: 'TP. Cần Thơ',
    },
  });

  const toaChinh = await prisma.toaNha.upsert({
    where: { coSoId_maToaNha: { coSoId: coSo.id, maToaNha: 'TOA-A' } },
    update: { tenToaNha: 'Tòa nhà Chính — Tầng hầm & 9 Tầng' },
    create: { coSoId: coSo.id, maToaNha: 'TOA-A', tenToaNha: 'Tòa nhà Chính — Tầng hầm & 9 Tầng' },
  });

  const tangMap = new Map<number, string>();
  for (let soTang = 0; soTang <= 9; soTang++) {
    const maTang = soTang === 0 ? 'TH' : `T${soTang}`;
    const tenTang = soTang === 0 ? 'Tầng hầm' : `Tầng ${soTang}`;
    const tang = await prisma.tang.upsert({
      where: { toaNhaId_maTang: { toaNhaId: toaChinh.id, maTang } },
      update: { tenTang, thuTu: soTang },
      create: { toaNhaId: toaChinh.id, maTang, tenTang, thuTu: soTang },
    });
    tangMap.set(soTang, tang.id);
  }

  const khoaPhongMap = new Map<string, { id: string; tangId: string; viTriTheoPhong: Map<string, string> }>();
  const danhSachKhoaIds: Array<{ id: string; ma: string }> = [];

  for (const dv of DU_LIEU_9_TANG_BVDHNCT) {
    const tangId = tangMap.get(dv.tang)!;
    const kp = await prisma.khoaPhong.upsert({
      where: { maKhoaPhong: dv.ma },
      update: {
        tenKhoaPhong: dv.ten,
        toaNhaId: toaChinh.id,
        tangId,
        truongKhoa: dv.truongKhoa,
      },
      create: {
        maKhoaPhong: dv.ma,
        tenKhoaPhong: dv.ten,
        coSoId: coSo.id,
        toaNhaId: toaChinh.id,
        tangId,
        truongKhoa: dv.truongKhoa,
      },
    });

    const viTriTheoPhong = new Map<string, string>();
    for (const ph of dv.phong) {
      const maPhong = `P-${dv.ma}-${ph.maSuffix}`;
      const maViTri = `VT-${dv.ma}-${ph.maSuffix}`;
      const phongTangId = tangMap.get(ph.tang ?? dv.tang) ?? tangId;
      const phong = await prisma.phongLamViec.upsert({
        where: { khoaPhongId_maPhong: { khoaPhongId: kp.id, maPhong } },
        update: { tenPhong: ph.tenPhong, tangId: phongTangId },
        create: {
          khoaPhongId: kp.id,
          tangId: phongTangId,
          maPhong,
          tenPhong: ph.tenPhong,
        },
      });
      const viTri = await prisma.viTri.upsert({
        where: { phongLamViecId_maViTri: { phongLamViecId: phong.id, maViTri } },
        update: { tenViTri: ph.tenPhong },
        create: {
          phongLamViecId: phong.id,
          maViTri,
          tenViTri: ph.tenPhong,
        },
      });
      viTriTheoPhong.set(ph.maSuffix, viTri.id);
    }

    khoaPhongMap.set(dv.ma, { id: kp.id, tangId, viTriTheoPhong });
    danhSachKhoaIds.push({ id: kp.id, ma: dv.ma });
  }

  // 3. Tai khoan root toi cao + 4 tai khoan quan tri co ban (cac quyen khac se cap dan sau)
  const danhSachNguoiDung: Array<{
    tenDangNhap: string;
    hoTen: string;
    email: string;
    chucDanh: string;
    maVaiTro: string;
    phamVi: PhamViDuLieu;
  }> = [
    {
      tenDangNhap: 'root',
      hoTen: 'Quản trị tối cao (Root)',
      email: 'root@qltsbv.test',
      chucDanh: 'Quản trị tối cao hệ thống',
      maVaiTro: MA_VAI_TRO.ROOT,
      phamVi: PhamViDuLieu.TOAN_BENH_VIEN,
    },
    {
      tenDangNhap: 'quantri1',
      hoTen: 'Quản trị viên 1',
      email: 'quantri1@qltsbv.test',
      chucDanh: 'Quản trị viên cơ bản',
      maVaiTro: MA_VAI_TRO.QUAN_TRI_CO_BAN,
      phamVi: PhamViDuLieu.TOAN_BENH_VIEN,
    },
    {
      tenDangNhap: 'quantri2',
      hoTen: 'Quản trị viên 2',
      email: 'quantri2@qltsbv.test',
      chucDanh: 'Quản trị viên cơ bản',
      maVaiTro: MA_VAI_TRO.QUAN_TRI_CO_BAN,
      phamVi: PhamViDuLieu.TOAN_BENH_VIEN,
    },
    {
      tenDangNhap: 'quantri3',
      hoTen: 'Quản trị viên 3',
      email: 'quantri3@qltsbv.test',
      chucDanh: 'Quản trị viên cơ bản',
      maVaiTro: MA_VAI_TRO.QUAN_TRI_CO_BAN,
      phamVi: PhamViDuLieu.TOAN_BENH_VIEN,
    },
    {
      tenDangNhap: 'quantri4',
      hoTen: 'Quản trị viên 4',
      email: 'quantri4@qltsbv.test',
      chucDanh: 'Quản trị viên cơ bản',
      maVaiTro: MA_VAI_TRO.QUAN_TRI_CO_BAN,
      phamVi: PhamViDuLieu.TOAN_BENH_VIEN,
    },
  ];

  let adminUserId = '';
  for (const u of danhSachNguoiDung) {
    const user = await prisma.nguoiDung.upsert({
      where: { tenDangNhap: u.tenDangNhap },
      update: {
        hoTen: u.hoTen,
        email: u.email,
        chucDanh: u.chucDanh,
        phamViDuLieu: u.phamVi,
        matKhauHash,
        dangHoatDong: true,
        daKhoa: false,
        khoaDenLuc: null,
        soLanDangNhapSai: 0,
        buocDoiMatKhau: false,
        ngayLuuTru: null,
      },
      create: {
        tenDangNhap: u.tenDangNhap,
        hoTen: u.hoTen,
        email: u.email,
        chucDanh: u.chucDanh,
        matKhauHash,
        phamViDuLieu: u.phamVi,
        buocDoiMatKhau: false,
      },
    });
    if (u.maVaiTro === MA_VAI_TRO.ROOT) adminUserId = user.id;

    const vaiTroId = vaiTroMap.get(u.maVaiTro)!;
    await prisma.nguoiDungVaiTro.deleteMany({ where: { nguoiDungId: user.id } });
    await prisma.nguoiDungVaiTro.create({
      data: { nguoiDungId: user.id, vaiTroId },
    });
    await prisma.nguoiDungQuyen.deleteMany({ where: { nguoiDungId: user.id } });
    await prisma.phamViKhoaPhong.deleteMany({ where: { nguoiDungId: user.id } });
  }

  // Don sach cac vai tro phan quyen san & tai khoan mau cu (chuyen FK sang root de giu nguyen du lieu)
  const obsoleteUsers = await prisma.nguoiDung.findMany({
    where: {
      OR: [
        { tenDangNhap: { in: [...TEN_DANG_NHAP_CU_CAN_DON] } },
        { tenDangNhap: { startsWith: 'test.' } },
      ],
    },
    select: { id: true },
  });
  const obsoleteUserIds = obsoleteUsers.map((u) => u.id).filter((id) => id !== adminUserId);
  if (obsoleteUserIds.length > 0 && adminUserId) {
    await prisma.yeuCauHoTro.updateMany({
      where: { nguoiTaoId: { in: obsoleteUserIds } },
      data: { nguoiTaoId: adminUserId },
    });
    await prisma.binhLuanHoTro.updateMany({
      where: { nguoiGuiId: { in: obsoleteUserIds } },
      data: { nguoiGuiId: adminUserId },
    });
    await prisma.taiSan.updateMany({
      where: { nguoiTaoId: { in: obsoleteUserIds } },
      data: { nguoiTaoId: adminUserId },
    });
    await prisma.taiSan.updateMany({
      where: { nguoiCapNhatId: { in: obsoleteUserIds } },
      data: { nguoiCapNhatId: adminUserId },
    });
    await prisma.thietBiPhongCntt.updateMany({
      where: { nguoiTaoId: { in: obsoleteUserIds } },
      data: { nguoiTaoId: adminUserId },
    });
    await prisma.thietBiPhongCntt.updateMany({
      where: { nguoiCapNhatId: { in: obsoleteUserIds } },
      data: { nguoiCapNhatId: adminUserId },
    });
    await prisma.lichSuTrangThai.updateMany({
      where: { nguoiThucHienId: { in: obsoleteUserIds } },
      data: { nguoiThucHienId: adminUserId },
    });
    await prisma.lichSuBaoTri.updateMany({
      where: { nguoiThucHienId: { in: obsoleteUserIds } },
      data: { nguoiThucHienId: adminUserId },
    });
    await prisma.dieuChuyenTaiSan.updateMany({
      where: { nguoiDeXuatId: { in: obsoleteUserIds } },
      data: { nguoiDeXuatId: adminUserId },
    });
    await prisma.dieuChuyenTaiSan.updateMany({
      where: { nguoiPheDuyetId: { in: obsoleteUserIds } },
      data: { nguoiPheDuyetId: adminUserId },
    });
    await prisma.chiTietKiemKe.updateMany({
      where: { nguoiKiemKeId: { in: obsoleteUserIds } },
      data: { nguoiKiemKeId: adminUserId },
    });
    await prisma.nhatKyHoatDong.updateMany({
      where: { nguoiThucHienId: { in: obsoleteUserIds } },
      data: { nguoiThucHienId: adminUserId },
    });
    await prisma.nguoiDung.deleteMany({ where: { id: { in: obsoleteUserIds } } });
  }

  await prisma.vaiTro.deleteMany({
    where: { maVaiTro: { in: [...MA_VAI_TRO_CU_CAN_DON] } },
  });

  // 4. Nhom tai san & Nha cung cap
  const nhomMayTinh = await prisma.nhomTaiSan.upsert({
    where: { maNhom: 'MAY_TINH' },
    update: { tenNhom: 'Máy tính' },
    create: { maNhom: 'MAY_TINH', tenNhom: 'Máy tính', laMayTinh: true },
  });
  for (const [ma, ten] of [
    ['MAY_IN', 'Máy in văn phòng & Y tế'],
    ['MAY_CHU', 'Máy chủ & Lưu trữ'],
    ['THIET_BI_MANG', 'Switch / Router / Wi-Fi'],
  ]) {
    await prisma.nhomTaiSan.upsert({
      where: { maNhom: ma },
      update: {},
      create: { maNhom: ma, tenNhom: ten, laMayTinh: false },
    });
  }

  // 5. Lam sach du lieu seed cu (duLieuGiaLap = true) va nap 259 may tinh thuc te theo 9 tang
  const seededAssets = await prisma.taiSan.findMany({
    where: { duLieuGiaLap: true },
    select: { id: true },
  });
  const seededIds = seededAssets.map((a) => a.id);

  if (seededIds.length > 0) {
    await prisma.lichSuBaoTri.deleteMany({ where: { taiSanId: { in: seededIds } } });
    await prisma.keHoachBaoTri.deleteMany({ where: { taiSanId: { in: seededIds } } });
    await prisma.phieuSuaChua.deleteMany({ where: { taiSanId: { in: seededIds } } });
    await prisma.banGiaoTaiSan.deleteMany({ where: { taiSanId: { in: seededIds } } });
    await prisma.dieuChuyenTaiSan.deleteMany({ where: { taiSanId: { in: seededIds } } });
    await prisma.thuHoiTaiSan.deleteMany({ where: { taiSanId: { in: seededIds } } });
    await prisma.thanhLyTaiSan.deleteMany({ where: { taiSanId: { in: seededIds } } });
    await prisma.yeuCauHoTro.deleteMany({ where: { taiSanId: { in: seededIds } } });
    await prisma.chiTietKiemKe.deleteMany({ where: { taiSanId: { in: seededIds } } });
    await prisma.baoHanh.deleteMany({ where: { taiSanId: { in: seededIds } } });
    await prisma.lichSuTrangThai.deleteMany({ where: { taiSanId: { in: seededIds } } });
    await prisma.taiSan.deleteMany({ where: { id: { in: seededIds } } });
  }

  // Don sach nha cung cap gia lap & dot kiem ke gia lap cu (neu khong con du lieu that tham chieu)
  await prisma.nhaCungCap.deleteMany({
    where: {
      maNhaCungCap: { in: ['NCC-01', 'NCC-02', 'NCC-03'] },
      taiSan: { none: {} },
      baoHanh: { none: {} },
    },
  });
  await prisma.dotKiemKe.deleteMany({
    where: {
      maDot: 'KK-2026-Q4',
      chiTiet: { none: {} },
    },
  });

  // Don phong & vi tri gia lap cu khong con tai san lien ket
  const validPhongKeys = new Set<string>();
  for (const dv of DU_LIEU_9_TANG_BVDHNCT) {
    for (const ph of dv.phong) {
      validPhongKeys.add(`P-${dv.ma}-${ph.maSuffix}`);
    }
  }
  const allPhongs = await prisma.phongLamViec.findMany({
    select: { id: true, maPhong: true },
  });
  const orphanPhongIds = allPhongs
    .filter((p) => !validPhongKeys.has(p.maPhong))
    .map((p) => p.id);

  if (orphanPhongIds.length > 0) {
    await prisma.viTri.deleteMany({
      where: {
        phongLamViecId: { in: orphanPhongIds },
        taiSan: { none: {} },
      },
    });
    await prisma.phongLamViec.deleteMany({
      where: {
        id: { in: orphanPhongIds },
        viTri: { none: {} },
      },
    });
  }

  let seq = 0;
  let totalWin = 0;
  let totalLinux = 0;
  const demTheoNhomMa = new Map<string, number>();

  for (const dv of DU_LIEU_9_TANG_BVDHNCT) {
    const kpEntry = khoaPhongMap.get(dv.ma)!;
    for (const ph of dv.phong) {
      const targetViTriId = kpEntry.viTriTheoPhong.get(ph.maSuffix)!;
      for (const item of ph.may) {
        seq += 1;
        const laLinux = item.os === 'LINUX' || item.os === 'LINUX_MINT';
        if (laLinux) totalLinux += 1;
        else totalWin += 1;

        const loaiMay = item.loaiMay ?? LoaiMayTinh.MAY_BAN;
        const khoaNhom = `${layTienToLoaiMay(loaiMay)}-${layMaNganKhoaPhong(dv.ma)}`;
        const sttTrongNhom = (demTheoNhomMa.get(khoaNhom) ?? 0) + 1;
        demTheoNhomMa.set(khoaNhom, sttTrongNhom);
        const code = taoMaMayTinh(loaiMay, dv.ma, sttTrongNhom);

        const osMeta = OS_META[item.os];
        const cpuInfo = thongTinCpu(item.cpu);
        const ramGb = item.ramGb ?? 8;
        const hw = hangVaModelTuMainboard(item.mainboard, item.loaiMay);

        const diskType = LoaiOCung.SSD;
        const diskCap = 256;
        const ipCoDinh = item.ipCoDinh ?? null;
        const tangPhongThuc = ph.tang ?? dv.tang;
        const subnetTang = ipCoDinh ? Number(ipCoDinh.split('.')[2] ?? tangPhongThuc) : tangPhongThuc;

        await prisma.taiSan.create({
          data: {
            maTaiSan: code,
            tenTaiSan: `${item.viTri} (${dv.ten})`,
            nhomTaiSanId: nhomMayTinh.id,
            khoaPhongId: kpEntry.id,
            viTriId: targetViTriId,
            nhaCungCapId: null,
            serialNumber: null,
            hangSanXuat: hw.hang,
            model: hw.model,
            qrCode: code,
            barcode: code,
            nguoiSuDung: item.viTri,
            nguoiPhuTrach: dv.truongKhoa,
            mucDichSuDung: dv.tang <= 2 ? 'Tiếp đón, khám chữa bệnh & HIS' : 'Chuyên môn y tế & điều hành',
            trangThai: TrangThaiTaiSan.DANG_SU_DUNG,
            mucDoQuanTrong:
              dv.ma === 'KCC' || dv.ma === 'KGM'
                ? MucDoQuanTrong.THIET_YEU
                : dv.ma === 'KKB' || dv.ma === 'CDHA' || dv.ma === 'KNS' || dv.ma === 'KXN'
                  ? MucDoQuanTrong.CAO
                  : MucDoQuanTrong.TRUNG_BINH,
            ngayMua: null,
            ngayDuaVaoSuDung: null,
            giaTriMua: null,
            hanBaoHanh: null,
            duLieuGiaLap: true,
            nguoiTaoId: adminUserId,
            mayTinh: {
              create: {
                maMayTinh: code,
                tenMay: item.viTri,
                hostname: item.hostname,
                loaiMay,
                thoiDiemKetNoiCuoi: null,
                cauHinh: {
                  create: {
                    cpu: cpuInfo.cpu,
                    theHeCpu: cpuInfo.theHe,
                    soNhan: cpuInfo.soNhan,
                    soLuong: cpuInfo.soLuong,
                    ramGb,
                    loaiRam: 'DDR4',
                    soKheRam: 2,
                    mainboard: item.mainboard,
                    biosUefi: 'UEFI 2.7',
                    gpu: 'Intel UHD Graphics 630',
                    tpmPhienBan: '2.0',
                    secureBoot: !laLinux,
                    manHinh: 'Màn hình 24 inch IPS',
                    domainWorkgroup: 'BV.NCTU.LOCAL',
                    heDieuHanh: osMeta.ten,
                    phienBanOs: null,
                    osBuild: null,
                    kienTrucOs: '64-bit',
                    trangThaiKichHoatOs: item.kichHoat ?? osMeta.kichHoatMacDinh,
                    antivirus: laLinux ? 'ClamAV Enterprise' : 'Windows Defender',
                    phienBanAntivirus: laLinux ? '1.4' : '4.18',
                    trangThaiCapNhat: 'Cập nhật mới nhất',
                    maHoaODia: !laLinux,
                    trangThaiBaoMat: 'Đạt chuẩn',
                  },
                },
                oCung: {
                  create: [
                    {
                      tenOCung: 'Lexar',
                      loaiOCung: diskType,
                      dungLuongGb: diskCap,
                      conTrongGb: null,
                      sucKhoeSmart: null,
                    },
                  ],
                },
                cardMang: {
                  create: [
                    {
                      tenAdapter: 'Realtek PCIe GbE Family Controller',
                      diaChiIp: ipCoDinh,
                      diaChiMac: null,
                      gateway: `10.1.${subnetTang}.1`,
                      dns: '10.1.1.1',
                      vlan: `${tangPhongThuc === 0 ? 'Tầng hầm' : `Tầng ${tangPhongThuc}`} | 10.1.${subnetTang}.x`,
                      laCardChinh: true,
                    },
                  ],
                },
                thietBiNgoaiVi: {
                  create: [
                    {
                      loaiThietBi: 'Màn hình',
                      tenThietBi: 'Màn hình 24 inch IPS',
                      hangSanXuat: hw.hang,
                      tinhTrang: 'Tốt',
                    },
                  ],
                },
              },
            },
            lichSuTrangThai: {
              create: [
                {
                  trangThaiTruoc: null,
                  trangThaiSau: TrangThaiTaiSan.DANG_SU_DUNG,
                  lyDo: 'Đồng bộ kiểm kê thực tế 9 tầng BVĐHNCT',
                  nguoiThucHienId: adminUserId,
                },
              ],
            },
          },
        });
      }
    }
  }

  // Don 3 ma khoa gia lap cu (HSCC, KCTCH, KDTYC) neu con ton tai
  const obsoleteCodes = ['HSCC', 'KCTCH', 'KDTYC'];
  const obsoleteDepts = await prisma.khoaPhong.findMany({
    where: { maKhoaPhong: { in: obsoleteCodes } },
    select: { id: true, maKhoaPhong: true },
  });
  const fallbackKccId = khoaPhongMap.get('KCC')?.id ?? danhSachKhoaIds[0]!.id;
  for (const obs of obsoleteDepts) {
    await prisma.banGiaoTaiSan.updateMany({
      where: { khoaPhongId: obs.id },
      data: { khoaPhongId: fallbackKccId },
    });
    await prisma.dieuChuyenTaiSan.updateMany({
      where: { tuKhoaPhongId: obs.id },
      data: { tuKhoaPhongId: fallbackKccId },
    });
    await prisma.dieuChuyenTaiSan.updateMany({
      where: { denKhoaPhongId: obs.id },
      data: { denKhoaPhongId: fallbackKccId },
    });
    await prisma.viTri.deleteMany({
      where: { phongLamViec: { khoaPhongId: obs.id }, taiSan: { none: {} } },
    });
    await prisma.phongLamViec.deleteMany({
      where: { khoaPhongId: obs.id, viTri: { none: {} } },
    });
    const conTaiSan = await prisma.taiSan.count({ where: { khoaPhongId: obs.id } });
    if (conTaiSan === 0) {
      await prisma.khoaPhong.delete({ where: { id: obs.id } });
    }
  }

  // 6. Cau hinh he thong mac dinh
  const defaultConfigs = [
    ['CANH_BAO_BAO_HANH_NGAY', '60', 'Số ngày cảnh báo trước khi hết hạn bảo hành', 'CANH_BAO'],
    ['NANG_CAP_RAM_TOI_THIEU_GB', '8', 'Ngưỡng RAM tối thiểu (dưới ngưỡng đề xuất nâng cấp)', 'KY_THUAT'],
    ['NANG_CAP_TUOI_DOI_NAM', '6', 'Số năm sử dụng đề xuất nâng cấp thay thế', 'KY_THUAT'],
    ['HEARTBEAT_MAT_LIEN_LAC_PHUT', '15', 'Số phút quá hạn heartbeat đánh dấu mất liên lạc', 'GIAM_SAT'],
    ['KHOA_TAI_KHOAN_SO_LAN_SAI', '5', 'Số lần đăng nhập sai tối đa trước khi khóa tạm thời', 'BAO_MAT'],
    [
      'MAT_KHAU_MAC_DINH_TAI_KHOAN',
      'Bvdnc@123',
      'Mật khẩu mặc định nội bộ khi cấp tài khoản mới hoặc đặt lại mật khẩu (tối thiểu 6 ký tự)',
      'BAO_MAT',
    ],
    [
      'BUOC_DOI_MAT_KHAU_LAN_DAU',
      'true',
      'Bắt buộc người dùng đổi sang mật khẩu mạnh (≥12 ký tự) ngay lần đăng nhập đầu tiên',
      'BAO_MAT',
    ],
    [
      'CHE_DO_HIEN_THI_KHONG_CO_QUYEN',
      'AN',
      'Chế độ hiển thị chức năng chưa được cấp phép: AN (ẩn hoàn toàn) hoặc HIEN_KHOA (hiện kèm ổ khóa)',
      'PHAN_QUYEN',
    ],
    [
      KHOA_CAU_HINH_DICH_VU_CNTT.REMINDER_ENABLED,
      'false',
      'Bật/tắt lịch tự động quét và gửi Gmail nhắc gia hạn dịch vụ CNTT hằng ngày',
      'DICH_VU_CNTT',
    ],
    [
      KHOA_CAU_HINH_DICH_VU_CNTT.REMINDER_TIME_HHMM,
      '08:00',
      'Giờ quét tự động gửi nhắc gia hạn dịch vụ CNTT hằng ngày (HH:mm, múi giờ Asia/Ho_Chi_Minh)',
      'DICH_VU_CNTT',
    ],
    [
      KHOA_CAU_HINH_DICH_VU_CNTT.REMINDER_DEFAULT_EMAILS,
      '[]',
      'Danh sách email mặc định nhận thông báo nhắc hạn dịch vụ CNTT (JSON array)',
      'DICH_VU_CNTT',
    ],
    [
      KHOA_CAU_HINH_DICH_VU_CNTT.REMINDER_MILESTONES_JSON,
      JSON.stringify([
        { id: 'moc-0', soNgayToiDa: 0, nhan: 'Hết hạn', tone: 'red', guiGmail: true },
        { id: 'moc-3', soNgayToiDa: 3, nhan: 'Khẩn cấp', tone: 'red', guiGmail: true },
        { id: 'moc-7', soNgayToiDa: 7, nhan: 'Sắp hết hạn', tone: 'orange', guiGmail: true },
        { id: 'moc-15', soNgayToiDa: 15, nhan: 'Cần gia hạn', tone: 'yellow', guiGmail: true },
        { id: 'moc-30', soNgayToiDa: 30, nhan: 'Sắp đến hạn', tone: 'blue', guiGmail: true },
      ]),
      'Cấu hình các mốc số ngày cảnh báo thời hạn dịch vụ CNTT (JSON array)',
      'DICH_VU_CNTT',
    ],
    [
      KHOA_CAU_HINH_DICH_VU_CNTT.SMTP_HOST,
      'smtp.gmail.com',
      'Địa chỉ máy chủ SMTP gửi nhắc gia hạn dịch vụ CNTT',
      'DICH_VU_CNTT',
    ],
    [
      KHOA_CAU_HINH_DICH_VU_CNTT.SMTP_PORT,
      '465',
      'Cổng máy chủ SMTP (465 cho SMTPS hoặc 587 cho STARTTLS)',
      'DICH_VU_CNTT',
    ],
    [
      KHOA_CAU_HINH_DICH_VU_CNTT.SMTP_SECURE,
      'true',
      'Sử dụng kết nối TLS trực tiếp (true cho cổng 465, false cho STARTTLS cổng 587)',
      'DICH_VU_CNTT',
    ],
    [
      KHOA_CAU_HINH_DICH_VU_CNTT.SMTP_USER,
      '',
      'Tài khoản Gmail dùng để gửi email nhắc gia hạn dịch vụ CNTT',
      'DICH_VU_CNTT',
    ],
    [
      KHOA_CAU_HINH_DICH_VU_CNTT.SMTP_FROM_NAME,
      'Phòng CNTT Bệnh viện',
      'Tên hiển thị của người gửi trong email nhắc hạn dịch vụ CNTT',
      'DICH_VU_CNTT',
    ],
  ];
  for (const [khoa, giaTri, moTa, nhom] of defaultConfigs) {
    await prisma.cauHinhHeThong.upsert({
      where: { khoaCauHinh: khoa },
      update: {},
      create: { khoaCauHinh: khoa, giaTri, moTa, nhom },
    });
  }

  // 6b. Danh muc 9 dich vu CNTT chuan (khong tao nhan vien / hop dong / dich vu he thong gia lap)
  const danhMucDichVuMacDinh = [
    {
      maKhoa: 'HIS_VIETTEL',
      maDichVu: '01',
      tenDichVu: 'HIS Viettel',
      moTaQuanLy: 'Tài khoản, trạng thái hoạt động',
      nhanThongTinChinh: 'Tài khoản HIS',
      placeholderThongTinChinh: 'Nhập tên tài khoản HIS',
      phamVi: PhamViDichVuCntt.CA_NHAN,
      macDinhCoThoiHan: false,
      macDinhHienThiNhanVien: true,
      thuTu: 1,
      truongThongTin: [
        {
          id: 'his-nhom-quyen',
          maTruong: 'nhomQuyen',
          nhan: 'Nhóm quyền / Phân hệ',
          loai: 'text',
          placeholder: 'VD: Bác sĩ điều trị, Kê đơn ngoại trú',
          batBuoc: false,
          hienThiTomTat: true,
        },
      ],
    },
    {
      maKhoa: 'CHU_KY_SO',
      maDichVu: '02',
      tenDichVu: 'Chữ ký số',
      moTaQuanLy: 'Chứng thư số, hạn sử dụng',
      nhanThongTinChinh: 'Chứng thư số / Serial',
      placeholderThongTinChinh: 'Nhập mã chứng thư số hoặc serial',
      phamVi: PhamViDichVuCntt.CA_NHAN,
      macDinhCoThoiHan: true,
      macDinhHienThiNhanVien: true,
      thuTu: 2,
      truongThongTin: [
        {
          id: 'cks-nha-cung-cap',
          maTruong: 'nhaCungCapCa',
          nhan: 'Nhà cung cấp CA',
          loai: 'select',
          tuyChon: ['Viettel-CA', 'VNPT-CA', 'BKAV-CA', 'FPT-CA', 'Khác'],
          batBuoc: false,
          hienThiTomTat: true,
        },
        {
          id: 'cks-hinh-thuc',
          maTruong: 'hinhThucKy',
          nhan: 'Hình thức ký',
          loai: 'select',
          tuyChon: ['Chữ ký số từ xa (MySign / SmartCA)', 'USB Token', 'SIM PKI'],
          batBuoc: false,
          hienThiTomTat: false,
        },
      ],
    },
    {
      maKhoa: 'GMAIL',
      maDichVu: '03',
      tenDichVu: 'Gmail',
      moTaQuanLy: 'Email, trạng thái tài khoản',
      nhanThongTinChinh: 'Địa chỉ email',
      placeholderThongTinChinh: 'Nhập địa chỉ email công vụ',
      phamVi: PhamViDichVuCntt.CA_NHAN,
      macDinhCoThoiHan: false,
      macDinhHienThiNhanVien: true,
      thuTu: 3,
      truongThongTin: [
        {
          id: 'gmail-2fa',
          maTruong: 'xacThuc2Lop',
          nhan: 'Xác thực 2 lớp (2FA)',
          loai: 'select',
          tuyChon: ['Đã bật 2FA', 'Chưa bật 2FA'],
          batBuoc: false,
          hienThiTomTat: false,
        },
      ],
    },
    {
      maKhoa: 'WINDOWS',
      maDichVu: '04',
      tenDichVu: 'Windows',
      moTaQuanLy: 'Bản quyền, kích hoạt',
      nhanThongTinChinh: 'Bản quyền Windows',
      placeholderThongTinChinh: 'Nhập phiên bản bản quyền và mã máy',
      phamVi: PhamViDichVuCntt.CA_NHAN,
      macDinhCoThoiHan: false,
      macDinhHienThiNhanVien: true,
      thuTu: 4,
      truongThongTin: [
        {
          id: 'win-thiet-bi',
          maTruong: 'maThietBi',
          nhan: 'Mã máy tính gắn bản quyền',
          loai: 'text',
          placeholder: 'Nhập mã máy tính',
          batBuoc: false,
          hienThiTomTat: false,
        },
      ],
    },
    {
      maKhoa: 'MICROSOFT_OFFICE',
      maDichVu: '05',
      tenDichVu: 'Microsoft Office',
      moTaQuanLy: 'Tài khoản, bản quyền, máy đăng nhập',
      nhanThongTinChinh: 'Tài khoản / Bản quyền Office',
      placeholderThongTinChinh: 'VD: khoa3ck01@bv.nctu.edu.vn',
      phamVi: PhamViDichVuCntt.CA_NHAN,
      macDinhCoThoiHan: false,
      macDinhHienThiNhanVien: true,
      thuTu: 5,
      truongThongTin: [
        {
          id: 'office-goi',
          maTruong: 'goiBanQuyen',
          nhan: 'Gói bản quyền',
          loai: 'text',
          placeholder: 'VD: Office 365 A3, Microsoft 365 Business',
          batBuoc: false,
          hienThiTomTat: true,
        },
        {
          id: 'office-may-dang-nhap',
          maTruong: 'mayDangNhap',
          nhan: 'Máy đăng nhập',
          loai: 'text',
          placeholder: 'VD: P36, Quay02, MT-BV-0102',
          batBuoc: false,
          hienThiTomTat: true,
        },
      ],
    },
    {
      maKhoa: 'TAI_KHOAN_AI',
      maDichVu: '06',
      tenDichVu: 'Tài khoản AI',
      moTaQuanLy: 'ChatGPT, Gemini, Claude…',
      nhanThongTinChinh: 'Tài khoản / Gói AI',
      placeholderThongTinChinh: 'Nhập nền tảng và tài khoản AI',
      phamVi: PhamViDichVuCntt.CA_NHAN,
      macDinhCoThoiHan: true,
      macDinhHienThiNhanVien: false,
      thuTu: 6,
      truongThongTin: [
        {
          id: 'ai-nen-tang',
          maTruong: 'nenTangAi',
          nhan: 'Nền tảng AI',
          loai: 'select',
          tuyChon: ['ChatGPT', 'Gemini', 'Claude', 'Microsoft Copilot', 'Khác'],
          batBuoc: true,
          hienThiTomTat: true,
        },
        {
          id: 'ai-goi',
          maTruong: 'goiAi',
          nhan: 'Gói thuê bao',
          loai: 'text',
          placeholder: 'VD: Team, Enterprise, Pro',
          batBuoc: false,
          hienThiTomTat: true,
        },
      ],
    },
    {
      maKhoa: 'DIET_VIRUS',
      maDichVu: '07',
      tenDichVu: 'Phần mềm diệt virus',
      moTaQuanLy: 'Bản quyền, thiết bị, hạn sử dụng',
      nhanThongTinChinh: 'Bản quyền diệt virus',
      placeholderThongTinChinh: 'Nhập tên sản phẩm và mã bản quyền',
      phamVi: PhamViDichVuCntt.CA_NHAN,
      macDinhCoThoiHan: true,
      macDinhHienThiNhanVien: false,
      thuTu: 7,
      truongThongTin: [
        {
          id: 'av-hang',
          maTruong: 'sanPhamAv',
          nhan: 'Sản phẩm bảo mật',
          loai: 'select',
          tuyChon: ['Kaspersky Endpoint', 'Bitdefender GravityZone', 'ESET PROTECT', 'Khác'],
          batBuoc: false,
          hienThiTomTat: true,
        },
        {
          id: 'av-thiet-bi',
          maTruong: 'thietBiCaiDat',
          nhan: 'Thiết bị cài đặt',
          loai: 'text',
          placeholder: 'Nhập mã máy hoặc số lượng thiết bị',
          batBuoc: false,
          hienThiTomTat: true,
        },
      ],
    },
    {
      maKhoa: 'DOMAIN_TEN_MIEN',
      maDichVu: '08',
      tenDichVu: 'Domain – Tên miền',
      moTaQuanLy: 'Nhà cung cấp, ngày hết hạn',
      nhanThongTinChinh: 'Tên miền / Dịch vụ DNS',
      placeholderThongTinChinh: 'Nhập tên miền hoặc dịch vụ DNS',
      phamVi: PhamViDichVuCntt.DON_VI_HE_THONG,
      macDinhCoThoiHan: true,
      macDinhHienThiNhanVien: false,
      thuTu: 8,
      truongThongTin: [
        {
          id: 'dom-ncc',
          maTruong: 'nhaCungCapDomain',
          nhan: 'Nhà cung cấp tên miền',
          loai: 'text',
          placeholder: 'Nhập tên nhà cung cấp tên miền',
          batBuoc: true,
          hienThiTomTat: true,
        },
        {
          id: 'dom-ssl',
          maTruong: 'chungChiSsl',
          nhan: 'Chứng chỉ SSL / DNS',
          loai: 'text',
          placeholder: 'Nhập thông tin SSL hoặc DNS',
          batBuoc: false,
          hienThiTomTat: true,
        },
      ],
    },
    {
      maKhoa: 'DICH_VU_KHAC',
      maDichVu: '09',
      tenDichVu: 'Dịch vụ khác',
      moTaQuanLy: 'Cho phép tự định nghĩa và bổ sung',
      nhanThongTinChinh: 'Tên gói / Mã tài nguyên',
      placeholderThongTinChinh: 'Nhập tên gói dịch vụ hoặc mã tài nguyên',
      phamVi: PhamViDichVuCntt.DON_VI_HE_THONG,
      macDinhCoThoiHan: true,
      macDinhHienThiNhanVien: false,
      thuTu: 9,
      truongThongTin: [
        {
          id: 'khac-ncc',
          maTruong: 'nhaCungCap',
          nhan: 'Nhà cung cấp',
          loai: 'text',
          placeholder: 'Nhập tên nhà cung cấp dịch vụ',
          batBuoc: false,
          hienThiTomTat: true,
        },
      ],
    },
  ];
  for (const dm of danhMucDichVuMacDinh) {
    await prisma.danhMucDichVuCntt.upsert({
      where: { maKhoa: dm.maKhoa },
      update: {},
      create: {
        ...dm,
        dangSuDung: true,
        nguoiPhuTrachMacDinh: null,
        emailThongBaoMacDinh: [],
      },
    });
  }

  // 7. Du lieu thiet bi rieng Phong CNTT (33 dau muc tu Phieu bao cao tinh trang tai san)
  const existingCnttCount = await prisma.thietBiPhongCntt.count({ where: { ngayLuuTru: null } });
  if (existingCnttCount === 0) {
    await prisma.thietBiPhongCntt.createMany({
      data: DU_LIEU_THIET_BI_PHONG_CNTT.map((item) => ({
        thuTu: item.thuTu,
        tenThietBi: item.tenThietBi,
        nhomThietBi: item.nhomThietBi,
        model: item.model ?? null,
        serialNumber: item.serialNumber ?? null,
        hangSanXuat: item.hangSanXuat ?? null,
        xuatXu: item.xuatXu ?? null,
        namSanXuat: item.namSanXuat ?? null,
        soLuongBanGiao: item.soLuongBanGiao,
        soLuongThucTe: item.soLuongThucTe,
        soLuongHong: item.soLuongHong,
        tanSuatSuDung: item.tanSuatSuDung,
        nguoiPhuTrach: item.nguoiPhuTrach,
        ghiChu: item.ghiChu ?? null,
        nguoiTaoId: adminUserId || null,
      })),
    });
  }

  await prisma.nhatKyHoatDong.create({
    data: {
      nguoiThucHienId: adminUserId || null,
      tenNguoiThucHien: 'Hệ thống Seed Dev',
      hanhDong: 'SEED_DU_LIEU_THUC_TE_9_TANG',
      doiTuong: 'HE_THONG',
      ketQua: KetQuaNhatKy.THANH_CONG,
      duLieuSau: {
        tongMayTinh: seq,
        soMayWindows: totalWin,
        soMayLinux: totalLinux,
        soDonVi: DU_LIEU_9_TANG_BVDHNCT.length,
        soTang: 10,
      },
    },
  });

  console.log(
    `Hoan tat dong bo ${seq} may tinh (${totalWin} Windows, ${totalLinux} Linux) tren ${DU_LIEU_9_TANG_BVDHNCT.length} don vi / Tang ham + 9 tang.`,
  );
}

main()
  .catch((err) => {
    console.error('Loi khi chay seed:', err instanceof Error ? err.message : err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

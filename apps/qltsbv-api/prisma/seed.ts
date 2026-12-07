import {
  KetQuaNhatKy,
  LoaiMayTinh,
  LoaiOCung,
  MucDoQuanTrong,
  PhamViDuLieu,
  PrismaClient,
  TrangThaiPheDuyet,
  TrangThaiPhieu,
  TrangThaiTaiSan,
} from '@prisma/client';
import { argon2Sync, randomBytes } from 'node:crypto';
import { MA_QUYEN, MA_VAI_TRO } from '@qltsbv/types';
import { DU_LIEU_9_TANG_BVDHNCT, OS_META } from './du-lieu-benh-vien';
import { DU_LIEU_THIET_BI_PHONG_CNTT } from './du-lieu-thiet-bi-cntt';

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
];

const CAU_HINH_VAI_TRO: Array<{
  maVaiTro: string;
  tenVaiTro: string;
  moTa: string;
  quyen: string[];
}> = [
  {
    maVaiTro: MA_VAI_TRO.QUAN_TRI_HE_THONG,
    tenVaiTro: 'Quản trị hệ thống',
    moTa: 'Toàn quyền quản trị hệ thống, người dùng, phân quyền và cấu hình.',
    quyen: DANH_SACH_QUYEN.map((q) => q.maQuyen),
  },
  {
    maVaiTro: MA_VAI_TRO.TRUONG_PHONG_CNTT,
    tenVaiTro: 'Trưởng phòng CNTT',
    moTa: 'Điều hành hạ tầng CNTT, phê duyệt điều chuyển/thanh lý và giám sát nhật ký.',
    quyen: DANH_SACH_QUYEN.filter(
      (q) => q.maQuyen !== MA_QUYEN.NGUOI_DUNG_QUAN_LY && q.maQuyen !== MA_QUYEN.VAI_TRO_QUAN_LY,
    ).map((q) => q.maQuyen),
  },
  {
    maVaiTro: MA_VAI_TRO.QUAN_TRI_CNTT,
    tenVaiTro: 'Quản trị CNTT',
    moTa: 'Quản lý danh mục máy tính, nhập xuất Excel, bảo trì, sửa chữa.',
    quyen: [
      MA_QUYEN.TONG_QUAN_XEM,
      MA_QUYEN.TAI_SAN_XEM,
      MA_QUYEN.TAI_SAN_THEM,
      MA_QUYEN.TAI_SAN_SUA,
      MA_QUYEN.TAI_SAN_LUU_TRU,
      MA_QUYEN.TAI_SAN_BAN_GIAO,
      MA_QUYEN.TAI_SAN_DIEU_CHUYEN,
      MA_QUYEN.TAI_SAN_NHAP_DU_LIEU,
      MA_QUYEN.TAI_SAN_XUAT_DU_LIEU,
      MA_QUYEN.MAY_TINH_XEM,
      MA_QUYEN.MAY_TINH_CAP_NHAT,
      MA_QUYEN.KHOA_PHONG_XEM,
      MA_QUYEN.KHOA_PHONG_QUAN_LY,
      MA_QUYEN.BAO_TRI_QUAN_LY,
      MA_QUYEN.SUA_CHUA_PHAN_CONG,
      MA_QUYEN.BAO_CAO_XUAT,
      MA_QUYEN.THIET_BI_CNTT_XEM,
      MA_QUYEN.THIET_BI_CNTT_QUAN_LY,
    ],
  },
  {
    maVaiTro: MA_VAI_TRO.KY_THUAT_VIEN,
    tenVaiTro: 'Kỹ thuật viên',
    moTa: 'Cập nhật cấu hình phần cứng, bảo trì và xử lý sự cố máy tính.',
    quyen: [
      MA_QUYEN.TONG_QUAN_XEM,
      MA_QUYEN.TAI_SAN_XEM,
      MA_QUYEN.TAI_SAN_SUA,
      MA_QUYEN.TAI_SAN_BAN_GIAO,
      MA_QUYEN.MAY_TINH_XEM,
      MA_QUYEN.MAY_TINH_CAP_NHAT,
      MA_QUYEN.KHOA_PHONG_XEM,
      MA_QUYEN.BAO_TRI_QUAN_LY,
      MA_QUYEN.THIET_BI_CNTT_XEM,
      MA_QUYEN.THIET_BI_CNTT_QUAN_LY,
    ],
  },
  {
    maVaiTro: MA_VAI_TRO.NHAN_VIEN_QUAN_LY_TAI_SAN,
    tenVaiTro: 'Nhân viên quản lý tài sản',
    moTa: 'Quản lý vòng đời, nhập xuất dữ liệu, kiểm kê và báo cáo tài sản.',
    quyen: [
      MA_QUYEN.TONG_QUAN_XEM,
      MA_QUYEN.TAI_SAN_XEM,
      MA_QUYEN.TAI_SAN_THEM,
      MA_QUYEN.TAI_SAN_SUA,
      MA_QUYEN.TAI_SAN_LUU_TRU,
      MA_QUYEN.TAI_SAN_BAN_GIAO,
      MA_QUYEN.TAI_SAN_DIEU_CHUYEN,
      MA_QUYEN.TAI_SAN_THANH_LY,
      MA_QUYEN.TAI_SAN_NHAP_DU_LIEU,
      MA_QUYEN.TAI_SAN_XUAT_DU_LIEU,
      MA_QUYEN.MAY_TINH_XEM,
      MA_QUYEN.MAY_TINH_CAP_NHAT,
      MA_QUYEN.KHOA_PHONG_XEM,
      MA_QUYEN.KIEM_KE_QUAN_LY,
      MA_QUYEN.BAO_CAO_XUAT,
    ],
  },
  {
    maVaiTro: MA_VAI_TRO.TRUONG_KHOA_PHONG,
    tenVaiTro: 'Trưởng khoa phòng',
    moTa: 'Xem và theo dõi tài sản trong phạm vi khoa phòng phụ trách.',
    quyen: [
      MA_QUYEN.TONG_QUAN_XEM,
      MA_QUYEN.TAI_SAN_XEM,
      MA_QUYEN.MAY_TINH_XEM,
      MA_QUYEN.KHOA_PHONG_XEM,
    ],
  },
  {
    maVaiTro: MA_VAI_TRO.NHAN_VIEN_KIEM_KE,
    tenVaiTro: 'Nhân viên kiểm kê',
    moTa: 'Thực hiện kiểm kê định kỳ, đối chiếu mã QR và xuất báo cáo kiểm kê.',
    quyen: [
      MA_QUYEN.TONG_QUAN_XEM,
      MA_QUYEN.TAI_SAN_XEM,
      MA_QUYEN.TAI_SAN_XUAT_DU_LIEU,
      MA_QUYEN.MAY_TINH_XEM,
      MA_QUYEN.KHOA_PHONG_XEM,
      MA_QUYEN.KIEM_KE_QUAN_LY,
      MA_QUYEN.BAO_CAO_XUAT,
    ],
  },
  {
    maVaiTro: MA_VAI_TRO.KIEM_TOAN_VIEN,
    tenVaiTro: 'Kiểm toán viên',
    moTa: 'Quyền chỉ đọc toàn bệnh viện, xem nhật ký kiểm toán và xuất báo cáo.',
    quyen: [
      MA_QUYEN.TONG_QUAN_XEM,
      MA_QUYEN.TAI_SAN_XEM,
      MA_QUYEN.TAI_SAN_XUAT_DU_LIEU,
      MA_QUYEN.MAY_TINH_XEM,
      MA_QUYEN.KHOA_PHONG_XEM,
      MA_QUYEN.BAO_CAO_XUAT,
      MA_QUYEN.NHAT_KY_XEM,
    ],
  },
  {
    maVaiTro: MA_VAI_TRO.NGUOI_DUNG_CHI_XEM,
    tenVaiTro: 'Người dùng chỉ xem',
    moTa: 'Chỉ xem thông tin tài sản cơ bản trong khoa phòng được phân quyền.',
    quyen: [
      MA_QUYEN.TONG_QUAN_XEM,
      MA_QUYEN.TAI_SAN_XEM,
      MA_QUYEN.MAY_TINH_XEM,
      MA_QUYEN.KHOA_PHONG_XEM,
    ],
  },
];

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
      update: { tenVaiTro: vt.tenVaiTro, moTa: vt.moTa, laHeThong: true },
      create: {
        maVaiTro: vt.maVaiTro,
        tenVaiTro: vt.tenVaiTro,
        moTa: vt.moTa,
        laHeThong: true,
      },
    });
    vaiTroMap.set(vt.maVaiTro, role.id);

    await prisma.vaiTroQuyen.deleteMany({ where: { vaiTroId: role.id } });
    await prisma.vaiTroQuyen.createMany({
      data: vt.quyen
        .map((ma) => quyenMap.get(ma))
        .filter((id): id is string => Boolean(id))
        .map((quyenId) => ({ vaiTroId: role.id, quyenId })),
    });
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
      const phong = await prisma.phongLamViec.upsert({
        where: { khoaPhongId_maPhong: { khoaPhongId: kp.id, maPhong } },
        update: { tenPhong: ph.tenPhong, tangId },
        create: {
          khoaPhongId: kp.id,
          tangId,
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

  // 3. 9 tai khoan mau phan quyen (du lieu gia lap phat trien)
  const danhSachNguoiDung: Array<{
    tenDangNhap: string;
    hoTen: string;
    email: string;
    chucDanh: string;
    maVaiTro: string;
    phamVi: PhamViDuLieu;
    khoaPhongMa?: string;
  }> = [
    {
      tenDangNhap: 'quantri.hethong',
      hoTen: 'Nguyễn Hoàng Quản Trị',
      email: 'quantri.hethong@qltsbv.test',
      chucDanh: 'Quản trị hệ thống',
      maVaiTro: MA_VAI_TRO.QUAN_TRI_HE_THONG,
      phamVi: PhamViDuLieu.TOAN_BENH_VIEN,
    },
    {
      tenDangNhap: 'truongphong.cntt',
      hoTen: 'ThS. Nguyễn Văn An',
      email: 'truongphong.cntt@qltsbv.test',
      chucDanh: 'Trưởng phòng CNTT',
      maVaiTro: MA_VAI_TRO.TRUONG_PHONG_CNTT,
      phamVi: PhamViDuLieu.TOAN_BENH_VIEN,
    },
    {
      tenDangNhap: 'quantri.cntt',
      hoTen: 'Trần Minh Hải',
      email: 'quantri.cntt@qltsbv.test',
      chucDanh: 'Chuyên viên Quản trị CNTT',
      maVaiTro: MA_VAI_TRO.QUAN_TRI_CNTT,
      phamVi: PhamViDuLieu.TOAN_BENH_VIEN,
    },
    {
      tenDangNhap: 'kythuatvien.cntt',
      hoTen: 'Lê Hoàng Kỹ Thuật',
      email: 'kythuatvien@qltsbv.test',
      chucDanh: 'Kỹ thuật viên CNTT',
      maVaiTro: MA_VAI_TRO.KY_THUAT_VIEN,
      phamVi: PhamViDuLieu.TOAN_BENH_VIEN,
    },
    {
      tenDangNhap: 'quanly.taisan',
      hoTen: 'Phạm Thị Thu Hương',
      email: 'quanly.taisan@qltsbv.test',
      chucDanh: 'Nhân viên quản lý tài sản',
      maVaiTro: MA_VAI_TRO.NHAN_VIEN_QUAN_LY_TAI_SAN,
      phamVi: PhamViDuLieu.TOAN_BENH_VIEN,
    },
    {
      tenDangNhap: 'truongkhoa.khambenh',
      hoTen: 'BS.CKII Trần Minh Quân',
      email: 'truongkhoa.kkb@qltsbv.test',
      chucDanh: 'Trưởng Khoa Khám bệnh',
      maVaiTro: MA_VAI_TRO.TRUONG_KHOA_PHONG,
      phamVi: PhamViDuLieu.THEO_KHOA_PHONG,
      khoaPhongMa: 'KKB',
    },
    {
      tenDangNhap: 'nhanvien.kiemke',
      hoTen: 'Đỗ Văn Kiểm Kê',
      email: 'kiemke@qltsbv.test',
      chucDanh: 'Nhân viên kiểm kê',
      maVaiTro: MA_VAI_TRO.NHAN_VIEN_KIEM_KE,
      phamVi: PhamViDuLieu.TOAN_BENH_VIEN,
    },
    {
      tenDangNhap: 'kiemtoan.noibo',
      hoTen: 'Vũ Thị Kiểm Toán',
      email: 'kiemtoan@qltsbv.test',
      chucDanh: 'Kiểm toán viên nội bộ',
      maVaiTro: MA_VAI_TRO.KIEM_TOAN_VIEN,
      phamVi: PhamViDuLieu.TOAN_BENH_VIEN,
    },
    {
      tenDangNhap: 'chixem.hscc',
      hoTen: 'ĐD. Lê Thị Hoa',
      email: 'chixem.hscc@qltsbv.test',
      chucDanh: 'Điều dưỡng hành chính',
      maVaiTro: MA_VAI_TRO.NGUOI_DUNG_CHI_XEM,
      phamVi: PhamViDuLieu.THEO_KHOA_PHONG,
      khoaPhongMa: 'KCC',
    },
  ];

  let adminUserId = '';
  for (const u of danhSachNguoiDung) {
    const user = await prisma.nguoiDung.upsert({
      where: { tenDangNhap: u.tenDangNhap },
      update: {
        hoTen: u.hoTen,
        chucDanh: u.chucDanh,
        phamViDuLieu: u.phamVi,
        matKhauHash,
      },
      create: {
        tenDangNhap: u.tenDangNhap,
        hoTen: u.hoTen,
        email: u.email,
        chucDanh: u.chucDanh,
        matKhauHash,
        phamViDuLieu: u.phamVi,
      },
    });
    if (u.maVaiTro === MA_VAI_TRO.QUAN_TRI_HE_THONG) adminUserId = user.id;

    const vaiTroId = vaiTroMap.get(u.maVaiTro)!;
    await prisma.nguoiDungVaiTro.upsert({
      where: { nguoiDungId_vaiTroId: { nguoiDungId: user.id, vaiTroId } },
      update: {},
      create: { nguoiDungId: user.id, vaiTroId },
    });

    if (u.khoaPhongMa) {
      const kp = khoaPhongMap.get(u.khoaPhongMa);
      if (kp) {
        await prisma.phamViKhoaPhong.upsert({
          where: { nguoiDungId_khoaPhongId: { nguoiDungId: user.id, khoaPhongId: kp.id } },
          update: {},
          create: { nguoiDungId: user.id, khoaPhongId: kp.id, coSoId: coSo.id },
        });
      }
    }
  }

  // 4. Nhom tai san & Nha cung cap
  const nhomMayTinh = await prisma.nhomTaiSan.upsert({
    where: { maNhom: 'MAY_TINH' },
    update: {},
    create: { maNhom: 'MAY_TINH', tenNhom: 'Máy tính & Máy trạm', laMayTinh: true },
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

  const nhaCungCapList = [];
  for (const [ma, ten] of [
    ['NCC-01', 'Công ty Giải pháp CNTT Y tế Việt [Giả lập]'],
    ['NCC-02', 'Công ty Hạ tầng Mạng Sao Bắc [Giả lập]'],
    ['NCC-03', 'Công ty Thiết bị Tin học Phương Nam [Giả lập]'],
  ]) {
    const ncc = await prisma.nhaCungCap.upsert({
      where: { maNhaCungCap: ma },
      update: {},
      create: { maNhaCungCap: ma, tenNhaCungCap: ten },
    });
    nhaCungCapList.push(ncc);
  }

  // 5. Lam sach du lieu seed cu (duLieuGiaLap = true) va nap 254 may tinh thuc te theo 9 tang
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

  const dotKiemKe = await prisma.dotKiemKe.upsert({
    where: { maDot: 'KK-2026-Q4' },
    update: {},
    create: {
      maDot: 'KK-2026-Q4',
      tenDot: 'Đợt kiểm kê tài sản CNTT Quý 4/2026',
      ngayBatDau: new Date('2026-11-01T00:00:00Z'),
      ngayKetThuc: new Date('2026-12-20T23:59:59Z'),
      trangThai: 'DANG_THUC_HIEN',
    },
  });

  let seq = 0;
  let totalWin = 0;
  let totalLinux = 0;

  for (const dv of DU_LIEU_9_TANG_BVDHNCT) {
    const kpEntry = khoaPhongMap.get(dv.ma)!;
    for (const ph of dv.phong) {
      const targetViTriId = kpEntry.viTriTheoPhong.get(ph.maSuffix)!;
      for (const item of ph.may) {
        seq += 1;
        if (item.os === 'LINUX') totalLinux += 1;
        else totalWin += 1;

        const code = `MT-BV-${String(seq).padStart(4, '0')}`;
        const osMeta = OS_META[item.os];
        const cpuInfo = thongTinCpu(item.cpu);
        const ramGb = item.ramGb ?? 8;
        const hw = hangVaModelTuMainboard(item.mainboard, item.loaiMay);
        const loaiMay = item.loaiMay ?? LoaiMayTinh.MAY_BAN;
        const ncc = nhaCungCapList[seq % nhaCungCapList.length]!;
        const namMua = 2022 + (seq % 4);
        const ngayMua = new Date(Date.UTC(namMua, seq % 12, 1 + (seq % 25)));
        const hanBaoHanh =
          seq % 18 === 0
            ? new Date(Date.UTC(2026, 11, 18 + (seq % 35)))
            : new Date(Date.UTC(namMua + 3, seq % 12, 1 + (seq % 25)));

        const diskType = LoaiOCung.SSD;
        const diskCap = 256;
        const ipCoDinh = item.ipCoDinh ?? null;
        const subnetTang = ipCoDinh ? Number(ipCoDinh.split('.')[2] ?? dv.tang) : dv.tang;
        const macSuffix1 = (seq >> 8).toString(16).padStart(2, '0').toUpperCase();
        const macSuffix2 = (seq & 0xff).toString(16).padStart(2, '0').toUpperCase();

        const taiSan = await prisma.taiSan.create({
          data: {
            maTaiSan: code,
            tenTaiSan: `${item.viTri} (${dv.ten})`,
            nhomTaiSanId: nhomMayTinh.id,
            khoaPhongId: kpEntry.id,
            viTriId: targetViTriId,
            nhaCungCapId: ncc.id,
            serialNumber: `SNBV26${String(seq).padStart(6, '0')}`,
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
            ngayMua,
            ngayDuaVaoSuDung: ngayMua,
            giaTriMua: ramGb >= 16 ? 17500000 : 12800000,
            hanBaoHanh,
            duLieuGiaLap: true,
            nguoiTaoId: adminUserId,
            mayTinh: {
              create: {
                maMayTinh: `PC-${String(seq).padStart(4, '0')}`,
                tenMay: item.viTri,
                hostname: item.hostname,
                loaiMay,
                thoiDiemKetNoiCuoi: new Date(Date.now() - (seq % 8) * 60000),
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
                    secureBoot: item.os !== 'LINUX',
                    manHinh: 'Màn hình 24 inch IPS',
                    domainWorkgroup: 'BV.NCTU.LOCAL',
                    heDieuHanh: osMeta.ten,
                    phienBanOs: null,
                    osBuild: null,
                    kienTrucOs: '64-bit',
                    trangThaiKichHoatOs: item.kichHoat ?? osMeta.kichHoatMacDinh,
                    antivirus: item.os === 'LINUX' ? 'ClamAV Enterprise' : 'Windows Defender',
                    phienBanAntivirus: item.os === 'LINUX' ? '1.4' : '4.18',
                    trangThaiCapNhat: 'Cập nhật mới nhất',
                    maHoaODia: item.os !== 'LINUX',
                    trangThaiBaoMat: 'Đạt chuẩn',
                  },
                },
                oCung: {
                  create: [
                    {
                      tenOCung: 'Lexar',
                      loaiOCung: diskType,
                      dungLuongGb: diskCap,
                      conTrongGb: Math.floor(diskCap * 0.52),
                      sucKhoeSmart: 'Tốt (100%)',
                    },
                  ],
                },
                cardMang: {
                  create: [
                    {
                      tenAdapter: 'Realtek PCIe GbE Family Controller',
                      diaChiIp: ipCoDinh,
                      diaChiMac: `A4:5E:60:C1:${macSuffix1}:${macSuffix2}`,
                      gateway: `10.1.${subnetTang}.1`,
                      dns: '10.1.1.1',
                      vlan: `${dv.tang === 0 ? 'Tầng hầm' : `Tầng ${dv.tang}`} · 10.1.${subnetTang}.x`,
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
            baoHanh: {
              create: [
                {
                  nhaCungCapId: ncc.id,
                  soHopDong: `HD-${namMua}-${String((seq % 9) + 1).padStart(2, '0')}`,
                  ngayBatDau: ngayMua,
                  ngayKetThuc: hanBaoHanh,
                  dieuKhoan: 'Bảo hành tận nơi trong 24 giờ làm việc',
                },
              ],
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

        if (seq <= 10) {
          await prisma.lichSuBaoTri.create({
            data: {
              taiSanId: taiSan.id,
              noiDung: 'Vệ sinh định kỳ, kiểm tra keo tản nhiệt & SMART ổ cứng',
              ketQua: 'Đạt chuẩn vận hành',
              chiPhi: 150000,
              nguoiThucHienId: adminUserId,
              ngayBaoTri: new Date(Date.UTC(2026, seq % 11, 10)),
            },
          });
        }

        if (seq <= 6) {
          await prisma.phieuSuaChua.create({
            data: {
              maPhieu: `SC-2026-${String(seq).padStart(4, '0')}`,
              taiSanId: taiSan.id,
              moTaSuCo: 'Nâng cấp RAM / kiểm tra nguồn định kỳ',
              trangThai: seq % 2 === 0 ? TrangThaiPhieu.HOAN_THANH : TrangThaiPhieu.DANG_XU_LY,
              chiPhi: 850000 + seq * 120000,
              ngayTao: new Date(Date.UTC(2026, (seq + 4) % 11, 15)),
            },
          });
        }

        if (seq <= 4 && danhSachKhoaIds[seq]) {
          await prisma.dieuChuyenTaiSan.create({
            data: {
              taiSanId: taiSan.id,
              tuKhoaPhongId: kpEntry.id,
              denKhoaPhongId: danhSachKhoaIds[seq]!.id,
              lyDo: 'Cân đối thiết bị phục vụ tiếp đón bệnh nhân',
              trangThai: TrangThaiPheDuyet.HOAN_THANH,
              nguoiDeXuatId: adminUserId,
              nguoiPheDuyetId: adminUserId,
            },
          });
        }

        await prisma.chiTietKiemKe.create({
          data: {
            dotKiemKeId: dotKiemKe.id,
            taiSanId: taiSan.id,
            daKiemKe: true,
            tinhTrangThucTe: TrangThaiTaiSan.DANG_SU_DUNG,
            nguoiKiemKeId: adminUserId,
            thoiGianQuet: new Date(),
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
  ];
  for (const [khoa, giaTri, moTa, nhom] of defaultConfigs) {
    await prisma.cauHinhHeThong.upsert({
      where: { khoaCauHinh: khoa },
      update: {},
      create: { khoaCauHinh: khoa, giaTri, moTa, nhom },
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

/**
 * QLTSBV Dev Preview API (Cổng 4000)
 * Chỉ dùng cho mục đích xem trước giao diện khi máy phát triển chưa cài PostgreSQL/Docker.
 * TUYỆT ĐỐI KHÔNG dùng cho production; không thay thế NestJS + PostgreSQL chính thức.
 */
import http from 'node:http';
import crypto from 'node:crypto';
import { URL } from 'node:url';

if (process.env.NODE_ENV === 'production') {
  console.error('TUYET DOI KHONG chay dev-preview-api trong moi truong production.');
  process.exit(1);
}

const PORT = Number(process.env.API_PORT || 4000);
const DEFAULT_DEV_PASSWORD = process.env.SEED_DEFAULT_PASSWORD || '123456';

const PERMS = [
  ['tong_quan.xem', 'Xem bảng điều khiển tổng quan', 'tong_quan'],
  ['tai_san.xem', 'Xem danh sách tài sản', 'tai_san'],
  ['tai_san.them', 'Thêm tài sản mới', 'tai_san'],
  ['tai_san.sua', 'Chỉnh sửa thông tin tài sản', 'tai_san'],
  ['tai_san.luu_tru', 'Lưu trữ mềm tài sản', 'tai_san'],
  ['tai_san.ban_giao', 'Lập phiếu bàn giao tài sản', 'tai_san'],
  ['tai_san.dieu_chuyen', 'Điều chuyển tài sản giữa khoa phòng', 'tai_san'],
  ['tai_san.thanh_ly', 'Đề xuất và thanh lý tài sản', 'tai_san'],
  ['tai_san.nhap_du_lieu', 'Nhập dữ liệu tài sản từ Excel', 'tai_san'],
  ['tai_san.xuat_du_lieu', 'Xuất dữ liệu Excel/CSV/tem QR', 'tai_san'],
  ['may_tinh.xem', 'Xem danh sách & hồ sơ máy tính', 'may_tinh'],
  ['may_tinh.cap_nhat', 'Cập nhật cấu hình & thông số máy tính', 'may_tinh'],
  ['khoa_phong.xem', 'Xem cơ cấu khoa phòng và vị trí', 'khoa_phong'],
  ['khoa_phong.quan_ly', 'Quản lý khoa phòng và vị trí', 'khoa_phong'],
  ['bao_tri.quan_ly', 'Quản lý bảo trì định kỳ', 'van_hanh'],
  ['sua_chua.phan_cong', 'Phân công xử lý sửa chữa', 'van_hanh'],
  ['kiem_ke.quan_ly', 'Quản lý đợt kiểm kê', 'kiem_ke'],
  ['bao_cao.xuat', 'Xuất báo cáo thống kê', 'bao_cao'],
  ['nguoi_dung.quan_ly', 'Quản lý tài khoản người dùng', 'quan_tri'],
  ['vai_tro.quan_ly', 'Quản lý vai trò & phân quyền', 'quan_tri'],
  ['nhat_ky.xem', 'Xem nhật ký hoạt động hệ thống', 'quan_tri'],
  ['cau_hinh.quan_ly', 'Cấu hình tham số hệ thống', 'quan_tri'],
  ['thiet_bi_cntt.xem', 'Xem danh mục thiết bị riêng Phòng CNTT', 'thiet_bi_cntt'],
  ['thiet_bi_cntt.quan_ly', 'Quản lý & xuất phiếu thiết bị riêng Phòng CNTT', 'thiet_bi_cntt'],
].map(([maQuyen, tenQuyen, nhomQuyen]) => ({
  id: crypto.randomUUID(),
  maQuyen,
  tenQuyen,
  nhomQuyen,
}));

const permByCode = new Map(PERMS.map((p) => [p.maQuyen, p]));

const ROLES = [
  {
    id: crypto.randomUUID(),
    maVaiTro: 'root',
    tenVaiTro: 'Root — Quản trị tối cao',
    moTa: 'Cấp quyền cao nhất hệ thống, sở hữu toàn bộ mọi quyền và không thể bị giới hạn.',
    laHeThong: true,
    quyenCodes: PERMS.map((p) => p.maQuyen),
  },
  {
    id: crypto.randomUUID(),
    maVaiTro: 'quan_tri_co_ban',
    tenVaiTro: 'Quản trị cơ bản',
    moTa: 'Thao tác nghiệp vụ cơ bản (xem, thêm, sửa, nhập/xuất dữ liệu máy tính, tài sản, thiết bị CNTT, khoa phòng); không bao gồm xóa và quản trị hệ thống.',
    laHeThong: false,
    quyenCodes: [
      'tong_quan.xem',
      'tai_san.xem',
      'tai_san.them',
      'tai_san.sua',
      'tai_san.nhap_du_lieu',
      'tai_san.xuat_du_lieu',
      'may_tinh.xem',
      'may_tinh.cap_nhat',
      'thiet_bi_cntt.xem',
      'thiet_bi_cntt.quan_ly',
      'khoa_phong.xem',
      'khoa_phong.quan_ly',
    ],
  },
];

const KHOA_PHONG_SEED = [
  ['KKB', 'Khoa Khám bệnh', 'Tòa A', 1, 'BS.CKII Trần Minh Quân'],
  ['HSCC', 'Khoa Hồi sức tích cực', 'Tòa A', 2, 'TS.BS Nguyễn Hải Nam'],
  ['KCC', 'Khoa Cấp cứu', 'Tòa A', 1, 'BS.CKI Lê Văn Long'],
  ['KNT', 'Khoa Nội tổng hợp', 'Tòa A', 3, 'PGS.TS Phạm Thị Lan'],
  ['KNK', 'Khoa Ngoại tổng hợp', 'Tòa B', 2, 'BS.CKII Đỗ Quốc Tuấn'],
  ['KSN', 'Khoa Sản', 'Tòa B', 3, 'BS.CKII Vũ Thu Hà'],
  ['KNH', 'Khoa Nhi', 'Tòa B', 1, 'BS.CKI Hoàng Minh Đức'],
  ['CDHA', 'Khoa Chẩn đoán hình ảnh', 'Tòa A', 2, 'BS.CKII Bùi Quang Huy'],
  ['KXN', 'Khoa Xét nghiệm', 'Tòa A', 3, 'ThS.BS Đặng Thị Mai'],
  ['KDU', 'Khoa Dược', 'Tòa C', 1, 'DS.CKII Ngô Thanh Bình'],
  ['KTM', 'Khoa Tim mạch', 'Tòa B', 2, 'TS.BS Võ Thành Công'],
  ['KUB', 'Khoa Ung bướu', 'Tòa B', 3, 'BS.CKII Trịnh Hữu Phước'],
  ['KMH', 'Khoa Mắt - Tai Mũi Họng', 'Tòa C', 2, 'BS.CKI Phan Thị Ngọc'],
  ['KRH', 'Khoa Răng Hàm Mặt', 'Tòa C', 2, 'BS.CKI Lương Văn Kiên'],
  ['KPH', 'Khoa Phục hồi chức năng', 'Tòa C', 1, 'BS.CKI Trương Thị Nga'],
  ['KKS', 'Khoa Kiểm soát nhiễm khuẩn', 'Tòa C', 3, 'CN. Đinh Thị Hạnh'],
  ['PKHTH', 'Phòng Kế hoạch tổng hợp', 'Tòa A', 3, 'ThS.BS Mai Xuân Trường'],
  ['PTCKT', 'Phòng Tài chính Kế toán', 'Tòa C', 3, 'CN. Lê Thị Thu Thủy'],
  ['PHCQT', 'Phòng Hành chính Quản trị', 'Tòa C', 1, 'CN. Phạm Văn Hùng'],
  ['PCNTT', 'Phòng Công nghệ thông tin', 'Tòa A', 2, 'ThS. Nguyễn Văn An'],
];

const CO_SO_ID = crypto.randomUUID();
const TOA_NHA_MAP = new Map([
  ['Tòa A', { id: crypto.randomUUID(), tenToaNha: 'Tòa A — Khu Khám chữa bệnh chính' }],
  ['Tòa B', { id: crypto.randomUUID(), tenToaNha: 'Tòa B — Khu Nội trú & Ngoại khoa' }],
  ['Tòa C', { id: crypto.randomUUID(), tenToaNha: 'Tòa C — Khu Dược & Hành chính' }],
]);
const TANG_MAP = new Map();
for (const [prefix, tn] of TOA_NHA_MAP.entries()) {
  for (const s of [1, 2, 3]) {
    TANG_MAP.set(`${prefix}-T${s}`, {
      id: crypto.randomUUID(),
      toaNhaId: tn.id,
      tenTang: `Tầng ${s}`,
      thuTu: s,
    });
  }
}

const KHOA_PHONGS = KHOA_PHONG_SEED.map(([maKhoaPhong, tenKhoaPhong, toaPrefix, soTang, truongKhoa]) => {
  const tn = TOA_NHA_MAP.get(toaPrefix);
  const tang = TANG_MAP.get(`${toaPrefix}-T${soTang}`);
  const id = crypto.randomUUID();
  const phongId = crypto.randomUUID();
  const viTriId = crypto.randomUUID();
  return {
    id,
    maKhoaPhong,
    tenKhoaPhong,
    coSoId: CO_SO_ID,
    tenCoSo: 'Bệnh viện Đa khoa Trung tâm [Dữ liệu giả lập]',
    toaNhaId: tn.id,
    tenToaNha: tn.tenToaNha,
    tangId: tang.id,
    tenTang: tang.tenTang,
    truongKhoa,
    soDienThoai: null,
    phongId,
    maPhong: `P-${maKhoaPhong}-01`,
    tenPhong: `Phòng làm việc chính ${tenKhoaPhong}`,
    viTriId,
    maViTri: `VT-${maKhoaPhong}-01`,
    tenViTri: `Bàn trực / Tiếp đón ${maKhoaPhong}`,
  };
});

const ASSET_GROUPS = [
  { id: crypto.randomUUID(), maNhom: 'MAY_TINH', tenNhom: 'Máy tính & Máy trạm', moTa: 'Desktop, Laptop, All-in-One, Workstation', laMayTinh: true },
  { id: crypto.randomUUID(), maNhom: 'MAY_IN', tenNhom: 'Máy in văn phòng & Y tế', moTa: 'Máy in laser, máy in nhiệt mã vạch/tem bệnh nhân', laMayTinh: false },
  { id: crypto.randomUUID(), maNhom: 'MAY_CHU', tenNhom: 'Máy chủ & Lưu trữ', moTa: 'Server vật lý, NAS/SAN tại phòng máy chủ', laMayTinh: false },
  { id: crypto.randomUUID(), maNhom: 'THIET_BI_MANG', tenNhom: 'Switch / Router / Wi-Fi', moTa: 'Hạ tầng mạng nội bộ các khoa phòng', laMayTinh: false },
];

const USERS = [
  ['root', 'Quản trị tối cao (Root)', 'root@qltsbv.test', 'Quản trị tối cao hệ thống', 'root', 'TOAN_BENH_VIEN', null],
  ['quantri1', 'Quản trị viên 1', 'quantri1@qltsbv.test', 'Quản trị viên cơ bản', 'quan_tri_co_ban', 'TOAN_BENH_VIEN', null],
  ['quantri2', 'Quản trị viên 2', 'quantri2@qltsbv.test', 'Quản trị viên cơ bản', 'quan_tri_co_ban', 'TOAN_BENH_VIEN', null],
  ['quantri3', 'Quản trị viên 3', 'quantri3@qltsbv.test', 'Quản trị viên cơ bản', 'quan_tri_co_ban', 'TOAN_BENH_VIEN', null],
  ['quantri4', 'Quản trị viên 4', 'quantri4@qltsbv.test', 'Quản trị viên cơ bản', 'quan_tri_co_ban', 'TOAN_BENH_VIEN', null],
].map(([tenDangNhap, hoTen, email, chucDanh, maVaiTro, phamViDuLieu, kpMa]) => {
  const role = ROLES.find((r) => r.maVaiTro === maVaiTro);
  const kp = kpMa ? KHOA_PHONGS.find((k) => k.maKhoaPhong === kpMa) : null;
  return {
    id: crypto.randomUUID(),
    tenDangNhap,
    hoTen,
    email,
    chucDanh,
    matKhau: DEFAULT_DEV_PASSWORD,
    dangHoatDong: true,
    daKhoa: false,
    mfaDaBat: false,
    phamViDuLieu,
    lanDangNhapCuoi: new Date().toISOString(),
    vaiTroIds: [role.id],
    khoaPhongIds: kp ? [kp.id] : [],
  };
});

// Seed 350 May tinh [Du lieu gia lap]
const cpuPool = [
  ['Intel Core i5-13500', 'Gen 13', 14, 20],
  ['Intel Core i5-12400', 'Gen 12', 6, 12],
  ['Intel Core i7-13700', 'Gen 13', 16, 24],
  ['Intel Core i3-10100', 'Gen 10', 4, 8],
  ['Intel Core i5-10400', 'Gen 10', 6, 12],
  ['AMD Ryzen 5 5600G', 'Zen 3', 6, 12],
  ['Intel Core i3-8100', 'Gen 8', 4, 4],
];
const ramPool = [4, 8, 16, 16, 16, 32];
const osPool = [
  ['Windows 11 Pro', '23H2', '22631.4169'],
  ['Windows 11 Pro', '24H2', '26100.2033'],
  ['Windows 10 Pro', '22H2', '19045.4894'],
  ['Windows 10 Pro', '21H2', '19044.3086'],
];
const modelPool = [
  ['Dell', 'OptiPlex 7010 Tower', 'MAY_BAN'],
  ['HP', 'ProDesk 400 G9 SFF', 'MAY_BAN'],
  ['Lenovo', 'ThinkCentre M70q', 'MINI_PC'],
  ['Dell', 'Latitude 5440', 'LAPTOP'],
  ['HP', 'ProOne 440 G9', 'ALL_IN_ONE'],
  ['Dell', 'Precision 3660', 'MAY_TRAM'],
];
const statusPool = [
  'DANG_SU_DUNG',
  'DANG_SU_DUNG',
  'DANG_SU_DUNG',
  'DANG_SU_DUNG',
  'DANG_SU_DUNG',
  'DANG_SU_DUNG',
  'DANG_SU_DUNG',
  'DU_PHONG',
  'DANG_SUA_CHUA',
  'DANG_BAO_TRI',
  'HU_HONG',
  'CHO_THANH_LY',
];
const NHAN_TRANG_THAI = {
  DANG_SU_DUNG: 'Đang sử dụng',
  DU_PHONG: 'Dự phòng',
  DANG_SUA_CHUA: 'Đang sửa chữa',
  DANG_BAO_TRI: 'Đang bảo trì',
  HU_HONG: 'Hư hỏng',
  CHO_THANH_LY: 'Chờ thanh lý',
  DA_THANH_LY: 'Đã thanh lý',
  DA_THU_HOI: 'Đã thu hồi',
};

function computeCanNangCap(ramGb, diskTypes, ngayMuaIso) {
  const ageYears = ngayMuaIso
    ? (Date.now() - new Date(ngayMuaIso).getTime()) / (365.25 * 24 * 3600_000)
    : 0;
  const onlyHdd = diskTypes.length > 0 && diskTypes.every((t) => t === 'HDD');
  return (ramGb !== null && ramGb < 8) || onlyHdd || ageYears > 6;
}

const COMPUTERS = Array.from({ length: 350 }, (_, idx) => {
  const i = idx + 1;
  const code = `MT-BV-${String(i).padStart(4, '0')}`;
  const dept = KHOA_PHONGS[(i - 1) % KHOA_PHONGS.length];
  const cpu = cpuPool[i % cpuPool.length];
  const ramGb = ramPool[i % ramPool.length];
  const os = osPool[i % osPool.length];
  const dev = modelPool[i % modelPool.length];
  const status = statusPool[i % statusPool.length];
  const namMua = 2019 + (i % 7);
  const ngayMua = new Date(Date.UTC(namMua, i % 12, 1 + (i % 25))).toISOString();
  const hanBaoHanh =
    i % 15 === 0
      ? new Date(Date.UTC(2026, 11, 20 + (i % 40))).toISOString()
      : new Date(Date.UTC(namMua + 3, i % 12, 1 + (i % 25))).toISOString();
  const diskType = i % 10 === 0 ? 'HDD' : i % 3 === 0 ? 'SSD' : 'NVME';
  const diskCap = diskType === 'NVME' ? 512 : diskType === 'SSD' ? 256 : 500;
  const ipOctet3 = 10 + ((i - 1) % 20);
  const ipOctet4 = 10 + Math.floor((i - 1) / 20) * 5 + (i % 5);
  const ipChinh = `10.20.${ipOctet3}.${ipOctet4}`;
  const macSuffix1 = (i >> 8).toString(16).padStart(2, '0').toUpperCase();
  const macSuffix2 = (i & 0xff).toString(16).padStart(2, '0').toUpperCase();
  const macChinh = `00:1B:44:11:${macSuffix1}:${macSuffix2}`;
  const id = crypto.randomUUID();
  const taiSanId = crypto.randomUUID();
  const mucDoQuanTrong =
    dept.maKhoaPhong === 'HSCC' || dept.maKhoaPhong === 'KCC'
      ? 'THIET_YEU'
      : dept.maKhoaPhong === 'KKB' || dept.maKhoaPhong === 'CDHA'
        ? 'CAO'
        : 'TRUNG_BINH';

  return {
    id,
    taiSanId,
    maTaiSan: code,
    maMayTinh: `PC-${String(i).padStart(4, '0')}`,
    tenMay: `PC-${dept.maKhoaPhong}-${String(i).padStart(3, '0')}`,
    tenTaiSan: `[Dữ liệu giả lập] Máy tính ${dept.maKhoaPhong}-${String(i).padStart(3, '0')}`,
    hostname: `BV-${dept.maKhoaPhong}-${String(i).padStart(3, '0')}`,
    serialNumber: `SNBV26${String(i).padStart(6, '0')}`,
    loaiMay: dev[2],
    hangSanXuat: dev[0],
    model: dev[1],
    cpu: cpu[0],
    ramGb,
    tongDungLuongLuuTruGb: diskCap,
    tomTatOCung: `${diskCap} GB ${diskType}`,
    heDieuHanh: os[0],
    phienBanOs: os[1],
    ipChinh,
    macChinh,
    khoaPhongId: dept.id,
    tenKhoaPhong: dept.tenKhoaPhong,
    nguoiSuDung: `Nhân viên ${dept.maKhoaPhong} #${(i % 12) + 1}`,
    trangThai: status,
    mucDoQuanTrong,
    hanBaoHanh,
    phienBan: 1,
    ngayCapNhat: new Date().toISOString(),
    ngayTao: ngayMua,
    canNangCap: computeCanNangCap(ramGb, [diskType], ngayMua),
    daKiemKe: i % 12 !== 0,
    coHeartbeat: i % 18 !== 0,
    qrCode: code,
    barcode: code,
    hinhAnhUrl: null,
    ngayMua,
    ngayDuaVaoSuDung: ngayMua,
    giaTriMua: 14500000 + (i % 8) * 1500000,
    tenNhaCungCap: 'Công ty Giải pháp CNTT Y tế Việt [Giả lập]',
    nguoiPhuTrach: 'ThS. Nguyễn Văn An',
    mucDichSuDung: i % 4 === 0 ? 'Khám bệnh & HIS' : 'Văn phòng hành chính y tế',
    ghiChuKyThuat: 'Dữ liệu giả lập phục vụ xem trước giao diện QLTSBV.',
    viTri: {
      coSo: dept.tenCoSo,
      toaNha: dept.tenToaNha,
      tang: dept.tenTang,
      phongLamViec: dept.tenPhong,
      viTriChiTiet: dept.tenViTri,
    },
    cauHinh: {
      cpu: cpu[0],
      theHeCpu: cpu[1],
      soNhan: cpu[2],
      soLuong: cpu[3],
      ramGb,
      loaiRam: 'DDR4',
      soKheRam: 4,
      mainboard: `${dev[0]} System Board`,
      biosUefi: 'UEFI 2.7',
      gpu: 'Intel UHD Graphics',
      tpmPhienBan: '2.0',
      secureBoot: true,
      manHinh: 'Dell P2422H 24" IPS',
      banPhim: 'Logitech K120',
      chuot: 'Logitech B100',
      domainWorkgroup: 'BENHVIEN.LOCAL',
      heDieuHanh: os[0],
      phienBanOs: os[1],
      osBuild: os[2],
      kienTrucOs: 'x64',
      trangThaiKichHoatOs: 'Đã kích hoạt bản quyền số',
      antivirus: 'Microsoft Defender Endpoint',
      phienBanAntivirus: '4.18.24080',
      trangThaiCapNhat: 'Đã cập nhật mới nhất',
      maHoaODia: i % 3 === 0,
      trangThaiBaoMat: 'Tuân thủ chính sách bệnh viện',
    },
    oCung: [
      {
        id: crypto.randomUUID(),
        tenOCung: diskType === 'NVME' ? 'Samsung PM9B1 NVMe' : 'Kingston Enterprise',
        loaiOCung: diskType,
        dungLuongGb: diskCap,
        conTrongGb: Math.floor(diskCap * 0.55),
        sucKhoeSmart: 'Tốt (100%)',
      },
    ],
    cardMang: [
      {
        id: crypto.randomUUID(),
        tenAdapter: 'Intel I219-LM Gigabit LAN',
        diaChiIp: ipChinh,
        diaChiIpv6: null,
        diaChiMac: macChinh,
        gateway: `10.20.${ipOctet3}.1`,
        dns: '10.20.1.10',
        vlan: `VLAN_${ipOctet3}`,
        laCardChinh: true,
      },
    ],
    thietBiNgoaiVi: [
      {
        id: crypto.randomUUID(),
        loaiThietBi: 'Màn hình',
        tenThietBi: 'Dell P2422H 24" IPS',
        hangSanXuat: 'Dell',
        serialNumber: `MON${String(i).padStart(6, '0')}`,
        tinhTrang: 'Tốt',
      },
    ],
    baoHanh: [
      {
        id: crypto.randomUUID(),
        nhaCungCap: 'Công ty Giải pháp CNTT Y tế Việt [Giả lập]',
        soHopDong: `HĐ-2026-${String((i % 9) + 1).padStart(2, '0')}`,
        ngayBatDau: ngayMua,
        ngayKetThuc: hanBaoHanh,
        dieuKhoan: 'Bảo hành tận nơi tại bệnh viện (NBD)',
      },
    ],
    lichSuTrangThai: [
      {
        id: crypto.randomUUID(),
        trangThaiTruoc: null,
        trangThaiSau: status,
        lyDo: 'Khởi tạo hồ sơ [Dữ liệu giả lập]',
        nguoiThucHien: 'Nguyễn Hoàng Quản Trị',
        thoiGian: ngayMua,
      },
    ],
    lichSuCauHinh: [
      {
        id: crypto.randomUUID(),
        tomTatThayDoi: `Khởi tạo cấu hình ${cpu[0]} · RAM ${ramGb}GB · ${diskCap}GB ${diskType}`,
        nguonCapNhat: 'Seed Preview',
        thoiGian: ngayMua,
      },
    ],
    thongTinVongDoi: {
      soBanGiao: 1,
      soDieuChuyen: i <= 5 ? 1 : 0,
      soSuaChua: i <= 8 ? 1 : 0,
      soBaoTri: i <= 12 ? 1 : 0,
      soKiemKe: i % 12 !== 0 ? 1 : 0,
      soTepDinhKem: 0,
    },
  };
});

const CONFIGS = [
  ['MAT_KHAU_MAC_DINH_TAI_KHOAN', 'Bvdnc@123', 'Mật khẩu mặc định nội bộ khi cấp tài khoản mới hoặc đặt lại mật khẩu', 'BAO_MAT'],
  ['BUOC_DOI_MAT_KHAU_LAN_DAU', 'true', 'Bắt buộc người dùng đổi sang mật khẩu mạnh ngay lần đăng nhập đầu tiên', 'BAO_MAT'],
  ['CHE_DO_HIEN_THI_KHONG_CO_QUYEN', 'AN', 'Chế độ hiển thị chức năng chưa được cấp phép: AN hoặc HIEN_KHOA', 'PHAN_QUYEN'],
  ['CANH_BAO_BAO_HANH_NGAY', '60', 'Số ngày cảnh báo trước khi hết hạn bảo hành', 'CANH_BAO'],
  ['NANG_CAP_RAM_TOI_THIEU_GB', '8', 'Ngưỡng RAM tối thiểu (dưới ngưỡng đề xuất nâng cấp)', 'KY_THUAT'],
  ['NANG_CAP_TUOI_DOI_NAM', '6', 'Số năm sử dụng đề xuất nâng cấp thay thế', 'KY_THUAT'],
  ['HEARTBEAT_MAT_LIEN_LAC_PHUT', '15', 'Số phút quá hạn heartbeat đánh dấu mất liên lạc', 'GIAM_SAT'],
  ['KHOA_TAI_KHOAN_SO_LAN_SAI', '5', 'Số lần đăng nhập sai tối đa trước khi khóa tạm thời', 'BAO_MAT'],
].map(([khoaCauHinh, giaTri, moTa, nhom]) => ({
  id: crypto.randomUUID(),
  khoaCauHinh,
  giaTri,
  moTa,
  nhom,
  ngayCapNhat: new Date().toISOString(),
}));

const THIET_BI_CNTT = [
  {
    id: crypto.randomUUID(),
    thuTu: 1,
    tenThietBi: 'Máy chủ ứng dụng HIS trung tâm [Giả lập]',
    nhomThietBi: 'HA_TANG_CNTT',
    model: 'PowerEdge R750',
    serialNumber: 'SRV-HIS-001',
    hangSanXuat: 'Dell',
    xuatXu: 'Malaysia',
    namSanXuat: 2024,
    soLuongBanGiao: 2,
    soLuongThucTe: 2,
    soLuongHong: 0,
    tanSuatSuDung: 'THUONG_XUYEN',
    nguoiPhuTrach: 'ThS. Nguyễn Văn An',
    ghiChu: null,
    ngayTao: new Date().toISOString(),
    ngayCapNhat: new Date().toISOString(),
  },
  {
    id: crypto.randomUUID(),
    thuTu: 2,
    tenThietBi: 'Switch quang lõi L3 24 cổng SFP+ [Giả lập]',
    nhomThietBi: 'HA_TANG_CNTT',
    model: 'Catalyst 9300',
    serialNumber: 'SW-CORE-002',
    hangSanXuat: 'Cisco',
    xuatXu: 'USA',
    namSanXuat: 2023,
    soLuongBanGiao: 2,
    soLuongThucTe: 2,
    soLuongHong: 0,
    tanSuatSuDung: 'THUONG_XUYEN',
    nguoiPhuTrach: 'ThS. Nguyễn Văn An',
    ghiChu: null,
    ngayTao: new Date().toISOString(),
    ngayCapNhat: new Date().toISOString(),
  },
];

const BO_TRI_SO_DO = new Map();

const AUDIT_LOGS = [
  {
    id: crypto.randomUUID(),
    nguoiThucHienId: USERS[0].id,
    tenNguoiThucHien: 'Hệ thống Preview Dev',
    hanhDong: 'KHOI_TAO_PREVIEW_API',
    doiTuong: 'HE_THONG',
    doiTuongId: null,
    ketQua: 'THANH_CONG',
    requestId: crypto.randomUUID(),
    diaChiIp: '127.0.0.1',
    duLieuTruoc: null,
    duLieuSau: { soMayTinh: COMPUTERS.length, soKhoaPhong: KHOA_PHONGS.length, duLieuGiaLap: true },
    ngayTao: new Date().toISOString(),
  },
];

const SESSIONS = new Map();

function buildUserProfile(user) {
  const vaiTro = user.vaiTroIds
    .map((id) => ROLES.find((r) => r.id === id))
    .filter(Boolean)
    .map((r) => ({ id: r.id, maVaiTro: r.maVaiTro, tenVaiTro: r.tenVaiTro }));
  const laRoot = vaiTro.some((v) => v.maVaiTro === 'root');
  const quyenTuVaiTroSet = new Set();
  for (const rId of user.vaiTroIds) {
    const r = ROLES.find((item) => item.id === rId);
    if (r) r.quyenCodes.forEach((c) => quyenTuVaiTroSet.add(c));
  }
  const quyenRieng = Array.isArray(user.quyenRieng) ? user.quyenRieng : [];
  const effectiveSet = new Set(laRoot ? PERMS.map((p) => p.maQuyen) : quyenTuVaiTroSet);
  if (!laRoot) {
    for (const qr of quyenRieng) {
      if (qr.cheDo === 'CAP_THEM') effectiveSet.add(qr.maQuyen);
    }
    for (const qr of quyenRieng) {
      if (qr.cheDo === 'THU_HOI') effectiveSet.delete(qr.maQuyen);
    }
  }
  const cheDoCfg = CONFIGS.find((c) => c.khoaCauHinh === 'CHE_DO_HIEN_THI_KHONG_CO_QUYEN');
  const cheDoHienThiKhongCoQuyen = cheDoCfg?.giaTri === 'HIEN_KHOA' ? 'HIEN_KHOA' : 'AN';
  const khoaPhongPhamVi = user.khoaPhongIds
    .map((id) => KHOA_PHONGS.find((k) => k.id === id))
    .filter(Boolean)
    .map((k) => ({ id: k.id, maKhoaPhong: k.maKhoaPhong, tenKhoaPhong: k.tenKhoaPhong }));
  return {
    id: user.id,
    tenDangNhap: user.tenDangNhap,
    hoTen: user.hoTen,
    email: user.email,
    chucDanh: user.chucDanh,
    mfaDaBat: user.mfaDaBat,
    buocDoiMatKhau: Boolean(user.buocDoiMatKhau),
    cheDoHienThiKhongCoQuyen,
    phamViDuLieu: laRoot ? 'TOAN_BENH_VIEN' : user.phamViDuLieu,
    vaiTro,
    quyen: [...effectiveSet].sort(),
    quyenTuVaiTro: laRoot ? [...effectiveSet].sort() : [...quyenTuVaiTroSet].sort(),
    quyenRieng,
    khoaPhongPhamVi,
    coSoPhamVi: [],
  };
}

function addAudit(user, hanhDong, doiTuong, doiTuongId, ketQua, reqId, duLieuSau = null) {
  AUDIT_LOGS.unshift({
    id: crypto.randomUUID(),
    nguoiThucHienId: user?.id ?? null,
    tenNguoiThucHien: user?.hoTen ?? 'Hệ thống',
    hanhDong,
    doiTuong,
    doiTuongId,
    ketQua,
    requestId: reqId,
    diaChiIp: '127.0.0.1',
    duLieuTruoc: null,
    duLieuSau,
    ngayTao: new Date().toISOString(),
  });
}

function parseCookies(req) {
  const header = req.headers.cookie || '';
  const out = {};
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx > -1) {
      out[part.slice(0, idx).trim()] = decodeURIComponent(part.slice(idx + 1).trim());
    }
  }
  return out;
}

function readJsonBody(req) {
  return new Promise((resolve) => {
    const chunks = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', () => {
      const text = Buffer.concat(chunks).toString('utf8');
      if (!text.trim()) return resolve({});
      try {
        resolve(JSON.parse(text));
      } catch {
        resolve({ __rawText: text });
      }
    });
  });
}

function setCors(req, res) {
  const origin = req.headers.origin;
  if (origin === 'http://localhost:3000' || origin === 'http://127.0.0.1:3000') {
    res.setHeader('Access-Control-Allow-Origin', origin);
  } else {
    res.setHeader('Access-Control-Allow-Origin', 'http://localhost:3000');
  }
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PATCH,PUT,DELETE,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type,X-CSRF-Token,X-Request-Id');
  res.setHeader('Access-Control-Expose-Headers', 'X-Request-Id,Content-Disposition');
  res.setHeader('Vary', 'Origin');
}

function sendJson(res, status, payload, cookies = null) {
  if (cookies) res.setHeader('Set-Cookie', cookies);
  if (payload?.requestId && !res.getHeader('X-Request-Id')) {
    res.setHeader('X-Request-Id', payload.requestId);
  }
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(payload));
}

function ok(res, duLieu, reqId, status = 200, cookies = null) {
  sendJson(res, status, { thanhCong: true, duLieu, requestId: reqId }, cookies);
}

function fail(res, status, maLoi, thongDiep, reqId) {
  sendJson(res, status, { thanhCong: false, maLoi, thongDiep, requestId: reqId });
}

function filterComputersByScope(profile) {
  if (profile.phamViDuLieu === 'TOAN_BENH_VIEN') return COMPUTERS;
  const allowed = new Set(profile.khoaPhongPhamVi.map((k) => k.id));
  return COMPUTERS.filter((c) => allowed.has(c.khoaPhongId));
}

function hasPerm(profile, perm) {
  return profile.quyen.includes(perm);
}

function paginate(items, trangRaw, sizeRaw) {
  const trang = Math.max(1, Number(trangRaw) || 1);
  const kichThuocTrang = Math.min(200, Math.max(1, Number(sizeRaw) || 25));
  const start = (trang - 1) * kichThuocTrang;
  return {
    danhSach: items.slice(start, start + kichThuocTrang),
    tongSo: items.length,
    trang,
    kichThuocTrang,
    tongTrang: Math.max(1, Math.ceil(items.length / kichThuocTrang)),
  };
}

function summarizeComputer(c) {
  const kp = KHOA_PHONGS.find((k) => k.id === c.khoaPhongId);
  return {
    id: c.id,
    taiSanId: c.taiSanId,
    maTaiSan: c.maTaiSan,
    maMayTinh: c.maMayTinh,
    tenMay: c.tenMay,
    hostname: c.hostname,
    serialNumber: c.serialNumber,
    loaiMay: c.loaiMay,
    hangSanXuat: c.hangSanXuat,
    model: c.model,
    cpu: c.cpu,
    mainboard: c.cauHinh?.mainboard ?? null,
    ramGb: c.ramGb,
    tongDungLuongLuuTruGb: c.tongDungLuongLuuTruGb,
    tomTatOCung: c.tomTatOCung,
    heDieuHanh: c.heDieuHanh,
    phienBanOs: c.phienBanOs,
    ipChinh: c.ipChinh,
    macChinh: c.macChinh,
    khoaPhongId: c.khoaPhongId,
    tenKhoaPhong: c.tenKhoaPhong,
    phongLamViecId: kp?.phongId ?? null,
    tenPhong: kp?.tenPhong ?? null,
    viTriId: kp?.viTriId ?? null,
    tenViTri: kp?.tenViTri ?? null,
    nguoiSuDung: c.nguoiSuDung,
    trangThai: c.trangThai,
    mucDoQuanTrong: c.mucDoQuanTrong,
    hanBaoHanh: c.hanBaoHanh,
    phienBan: c.phienBan,
    ngayCapNhat: c.ngayCapNhat,
    canNangCap: c.canNangCap,
  };
}

const server = http.createServer(async (req, res) => {
  setCors(req, res);
  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  const incomingReqId = req.headers['x-request-id'];
  const reqId =
    typeof incomingReqId === 'string' && /^[a-zA-Z0-9_-]{8,64}$/.test(incomingReqId)
      ? incomingReqId
      : crypto.randomUUID();
  res.setHeader('X-Request-Id', reqId);
  const url = new URL(req.url || '/', `http://localhost:${PORT}`);
  const path = url.pathname.replace(/^\/api\/v1/, '');
  const method = (req.method || 'GET').toUpperCase();

  // Public health check
  if (method === 'GET' && path === '/health') {
    return ok(res, { trangThai: 'SAN_SANG_PREVIEW', coSoDuLieu: 'IN_MEMORY_GIA_LAP' }, reqId);
  }

  // Login
  if (method === 'POST' && path === '/xac-thuc/dang-nhap') {
    const body = await readJsonBody(req);
    const tenDangNhap = String(body.tenDangNhap || '').trim();
    const matKhau = String(body.matKhau || '');
    const user = USERS.find((u) => u.tenDangNhap === tenDangNhap);
    const passOk =
      user &&
      matKhau.length === user.matKhau.length &&
      crypto.timingSafeEqual(Buffer.from(matKhau), Buffer.from(user.matKhau));

    if (!user || !passOk) {
      addAudit(user || null, 'DANG_NHAP', 'XAC_THUC', null, 'THAT_BAI', reqId);
      return fail(res, 401, 'SAI_THONG_TIN_DANG_NHAP', 'Tên đăng nhập hoặc mật khẩu không đúng.', reqId);
    }
    if (user.daKhoa || !user.dangHoatDong) {
      return fail(res, 403, 'TAI_KHOAN_BI_KHOA', 'Tài khoản đang bị khóa hoặc ngừng hoạt động.', reqId);
    }

    const sessionId = crypto.randomUUID();
    const csrfToken = crypto.randomBytes(24).toString('hex');
    const ghiNho = Boolean(body.ghiNho);
    const maxAgeSec = (ghiNho ? 30 : 7) * 86400;
    const session = {
      id: sessionId,
      userId: user.id,
      csrfToken,
      userAgent: req.headers['user-agent'] || 'Trình duyệt nội bộ',
      diaChiIp: '127.0.0.1',
      ghiNho,
      ngayTao: new Date().toISOString(),
      lanDungCuoi: new Date().toISOString(),
      hetHanLuc: new Date(Date.now() + maxAgeSec * 1000).toISOString(),
    };
    SESSIONS.set(sessionId, session);
    user.lanDangNhapCuoi = new Date().toISOString();
    addAudit(user, 'DANG_NHAP', 'XAC_THUC', user.id, 'THANH_CONG', reqId);

    const cookies = [
      `qltsbv_at=${encodeURIComponent(sessionId)}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${maxAgeSec}`,
      `qltsbv_rt=${encodeURIComponent(sessionId)}; HttpOnly; SameSite=Lax; Path=/api/v1/xac-thuc; Max-Age=${maxAgeSec}`,
      `qltsbv_csrf=${encodeURIComponent(csrfToken)}; SameSite=Lax; Path=/; Max-Age=${maxAgeSec}`,
    ];
    return ok(res, { nguoiDung: buildUserProfile(user) }, reqId, 200, cookies);
  }

  // Refresh
  if (method === 'POST' && path === '/xac-thuc/lam-moi') {
    const cookiesMap = parseCookies(req);
    const sid = cookiesMap.qltsbv_rt || cookiesMap.qltsbv_at;
    const sess = sid ? SESSIONS.get(sid) : null;
    if (!sess) return fail(res, 401, 'PHIEN_HET_HAN', 'Phiên đăng nhập đã hết hạn.', reqId);
    sess.lanDungCuoi = new Date().toISOString();
    return ok(res, { lamMoi: true }, reqId);
  }

  // Auth gate
  const cookiesMap = parseCookies(req);
  const sess = cookiesMap.qltsbv_at ? SESSIONS.get(cookiesMap.qltsbv_at) : null;
  if (!sess) {
    return fail(res, 401, 'CHUA_DANG_NHAP', 'Vui lòng đăng nhập để tiếp tục.', reqId);
  }
  const currentUser = USERS.find((u) => u.id === sess.userId);
  if (!currentUser) {
    return fail(res, 401, 'CHUA_DANG_NHAP', 'Tài khoản không tồn tại.', reqId);
  }
  sess.lanDungCuoi = new Date().toISOString();
  const profile = buildUserProfile(currentUser);

  // Logout
  if (method === 'POST' && path === '/xac-thuc/dang-xuat') {
    SESSIONS.delete(sess.id);
    addAudit(currentUser, 'DANG_XUAT', 'XAC_THUC', currentUser.id, 'THANH_CONG', reqId);
    return ok(res, { daDangXuat: true }, reqId, 200, [
      'qltsbv_at=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0',
      'qltsbv_rt=; HttpOnly; SameSite=Lax; Path=/api/v1/xac-thuc; Max-Age=0',
      'qltsbv_csrf=; SameSite=Lax; Path=/; Max-Age=0',
    ]);
  }

  if (method === 'GET' && path === '/xac-thuc/toi') {
    return ok(res, profile, reqId);
  }

  if (method === 'GET' && path === '/xac-thuc/phien-dang-nhap') {
    const list = [...SESSIONS.values()]
      .filter((s) => s.userId === currentUser.id)
      .map((s) => ({ ...s, laPhienHienTai: s.id === sess.id }));
    return ok(res, list, reqId);
  }

  const revPhienMatch = path.match(/^\/xac-thuc\/phien-dang-nhap\/([^/]+)$/);
  if (method === 'DELETE' && revPhienMatch) {
    SESSIONS.delete(revPhienMatch[1]);
    return ok(res, { daThuHoi: true }, reqId);
  }

  if (method === 'POST' && path === '/xac-thuc/doi-mat-khau') {
    const body = await readJsonBody(req);
    if (body.matKhauHienTai !== currentUser.matKhau) {
      return fail(res, 400, 'MAT_KHAU_CU_SAI', 'Mật khẩu hiện tại không đúng.', reqId);
    }
    currentUser.matKhau = String(body.matKhauMoi || currentUser.matKhau);
    addAudit(currentUser, 'DOI_MAT_KHAU', 'NGUOI_DUNG', currentUser.id, 'THANH_CONG', reqId);
    return ok(res, { thanhCong: true }, reqId);
  }

  if (method === 'POST' && path === '/xac-thuc/mfa/thiet-lap') {
    const secret = 'JBSWY3DPEHPK3PXP';
    const otpauthUrl = `otpauth://totp/QLTSBV:${encodeURIComponent(currentUser.tenDangNhap)}?secret=${secret}&issuer=QLTSBV`;
    return ok(res, { secretThuCong: secret, otpauthUrl }, reqId);
  }

  if (method === 'POST' && (path === '/xac-thuc/mfa/xac-nhan' || path === '/xac-thuc/mfa/tat')) {
    const body = await readJsonBody(req);
    if (!/^\d{6}$/.test(String(body.maTotp || ''))) {
      return fail(res, 400, 'MA_OTP_KHONG_HOP_LE', 'Mã xác thực phải gồm đúng 6 chữ số.', reqId);
    }
    currentUser.mfaDaBat = path.endsWith('/xac-nhan');
    return ok(res, { mfaDaBat: currentUser.mfaDaBat }, reqId);
  }

  // Dashboard
  if (method === 'GET' && path === '/tong-quan/dashboard') {
    if (!hasPerm(profile, 'tong_quan.xem')) {
      return fail(res, 403, 'KHONG_CO_QUYEN', 'Bạn không có quyền xem bảng điều khiển.', reqId);
    }
    const khoaFilter = url.searchParams.get('khoaPhongId');
    const tuNgay = url.searchParams.get('tuNgay');
    const scopedComputers = filterComputersByScope(profile).filter((c) => {
      if (khoaFilter && c.khoaPhongId !== khoaFilter) return false;
      if (tuNgay && new Date(c.ngayTao) < new Date(tuNgay)) return false;
      return true;
    });
    const in60Days = Date.now() + 60 * 86400_000;
    const countBy = (fn) => {
      const m = new Map();
      for (const item of scopedComputers) {
        const key = fn(item);
        m.set(key, (m.get(key) || 0) + 1);
      }
      return m;
    };
    const kpMap = countBy((c) => c.khoaPhongId);
    const stMap = countBy((c) => c.trangThai);
    const osMap = countBy((c) => c.heDieuHanh || 'Khác');
    const cpuGroups = new Map([['Core i3', 0], ['Core i5', 0], ['Core i7+', 0], ['AMD Ryzen', 0]]);
    const ramGroups = new Map([['< 8 GB', 0], ['8 GB', 0], ['16 GB', 0], ['≥ 32 GB', 0]]);
    const ageGroups = new Map([['< 2 năm', 0], ['2–4 năm', 0], ['4–6 năm', 0], ['> 6 năm', 0]]);

    for (const c of scopedComputers) {
      if ((c.cpu || '').includes('i3')) cpuGroups.set('Core i3', cpuGroups.get('Core i3') + 1);
      else if ((c.cpu || '').includes('i7')) cpuGroups.set('Core i7+', cpuGroups.get('Core i7+') + 1);
      else if ((c.cpu || '').includes('Ryzen')) cpuGroups.set('AMD Ryzen', cpuGroups.get('AMD Ryzen') + 1);
      else cpuGroups.set('Core i5', cpuGroups.get('Core i5') + 1);

      if ((c.ramGb || 0) < 8) ramGroups.set('< 8 GB', ramGroups.get('< 8 GB') + 1);
      else if (c.ramGb === 8) ramGroups.set('8 GB', ramGroups.get('8 GB') + 1);
      else if (c.ramGb === 16) ramGroups.set('16 GB', ramGroups.get('16 GB') + 1);
      else ramGroups.set('≥ 32 GB', ramGroups.get('≥ 32 GB') + 1);

      const age = (Date.now() - new Date(c.ngayMua).getTime()) / (365.25 * 86400_000);
      if (age < 2) ageGroups.set('< 2 năm', ageGroups.get('< 2 năm') + 1);
      else if (age <= 4) ageGroups.set('2–4 năm', ageGroups.get('2–4 năm') + 1);
      else if (age <= 6) ageGroups.set('4–6 năm', ageGroups.get('4–6 năm') + 1);
      else ageGroups.set('> 6 năm', ageGroups.get('> 6 năm') + 1);
    }

    return ok(
      res,
      {
        chiSo: {
          tongTaiSan: scopedComputers.length,
          tongMayTinh: scopedComputers.length,
          dangSuDung: stMap.get('DANG_SU_DUNG') || 0,
          duPhong: stMap.get('DU_PHONG') || 0,
          dangSuaChua: stMap.get('DANG_SUA_CHUA') || 0,
          dangBaoTri: stMap.get('DANG_BAO_TRI') || 0,
          huHong: stMap.get('HU_HONG') || 0,
          choThanhLy: stMap.get('CHO_THANH_LY') || 0,
          canNangCap: scopedComputers.filter((c) => c.canNangCap).length,
          sapHetBaoHanh: scopedComputers.filter(
            (c) => c.hanBaoHanh && new Date(c.hanBaoHanh).getTime() <= in60Days && new Date(c.hanBaoHanh).getTime() >= Date.now(),
          ).length,
          chuaKiemKe: scopedComputers.filter((c) => !c.daKiemKe).length,
          chuaGuiHeartbeat: scopedComputers.filter((c) => !c.coHeartbeat).length,
          yeuCauHoTroChuaXuLy: 4,
        },
        phanBoKhoaPhong: [...kpMap.entries()]
          .map(([khoaPhongId, soLuong]) => ({
            khoaPhongId,
            tenKhoaPhong: KHOA_PHONGS.find((k) => k.id === khoaPhongId)?.tenKhoaPhong || khoaPhongId,
            soLuong,
          }))
          .sort((a, b) => b.soLuong - a.soLuong)
          .slice(0, 12),
        phanBoTrangThai: [...stMap.entries()].map(([trangThai, soLuong]) => ({
          trangThai,
          nhan: NHAN_TRANG_THAI[trangThai] || trangThai,
          soLuong,
        })),
        phanBoCpu: [...cpuGroups.entries()].map(([nhom, soLuong]) => ({ nhom, soLuong })),
        phanBoRam: [...ramGroups.entries()].map(([nhom, soLuong]) => ({ nhom, soLuong })),
        phanBoHeDieuHanh: [...osMap.entries()].map(([heDieuHanh, soLuong]) => ({ heDieuHanh, soLuong })),
        phanBoTuoiDoi: [...ageGroups.entries()].map(([nhomTuoi, soLuong]) => ({ nhomTuoi, soLuong })),
        suaChuaTheoThang: [
          { thang: '2026-07', soPhieu: 1, chiPhiVnd: 970000 },
          { thang: '2026-08', soPhieu: 2, chiPhiVnd: 2180000 },
          { thang: '2026-09', soPhieu: 2, chiPhiVnd: 2420000 },
          { thang: '2026-10', soPhieu: 1, chiPhiVnd: 1330000 },
          { thang: '2026-11', soPhieu: 2, chiPhiVnd: 2650000 },
        ],
      },
      reqId,
    );
  }

  // Khoa phong & Vi tri
  if (method === 'GET' && path === '/khoa-phong') {
    const scopedAll = filterComputersByScope(profile);
    const allowedIds =
      profile.phamViDuLieu === 'TOAN_BENH_VIEN'
        ? null
        : new Set(profile.khoaPhongPhamVi.map((k) => k.id));
    const list = KHOA_PHONGS.filter((k) => !allowedIds || allowedIds.has(k.id)).map((k) => {
      const assets = scopedAll.filter((c) => c.khoaPhongId === k.id);
      return {
        id: k.id,
        maKhoaPhong: k.maKhoaPhong,
        tenKhoaPhong: k.tenKhoaPhong,
        coSoId: k.coSoId,
        tenCoSo: k.tenCoSo,
        toaNhaId: k.toaNhaId,
        tenToaNha: k.tenToaNha,
        tangId: k.tangId,
        tenTang: k.tenTang,
        truongKhoa: k.truongKhoa,
        soDienThoai: k.soDienThoai,
        tongTaiSan: assets.length,
        tongMayTinh: assets.length,
        dangSuDung: assets.filter((c) => c.trangThai === 'DANG_SU_DUNG').length,
        dangSuaChua: assets.filter((c) => c.trangThai === 'DANG_SUA_CHUA').length,
        huHong: assets.filter((c) => c.trangThai === 'HU_HONG').length,
      };
    });
    return ok(res, list, reqId);
  }

  if (method === 'GET' && path === '/khoa-phong/cay-to-chuc') {
    const toaNhas = [...TOA_NHA_MAP.entries()].map(([, tn]) => ({
      id: tn.id,
      tenToaNha: tn.tenToaNha,
      tang: [...TANG_MAP.values()]
        .filter((t) => t.toaNhaId === tn.id)
        .map((t) => ({
          id: t.id,
          tenTang: t.tenTang,
          khoaPhong: KHOA_PHONGS.filter((k) => k.tangId === t.id).map((k) => {
            const count = COMPUTERS.filter((c) => c.khoaPhongId === k.id).length;
            return {
              id: k.id,
              maKhoaPhong: k.maKhoaPhong,
              tenKhoaPhong: k.tenKhoaPhong,
              _count: { taiSan: count },
              phongLamViec: [
                {
                  id: k.phongId,
                  tenPhong: k.tenPhong,
                  viTri: [{ id: k.viTriId, tenViTri: k.tenViTri, _count: { taiSan: count } }],
                },
              ],
            };
          }),
        })),
    }));
    return ok(res, [{ id: CO_SO_ID, tenCoSo: 'Bệnh viện Đa khoa Trung tâm [Dữ liệu giả lập]', toaNha: toaNhas }], reqId);
  }

  if (method === 'POST' && path === '/khoa-phong') {
    const body = await readJsonBody(req);
    const ma = String(body.maKhoaPhong || '').trim().toUpperCase();
    const ten = String(body.tenKhoaPhong || '').trim();
    if (!ma || !ten) return fail(res, 400, 'DU_LIEU_KHONG_HOP_LE', 'Mã và tên khoa phòng là bắt buộc.', reqId);
    const tn = TOA_NHA_MAP.get('Tòa A');
    const tang = TANG_MAP.get('Tòa A-T1');
    const kp = {
      id: crypto.randomUUID(),
      maKhoaPhong: ma,
      tenKhoaPhong: ten,
      coSoId: CO_SO_ID,
      tenCoSo: 'Bệnh viện Đa khoa Trung tâm [Dữ liệu giả lập]',
      toaNhaId: tn.id,
      tenToaNha: tn.tenToaNha,
      tangId: tang.id,
      tenTang: tang.tenTang,
      truongKhoa: body.truongKhoa ? String(body.truongKhoa) : null,
      soDienThoai: null,
      phongId: crypto.randomUUID(),
      maPhong: `P-${ma}-01`,
      tenPhong: `Phòng làm việc ${ten}`,
      viTriId: crypto.randomUUID(),
      maViTri: `VT-${ma}-01`,
      tenViTri: `Vị trí chính ${ma}`,
    };
    KHOA_PHONGS.push(kp);
    addAudit(currentUser, 'TAO_KHOA_PHONG', 'KHOA_PHONG', kp.id, 'THANH_CONG', reqId, { maKhoaPhong: ma });
    return ok(res, kp, reqId, 201);
  }

  const kpPhongMatch = path.match(/^\/khoa-phong\/([^/]+)\/phong$/);
  if (method === 'POST' && kpPhongMatch) {
    const kp = KHOA_PHONGS.find((k) => k.id === kpPhongMatch[1]);
    if (!kp) return fail(res, 404, 'KHONG_TIM_THAY', 'Không tìm thấy khoa phòng.', reqId);
    const body = await readJsonBody(req);
    const maPhong = String(body.maPhong || '').trim().toUpperCase();
    const tenPhong = String(body.tenPhong || '').trim();
    if (maPhong.length < 2 || tenPhong.length < 2) {
      return fail(res, 400, 'DU_LIEU_KHONG_HOP_LE', 'Mã phòng và tên phòng tối thiểu 2 ký tự.', reqId);
    }
    const phongId = crypto.randomUUID();
    const viTriId = crypto.randomUUID();
    return ok(
      res,
      {
        id: phongId,
        khoaPhongId: kp.id,
        tangId: kp.tangId,
        maPhong,
        tenPhong,
        viTri: [{ id: viTriId, phongLamViecId: phongId, maViTri: `VT-${maPhong}-01`, tenViTri: `Dãy bàn chính ${tenPhong}` }],
      },
      reqId,
      201,
    );
  }

  const kpSoDoGetDelMatch = path.match(/^\/khoa-phong\/([^/]+)\/bo-tri-so-do$/);
  if (kpSoDoGetDelMatch && kpSoDoGetDelMatch[1] !== 'bo-tri-so-do') {
    const kpId = kpSoDoGetDelMatch[1];
    if (method === 'GET') {
      const rows = [...BO_TRI_SO_DO.values()].filter((r) => r.khoaPhongId === kpId);
      return ok(res, rows, reqId);
    }
    if (method === 'DELETE') {
      const khoaPhongKey = (url.searchParams.get('khoaPhongKey') || '').trim();
      let soBanGhi = 0;
      for (const [mtId, item] of BO_TRI_SO_DO.entries()) {
        if (item.khoaPhongId === kpId && (!khoaPhongKey || item.khoaPhongKey === khoaPhongKey)) {
          BO_TRI_SO_DO.delete(mtId);
          soBanGhi++;
        }
      }
      return ok(res, { daDatLai: true, soBanGhi }, reqId);
    }
  }

  const soDoMayPutMatch = path.match(/^\/khoa-phong\/bo-tri-so-do\/([^/]+)$/);
  if (method === 'PUT' && soDoMayPutMatch) {
    const mayTinhId = soDoMayPutMatch[1];
    const comp = COMPUTERS.find((c) => c.id === mayTinhId);
    if (!comp) return fail(res, 404, 'KHONG_TIM_THAY', 'Không tìm thấy máy tính.', reqId);
    const body = await readJsonBody(req);
    const existing = BO_TRI_SO_DO.get(mayTinhId);
    const saved = {
      id: existing?.id ?? crypto.randomUUID(),
      mayTinhId,
      khoaPhongId: comp.khoaPhongId,
      khoaPhongKey: String(body.khoaPhongKey || '').trim(),
      toaDoX: body.anKhoiSoDo ? null : Number(body.toaDoX ?? 0),
      toaDoY: body.anKhoiSoDo ? null : Number(body.toaDoY ?? 0),
      huongQuay: body.anKhoiSoDo ? null : (body.huongQuay ?? 0),
      daThietLapHuong: body.anKhoiSoDo ? false : Boolean(body.daThietLapHuong ?? true),
      kieuBan: body.kieuBan || 'ban-may',
      anKhoiSoDo: Boolean(body.anKhoiSoDo),
      moTaViTri: body.moTaViTri ?? null,
      ngayCapNhat: new Date().toISOString(),
    };
    BO_TRI_SO_DO.set(mayTinhId, saved);
    return ok(res, saved, reqId);
  }

  const kpDelMatch = path.match(/^\/khoa-phong\/([^/]+)$/);
  if (method === 'DELETE' && kpDelMatch) {
    const idx = KHOA_PHONGS.findIndex((k) => k.id === kpDelMatch[1]);
    if (idx === -1) return fail(res, 404, 'KHONG_TIM_THAY', 'Không tìm thấy khoa phòng.', reqId);
    if (COMPUTERS.some((c) => c.khoaPhongId === kpDelMatch[1])) {
      return fail(res, 400, 'CON_TAI_SAN', 'Không thể xóa khoa phòng đang còn máy tính/tài sản.', reqId);
    }
    KHOA_PHONGS.splice(idx, 1);
    return ok(res, { daXoa: true }, reqId);
  }

  if (method === 'GET' && path === '/vi-tri') {
    const allowed =
      profile.phamViDuLieu === 'TOAN_BENH_VIEN'
        ? null
        : new Set(profile.khoaPhongPhamVi.map((k) => k.id));
    const list = KHOA_PHONGS.filter((k) => !allowed || allowed.has(k.id)).map((k) => ({
      id: k.viTriId,
      maViTri: k.maViTri,
      tenViTri: k.tenViTri,
      phongLamViec: {
        maPhong: k.maPhong,
        tenPhong: k.tenPhong,
        khoaPhong: { maKhoaPhong: k.maKhoaPhong, tenKhoaPhong: k.tenKhoaPhong },
        tang: { tenTang: k.tenTang },
      },
      _count: { taiSan: COMPUTERS.filter((c) => c.khoaPhongId === k.id).length },
    }));
    return ok(res, list, reqId);
  }

  // May tinh export / Excel
  if (method === 'GET' && path === '/may-tinh/xuat') {
    const khoaFilter = url.searchParams.get('khoaPhongId');
    const stFilter = url.searchParams.get('trangThai');
    const timKiem = (url.searchParams.get('timKiem') || '').trim().toLowerCase();
    const rows = filterComputersByScope(profile).filter((c) => {
      if (khoaFilter && c.khoaPhongId !== khoaFilter) return false;
      if (stFilter && c.trangThai !== stFilter) return false;
      if (timKiem) {
        const hay = `${c.maTaiSan} ${c.maMayTinh} ${c.tenMay} ${c.hostname} ${c.ipChinh || ''} ${c.tenKhoaPhong}`.toLowerCase();
        if (!hay.includes(timKiem)) return false;
      }
      return true;
    });
    const header = [
      'Mã tài sản',
      'Mã máy tính',
      'Tên máy',
      'Hostname',
      'Serial Number',
      'Mã khoa phòng',
      'Tên khoa phòng',
      'Loại máy',
      'Trạng thái',
      'Mức độ quan trọng',
      'Hãng sản xuất',
      'Model',
      'CPU',
      'RAM (GB)',
      'Loại ổ cứng',
      'Dung lượng ổ cứng (GB)',
      'Tóm tắt lưu trữ',
      'Hệ điều hành',
      'Địa chỉ IP',
      'Địa chỉ MAC',
      'Người sử dụng',
      'Hạn bảo hành',
    ]
      .map((h) => `"${h}"`)
      .join(',');
    const lines = rows.map((r) => {
      const kp = KHOA_PHONGS.find((k) => k.id === r.khoaPhongId);
      const cells = [
        r.maTaiSan,
        r.maMayTinh,
        r.tenMay,
        r.hostname,
        r.serialNumber || '',
        kp?.maKhoaPhong || '',
        r.tenKhoaPhong,
        'Máy tính để bàn',
        NHAN_TRANG_THAI[r.trangThai] || r.trangThai,
        'Trung bình',
        r.hangSanXuat || '',
        r.model || '',
        r.cpu || '',
        r.ramGb || '',
        'SSD',
        r.tongDungLuongLuuTruGb || 256,
        r.tomTatOCung || '',
        r.heDieuHanh || '',
        r.ipChinh || '',
        r.macChinh || '',
        r.nguoiSuDung || '',
        r.hanBaoHanh ? String(r.hanBaoHanh).slice(0, 10) : '',
      ];
      return cells.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',');
    });
    const csv = `\uFEFF${header}\r\n${lines.join('\r\n')}`;
    res.writeHead(200, {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="danh-sach-may-tinh-qltsbv.csv"',
      'X-Request-Id': reqId,
    });
    res.end(csv);
    return;
  }

  if (method === 'GET' && path === '/may-tinh/nhap-excel/mau') {
    const csv = `\uFEFF"Mã tài sản (*)","Mã máy tính (*)","Tên máy (*)","Hostname (*)","Serial Number","Mã khoa phòng (*)","Tên khoa phòng","Loại máy","Trạng thái","Mức độ quan trọng","Hãng sản xuất","Model","CPU","RAM (GB)","Loại ổ cứng","Dung lượng ổ cứng (GB)","Tóm tắt lưu trữ","Hệ điều hành","Địa chỉ IP","Địa chỉ MAC","Người sử dụng","Hạn bảo hành"\r\n"MT-BV-0999","PC-0999","PC-PCNTT-999","BV-PCNTT-999","SNBV26000999","PCNTT","Phòng Công nghệ thông tin","Máy tính để bàn","Đang sử dụng","Trung bình","Dell","OptiPlex 7010","Intel Core i5",16,"SSD",512,"512 GB SSD","Windows 11 Pro","10.20.99.10","00:1B:44:11:99:10","KS. Nguyễn Văn A","2029-12-31"\r\n`;
    res.writeHead(200, {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="mau-nhap-may-tinh-qltsbv.csv"',
      'X-Request-Id': reqId,
    });
    res.end(csv);
    return;
  }

  if (method === 'POST' && (path === '/may-tinh/nhap-excel/kiem-tra' || path === '/may-tinh/nhap-excel/thuc-hien')) {
    await readJsonBody(req);
    if (path.endsWith('/kiem-tra')) {
      return ok(
        res,
        {
          tongDong: 1,
          soDongHopLe: 1,
          soDongLoi: 0,
          soDongTrungDb: 0,
          danhSachXemTruoc: [
            {
              soDong: 2,
              maTaiSan: 'MT-BV-PREVIEW',
              maMayTinh: 'PC-PREVIEW',
              tenMay: 'PC-PCNTT-PREVIEW',
              hostname: 'BV-PCNTT-PREVIEW',
              serialNumber: 'SN-PREVIEW-01',
              khoaPhongMa: 'PCNTT',
              ip: '10.20.99.20',
              mac: '00:1B:44:11:99:20',
              hopLe: true,
              trungTrongDb: false,
              loi: [],
              canhBao: [],
            },
          ],
        },
        reqId,
      );
    }
    return ok(res, { daTaoMoi: 1, daCapNhatGhiDe: 0, boQua: 0, thatBai: 0, chiTietLoi: [] }, reqId);
  }

  // May tinh bulk update & bulk delete
  if ((method === 'PATCH' || method === 'POST') && path === '/may-tinh/cap-nhat-hang-loat') {
    const body = await readJsonBody(req);
    const ids = Array.isArray(body.ids) ? body.ids : [];
    if (!body.trangThai && !body.khoaPhongId && !body.mucDoQuanTrong) {
      return fail(res, 400, 'DU_LIEU_KHONG_HOP_LE', 'Vui lòng chọn ít nhất một thông tin cần cập nhật.', reqId);
    }
    const kp = body.khoaPhongId ? KHOA_PHONGS.find((k) => k.id === body.khoaPhongId) : null;
    let soLuongCapNhat = 0;
    for (const id of ids) {
      const comp = COMPUTERS.find((c) => c.id === id);
      if (comp) {
        if (body.trangThai) comp.trangThai = body.trangThai;
        if (body.mucDoQuanTrong) comp.mucDoQuanTrong = body.mucDoQuanTrong;
        if (kp) {
          comp.khoaPhongId = kp.id;
          comp.tenKhoaPhong = kp.tenKhoaPhong;
        }
        comp.phienBan += 1;
        comp.ngayCapNhat = new Date().toISOString();
        soLuongCapNhat++;
      }
    }
    addAudit(currentUser, 'CAP_NHAT_HANG_LOAT', 'MAY_TINH', null, 'THANH_CONG', reqId, { soLuong: soLuongCapNhat });
    return ok(res, { soLuongCapNhat }, reqId);
  }

  if (method === 'POST' && path === '/may-tinh/xoa-hang-loat') {
    const body = await readJsonBody(req);
    const idsSet = Array.isArray(body.ids) && body.ids.length > 0 ? new Set(body.ids) : null;
    const kpId = body.khoaPhongId || null;
    const phongId = body.phongLamViecId || null;
    const kpMatch = phongId ? KHOA_PHONGS.find((k) => k.phongId === phongId) : null;
    let soLuongDaXoa = 0;
    for (let i = COMPUTERS.length - 1; i >= 0; i--) {
      const c = COMPUTERS[i];
      const match =
        (idsSet && idsSet.has(c.id)) ||
        (kpId && c.khoaPhongId === kpId) ||
        (kpMatch && c.khoaPhongId === kpMatch.id);
      if (match) {
        COMPUTERS.splice(i, 1);
        soLuongDaXoa++;
      }
    }
    addAudit(currentUser, 'XOA_HANG_LOAT_MAY_TINH', 'MAY_TINH', null, 'THANH_CONG', reqId, { soLuongDaXoa });
    return ok(res, { soLuongDaXoa }, reqId);
  }

  // May tinh list & create
  if (method === 'GET' && path === '/may-tinh') {
    const timKiem = (url.searchParams.get('timKiem') || '').trim().toLowerCase();
    const khoaFilter = url.searchParams.get('khoaPhongId');
    const stFilter = url.searchParams.get('trangThai');
    const nhomCpu = (url.searchParams.get('nhomCpu') || '').trim().toLowerCase();
    const ramMin = Number(url.searchParams.get('ramMinGb') || 0);
    const hdh = (url.searchParams.get('heDieuHanh') || '').trim().toLowerCase();
    const sapHetBh = url.searchParams.get('sapHetBaoHanh') === 'true';
    const canNangCap = url.searchParams.get('canNangCap') === 'true';
    const chuaKiemKe = url.searchParams.get('chuaKiemKe') === 'true';
    const in60Days = Date.now() + 60 * 86400_000;

    let filtered = filterComputersByScope(profile).filter((c) => {
      if (khoaFilter && c.khoaPhongId !== khoaFilter) return false;
      if (stFilter && c.trangThai !== stFilter) return false;
      if (nhomCpu && !(c.cpu || '').toLowerCase().includes(nhomCpu)) return false;
      if (ramMin > 0 && (c.ramGb || 0) < ramMin) return false;
      if (hdh && !(c.heDieuHanh || '').toLowerCase().includes(hdh)) return false;
      if (sapHetBh && (!c.hanBaoHanh || new Date(c.hanBaoHanh).getTime() > in60Days || new Date(c.hanBaoHanh).getTime() < Date.now())) return false;
      if (canNangCap && !c.canNangCap) return false;
      if (chuaKiemKe && c.daKiemKe) return false;
      if (timKiem) {
        const hay = `${c.maTaiSan} ${c.maMayTinh} ${c.tenMay} ${c.hostname} ${c.serialNumber || ''} ${c.ipChinh || ''} ${c.macChinh || ''} ${c.tenKhoaPhong} ${c.nguoiSuDung || ''}`.toLowerCase();
        if (!hay.includes(timKiem)) return false;
      }
      return true;
    });

    const sapXep = url.searchParams.get('sapXep') || 'maTaiSan';
    const dir = url.searchParams.get('huongSapXep') === 'desc' ? -1 : 1;
    filtered = [...filtered].sort((a, b) => {
      const va = String(a[sapXep] ?? '');
      const vb = String(b[sapXep] ?? '');
      return va.localeCompare(vb, 'vi') * dir;
    });

    const result = paginate(filtered.map(summarizeComputer), url.searchParams.get('trang'), url.searchParams.get('kichThuocTrang'));
    return ok(res, result, reqId);
  }

  if (method === 'POST' && path === '/may-tinh') {
    const body = await readJsonBody(req);
    const kp = KHOA_PHONGS.find((k) => k.id === body.khoaPhongId) || KHOA_PHONGS[0];
    const id = crypto.randomUUID();
    const taiSanId = crypto.randomUUID();
    const diskList = Array.isArray(body.oCung) ? body.oCung : [];
    const nicList = Array.isArray(body.cardMang) ? body.cardMang : [];
    const mainNic = nicList.find((n) => n.laCardChinh) || nicList[0];
    const totalGb = diskList.reduce((sum, d) => sum + (Number(d.dungLuongGb) || 0), 0);
    const newComp = {
      id,
      taiSanId,
      maTaiSan: String(body.maTaiSan || `MT-BV-${String(COMPUTERS.length + 1).padStart(4, '0')}`),
      maMayTinh: String(body.maMayTinh || `PC-${String(COMPUTERS.length + 1).padStart(4, '0')}`),
      tenMay: String(body.tenMay || 'PC-MOI'),
      tenTaiSan: String(body.tenMay || 'Máy tính mới'),
      hostname: String(body.hostname || body.tenMay || 'BV-PC-MOI'),
      serialNumber: body.serialNumber || null,
      loaiMay: body.loaiMay || 'MAY_BAN',
      hangSanXuat: body.hangSanXuat || 'Dell',
      model: body.model || 'OptiPlex',
      cpu: body.cauHinh?.cpu || null,
      ramGb: body.cauHinh?.ramGb ? Number(body.cauHinh.ramGb) : null,
      tongDungLuongLuuTruGb: totalGb || null,
      tomTatOCung: diskList[0] ? `${totalGb} GB ${diskList[0].loaiOCung}` : null,
      heDieuHanh: body.cauHinh?.heDieuHanh || null,
      phienBanOs: body.cauHinh?.phienBanOs || null,
      ipChinh: mainNic?.diaChiIp || null,
      macChinh: mainNic?.diaChiMac || null,
      khoaPhongId: kp.id,
      tenKhoaPhong: kp.tenKhoaPhong,
      nguoiSuDung: body.nguoiSuDung || null,
      trangThai: body.trangThai || 'DANG_SU_DUNG',
      mucDoQuanTrong: body.mucDoQuanTrong || 'TRUNG_BINH',
      hanBaoHanh: body.hanBaoHanh || null,
      phienBan: 1,
      ngayCapNhat: new Date().toISOString(),
      ngayTao: new Date().toISOString(),
      canNangCap: computeCanNangCap(body.cauHinh?.ramGb ? Number(body.cauHinh.ramGb) : 16, diskList.map((d) => d.loaiOCung), new Date().toISOString()),
      daKiemKe: true,
      coHeartbeat: true,
      qrCode: String(body.maTaiSan || id),
      barcode: String(body.maTaiSan || id),
      hinhAnhUrl: null,
      ngayMua: body.ngayMua || new Date().toISOString(),
      ngayDuaVaoSuDung: new Date().toISOString(),
      giaTriMua: body.giaTriMua ? Number(body.giaTriMua) : null,
      tenNhaCungCap: null,
      nguoiPhuTrach: body.nguoiPhuTrach || null,
      mucDichSuDung: body.mucDichSuDung || null,
      ghiChuKyThuat: body.ghiChuKyThuat || null,
      viTri: {
        coSo: kp.tenCoSo,
        toaNha: kp.tenToaNha,
        tang: kp.tenTang,
        phongLamViec: kp.tenPhong,
        viTriChiTiet: kp.tenViTri,
      },
      cauHinh: { secureBoot: true, maHoaODia: false, ...(body.cauHinh || {}) },
      oCung: diskList,
      cardMang: nicList,
      thietBiNgoaiVi: Array.isArray(body.thietBiNgoaiVi) ? body.thietBiNgoaiVi : [],
      baoHanh: [],
      lichSuTrangThai: [{ id: crypto.randomUUID(), trangThaiTruoc: null, trangThaiSau: body.trangThai || 'DANG_SU_DUNG', lyDo: 'Tạo mới trên hệ thống', nguoiThucHien: currentUser.hoTen, thoiGian: new Date().toISOString() }],
      lichSuCauHinh: [],
      thongTinVongDoi: { soBanGiao: 0, soDieuChuyen: 0, soSuaChua: 0, soBaoTri: 0, soKiemKe: 0, soTepDinhKem: 0 },
    };
    COMPUTERS.unshift(newComp);
    addAudit(currentUser, 'TAO_MAY_TINH', 'MAY_TINH', id, 'THANH_CONG', reqId, { maTaiSan: newComp.maTaiSan });
    return ok(res, newComp, reqId, 201);
  }

  const mtMatch = path.match(/^\/may-tinh\/([^/]+)$/);
  if (mtMatch) {
    const id = mtMatch[1];
    const comp = COMPUTERS.find((c) => c.id === id);
    if (!comp) return fail(res, 404, 'KHONG_TIM_THAY', 'Không tìm thấy máy tính.', reqId);

    if (method === 'GET') {
      const nhatKyGanDay = AUDIT_LOGS.filter((l) => l.doiTuongId === comp.id).slice(0, 10);
      return ok(res, { ...comp, nhatKyGanDay }, reqId);
    }

    if (method === 'PATCH') {
      const body = await readJsonBody(req);
      if (typeof body.phienBan === 'number' && body.phienBan !== comp.phienBan) {
        return fail(res, 409, 'XUNG_DOT_PHIEN_BAN', 'Hồ sơ đã được cập nhật bởi người khác, vui lòng tải lại.', reqId);
      }
      const oldStatus = comp.trangThai;
      if (body.tenMay) comp.tenMay = body.tenMay;
      if (body.hostname) comp.hostname = body.hostname;
      if (body.trangThai) comp.trangThai = body.trangThai;
      if (body.mucDoQuanTrong) comp.mucDoQuanTrong = body.mucDoQuanTrong;
      if ('nguoiSuDung' in body) comp.nguoiSuDung = body.nguoiSuDung;
      if ('serialNumber' in body) comp.serialNumber = body.serialNumber;
      if (body.khoaPhongId) {
        const kp = KHOA_PHONGS.find((k) => k.id === body.khoaPhongId);
        if (kp) {
          comp.khoaPhongId = kp.id;
          comp.tenKhoaPhong = kp.tenKhoaPhong;
        }
      }
      if (body.cauHinh) {
        comp.cauHinh = { ...comp.cauHinh, ...body.cauHinh };
        comp.cpu = comp.cauHinh.cpu || comp.cpu;
        comp.ramGb = comp.cauHinh.ramGb ?? comp.ramGb;
        comp.heDieuHanh = comp.cauHinh.heDieuHanh || comp.heDieuHanh;
        comp.phienBanOs = comp.cauHinh.phienBanOs || comp.phienBanOs;
      }
      if (Array.isArray(body.oCung)) {
        comp.oCung = body.oCung;
        comp.tongDungLuongLuuTruGb = body.oCung.reduce((s, d) => s + (Number(d.dungLuongGb) || 0), 0);
        comp.tomTatOCung = body.oCung[0] ? `${comp.tongDungLuongLuuTruGb} GB ${body.oCung[0].loaiOCung}` : comp.tomTatOCung;
      }
      if (Array.isArray(body.cardMang)) {
        comp.cardMang = body.cardMang;
        const mainNic = body.cardMang.find((n) => n.laCardChinh) || body.cardMang[0];
        if (mainNic) {
          comp.ipChinh = mainNic.diaChiIp || comp.ipChinh;
          comp.macChinh = mainNic.diaChiMac || comp.macChinh;
        }
      }
      if (Array.isArray(body.thietBiNgoaiVi)) comp.thietBiNgoaiVi = body.thietBiNgoaiVi;
      if (oldStatus !== comp.trangThai) {
        comp.lichSuTrangThai.unshift({
          id: crypto.randomUUID(),
          trangThaiTruoc: oldStatus,
          trangThaiSau: comp.trangThai,
          lyDo: 'Cập nhật hồ sơ máy tính',
          nguoiThucHien: currentUser.hoTen,
          thoiGian: new Date().toISOString(),
        });
      }
      comp.phienBan += 1;
      comp.ngayCapNhat = new Date().toISOString();
      comp.canNangCap = computeCanNangCap(comp.ramGb, comp.oCung.map((o) => o.loaiOCung), comp.ngayMua);
      addAudit(currentUser, 'CAP_NHAT_MAY_TINH', 'MAY_TINH', comp.id, 'THANH_CONG', reqId);
      return ok(res, comp, reqId);
    }

    if (method === 'DELETE') {
      const idx = COMPUTERS.findIndex((c) => c.id === id);
      if (idx !== -1) COMPUTERS.splice(idx, 1);
      BO_TRI_SO_DO.delete(id);
      addAudit(currentUser, 'XOA_MEM_MAY_TINH', 'MAY_TINH', comp.id, 'THANH_CONG', reqId);
      return ok(res, { id: comp.id, taiSanId: comp.taiSanId, daXoa: true }, reqId);
    }
  }

  // Tai san & Nhom tai san
  if (method === 'GET' && path === '/tai-san/nhom') {
    return ok(
      res,
      ASSET_GROUPS.map((g) => ({
        ...g,
        _count: { taiSan: g.laMayTinh ? COMPUTERS.length : 0 },
      })),
      reqId,
    );
  }

  if (method === 'POST' && path === '/tai-san/nhom') {
    const body = await readJsonBody(req);
    const ma = String(body.maNhom || '').trim().toUpperCase();
    const ten = String(body.tenNhom || '').trim();
    if (!ma || !ten) return fail(res, 400, 'DU_LIEU_KHONG_HOP_LE', 'Mã và tên nhóm tài sản là bắt buộc.', reqId);
    const grp = { id: crypto.randomUUID(), maNhom: ma, tenNhom: ten, moTa: body.moTa || null, laMayTinh: false };
    ASSET_GROUPS.push(grp);
    return ok(res, grp, reqId, 201);
  }

  if (method === 'GET' && path === '/tai-san') {
    const timKiem = (url.searchParams.get('timKiem') || '').trim().toLowerCase();
    const stFilter = url.searchParams.get('trangThai');
    const items = filterComputersByScope(profile)
      .filter((c) => {
        if (stFilter && c.trangThai !== stFilter) return false;
        if (timKiem) {
          const hay = `${c.maTaiSan} ${c.tenTaiSan} ${c.serialNumber || ''} ${c.nguoiSuDung || ''}`.toLowerCase();
          if (!hay.includes(timKiem)) return false;
        }
        return true;
      })
      .map((c) => ({
        id: c.taiSanId,
        maTaiSan: c.maTaiSan,
        tenTaiSan: c.tenTaiSan,
        serialNumber: c.serialNumber,
        nguoiSuDung: c.nguoiSuDung,
        trangThai: c.trangThai,
        hanBaoHanh: c.hanBaoHanh,
        nhomTaiSan: { id: ASSET_GROUPS[0].id, tenNhom: ASSET_GROUPS[0].tenNhom, laMayTinh: true },
        khoaPhong: { id: c.khoaPhongId, tenKhoaPhong: c.tenKhoaPhong },
        mayTinh: { id: c.id },
      }));
    return ok(res, paginate(items, url.searchParams.get('trang'), url.searchParams.get('kichThuocTrang')), reqId);
  }

  // Nguoi dung
  if (method === 'GET' && path === '/nguoi-dung/tham-chieu') {
    const defPwCfg = CONFIGS.find((c) => c.khoaCauHinh === 'MAT_KHAU_MAC_DINH_TAI_KHOAN');
    const forceCfg = CONFIGS.find((c) => c.khoaCauHinh === 'BUOC_DOI_MAT_KHAU_LAN_DAU');
    return ok(
      res,
      {
        vaiTro: ROLES.map((r) => ({
          id: r.id,
          maVaiTro: r.maVaiTro,
          tenVaiTro: r.tenVaiTro,
          moTa: r.moTa,
          laHeThong: r.laHeThong,
          quyen: r.quyenCodes.map((c) => permByCode.get(c)).filter(Boolean),
        })),
        quyen: PERMS,
        khoaPhong: KHOA_PHONGS.map((k) => ({
          id: k.id,
          maKhoaPhong: k.maKhoaPhong,
          tenKhoaPhong: k.tenKhoaPhong,
          coSoId: k.coSoId,
        })),
        coSo: [{ id: CO_SO_ID, maCoSo: 'CS-CHINH', tenCoSo: 'Bệnh viện Đa khoa Trung tâm [Dữ liệu giả lập]' }],
        cauHinhMatKhau: {
          doDaiMatKhauMacDinh: (defPwCfg?.giaTri || 'Bvdnc@123').length,
          buocDoiMatKhauMacDinh: forceCfg?.giaTri !== 'false',
        },
      },
      reqId,
    );
  }

  if (method === 'GET' && path === '/nguoi-dung') {
    const timKiem = (url.searchParams.get('timKiem') || '').trim().toLowerCase();
    const filtered = USERS.filter((u) => {
      if (!timKiem) return true;
      return `${u.tenDangNhap} ${u.hoTen} ${u.email}`.toLowerCase().includes(timKiem);
    }).map((u) => {
      const prof = buildUserProfile(u);
      return {
        ...prof,
        dangHoatDong: u.dangHoatDong,
        daKhoa: u.daKhoa,
        lanDangNhapCuoi: u.lanDangNhapCuoi,
        ngayTao: u.lanDangNhapCuoi || new Date().toISOString(),
        soQuyenHieuLuc: prof.quyen.length,
        soQuyenCapThem: prof.quyenRieng.filter((q) => q.cheDo === 'CAP_THEM').length,
        soQuyenThuHoi: prof.quyenRieng.filter((q) => q.cheDo === 'THU_HOI').length,
        soPhienHoatDong: [...SESSIONS.values()].filter((s) => s.userId === u.id).length,
      };
    });
    return ok(res, paginate(filtered, url.searchParams.get('trang'), url.searchParams.get('kichThuocTrang')), reqId);
  }

  if (method === 'POST' && path === '/nguoi-dung') {
    const body = await readJsonBody(req);
    const defPwCfg = CONFIGS.find((c) => c.khoaCauHinh === 'MAT_KHAU_MAC_DINH_TAI_KHOAN');
    const matKhauKhoiTao = String(body.matKhau || defPwCfg?.giaTri || DEFAULT_DEV_PASSWORD);
    const u = {
      id: crypto.randomUUID(),
      tenDangNhap: String(body.tenDangNhap || '').trim(),
      hoTen: String(body.hoTen || '').trim(),
      email: String(body.email || '').trim(),
      chucDanh: body.chucDanh || null,
      matKhau: matKhauKhoiTao,
      dangHoatDong: true,
      daKhoa: false,
      mfaDaBat: false,
      buocDoiMatKhau: body.buocDoiMatKhau ?? true,
      phamViDuLieu: body.phamViDuLieu || 'THEO_KHOA_PHONG',
      lanDangNhapCuoi: null,
      vaiTroIds: Array.isArray(body.vaiTroIds) && body.vaiTroIds.length ? body.vaiTroIds : [ROLES[ROLES.length - 1].id],
      khoaPhongIds: Array.isArray(body.khoaPhongIds) ? body.khoaPhongIds : [],
      quyenRieng: [],
    };
    USERS.push(u);
    addAudit(currentUser, 'TAO_NGUOI_DUNG', 'NGUOI_DUNG', u.id, 'THANH_CONG', reqId, { tenDangNhap: u.tenDangNhap });
    const prof = buildUserProfile(u);
    return ok(
      res,
      {
        id: u.id,
        tenDangNhap: u.tenDangNhap,
        hoTen: u.hoTen,
        email: u.email,
        chucDanh: u.chucDanh,
        matKhauKhoiTao,
        cheDoMatKhau: body.cheDoMatKhau || 'MAC_DINH',
        buocDoiMatKhau: u.buocDoiMatKhau,
        phamViDuLieu: prof.phamViDuLieu,
        vaiTro: prof.vaiTro,
        khoaPhongPhamVi: prof.khoaPhongPhamVi,
        coSoPhamVi: prof.coSoPhamVi,
        thoiDiemTao: new Date().toISOString(),
      },
      reqId,
      201,
    );
  }

  const userResetPwMatch = path.match(/^\/nguoi-dung\/([^/]+)\/dat-lai-mat-khau$/);
  if (method === 'POST' && userResetPwMatch) {
    const u = USERS.find((item) => item.id === userResetPwMatch[1]);
    if (!u) return fail(res, 404, 'KHONG_TIM_THAY', 'Không tìm thấy tài khoản.', reqId);
    const body = await readJsonBody(req);
    const defPwCfg = CONFIGS.find((c) => c.khoaCauHinh === 'MAT_KHAU_MAC_DINH_TAI_KHOAN');
    const mkMoi = String(body.matKhau || defPwCfg?.giaTri || 'Bvdnc@123');
    u.matKhau = mkMoi;
    u.buocDoiMatKhau = body.buocDoiMatKhau ?? true;
    const prof = buildUserProfile(u);
    return ok(
      res,
      {
        id: u.id,
        tenDangNhap: u.tenDangNhap,
        hoTen: u.hoTen,
        email: u.email,
        chucDanh: u.chucDanh,
        matKhauKhoiTao: mkMoi,
        cheDoMatKhau: body.cheDoMatKhau || 'MAC_DINH',
        buocDoiMatKhau: u.buocDoiMatKhau,
        phamViDuLieu: prof.phamViDuLieu,
        vaiTro: prof.vaiTro,
        khoaPhongPhamVi: prof.khoaPhongPhamVi,
        coSoPhamVi: prof.coSoPhamVi,
        thoiDiemTao: new Date().toISOString(),
      },
      reqId,
    );
  }

  const userQuyenRiengMatch = path.match(/^\/nguoi-dung\/([^/]+)\/quyen-rieng$/);
  if (method === 'PUT' && userQuyenRiengMatch) {
    const u = USERS.find((item) => item.id === userQuyenRiengMatch[1]);
    if (!u) return fail(res, 404, 'KHONG_TIM_THAY', 'Không tìm thấy tài khoản.', reqId);
    const body = await readJsonBody(req);
    const danhSach = Array.isArray(body.danhSach) ? body.danhSach : [];
    u.quyenRieng = danhSach
      .map((item) => {
        const perm = PERMS.find((p) => p.id === item.quyenId);
        if (!perm) return null;
        return {
          quyenId: perm.id,
          maQuyen: perm.maQuyen,
          tenQuyen: perm.tenQuyen,
          nhomQuyen: perm.nhomQuyen,
          cheDo: item.cheDo,
          lyDo: item.lyDo ?? null,
          ngayCapNhat: new Date().toISOString(),
        };
      })
      .filter(Boolean);
    return ok(
      res,
      {
        id: u.id,
        soQuyenCapThem: u.quyenRieng.filter((q) => q.cheDo === 'CAP_THEM').length,
        soQuyenThuHoi: u.quyenRieng.filter((q) => q.cheDo === 'THU_HOI').length,
        soPhienDaThuHoi: 0,
      },
      reqId,
    );
  }

  const userRevokeSessMatch = path.match(/^\/nguoi-dung\/([^/]+)\/thu-hoi-phien$/);
  if (method === 'POST' && userRevokeSessMatch) {
    const u = USERS.find((item) => item.id === userRevokeSessMatch[1]);
    if (!u) return fail(res, 404, 'KHONG_TIM_THAY', 'Không tìm thấy tài khoản.', reqId);
    let soPhienDaThuHoi = 0;
    for (const [sid, s] of SESSIONS.entries()) {
      if (s.userId === u.id && sid !== sess.id) {
        SESSIONS.delete(sid);
        soPhienDaThuHoi++;
      }
    }
    return ok(res, { id: u.id, soPhienDaThuHoi }, reqId);
  }

  const userPatchMatch = path.match(/^\/nguoi-dung\/([^/]+)$/);
  if (method === 'PATCH' && userPatchMatch) {
    const u = USERS.find((item) => item.id === userPatchMatch[1]);
    if (!u) return fail(res, 404, 'KHONG_TIM_THAY', 'Không tìm thấy tài khoản.', reqId);
    const body = await readJsonBody(req);
    if (typeof body.hoTen === 'string') u.hoTen = body.hoTen.trim();
    if (typeof body.email === 'string') u.email = body.email.trim();
    if ('chucDanh' in body) u.chucDanh = body.chucDanh;
    if (typeof body.daKhoa === 'boolean') u.daKhoa = body.daKhoa;
    if (typeof body.dangHoatDong === 'boolean') u.dangHoatDong = body.dangHoatDong;
    if (typeof body.buocDoiMatKhau === 'boolean') u.buocDoiMatKhau = body.buocDoiMatKhau;
    if (typeof body.phamViDuLieu === 'string') u.phamViDuLieu = body.phamViDuLieu;
    if (Array.isArray(body.vaiTroIds) && body.vaiTroIds.length > 0) u.vaiTroIds = body.vaiTroIds;
    if (Array.isArray(body.khoaPhongIds)) u.khoaPhongIds = body.khoaPhongIds;
    return ok(res, { id: u.id, daCapNhat: true }, reqId);
  }

  // Vai tro & Phan quyen
  if (method === 'GET' && path === '/phan-quyen') {
    return ok(res, PERMS, reqId);
  }

  if (method === 'GET' && path === '/vai-tro') {
    const list = ROLES.map((r) => ({
      id: r.id,
      maVaiTro: r.maVaiTro,
      tenVaiTro: r.tenVaiTro,
      moTa: r.moTa,
      laHeThong: r.laHeThong,
      soNguoiDung: USERS.filter((u) => u.vaiTroIds.includes(r.id)).length,
      quyen: r.quyenCodes.map((c) => permByCode.get(c)).filter(Boolean),
    }));
    return ok(res, list, reqId);
  }

  if (method === 'POST' && path === '/vai-tro') {
    const body = await readJsonBody(req);
    const role = {
      id: crypto.randomUUID(),
      maVaiTro: String(body.maVaiTro || '').trim().toLowerCase(),
      tenVaiTro: String(body.tenVaiTro || '').trim(),
      moTa: body.moTa || null,
      laHeThong: false,
      quyenCodes: [],
    };
    ROLES.push(role);
    return ok(res, { ...role, quyen: [] }, reqId, 201);
  }

  const rolePermMatch = path.match(/^\/vai-tro\/([^/]+)\/quyen$/);
  if ((method === 'PUT' || method === 'PATCH') && rolePermMatch) {
    const role = ROLES.find((r) => r.id === rolePermMatch[1]);
    if (!role) return fail(res, 404, 'KHONG_TIM_THAY', 'Không tìm thấy vai trò.', reqId);
    if (role.maVaiTro === 'root') {
      return fail(res, 400, 'KHONG_THE_GO_QUYEN_ROOT', 'Vai trò Root luôn giữ toàn bộ quyền hệ thống.', reqId);
    }
    const body = await readJsonBody(req);
    const qIds = Array.isArray(body.quyenIds) ? body.quyenIds : [];
    role.quyenCodes = qIds
      .map((qid) => PERMS.find((p) => p.id === qid)?.maQuyen)
      .filter(Boolean);
    addAudit(currentUser, 'CAP_NHAT_PHAN_QUYEN', 'VAI_TRO', role.id, 'THANH_CONG', reqId);
    return ok(res, { thanhCong: true }, reqId);
  }

  const roleDelMatch = path.match(/^\/vai-tro\/([^/]+)$/);
  if (method === 'DELETE' && roleDelMatch) {
    const idx = ROLES.findIndex((r) => r.id === roleDelMatch[1]);
    if (idx === -1) return fail(res, 404, 'KHONG_TIM_THAY', 'Không tìm thấy vai trò.', reqId);
    if (ROLES[idx].laHeThong) return fail(res, 400, 'KHONG_THE_XOA', 'Không thể xóa vai trò hệ thống.', reqId);
    ROLES.splice(idx, 1);
    return ok(res, { daXoa: true }, reqId);
  }

  // Nhat ky & Cau hinh
  if (method === 'GET' && path === '/nhat-ky') {
    const timKiem = (url.searchParams.get('timKiem') || '').trim().toLowerCase();
    const filtered = AUDIT_LOGS.filter((l) => {
      if (!timKiem) return true;
      return `${l.tenNguoiThucHien} ${l.hanhDong} ${l.doiTuong} ${l.requestId || ''}`.toLowerCase().includes(timKiem);
    });
    return ok(res, paginate(filtered, url.searchParams.get('trang'), url.searchParams.get('kichThuocTrang')), reqId);
  }

  if (method === 'GET' && path === '/cau-hinh') {
    return ok(res, CONFIGS, reqId);
  }

  const cfgMatch = path.match(/^\/cau-hinh\/([^/]+)$/);
  if (method === 'PATCH' && cfgMatch) {
    const khoa = decodeURIComponent(cfgMatch[1]);
    const cfg = CONFIGS.find((c) => c.khoaCauHinh === khoa);
    if (!cfg) return fail(res, 404, 'KHONG_TIM_THAY', 'Không tìm thấy khóa cấu hình.', reqId);
    const body = await readJsonBody(req);
    cfg.giaTri = String(body.giaTri ?? cfg.giaTri);
    cfg.ngayCapNhat = new Date().toISOString();
    addAudit(currentUser, 'CAP_NHAT_CAU_HINH', 'CAU_HINH', cfg.id, 'THANH_CONG', reqId, { khoa, giaTri: cfg.giaTri });
    return ok(res, cfg, reqId);
  }

  // Thiet bi Phong CNTT
  if (method === 'GET' && path === '/thiet-bi-cntt/mau-nhap') {
    const csv = `\uFEFFSTT,Tên thiết bị y tế,Chủng loại (Model),Số Serial,Hãng sản xuất,Xuất xứ,Năm sản xuất,Số lượng bàn giao,Số lượng thực tế,Số lượng hỏng,Tần suất sử dụng,Người phụ trách quản lý,Ghi chú,Nhóm thiết bị\r\n1,"Thiết bị tường lửa bảo mật (Firewall)","FortiGate 100F","FG100FTK260001","Fortinet","Mỹ",2025,1,1,0,"Thường xuyên","KS. Nguyễn Văn A","Đặt tại tủ Rack trung tâm","Hạ tầng CNTT"\r\n`;
    res.writeHead(200, {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="mau-nhap-thiet-bi-cntt-qltsbv.csv"',
      'X-Request-Id': reqId,
    });
    res.end(csv);
    return;
  }

  if (method === 'GET' && path === '/thiet-bi-cntt/xuat-phieu') {
    const header = 'STT,Tên thiết bị y tế,Chủng loại (Model),Số Serial,Hãng sản xuất,Số lượng bàn giao,Số lượng thực tế,Số lượng hỏng';
    const lines = THIET_BI_CNTT.map(
      (r, idx) =>
        `${idx + 1},"${r.tenThietBi}","${r.model || ''}","${r.serialNumber || ''}","${r.hangSanXuat || ''}",${r.soLuongBanGiao},${r.soLuongThucTe ?? ''},${r.soLuongHong}`,
    );
    const csv = `\uFEFF${header}\n${lines.join('\n')}`;
    res.writeHead(200, {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="phieu-bao-cao-tai-san-phong-cntt.csv"',
    });
    res.end(csv);
    return;
  }

  if (method === 'POST' && path === '/thiet-bi-cntt/nhap-file') {
    await readJsonBody(req);
    return ok(res, { tongDong: 0, daTaoMoi: 0, daCapNhat: 0, boQua: 0, loi: [] }, reqId);
  }

  if (method === 'GET' && path === '/thiet-bi-cntt') {
    const timKiem = (url.searchParams.get('timKiem') || '').trim().toLowerCase();
    const nhomFilter = (url.searchParams.get('nhomThietBi') || '').trim();
    const nhomKeys = ['HA_TANG_CNTT', 'MAY_IN_NGOAI_VI', 'DUNG_CU_KY_THUAT', 'NOI_THAT_VAN_PHONG'];
    const danhSach = THIET_BI_CNTT.filter((r) => {
      if (nhomFilter && r.nhomThietBi !== nhomFilter) return false;
      if (timKiem && !`${r.tenThietBi} ${r.model || ''} ${r.serialNumber || ''}`.toLowerCase().includes(timKiem)) return false;
      return true;
    });
    const thongKe = {
      tongDanhMuc: THIET_BI_CNTT.length,
      tongSoLuongBanGiao: THIET_BI_CNTT.reduce((s, r) => s + r.soLuongBanGiao, 0),
      tongSoLuongThucTe: THIET_BI_CNTT.reduce((s, r) => s + (r.soLuongThucTe ?? 0), 0),
      tongSoLuongHong: THIET_BI_CNTT.reduce((s, r) => s + r.soLuongHong, 0),
      soMucHong: THIET_BI_CNTT.filter((r) => r.soLuongHong > 0).length,
      soMucChenhLech: THIET_BI_CNTT.filter((r) => r.soLuongThucTe === null || r.soLuongThucTe !== r.soLuongBanGiao).length,
      theoNhom: nhomKeys.map((nhom) => {
        const sub = THIET_BI_CNTT.filter((r) => r.nhomThietBi === nhom);
        return { nhom, soMuc: sub.length, tongSoLuong: sub.reduce((s, r) => s + r.soLuongBanGiao, 0) };
      }),
    };
    return ok(res, { danhSach, thongKe }, reqId);
  }

  if (method === 'POST' && path === '/thiet-bi-cntt') {
    const body = await readJsonBody(req);
    const tenThietBi = String(body.tenThietBi || '').trim();
    if (tenThietBi.length < 2) {
      return fail(res, 400, 'DU_LIEU_KHONG_HOP_LE', 'Tên thiết bị tối thiểu 2 ký tự.', reqId);
    }
    const item = {
      id: crypto.randomUUID(),
      thuTu: Number(body.thuTu) || THIET_BI_CNTT.length + 1,
      tenThietBi,
      nhomThietBi: body.nhomThietBi || 'HA_TANG_CNTT',
      model: body.model ?? null,
      serialNumber: body.serialNumber ?? null,
      hangSanXuat: body.hangSanXuat ?? null,
      xuatXu: body.xuatXu ?? null,
      namSanXuat: body.namSanXuat ?? null,
      soLuongBanGiao: Number(body.soLuongBanGiao ?? 1),
      soLuongThucTe: body.soLuongThucTe === undefined ? Number(body.soLuongBanGiao ?? 1) : body.soLuongThucTe,
      soLuongHong: Number(body.soLuongHong ?? 0),
      tanSuatSuDung: body.tanSuatSuDung ?? null,
      nguoiPhuTrach: body.nguoiPhuTrach ?? null,
      ghiChu: body.ghiChu ?? null,
      ngayTao: new Date().toISOString(),
      ngayCapNhat: new Date().toISOString(),
    };
    THIET_BI_CNTT.push(item);
    return ok(res, item, reqId, 201);
  }

  const tbCnttMatch = path.match(/^\/thiet-bi-cntt\/([^/]+)$/);
  if (tbCnttMatch) {
    const tbId = tbCnttMatch[1];
    const idx = THIET_BI_CNTT.findIndex((r) => r.id === tbId);
    if (idx === -1) return fail(res, 404, 'KHONG_TIM_THAY', 'Không tìm thấy thiết bị Phòng CNTT.', reqId);
    if (method === 'PATCH') {
      const body = await readJsonBody(req);
      THIET_BI_CNTT[idx] = {
        ...THIET_BI_CNTT[idx],
        ...body,
        ngayCapNhat: new Date().toISOString(),
      };
      return ok(res, THIET_BI_CNTT[idx], reqId);
    }
    if (method === 'DELETE') {
      THIET_BI_CNTT.splice(idx, 1);
      return ok(res, { thanhCong: true, id: tbId }, reqId);
    }
  }

  return fail(res, 404, 'KHONG_TIM_THAY_ENDPOINT', `Không tìm thấy đường dẫn ${method} ${path}`, reqId);
});

export { server };

if (process.env.QLTSBV_PREVIEW_NO_LISTEN !== '1') {
  server.listen(PORT, '127.0.0.1', () => {
    console.log(`[QLTSBV Dev Preview API] Dang lang nghe tai http://127.0.0.1:${PORT}/api/v1 (350 may tinh gia lap, mat khau mac dinh: ${DEFAULT_DEV_PASSWORD})`);
  });
}

'use client';

import {
  TRANG_THAI_TAI_SAN,
  type KhoaPhongNode,
  type MayTinhListItem,
  type PaginatedResponse,
} from '@qltsbv/types';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import {
  Boxes,
  Building2,
  ChevronRight,
  Eye,
  EyeOff,
  Layers,
  LocateFixed,
  MapPin,
  MapPlan,
  Minus,
  Move,
  Orbit,
  Plus,
  Search,
  X,
} from '@/components/icons/qltsbv-icons';
import {
  MA_KHOA_AN_TREN_MO_HINH,
  MA_KHOA_NGOAI_TOA_NHA,
  MO_TA_TANG_3D,
  TANG_CHUAN_THEO_MA_KHOA,
  THU_TU_KHU_NGOAI,
  boTriMayTinhTrongPhong3D,
  layViTriKhoaTrenSan3D,
  rutGonTenKhoa,
  rutGonTenQuayTrongPhong,
  type BanMayTinh3D,
  type KhuVucTang,
  type ViTriKhoaTrenSan3D,
} from '@/components/so-do/bo-cuc-khong-gian-3d';
import { HINH_HOC_SAN_TANG, type Diem2D } from '@/components/so-do/kien-truc-tang-cad';
import {
  PopoverThongTin3D,
  type DuLieuPopover3D,
} from '@/components/so-do/popover-thong-tin-3d';
import type { CoSoTreeNode } from '@/components/so-do/so-do-cay-benh-vien';
import {
  chongDeNhan2D,
  dangKyTaiLogoBvdnc,
  timIdTaiDiem,
  tinhViTriNhanKhoa2D,
  tinhViTriNhanTang2D,
  veGocPhong3D,
  veMatCatTang3D,
  veToaNha10Tang3D,
  type CameraKienTruc3D,
} from '@/components/so-do/ve-mo-hinh-kien-truc-3d';
import { Button } from '@/components/ui/button';
import { NavIconButton } from '@/components/ui/nav-icon-button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/empty-error-state';
import { Input } from '@/components/ui/input';
import { MacSelect } from '@/components/ui/mac-select';
import { StatusBadge } from '@/components/ui/status-badge';
import { goiApi } from '@/lib/api-client';
import { boGhiChuNgoac } from '@/lib/format';
import {
  coOverlayDangMo,
  dangNhapLieu,
  laPhimTatBiChan,
  xuLyEscOTimKiem,
} from '@/lib/keyboard-shortcuts';
import {
  dayUrlAnToan,
  luiVeHoacDieuHuong,
  taoUrlTuQuery,
  thayTheUrlAnToan,
} from '@/lib/lich-su-dieu-huong';
import {
  NHOM_KHOA_NHIEU_TANG,
  boDauTimKiem,
  dinhDangNhanTangNgan,
  dinhDangTenTangDayDu,
  giaiMaLocKhoaVaTang,
  layThuTuTangDonVi,
  taoGiaTriNhomKhoa,
  taoTuyChonLocKhoa,
} from '@/lib/nhom-khoa-nhieu-tang';
import { dinhDangSo } from '@/lib/format';
import { cn } from '@/lib/utils';

type CapXem3D = 'toa-nha' | 'san-tang' | 'goc-phong';

interface KhoaTrongMoHinh {
  id: string;
  maKhoaPhong: string;
  tenKhoaPhong: string;
  tenTang: string;
  thuTuTang: number;
  tongMayTinh: number;
  dangSuDung: number;
  dangSuaChua: number;
  huHong: number;
  phongLamViec: Array<{
    id: string;
    tenPhong: string;
    soMayTheoCay: number;
  }>;
}

interface TangTrongMoHinh {
  id: string;
  tenTang: string;
  thuTu: number;
  khoaList: KhoaTrongMoHinh[];
  tongMayTinh: number;
  dangSuDung: number;
  dangSuaChua: number;
  huHong: number;
}

type GocNhinPreset = '3d' | 'mat-tien' | 'tren-cao' | 'bang';

const ZOOM_MIN = 0.55;
const ZOOM_MAX = 2.8;
const PITCH_MIN = 0;
const PITCH_MAX = 76;

/** Nhãn tiếng Việt gọn gàng trên các tầng đông phòng (Tầng 2) giúp đọc ngay tên phòng thay vì mã viết tắt */
const NHAN_NGAN_TANG_DONG: Record<string, string> = {
  KXN: 'Xét nghiệm',
  KRH: 'Nha khoa',
  KK2: 'Khám 2',
  KK3: 'Khám 3',
  PHCQT: 'Tổ chức HC',
  PTTR: 'Thanh tra',
  PQLCL: 'Chất lượng',
  PKHTH: 'Kế hoạch TH',
  PQTTB: 'Thiết bị',
  PKHDV: 'PTDV',
  PTCKT: 'Kế toán',
  PDD: 'Điều dưỡng',
  PCSKH: 'CSKH',
  PCNTT: 'CNTT',
  PTT: 'Truyền thông',
  PBGD: 'Ban Giám đốc',
};

const CAMERA_MAC_DINH: Record<CapXem3D, Required<CameraKienTruc3D>> = {
  'toa-nha': { yawDeg: -9, pitchDeg: 66, zoom: 1.0, panX: 0, panY: 0 },
  'san-tang': { yawDeg: -26, pitchDeg: 46, zoom: 1, panX: 0, panY: 0 },
  'goc-phong': { yawDeg: 32, pitchDeg: 48, zoom: 1, panX: 0, panY: 0 },
};

/** Góc nhìn nghiêng từ trên xuống tối ưu khi cô lập 1 khoa / vị trí kiểu Google Maps 3D */
const CAMERA_CO_LAP_TOA_NHA: Required<CameraKienTruc3D> = {
  yawDeg: -22,
  pitchDeg: 52,
  zoom: 1.04,
  panX: 0,
  panY: 0,
};

const PRESET_CAMERA: Record<CapXem3D, Record<GocNhinPreset, Required<CameraKienTruc3D>>> = {
  'toa-nha': {
    '3d': { yawDeg: -9, pitchDeg: 66, zoom: 1.0, panX: 0, panY: 0 },
    'mat-tien': { yawDeg: -2, pitchDeg: 74, zoom: 1.04, panX: 0, panY: 6 },
    'tren-cao': { yawDeg: -24, pitchDeg: 34, zoom: 0.96, panX: 0, panY: 0 },
    bang: { yawDeg: 0, pitchDeg: 0, zoom: 0.84, panX: 0, panY: 0 },
  },
  'san-tang': {
    '3d': { yawDeg: -26, pitchDeg: 46, zoom: 1, panX: 0, panY: 0 },
    'mat-tien': { yawDeg: -18, pitchDeg: 66, zoom: 1.12, panX: 0, panY: 8 },
    'tren-cao': { yawDeg: -12, pitchDeg: 26, zoom: 1.04, panX: 0, panY: 0 },
    bang: { yawDeg: 0, pitchDeg: 0, zoom: 1.02, panX: 0, panY: 0 },
  },
  'goc-phong': {
    '3d': { yawDeg: 32, pitchDeg: 48, zoom: 1, panX: 0, panY: 0 },
    'mat-tien': { yawDeg: 24, pitchDeg: 64, zoom: 1.12, panX: 0, panY: 10 },
    'tren-cao': { yawDeg: 40, pitchDeg: 28, zoom: 1.06, panX: 0, panY: 0 },
    bang: { yawDeg: 0, pitchDeg: 0, zoom: 1.06, panX: 0, panY: 0 },
  },
};

function layMauTrangThaiDonVi(donVi: {
  tongMayTinh: number;
  dangSuaChua: number;
  huHong: number;
}): string {
  if (donVi.tongMayTinh === 0) return '#94a3b8';
  if (donVi.huHong > 0) return '#f43f5e';
  if (donVi.dangSuaChua > 0) return '#f59e0b';
  return '#10b981';
}

const NHAN_KHU_VUC_DE_HIEU: Record<KhuVucTang, string> = {
  'canh-trai': 'Cánh Trái',
  'canh-phai': 'Cánh Phải',
  'mat-tien': 'Sảnh chính',
  'khu-sau': 'Khu phía sau',
  'trung-tam': 'Khu trung tâm',
};

/** Biệt danh tìm nhanh không dấu cho các khoa / phòng thường gọi tắt */
const BIET_DANH_KHOA: Record<string, readonly string[]> = {
  PCNTT: [
    'cntt',
    'it',
    'cong nghe thong tin',
    'phong cong nghe thong tin',
    'kiosk',
    'boc so',
    'thong tin',
    'mini pc',
  ],
  KCC: ['cap cuu', 'cc', 'er', 'icu'],
  KKS: ['ksnk', 'kiem soat nhiem khuan', 'tiep lieu thanh trung', 'tiet trung'],
  TTTC: ['tiem chung', 'tttc', 'vaccine', 'vac xin', 'khu ngoai'],
  BQTTN: ['ban quan tri', 'quan tri toa nha', 'bqt', 'ky thuat', 'ham'],
  PDD: ['dieu duong', 'dd'],
  PBGD: ['ban giam doc', 'giam doc', 'bgd', 'pho gd', 'truc lanh dao'],
  PCSKH: ['cskh', 'cham soc khach hang', 'quay huong dan'],
  PTCKT: ['tckt', 'tai chinh', 'ke toan', 'quay thu'],
  CDHA: ['cdha', 'chan doan hinh anh', 'xquang', 'ct', 'mri', 'sieu am'],
  KXN: ['xn', 'xet nghiem', 'lab'],
  KGM: ['ptgm', 'phau thuat', 'gay me', 'hoi suc', 'phong mo', 'mo'],
  KKB: ['kham benh', 'pk', 'phong kham'],
  KK2: ['kham 2', 'khu kham 2', 'vip'],
  KK3: ['kham 3', 'khu kham 3'],
  KD: ['duoc', 'nha thuoc', 'kho thuoc'],
  KYHCT: ['yhct', 'y hoc co truyen', 'phuc hoi chuc nang', 'phcn'],
  K3CK: ['3ck', 'mat', 'tmh', 'tai mui hong', 'rhm', 'rang ham mat'],
  KNT: ['noi tong hop', 'khoa noi'],
  KNTH: ['ngoai tong hop', 'khoa ngoai'],
  DNTNT: ['than nhan tao', 'tnt', 'loc mau'],
  TDD: ['dinh duong'],
  QTM: ['tham my', 'tham mi', 'la ratio', 'qtm', 'tttm', 'quay tham my', 'trung tam tham my'],
};

/** Chuyển mô tả vị trí từ dữ liệu bản vẽ CAD sang tiếng Việt tự nhiên, dễ hiểu */
function dinhDangViTriDeHieu(moTa: string): string {
  return moTa
    .replace(/Quầy\s+Đ\.D\s+Trực/gi, 'Quầy điều dưỡng trực')
    .replace(/\bĐ\.D\b/g, 'điều dưỡng')
    .replace(/(^|[·•]\s*)P\.\s*/g, '$1Phòng ')
    .replace(
      /\s*\((?:đúng tọa độ ổ mạng|ổ mạng|Trục|Tầng\s*\d+|T\d+\.SW\d+\.\d+|B\d+\.SW\d+\.\d+|cạnh Bắc(?:\s+mở rộng)?|cánh chéo 45°|Đông|Tây|Nam|Bắc|phía Bắc|phía Nam|phía Đông|phía Tây)[^)]*\)/gi,
      '',
    )
    .replace(/Góc Tây-Bắc\s*·\s*/gi, 'Góc trong bên trái · ')
    .replace(/Góc Tây-Bắc\s+/gi, 'Góc trong ')
    .replace(/\bHướng Bắc\s+nhìn/g, 'Nhìn')
    .replace(/\bhướng Đông\s+nhìn/gi, 'nhìn')
    .replace(/\bHướng Bắc\s+sát/g, 'Sát')
    .replace(/\bHướng Bắc\s+đối diện/g, 'Đối diện')
    .replace(/\bHướng Bắc\s+vào/g, 'Hướng vào')
    .replace(/\btường Bắc\b/gi, 'tường phía trong')
    .replace(/\btường Nam\b/gi, 'tường phía trước')
    .replace(/\btường Đông\b/gi, 'tường bên phải')
    .replace(/\btường Tây\b/gi, 'tường bên trái')
    .replace(/\bvách ngăn Tây\b/gi, 'vách ngăn bên trái')
    .replace(/\bvách ngăn Đông\b/gi, 'vách ngăn bên phải')
    .replace(/\bvách Đông\b/gi, 'vách bên phải')
    .replace(/\bvách Tây\b/gi, 'vách bên trái')
    .replace(/\bkỹ thuật Đông\b/gi, 'kỹ thuật bên phải')
    .replace(/\bgóc Đông\b/gi, 'góc bên phải')
    .replace(/\bgóc Tây\b/gi, 'góc bên trái')
    .replace(/\bsảnh chờ Đông\b/gi, 'sảnh chờ')
    .replace(/\bphía Bắc\b/gi, 'phía trong')
    .replace(/\bphía Nam\b/gi, 'phía trước')
    .replace(/\bphía Đông\b/gi, 'bên phải')
    .replace(/\bphía Tây\b/gi, 'bên trái')
    .replace(/\b(Vị trí|Cửa|cửa|số)\s+(\d+)/g, '$1\u00A0$2')
    .replace(/\s{2,}/g, ' ')
    .replace(/\s*·\s*$/g, '')
    .trim();
}

function layMauTrangThaiMay(trangThai: MayTinhListItem['trangThai']): string {
  if (trangThai === TRANG_THAI_TAI_SAN.HU_HONG) return '#f43f5e';
  if (trangThai === TRANG_THAI_TAI_SAN.DANG_SUA_CHUA) return '#f59e0b';
  if (trangThai === TRANG_THAI_TAI_SAN.DANG_SU_DUNG) return '#10b981';
  return '#94a3b8';
}

function clamp(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, v));
}

/** Tính góc xoay đích gần nhất theo cung ngắn nhất (tránh xoay ngược cả vòng sau khi đã xoay tự do 360°) */
function chuanHoaGocGanNhat(hienTai: number, dich: number): number {
  const diff = ((((dich - hienTai) % 360) + 540) % 360) - 180;
  return hienTai + diff;
}

/** Giới hạn phạm vi dịch chuyển khung hình (pan) tỷ lệ theo độ phóng đại để mô hình luôn trong tầm nhìn */
function gioiHanPan(panX: number, panY: number, zoom: number, width: number, height: number) {
  const factor = Math.max(0.45, zoom * 0.62);
  const maxPanX = Math.round(Math.max(180, width * factor));
  const maxPanY = Math.round(Math.max(160, height * factor));
  return {
    panX: clamp(panX, -maxPanX, maxPanX),
    panY: clamp(panY, -maxPanY, maxPanY),
  };
}

interface TomTatLocTangPopover {
  soMay: number;
  donVi: Array<{
    tenHienThi: string;
    viTriMoTa: string;
    dv: {
      dangSuDung: number;
      dangSuaChua: number;
      huHong: number;
    };
  }>;
  mayTinh: Array<{
    may: MayTinhListItem;
    viTriNgan: string;
  }>;
}

function taoDuLieuPopoverTang(
  tang: TangTrongMoHinh,
  locTang?: TomTatLocTangPopover | null,
): DuLieuPopover3D {
  const meta = MO_TA_TANG_3D[tang.thuTu];

  // Khi đang lọc cô lập 1 khoa/vị trí kiểu Google Maps: chỉ hiển thị đúng số máy & vị trí của khoa đang lọc trên tầng này!
  if (locTang) {
    const hasMay = locTang.mayTinh.length > 0;
    const tongMayTinh = hasMay ? locTang.mayTinh.length : locTang.soMay;
    const dangSuDung = hasMay
      ? locTang.mayTinh.filter((m) => m.may.trangThai === TRANG_THAI_TAI_SAN.DANG_SU_DUNG).length
      : Math.min(
          tongMayTinh,
          locTang.donVi.reduce((acc, d) => acc + d.dv.dangSuDung, 0),
        );
    const dangSuaChua = hasMay
      ? locTang.mayTinh.filter((m) => m.may.trangThai === TRANG_THAI_TAI_SAN.DANG_SUA_CHUA).length
      : 0;
    const huHong = hasMay
      ? locTang.mayTinh.filter((m) => m.may.trangThai === TRANG_THAI_TAI_SAN.HU_HONG).length
      : 0;
    const tenLoc = locTang.donVi.map((d) =>
      locTang.donVi.length === 1 && d.viTriMoTa && !d.viTriMoTa.startsWith('Tầng ')
        ? `${d.tenHienThi} · ${d.viTriMoTa}`
        : d.tenHienThi,
    );
    const tomTatDonVi =
      tenLoc.length <= 3
        ? tenLoc.join(' · ')
        : `${tenLoc.slice(0, 3).join(' · ')} (+${tenLoc.length - 3} vị trí)`;
    return {
      loai: 'tang',
      thuTu: tang.thuTu,
      nhanNgan: meta?.nhanNgan ?? `T${tang.thuTu}`,
      tenTang: tang.tenTang,
      tongMayTinh,
      dangSuDung,
      dangSuaChua,
      huHong,
      soDonVi: locTang.donVi.length,
      tomTatDonVi: tomTatDonVi || 'Vị trí đang lọc',
      laDangLoc: true,
    };
  }

  const tenDonVi = tang.khoaList.map((k) => rutGonTenKhoa(k.tenKhoaPhong));
  let tomTatDonVi = '';
  if (tenDonVi.length > 0) {
    tomTatDonVi =
      tenDonVi.length <= 3
        ? tenDonVi.join(' · ')
        : `${tenDonVi.slice(0, 3).join(' · ')} (+${tenDonVi.length - 3} đơn vị)`;
  } else if ((meta?.khongGianThem.length ?? 0) > 0) {
    tomTatDonVi = meta!.khongGianThem.map((k) => k.ten).join(' · ');
  } else {
    tomTatDonVi = 'Khu vực chung';
  }
  return {
    loai: 'tang',
    thuTu: tang.thuTu,
    nhanNgan: meta?.nhanNgan ?? `T${tang.thuTu}`,
    tenTang: tang.tenTang,
    tongMayTinh: tang.tongMayTinh,
    dangSuDung: tang.dangSuDung,
    dangSuaChua: tang.dangSuaChua,
    huHong: tang.huHong,
    soDonVi: tang.khoaList.length,
    tomTatDonVi,
  };
}

function taoDuLieuPopoverKhoa(
  khoa: KhoaTrongMoHinh,
  viTriKhuVuc: string,
  locTang?: TomTatLocTangPopover | null,
): DuLieuPopover3D {
  const tenPhong = khoa.phongLamViec.map((p) => p.tenPhong);
  if (locTang) {
    const hasMay = locTang.mayTinh.length > 0;
    const tongMayTinh = hasMay ? locTang.mayTinh.length : locTang.soMay;
    const dangSuDung = hasMay
      ? locTang.mayTinh.filter((m) => m.may.trangThai === TRANG_THAI_TAI_SAN.DANG_SU_DUNG).length
      : Math.min(tongMayTinh, khoa.dangSuDung);
    const dangSuaChua = hasMay
      ? locTang.mayTinh.filter((m) => m.may.trangThai === TRANG_THAI_TAI_SAN.DANG_SUA_CHUA).length
      : 0;
    const huHong = hasMay
      ? locTang.mayTinh.filter((m) => m.may.trangThai === TRANG_THAI_TAI_SAN.HU_HONG).length
      : 0;
    return {
      loai: 'khoa',
      khoaId: khoa.id,
      maKhoaPhong: khoa.maKhoaPhong,
      tenKhoaPhong: boGhiChuNgoac(khoa.tenKhoaPhong),
      viTriKhuVuc,
      tongMayTinh,
      dangSuDung,
      dangSuaChua,
      huHong,
      soPhong: 1,
      tomTatPhong: locTang.donVi.map((d) => d.tenHienThi).join(' · ') || tenPhong.join(' · '),
    };
  }
  return {
    loai: 'khoa',
    khoaId: khoa.id,
    maKhoaPhong: khoa.maKhoaPhong,
    tenKhoaPhong: boGhiChuNgoac(khoa.tenKhoaPhong),
    viTriKhuVuc,
    tongMayTinh: khoa.tongMayTinh,
    dangSuDung: khoa.dangSuDung,
    dangSuaChua: khoa.dangSuaChua,
    huHong: khoa.huHong,
    soPhong: khoa.phongLamViec.length,
    tomTatPhong: tenPhong.join(' · '),
  };
}

function taoDuLieuPopoverMay(ban: BanMayTinh3D): DuLieuPopover3D {
  return {
    loai: 'may',
    may: ban.may,
    viTriNgan: dinhDangViTriDeHieu(ban.moTaGoc),
  };
}

export interface MoHinhToaNha3DProps {
  /** Tham số khởi tạo khi nhảy thẳng từ trang Hồ sơ máy tính ("Xem vị trí 3D") */
  khoaMacDinhId?: string | null;
  phongMacDinhId?: string | null;
  mayMacDinhId?: string | null;
}

export function MoHinhToaNha3D({
  khoaMacDinhId = null,
  phongMacDinhId = null,
  mayMacDinhId = null,
}: MoHinhToaNha3DProps = {}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const urlCapParam = searchParams.get('cap');
  const urlTangRaw = searchParams.get('tang');
  const urlTangNum =
    urlTangRaw !== null && urlTangRaw !== '' && !Number.isNaN(Number(urlTangRaw))
      ? Number(urlTangRaw)
      : null;
  const urlKhoaParam = searchParams.get('khoa') ?? khoaMacDinhId;
  const urlPhongParam = searchParams.get('phong') ?? phongMacDinhId;
  const urlMayParam = searchParams.get('may') ?? mayMacDinhId;
  const urlCheDoParam = searchParams.get('cheDo');

  const initialCap: CapXem3D = urlKhoaParam
    ? 'goc-phong'
    : urlCapParam === 'san-tang' && urlTangNum !== null
      ? 'san-tang'
      : 'toa-nha';
  const [capXem, setCapXem] = useState<CapXem3D>(initialCap);
  const [cheDoXepTang, setCheDoXepTang] = useState<'khoi-that' | 'tach-tang'>('khoi-that');
  const [gocNhinDangChon, setGocNhinDangChon] = useState<GocNhinPreset | null>('3d');
  const [moBanVeLon, setMoBanVeLon] = useState(false);
  const [laCheDoToi, setLaCheDoToi] = useState(false);
  const [tangThuTuChon, setTangThuTuChon] = useState<number | null>(
    initialCap === 'toa-nha' ? null : urlTangNum,
  );
  const [tangHoverThuTu, setTangHoverThuTu] = useState<number | null>(null);
  const [khuNgoaiHoverMa, setKhuNgoaiHoverMa] = useState<string | null>(null);
  const [khoaChonId, setKhoaChonId] = useState<string | null>(urlKhoaParam);
  const [khoaHoverId, setKhoaHoverId] = useState<string | null>(null);
  const [phongChonId, setPhongChonId] = useState<string | null>(urlPhongParam);
  const [mayChonId, setMayChonId] = useState<string | null>(urlMayParam);

  const taoUrl3D = useCallback(
    (next: {
      cap: CapXem3D;
      tang?: number | null;
      khoa?: string | null;
      phong?: string | null;
      may?: string | null;
    }) => {
      const p = new URLSearchParams();
      if (urlCheDoParam) p.set('cheDo', urlCheDoParam);
      if (next.cap === 'san-tang' && typeof next.tang === 'number') {
        p.set('cap', 'san-tang');
        p.set('tang', String(next.tang));
      } else if (next.cap === 'goc-phong' && next.khoa) {
        p.set('cap', 'goc-phong');
        if (typeof next.tang === 'number' && next.tang >= 0) {
          p.set('tang', String(next.tang));
        }
        p.set('khoa', next.khoa);
        if (next.phong) p.set('phong', next.phong);
        if (next.may) p.set('may', next.may);
      }
      return taoUrlTuQuery(pathname, p);
    },
    [pathname, urlCheDoParam],
  );
  const [mayHoverId, setMayHoverId] = useState<string | null>(null);
  const [cheDoKeo, setCheDoKeo] = useState<'orbit' | 'pan' | null>(null);
  const [cheDoChuotTrai, setCheDoChuotTrai] = useState<'orbit' | 'pan'>('orbit');
  const [hienNhan, setHienNhan] = useState(true);
  const reducedMotionRef = useRef(false);

  // Thẻ thông tin nhanh neo gọn ở góc trên bên trái sân khấu 3D (không che tòa nhà, 0 layout reflow)
  const [popover3D, setPopover3D] = useState<{
    data: DuLieuPopover3D;
    dangMo: boolean;
  } | null>(null);
  const hidePopover3DTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const unmountPopover3DTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastHoverHitTsRef = useRef(0);
  const lastPinLayoutKeyRef = useRef('');

  const huyHenAnPopover3D = useCallback(() => {
    if (hidePopover3DTimerRef.current) {
      clearTimeout(hidePopover3DTimerRef.current);
      hidePopover3DTimerRef.current = null;
    }
    if (unmountPopover3DTimerRef.current) {
      clearTimeout(unmountPopover3DTimerRef.current);
      unmountPopover3DTimerRef.current = null;
    }
  }, []);

  const anPopover3DNgay = useCallback(() => {
    huyHenAnPopover3D();
    setPopover3D(null);
  }, [huyHenAnPopover3D]);

  const datHenAnPopover3D = useCallback(() => {
    huyHenAnPopover3D();
    hidePopover3DTimerRef.current = setTimeout(() => {
      setPopover3D((prev) => (prev ? { ...prev, dangMo: false } : null));
      unmountPopover3DTimerRef.current = setTimeout(() => {
        setPopover3D(null);
      }, 170);
    }, 140);
  }, [huyHenAnPopover3D]);

  const moPopover3D = useCallback(
    (data: DuLieuPopover3D, boQuaKiemTraHover = false) => {
      if (
        !boQuaKiemTraHover &&
        typeof window !== 'undefined' &&
        !window.matchMedia('(hover: hover) and (pointer: fine)').matches
      ) {
        return;
      }
      huyHenAnPopover3D();
      setPopover3D((prev) => {
        if (prev && prev.dangMo && prev.data.loai === data.loai) {
          if (
            (data.loai === 'tang' &&
              prev.data.loai === 'tang' &&
              prev.data.thuTu === data.thuTu &&
              prev.data.laDangLoc === data.laDangLoc &&
              prev.data.tongMayTinh === data.tongMayTinh) ||
            (data.loai === 'khoa' &&
              prev.data.loai === 'khoa' &&
              prev.data.khoaId === data.khoaId &&
              prev.data.tongMayTinh === data.tongMayTinh) ||
            (data.loai === 'may' && prev.data.loai === 'may' && prev.data.may.id === data.may.id)
          ) {
            return prev;
          }
        }
        return { data, dangMo: true };
      });
    },
    [huyHenAnPopover3D],
  );

  useEffect(() => {
    return () => {
      huyHenAnPopover3D();
    };
  }, [huyHenAnPopover3D]);

  // Tìm kiếm định vị nhanh toàn bệnh viện & lọc theo khoa nhiều tầng
  const [khoaLoc3D, setKhoaLoc3D] = useState(searchParams.get('khoaLoc') ?? '');
  const [tuKhoaTim, setTuKhoaTim] = useState('');
  const [tuKhoaDebounce, setTuKhoaDebounce] = useState('');
  const [moGoiYTim, setMoGoiYTim] = useState(false);

  // Sân khấu 3D & Canvas Retina 60 FPS không gây re-render React khi xoay/zoom/pan
  const [stageNode, setStageNode] = useState<HTMLElement | null>(null);
  const [stageSize, setStageSize] = useState({ width: 780, height: 660 });
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const hitTangRef = useRef<Array<{ thuTu: number; pts: Diem2D[] }>>([]);
  const hitKhuNgoaiRef = useRef<Array<{ maKhoaPhong: string; pts: Diem2D[] }>>([]);
  const hitKhoaRef = useRef<Array<{ khoaId: string; pts: Diem2D[] }>>([]);
  const hitMayRef = useRef<Array<{ mayId: string; pts: Diem2D[] }>>([]);

  // Tham chiếu trực tiếp DOM để cập nhật nhãn 1:1, đường dẫn, la bàn & chỉ số zoom (%) ở 60 FPS
  const pinElMapRef = useRef<Map<string, HTMLButtonElement>>(new Map());
  const pinSizeCacheRef = useRef<Map<string, { w: number; h: number }>>(new Map());
  const lineElMapRef = useRef<Map<string, SVGPolylineElement>>(new Map());
  const dotElMapRef = useRef<Map<string, SVGCircleElement>>(new Map());
  const compassRef = useRef<SVGSVGElement | null>(null);
  const zoomLabelRef = useRef<HTMLSpanElement | null>(null);

  // Trạng thái nội suy giảm chấn camera, quán tính xoay & tự động xoay 360° (chỉ dùng ref, 0 re-render trong rAF)
  const targetAnimRef = useRef({
    yawDeg: CAMERA_MAC_DINH[initialCap].yawDeg,
    pitchDeg: CAMERA_MAC_DINH[initialCap].pitchDeg,
    zoom: CAMERA_MAC_DINH[initialCap].zoom,
    panX: 0,
    panY: 0,
    explodeT: 0,
  });
  const currentAnimRef = useRef({
    yawDeg: CAMERA_MAC_DINH[initialCap].yawDeg,
    pitchDeg: CAMERA_MAC_DINH[initialCap].pitchDeg,
    zoom: CAMERA_MAC_DINH[initialCap].zoom,
    panX: 0,
    panY: 0,
    explodeT: 0,
  });
  const velRef = useRef({ yaw: 0, pitch: 0, panX: 0, panY: 0 });
  const rafIdRef = useRef<number | null>(null);
  const lastFrameTsRef = useRef<number>(0);

  const activePointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pinchRef = useRef<{
    startDist: number;
    startMidX: number;
    startMidY: number;
    startZoom: number;
    startPanX: number;
    startPanY: number;
  } | null>(null);

  const dragRef = useRef<{
    active: boolean;
    dragging: boolean;
    mode: 'orbit' | 'pan';
    pointerId: number;
    button: number;
    startX: number;
    startY: number;
    lastX: number;
    lastY: number;
    lastTs: number;
    startYaw: number;
    startPitch: number;
    startPanX: number;
    startPanY: number;
    velYaw: number;
    velPitch: number;
    velPanX: number;
    velPanY: number;
  } | null>(null);

  // Cache prefers-reduced-motion một lần thay vì truy vấn matchMedia trong mỗi khung rAF
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => {
      reducedMotionRef.current = mq.matches;
    };
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    const t = setTimeout(() => setTuKhoaDebounce(tuKhoaTim.trim()), 240);
    return () => clearTimeout(t);
  }, [tuKhoaTim]);

  // Đồng bộ tức thì chế độ Sáng / Tối cho Canvas kiến trúc
  useEffect(() => {
    const syncTheme = () => {
      setLaCheDoToi(document.documentElement.classList.contains('dark'));
    };
    syncTheme();
    const obs = new MutationObserver(syncTheme);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (!stageNode || typeof ResizeObserver === 'undefined') return;
    const capNhatKichThuoc = () => {
      const rect = stageNode.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setStageSize({ width: Math.round(rect.width), height: Math.round(rect.height) });
      }
    };
    capNhatKichThuoc();
    const obs = new ResizeObserver((entries) => {
      const r = entries[0]?.contentRect;
      if (r && r.width > 0 && r.height > 0) {
        setStageSize({ width: Math.round(r.width), height: Math.round(r.height) });
      }
    });
    obs.observe(stageNode);
    return () => obs.disconnect();
  }, [stageNode]);

  // Truy vấn cây tổ chức + thống kê trạng thái theo khoa phòng
  const cayQuery = useQuery<CoSoTreeNode[]>({
    queryKey: ['khoa-phong', 'cay'],
    queryFn: () => goiApi<CoSoTreeNode[]>('/khoa-phong/cay-to-chuc'),
  });

  const khoaPhongQuery = useQuery<KhoaPhongNode[]>({
    queryKey: ['khoa-phong', 'list'],
    queryFn: () => goiApi<KhoaPhongNode[]>('/khoa-phong'),
  });

  const { danhSachTang, tatCaKhoa, khoaNgoaiList } = useMemo(() => {
    const thongKeMap = new Map<string, KhoaPhongNode>();
    for (const kp of khoaPhongQuery.data ?? []) {
      thongKeMap.set(kp.id, kp);
    }

    // Khởi tạo đủ 11 mặt sàn chuẩn theo Bảng chỉ dẫn thang máy (Hầm B -> Tầng 10)
    const byThuTu = new Map<number, TangTrongMoHinh>();
    for (let thuTu = 0; thuTu <= 10; thuTu++) {
      const meta = MO_TA_TANG_3D[thuTu];
      byThuTu.set(thuTu, {
        id: `tang-chuan-${thuTu}`,
        tenTang: meta?.tenTangChuan ?? (thuTu === 0 ? 'Tầng Hầm' : `Tầng ${thuTu}`),
        thuTu,
        khoaList: [],
        tongMayTinh: 0,
        dangSuDung: 0,
        dangSuaChua: 0,
        huHong: 0,
      });
    }

    const tatCaKhoaList: KhoaTrongMoHinh[] = [];
    const khoaNgoai: KhoaTrongMoHinh[] = [];
    for (const cs of cayQuery.data ?? []) {
      for (const tn of cs.toaNha) {
        for (const tg of tn.tang) {
          for (const kp of tg.khoaPhong) {
            const tk = thongKeMap.get(kp.id);
            const thuTuChuan = TANG_CHUAN_THEO_MA_KHOA[kp.maKhoaPhong] ?? tg.thuTu;
            const tenTangChuan =
              MO_TA_TANG_3D[thuTuChuan]?.tenTangChuan ??
              (thuTuChuan === THU_TU_KHU_NGOAI
                ? 'Khu ngoài trời'
                : thuTuChuan === 0
                  ? 'Tầng Hầm'
                  : `Tầng ${thuTuChuan}`);
            const item: KhoaTrongMoHinh = {
              id: kp.id,
              maKhoaPhong: kp.maKhoaPhong,
              tenKhoaPhong: kp.tenKhoaPhong,
              tenTang: tenTangChuan,
              thuTuTang: thuTuChuan,
              tongMayTinh: tk?.tongMayTinh ?? kp._count.taiSan,
              dangSuDung: tk?.dangSuDung ?? kp._count.taiSan,
              dangSuaChua: tk?.dangSuaChua ?? 0,
              huHong: tk?.huHong ?? 0,
              phongLamViec: kp.phongLamViec.map((p) => ({
                id: p.id,
                tenPhong: p.tenPhong,
                soMayTheoCay: p.viTri.reduce((acc, vt) => acc + vt._count.taiSan, 0),
              })),
            };
            tatCaKhoaList.push(item);

            // Ẩn đơn vị chưa bố trí trên sơ đồ 3D (vẫn giữ trong tìm kiếm & danh sách máy tính)
            if (MA_KHOA_AN_TREN_MO_HINH.has(kp.maKhoaPhong)) continue;

            // Tách các đơn vị đặt ở khối nhà độc lập bên ngoài tòa nhà chính (như KSNK gần cổng)
            if (MA_KHOA_NGOAI_TOA_NHA.has(kp.maKhoaPhong)) {
              khoaNgoai.push(item);
              continue;
            }

            const bucket = byThuTu.get(thuTuChuan);
            if (bucket) {
              bucket.khoaList.push(item);
              bucket.tongMayTinh += item.tongMayTinh;
              bucket.dangSuDung += item.dangSuDung;
              bucket.dangSuaChua += item.dangSuaChua;
              bucket.huHong += item.huHong;
            }
          }
        }
      }
    }

    const tangList =
      tatCaKhoaList.length > 0
        ? Array.from(byThuTu.values()).sort((a, b) => a.thuTu - b.thuTu)
        : [];
    return { danhSachTang: tangList, tatCaKhoa: tatCaKhoaList, khoaNgoaiList: khoaNgoai };
  }, [cayQuery.data, khoaPhongQuery.data]);

  const khoaDangChon = useMemo(
    () => (khoaChonId ? tatCaKhoa.find((k) => k.id === khoaChonId) ?? null : null),
    [khoaChonId, tatCaKhoa],
  );

  const tangHieuLucThuTu = useMemo<number | null>(() => {
    if (tangThuTuChon !== null && tangThuTuChon >= 0) return tangThuTuChon;
    if (capXem === 'goc-phong' && khoaDangChon?.maKhoaPhong === 'QTM' && phongChonId) {
      const pChon = khoaDangChon.phongLamViec.find((p) => p.id === phongChonId);
      const pLower = pChon?.tenPhong.toLowerCase() ?? '';
      if (pLower.includes('tầng 1') || pLower.includes('tiếp nhận')) {
        return 1;
      }
    }
    if (capXem !== 'toa-nha' && khoaDangChon && khoaDangChon.thuTuTang >= 0) {
      return khoaDangChon.thuTuTang;
    }
    return null;
  }, [tangThuTuChon, capXem, khoaDangChon, phongChonId]);

  const tangDangChon = useMemo(
    () =>
      tangHieuLucThuTu !== null
        ? danhSachTang.find((t) => t.thuTu === tangHieuLucThuTu) ?? null
        : null,
    [danhSachTang, tangHieuLucThuTu],
  );

  // Các phân khu kiến trúc nổi bật gắn thẳng vào 1 tab phòng của khoa gốc (hỗ trợ cả xuyên tầng, VD: Khu VIP T2 -> KK2, Kiosk Bốc số T1 -> PCNTT)
  const vungLienKetTangDangChon = useMemo(() => {
    if (!tangDangChon) return [];
    const hinh = HINH_HOC_SAN_TANG[tangDangChon.thuTu];
    if (!hinh) return [];
    const res: Array<{
      id: string;
      ma: string;
      tenHienThi: string;
      nhanNgan: string;
      viTriMoTa: string;
      tomTatPhong: string;
      khoaGoc: KhoaTrongMoHinh;
      phongGocId: string | null;
      soMay: number;
    }> = [];
    for (const [ma, vung] of Object.entries(hinh.vungKhoa)) {
      if (!vung.khoaLienKet) continue;
      const khoaGoc = tatCaKhoa.find((k) => k.maKhoaPhong === vung.khoaLienKet?.maKhoa);
      if (!khoaGoc) continue;
      const kw = vung.khoaLienKet.tuKhoaPhong.toLowerCase();
      const phongGoc = khoaGoc.phongLamViec.find((p) => p.tenPhong.toLowerCase().includes(kw)) ?? null;
      const laKioskBocSoT1 = ma === 'KIOSK' && khoaGoc.maKhoaPhong === 'PCNTT';
      const laKioskThongTinT1 = ma === 'KIOSKTT' && khoaGoc.maKhoaPhong === 'PCNTT';
      res.push({
        id: `lien-ket:${ma}`,
        ma,
        tenHienThi: vung.khoaLienKet.tenHienThi,
        nhanNgan: vung.khoaLienKet.nhanNgan,
        viTriMoTa: vung.khoaLienKet.viTriMoTa ?? 'Cánh Phải',
        tomTatPhong: vung.khoaLienKet.tomTatPhong ?? vung.khoaLienKet.tenHienThi,
        khoaGoc,
        phongGocId: laKioskBocSoT1
          ? 'pcntt-kiosk-boc-so'
          : laKioskThongTinT1
            ? 'pcntt-kiosk-thong-tin'
            : (phongGoc?.id ?? null),
        soMay: laKioskBocSoT1 || laKioskThongTinT1 ? 1 : (phongGoc?.soMayTheoCay ?? 3),
      });
    }
    return res;
  }, [tangDangChon, tatCaKhoa]);

  const tatCaMaKhoaSet = useMemo(
    () => new Set(tatCaKhoa.map((k) => k.maKhoaPhong)),
    [tatCaKhoa],
  );

  const mayTinhKhoaQuery = useQuery<PaginatedResponse<MayTinhListItem>>({
    queryKey: ['may-tinh', 'theo-khoa', khoaDangChon?.id],
    queryFn: () =>
      goiApi<PaginatedResponse<MayTinhListItem>>(
        `/may-tinh?khoaPhongId=${khoaDangChon?.id ?? ''}&kichThuocTrang=100&sapXep=tenMay&huongSapXep=asc`,
      ),
    enabled: Boolean(khoaDangChon?.id && capXem === 'goc-phong'),
  });

  const timKiemQuery = useQuery<PaginatedResponse<MayTinhListItem>>({
    queryKey: ['may-tinh', 'dinh-vi-3d', tuKhoaDebounce],
    queryFn: () =>
      goiApi<PaginatedResponse<MayTinhListItem>>(
        `/may-tinh?timKiem=${encodeURIComponent(tuKhoaDebounce)}&kichThuocTrang=8`,
      ),
    enabled: tuKhoaDebounce.length >= 2,
  });

  const danhSachPhongTrongKhoa = useMemo(() => {
    if (!khoaDangChon) return [];
    const tatCaMay = mayTinhKhoaQuery.data?.danhSach ?? [];
    // Tầng Hầm (BQTTN) thực tế theo bản vẽ `tang-0.webp` chỉ có 1 phòng duy nhất (`P. Thiết bị -3.150`), gộp toàn bộ máy vào 1 không gian không chia tab!
    if (khoaDangChon.maKhoaPhong === 'BQTTN') {
      return [
        {
          id: khoaDangChon.phongLamViec[0]?.id ?? 'bqttn-phong-chung',
          tenPhong: 'Phòng Ban Quản trị tòa nhà',
          mayTinh: tatCaMay,
        },
      ];
    }
    // Phòng CNTT thực tế: Kiosk bốc số ở cửa Lối vào T1, Kiosk thông tin cạnh Quầy Hướng dẫn T1, còn Mini PC dự phòng đặt ngay trong Phòng CNTT Tầng 2!
    if (khoaDangChon.maKhoaPhong === 'PCNTT') {
      const phongDieuHanh = khoaDangChon.phongLamViec.find(
        (p) => !p.tenPhong.toLowerCase().includes('kiosk'),
      );
      const mayKioskBocSo = tatCaMay.filter((m) => m.tenMay.toLowerCase().includes('bốc số'));
      const mayKioskThongTin = tatCaMay.filter((m) => m.tenMay.toLowerCase().includes('thông tin'));
      const daTachIds = new Set([...mayKioskBocSo, ...mayKioskThongTin].map((m) => m.id));
      const mayPhongCntt = tatCaMay.filter((m) => !daTachIds.has(m.id));
      return [
        {
          id: phongDieuHanh?.id ?? 'pcntt-dieu-hanh',
          tenPhong: phongDieuHanh?.tenPhong ?? 'Phòng Điều hành & Kỹ thuật CNTT',
          mayTinh: mayPhongCntt,
        },
        {
          id: 'pcntt-kiosk-boc-so',
          tenPhong: 'Kiosk Bốc số',
          mayTinh: mayKioskBocSo,
        },
        {
          id: 'pcntt-kiosk-thong-tin',
          tenPhong: 'Kiosk Thông tin',
          mayTinh: mayKioskThongTin,
        },
      ];
    }
    const ketQua = khoaDangChon.phongLamViec.map((p) => ({
      id: p.id,
      tenPhong: p.tenPhong,
      mayTinh: tatCaMay.filter((m) => m.phongLamViecId === p.id),
    }));
    const chuaPhanPhong = tatCaMay.filter((m) => !m.phongLamViecId);
    if (chuaPhanPhong.length > 0 || ketQua.length === 0) {
      ketQua.push({
        id: 'khu-vuc-chung',
        tenPhong: ketQua.length === 0 ? khoaDangChon.tenKhoaPhong : 'Khu vực chung',
        mayTinh: chuaPhanPhong,
      });
    }
    return ketQua;
  }, [khoaDangChon, mayTinhKhoaQuery.data]);

  const phongHieuLuc = useMemo(() => {
    if (danhSachPhongTrongKhoa.length === 0) return null;
    if (phongChonId) {
      const matched = danhSachPhongTrongKhoa.find((p) => p.id === phongChonId);
      if (matched) return matched;
    }
    if (mayChonId) {
      const byMay = danhSachPhongTrongKhoa.find((p) => p.mayTinh.some((m) => m.id === mayChonId));
      if (byMay) return byMay;
    }
    return danhSachPhongTrongKhoa[0];
  }, [danhSachPhongTrongKhoa, phongChonId, mayChonId]);

  const boTriPhong3D = useMemo(() => {
    if (!phongHieuLuc || !khoaDangChon) {
      return { kieuPhong: 'hanh-chinh' as const, banVePhong: undefined, danhSachBan: [] as BanMayTinh3D[] };
    }
    return boTriMayTinhTrongPhong3D(
      phongHieuLuc.mayTinh,
      phongHieuLuc.tenPhong,
      khoaDangChon.maKhoaPhong,
    );
  }, [phongHieuLuc, khoaDangChon]);

  const banDangChon = useMemo(() => {
    if (boTriPhong3D.danhSachBan.length === 0) return null;
    if (mayChonId) {
      const found = boTriPhong3D.danhSachBan.find((b) => b.may.id === mayChonId);
      if (found) return found;
    }
    return boTriPhong3D.danhSachBan[0];
  }, [boTriPhong3D.danhSachBan, mayChonId]);

  const viTriKhoaHienTai = useMemo<ViTriKhoaTrenSan3D | null>(() => {
    if (!khoaDangChon || !tangDangChon) return null;
    const idx = tangDangChon.khoaList.findIndex((k) => k.id === khoaDangChon.id);
    return layViTriKhoaTrenSan3D(
      khoaDangChon.maKhoaPhong,
      idx >= 0 ? idx : 0,
      tangDangChon.khoaList.length,
    );
  }, [khoaDangChon, tangDangChon]);

  const tangRenderList = useMemo(
    () =>
      danhSachTang.map((t) => ({
        thuTu: t.thuTu,
        tenTang: t.tenTang,
        tongMayTinh: t.tongMayTinh,
        coCanhBao: t.huHong > 0 || t.dangSuaChua > 0,
        coHuHong: t.huHong > 0,
        danhSachMaKhoa: t.khoaList.map((k) => k.maKhoaPhong),
      })),
    [danhSachTang],
  );

  const khoaRenderList = useMemo(
    () =>
      (tangDangChon?.khoaList ?? []).map((k) => ({
        id: k.id,
        maKhoaPhong: k.maKhoaPhong,
        tenKhoaPhong: k.tenKhoaPhong,
        tongMayTinh: k.tongMayTinh,
        huHong: k.huHong,
        dangSuaChua: k.dangSuaChua,
      })),
    [tangDangChon],
  );

  const tuyChonKhoa3D = useMemo(
    () => taoTuyChonLocKhoa(khoaPhongQuery.data ?? [], 'Tất cả khoa'),
    [khoaPhongQuery.data],
  );

  const khoaLoc3DResolved = useMemo(
    () => giaiMaLocKhoaVaTang(khoaPhongQuery.data ?? [], khoaLoc3D, ''),
    [khoaPhongQuery.data, khoaLoc3D],
  );

  const tangNoiBatSet = useMemo(() => {
    const s = new Set(khoaLoc3DResolved.cacTangCuaKhoa.map((t) => t.thuTu));
    // Phòng CNTT (Kiosk T1 + Phòng IT T2) và Trung tâm Thẩm mỹ (Quầy sát thang bộ T1 + Trung tâm T7) bố trí liên tầng -> cô lập đủ cả 2 tầng!
    if (
      khoaLoc3DResolved.donViThuocKhoa.some(
        (d) => d.maKhoaPhong === 'PCNTT' || d.maKhoaPhong === 'QTM',
      )
    ) {
      s.add(1);
    }
    return s;
  }, [khoaLoc3DResolved.cacTangCuaKhoa, khoaLoc3DResolved.donViThuocKhoa]);

  const khoaLocIdSet = useMemo(
    () =>
      khoaLoc3DResolved.khoaPhongIds !== null
        ? new Set(khoaLoc3DResolved.khoaPhongIds)
        : null,
    [khoaLoc3DResolved.khoaPhongIds],
  );

  const khoaTrongMoHinhById = useMemo(
    () => new Map(tatCaKhoa.map((k) => [k.id, k])),
    [tatCaKhoa],
  );

  const maKhoaLocSet = useMemo(() => {
    if (!khoaLoc3D || khoaLoc3DResolved.donViThuocKhoa.length === 0) return null;
    const s = new Set<string>();
    for (const dv of khoaLoc3DResolved.donViThuocKhoa) {
      s.add(dv.maKhoaPhong);
    }
    return s;
  }, [khoaLoc3D, khoaLoc3DResolved.donViThuocKhoa]);

  // Tải toàn bộ máy tính của khoa đang lọc để liệt kê rõ từng máy theo từng tầng (VD: CNTT -> T1: 2 Kiosk, T2: 7 máy)
  const mayTinhLocKhoaQuery = useQuery<MayTinhListItem[]>({
    queryKey: ['may-tinh', 'loc-3d', khoaLoc3D, ...(khoaLoc3DResolved.khoaPhongIds ?? [])],
    queryFn: async () => {
      const ids = khoaLoc3DResolved.khoaPhongIds ?? [];
      if (ids.length === 0) return [];
      const pages = await Promise.all(
        ids.map((id) =>
          goiApi<PaginatedResponse<MayTinhListItem>>(
            `/may-tinh?khoaPhongId=${encodeURIComponent(id)}&kichThuocTrang=100&sapXep=tenMay&huongSapXep=asc`,
          ),
        ),
      );
      return pages.flatMap((p) => p.danhSach);
    },
    enabled: Boolean(
      khoaLoc3D &&
        khoaLoc3DResolved.khoaPhongIds &&
        khoaLoc3DResolved.khoaPhongIds.length > 0,
    ),
    staleTime: 60_000,
  });

  // Phân bố chính xác theo từng tầng vật lý (tách riêng Kiosk Bốc số & Kiosk Thông tin của CNTT về Tầng 1)
  const phanBoLocTheoTang = useMemo(() => {
    if (!khoaLoc3D || khoaLoc3DResolved.donViThuocKhoa.length === 0) return [];
    const allMachines = mayTinhLocKhoaQuery.data ?? [];
    const hasLoadedMachines = mayTinhLocKhoaQuery.data !== undefined;

    type NhomTangLoc = {
      thuTu: number;
      tenTang: string;
      nhanNgan: string;
      nhanCalloutLoc: string;
      soMay: number;
      donVi: Array<{
        id: string;
        tenHienThi: string;
        viTriMoTa: string;
        soMay: number;
        dv: KhoaPhongNode;
        kp3D: KhoaTrongMoHinh | null;
        phongMacDinhId: string | null;
      }>;
      mayTinh: Array<{
        may: MayTinhListItem;
        viTriNgan: string;
      }>;
    };

    const byFloor = new Map<number, NhomTangLoc>();
    const ensureFloor = (thuTu: number) => {
      let cur = byFloor.get(thuTu);
      if (!cur) {
        cur = {
          thuTu,
          tenTang: dinhDangTenTangDayDu(thuTu),
          nhanNgan: dinhDangNhanTangNgan(thuTu),
          nhanCalloutLoc: '',
          soMay: 0,
          donVi: [],
          mayTinh: [],
        };
        byFloor.set(thuTu, cur);
      }
      return cur;
    };

    for (const dv of khoaLoc3DResolved.donViThuocKhoa) {
      const kp3D = khoaTrongMoHinhById.get(dv.id) ?? null;
      const mayCuaDv = allMachines.filter((m) => m.khoaPhongId === dv.id);

      if (dv.maKhoaPhong === 'PCNTT') {
        const mayKioskBocSo = mayCuaDv.filter((m) => m.tenMay.toLowerCase().includes('bốc số'));
        const mayKioskThongTin = mayCuaDv.filter((m) =>
          m.tenMay.toLowerCase().includes('thông tin'),
        );
        const daTachIds = new Set([...mayKioskBocSo, ...mayKioskThongTin].map((m) => m.id));
        const mayTang2 = mayCuaDv.filter((m) => !daTachIds.has(m.id));

        const soKioskT1 = hasLoadedMachines
          ? mayKioskBocSo.length + mayKioskThongTin.length
          : Math.min(2, dv.tongMayTinh);
        const soMayT2 = hasLoadedMachines
          ? mayTang2.length
          : Math.max(0, dv.tongMayTinh - soKioskT1);

        // Tầng 1: 2 cụm Kiosk trực thuộc Phòng CNTT
        const f1 = ensureFloor(1);
        f1.soMay += soKioskT1;
        f1.donVi.push(
          {
            id: `${dv.id}:kiosk-boc-so`,
            tenHienThi: 'Kiosk Bốc số',
            viTriMoTa: 'Sảnh chính · Cửa Lối vào',
            soMay: hasLoadedMachines ? mayKioskBocSo.length : 1,
            dv,
            kp3D,
            phongMacDinhId: 'pcntt-kiosk-boc-so',
          },
          {
            id: `${dv.id}:kiosk-thong-tin`,
            tenHienThi: 'Kiosk Thông tin',
            viTriMoTa: 'Sảnh chính · Cạnh Quầy Hướng dẫn',
            soMay: hasLoadedMachines ? mayKioskThongTin.length : 1,
            dv,
            kp3D,
            phongMacDinhId: 'pcntt-kiosk-thong-tin',
          },
        );
        for (const m of mayKioskBocSo) {
          f1.mayTinh.push({ may: m, viTriNgan: 'Kiosk Bốc số · Cửa Lối vào' });
        }
        for (const m of mayKioskThongTin) {
          f1.mayTinh.push({ may: m, viTriNgan: 'Kiosk Thông tin · Cạnh Quầy HD' });
        }

        // Tầng 2: Phòng CNTT (IT) chính
        const f2 = ensureFloor(2);
        f2.soMay += soMayT2;
        const phongChinhId =
          kp3D?.phongLamViec.find((p) => !p.tenPhong.toLowerCase().includes('kiosk'))?.id ?? null;
        f2.donVi.push({
          id: dv.id,
          tenHienThi: 'Phòng CNTT',
          viTriMoTa: 'Cánh Trái · Phòng Điều hành & Kỹ thuật',
          soMay: soMayT2,
          dv,
          kp3D,
          phongMacDinhId: phongChinhId,
        });
        for (const m of mayTang2) {
          f2.mayTinh.push({ may: m, viTriNgan: 'Phòng CNTT' });
        }
        continue;
      }

      if (dv.maKhoaPhong === 'QTM') {
        const phongT1 = kp3D?.phongLamViec.find((p) => {
          const n = p.tenPhong.toLowerCase();
          return n.includes('tầng 1') || n.includes('tiếp nhận');
        });
        const phongT7 = kp3D?.phongLamViec.find((p) => p.id !== phongT1?.id);
        const mayT1 = mayCuaDv.filter((m) => {
          const n = `${m.tenMay} ${m.tenPhong ?? ''}`.toLowerCase();
          return (
            (phongT1 && m.phongLamViecId === phongT1.id) ||
            n.includes('tầng 1') ||
            n.includes('tiếp nhận') ||
            m.hostname.toLowerCase().includes('qtn')
          );
        });
        const mayT1Ids = new Set(mayT1.map((m) => m.id));
        const mayT7 = mayCuaDv.filter((m) => !mayT1Ids.has(m.id));
        const soMayT1 = hasLoadedMachines ? mayT1.length : (phongT1?.soMayTheoCay ?? 1);
        const soMayT7 = hasLoadedMachines ? mayT7.length : Math.max(0, dv.tongMayTinh - soMayT1);

        // Tầng 1: Quầy tiếp nhận Thẩm mỹ đặt sát thang bộ (Thang 5) — 1 máy Linux
        const f1 = ensureFloor(1);
        f1.soMay += soMayT1;
        f1.donVi.push({
          id: `${dv.id}:quay-t1`,
          tenHienThi: 'Quầy Thẩm mỹ',
          viTriMoTa: 'Sảnh chính · Sát thang bộ',
          soMay: soMayT1,
          dv,
          kp3D,
          phongMacDinhId: phongT1?.id ?? null,
        });
        for (const m of mayT1) {
          f1.mayTinh.push({
            may: m,
            viTriNgan: m.heDieuHanh
              ? `Quầy sát thang bộ T1 · ${m.heDieuHanh}`
              : 'Quầy sát thang bộ T1',
          });
        }

        // Tầng 7: Trung tâm Thẩm mỹ DNC - La Ratio (3 máy)
        const f7 = ensureFloor(7);
        f7.soMay += soMayT7;
        f7.donVi.push({
          id: dv.id,
          tenHienThi: 'Trung tâm Thẩm mỹ',
          viTriMoTa: 'Cánh Trái · Thẩm mỹ DNC - La Ratio',
          soMay: soMayT7,
          dv,
          kp3D,
          phongMacDinhId: phongT7?.id ?? null,
        });
        for (const m of mayT7) {
          f7.mayTinh.push({ may: m, viTriNgan: 'Trung tâm Thẩm mỹ · Tầng 7' });
        }
        continue;
      }

      const thuTu = kp3D?.thuTuTang ?? layThuTuTangDonVi(dv);
      const f = ensureFloor(thuTu);
      const soMayDv = hasLoadedMachines ? mayCuaDv.length : dv.tongMayTinh;
      f.soMay += soMayDv;
      f.donVi.push({
        id: dv.id,
        tenHienThi: rutGonTenKhoa(dv.tenKhoaPhong),
        viTriMoTa: thuTu === THU_TU_KHU_NGOAI ? 'Khu ngoài trời' : dinhDangTenTangDayDu(thuTu),
        soMay: soMayDv,
        dv,
        kp3D,
        phongMacDinhId: null,
      });
      for (const m of mayCuaDv) {
        f.mayTinh.push({ may: m, viTriNgan: rutGonTenKhoa(dv.tenKhoaPhong) });
      }
    }

    const list = Array.from(byFloor.values()).sort((a, b) => a.thuTu - b.thuTu);
    for (const item of list) {
      if (item.thuTu === 1 && maKhoaLocSet?.has('PCNTT') && maKhoaLocSet.size === 1) {
        item.nhanCalloutLoc = 'Kiosk Bốc số & Thông tin';
      } else if (item.thuTu === 1 && maKhoaLocSet?.has('QTM') && maKhoaLocSet.size === 1) {
        item.nhanCalloutLoc = 'Quầy Thẩm mỹ · Sát thang bộ';
      } else if (item.donVi.length === 1) {
        item.nhanCalloutLoc = item.donVi[0].tenHienThi;
      } else {
        item.nhanCalloutLoc = item.donVi.map((d) => d.tenHienThi).join(' · ');
      }
    }
    return list;
  }, [khoaLoc3D, khoaLoc3DResolved.donViThuocKhoa, khoaTrongMoHinhById, maKhoaLocSet, mayTinhLocKhoaQuery.data]);

  const tomTatLocTheoTangMap = useMemo(
    () => new Map(phanBoLocTheoTang.map((g) => [g.thuTu, g])),
    [phanBoLocTheoTang],
  );

  const nhomLocTrenTangDangChon = useMemo(
    () => (tangDangChon ? (tomTatLocTheoTangMap.get(tangDangChon.thuTu) ?? null) : null),
    [tangDangChon, tomTatLocTheoTangMap],
  );

  // Tìm kiếm hợp nhất tức thì: Tầng (VD: "tầng 1", "t1", "hầm") + Khoa/Phòng (VD: "cntt", "kiosk", "cấp cứu") + Máy cụ thể
  const ketQuaTimNhanh = useMemo(() => {
    const raw = tuKhoaTim.trim();
    if (raw.length === 0) {
      return {
        tang: [] as Array<{
          tang: TangTrongMoHinh;
          nhanNgan: string;
          soMayHienThi: number;
          donViPreview: Array<{
            id: string;
            ten: string;
            soMay: number;
            kp: KhoaTrongMoHinh;
            phongId: string | null;
            tangNguon: number;
          }>;
          tongDonVi: number;
        }>,
        khoa: [] as Array<{
          value: string;
          tenHienThi: string;
          tomTatTang: string;
          tongMay: number;
        }>,
      };
    }

    const norm = boDauTimKiem(raw).replace(/\s+/g, ' ');
    const tangMatches: Array<{ score: number; tang: TangTrongMoHinh }> = [];

    // 1. Nhận diện truy vấn tầng: "tầng 1", "tang 1", "t1", "lầu 1", "tầm 1", "1", "hầm", "tang ham", "b"
    const exactNumMatch = norm.match(/^(?:tang|lau|tam|t|f)?\s*(\d{1,2})$/);
    const isBasementQuery =
      norm === 'b' ||
      norm === 't0' ||
      norm === '0' ||
      norm === 'tang 0' ||
      /^(?:tang\s+)?ham(?:\s*\(?b\)?)?$/.test(norm);

    if (isBasementQuery) {
      const ham = danhSachTang.find((t) => t.thuTu === 0);
      if (ham) tangMatches.push({ score: 120, tang: ham });
    } else if (exactNumMatch) {
      const num = Number(exactNumMatch[1]);
      for (const tg of danhSachTang) {
        if (tg.thuTu === num) {
          tangMatches.push({ score: 120, tang: tg });
        } else if (String(tg.thuTu).startsWith(String(num)) && raw.length === 1) {
          tangMatches.push({ score: 40, tang: tg });
        }
      }
    } else if (/^(tang|lau|tam)\b/.test(norm)) {
      for (const tg of danhSachTang) {
        const meta = MO_TA_TANG_3D[tg.thuTu];
        const hay = boDauTimKiem(
          `${tg.tenTang} ${meta?.nhanNgan ?? ''} ${meta?.nhanCallout ?? ''}`,
        );
        if (hay.includes(norm)) {
          tangMatches.push({ score: 80, tang: tg });
        }
      }
    }

    tangMatches.sort((a, b) => b.score - a.score || a.tang.thuTu - b.tang.thuTu);

    const tangKetQua = tangMatches.slice(0, 3).map(({ tang }) => {
      const meta = MO_TA_TANG_3D[tang.thuTu];
      const preview: Array<{
        id: string;
        ten: string;
        soMay: number;
        kp: KhoaTrongMoHinh;
        phongId: string | null;
        tangNguon: number;
      }> = [];
      for (const kp of tang.khoaList) {
        preview.push({
          id: kp.id,
          ten: rutGonTenKhoa(kp.tenKhoaPhong),
          soMay: kp.tongMayTinh,
          kp,
          phongId: null,
          tangNguon: tang.thuTu,
        });
      }
      // Gắn thêm các phân khu liên kết thực tế đặt trên tầng này (VD: Kiosk Bốc số & Thông tin trên Tầng 1)
      const hinh = HINH_HOC_SAN_TANG[tang.thuTu];
      if (hinh) {
        for (const [ma, vung] of Object.entries(hinh.vungKhoa)) {
          if (!vung.khoaLienKet) continue;
          const kpGoc = tatCaKhoa.find((k) => k.maKhoaPhong === vung.khoaLienKet?.maKhoa);
          if (!kpGoc) continue;
          const laKioskBocSo = ma === 'KIOSK' && kpGoc.maKhoaPhong === 'PCNTT';
          const laKioskThongTin = ma === 'KIOSKTT' && kpGoc.maKhoaPhong === 'PCNTT';
          const kw = vung.khoaLienKet.tuKhoaPhong.toLowerCase();
          const phongGoc =
            kpGoc.phongLamViec.find((p) => p.tenPhong.toLowerCase().includes(kw)) ?? null;
          preview.push({
            id: `lk-${tang.thuTu}-${ma}`,
            ten: vung.khoaLienKet.nhanNgan,
            soMay: laKioskBocSo || laKioskThongTin ? 1 : (phongGoc?.soMayTheoCay ?? 3),
            kp: kpGoc,
            phongId: laKioskBocSo
              ? 'pcntt-kiosk-boc-so'
              : laKioskThongTin
                ? 'pcntt-kiosk-thong-tin'
                : (phongGoc?.id ?? null),
            tangNguon: tang.thuTu,
          });
        }
      }
      preview.sort((a, b) => b.soMay - a.soMay);
      return {
        tang,
        nhanNgan: meta?.nhanNgan ?? `T${tang.thuTu}`,
        soMayHienThi: tang.tongMayTinh,
        donViPreview: preview.slice(0, 6),
        tongDonVi: preview.length,
      };
    });

    // 2. Nhận diện khoa / nhóm khoa nhiều tầng (VD: "cntt", "it", "kiosk", "cấp cứu", "dược", "khám bệnh")
    const khoaMatches: Array<{
      score: number;
      value: string;
      tenHienThi: string;
      tomTatTang: string;
      tongMay: number;
    }> = [];

    if (norm.length >= 2) {
      const khoaList = khoaPhongQuery.data ?? [];
      const byMa = new Map(khoaList.map((k) => [k.maKhoaPhong, k]));

      // Nhóm khoa nhiều tầng
      for (const nhom of NHOM_KHOA_NHIEU_TANG) {
        const thanhPhan = nhom.maDonViThanhPhan
          .map((ma) => byMa.get(ma))
          .filter((k): k is KhoaPhongNode => Boolean(k));
        if (thanhPhan.length < 2) continue;
        const tenNorm = boDauTimKiem(nhom.tenKhoa);
        const maNorm = boDauTimKiem(nhom.maNhom);
        const khopAlias = nhom.tuKhoaTim.some((kw) => kw.includes(norm) || norm.includes(kw));
        if (maNorm === norm || tenNorm.includes(norm) || khopAlias) {
          const tangs = Array.from(new Set(thanhPhan.map((k) => layThuTuTangDonVi(k))))
            .sort((a, b) => a - b)
            .map(dinhDangNhanTangNgan)
            .join(', ');
          const tongMay = thanhPhan.reduce((acc, k) => acc + k.tongMayTinh, 0);
          khoaMatches.push({
            score: maNorm === norm ? 110 : tenNorm.startsWith(norm) ? 95 : 82,
            value: taoGiaTriNhomKhoa(nhom.maNhom),
            tenHienThi: nhom.tenKhoa,
            tomTatTang: tangs,
            tongMay,
          });
        }
      }

      // Khoa / phòng đơn lẻ
      const normWords = norm.split(' ');
      for (const k of khoaList) {
        if (MA_KHOA_AN_TREN_MO_HINH.has(k.maKhoaPhong)) continue;
        const maNorm = boDauTimKiem(k.maKhoaPhong);
        const tenNorm = boDauTimKiem(k.tenKhoaPhong);
        const aliases = BIET_DANH_KHOA[k.maKhoaPhong] ?? [];
        const exactAlias = aliases.some((a) => a === norm);
        const partialAlias = aliases.some((a) =>
          a.length <= 3
            ? normWords.includes(a) || a.startsWith(norm)
            : a.includes(norm) || norm.includes(a),
        );
        if (maNorm === norm || exactAlias || tenNorm.includes(norm) || maNorm.includes(norm) || partialAlias) {
          const thuTu = layThuTuTangDonVi(k);
          const tomTatTang =
            k.maKhoaPhong === 'PCNTT'
              ? 'T1 Kiosk · T2 Phòng CNTT'
              : k.maKhoaPhong === 'QTM'
                ? 'T1 Quầy sát thang bộ · T7 Trung tâm'
                : dinhDangTenTangDayDu(thuTu);
          khoaMatches.push({
            score:
              maNorm === norm || exactAlias
                ? 115
                : maNorm.startsWith(norm) || tenNorm.startsWith(norm)
                  ? 92
                  : 76,
            value: k.id,
            tenHienThi: boGhiChuNgoac(k.tenKhoaPhong),
            tomTatTang,
            tongMay: k.tongMayTinh,
          });
        }
      }

      khoaMatches.sort((a, b) => b.score - a.score || b.tongMay - a.tongMay);
    }

    return {
      tang: tangKetQua,
      khoa: khoaMatches.slice(0, 5).map((item) => ({
        value: item.value,
        tenHienThi: item.tenHienThi,
        tomTatTang: item.tomTatTang,
        tongMay: item.tongMay,
      })),
    };
  }, [tuKhoaTim, danhSachTang, tatCaKhoa, khoaPhongQuery.data]);

  const tenKhoaTheoMa = useMemo(() => {
    const map = new Map<string, string>();
    for (const k of tatCaKhoa) {
      map.set(k.maKhoaPhong, rutGonTenKhoa(k.tenKhoaPhong));
    }
    map.set('PCNTT', 'Phòng CNTT');
    return map;
  }, [tatCaKhoa]);

  // Giữ snapshot tham số mới nhất trong ref để vòng lặp rAF 60 FPS không phải đăng ký lại liên tục
  const sceneRef = useRef({
    capXem,
    stageSize,
    laCheDoToi,
    tangRenderList,
    tangHieuLucThuTu,
    tangHoverThuTu,
    tangNoiBatSet,
    maKhoaLocSet,
    tenKhoaTheoMa,
    khuNgoaiHoverMa,
    tangDangChon,
    khoaRenderList,
    tatCaMaKhoaSet,
    khoaHoverId,
    boTriPhong3D,
    mayChonId: banDangChon?.may.id ?? null,
    mayHoverId,
    dangTaiMay: mayTinhKhoaQuery.isLoading,
  });

  // Cập nhật tọa độ các phần tử DOM nhãn 1:1 trực tiếp bằng composite-only `transform` (0 re-render!)
  const dongBoDomNhan = useCallback(
    (cam: CameraKienTruc3D, explodeT: number) => {
      const s = sceneRef.current;
      const { width, height } = s.stageSize;
      // Kiểm tra chính xác xem các phần tử nhãn hiện đang mount đã được gán transform chưa (kể cả khi đang lọc cách ly khoa!)
      const prefix = s.capXem === 'toa-nha' ? 't-' : s.capXem === 'san-tang' ? 'k-' : '';
      let daGanViTri = true;
      if (prefix) {
        for (const [k, el] of pinElMapRef.current.entries()) {
          if (k.startsWith(prefix) && !el.style.transform) {
            daGanViTri = false;
            break;
          }
        }
      }
      const locKey = s.maKhoaLocSet ? Array.from(s.maKhoaLocSet).sort().join(',') : '';
      const hoverZoomKey =
        cam.zoom > 1.55 ? `${s.tangHoverThuTu ?? 'none'}:${s.khuNgoaiHoverMa ?? 'none'}` : '';
      const layoutKey = `${s.capXem}|${width}x${height}|${cam.yawDeg.toFixed(2)}|${cam.pitchDeg.toFixed(2)}|${cam.zoom.toFixed(3)}|${(cam.panX ?? 0).toFixed(1)}|${(cam.panY ?? 0).toFixed(1)}|${explodeT.toFixed(3)}|${s.tangHieuLucThuTu ?? 'none'}|${hoverZoomKey}|${locKey}|${s.tangNoiBatSet.size}|${s.tangDangChon?.thuTu ?? ''}|${s.tangRenderList.length}|${s.khoaRenderList.length}`;
      if (daGanViTri && layoutKey === lastPinLayoutKeyRef.current) {
        return;
      }
      lastPinLayoutKeyRef.current = layoutKey;

      if (s.capXem === 'toa-nha' && s.tangRenderList.length > 0) {
        const { calloutColumnX, items, khuNgoai } = tinhViTriNhanTang2D({
          width,
          height,
          camera: cam,
          explodeT,
          danhSachTang: s.tangRenderList,
          tangChonThuTu: s.tangHieuLucThuTu,
          tangNoiBatThuTu: s.tangNoiBatSet.size > 0 ? s.tangNoiBatSet : undefined,
        });
        const laMatBang2D = cam.pitchDeg < 14;
        const dangCachLyKhoa = s.tangNoiBatSet.size > 0;
        const ngoaiKey = `ngoai-${khuNgoai.maKhoaPhong}`;
        const ngoaiBtn = pinElMapRef.current.get(ngoaiKey);
        const ngoaiCached = pinSizeCacheRef.current.get(ngoaiKey);
        const ngoaiW = ngoaiCached?.w ?? 118;
        const ngoaiH = ngoaiCached?.h ?? 26;
        const pillH = 26;

        const lamDiuKhiPhongCan = cam.zoom > 1.55;
        for (const it of items) {
          const key = `t-${it.thuTu}`;
          const btn = pinElMapRef.current.get(key);
          const khopLocTang = s.tangNoiBatSet.has(it.thuTu);
          const anBoiCachLy = dangCachLyKhoa && !khopLocTang;
          const laTangNoiBat =
            it.thuTu === s.tangHieuLucThuTu ||
            it.thuTu === s.tangHoverThuTu ||
            khopLocTang;
          const pillOpacity = anBoiCachLy ? '0' : lamDiuKhiPhongCan && !laTangNoiBat ? '0.36' : '1';
          const pillW = pinSizeCacheRef.current.get(key)?.w ?? 0;
          const pillX =
            dangCachLyKhoa && pillW > 0
              ? Math.max(8, Math.min(calloutColumnX, width - pillW - 10))
              : calloutColumnX;
          if (btn) {
            btn.style.transform = `translate3d(${Math.round(pillX)}px, ${Math.round(it.pillY - pillH * 0.5)}px, 0)`;
            btn.style.opacity = pillOpacity;
            btn.style.pointerEvents = anBoiCachLy ? 'none' : 'auto';
          }
          const xStart = Math.min(it.anchorX, pillX - 14);
          const elbowX = pillX - 10;
          const anDuongDan =
            laMatBang2D && s.tangHieuLucThuTu !== null && it.thuTu !== s.tangHieuLucThuTu;
          const lineOpacity = anBoiCachLy
            ? '0'
            : anDuongDan
              ? '0.18'
              : lamDiuKhiPhongCan && !laTangNoiBat
                ? '0.26'
                : '1';
          const poly = lineElMapRef.current.get(key);
          if (poly) {
            poly.setAttribute(
              'points',
              `${xStart.toFixed(1)},${it.anchorY.toFixed(1)} ${elbowX.toFixed(1)},${it.anchorY.toFixed(1)} ${pillX.toFixed(1)},${it.pillY.toFixed(1)}`,
            );
            poly.style.opacity = lineOpacity;
          }
          const dot = dotElMapRef.current.get(key);
          if (dot) {
            dot.setAttribute('cx', xStart.toFixed(1));
            dot.setAttribute('cy', it.anchorY.toFixed(1));
            dot.style.opacity = lineOpacity;
          }
        }

        // Đồng bộ nhãn & dây nối cho Khối nhà KSNK ngoài trời góc Tây-Nam (ẩn hẳn khi đang cách ly khoa khác)
        const ngoaiKhopLoc = s.tangNoiBatSet.has(THU_TU_KHU_NGOAI);
        const anNgoaiBoiCachLy = dangCachLyKhoa && !ngoaiKhopLoc;
        const ngoaiNoiBat = s.khuNgoaiHoverMa === khuNgoai.maKhoaPhong || ngoaiKhopLoc;
        const ngoaiOpacity = anNgoaiBoiCachLy
          ? '0'
          : lamDiuKhiPhongCan && !ngoaiNoiBat
            ? '0.36'
            : '1';
        if (ngoaiBtn) {
          const clampedX = Math.max(8, Math.min(width - ngoaiW - 8, khuNgoai.pillX - ngoaiW * 0.5));
          ngoaiBtn.style.transform = `translate3d(${Math.round(clampedX)}px, ${Math.round(khuNgoai.pillY - ngoaiH * 0.5)}px, 0)`;
          ngoaiBtn.style.opacity = ngoaiOpacity;
          ngoaiBtn.style.pointerEvents = anNgoaiBoiCachLy ? 'none' : 'auto';
        }
        const ngoaiPoly = lineElMapRef.current.get(ngoaiKey);
        if (ngoaiPoly) {
          ngoaiPoly.setAttribute(
            'points',
            `${khuNgoai.anchorX.toFixed(1)},${khuNgoai.anchorY.toFixed(1)} ${khuNgoai.pillX.toFixed(1)},${khuNgoai.pillY.toFixed(1)}`,
          );
          ngoaiPoly.style.opacity = anNgoaiBoiCachLy
            ? '0'
            : lamDiuKhiPhongCan && !ngoaiNoiBat
              ? '0.26'
              : '1';
        }
        const ngoaiDot = dotElMapRef.current.get(ngoaiKey);
        if (ngoaiDot) {
          ngoaiDot.setAttribute('cx', khuNgoai.anchorX.toFixed(1));
          ngoaiDot.setAttribute('cy', khuNgoai.anchorY.toFixed(1));
          ngoaiDot.style.opacity = anNgoaiBoiCachLy
            ? '0'
            : lamDiuKhiPhongCan && !ngoaiNoiBat
              ? '0.26'
              : '1';
        }
      } else if (s.capXem === 'san-tang' && s.tangDangChon && s.khoaRenderList.length > 0) {
        const sizeById = pinSizeCacheRef.current;
        const items = tinhViTriNhanKhoa2D({
          width,
          height,
          camera: cam,
          thuTuTang: s.tangDangChon.thuTu,
          khoaList: s.khoaRenderList,
          sizeById,
          tatCaMaKhoaHienCo: s.tatCaMaKhoaSet,
          maKhoaLocSet: s.maKhoaLocSet ?? undefined,
        });
        for (const it of items) {
          const key = `k-${it.khoaId}`;
          const btn = pinElMapRef.current.get(key);
          if (btn) {
            const cached = sizeById.get(key);
            const w = cached?.w ?? 86;
            const h = cached?.h ?? 26;
            btn.style.transform = `translate3d(${Math.round(it.rx - w * 0.5)}px, ${Math.round(it.ry - h * 0.5)}px, 0)`;
          }
          const dist = Math.hypot(it.rx - it.x, it.ry - it.y);
          const poly = lineElMapRef.current.get(key);
          const dot = dotElMapRef.current.get(key);
          if (poly && dot) {
            if (dist >= 10) {
              poly.setAttribute('points', `${it.x.toFixed(1)},${it.y.toFixed(1)} ${it.rx.toFixed(1)},${it.ry.toFixed(1)}`);
              poly.style.opacity = '1';
              dot.setAttribute('cx', it.x.toFixed(1));
              dot.setAttribute('cy', it.y.toFixed(1));
              dot.style.opacity = '1';
            } else {
              poly.style.opacity = '0';
              dot.style.opacity = '0';
            }
          }
        }
      }
    },
    [],
  );

  // Vẽ đúng 1 khung hình Canvas Retina thích ứng 2 tầng (mượt 60–120 FPS khi kéo/zoom, sắc nét tối đa 2.5× khi dừng!)
  const veKhungHienTai = useCallback(
    (dangChuyenDong = false) => {
      const s = sceneRef.current;
      const canvas = canvasRef.current;
      if (!canvas || s.stageSize.width <= 0 || s.stageSize.height <= 0 || s.tangRenderList.length === 0) {
        return;
      }
      const ctx = canvas.getContext('2d', { alpha: false });
      if (!ctx) return;

      const nativeDpr = window.devicePixelRatio || 1;
      const dpr = dangChuyenDong
        ? Math.min(Math.max(nativeDpr, 1.25), 1.45)
        : Math.min(Math.max(nativeDpr, 1.85), 2.5);
      const targetW = Math.round(s.stageSize.width * dpr);
      const targetH = Math.round(s.stageSize.height * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = dangChuyenDong ? 'medium' : 'high';

      const cur = currentAnimRef.current;
      const cam: CameraKienTruc3D = {
        yawDeg: cur.yawDeg,
        pitchDeg: cur.pitchDeg,
        zoom: cur.zoom,
        panX: cur.panX,
        panY: cur.panY,
      };

      if (compassRef.current) {
        compassRef.current.style.transform = `rotate(${cur.yawDeg.toFixed(1)}deg)`;
      }
      if (zoomLabelRef.current) {
        zoomLabelRef.current.textContent = `${Math.round(cur.zoom * 100)}%`;
      }

      if (s.capXem === 'toa-nha') {
        const kq = veToaNha10Tang3D({
          ctx,
          width: s.stageSize.width,
          height: s.stageSize.height,
          isDark: s.laCheDoToi,
          camera: cam,
          explodeT: cur.explodeT,
          danhSachTang: s.tangRenderList,
          tangChonThuTu: s.tangHieuLucThuTu,
          tangHoverThuTu: s.tangHoverThuTu,
          tangNoiBatThuTu: s.tangNoiBatSet.size > 0 ? s.tangNoiBatSet : undefined,
          maKhoaLocSet: s.maKhoaLocSet ?? undefined,
          tenKhoaTheoMa: s.tenKhoaTheoMa,
          khuNgoaiHoverMa: s.khuNgoaiHoverMa,
        });
        hitTangRef.current = kq.daGiacChieuTang;
        hitKhuNgoaiRef.current = kq.daGiacChieuKhuNgoai;
        dongBoDomNhan(cam, cur.explodeT);
      } else if (s.capXem === 'san-tang' && s.tangDangChon) {
        const kq = veMatCatTang3D({
          ctx,
          width: s.stageSize.width,
          height: s.stageSize.height,
          isDark: s.laCheDoToi,
          camera: cam,
          thuTuTang: s.tangDangChon.thuTu,
          khoaList: s.khoaRenderList,
          khoaHoverId: s.khoaHoverId,
          tatCaMaKhoaHienCo: s.tatCaMaKhoaSet,
          maKhoaLocSet: s.maKhoaLocSet ?? undefined,
        });
        hitKhoaRef.current = kq.daGiacChieuKhoa;
        dongBoDomNhan(cam, cur.explodeT);
      } else if (s.capXem === 'goc-phong' && !s.dangTaiMay) {
        const kq = veGocPhong3D({
          ctx,
          width: s.stageSize.width,
          height: s.stageSize.height,
          isDark: s.laCheDoToi,
          camera: cam,
          kieuPhong: s.boTriPhong3D.kieuPhong,
          banVePhong: s.boTriPhong3D.banVePhong,
          danhSachBan: s.boTriPhong3D.danhSachBan,
          mayChonId: s.mayChonId,
          mayHoverId: s.mayHoverId,
        });
        hitMayRef.current = kq.daGiacChieuMay;
        const firstMayKey = kq.viTriNhanMay[0] ? `m-${kq.viTriNhanMay[0].mayId}` : '';
        const firstMayPin = firstMayKey ? pinElMapRef.current.get(firstMayKey) : undefined;
        const daGanMay = !firstMayPin || Boolean(firstMayPin.style.transform);
        const roomLayoutKey = `goc-phong|${s.stageSize.width}x${s.stageSize.height}|${cam.yawDeg.toFixed(2)}|${cam.pitchDeg.toFixed(2)}|${cam.zoom.toFixed(3)}|${(cam.panX ?? 0).toFixed(1)}|${(cam.panY ?? 0).toFixed(1)}|${kq.viTriNhanMay.length}`;
        if (!daGanMay || roomLayoutKey !== lastPinLayoutKeyRef.current) {
          lastPinLayoutKeyRef.current = roomLayoutKey;
          const maySizeMap = pinSizeCacheRef.current;
          const pinInputs = kq.viTriNhanMay.map((it) => {
            const key = `m-${it.mayId}`;
            const cached = maySizeMap.get(key);
            return { ...it, w: cached?.w, h: cached?.h ?? 26 };
          });
          const pinResolved = chongDeNhan2D(
            pinInputs,
            s.stageSize.width >= 640 ? 158 : 96,
            29,
            s.stageSize.width,
            s.stageSize.height,
          );
          for (const it of pinResolved) {
            const key = `m-${it.mayId}`;
            const btn = pinElMapRef.current.get(key);
            if (btn) {
              const cached = maySizeMap.get(key);
              const w = cached?.w ?? 100;
              const h = cached?.h ?? 26;
              btn.style.transform = `translate3d(${Math.round(it.rx - w * 0.5)}px, ${Math.round(it.ry - h)}px, 0)`;
            }
          }
        }
      }
    },
    [dongBoDomNhan],
  );

  // Kích hoạt vòng lặp nội suy mượt 60–120 FPS (bám tay 1:1 khi kéo, quán tính êm cho cả Xoay & Di chuyển, tự nghỉ 0% CPU khi đứng yên)
  const khoiChayVongLapMuot = useCallback(() => {
    if (rafIdRef.current !== null) return;
    lastFrameTsRef.current = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameTsRef.current) / 1000));
      lastFrameTsRef.current = now;

      const reducedMotion = reducedMotionRef.current;
      const cur = currentAnimRef.current;
      const tgt = targetAnimRef.current;
      const dangKeoTrucTiep = Boolean(dragRef.current?.dragging || pinchRef.current);

      if (!reducedMotion && !dragRef.current?.active && !pinchRef.current) {
        if (Math.abs(velRef.current.yaw) > 1.2 || Math.abs(velRef.current.pitch) > 1.2) {
          const decay = Math.exp(-7.6 * dt);
          tgt.yawDeg += velRef.current.yaw * dt;
          tgt.pitchDeg = clamp(tgt.pitchDeg + velRef.current.pitch * dt, PITCH_MIN, PITCH_MAX);
          velRef.current.yaw *= decay;
          velRef.current.pitch *= decay;
          if (Math.abs(velRef.current.yaw) < 1.2) velRef.current.yaw = 0;
          if (Math.abs(velRef.current.pitch) < 1.2) velRef.current.pitch = 0;
        }
        if (Math.abs(velRef.current.panX) > 6 || Math.abs(velRef.current.panY) > 6) {
          const panDecay = Math.exp(-8.2 * dt);
          const s = sceneRef.current.stageSize;
          const nextPan = gioiHanPan(
            tgt.panX + velRef.current.panX * dt,
            tgt.panY + velRef.current.panY * dt,
            tgt.zoom,
            s.width,
            s.height,
          );
          tgt.panX = nextPan.panX;
          tgt.panY = nextPan.panY;
          velRef.current.panX *= panDecay;
          velRef.current.panY *= panDecay;
          if (Math.abs(velRef.current.panX) < 6) velRef.current.panX = 0;
          if (Math.abs(velRef.current.panY) < 6) velRef.current.panY = 0;
        }
      } else if (reducedMotion) {
        velRef.current.yaw = 0;
        velRef.current.pitch = 0;
        velRef.current.panX = 0;
        velRef.current.panY = 0;
      }

      // Khi đang kéo trực tiếp bám sát tay 1:1 (exp(-26*dt)), khi trượt quán tính/đổi góc nhìn êm dịu (exp(-14*dt))
      const alpha = reducedMotion ? 1 : 1 - Math.exp((dangKeoTrucTiep ? -26 : -14) * dt);

      cur.yawDeg += (tgt.yawDeg - cur.yawDeg) * alpha;
      cur.pitchDeg += (tgt.pitchDeg - cur.pitchDeg) * alpha;
      cur.zoom += (tgt.zoom - cur.zoom) * alpha;
      cur.panX += (tgt.panX - cur.panX) * alpha;
      cur.panY += (tgt.panY - cur.panY) * alpha;
      cur.explodeT += (tgt.explodeT - cur.explodeT) * alpha;

      const hasInertia =
        Math.abs(velRef.current.yaw) > 1.2 ||
        Math.abs(velRef.current.pitch) > 1.2 ||
        Math.abs(velRef.current.panX) > 6 ||
        Math.abs(velRef.current.panY) > 6;
      const maxDiff = Math.max(
        Math.abs(tgt.yawDeg - cur.yawDeg),
        Math.abs(tgt.pitchDeg - cur.pitchDeg),
        Math.abs(tgt.zoom - cur.zoom) * 40,
        Math.abs(tgt.panX - cur.panX) * 0.4,
        Math.abs(tgt.panY - cur.panY) * 0.4,
        Math.abs(tgt.explodeT - cur.explodeT) * 40,
      );

      if (!dangKeoTrucTiep && !hasInertia && maxDiff < 0.08) {
        cur.yawDeg = tgt.yawDeg;
        cur.pitchDeg = tgt.pitchDeg;
        cur.zoom = tgt.zoom;
        cur.panX = tgt.panX;
        cur.panY = tgt.panY;
        cur.explodeT = tgt.explodeT;
        // Chốt khung dừng cuối cùng ở độ nét Retina siêu mịn 2.5×
        veKhungHienTai(false);
        rafIdRef.current = null;
        return;
      }

      veKhungHienTai(true);
      rafIdRef.current = window.requestAnimationFrame(step);
    };

    rafIdRef.current = window.requestAnimationFrame(step);
  }, [veKhungHienTai]);

  // Đặt đích camera mượt (không gọi setState liên tục)
  const datCameraDich = useCallback(
    (next: Partial<CameraKienTruc3D>, opts?: { ganNhat?: boolean; preset?: GocNhinPreset | null }) => {
      velRef.current.yaw = 0;
      velRef.current.pitch = 0;
      velRef.current.panX = 0;
      velRef.current.panY = 0;
      const tgt = targetAnimRef.current;
      if (typeof next.yawDeg === 'number') {
        tgt.yawDeg = opts?.ganNhat ? chuanHoaGocGanNhat(tgt.yawDeg, next.yawDeg) : next.yawDeg;
      }
      if (typeof next.pitchDeg === 'number') {
        tgt.pitchDeg = clamp(next.pitchDeg, PITCH_MIN, PITCH_MAX);
      }
      const prevZoom = tgt.zoom;
      if (typeof next.zoom === 'number') {
        tgt.zoom = clamp(next.zoom, ZOOM_MIN, ZOOM_MAX);
        // Khi thu nhỏ bằng nút − hoặc phím -: tự kéo mượt khung hình về giữa để không bị trôi lệch
        if (typeof next.panX !== 'number' && typeof next.panY !== 'number' && tgt.zoom < prevZoom) {
          const pull =
            tgt.zoom <= 1.0
              ? Math.max(0, (tgt.zoom - ZOOM_MIN) / Math.max(0.1, prevZoom - ZOOM_MIN)) * 0.45
              : clamp((tgt.zoom - 0.95) / Math.max(0.08, prevZoom - 0.95), 0, 1);
          tgt.panX = Math.abs(tgt.panX * pull) < 1.5 ? 0 : tgt.panX * pull;
          tgt.panY = Math.abs(tgt.panY * pull) < 1.5 ? 0 : tgt.panY * pull;
        }
      }
      if (typeof next.panX === 'number' || typeof next.panY === 'number') {
        const s = sceneRef.current.stageSize;
        const clamped = gioiHanPan(
          next.panX ?? tgt.panX,
          next.panY ?? tgt.panY,
          tgt.zoom,
          s.width,
          s.height,
        );
        tgt.panX = clamped.panX;
        tgt.panY = clamped.panY;
      }
      if (opts && 'preset' in opts) {
        setGocNhinDangChon(opts.preset ?? null);
      }
      khoiChayVongLapMuot();
    },
    [khoiChayVongLapMuot],
  );

  const datPresetGocNhin = useCallback(
    (preset: GocNhinPreset) => {
      const s = sceneRef.current;
      const cam =
        s.capXem === 'toa-nha' && preset === '3d' && s.tangNoiBatSet.size > 0
          ? CAMERA_CO_LAP_TOA_NHA
          : PRESET_CAMERA[s.capXem][preset];
      datCameraDich(cam, { ganNhat: true, preset });
    },
    [datCameraDich],
  );

  // Đồng bộ tham số cảnh mới nhất & vẽ lại khi dữ liệu/hover/kích thước/theme thay đổi
  useEffect(() => {
    sceneRef.current = {
      capXem,
      stageSize,
      laCheDoToi,
      tangRenderList,
      tangHieuLucThuTu,
      tangHoverThuTu,
      tangNoiBatSet,
      maKhoaLocSet,
      tenKhoaTheoMa,
      khuNgoaiHoverMa,
      tangDangChon,
      khoaRenderList,
      tatCaMaKhoaSet,
      khoaHoverId,
      boTriPhong3D,
      mayChonId: banDangChon?.may.id ?? null,
      mayHoverId,
      dangTaiMay: mayTinhKhoaQuery.isLoading,
    };
    // Đo trước kích thước DOM nhãn đúng 1 lần khi danh sách/kích thước đổi để vòng lặp rAF 60–120 FPS đạt 0 forced reflow!
    const nextCache = pinSizeCacheRef.current;
    for (const [k, el] of pinElMapRef.current.entries()) {
      const w = el.offsetWidth;
      const h = el.offsetHeight;
      if (w > 0) nextCache.set(k, { w, h: h || 26 });
    }
    lastPinLayoutKeyRef.current = '';
    targetAnimRef.current.explodeT = cheDoXepTang === 'tach-tang' ? 1 : 0;
    veKhungHienTai();
    const cur = currentAnimRef.current;
    const tgt = targetAnimRef.current;
    const canNoiSuy =
      Math.abs(tgt.explodeT - cur.explodeT) >= 0.01 ||
      Math.abs(tgt.yawDeg - cur.yawDeg) >= 0.02 ||
      Math.abs(tgt.pitchDeg - cur.pitchDeg) >= 0.02 ||
      Math.abs(tgt.zoom - cur.zoom) >= 0.002 ||
      Math.abs(tgt.panX - cur.panX) >= 0.1 ||
      Math.abs(tgt.panY - cur.panY) >= 0.1 ||
      Math.abs(velRef.current.yaw) > 0.35 ||
      Math.abs(velRef.current.pitch) > 0.35 ||
      Math.abs(velRef.current.panX) > 4 ||
      Math.abs(velRef.current.panY) > 4;
    if (canNoiSuy) {
      khoiChayVongLapMuot();
    }
  }, [
    capXem,
    stageSize,
    laCheDoToi,
    tangRenderList,
    tangHieuLucThuTu,
    tangHoverThuTu,
    tangNoiBatSet,
    maKhoaLocSet,
    tenKhoaTheoMa,
    khuNgoaiHoverMa,
    tangDangChon,
    khoaRenderList,
    tatCaMaKhoaSet,
    vungLienKetTangDangChon,
    khoaHoverId,
    boTriPhong3D,
    banDangChon?.may.id,
    mayHoverId,
    mayTinhKhoaQuery.isLoading,
    cheDoXepTang,
    veKhungHienTai,
    khoiChayVongLapMuot,
  ]);

  // Cuộn chuột / chụm trackpad để phóng to – thu nhỏ hướng đúng về vị trí con trỏ (non-passive để chặn cuộn trang)
  useEffect(() => {
    if (!stageNode) return;
    const xuLyWheel = (e: WheelEvent) => {
      e.preventDefault();
      velRef.current.yaw = 0;
      velRef.current.pitch = 0;
      velRef.current.panX = 0;
      velRef.current.panY = 0;

      const delta = e.deltaMode === 1 ? e.deltaY * 18 : e.deltaY;
      const sensitivity = e.ctrlKey ? 0.0085 : 0.0022;
      const factor = Math.exp(-clamp(delta, -140, 140) * sensitivity);

      const tgt = targetAnimRef.current;
      const z0 = tgt.zoom;
      const z1 = clamp(Number((z0 * factor).toFixed(3)), ZOOM_MIN, ZOOM_MAX);
      if (Math.abs(z1 - z0) < 0.001) return;

      const rect = stageNode.getBoundingClientRect();
      const mx = e.clientX - rect.left - rect.width * 0.5;
      const my = e.clientY - rect.top - rect.height * 0.5;
      let rawPanX: number;
      let rawPanY: number;
      if (z1 > z0) {
        // Phóng to: hướng chính xác về vị trí con trỏ chuột
        const ratio = z1 / Math.max(0.1, z0);
        rawPanX = mx - (mx - tgt.panX) * ratio;
        rawPanY = my - (my - tgt.panY) * ratio;
      } else {
        // Thu nhỏ: kéo mượt khung hình về chính giữa thay vì đẩy mô hình trôi dạt sang góc
        const pull =
          z1 <= 1.0
            ? Math.max(0, (z1 - ZOOM_MIN) / Math.max(0.1, z0 - ZOOM_MIN)) * 0.45
            : clamp((z1 - 0.95) / Math.max(0.08, z0 - 0.95), 0, 1);
        rawPanX = Math.abs(tgt.panX * pull) < 1.5 ? 0 : tgt.panX * pull;
        rawPanY = Math.abs(tgt.panY * pull) < 1.5 ? 0 : tgt.panY * pull;
      }
      const nextPan = gioiHanPan(rawPanX, rawPanY, z1, rect.width, rect.height);
      tgt.zoom = z1;
      tgt.panX = nextPan.panX;
      tgt.panY = nextPan.panY;
      anPopover3DNgay();
      khoiChayVongLapMuot();
    };

    stageNode.addEventListener('wheel', xuLyWheel, { passive: false });
    return () => {
      stageNode.removeEventListener('wheel', xuLyWheel);
    };
  }, [stageNode, anPopover3DNgay, khoiChayVongLapMuot]);

  useEffect(() => {
    return dangKyTaiLogoBvdnc(() => {
      if (rafIdRef.current === null) {
        veKhungHienTai(false);
      }
    });
  }, [veKhungHienTai]);

  useEffect(() => {
    return () => {
      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
    };
  }, []);

  // Điều hướng 3 cấp: đặt góc nhìn chuẩn ngay + hiệu ứng tiến máy nhẹ (push-in zoom 0.93 -> 1.0) siêu mượt
  const chuyenCapCamera = useCallback(
    (capMoi: CapXem3D, camOverride?: Required<CameraKienTruc3D>) => {
      velRef.current.yaw = 0;
      velRef.current.pitch = 0;
      velRef.current.panX = 0;
      velRef.current.panY = 0;
      const def = camOverride ?? CAMERA_MAC_DINH[capMoi];
      const cur = currentAnimRef.current;
      const tgt = targetAnimRef.current;
      cur.yawDeg = def.yawDeg;
      cur.pitchDeg = def.pitchDeg;
      cur.zoom = Math.max(0.86, def.zoom - 0.07);
      cur.panX = 0;
      cur.panY = 0;
      tgt.yawDeg = def.yawDeg;
      tgt.pitchDeg = def.pitchDeg;
      tgt.zoom = def.zoom;
      tgt.panX = 0;
      tgt.panY = 0;
      setGocNhinDangChon('3d');
      setCheDoChuotTrai('orbit');
      khoiChayVongLapMuot();
    },
    [khoiChayVongLapMuot],
  );

  const veToaNha = useCallback(() => {
    anPopover3DNgay();
    setTangThuTuChon(null);
    setKhoaChonId(null);
    setPhongChonId(null);
    setMayChonId(null);
    setCapXem('toa-nha');
    setKhoaHoverId(null);
    setMayHoverId(null);
    chuyenCapCamera(
      'toa-nha',
      khoaLoc3D ? CAMERA_CO_LAP_TOA_NHA : CAMERA_MAC_DINH['toa-nha'],
    );
    luiVeHoacDieuHuong(router, taoUrl3D({ cap: 'toa-nha' }));
  }, [anPopover3DNgay, chuyenCapCamera, khoaLoc3D, router, taoUrl3D]);

  const xuLyChonKhoa3D = useCallback(
    (val: string) => {
      setKhoaLoc3D(val);
      anPopover3DNgay();
      if (val) {
        setTangThuTuChon(null);
        setKhoaChonId(null);
        setPhongChonId(null);
        setMayChonId(null);
        setKhoaHoverId(null);
        setMayHoverId(null);
        if (capXem !== 'toa-nha') {
          setCapXem('toa-nha');
          chuyenCapCamera('toa-nha', CAMERA_CO_LAP_TOA_NHA);
          thayTheUrlAnToan(router, taoUrl3D({ cap: 'toa-nha' }));
        } else {
          datCameraDich(CAMERA_CO_LAP_TOA_NHA, { ganNhat: true, preset: '3d' });
        }
      } else if (capXem === 'toa-nha') {
        datCameraDich(CAMERA_MAC_DINH['toa-nha'], { ganNhat: true, preset: '3d' });
      }
    },
    [anPopover3DNgay, capXem, chuyenCapCamera, datCameraDich, router, taoUrl3D],
  );

  const vaoSanTang = useCallback(
    (thuTu: number, opts?: { thayThe?: boolean }) => {
      const dangOGocPhong = capXem === 'goc-phong';
      anPopover3DNgay();
      setTangThuTuChon(thuTu);
      setKhoaChonId(null);
      setPhongChonId(null);
      setMayChonId(null);
      setCapXem('san-tang');
      setKhoaHoverId(null);
      setMayHoverId(null);
      chuyenCapCamera('san-tang');
      const nextUrl = taoUrl3D({ cap: 'san-tang', tang: thuTu });
      if (opts?.thayThe) {
        thayTheUrlAnToan(router, nextUrl);
      } else if (dangOGocPhong) {
        luiVeHoacDieuHuong(router, nextUrl);
      } else {
        dayUrlAnToan(router, nextUrl);
      }
    },
    [anPopover3DNgay, capXem, chuyenCapCamera, router, taoUrl3D],
  );

  const vaoGocPhong = useCallback(
    (khoa: KhoaTrongMoHinh, phongId?: string | null, mayId?: string | null, tangNguon?: number | null) => {
      anPopover3DNgay();
      const tangHienThi =
        typeof tangNguon === 'number' && tangNguon >= 0
          ? tangNguon
          : khoa.thuTuTang >= 0
            ? khoa.thuTuTang
            : null;
      // Khi bấm trực tiếp Phòng CNTT trên T2 hoặc Trung tâm Thẩm mỹ trên T7: mặc định mở đúng phòng chính của tầng đó
      const phongMacDinh =
        !phongId && !mayId && khoa.maKhoaPhong === 'PCNTT'
          ? (khoa.phongLamViec.find((p) => !p.tenPhong.toLowerCase().includes('kiosk'))?.id ?? null)
          : !phongId && !mayId && khoa.maKhoaPhong === 'QTM'
            ? (khoa.phongLamViec.find((p) => {
                const n = p.tenPhong.toLowerCase();
                return !n.includes('tầng 1') && !n.includes('tiếp nhận');
              })?.id ?? null)
            : (phongId ?? null);
      if (tangHienThi !== null) {
        setTangThuTuChon(tangHienThi);
      }
      setKhoaChonId(khoa.id);
      setPhongChonId(phongMacDinh);
      setMayChonId(mayId ?? null);
      setKhuNgoaiHoverMa(null);
      setCapXem('goc-phong');
      chuyenCapCamera('goc-phong');
      const nextUrl = taoUrl3D({
        cap: 'goc-phong',
        tang: tangHienThi,
        khoa: khoa.id,
        phong: phongMacDinh,
        may: mayId ?? null,
      });
      dayUrlAnToan(router, nextUrl);
    },
    [anPopover3DNgay, chuyenCapCamera, router, taoUrl3D],
  );

  const chonPhongTrongKhoa = useCallback(
    (nextPhongId: string) => {
      setPhongChonId(nextPhongId);
      setMayChonId(null);
      const tangTab =
        khoaDangChon?.maKhoaPhong === 'PCNTT'
          ? nextPhongId === 'pcntt-kiosk-boc-so' || nextPhongId === 'pcntt-kiosk-thong-tin'
            ? 1
            : 2
          : khoaDangChon?.maKhoaPhong === 'QTM'
            ? (() => {
                const pChon = khoaDangChon.phongLamViec.find((p) => p.id === nextPhongId);
                const n = pChon?.tenPhong.toLowerCase() ?? '';
                return n.includes('tầng 1') || n.includes('tiếp nhận') ? 1 : 7;
              })()
            : khoaDangChon && khoaDangChon.thuTuTang >= 0
              ? khoaDangChon.thuTuTang
              : tangThuTuChon;
      if (typeof tangTab === 'number' && tangTab >= 0) {
        setTangThuTuChon(tangTab);
      }
      if (capXem === 'goc-phong' && khoaChonId) {
        thayTheUrlAnToan(
          router,
          taoUrl3D({
            cap: 'goc-phong',
            tang: tangTab,
            khoa: khoaChonId,
            phong: nextPhongId,
            may: null,
          }),
        );
      }
    },
    [capXem, khoaChonId, khoaDangChon, router, tangThuTuChon, taoUrl3D],
  );

  const chonMayTrongPhong = useCallback(
    (nextMayId: string) => {
      setMayChonId(nextMayId);
      if (capXem === 'goc-phong' && khoaChonId) {
        const tangHienTai =
          tangThuTuChon !== null && tangThuTuChon >= 0
            ? tangThuTuChon
            : khoaDangChon && khoaDangChon.thuTuTang >= 0
              ? khoaDangChon.thuTuTang
              : null;
        thayTheUrlAnToan(
          router,
          taoUrl3D({
            cap: 'goc-phong',
            tang: tangHienTai,
            khoa: khoaChonId,
            phong: phongHieuLuc?.id ?? phongChonId,
            may: nextMayId,
          }),
        );
      }
    },
    [capXem, khoaChonId, khoaDangChon, phongChonId, phongHieuLuc?.id, router, tangThuTuChon, taoUrl3D],
  );

  const [prevUrlKey3D, setPrevUrlKey3D] = useState(
    `${urlCapParam ?? ''}|${urlTangNum ?? ''}|${urlKhoaParam ?? ''}|${urlPhongParam ?? ''}|${urlMayParam ?? ''}`,
  );
  const urlKey3D = `${urlCapParam ?? ''}|${urlTangNum ?? ''}|${urlKhoaParam ?? ''}|${urlPhongParam ?? ''}|${urlMayParam ?? ''}`;
  if (urlKey3D !== prevUrlKey3D) {
    setPrevUrlKey3D(urlKey3D);
    const nextCap: CapXem3D = urlKhoaParam
      ? 'goc-phong'
      : urlCapParam === 'san-tang' && urlTangNum !== null
        ? 'san-tang'
        : 'toa-nha';
    const capThayDoi = nextCap !== capXem;
    if (capThayDoi) {
      setCapXem(nextCap);
      setGocNhinDangChon('3d');
      setCheDoChuotTrai('orbit');
      setKhoaHoverId(null);
      setMayHoverId(null);
      setPopover3D(null);
    }
    if (nextCap === 'goc-phong') {
      if (urlKhoaParam !== khoaChonId) setKhoaChonId(urlKhoaParam);
      if (urlPhongParam !== phongChonId) setPhongChonId(urlPhongParam);
      if (urlMayParam !== mayChonId) setMayChonId(urlMayParam);
      if (urlTangNum !== null && urlTangNum !== tangThuTuChon) setTangThuTuChon(urlTangNum);
    } else if (nextCap === 'san-tang') {
      if (urlTangNum !== tangThuTuChon) setTangThuTuChon(urlTangNum);
      if (khoaChonId !== null) setKhoaChonId(null);
      if (phongChonId !== null) setPhongChonId(null);
      if (mayChonId !== null) setMayChonId(null);
    } else {
      if (capThayDoi) setTangThuTuChon(null);
      if (khoaChonId !== null) setKhoaChonId(null);
      if (phongChonId !== null) setPhongChonId(null);
      if (mayChonId !== null) setMayChonId(null);
    }
  }

  // Cập nhật chuyển động camera mượt mỗi khi đổi cấp 3D (kể cả khi bấm nút Back / Forward của trình duyệt)
  const prevCapCameraRef = useRef<CapXem3D>(capXem);
  useEffect(() => {
    if (prevCapCameraRef.current === capXem) return;
    prevCapCameraRef.current = capXem;
    huyHenAnPopover3D();
    velRef.current.yaw = 0;
    velRef.current.pitch = 0;
    velRef.current.panX = 0;
    velRef.current.panY = 0;
    const def =
      capXem === 'toa-nha' && khoaLoc3D ? CAMERA_CO_LAP_TOA_NHA : CAMERA_MAC_DINH[capXem];
    const cur = currentAnimRef.current;
    const tgt = targetAnimRef.current;
    cur.yawDeg = def.yawDeg;
    cur.pitchDeg = def.pitchDeg;
    cur.zoom = Math.max(0.86, def.zoom - 0.07);
    cur.panX = 0;
    cur.panY = 0;
    tgt.yawDeg = def.yawDeg;
    tgt.pitchDeg = def.pitchDeg;
    tgt.zoom = def.zoom;
    tgt.panX = 0;
    tgt.panY = 0;
    khoiChayVongLapMuot();
  }, [capXem, huyHenAnPopover3D, khoaLoc3D, khoiChayVongLapMuot]);

  const nhayToiMayTuTimKiem = useCallback(
    (may: MayTinhListItem) => {
      const khoa = tatCaKhoa.find((k) => k.id === may.khoaPhongId);
      setMoGoiYTim(false);
      setTuKhoaTim('');
      if (!khoa) return;
      if (khoa.maKhoaPhong === 'PCNTT') {
        const tenLower = may.tenMay.toLowerCase();
        if (tenLower.includes('bốc số')) {
          vaoGocPhong(khoa, 'pcntt-kiosk-boc-so', may.id, 1);
          return;
        }
        if (tenLower.includes('thông tin')) {
          vaoGocPhong(khoa, 'pcntt-kiosk-thong-tin', may.id, 1);
          return;
        }
        vaoGocPhong(khoa, null, may.id, 2);
        return;
      }
      if (khoa.maKhoaPhong === 'QTM') {
        const n = `${may.tenMay} ${may.tenPhong ?? ''}`.toLowerCase();
        const laTang1 = n.includes('tầng 1') || n.includes('tiếp nhận') || may.hostname.toLowerCase().includes('qtn');
        vaoGocPhong(khoa, may.phongLamViecId, may.id, laTang1 ? 1 : 7);
        return;
      }
      vaoGocPhong(khoa, may.phongLamViecId, may.id);
    },
    [tatCaKhoa, vaoGocPhong],
  );

  const chonTangTuTimKiem = useCallback(
    (thuTu: number) => {
      setMoGoiYTim(false);
      setTuKhoaTim('');
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
      setKhoaLoc3D('');
      vaoSanTang(thuTu);
    },
    [vaoSanTang],
  );

  const chonKhoaTuTimKiem = useCallback(
    (val: string) => {
      setMoGoiYTim(false);
      setTuKhoaTim('');
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
      xuLyChonKhoa3D(val);
    },
    [xuLyChonKhoa3D],
  );

  const xuLyEnterOTimKiem = useCallback(() => {
    if (ketQuaTimNhanh.tang.length > 0) {
      chonTangTuTimKiem(ketQuaTimNhanh.tang[0].tang.thuTu);
      return;
    }
    if (ketQuaTimNhanh.khoa.length > 0) {
      chonKhoaTuTimKiem(ketQuaTimNhanh.khoa[0].value);
      return;
    }
    const firstMay = timKiemQuery.data?.danhSach?.[0];
    if (firstMay) {
      nhayToiMayTuTimKiem(firstMay);
    }
  }, [
    ketQuaTimNhanh.tang,
    ketQuaTimNhanh.khoa,
    timKiemQuery.data?.danhSach,
    chonTangTuTimKiem,
    chonKhoaTuTimKiem,
    nhayToiMayTuTimKiem,
  ]);

  // Kéo xoay tự do 360° (chuột trái), di chuyển khung hình Pan (chuột phải / giữa / Shift+kéo),
  // chụm & kéo 2 ngón cảm ứng ở 60 FPS (0 setState trong pointermove!) + hit-testing Canvas
  function xuLyPointerDown(e: ReactPointerEvent<HTMLDivElement>) {
    if ((e.target as HTMLElement).closest('[data-bv3d-hud="true"]')) return;
    if (e.pointerType === 'mouse' && e.button !== 0 && e.button !== 1 && e.button !== 2) return;
    anPopover3DNgay();

    activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    // Nếu đang chạm 2 ngón → kích hoạt chế độ chụm phóng to/thu nhỏ + dịch khung (Pinch + 2-finger Pan)
    if (activePointersRef.current.size === 2) {
      velRef.current.yaw = 0;
      velRef.current.pitch = 0;
      velRef.current.panX = 0;
      velRef.current.panY = 0;
      dragRef.current = null;
      const pts = Array.from(activePointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const midX = (pts[0].x + pts[1].x) * 0.5;
      const midY = (pts[0].y + pts[1].y) * 0.5;
      pinchRef.current = {
        startDist: Math.max(10, dist),
        startMidX: midX,
        startMidY: midY,
        startZoom: targetAnimRef.current.zoom,
        startPanX: targetAnimRef.current.panX,
        startPanY: targetAnimRef.current.panY,
      };
      setCheDoKeo('pan');
      return;
    }

    const laCheDoBang2D = targetAnimRef.current.pitchDeg < 14;
    const isPanMode =
      e.button === 2 ||
      e.button === 1 ||
      (e.button === 0 && (e.shiftKey || laCheDoBang2D || cheDoChuotTrai === 'pan'));
    if (e.button === 1) e.preventDefault();
    velRef.current.yaw = 0;
    velRef.current.pitch = 0;
    velRef.current.panX = 0;
    velRef.current.panY = 0;
    dragRef.current = {
      active: true,
      dragging: false,
      mode: isPanMode ? 'pan' : 'orbit',
      pointerId: e.pointerId,
      button: e.button,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      lastY: e.clientY,
      lastTs: performance.now(),
      startYaw: targetAnimRef.current.yawDeg,
      startPitch: targetAnimRef.current.pitchDeg,
      startPanX: targetAnimRef.current.panX,
      startPanY: targetAnimRef.current.panY,
      velYaw: 0,
      velPitch: 0,
      velPanX: 0,
      velPanY: 0,
    };
  }

  function xuLyPointerMove(e: ReactPointerEvent<HTMLDivElement>) {
    if (activePointersRef.current.has(e.pointerId)) {
      activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    }

    // Xử lý chụm 2 ngón (Pinch-Zoom + 2-finger Pan)
    if (pinchRef.current && activePointersRef.current.size >= 2) {
      const pts = Array.from(activePointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const midX = (pts[0].x + pts[1].x) * 0.5;
      const midY = (pts[0].y + pts[1].y) * 0.5;
      const p = pinchRef.current;
      const nextZoom = clamp(p.startZoom * (dist / p.startDist), ZOOM_MIN, ZOOM_MAX);
      const rect = e.currentTarget.getBoundingClientRect();
      const sMx = p.startMidX - rect.left - rect.width * 0.5;
      const sMy = p.startMidY - rect.top - rect.height * 0.5;
      const ratio = nextZoom / Math.max(0.1, p.startZoom);
      const panAfterZoomX = sMx - (sMx - p.startPanX) * ratio + (midX - p.startMidX);
      const panAfterZoomY = sMy - (sMy - p.startPanY) * ratio + (midY - p.startMidY);
      const clampedPan = gioiHanPan(panAfterZoomX, panAfterZoomY, nextZoom, rect.width, rect.height);
      targetAnimRef.current.zoom = nextZoom;
      targetAnimRef.current.panX = clampedPan.panX;
      targetAnimRef.current.panY = clampedPan.panY;
      khoiChayVongLapMuot();
      return;
    }

    const d = dragRef.current;
    if (d && d.active && d.pointerId === e.pointerId) {
      const dx = e.clientX - d.startX;
      const dy = e.clientY - d.startY;
      if (!d.dragging && Math.hypot(dx, dy) > 4) {
        d.dragging = true;
        setCheDoKeo(d.mode);
        e.currentTarget.setPointerCapture(d.pointerId);
      }
      if (d.dragging) {
        const now = performance.now();
        const dt = Math.max(0.008, (now - d.lastTs) / 1000);
        if (d.mode === 'orbit') {
          const stepDx = e.clientX - d.lastX;
          const stepDy = e.clientY - d.lastY;
          const instYaw = clamp((-stepDx * 0.34) / dt, -260, 260);
          const instPitch = clamp((-stepDy * 0.25) / dt, -140, 140);
          d.velYaw = d.velYaw * 0.55 + instYaw * 0.45;
          d.velPitch = d.velPitch * 0.55 + instPitch * 0.45;
          targetAnimRef.current.yawDeg = d.startYaw - dx * 0.34;
          targetAnimRef.current.pitchDeg = clamp(d.startPitch - dy * 0.25, PITCH_MIN, PITCH_MAX);
        } else {
          const stepDx = e.clientX - d.lastX;
          const stepDy = e.clientY - d.lastY;
          const instPanX = clamp(stepDx / dt, -900, 900);
          const instPanY = clamp(stepDy / dt, -900, 900);
          d.velPanX = d.velPanX * 0.55 + instPanX * 0.45;
          d.velPanY = d.velPanY * 0.55 + instPanY * 0.45;
          const rect = e.currentTarget.getBoundingClientRect();
          const clampedPan = gioiHanPan(
            d.startPanX + dx,
            d.startPanY + dy,
            targetAnimRef.current.zoom,
            rect.width,
            rect.height,
          );
          targetAnimRef.current.panX = clampedPan.panX;
          targetAnimRef.current.panY = clampedPan.panY;
        }
        d.lastX = e.clientX;
        d.lastY = e.clientY;
        d.lastTs = now;
        khoiChayVongLapMuot();
        return;
      }
    }

    if ((e.target as HTMLElement).closest('[data-bv3d-hud="true"]')) return;
    const nowHover = performance.now();
    if (nowHover - lastHoverHitTsRef.current < 36) return;
    lastHoverHitTsRef.current = nowHover;

    const rect = e.currentTarget.getBoundingClientRect();
    const lx = e.clientX - rect.left;
    const ly = e.clientY - rect.top;

    if (capXem === 'toa-nha') {
      const hitNgoai = timIdTaiDiem(lx, ly, hitKhuNgoaiRef.current);
      if (hitNgoai) {
        if (khuNgoaiHoverMa !== hitNgoai.maKhoaPhong) {
          setKhuNgoaiHoverMa(hitNgoai.maKhoaPhong);
          const kp = khoaNgoaiList.find((k) => k.maKhoaPhong === hitNgoai.maKhoaPhong);
          if (kp) {
            moPopover3D(taoDuLieuPopoverKhoa(kp, 'Khu ngoài trời'));
          }
        }
        if (tangHoverThuTu !== null) setTangHoverThuTu(null);
      } else {
        if (khuNgoaiHoverMa !== null) setKhuNgoaiHoverMa(null);
        const hit = timIdTaiDiem(lx, ly, hitTangRef.current);
        const next = hit ? hit.thuTu : null;
        if (next !== tangHoverThuTu) {
          setTangHoverThuTu(next);
          if (next !== null) {
            const tg = danhSachTang.find((t) => t.thuTu === next);
            if (tg) {
              const locTang = tangNoiBatSet.size > 0 ? tomTatLocTheoTangMap.get(tg.thuTu) : null;
              moPopover3D(taoDuLieuPopoverTang(tg, locTang));
            }
          } else {
            datHenAnPopover3D();
          }
        } else if (next === null && khuNgoaiHoverMa !== null) {
          datHenAnPopover3D();
        }
      }
    } else if (capXem === 'san-tang') {
      const hit = timIdTaiDiem(lx, ly, hitKhoaRef.current);
      const next = hit ? hit.khoaId : null;
      if (next !== khoaHoverId) {
        setKhoaHoverId(next);
        if (next && tangDangChon) {
          const lk = vungLienKetTangDangChon.find((v) => v.id === next);
          if (lk) {
            moPopover3D({
              loai: 'khoa',
              khoaId: lk.id,
              khoaGocId: lk.khoaGoc.id,
              maKhoaPhong: lk.ma,
              tenKhoaPhong: lk.tenHienThi,
              viTriKhuVuc: `${tangDangChon.tenTang} · ${lk.viTriMoTa}`,
              tongMayTinh: lk.soMay,
              dangSuDung: lk.soMay,
              dangSuaChua: 0,
              huHong: 0,
              soPhong: 1,
              tomTatPhong: lk.tomTatPhong,
            });
          } else {
            const kp = tangDangChon.khoaList.find((k) => k.id === next);
            if (kp) {
              const slot = layViTriKhoaTrenSan3D(kp.maKhoaPhong, 0, tangDangChon.khoaList.length);
              const locKhoaTrenTang =
                maKhoaLocSet &&
                ((kp.maKhoaPhong === 'PCNTT' && tangDangChon.thuTu === 2) ||
                  (kp.maKhoaPhong === 'QTM' && tangDangChon.thuTu === 7))
                  ? tomTatLocTheoTangMap.get(tangDangChon.thuTu)
                  : null;
              moPopover3D(
                taoDuLieuPopoverKhoa(
                  kp,
                  `${tangDangChon.tenTang} · ${NHAN_KHU_VUC_DE_HIEU[slot.khuVuc]}`,
                  locKhoaTrenTang,
                ),
              );
            }
          }
        } else {
          datHenAnPopover3D();
        }
      }
    } else if (capXem === 'goc-phong') {
      const hit = timIdTaiDiem(lx, ly, hitMayRef.current);
      const next = hit ? hit.mayId : null;
      if (next !== mayHoverId) {
        setMayHoverId(next);
        if (next) {
          const ban = boTriPhong3D.danhSachBan.find((b) => b.may.id === next);
          if (ban) moPopover3D(taoDuLieuPopoverMay(ban));
        } else {
          datHenAnPopover3D();
        }
      }
    }
  }

  function xuLyPointerUp(e: ReactPointerEvent<HTMLDivElement>) {
    activePointersRef.current.delete(e.pointerId);
    if (pinchRef.current && activePointersRef.current.size < 2) {
      pinchRef.current = null;
      setCheDoKeo(null);
      return;
    }

    const d = dragRef.current;
    if (!d || d.pointerId !== e.pointerId) return;
    const wasDragging = d.dragging;
    const wasLeftClick = d.button === 0;
    if (wasDragging && e.currentTarget.hasPointerCapture(d.pointerId)) {
      e.currentTarget.releasePointerCapture(d.pointerId);
    }
    dragRef.current = null;
    setCheDoKeo(null);

    if (wasDragging) {
      if (d.mode === 'orbit') {
        if (performance.now() - d.lastTs < 100) {
          velRef.current.yaw = d.velYaw;
          velRef.current.pitch = d.velPitch;
          khoiChayVongLapMuot();
        }
        setGocNhinDangChon(targetAnimRef.current.pitchDeg < 14 ? 'bang' : null);
      } else if (performance.now() - d.lastTs < 100) {
        velRef.current.panX = d.velPanX * 0.65;
        velRef.current.panY = d.velPanY * 0.65;
        khoiChayVongLapMuot();
      }
      return;
    }

    if (!wasLeftClick) return;
    if ((e.target as HTMLElement).closest('[data-bv3d-hud="true"]')) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const lx = e.clientX - rect.left;
    const ly = e.clientY - rect.top;

    if (capXem === 'toa-nha') {
      const hitNgoai = timIdTaiDiem(lx, ly, hitKhuNgoaiRef.current);
      if (hitNgoai) {
        const kp = khoaNgoaiList.find((k) => k.maKhoaPhong === hitNgoai.maKhoaPhong);
        if (kp) vaoGocPhong(kp);
        return;
      }
      const hit = timIdTaiDiem(lx, ly, hitTangRef.current);
      if (hit) {
        if (
          (tangHieuLucThuTu !== null && hit.thuTu === tangHieuLucThuTu) ||
          (tangNoiBatSet.size > 0 && tangNoiBatSet.has(hit.thuTu))
        ) {
          vaoSanTang(hit.thuTu);
        } else {
          setTangThuTuChon(hit.thuTu);
        }
      } else if (tangThuTuChon !== null) {
        setTangThuTuChon(null);
      }
    } else if (capXem === 'san-tang' && tangDangChon) {
      const hit = timIdTaiDiem(lx, ly, hitKhoaRef.current);
      if (hit) {
        const lk = vungLienKetTangDangChon.find((v) => v.id === hit.khoaId);
        if (lk) {
          vaoGocPhong(lk.khoaGoc, lk.phongGocId, null, tangDangChon.thuTu);
          return;
        }
        const kp = tangDangChon.khoaList.find((k) => k.id === hit.khoaId);
        if (kp) vaoGocPhong(kp);
      }
    } else if (capXem === 'goc-phong') {
      const hit = timIdTaiDiem(lx, ly, hitMayRef.current);
      if (hit) chonMayTrongPhong(hit.mayId);
    }
  }

  // Nhấp đúp trên khoảng trống để phóng cận cảnh 165% về vị trí con trỏ hoặc thu về 100% giữa khung
  function xuLyDoubleClick(e: ReactMouseEvent<HTMLDivElement>) {
    if ((e.target as HTMLElement).closest('[data-bv3d-hud="true"]')) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const lx = e.clientX - rect.left;
    const ly = e.clientY - rect.top;

    // Không tranh chấp khi người dùng nhấp đúp lên đối tượng tầng / khu ngoài / khoa / máy
    if (
      capXem === 'toa-nha' &&
      (timIdTaiDiem(lx, ly, hitKhuNgoaiRef.current) || timIdTaiDiem(lx, ly, hitTangRef.current))
    ) {
      return;
    }
    if (capXem === 'san-tang' && timIdTaiDiem(lx, ly, hitKhoaRef.current)) return;
    if (capXem === 'goc-phong' && timIdTaiDiem(lx, ly, hitMayRef.current)) return;

    const tgt = targetAnimRef.current;
    if (tgt.zoom > 1.15 || tgt.zoom < 0.94 || Math.hypot(tgt.panX, tgt.panY) > 16) {
      datCameraDich({ zoom: 1, panX: 0, panY: 0 });
    } else {
      const z1 = 1.65;
      const mx = lx - rect.width * 0.5;
      const my = ly - rect.height * 0.5;
      const ratio = z1 / Math.max(0.1, tgt.zoom);
      datCameraDich({
        zoom: z1,
        panX: mx - (mx - tgt.panX) * ratio,
        panY: my - (my - tgt.panY) * ratio,
      });
    }
  }

  // Phím tắt toàn cục mượt mà cho Mô hình 3D (Esc lùi lớp, 1–4 đổi góc nhìn, R đặt lại, L ẩn/hiện nhãn, +/- thu phóng, [/] đổi tầng)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (laPhimTatBiChan(e)) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (dangNhapLieu(e.target) || coOverlayDangMo()) return;

      if (e.key === 'Escape') {
        if (moGoiYTim) {
          e.preventDefault();
          setMoGoiYTim(false);
          return;
        }
        if (popover3D) {
          e.preventDefault();
          anPopover3DNgay();
          return;
        }
        if (capXem === 'goc-phong') {
          e.preventDefault();
          if (tangThuTuChon !== null && tangThuTuChon >= 0) {
            vaoSanTang(tangThuTuChon);
          } else if (khoaDangChon && khoaDangChon.thuTuTang >= 0) {
            vaoSanTang(khoaDangChon.thuTuTang);
          } else {
            veToaNha();
          }
          return;
        }
        if (capXem === 'san-tang') {
          e.preventDefault();
          veToaNha();
          return;
        }
        if (capXem === 'toa-nha' && tangThuTuChon !== null) {
          e.preventDefault();
          setTangThuTuChon(null);
          return;
        }
        if (capXem === 'toa-nha' && khoaLoc3D) {
          e.preventDefault();
          xuLyChonKhoa3D('');
        }
        return;
      }

      // Không dùng phím số 1–3 toàn cục vì trang Khoa phòng dùng 1/2/3 để đổi tab Mô hình 3D / Sơ đồ cây / Danh sách
      if (e.key === 'l' || e.key === 'L') {
        e.preventDefault();
        setHienNhan((prev) => !prev);
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        setCheDoChuotTrai('orbit');
        datPresetGocNhin(gocNhinDangChon === 'bang' ? 'bang' : '3d');
      } else if (e.key === '[' && capXem === 'san-tang' && tangThuTuChon !== null) {
        const idx = danhSachTang.findIndex((t) => t.thuTu === tangThuTuChon);
        if (idx > 0) {
          e.preventDefault();
          vaoSanTang(danhSachTang[idx - 1].thuTu, { thayThe: true });
        }
      } else if (e.key === ']' && capXem === 'san-tang' && tangThuTuChon !== null) {
        const idx = danhSachTang.findIndex((t) => t.thuTu === tangThuTuChon);
        if (idx >= 0 && idx < danhSachTang.length - 1) {
          e.preventDefault();
          vaoSanTang(danhSachTang[idx + 1].thuTu, { thayThe: true });
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    anPopover3DNgay,
    capXem,
    danhSachTang,
    datPresetGocNhin,
    gocNhinDangChon,
    khoaDangChon,
    khoaLoc3D,
    moGoiYTim,
    popover3D,
    tangThuTuChon,
    vaoSanTang,
    veToaNha,
    xuLyChonKhoa3D,
  ]);

  // Phím tắt điều khiển camera chuyên nghiệp khi sân khấu được focus (mũi tên xoay/nghiêng, +/- zoom, R đặt lại, Esc đóng thẻ nhanh)
  function xuLyPhimTatSanKhau(e: ReactKeyboardEvent<HTMLElement>) {
    if (e.key === 'Escape') {
      if (popover3D) {
        e.preventDefault();
        anPopover3DNgay();
        return;
      }
      if (capXem === 'toa-nha' && tangThuTuChon !== null) {
        e.preventDefault();
        setTangThuTuChon(null);
        return;
      }
    }
    if (e.target !== e.currentTarget) return;
    const tgt = targetAnimRef.current;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      datCameraDich({ yawDeg: tgt.yawDeg - 22.5 }, { preset: null });
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      datCameraDich({ yawDeg: tgt.yawDeg + 22.5 }, { preset: null });
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      datCameraDich({ pitchDeg: tgt.pitchDeg - 10 }, { preset: null });
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      datCameraDich({ pitchDeg: tgt.pitchDeg + 10 }, { preset: null });
    } else if (e.key === '+' || e.key === '=') {
      e.preventDefault();
      datCameraDich({ zoom: Number((tgt.zoom * 1.18).toFixed(2)) });
    } else if (e.key === '-' || e.key === '_') {
      e.preventDefault();
      datCameraDich({ zoom: Number((tgt.zoom / 1.18).toFixed(2)) });
    } else if (e.key === 'r' || e.key === 'R' || e.key === '0') {
      e.preventDefault();
      setCheDoChuotTrai('orbit');
      datPresetGocNhin(gocNhinDangChon === 'bang' ? 'bang' : '3d');
    }
  }

  if (cayQuery.isLoading || khoaPhongQuery.isLoading) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-11 w-full" />
        <Skeleton className="h-[580px] w-full" />
      </div>
    );
  }

  if (cayQuery.isError || khoaPhongQuery.isError) {
    return (
      <ErrorState
        thongDiep="Không thể tải dữ liệu không gian tòa nhà bệnh viện."
        onThuLai={() => {
          void cayQuery.refetch();
          void khoaPhongQuery.refetch();
        }}
      />
    );
  }

  if (danhSachTang.length === 0) {
    return (
      <EmptyState
        tieuDe="Chưa có dữ liệu tầng và khoa phòng"
        moTa="Hãy bổ sung tầng và khoa phòng để hiển thị mô hình 3D bệnh viện."
      />
    );
  }

  const laManHinhRong = stageSize.width >= 560;
  const laKhoaNgoaiDangChon = Boolean(
    capXem === 'goc-phong' && khoaDangChon && MA_KHOA_NGOAI_TOA_NHA.has(khoaDangChon.maKhoaPhong),
  );
  const metaTangHienTai = laKhoaNgoaiDangChon
    ? MO_TA_TANG_3D[THU_TU_KHU_NGOAI]
    : tangDangChon
      ? MO_TA_TANG_3D[tangDangChon.thuTu]
      : null;
  const banVeCadHienTai = metaTangHienTai?.banVeCadUrl ?? null;

  const tangIdxHienTai =
    tangHieuLucThuTu !== null ? danhSachTang.findIndex((t) => t.thuTu === tangHieuLucThuTu) : -1;
  const tangDuoi = tangIdxHienTai > 0 ? danhSachTang[tangIdxHienTai - 1] : null;
  const tangTren =
    tangIdxHienTai >= 0 && tangIdxHienTai < danhSachTang.length - 1
      ? danhSachTang[tangIdxHienTai + 1]
      : null;

  const tongMayKhuNgoai = khoaNgoaiList.reduce((acc, k) => acc + k.tongMayTinh, 0);
  const tongMayToanVien =
    danhSachTang.reduce((acc, t) => acc + t.tongMayTinh, 0) + tongMayKhuNgoai;
  const dangDungToanVien =
    danhSachTang.reduce((acc, t) => acc + t.dangSuDung, 0) +
    khoaNgoaiList.reduce((acc, k) => acc + k.dangSuDung, 0);

  const coCanhBaoHienTai =
    capXem === 'goc-phong'
      ? boTriPhong3D.danhSachBan.some(
          (b) =>
            b.may.trangThai === TRANG_THAI_TAI_SAN.HU_HONG ||
            b.may.trangThai === TRANG_THAI_TAI_SAN.DANG_SUA_CHUA,
        )
      : tangDangChon
        ? tangDangChon.huHong > 0 || tangDangChon.dangSuaChua > 0
        : danhSachTang.some((t) => t.huHong > 0 || t.dangSuaChua > 0) ||
          khoaNgoaiList.some((k) => k.huHong > 0 || k.dangSuaChua > 0);
  const dangCheDoDiChuyen = gocNhinDangChon === 'bang' || cheDoChuotTrai === 'pan';

  return (
    <div className="space-y-3">
      {/* Dải điều hướng mảnh + tìm nhanh định vị 3D (không lặp tiêu đề trong sân khấu) */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <nav aria-label="Vị trí hiện tại trong mô hình 3D" className="flex flex-wrap items-center gap-1 text-xs sm:text-sm">
          <button
            type="button"
            onClick={veToaNha}
            className={cn(
              'inline-flex min-h-[32px] items-center gap-1.5 rounded-full px-3 py-1 font-medium transition-colors cursor-pointer',
              capXem === 'toa-nha'
                ? 'bg-[var(--primary-soft)] text-[var(--primary)]'
                : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]',
            )}
          >
            <Building2 className="h-3.5 w-3.5" />
            <span>Tòa nhà</span>
          </button>

          {capXem !== 'toa-nha' && laKhoaNgoaiDangChon ? (
            <>
              <ChevronRight className="h-3.5 w-3.5 text-[var(--text-muted)]" />
              <span className="inline-flex min-h-[32px] items-center rounded-full px-2.5 py-1 font-medium text-[var(--text-secondary)]">
                Khu ngoài
              </span>
            </>
          ) : capXem !== 'toa-nha' && tangDangChon ? (
            <>
              <ChevronRight className="h-3.5 w-3.5 text-[var(--text-muted)]" />
              <button
                type="button"
                onClick={() => vaoSanTang(tangDangChon.thuTu)}
                className={cn(
                  'inline-flex min-h-[32px] items-center rounded-full px-3 py-1 font-medium transition-colors cursor-pointer',
                  capXem === 'san-tang'
                    ? 'bg-[var(--primary-soft)] text-[var(--primary)]'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]',
                )}
              >
                {tangDangChon.tenTang}
              </button>
            </>
          ) : null}

          {capXem === 'goc-phong' && khoaDangChon ? (
            <>
              <ChevronRight className="h-3.5 w-3.5 text-[var(--text-muted)]" />
              <span className="inline-flex min-h-[32px] items-center gap-1.5 rounded-full bg-[var(--primary-soft)] px-3 py-1 font-semibold text-[var(--primary)]">
                <MapPin className="h-3.5 w-3.5" />
                <span className="max-w-[190px] truncate sm:max-w-[260px]">
                  {rutGonTenKhoa(khoaDangChon.tenKhoaPhong)}
                </span>
              </span>
            </>
          ) : null}

          {khoaLoc3D && khoaLoc3DResolved.tenKhoaHienThi ? (
            <button
              type="button"
              onClick={() => xuLyChonKhoa3D('')}
              aria-label={`Tắt lọc ${khoaLoc3DResolved.tenKhoaHienThi} để hiện lại toàn bộ mô hình 3D`}
              className="ml-1 inline-flex min-h-[30px] items-center gap-1.5 rounded-full bg-[var(--primary-solid)] px-2.5 py-0.5 text-xs font-semibold text-white shadow-sm transition-opacity hover:opacity-90 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-1"
            >
              <span className="max-w-[170px] truncate">
                Đang lọc: {rutGonTenKhoa(khoaLoc3DResolved.tenKhoaHienThi)}
              </span>
              <X className="h-3 w-3 shrink-0" aria-hidden="true" />
            </button>
          ) : null}
        </nav>

        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
          <MacSelect
            size="sm"
            align="end"
            ariaLabel="Lọc theo khoa trên mô hình 3D"
            value={khoaLoc3D}
            onChange={xuLyChonKhoa3D}
            searchPlaceholder="Tìm khoa, đơn vị..."
            className="w-full sm:w-auto sm:max-w-[235px]"
            options={tuyChonKhoa3D}
          />

          <div className="relative w-full sm:w-60">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]" />
          <Input
            data-phim-tat-tim-kiem="true"
            value={tuKhoaTim}
            onFocus={() => setMoGoiYTim(true)}
            onBlur={() => setTimeout(() => setMoGoiYTim(false), 180)}
            onChange={(e) => {
              setTuKhoaTim(e.target.value);
              setMoGoiYTim(true);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && tuKhoaTim.trim().length >= 1) {
                e.preventDefault();
                xuLyEnterOTimKiem();
                return;
              }
              if (e.key === 'Escape' && !tuKhoaTim && khoaLoc3D && capXem === 'toa-nha') {
                e.preventDefault();
                setMoGoiYTim(false);
                e.currentTarget.blur();
                xuLyChonKhoa3D('');
                return;
              }
              xuLyEscOTimKiem(e, tuKhoaTim, () => {
                setTuKhoaTim('');
                setMoGoiYTim(false);
              });
            }}
            placeholder="Tìm tầng, khoa, máy, IP..."
            aria-label="Tìm tầng, khoa phòng hoặc máy tính để định vị trên mô hình 3D"
            className="h-8 rounded-full pl-8 pr-7 text-xs"
          />
          {tuKhoaTim ? (
            <button
              type="button"
              aria-label="Xóa từ khóa định vị"
              onClick={() => setTuKhoaTim('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] after:absolute after:-inset-2 after:content-[''] md:after:hidden cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          ) : null}

          {moGoiYTim && tuKhoaTim.trim().length >= 1 ? (
            <div className="absolute left-0 right-0 top-[calc(100%+6px)] z-40 max-h-[370px] overflow-y-auto overscroll-contain rounded-[var(--radius-12)] border border-[var(--border)] bg-[var(--bg-surface)]/98 p-1.5 shadow-xl backdrop-blur-md sm:left-auto sm:w-80">
              {/* Nhóm 1: Tầng tòa nhà (VD: "tầng 1", "t1", "hầm") + hiển thị liền các khoa & Kiosk trên tầng */}
              {ketQuaTimNhanh.tang.length > 0 ? (
                <div className="mb-1.5 space-y-1">
                  <p className="px-2 pt-1 text-xs font-semibold text-[var(--text-muted)]">
                    Tầng tòa nhà
                  </p>
                  {ketQuaTimNhanh.tang.map((item, idx) => (
                    <div
                      key={item.tang.id}
                      className="rounded-[var(--radius-8)] bg-[var(--bg-subtle)]/55 p-1"
                    >
                      <button
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => chonTangTuTimKiem(item.tang.thuTu)}
                        className="flex w-full items-center justify-between gap-2 rounded-[var(--radius-6)] px-2 py-1.5 text-left text-xs transition-colors hover:bg-[var(--bg-subtle)] cursor-pointer"
                      >
                        <div className="flex min-w-0 items-center gap-2">
                          <span className="inline-flex min-w-[32px] justify-center rounded-md bg-[var(--primary-solid)] px-1.5 py-0.5 font-mono text-xs font-bold text-white">
                            {item.nhanNgan}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-[var(--text-primary)]">
                              {item.tang.tenTang}
                            </p>
                            <p className="truncate text-xs text-[var(--text-secondary)]">
                              {dinhDangSo(item.soMayHienThi)} máy · {item.tongDonVi} khu vực
                            </p>
                          </div>
                        </div>
                        <span className="shrink-0 rounded-full bg-[var(--primary-soft)] px-2 py-0.5 text-xs font-semibold text-[var(--primary)]">
                          {idx === 0 ? 'Mở tầng ↵' : 'Mở tầng'}
                        </span>
                      </button>

                      {/* Khi khớp rõ 1 tầng cụ thể, liệt kê liền danh sách khoa/Kiosk & số máy ngay trong ô tìm kiếm */}
                      {idx === 0 && item.donViPreview.length > 0 ? (
                        <div className="mt-1 flex flex-wrap gap-1 border-t border-[var(--border)]/60 px-1.5 pb-1 pt-1.5">
                          {item.donViPreview.map((dv) => (
                            <button
                              key={dv.id}
                              type="button"
                              onMouseDown={(e) => e.preventDefault()}
                              onClick={() => {
                                setMoGoiYTim(false);
                                setTuKhoaTim('');
                                setKhoaLoc3D('');
                                vaoGocPhong(dv.kp, dv.phongId, null, dv.tangNguon);
                              }}
                              className="inline-flex max-w-full items-center gap-1 rounded-full bg-[var(--bg-surface)] px-2 py-0.5 text-xs font-medium text-[var(--text-primary)] shadow-xs ring-1 ring-[var(--border)]/70 transition-[background-color,color,transform] duration-150 ease-[var(--ease-out)] hover:bg-[var(--primary-soft)] hover:text-[var(--primary)] active:scale-[0.97] cursor-pointer"
                            >
                              <span className="max-w-[128px] truncate">{dv.ten}</span>
                              <span className="font-mono text-xs font-semibold tabular-nums text-[var(--primary)]">
                                {dv.soMay}
                              </span>
                            </button>
                          ))}
                          {item.tongDonVi > item.donViPreview.length ? (
                            <button
                              type="button"
                              onMouseDown={(e) => e.preventDefault()}
                              onClick={() => chonTangTuTimKiem(item.tang.thuTu)}
                              className="inline-flex items-center rounded-full px-1.5 py-0.5 text-xs font-medium text-[var(--primary)] hover:underline cursor-pointer"
                            >
                              +{item.tongDonVi - item.donViPreview.length} khoa khác
                            </button>
                          ) : null}
                        </div>
                      ) : null}
                    </div>
                  ))}
                </div>
              ) : null}

              {/* Nhóm 2: Khoa / Phòng — bấm hoặc Enter sẽ ẩn các khoa khác & lọc nổi bật riêng trên mô hình 3D */}
              {ketQuaTimNhanh.khoa.length > 0 ? (
                <div className="mb-1.5 space-y-0.5">
                  <p className="px-2 pt-1 text-xs font-semibold text-[var(--text-muted)]">
                    Khoa / Phòng · Lọc riêng trên 3D
                  </p>
                  {ketQuaTimNhanh.khoa.map((k, idx) => (
                    <button
                      key={k.value}
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => chonKhoaTuTimKiem(k.value)}
                      className="flex w-full items-center justify-between gap-2 rounded-[var(--radius-8)] px-2.5 py-2 text-left text-xs transition-colors hover:bg-[var(--bg-subtle)] cursor-pointer"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-[var(--text-primary)]">
                          {k.tenHienThi}
                        </p>
                        <p className="truncate text-xs text-[var(--text-secondary)]">
                          {k.tomTatTang} ·{' '}
                          <span className="font-semibold tabular-nums text-[var(--primary)]">
                            {dinhDangSo(k.tongMay)} máy
                          </span>
                        </p>
                      </div>
                      <span className="shrink-0 rounded-full bg-[var(--primary-solid)] px-2 py-0.5 text-xs font-semibold text-white">
                        {ketQuaTimNhanh.tang.length === 0 && idx === 0 ? 'Lọc 3D ↵' : 'Lọc 3D'}
                      </span>
                    </button>
                  ))}
                </div>
              ) : null}

              {/* Nhóm 3: Máy tính cụ thể (gọi API khi từ khóa >= 2 ký tự) */}
              {tuKhoaDebounce.length >= 2 ? (
                timKiemQuery.isLoading ? (
                  <p className="px-2.5 py-2 text-xs text-[var(--text-muted)]">
                    Đang tìm vị trí máy...
                  </p>
                ) : (timKiemQuery.data?.danhSach ?? []).length > 0 ? (
                  <div className="space-y-0.5">
                    <p className="px-2 pt-1 text-xs font-semibold text-[var(--text-muted)]">
                      Máy tính cụ thể
                    </p>
                    {(timKiemQuery.data?.danhSach ?? []).map((may) => {
                      const kpMay = tatCaKhoa.find((k) => k.id === may.khoaPhongId);
                      const tenLower = may.tenMay.toLowerCase();
                      const nhanTangMay =
                        kpMay?.maKhoaPhong === 'PCNTT' &&
                        (tenLower.includes('bốc số') || tenLower.includes('thông tin'))
                          ? 'T1'
                          : kpMay?.maKhoaPhong === 'QTM' &&
                              (tenLower.includes('tầng 1') ||
                                tenLower.includes('tiếp nhận') ||
                                (may.tenPhong ?? '').toLowerCase().includes('tầng 1'))
                            ? 'T1'
                            : kpMay
                              ? dinhDangNhanTangNgan(kpMay.thuTuTang)
                              : null;
                      return (
                        <button
                          key={may.id}
                          type="button"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => nhayToiMayTuTimKiem(may)}
                          className="flex w-full items-center justify-between gap-2 rounded-[var(--radius-8)] px-2.5 py-2 text-left text-xs transition-colors hover:bg-[var(--bg-subtle)] cursor-pointer"
                        >
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-[var(--text-primary)]">
                              {boGhiChuNgoac(may.tenMay)}{' '}
                              <span className="font-mono font-normal text-[var(--primary)]">
                                {may.maTaiSan}
                              </span>
                            </p>
                            <p className="flex items-center gap-1.5 truncate text-xs text-[var(--text-secondary)]">
                              {nhanTangMay ? (
                                <span className="inline-flex shrink-0 rounded bg-[var(--bg-subtle)] px-1 font-mono text-xs font-semibold text-[var(--primary)]">
                                  {nhanTangMay}
                                </span>
                              ) : null}
                              <span className="truncate">{boGhiChuNgoac(may.tenKhoaPhong)}</span>
                            </p>
                          </div>
                          <span className="shrink-0 rounded-full bg-[var(--primary-soft)] px-2 py-0.5 text-xs font-semibold text-[var(--primary)]">
                            Đi tới
                          </span>
                        </button>
                      );
                    })}
                  </div>
                ) : ketQuaTimNhanh.tang.length === 0 && ketQuaTimNhanh.khoa.length === 0 ? (
                  <p className="px-2.5 py-2 text-xs text-[var(--text-muted)]">
                    Không thấy tầng, khoa hay máy khớp &ldquo;{tuKhoaDebounce}&rdquo;.
                  </p>
                ) : null
              ) : ketQuaTimNhanh.tang.length === 0 && ketQuaTimNhanh.khoa.length === 0 ? (
                <p className="px-2.5 py-2 text-xs text-[var(--text-muted)]">
                  Gõ tên tầng (VD: tầng 1, hầm), tên khoa (VD: CNTT) hoặc tên máy...
                </p>
              ) : null}
            </div>
          ) : null}
          </div>
        </div>
      </div>

      {/* Bố cục chính: Sân khấu kiến trúc 3D tối đa diện tích (trái) + Thanh quản lý gọn 296px (phải) */}
      <div className="grid grid-cols-1 gap-3.5 xl:grid-cols-[minmax(0,1fr)_296px]">
        {/* SÂN KHẤU KIẾN TRÚC 3D RETINA 60 FPS */}
        <section
          ref={setStageNode}
          tabIndex={0}
          onKeyDown={xuLyPhimTatSanKhau}
          onPointerDown={xuLyPointerDown}
          onPointerMove={xuLyPointerMove}
          onPointerUp={xuLyPointerUp}
          onPointerCancel={xuLyPointerUp}
          onDoubleClick={xuLyDoubleClick}
          onContextMenu={(e) => {
            if (!(e.target as HTMLElement).closest('[data-bv3d-hud="true"]')) {
              e.preventDefault();
            }
          }}
          onPointerLeave={() => {
            if (!cheDoKeo) {
              setTangHoverThuTu(null);
              setKhuNgoaiHoverMa(null);
              setKhoaHoverId(null);
              setMayHoverId(null);
              datHenAnPopover3D();
            }
          }}
          aria-label="Sân khấu mô hình kiến trúc 3D bệnh viện — Kéo chuột trái để xoay 360 độ, cuộn chuột để phóng to thu nhỏ, kéo chuột phải để di chuyển khung hình"
          className={cn(
            'bv3d-stage relative flex min-h-[440px] sm:min-h-[660px] flex-col items-center justify-center overflow-hidden rounded-[var(--radius-12)] select-none touch-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-[var(--primary)]/45',
            cheDoKeo === 'pan' || cheDoKeo === 'orbit'
              ? 'cursor-grabbing'
              : tangHoverThuTu !== null || khuNgoaiHoverMa !== null || khoaHoverId !== null || mayHoverId !== null
                ? 'cursor-pointer'
                : dangCheDoDiChuyen
                  ? 'cursor-move'
                  : 'cursor-grab',
          )}
        >
          {/* Canvas 3D thống nhất cho cả 3 cấp độ (Retina tới 3× DPI) */}
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full"
          />

          {/* Điều khiển nổi góc trên: chuyển tầng nhanh (Cấp 2), tab phòng (Cấp 3) và chế độ hiển thị + ẩn/hiện nhãn */}
          <div
            data-bv3d-hud="true"
            className="pointer-events-none absolute inset-x-3 top-3 z-20 flex flex-nowrap items-start justify-between gap-2 sm:inset-x-4 sm:top-4"
          >
            <div className="min-w-0 flex-1">
              {capXem === 'goc-phong' && danhSachPhongTrongKhoa.length > 1 ? (
                <div
                  role="group"
                  aria-label="Chọn phòng trong khoa"
                  className="pointer-events-auto flex max-w-full flex-wrap gap-1.5"
                >
                  {danhSachPhongTrongKhoa.map((p) => {
                    const active = phongHieuLuc?.id === p.id;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => chonPhongTrongKhoa(p.id)}
                        className={cn(
                          'inline-flex h-8 max-w-[190px] items-center truncate rounded-full px-3 text-xs font-medium transition-[background-color,color,transform] duration-150 active:scale-[0.97] cursor-pointer sm:max-w-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] motion-reduce:active:scale-100',
                          active
                            ? 'bg-[var(--primary-solid)] font-semibold text-white shadow-sm'
                            : 'bg-[var(--bg-surface)]/95 text-[var(--text-secondary)] shadow-md ring-1 ring-[var(--border)]/65 hover:text-[var(--text-primary)]',
                        )}
                      >
                        {boGhiChuNgoac(p.tenPhong)} · {p.mayTinh.length}
                      </button>
                    );
                  })}
                </div>
              ) : null}
            </div>

            {/* Góc trên phải: Ẩn/Hiện nhãn (L) + Tổng thể / Tách tầng (Cấp 1) hoặc Bản vẽ (Cấp 2 & 3) */}
            <div className="pointer-events-auto inline-flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                aria-pressed={hienNhan}
                aria-label={hienNhan ? 'Ẩn các nhãn vị trí trên mô hình 3D' : 'Hiện các nhãn vị trí trên mô hình 3D'}
                title={hienNhan ? 'Ẩn nhãn để ngắm mô hình thoáng (L)' : 'Hiện lại nhãn vị trí (L)'}
                onClick={() => setHienNhan((prev) => !prev)}
                className={cn(
                  'inline-flex h-11 md:h-9 items-center gap-1.5 whitespace-nowrap rounded-full bg-[var(--bg-surface)]/95 px-3 text-xs font-medium shadow-md ring-1 ring-[var(--border)]/70 transition-[background-color,color,transform] duration-150 hover:bg-[var(--bg-surface)] active:scale-[0.97] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] motion-reduce:active:scale-100',
                  hienNhan
                    ? 'text-[var(--text-primary)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]',
                )}
              >
                {hienNhan ? (
                  <Eye className="h-3.5 w-3.5 text-[var(--primary)]" aria-hidden="true" />
                ) : (
                  <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span className="hidden sm:inline">Nhãn</span>
              </button>

              {capXem === 'toa-nha' && tangNoiBatSet.size > 0 ? (
                <button
                  type="button"
                  onClick={() => xuLyChonKhoa3D('')}
                  aria-label="Thoát chế độ lọc vị trí để hiện lại toàn bộ tòa nhà 3D"
                  className="inline-flex h-11 md:h-9 items-center gap-1.5 whitespace-nowrap rounded-full bg-[var(--primary-solid)] px-3.5 text-xs font-semibold text-[var(--text-on-primary)] shadow-md transition-[opacity,transform] duration-150 hover:opacity-92 active:scale-[0.97] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-1 motion-reduce:active:scale-100"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Hiện toàn bộ</span>
                </button>
              ) : capXem === 'toa-nha' ? (
                <div
                  role="group"
                  aria-label="Chế độ hiển thị tòa nhà"
                  className="inline-flex items-center gap-1"
                >
                  <button
                    type="button"
                    aria-pressed={cheDoXepTang === 'khoi-that'}
                    onClick={() => setCheDoXepTang('khoi-that')}
                    className={cn(
                      'mac-btn-glass-press inline-flex h-11 md:h-9 items-center gap-1.5 rounded-l-[22px] md:rounded-l-[18px] rounded-r-[7px] pl-3.5 pr-3 text-xs shadow-[var(--shadow-card)] transition-[background-color,color,transform] duration-150 cursor-pointer focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]',
                      cheDoXepTang === 'khoi-that'
                        ? 'bg-[var(--primary-solid)] font-semibold text-[var(--text-on-primary)]'
                        : 'bg-[var(--bg-surface)]/95 font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface-elevated)] hover:text-[var(--text-primary)]',
                    )}
                  >
                    <Boxes className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Tổng thể</span>
                  </button>
                  <button
                    type="button"
                    aria-pressed={cheDoXepTang === 'tach-tang'}
                    onClick={() => {
                      setCheDoXepTang('tach-tang');
                      if (targetAnimRef.current.pitchDeg < 22) {
                        datPresetGocNhin('3d');
                      }
                    }}
                    className={cn(
                      'mac-btn-glass-press inline-flex h-11 md:h-9 items-center gap-1.5 rounded-l-[7px] rounded-r-[22px] md:rounded-r-[18px] pl-3 pr-3.5 text-xs shadow-[var(--shadow-card)] transition-[background-color,color,transform] duration-150 cursor-pointer focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]',
                      cheDoXepTang === 'tach-tang'
                        ? 'bg-[var(--primary-solid)] font-semibold text-[var(--text-on-primary)]'
                        : 'bg-[var(--bg-surface)]/95 font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface-elevated)] hover:text-[var(--text-primary)]',
                    )}
                  >
                    <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Tách tầng</span>
                  </button>
                </div>
              ) : banVeCadHienTai ? (
                <button
                  type="button"
                  title="Xem bản vẽ mặt bằng gốc"
                  onClick={() => setMoBanVeLon(true)}
                  className="inline-flex h-11 md:h-9 items-center gap-1.5 rounded-full bg-[var(--bg-surface)]/95 px-3.5 text-xs font-medium text-[var(--text-primary)] shadow-md ring-1 ring-[var(--border)]/70 transition-[background-color,color,transform] duration-150 hover:bg-[var(--bg-surface)] active:scale-[0.97] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] motion-reduce:active:scale-100"
                >
                  <MapPlan className="h-3.5 w-3.5 text-[var(--primary)]" />
                  <span>Bản vẽ</span>
                </button>
              ) : null}
            </div>
          </div>

          {/* LỚP NHÃN 1:1 CẤP 1 (10 TẦNG — CẬP NHẬT TRỰC TIẾP QUA TRANSFORM Ở 60 FPS) */}
          {capXem === 'toa-nha' ? (
            <div
              data-bv3d-hud="true"
              className={cn(
                'pointer-events-none absolute inset-0 z-15 overflow-hidden transition-opacity duration-200 motion-reduce:transition-none',
                hienNhan ? 'opacity-100' : 'invisible opacity-0',
              )}
            >
              <svg aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full">
                {danhSachTang.map((tang) => {
                  const key = `t-${tang.thuTu}`;
                  const laDangChon =
                    tang.thuTu === tangHieuLucThuTu || tangNoiBatSet.has(tang.thuTu);
                  const laDangHover = tang.thuTu === tangHoverThuTu;
                  return (
                    <g key={tang.id}>
                      <polyline
                        ref={(el) => {
                          if (el) lineElMapRef.current.set(key, el);
                          else lineElMapRef.current.delete(key);
                        }}
                        fill="none"
                        stroke={laDangChon || laDangHover ? 'var(--primary)' : 'var(--border-strong)'}
                        strokeWidth={laDangChon ? 1.8 : 1}
                        strokeDasharray={laDangChon ? undefined : '2 2'}
                      />
                      <circle
                        ref={(el) => {
                          if (el) dotElMapRef.current.set(key, el);
                          else dotElMapRef.current.delete(key);
                        }}
                        r={laDangChon ? 3.2 : 2}
                        fill={laDangChon || laDangHover ? 'var(--primary)' : 'var(--text-muted)'}
                      />
                    </g>
                  );
                })}
                {khoaNgoaiList.map((kp) => {
                  const key = `ngoai-${kp.maKhoaPhong}`;
                  const laHover =
                    khuNgoaiHoverMa === kp.maKhoaPhong || tangNoiBatSet.has(THU_TU_KHU_NGOAI);
                  return (
                    <g key={kp.id}>
                      <polyline
                        ref={(el) => {
                          if (el) lineElMapRef.current.set(key, el);
                          else lineElMapRef.current.delete(key);
                        }}
                        fill="none"
                        stroke={laHover ? 'var(--primary)' : 'var(--border-strong)'}
                        strokeWidth={laHover ? 1.5 : 1}
                        strokeDasharray={laHover ? undefined : '2 2'}
                      />
                      <circle
                        ref={(el) => {
                          if (el) dotElMapRef.current.set(key, el);
                          else dotElMapRef.current.delete(key);
                        }}
                        r={laHover ? 2.8 : 2.2}
                        fill={laHover ? 'var(--primary)' : layMauTrangThaiDonVi(kp)}
                      />
                    </g>
                  );
                })}
              </svg>

              {khoaNgoaiList.map((kp) => {
                const key = `ngoai-${kp.maKhoaPhong}`;
                const laHover = khuNgoaiHoverMa === kp.maKhoaPhong;
                const laNoiBatNgoai = tangNoiBatSet.has(THU_TU_KHU_NGOAI);
                const laAnBoiLoc = tangNoiBatSet.size > 0 && !laNoiBatNgoai;
                return (
                  <button
                    key={kp.id}
                    ref={(el) => {
                      if (el) pinElMapRef.current.set(key, el);
                      else pinElMapRef.current.delete(key);
                    }}
                    type="button"
                    tabIndex={laAnBoiLoc ? -1 : 0}
                    aria-hidden={laAnBoiLoc}
                    aria-label={`Mở góc phòng 3D ${kp.tenKhoaPhong}`}
                    onMouseEnter={() => {
                      if (laAnBoiLoc) return;
                      setKhuNgoaiHoverMa(kp.maKhoaPhong);
                      moPopover3D(taoDuLieuPopoverKhoa(kp, 'Khu ngoài trời'));
                    }}
                    onMouseLeave={() => {
                      setKhuNgoaiHoverMa(null);
                      datHenAnPopover3D();
                    }}
                    onFocus={() => {
                      if (laAnBoiLoc) return;
                      setKhuNgoaiHoverMa(kp.maKhoaPhong);
                      moPopover3D(taoDuLieuPopoverKhoa(kp, 'Khu ngoài trời'), true);
                    }}
                    onBlur={() => {
                      setKhuNgoaiHoverMa(null);
                      datHenAnPopover3D();
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (laAnBoiLoc) return;
                      vaoGocPhong(kp);
                    }}
                    className={cn(
                      'pointer-events-auto absolute left-0 top-0 flex h-[26px] items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 text-xs leading-none shadow-md transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]',
                      laHover || laNoiBatNgoai
                        ? 'z-20 bg-[var(--primary-solid)] text-white'
                        : 'z-15 bg-[var(--bg-surface)] text-[var(--text-primary)]',
                    )}
                  >
                    <span
                      className="h-1.5 w-1.5 shrink-0 rounded-full"
                      style={{
                        backgroundColor: laHover || laNoiBatNgoai ? '#ffffff' : layMauTrangThaiDonVi(kp),
                      }}
                    />
                    <span className="font-semibold">{rutGonTenKhoa(kp.tenKhoaPhong)}</span>
                    <span
                      className={cn(
                        'inline-flex h-[18px] items-center rounded-full px-1.5 text-xs font-semibold tabular-nums',
                        laHover || laNoiBatNgoai ? 'bg-white/22 text-white' : 'bg-[var(--bg-subtle)] text-[var(--text-primary)]',
                      )}
                    >
                      {kp.tongMayTinh}
                    </span>
                  </button>
                );
              })}

              {danhSachTang.map((tang) => {
                const key = `t-${tang.thuTu}`;
                const laNoiBatKhoa = tangNoiBatSet.has(tang.thuTu);
                const laAnBoiLoc = tangNoiBatSet.size > 0 && !laNoiBatKhoa;
                const laDangChon = tang.thuTu === tangHieuLucThuTu || laNoiBatKhoa;
                const laDangHover = tang.thuTu === tangHoverThuTu && !laDangChon;
                const tomTatLoc = laNoiBatKhoa ? tomTatLocTheoTangMap.get(tang.thuTu) : undefined;
                const meta = MO_TA_TANG_3D[tang.thuTu];
                const coCanhBao = tang.huHong > 0 || tang.dangSuaChua > 0;
                const soMayHienThi = tomTatLoc ? tomTatLoc.soMay : tang.tongMayTinh;
                return (
                  <button
                    key={tang.id}
                    ref={(el) => {
                      if (el) pinElMapRef.current.set(key, el);
                      else pinElMapRef.current.delete(key);
                    }}
                    type="button"
                    tabIndex={laAnBoiLoc ? -1 : 0}
                    aria-hidden={laAnBoiLoc}
                    onMouseEnter={() => {
                      if (laAnBoiLoc) return;
                      setTangHoverThuTu(tang.thuTu);
                      moPopover3D(taoDuLieuPopoverTang(tang, tomTatLoc));
                    }}
                    onMouseLeave={() => {
                      setTangHoverThuTu(null);
                      datHenAnPopover3D();
                    }}
                    onFocus={() => {
                      if (laAnBoiLoc) return;
                      setTangHoverThuTu(tang.thuTu);
                      moPopover3D(taoDuLieuPopoverTang(tang, tomTatLoc), true);
                    }}
                    onBlur={() => {
                      setTangHoverThuTu(null);
                      datHenAnPopover3D();
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (laAnBoiLoc) return;
                      if (tangHieuLucThuTu === tang.thuTu || laNoiBatKhoa) vaoSanTang(tang.thuTu);
                      else setTangThuTuChon(tang.thuTu);
                    }}
                    className={cn(
                      'pointer-events-auto absolute left-0 top-0 flex h-[26px] items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 text-xs leading-none shadow-md transition-[background-color,color,opacity] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]',
                      laDangChon
                        ? 'z-20 bg-[var(--primary-solid)] text-white'
                        : laDangHover
                          ? 'z-10 bg-[var(--bg-subtle)] text-[var(--text-primary)]'
                          : 'bg-[var(--bg-surface)] text-[var(--text-primary)]',
                    )}
                  >
                    <span className="font-bold">{meta?.nhanNgan ?? `T${tang.thuTu}`}</span>
                    {laManHinhRong ? (
                      <span
                        className={cn(
                          'truncate text-xs font-medium',
                          tomTatLoc ? 'max-w-[152px]' : 'max-w-[126px]',
                          laDangChon ? 'text-white' : 'text-[var(--text-secondary)]',
                        )}
                      >
                        {tomTatLoc ? tomTatLoc.nhanCalloutLoc : (meta?.nhanCallout ?? tang.tenTang)}
                      </span>
                    ) : null}
                    <span
                      className={cn(
                        'inline-flex h-[18px] items-center gap-1 rounded-full px-1.5 text-xs font-semibold tabular-nums',
                        laDangChon
                          ? 'bg-white/22 text-white'
                          : 'bg-[var(--bg-subtle)] text-[var(--text-primary)]',
                      )}
                    >
                      <span
                        className="h-1.5 w-1.5 rounded-full"
                        style={{
                          backgroundColor: laDangChon
                            ? '#ffffff'
                            : soMayHienThi === 0
                              ? '#94a3b8'
                              : coCanhBao
                                ? tang.huHong > 0
                                  ? '#f43f5e'
                                  : '#f59e0b'
                                : '#10b981',
                        }}
                      />
                      {soMayHienThi}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : null}

          {/* LỚP NHÃN 1:1 CẤP 2 (KHOA PHÒNG — CẬP NHẬT TRỰC TIẾP QUA TRANSFORM Ở 60 FPS) */}
          {capXem === 'san-tang' && tangDangChon ? (
            <div
              data-bv3d-hud="true"
              className={cn(
                'pointer-events-none absolute inset-0 z-15 overflow-hidden transition-opacity duration-200 motion-reduce:transition-none',
                hienNhan ? 'opacity-100' : 'invisible opacity-0',
              )}
            >
              <svg aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full">
                {tangDangChon.khoaList
                  .filter((khoa) => !maKhoaLocSet || maKhoaLocSet.has(khoa.maKhoaPhong))
                  .map((khoa) => {
                    const key = `k-${khoa.id}`;
                    const isHover = khoaHoverId === khoa.id;
                    return (
                      <g key={khoa.id}>
                        <polyline
                          ref={(el) => {
                            if (el) lineElMapRef.current.set(key, el);
                            else lineElMapRef.current.delete(key);
                          }}
                          fill="none"
                          stroke={isHover ? 'var(--primary)' : 'var(--border-strong)'}
                          strokeWidth={isHover ? 1.6 : 1.2}
                          strokeOpacity={isHover ? 1 : 0.72}
                          strokeDasharray="3 2.5"
                          style={{ opacity: 0 }}
                        />
                        <circle
                          ref={(el) => {
                            if (el) dotElMapRef.current.set(key, el);
                            else dotElMapRef.current.delete(key);
                          }}
                          r={isHover ? 3 : 2.3}
                          fill={isHover ? 'var(--primary)' : 'var(--text-muted)'}
                          style={{ opacity: 0 }}
                        />
                      </g>
                    );
                  })}
                {vungLienKetTangDangChon
                  .filter(
                    (lk) =>
                      !maKhoaLocSet ||
                      maKhoaLocSet.has(lk.ma) ||
                      maKhoaLocSet.has(lk.khoaGoc.maKhoaPhong),
                  )
                  .map((lk) => {
                    const key = `k-${lk.id}`;
                    const isHover = khoaHoverId === lk.id;
                    return (
                      <g key={lk.id}>
                        <polyline
                          ref={(el) => {
                            if (el) lineElMapRef.current.set(key, el);
                            else lineElMapRef.current.delete(key);
                          }}
                          fill="none"
                          stroke={isHover ? 'var(--primary)' : 'var(--border-strong)'}
                          strokeWidth={isHover ? 1.6 : 1.2}
                          strokeOpacity={isHover ? 1 : 0.72}
                          strokeDasharray="3 2.5"
                          style={{ opacity: 0 }}
                        />
                        <circle
                          ref={(el) => {
                            if (el) dotElMapRef.current.set(key, el);
                            else dotElMapRef.current.delete(key);
                          }}
                          r={isHover ? 3 : 2.3}
                          fill={isHover ? 'var(--primary)' : '#d97706'}
                          style={{ opacity: 0 }}
                        />
                      </g>
                    );
                  })}
              </svg>

              {tangDangChon.khoaList
                .filter((khoa) => !maKhoaLocSet || maKhoaLocSet.has(khoa.maKhoaPhong))
                .map((khoa, idx) => {
                const key = `k-${khoa.id}`;
                const isHover = khoaHoverId === khoa.id;
                const laDangCachLy = Boolean(maKhoaLocSet);
                const coCanhBao = khoa.huHong > 0 || khoa.dangSuaChua > 0;
                const dungMaGoc = !laManHinhRong;
                const laTangDong = !laDangCachLy && tangDangChon.khoaList.length >= 12;
                // Giữ nguyên nhãn cố định khi hover để không đổi chiều rộng pill, tránh xô lệch & giật bố cục (tên đầy đủ hiện ở thẻ góc trên trái)
                const nhanHien = dungMaGoc
                  ? khoa.maKhoaPhong
                  : laTangDong
                    ? (NHAN_NGAN_TANG_DONG[khoa.maKhoaPhong] ?? rutGonTenKhoa(khoa.tenKhoaPhong))
                    : rutGonTenKhoa(khoa.tenKhoaPhong);
                const soMayPill =
                  laDangCachLy &&
                  ((khoa.maKhoaPhong === 'PCNTT' && tangDangChon.thuTu === 2) ||
                    (khoa.maKhoaPhong === 'QTM' && tangDangChon.thuTu === 7))
                    ? (tomTatLocTheoTangMap.get(tangDangChon.thuTu)?.soMay ?? khoa.tongMayTinh)
                    : khoa.tongMayTinh;
                const slot = layViTriKhoaTrenSan3D(
                  khoa.maKhoaPhong,
                  idx,
                  tangDangChon.khoaList.length,
                );
                const viTriKhuVuc = `${tangDangChon.tenTang} · ${NHAN_KHU_VUC_DE_HIEU[slot.khuVuc]}`;
                return (
                  <button
                    key={khoa.id}
                    ref={(el) => {
                      if (el) pinElMapRef.current.set(key, el);
                      else pinElMapRef.current.delete(key);
                    }}
                    type="button"
                    onMouseEnter={() => {
                      setKhoaHoverId(khoa.id);
                      const locKhoaTrenTang =
                        laDangCachLy &&
                        ((khoa.maKhoaPhong === 'PCNTT' && tangDangChon.thuTu === 2) ||
                          (khoa.maKhoaPhong === 'QTM' && tangDangChon.thuTu === 7))
                          ? tomTatLocTheoTangMap.get(tangDangChon.thuTu)
                          : null;
                      moPopover3D(taoDuLieuPopoverKhoa(khoa, viTriKhuVuc, locKhoaTrenTang));
                    }}
                    onMouseLeave={() => {
                      setKhoaHoverId(null);
                      datHenAnPopover3D();
                    }}
                    onFocus={() => {
                      setKhoaHoverId(khoa.id);
                      const locKhoaTrenTang =
                        laDangCachLy &&
                        ((khoa.maKhoaPhong === 'PCNTT' && tangDangChon.thuTu === 2) ||
                          (khoa.maKhoaPhong === 'QTM' && tangDangChon.thuTu === 7))
                          ? tomTatLocTheoTangMap.get(tangDangChon.thuTu)
                          : null;
                      moPopover3D(taoDuLieuPopoverKhoa(khoa, viTriKhuVuc, locKhoaTrenTang), true);
                    }}
                    onBlur={() => {
                      setKhoaHoverId(null);
                      datHenAnPopover3D();
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      vaoGocPhong(khoa);
                    }}
                    aria-label={`Mở góc phòng 3D của ${khoa.tenKhoaPhong} (${soMayPill} máy)`}
                    className={cn(
                      'pointer-events-auto absolute left-0 top-0 flex h-[26px] items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 text-xs font-semibold leading-none shadow-md transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]',
                      isHover || laDangCachLy
                        ? 'z-30 bg-[var(--primary-solid)] text-white'
                        : 'z-10 bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]',
                    )}
                  >
                    <span
                      className="h-1.5 w-1.5 shrink-0 rounded-full"
                      style={{
                        backgroundColor:
                          isHover || laDangCachLy
                            ? '#ffffff'
                            : coCanhBao
                              ? khoa.huHong > 0
                                ? '#f43f5e'
                                : '#f59e0b'
                              : '#10b981',
                      }}
                    />
                    <span
                      className={cn(
                        'truncate',
                        laDangCachLy || tangDangChon.khoaList.length <= 4
                          ? 'max-w-[235px]'
                          : 'max-w-[144px]',
                      )}
                    >
                      {nhanHien}
                    </span>
                    <span
                      className={cn(
                        'rounded-full px-1.5 py-0 text-xs font-semibold tabular-nums',
                        isHover || laDangCachLy
                          ? 'bg-white/22 text-white'
                          : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)]',
                      )}
                    >
                      {soMayPill}
                    </span>
                  </button>
                );
              })}

              {vungLienKetTangDangChon
                .filter(
                  (lk) =>
                    !maKhoaLocSet ||
                    maKhoaLocSet.has(lk.ma) ||
                    maKhoaLocSet.has(lk.khoaGoc.maKhoaPhong),
                )
                .map((lk) => {
                const key = `k-${lk.id}`;
                const isHover = khoaHoverId === lk.id;
                const laDangCachLy = Boolean(maKhoaLocSet);
                const popoverLk: DuLieuPopover3D = {
                  loai: 'khoa',
                  khoaId: lk.id,
                  khoaGocId: lk.khoaGoc.id,
                  maKhoaPhong: lk.ma,
                  tenKhoaPhong: lk.tenHienThi,
                  viTriKhuVuc: `${tangDangChon.tenTang} · ${lk.viTriMoTa}`,
                  tongMayTinh: lk.soMay,
                  dangSuDung: lk.soMay,
                  dangSuaChua: 0,
                  huHong: 0,
                  soPhong: 1,
                  tomTatPhong: lk.tomTatPhong,
                };
                return (
                  <button
                    key={lk.id}
                    ref={(el) => {
                      if (el) pinElMapRef.current.set(key, el);
                      else pinElMapRef.current.delete(key);
                    }}
                    type="button"
                    onMouseEnter={() => {
                      setKhoaHoverId(lk.id);
                      moPopover3D(popoverLk);
                    }}
                    onMouseLeave={() => {
                      setKhoaHoverId(null);
                      datHenAnPopover3D();
                    }}
                    onFocus={() => {
                      setKhoaHoverId(lk.id);
                      moPopover3D(popoverLk, true);
                    }}
                    onBlur={() => {
                      setKhoaHoverId(null);
                      datHenAnPopover3D();
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      vaoGocPhong(lk.khoaGoc, lk.phongGocId, null, tangDangChon.thuTu);
                    }}
                    aria-label={`Mở ${lk.tenHienThi} (${lk.soMay} thiết bị)`}
                    className={cn(
                      'pointer-events-auto absolute left-0 top-0 flex h-[26px] items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 text-xs font-semibold leading-none shadow-md transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]',
                      isHover || laDangCachLy
                        ? 'z-30 bg-[var(--primary-solid)] text-white'
                        : 'z-15 bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]',
                    )}
                  >
                    <span
                      className="h-1.5 w-1.5 shrink-0 rounded-full"
                      style={{
                        backgroundColor:
                          isHover || laDangCachLy ? '#ffffff' : layMauTrangThaiDonVi(lk.khoaGoc),
                      }}
                    />
                    <span className="truncate max-w-[160px]">
                      {lk.nhanNgan}
                    </span>
                    <span
                      className={cn(
                        'rounded-full px-1.5 py-0 text-xs font-semibold tabular-nums',
                        isHover || laDangCachLy
                          ? 'bg-white/22 text-white'
                          : 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
                      )}
                    >
                      {lk.soMay}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : null}

          {/* LỚP NHÃN 1:1 CẤP 3 (MÁY TÍNH TRONG PHÒNG — CẬP NHẬT QUA TRANSFORM Ở 60 FPS) */}
          {capXem === 'goc-phong' && !mayTinhKhoaQuery.isLoading ? (
            <div
              data-bv3d-hud="true"
              className={cn(
                'pointer-events-none absolute inset-0 z-15 overflow-hidden transition-opacity duration-200 motion-reduce:transition-none',
                hienNhan ? 'opacity-100' : 'invisible opacity-0',
              )}
            >
              {boTriPhong3D.danhSachBan.map((ban, idx) => {
                const key = `m-${ban.may.id}`;
                const dangChon = banDangChon?.may.id === ban.may.id;
                const dangHover = mayHoverId === ban.may.id;
                const hienNhan = dangChon || dangHover || boTriPhong3D.danhSachBan.length <= 6;
                const dotColor = layMauTrangThaiMay(ban.may.trangThai);
                return (
                  <button
                    key={ban.may.id}
                    ref={(el) => {
                      if (el) pinElMapRef.current.set(key, el);
                      else pinElMapRef.current.delete(key);
                    }}
                    type="button"
                    onMouseEnter={() => {
                      setMayHoverId(ban.may.id);
                      moPopover3D(taoDuLieuPopoverMay(ban));
                    }}
                    onMouseLeave={() => {
                      setMayHoverId(null);
                      datHenAnPopover3D();
                    }}
                    onFocus={() => {
                      setMayHoverId(ban.may.id);
                      moPopover3D(taoDuLieuPopoverMay(ban), true);
                    }}
                    onBlur={() => {
                      setMayHoverId(null);
                      datHenAnPopover3D();
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      anPopover3DNgay();
                      chonMayTrongPhong(ban.may.id);
                    }}
                    style={{
                      opacity: hienNhan ? 1 : 0,
                      pointerEvents: hienNhan ? 'auto' : 'none',
                    }}
                    className={cn(
                      'absolute left-0 top-0 flex h-[26px] items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 text-xs font-semibold leading-none shadow-md transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]',
                      dangChon
                        ? 'z-20 bg-[var(--primary-solid)] text-white'
                        : 'z-10 bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]',
                    )}
                  >
                    <span
                      className="h-1.5 w-1.5 shrink-0 rounded-full"
                      style={{ backgroundColor: dangChon ? '#ffffff' : dotColor }}
                    />
                    <span>
                      #{idx + 1} · {ban.nhanNgan}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : null}

          {/* Thanh điều khiển đáy gọn 2 cụm: Góc nhìn + Xoay / Di chuyển */}
          <div
            data-bv3d-hud="true"
            className="pointer-events-none absolute bottom-3 left-1/2 z-20 flex max-w-[calc(100%-24px)] -translate-x-1/2 items-center gap-1.5 sm:bottom-3.5 sm:gap-2"
          >
            {/* Cụm 1: Chọn góc nhìn */}
            <div
              role="group"
              aria-label="Góc nhìn camera"
              className="pointer-events-auto flex flex-nowrap items-center gap-0.5 rounded-full bg-[var(--bg-surface)]/95 p-1 shadow-md ring-1 ring-[var(--border)]/70"
            >
              <button
                type="button"
                aria-pressed={gocNhinDangChon === '3d'}
                title="Góc nhìn phối cảnh 3D"
                onClick={() => datPresetGocNhin('3d')}
                className={cn(
                  'inline-flex h-8 items-center justify-center whitespace-nowrap rounded-full px-3 text-xs transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]',
                  gocNhinDangChon === '3d'
                    ? 'bg-[var(--primary-solid)] font-semibold text-white shadow-sm'
                    : 'font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]',
                )}
              >
                3D
              </button>
              <button
                type="button"
                aria-pressed={gocNhinDangChon === 'mat-tien'}
                title="Góc nhìn chính diện mặt tiền"
                onClick={() => datPresetGocNhin('mat-tien')}
                className={cn(
                  'hidden h-8 items-center justify-center whitespace-nowrap rounded-full px-3 text-xs transition-colors cursor-pointer sm:inline-flex focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]',
                  gocNhinDangChon === 'mat-tien'
                    ? 'bg-[var(--primary-solid)] font-semibold text-white shadow-sm'
                    : 'font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]',
                )}
              >
                Mặt tiền
              </button>
              <button
                type="button"
                aria-pressed={gocNhinDangChon === 'tren-cao'}
                title="Góc nhìn từ trên cao"
                onClick={() => datPresetGocNhin('tren-cao')}
                className={cn(
                  'hidden h-8 items-center justify-center whitespace-nowrap rounded-full px-3 text-xs transition-colors cursor-pointer md:inline-flex focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]',
                  gocNhinDangChon === 'tren-cao'
                    ? 'bg-[var(--primary-solid)] font-semibold text-white shadow-sm'
                    : 'font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]',
                )}
              >
                Trên cao
              </button>
              <button
                type="button"
                aria-pressed={gocNhinDangChon === 'bang'}
                title="Góc nhìn mặt bằng 2D"
                onClick={() => datPresetGocNhin('bang')}
                className={cn(
                  'inline-flex h-8 items-center justify-center whitespace-nowrap rounded-full px-3 text-xs transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]',
                  gocNhinDangChon === 'bang'
                    ? 'bg-[var(--primary-solid)] font-semibold text-white shadow-sm'
                    : 'font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]',
                )}
              >
                2D
              </button>
            </div>

            {/* Cụm 2: Bật/tắt chế độ Xoay hoặc Di chuyển */}
            <div
              role="group"
              aria-label="Chế độ thao tác chuột"
              className="pointer-events-auto flex flex-nowrap items-center gap-0.5 rounded-full bg-[var(--bg-surface)]/95 p-1 shadow-md ring-1 ring-[var(--border)]/70"
            >
              <button
                type="button"
                aria-pressed={!dangCheDoDiChuyen}
                aria-label="Chế độ xoay mô hình 3D"
                title="Kéo chuột trái để xoay mô hình 3D"
                onClick={() => {
                  setCheDoChuotTrai('orbit');
                  if (gocNhinDangChon === 'bang') {
                    datPresetGocNhin('3d');
                  }
                }}
                className={cn(
                  'inline-flex h-8 min-w-[32px] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-2.5 text-xs transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]',
                  !dangCheDoDiChuyen
                    ? 'bg-[var(--primary-solid)] font-semibold text-white shadow-sm'
                    : 'font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]',
                )}
              >
                <Orbit className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Xoay</span>
              </button>
              <button
                type="button"
                aria-pressed={dangCheDoDiChuyen}
                aria-label="Chế độ di chuyển khung hình"
                title="Kéo chuột trái để di chuyển khung hình"
                onClick={() => setCheDoChuotTrai('pan')}
                className={cn(
                  'inline-flex h-8 min-w-[32px] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-2.5 text-xs transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]',
                  dangCheDoDiChuyen
                    ? 'bg-[var(--primary-solid)] font-semibold text-white shadow-sm'
                    : 'font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]',
                )}
              >
                <Move className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Di chuyển</span>
              </button>

              <span className="mx-0.5 hidden h-4 w-[1px] bg-[var(--border)] md:inline-block" aria-hidden="true" />
              <button
                type="button"
                aria-label="Xoay trái 45 độ"
                title="Xoay trái 45° (←)"
                onClick={() => {
                  const tgt = targetAnimRef.current;
                  const nextPitch = tgt.pitchDeg < 14 ? 48 : tgt.pitchDeg;
                  datCameraDich({ yawDeg: tgt.yawDeg - 45, pitchDeg: nextPitch }, { preset: null });
                }}
                className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-full text-[var(--text-secondary)] transition-[background-color,color,transform] duration-150 hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] active:scale-95 cursor-pointer md:inline-flex focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] motion-reduce:active:scale-100"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
                  <path d="M3 3v5h5" />
                </svg>
              </button>
              <button
                type="button"
                aria-label="Xoay phải 45 độ"
                title="Xoay phải 45° (→)"
                onClick={() => {
                  const tgt = targetAnimRef.current;
                  const nextPitch = tgt.pitchDeg < 14 ? 48 : tgt.pitchDeg;
                  datCameraDich({ yawDeg: tgt.yawDeg + 45, pitchDeg: nextPitch }, { preset: null });
                }}
                className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-full text-[var(--text-secondary)] transition-[background-color,color,transform] duration-150 hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] active:scale-95 cursor-pointer md:inline-flex focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] motion-reduce:active:scale-100"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M21 12a9 9 0 1 1-3-6.7L21 8" />
                  <path d="M21 3v5h-5" />
                </svg>
              </button>

              {/* Trên di động (<640px): đặt nút Căn giữa gọn tại thanh đáy (chụm 2 ngón phóng to/thu nhỏ) để không che danh sách tầng bên phải */}
              <button
                type="button"
                aria-label="Căn giữa và đặt lại góc nhìn trên di động"
                title="Căn giữa & đặt lại góc nhìn (R)"
                onClick={() => {
                  setCheDoChuotTrai('orbit');
                  datPresetGocNhin(gocNhinDangChon === 'bang' ? 'bang' : '3d');
                }}
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] cursor-pointer sm:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
              >
                <LocateFixed className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Cột phải dưới chuẩn bản đồ (từ sm >= 640px): La bàn chỉ hướng Bắc + Thu phóng & Căn giữa */}
          <div
            data-bv3d-hud="true"
            className="pointer-events-none absolute bottom-3.5 right-3.5 z-20 hidden flex-col items-center gap-1.5 sm:flex"
          >
            <button
              type="button"
              onClick={() => datPresetGocNhin('3d')}
              title="La bàn chỉ hướng Bắc · Bấm đặt góc chuẩn 3D (R)"
              aria-label="Đặt lại hướng nhìn chuẩn theo la bàn"
              className="pointer-events-auto inline-flex h-8 w-8 items-center justify-center rounded-full bg-[var(--bg-surface)]/95 shadow-md ring-1 ring-[var(--border)]/70 transition-[background-color,transform] duration-150 hover:bg-[var(--bg-surface)] active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] motion-reduce:active:scale-100"
            >
              <svg
                ref={compassRef}
                width="18"
                height="18"
                viewBox="0 0 24 24"
                aria-hidden="true"
                className="transition-none"
              >
                <circle cx="12" cy="12" r="9.5" fill="none" stroke="var(--border-strong)" strokeWidth="1" />
                <polygon points="12,3.5 14.5,12 12,10.8 9.5,12" fill="var(--primary)" />
                <polygon points="12,20.5 14.5,12 12,13.2 9.5,12" fill="var(--text-muted)" opacity="0.55" />
                <circle cx="12" cy="12" r="1.4" fill="var(--bg-surface)" stroke="var(--primary)" strokeWidth="1" />
              </svg>
            </button>

            <div
              role="group"
              aria-label="Thu phóng và căn giữa khung hình"
              className="pointer-events-auto flex w-[48px] flex-col items-center rounded-full bg-[var(--bg-surface)]/95 p-1 shadow-md ring-1 ring-[var(--border)]/70"
            >
              <button
                type="button"
                aria-label="Phóng to mô hình"
                title="Phóng to (+)"
                onClick={() =>
                  datCameraDich({
                    zoom: Number((targetAnimRef.current.zoom * 1.22).toFixed(2)),
                  })
                }
                className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--text-secondary)] transition-colors [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)] [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--text-primary)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                aria-label="Đặt lại tỷ lệ 100% và căn giữa khung hình"
                title="Về tỷ lệ 100% và căn giữa"
                onClick={() => datCameraDich({ zoom: 1, panX: 0, panY: 0 })}
                className="inline-flex h-5 w-full items-center justify-center whitespace-nowrap rounded-full px-0.5 text-xs font-semibold tabular-nums tracking-tight text-[var(--text-secondary)] transition-colors [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)] [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--text-primary)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
              >
                <span ref={zoomLabelRef}>100%</span>
              </button>
              <button
                type="button"
                aria-label="Thu nhỏ mô hình"
                title="Thu nhỏ (−)"
                onClick={() =>
                  datCameraDich({
                    zoom: Number((targetAnimRef.current.zoom / 1.22).toFixed(2)),
                  })
                }
                className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--text-secondary)] transition-colors [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)] [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--text-primary)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>

              <span className="my-0.5 h-[1px] w-4 bg-[var(--border)]" aria-hidden="true" />

              <button
                type="button"
                aria-label="Căn giữa và đặt lại góc nhìn"
                title="Căn giữa & đặt lại góc nhìn (R)"
                onClick={() => {
                  setCheDoChuotTrai('orbit');
                  datPresetGocNhin(gocNhinDangChon === 'bang' ? 'bang' : '3d');
                }}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--text-secondary)] transition-colors [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)] [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--text-primary)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
              >
                <LocateFixed className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Thẻ thông tin nhanh neo gọn ở góc trên bên trái sân khấu 3D (không che tòa nhà, 0 lag) */}
          <PopoverThongTin3D
            duLieu={popover3D?.data ?? null}
            dangMo={popover3D?.dangMo ?? false}
            viTriTren={
              capXem === 'goc-phong' && danhSachPhongTrongKhoa.length > 1
                ? 'duoi-tab'
                : 'goc-trai'
            }
            onMouseEnter={huyHenAnPopover3D}
            onMouseLeave={datHenAnPopover3D}
            onMoSanTang={(thuTu) => {
              anPopover3DNgay();
              vaoSanTang(thuTu);
            }}
            onMoGocPhong={(khoaId) => {
              anPopover3DNgay();
              const lk = vungLienKetTangDangChon.find((v) => v.id === khoaId);
              if (lk) {
                vaoGocPhong(lk.khoaGoc, lk.phongGocId, null, tangDangChon?.thuTu ?? null);
                return;
              }
              const kp = tatCaKhoa.find((k) => k.id === khoaId);
              if (kp) vaoGocPhong(kp);
            }}
            onChonMay={(mayId) => {
              anPopover3DNgay();
              chonMayTrongPhong(mayId);
            }}
          />
        </section>

        {/* THANH QUẢN LÝ PHẢI SIÊU GỌN 296PX — MẶC ĐỊNH KHÔNG CHỌN SẴN TẦNG NÀO */}
        <aside className="mac-card flex flex-col gap-3 p-3.5">
          {/* --- Cấp 1 (đang lọc cách ly 1 Khoa / Khoa nhiều tầng): Ẩn tầng khác, hiển thị chi tiết máy theo từng tầng --- */}
          {capXem === 'toa-nha' && !tangDangChon && khoaLoc3D && phanBoLocTheoTang.length > 0 ? (
            <>
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => xuLyChonKhoa3D('')}
                  className="inline-flex min-h-[30px] items-center gap-1 rounded-full bg-[var(--bg-control)] px-2.5 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-control-hover)] hover:text-[var(--text-primary)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
                >
                  ← Hiện tất cả
                </button>
                <span className="rounded-full bg-[var(--primary-soft)] px-2.5 py-0.5 text-xs font-semibold tabular-nums text-[var(--primary)]">
                  {dinhDangSo(phanBoLocTheoTang.reduce((acc, t) => acc + t.soMay, 0))} máy
                </span>
              </div>

              <div>
                <h2 className="text-base font-semibold leading-snug text-[var(--text-primary)]">
                  {khoaLoc3DResolved.tenKhoaHienThi}
                </h2>
                <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                  Đang ẩn các khoa khác ·{' '}
                  {phanBoLocTheoTang.map((t) => `${t.nhanNgan} (${t.soMay})`).join(', ')}
                </p>
              </div>

              <div className="max-h-[465px] flex-1 space-y-3 overflow-y-auto overscroll-contain border-t border-[var(--border)] pt-2.5 pr-0.5">
                {phanBoLocTheoTang.map((nhomTang) => (
                  <div
                    key={nhomTang.thuTu}
                    className="space-y-1.5 rounded-[var(--radius-8)] bg-[var(--bg-subtle)]/45 p-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--primary)]">
                        <span>{nhomTang.tenTang}</span>
                        <span className="rounded-full bg-[var(--primary-soft)] px-1.5 py-0 text-xs font-semibold tabular-nums">
                          {nhomTang.soMay}
                        </span>
                      </span>
                      {nhomTang.thuTu >= 0 ? (
                        <button
                          type="button"
                          onMouseEnter={() => setTangHoverThuTu(nhomTang.thuTu)}
                          onMouseLeave={() => setTangHoverThuTu(null)}
                          onClick={() => vaoSanTang(nhomTang.thuTu)}
                          className="text-xs font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--primary)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
                        >
                          Mở tầng →
                        </button>
                      ) : null}
                    </div>

                    {mayTinhLocKhoaQuery.isLoading ? (
                      <div className="space-y-1">
                        <Skeleton className="h-8 w-full" />
                        <Skeleton className="h-8 w-full" />
                      </div>
                    ) : nhomTang.mayTinh.length > 0 ? (
                      <div className="space-y-1">
                        {nhomTang.mayTinh.map(({ may, viTriNgan }) => (
                          <button
                            key={may.id}
                            type="button"
                            onMouseEnter={() => {
                              if (nhomTang.thuTu >= 0) setTangHoverThuTu(nhomTang.thuTu);
                            }}
                            onMouseLeave={() => setTangHoverThuTu(null)}
                            onClick={() => nhayToiMayTuTimKiem(may)}
                            className="flex min-h-[36px] w-full items-center justify-between gap-2 rounded-[var(--radius-6)] bg-[var(--bg-surface)] px-2 py-1.5 text-left text-xs shadow-xs transition-colors hover:bg-[var(--primary-soft)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
                          >
                            <div className="min-w-0">
                              <p
                                title={may.tenMay}
                                className="flex items-center gap-1.5 truncate font-medium text-[var(--text-primary)]"
                              >
                                <span
                                  className="h-1.5 w-1.5 shrink-0 rounded-full"
                                  style={{ backgroundColor: layMauTrangThaiMay(may.trangThai) }}
                                />
                                <span className="truncate">
                                  {rutGonTenQuayTrongPhong(may.tenMay)}
                                </span>
                              </p>
                              <p className="truncate pl-3 text-xs text-[var(--text-muted)]">
                                {viTriNgan}
                              </p>
                            </div>
                            <span className="shrink-0 font-mono text-xs text-[var(--text-muted)]">
                              {may.maTaiSan.replace('MT-BV-', '#')}
                            </span>
                          </button>
                        ))}
                      </div>
                    ) : (
                      <div className="space-y-1">
                        {nhomTang.donVi.map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            disabled={!item.kp3D}
                            onMouseEnter={() => {
                              if (nhomTang.thuTu >= 0) setTangHoverThuTu(nhomTang.thuTu);
                              else setKhuNgoaiHoverMa(item.dv.maKhoaPhong);
                            }}
                            onMouseLeave={() => {
                              setTangHoverThuTu(null);
                              setKhuNgoaiHoverMa(null);
                            }}
                            onClick={() => {
                              if (item.kp3D) {
                                vaoGocPhong(
                                  item.kp3D,
                                  item.phongMacDinhId,
                                  null,
                                  nhomTang.thuTu >= 0 ? nhomTang.thuTu : null,
                                );
                              }
                            }}
                            className="flex min-h-[36px] w-full items-center justify-between gap-2 rounded-[var(--radius-6)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-left text-xs transition-colors hover:bg-[var(--primary-soft)] disabled:opacity-50 cursor-pointer"
                          >
                            <span className="truncate font-medium text-[var(--text-primary)]">
                              {item.tenHienThi}
                            </span>
                            <span className="shrink-0 font-mono text-xs font-semibold tabular-nums text-[var(--primary)]">
                              {item.soMay}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <div className="border-t border-[var(--border)] pt-2.5">
                <Link
                  href={`/may-tinh?khoaPhongId=${encodeURIComponent(khoaLoc3D)}`}
                  className="inline-flex min-h-[36px] w-full items-center justify-center rounded-full bg-[var(--primary-soft)] px-3 text-xs font-semibold text-[var(--primary)] transition-colors hover:bg-[var(--primary-soft)]/80"
                >
                  Xem danh sách máy →
                </Link>
              </div>
            </>
          ) : null}

          {/* --- Cấp 1 (chưa chọn tầng và chưa lọc khoa): Tổng quan toàn bệnh viện + Danh sách tầng --- */}
          {capXem === 'toa-nha' && !tangDangChon && !(khoaLoc3D && phanBoLocTheoTang.length > 0) ? (
            <>
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-semibold text-[var(--text-primary)]">
                  Toàn bệnh viện
                </h2>
                <span className="rounded-full bg-[var(--primary-soft)] px-2.5 py-0.5 text-xs font-semibold tabular-nums text-[var(--primary)]">
                  {dinhDangSo(tongMayToanVien)} máy
                </span>
              </div>
              <p className="text-xs text-[var(--text-muted)]">
                <span className="tabular-nums text-[var(--text-secondary)]">
                  {dinhDangSo(dangDungToanVien)}/{dinhDangSo(tongMayToanVien)}
                </span>{' '}
                đang hoạt động
              </p>

              <div className="flex-1 space-y-1 border-t border-[var(--border)] pt-2.5">
                <p className="text-xs font-medium text-[var(--text-muted)]">
                  Chọn tầng để xem chi tiết
                </p>
                <div className="max-h-[450px] space-y-0.5 overflow-y-auto overscroll-contain pr-0.5">
                  {[...danhSachTang].reverse().map((tg) => {
                    const meta = MO_TA_TANG_3D[tg.thuTu];
                    const dangHover = tangHoverThuTu === tg.thuTu;
                    const coCanhBao = tg.huHong > 0 || tg.dangSuaChua > 0;
                    return (
                      <button
                        key={tg.id}
                        type="button"
                        onMouseEnter={() => setTangHoverThuTu(tg.thuTu)}
                        onMouseLeave={() => setTangHoverThuTu(null)}
                        onClick={() => setTangThuTuChon(tg.thuTu)}
                        className={cn(
                          'flex min-h-[36px] w-full items-center justify-between gap-2 rounded-[var(--radius-8)] px-2 py-1 text-left text-xs transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]',
                          dangHover ? 'bg-[var(--primary-soft)]' : 'hover:bg-[var(--bg-subtle)]',
                        )}
                      >
                        <span className="flex min-w-0 items-center gap-2">
                          <span className="inline-flex w-8 shrink-0 font-mono text-xs font-semibold text-[var(--primary)]">
                            {meta?.nhanNgan ?? `T${tg.thuTu}`}
                          </span>
                          <span className="truncate font-medium text-[var(--text-primary)]">
                            {meta?.nhanCallout ?? tg.tenTang}
                          </span>
                        </span>
                        <span className="flex shrink-0 items-center gap-1.5 font-mono text-xs font-semibold tabular-nums text-[var(--text-secondary)]">
                          {coCanhBao ? (
                            <span
                              className="h-1.5 w-1.5 rounded-full"
                              style={{ backgroundColor: tg.huHong > 0 ? '#f43f5e' : '#f59e0b' }}
                            />
                          ) : null}
                          {tg.tongMayTinh}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {khoaNgoaiList.length > 0 ? (
                <div className="space-y-1 border-t border-[var(--border)] pt-2.5">
                  <p className="text-xs font-medium text-[var(--text-muted)]">Khu ngoài trời</p>
                  {khoaNgoaiList.map((kp) => (
                    <button
                      key={kp.id}
                      type="button"
                      onMouseEnter={() => setKhuNgoaiHoverMa(kp.maKhoaPhong)}
                      onMouseLeave={() => setKhuNgoaiHoverMa(null)}
                      onClick={() => vaoGocPhong(kp)}
                      className={cn(
                        'flex min-h-[36px] w-full items-center justify-between gap-2 rounded-[var(--radius-8)] px-2 py-1 text-left text-xs transition-colors cursor-pointer',
                        khuNgoaiHoverMa === kp.maKhoaPhong
                          ? 'bg-[var(--primary-soft)]'
                          : 'hover:bg-[var(--bg-subtle)]',
                      )}
                    >
                      <span className="flex min-w-0 items-center gap-1.5 font-medium text-[var(--text-primary)]">
                        <span
                          className="h-1.5 w-1.5 shrink-0 rounded-full"
                          style={{ backgroundColor: layMauTrangThaiDonVi(kp) }}
                        />
                        <span className="truncate">{rutGonTenKhoa(kp.tenKhoaPhong)}</span>
                      </span>
                      <span className="shrink-0 font-mono text-xs font-semibold tabular-nums text-[var(--primary)]">
                        {kp.tongMayTinh}
                      </span>
                    </button>
                  ))}
                </div>
              ) : null}
            </>
          ) : null}

          {/* --- Cấp 1 (đã chọn 1 tầng): Tóm tắt tầng đang chọn + Danh sách đơn vị --- */}
          {capXem === 'toa-nha' && tangDangChon ? (
            <>
              <div className="flex items-center justify-between gap-2">
                <NavIconButton
                  huong="lui"
                  nhan="Quay lại toàn bệnh viện"
                  phimTat="Esc"
                  onClick={() => setTangThuTuChon(null)}
                  variant="subtle"
                  size="sm"
                  tooltipSide="top"
                />
                <span className="rounded-full bg-[var(--primary-soft)] px-2.5 py-0.5 text-xs font-semibold tabular-nums text-[var(--primary)]">
                  {dinhDangSo(tangDangChon.tongMayTinh)} máy
                </span>
              </div>

              <div className="flex items-center justify-between gap-2">
                <h2 className="min-w-0 truncate text-base font-semibold text-[var(--text-primary)]">
                  {tangDangChon.tenTang}
                </h2>
                <NavIconButton
                  huong="tien"
                  nhan={`Mở mặt bằng ${tangDangChon.tenTang}`}
                  onClick={() => vaoSanTang(tangDangChon.thuTu)}
                  variant="primary"
                  size="sm"
                  tooltipSide="left"
                />
              </div>

              {/* Dải chọn tầng nhanh chỉ hiện trên Mobile/Tablet (Desktop đã có 10 nhãn gắn thẳng cạnh tòa nhà) */}
              <div className="mac-scroll-clean flex gap-1.5 overflow-x-auto overscroll-x-contain pb-0.5 xl:hidden">
                {[...danhSachTang].reverse().map((tg) => {
                  const active = tg.thuTu === tangHieuLucThuTu;
                  const meta = MO_TA_TANG_3D[tg.thuTu];
                  return (
                    <button
                      key={tg.id}
                      type="button"
                      onClick={() => setTangThuTuChon(tg.thuTu)}
                      className={cn(
                        'inline-flex min-h-[34px] shrink-0 items-center gap-1 rounded-full px-2.5 text-xs transition-colors cursor-pointer',
                        active
                          ? 'bg-[var(--primary-soft)] font-semibold text-[var(--primary)]'
                          : 'bg-[var(--bg-subtle)]/70 text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]',
                      )}
                    >
                      <span>{meta?.nhanNgan ?? tg.tenTang}</span>
                      <span className="tabular-nums opacity-75">{tg.tongMayTinh}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex-1 space-y-1 border-t border-[var(--border)] pt-2.5">
                <p className="text-xs font-medium text-[var(--text-muted)]">
                  Đơn vị &amp; Khu vực (
                  {tangDangChon.khoaList.length +
                    vungLienKetTangDangChon.length +
                    (metaTangHienTai?.khongGianThem.length ?? 0)}
                  )
                </p>
                <div className="max-h-[460px] space-y-0.5 overflow-y-auto overscroll-contain pr-0.5">
                  {tangDangChon.khoaList.map((kp) => (
                    <button
                      key={kp.id}
                      type="button"
                      onClick={() => vaoGocPhong(kp)}
                      className="flex min-h-[36px] w-full items-center justify-between gap-2 rounded-[var(--radius-8)] px-2 py-1 text-left text-xs transition-colors hover:bg-[var(--bg-subtle)] cursor-pointer"
                    >
                      <span className="truncate font-medium text-[var(--text-primary)]">
                        {rutGonTenKhoa(kp.tenKhoaPhong)}
                      </span>
                      <span className="shrink-0 font-mono text-xs font-semibold tabular-nums text-[var(--primary)]">
                        {kp.tongMayTinh}
                      </span>
                    </button>
                  ))}
                  {vungLienKetTangDangChon.map((lk) => (
                    <button
                      key={lk.id}
                      type="button"
                      onClick={() => vaoGocPhong(lk.khoaGoc, lk.phongGocId, null, tangDangChon.thuTu)}
                      className="flex min-h-[36px] w-full items-center justify-between gap-2 rounded-[var(--radius-8)] px-2 py-1 text-left text-xs transition-colors hover:bg-[var(--bg-subtle)] cursor-pointer"
                    >
                      <span className="flex min-w-0 items-center gap-1.5 font-medium text-[var(--text-primary)]">
                        <span
                          className="h-1.5 w-1.5 shrink-0 rounded-full"
                          style={{ backgroundColor: layMauTrangThaiDonVi(lk.khoaGoc) }}
                        />
                        <span className="truncate">{lk.tenHienThi}</span>
                      </span>
                      <span className="shrink-0 font-mono text-xs font-semibold tabular-nums text-[var(--primary)]">
                        {lk.soMay}
                      </span>
                    </button>
                  ))}
                  {(metaTangHienTai?.khongGianThem ?? []).map((kg) => (
                    <div
                      key={kg.ten}
                      className="flex min-h-[34px] items-center justify-between gap-2 rounded-[var(--radius-8)] px-2 py-1 text-xs text-[var(--text-secondary)]"
                    >
                      <span className="truncate">{kg.ten}</span>
                      <span className="shrink-0 rounded-full bg-[var(--bg-subtle)] px-2 py-0.5 text-xs font-medium text-[var(--text-muted)]">
                        Khu vực
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {khoaNgoaiList.length > 0 ? (
                <div className="space-y-1 border-t border-[var(--border)] pt-2.5">
                  <p className="text-xs font-medium text-[var(--text-muted)]">
                    Khu ngoài trời
                  </p>
                  {khoaNgoaiList.map((kp) => (
                    <button
                      key={kp.id}
                      type="button"
                      onMouseEnter={() => setKhuNgoaiHoverMa(kp.maKhoaPhong)}
                      onMouseLeave={() => setKhuNgoaiHoverMa(null)}
                      onClick={() => vaoGocPhong(kp)}
                      className={cn(
                        'flex min-h-[36px] w-full items-center justify-between gap-2 rounded-[var(--radius-8)] px-2 py-1 text-left text-xs transition-colors cursor-pointer',
                        khuNgoaiHoverMa === kp.maKhoaPhong
                          ? 'bg-[var(--primary-soft)]'
                          : 'hover:bg-[var(--bg-subtle)]',
                      )}
                    >
                      <span className="flex min-w-0 items-center gap-1.5 font-medium text-[var(--text-primary)]">
                        <span
                          className="h-1.5 w-1.5 shrink-0 rounded-full"
                          style={{ backgroundColor: layMauTrangThaiDonVi(kp) }}
                        />
                        <span className="truncate">{rutGonTenKhoa(kp.tenKhoaPhong)}</span>
                      </span>
                      <span className="shrink-0 font-mono text-xs font-semibold tabular-nums text-[var(--primary)]">
                        {kp.tongMayTinh}
                      </span>
                    </button>
                  ))}
                </div>
              ) : null}
            </>
          ) : null}

          {/* --- Cấp 2: Chuyển tầng & Danh sách khoa phòng --- */}
          {capXem === 'san-tang' && tangDangChon ? (
            <>
              <div className="flex items-center justify-between gap-2">
                <NavIconButton
                  huong="lui"
                  nhan="Quay lại tòa nhà"
                  phimTat="Esc"
                  onClick={veToaNha}
                  variant="subtle"
                  size="sm"
                  tooltipSide="top"
                />
                <div className="flex items-center gap-1">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={!tangDuoi}
                    onClick={() => tangDuoi && vaoSanTang(tangDuoi.thuTu, { thayThe: true })}
                    aria-label="Xuống tầng dưới"
                  >
                    ↓
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={!tangTren}
                    onClick={() => tangTren && vaoSanTang(tangTren.thuTu, { thayThe: true })}
                    aria-label="Lên tầng trên"
                  >
                    ↑
                  </Button>
                </div>
              </div>

              <div className="flex items-baseline justify-between gap-2">
                <h2 className="text-base font-semibold text-[var(--text-primary)]">
                  {tangDangChon.tenTang}
                </h2>
                <span className="text-xs font-medium tabular-nums text-[var(--success)]">
                  {maKhoaLocSet
                    ? `${dinhDangSo(tomTatLocTheoTangMap.get(tangDangChon.thuTu)?.soMay ?? 0)} máy (đang lọc)`
                    : tangDangChon.dangSuDung === tangDangChon.tongMayTinh
                      ? `${dinhDangSo(tangDangChon.tongMayTinh)} máy`
                      : `${dinhDangSo(tangDangChon.dangSuDung)}/${dinhDangSo(tangDangChon.tongMayTinh)} máy`}
                </span>
              </div>

              {maKhoaLocSet && khoaLoc3DResolved.tenKhoaHienThi ? (
                <div className="flex items-center justify-between gap-2 rounded-[var(--radius-8)] bg-[var(--primary-soft)] px-2.5 py-1.5 text-xs">
                  <span className="min-w-0 truncate font-semibold text-[var(--primary)]">
                    Lọc: {rutGonTenKhoa(khoaLoc3DResolved.tenKhoaHienThi)}
                  </span>
                  <button
                    type="button"
                    onClick={() => setKhoaLoc3D('')}
                    className="shrink-0 rounded-full bg-[var(--bg-surface)] px-2 py-0.5 text-xs font-semibold text-[var(--text-primary)] shadow-xs transition-[background-color,transform] duration-150 ease-[var(--ease-out)] hover:bg-[var(--bg-subtle)] active:scale-[0.97] cursor-pointer"
                  >
                    Hiện tất cả
                  </button>
                </div>
              ) : null}

              <div className="max-h-[500px] space-y-1.5 overflow-y-auto overscroll-contain pr-0.5">
                {tangDangChon.khoaList
                  .filter((kp) => !maKhoaLocSet || maKhoaLocSet.has(kp.maKhoaPhong))
                  .map((kp, idx) => {
                  const slot = layViTriKhoaTrenSan3D(
                    kp.maKhoaPhong,
                    idx,
                    tangDangChon.khoaList.length,
                  );
                  const isHover = khoaHoverId === kp.id;
                  const khopLocKhoa = Boolean(khoaLocIdSet?.has(kp.id));
                  const soMayHienThi =
                    maKhoaLocSet &&
                    ((kp.maKhoaPhong === 'PCNTT' && tangDangChon.thuTu === 2) ||
                      (kp.maKhoaPhong === 'QTM' && tangDangChon.thuTu === 7))
                      ? (tomTatLocTheoTangMap.get(tangDangChon.thuTu)?.soMay ?? kp.tongMayTinh)
                      : kp.tongMayTinh;
                  return (
                    <button
                      key={kp.id}
                      type="button"
                      onMouseEnter={() => setKhoaHoverId(kp.id)}
                      onMouseLeave={() => setKhoaHoverId(null)}
                      onClick={() => vaoGocPhong(kp)}
                      className={cn(
                        'flex min-h-[42px] w-full items-center justify-between gap-2 rounded-[var(--radius-4)] px-3 py-2 text-left transition-colors cursor-pointer',
                        isHover || khopLocKhoa
                          ? 'bg-[var(--primary-soft)]'
                          : 'bg-[var(--bg-subtle)]/55 hover:bg-[var(--bg-subtle)]',
                      )}
                    >
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-[var(--text-primary)]">
                          {rutGonTenKhoa(kp.tenKhoaPhong)}
                        </p>
                        <p className="truncate text-xs text-[var(--text-muted)]">
                          <span
                            className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full align-middle"
                            style={{ backgroundColor: layMauTrangThaiDonVi(kp) }}
                          />
                          {NHAN_KHU_VUC_DE_HIEU[slot.khuVuc]}
                        </p>
                      </div>
                      <span className="shrink-0 rounded-full bg-[var(--bg-surface)] px-2 py-0.5 text-xs font-semibold tabular-nums text-[var(--text-primary)]">
                        {soMayHienThi}
                      </span>
                    </button>
                  );
                })}
                {vungLienKetTangDangChon
                  .filter(
                    (lk) =>
                      !maKhoaLocSet ||
                      maKhoaLocSet.has(lk.ma) ||
                      maKhoaLocSet.has(lk.khoaGoc.maKhoaPhong),
                  )
                  .map((lk) => {
                  const isHover = khoaHoverId === lk.id;
                  return (
                    <button
                      key={lk.id}
                      type="button"
                      onMouseEnter={() => setKhoaHoverId(lk.id)}
                      onMouseLeave={() => setKhoaHoverId(null)}
                      onClick={() => vaoGocPhong(lk.khoaGoc, lk.phongGocId, null, tangDangChon.thuTu)}
                      className={cn(
                        'flex min-h-[42px] w-full items-center justify-between gap-2 rounded-[var(--radius-4)] px-3 py-2 text-left transition-colors cursor-pointer',
                        isHover || maKhoaLocSet
                          ? 'bg-[var(--primary-soft)]'
                          : 'bg-[var(--bg-subtle)]/55 hover:bg-[var(--bg-subtle)]',
                      )}
                    >
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-[var(--text-primary)]">
                          {lk.tenHienThi}
                        </p>
                        <p className="truncate text-xs text-[var(--text-muted)]">
                          <span
                            className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full align-middle"
                            style={{ backgroundColor: layMauTrangThaiDonVi(lk.khoaGoc) }}
                          />
                          {lk.viTriMoTa}
                        </p>
                      </div>
                      <span className="shrink-0 rounded-full bg-[var(--bg-surface)] px-2 py-0.5 text-xs font-semibold tabular-nums text-[var(--text-primary)]">
                        {lk.soMay}
                      </span>
                    </button>
                  );
                })}

                {/* Khi đang lọc 1 khoa ở Cấp 2: liệt kê thẳng danh sách máy thuộc khoa đó trên tầng này để bấm tới ngay */}
                {maKhoaLocSet ? (
                  nhomLocTrenTangDangChon && nhomLocTrenTangDangChon.mayTinh.length > 0 ? (
                    <div className="space-y-1 border-t border-[var(--border)] pt-2">
                      <p className="text-xs font-semibold text-[var(--text-muted)]">
                        Máy trên {tangDangChon.tenTang} ({nhomLocTrenTangDangChon.mayTinh.length})
                      </p>
                      {nhomLocTrenTangDangChon.mayTinh.map(({ may, viTriNgan }) => (
                        <button
                          key={may.id}
                          type="button"
                          onClick={() => nhayToiMayTuTimKiem(may)}
                          className="flex min-h-[36px] w-full items-center justify-between gap-2 rounded-[var(--radius-6)] bg-[var(--bg-subtle)]/55 px-2.5 py-1.5 text-left text-xs transition-colors hover:bg-[var(--primary-soft)] cursor-pointer"
                        >
                          <div className="min-w-0">
                            <p
                              title={may.tenMay}
                              className="flex items-center gap-1.5 truncate font-medium text-[var(--text-primary)]"
                            >
                              <span
                                className="h-1.5 w-1.5 shrink-0 rounded-full"
                                style={{ backgroundColor: layMauTrangThaiMay(may.trangThai) }}
                              />
                              <span className="truncate">
                                {rutGonTenQuayTrongPhong(may.tenMay)}
                              </span>
                            </p>
                            <p className="truncate pl-3 text-xs text-[var(--text-muted)]">
                              {viTriNgan}
                            </p>
                          </div>
                          <span className="shrink-0 font-mono text-xs text-[var(--text-muted)]">
                            {may.maTaiSan.replace('MT-BV-', '#')}
                          </span>
                        </button>
                      ))}
                    </div>
                  ) : !nhomLocTrenTangDangChon ? (
                    <div className="space-y-2 rounded-[var(--radius-8)] bg-[var(--bg-subtle)]/55 p-3 text-xs text-[var(--text-secondary)]">
                      <p>
                        {khoaLoc3DResolved.tenKhoaHienThi} không đặt máy ở {tangDangChon.tenTang}.
                      </p>
                      {phanBoLocTheoTang.some((g) => g.thuTu >= 0) ? (
                        <div className="flex flex-wrap gap-1.5">
                          {phanBoLocTheoTang
                            .filter((g) => g.thuTu >= 0)
                            .map((g) => (
                              <button
                                key={g.thuTu}
                                type="button"
                                onClick={() => vaoSanTang(g.thuTu, { thayThe: true })}
                                className="inline-flex min-h-[28px] items-center rounded-full bg-[var(--primary-solid)] px-2.5 text-xs font-semibold text-white transition-transform duration-150 ease-[var(--ease-out)] active:scale-[0.97] cursor-pointer"
                              >
                                Tới {g.tenTang} ({g.soMay})
                              </button>
                            ))}
                        </div>
                      ) : null}
                    </div>
                  ) : null
                ) : (
                  (metaTangHienTai?.khongGianThem ?? []).map((kg) => (
                    <div
                      key={kg.ten}
                      className="flex min-h-[40px] items-center justify-between gap-2 rounded-[var(--radius-4)] bg-[var(--bg-subtle)]/40 px-3 py-2 text-left"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-xs font-medium text-[var(--text-secondary)]">
                          {kg.ten}
                        </p>
                        <p className="truncate text-xs text-[var(--text-muted)]">
                          {kg.moTaViTri ?? 'Khu vực chung'}
                        </p>
                      </div>
                      <span className="shrink-0 rounded-full bg-[var(--bg-surface)] px-2 py-0.5 text-xs font-medium text-[var(--text-muted)]">
                        Không gian
                      </span>
                    </div>
                  ))
                )}
              </div>

              {/* Chú giải màu phân khu siêu gọn đặt ở chân cột phải (0 che phủ sân khấu 3D ở mọi màn hình) */}
              <div
                aria-label="Chú giải màu nhóm khu vực"
                className="mt-auto flex flex-wrap items-center gap-x-2.5 gap-y-1 border-t border-[var(--border)] pt-2 text-xs text-[var(--text-muted)]"
              >
                <span className="inline-flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-teal-500" /> Tiếp đón
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" /> Lâm sàng
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-sky-500" /> Cận LS
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-indigo-500" /> Hành chính
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-amber-500" /> Kỹ thuật
                </span>
              </div>
            </>
          ) : null}

          {/* --- Cấp 3: Thông số máy đang chọn & Danh sách máy trong phòng --- */}
          {capXem === 'goc-phong' && khoaDangChon ? (
            <>
              <div className="flex items-center justify-between gap-2">
                <NavIconButton
                  huong="lui"
                  nhan={
                    laKhoaNgoaiDangChon
                      ? 'Quay lại tòa nhà'
                      : `Quay lại ${tangDangChon?.tenTang ?? 'sàn tầng'}`
                  }
                  phimTat="Esc"
                  onClick={() =>
                    laKhoaNgoaiDangChon
                      ? veToaNha()
                      : vaoSanTang(
                          tangThuTuChon !== null && tangThuTuChon >= 0
                            ? tangThuTuChon
                            : khoaDangChon.thuTuTang,
                        )
                  }
                  variant="subtle"
                  size="sm"
                  tooltipSide="top"
                />
                <span className="text-xs font-medium tabular-nums text-[var(--text-muted)]">
                  {boTriPhong3D.danhSachBan.length} máy
                </span>
              </div>

              {mayTinhKhoaQuery.isLoading ? (
                <Skeleton className="h-44 w-full" />
              ) : banDangChon ? (
                <div className="space-y-3 rounded-[var(--radius-6)] bg-[var(--bg-subtle)]/65 p-3.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="font-mono text-xs font-semibold text-[var(--primary)]">
                        {banDangChon.may.maTaiSan}
                      </span>
                      <h2
                        title={banDangChon.may.tenMay}
                        className="truncate text-sm font-semibold text-[var(--text-primary)]"
                      >
                        {rutGonTenQuayTrongPhong(banDangChon.may.tenMay)}
                      </h2>
                    </div>
                    <StatusBadge trangThai={banDangChon.may.trangThai} />
                  </div>

                  <div className="space-y-1.5 rounded-[var(--radius-4)] bg-[var(--primary-soft)] px-3 py-2.5 text-xs text-[var(--primary)]">
                    <p className="flex items-start gap-1.5 font-semibold leading-snug">
                      <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                      <span>{dinhDangViTriDeHieu(banDangChon.moTaGoc)}</span>
                    </p>
                    <p className="pl-5 leading-snug">
                      {laKhoaNgoaiDangChon
                        ? 'Khu ngoài trời'
                        : khoaDangChon.maKhoaPhong === 'PCNTT' &&
                            phongHieuLuc?.tenPhong.toLowerCase().includes('thông tin')
                          ? 'Tầng 1 · Sảnh chính · Cạnh Quầy Hướng dẫn'
                          : khoaDangChon.maKhoaPhong === 'PCNTT' &&
                              (phongHieuLuc?.tenPhong.toLowerCase().includes('bốc số') ||
                                phongHieuLuc?.tenPhong.toLowerCase().includes('kiosk'))
                            ? 'Tầng 1 · Sảnh chính · Ngay cửa Lối vào chính'
                            : khoaDangChon.maKhoaPhong === 'QTM' &&
                                (phongHieuLuc?.tenPhong.toLowerCase().includes('tầng 1') ||
                                  phongHieuLuc?.tenPhong.toLowerCase().includes('tiếp nhận'))
                              ? 'Tầng 1 · Sảnh chính · Quầy sát thang bộ'
                              : [
                                  khoaDangChon.tenTang,
                                  viTriKhoaHienTai ? NHAN_KHU_VUC_DE_HIEU[viTriKhoaHienTai.khuVuc] : null,
                                ]
                                  .filter(Boolean)
                                  .join(' · ')}
                    </p>
                    <p className="pl-5 leading-snug">
                      Ổ mạng:{' '}
                      <span className="font-mono font-semibold">{banDangChon.congLanCad}</span>
                    </p>
                    {boTriPhong3D.banVePhong?.maChiaKhoaCad || boTriPhong3D.banVePhong?.maTuDienCad ? (
                      <div className="flex flex-wrap gap-x-2.5 gap-y-0.5 pl-5 text-xs leading-snug opacity-90">
                        {boTriPhong3D.banVePhong?.maChiaKhoaCad ? (
                          <span className="break-words">
                            Chìa khóa:{' '}
                            <span className="font-mono font-semibold">
                              {boTriPhong3D.banVePhong.maChiaKhoaCad}
                            </span>
                          </span>
                        ) : null}
                        {boTriPhong3D.banVePhong?.maTuDienCad ? (
                          <span className="whitespace-nowrap">
                            Tủ điện:{' '}
                            <span className="font-mono font-semibold">
                              {boTriPhong3D.banVePhong.maTuDienCad}
                            </span>
                          </span>
                        ) : null}
                      </div>
                    ) : null}
                  </div>

                  <dl className="space-y-1.5 text-xs">
                    <div className="flex items-baseline justify-between gap-3">
                      <dt className="shrink-0 text-[var(--text-muted)]">Hostname</dt>
                      <dd className="min-w-0 truncate text-right font-mono font-medium text-[var(--text-primary)]">
                        {banDangChon.may.hostname}
                      </dd>
                    </div>
                    <div className="flex items-baseline justify-between gap-3">
                      <dt className="shrink-0 text-[var(--text-muted)]">
                        {banDangChon.may.ipChinh ? 'IP · Cố định' : 'Địa chỉ IP'}
                      </dt>
                      <dd
                        className={cn(
                          'min-w-0 truncate text-right font-medium text-[var(--text-primary)]',
                          banDangChon.may.ipChinh && 'font-mono',
                        )}
                      >
                        {banDangChon.may.ipChinh ?? 'Tự động'}
                      </dd>
                    </div>
                    <div className="flex items-baseline justify-between gap-3">
                      <dt className="shrink-0 text-[var(--text-muted)]">CPU</dt>
                      <dd className="min-w-0 truncate text-right font-medium text-[var(--text-primary)]">
                        {banDangChon.may.cpu ?? '—'}
                      </dd>
                    </div>
                    <div className="flex items-baseline justify-between gap-3">
                      <dt className="shrink-0 text-[var(--text-muted)]">RAM · Ổ cứng</dt>
                      <dd className="min-w-0 truncate text-right font-medium tabular-nums text-[var(--text-primary)]">
                        {[
                          banDangChon.may.ramGb ? `${banDangChon.may.ramGb} GB` : null,
                          banDangChon.may.tomTatOCung ??
                            (banDangChon.may.tongDungLuongLuuTruGb
                              ? `${banDangChon.may.tongDungLuongLuuTruGb} GB`
                              : null),
                        ]
                          .filter(Boolean)
                          .join(' · ') || '—'}
                      </dd>
                    </div>
                    <div className="flex items-baseline justify-between gap-3">
                      <dt className="shrink-0 text-[var(--text-muted)]">Hệ điều hành</dt>
                      <dd className="min-w-0 truncate text-right font-medium text-[var(--text-primary)]">
                        {banDangChon.may.heDieuHanh ?? '—'}
                      </dd>
                    </div>
                  </dl>

                  <div className="flex justify-end">
                    <NavIconButton
                      huong="tien"
                      href={`/may-tinh/${banDangChon.may.id}`}
                      nhan="Mở hồ sơ máy tính"
                      variant="primary"
                      size="sm"
                      tooltipSide="left"
                    />
                  </div>
                </div>
              ) : (
                <p className="rounded-[var(--radius-4)] bg-[var(--bg-subtle)] p-3 text-xs text-[var(--text-secondary)]">
                  Phòng này chưa có máy tính.
                </p>
              )}

              <div className="max-h-[245px] space-y-1 overflow-y-auto overscroll-contain border-t border-[var(--border)] pt-2 pr-0.5">
                {boTriPhong3D.danhSachBan.map((ban, idx) => {
                  const active = banDangChon?.may.id === ban.may.id;
                  const dotColor = layMauTrangThaiMay(ban.may.trangThai);
                  return (
                    <button
                      key={ban.may.id}
                      type="button"
                      onMouseEnter={() => setMayHoverId(ban.may.id)}
                      onMouseLeave={() => setMayHoverId(null)}
                      onClick={() => chonMayTrongPhong(ban.may.id)}
                      className={cn(
                        'flex min-h-[38px] w-full items-center justify-between gap-2 rounded-[var(--radius-8)] px-2 py-1 text-left text-xs transition-colors cursor-pointer',
                        active
                          ? 'bg-[var(--primary-soft)]'
                          : 'hover:bg-[var(--bg-subtle)]',
                      )}
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        <span
                          className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                          style={{ backgroundColor: dotColor }}
                        >
                          {idx + 1}
                        </span>
                        <span
                          title={ban.may.tenMay}
                          className="truncate font-medium text-[var(--text-primary)]"
                        >
                          {rutGonTenQuayTrongPhong(ban.may.tenMay)}
                        </span>
                      </div>
                      <span className="shrink-0 font-mono text-xs text-[var(--text-muted)]">
                        {ban.may.maTaiSan.replace('MT-BV-', '#')}
                      </span>
                    </button>
                  );
                })}
              </div>
            </>
          ) : null}

          {/* Chỉ hiện cảnh báo trạng thái khi thực sự có máy đang sửa / hư hỏng */}
          {coCanhBaoHienTai ? (
            <div className="mt-auto flex flex-wrap items-center gap-3 border-t border-[var(--border)] pt-2 text-xs text-[var(--text-muted)]">
              <span className="inline-flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-amber-500" /> Đang sửa
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-rose-500" /> Hư hỏng
              </span>
            </div>
          ) : null}
        </aside>
      </div>

      {/* Hộp thoại phóng to bản vẽ mặt bằng gốc từng tầng */}
      <Dialog open={moBanVeLon && Boolean(banVeCadHienTai)} onOpenChange={setMoBanVeLon}>
        <DialogContent className="max-w-6xl">
          <DialogHeader>
            <DialogTitle>Bản vẽ mặt bằng tầng · {tangDangChon?.tenTang ?? ''}</DialogTitle>
            <DialogDescription>
              Bản vẽ mặt bằng gốc Bệnh viện Đại học Nam Cần Thơ — {tangDangChon?.tenTang ?? ''}.
            </DialogDescription>
          </DialogHeader>
          {banVeCadHienTai ? (
            <div className="max-h-[75dvh] overflow-auto overscroll-contain rounded-[var(--radius-12)] bg-white p-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={banVeCadHienTai}
                alt={`Bản vẽ mặt bằng CAD ${tangDangChon?.tenTang ?? ''}`}
                className="h-auto w-full min-w-[720px] rounded-[6px]"
              />
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}

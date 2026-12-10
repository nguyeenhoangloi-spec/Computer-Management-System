'use client';

import {
  MA_QUYEN,
  TRANG_THAI_TAI_SAN,
  type BoTriMayTrenSoDoItem,
  type CapNhatBoTriMaySoDoPayload,
  type KhoaPhongNode,
  type MayTinhListItem,
  type PaginatedResponse,
} from '@qltsbv/types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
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
import { toast } from 'sonner';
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
  X,
} from '@/components/icons/qltsbv-icons';
import { layBanVePhongCad3D } from '@/components/so-do/ban-ve-phong-cad-3d';
import {
  MA_KHOA_AN_TREN_MO_HINH,
  MA_KHOA_NGOAI_TOA_NHA,
  MO_TA_TANG_3D,
  TANG_CHUAN_THEO_MA_KHOA,
  THU_TU_KHU_NGOAI,
  boTriMayTinhTrongPhong3D,
  rutGonTenKhoa,
  rutGonTenQuayTrongPhong,
  type BanMayTinh3D,
} from '@/components/so-do/bo-cuc-khong-gian-3d';
import { HINH_HOC_SAN_TANG, type Diem2D } from '@/components/so-do/kien-truc-tang-cad';
import {
  chuyenDoiBoTriTuApi,
  taoKhoaBoTriPhong,
} from '@/components/so-do/luu-bo-tri-phong';
import {
  PopoverThongTin3D,
  type DuLieuPopover3D,
} from '@/components/so-do/popover-thong-tin-3d';
import type { CoSoTreeNode } from '@/components/so-do/so-do-cay-benh-vien';
import {
  chongDeNhan2D,
  dangKyTaiLogoBvdnc,
  giaiToaDoPhongTuManHinh,
  timIdTaiDiem,
  tinhCameraCanGiuaMay,
  tinhCameraCanGiuaVungTrenTang,
  tinhCameraVuaKhungPhong,
  tinhViTriNhanKhoa2D,
  tinhViTriNhanTang2D,
  veGocPhong3D,
  veMatCatTang3D,
  veToaNha10Tang3D,
  type CameraKienTruc3D,
} from '@/components/so-do/ve-mo-hinh-kien-truc-3d';
import { ConfirmDestructiveDialog } from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { useFlipAccordion } from '@/components/ui/mac-fluid-disclosure';
import { NavIconButton } from '@/components/ui/nav-icon-button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/empty-error-state';
import { MacSearchInput } from '@/components/ui/mac-search-input';
import { MacSelect } from '@/components/ui/mac-select';
import { StatusBadge } from '@/components/ui/status-badge';
import { useNguoiDungHienTai } from '@/hooks/use-nguoi-dung-hien-tai';
import { goiApi } from '@/lib/api-client';
import { boGhiChuNgoac } from '@/lib/format';
import {
  coOverlayDangMo,
  dangNhapLieu,
  laPhimTatBiChan,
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
  tenToaNha: string;
  tenTang: string;
  tenTangThietLap: string;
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

/** Mục tiêu phòng/khu vực đang được định vị từ tìm kiếm toàn hệ thống (hỗ trợ cả khoa gốc, phòng con và phân khu liên kết) */
interface MucTieuDinhViPhong {
  khoa: KhoaTrongMoHinh;
  thuTuTang: number;
  maVung: string;
  highlightId: string;
  phongId: string | null;
  tenHienThi: string;
  tenToaNha: string;
  tenTang: string;
  soMay: number;
}

type GocNhinPreset = '3d' | 'mat-tien' | 'tren-cao' | 'bang';

const ZOOM_MIN = 0.55;
const ZOOM_MAX = 3.6;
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
  'toa-nha': { yawDeg: -16, pitchDeg: 58, zoom: 1, panX: 0, panY: 0 },
  'san-tang': { yawDeg: -26, pitchDeg: 46, zoom: 1, panX: 0, panY: 0 },
  // Giữ đồng bộ hướng mặt bằng giữa Cấp 2 (san-tang) và Cấp 3 (goc-phong)
  'goc-phong': { yawDeg: -26, pitchDeg: 46, zoom: 1, panX: 0, panY: 0 },
};

/** Góc nhìn nghiêng từ trên xuống tối ưu khi cô lập 1 khoa / vị trí kiểu Google Maps 3D */
const CAMERA_CO_LAP_TOA_NHA: Required<CameraKienTruc3D> = {
  yawDeg: -20,
  pitchDeg: 52,
  zoom: 1,
  panX: 0,
  panY: 0,
};

const PRESET_CAMERA: Record<CapXem3D, Record<GocNhinPreset, Required<CameraKienTruc3D>>> = {
  'toa-nha': {
    '3d': { yawDeg: -16, pitchDeg: 58, zoom: 1, panX: 0, panY: 0 },
    'mat-tien': { yawDeg: -4, pitchDeg: 70, zoom: 1.04, panX: 0, panY: 0 },
    'tren-cao': { yawDeg: -21, pitchDeg: 38, zoom: 0.88, panX: 0, panY: -6 },
    bang: { yawDeg: 0, pitchDeg: 0, zoom: 0.86, panX: 0, panY: -4 },
  },
  'san-tang': {
    '3d': { yawDeg: -26, pitchDeg: 46, zoom: 1, panX: 0, panY: 0 },
    'mat-tien': { yawDeg: -18, pitchDeg: 66, zoom: 1.12, panX: 0, panY: 8 },
    'tren-cao': { yawDeg: -12, pitchDeg: 26, zoom: 1.04, panX: 0, panY: 0 },
    bang: { yawDeg: 0, pitchDeg: 0, zoom: 1.02, panX: 0, panY: 0 },
  },
  'goc-phong': {
    '3d': { yawDeg: -26, pitchDeg: 46, zoom: 1, panX: 0, panY: 0 },
    'mat-tien': { yawDeg: -18, pitchDeg: 64, zoom: 1.08, panX: 0, panY: 0 },
    'tren-cao': { yawDeg: -12, pitchDeg: 26, zoom: 1.04, panX: 0, panY: 0 },
    bang: { yawDeg: 0, pitchDeg: 0, zoom: 1.04, panX: 0, panY: 0 },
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

/** Biệt danh tìm nhanh không dấu cho các khoa / phòng thường gọi tắt */
const BIET_DANH_KHOA: Record<string, readonly string[]> = {
  PCNTT: [
    'cntt',
    'it',
    'cong nghe thong tin',
    'phong cong nghe thong tin',
    'mini pc',
  ],
  KCC: ['cap cuu', 'cc', 'er', 'icu'],
  KKS: ['ksnk', 'kiem soat nhiem khuan', 'tiep lieu thanh trung', 'tiet trung'],
  TTTC: ['tiem chung', 'tttc', 'vaccine', 'vac xin', 'khu ngoai'],
  BQTTN: ['ban quan tri', 'quan tri toa nha', 'bqt', 'ky thuat', 'ham'],
  PDD: ['dieu duong', 'dd'],
  PBGD: ['ban giam doc', 'giam doc', 'bgd', 'pho gd', 'truc lanh dao'],
  PCSKH: ['cskh', 'cham soc khach hang', 'quay huong dan'],
  PTCKT: ['tckt', 'tai chinh', 'ke toan'],
  PKHTH: ['khth', 'ke hoach', 'ke hoach tong hop'],
  QDK: ['dang ky', 'quay dang ky'],
  QTN: ['tiep nhan', 'quay tiep nhan', 'tiep nhap', 'quay tiep nhap'],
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
  QTM: ['tham my', 'tham mi', 'la ratio', 'qtm', 'tttm', 'trung tam tham my'],
};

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
  const factor = Math.max(0.55, zoom * 0.78);
  const maxPanX = Math.round(Math.max(220, width * factor));
  const maxPanY = Math.round(Math.max(200, height * factor));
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
    may: ban.tenHienThi ? { ...ban.may, tenMay: ban.tenHienThi } : ban.may,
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
  const queryClient = useQueryClient();
  const { coQuyen } = useNguoiDungHienTai();
  const coTheQuanLyBoTri = coQuyen(MA_QUYEN.MAY_TINH_CAP_NHAT);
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
  const urlKhoaLocParam = searchParams.get('khoaLoc') ?? '';

  const initialCap: CapXem3D = urlKhoaParam
    ? 'goc-phong'
    : urlCapParam === 'san-tang' && urlTangNum !== null
      ? 'san-tang'
      : 'toa-nha';
  const [capXem, setCapXem] = useState<CapXem3D>(initialCap);
  const [huongPanelPhai, setHuongPanelPhai] = useState<
    'none' | 'forward' | 'back' | 'up' | 'down' | 'fade'
  >('none');
  const [khoaLoc3D, setKhoaLoc3D] = useState(urlKhoaLocParam);
  const [cheDoXepTang, setCheDoXepTang] = useState<'khoi-that' | 'tach-tang'>('khoi-that');
  const [gocNhinDangChon, setGocNhinDangChon] = useState<GocNhinPreset | null>('3d');
  const [moBanVeLon, setMoBanVeLon] = useState(false);
  const [laCheDoToi, setLaCheDoToi] = useState(false);
  const [laDesktopXl, setLaDesktopXl] = useState(false);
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
      khoaLoc?: string | null;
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
      const nextKhoaLoc = next.khoaLoc !== undefined ? next.khoaLoc : khoaLoc3D;
      if (nextKhoaLoc) {
        p.set('khoaLoc', nextKhoaLoc);
      }
      return taoUrlTuQuery(pathname, p);
    },
    [khoaLoc3D, pathname, urlCheDoParam],
  );
  const [mayHoverId, setMayHoverId] = useState<string | null>(null);
  const [cheDoKeo, setCheDoKeo] = useState<'orbit' | 'pan' | null>(null);
  const [cheDoChuotTrai, setCheDoChuotTrai] = useState<'orbit' | 'pan'>('orbit');
  const [hienNhan, setHienNhan] = useState(true);
  const [tuDongXoay360, setTuDongXoay360] = useState(false);
  const autoOrbitRef = useRef(false);
  const animTimeRef = useRef(0);
  const hoverGlowRef = useRef<{ lastTang: number | null; alpha: number }>({
    lastTang: null,
    alpha: 0,
  });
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

  // Tìm kiếm định vị nhanh toàn bệnh viện & cô lập phòng đang chọn
  const [mucTieuDinhVi, setMucTieuDinhVi] = useState<MucTieuDinhViPhong | null>(null);
  const khoaDinhViId = mucTieuDinhVi?.highlightId ?? null;
  const [tuKhoaTim, setTuKhoaTim] = useState('');
  const [tuKhoaDebounce, setTuKhoaDebounce] = useState('');
  const [moGoiYTim, setMoGoiYTim] = useState(false);

  // Chế độ quản lý bổ sung/chỉnh vị trí cho thiết bị chưa xác định vị trí
  const [mayDangDatViTri, setMayDangDatViTri] = useState<MayTinhListItem | null>(null);
  const [gocDatMoi, setGocDatMoi] = useState<number>(0);
  const [viTriDatPreview, setViTriDatPreview] = useState<{
    x: number;
    y: number;
    huongQuay: number;
  } | null>(null);
  const [xacNhanBoTri, setXacNhanBoTri] = useState<
    | { loai: 'go-bo'; may: MayTinhListItem; tenHienThi: string }
    | {
        loai: 'luu-vi-tri';
        may: MayTinhListItem;
        tenHienThi: string;
        x: number;
        y: number;
        huongQuay: number;
      }
    | { loai: 'khoi-phuc-mac-dinh'; soThayDoi: number }
    | null
  >(null);

  // Điều phối chuyển cấp camera giữ nguyên hướng mặt bằng, tự phóng vừa phòng khi mở deep-link và tự căn máy chọn
  const skipNextCapCameraResetRef = useRef(false);
  const dangCanVuaPhongRef = useRef(initialCap === 'goc-phong');
  const pendingAutoFocusMayRef = useRef<string | null>(urlMayParam);
  const prevStageSizeRef = useRef({ width: 780, height: 660 });

  // Sân khấu 3D & Canvas Retina 60 FPS không gây re-render React khi xoay/zoom/pan
  const [stageNode, setStageNode] = useState<HTMLElement | null>(null);
  const [stageSize, setStageSize] = useState({ width: 780, height: 660 });
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const hitTangRef = useRef<Array<{ thuTu: number; pts: Diem2D[] }>>([]);
  const hitKhuNgoaiRef = useRef<Array<{ maKhoaPhong: string; pts: Diem2D[] }>>([]);
  const hitKhoaRef = useRef<Array<{ khoaId: string; pts: Diem2D[] }>>([]);
  const hitMayRef = useRef<Array<{ mayId: string; pts: Diem2D[] }>>([]);

  // Tham chiếu trực tiếp DOM để cập nhật nhãn 1:1, đường dẫn & chỉ số zoom (%) ở 60 FPS
  const pinElMapRef = useRef<Map<string, HTMLButtonElement>>(new Map());
  const pinSizeCacheRef = useRef<Map<string, { w: number; h: number }>>(new Map());
  const lineElMapRef = useRef<Map<string, SVGPolylineElement>>(new Map());
  const dotElMapRef = useRef<Map<string, SVGCircleElement>>(new Map());
  const zoomLabelRef = useRef<HTMLSpanElement | null>(null);
  const danhSachTangScrollRef = useRef<HTMLDivElement | null>(null);
  const mucTangAccordionRefs = useRef<Map<number, HTMLDivElement>>(new Map());

  // Trạng thái nội suy giảm chấn camera, quán tính xoay & tự động xoay 360° (chỉ dùng ref, 0 re-render trong rAF)
  const targetAnimRef = useRef({
    yawDeg: CAMERA_MAC_DINH[initialCap].yawDeg,
    pitchDeg: CAMERA_MAC_DINH[initialCap].pitchDeg,
    zoom: CAMERA_MAC_DINH[initialCap].zoom,
    panX: 0,
    panY: 0,
    explodeT: 0,
    panelInsetRight: 0,
  });
  const currentAnimRef = useRef({
    yawDeg: CAMERA_MAC_DINH[initialCap].yawDeg,
    pitchDeg: CAMERA_MAC_DINH[initialCap].pitchDeg,
    zoom: CAMERA_MAC_DINH[initialCap].zoom,
    panX: 0,
    panY: 0,
    explodeT: 0,
    panelInsetRight: 0,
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
      if (mq.matches && autoOrbitRef.current) {
        autoOrbitRef.current = false;
        setTuDongXoay360(false);
      }
    };
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  // Tự tạm dừng trình diễn quay 360° khi ẩn tab trình duyệt để không hao pin/CPU nền
  useEffect(() => {
    const onVis = () => {
      if (document.hidden && autoOrbitRef.current) {
        autoOrbitRef.current = false;
        setTuDongXoay360(false);
      }
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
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

  // Theo dõi breakpoint desktop >= 1280px để khớp trượt khung phải nổi cùng góc nhìn 3D
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(min-width: 1280px)');
    const sync = () => setLaDesktopXl(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    if (!stageNode || typeof ResizeObserver === 'undefined') return;
    const capNhatKichThuoc = (rawW: number, rawH: number) => {
      const nextW = Math.round(rawW);
      const nextH = Math.round(rawH);
      if (nextW <= 0 || nextH <= 0) return;
      const prev = prevStageSizeRef.current;
      if (prev.width === nextW && prev.height === nextH) return;

      // Bảo toàn tọa độ tâm nhìn theo tỷ lệ khung hình khi cửa sổ trình duyệt thay đổi kích thước (không để lệch bàn/cửa sổ)
      if (prev.width > 0 && prev.height > 0) {
        const rx = nextW / prev.width;
        const ry = nextH / prev.height;
        const tgt = targetAnimRef.current;
        const cur = currentAnimRef.current;
        const clampedTgt = gioiHanPan(tgt.panX * rx, tgt.panY * ry, tgt.zoom, nextW, nextH);
        const clampedCur = gioiHanPan(cur.panX * rx, cur.panY * ry, cur.zoom, nextW, nextH);
        tgt.panX = clampedTgt.panX;
        tgt.panY = clampedTgt.panY;
        cur.panX = clampedCur.panX;
        cur.panY = clampedCur.panY;
      }
      prevStageSizeRef.current = { width: nextW, height: nextH };
      pinSizeCacheRef.current.clear();
      lastPinLayoutKeyRef.current = '';
      setStageSize({ width: nextW, height: nextH });
    };
    const rect0 = stageNode.getBoundingClientRect();
    capNhatKichThuoc(rect0.width, rect0.height);
    const obs = new ResizeObserver((entries) => {
      const r = entries[0]?.contentRect;
      if (r) {
        capNhatKichThuoc(r.width, r.height);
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
              tenToaNha: tn.tenToaNha,
              tenTang: tenTangChuan,
              tenTangThietLap: tg.tenTang,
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

  // Các phân khu kiến trúc nổi bật gắn thẳng vào 1 tab phòng của khoa gốc theo từng tầng (hỗ trợ cả xuyên tầng, VD: Khu VIP T2 -> KK2, Kiosk Bốc số T1 -> PCNTT)
  const vungLienKetTheoTangMap = useMemo(() => {
    const map = new Map<
      number,
      Array<{
        id: string;
        ma: string;
        tenHienThi: string;
        nhanNgan: string;
        viTriMoTa: string;
        tomTatPhong: string;
        khoaGoc: KhoaTrongMoHinh;
        phongGocId: string | null;
        soMay: number;
      }>
    >();
    for (const tg of danhSachTang) {
      const hinh = HINH_HOC_SAN_TANG[tg.thuTu];
      if (!hinh) continue;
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
        const phongGoc =
          khoaGoc.phongLamViec.find((p) => p.tenPhong.toLowerCase().includes(kw)) ?? null;
        const laKioskBocSoT1 = ma === 'KIOSK' && khoaGoc.maKhoaPhong === 'PCNTT';
        const laKioskThongTinT1 = ma === 'KIOSKTT' && khoaGoc.maKhoaPhong === 'PCNTT';
        res.push({
          id: `lien-ket:${ma}`,
          ma,
          tenHienThi: vung.khoaLienKet.tenHienThi,
          nhanNgan: vung.khoaLienKet.nhanNgan,
          viTriMoTa: vung.khoaLienKet.viTriMoTa ?? tg.tenTang,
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
      map.set(tg.thuTu, res);
    }
    return map;
  }, [danhSachTang, tatCaKhoa]);

  const vungLienKetTangDangChon = useMemo(
    () => (tangDangChon ? (vungLienKetTheoTangMap.get(tangDangChon.thuTu) ?? []) : []),
    [tangDangChon, vungLienKetTheoTangMap],
  );

  const tatCaMaKhoaSet = useMemo(
    () => new Set(tatCaKhoa.map((k) => k.maKhoaPhong)),
    [tatCaKhoa],
  );

  // Khi chọn 1 tầng ở cấp Tòa nhà (từ thanh bên hoặc từ mô hình 3D), cuộn một nhịp duy nhất theo tọa độ đích thực (không giật 2 nhịp)
  useEffect(() => {
    if (capXem !== 'toa-nha' || tangHieuLucThuTu === null) return;

    const container = danhSachTangScrollRef.current;
    const item = mucTangAccordionRefs.current.get(tangHieuLucThuTu);
    if (!container || !item) return;

    const pad = 6;
    const behavior: ScrollBehavior = reducedMotionRef.current ? 'auto' : 'smooth';
    const itemTop = item.offsetTop;
    const itemBottom = itemTop + item.offsetHeight;
    const viewTop = container.scrollTop;
    const viewBottom = viewTop + container.clientHeight;

    if (itemTop < viewTop + pad) {
      container.scrollTo({
        top: Math.max(0, itemTop - pad),
        behavior,
      });
    } else if (itemBottom > viewBottom - pad) {
      const targetBottomTop = itemBottom - container.clientHeight + pad;
      const maxTopKeepHeader = Math.max(0, itemTop - pad);
      container.scrollTo({
        top: Math.max(0, Math.min(targetBottomTop, maxTopKeepHeader)),
        behavior,
      });
    }
  }, [capXem, tangHieuLucThuTu]);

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
    // Phòng CNTT thực tế: Phòng Điều hành & Kỹ thuật T2 (7 máy), Phòng họp Tầng 2 (1 máy trình chiếu Win 10 Pro), Kiosk Bốc số T1 (1) & Kiosk Thông tin T1 (1)!
    if (khoaDangChon.maKhoaPhong === 'PCNTT') {
      const phongHopT2 = khoaDangChon.phongLamViec.find((p) =>
        p.tenPhong.toLowerCase().includes('phòng họp'),
      );
      const phongDieuHanh = khoaDangChon.phongLamViec.find((p) => {
        const n = p.tenPhong.toLowerCase();
        return !n.includes('kiosk') && !n.includes('phòng họp');
      });
      const mayPhongHop = tatCaMay.filter(
        (m) =>
          (phongHopT2 && m.phongLamViecId === phongHopT2.id) ||
          m.tenMay.toLowerCase().includes('phòng họp') ||
          m.hostname.toLowerCase().includes('phop'),
      );
      const mayKioskBocSo = tatCaMay.filter((m) => m.tenMay.toLowerCase().includes('bốc số'));
      const mayKioskThongTin = tatCaMay.filter((m) => m.tenMay.toLowerCase().includes('thông tin'));
      const daTachIds = new Set(
        [...mayPhongHop, ...mayKioskBocSo, ...mayKioskThongTin].map((m) => m.id),
      );
      const mayPhongCntt = tatCaMay.filter((m) => !daTachIds.has(m.id));
      return [
        {
          id: phongDieuHanh?.id ?? 'pcntt-dieu-hanh',
          tenPhong: phongDieuHanh?.tenPhong ?? 'Phòng Điều hành & Kỹ thuật CNTT',
          mayTinh: mayPhongCntt,
        },
        ...(phongHopT2 || mayPhongHop.length > 0
          ? [
              {
                id: phongHopT2?.id ?? 'pcntt-phong-hop-t2',
                tenPhong: phongHopT2?.tenPhong ?? 'Phòng họp Tầng 2',
                mayTinh: mayPhongHop,
              },
            ]
          : []),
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
    // Khu Khám 1 (KKB): Gộp toàn bộ Khu Khám 1 (P. đo sinh hiệu, P. Niệu dòng đồ & dãy P. 1, 4–8) vào 1 mặt bằng duy nhất
    if (khoaDangChon.maKhoaPhong === 'KKB') {
      const phongKhamChinh = khoaDangChon.phongLamViec.find((p) =>
        p.tenPhong.toLowerCase().includes('phòng khám'),
      );
      return [
        {
          id: phongKhamChinh?.id ?? khoaDangChon.phongLamViec[0]?.id ?? 'kkb-toan-khu',
          tenPhong: 'Khu Khám 1 · P. Sinh hiệu, Niệu dòng đồ & P. 1–8',
          mayTinh: tatCaMay,
        },
      ];
    }
    // Khu Khám 2 (KK2): Gộp Bàn đo sinh hiệu Tầng 2 cùng dãy Phòng khám 9–18 & Phòng Niệu đồ vào mặt bằng chính; giữ riêng tab Khu Phòng VIP 1–6 (phân khu KHUVIP riêng bên kia hành lang)
    if (khoaDangChon.maKhoaPhong === 'KK2') {
      const phongVip = khoaDangChon.phongLamViec.find((p) =>
        p.tenPhong.toLowerCase().includes('vip'),
      );
      const phongKhamChinh = khoaDangChon.phongLamViec.find((p) =>
        p.tenPhong.toLowerCase().includes('phòng khám'),
      );
      const laMayVip = (m: MayTinhListItem) =>
        (phongVip && m.phongLamViecId === phongVip.id) ||
        m.tenMay.toLowerCase().includes('vip');
      const mayVip = tatCaMay.filter(laMayVip);
      const vipIds = new Set(mayVip.map((m) => m.id));
      const mayDayChinh = tatCaMay.filter((m) => !vipIds.has(m.id));
      const danhSach: Array<{ id: string; tenPhong: string; mayTinh: MayTinhListItem[] }> = [
        {
          id: phongKhamChinh?.id ?? 'kk2-day-chinh',
          tenPhong: 'Khu Khám 2 · P. 9–18 & Niệu đồ',
          mayTinh: mayDayChinh,
        },
      ];
      if (mayVip.length > 0) {
        danhSach.push({
          id: phongVip?.id ?? 'kk2-khu-vip',
          tenPhong: phongVip?.tenPhong ?? 'Khu Phòng VIP 1–6',
          mayTinh: mayVip,
        });
      }
      return danhSach;
    }
    // Khu Khám 3 (KK3): Gộp toàn bộ 4 dãy (P. Sinh hiệu 2 máy, P. 19–23 [P.22 trống, P.23 2 máy], P. 24–26, P. 27–31 [P.29 -> Phòng Sản], P. 32–36 gần Xét nghiệm) vào 1 mặt bằng thống nhất
    if (khoaDangChon.maKhoaPhong === 'KK3') {
      return [
        {
          id: khoaDangChon.phongLamViec[0]?.id ?? 'kk3-toan-khu',
          tenPhong: 'Khu Khám 3 · P. Sinh hiệu & P. 19–36',
          mayTinh: tatCaMay,
        },
      ];
    }
    // Chỉ giữ tách tab cho các đơn vị nhiều tầng (PCNTT, QTM) hoặc có phân khu tách biệt 2 đầu tầng (KK2/VIP, PTCKT/Quầy thu T2).
    // Mọi khoa/phòng còn lại nằm trong 1 khu trên cùng 1 tầng đều gộp thành 1 mặt bằng tổng thể dễ hình dung.
    if (khoaDangChon.maKhoaPhong !== 'QTM' && khoaDangChon.maKhoaPhong !== 'PTCKT') {
      return [
        {
          id: khoaDangChon.phongLamViec[0]?.id ?? `${khoaDangChon.maKhoaPhong.toLowerCase()}-toan-khu`,
          tenPhong: boGhiChuNgoac(khoaDangChon.tenKhoaPhong),
          mayTinh: tatCaMay,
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

  const khoaBoTriKey = useMemo(() => {
    if (!khoaDangChon || !phongHieuLuc) return null;
    return taoKhoaBoTriPhong(khoaDangChon.maKhoaPhong, phongHieuLuc.id);
  }, [khoaDangChon, phongHieuLuc]);

  // Đồng bộ vị trí & hướng màn hình đã lưu từ PostgreSQL theo khoa/phòng đang xem (toàn hệ thống)
  const boTriSoDoQuery = useQuery<BoTriMayTrenSoDoItem[]>({
    queryKey: ['khoa-phong', 'bo-tri-so-do', khoaDangChon?.id],
    queryFn: () =>
      goiApi<BoTriMayTrenSoDoItem[]>(`/khoa-phong/${khoaDangChon?.id ?? ''}/bo-tri-so-do`),
    enabled: Boolean(khoaDangChon?.id && capXem === 'goc-phong'),
  });

  const boTriPhongDaLuu = useMemo(
    () => chuyenDoiBoTriTuApi(boTriSoDoQuery.data, khoaBoTriKey),
    [boTriSoDoQuery.data, khoaBoTriKey],
  );

  const soTuyChinhPhongHienTai = useMemo(() => {
    if (!khoaBoTriKey || !boTriSoDoQuery.data) return 0;
    return boTriSoDoQuery.data.filter((item) => item.khoaPhongKey === khoaBoTriKey).length;
  }, [boTriSoDoQuery.data, khoaBoTriKey]);

  const capNhatBoTriMutation = useMutation({
    mutationFn: ({
      mayTinhId,
      payload,
    }: {
      mayTinhId: string;
      payload: CapNhatBoTriMaySoDoPayload;
      thongBao?: string;
    }) =>
      goiApi<BoTriMayTrenSoDoItem>(`/khoa-phong/bo-tri-so-do/${mayTinhId}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      }),
    onMutate: async ({ mayTinhId, payload }) => {
      const qk = ['khoa-phong', 'bo-tri-so-do', khoaDangChon?.id] as const;
      await queryClient.cancelQueries({ queryKey: qk });
      const previous = queryClient.getQueryData<BoTriMayTrenSoDoItem[]>(qk);
      const optimistic: BoTriMayTrenSoDoItem = {
        id: `optimistic-${mayTinhId}`,
        mayTinhId,
        khoaPhongId: khoaDangChon?.id ?? '',
        khoaPhongKey: payload.khoaPhongKey,
        toaDoX: payload.anKhoiSoDo ? null : payload.toaDoX,
        toaDoY: payload.anKhoiSoDo ? null : payload.toaDoY,
        huongQuay: payload.anKhoiSoDo ? null : payload.huongQuay,
        daThietLapHuong: payload.anKhoiSoDo ? false : payload.daThietLapHuong,
        kieuBan: payload.kieuBan ?? 'ban-may',
        anKhoiSoDo: payload.anKhoiSoDo,
        moTaViTri: payload.moTaViTri ?? null,
        ngayCapNhat: new Date().toISOString(),
      };
      queryClient.setQueryData<BoTriMayTrenSoDoItem[]>(qk, (old) => {
        const list = old ?? [];
        const idx = list.findIndex((item) => item.mayTinhId === mayTinhId);
        if (idx >= 0) {
          const next = [...list];
          next[idx] = optimistic;
          return next;
        }
        return [...list, optimistic];
      });
      return { previous, qk };
    },
    onError: (_err, _vars, ctx) => {
      if (ctx) {
        queryClient.setQueryData(ctx.qk, ctx.previous);
      }
      toast.error('Không thể lưu bố trí. Vui lòng thử lại.');
    },
    onSuccess: (saved, vars) => {
      const qk = ['khoa-phong', 'bo-tri-so-do', khoaDangChon?.id] as const;
      queryClient.setQueryData<BoTriMayTrenSoDoItem[]>(qk, (old) => {
        const list = old ?? [];
        const idx = list.findIndex((item) => item.mayTinhId === saved.mayTinhId);
        if (idx >= 0) {
          const next = [...list];
          next[idx] = saved;
          return next;
        }
        return [...list, saved];
      });
      if (vars.thongBao) {
        toast.success(vars.thongBao);
      }
      setXacNhanBoTri(null);
    },
    onSettled: () => {
      void queryClient.invalidateQueries({
        queryKey: ['khoa-phong', 'bo-tri-so-do', khoaDangChon?.id],
      });
    },
  });

  const datLaiBoTriPhongMutation = useMutation({
    mutationFn: () =>
      goiApi<{ daDatLai: boolean; soBanGhi: number }>(
        `/khoa-phong/${khoaDangChon?.id ?? ''}/bo-tri-so-do${khoaBoTriKey ? `?khoaPhongKey=${encodeURIComponent(khoaBoTriKey)}` : ''}`,
        { method: 'DELETE' },
      ),
    onSuccess: () => {
      toast.success('Đã khôi phục bố trí mặc định.');
      setXacNhanBoTri(null);
      void queryClient.invalidateQueries({
        queryKey: ['khoa-phong', 'bo-tri-so-do', khoaDangChon?.id],
      });
    },
    onError: () => {
      toast.error('Không thể khôi phục bố trí phòng.');
    },
  });

  const boTriPhong3D = useMemo(() => {
    if (!phongHieuLuc || !khoaDangChon) {
      return {
        kieuPhong: 'hanh-chinh' as const,
        banVePhong: undefined,
        danhSachBan: [] as BanMayTinh3D[],
        chuaXacDinhViTri: [] as MayTinhListItem[],
      };
    }
    return boTriMayTinhTrongPhong3D(
      phongHieuLuc.mayTinh,
      phongHieuLuc.tenPhong,
      khoaDangChon.maKhoaPhong,
      boTriPhongDaLuu,
    );
  }, [phongHieuLuc, khoaDangChon, boTriPhongDaLuu]);

  const banDangChon = useMemo(() => {
    if (boTriPhong3D.danhSachBan.length === 0) return null;
    if (mayChonId) {
      const found = boTriPhong3D.danhSachBan.find((b) => b.may.id === mayChonId);
      if (found) return found;
    }
    return boTriPhong3D.danhSachBan[0];
  }, [boTriPhong3D.danhSachBan, mayChonId]);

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
        const phongHopT2 = kp3D?.phongLamViec.find((p) =>
          p.tenPhong.toLowerCase().includes('phòng họp'),
        );
        const mayKioskBocSo = mayCuaDv.filter((m) => m.tenMay.toLowerCase().includes('bốc số'));
        const mayKioskThongTin = mayCuaDv.filter((m) =>
          m.tenMay.toLowerCase().includes('thông tin'),
        );
        const mayPhongHopT2 = mayCuaDv.filter(
          (m) =>
            (phongHopT2 && m.phongLamViecId === phongHopT2.id) ||
            m.tenMay.toLowerCase().includes('phòng họp') ||
            m.hostname.toLowerCase().includes('phop'),
        );
        const daTachIds = new Set(
          [...mayKioskBocSo, ...mayKioskThongTin, ...mayPhongHopT2].map((m) => m.id),
        );
        const mayPhongCnttT2 = mayCuaDv.filter((m) => !daTachIds.has(m.id));

        const soKioskT1 = hasLoadedMachines
          ? mayKioskBocSo.length + mayKioskThongTin.length
          : Math.min(2, dv.tongMayTinh);
        const soPhongHopT2 = hasLoadedMachines
          ? mayPhongHopT2.length
          : (phongHopT2?.soMayTheoCay ?? 0);
        const soPhongCnttT2 = hasLoadedMachines
          ? mayPhongCnttT2.length
          : Math.max(0, dv.tongMayTinh - soKioskT1 - soPhongHopT2);

        // Tầng 1: 2 cụm Kiosk trực thuộc Phòng CNTT
        const f1 = ensureFloor(1);
        f1.soMay += soKioskT1;
        f1.donVi.push(
          {
            id: `${dv.id}:kiosk-boc-so`,
            tenHienThi: 'Kiosk Bốc số',
            viTriMoTa: 'Sảnh chính',
            soMay: hasLoadedMachines ? mayKioskBocSo.length : 1,
            dv,
            kp3D,
            phongMacDinhId: 'pcntt-kiosk-boc-so',
          },
          {
            id: `${dv.id}:kiosk-thong-tin`,
            tenHienThi: 'Kiosk Thông tin',
            viTriMoTa: 'Sảnh chính',
            soMay: hasLoadedMachines ? mayKioskThongTin.length : 1,
            dv,
            kp3D,
            phongMacDinhId: 'pcntt-kiosk-thong-tin',
          },
        );
        for (const m of mayKioskBocSo) {
          f1.mayTinh.push({ may: m, viTriNgan: 'Kiosk Bốc số' });
        }
        for (const m of mayKioskThongTin) {
          f1.mayTinh.push({ may: m, viTriNgan: 'Kiosk Thông tin' });
        }

        // Tầng 2: Phòng CNTT (IT) chính + Phòng họp Tầng 2 (1 máy trình chiếu Windows 10 Pro)
        const f2 = ensureFloor(2);
        f2.soMay += soPhongCnttT2 + soPhongHopT2;
        const phongChinhId =
          kp3D?.phongLamViec.find((p) => {
            const n = p.tenPhong.toLowerCase();
            return !n.includes('kiosk') && !n.includes('phòng họp');
          })?.id ?? null;
        f2.donVi.push({
          id: dv.id,
          tenHienThi: 'Phòng CNTT',
          viTriMoTa: 'Tầng 2',
          soMay: soPhongCnttT2,
          dv,
          kp3D,
          phongMacDinhId: phongChinhId,
        });
        if (phongHopT2 || soPhongHopT2 > 0) {
          f2.donVi.push({
            id: `${dv.id}:phong-hop-t2`,
            tenHienThi: 'Phòng họp T2',
            viTriMoTa: 'Tầng 2',
            soMay: soPhongHopT2,
            dv,
            kp3D,
            phongMacDinhId: phongHopT2?.id ?? null,
          });
        }
        for (const m of mayPhongCnttT2) {
          f2.mayTinh.push({ may: m, viTriNgan: 'Phòng CNTT' });
        }
        for (const m of mayPhongHopT2) {
          f2.mayTinh.push({
            may: m,
            viTriNgan: m.heDieuHanh ? `Phòng họp T2 · ${m.heDieuHanh}` : 'Phòng họp T2',
          });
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
          viTriMoTa: 'Sảnh chính',
          soMay: soMayT1,
          dv,
          kp3D,
          phongMacDinhId: phongT1?.id ?? null,
        });
        for (const m of mayT1) {
          f1.mayTinh.push({
            may: m,
            viTriNgan: 'Quầy Thẩm mỹ · Tầng 1',
          });
        }

        // Tầng 7: Trung tâm Thẩm mỹ DNC - La Ratio (3 máy)
        const f7 = ensureFloor(7);
        f7.soMay += soMayT7;
        f7.donVi.push({
          id: dv.id,
          tenHienThi: 'Trung tâm Thẩm mỹ',
          viTriMoTa: 'Tầng 7',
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

      if (dv.maKhoaPhong === 'PTCKT') {
        const phongQuayThuT2 = kp3D?.phongLamViec.find((p) =>
          p.tenPhong.toLowerCase().includes('quầy thu'),
        );
        const phongKeToan = kp3D?.phongLamViec.find(
          (p) => !p.tenPhong.toLowerCase().includes('quầy thu'),
        );
        const mayQuayThuT2 = mayCuaDv.filter(
          (m) =>
            (phongQuayThuT2 && m.phongLamViecId === phongQuayThuT2.id) ||
            m.tenMay.toLowerCase().includes('quầy thu') ||
            m.hostname.toLowerCase().startsWith('qtt-'),
        );
        const quayThuIds = new Set(mayQuayThuT2.map((m) => m.id));
        const mayPhongKt = mayCuaDv.filter((m) => !quayThuIds.has(m.id));

        const soQuayThuT2 = hasLoadedMachines
          ? mayQuayThuT2.length
          : (phongQuayThuT2?.soMayTheoCay ?? 0);
        const soPhongKt = hasLoadedMachines
          ? mayPhongKt.length
          : Math.max(0, dv.tongMayTinh - soQuayThuT2);

        const f2 = ensureFloor(2);
        f2.soMay += soPhongKt + soQuayThuT2;
        f2.donVi.push({
          id: dv.id,
          tenHienThi: 'Kế toán',
          viTriMoTa: 'Tầng 2',
          soMay: soPhongKt,
          dv,
          kp3D,
          phongMacDinhId: phongKeToan?.id ?? null,
        });
        if (phongQuayThuT2 || soQuayThuT2 > 0) {
          f2.donVi.push({
            id: `${dv.id}:quay-thu-t2`,
            tenHienThi: 'Quầy thu T2',
            viTriMoTa: 'Tầng 2',
            soMay: soQuayThuT2,
            dv,
            kp3D,
            phongMacDinhId: phongQuayThuT2?.id ?? null,
          });
        }
        for (const m of mayPhongKt) {
          f2.mayTinh.push({ may: m, viTriNgan: 'Phòng Kế toán' });
        }
        for (const m of mayQuayThuT2) {
          f2.mayTinh.push({ may: m, viTriNgan: 'Quầy thu T2' });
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
        item.nhanCalloutLoc = 'Quầy Thẩm mỹ';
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
          tenToaNha: string | null;
          tenTangHienThi: string;
          tomTatTang: string;
          tongMay: number;
          soTangLoc: number;
          mucTieuDinhVi: MucTieuDinhViPhong | null;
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

    // 2. Nhận diện khoa / phòng toàn hệ thống — LUÔN quy về đúng 1 bản ĐẦY ĐỦ duy nhất cho mỗi khoa/phòng
    // (không bao giờ tách lẻ bản thiếu tầng hay lặp phòng con; bấm vào bản đầy đủ rồi chọn tầng/phòng bên trong).
    type KetQuaKhoaTim = {
      score: number;
      value: string;
      tenHienThi: string;
      tenToaNha: string | null;
      tenTangHienThi: string;
      tomTatTang: string;
      tongMay: number;
      soTangLoc: number;
      mucTieuDinhVi: MucTieuDinhViPhong | null;
    };
    const khoaMatches: KetQuaKhoaTim[] = [];
    const chuanHoaTim = (s: string) =>
      boDauTimKiem(s)
        .replace(/[^a-z0-9\s]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
    const normClean = chuanHoaTim(raw);
    const laTuKhoaThuanTang =
      tangKetQua.length > 0 && /^(tang\s*\d+|t\d+|tang\s*ham|ham)$/.test(normClean);

    if (normClean.length >= 2 && !laTuKhoaThuanTang) {
      const khoaList = khoaPhongQuery.data ?? [];
      const byMa = new Map(khoaList.map((k) => [k.maKhoaPhong, k]));
      const khoaMoHinhById = new Map(tatCaKhoa.map((k) => [k.id, k]));
      const khoaMoHinhByMa = new Map(tatCaKhoa.map((k) => [k.maKhoaPhong, k]));
      const nhomTheoMaDonVi = new Map<string, (typeof NHOM_KHOA_NHIEU_TANG)[number]>();
      for (const nhom of NHOM_KHOA_NHIEU_TANG) {
        const thanhPhan = nhom.maDonViThanhPhan
          .map((ma) => byMa.get(ma))
          .filter((k): k is KhoaPhongNode => Boolean(k));
        if (thanhPhan.length < 2) continue;
        for (const maTp of nhom.maDonViThanhPhan) {
          nhomTheoMaDonVi.set(maTp, nhom);
        }
      }

      const canonicalByKey = new Map<string, KetQuaKhoaTim>();
      const ghiNhanKetQua = (key: string, entry: KetQuaKhoaTim) => {
        const prev = canonicalByKey.get(key);
        if (!prev || entry.score > prev.score) {
          canonicalByKey.set(key, entry);
        }
      };

      const themKetQuaNhom = (nhom: (typeof NHOM_KHOA_NHIEU_TANG)[number], score: number) => {
        const thanhPhan = nhom.maDonViThanhPhan
          .map((ma) => byMa.get(ma))
          .filter((k): k is KhoaPhongNode => Boolean(k));
        if (thanhPhan.length < 2) return;
        const tangArr = Array.from(new Set(thanhPhan.map((k) => layThuTuTangDonVi(k)))).sort(
          (a, b) => a - b,
        );
        const tangs = tangArr.map(dinhDangTenTangDayDu).join(' & ');
        const tongMay = thanhPhan.reduce((acc, k) => acc + k.tongMayTinh, 0);
        const firstMoHinh = khoaMoHinhById.get(thanhPhan[0].id) ?? null;
        ghiNhanKetQua(`nhom:${nhom.maNhom}`, {
          score,
          value: taoGiaTriNhomKhoa(nhom.maNhom),
          tenHienThi: nhom.tenKhoa,
          tenToaNha: firstMoHinh?.tenToaNha ?? null,
          tenTangHienThi: tangs,
          tomTatTang: tangs,
          tongMay,
          soTangLoc: tangArr.length,
          mucTieuDinhVi: null,
        });
      };

      const themKetQuaTheoMaKhoa = (maKhoaPhong: string, score: number) => {
        if (MA_KHOA_AN_TREN_MO_HINH.has(maKhoaPhong)) return;
        const nhom = nhomTheoMaDonVi.get(maKhoaPhong);
        if (nhom) {
          themKetQuaNhom(nhom, score);
          return;
        }
        const k = byMa.get(maKhoaPhong);
        if (!k) return;
        const moHinh = khoaMoHinhById.get(k.id) ?? null;
        const thuTu = moHinh?.thuTuTang ?? layThuTuTangDonVi(k);
        const tenTangChinh = moHinh?.tenTang ?? dinhDangTenTangDayDu(thuTu);
        const tenToaNha = moHinh?.tenToaNha ?? '';
        const tenHienThi =
          k.maKhoaPhong === 'PCNTT' ? 'Phòng CNTT' : boGhiChuNgoac(k.tenKhoaPhong);
        const laKhoaDaTang = k.maKhoaPhong === 'PCNTT' || k.maKhoaPhong === 'QTM';

        if (laKhoaDaTang) {
          const tenTangDaTang =
            k.maKhoaPhong === 'PCNTT' ? 'Tầng 1 & Tầng 2' : 'Tầng 1 & Tầng 7';
          ghiNhanKetQua(`khoa:${k.maKhoaPhong}`, {
            score,
            value: k.id,
            tenHienThi,
            tenToaNha: tenToaNha || null,
            tenTangHienThi: tenTangDaTang,
            tomTatTang: tenToaNha ? `${tenToaNha} · ${tenTangDaTang}` : tenTangDaTang,
            tongMay: k.tongMayTinh,
            soTangLoc: 2,
            mucTieuDinhVi: null,
          });
        } else {
          const tomTatTang = tenToaNha ? `${tenToaNha} · ${tenTangChinh}` : tenTangChinh;
          ghiNhanKetQua(`khoa:${k.maKhoaPhong}`, {
            score,
            value: k.id,
            tenHienThi,
            tenToaNha: tenToaNha || null,
            tenTangHienThi: tenTangChinh,
            tomTatTang,
            tongMay: k.tongMayTinh,
            soTangLoc: 1,
            mucTieuDinhVi: moHinh
              ? {
                  khoa: moHinh,
                  thuTuTang: moHinh.thuTuTang,
                  maVung: moHinh.maKhoaPhong,
                  highlightId: moHinh.id,
                  phongId: null,
                  tenHienThi,
                  tenToaNha: moHinh.tenToaNha,
                  tenTang: tenTangChinh,
                  soMay: moHinh.tongMayTinh,
                }
              : null,
          });
        }
      };

      // A. Khớp trực tiếp nhóm khoa nhiều tầng
      for (const nhom of NHOM_KHOA_NHIEU_TANG) {
        const tenNorm = chuanHoaTim(nhom.tenKhoa);
        const maNorm = chuanHoaTim(nhom.maNhom);
        const exactKw = nhom.tuKhoaTim.some((kw) => chuanHoaTim(kw) === normClean);
        const partialKw = nhom.tuKhoaTim.some((kw) => {
          const kNorm = chuanHoaTim(kw);
          return kNorm.includes(normClean) || (kNorm.length >= 4 && normClean.includes(kNorm));
        });
        if (maNorm === normClean || tenNorm.includes(normClean) || exactKw || partialKw) {
          themKetQuaNhom(
            nhom,
            maNorm === normClean || exactKw
              ? 126
              : tenNorm.startsWith(normClean) || partialKw
                ? 112
                : 94,
          );
        }
      }

      // B. Khớp khoa / phòng chính & biệt danh (đơn vị thuộc nhóm nhiều tầng tự động quy về nhóm đầy đủ)
      const normWords = normClean.split(' ');
      for (const k of khoaList) {
        if (MA_KHOA_AN_TREN_MO_HINH.has(k.maKhoaPhong)) continue;
        const maNorm = chuanHoaTim(k.maKhoaPhong);
        const tenNorm = chuanHoaTim(k.tenKhoaPhong);
        const aliases = (BIET_DANH_KHOA[k.maKhoaPhong] ?? []).map(chuanHoaTim);
        const exactAlias = aliases.some((a) => a === normClean);
        const partialAlias = aliases.some((a) =>
          a.length <= 3
            ? normWords.includes(a) || a.startsWith(normClean)
            : a.includes(normClean) || normClean.includes(a),
        );
        if (
          maNorm === normClean ||
          exactAlias ||
          tenNorm.includes(normClean) ||
          maNorm.includes(normClean) ||
          partialAlias
        ) {
          themKetQuaTheoMaKhoa(
            k.maKhoaPhong,
            maNorm === normClean || exactAlias
              ? 124
              : maNorm.startsWith(normClean) || tenNorm.startsWith(normClean)
                ? 106
                : 90,
          );
        }
      }

      // C. Khớp phân khu liên kết (VD: Quầy thu T2, Phòng họp T2, Kiosk, Khu VIP, Phó GĐ...) -> quy về khoa/nhóm đầy đủ sở hữu
      for (const hinh of Object.values(HINH_HOC_SAN_TANG)) {
        for (const [maVung, vung] of Object.entries(hinh.vungKhoa)) {
          const lk = vung.khoaLienKet;
          if (!lk) continue;
          const kpGoc = khoaMoHinhByMa.get(lk.maKhoa);
          if (!kpGoc) continue;
          const hay = chuanHoaTim(`${maVung} ${lk.tenHienThi} ${lk.nhanNgan}`);
          if (!hay.includes(normClean)) continue;
          const tenLkNorm = chuanHoaTim(lk.tenHienThi);
          themKetQuaTheoMaKhoa(
            kpGoc.maKhoaPhong,
            tenLkNorm === normClean ? 118 : tenLkNorm.startsWith(normClean) ? 100 : 86,
          );
        }
      }

      // D. Khớp tên phòng con (VD: Phòng Kế toán tổng hợp, Phòng mổ, Sơ sinh, Điện tim...) -> quy về khoa/nhóm đầy đủ sở hữu
      for (const moHinh of tatCaKhoa) {
        if (MA_KHOA_AN_TREN_MO_HINH.has(moHinh.maKhoaPhong)) continue;
        for (const p of moHinh.phongLamViec) {
          const pNorm = chuanHoaTim(p.tenPhong);
          if (!pNorm.includes(normClean)) continue;
          themKetQuaTheoMaKhoa(
            moHinh.maKhoaPhong,
            pNorm === normClean ? 114 : pNorm.startsWith(normClean) ? 94 : 80,
          );
        }
      }

      khoaMatches.push(...canonicalByKey.values());
      khoaMatches.sort((a, b) => b.score - a.score || b.tongMay - a.tongMay);
    }

    return {
      tang: tangKetQua,
      khoa: khoaMatches.slice(0, 6).map((item) => ({
        value: item.value,
        tenHienThi: item.tenHienThi,
        tenToaNha: item.tenToaNha,
        tenTangHienThi: item.tenTangHienThi,
        tomTatTang: item.tomTatTang,
        tongMay: item.tongMay,
        soTangLoc: item.soTangLoc,
        mucTieuDinhVi: item.mucTieuDinhVi,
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
    khoaDinhViId,
    boTriPhong3D,
    mayChonId: banDangChon?.may.id ?? null,
    mayHoverId,
    viTriDatPreview,
    dangTaiMay: mayTinhKhoaQuery.isLoading,
  });

  // Cập nhật tọa độ các phần tử DOM nhãn 1:1 trực tiếp bằng composite-only `transform` (0 re-render!)
  const dongBoDomNhan = useCallback(
    (cam: CameraKienTruc3D, explodeT: number, viewW?: number) => {
      const s = sceneRef.current;
      const width = viewW ?? s.stageSize.width;
      const { height } = s.stageSize;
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
      const layoutKey = `${s.capXem}|${width}x${height}|${cam.yawDeg.toFixed(2)}|${cam.pitchDeg.toFixed(2)}|${cam.zoom.toFixed(3)}|${(cam.panX ?? 0).toFixed(1)}|${(cam.panY ?? 0).toFixed(1)}|${explodeT.toFixed(3)}|${s.tangHieuLucThuTu ?? 'none'}|${hoverZoomKey}|${locKey}|${s.khoaDinhViId ?? ''}|${s.tangNoiBatSet.size}|${s.tangDangChon?.thuTu ?? ''}|${s.tangRenderList.length}|${s.khoaRenderList.length}`;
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
          khoaDinhViId: s.khoaDinhViId,
          coLapVungDinhVi: false,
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

  // Vẽ đúng 1 khung hình Canvas Retina khóa DPR ổn định (0 lần cấp phát lại bộ đệm khi kéo/thả -> 60–120 FPS siêu mượt & luôn sắc nét!)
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
      const dpr = Math.min(Math.max(nativeDpr, 1.75), 2.5);
      const targetW = Math.round(s.stageSize.width * dpr);
      const targetH = Math.round(s.stageSize.height * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
      // Khớp tuyệt đối tỷ lệ backing-store với kích thước logic để không hở viền đen subpixel ở cạnh phải/đáy khi dpr lẻ
      ctx.setTransform(
        targetW / s.stageSize.width,
        0,
        0,
        targetH / s.stageSize.height,
        0,
        0,
      );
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
      const fullW = s.stageSize.width;
      const fullH = s.stageSize.height;
      const viewW = Math.max(360, fullW - cur.panelInsetRight);

      if (zoomLabelRef.current) {
        zoomLabelRef.current.textContent = `${Math.round(cur.zoom * 100)}%`;
      }

      if (s.capXem === 'toa-nha') {
        const kq = veToaNha10Tang3D({
          ctx,
          width: viewW,
          canvasWidth: fullW,
          height: fullH,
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
          animTime: animTimeRef.current,
          tangHoverAlpha: hoverGlowRef.current.alpha,
        });
        hitTangRef.current = kq.daGiacChieuTang;
        hitKhuNgoaiRef.current = kq.daGiacChieuKhuNgoai;
        dongBoDomNhan(cam, cur.explodeT, viewW);
      } else if (s.capXem === 'san-tang' && s.tangDangChon) {
        const kq = veMatCatTang3D({
          ctx,
          width: viewW,
          canvasWidth: fullW,
          height: fullH,
          isDark: s.laCheDoToi,
          camera: cam,
          thuTuTang: s.tangDangChon.thuTu,
          khoaList: s.khoaRenderList,
          khoaHoverId: s.khoaHoverId,
          khoaDinhViId: s.khoaDinhViId,
          coLapVungDinhVi: false,
          tatCaMaKhoaHienCo: s.tatCaMaKhoaSet,
          maKhoaLocSet: s.maKhoaLocSet ?? undefined,
        });
        hitKhoaRef.current = kq.daGiacChieuKhoa;
        dongBoDomNhan(cam, cur.explodeT, viewW);
      } else if (s.capXem === 'goc-phong' && !s.dangTaiMay) {
        const kq = veGocPhong3D({
          ctx,
          width: viewW,
          canvasWidth: fullW,
          height: fullH,
          isDark: s.laCheDoToi,
          camera: cam,
          kieuPhong: s.boTriPhong3D.kieuPhong,
          banVePhong: s.boTriPhong3D.banVePhong,
          danhSachBan: s.boTriPhong3D.danhSachBan,
          mayChonId: s.mayChonId,
          mayHoverId: s.mayHoverId,
          viTriDatPreview: s.viTriDatPreview,
        });
        hitMayRef.current = kq.daGiacChieuMay;
        const firstMayKey = kq.viTriNhanMay[0] ? `m-${kq.viTriNhanMay[0].mayId}` : '';
        const firstMayPin = firstMayKey ? pinElMapRef.current.get(firstMayKey) : undefined;
        const daGanMay = !firstMayPin || Boolean(firstMayPin.style.transform);
        const roomLayoutKey = `goc-phong|${Math.round(viewW)}x${fullH}|${cam.yawDeg.toFixed(2)}|${cam.pitchDeg.toFixed(2)}|${cam.zoom.toFixed(3)}|${(cam.panX ?? 0).toFixed(1)}|${(cam.panY ?? 0).toFixed(1)}|${kq.viTriNhanMay.length}|${s.mayChonId ?? ''}`;
        if (!daGanMay || roomLayoutKey !== lastPinLayoutKeyRef.current) {
          lastPinLayoutKeyRef.current = roomLayoutKey;
          const maySizeMap = pinSizeCacheRef.current;
          const pinInputs = kq.viTriNhanMay.map((it) => {
            const key = `m-${it.mayId}`;
            const cached = maySizeMap.get(key);
            return {
              ...it,
              anchorX: it.x,
              anchorY: it.y,
              x: it.labelX ?? it.x,
              y: it.labelY ?? it.y,
              w: cached?.w,
              h: cached?.h ?? 24,
            };
          });
          const pinResolved = chongDeNhan2D(
            pinInputs,
            viewW >= 640 ? 114 : 86,
            26,
            viewW,
            fullH,
          );
          for (const it of pinResolved) {
            const key = `m-${it.mayId}`;
            const btn = pinElMapRef.current.get(key);
            const cached = maySizeMap.get(key);
            const w = cached?.w ?? 96;
            const h = cached?.h ?? 24;
            const pillCenterY = it.ry - h * 0.5;
            if (btn) {
              btn.style.transform = `translate3d(${Math.round(it.rx - w * 0.5)}px, ${Math.round(it.ry - h)}px, 0)`;
            }
            const poly = lineElMapRef.current.get(key);
            const dot = dotElMapRef.current.get(key);
            if (poly && dot) {
              const dist = Math.hypot(it.rx - it.anchorX, pillCenterY - it.anchorY);
              if (dist >= 12) {
                poly.setAttribute(
                  'points',
                  `${it.anchorX.toFixed(1)},${it.anchorY.toFixed(1)} ${it.rx.toFixed(1)},${pillCenterY.toFixed(1)}`,
                );
                poly.style.opacity = '1';
                dot.setAttribute('cx', it.anchorX.toFixed(1));
                dot.setAttribute('cy', it.anchorY.toFixed(1));
                dot.style.opacity = '1';
              } else {
                poly.style.opacity = '0';
                dot.style.opacity = '0';
              }
            }
          }
        }
      }
    },
    [dongBoDomNhan],
  );

  // Kích hoạt vòng lặp vật lý mượt 60–120 FPS (bám tay 1:1 khi kéo, quán tính đầm tay, sáng tầng êm, tự quay 360° & 0% CPU khi đứng yên)
  const khoiChayVongLapMuot = useCallback(() => {
    if (rafIdRef.current !== null) return;
    lastFrameTsRef.current = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameTsRef.current) / 1000));
      lastFrameTsRef.current = now;

      const reducedMotion = reducedMotionRef.current;
      const s = sceneRef.current;
      const cur = currentAnimRef.current;
      const tgt = targetAnimRef.current;
      const dangKeoTrucTiep = Boolean(dragRef.current?.dragging || pinchRef.current);
      const dangTuQuay360 = autoOrbitRef.current && !reducedMotion && s.capXem === 'toa-nha' && !dangKeoTrucTiep;

      if (dangTuQuay360) {
        tgt.yawDeg += 10.5 * dt;
        animTimeRef.current += dt;
      } else if (!reducedMotion && !dragRef.current?.active && !pinchRef.current) {
        if (Math.abs(velRef.current.yaw) > 0.35 || Math.abs(velRef.current.pitch) > 0.35) {
          const decay = Math.exp(-3.8 * dt);
          tgt.yawDeg += velRef.current.yaw * dt;
          tgt.pitchDeg = clamp(tgt.pitchDeg + velRef.current.pitch * dt, PITCH_MIN, PITCH_MAX);
          velRef.current.yaw *= decay;
          velRef.current.pitch *= decay;
          if (Math.abs(velRef.current.yaw) < 0.35) velRef.current.yaw = 0;
          if (Math.abs(velRef.current.pitch) < 0.35) velRef.current.pitch = 0;
        }
        if (Math.abs(velRef.current.panX) > 2.5 || Math.abs(velRef.current.panY) > 2.5) {
          const panDecay = Math.exp(-4.8 * dt);
          const nextPan = gioiHanPan(
            tgt.panX + velRef.current.panX * dt,
            tgt.panY + velRef.current.panY * dt,
            tgt.zoom,
            s.stageSize.width,
            s.stageSize.height,
          );
          tgt.panX = nextPan.panX;
          tgt.panY = nextPan.panY;
          velRef.current.panX *= panDecay;
          velRef.current.panY *= panDecay;
          if (Math.abs(velRef.current.panX) < 3) velRef.current.panX = 0;
          if (Math.abs(velRef.current.panY) < 3) velRef.current.panY = 0;
        }
      } else if (reducedMotion) {
        velRef.current.yaw = 0;
        velRef.current.pitch = 0;
        velRef.current.panX = 0;
        velRef.current.panY = 0;
      }

      // Nội suy mượt cường độ phát sáng khi rê chuột qua tầng (0 -> 1) không giật cứng
      const targetHover = s.tangHoverThuTu !== null ? 1 : 0;
      if (reducedMotion) {
        hoverGlowRef.current.alpha = targetHover;
      } else {
        const hoverAlphaStep = 1 - Math.exp(-18 * dt);
        hoverGlowRef.current.alpha += (targetHover - hoverGlowRef.current.alpha) * hoverAlphaStep;
        if (Math.abs(targetHover - hoverGlowRef.current.alpha) < 0.015) {
          hoverGlowRef.current.alpha = targetHover;
        }
      }

      // Pha Track (khi đang kéo/chụm trực tiếp): bám tay 1:1 tức thì không bị trễ; Pha Release / Fly-to: giảm chấn mượt
      if (reducedMotion || dangKeoTrucTiep) {
        cur.yawDeg = tgt.yawDeg;
        cur.pitchDeg = tgt.pitchDeg;
        cur.panX = tgt.panX;
        cur.panY = tgt.panY;
        const zoomAlpha = reducedMotion ? 1 : 1 - Math.exp(-28 * dt);
        cur.zoom += (tgt.zoom - cur.zoom) * zoomAlpha;
        cur.explodeT += (tgt.explodeT - cur.explodeT) * zoomAlpha;
        cur.panelInsetRight += (tgt.panelInsetRight - cur.panelInsetRight) * (reducedMotion ? 1 : 1 - Math.exp(-15 * dt));
      } else {
        const alphaCam = 1 - Math.exp(-10.5 * dt);
        const alphaZoom = 1 - Math.exp(-13.5 * dt);
        const alphaPanel = 1 - Math.exp(-16 * dt);
        cur.yawDeg += (tgt.yawDeg - cur.yawDeg) * alphaCam;
        cur.pitchDeg += (tgt.pitchDeg - cur.pitchDeg) * alphaCam;
        cur.zoom += (tgt.zoom - cur.zoom) * alphaZoom;
        cur.panX += (tgt.panX - cur.panX) * alphaCam;
        cur.panY += (tgt.panY - cur.panY) * alphaCam;
        cur.explodeT += (tgt.explodeT - cur.explodeT) * alphaCam;
        cur.panelInsetRight += (tgt.panelInsetRight - cur.panelInsetRight) * alphaPanel;
      }

      const hasInertia =
        Math.abs(velRef.current.yaw) > 0.45 ||
        Math.abs(velRef.current.pitch) > 0.45 ||
        Math.abs(velRef.current.panX) > 3 ||
        Math.abs(velRef.current.panY) > 3;
      const hoverSettling = Math.abs(targetHover - hoverGlowRef.current.alpha) >= 0.015;
      const maxDiff = Math.max(
        Math.abs(tgt.yawDeg - cur.yawDeg),
        Math.abs(tgt.pitchDeg - cur.pitchDeg),
        Math.abs(tgt.zoom - cur.zoom) * 45,
        Math.abs(tgt.panX - cur.panX) * 0.45,
        Math.abs(tgt.panY - cur.panY) * 0.45,
        Math.abs(tgt.explodeT - cur.explodeT) * 45,
        Math.abs(tgt.panelInsetRight - cur.panelInsetRight) * 0.45,
      );

      if (!dangTuQuay360 && !dangKeoTrucTiep && !hasInertia && !hoverSettling && maxDiff < 0.045) {
        cur.yawDeg = tgt.yawDeg;
        cur.pitchDeg = tgt.pitchDeg;
        cur.zoom = tgt.zoom;
        cur.panX = tgt.panX;
        cur.panY = tgt.panY;
        cur.explodeT = tgt.explodeT;
        cur.panelInsetRight = tgt.panelInsetRight;
        hoverGlowRef.current.alpha = targetHover;
        veKhungHienTai(false);
        rafIdRef.current = null;
        return;
      }

      veKhungHienTai(true);
      rafIdRef.current = window.requestAnimationFrame(step);
    };

    rafIdRef.current = window.requestAnimationFrame(step);
  }, [veKhungHienTai]);

  const dungTuDongXoay360 = useCallback(() => {
    if (autoOrbitRef.current) {
      autoOrbitRef.current = false;
      setTuDongXoay360(false);
    }
  }, []);

  const batTatTuDongXoay360 = useCallback(() => {
    if (reducedMotionRef.current) {
      toast.info('Tự động xoay bị tắt do cài đặt giảm chuyển động.');
      return;
    }
    if (autoOrbitRef.current) {
      autoOrbitRef.current = false;
      setTuDongXoay360(false);
      return;
    }
    velRef.current.yaw = 0;
    velRef.current.pitch = 0;
    velRef.current.panX = 0;
    velRef.current.panY = 0;
    if (targetAnimRef.current.pitchDeg < 22) {
      targetAnimRef.current.pitchDeg = 64;
    }
    autoOrbitRef.current = true;
    setTuDongXoay360(true);
    setGocNhinDangChon(null);
    khoiChayVongLapMuot();
  }, [khoiChayVongLapMuot]);

  // Đặt đích camera mượt (không gọi setState liên tục)
  const datCameraDich = useCallback(
    (next: Partial<CameraKienTruc3D>, opts?: { ganNhat?: boolean; preset?: GocNhinPreset | null }) => {
      dungTuDongXoay360();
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
    [dungTuDongXoay360, khoiChayVongLapMuot],
  );

  const datPresetGocNhin = useCallback(
    (preset: GocNhinPreset) => {
      const s = sceneRef.current;
      const base =
        s.capXem === 'toa-nha' && preset === '3d' && s.tangNoiBatSet.size > 0
          ? CAMERA_CO_LAP_TOA_NHA
          : PRESET_CAMERA[s.capXem][preset];
      if (s.capXem === 'goc-phong' && s.boTriPhong3D.banVePhong) {
        const fit = tinhCameraVuaKhungPhong({
          width: s.stageSize.width,
          height: s.stageSize.height,
          roomW: s.boTriPhong3D.banVePhong.rw,
          roomD: s.boTriPhong3D.banVePhong.rd,
          yawDeg: base.yawDeg,
          pitchDeg: base.pitchDeg,
          minZoom: ZOOM_MIN,
          maxZoom: ZOOM_MAX,
        });
        dangCanVuaPhongRef.current = true;
        datCameraDich(
          { yawDeg: base.yawDeg, pitchDeg: base.pitchDeg, zoom: fit.zoom, panX: fit.panX, panY: fit.panY },
          { ganNhat: true, preset },
        );
        return;
      }
      if (s.capXem === 'san-tang' && s.tangDangChon && s.khoaDinhViId) {
        const maFocus = s.khoaDinhViId.startsWith('lien-ket:')
          ? s.khoaDinhViId.slice('lien-ket:'.length)
          : s.khoaRenderList.find((k) => k.id === s.khoaDinhViId)?.maKhoaPhong;
        if (maFocus) {
          const focusCam = tinhCameraCanGiuaVungTrenTang({
            width: s.stageSize.width,
            height: s.stageSize.height,
            thuTuTang: s.tangDangChon.thuTu,
            maKhoaPhong: maFocus,
            yawDeg: base.yawDeg,
            pitchDeg: base.pitchDeg,
          });
          if (focusCam) {
            datCameraDich(
              {
                yawDeg: base.yawDeg,
                pitchDeg: base.pitchDeg,
                zoom: focusCam.zoom,
                panX: focusCam.panX,
                panY: focusCam.panY,
              },
              { ganNhat: true, preset },
            );
            return;
          }
        }
      }
      datCameraDich(base, { ganNhat: true, preset });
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
      khoaDinhViId,
      boTriPhong3D,
      mayChonId: banDangChon?.may.id ?? null,
      mayHoverId,
      viTriDatPreview,
      dangTaiMay: mayTinhKhoaQuery.isLoading,
    };
    // Đo trước kích thước DOM nhãn đúng 1 lần khi danh sách/kích thước đổi để vòng lặp rAF 60–120 FPS đạt 0 forced reflow!
    const nextCache = pinSizeCacheRef.current;
    for (const [k, el] of pinElMapRef.current.entries()) {
      const w = el.offsetWidth;
      const h = el.offsetHeight;
      if (w > 0) nextCache.set(k, { w, h: h || 26 });
    }
    if (tangHoverThuTu !== hoverGlowRef.current.lastTang) {
      hoverGlowRef.current.lastTang = tangHoverThuTu;
      hoverGlowRef.current.alpha =
        tangHoverThuTu !== null ? (reducedMotionRef.current ? 1 : 0.28) : hoverGlowRef.current.alpha;
    }
    if (capXem !== 'toa-nha' && autoOrbitRef.current) {
      autoOrbitRef.current = false;
      setTuDongXoay360(false);
    }
    lastPinLayoutKeyRef.current = '';
    targetAnimRef.current.explodeT = cheDoXepTang === 'tach-tang' ? 1 : 0;
    veKhungHienTai();
    const cur = currentAnimRef.current;
    const tgt = targetAnimRef.current;
    const targetHover = tangHoverThuTu !== null ? 1 : 0;
    const canNoiSuy =
      autoOrbitRef.current ||
      Math.abs(targetHover - hoverGlowRef.current.alpha) >= 0.015 ||
      Math.abs(tgt.explodeT - cur.explodeT) >= 0.01 ||
      Math.abs(tgt.yawDeg - cur.yawDeg) >= 0.02 ||
      Math.abs(tgt.pitchDeg - cur.pitchDeg) >= 0.02 ||
      Math.abs(tgt.zoom - cur.zoom) >= 0.002 ||
      Math.abs(tgt.panX - cur.panX) >= 0.1 ||
      Math.abs(tgt.panY - cur.panY) >= 0.1 ||
      Math.abs(velRef.current.yaw) > 0.35 ||
      Math.abs(velRef.current.pitch) > 0.35 ||
      Math.abs(velRef.current.panX) > 3 ||
      Math.abs(velRef.current.panY) > 3;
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
    khoaDinhViId,
    boTriPhong3D,
    banDangChon?.may.id,
    mayHoverId,
    viTriDatPreview,
    mayTinhKhoaQuery.isLoading,
    cheDoXepTang,
    veKhungHienTai,
    khoiChayVongLapMuot,
  ]);

  // Tự động giữ toàn bộ phòng vừa khung với lề nhỏ khi đổi phòng hoặc đổi kích thước cửa sổ trong chế độ Xem chi tiết
  useEffect(() => {
    if (capXem !== 'goc-phong' || !dangCanVuaPhongRef.current || !boTriPhong3D.banVePhong) return;
    const tgt = targetAnimRef.current;
    const fit = tinhCameraVuaKhungPhong({
      width: stageSize.width,
      height: stageSize.height,
      roomW: boTriPhong3D.banVePhong.rw,
      roomD: boTriPhong3D.banVePhong.rd,
      yawDeg: tgt.yawDeg,
      pitchDeg: tgt.pitchDeg,
      minZoom: ZOOM_MIN,
      maxZoom: ZOOM_MAX,
    });
    const clamped = gioiHanPan(fit.panX, fit.panY, fit.zoom, stageSize.width, stageSize.height);
    if (
      Math.abs(tgt.zoom - fit.zoom) > 0.015 ||
      Math.abs(tgt.panX - clamped.panX) > 2 ||
      Math.abs(tgt.panY - clamped.panY) > 2
    ) {
      datCameraDich({ zoom: fit.zoom, panX: clamped.panX, panY: clamped.panY });
    }
  }, [
    capXem,
    boTriPhong3D.banVePhong,
    stageSize.width,
    stageSize.height,
    datCameraDich,
  ]);

  // Khi mở liên kết trực tiếp tới một máy tính cụ thể (?may=... từ Hồ sơ máy tính / Tìm kiếm): tự đưa đúng máy vào giữa vùng nhìn
  useEffect(() => {
    if (capXem !== 'goc-phong' || !pendingAutoFocusMayRef.current || !boTriPhong3D.banVePhong) return;
    const targetMayId = pendingAutoFocusMayRef.current;
    const banTarget = boTriPhong3D.danhSachBan.find((b) => b.may.id === targetMayId);
    if (!banTarget) return;
    pendingAutoFocusMayRef.current = null;
    dangCanVuaPhongRef.current = false;
    const tgt = targetAnimRef.current;
    const fit = tinhCameraVuaKhungPhong({
      width: stageSize.width,
      height: stageSize.height,
      roomW: boTriPhong3D.banVePhong.rw,
      roomD: boTriPhong3D.banVePhong.rd,
      yawDeg: tgt.yawDeg,
      pitchDeg: tgt.pitchDeg,
      minZoom: ZOOM_MIN,
      maxZoom: ZOOM_MAX,
    });
    const targetZoom = clamp(Math.max(tgt.zoom, fit.zoom * 1.15), ZOOM_MIN, ZOOM_MAX);
    const focus = tinhCameraCanGiuaMay({
      width: stageSize.width,
      height: stageSize.height,
      roomW: boTriPhong3D.banVePhong.rw,
      roomD: boTriPhong3D.banVePhong.rd,
      banX: banTarget.x,
      banY: banTarget.y,
      yawDeg: tgt.yawDeg,
      pitchDeg: tgt.pitchDeg,
      zoom: targetZoom,
    });
    const clamped = gioiHanPan(focus.panX, focus.panY, targetZoom, stageSize.width, stageSize.height);
    datCameraDich({ zoom: targetZoom, panX: clamped.panX, panY: clamped.panY });
  }, [
    capXem,
    boTriPhong3D.banVePhong,
    boTriPhong3D.danhSachBan,
    stageSize.width,
    stageSize.height,
    datCameraDich,
  ]);

  // Cuộn chuột / chụm trackpad để phóng to – thu nhỏ hướng đúng về vị trí con trỏ (non-passive để chặn cuộn trang)
  useEffect(() => {
    if (!stageNode) return;
    const xuLyWheel = (e: WheelEvent) => {
      e.preventDefault();
      dungTuDongXoay360();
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
      const viewW = Math.max(360, rect.width - currentAnimRef.current.panelInsetRight);
      const mx = e.clientX - rect.left - viewW * 0.5;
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
      dangCanVuaPhongRef.current = false;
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
  }, [stageNode, anPopover3DNgay, dungTuDongXoay360, khoiChayVongLapMuot]);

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

  // Điều hướng 3 cấp: bay máy mượt theo cung ngắn nhất (yaw/pitch + push-in zoom 0.88 -> 1.0) thay vì cắt góc cứng
  const chuyenCapCamera = useCallback(
    (capMoi: CapXem3D, camOverride?: Required<CameraKienTruc3D>) => {
      dungTuDongXoay360();
      velRef.current.yaw = 0;
      velRef.current.pitch = 0;
      velRef.current.panX = 0;
      velRef.current.panY = 0;
      const def = camOverride ?? CAMERA_MAC_DINH[capMoi];
      const cur = currentAnimRef.current;
      const tgt = targetAnimRef.current;
      const nearestYaw = chuanHoaGocGanNhat(cur.yawDeg, def.yawDeg);
      cur.zoom = Math.max(0.84, def.zoom - 0.11);
      cur.panX = def.panX;
      cur.panY = def.panY;
      tgt.yawDeg = nearestYaw;
      tgt.pitchDeg = def.pitchDeg;
      tgt.zoom = def.zoom;
      tgt.panX = def.panX;
      tgt.panY = def.panY;
      setGocNhinDangChon('3d');
      setCheDoChuotTrai('orbit');
      khoiChayVongLapMuot();
    },
    [dungTuDongXoay360, khoiChayVongLapMuot],
  );

  const veToaNha = useCallback(() => {
    anPopover3DNgay();
    dangCanVuaPhongRef.current = false;
    setHuongPanelPhai(capXem !== 'toa-nha' && Boolean(khoaLoc3D) ? 'back' : 'none');
    setTangThuTuChon(null);
    setKhoaChonId(null);
    setMucTieuDinhVi(null);
    setPhongChonId(null);
    setMayChonId(null);
    setMayDangDatViTri(null);
    setViTriDatPreview(null);
    setKhoaHoverId(null);
    setMayHoverId(null);
    if (capXem !== 'toa-nha') {
      skipNextCapCameraResetRef.current = true;
      setCapXem('toa-nha');
    }
    chuyenCapCamera(
      'toa-nha',
      khoaLoc3D ? CAMERA_CO_LAP_TOA_NHA : CAMERA_MAC_DINH['toa-nha'],
    );
    luiVeHoacDieuHuong(router, taoUrl3D({ cap: 'toa-nha', khoaLoc: khoaLoc3D }), {
      thayTheNeuKhongKhop: true,
    });
  }, [anPopover3DNgay, capXem, chuyenCapCamera, khoaLoc3D, router, taoUrl3D]);

  const xuLyChonKhoa3D = useCallback(
    (val: string) => {
      const panelDangMo =
        capXem !== 'toa-nha' || tangThuTuChon !== null || Boolean(khoaLoc3D);
      setHuongPanelPhai(panelDangMo && Boolean(val) ? 'fade' : 'none');
      setKhoaLoc3D(val);
      setMucTieuDinhVi(null);
      setMayDangDatViTri(null);
      setViTriDatPreview(null);
      dangCanVuaPhongRef.current = false;
      anPopover3DNgay();
      if (val) {
        setTangThuTuChon(null);
        setKhoaChonId(null);
        setPhongChonId(null);
        setMayChonId(null);
        setKhoaHoverId(null);
        setMayHoverId(null);
        if (capXem !== 'toa-nha') {
          skipNextCapCameraResetRef.current = true;
          setCapXem('toa-nha');
          chuyenCapCamera('toa-nha', CAMERA_CO_LAP_TOA_NHA);
        } else {
          datCameraDich(CAMERA_CO_LAP_TOA_NHA, { ganNhat: true, preset: '3d' });
        }
        thayTheUrlAnToan(router, taoUrl3D({ cap: 'toa-nha', khoaLoc: val }));
      } else {
        if (capXem === 'toa-nha') {
          datCameraDich(CAMERA_MAC_DINH['toa-nha'], { ganNhat: true, preset: '3d' });
          thayTheUrlAnToan(router, taoUrl3D({ cap: 'toa-nha', khoaLoc: '' }));
        } else if (capXem === 'san-tang' && tangThuTuChon !== null) {
          thayTheUrlAnToan(router, taoUrl3D({ cap: 'san-tang', tang: tangThuTuChon, khoaLoc: '' }));
        } else if (capXem === 'goc-phong' && khoaChonId) {
          thayTheUrlAnToan(
            router,
            taoUrl3D({
              cap: 'goc-phong',
              tang: tangThuTuChon,
              khoa: khoaChonId,
              phong: phongChonId,
              may: mayChonId,
              khoaLoc: '',
            }),
          );
        }
      }
    },
    [
      anPopover3DNgay,
      capXem,
      chuyenCapCamera,
      datCameraDich,
      khoaChonId,
      khoaLoc3D,
      mayChonId,
      phongChonId,
      router,
      tangThuTuChon,
      taoUrl3D,
    ],
  );

  const vaoSanTang = useCallback(
    (thuTu: number, opts?: { thayThe?: boolean; khoaLocOverride?: string }) => {
      const dangOGocPhong = capXem === 'goc-phong';
      const panelDangMo =
        capXem !== 'toa-nha' || tangThuTuChon !== null || Boolean(khoaLoc3D);
      if (!panelDangMo) {
        setHuongPanelPhai('none');
      } else if (dangOGocPhong) {
        setHuongPanelPhai('back');
      } else if (capXem === 'san-tang' && tangThuTuChon !== null && tangThuTuChon !== thuTu) {
        setHuongPanelPhai(thuTu > tangThuTuChon ? 'up' : 'down');
      } else {
        setHuongPanelPhai('forward');
      }
      anPopover3DNgay();
      dangCanVuaPhongRef.current = false;
      setTangThuTuChon(thuTu);
      setKhoaChonId(null);
      setMucTieuDinhVi(null);
      setPhongChonId(null);
      setMayChonId(null);
      setMayDangDatViTri(null);
      setViTriDatPreview(null);
      setCapXem('san-tang');
      setKhoaHoverId(null);
      setMayHoverId(null);

      const khoaLocHieuLuc =
        opts?.khoaLocOverride !== undefined ? opts.khoaLocOverride : khoaLoc3D;
      // Nếu đang lọc cô lập đa tầng (VD: tìm CNTT -> hiện 2 tầng T1 & T2 -> bấm mở Tầng 2): tự phóng vừa & căn giữa đúng vùng phòng thuộc khoa đang lọc!
      const hinhTang = HINH_HOC_SAN_TANG[thuTu];
      const vungKhopLoc =
        khoaLocHieuLuc && maKhoaLocSet && hinhTang
          ? Object.entries(hinhTang.vungKhoa).filter(
              ([ma, vung]) =>
                maKhoaLocSet.has(ma) ||
                Boolean(vung.khoaLienKet && maKhoaLocSet.has(vung.khoaLienKet.maKhoa)),
            )
          : [];
      if (vungKhopLoc.length === 1) {
        const [maDuyNhat] = vungKhopLoc[0];
        const baseCam = CAMERA_MAC_DINH['san-tang'];
        const stage = sceneRef.current.stageSize;
        const focusCam = tinhCameraCanGiuaVungTrenTang({
          width: stage.width,
          height: stage.height,
          thuTuTang: thuTu,
          maKhoaPhong: maDuyNhat,
          yawDeg: baseCam.yawDeg,
          pitchDeg: baseCam.pitchDeg,
        });
        if (focusCam) {
          skipNextCapCameraResetRef.current = true;
          const clampedPan = gioiHanPan(
            focusCam.panX,
            focusCam.panY,
            focusCam.zoom,
            stage.width,
            stage.height,
          );
          const cur = currentAnimRef.current;
          cur.yawDeg = baseCam.yawDeg;
          cur.pitchDeg = baseCam.pitchDeg;
          cur.zoom = Math.max(0.95, focusCam.zoom - 0.2);
          cur.panX = clampedPan.panX * 0.7;
          cur.panY = clampedPan.panY * 0.7;
          setGocNhinDangChon('3d');
          setCheDoChuotTrai('orbit');
          datCameraDich({
            yawDeg: baseCam.yawDeg,
            pitchDeg: baseCam.pitchDeg,
            zoom: focusCam.zoom,
            panX: clampedPan.panX,
            panY: clampedPan.panY,
          });
        } else {
          chuyenCapCamera('san-tang');
        }
      } else {
        chuyenCapCamera('san-tang');
      }
      const nextUrl = taoUrl3D({ cap: 'san-tang', tang: thuTu, khoaLoc: khoaLocHieuLuc });
      if (opts?.thayThe) {
        thayTheUrlAnToan(router, nextUrl);
      } else if (dangOGocPhong) {
        luiVeHoacDieuHuong(router, nextUrl);
      } else {
        dayUrlAnToan(router, nextUrl);
      }
    },
    [
      anPopover3DNgay,
      capXem,
      chuyenCapCamera,
      datCameraDich,
      khoaLoc3D,
      maKhoaLocSet,
      router,
      tangThuTuChon,
      taoUrl3D,
    ],
  );

  // Khi chọn kết quả tìm kiếm bất kỳ phòng/khoa/phân khu nào trên toàn hệ thống: mở đúng tầng, đưa phòng vào giữa vùng nhìn và làm nổi bật đường bao
  const dinhViPhongTrenMatBang = useCallback(
    (mucTieu: MucTieuDinhViPhong) => {
      anPopover3DNgay();
      setMoGoiYTim(false);
      setTuKhoaTim('');
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
      if (mucTieu.thuTuTang < 0) {
        // Khu nhà độc lập ngoài trời trong khuôn viên (như Trung tâm Tiêm chủng): nổi bật ngay trên cấp Tòa nhà kèm nút Xem chi tiết
        setKhoaLoc3D('');
        setTangThuTuChon(null);
        setKhoaChonId(null);
        setPhongChonId(null);
        setMayChonId(null);
        setMucTieuDinhVi(mucTieu);
        setKhuNgoaiHoverMa(mucTieu.khoa.maKhoaPhong);
        if (capXem !== 'toa-nha') {
          setCapXem('toa-nha');
          chuyenCapCamera('toa-nha', CAMERA_MAC_DINH['toa-nha']);
          dayUrlAnToan(router, taoUrl3D({ cap: 'toa-nha', khoaLoc: '' }));
        } else if (khoaLoc3D) {
          thayTheUrlAnToan(router, taoUrl3D({ cap: 'toa-nha', khoaLoc: '' }));
        }
        return;
      }

      const giuHuongHienTai = capXem === 'san-tang';
      const targetYaw = giuHuongHienTai
        ? targetAnimRef.current.yawDeg
        : CAMERA_MAC_DINH['san-tang'].yawDeg;
      const targetPitch = giuHuongHienTai
        ? targetAnimRef.current.pitchDeg
        : CAMERA_MAC_DINH['san-tang'].pitchDeg;

      setKhoaLoc3D('');
      setTangThuTuChon(mucTieu.thuTuTang);
      setKhoaChonId(null);
      setPhongChonId(null);
      setMayChonId(null);
      setKhoaHoverId(null);
      setMayHoverId(null);
      setMayDangDatViTri(null);
      setViTriDatPreview(null);
      setMucTieuDinhVi(mucTieu);
      dangCanVuaPhongRef.current = false;

      if (capXem !== 'san-tang') {
        skipNextCapCameraResetRef.current = true;
        setCapXem('san-tang');
      }

      const stage = sceneRef.current.stageSize;
      const focusCam = tinhCameraCanGiuaVungTrenTang({
        width: stage.width,
        height: stage.height,
        thuTuTang: mucTieu.thuTuTang,
        maKhoaPhong: mucTieu.maVung,
        yawDeg: targetYaw,
        pitchDeg: targetPitch,
      });
      const nextZoom = focusCam?.zoom ?? 1.68;
      const clampedPan = gioiHanPan(
        focusCam?.panX ?? 0,
        focusCam?.panY ?? 0,
        nextZoom,
        stage.width,
        stage.height,
      );

      if (!giuHuongHienTai) {
        const cur = currentAnimRef.current;
        cur.yawDeg = targetYaw;
        cur.pitchDeg = targetPitch;
        cur.zoom = Math.max(0.95, nextZoom - 0.22);
        cur.panX = clampedPan.panX * 0.7;
        cur.panY = clampedPan.panY * 0.7;
      }
      setGocNhinDangChon(targetPitch < 14 ? 'bang' : '3d');
      datCameraDich({
        yawDeg: targetYaw,
        pitchDeg: targetPitch,
        zoom: nextZoom,
        panX: clampedPan.panX,
        panY: clampedPan.panY,
      });

      const nextUrl = taoUrl3D({ cap: 'san-tang', tang: mucTieu.thuTuTang, khoaLoc: '' });
      if (capXem === 'san-tang' && tangThuTuChon === mucTieu.thuTuTang) {
        thayTheUrlAnToan(router, nextUrl);
      } else {
        dayUrlAnToan(router, nextUrl);
      }
    },
    [anPopover3DNgay, capXem, chuyenCapCamera, datCameraDich, khoaLoc3D, router, tangThuTuChon, taoUrl3D],
  );

  // Thoát chế độ cô lập 1 phòng trên sàn tầng -> hiện lại đầy đủ toàn bộ mặt bằng tầng và thu camera về góc toàn tầng
  const thoatCoLapPhongTrenTang = useCallback(() => {
    anPopover3DNgay();
    setMucTieuDinhVi(null);
    setKhoaHoverId(null);
    setKhuNgoaiHoverMa(null);
    if (capXem === 'san-tang') {
      const keepYaw = targetAnimRef.current.yawDeg;
      const keepPitch = targetAnimRef.current.pitchDeg;
      datCameraDich({
        yawDeg: keepYaw,
        pitchDeg: keepPitch,
        zoom: CAMERA_MAC_DINH['san-tang'].zoom,
        panX: 0,
        panY: 0,
      });
    }
  }, [anPopover3DNgay, capXem, datCameraDich]);

  const taoMucTieuTuKhoa = useCallback(
    (khoa: KhoaTrongMoHinh, thuTuTang: number, tenTang?: string): MucTieuDinhViPhong => ({
      khoa,
      thuTuTang,
      maVung: khoa.maKhoaPhong,
      highlightId: khoa.id,
      phongId: null,
      tenHienThi: khoa.maKhoaPhong === 'PCNTT' ? 'Phòng CNTT' : boGhiChuNgoac(khoa.tenKhoaPhong),
      tenToaNha: khoa.tenToaNha,
      tenTang: tenTang ?? khoa.tenTang,
      soMay: khoa.tongMayTinh,
    }),
    [],
  );

  const taoMucTieuTuLienKet = useCallback(
    (
      lk: (typeof vungLienKetTangDangChon)[number],
      tang: { thuTu: number; tenTang: string },
    ): MucTieuDinhViPhong => ({
      khoa: lk.khoaGoc,
      thuTuTang: tang.thuTu,
      maVung: lk.ma,
      highlightId: lk.id,
      phongId: lk.phongGocId,
      tenHienThi: lk.tenHienThi,
      tenToaNha: lk.khoaGoc.tenToaNha,
      tenTang: tang.tenTang,
      soMay: lk.soMay,
    }),
    [],
  );

  const vaoGocPhong = useCallback(
    (
      khoa: KhoaTrongMoHinh,
      phongId?: string | null,
      mayId?: string | null,
      tangNguon?: number | null,
      opts?: { khoaLocOverride?: string },
    ) => {
      anPopover3DNgay();
      const panelDangMo =
        capXem !== 'toa-nha' || tangThuTuChon !== null || Boolean(khoaLoc3D);
      setHuongPanelPhai(panelDangMo ? 'forward' : 'none');
      const tangHienThi =
        typeof tangNguon === 'number' && tangNguon >= 0
          ? tangNguon
          : khoa.thuTuTang >= 0
            ? khoa.thuTuTang
            : null;
      // Khi bấm trực tiếp Phòng CNTT trên T2 hoặc Trung tâm Thẩm mỹ trên T7: mặc định mở đúng phòng chính của tầng đó
      const phongMacDinh =
        !phongId && !mayId && khoa.maKhoaPhong === 'PCNTT'
          ? (khoa.phongLamViec.find((p) => {
              const n = p.tenPhong.toLowerCase();
              return !n.includes('kiosk') && !n.includes('phòng họp');
            })?.id ?? null)
          : !phongId && !mayId && khoa.maKhoaPhong === 'QTM'
            ? (khoa.phongLamViec.find((p) => {
                const n = p.tenPhong.toLowerCase();
                return !n.includes('tầng 1') && !n.includes('tiếp nhận');
              })?.id ?? null)
            : !phongId && !mayId && khoa.maKhoaPhong === 'PTCKT'
              ? (khoa.phongLamViec.find((p) => !p.tenPhong.toLowerCase().includes('quầy thu'))?.id ??
                null)
              : (phongId ?? null);

      const tenPhongTarget =
        phongMacDinh === 'pcntt-kiosk-boc-so'
          ? 'Kiosk Bốc số'
          : phongMacDinh === 'pcntt-kiosk-thong-tin'
            ? 'Kiosk Thông tin'
            : (khoa.phongLamViec.find((p) => p.id === phongMacDinh)?.tenPhong ??
              khoa.phongLamViec[0]?.tenPhong ??
              khoa.tenKhoaPhong);

      // Giữ nguyên hướng mặt bằng (yawDeg, pitchDeg) khi chuyển từ sàn tầng sang Xem chi tiết phòng!
      const tuSanTang = capXem === 'san-tang';
      const keptYaw = tuSanTang
        ? targetAnimRef.current.yawDeg
        : CAMERA_MAC_DINH['goc-phong'].yawDeg;
      const keptPitch = tuSanTang
        ? targetAnimRef.current.pitchDeg
        : CAMERA_MAC_DINH['goc-phong'].pitchDeg;

      const banVeTarget = layBanVePhongCad3D(khoa.maKhoaPhong, tenPhongTarget);
      const stage = sceneRef.current.stageSize;
      const fitCam = tinhCameraVuaKhungPhong({
        width: stage.width,
        height: stage.height,
        roomW: banVeTarget.rw,
        roomD: banVeTarget.rd,
        yawDeg: keptYaw,
        pitchDeg: keptPitch,
        minZoom: ZOOM_MIN,
        maxZoom: ZOOM_MAX,
      });
      const clampedFit = gioiHanPan(
        fitCam.panX,
        fitCam.panY,
        fitCam.zoom,
        stage.width,
        stage.height,
      );

      if (tangHienThi !== null) {
        setTangThuTuChon(tangHienThi);
      }
      setMucTieuDinhVi(null);
      setKhoaChonId(khoa.id);
      setPhongChonId(phongMacDinh);
      setMayChonId(mayId ?? null);
      pendingAutoFocusMayRef.current = mayId ?? null;
      setMayDangDatViTri(null);
      setViTriDatPreview(null);
      setKhuNgoaiHoverMa(null);
      dangCanVuaPhongRef.current = !mayId;

      if (capXem !== 'goc-phong') {
        skipNextCapCameraResetRef.current = true;
        setCapXem('goc-phong');
      }

      // Phóng to mượt mà từ mặt bằng đang cô lập ra trọn khung phòng với khoảng lề nhỏ mà không xoay đảo hướng mặt bằng
      const cur = currentAnimRef.current;
      cur.yawDeg = keptYaw;
      cur.pitchDeg = keptPitch;
      cur.zoom = Math.max(ZOOM_MIN, fitCam.zoom * (tuSanTang ? 0.72 : 0.86));
      cur.panX = clampedFit.panX;
      cur.panY = clampedFit.panY;
      setGocNhinDangChon(keptPitch < 14 ? 'bang' : Math.abs(keptYaw - (-26)) < 2 && Math.abs(keptPitch - 46) < 2 ? '3d' : null);
      setCheDoChuotTrai(keptPitch < 14 ? 'pan' : 'orbit');
      datCameraDich({
        yawDeg: keptYaw,
        pitchDeg: keptPitch,
        zoom: fitCam.zoom,
        panX: clampedFit.panX,
        panY: clampedFit.panY,
      });

      const nextUrl = taoUrl3D({
        cap: 'goc-phong',
        tang: tangHienThi,
        khoa: khoa.id,
        phong: phongMacDinh,
        may: mayId ?? null,
        khoaLoc: opts?.khoaLocOverride !== undefined ? opts.khoaLocOverride : khoaLoc3D,
      });
      dayUrlAnToan(router, nextUrl);
    },
    [anPopover3DNgay, capXem, datCameraDich, khoaLoc3D, router, tangThuTuChon, taoUrl3D],
  );

  // Tương tác 2 bước thống nhất toàn hệ thống trên Sàn tầng:
  // - Chấm lần 1 vào một phòng: cô lập chỉ riêng mặt bằng phòng đó ngay trên tầng + phóng vừa & căn giữa.
  // - Chấm lần 2 vào chính phòng đang cô lập: phóng to mặt bằng phòng đó kèm toàn bộ vị trí máy & mã tài sản.
  const xuLyChonPhongTrenTang = useCallback(
    (mucTieu: MucTieuDinhViPhong) => {
      const daCoLapBoiBoLoc = Boolean(
        maKhoaLocSet &&
          (maKhoaLocSet.has(mucTieu.maVung) || maKhoaLocSet.has(mucTieu.khoa.maKhoaPhong)),
      );
      if (daCoLapBoiBoLoc || (khoaDinhViId && khoaDinhViId === mucTieu.highlightId)) {
        vaoGocPhong(mucTieu.khoa, mucTieu.phongId, null, mucTieu.thuTuTang);
        return;
      }
      dinhViPhongTrenMatBang(mucTieu);
    },
    [dinhViPhongTrenMatBang, khoaDinhViId, maKhoaLocSet, vaoGocPhong],
  );

  const chonPhongTrongKhoa = useCallback(
    (nextPhongId: string) => {
      setPhongChonId(nextPhongId);
      setMayChonId(null);
      setMayDangDatViTri(null);
      setViTriDatPreview(null);
      dangCanVuaPhongRef.current = true;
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
      setMayDangDatViTri(null);
      setViTriDatPreview(null);
      // Đưa đúng máy tính được chọn vào vùng nhìn và giữ nguyên hướng mặt bằng
      const banTarget = boTriPhong3D.danhSachBan.find((b) => b.may.id === nextMayId);
      if (banTarget && boTriPhong3D.banVePhong && capXem === 'goc-phong') {
        dangCanVuaPhongRef.current = false;
        const stage = sceneRef.current.stageSize;
        const tgt = targetAnimRef.current;
        const fit = tinhCameraVuaKhungPhong({
          width: stage.width,
          height: stage.height,
          roomW: boTriPhong3D.banVePhong.rw,
          roomD: boTriPhong3D.banVePhong.rd,
          yawDeg: tgt.yawDeg,
          pitchDeg: tgt.pitchDeg,
          minZoom: ZOOM_MIN,
          maxZoom: ZOOM_MAX,
        });
        const targetZoom = clamp(Math.max(tgt.zoom, fit.zoom * 1.12), ZOOM_MIN, ZOOM_MAX);
        const focus = tinhCameraCanGiuaMay({
          width: stage.width,
          height: stage.height,
          roomW: boTriPhong3D.banVePhong.rw,
          roomD: boTriPhong3D.banVePhong.rd,
          banX: banTarget.x,
          banY: banTarget.y,
          yawDeg: tgt.yawDeg,
          pitchDeg: tgt.pitchDeg,
          zoom: targetZoom,
        });
        const clamped = gioiHanPan(focus.panX, focus.panY, targetZoom, stage.width, stage.height);
        datCameraDich({ zoom: targetZoom, panX: clamped.panX, panY: clamped.panY });
      }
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
    [
      boTriPhong3D.banVePhong,
      boTriPhong3D.danhSachBan,
      capXem,
      datCameraDich,
      khoaChonId,
      khoaDangChon,
      phongChonId,
      phongHieuLuc?.id,
      router,
      tangThuTuChon,
      taoUrl3D,
    ],
  );

  const goBoMayKhoiSoDo = useCallback(
    (may: MayTinhListItem) => {
      if (!khoaBoTriKey || !coTheQuanLyBoTri) return;
      capNhatBoTriMutation.mutate({
        mayTinhId: may.id,
        payload: {
          khoaPhongKey: khoaBoTriKey,
          toaDoX: null,
          toaDoY: null,
          huongQuay: null,
          daThietLapHuong: false,
          anKhoiSoDo: true,
        },
        thongBao: `Đã gỡ ${may.maTaiSan} khỏi sơ đồ.`,
      });
      if (mayChonId === may.id) {
        setMayChonId(null);
      }
    },
    [capNhatBoTriMutation, coTheQuanLyBoTri, khoaBoTriKey, mayChonId],
  );

  const batDauDatViTriMay = useCallback(
    (may: MayTinhListItem, gocMacDinh = 0) => {
      anPopover3DNgay();
      setMayDangDatViTri(may);
      setGocDatMoi(gocMacDinh);
      setViTriDatPreview(null);
      if (boTriPhong3D.banVePhong && capXem === 'goc-phong') {
        const stage = sceneRef.current.stageSize;
        const tgt = targetAnimRef.current;
        const fit = tinhCameraVuaKhungPhong({
          width: stage.width,
          height: stage.height,
          roomW: boTriPhong3D.banVePhong.rw,
          roomD: boTriPhong3D.banVePhong.rd,
          yawDeg: tgt.yawDeg,
          pitchDeg: tgt.pitchDeg,
          minZoom: ZOOM_MIN,
          maxZoom: ZOOM_MAX,
        });
        const clamped = gioiHanPan(fit.panX, fit.panY, fit.zoom, stage.width, stage.height);
        dangCanVuaPhongRef.current = true;
        datCameraDich({ zoom: fit.zoom, panX: clamped.panX, panY: clamped.panY });
      }
    },
    [anPopover3DNgay, boTriPhong3D.banVePhong, capXem, datCameraDich],
  );

  const huyDatViTriMay = useCallback(() => {
    setMayDangDatViTri(null);
    setViTriDatPreview(null);
  }, []);

  const [prevUrlKey3D, setPrevUrlKey3D] = useState(
    `${urlCapParam ?? ''}|${urlTangNum ?? ''}|${urlKhoaParam ?? ''}|${urlPhongParam ?? ''}|${urlMayParam ?? ''}|${urlKhoaLocParam}`,
  );
  const urlKey3D = `${urlCapParam ?? ''}|${urlTangNum ?? ''}|${urlKhoaParam ?? ''}|${urlPhongParam ?? ''}|${urlMayParam ?? ''}|${urlKhoaLocParam}`;
  if (urlKey3D !== prevUrlKey3D) {
    setPrevUrlKey3D(urlKey3D);
    if (urlKhoaLocParam !== khoaLoc3D) {
      setKhoaLoc3D(urlKhoaLocParam);
    }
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
    if (skipNextCapCameraResetRef.current) {
      skipNextCapCameraResetRef.current = false;
      return;
    }
    velRef.current.yaw = 0;
    velRef.current.pitch = 0;
    velRef.current.panX = 0;
    velRef.current.panY = 0;
    if (capXem === 'goc-phong') {
      dangCanVuaPhongRef.current = !mayChonId;
    }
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
  }, [capXem, huyHenAnPopover3D, khoaLoc3D, khoiChayVongLapMuot, mayChonId]);

  const nhayToiMayTuTimKiem = useCallback(
    (may: MayTinhListItem) => {
      const khoa = tatCaKhoa.find((k) => k.id === may.khoaPhongId);
      setMoGoiYTim(false);
      setTuKhoaTim('');
      if (!khoa) return;
      if (khoa.maKhoaPhong === 'PCNTT') {
        const tenLower = `${may.tenMay} ${may.tenPhong ?? ''}`.toLowerCase();
        if (tenLower.includes('bốc số')) {
          vaoGocPhong(khoa, 'pcntt-kiosk-boc-so', may.id, 1);
          return;
        }
        if (tenLower.includes('thông tin')) {
          vaoGocPhong(khoa, 'pcntt-kiosk-thong-tin', may.id, 1);
          return;
        }
        if (tenLower.includes('phòng họp') || may.hostname.toLowerCase().includes('phop')) {
          const phongHopId =
            khoa.phongLamViec.find((p) => p.tenPhong.toLowerCase().includes('phòng họp'))?.id ??
            may.phongLamViecId;
          vaoGocPhong(khoa, phongHopId, may.id, 2);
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
      vaoSanTang(thuTu, { khoaLocOverride: '' });
    },
    [vaoSanTang],
  );

  const chonKhoaTuTimKiem = useCallback(
    (item: { value: string; mucTieuDinhVi: MucTieuDinhViPhong | null }) => {
      setMoGoiYTim(false);
      setTuKhoaTim('');
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
      if (item.mucTieuDinhVi) {
        dinhViPhongTrenMatBang(item.mucTieuDinhVi);
        return;
      }
      xuLyChonKhoa3D(item.value);
    },
    [dinhViPhongTrenMatBang, xuLyChonKhoa3D],
  );

  const xuLyEnterOTimKiem = useCallback(() => {
    if (ketQuaTimNhanh.tang.length > 0) {
      chonTangTuTimKiem(ketQuaTimNhanh.tang[0].tang.thuTu);
      return;
    }
    if (ketQuaTimNhanh.khoa.length > 0) {
      chonKhoaTuTimKiem(ketQuaTimNhanh.khoa[0]);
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
    dungTuDongXoay360();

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
        dangCanVuaPhongRef.current = false;
        const now = performance.now();
        const dt = Math.max(0.008, (now - d.lastTs) / 1000);
        if (d.mode === 'orbit') {
          const stepDx = e.clientX - d.lastX;
          const stepDy = e.clientY - d.lastY;
          const instYaw = clamp((-stepDx * 0.36) / dt, -320, 320);
          const instPitch = clamp((-stepDy * 0.25) / dt, -160, 160);
          d.velYaw = d.velYaw * 0.48 + instYaw * 0.52;
          d.velPitch = d.velPitch * 0.48 + instPitch * 0.52;
          targetAnimRef.current.yawDeg = d.startYaw - dx * 0.36;
          // Lực đàn hồi mềm (rubber-band) khi kéo quá biên góc nghiêng rồi nhả tay tự bật êm về khung chuẩn
          const rawPitch = d.startPitch - dy * 0.25;
          const elasticPitch =
            rawPitch < PITCH_MIN
              ? PITCH_MIN + (rawPitch - PITCH_MIN) * 0.22
              : rawPitch > PITCH_MAX
                ? PITCH_MAX + (rawPitch - PITCH_MAX) * 0.22
                : rawPitch;
          targetAnimRef.current.pitchDeg = clamp(elasticPitch, PITCH_MIN - 6, PITCH_MAX + 6);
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
              viTriKhuVuc: tangDangChon.tenTang,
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
              const locKhoaTrenTang =
                maKhoaLocSet &&
                ((kp.maKhoaPhong === 'PCNTT' && tangDangChon.thuTu === 2) ||
                  (kp.maKhoaPhong === 'QTM' && tangDangChon.thuTu === 7))
                  ? tomTatLocTheoTangMap.get(tangDangChon.thuTu)
                  : null;
              moPopover3D(taoDuLieuPopoverKhoa(kp, tangDangChon.tenTang, locKhoaTrenTang));
            }
          }
        } else {
          datHenAnPopover3D();
        }
      }
    } else if (capXem === 'goc-phong') {
      if (mayDangDatViTri && boTriPhong3D.banVePhong) {
        const cur = currentAnimRef.current;
        const rawPt = giaiToaDoPhongTuManHinh({
          screenX: lx,
          screenY: ly,
          width: Math.max(360, rect.width - cur.panelInsetRight),
          height: rect.height,
          camera: {
            yawDeg: cur.yawDeg,
            pitchDeg: cur.pitchDeg,
            zoom: cur.zoom,
            panX: cur.panX,
            panY: cur.panY,
          },
          roomW: boTriPhong3D.banVePhong.rw,
          roomD: boTriPhong3D.banVePhong.rd,
        });
        const cx = clamp(rawPt.x, 0.95, boTriPhong3D.banVePhong.rw - 0.95);
        const cy = clamp(rawPt.y, 0.95, boTriPhong3D.banVePhong.rd - 0.95);
        setViTriDatPreview({
          x: Number(cx.toFixed(2)),
          y: Number(cy.toFixed(2)),
          huongQuay: gocDatMoi,
        });
        return;
      }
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
        // Nhả tay: tự đàn hồi mượt về trong biên chuẩn [PITCH_MIN, PITCH_MAX] nếu vừa kéo lố rubber-band
        targetAnimRef.current.pitchDeg = clamp(targetAnimRef.current.pitchDeg, PITCH_MIN, PITCH_MAX);
        if (performance.now() - d.lastTs < 110) {
          velRef.current.yaw = d.velYaw;
          velRef.current.pitch = d.velPitch;
        }
        khoiChayVongLapMuot();
        setGocNhinDangChon(targetAnimRef.current.pitchDeg < 14 ? 'bang' : null);
      } else if (performance.now() - d.lastTs < 110) {
        velRef.current.panX = d.velPanX * 0.72;
        velRef.current.panY = d.velPanY * 0.72;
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
        if (kp) {
          xuLyChonPhongTrenTang(taoMucTieuTuKhoa(kp, THU_TU_KHU_NGOAI, 'Khu ngoài trời'));
        }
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
          setMucTieuDinhVi(null);
          setTangThuTuChon(hit.thuTu);
        }
      } else {
        if (tangThuTuChon !== null) setTangThuTuChon(null);
        if (mucTieuDinhVi) {
          setMucTieuDinhVi(null);
          setKhuNgoaiHoverMa(null);
        }
      }
    } else if (capXem === 'san-tang' && tangDangChon) {
      const hit = timIdTaiDiem(lx, ly, hitKhoaRef.current);
      if (hit) {
        const lk = vungLienKetTangDangChon.find((v) => v.id === hit.khoaId);
        if (lk) {
          xuLyChonPhongTrenTang(taoMucTieuTuLienKet(lk, tangDangChon));
          return;
        }
        const kp = tangDangChon.khoaList.find((k) => k.id === hit.khoaId);
        if (kp) {
          xuLyChonPhongTrenTang(taoMucTieuTuKhoa(kp, tangDangChon.thuTu, tangDangChon.tenTang));
        }
      } else if (mucTieuDinhVi) {
        // Chấm ra khoảng trống ngoài phòng đang cô lập -> hiện lại đầy đủ toàn bộ mặt bằng tầng
        thoatCoLapPhongTrenTang();
      }
    } else if (capXem === 'goc-phong') {
      if (mayDangDatViTri && boTriPhong3D.banVePhong && khoaBoTriKey) {
        const cur = currentAnimRef.current;
        const rawPt = giaiToaDoPhongTuManHinh({
          screenX: lx,
          screenY: ly,
          width: Math.max(360, rect.width - cur.panelInsetRight),
          height: rect.height,
          camera: {
            yawDeg: cur.yawDeg,
            pitchDeg: cur.pitchDeg,
            zoom: cur.zoom,
            panX: cur.panX,
            panY: cur.panY,
          },
          roomW: boTriPhong3D.banVePhong.rw,
          roomD: boTriPhong3D.banVePhong.rd,
        });
        const cx = Number(clamp(rawPt.x, 0.95, boTriPhong3D.banVePhong.rw - 0.95).toFixed(2));
        const cy = Number(clamp(rawPt.y, 0.95, boTriPhong3D.banVePhong.rd - 0.95).toFixed(2));
        const mayDat = mayDangDatViTri;
        const banHienTai = boTriPhong3D.danhSachBan.find((b) => b.may.id === mayDat.id);
        setViTriDatPreview({ x: cx, y: cy, huongQuay: gocDatMoi });
        setXacNhanBoTri({
          loai: 'luu-vi-tri',
          may: mayDat,
          tenHienThi: banHienTai?.tenHienThi ?? rutGonTenQuayTrongPhong(mayDat.tenMay),
          x: cx,
          y: cy,
          huongQuay: gocDatMoi,
        });
        return;
      }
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
        if (mayDangDatViTri) {
          e.preventDefault();
          huyDatViTriMay();
          return;
        }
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
          if (mucTieuDinhVi) {
            thoatCoLapPhongTrenTang();
            return;
          }
          veToaNha();
          return;
        }
        if (capXem === 'toa-nha' && mucTieuDinhVi) {
          e.preventDefault();
          setMucTieuDinhVi(null);
          setKhuNgoaiHoverMa(null);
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
    huyDatViTriMay,
    khoaDangChon,
    khoaLoc3D,
    mayDangDatViTri,
    moGoiYTim,
    mucTieuDinhVi,
    popover3D,
    tangThuTuChon,
    thoatCoLapPhongTrenTang,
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
    } else if (e.key === ' ' && capXem === 'toa-nha') {
      e.preventDefault();
      batTatTuDongXoay360();
    }
  }

  const hienPanelLocKhoaCap1 =
    capXem === 'toa-nha' && !tangDangChon && Boolean(khoaLoc3D) && phanBoLocTheoTang.length > 0;
  const hienPanelTangCap1 = capXem === 'toa-nha' && Boolean(tangDangChon);
  const hienPanelSanTang = capXem === 'san-tang' && Boolean(tangDangChon);
  const hienPanelGocPhong = capXem === 'goc-phong' && Boolean(khoaDangChon);
  const hienThanhPhai =
    hienPanelLocKhoaCap1 || hienPanelTangCap1 || hienPanelSanTang || hienPanelGocPhong;

  const tangMoRongKeys = useMemo(
    () =>
      capXem === 'toa-nha' && !hienPanelLocKhoaCap1 && tangDangChon ? [tangDangChon.thuTu] : [],
    [capXem, hienPanelLocKhoaCap1, tangDangChon],
  );

  const accordionTang = useFlipAccordion(tangMoRongKeys, {
    cardRadiusPx: 12,
    disabled: !hienThanhPhai || capXem !== 'toa-nha' || hienPanelLocKhoaCap1,
    exitingBg: 'var(--bg-inset)',
    exitingInsetX: 0,
    exitingOverlapTopPx: 4,
    exitingPaddingBottomPx: 4,
  });

  const lopChuyenPanelPhai =
    huongPanelPhai === 'forward'
      ? 'mac-panel-view-forward'
      : huongPanelPhai === 'back'
        ? 'mac-panel-view-back'
        : huongPanelPhai === 'up'
          ? 'mac-panel-view-up'
          : huongPanelPhai === 'down'
            ? 'mac-panel-view-down'
            : huongPanelPhai === 'fade'
              ? 'mac-panel-view-fade'
              : '';

  // Đồng bộ vùng nhìn 3D trượt mượt sang trái/giữa khi khung phải mở/đóng trên desktop >= 1280px (không cấp phát lại Canvas)
  useEffect(() => {
    const nextInset = hienThanhPhai && laDesktopXl ? 308 : 0;
    if (targetAnimRef.current.panelInsetRight === nextInset) return;
    targetAnimRef.current.panelInsetRight = nextInset;
    if (reducedMotionRef.current) {
      currentAnimRef.current.panelInsetRight = nextInset;
    }
    khoiChayVongLapMuot();
  }, [hienThanhPhai, laDesktopXl, khoiChayVongLapMuot]);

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
        thongDiep="Không thể tải dữ liệu sơ đồ tòa nhà."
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
        bieuTuong={Building2}
        tieuDe="Chưa có dữ liệu sơ đồ"
        moTa="Thêm tầng và khoa phòng để hiển thị mô hình 3D."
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

  const dangCheDoDiChuyen = gocNhinDangChon === 'bang' || cheDoChuotTrai === 'pan';

  return (
    <div className="space-y-2.5">
      {/* Dải điều hướng mảnh + tìm nhanh định vị 3D (không lặp tiêu đề trong sân khấu) */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <nav aria-label="Vị trí hiện tại trong mô hình 3D" className="flex flex-wrap items-center gap-1 text-xs">
          <button
            type="button"
            onClick={veToaNha}
            className={cn(
              'inline-flex h-[34px] items-center gap-1.5 rounded-full px-3 font-medium transition-colors cursor-pointer',
              capXem === 'toa-nha'
                ? 'bg-[var(--bg-subtle)] text-[var(--text-primary)]'
                : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]',
            )}
          >
            <Building2 className="h-3.5 w-3.5 text-[var(--text-muted)]" />
            <span>Tòa nhà</span>
          </button>

          {capXem !== 'toa-nha' && laKhoaNgoaiDangChon ? (
            <>
              <ChevronRight className="h-3.5 w-3.5 text-[var(--text-muted)]" />
              <span className="inline-flex h-[34px] items-center rounded-full px-2.5 font-medium text-[var(--text-secondary)]">
                Khu ngoài trời
              </span>
            </>
          ) : capXem !== 'toa-nha' && tangDangChon ? (
            <>
              <ChevronRight className="h-3.5 w-3.5 text-[var(--text-muted)]" />
              <button
                type="button"
                onClick={() => vaoSanTang(tangDangChon.thuTu)}
                className={cn(
                  'inline-flex h-[34px] min-w-[72px] sm:min-w-[80px] items-center justify-center whitespace-nowrap rounded-full px-3 font-medium transition-colors cursor-pointer',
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
              <span className="inline-flex h-[34px] items-center gap-1.5 rounded-full bg-[var(--primary-soft)] px-3 font-semibold text-[var(--primary)]">
                <MapPin className="h-3.5 w-3.5" />
                <span className="max-w-[190px] truncate sm:max-w-[260px]">
                  {rutGonTenKhoa(khoaDangChon.tenKhoaPhong)}
                </span>
              </span>
            </>
          ) : null}

          {khoaLoc3D && khoaLoc3DResolved.tenKhoaHienThi ? (
            <div className="ml-1 inline-flex h-[34px] items-center overflow-hidden rounded-full bg-[var(--primary-solid)] text-xs font-semibold text-[var(--text-on-primary)] shadow-[var(--shadow-subtle)]">
              <button
                type="button"
                onClick={veToaNha}
                title={
                  capXem !== 'toa-nha'
                    ? `Xem ${phanBoLocTheoTang.length} tầng`
                    : khoaLoc3DResolved.tenKhoaHienThi
                }
                className="inline-flex h-full items-center gap-1.5 pl-3 pr-2 transition-colors hover:bg-black/15 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/80"
              >
                <span className="max-w-[180px] truncate">
                  {capXem !== 'toa-nha' && phanBoLocTheoTang.length >= 2
                    ? `${rutGonTenKhoa(khoaLoc3DResolved.tenKhoaHienThi)} · ${phanBoLocTheoTang.length} tầng`
                    : rutGonTenKhoa(khoaLoc3DResolved.tenKhoaHienThi)}
                </span>
              </button>
              <button
                type="button"
                onClick={() => xuLyChonKhoa3D('')}
                aria-label={`Bỏ lọc ${khoaLoc3DResolved.tenKhoaHienThi}`}
                title="Bỏ lọc"
                className="inline-flex h-full w-7 items-center justify-center bg-black/10 transition-colors hover:bg-black/20 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/80"
              >
                <X className="h-3 w-3 shrink-0" aria-hidden="true" />
              </button>
            </div>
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
            className="w-full sm:w-auto sm:max-w-[220px]"
            options={tuyChonKhoa3D}
          />

          <MacSearchInput
            value={tuKhoaTim}
            onValueChange={(nextVal) => {
              setTuKhoaTim(nextVal);
              setMoGoiYTim(true);
            }}
            onClear={() => {
              setTuKhoaTim('');
              setMoGoiYTim(false);
            }}
            clearAriaLabel="Xóa từ khóa định vị"
            onFocus={() => setMoGoiYTim(true)}
            onBlur={() => setTimeout(() => setMoGoiYTim(false), 180)}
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
              }
            }}
            placeholder="Tìm tầng, khoa, máy, IP..."
            aria-label="Tìm tầng, khoa phòng hoặc máy tính để định vị trên mô hình 3D"
          >
          {moGoiYTim && tuKhoaTim.trim().length >= 1 ? (
            <div className="mac-glass-popup absolute left-0 right-0 top-[calc(100%+6px)] z-40 overflow-hidden py-2.5 pr-1.5 sm:left-auto sm:w-[360px]">
              <div className="mac-scroll-clean max-h-[346px] overflow-y-auto overscroll-contain pl-2.5 pr-1.5">
              {/* Nhóm 1: Tầng tòa nhà (VD: "tầng 1", "t1", "hầm") + hiển thị liền các khoa & Kiosk trên tầng */}
              {ketQuaTimNhanh.tang.length > 0 ? (
                <div className="mb-1.5 space-y-1">
                  <div className="px-2 pt-0.5 text-xs font-semibold text-[var(--text-muted)]">
                    Tầng
                  </div>
                  {ketQuaTimNhanh.tang.map((item, idx) => (
                    <div
                      key={item.tang.id}
                      className="rounded-[var(--radius-8)] bg-[var(--bg-inset)] p-1"
                    >
                      <button
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => chonTangTuTimKiem(item.tang.thuTu)}
                        className="flex w-full items-center justify-between gap-2 rounded-[var(--radius-6)] px-2 py-1.5 text-left text-xs transition-colors hover:bg-[var(--bg-subtle)] cursor-pointer"
                      >
                        <div className="flex min-w-0 items-center gap-2">
                          <span className="inline-flex min-w-[32px] justify-center rounded-md bg-[var(--primary-solid)] px-1.5 py-0.5 font-mono text-xs font-bold text-[var(--text-on-primary)]">
                            {item.nhanNgan}
                          </span>
                          <div className="min-w-0">
                            <span className="block truncate font-semibold text-[var(--text-primary)]">
                              {item.tang.tenTang}
                            </span>
                            <span className="block truncate text-xs text-[var(--text-secondary)]">
                              {item.tongDonVi > 0
                                ? `${item.tongDonVi} đơn vị · ${dinhDangSo(item.soMayHienThi)} máy`
                                : `${dinhDangSo(item.soMayHienThi)} máy`}
                            </span>
                          </div>
                        </div>
                        <span className="shrink-0 rounded-full bg-[var(--bg-surface)] px-2 py-0.5 text-xs font-semibold text-[var(--text-primary)] shadow-[var(--shadow-subtle)]">
                          Mở tầng
                        </span>
                      </button>

                      {/* Khi khớp rõ 1 tầng cụ thể, liệt kê liền danh sách khoa/Kiosk & số máy ngay trong ô tìm kiếm */}
                      {idx === 0 && item.donViPreview.length > 0 ? (
                        <div className="mt-1 flex flex-wrap gap-1 px-1.5 pb-1 pt-1">
                          {item.donViPreview.map((dv) => (
                            <button
                              key={dv.id}
                              type="button"
                              onMouseDown={(e) => e.preventDefault()}
                              onClick={() => {
                                setMoGoiYTim(false);
                                setTuKhoaTim('');
                                setKhoaLoc3D('');
                                vaoGocPhong(dv.kp, dv.phongId, null, dv.tangNguon, {
                                  khoaLocOverride: '',
                                });
                              }}
                              className="inline-flex max-w-full items-center gap-1 rounded-full bg-[var(--bg-surface)] px-2 py-0.5 text-xs font-medium text-[var(--text-primary)] shadow-[var(--shadow-subtle)] transition-[background-color,transform] duration-150 ease-[var(--ease-out)] hover:bg-[var(--bg-subtle)] active:scale-[0.97] cursor-pointer"
                            >
                              <span className="max-w-[128px] truncate">{dv.ten}</span>
                              <span className="font-mono text-xs font-semibold tabular-nums text-[var(--text-secondary)]">
                                {dv.soMay}
                              </span>
                            </button>
                          ))}
                          {item.tongDonVi > item.donViPreview.length ? (
                            <button
                              type="button"
                              onMouseDown={(e) => e.preventDefault()}
                              onClick={() => chonTangTuTimKiem(item.tang.thuTu)}
                              className="inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] cursor-pointer"
                            >
                              +{item.tongDonVi - item.donViPreview.length} khác
                            </button>
                          ) : null}
                        </div>
                      ) : null}
                    </div>
                  ))}
                </div>
              ) : null}

              {/* Nhóm 2: Khoa / Phòng — hiển thị gọn tên tòa nhà, tầng & số máy trên 2 dòng duy nhất */}
              {ketQuaTimNhanh.khoa.length > 0 ? (
                <div className="mb-1.5 space-y-0.5">
                  <div className="px-2 pt-0.5 text-xs font-semibold text-[var(--text-muted)]">
                    Phòng / Khoa
                  </div>
                  {ketQuaTimNhanh.khoa.map((k) => {
                    const tenToaNhaGon = k.tenToaNha
                      ? k.tenToaNha.split(/\s+[—–-]\s+/)[0]?.trim() || k.tenToaNha
                      : null;
                    return (
                      <button
                        key={k.value}
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => chonKhoaTuTimKiem(k)}
                        className="flex w-full items-center justify-between gap-2.5 rounded-[var(--radius-8)] px-2.5 py-1.5 text-left text-xs transition-colors hover:bg-[var(--bg-subtle)] cursor-pointer"
                      >
                        <div className="min-w-0 flex-1">
                          <span className="flex items-baseline gap-1.5 min-w-0">
                            <span className="truncate font-semibold text-[var(--text-primary)]">
                              {k.tenHienThi}
                            </span>
                            <span className="shrink-0 whitespace-nowrap text-xs font-semibold tabular-nums text-[var(--text-secondary)]">
                              {dinhDangSo(k.tongMay)} máy
                            </span>
                          </span>
                          <span className="block truncate text-xs text-[var(--text-secondary)]">
                            {tenToaNhaGon ? `${tenToaNhaGon} · ` : ''}
                            <span className="font-medium text-[var(--text-primary)]">
                              {k.tenTangHienThi}
                            </span>
                          </span>
                        </div>
                        <span className="shrink-0 whitespace-nowrap rounded-full bg-[var(--primary-solid)] px-2.5 py-0.5 text-xs font-semibold text-[var(--text-on-primary)]">
                          {k.soTangLoc >= 2
                            ? `${k.soTangLoc} tầng`
                            : k.mucTieuDinhVi
                              ? k.mucTieuDinhVi.thuTuTang < 0
                                ? 'Định vị'
                                : 'Mở tầng'
                              : 'Định vị'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              ) : null}

              {/* Nhóm 3: Máy tính (tinh gọn 2 dòng: tên máy + mã căn phải, tầng + đơn vị gọn) */}
              {tuKhoaDebounce.length >= 2 ? (
                timKiemQuery.isLoading ? (
                  <div className="px-2.5 py-1.5 text-xs text-[var(--text-muted)]">
                    Đang tìm...
                  </div>
                ) : (timKiemQuery.data?.danhSach ?? []).length > 0 ? (
                  <div className="space-y-0.5 pt-1.5">
                    <div className="px-2 pb-0.5 text-xs font-semibold text-[var(--text-muted)]">
                      Máy tính
                    </div>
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
                      const tenDonViGon =
                        kpMay?.maKhoaPhong === 'PCNTT'
                          ? 'Phòng CNTT'
                          : rutGonTenKhoa(may.tenKhoaPhong);
                      return (
                        <button
                          key={may.id}
                          type="button"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => nhayToiMayTuTimKiem(may)}
                          className="flex w-full items-center justify-between gap-2.5 rounded-[var(--radius-8)] px-2.5 py-1.5 text-left text-xs transition-colors hover:bg-[var(--bg-subtle)] cursor-pointer"
                        >
                          <div className="min-w-0 flex-1">
                            <span className="block truncate font-semibold text-[var(--text-primary)]">
                              {boGhiChuNgoac(may.tenMay)}
                            </span>
                            <span className="flex items-center gap-1.5 truncate text-xs text-[var(--text-secondary)]">
                              {nhanTangMay ? (
                                <span className="inline-flex shrink-0 rounded bg-[var(--bg-subtle)] px-1 font-mono text-xs font-semibold text-[var(--text-primary)]">
                                  {nhanTangMay}
                                </span>
                              ) : null}
                              <span className="truncate">{tenDonViGon}</span>
                            </span>
                          </div>
                          <span className="shrink-0 whitespace-nowrap font-mono text-xs font-medium text-[var(--text-secondary)]">
                            {may.maTaiSan}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                ) : ketQuaTimNhanh.tang.length === 0 && ketQuaTimNhanh.khoa.length === 0 ? (
                  <div className="px-2.5 py-1.5 text-xs text-[var(--text-muted)]">
                    Không có kết quả cho &ldquo;{tuKhoaDebounce}&rdquo;
                  </div>
                ) : null
              ) : ketQuaTimNhanh.tang.length === 0 && ketQuaTimNhanh.khoa.length === 0 ? (
                <div className="px-2.5 py-1.5 text-xs text-[var(--text-muted)]">
                  Không có kết quả
                </div>
              ) : null}
              </div>
            </div>
          ) : null}
          </MacSearchInput>
        </div>
      </div>

      {/* Bố cục chính: Sân khấu 3D giữ toàn chiều rộng 120fps; khung phải trượt nổi cạnh phải khi mở (desktop xl) hoặc xổ/thu mượt bên dưới (< xl) */}
      <div className="relative overflow-x-clip">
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
            'bv3d-stage relative flex h-[480px] sm:h-[620px] lg:h-[calc(100dvh-184px)] lg:min-h-[560px] flex-col items-center justify-center overflow-hidden rounded-[var(--radius-12)] select-none touch-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]',
            mayDangDatViTri
              ? 'cursor-crosshair'
              : cheDoKeo === 'pan' || cheDoKeo === 'orbit'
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
            className="pointer-events-none absolute inset-0 h-full w-full rounded-[inherit]"
          />

          {/* Điều khiển nổi góc trên: chuyển tầng nhanh (Cấp 2), tab phòng (Cấp 3) và chế độ hiển thị + ẩn/hiện nhãn */}
          <div
            data-bv3d-hud="true"
            className="pointer-events-none absolute inset-x-3 top-3 z-20 flex flex-nowrap items-start justify-between gap-2 sm:inset-x-4 sm:top-4"
          >
            <div className="min-w-0 flex-1 space-y-1.5">
              {((capXem === 'san-tang' &&
                mucTieuDinhVi &&
                mucTieuDinhVi.thuTuTang === tangDangChon?.thuTu) ||
                (capXem === 'toa-nha' && mucTieuDinhVi && mucTieuDinhVi.thuTuTang < 0)) &&
              !popover3D ? (
                <div
                  className={cn(
                    'pointer-events-auto inline-flex w-fit max-w-full flex-col gap-2 rounded-[var(--radius-12)] bg-[var(--bg-surface)]/95 px-3 py-2 shadow-[var(--shadow-glass)] backdrop-blur-md sm:flex-row sm:items-center sm:gap-3',
                    capXem === 'san-tang' && 'xl:hidden',
                  )}
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-[var(--text-primary)]">
                      {mucTieuDinhVi.tenHienThi}
                    </p>
                    {capXem !== 'san-tang' ? (
                      <p className="truncate text-xs text-[var(--text-secondary)]">
                        {mucTieuDinhVi.tenTang}
                      </p>
                    ) : null}
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 sm:shrink-0 sm:flex-nowrap">
                    <Button
                      type="button"
                      size="sm"
                      onClick={() =>
                        vaoGocPhong(
                          mucTieuDinhVi.khoa,
                          mucTieuDinhVi.phongId,
                          null,
                          mucTieuDinhVi.thuTuTang,
                        )
                      }
                      className="h-8 rounded-full px-3 text-xs"
                    >
                      Xem chi tiết
                    </Button>
                    <button
                      type="button"
                      onClick={thoatCoLapPhongTrenTang}
                      title={
                        capXem === 'san-tang' ? 'Bỏ chọn phòng (Esc)' : 'Đóng thẻ định vị phòng (Esc)'
                      }
                      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--bg-subtle)] text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-subtle-hover)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
                      aria-label={
                        capXem === 'san-tang' ? 'Bỏ chọn phòng đang định vị' : 'Đóng thẻ định vị phòng'
                      }
                    >
                      <X className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ) : null}

              {capXem === 'goc-phong' && mayDangDatViTri && coTheQuanLyBoTri ? (
                <div
                  role="status"
                  aria-live="polite"
                  className="pointer-events-auto inline-flex max-w-full flex-wrap items-center gap-2 rounded-[var(--radius-12)] bg-[var(--bg-surface)]/96 px-3 py-2 shadow-[var(--shadow-glass)] backdrop-blur-md"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[var(--text-primary)]">
                      Đặt vị trí cho{' '}
                      <span className="font-mono">{mayDangDatViTri.maTaiSan}</span>
                    </p>
                    <p className="truncate text-xs text-[var(--text-secondary)]">
                      {rutGonTenQuayTrongPhong(mayDangDatViTri.tenMay)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={huyDatViTriMay}
                    className="inline-flex h-7 items-center rounded-full bg-[var(--bg-subtle)] px-2.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-subtle-hover)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
                  >
                    Hủy
                  </button>
                </div>
              ) : null}

              {capXem === 'goc-phong' && danhSachPhongTrongKhoa.length > 1 ? (
                <div
                  role="group"
                  aria-label="Chọn phòng trong khoa"
                  className="pointer-events-auto flex max-w-full flex-nowrap gap-1.5 overflow-x-auto pb-0.5 sm:flex-wrap sm:overflow-visible"
                >
                  {danhSachPhongTrongKhoa.map((p) => {
                    const active = phongHieuLuc?.id === p.id;
                    const nhanTab = boGhiChuNgoac(p.tenPhong);
                    return (
                      <button
                        key={p.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => chonPhongTrongKhoa(p.id)}
                        className={cn(
                          'inline-flex h-8 shrink-0 max-w-[170px] items-center rounded-full px-3 text-xs transition-[background-color,color,transform] duration-150 active:scale-[0.97] cursor-pointer sm:max-w-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] motion-reduce:active:scale-100',
                          active
                            ? 'bg-[var(--primary-solid)] text-[var(--text-on-primary)] shadow-sm'
                            : 'bg-[var(--bg-canvas)]/92 text-[var(--text-secondary)] shadow-[var(--shadow-glass)] backdrop-blur-md hover:bg-[var(--bg-control-hover)] dark:bg-[var(--bg-surface)]/92',
                        )}
                      >
                        <span
                          data-label={nhanTab}
                          className={cn(
                            'inline-flex min-w-0 max-w-full flex-col items-center after:pointer-events-none after:invisible after:h-0 after:max-w-full after:select-none after:overflow-hidden after:truncate after:font-semibold after:content-[attr(data-label)]',
                            active ? 'font-semibold' : 'font-medium',
                          )}
                        >
                          <span className="max-w-full truncate">{nhanTab}</span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              ) : null}
            </div>

            {/* Góc trên phải: Ẩn/Hiện nhãn (L) + Tổng thể / Tách tầng (Cấp 1) hoặc Bản vẽ (Cấp 2 & 3) */}
            <div
              className={cn(
                'pointer-events-auto inline-flex shrink-0 items-center gap-1.5 transition-transform duration-[260ms] ease-[var(--ease-drawer)] motion-reduce:transition-none',
                hienThanhPhai && 'xl:-translate-x-[308px]',
              )}
            >
              <button
                type="button"
                aria-pressed={hienNhan}
                aria-label={hienNhan ? 'Ẩn nhãn vị trí' : 'Hiện nhãn vị trí'}
                title={hienNhan ? 'Ẩn nhãn (L)' : 'Hiện nhãn (L)'}
                onClick={() => setHienNhan((prev) => !prev)}
                className={cn(
                  'inline-flex h-11 md:h-9 items-center gap-1.5 whitespace-nowrap rounded-full bg-[var(--bg-canvas)]/92 px-3 text-xs font-medium shadow-[var(--shadow-glass)] backdrop-blur-md transition-[background-color,transform] duration-150 hover:bg-[var(--bg-control-hover)] active:scale-[0.97] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] motion-reduce:active:scale-100 dark:bg-[var(--bg-surface)]/92',
                  hienNhan ? 'text-[var(--text-primary)]' : 'text-[var(--text-muted)]',
                )}
              >
                {hienNhan ? (
                  <Eye className="h-3.5 w-3.5 text-[var(--text-primary)]" aria-hidden="true" />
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
                        ? 'bg-[var(--primary-solid)] text-[var(--text-on-primary)]'
                        : 'bg-[var(--bg-surface)]/95 text-[var(--text-secondary)] hover:bg-[var(--bg-control-hover)]',
                    )}
                  >
                    <Boxes className="h-3.5 w-3.5" aria-hidden="true" />
                    <span
                      data-label="Tổng thể"
                      className={cn(
                        'inline-flex flex-col items-center after:pointer-events-none after:invisible after:h-0 after:select-none after:overflow-hidden after:font-semibold after:content-[attr(data-label)]',
                        cheDoXepTang === 'khoi-that' ? 'font-semibold' : 'font-medium',
                      )}
                    >
                      Tổng thể
                    </span>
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
                        ? 'bg-[var(--primary-solid)] text-[var(--text-on-primary)]'
                        : 'bg-[var(--bg-surface)]/95 text-[var(--text-secondary)] hover:bg-[var(--bg-control-hover)]',
                    )}
                  >
                    <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                    <span
                      data-label="Tách tầng"
                      className={cn(
                        'inline-flex flex-col items-center after:pointer-events-none after:invisible after:h-0 after:select-none after:overflow-hidden after:font-semibold after:content-[attr(data-label)]',
                        cheDoXepTang === 'tach-tang' ? 'font-semibold' : 'font-medium',
                      )}
                    >
                      Tách tầng
                    </span>
                  </button>
                </div>
              ) : banVeCadHienTai ? (
                <button
                  type="button"
                  title="Bản vẽ mặt bằng"
                  onClick={() => setMoBanVeLon(true)}
                  className="inline-flex h-11 md:h-9 items-center gap-1.5 rounded-full bg-[var(--bg-canvas)]/92 px-3.5 text-xs font-medium text-[var(--text-primary)] shadow-[var(--shadow-glass)] backdrop-blur-md transition-[background-color,transform] duration-150 hover:bg-[var(--bg-control-hover)] active:scale-[0.97] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] motion-reduce:active:scale-100 dark:bg-[var(--bg-surface)]/92"
                >
                  <MapPlan className="h-3.5 w-3.5 text-[var(--text-primary)]" />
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
                const laNoiBatNgoai = tangNoiBatSet.has(THU_TU_KHU_NGOAI);
                const laAnBoiLoc = tangNoiBatSet.size > 0 && !laNoiBatNgoai;
                const laDangChon = laNoiBatNgoai || khoaDinhViId === kp.id;
                const laDangHover = khuNgoaiHoverMa === kp.maKhoaPhong && !laDangChon;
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
                      xuLyChonPhongTrenTang(taoMucTieuTuKhoa(kp, THU_TU_KHU_NGOAI, 'Khu ngoài trời'));
                    }}
                    className={cn(
                      'pointer-events-auto absolute left-0 top-0 flex h-[26px] items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 text-xs leading-none shadow-md transition-[background-color,color,opacity] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]',
                      laDangChon
                        ? 'z-20 bg-[var(--primary-solid)] text-[var(--text-on-primary)]'
                        : laDangHover
                          ? 'z-10 bg-[var(--bg-subtle)] text-[var(--text-primary)]'
                          : 'bg-[var(--bg-surface)] text-[var(--text-primary)]',
                    )}
                  >
                    <span className="font-bold">{rutGonTenKhoa(kp.tenKhoaPhong)}</span>
                    <span
                      className={cn(
                        'inline-flex h-[18px] items-center gap-1 rounded-full px-1.5 text-xs font-semibold tabular-nums',
                        laDangChon
                          ? 'bg-[color-mix(in_srgb,var(--text-on-primary)_16%,transparent)] text-[var(--text-on-primary)]'
                          : 'bg-[var(--bg-subtle)] text-[var(--text-primary)]',
                      )}
                    >
                      <span
                        className="h-1.5 w-1.5 rounded-full"
                        style={{
                          backgroundColor: laDangChon ? 'var(--text-on-primary)' : layMauTrangThaiDonVi(kp),
                        }}
                      />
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
                        ? 'z-20 bg-[var(--primary-solid)] text-[var(--text-on-primary)]'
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
                          laDangChon ? 'text-[var(--text-on-primary)]' : 'text-[var(--text-secondary)]',
                        )}
                      >
                        {tomTatLoc ? tomTatLoc.nhanCalloutLoc : (meta?.nhanCallout ?? tang.tenTang)}
                      </span>
                    ) : null}
                    <span
                      className={cn(
                        'inline-flex h-[18px] items-center gap-1 rounded-full px-1.5 text-xs font-semibold tabular-nums',
                        laDangChon
                          ? 'bg-[color-mix(in_srgb,var(--text-on-primary)_16%,transparent)] text-[var(--text-on-primary)]'
                          : 'bg-[var(--bg-subtle)] text-[var(--text-primary)]',
                      )}
                    >
                      <span
                        className="h-1.5 w-1.5 rounded-full"
                        style={{
                          backgroundColor: laDangChon
                            ? 'var(--text-on-primary)'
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
                    const isFocused = khoaDinhViId === khoa.id;
                    const isHighlighted = isHover || isFocused;
                    return (
                      <g key={khoa.id}>
                        <polyline
                          ref={(el) => {
                            if (el) lineElMapRef.current.set(key, el);
                            else lineElMapRef.current.delete(key);
                          }}
                          fill="none"
                          stroke={isHighlighted ? 'var(--primary)' : 'var(--border-strong)'}
                          strokeWidth={isHighlighted ? 1.6 : 1.2}
                          strokeOpacity={isHighlighted ? 1 : khoaDinhViId ? 0.52 : 0.72}
                          strokeDasharray="3 2.5"
                          style={{ opacity: 0 }}
                        />
                        <circle
                          ref={(el) => {
                            if (el) dotElMapRef.current.set(key, el);
                            else dotElMapRef.current.delete(key);
                          }}
                          r={isHighlighted ? 3 : 2.3}
                          fill={isHighlighted ? 'var(--primary)' : 'var(--text-muted)'}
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
                    const isFocused = khoaDinhViId === lk.id;
                    const isHighlighted = isHover || isFocused;
                    return (
                      <g key={lk.id}>
                        <polyline
                          ref={(el) => {
                            if (el) lineElMapRef.current.set(key, el);
                            else lineElMapRef.current.delete(key);
                          }}
                          fill="none"
                          stroke={isHighlighted ? 'var(--primary)' : 'var(--border-strong)'}
                          strokeWidth={isHighlighted ? 1.6 : 1.2}
                          strokeOpacity={isHighlighted ? 1 : khoaDinhViId ? 0.52 : 0.72}
                          strokeDasharray="3 2.5"
                          style={{ opacity: 0 }}
                        />
                        <circle
                          ref={(el) => {
                            if (el) dotElMapRef.current.set(key, el);
                            else dotElMapRef.current.delete(key);
                          }}
                          r={isHighlighted ? 3 : 2.3}
                          fill={isHighlighted ? 'var(--primary)' : '#d97706'}
                          style={{ opacity: 0 }}
                        />
                      </g>
                    );
                  })}
              </svg>

              {tangDangChon.khoaList
                .filter((khoa) => !maKhoaLocSet || maKhoaLocSet.has(khoa.maKhoaPhong))
                .map((khoa) => {
                const key = `k-${khoa.id}`;
                const isHover = khoaHoverId === khoa.id;
                const isFocused = khoaDinhViId === khoa.id;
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
                  laDangCachLy && khoa.maKhoaPhong === 'PCNTT' && tangDangChon.thuTu === 2
                    ? (tomTatLocTheoTangMap
                        .get(2)
                        ?.donVi.find((d) => d.id === khoa.id)?.soMay ??
                      Math.max(1, khoa.tongMayTinh - 3))
                    : laDangCachLy && khoa.maKhoaPhong === 'QTM' && tangDangChon.thuTu === 7
                      ? (tomTatLocTheoTangMap.get(7)?.soMay ?? khoa.tongMayTinh)
                      : khoa.maKhoaPhong === 'PTCKT' && tangDangChon.thuTu === 2
                        ? Math.max(
                            1,
                            khoa.tongMayTinh -
                              (khoa.phongLamViec.find((p) =>
                                p.tenPhong.toLowerCase().includes('quầy thu'),
                              )?.soMayTheoCay ?? 0),
                          )
                        : khoa.tongMayTinh;
                const viTriKhuVuc = tangDangChon.tenTang;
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
                      if (isFocused) return;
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
                      if (isFocused) return;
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
                      xuLyChonPhongTrenTang(
                        taoMucTieuTuKhoa(khoa, tangDangChon.thuTu, tangDangChon.tenTang),
                      );
                    }}
                    aria-label={
                      isFocused
                        ? `Phóng to xem vị trí máy trong ${khoa.tenKhoaPhong} (${soMayPill} máy)`
                        : `Định vị ${khoa.tenKhoaPhong} trên mặt bằng tầng (${soMayPill} máy)`
                    }
                    className={cn(
                      'pointer-events-auto absolute left-0 top-0 flex h-[26px] items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 text-xs font-semibold leading-none shadow-md transition-[background-color,color,opacity] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]',
                      isHover || isFocused || laDangCachLy
                        ? 'z-30 bg-[var(--primary-solid)] text-[var(--text-on-primary)] ring-2 ring-[var(--border-strong)]'
                        : khoaDinhViId
                          ? 'z-10 bg-[var(--bg-surface)]/92 text-[var(--text-primary)] opacity-85 hover:opacity-100 hover:bg-[var(--bg-subtle)]'
                          : 'z-10 bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]',
                    )}
                  >
                    <span
                      className="h-1.5 w-1.5 shrink-0 rounded-full"
                      style={{
                        backgroundColor:
                          isHover || isFocused || laDangCachLy
                            ? 'var(--text-on-primary)'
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
                        laDangCachLy || isFocused || tangDangChon.khoaList.length <= 4
                          ? 'max-w-[235px]'
                          : 'max-w-[144px]',
                      )}
                    >
                      {nhanHien}
                    </span>
                    <span
                      className={cn(
                        'rounded-full px-1.5 py-0 text-xs font-semibold tabular-nums',
                        isHover || isFocused || laDangCachLy
                          ? 'bg-[color-mix(in_srgb,var(--text-on-primary)_16%,transparent)] text-[var(--text-on-primary)]'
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
                const isFocused = khoaDinhViId === lk.id;
                const laDangCachLy = Boolean(maKhoaLocSet);
                const popoverLk: DuLieuPopover3D = {
                  loai: 'khoa',
                  khoaId: lk.id,
                  khoaGocId: lk.khoaGoc.id,
                  maKhoaPhong: lk.ma,
                  tenKhoaPhong: lk.tenHienThi,
                  viTriKhuVuc: tangDangChon.tenTang,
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
                      if (isFocused) return;
                      moPopover3D(popoverLk);
                    }}
                    onMouseLeave={() => {
                      setKhoaHoverId(null);
                      datHenAnPopover3D();
                    }}
                    onFocus={() => {
                      setKhoaHoverId(lk.id);
                      if (isFocused) return;
                      moPopover3D(popoverLk, true);
                    }}
                    onBlur={() => {
                      setKhoaHoverId(null);
                      datHenAnPopover3D();
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      xuLyChonPhongTrenTang(taoMucTieuTuLienKet(lk, tangDangChon));
                    }}
                    aria-label={
                      isFocused
                        ? `Phóng to xem vị trí máy trong ${lk.tenHienThi} (${lk.soMay} thiết bị)`
                        : `Định vị ${lk.tenHienThi} trên mặt bằng tầng (${lk.soMay} thiết bị)`
                    }
                    className={cn(
                      'pointer-events-auto absolute left-0 top-0 flex h-[26px] items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 text-xs font-semibold leading-none shadow-md transition-[background-color,color,opacity] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]',
                      isHover || isFocused || laDangCachLy
                        ? 'z-30 bg-[var(--primary-solid)] text-[var(--text-on-primary)] ring-2 ring-[var(--border-strong)]'
                        : khoaDinhViId
                          ? 'z-15 bg-[var(--bg-surface)]/92 text-[var(--text-primary)] opacity-85 hover:opacity-100 hover:bg-[var(--bg-subtle)]'
                          : 'z-15 bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]',
                    )}
                  >
                    <span
                      className="h-1.5 w-1.5 shrink-0 rounded-full"
                      style={{
                        backgroundColor:
                          isHover || isFocused || laDangCachLy
                            ? 'var(--text-on-primary)'
                            : layMauTrangThaiDonVi(lk.khoaGoc),
                      }}
                    />
                    <span className="truncate max-w-[160px]">
                      {lk.nhanNgan}
                    </span>
                    <span
                      className={cn(
                        'rounded-full px-1.5 py-0 text-xs font-semibold tabular-nums',
                        isHover || isFocused || laDangCachLy
                          ? 'bg-[color-mix(in_srgb,var(--text-on-primary)_16%,transparent)] text-[var(--text-on-primary)]'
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

          {/* LỚP NHÃN 1:1 CẤP 3 (MÁY TÍNH TRONG PHÒNG — MÃ DỄ ĐỌC + DÂY NEO CHỐNG LỆCH KHI ZOOM/RESIZE) */}
          {capXem === 'goc-phong' && !mayTinhKhoaQuery.isLoading ? (
            <div
              data-bv3d-hud="true"
              className={cn(
                'pointer-events-none absolute inset-0 z-15 overflow-hidden transition-opacity duration-200 motion-reduce:transition-none',
                hienNhan ? 'opacity-100' : 'invisible opacity-0',
              )}
            >
              <svg aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full">
                {boTriPhong3D.danhSachBan.map((ban) => {
                  const key = `m-${ban.may.id}`;
                  const dangChon = banDangChon?.may.id === ban.may.id;
                  const dangHover = mayHoverId === ban.may.id;
                  return (
                    <g key={ban.may.id}>
                      <polyline
                        ref={(el) => {
                          if (el) lineElMapRef.current.set(key, el);
                          else lineElMapRef.current.delete(key);
                        }}
                        fill="none"
                        stroke={dangChon || dangHover ? 'var(--primary)' : 'var(--border-strong)'}
                        strokeWidth={dangChon ? 1.7 : 1.0}
                        strokeDasharray={dangChon ? undefined : '2 2'}
                        style={{ opacity: 0 }}
                      />
                      <circle
                        ref={(el) => {
                          if (el) dotElMapRef.current.set(key, el);
                          else dotElMapRef.current.delete(key);
                        }}
                        r={dangChon ? 3.2 : 2.2}
                        fill={dangChon ? 'var(--primary)' : layMauTrangThaiMay(ban.may.trangThai)}
                        style={{ opacity: 0 }}
                      />
                    </g>
                  );
                })}
              </svg>

              {boTriPhong3D.danhSachBan.map((ban) => {
                const key = `m-${ban.may.id}`;
                const dangChon = banDangChon?.may.id === ban.may.id;
                const dotColor = layMauTrangThaiMay(ban.may.trangThai);
                return (
                  <button
                    key={ban.may.id}
                    ref={(el) => {
                      if (el) pinElMapRef.current.set(key, el);
                      else pinElMapRef.current.delete(key);
                    }}
                    type="button"
                    data-may-pin={ban.may.maTaiSan}
                    aria-label={`${ban.nhanNgan} · ${ban.may.maTaiSan}`}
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
                    className={cn(
                      'pointer-events-auto absolute left-0 top-0 flex h-[24px] items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 text-xs font-semibold leading-none shadow-md transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]',
                      dangChon
                        ? 'z-30 bg-[var(--primary-solid)] text-[var(--text-on-primary)] ring-2 ring-[var(--border-strong)]'
                        : 'z-15 bg-[var(--bg-surface)]/95 text-[var(--text-primary)] ring-1 ring-[var(--border)]/80 hover:bg-[var(--bg-subtle)]',
                    )}
                  >
                    <span
                      className="h-1.5 w-1.5 shrink-0 rounded-full"
                      style={{ backgroundColor: dangChon ? 'var(--text-on-primary)' : dotColor }}
                    />
                    <span className="max-w-[144px] truncate font-sans tracking-tight">
                      {ban.nhanNgan}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : null}

          {/* Thanh điều khiển đáy gọn 2 cụm: Góc nhìn + Xoay / Di chuyển */}
          <div
            data-bv3d-hud="true"
            className={cn(
              'pointer-events-none absolute bottom-3 left-1/2 z-20 flex max-w-[calc(100%-24px)] items-center gap-1.5 transition-transform duration-[260ms] ease-[var(--ease-drawer)] motion-reduce:transition-none sm:bottom-3.5 sm:gap-2',
              hienThanhPhai
                ? '-translate-x-1/2 xl:-translate-x-[calc(50%+154px)]'
                : '-translate-x-1/2',
            )}
          >
            {/* Cụm 1: Chọn góc nhìn */}
            <div
              role="group"
              aria-label="Góc nhìn camera"
              className="pointer-events-auto flex flex-nowrap items-center gap-0.5 rounded-full bg-[var(--bg-canvas)]/92 p-1 shadow-[var(--shadow-glass)] backdrop-blur-md dark:bg-[var(--bg-surface)]/92"
            >
              <button
                type="button"
                aria-pressed={gocNhinDangChon === '3d'}
                title="Góc nhìn phối cảnh 3D"
                onClick={() => datPresetGocNhin('3d')}
                className={cn(
                  'inline-flex h-8 items-center justify-center whitespace-nowrap rounded-full px-3 text-xs transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]',
                  gocNhinDangChon === '3d'
                    ? 'bg-[var(--primary-solid)] text-[var(--text-on-primary)] shadow-sm'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]',
                )}
              >
                <span
                  data-label="3D"
                  className={cn(
                    'inline-flex flex-col items-center after:pointer-events-none after:invisible after:h-0 after:select-none after:overflow-hidden after:font-semibold after:content-[attr(data-label)]',
                    gocNhinDangChon === '3d' ? 'font-semibold' : 'font-medium',
                  )}
                >
                  3D
                </span>
              </button>
              <button
                type="button"
                aria-pressed={gocNhinDangChon === 'mat-tien'}
                title="Góc nhìn chính diện mặt tiền"
                onClick={() => datPresetGocNhin('mat-tien')}
                className={cn(
                  'hidden h-8 items-center justify-center whitespace-nowrap rounded-full px-3 text-xs transition-colors cursor-pointer sm:inline-flex focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]',
                  gocNhinDangChon === 'mat-tien'
                    ? 'bg-[var(--primary-solid)] text-[var(--text-on-primary)] shadow-sm'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]',
                )}
              >
                <span
                  data-label="Mặt tiền"
                  className={cn(
                    'inline-flex flex-col items-center after:pointer-events-none after:invisible after:h-0 after:select-none after:overflow-hidden after:font-semibold after:content-[attr(data-label)]',
                    gocNhinDangChon === 'mat-tien' ? 'font-semibold' : 'font-medium',
                  )}
                >
                  Mặt tiền
                </span>
              </button>
              <button
                type="button"
                aria-pressed={gocNhinDangChon === 'tren-cao'}
                title="Góc nhìn từ trên cao"
                onClick={() => datPresetGocNhin('tren-cao')}
                className={cn(
                  'hidden h-8 items-center justify-center whitespace-nowrap rounded-full px-3 text-xs transition-colors cursor-pointer md:inline-flex focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]',
                  gocNhinDangChon === 'tren-cao'
                    ? 'bg-[var(--primary-solid)] text-[var(--text-on-primary)] shadow-sm'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]',
                )}
              >
                <span
                  data-label="Trên cao"
                  className={cn(
                    'inline-flex flex-col items-center after:pointer-events-none after:invisible after:h-0 after:select-none after:overflow-hidden after:font-semibold after:content-[attr(data-label)]',
                    gocNhinDangChon === 'tren-cao' ? 'font-semibold' : 'font-medium',
                  )}
                >
                  Trên cao
                </span>
              </button>
              <button
                type="button"
                aria-pressed={gocNhinDangChon === 'bang'}
                title="Góc nhìn mặt bằng 2D"
                onClick={() => datPresetGocNhin('bang')}
                className={cn(
                  'inline-flex h-8 items-center justify-center whitespace-nowrap rounded-full px-3 text-xs transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]',
                  gocNhinDangChon === 'bang'
                    ? 'bg-[var(--primary-solid)] text-[var(--text-on-primary)] shadow-sm'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]',
                )}
              >
                <span
                  data-label="2D"
                  className={cn(
                    'inline-flex flex-col items-center after:pointer-events-none after:invisible after:h-0 after:select-none after:overflow-hidden after:font-semibold after:content-[attr(data-label)]',
                    gocNhinDangChon === 'bang' ? 'font-semibold' : 'font-medium',
                  )}
                >
                  2D
                </span>
              </button>
            </div>

            {/* Cụm 2: Bật/tắt chế độ Xoay hoặc Di chuyển + Trình diễn quay 360° */}
            <div
              role="group"
              aria-label="Chế độ thao tác chuột"
              className="pointer-events-auto flex flex-nowrap items-center gap-0.5 rounded-full bg-[var(--bg-canvas)]/92 p-1 shadow-[var(--shadow-glass)] backdrop-blur-md dark:bg-[var(--bg-surface)]/92"
            >
              <button
                type="button"
                aria-pressed={!dangCheDoDiChuyen}
                aria-label="Xoay góc nhìn"
                title="Xoay góc nhìn"
                onClick={() => {
                  setCheDoChuotTrai('orbit');
                  if (gocNhinDangChon === 'bang') {
                    datPresetGocNhin('3d');
                  }
                }}
                className={cn(
                  'inline-flex h-8 min-w-[32px] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-2.5 text-xs transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]',
                  !dangCheDoDiChuyen
                    ? 'bg-[var(--primary-solid)] text-[var(--text-on-primary)] shadow-sm'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]',
                )}
              >
                <Orbit className="h-3.5 w-3.5" />
                <span
                  data-label="Xoay"
                  className={cn(
                    'hidden flex-col items-center sm:inline-flex after:pointer-events-none after:invisible after:h-0 after:select-none after:overflow-hidden after:font-semibold after:content-[attr(data-label)]',
                    !dangCheDoDiChuyen ? 'font-semibold' : 'font-medium',
                  )}
                >
                  Xoay
                </span>
              </button>
              <button
                type="button"
                aria-pressed={dangCheDoDiChuyen}
                aria-label="Di chuyển khung nhìn"
                title="Di chuyển khung nhìn"
                onClick={() => setCheDoChuotTrai('pan')}
                className={cn(
                  'inline-flex h-8 min-w-[32px] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-2.5 text-xs transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]',
                  dangCheDoDiChuyen
                    ? 'bg-[var(--primary-solid)] text-[var(--text-on-primary)] shadow-sm'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]',
                )}
              >
                <Move className="h-3.5 w-3.5" />
                <span
                  data-label="Di chuyển"
                  className={cn(
                    'hidden flex-col items-center sm:inline-flex after:pointer-events-none after:invisible after:h-0 after:select-none after:overflow-hidden after:font-semibold after:content-[attr(data-label)]',
                    dangCheDoDiChuyen ? 'font-semibold' : 'font-medium',
                  )}
                >
                  Di chuyển
                </span>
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
                className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-full text-[var(--text-secondary)] transition-[background-color,transform] duration-150 hover:bg-[var(--bg-subtle)] active:scale-95 cursor-pointer md:inline-flex focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] motion-reduce:active:scale-100"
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
                className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-full text-[var(--text-secondary)] transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)] active:scale-95 cursor-pointer md:inline-flex focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] motion-reduce:active:scale-100"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M21 12a9 9 0 1 1-3-6.7L21 8" />
                  <path d="M21 3v5h-5" />
                </svg>
              </button>

              {capXem === 'toa-nha' ? (
                <button
                  type="button"
                  aria-pressed={tuDongXoay360}
                  aria-label={tuDongXoay360 ? 'Dừng xoay 360 độ' : 'Xoay 360 độ'}
                  title={tuDongXoay360 ? 'Dừng xoay (Space)' : 'Xoay 360° (Space)'}
                  onClick={batTatTuDongXoay360}
                  className={cn(
                    'hidden h-8 shrink-0 items-center justify-center gap-1 rounded-full px-2.5 text-xs transition-[background-color,color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.96] cursor-pointer md:inline-flex focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] motion-reduce:active:scale-100',
                    tuDongXoay360
                      ? 'bg-[var(--primary-solid)] text-[var(--text-on-primary)] shadow-sm'
                      : 'text-[var(--text-secondary)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)]',
                  )}
                >
                  {tuDongXoay360 ? (
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <rect x="6" y="5" width="4" height="14" rx="1" />
                      <rect x="14" y="5" width="4" height="14" rx="1" />
                    </svg>
                  ) : (
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <polygon points="7,4 20,12 7,20" />
                    </svg>
                  )}
                  <span className="font-medium">{tuDongXoay360 ? 'Dừng' : '360°'}</span>
                </button>
              ) : null}

              {/* Trên di động (<640px): đặt nút Căn giữa gọn tại thanh đáy (chụm 2 ngón phóng to/thu nhỏ) để không che danh sách tầng bên phải */}
              <button
                type="button"
                aria-label="Đặt lại góc nhìn"
                title="Đặt lại góc nhìn (R)"
                onClick={() => {
                  setCheDoChuotTrai('orbit');
                  datPresetGocNhin(gocNhinDangChon === 'bang' ? 'bang' : '3d');
                }}
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-subtle)] cursor-pointer sm:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
              >
                <LocateFixed className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Cột phải dưới chuẩn bản đồ (từ sm >= 640px): Thu phóng & Căn giữa */}
          <div
            data-bv3d-hud="true"
            className={cn(
              'pointer-events-none absolute bottom-3.5 right-3.5 z-20 hidden flex-col items-center gap-1.5 transition-transform duration-[260ms] ease-[var(--ease-drawer)] motion-reduce:transition-none sm:flex',
              hienThanhPhai && 'xl:-translate-x-[308px]',
            )}
          >
            <div
              role="group"
              aria-label="Thu phóng và đặt lại góc nhìn"
              className="pointer-events-auto flex w-[48px] flex-col items-center gap-0.5 rounded-full bg-[var(--bg-canvas)]/92 p-1 shadow-[var(--shadow-glass)] backdrop-blur-md dark:bg-[var(--bg-surface)]/92"
            >
              <button
                type="button"
                aria-label="Phóng to"
                title="Phóng to (+)"
                onClick={() =>
                  datCameraDich({
                    zoom: Number((targetAnimRef.current.zoom * 1.22).toFixed(2)),
                  })
                }
                className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--text-secondary)] transition-colors [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                aria-label="Tỷ lệ 100%"
                title="Tỷ lệ 100%"
                onClick={() => datCameraDich({ zoom: 1, panX: 0, panY: 0 })}
                className="inline-flex h-5 w-full items-center justify-center whitespace-nowrap rounded-full px-0.5 text-xs font-semibold tabular-nums tracking-tight text-[var(--text-secondary)] transition-colors [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
              >
                <span ref={zoomLabelRef}>100%</span>
              </button>
              <button
                type="button"
                aria-label="Thu nhỏ"
                title="Thu nhỏ (−)"
                onClick={() =>
                  datCameraDich({
                    zoom: Number((targetAnimRef.current.zoom / 1.22).toFixed(2)),
                  })
                }
                className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--text-secondary)] transition-colors [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>

              <button
                type="button"
                aria-label="Đặt lại góc nhìn"
                title="Đặt lại góc nhìn (R)"
                onClick={() => {
                  setCheDoChuotTrai('orbit');
                  datPresetGocNhin(gocNhinDangChon === 'bang' ? 'bang' : '3d');
                }}
                className="mt-1 inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--text-secondary)] transition-colors [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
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

        {/* THANH QUẢN LÝ PHẢI GỌN 296PX — TRƯỢT MƯỢT RA/VÀO KHI CHỌN TẦNG, LỌC KHOA HOẶC VÀO CHI TIẾT */}
        <div
          data-open={hienThanhPhai ? 'true' : 'false'}
          aria-hidden={!hienThanhPhai}
          inert={!hienThanhPhai}
          className="mac-right-drawer-shell"
        >
          <div className="mac-right-drawer-inner min-w-0 pt-3.5 xl:pt-0">
            <aside className="mac-drawer-sheet flex w-full min-w-0 flex-col overflow-hidden rounded-[var(--radius-12)] py-3.5 pr-1.5 xl:h-full xl:rounded-[var(--radius-8)] xl:shadow-[var(--shadow-popover)]">
              <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-3 py-1 pl-3.5 pr-2 xl:overflow-y-auto overscroll-contain [&::-webkit-scrollbar-track]:my-1.5">
          {/* --- Cấp 1 (đang lọc cách ly 1 Khoa / Khoa nhiều tầng): đồng nhất hoàn toàn bố cục phẳng với thanh Cấp 2 --- */}
          {hienPanelLocKhoaCap1 ? (
            <div
              key={`loc-${khoaLoc3D}`}
              className={cn('flex min-h-0 flex-1 flex-col gap-3', lopChuyenPanelPhai)}
            >
              <div className="flex shrink-0 items-center justify-between gap-2">
                <NavIconButton
                  huong="lui"
                  nhan="Hiện lại toàn bộ tòa nhà"
                  phimTat="Esc"
                  onClick={() => xuLyChonKhoa3D('')}
                  variant="subtle"
                  size="sm"
                  tooltipSide="top"
                />
              </div>

              <h2 className="shrink-0 truncate text-base font-semibold text-[var(--text-primary)]">
                {khoaLoc3DResolved.tenKhoaHienThi}
              </h2>

              <div className="-ml-1 -mr-2 max-h-[500px] min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain py-0.5 pl-1 pr-2 xl:max-h-none">
                {phanBoLocTheoTang.map((nhomTang) => (
                  <div key={nhomTang.thuTu} className="space-y-1">
                    <div
                      onMouseEnter={() => {
                        if (nhomTang.thuTu >= 0) setTangHoverThuTu(nhomTang.thuTu);
                      }}
                      onMouseLeave={() => setTangHoverThuTu(null)}
                      className="flex items-center justify-between gap-2 px-3 pb-0.5 pt-1"
                    >
                      <span className="min-w-0 truncate text-xs font-semibold text-[var(--text-secondary)]">
                        {nhomTang.tenTang}
                      </span>
                      {nhomTang.thuTu >= 0 ? (
                        <NavIconButton
                          huong="tien"
                          nhan={`Mở mặt bằng ${nhomTang.tenTang}`}
                          onClick={() => vaoSanTang(nhomTang.thuTu)}
                          variant="subtle"
                          size="sm"
                          tooltipSide="left"
                          className="h-8 w-8 md:h-7 md:w-7"
                        />
                      ) : null}
                    </div>

                    {mayTinhLocKhoaQuery.isLoading ? (
                      <div className="space-y-1 px-1">
                        <Skeleton className="h-9 w-full" />
                        <Skeleton className="h-9 w-full" />
                      </div>
                    ) : nhomTang.mayTinh.length > 0 ? (
                      <div className="space-y-0.5">
                        {nhomTang.mayTinh.map(({ may, viTriNgan }) => (
                          <button
                            key={may.id}
                            type="button"
                            title={viTriNgan ? `${may.tenMay} — ${viTriNgan}` : may.tenMay}
                            onMouseEnter={() => {
                              if (nhomTang.thuTu >= 0) setTangHoverThuTu(nhomTang.thuTu);
                            }}
                            onMouseLeave={() => setTangHoverThuTu(null)}
                            onClick={() => nhayToiMayTuTimKiem(may)}
                            className="flex min-h-[38px] w-full items-center justify-between gap-2 rounded-[var(--radius-4)] bg-transparent px-3 py-1.5 text-left text-xs transition-colors hover:bg-[var(--bg-inset)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)]"
                          >
                            <span className="flex min-w-0 flex-1 items-center gap-1.5 font-medium text-[var(--text-primary)]">
                              {may.trangThai === TRANG_THAI_TAI_SAN.HU_HONG ||
                              may.trangThai === TRANG_THAI_TAI_SAN.DANG_SUA_CHUA ? (
                                <span
                                  className="h-1.5 w-1.5 shrink-0 rounded-full"
                                  style={{ backgroundColor: layMauTrangThaiMay(may.trangThai) }}
                                />
                              ) : null}
                              <span className="truncate">
                                {boGhiChuNgoac(may.tenMay)}
                              </span>
                            </span>
                          </button>
                        ))}
                      </div>
                    ) : (
                      <div className="space-y-0.5">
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
                            className="flex min-h-[38px] w-full items-center justify-between gap-2 rounded-[var(--radius-4)] bg-transparent px-3 py-1.5 text-left text-xs transition-colors hover:bg-[var(--bg-inset)] disabled:opacity-50 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)]"
                          >
                            <span className="truncate font-medium text-[var(--text-primary)]">
                              {item.tenHienThi}
                            </span>
                            <span className="shrink-0 rounded-full bg-[var(--bg-inset)] px-2 py-0.5 text-xs font-semibold tabular-nums text-[var(--text-primary)]">
                              {item.soMay}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <div className="shrink-0 pt-1">
                <Button asChild size="sm" className="h-8 w-full text-xs">
                  <Link href={`/may-tinh?khoaPhongId=${encodeURIComponent(khoaLoc3D)}`}>
                    Xem danh sách máy
                  </Link>
                </Button>
              </div>
            </div>
          ) : null}

          {/* --- Cấp 1: Danh sách tầng accordion FLIP GPU mượt chuẩn macOS (đồng nhất cấu trúc 2 hàng đầu với Cấp 2) --- */}
          {capXem === 'toa-nha' && !hienPanelLocKhoaCap1 ? (
            <div
              key="cap1-toa-nha"
              className={cn('flex min-h-0 flex-1 flex-col gap-3', lopChuyenPanelPhai)}
            >
              <div className="flex shrink-0 items-center justify-between gap-2">
                <button
                  type="button"
                  aria-label="Đóng bảng chi tiết"
                  title="Đóng (Esc)"
                  onClick={() => {
                    setHuongPanelPhai('none');
                    setTangThuTuChon(null);
                  }}
                  className="mac-btn-glass-press relative inline-flex h-11 w-11 md:h-9 md:w-9 shrink-0 items-center justify-center rounded-full bg-[var(--bg-subtle)] text-[var(--text-primary)] transition-colors duration-150 ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle-hover)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
                {dangDungToanVien < tongMayToanVien ? (
                  <span className="text-xs font-medium tabular-nums text-[var(--text-secondary)]">
                    {dinhDangSo(tongMayToanVien - dangDungToanVien)} cần xử lý
                  </span>
                ) : null}
              </div>

              <h2 className="shrink-0 truncate text-base font-semibold text-[var(--text-primary)]">
                Toàn bệnh viện
              </h2>

              <div className="flex min-h-0 flex-1 flex-col gap-1 pt-1">
                <div
                  ref={(el) => {
                    danhSachTangScrollRef.current = el;
                    accordionTang.setListRef(el);
                  }}
                  className="relative -ml-1 -mr-2 max-h-[460px] min-h-0 flex-1 space-y-0 overflow-x-hidden overflow-y-auto overscroll-contain py-0.5 pl-1 pr-2 xl:max-h-none"
                >
                  {[...danhSachTang].reverse().map((tg) => {
                    const meta = MO_TA_TANG_3D[tg.thuTu];
                    const dangMo = tangDangChon?.thuTu === tg.thuTu;
                    const dangHover = tangHoverThuTu === tg.thuTu;
                    const coCanhBao = tg.huHong > 0 || tg.dangSuaChua > 0;
                    const khongGianThem = meta?.khongGianThem ?? [];
                    const vungLienKetTang = vungLienKetTheoTangMap.get(tg.thuTu) ?? [];
                    const soDonViTang = tg.khoaList.length + vungLienKetTang.length;
                    const tongMucTang = soDonViTang + khongGianThem.length;
                    const triggerId = `bv3d-tang-trigger-${tg.thuTu}`;
                    const panelId = `bv3d-tang-panel-${tg.thuTu}`;

                    return (
                      <div
                        key={tg.id}
                        ref={(el) => {
                          if (el) mucTangAccordionRefs.current.set(tg.thuTu, el);
                          else mucTangAccordionRefs.current.delete(tg.thuTu);
                          accordionTang.registerRow(tg.thuTu, el);
                        }}
                        className={cn(
                          'relative rounded-[var(--radius-6)] p-1 transition-[background-color] duration-200 ease-[var(--ease-out)]',
                          dangMo ? 'bg-[var(--bg-inset)]' : 'bg-transparent',
                        )}
                      >
                        <div className="mac-floor-row-header relative flex items-center">
                          <button
                            id={triggerId}
                            type="button"
                            aria-expanded={dangMo}
                            aria-controls={panelId}
                            title={meta?.nhanCallout ?? tg.tenTang}
                            onMouseEnter={() => setTangHoverThuTu(tg.thuTu)}
                            onMouseLeave={() => setTangHoverThuTu(null)}
                            onClick={() =>
                              setTangThuTuChon((prev) => (prev === tg.thuTu ? null : tg.thuTu))
                            }
                            className="group/row relative flex min-h-[44px] min-w-0 flex-1 items-center justify-between gap-2 rounded-[var(--radius-4)] px-2 py-1 text-left text-xs cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)] xl:min-h-[30px]"
                          >
                            {/* Lớp nền viên thuốc co góc mượt trên GPU bằng clip-path thay vì đổi width */}
                            <span
                              aria-hidden="true"
                              className={cn(
                                'mac-floor-row-pill pointer-events-none absolute inset-0 rounded-[var(--radius-4)] bg-[var(--bg-subtle)]',
                                dangMo
                                  ? 'mac-floor-row-pill--open opacity-100'
                                  : dangHover
                                    ? 'opacity-100'
                                    : 'opacity-0 [@media(hover:hover)_and_(pointer:fine)]:group-hover/row:opacity-100 group-active/row:bg-[var(--bg-subtle-hover)] group-active/row:opacity-100',
                              )}
                            />
                            <span className="relative z-10 flex min-w-0 items-center gap-1.5">
                              <ChevronRight
                                aria-hidden="true"
                                className={cn(
                                  'h-3.5 w-3.5 shrink-0 transition-transform duration-[220ms] ease-[var(--ease-drawer)]',
                                  dangMo
                                    ? 'rotate-90 text-[var(--text-primary)]'
                                    : 'text-[var(--text-muted)]',
                                )}
                              />
                              <span className="truncate text-xs font-semibold text-[var(--text-primary)]">
                                {tg.tenTang}
                              </span>
                            </span>
                            {coCanhBao ? (
                              <span
                                className={cn(
                                  'mac-floor-row-summary relative z-10 flex shrink-0 items-center',
                                  dangMo && 'mac-floor-row-summary--open',
                                )}
                              >
                                <span
                                  className="h-1.5 w-1.5 rounded-full"
                                  style={{
                                    backgroundColor:
                                      tg.huHong > 0 ? 'var(--error)' : 'var(--warning)',
                                  }}
                                />
                              </span>
                            ) : null}
                          </button>

                          <div
                            data-open={dangMo ? 'true' : 'false'}
                            aria-hidden={!dangMo}
                            inert={!dangMo}
                            className="mac-floor-row-action absolute right-0 top-1/2 z-20"
                          >
                            <NavIconButton
                              huong="tien"
                              nhan={`Mở mặt bằng ${tg.tenTang}`}
                              onClick={() => vaoSanTang(tg.thuTu)}
                              variant="surface"
                              size="sm"
                              tooltipSide="left"
                              className="h-11 w-11 md:h-8 md:w-8 xl:h-7 xl:w-7"
                            />
                          </div>
                        </div>

                        <div
                          id={panelId}
                          ref={(el) => accordionTang.registerBody(tg.thuTu, el)}
                          role="region"
                          aria-labelledby={triggerId}
                          aria-hidden={!dangMo}
                          inert={!dangMo}
                          className={cn(dangMo ? 'relative' : 'hidden')}
                        >
                          <div className="space-y-0.5 px-0.5 pb-0.5 pt-1">
                            {tongMucTang > 0 ? (
                              <div className="space-y-0.5">
                                {tg.khoaList.map((kp) => (
                                  <button
                                    key={kp.id}
                                    type="button"
                                    title={boGhiChuNgoac(kp.tenKhoaPhong)}
                                    onClick={() => vaoGocPhong(kp)}
                                    className="mac-btn-glass-press flex min-h-[44px] w-full items-center justify-between gap-2 rounded-[var(--radius-4)] px-2 py-1 text-left text-xs [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-surface)] active:bg-[var(--bg-surface)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)] xl:min-h-[32px]"
                                  >
                                    <span className="flex min-w-0 flex-1 items-center gap-1.5 font-medium text-[var(--text-primary)]">
                                      {kp.huHong > 0 || kp.dangSuaChua > 0 ? (
                                        <span
                                          className="h-1.5 w-1.5 shrink-0 rounded-full"
                                          style={{ backgroundColor: layMauTrangThaiDonVi(kp) }}
                                        />
                                      ) : null}
                                      <span className="truncate">
                                        {rutGonTenKhoa(kp.tenKhoaPhong)}
                                      </span>
                                    </span>
                                    <span className="shrink-0 font-mono text-xs font-semibold tabular-nums text-[var(--text-secondary)]">
                                      {kp.tongMayTinh}
                                    </span>
                                  </button>
                                ))}
                                {vungLienKetTang.map((lk) => (
                                  <button
                                    key={lk.id}
                                    type="button"
                                    title={lk.tenHienThi}
                                    onClick={() =>
                                      vaoGocPhong(lk.khoaGoc, lk.phongGocId, null, tg.thuTu)
                                    }
                                    className="mac-btn-glass-press flex min-h-[44px] w-full items-center justify-between gap-2 rounded-[var(--radius-4)] px-2 py-1 text-left text-xs [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-surface)] active:bg-[var(--bg-surface)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)] xl:min-h-[32px]"
                                  >
                                    <span className="flex min-w-0 flex-1 items-center gap-1.5 font-medium text-[var(--text-primary)]">
                                      {lk.khoaGoc.huHong > 0 || lk.khoaGoc.dangSuaChua > 0 ? (
                                        <span
                                          className="h-1.5 w-1.5 shrink-0 rounded-full"
                                          style={{
                                            backgroundColor: layMauTrangThaiDonVi(lk.khoaGoc),
                                          }}
                                        />
                                      ) : null}
                                      <span className="truncate">{lk.tenHienThi}</span>
                                    </span>
                                    <span className="shrink-0 font-mono text-xs font-semibold tabular-nums text-[var(--text-secondary)]">
                                      {lk.soMay}
                                    </span>
                                  </button>
                                ))}
                                {khongGianThem.map((kg) => (
                                  <div
                                    key={kg.ten}
                                    title={kg.ten}
                                    className="flex min-h-[30px] items-center justify-between gap-2 rounded-[var(--radius-4)] px-2 py-1 text-xs text-[var(--text-secondary)]"
                                  >
                                    <span className="truncate">{kg.ten}</span>
                                    <span className="shrink-0 font-mono text-xs tabular-nums text-[var(--text-muted)]">
                                      —
                                    </span>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <p className="px-2 py-1.5 text-xs text-[var(--text-muted)]">
                                Chưa có đơn vị
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {khoaNgoaiList.length > 0 ? (
                <div className="shrink-0 space-y-1 pt-2">
                  <p className="text-xs font-medium text-[var(--text-muted)]">Khu ngoài trời</p>
                  {khoaNgoaiList.map((kp) => (
                    <button
                      key={kp.id}
                      type="button"
                      onMouseEnter={() => setKhuNgoaiHoverMa(kp.maKhoaPhong)}
                      onMouseLeave={() => setKhuNgoaiHoverMa(null)}
                      onClick={() => vaoGocPhong(kp)}
                      className={cn(
                        'mac-btn-glass-press flex min-h-[44px] w-full items-center justify-between gap-2 rounded-[var(--radius-4)] px-2.5 py-1 text-left text-xs cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)] xl:min-h-[34px]',
                        khuNgoaiHoverMa === kp.maKhoaPhong
                          ? 'bg-[var(--primary-soft)]'
                          : '[@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)]',
                      )}
                    >
                      <span className="flex min-w-0 items-center gap-1.5 font-medium text-[var(--text-primary)]">
                        {kp.huHong > 0 || kp.dangSuaChua > 0 ? (
                          <span
                            className="h-1.5 w-1.5 shrink-0 rounded-full"
                            style={{ backgroundColor: layMauTrangThaiDonVi(kp) }}
                          />
                        ) : null}
                        <span className="truncate">{rutGonTenKhoa(kp.tenKhoaPhong)}</span>
                      </span>
                      <span className="shrink-0 font-mono text-xs font-semibold tabular-nums text-[var(--text-secondary)]">
                        {kp.tongMayTinh}
                      </span>
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
          ) : null}

          {/* --- Cấp 2: Chuyển tầng & Danh sách khoa phòng --- */}
          {capXem === 'san-tang' && tangDangChon ? (
            <div
              key={`cap2-${tangDangChon.thuTu}`}
              className={cn('flex min-h-0 flex-1 flex-col gap-3', lopChuyenPanelPhai)}
            >
              <div className="flex shrink-0 items-center justify-between gap-2">
                <NavIconButton
                  huong="lui"
                  nhan={
                    khoaLoc3D && phanBoLocTheoTang.length >= 2
                      ? `Quay lại xem ${phanBoLocTheoTang.length} tầng của khoa đang lọc`
                      : 'Quay lại tòa nhà'
                  }
                  phimTat="Esc"
                  onClick={veToaNha}
                  variant="subtle"
                  size="sm"
                  tooltipSide="top"
                />
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={!tangDuoi}
                    onClick={() => tangDuoi && vaoSanTang(tangDuoi.thuTu, { thayThe: true })}
                    aria-label="Xuống tầng dưới"
                    title="Xuống tầng dưới"
                    className="mac-btn-glass-press inline-flex h-11 w-11 md:h-9 md:w-9 shrink-0 items-center justify-center rounded-full bg-[var(--bg-subtle)] text-sm font-medium text-[var(--text-primary)] transition-colors [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle-hover)] disabled:pointer-events-none disabled:opacity-35 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
                  >
                    ↓
                  </button>
                  <button
                    type="button"
                    disabled={!tangTren}
                    onClick={() => tangTren && vaoSanTang(tangTren.thuTu, { thayThe: true })}
                    aria-label="Lên tầng trên"
                    title="Lên tầng trên"
                    className="mac-btn-glass-press inline-flex h-11 w-11 md:h-9 md:w-9 shrink-0 items-center justify-center rounded-full bg-[var(--bg-subtle)] text-sm font-medium text-[var(--text-primary)] transition-colors [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle-hover)] disabled:pointer-events-none disabled:opacity-35 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
                  >
                    ↑
                  </button>
                </div>
              </div>

              <h2 className="shrink-0 text-base font-semibold text-[var(--text-primary)]">
                {tangDangChon.tenTang}
              </h2>

              {mucTieuDinhVi && mucTieuDinhVi.thuTuTang === tangDangChon.thuTu ? (
                <div className="shrink-0 space-y-2.5 rounded-[var(--radius-6)] bg-[var(--bg-inset)] p-3">
                  <div className="flex items-start justify-between gap-2">
                    <h3
                      title={mucTieuDinhVi.tenHienThi}
                      className="min-w-0 flex-1 line-clamp-2 text-sm font-semibold leading-snug text-[var(--text-primary)]"
                    >
                      {mucTieuDinhVi.tenHienThi}
                    </h3>
                    <button
                      type="button"
                      aria-label="Bỏ chọn"
                      title="Bỏ chọn (Esc)"
                      onClick={thoatCoLapPhongTrenTang}
                      className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[var(--shadow-subtle)] transition-colors hover:bg-[var(--bg-surface-hover)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    onClick={() =>
                      vaoGocPhong(
                        mucTieuDinhVi.khoa,
                        mucTieuDinhVi.phongId,
                        null,
                        mucTieuDinhVi.thuTuTang,
                      )
                    }
                    className="h-8 w-full text-xs"
                  >
                    Xem chi tiết
                  </Button>
                </div>
              ) : null}

              {maKhoaLocSet && khoaLoc3DResolved.tenKhoaHienThi ? (
                <div className="flex shrink-0 flex-wrap items-center justify-between gap-1.5 rounded-[var(--radius-6)] bg-[var(--bg-inset)] px-3 py-2 text-xs">
                  <span className="min-w-0 truncate font-semibold text-[var(--text-primary)]">
                    {rutGonTenKhoa(khoaLoc3DResolved.tenKhoaHienThi)}
                  </span>
                  <div className="flex shrink-0 items-center gap-1">
                    {phanBoLocTheoTang.length >= 2 ? (
                      <button
                        type="button"
                        onClick={veToaNha}
                        className="rounded-full bg-[var(--primary-solid)] px-2.5 py-0.5 text-xs font-semibold text-[var(--text-on-primary)] shadow-xs transition-opacity hover:opacity-90 active:scale-[0.97] cursor-pointer"
                      >
                        Xem {phanBoLocTheoTang.length} tầng
                      </button>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => xuLyChonKhoa3D('')}
                      className="rounded-full bg-[var(--bg-surface)] px-2.5 py-0.5 text-xs font-semibold text-[var(--text-primary)] shadow-[var(--shadow-subtle)] transition-[background-color,transform] duration-150 ease-[var(--ease-out)] hover:bg-[var(--bg-surface-hover)] active:scale-[0.97] cursor-pointer"
                    >
                      Bỏ lọc
                    </button>
                  </div>
                </div>
              ) : null}

              <div className="-ml-1 -mr-2 max-h-[500px] min-h-0 flex-1 space-y-1 overflow-y-auto overscroll-contain py-0.5 pl-1 pr-2 xl:max-h-none">
                {tangDangChon.khoaList
                  .filter((kp) => !maKhoaLocSet || maKhoaLocSet.has(kp.maKhoaPhong))
                  .map((kp) => {
                  const isHover = khoaHoverId === kp.id;
                  const isFocused = khoaDinhViId === kp.id;
                  const khopLocKhoa = Boolean(khoaLocIdSet?.has(kp.id));
                  const soMayHienThi =
                    maKhoaLocSet && kp.maKhoaPhong === 'PCNTT' && tangDangChon.thuTu === 2
                      ? (tomTatLocTheoTangMap
                          .get(2)
                          ?.donVi.find((d) => d.id === kp.id)?.soMay ??
                        Math.max(1, kp.tongMayTinh - 3))
                      : maKhoaLocSet && kp.maKhoaPhong === 'QTM' && tangDangChon.thuTu === 7
                        ? (tomTatLocTheoTangMap.get(7)?.soMay ?? kp.tongMayTinh)
                        : kp.maKhoaPhong === 'PTCKT' && tangDangChon.thuTu === 2
                          ? Math.max(
                              1,
                              kp.tongMayTinh -
                                (kp.phongLamViec.find((p) =>
                                  p.tenPhong.toLowerCase().includes('quầy thu'),
                                )?.soMayTheoCay ?? 0),
                            )
                          : kp.tongMayTinh;
                  return (
                    <button
                      key={kp.id}
                      type="button"
                      onMouseEnter={() => setKhoaHoverId(kp.id)}
                      onMouseLeave={() => setKhoaHoverId(null)}
                      onClick={() =>
                        xuLyChonPhongTrenTang(
                          taoMucTieuTuKhoa(kp, tangDangChon.thuTu, tangDangChon.tenTang),
                        )
                      }
                      className={cn(
                        'flex min-h-[38px] w-full items-center justify-between gap-2 rounded-[var(--radius-4)] px-3 py-1.5 text-left transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)]',
                        isFocused
                          ? 'bg-[var(--bg-subtle-hover)]'
                          : isHover || khopLocKhoa
                            ? 'bg-[var(--bg-inset)]'
                            : 'bg-transparent hover:bg-[var(--bg-inset)]',
                      )}
                    >
                      <div className="flex min-w-0 items-center gap-1.5">
                        {kp.huHong > 0 || kp.dangSuaChua > 0 ? (
                          <span
                            className="h-1.5 w-1.5 shrink-0 rounded-full"
                            style={{ backgroundColor: layMauTrangThaiDonVi(kp) }}
                          />
                        ) : null}
                        <p
                          className={cn(
                            'truncate text-xs text-[var(--text-primary)]',
                            isFocused ? 'font-semibold' : 'font-medium',
                          )}
                        >
                          {rutGonTenKhoa(kp.tenKhoaPhong)}
                        </p>
                      </div>
                      <span
                        className={cn(
                          'shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums text-[var(--text-primary)] transition-colors',
                          isFocused
                            ? 'bg-[var(--bg-surface)] shadow-[var(--shadow-subtle)]'
                            : 'bg-[var(--bg-inset)]',
                        )}
                      >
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
                  const isFocused = khoaDinhViId === lk.id;
                  return (
                    <button
                      key={lk.id}
                      type="button"
                      onMouseEnter={() => setKhoaHoverId(lk.id)}
                      onMouseLeave={() => setKhoaHoverId(null)}
                      onClick={() => xuLyChonPhongTrenTang(taoMucTieuTuLienKet(lk, tangDangChon))}
                      className={cn(
                        'flex min-h-[38px] w-full items-center justify-between gap-2 rounded-[var(--radius-4)] px-3 py-1.5 text-left transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)]',
                        isFocused
                          ? 'bg-[var(--bg-subtle-hover)]'
                          : isHover || maKhoaLocSet
                            ? 'bg-[var(--bg-inset)]'
                            : 'bg-transparent hover:bg-[var(--bg-inset)]',
                      )}
                    >
                      <div className="flex min-w-0 items-center gap-1.5">
                        {lk.khoaGoc.huHong > 0 || lk.khoaGoc.dangSuaChua > 0 ? (
                          <span
                            className="h-1.5 w-1.5 shrink-0 rounded-full"
                            style={{ backgroundColor: layMauTrangThaiDonVi(lk.khoaGoc) }}
                          />
                        ) : null}
                        <p
                          className={cn(
                            'truncate text-xs text-[var(--text-primary)]',
                            isFocused ? 'font-semibold' : 'font-medium',
                          )}
                        >
                          {lk.tenHienThi}
                        </p>
                      </div>
                      <span
                        className={cn(
                          'shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums text-[var(--text-primary)] transition-colors',
                          isFocused
                            ? 'bg-[var(--bg-surface)] shadow-[var(--shadow-subtle)]'
                            : 'bg-[var(--bg-inset)]',
                        )}
                      >
                        {lk.soMay}
                      </span>
                    </button>
                  );
                })}

                {/* Khi đang lọc 1 khoa ở Cấp 2: liệt kê thẳng danh sách máy thuộc khoa đó trên tầng này để bấm tới ngay */}
                {maKhoaLocSet ? (
                  nhomLocTrenTangDangChon && nhomLocTrenTangDangChon.mayTinh.length > 0 ? (
                    <div className="space-y-0.5 pt-2">
                      <p className="px-3 pb-1 text-xs font-semibold text-[var(--text-secondary)]">
                        Máy tính tại {tangDangChon.tenTang}
                      </p>
                      {nhomLocTrenTangDangChon.mayTinh.map(({ may, viTriNgan }) => (
                        <button
                          key={may.id}
                          type="button"
                          title={viTriNgan ? `${may.tenMay} — ${viTriNgan}` : may.tenMay}
                          onClick={() => nhayToiMayTuTimKiem(may)}
                          className="flex min-h-[38px] w-full items-center justify-between gap-2 rounded-[var(--radius-4)] bg-transparent px-3 py-1.5 text-left text-xs transition-colors hover:bg-[var(--bg-inset)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)]"
                        >
                          <span className="flex min-w-0 flex-1 items-center gap-1.5 font-medium text-[var(--text-primary)]">
                            {may.trangThai === TRANG_THAI_TAI_SAN.HU_HONG ||
                            may.trangThai === TRANG_THAI_TAI_SAN.DANG_SUA_CHUA ? (
                              <span
                                className="h-1.5 w-1.5 shrink-0 rounded-full"
                                style={{ backgroundColor: layMauTrangThaiMay(may.trangThai) }}
                              />
                            ) : null}
                            <span className="truncate">
                              {boGhiChuNgoac(may.tenMay)}
                            </span>
                          </span>
                        </button>
                      ))}
                    </div>
                  ) : !nhomLocTrenTangDangChon ? (
                    <div className="space-y-2 rounded-[var(--radius-8)] bg-[var(--bg-inset)] p-3 text-xs text-[var(--text-secondary)]">
                      <p>Không có máy tính tại {tangDangChon.tenTang}.</p>
                      {phanBoLocTheoTang.some((g) => g.thuTu >= 0) ? (
                        <div className="flex flex-wrap gap-1.5">
                          {phanBoLocTheoTang
                            .filter((g) => g.thuTu >= 0)
                            .map((g) => (
                              <button
                                key={g.thuTu}
                                type="button"
                                onClick={() => vaoSanTang(g.thuTu, { thayThe: true })}
                                className="inline-flex min-h-[28px] items-center rounded-full bg-[var(--primary-solid)] px-2.5 text-xs font-semibold text-[var(--text-on-primary)] transition-transform duration-150 ease-[var(--ease-out)] active:scale-[0.97] cursor-pointer"
                              >
                                {g.tenTang} · {g.soMay}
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
                      className="flex min-h-[36px] items-center justify-between gap-2 rounded-[var(--radius-4)] bg-[var(--bg-inset)] px-3 py-1.5 text-left"
                    >
                      <p className="truncate text-xs font-medium text-[var(--text-secondary)]">
                        {kg.ten}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          ) : null}

          {/* --- Cấp 3: Thông số máy đang chọn & Danh sách máy trong phòng --- */}
          {capXem === 'goc-phong' && khoaDangChon ? (
            <div
              key={`cap3-${khoaDangChon.id}-${phongHieuLuc?.id ?? 'default'}`}
              className={cn('flex min-h-0 flex-1 flex-col gap-3', lopChuyenPanelPhai)}
            >
              <div className="flex shrink-0 items-center justify-between gap-2">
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
                {boTriPhong3D.chuaXacDinhViTri.length > 0 ? (
                  <span className="text-xs font-medium tabular-nums text-[var(--text-secondary)]">
                    {boTriPhong3D.chuaXacDinhViTri.length} chưa định vị
                  </span>
                ) : null}
              </div>

              <h2 className="shrink-0 truncate text-base font-semibold text-[var(--text-primary)]">
                {phongHieuLuc
                  ? boGhiChuNgoac(phongHieuLuc.tenPhong)
                  : rutGonTenKhoa(khoaDangChon.tenKhoaPhong)}
              </h2>

              <div className="-ml-1 -mr-2 flex min-h-0 flex-1 flex-col gap-3 py-0.5 pl-1 pr-2 xl:overflow-y-auto overscroll-contain [&::-webkit-scrollbar-track]:mb-1.5">
              {mayTinhKhoaQuery.isLoading ? (
                <Skeleton className="h-44 w-full shrink-0" />
              ) : banDangChon ? (
                <div className="shrink-0 space-y-2.5 rounded-[var(--radius-6)] bg-[var(--bg-inset)] p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="font-mono text-xs font-semibold text-[var(--text-primary)]">
                        {banDangChon.may.maTaiSan}
                      </span>
                      <h3
                        title={banDangChon.tenHienThi ?? banDangChon.may.tenMay}
                        className="truncate text-sm font-semibold text-[var(--text-primary)]"
                      >
                        {banDangChon.tenHienThi ?? rutGonTenQuayTrongPhong(banDangChon.may.tenMay)}
                      </h3>
                    </div>
                    <StatusBadge trangThai={banDangChon.may.trangThai} />
                  </div>

                  <div className="flex items-start gap-1.5 rounded-[var(--radius-4)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-medium text-[var(--text-primary)]">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--text-secondary)]" aria-hidden="true" />
                    <span className="min-w-0 leading-snug">
                      {laKhoaNgoaiDangChon
                        ? 'Khu ngoài trời'
                        : khoaDangChon.maKhoaPhong === 'PCNTT' &&
                            phongHieuLuc?.tenPhong.toLowerCase().includes('phòng họp')
                          ? 'Tầng 2 · Phòng họp'
                          : khoaDangChon.maKhoaPhong === 'PCNTT' &&
                              phongHieuLuc?.tenPhong.toLowerCase().includes('thông tin')
                            ? 'Tầng 1 · Kiosk Thông tin'
                            : khoaDangChon.maKhoaPhong === 'PCNTT' &&
                                (phongHieuLuc?.tenPhong.toLowerCase().includes('bốc số') ||
                                  phongHieuLuc?.tenPhong.toLowerCase().includes('kiosk'))
                              ? 'Tầng 1 · Kiosk Bốc số'
                              : khoaDangChon.maKhoaPhong === 'QTM' &&
                                  (phongHieuLuc?.tenPhong.toLowerCase().includes('tầng 1') ||
                                    phongHieuLuc?.tenPhong.toLowerCase().includes('tiếp nhận'))
                                ? 'Tầng 1 · Quầy Thẩm mỹ'
                                : khoaDangChon.maKhoaPhong === 'PTCKT' &&
                                    phongHieuLuc?.tenPhong.toLowerCase().includes('quầy thu')
                                  ? 'Tầng 2 · Quầy thu'
                                  : [
                                      khoaDangChon.tenTang,
                                      phongHieuLuc
                                        ? boGhiChuNgoac(phongHieuLuc.tenPhong)
                                        : rutGonTenKhoa(khoaDangChon.tenKhoaPhong),
                                    ]
                                      .filter(Boolean)
                                      .join(' · ')}
                    </span>
                  </div>

                  {/* Đổi hoặc gỡ vị trí máy trên sơ đồ (theo quyền cập nhật thiết bị) */}
                  {coTheQuanLyBoTri ? (
                    <div className="flex items-center justify-between gap-2 py-1">
                      <button
                        type="button"
                        disabled={capNhatBoTriMutation.isPending}
                        onClick={() =>
                          batDauDatViTriMay(banDangChon.may, banDangChon.huongQuay)
                        }
                        className="-ml-2 inline-flex items-center rounded-full px-2 py-1 text-xs font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-subtle)] cursor-pointer disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
                      >
                        Đổi vị trí
                      </button>
                      <button
                        type="button"
                        disabled={capNhatBoTriMutation.isPending}
                        onClick={() =>
                          setXacNhanBoTri({
                            loai: 'go-bo',
                            may: banDangChon.may,
                            tenHienThi:
                              banDangChon.tenHienThi ??
                              rutGonTenQuayTrongPhong(banDangChon.may.tenMay),
                          })
                        }
                        className="-mr-2 inline-flex items-center rounded-full px-2 py-1 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-subtle)] cursor-pointer disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
                      >
                        Gỡ khỏi sơ đồ
                      </button>
                    </div>
                  ) : null}

                  <dl className="space-y-1.5 text-xs">
                    <div className="flex items-baseline justify-between gap-3">
                      <dt className="shrink-0 text-[var(--text-muted)]">Hostname</dt>
                      <dd className="min-w-0 truncate text-right font-mono font-medium text-[var(--text-primary)]">
                        {banDangChon.may.hostname}
                      </dd>
                    </div>
                    <div className="flex items-baseline justify-between gap-3">
                      <dt className="shrink-0 text-[var(--text-muted)]">Địa chỉ IP</dt>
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
                      nhan="Hồ sơ máy tính"
                      variant="surface"
                      size="sm"
                      tooltipSide="left"
                    />
                  </div>
                </div>
              ) : (
                <p className="rounded-[var(--radius-4)] bg-[var(--bg-subtle)] p-3 text-xs text-[var(--text-secondary)]">
                  Chưa có máy tính.
                </p>
              )}

              <div className="shrink-0 space-y-0.5 pt-1">
                <p className="px-3 pb-1 text-xs font-semibold text-[var(--text-secondary)]">
                  Máy tính trong phòng
                </p>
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
                        'flex min-h-[38px] w-full items-center justify-between gap-2 rounded-[var(--radius-4)] px-3 py-1.5 text-left text-xs transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)]',
                        active
                          ? 'bg-[var(--bg-subtle-hover)]'
                          : 'bg-transparent hover:bg-[var(--bg-inset)]',
                      )}
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        <span
                          className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                          style={{ backgroundColor: dotColor }}
                        >
                          {idx + 1}
                        </span>
                        <div className="min-w-0">
                          <p
                            title={ban.tenHienThi ?? ban.may.tenMay}
                            className="truncate font-medium text-[var(--text-primary)]"
                          >
                            {ban.tenHienThi ?? rutGonTenQuayTrongPhong(ban.may.tenMay)}
                          </p>
                          <p className="truncate font-mono text-xs text-[var(--text-muted)]">
                            {ban.may.maTaiSan}
                          </p>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Chỉ hiện danh sách chưa xác định vị trí khi thực sự có máy chưa đặt */}
              {boTriPhong3D.chuaXacDinhViTri.length > 0 ? (
                <div className="shrink-0 space-y-1.5 pt-2">
                  <p className="px-1 text-xs font-semibold text-[var(--text-primary)]">
                    Chưa định vị
                  </p>
                  <div className="max-h-[220px] space-y-1 overflow-y-auto overscroll-contain pr-0.5 xl:max-h-none xl:overflow-visible xl:pr-0">
                    {boTriPhong3D.chuaXacDinhViTri.map((may) => {
                      const dangDat = mayDangDatViTri?.id === may.id;
                      return (
                        <div
                          key={may.id}
                          className={cn(
                            'flex items-center justify-between gap-2 rounded-[var(--radius-8)] px-2.5 py-1.5 text-xs transition-colors',
                            dangDat
                              ? 'bg-[var(--bg-subtle-hover)]'
                              : 'bg-[var(--bg-inset)]',
                          )}
                        >
                          <div className="min-w-0">
                            <p className="truncate font-medium text-[var(--text-primary)]">
                              {rutGonTenQuayTrongPhong(may.tenMay)}
                            </p>
                            <p className="truncate font-mono text-xs text-[var(--text-muted)]">
                              {may.maTaiSan}
                            </p>
                          </div>
                          {coTheQuanLyBoTri ? (
                            <button
                              type="button"
                              disabled={capNhatBoTriMutation.isPending}
                              onClick={() =>
                                dangDat ? huyDatViTriMay() : batDauDatViTriMay(may)
                              }
                              className={cn(
                                'shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]',
                                dangDat
                                  ? 'bg-[var(--bg-surface)] text-[var(--text-primary)]'
                                  : 'bg-[var(--primary-solid)] text-[var(--text-on-primary)] hover:opacity-90',
                              )}
                            >
                              {dangDat ? 'Đang chọn...' : 'Định vị'}
                            </button>
                          ) : (
                            <span className="shrink-0 text-xs text-[var(--text-muted)]">
                              Chưa bố trí
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : null}

              {coTheQuanLyBoTri && soTuyChinhPhongHienTai > 0 ? (
                <div className="mt-auto shrink-0 flex justify-end pt-2">
                  <button
                    type="button"
                    disabled={datLaiBoTriPhongMutation.isPending}
                    onClick={() =>
                      setXacNhanBoTri({
                        loai: 'khoi-phuc-mac-dinh',
                        soThayDoi: soTuyChinhPhongHienTai,
                      })
                    }
                    title="Khôi phục mặc định"
                    className="-mr-2 inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-subtle)] cursor-pointer disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
                  >
                    {datLaiBoTriPhongMutation.isPending ? 'Đang khôi phục...' : 'Khôi phục mặc định'}
                  </button>
                </div>
              ) : null}
              </div>
            </div>
          ) : null}
              </div>
            </aside>
          </div>
        </div>
      </div>

      {/* Hộp thoại phóng to bản vẽ mặt bằng gốc từng tầng */}
      <Dialog open={moBanVeLon && Boolean(banVeCadHienTai)} onOpenChange={setMoBanVeLon}>
        <DialogContent className="max-w-6xl">
          <DialogHeader>
            <DialogTitle>Mặt bằng {tangDangChon?.tenTang ?? ''}</DialogTitle>
            <DialogDescription className="sr-only">
              Bản vẽ mặt bằng {tangDangChon?.tenTang ?? ''}.
            </DialogDescription>
          </DialogHeader>
          {banVeCadHienTai ? (
            <div className="overflow-hidden rounded-[var(--radius-12)] bg-white p-3">
              <div className="max-h-[calc(75dvh-24px)] overflow-auto overscroll-contain rounded-[var(--radius-6)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={banVeCadHienTai}
                  alt={`Bản vẽ mặt bằng CAD ${tangDangChon?.tenTang ?? ''}`}
                  className="h-auto w-full min-w-[720px] rounded-[6px]"
                />
              </div>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>

      {/* Hộp thoại xác nhận các thao tác bố trí quan trọng trên sơ đồ 3D */}
      <ConfirmDestructiveDialog
        open={Boolean(xacNhanBoTri)}
        onOpenChange={(open) => {
          if (!open) setXacNhanBoTri(null);
        }}
        tieuDe={
          xacNhanBoTri?.loai === 'go-bo'
            ? `Gỡ "${xacNhanBoTri.tenHienThi}" khỏi sơ đồ?`
            : xacNhanBoTri?.loai === 'luu-vi-tri'
              ? `Lưu vị trí mới cho "${xacNhanBoTri.tenHienThi}"?`
              : xacNhanBoTri?.loai === 'khoi-phuc-mac-dinh'
                ? 'Khôi phục bố trí mặc định?'
                : 'Xác nhận thao tác?'
        }
        moTa={
          xacNhanBoTri?.loai === 'go-bo'
            ? `Máy tính ${xacNhanBoTri.may.maTaiSan} sẽ được chuyển sang mục Chưa định vị trên mặt bằng này. Bạn có thể đặt lại vị trí hoặc khôi phục mặc định bất cứ lúc nào.`
            : xacNhanBoTri?.loai === 'luu-vi-tri'
              ? `Máy tính ${xacNhanBoTri.may.maTaiSan} sẽ được đặt tại vị trí vừa chọn trên mặt bằng (hướng quay ${xacNhanBoTri.huongQuay}°).`
              : xacNhanBoTri?.loai === 'khoi-phuc-mac-dinh'
                ? `Toàn bộ ${xacNhanBoTri.soThayDoi} tùy chỉnh vị trí và máy đã gỡ trên mặt bằng này sẽ được đưa về sơ đồ kiến trúc ban đầu.`
                : ''
        }
        nhanXacNhan={
          xacNhanBoTri?.loai === 'go-bo'
            ? 'Gỡ khỏi sơ đồ'
            : xacNhanBoTri?.loai === 'luu-vi-tri'
              ? 'Lưu vị trí'
              : 'Khôi phục mặc định'
        }
        bienThe={xacNhanBoTri?.loai === 'luu-vi-tri' ? 'primary' : 'destructive'}
        dangXuLy={capNhatBoTriMutation.isPending || datLaiBoTriPhongMutation.isPending}
        onConfirm={() => {
          if (!xacNhanBoTri) return;
          if (xacNhanBoTri.loai === 'go-bo') {
            goBoMayKhoiSoDo(xacNhanBoTri.may);
            return;
          }
          if (xacNhanBoTri.loai === 'khoi-phuc-mac-dinh') {
            datLaiBoTriPhongMutation.mutate();
            return;
          }
          if (xacNhanBoTri.loai === 'luu-vi-tri') {
            if (!khoaBoTriKey || !coTheQuanLyBoTri) return;
            const { may: mayDat, x: cx, y: cy, huongQuay: goc } = xacNhanBoTri;
            capNhatBoTriMutation.mutate({
              mayTinhId: mayDat.id,
              payload: {
                khoaPhongKey: khoaBoTriKey,
                toaDoX: cx,
                toaDoY: cy,
                huongQuay: goc,
                daThietLapHuong: true,
                kieuBan: 'ban-may',
                anKhoiSoDo: false,
              },
              thongBao: `Đã cập nhật vị trí ${mayDat.maTaiSan}.`,
            });
            setMayChonId(mayDat.id);
            setMayDangDatViTri(null);
            setViTriDatPreview(null);
            if (khoaChonId) {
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
                  may: mayDat.id,
                }),
              );
            }
          }
        }}
      />
    </div>
  );
}

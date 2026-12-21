'use client';

import {
  MA_QUYEN,
  TRANG_THAI_TAI_SAN,
  type BoTriMayTrenSoDoItem,
  type CapNhatBoTriMaySoDoPayload,
  type KhoaPhongNode,
  type MayTinhListItem,
  type PaginatedResponse,
  type TrangThaiTaiSan,
} from '@qltsbv/types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import {
  memo,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { toast } from 'sonner';
import {
  ChevronRight,
  Hospital,
  MapPin,
  MapPlan,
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
  LopNhanSanKhau3D,
} from '@/components/so-do/lop-nhan-san-khau-3d';
import {
  NutTuyChinhHienThi3D,
  ThanhDieuKhienCamera3D,
  type GocNhinPreset,
} from '@/components/so-do/thanh-dieu-khien-camera-3d';
import {
  ThanhQuanLyPhai3D,
  type CapXem3D,
  type KhoaTrongMoHinh,
  type MucTieuDinhViPhong,
  type TangTrongMoHinh,
  type XacNhanBoTri3D,
} from '@/components/so-do/thanh-quan-ly-phai-3d';
import { ThanhTimKiemThuGon3D } from '@/components/so-do/thanh-tim-kiem-thu-gon-3d';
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
import { FloatingPopup } from '@/components/ui/surface';
import { useFlipAccordion } from '@/components/ui/mac-fluid-disclosure';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  useDialogValue,
} from '@/components/ui/dialog';
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/empty-error-state';
import { MacSelect } from '@/components/ui/mac-select';
import { MacSegmentedControl, type MucSegmented } from '@/components/ui/segmented-control';
import { layMauTrangThaiDonVi, layMauTrangThaiMay } from '@/components/ui/status-badge';
import { TableFilterButton, TableFilterField } from '@/components/ui/table-toolbar';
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

interface BangMauDayDanCanvas {
  isDark: boolean;
  primary: string;
  borderStrong: string;
  textPrimary: string;
  warning: string;
  dotOk: string;
  dotWarning: string;
  dotError: string;
  dotIdle: string;
}

type DuLieuDayDan3D =
  | {
      capXem: 'toa-nha';
      tangItems: Array<{
        thuTu: number;
        xStart: number;
        elbowX: number;
        pillX: number;
        anchorY: number;
        pillY: number;
        alpha: number;
      }>;
      khuNgoai: {
        maKhoaPhong: string;
        anchorX: number;
        anchorY: number;
        pillX: number;
        pillY: number;
        alpha: number;
      } | null;
    }
  | {
      capXem: 'san-tang';
      items: Array<{
        khoaId: string;
        x: number;
        y: number;
        rx: number;
        ry: number;
      }>;
    }
  | {
      capXem: 'goc-phong';
      items: Array<{
        mayId: string;
        anchorX: number;
        anchorY: number;
        rx: number;
        pillCenterY: number;
      }>;
    };

function giaiMauDotTrangThai(token: string, palette: BangMauDayDanCanvas): string {
  if (token === 'var(--status-dot-ok)') return palette.dotOk;
  if (token === 'var(--status-dot-warning)') return palette.dotWarning;
  if (token === 'var(--status-dot-error)') return palette.dotError;
  if (token === 'var(--status-dot-idle)') return palette.dotIdle;
  return palette.textPrimary;
}

function docBangMauDayDan(isDark: boolean): BangMauDayDanCanvas {
  if (typeof window === 'undefined') {
    return {
      isDark,
      primary: isDark ? '#30c27d' : '#0e6b45',
      borderStrong: isDark ? 'rgba(255,255,255,0.22)' : 'rgba(29,29,31,0.22)',
      textPrimary: isDark ? '#f5f5f7' : '#1d1d1f',
      warning: isDark ? '#ff9f0a' : '#9e4700',
      dotOk: isDark ? '#30d158' : '#16a34a',
      dotWarning: isDark ? '#ff9f0a' : '#d97706',
      dotError: isDark ? '#ff453a' : '#dc2626',
      dotIdle: isDark ? '#8e8e93' : '#86868b',
    };
  }
  const styles = window.getComputedStyle(document.documentElement);
  const readVar = (name: string, fallback: string) => {
    const val = styles.getPropertyValue(name).trim();
    return val || fallback;
  };
  return {
    isDark,
    primary: readVar('--primary', isDark ? '#30c27d' : '#0e6b45'),
    borderStrong: readVar('--border-strong', isDark ? 'rgba(255,255,255,0.22)' : 'rgba(29,29,31,0.22)'),
    textPrimary: readVar('--text-primary', isDark ? '#f5f5f7' : '#1d1d1f'),
    warning: readVar('--warning', isDark ? '#ff9f0a' : '#9e4700'),
    dotOk: readVar('--status-dot-ok', isDark ? '#30d158' : '#16a34a'),
    dotWarning: readVar('--status-dot-warning', isDark ? '#ff9f0a' : '#d97706'),
    dotError: readVar('--status-dot-error', isDark ? '#ff453a' : '#dc2626'),
    dotIdle: readVar('--status-dot-idle', isDark ? '#8e8e93' : '#86868b'),
  };
}

const KHONG_GIAN_THEM_RONG: ReadonlyArray<{ ten: string }> = [];
const CHE_DO_HIEN_THI_TOA_NHA: Array<MucSegmented<'khoi-that' | 'tach-tang'>> = [
  {
    giaTri: 'khoi-that',
    nhan: 'Tổng thể',
  },
  {
    giaTri: 'tach-tang',
    nhan: 'Tách tầng',
  },
];
const ZOOM_MIN = 0.55;
const ZOOM_MAX = 3.6;
const PITCH_MIN = 0;
const PITCH_MAX = 76;

const CAMERA_MAC_DINH: Record<CapXem3D, Required<CameraKienTruc3D>> = {
  'toa-nha': { yawDeg: -15, pitchDeg: 64, zoom: 1, panX: 0, panY: 0 },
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
    '3d': { yawDeg: -15, pitchDeg: 64, zoom: 1, panX: 0, panY: 0 },
    'mat-tien': { yawDeg: -4, pitchDeg: 70, zoom: 0.98, panX: 0, panY: 28 },
    'tren-cao': { yawDeg: -21, pitchDeg: 38, zoom: 0.8, panX: 0, panY: -18 },
    bang: { yawDeg: 0, pitchDeg: 0, zoom: 0.9, panX: 0, panY: 0 },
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
  PTCKT: ['tckt', 'tai chinh', 'ke toan', 'truc dem', 'quay thu'],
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
        : `${tenLoc.slice(0, 3).join(' · ')} và ${dinhDangSo(tenLoc.length - 3)} vị trí khác`;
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
        ? tenDonVi.join(', ')
        : `${tenDonVi.slice(0, 3).join(', ')} và ${dinhDangSo(tenDonVi.length - 3)} khoa phòng khác`;
  } else if ((meta?.khongGianThem.length ?? 0) > 0) {
    tomTatDonVi = meta!.khongGianThem.map((k) => k.ten).join(', ');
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
      tomTatPhong: locTang.donVi.map((d) => d.tenHienThi).join(' | ') || tenPhong.join(' | '),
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
    tomTatPhong: tenPhong.join(' | '),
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
  /** Khi false (tab 3D được giữ ấm ở nền): tạm ngưng phím tắt toàn cục & vòng lặp vẽ */
  dangHienThi?: boolean;
}

export const MoHinhToaNha3D = memo(function MoHinhToaNha3D({
  khoaMacDinhId = null,
  phongMacDinhId = null,
  mayMacDinhId = null,
  dangHienThi = true,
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

  const [prevUrlKey3D, setPrevUrlKey3D] = useState(
    `${urlCapParam ?? ''}|${urlTangNum ?? ''}|${urlKhoaParam ?? ''}|${urlPhongParam ?? ''}|${urlMayParam ?? ''}|${urlKhoaLocParam}`,
  );
  // Hàng đợi khóa URL kỳ vọng từ pushState/replaceState nội bộ: tránh ghi đè prevUrlKey3D trước khi useSearchParams kịp đồng bộ (gây giật lùi 1 frame).
  const [pendingUrlKeys, setPendingUrlKeys] = useState<string[]>([]);
  const urlKey3D = `${urlCapParam ?? ''}|${urlTangNum ?? ''}|${urlKhoaParam ?? ''}|${urlPhongParam ?? ''}|${urlMayParam ?? ''}|${urlKhoaLocParam}`;
  const dongBoUrlKeyKyVong = useCallback(
    (next: {
      cap: CapXem3D;
      tang?: number | null;
      khoa?: string | null;
      phong?: string | null;
      may?: string | null;
      khoaLoc?: string | null;
    }) => {
      const nextKhoaLoc = next.khoaLoc !== undefined ? (next.khoaLoc ?? '') : khoaLoc3D;
      const capStr = next.cap === 'toa-nha' ? '' : next.cap;
      const tangStr =
        next.cap === 'san-tang' && typeof next.tang === 'number'
          ? String(next.tang)
          : next.cap === 'goc-phong' && typeof next.tang === 'number' && next.tang >= 0
            ? String(next.tang)
            : '';
      const khoaStr = next.cap === 'goc-phong' ? (next.khoa ?? khoaMacDinhId ?? '') : (khoaMacDinhId ?? '');
      const phongStr = next.cap === 'goc-phong' ? (next.phong ?? phongMacDinhId ?? '') : (phongMacDinhId ?? '');
      const mayStr = next.cap === 'goc-phong' ? (next.may ?? mayMacDinhId ?? '') : (mayMacDinhId ?? '');
      const expectedKey = `${capStr}|${tangStr}|${khoaStr}|${phongStr}|${mayStr}|${nextKhoaLoc}`;
      setPendingUrlKeys((prev) =>
        prev[prev.length - 1] === expectedKey ? prev : [...prev.slice(-4), expectedKey],
      );
    },
    [khoaLoc3D, khoaMacDinhId, mayMacDinhId, phongMacDinhId],
  );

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
  const lastDrawnSceneKeyRef = useRef('');
  const lastStructuralSceneKeyRef = useRef('');
  const pendingHighlightRafRef = useRef<number | null>(null);
  const prevPinScopeKeyRef = useRef('');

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
  const [moTimKiem3D, setMoTimKiem3D] = useState(false);
  const [moLocKhoaMobile, setMoLocKhoaMobile] = useState(false);
  const [prevCapXemTim, setPrevCapXemTim] = useState<CapXem3D>(capXem);
  if (prevCapXemTim !== capXem) {
    setPrevCapXemTim(capXem);
    if (moTimKiem3D) {
      setMoTimKiem3D(false);
    }
  }

  // Chế độ quản lý bổ sung/chỉnh vị trí cho thiết bị chưa xác định vị trí
  const [mayDangDatViTri, setMayDangDatViTri] = useState<MayTinhListItem | null>(null);
  const [gocDatMoi, setGocDatMoi] = useState<number>(0);
  const [viTriDatPreview, setViTriDatPreview] = useState<{
    x: number;
    y: number;
    huongQuay: number;
  } | null>(null);
  const [xacNhanBoTri, setXacNhanBoTri] = useState<XacNhanBoTri3D | null>(null);

  // Điều phối chuyển cấp camera giữ nguyên hướng mặt bằng, tự phóng vừa phòng khi mở deep-link và tự căn máy chọn
  const skipNextCapCameraResetRef = useRef(false);
  const dangCanVuaPhongRef = useRef(initialCap === 'goc-phong');
  const pendingAutoFocusMayRef = useRef<string | null>(urlMayParam);
  const prevStageSizeRef = useRef({ width: 0, height: 0 });
  const veKhungHienTaiRef = useRef<((dangChuyenDong?: boolean) => void) | null>(null);

  // Sân khấu 3D & Canvas Retina 60 FPS không gây re-render React khi xoay/zoom/pan
  const [stageNode, setStageNode] = useState<HTMLElement | null>(null);
  const [stageSize, setStageSize] = useState({ width: 0, height: 0 });
  const daDoSanKhau = stageSize.width > 0 && stageSize.height > 0;
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const hitTangRef = useRef<Array<{ thuTu: number; pts: Diem2D[] }>>([]);
  const hitKhuNgoaiRef = useRef<Array<{ maKhoaPhong: string; pts: Diem2D[] }>>([]);
  const hitKhoaRef = useRef<Array<{ khoaId: string; pts: Diem2D[] }>>([]);
  const hitMayRef = useRef<Array<{ mayId: string; pts: Diem2D[] }>>([]);

  // Tham chiếu trực tiếp DOM để cập nhật nhãn 1:1 & chỉ số zoom (%) ở 60 FPS (dây dẫn vẽ thẳng lên Canvas, 0 SVG layout thrash)
  const pinElMapRef = useRef<Map<string, HTMLButtonElement>>(new Map());
  const pinSizeCacheRef = useRef<Map<string, { w: number; h: number }>>(new Map());
  const canvasLeaderPaletteRef = useRef<BangMauDayDanCanvas | null>(null);
  const leaderGeomRef = useRef<DuLieuDayDan3D | null>(null);
  const lastZoomTextRef = useRef<string>('');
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
  // Vận tốc lò xo bậc 2 (Apple Spring — bảo toàn động lượng khi ngắt giữa chừng & lướt mượt trên 60–144Hz)
  const springVelRef = useRef({
    yaw: 0,
    pitch: 0,
    zoom: 0,
    panX: 0,
    panY: 0,
    explodeT: 0,
    panelInsetRight: 0,
    hoverGlow: 0,
  });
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
    /** Bộ đệm mẫu tọa độ 75ms giúp tính vận tốc vuốt mượt, loại bỏ nhiễu polling chuột */
    samples: Array<{ x: number; y: number; ts: number }>;
  } | null>(null);

  // Đồng bộ prefers-reduced-motion & data-ui-level="0" (Tối giản) một lần để vòng lặp rAF không truy vấn DOM mỗi khung hình
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => {
      const laToiGian = mq.matches || document.documentElement.dataset.uiLevel === '0';
      reducedMotionRef.current = laToiGian;
      if (laToiGian && autoOrbitRef.current) {
        autoOrbitRef.current = false;
        setTuDongXoay360(false);
      }
    };
    sync();
    mq.addEventListener('change', sync);
    const mo =
      typeof MutationObserver !== 'undefined'
        ? new MutationObserver(sync)
        : null;
    mo?.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-ui-level'],
    });
    return () => {
      mq.removeEventListener('change', sync);
      mo?.disconnect();
    };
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

  // Đồng bộ tức thì chế độ Sáng / Tối trước paint để không chớp nền sáng ở Dark Mode & tránh vẽ Canvas 2 lần
  useLayoutEffect(() => {
    const syncTheme = () => {
      setLaCheDoToi(document.documentElement.classList.contains('dark'));
    };
    syncTheme();
    const obs = new MutationObserver(syncTheme);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => obs.disconnect();
  }, []);

  // Theo dõi breakpoint desktop >= 1280px trước paint để khớp trượt khung phải nổi cùng góc nhìn 3D
  useLayoutEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(min-width: 1280px)');
    const sync = () => setLaDesktopXl(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useLayoutEffect(() => {
    if (!dangHienThi || !stageNode || typeof ResizeObserver === 'undefined') return;
    let canChotSauSidebar = false;
    let settleFallbackTimer: number | null = null;

    const chotSauSidebar = () => {
      if (settleFallbackTimer !== null) {
        window.clearTimeout(settleFallbackTimer);
        settleFallbackTimer = null;
      }
      if (!canChotSauSidebar) return;
      canChotSauSidebar = false;
      const cur = prevStageSizeRef.current;
      if (cur.width <= 0 || cur.height <= 0) return;
      pinSizeCacheRef.current.clear();
      lastPinLayoutKeyRef.current = '';
      setStageSize((old) =>
        old.width === cur.width && old.height === cur.height
          ? old
          : { width: cur.width, height: cur.height },
      );
      if (rafIdRef.current === null) {
        veKhungHienTaiRef.current?.(false);
      }
    };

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
      lastPinLayoutKeyRef.current = '';

      // Khi Sidebar đang đẩy Split View: vẽ trực tiếp Canvas LOD + nhãn DOM trong cùng khung hình (0 re-render React 60 FPS)
      const dangDaySidebar =
        prev.width > 0 &&
        prev.height > 0 &&
        document.documentElement.dataset.sidebarAnimating === 'true' &&
        veKhungHienTaiRef.current !== null;

      if (dangDaySidebar) {
        sceneRef.current.stageSize = { width: nextW, height: nextH };
        canChotSauSidebar = true;
        veKhungHienTaiRef.current?.(true);
        if (settleFallbackTimer !== null) window.clearTimeout(settleFallbackTimer);
        settleFallbackTimer = window.setTimeout(chotSauSidebar, 140);
        return;
      }

      canChotSauSidebar = false;
      pinSizeCacheRef.current.clear();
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
    window.addEventListener('qltsbv:sidebar-settled', chotSauSidebar);
    return () => {
      obs.disconnect();
      window.removeEventListener('qltsbv:sidebar-settled', chotSauSidebar);
      if (settleFallbackTimer !== null) {
        window.clearTimeout(settleFallbackTimer);
        settleFallbackTimer = null;
      }
    };
  }, [dangHienThi, stageNode]);

  // Truy vấn cây tổ chức + thống kê trạng thái theo khoa phòng
  const cayQuery = useQuery<CoSoTreeNode[]>({
    queryKey: ['khoa-phong', 'cay'],
    queryFn: () => goiApi<CoSoTreeNode[]>('/khoa-phong/cay-to-chuc'),
    staleTime: 30_000,
  });

  const khoaPhongQuery = useQuery<KhoaPhongNode[]>({
    queryKey: ['khoa-phong', 'list'],
    queryFn: () => goiApi<KhoaPhongNode[]>('/khoa-phong'),
    staleTime: 30_000,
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
        tenTang: meta?.tenTangChuan ?? (thuTu === 0 ? 'Tầng hầm' : `Tầng ${thuTu}`),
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
                  ? 'Tầng hầm'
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
    if (capXem === 'goc-phong' && khoaDangChon?.maKhoaPhong === 'PCNTT' && phongChonId) {
      if (phongChonId === 'pcntt-kiosk-boc-so' || phongChonId === 'pcntt-kiosk-thong-tin') {
        return 1;
      }
    }
    if (capXem === 'goc-phong' && khoaDangChon?.maKhoaPhong === 'QTM' && phongChonId) {
      const pChon = khoaDangChon.phongLamViec.find((p) => p.id === phongChonId);
      const pLower = pChon?.tenPhong.toLowerCase() ?? '';
      if (pLower.includes('tầng 1') || pLower.includes('tiếp nhận')) {
        return 1;
      }
    }
    if (capXem === 'goc-phong' && khoaDangChon?.maKhoaPhong === 'PTCKT' && phongChonId) {
      const pChon = khoaDangChon.phongLamViec.find((p) => p.id === phongChonId);
      if (pChon?.tenPhong.toLowerCase().includes('trực đêm')) {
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
        const laSieuAm12T1 = ma === 'CDHA_SA' && khoaGoc.maKhoaPhong === 'CDHA';
        const laSieuAm5T1 = ma === 'CDHA_SA5' && khoaGoc.maKhoaPhong === 'CDHA';
        const laLoaGoiK2 = ma === 'PDD_LOA' && khoaGoc.maKhoaPhong === 'PDD';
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
          soMay: laKioskBocSoT1 || laKioskThongTinT1 || laSieuAm5T1 || laLoaGoiK2
            ? 1
            : laSieuAm12T1
              ? Math.max(1, (phongGoc?.soMayTheoCay ?? 4) - 1)
              : (phongGoc?.soMayTheoCay ?? 3),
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

  // Bước căn cuộn tầng vừa mở nay đã gộp đồng bộ ngay trong useFlipAccordion (`autoScrollOpened: true`)
  // để trượt 1 nhịp GPU duy nhất (không còn nhảy scrollTop ở frame 0 hay giật cuộn nhịp 2 sau 270ms).

  const mayTinhKhoaQuery = useQuery<PaginatedResponse<MayTinhListItem>>({
    queryKey: ['may-tinh', 'theo-khoa', khoaDangChon?.id],
    queryFn: () =>
      goiApi<PaginatedResponse<MayTinhListItem>>(
        `/may-tinh?khoaPhongId=${khoaDangChon?.id ?? ''}&kichThuocTrang=100&sapXep=tenMay&huongSapXep=asc`,
      ),
    enabled: Boolean(khoaDangChon?.id && capXem === 'goc-phong'),
    staleTime: 30_000,
  });

  // Tải đón trước dữ liệu máy tính + bố trí CAD ngay khi rê chuột / chạm nút khoa phòng để vào Cấp 3 tức thì 0ms
  const prefetchKhoa3D = useCallback(
    (khoaId: string) => {
      if (!khoaId) return;
      void queryClient.prefetchQuery({
        queryKey: ['may-tinh', 'theo-khoa', khoaId],
        queryFn: () =>
          goiApi<PaginatedResponse<MayTinhListItem>>(
            `/may-tinh?khoaPhongId=${khoaId}&kichThuocTrang=100&sapXep=tenMay&huongSapXep=asc`,
          ),
        staleTime: 30_000,
      });
      void queryClient.prefetchQuery({
        queryKey: ['khoa-phong', 'bo-tri-so-do', khoaId],
        queryFn: () => goiApi<BoTriMayTrenSoDoItem[]>(`/khoa-phong/${khoaId}/bo-tri-so-do`),
        staleTime: 30_000,
      });
    },
    [queryClient],
  );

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
          tenPhong: 'Ban Quản trị tòa nhà',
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
          tenPhong: 'Khu Khám 1',
          mayTinh: tatCaMay,
        },
      ];
    }
    // Khoa Chẩn đoán hình ảnh (CDHA): Tách 2 phân khu vật lý trên Tầng 1 — Khu X-Quang | CT | MRI (dải Bắc giữa) & Khu Siêu âm (dải Đông: Quầy tiếp nhận, SA 1, SA 2 & SA 5)
    if (khoaDangChon.maKhoaPhong === 'CDHA') {
      const phongSieuAm = khoaDangChon.phongLamViec.find((p) =>
        p.tenPhong.toLowerCase().includes('siêu âm'),
      );
      const phongChinh = khoaDangChon.phongLamViec.find(
        (p) => !p.tenPhong.toLowerCase().includes('siêu âm') && !p.tenPhong.toLowerCase().includes('hành chính'),
      );
      const laMaySieuAm = (m: MayTinhListItem) => {
        const ten = m.tenMay.toLowerCase();
        const host = m.hostname.toLowerCase();
        return (
          (phongSieuAm && m.phongLamViecId === phongSieuAm.id) ||
          ten.includes('siêu âm') ||
          host.includes('-sa') ||
          host.includes('-qtn')
        );
      };
      const maySieuAm = tatCaMay.filter(laMaySieuAm);
      const sieuAmIds = new Set(maySieuAm.map((m) => m.id));
      const mayChinh = tatCaMay.filter((m) => !sieuAmIds.has(m.id));
      const danhSach: Array<{ id: string; tenPhong: string; mayTinh: MayTinhListItem[] }> = [
        {
          id: phongChinh?.id ?? khoaDangChon.phongLamViec[0]?.id ?? 'cdha-xquang-ct-mri',
          tenPhong: 'Khu X-Quang · CT · MRI',
          mayTinh: mayChinh,
        },
      ];
      if (phongSieuAm || maySieuAm.length > 0) {
        danhSach.push({
          id: phongSieuAm?.id ?? 'cdha-khu-sieu-am',
          tenPhong: 'Khu Siêu âm 1, 2, 5',
          mayTinh: maySieuAm,
        });
      }
      return danhSach;
    }
    // Phòng Điều dưỡng (PDD): Giữ nguyên 3 máy thuộc Phòng Điều dưỡng nhưng tách 2 vị trí vật lý — Phòng Điều dưỡng (dải Bắc, 2 máy) & Phòng Loa gọi Khu 2 kế Phòng 16 (Khu Khám 2, 1 máy chung phòng 2 máy)
    if (khoaDangChon.maKhoaPhong === 'PDD') {
      const phongLoa = khoaDangChon.phongLamViec.find((p) => {
        const n = p.tenPhong.toLowerCase();
        return n.includes('loa gọi') || n.includes('16');
      });
      const phongChinh = khoaDangChon.phongLamViec.find((p) => p.id !== phongLoa?.id);
      const laMayLoa = (m: MayTinhListItem) => {
        const n = `${m.tenMay} ${m.hostname}`.toLowerCase();
        return (
          (phongLoa && m.phongLamViecId === phongLoa.id) ||
          n.includes('loa gọi') ||
          n.includes('kkb2-qsh')
        );
      };
      const mayLoa = tatCaMay.filter(laMayLoa);
      const loaIds = new Set(mayLoa.map((m) => m.id));
      const mayPhongChinh = tatCaMay.filter((m) => !loaIds.has(m.id));
      const danhSach: Array<{ id: string; tenPhong: string; mayTinh: MayTinhListItem[] }> = [
        {
          id: phongChinh?.id ?? khoaDangChon.phongLamViec[0]?.id ?? 'pdd-phong-chinh',
          tenPhong: 'Phòng Điều dưỡng',
          mayTinh: mayPhongChinh,
        },
      ];
      if (phongLoa || mayLoa.length > 0) {
        danhSach.push({
          id: phongLoa?.id ?? 'pdd-loa-goi-k2',
          tenPhong: 'Loa gọi Khu 2 — kế Phòng 16',
          mayTinh: mayLoa,
        });
      }
      return danhSach;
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
          tenPhong: 'Khu Khám 2',
          mayTinh: mayDayChinh,
        },
      ];
      if (mayVip.length > 0) {
        danhSach.push({
          id: phongVip?.id ?? 'kk2-khu-vip',
          tenPhong: 'Khu Khám VIP',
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
          tenPhong: 'Khu Khám 3',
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
    staleTime: 30_000,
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
      thoiGianToast?: number;
      hanhDongToast?: { label: string; onClick: () => void };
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
        toast.success(vars.thongBao, {
          duration: vars.thoiGianToast,
          action: vars.hanhDongToast,
        });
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

  const danhSachTangDaoNguoc = useMemo(() => [...danhSachTang].reverse(), [danhSachTang]);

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
    () => taoTuyChonLocKhoa(khoaPhongQuery.data ?? []),
    [khoaPhongQuery.data],
  );

  const khoaLoc3DResolved = useMemo(
    () => giaiMaLocKhoaVaTang(khoaPhongQuery.data ?? [], khoaLoc3D, ''),
    [khoaPhongQuery.data, khoaLoc3D],
  );

  const tangNoiBatSet = useMemo(() => {
    const s = new Set(khoaLoc3DResolved.cacTangCuaKhoa.map((t) => t.thuTu));
    // Phòng CNTT (Kiosk T1 + IT T2), Trung tâm Thẩm mỹ (Quầy T1 + T7) và Tài chính Kế toán (Quầy Trực đêm T1 + T2) bố trí liên tầng -> cô lập đủ cả 2 tầng!
    if (
      khoaLoc3DResolved.donViThuocKhoa.some(
        (d) =>
          d.maKhoaPhong === 'PCNTT' ||
          d.maKhoaPhong === 'QTM' ||
          d.maKhoaPhong === 'PTCKT',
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
            tenHienThi: 'Phòng họp Tầng 2',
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
            viTriNgan: m.heDieuHanh ? `Phòng họp Tầng 2 · ${m.heDieuHanh}` : 'Phòng họp Tầng 2',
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
            viTriNgan: 'Tầng 1 › Quầy Thẩm mỹ',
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
          f7.mayTinh.push({ may: m, viTriNgan: 'Tầng 7 › Trung tâm Thẩm mỹ' });
        }
        continue;
      }

      if (dv.maKhoaPhong === 'PTCKT') {
        const phongTrucDem = kp3D?.phongLamViec.find((p) =>
          p.tenPhong.toLowerCase().includes('trực đêm'),
        );
        const phongQuayThuT2 = kp3D?.phongLamViec.find((p) => {
          const n = p.tenPhong.toLowerCase();
          return n.includes('quầy thu') && !n.includes('trực đêm');
        });
        const phongKeToan = kp3D?.phongLamViec.find((p) => {
          const n = p.tenPhong.toLowerCase();
          return !n.includes('quầy thu') && !n.includes('trực đêm');
        });
        const mayTrucDem = mayCuaDv.filter(
          (m) =>
            (phongTrucDem && m.phongLamViecId === phongTrucDem.id) ||
            m.tenMay.toLowerCase().includes('trực đêm') ||
            m.hostname.toLowerCase().includes('dem'),
        );
        const trucDemIds = new Set(mayTrucDem.map((m) => m.id));
        const mayQuayThuT2 = mayCuaDv.filter(
          (m) =>
            !trucDemIds.has(m.id) &&
            ((phongQuayThuT2 && m.phongLamViecId === phongQuayThuT2.id) ||
              m.tenMay.toLowerCase().includes('quầy thu') ||
              m.hostname.toLowerCase().startsWith('qtt-')),
        );
        const quayThuIds = new Set(mayQuayThuT2.map((m) => m.id));
        const mayPhongKt = mayCuaDv.filter(
          (m) => !trucDemIds.has(m.id) && !quayThuIds.has(m.id),
        );

        const soTrucDem = hasLoadedMachines
          ? mayTrucDem.length
          : (phongTrucDem?.soMayTheoCay ?? 0);
        const soQuayThuT2 = hasLoadedMachines
          ? mayQuayThuT2.length
          : (phongQuayThuT2?.soMayTheoCay ?? 0);
        const soPhongKt = hasLoadedMachines
          ? mayPhongKt.length
          : Math.max(0, dv.tongMayTinh - soQuayThuT2 - soTrucDem);

        if (phongTrucDem || soTrucDem > 0) {
          const f1 = ensureFloor(1);
          f1.soMay += soTrucDem;
          f1.donVi.push({
            id: `${dv.id}:quay-truc-dem`,
            tenHienThi: 'Quầy thu Trực đêm',
            viTriMoTa: 'Tầng 1',
            soMay: soTrucDem,
            dv,
            kp3D,
            phongMacDinhId: phongTrucDem?.id ?? null,
          });
          for (const m of mayTrucDem) {
            f1.mayTinh.push({ may: m, viTriNgan: 'Tầng 1 › Quầy thu Trực đêm' });
          }
        }

        const f2 = ensureFloor(2);
        f2.soMay += soPhongKt + soQuayThuT2;
        f2.donVi.push({
          id: dv.id,
          tenHienThi: 'Phòng Tài chính - Kế toán',
          viTriMoTa: 'Tầng 2',
          soMay: soPhongKt,
          dv,
          kp3D,
          phongMacDinhId: phongKeToan?.id ?? null,
        });
        if (phongQuayThuT2 || soQuayThuT2 > 0) {
          f2.donVi.push({
            id: `${dv.id}:quay-thu-t2`,
            tenHienThi: 'Quầy thu Tầng 2',
            viTriMoTa: 'Tầng 2',
            soMay: soQuayThuT2,
            dv,
            kp3D,
            phongMacDinhId: phongQuayThuT2?.id ?? null,
          });
        }
        for (const m of mayPhongKt) {
          f2.mayTinh.push({ may: m, viTriNgan: 'Phòng Tài chính - Kế toán' });
        }
        for (const m of mayQuayThuT2) {
          f2.mayTinh.push({ may: m, viTriNgan: 'Quầy thu Tầng 2' });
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
        item.nhanCalloutLoc = item.donVi.map((d) => d.tenHienThi).join(', ');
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
          const laSieuAm12 = ma === 'CDHA_SA' && kpGoc.maKhoaPhong === 'CDHA';
          const laSieuAm5 = ma === 'CDHA_SA5' && kpGoc.maKhoaPhong === 'CDHA';
          const laLoaGoiK2 = ma === 'PDD_LOA' && kpGoc.maKhoaPhong === 'PDD';
          const kw = vung.khoaLienKet.tuKhoaPhong.toLowerCase();
          const phongGoc =
            kpGoc.phongLamViec.find((p) => p.tenPhong.toLowerCase().includes(kw)) ?? null;
          preview.push({
            id: `lk-${tang.thuTu}-${ma}`,
            ten: vung.khoaLienKet.nhanNgan,
            soMay: laKioskBocSo || laKioskThongTin || laSieuAm5 || laLoaGoiK2
              ? 1
              : laSieuAm12
                ? Math.max(1, (phongGoc?.soMayTheoCay ?? 4) - 1)
                : (phongGoc?.soMayTheoCay ?? 3),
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
            tomTatTang: tenToaNha ? `${tenToaNha} › ${tenTangDaTang}` : tenTangDaTang,
            tongMay: k.tongMayTinh,
            soTangLoc: 2,
            mucTieuDinhVi: null,
          });
        } else {
          const tomTatTang = tenToaNha ? `${tenToaNha} › ${tenTangChinh}` : tenTangChinh;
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

  const khoaNgoaiByMa = useMemo(
    () => new Map(khoaNgoaiList.map((k) => [k.maKhoaPhong, k])),
    [khoaNgoaiList],
  );

  const vungLienKetIdSet = useMemo(
    () => new Set(vungLienKetTangDangChon.map((lk) => lk.id)),
    [vungLienKetTangDangChon],
  );

  const mayTrangThaiById = useMemo(() => {
    const map = new Map<string, TrangThaiTaiSan>();
    for (const ban of boTriPhong3D.danhSachBan) {
      map.set(ban.may.id, ban.may.trangThai);
    }
    return map;
  }, [boTriPhong3D.danhSachBan]);

  // Giữ snapshot tham số mới nhất trong ref để vòng lặp rAF 60 FPS không phải đăng ký lại liên tục
  const sceneRef = useRef({
    capXem,
    hienNhan,
    stageSize,
    laCheDoToi,
    tangRenderList,
    tangHieuLucThuTu,
    tangHoverThuTu,
    tangNoiBatSet,
    maKhoaLocSet,
    tenKhoaTheoMa,
    khoaNgoaiByMa,
    khuNgoaiHoverMa,
    tangDangChon,
    khoaRenderList,
    tatCaMaKhoaSet,
    vungLienKetIdSet,
    khoaHoverId,
    khoaDinhViId,
    boTriPhong3D,
    mayTrangThaiById,
    mayChonId: banDangChon?.may.id ?? null,
    mayHoverId,
    viTriDatPreview,
    dangTaiMay: mayTinhKhoaQuery.isLoading,
  });

  // Cập nhật tọa độ các phần tử DOM nhãn 1:1 trực tiếp bằng composite-only `transform` (0 re-render, 0 SVG layout!)
  const dongBoDomNhan = useCallback(
    (cam: CameraKienTruc3D, explodeT: number, viewW?: number) => {
      const s = sceneRef.current;
      const width = viewW ?? s.stageSize.width;
      const { height } = s.stageSize;
      if (width <= 0 || height <= 0) return;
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
      if (
        daGanViTri &&
        layoutKey === lastPinLayoutKeyRef.current &&
        leaderGeomRef.current?.capXem === s.capXem
      ) {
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

        const tangLeaderItems: Array<{
          thuTu: number;
          xStart: number;
          elbowX: number;
          pillX: number;
          anchorY: number;
          pillY: number;
          alpha: number;
        }> = [];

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
            pillW > 0
              ? Math.max(8, Math.min(calloutColumnX, width - pillW - 10))
              : calloutColumnX;
          if (btn) {
            const nextTransform = `translate3d(${pillX.toFixed(2)}px, ${(it.pillY - pillH * 0.5).toFixed(2)}px, 0)`;
            if (btn.style.transform !== nextTransform) btn.style.transform = nextTransform;
            if (btn.style.opacity !== pillOpacity) btn.style.opacity = pillOpacity;
            const nextPe = anBoiCachLy ? 'none' : 'auto';
            if (btn.style.pointerEvents !== nextPe) btn.style.pointerEvents = nextPe;
          }
          const xStart = Math.min(it.anchorX, pillX - 14);
          const elbowX = pillX - 10;
          const anDuongDan =
            laMatBang2D && s.tangHieuLucThuTu !== null && it.thuTu !== s.tangHieuLucThuTu;
          const lineAlpha = anBoiCachLy
            ? 0
            : anDuongDan
              ? 0.18
              : lamDiuKhiPhongCan && !laTangNoiBat
                ? 0.26
                : 1;
          if (lineAlpha > 0) {
            tangLeaderItems.push({
              thuTu: it.thuTu,
              xStart,
              elbowX,
              pillX,
              anchorY: it.anchorY,
              pillY: it.pillY,
              alpha: lineAlpha,
            });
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
          const nextTransform = `translate3d(${clampedX.toFixed(2)}px, ${(khuNgoai.pillY - ngoaiH * 0.5).toFixed(2)}px, 0)`;
          if (ngoaiBtn.style.transform !== nextTransform) ngoaiBtn.style.transform = nextTransform;
          if (ngoaiBtn.style.opacity !== ngoaiOpacity) ngoaiBtn.style.opacity = ngoaiOpacity;
          const nextPe = anNgoaiBoiCachLy ? 'none' : 'auto';
          if (ngoaiBtn.style.pointerEvents !== nextPe) ngoaiBtn.style.pointerEvents = nextPe;
        }
        const ngoaiAlpha = anNgoaiBoiCachLy
          ? 0
          : lamDiuKhiPhongCan && !ngoaiNoiBat
            ? 0.26
            : 1;
        leaderGeomRef.current = {
          capXem: 'toa-nha',
          tangItems: tangLeaderItems,
          khuNgoai:
            ngoaiAlpha > 0 && s.khoaNgoaiByMa.has(khuNgoai.maKhoaPhong)
              ? {
                  maKhoaPhong: khuNgoai.maKhoaPhong,
                  anchorX: khuNgoai.anchorX,
                  anchorY: khuNgoai.anchorY,
                  pillX: khuNgoai.pillX,
                  pillY: khuNgoai.pillY,
                  alpha: ngoaiAlpha,
                }
              : null,
        };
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
        const sanTangLeaders: Array<{
          khoaId: string;
          x: number;
          y: number;
          rx: number;
          ry: number;
        }> = [];
        for (const it of items) {
          const key = `k-${it.khoaId}`;
          const btn = pinElMapRef.current.get(key);
          if (btn) {
            const cached = sizeById.get(key);
            const w = cached?.w ?? 86;
            const h = cached?.h ?? 26;
            const nextTransform = `translate3d(${(it.rx - w * 0.5).toFixed(2)}px, ${(it.ry - h * 0.5).toFixed(2)}px, 0)`;
            if (btn.style.transform !== nextTransform) btn.style.transform = nextTransform;
            const dist = Math.hypot(it.rx - it.x, it.ry - it.y);
            if (dist >= 10) {
              sanTangLeaders.push({
                khoaId: it.khoaId,
                x: it.x,
                y: it.y,
                rx: it.rx,
                ry: it.ry,
              });
            }
          }
        }
        leaderGeomRef.current = {
          capXem: 'san-tang',
          items: sanTangLeaders,
        };
      }
    },
    [],
  );

  // Vẽ dây dẫn & chấm neo nhãn thẳng lên 2D Canvas (loại bỏ hoàn toàn SVG Layout/UpdateLayoutTree mỗi khung hình)
  const veDayDanLenCanvas = useCallback((ctx: CanvasRenderingContext2D) => {
    const s = sceneRef.current;
    if (!s.hienNhan || s.stageSize.width <= 0 || s.stageSize.height <= 0) return;
    if (s.capXem === 'goc-phong' && s.dangTaiMay) return;
    const geom = leaderGeomRef.current;
    if (!geom || geom.capXem !== s.capXem) return;

    let palette = canvasLeaderPaletteRef.current;
    if (!palette || palette.isDark !== s.laCheDoToi) {
      palette = docBangMauDayDan(s.laCheDoToi);
      canvasLeaderPaletteRef.current = palette;
    }

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (geom.capXem === 'toa-nha') {
      for (const it of geom.tangItems) {
        const laDangChon =
          it.thuTu === s.tangHieuLucThuTu || s.tangNoiBatSet.has(it.thuTu);
        const laDangHover = it.thuTu === s.tangHoverThuTu;
        ctx.globalAlpha = it.alpha;
        ctx.strokeStyle = laDangChon || laDangHover ? palette.primary : palette.borderStrong;
        ctx.lineWidth = laDangChon ? 1.8 : 1;
        ctx.setLineDash(laDangChon ? [] : [2, 2]);
        ctx.beginPath();
        ctx.moveTo(it.xStart, it.anchorY);
        ctx.lineTo(it.elbowX, it.anchorY);
        ctx.lineTo(it.pillX, it.pillY);
        ctx.stroke();

        ctx.setLineDash([]);
        ctx.fillStyle = laDangChon || laDangHover ? palette.primary : palette.textPrimary;
        ctx.beginPath();
        ctx.arc(it.xStart, it.anchorY, laDangChon ? 3.2 : 2, 0, Math.PI * 2);
        ctx.fill();
      }
      if (geom.khuNgoai) {
        const ng = geom.khuNgoai;
        const kp = s.khoaNgoaiByMa.get(ng.maKhoaPhong);
        const laHover =
          s.khuNgoaiHoverMa === ng.maKhoaPhong || s.tangNoiBatSet.has(THU_TU_KHU_NGOAI);
        ctx.globalAlpha = ng.alpha;
        ctx.strokeStyle = laHover ? palette.primary : palette.borderStrong;
        ctx.lineWidth = laHover ? 1.5 : 1;
        ctx.setLineDash(laHover ? [] : [2, 2]);
        ctx.beginPath();
        ctx.moveTo(ng.anchorX, ng.anchorY);
        ctx.lineTo(ng.pillX, ng.pillY);
        ctx.stroke();

        ctx.setLineDash([]);
        ctx.fillStyle = laHover
          ? palette.primary
          : kp
            ? giaiMauDotTrangThai(layMauTrangThaiDonVi(kp), palette)
            : palette.textPrimary;
        ctx.beginPath();
        ctx.arc(ng.anchorX, ng.anchorY, laHover ? 2.8 : 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (geom.capXem === 'san-tang') {
      for (const it of geom.items) {
        const isHighlighted = s.khoaHoverId === it.khoaId || s.khoaDinhViId === it.khoaId;
        const isLinked = s.vungLienKetIdSet.has(it.khoaId);
        ctx.globalAlpha = isHighlighted ? 1 : s.khoaDinhViId ? 0.52 : 0.72;
        ctx.strokeStyle = isHighlighted ? palette.primary : palette.borderStrong;
        ctx.lineWidth = isHighlighted ? 1.6 : 1.2;
        ctx.setLineDash([3, 2.5]);
        ctx.beginPath();
        ctx.moveTo(it.x, it.y);
        ctx.lineTo(it.rx, it.ry);
        ctx.stroke();

        ctx.globalAlpha = 1;
        ctx.setLineDash([]);
        ctx.fillStyle = isHighlighted
          ? palette.primary
          : isLinked
            ? palette.warning
            : palette.textPrimary;
        ctx.beginPath();
        ctx.arc(it.x, it.y, isHighlighted ? 3 : 2.3, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (geom.capXem === 'goc-phong') {
      for (const it of geom.items) {
        const dangChon = s.mayChonId === it.mayId;
        const dangHover = s.mayHoverId === it.mayId;
        const trangThai = s.mayTrangThaiById.get(it.mayId);
        ctx.globalAlpha = 1;
        ctx.strokeStyle = dangChon || dangHover ? palette.primary : palette.borderStrong;
        ctx.lineWidth = dangChon ? 1.7 : 1.0;
        ctx.setLineDash(dangChon ? [] : [2, 2]);
        ctx.beginPath();
        ctx.moveTo(it.anchorX, it.anchorY);
        ctx.lineTo(it.rx, it.pillCenterY);
        ctx.stroke();

        ctx.setLineDash([]);
        ctx.fillStyle = dangChon
          ? palette.primary
          : trangThai
            ? giaiMauDotTrangThai(layMauTrangThaiMay(trangThai), palette)
            : palette.dotIdle;
        ctx.beginPath();
        ctx.arc(it.anchorX, it.anchorY, dangChon ? 3.2 : 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();
  }, []);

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

      const dangDaySidebar = document.documentElement.dataset.sidebarAnimating === 'true';
      const nativeDpr = dangDaySidebar ? 1 : window.devicePixelRatio || 1;
      // Khóa đúng DPR tự nhiên (1× chuẩn 1:1 sắc nét trên màn hình thường, tối đa 2× Retina và trần 2.4M px; hạ 1× trong 300ms đẩy Sidebar để giữ mượt trên màn Retina rồi khôi phục ngay khi dừng)
      const maxPixelDpr = Math.sqrt(
        2_400_000 / Math.max(1, s.stageSize.width * s.stageSize.height),
      );
      const dpr = Math.min(Math.max(nativeDpr, 1), 2, Math.max(1, maxPixelDpr));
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
      ctx.imageSmoothingQuality = dangDaySidebar ? 'low' : 'high';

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

      const nextZoomText = `${Math.round(cur.zoom * 100)}%`;
      if (zoomLabelRef.current && lastZoomTextRef.current !== nextZoomText) {
        lastZoomTextRef.current = nextZoomText;
        zoomLabelRef.current.textContent = nextZoomText;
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
          dangChuyenDong,
        });
        hitTangRef.current = kq.daGiacChieuTang;
        hitKhuNgoaiRef.current = kq.daGiacChieuKhuNgoai;
        dongBoDomNhan(cam, cur.explodeT, viewW);
        veDayDanLenCanvas(ctx);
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
          dangChuyenDong,
        });
        hitKhoaRef.current = kq.daGiacChieuKhoa;
        dongBoDomNhan(cam, cur.explodeT, viewW);
        veDayDanLenCanvas(ctx);
      } else if (s.capXem === 'goc-phong') {
        const kq = veGocPhong3D({
          ctx,
          width: viewW,
          canvasWidth: fullW,
          height: fullH,
          isDark: s.laCheDoToi,
          camera: cam,
          kieuPhong: s.boTriPhong3D.kieuPhong,
          banVePhong: s.boTriPhong3D.banVePhong,
          danhSachBan: s.dangTaiMay ? [] : s.boTriPhong3D.danhSachBan,
          mayChonId: s.mayChonId,
          mayHoverId: s.mayHoverId,
          viTriDatPreview: s.viTriDatPreview,
          dangChuyenDong,
        });
        hitMayRef.current = kq.daGiacChieuMay;
        const firstMayKey = kq.viTriNhanMay[0] ? `m-${kq.viTriNhanMay[0].mayId}` : '';
        const firstMayPin = firstMayKey ? pinElMapRef.current.get(firstMayKey) : undefined;
        const daGanMay = !firstMayPin || Boolean(firstMayPin.style.transform);
        const roomLayoutKey = `goc-phong|${Math.round(viewW)}x${fullH}|${cam.yawDeg.toFixed(2)}|${cam.pitchDeg.toFixed(2)}|${cam.zoom.toFixed(3)}|${(cam.panX ?? 0).toFixed(1)}|${(cam.panY ?? 0).toFixed(1)}|${kq.viTriNhanMay.length}|${s.mayChonId ?? ''}`;
        if (
          !daGanMay ||
          roomLayoutKey !== lastPinLayoutKeyRef.current ||
          leaderGeomRef.current?.capXem !== 'goc-phong'
        ) {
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
          const roomLeaders: Array<{
            mayId: string;
            anchorX: number;
            anchorY: number;
            rx: number;
            pillCenterY: number;
          }> = [];
          for (const it of pinResolved) {
            const key = `m-${it.mayId}`;
            const btn = pinElMapRef.current.get(key);
            const cached = maySizeMap.get(key);
            const w = cached?.w ?? 96;
            const h = cached?.h ?? 24;
            const pillCenterY = it.ry - h * 0.5;
            if (btn) {
              const nextTransform = `translate3d(${(it.rx - w * 0.5).toFixed(2)}px, ${(it.ry - h).toFixed(2)}px, 0)`;
              if (btn.style.transform !== nextTransform) btn.style.transform = nextTransform;
            }
            const dist = Math.hypot(it.rx - it.anchorX, pillCenterY - it.anchorY);
            if (dist >= 12) {
              roomLeaders.push({
                mayId: it.mayId,
                anchorX: it.anchorX,
                anchorY: it.anchorY,
                rx: it.rx,
                pillCenterY,
              });
            }
          }
          leaderGeomRef.current = {
            capXem: 'goc-phong',
            items: roomLeaders,
          };
        }
        veDayDanLenCanvas(ctx);
      }
    },
    [dongBoDomNhan, veDayDanLenCanvas],
  );

  // Động cơ vật lý lò xo bậc 2 (Apple Spring):
  // - Chia bước phụ <= 8ms cho quỹ đạo mượt đồng nhất trên cả 60Hz, 120Hz và 144Hz
  // - Bảo toàn vận tốc khi ngắt ngang giữa chừng, kéo bám tay 1:1, quán tính trượt êm & 0% CPU khi đứng yên
  const khoiChayVongLapMuot = useCallback(() => {
    if (rafIdRef.current !== null) return;
    lastFrameTsRef.current = performance.now();

    const buocLoXo = (
      curVal: number,
      tgtVal: number,
      velVal: number,
      omega: number,
      zeta: number,
      dtSec: number,
    ): [number, number] => {
      const subSteps = Math.max(1, Math.ceil(dtSec / 0.008));
      const h = dtSec / subSteps;
      const k = omega * omega;
      const c = 2 * zeta * omega;
      let x = curVal;
      let v = velVal;
      for (let i = 0; i < subSteps; i++) {
        const a = k * (tgtVal - x) - c * v;
        v += a * h;
        x += v * h;
      }
      return [x, v];
    };

    const step = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameTsRef.current) / 1000));
      lastFrameTsRef.current = now;

      const reducedMotion = reducedMotionRef.current;
      const s = sceneRef.current;
      const cur = currentAnimRef.current;
      const tgt = targetAnimRef.current;
      const sv = springVelRef.current;
      const dangKeoTrucTiep = Boolean(dragRef.current?.dragging || pinchRef.current);
      const dangTuQuay360 = autoOrbitRef.current && !reducedMotion && s.capXem === 'toa-nha' && !dangKeoTrucTiep;

      if (dangTuQuay360) {
        tgt.yawDeg += 10.5 * dt;
        animTimeRef.current += dt;
      } else if (!reducedMotion && !dragRef.current?.active && !pinchRef.current) {
        if (Math.abs(velRef.current.yaw) > 0.28 || Math.abs(velRef.current.pitch) > 0.28) {
          const decayYaw = Math.exp(-3.1 * dt);
          const decayPitch = Math.exp(-3.6 * dt);
          tgt.yawDeg += velRef.current.yaw * dt;
          tgt.pitchDeg = clamp(tgt.pitchDeg + velRef.current.pitch * dt, PITCH_MIN, PITCH_MAX);
          velRef.current.yaw *= decayYaw;
          velRef.current.pitch *= decayPitch;
          if (Math.abs(velRef.current.yaw) < 0.28) velRef.current.yaw = 0;
          if (Math.abs(velRef.current.pitch) < 0.28) velRef.current.pitch = 0;
        }
        if (Math.abs(velRef.current.panX) > 2.0 || Math.abs(velRef.current.panY) > 2.0) {
          const panDecay = Math.exp(-4.0 * dt);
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
          if (Math.abs(velRef.current.panX) < 2.2) velRef.current.panX = 0;
          if (Math.abs(velRef.current.panY) < 2.2) velRef.current.panY = 0;
        }
      } else if (reducedMotion) {
        velRef.current.yaw = 0;
        velRef.current.pitch = 0;
        velRef.current.panX = 0;
        velRef.current.panY = 0;
      }

      // Nội suy lò xo mượt cường độ sáng khi rê chuột qua tầng (0 -> 1)
      const targetHover = s.tangHoverThuTu !== null ? 1 : 0;
      if (reducedMotion) {
        hoverGlowRef.current.alpha = targetHover;
        sv.hoverGlow = 0;
      } else {
        const [nextGlow, nextGlowVel] = buocLoXo(
          hoverGlowRef.current.alpha,
          targetHover,
          sv.hoverGlow,
          16.5,
          0.95,
          dt,
        );
        hoverGlowRef.current.alpha = clamp(nextGlow, 0, 1);
        sv.hoverGlow = nextGlowVel;
      }

      if (reducedMotion) {
        cur.yawDeg = tgt.yawDeg;
        cur.pitchDeg = tgt.pitchDeg;
        cur.zoom = tgt.zoom;
        cur.panX = tgt.panX;
        cur.panY = tgt.panY;
        cur.explodeT = tgt.explodeT;
        cur.panelInsetRight = tgt.panelInsetRight;
        sv.yaw = 0;
        sv.pitch = 0;
        sv.zoom = 0;
        sv.panX = 0;
        sv.panY = 0;
        sv.explodeT = 0;
        sv.panelInsetRight = 0;
      } else if (dangKeoTrucTiep) {
        // Pha Track: bám tay 1:1 tức thì không độ trễ; chỉ giữ lò xo cho zoom/tách tầng/khung phải
        cur.yawDeg = tgt.yawDeg;
        cur.pitchDeg = tgt.pitchDeg;
        cur.panX = tgt.panX;
        cur.panY = tgt.panY;
        sv.yaw = 0;
        sv.pitch = 0;
        sv.panX = 0;
        sv.panY = 0;
        [cur.zoom, sv.zoom] = buocLoXo(cur.zoom, tgt.zoom, sv.zoom, 22, 0.98, dt);
        [cur.explodeT, sv.explodeT] = buocLoXo(cur.explodeT, tgt.explodeT, sv.explodeT, 12, 0.92, dt);
        [cur.panelInsetRight, sv.panelInsetRight] = buocLoXo(
          cur.panelInsetRight,
          tgt.panelInsetRight,
          sv.panelInsetRight,
          13.5,
          0.96,
          dt,
        );
      } else {
        // Pha Release / Fly-to / Zoom: lò xo bậc 2 — khởi đầu êm, lướt thoát, hạ cánh mềm không giật
        const camOmega = dangTuQuay360 ? 14.0 : 11.2;
        const camZeta = dangTuQuay360 ? 1.0 : 0.94;
        [cur.yawDeg, sv.yaw] = buocLoXo(cur.yawDeg, tgt.yawDeg, sv.yaw, camOmega, camZeta, dt);
        [cur.pitchDeg, sv.pitch] = buocLoXo(cur.pitchDeg, tgt.pitchDeg, sv.pitch, camOmega, camZeta, dt);
        [cur.zoom, sv.zoom] = buocLoXo(cur.zoom, tgt.zoom, sv.zoom, 13.5, 0.96, dt);
        [cur.panX, sv.panX] = buocLoXo(cur.panX, tgt.panX, sv.panX, 13.5, 0.96, dt);
        [cur.panY, sv.panY] = buocLoXo(cur.panY, tgt.panY, sv.panY, 13.5, 0.96, dt);
        // Tách tầng có độ đàn hồi kiến trúc rất tinh tế (zeta = 0.89 -> thoát tay, nảy êm siêu dịu)
        [cur.explodeT, sv.explodeT] = buocLoXo(cur.explodeT, tgt.explodeT, sv.explodeT, 9.8, 0.89, dt);
        [cur.panelInsetRight, sv.panelInsetRight] = buocLoXo(
          cur.panelInsetRight,
          tgt.panelInsetRight,
          sv.panelInsetRight,
          13.0,
          0.96,
          dt,
        );
      }

      const hasInertia =
        Math.abs(velRef.current.yaw) > 0.3 ||
        Math.abs(velRef.current.pitch) > 0.3 ||
        Math.abs(velRef.current.panX) > 2.2 ||
        Math.abs(velRef.current.panY) > 2.2;
      const hoverSettling =
        Math.abs(targetHover - hoverGlowRef.current.alpha) >= 0.008 || Math.abs(sv.hoverGlow) >= 0.05;
      const maxDiff = Math.max(
        Math.abs(tgt.yawDeg - cur.yawDeg),
        Math.abs(tgt.pitchDeg - cur.pitchDeg),
        Math.abs(tgt.zoom - cur.zoom) * 55,
        Math.abs(tgt.panX - cur.panX) * 0.45,
        Math.abs(tgt.panY - cur.panY) * 0.45,
        Math.abs(tgt.explodeT - cur.explodeT) * 55,
        Math.abs(tgt.panelInsetRight - cur.panelInsetRight) * 0.45,
      );
      const maxSpringVel = Math.max(
        Math.abs(sv.yaw) * 0.12,
        Math.abs(sv.pitch) * 0.12,
        Math.abs(sv.zoom) * 8,
        Math.abs(sv.panX) * 0.06,
        Math.abs(sv.panY) * 0.06,
        Math.abs(sv.explodeT) * 8,
        Math.abs(sv.panelInsetRight) * 0.06,
      );

      if (
        !dangTuQuay360 &&
        !dangKeoTrucTiep &&
        !hasInertia &&
        !hoverSettling &&
        maxDiff < 0.045 &&
        maxSpringVel < 0.08
      ) {
        cur.yawDeg = tgt.yawDeg;
        cur.pitchDeg = tgt.pitchDeg;
        cur.zoom = tgt.zoom;
        cur.panX = tgt.panX;
        cur.panY = tgt.panY;
        cur.explodeT = tgt.explodeT;
        cur.panelInsetRight = tgt.panelInsetRight;
        hoverGlowRef.current.alpha = targetHover;
        sv.yaw = 0;
        sv.pitch = 0;
        sv.zoom = 0;
        sv.panX = 0;
        sv.panY = 0;
        sv.explodeT = 0;
        sv.panelInsetRight = 0;
        sv.hoverGlow = 0;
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
      toast.info('Chế độ tự xoay 360° đã tắt theo cài đặt giảm chuyển động của thiết bị.');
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

  // Đồng bộ tham số cảnh mới nhất & vẽ lại đồng bộ trước paint khi dữ liệu/hover/kích thước/theme thay đổi
  useLayoutEffect(() => {
    veKhungHienTaiRef.current = veKhungHienTai;
    const liveStageSize =
      prevStageSizeRef.current.width > 0 && prevStageSizeRef.current.height > 0
        ? prevStageSizeRef.current
        : stageSize;
    sceneRef.current = {
      capXem,
      hienNhan,
      stageSize: liveStageSize,
      laCheDoToi,
      tangRenderList,
      tangHieuLucThuTu,
      tangHoverThuTu,
      tangNoiBatSet,
      maKhoaLocSet,
      tenKhoaTheoMa,
      khoaNgoaiByMa,
      khuNgoaiHoverMa,
      tangDangChon,
      khoaRenderList,
      tatCaMaKhoaSet,
      vungLienKetIdSet,
      khoaHoverId,
      khoaDinhViId,
      boTriPhong3D,
      mayTrangThaiById,
      mayChonId: banDangChon?.may.id ?? null,
      mayHoverId,
      viTriDatPreview,
      dangTaiMay: mayTinhKhoaQuery.isLoading,
    };
    // Chỉ đo DOM nhãn mới chưa có trong cache (ở cấp Toàn bệnh viện giữ nguyên cache khi đổi tầng đang chọn để 0 forced reflow)
    const pinScopeKey = `${capXem}|${capXem === 'toa-nha' ? '' : (tangDangChon?.thuTu ?? '')}|${khoaChonId ?? ''}|${phongHieuLuc?.id ?? ''}`;
    if (prevPinScopeKeyRef.current !== pinScopeKey) {
      prevPinScopeKeyRef.current = pinScopeKey;
      pinSizeCacheRef.current.clear();
    }
    const nextCache = pinSizeCacheRef.current;
    for (const [k, el] of pinElMapRef.current.entries()) {
      if (!nextCache.has(k)) {
        const w = el.offsetWidth;
        const h = el.offsetHeight;
        if (w > 0) nextCache.set(k, { w, h: h || 26 });
      }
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
    if (!dangHienThi) {
      if (autoOrbitRef.current) {
        autoOrbitRef.current = false;
        setTuDongXoay360(false);
      }
      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
      return;
    }
    targetAnimRef.current.explodeT = cheDoXepTang === 'tach-tang' ? 1 : 0;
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

    const sceneKey = [
      capXem,
      hienNhan ? 1 : 0,
      stageSize.width,
      stageSize.height,
      laCheDoToi ? 1 : 0,
      cheDoXepTang,
      cayQuery.dataUpdatedAt,
      khoaPhongQuery.dataUpdatedAt,
      tangRenderList.length,
      tangHieuLucThuTu ?? '',
      tangHoverThuTu ?? '',
      tangNoiBatSet.size,
      khoaLoc3D,
      khuNgoaiHoverMa ?? '',
      tangDangChon?.thuTu ?? '',
      khoaRenderList.length,
      khoaHoverId ?? '',
      khoaDinhViId ?? '',
      boTriPhong3D.danhSachBan.length,
      banDangChon?.may.id ?? '',
      mayHoverId ?? '',
      viTriDatPreview ? `${viTriDatPreview.x},${viTriDatPreview.y},${viTriDatPreview.huongQuay}` : '',
      mayTinhKhoaQuery.isLoading ? 1 : 0,
    ].join('|');

    const structuralKey = [
      capXem,
      stageSize.width,
      stageSize.height,
      laCheDoToi ? 1 : 0,
      khoaLoc3D,
      capXem === 'toa-nha' ? '' : (tangDangChon?.thuTu ?? ''),
      khoaChonId ?? '',
      phongHieuLuc?.id ?? '',
      boTriPhong3D.danhSachBan.length,
      mayTinhKhoaQuery.isLoading ? 1 : 0,
    ].join('|');

    const canvasSanSang = Boolean(canvasRef.current && canvasRef.current.width > 0);
    if (!canNoiSuy && canvasSanSang && lastDrawnSceneKeyRef.current === sceneKey) {
      return;
    }

    lastPinLayoutKeyRef.current = '';
    const doiCauTruc = !canvasSanSang || lastStructuralSceneKeyRef.current !== structuralKey;
    if (pendingHighlightRafRef.current !== null) {
      window.cancelAnimationFrame(pendingHighlightRafRef.current);
      pendingHighlightRafRef.current = null;
    }
    if (canNoiSuy && !doiCauTruc) {
      // Đang chuyển động nội suy trong cùng cảnh (tách tầng, hover, trượt drawer): giao rAF vẽ khung LOD mượt, tránh vẽ trùng 2 lần!
      if (stageSize.width > 0 && stageSize.height > 0 && tangRenderList.length > 0) {
        lastDrawnSceneKeyRef.current = sceneKey;
      }
      khoiChayVongLapMuot();
      return;
    }

    // Ở cấp Toàn bệnh viện khi chỉ đổi tầng đang chọn/hover (không đổi cấu trúc cảnh):
    // nhường frame 0 cho GPU WAAPI accordion trượt tức thì (0ms chặn main thread) rồi tô sáng tầng 3D ngay nhịp rAF kế tiếp.
    if (capXem === 'toa-nha' && canvasSanSang && !doiCauTruc && !canNoiSuy) {
      if (stageSize.width > 0 && stageSize.height > 0 && tangRenderList.length > 0) {
        lastDrawnSceneKeyRef.current = sceneKey;
      }
      pendingHighlightRafRef.current = window.requestAnimationFrame(() => {
        pendingHighlightRafRef.current = null;
        if (rafIdRef.current === null) {
          veKhungHienTaiRef.current?.(false);
        }
      });
      return;
    }

    veKhungHienTai(canNoiSuy);
    if (stageSize.width > 0 && stageSize.height > 0 && tangRenderList.length > 0) {
      lastDrawnSceneKeyRef.current = sceneKey;
      lastStructuralSceneKeyRef.current = structuralKey;
    }
    if (canNoiSuy) {
      khoiChayVongLapMuot();
    }
  }, [
    capXem,
    hienNhan,
    cayQuery.dataUpdatedAt,
    stageSize,
    laCheDoToi,
    tangRenderList,
    tangHieuLucThuTu,
    tangHoverThuTu,
    tangNoiBatSet,
    khoaLoc3D,
    khoaPhongQuery.dataUpdatedAt,
    maKhoaLocSet,
    tenKhoaTheoMa,
    khoaNgoaiByMa,
    khuNgoaiHoverMa,
    tangDangChon,
    khoaRenderList,
    tatCaMaKhoaSet,
    vungLienKetIdSet,
    vungLienKetTangDangChon,
    khoaHoverId,
    khoaDinhViId,
    khoaChonId,
    phongHieuLuc?.id,
    boTriPhong3D,
    mayTrangThaiById,
    banDangChon?.may.id,
    mayHoverId,
    viTriDatPreview,
    mayTinhKhoaQuery.isLoading,
    cheDoXepTang,
    dangHienThi,
    veKhungHienTai,
    khoiChayVongLapMuot,
  ]);

  // Tự động giữ toàn bộ phòng vừa khung với lề nhỏ khi đổi phòng hoặc đổi kích thước cửa sổ trong chế độ Xem chi tiết
  useEffect(() => {
    if (
      capXem !== 'goc-phong' ||
      !dangCanVuaPhongRef.current ||
      !boTriPhong3D.banVePhong ||
      stageSize.width <= 0 ||
      stageSize.height <= 0
    ) {
      return;
    }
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
    if (
      capXem !== 'goc-phong' ||
      !pendingAutoFocusMayRef.current ||
      !boTriPhong3D.banVePhong ||
      stageSize.width <= 0 ||
      stageSize.height <= 0
    ) {
      return;
    }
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
      if (pendingHighlightRafRef.current !== null) {
        window.cancelAnimationFrame(pendingHighlightRafRef.current);
        pendingHighlightRafRef.current = null;
      }
      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
    };
  }, []);

  // Điều hướng 3 cấp: bay máy lò xo mượt theo cung ngắn nhất (không cắt vận tốc, hạ cánh êm)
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
      if (!reducedMotionRef.current) {
        // Tạo đà zoom-in tinh tế thay vì dịch chuyển cứng tọa độ pan
        cur.zoom = clamp(def.zoom - 0.085, ZOOM_MIN, ZOOM_MAX);
        springVelRef.current.zoom = 0.24;
      } else {
        cur.zoom = def.zoom;
      }
      cur.panX = def.panX;
      cur.panY = def.panY;
      springVelRef.current.panX = 0;
      springVelRef.current.panY = 0;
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
    dongBoUrlKeyKyVong({ cap: 'toa-nha', khoaLoc: khoaLoc3D });
    luiVeHoacDieuHuong(router, taoUrl3D({ cap: 'toa-nha', khoaLoc: khoaLoc3D }), {
      thayTheNeuKhongKhop: true,
    });
  }, [anPopover3DNgay, capXem, chuyenCapCamera, dongBoUrlKeyKyVong, khoaLoc3D, router, taoUrl3D]);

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
        dongBoUrlKeyKyVong({ cap: 'toa-nha', khoaLoc: val });
        thayTheUrlAnToan(router, taoUrl3D({ cap: 'toa-nha', khoaLoc: val }));
      } else {
        if (capXem === 'toa-nha') {
          datCameraDich(CAMERA_MAC_DINH['toa-nha'], { ganNhat: true, preset: '3d' });
          dongBoUrlKeyKyVong({ cap: 'toa-nha', khoaLoc: '' });
          thayTheUrlAnToan(router, taoUrl3D({ cap: 'toa-nha', khoaLoc: '' }));
        } else if (capXem === 'san-tang' && tangThuTuChon !== null) {
          dongBoUrlKeyKyVong({ cap: 'san-tang', tang: tangThuTuChon, khoaLoc: '' });
          thayTheUrlAnToan(router, taoUrl3D({ cap: 'san-tang', tang: tangThuTuChon, khoaLoc: '' }));
        } else if (capXem === 'goc-phong' && khoaChonId) {
          dongBoUrlKeyKyVong({
            cap: 'goc-phong',
            tang: tangThuTuChon,
            khoa: khoaChonId,
            phong: phongChonId,
            may: mayChonId,
            khoaLoc: '',
          });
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
      dongBoUrlKeyKyVong,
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
      const dangDoiTangCungCap =
        capXem === 'san-tang' && tangThuTuChon !== null && tangThuTuChon !== thuTu;
      const huongLenTang = dangDoiTangCungCap && thuTu > tangThuTuChon;
      const panelDangMo =
        capXem !== 'toa-nha' || tangThuTuChon !== null || Boolean(khoaLoc3D);
      if (!panelDangMo) {
        setHuongPanelPhai('none');
      } else if (dangOGocPhong) {
        setHuongPanelPhai('back');
      } else if (dangDoiTangCungCap) {
        setHuongPanelPhai(huongLenTang ? 'up' : 'down');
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
      if (capXem !== 'san-tang') {
        skipNextCapCameraResetRef.current = true;
      }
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
        } else if (dangDoiTangCungCap) {
          velRef.current.yaw = 0;
          velRef.current.pitch = 0;
          velRef.current.panX = 0;
          velRef.current.panY = 0;
          const cur = currentAnimRef.current;
          const tgt = targetAnimRef.current;
          tgt.panX = 0;
          tgt.panY = 0;
          if (reducedMotionRef.current) {
            cur.panX = 0;
            cur.panY = 0;
          } else {
            cur.panY = huongLenTang ? -38 : 38;
          }
          khoiChayVongLapMuot();
        } else {
          chuyenCapCamera('san-tang');
        }
      } else if (dangDoiTangCungCap) {
        // Đổi lên/xuống tầng ngay trong Cấp 2: giữ nguyên góc xoay/zoom của người dùng và trượt thang máy dọc êm đồng nhịp bảng phải
        velRef.current.yaw = 0;
        velRef.current.pitch = 0;
        velRef.current.panX = 0;
        velRef.current.panY = 0;
        const cur = currentAnimRef.current;
        const tgt = targetAnimRef.current;
        tgt.panX = 0;
        tgt.panY = 0;
        if (reducedMotionRef.current) {
          cur.panX = 0;
          cur.panY = 0;
        } else {
          cur.panY = huongLenTang ? -38 : 38;
        }
        khoiChayVongLapMuot();
      } else {
        chuyenCapCamera('san-tang');
      }
      const nextUrl = taoUrl3D({ cap: 'san-tang', tang: thuTu, khoaLoc: khoaLocHieuLuc });
      dongBoUrlKeyKyVong({ cap: 'san-tang', tang: thuTu, khoaLoc: khoaLocHieuLuc });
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
      dongBoUrlKeyKyVong,
      khoaLoc3D,
      khoiChayVongLapMuot,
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
        setHuongPanelPhai('none');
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
          dongBoUrlKeyKyVong({ cap: 'toa-nha', khoaLoc: '' });
          dayUrlAnToan(router, taoUrl3D({ cap: 'toa-nha', khoaLoc: '' }));
        } else if (khoaLoc3D) {
          dongBoUrlKeyKyVong({ cap: 'toa-nha', khoaLoc: '' });
          thayTheUrlAnToan(router, taoUrl3D({ cap: 'toa-nha', khoaLoc: '' }));
        }
        return;
      }

      const panelDangMo =
        capXem !== 'toa-nha' || tangThuTuChon !== null || Boolean(khoaLoc3D);
      if (!panelDangMo) {
        setHuongPanelPhai('none');
      } else if (capXem === 'goc-phong') {
        setHuongPanelPhai('back');
      } else if (capXem === 'san-tang') {
        if (tangThuTuChon !== null && tangThuTuChon !== mucTieu.thuTuTang) {
          setHuongPanelPhai(mucTieu.thuTuTang > tangThuTuChon ? 'up' : 'down');
        }
      } else {
        setHuongPanelPhai('forward');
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
      dongBoUrlKeyKyVong({ cap: 'san-tang', tang: mucTieu.thuTuTang, khoaLoc: '' });
      if (capXem === 'san-tang' && tangThuTuChon === mucTieu.thuTuTang) {
        thayTheUrlAnToan(router, nextUrl);
      } else {
        dayUrlAnToan(router, nextUrl);
      }
    },
    [anPopover3DNgay, capXem, chuyenCapCamera, datCameraDich, dongBoUrlKeyKyVong, khoaLoc3D, router, tangThuTuChon, taoUrl3D],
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

      // Phóng to mượt mà từ mặt bằng đang cô lập (hoặc bay theo cung ngắn mượt khi đi thẳng từ Toàn bệnh viện)
      const cur = currentAnimRef.current;
      if (tuSanTang) {
        cur.yawDeg = keptYaw;
        cur.pitchDeg = keptPitch;
      } else {
        const nearestYaw = chuanHoaGocGanNhat(cur.yawDeg, keptYaw);
        cur.yawDeg = nearestYaw + (cur.yawDeg - nearestYaw) * 0.45;
        cur.pitchDeg = keptPitch + (cur.pitchDeg - keptPitch) * 0.45;
      }
      cur.zoom = Math.max(ZOOM_MIN, fitCam.zoom * (tuSanTang ? 0.78 : 0.86));
      cur.panX = clampedFit.panX;
      cur.panY = clampedFit.panY;
      setGocNhinDangChon(keptPitch < 14 ? 'bang' : Math.abs(keptYaw - (-26)) < 2 && Math.abs(keptPitch - 46) < 2 ? '3d' : null);
      setCheDoChuotTrai(keptPitch < 14 ? 'pan' : 'orbit');
      datCameraDich({
        yawDeg: chuanHoaGocGanNhat(cur.yawDeg, keptYaw),
        pitchDeg: keptPitch,
        zoom: fitCam.zoom,
        panX: clampedFit.panX,
        panY: clampedFit.panY,
      });

      const khoaLocNext = opts?.khoaLocOverride !== undefined ? opts.khoaLocOverride : khoaLoc3D;
      const nextUrl = taoUrl3D({
        cap: 'goc-phong',
        tang: tangHienThi,
        khoa: khoa.id,
        phong: phongMacDinh,
        may: mayId ?? null,
        khoaLoc: khoaLocNext,
      });
      dongBoUrlKeyKyVong({
        cap: 'goc-phong',
        tang: tangHienThi,
        khoa: khoa.id,
        phong: phongMacDinh,
        may: mayId ?? null,
        khoaLoc: khoaLocNext,
      });
      dayUrlAnToan(router, nextUrl);
    },
    [anPopover3DNgay, capXem, datCameraDich, dongBoUrlKeyKyVong, khoaLoc3D, router, tangThuTuChon, taoUrl3D],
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
      setHuongPanelPhai('fade');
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
            : khoaDangChon?.maKhoaPhong === 'PTCKT'
              ? (() => {
                  const pChon = khoaDangChon.phongLamViec.find((p) => p.id === nextPhongId);
                  return pChon?.tenPhong.toLowerCase().includes('trực đêm') ? 1 : 2;
                })()
              : khoaDangChon && khoaDangChon.thuTuTang >= 0
                ? khoaDangChon.thuTuTang
                : tangThuTuChon;
      if (typeof tangTab === 'number' && tangTab >= 0) {
        setTangThuTuChon(tangTab);
      }
      if (capXem === 'goc-phong' && khoaChonId) {
        dongBoUrlKeyKyVong({
          cap: 'goc-phong',
          tang: tangTab,
          khoa: khoaChonId,
          phong: nextPhongId,
          may: null,
        });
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
    [capXem, dongBoUrlKeyKyVong, khoaChonId, khoaDangChon, router, tangThuTuChon, taoUrl3D],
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
        dongBoUrlKeyKyVong({
          cap: 'goc-phong',
          tang: tangHienTai,
          khoa: khoaChonId,
          phong: phongHieuLuc?.id ?? phongChonId,
          may: nextMayId,
        });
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
      dongBoUrlKeyKyVong,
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
    (
      may: MayTinhListItem,
      viTriCu?: {
        x: number;
        y: number;
        huongQuay: number;
        daThietLapHuong: boolean;
        kieuBan: BanMayTinh3D['kieuBan'];
      },
    ) => {
      if (!khoaBoTriKey || !coTheQuanLyBoTri) return;
      const khoaKeyLucGo = khoaBoTriKey;
      capNhatBoTriMutation.mutate({
        mayTinhId: may.id,
        payload: {
          khoaPhongKey: khoaKeyLucGo,
          toaDoX: null,
          toaDoY: null,
          huongQuay: null,
          daThietLapHuong: false,
          anKhoiSoDo: true,
        },
        thongBao: `Đã chuyển máy ${may.maTaiSan} vào mục "Chưa định vị".`,
        thoiGianToast: 5000,
        hanhDongToast: viTriCu
          ? {
              label: 'Hoàn tác',
              onClick: () => {
                capNhatBoTriMutation.mutate({
                  mayTinhId: may.id,
                  payload: {
                    khoaPhongKey: khoaKeyLucGo,
                    toaDoX: viTriCu.x,
                    toaDoY: viTriCu.y,
                    huongQuay: viTriCu.huongQuay,
                    daThietLapHuong: viTriCu.daThietLapHuong,
                    kieuBan: viTriCu.kieuBan,
                    anKhoiSoDo: false,
                  },
                  thongBao: `Đã đưa máy ${may.maTaiSan} trở lại sơ đồ phòng.`,
                });
                setMayChonId(may.id);
              },
            }
          : undefined,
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

  if (urlKey3D !== prevUrlKey3D) {
    setPrevUrlKey3D(urlKey3D);
    const matchedIdx = pendingUrlKeys.indexOf(urlKey3D);
    if (matchedIdx !== -1) {
      // Echo từ pushState/replaceState nội bộ: chỉ xóa hàng đợi, không đặt lại state để giữ trọn chuyển cảnh mượt 100%
      setPendingUrlKeys(pendingUrlKeys.slice(matchedIdx + 1));
    } else {
      if (pendingUrlKeys.length > 0) {
        setPendingUrlKeys([]);
      }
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
        const capRank: Record<CapXem3D, number> = { 'toa-nha': 0, 'san-tang': 1, 'goc-phong': 2 };
        setHuongPanelPhai(capRank[nextCap] < capRank[capXem] ? 'back' : 'forward');
        setCapXem(nextCap);
        setGocNhinDangChon('3d');
        setCheDoChuotTrai('orbit');
        setKhoaHoverId(null);
        setMayHoverId(null);
        setPopover3D(null);
      } else if (nextCap === 'san-tang' && urlTangNum !== null && tangThuTuChon !== null && urlTangNum !== tangThuTuChon) {
        setHuongPanelPhai(urlTangNum > tangThuTuChon ? 'up' : 'down');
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
      setMoTimKiem3D(false);
      setTuKhoaTim('');
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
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
      if (khoa.maKhoaPhong === 'CDHA') {
        const n = `${may.tenMay} ${may.tenPhong ?? ''} ${may.hostname}`.toLowerCase();
        const laSieuAm = n.includes('siêu âm') || n.includes('-sa') || n.includes('-qtn');
        const phongSieuAmId =
          khoa.phongLamViec.find((p) => p.tenPhong.toLowerCase().includes('siêu âm'))?.id ??
          'cdha-khu-sieu-am';
        const phongChinhId =
          khoa.phongLamViec.find(
            (p) => !p.tenPhong.toLowerCase().includes('siêu âm') && !p.tenPhong.toLowerCase().includes('hành chính'),
          )?.id ?? khoa.phongLamViec[0]?.id ?? null;
        vaoGocPhong(khoa, laSieuAm ? phongSieuAmId : phongChinhId, may.id, 1);
        return;
      }
      if (khoa.maKhoaPhong === 'PDD') {
        const n = `${may.tenMay} ${may.tenPhong ?? ''} ${may.hostname}`.toLowerCase();
        const laLoa = n.includes('loa gọi') || n.includes('kkb2-qsh') || n.includes('16');
        const phongLoaId =
          khoa.phongLamViec.find((p) => p.tenPhong.toLowerCase().includes('loa gọi'))?.id ??
          'pdd-loa-goi-k2';
        const phongChinhId =
          khoa.phongLamViec.find((p) => p.id !== phongLoaId)?.id ?? khoa.phongLamViec[0]?.id ?? null;
        vaoGocPhong(khoa, laLoa ? phongLoaId : phongChinhId, may.id, 2);
        return;
      }
      if (khoa.maKhoaPhong === 'QTM') {
        const n = `${may.tenMay} ${may.tenPhong ?? ''}`.toLowerCase();
        const laTang1 = n.includes('tầng 1') || n.includes('tiếp nhận') || may.hostname.toLowerCase().includes('qtn');
        vaoGocPhong(khoa, may.phongLamViecId, may.id, laTang1 ? 1 : 7);
        return;
      }
      if (khoa.maKhoaPhong === 'PTCKT') {
        const n = `${may.tenMay} ${may.tenPhong ?? ''} ${may.hostname}`.toLowerCase();
        const laTrucDem = n.includes('trực đêm') || n.includes('dem');
        vaoGocPhong(khoa, may.phongLamViecId, may.id, laTrucDem ? 1 : 2);
        return;
      }
      vaoGocPhong(khoa, may.phongLamViecId, may.id);
    },
    [tatCaKhoa, vaoGocPhong],
  );

  const chonTangTuTimKiem = useCallback(
    (thuTu: number) => {
      setMoGoiYTim(false);
      setMoTimKiem3D(false);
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
      setMoTimKiem3D(false);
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

  // Chặn mọi sự kiện chuột từ HUD nổi hoặc React Portal (Popover/Dialog gắn ở document.body) nổi bọt vào sân khấu 3D
  function laSuKienNgoaiSanKhau3D(
    currentTarget: EventTarget | null,
    target: EventTarget | null,
  ): boolean {
    if (!(target instanceof Node)) return true;
    if (currentTarget instanceof Node && !currentTarget.contains(target)) return true;
    const el = target instanceof Element ? target : target.parentElement;
    return Boolean(el?.closest('[data-bv3d-hud="true"]'));
  }

  // Kéo xoay tự do 360° (chuột trái), di chuyển khung hình Pan (chuột phải / giữa / Shift+kéo),
  // chụm & kéo 2 ngón cảm ứng ở 60 FPS (0 setState trong pointermove!) + hit-testing Canvas
  function xuLyPointerDown(e: ReactPointerEvent<HTMLDivElement>) {
    if (laSuKienNgoaiSanKhau3D(e.currentTarget, e.target)) return;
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
    springVelRef.current.yaw = 0;
    springVelRef.current.pitch = 0;
    springVelRef.current.panX = 0;
    springVelRef.current.panY = 0;
    const nowDown = performance.now();
    // Đồng bộ đích với vị trí hiện tại ngay khi chạm xuống để có thể bắt đứng mô hình đang trượt mượt!
    targetAnimRef.current.yawDeg = currentAnimRef.current.yawDeg;
    targetAnimRef.current.pitchDeg = currentAnimRef.current.pitchDeg;
    targetAnimRef.current.panX = currentAnimRef.current.panX;
    targetAnimRef.current.panY = currentAnimRef.current.panY;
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
      lastTs: nowDown,
      startYaw: currentAnimRef.current.yawDeg,
      startPitch: currentAnimRef.current.pitchDeg,
      startPanX: currentAnimRef.current.panX,
      startPanY: currentAnimRef.current.panY,
      samples: [{ x: e.clientX, y: e.clientY, ts: nowDown }],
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
        d.samples.push({ x: e.clientX, y: e.clientY, ts: now });
        while (d.samples.length > 2 && now - d.samples[0].ts > 78) {
          d.samples.shift();
        }
        if (d.mode === 'orbit') {
          targetAnimRef.current.yawDeg = d.startYaw - dx * 0.36;
          // Lực đàn hồi mềm (rubber-band) khi kéo quá biên góc nghiêng rồi nhả tay lò xo tự bật êm về khung chuẩn
          const rawPitch = d.startPitch - dy * 0.25;
          const elasticPitch =
            rawPitch < PITCH_MIN
              ? PITCH_MIN + (rawPitch - PITCH_MIN) * 0.24
              : rawPitch > PITCH_MAX
                ? PITCH_MAX + (rawPitch - PITCH_MAX) * 0.24
                : rawPitch;
          targetAnimRef.current.pitchDeg = clamp(elasticPitch, PITCH_MIN - 6, PITCH_MAX + 6);
        } else {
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

    if (laSuKienNgoaiSanKhau3D(e.currentTarget, e.target)) return;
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
            prefetchKhoa3D(lk.khoaGoc.id);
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
              prefetchKhoa3D(kp.id);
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
      const nowUp = performance.now();
      // Tính vận tốc vuốt mượt từ cửa sổ mẫu 75ms gần nhất -> truyền liền mạch sang cả quán tính lẫn lò xo bậc 2!
      const recent = d.samples.filter((pt) => nowUp - pt.ts <= 85);
      const firstPt = recent[0];
      const lastPt = recent[recent.length - 1];
      const spanSec = firstPt && lastPt ? (lastPt.ts - firstPt.ts) / 1000 : 0;
      const coVanTocVuot = spanSec >= 0.008 && nowUp - d.lastTs < 95;
      if (d.mode === 'orbit') {
        // Nhả tay: lò xo tự đàn hồi mượt về trong biên chuẩn [PITCH_MIN, PITCH_MAX] nếu vừa kéo lố rubber-band
        targetAnimRef.current.pitchDeg = clamp(targetAnimRef.current.pitchDeg, PITCH_MIN, PITCH_MAX);
        if (coVanTocVuot && firstPt && lastPt) {
          const vYaw = clamp((-(lastPt.x - firstPt.x) * 0.36) / spanSec, -360, 360);
          const vPitch = clamp((-(lastPt.y - firstPt.y) * 0.25) / spanSec, -170, 170);
          velRef.current.yaw = vYaw;
          velRef.current.pitch = vPitch;
          springVelRef.current.yaw = vYaw;
          springVelRef.current.pitch = vPitch;
        }
        khoiChayVongLapMuot();
        setGocNhinDangChon(targetAnimRef.current.pitchDeg < 14 ? 'bang' : null);
      } else if (coVanTocVuot && firstPt && lastPt) {
        const vPanX = clamp(((lastPt.x - firstPt.x) / spanSec) * 0.84, -1080, 1080);
        const vPanY = clamp(((lastPt.y - firstPt.y) / spanSec) * 0.84, -1080, 1080);
        velRef.current.panX = vPanX;
        velRef.current.panY = vPanY;
        springVelRef.current.panX = vPanX;
        springVelRef.current.panY = vPanY;
        khoiChayVongLapMuot();
      }
      return;
    }

    if (!wasLeftClick) return;
    if (laSuKienNgoaiSanKhau3D(e.currentTarget, e.target)) return;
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
    if (laSuKienNgoaiSanKhau3D(e.currentTarget, e.target)) return;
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
    if (!dangHienThi) return;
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
    dangHienThi,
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
    cardRadiusPx: 10,
    disabled: !hienThanhPhai || capXem !== 'toa-nha' || hienPanelLocKhoaCap1,
    exitingBg: 'transparent',
    exitingInsetX: 0,
    exitingOverlapTopPx: 0,
    exitingPaddingBottomPx: 0,
    autoScrollOpened: true,
    autoScrollPadPx: 6,
  });

  // Đồng bộ vùng nhìn 3D trượt mượt sang trái/giữa khi khung phải mở/đóng trên desktop >= 1280px (không cấp phát lại Canvas)
  useEffect(() => {
    const nextInset = hienThanhPhai && laDesktopXl ? 332 : 0;
    if (targetAnimRef.current.panelInsetRight === nextInset) return;
    targetAnimRef.current.panelInsetRight = nextInset;
    if (reducedMotionRef.current) {
      currentAnimRef.current.panelInsetRight = nextInset;
    }
    khoiChayVongLapMuot();
  }, [hienThanhPhai, laDesktopXl, khoiChayVongLapMuot]);

  // Các callback ổn định để ThanhQuanLyPhai3D và ThanhDieuKhienCamera3D giữ memo hit 100%
  const dongPanelCap1 = useCallback(() => {
    setHuongPanelPhai('none');
    setTangThuTuChon(null);
  }, []);
  const toggleTangCap1 = useCallback((thuTu: number) => {
    setTangThuTuChon((prev) => (prev === thuTu ? null : thuTu));
  }, []);
  const chonTangTuPinCap1 = useCallback(
    (thuTu: number, vaoNgay: boolean) => {
      if (vaoNgay) vaoSanTang(thuTu);
      else setTangThuTuChon(thuTu);
    },
    [vaoSanTang],
  );
  const chonCheDoXoay = useCallback(() => {
    setCheDoChuotTrai('orbit');
    if (gocNhinDangChon === 'bang') {
      datPresetGocNhin('3d');
    }
  }, [datPresetGocNhin, gocNhinDangChon]);
  const chonCheDoDiChuyen = useCallback(() => {
    setCheDoChuotTrai('pan');
  }, []);
  const xoayNhanh45 = useCallback(
    (deltaYaw: number) => {
      const tgt = targetAnimRef.current;
      const nextPitch = tgt.pitchDeg < 14 ? 48 : tgt.pitchDeg;
      datCameraDich({ yawDeg: tgt.yawDeg + deltaYaw, pitchDeg: nextPitch }, { preset: null });
    },
    [datCameraDich],
  );
  const phongToNhanh = useCallback(() => {
    datCameraDich({
      zoom: Number((targetAnimRef.current.zoom * 1.22).toFixed(2)),
    });
  }, [datCameraDich]);
  const datTyLe100 = useCallback(() => {
    datCameraDich({ zoom: 1, panX: 0, panY: 0 });
  }, [datCameraDich]);
  const thuNhoNhanh = useCallback(() => {
    datCameraDich({
      zoom: Number((targetAnimRef.current.zoom / 1.22).toFixed(2)),
    });
  }, [datCameraDich]);
  const datLaiGocNhinNhanh = useCallback(() => {
    setCheDoChuotTrai('orbit');
    datPresetGocNhin(gocNhinDangChon === 'bang' ? 'bang' : '3d');
  }, [datPresetGocNhin, gocNhinDangChon]);
  const batTatHienNhan = useCallback(() => {
    setHienNhan((prev) => !prev);
  }, []);
  const xuLyChonCheDoXepTang = useCallback(
    (next: 'khoi-that' | 'tach-tang') => {
      setCheDoXepTang(next);
      if (next === 'tach-tang' && targetAnimRef.current.pitchDeg < 22) {
        datPresetGocNhin('3d');
      }
    },
    [datPresetGocNhin],
  );
  const danhSachTabPhong = useMemo<Array<MucSegmented<string>>>(
    () =>
      danhSachPhongTrongKhoa.map((p) => ({
        giaTri: p.id,
        nhan: boGhiChuNgoac(p.tenPhong),
      })),
    [danhSachPhongTrongKhoa],
  );
  const oCapToanBenhVien = capXem === 'toa-nha';
  const moRongTimKiem3D = oCapToanBenhVien || moTimKiem3D || tuKhoaTim.trim().length > 0;
  const hienGoiYTim3D = moRongTimKiem3D && moGoiYTim && tuKhoaTim.trim().length >= 1;
  const goiYTimSnapshot = useMemo(
    () => ({
      tuKhoaTim,
      tuKhoaDebounce,
      ketQuaTimNhanh,
      isLoading: timKiemQuery.isLoading,
      danhSachMay: timKiemQuery.data?.danhSach ?? [],
    }),
    [
      tuKhoaTim,
      tuKhoaDebounce,
      ketQuaTimNhanh,
      timKiemQuery.isLoading,
      timKiemQuery.data?.danhSach,
    ],
  );
  const goiYTimHienThi = useDialogValue(goiYTimSnapshot, hienGoiYTim3D);

  if (cayQuery.isLoading || khoaPhongQuery.isLoading) {
    return (
      <div className="mac-skeleton-delayed space-y-3">
        <Skeleton className="h-11 w-full rounded-[var(--radius-field)]" />
        <Skeleton className="h-[480px] sm:h-[620px] lg:h-[calc(100dvh-184px)] lg:min-h-[560px] w-full rounded-[var(--radius-sheet)]" />
      </div>
    );
  }

  if (cayQuery.isError || khoaPhongQuery.isError) {
    const err = cayQuery.error ?? khoaPhongQuery.error;
    return (
      <ErrorState
        tieuDe="Chưa tải được mô hình 3D"
        thongDiep={
          err instanceof Error
            ? err.message
            : 'Hệ thống tạm thời chưa phản hồi.\nNhấn "Thử lại" để tải lại dữ liệu.'
        }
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
        bieuTuong={Hospital}
        tieuDe="Chưa có dữ liệu mô hình 3D"
        moTa="Thêm khoa phòng để hiển thị mô hình 3D tòa nhà."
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
  const breadcrumbTrong = !oCapToanBenhVien ? (
    <nav
      aria-label="Vị trí hiện tại trong mô hình 3D"
      className="flex min-w-0 flex-nowrap items-center gap-1 overflow-hidden text-[length:var(--text-label)]"
    >
      {laKhoaNgoaiDangChon ? (
        <>
          <ChevronRight
            className="h-3.5 w-3.5 shrink-0 text-[var(--text-primary)] opacity-55"
            aria-hidden="true"
          />
          <button
            type="button"
            onClick={veToaNha}
            title="Quay lại toàn bệnh viện"
            aria-label="Khu ngoài trời — bấm để quay lại toàn bệnh viện"
            className="mac-btn-glass-press inline-flex h-11 md:h-9 shrink-0 items-center whitespace-nowrap rounded-full px-2.5 font-medium text-[var(--text-primary)] transition-colors [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
          >
            Khu ngoài trời
          </button>
        </>
      ) : tangDangChon ? (
        <>
          <ChevronRight
            className="h-3.5 w-3.5 shrink-0 text-[var(--text-primary)] opacity-55"
            aria-hidden="true"
          />
          {capXem === 'san-tang' ? (
            <button
              type="button"
              onClick={veToaNha}
              title="Bấm để quay lại toàn bệnh viện"
              aria-label={`${tangDangChon.tenTang} — bấm để quay lại toàn bệnh viện`}
              className="mac-btn-glass-press inline-flex h-11 md:h-9 shrink-0 items-center whitespace-nowrap rounded-full px-2.5 font-medium text-[var(--text-primary)] transition-colors [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
            >
              {tangDangChon.tenTang}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => vaoSanTang(tangDangChon.thuTu)}
              title={`Quay lại ${tangDangChon.tenTang}`}
              className="mac-btn-glass-press inline-flex h-11 md:h-9 shrink-0 items-center whitespace-nowrap rounded-full px-2.5 font-medium text-[var(--text-primary)] transition-colors [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
            >
              {tangDangChon.tenTang}
            </button>
          )}
        </>
      ) : null}

      {capXem === 'goc-phong' && khoaDangChon ? (
        <>
          <ChevronRight
            className="h-3.5 w-3.5 shrink-0 text-[var(--text-primary)] opacity-55"
            aria-hidden="true"
          />
          <span className="inline-flex h-9 min-w-0 items-center gap-1.5 px-1.5 font-medium text-[var(--text-primary)]">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-[var(--text-primary)]" aria-hidden="true" />
            <span
              title={rutGonTenKhoa(khoaDangChon.tenKhoaPhong)}
              className="min-w-0 truncate max-w-[160px] sm:max-w-[220px] lg:max-w-[260px]"
            >
              {rutGonTenKhoa(khoaDangChon.tenKhoaPhong)}
            </span>
          </span>
        </>
      ) : null}
    </nav>
  ) : null;

  return (
    <div className="space-y-2.5">
      {/* Thanh công cụ đồng bộ: Tìm kiếm nền trắng viền 1px bên trái (thu gọn thành icon 🔍 khi vào sâu & bung đẩy mượt breadcrumb), lọc khoa phòng bên phải */}
      <div className="flex items-center justify-between gap-2">
        <ThanhTimKiemThuGon3D
          value={tuKhoaTim}
          onValueChange={(nextVal) => {
            setTuKhoaTim(nextVal);
            setMoGoiYTim(true);
          }}
          onClear={() => {
            setTuKhoaTim('');
            setMoGoiYTim(false);
          }}
          expanded={moRongTimKiem3D}
          canCollapse={!oCapToanBenhVien}
          onExpandRequest={() => setMoTimKiem3D(true)}
          onCollapseRequest={() => {
            setMoTimKiem3D(false);
            setMoGoiYTim(false);
          }}
          phimTatTimKiem={dangHienThi}
          clearAriaLabel="Xóa từ khóa định vị"
          onFocus={() => setMoGoiYTim(true)}
          onBlur={() => {
            setMoGoiYTim(false);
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
            }
          }}
          placeholder="Tìm tầng, khoa phòng, máy tính, IP..."
          ariaLabel="Tìm tầng, khoa phòng hoặc máy tính để định vị trên mô hình 3D"
          breadcrumb={breadcrumbTrong}
        >
          <FloatingPopup
            open={hienGoiYTim3D}
            animated
            side="bottom"
            align="start"
            onMouseDown={(e) => e.preventDefault()}
            className="absolute left-0 right-0 top-[calc(100%+6px)] z-[var(--z-popover)] overflow-hidden p-2 sm:right-auto sm:w-[360px]"
          >
            <div className="mac-scroll-clean max-h-[346px] overflow-y-auto overscroll-contain space-y-0.5">
              {/* Nhóm 1: Tầng tòa nhà (VD: "tầng 1", "t1", "hầm") + hiển thị liền các khoa & Kiosk trên tầng */}
              {goiYTimHienThi.ketQuaTimNhanh.tang.length > 0 ? (
                <div className="mb-1.5 space-y-1">
                  <div className="px-3 pb-1 pt-1 text-[length:var(--text-caption)] font-medium tracking-tight text-[var(--text-primary)] opacity-65 select-none">
                    Tầng
                  </div>
                  {goiYTimHienThi.ketQuaTimNhanh.tang.map((item, idx) => (
                    <div
                      key={item.tang.id}
                      className="rounded-[var(--radius-field)] bg-[var(--bg-inset)] p-1"
                    >
                      <button
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => chonTangTuTimKiem(item.tang.thuTu)}
                        className="flex w-full items-center justify-between gap-2.5 rounded-[var(--radius-4)] px-2.5 py-2 text-left transition-[background-color,transform] duration-[var(--duration-item)] ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)] active:scale-[0.975] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)]"
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span className="inline-flex min-w-[34px] justify-center rounded-md bg-[var(--primary-soft)] px-1.5 py-0.5 font-mono text-[length:var(--text-caption)] font-medium text-[var(--primary)]">
                            {item.nhanNgan}
                          </span>
                          <div className="min-w-0">
                            <span className="block truncate text-[length:var(--text-body)] font-medium leading-snug text-[var(--text-primary)]">
                              {item.tang.tenTang}
                            </span>
                            <span className="mt-0.5 block truncate text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-70">
                              {item.tongDonVi > 0
                                ? `${dinhDangSo(item.tongDonVi)} khoa phòng · ${dinhDangSo(item.soMayHienThi)} máy`
                                : `${dinhDangSo(item.soMayHienThi)} máy`}
                            </span>
                          </div>
                        </div>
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
                                setMoTimKiem3D(false);
                                setTuKhoaTim('');
                                if (document.activeElement instanceof HTMLElement) {
                                  document.activeElement.blur();
                                }
                                setKhoaLoc3D('');
                                vaoGocPhong(dv.kp, dv.phongId, null, dv.tangNguon, {
                                  khoaLocOverride: '',
                                });
                              }}
                              className="inline-flex min-h-[36px] md:min-h-0 max-w-full items-center gap-1 rounded-full bg-[var(--bg-surface)] px-2.5 py-1 md:px-2 md:py-0.5 text-[length:var(--text-caption)] font-medium text-[var(--text-primary)] shadow-[var(--shadow-subtle)] transition-[background-color,transform] duration-[var(--duration-item)] ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)] active:scale-[0.97] cursor-pointer"
                            >
                              <span className="max-w-[128px] truncate">{dv.ten}</span>
                              <span className="font-mono text-[length:var(--text-caption)] font-medium tabular-nums text-[var(--text-primary)] opacity-75">
                                {dinhDangSo(dv.soMay)}
                              </span>
                            </button>
                          ))}
                          {item.tongDonVi > item.donViPreview.length ? (
                            <button
                              type="button"
                              onMouseDown={(e) => e.preventDefault()}
                              onClick={() => chonTangTuTimKiem(item.tang.thuTu)}
                              className="inline-flex min-h-[36px] md:min-h-0 items-center rounded-full px-2.5 py-1 md:px-2 md:py-0.5 text-[length:var(--text-caption)] font-medium text-[var(--text-primary)] opacity-75 transition-[background-color,transform] duration-[var(--duration-item)] ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)] active:scale-[0.97] cursor-pointer"
                            >
                              +{dinhDangSo(item.tongDonVi - item.donViPreview.length)} khoa phòng khác
                            </button>
                          ) : null}
                        </div>
                      ) : null}
                    </div>
                  ))}
                </div>
              ) : null}

              {/* Nhóm 2: Khoa / Phòng — hiển thị gọn tên tòa nhà, tầng & số máy trên 2 dòng duy nhất */}
              {goiYTimHienThi.ketQuaTimNhanh.khoa.length > 0 ? (
                <div className="mb-1.5 space-y-0.5">
                  <div className="px-3 pb-1 pt-1 text-[length:var(--text-caption)] font-medium tracking-tight text-[var(--text-primary)] opacity-65 select-none">
                    Khoa phòng
                  </div>
                  {goiYTimHienThi.ketQuaTimNhanh.khoa.map((k) => {
                    const tenToaNhaGon = k.tenToaNha
                      ? k.tenToaNha.split(/\s+[—–-]\s+/)[0]?.trim() || k.tenToaNha
                      : null;
                    return (
                      <button
                        key={k.value}
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => chonKhoaTuTimKiem(k)}
                        className="flex w-full items-center justify-between gap-2.5 rounded-[var(--radius-field)] px-3 py-2 text-left transition-[background-color,transform] duration-[var(--duration-item)] ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)] active:scale-[0.975] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)]"
                      >
                        <div className="min-w-0 flex-1">
                          <span className="flex items-baseline gap-2 min-w-0">
                            <span className="truncate text-[length:var(--text-body)] font-medium leading-snug text-[var(--text-primary)]">
                              {k.tenHienThi}
                            </span>
                            <span className="shrink-0 whitespace-nowrap text-[length:var(--text-caption)] font-medium tabular-nums text-[var(--text-primary)] opacity-70">
                              {dinhDangSo(k.tongMay)} máy
                            </span>
                          </span>
                          <span className="mt-0.5 inline-flex max-w-full items-center gap-1 truncate text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-70">
                            {tenToaNhaGon ? (
                              <>
                                <span className="truncate">{tenToaNhaGon}</span>
                                <ChevronRight
                                  className="h-3 w-3 shrink-0 text-[var(--text-primary)] opacity-70"
                                  aria-hidden="true"
                                />
                              </>
                            ) : null}
                            <span className="truncate font-medium text-[var(--text-primary)]">
                              {k.tenTangHienThi}
                            </span>
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              ) : null}

              {/* Nhóm 3: Máy tính (tinh gọn 2 dòng: tên máy + mã căn phải, tầng + đơn vị gọn) */}
              {goiYTimHienThi.tuKhoaDebounce.length >= 2 ? (
                goiYTimHienThi.isLoading ? (
                  <div className="px-3 py-2 text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-70">
                    Đang tìm...
                  </div>
                ) : goiYTimHienThi.danhSachMay.length > 0 ? (
                  <div className="space-y-0.5 pt-1">
                    <div className="px-3 pb-1 pt-0.5 text-[length:var(--text-caption)] font-medium tracking-tight text-[var(--text-primary)] opacity-65 select-none">
                      Máy tính
                    </div>
                    {goiYTimHienThi.danhSachMay.map((may) => {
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
                            : kpMay?.maKhoaPhong === 'PTCKT' &&
                                (tenLower.includes('trực đêm') ||
                                  (may.tenPhong ?? '').toLowerCase().includes('trực đêm'))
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
                          className="flex w-full items-center justify-between gap-2.5 rounded-[var(--radius-field)] px-3 py-2 text-left transition-[background-color,transform] duration-[var(--duration-item)] ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)] active:scale-[0.975] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)]"
                        >
                          <div className="min-w-0 flex-1">
                            <span className="block truncate text-[length:var(--text-body)] font-medium leading-snug text-[var(--text-primary)]">
                              {boGhiChuNgoac(may.tenMay)}
                            </span>
                            <span className="mt-0.5 flex items-center gap-1.5 truncate text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-70">
                              {nhanTangMay ? (
                                <span className="inline-flex shrink-0 rounded bg-[var(--bg-subtle)] px-1.5 py-0.5 font-mono text-[length:var(--text-caption)] leading-none font-medium text-[var(--text-primary)]">
                                  {nhanTangMay}
                                </span>
                              ) : null}
                              <span className="truncate">{tenDonViGon}</span>
                            </span>
                          </div>
                          <span className="shrink-0 whitespace-nowrap font-mono text-[length:var(--text-caption)] font-medium tabular-nums text-[var(--text-primary)] opacity-75">
                            {may.maTaiSan}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                ) : goiYTimHienThi.ketQuaTimNhanh.tang.length === 0 &&
                  goiYTimHienThi.ketQuaTimNhanh.khoa.length === 0 ? (
                  <div className="px-3 py-4 text-center text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-70">
                    Không có kết quả cho &ldquo;{goiYTimHienThi.tuKhoaDebounce}&rdquo;
                  </div>
                ) : null
              ) : goiYTimHienThi.ketQuaTimNhanh.tang.length === 0 &&
                goiYTimHienThi.ketQuaTimNhanh.khoa.length === 0 ? (
                <div className="px-3 py-4 text-center text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-70">
                  {goiYTimHienThi.tuKhoaTim.trim().length < 2
                    ? 'Nhập ít nhất 2 ký tự để tìm khoa phòng hoặc máy tính.'
                    : 'Đang tìm...'}
                </div>
              ) : null}
            </div>
          </FloatingPopup>
        </ThanhTimKiemThuGon3D>

        <div className="flex shrink-0 items-center gap-2">
          {khoaLoc3D && khoaLoc3DResolved.tenKhoaHienThi ? (
            <div className="hidden lg:inline-flex h-[32px] items-center overflow-hidden rounded-full bg-[var(--primary-soft)] text-[length:var(--text-caption)] font-medium text-[var(--primary)]">
              <button
                type="button"
                onClick={veToaNha}
                title={
                  capXem !== 'toa-nha'
                    ? phanBoLocTheoTang.length >= 2
                      ? `Xem phân bố trên ${dinhDangSo(phanBoLocTheoTang.length)} tầng`
                      : 'Quay lại mô hình toàn bệnh viện'
                    : khoaLoc3DResolved.tenKhoaHienThi
                }
                className="inline-flex h-full items-center gap-1.5 pl-3 pr-2 transition-[background-color,transform] duration-[var(--duration-fast)] ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[color-mix(in_srgb,var(--primary)_14%,transparent)] active:scale-[0.98] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--primary)]"
              >
                <span className="max-w-[160px] truncate">
                  {capXem !== 'toa-nha' && phanBoLocTheoTang.length >= 2
                    ? `${rutGonTenKhoa(khoaLoc3DResolved.tenKhoaHienThi)} · ${dinhDangSo(phanBoLocTheoTang.length)} tầng`
                    : rutGonTenKhoa(khoaLoc3DResolved.tenKhoaHienThi)}
                </span>
              </button>
              <button
                type="button"
                onClick={() => xuLyChonKhoa3D('')}
                aria-label={`Bỏ lọc ${khoaLoc3DResolved.tenKhoaHienThi}`}
                title="Bỏ lọc"
                className="inline-flex h-full w-7 items-center justify-center transition-colors [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[color-mix(in_srgb,var(--primary)_18%,transparent)] active:scale-[0.94] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--primary)]"
              >
                <X className="h-3 w-3 shrink-0" aria-hidden="true" />
              </button>
            </div>
          ) : null}

          <div className="hidden sm:block">
            <MacSelect
              size="sm"
              align="end"
              active={Boolean(khoaLoc3D)}
              ariaLabel="Lọc theo khoa phòng trên mô hình 3D"
              value={khoaLoc3D}
              onChange={xuLyChonKhoa3D}
              searchPlaceholder="Tìm khoa phòng..."
              className="sm:w-auto sm:max-w-[220px]"
              options={tuyChonKhoa3D}
            />
          </div>

          <TableFilterButton
            triggerClassName="sm:hidden"
            open={moLocKhoaMobile}
            onOpenChange={setMoLocKhoaMobile}
            activeCount={khoaLoc3D ? 1 : 0}
            onReset={() => xuLyChonKhoa3D('')}
          >
            <TableFilterField label="Khoa phòng">
              <MacSelect
                size="md"
                ariaLabel="Lọc theo khoa phòng"
                value={khoaLoc3D}
                onChange={(val) => {
                  xuLyChonKhoa3D(val);
                  setMoLocKhoaMobile(false);
                }}
                searchPlaceholder="Tìm khoa phòng..."
                className="w-full"
                options={tuyChonKhoa3D}
              />
            </TableFilterField>
          </TableFilterButton>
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
            if (!laSuKienNgoaiSanKhau3D(e.currentTarget, e.target)) {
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
          aria-label="Mô hình kiến trúc 3D bệnh viện — Kéo chuột trái để xoay 360°, cuộn chuột để phóng to hoặc thu nhỏ, kéo chuột phải để di chuyển khung hình"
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
              {capXem === 'goc-phong' && mayDangDatViTri && coTheQuanLyBoTri ? (
                <div
                  role="status"
                  aria-live="polite"
                  className="mac-hud-surface pointer-events-auto inline-flex max-w-full flex-wrap items-center gap-2 rounded-[var(--radius-12)] px-3 py-2"
                >
                  <div className="min-w-0">
                    <p className="text-[length:var(--text-caption)] font-medium text-[var(--text-primary)]">
                      Đặt vị trí máy{' '}
                      <span className="font-mono">{mayDangDatViTri.maTaiSan}</span>
                    </p>
                    <p className="truncate text-[length:var(--text-caption)] text-[var(--text-primary)]">
                      {rutGonTenQuayTrongPhong(mayDangDatViTri.tenMay)}{' '}
                      <span aria-hidden="true" className="opacity-45">
                        │
                      </span>{' '}
                      Nhấp vào sơ đồ để chọn vị trí.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={huyDatViTriMay}
                    className="inline-flex h-10 md:h-7 items-center rounded-full bg-[var(--bg-subtle)] px-3 md:px-2.5 text-[length:var(--text-caption)] font-medium text-[var(--text-primary)] transition-[background-color,transform] duration-[var(--duration-fast)] ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle-hover)] active:scale-[0.97] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
                  >
                    Hủy
                  </button>
                </div>
              ) : null}

              {capXem === 'goc-phong' && danhSachTabPhong.length > 1 && phongHieuLuc ? (
                <div
                  className={cn(
                    'pointer-events-auto max-w-full',
                    hienThanhPhai && 'xl:max-w-[calc(100%-316px)]',
                  )}
                >
                  <MacSegmentedControl
                    nhanAria="Chọn phòng trong khoa phòng"
                    giaTri={phongHieuLuc.id}
                    onChange={chonPhongTrongKhoa}
                    danhSach={danhSachTabPhong}
                    cuonNgang
                    size="sm"
                    className="mac-hud-surface"
                  />
                </div>
              ) : null}
            </div>

            {/* Góc trên phải gọn chuẩn macOS 27: Tổng thể/Tách tầng (Cấp 1) hoặc Bản vẽ (Cấp 2/3) + 1 nút Tùy chỉnh gom toàn bộ tiện ích phụ */}
            <div
              data-bv3d-drawer-open={hienThanhPhai ? 'true' : 'false'}
              className="mac-hud-shift pointer-events-auto inline-flex shrink-0 items-center gap-1.5 motion-reduce:transition-none"
            >
              {capXem === 'toa-nha' && tangNoiBatSet.size === 0 ? (
                <MacSegmentedControl
                  nhanAria="Chế độ hiển thị tòa nhà"
                  giaTri={cheDoXepTang}
                  onChange={xuLyChonCheDoXepTang}
                  danhSach={CHE_DO_HIEN_THI_TOA_NHA}
                  size="sm"
                  className="mac-hud-surface"
                />
              ) : capXem !== 'toa-nha' && banVeCadHienTai ? (
                <button
                  type="button"
                  title="Bản vẽ mặt bằng"
                  onClick={() => setMoBanVeLon(true)}
                  className="mac-btn-glass-press mac-hud-surface inline-flex h-11 md:h-9 items-center gap-1.5 rounded-full px-3.5 text-[length:var(--text-caption)] font-medium text-[var(--text-primary)] transition-[background-color,transform] duration-[var(--duration-fast)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--glass-3d-hover)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
                >
                  <MapPlan className="h-3.5 w-3.5 text-[var(--text-primary)]" aria-hidden="true" />
                  <span>Bản vẽ</span>
                </button>
              ) : null}

              <NutTuyChinhHienThi3D
                capXem={capXem}
                gocNhinDangChon={gocNhinDangChon}
                dangCheDoDiChuyen={dangCheDoDiChuyen}
                tuDongXoay360={tuDongXoay360}
                hienNhan={hienNhan}
                onDatPreset={datPresetGocNhin}
                onChonCheDoXoay={chonCheDoXoay}
                onChonCheDoDiChuyen={chonCheDoDiChuyen}
                onXoayNhanh={xoayNhanh45}
                onBatTatXoay360={batTatTuDongXoay360}
                onBatTatNhan={batTatHienNhan}
                onDatLaiGocNhin={datLaiGocNhinNhanh}
              />
            </div>
          </div>

          <LopNhanSanKhau3D
            capXem={capXem}
            hienNhan={hienNhan}
            daDoSanKhau={daDoSanKhau}
            laManHinhRong={laManHinhRong}
            mayTinhKhoaLoading={mayTinhKhoaQuery.isLoading}
            danhSachTang={danhSachTang}
            khoaNgoaiList={khoaNgoaiList}
            tangDangChon={tangDangChon}
            tangHieuLucThuTu={tangHieuLucThuTu}
            tangHoverThuTu={tangHoverThuTu}
            tangNoiBatSet={tangNoiBatSet}
            khuNgoaiHoverMa={khuNgoaiHoverMa}
            khoaHoverId={khoaHoverId}
            khoaDinhViId={khoaDinhViId}
            maKhoaLocSet={maKhoaLocSet}
            tomTatLocTheoTangMap={tomTatLocTheoTangMap}
            vungLienKetTangDangChon={vungLienKetTangDangChon}
            danhSachBan={boTriPhong3D.danhSachBan}
            banDangChonMayId={banDangChon?.may.id ?? null}
            pinElMapRef={pinElMapRef}
            onHoverTang={setTangHoverThuTu}
            onHoverKhuNgoai={setKhuNgoaiHoverMa}
            onHoverKhoa={setKhoaHoverId}
            onHoverMay={setMayHoverId}
            onChonTangCap1={chonTangTuPinCap1}
            onChonPhongTrenTang={xuLyChonPhongTrenTang}
            onChonMayTrongPhong={chonMayTrongPhong}
            onPrefetchKhoa={prefetchKhoa3D}
            onMoPopover3D={moPopover3D}
            onDatHenAnPopover3D={datHenAnPopover3D}
            onAnPopover3DNgay={anPopover3DNgay}
            taoDuLieuPopoverTang={taoDuLieuPopoverTang}
            taoDuLieuPopoverKhoa={taoDuLieuPopoverKhoa}
            taoDuLieuPopoverMay={taoDuLieuPopoverMay}
            taoMucTieuTuKhoa={taoMucTieuTuKhoa}
            taoMucTieuTuLienKet={taoMucTieuTuLienKet}
          />

          <ThanhDieuKhienCamera3D
            hienThanhPhai={hienThanhPhai}
            gocNhinDangChon={gocNhinDangChon}
            zoomLabelRef={zoomLabelRef}
            onDatPreset={datPresetGocNhin}
            onZoomIn={phongToNhanh}
            onZoomReset={datTyLe100}
            onZoomOut={thuNhoNhanh}
            onDatLaiGocNhin={datLaiGocNhinNhanh}
          />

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

        <ThanhQuanLyPhai3D
          hienThanhPhai={hienThanhPhai}
          capXem={capXem}
          huongPanelPhai={huongPanelPhai}
          hienPanelLocKhoaCap1={hienPanelLocKhoaCap1}
          khoaLoc3D={khoaLoc3D}
          tenKhoaLocHienThi={khoaLoc3DResolved.tenKhoaHienThi ?? ''}
          phanBoLocTheoTang={phanBoLocTheoTang}
          tomTatLocTheoTangMap={tomTatLocTheoTangMap}
          nhomLocTrenTangDangChon={nhomLocTrenTangDangChon}
          maKhoaLocSet={maKhoaLocSet}
          khoaLocIdSet={khoaLocIdSet}
          mayTinhLocKhoaLoading={mayTinhLocKhoaQuery.isLoading}
          danhSachTangDaoNguoc={danhSachTangDaoNguoc}
          vungLienKetTheoTangMap={vungLienKetTheoTangMap}
          vungLienKetTangDangChon={vungLienKetTangDangChon}
          khoaNgoaiList={khoaNgoaiList}
          tongMayToanVien={tongMayToanVien}
          dangDungToanVien={dangDungToanVien}
          tangDangChon={tangDangChon}
          tangDuoi={tangDuoi}
          tangTren={tangTren}
          tangThuTuChon={tangThuTuChon}
          tangHoverThuTu={hienThanhPhai ? tangHoverThuTu : null}
          khuNgoaiHoverMa={hienThanhPhai ? khuNgoaiHoverMa : null}
          khoaHoverId={hienThanhPhai ? khoaHoverId : null}
          khoaDinhViId={khoaDinhViId}
          mucTieuDinhVi={mucTieuDinhVi}
          khoaDangChon={khoaDangChon}
          laKhoaNgoaiDangChon={laKhoaNgoaiDangChon}
          phongChonId={phongChonId}
          phongHieuLuc={phongHieuLuc}
          mayTinhKhoaLoading={mayTinhKhoaQuery.isLoading}
          banDangChon={banDangChon}
          danhSachBan={boTriPhong3D.danhSachBan}
          chuaXacDinhViTri={boTriPhong3D.chuaXacDinhViTri}
          mayDangDatViTri={mayDangDatViTri}
          coTheQuanLyBoTri={coTheQuanLyBoTri}
          capNhatBoTriPending={capNhatBoTriMutation.isPending}
          datLaiBoTriPending={datLaiBoTriPhongMutation.isPending}
          soTuyChinhPhongHienTai={soTuyChinhPhongHienTai}
          khongGianThemTangHienTai={metaTangHienTai?.khongGianThem ?? KHONG_GIAN_THEM_RONG}
          danhSachTangScrollRef={danhSachTangScrollRef}
          mucTangAccordionRefs={mucTangAccordionRefs}
          accordionSetListRef={accordionTang.setListRef}
          accordionRegisterRow={accordionTang.registerRow}
          accordionRegisterBody={accordionTang.registerBody}
          onDongPanelCap1={dongPanelCap1}
          onToggleTangCap1={toggleTangCap1}
          onHoverTang={setTangHoverThuTu}
          onHoverKhuNgoai={setKhuNgoaiHoverMa}
          onHoverKhoa={setKhoaHoverId}
          onHoverMay={setMayHoverId}
          onChonKhoaLoc={xuLyChonKhoa3D}
          onVeToaNha={veToaNha}
          onVaoSanTang={vaoSanTang}
          onVaoGocPhong={vaoGocPhong}
          onChonPhongTrenTang={xuLyChonPhongTrenTang}
          onThoatCoLapPhongTrenTang={thoatCoLapPhongTrenTang}
          onNhayToiMay={nhayToiMayTuTimKiem}
          onChonMayTrongPhong={chonMayTrongPhong}
          onBatDauDatViTriMay={batDauDatViTriMay}
          onHuyDatViTriMay={huyDatViTriMay}
          onMoXacNhanBoTri={setXacNhanBoTri}
          onPrefetchKhoa={prefetchKhoa3D}
          taoMucTieuTuKhoa={taoMucTieuTuKhoa}
          taoMucTieuTuLienKet={taoMucTieuTuLienKet}
        />
      </div>

      {/* Hộp thoại phóng to bản vẽ mặt bằng gốc từng tầng */}
      <Dialog open={moBanVeLon && Boolean(banVeCadHienTai)} onOpenChange={setMoBanVeLon}>
        <DialogContent khongTruotPhai className="max-w-6xl">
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
                  alt={`Bản vẽ mặt bằng kiến trúc ${tangDangChon?.tenTang ?? ''}`}
                  width={1600}
                  height={1131}
                  className="aspect-[1600/1131] h-auto w-full min-w-[720px] rounded-[6px] object-contain"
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
            ? `Gỡ "${boGhiChuNgoac(xacNhanBoTri.tenHienThi)}" khỏi sơ đồ?`
            : xacNhanBoTri?.loai === 'luu-vi-tri'
              ? `Lưu vị trí "${boGhiChuNgoac(xacNhanBoTri.tenHienThi)}"?`
              : xacNhanBoTri?.loai === 'khoi-phuc-mac-dinh'
                ? 'Khôi phục bố trí mặc định?'
                : 'Xác nhận?'
        }
        moTa={
          xacNhanBoTri?.loai === 'go-bo'
            ? 'Máy sẽ tạm ẩn khỏi sơ đồ và không bị xóa dữ liệu.'
            : xacNhanBoTri?.loai === 'luu-vi-tri'
              ? `Đặt máy ${xacNhanBoTri.may.maTaiSan} tại vị trí vừa chọn.`
              : xacNhanBoTri?.loai === 'khoi-phuc-mac-dinh'
                ? `Đặt lại ${dinhDangSo(xacNhanBoTri.soThayDoi)} tùy chỉnh về mặc định.`
                : ''
        }
        nhanXacNhan={
          xacNhanBoTri?.loai === 'go-bo'
            ? 'Gỡ khỏi sơ đồ'
            : xacNhanBoTri?.loai === 'luu-vi-tri'
              ? 'Lưu vị trí'
              : 'Khôi phục'
        }
        bienThe={xacNhanBoTri?.loai === 'luu-vi-tri' ? 'primary' : 'destructive'}
        dangXuLy={capNhatBoTriMutation.isPending || datLaiBoTriPhongMutation.isPending}
        onConfirm={() => {
          if (!xacNhanBoTri) return;
          if (xacNhanBoTri.loai === 'go-bo') {
            goBoMayKhoiSoDo(xacNhanBoTri.may, xacNhanBoTri.viTriCu);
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
              thongBao: `Đã lưu vị trí máy ${mayDat.maTaiSan}.`,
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
});

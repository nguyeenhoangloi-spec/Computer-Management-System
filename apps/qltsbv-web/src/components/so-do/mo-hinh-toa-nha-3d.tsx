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
import { giaiMaLocKhoaVaTang, taoTuyChonLocKhoa } from '@/lib/nhom-khoa-nhieu-tang';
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
  PQLCL: 'Quản lý CL',
  PKHTH: 'Kế hoạch TH',
  PQTTB: 'Quản trị TB',
  PKHDV: 'Phát triển DV',
  PTCKT: 'Tài chính KT',
  PDD: 'Điều dưỡng',
  PCSKH: 'CSKH',
  PCNTT: 'CNTT (IT)',
  PBGD: 'Ban Giám đốc',
};

const CAMERA_MAC_DINH: Record<CapXem3D, Required<CameraKienTruc3D>> = {
  'toa-nha': { yawDeg: -17, pitchDeg: 59, zoom: 1, panX: 0, panY: 0 },
  'san-tang': { yawDeg: -26, pitchDeg: 46, zoom: 1, panX: 0, panY: 0 },
  'goc-phong': { yawDeg: 32, pitchDeg: 48, zoom: 1, panX: 0, panY: 0 },
};

const PRESET_CAMERA: Record<CapXem3D, Record<GocNhinPreset, Required<CameraKienTruc3D>>> = {
  'toa-nha': {
    '3d': { yawDeg: -17, pitchDeg: 59, zoom: 1, panX: 0, panY: 0 },
    'mat-tien': { yawDeg: -6, pitchDeg: 70, zoom: 1.06, panX: 0, panY: 8 },
    'tren-cao': { yawDeg: -28, pitchDeg: 30, zoom: 0.96, panX: 0, panY: 0 },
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

function taoDuLieuPopoverTang(tang: TangTrongMoHinh): DuLieuPopover3D {
  const meta = MO_TA_TANG_3D[tang.thuTu];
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

function taoDuLieuPopoverKhoa(khoa: KhoaTrongMoHinh, viTriKhuVuc: string): DuLieuPopover3D {
  const tenPhong = khoa.phongLamViec.map((p) => p.tenPhong);
  return {
    loai: 'khoa',
    khoaId: khoa.id,
    maKhoaPhong: khoa.maKhoaPhong,
    tenKhoaPhong: khoa.tenKhoaPhong,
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
        !window.matchMedia('(hover: hover)').matches
      ) {
        return;
      }
      huyHenAnPopover3D();
      setPopover3D((prev) => {
        if (prev && prev.dangMo && prev.data.loai === data.loai) {
          if (
            (data.loai === 'tang' && prev.data.loai === 'tang' && prev.data.thuTu === data.thuTu) ||
            (data.loai === 'khoa' && prev.data.loai === 'khoa' && prev.data.khoaId === data.khoaId) ||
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
  const velRef = useRef({ yaw: 0, pitch: 0 });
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
  } | null>(null);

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
        tenTang: meta?.tenTangChuan ?? (thuTu === 0 ? 'Tầng Hầm (B)' : `Tầng ${thuTu}`),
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
                  ? 'Tầng Hầm (B)'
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
    if (capXem !== 'toa-nha' && khoaDangChon && khoaDangChon.thuTuTang >= 0) {
      return khoaDangChon.thuTuTang;
    }
    return null;
  }, [tangThuTuChon, capXem, khoaDangChon]);

  const tangDangChon = useMemo(
    () =>
      tangHieuLucThuTu !== null
        ? danhSachTang.find((t) => t.thuTu === tangHieuLucThuTu) ?? null
        : null,
    [danhSachTang, tangHieuLucThuTu],
  );

  // Các phân khu kiến trúc nổi bật gắn thẳng vào 1 tab phòng của khoa gốc (VD: Khu Khám VIP -> KK2 / Khu Phòng VIP 1–6)
  const vungLienKetTangDangChon = useMemo(() => {
    if (!tangDangChon) return [];
    const hinh = HINH_HOC_SAN_TANG[tangDangChon.thuTu];
    if (!hinh) return [];
    const res: Array<{
      id: string;
      ma: string;
      tenHienThi: string;
      nhanNgan: string;
      khoaGoc: KhoaTrongMoHinh;
      phongGocId: string | null;
      soMay: number;
    }> = [];
    for (const [ma, vung] of Object.entries(hinh.vungKhoa)) {
      if (!vung.khoaLienKet) continue;
      const khoaGoc = tangDangChon.khoaList.find((k) => k.maKhoaPhong === vung.khoaLienKet?.maKhoa);
      if (!khoaGoc) continue;
      const kw = vung.khoaLienKet.tuKhoaPhong.toLowerCase();
      const phongGoc = khoaGoc.phongLamViec.find((p) => p.tenPhong.toLowerCase().includes(kw)) ?? null;
      res.push({
        id: `lien-ket:${ma}`,
        ma,
        tenHienThi: vung.khoaLienKet.tenHienThi,
        nhanNgan: vung.khoaLienKet.nhanNgan,
        khoaGoc,
        phongGocId: phongGoc?.id ?? null,
        soMay: phongGoc?.soMayTheoCay ?? 6,
      });
    }
    return res;
  }, [tangDangChon]);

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

  const tangNoiBatSet = useMemo(
    () => new Set(khoaLoc3DResolved.cacTangCuaKhoa.map((t) => t.thuTu)),
    [khoaLoc3DResolved.cacTangCuaKhoa],
  );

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

  // Giữ snapshot tham số mới nhất trong ref để vòng lặp rAF 60 FPS không phải đăng ký lại liên tục
  const sceneRef = useRef({
    capXem,
    stageSize,
    laCheDoToi,
    tangRenderList,
    tangHieuLucThuTu,
    tangHoverThuTu,
    tangNoiBatSet,
    khuNgoaiHoverMa,
    tangDangChon,
    khoaRenderList,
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
      // Chỉ tính toán lại vị trí DOM nhãn khi camera, kích thước, cấp xem hoặc danh sách thay đổi (không chạy lại khi chỉ hover)
      const firstKey =
        s.capXem === 'toa-nha'
          ? `t-${s.tangRenderList[0]?.thuTu ?? ''}`
          : s.capXem === 'san-tang'
            ? `k-${s.khoaRenderList[0]?.id ?? ''}`
            : '';
      const firstPin = firstKey ? pinElMapRef.current.get(firstKey) : undefined;
      const daGanViTri = !firstPin || Boolean(firstPin.style.transform);
      const layoutKey = `${s.capXem}|${width}x${height}|${cam.yawDeg.toFixed(2)}|${cam.pitchDeg.toFixed(2)}|${cam.zoom.toFixed(3)}|${(cam.panX ?? 0).toFixed(1)}|${(cam.panY ?? 0).toFixed(1)}|${explodeT.toFixed(3)}|${s.tangHieuLucThuTu ?? 'none'}|${s.tangDangChon?.thuTu ?? ''}|${s.tangRenderList.length}|${s.khoaRenderList.length}`;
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
        });
        const laMatBang2D = cam.pitchDeg < 14;
        const ngoaiKey = `ngoai-${khuNgoai.maKhoaPhong}`;
        const ngoaiBtn = pinElMapRef.current.get(ngoaiKey);
        // Đọc kích thước trước khi ghi style để tránh forced synchronous reflow trong vòng lặp 60 FPS
        const ngoaiW = ngoaiBtn?.offsetWidth || 110;
        const ngoaiH = ngoaiBtn?.offsetHeight || 26;
        const pillH = 26;

        for (const it of items) {
          const key = `t-${it.thuTu}`;
          const btn = pinElMapRef.current.get(key);
          if (btn) {
            btn.style.transform = `translate(${Math.round(calloutColumnX)}px, ${Math.round(it.pillY - pillH * 0.5)}px)`;
            btn.style.opacity = '1';
          }
          const xStart = Math.min(it.anchorX, calloutColumnX - 14);
          const elbowX = calloutColumnX - 10;
          const anDuongDan =
            laMatBang2D && s.tangHieuLucThuTu !== null && it.thuTu !== s.tangHieuLucThuTu;
          const poly = lineElMapRef.current.get(key);
          if (poly) {
            poly.setAttribute(
              'points',
              `${xStart.toFixed(1)},${it.anchorY.toFixed(1)} ${elbowX.toFixed(1)},${it.anchorY.toFixed(1)} ${calloutColumnX.toFixed(1)},${it.pillY.toFixed(1)}`,
            );
            poly.style.opacity = anDuongDan ? '0.18' : '1';
          }
          const dot = dotElMapRef.current.get(key);
          if (dot) {
            dot.setAttribute('cx', xStart.toFixed(1));
            dot.setAttribute('cy', it.anchorY.toFixed(1));
            dot.style.opacity = anDuongDan ? '0.18' : '1';
          }
        }

        // Đồng bộ nhãn & dây nối cho Khối nhà KSNK ngoài trời góc Tây-Nam gần cổng
        if (ngoaiBtn) {
          const clampedX = Math.max(8, Math.min(width - ngoaiW - 8, khuNgoai.pillX - ngoaiW * 0.5));
          ngoaiBtn.style.transform = `translate(${Math.round(clampedX)}px, ${Math.round(khuNgoai.pillY - ngoaiH * 0.5)}px)`;
          ngoaiBtn.style.opacity = '1';
        }
        const ngoaiPoly = lineElMapRef.current.get(ngoaiKey);
        if (ngoaiPoly) {
          ngoaiPoly.setAttribute(
            'points',
            `${khuNgoai.anchorX.toFixed(1)},${khuNgoai.anchorY.toFixed(1)} ${khuNgoai.pillX.toFixed(1)},${khuNgoai.pillY.toFixed(1)}`,
          );
          ngoaiPoly.style.opacity = '1';
        }
        const ngoaiDot = dotElMapRef.current.get(ngoaiKey);
        if (ngoaiDot) {
          ngoaiDot.setAttribute('cx', khuNgoai.anchorX.toFixed(1));
          ngoaiDot.setAttribute('cy', khuNgoai.anchorY.toFixed(1));
          ngoaiDot.style.opacity = '1';
        }
      } else if (s.capXem === 'san-tang' && s.tangDangChon && s.khoaRenderList.length > 0) {
        const sizeById = new Map<string, { w: number; h: number }>();
        for (const [k, el] of pinElMapRef.current.entries()) {
          if (k.startsWith('k-') && el.offsetWidth > 0) {
            sizeById.set(k, { w: el.offsetWidth, h: el.offsetHeight || 26 });
          }
        }
        const items = tinhViTriNhanKhoa2D({
          width,
          height,
          camera: cam,
          thuTuTang: s.tangDangChon.thuTu,
          khoaList: s.khoaRenderList,
          sizeById,
        });
        for (const it of items) {
          const key = `k-${it.khoaId}`;
          const btn = pinElMapRef.current.get(key);
          if (btn) {
            const cached = sizeById.get(key);
            const w = cached?.w ?? 72;
            const h = cached?.h ?? 26;
            btn.style.transform = `translate(${Math.round(it.rx - w * 0.5)}px, ${Math.round(it.ry - h * 0.5)}px)`;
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

  // Vẽ đúng 1 khung hình Canvas Retina + đồng bộ vị trí nhãn
  const veKhungHienTai = useCallback(() => {
    const s = sceneRef.current;
    const canvas = canvasRef.current;
    if (!canvas || s.stageSize.width <= 0 || s.stageSize.height <= 0 || s.tangRenderList.length === 0) {
      return;
    }
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    // Cân bằng độ sắc nét (1.25×–2×) và tốc độ dựng khung hình mượt 60 FPS
    const dpr = Math.min(Math.max(window.devicePixelRatio || 1, 1.25), 2);
    const targetW = Math.round(s.stageSize.width * dpr);
    const targetH = Math.round(s.stageSize.height * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'medium';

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
      });
      hitKhoaRef.current = kq.daGiacChieuKhoa;
      dongBoDomNhan(cam, cur.explodeT);
    } else if (s.capXem === 'goc-phong' && !s.dangTaiMay) {
      lastPinLayoutKeyRef.current = '';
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
      const maySizeMap = new Map<string, { w: number; h: number }>();
      const pinInputs = kq.viTriNhanMay.map((it) => {
        const key = `m-${it.mayId}`;
        const el = pinElMapRef.current.get(key);
        const w = el?.offsetWidth || 0;
        const h = el?.offsetHeight || 26;
        if (w > 0) maySizeMap.set(key, { w, h });
        return { ...it, w: w || undefined, h };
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
          btn.style.transform = `translate(${Math.round(it.rx - w * 0.5)}px, ${Math.round(it.ry - h)}px)`;
        }
      }
    }
  }, [dongBoDomNhan]);

  // Kích hoạt vòng lặp nội suy mượt 60 FPS có quán tính thả chuột & tự động xoay 360° (tự nghỉ 0% CPU khi đứng yên)
  const khoiChayVongLapMuot = useCallback(() => {
    if (rafIdRef.current !== null) return;
    lastFrameTsRef.current = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameTsRef.current) / 1000));
      lastFrameTsRef.current = now;

      const reducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

      const cur = currentAnimRef.current;
      const tgt = targetAnimRef.current;

      if (
        !reducedMotion &&
        !dragRef.current?.active &&
        !pinchRef.current &&
        (Math.abs(velRef.current.yaw) > 0.4 || Math.abs(velRef.current.pitch) > 0.4)
      ) {
        const decay = Math.exp(-5.8 * dt);
        tgt.yawDeg += velRef.current.yaw * dt;
        tgt.pitchDeg = clamp(tgt.pitchDeg + velRef.current.pitch * dt, PITCH_MIN, PITCH_MAX);
        velRef.current.yaw *= decay;
        velRef.current.pitch *= decay;
        if (Math.abs(velRef.current.yaw) < 0.4) velRef.current.yaw = 0;
        if (Math.abs(velRef.current.pitch) < 0.4) velRef.current.pitch = 0;
      } else if (reducedMotion) {
        velRef.current.yaw = 0;
        velRef.current.pitch = 0;
      }

      const alpha = reducedMotion ? 1 : 1 - Math.exp(-15 * dt);

      cur.yawDeg += (tgt.yawDeg - cur.yawDeg) * alpha;
      cur.pitchDeg += (tgt.pitchDeg - cur.pitchDeg) * alpha;
      cur.zoom += (tgt.zoom - cur.zoom) * alpha;
      cur.panX += (tgt.panX - cur.panX) * alpha;
      cur.panY += (tgt.panY - cur.panY) * alpha;
      cur.explodeT += (tgt.explodeT - cur.explodeT) * alpha;

      const hasInertia = Math.abs(velRef.current.yaw) > 0.4 || Math.abs(velRef.current.pitch) > 0.4;
      const maxDiff = Math.max(
        Math.abs(tgt.yawDeg - cur.yawDeg),
        Math.abs(tgt.pitchDeg - cur.pitchDeg),
        Math.abs(tgt.zoom - cur.zoom) * 40,
        Math.abs(tgt.panX - cur.panX) * 0.4,
        Math.abs(tgt.panY - cur.panY) * 0.4,
        Math.abs(tgt.explodeT - cur.explodeT) * 40,
      );

      if (!hasInertia && maxDiff < 0.02) {
        cur.yawDeg = tgt.yawDeg;
        cur.pitchDeg = tgt.pitchDeg;
        cur.zoom = tgt.zoom;
        cur.panX = tgt.panX;
        cur.panY = tgt.panY;
        cur.explodeT = tgt.explodeT;
        veKhungHienTai();
        rafIdRef.current = null;
        return;
      }

      veKhungHienTai();
      rafIdRef.current = window.requestAnimationFrame(step);
    };

    rafIdRef.current = window.requestAnimationFrame(step);
  }, [veKhungHienTai]);

  // Đặt đích camera mượt (không gọi setState liên tục)
  const datCameraDich = useCallback(
    (next: Partial<CameraKienTruc3D>, opts?: { ganNhat?: boolean; preset?: GocNhinPreset | null }) => {
      velRef.current.yaw = 0;
      velRef.current.pitch = 0;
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
      const cam = PRESET_CAMERA[sceneRef.current.capXem][preset];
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
      khuNgoaiHoverMa,
      tangDangChon,
      khoaRenderList,
      khoaHoverId,
      boTriPhong3D,
      mayChonId: banDangChon?.may.id ?? null,
      mayHoverId,
      dangTaiMay: mayTinhKhoaQuery.isLoading,
    };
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
      Math.abs(velRef.current.yaw) > 0.4 ||
      Math.abs(velRef.current.pitch) > 0.4;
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
    khuNgoaiHoverMa,
    tangDangChon,
    khoaRenderList,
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
    return () => {
      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
    };
  }, []);

  // Điều hướng 3 cấp: đặt góc nhìn chuẩn ngay + hiệu ứng tiến máy nhẹ (push-in zoom 0.93 -> 1.0) siêu mượt
  const chuyenCapCamera = useCallback(
    (capMoi: CapXem3D) => {
      velRef.current.yaw = 0;
      velRef.current.pitch = 0;
      const def = CAMERA_MAC_DINH[capMoi];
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
    chuyenCapCamera('toa-nha');
    luiVeHoacDieuHuong(router, taoUrl3D({ cap: 'toa-nha' }));
  }, [anPopover3DNgay, chuyenCapCamera, router, taoUrl3D]);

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
          chuyenCapCamera('toa-nha');
          thayTheUrlAnToan(router, taoUrl3D({ cap: 'toa-nha' }));
        }
      }
    },
    [anPopover3DNgay, capXem, chuyenCapCamera, router, taoUrl3D],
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
    (khoa: KhoaTrongMoHinh, phongId?: string | null, mayId?: string | null) => {
      anPopover3DNgay();
      if (khoa.thuTuTang >= 0) {
        setTangThuTuChon(khoa.thuTuTang);
      }
      setKhoaChonId(khoa.id);
      setPhongChonId(phongId ?? null);
      setMayChonId(mayId ?? null);
      setKhuNgoaiHoverMa(null);
      setCapXem('goc-phong');
      chuyenCapCamera('goc-phong');
      const nextUrl = taoUrl3D({
        cap: 'goc-phong',
        tang: khoa.thuTuTang >= 0 ? khoa.thuTuTang : null,
        khoa: khoa.id,
        phong: phongId ?? null,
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
      if (capXem === 'goc-phong' && khoaChonId) {
        thayTheUrlAnToan(
          router,
          taoUrl3D({
            cap: 'goc-phong',
            tang: khoaDangChon && khoaDangChon.thuTuTang >= 0 ? khoaDangChon.thuTuTang : tangThuTuChon,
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
        thayTheUrlAnToan(
          router,
          taoUrl3D({
            cap: 'goc-phong',
            tang: khoaDangChon && khoaDangChon.thuTuTang >= 0 ? khoaDangChon.thuTuTang : tangThuTuChon,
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
    const def = CAMERA_MAC_DINH[capXem];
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
  }, [capXem, huyHenAnPopover3D, khoiChayVongLapMuot]);

  const nhayToiMayTuTimKiem = useCallback(
    (may: MayTinhListItem) => {
      const khoa = tatCaKhoa.find((k) => k.id === may.khoaPhongId);
      setMoGoiYTim(false);
      setTuKhoaTim('');
      if (khoa) vaoGocPhong(khoa, may.phongLamViecId, may.id);
    },
    [tatCaKhoa, vaoGocPhong],
  );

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
            if (tg) moPopover3D(taoDuLieuPopoverTang(tg));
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
              viTriKhuVuc: `${tangDangChon.tenTang} · Cánh Phải`,
              tongMayTinh: lk.soMay,
              dangSuDung: lk.soMay,
              dangSuaChua: 0,
              huHong: 0,
              soPhong: 1,
              tomTatPhong: 'Phòng VIP 1–6 · Tiếp tân & Khu chờ VIP',
            });
          } else {
            const kp = tangDangChon.khoaList.find((k) => k.id === next);
            if (kp) {
              const slot = layViTriKhoaTrenSan3D(kp.maKhoaPhong, 0, tangDangChon.khoaList.length);
              moPopover3D(
                taoDuLieuPopoverKhoa(kp, `${tangDangChon.tenTang} · ${NHAN_KHU_VUC_DE_HIEU[slot.khuVuc]}`),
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
        if (performance.now() - d.lastTs < 90) {
          velRef.current.yaw = d.velYaw;
          velRef.current.pitch = d.velPitch;
          khoiChayVongLapMuot();
        }
        setGocNhinDangChon(targetAnimRef.current.pitchDeg < 14 ? 'bang' : null);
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
        if (tangHieuLucThuTu !== null && hit.thuTu === tangHieuLucThuTu) vaoSanTang(hit.thuTu);
        else setTangThuTuChon(hit.thuTu);
      } else if (tangThuTuChon !== null) {
        setTangThuTuChon(null);
      }
    } else if (capXem === 'san-tang' && tangDangChon) {
      const hit = timIdTaiDiem(lx, ly, hitKhoaRef.current);
      if (hit) {
        const lk = vungLienKetTangDangChon.find((v) => v.id === hit.khoaId);
        if (lk) {
          vaoGocPhong(lk.khoaGoc, lk.phongGocId);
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

  // Phím Esc toàn cục theo lớp cho Mô hình 3D (đóng gợi ý tìm -> đóng thẻ 3D -> lùi cấp phòng/tầng -> bỏ chọn tầng)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (laPhimTatBiChan(e)) return;
      if (e.key !== 'Escape' || e.ctrlKey || e.metaKey || e.altKey) return;
      if (dangNhapLieu(e.target) || coOverlayDangMo()) return;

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
        if (khoaDangChon && khoaDangChon.thuTuTang >= 0) {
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
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    anPopover3DNgay,
    capXem,
    khoaDangChon,
    moGoiYTim,
    popover3D,
    tangThuTuChon,
    vaoSanTang,
    veToaNha,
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

  const tongMayToanVien =
    danhSachTang.reduce((acc, t) => acc + t.tongMayTinh, 0) +
    khoaNgoaiList.reduce((acc, k) => acc + k.tongMayTinh, 0);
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

          <div className="relative w-full sm:w-56">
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
            onKeyDown={(e) =>
              xuLyEscOTimKiem(e, tuKhoaTim, () => {
                setTuKhoaTim('');
                setMoGoiYTim(false);
              })
            }
            placeholder="Tìm tên máy, IP..."
            aria-label="Tìm kiếm máy tính để định vị trên mô hình 3D"
            className="h-8 rounded-full pl-8 pr-7 text-xs"
          />
          {tuKhoaTim ? (
            <button
              type="button"
              aria-label="Xóa từ khóa định vị"
              onClick={() => setTuKhoaTim('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          ) : null}

          {moGoiYTim && tuKhoaDebounce.length >= 2 ? (
            <div className="mac-glass-popup absolute left-0 right-0 top-[calc(100%+6px)] z-40 max-h-72 overflow-y-auto p-1.5">
              {timKiemQuery.isLoading ? (
                <p className="px-3 py-2 text-xs text-[var(--text-muted)]">Đang tìm vị trí máy...</p>
              ) : (timKiemQuery.data?.danhSach ?? []).length === 0 ? (
                <p className="px-3 py-2 text-xs text-[var(--text-muted)]">
                  Không thấy &ldquo;{tuKhoaDebounce}&rdquo;.
                </p>
              ) : (
                (timKiemQuery.data?.danhSach ?? []).map((may) => (
                  <button
                    key={may.id}
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => nhayToiMayTuTimKiem(may)}
                    className="flex w-full items-center justify-between gap-2 rounded-[var(--radius-8)] px-2.5 py-2 text-left text-xs transition-colors hover:bg-[var(--bg-subtle)] cursor-pointer"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-[var(--text-primary)]">
                        {may.tenMay}{' '}
                        <span className="font-mono font-normal text-[var(--primary)]">
                          {may.maTaiSan}
                        </span>
                      </p>
                      <p className="truncate text-[11px] text-[var(--text-secondary)]">
                        {may.tenKhoaPhong}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full bg-[var(--primary-soft)] px-2 py-0.5 text-[10px] font-semibold text-[var(--primary)]">
                      Đi tới
                    </span>
                  </button>
                ))
              )}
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

          {/* Điều khiển nổi góc trên: chỉ hiện tab phòng (khi có nhiều phòng) và chế độ hiển thị */}
          <div
            data-bv3d-hud="true"
            className="pointer-events-none absolute inset-x-3 top-3 z-20 flex flex-wrap items-start justify-between gap-2 sm:inset-x-4 sm:top-4"
          >
            <div>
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
                          'inline-flex h-8 max-w-[190px] items-center truncate rounded-full px-3 text-xs font-medium transition-colors cursor-pointer sm:max-w-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]',
                          active
                            ? 'bg-[var(--primary-solid)] font-semibold text-white shadow-sm'
                            : 'bg-[var(--bg-surface)]/95 text-[var(--text-secondary)] shadow-md hover:text-[var(--text-primary)]',
                        )}
                      >
                        {p.tenPhong} ({p.mayTinh.length})
                      </button>
                    );
                  })}
                </div>
              ) : null}
            </div>

            {/* Góc trên phải: Tổng thể / Tách tầng (Cấp 1) hoặc Bản vẽ (Cấp 2 & 3) */}
            {capXem === 'toa-nha' ? (
              <div
                role="group"
                aria-label="Chế độ hiển thị tòa nhà"
                className="pointer-events-auto inline-flex items-center gap-1.5"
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
                className="pointer-events-auto inline-flex h-9 items-center gap-1.5 rounded-full bg-[var(--bg-surface)]/95 px-3.5 text-xs font-medium text-[var(--text-primary)] shadow-md transition-colors hover:bg-[var(--bg-surface)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
              >
                <MapPlan className="h-3.5 w-3.5 text-[var(--primary)]" />
                <span>Bản vẽ</span>
              </button>
            ) : null}
          </div>

          {/* LỚP NHÃN 1:1 CẤP 1 (10 TẦNG — CẬP NHẬT TRỰC TIẾP QUA TRANSFORM Ở 60 FPS) */}
          {capXem === 'toa-nha' ? (
            <div data-bv3d-hud="true" className="pointer-events-none absolute inset-0 z-15 overflow-hidden">
              <svg aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full">
                {danhSachTang.map((tang) => {
                  const key = `t-${tang.thuTu}`;
                  const laDangChon = tang.thuTu === tangHieuLucThuTu;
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
                        strokeWidth={laDangChon ? 1.6 : 1}
                        strokeDasharray={laDangChon ? undefined : '2 2'}
                      />
                      <circle
                        ref={(el) => {
                          if (el) dotElMapRef.current.set(key, el);
                          else dotElMapRef.current.delete(key);
                        }}
                        r={laDangChon ? 2.8 : 2}
                        fill={laDangChon || laDangHover ? 'var(--primary)' : 'var(--text-muted)'}
                      />
                    </g>
                  );
                })}
                {khoaNgoaiList.map((kp) => {
                  const key = `ngoai-${kp.maKhoaPhong}`;
                  const laHover = khuNgoaiHoverMa === kp.maKhoaPhong;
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
                        fill={laHover ? 'var(--primary)' : '#d97706'}
                      />
                    </g>
                  );
                })}
              </svg>

              {khoaNgoaiList.map((kp) => {
                const key = `ngoai-${kp.maKhoaPhong}`;
                const laHover = khuNgoaiHoverMa === kp.maKhoaPhong;
                return (
                  <button
                    key={kp.id}
                    ref={(el) => {
                      if (el) pinElMapRef.current.set(key, el);
                      else pinElMapRef.current.delete(key);
                    }}
                    type="button"
                    aria-label={`Mở góc phòng 3D ${kp.tenKhoaPhong}`}
                    onMouseEnter={() => {
                      setKhuNgoaiHoverMa(kp.maKhoaPhong);
                      moPopover3D(taoDuLieuPopoverKhoa(kp, 'Khu ngoài trời'));
                    }}
                    onMouseLeave={() => {
                      setKhuNgoaiHoverMa(null);
                      datHenAnPopover3D();
                    }}
                    onFocus={() => {
                      setKhuNgoaiHoverMa(kp.maKhoaPhong);
                      moPopover3D(taoDuLieuPopoverKhoa(kp, 'Khu ngoài trời'), true);
                    }}
                    onBlur={() => {
                      setKhuNgoaiHoverMa(null);
                      datHenAnPopover3D();
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      vaoGocPhong(kp);
                    }}
                    className={cn(
                      'pointer-events-auto absolute left-0 top-0 flex h-[26px] items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 text-xs leading-none shadow-md transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]',
                      laHover
                        ? 'z-20 bg-[var(--primary-solid)] text-white'
                        : 'z-15 bg-[var(--bg-surface)] text-[var(--text-primary)]',
                    )}
                  >
                    <span
                      className="h-1.5 w-1.5 shrink-0 rounded-full"
                      style={{
                        backgroundColor: laHover ? '#ffffff' : layMauTrangThaiDonVi(kp),
                      }}
                    />
                    <span className="font-semibold">{rutGonTenKhoa(kp.tenKhoaPhong)}</span>
                    <span
                      className={cn(
                        'inline-flex h-[18px] items-center rounded-full px-1.5 text-[11px] font-semibold tabular-nums',
                        laHover ? 'bg-white/22 text-white' : 'bg-[var(--bg-subtle)] text-[var(--text-primary)]',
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
                const laDangChon = tang.thuTu === tangHieuLucThuTu || laNoiBatKhoa;
                const laDangHover = tang.thuTu === tangHoverThuTu && !laDangChon;
                const moNheKhongKhop = tangNoiBatSet.size > 0 && !laDangChon && !laDangHover;
                const meta = MO_TA_TANG_3D[tang.thuTu];
                const coCanhBao = tang.huHong > 0 || tang.dangSuaChua > 0;
                return (
                  <button
                    key={tang.id}
                    ref={(el) => {
                      if (el) pinElMapRef.current.set(key, el);
                      else pinElMapRef.current.delete(key);
                    }}
                    type="button"
                    onMouseEnter={() => {
                      setTangHoverThuTu(tang.thuTu);
                      moPopover3D(taoDuLieuPopoverTang(tang));
                    }}
                    onMouseLeave={() => {
                      setTangHoverThuTu(null);
                      datHenAnPopover3D();
                    }}
                    onFocus={() => {
                      setTangHoverThuTu(tang.thuTu);
                      moPopover3D(taoDuLieuPopoverTang(tang), true);
                    }}
                    onBlur={() => {
                      setTangHoverThuTu(null);
                      datHenAnPopover3D();
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (tangHieuLucThuTu === tang.thuTu) vaoSanTang(tang.thuTu);
                      else setTangThuTuChon(tang.thuTu);
                    }}
                    className={cn(
                      'pointer-events-auto absolute left-0 top-0 flex h-[26px] items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 text-xs leading-none shadow-md transition-[background-color,color,opacity] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]',
                      laDangChon
                        ? 'z-20 bg-[var(--primary-solid)] text-white'
                        : laDangHover
                          ? 'z-10 bg-[var(--bg-subtle)] text-[var(--text-primary)]'
                          : 'bg-[var(--bg-surface)] text-[var(--text-primary)]',
                      moNheKhongKhop && 'opacity-55',
                    )}
                  >
                    <span className="font-bold">{meta?.nhanNgan ?? `T${tang.thuTu}`}</span>
                    {laManHinhRong ? (
                      <span
                        className={cn(
                          'max-w-[174px] truncate text-[11.5px] font-medium',
                          laDangChon ? 'text-white' : 'text-[var(--text-secondary)]',
                        )}
                      >
                        {meta?.nhanCallout ?? tang.tenTang}
                      </span>
                    ) : null}
                    <span
                      className={cn(
                        'inline-flex h-[18px] items-center gap-1 rounded-full px-1.5 text-[11px] font-semibold tabular-nums',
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
                            : tang.tongMayTinh === 0
                              ? '#94a3b8'
                              : coCanhBao
                                ? tang.huHong > 0
                                  ? '#f43f5e'
                                  : '#f59e0b'
                                : '#10b981',
                        }}
                      />
                      {tang.tongMayTinh}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : null}

          {/* LỚP NHÃN 1:1 CẤP 2 (KHOA PHÒNG — CẬP NHẬT TRỰC TIẾP QUA TRANSFORM Ở 60 FPS) */}
          {capXem === 'san-tang' && tangDangChon ? (
            <div data-bv3d-hud="true" className="pointer-events-none absolute inset-0 z-15 overflow-hidden">
              <svg aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full">
                {tangDangChon.khoaList.map((khoa) => {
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
                        strokeWidth={isHover ? 1.5 : 1}
                        strokeDasharray="2 2"
                        style={{ opacity: 0 }}
                      />
                      <circle
                        ref={(el) => {
                          if (el) dotElMapRef.current.set(key, el);
                          else dotElMapRef.current.delete(key);
                        }}
                        r={isHover ? 2.8 : 2}
                        fill={isHover ? 'var(--primary)' : 'var(--text-muted)'}
                        style={{ opacity: 0 }}
                      />
                    </g>
                  );
                })}
                {vungLienKetTangDangChon.map((lk) => {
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
                        strokeWidth={isHover ? 1.5 : 1}
                        strokeDasharray="2 2"
                        style={{ opacity: 0 }}
                      />
                      <circle
                        ref={(el) => {
                          if (el) dotElMapRef.current.set(key, el);
                          else dotElMapRef.current.delete(key);
                        }}
                        r={isHover ? 2.8 : 2}
                        fill={isHover ? 'var(--primary)' : '#d97706'}
                        style={{ opacity: 0 }}
                      />
                    </g>
                  );
                })}
              </svg>

              {tangDangChon.khoaList.map((khoa, idx) => {
                const key = `k-${khoa.id}`;
                const isHover = khoaHoverId === khoa.id;
                const coCanhBao = khoa.huHong > 0 || khoa.dangSuaChua > 0;
                const dungMaGoc = !laManHinhRong;
                const laTangDong = tangDangChon.khoaList.length >= 12;
                // Giữ nguyên nhãn cố định khi hover để không đổi chiều rộng pill, tránh xô lệch & giật bố cục (tên đầy đủ hiện ở thẻ góc trên trái)
                const nhanHien = dungMaGoc
                  ? khoa.maKhoaPhong
                  : laTangDong
                    ? (NHAN_NGAN_TANG_DONG[khoa.maKhoaPhong] ?? rutGonTenKhoa(khoa.tenKhoaPhong))
                    : rutGonTenKhoa(khoa.tenKhoaPhong);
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
                      moPopover3D(taoDuLieuPopoverKhoa(khoa, viTriKhuVuc));
                    }}
                    onMouseLeave={() => {
                      setKhoaHoverId(null);
                      datHenAnPopover3D();
                    }}
                    onFocus={() => {
                      setKhoaHoverId(khoa.id);
                      moPopover3D(taoDuLieuPopoverKhoa(khoa, viTriKhuVuc), true);
                    }}
                    onBlur={() => {
                      setKhoaHoverId(null);
                      datHenAnPopover3D();
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      vaoGocPhong(khoa);
                    }}
                    aria-label={`Mở góc phòng 3D của ${khoa.tenKhoaPhong} (${khoa.tongMayTinh} máy)`}
                    className={cn(
                      'pointer-events-auto absolute left-0 top-0 flex h-[26px] items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 text-xs font-semibold leading-none shadow-md transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]',
                      isHover
                        ? 'z-30 bg-[var(--primary-solid)] text-white'
                        : 'z-10 bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]',
                    )}
                  >
                    <span
                      className="h-1.5 w-1.5 shrink-0 rounded-full"
                      style={{
                        backgroundColor: isHover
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
                        tangDangChon.khoaList.length <= 4 ? 'max-w-[235px]' : 'max-w-[144px]',
                      )}
                    >
                      {nhanHien}
                    </span>
                    <span
                      className={cn(
                        'rounded-full px-1.5 py-0 text-[11px] font-semibold tabular-nums',
                        isHover
                          ? 'bg-white/22 text-white'
                          : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)]',
                      )}
                    >
                      {khoa.tongMayTinh}
                    </span>
                  </button>
                );
              })}

              {vungLienKetTangDangChon.map((lk) => {
                const key = `k-${lk.id}`;
                const isHover = khoaHoverId === lk.id;
                const popoverVip: DuLieuPopover3D = {
                  loai: 'khoa',
                  khoaId: lk.id,
                  khoaGocId: lk.khoaGoc.id,
                  maKhoaPhong: lk.ma,
                  tenKhoaPhong: lk.tenHienThi,
                  viTriKhuVuc: `${tangDangChon.tenTang} · Cánh Phải`,
                  tongMayTinh: lk.soMay,
                  dangSuDung: lk.soMay,
                  dangSuaChua: 0,
                  huHong: 0,
                  soPhong: 1,
                  tomTatPhong: 'Phòng VIP 1–6 · Tiếp tân & Khu chờ VIP',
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
                      moPopover3D(popoverVip);
                    }}
                    onMouseLeave={() => {
                      setKhoaHoverId(null);
                      datHenAnPopover3D();
                    }}
                    onFocus={() => {
                      setKhoaHoverId(lk.id);
                      moPopover3D(popoverVip, true);
                    }}
                    onBlur={() => {
                      setKhoaHoverId(null);
                      datHenAnPopover3D();
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      vaoGocPhong(lk.khoaGoc, lk.phongGocId);
                    }}
                    aria-label={`Mở ${lk.tenHienThi} (${lk.soMay} phòng)`}
                    className={cn(
                      'pointer-events-auto absolute left-0 top-0 flex h-[26px] items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 text-xs font-semibold leading-none shadow-md transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]',
                      isHover
                        ? 'z-30 bg-[var(--primary-solid)] text-white'
                        : 'z-15 bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]',
                    )}
                  >
                    <span
                      className="h-1.5 w-1.5 shrink-0 rounded-full"
                      style={{
                        backgroundColor: isHover ? '#ffffff' : layMauTrangThaiDonVi(lk.khoaGoc),
                      }}
                    />
                    <span className="truncate max-w-[144px]">
                      {lk.nhanNgan}
                    </span>
                    <span
                      className={cn(
                        'rounded-full px-1.5 py-0 text-[11px] font-semibold tabular-nums',
                        isHover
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
            <div data-bv3d-hud="true" className="pointer-events-none absolute inset-0 z-15 overflow-hidden">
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
              className="pointer-events-auto flex flex-nowrap items-center gap-0.5 rounded-full bg-[var(--bg-surface)]/95 p-1 shadow-md"
            >
              <button
                type="button"
                aria-pressed={gocNhinDangChon === '3d'}
                title="Góc nhìn phối cảnh 3D (1)"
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
                title="Góc nhìn chính diện mặt tiền (2)"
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
                title="Góc nhìn từ trên cao (3)"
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
                title="Góc nhìn mặt bằng 2D (4)"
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
              className="pointer-events-auto flex flex-nowrap items-center gap-0.5 rounded-full bg-[var(--bg-surface)]/95 p-1 shadow-md"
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
              title="La bàn chỉ hướng Bắc · Bấm đặt góc chuẩn 3D"
              aria-label="Đặt lại hướng nhìn chuẩn theo la bàn"
              className="pointer-events-auto inline-flex h-8 w-8 items-center justify-center rounded-full bg-[var(--bg-surface)]/95 shadow-md transition-colors hover:bg-[var(--bg-surface)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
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
              className="pointer-events-auto flex flex-col items-center rounded-full bg-[var(--bg-surface)]/95 p-1 shadow-md"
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
                className="inline-flex h-7 w-7 items-center justify-center rounded-full text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                aria-label="Đặt lại tỷ lệ 100% và căn giữa khung hình"
                title="Về tỷ lệ 100% và căn giữa"
                onClick={() => datCameraDich({ zoom: 1, panX: 0, panY: 0 })}
                className="inline-flex h-5 min-w-[34px] items-center justify-center rounded-full px-1 text-xs font-semibold tabular-nums tracking-tight text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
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
                className="inline-flex h-7 w-7 items-center justify-center rounded-full text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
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
                className="inline-flex h-7 w-7 items-center justify-center rounded-full text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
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
                vaoGocPhong(lk.khoaGoc, lk.phongGocId);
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
          {/* --- Cấp 1 (đang lọc theo 1 Khoa cụ thể / Khoa nhiều tầng): Hiển thị phân bố các tầng của khoa --- */}
          {capXem === 'toa-nha' && !tangDangChon && khoaLoc3D && khoaLoc3DResolved.cacTangCuaKhoa.length > 0 ? (
            <>
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setKhoaLoc3D('')}
                  className="inline-flex min-h-[30px] items-center gap-1 rounded-full bg-[var(--bg-control)] px-2.5 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-control-hover)] hover:text-[var(--text-primary)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
                >
                  Tất cả tầng
                </button>
                <span className="rounded-full bg-[var(--primary-soft)] px-2.5 py-0.5 text-xs font-semibold tabular-nums text-[var(--primary)]">
                  {dinhDangSo(
                    khoaLoc3DResolved.cacTangCuaKhoa.reduce((acc, t) => acc + t.tongMay, 0),
                  )}{' '}
                  máy
                </span>
              </div>

              <div>
                <h2 className="text-base font-semibold leading-snug text-[var(--text-primary)]">
                  {khoaLoc3DResolved.tenKhoaHienThi}
                </h2>
                <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                  {khoaLoc3DResolved.cacTangCuaKhoa.length > 1
                    ? `Phân bố tại ${khoaLoc3DResolved.cacTangCuaKhoa.length} tầng: ${khoaLoc3DResolved.cacTangCuaKhoa.map((t) => t.tenTang).join(', ')}`
                    : khoaLoc3DResolved.cacTangCuaKhoa[0]?.tenTang}
                </p>
              </div>

              <div className="flex-1 space-y-3 border-t border-[var(--border)] pt-2.5">
                {khoaLoc3DResolved.cacTangCuaKhoa.map((nhomTang) => (
                  <div key={nhomTang.thuTu} className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[var(--primary)]">
                        {nhomTang.tenTang}
                      </span>
                      {nhomTang.thuTu >= 0 ? (
                        <button
                          type="button"
                          onMouseEnter={() => setTangHoverThuTu(nhomTang.thuTu)}
                          onMouseLeave={() => setTangHoverThuTu(null)}
                          onClick={() => vaoSanTang(nhomTang.thuTu)}
                          className="text-xs font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--primary)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
                        >
                          Mở mặt bằng →
                        </button>
                      ) : null}
                    </div>
                    <div className="space-y-1">
                      {nhomTang.donVi.map((dv) => {
                        const kp3D = khoaTrongMoHinhById.get(dv.id);
                        return (
                          <button
                            key={dv.id}
                            type="button"
                            disabled={!kp3D}
                            onMouseEnter={() => {
                              if (nhomTang.thuTu >= 0) setTangHoverThuTu(nhomTang.thuTu);
                              else setKhuNgoaiHoverMa(dv.maKhoaPhong);
                            }}
                            onMouseLeave={() => {
                              setTangHoverThuTu(null);
                              setKhuNgoaiHoverMa(null);
                            }}
                            onClick={() => {
                              if (kp3D) vaoGocPhong(kp3D);
                            }}
                            className="flex min-h-[38px] w-full items-center justify-between gap-2 rounded-[var(--radius-8)] bg-[var(--bg-control)] px-2.5 py-1.5 text-left text-xs transition-colors hover:bg-[var(--bg-control-hover)] disabled:opacity-50 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
                          >
                            <span className="flex min-w-0 items-center gap-1.5 font-medium text-[var(--text-primary)]">
                              <span
                                className="h-1.5 w-1.5 shrink-0 rounded-full"
                                style={{ backgroundColor: layMauTrangThaiDonVi(dv) }}
                              />
                              <span className="truncate">{dv.tenKhoaPhong}</span>
                            </span>
                            <span className="shrink-0 font-mono text-xs font-semibold tabular-nums text-[var(--primary)]">
                              {dv.tongMayTinh}
                            </span>
                          </button>
                        );
                      })}
                    </div>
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
          {capXem === 'toa-nha' && !tangDangChon && !(khoaLoc3D && khoaLoc3DResolved.cacTangCuaKhoa.length > 0) ? (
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
                {danhSachTang.length} tầng ·{' '}
                <span className="tabular-nums text-[var(--text-secondary)]">
                  {dinhDangSo(dangDungToanVien)}/{dinhDangSo(tongMayToanVien)}
                </span>{' '}
                đang hoạt động
              </p>

              <div className="flex-1 space-y-1 border-t border-[var(--border)] pt-2.5">
                <p className="text-xs font-medium text-[var(--text-muted)]">
                  Chọn tầng để xem chi tiết
                </p>
                <div className="max-h-[450px] space-y-0.5 overflow-y-auto pr-0.5">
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
                        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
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
              <div className="mac-scroll-clean flex gap-1.5 overflow-x-auto pb-0.5 xl:hidden">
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
                <div className="max-h-[460px] space-y-0.5 overflow-y-auto pr-0.5">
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
                      onClick={() => vaoGocPhong(lk.khoaGoc, lk.phongGocId)}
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
                  {tangDangChon.dangSuDung === tangDangChon.tongMayTinh
                    ? `${dinhDangSo(tangDangChon.tongMayTinh)} máy`
                    : `${dinhDangSo(tangDangChon.dangSuDung)}/${dinhDangSo(tangDangChon.tongMayTinh)} máy`}
                </span>
              </div>

              <div className="max-h-[490px] space-y-1.5 overflow-y-auto pr-0.5">
                {tangDangChon.khoaList.map((kp, idx) => {
                  const slot = layViTriKhoaTrenSan3D(
                    kp.maKhoaPhong,
                    idx,
                    tangDangChon.khoaList.length,
                  );
                  const isHover = khoaHoverId === kp.id;
                  const khopLocKhoa = Boolean(khoaLocIdSet?.has(kp.id));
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
                        {kp.tongMayTinh}
                      </span>
                    </button>
                  );
                })}
                {vungLienKetTangDangChon.map((lk) => {
                  const isHover = khoaHoverId === lk.id;
                  return (
                    <button
                      key={lk.id}
                      type="button"
                      onMouseEnter={() => setKhoaHoverId(lk.id)}
                      onMouseLeave={() => setKhoaHoverId(null)}
                      onClick={() => vaoGocPhong(lk.khoaGoc, lk.phongGocId)}
                      className={cn(
                        'flex min-h-[42px] w-full items-center justify-between gap-2 rounded-[var(--radius-4)] px-3 py-2 text-left transition-colors cursor-pointer',
                        isHover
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
                          Cánh Phải
                        </p>
                      </div>
                      <span className="shrink-0 rounded-full bg-[var(--bg-surface)] px-2 py-0.5 text-xs font-semibold tabular-nums text-[var(--text-primary)]">
                        {lk.soMay}
                      </span>
                    </button>
                  );
                })}
                {(metaTangHienTai?.khongGianThem ?? []).map((kg) => (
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
                ))}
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
                    laKhoaNgoaiDangChon ? veToaNha() : vaoSanTang(khoaDangChon.thuTuTang)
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
                        : [
                            tangDangChon?.tenTang,
                            viTriKhoaHienTai ? NHAN_KHU_VUC_DE_HIEU[viTriKhoaHienTai.khuVuc] : null,
                          ]
                            .filter(Boolean)
                            .join(' · ')}
                    </p>
                    <p className="pl-5 leading-snug">
                      Ổ mạng:{' '}
                      <span className="font-mono font-semibold">{banDangChon.congLanCad}</span>
                    </p>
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

              <div className="max-h-[245px] space-y-1 overflow-y-auto border-t border-[var(--border)] pt-2 pr-0.5">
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
            <div className="max-h-[75vh] overflow-auto rounded-[var(--radius-12)] bg-white p-2">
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

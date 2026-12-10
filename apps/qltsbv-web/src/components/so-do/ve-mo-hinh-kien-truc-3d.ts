/**
 * Động cơ dựng hình kiến trúc 3D Photorealistic Architectural Cutaway chuẩn Retina (tới 3× DPI).
 * Bao phủ trọn vẹn cả 3 cấp độ không gian:
 * - Cấp 1: Toàn khối Tòa nhà 10 tầng Bệnh viện ĐH Nam Cần Thơ (Khối đế vát góc 45° + Khối tháp chữ V + Vườn mái T9)
 * - Cấp 2: Mặt cắt kiến trúc từng tầng tỷ lệ thực 100m × 58m (tường cắt lửng có bóng chân tường AO, kính rèm, hành lang, 6 thang máy, nội thất y tế)
 * - Cấp 3: Góc phòng 3D chân thực (sàn gỗ/terrazzo, vệt nắng xuyên cửa sổ, cửa bệnh viện kính quan sát, bàn máy tính & màn hình 3D)
 */

import { TRANG_THAI_TAI_SAN } from '@qltsbv/types';
import type { BanVePhongCad3D } from './ban-ve-phong-cad-3d';
import {
  THU_TU_KHU_NGOAI,
  type BanMayTinh3D,
  type KieuPhong3D,
  type NhomMauKhuVuc,
} from './bo-cuc-khong-gian-3d';
import {
  chiaNhoDoanTuong,
  DA_GIAC_KHOI_DE,
  DA_GIAC_TANG_3,
  DA_GIAC_TANG_4,
  DA_GIAC_TANG_9_NHA,
  DA_GIAC_TANG_9_VUON_MAI,
  DA_GIAC_THAP_CHU_V,
  diemTrongDaGiac,
  HINH_HOC_SAN_TANG,
  TRUC_DOC_CAD,
  TRUC_NGANG_CAD,
  type ChiTietNoiThat3D,
  type Diem2D,
  type DoanTuong3D,
  type HinhHocSanTangCad,
  type KhungThangBo,
  type VungKhoaKienTruc,
} from './kien-truc-tang-cad';

export interface CameraKienTruc3D {
  /** Góc xoay ngang tự do 360° quanh trục Z (độ) */
  yawDeg: number;
  /** Góc nghiêng cao độ (độ, 0° mặt bằng CAD -> 76° phối cảnh ngang mặt đường) */
  pitchDeg: number;
  /** Hệ số thu phóng (0.55 .. 2.8) */
  zoom: number;
  /** Dịch chuyển khung hình ngang/dọc theo pixel khi người dùng Pan */
  panX?: number;
  panY?: number;
}

export interface DiemChieu2D {
  x: number;
  y: number;
  depth: number;
}

export interface ThongSoChieu {
  width: number;
  height: number;
  centerX: number;
  centerY: number;
  scale: number;
  cosY: number;
  sinY: number;
  cosP: number;
  sinP: number;
  worldCx: number;
  worldCy: number;
  worldCz: number;
}

/** Bảng vật liệu & ánh sáng kiến trúc trung tính, trong trẻo, không ám màu neon */
interface BangMauKienTruc {
  isDark: boolean;
  stageBgCenter: string;
  stageBgMid: string;
  stageBgEdge: string;
  groundBaseTop: string;
  groundBaseRim: string;
  groundBaseSide: string;
  roadFill: string;
  roadCurb: string;
  roadDash: string;
  lawnTop: string;
  lawnShade: string;
  lawnBorder: string;
  terracePaving: string;
  slabTop: string;
  slabSelectedTop: string;
  slabGrid: string;
  slabRimLight: string;
  slabSideLight: string;
  slabSideMid: string;
  slabSideDark: string;
  corridorFill: string;
  corridorBorder: string;
  wallCapExt: string;
  wallCapInt: string;
  wallFaceSun: string;
  wallFaceMid: string;
  wallFaceShade: string;
  wallAoShadow: string;
  glassSunTop: string;
  glassSunBot: string;
  glassShadeTop: string;
  glassShadeBot: string;
  glassWarmGlow: string;
  glassGlint: string;
  glassMullion: string;
  elevatorShaft: string;
  elevatorDoor: string;
  stairBase: string;
  stairStep: string;
  voidFill: string;
  primary: string;
  primarySoft: string;
  shadowAmbient: string;
  shadowContact: string;
  bedSheet: string;
  bedPillow: string;
  bedBlanket: string;
  counterTop: string;
  counterFront: string;
  woodTop: string;
  woodSide: string;
  roomWoodFloor: string;
  roomTileFloor: string;
  roomSunlight: string;
  rackTop: string;
  rackSide: string;
  chairFill: string;
  treeFoliageSun: string;
  treeFoliageMid: string;
  treeFoliageDark: string;
  treeTrunk: string;
  zones: Record<NhomMauKhuVuc, { fill: string; fillHover: string; border: string; borderHover: string }>;
}

const MAU_SANG: BangMauKienTruc = {
  isDark: false,
  stageBgCenter: '#fcfdfd',
  stageBgMid: '#f2f6f4',
  stageBgEdge: '#e4ece9',
  groundBaseTop: '#e7eeeb',
  groundBaseRim: 'rgba(255,255,255,0.85)',
  groundBaseSide: '#c2d1cb',
  roadFill: '#c5cfcd',
  roadCurb: '#a6b5b1',
  roadDash: 'rgba(255,255,255,0.88)',
  lawnTop: '#b7dec7',
  lawnShade: '#9cc9af',
  lawnBorder: '#82b699',
  terracePaving: '#eceee9',
  slabTop: '#f9fbfa',
  slabSelectedTop: '#f0faf5',
  slabGrid: 'rgba(18, 46, 38, 0.068)',
  slabRimLight: 'rgba(255, 255, 255, 0.92)',
  slabSideLight: '#e6eeea',
  slabSideMid: '#c8d6d0',
  slabSideDark: '#a5b9b1',
  corridorFill: '#edf3f0',
  corridorBorder: 'rgba(18, 86, 62, 0.18)',
  wallCapExt: '#263530',
  wallCapInt: '#42554f',
  wallFaceSun: '#fbfdfc',
  wallFaceMid: '#dfe8e4',
  wallFaceShade: '#c0cfc8',
  wallAoShadow: 'rgba(14, 34, 28, 0.13)',
  glassSunTop: 'rgba(134, 204, 234, 0.88)',
  glassSunBot: 'rgba(82, 160, 200, 0.84)',
  glassShadeTop: 'rgba(92, 158, 192, 0.84)',
  glassShadeBot: 'rgba(48, 108, 144, 0.86)',
  glassWarmGlow: 'rgba(255, 236, 184, 0.82)',
  glassGlint: 'rgba(255, 255, 255, 0.54)',
  glassMullion: 'rgba(24, 50, 64, 0.42)',
  elevatorShaft: '#323f48',
  elevatorDoor: '#9fb0ba',
  stairBase: '#d8e2de',
  stairStep: '#90a39c',
  voidFill: '#d4dfdb',
  primary: '#0e7c52',
  primarySoft: 'rgba(14, 124, 82, 0.18)',
  shadowAmbient: 'rgba(16, 36, 30, 0.11)',
  shadowContact: 'rgba(12, 28, 24, 0.18)',
  bedSheet: '#ffffff',
  bedPillow: '#f1f5f9',
  bedBlanket: '#2b9370',
  counterTop: '#edf8f3',
  counterFront: '#157753',
  woodTop: '#dfc6a4',
  woodSide: '#b89870',
  roomWoodFloor: '#ebe1d3',
  roomTileFloor: '#f4f7f6',
  roomSunlight: 'rgba(255, 250, 230, 0.42)',
  rackTop: '#475764',
  rackSide: '#2b3640',
  chairFill: '#334155',
  treeFoliageSun: '#61b888',
  treeFoliageMid: '#3a9467',
  treeFoliageDark: '#236e4a',
  treeTrunk: '#7a5c44',
  zones: {
    'lam-sang': {
      fill: 'rgba(14, 134, 88, 0.09)',
      fillHover: 'rgba(14, 134, 88, 0.24)',
      border: 'rgba(14, 124, 82, 0.38)',
      borderHover: '#0e7c52',
    },
    'can-lam-sang': {
      fill: 'rgba(14, 126, 178, 0.09)',
      fillHover: 'rgba(14, 126, 178, 0.24)',
      border: 'rgba(14, 118, 168, 0.38)',
      borderHover: '#0369a1',
    },
    'tiep-don': {
      fill: 'rgba(13, 142, 132, 0.10)',
      fillHover: 'rgba(13, 142, 132, 0.25)',
      border: 'rgba(13, 138, 128, 0.40)',
      borderHover: '#0f766e',
    },
    'hanh-chinh': {
      fill: 'rgba(84, 92, 212, 0.08)',
      fillHover: 'rgba(84, 92, 212, 0.22)',
      border: 'rgba(84, 92, 212, 0.36)',
      borderHover: '#4338ca',
    },
    'ky-thuat': {
      fill: 'rgba(184, 112, 18, 0.09)',
      fillHover: 'rgba(184, 112, 18, 0.22)',
      border: 'rgba(168, 98, 14, 0.38)',
      borderHover: '#b45309',
    },
  },
};

const MAU_TOI: BangMauKienTruc = {
  isDark: true,
  stageBgCenter: '#182028',
  stageBgMid: '#11171d',
  stageBgEdge: '#0b0f14',
  groundBaseTop: '#161e26',
  groundBaseRim: 'rgba(255,255,255,0.12)',
  groundBaseSide: '#0c1117',
  roadFill: '#1d2630',
  roadCurb: '#2b3744',
  roadDash: 'rgba(226, 232, 240, 0.20)',
  lawnTop: '#1b3a2f',
  lawnShade: '#132b22',
  lawnBorder: '#285a47',
  terracePaving: '#222b34',
  slabTop: '#212b35',
  slabSelectedTop: '#26343d',
  slabGrid: 'rgba(255, 255, 255, 0.042)',
  slabRimLight: 'rgba(255, 255, 255, 0.18)',
  slabSideLight: '#374654',
  slabSideMid: '#283440',
  slabSideDark: '#1a232c',
  corridorFill: '#293542',
  corridorBorder: 'rgba(255, 255, 255, 0.08)',
  wallCapExt: '#9fb2c2',
  wallCapInt: '#7d92a4',
  wallFaceSun: '#40505f',
  wallFaceMid: '#2e3b47',
  wallFaceShade: '#1f2933',
  wallAoShadow: 'rgba(0, 0, 0, 0.34)',
  glassSunTop: 'rgba(92, 180, 214, 0.54)',
  glassSunBot: 'rgba(42, 116, 152, 0.60)',
  glassShadeTop: 'rgba(54, 124, 158, 0.50)',
  glassShadeBot: 'rgba(26, 72, 102, 0.62)',
  glassWarmGlow: 'rgba(252, 218, 148, 0.56)',
  glassGlint: 'rgba(216, 244, 255, 0.24)',
  glassMullion: 'rgba(10, 16, 22, 0.58)',
  elevatorShaft: '#0f161c',
  elevatorDoor: '#526778',
  stairBase: '#273440',
  stairStep: '#596e80',
  voidFill: '#10161d',
  primary: '#10b981',
  primarySoft: 'rgba(16, 185, 129, 0.24)',
  shadowAmbient: 'rgba(0, 0, 0, 0.36)',
  shadowContact: 'rgba(0, 0, 0, 0.55)',
  bedSheet: '#d5e1eb',
  bedPillow: '#eef4f8',
  bedBlanket: '#1f8a65',
  counterTop: '#244d3f',
  counterFront: '#138259',
  woodTop: '#856c53',
  woodSide: '#5b4836',
  roomWoodFloor: '#36302a',
  roomTileFloor: '#242f3a',
  roomSunlight: 'rgba(214, 238, 255, 0.11)',
  rackTop: '#46586a',
  rackSide: '#25313c',
  chairFill: '#475569',
  treeFoliageSun: '#38a675',
  treeFoliageMid: '#247f57',
  treeFoliageDark: '#16553a',
  treeTrunk: '#5e4737',
  zones: {
    'lam-sang': {
      fill: 'rgba(16, 185, 129, 0.11)',
      fillHover: 'rgba(16, 185, 129, 0.28)',
      border: 'rgba(52, 211, 153, 0.38)',
      borderHover: '#34d399',
    },
    'can-lam-sang': {
      fill: 'rgba(56, 189, 248, 0.11)',
      fillHover: 'rgba(56, 189, 248, 0.28)',
      border: 'rgba(56, 189, 248, 0.38)',
      borderHover: '#38bdf8',
    },
    'tiep-don': {
      fill: 'rgba(45, 212, 191, 0.12)',
      fillHover: 'rgba(45, 212, 191, 0.29)',
      border: 'rgba(45, 212, 191, 0.40)',
      borderHover: '#2dd4bf',
    },
    'hanh-chinh': {
      fill: 'rgba(129, 140, 248, 0.12)',
      fillHover: 'rgba(129, 140, 248, 0.28)',
      border: 'rgba(129, 140, 248, 0.38)',
      borderHover: '#818cf8',
    },
    'ky-thuat': {
      fill: 'rgba(245, 178, 42, 0.11)',
      fillHover: 'rgba(245, 178, 42, 0.26)',
      border: 'rgba(245, 178, 42, 0.38)',
      borderHover: '#fbbf24',
    },
  },
};

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

/** Nội suy màu RGB liên tục 0..1 giúp mặt đứng chuyển sáng/tối mượt mà theo góc xoay 360° thay vì nhảy nấc màu */
function mixRgb(
  r1: number,
  g1: number,
  b1: number,
  r2: number,
  g2: number,
  b2: number,
  t: number,
): string {
  const k = clamp01(t);
  return `rgb(${Math.round(r1 + (r2 - r1) * k)}, ${Math.round(g1 + (g2 - g1) * k)}, ${Math.round(b1 + (b2 - b1) * k)})`;
}

/** Nội suy màu 3 điểm (bóng trời mát -> trung tính -> nắng ấm trực tiếp) tạo chất liệu kiến trúc ngoài trời thật */
function mixRgb3(
  shadow: readonly [number, number, number],
  mid: readonly [number, number, number],
  sun: readonly [number, number, number],
  t: number,
): string {
  const k = clamp01(t);
  if (k < 0.5) {
    return mixRgb(shadow[0], shadow[1], shadow[2], mid[0], mid[1], mid[2], k * 2);
  }
  return mixRgb(mid[0], mid[1], mid[2], sun[0], sun[1], sun[2], (k - 0.5) * 2);
}

/** Băm tất định 0..1 từ tọa độ thế giới để tạo biến thể tự nhiên cho tán cây, ánh đèn đêm mà không nhấp nháy */
function hashCoord(x: number, y: number, seed = 0): number {
  const raw = Math.sin(x * 12.9898 + y * 78.233 + seed * 37.719) * 43758.5453;
  return raw - Math.floor(raw);
}

const DUONG_DAN_LOGO_BVDNC = '/brand/logo-bvdnc.png';
let logoBvdncImg: HTMLImageElement | null = null;
let logoBvdncTrangThai: 'idle' | 'loading' | 'loaded' | 'error' = 'idle';
const logoBvdncListeners = new Set<() => void>();

function khoiTaiLogoBvdnc(): void {
  if (typeof window === 'undefined' || logoBvdncTrangThai !== 'idle') return;
  logoBvdncTrangThai = 'loading';
  const img = new window.Image();
  img.decoding = 'async';
  img.onload = () => {
    logoBvdncImg = img;
    logoBvdncTrangThai = 'loaded';
    const callbacks = Array.from(logoBvdncListeners);
    logoBvdncListeners.clear();
    for (const cb of callbacks) cb();
  };
  img.onerror = () => {
    logoBvdncTrangThai = 'error';
    logoBvdncListeners.clear();
  };
  img.src = DUONG_DAN_LOGO_BVDNC;
}

function layLogoBvdncDaTai(): HTMLImageElement | null {
  if (typeof window === 'undefined') return null;
  if (logoBvdncTrangThai === 'idle') {
    khoiTaiLogoBvdnc();
  }
  return logoBvdncTrangThai === 'loaded' && logoBvdncImg && logoBvdncImg.naturalWidth > 0
    ? logoBvdncImg
    : null;
}

/** Tải trước logo chuẩn BVDNC và gọi lại khi ảnh sẵn sàng để vẽ lại Canvas 3D */
export function dangKyTaiLogoBvdnc(onReady: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  if (logoBvdncTrangThai === 'loaded' && logoBvdncImg && logoBvdncImg.naturalWidth > 0) {
    return () => {};
  }
  if (logoBvdncTrangThai !== 'error') {
    logoBvdncListeners.add(onReady);
    khoiTaiLogoBvdnc();
  }
  return () => {
    logoBvdncListeners.delete(onReady);
  };
}

export function taoThongSoChieu(params: {
  width: number;
  height: number;
  camera: CameraKienTruc3D;
  cheDo: 'toa-nha' | 'san-tang' | 'goc-phong';
  /** 0 = Khối thật, 1 = Tách tầng (nội suy mượt liên tục) */
  explodeT?: number;
  laManHinhRong?: boolean;
  thuTuTang?: number;
  roomW?: number;
  roomD?: number;
}): ThongSoChieu {
  const {
    width,
    height,
    camera,
    cheDo,
    explodeT = 0,
    laManHinhRong = true,
    thuTuTang,
    roomW,
    roomD,
  } = params;
  const yaw = (camera.yawDeg * Math.PI) / 180;
  const pitch = (camera.pitchDeg * Math.PI) / 180;

  let baseScale: number;
  let centerX = width * 0.5;
  let centerY = height * 0.52;
  let worldCx = 50;
  let worldCy = 29;
  let worldCz = 0;

  if (cheDo === 'toa-nha') {
    const laBang2D = camera.pitchDeg < 14;
    if (laManHinhRong) {
      // Tận dụng trọn bố cục rộng: chừa đúng cột nhãn 11 tầng bên phải + thanh điều khiển đáy 64px, cân tâm hình học chính xác
      const fitWTower = Math.max(220, width - 276) / 132;
      const fitWRoad = Math.max(280, width - 104) / 154.5;
      const fitH = Math.max(240, height - 86) / lerp(89, 124, explodeT);
      baseScale = Math.min(fitWTower, fitWRoad, fitH);
      const rawCenterX = laBang2D
        ? Math.max(320, width - 222) * 0.49
        : (width - 232) * 0.5 + 11.2 * baseScale;
      // Bảo vệ góc đường phía Đông-Nam không đụng cụm nút thu phóng bên phải trên khung rất hẹp
      centerX = Math.min(rawCenterX, width - 78 - 77 * baseScale);
      centerY = lerp(height * 0.5 - 22 - 1.95 * baseScale, height * 0.495, explodeT);
    } else {
      const fitW = (width * 0.86) / 146;
      const fitH = Math.max(220, height - 96) / lerp(89, 124, explodeT);
      baseScale = Math.min(fitW, fitH);
      centerX = width * 0.46;
      centerY = lerp(height * 0.47, height * 0.49, explodeT);
    }
    worldCx = 43.0;
    worldCy = 35.5;
    worldCz = lerp(10.5, 28.0, explodeT);
  } else if (cheDo === 'san-tang') {
    const laTangHam = thuTuTang === 0;
    const laTang10 = thuTuTang === 10;
    const laThapChuV = typeof thuTuTang === 'number' && thuTuTang >= 5 && !laTang10;
    const fitW = (width * 0.84) / (laTangHam || laTang10 || laThapChuV ? 94 : 108);
    const fitH = (height * 0.82) / (laTangHam ? 52 : laTang10 ? 46 : laThapChuV ? 56 : 68);
    baseScale = Math.min(fitW, fitH);
    centerX = width * 0.51;
    centerY = height * 0.54;
    worldCx = laTangHam || laTang10 || laThapChuV ? 58.1 : 50.0;
    worldCy = laTangHam ? 10.6 : laTang10 ? 24.5 : laThapChuV ? 26.5 : 29.0;
    worldCz = 1.2;
  } else {
    // Cấp 3: Khớp chính xác kích thước thực (rw × rd) theo bản vẽ CAD của từng phòng
    const rw = roomW ?? 16;
    const rd = roomD ?? 12;
    const fitW = (width * 0.84) / (rw + 5.8);
    const fitH = (height * 0.82) / (rd + 5.2);
    baseScale = Math.min(fitW, fitH);
    centerX = width * 0.5;
    centerY = height * 0.55;
    worldCx = rw * 0.5;
    worldCy = rd * 0.5;
    worldCz = 1.35;
  }

  return {
    width,
    height,
    centerX: centerX + (camera.panX ?? 0),
    centerY: centerY + (camera.panY ?? 0),
    scale: baseScale * camera.zoom,
    cosY: Math.cos(yaw),
    sinY: Math.sin(yaw),
    cosP: Math.cos(pitch),
    sinP: Math.sin(pitch),
    worldCx,
    worldCy,
    worldCz,
  };
}

/** Chiếu tọa độ thế giới 3D sang pixel 2D sắc nét (chuyển trực giao 2D chuẩn khi nhìn Bằng 0°) */
export function chieuDiem3D(x: number, y: number, z: number, p: ThongSoChieu): DiemChieu2D {
  const dx = x - p.worldCx;
  const dy = y - p.worldCy;
  const dz = z - p.worldCz;

  const rx = dx * p.cosY - dy * p.sinY;
  const ry = dx * p.sinY + dy * p.cosY;

  const sy = ry * p.cosP - dz * p.sinP;
  const depth = ry * p.sinP + dz * p.cosP;

  const perspBlend = Math.min(1, Math.max(0, p.sinP / 0.26));
  const perspRaw = 580 / Math.max(180, 580 - depth);
  const persp = 1 + (perspRaw - 1) * perspBlend;

  return {
    x: p.centerX + rx * p.scale * persp,
    y: p.centerY + sy * p.scale * persp,
    depth,
  };
}

/**
 * Tính đích zoom & pan để đưa đúng tâm vùng phòng (daGiac) vào chính giữa vùng nhìn tầng,
 * giữ nguyên hoàn toàn góc xoay & góc nghiêng (yawDeg, pitchDeg) hiện tại của mặt bằng.
 */
export function tinhCameraCanGiuaVungTrenTang(params: {
  width: number;
  height: number;
  thuTuTang: number;
  maKhoaPhong: string;
  yawDeg: number;
  pitchDeg: number;
  targetZoom?: number;
}): { zoom: number; panX: number; panY: number } | null {
  const { width, height, thuTuTang, maKhoaPhong, yawDeg, pitchDeg } = params;
  const hinh = HINH_HOC_SAN_TANG[thuTuTang];
  const vung = hinh?.vungKhoa[maKhoaPhong];
  if (!vung || vung.daGiac.length === 0 || width <= 0 || height <= 0) return null;

  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const [x, y] of vung.daGiac) {
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }
  const cx = (minX + maxX) * 0.5;
  const cy = (minY + maxY) * 0.5;

  let resolvedZoom = params.targetZoom;
  if (typeof resolvedZoom !== 'number') {
    const projUnit = taoThongSoChieu({
      width,
      height,
      camera: { yawDeg, pitchDeg, zoom: 1, panX: 0, panY: 0 },
      cheDo: 'san-tang',
      thuTuTang,
    });
    const is2D = pitchDeg < 14;
    let sMinX = Infinity;
    let sMaxX = -Infinity;
    let sMinY = Infinity;
    let sMaxY = -Infinity;
    const zVals = is2D ? [0] : [0, 2.35];
    for (const [vx, vy] of vung.daGiac) {
      for (const vz of zVals) {
        const sp = chieuDiem3D(vx, vy, vz, projUnit);
        if (sp.x < sMinX) sMinX = sp.x;
        if (sp.x > sMaxX) sMaxX = sp.x;
        if (sp.y < sMinY) sMinY = sp.y;
        if (sp.y > sMaxY) sMaxY = sp.y;
      }
    }
    const spanW = Math.max(24, sMaxX - sMinX);
    const spanH = Math.max(24, sMaxY - sMinY);
    const desiredZoom = Math.min((width * 0.34) / spanW, (height * 0.36) / spanH);
    resolvedZoom = Number(Math.max(1.22, Math.min(1.56, desiredZoom)).toFixed(2));
  }

  const projZero = taoThongSoChieu({
    width,
    height,
    camera: { yawDeg, pitchDeg, zoom: resolvedZoom, panX: 0, panY: 0 },
    cheDo: 'san-tang',
    thuTuTang,
  });
  const pt = chieuDiem3D(cx, cy, 0.85, projZero);
  return {
    zoom: resolvedZoom,
    panX: Math.round(width * 0.5 - pt.x),
    panY: Math.round(height * 0.52 - pt.y),
  };
}

/**
 * Tính tự động zoom & pan để toàn bộ phòng chi tiết nằm vừa vặn trong vùng sơ đồ với khoảng lề nhỏ gọn,
 * giữ nguyên 100% hướng mặt bằng (yawDeg, pitchDeg).
 */
export function tinhCameraVuaKhungPhong(params: {
  width: number;
  height: number;
  roomW: number;
  roomD: number;
  yawDeg: number;
  pitchDeg: number;
  minZoom?: number;
  maxZoom?: number;
}): { zoom: number; panX: number; panY: number } {
  const {
    width,
    height,
    roomW,
    roomD,
    yawDeg,
    pitchDeg,
    minZoom = 0.55,
    maxZoom = 3.4,
  } = params;
  if (width <= 0 || height <= 0) return { zoom: 1, panX: 0, panY: 0 };

  const wt = 0.42;
  const is2D = pitchDeg < 10;
  const zVals = is2D ? [0] : [-0.4, 3.35];
  const corners: Array<[number, number, number]> = [];
  for (const x of [-wt, roomW + wt]) {
    for (const y of [-wt, roomD + wt]) {
      for (const z of zVals) {
        corners.push([x, y, z]);
      }
    }
  }

  const measureAt = (zTest: number) => {
    const p = taoThongSoChieu({
      width,
      height,
      camera: { yawDeg, pitchDeg, zoom: zTest, panX: 0, panY: 0 },
      cheDo: 'goc-phong',
      roomW,
      roomD,
    });
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    for (const [x, y, z] of corners) {
      const pt = chieuDiem3D(x, y, z, p);
      if (pt.x < minX) minX = pt.x;
      if (pt.x > maxX) maxX = pt.x;
      if (pt.y < minY) minY = pt.y;
      if (pt.y > maxY) maxY = pt.y;
    }
    return { minX, maxX, minY, maxY };
  };

  const b1 = measureAt(1);
  const spanX = Math.max(10, b1.maxX - b1.minX);
  const spanY = Math.max(10, b1.maxY - b1.minY);
  const padX = Math.max(28, Math.min(56, width * 0.068));
  const padTop = Math.max(60, Math.min(76, height * 0.11));
  const padBottom = Math.max(70, Math.min(88, height * 0.135));
  const availW = Math.max(140, width - padX * 2);
  const availH = Math.max(140, height - padTop - padBottom);

  const rawZoom = Math.min(availW / spanX, availH / spanY);
  const zoom = Math.min(maxZoom, Math.max(minZoom, Number(rawZoom.toFixed(3))));
  const bFit = measureAt(zoom);
  const targetCx = padX + availW * 0.5;
  const targetCy = padTop + availH * 0.5;
  return {
    zoom,
    panX: Math.round(targetCx - (bFit.minX + bFit.maxX) * 0.5),
    panY: Math.round(targetCy - (bFit.minY + bFit.maxY) * 0.5),
  };
}

/**
 * Tính pan để đưa chính xác một máy tính trong phòng vào giữa vùng nhìn mà không đổi hướng mặt bằng.
 */
export function tinhCameraCanGiuaMay(params: {
  width: number;
  height: number;
  roomW: number;
  roomD: number;
  banX: number;
  banY: number;
  yawDeg: number;
  pitchDeg: number;
  zoom: number;
}): { panX: number; panY: number } {
  const { width, height, roomW, roomD, banX, banY, yawDeg, pitchDeg, zoom } = params;
  if (width <= 0 || height <= 0) return { panX: 0, panY: 0 };
  const projZero = taoThongSoChieu({
    width,
    height,
    camera: { yawDeg, pitchDeg, zoom, panX: 0, panY: 0 },
    cheDo: 'goc-phong',
    roomW,
    roomD,
  });
  const pt = chieuDiem3D(banX, banY, 0.78, projZero);
  return {
    panX: Math.round(width * 0.5 - pt.x),
    panY: Math.round(height * 0.48 - pt.y),
  };
}

/**
 * Quy đổi ngược tọa độ con trỏ màn hình (px) về tọa độ mặt sàn phòng (mét) tại z = 0
 * để người quản lý bấm đặt thiết bị chưa xác định vị trí chính xác trên cả 2D và 3D.
 */
export function giaiToaDoPhongTuManHinh(params: {
  screenX: number;
  screenY: number;
  width: number;
  height: number;
  camera: CameraKienTruc3D;
  roomW: number;
  roomD: number;
}): { x: number; y: number } {
  const { screenX, screenY, width, height, camera, roomW, roomD } = params;
  const proj = taoThongSoChieu({
    width,
    height,
    camera,
    cheDo: 'goc-phong',
    roomW,
    roomD,
  });
  const perspBlend = Math.min(1, Math.max(0, proj.sinP / 0.26));
  const safeCosP = Math.abs(proj.cosP) < 0.08 ? 0.08 : proj.cosP;
  const dz = -proj.worldCz;

  let x = proj.worldCx;
  let y = proj.worldCy;
  for (let iter = 0; iter < 6; iter++) {
    const dx = x - proj.worldCx;
    const dy = y - proj.worldCy;
    const ryCur = dx * proj.sinY + dy * proj.cosY;
    const depth = ryCur * proj.sinP + dz * proj.cosP;
    const perspRaw = 580 / Math.max(180, 580 - depth);
    const persp = 1 + (perspRaw - 1) * perspBlend;
    const rx = (screenX - proj.centerX) / (proj.scale * persp);
    const sy = (screenY - proj.centerY) / (proj.scale * persp);
    const ry = (sy + dz * proj.sinP) / safeCosP;
    x = proj.worldCx + rx * proj.cosY + ry * proj.sinY;
    y = proj.worldCy - rx * proj.sinY + ry * proj.cosY;
  }
  return { x, y };
}

function themTuGiacVaoPath(
  ctx: CanvasRenderingContext2D,
  p0: DiemChieu2D,
  p1: DiemChieu2D,
  p2: DiemChieu2D,
  p3: DiemChieu2D,
) {
  ctx.moveTo(p0.x, p0.y);
  ctx.lineTo(p1.x, p1.y);
  ctx.lineTo(p2.x, p2.y);
  ctx.lineTo(p3.x, p3.y);
  ctx.closePath();
}

function veDaGiac2D(
  ctx: CanvasRenderingContext2D,
  pts: DiemChieu2D[],
  fill?: string | CanvasGradient,
  stroke?: string,
  lineWidth = 1,
) {
  if (pts.length < 3) return;
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) {
    ctx.lineTo(pts[i].x, pts[i].y);
  }
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.lineJoin = 'round';
    ctx.stroke();
  }
}

/** Cường độ nắng vật lý trên mặt đứng theo vector mặt trời ngoài trời chuẩn hóa (Tây-Nam chiếu chếch sang Đông-Bắc) */
function tinhHeSoAnhSang(nx: number, ny: number): number {
  const sunX = -0.58;
  const sunY = 0.814;
  const raw = (nx * sunX + ny * sunY + 1) * 0.5;
  return Math.pow(clamp01(raw), 0.92);
}

/** Nền bầu trời khí quyển & studio kiến trúc có chiều sâu (nắng sớm trong trẻo với mây nhẹ ở Sáng, chạng vạng xanh sâu ở Tối) */
function veNenStudio(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  palette: BangMauKienTruc,
  laNgoaiThat = false,
  animTime = 0,
) {
  if (laNgoaiThat) {
    const sky = ctx.createLinearGradient(0, 0, 0, height);
    if (palette.isDark) {
      sky.addColorStop(0, '#050c17');
      sky.addColorStop(0.36, '#0b1829');
      sky.addColorStop(0.72, '#112233');
      sky.addColorStop(1, '#08111b');
    } else {
      sky.addColorStop(0, '#b5d6ef');
      sky.addColorStop(0.30, '#d8eaf6');
      sky.addColorStop(0.64, '#eff5f6');
      sky.addColorStop(0.86, '#e9f0ed');
      sky.addColorStop(1, '#dce7e3');
    }
    ctx.fillStyle = sky;
    ctx.fillRect(-2, -2, width + 4, height + 4);

    // Quầng nắng sáng ấm góc trên trái (Sáng) hoặc ánh trăng xanh dịu (Tối)
    const sunHalo = ctx.createRadialGradient(
      width * 0.24,
      height * 0.14,
      8,
      width * 0.26,
      height * 0.20,
      Math.max(width, height) * 0.68,
    );
    if (palette.isDark) {
      sunHalo.addColorStop(0, 'rgba(56, 189, 248, 0.14)');
      sunHalo.addColorStop(0.42, 'rgba(14, 116, 144, 0.05)');
      sunHalo.addColorStop(1, 'rgba(8, 16, 24, 0)');
    } else {
      sunHalo.addColorStop(0, 'rgba(255, 250, 232, 0.90)');
      sunHalo.addColorStop(0.38, 'rgba(255, 253, 246, 0.44)');
      sunHalo.addColorStop(1, 'rgba(255, 255, 255, 0)');
    }
    ctx.fillStyle = sunHalo;
    ctx.fillRect(-2, -2, width + 4, height + 4);

    if (!palette.isDark) {
      // Sắc chân trời ấm nhẹ & 3 cụm mây mỏng khí quyển trôi cực chậm khi đang trình diễn (tuyệt đối không có viền cứng)
      const drift = animTime * 3.2;
      const clouds: ReadonlyArray<{ x: number; y: number; rx: number; ry: number; a: number }> = [
        { x: ((width * 0.18 + drift) % (width + 260)) - 130, y: height * 0.15, rx: 145, ry: 36, a: 0.46 },
        { x: ((width * 0.62 + drift * 0.72) % (width + 300)) - 150, y: height * 0.11, rx: 175, ry: 42, a: 0.42 },
        { x: ((width * 0.84 + drift * 0.5) % (width + 240)) - 120, y: height * 0.22, rx: 120, ry: 28, a: 0.30 },
      ];
      for (const c of clouds) {
        const cg = ctx.createRadialGradient(c.x, c.y, 4, c.x, c.y, c.rx);
        cg.addColorStop(0, `rgba(255, 255, 255, ${c.a})`);
        cg.addColorStop(0.55, `rgba(255, 255, 255, ${(c.a * 0.42).toFixed(2)})`);
        cg.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.scale(1, c.ry / c.rx);
        ctx.translate(-c.x, -c.y);
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.arc(c.x, c.y, c.rx, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      // Sương khí quyển chân trời làm nổi rõ đường viền đỉnh tòa nhà
      const horizonHaze = ctx.createLinearGradient(0, height * 0.42, 0, height * 0.78);
      horizonHaze.addColorStop(0, 'rgba(255, 255, 255, 0)');
      horizonHaze.addColorStop(0.55, 'rgba(255, 252, 245, 0.22)');
      horizonHaze.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = horizonHaze;
      ctx.fillRect(-2, height * 0.42, width + 4, height * 0.36);
    } else {
      // Ánh chạng vạng ấm cực dịu phía chân trời + vài chấm sao mảnh ở vùng trời cao
      const duskGlow = ctx.createRadialGradient(
        width * 0.46,
        height * 0.76,
        16,
        width * 0.46,
        height * 0.76,
        Math.max(width, height) * 0.58,
      );
      duskGlow.addColorStop(0, 'rgba(251, 191, 36, 0.085)');
      duskGlow.addColorStop(0.55, 'rgba(56, 189, 248, 0.03)');
      duskGlow.addColorStop(1, 'rgba(251, 191, 36, 0)');
      ctx.fillStyle = duskGlow;
      ctx.fillRect(-2, -2, width + 4, height + 4);

      for (let i = 0; i < 16; i++) {
        const sx = hashCoord(i + 1.3, 4.7, 1) * width;
        const sy = hashCoord(i + 8.1, 2.9, 2) * height * 0.30;
        const sr = 0.42 + hashCoord(i, 9.2, 3) * 0.52;
        const sa = 0.14 + hashCoord(i, 3.7, 5) * 0.24;
        ctx.fillStyle = `rgba(226, 240, 255, ${sa.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, sr, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    return;
  }
  const grad = ctx.createRadialGradient(
    width * 0.42,
    height * 0.26,
    18,
    width * 0.5,
    height * 0.52,
    Math.max(width, height) * 0.85,
  );
  grad.addColorStop(0, palette.stageBgCenter);
  grad.addColorStop(0.56, palette.stageBgMid);
  grad.addColorStop(1, palette.stageBgEdge);
  ctx.fillStyle = grad;
  ctx.fillRect(-2, -2, width + 4, height + 4);
}

type KieuMatDungToaNha =
  | 'mac-dinh'
  | 'tuong-kem-cua-so'
  | 'cot-goc-vang'
  | 'canh-cheo-gach-do'
  | 'kinh-sanh-trung-tam'
  | 'sanh-chinh-kinh-do'
  | 'logo-dnc-t9';

/** Chiều cao kiến trúc thực từng tầng (m) khớp bản vẽ DWG (-3.200 -> +36.450) & ảnh thực tế Bệnh viện ĐH Nam Cần Thơ */
const CHIEU_CAO_THUC_TANG: Record<number, number> = {
  0: 3.4,  // Tầng Hầm (B) -3.200
  1: 4.55, // Tầng 1 Sảnh chính & Cấp cứu
  2: 4.15, // Tầng 2 Khám 2–3, VIP, Hành chính
  3: 3.95, // Tầng 3 Phẫu thuật, Sản, Dược + Sân thượng Pergola
  4: 3.55, // Tầng 4 Khối tháp chữ V
  5: 3.55, // Tầng 5
  6: 3.55, // Tầng 6
  7: 3.55, // Tầng 7
  8: 3.55, // Tầng 8
  9: 4.25, // Tầng 9 Hội trường + Logo tròn DNC
  10: 3.75, // Tầng 10 Nhà giặt & KT Thang máy
};

interface CaoDoTang3D {
  zBot: number;
  zTop: number;
  slabThick: number;
  namTrenChon: boolean;
  namTren: boolean;
}

/**
 * Tính cao độ Z đồng bộ 1:1 giữa khối 3D `veToaNha10Tang3D` và dây nhãn `tinhViTriNhanTang2D`:
 * - Ở chế độ Tổng thể (explodeT = 0): Tầng Hầm nằm gọn đúng cốt ngầm dưới mặt sân (-3.35..0) để Tầng 1 chạm đất bằng nhà xe/đảo cọ y như ảnh thật!
 * - Khi bật Tách tầng (explodeT -> 1) hoặc chọn Hầm: Tầng Hầm trồi rõ & các tầng phía trên tách đều mượt mà.
 */
function tinhCaoDoCacTangToaNha(
  danhSachTang: TangRenderInput[],
  explodeT: number,
  tangChonThuTu: number | null,
  pitchDeg: number,
): { caoDoList: CaoDoTang3D[]; topRoofZ: number; tangChonIdx: number; flatKeepAbove: number } {
  const tangChonIdx =
    tangChonThuTu === null ? -1 : danhSachTang.findIndex((t) => t.thuTu === tangChonThuTu);
  const flatKeepAbove = Math.min(1, Math.max(0, (pitchDeg - 4) / 18));
  const explodeGap = lerp(0, 3.55, explodeT);

  const caoDoList: CaoDoTang3D[] = [];
  let zCursorAbove = lerp(0.06, 6.8, explodeT);

  for (let idx = 0; idx < danhSachTang.length; idx++) {
    const tang = danhSachTang[idx];
    const hThuc = CHIEU_CAO_THUC_TANG[tang.thuTu] ?? 3.6;
    const namTrenChon = tangChonIdx >= 0 && idx > tangChonIdx && tangChonIdx < danhSachTang.length - 1;
    const namTren = explodeT < 0.5 && namTrenChon;
    const extraGap = namTrenChon ? lerp(4.8, 0, explodeT) * flatKeepAbove : 0;

    if (tang.thuTu === 0) {
      // Tầng Hầm nằm cốt ngầm khi Tổng thể, trượt lên 0.08m khi Tách tầng
      const zBot = lerp(-3.35, 0.08, explodeT);
      const slabThick = lerp(3.22, 2.7, explodeT);
      caoDoList.push({
        zBot,
        zTop: zBot + slabThick,
        slabThick,
        namTrenChon,
        namTren,
      });
    } else {
      const slabThick = lerp(hThuc - 0.14, Math.min(2.85, hThuc * 0.72), explodeT);
      const zBot = zCursorAbove + extraGap;
      caoDoList.push({
        zBot,
        zTop: zBot + slabThick,
        slabThick,
        namTrenChon,
        namTren,
      });
      zCursorAbove += lerp(hThuc, slabThick + explodeGap, explodeT);
    }
  }

  const last = caoDoList[caoDoList.length - 1];
  const topRoofZ = last ? last.zTop : 38.4;
  return { caoDoList, topRoofZ, tangChonIdx, flatKeepAbove };
}

/**
 * Định khung không gian cô lập kiểu Google Maps Indoor 3D khi lọc/tìm kiếm 1 khoa/phòng:
 * - Chỉ hiển thị các tầng mà khoa đang tìm có máy/vị trí, tách khoảng thoáng theo trục Z để nhìn trọn mọi sàn cùng lúc.
 * - Dùng chung 1:1 giữa `veToaNha10Tang3D` và `tinhViTriNhanTang2D` để dây nhãn khớp pixel tuyệt đối.
 */
function tinhKhungCoLapToaNha(params: {
  width: number;
  height: number;
  camera: CameraKienTruc3D;
  laManHinhRong: boolean;
  tangLocList: TangRenderInput[];
}): {
  proj: ThongSoChieu;
  caoDoByThuTu: Map<number, { zBot: number; zTop: number; slabThick: number }>;
  zMin: number;
  zMax: number;
} {
  const { width, height, camera, laManHinhRong, tangLocList } = params;
  const n = tangLocList.length;
  const slabThick = 1.65;
  const zStep = n <= 1 ? 0 : n === 2 ? 44 : n === 3 ? 30 : Math.max(16, Math.min(26, 72 / (n - 1)));
  const caoDoByThuTu = new Map<number, { zBot: number; zTop: number; slabThick: number }>();
  for (let i = 0; i < n; i++) {
    const zBot = i * zStep;
    caoDoByThuTu.set(tangLocList[i].thuTu, { zBot, zTop: zBot + slabThick, slabThick });
  }
  const zMin = 0;
  const zMax = n > 0 ? (n - 1) * zStep + slabThick : slabThick;
  const midZ = (zMin + zMax) * 0.5;

  const yaw = (camera.yawDeg * Math.PI) / 180;
  const pitch = (camera.pitchDeg * Math.PI) / 180;
  const availW = laManHinhRong ? Math.max(320, width - 216) : width * 0.92;
  const spanZ = Math.max(4, zMax - zMin);
  const fitW = (availW * (laManHinhRong ? 0.88 : 0.94)) / 108;
  const fitH = (height * 0.82) / (n <= 1 ? 64 : 42 + spanZ * 0.82);
  const baseScale = Math.min(fitW, fitH);
  const centerX = laManHinhRong ? availW * 0.51 : width * 0.5;
  const centerY = height * (n <= 1 ? 0.53 : 0.515);

  // Căn tâm theo khối tháp nếu tất cả tầng lọc đều thuộc T5–T10 hoặc Hầm
  const tatCaThap = n > 0 && tangLocList.every((t) => t.thuTu >= 5);
  const chiCoHam = n === 1 && tangLocList[0].thuTu === 0;
  const worldCx = tatCaThap || chiCoHam ? 58.1 : 50.0;
  const worldCy = chiCoHam ? 11.5 : tatCaThap ? 26.5 : 29.0;

  return {
    proj: {
      width,
      height,
      centerX: centerX + (camera.panX ?? 0),
      centerY: centerY + (camera.panY ?? 0),
      scale: baseScale * camera.zoom,
      cosY: Math.cos(yaw),
      sinY: Math.sin(yaw),
      cosP: Math.cos(pitch),
      sinP: Math.sin(pitch),
      worldCx,
      worldCy,
      worldCz: midZ,
    },
    caoDoByThuTu,
    zMin,
    zMax,
  };
}

/** Vẽ ghim định vị 3D kiểu Google Maps ngay tại tọa độ thực (wx, wy, wz) trên mặt sàn */
function veGhimViTriGoogleMaps(
  ctx: CanvasRenderingContext2D,
  wx: number,
  wy: number,
  wz: number,
  proj: ThongSoChieu,
  isDark: boolean,
  nhan?: string,
): { tipX: number; headTopY: number } {
  const base = chieuDiem3D(wx, wy, wz + 0.14, proj);
  const tipX = base.x;
  const tipY = base.y - 2;
  const pinR = 8.5;
  const headY = tipY - 19;

  ctx.save();
  // 1. Quầng định vị 2 vòng đồng tâm nằm trên mặt sàn (halo kiểu Google Maps)
  ctx.beginPath();
  ctx.ellipse(base.x, base.y, 16, 9.5, 0, 0, Math.PI * 2);
  ctx.fillStyle = isDark ? 'rgba(244, 63, 94, 0.22)' : 'rgba(225, 29, 72, 0.16)';
  ctx.fill();
  ctx.strokeStyle = isDark ? 'rgba(251, 113, 133, 0.65)' : 'rgba(225, 29, 72, 0.48)';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // Bóng đổ nhỏ ngay dưới mũi ghim
  ctx.beginPath();
  ctx.ellipse(base.x, base.y, 5.5, 3, 0, 0, Math.PI * 2);
  ctx.fillStyle = isDark ? 'rgba(0, 0, 0, 0.55)' : 'rgba(15, 23, 42, 0.28)';
  ctx.fill();

  // 2. Thân ghim giọt nước đỏ chuẩn Google Maps có viền trắng sắc nét
  ctx.beginPath();
  ctx.moveTo(tipX, tipY);
  ctx.bezierCurveTo(
    tipX - pinR * 1.15,
    tipY - 7,
    tipX - pinR * 1.15,
    headY - 2,
    tipX - pinR,
    headY,
  );
  ctx.arc(tipX, headY, pinR, Math.PI, 0, false);
  ctx.bezierCurveTo(
    tipX + pinR * 1.15,
    headY - 2,
    tipX + pinR * 1.15,
    tipY - 7,
    tipX,
    tipY,
  );
  ctx.closePath();
  const pinGrad = ctx.createLinearGradient(tipX, headY - pinR, tipX, tipY);
  pinGrad.addColorStop(0, '#f43f5e');
  pinGrad.addColorStop(1, '#be123c');
  ctx.fillStyle = pinGrad;
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1.75;
  ctx.stroke();

  // Tâm chấm trắng bên trong đầu ghim
  ctx.beginPath();
  ctx.arc(tipX, headY, 3.1, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();

  // 3. Nhãn tên vị trí gọn gàng ngay phía trên đầu ghim (dùng ở không gian nhiều tầng Cấp 1)
  if (nhan) {
    ctx.font = '700 10.5px Roboto, -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const textW = ctx.measureText(nhan).width;
    const pillW = textW + 14;
    const pillH = 20;
    const pillX = Math.round(tipX - pillW * 0.5);
    const pillY = Math.round(headY - pinR - pillH - 5);
    ctx.beginPath();
    ctx.roundRect(pillX, pillY, pillW, pillH, 10);
    ctx.fillStyle = isDark ? 'rgba(15, 23, 42, 0.92)' : 'rgba(255, 255, 255, 0.96)';
    ctx.fill();
    ctx.strokeStyle = isDark ? 'rgba(251, 113, 133, 0.65)' : 'rgba(225, 29, 72, 0.42)';
    ctx.lineWidth = 1.1;
    ctx.stroke();
    ctx.fillStyle = isDark ? '#f8fafc' : '#0f172a';
    ctx.fillText(nhan, Math.round(tipX), Math.round(pillY + pillH * 0.5 + 0.5));
  }
  ctx.restore();
  return { tipX, headTopY: headY - pinR };
}

/** Phân loại vật liệu mặt đứng thực tế của Bệnh viện ĐH Nam Cần Thơ theo từng tầng & cạnh đa giác */
function phanLoaiMatDungToaNha(
  thuTuTang: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
): KieuMatDungToaNha {
  if (thuTuTang <= 0) return 'mac-dinh';
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  const mx = (x1 + x2) * 0.5;
  const my = (y1 + y2) * 0.5;

  // Mặt kính vát 45° Sảnh chính Đông-Nam (Tầng 1–2): vách kính xanh lam đậm + lam đỏ nâu
  if (thuTuTang <= 2 && Math.abs(Math.abs(dx) - Math.abs(dy)) < 1.6 && len > 18) {
    return 'sanh-chinh-kinh-do';
  }
  // 2 cánh vát chéo 45° chữ V nổi bật (Tầng 4–8): ốp gạch/lam đỏ đất nung đặc trưng DNC!
  if (thuTuTang >= 4 && thuTuTang <= 8 && Math.abs(Math.abs(dx) - Math.abs(dy)) < 1.6 && len > 10) {
    return 'canh-cheo-gach-do';
  }
  // Khối kính trung tâm Trục 9–11 (Tầng 4–8) & mặt tường gắn logo tròn xanh lá trên Tầng 9
  if (Math.abs(dy) < 0.6 && len > 10 && mx > 52 && mx < 64 && my > 37) {
    if (thuTuTang >= 4 && thuTuTang <= 8) return 'kinh-sanh-trung-tam';
    if (thuTuTang === 9) return 'logo-dnc-t9';
  }
  // Các đầu hồi / cột góc vàng cát đặc trưng ở mép Tây (X1 / X4) và mép Đông (X16)
  if (Math.abs(dx) < 0.6 && (mx < 2.2 || (thuTuTang >= 4 && mx < 18.2) || mx > 98.2)) {
    return 'cot-goc-vang';
  }
  return 'tuong-kem-cua-so';
}

/** Vẽ 1 mặt đứng tường kiến trúc (nắng liên tục 360°, phản chiếu bầu trời trượt động trên kính, lam gạch đỏ có chiều sâu & bệ cửa sổ) */
function veMatDungKienTruc(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  zBot: number,
  zTop: number,
  proj: ThongSoChieu,
  palette: BangMauKienTruc,
  options: {
    coKinh?: boolean;
    laTangChon?: boolean;
    /** Độ phát sáng mượt 0..1 khi rê chuột qua tầng (nội suy từ rAF) */
    hoverGlow?: number;
    laLanCan?: boolean;
    fillOverride?: string;
    dayKhungKinh?: number;
    kieuMatDung?: KieuMatDungToaNha;
    thuTuTang?: number;
  } = {},
) {
  const b1 = chieuDiem3D(x1, y1, zBot, proj);
  const b2 = chieuDiem3D(x2, y2, zBot, proj);
  const t2 = chieuDiem3D(x2, y2, zTop, proj);
  const t1 = chieuDiem3D(x1, y1, zTop, proj);

  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const nx = dy / len;
  const ny = -dx / len;
  const light = tinhHeSoAnhSang(nx, ny);
  const glow = clamp01(Math.max(options.laTangChon ? 1 : 0, options.hoverGlow ?? 0));
  // Pha phản chiếu bầu trời trượt mượt theo góc xoay camera 360° (yaw) tạo cảm giác kính kiến trúc thật
  const skySlide = clamp01(0.5 + (proj.sinY * nx - proj.cosY * ny) * 0.44);

  if (options.laLanCan) {
    veDaGiac2D(
      ctx,
      [b1, b2, t2, t1],
      light > 0.5 ? palette.glassSunTop : palette.glassShadeTop,
      palette.slabRimLight,
      0.75,
    );
    return;
  }

  const kieu = options.kieuMatDung ?? 'mac-dinh';

  // === MẶT ĐỨNG KIẾN TRÚC THỰC TẾ BỆNH VIỆN ĐẠI HỌC NAM CẦN THƠ (CẤP 1) ===
  if (kieu !== 'mac-dinh') {
    const isDark = palette.isDark;
    // Ánh sáng liên tục 3 điểm: Bóng trời hơi mát (cool ambient) -> Kem đá vôi ban ngày -> Nắng ấm trực tiếp (tăng chiều sâu tách mặt)
    const creamTop = isDark
      ? mixRgb3([88, 96, 110], [146, 141, 130], [206, 198, 178], light)
      : mixRgb3([192, 190, 184], [234, 226, 208], [255, 250, 239], light);
    const creamBot = isDark
      ? mixRgb3([68, 76, 90], [120, 115, 104], [174, 166, 146], light)
      : mixRgb3([174, 172, 166], [216, 208, 189], [240, 232, 212], light);
    const slabBandFill = isDark
      ? mixRgb3([130, 136, 146], [176, 171, 160], [220, 214, 200], light)
      : mixRgb3([214, 212, 206], [242, 237, 226], [255, 253, 248], light);
    const goldTop = isDark
      ? mixRgb3([108, 92, 60], [150, 130, 86], [194, 168, 110], light)
      : mixRgb3([176, 152, 98], [216, 190, 124], [242, 218, 150], light);
    const goldBot = isDark
      ? mixRgb3([82, 70, 46], [116, 100, 64], [158, 136, 84], light)
      : mixRgb3([154, 132, 78], [192, 166, 102], [220, 194, 126], light);
    const brickTop = isDark
      ? mixRgb3([84, 32, 24], [124, 50, 38], [164, 68, 52], light)
      : mixRgb3([108, 38, 30], [152, 60, 46], [186, 76, 58], light);
    const brickBot = isDark
      ? mixRgb3([62, 22, 18], [94, 36, 28], [130, 50, 36], light)
      : mixRgb3([86, 30, 22], [124, 46, 34], [156, 60, 44], light);
    const winFrame = isDark ? 'rgba(226, 238, 248, 0.34)' : 'rgba(255, 255, 255, 0.82)';
    const sillColor = isDark
      ? mixRgb3([132, 136, 144], [174, 170, 160], [214, 208, 194], light)
      : mixRgb3([226, 224, 218], [246, 242, 232], [255, 254, 250], light);
    const h = zTop - zBot;
    const ux = dx / len;
    const uy = dy / len;

    // 1. Nền tường chính chuyển sắc nắng đứng mượt + ánh sáng êm khi rê chuột
    const wallGrad = ctx.createLinearGradient(t1.x, t1.y, b1.x, b1.y);
    wallGrad.addColorStop(0, kieu === 'cot-goc-vang' ? goldTop : creamTop);
    wallGrad.addColorStop(1, kieu === 'cot-goc-vang' ? goldBot : creamBot);
    veDaGiac2D(
      ctx,
      [b1, b2, t2, t1],
      wallGrad,
      isDark ? 'rgba(0,0,0,0.22)' : 'rgba(72, 62, 42, 0.14)',
      0.5,
    );

    // Dải bóng gờ sàn trên (under-cornice AO) + gờ phào chỉ sáng cạnh trên tạo chiều sâu tách tầng cực sắc nét
    if (h >= 1.6) {
      const zCornice = zTop - Math.min(0.28, h * 0.08);
      const c1 = chieuDiem3D(x1, y1, zCornice, proj);
      const c2 = chieuDiem3D(x2, y2, zCornice, proj);
      veDaGiac2D(ctx, [c1, c2, t2, t1], slabBandFill);
      ctx.beginPath();
      ctx.moveTo(c1.x, c1.y);
      ctx.lineTo(c2.x, c2.y);
      ctx.strokeStyle = isDark ? 'rgba(0, 0, 0, 0.34)' : 'rgba(54, 44, 28, 0.22)';
      ctx.lineWidth = 0.72;
      ctx.stroke();
    }

    // Đường bóng chân sàn
    ctx.beginPath();
    ctx.moveTo(b1.x, b1.y);
    ctx.lineTo(b2.x, b2.y);
    ctx.strokeStyle = isDark ? 'rgba(0, 0, 0, 0.42)' : 'rgba(56, 46, 30, 0.24)';
    ctx.lineWidth = 0.85;
    ctx.stroke();

    if (light > 0.28) {
      ctx.beginPath();
      ctx.moveTo(t1.x, t1.y);
      ctx.lineTo(t2.x, t2.y);
      ctx.strokeStyle = isDark
        ? `rgba(255, 250, 238, ${(0.18 + light * 0.24).toFixed(2)})`
        : `rgba(255, 255, 252, ${(0.55 + light * 0.4).toFixed(2)})`;
      ctx.lineWidth = 1.05;
      ctx.stroke();
    }

    // Tạo gradient kính cửa sổ phản chiếu bầu trời đứng (trên sẫm màu trời cao -> dưới phản chiếu chân trời sáng trong)
    const winSkyGrad = ctx.createLinearGradient(t1.x, t1.y, b1.x, b1.y);
    if (glow > 0.08) {
      const warmTop = isDark
        ? mixRgb(20, 48, 66, 252, 214, 118, glow * 0.85)
        : mixRgb(28, 76, 102, 255, 238, 178, glow * 0.92);
      const warmBot = isDark
        ? mixRgb(34, 78, 104, 251, 191, 92, glow * 0.78)
        : mixRgb(82, 148, 174, 254, 224, 146, glow * 0.88);
      winSkyGrad.addColorStop(0, warmTop);
      winSkyGrad.addColorStop(1, warmBot);
    } else if (isDark) {
      winSkyGrad.addColorStop(0, '#0d2232');
      winSkyGrad.addColorStop(0.58, '#173a52');
      winSkyGrad.addColorStop(1, '#23526c');
    } else {
      winSkyGrad.addColorStop(0, mixRgb(22, 56, 78, 30, 74, 102, light));
      winSkyGrad.addColorStop(0.55, mixRgb(38, 86, 114, 52, 112, 142, light));
      winSkyGrad.addColorStop(1, mixRgb(68, 122, 148, 102, 166, 192, light));
    }

    // 2. Cánh vát chéo 45° ốp gạch / lam đỏ đất nung đặc trưng (Tầng 4–8) có chiều sâu hốc trụ 3D & gờ sàn trắng kem sắc nét
    if (kieu === 'canh-cheo-gach-do' && len >= 6) {
      const cols = Math.max(5, Math.round(len / 2.55));
      const pad = 0.55;
      const span = len - pad * 2;
      const step = span / cols;
      const zBrickBot = zBot + h * 0.11;
      const zBrickTop = zTop - h * 0.11;
      const zWinBot = zBot + h * 0.21;
      const zWinTop = zBot + h * 0.79;
      const litIndices: number[] = [];

      // Dải gờ sàn ngang kem sáng ở đáy & đỉnh tầng tạo nhịp gạch đỏ 5 tầng đặc trưng y ảnh drone thật!
      veDaGiac2D(
        ctx,
        [
          b1,
          b2,
          chieuDiem3D(x2, y2, zBrickBot, proj),
          chieuDiem3D(x1, y1, zBrickBot, proj),
        ],
        slabBandFill,
      );
      veDaGiac2D(
        ctx,
        [
          chieuDiem3D(x1, y1, zBrickTop, proj),
          chieuDiem3D(x2, y2, zBrickTop, proj),
          t2,
          t1,
        ],
        slabBandFill,
      );

      // Lượt 1: Các trụ gạch đỏ đất nung thẳng đứng có chuyển sắc dọc từ đỉnh đón nắng -> chân dịu bóng
      const brickGrad = ctx.createLinearGradient(t1.x, t1.y, b1.x, b1.y);
      brickGrad.addColorStop(0, brickTop);
      brickGrad.addColorStop(1, brickBot);
      ctx.beginPath();
      for (let i = 0; i < cols; i++) {
        const s0 = pad + i * step;
        const sBrickEnd = s0 + step * 0.58;
        themTuGiacVaoPath(
          ctx,
          chieuDiem3D(x1 + ux * s0, y1 + uy * s0, zBrickBot, proj),
          chieuDiem3D(x1 + ux * sBrickEnd, y1 + uy * sBrickEnd, zBrickBot, proj),
          chieuDiem3D(x1 + ux * sBrickEnd, y1 + uy * sBrickEnd, zBrickTop, proj),
          chieuDiem3D(x1 + ux * s0, y1 + uy * s0, zBrickTop, proj),
        );
      }
      ctx.fillStyle = brickGrad;
      ctx.fill();
      ctx.strokeStyle = isDark ? 'rgba(32, 10, 6, 0.48)' : 'rgba(72, 22, 14, 0.30)';
      ctx.lineWidth = 0.48;
      ctx.lineJoin = 'round';
      ctx.stroke();

      // Vệt sáng cạnh nắng + bóng hốc bên sườn từng trụ gạch đỏ (tạo độ dày nổi khối 3D như lam gạch thật!)
      if (proj.scale >= 2.6) {
        ctx.beginPath();
        for (let i = 0; i < cols; i++) {
          const s0 = pad + i * step;
          const sRimA = s0 + step * 0.56;
          const sRimB = s0 + step * 0.63;
          themTuGiacVaoPath(
            ctx,
            chieuDiem3D(x1 + ux * sRimA, y1 + uy * sRimA, zBrickBot, proj),
            chieuDiem3D(x1 + ux * sRimB, y1 + uy * sRimB, zBrickBot, proj),
            chieuDiem3D(x1 + ux * sRimB, y1 + uy * sRimB, zBrickTop, proj),
            chieuDiem3D(x1 + ux * sRimA, y1 + uy * sRimA, zBrickTop, proj),
          );
        }
        ctx.fillStyle = isDark ? 'rgba(18, 6, 4, 0.55)' : 'rgba(68, 22, 14, 0.34)';
        ctx.fill();
      }

      // Lượt 2: Khe cửa sổ kính phản chiếu bầu trời kẹp giữa các trụ gạch đỏ
      ctx.beginPath();
      let hasDarkWin = false;
      for (let i = 0; i < cols; i++) {
        const litNight =
          isDark &&
          glow < 0.2 &&
          hashCoord(x1 + i * 1.9, zBot + i * 4.3, 7) < 0.26;
        if (litNight) {
          litIndices.push(i);
          continue;
        }
        hasDarkWin = true;
        const s0 = pad + i * step;
        const sWinStart = s0 + step * 0.63;
        const sWinEnd = s0 + step * 0.94;
        themTuGiacVaoPath(
          ctx,
          chieuDiem3D(x1 + ux * sWinStart, y1 + uy * sWinStart, zWinBot, proj),
          chieuDiem3D(x1 + ux * sWinEnd, y1 + uy * sWinEnd, zWinBot, proj),
          chieuDiem3D(x1 + ux * sWinEnd, y1 + uy * sWinEnd, zWinTop, proj),
          chieuDiem3D(x1 + ux * sWinStart, y1 + uy * sWinStart, zWinTop, proj),
        );
      }
      if (hasDarkWin) {
        ctx.fillStyle = winSkyGrad;
        ctx.fill();
        ctx.strokeStyle = winFrame;
        ctx.lineWidth = 0.45;
        ctx.stroke();
      }

      // Đố ngang trắng mảnh chia đôi khung kính khe gạch đỏ
      ctx.beginPath();
      const zWinMid = (zWinBot + zWinTop) * 0.52;
      for (let i = 0; i < cols; i++) {
        const s0 = pad + i * step;
        const pM1 = chieuDiem3D(x1 + ux * (s0 + step * 0.63), y1 + uy * (s0 + step * 0.63), zWinMid, proj);
        const pM2 = chieuDiem3D(x1 + ux * (s0 + step * 0.94), y1 + uy * (s0 + step * 0.94), zWinMid, proj);
        ctx.moveTo(pM1.x, pM1.y);
        ctx.lineTo(pM2.x, pM2.y);
      }
      ctx.strokeStyle = winFrame;
      ctx.lineWidth = 0.45;
      ctx.stroke();

      // Lượt 3 (chế độ tối): Ô sáng đèn đêm ấm áp
      if (litIndices.length > 0) {
        ctx.beginPath();
        for (const i of litIndices) {
          const s0 = pad + i * step;
          const sWinStart = s0 + step * 0.63;
          const sWinEnd = s0 + step * 0.94;
          themTuGiacVaoPath(
            ctx,
            chieuDiem3D(x1 + ux * sWinStart, y1 + uy * sWinStart, zWinBot, proj),
            chieuDiem3D(x1 + ux * sWinEnd, y1 + uy * sWinEnd, zWinBot, proj),
            chieuDiem3D(x1 + ux * sWinEnd, y1 + uy * sWinEnd, zWinTop, proj),
            chieuDiem3D(x1 + ux * sWinStart, y1 + uy * sWinStart, zWinTop, proj),
          );
        }
        ctx.fillStyle = 'rgba(254, 224, 158, 0.62)';
        ctx.fill();
        ctx.strokeStyle = winFrame;
        ctx.lineWidth = 0.45;
        ctx.stroke();
      }
      return;
    }

    // 3. Khối sảnh kính xanh ngọc lam trung tâm (Trục 9–11, Tầng 4–8) với phản chiếu bầu trời trượt động khi xoay 360°!
    if (kieu === 'kinh-sanh-trung-tam') {
      const bandW = Math.min(1.8, len * 0.145);
      const blueBandFill = isDark
        ? mixRgb(38, 86, 130, 68, 134, 192, light)
        : mixRgb(72, 132, 186, 114, 174, 224, light);
      // 2 dải trụ xanh dương kẹp 2 mép khối kính trung tâm T4–T8
      ctx.beginPath();
      themTuGiacVaoPath(
        ctx,
        chieuDiem3D(x1 + ux * 0.12, y1 + uy * 0.12, zBot, proj),
        chieuDiem3D(x1 + ux * bandW, y1 + uy * bandW, zBot, proj),
        chieuDiem3D(x1 + ux * bandW, y1 + uy * bandW, zTop, proj),
        chieuDiem3D(x1 + ux * 0.12, y1 + uy * 0.12, zTop, proj),
      );
      themTuGiacVaoPath(
        ctx,
        chieuDiem3D(x2 - ux * bandW, y2 - uy * bandW, zBot, proj),
        chieuDiem3D(x2 - ux * 0.12, y2 - uy * 0.12, zBot, proj),
        chieuDiem3D(x2 - ux * 0.12, y2 - uy * 0.12, zTop, proj),
        chieuDiem3D(x2 - ux * bandW, y2 - uy * bandW, zTop, proj),
      );
      ctx.fillStyle = blueBandFill;
      ctx.fill();

      const pad = bandW + 0.32;
      const gx1 = x1 + ux * pad;
      const gy1 = y1 + uy * pad;
      const gx2 = x2 - ux * pad;
      const gy2 = y2 - uy * pad;
      const gb1 = chieuDiem3D(gx1, gy1, zBot + h * 0.11, proj);
      const gb2 = chieuDiem3D(gx2, gy2, zBot + h * 0.11, proj);
      const gt2 = chieuDiem3D(gx2, gy2, zTop - h * 0.12, proj);
      const gt1 = chieuDiem3D(gx1, gy1, zTop - h * 0.12, proj);
      const grad = ctx.createLinearGradient(gt1.x, gt1.y, gb1.x, gb1.y);
      if (glow > 0.1) {
        grad.addColorStop(0, isDark ? mixRgb(56, 144, 168, 253, 211, 114, glow * 0.85) : mixRgb(118, 212, 232, 255, 242, 195, glow * 0.92));
        grad.addColorStop(0.55, isDark ? mixRgb(34, 108, 130, 245, 194, 102, glow * 0.72) : mixRgb(66, 166, 188, 255, 232, 166, glow * 0.85));
        grad.addColorStop(1, isDark ? mixRgb(20, 66, 82, 218, 162, 74, glow * 0.65) : mixRgb(36, 106, 128, 244, 212, 136, glow * 0.82));
      } else {
        grad.addColorStop(0, isDark ? '#3e9cb5' : '#8fdbf0');
        grad.addColorStop(0.36, isDark ? '#28778f' : '#4eb2c9');
        grad.addColorStop(0.76, isDark ? '#184b5e' : '#266d85');
        grad.addColorStop(1, isDark ? '#205d72' : '#3d8fa6');
      }
      veDaGiac2D(ctx, [gb1, gb2, gt2, gt1], grad, winFrame, 0.72);

      // 2 dải phản xạ bầu trời & mây trượt mượt theo góc xoay 360° (skySlide) trên kính rèm trung tâm!
      const s1a = clamp01(skySlide * 0.56);
      const s1b = clamp01(s1a + 0.24);
      const s1c = clamp01(s1a - 0.14);
      const s1d = clamp01(s1b - 0.14);
      veDaGiac2D(
        ctx,
        [
          { x: lerp(gt1.x, gt2.x, s1a), y: lerp(gt1.y, gt2.y, s1a), depth: 0 },
          { x: lerp(gt1.x, gt2.x, s1b), y: lerp(gt1.y, gt2.y, s1b), depth: 0 },
          { x: lerp(gb1.x, gb2.x, s1d), y: lerp(gb1.y, gb2.y, s1d), depth: 0 },
          { x: lerp(gb1.x, gb2.x, s1c), y: lerp(gb1.y, gb2.y, s1c), depth: 0 },
        ],
        isDark ? 'rgba(210, 245, 255, 0.19)' : 'rgba(255, 255, 255, 0.36)',
      );
      const s2a = clamp01(s1b + 0.14);
      const s2b = clamp01(s2a + 0.11);
      veDaGiac2D(
        ctx,
        [
          { x: lerp(gt1.x, gt2.x, s2a), y: lerp(gt1.y, gt2.y, s2a), depth: 0 },
          { x: lerp(gt1.x, gt2.x, s2b), y: lerp(gt1.y, gt2.y, s2b), depth: 0 },
          { x: lerp(gb1.x, gb2.x, clamp01(s2b - 0.12)), y: lerp(gb1.y, gb2.y, clamp01(s2b - 0.12)), depth: 0 },
          { x: lerp(gb1.x, gb2.x, clamp01(s2a - 0.12)), y: lerp(gb1.y, gb2.y, clamp01(s2a - 0.12)), depth: 0 },
        ],
        isDark ? 'rgba(186, 238, 255, 0.11)' : 'rgba(255, 255, 255, 0.22)',
      );

      // Hệ đố nhôm trắng mảnh (4 khoang đứng + thanh ngang giữa tầng)
      ctx.beginPath();
      for (const f of [0.25, 0.5, 0.75]) {
        const mx = lerp(gx1, gx2, f);
        const my = lerp(gy1, gy2, f);
        const mb = chieuDiem3D(mx, my, zBot + h * 0.11, proj);
        const mt = chieuDiem3D(mx, my, zTop - h * 0.12, proj);
        ctx.moveTo(mb.x, mb.y);
        ctx.lineTo(mt.x, mt.y);
      }
      const tr1 = chieuDiem3D(gx1, gy1, zBot + h * 0.52, proj);
      const tr2 = chieuDiem3D(gx2, gy2, zBot + h * 0.52, proj);
      ctx.moveTo(tr1.x, tr1.y);
      ctx.lineTo(tr2.x, tr2.y);
      ctx.strokeStyle = isDark ? 'rgba(216, 238, 248, 0.48)' : 'rgba(255, 255, 255, 0.82)';
      ctx.lineWidth = 0.75;
      ctx.stroke();
      return;
    }

    // 4. Tường trán Tầng 9 trung tâm gắn Logo chuẩn Bệnh viện ĐH Nam Cần Thơ + dải viền xanh da trời
    if (kieu === 'logo-dnc-t9') {
      const bandW = Math.min(1.65, len * 0.13);
      const topBlue = isDark
        ? mixRgb(38, 86, 130, 68, 134, 192, light)
        : mixRgb(72, 132, 186, 114, 174, 224, light);
      veDaGiac2D(
        ctx,
        [
          chieuDiem3D(x1 + ux * 0.12, y1 + uy * 0.12, zBot, proj),
          chieuDiem3D(x1 + ux * bandW, y1 + uy * bandW, zBot, proj),
          chieuDiem3D(x1 + ux * bandW, y1 + uy * bandW, zTop, proj),
          chieuDiem3D(x1 + ux * 0.12, y1 + uy * 0.12, zTop, proj),
        ],
        topBlue,
      );
      veDaGiac2D(
        ctx,
        [
          chieuDiem3D(x2 - ux * bandW, y2 - uy * bandW, zBot, proj),
          chieuDiem3D(x2 - ux * 0.12, y2 - uy * 0.12, zBot, proj),
          chieuDiem3D(x2 - ux * 0.12, y2 - uy * 0.12, zTop, proj),
          chieuDiem3D(x2 - ux * bandW, y2 - uy * bandW, zTop, proj),
        ],
        topBlue,
      );
      const cx = (x1 + x2) * 0.5;
      const cy = (y1 + y2) * 0.5;
      const cz = zBot + h * 0.52;
      const rWorld = Math.min(1.56, h * 0.41, Math.max(0.8, (len - bandW * 2) * 0.42));
      const rightX = -ux;
      const rightY = -uy;
      const cpt = chieuDiem3D(cx, cy, cz, proj);
      const pRight = chieuDiem3D(cx + rightX * rWorld, cy + rightY * rWorld, cz, proj);
      const pDown = chieuDiem3D(cx, cy, cz - rWorld, proj);
      const uVx = pRight.x - cpt.x;
      const uVy = pRight.y - cpt.y;
      const vVx = pDown.x - cpt.x;
      const vVy = pDown.y - cpt.y;
      const det = uVx * vVy - uVy * vVx;
      const rNorm = Math.max(Math.hypot(uVx, uVy), Math.hypot(vVx, vVy));
      if (proj.cosY > 0.04 && det > 3 && rNorm >= 2.5) {
        const logoImg = layLogoBvdncDaTai();
        ctx.save();
        ctx.transform(uVx / rNorm, uVy / rNorm, vVx / rNorm, vVy / rNorm, cpt.x, cpt.y);

        // Bóng đổ tiếp xúc mỏng tạo độ nổi vật lý của biển logo gắn trên tường trán Tầng 9
        ctx.beginPath();
        ctx.arc(0.9, 1.35, rNorm * 0.99, 0, Math.PI * 2);
        ctx.fillStyle = isDark ? 'rgba(0, 0, 0, 0.38)' : 'rgba(15, 23, 42, 0.20)';
        ctx.fill();

        if (logoImg) {
          ctx.drawImage(logoImg, -rNorm, -rNorm, rNorm * 2, rNorm * 2);
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, rNorm, 0, Math.PI * 2);
          ctx.fillStyle = '#d9eb94';
          ctx.fill();
          ctx.strokeStyle = '#15803d';
          ctx.lineWidth = Math.max(1, rNorm * 0.08);
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(0, 0, rNorm * 0.68, 0, Math.PI * 2);
          ctx.fillStyle = '#0d7a3e';
          ctx.fill();
        }
        ctx.restore();
      }
      return;
    }

    // 5. Mặt kính vát 45° Sảnh chính Đông-Nam (Tầng 1–2): phản chiếu trượt 360° + ánh đèn sảnh đón ấm áp xuyên kính!
    if (kieu === 'sanh-chinh-kinh-do') {
      const gb1 = chieuDiem3D(x1 + ux * 0.35, y1 + uy * 0.35, zBot + h * 0.04, proj);
      const gb2 = chieuDiem3D(x2 - ux * 0.35, y2 - uy * 0.35, zBot + h * 0.04, proj);
      const gt2 = chieuDiem3D(x2 - ux * 0.35, y2 - uy * 0.35, zTop - h * 0.06, proj);
      const gt1 = chieuDiem3D(x1 + ux * 0.35, y1 + uy * 0.35, zTop - h * 0.06, proj);
      const grad = ctx.createLinearGradient(gt1.x, gt1.y, gb1.x, gb1.y);
      if (glow > 0.1) {
        grad.addColorStop(0, isDark ? '#38b2ce' : '#32bad6');
        grad.addColorStop(1, isDark ? '#1a5a70' : '#1b728c');
      } else {
        grad.addColorStop(0, isDark ? '#217894' : '#2292ae');
        grad.addColorStop(0.55, isDark ? '#134d63' : '#12637b');
        grad.addColorStop(1, isDark ? '#0c2f3d' : '#0b4154');
      }
      veDaGiac2D(ctx, [gb1, gb2, gt2, gt1], grad, isDark ? 'rgba(194,90,70,0.54)' : 'rgba(140,48,36,0.54)', 0.85);

      // Dải phản xạ kính trượt mượt theo góc nhìn 360°
      const sgA = clamp01(skySlide * 0.55);
      const sgB = clamp01(sgA + 0.25);
      veDaGiac2D(
        ctx,
        [
          { x: lerp(gt1.x, gt2.x, sgA), y: lerp(gt1.y, gt2.y, sgA), depth: 0 },
          { x: lerp(gt1.x, gt2.x, sgB), y: lerp(gt1.y, gt2.y, sgB), depth: 0 },
          { x: lerp(gb1.x, gb2.x, clamp01(sgB - 0.15)), y: lerp(gb1.y, gb2.y, clamp01(sgB - 0.15)), depth: 0 },
          { x: lerp(gb1.x, gb2.x, clamp01(sgA - 0.15)), y: lerp(gb1.y, gb2.y, clamp01(sgA - 0.15)), depth: 0 },
        ],
        isDark ? 'rgba(186,238,255,0.16)' : 'rgba(255,255,255,0.28)',
      );

      // Tầng 1: Cửa kính lùa tự động LỐI VÀO CHÍNH chính giữa tỏa ánh sáng sảnh đón ấm áp xuyên nội thất
      if (options.thuTuTang === 1) {
        const dStart = len * 0.32;
        const dEnd = len * 0.68;
        const zDoorTop = zBot + h * 0.68;
        const db1 = chieuDiem3D(x1 + ux * dStart, y1 + uy * dStart, zBot + 0.08, proj);
        const db2 = chieuDiem3D(x1 + ux * dEnd, y1 + uy * dEnd, zBot + 0.08, proj);
        const dt2 = chieuDiem3D(x1 + ux * dEnd, y1 + uy * dEnd, zDoorTop, proj);
        const dt1 = chieuDiem3D(x1 + ux * dStart, y1 + uy * dStart, zDoorTop, proj);
        const doorGrad = ctx.createLinearGradient(dt1.x, dt1.y, db1.x, db1.y);
        if (isDark) {
          doorGrad.addColorStop(0, 'rgba(254, 240, 188, 0.78)');
          doorGrad.addColorStop(1, 'rgba(251, 191, 36, 0.42)');
        } else {
          doorGrad.addColorStop(0, 'rgba(236, 252, 255, 0.85)');
          doorGrad.addColorStop(1, 'rgba(254, 243, 210, 0.68)');
        }
        veDaGiac2D(ctx, [db1, db2, dt2, dt1], doorGrad, '#f8fafc', 1.15);
        const midB = chieuDiem3D(x1 + ux * (len * 0.5), y1 + uy * (len * 0.5), zBot + 0.08, proj);
        const midT = chieuDiem3D(x1 + ux * (len * 0.5), y1 + uy * (len * 0.5), zDoorTop, proj);
        ctx.beginPath();
        ctx.moveTo(midB.x, midB.y);
        ctx.lineTo(midT.x, midT.y);
        ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.82)' : 'rgba(15, 76, 99, 0.74)';
        ctx.lineWidth = 0.95;
        ctx.stroke();
      }

      // Lưới lam đứng & ngang sắc đỏ đất nung dày đặc trên Tầng 2 (điểm nhận diện mặt tiền thật!) + khung nhôm trên Tầng 1
      const ribs = Math.max(7, Math.round(len / 2.6));
      ctx.beginPath();
      for (let m = 1; m < ribs; m++) {
        const f = m / ribs;
        const rx = lerp(x1 + ux * 0.35, x2 - ux * 0.35, f);
        const ry = lerp(y1 + uy * 0.35, y2 - uy * 0.35, f);
        const rb = chieuDiem3D(rx, ry, zBot + h * 0.04, proj);
        const rt = chieuDiem3D(rx, ry, zTop - h * 0.06, proj);
        ctx.moveTo(rb.x, rb.y);
        ctx.lineTo(rt.x, rt.y);
      }
      const horFracs = options.thuTuTang === 2 ? [0.24, 0.5, 0.76] : [0.42, 0.72];
      for (const zf of horFracs) {
        const l1 = chieuDiem3D(x1 + ux * 0.35, y1 + uy * 0.35, zBot + h * zf, proj);
        const l2 = chieuDiem3D(x2 - ux * 0.35, y2 - uy * 0.35, zBot + h * zf, proj);
        ctx.moveTo(l1.x, l1.y);
        ctx.lineTo(l2.x, l2.y);
      }
      ctx.strokeStyle =
        options.thuTuTang === 2
          ? isDark
            ? 'rgba(198, 88, 70, 0.86)'
            : 'rgba(160, 56, 42, 0.90)'
          : isDark
            ? 'rgba(156, 220, 236, 0.45)'
            : 'rgba(222, 248, 255, 0.70)';
      ctx.lineWidth = options.thuTuTang === 2 ? 1.25 : 0.82;
      ctx.stroke();
      return;
    }

    // 6. Tường kem ngà sáng + hệ cửa sổ hõm sâu có phản chiếu bầu trời, bệ cửa sổ đón nắng & gân trụ vàng cát
    if (options.coKinh && len >= 3.2 && h >= 1.55) {
      const laMatTienKinh = (options.thuTuTang === 1 || options.thuTuTang === 2) && Math.abs(dy) < 0.5 && Math.abs(y1 - 52.4) < 0.8 && len > 40;
      const winCount = Math.max(1, Math.floor((len - 1.6) / 3.6));
      const pad = Math.min(1.1, len * 0.08);
      const step = (len - pad * 2) / winCount;
      const zGlassBot = zBot + h * 0.05;
      const zGlassTop = zTop - h * 0.06;
      const zWinBot = zBot + h * 0.27;
      const zWinTop = zBot + h * 0.74;
      const zWinMid = (zWinBot + zWinTop) * 0.5;
      const glassIndices: number[] = [];
      const litIndices: number[] = [];
      const drawnWins: Array<{ s0: number; s1: number }> = [];

      // Lượt 1: Toàn bộ ô cửa sổ kính chuyển sắc bầu trời đứng (có chiếu sáng ấm mượt khi hover/chọn tầng)
      ctx.beginPath();
      let hasDarkWin = false;
      for (let m = 0; m < winCount; m++) {
        const s0 = pad + m * step + step * 0.21;
        const s1 = pad + m * step + step * 0.79;
        const wxMid = x1 + ux * ((s0 + s1) * 0.5);
        if (laMatTienKinh && wxMid > 58.2) {
          glassIndices.push(m);
          continue;
        }
        drawnWins.push({ s0, s1 });
        const litNight =
          isDark &&
          glow < 0.2 &&
          hashCoord(x1 + m * 2.1, y1 + zBot * 3.1 + m * 5.7, 11) < 0.24;
        if (litNight) {
          litIndices.push(m);
          continue;
        }
        hasDarkWin = true;
        themTuGiacVaoPath(
          ctx,
          chieuDiem3D(x1 + ux * s0, y1 + uy * s0, zWinBot, proj),
          chieuDiem3D(x1 + ux * s1, y1 + uy * s1, zWinBot, proj),
          chieuDiem3D(x1 + ux * s1, y1 + uy * s1, zWinTop, proj),
          chieuDiem3D(x1 + ux * s0, y1 + uy * s0, zWinTop, proj),
        );
      }
      ctx.lineJoin = 'round';
      if (hasDarkWin) {
        ctx.fillStyle = winSkyGrad;
        ctx.fill();
        ctx.strokeStyle = winFrame;
        ctx.lineWidth = 0.5;
        ctx.stroke();
      }

      // Lượt 1b: Bóng hốc cửa sổ trên (lintel AO) + bệ cửa sổ đón nắng bên dưới + phản xạ trời trượt theo yaw + đố chữ thập
      if (drawnWins.length > 0 && proj.scale >= 2.5) {
        const zLintelBot = zWinTop - (zWinTop - zWinBot) * 0.28;
        ctx.beginPath();
        for (const w of drawnWins) {
          themTuGiacVaoPath(
            ctx,
            chieuDiem3D(x1 + ux * w.s0, y1 + uy * w.s0, zLintelBot, proj),
            chieuDiem3D(x1 + ux * w.s1, y1 + uy * w.s1, zLintelBot, proj),
            chieuDiem3D(x1 + ux * w.s1, y1 + uy * w.s1, zWinTop, proj),
            chieuDiem3D(x1 + ux * w.s0, y1 + uy * w.s0, zWinTop, proj),
          );
        }
        ctx.fillStyle = isDark ? 'rgba(4, 10, 18, 0.38)' : 'rgba(10, 28, 42, 0.24)';
        ctx.fill();

        // Bệ cửa sổ đón sáng (sill highlight) chạy dọc mép đáy từng cửa sổ tạo cảm giác đục hốc tường bê tông thật
        ctx.beginPath();
        for (const w of drawnWins) {
          const sb0 = chieuDiem3D(x1 + ux * (w.s0 - 0.08), y1 + uy * (w.s0 - 0.08), zWinBot - 0.06, proj);
          const sb1 = chieuDiem3D(x1 + ux * (w.s1 + 0.08), y1 + uy * (w.s1 + 0.08), zWinBot - 0.06, proj);
          ctx.moveTo(sb0.x, sb0.y);
          ctx.lineTo(sb1.x, sb1.y);
        }
        ctx.strokeStyle = sillColor;
        ctx.lineWidth = Math.max(0.85, Math.min(1.45, proj.scale * 0.22));
        ctx.stroke();

        // Vệt phản xạ sáng trời trượt mượt theo góc xoay 360° + đố nhôm chữ thập mảnh
        if (proj.scale >= 3.0) {
          const gA = clamp01(skySlide * 0.48);
          const gB = clamp01(gA + 0.34);
          ctx.beginPath();
          for (const w of drawnWins) {
            const pG0 = chieuDiem3D(x1 + ux * lerp(w.s0, w.s1, gA), y1 + uy * lerp(w.s0, w.s1, gA), zWinBot, proj);
            const pG1 = chieuDiem3D(x1 + ux * lerp(w.s0, w.s1, gB), y1 + uy * lerp(w.s0, w.s1, gB), zWinBot, proj);
            const pG2 = chieuDiem3D(x1 + ux * lerp(w.s0, w.s1, clamp01(gB + 0.14)), y1 + uy * lerp(w.s0, w.s1, clamp01(gB + 0.14)), zLintelBot, proj);
            const pG3 = chieuDiem3D(x1 + ux * lerp(w.s0, w.s1, clamp01(gA + 0.14)), y1 + uy * lerp(w.s0, w.s1, clamp01(gA + 0.14)), zLintelBot, proj);
            themTuGiacVaoPath(ctx, pG0, pG1, pG2, pG3);
          }
          ctx.fillStyle = isDark ? 'rgba(186, 230, 253, 0.14)' : 'rgba(232, 249, 255, 0.28)';
          ctx.fill();

          ctx.beginPath();
          for (const w of drawnWins) {
            const sMid = (w.s0 + w.s1) * 0.5;
            const pV1 = chieuDiem3D(x1 + ux * sMid, y1 + uy * sMid, zWinBot, proj);
            const pV2 = chieuDiem3D(x1 + ux * sMid, y1 + uy * sMid, zWinTop, proj);
            const pH1 = chieuDiem3D(x1 + ux * w.s0, y1 + uy * w.s0, zWinMid, proj);
            const pH2 = chieuDiem3D(x1 + ux * w.s1, y1 + uy * w.s1, zWinMid, proj);
            ctx.moveTo(pV1.x, pV1.y);
            ctx.lineTo(pV2.x, pV2.y);
            ctx.moveTo(pH1.x, pH1.y);
            ctx.lineTo(pH2.x, pH2.y);
          }
          ctx.strokeStyle = isDark ? 'rgba(226, 238, 248, 0.34)' : 'rgba(255, 255, 255, 0.74)';
          ctx.lineWidth = 0.44;
          ctx.stroke();
        }
      }

      // Chân tường ốp đá đỏ đô sát mặt sân đặc trưng trên Tầng 1 (khớp ảnh chụp thật phía sau nhà xe)
      if (options.thuTuTang === 1 && len >= 6) {
        const pPlinth1 = chieuDiem3D(x1, y1, zBot, proj);
        const pPlinth2 = chieuDiem3D(x2, y2, zBot, proj);
        const pPlinth3 = chieuDiem3D(x2, y2, zBot + Math.min(0.72, h * 0.16), proj);
        const pPlinth4 = chieuDiem3D(x1, y1, zBot + Math.min(0.72, h * 0.16), proj);
        veDaGiac2D(
          ctx,
          [pPlinth1, pPlinth2, pPlinth3, pPlinth4],
          isDark ? mixRgb(60, 24, 20, 88, 36, 30, light) : mixRgb(82, 32, 26, 114, 46, 38, light),
        );
      }

      // Lượt 2: Vách kính xanh ngọc lam 2 tầng mặt Nam nối Sảnh chính (x = 58.2..67.55) với phản xạ trời trượt 360°
      if (glassIndices.length > 0) {
        const firstM = glassIndices[0];
        const lastM = glassIndices[glassIndices.length - 1];
        const gStart = pad + firstM * step;
        const gEnd = pad + (lastM + 1) * step;
        const gb1 = chieuDiem3D(x1 + ux * gStart, y1 + uy * gStart, zGlassBot, proj);
        const gb2 = chieuDiem3D(x1 + ux * gEnd, y1 + uy * gEnd, zGlassBot, proj);
        const gt2 = chieuDiem3D(x1 + ux * gEnd, y1 + uy * gEnd, zGlassTop, proj);
        const gt1 = chieuDiem3D(x1 + ux * gStart, y1 + uy * gStart, zGlassTop, proj);
        const gGrad = ctx.createLinearGradient(gt1.x, gt1.y, gb1.x, gb1.y);
        if (glow > 0.1) {
          gGrad.addColorStop(0, isDark ? '#3ab8d2' : '#32c2dc');
          gGrad.addColorStop(1, isDark ? '#1d687f' : '#1b7c96');
        } else {
          gGrad.addColorStop(0, isDark ? '#258dae' : '#26b4d0');
          gGrad.addColorStop(0.55, isDark ? '#16617b' : '#158ba8');
          gGrad.addColorStop(1, isDark ? '#0e3b4d' : '#11607a');
        }
        veDaGiac2D(ctx, [gb1, gb2, gt2, gt1], gGrad);
        const gsA = clamp01(skySlide * 0.56);
        const gsB = clamp01(gsA + 0.28);
        veDaGiac2D(
          ctx,
          [
            { x: lerp(gt1.x, gt2.x, gsA), y: lerp(gt1.y, gt2.y, gsA), depth: 0 },
            { x: lerp(gt1.x, gt2.x, gsB), y: lerp(gt1.y, gt2.y, gsB), depth: 0 },
            { x: lerp(gb1.x, gb2.x, clamp01(gsB - 0.16)), y: lerp(gb1.y, gb2.y, clamp01(gsB - 0.16)), depth: 0 },
            { x: lerp(gb1.x, gb2.x, clamp01(gsA - 0.16)), y: lerp(gb1.y, gb2.y, clamp01(gsA - 0.16)), depth: 0 },
          ],
          isDark ? 'rgba(186,238,255,0.20)' : 'rgba(255,255,255,0.36)',
        );
        ctx.beginPath();
        for (const m of glassIndices) {
          const g0 = pad + m * step;
          const b0 = chieuDiem3D(x1 + ux * g0, y1 + uy * g0, zGlassBot, proj);
          const t0 = chieuDiem3D(x1 + ux * g0, y1 + uy * g0, zGlassTop, proj);
          ctx.moveTo(b0.x, b0.y);
          ctx.lineTo(t0.x, t0.y);
        }
        const m1 = chieuDiem3D(x1 + ux * gStart, y1 + uy * gStart, (zGlassBot + zGlassTop) * 0.5, proj);
        const m2 = chieuDiem3D(x1 + ux * gEnd, y1 + uy * gEnd, (zGlassBot + zGlassTop) * 0.5, proj);
        ctx.moveTo(m1.x, m1.y);
        ctx.lineTo(m2.x, m2.y);
        ctx.strokeStyle = isDark ? 'rgba(164, 226, 242, 0.48)' : 'rgba(232, 252, 255, 0.80)';
        ctx.lineWidth = 0.72;
        ctx.stroke();
      }

      // Lượt 3 (chế độ tối): Ô sáng đèn đêm ấm áp tự nhiên
      if (litIndices.length > 0) {
        ctx.beginPath();
        for (const m of litIndices) {
          const s0 = pad + m * step + step * 0.21;
          const s1 = pad + m * step + step * 0.79;
          themTuGiacVaoPath(
            ctx,
            chieuDiem3D(x1 + ux * s0, y1 + uy * s0, zWinBot, proj),
            chieuDiem3D(x1 + ux * s1, y1 + uy * s1, zWinBot, proj),
            chieuDiem3D(x1 + ux * s1, y1 + uy * s1, zWinTop, proj),
            chieuDiem3D(x1 + ux * s0, y1 + uy * s0, zWinTop, proj),
          );
        }
        ctx.fillStyle = 'rgba(254, 224, 158, 0.62)';
        ctx.fill();
        ctx.strokeStyle = winFrame;
        ctx.lineWidth = 0.48;
        ctx.stroke();
      }

      // Gân trụ đứng vàng cát đặc trưng chạy dọc mặt đứng cánh Tây T1–T3 (khớp ảnh drone thật!)
      if (kieu === 'tuong-kem-cua-so' && len >= 20 && (options.thuTuTang ?? 0) <= 3) {
        const pierFracs = laMatTienKinh ? [0.014, 0.24, 0.49, 0.74] : [0.02, 0.98];
        const pierGrad = ctx.createLinearGradient(t1.x, t1.y, b1.x, b1.y);
        pierGrad.addColorStop(0, goldTop);
        pierGrad.addColorStop(1, goldBot);
        ctx.beginPath();
        for (const frac of pierFracs) {
          const sA = Math.max(0, len * frac - 0.52);
          const sB = Math.min(len, len * frac + 0.52);
          themTuGiacVaoPath(
            ctx,
            chieuDiem3D(x1 + ux * sA, y1 + uy * sA, zBot, proj),
            chieuDiem3D(x1 + ux * sB, y1 + uy * sB, zBot, proj),
            chieuDiem3D(x1 + ux * sB, y1 + uy * sB, zTop, proj),
            chieuDiem3D(x1 + ux * sA, y1 + uy * sA, zTop, proj),
          );
        }
        ctx.fillStyle = pierGrad;
        ctx.fill();
      }
    }
    return;
  }

  // Giữ bê tông kiến trúc trung tính sang trọng có chuyển sắc nắng đứng mượt cho Cấp 2 / Cấp 3
  const baseFill =
    options.fillOverride ??
    (light > 0.62
      ? palette.wallFaceSun
      : light > 0.34
        ? palette.wallFaceMid
        : palette.wallFaceShade);

  const wallHeightPx = Math.abs(b1.y - t1.y);
  let verticalFill: string | CanvasGradient = baseFill;
  if (!options.fillOverride && wallHeightPx >= 5) {
    const wg = ctx.createLinearGradient(t1.x, t1.y, b1.x, b1.y);
    wg.addColorStop(0, baseFill);
    wg.addColorStop(1, light > 0.5 ? palette.wallFaceMid : palette.wallFaceShade);
    verticalFill = wg;
  }

  veDaGiac2D(ctx, [b1, b2, t2, t1], verticalFill, palette.isDark ? 'rgba(0,0,0,0.14)' : 'rgba(15,36,30,0.09)', 0.55);

  // Cạnh bắt sáng mảnh dọc đỉnh tường phía đón nắng + vệt AO mảnh sát chân tường
  if (light > 0.45) {
    ctx.beginPath();
    ctx.moveTo(t1.x, t1.y);
    ctx.lineTo(t2.x, t2.y);
    ctx.strokeStyle = palette.slabRimLight;
    ctx.lineWidth = 0.9;
    ctx.stroke();
  }
  if (wallHeightPx >= 6) {
    ctx.beginPath();
    ctx.moveTo(b1.x, b1.y);
    ctx.lineTo(b2.x, b2.y);
    ctx.strokeStyle = palette.isDark ? 'rgba(0, 0, 0, 0.32)' : 'rgba(14, 34, 28, 0.16)';
    ctx.lineWidth = 0.7;
    ctx.stroke();
  }

  // Mặt dựng kính rèm có chiều sâu chuyển sắc bầu trời + ánh sáng ấm bên trong khi tầng đang được chọn
  if (options.coKinh && len >= 3.2 && zTop - zBot >= 1.55) {
    const h = zTop - zBot;
    const zGlassBot = zBot + h * 0.22;
    const zGlassTop = zBot + h * 0.84;
    const pad = Math.min(0.6, len * 0.075);
    const ux = dx / len;
    const uy = dy / len;
    const gx1 = x1 + ux * pad;
    const gy1 = y1 + uy * pad;
    const gx2 = x2 - ux * pad;
    const gy2 = y2 - uy * pad;

    const gb1 = chieuDiem3D(gx1, gy1, zGlassBot, proj);
    const gb2 = chieuDiem3D(gx2, gy2, zGlassBot, proj);
    const gt2 = chieuDiem3D(gx2, gy2, zGlassTop, proj);
    const gt1 = chieuDiem3D(gx1, gy1, zGlassTop, proj);

    // Kính rèm chuyển sắc bầu trời thực (gradient đứng theo độ cao mặt đứng + phản xạ chân trời)
    let glassFillStyle: string | CanvasGradient;
    if (options.laTangChon) {
      const wg = ctx.createLinearGradient(gt1.x, gt1.y, gb1.x, gb1.y);
      wg.addColorStop(0, palette.isDark ? 'rgba(253, 211, 114, 0.72)' : 'rgba(255, 244, 204, 0.96)');
      wg.addColorStop(1, palette.glassWarmGlow);
      glassFillStyle = wg;
    } else {
      const gg = ctx.createLinearGradient(gt1.x, gt1.y, gb1.x, gb1.y);
      if (light > 0.48) {
        gg.addColorStop(0, palette.glassSunTop);
        gg.addColorStop(0.55, palette.isDark ? 'rgba(92, 186, 228, 0.62)' : 'rgba(182, 232, 248, 0.94)');
        gg.addColorStop(1, palette.glassSunBot);
      } else {
        gg.addColorStop(0, palette.glassShadeTop);
        gg.addColorStop(1, palette.glassShadeBot);
      }
      glassFillStyle = gg;
    }

    ctx.beginPath();
    ctx.moveTo(gb1.x, gb1.y);
    ctx.lineTo(gb2.x, gb2.y);
    ctx.lineTo(gt2.x, gt2.y);
    ctx.lineTo(gt1.x, gt1.y);
    ctx.closePath();
    ctx.fillStyle = glassFillStyle;
    ctx.fill();

    // Dải bóng đổ dưới gờ sàn (slab overhang AO) giúp dải kính hõm sâu vào trong khung bê tông thật
    const zShadow = zGlassTop - (zGlassTop - zGlassBot) * 0.28;
    const gs1 = chieuDiem3D(gx1, gy1, zShadow, proj);
    const gs2 = chieuDiem3D(gx2, gy2, zShadow, proj);
    veDaGiac2D(
      ctx,
      [gs1, gs2, gt2, gt1],
      palette.isDark ? 'rgba(4, 10, 16, 0.42)' : 'rgba(12, 34, 46, 0.18)',
    );

    // 2 vệt phản xạ ánh trời chéo mềm tạo cảm giác kính cường lực chân thực
    const glintTop = { x: lerp(gt1.x, gt2.x, 0.40), y: lerp(gt1.y, gt2.y, 0.40), depth: 0 };
    const glintBot = { x: lerp(gb1.x, gb2.x, 0.20), y: lerp(gb1.y, gb2.y, 0.20), depth: 0 };
    veDaGiac2D(ctx, [gt1, glintTop, glintBot, gb1], palette.glassGlint);
    if (len >= 12) {
      const g2t1 = { x: lerp(gt1.x, gt2.x, 0.64), y: lerp(gt1.y, gt2.y, 0.64), depth: 0 };
      const g2t2 = { x: lerp(gt1.x, gt2.x, 0.78), y: lerp(gt1.y, gt2.y, 0.78), depth: 0 };
      const g2b2 = { x: lerp(gb1.x, gb2.x, 0.68), y: lerp(gb1.y, gb2.y, 0.68), depth: 0 };
      const g2b1 = { x: lerp(gb1.x, gb2.x, 0.56), y: lerp(gb1.y, gb2.y, 0.56), depth: 0 };
      veDaGiac2D(ctx, [g2t1, g2t2, g2b2, g2b1], palette.glassGlint);
    }

    // Đố nhôm đứng + đèn nội thất ấm rải rác tự nhiên vào ban đêm (chế độ Tối)
    const stepM = options.dayKhungKinh ?? 3.6;
    const mullions = Math.max(1, Math.floor((len - pad * 2) / stepM));

    if (palette.isDark && !options.laTangChon && mullions >= 2) {
      for (let m = 0; m < mullions; m++) {
        // Băm cố định theo tọa độ phòng để ánh đèn ban đêm tự nhiên, tuyệt đối không nhấp nháy
        const hash = Math.abs(Math.sin(x1 * 1.7 + y1 * 2.3 + zBot * 3.1 + m * 5.7) * 1000) % 1;
        if (hash < 0.24) {
          const t0 = m / mullions;
          const t1 = (m + 1) / mullions;
          const wx0 = gx1 + (gx2 - gx1) * t0;
          const wy0 = gy1 + (gy2 - gy1) * t0;
          const wx1 = gx1 + (gx2 - gx1) * t1;
          const wy1 = gy1 + (gy2 - gy1) * t1;
          veDaGiac2D(
            ctx,
            [
              chieuDiem3D(wx0, wy0, zGlassBot + 0.08, proj),
              chieuDiem3D(wx1, wy1, zGlassBot + 0.08, proj),
              chieuDiem3D(wx1, wy1, zGlassTop - 0.14, proj),
              chieuDiem3D(wx0, wy0, zGlassTop - 0.14, proj),
            ],
            'rgba(254, 224, 158, 0.34)',
          );
        }
      }
    }

    ctx.beginPath();
    for (let m = 1; m < mullions; m++) {
      const t = m / mullions;
      const mx = gx1 + (gx2 - gx1) * t;
      const my = gy1 + (gy2 - gy1) * t;
      const mb = chieuDiem3D(mx, my, zGlassBot, proj);
      const mt = chieuDiem3D(mx, my, zGlassTop, proj);
      ctx.moveTo(mb.x, mb.y);
      ctx.lineTo(mt.x, mt.y);
    }
    // Thanh ngang transom tinh tế
    const zTransom = zGlassBot + (zGlassTop - zGlassBot) * 0.66;
    const tr1 = chieuDiem3D(gx1, gy1, zTransom, proj);
    const tr2 = chieuDiem3D(gx2, gy2, zTransom, proj);
    ctx.moveTo(tr1.x, tr1.y);
    ctx.lineTo(tr2.x, tr2.y);
    ctx.strokeStyle = palette.glassMullion;
    ctx.lineWidth = 0.72;
    ctx.stroke();
  }
}

/** Vẽ khối đa giác 3D kèm bóng đổ mềm đa lớp & sắp xếp mặt đứng đúng chiều sâu */
function veKhoiDaGiac3D(
  ctx: CanvasRenderingContext2D,
  daGiac: ReadonlyArray<Diem2D>,
  zBot: number,
  zTop: number,
  proj: ThongSoChieu,
  palette: BangMauKienTruc,
  options: {
    topFill: string | CanvasGradient;
    topStroke?: string;
    topStrokeWidth?: number;
    coKinh?: boolean;
    laTangChon?: boolean;
    hoverGlow?: number;
    sideFillOverride?: string;
    veBongDay?: boolean;
    tyLeBong?: number;
    thuTuTangKienTruc?: number;
  },
) {
  if (options.veBongDay) {
    const s = options.tyLeBong ?? 1;
    // Đổ bóng tiếp xúc 3 lớp mềm theo hướng nắng tự nhiên (penumbra rộng -> bóng trung -> contact AO sát đáy)
    const farPts = daGiac.map(([x, y]) => chieuDiem3D(x + 3.4 * s, y + 3.8 * s, zBot - 0.14 * s, proj));
    const softPts = daGiac.map(([x, y]) => chieuDiem3D(x + 1.8 * s, y + 2.1 * s, zBot - 0.08 * s, proj));
    const tightPts = daGiac.map(([x, y]) => chieuDiem3D(x + 0.65 * s, y + 0.78 * s, zBot - 0.03 * s, proj));
    veDaGiac2D(ctx, farPts, palette.isDark ? 'rgba(0, 0, 0, 0.22)' : 'rgba(12, 28, 24, 0.055)');
    veDaGiac2D(ctx, softPts, palette.shadowAmbient);
    veDaGiac2D(ctx, tightPts, palette.shadowContact);
  }

  if (proj.sinP >= 0.035) {
    // Tính chiều đa giác (CW/CCW) để lược bỏ toàn bộ mặt đứng quay lưng về sau camera (Back-Face Culling 360°)
    let signedArea2 = 0;
    for (let i = 0; i < daGiac.length; i++) {
      const a = daGiac[i];
      const b = daGiac[(i + 1) % daGiac.length];
      signedArea2 += a[0] * b[1] - b[0] * a[1];
    }
    const windingSign = signedArea2 > 1e-6 ? 1 : signedArea2 < -1e-6 ? -1 : 0;

    const edges: Array<{ p1: Diem2D; p2: Diem2D; depth: number }> = [];
    const zMid = (zBot + zTop) * 0.5;
    for (let i = 0; i < daGiac.length; i++) {
      const p1 = daGiac[i];
      const p2 = daGiac[(i + 1) % daGiac.length];
      const ex = p2[0] - p1[0];
      const ey = p2[1] - p1[1];
      const edgeLen = Math.hypot(ex, ey);
      if (edgeLen < 1e-4) continue;
      if (windingSign !== 0) {
        const outwardDot = ((ey * proj.sinY - ex * proj.cosY) / edgeLen) * windingSign;
        if (outwardDot < -0.12) continue;
      }
      const mid = chieuDiem3D((p1[0] + p2[0]) * 0.5, (p1[1] + p2[1]) * 0.5, zMid, proj);
      edges.push({ p1, p2, depth: mid.depth });
    }
    edges.sort((a, b) => a.depth - b.depth);

    for (const e of edges) {
      const kieuMatDung =
        typeof options.thuTuTangKienTruc === 'number'
          ? phanLoaiMatDungToaNha(options.thuTuTangKienTruc, e.p1[0], e.p1[1], e.p2[0], e.p2[1])
          : 'mac-dinh';
      veMatDungKienTruc(ctx, e.p1[0], e.p1[1], e.p2[0], e.p2[1], zBot, zTop, proj, palette, {
        coKinh: options.coKinh,
        laTangChon: options.laTangChon,
        hoverGlow: options.hoverGlow,
        fillOverride: options.sideFillOverride,
        kieuMatDung,
        thuTuTang: options.thuTuTangKienTruc,
      });
    }
  }

  const topPts = daGiac.map(([x, y]) => chieuDiem3D(x, y, zTop, proj));
  veDaGiac2D(ctx, topPts, options.topFill, options.topStroke, options.topStrokeWidth ?? 1);
}

/** Hộp xoay 3D có tùy chọn bóng tiếp xúc dưới đáy */
function veHopXoay3D(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  w: number,
  h: number,
  zBot: number,
  zTop: number,
  gocDeg: number,
  proj: ThongSoChieu,
  palette: BangMauKienTruc,
  topFill: string,
  sideFill: string,
  stroke?: string,
  coBong = false,
  tyLeBong = 1,
) {
  const rad = (gocDeg * Math.PI) / 180;
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  const hw = w * 0.5;
  const hh = h * 0.5;
  const corners: Diem2D[] = [
    [cx + (-hw * c - -hh * s), cy + (-hw * s + -hh * c)],
    [cx + (hw * c - -hh * s), cy + (hw * s + -hh * c)],
    [cx + (hw * c - hh * s), cy + (hw * s + hh * c)],
    [cx + (-hw * c - hh * s), cy + (-hw * s + hh * c)],
  ];
  veKhoiDaGiac3D(ctx, corners, zBot, zTop, proj, palette, {
    topFill,
    topStroke: stroke,
    topStrokeWidth: 0.6,
    sideFillOverride: sideFill,
    veBongDay: coBong,
    tyLeBong,
  });
}

/** Cây xanh kiến trúc đa tán hữu cơ (biến thể tự nhiên theo tọa độ, tán 3 tầng đổ sáng mặt trời & bóng mềm 2 lớp) */
function veCayXanhKienTruc3D(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  zBase: number,
  kichCo: number,
  proj: ThongSoChieu,
  palette: BangMauKienTruc,
) {
  const jitter = hashCoord(x, y, 13);
  const rot = hashCoord(x, y, 29) * Math.PI * 2;
  const scaleVar = 0.88 + jitter * 0.24;
  const h = kichCo * scaleVar;
  const r = Math.max(2.3, h * 0.44 * proj.scale);
  const pGround = chieuDiem3D(x, y, zBase + 0.04, proj);
  const pShadow = chieuDiem3D(x + h * 0.48, y + h * 0.52, zBase + 0.02, proj);
  const pMid = chieuDiem3D(x, y, zBase + h * 0.58, proj);
  const pTop = chieuDiem3D(x, y, zBase + h * 0.98, proj);

  // Bóng đổ chéo mềm 2 lớp theo hướng nắng ngoài trời
  ctx.beginPath();
  ctx.ellipse(pShadow.x, pShadow.y, r * 1.28, r * 0.72, -0.35, 0, Math.PI * 2);
  ctx.fillStyle = palette.isDark ? 'rgba(0, 0, 0, 0.28)' : 'rgba(12, 34, 24, 0.11)';
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(pGround.x + r * 0.24, pGround.y + r * 0.16, r * 0.68, r * 0.40, -0.25, 0, Math.PI * 2);
  ctx.fillStyle = palette.isDark ? 'rgba(0, 0, 0, 0.36)' : 'rgba(12, 34, 24, 0.14)';
  ctx.fill();

  // Viền bồn cây tròn tinh tế ở gốc
  ctx.beginPath();
  ctx.ellipse(pGround.x, pGround.y, r * 0.42, r * 0.26, 0, 0, Math.PI * 2);
  ctx.fillStyle = palette.isDark ? 'rgba(65, 82, 74, 0.72)' : 'rgba(120, 142, 128, 0.52)';
  ctx.fill();

  // Thân cây thuôn có vệt sáng vỏ gỗ bên trái
  ctx.beginPath();
  ctx.moveTo(pGround.x, pGround.y);
  ctx.lineTo(pMid.x, pMid.y);
  ctx.strokeStyle = palette.treeTrunk;
  ctx.lineWidth = Math.max(1.5, r * 0.23);
  ctx.lineCap = 'round';
  ctx.stroke();

  const ox = Math.cos(rot) * r * 0.12;
  const oy = Math.sin(rot) * r * 0.08;

  // Lớp 1 (gầm tán tối sâu): tạo khối cầu thể tích rõ rệt thay vì hình tròn bệt
  ctx.beginPath();
  ctx.arc(pMid.x + r * 0.24 + ox, pMid.y + r * 0.15 + oy, r * 0.80, 0, Math.PI * 2);
  ctx.moveTo(pMid.x - r * 0.30 - ox + r * 0.70, pMid.y + r * 0.10);
  ctx.arc(pMid.x - r * 0.30 - ox, pMid.y + r * 0.10, r * 0.70, 0, Math.PI * 2);
  ctx.moveTo(pMid.x + r * 0.04 + r * 0.72, pMid.y + r * 0.22);
  ctx.arc(pMid.x + r * 0.04, pMid.y + r * 0.22, r * 0.72, 0, Math.PI * 2);
  ctx.fillStyle = palette.treeFoliageDark;
  ctx.fill();

  // Lớp 2 (thân tán xanh diệp lục dày dặn)
  ctx.beginPath();
  ctx.arc(pMid.x - r * 0.18 + ox * 0.5, pMid.y - r * 0.08, r * 0.78, 0, Math.PI * 2);
  ctx.moveTo(pMid.x + r * 0.24 + r * 0.66, pMid.y - r * 0.12 - oy);
  ctx.arc(pMid.x + r * 0.24, pMid.y - r * 0.12 - oy, r * 0.66, 0, Math.PI * 2);
  ctx.moveTo(pTop.x + r * 0.14 + r * 0.54, pTop.y + r * 0.12);
  ctx.arc(pTop.x + r * 0.14, pTop.y + r * 0.12, r * 0.54, 0, Math.PI * 2);
  ctx.fillStyle = palette.treeFoliageMid;
  ctx.fill();

  // Lớp 3 (đỉnh tán đón nắng vàng xanh rực rỡ theo hướng mặt trời trên-trái)
  const sunGrad = ctx.createRadialGradient(
    pTop.x - r * 0.26,
    pTop.y - r * 0.18,
    r * 0.08,
    pTop.x - r * 0.08,
    pTop.y + r * 0.04,
    r * 0.78,
  );
  if (palette.isDark) {
    sunGrad.addColorStop(0, '#52c88d');
    sunGrad.addColorStop(0.6, palette.treeFoliageSun);
    sunGrad.addColorStop(1, palette.treeFoliageMid);
  } else {
    sunGrad.addColorStop(0, '#9be082');
    sunGrad.addColorStop(0.55, palette.treeFoliageSun);
    sunGrad.addColorStop(1, palette.treeFoliageMid);
  }
  ctx.beginPath();
  ctx.arc(pTop.x - r * 0.14, pTop.y + r * 0.02, r * 0.64, 0, Math.PI * 2);
  ctx.fillStyle = sunGrad;
  ctx.fill();
}

/** Cây cọ cảnh nhiệt đới 3D (thân cong tự nhiên + 9 tàu lá cọ 2 tầng sáng/tối + đỉnh chồi) cho Đảo cọ trước Sảnh chính */
function veCayCoKienTruc3D(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  zBase: number,
  cao: number,
  proj: ThongSoChieu,
  palette: BangMauKienTruc,
  animTime = 0,
) {
  const phase = hashCoord(x, y, 41) * Math.PI * 2;
  const sway = Math.sin(animTime * 1.4 + phase) * 0.08;
  const pG = chieuDiem3D(x, y, zBase + 0.04, proj);
  const pMid = chieuDiem3D(x + 0.20 + sway * 0.4, y + 0.12, zBase + cao * 0.55, proj);
  const pTop = chieuDiem3D(x + 0.28 + sway, y + 0.14, zBase + cao, proj);
  const pSh = chieuDiem3D(x + cao * 0.54, y + cao * 0.48, zBase + 0.02, proj);
  const frondR = Math.max(3.8, cao * 0.46 * proj.scale);

  // Bóng đổ nắng mềm dưới mặt cỏ đảo cọ
  ctx.beginPath();
  ctx.ellipse(pSh.x, pSh.y, frondR * 0.92, frondR * 0.46, -0.35, 0, Math.PI * 2);
  ctx.fillStyle = palette.shadowAmbient;
  ctx.fill();

  // Thân cọ cao thanh mảnh có viền sáng nắng
  ctx.beginPath();
  ctx.moveTo(pG.x, pG.y);
  ctx.quadraticCurveTo(pMid.x, pMid.y, pTop.x, pTop.y);
  ctx.strokeStyle = palette.isDark ? '#6c5642' : '#7a5d42';
  ctx.lineWidth = Math.max(1.5, frondR * 0.15);
  ctx.lineCap = 'round';
  ctx.stroke();

  // 9 tàu lá cọ bản lá thuôn cong tự nhiên 2 lớp (lớp dưới tạo bóng sâu, lớp trên đón nắng xanh thực vật)
  const fronds = 9;
  for (let i = 0; i < fronds; i++) {
    const a = (i / fronds) * Math.PI * 2 - 0.35 + sway * 0.3;
    const lenMul = i % 2 === 0 ? 1.06 : 0.88;
    const rF = frondR * lenMul;
    const fx = pTop.x + Math.cos(a) * rF;
    const fy = pTop.y + Math.sin(a) * rF * 0.62 + rF * 0.22;
    const cxCtrl = pTop.x + Math.cos(a) * rF * 0.56;
    const cyCtrl = pTop.y + Math.sin(a) * rF * 0.28 - rF * 0.28;
    // Bản lá thuôn mảnh (tapered leaf blade) thay cho nét gạch đều
    const nx = -(fy - pTop.y);
    const ny = fx - pTop.x;
    const nLen = Math.max(0.001, Math.hypot(nx, ny));
    const halfW = Math.max(1.05, rF * 0.145);
    const wx = (nx / nLen) * halfW;
    const wy = (ny / nLen) * halfW;
    ctx.beginPath();
    ctx.moveTo(pTop.x, pTop.y);
    ctx.quadraticCurveTo(cxCtrl + wx, cyCtrl + wy, fx, fy);
    ctx.quadraticCurveTo(cxCtrl - wx * 0.55, cyCtrl - wy * 0.55, pTop.x, pTop.y);
    ctx.fillStyle =
      i % 3 === 0
        ? palette.isDark
          ? '#47b87d'
          : '#68b662'
        : i % 2 === 0
          ? palette.isDark
            ? '#308a5d'
            : '#4d984c'
          : palette.isDark
            ? '#1d5b3e'
            : '#32723a';
    ctx.fill();
  }
  // Búp cọ trung tâm
  ctx.beginPath();
  ctx.arc(pTop.x, pTop.y, Math.max(1.3, frondR * 0.14), 0, Math.PI * 2);
  ctx.fillStyle = palette.treeFoliageDark;
  ctx.fill();
}

/** Xe ô tô 3D tạo khối thực tế (gầm bánh đổ bóng, thân ánh kim, khoang kính vát phản chiếu trời, đèn pha & đèn hậu) */
function veOTo3D(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  huongPhai: boolean,
  bodyTop: string,
  bodySide: string,
  proj: ThongSoChieu,
  palette: BangMauKienTruc,
  laMatBang2D: boolean,
) {
  // Bóng tiếp xúc sát mặt nhựa đường dưới gầm xe
  veDaGiac2D(
    ctx,
    [
      chieuDiem3D(cx - 2.35, cy - 1.12, 0.08, proj),
      chieuDiem3D(cx + 2.35, cy - 1.12, 0.08, proj),
      chieuDiem3D(cx + 2.35, cy + 1.12, 0.08, proj),
      chieuDiem3D(cx - 2.35, cy + 1.12, 0.08, proj),
    ],
    palette.isDark ? 'rgba(0, 0, 0, 0.52)' : 'rgba(15, 23, 42, 0.26)',
  );
  // Gầm bánh tối màu
  veHopXoay3D(ctx, cx, cy, 4.35, 1.92, 0.14, 0.42, 0, proj, palette, '#1e293b', '#0f172a');
  // Thân vỏ xe chính (tỷ lệ sedan gọn thanh thoát)
  veHopXoay3D(ctx, cx, cy, 4.45, 1.98, 0.34, 0.96, 0, proj, palette, bodyTop, bodySide, 'rgba(15,23,42,0.22)');
  // Khoang kính cabin thụt vào gọn đẹp
  const cabinShift = huongPhai ? -0.18 : 0.18;
  veHopXoay3D(
    ctx,
    cx + cabinShift,
    cy,
    2.25,
    1.70,
    0.96,
    1.46,
    0,
    proj,
    palette,
    palette.isDark ? '#387594' : '#7cc3de',
    palette.isDark ? '#1e293b' : '#334155',
    'rgba(255,255,255,0.45)',
  );
  // Nóc xe cùng màu thân nổi bật trên khoang kính
  veHopXoay3D(ctx, cx + cabinShift, cy, 1.68, 1.50, 1.46, 1.54, 0, proj, palette, bodyTop, bodySide);

  if (!laMatBang2D) {
    const frontX = huongPhai ? cx + 2.28 : cx - 2.28;
    const backX = huongPhai ? cx - 2.28 : cx + 2.28;
    for (const wy of [cy - 0.62, cy + 0.62]) {
      const hPt = chieuDiem3D(frontX, wy, 0.74, proj);
      const tPt = chieuDiem3D(backX, wy, 0.74, proj);
      ctx.beginPath();
      ctx.arc(hPt.x, hPt.y, Math.max(1.1, proj.scale * 0.20), 0, Math.PI * 2);
      ctx.fillStyle = '#fef08a';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(tPt.x, tPt.y, Math.max(1.0, proj.scale * 0.18), 0, Math.PI * 2);
      ctx.fillStyle = '#ef4444';
      ctx.fill();
    }
    if (palette.isDark) {
      const beamX = huongPhai ? cx + 4.4 : cx - 4.4;
      const beam = chieuDiem3D(beamX, cy, 0.12, proj);
      const br = Math.max(7, 3.2 * proj.scale);
      const bg = ctx.createRadialGradient(beam.x, beam.y, 0, beam.x, beam.y, br);
      bg.addColorStop(0, 'rgba(254, 240, 138, 0.34)');
      bg.addColorStop(1, 'rgba(254, 240, 138, 0)');
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.ellipse(beam.x, beam.y, br, br * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

/** Xe cứu thương 3D chân thực (sọc đỏ cấp cứu quanh thân, kính lái vát, đèn ưu tiên đỏ-xanh nháy dịu, chữ thập đỏ nóc xe) */
function veXeCuuThuong3D(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  proj: ThongSoChieu,
  palette: BangMauKienTruc,
  laMatBang2D: boolean,
  animTime = 0,
) {
  // Bóng tiếp xúc sát đường bên hông Tây
  veDaGiac2D(
    ctx,
    [
      chieuDiem3D(cx - 1.32, cy - 2.75, 0.10, proj),
      chieuDiem3D(cx + 1.32, cy - 2.75, 0.10, proj),
      chieuDiem3D(cx + 1.32, cy + 2.75, 0.10, proj),
      chieuDiem3D(cx - 1.32, cy + 2.75, 0.10, proj),
    ],
    palette.isDark ? 'rgba(0, 0, 0, 0.55)' : 'rgba(15, 23, 42, 0.28)',
  );
  // Gầm bánh tối màu
  veHopXoay3D(ctx, cx, cy, 2.15, 4.95, 0.14, 0.44, 0, proj, palette, '#1e293b', '#0f172a');
  // Thân dưới trắng tinh
  veHopXoay3D(ctx, cx, cy, 2.28, 5.15, 0.38, 0.96, 0, proj, palette, '#ffffff', '#dde6e3', '#94a3b8');
  // Dải sọc đỏ cấp cứu nổi bật chạy quanh thân xe
  veHopXoay3D(ctx, cx, cy, 2.31, 5.18, 0.96, 1.24, 0, proj, palette, '#ef4444', '#dc2626');
  // Thân trên khoang bệnh nhân trắng sáng
  veHopXoay3D(ctx, cx, cy + 0.52, 2.26, 3.92, 1.24, 1.94, 0, proj, palette, '#ffffff', '#e4ece9', '#cbd5e1');
  // Đầu cabin lái & kính lái hướng thẳng vào cửa Cấp cứu phía Bắc
  veHopXoay3D(ctx, cx, cy - 1.95, 2.14, 1.18, 1.24, 1.82, 0, proj, palette, palette.glassSunTop, '#334155', '#e2e8f0');
  // Chữ thập đỏ sắc nét trên nóc khoang cứu thương
  veHopXoay3D(ctx, cx, cy + 0.65, 1.42, 0.46, 1.95, 2.04, 0, proj, palette, '#ef4444', '#b91c1c');
  veHopXoay3D(ctx, cx, cy + 0.65, 0.46, 1.42, 1.95, 2.04, 0, proj, palette, '#ef4444', '#b91c1c');
  // Cụm đèn ưu tiên đỏ-xanh trên nóc cabin
  const flashPhase = Math.sin(animTime * 7.2);
  const redBright = flashPhase >= 0;
  veHopXoay3D(ctx, cx - 0.34, cy - 1.45, 0.56, 0.36, 1.94, 2.18, 0, proj, palette, redBright ? '#ff4d4f' : '#dc2626', '#991b1b');
  veHopXoay3D(ctx, cx + 0.34, cy - 1.45, 0.56, 0.36, 1.94, 2.18, 0, proj, palette, !redBright ? '#60a5fa' : '#2563eb', '#1d4ed8');

  if (!laMatBang2D) {
    // Quầng đèn ưu tiên cực dịu (tăng nhẹ khi đang chạy trình diễn hoặc chế độ Tối)
    if (palette.isDark || animTime > 0) {
      const beaconPt = chieuDiem3D(redBright ? cx - 0.34 : cx + 0.34, cy - 1.45, 2.22, proj);
      const br = Math.max(6, 2.2 * proj.scale);
      const bg = ctx.createRadialGradient(beaconPt.x, beaconPt.y, 0, beaconPt.x, beaconPt.y, br);
      bg.addColorStop(
        0,
        redBright
          ? palette.isDark
            ? 'rgba(248, 113, 113, 0.55)'
            : 'rgba(239, 68, 68, 0.30)'
          : palette.isDark
            ? 'rgba(96, 165, 250, 0.55)'
            : 'rgba(59, 130, 246, 0.30)',
      );
      bg.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(beaconPt.x, beaconPt.y, br, 0, Math.PI * 2);
      ctx.fill();
    }
    // Đèn pha phía trước
    if (palette.isDark) {
      const hl = chieuDiem3D(cx, cy - 3.3, 0.35, proj);
      const hr = Math.max(7, 3.0 * proj.scale);
      const hg = ctx.createRadialGradient(hl.x, hl.y, 0, hl.x, hl.y, hr);
      hg.addColorStop(0, 'rgba(254, 240, 138, 0.42)');
      hg.addColorStop(1, 'rgba(254, 240, 138, 0)');
      ctx.fillStyle = hg;
      ctx.beginPath();
      ctx.arc(hl.x, hl.y, hr, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

/** Đoạn tường cắt lửng 3D kèm vệt bóng tiếp xúc chân tường (Ambient Occlusion) tạo cảm giác bám chặt mặt sàn */
function veDoanTuong3D(
  ctx: CanvasRenderingContext2D,
  tuong: DoanTuong3D,
  zBase: number,
  proj: ThongSoChieu,
  palette: BangMauKienTruc,
) {
  const dx = tuong.x2 - tuong.x1;
  const dy = tuong.y2 - tuong.y1;
  const len = Math.hypot(dx, dy);
  if (len < 0.2) return;

  const thickness = tuong.day ?? (tuong.loai === 'vach-ngan' ? 0.36 : 0.62);
  const nx = (-dy / len) * (thickness * 0.5);
  const ny = (dx / len) * (thickness * 0.5);

  // Bóng chân tường AO mềm nằm sát sàn (thu gọn nhẹ với vách nội bộ DWG mảnh để mặt bằng sắc nét)
  if (tuong.loai !== 'lan-can') {
    const laVachManh = tuong.loai === 'vach-ngan' && thickness <= 0.26;
    const aoPad = thickness * (laVachManh ? 0.85 : 1.15);
    const aoOffX = laVachManh ? 0.2 : 0.35;
    const aoOffY = laVachManh ? 0.26 : 0.45;
    const anx = (-dy / len) * aoPad;
    const any = (dx / len) * aoPad;
    const aoPts: Diem2D[] = [
      [tuong.x1 + anx + aoOffX, tuong.y1 + any + aoOffY],
      [tuong.x2 + anx + aoOffX, tuong.y2 + any + aoOffY],
      [tuong.x2 - anx + aoOffX, tuong.y2 - any + aoOffY],
      [tuong.x1 - anx + aoOffX, tuong.y1 - any + aoOffY],
    ];
    veDaGiac2D(ctx, aoPts.map(([x, y]) => chieuDiem3D(x, y, zBase + 0.03, proj)), palette.wallAoShadow);
  }

  if (tuong.loai === 'lan-can') {
    veMatDungKienTruc(ctx, tuong.x1, tuong.y1, tuong.x2, tuong.y2, zBase, zBase + tuong.cao, proj, palette, {
      laLanCan: true,
    });
    return;
  }

  const daGiacTuong: Diem2D[] = [
    [tuong.x1 + nx, tuong.y1 + ny],
    [tuong.x2 + nx, tuong.y2 + ny],
    [tuong.x2 - nx, tuong.y2 - ny],
    [tuong.x1 - nx, tuong.y1 - ny],
  ];

  veKhoiDaGiac3D(ctx, daGiacTuong, zBase, zBase + tuong.cao, proj, palette, {
    topFill: tuong.loai === 'vach-ngan' ? palette.wallCapInt : palette.wallCapExt,
    topStroke: 'rgba(0,0,0,0.10)',
    topStrokeWidth: 0.45,
    coKinh: tuong.loai === 'ngoai-kinh',
  });
}

/** Vẽ chi tiết nội thất y tế & kiến trúc biểu trưng bên trong Cấp 2 */
function veChiTietNoiThat(
  ctx: CanvasRenderingContext2D,
  item: ChiTietNoiThat3D,
  zBase: number,
  proj: ThongSoChieu,
  palette: BangMauKienTruc,
) {
  const cx = item.x + item.w * 0.5;
  const cy = item.y + item.h * 0.5;
  const goc = item.goc ?? 0;

  switch (item.loai) {
    case 'cay-xanh':
      veCayXanhKienTruc3D(ctx, cx, cy, zBase, item.w, proj, palette);
      return;

    case 'giuong-benh': {
      const rad = (goc * Math.PI) / 180;
      const ux = Math.cos(rad);
      const uy = Math.sin(rad);
      // Khung giường có bóng tiếp xúc + gối đầu + chăn xanh y tế
      veHopXoay3D(ctx, cx, cy, item.w, item.h, zBase, zBase + 0.68, goc, proj, palette, palette.bedSheet, palette.slabSideDark, undefined, true);
      veHopXoay3D(ctx, cx - ux * item.w * 0.31, cy - uy * item.w * 0.31, item.w * 0.24, item.h * 0.72, zBase + 0.68, zBase + 0.86, goc, proj, palette, palette.bedPillow, palette.slabSideMid);
      veHopXoay3D(ctx, cx + ux * item.w * 0.16, cy + uy * item.w * 0.16, item.w * 0.58, item.h * 0.88, zBase + 0.68, zBase + 0.84, goc, proj, palette, palette.bedBlanket, palette.bedBlanket);
      return;
    }

    case 'quay-le-tan': {
      const rad = (goc * Math.PI) / 180;
      const ux = Math.cos(rad);
      const uy = Math.sin(rad);
      veHopXoay3D(ctx, cx, cy, item.w, item.h, zBase, zBase + 1.12, goc, proj, palette, palette.counterFront, palette.counterFront, undefined, true);
      // Mặt đá trắng nhô nhẹ phía trên quầy + màn hình trạm trực nhỏ tinh tế
      veHopXoay3D(ctx, cx, cy, item.w + 0.14, item.h + 0.14, zBase + 1.12, zBase + 1.26, goc, proj, palette, palette.counterTop, palette.slabSideMid, palette.slabRimLight);
      if (item.w >= 4.0) {
        const screens = item.w >= 7.5 ? [-0.26, 0.26] : [0];
        for (const t of screens) {
          veHopXoay3D(ctx, cx + ux * item.w * t, cy + uy * item.w * t, 0.85, 0.16, zBase + 1.26, zBase + 1.82, goc, proj, palette, '#0f172a', '#1e293b', palette.primary);
        }
      }
      return;
    }

    case 'may-cdha': {
      // Bàn trượt bệnh nhân + Khối gantry vòng khuyên CT/MRI nhận diện ngay lập tức
      veHopXoay3D(ctx, cx + item.w * 0.14, cy, item.w * 0.78, item.h * 0.44, zBase, zBase + 0.82, goc, proj, palette, palette.bedSheet, palette.slabSideMid, undefined, true);
      veHopXoay3D(ctx, cx - item.w * 0.24, cy, item.w * 0.42, item.h * 0.96, zBase, zBase + 1.95, goc, proj, palette, palette.wallFaceSun, palette.glassShadeTop, palette.slabRimLight, true);
      const borePt = chieuDiem3D(cx - item.w * 0.03, cy, zBase + 1.12, proj);
      const boreR = Math.max(2.0, item.h * 0.22 * proj.scale);
      ctx.beginPath();
      ctx.ellipse(borePt.x, borePt.y, boreR * 0.72, boreR, 0, 0, Math.PI * 2);
      ctx.fillStyle = palette.elevatorShaft;
      ctx.fill();
      ctx.strokeStyle = palette.primary;
      ctx.lineWidth = 1.05;
      ctx.stroke();
      return;
    }

    case 'ban-mo': {
      // Quầng sáng đèn mổ vô trùng hắt dịu trên sàn quanh bàn mổ
      const poolPt = chieuDiem3D(cx, cy, zBase + 0.04, proj);
      const poolR = Math.max(4.5, item.w * 0.48 * proj.scale);
      const poolGrad = ctx.createRadialGradient(poolPt.x, poolPt.y, 0, poolPt.x, poolPt.y, poolR);
      poolGrad.addColorStop(0, palette.isDark ? 'rgba(52, 211, 153, 0.16)' : 'rgba(16, 185, 129, 0.12)');
      poolGrad.addColorStop(1, 'rgba(16, 185, 129, 0)');
      ctx.fillStyle = poolGrad;
      ctx.beginPath();
      ctx.arc(poolPt.x, poolPt.y, poolR, 0, Math.PI * 2);
      ctx.fill();

      // Bàn mổ trung tâm inox + đệm phẫu thuật xanh ngọc + đèn mổ tròn LED trên cao (khớp tang-3.webp)
      veHopXoay3D(ctx, cx, cy, item.w * 0.78, item.h * 0.36, zBase, zBase + 0.85, goc, proj, palette, palette.counterFront, palette.slabSideDark, palette.slabRimLight, true);
      veHopXoay3D(ctx, cx - item.w * 0.24, cy, item.w * 0.18, item.h * 0.32, zBase + 0.85, zBase + 0.96, goc, proj, palette, palette.bedPillow, palette.slabSideMid);
      const lamp = chieuDiem3D(cx, cy, zBase + 1.85, proj);
      const lr = Math.max(2.6, item.h * 0.26 * proj.scale);
      ctx.beginPath();
      ctx.arc(lamp.x, lamp.y, lr, 0, Math.PI * 2);
      ctx.fillStyle = palette.isDark ? 'rgba(186, 245, 232, 0.84)' : 'rgba(232, 253, 248, 0.96)';
      ctx.fill();
      ctx.strokeStyle = palette.primary;
      ctx.lineWidth = 1.1;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(lamp.x, lamp.y, lr * 0.38, 0, Math.PI * 2);
      ctx.fillStyle = palette.primary;
      ctx.fill();
      return;
    }

    case 'ban-lab':
      veHopXoay3D(ctx, cx, cy, item.w, item.h, zBase, zBase + 0.90, goc, proj, palette, palette.slabTop, palette.slabSideDark, 'rgba(0,0,0,0.08)', true);
      return;

    case 'ghe-nha':
      veHopXoay3D(ctx, cx, cy, item.w, item.h * 0.82, zBase, zBase + 0.78, goc, proj, palette, palette.glassSunTop, palette.counterFront, undefined, true);
      veHopXoay3D(ctx, cx - item.w * 0.28, cy, item.w * 0.28, item.h * 0.65, zBase + 0.78, zBase + 1.05, goc, proj, palette, palette.bedPillow, palette.glassShadeTop);
      return;

    case 'tu-server': {
      veHopXoay3D(ctx, cx, cy, item.w, item.h, zBase, zBase + 2.05, goc, proj, palette, palette.rackTop, palette.rackSide, palette.slabRimLight, true);
      // Khe tản nhiệt ngang tủ rack + 3 đèn LED trạng thái xanh ngọc / xanh dương
      if (proj.scale >= 5) {
        ctx.beginPath();
        for (const vz of [0.55, 0.92, 1.28]) {
          const v1 = chieuDiem3D(cx - item.w * 0.34, cy + item.h * 0.49, zBase + vz, proj);
          const v2 = chieuDiem3D(cx + item.w * 0.34, cy + item.h * 0.49, zBase + vz, proj);
          ctx.moveTo(v1.x, v1.y);
          ctx.lineTo(v2.x, v2.y);
        }
        ctx.strokeStyle = palette.isDark ? 'rgba(148, 163, 184, 0.32)' : 'rgba(226, 232, 240, 0.38)';
        ctx.lineWidth = 0.75;
        ctx.stroke();
      }
      for (let i = 0; i < 3; i++) {
        const led = chieuDiem3D(cx - item.w * 0.22 + i * item.w * 0.22, cy + item.h * 0.48, zBase + 1.72, proj);
        ctx.beginPath();
        ctx.arc(led.x, led.y, Math.max(1.2, proj.scale * 0.14), 0, Math.PI * 2);
        ctx.fillStyle = i === 1 ? '#38bdf8' : '#10b981';
        ctx.fill();
      }
      return;
    }

    case 'ban-hop': {
      veHopXoay3D(ctx, cx, cy, item.w, item.h, zBase, zBase + 0.92, goc, proj, palette, palette.woodTop, palette.woodSide, undefined, true);
      const chairs = Math.max(2, Math.min(4, Math.floor(item.w / 2.0)));
      for (let i = 0; i < chairs; i++) {
        const t = (i + 0.5) / chairs;
        const chx = item.x + item.w * t;
        veHopXoay3D(ctx, chx, item.y - 0.55, 0.8, 0.65, zBase, zBase + 0.62, goc, proj, palette, palette.chairFill, palette.rackSide);
        veHopXoay3D(ctx, chx, item.y + item.h + 0.55, 0.8, 0.65, zBase, zBase + 0.62, goc, proj, palette, palette.chairFill, palette.rackSide);
      }
      return;
    }

    case 'ban-huan-luyen': {
      // 3 dãy bàn học đào tạo khớp P. HUẤN LUYỆN trên bản vẽ tang-8.webp
      const rows = 3;
      const rowStep = item.h / rows;
      for (let r = 0; r < rows; r++) {
        const ry = item.y + rowStep * (r + 0.5);
        veHopXoay3D(ctx, cx, ry, item.w * 0.86, Math.min(0.85, rowStep * 0.45), zBase, zBase + 0.78, goc, proj, palette, palette.slabTop, palette.slabSideDark, 'rgba(0,0,0,0.08)');
      }
      return;
    }

    case 'ban-can-tin': {
      // Bàn ăn Căn tin / Nhà hàng Tầng 9 kèm 4 ghế xung quanh (khớp tang-9.webp)
      veHopXoay3D(ctx, cx, cy, item.w * 0.56, item.h * 0.56, zBase, zBase + 0.82, goc, proj, palette, palette.woodTop, palette.woodSide, undefined, true);
      for (const [ox, oy] of [
        [0, -item.h * 0.42],
        [0, item.h * 0.42],
        [-item.w * 0.42, 0],
        [item.w * 0.42, 0],
      ]) {
        veHopXoay3D(ctx, cx + ox, cy + oy, 0.68, 0.68, zBase, zBase + 0.56, goc, proj, palette, palette.chairFill, palette.rackSide);
      }
      return;
    }

    case 'may-giat-cn': {
      // Máy giặt / sấy công nghiệp lồng ngang inox (Khu Nhà giặt Tầng 10)
      veHopXoay3D(ctx, cx, cy, item.w, item.h, zBase, zBase + 1.65, goc, proj, palette, palette.wallFaceSun, palette.slabSideDark, palette.wallCapInt, true);
      const drum = chieuDiem3D(cx, cy + item.h * 0.48, zBase + 0.88, proj);
      const dr = Math.max(2.0, item.w * 0.24 * proj.scale);
      ctx.beginPath();
      ctx.arc(drum.x, drum.y, dr, 0, Math.PI * 2);
      ctx.fillStyle = palette.glassShadeTop;
      ctx.fill();
      ctx.strokeStyle = palette.wallCapExt;
      ctx.lineWidth = 1.1;
      ctx.stroke();
      return;
    }

    case 'ghe-cho':
    case 'ghe-hoi-truong':
      veHopXoay3D(
        ctx,
        cx,
        cy,
        item.w,
        item.h,
        zBase,
        zBase + (item.loai === 'ghe-hoi-truong' ? 0.92 : 0.70),
        goc,
        proj,
        palette,
        item.loai === 'ghe-hoi-truong' ? palette.zones['hanh-chinh'].borderHover : palette.slabSideMid,
        palette.slabSideDark,
      );
      return;

    case 'san-khau':
      veHopXoay3D(ctx, cx, cy, item.w, item.h, zBase, zBase + 0.65, goc, proj, palette, palette.woodTop, palette.woodSide, undefined, true);
      return;

    case 'gian-hoa': {
      const slats = Math.max(4, Math.floor(item.w / 3.0));
      for (let i = 0; i <= slats; i++) {
        const sx = item.x + (item.w * i) / slats;
        // Bóng nắng của giàn lam trên cỏ
        const sh1 = chieuDiem3D(sx + 0.8, item.y + 0.9, zBase + 0.05, proj);
        const sh2 = chieuDiem3D(sx + 0.8, item.y + item.h + 0.9, zBase + 0.05, proj);
        ctx.beginPath();
        ctx.moveTo(sh1.x, sh1.y);
        ctx.lineTo(sh2.x, sh2.y);
        ctx.strokeStyle = palette.shadowAmbient;
        ctx.lineWidth = Math.max(1.0, proj.scale * 0.18);
        ctx.stroke();

        const p1 = chieuDiem3D(sx, item.y, zBase + 2.2, proj);
        const p2 = chieuDiem3D(sx, item.y + item.h, zBase + 2.2, proj);
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.strokeStyle = palette.woodTop;
        ctx.lineWidth = Math.max(1.2, proj.scale * 0.20);
        ctx.stroke();
      }
      return;
    }

    case 'bai-xe-may': {
      // Khu kẻ ô đỗ xe máy Tầng Hầm (-3.200) kèm vạch phân ô & bóng xe xếp hàng ngay ngắn
      const bayPts: Diem2D[] = [
        [item.x, item.y],
        [item.x + item.w, item.y],
        [item.x + item.w, item.y + item.h],
        [item.x, item.y + item.h],
      ];
      veDaGiac2D(
        ctx,
        bayPts.map(([x, y]) => chieuDiem3D(x, y, zBase + 0.06, proj)),
        palette.isDark ? 'rgba(51, 65, 85, 0.42)' : 'rgba(148, 163, 184, 0.24)',
        palette.isDark ? 'rgba(148, 163, 184, 0.35)' : 'rgba(71, 85, 105, 0.36)',
        0.75,
      );
      if (item.h >= 3.2) {
        const m1 = chieuDiem3D(item.x + 0.2, cy, zBase + 0.08, proj);
        const m2 = chieuDiem3D(item.x + item.w - 0.2, cy, zBase + 0.08, proj);
        ctx.beginPath();
        ctx.moveTo(m1.x, m1.y);
        ctx.lineTo(m2.x, m2.y);
        ctx.strokeStyle = palette.isDark ? 'rgba(226, 232, 240, 0.24)' : 'rgba(71, 85, 105, 0.30)';
        ctx.lineWidth = 0.7;
        ctx.stroke();
      }
      const stalls = Math.max(3, Math.floor(item.w / 1.45));
      for (let i = 1; i < stalls; i++) {
        const sx = item.x + (item.w * i) / stalls;
        const p1 = chieuDiem3D(sx, item.y + 0.12, zBase + 0.08, proj);
        const p2 = chieuDiem3D(sx, item.y + item.h - 0.12, zBase + 0.08, proj);
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.strokeStyle = palette.isDark ? 'rgba(203, 213, 225, 0.18)' : 'rgba(71, 85, 105, 0.22)';
        ctx.lineWidth = 0.55;
        ctx.stroke();
      }
      const bikeCount = Math.min(8, Math.max(2, Math.floor(item.w / 2.8)));
      for (let i = 0; i < bikeCount; i++) {
        const bx = item.x + (item.w * (i + 0.5)) / bikeCount;
        const by = item.h >= 3.2 ? (i % 2 === 0 ? cy - item.h * 0.24 : cy + item.h * 0.24) : cy;
        veHopXoay3D(
          ctx,
          bx,
          by,
          0.62,
          Math.min(1.45, item.h * 0.42),
          zBase + 0.08,
          zBase + 0.68,
          0,
          proj,
          palette,
          i % 3 === 0 ? '#64748b' : i % 3 === 1 ? '#94a3b8' : '#475569',
          '#1e293b',
        );
      }
      return;
    }

    case 'ram-doc': {
      // Ram dốc xe máy lên/xuống (Trục I–H Tầng Hầm) với nêm dốc 3D & gờ chống trượt song song
      const diLenBenTrai = (item.goc ?? 0) === 0;
      const zTrai = diLenBenTrai ? zBase + 1.55 : zBase + 0.12;
      const zPhai = diLenBenTrai ? zBase + 0.12 : zBase + 1.55;
      const p1 = chieuDiem3D(item.x, item.y, zTrai, proj);
      const p2 = chieuDiem3D(item.x + item.w, item.y, zPhai, proj);
      const p3 = chieuDiem3D(item.x + item.w, item.y + item.h, zPhai, proj);
      const p4 = chieuDiem3D(item.x, item.y + item.h, zTrai, proj);
      const b3 = chieuDiem3D(item.x + item.w, item.y + item.h, zBase, proj);
      const b4 = chieuDiem3D(item.x, item.y + item.h, zBase, proj);
      veDaGiac2D(ctx, [b4, b3, p3, p4], palette.slabSideDark, 'rgba(0,0,0,0.16)', 0.6);
      veDaGiac2D(
        ctx,
        [p1, p2, p3, p4],
        palette.isDark ? '#334155' : '#cbd5e1',
        palette.isDark ? 'rgba(255,255,255,0.22)' : 'rgba(51, 65, 85, 0.35)',
        0.9,
      );
      const ribs = 10;
      for (let i = 1; i < ribs; i++) {
        const t = i / ribs;
        const rx = item.x + item.w * t;
        const rz = lerp(zTrai, zPhai, t) + 0.04;
        const r1 = chieuDiem3D(rx, item.y + 0.2, rz, proj);
        const r2 = chieuDiem3D(rx, item.y + item.h - 0.2, rz, proj);
        ctx.beginPath();
        ctx.moveTo(r1.x, r1.y);
        ctx.lineTo(r2.x, r2.y);
        ctx.strokeStyle = palette.isDark ? 'rgba(226, 232, 240, 0.24)' : 'rgba(51, 65, 85, 0.26)';
        ctx.lineWidth = 0.7;
        ctx.stroke();
      }
      const a1 = chieuDiem3D(item.x + item.w * (diLenBenTrai ? 0.78 : 0.22), cy, lerp(zTrai, zPhai, diLenBenTrai ? 0.78 : 0.22) + 0.08, proj);
      const a2 = chieuDiem3D(item.x + item.w * (diLenBenTrai ? 0.22 : 0.78), cy, lerp(zTrai, zPhai, diLenBenTrai ? 0.22 : 0.78) + 0.08, proj);
      ctx.beginPath();
      ctx.moveTo(a1.x, a1.y);
      ctx.lineTo(a2.x, a2.y);
      ctx.strokeStyle = palette.primary;
      ctx.lineWidth = 1.6;
      ctx.stroke();
      return;
    }

    case 'may-phat-dien': {
      // Tổ máy phát điện công nghiệp Tầng Hầm (Trục 13–14.5) kèm gờ chống tràn dầu & két tản nhiệt
      const curbPts: Diem2D[] = [
        [item.x - 0.35, item.y - 0.35],
        [item.x + item.w + 0.35, item.y - 0.35],
        [item.x + item.w + 0.35, item.y + item.h + 0.35],
        [item.x - 0.35, item.y + item.h + 0.35],
      ];
      veDaGiac2D(
        ctx,
        curbPts.map(([x, y]) => chieuDiem3D(x, y, zBase + 0.06, proj)),
        palette.isDark ? 'rgba(245, 158, 11, 0.14)' : 'rgba(245, 158, 11, 0.18)',
        '#f59e0b',
        1.1,
      );
      veHopXoay3D(ctx, cx, cy, item.w * 0.92, item.h * 0.78, zBase + 0.06, zBase + 0.42, goc, proj, palette, '#1e293b', '#0f172a', undefined, true);
      veHopXoay3D(ctx, cx + item.w * 0.06, cy, item.w * 0.72, item.h * 0.64, zBase + 0.42, zBase + 1.85, goc, proj, palette, '#0f766e', '#115e59', palette.slabRimLight);
      veHopXoay3D(ctx, cx - item.w * 0.34, cy, item.w * 0.16, item.h * 0.56, zBase + 0.42, zBase + 1.55, goc, proj, palette, '#94a3b8', '#475569');
      veHopXoay3D(ctx, cx + item.w * 0.12, cy, item.w * 0.38, item.h * 0.18, zBase + 1.85, zBase + 2.15, goc, proj, palette, '#64748b', '#334155');
      return;
    }

    case 'kiosk-boc-so': {
      // Trụ Kiosk Bốc số thứ tự (cửa Lối vào chính) hoặc Kiosk Thông tin (cạnh Quầy Hướng dẫn) của Phòng CNTT trên Tầng 1
      const rad = (goc * Math.PI) / 180;
      const ux = Math.cos(rad);
      const uy = Math.sin(rad);
      const vx = -uy;
      const vy = ux;
      const offsets = item.w >= 3.2 ? [-item.w * 0.31, 0, item.w * 0.31] : [0];
      for (const off of offsets) {
        const kx = cx + ux * off;
        const ky = cy + uy * off;
        // Quầng sáng xanh ngọc dịu hắt từ màn hình cảm ứng Kiosk xuống mặt sàn sảnh đón
        const glowPt = chieuDiem3D(kx + vx * 0.65, ky + vy * 0.65, zBase + 0.05, proj);
        const glowR = Math.max(4.5, 1.15 * proj.scale);
        const kg = ctx.createRadialGradient(glowPt.x, glowPt.y, 0, glowPt.x, glowPt.y, glowR);
        kg.addColorStop(0, palette.isDark ? 'rgba(52, 211, 153, 0.30)' : 'rgba(16, 185, 129, 0.20)');
        kg.addColorStop(1, 'rgba(16, 185, 129, 0)');
        ctx.fillStyle = kg;
        ctx.beginPath();
        ctx.arc(glowPt.x, glowPt.y, glowR, 0, Math.PI * 2);
        ctx.fill();

        // Chân đế thép sơn tĩnh điện + bóng tiếp xúc
        veHopXoay3D(
          ctx,
          kx,
          ky,
          0.95,
          0.78,
          zBase + 0.04,
          zBase + 0.22,
          goc,
          proj,
          palette,
          palette.isDark ? '#334155' : '#475569',
          '#1e293b',
          undefined,
          true,
          0.35,
        );
        // Thân trụ Kiosk trắng/bạc đứng thanh lịch
        veHopXoay3D(
          ctx,
          kx - vx * 0.06,
          ky - vy * 0.06,
          0.76,
          0.42,
          zBase + 0.22,
          zBase + 1.62,
          goc,
          proj,
          palette,
          palette.isDark ? '#e2e8f0' : '#ffffff',
          palette.isDark ? '#94a3b8' : '#cbd5e1',
          palette.primary,
        );
        // Màn hình cảm ứng sáng xanh ngọc hướng ra phía cửa Lối vào chính (bệnh nhân bước vào thấy ngay!)
        veHopXoay3D(
          ctx,
          kx + vx * 0.16,
          ky + vy * 0.16,
          0.66,
          0.16,
          zBase + 0.92,
          zBase + 1.52,
          goc,
          proj,
          palette,
          palette.isDark ? '#34d399' : '#10b981',
          palette.isDark ? '#059669' : '#047857',
          '#a7f3d0',
        );
        // Nét thanh giao diện trắng mảnh trên mặt cảm ứng Kiosk
        const uiL = chieuDiem3D(kx + vx * 0.26 - ux * 0.20, ky + vy * 0.26 - uy * 0.20, zBase + 1.32, proj);
        const uiR = chieuDiem3D(kx + vx * 0.26 + ux * 0.20, ky + vy * 0.26 + uy * 0.20, zBase + 1.32, proj);
        ctx.beginPath();
        ctx.moveTo(uiL.x, uiL.y);
        ctx.lineTo(uiR.x, uiR.y);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
        ctx.lineWidth = 1.1;
        ctx.stroke();
      }
      return;
    }
  }
}

/** Cầu thang bộ 2 vế chữ U có chiếu nghỉ + lan can trục giữa + bậc lên 3D chuẩn bản vẽ Thang 1–5 */
function veCauThangBo(
  ctx: CanvasRenderingContext2D,
  st: KhungThangBo,
  zBase: number,
  proj: ThongSoChieu,
  palette: BangMauKienTruc,
) {
  const pts: Diem2D[] = [
    [st.x, st.y],
    [st.x + st.w, st.y],
    [st.x + st.w, st.y + st.h],
    [st.x, st.y + st.h],
  ];
  veDaGiac2D(ctx, pts.map(([x, y]) => chieuDiem3D(x, y, zBase + 0.06, proj)), palette.stairBase, palette.stairStep, 0.85);

  const la3D = proj.sinP >= 0.12;
  const landingFrac = 0.25;
  const stepsPerFlight = 7;

  if (st.huong === 'doc') {
    const midX = st.x + st.w * 0.5;
    const landY = st.y + st.h * landingFrac;
    const runH = st.h * (1 - landingFrac);

    // Chiếu nghỉ ở đầu vế thang
    veDaGiac2D(
      ctx,
      [
        chieuDiem3D(st.x + 0.12, st.y + 0.12, zBase + (la3D ? 0.58 : 0.09), proj),
        chieuDiem3D(st.x + st.w - 0.12, st.y + 0.12, zBase + (la3D ? 0.58 : 0.09), proj),
        chieuDiem3D(st.x + st.w - 0.12, landY, zBase + (la3D ? 0.58 : 0.09), proj),
        chieuDiem3D(st.x + 0.12, landY, zBase + (la3D ? 0.58 : 0.09), proj),
      ],
      palette.isDark ? '#324252' : '#e6efeb',
      palette.stairStep,
      0.7,
    );

    // 2 vế bậc thang song song nâng bậc dần về phía chiếu nghỉ
    ctx.beginPath();
    for (let i = 1; i <= stepsPerFlight; i++) {
      const f = i / stepsPerFlight;
      const sy = st.y + st.h - runH * f;
      const sz = zBase + (la3D ? 0.08 + f * 0.50 : 0.08);
      const l1 = chieuDiem3D(st.x + 0.16, sy, sz, proj);
      const l2 = chieuDiem3D(midX - 0.1, sy, sz, proj);
      const r1 = chieuDiem3D(midX + 0.1, sy, zBase + (la3D ? 0.58 + (1 - f) * 0.45 : 0.08), proj);
      const r2 = chieuDiem3D(st.x + st.w - 0.16, sy, zBase + (la3D ? 0.58 + (1 - f) * 0.45 : 0.08), proj);
      ctx.moveTo(l1.x, l1.y);
      ctx.lineTo(l2.x, l2.y);
      ctx.moveTo(r1.x, r1.y);
      ctx.lineTo(r2.x, r2.y);
    }
    ctx.strokeStyle = palette.stairStep;
    ctx.lineWidth = 0.82;
    ctx.stroke();

    // Trục lan can tay vịn ngăn giữa 2 vế thang
    const sp1 = chieuDiem3D(midX, landY, zBase + (la3D ? 0.68 : 0.1), proj);
    const sp2 = chieuDiem3D(midX, st.y + st.h - 0.15, zBase + (la3D ? 0.35 : 0.1), proj);
    ctx.beginPath();
    ctx.moveTo(sp1.x, sp1.y);
    ctx.lineTo(sp2.x, sp2.y);
    ctx.strokeStyle = palette.wallCapInt;
    ctx.lineWidth = 1.4;
    ctx.stroke();
  } else {
    const midY = st.y + st.h * 0.5;
    const landX = st.x + st.w * landingFrac;
    const runW = st.w * (1 - landingFrac);

    veDaGiac2D(
      ctx,
      [
        chieuDiem3D(st.x + 0.12, st.y + 0.12, zBase + (la3D ? 0.58 : 0.09), proj),
        chieuDiem3D(landX, st.y + 0.12, zBase + (la3D ? 0.58 : 0.09), proj),
        chieuDiem3D(landX, st.y + st.h - 0.12, zBase + (la3D ? 0.58 : 0.09), proj),
        chieuDiem3D(st.x + 0.12, st.y + st.h - 0.12, zBase + (la3D ? 0.58 : 0.09), proj),
      ],
      palette.isDark ? '#324252' : '#e6efeb',
      palette.stairStep,
      0.7,
    );

    ctx.beginPath();
    for (let i = 1; i <= stepsPerFlight; i++) {
      const f = i / stepsPerFlight;
      const sx = st.x + st.w - runW * f;
      const sz = zBase + (la3D ? 0.08 + f * 0.50 : 0.08);
      const t1 = chieuDiem3D(sx, st.y + 0.16, sz, proj);
      const t2 = chieuDiem3D(sx, midY - 0.1, sz, proj);
      const b1 = chieuDiem3D(sx, midY + 0.1, zBase + (la3D ? 0.58 + (1 - f) * 0.45 : 0.08), proj);
      const b2 = chieuDiem3D(sx, st.y + st.h - 0.16, zBase + (la3D ? 0.58 + (1 - f) * 0.45 : 0.08), proj);
      ctx.moveTo(t1.x, t1.y);
      ctx.lineTo(t2.x, t2.y);
      ctx.moveTo(b1.x, b1.y);
      ctx.lineTo(b2.x, b2.y);
    }
    ctx.strokeStyle = palette.stairStep;
    ctx.lineWidth = 0.82;
    ctx.stroke();

    const sp1 = chieuDiem3D(landX, midY, zBase + (la3D ? 0.68 : 0.1), proj);
    const sp2 = chieuDiem3D(st.x + st.w - 0.15, midY, zBase + (la3D ? 0.35 : 0.1), proj);
    ctx.beginPath();
    ctx.moveTo(sp1.x, sp1.y);
    ctx.lineTo(sp2.x, sp2.y);
    ctx.strokeStyle = palette.wallCapInt;
    ctx.lineWidth = 1.4;
    ctx.stroke();
  }
}

/** Dựng nhanh 1 cột bê tông vuông 3D chuẩn giao điểm trục kết cấu CAD (siêu nhẹ, không tốn tính toán xoay) */
function veCotKetCau3D(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  zBase: number,
  cao: number,
  proj: ThongSoChieu,
  palette: BangMauKienTruc,
) {
  const hs = 0.28;
  const x0 = cx - hs;
  const x1 = cx + hs;
  const y0 = cy - hs;
  const y1 = cy + hs;
  const zTop = zBase + cao;

  const b0 = chieuDiem3D(x0, y0, zBase, proj);
  const b1 = chieuDiem3D(x1, y0, zBase, proj);
  const b2 = chieuDiem3D(x1, y1, zBase, proj);
  const b3 = chieuDiem3D(x0, y1, zBase, proj);
  const t0 = chieuDiem3D(x0, y0, zTop, proj);
  const t1 = chieuDiem3D(x1, y0, zTop, proj);
  const t2 = chieuDiem3D(x1, y1, zTop, proj);
  const t3 = chieuDiem3D(x0, y1, zTop, proj);

  // Vẽ đúng 2 mặt bên hướng về camera theo góc xoay 360°
  if (proj.cosY >= 0) {
    veDaGiac2D(ctx, [b3, b2, t2, t3], palette.wallFaceMid);
  } else {
    veDaGiac2D(ctx, [b0, b1, t1, t0], palette.wallFaceMid);
  }
  if (proj.sinY >= 0) {
    veDaGiac2D(ctx, [b1, b2, t2, t1], palette.wallFaceShade);
  } else {
    veDaGiac2D(ctx, [b0, b3, t3, t0], palette.wallFaceSun);
  }
  veDaGiac2D(ctx, [t0, t1, t2, t3], palette.wallCapExt, palette.slabRimLight, 0.45);
}

function veLoiThangMay(
  ctx: CanvasRenderingContext2D,
  shafts: Array<{ x: number; y: number; w: number; h: number }>,
  zBase: number,
  proj: ThongSoChieu,
  palette: BangMauKienTruc,
) {
  for (const s of shafts) {
    const cellH = s.h / 3;
    for (let i = 0; i < 3; i++) {
      const cy = s.y + cellH * (i + 0.5);
      veHopXoay3D(
        ctx,
        s.x + s.w * 0.5,
        cy,
        s.w - 0.25,
        cellH - 0.25,
        zBase,
        zBase + 2.35,
        0,
        proj,
        palette,
        palette.elevatorShaft,
        palette.elevatorDoor,
        palette.wallCapExt,
      );
      // Khe mở đôi cửa inox thang máy + đèn gọi tầng màu xanh ngọc mảnh
      if (proj.sinP >= 0.14 && proj.scale >= 4.5) {
        const doorX = s.x + s.w - 0.12;
        const dBot = chieuDiem3D(doorX, cy, zBase + 0.1, proj);
        const dTop = chieuDiem3D(doorX, cy, zBase + 1.95, proj);
        ctx.beginPath();
        ctx.moveTo(dBot.x, dBot.y);
        ctx.lineTo(dTop.x, dTop.y);
        ctx.strokeStyle = palette.isDark ? 'rgba(15, 23, 42, 0.72)' : 'rgba(51, 65, 85, 0.45)';
        ctx.lineWidth = 0.85;
        ctx.stroke();

        const ind = chieuDiem3D(doorX, cy, zBase + 2.12, proj);
        ctx.beginPath();
        ctx.arc(ind.x, ind.y, 1.15, 0, Math.PI * 2);
        ctx.fillStyle = palette.primary;
        ctx.fill();
      }
    }
  }
}

function veLuoiKetCauTrenSan(
  ctx: CanvasRenderingContext2D,
  daGiacSan: ReadonlyArray<Diem2D>,
  zTop: number,
  proj: ThongSoChieu,
  palette: BangMauKienTruc,
) {
  ctx.save();
  const clipPts = daGiacSan.map(([x, y]) => chieuDiem3D(x, y, zTop, proj));
  ctx.beginPath();
  ctx.moveTo(clipPts[0].x, clipPts[0].y);
  for (let i = 1; i < clipPts.length; i++) ctx.lineTo(clipPts[i].x, clipPts[i].y);
  ctx.closePath();
  ctx.clip();

  ctx.beginPath();
  for (let x = 6; x <= 96; x += 6) {
    const p1 = chieuDiem3D(x, 4, zTop, proj);
    const p2 = chieuDiem3D(x, 56, zTop, proj);
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
  }
  for (let y = 6; y <= 54; y += 6) {
    const p1 = chieuDiem3D(2, y, zTop, proj);
    const p2 = chieuDiem3D(98, y, zTop, proj);
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
  }
  ctx.strokeStyle = palette.slabGrid;
  ctx.lineWidth = 0.7;
  ctx.stroke();
  ctx.restore();
}

export interface TangRenderInput {
  thuTu: number;
  tenTang: string;
  tongMayTinh: number;
  coCanhBao: boolean;
  coHuHong: boolean;
  danhSachMaKhoa: string[];
}

/**
 * Khối nhà riêng Trung tâm Tiêm chủng (TTTC) nằm tại ô đất góc Tây-Nam sát cổng phụ & vỉa hè mặt tiền
 * (bên trái hàng cây phân cách, chốt bảo vệ và đường chạy xe Cấp cứu).
 */
const DA_GIAC_KHU_KSNK: Diem2D[] = [
  [-23.8, 53.4],
  [-11.2, 53.4],
  [-11.2, 66.4],
  [-23.8, 66.4],
];
const TAM_KHU_KSNK = { x: -17.5, y: 59.9, zRoof: 6.8 };

export interface KetQuaVeToaNha {
  diemNeoNhanTang: Array<{ thuTu: number; x: number; y: number; namTren: boolean }>;
  daGiacChieuTang: Array<{ thuTu: number; pts: Diem2D[] }>;
  daGiacChieuKhuNgoai: Array<{ maKhoaPhong: string; pts: Diem2D[] }>;
}

/**
 * CẤP 1: Toàn cảnh Tòa nhà 10 tầng chân thực + Khối nhà KSNK ngoài trời gần cổng Tây-Nam
 */
export function veToaNha10Tang3D(params: {
  ctx: CanvasRenderingContext2D;
  width: number;
  /** Chiều rộng thực toàn Canvas để tô nền liền mạch khi khung phải trượt nổi */
  canvasWidth?: number;
  height: number;
  isDark: boolean;
  camera: CameraKienTruc3D;
  explodeT: number;
  danhSachTang: TangRenderInput[];
  tangChonThuTu: number | null;
  tangHoverThuTu: number | null;
  tangNoiBatThuTu?: ReadonlySet<number>;
  /** Tập mã khoa đang lọc cô lập (chỉ hiện các tầng & vị trí của khoa đó kiểu Google Maps 3D, ẩn toàn bộ tầng/phòng khác) */
  maKhoaLocSet?: ReadonlySet<string>;
  /** Nhãn tên ngắn theo mã khoa để hiển thị ngay trên đầu ghim Google Maps 3D */
  tenKhoaTheoMa?: ReadonlyMap<string, string>;
  khuNgoaiHoverMa?: string | null;
  /** Thời gian chuyển động (giây) để tạo nước đài phun, mây nhẹ, đèn ưu tiên & xe lăn bánh khi xoay/trình diễn */
  animTime?: number;
  /** Cường độ sáng êm 0..1 khi rê chuột qua tầng (nội suy từ rAF thay vì bật tắt cứng) */
  tangHoverAlpha?: number;
}): KetQuaVeToaNha {
  const {
    ctx,
    width,
    canvasWidth,
    height,
    isDark,
    camera,
    explodeT,
    danhSachTang,
    tangChonThuTu,
    tangHoverThuTu,
    tangNoiBatThuTu,
    maKhoaLocSet,
    tenKhoaTheoMa,
    khuNgoaiHoverMa = null,
    animTime = 0,
    tangHoverAlpha = 1,
  } = params;
  const dangLocCoLap = Boolean(tangNoiBatThuTu && tangNoiBatThuTu.size > 0);

  const palette = isDark ? MAU_TOI : MAU_SANG;
  const laManHinhRong = width >= 560;

  // CHẾ ĐỘ BẢN ĐỒ VỊ TRÍ CÔ LẬP KIỂU GOOGLE MAPS 3D:
  // Chỉ dựng đúng các tầng mà khoa đang tìm có vị trí/máy, ẩn hoàn toàn các tầng và phòng khác!
  if (dangLocCoLap && tangNoiBatThuTu) {
    const tangLocList = danhSachTang.filter((t) => tangNoiBatThuTu.has(t.thuTu));
    if (tangLocList.length > 0) {
      const { proj, caoDoByThuTu, zMin, zMax } = tinhKhungCoLapToaNha({
        width,
        height,
        camera,
        laManHinhRong,
        tangLocList,
      });

      veNenStudio(ctx, canvasWidth ?? width, height, palette, false);

      const diemNeoNhanTang: KetQuaVeToaNha['diemNeoNhanTang'] = [];
      const daGiacChieuTang: KetQuaVeToaNha['daGiacChieuTang'] = [];
      const daGiacChieuKhuNgoai: KetQuaVeToaNha['daGiacChieuKhuNgoai'] = [];
      const laMatBang2D = camera.pitchDeg < 14;
      // Gom toàn bộ nhãn ghim Google Maps sang lượt vẽ sau cùng để tầng trên KHÔNG BAO GIỜ che cắt chữ của tầng dưới
      const allPinLabels: Array<{
        tipX: number;
        headTopY: number;
        nhan: string;
        pillW: number;
        cx: number;
        cy: number;
      }> = [];
      const floorBadgeBoxes: Array<{ cx: number; cy: number; w: number; h: number }> = [];

      // Trục đứng giếng thang máy kết nối trực quan giữa các tầng nổi khi có >= 2 tầng (VD: CNTT T1 <-> T2)
      if (tangLocList.length >= 2 && !laMatBang2D) {
        const pShaftBot = chieuDiem3D(58.3, 15.2, zMin + 1.65, proj);
        const pShaftTop = chieuDiem3D(58.3, 15.2, zMax - 1.65, proj);
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(pShaftBot.x, pShaftBot.y);
        ctx.lineTo(pShaftTop.x, pShaftTop.y);
        ctx.strokeStyle = isDark ? 'rgba(148, 163, 184, 0.28)' : 'rgba(15, 118, 110, 0.24)';
        ctx.lineWidth = 1.4;
        ctx.setLineDash([4, 4]);
        ctx.stroke();
        ctx.restore();
      }

      for (let i = 0; i < tangLocList.length; i++) {
        const tang = tangLocList[i];
        const caoDo = caoDoByThuTu.get(tang.thuTu)!;
        const { zBot, zTop, slabThick } = caoDo;
        const hinh = HINH_HOC_SAN_TANG[tang.thuTu];
        const daGiac = hinh?.daGiacSan ?? (tang.thuTu >= 4 ? DA_GIAC_THAP_CHU_V : DA_GIAC_KHOI_DE);
        const laHover = tang.thuTu === tangHoverThuTu;

        // 1. Tấm sàn kiến trúc gọn sạch làm khung định hướng (ẩn hoàn toàn các phòng không liên quan)
        veKhoiDaGiac3D(ctx, daGiac, zBot, zTop, proj, palette, {
          topFill: laHover ? palette.slabSelectedTop : palette.slabTop,
          topStroke: laHover
            ? palette.primary
            : isDark
              ? 'rgba(52, 211, 153, 0.48)'
              : 'rgba(14, 107, 69, 0.36)',
          topStrokeWidth: laHover ? 2.1 : 1.35,
          coKinh: false,
          laTangChon: laHover,
          veBongDay: !laMatBang2D,
          tyLeBong: i === 0 ? 0.9 : 0.45,
        });

        if (hinh) {
          veLuoiKetCauTrenSan(ctx, daGiac, zTop + 0.03, proj, palette);

          // Giếng trời thông tầng nhẹ nhàng để giữ chuẩn kết cấu thật của sàn
          if (hinh.thongTang) {
            ctx.save();
            ctx.globalAlpha = 0.72;
            for (const tt of hinh.thongTang) {
              veDaGiac2D(
                ctx,
                tt.map(([x, y]) => chieuDiem3D(x, y, zTop + 0.04, proj)),
                isDark ? '#090e13' : '#c6d6d1',
                isDark ? 'rgba(52, 211, 153, 0.36)' : 'rgba(14, 107, 69, 0.32)',
                0.85,
              );
            }
            ctx.restore();
          }

          // Hành lang chính & cụm thang máy/thang bộ dịu nhẹ để định vị ngay cánh trái/phải & lối vào
          ctx.save();
          ctx.globalAlpha = 0.62;
          for (const hl of hinh.hanhLang) {
            veDaGiac2D(
              ctx,
              hl.map(([x, y]) => chieuDiem3D(x, y, zTop + 0.04, proj)),
              palette.corridorFill,
              palette.corridorBorder,
              0.75,
            );
          }
          ctx.globalAlpha = 0.48;
          veLoiThangMay(ctx, hinh.thangMay, zTop + 0.04, proj, palette);
          for (const st of hinh.thangBo) {
            veCauThangBo(ctx, st, zTop + 0.04, proj, palette);
          }
          ctx.restore();

          // Nét mảnh khung bao ngoài + vách ngăn nội bộ dịu nhẹ để luôn nhìn đủ bố cục các phòng trên sàn tầng
          ctx.save();
          ctx.beginPath();
          for (const w of hinh.tuongChinh) {
            if (w.loai !== 'vach-ngan') continue;
            const p1 = chieuDiem3D(w.x1, w.y1, zTop + 0.055, proj);
            const p2 = chieuDiem3D(w.x2, w.y2, zTop + 0.055, proj);
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
          }
          ctx.strokeStyle = isDark ? 'rgba(203, 213, 225, 0.16)' : 'rgba(30, 41, 59, 0.14)';
          ctx.lineWidth = 0.75;
          ctx.stroke();

          ctx.beginPath();
          for (const w of hinh.tuongChinh) {
            if (w.loai === 'vach-ngan') continue;
            const p1 = chieuDiem3D(w.x1, w.y1, zTop + 0.06, proj);
            const p2 = chieuDiem3D(w.x2, w.y2, zTop + 0.06, proj);
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
          }
          ctx.strokeStyle = isDark ? 'rgba(203, 213, 225, 0.28)' : 'rgba(30, 41, 59, 0.24)';
          ctx.lineWidth = 1.15;
          ctx.stroke();
          ctx.restore();

          // Chỉ hiển thị ĐÚNG khu vực đang tìm, nhưng GIỮ NGUYÊN 100% kết cấu chi tiết bên trong (vách ngăn DWG, cửa, tường kính, cột kết cấu & nội thất!)
          const matchedEntries: Array<[string, VungKhoaKienTruc]> = [];
          for (const [ma, vung] of Object.entries(hinh.vungKhoa)) {
            if (!tang.danhSachMaKhoa.includes(ma) && !vung.khoaLienKet) continue;
            const khopLoc =
              !maKhoaLocSet ||
              maKhoaLocSet.size === 0 ||
              maKhoaLocSet.has(ma) ||
              Boolean(vung.khoaLienKet && maKhoaLocSet.has(vung.khoaLienKet.maKhoa));
            if (!khopLoc) continue;
            matchedEntries.push([ma, vung]);
          }

          // Nếu có vị trí sảnh chính Tầng 1 (Kiosk Bốc số / Kiosk Thông tin / Quầy Thẩm mỹ sát thang bộ...), vẽ mốc Lối vào chính
          if (
            tang.thuTu === 1 &&
            matchedEntries.some(([ma]) =>
              ['KIOSK', 'KIOSKTT', 'QTM_T1', 'QHD', 'QDK', 'QTN', 'QTHU'].includes(ma),
            )
          ) {
            const d1 = chieuDiem3D(72.9, 47.1, zTop + 0.1, proj);
            const d2 = chieuDiem3D(78.7, 41.3, zTop + 0.1, proj);
            ctx.save();
            ctx.beginPath();
            ctx.moveTo(d1.x, d1.y);
            ctx.lineTo(d2.x, d2.y);
            ctx.strokeStyle = isDark ? '#34d399' : '#0e7c52';
            ctx.lineWidth = 2.8;
            ctx.lineCap = 'round';
            ctx.stroke();
            ctx.restore();
          }

          // 2. Tô nền sáng nổi bật phạm vi sàn của đúng khu được chọn (không đậy hộp kín che mất kết cấu phòng bên trong)
          for (const [, vung] of matchedEntries) {
            const ptsZone = vung.daGiac.map(([x, y]) => chieuDiem3D(x, y, zTop + 0.08, proj));
            veDaGiac2D(
              ctx,
              ptsZone,
              isDark ? 'rgba(16, 185, 129, 0.26)' : 'rgba(16, 185, 129, 0.20)',
              isDark ? '#34d399' : '#059669',
              1.9,
            );
            veDaGiac2D(
              ctx,
              ptsZone,
              undefined,
              isDark ? 'rgba(255, 255, 255, 0.40)' : 'rgba(255, 255, 255, 0.72)',
              0.85,
            );
          }

          // 3. Dựng đầy đủ kết cấu chi tiết bên trong khu được chọn (vách ngăn DWG có cửa, tường kính biên, cột kết cấu, nội thất) sắp xếp chiều sâu chuẩn
          if (matchedEntries.length > 0) {
            const ketCau = layKetCauVungCoLap(tang.thuTu, hinh, matchedEntries);
            const zBase = zTop + 0.06;
            const noiThatChon: ChiTietNoiThat3D[] = [...ketCau.chiTietCongCong];
            for (const [, vung] of matchedEntries) {
              if (vung.noiThat) noiThatChon.push(...vung.noiThat);
            }

            if (laMatBang2D) {
              // Mặt bằng 2D: vẽ cột + toàn bộ tường DWG sắc nét + nội thất của đúng khu chọn
              if (ketCau.cotKetCau.length > 0) {
                const halfCol = 0.28;
                ctx.beginPath();
                for (const [cx, cy] of ketCau.cotKetCau) {
                  themTuGiacVaoPath(
                    ctx,
                    chieuDiem3D(cx - halfCol, cy - halfCol, zBase + 0.06, proj),
                    chieuDiem3D(cx + halfCol, cy - halfCol, zBase + 0.06, proj),
                    chieuDiem3D(cx + halfCol, cy + halfCol, zBase + 0.06, proj),
                    chieuDiem3D(cx - halfCol, cy + halfCol, zBase + 0.06, proj),
                  );
                }
                ctx.fillStyle = isDark ? 'rgba(203, 213, 225, 0.72)' : 'rgba(30, 41, 59, 0.62)';
                ctx.fill();
              }
              ctx.save();
              ctx.lineCap = 'round';
              ctx.lineJoin = 'round';
              ctx.beginPath();
              for (const w of ketCau.tuongGoc) {
                if (w.loai !== 'vach-ngan') continue;
                const p1 = chieuDiem3D(w.x1, w.y1, zBase + 0.08, proj);
                const p2 = chieuDiem3D(w.x2, w.y2, zBase + 0.08, proj);
                ctx.moveTo(p1.x, p1.y);
                ctx.lineTo(p2.x, p2.y);
              }
              ctx.strokeStyle = palette.wallCapInt;
              ctx.lineWidth = Math.max(1.2, 0.22 * proj.scale);
              ctx.stroke();

              ctx.beginPath();
              for (const w of ketCau.tuongGoc) {
                if (w.loai === 'vach-ngan') continue;
                const p1 = chieuDiem3D(w.x1, w.y1, zBase + 0.1, proj);
                const p2 = chieuDiem3D(w.x2, w.y2, zBase + 0.1, proj);
                ctx.moveTo(p1.x, p1.y);
                ctx.lineTo(p2.x, p2.y);
              }
              ctx.strokeStyle = palette.wallCapExt;
              ctx.lineWidth = Math.max(2.0, 0.5 * proj.scale);
              ctx.stroke();
              ctx.restore();

              for (const nt of noiThatChon) {
                veChiTietNoiThat(ctx, nt, zBase + 0.04, proj, palette);
              }
            } else {
              const queue: Array<{ depth: number; draw: () => void }> = [];
              for (const w of ketCau.tuongChiaNho) {
                const cao3D = Math.min(w.cao, w.loai === 'vach-ngan' ? 2.2 : 2.65);
                const wallRender: DoanTuong3D = cao3D === w.cao ? w : { ...w, cao: cao3D };
                const mid = chieuDiem3D(
                  (w.x1 + w.x2) * 0.5,
                  (w.y1 + w.y2) * 0.5,
                  zBase + cao3D * 0.5,
                  proj,
                );
                queue.push({
                  depth: mid.depth,
                  draw: () => veDoanTuong3D(ctx, wallRender, zBase, proj, palette),
                });
              }
              for (const [cx, cy] of ketCau.cotKetCau) {
                const mid = chieuDiem3D(cx, cy, zBase + 1.15, proj);
                queue.push({
                  depth: mid.depth,
                  draw: () => veCotKetCau3D(ctx, cx, cy, zBase, 2.3, proj, palette),
                });
              }
              for (const nt of noiThatChon) {
                const mid = chieuDiem3D(nt.x + nt.w * 0.5, nt.y + nt.h * 0.5, zBase + 0.75, proj);
                queue.push({
                  depth: mid.depth,
                  draw: () => veChiTietNoiThat(ctx, nt, zBase, proj, palette),
                });
              }
              queue.sort((a, b) => a.depth - b.depth);
              for (const item of queue) item.draw();
            }
          }

          // Vẽ thân ghim Google Maps 3D nổi thoáng trên kết cấu phòng và gom nhãn sang lượt vẽ cuối (không bị tầng trên cắt chữ)
          ctx.save();
          ctx.font = '700 10.5px Roboto, -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif';
          for (const [ma, vung] of matchedEntries) {
            const nhanGhim =
              vung.khoaLienKet?.nhanNgan ??
              tenKhoaTheoMa?.get(ma) ??
              ma;
            const pos = veGhimViTriGoogleMaps(
              ctx,
              vung.tamNhan[0],
              vung.tamNhan[1],
              zTop + 2.35,
              proj,
              isDark,
            );
            const pillW = Math.ceil(ctx.measureText(nhanGhim).width) + 14;
            allPinLabels.push({
              tipX: pos.tipX,
              headTopY: pos.headTopY,
              nhan: nhanGhim,
              pillW,
              cx: pos.tipX,
              cy: pos.headTopY - 15,
            });
          }
          ctx.restore();

          // Nhãn số tầng gọn gàng ở góc trước-trái tấm sàn (thoáng, không chạm nhãn phòng bên trong)
          const minX = daGiac.reduce((m, p) => Math.min(m, p[0]), daGiac[0][0]);
          const leftSidePts = daGiac.filter((p) => p[0] <= minX + 4);
          const cornerFrontLeft = leftSidePts.reduce(
            (best, p) => (p[1] > best[1] ? p : best),
            leftSidePts[0] ?? daGiac[0],
          );
          const badgePt = chieuDiem3D(cornerFrontLeft[0] - 3.2, cornerFrontLeft[1] - 3.5, zTop + 0.4, proj);
          const tagText = tang.thuTu === 0 ? 'TẦNG HẦM' : `TẦNG ${tang.thuTu}`;
          ctx.save();
          ctx.font = '700 10px Roboto, -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif';
          const tw = ctx.measureText(tagText).width + 14;
          const bx = Math.max(8, Math.round(badgePt.x - tw));
          const by = Math.round(badgePt.y - 10);
          ctx.beginPath();
          ctx.roundRect(bx, by, tw, 20, 10);
          ctx.fillStyle = isDark ? 'rgba(15, 23, 42, 0.88)' : 'rgba(255, 255, 255, 0.94)';
          ctx.fill();
          ctx.strokeStyle = isDark ? 'rgba(52, 211, 153, 0.55)' : 'rgba(14, 107, 69, 0.35)';
          ctx.lineWidth = 1;
          ctx.stroke();
          ctx.fillStyle = isDark ? '#34d399' : '#0e6b45';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(tagText, Math.round(bx + tw * 0.5), Math.round(by + 10.5));
          ctx.restore();
          floorBadgeBoxes.push({ cx: bx + tw * 0.5, cy: by + 10, w: tw, h: 20 });
        }

        // Đăng ký điểm neo dây nhãn & đa giác click cho đúng tầng đang hiển thị
        const anchorPt = chieuDiem3D(
          tang.thuTu >= 4 ? 92 : 97,
          tang.thuTu >= 4 ? 26 : 34,
          zBot + slabThick * 0.55,
          proj,
        );
        diemNeoNhanTang.push({ thuTu: tang.thuTu, x: anchorPt.x, y: anchorPt.y, namTren: false });
        daGiacChieuTang.push({
          thuTu: tang.thuTu,
          pts: daGiac.map(([x, y]) => {
            const pt = chieuDiem3D(x, y, zTop, proj);
            return [pt.x, pt.y] as Diem2D;
          }),
        });
      }

      // Lượt vẽ cuối: Toàn bộ nhãn tên vị trí trên đỉnh ghim Google Maps (nổi trên mọi tấm sàn + chống đè toàn cục!)
      if (allPinLabels.length > 0) {
        const rightSafeMax = laManHinhRong ? width - 228 : width - 86;
        allPinLabels.sort((a, b) => a.cx - b.cx);
        for (let pass = 0; pass < 4; pass++) {
          for (let li = 0; li < allPinLabels.length; li++) {
            const a = allPinLabels[li];
            for (let lj = li + 1; lj < allPinLabels.length; lj++) {
              const b = allPinLabels[lj];
              const reqDx = (a.pillW + b.pillW) * 0.5 + 8;
              const overlapX = reqDx - Math.abs(b.cx - a.cx);
              const overlapY = 24 - Math.abs(b.cy - a.cy);
              if (overlapX > 0 && overlapY > 0) {
                if (overlapX <= 28) {
                  a.cx -= overlapX * 0.52;
                  b.cx += overlapX * 0.52;
                } else {
                  a.cy -= 25;
                }
              }
            }
            for (const fb of floorBadgeBoxes) {
              const reqDx = (a.pillW + fb.w) * 0.5 + 8;
              const overlapX = reqDx - Math.abs(a.cx - fb.cx);
              const overlapY = 24 - Math.abs(a.cy - fb.cy);
              if (overlapX > 0 && overlapY > 0) {
                a.cy -= overlapY + 3;
              }
            }
            const maxCx = Math.max(a.pillW * 0.5 + 10, rightSafeMax - a.pillW * 0.5);
            a.cx = Math.max(a.pillW * 0.5 + 10, Math.min(maxCx, a.cx));
            a.cy = Math.max(24, Math.min(height - 58, a.cy));
          }
        }
        ctx.save();
        ctx.font = '700 10.5px Roboto, -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        for (const lb of allPinLabels) {
          const pillH = 20;
          const pillX = Math.round(lb.cx - lb.pillW * 0.5);
          const pillY = Math.round(lb.cy - pillH * 0.5);
          if (Math.hypot(lb.cx - lb.tipX, lb.cy - (lb.headTopY - 15)) > 4) {
            ctx.beginPath();
            ctx.moveTo(lb.tipX, lb.headTopY);
            ctx.lineTo(lb.cx, pillY + pillH);
            ctx.strokeStyle = isDark ? 'rgba(251, 113, 133, 0.72)' : 'rgba(225, 29, 72, 0.58)';
            ctx.lineWidth = 1.15;
            ctx.stroke();
          }
          ctx.beginPath();
          ctx.roundRect(pillX, pillY, lb.pillW, pillH, 10);
          ctx.fillStyle = isDark ? 'rgba(15, 23, 42, 0.94)' : 'rgba(255, 255, 255, 0.97)';
          ctx.fill();
          ctx.strokeStyle = isDark ? 'rgba(251, 113, 133, 0.68)' : 'rgba(225, 29, 72, 0.44)';
          ctx.lineWidth = 1.1;
          ctx.stroke();
          ctx.fillStyle = isDark ? '#f8fafc' : '#0f172a';
          ctx.fillText(lb.nhan, Math.round(lb.cx), Math.round(pillY + pillH * 0.5 + 0.5));
        }
        ctx.restore();
      }

      return { diemNeoNhanTang, daGiacChieuTang, daGiacChieuKhuNgoai };
    }
  }

  const proj = taoThongSoChieu({
    width,
    height,
    camera,
    cheDo: 'toa-nha',
    explodeT,
    laManHinhRong,
  });

  veNenStudio(ctx, canvasWidth ?? width, height, palette, true, animTime);

  // 1. Bệ khuôn viên bệnh viện đại học (sa bàn kiến trúc nổi khối với bóng đổ 3 lớp mềm & mặt bệ chuyển sáng nhẹ)
  const campusBase: Diem2D[] = [
    [-27.8, -12],
    [110, -12],
    [110, 76.2],
    [-27.8, 76.2],
  ];
  const baseTopGrad = (() => {
    const pA = chieuDiem3D(-27.8, -12, 0, proj);
    const pB = chieuDiem3D(110, 76.2, 0, proj);
    const g = ctx.createLinearGradient(pA.x, pA.y, pB.x, pB.y);
    if (isDark) {
      g.addColorStop(0, '#1b2530');
      g.addColorStop(1, '#121921');
    } else {
      g.addColorStop(0, '#eef3f0');
      g.addColorStop(1, '#dfe8e4');
    }
    return g;
  })();
  veKhoiDaGiac3D(ctx, campusBase, -3.45, 0, proj, palette, {
    topFill: baseTopGrad,
    topStroke: palette.groundBaseRim,
    topStrokeWidth: 1.25,
    sideFillOverride: palette.groundBaseSide,
    veBongDay: true,
    tyLeBong: 1.35,
  });

  // Hồ nước cảnh quan phía Tây (bên trái hàng cây đường Cấp cứu, phía sau khối TT Tiêm chủng)
  veDaGiac2D(
    ctx,
    [
      chieuDiem3D(-26.2, 3.2, 0.06, proj),
      chieuDiem3D(-10.8, 3.2, 0.06, proj),
      chieuDiem3D(-10.8, 31.8, 0.06, proj),
      chieuDiem3D(-26.2, 31.8, 0.06, proj),
    ],
    isDark ? '#1a3330' : '#7b8d72',
    isDark ? 'rgba(94, 150, 128, 0.34)' : 'rgba(92, 118, 86, 0.45)',
    0.9,
  );
  {
    const wp0 = chieuDiem3D(-25.0, 5.2, 0.08, proj);
    const wp1 = chieuDiem3D(-12.0, 5.2, 0.08, proj);
    const wp2 = chieuDiem3D(-12.0, 29.8, 0.08, proj);
    const wp3 = chieuDiem3D(-25.0, 29.8, 0.08, proj);
    const waterGrad = ctx.createLinearGradient(wp0.x, wp0.y, wp2.x, wp2.y);
    if (isDark) {
      waterGrad.addColorStop(0, '#123644');
      waterGrad.addColorStop(0.55, '#194757');
      waterGrad.addColorStop(1, '#0c232d');
    } else {
      waterGrad.addColorStop(0, '#78aab0');
      waterGrad.addColorStop(0.5, '#60969a');
      waterGrad.addColorStop(1, '#4c7e7c');
    }
    veDaGiac2D(ctx, [wp0, wp1, wp2, wp3], waterGrad);
    // Gợn sóng phản chiếu trời cực mảnh lướt nhẹ trên mặt hồ
    const waveShift = Math.sin(animTime * 1.1) * 0.55;
    veDaGiac2D(
      ctx,
      [
        chieuDiem3D(-23.2 + waveShift, 9.0, 0.1, proj),
        chieuDiem3D(-17.0 + waveShift, 9.0, 0.1, proj),
        chieuDiem3D(-13.4 + waveShift, 19.5, 0.1, proj),
        chieuDiem3D(-19.6 + waveShift, 19.5, 0.1, proj),
      ],
      isDark ? 'rgba(125, 211, 252, 0.12)' : 'rgba(255, 255, 255, 0.24)',
    );
    ctx.beginPath();
    for (let wy = 8.5; wy <= 26.5; wy += 4.2) {
      const sw = Math.sin(animTime * 1.5 + wy * 0.6) * 0.6;
      const rA = chieuDiem3D(-22.8 + sw, wy, 0.11, proj);
      const rB = chieuDiem3D(-15.5 + sw, wy, 0.11, proj);
      ctx.moveTo(rA.x, rA.y);
      ctx.lineTo(rB.x, rB.y);
    }
    ctx.strokeStyle = isDark ? 'rgba(186, 230, 253, 0.16)' : 'rgba(255, 255, 255, 0.30)';
    ctx.lineWidth = 0.7;
    ctx.stroke();
  }

  // Đường nội bộ phía Bắc (chạy sát mép Bắc Tầng Hầm, nối thông với đường chạy xe Cấp cứu bên hông Tây)
  veDaGiac2D(
    ctx,
    [
      chieuDiem3D(-7.4, -10.4, 0.05, proj),
      chieuDiem3D(105, -10.4, 0.05, proj),
      chieuDiem3D(105, -3.6, 0.05, proj),
      chieuDiem3D(-7.4, -3.6, 0.05, proj),
    ],
    palette.roadFill,
    palette.roadCurb,
    0.75,
  );
  ctx.save();
  ctx.setLineDash([5, 6]);
  ctx.beginPath();
  const rn1 = chieuDiem3D(-3.8, -7.0, 0.08, proj);
  const rn2 = chieuDiem3D(98, -7.0, 0.08, proj);
  ctx.moveTo(rn1.x, rn1.y);
  ctx.lineTo(rn2.x, rn2.y);
  ctx.strokeStyle = palette.roadDash;
  ctx.lineWidth = 0.9;
  ctx.stroke();
  ctx.restore();

  // ĐƯỜNG CHẠY XE CẤP CỨU BÊN HÔNG TÂY (chạy thẳng từ đường mặt tiền qua cổng phụ bên trái dọc sát mặt Tây khối Cấp cứu lên đường phía Bắc!)
  veDaGiac2D(
    ctx,
    [
      chieuDiem3D(-7.4, -3.6, 0.06, proj),
      chieuDiem3D(0.3, -3.6, 0.06, proj),
      chieuDiem3D(0.3, 70.6, 0.06, proj),
      chieuDiem3D(-7.4, 70.6, 0.06, proj),
    ],
    palette.roadFill,
    palette.roadCurb,
    0.8,
  );
  // Mảng kết nối mượt từ đường bên hông Tây rẽ phải vào Nhà xe mái trắng phía mặt tiền
  veDaGiac2D(
    ctx,
    [
      chieuDiem3D(-0.3, 53.2, 0.06, proj),
      chieuDiem3D(2.8, 53.2, 0.06, proj),
      chieuDiem3D(2.8, 62.4, 0.06, proj),
      chieuDiem3D(-0.3, 62.4, 0.06, proj),
    ],
    palette.roadFill,
  );
  // Vạch tim đường nét đứt trên làn chạy xe Cấp cứu bên hông Tây + ô đánh dấu vị trí dừng xe Cấp cứu
  ctx.save();
  ctx.setLineDash([5, 5]);
  ctx.beginPath();
  const rw1 = chieuDiem3D(-3.9, -2.0, 0.09, proj);
  const rw2 = chieuDiem3D(-3.9, 69.5, 0.09, proj);
  ctx.moveTo(rw1.x, rw1.y);
  ctx.lineTo(rw2.x, rw2.y);
  ctx.strokeStyle = palette.roadDash;
  ctx.lineWidth = 1.0;
  ctx.stroke();
  ctx.restore();
  // Ô đậu đón xe Cấp cứu kẻ đỏ-trắng sát vách Tây Khoa Cấp cứu (Y = 26.8..38.0)
  veDaGiac2D(
    ctx,
    [
      chieuDiem3D(-3.4, 26.8, 0.09, proj),
      chieuDiem3D(0.35, 26.8, 0.09, proj),
      chieuDiem3D(0.35, 38.0, 0.09, proj),
      chieuDiem3D(-3.4, 38.0, 0.09, proj),
    ],
    isDark ? 'rgba(220, 38, 38, 0.22)' : 'rgba(220, 38, 38, 0.12)',
    isDark ? 'rgba(248, 113, 113, 0.65)' : 'rgba(220, 38, 38, 0.55)',
    1.1,
  );
  // Mũi tên chỉ hướng màu trắng trên đường bên hông hướng thẳng vào sảnh Cấp cứu
  {
    const aTail = chieuDiem3D(-3.9, 55.2, 0.1, proj);
    const aHead = chieuDiem3D(-3.9, 50.0, 0.1, proj);
    const aLeft = chieuDiem3D(-5.0, 51.8, 0.1, proj);
    const aRight = chieuDiem3D(-2.8, 51.8, 0.1, proj);
    ctx.save();
    ctx.strokeStyle = palette.roadDash;
    ctx.lineWidth = 1.35;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(aTail.x, aTail.y);
    ctx.lineTo(aHead.x, aHead.y);
    ctx.moveTo(aLeft.x, aLeft.y);
    ctx.lineTo(aHead.x, aHead.y);
    ctx.lineTo(aRight.x, aRight.y);
    ctx.stroke();
    ctx.restore();
  }

  // Sân đón bệnh & quảng trường đường cong vào Sảnh chính ôm sát góc lũng Đông-Nam DWG (nối thẳng ra đường mặt tiền ngoài cùng)
  {
    const plA = chieuDiem3D(61.0, 27.8, 0.07, proj);
    const plB = chieuDiem3D(107.8, 70.6, 0.07, proj);
    const plazaGrad = ctx.createLinearGradient(plA.x, plA.y, plB.x, plB.y);
    if (isDark) {
      plazaGrad.addColorStop(0, '#232e39');
      plazaGrad.addColorStop(1, '#18212a');
    } else {
      plazaGrad.addColorStop(0, '#cfd8d5');
      plazaGrad.addColorStop(0.55, '#c4cecc');
      plazaGrad.addColorStop(1, '#b8c3c0');
    }
    veDaGiac2D(
      ctx,
      [
        chieuDiem3D(61.0, 52.45, 0.07, proj),
        chieuDiem3D(83.4, 36.57, 0.07, proj),
        chieuDiem3D(83.4, 27.8, 0.07, proj),
        chieuDiem3D(99.7, 27.8, 0.07, proj),
        chieuDiem3D(107.8, 35.8, 0.07, proj),
        chieuDiem3D(107.8, 70.6, 0.07, proj),
        chieuDiem3D(84.8, 70.6, 0.07, proj),
        chieuDiem3D(84.8, 62.6, 0.07, proj),
        chieuDiem3D(61.0, 62.6, 0.07, proj),
      ],
      plazaGrad,
      palette.roadCurb,
      0.85,
    );
    // Mạch đá granite lát quảng trường tinh tế trước Sảnh chính & quanh đảo đài phun nước
    ctx.beginPath();
    for (let px = 68; px <= 104; px += 6) {
      const yTop = px < 83.4 ? Math.max(40, 52.45 - (px - 67.55) * 0.92) : 34;
      const gA = chieuDiem3D(px, yTop, 0.085, proj);
      const gB = chieuDiem3D(px, px < 84.8 ? 62.2 : 69.8, 0.085, proj);
      ctx.moveTo(gA.x, gA.y);
      ctx.lineTo(gB.x, gB.y);
    }
    for (let py = 42; py <= 66; py += 6) {
      const xLeft = py > 52.45 ? 64 : 84;
      const gA = chieuDiem3D(xLeft, py, 0.085, proj);
      const gB = chieuDiem3D(106.5, py, 0.085, proj);
      ctx.moveTo(gA.x, gA.y);
      ctx.lineTo(gB.x, gB.y);
    }
    ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.04)' : 'rgba(255, 255, 255, 0.28)';
    ctx.lineWidth = 0.6;
    ctx.stroke();
  }
  // Đảo bùng binh tiểu cảnh cọ + đài phun nước xanh ngọc + bó vỉa đá granite kiến trúc 2 bậc ngay trước Sảnh chính Đông-Nam!
  {
    const segs = 28;
    const curbOuterPts: Diem2D[] = [];
    const islandPts: Diem2D[] = [];
    const poolPts: Diem2D[] = [];
    const innerRingPts: Diem2D[] = [];
    for (let k = 0; k < segs; k++) {
      const a = (k / segs) * Math.PI * 2;
      curbOuterPts.push([94.6 + Math.cos(a) * 6.35, 53.0 + Math.sin(a) * 4.85]);
      islandPts.push([94.6 + Math.cos(a) * 5.65, 53.0 + Math.sin(a) * 4.25]);
      poolPts.push([94.6 + Math.cos(a) * 3.15, 53.0 + Math.sin(a) * 2.35]);
      innerRingPts.push([94.6 + Math.cos(a) * 1.4, 53.0 + Math.sin(a) * 1.05]);
    }
    // Bóng đổ mềm quanh chân bó vỉa đảo bùng binh
    veDaGiac2D(
      ctx,
      curbOuterPts.map(([x, y]) => chieuDiem3D(x + 0.85, y + 0.7, 0.09, proj)),
      isDark ? 'rgba(0, 0, 0, 0.34)' : 'rgba(15, 32, 28, 0.12)',
    );
    // Bó vỉa đá granite sáng nổi khối sang trọng
    veKhoiDaGiac3D(ctx, curbOuterPts, 0.08, 0.34, proj, palette, {
      topFill: isDark ? '#3a4752' : '#e4e7e4',
      topStroke: isDark ? 'rgba(226, 232, 240, 0.25)' : '#ffffff',
      topStrokeWidth: 0.9,
      sideFillOverride: isDark ? '#232e38' : '#a8b4b0',
    });
    // Thảm cỏ bùng binh xanh thực vật tự nhiên chuyển sắc
    const islA = chieuDiem3D(89.0, 48.8, 0.36, proj);
    const islB = chieuDiem3D(100.2, 57.2, 0.36, proj);
    const islGrad = ctx.createLinearGradient(islA.x, islA.y, islB.x, islB.y);
    if (isDark) {
      islGrad.addColorStop(0, '#245c3e');
      islGrad.addColorStop(1, '#163c28');
    } else {
      islGrad.addColorStop(0, '#69a653');
      islGrad.addColorStop(1, '#4b833d');
    }
    veDaGiac2D(
      ctx,
      islandPts.map(([x, y]) => chieuDiem3D(x, y, 0.36, proj)),
      islGrad,
      isDark ? 'rgba(134, 239, 172, 0.22)' : 'rgba(54, 98, 46, 0.4)',
      0.85,
    );
    // Hồ đài phun nước xanh ngọc chuyển sắc sâu + vòng sóng đồng tâm lan động + tia nước phun vòm lấp lánh
    const poolA = chieuDiem3D(91.5, 50.6, 0.4, proj);
    const poolB = chieuDiem3D(97.7, 55.4, 0.4, proj);
    const poolGrad = ctx.createLinearGradient(poolA.x, poolA.y, poolB.x, poolB.y);
    if (isDark) {
      poolGrad.addColorStop(0, '#137794');
      poolGrad.addColorStop(1, '#094457');
    } else {
      poolGrad.addColorStop(0, '#44c9e6');
      poolGrad.addColorStop(0.55, '#1ea4c7');
      poolGrad.addColorStop(1, '#137d9c');
    }
    veDaGiac2D(
      ctx,
      poolPts.map(([x, y]) => chieuDiem3D(x, y, 0.4, proj)),
      poolGrad,
      isDark ? '#7dd3fc' : '#e0f2fe',
      1.1,
    );
    const rippleT = (animTime * 0.65) % 1;
    const rippleScale = 0.55 + rippleT * 0.85;
    const ripplePts: Diem2D[] = [];
    for (let k = 0; k < segs; k++) {
      const a = (k / segs) * Math.PI * 2;
      ripplePts.push([94.6 + Math.cos(a) * 1.9 * rippleScale, 53.0 + Math.sin(a) * 1.4 * rippleScale]);
    }
    veDaGiac2D(
      ctx,
      ripplePts.map(([x, y]) => chieuDiem3D(x, y, 0.23, proj)),
      undefined,
      isDark
        ? `rgba(186, 230, 253, ${((1 - rippleT) * 0.65).toFixed(2)})`
        : `rgba(255, 255, 255, ${((1 - rippleT) * 0.85).toFixed(2)})`,
      0.85,
    );
    veDaGiac2D(
      ctx,
      innerRingPts.map(([x, y]) => chieuDiem3D(x, y, 0.23, proj)),
      isDark ? 'rgba(186, 230, 253, 0.28)' : 'rgba(255, 255, 255, 0.45)',
      isDark ? '#bae6fd' : '#ffffff',
      0.7,
    );
    if (camera.pitchDeg >= 14) {
      const jetBounce = Math.sin(animTime * 4.2) * 0.14;
      const fBase = chieuDiem3D(94.6, 53.0, 0.28, proj);
      const fPeak = chieuDiem3D(94.6, 53.0, 1.92 + jetBounce, proj);
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(fBase.x, fBase.y);
      ctx.lineTo(fPeak.x, fPeak.y);
      ctx.strokeStyle = isDark ? 'rgba(224, 242, 254, 0.88)' : 'rgba(255, 255, 255, 0.96)';
      ctx.lineWidth = Math.max(1.25, proj.scale * 0.22);
      ctx.lineCap = 'round';
      ctx.stroke();

      // 6 vòng tia nước vòm tỏa đều rơi xuống mặt hồ
      for (const [ox, oy] of [
        [-1.35, 0],
        [1.35, 0],
        [0, -1.0],
        [0, 1.0],
        [-0.95, -0.72],
        [0.95, 0.72],
      ]) {
        const drop = chieuDiem3D(94.6 + ox, 53.0 + oy, 0.26, proj);
        const ctrl = chieuDiem3D(94.6 + ox * 0.54, 53.0 + oy * 0.54, 1.60 + jetBounce * 0.65, proj);
        ctx.beginPath();
        ctx.moveTo(fBase.x, fBase.y);
        ctx.quadraticCurveTo(ctrl.x, ctrl.y, drop.x, drop.y);
        ctx.strokeStyle = isDark ? 'rgba(186, 230, 253, 0.56)' : 'rgba(255, 255, 255, 0.82)';
        ctx.lineWidth = 0.85;
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(fPeak.x, fPeak.y, Math.max(1.6, proj.scale * 0.30), 0, Math.PI * 2);
      ctx.fillStyle = isDark ? 'rgba(224, 242, 254, 0.92)' : 'rgba(255, 255, 255, 0.98)';
      ctx.fill();
      ctx.restore();
    }
  }

  // Sân đệm phía sau hồ cảnh quan + nền sân lát gạch khối Trung tâm Tiêm chủng (TTTC) đặt tại ô sát cổng mặt tiền
  veDaGiac2D(
    ctx,
    [
      chieuDiem3D(-25.0, 33.8, 0.06, proj),
      chieuDiem3D(-10.0, 33.8, 0.06, proj),
      chieuDiem3D(-10.0, 52.6, 0.06, proj),
      chieuDiem3D(-25.0, 52.6, 0.06, proj),
    ],
    isDark ? '#253338' : '#dde4df',
    palette.roadCurb,
    0.6,
  );
  veDaGiac2D(
    ctx,
    [
      chieuDiem3D(-25.0, 52.6, 0.06, proj),
      chieuDiem3D(-10.0, 52.6, 0.06, proj),
      chieuDiem3D(-10.0, 68.4, 0.06, proj),
      chieuDiem3D(-25.0, 68.4, 0.06, proj),
    ],
    palette.terracePaving,
    palette.roadCurb,
    0.7,
  );

  // Thảm cỏ xanh rộng mặt tiền với vân cỏ cắt sọc tự nhiên & dải cây bụi trang trí (khớp ảnh drone thật Bệnh viện ĐH Nam Cần Thơ!)
  {
    const gl0 = chieuDiem3D(0.4, 62.8, 0.08, proj);
    const gl1 = chieuDiem3D(84.8, 62.8, 0.08, proj);
    const gl2 = chieuDiem3D(84.8, 68.4, 0.08, proj);
    const gl3 = chieuDiem3D(0.4, 68.4, 0.08, proj);
    const grassGrad = ctx.createLinearGradient(gl0.x, gl0.y, gl2.x, gl2.y);
    if (isDark) {
      grassGrad.addColorStop(0, '#1d4f34');
      grassGrad.addColorStop(1, '#143925');
    } else {
      grassGrad.addColorStop(0, '#6aa653');
      grassGrad.addColorStop(0.5, '#599645');
      grassGrad.addColorStop(1, '#4b833b');
    }
    veDaGiac2D(ctx, [gl0, gl1, gl2, gl3], grassGrad, palette.lawnBorder, 0.85);
    // Vân cỏ cắt luống đều tăm tắp tạo cảm giác sân cỏ thật thay cho mảng xanh bệt
    ctx.beginPath();
    for (let gx = 4.4; gx < 83; gx += 6.4) {
      themTuGiacVaoPath(
        ctx,
        chieuDiem3D(gx, 62.85, 0.09, proj),
        chieuDiem3D(Math.min(84.6, gx + 3.2), 62.85, 0.09, proj),
        chieuDiem3D(Math.min(84.6, gx + 3.2), 68.35, 0.09, proj),
        chieuDiem3D(gx, 68.35, 0.09, proj),
      );
    }
    ctx.fillStyle = isDark ? 'rgba(52, 211, 153, 0.06)' : 'rgba(220, 252, 180, 0.14)';
    ctx.fill();
    // Dải bồn hoa cắt tỉa trang trí thấp chạy giữa thảm cỏ (gợi đúng nhịp vườn chữ cảnh quan DNC trên ảnh drone!)
    ctx.beginPath();
    for (const [hx0, hx1] of [
      [11, 21],
      [25, 36],
      [40, 52],
      [56, 68],
      [72, 79],
    ]) {
      themTuGiacVaoPath(
        ctx,
        chieuDiem3D(hx0, 65.1, 0.12, proj),
        chieuDiem3D(hx1, 65.1, 0.12, proj),
        chieuDiem3D(hx1, 66.2, 0.12, proj),
        chieuDiem3D(hx0, 66.2, 0.12, proj),
      );
    }
    ctx.fillStyle = isDark ? 'rgba(10, 32, 20, 0.65)' : 'rgba(34, 86, 32, 0.48)';
    ctx.fill();
  }
  // Vỉa hè lát gạch hồng cam dọc mặt tiền có mạch gạch & bó vỉa sáng
  for (const [vx1, vx2] of [
    [-26.5, -7.6],
    [0.4, 84.8],
  ] as const) {
    veDaGiac2D(
      ctx,
      [
        chieuDiem3D(vx1, 68.4, 0.09, proj),
        chieuDiem3D(vx2, 68.4, 0.09, proj),
        chieuDiem3D(vx2, 70.6, 0.09, proj),
        chieuDiem3D(vx1, 70.6, 0.09, proj),
      ],
      isDark ? '#4a322e' : '#e2a996',
      isDark ? 'rgba(220, 163, 146, 0.24)' : 'rgba(154, 96, 82, 0.34)',
      0.7,
    );
    ctx.beginPath();
    for (let bx = vx1 + 3; bx < vx2 - 1; bx += 3.2) {
      const jA = chieuDiem3D(bx, 68.45, 0.10, proj);
      const jB = chieuDiem3D(bx, 70.55, 0.10, proj);
      ctx.moveTo(jA.x, jA.y);
      ctx.lineTo(jB.x, jB.y);
    }
    ctx.strokeStyle = isDark ? 'rgba(15, 23, 42, 0.24)' : 'rgba(146, 86, 68, 0.22)';
    ctx.lineWidth = 0.55;
    ctx.stroke();
  }
  // Hàng rào thép kiến trúc mảnh có trụ đứng đều nhau dọc rìa thảm cỏ mặt tiền (Y = 68.4)
  {
    const fTopA = chieuDiem3D(0.6, 68.4, 0.92, proj);
    const fTopB = chieuDiem3D(84.6, 68.4, 0.92, proj);
    const fMidA = chieuDiem3D(0.6, 68.4, 0.48, proj);
    const fMidB = chieuDiem3D(84.6, 68.4, 0.48, proj);
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(fTopA.x, fTopA.y);
    ctx.lineTo(fTopB.x, fTopB.y);
    ctx.moveTo(fMidA.x, fMidA.y);
    ctx.lineTo(fMidB.x, fMidB.y);
    for (let fx = 0.8; fx <= 84.6; fx += 4.2) {
      const pB = chieuDiem3D(fx, 68.4, 0.10, proj);
      const pT = chieuDiem3D(fx, 68.4, 0.98, proj);
      ctx.moveTo(pB.x, pB.y);
      ctx.lineTo(pT.x, pT.y);
    }
    ctx.strokeStyle = isDark ? 'rgba(203, 213, 225, 0.40)' : 'rgba(92, 106, 122, 0.50)';
    ctx.lineWidth = 0.9;
    ctx.stroke();
    ctx.restore();
  }

  // ĐƯỜNG PHỐ MẶT TIỀN NGOÀI CỔNG (chạy ngang suốt mặt tiền, kết nối liền mạch vào Cổng phụ Cấp cứu/Nhà xe bên trái & Cổng chính Đông-Nam!)
  veDaGiac2D(
    ctx,
    [
      chieuDiem3D(-26.8, 70.6, 0.06, proj),
      chieuDiem3D(108.5, 70.6, 0.06, proj),
      chieuDiem3D(108.5, 75.8, 0.06, proj),
      chieuDiem3D(-26.8, 75.8, 0.06, proj),
    ],
    palette.roadFill,
    palette.roadCurb,
    0.85,
  );
  // Vạch biên trắng mảnh 2 mép đường mặt tiền + vạch tim nét đứt sắc nét
  {
    const e1a = chieuDiem3D(-26.2, 70.92, 0.09, proj);
    const e1b = chieuDiem3D(107.8, 70.92, 0.09, proj);
    const e2a = chieuDiem3D(-26.2, 75.48, 0.09, proj);
    const e2b = chieuDiem3D(107.8, 75.48, 0.09, proj);
    ctx.beginPath();
    ctx.moveTo(e1a.x, e1a.y);
    ctx.lineTo(e1b.x, e1b.y);
    ctx.moveTo(e2a.x, e2a.y);
    ctx.lineTo(e2b.x, e2b.y);
    ctx.strokeStyle = isDark ? 'rgba(226, 232, 240, 0.14)' : 'rgba(255, 255, 255, 0.56)';
    ctx.lineWidth = 0.75;
    ctx.stroke();
  }
  ctx.save();
  ctx.setLineDash([7, 7]);
  ctx.beginPath();
  const r1 = chieuDiem3D(-24, 73.2, 0.1, proj);
  const r2 = chieuDiem3D(106, 73.2, 0.1, proj);
  ctx.moveTo(r1.x, r1.y);
  ctx.lineTo(r2.x, r2.y);
  ctx.strokeStyle = palette.roadDash;
  ctx.lineWidth = 1.15;
  ctx.stroke();
  ctx.restore();

  // Vạch qua đường trắng nối từ Nhà để xe sang Cửa Lối vào chính Sảnh đón bệnh (khớp ảnh thật!)
  for (let s = 0; s < 5; s++) {
    const sy = 55.6 + s * 1.15;
    veDaGiac2D(
      ctx,
      [
        chieuDiem3D(61.8, sy, 0.09, proj),
        chieuDiem3D(66.2, sy, 0.09, proj),
        chieuDiem3D(66.2, sy + 0.56, 0.09, proj),
        chieuDiem3D(61.8, sy + 0.56, 0.09, proj),
      ],
      palette.roadDash,
    );
  }

  const laMatBang2D = camera.pitchDeg < 14;

  // Hàm vẽ Sảnh đón xe Cấp cứu bên hông Tây + Xe cứu thương tạo khối 3D chạy vào cửa Cấp cứu
  const veSanhCapCuuBenHong = () => {
    // Bậc nền đón bệnh nhân sát cửa Cấp cứu có ánh đèn ấm hắt từ trần mái đón
    veDaGiac2D(
      ctx,
      [
        chieuDiem3D(-1.2, 27.4, 0.14, proj),
        chieuDiem3D(0.55, 27.4, 0.14, proj),
        chieuDiem3D(0.55, 37.6, 0.14, proj),
        chieuDiem3D(-1.2, 37.6, 0.14, proj),
      ],
      palette.terracePaving,
      palette.slabRimLight,
      0.75,
    );
    if (!laMatBang2D) {
      const erGlowPt = chieuDiem3D(-1.4, 32.5, 0.18, proj);
      const erR = Math.max(7, 3.2 * proj.scale);
      const erG = ctx.createRadialGradient(erGlowPt.x, erGlowPt.y, 0, erGlowPt.x, erGlowPt.y, erR);
      erG.addColorStop(0, isDark ? 'rgba(254, 240, 170, 0.30)' : 'rgba(255, 251, 235, 0.34)');
      erG.addColorStop(1, 'rgba(255, 251, 235, 0)');
      ctx.fillStyle = erG;
      ctx.beginPath();
      ctx.ellipse(erGlowPt.x, erGlowPt.y, erR, erR * 0.65, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // Xe cứu thương 3D tạo khối thực tế tiến thẳng vào Sảnh Cấp cứu
    veXeCuuThuong3D(ctx, -3.7, 40.8, proj, palette, laMatBang2D, animTime);
    // 2 trụ đỡ & Mái che đón xe Cấp cứu nhô ra từ tường bên hông Tây (Y = 27.8..37.2)
    if (!laMatBang2D) {
      for (const cy of [28.4, 36.6]) {
        veHopXoay3D(ctx, -3.15, cy, 0.38, 0.38, 0.1, 2.95, 0, proj, palette, '#e2e8f0', '#64748b');
      }
    }
    veHopXoay3D(
      ctx,
      -1.45,
      32.5,
      3.9,
      9.4,
      2.92,
      3.44,
      0,
      proj,
      palette,
      isDark ? '#d2dae3' : '#fbfdff',
      '#dc2626',
      isDark ? '#f87171' : '#b91c1c',
      !laMatBang2D,
      0.38,
    );
    // Biểu tượng chữ thập đỏ sắc nét trên nóc mái đón Cấp cứu
    veHopXoay3D(ctx, -1.6, 32.5, 1.65, 0.52, 3.45, 3.54, 0, proj, palette, '#ef4444', '#b91c1c');
    veHopXoay3D(ctx, -1.6, 32.5, 0.52, 1.65, 3.45, 3.54, 0, proj, palette, '#ef4444', '#b91c1c');
  };

  // Hàm vẽ Nhà để xe mái tôn trắng rộng dài phía mặt tiền + cổng phụ trái + đảo cọ Đông-Nam + xe ngoài đường (tự đổi chiều sâu 360°!)
  const veXeKhuonVien = () => {
    // Dải cây cảnh thấp nằm giữa tường mặt tiền khối đế (Y = 52.4) và Nhà xe mái trắng (khớp ảnh drone thật)
    for (const bx of [5, 15, 27, 39, 49, 57]) {
      veCayXanhKienTruc3D(ctx, bx, 53.5, 0.1, 2.1, proj, palette);
    }

    // NHÀ ĐỂ XE MÁI TÔN TRẮNG DÀI & RỘNG PHÍA TRƯỚC CÁNH TÂY (X = 2.0..59.2, Y = 54.6..61.8 — 57.2m × 7.2m khớp tỷ lệ ảnh drone!)
    veDaGiac2D(
      ctx,
      [
        chieuDiem3D(1.8, 54.5, 0.08, proj),
        chieuDiem3D(59.4, 54.5, 0.08, proj),
        chieuDiem3D(59.4, 61.9, 0.08, proj),
        chieuDiem3D(1.8, 61.9, 0.08, proj),
      ],
      palette.isDark ? 'rgba(6, 11, 18, 0.82)' : 'rgba(20, 32, 46, 0.34)',
      palette.roadCurb,
      0.7,
    );
    if (!laMatBang2D) {
      // 2 hàng xe máy nhiều màu thực tế đậu ngay ngắn dưới mái nhà xe
      const bikeColors: ReadonlyArray<[string, string]> = [
        ['#475569', '#0f172a'],
        ['#991b1b', '#450a0a'],
        ['#e2e8f0', '#64748b'],
        ['#1e3a8a', '#0f172a'],
        ['#334155', '#0f172a'],
      ];
      let bikeIdx = 0;
      for (let bx = 4.2; bx <= 57.2; bx += 2.55) {
        const c1 = bikeColors[bikeIdx % bikeColors.length];
        const c2 = bikeColors[(bikeIdx + 2) % bikeColors.length];
        veHopXoay3D(ctx, bx, 56.4, 0.68, 1.48, 0.1, 0.88, 0, proj, palette, c1[0], c1[1]);
        veHopXoay3D(ctx, bx + 0.8, 60.0, 0.68, 1.48, 0.1, 0.88, 0, proj, palette, c2[0], c2[1]);
        bikeIdx++;
      }
      // 2 hàng cột thép đỡ mái nhà xe trắng
      for (const px of [3.2, 12.6, 22.0, 31.4, 40.8, 50.2, 58.2]) {
        veHopXoay3D(ctx, px, 55.1, 0.34, 0.34, 0.08, 2.45, 0, proj, palette, '#cbd5e1', '#475569');
        veHopXoay3D(ctx, px, 61.3, 0.34, 0.34, 0.08, 2.45, 0, proj, palette, '#cbd5e1', '#475569');
      }
    }
    // Mái tôn trắng sáng dài 57.6m × rộng 7.4m với ánh phản xạ nắng kim loại
    veHopXoay3D(
      ctx,
      30.6,
      58.2,
      57.6,
      7.4,
      2.42,
      2.86,
      0,
      proj,
      palette,
      isDark ? '#d6dce2' : '#fcfdff',
      isDark ? '#94a3b8' : '#cbd5e1',
      isDark ? 'rgba(241, 245, 249, 0.36)' : 'rgba(100, 116, 139, 0.44)',
      !laMatBang2D,
      0.38,
    );
    // Vệt ánh sáng trời lướt nhẹ dọc mái tôn trắng
    {
      const shA = chieuDiem3D(2.0, 54.6, 2.87, proj);
      const shB = chieuDiem3D(59.2, 61.8, 2.87, proj);
      const roofSheen = ctx.createLinearGradient(shA.x, shA.y, shB.x, shB.y);
      if (isDark) {
        roofSheen.addColorStop(0, 'rgba(255, 255, 255, 0.08)');
        roofSheen.addColorStop(0.5, 'rgba(255, 255, 255, 0)');
        roofSheen.addColorStop(1, 'rgba(15, 23, 42, 0.22)');
      } else {
        roofSheen.addColorStop(0, 'rgba(255, 255, 255, 0.46)');
        roofSheen.addColorStop(0.55, 'rgba(255, 255, 255, 0.06)');
        roofSheen.addColorStop(1, 'rgba(100, 116, 139, 0.14)');
      }
      veDaGiac2D(
        ctx,
        [
          chieuDiem3D(1.8, 54.5, 2.87, proj),
          chieuDiem3D(59.4, 54.5, 2.87, proj),
          chieuDiem3D(59.4, 61.9, 2.87, proj),
          chieuDiem3D(1.8, 61.9, 2.87, proj),
        ],
        roofSheen,
      );
    }
    // Gân sóng mái tôn mảnh trên mái nhà để xe dài 57.6m
    ctx.beginPath();
    for (let rx = 4.2; rx <= 57.2; rx += 2.4) {
      const rA = chieuDiem3D(rx, 54.6, 2.88, proj);
      const rB = chieuDiem3D(rx, 61.8, 2.88, proj);
      ctx.moveTo(rA.x, rA.y);
      ctx.lineTo(rB.x, rB.y);
    }
    ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.16)' : 'rgba(148, 163, 184, 0.34)';
    ctx.lineWidth = 0.65;
    ctx.stroke();

    // Cổng phụ lối vào Cấp cứu & Nhà xe bên trái (ngay đầu đường bên hông Tây, Y = 65.0) kèm thanh chắn barie đỏ-trắng & chốt bảo vệ có cửa kính
    if (!laMatBang2D) {
      veHopXoay3D(ctx, -7.6, 65.0, 0.72, 0.72, 0.08, 3.6, 0, proj, palette, '#f1f5f9', '#64748b');
      veHopXoay3D(ctx, 0.2, 65.0, 0.72, 0.72, 0.08, 3.6, 0, proj, palette, '#f1f5f9', '#64748b');
      veHopXoay3D(ctx, -3.7, 65.0, 8.3, 0.95, 3.25, 3.9, 0, proj, palette, '#108959', '#095235', '#86efac');
      // Thanh chắn barie kiểm soát xe kẻ đỏ-trắng gọn gàng bên mép phải cổng
      const barBase = chieuDiem3D(-7.0, 65.8, 1.05, proj);
      const barTip = chieuDiem3D(-3.9, 65.8, 1.15, proj);
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(barBase.x, barBase.y);
      ctx.lineTo(barTip.x, barTip.y);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.0;
      ctx.stroke();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = '#dc2626';
      ctx.stroke();
      ctx.restore();
      // Nhà bảo vệ / kiểm soát xe nhỏ sát mép cổng trái (thân gạch đỏ, mái nhô & ô kính quan sát)
      veHopXoay3D(ctx, -8.8, 66.8, 2.15, 2.05, 0.08, 2.35, 0, proj, palette, '#c52222', '#7f1d1d', undefined, true, 0.25);
      veHopXoay3D(ctx, -8.8, 66.8, 2.55, 2.45, 2.35, 2.58, 0, proj, palette, '#e2e8f0', '#64748b');
      veDaGiac2D(
        ctx,
        [
          chieuDiem3D(-9.5, 67.86, 1.15, proj),
          chieuDiem3D(-8.1, 67.86, 1.15, proj),
          chieuDiem3D(-8.1, 67.86, 1.98, proj),
          chieuDiem3D(-9.5, 67.86, 1.98, proj),
        ],
        isDark ? 'rgba(254, 232, 168, 0.72)' : palette.glassSunTop,
      );
    }

    // 5 cây cọ tán xòe đặc trưng quanh đảo đài phun nước Đông-Nam (đung đưa nhẹ khi trình diễn)!
    for (const [px, py, ph] of [
      [90.8, 51.8, 4.4],
      [93.2, 50.0, 4.8],
      [97.2, 50.6, 4.6],
      [98.6, 53.6, 4.3],
      [92.4, 55.6, 4.1],
    ]) {
      veCayCoKienTruc3D(ctx, px, py, 0.16, ph, proj, palette, animTime);
    }
    // Hàng cây xanh cắt tỉa dọc vỉa hè mặt tiền + cột đèn đường
    for (const [tx, ty, sz] of [
      [5, 69.5, 3.0],
      [17, 69.5, 3.0],
      [29, 69.5, 3.0],
      [41, 69.5, 3.0],
      [53, 69.5, 3.0],
      [65, 69.5, 3.0],
      [77, 69.5, 3.0],
      [104, 68.0, 2.8],
    ]) {
      veCayXanhKienTruc3D(ctx, tx, ty, 0.12, sz, proj, palette);
    }
    if (!laMatBang2D) {
      for (const lx of [11, 29, 47, 65, 83]) {
        const lBase = chieuDiem3D(lx, 70.3, 0.1, proj);
        const lTop = chieuDiem3D(lx, 70.3, 3.8, proj);
        const lHead = chieuDiem3D(lx, 71.2, 3.72, proj);
        if (isDark) {
          const poolPt = chieuDiem3D(lx, 72.4, 0.08, proj);
          const lr = Math.max(9, 4.4 * proj.scale);
          const lg = ctx.createRadialGradient(poolPt.x, poolPt.y, 0, poolPt.x, poolPt.y, lr);
          lg.addColorStop(0, 'rgba(254, 224, 146, 0.30)');
          lg.addColorStop(0.55, 'rgba(251, 191, 36, 0.11)');
          lg.addColorStop(1, 'rgba(251, 191, 36, 0)');
          ctx.fillStyle = lg;
          ctx.beginPath();
          ctx.ellipse(poolPt.x, poolPt.y, lr, lr * 0.56, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.beginPath();
        ctx.moveTo(lBase.x, lBase.y);
        ctx.lineTo(lTop.x, lTop.y);
        ctx.lineTo(lHead.x, lHead.y);
        ctx.strokeStyle = isDark ? '#64748b' : '#475569';
        ctx.lineWidth = 1.1;
        ctx.lineCap = 'round';
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(lHead.x, lHead.y, isDark ? 1.9 : 1.35, 0, Math.PI * 2);
        ctx.fillStyle = isDark ? '#fde68a' : '#f8fafc';
        ctx.fill();
      }
    }

    // 2 xe ô tô tạo khối chân thực di chuyển mượt trên 2 làn đường mặt tiền ngoài cổng (lăn bánh êm khi bật Quay 360°)
    const roadSpan = 124;
    const car1X = -21 + ((63 + animTime * 4.6) % roadSpan);
    const car2X = 103 - ((13 + animTime * 3.8) % roadSpan);
    veOTo3D(ctx, car1X, 74.3, true, '#dc2626', '#991b1b', proj, palette, laMatBang2D);
    veOTo3D(ctx, car2X, 71.9, false, '#f8fafc', '#cbd5e1', proj, palette, laMatBang2D);
  };
  const matTienPhiaTruoc = proj.cosY > 0;
  if (!matTienPhiaTruoc) {
    veXeKhuonVien();
  }

  // Bóng nắng dài đa tầng thực tế của Khối đế + Khối tháp chữ V 10 tầng đổ chéo ĐÚNG hướng mặt trời (+X, +Y sang Đông-Nam!)
  if (camera.pitchDeg >= 14 && explodeT < 0.45) {
    const kFade = 1 - explodeT / 0.45;
    const contactAoPts = DA_GIAC_KHOI_DE.map(([x, y]) =>
      chieuDiem3D(x + 0.62 * kFade, y + 0.52 * kFade, 0.075, proj),
    );
    const podiumCastPts = DA_GIAC_KHOI_DE.map(([x, y]) =>
      chieuDiem3D(x + 3.6 * kFade, y + 2.8 * kFade, 0.072, proj),
    );
    const towerLongCastPts = DA_GIAC_THAP_CHU_V.map(([x, y]) =>
      chieuDiem3D(x + 8.2 * kFade, y + 6.0 * kFade, 0.07, proj),
    );
    veDaGiac2D(ctx, towerLongCastPts, palette.isDark ? 'rgba(0,0,0,0.18)' : 'rgba(12, 30, 26, 0.06)');
    veDaGiac2D(ctx, podiumCastPts, palette.isDark ? 'rgba(0,0,0,0.24)' : 'rgba(12, 30, 26, 0.095)');
    veDaGiac2D(ctx, contactAoPts, palette.isDark ? 'rgba(0,0,0,0.30)' : 'rgba(10, 24, 20, 0.13)');
  }

  // Dải cỏ hẹp ngăn giữa đường Cấp cứu bên hông Tây & khối TT Tiêm chủng (Tây) + bồn cỏ phải (Đông-Bắc)
  for (const lawn of [
    [
      [-9.8, 6.0],
      [-7.6, 6.0],
      [-7.6, 63.2],
      [-9.8, 63.2],
    ] as Diem2D[],
    [
      [99.8, 4.5],
      [105.5, 4.5],
      [105.5, 29.0],
      [99.8, 29.0],
    ] as Diem2D[],
  ]) {
    veDaGiac2D(ctx, lawn.map(([x, y]) => chieuDiem3D(x, y, 0.08, proj)), palette.lawnTop, palette.lawnBorder, 0.75);
  }

  // Hàng cây xanh thẳng tắp chạy bên trái làn đường Cấp cứu (không chặn sát vách Cấp cứu!) + cây bên Đông-Bắc
  for (const [tx, ty] of [
    [-8.7, 13],
    [-8.7, 25],
    [-8.7, 37],
    [-8.7, 49],
    [-8.7, 59],
    [102.6, 10],
    [102.6, 22],
  ]) {
    veCayXanhKienTruc3D(ctx, tx, ty, 0.08, 3.6, proj, palette);
  }

  // 2. Xếp 11 mặt sàn (Hầm B -> Tầng 10) theo đúng cao độ kiến trúc thực từng tầng & nội suy mượt Khối thật <-> Tách tầng
  const { caoDoList, topRoofZ, tangChonIdx, flatKeepAbove } = tinhCaoDoCacTangToaNha(
    danhSachTang,
    explodeT,
    tangChonThuTu,
    camera.pitchDeg,
  );

  const diemNeoNhanTang: KetQuaVeToaNha['diemNeoNhanTang'] = [];
  const daGiacChieuTang: KetQuaVeToaNha['daGiacChieuTang'] = [];
  const daGiacChieuKhuNgoai: KetQuaVeToaNha['daGiacChieuKhuNgoai'] = [];

  // Hàm vẽ Khối nhà Trung tâm Tiêm chủng (TTTC) độc lập ngoài trời + Cổng bệnh viện góc Tây-Nam
  const veKhuKsnkVaCong = () => {
    const laHoverTttc =
      khuNgoaiHoverMa === 'TTTC' || Boolean(tangNoiBatThuTu?.has(THU_TU_KHU_NGOAI));
    const zoneStyle = palette.zones['lam-sang'];
    ctx.save();
    if (dangLocCoLap && !laHoverTttc) {
      ctx.globalAlpha = 0.24;
    }

    // Bóng đổ mềm 2 lớp xuống sân ngoài trời (đồng bộ hướng nắng +X, +Y)
    if (!laMatBang2D) {
      const kksShadowFar = DA_GIAC_KHU_KSNK.map(([x, y]) =>
        chieuDiem3D(x + 2.6, y + 2.0, 0.075, proj),
      );
      const kksShadowNear = DA_GIAC_KHU_KSNK.map(([x, y]) =>
        chieuDiem3D(x + 0.8, y + 0.65, 0.08, proj),
      );
      veDaGiac2D(ctx, kksShadowFar, palette.isDark ? 'rgba(0,0,0,0.24)' : 'rgba(12, 30, 26, 0.085)');
      veDaGiac2D(ctx, kksShadowNear, palette.isDark ? 'rgba(0,0,0,0.34)' : 'rgba(10, 26, 22, 0.14)');
    }

    // Tầng 1 khối Trung tâm Tiêm chủng (mặt tường kem kiến trúc + kính đón tiếp ăn khớp tòa nhà chính)
    veKhoiDaGiac3D(ctx, DA_GIAC_KHU_KSNK, 0.08, 3.4, proj, palette, {
      topFill: palette.slabTop,
      topStroke: laHoverTttc ? palette.primary : palette.slabRimLight,
      topStrokeWidth: laHoverTttc ? 1.5 : 0.85,
      coKinh: true,
      laTangChon: laHoverTttc,
      veBongDay: false,
      thuTuTangKienTruc: 1,
    });

    // Tầng 2 + mái khối Trung tâm Tiêm chủng (đổ sáng êm khi rê chuột, có gờ mái parapet thực tế)
    veKhoiDaGiac3D(ctx, DA_GIAC_KHU_KSNK, 3.4, TAM_KHU_KSNK.zRoof, proj, palette, {
      topFill: laHoverTttc ? palette.slabSelectedTop : isDark ? '#242e38' : '#e8e5dc',
      topStroke: laHoverTttc ? palette.primary : isDark ? 'rgba(255,255,255,0.26)' : '#ffffff',
      topStrokeWidth: laHoverTttc ? 1.6 : 1.15,
      coKinh: true,
      laTangChon: laHoverTttc,
      veBongDay: false,
      thuTuTangKienTruc: 2,
    });

    // Phủ ánh màu xanh y tế dịu trên mái giúp nhận diện ngay Trung tâm Tiêm chủng ngoài trời
    veDaGiac2D(
      ctx,
      DA_GIAC_KHU_KSNK.map(([x, y]) => chieuDiem3D(x, y, TAM_KHU_KSNK.zRoof + 0.04, proj)),
      laHoverTttc ? zoneStyle.fillHover : zoneStyle.fill,
    );

    // 2 cụm kỹ thuật điều hòa / mái lấy sáng nhỏ trên mái TT Tiêm chủng
    veHopXoay3D(
      ctx,
      -20.2,
      57.2,
      3.4,
      2.6,
      TAM_KHU_KSNK.zRoof,
      TAM_KHU_KSNK.zRoof + 1.05,
      0,
      proj,
      palette,
      palette.wallCapExt,
      palette.slabSideDark,
    );
    veHopXoay3D(
      ctx,
      -14.8,
      57.2,
      3.4,
      2.6,
      TAM_KHU_KSNK.zRoof,
      TAM_KHU_KSNK.zRoof + 1.05,
      0,
      proj,
      palette,
      palette.wallCapExt,
      palette.slabSideDark,
    );

    // Mái hiên sảnh đón phía Nam khối Trung tâm Tiêm chủng hướng thẳng ra vỉa hè & đường mặt tiền
    veHopXoay3D(
      ctx,
      -17.5,
      67.15,
      5.2,
      1.5,
      2.4,
      2.85,
      0,
      proj,
      palette,
      palette.glassSunTop,
      '#0f8255',
      palette.primary,
    );

    // Đăng ký vùng bấm 3D (mái + đáy khối Trung tâm Tiêm chủng để bấm trúng ở mọi góc nhìn)
    daGiacChieuKhuNgoai.push({
      maKhoaPhong: 'TTTC',
      pts: DA_GIAC_KHU_KSNK.map(([x, y]) => {
        const pt = chieuDiem3D(x, y, TAM_KHU_KSNK.zRoof, proj);
        return [pt.x, pt.y];
      }),
    });
    daGiacChieuKhuNgoai.push({
      maKhoaPhong: 'TTTC',
      pts: DA_GIAC_KHU_KSNK.map(([x, y]) => {
        const pt = chieuDiem3D(x, y, 0.2, proj);
        return [pt.x, pt.y];
      }),
    });
    ctx.restore();

    if (dangLocCoLap && tangNoiBatThuTu?.has(THU_TU_KHU_NGOAI)) {
      veGhimViTriGoogleMaps(
        ctx,
        TAM_KHU_KSNK.x,
        TAM_KHU_KSNK.y,
        TAM_KHU_KSNK.zRoof,
        proj,
        isDark,
        tenKhoaTheoMa?.get('TTTC') ?? 'TT Tiêm chủng',
      );
    }
  };

  // Painter's Algorithm 360°: tự động vẽ Khối TT Tiêm chủng & Sảnh Cấp cứu bên hông trước/sau Tòa nhà chính theo góc xoay
  const depthKsnk = (TAM_KHU_KSNK.x - proj.worldCx) * proj.sinY + (TAM_KHU_KSNK.y - proj.worldCy) * proj.cosY;
  const depthBenHongTay = (-2.2 - proj.worldCx) * proj.sinY + (32.5 - proj.worldCy) * proj.cosY;
  const depthMain = (50 - proj.worldCx) * proj.sinY + (29 - proj.worldCy) * proj.cosY;
  const ksnkPhiaTruoc = depthKsnk >= depthMain;
  const benHongTayPhiaTruoc = depthBenHongTay >= depthMain;
  if (!ksnkPhiaTruoc) {
    veKhuKsnkVaCong();
  }
  if (!benHongTayPhiaTruoc) {
    veSanhCapCuuBenHong();
  }

  for (let idx = 0; idx < danhSachTang.length; idx++) {
    const tang = danhSachTang[idx];
    const hinh = HINH_HOC_SAN_TANG[tang.thuTu];
    const daGiac = hinh?.daGiacSan ?? (tang.thuTu >= 4 ? DA_GIAC_THAP_CHU_V : DA_GIAC_KHOI_DE);
    const laDangChon = tangChonThuTu !== null && tang.thuTu === tangChonThuTu;
    const laTangNoiBat = Boolean(tangNoiBatThuTu?.has(tang.thuTu));
    const duocToSang = laDangChon || laTangNoiBat;
    const laDangHover = tang.thuTu === tangHoverThuTu && !duocToSang;
    const caoDo = caoDoList[idx];
    const { zBot, zTop, slabThick, namTrenChon, namTren } = caoDo;

    const anchorWorldX = tang.thuTu >= 4 ? 92 : 97;
    const anchorWorldY = tang.thuTu >= 4 ? 26 : 34;
    const anchorPt = chieuDiem3D(
      anchorWorldX,
      anchorWorldY,
      tang.thuTu === 0 && explodeT < 0.08 ? -1.45 : zBot + slabThick * 0.55,
      proj,
    );
    diemNeoNhanTang.push({ thuTu: tang.thuTu, x: anchorPt.x, y: anchorPt.y, namTren });

    // Ở chế độ Bằng 2D phẳng, ẩn hoàn toàn các tầng trên tầng đang chọn để nhìn trực diện mặt bằng tầng
    if (namTrenChon && flatKeepAbove < 0.04) {
      continue;
    }

    // Ở chế độ Tổng thể (explodeT = 0), Tầng Hầm nằm gọn đúng cốt ngầm dưới sân để Tầng 1 chạm đất y ảnh thật;
    // chỉ hiện khối Hầm khi bật Tách tầng, chọn/rê chuột vào Hầm, lọc khoa Hầm, hoặc xem Bằng 2D!
    if (
      tang.thuTu === 0 &&
      explodeT < 0.04 &&
      !duocToSang &&
      !laDangHover &&
      !laMatBang2D
    ) {
      // Vẫn đăng ký vùng click nhẹ theo rìa chân ngầm phía trước để tương tác liền mạch
      daGiacChieuTang.push({
        thuTu: 0,
        pts: DA_GIAC_KHOI_DE.map(([x, y]) => {
          const pt = chieuDiem3D(x, y, -1.6, proj);
          return [pt.x, pt.y];
        }),
      });
      continue;
    }

    ctx.save();
    let layerAlpha = 1;
    if (namTrenChon) {
      const baseAboveAlpha = namTren ? lerp(0.92, 1, explodeT) : 1;
      layerAlpha *= baseAboveAlpha * flatKeepAbove;
    }
    // Chế độ lọc cô lập khoa (VD: CNTT): làm mờ kiểu kính X-ray các tầng không chứa máy của khoa đó để bật sáng hẳn các tầng có máy!
    if (dangLocCoLap && !duocToSang && !laDangHover) {
      layerAlpha *= 0.22;
    }
    if (layerAlpha < 0.999) {
      ctx.globalAlpha = layerAlpha;
    }

    // Sân thượng / Vườn mái / Mái tôn sóng ngoài trời đi kèm tầng (T3, T4 Công viên Tâm linh, T9 Công viên Hải Thượng Lãn Ông, T10)
    if (hinh?.sanThuong) {
      for (const st of hinh.sanThuong) {
        const isMaiTon = st.loai === 'mai-ton';
        const isVuon = st.loai === 'vuon-cay';
        const stTopZ = isMaiTon ? zBot + slabThick * 0.62 : zBot + slabThick * 0.28;
        veKhoiDaGiac3D(ctx, st.daGiac, zBot, stTopZ, proj, palette, {
          topFill: isVuon
            ? isDark
              ? '#243138'
              : '#dad8cf'
            : isMaiTon
              ? isDark
                ? '#364556'
                : '#9fb0be'
              : palette.terracePaving,
          topStroke: isVuon
            ? isDark
              ? 'rgba(235, 228, 210, 0.34)'
              : '#ebe5d6'
            : isMaiTon
              ? '#64748b'
              : palette.corridorBorder,
          topStrokeWidth: isVuon ? 1.55 : 0.9,
          sideFillOverride: isMaiTon ? palette.slabSideDark : isDark ? '#8b8373' : '#e4dcc8',
        });
        // Bồn cây xanh thực vật + lối dạo lát đá kiến trúc trên sân thượng (T3, T4, T9)
        if (isVuon && st.daGiac.length >= 4) {
          const cxT = st.daGiac.reduce((a, p) => a + p[0], 0) / st.daGiac.length;
          const cyT = st.daGiac.reduce((a, p) => a + p[1], 0) / st.daGiac.length;
          const insetGarden = st.daGiac.map(([x, y]) =>
            chieuDiem3D(lerp(x, cxT, 0.16), lerp(y, cyT, 0.16), stTopZ + 0.04, proj),
          );
          const gA = insetGarden[0];
          const gB = insetGarden[Math.floor(insetGarden.length / 2)];
          const roofGardenGrad = ctx.createLinearGradient(gA.x, gA.y, gB.x, gB.y);
          if (isDark) {
            roofGardenGrad.addColorStop(0, 'rgba(38, 102, 66, 0.82)');
            roofGardenGrad.addColorStop(1, 'rgba(24, 68, 44, 0.86)');
          } else {
            roofGardenGrad.addColorStop(0, 'rgba(108, 166, 86, 0.88)');
            roofGardenGrad.addColorStop(1, 'rgba(78, 134, 64, 0.90)');
          }
          veDaGiac2D(
            ctx,
            insetGarden,
            roofGardenGrad,
            isDark ? 'rgba(134, 239, 172, 0.24)' : 'rgba(60, 106, 52, 0.45)',
            0.9,
          );
          // Lối dạo đá lát sáng mảnh nằm gọn trong phạm vi vườn mái (clip chuẩn theo bồn cỏ, không tràn ra ngoài)
          if (tang.thuTu === 4 || tang.thuTu === 9) {
            const wMinX = Math.min(...st.daGiac.map((p) => p[0]));
            const wMaxX = Math.max(...st.daGiac.map((p) => p[0]));
            const wMinY = Math.min(...st.daGiac.map((p) => p[1]));
            const wMaxY = Math.max(...st.daGiac.map((p) => p[1]));
            const pWalk1 = chieuDiem3D(lerp(wMinX, wMaxX, 0.14), cyT, stTopZ + 0.06, proj);
            const pWalk2 = chieuDiem3D(lerp(wMinX, wMaxX, 0.86), cyT, stTopZ + 0.06, proj);
            const pWalk3 = chieuDiem3D(cxT, lerp(wMinY, wMaxY, 0.14), stTopZ + 0.06, proj);
            const pWalk4 = chieuDiem3D(cxT, lerp(wMinY, wMaxY, 0.86), stTopZ + 0.06, proj);
            const pCenterNode = chieuDiem3D(cxT, cyT, stTopZ + 0.065, proj);
            ctx.save();
            ctx.beginPath();
            ctx.moveTo(insetGarden[0].x, insetGarden[0].y);
            for (let gi = 1; gi < insetGarden.length; gi++) {
              ctx.lineTo(insetGarden[gi].x, insetGarden[gi].y);
            }
            ctx.closePath();
            ctx.clip();

            ctx.beginPath();
            ctx.moveTo(pWalk1.x, pWalk1.y);
            ctx.lineTo(pWalk2.x, pWalk2.y);
            ctx.moveTo(pWalk3.x, pWalk3.y);
            ctx.lineTo(pWalk4.x, pWalk4.y);
            ctx.strokeStyle = isDark ? 'rgba(226, 232, 240, 0.16)' : 'rgba(244, 240, 230, 0.58)';
            ctx.lineWidth = Math.max(1.3, proj.scale * 0.24);
            ctx.lineCap = 'round';
            ctx.stroke();

            // Nút giao đá lát tròn trung tâm công viên mái
            const nodeR = Math.max(2.4, proj.scale * 0.62);
            ctx.beginPath();
            ctx.ellipse(pCenterNode.x, pCenterNode.y, nodeR, nodeR * 0.62, 0, 0, Math.PI * 2);
            ctx.fillStyle = isDark ? 'rgba(203, 213, 225, 0.20)' : 'rgba(244, 240, 230, 0.68)';
            ctx.fill();
            ctx.restore();
          }
        }
        // Đổ bóng mềm của khối tháp chữ V xuống Vườn mái T3 & T4 đúng hướng nắng (+X, +Y)
        if (!laMatBang2D && explodeT < 0.35 && st.loai === 'vuon-cay' && (tang.thuTu === 3 || tang.thuTu === 4)) {
          const shadowPoly = (tang.thuTu === 4 ? DA_GIAC_TANG_4 : DA_GIAC_THAP_CHU_V).map(([x, y]) =>
            chieuDiem3D(x + 4.2, y + 3.4, stTopZ + 0.07, proj),
          );
          ctx.save();
          const clipP = st.daGiac.map(([x, y]) => chieuDiem3D(x, y, stTopZ + 0.07, proj));
          ctx.beginPath();
          ctx.moveTo(clipP[0].x, clipP[0].y);
          for (let ci = 1; ci < clipP.length; ci++) ctx.lineTo(clipP[ci].x, clipP[ci].y);
          ctx.closePath();
          ctx.clip();
          veDaGiac2D(ctx, shadowPoly, isDark ? 'rgba(0,0,0,0.32)' : 'rgba(12, 30, 24, 0.14)');
          ctx.restore();
        }
        // Gân sóng đứng đặc trưng của Mái tôn che Hội trường Tầng 9 (khớp tang-10.webp!)
        if (isMaiTon && st.daGiac.length >= 4) {
          const xMin = Math.min(...st.daGiac.map((p) => p[0]));
          const xMax = Math.max(...st.daGiac.map((p) => p[0]));
          const yMin = Math.min(...st.daGiac.map((p) => p[1]));
          const yMax = Math.max(...st.daGiac.map((p) => p[1]));
          const ribs = Math.max(8, Math.floor((xMax - xMin) / 1.1));
          ctx.beginPath();
          for (let r = 1; r < ribs; r++) {
            const rx = xMin + ((xMax - xMin) * r) / ribs;
            const rp1 = chieuDiem3D(rx, yMin + 0.15, stTopZ + 0.04, proj);
            const rp2 = chieuDiem3D(rx, yMax - 0.15, stTopZ + 0.04, proj);
            ctx.moveTo(rp1.x, rp1.y);
            ctx.lineTo(rp2.x, rp2.y);
          }
          ctx.strokeStyle = isDark ? 'rgba(203, 213, 225, 0.24)' : 'rgba(51, 65, 85, 0.28)';
          ctx.lineWidth = 0.75;
          ctx.stroke();
        }
      }
    }

    // Khối tầng đa giác thực kèm hệ mặt đứng chuẩn Bệnh viện ĐH Nam Cần Thơ (ánh sáng liên tục 360°, kính trượt phản xạ, phát sáng êm khi rê chuột)
    const tangGlow = duocToSang ? 1 : laDangHover ? tangHoverAlpha : 0;
    veKhoiDaGiac3D(ctx, daGiac, zBot, zTop, proj, palette, {
      topFill: duocToSang ? palette.slabSelectedTop : palette.slabTop,
      topStroke:
        tangGlow > 0.15
          ? isDark
            ? `rgba(52, 211, 153, ${(0.32 + tangGlow * 0.68).toFixed(2)})`
            : `rgba(14, 124, 82, ${(0.32 + tangGlow * 0.68).toFixed(2)})`
          : isDark
            ? 'rgba(255,255,255,0.22)'
            : 'rgba(92, 76, 48, 0.28)',
      topStrokeWidth: duocToSang ? 2.2 : laDangHover ? 1.1 + tangGlow * 0.9 : 1.05,
      coKinh: tang.thuTu >= 1,
      laTangChon: duocToSang,
      hoverGlow: tangGlow,
      veBongDay: !laMatBang2D && (explodeT > 0.25 || tang.thuTu === 1),
      thuTuTangKienTruc: tang.thuTu,
    });

    // Hiện phân khu khoa phòng gọn trên tầng đang chọn, tầng nổi bật theo bộ lọc khoa, tầng trên cùng, hoặc khi tách tầng / nhìn Bằng 2D
    if ((explodeT > 0.25 || duocToSang || idx === danhSachTang.length - 1) && hinh) {
      if (laMatBang2D && laDangChon) {
        veLuoiKetCauTrenSan(ctx, daGiac, zTop + 0.04, proj, palette);
        for (const hl of hinh.hanhLang) {
          veDaGiac2D(
            ctx,
            hl.map(([x, y]) => chieuDiem3D(x, y, zTop + 0.05, proj)),
            palette.corridorFill,
            palette.corridorBorder,
            0.9,
          );
        }
      }
      for (const [ma, vung] of Object.entries(hinh.vungKhoa)) {
        if (!tang.danhSachMaKhoa.includes(ma) && !vung.khoaLienKet) continue;
        const khopLoc =
          !maKhoaLocSet ||
          maKhoaLocSet.size === 0 ||
          maKhoaLocSet.has(ma) ||
          Boolean(vung.khoaLienKet && maKhoaLocSet.has(vung.khoaLienKet.maKhoa));
        if (dangLocCoLap && !khopLoc) continue;
        const zColor = palette.zones[vung.nhomMau];
        const ptsZone = vung.daGiac.map(([x, y]) => chieuDiem3D(x, y, zTop + 0.08, proj));
        const laKhopCachLy = dangLocCoLap && khopLoc;
        veDaGiac2D(
          ctx,
          ptsZone,
          laKhopCachLy
            ? isDark
              ? 'rgba(52, 211, 153, 0.42)'
              : 'rgba(16, 185, 129, 0.36)'
            : duocToSang
              ? zColor.fillHover
              : zColor.fill,
          laKhopCachLy
            ? isDark
              ? '#34d399'
              : '#059669'
            : duocToSang
              ? zColor.borderHover
              : zColor.border,
          laKhopCachLy ? 2.1 : duocToSang ? (laMatBang2D ? 1.8 : 1.55) : 0.8,
        );
      }
      if (laMatBang2D && laDangChon) {
        veLoiThangMay(ctx, hinh.thangMay, zTop + 0.06, proj, palette);
        for (const st of hinh.thangBo) {
          veCauThangBo(ctx, st, zTop + 0.06, proj, palette);
        }
      }
    }

    // Luôn hiện cây xanh cảnh quan trên các vườn mái / sân thượng lộ thiên (T3, T4 Công viên Tâm linh, T9 Công viên Hải Thượng Lãn Ông)
    if (hinh && (tang.thuTu === 3 || tang.thuTu === 4 || tang.thuTu === 9 || explodeT > 0.25 || laDangChon)) {
      for (const ct of hinh.chiTietCongCong) {
        if (ct.loai === 'cay-xanh') {
          const zTree =
            hinh.loaiKhoi === 'vuon-mai' || tang.thuTu === 3 || tang.thuTu === 4
              ? zBot + slabThick * 0.30
              : zTop;
          veCayXanhKienTruc3D(ctx, ct.x + ct.w * 0.5, ct.y + ct.h * 0.5, zTree, 2.7, proj, palette);
        }
      }
    }

    // Khối kỹ thuật `P. Xử lý không khí` màu kem kèm cửa chớp kỹ thuật trên mái Công viên Tâm linh Tầng 4
    if (tang.thuTu === 4 && !laMatBang2D) {
      const zTerrace4 = zBot + slabThick * 0.28;
      veHopXoay3D(
        ctx,
        10.45,
        18.0,
        6.2,
        18.2,
        zTerrace4,
        zTerrace4 + 2.45,
        0,
        proj,
        palette,
        isDark ? '#c2b9a5' : '#f2ebda',
        isDark ? '#8f8776' : '#d6cab0',
        isDark ? 'rgba(255,248,232,0.24)' : 'rgba(92,76,48,0.3)',
        true,
        0.35,
      );
      // Cửa chớp thông gió tối màu mặt trước P. Xử lý không khí
      veDaGiac2D(
        ctx,
        [
          chieuDiem3D(8.2, 27.15, zTerrace4 + 0.5, proj),
          chieuDiem3D(12.7, 27.15, zTerrace4 + 0.5, proj),
          chieuDiem3D(12.7, 27.15, zTerrace4 + 1.85, proj),
          chieuDiem3D(8.2, 27.15, zTerrace4 + 1.85, proj),
        ],
        isDark ? '#253340' : '#4b5b6b',
      );
    }

    // Tháp đầu hồi Thang 1 màu vàng cát góc Tây-Bắc vươn cao kèm khung cổng mái trên Tầng 9 (khớp ảnh chụp thật!)
    if (tang.thuTu === 9 && !laMatBang2D) {
      veHopXoay3D(
        ctx,
        18.65,
        15.9,
        3.6,
        10.4,
        zBot,
        zTop + 1.25,
        0,
        proj,
        palette,
        isDark ? '#c2aa6e' : '#e6cf91',
        isDark ? '#927e4e' : '#ccb16f',
        isDark ? 'rgba(255,248,232,0.24)' : 'rgba(92,76,48,0.28)',
        true,
        0.3,
      );
      // Ô khoét khung trời đặc trưng phía trên đỉnh tháp Thang 1 góc trái ảnh thật
      veDaGiac2D(
        ctx,
        [
          chieuDiem3D(17.5, 21.15, zTop - 0.1, proj),
          chieuDiem3D(19.8, 21.15, zTop - 0.1, proj),
          chieuDiem3D(19.8, 21.15, zTop + 0.85, proj),
          chieuDiem3D(17.5, 21.15, zTop + 0.85, proj),
        ],
        isDark ? '#0e1b26' : '#e5eff6',
      );
    }

    // Mái hiên Pergola mặt tiền Tầng 3 thanh lam kem-đồng mảnh + cột chống + chữ vàng kim sắc nét "NAM CAN THO UNIVERSITY MEDICAL CENTER"
    if (tang.thuTu === 3 && !laMatBang2D) {
      const zTerrace3 = zBot + slabThick * 0.28;
      const zPergolaBot = zBot + slabThick * 0.56;
      const zPergolaTop = zBot + slabThick * 0.78;
      for (const px of [36.2, 43.4, 50.6, 57.8, 65.0]) {
        veHopXoay3D(ctx, px, 50.4, 0.48, 0.48, zTerrace3, zPergolaBot, 0, proj, palette, '#8c5a32', '#5c381d');
      }
      veHopXoay3D(
        ctx,
        50.6,
        49.2,
        31.2,
        3.8,
        zPergolaBot,
        zPergolaTop,
        0,
        proj,
        palette,
        isDark ? '#d8d0bc' : '#faf6ec',
        isDark ? '#78502e' : '#8f5d32',
        isDark ? '#e8c468' : '#b88628',
        true,
        0.35,
      );
      // Lam gỗ/đồng song song trên mặt Pergola
      ctx.beginPath();
      for (let lx = 36.4; lx <= 64.8; lx += 1.6) {
        const lA = chieuDiem3D(lx, 47.4, zPergolaTop + 0.03, proj);
        const lB = chieuDiem3D(lx, 51.0, zPergolaTop + 0.03, proj);
        ctx.moveTo(lA.x, lA.y);
        ctx.lineTo(lB.x, lB.y);
      }
      ctx.strokeStyle = isDark ? 'rgba(120, 80, 46, 0.55)' : 'rgba(143, 93, 50, 0.48)';
      ctx.lineWidth = 0.65;
      ctx.stroke();

      if (proj.cosY > 0.15) {
        const pPL = chieuDiem3D(35.8, 51.2, zPergolaTop + 0.65, proj);
        const pPR = chieuDiem3D(65.4, 51.2, zPergolaTop + 0.65, proj);
        const pSpan = Math.hypot(pPR.x - pPL.x, pPR.y - pPL.y);
        if (pSpan >= 64) {
          const pText = 'NAM CAN THO UNIVERSITY MEDICAL CENTER';
          const angle = Math.atan2(pPR.y - pPL.y, pPR.x - pPL.x);
          ctx.save();
          ctx.translate((pPL.x + pPR.x) * 0.5, (pPL.y + pPR.y) * 0.5);
          ctx.rotate(angle);
          let fSz = Math.max(5.2, Math.min(8.4, pSpan / 23.5));
          ctx.font = `800 ${fSz.toFixed(1)}px Roboto, -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif`;
          const mw = ctx.measureText(pText).width;
          if (mw > pSpan * 0.96 && mw > 0) {
            fSz = Math.max(4.6, fSz * ((pSpan * 0.96) / mw));
            ctx.font = `800 ${fSz.toFixed(1)}px Roboto, -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif`;
          }
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          // Viền tối sâu + chữ vàng kim sắc nét nổi hẳn trên thanh Pergola sáng
          ctx.strokeStyle = isDark ? 'rgba(12, 18, 28, 0.92)' : 'rgba(72, 46, 10, 0.88)';
          ctx.lineWidth = Math.max(1.3, fSz * 0.25);
          ctx.lineJoin = 'round';
          ctx.strokeText(pText, 0, 0);
          ctx.fillStyle = isDark ? '#fde047' : '#f5b818';
          ctx.fillText(pText, 0, 0);
          ctx.restore();
        }
      }
    }

    // BỤC ĐÓN SẢNH CHÍNH BẬC TAM CẤP ĐÁ GRANITE + MÁI ĐÓN THÉP KÍNH 45° ĐÔNG-NAM (điểm nhận diện số 1 mặt tiền!)
    if (tang.thuTu === 1) {
      // Bậc tam cấp bục đón 2 lớp lát đá granite sáng trải dài dọc mặt kính vát 45°
      const podiumOuter: Diem2D[] = [
        [67.2, 52.8],
        [79.6, 40.4],
        [83.1, 43.9],
        [70.7, 56.3],
      ];
      const podiumInner: Diem2D[] = [
        [67.45, 52.6],
        [79.2, 40.85],
        [81.8, 43.45],
        [70.05, 55.2],
      ];
      veKhoiDaGiac3D(ctx, podiumOuter, zBot - 0.04, zBot + 0.26, proj, palette, {
        topFill: isDark ? '#3a4654' : '#d6dae0',
        topStroke: isDark ? 'rgba(203, 213, 225, 0.25)' : '#ffffff',
        topStrokeWidth: 0.75,
        sideFillOverride: isDark ? '#25303b' : '#94a3b8',
      });
      veKhoiDaGiac3D(ctx, podiumInner, zBot + 0.26, zBot + 0.52, proj, palette, {
        topFill: isDark ? '#4a5766' : '#e6eaef',
        topStroke: isDark ? 'rgba(226, 232, 240, 0.35)' : '#ffffff',
        topStrokeWidth: 0.8,
        sideFillOverride: isDark ? '#323f4d' : '#aeb8c4',
      });
      // Thảm lối bước đá granite sẫm dẫn thẳng từ bậc tam cấp bục đón vào cửa kính tự động Lối vào chính
      const welcomeStrip: Diem2D[] = [
        [72.2, 47.9],
        [74.9, 45.2],
        [77.9, 48.2],
        [75.2, 50.9],
      ];
      veDaGiac2D(
        ctx,
        welcomeStrip.map(([x, y]) => chieuDiem3D(x, y, zBot + 0.54, proj)),
        isDark ? '#7f1d1d' : '#991b1b',
        isDark ? 'rgba(253, 224, 152, 0.4)' : 'rgba(255, 255, 255, 0.65)',
        0.7,
      );

      const zCanopyBot = zBot + Math.min(3.5, slabThick * 0.77);
      const zCanopyTop = zCanopyBot + 0.62;
      if (!laMatBang2D) {
        // Vệt sáng ấm từ 4 cụm đèn âm trần mái đón hắt xuống bục đón sảnh chính
        veDaGiac2D(
          ctx,
          podiumInner.map(([x, y]) => chieuDiem3D(x, y, zBot + 0.55, proj)),
          isDark ? 'rgba(253, 224, 152, 0.24)' : 'rgba(255, 250, 232, 0.28)',
        );
        for (const [dx, dy] of [
          [70.8, 52.8],
          [73.7, 49.9],
          [76.6, 47.0],
          [79.4, 44.2],
        ]) {
          const dlPt = chieuDiem3D(dx, dy, zBot + 0.56, proj);
          const dr = Math.max(4.5, 1.9 * proj.scale);
          const dg = ctx.createRadialGradient(dlPt.x, dlPt.y, 0, dlPt.x, dlPt.y, dr);
          dg.addColorStop(0, isDark ? 'rgba(254, 240, 170, 0.36)' : 'rgba(255, 252, 235, 0.42)');
          dg.addColorStop(1, 'rgba(254, 240, 170, 0)');
          ctx.fillStyle = dg;
          ctx.beginPath();
          ctx.ellipse(dlPt.x, dlPt.y, dr, dr * 0.6, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        // 4 cột thép mảnh đỡ mái đón sảnh chính
        for (const [cx, cy] of [
          [70.2, 54.6],
          [73.9, 50.9],
          [77.6, 47.2],
          [81.2, 43.6],
        ]) {
          veHopXoay3D(ctx, cx, cy, 0.44, 0.44, zBot + 0.52, zCanopyBot, 0, proj, palette, '#cbd5e1', '#334155');
        }
      }
      const canopy: Diem2D[] = [
        [67.5, 52.6],
        [79.1, 41.0],
        [82.2, 44.1],
        [70.6, 55.7],
      ];
      veKhoiDaGiac3D(ctx, canopy, zCanopyBot, zCanopyTop, proj, palette, {
        topFill: isDark ? '#17384a' : '#1b4961',
        topStroke: isDark ? '#94a3b8' : '#e2e8f0',
        topStrokeWidth: 1.45,
        sideFillOverride: isDark ? '#0f172a' : '#1e293b',
        veBongDay: !laMatBang2D,
        tyLeBong: 0.56,
      });
      // Vệt phản chiếu bầu trời xiên bóng trên kính mái đón sảnh chính + khung thép mảnh
      veDaGiac2D(
        ctx,
        [
          chieuDiem3D(lerp(67.5, 79.1, 0.16), lerp(52.6, 41.0, 0.16), zCanopyTop + 0.03, proj),
          chieuDiem3D(lerp(67.5, 79.1, 0.44), lerp(52.6, 41.0, 0.44), zCanopyTop + 0.03, proj),
          chieuDiem3D(lerp(70.6, 82.2, 0.34), lerp(55.7, 44.1, 0.34), zCanopyTop + 0.03, proj),
          chieuDiem3D(lerp(70.6, 82.2, 0.08), lerp(55.7, 44.1, 0.08), zCanopyTop + 0.03, proj),
        ],
        isDark ? 'rgba(186, 230, 253, 0.16)' : 'rgba(255, 255, 255, 0.28)',
      );
      ctx.beginPath();
      for (const f of [0.25, 0.5, 0.75]) {
        const sA = chieuDiem3D(lerp(67.5, 79.1, f), lerp(52.6, 41.0, f), zCanopyTop + 0.04, proj);
        const sB = chieuDiem3D(lerp(70.6, 82.2, f), lerp(55.7, 44.1, f), zCanopyTop + 0.04, proj);
        ctx.moveTo(sA.x, sA.y);
        ctx.lineTo(sB.x, sB.y);
      }
      ctx.strokeStyle = isDark ? 'rgba(186, 230, 253, 0.38)' : 'rgba(224, 242, 254, 0.62)';
      ctx.lineWidth = 0.85;
      ctx.stroke();
    }

    const ptsScreen: Diem2D[] = daGiac.map(([x, y]) => {
      const pt = chieuDiem3D(x, y, zTop, proj);
      return [pt.x, pt.y];
    });
    daGiacChieuTang.push({ thuTu: tang.thuTu, pts: ptsScreen });

    ctx.restore();
  }

  // 3. Tum mái kỹ thuật thang máy (thẳng trục Axis 10 = 58.1) + Cụm Chiller + Biển chữ đỏ 3D trên nóc Tầng 10
  const lastIdx = Math.max(0, danhSachTang.length - 1);
  const anMaiKhiXemBang = tangChonIdx >= 0 && tangChonIdx < lastIdx && flatKeepAbove < 0.04;
  if (!anMaiKhiXemBang) {

    ctx.save();
    let roofAlpha = 1;
    if (tangChonIdx >= 0 && tangChonIdx < lastIdx) {
      roofAlpha *= flatKeepAbove;
    }
    if (dangLocCoLap && !tangNoiBatThuTu?.has(10)) {
      roofAlpha *= 0.22;
    }
    if (roofAlpha < 0.999) {
      ctx.globalAlpha = roofAlpha;
    }
    // Sàn chống thấm âm tường + gờ bờ lan can mái (parapet coping) trên nóc Tầng 10 tạo chiều sâu kiến trúc thật
    if (explodeT < 0.25) {
      const roofDeck: Diem2D[] = [
        [52.8, 13.6],
        [97.8, 13.6],
        [97.8, 35.4],
        [52.8, 35.4],
      ];
      veDaGiac2D(
        ctx,
        roofDeck.map(([x, y]) => chieuDiem3D(x, y, topRoofZ + 0.04, proj)),
        isDark ? '#293440' : '#e6e4dc',
        isDark ? 'rgba(226, 232, 240, 0.18)' : 'rgba(84, 74, 58, 0.34)',
        1.1,
      );
      // Các đường ron chia ô sàn bê tông chống thấm trên mái Tầng 10
      ctx.beginPath();
      for (let gx = 60; gx <= 92; gx += 8) {
        const pA = chieuDiem3D(gx, 13.8, topRoofZ + 0.06, proj);
        const pB = chieuDiem3D(gx, 35.2, topRoofZ + 0.06, proj);
        ctx.moveTo(pA.x, pA.y);
        ctx.lineTo(pB.x, pB.y);
      }
      ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(72, 64, 52, 0.11)';
      ctx.lineWidth = 0.65;
      ctx.stroke();
      // Cụm bồn nước kỹ thuật inox & ống thông gió nhỏ góc Đông-Bắc mái T10
      veHopXoay3D(ctx, 84.5, 16.4, 4.2, 2.6, topRoofZ + 0.04, topRoofZ + 1.15, 0, proj, palette, isDark ? '#94a3b8' : '#dde3e8', isDark ? '#475569' : '#94a3b8');
      veHopXoay3D(ctx, 91.2, 16.4, 3.2, 2.2, topRoofZ + 0.04, topRoofZ + 0.95, 0, proj, palette, isDark ? '#7d8fa2' : '#cfd8df', isDark ? '#3b4a59' : '#8596a6');
    }

    // Tum máy thang máy & mái kỹ thuật Tầng 10 màu kem/vàng cát khớp ảnh thực tế
    veHopXoay3D(
      ctx,
      58.1,
      16.7,
      13.0,
      8.2,
      topRoofZ,
      topRoofZ + 2.6,
      0,
      proj,
      palette,
      isDark ? '#b5ad9a' : '#ece3cf',
      isDark ? '#8a8272' : '#d5c7ab',
      isDark ? 'rgba(255,248,232,0.22)' : 'rgba(92,76,48,0.28)',
      !laMatBang2D,
      0.35,
    );
    // Cụm máy lạnh trung tâm Chiller kỹ thuật đặt trên mái Thang 2 (Trục 11–12, F–E) kèm 2 quạt giải nhiệt xoay mượt
    veHopXoay3D(ctx, 69.2, 16.7, 5.4, 5.2, topRoofZ, topRoofZ + 1.35, 0, proj, palette, palette.wallFaceMid, palette.slabSideDark);
    for (const fy of [15.4, 18.0]) {
      const fPt = chieuDiem3D(69.2, fy, topRoofZ + 1.38, proj);
      const fr = Math.max(2.2, 0.85 * proj.scale);
      ctx.beginPath();
      ctx.ellipse(fPt.x, fPt.y, fr, fr * 0.62, 0, 0, Math.PI * 2);
      ctx.fillStyle = isDark ? '#1e293b' : '#475569';
      ctx.fill();
      ctx.strokeStyle = isDark ? 'rgba(203, 213, 225, 0.42)' : 'rgba(255, 255, 255, 0.72)';
      ctx.lineWidth = 0.75;
      ctx.stroke();
      // 3 cánh quạt giải nhiệt bên trong (quay êm khi chạy trình diễn)
      const bladeAngle = animTime * 3.4 + fy;
      ctx.beginPath();
      for (let b = 0; b < 3; b++) {
        const a = bladeAngle + (b * Math.PI * 2) / 3;
        ctx.moveTo(fPt.x, fPt.y);
        ctx.lineTo(fPt.x + Math.cos(a) * fr * 0.78, fPt.y + Math.sin(a) * fr * 0.48);
      }
      ctx.strokeStyle = isDark ? 'rgba(148, 163, 184, 0.65)' : 'rgba(226, 232, 240, 0.72)';
      ctx.lineWidth = 0.85;
      ctx.stroke();
    }
    // Biển tên chữ đỏ nổi 3D trên nóc Tầng 10: "BỆNH VIỆN ĐẠI HỌC NAM CẦN THƠ" (tự khớp chiều rộng mái Tầng 10 ở mọi góc & mobile!)
    if (!laMatBang2D && proj.cosY > -0.15) {
      const pSignL = chieuDiem3D(51.8, 21.2, topRoofZ + 3.45, proj);
      const pSignR = chieuDiem3D(95.2, 21.2, topRoofZ + 3.45, proj);
      const pBaseL = chieuDiem3D(51.8, 21.2, topRoofZ + 0.1, proj);
      const pBaseR = chieuDiem3D(95.2, 21.2, topRoofZ + 0.1, proj);
      const spanPx = Math.hypot(pSignR.x - pSignL.x, pSignR.y - pSignL.y);
      if (spanPx >= 58) {
        // Thanh giằng thép mảnh đỡ biển chữ đỏ trên mái Tầng 10
        ctx.beginPath();
        for (const f of [0.08, 0.35, 0.65, 0.92]) {
          ctx.moveTo(lerp(pBaseL.x, pBaseR.x, f), lerp(pBaseL.y, pBaseR.y, f));
          ctx.lineTo(lerp(pSignL.x, pSignR.x, f), lerp(pSignL.y, pSignR.y, f));
        }
        ctx.strokeStyle = isDark ? 'rgba(203, 213, 225, 0.38)' : 'rgba(71, 85, 105, 0.42)';
        ctx.lineWidth = 1.0;
        ctx.stroke();

        const signText = 'BỆNH VIỆN ĐẠI HỌC NAM CẦN THƠ';
        const midX = (pSignL.x + pSignR.x) * 0.5;
        const midY = (pSignL.y + pSignR.y) * 0.5;
        const angle = Math.atan2(pSignR.y - pSignL.y, pSignR.x - pSignL.x);
        ctx.save();
        ctx.translate(midX, midY);
        ctx.rotate(angle);
        let fontSize = Math.max(7.0, Math.min(16.0, spanPx / 15.8));
        ctx.font = `800 ${fontSize.toFixed(1)}px Roboto, -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif`;
        const measuredW = ctx.measureText(signText).width;
        const maxAllowedW = spanPx * 0.96;
        if (measuredW > maxAllowedW && measuredW > 0) {
          fontSize = Math.max(6.2, fontSize * (maxAllowedW / measuredW));
          ctx.font = `800 ${fontSize.toFixed(1)}px Roboto, -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif`;
        }
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.lineJoin = 'round';
        // Quầng LED đỏ dịu về đêm bằng nét viền mờ 0ms (tránh shadowBlur tốn CPU khi xoay 60 FPS)
        if (isDark) {
          ctx.lineWidth = Math.max(3.6, fontSize * 0.46);
          ctx.strokeStyle = 'rgba(248, 113, 113, 0.28)';
          ctx.strokeText(signText, 0, 0);
        }
        ctx.fillStyle = isDark ? '#7f1d1d' : '#7a1212';
        ctx.fillText(signText, 1.2, 1.35);
        ctx.lineWidth = Math.max(1.5, fontSize * 0.20);
        ctx.strokeStyle = isDark ? 'rgba(12, 18, 28, 0.90)' : 'rgba(255, 255, 255, 0.94)';
        ctx.strokeText(signText, 0, 0);
        ctx.fillStyle = isDark ? '#f87171' : '#dc2626';
        ctx.fillText(signText, 0, 0);
        ctx.restore();
      }
    }
    ctx.restore();
  }

  // Vẽ Sảnh Cấp cứu bên hông Tây & Khối TT Tiêm chủng sau tòa nhà chính khi đứng ở góc nhìn mặt tiền / Tây-Nam
  if (benHongTayPhiaTruoc) {
    veSanhCapCuuBenHong();
  }
  if (ksnkPhiaTruoc) {
    veKhuKsnkVaCong();
  }

  // Vẽ xe mặt tiền sau khối tòa nhà khi nhìn từ phía Nam/mặt tiền (giữ đúng chiều sâu ở góc nhìn thấp 72°!)
  if (matTienPhiaTruoc) {
    veXeKhuonVien();
  }

  return { diemNeoNhanTang, daGiacChieuTang, daGiacChieuKhuNgoai };
}

export interface KhoaRenderInput {
  id: string;
  maKhoaPhong: string;
  tenKhoaPhong: string;
  tongMayTinh: number;
  huHong: number;
  dangSuaChua: number;
}

export interface KetQuaVeMatCatTang {
  viTriNhanKhoa: Array<{ khoaId: string; maKhoaPhong: string; x: number; y: number }>;
  daGiacChieuKhoa: Array<{ khoaId: string; pts: Diem2D[] }>;
}

/** Cache tường chia nhỏ & tọa độ cột kết cấu lưới trục DWG theo từng tầng để giữ 60–120 FPS mượt tuyệt đối */
const CACHE_TUONG_CHIA_NHO_TANG = new Map<number, DoanTuong3D[]>();
const CACHE_COT_KET_CAU_TANG = new Map<number, Diem2D[]>();

function layTuongChiaNhoTang(thuTuTang: number, hinh: HinhHocSanTangCad, tatCaVachNoiBo: DoanTuong3D[]): DoanTuong3D[] {
  if (tatCaVachNoiBo.length === 0) {
    const cached = CACHE_TUONG_CHIA_NHO_TANG.get(thuTuTang);
    if (cached) return cached;
    const computed = hinh.tuongChinh.flatMap((w) => chiaNhoDoanTuong(w, 5.2));
    CACHE_TUONG_CHIA_NHO_TANG.set(thuTuTang, computed);
    return computed;
  }
  const base = CACHE_TUONG_CHIA_NHO_TANG.get(thuTuTang) ?? (() => {
    const computed = hinh.tuongChinh.flatMap((w) => chiaNhoDoanTuong(w, 5.2));
    CACHE_TUONG_CHIA_NHO_TANG.set(thuTuTang, computed);
    return computed;
  })();
  return [...base, ...tatCaVachNoiBo.flatMap((w) => chiaNhoDoanTuong(w, 5.2))];
}

function layCotKetCauTang(thuTuTang: number, hinh: HinhHocSanTangCad): Diem2D[] {
  const cached = CACHE_COT_KET_CAU_TANG.get(thuTuTang);
  if (cached) return cached;
  const cols: Diem2D[] = [];
  for (const ax of TRUC_NGANG_CAD) {
    for (const ay of TRUC_DOC_CAD) {
      if (!diemTrongDaGiac(ax.x, ay.y, hinh.daGiacSan)) continue;
      if (hinh.thongTang?.some((tt) => diemTrongDaGiac(ax.x, ay.y, tt))) continue;
      if (
        hinh.thangMay.some(
          (s) => ax.x >= s.x - 0.35 && ax.x <= s.x + s.w + 0.35 && ay.y >= s.y - 0.35 && ay.y <= s.y + s.h + 0.35,
        )
      ) {
        continue;
      }
      if (
        hinh.thangBo.some(
          (s) => ax.x >= s.x - 0.35 && ax.x <= s.x + s.w + 0.35 && ay.y >= s.y - 0.35 && ay.y <= s.y + s.h + 0.35,
        )
      ) {
        continue;
      }
      cols.push([ax.x, ay.y]);
    }
  }
  CACHE_COT_KET_CAU_TANG.set(thuTuTang, cols);
  return cols;
}

interface KhungDaGiac {
  poly: Diem2D[];
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

interface KetCauVungCoLap {
  tuongGoc: DoanTuong3D[];
  tuongChiaNho: DoanTuong3D[];
  cotKetCau: Diem2D[];
  chiTietCongCong: ChiTietNoiThat3D[];
}

const CACHE_KET_CAU_CO_LAP = new Map<string, KetCauVungCoLap>();

function khoangCachDiemDenDoan2D(
  px: number,
  py: number,
  ax: number,
  ay: number,
  bx: number,
  by: number,
): number {
  const dx = bx - ax;
  const dy = by - ay;
  const lenSq = dx * dx + dy * dy;
  if (lenSq <= 1e-8) return Math.hypot(px - ax, py - ay);
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / lenSq));
  return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
}

function kiemTraDiemTrongKhung(
  px: number,
  py: number,
  khung: KhungDaGiac,
  margin: number,
): { benTrong: boolean; ganBien: boolean } {
  if (
    px < khung.minX - margin ||
    px > khung.maxX + margin ||
    py < khung.minY - margin ||
    py > khung.maxY + margin
  ) {
    return { benTrong: false, ganBien: false };
  }
  if (diemTrongDaGiac(px, py, khung.poly)) {
    return { benTrong: true, ganBien: true };
  }
  const n = khung.poly.length;
  for (let i = 0; i < n; i++) {
    const a = khung.poly[i];
    const b = khung.poly[(i + 1) % n];
    if (khoangCachDiemDenDoan2D(px, py, a[0], a[1], b[0], b[1]) <= margin) {
      return { benTrong: false, ganBien: true };
    }
  }
  return { benTrong: false, ganBien: false };
}

/**
 * Trích xuất & cắt gọn ĐÚNG kết cấu kiến trúc thật từ bản vẽ DWG (vách ngăn nội bộ có cửa, tường bao/kính chạm vùng chọn,
 * cột kết cấu lưới trục & nội thất bên trong) của riêng các vùng đang lọc cô lập, ẩn hoàn toàn phần ngoài!
 */
function layKetCauVungCoLap(
  thuTuTang: number,
  hinh: HinhHocSanTangCad,
  matchedEntries: Array<[string, VungKhoaKienTruc]>,
): KetCauVungCoLap {
  const key = `${thuTuTang}|${matchedEntries
    .map(([ma]) => ma)
    .sort()
    .join(',')}`;
  const cached = CACHE_KET_CAU_CO_LAP.get(key);
  if (cached) return cached;

  const khungList: KhungDaGiac[] = matchedEntries.map(([, v]) => {
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    for (const [px, py] of v.daGiac) {
      if (px < minX) minX = px;
      if (px > maxX) maxX = px;
      if (py < minY) minY = py;
      if (py > maxY) maxY = py;
    }
    return { poly: v.daGiac, minX, maxX, minY, maxY };
  });

  const diemGanCacVung = (px: number, py: number, margin: number): { benTrong: boolean; ganBien: boolean } => {
    let ganBien = false;
    for (const k of khungList) {
      const st = kiemTraDiemTrongKhung(px, py, k, margin);
      if (st.benTrong) return { benTrong: true, ganBien: true };
      if (st.ganBien) ganBien = true;
    }
    return { benTrong: false, ganBien };
  };

  const tuongGoc: DoanTuong3D[] = [];

  for (const w of hinh.tuongChinh) {
    const len = Math.hypot(w.x2 - w.x1, w.y2 - w.y1);
    if (len < 0.05) continue;
    const margin = w.loai === 'vach-ngan' ? 0.30 : 0.58;
    const wMinX = Math.min(w.x1, w.x2);
    const wMaxX = Math.max(w.x1, w.x2);
    const wMinY = Math.min(w.y1, w.y2);
    const wMaxY = Math.max(w.y1, w.y2);

    // Loại nhanh theo AABB tổng của các vùng được chọn
    const coKhaNangCham = khungList.some(
      (k) =>
        wMaxX >= k.minX - margin &&
        wMinX <= k.maxX + margin &&
        wMaxY >= k.minY - margin &&
        wMinY <= k.maxY + margin,
    );
    if (!coKhaNangCham) continue;

    const steps = Math.max(1, Math.ceil(len / 0.24));
    let runStart = -1;
    const flushRun = (startIdx: number, endIdx: number) => {
      const t0 = startIdx / steps;
      const t1 = endIdx / steps;
      const sx1 = w.x1 + (w.x2 - w.x1) * t0;
      const sy1 = w.y1 + (w.y2 - w.y1) * t0;
      const sx2 = w.x1 + (w.x2 - w.x1) * t1;
      const sy2 = w.y1 + (w.y2 - w.y1) * t1;
      const segLen = Math.hypot(sx2 - sx1, sy2 - sy1);
      if (segLen < 0.2) return;
      // Loại mẩu tường ngắn cắt vuông góc từ phòng hàng xóm bên ngoài chỉ chạm biên trong khoảng margin
      const midSt = diemGanCacVung((sx1 + sx2) * 0.5, (sy1 + sy2) * 0.5, margin);
      if (!midSt.benTrong && segLen <= margin * 1.65) return;
      tuongGoc.push({ ...w, x1: sx1, y1: sy1, x2: sx2, y2: sy2 });
    };

    for (let s = 0; s < steps; s++) {
      const tMid = (s + 0.5) / steps;
      const mx = w.x1 + (w.x2 - w.x1) * tMid;
      const my = w.y1 + (w.y2 - w.y1) * tMid;
      const giu = diemGanCacVung(mx, my, margin).ganBien;
      if (giu && runStart < 0) {
        runStart = s;
      } else if (!giu && runStart >= 0) {
        flushRun(runStart, s);
        runStart = -1;
      }
    }
    if (runStart >= 0) {
      flushRun(runStart, steps);
    }
  }

  for (const [, v] of matchedEntries) {
    if (v.vachNoiBo) tuongGoc.push(...v.vachNoiBo);
  }

  const allCols = layCotKetCauTang(thuTuTang, hinh);
  const cotKetCau = allCols.filter(([cx, cy]) => diemGanCacVung(cx, cy, 0.45).ganBien);
  const chiTietCongCong = hinh.chiTietCongCong.filter((it) =>
    diemGanCacVung(it.x + it.w * 0.5, it.y + it.h * 0.5, 0.35).benTrong,
  );
  const tuongChiaNho = tuongGoc.flatMap((w) => chiaNhoDoanTuong(w, 4.8));

  const res: KetCauVungCoLap = { tuongGoc, tuongChiaNho, cotKetCau, chiTietCongCong };
  CACHE_KET_CAU_CO_LAP.set(key, res);
  return res;
}

/**
 * CẤP 2: Mặt cắt kiến trúc từng tầng tỷ lệ thật 100m × 58m (tường cắt lửng AO, cột DWG, hành lang, thang máy, nội thất, Hover Spotlight)
 */
export function veMatCatTang3D(params: {
  ctx: CanvasRenderingContext2D;
  width: number;
  /** Chiều rộng thực toàn Canvas để tô nền liền mạch khi khung phải trượt nổi */
  canvasWidth?: number;
  height: number;
  isDark: boolean;
  camera: CameraKienTruc3D;
  thuTuTang: number;
  khoaList: KhoaRenderInput[];
  khoaHoverId: string | null;
  /** ID khoa/phòng đang được định vị từ tìm kiếm hoặc chấm lần 1 để làm nổi bật đường bao & cô lập mặt bằng riêng trên sàn tầng */
  khoaDinhViId?: string | null;
  /** Khi bật cùng `khoaDinhViId`: chỉ hiển thị kết cấu mặt bằng của riêng phòng được chọn (ẩn các phòng khác xung quanh) */
  coLapVungDinhVi?: boolean;
  /** Danh sách mã khoa hiện hữu trên toàn bệnh viện để hỗ trợ phân khu liên kết xuyên tầng (VD: Kiosk T1 -> PCNTT T2) */
  tatCaMaKhoaHienCo?: ReadonlySet<string>;
  /** Tập mã khoa đang lọc cô lập trên Cấp 2 (làm dịu hẳn các khoa khác, bật sáng vùng phòng & Kiosk thuộc khoa đang lọc) */
  maKhoaLocSet?: ReadonlySet<string>;
}): KetQuaVeMatCatTang {
  const {
    ctx,
    width,
    canvasWidth,
    height,
    isDark,
    camera,
    thuTuTang,
    khoaList,
    khoaHoverId,
    khoaDinhViId,
    coLapVungDinhVi = false,
    tatCaMaKhoaHienCo,
    maKhoaLocSet,
  } = params;
  const dangLocKhoaCap2 = Boolean(maKhoaLocSet && maKhoaLocSet.size > 0);
  const dangCoLapDonVung = Boolean(coLapVungDinhVi && khoaDinhViId && !dangLocKhoaCap2);
  const dangCoLapHienThi = dangLocKhoaCap2 || dangCoLapDonVung;
  const palette = isDark ? MAU_TOI : MAU_SANG;
  const proj = taoThongSoChieu({
    width,
    height,
    camera,
    cheDo: 'san-tang',
    thuTuTang,
  });

  veNenStudio(ctx, canvasWidth ?? width, height, palette);

  const hinh: HinhHocSanTangCad = HINH_HOC_SAN_TANG[thuTuTang] ?? HINH_HOC_SAN_TANG[1];
  const zFloor = 0;
  const slabThickness = 2.0;

  // Lớp 0: Sân thượng / Vườn mái / Mái tôn sóng & tấm sàn chính có đổ bóng 2 lớp
  if (hinh.sanThuong) {
    for (const st of hinh.sanThuong) {
      const isMaiTon = st.loai === 'mai-ton';
      const stTopZ = isMaiTon ? zFloor + 0.55 : zFloor - 0.12;
      veKhoiDaGiac3D(ctx, st.daGiac, zFloor - slabThickness, stTopZ, proj, palette, {
        topFill:
          st.loai === 'vuon-cay'
            ? palette.lawnTop
            : isMaiTon
              ? isDark
                ? '#364556'
                : '#a8b8c5'
              : palette.terracePaving,
        topStroke:
          st.loai === 'vuon-cay'
            ? palette.lawnBorder
            : isMaiTon
              ? '#64748b'
              : palette.corridorBorder,
        sideFillOverride: isMaiTon ? palette.slabSideDark : palette.slabSideMid,
        veBongDay: true,
      });
      if (st.loai === 'vuon-cay') {
        // Gạch lát caro sân thượng / công viên mái (khớp tang-3.webp, tang-4.webp, tang-9.webp)
        veLuoiKetCauTrenSan(ctx, st.daGiac, zFloor - 0.08, proj, palette);
        ctx.save();
        const clipP = st.daGiac.map(([x, y]) => chieuDiem3D(x, y, zFloor - 0.09, proj));
        ctx.beginPath();
        ctx.moveTo(clipP[0].x, clipP[0].y);
        for (let ci = 1; ci < clipP.length; ci++) ctx.lineTo(clipP[ci].x, clipP[ci].y);
        ctx.closePath();
        ctx.clip();
        ctx.beginPath();
        for (let gx = 4; gx <= 96; gx += 3) {
          const p1 = chieuDiem3D(gx, 4, zFloor - 0.07, proj);
          const p2 = chieuDiem3D(gx, 54, zFloor - 0.07, proj);
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
        }
        for (let gy = 6; gy <= 52; gy += 3) {
          const p1 = chieuDiem3D(2, gy, zFloor - 0.07, proj);
          const p2 = chieuDiem3D(98, gy, zFloor - 0.07, proj);
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
        }
        ctx.strokeStyle = isDark ? 'rgba(134, 239, 172, 0.08)' : 'rgba(22, 101, 52, 0.11)';
        ctx.lineWidth = 0.55;
        ctx.stroke();
        ctx.restore();
      } else if (isMaiTon && st.daGiac.length >= 4) {
        const xMin = Math.min(...st.daGiac.map((p) => p[0]));
        const xMax = Math.max(...st.daGiac.map((p) => p[0]));
        const yMin = Math.min(...st.daGiac.map((p) => p[1]));
        const yMax = Math.max(...st.daGiac.map((p) => p[1]));
        const ribs = Math.max(10, Math.floor((xMax - xMin) / 0.95));
        ctx.beginPath();
        for (let r = 1; r < ribs; r++) {
          const rx = xMin + ((xMax - xMin) * r) / ribs;
          const rp1 = chieuDiem3D(rx, yMin + 0.15, stTopZ + 0.04, proj);
          const rp2 = chieuDiem3D(rx, yMax - 0.15, stTopZ + 0.04, proj);
          ctx.moveTo(rp1.x, rp1.y);
          ctx.lineTo(rp2.x, rp2.y);
        }
        ctx.strokeStyle = isDark ? 'rgba(203, 213, 225, 0.28)' : 'rgba(51, 65, 85, 0.34)';
        ctx.lineWidth = 0.85;
        ctx.stroke();
      }
    }
  }

  veKhoiDaGiac3D(ctx, hinh.daGiacSan, zFloor - slabThickness, zFloor, proj, palette, {
    topFill: palette.slabTop,
    topStroke: isDark ? 'rgba(255,255,255,0.22)' : 'rgba(18, 46, 38, 0.24)',
    topStrokeWidth: 1.25,
    veBongDay: true,
  });
  // Ánh sáng nghiêng nhẹ trên mặt sàn gạch/terrazzo tạo chiều sâu không gian chân thực hơn
  {
    const slTL = chieuDiem3D(4, 6, zFloor + 0.015, proj);
    const slBR = chieuDiem3D(96, 52, zFloor + 0.015, proj);
    const slabSheen = ctx.createLinearGradient(slTL.x, slTL.y, slBR.x, slBR.y);
    if (isDark) {
      slabSheen.addColorStop(0, 'rgba(255, 255, 255, 0.045)');
      slabSheen.addColorStop(0.55, 'rgba(255, 255, 255, 0)');
      slabSheen.addColorStop(1, 'rgba(0, 0, 0, 0.14)');
    } else {
      slabSheen.addColorStop(0, 'rgba(255, 255, 255, 0.44)');
      slabSheen.addColorStop(0.52, 'rgba(255, 255, 255, 0)');
      slabSheen.addColorStop(1, 'rgba(15, 45, 36, 0.055)');
    }
    veDaGiac2D(
      ctx,
      hinh.daGiacSan.map(([x, y]) => chieuDiem3D(x, y, zFloor + 0.015, proj)),
      slabSheen,
    );
  }
  veLuoiKetCauTrenSan(ctx, hinh.daGiacSan, zFloor + 0.02, proj, palette);

  // Lớp 0b: Đường lưới trục kết cấu chuẩn CAD trên mặt sàn (khớp chính xác phạm vi từng tầng: Hầm 4–16/I–D, T1–T4 1–16/G–A, T5–T9 4–16/F–B, T10 4–16/F–C)
  const laBang2DCap2 = camera.pitchDeg < 18;
  const cadXMin = thuTuTang === 0 || thuTuTang >= 5 ? 16.75 : 0.5;
  const cadXMax = 99.45;
  const cadYMin = thuTuTang === 0 ? -7.6 : thuTuTang >= 5 ? 12.2 : 5.6;
  const cadYMax = thuTuTang === 0 ? 27.8 : thuTuTang === 10 ? 36.8 : thuTuTang >= 5 ? 45.8 : 52.4;
  {
    const axisStroke = isDark
      ? laBang2DCap2 ? 'rgba(148, 163, 184, 0.20)' : 'rgba(148, 163, 184, 0.10)'
      : laBang2DCap2 ? 'rgba(18, 46, 38, 0.16)' : 'rgba(18, 46, 38, 0.08)';
    ctx.save();
    ctx.setLineDash([3, 4]);
    ctx.strokeStyle = axisStroke;
    ctx.lineWidth = 0.7;
    for (const ax of TRUC_NGANG_CAD) {
      if (ax.x < cadXMin - 1 || ax.x > cadXMax + 1) continue;
      const pEdge = chieuDiem3D(ax.x, cadYMin, zFloor, proj);
      const pBot = chieuDiem3D(ax.x, cadYMax, zFloor, proj);
      ctx.beginPath();
      ctx.moveTo(pEdge.x, pEdge.y);
      ctx.lineTo(pBot.x, pBot.y);
      ctx.stroke();
    }
    for (const ay of TRUC_DOC_CAD) {
      if (ay.y < cadYMin - 1 || ay.y > cadYMax + 1) continue;
      const pEdge = chieuDiem3D(cadXMin, ay.y, zFloor, proj);
      const pRight = chieuDiem3D(cadXMax, ay.y, zFloor, proj);
      ctx.beginPath();
      ctx.moveTo(pEdge.x, pEdge.y);
      ctx.lineTo(pRight.x, pRight.y);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Lớp 1: Hành lang, hoàn thiện vật liệu chuyên khu theo bản vẽ gốc từng tầng, giếng trời thông tầng, cầu thang & vùng phân khu khoa phòng
  for (const hl of hinh.hanhLang) {
    veDaGiac2D(ctx, hl.map(([x, y]) => chieuDiem3D(x, y, zFloor + 0.04, proj)), palette.corridorFill, palette.corridorBorder, 0.85);
  }

  // Vật liệu sàn chuyên khu chuẩn bản vẽ gốc từng tầng (Sân vườn & sảnh đá T1, Sàn vô trùng P. Mổ T3, Đường xe & mương thu nước Hầm T0, Sàn gỗ dạo Vườn mái T9)
  if (thuTuTang === 1) {
    ctx.save();
    if (dangCoLapHienThi) {
      ctx.globalAlpha = 0.28;
    }
    // Sân vườn trung tâm lát gạch đá vuông + viền cỏ xanh (khớp tang-1.webp Trục 5–8, C–B)
    const svPoly: Diem2D[] = [
      [25.6, 31.4],
      [46.5, 31.4],
      [46.5, 45.8],
      [25.6, 45.8],
    ];
    veDaGiac2D(
      ctx,
      svPoly.map(([x, y]) => chieuDiem3D(x, y, zFloor + 0.045, proj)),
      isDark ? 'rgba(22, 78, 56, 0.35)' : 'rgba(187, 234, 206, 0.45)',
      palette.lawnBorder,
      0.9,
    );
    ctx.beginPath();
    for (let sx = 28; sx < 46; sx += 2.8) {
      const a = chieuDiem3D(sx, 31.6, zFloor + 0.05, proj);
      const b = chieuDiem3D(sx, 45.6, zFloor + 0.05, proj);
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
    }
    for (let sy = 33.8; sy < 45.6; sy += 2.8) {
      const a = chieuDiem3D(25.8, sy, zFloor + 0.05, proj);
      const b = chieuDiem3D(46.3, sy, zFloor + 0.05, proj);
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
    }
    ctx.strokeStyle = isDark ? 'rgba(167, 243, 208, 0.14)' : 'rgba(22, 101, 52, 0.18)';
    ctx.lineWidth = 0.55;
    ctx.stroke();

    // Sàn đá hoa cương bóng khu Sảnh chính đón bệnh Tầng 1
    veDaGiac2D(
      ctx,
      [
        chieuDiem3D(55.5, 29.0, zFloor + 0.042, proj),
        chieuDiem3D(83.2, 29.0, zFloor + 0.042, proj),
        chieuDiem3D(83.2, 36.8, zFloor + 0.042, proj),
        chieuDiem3D(68.2, 51.8, zFloor + 0.042, proj),
        chieuDiem3D(55.5, 51.8, zFloor + 0.042, proj),
      ],
      isDark ? 'rgba(241, 245, 249, 0.045)' : 'rgba(255, 252, 240, 0.52)',
    );
    ctx.restore();
  } else if (thuTuTang === 2 && !dangLocKhoaCap2) {
    // Tô nền phân tách rõ ô Phòng Trực lãnh đạo (54.88..58.20 × 5.15..9.70) thành phòng độc lập ngay bên phải Phòng Điều dưỡng (giữa Điều dưỡng & CSKH)
    veDaGiac2D(
      ctx,
      [
        chieuDiem3D(54.88, 5.15, zFloor + 0.065, proj),
        chieuDiem3D(58.2, 5.15, zFloor + 0.065, proj),
        chieuDiem3D(58.2, 9.7, zFloor + 0.065, proj),
        chieuDiem3D(54.88, 9.7, zFloor + 0.065, proj),
      ],
      isDark ? 'rgba(245, 158, 11, 0.16)' : 'rgba(245, 158, 11, 0.14)',
      isDark ? 'rgba(251, 191, 36, 0.55)' : 'rgba(217, 119, 6, 0.50)',
      1.05,
    );
  } else if (thuTuTang === 3) {
    // Sàn epoxy vô trùng xanh ngọc dịu khu 8 Phòng Mổ phía Tây (khớp tang-3.webp)
    veDaGiac2D(
      ctx,
      [
        chieuDiem3D(1.2, 5.6, zFloor + 0.045, proj),
        chieuDiem3D(24.5, 5.6, zFloor + 0.045, proj),
        chieuDiem3D(24.5, 49.0, zFloor + 0.045, proj),
        chieuDiem3D(1.2, 49.0, zFloor + 0.045, proj),
      ],
      isDark ? 'rgba(20, 184, 166, 0.08)' : 'rgba(204, 251, 241, 0.42)',
    );
  } else if (thuTuTang === 0) {
    // Vạch tim đường lưu thông xe máy & mương thoát nước rìa Bắc/Nam (khớp tang-0.webp)
    ctx.save();
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    for (const ly of [5.4, 18.7]) {
      const pA = chieuDiem3D(21.5, ly, zFloor + 0.06, proj);
      const pB = chieuDiem3D(94.5, ly, zFloor + 0.06, proj);
      ctx.moveTo(pA.x, pA.y);
      ctx.lineTo(pB.x, pB.y);
    }
    ctx.strokeStyle = isDark ? 'rgba(250, 204, 21, 0.28)' : 'rgba(202, 138, 4, 0.36)';
    ctx.lineWidth = 1.05;
    ctx.stroke();
    ctx.restore();
  } else if (thuTuTang === 8 && !dangCoLapHienThi) {
    // Tô nền vàng ấm trang trọng cho Phòng Truyền thống (Khối Trung tâm Tầng 8: 53.55..63.08 × 20.70..37.90)
    veDaGiac2D(
      ctx,
      [
        chieuDiem3D(53.55, 20.7, zFloor + 0.055, proj),
        chieuDiem3D(63.08, 20.7, zFloor + 0.055, proj),
        chieuDiem3D(63.08, 37.9, zFloor + 0.055, proj),
        chieuDiem3D(53.55, 37.9, zFloor + 0.055, proj),
      ],
      isDark ? 'rgba(245, 158, 11, 0.13)' : 'rgba(245, 158, 11, 0.11)',
      isDark ? 'rgba(251, 191, 36, 0.45)' : 'rgba(217, 119, 6, 0.42)',
      1.05,
    );
  } else if (thuTuTang === 9) {
    // Lối dạo lát gỗ ngang Vườn mái Công viên Hải Thượng Lãn Ông (khớp tang-9.webp Trục 5–9)
    veDaGiac2D(
      ctx,
      [
        chieuDiem3D(21.0, 20.6, zFloor - 0.06, proj),
        chieuDiem3D(51.4, 20.6, zFloor - 0.06, proj),
        chieuDiem3D(51.4, 23.8, zFloor - 0.06, proj),
        chieuDiem3D(21.0, 23.8, zFloor - 0.06, proj),
      ],
      isDark ? 'rgba(146, 114, 78, 0.42)' : 'rgba(218, 192, 152, 0.65)',
      isDark ? 'rgba(218, 192, 152, 0.28)' : 'rgba(146, 114, 78, 0.45)',
      0.8,
    );
  }
  if (hinh.thongTang) {
    for (const tt of hinh.thongTang) {
      // Khoét sâu giếng trời thông tầng + viền lan can kính an toàn
      veDaGiac2D(
        ctx,
        tt.map(([x, y]) => chieuDiem3D(x, y, zFloor + 0.05, proj)),
        isDark ? '#090e13' : '#c6d6d1',
        palette.primary,
        1.1,
      );
      const innerVoid = tt.map(([x, y]) => {
        const cx = tt.reduce((a, p) => a + p[0], 0) / tt.length;
        const cy = tt.reduce((a, p) => a + p[1], 0) / tt.length;
        return chieuDiem3D(lerp(x, cx, 0.22), lerp(y, cy, 0.22), zFloor - 1.4, proj);
      });
      veDaGiac2D(ctx, innerVoid, isDark ? 'rgba(0,0,0,0.55)' : 'rgba(15, 36, 30, 0.14)');
    }
  }
  for (const st of hinh.thangBo) {
    veCauThangBo(ctx, st, zFloor, proj, palette);
  }

  const viTriNhanKhoa: KetQuaVeMatCatTang['viTriNhanKhoa'] = [];
  const daGiacChieuKhoa: KetQuaVeMatCatTang['daGiacChieuKhoa'] = [];
  const khoaByMa = new Map(khoaList.map((k) => [k.maKhoaPhong, k]));
  const tatCaVachNoiBo: DoanTuong3D[] = [];
  const vungKhopLocCap2: Array<{ ma: string; vung: VungKhoaKienTruc }> = [];
  const tatCaNoiThat: Array<{ item: ChiTietNoiThat3D; dim: boolean }> = hinh.chiTietCongCong.map(
    (item) => ({ item, dim: dangCoLapHienThi }),
  );
  const coSpotlightHover = Boolean(khoaHoverId || khoaDinhViId);

  for (const [ma, vung] of Object.entries(hinh.vungKhoa)) {
    const khoa = khoaByMa.get(ma);
    const lienKet = !khoa ? vung.khoaLienKet : undefined;
    const coKhoaGoc = lienKet
      ? khoaByMa.has(lienKet.maKhoa) || Boolean(tatCaMaKhoaHienCo?.has(lienKet.maKhoa))
      : false;
    const syntheticId = khoa ? khoa.id : lienKet && coKhoaGoc ? `lien-ket:${ma}` : null;
    const isHovered = Boolean(syntheticId && khoaHoverId === syntheticId);
    const isFocused = Boolean(syntheticId && khoaDinhViId && khoaDinhViId === syntheticId);
    const khopLocCap2 =
      !dangLocKhoaCap2 ||
      Boolean(maKhoaLocSet?.has(ma)) ||
      Boolean(lienKet && maKhoaLocSet?.has(lienKet.maKhoa));
    const laVungDuocChonLoc = (dangLocKhoaCap2 && khopLocCap2) || (dangCoLapDonVung && isFocused);
    const laVungNgoaiLoc = (dangLocKhoaCap2 && !khopLocCap2) || (dangCoLapDonVung && !isFocused);

    const tone = palette.zones[vung.nhomMau];
    const ptsProj = vung.daGiac.map(([x, y]) => chieuDiem3D(x, y, zFloor + 0.07, proj));

    ctx.save();
    if (laVungNgoaiLoc) {
      ctx.globalAlpha = 0.28;
    } else if (coSpotlightHover && !isHovered && !isFocused && !dangCoLapHienThi) {
      ctx.globalAlpha = 0.44;
    }
    const laNoiBatManh = isHovered || isFocused || (dangLocKhoaCap2 && khopLocCap2);
    veDaGiac2D(
      ctx,
      ptsProj,
      laVungDuocChonLoc || isFocused
        ? isDark
          ? 'rgba(52, 211, 153, 0.34)'
          : 'rgba(16, 185, 129, 0.26)'
        : laNoiBatManh
          ? tone.fillHover
          : tone.fill,
      laVungDuocChonLoc || isFocused
        ? isDark
          ? '#34d399'
          : '#059669'
        : laNoiBatManh
          ? tone.borderHover
          : tone.border,
      isFocused ? 3.0 : laNoiBatManh ? 2.4 : 0.95,
    );
    if (laNoiBatManh) {
      // Viền phát sáng dịu quanh ranh giới đa giác giúp nhìn tức thì từng góc của khoa
      veDaGiac2D(
        ctx,
        ptsProj,
        undefined,
        isDark ? 'rgba(255, 255, 255, 0.56)' : 'rgba(255, 255, 255, 0.82)',
        isFocused ? 1.2 : 1.0,
      );
    }
    ctx.restore();

    if (laVungDuocChonLoc) {
      vungKhopLocCap2.push({ ma, vung });
    }
    if (vung.vachNoiBo) tatCaVachNoiBo.push(...vung.vachNoiBo);
    if (vung.noiThat) {
      for (const it of vung.noiThat) {
        tatCaNoiThat.push({ item: it, dim: laVungNgoaiLoc });
      }
    }

    if (syntheticId && !laVungNgoaiLoc) {
      daGiacChieuKhoa.push({ khoaId: syntheticId, pts: ptsProj.map((p) => [p.x, p.y] as Diem2D) });
      const labelPt = chieuDiem3D(vung.tamNhan[0], vung.tamNhan[1], zFloor + 2.75, proj);
      viTriNhanKhoa.push({
        khoaId: syntheticId,
        maKhoaPhong: khoa ? khoa.maKhoaPhong : ma,
        x: labelPt.x,
        y: labelPt.y,
      });
    }
  }

  // Khi lọc cô lập Cấp 2: trích xuất thêm kết cấu nhấn mạnh cho khu khớp lọc (nhưng vẫn giữ đầy đủ tường & phòng toàn tầng bên dưới!)
  const ketCauCoLapCap2 =
    dangCoLapHienThi && vungKhopLocCap2.length > 0
      ? layKetCauVungCoLap(
          thuTuTang,
          hinh,
          vungKhopLocCap2.map((m) => [m.ma, m.vung] as [string, VungKhoaKienTruc]),
        )
      : null;

  // Lớp 1b: Luôn giữ đủ hệ cột kết cấu toàn tầng để không mất bố cục phòng xung quanh
  const colsKetCau = layCotKetCauTang(thuTuTang, hinh);
  const laMatBang2DSieuNhanh = camera.pitchDeg < 11;
  if (laMatBang2DSieuNhanh && colsKetCau.length > 0) {
    const halfCol = 0.28;
    ctx.beginPath();
    for (const [cx, cy] of colsKetCau) {
      themTuGiacVaoPath(
        ctx,
        chieuDiem3D(cx - halfCol, cy - halfCol, zFloor + 0.11, proj),
        chieuDiem3D(cx + halfCol, cy - halfCol, zFloor + 0.11, proj),
        chieuDiem3D(cx + halfCol, cy + halfCol, zFloor + 0.11, proj),
        chieuDiem3D(cx - halfCol, cy + halfCol, zFloor + 0.11, proj),
      );
    }
    ctx.fillStyle = isDark ? 'rgba(148, 163, 184, 0.56)' : 'rgba(38, 53, 48, 0.54)';
    ctx.fill();
  }

  // Lớp 1c (chỉ Tầng 1): Ngưỡng cửa kính Lối vào chính + mũi tên luồng di chuyển trực quan: Cửa chính -> Kiosk Bốc số -> Quầy Tiếp nhận
  if (thuTuTang === 1) {
    const d1 = chieuDiem3D(72.9, 47.1, zFloor + 0.14, proj);
    const d2 = chieuDiem3D(78.7, 41.3, zFloor + 0.14, proj);
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(d1.x, d1.y);
    ctx.lineTo(d2.x, d2.y);
    ctx.strokeStyle = isDark ? '#34d399' : '#0e7c52';
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.stroke();

    // Đường dẫn tĩnh mặc định (ẩn khi đang lọc cô lập hoặc cô lập riêng 1 phòng)
    if (!dangCoLapHienThi) {
      const fStart = chieuDiem3D(77.4, 44.0, zFloor + 0.14, proj);
      const fKiosk = chieuDiem3D(75.5, 39.4, zFloor + 0.14, proj);
      const fCounter = chieuDiem3D(74.4, 31.6, zFloor + 0.14, proj);
      const nhanManhKiosk =
        khoaHoverId === 'lien-ket:KIOSK' ||
        Boolean(
          khoaHoverId &&
            khoaList.some((k) => k.id === khoaHoverId && ['QDK', 'QTN', 'QTHU'].includes(k.maKhoaPhong)),
        );
      ctx.beginPath();
      ctx.moveTo(fStart.x, fStart.y);
      ctx.lineTo(fKiosk.x, fKiosk.y);
      ctx.lineTo(fCounter.x, fCounter.y);
      ctx.strokeStyle = nhanManhKiosk
        ? isDark
          ? 'rgba(52, 211, 153, 0.92)'
          : 'rgba(14, 124, 82, 0.90)'
        : isDark
          ? 'rgba(52, 211, 153, 0.36)'
          : 'rgba(14, 124, 82, 0.32)';
      ctx.lineWidth = nhanManhKiosk ? 2.4 : 1.5;
      ctx.setLineDash([4, 4]);
      ctx.stroke();
      ctx.setLineDash([]);

      // Mũi tên nhỏ chỉ hướng vào cửa chính -> Kiosk
      const ang1 = Math.atan2(fKiosk.y - fStart.y, fKiosk.x - fStart.x);
      const tip1X = lerp(fStart.x, fKiosk.x, 0.52);
      const tip1Y = lerp(fStart.y, fKiosk.y, 0.52);
      ctx.beginPath();
      ctx.moveTo(tip1X, tip1Y);
      ctx.lineTo(tip1X - Math.cos(ang1 - 0.5) * 6.5, tip1Y - Math.sin(ang1 - 0.5) * 6.5);
      ctx.lineTo(tip1X - Math.cos(ang1 + 0.5) * 6.5, tip1Y - Math.sin(ang1 + 0.5) * 6.5);
      ctx.closePath();
      ctx.fillStyle = nhanManhKiosk
        ? isDark
          ? '#34d399'
          : '#0e7c52'
        : isDark
          ? 'rgba(52, 211, 153, 0.55)'
          : 'rgba(14, 124, 82, 0.48)';
      ctx.fill();
    }

    // Nhãn nhỏ gọn `LỐI VÀO CHÍNH` đặt thoáng bên ngoài ngưỡng cửa vát 45° (không bao giờ đè nhãn Kiosk Bốc số)
    const entLbl = chieuDiem3D(80.6, 49.2, zFloor + 0.2, proj);
    ctx.font = '700 9.5px Roboto, -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const entText = 'LỐI VÀO CHÍNH';
    const entW = ctx.measureText(entText).width + 14;
    ctx.beginPath();
    ctx.roundRect(Math.round(entLbl.x - entW * 0.5), Math.round(entLbl.y - 10), entW, 20, 10);
    ctx.fillStyle = isDark ? 'rgba(6, 78, 59, 0.90)' : 'rgba(14, 124, 82, 0.92)';
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillText(entText, Math.round(entLbl.x), Math.round(entLbl.y + 0.4));
    ctx.restore();
  }

  const chuaCoVung = khoaList.filter(
    (k) =>
      !hinh.vungKhoa[k.maKhoaPhong] &&
      (!dangLocKhoaCap2 || Boolean(maKhoaLocSet?.has(k.maKhoaPhong))) &&
      (!dangCoLapDonVung || k.id === khoaDinhViId),
  );
  chuaCoVung.forEach((k, i) => {
    const x0 = 18 + (i % 3) * 24;
    const y0 = 24 + Math.floor(i / 3) * 14;
    const poly: Diem2D[] = [
      [x0, y0],
      [x0 + 20, y0],
      [x0 + 20, y0 + 11],
      [x0, y0 + 11],
    ];
    const isHovered = khoaHoverId === k.id;
    const tone = palette.zones['lam-sang'];
    const ptsProj = poly.map(([x, y]) => chieuDiem3D(x, y, zFloor + 0.07, proj));
    veDaGiac2D(ctx, ptsProj, isHovered ? tone.fillHover : tone.fill, tone.border, 1.0);
    daGiacChieuKhoa.push({ khoaId: k.id, pts: ptsProj.map((p) => [p.x, p.y] as Diem2D) });
    const lpt = chieuDiem3D(x0 + 10, y0 + 5.5, zFloor + 2.75, proj);
    viTriNhanKhoa.push({ khoaId: k.id, maKhoaPhong: k.maKhoaPhong, x: lpt.x, y: lpt.y });
  });

  // Lớp 2: Ở góc nhìn 2D phẳng (pitchDeg < 11°), vẽ gọn toàn bộ hệ tường CAD theo 2 lượt stroke siêu nhanh (tăng ~5× tốc độ & sắc nét bản vẽ);
  // ở góc 3D dùng Painter's Algorithm đầy đủ với tường chia nhỏ + cột kết cấu 3D đã cache theo tầng.
  // Khi đang lọc cô lập khoa (Google Maps mode): làm mờ nhẹ tường bao ngoài để định hướng, ẨN sạch vùng/phòng ngoài, nhưng GIỮ 100% kết cấu DWG thật (vách ngăn, cửa, kính, cột, nội thất) của khu được chọn!
  if (laMatBang2DSieuNhanh) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (dangCoLapHienThi && ketCauCoLapCap2) {
      const rawWalls = tatCaVachNoiBo.length === 0 ? hinh.tuongChinh : [...hinh.tuongChinh, ...tatCaVachNoiBo];
      // Toàn bộ vách ngăn & tường bao các phòng xung quanh dịu nhẹ để luôn thấy đầy đủ bố cục toàn tầng
      ctx.globalAlpha = 0.44;
      ctx.beginPath();
      for (const w of rawWalls) {
        if (w.loai !== 'vach-ngan') continue;
        const p1 = chieuDiem3D(w.x1, w.y1, zFloor + 0.14, proj);
        const p2 = chieuDiem3D(w.x2, w.y2, zFloor + 0.14, proj);
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
      }
      ctx.strokeStyle = palette.wallCapInt;
      ctx.lineWidth = Math.max(1.05, 0.20 * proj.scale);
      ctx.stroke();

      ctx.beginPath();
      for (const w of rawWalls) {
        if (w.loai === 'vach-ngan') continue;
        const p1 = chieuDiem3D(w.x1, w.y1, zFloor + 0.16, proj);
        const p2 = chieuDiem3D(w.x2, w.y2, zFloor + 0.16, proj);
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
      }
      ctx.strokeStyle = palette.wallCapExt;
      ctx.lineWidth = Math.max(1.8, 0.46 * proj.scale);
      ctx.stroke();

      // Toàn bộ vách ngăn DWG thật bên trong khu đang chọn ở độ sắc nét 100%
      ctx.globalAlpha = 1;
      ctx.beginPath();
      for (const w of ketCauCoLapCap2.tuongGoc) {
        if (w.loai !== 'vach-ngan') continue;
        const p1 = chieuDiem3D(w.x1, w.y1, zFloor + 0.15, proj);
        const p2 = chieuDiem3D(w.x2, w.y2, zFloor + 0.15, proj);
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
      }
      ctx.strokeStyle = palette.wallCapInt;
      ctx.lineWidth = Math.max(1.3, 0.24 * proj.scale);
      ctx.stroke();

      // Tường bao/kính chạm khu đang chọn ở độ sắc nét 100%
      ctx.beginPath();
      for (const w of ketCauCoLapCap2.tuongGoc) {
        if (w.loai === 'vach-ngan') continue;
        const p1 = chieuDiem3D(w.x1, w.y1, zFloor + 0.19, proj);
        const p2 = chieuDiem3D(w.x2, w.y2, zFloor + 0.19, proj);
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
      }
      ctx.strokeStyle = palette.wallCapExt;
      ctx.lineWidth = Math.max(2.2, 0.56 * proj.scale);
      ctx.stroke();
    } else {
      const rawWalls = tatCaVachNoiBo.length === 0 ? hinh.tuongChinh : [...hinh.tuongChinh, ...tatCaVachNoiBo];
      // Lượt 1: Vách ngăn nội bộ
      ctx.beginPath();
      for (const w of rawWalls) {
        if (w.loai !== 'vach-ngan') continue;
        const p1 = chieuDiem3D(w.x1, w.y1, zFloor + 0.14, proj);
        const p2 = chieuDiem3D(w.x2, w.y2, zFloor + 0.14, proj);
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
      }
      ctx.strokeStyle = palette.wallCapInt;
      ctx.lineWidth = Math.max(1.15, 0.22 * proj.scale);
      ctx.stroke();

      // Lượt 2: Tường bao ngoài & mặt kính rèm
      ctx.beginPath();
      for (const w of rawWalls) {
        if (w.loai === 'vach-ngan') continue;
        const p1 = chieuDiem3D(w.x1, w.y1, zFloor + 0.18, proj);
        const p2 = chieuDiem3D(w.x2, w.y2, zFloor + 0.18, proj);
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
      }
      ctx.strokeStyle = palette.wallCapExt;
      ctx.lineWidth = Math.max(2.1, 0.56 * proj.scale);
      ctx.stroke();
    }
    ctx.restore();

    for (const s of hinh.thangMay) veLoiThangMay(ctx, [s], zFloor, proj, palette);
    for (const entry of tatCaNoiThat) {
      if (entry.dim) {
        ctx.save();
        ctx.globalAlpha = 0.42;
        veChiTietNoiThat(ctx, entry.item, zFloor, proj, palette);
        ctx.restore();
      } else {
        veChiTietNoiThat(ctx, entry.item, zFloor, proj, palette);
      }
    }
  } else {
    type Renderable3D = { depth: number; draw: () => void };
    const queue: Renderable3D[] = [];

    if (dangCoLapHienThi && ketCauCoLapCap2) {
      // Giữ đầy đủ toàn bộ vách ngăn & tường bao các phòng trên sàn ở độ mờ dịu để luôn hình dung được cả tầng
      const allWalls = layTuongChiaNhoTang(thuTuTang, hinh, tatCaVachNoiBo);
      for (const w of allWalls) {
        const mid = chieuDiem3D((w.x1 + w.x2) * 0.5, (w.y1 + w.y2) * 0.5, zFloor + w.cao * 0.5, proj);
        queue.push({
          depth: mid.depth - 0.05,
          draw: () => {
            ctx.save();
            ctx.globalAlpha = 0.48;
            veDoanTuong3D(ctx, w, zFloor, proj, palette);
            ctx.restore();
          },
        });
      }
      // Toàn bộ kết cấu tường DWG thật (vách ngăn phòng, cửa, tường kính biên) của khu được chọn ở 100% chi tiết!
      for (const w of ketCauCoLapCap2.tuongChiaNho) {
        const mid = chieuDiem3D((w.x1 + w.x2) * 0.5, (w.y1 + w.y2) * 0.5, zFloor + w.cao * 0.5, proj);
        queue.push({ depth: mid.depth, draw: () => veDoanTuong3D(ctx, w, zFloor, proj, palette) });
      }
    } else {
      const allWalls = layTuongChiaNhoTang(thuTuTang, hinh, tatCaVachNoiBo);
      for (const w of allWalls) {
        const mid = chieuDiem3D((w.x1 + w.x2) * 0.5, (w.y1 + w.y2) * 0.5, zFloor + w.cao * 0.5, proj);
        queue.push({ depth: mid.depth, draw: () => veDoanTuong3D(ctx, w, zFloor, proj, palette) });
      }
    }
    for (const s of hinh.thangMay) {
      const mid = chieuDiem3D(s.x + s.w * 0.5, s.y + s.h * 0.5, zFloor + 1.2, proj);
      queue.push({
        depth: mid.depth,
        draw: () => {
          if (dangCoLapHienThi) {
            ctx.save();
            ctx.globalAlpha = 0.72;
            veLoiThangMay(ctx, [s], zFloor, proj, palette);
            ctx.restore();
          } else {
            veLoiThangMay(ctx, [s], zFloor, proj, palette);
          }
        },
      });
    }
    for (const [cx, cy] of colsKetCau) {
      const mid = chieuDiem3D(cx, cy, zFloor + 1.18, proj);
      queue.push({ depth: mid.depth, draw: () => veCotKetCau3D(ctx, cx, cy, zFloor, 2.35, proj, palette) });
    }
    for (const entry of tatCaNoiThat) {
      const { item, dim } = entry;
      const mid = chieuDiem3D(item.x + item.w * 0.5, item.y + item.h * 0.5, zFloor + 0.8, proj);
      queue.push({
        depth: mid.depth,
        draw: () => {
          if (dim) {
            ctx.save();
            ctx.globalAlpha = 0.42;
            veChiTietNoiThat(ctx, item, zFloor, proj, palette);
            ctx.restore();
          } else {
            veChiTietNoiThat(ctx, item, zFloor, proj, palette);
          }
        },
      });
    }

    queue.sort((a, b) => a.depth - b.depth);
    for (const r of queue) r.draw();
  }

  // Lớp 3: Lộ trình chỉ đường trực quan + Ghim định vị Google Maps 3D
  // Tự động hiển thị tuyến đường & ghim cho các phòng khớp lọc cô lập, phòng đang chọn định vị, hoặc phòng đang rê chuột
  const mucTieuDanDuong: Array<{ ma: string; vung: VungKhoaKienTruc; veGhim: boolean }> = [];
  if (khoaHoverId) {
    const maHover = khoaHoverId.startsWith('lien-ket:')
      ? khoaHoverId.slice('lien-ket:'.length)
      : khoaList.find((k) => k.id === khoaHoverId)?.maKhoaPhong;
    const vungHover = maHover ? hinh.vungKhoa[maHover] : undefined;
    if (vungHover && maHover) {
      mucTieuDanDuong.push({ ma: maHover, vung: vungHover, veGhim: dangLocKhoaCap2 });
    }
  }
  if (khoaDinhViId) {
    const maFocus = khoaDinhViId.startsWith('lien-ket:')
      ? khoaDinhViId.slice('lien-ket:'.length)
      : khoaList.find((k) => k.id === khoaDinhViId)?.maKhoaPhong;
    const vungFocus = maFocus ? hinh.vungKhoa[maFocus] : undefined;
    if (vungFocus && maFocus && !mucTieuDanDuong.some((x) => x.ma === maFocus)) {
      mucTieuDanDuong.push({ ma: maFocus, vung: vungFocus, veGhim: false });
    }
  }
  if (dangLocKhoaCap2) {
    for (const m of vungKhopLocCap2) {
      if (!mucTieuDanDuong.some((x) => x.ma === m.ma)) {
        mucTieuDanDuong.push({ ma: m.ma, vung: m.vung, veGhim: true });
      }
    }
  }

  for (const { ma: maTarget, vung: vungTarget, veGhim } of mucTieuDanDuong) {
    const laKhuSanhChinhT1 =
      thuTuTang === 1 && ['KIOSK', 'KIOSKTT', 'QTM_T1', 'QHD', 'QDK', 'QTN', 'QTHU'].includes(maTarget);
    const pathsWorld: Diem2D[][] = laKhuSanhChinhT1
      ? [
          maTarget === 'KIOSK'
            ? [
                [77.4, 44.0],
                [vungTarget.tamNhan[0], vungTarget.tamNhan[1]],
              ]
            : maTarget === 'QTM_T1'
              ? [
                  [77.4, 44.0],
                  [66.5, 44.8],
                  [55.0, 44.8],
                  [vungTarget.tamNhan[0], vungTarget.tamNhan[1]],
                ]
              : [
                  [77.4, 44.0],
                  [75.4, 39.2],
                  [vungTarget.tamNhan[0], vungTarget.tamNhan[1]],
                ],
        ]
      : thuTuTang === 2 && maTarget === 'KRH'
        ? [
            // Nha khoa (Tầng 2): Từ Sảnh thang máy đi hành lang dọc trung tâm xuống dưới rồi rẽ trái qua hành lang Nam vào cửa Nha khoa
            [
              [58.3, 15.2],
              [58.3, 19.4],
              [56.35, 19.4],
              [56.35, 29.3],
              [44.85, 29.3],
              [44.85, 26.3],
              [vungTarget.tamNhan[0], 26.3],
              [vungTarget.tamNhan[0], vungTarget.tamNhan[1]],
            ],
          ]
        : thuTuTang === 2 && maTarget === 'KHUVIP'
          ? [
              // Khu VIP (Tầng 2) — Lối 1: Hành lang dọc bên trái Truyền thông & CNTT đi thẳng xuống sảnh VIP
              [
                [58.3, 15.2],
                [58.3, 19.4],
                [56.35, 19.4],
                [56.35, 36.8],
                [68.8, 36.8],
                [vungTarget.tamNhan[0], vungTarget.tamNhan[1]],
              ],
              // Khu VIP (Tầng 2) — Lối 2: Hành lang dọc kẹp giữa CNTT (IT) và Kế hoạch TH xuyên thẳng vào cửa Khu VIP
              [
                [58.3, 15.2],
                [58.3, 19.4],
                [66.0, 19.4],
                [66.0, 32.8],
                [vungTarget.tamNhan[0], vungTarget.tamNhan[1]],
              ],
            ]
          : thuTuTang === 2 && maTarget === 'PCNTT'
            ? [
                // Phòng CNTT (Tầng 2): Đi hành lang ngang -> rẽ xuống hành lang dọc kẹp giữa CNTT & KHTH -> rẽ phải qua đúng cửa chính phía Đông (y = 25.0) vào Phòng CNTT
                [
                  [58.3, 15.2],
                  [58.3, 19.4],
                  [66.0, 19.4],
                  [66.0, 25.0],
                  [vungTarget.tamNhan[0], 25.0],
                  [vungTarget.tamNhan[0], vungTarget.tamNhan[1]],
                ],
              ]
          : thuTuTang === 2 && maTarget === 'QTHU_T2'
            ? [
                // Quầy thu Tầng 2: Bước trực tiếp từ Sảnh thang máy Thang 4 sang dãy quầy thu tiền sát bên phải
                [
                  [27.15, 46.8],
                  [vungTarget.tamNhan[0], 46.8],
                  [vungTarget.tamNhan[0], vungTarget.tamNhan[1]],
                ],
              ]
          : (() => {
              const corridorY = thuTuTang === 1 ? 24.4 : thuTuTang === 0 ? 19.8 : 19.4;
              return [
                [
                  [58.3, 15.2],
                  [58.3, corridorY],
                  [vungTarget.tamNhan[0], corridorY],
                  [vungTarget.tamNhan[0], vungTarget.tamNhan[1]],
                ],
              ];
            })();

    const projectedPaths = pathsWorld.map((path) =>
      path.map(([px, py]) => chieuDiem3D(px, py, zFloor + 0.22, proj)),
    );
    const startPt = projectedPaths[0][0];
    const endPt = projectedPaths[0][projectedPaths[0].length - 1];

    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    for (const pathPts of projectedPaths) {
      ctx.beginPath();
      ctx.moveTo(pathPts[0].x, pathPts[0].y);
      for (let pi = 1; pi < pathPts.length; pi++) {
        ctx.lineTo(pathPts[pi].x, pathPts[pi].y);
      }
      ctx.setLineDash([]);
      ctx.strokeStyle = isDark ? 'rgba(16, 185, 129, 0.24)' : 'rgba(14, 124, 82, 0.18)';
      ctx.lineWidth = 6.2;
      ctx.stroke();

      ctx.strokeStyle = isDark ? 'rgba(52, 211, 153, 0.94)' : 'rgba(14, 124, 82, 0.92)';
      ctx.lineWidth = 2.4;
      ctx.setLineDash([6, 4]);
      ctx.stroke();
    }

    // Điểm xuất phát (Lối vào chính hoặc Sảnh thang máy)
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.arc(startPt.x, startPt.y, 4.2, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.strokeStyle = palette.primary;
    ctx.lineWidth = 2;
    ctx.stroke();

    if (veGhim) {
      ctx.restore();
      veGhimViTriGoogleMaps(
        ctx,
        vungTarget.tamNhan[0],
        vungTarget.tamNhan[1],
        zFloor + 0.2,
        proj,
        isDark,
      );
    } else {
      // Vòng định vị đích 2 lớp sắc nét khi chỉ rê chuột thông thường
      ctx.beginPath();
      ctx.arc(endPt.x, endPt.y, 8.6, 0, Math.PI * 2);
      ctx.fillStyle = isDark ? 'rgba(52, 211, 153, 0.20)' : 'rgba(14, 124, 82, 0.16)';
      ctx.fill();
      ctx.strokeStyle = isDark ? 'rgba(52, 211, 153, 0.55)' : 'rgba(14, 124, 82, 0.45)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(endPt.x, endPt.y, 4.4, 0, Math.PI * 2);
      ctx.fillStyle = palette.primary;
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.restore();
    }
  }

  // Lớp 3c: Nhãn địa danh kiến trúc trên mặt sàn cho các không gian đặc trưng (Công viên, Hội trường, Khu Nhà giặt, Khu Kỹ thuật...)
  if (hinh.nhanKhuVucSan && hinh.nhanKhuVucSan.length > 0) {
    ctx.save();
    ctx.font = '700 10px Roboto, -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const lb of hinh.nhanKhuVucSan) {
      const laMocDinhHuong =
        lb.nhan.includes('SÂN VƯỜN') ||
        lb.nhan.includes('THÔNG TẦNG') ||
        lb.nhan.includes('CÔNG VIÊN');
      if (dangCoLapHienThi && !laMocDinhHuong) {
        continue;
      }
      ctx.globalAlpha = dangCoLapHienThi ? 0.55 : 1;
      const coNeo = typeof lb.neoX === 'number' && typeof lb.neoY === 'number';
      const neoPt = coNeo ? chieuDiem3D(lb.neoX!, lb.neoY!, zFloor + 1.2, proj) : null;
      const tw = ctx.measureText(lb.nhan).width;
      const bw = tw + (coNeo ? 22 : 14);
      const bh = 20;
      const pt = neoPt
        ? {
            x: neoPt.x - (laBang2DCap2 ? 20 : 122),
            y: neoPt.y - (laBang2DCap2 ? 58 : 56),
          }
        : chieuDiem3D(lb.x, lb.y, zFloor + 2.35, proj);
      if (neoPt) {
        // Đảm bảo nhãn dẫn (như TRỰC LÃNH ĐẠO) không bao giờ chạm các nhãn khoa lân cận ở mọi góc xoay 3D/2D
        for (let guard = 0; guard < 4; guard++) {
          const trung = viTriNhanKhoa.some(
            (nk) => Math.abs(pt.x - nk.x) < (bw + 112) * 0.5 && Math.abs(pt.y - nk.y) < 30,
          );
          if (!trung) break;
          pt.y -= 26;
        }
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(neoPt.x, neoPt.y);
        ctx.lineTo(laBang2DCap2 ? pt.x : pt.x + bw * 0.22, pt.y + bh * 0.5);
        ctx.setLineDash([3, 2.5]);
        ctx.strokeStyle = isDark ? 'rgba(251, 191, 36, 0.72)' : 'rgba(180, 83, 9, 0.62)';
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.beginPath();
        ctx.arc(neoPt.x, neoPt.y, 3, 0, Math.PI * 2);
        ctx.fillStyle = isDark ? '#fbbf24' : '#d97706';
        ctx.fill();
        ctx.restore();
      }
      const bx = Math.round(pt.x - bw * 0.5);
      const by = Math.round(pt.y - bh * 0.5);
      ctx.beginPath();
      ctx.roundRect(bx, by, bw, bh, 10);
      ctx.fillStyle = isDark ? 'rgba(17, 24, 31, 0.90)' : 'rgba(255, 255, 255, 0.94)';
      ctx.fill();
      ctx.strokeStyle = coNeo
        ? isDark
          ? 'rgba(251, 191, 36, 0.58)'
          : 'rgba(217, 119, 6, 0.52)'
        : isDark
          ? 'rgba(148, 163, 184, 0.34)'
          : 'rgba(14, 124, 82, 0.30)';
      ctx.lineWidth = 1;
      ctx.stroke();
      if (coNeo) {
        ctx.beginPath();
        ctx.arc(bx + 9, Math.round(pt.y), 2.8, 0, Math.PI * 2);
        ctx.fillStyle = isDark ? '#fbbf24' : '#d97706';
        ctx.fill();
        ctx.fillStyle = isDark ? '#fde68a' : '#92400e';
        ctx.fillText(lb.nhan, Math.round(pt.x + 4), Math.round(pt.y + 0.5));
      } else {
        ctx.fillStyle = isDark ? '#cbd5e1' : '#0f5132';
        ctx.fillText(lb.nhan, Math.round(pt.x), Math.round(pt.y + 0.5));
      }
    }
    ctx.restore();
  }

  // Lớp 3d: Hiện nhãn các phòng con thực tế theo bản vẽ DWG khi đang lọc cô lập, khi rê chuột vào khoa, hoặc phóng to ở chế độ Bằng 2D
  const vungHienPhongCon: VungKhoaKienTruc[] = [];
  if (dangCoLapHienThi && vungKhopLocCap2.length > 0) {
    for (const { vung } of vungKhopLocCap2) {
      if (vung.phongCon?.length && !vungHienPhongCon.includes(vung)) {
        vungHienPhongCon.push(vung);
      }
    }
  }
  if (khoaDinhViId) {
    const vungDinhVi = khoaDinhViId.startsWith('lien-ket:')
      ? hinh.vungKhoa[khoaDinhViId.slice('lien-ket:'.length)]
      : (() => {
          const khoaFound = khoaList.find((k) => k.id === khoaDinhViId);
          return khoaFound ? hinh.vungKhoa[khoaFound.maKhoaPhong] : undefined;
        })();
    if (vungDinhVi) {
      // Vẽ lớp đường bao phát sáng nổi bật ngay trên cùng để nhận diện tức thì ranh giới phòng trên mặt bằng (cả 2D và 3D)
      const zOutline = laBang2DCap2 ? zFloor + 0.24 : zFloor + 2.28;
      const outlinePts = vungDinhVi.daGiac.map(([x, y]) => chieuDiem3D(x, y, zOutline, proj));
      ctx.save();
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      veDaGiac2D(
        ctx,
        outlinePts,
        undefined,
        isDark ? 'rgba(52, 211, 153, 0.42)' : 'rgba(16, 185, 129, 0.36)',
        9.0,
      );
      veDaGiac2D(
        ctx,
        outlinePts,
        undefined,
        isDark ? '#34d399' : '#059669',
        3.4,
      );
      veDaGiac2D(
        ctx,
        outlinePts,
        undefined,
        isDark ? 'rgba(255, 255, 255, 0.85)' : 'rgba(255, 255, 255, 0.94)',
        1.15,
      );
      ctx.restore();
      if (vungDinhVi.phongCon?.length && !vungHienPhongCon.includes(vungDinhVi)) {
        vungHienPhongCon.push(vungDinhVi);
      }
    }
  }
  if (khoaHoverId && !dangCoLapDonVung) {
    const vungHover = khoaHoverId.startsWith('lien-ket:')
      ? hinh.vungKhoa[khoaHoverId.slice('lien-ket:'.length)]
      : (() => {
          const khoaHovered = khoaList.find((k) => k.id === khoaHoverId);
          return khoaHovered ? hinh.vungKhoa[khoaHovered.maKhoaPhong] : undefined;
        })();
    if (vungHover?.phongCon?.length && !vungHienPhongCon.includes(vungHover)) {
      vungHienPhongCon.push(vungHover);
    }
  } else if (!dangCoLapHienThi && laBang2DCap2 && camera.zoom >= 1.25) {
    for (const v of Object.values(hinh.vungKhoa)) {
      if (v.phongCon?.length) vungHienPhongCon.push(v);
    }
  }
  if (vungHienPhongCon.length > 0) {
    ctx.save();
    ctx.font = '600 9.5px Roboto, -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const daDat: Array<{ x: number; y: number; w: number }> = viTriNhanKhoa.map((lb) => ({
      x: lb.x,
      y: dangLocKhoaCap2 ? lb.y - 46 : lb.y,
      w: 112,
    }));
    if (dangLocKhoaCap2) {
      for (const { vung } of vungKhopLocCap2) {
        const pinPt = chieuDiem3D(vung.tamNhan[0], vung.tamNhan[1], zFloor + 0.34, proj);
        daDat.push({ x: pinPt.x, y: pinPt.y - 16, w: 40 });
      }
    }
    for (const vung of vungHienPhongCon) {
      for (const pc of vung.phongCon ?? []) {
        const pt = chieuDiem3D(pc.x, pc.y, zFloor + (laBang2DCap2 ? 0.35 : 2.15), proj);
        const tw = ctx.measureText(pc.nhan).width;
        const bw = tw + 12;
        const bh = 18;
        if (daDat.some((d) => Math.abs(d.x - pt.x) < (d.w + bw) * 0.52 && Math.abs(d.y - pt.y) < 22)) {
          continue;
        }
        daDat.push({ x: pt.x, y: pt.y, w: bw });
        const bx = Math.round(pt.x - bw * 0.5);
        const by = Math.round(pt.y - bh * 0.5);
        ctx.beginPath();
        ctx.roundRect(bx, by, bw, bh, 8);
        ctx.fillStyle = isDark ? 'rgba(15, 23, 32, 0.90)' : 'rgba(255, 255, 255, 0.94)';
        ctx.fill();
        ctx.strokeStyle = isDark ? 'rgba(52, 211, 153, 0.45)' : 'rgba(14, 124, 82, 0.38)';
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.fillStyle = isDark ? '#e2e8f0' : '#0f172a';
        ctx.fillText(pc.nhan, Math.round(pt.x), Math.round(pt.y + 0.5));
      }
    }
    ctx.restore();
  }

  return { viTriNhanKhoa, daGiacChieuKhoa };
}

export interface KetQuaVeGocPhong {
  viTriNhanMay: Array<{
    mayId: string;
    soThuTu: number;
    x: number;
    y: number;
    labelX?: number;
    labelY?: number;
  }>;
  daGiacChieuMay: Array<{ mayId: string; pts: Diem2D[] }>;
}

/**
 * CẤP 3: Góc phòng 3D chân thực chuẩn bản vẽ CAD (vách ngăn nội bộ, vách kính quan sát,
 * quầy giao dịch/trực đúng hướng 0°/90°/180°/-90°/±125°, nội thất y tế chuyên môn & ổ mạng LAN CAD)
 */
export function veGocPhong3D(params: {
  ctx: CanvasRenderingContext2D;
  width: number;
  /** Chiều rộng thực toàn Canvas để tô nền liền mạch khi khung phải trượt nổi */
  canvasWidth?: number;
  height: number;
  isDark: boolean;
  camera: CameraKienTruc3D;
  kieuPhong: KieuPhong3D;
  banVePhong?: BanVePhongCad3D;
  danhSachBan: BanMayTinh3D[];
  mayChonId: string | null;
  mayHoverId: string | null;
  /** Bóng xem trước khi người quản lý chọn tọa độ đặt máy chưa xác định vị trí */
  viTriDatPreview?: { x: number; y: number; huongQuay: number } | null;
}): KetQuaVeGocPhong {
  const {
    ctx,
    width,
    canvasWidth,
    height,
    isDark,
    camera,
    kieuPhong,
    banVePhong,
    danhSachBan,
    mayChonId,
    mayHoverId,
    viTriDatPreview,
  } = params;
  const palette = isDark ? MAU_TOI : MAU_SANG;
  const RW = banVePhong?.rw ?? 16;
  const RD = banVePhong?.rd ?? 12;
  const proj = taoThongSoChieu({
    width,
    height,
    camera,
    cheDo: 'goc-phong',
    roomW: RW,
    roomD: RD,
  });

  veNenStudio(ctx, canvasWidth ?? width, height, palette);

  const zFloor = 0;
  const wallH = 3.35;
  const loaiSan = banVePhong?.loaiSan ?? (kieuPhong === 'lanh-dao' ? 'go-lanh-dao' : 'gach-y-te');
  const laMatBang2D = proj.sinP < 0.08;

  // 1. Sàn phòng 3D đúng kích thước CAD (rw × rd) với vật liệu sàn chuyên dụng
  const floorPoly: Diem2D[] = [
    [0, 0],
    [RW, 0],
    [RW, RD],
    [0, RD],
  ];
  const floorTopFill =
    loaiSan === 'go-lanh-dao'
      ? palette.roomWoodFloor
      : loaiSan === 'vo-trung'
        ? isDark
          ? '#16252c'
          : '#edf7f4'
        : loaiSan === 'ky-thuat'
          ? isDark
            ? '#17202b'
            : '#eef2f6'
          : palette.roomTileFloor;

  veKhoiDaGiac3D(ctx, floorPoly, -0.65, zFloor, proj, palette, {
    topFill: floorTopFill,
    topStroke: isDark ? 'rgba(255,255,255,0.18)' : 'rgba(18,46,38,0.22)',
    topStrokeWidth: 1.15,
    veBongDay: true,
    tyLeBong: 0.24,
  });

  // Vật liệu bề mặt sàn chân thực (vân gỗ ghép thanh cho phòng Lãnh đạo / gạch lát mịn xen sắc cho sàn Y tế & Kỹ thuật)
  if (loaiSan === 'go-lanh-dao') {
    const plankStep = 1.25;
    for (let gy = 0, idx = 0; gy < RD - 0.1; gy += plankStep, idx++) {
      if (idx % 2 === 1) {
        const yEnd = Math.min(RD, gy + plankStep);
        veDaGiac2D(
          ctx,
          [
            chieuDiem3D(0.05, gy, zFloor + 0.015, proj),
            chieuDiem3D(RW - 0.05, gy, zFloor + 0.015, proj),
            chieuDiem3D(RW - 0.05, yEnd, zFloor + 0.015, proj),
            chieuDiem3D(0.05, yEnd, zFloor + 0.015, proj),
          ],
          isDark ? 'rgba(255, 224, 180, 0.035)' : 'rgba(130, 88, 42, 0.055)',
        );
      }
    }
  } else {
    const gridStep = loaiSan === 'ky-thuat' ? 1.5 : 2.0;
    for (let gx = 0, ix = 0; gx < RW - 0.1; gx += gridStep, ix++) {
      for (let gy = 0, iy = 0; gy < RD - 0.1; gy += gridStep, iy++) {
        if ((ix + iy) % 2 === 1) {
          veDaGiac2D(
            ctx,
            [
              chieuDiem3D(gx, gy, zFloor + 0.012, proj),
              chieuDiem3D(Math.min(RW, gx + gridStep), gy, zFloor + 0.012, proj),
              chieuDiem3D(Math.min(RW, gx + gridStep), Math.min(RD, gy + gridStep), zFloor + 0.012, proj),
              chieuDiem3D(gx, Math.min(RD, gy + gridStep), zFloor + 0.012, proj),
            ],
            isDark ? 'rgba(255, 255, 255, 0.018)' : 'rgba(15, 62, 46, 0.024)',
          );
        }
      }
    }
  }

  // Lưới ron gạch / nan gỗ tỷ lệ thực
  const gridStep = loaiSan === 'ky-thuat' ? 1.5 : loaiSan === 'go-lanh-dao' ? 1.25 : 2.0;
  ctx.beginPath();
  if (loaiSan !== 'go-lanh-dao') {
    for (let gx = gridStep; gx < RW - 0.1; gx += gridStep) {
      const p1 = chieuDiem3D(gx, 0.1, zFloor + 0.02, proj);
      const p2 = chieuDiem3D(gx, RD - 0.1, zFloor + 0.02, proj);
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
    }
  }
  for (let gy = gridStep; gy < RD - 0.1; gy += gridStep) {
    const p1 = chieuDiem3D(0.1, gy, zFloor + 0.02, proj);
    const p2 = chieuDiem3D(RW - 0.1, gy, zFloor + 0.02, proj);
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
  }
  ctx.strokeStyle = palette.slabGrid;
  ctx.lineWidth = 0.65;
  ctx.stroke();

  // Ánh sáng nền nhẹ chéo qua sàn phòng tạo độ bóng gạch/gỗ tự nhiên
  {
    const f0 = chieuDiem3D(0, 0, zFloor + 0.025, proj);
    const f1 = chieuDiem3D(RW, RD, zFloor + 0.025, proj);
    const fg = ctx.createLinearGradient(f0.x, f0.y, f1.x, f1.y);
    if (isDark) {
      fg.addColorStop(0, 'rgba(226, 244, 255, 0.045)');
      fg.addColorStop(0.55, 'rgba(255, 255, 255, 0)');
      fg.addColorStop(1, 'rgba(0, 0, 0, 0.14)');
    } else {
      fg.addColorStop(0, 'rgba(255, 255, 255, 0.36)');
      fg.addColorStop(0.5, 'rgba(255, 255, 255, 0)');
      fg.addColorStop(1, 'rgba(15, 42, 34, 0.055)');
    }
    veDaGiac2D(
      ctx,
      floorPoly.map(([x, y]) => chieuDiem3D(x, y, zFloor + 0.025, proj)),
      fg,
    );
  }

  // Vệt nắng tự nhiên chuyển sắc tan dần mềm mại chiếu vào từ cửa sổ trên cả 4 phía chuẩn CAD
  const cuaSoList = banVePhong?.cuaSo ?? [
    { canh: 'bac' as const, tu: 2.2, den: 5.0 },
    { canh: 'bac' as const, tu: 6.6, den: 9.4 },
    { canh: 'bac' as const, tu: 11.0, den: 13.8 },
  ];
  for (const cs of cuaSoList) {
    const span = cs.den - cs.tu;
    const panes = Math.max(1, Math.min(4, Math.round(span / 2.2)));
    const pw = span / panes;
    const veVetNang = (p0: DiemChieu2D, p1: DiemChieu2D, p2: DiemChieu2D, p3: DiemChieu2D) => {
      const sg = ctx.createLinearGradient(
        (p0.x + p1.x) * 0.5,
        (p0.y + p1.y) * 0.5,
        (p2.x + p3.x) * 0.5,
        (p2.y + p3.y) * 0.5,
      );
      sg.addColorStop(0, palette.roomSunlight);
      sg.addColorStop(1, 'rgba(255, 250, 224, 0)');
      veDaGiac2D(ctx, [p0, p1, p2, p3], sg);
    };
    for (let i = 0; i < panes; i++) {
      const a0 = cs.tu + i * pw + 0.12;
      const a1 = cs.tu + (i + 1) * pw - 0.12;
      if (cs.canh === 'bac') {
        veVetNang(
          chieuDiem3D(a0, 0.14, zFloor + 0.03, proj),
          chieuDiem3D(a1, 0.14, zFloor + 0.03, proj),
          chieuDiem3D(Math.min(RW - 0.2, a1 + 1.05), Math.min(RD - 0.3, 3.6), zFloor + 0.03, proj),
          chieuDiem3D(Math.min(RW - 0.2, a0 + 1.05), Math.min(RD - 0.3, 3.6), zFloor + 0.03, proj),
        );
      } else if (cs.canh === 'nam') {
        veVetNang(
          chieuDiem3D(a0, RD - 0.14, zFloor + 0.03, proj),
          chieuDiem3D(a1, RD - 0.14, zFloor + 0.03, proj),
          chieuDiem3D(Math.max(0.2, a1 - 0.75), Math.max(0.3, RD - 3.4), zFloor + 0.03, proj),
          chieuDiem3D(Math.max(0.2, a0 - 0.75), Math.max(0.3, RD - 3.4), zFloor + 0.03, proj),
        );
      } else if (cs.canh === 'tay') {
        veVetNang(
          chieuDiem3D(0.14, a0, zFloor + 0.03, proj),
          chieuDiem3D(0.14, a1, zFloor + 0.03, proj),
          chieuDiem3D(Math.min(RW - 0.3, 3.6), Math.min(RD - 0.2, a1 + 0.9), zFloor + 0.03, proj),
          chieuDiem3D(Math.min(RW - 0.3, 3.6), Math.min(RD - 0.2, a0 + 0.9), zFloor + 0.03, proj),
        );
      } else {
        veVetNang(
          chieuDiem3D(RW - 0.14, a0, zFloor + 0.03, proj),
          chieuDiem3D(RW - 0.14, a1, zFloor + 0.03, proj),
          chieuDiem3D(Math.max(0.3, RW - 3.6), Math.min(RD - 0.2, a1 + 0.8), zFloor + 0.03, proj),
          chieuDiem3D(Math.max(0.3, RW - 3.6), Math.min(RD - 0.2, a0 + 0.8), zFloor + 0.03, proj),
        );
      }
    }
  }

  // 2. Hệ 4 tường bao kiến trúc cắt thông minh 360°:
  //    - 2 tường phía sau camera luôn dựng cao 3.35m kèm len chân tường, cửa sổ kính & cửa ra vào chuẩn CAD
  //    - 2 tường phía trước camera tự động hạ thấp thành gờ cắt mặt bằng 0.24m để không bao giờ che nội thất khi xoay 360°!
  const WT = 0.36;
  const curbH = 0.24;
  const fBac = -proj.cosY;
  const fNam = proj.cosY;
  const fTay = -proj.sinY;
  const fDong = proj.sinY;

  const tinhChieuCaoTuong = (frontness: number) => {
    if (laMatBang2D) return wallH;
    const cutT = Math.min(1, Math.max(0, (frontness + 0.28) / 0.28));
    const smooth = cutT * cutT * (3 - 2 * cutT);
    return lerp(wallH, curbH, smooth);
  };

  const hBac = tinhChieuCaoTuong(fBac);
  const hNam = tinhChieuCaoTuong(fNam);
  const hTay = tinhChieuCaoTuong(fTay);
  const hDong = tinhChieuCaoTuong(fDong);

  // Bóng chân tường AO mềm tự động bám theo các bức tường đang dựng cao ở góc xoay hiện tại
  const veAoCanh = (pts: Diem2D[], h: number) => {
    const ratio = Math.max(0, Math.min(1, (h - curbH) / (wallH - curbH)));
    if (ratio < 0.05) return;
    ctx.save();
    ctx.globalAlpha = ratio;
    veDaGiac2D(
      ctx,
      pts.map(([x, y]) => chieuDiem3D(x, y, zFloor + 0.025, proj)),
      palette.wallAoShadow,
    );
    ctx.restore();
  };
  veAoCanh(
    [
      [0, 0],
      [RW, 0],
      [RW, 0.65],
      [0, 0.65],
    ],
    hBac,
  );
  veAoCanh(
    [
      [0, RD - 0.65],
      [RW, RD - 0.65],
      [RW, RD],
      [0, RD],
    ],
    hNam,
  );
  veAoCanh(
    [
      [0, 0],
      [0.65, 0],
      [0.65, RD],
      [0, RD],
    ],
    hTay,
  );
  veAoCanh(
    [
      [RW - 0.65, 0],
      [RW, 0],
      [RW, RD],
      [RW - 0.65, RD],
    ],
    hDong,
  );

  const cuaRaVaoList = banVePhong?.cuaRaVao ?? [{ canh: 'tay' as const, viTri: 7.4, rong: 2.2 }];

  // Chi tiết mặt trong tường (len chân tường, cửa sổ kính có đố nhôm, cửa ra vào CAD) khi tường đó đang ở phía sau
  const veChiTietMatTrongTuong = (canh: 'bac' | 'nam' | 'tay' | 'dong', h: number) => {
    if (laMatBang2D || h <= curbH + 0.2) return;
    const detailAlpha = Math.min(1, Math.max(0, (h - 2.65) / 0.52));

    // Len chân tường tinh tế
    if (canh === 'bac') {
      veDaGiac2D(
        ctx,
        [
          chieuDiem3D(0, 0.02, 0, proj),
          chieuDiem3D(RW, 0.02, 0, proj),
          chieuDiem3D(RW, 0.02, 0.2, proj),
          chieuDiem3D(0, 0.02, 0.2, proj),
        ],
        palette.slabSideDark,
      );
    } else if (canh === 'nam') {
      veDaGiac2D(
        ctx,
        [
          chieuDiem3D(0, RD - 0.02, 0, proj),
          chieuDiem3D(RW, RD - 0.02, 0, proj),
          chieuDiem3D(RW, RD - 0.02, 0.2, proj),
          chieuDiem3D(0, RD - 0.02, 0.2, proj),
        ],
        palette.slabSideDark,
      );
    } else if (canh === 'tay') {
      veDaGiac2D(
        ctx,
        [
          chieuDiem3D(0.02, 0, 0, proj),
          chieuDiem3D(0.02, RD, 0, proj),
          chieuDiem3D(0.02, RD, 0.2, proj),
          chieuDiem3D(0.02, 0, 0.2, proj),
        ],
        palette.slabSideDark,
      );
    } else {
      veDaGiac2D(
        ctx,
        [
          chieuDiem3D(RW - 0.02, 0, 0, proj),
          chieuDiem3D(RW - 0.02, RD, 0, proj),
          chieuDiem3D(RW - 0.02, RD, 0.2, proj),
          chieuDiem3D(RW - 0.02, 0, 0.2, proj),
        ],
        palette.slabSideDark,
      );
    }

    if (detailAlpha <= 0.02) return;
    ctx.save();
    ctx.globalAlpha = detailAlpha;

    if (canh === 'bac') {
      for (const cs of cuaSoList) {
        if (cs.canh !== 'bac') continue;
        const wPts = [
          chieuDiem3D(cs.tu, 0.04, 1.05, proj),
          chieuDiem3D(cs.den, 0.04, 1.05, proj),
          chieuDiem3D(cs.den, 0.04, 2.85, proj),
          chieuDiem3D(cs.tu, 0.04, 2.85, proj),
        ];
        veDaGiac2D(ctx, wPts, palette.glassSunTop, palette.wallCapExt, 1.15);
        veDaGiac2D(
          ctx,
          [
            wPts[3],
            { x: lerp(wPts[3].x, wPts[2].x, 0.42), y: lerp(wPts[3].y, wPts[2].y, 0.42), depth: 0 },
            { x: lerp(wPts[0].x, wPts[1].x, 0.2), y: lerp(wPts[0].y, wPts[1].y, 0.2), depth: 0 },
            wPts[0],
          ],
          palette.glassGlint,
        );
        const mullions = Math.max(1, Math.floor((cs.den - cs.tu) / 2.6));
        for (let m = 1; m < mullions; m++) {
          const mx = lerp(cs.tu, cs.den, m / mullions);
          const mBot = chieuDiem3D(mx, 0.05, 1.05, proj);
          const mTop = chieuDiem3D(mx, 0.05, 2.85, proj);
          ctx.beginPath();
          ctx.moveTo(mBot.x, mBot.y);
          ctx.lineTo(mTop.x, mTop.y);
          ctx.strokeStyle = palette.wallCapExt;
          ctx.lineWidth = 0.95;
          ctx.stroke();
        }
      }
      for (const door of cuaRaVaoList) {
        if (door.canh !== 'bac') continue;
        const x0 = door.viTri;
        const x1 = Math.min(RW - 0.3, door.viTri + door.rong);
        veDaGiac2D(
          ctx,
          [
            chieuDiem3D(x0, 0.04, 0.02, proj),
            chieuDiem3D(x1, 0.04, 0.02, proj),
            chieuDiem3D(x1, 0.04, 2.55, proj),
            chieuDiem3D(x0, 0.04, 2.55, proj),
          ],
          palette.slabSideMid,
          palette.primary,
          1.2,
        );
      }
    } else if (canh === 'tay') {
      for (const cs of cuaSoList) {
        if (cs.canh !== 'tay') continue;
        const wPts = [
          chieuDiem3D(0.04, cs.tu, 1.05, proj),
          chieuDiem3D(0.04, cs.den, 1.05, proj),
          chieuDiem3D(0.04, cs.den, 2.85, proj),
          chieuDiem3D(0.04, cs.tu, 2.85, proj),
        ];
        veDaGiac2D(ctx, wPts, palette.glassSunTop, palette.wallCapExt, 1.15);
      }
      for (const door of cuaRaVaoList) {
        if (door.canh !== 'tay') continue;
        const y0 = door.viTri;
        const y1 = Math.min(RD - 0.3, door.viTri + door.rong);
        veDaGiac2D(
          ctx,
          [
            chieuDiem3D(0.04, y0, 0.02, proj),
            chieuDiem3D(0.04, y1, 0.02, proj),
            chieuDiem3D(0.04, y1, 2.55, proj),
            chieuDiem3D(0.04, y0, 2.55, proj),
          ],
          palette.slabSideMid,
          palette.primary,
          1.2,
        );
        const gm = (y0 + y1) * 0.5;
        veDaGiac2D(
          ctx,
          [
            chieuDiem3D(0.06, gm - 0.28, 1.28, proj),
            chieuDiem3D(0.06, gm + 0.28, 1.28, proj),
            chieuDiem3D(0.06, gm + 0.28, 2.28, proj),
            chieuDiem3D(0.06, gm - 0.28, 2.28, proj),
          ],
          palette.glassSunTop,
          palette.wallCapExt,
          0.85,
        );
      }
    } else if (canh === 'nam') {
      for (const cs of cuaSoList) {
        if (cs.canh !== 'nam') continue;
        const wPts = [
          chieuDiem3D(cs.tu, RD - 0.04, 1.05, proj),
          chieuDiem3D(cs.den, RD - 0.04, 1.05, proj),
          chieuDiem3D(cs.den, RD - 0.04, 2.85, proj),
          chieuDiem3D(cs.tu, RD - 0.04, 2.85, proj),
        ];
        veDaGiac2D(ctx, wPts, palette.glassSunTop, palette.wallCapExt, 1.15);
        const mullions = Math.max(1, Math.floor((cs.den - cs.tu) / 2.2));
        for (let m = 1; m < mullions; m++) {
          const mx = lerp(cs.tu, cs.den, m / mullions);
          const mBot = chieuDiem3D(mx, RD - 0.05, 1.05, proj);
          const mTop = chieuDiem3D(mx, RD - 0.05, 2.85, proj);
          ctx.beginPath();
          ctx.moveTo(mBot.x, mBot.y);
          ctx.lineTo(mTop.x, mTop.y);
          ctx.strokeStyle = palette.wallCapExt;
          ctx.lineWidth = 0.95;
          ctx.stroke();
        }
      }
      for (const door of cuaRaVaoList) {
        if (door.canh !== 'nam') continue;
        const x0 = door.viTri;
        const x1 = Math.min(RW - 0.3, door.viTri + door.rong);
        veDaGiac2D(
          ctx,
          [
            chieuDiem3D(x0, RD - 0.04, 0.02, proj),
            chieuDiem3D(x1, RD - 0.04, 0.02, proj),
            chieuDiem3D(x1, RD - 0.04, 2.55, proj),
            chieuDiem3D(x0, RD - 0.04, 2.55, proj),
          ],
          palette.slabSideMid,
          palette.primary,
          1.2,
        );
      }
    } else if (canh === 'dong') {
      for (const cs of cuaSoList) {
        if (cs.canh !== 'dong') continue;
        const wPts = [
          chieuDiem3D(RW - 0.04, cs.tu, 1.05, proj),
          chieuDiem3D(RW - 0.04, cs.den, 1.05, proj),
          chieuDiem3D(RW - 0.04, cs.den, 2.85, proj),
          chieuDiem3D(RW - 0.04, cs.tu, 2.85, proj),
        ];
        veDaGiac2D(ctx, wPts, palette.glassSunTop, palette.wallCapExt, 1.15);
      }
      for (const door of cuaRaVaoList) {
        if (door.canh !== 'dong') continue;
        const y0 = door.viTri;
        const y1 = Math.min(RD - 0.3, door.viTri + door.rong);
        veDaGiac2D(
          ctx,
          [
            chieuDiem3D(RW - 0.04, y0, 0.02, proj),
            chieuDiem3D(RW - 0.04, y1, 0.02, proj),
            chieuDiem3D(RW - 0.04, y1, 2.55, proj),
            chieuDiem3D(RW - 0.04, y0, 2.55, proj),
          ],
          palette.slabSideMid,
          palette.primary,
          1.35,
        );
        const gm = (y0 + y1) * 0.5;
        veDaGiac2D(
          ctx,
          [
            chieuDiem3D(RW - 0.06, gm - 0.26, 1.25, proj),
            chieuDiem3D(RW - 0.06, gm + 0.26, 1.25, proj),
            chieuDiem3D(RW - 0.06, gm + 0.26, 2.25, proj),
            chieuDiem3D(RW - 0.06, gm - 0.26, 2.25, proj),
          ],
          palette.glassSunTop,
          palette.wallCapExt,
          0.9,
        );
      }
    }

    ctx.restore();
  };

  type WallPiece = {
    depth: number;
    isFront: boolean;
    draw: () => void;
  };
  const backWalls: WallPiece[] = [];
  const frontCurbs: WallPiece[] = [];

  const themDoanTuong = (
    poly: Diem2D[],
    cx: number,
    cy: number,
    h: number,
    isFront: boolean,
    sideFill: string,
    afterDraw?: () => void,
  ) => {
    const mid = chieuDiem3D(cx, cy, h * 0.5, proj);
    const piece: WallPiece = {
      depth: mid.depth,
      isFront,
      draw: () => {
        veKhoiDaGiac3D(ctx, poly, zFloor, h, proj, palette, {
          topFill: palette.wallCapExt,
          topStroke: isFront
            ? isDark
              ? 'rgba(255,255,255,0.22)'
              : 'rgba(18,46,38,0.26)'
            : undefined,
          topStrokeWidth: isFront ? 0.95 : 0.7,
          sideFillOverride: sideFill,
        });
        if (afterDraw) afterDraw();
      },
    };
    if (!laMatBang2D && isFront) frontCurbs.push(piece);
    else backWalls.push(piece);
  };

  // 4 trụ góc tường liên kết kín khít không bao giờ bị hở mí ở mọi góc xoay 360°
  const corners: Array<{ poly: Diem2D[]; cx: number; cy: number; h: number; isFront: boolean }> = [
    {
      poly: [
        [-WT, -WT],
        [0, -WT],
        [0, 0],
        [-WT, 0],
      ],
      cx: -WT * 0.5,
      cy: -WT * 0.5,
      h: Math.max(hBac, hTay),
      isFront: fBac >= 0 && fTay >= 0,
    },
    {
      poly: [
        [RW, -WT],
        [RW + WT, -WT],
        [RW + WT, 0],
        [RW, 0],
      ],
      cx: RW + WT * 0.5,
      cy: -WT * 0.5,
      h: Math.max(hBac, hDong),
      isFront: fBac >= 0 && fDong >= 0,
    },
    {
      poly: [
        [-WT, RD],
        [0, RD],
        [0, RD + WT],
        [-WT, RD + WT],
      ],
      cx: -WT * 0.5,
      cy: RD + WT * 0.5,
      h: Math.max(hNam, hTay),
      isFront: fNam >= 0 && fTay >= 0,
    },
    {
      poly: [
        [RW, RD],
        [RW + WT, RD],
        [RW + WT, RD + WT],
        [RW, RD + WT],
      ],
      cx: RW + WT * 0.5,
      cy: RD + WT * 0.5,
      h: Math.max(hNam, hDong),
      isFront: fNam >= 0 && fDong >= 0,
    },
  ];
  for (const c of corners) {
    themDoanTuong(c.poly, c.cx, c.cy, c.h, c.isFront, palette.wallFaceMid);
  }

  // 4 thân tường bao Bắc / Nam / Tây / Đông
  themDoanTuong(
    [
      [0, -WT],
      [RW, -WT],
      [RW, 0],
      [0, 0],
    ],
    RW * 0.5,
    -WT * 0.5,
    hBac,
    fBac >= 0,
    palette.wallFaceSun,
    () => veChiTietMatTrongTuong('bac', hBac),
  );
  themDoanTuong(
    [
      [0, RD],
      [RW, RD],
      [RW, RD + WT],
      [0, RD + WT],
    ],
    RW * 0.5,
    RD + WT * 0.5,
    hNam,
    fNam >= 0,
    palette.wallFaceSun,
    () => veChiTietMatTrongTuong('nam', hNam),
  );
  themDoanTuong(
    [
      [-WT, 0],
      [0, 0],
      [0, RD],
      [-WT, RD],
    ],
    -WT * 0.5,
    RD * 0.5,
    hTay,
    fTay >= 0,
    palette.wallFaceMid,
    () => veChiTietMatTrongTuong('tay', hTay),
  );
  themDoanTuong(
    [
      [RW, 0],
      [RW + WT, 0],
      [RW + WT, RD],
      [RW, RD],
    ],
    RW + WT * 0.5,
    RD * 0.5,
    hDong,
    fDong >= 0,
    palette.wallFaceMid,
    () => veChiTietMatTrongTuong('dong', hDong),
  );

  // Vẽ toàn bộ tường phía sau (và cả 4 tường bao khi ở chế độ Bằng 2D) trước nội thất
  backWalls.sort((a, b) => a.depth - b.depth);
  for (const w of backWalls) w.draw();

  // Khối lõi kết cấu khuyết góc (tạo hình chữ L khớp 100% mặt bằng tầng cho Phòng CNTT)
  for (const loi of banVePhong?.khuLoiKetCau ?? []) {
    const hLoi = laMatBang2D ? wallH : Math.min(hTay, hNam) > curbH + 0.4 ? wallH * 0.82 : curbH + 0.18;
    const loiPoly: Diem2D[] = [
      [loi.x1, loi.y1],
      [loi.x2, loi.y1],
      [loi.x2, loi.y2],
      [loi.x1, loi.y2],
    ];
    veKhoiDaGiac3D(ctx, loiPoly, zFloor, hLoi, proj, palette, {
      topFill: isDark ? '#1a232d' : '#d5e0dc',
      topStroke: palette.wallCapInt,
      topStrokeWidth: 1.2,
      sideFillOverride: palette.wallFaceShade,
    });
  }

  // Ký hiệu kiến trúc cửa sổ kính & cung mở cửa ra vào 90° theo tọa độ thế giới thực (chuẩn xác ở mọi góc 2D/3D/xoay!)
  for (const door of cuaRaVaoList) {
    const zDoor = zFloor + 0.08;
    const r = door.rong;
    let hingeW: [number, number];
    let openLeafW: [number, number];
    const arcWorld: Array<[number, number]> = [];
    const steps = 12;

    if (door.canh === 'tay') {
      hingeW = [0.04, door.viTri];
      openLeafW = [0.04 + r, door.viTri];
      for (let i = 0; i <= steps; i++) {
        const a = (i / steps) * (Math.PI * 0.5);
        arcWorld.push([0.04 + r * Math.cos(a), door.viTri + r * Math.sin(a)]);
      }
    } else if (door.canh === 'dong') {
      hingeW = [RW - 0.04, door.viTri];
      openLeafW = [RW - 0.04 - r, door.viTri];
      for (let i = 0; i <= steps; i++) {
        const a = (i / steps) * (Math.PI * 0.5);
        arcWorld.push([RW - 0.04 - r * Math.cos(a), door.viTri + r * Math.sin(a)]);
      }
    } else if (door.canh === 'bac') {
      hingeW = [door.viTri, 0.04];
      openLeafW = [door.viTri, 0.04 + r];
      for (let i = 0; i <= steps; i++) {
        const a = (i / steps) * (Math.PI * 0.5);
        arcWorld.push([door.viTri + r * Math.sin(a), 0.04 + r * Math.cos(a)]);
      }
    } else {
      hingeW = [door.viTri, RD - 0.04];
      openLeafW = [door.viTri, RD - 0.04 - r];
      for (let i = 0; i <= steps; i++) {
        const a = (i / steps) * (Math.PI * 0.5);
        arcWorld.push([door.viTri + r * Math.sin(a), RD - 0.04 - r * Math.cos(a)]);
      }
    }

    const hingePt = chieuDiem3D(hingeW[0], hingeW[1], zDoor, proj);
    const leafPt = chieuDiem3D(openLeafW[0], openLeafW[1], zDoor, proj);
    const arcPts = arcWorld.map(([wx, wy]) => chieuDiem3D(wx, wy, zDoor, proj));

    ctx.save();
    // Vùng quạt mở cửa trong suốt + cánh cửa sắc nét + cung nét đứt 90°
    veDaGiac2D(
      ctx,
      [hingePt, ...arcPts],
      isDark ? 'rgba(16, 185, 129, 0.09)' : 'rgba(14, 124, 82, 0.08)',
    );
    ctx.beginPath();
    ctx.moveTo(hingePt.x, hingePt.y);
    ctx.lineTo(leafPt.x, leafPt.y);
    ctx.strokeStyle = palette.primary;
    ctx.lineWidth = laMatBang2D ? 2.2 : 1.75;
    ctx.stroke();

    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(arcPts[0].x, arcPts[0].y);
    for (let i = 1; i < arcPts.length; i++) {
      ctx.lineTo(arcPts[i].x, arcPts[i].y);
    }
    ctx.strokeStyle = palette.primary;
    ctx.lineWidth = 1.15;
    ctx.stroke();
    ctx.restore();
  }

  // Cửa sổ CAD trên đỉnh gờ tường (luôn rõ nét cả ở chế độ 2D lẫn trên tường thấp phía trước ở chế độ 3D!)
  const veThanhCuaSoTrenTuong = (cs: { canh: 'bac' | 'nam' | 'tay' | 'dong'; tu: number; den: number }, zTop: number) => {
    const poly: Diem2D[] =
      cs.canh === 'bac'
        ? [
            [cs.tu, -0.34],
            [cs.den, -0.34],
            [cs.den, -0.02],
            [cs.tu, -0.02],
          ]
        : cs.canh === 'nam'
          ? [
              [cs.tu, RD + 0.02],
              [cs.den, RD + 0.02],
              [cs.den, RD + 0.34],
              [cs.tu, RD + 0.34],
            ]
          : cs.canh === 'tay'
            ? [
                [-0.34, cs.tu],
                [-0.02, cs.tu],
                [-0.02, cs.den],
                [-0.34, cs.den],
              ]
            : [
                [RW + 0.02, cs.tu],
                [RW + 0.34, cs.tu],
                [RW + 0.34, cs.den],
                [RW + 0.02, cs.den],
              ];
    veDaGiac2D(
      ctx,
      poly.map(([x, y]) => chieuDiem3D(x, y, zTop, proj)),
      palette.glassSunTop,
      isDark ? '#38bdf8' : '#0284c7',
      1.35,
    );
  };
  if (laMatBang2D) {
    for (const cs of cuaSoList) {
      veThanhCuaSoTrenTuong(cs, wallH + 0.03);
    }
  }

  // Ở chế độ Bằng 2D: in tên toàn bộ các buồng/phòng trực tiếp trên sàn (nhìn phẳng không bị vách che)
  if (laMatBang2D && banVePhong?.nhanBuongSan && banVePhong.nhanBuongSan.length > 0) {
    const fontSize = Math.round(Math.max(11, Math.min(13.5, proj.scale * 0.56)));
    ctx.save();
    ctx.font = `600 ${fontSize}px Roboto, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 3;
    ctx.strokeStyle = isDark ? 'rgba(18, 22, 26, 0.78)' : 'rgba(248, 250, 249, 0.9)';
    ctx.fillStyle = isDark ? 'rgba(245, 245, 247, 0.88)' : 'rgba(29, 29, 31, 0.86)';
    for (const lb of banVePhong.nhanBuongSan) {
      const pt = chieuDiem3D(lb.x, lb.y, zFloor + 0.05, proj);
      ctx.strokeText(lb.nhan, pt.x, pt.y);
      ctx.fillText(lb.nhan, pt.x, pt.y);
    }
    ctx.restore();
  }

  // 3. Hàng đợi sắp xếp chiều sâu 3D (Painter's Algorithm): Vách ngăn nội bộ + Nội thất chuyên môn + Bàn máy tính xoay theo CAD
  type RoomObj = { depth: number; draw: () => void };
  const roomQueue: RoomObj[] = [];

  // 3a. Hệ vách ngăn nội bộ, vách kính quan sát & quầy giao dịch chuẩn CAD (chia nhỏ đoạn ~4m để sắp chiều sâu hoàn hảo)
  for (const seg of banVePhong?.vachNoiBo ?? []) {
    const dx = seg.x2 - seg.x1;
    const dy = seg.y2 - seg.y1;
    const len = Math.hypot(dx, dy);
    const pieces = Math.max(1, Math.ceil(len / 4.2));
    const thick = seg.loai === 'quay' ? 0.42 : seg.loai === 'kinh' ? 0.14 : 0.24;
    for (let i = 0; i < pieces; i++) {
      const t0 = i / pieces;
      const t1 = (i + 1) / pieces;
      const sx1 = seg.x1 + dx * t0;
      const sy1 = seg.y1 + dy * t0;
      const sx2 = seg.x1 + dx * t1;
      const sy2 = seg.y1 + dy * t1;
      const mid = chieuDiem3D((sx1 + sx2) * 0.5, (sy1 + sy2) * 0.5, seg.cao * 0.5, proj);
      const subLen = Math.hypot(sx2 - sx1, sy2 - sy1);
      const angleDeg = (Math.atan2(sy2 - sy1, sx2 - sx1) * 180) / Math.PI;
      roomQueue.push({
        depth: mid.depth,
        draw: () => {
          if (seg.loai === 'kinh') {
            // Vách kính quan sát trong suốt (P. DSA, ICU, Server Room, P. Phó Giám đốc, Nha Khoa)
            veHopXoay3D(
              ctx,
              (sx1 + sx2) * 0.5,
              (sy1 + sy2) * 0.5,
              subLen,
              thick,
              zFloor,
              0.72,
              angleDeg,
              proj,
              palette,
              palette.wallCapInt,
              palette.wallFaceMid,
            );
            veHopXoay3D(
              ctx,
              (sx1 + sx2) * 0.5,
              (sy1 + sy2) * 0.5,
              subLen,
              0.08,
              0.72,
              seg.cao,
              angleDeg,
              proj,
              palette,
              isDark ? 'rgba(56, 189, 248, 0.28)' : 'rgba(186, 230, 253, 0.46)',
              isDark ? 'rgba(56, 189, 248, 0.22)' : 'rgba(125, 211, 252, 0.36)',
              palette.primary,
            );
          } else if (seg.loai === 'quay') {
            // Vách quầy đón tiếp / điều dưỡng trực 1.12m mặt đá sáng + mặt đứng xanh y tế
            veHopXoay3D(
              ctx,
              (sx1 + sx2) * 0.5,
              (sy1 + sy2) * 0.5,
              subLen,
              thick,
              zFloor,
              seg.cao,
              angleDeg,
              proj,
              palette,
              palette.counterTop,
              palette.counterFront,
              palette.primary,
              true,
              0.14,
            );
          } else {
            veHopXoay3D(
              ctx,
              (sx1 + sx2) * 0.5,
              (sy1 + sy2) * 0.5,
              subLen,
              thick,
              zFloor,
              seg.cao,
              angleDeg,
              proj,
              palette,
              palette.wallCapInt,
              palette.wallFaceMid,
              isDark ? 'rgba(255,255,255,0.10)' : 'rgba(15, 23, 42, 0.14)',
              true,
              0.12,
            );
          }
        },
      });
    }
  }

  // 3b. Đồ nội thất kiến trúc chuyên môn theo đúng bản vẽ CAD từng phòng
  for (const prop of banVePhong?.noiThat ?? []) {
    const goc = prop.goc ?? 0;
    const mid = chieuDiem3D(prop.cx, prop.cy, 0.85, proj);
    roomQueue.push({
      depth: mid.depth,
      draw: () => {
        switch (prop.loai) {
          case 'cay-xanh':
            veHopXoay3D(ctx, prop.cx, prop.cy, 0.68, 0.68, zFloor, 0.52, 0, proj, palette, palette.slabSideMid, palette.slabSideDark, undefined, true, 0.14);
            veCayXanhKienTruc3D(ctx, prop.cx, prop.cy, 0.44, 1.38, proj, palette);
            return;
          case 'tu-server':
            veHopXoay3D(ctx, prop.cx, prop.cy, prop.w, prop.d, zFloor, 2.25, goc, proj, palette, palette.rackTop, palette.rackSide, palette.primary, true, 0.16);
            if (!laMatBang2D) {
              // Khe thông gió chuẩn 42U mặt tủ rack + 3 đèn LED trạng thái xanh ngọc / xanh dương
              ctx.beginPath();
              for (const vz of [0.55, 0.82, 1.08, 1.38, 1.68, 1.96]) {
                const v1 = chieuDiem3D(prop.cx - prop.w * 0.51, prop.cy - prop.d * 0.34, vz, proj);
                const v2 = chieuDiem3D(prop.cx - prop.w * 0.51, prop.cy + prop.d * 0.34, vz, proj);
                ctx.moveTo(v1.x, v1.y);
                ctx.lineTo(v2.x, v2.y);
              }
              ctx.strokeStyle = isDark ? 'rgba(148, 163, 184, 0.28)' : 'rgba(226, 232, 240, 0.42)';
              ctx.lineWidth = 0.8;
              ctx.stroke();
              for (const lz of [1.85, 1.55, 1.25]) {
                const led = chieuDiem3D(prop.cx - prop.w * 0.52, prop.cy, lz, proj);
                ctx.beginPath();
                ctx.arc(led.x, led.y, 1.9, 0, Math.PI * 2);
                ctx.fillStyle = lz === 1.55 ? '#38bdf8' : '#10b981';
                ctx.fill();
              }
            }
            return;
          case 'tu-ho-so':
            veHopXoay3D(ctx, prop.cx, prop.cy, prop.w, prop.d, zFloor, 1.85, goc, proj, palette, palette.woodTop, palette.woodSide, palette.slabRimLight, true, 0.14);
            return;
          case 'tu-thuoc':
            veHopXoay3D(ctx, prop.cx, prop.cy, prop.w, prop.d, zFloor, 1.9, goc, proj, palette, palette.counterTop, palette.slabSideMid, palette.primary, true, 0.14);
            return;
          case 'man-hinh-tv':
            veHopXoay3D(ctx, prop.cx, prop.cy, prop.w, prop.d, 1.25, 2.65, goc, proj, palette, '#0f172a', '#1e293b', palette.primary, false);
            return;
          case 'giuong-benh': {
            const r = (goc * Math.PI) / 180;
            const ux = Math.cos(r);
            const uy = Math.sin(r);
            veHopXoay3D(ctx, prop.cx, prop.cy, prop.w, prop.d, zFloor, 0.58, goc, proj, palette, palette.bedSheet, palette.slabSideMid, palette.wallCapInt, true, 0.14);
            // Đầu giường + gối trắng + chăn xanh y tế gấp gọn
            veHopXoay3D(ctx, prop.cx - ux * prop.w * 0.44, prop.cy - uy * prop.w * 0.44, 0.12, prop.d * 0.96, zFloor, 0.95, goc, proj, palette, palette.wallFaceSun, palette.slabSideDark);
            veHopXoay3D(ctx, prop.cx - ux * prop.w * 0.28, prop.cy - uy * prop.w * 0.28, prop.w * 0.22, prop.d * 0.68, 0.58, 0.72, goc, proj, palette, palette.bedPillow, palette.slabSideMid);
            veHopXoay3D(ctx, prop.cx + ux * prop.w * 0.16, prop.cy + uy * prop.w * 0.16, prop.w * 0.54, prop.d * 0.88, 0.58, 0.69, goc, proj, palette, palette.bedBlanket, palette.counterFront);
            return;
          }
          case 'ban-mo': {
            const pool = chieuDiem3D(prop.cx, prop.cy, zFloor + 0.04, proj);
            const pr = Math.max(14, prop.w * 0.52 * proj.scale);
            const pg = ctx.createRadialGradient(pool.x, pool.y, 0, pool.x, pool.y, pr);
            pg.addColorStop(0, isDark ? 'rgba(52, 211, 153, 0.20)' : 'rgba(16, 185, 129, 0.14)');
            pg.addColorStop(1, 'rgba(16, 185, 129, 0)');
            ctx.fillStyle = pg;
            ctx.beginPath();
            ctx.arc(pool.x, pool.y, pr, 0, Math.PI * 2);
            ctx.fill();

            // Trụ inox + mặt bàn phẫu thuật + gối đầu + đèn mổ LED đôi treo trần
            veHopXoay3D(ctx, prop.cx, prop.cy, prop.w * 0.36, prop.d * 0.36, zFloor, 0.58, goc, proj, palette, '#94a3b8', '#475569', undefined, true, 0.15);
            veHopXoay3D(ctx, prop.cx, prop.cy, prop.w, prop.d * 0.70, 0.58, 0.88, goc, proj, palette, palette.counterFront, palette.slabSideDark, palette.slabRimLight);
            const lamp = chieuDiem3D(prop.cx, prop.cy, 2.08, proj);
            const lr = Math.max(8.5, prop.d * 0.36 * proj.scale);
            ctx.beginPath();
            ctx.arc(lamp.x, lamp.y, lr, 0, Math.PI * 2);
            ctx.fillStyle = isDark ? 'rgba(167, 243, 208, 0.82)' : 'rgba(232, 253, 248, 0.96)';
            ctx.fill();
            ctx.strokeStyle = palette.primary;
            ctx.lineWidth = 1.4;
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(lamp.x, lamp.y, lr * 0.34, 0, Math.PI * 2);
            ctx.fillStyle = palette.primary;
            ctx.fill();
            return;
          }
          case 'may-cdha': {
            veHopXoay3D(ctx, prop.cx + prop.w * 0.12, prop.cy, prop.w * 0.74, prop.d * 0.44, zFloor, 0.82, goc, proj, palette, palette.bedSheet, palette.slabSideMid, undefined, true, 0.15);
            veHopXoay3D(ctx, prop.cx - prop.w * 0.22, prop.cy, prop.w * 0.38, prop.d * 0.96, zFloor, 2.1, goc, proj, palette, palette.wallFaceSun, palette.glassShadeTop, palette.primary, true, 0.16);
            const bore = chieuDiem3D(prop.cx - prop.w * 0.02, prop.cy, 1.2, proj);
            const br = Math.max(6.5, prop.d * 0.24 * proj.scale);
            ctx.beginPath();
            ctx.ellipse(bore.x, bore.y, br * 0.72, br, 0, 0, Math.PI * 2);
            ctx.fillStyle = palette.elevatorShaft;
            ctx.fill();
            ctx.strokeStyle = palette.primary;
            ctx.lineWidth = 1.2;
            ctx.stroke();
            return;
          }
          case 'ban-lab':
            veHopXoay3D(ctx, prop.cx, prop.cy, prop.w, prop.d, zFloor, 0.9, goc, proj, palette, palette.slabTop, palette.slabSideDark, palette.wallCapInt, true, 0.14);
            return;
          case 'ghe-nha':
            veHopXoay3D(ctx, prop.cx, prop.cy, prop.w, prop.d * 0.82, zFloor, 0.72, goc, proj, palette, palette.glassSunTop, palette.counterFront, palette.primary, true, 0.14);
            veHopXoay3D(ctx, prop.cx - prop.w * 0.26, prop.cy, prop.w * 0.28, prop.d * 0.65, 0.72, 1.02, goc, proj, palette, palette.bedPillow, palette.glassShadeTop);
            return;
          case 'ban-hop': {
            veHopXoay3D(ctx, prop.cx, prop.cy, prop.w, prop.d, zFloor, 0.82, goc, proj, palette, palette.woodTop, palette.woodSide, palette.slabRimLight, true, 0.15);
            const chairs = Math.max(2, Math.min(5, Math.floor(prop.w / 1.15)));
            for (let i = 0; i < chairs; i++) {
              const ox = -prop.w * 0.42 + (prop.w * 0.84 * (i + 0.5)) / chairs;
              veHopXoay3D(ctx, prop.cx + ox, prop.cy - prop.d * 0.5 - 0.34, 0.46, 0.42, zFloor + 0.12, zFloor + 0.62, goc, proj, palette, palette.chairFill, '#1e293b');
              veHopXoay3D(ctx, prop.cx + ox, prop.cy + prop.d * 0.5 + 0.34, 0.46, 0.42, zFloor + 0.12, zFloor + 0.62, goc, proj, palette, palette.chairFill, '#1e293b');
            }
            return;
          }
          case 'sofa': {
            const r = (goc * Math.PI) / 180;
            const sx = -Math.sin(r);
            const sy = Math.cos(r);
            veHopXoay3D(ctx, prop.cx, prop.cy, prop.w, prop.d, zFloor, 0.46, goc, proj, palette, palette.chairFill, palette.rackSide, undefined, true, 0.14);
            veHopXoay3D(ctx, prop.cx - sx * prop.d * 0.38, prop.cy - sy * prop.d * 0.38, prop.w, prop.d * 0.24, 0.46, 0.86, goc, proj, palette, palette.chairFill, '#0f172a');
            return;
          }
          case 'ghe-cho':
            veHopXoay3D(ctx, prop.cx, prop.cy, prop.w, prop.d, zFloor, 0.52, goc, proj, palette, palette.slabSideMid, palette.slabSideDark, undefined, true, 0.12);
            return;
          case 'ban-can-tin':
            veHopXoay3D(ctx, prop.cx, prop.cy, prop.w * 0.62, prop.d * 0.62, zFloor, 0.78, goc, proj, palette, palette.woodTop, palette.woodSide, undefined, true, 0.14);
            for (const [ox, oy] of [
              [0, -prop.d * 0.44],
              [0, prop.d * 0.44],
              [-prop.w * 0.44, 0],
              [prop.w * 0.44, 0],
            ]) {
              veHopXoay3D(ctx, prop.cx + ox, prop.cy + oy, 0.44, 0.44, zFloor, 0.5, 0, proj, palette, palette.chairFill, palette.rackSide);
            }
            return;
          default:
            veHopXoay3D(ctx, prop.cx, prop.cy, prop.w, prop.d, zFloor, 1.05, goc, proj, palette, palette.counterTop, palette.counterFront, undefined, true, 0.14);
        }
      },
    });
  }

  // 3c. Các bàn máy tính 3D đặt đúng tọa độ (mét) + xoay thực theo `huongQuay` + ký hiệu ổ mạng LAN CAD!
  const viTriNhanMay: KetQuaVeGocPhong['viTriNhanMay'] = [];
  const daGiacChieuMay: KetQuaVeGocPhong['daGiacChieuMay'] = [];

  danhSachBan.forEach((ban, idx) => {
    const cx = ban.x;
    const cy = ban.y;
    const bw = Math.max(1.4, ban.w);
    const bd = Math.max(0.88, ban.d);
    const bh = ban.kieuBan === 'rack' ? 1.38 : ban.kieuBan === 'quay' ? 1.08 : 0.84;
    const rotDeg = ban.huongQuay;
    const rad = (rotDeg * Math.PI) / 180;
    const cR = Math.cos(rad);
    const sR = Math.sin(rad);
    const toWorld = (lx: number, ly: number): [number, number] => [
      cx + lx * cR - ly * sR,
      cy + lx * sR + ly * cR,
    ];

    const dangChon = ban.may.id === mayChonId;
    const dangHover = ban.may.id === mayHoverId;
    const statusColor =
      ban.may.trangThai === TRANG_THAI_TAI_SAN.HU_HONG
        ? '#f43f5e'
        : ban.may.trangThai === TRANG_THAI_TAI_SAN.DANG_SUA_CHUA
          ? '#f59e0b'
          : '#10b981';

    // Hit-test đa giác xoay chuẩn theo góc bàn
    const hitPts: Diem2D[] = [
      toWorld(-bw * 0.62, -bd * 0.62),
      toWorld(bw * 0.62, -bd * 0.62),
      toWorld(bw * 0.62, bd * 0.72),
      toWorld(-bw * 0.62, bd * 0.72),
    ].map(([x, y]) => {
      const pt = chieuDiem3D(x, y, bh * 0.5, proj);
      return [pt.x, pt.y] as Diem2D;
    });
    daGiacChieuMay.push({ mayId: ban.may.id, pts: hitPts });

    // Ở chế độ 2D: neo nhãn hơi dịch nhẹ về phía lối đi trước bàn để không bao giờ che mặt bàn, màn hình hay mũi tên hướng
    const [pinWx, pinWy] = laMatBang2D ? toWorld(0, bd * 1.48) : [cx, cy];
    const anchorDeskPt = chieuDiem3D(cx, cy, bh + (laMatBang2D ? 0.2 : 1.0), proj);
    const pinPt = laMatBang2D
      ? chieuDiem3D(pinWx, pinWy, bh + 0.2, proj)
      : anchorDeskPt;
    viTriNhanMay.push({
      mayId: ban.may.id,
      soThuTu: idx + 1,
      x: anchorDeskPt.x,
      y: anchorDeskPt.y,
      labelX: pinPt.x,
      labelY: pinPt.y,
    });

    const mid = chieuDiem3D(cx, cy, bh * 0.5, proj);
    roomQueue.push({
      depth: mid.depth,
      draw: () => {
        // Vùng sáng định vị dưới sàn khi đang chọn / rê chuột (nổi bật rõ rệt vị trí máy trên bàn)
        if (dangChon || dangHover) {
          const ringPts: Diem2D[] = [];
          const rx = bw * 0.78;
          const ry = bd * 0.88;
          for (let a = 0; a < 20; a++) {
            const ang = (a / 20) * Math.PI * 2;
            ringPts.push(toWorld(Math.cos(ang) * rx, Math.sin(ang) * ry));
          }
          if (dangChon) {
            const outerPts: Diem2D[] = [];
            for (let a = 0; a < 20; a++) {
              const ang = (a / 20) * Math.PI * 2;
              outerPts.push(toWorld(Math.cos(ang) * (rx + 0.24), Math.sin(ang) * (ry + 0.24)));
            }
            veDaGiac2D(
              ctx,
              outerPts.map(([x, y]) => chieuDiem3D(x, y, zFloor + 0.04, proj)),
              isDark ? 'rgba(16, 185, 129, 0.14)' : 'rgba(14, 124, 82, 0.12)',
              isDark ? 'rgba(52, 211, 153, 0.55)' : 'rgba(5, 150, 105, 0.45)',
              1.35,
            );
          }
          veDaGiac2D(
            ctx,
            ringPts.map(([x, y]) => chieuDiem3D(x, y, zFloor + 0.06, proj)),
            dangChon ? palette.primarySoft : 'rgba(16, 185, 129, 0.12)',
            dangChon ? (isDark ? '#34d399' : '#059669') : undefined,
            dangChon ? 2.4 : 0,
          );
        }

        // Ghế xoay công thái học đặt đúng phía người ngồi (chân xoay + nệm ngồi + tựa lưng cao xoay chuẩn huongQuay!)
        if (ban.kieuBan !== 'rack') {
          const [chX, chY] = toWorld(0, bd * 0.66);
          const chBasePt = chieuDiem3D(chX, chY, zFloor + 0.04, proj);
          const chBaseR = Math.max(3.0, 0.32 * proj.scale);
          ctx.beginPath();
          ctx.ellipse(chBasePt.x, chBasePt.y, chBaseR, chBaseR * 0.68, 0, 0, Math.PI * 2);
          ctx.fillStyle = palette.shadowAmbient;
          ctx.fill();
          veHopXoay3D(ctx, chX, chY, 0.14, 0.14, zFloor + 0.04, zFloor + 0.38, rotDeg, proj, palette, '#475569', '#1e293b');
          veHopXoay3D(ctx, chX, chY, 0.56, 0.50, zFloor + 0.36, zFloor + 0.46, rotDeg, proj, palette, palette.chairFill, '#1e293b');
          const [bkX, bkY] = toWorld(0, bd * 0.66 + 0.22);
          veHopXoay3D(ctx, bkX, bkY, 0.52, 0.10, zFloor + 0.44, zFloor + 0.96, rotDeg, proj, palette, palette.chairFill, '#0f172a', 'rgba(255,255,255,0.08)');
        }

        // Bàn làm việc / Quầy giao dịch / Tủ kỹ thuật xoay đúng góc CAD (thân bàn hõm nhẹ + mặt bàn nổi khối chân thực)
        const deskTop =
          ban.kieuBan === 'rack'
            ? palette.rackTop
            : ban.kieuBan === 'quay'
              ? palette.counterTop
              : palette.woodTop;
        const deskSide =
          ban.kieuBan === 'rack'
            ? palette.rackSide
            : ban.kieuBan === 'quay'
              ? palette.counterFront
              : palette.woodSide;

        veHopXoay3D(
          ctx,
          cx,
          cy,
          bw * 0.94,
          bd * 0.90,
          zFloor,
          bh - 0.07,
          rotDeg,
          proj,
          palette,
          deskSide,
          deskSide,
          undefined,
          true,
          0.16,
        );
        veHopXoay3D(
          ctx,
          cx,
          cy,
          bw,
          bd,
          bh - 0.07,
          bh,
          rotDeg,
          proj,
          palette,
          deskTop,
          deskSide,
          dangChon ? palette.primary : palette.slabRimLight,
        );

        // Thùng máy PC (case) + đèn nguồn LED xanh xoay cùng bàn
        if (ban.kieuBan !== 'rack') {
          const [pcX, pcY] = toWorld(bw * 0.34, -bd * 0.06);
          veHopXoay3D(ctx, pcX, pcY, 0.24, 0.48, bh, bh + 0.46, rotDeg, proj, palette, palette.rackTop, palette.rackSide, 'rgba(255,255,255,0.08)');
          if (!laMatBang2D) {
            const [ledX, ledY] = toWorld(bw * 0.34, bd * 0.18);
            const ledPt = chieuDiem3D(ledX, ledY, bh + 0.36, proj);
            ctx.beginPath();
            ctx.arc(ledPt.x, ledPt.y, 1.5, 0, Math.PI * 2);
            ctx.fillStyle = statusColor;
            ctx.fill();
          }
        }

        // Tấm lót chuột + Bàn phím + Chuột không dây + ánh hắt dịu từ màn hình xuống mặt bàn
        const [padX, padY] = toWorld(bw * 0.16, bd * 0.19);
        veDaGiac2D(
          ctx,
          [
            chieuDiem3D(...toWorld(bw * 0.04, bd * 0.06), bh + 0.008, proj),
            chieuDiem3D(...toWorld(bw * 0.28, bd * 0.06), bh + 0.008, proj),
            chieuDiem3D(...toWorld(bw * 0.28, bd * 0.32), bh + 0.008, proj),
            chieuDiem3D(...toWorld(bw * 0.04, bd * 0.32), bh + 0.008, proj),
          ],
          isDark ? 'rgba(15, 23, 42, 0.55)' : 'rgba(30, 41, 59, 0.22)',
        );
        // Ánh sáng nhẹ từ màn hình hắt ra trước mặt bàn làm việc
        const [glX, glY] = toWorld(-bw * 0.06, bd * 0.05);
        const deskGlowPt = chieuDiem3D(glX, glY, bh + 0.012, proj);
        const dgR = Math.max(8, bw * 0.28 * proj.scale);
        const deskGlow = ctx.createRadialGradient(deskGlowPt.x, deskGlowPt.y, 0, deskGlowPt.x, deskGlowPt.y, dgR);
        deskGlow.addColorStop(
          0,
          isDark ? 'rgba(125, 211, 252, 0.16)' : 'rgba(255, 255, 255, 0.32)',
        );
        deskGlow.addColorStop(1, 'rgba(125, 211, 252, 0)');
        ctx.fillStyle = deskGlow;
        ctx.beginPath();
        ctx.ellipse(deskGlowPt.x, deskGlowPt.y, dgR, dgR * 0.56, 0, 0, Math.PI * 2);
        ctx.fill();

        const [kbX, kbY] = toWorld(-bw * 0.06, bd * 0.18);
        veHopXoay3D(ctx, kbX, kbY, Math.min(0.62, bw * 0.36), 0.20, bh, bh + 0.035, rotDeg, proj, palette, '#334155', '#1e293b', 'rgba(255,255,255,0.12)');
        veHopXoay3D(ctx, padX, padY, 0.09, 0.13, bh, bh + 0.035, rotDeg, proj, palette, '#475569', '#1e293b');

        // Màn hình máy tính 3D viền mỏng + chân đế kim loại + giao diện phần mềm sống động
        const mw = Math.min(0.90, bw * 0.43);
        const mh = 0.56;
        const [monX, monY] = toWorld(-bw * 0.06, -bd * 0.14);
        veHopXoay3D(ctx, monX, monY, 0.28, 0.18, bh, bh + 0.03, rotDeg, proj, palette, '#94a3b8', '#64748b');
        veHopXoay3D(ctx, monX, monY, 0.10, 0.08, bh + 0.03, bh + 0.15, rotDeg, proj, palette, '#cbd5e1', '#64748b');
        veHopXoay3D(
          ctx,
          monX,
          monY,
          mw,
          0.07,
          bh + 0.15,
          bh + 0.15 + mh,
          rotDeg,
          proj,
          palette,
          '#0f172a',
          '#1e293b',
          dangChon ? '#ffffff' : undefined,
        );

        // Màn hình hiển thị giao diện phần mềm bệnh viện + thanh trạng thái trực tiếp (luôn nổi rõ ở mọi góc xoay!)
        const [tlX, tlY] = toWorld(-bw * 0.06 - mw * 0.44, -bd * 0.14 + 0.045);
        const [trX, trY] = toWorld(-bw * 0.06 + mw * 0.44, -bd * 0.14 + 0.045);
        const sz0 = bh + 0.19;
        const sz1 = bh + 0.11 + mh;
        veDaGiac2D(
          ctx,
          [
            chieuDiem3D(tlX, tlY, sz0, proj),
            chieuDiem3D(trX, trY, sz0, proj),
            chieuDiem3D(trX, trY, sz1, proj),
            chieuDiem3D(tlX, tlY, sz1, proj),
          ],
          isDark ? '#12202c' : '#f2fbf7',
        );
        // Thanh tiêu đề trạng thái trên cùng màn hình
        veDaGiac2D(
          ctx,
          [
            chieuDiem3D(tlX, tlY, lerp(sz0, sz1, 0.74), proj),
            chieuDiem3D(trX, trY, lerp(sz0, sz1, 0.74), proj),
            chieuDiem3D(trX, trY, sz1, proj),
            chieuDiem3D(tlX, tlY, sz1, proj),
          ],
          statusColor,
        );
        // 2 dải dữ liệu nhỏ bên trong màn hình tạo cảm giác máy đang hoạt động thực tế
        if (!laMatBang2D) {
          for (const fz of [0.28, 0.52]) {
            const pL = chieuDiem3D(lerp(tlX, trX, 0.12), lerp(tlY, trY, 0.12), lerp(sz0, sz1, fz), proj);
            const pR = chieuDiem3D(lerp(tlX, trX, fz === 0.52 ? 0.78 : 0.56), lerp(tlY, trY, fz === 0.52 ? 0.78 : 0.56), lerp(sz0, sz1, fz), proj);
            ctx.beginPath();
            ctx.moveTo(pL.x, pL.y);
            ctx.lineTo(pR.x, pR.y);
            ctx.strokeStyle = isDark ? 'rgba(148, 163, 184, 0.55)' : 'rgba(15, 118, 110, 0.35)';
            ctx.lineWidth = 1.2;
            ctx.stroke();
          }
        }
      },
    });
  });

  roomQueue.sort((a, b) => a.depth - b.depth);
  for (const r of roomQueue) r.draw();

  // Bóng xem trước khi người quản lý chọn vị trí đặt máy chưa xác định vị trí
  if (viTriDatPreview) {
    const px = viTriDatPreview.x;
    const py = viTriDatPreview.y;
    const rad = (viTriDatPreview.huongQuay * Math.PI) / 180;
    const cR = Math.cos(rad);
    const sR = Math.sin(rad);
    const toW = (lx: number, ly: number): [number, number] => [
      px + lx * cR - ly * sR,
      py + lx * sR + ly * cR,
    ];
    const pw = 1.55;
    const pd = 0.95;
    const zG = zFloor + 0.14;
    ctx.save();
    veDaGiac2D(
      ctx,
      [
        chieuDiem3D(...toW(-pw * 0.5, -pd * 0.5), zG, proj),
        chieuDiem3D(...toW(pw * 0.5, -pd * 0.5), zG, proj),
        chieuDiem3D(...toW(pw * 0.5, pd * 0.5), zG, proj),
        chieuDiem3D(...toW(-pw * 0.5, pd * 0.5), zG, proj),
      ],
      isDark ? 'rgba(52, 211, 153, 0.28)' : 'rgba(16, 185, 129, 0.24)',
      isDark ? '#34d399' : '#059669',
      2.0,
    );
    ctx.restore();
  }

  // Gờ tường cắt mặt trước (0.24m) vẽ sau nội thất theo đúng chiều sâu để bo viền mô hình kiến trúc sắc gọn
  if (frontCurbs.length > 0) {
    frontCurbs.sort((a, b) => a.depth - b.depth);
    for (const fc of frontCurbs) fc.draw();
  }

  // Vẽ thanh cửa sổ kính trên các gờ tường thấp phía trước ở chế độ 3D để luôn thấy rõ phía cửa sổ!
  if (!laMatBang2D) {
    for (const cs of cuaSoList) {
      const hCanh =
        cs.canh === 'bac' ? hBac : cs.canh === 'nam' ? hNam : cs.canh === 'tay' ? hTay : hDong;
      if (hCanh <= curbH + 0.3) {
        veThanhCuaSoTrenTuong(cs, hCanh + 0.04);
      }
    }

    // Ở chế độ 3D: vẽ tên các phòng trống (chưa đặt máy) sau khi dựng vách để chữ luôn sắc nét, không bị tường che cắt
    const nhanPhongTrong = banVePhong?.nhanBuongSan?.filter((lb) => lb.laPhongTrong) ?? [];
    if (nhanPhongTrong.length > 0) {
      const fontSize = Math.round(Math.max(11, Math.min(13, proj.scale * 0.48)));
      ctx.save();
      ctx.font = `600 ${fontSize}px Roboto, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round';
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = isDark ? 'rgba(18, 22, 26, 0.84)' : 'rgba(248, 250, 249, 0.94)';
      ctx.fillStyle = isDark ? 'rgba(245, 245, 247, 0.88)' : 'rgba(29, 29, 31, 0.86)';
      for (const lb of nhanPhongTrong) {
        const pt = chieuDiem3D(lb.x, lb.y, zFloor + 0.35, proj);
        ctx.strokeText(lb.nhan, pt.x, pt.y);
        ctx.fillText(lb.nhan, pt.x, pt.y);
      }
      ctx.restore();
    }
  }

  return { viTriNhanMay, daGiacChieuMay };
}

/** Tính tọa độ 2D neo nhãn 10 tầng kèm giãn đều dọc (dùng cho cập nhật trực tiếp DOM ref ở 60 FPS) */
export function tinhViTriNhanTang2D(params: {
  width: number;
  height: number;
  camera: CameraKienTruc3D;
  explodeT: number;
  danhSachTang: TangRenderInput[];
  tangChonThuTu: number | null;
  tangNoiBatThuTu?: ReadonlySet<number>;
}): {
  calloutColumnX: number;
  items: Array<{ thuTu: number; anchorX: number; anchorY: number; pillY: number; namTren: boolean }>;
  khuNgoai: { maKhoaPhong: string; anchorX: number; anchorY: number; pillX: number; pillY: number };
} {
  const { width, height, camera, explodeT, danhSachTang, tangChonThuTu, tangNoiBatThuTu } = params;
  const laManHinhRong = width >= 560;

  // Khi đang lọc cô lập tầng kiểu Google Maps 3D: dùng chung hệ chiếu & cao độ cô lập để dây nhãn neo chuẩn từng sàn nổi!
  if (tangNoiBatThuTu && tangNoiBatThuTu.size > 0) {
    const tangLocList = danhSachTang.filter((t) => tangNoiBatThuTu.has(t.thuTu));
    if (tangLocList.length > 0) {
      const { proj, caoDoByThuTu } = tinhKhungCoLapToaNha({
        width,
        height,
        camera,
        laManHinhRong,
        tangLocList,
      });

      const itemsLoc = tangLocList
        .map((tang) => {
          const cd = caoDoByThuTu.get(tang.thuTu)!;
          const zMid = cd.zBot + cd.slabThick * 0.55;
          const daGiac =
            HINH_HOC_SAN_TANG[tang.thuTu]?.daGiacSan ??
            (tang.thuTu >= 4 ? DA_GIAC_THAP_CHU_V : DA_GIAC_KHOI_DE);
          let bestPt = chieuDiem3D(daGiac[0][0], daGiac[0][1], zMid, proj);
          for (let i = 1; i < daGiac.length; i++) {
            const cand = chieuDiem3D(daGiac[i][0], daGiac[i][1], zMid, proj);
            if (cand.x > bestPt.x) bestPt = cand;
          }
          return { thuTu: tang.thuTu, anchorX: bestPt.x, anchorY: bestPt.y, pillY: bestPt.y, namTren: false };
        })
        .sort((a, b) => b.thuTu - a.thuTu);

      const topBound = 86;
      const bottomBound = Math.max(topBound + 120, height - 68);
      for (const it of itemsLoc) {
        it.pillY = Math.round(Math.max(topBound, Math.min(bottomBound, it.anchorY)));
      }
      // Chống đè dọc khi 2 tầng nằm gần nhau ở góc nhìn nghiêng thấp
      for (let i = 1; i < itemsLoc.length; i++) {
        if (itemsLoc[i].pillY < itemsLoc[i - 1].pillY + 34) {
          itemsLoc[i].pillY = Math.min(bottomBound, itemsLoc[i - 1].pillY + 34);
        }
      }

      const maxAnchorX = itemsLoc.length > 0 ? Math.max(...itemsLoc.map((s) => s.anchorX)) : width * 0.55;
      const rightEdgeTarget = Math.max(185, width - (laManHinhRong ? 236 : 92));
      const calloutColumnX = Math.round(
        laManHinhRong
          ? Math.max(Math.min(maxAnchorX + 24, rightEdgeTarget), Math.min(rightEdgeTarget, Math.round(width * 0.62)))
          : Math.max(Math.round(width * 0.62), Math.min(maxAnchorX + 10, rightEdgeTarget)),
      );

      // Giữ các tầng bị ẩn ngoài danh sách (mo-hinh-toa-nha-3d sẽ đặt opacity=0 cho những tầng không thuộc tangNoiBatSet)
      const byThuTu = new Map(itemsLoc.map((it) => [it.thuTu, it]));
      const allItems = [...danhSachTang]
        .sort((a, b) => b.thuTu - a.thuTu)
        .map(
          (t) =>
            byThuTu.get(t.thuTu) ?? {
              thuTu: t.thuTu,
              anchorX: calloutColumnX,
              anchorY: height * 0.5,
              pillY: height * 0.5,
              namTren: false,
            },
        );

      return {
        calloutColumnX,
        items: allItems,
        khuNgoai: { maKhoaPhong: 'TTTC', anchorX: 0, anchorY: 0, pillX: 0, pillY: 0 },
      };
    }
  }

  const proj = taoThongSoChieu({
    width,
    height,
    camera,
    cheDo: 'toa-nha',
    explodeT,
    laManHinhRong,
  });

  const { caoDoList } = tinhCaoDoCacTangToaNha(
    danhSachTang,
    explodeT,
    tangChonThuTu,
    camera.pitchDeg,
  );

  const raw = danhSachTang.map((tang, idx) => {
    const caoDo = caoDoList[idx];
    const namTren = caoDo.namTren;
    const zMid =
      tang.thuTu === 0 && explodeT < 0.08
        ? -1.45
        : caoDo.zBot + caoDo.slabThick * 0.55;
    // Tự động chọn điểm cạnh phải nhất của mặt sàn theo góc xoay 360° hiện tại để dây nối không bao giờ vắt ngang mặt đứng!
    const daGiac =
      tang.thuTu === 0 && explodeT < 0.08
        ? DA_GIAC_KHOI_DE
        : HINH_HOC_SAN_TANG[tang.thuTu]?.daGiacSan ??
          (tang.thuTu >= 4 ? DA_GIAC_THAP_CHU_V : DA_GIAC_KHOI_DE);
    let bestPt = chieuDiem3D(daGiac[0][0], daGiac[0][1], zMid, proj);
    for (let i = 1; i < daGiac.length; i++) {
      const cand = chieuDiem3D(daGiac[i][0], daGiac[i][1], zMid, proj);
      if (cand.x > bestPt.x) bestPt = cand;
    }
    return { thuTu: tang.thuTu, anchorX: bestPt.x, anchorY: bestPt.y, pillY: bestPt.y, namTren };
  });

  // Sắp xếp cố định từ tầng cao nhất (T10) xuống tầng thấp nhất (Hầm B) theo cột đều tăm tắp
  // (chừa thoáng nút Tổng thể/Tách tầng phía trên & cụm La bàn + Thu phóng 210px ở góc dưới phải trên màn >= 640px!)
  const sorted = [...raw].sort((a, b) => b.thuTu - a.thuTu);
  const count = sorted.length;
  const topBound = 84;
  const bottomMargin = width >= 640 ? 210 : 64;
  const bottomBound = Math.max(topBound + 200, height - bottomMargin);
  const availH = bottomBound - topBound;
  const targetStep = laManHinhRong ? 30 : 25;
  const stepY = count > 1 ? Math.min(targetStep, Math.floor(availH / (count - 1))) : targetStep;
  const stackH = Math.max(0, (count - 1) * stepY);

  // Căn giữa khối nhãn quanh tâm dọc thực của các điểm neo tòa nhà (kẹp gọn trong khung an toàn)
  const avgAnchorY =
    count > 0 ? sorted.reduce((acc, s) => acc + s.anchorY, 0) / count : height * 0.5;
  const startY = Math.round(
    Math.max(topBound, Math.min(bottomBound - stackH, avgAnchorY - stackH * 0.5)),
  );
  for (let i = 0; i < count; i++) {
    sorted[i].pillY = startY + i * stepY;
  }

  const maxAnchorX = sorted.length > 0 ? Math.max(...sorted.map((s) => s.anchorX)) : width * 0.55;
  const rightEdgeTarget = Math.max(185, width - (laManHinhRong ? 214 : 84));
  const calloutColumnX = Math.round(
    laManHinhRong
      ? Math.max(
          Math.min(maxAnchorX + 28, rightEdgeTarget),
          Math.min(rightEdgeTarget, Math.max(Math.round(width * 0.66), rightEdgeTarget - 22)),
        )
      : Math.max(Math.round(width * 0.66), Math.min(maxAnchorX + 10, rightEdgeTarget)),
  );

  const ksnkPt = chieuDiem3D(TAM_KHU_KSNK.x, TAM_KHU_KSNK.y, TAM_KHU_KSNK.zRoof + 0.6, proj);
  const khuNgoai = {
    maKhoaPhong: 'TTTC',
    anchorX: ksnkPt.x,
    anchorY: ksnkPt.y,
    pillX: Math.round(Math.max(laManHinhRong ? 76 : 64, Math.min(width - 90, ksnkPt.x - (laManHinhRong ? 14 : 0)))),
    pillY: Math.round(Math.max(60, Math.min(height - 84, ksnkPt.y - (laManHinhRong ? 48 : 36)))),
  };

  return { calloutColumnX, items: sorted, khuNgoai };
}

/** Tính đồng bộ tọa độ 2D nhãn khoa phòng Cấp 2 + chống đè nhãn theo kích thước thực tế từng nhãn */
export function tinhViTriNhanKhoa2D(params: {
  width: number;
  height: number;
  camera: CameraKienTruc3D;
  thuTuTang: number;
  khoaList: KhoaRenderInput[];
  sizeById?: ReadonlyMap<string, { w: number; h: number }>;
  tatCaMaKhoaHienCo?: ReadonlySet<string>;
  maKhoaLocSet?: ReadonlySet<string>;
  khoaDinhViId?: string | null;
  coLapVungDinhVi?: boolean;
}): Array<{ khoaId: string; maKhoaPhong: string; x: number; y: number; rx: number; ry: number }> {
  const {
    width,
    height,
    camera,
    thuTuTang,
    khoaList,
    sizeById,
    tatCaMaKhoaHienCo,
    maKhoaLocSet,
    khoaDinhViId,
    coLapVungDinhVi = false,
  } = params;
  const dangLoc = Boolean(maKhoaLocSet && maKhoaLocSet.size > 0);
  const dangCoLapDonVung = Boolean(coLapVungDinhVi && khoaDinhViId && !dangLoc);
  const proj = taoThongSoChieu({
    width,
    height,
    camera,
    cheDo: 'san-tang',
    thuTuTang,
  });
  const hinh = HINH_HOC_SAN_TANG[thuTuTang] ?? HINH_HOC_SAN_TANG[1];
  const khoaByMa = new Map(khoaList.map((k) => [k.maKhoaPhong, k]));
  const raw: Array<{
    khoaId: string;
    maKhoaPhong: string;
    x: number;
    y: number;
    w?: number;
    h?: number;
    preferUp?: boolean;
  }> = [];

  const tinhViTriTrenDinhVung = (vung: VungKhoaKienTruc) => {
    const centerPt = chieuDiem3D(vung.tamNhan[0], vung.tamNhan[1], 2.5, proj);
    let minSY = centerPt.y;
    for (const [vx, vy] of vung.daGiac) {
      const pTop = chieuDiem3D(vx, vy, camera.pitchDeg < 14 ? 0.2 : 2.6, proj);
      if (pTop.y < minSY) minSY = pTop.y;
    }
    return { x: centerPt.x, y: Math.max(76, minSY - 22) };
  };

  for (const [ma, vung] of Object.entries(hinh.vungKhoa)) {
    const khoa = khoaByMa.get(ma);
    const preferUp = dangLoc || dangCoLapDonVung || (vung.tamNhan[1] < 10.5 && proj.cosY >= 0);
    if (khoa) {
      if (dangLoc && !maKhoaLocSet?.has(ma)) continue;
      if (dangCoLapDonVung && khoa.id !== khoaDinhViId) continue;
      const sz = sizeById?.get(`k-${khoa.id}`);
      if (dangCoLapDonVung) {
        const topPt = tinhViTriTrenDinhVung(vung);
        raw.push({ khoaId: khoa.id, maKhoaPhong: khoa.maKhoaPhong, x: topPt.x, y: topPt.y, w: sz?.w, h: sz?.h, preferUp: true });
      } else {
        // Khi đang lọc cô lập Google Maps Cấp 2: đặt nhãn xanh nổi thoáng ngay phía trên đỉnh ghim đỏ (không đè lên ghim!)
        const pt = chieuDiem3D(vung.tamNhan[0], vung.tamNhan[1], dangLoc ? 0.34 : 2.75, proj);
        const yAnchor = dangLoc ? pt.y - 46 : pt.y;
        raw.push({ khoaId: khoa.id, maKhoaPhong: khoa.maKhoaPhong, x: pt.x, y: yAnchor, w: sz?.w, h: sz?.h, preferUp });
      }
    } else if (
      vung.khoaLienKet &&
      (khoaByMa.has(vung.khoaLienKet.maKhoa) || Boolean(tatCaMaKhoaHienCo?.has(vung.khoaLienKet.maKhoa)))
    ) {
      const id = `lien-ket:${ma}`;
      if (dangLoc && !maKhoaLocSet?.has(ma) && !maKhoaLocSet?.has(vung.khoaLienKet.maKhoa)) continue;
      if (dangCoLapDonVung && id !== khoaDinhViId) continue;
      const sz = sizeById?.get(`k-${id}`);
      if (dangCoLapDonVung) {
        const topPt = tinhViTriTrenDinhVung(vung);
        raw.push({ khoaId: id, maKhoaPhong: ma, x: topPt.x, y: topPt.y, w: sz?.w, h: sz?.h, preferUp: true });
      } else {
        const pt = chieuDiem3D(vung.tamNhan[0], vung.tamNhan[1], dangLoc ? 0.34 : 2.75, proj);
        const yAnchor = dangLoc ? pt.y - 46 : pt.y;
        raw.push({ khoaId: id, maKhoaPhong: ma, x: pt.x, y: yAnchor, w: sz?.w, h: sz?.h, preferUp });
      }
    }
  }

  const chuaCoVung = khoaList.filter(
    (k) =>
      !hinh.vungKhoa[k.maKhoaPhong] &&
      (!dangLoc || Boolean(maKhoaLocSet?.has(k.maKhoaPhong))) &&
      (!dangCoLapDonVung || k.id === khoaDinhViId),
  );
  chuaCoVung.forEach((k, i) => {
    const x0 = 18 + (i % 3) * 24;
    const y0 = 24 + Math.floor(i / 3) * 14;
    const pt = chieuDiem3D(x0 + 10, y0 + 5.5, 2.75, proj);
    const sz = sizeById?.get(`k-${k.id}`);
    raw.push({ khoaId: k.id, maKhoaPhong: k.maKhoaPhong, x: pt.x, y: pt.y, w: sz?.w, h: sz?.h });
  });

  const minDx = width >= 640 ? (raw.length >= 12 ? 112 : 158) : 64;
  const minDy = width >= 640 ? 30 : 25;
  return chongDeNhan2D(raw, minDx, minDy, width, height);
}

/** Hit-testing ngược trên danh sách đa giác chiếu */
export function timIdTaiDiem<T extends { pts: Diem2D[] }>(
  px: number,
  py: number,
  danhSach: T[],
): T | null {
  for (let i = danhSach.length - 1; i >= 0; i--) {
    if (diemTrongDaGiac(px, py, danhSach[i].pts)) {
      return danhSach[i];
    }
  }
  return null;
}

export function chongDeNhan2D<
  T extends { x: number; y: number; w?: number; h?: number; preferUp?: boolean },
>(
  items: T[],
  minDx: number,
  minDy: number,
  boundsW: number,
  boundsH: number,
): Array<T & { rx: number; ry: number }> {
  const out = items.map((it) => ({
    ...it,
    rx: it.x,
    ry: it.y,
    _w: it.w && it.w > 0 ? it.w + 8 : minDx,
    _h: it.h && it.h > 0 ? it.h + 6 : minDy,
  }));

  for (let iter = 0; iter < 36; iter++) {
    let anyMoved = false;
    for (let i = 0; i < out.length; i++) {
      for (let j = i + 1; j < out.length; j++) {
        const dx = out[j].rx - out[i].rx;
        const dy = out[j].ry - out[i].ry;
        const reqDx = (out[i]._w + out[j]._w) * 0.5;
        const reqDy = (out[i]._h + out[j]._h) * 0.5;
        const overlapX = reqDx - Math.abs(dx);
        const overlapY = reqDy - Math.abs(dy);
        if (overlapX > 0.5 && overlapY > 0.5) {
          anyMoved = true;
          const upI = Boolean(out[i].preferUp);
          const upJ = Boolean(out[j].preferUp);
          // Dải Bắc sát tường trên: tuyệt đối đẩy lên khoảng trống phía trên thay vì rớt xuống hành lang / phòng bên dưới
          if (upI || upJ) {
            if (upI && upJ) {
              // Tách nhẹ theo trục ngang để dàn gọn thành 2-3 tầng ngay phía trên dải Bắc, giữ nguyên thứ tự trái -> phải
              const signX = Math.abs(dx) < 0.5 ? (out[j].x >= out[i].x ? 1 : -1) : dx >= 0 ? 1 : -1;
              const horizNudge = Math.min(overlapX * 0.14, 7);
              out[i].rx -= signX * horizNudge;
              out[j].rx += signX * horizNudge;
              // Đẩy 1 trong 2 nhãn lên cao hơn (không bao giờ hạ xuống quá tâm phòng gốc `it.y`)
              if (out[i].ry < out[j].ry - 0.5 || (Math.abs(dy) <= 0.5 && i % 2 === 1)) {
                out[i].ry -= overlapY * 0.88;
                out[j].ry = Math.min(out[j].y, out[j].ry + overlapY * 0.12);
              } else {
                out[j].ry -= overlapY * 0.88;
                out[i].ry = Math.min(out[i].y, out[i].ry + overlapY * 0.12);
              }
            } else if (upI) {
              out[i].ry -= overlapY * 0.9;
              out[j].ry += overlapY * 0.18;
            } else {
              out[j].ry -= overlapY * 0.9;
              out[i].ry += overlapY * 0.18;
            }
          } else if (overlapY <= overlapX * 0.9) {
            // Ưu tiên tách theo trục dọc (ít quãng đường hơn vì nhãn rộng ngang nhưng thấp dọc!)
            const push = overlapY * 0.54;
            const sign = Math.abs(dy) < 0.5 ? (out[j].x >= out[i].x ? -1 : 1) : dy >= 0 ? 1 : -1;
            out[i].ry -= sign * push;
            out[j].ry += sign * push;
          } else {
            const push = overlapX * 0.52;
            const sign = Math.abs(dx) < 0.5 ? (i % 2 === 0 ? 1 : -1) : dx >= 0 ? 1 : -1;
            out[i].rx -= sign * push;
            out[j].rx += sign * push;
          }
        }
      }
    }
    // Kẹp biên an toàn trong mỗi vòng để các nhãn sát mép vẫn tách nhau dứt điểm
    for (const it of out) {
      const hw = it._w * 0.5 + 4;
      const hh = it._h * 0.5 + 4;
      it.rx = Math.max(hw, Math.min(boundsW - hw, it.rx));
      const maxY = it.preferUp ? Math.min(it.y, boundsH - Math.max(66, hh)) : boundsH - Math.max(66, hh);
      it.ry = Math.max(Math.max(40, hh), Math.min(maxY, it.ry));
    }
    if (!anyMoved) break;
  }

  return out;
}

export { DA_GIAC_KHOI_DE, DA_GIAC_TANG_3, DA_GIAC_TANG_4, DA_GIAC_TANG_9_NHA, DA_GIAC_TANG_9_VUON_MAI, DA_GIAC_THAP_CHU_V };

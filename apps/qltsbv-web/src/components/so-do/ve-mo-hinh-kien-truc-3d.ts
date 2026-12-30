/**
 * Động cơ dựng hình kiến trúc 3D Photorealistic Architectural Cutaway chuẩn Retina (tới 3× DPI).
 * Bao phủ trọn vẹn cả 3 cấp độ không gian:
 * - Cấp 1: Toàn khối Tòa nhà 10 tầng Bệnh viện ĐH Nam Cần Thơ (Khối đế vát góc 45° + Khối tháp chữ V + Vườn mái T9)
 * - Cấp 2: Mặt cắt kiến trúc từng tầng tỷ lệ thực 100m × 58m (tường cắt lửng có bóng chân tường AO, kính rèm, hành lang, 6 thang máy, nội thất y tế)
 * - Cấp 3: Góc phòng 3D chân thực (sàn gỗ/terrazzo, vệt nắng xuyên cửa sổ, cửa bệnh viện kính quan sát, bàn máy tính & màn hình 3D)
 */

import { TRANG_THAI_TAI_SAN } from '@qltsbv/types';
import type { BanVePhongCad3D, CuaNoiBoPhongCad, KhoangMoTuongBaoCad } from './ban-ve-phong-cad-3d';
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
  DA_GIAC_TANG_10,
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
  stageBgCenter: '#f3f6f9',
  stageBgMid: '#e8eef3',
  stageBgEdge: '#dce4ec',
  groundBaseTop: '#e6ece9',
  groundBaseRim: 'rgba(255,255,255,0.88)',
  groundBaseSide: '#becdc7',
  roadFill: '#6e7b85',
  roadCurb: '#55626d',
  roadDash: 'rgba(255,255,255,0.88)',
  lawnTop: '#609e4a',
  lawnShade: '#96c4aa',
  lawnBorder: '#7cb193',
  terracePaving: '#eaede9',
  slabTop: '#f7f9fa',
  slabSelectedTop: '#eef9f4',
  slabGrid: 'rgba(18, 44, 38, 0.062)',
  slabRimLight: 'rgba(255, 255, 255, 0.94)',
  slabSideLight: '#e4ece9',
  slabSideMid: '#c5d3ce',
  slabSideDark: '#a0b4ad',
  corridorFill: '#ebf1ef',
  corridorBorder: 'rgba(18, 86, 62, 0.16)',
  wallCapExt: '#243238',
  wallCapInt: '#42555d',
  wallFaceSun: '#fcfdfd',
  wallFaceMid: '#e1e8ea',
  wallFaceShade: '#c3cfd3',
  wallAoShadow: 'rgba(14, 32, 30, 0.15)',
  glassSunTop: 'rgba(148, 204, 228, 0.86)',
  glassSunBot: 'rgba(90, 154, 188, 0.84)',
  glassShadeTop: 'rgba(102, 156, 184, 0.82)',
  glassShadeBot: 'rgba(56, 108, 138, 0.84)',
  glassWarmGlow: 'rgba(255, 236, 184, 0.80)',
  glassGlint: 'rgba(255, 255, 255, 0.50)',
  glassMullion: 'rgba(28, 52, 66, 0.44)',
  elevatorShaft: '#2d3a44',
  elevatorDoor: '#9fb0ba',
  stairBase: '#d8e2de',
  stairStep: '#8ea19b',
  voidFill: '#d2ddd9',
  primary: '#0e7c52',
  primarySoft: 'rgba(14, 124, 82, 0.18)',
  shadowAmbient: 'rgba(15, 32, 30, 0.10)',
  shadowContact: 'rgba(12, 26, 26, 0.18)',
  bedSheet: '#ffffff',
  bedPillow: '#f1f5f9',
  bedBlanket: '#268e6c',
  counterTop: '#f3f9f6',
  counterFront: '#157552',
  woodTop: '#d9be99',
  woodSide: '#ad8d66',
  roomWoodFloor: '#e7ddd0',
  roomTileFloor: '#f4f7f8',
  roomSunlight: 'rgba(255, 255, 255, 0.24)',
  rackTop: '#475765',
  rackSide: '#293540',
  chairFill: '#334155',
  treeFoliageSun: '#61b888',
  treeFoliageMid: '#3a9467',
  treeFoliageDark: '#236e4a',
  treeTrunk: '#7a5c44',
  zones: {
    'lam-sang': {
      fill: 'rgba(14, 134, 88, 0.085)',
      fillHover: 'rgba(14, 134, 88, 0.24)',
      border: 'rgba(14, 124, 82, 0.36)',
      borderHover: '#0e7c52',
    },
    'can-lam-sang': {
      fill: 'rgba(14, 126, 178, 0.085)',
      fillHover: 'rgba(14, 126, 178, 0.24)',
      border: 'rgba(14, 118, 168, 0.36)',
      borderHover: '#0369a1',
    },
    'tiep-don': {
      fill: 'rgba(13, 142, 132, 0.095)',
      fillHover: 'rgba(13, 142, 132, 0.25)',
      border: 'rgba(13, 138, 128, 0.38)',
      borderHover: '#0f766e',
    },
    'hanh-chinh': {
      fill: 'rgba(84, 92, 212, 0.075)',
      fillHover: 'rgba(84, 92, 212, 0.22)',
      border: 'rgba(84, 92, 212, 0.34)',
      borderHover: '#4338ca',
    },
    'ky-thuat': {
      fill: 'rgba(184, 112, 18, 0.085)',
      fillHover: 'rgba(184, 112, 18, 0.22)',
      border: 'rgba(168, 98, 14, 0.36)',
      borderHover: '#b45309',
    },
  },
};

const MAU_TOI: BangMauKienTruc = {
  isDark: true,
  stageBgCenter: '#172029',
  stageBgMid: '#10161d',
  stageBgEdge: '#0a0f14',
  groundBaseTop: '#151e26',
  groundBaseRim: 'rgba(255,255,255,0.13)',
  groundBaseSide: '#0c1117',
  roadFill: '#1d2630',
  roadCurb: '#2b3744',
  roadDash: 'rgba(226, 232, 240, 0.22)',
  lawnTop: '#1b3a2f',
  lawnShade: '#132b22',
  lawnBorder: '#285a47',
  terracePaving: '#222b34',
  slabTop: '#202a34',
  slabSelectedTop: '#25333d',
  slabGrid: 'rgba(255, 255, 255, 0.044)',
  slabRimLight: 'rgba(255, 255, 255, 0.20)',
  slabSideLight: '#394958',
  slabSideMid: '#293643',
  slabSideDark: '#1b242e',
  corridorFill: '#283441',
  corridorBorder: 'rgba(255, 255, 255, 0.08)',
  wallCapExt: '#a9bac9',
  wallCapInt: '#8196a8',
  wallFaceSun: '#47596a',
  wallFaceMid: '#334250',
  wallFaceShade: '#212c37',
  wallAoShadow: 'rgba(0, 0, 0, 0.36)',
  glassSunTop: 'rgba(104, 184, 216, 0.56)',
  glassSunBot: 'rgba(46, 116, 150, 0.62)',
  glassShadeTop: 'rgba(60, 126, 158, 0.52)',
  glassShadeBot: 'rgba(28, 72, 102, 0.62)',
  glassWarmGlow: 'rgba(252, 218, 148, 0.54)',
  glassGlint: 'rgba(222, 246, 255, 0.24)',
  glassMullion: 'rgba(10, 16, 22, 0.58)',
  elevatorShaft: '#0f161d',
  elevatorDoor: '#566b7d',
  stairBase: '#273440',
  stairStep: '#5c7284',
  voidFill: '#10161d',
  primary: '#10b981',
  primarySoft: 'rgba(16, 185, 129, 0.24)',
  shadowAmbient: 'rgba(0, 0, 0, 0.34)',
  shadowContact: 'rgba(0, 0, 0, 0.54)',
  bedSheet: '#dce6ef',
  bedPillow: '#f1f6fa',
  bedBlanket: '#1e8d67',
  counterTop: '#2c5849',
  counterFront: '#14845a',
  woodTop: '#9c7e5e',
  woodSide: '#6d553d',
  roomWoodFloor: '#3b332c',
  roomTileFloor: '#232e39',
  roomSunlight: 'rgba(218, 240, 255, 0.12)',
  rackTop: '#4c5f72',
  rackSide: '#283440',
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

interface MauChuToken3D {
  textPrimary: string;
  textOnPrimary: string;
  primary: string;
  warning: string;
}

let cacheMauChu3D: { key: string; val: MauChuToken3D } | null = null;

/** Đọc đồng bộ màu chữ từ CSS token chuẩn (`tokens.css`) và cache theo theme để không giảm FPS Canvas 3D */
function docMauChuToken3D(isDark: boolean): MauChuToken3D {
  const fallback: MauChuToken3D = {
    textPrimary: isDark ? '#f5f5f7' : '#1d1d1f',
    textOnPrimary: '#ffffff',
    primary: isDark ? '#30c27d' : '#0e6b45',
    warning: isDark ? '#ff9f0a' : '#9e4700',
  };
  if (typeof window === 'undefined' || typeof document === 'undefined') return fallback;
  const root = document.documentElement;
  const key = `${isDark ? '1' : '0'}:${root.className}:${root.dataset.theme ?? ''}`;
  if (cacheMauChu3D && cacheMauChu3D.key === key) return cacheMauChu3D.val;
  const styles = window.getComputedStyle(root);
  const read = (name: string, fb: string) => styles.getPropertyValue(name).trim() || fb;
  const val: MauChuToken3D = {
    textPrimary: read('--text-primary', fallback.textPrimary),
    textOnPrimary: read('--text-on-primary', fallback.textOnPrimary),
    primary: read('--primary', fallback.primary),
    warning: read('--warning', fallback.warning),
  };
  cacheMauChu3D = { key, val };
  return val;
}

/** Chuyển mã màu hex chuẩn sang rgba() giữ đúng sắc độ token chữ khi cần độ mờ nhẹ trên Canvas 3D */
function rgbaTuMauToken(color: string, alpha: number): string {
  const hex = color.trim();
  const m6 = /^#([0-9a-f]{6})$/i.exec(hex);
  if (m6) {
    const n = parseInt(m6[1], 16);
    return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
  }
  const m3 = /^#([0-9a-f]{3})$/i.exec(hex);
  if (m3) {
    const r = parseInt(m3[1][0] + m3[1][0], 16);
    const g = parseInt(m3[1][1] + m3[1][1], 16);
    const b = parseInt(m3[1][2] + m3[1][2], 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }
  return color;
}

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

/** Bộ đệm giải mã màu hex/rgb/rgba phục vụ đổ bóng định hướng 3 điểm 60fps không cấp phát rác */
const _cacheMauRgba = new Map<string, readonly [number, number, number, number] | null>();

function tachMauRgba(color: string): readonly [number, number, number, number] | null {
  const cached = _cacheMauRgba.get(color);
  if (cached !== undefined) return cached;
  const s = color.trim();
  let res: readonly [number, number, number, number] | null = null;
  if (s.startsWith('#')) {
    if (s.length === 7) {
      const n = parseInt(s.slice(1), 16);
      if (!Number.isNaN(n)) res = [(n >> 16) & 255, (n >> 8) & 255, n & 255, 1];
    } else if (s.length === 4) {
      const r = parseInt(s[1] + s[1], 16);
      const g = parseInt(s[2] + s[2], 16);
      const b = parseInt(s[3] + s[3], 16);
      if (!Number.isNaN(r + g + b)) res = [r, g, b, 1];
    }
  } else if (s.startsWith('rgb')) {
    const m = /rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)/i.exec(s);
    if (m) {
      res = [Number(m[1]), Number(m[2]), Number(m[3]), m[4] !== undefined ? Number(m[4]) : 1];
    }
  }
  if (_cacheMauRgba.size > 256) _cacheMauRgba.clear();
  _cacheMauRgba.set(color, res);
  return res;
}

/**
 * Điều biến sắc độ 3 điểm cho mọi mặt đứng 3D (kể cả khi truyền `fillOverride`):
 * - Mặt đón nắng (`light > 0.5`): nâng sáng nhẹ & trong trẻo.
 * - Mặt khuất nắng (`light < 0.5`): hạ sáng mềm kèm ám xanh trời lạnh tự nhiên giúp 2 mặt vuông góc luôn tách khối rõ ràng!
 * - Hệ số `aoFactor` (< 1 cho chân khối) tạo cảm giác chiều sâu Ambient Occlusion chân thực.
 */
function dieuChinhAnhSangMau(
  color: string,
  light: number,
  isDark: boolean,
  aoFactor = 1,
): string {
  const rgba = tachMauRgba(color);
  if (!rgba) return color;
  const [r0, g0, b0, a] = rgba;
  const l = clamp01(light);
  // Biên độ sáng/tối tinh tế: đủ sắc khối kiến trúc mà không cháy sáng hay đen bệt
  const dirGain = isDark ? lerp(0.68, 1.24, l) : lerp(0.76, 1.13, l);
  const gain = dirGain * aoFactor;
  // Mặt khuất nắng ánh nhẹ bóng trời mát (cool bounce) thay vì tối xám đục
  const coolShift = (1 - l) * (isDark ? 4 : 6);
  const r = Math.min(255, Math.max(0, Math.round(r0 * gain - coolShift * 0.45)));
  const g = Math.min(255, Math.max(0, Math.round(g0 * gain)));
  const b = Math.min(255, Math.max(0, Math.round(b0 * gain + coolShift)));
  return a >= 0.995 ? `rgb(${r},${g},${b})` : `rgba(${r},${g},${b},${a.toFixed(3)})`;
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
    const sinP = Math.sin(pitch);
    const cosP = Math.cos(pitch);
    if (laManHinhRong) {
      // Căn bằng tâm quang học toàn khung: chừa cột nhãn 11 tầng bên phải + thanh điều khiển đáy mảnh 50px
      const fitWTower = Math.max(220, width - 294) / 132;
      const fitWRoad = Math.max(280, width - 96) / 156;
      const fitH = Math.max(240, height - 114) / lerp(82, 108, explodeT);
      baseScale = Math.min(fitWTower, fitWRoad, fitH);
      if (laBang2D) {
        centerX = Math.max(320, width - 220) * 0.5;
        centerY = height * 0.5;
      } else {
        const idealCenterX = (width - 216) * 0.5 + 8.0 * baseScale;
        const minCenterX = 18 + 77 * baseScale;
        const maxCenterX = width - 86 - 77 * baseScale;
        centerX =
          minCenterX <= maxCenterX
            ? Math.max(minCenterX, Math.min(maxCenterX, idealCenterX))
            : (minCenterX + maxCenterX) * 0.5;
        // Giữ khoảng thoáng trên biển tên T10 và dưới bóng đổ bệ khuôn viên cân đều 50/50
        centerY = height * 0.495;
      }
    } else {
      const fitW = (width * 0.78) / 148;
      const fitH = Math.max(220, height - 104) / lerp(84, 110, explodeT);
      baseScale = Math.min(fitW, fitH);
      centerX = width * 0.41;
      centerY = height * 0.496;
    }
    // Bù phối cảnh đất theo đúng sin(pitch)*cos(pitch) để mọi góc 0°..70° và Tách tầng đều cân giữa khung
    worldCx = 41.8;
    worldCy = 32.1 + 10.5 * sinP * cosP + 1.4 * sinP;
    worldCz = lerp(9.9, 23.8, explodeT);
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

/** Bộ đệm nền bầu trời / studio tĩnh để mỗi khung hình 60–120 FPS chỉ cần 1 lệnh drawImage (0ms, không nháy LOD) */

interface BoDemNenStudio {
  key: string;
  canvas: HTMLCanvasElement;
}
let _boDemNenStudio: BoDemNenStudio | null = null;

/** Vẽ nền bầu trời / studio tĩnh vào canvas đệm 1 lần duy nhất mỗi khi đổi kích thước/theme để các khung 60fps chỉ cần blit 1 lệnh drawImage */
function layNenStudioTinh(
  width: number,
  height: number,
  palette: BangMauKienTruc,
  laNgoaiThat: boolean,
): HTMLCanvasElement | null {
  if (typeof document === 'undefined' || width <= 0 || height <= 0) return null;
  const w = Math.max(1, Math.ceil(width));
  const h = Math.max(1, Math.ceil(height));
  const key = `${w}x${h}|${palette.isDark ? 1 : 0}|${laNgoaiThat ? 1 : 0}`;
  if (_boDemNenStudio && _boDemNenStudio.key === key) {
    return _boDemNenStudio.canvas;
  }
  const off = _boDemNenStudio?.canvas ?? document.createElement('canvas');
  if (off.width !== w || off.height !== h) {
    off.width = w;
    off.height = h;
  }
  const octx = off.getContext('2d', { alpha: false });
  if (!octx) return null;

  if (laNgoaiThat) {
    const sky = octx.createLinearGradient(0, 0, 0, h);
    if (palette.isDark) {
      sky.addColorStop(0, '#040a14');
      sky.addColorStop(0.28, '#091525');
      sky.addColorStop(0.62, '#102135');
      sky.addColorStop(0.84, '#0c1a2a');
      sky.addColorStop(1, '#070f19');
    } else {
      // Nền bầu trời studio kiến trúc trung tính mát — dịu mắt hoàn toàn, bỏ gắt vàng gây chói
      sky.addColorStop(0, '#cfdeec');
      sky.addColorStop(0.26, '#e0eaf2');
      sky.addColorStop(0.54, '#ecf1f5');
      sky.addColorStop(0.78, '#eaeff3');
      sky.addColorStop(1, '#dfe6ec');
    }
    octx.fillStyle = sky;
    octx.fillRect(0, 0, w, h);

    // Nguồn sáng thiên đỉnh trung tính dịu ở giao diện Sáng (không phủ ánh vàng gắt) / ánh đêm xanh sâu ở Tối
    const sunHalo = octx.createRadialGradient(
      w * 0.34,
      h * 0.10,
      12,
      w * 0.38,
      h * 0.18,
      Math.max(w, h) * 0.68,
    );
    if (palette.isDark) {
      sunHalo.addColorStop(0, 'rgba(56, 189, 248, 0.15)');
      sunHalo.addColorStop(0.38, 'rgba(14, 116, 144, 0.065)');
      sunHalo.addColorStop(1, 'rgba(8, 16, 24, 0)');
    } else {
      sunHalo.addColorStop(0, 'rgba(255, 255, 255, 0.36)');
      sunHalo.addColorStop(0.40, 'rgba(246, 250, 253, 0.16)');
      sunHalo.addColorStop(0.75, 'rgba(240, 246, 250, 0.04)');
      sunHalo.addColorStop(1, 'rgba(255, 255, 255, 0)');
    }
    octx.fillStyle = sunHalo;
    octx.fillRect(0, 0, w, h);

    if (!palette.isDark) {
      // Mây tầng trắng mỏng trung tính bake sẵn (tạo chiều sâu bầu trời mà hoàn toàn êm mắt)
      const staticClouds: ReadonlyArray<{ x: number; y: number; rx: number; ry: number; a: number }> = [
        { x: w * 0.15, y: h * 0.13, rx: w * 0.16, ry: h * 0.046, a: 0.28 },
        { x: w * 0.25, y: h * 0.155, rx: w * 0.11, ry: h * 0.034, a: 0.20 },
        { x: w * 0.56, y: h * 0.095, rx: w * 0.18, ry: h * 0.05, a: 0.26 },
        { x: w * 0.69, y: h * 0.125, rx: w * 0.13, ry: h * 0.036, a: 0.20 },
        { x: w * 0.87, y: h * 0.18, rx: w * 0.14, ry: h * 0.038, a: 0.18 },
      ];
      for (const c of staticClouds) {
        const cg = octx.createRadialGradient(c.x, c.y, 4, c.x, c.y, c.rx);
        cg.addColorStop(0, `rgba(255, 255, 255, ${c.a})`);
        cg.addColorStop(0.48, `rgba(255, 255, 255, ${(c.a * 0.45).toFixed(2)})`);
        cg.addColorStop(1, 'rgba(255, 255, 255, 0)');
        octx.save();
        octx.translate(c.x, c.y);
        octx.scale(1, c.ry / Math.max(1, c.rx));
        octx.translate(-c.x, -c.y);
        octx.fillStyle = cg;
        octx.beginPath();
        octx.arc(c.x, c.y, c.rx, 0, Math.PI * 2);
        octx.fill();
        octx.restore();
      }

      // Dải sương khí quyển chân trời trung tính mát (thay thế hoàn toàn lớp mờ vàng)
      const horizonHaze = octx.createLinearGradient(0, h * 0.42, 0, h * 0.78);
      horizonHaze.addColorStop(0, 'rgba(244, 248, 252, 0)');
      horizonHaze.addColorStop(0.5, 'rgba(244, 248, 252, 0.22)');
      horizonHaze.addColorStop(1, 'rgba(226, 234, 240, 0)');
      octx.fillStyle = horizonHaze;
      octx.fillRect(0, h * 0.42, w, h * 0.36);
    } else {
      // Quầng sáng đô thị ấm cực dịu phía chân công trình ban đêm tạo tương phản khối kiến trúc
      const duskGlow = octx.createRadialGradient(
        w * 0.46,
        h * 0.70,
        16,
        w * 0.46,
        h * 0.70,
        Math.max(w, h) * 0.56,
      );
      duskGlow.addColorStop(0, 'rgba(251, 191, 36, 0.085)');
      duskGlow.addColorStop(0.42, 'rgba(56, 189, 248, 0.045)');
      duskGlow.addColorStop(1, 'rgba(8, 16, 24, 0)');
      octx.fillStyle = duskGlow;
      octx.fillRect(0, 0, w, h);

      // Dải mây đêm siêu mỏng ở nền trời cao
      const nightBand = octx.createLinearGradient(0, h * 0.16, 0, h * 0.46);
      nightBand.addColorStop(0, 'rgba(56, 189, 248, 0)');
      nightBand.addColorStop(0.5, 'rgba(148, 197, 235, 0.038)');
      nightBand.addColorStop(1, 'rgba(56, 189, 248, 0)');
      octx.fillStyle = nightBand;
      octx.fillRect(0, h * 0.16, w, h * 0.30);

      for (let i = 0; i < 24; i++) {
        const sx = hashCoord(i + 1.3, 4.7, 1) * w;
        const sy = hashCoord(i + 8.1, 2.9, 2) * h * 0.34;
        const sr = 0.38 + hashCoord(i, 9.2, 3) * 0.62;
        const sa = 0.14 + hashCoord(i, 3.7, 5) * 0.28;
        octx.fillStyle = `rgba(226, 242, 255, ${sa.toFixed(2)})`;
        octx.beginPath();
        octx.arc(sx, sy, sr, 0, Math.PI * 2);
        octx.fill();
      }
    }
  } else {
    const grad = octx.createRadialGradient(
      w * 0.42,
      h * 0.26,
      18,
      w * 0.5,
      h * 0.52,
      Math.max(w, h) * 0.85,
    );
    grad.addColorStop(0, palette.stageBgCenter);
    grad.addColorStop(0.56, palette.stageBgMid);
    grad.addColorStop(1, palette.stageBgEdge);
    octx.fillStyle = grad;
    octx.fillRect(0, 0, w, h);
  }

  _boDemNenStudio = { key, canvas: off };
  return off;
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
  const cached = layNenStudioTinh(width, height, palette, laNgoaiThat);
  if (cached) {
    ctx.drawImage(cached, 0, 0, width, height);
    // Chỉ vẽ thêm 1 cụm mây trôi siêu nhẹ khi người dùng bật tự quay 360° (animTime > 0); trạng thái thường đã bake sẵn không bao giờ nháy!
    if (laNgoaiThat && !palette.isDark && animTime > 0.01) {
      const drift = animTime * 3.0;
      const cx = ((width * 0.36 + drift) % (width + 280)) - 140;
      const cy = height * 0.14;
      const rx = 148;
      const ry = 34;
      const cg = ctx.createRadialGradient(cx, cy, 4, cx, cy, rx);
      cg.addColorStop(0, 'rgba(255, 255, 255, 0.24)');
      cg.addColorStop(0.55, 'rgba(255, 255, 255, 0.09)');
      cg.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(1, ry / rx);
      ctx.translate(-cx, -cy);
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.arc(cx, cy, rx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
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
    ctx.font = '500 10.5px Roboto, -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif';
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
    ctx.fillStyle = docMauChuToken3D(isDark).textPrimary;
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
    khongVienCanh?: boolean;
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
    // Ánh sáng liên tục 3 điểm chuẩn nhiếp ảnh kiến trúc: bóng trời mát (cool sky fill) -> kem ngà ấm thực tế -> nắng sớm trong trẻo
    const creamTop = isDark
      ? mixRgb3([88, 99, 116], [154, 148, 134], [216, 206, 184], light)
      : mixRgb3([198, 197, 190], [239, 231, 211], [254, 249, 236], light);
    const creamBot = isDark
      ? mixRgb3([64, 74, 90], [122, 116, 104], [180, 170, 148], light)
      : mixRgb3([178, 176, 168], [220, 211, 190], [243, 234, 212], light);
    const slabBandFill = isDark
      ? mixRgb3([134, 141, 152], [186, 180, 168], [234, 228, 212], light)
      : mixRgb3([222, 220, 214], [248, 244, 234], [255, 254, 250], light);
    const goldTop = isDark
      ? mixRgb3([108, 92, 62], [156, 136, 92], [204, 178, 118], light)
      : mixRgb3([180, 158, 106], [222, 198, 136], [246, 224, 160], light);
    const goldBot = isDark
      ? mixRgb3([80, 68, 46], [120, 104, 68], [164, 140, 88], light)
      : mixRgb3([156, 134, 86], [198, 173, 112], [224, 200, 136], light);
    const brickTop = isDark
      ? mixRgb3([96, 40, 28], [144, 60, 44], [190, 84, 60], light)
      : mixRgb3([128, 50, 36], [176, 74, 52], [208, 92, 64], light);
    const brickBot = isDark
      ? mixRgb3([68, 26, 18], [104, 42, 30], [142, 58, 42], light)
      : mixRgb3([98, 38, 26], [140, 56, 40], [170, 70, 48], light);
    const brickSunRim = isDark
      ? 'rgba(255, 192, 158, 0.24)'
      : 'rgba(255, 228, 204, 0.56)';
    const winFrame = isDark ? 'rgba(220, 234, 246, 0.34)' : 'rgba(252, 254, 255, 0.84)';
    const sillColor = isDark
      ? mixRgb3([136, 144, 154], [186, 182, 172], [228, 222, 208], light)
      : mixRgb3([234, 232, 226], [250, 247, 240], [255, 255, 252], light);
    const h = zTop - zBot;
    const ux = dx / len;
    const uy = dy / len;

    // 1. Nền tường chuyển sắc đứng thực (chỉ cấp phát gradient khi chiều cao tường >= 24px; ở mức xa dùng màu trộn chính xác để 0 nháy LOD và nhẹ GPU 3×)
    const wallPxH = Math.abs(b1.y - t1.y);
    let wallFill: string | CanvasGradient;
    if (wallPxH >= 24) {
      const wallGrad = ctx.createLinearGradient(t1.x, t1.y, b1.x, b1.y);
      wallGrad.addColorStop(0, kieu === 'cot-goc-vang' ? goldTop : creamTop);
      wallGrad.addColorStop(0.76, kieu === 'cot-goc-vang' ? goldTop : creamTop);
      wallGrad.addColorStop(1, kieu === 'cot-goc-vang' ? goldBot : creamBot);
      wallFill = wallGrad;
    } else {
      wallFill = kieu === 'cot-goc-vang' ? goldTop : creamTop;
    }
    veDaGiac2D(
      ctx,
      [b1, b2, t2, t1],
      wallFill,
      isDark ? 'rgba(0,0,0,0.16)' : 'rgba(84, 72, 52, 0.08)',
      0.38,
    );

    // Dải gờ phào chỉ nhô (ô văng) ở đỉnh tầng + đường bóng đổ đậm hõm dưới phào chỉ tạo chiều sâu tách tầng sắc sảo
    if (h >= 1.55) {
      const zCornice = zTop - Math.min(0.32, h * 0.09);
      const zUnderAo = zCornice - Math.min(0.20, h * 0.055);
      const c1 = chieuDiem3D(x1, y1, zCornice, proj);
      const c2 = chieuDiem3D(x2, y2, zCornice, proj);
      const u1 = chieuDiem3D(x1, y1, zUnderAo, proj);
      const u2 = chieuDiem3D(x2, y2, zUnderAo, proj);
      // Vệt bóng mềm đổ trực tiếp ngay dưới gờ phào tầng trên
      veDaGiac2D(
        ctx,
        [u1, u2, c2, c1],
        isDark ? 'rgba(0, 0, 0, 0.24)' : 'rgba(54, 42, 26, 0.11)',
      );
      // Thân gờ phào sáng bắt nắng
      veDaGiac2D(ctx, [c1, c2, t2, t1], slabBandFill);
      ctx.beginPath();
      ctx.moveTo(c1.x, c1.y);
      ctx.lineTo(c2.x, c2.y);
      ctx.strokeStyle = isDark ? 'rgba(0, 0, 0, 0.34)' : 'rgba(62, 50, 34, 0.18)';
      ctx.lineWidth = 0.62;
      ctx.stroke();
    }

    // Đường bóng chân sàn mềm (contact crease giữa các tầng) + viền cạnh đón nắng trên mép đỉnh
    ctx.beginPath();
    ctx.moveTo(b1.x, b1.y);
    ctx.lineTo(b2.x, b2.y);
    ctx.strokeStyle = isDark ? 'rgba(0, 0, 0, 0.34)' : 'rgba(64, 52, 34, 0.16)';
    ctx.lineWidth = 0.68;
    ctx.stroke();

    if (light > 0.24) {
      ctx.beginPath();
      ctx.moveTo(t1.x, t1.y);
      ctx.lineTo(t2.x, t2.y);
      ctx.strokeStyle = isDark
        ? `rgba(255, 250, 238, ${(0.18 + light * 0.24).toFixed(2)})`
        : `rgba(255, 255, 252, ${(0.62 + light * 0.36).toFixed(2)})`;
      ctx.lineWidth = 0.96;
      ctx.stroke();
    }

    // Gradient kính cửa sổ kiến trúc thực: sâu thẳm hơn (không bị xanh đồ chơi), phản chiếu trời cao -> chân trời
    const gradWin = ctx.createLinearGradient(t1.x, t1.y, b1.x, b1.y);
    if (glow > 0.08) {
      const warmTop = isDark
        ? mixRgb(14, 36, 52, 252, 214, 118, glow * 0.85)
        : mixRgb(20, 56, 78, 255, 238, 178, glow * 0.92);
      const warmBot = isDark
        ? mixRgb(28, 66, 90, 251, 191, 92, glow * 0.78)
        : mixRgb(64, 126, 152, 254, 224, 146, glow * 0.88);
      gradWin.addColorStop(0, warmTop);
      gradWin.addColorStop(1, warmBot);
    } else if (isDark) {
      gradWin.addColorStop(0, '#081724');
      gradWin.addColorStop(0.54, '#112c40');
      gradWin.addColorStop(1, '#1c445c');
    } else {
      gradWin.addColorStop(0, mixRgb(16, 42, 60, 22, 58, 82, light));
      gradWin.addColorStop(0.52, mixRgb(28, 68, 94, 40, 92, 122, light));
      gradWin.addColorStop(1, mixRgb(54, 106, 134, 86, 148, 178, light));
    }
    const winSkyGrad: CanvasGradient = gradWin;

    // 2. Cánh vát chéo 45° ốp gạch / lam đỏ đất nung đặc trưng (Tầng 4–8) với chiều dày trụ 3D, cạnh nắng & khe hõm sâu
    if (kieu === 'canh-cheo-gach-do' && len >= 6) {
      const cols = Math.max(5, Math.round(len / 2.55));
      const pad = 0.55;
      const span = len - pad * 2;
      const step = span / cols;
      const zBrickBot = zBot + h * 0.12;
      const zBrickTop = zTop - h * 0.12;
      const zWinBot = zBot + h * 0.20;
      const zWinTop = zBot + h * 0.80;
      const litWarmIndices: number[] = [];
      const litCoolIndices: number[] = [];

      // Dải gờ sàn ngang kem sáng ở đáy & đỉnh tầng + bóng đổ mỏng dưới gờ sàn trên (đúng nhịp ngang rõ rệt ảnh flycam!)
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
      // Bóng hõm ngay dưới dải sàn trên chạy dọc cánh gạch đỏ
      veDaGiac2D(
        ctx,
        [
          chieuDiem3D(x1, y1, zBrickTop - h * 0.06, proj),
          chieuDiem3D(x2, y2, zBrickTop - h * 0.06, proj),
          chieuDiem3D(x2, y2, zBrickTop, proj),
          chieuDiem3D(x1, y1, zBrickTop, proj),
        ],
        isDark ? 'rgba(0, 0, 0, 0.34)' : 'rgba(56, 20, 12, 0.18)',
      );

      // Lượt 1: Các trụ gạch đỏ đất nung thẳng đứng chuyển sắc nắng dọc thân trụ
      let brickFill: string | CanvasGradient = brickTop;
      if (wallPxH >= 24) {
        const brickGrad = ctx.createLinearGradient(t1.x, t1.y, b1.x, b1.y);
        brickGrad.addColorStop(0, brickTop);
        brickGrad.addColorStop(1, brickBot);
        brickFill = brickGrad;
      }
      ctx.beginPath();
      for (let i = 0; i < cols; i++) {
        const s0 = pad + i * step;
        const sBrickEnd = s0 + step * 0.56;
        themTuGiacVaoPath(
          ctx,
          chieuDiem3D(x1 + ux * s0, y1 + uy * s0, zBrickBot, proj),
          chieuDiem3D(x1 + ux * sBrickEnd, y1 + uy * sBrickEnd, zBrickBot, proj),
          chieuDiem3D(x1 + ux * sBrickEnd, y1 + uy * sBrickEnd, zBrickTop, proj),
          chieuDiem3D(x1 + ux * s0, y1 + uy * s0, zBrickTop, proj),
        );
      }
      ctx.fillStyle = brickFill;
      ctx.fill();
      ctx.strokeStyle = isDark ? 'rgba(28, 8, 4, 0.52)' : 'rgba(68, 20, 12, 0.32)';
      ctx.lineWidth = 0.48;
      ctx.lineJoin = 'round';
      ctx.stroke();

      // Mặt bên hõm sâu tối màu + vệt cạnh nắng ấm trên từng trụ gạch (tạo hiệu ứng lam nổi 3D thật rõ kể cả khi đang xoay!)
      if (proj.scale >= 2.2) {
        ctx.beginPath();
        for (let i = 0; i < cols; i++) {
          const s0 = pad + i * step;
          const sRimA = s0 + step * 0.55;
          const sRimB = s0 + step * 0.64;
          themTuGiacVaoPath(
            ctx,
            chieuDiem3D(x1 + ux * sRimA, y1 + uy * sRimA, zBrickBot, proj),
            chieuDiem3D(x1 + ux * sRimB, y1 + uy * sRimB, zBrickBot, proj),
            chieuDiem3D(x1 + ux * sRimB, y1 + uy * sRimB, zBrickTop, proj),
            chieuDiem3D(x1 + ux * sRimA, y1 + uy * sRimA, zBrickTop, proj),
          );
        }
        ctx.fillStyle = isDark ? 'rgba(14, 4, 2, 0.62)' : 'rgba(58, 18, 10, 0.38)';
        ctx.fill();

        // Viền cạnh đón nắng mỏng bên mép trước mỗi trụ gạch
        ctx.beginPath();
        for (let i = 0; i < cols; i++) {
          const s0 = pad + i * step + 0.04;
          const pA = chieuDiem3D(x1 + ux * s0, y1 + uy * s0, zBrickBot, proj);
          const pB = chieuDiem3D(x1 + ux * s0, y1 + uy * s0, zBrickTop, proj);
          ctx.moveTo(pA.x, pA.y);
          ctx.lineTo(pB.x, pB.y);
        }
        ctx.strokeStyle = brickSunRim;
        ctx.lineWidth = 0.55;
        ctx.stroke();
      }

      // Lượt 2: Khe cửa sổ kính hõm sâu giữa các trụ gạch đỏ
      ctx.beginPath();
      let hasDarkWin = false;
      for (let i = 0; i < cols; i++) {
        const hVal = hashCoord(x1 + i * 1.9, zBot + i * 4.3, 7);
        const litNight = isDark && glow < 0.2 && hVal < 0.28;
        if (litNight) {
          if (hVal < 0.19) litWarmIndices.push(i);
          else litCoolIndices.push(i);
          continue;
        }
        hasDarkWin = true;
        const s0 = pad + i * step;
        const sWinStart = s0 + step * 0.64;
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

      // Đố ngang trắng mảnh + bóng dầm trên trong khe kính gạch đỏ
      if (proj.scale >= 2.2) {
        ctx.beginPath();
        const zWinMid = (zWinBot + zWinTop) * 0.52;
        for (let i = 0; i < cols; i++) {
          const s0 = pad + i * step;
          const pM1 = chieuDiem3D(x1 + ux * (s0 + step * 0.64), y1 + uy * (s0 + step * 0.64), zWinMid, proj);
          const pM2 = chieuDiem3D(x1 + ux * (s0 + step * 0.94), y1 + uy * (s0 + step * 0.94), zWinMid, proj);
          ctx.moveTo(pM1.x, pM1.y);
          ctx.lineTo(pM2.x, pM2.y);
        }
        ctx.strokeStyle = winFrame;
        ctx.lineWidth = 0.45;
        ctx.stroke();
      }

      // Lượt 3 (chế độ tối): Ô sáng đèn đêm đa nhiệt màu (vàng ấm phòng nghỉ + trắng dịu hành lang bệnh viện)
      const veDenDemGachDo = (indices: number[], fillCol: string) => {
        if (indices.length === 0) return;
        ctx.beginPath();
        for (const i of indices) {
          const s0 = pad + i * step;
          const sWinStart = s0 + step * 0.64;
          const sWinEnd = s0 + step * 0.94;
          themTuGiacVaoPath(
            ctx,
            chieuDiem3D(x1 + ux * sWinStart, y1 + uy * sWinStart, zWinBot, proj),
            chieuDiem3D(x1 + ux * sWinEnd, y1 + uy * sWinEnd, zWinBot, proj),
            chieuDiem3D(x1 + ux * sWinEnd, y1 + uy * sWinEnd, zWinTop, proj),
            chieuDiem3D(x1 + ux * sWinStart, y1 + uy * sWinStart, zWinTop, proj),
          );
        }
        ctx.fillStyle = fillCol;
        ctx.fill();
        ctx.strokeStyle = winFrame;
        ctx.lineWidth = 0.45;
        ctx.stroke();
      };
      veDenDemGachDo(litWarmIndices, 'rgba(254, 224, 158, 0.68)');
      veDenDemGachDo(litCoolIndices, 'rgba(214, 238, 255, 0.56)');
      return;
    }

    // 3. Khối sảnh kính xanh ngọc lam trung tâm (Trục 9–11, Tầng 4–8) với spandrel sàn bên trong + phản chiếu trời toàn dải
    if (kieu === 'kinh-sanh-trung-tam') {
      const bandW = Math.min(1.6, len * 0.13);
      const pad = bandW + 0.18;
      const gx1 = x1 + ux * pad;
      const gy1 = y1 + uy * pad;
      const gx2 = x2 - ux * pad;
      const gy2 = y2 - uy * pad;
      const gb1 = chieuDiem3D(gx1, gy1, zBot + h * 0.08, proj);
      const gb2 = chieuDiem3D(gx2, gy2, zBot + h * 0.08, proj);
      const gt2 = chieuDiem3D(gx2, gy2, zTop - h * 0.08, proj);
      const gt1 = chieuDiem3D(gx1, gy1, zTop - h * 0.08, proj);

      // Kính rèm có chiều sâu chuyển sắc: đỉnh phản chiếu trời trong -> giữa sâu ánh ngọc -> chân hõm sàn nội thất
      const grad = ctx.createLinearGradient(gt1.x, gt1.y, gb1.x, gb1.y);
      if (glow > 0.1) {
        grad.addColorStop(0, isDark ? mixRgb(42, 122, 148, 253, 211, 114, glow * 0.85) : mixRgb(98, 194, 218, 255, 242, 195, glow * 0.92));
        grad.addColorStop(0.55, isDark ? mixRgb(24, 88, 110, 245, 194, 102, glow * 0.72) : mixRgb(48, 142, 168, 255, 232, 166, glow * 0.85));
        grad.addColorStop(1, isDark ? mixRgb(16, 56, 72, 218, 162, 74, glow * 0.65) : mixRgb(28, 88, 112, 244, 212, 136, glow * 0.82));
      } else {
        grad.addColorStop(0, isDark ? '#2e7690' : '#94cfe4');
        grad.addColorStop(0.32, isDark ? '#1e586e' : '#539cb6');
        grad.addColorStop(0.74, isDark ? '#123648' : '#2d6882');
        grad.addColorStop(1, isDark ? '#184459' : '#407e98');
      }
      veDaGiac2D(ctx, [gb1, gb2, gt2, gt1], grad, winFrame, 0.72);

      // Dải kính spandrel tối màu che cạnh sàn bê tông bên trong vách kính (bí quyết tạo độ thật như ảnh tòa nhà kính thực!)
      const zSpandrel = zBot + h * 0.25;
      const sp1 = chieuDiem3D(gx1, gy1, zSpandrel, proj);
      const sp2 = chieuDiem3D(gx2, gy2, zSpandrel, proj);
      veDaGiac2D(
        ctx,
        [gb1, gb2, sp2, sp1],
        isDark ? 'rgba(6, 18, 28, 0.50)' : 'rgba(14, 44, 60, 0.28)',
      );
      // Ánh sáng sảnh hành lang ấm dịu hắt nhẹ bên trong tầng vào ban đêm
      if (isDark && glow < 0.2) {
        const zGlowBot = zBot + h * 0.30;
        const zGlowTop = zTop - h * 0.20;
        veDaGiac2D(
          ctx,
          [
            chieuDiem3D(gx1, gy1, zGlowBot, proj),
            chieuDiem3D(gx2, gy2, zGlowBot, proj),
            chieuDiem3D(gx2, gy2, zGlowTop, proj),
            chieuDiem3D(gx1, gy1, zGlowTop, proj),
          ],
          (options.thuTuTang ?? 4) % 2 === 0
            ? 'rgba(254, 232, 178, 0.14)'
            : 'rgba(186, 230, 253, 0.10)',
        );
      }

      // 2 dải phản xạ bầu trời & mây trượt đồng bộ xuyên suốt 5 tầng (lệch nhẹ theo cao độ tầng cho góc phản xạ thực!)
      const floorParallax = ((options.thuTuTang ?? 4) - 4) * 0.035;
      const s1a = clamp01(skySlide * 0.54 + floorParallax);
      const s1b = clamp01(s1a + 0.24);
      const s1c = clamp01(s1a - 0.13);
      const s1d = clamp01(s1b - 0.13);
      veDaGiac2D(
        ctx,
        [
          { x: lerp(gt1.x, gt2.x, s1a), y: lerp(gt1.y, gt2.y, s1a), depth: 0 },
          { x: lerp(gt1.x, gt2.x, s1b), y: lerp(gt1.y, gt2.y, s1b), depth: 0 },
          { x: lerp(gb1.x, gb2.x, s1d), y: lerp(gb1.y, gb2.y, s1d), depth: 0 },
          { x: lerp(gb1.x, gb2.x, s1c), y: lerp(gb1.y, gb2.y, s1c), depth: 0 },
        ],
        isDark ? 'rgba(204, 242, 255, 0.16)' : 'rgba(255, 255, 255, 0.36)',
      );
      const s2a = clamp01(s1b + 0.12);
      const s2b = clamp01(s2a + 0.10);
      veDaGiac2D(
        ctx,
        [
          { x: lerp(gt1.x, gt2.x, s2a), y: lerp(gt1.y, gt2.y, s2a), depth: 0 },
          { x: lerp(gt1.x, gt2.x, s2b), y: lerp(gt1.y, gt2.y, s2b), depth: 0 },
          { x: lerp(gb1.x, gb2.x, clamp01(s2b - 0.12)), y: lerp(gb1.y, gb2.y, clamp01(s2b - 0.12)), depth: 0 },
          { x: lerp(gb1.x, gb2.x, clamp01(s2a - 0.12)), y: lerp(gb1.y, gb2.y, clamp01(s2a - 0.12)), depth: 0 },
        ],
        isDark ? 'rgba(186, 238, 255, 0.09)' : 'rgba(255, 255, 255, 0.22)',
      );

      // Hệ đố nhôm định hình sắc nét (4 khoang đứng + thanh transom ngang + đường gờ spandrel)
      ctx.beginPath();
      for (const f of [0.25, 0.5, 0.75]) {
        const mx = lerp(gx1, gx2, f);
        const my = lerp(gy1, gy2, f);
        const mb = chieuDiem3D(mx, my, zBot + h * 0.08, proj);
        const mt = chieuDiem3D(mx, my, zTop - h * 0.08, proj);
        ctx.moveTo(mb.x, mb.y);
        ctx.lineTo(mt.x, mt.y);
      }
      const tr1 = chieuDiem3D(gx1, gy1, zBot + h * 0.55, proj);
      const tr2 = chieuDiem3D(gx2, gy2, zBot + h * 0.55, proj);
      ctx.moveTo(tr1.x, tr1.y);
      ctx.lineTo(tr2.x, tr2.y);
      ctx.moveTo(sp1.x, sp1.y);
      ctx.lineTo(sp2.x, sp2.y);
      ctx.strokeStyle = isDark ? 'rgba(218, 236, 248, 0.46)' : 'rgba(248, 252, 255, 0.86)';
      ctx.lineWidth = 0.82;
      ctx.stroke();
      return;
    }

    // 4. Tường trán Tầng 9 trung tâm màu kem ngà liền khối gắn Logo chuẩn Bệnh viện ĐH Nam Cần Thơ (đúng 100% ảnh flycam!)
    if (kieu === 'logo-dnc-t9') {
      const bandW = Math.min(1.5, len * 0.12);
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

        // Đế biển tròn nổi mỏng + bóng đổ mềm trên tường trán Tầng 9
        ctx.beginPath();
        ctx.arc(1.1, 1.55, rNorm * 1.01, 0, Math.PI * 2);
        ctx.fillStyle = isDark ? 'rgba(0, 0, 0, 0.44)' : 'rgba(20, 28, 36, 0.22)';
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

    // 5. Mặt vát 45° Sảnh chính Đông-Nam (Tầng 1 = kính sảnh lam hiện đại hắt ánh đèn ấm; Tầng 2 = ốp lam đồng nâu ánh kim đúng ảnh flycam!)
    if (kieu === 'sanh-chinh-kinh-do') {
      const isBronzeT2 = options.thuTuTang === 2;
      const gb1 = chieuDiem3D(x1 + ux * 0.25, y1 + uy * 0.25, zBot + h * 0.03, proj);
      const gb2 = chieuDiem3D(x2 - ux * 0.25, y2 - uy * 0.25, zBot + h * 0.03, proj);
      const gt2 = chieuDiem3D(x2 - ux * 0.25, y2 - uy * 0.25, zTop - h * 0.05, proj);
      const gt1 = chieuDiem3D(x1 + ux * 0.25, y1 + uy * 0.25, zTop - h * 0.05, proj);
      if (isBronzeT2) {
        const bGrad = ctx.createLinearGradient(gt1.x, gt1.y, gb1.x, gb1.y);
        if (glow > 0.1) {
          bGrad.addColorStop(0, isDark ? '#92513e' : '#a85d47');
          bGrad.addColorStop(1, isDark ? '#5c2e22' : '#743b2c');
        } else {
          bGrad.addColorStop(0, isDark ? '#784031' : '#965440');
          bGrad.addColorStop(0.48, isDark ? '#582d22' : '#753e30');
          bGrad.addColorStop(1, isDark ? '#3e1f17' : '#582e22');
        }
        veDaGiac2D(ctx, [gb1, gb2, gt2, gt1], bGrad, isDark ? 'rgba(220, 160, 134, 0.30)' : 'rgba(84, 40, 28, 0.38)', 0.68);
        // Dải ánh kim trượt mượt trên mặt ốp đồng nâu Tầng 2
        const sgA = clamp01(skySlide * 0.55);
        const sgB = clamp01(sgA + 0.22);
        veDaGiac2D(
          ctx,
          [
            { x: lerp(gt1.x, gt2.x, sgA), y: lerp(gt1.y, gt2.y, sgA), depth: 0 },
            { x: lerp(gt1.x, gt2.x, sgB), y: lerp(gt1.y, gt2.y, sgB), depth: 0 },
            { x: lerp(gb1.x, gb2.x, clamp01(sgB - 0.12)), y: lerp(gb1.y, gb2.y, clamp01(sgB - 0.12)), depth: 0 },
            { x: lerp(gb1.x, gb2.x, clamp01(sgA - 0.12)), y: lerp(gb1.y, gb2.y, clamp01(sgA - 0.12)), depth: 0 },
          ],
          isDark ? 'rgba(255, 224, 198, 0.10)' : 'rgba(255, 240, 224, 0.18)',
        );
      } else {
        const grad = ctx.createLinearGradient(gt1.x, gt1.y, gb1.x, gb1.y);
        if (glow > 0.1) {
          grad.addColorStop(0, isDark ? '#38b2ce' : '#32bad6');
          grad.addColorStop(1, isDark ? '#1a5a70' : '#1b728c');
        } else {
          grad.addColorStop(0, isDark ? '#1e6a85' : '#2587a5');
          grad.addColorStop(0.50, isDark ? '#124257' : '#17607b');
          grad.addColorStop(1, isDark ? '#0a2634' : '#0f3f52');
        }
        veDaGiac2D(ctx, [gb1, gb2, gt2, gt1], grad, isDark ? 'rgba(186,230,253,0.38)' : 'rgba(255,255,255,0.68)', 0.74);
        // Ánh sáng nội thất sảnh đón ấm áp xuyên qua kính Tầng 1 ở vùng giữa-dưới
        veDaGiac2D(
          ctx,
          [
            chieuDiem3D(x1 + ux * 1.4, y1 + uy * 1.4, zBot + h * 0.08, proj),
            chieuDiem3D(x2 - ux * 1.4, y2 - uy * 1.4, zBot + h * 0.08, proj),
            chieuDiem3D(x2 - ux * 1.4, y2 - uy * 1.4, zBot + h * 0.44, proj),
            chieuDiem3D(x1 + ux * 1.4, y1 + uy * 1.4, zBot + h * 0.44, proj),
          ],
          isDark ? 'rgba(254, 226, 156, 0.24)' : 'rgba(255, 248, 220, 0.18)',
        );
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
          isDark ? 'rgba(186,238,255,0.16)' : 'rgba(255,255,255,0.34)',
        );
      }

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
          doorGrad.addColorStop(0, 'rgba(254, 240, 188, 0.86)');
          doorGrad.addColorStop(1, 'rgba(251, 191, 36, 0.50)');
        } else {
          doorGrad.addColorStop(0, 'rgba(236, 252, 255, 0.88)');
          doorGrad.addColorStop(1, 'rgba(254, 243, 210, 0.76)');
        }
        veDaGiac2D(ctx, [db1, db2, dt2, dt1], doorGrad, '#f8fafc', 1.12);
        const midB = chieuDiem3D(x1 + ux * (len * 0.5), y1 + uy * (len * 0.5), zBot + 0.08, proj);
        const midT = chieuDiem3D(x1 + ux * (len * 0.5), y1 + uy * (len * 0.5), zDoorTop, proj);
        ctx.beginPath();
        ctx.moveTo(midB.x, midB.y);
        ctx.lineTo(midT.x, midT.y);
        ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.84)' : 'rgba(15, 76, 99, 0.74)';
        ctx.lineWidth = 0.92;
        ctx.stroke();
      }

      // Hệ nan dọc-ngang mảnh trên Tầng 2 ốp đồng nâu & khung nhôm kính trên Tầng 1
      const ribs = Math.max(8, Math.round(len / 2.2));
      ctx.beginPath();
      for (let m = 1; m < ribs; m++) {
        const f = m / ribs;
        const rx = lerp(x1 + ux * 0.25, x2 - ux * 0.25, f);
        const ry = lerp(y1 + uy * 0.25, y2 - uy * 0.25, f);
        const rb = chieuDiem3D(rx, ry, zBot + h * 0.03, proj);
        const rt = chieuDiem3D(rx, ry, zTop - h * 0.05, proj);
        ctx.moveTo(rb.x, rb.y);
        ctx.lineTo(rt.x, rt.y);
      }
      const horFracs = isBronzeT2 ? [0.20, 0.40, 0.60, 0.80] : [0.42, 0.72];
      for (const zf of horFracs) {
        const l1 = chieuDiem3D(x1 + ux * 0.25, y1 + uy * 0.25, zBot + h * zf, proj);
        const l2 = chieuDiem3D(x2 - ux * 0.25, y2 - uy * 0.25, zBot + h * zf, proj);
        ctx.moveTo(l1.x, l1.y);
        ctx.lineTo(l2.x, l2.y);
      }
      ctx.strokeStyle = isBronzeT2
        ? isDark
          ? 'rgba(235, 198, 174, 0.26)'
          : 'rgba(250, 228, 210, 0.36)'
        : isDark
          ? 'rgba(156, 220, 236, 0.46)'
          : 'rgba(222, 248, 255, 0.76)';
      ctx.lineWidth = isBronzeT2 ? 0.72 : 0.78;
      ctx.stroke();
      return;
    }

    // 6. Tường kem ngà sáng + hệ cửa sổ đục hốc sâu có bóng dầm trên, chiều sâu nội thất đa sắc, bệ cửa đón nắng & gân trụ vàng cát
    if (options.coKinh && len >= 3.2 && h >= 1.55) {
      const laMatTienKinh = (options.thuTuTang === 1 || options.thuTuTang === 2) && Math.abs(dy) < 0.5 && Math.abs(y1 - 52.4) < 0.8 && len > 40;
      const winCount = Math.max(1, Math.floor((len - 1.6) / 3.6));
      const pad = Math.min(1.1, len * 0.08);
      const step = (len - pad * 2) / winCount;
      const zGlassBot = zBot + h * 0.05;
      const zGlassTop = zTop - h * 0.06;
      const zWinBot = zBot + h * 0.26;
      const zWinTop = zBot + h * 0.73;
      const zWinMid = (zWinBot + zWinTop) * 0.5;
      const glassIndices: number[] = [];
      const litWarmIndices: number[] = [];
      const litCoolIndices: number[] = [];
      const shadedBlindWins: Array<{ s0: number; s1: number }> = [];
      const drawnWins: Array<{ s0: number; s1: number }> = [];

      // Lượt 1: Toàn bộ ô cửa sổ kính chuyển sắc sâu tự nhiên (kèm phân loại đèn đêm đa nhiệt màu & rèm phòng thực tế)
      ctx.beginPath();
      let hasDarkWin = false;
      for (let m = 0; m < winCount; m++) {
        const s0 = pad + m * step + step * 0.24;
        const s1 = pad + m * step + step * 0.76;
        const wxMid = x1 + ux * ((s0 + s1) * 0.5);
        if (laMatTienKinh && wxMid > 58.2) {
          glassIndices.push(m);
          continue;
        }
        drawnWins.push({ s0, s1 });
        const roomHash = hashCoord(x1 + m * 2.1, y1 + zBot * 3.1 + m * 5.7, 11);
        const litNight = isDark && glow < 0.2 && roomHash < 0.28;
        if (litNight) {
          if (roomHash < 0.18) litWarmIndices.push(m);
          else litCoolIndices.push(m);
          continue;
        }
        if (!isDark && roomHash > 0.62) {
          shadedBlindWins.push({ s0, s1 });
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
        ctx.lineWidth = 0.52;
        ctx.stroke();
      }

      // Lượt 1b: Bóng hốc cửa sổ trên (lintel AO) + má cửa sổ đục sâu bên sườn (side-jamb reveal) + rèm nội thất nhẹ + bệ cửa sổ đón nắng + phản xạ trời + đố chữ thập
      if (drawnWins.length > 0 && proj.scale >= 2.2) {
        const zLintelBot = zWinTop - (zWinTop - zWinBot) * 0.30;
        ctx.beginPath();
        for (const w of drawnWins) {
          const wSpan = w.s1 - w.s0;
          const jEnd = w.s0 + wSpan * 0.14;
          // Bóng dầm trên (lintel AO)
          themTuGiacVaoPath(
            ctx,
            chieuDiem3D(x1 + ux * w.s0, y1 + uy * w.s0, zLintelBot, proj),
            chieuDiem3D(x1 + ux * w.s1, y1 + uy * w.s1, zLintelBot, proj),
            chieuDiem3D(x1 + ux * w.s1, y1 + uy * w.s1, zWinTop, proj),
            chieuDiem3D(x1 + ux * w.s0, y1 + uy * w.s0, zWinTop, proj),
          );
          // Bóng má cửa sổ dọc bên trái tạo chiều dày tường bê tông đục hốc thật!
          themTuGiacVaoPath(
            ctx,
            chieuDiem3D(x1 + ux * w.s0, y1 + uy * w.s0, zWinBot, proj),
            chieuDiem3D(x1 + ux * jEnd, y1 + uy * jEnd, zWinBot, proj),
            chieuDiem3D(x1 + ux * jEnd, y1 + uy * jEnd, zLintelBot, proj),
            chieuDiem3D(x1 + ux * w.s0, y1 + uy * w.s0, zLintelBot, proj),
          );
        }
        ctx.fillStyle = isDark ? 'rgba(3, 8, 16, 0.44)' : 'rgba(8, 22, 34, 0.27)';
        ctx.fill();

        // Gợi rèm sáo sáng mờ bên trong một số phòng ban ngày (phá cảm giác 100 ô cửa sổ copy-paste giống hệt nhau!)
        if (shadedBlindWins.length > 0) {
          const zBlindBot = zWinBot + (zWinTop - zWinBot) * 0.44;
          ctx.beginPath();
          for (const w of shadedBlindWins) {
            themTuGiacVaoPath(
              ctx,
              chieuDiem3D(x1 + ux * w.s0, y1 + uy * w.s0, zBlindBot, proj),
              chieuDiem3D(x1 + ux * w.s1, y1 + uy * w.s1, zBlindBot, proj),
              chieuDiem3D(x1 + ux * w.s1, y1 + uy * w.s1, zLintelBot, proj),
              chieuDiem3D(x1 + ux * w.s0, y1 + uy * w.s0, zLintelBot, proj),
            );
          }
          ctx.fillStyle = 'rgba(222, 238, 246, 0.20)';
          ctx.fill();
        }

        // Bóng khe mảnh bên dưới bệ cửa sổ + bệ đá cửa sổ đón sáng (sill ledge 3D)
        ctx.beginPath();
        for (const w of drawnWins) {
          const sh0 = chieuDiem3D(x1 + ux * (w.s0 - 0.08), y1 + uy * (w.s0 - 0.08), zWinBot - 0.14, proj);
          const sh1 = chieuDiem3D(x1 + ux * (w.s1 + 0.08), y1 + uy * (w.s1 + 0.08), zWinBot - 0.14, proj);
          ctx.moveTo(sh0.x, sh0.y);
          ctx.lineTo(sh1.x, sh1.y);
        }
        ctx.strokeStyle = isDark ? 'rgba(0, 0, 0, 0.34)' : 'rgba(62, 50, 34, 0.16)';
        ctx.lineWidth = Math.max(0.7, Math.min(1.25, proj.scale * 0.18));
        ctx.stroke();

        ctx.beginPath();
        for (const w of drawnWins) {
          const sb0 = chieuDiem3D(x1 + ux * (w.s0 - 0.10), y1 + uy * (w.s0 - 0.10), zWinBot - 0.05, proj);
          const sb1 = chieuDiem3D(x1 + ux * (w.s1 + 0.10), y1 + uy * (w.s1 + 0.10), zWinBot - 0.05, proj);
          ctx.moveTo(sb0.x, sb0.y);
          ctx.lineTo(sb1.x, sb1.y);
        }
        ctx.strokeStyle = sillColor;
        ctx.lineWidth = Math.max(0.9, Math.min(1.55, proj.scale * 0.24));
        ctx.stroke();

        // Vệt phản xạ sáng trời trượt mượt theo góc xoay 360° + đố nhôm chữ thập mảnh
        if (proj.scale >= 2.6) {
          const gA = clamp01(skySlide * 0.48);
          const gB = clamp01(gA + 0.32);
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
          ctx.strokeStyle = isDark ? 'rgba(220, 234, 246, 0.36)' : 'rgba(255, 255, 255, 0.76)';
          ctx.lineWidth = 0.46;
          ctx.stroke();
        }
      }

      // Chân tường ốp đá đỏ đô sát mặt sân đặc trưng trên Tầng 1 (khớp ảnh chụp thật phía sau nhà xe)
      if (options.thuTuTang === 1 && len >= 6) {
        const pPlinth1 = chieuDiem3D(x1, y1, zBot, proj);
        const pPlinth2 = chieuDiem3D(x2, y2, zBot, proj);
        const pPlinth3 = chieuDiem3D(x2, y2, zBot + Math.min(0.76, h * 0.17), proj);
        const pPlinth4 = chieuDiem3D(x1, y1, zBot + Math.min(0.76, h * 0.17), proj);
        veDaGiac2D(
          ctx,
          [pPlinth1, pPlinth2, pPlinth3, pPlinth4],
          isDark ? mixRgb(56, 22, 18, 86, 34, 28, light) : mixRgb(78, 30, 24, 114, 44, 36, light),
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
          gGrad.addColorStop(0, isDark ? '#2282a2' : '#24adc9');
          gGrad.addColorStop(0.55, isDark ? '#145770' : '#14819e');
          gGrad.addColorStop(1, isDark ? '#0c3344' : '#0f566e');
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

      // Lượt 3 (chế độ tối): Ô sáng đèn đêm đa nhiệt màu (vàng ấm phòng nghỉ + trắng lâm sàng) kèm hắt sáng dịu lên bệ cửa sổ!
      const veDenDemCuaSo = (indices: number[], fillCol: string, sillGlowCol: string) => {
        if (indices.length === 0) return;
        ctx.beginPath();
        for (const m of indices) {
          const s0 = pad + m * step + step * 0.24;
          const s1 = pad + m * step + step * 0.76;
          themTuGiacVaoPath(
            ctx,
            chieuDiem3D(x1 + ux * s0, y1 + uy * s0, zWinBot, proj),
            chieuDiem3D(x1 + ux * s1, y1 + uy * s1, zWinBot, proj),
            chieuDiem3D(x1 + ux * s1, y1 + uy * s1, zWinTop, proj),
            chieuDiem3D(x1 + ux * s0, y1 + uy * s0, zWinTop, proj),
          );
        }
        ctx.fillStyle = fillCol;
        ctx.fill();
        ctx.strokeStyle = winFrame;
        ctx.lineWidth = 0.48;
        ctx.stroke();

        // Hắt ánh sáng đèn dịu lên mép bệ cửa sổ bên dưới các phòng đang bật đèn
        ctx.beginPath();
        for (const m of indices) {
          const s0 = pad + m * step + step * 0.20;
          const s1 = pad + m * step + step * 0.80;
          const pS0 = chieuDiem3D(x1 + ux * s0, y1 + uy * s0, zWinBot - 0.06, proj);
          const pS1 = chieuDiem3D(x1 + ux * s1, y1 + uy * s1, zWinBot - 0.06, proj);
          ctx.moveTo(pS0.x, pS0.y);
          ctx.lineTo(pS1.x, pS1.y);
        }
        ctx.strokeStyle = sillGlowCol;
        ctx.lineWidth = Math.max(1.1, Math.min(1.8, proj.scale * 0.26));
        ctx.stroke();
      };
      veDenDemCuaSo(litWarmIndices, 'rgba(254, 224, 154, 0.72)', 'rgba(254, 215, 130, 0.48)');
      veDenDemCuaSo(litCoolIndices, 'rgba(214, 240, 255, 0.58)', 'rgba(186, 230, 253, 0.34)');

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

  // Đổ bóng định hướng 3 điểm + chuyển sắc AO dọc thân khối cho MỌI tường & đồ nội thất Cấp 2 / Cấp 3
  const wallHeightPx = Math.abs(b1.y - t1.y);
  let verticalFill: string | CanvasGradient;
  if (options.fillOverride) {
    const parsed = tachMauRgba(options.fillOverride);
    const isOpaque = !parsed || parsed[3] >= 0.92;
    const topShaded = dieuChinhAnhSangMau(options.fillOverride, light, palette.isDark, 1.02);
    if (isOpaque && wallHeightPx >= 11) {
      const botShaded = dieuChinhAnhSangMau(
        options.fillOverride,
        light,
        palette.isDark,
        palette.isDark ? 0.82 : 0.88,
      );
      const wg = ctx.createLinearGradient(t1.x, t1.y, b1.x, b1.y);
      wg.addColorStop(0, topShaded);
      wg.addColorStop(0.76, dieuChinhAnhSangMau(options.fillOverride, light, palette.isDark, 0.96));
      wg.addColorStop(1, botShaded);
      verticalFill = wg;
    } else {
      verticalFill = topShaded;
    }
  } else {
    const baseFill =
      light > 0.62
        ? palette.wallFaceSun
        : light > 0.34
          ? palette.wallFaceMid
          : palette.wallFaceShade;
    if (wallHeightPx >= 12) {
      const wg = ctx.createLinearGradient(t1.x, t1.y, b1.x, b1.y);
      wg.addColorStop(0, dieuChinhAnhSangMau(baseFill, light, palette.isDark, 1.03));
      wg.addColorStop(0.78, baseFill);
      wg.addColorStop(1, light > 0.48 ? palette.wallFaceMid : palette.wallFaceShade);
      verticalFill = wg;
    } else {
      verticalFill = baseFill;
    }
  }

  veDaGiac2D(
    ctx,
    [b1, b2, t2, t1],
    verticalFill,
    options.khongVienCanh || wallHeightPx < 10
      ? undefined
      : palette.isDark
        ? 'rgba(0,0,0,0.10)'
        : 'rgba(15,34,30,0.065)',
    0.45,
  );

  // Cạnh bắt sáng mảnh dọc đỉnh phía đón nắng + rãnh AO mảnh sát chân khối (ổn định tuyệt đối khi xoay 360°)
  if (wallHeightPx >= 6) {
    if (light > 0.50) {
      ctx.beginPath();
      ctx.moveTo(t1.x, t1.y);
      ctx.lineTo(t2.x, t2.y);
      ctx.strokeStyle = palette.isDark
        ? 'rgba(255, 255, 255, 0.16)'
        : 'rgba(255, 255, 255, 0.52)';
      ctx.lineWidth = wallHeightPx >= 14 ? 0.9 : 0.65;
      ctx.stroke();
    }
    if (wallHeightPx >= 10) {
      ctx.beginPath();
      ctx.moveTo(b1.x, b1.y);
      ctx.lineTo(b2.x, b2.y);
      ctx.strokeStyle = palette.isDark ? 'rgba(0, 0, 0, 0.34)' : 'rgba(14, 32, 28, 0.15)';
      ctx.lineWidth = 0.72;
      ctx.stroke();
    }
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
    khongVienCanh?: boolean;
  },
) {
  if (options.veBongDay) {
    const s = options.tyLeBong ?? 1;
    // Đổ bóng tiếp xúc đa lớp tan biên mềm mại như ảnh studio kiến trúc (không cắt/nháy khi chuyển động!)
    if (s >= 1.15) {
      const ultraFarPts = daGiac.map(([x, y]) => chieuDiem3D(x + 6.4 * s, y + 6.8 * s, zBot - 0.24 * s, proj));
      veDaGiac2D(ctx, ultraFarPts, palette.isDark ? 'rgba(0, 0, 0, 0.14)' : 'rgba(12, 30, 26, 0.032)');
    }
    const farPts = daGiac.map(([x, y]) => chieuDiem3D(x + 3.8 * s, y + 4.1 * s, zBot - 0.15 * s, proj));
    const softPts = daGiac.map(([x, y]) => chieuDiem3D(x + 1.9 * s, y + 2.2 * s, zBot - 0.08 * s, proj));
    const tightPts = daGiac.map(([x, y]) => chieuDiem3D(x + 0.65 * s, y + 0.78 * s, zBot - 0.03 * s, proj));
    veDaGiac2D(ctx, farPts, palette.isDark ? 'rgba(0, 0, 0, 0.20)' : 'rgba(12, 28, 24, 0.052)');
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
        khongVienCanh: options.khongVienCanh,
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
  khongVienCanh = false,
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
    khongVienCanh,
  });
}

/** Sắp xếp và vẽ một nhóm chi tiết 3D con từ xa đến gần camera để chuẩn chiều sâu ở mọi góc xoay 360° */
function veNhomCoChieuSau(items: Array<{ depth: number; draw: () => void }>) {
  items.sort((a, b) => a.depth - b.depth);
  for (const it of items) it.draw();
}

/** Cây xanh kiến trúc đa tán hữu cơ thực vật mờ 4 lớp (hết bóng nhựa, cụm lá tự nhiên & nhanh GPU gấp 4× không cần createRadialGradient!) */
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
  const hueVar = hashCoord(x, y, 19);
  const rot = hashCoord(x, y, 29) * Math.PI * 2;
  const scaleVar = 0.86 + jitter * 0.28;
  const h = kichCo * scaleVar;
  const r = Math.max(2.4, h * 0.48 * proj.scale);
  const pGround = chieuDiem3D(x, y, zBase + 0.04, proj);
  const pShadow = chieuDiem3D(x + h * 0.56, y + h * 0.50, zBase + 0.02, proj);
  const pMid = chieuDiem3D(x, y, zBase + h * 0.56, proj);
  const pTop = chieuDiem3D(x, y, zBase + h * 0.96, proj);

  // Bóng đổ chéo 2 lớp mềm (penumbra rộng dịu + lõi bóng gốc — nhanh gấp 10× radial gradient mà vẫn tan biên êm!)
  ctx.beginPath();
  ctx.ellipse(pShadow.x, pShadow.y, r * 1.44, r * 0.78, -0.30, 0, Math.PI * 2);
  ctx.fillStyle = palette.isDark ? 'rgba(0, 0, 0, 0.20)' : 'rgba(16, 36, 20, 0.075)';
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(pShadow.x - r * 0.14, pShadow.y - r * 0.06, r * 0.94, r * 0.50, -0.28, 0, Math.PI * 2);
  ctx.fillStyle = palette.isDark ? 'rgba(0, 0, 0, 0.28)' : 'rgba(14, 34, 18, 0.11)';
  ctx.fill();

  // Viền bồn cây đá/đất tinh tế ở gốc
  ctx.beginPath();
  ctx.ellipse(pGround.x, pGround.y, r * 0.34, r * 0.20, 0, 0, Math.PI * 2);
  ctx.fillStyle = palette.isDark ? 'rgba(54, 68, 60, 0.70)' : 'rgba(124, 110, 92, 0.42)';
  ctx.fill();

  // Thân cây gỗ sẫm mảnh tự nhiên
  ctx.beginPath();
  ctx.moveTo(pGround.x, pGround.y);
  ctx.lineTo(pMid.x, pMid.y + r * 0.12);
  ctx.strokeStyle = palette.isDark ? '#4d3b2d' : '#654c37';
  ctx.lineWidth = Math.max(1.3, r * 0.19);
  ctx.lineCap = 'round';
  ctx.stroke();

  const ox = Math.cos(rot) * r * 0.18;
  const oy = Math.sin(rot) * r * 0.11;
  // Tông xanh lá thực vật tự nhiên mờ (desaturated tropical botanical tones — không bị bóng nhựa candy!)
  const foliageDeep = palette.isDark
    ? hueVar > 0.5 ? '#103522' : '#143d27'
    : hueVar > 0.5 ? '#265124' : '#2e5b29';
  const foliageMid = palette.isDark
    ? hueVar > 0.5 ? '#1d5b38' : '#236640'
    : hueVar > 0.5 ? '#3e7332' : '#497f39';
  const foliageSun = palette.isDark
    ? hueVar > 0.5 ? '#328956' : '#3c9460'
    : hueVar > 0.5 ? '#619a47' : '#6ea64f';
  const foliageTuft = palette.isDark
    ? hueVar > 0.5 ? '#48a870' : '#52b27a'
    : hueVar > 0.5 ? '#80b55b' : '#8ec066';

  const drawLobes = (lobes: ReadonlyArray<readonly [number, number, number]>, fill: string) => {
    ctx.beginPath();
    for (const [lx, ly, lr] of lobes) {
      ctx.moveTo(lx + lr, ly);
      ctx.arc(lx, ly, lr, 0, Math.PI * 2);
    }
    ctx.fillStyle = fill;
    ctx.fill();
  };

  // Lớp 1 (gầm tán tối râm — 5 cụm lá lớn bất đối xứng)
  drawLobes(
    [
      [pMid.x + r * 0.34 + ox, pMid.y + r * 0.18 + oy, r * 0.54],
      [pMid.x - r * 0.38 - ox, pMid.y + r * 0.14 - oy * 0.6, r * 0.50],
      [pMid.x + r * 0.06, pMid.y + r * 0.30, r * 0.52],
      [pMid.x + r * 0.48, pMid.y + r * 0.02 + oy, r * 0.40],
      [pMid.x - r * 0.22 + ox * 0.5, pMid.y + r * 0.24, r * 0.44],
    ],
    foliageDeep,
  );

  // Lớp 2 (thân tán lá diệp lục dày dặn — 6 cụm lá tự nhiên)
  drawLobes(
    [
      [pMid.x - r * 0.30 + ox * 0.5, pMid.y - r * 0.06, r * 0.50],
      [pMid.x + r * 0.28 - ox * 0.4, pMid.y - r * 0.08 - oy, r * 0.46],
      [pTop.x + r * 0.22, pTop.y + r * 0.16, r * 0.44],
      [pMid.x + r * 0.02 + ox * 0.3, pMid.y + r * 0.04, r * 0.50],
      [pTop.x - r * 0.32, pTop.y + r * 0.20, r * 0.40],
      [pMid.x + r * 0.40, pMid.y + r * 0.08, r * 0.34],
    ],
    foliageMid,
  );

  // Lớp 3 (nhánh lá đón nắng ấm phía Tây-Bắc — cụm lá mờ không chói nhựa)
  drawLobes(
    [
      [pTop.x - r * 0.22 + ox * 0.3, pTop.y + r * 0.05, r * 0.40],
      [pTop.x + r * 0.14 - ox * 0.2, pTop.y + r * 0.00, r * 0.34],
      [pMid.x - r * 0.36, pMid.y - r * 0.14, r * 0.32],
      [pTop.x - r * 0.02, pTop.y + r * 0.16, r * 0.30],
    ],
    foliageSun,
  );

  // Lớp 4 (chùm ngọn lá non đón nắng rải rác tự nhiên trên đỉnh tán)
  drawLobes(
    [
      [pTop.x - r * 0.26, pTop.y - r * 0.04, r * 0.22],
      [pTop.x + r * 0.04, pTop.y - r * 0.10, r * 0.18],
      [pMid.x - r * 0.38, pMid.y - r * 0.12, r * 0.16],
      [pTop.x - r * 0.12, pTop.y + r * 0.08, r * 0.15],
    ],
    foliageTuft,
  );
}

/** Bụi cây cảnh cắt tỉa đa cụm lá mờ tự nhiên (không dùng radial gradient bóng nhựa -> nhẹ GPU & chân thực khi zoom!) */
function veBuiCanh3D(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  zBase: number,
  banKinh: number,
  proj: ThongSoChieu,
  palette: BangMauKienTruc,
  laLaDo = false,
) {
  const r = Math.max(1.5, banKinh * proj.scale);
  const pG = chieuDiem3D(x, y, zBase + 0.03, proj);
  const pT = chieuDiem3D(x, y, zBase + banKinh * 0.85, proj);
  const pSh = chieuDiem3D(x + banKinh * 0.44, y + banKinh * 0.36, zBase + 0.01, proj);

  ctx.beginPath();
  ctx.ellipse(pSh.x, pSh.y, r * 1.18, r * 0.62, -0.28, 0, Math.PI * 2);
  ctx.fillStyle = palette.isDark ? 'rgba(0, 0, 0, 0.26)' : 'rgba(16, 34, 18, 0.11)';
  ctx.fill();

  const colDeep = laLaDo
    ? palette.isDark ? '#3a131b' : '#451721'
    : palette.isDark ? '#123a23' : '#2a5624';
  const colMid = laLaDo
    ? palette.isDark ? '#5d212e' : '#6b2533'
    : palette.isDark ? '#21663d' : '#447d34';
  const colSun = laLaDo
    ? palette.isDark ? '#843646' : '#8c3949'
    : palette.isDark ? '#3b965f' : '#6aa64c';

  ctx.beginPath();
  ctx.arc(pG.x + r * 0.22, pG.y - r * 0.08, r * 0.62, 0, Math.PI * 2);
  ctx.arc(pG.x - r * 0.24, pG.y - r * 0.06, r * 0.58, 0, Math.PI * 2);
  ctx.arc(pT.x, pT.y + r * 0.18, r * 0.64, 0, Math.PI * 2);
  ctx.fillStyle = colDeep;
  ctx.fill();

  ctx.beginPath();
  ctx.arc(pT.x - r * 0.16, pT.y + r * 0.10, r * 0.54, 0, Math.PI * 2);
  ctx.arc(pT.x + r * 0.20, pT.y + r * 0.12, r * 0.46, 0, Math.PI * 2);
  ctx.fillStyle = colMid;
  ctx.fill();

  ctx.beginPath();
  ctx.arc(pT.x - r * 0.22, pT.y - r * 0.04, r * 0.32, 0, Math.PI * 2);
  ctx.arc(pT.x + r * 0.04, pT.y - r * 0.02, r * 0.24, 0, Math.PI * 2);
  ctx.fillStyle = colSun;
  ctx.fill();
}

/** Cây cọ cảnh nhiệt đới 3D (thân cong tự nhiên + 11 tàu lá cọ xòe 2 tầng có sống lá đón nắng) cho Đảo cọ trước Sảnh chính */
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
  const pMid = chieuDiem3D(x + 0.22 + sway * 0.4, y + 0.14, zBase + cao * 0.56, proj);
  const pTop = chieuDiem3D(x + 0.30 + sway, y + 0.16, zBase + cao, proj);
  const pSh = chieuDiem3D(x + cao * 0.56, y + cao * 0.48, zBase + 0.02, proj);
  const frondR = Math.max(4.0, cao * 0.50 * proj.scale);

  // Bóng đổ nắng mềm dưới mặt cỏ đảo cọ
  ctx.beginPath();
  ctx.ellipse(pSh.x, pSh.y, frondR * 0.94, frondR * 0.46, -0.35, 0, Math.PI * 2);
  ctx.fillStyle = palette.shadowAmbient;
  ctx.fill();

  // Thân cọ cao thanh mảnh có lớp vỏ sần + viền sáng nắng
  ctx.beginPath();
  ctx.moveTo(pG.x, pG.y);
  ctx.quadraticCurveTo(pMid.x, pMid.y, pTop.x, pTop.y);
  ctx.strokeStyle = palette.isDark ? '#6c5642' : '#806347';
  ctx.lineWidth = Math.max(1.6, frondR * 0.145);
  ctx.lineCap = 'round';
  ctx.stroke();

  // 11 tàu lá cọ bản lá thuôn cong 2 lớp (lá bóng dưới & lá đón nắng trên + sống lá mảnh)
  const fronds = 11;
  for (let i = 0; i < fronds; i++) {
    const a = (i / fronds) * Math.PI * 2 - 0.35 + sway * 0.3;
    const lenMul = i % 2 === 0 ? 1.08 : 0.86;
    const rF = frondR * lenMul;
    const fx = pTop.x + Math.cos(a) * rF;
    const fy = pTop.y + Math.sin(a) * rF * 0.60 + rF * 0.24;
    const cxCtrl = pTop.x + Math.cos(a) * rF * 0.56;
    const cyCtrl = pTop.y + Math.sin(a) * rF * 0.26 - rF * 0.30;
    const nx = -(fy - pTop.y);
    const ny = fx - pTop.x;
    const nLen = Math.max(0.001, Math.hypot(nx, ny));
    const halfW = Math.max(1.0, rF * 0.155);
    const wx = (nx / nLen) * halfW;
    const wy = (ny / nLen) * halfW;
    ctx.beginPath();
    ctx.moveTo(pTop.x, pTop.y);
    ctx.quadraticCurveTo(cxCtrl + wx, cyCtrl + wy, fx, fy);
    ctx.quadraticCurveTo(cxCtrl - wx * 0.55, cyCtrl - wy * 0.55, pTop.x, pTop.y);
    ctx.fillStyle =
      i % 3 === 0
        ? palette.isDark
          ? '#4ec283'
          : '#77bf58'
        : i % 2 === 0
          ? palette.isDark
            ? '#328f60'
            : '#529b45'
          : palette.isDark
            ? '#1d5b3e'
            : '#337234';
    ctx.fill();
  }
  // Búp cọ trung tâm
  ctx.beginPath();
  ctx.arc(pTop.x, pTop.y, Math.max(1.3, frondR * 0.13), 0, Math.PI * 2);
  ctx.fillStyle = palette.treeFoliageDark;
  ctx.fill();
}

/** Xe ô tô 3D tạo khối thực tế (4 bánh lốp-mâm, cản trước/sau, kính vát xiên, gương hông, đèn pha & đèn hậu) */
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
      chieuDiem3D(cx - 2.38, cy - 1.12, 0.08, proj),
      chieuDiem3D(cx + 2.38, cy - 1.12, 0.08, proj),
      chieuDiem3D(cx + 2.38, cy + 1.12, 0.08, proj),
      chieuDiem3D(cx - 2.38, cy + 1.12, 0.08, proj),
    ],
    palette.isDark ? 'rgba(0, 0, 0, 0.54)' : 'rgba(15, 23, 42, 0.26)',
  );
  // 4 bánh xe thực tế nhô gọn trong vòm bánh
  for (const wx of [cx - 1.42, cx + 1.42]) {
    for (const wy of [cy - 0.94, cy + 0.94]) {
      veHopXoay3D(ctx, wx, wy, 0.72, 0.22, 0.1, 0.62, 0, proj, palette, '#1e293b', '#0f172a');
      if (!laMatBang2D) {
        const rimPt = chieuDiem3D(wx, wy + (wy > cy ? 0.12 : -0.12), 0.36, proj);
        ctx.beginPath();
        ctx.arc(rimPt.x, rimPt.y, Math.max(1.2, proj.scale * 0.17), 0, Math.PI * 2);
        ctx.fillStyle = palette.isDark ? '#94a3b8' : '#cbd5e1';
        ctx.fill();
      }
    }
  }
  // Cản trước & cản sau + gầm
  veHopXoay3D(ctx, cx, cy, 4.58, 1.98, 0.24, 0.42, 0, proj, palette, '#334155', '#1e293b');
  // Thân vỏ xe sedan thon gọn
  veHopXoay3D(ctx, cx, cy, 4.46, 1.96, 0.38, 0.94, 0, proj, palette, bodyTop, bodySide, 'rgba(15,23,42,0.20)');

  // Khoang kính vát chéo 4 mặt theo dáng xe sedan thật
  const cabinShift = huongPhai ? -0.18 : 0.18;
  const cabX0 = cx + cabinShift - 1.22;
  const cabX1 = cx + cabinShift + 1.22;
  const cabTopX0 = cx + cabinShift - 0.86;
  const cabTopX1 = cx + cabinShift + 0.86;
  const cabY0 = cy - 0.84;
  const cabY1 = cy + 0.84;
  const cabTopY0 = cy - 0.72;
  const cabTopY1 = cy + 0.72;
  const glassFill = palette.isDark ? '#387594' : '#7cc3de';
  const glassShade = palette.isDark ? '#1e3a4c' : '#4a8ea8';
  const roofX0 = cabTopX0 + 0.04;
  const roofX1 = cabTopX1 - 0.04;

  const faces: Array<{ depth: number; pts: DiemChieu2D[]; fill: string }> = [
    {
      depth: (cabX0 - proj.worldCx) * proj.sinY + (cy - proj.worldCy) * proj.cosY,
      pts: [
        chieuDiem3D(cabX0, cabY0, 0.94, proj),
        chieuDiem3D(cabX0, cabY1, 0.94, proj),
        chieuDiem3D(cabTopX0, cabTopY1, 1.44, proj),
        chieuDiem3D(cabTopX0, cabTopY0, 1.44, proj),
      ],
      fill: glassShade,
    },
    {
      depth: (cabX1 - proj.worldCx) * proj.sinY + (cy - proj.worldCy) * proj.cosY,
      pts: [
        chieuDiem3D(cabX1, cabY0, 0.94, proj),
        chieuDiem3D(cabX1, cabY1, 0.94, proj),
        chieuDiem3D(cabTopX1, cabTopY1, 1.44, proj),
        chieuDiem3D(cabTopX1, cabTopY0, 1.44, proj),
      ],
      fill: glassFill,
    },
    {
      depth: (cx + cabinShift - proj.worldCx) * proj.sinY + (cabY0 - proj.worldCy) * proj.cosY,
      pts: [
        chieuDiem3D(cabX0, cabY0, 0.94, proj),
        chieuDiem3D(cabX1, cabY0, 0.94, proj),
        chieuDiem3D(cabTopX1, cabTopY0, 1.44, proj),
        chieuDiem3D(cabTopX0, cabTopY0, 1.44, proj),
      ],
      fill: glassShade,
    },
    {
      depth: (cx + cabinShift - proj.worldCx) * proj.sinY + (cabY1 - proj.worldCy) * proj.cosY,
      pts: [
        chieuDiem3D(cabX0, cabY1, 0.94, proj),
        chieuDiem3D(cabX1, cabY1, 0.94, proj),
        chieuDiem3D(cabTopX1, cabTopY1, 1.44, proj),
        chieuDiem3D(cabTopX0, cabTopY1, 1.44, proj),
      ],
      fill: glassFill,
    },
  ];
  faces.sort((a, b) => a.depth - b.depth);
  for (const f of faces) {
    veDaGiac2D(
      ctx,
      f.pts,
      f.fill,
      palette.isDark ? 'rgba(15, 23, 42, 0.65)' : 'rgba(51, 65, 85, 0.45)',
      0.6,
    );
  }
  // Nóc xe bo khớp đỉnh kính vát
  veHopXoay3D(ctx, cx + cabinShift, cy, roofX1 - roofX0, 1.46, 1.44, 1.52, 0, proj, palette, bodyTop, bodySide);

  if (!laMatBang2D) {
    const frontX = huongPhai ? cx + 2.26 : cx - 2.26;
    const backX = huongPhai ? cx - 2.26 : cx + 2.26;
    for (const wy of [cy - 0.64, cy + 0.64]) {
      const hPt = chieuDiem3D(frontX, wy, 0.68, proj);
      const tPt = chieuDiem3D(backX, wy, 0.68, proj);
      ctx.beginPath();
      ctx.arc(hPt.x, hPt.y, Math.max(1.0, proj.scale * 0.17), 0, Math.PI * 2);
      ctx.fillStyle = '#fef08a';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(tPt.x, tPt.y, Math.max(0.95, proj.scale * 0.15), 0, Math.PI * 2);
      ctx.fillStyle = '#ef4444';
      ctx.fill();
    }
    if (palette.isDark) {
      // Chùm đèn pha hình nón 3D nằm phẳng trực tiếp trên mặt đường (xuất phát đúng từ 2 mắt đèn, tắt mượt trong lòng đường)
      const dir = huongPhai ? 1 : -1;
      const trenDuongMatTien = cy > 70.2;
      const beamLen = trenDuongMatTien
        ? Math.min(4.6, huongPhai ? Math.max(0.6, 108.3 - frontX) : Math.max(0.6, frontX + 26.6))
        : 4.4;
      const farYMin = trenDuongMatTien ? Math.max(70.68, cy - 1.32) : cy - 1.32;
      const farYMax = trenDuongMatTien ? Math.min(75.72, cy + 1.32) : cy + 1.32;
      const pFL = chieuDiem3D(frontX, cy - 0.62, 0.14, proj);
      const pFR = chieuDiem3D(frontX, cy + 0.62, 0.14, proj);
      const pFarL = chieuDiem3D(frontX + dir * beamLen, farYMin, 0.10, proj);
      const pFarR = chieuDiem3D(frontX + dir * beamLen, farYMax, 0.10, proj);
      const pStart = chieuDiem3D(frontX, cy, 0.14, proj);
      const pEnd = chieuDiem3D(frontX + dir * beamLen, cy, 0.10, proj);
      const coneGrad = ctx.createLinearGradient(pStart.x, pStart.y, pEnd.x, pEnd.y);
      coneGrad.addColorStop(0, 'rgba(255, 248, 205, 0.34)');
      coneGrad.addColorStop(0.45, 'rgba(254, 240, 155, 0.14)');
      coneGrad.addColorStop(1, 'rgba(254, 240, 155, 0)');
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(pFL.x, pFL.y);
      ctx.lineTo(pFarL.x, pFarL.y);
      ctx.lineTo(pFarR.x, pFarR.y);
      ctx.lineTo(pFR.x, pFR.y);
      ctx.closePath();
      ctx.fillStyle = coneGrad;
      ctx.fill();

      // Vệt hắt đèn hậu đỏ cực dịu trên mặt nhựa phía sau xe
      const tailLen = trenDuongMatTien
        ? Math.min(1.45, huongPhai ? Math.max(0.3, backX + 26.6) : Math.max(0.3, 108.3 - backX))
        : 1.45;
      const pBL = chieuDiem3D(backX, cy - 0.58, 0.12, proj);
      const pBR = chieuDiem3D(backX, cy + 0.58, 0.12, proj);
      const pTailL = chieuDiem3D(backX - dir * tailLen, Math.max(70.68, cy - 0.82), 0.10, proj);
      const pTailR = chieuDiem3D(backX - dir * tailLen, Math.min(75.72, cy + 0.82), 0.10, proj);
      const pBStart = chieuDiem3D(backX, cy, 0.12, proj);
      const pBEnd = chieuDiem3D(backX - dir * tailLen, cy, 0.10, proj);
      const tailGrad = ctx.createLinearGradient(pBStart.x, pBStart.y, pBEnd.x, pBEnd.y);
      tailGrad.addColorStop(0, 'rgba(239, 68, 68, 0.24)');
      tailGrad.addColorStop(1, 'rgba(239, 68, 68, 0)');
      ctx.beginPath();
      ctx.moveTo(pBL.x, pBL.y);
      ctx.lineTo(pTailL.x, pTailL.y);
      ctx.lineTo(pTailR.x, pTailR.y);
      ctx.lineTo(pBR.x, pBR.y);
      ctx.closePath();
      ctx.fillStyle = tailGrad;
      ctx.fill();
      ctx.restore();
    }
  }
}

/** Xe cứu thương 3D chân thực (4 bánh lốp-mâm, đầu ca-pô & kính lái vát nghiêng, cản trước/sau, dải đỏ cấp cứu, thanh đèn ưu tiên mỏng, chữ thập đỏ nóc xe) */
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
      chieuDiem3D(cx - 1.32, cy - 2.82, 0.1, proj),
      chieuDiem3D(cx + 1.32, cy - 2.82, 0.1, proj),
      chieuDiem3D(cx + 1.32, cy + 2.82, 0.1, proj),
      chieuDiem3D(cx - 1.32, cy + 2.82, 0.1, proj),
    ],
    palette.isDark ? 'rgba(0, 0, 0, 0.56)' : 'rgba(15, 23, 42, 0.28)',
  );

  // 4 bánh xe thực tế nhô gọn trong hốc bánh (lốp tối + mâm bạc)
  for (const wy of [cy - 1.65, cy + 1.65]) {
    for (const wx of [cx - 1.06, cx + 1.06]) {
      veHopXoay3D(ctx, wx, wy, 0.24, 0.78, 0.1, 0.68, 0, proj, palette, '#1e293b', '#0f172a');
      if (!laMatBang2D) {
        const rimPt = chieuDiem3D(wx + (wx > cx ? 0.13 : -0.13), wy, 0.39, proj);
        ctx.beginPath();
        ctx.arc(rimPt.x, rimPt.y, Math.max(1.3, proj.scale * 0.19), 0, Math.PI * 2);
        ctx.fillStyle = palette.isDark ? '#94a3b8' : '#cbd5e1';
        ctx.fill();
      }
    }
  }

  // Cản trước/sau & bệ gầm tối màu
  veHopXoay3D(ctx, cx, cy, 2.28, 5.36, 0.22, 0.42, 0, proj, palette, '#334155', '#1e293b');
  // Thân dưới trắng tinh (khoang sau + phần đầu ca-pô)
  veHopXoay3D(ctx, cx, cy + 0.08, 2.24, 5.18, 0.38, 0.98, 0, proj, palette, '#ffffff', '#dde6e3', '#94a3b8');
  // Đầu ca-pô vát thấp phần mũi xe phía Bắc
  veHopXoay3D(ctx, cx, cy - 2.15, 2.12, 0.84, 0.98, 1.18, 0, proj, palette, '#f8fafc', '#d8e2df', '#94a3b8');
  // Dải sọc đỏ cấp cứu liền khối chạy quanh thân xe
  veHopXoay3D(ctx, cx, cy + 0.24, 2.27, 4.86, 0.98, 1.24, 0, proj, palette, '#ef4444', '#dc2626');
  // Khoang bệnh nhân phía sau (cao 1.24..1.98m, trắng sáng)
  veHopXoay3D(ctx, cx, cy + 0.78, 2.24, 3.68, 1.24, 1.98, 0, proj, palette, '#ffffff', '#e4ece9', '#cbd5e1');

  // Khoang cabin lái phía trước: kính lái vát nghiêng thực tế nối từ đầu ca-pô lên nóc khoang bệnh nhân!
  const cabTopY = cy - 1.06;
  const cabBotY = cy - 1.72;
  const glassFront = palette.isDark ? '#387594' : '#7ec5df';
  const glassSide = palette.isDark ? '#1e3a4c' : '#4a8ea8';
  // Nóc cabin nhỏ khớp vách trên
  veHopXoay3D(ctx, cx, cy - 1.18, 2.02, 0.72, 1.84, 1.92, 0, proj, palette, '#ffffff', '#dde6e3', '#cbd5e1');
  // Kính chắn gió vát nghiêng phía Bắc + 2 mặt kính cửa hông cabin
  const glassSides: Array<{ depth: number; pts: ReturnType<typeof chieuDiem3D>[]; fill: string }> = [
    {
      depth: (cx - proj.worldCx) * proj.sinY + (cabBotY - proj.worldCy) * proj.cosY,
      pts: [
        chieuDiem3D(cx - 1.06, cabBotY, 1.18, proj),
        chieuDiem3D(cx + 1.06, cabBotY, 1.18, proj),
        chieuDiem3D(cx + 0.98, cabTopY - 0.34, 1.84, proj),
        chieuDiem3D(cx - 0.98, cabTopY - 0.34, 1.84, proj),
      ],
      fill: glassFront,
    },
    {
      depth: (cx - 1.08 - proj.worldCx) * proj.sinY + (cy - 1.4 - proj.worldCy) * proj.cosY,
      pts: [
        chieuDiem3D(cx - 1.08, cabBotY, 1.18, proj),
        chieuDiem3D(cx - 1.08, cy - 1.02, 1.18, proj),
        chieuDiem3D(cx - 0.98, cy - 1.02, 1.84, proj),
        chieuDiem3D(cx - 0.98, cabTopY - 0.34, 1.84, proj),
      ],
      fill: glassSide,
    },
    {
      depth: (cx + 1.08 - proj.worldCx) * proj.sinY + (cy - 1.4 - proj.worldCy) * proj.cosY,
      pts: [
        chieuDiem3D(cx + 1.08, cabBotY, 1.18, proj),
        chieuDiem3D(cx + 1.08, cy - 1.02, 1.18, proj),
        chieuDiem3D(cx + 0.98, cy - 1.02, 1.84, proj),
        chieuDiem3D(cx + 0.98, cabTopY - 0.34, 1.84, proj),
      ],
      fill: glassSide,
    },
  ];
  glassSides.sort((a, b) => a.depth - b.depth);
  for (const gs of glassSides) {
    veDaGiac2D(ctx, gs.pts, gs.fill, palette.isDark ? 'rgba(15,23,42,0.75)' : 'rgba(51,65,85,0.48)', 0.65);
  }

  // Ô kính cửa sổ nhỏ bên hông khoang bệnh nhân + khe cửa hậu phía sau
  if (!laMatBang2D) {
    for (const sideX of [cx - 1.13, cx + 1.13]) {
      veDaGiac2D(
        ctx,
        [
          chieuDiem3D(sideX, cy - 0.25, 1.38, proj),
          chieuDiem3D(sideX, cy + 0.95, 1.38, proj),
          chieuDiem3D(sideX, cy + 0.95, 1.76, proj),
          chieuDiem3D(sideX, cy - 0.25, 1.76, proj),
        ],
        glassSide,
        'rgba(15, 23, 42, 0.35)',
        0.5,
      );
    }
    // Khe cửa hậu phía sau (cy + 2.62) & đèn hậu
    const rA = chieuDiem3D(cx, cy + 2.63, 0.44, proj);
    const rB = chieuDiem3D(cx, cy + 2.63, 1.9, proj);
    ctx.beginPath();
    ctx.moveTo(rA.x, rA.y);
    ctx.lineTo(rB.x, rB.y);
    ctx.strokeStyle = 'rgba(100, 116, 139, 0.55)';
    ctx.lineWidth = 0.7;
    ctx.stroke();

    for (const lx of [cx - 0.78, cx + 0.78]) {
      const tlPt = chieuDiem3D(lx, cy + 2.65, 0.72, proj);
      ctx.beginPath();
      ctx.arc(tlPt.x, tlPt.y, Math.max(1.0, proj.scale * 0.16), 0, Math.PI * 2);
      ctx.fillStyle = '#ef4444';
      ctx.fill();
      const hlPt = chieuDiem3D(lx, cy - 2.58, 0.72, proj);
      ctx.beginPath();
      ctx.arc(hlPt.x, hlPt.y, Math.max(1.05, proj.scale * 0.18), 0, Math.PI * 2);
      ctx.fillStyle = '#fef08a';
      ctx.fill();
    }
  }

  // Chữ thập đỏ sắc nét trên nóc khoang cứu thương
  veHopXoay3D(ctx, cx, cy + 0.78, 1.38, 0.42, 1.99, 2.06, 0, proj, palette, '#ef4444', '#b91c1c');
  veHopXoay3D(ctx, cx, cy + 0.78, 0.42, 1.38, 1.99, 2.06, 0, proj, palette, '#ef4444', '#b91c1c');

  // Thanh đèn ưu tiên mỏng thanh thoát (đế bạc ở giữa + 2 chóa đỏ/xanh) trên nóc cabin
  const flashPhase = Math.sin(animTime * 7.2);
  const redBright = flashPhase >= 0;
  veHopXoay3D(ctx, cx, cy - 1.2, 1.24, 0.24, 1.92, 2.04, 0, proj, palette, '#e2e8f0', '#94a3b8');
  veHopXoay3D(ctx, cx - 0.36, cy - 1.2, 0.42, 0.24, 1.93, 2.07, 0, proj, palette, redBright ? '#ff4d4f' : '#dc2626', '#991b1b');
  veHopXoay3D(ctx, cx + 0.36, cy - 1.2, 0.42, 0.24, 1.93, 2.07, 0, proj, palette, !redBright ? '#60a5fa' : '#2563eb', '#1d4ed8');

  if (!laMatBang2D) {
    // Quầng đèn ưu tiên cực dịu (tăng nhẹ khi đang chạy trình diễn hoặc chế độ Tối)
    if (palette.isDark || animTime > 0) {
      const beaconPt = chieuDiem3D(redBright ? cx - 0.36 : cx + 0.36, cy - 1.2, 2.12, proj);
      const br = Math.max(6, 2.1 * proj.scale);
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
    // Chùm đèn pha phía trước nằm phẳng trên mặt đường (xuất phát từ 2 chóa đèn mũi xe cứu thương)
    if (palette.isDark) {
      const pFL = chieuDiem3D(cx - 0.65, cy - 2.65, 0.14, proj);
      const pFR = chieuDiem3D(cx + 0.65, cy - 2.65, 0.14, proj);
      const pFarL = chieuDiem3D(cx - 1.45, cy - 6.8, 0.10, proj);
      const pFarR = chieuDiem3D(cx + 1.45, cy - 6.8, 0.10, proj);
      const pStart = chieuDiem3D(cx, cy - 2.65, 0.14, proj);
      const pEnd = chieuDiem3D(cx, cy - 6.8, 0.10, proj);
      const hg = ctx.createLinearGradient(pStart.x, pStart.y, pEnd.x, pEnd.y);
      hg.addColorStop(0, 'rgba(255, 248, 205, 0.36)');
      hg.addColorStop(0.5, 'rgba(254, 240, 155, 0.14)');
      hg.addColorStop(1, 'rgba(254, 240, 155, 0)');
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(pFL.x, pFL.y);
      ctx.lineTo(pFarL.x, pFarL.y);
      ctx.lineTo(pFarR.x, pFarR.y);
      ctx.lineTo(pFR.x, pFR.y);
      ctx.closePath();
      ctx.fillStyle = hg;
      ctx.fill();
      ctx.restore();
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

  // Bóng chân tường AO mềm nằm sát sàn (luôn vẽ đồng nhất kể cả khi xoay -> 0 nháy hình!)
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
    topStroke: palette.isDark ? 'rgba(255,255,255,0.16)' : 'rgba(15,28,32,0.14)',
    topStrokeWidth: 0.55,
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
      const vx = -uy;
      const vy = ux;
      // Khung chân giường kim loại hõm + nệm trắng + đầu/chân giường + gối + nếp ga trắng + chăn xanh y tế + thanh chắn inox
      veHopXoay3D(ctx, cx, cy, item.w * 0.88, item.h * 0.84, zBase + 0.08, zBase + 0.34, goc, proj, palette, '#475569', '#334155', undefined, true);
      veHopXoay3D(ctx, cx, cy, item.w, item.h, zBase + 0.34, zBase + 0.66, goc, proj, palette, palette.bedSheet, palette.slabSideMid, palette.wallCapInt);
      veHopXoay3D(ctx, cx - ux * item.w * 0.46, cy - uy * item.w * 0.46, 0.14, item.h * 0.96, zBase + 0.10, zBase + 0.98, goc, proj, palette, palette.wallFaceSun, palette.slabSideDark);
      veHopXoay3D(ctx, cx + ux * item.w * 0.46, cy + uy * item.w * 0.46, 0.10, item.h * 0.92, zBase + 0.10, zBase + 0.78, goc, proj, palette, palette.wallFaceMid, palette.slabSideDark);
      veHopXoay3D(ctx, cx - ux * item.w * 0.28, cy - uy * item.w * 0.28, item.w * 0.22, item.h * 0.68, zBase + 0.66, zBase + 0.82, goc, proj, palette, palette.bedPillow, palette.slabSideMid);
      // Nếp gấp ga trải giường trắng tinh tế giữa gối và chăn xanh
      veHopXoay3D(ctx, cx - ux * item.w * 0.11, cy - uy * item.w * 0.11, item.w * 0.08, item.h * 0.90, zBase + 0.66, zBase + 0.81, goc, proj, palette, '#ffffff', palette.slabSideLight);
      veHopXoay3D(ctx, cx + ux * item.w * 0.17, cy + uy * item.w * 0.17, item.w * 0.54, item.h * 0.88, zBase + 0.66, zBase + 0.80, goc, proj, palette, palette.bedBlanket, palette.counterFront);
      if (proj.scale >= 4.2) {
        for (const s of [-1, 1]) {
          veHopXoay3D(
            ctx,
            cx - ux * item.w * 0.05 + vx * s * (item.h * 0.46),
            cy - uy * item.w * 0.05 + vy * s * (item.h * 0.46),
            item.w * 0.48,
            0.065,
            zBase + 0.64,
            zBase + 0.86,
            goc,
            proj,
            palette,
            palette.isDark ? '#cbd5e1' : '#94a3b8',
            '#64748b',
          );
        }
      }
      return;
    }

    case 'quay-le-tan': {
      const rad = (goc * Math.PI) / 180;
      const ux = Math.cos(rad);
      const uy = Math.sin(rad);
      // Chân hõm tối + thân quầy xanh y tế + khe sáng LED hõm + mặt đá thạch anh nhô mép
      veHopXoay3D(ctx, cx, cy, item.w * 0.94, item.h * 0.78, zBase, zBase + 0.14, goc, proj, palette, '#1e293b', '#0f172a', undefined, true);
      veHopXoay3D(ctx, cx, cy, item.w, item.h, zBase + 0.14, zBase + 1.08, goc, proj, palette, palette.counterFront, palette.counterFront);
      veHopXoay3D(
        ctx,
        cx,
        cy,
        item.w * 0.98,
        item.h * 1.04,
        zBase + 1.08,
        zBase + 1.13,
        goc,
        proj,
        palette,
        palette.isDark ? '#6ee7b7' : '#d1fae5',
        palette.isDark ? '#34d399' : '#a7f3d0',
      );
      veHopXoay3D(ctx, cx, cy, item.w + 0.16, item.h + 0.16, zBase + 1.13, zBase + 1.26, goc, proj, palette, palette.counterTop, palette.slabSideMid, palette.slabRimLight);
      if (item.w >= 4.0) {
        const screens = item.w >= 7.5 ? [-0.26, 0.26] : [0];
        for (const t of screens) {
          veHopXoay3D(ctx, cx + ux * item.w * t, cy + uy * item.w * t, 0.82, 0.10, zBase + 1.26, zBase + 1.80, goc, proj, palette, '#0f172a', '#1e293b', palette.primary);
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
      // Chân trụ đôi hiện đại + mặt bàn gỗ vát + ghế họp có mặt nệm & tựa lưng rõ ràng
      veHopXoay3D(ctx, cx - item.w * 0.26, cy, 0.34, item.h * 0.56, zBase, zBase + 0.82, goc, proj, palette, '#334155', '#1e293b', undefined, true);
      veHopXoay3D(ctx, cx + item.w * 0.26, cy, 0.34, item.h * 0.56, zBase, zBase + 0.82, goc, proj, palette, '#334155', '#1e293b');
      veHopXoay3D(ctx, cx, cy, item.w, item.h, zBase + 0.82, zBase + 0.92, goc, proj, palette, palette.woodTop, palette.woodSide, palette.slabRimLight);
      const chairs = Math.max(2, Math.min(4, Math.floor(item.w / 2.0)));
      for (let i = 0; i < chairs; i++) {
        const t = (i + 0.5) / chairs;
        const chx = item.x + item.w * t;
        for (const side of [-1, 1]) {
          const chy = side < 0 ? item.y - 0.52 : item.y + item.h + 0.52;
          veHopXoay3D(ctx, chx, chy, 0.72, 0.58, zBase + 0.38, zBase + 0.48, goc, proj, palette, palette.chairFill, palette.rackSide);
          veHopXoay3D(ctx, chx, chy + side * 0.24, 0.70, 0.12, zBase + 0.48, zBase + 0.92, goc, proj, palette, palette.chairFill, '#1e293b');
        }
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
      // Bàn ăn Căn tin / Nhà hàng Tầng 9 chân trụ + mặt gỗ + 4 ghế có tựa lưng rõ ràng
      veHopXoay3D(ctx, cx, cy, 0.26, 0.26, zBase, zBase + 0.74, goc, proj, palette, '#475569', '#1e293b', undefined, true);
      veHopXoay3D(ctx, cx, cy, item.w * 0.58, item.h * 0.58, zBase + 0.74, zBase + 0.82, goc, proj, palette, palette.woodTop, palette.woodSide, palette.slabRimLight);
      for (const [ox, oy, bx, by] of [
        [0, -item.h * 0.42, 0, -0.22],
        [0, item.h * 0.42, 0, 0.22],
        [-item.w * 0.42, 0, -0.22, 0],
        [item.w * 0.42, 0, 0.22, 0],
      ]) {
        veHopXoay3D(ctx, cx + ox, cy + oy, 0.58, 0.58, zBase + 0.36, zBase + 0.46, goc, proj, palette, palette.chairFill, palette.rackSide);
        veHopXoay3D(
          ctx,
          cx + ox + bx,
          cy + oy + by,
          bx === 0 ? 0.56 : 0.12,
          by === 0 ? 0.56 : 0.12,
          zBase + 0.46,
          zBase + 0.86,
          goc,
          proj,
          palette,
          palette.chairFill,
          '#1e293b',
        );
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

    case 'ghe-cho': {
      // Băng ghế chờ bệnh viện chuẩn: dầm chân inox + các khoang ghế riêng có tựa lưng
      const horiz = item.w >= item.h;
      const span = horiz ? item.w : item.h;
      const seatD = horiz ? item.h : item.w;
      const seats = Math.max(2, Math.min(6, Math.round(span / 1.1)));
      const seatW = (span - 0.2) / seats;
      const r = ((horiz ? goc : goc + 90) * Math.PI) / 180;
      const ux = Math.cos(r);
      const uy = Math.sin(r);
      const vx = -uy;
      const vy = ux;
      veHopXoay3D(ctx, cx, cy, span * 0.94, seatD * 0.3, zBase, zBase + 0.34, horiz ? goc : goc + 90, proj, palette, '#94a3b8', '#475569', undefined, true);
      const seatTop = palette.isDark ? '#3a4a5a' : '#cfdbe0';
      const seatSide = palette.isDark ? '#24303c' : '#94a8b0';
      const backTop = palette.isDark ? '#4a5c6e' : '#b8c8cf';
      for (let i = 0; i < seats; i++) {
        const off = -span * 0.5 + 0.1 + (i + 0.5) * seatW;
        const sx = cx + ux * off;
        const sy = cy + uy * off;
        veHopXoay3D(ctx, sx, sy, seatW * 0.84, seatD * 0.76, zBase + 0.34, zBase + 0.48, horiz ? goc : goc + 90, proj, palette, seatTop, seatSide);
        veHopXoay3D(ctx, sx - vx * seatD * 0.3, sy - vy * seatD * 0.3, seatW * 0.82, 0.16, zBase + 0.48, zBase + 0.86, horiz ? goc : goc + 90, proj, palette, backTop, seatSide);
      }
      return;
    }

    case 'ghe-hoi-truong': {
      // Dãy ghế khán phòng Hội trường Tầng 9 chia 2 cánh trái/phải chừa lối đi trung tâm chuẩn tang-9.webp (bỏ thanh tím chói!)
      const aisleW = Math.min(1.6, item.w * 0.16);
      const wingW = (item.w - aisleW) * 0.5;
      const seatTop = palette.isDark ? '#6e2b3a' : '#8b3a4b';
      const seatSide = palette.isDark ? '#421923' : '#5e2330';
      const backTop = palette.isDark ? '#823546' : '#a1485a';
      for (const side of [-1, 1]) {
        const wx = cx + side * (aisleW * 0.5 + wingW * 0.5);
        const seats = Math.max(3, Math.min(6, Math.round(wingW / 0.92)));
        const sw = wingW / seats;
        for (let i = 0; i < seats; i++) {
          const sx = wx - wingW * 0.5 + (i + 0.5) * sw;
          veHopXoay3D(ctx, sx, cy, sw * 0.84, item.h * 0.68, zBase + 0.04, zBase + 0.54, goc, proj, palette, seatTop, seatSide, undefined, i === 0);
          veHopXoay3D(ctx, sx, cy - item.h * 0.28, sw * 0.82, 0.22, zBase + 0.54, zBase + 0.98, goc, proj, palette, backTop, seatSide);
        }
      }
      return;
    }

    case 'san-khau': {
      // Sân khấu gỗ Hội trường Tầng 9 kèm bậc lên 2 bên & bục phát biểu trung tâm
      veHopXoay3D(ctx, cx, cy, item.w, item.h, zBase, zBase + 0.72, goc, proj, palette, palette.woodTop, palette.woodSide, palette.slabRimLight, true);
      // Bậc lên sân khấu 2 cánh (khớp tang-9.webp)
      veHopXoay3D(ctx, item.x + 1.0, item.y - 0.35, 1.8, 0.65, zBase, zBase + 0.36, goc, proj, palette, palette.woodTop, palette.woodSide);
      veHopXoay3D(ctx, item.x + item.w - 1.0, item.y - 0.35, 1.8, 0.65, zBase, zBase + 0.36, goc, proj, palette, palette.woodTop, palette.woodSide);
      // Bục phát biểu nhỏ trên sân khấu
      veHopXoay3D(ctx, cx, cy - item.h * 0.18, 1.1, 0.7, zBase + 0.72, zBase + 1.65, goc, proj, palette, palette.woodSide, '#5c422c');
      return;
    }

    case 'gian-hoa': {
      // Giàn Pergola kiến trúc kèm 4 trụ đứng, dầm biên & thanh lam gỗ đổ bóng mềm trên cỏ
      const slats = Math.max(5, Math.floor(item.w / 2.6));
      const hPerg = 2.25;
      // 2 hàng trụ đỡ biên Bắc/Nam
      const postCount = Math.max(2, Math.min(5, Math.round(item.w / 7.5) + 1));
      for (let pi = 0; pi < postCount; pi++) {
        const px = item.x + (item.w * pi) / (postCount - 1);
        veHopXoay3D(ctx, px, item.y, 0.32, 0.32, zBase, zBase + hPerg, 0, proj, palette, palette.woodSide, '#5c422c');
        veHopXoay3D(ctx, px, item.y + item.h, 0.32, 0.32, zBase, zBase + hPerg, 0, proj, palette, palette.woodSide, '#5c422c');
      }
      // 2 thanh dầm dọc Bắc/Nam
      veHopXoay3D(ctx, cx, item.y, item.w + 0.3, 0.28, zBase + hPerg - 0.2, zBase + hPerg + 0.04, 0, proj, palette, palette.woodTop, palette.woodSide);
      veHopXoay3D(ctx, cx, item.y + item.h, item.w + 0.3, 0.28, zBase + hPerg - 0.2, zBase + hPerg + 0.04, 0, proj, palette, palette.woodTop, palette.woodSide);
      for (let i = 0; i <= slats; i++) {
        const sx = item.x + (item.w * i) / slats;
        const sh1 = chieuDiem3D(sx + 0.8, item.y + 0.9, zBase + 0.05, proj);
        const sh2 = chieuDiem3D(sx + 0.8, item.y + item.h + 0.9, zBase + 0.05, proj);
        ctx.beginPath();
        ctx.moveTo(sh1.x, sh1.y);
        ctx.lineTo(sh2.x, sh2.y);
        ctx.strokeStyle = palette.shadowAmbient;
        ctx.lineWidth = Math.max(0.95, proj.scale * 0.16);
        ctx.stroke();

        const p1 = chieuDiem3D(sx, item.y - 0.15, zBase + hPerg + 0.06, proj);
        const p2 = chieuDiem3D(sx, item.y + item.h + 0.15, zBase + hPerg + 0.06, proj);
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.strokeStyle = palette.woodTop;
        ctx.lineWidth = Math.max(1.25, proj.scale * 0.20);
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
      // Dấu chéo ký hiệu giếng thang máy CAD trên mặt cắt đỉnh (giúp nhận diện ngay thang máy cả 2D lẫn 3D)
      const swHalf = Math.max(0.25, (s.w - 0.55) * 0.5);
      const shHalf = Math.max(0.25, (cellH - 0.55) * 0.5);
      const mcx = s.x + s.w * 0.5;
      const xA = chieuDiem3D(mcx - swHalf, cy - shHalf, zBase + 2.38, proj);
      const xB = chieuDiem3D(mcx + swHalf, cy + shHalf, zBase + 2.38, proj);
      const xC = chieuDiem3D(mcx + swHalf, cy - shHalf, zBase + 2.38, proj);
      const xD = chieuDiem3D(mcx - swHalf, cy + shHalf, zBase + 2.38, proj);
      ctx.beginPath();
      ctx.moveTo(xA.x, xA.y);
      ctx.lineTo(xB.x, xB.y);
      ctx.moveTo(xC.x, xC.y);
      ctx.lineTo(xD.x, xD.y);
      ctx.strokeStyle = palette.isDark ? 'rgba(203, 213, 225, 0.34)' : 'rgba(226, 232, 240, 0.44)';
      ctx.lineWidth = 0.7;
      ctx.stroke();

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
  /** Giữ tham số tương thích gọi hàm; toàn bộ Cấp 1 luôn giữ trọn chi tiết kiến trúc để không nháy LOD khi xoay/zoom */
  dangChuyenDong?: boolean;
}): KetQuaVeToaNha {
  return _veToaNha10Tang3D(params);
}

function _veToaNha10Tang3D(params: {
  ctx: CanvasRenderingContext2D;
  width: number;
  canvasWidth?: number;
  height: number;
  isDark: boolean;
  camera: CameraKienTruc3D;
  explodeT: number;
  danhSachTang: TangRenderInput[];
  tangChonThuTu: number | null;
  tangHoverThuTu: number | null;
  tangNoiBatThuTu?: ReadonlySet<number>;
  maKhoaLocSet?: ReadonlySet<string>;
  tenKhoaTheoMa?: ReadonlyMap<string, string>;
  khuNgoaiHoverMa?: string | null;
  animTime?: number;
  tangHoverAlpha?: number;
  dangChuyenDong?: boolean;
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
          ctx.font = '500 10.5px Roboto, -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif';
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
          ctx.font = '500 10px Roboto, -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif';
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
          ctx.fillStyle = docMauChuToken3D(isDark).primary;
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
        ctx.font = '500 10.5px Roboto, -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif';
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
          ctx.fillStyle = docMauChuToken3D(isDark).textPrimary;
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

  // Hồ nước cảnh quan phía Tây (bờ cỏ tự nhiên bo mềm thay cho hình chữ nhật cứng, có viền nước nông & gợn sáng nắng)
  {
    const pondBankPts: Diem2D[] = [
      [-24.2, 4.4],
      [-13.0, 3.8],
      [-10.8, 9.5],
      [-11.0, 27.6],
      [-13.4, 31.6],
      [-23.6, 31.4],
      [-26.2, 26.2],
      [-26.0, 9.8],
    ];
    const pondWaterPts: Diem2D[] = [
      [-23.1, 6.2],
      [-14.1, 5.7],
      [-12.2, 10.6],
      [-12.4, 26.2],
      [-14.6, 29.6],
      [-22.5, 29.4],
      [-24.7, 24.8],
      [-24.6, 10.8],
    ];
    veDaGiac2D(
      ctx,
      pondBankPts.map(([x, y]) => chieuDiem3D(x, y, 0.06, proj)),
      isDark ? '#1a362b' : '#588a45',
      isDark ? 'rgba(94, 150, 128, 0.28)' : 'rgba(66, 106, 52, 0.36)',
      0.75,
    );
    const wp0 = chieuDiem3D(-24.8, 5.8, 0.08, proj);
    const wp2 = chieuDiem3D(-12.2, 29.6, 0.08, proj);
    const waterGrad = ctx.createLinearGradient(wp0.x, wp0.y, wp2.x, wp2.y);
    if (isDark) {
      waterGrad.addColorStop(0, '#133a44');
      waterGrad.addColorStop(0.55, '#194954');
      waterGrad.addColorStop(1, '#0d262f');
    } else {
      waterGrad.addColorStop(0, '#6a9894');
      waterGrad.addColorStop(0.5, '#54827e');
      waterGrad.addColorStop(1, '#3f6965');
    }
    veDaGiac2D(
      ctx,
      pondWaterPts.map(([x, y]) => chieuDiem3D(x, y, 0.08, proj)),
      waterGrad,
      isDark ? 'rgba(125, 211, 252, 0.16)' : 'rgba(218, 236, 224, 0.42)',
      0.8,
    );
    // Gợn sóng phản chiếu trời cực mảnh lướt nhẹ trên mặt hồ
    const waveShift = Math.sin(animTime * 1.1) * 0.55;
    veDaGiac2D(
      ctx,
      [
        chieuDiem3D(-22.4 + waveShift, 9.4, 0.1, proj),
        chieuDiem3D(-16.8 + waveShift, 9.4, 0.1, proj),
        chieuDiem3D(-14.0 + waveShift, 19.5, 0.1, proj),
        chieuDiem3D(-19.6 + waveShift, 19.5, 0.1, proj),
      ],
      isDark ? 'rgba(125, 211, 252, 0.10)' : 'rgba(255, 255, 255, 0.22)',
    );
    ctx.beginPath();
    for (let wy = 9.0; wy <= 26.2; wy += 4.3) {
      const sw = Math.sin(animTime * 1.5 + wy * 0.6) * 0.6;
      const rA = chieuDiem3D(-22.2 + sw, wy, 0.11, proj);
      const rB = chieuDiem3D(-15.5 + sw, wy, 0.11, proj);
      ctx.moveTo(rA.x, rA.y);
      ctx.lineTo(rB.x, rB.y);
    }
    ctx.strokeStyle = isDark ? 'rgba(186, 230, 253, 0.14)' : 'rgba(255, 255, 255, 0.28)';
    ctx.lineWidth = 0.65;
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

  // Sân đón bệnh & quảng trường đường cong nhựa đường vào Sảnh chính (tương phản nhựa đường tối + vỉa hè lát gạch cam + bùng binh cọ y ảnh flycam!)
  {
    const plA = chieuDiem3D(61.0, 27.8, 0.07, proj);
    const plB = chieuDiem3D(107.8, 70.6, 0.07, proj);
    const plazaGrad = ctx.createLinearGradient(plA.x, plA.y, plB.x, plB.y);
    if (isDark) {
      plazaGrad.addColorStop(0, '#222d38');
      plazaGrad.addColorStop(1, '#19232c');
    } else {
      plazaGrad.addColorStop(0, '#7c8891');
      plazaGrad.addColorStop(0.55, '#727e87');
      plazaGrad.addColorStop(1, '#68747d');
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
    // Dải lát gạch đỏ cam uốn cong quanh góc vườn Đông-Nam & bó vỉa sảnh đón
    veDaGiac2D(
      ctx,
      [
        chieuDiem3D(99.8, 56.2, 0.085, proj),
        chieuDiem3D(107.8, 56.2, 0.085, proj),
        chieuDiem3D(107.8, 68.8, 0.085, proj),
        chieuDiem3D(97.8, 68.8, 0.085, proj),
        chieuDiem3D(96.6, 62.6, 0.085, proj),
      ],
      isDark ? '#4a322e' : '#de9f84',
      isDark ? 'rgba(226, 174, 152, 0.24)' : 'rgba(154, 92, 68, 0.34)',
      0.7,
    );
    // Bồn cỏ công viên góc Đông-Nam (nằm trên dải lát gạch đỏ cam)
    veDaGiac2D(
      ctx,
      [
        chieuDiem3D(100.6, 58.2, 0.095, proj),
        chieuDiem3D(107.2, 58.2, 0.095, proj),
        chieuDiem3D(107.2, 67.8, 0.095, proj),
        chieuDiem3D(99.2, 67.8, 0.095, proj),
      ],
      isDark ? '#1c4d32' : '#589742',
      palette.lawnBorder,
      0.7,
    );
    // Vạch chỉ dẫn làn đường cong trắng mảnh dẫn xe ôm quanh bùng binh sảnh chính
    ctx.save();
    ctx.setLineDash([4, 5]);
    ctx.beginPath();
    const lanePts: Diem2D[] = [
      [88.6, 69.8],
      [87.4, 62.0],
      [83.6, 56.6],
      [84.6, 48.2],
      [90.8, 44.2],
      [99.4, 44.6],
      [103.6, 50.8],
    ];
    const lp0 = chieuDiem3D(lanePts[0][0], lanePts[0][1], 0.09, proj);
    ctx.moveTo(lp0.x, lp0.y);
    for (let li = 1; li < lanePts.length; li++) {
      const lp = chieuDiem3D(lanePts[li][0], lanePts[li][1], 0.09, proj);
      ctx.lineTo(lp.x, lp.y);
    }
    ctx.strokeStyle = isDark ? 'rgba(226, 232, 240, 0.24)' : 'rgba(255, 255, 255, 0.62)';
    ctx.lineWidth = 0.9;
    ctx.stroke();
    ctx.restore();
  }
  // Đảo bùng binh tiểu cảnh cọ + bó vỉa lát gạch cam sáng + đài phun nước xanh ngọc ngay trước Sảnh chính Đông-Nam!
  {
    const segs = 28;
    const curbOuterPts: Diem2D[] = [];
    const islandPts: Diem2D[] = [];
    const poolPts: Diem2D[] = [];
    const innerRingPts: Diem2D[] = [];
    for (let k = 0; k < segs; k++) {
      const a = (k / segs) * Math.PI * 2;
      curbOuterPts.push([93.8 + Math.cos(a) * 6.55, 53.0 + Math.sin(a) * 4.95]);
      islandPts.push([93.8 + Math.cos(a) * 5.65, 53.0 + Math.sin(a) * 4.25]);
      poolPts.push([93.8 + Math.cos(a) * 3.15, 53.0 + Math.sin(a) * 2.35]);
      innerRingPts.push([93.8 + Math.cos(a) * 1.4, 53.0 + Math.sin(a) * 1.05]);
    }
    // Bóng đổ mềm quanh chân bó vỉa đảo bùng binh
    veDaGiac2D(
      ctx,
      curbOuterPts.map(([x, y]) => chieuDiem3D(x + 0.85, y + 0.7, 0.09, proj)),
      isDark ? 'rgba(0, 0, 0, 0.34)' : 'rgba(15, 32, 28, 0.16)',
    );
    // Bó vỉa lát gạch hồng cam + viền đá granite sáng đúng ảnh flycam
    veKhoiDaGiac3D(ctx, curbOuterPts, 0.08, 0.34, proj, palette, {
      topFill: isDark ? '#543a34' : '#e0a288',
      topStroke: isDark ? 'rgba(240, 212, 198, 0.28)' : '#f8ece4',
      topStrokeWidth: 0.95,
      sideFillOverride: isDark ? '#2d2324' : '#b27b66',
    });
    // Thảm cỏ bùng binh xanh thực vật tự nhiên chuyển sắc
    const islA = chieuDiem3D(88.2, 48.8, 0.36, proj);
    const islB = chieuDiem3D(99.4, 57.2, 0.36, proj);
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
    // Hồ đài phun nước xanh ngọc chuyển sắc sâu + gờ đá lòng hồ + sóng đồng tâm + tia nước phun vòm lấp lánh
    const poolA = chieuDiem3D(90.7, 50.6, 0.4, proj);
    const poolB = chieuDiem3D(96.9, 55.4, 0.4, proj);
    const poolGrad = ctx.createLinearGradient(poolA.x, poolA.y, poolB.x, poolB.y);
    if (isDark) {
      poolGrad.addColorStop(0, '#12809e');
      poolGrad.addColorStop(0.55, '#0b5c74');
      poolGrad.addColorStop(1, '#073848');
    } else {
      poolGrad.addColorStop(0, '#58d4ef');
      poolGrad.addColorStop(0.48, '#1fa6c9');
      poolGrad.addColorStop(1, '#106f8c');
    }
    veDaGiac2D(
      ctx,
      poolPts.map(([x, y]) => chieuDiem3D(x, y, 0.4, proj)),
      poolGrad,
      isDark ? '#bae6fd' : '#f0f9ff',
      1.35,
    );
    // Vệt sáng nắng phản chiếu trên mặt nước hồ đài phun nước
    const fCenter = chieuDiem3D(93.8, 53.0, 0.42, proj);
    const mistR = Math.max(5.0, proj.scale * 1.45);
    const mistGrad = ctx.createRadialGradient(fCenter.x, fCenter.y, 0, fCenter.x, fCenter.y, mistR);
    mistGrad.addColorStop(0, isDark ? 'rgba(186, 230, 253, 0.34)' : 'rgba(255, 255, 255, 0.56)');
    mistGrad.addColorStop(0.55, isDark ? 'rgba(56, 189, 248, 0.14)' : 'rgba(224, 242, 254, 0.22)');
    mistGrad.addColorStop(1, 'rgba(224, 242, 254, 0)');
    ctx.beginPath();
    ctx.ellipse(fCenter.x, fCenter.y, mistR, mistR * 0.68, 0, 0, Math.PI * 2);
    ctx.fillStyle = mistGrad;
    ctx.fill();
    const rippleT = (animTime * 0.65) % 1;
    const rippleScale = 0.55 + rippleT * 0.85;
    const ripplePts: Diem2D[] = [];
    for (let k = 0; k < segs; k++) {
      const a = (k / segs) * Math.PI * 2;
      ripplePts.push([93.8 + Math.cos(a) * 1.9 * rippleScale, 53.0 + Math.sin(a) * 1.4 * rippleScale]);
    }
    veDaGiac2D(
      ctx,
      ripplePts.map(([x, y]) => chieuDiem3D(x, y, 0.42, proj)),
      undefined,
      isDark
        ? `rgba(186, 230, 253, ${((1 - rippleT) * 0.65).toFixed(2)})`
        : `rgba(255, 255, 255, ${((1 - rippleT) * 0.85).toFixed(2)})`,
      0.85,
    );
    veDaGiac2D(
      ctx,
      innerRingPts.map(([x, y]) => chieuDiem3D(x, y, 0.42, proj)),
      isDark ? 'rgba(186, 230, 253, 0.28)' : 'rgba(255, 255, 255, 0.45)',
      isDark ? '#bae6fd' : '#ffffff',
      0.7,
    );
    if (camera.pitchDeg >= 14) {
      const jetBounce = Math.sin(animTime * 4.2) * 0.14;
      const fBase = chieuDiem3D(93.8, 53.0, 0.42, proj);
      const fPeak = chieuDiem3D(93.8, 53.0, 2.05 + jetBounce, proj);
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
        const drop = chieuDiem3D(93.8 + ox, 53.0 + oy, 0.40, proj);
        const ctrl = chieuDiem3D(93.8 + ox * 0.54, 53.0 + oy * 0.54, 1.72 + jetBounce * 0.65, proj);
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
    // Dải vườn chữ cây cảnh lá đỏ tía cắt tỉa thấp sát cỏ (5 cụm khối tự nhiên gợi dòng chữ cảnh quan DNC trên ảnh flycam!)
    for (const [hx0, hx1] of [
      [11.2, 22.0],
      [25.2, 36.2],
      [39.8, 51.8],
      [55.2, 67.2],
      [70.6, 78.6],
    ]) {
      // Bóng mềm sát cỏ dưới cụm chữ cây cắt tỉa
      veDaGiac2D(
        ctx,
        [
          chieuDiem3D(hx0 + 0.35, 65.15, 0.095, proj),
          chieuDiem3D(hx1 + 0.35, 65.15, 0.095, proj),
          chieuDiem3D(hx1 + 0.35, 66.35, 0.095, proj),
          chieuDiem3D(hx0 + 0.35, 66.35, 0.095, proj),
        ],
        isDark ? 'rgba(0, 0, 0, 0.34)' : 'rgba(20, 44, 18, 0.22)',
      );
      // Thảm lá đỏ tía gồ thấp có các khía chữ tự nhiên
      veHopXoay3D(
        ctx,
        (hx0 + hx1) * 0.5,
        65.65,
        hx1 - hx0,
        1.05,
        0.09,
        0.34,
        0,
        proj,
        palette,
        isDark ? '#54222c' : '#6c2936',
        isDark ? '#321218' : '#4a1923',
      );
      ctx.beginPath();
      for (let sx = hx0 + 1.4; sx < hx1 - 0.8; sx += 1.65) {
        const pA = chieuDiem3D(sx, 65.18, 0.36, proj);
        const pB = chieuDiem3D(sx, 66.12, 0.36, proj);
        ctx.moveTo(pA.x, pA.y);
        ctx.lineTo(pB.x, pB.y);
      }
      ctx.strokeStyle = isDark ? 'rgba(24, 62, 38, 0.72)' : 'rgba(90, 148, 66, 0.68)';
      ctx.lineWidth = 0.85;
      ctx.stroke();
    }
  }
  // Vỉa hè lát gạch hồng cam dọc mặt tiền có mạch gạch & bó vỉa sáng (kéo dài dọc hết mặt tiền)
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
      isDark ? '#4a322e' : '#e09f84',
      isDark ? 'rgba(220, 163, 146, 0.24)' : 'rgba(154, 92, 72, 0.34)',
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
  // Hàng rào thép kiến trúc có trụ bê tông kem đều nhịp dọc rìa thảm cỏ mặt tiền (Y = 68.4, đúng ảnh flycam!)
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
    for (let fx = 0.8; fx <= 84.6; fx += 3.5) {
      const pB = chieuDiem3D(fx, 68.4, 0.10, proj);
      const pT = chieuDiem3D(fx, 68.4, 0.96, proj);
      ctx.moveTo(pB.x, pB.y);
      ctx.lineTo(pT.x, pT.y);
    }
    ctx.strokeStyle = isDark ? 'rgba(203, 213, 225, 0.36)' : 'rgba(116, 118, 108, 0.52)';
    ctx.lineWidth = 0.82;
    ctx.stroke();
    ctx.restore();
    if (camera.pitchDeg >= 14) {
      for (let fx = 0.8; fx <= 84.6; fx += 10.5) {
        veHopXoay3D(ctx, fx, 68.4, 0.42, 0.42, 0.10, 1.24, 0, proj, palette, isDark ? '#c4bca8' : '#efe7d2', isDark ? '#787163' : '#c7bca2');
      }
    }
  }

  // ĐƯỜNG PHỐ MẶT TIỀN NGOÀI CỔNG (chuyển sắc nhựa đường thực + bóng rãnh bó vỉa AO dọc 2 mép đường!)
  {
    const rdTop = chieuDiem3D(40, 70.6, 0.06, proj);
    const rdBot = chieuDiem3D(40, 75.8, 0.06, proj);
    const roadGrad = ctx.createLinearGradient(rdTop.x, rdTop.y, rdBot.x, rdBot.y);
    if (isDark) {
      roadGrad.addColorStop(0, '#141c24');
      roadGrad.addColorStop(0.18, '#1d2732');
      roadGrad.addColorStop(0.50, '#222e3b');
      roadGrad.addColorStop(0.84, '#1b242e');
      roadGrad.addColorStop(1, '#131a22');
    } else {
      roadGrad.addColorStop(0, '#5f6b75');
      roadGrad.addColorStop(0.16, '#717e88');
      roadGrad.addColorStop(0.50, '#7a8791');
      roadGrad.addColorStop(0.85, '#6b7781');
      roadGrad.addColorStop(1, '#5b6770');
    }
    veDaGiac2D(
      ctx,
      [
        chieuDiem3D(-26.8, 70.6, 0.06, proj),
        chieuDiem3D(108.5, 70.6, 0.06, proj),
        chieuDiem3D(108.5, 75.8, 0.06, proj),
        chieuDiem3D(-26.8, 75.8, 0.06, proj),
      ],
      roadGrad,
      palette.roadCurb,
      0.85,
    );
  }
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

  // Hàm vẽ Sảnh đón xe Cấp cứu bên hông Tây + Xe cứu thương tạo khối 3D (đúng thứ tự chiều sâu 360°, cột nằm gọn trên bục đón, không đâm qua xe)
  const veSanhCapCuuBenHong = () => {
    // Bậc nền đón bệnh nhân sát cửa Cấp cứu có ánh đèn ấm hắt từ trần mái đón
    veKhoiDaGiac3D(
      ctx,
      [
        [-1.55, 27.3],
        [0.55, 27.3],
        [0.55, 37.7],
        [-1.55, 37.7],
      ],
      0.06,
      0.24,
      proj,
      palette,
      {
        topFill: palette.terracePaving,
        topStroke: palette.slabRimLight,
        topStrokeWidth: 0.75,
        sideFillOverride: isDark ? '#323f4d' : '#a8b4b0',
      },
    );
    // Cửa kính trượt Sảnh Cấp cứu trên tường Tây Tầng 1 ngay dưới mái đón
    if (!laMatBang2D) {
      veDaGiac2D(
        ctx,
        [
          chieuDiem3D(0.46, 30.6, 0.24, proj),
          chieuDiem3D(0.46, 34.4, 0.24, proj),
          chieuDiem3D(0.46, 34.4, 2.72, proj),
          chieuDiem3D(0.46, 30.6, 2.72, proj),
        ],
        palette.isDark ? '#2d627d' : '#58a3c4',
        isDark ? 'rgba(226, 232, 240, 0.48)' : 'rgba(255, 255, 255, 0.85)',
        1.0,
      );
      const dMidBot = chieuDiem3D(0.45, 32.5, 0.26, proj);
      const dMidTop = chieuDiem3D(0.45, 32.5, 2.7, proj);
      ctx.beginPath();
      ctx.moveTo(dMidBot.x, dMidBot.y);
      ctx.lineTo(dMidTop.x, dMidTop.y);
      ctx.strokeStyle = isDark ? 'rgba(226, 232, 240, 0.55)' : 'rgba(255, 255, 255, 0.9)';
      ctx.lineWidth = 0.85;
      ctx.stroke();

      const erGlowPt = chieuDiem3D(-1.3, 32.5, 0.26, proj);
      const erR = Math.max(7, 3.0 * proj.scale);
      const erG = ctx.createRadialGradient(erGlowPt.x, erGlowPt.y, 0, erGlowPt.x, erGlowPt.y, erR);
      erG.addColorStop(0, isDark ? 'rgba(254, 240, 170, 0.28)' : 'rgba(255, 251, 235, 0.34)');
      erG.addColorStop(1, 'rgba(255, 251, 235, 0)');
      ctx.fillStyle = erG;
      ctx.beginPath();
      ctx.ellipse(erGlowPt.x, erGlowPt.y, erR, erR * 0.65, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Sắp xếp theo chiều sâu 3D từng đối tượng: 2 trụ trên bục đón (x = -1.15, tách khỏi làn xe!) & Xe cứu thương (x = -4.2, y = 41.0)
    const ambObjects: Array<{ depth: number; draw: () => void }> = [];
    const tinhDoSau = (wx: number, wy: number) =>
      (wx - proj.worldCx) * proj.sinY + (wy - proj.worldCy) * proj.cosY;

    if (!laMatBang2D) {
      for (const cy of [28.05, 36.95]) {
        ambObjects.push({
          depth: tinhDoSau(-1.15, cy),
          draw: () => {
            // Đế chân cột trên bục đá + trụ thép đỡ dầm console mái đón
            veHopXoay3D(ctx, -1.15, cy, 0.54, 0.54, 0.24, 0.42, 0, proj, palette, '#cbd5e1', '#475569');
            veHopXoay3D(ctx, -1.15, cy, 0.34, 0.34, 0.42, 2.98, 0, proj, palette, '#e2e8f0', '#64748b');
            // Dầm console thép vươn từ tường Tây ra đỡ mép ngoài mái đón (không cần cột đứng giữa lòng đường!)
            veHopXoay3D(ctx, -1.45, cy, 3.8, 0.24, 2.74, 2.94, 0, proj, palette, '#cbd5e1', '#475569');
          },
        });
      }
    }
    ambObjects.push({
      depth: tinhDoSau(-4.2, 41.0),
      draw: () => veXeCuuThuong3D(ctx, -4.2, 41.0, proj, palette, laMatBang2D, animTime),
    });
    ambObjects.sort((a, b) => a.depth - b.depth);
    for (const item of ambObjects) {
      item.draw();
    }

    // Mái che đón xe Cấp cứu đua ra từ vách Tây + biểu tượng chữ thập đỏ trên nóc mái
    veHopXoay3D(
      ctx,
      -1.5,
      32.5,
      4.0,
      9.6,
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
    veHopXoay3D(ctx, -1.65, 32.5, 1.65, 0.52, 3.45, 3.54, 0, proj, palette, '#ef4444', '#b91c1c');
    veHopXoay3D(ctx, -1.65, 32.5, 0.52, 1.65, 3.45, 3.54, 0, proj, palette, '#ef4444', '#b91c1c');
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
      // 2 hàng xe máy đậu gọn dưới mái che: gộp batch 2 lượt (bỏ 750+ đa giác ẩn dưới mái tôn -> tăng tốc khung hình 2.5×!)
      ctx.beginPath();
      for (let bx = 4.2; bx <= 57.2; bx += 2.55) {
        for (const [vx, vy] of [
          [bx, 56.4],
          [bx + 0.8, 60.0],
        ] as const) {
          themTuGiacVaoPath(
            ctx,
            chieuDiem3D(vx - 0.26, vy - 0.72, 0.10, proj),
            chieuDiem3D(vx + 0.26, vy - 0.72, 0.10, proj),
            chieuDiem3D(vx + 0.26, vy + 0.72, 0.72, proj),
            chieuDiem3D(vx - 0.26, vy + 0.72, 0.72, proj),
          );
        }
      }
      ctx.fillStyle = isDark ? '#1e293b' : '#334155';
      ctx.fill();

      // Đèn pha & cụm đầu xe máy sáng lấp ló dưới gầm mái nhà xe
      ctx.beginPath();
      for (let bx = 4.2; bx <= 57.2; bx += 2.55) {
        for (const [vx, vy] of [
          [bx, 56.8],
          [bx + 0.8, 59.6],
        ] as const) {
          themTuGiacVaoPath(
            ctx,
            chieuDiem3D(vx - 0.24, vy - 0.18, 0.72, proj),
            chieuDiem3D(vx + 0.24, vy - 0.18, 0.72, proj),
            chieuDiem3D(vx + 0.24, vy + 0.18, 0.98, proj),
            chieuDiem3D(vx - 0.24, vy + 0.18, 0.98, proj),
          );
        }
      }
      ctx.fillStyle = isDark ? '#64748b' : '#94a3b8';
      ctx.fill();

      // 2 hàng cột thép đỡ + dầm ngang liên kết với mái nhà xe trắng
      for (const px of [3.2, 12.6, 22.0, 31.4, 40.8, 50.2, 58.2]) {
        veHopXoay3D(ctx, px, 55.1, 0.34, 0.34, 0.08, 2.45, 0, proj, palette, '#cbd5e1', '#475569');
        veHopXoay3D(ctx, px, 61.3, 0.34, 0.34, 0.08, 2.45, 0, proj, palette, '#cbd5e1', '#475569');
      }
      veHopXoay3D(ctx, 30.6, 55.1, 56.4, 0.28, 2.28, 2.44, 0, proj, palette, '#cbd5e1', '#64748b');
      veHopXoay3D(ctx, 30.6, 61.3, 56.4, 0.28, 2.28, 2.44, 0, proj, palette, '#cbd5e1', '#64748b');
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

    // Cổng phụ lối vào Cấp cứu & Nhà xe bên trái (ngay đầu đường bên hông Tây, Y = 65.0) kèm trụ hộp barie đỏ-trắng & chốt bảo vệ có cửa kính
    if (!laMatBang2D) {
      veHopXoay3D(ctx, -7.6, 65.0, 0.72, 0.72, 0.08, 3.6, 0, proj, palette, '#f1f5f9', '#64748b');
      veHopXoay3D(ctx, 0.2, 65.0, 0.72, 0.72, 0.08, 3.6, 0, proj, palette, '#f1f5f9', '#64748b');
      veHopXoay3D(ctx, -3.7, 65.0, 8.3, 0.95, 3.25, 3.9, 0, proj, palette, '#108959', '#095235', '#86efac');
      // Trụ hộp motor barie màu cam-xám cắm đất + thanh chắn barie đỏ-trắng gắn liền vào trụ
      veHopXoay3D(ctx, -7.15, 65.8, 0.42, 0.42, 0.08, 1.18, 0, proj, palette, '#f59e0b', '#b45309');
      const barBase = chieuDiem3D(-7.0, 65.8, 1.05, proj);
      const barTip = chieuDiem3D(-3.9, 65.8, 1.12, proj);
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
      // Cửa kính bên hông nhà bảo vệ hướng về làn xe
      veDaGiac2D(
        ctx,
        [
          chieuDiem3D(-7.7, 66.2, 0.14, proj),
          chieuDiem3D(-7.7, 67.3, 0.14, proj),
          chieuDiem3D(-7.7, 67.3, 1.96, proj),
          chieuDiem3D(-7.7, 66.2, 1.96, proj),
        ],
        isDark ? 'rgba(186, 230, 253, 0.55)' : palette.glassSunTop,
      );
    }

    // 5 cây cọ tán xòe + bụi hoa cảnh nhiệt đới quanh đảo đài phun nước Đông-Nam (đồng tâm tại 93.8, 53.0!)
    for (const [bx, by] of [
      [89.4, 53.6],
      [91.8, 56.0],
      [95.8, 55.8],
      [98.2, 52.8],
      [95.4, 49.6],
    ]) {
      veBuiCanh3D(ctx, bx, by, 0.36, 0.85, proj, palette, false);
    }
    for (const [px, py, ph] of [
      [90.0, 51.6, 4.5],
      [92.4, 49.8, 4.9],
      [96.4, 50.5, 4.7],
      [97.8, 53.8, 4.4],
      [91.6, 55.4, 4.2],
    ]) {
      veCayCoKienTruc3D(ctx, px, py, 0.36, ph, proj, palette, animTime);
    }
    // Cụm cây tán lớn công viên góc Đông-Nam (trên đảo cỏ lát gạch cam góc phải, khớp ảnh flycam!)
    for (const [tx, ty, sz] of [
      [102.2, 60.6, 4.0],
      [105.6, 62.0, 4.4],
      [101.6, 65.4, 3.6],
      [105.2, 66.8, 3.9],
    ]) {
      veCayXanhKienTruc3D(ctx, tx, ty, 0.12, sz, proj, palette);
    }
    // Hàng cây xanh cắt tỉa dọc vỉa hè mặt tiền + bụi cảnh xen kẽ + cột đèn đường
    for (const [tx, ty, sz] of [
      [5, 69.5, 3.1],
      [17, 69.5, 3.2],
      [29, 69.5, 3.0],
      [41, 69.5, 3.2],
      [53, 69.5, 3.1],
      [65, 69.5, 3.2],
      [77, 69.5, 3.1],
    ]) {
      veCayXanhKienTruc3D(ctx, tx, ty, 0.12, sz, proj, palette);
    }
    for (let sx = 11; sx <= 83; sx += 12) {
      veBuiCanh3D(ctx, sx, 69.5, 0.12, 0.72, proj, palette, false);
    }
    if (!laMatBang2D) {
      // Lớp 1 (ban đêm): Vệt ánh sáng đèn đường chiếu phẳng đúng phối cảnh mặt nhựa đường (cắt gọn trong lòng đường & bó vỉa, tuyệt đối không tràn qua mép bệ đá!)
      if (isDark) {
        const roadClipPts = [
          chieuDiem3D(-26.8, 68.5, 0.08, proj),
          chieuDiem3D(108.5, 68.5, 0.08, proj),
          chieuDiem3D(108.5, 75.75, 0.08, proj),
          chieuDiem3D(-26.8, 75.75, 0.08, proj),
        ];
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(roadClipPts[0].x, roadClipPts[0].y);
        for (let i = 1; i < roadClipPts.length; i++) {
          ctx.lineTo(roadClipPts[i].x, roadClipPts[i].y);
        }
        ctx.closePath();
        ctx.clip();

        for (const lx of [11, 29, 47, 65, 83]) {
          const pC = chieuDiem3D(lx, 71.75, 0.09, proj);
          const pX = chieuDiem3D(lx + 3.15, 71.75, 0.09, proj);
          const pY = chieuDiem3D(lx, 71.75 + 1.85, 0.09, proj);
          const ax = pX.x - pC.x;
          const ay = pX.y - pC.y;
          const bx = pY.x - pC.x;
          const by = pY.y - pC.y;

          ctx.save();
          ctx.transform(ax, ay, bx, by, pC.x, pC.y);
          const poolGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
          poolGrad.addColorStop(0, 'rgba(255, 238, 188, 0.22)');
          poolGrad.addColorStop(0.38, 'rgba(251, 206, 102, 0.095)');
          poolGrad.addColorStop(0.72, 'rgba(251, 191, 36, 0.024)');
          poolGrad.addColorStop(1, 'rgba(251, 191, 36, 0)');
          ctx.fillStyle = poolGrad;
          ctx.beginPath();
          ctx.arc(0, 0, 1, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        ctx.restore();
      }

      // Lớp 2: Thân cột đèn mảnh, cần cong vươn ra mặt đường, chụp đèn & điểm sáng LED dịu gọn
      for (const lx of [11, 29, 47, 65, 83]) {
        const lBase = chieuDiem3D(lx, 70.35, 0.1, proj);
        const lKnee = chieuDiem3D(lx, 70.35, 3.45, proj);
        const lTop = chieuDiem3D(lx, 70.55, 3.85, proj);
        const lHead = chieuDiem3D(lx, 71.3, 3.78, proj);
        const lFixtureBack = chieuDiem3D(lx, 71.02, 3.82, proj);

        // Đế trụ nhỏ bám vỉa hè
        ctx.beginPath();
        ctx.arc(lBase.x, lBase.y, Math.max(1.1, proj.scale * 0.18), 0, Math.PI * 2);
        ctx.fillStyle = isDark ? '#475569' : '#64748b';
        ctx.fill();

        // Thân cột + cần vươn mềm
        ctx.beginPath();
        ctx.moveTo(lBase.x, lBase.y);
        ctx.lineTo(lKnee.x, lKnee.y);
        ctx.quadraticCurveTo(lTop.x, lTop.y, lHead.x, lHead.y);
        ctx.strokeStyle = isDark ? '#708299' : '#526071';
        ctx.lineWidth = Math.max(0.95, Math.min(1.45, proj.scale * 0.14));
        ctx.lineCap = 'round';
        ctx.stroke();

        // Chụp đèn LED mảnh
        ctx.beginPath();
        ctx.moveTo(lFixtureBack.x, lFixtureBack.y);
        ctx.lineTo(lHead.x, lHead.y);
        ctx.strokeStyle = isDark ? '#94a3b8' : '#334155';
        ctx.lineWidth = Math.max(1.6, Math.min(2.4, proj.scale * 0.24));
        ctx.lineCap = 'round';
        ctx.stroke();

        // Quầng sáng LED cực dịu quanh chụp đèn vào ban đêm
        if (isDark) {
          const haloR = Math.max(3.6, Math.min(6.4, proj.scale * 0.68));
          const hg = ctx.createRadialGradient(lHead.x, lHead.y + 0.5, 0, lHead.x, lHead.y + 0.5, haloR);
          hg.addColorStop(0, 'rgba(255, 248, 210, 0.72)');
          hg.addColorStop(0.42, 'rgba(253, 224, 130, 0.24)');
          hg.addColorStop(1, 'rgba(253, 224, 130, 0)');
          ctx.fillStyle = hg;
          ctx.beginPath();
          ctx.arc(lHead.x, lHead.y + 0.5, haloR, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.beginPath();
        ctx.arc(lHead.x, lHead.y + 0.4, isDark ? 1.35 : 1.05, 0, Math.PI * 2);
        ctx.fillStyle = isDark ? '#fffbeb' : '#f1f5f9';
        ctx.fill();
      }
    }

    // 2 xe ô tô di chuyển mượt trên 2 làn đường mặt tiền + 1 xe ô tô trắng đón khách tại vòng xoay quảng trường Sảnh chính (khớp ảnh flycam!)
    const roadSpan = 124;
    const car1X = -21 + ((63 + animTime * 4.6) % roadSpan);
    const car2X = 103 - ((13 + animTime * 3.8) % roadSpan);
    veOTo3D(ctx, car1X, 74.3, true, '#dc2626', '#991b1b', proj, palette, laMatBang2D);
    veOTo3D(ctx, car2X, 71.9, false, '#f8fafc', '#cbd5e1', proj, palette, laMatBang2D);
    veOTo3D(ctx, 88.2, 60.4, false, '#f1f5f9', '#94a3b8', proj, palette, laMatBang2D);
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

  // Hàng cây xanh rậm tự nhiên dọc bờ hồ & bên trái làn đường Cấp cứu + dải cây Đông-Bắc (khớp ảnh flycam!)
  for (const [tx, ty, sz] of [
    [-25.4, 16, 3.5],
    [-25.4, 29, 3.8],
    [-11.8, 36, 3.6],
    [-19.8, 36, 3.3],
    [-8.7, 11, 3.6],
    [-8.7, 21, 3.9],
    [-8.7, 32, 3.7],
    [-8.7, 43, 3.9],
    [-8.7, 54, 3.7],
    [-8.7, 62, 3.4],
    [102.4, 9, 3.8],
    [102.6, 19, 4.0],
    [102.8, 28, 3.8],
  ]) {
    veCayXanhKienTruc3D(ctx, tx, ty, 0.08, sz, proj, palette);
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

    // Cửa kính ra vào chính + mái hiên sảnh đón phía Nam khối Trung tâm Tiêm chủng + cặp ty giằng thép đỡ mái hiên
    if (!laMatBang2D) {
      veDaGiac2D(
        ctx,
        [
          chieuDiem3D(-19.1, 66.44, 0.12, proj),
          chieuDiem3D(-15.9, 66.44, 0.12, proj),
          chieuDiem3D(-15.9, 66.44, 2.35, proj),
          chieuDiem3D(-19.1, 66.44, 2.35, proj),
        ],
        isDark ? '#2d627d' : '#58a3c4',
        isDark ? 'rgba(226, 232, 240, 0.5)' : 'rgba(255, 255, 255, 0.85)',
        0.95,
      );
      const tDoorMidA = chieuDiem3D(-17.5, 66.45, 0.12, proj);
      const tDoorMidB = chieuDiem3D(-17.5, 66.45, 2.35, proj);
      ctx.beginPath();
      ctx.moveTo(tDoorMidA.x, tDoorMidA.y);
      ctx.lineTo(tDoorMidB.x, tDoorMidB.y);
      ctx.strokeStyle = isDark ? 'rgba(226, 232, 240, 0.55)' : 'rgba(255, 255, 255, 0.9)';
      ctx.lineWidth = 0.8;
      ctx.stroke();
    }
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
    if (!laMatBang2D) {
      for (const tx of [-19.4, -15.6]) {
        const tieWall = chieuDiem3D(tx, 66.45, 3.65, proj);
        const tieEdge = chieuDiem3D(tx, 67.75, 2.85, proj);
        ctx.beginPath();
        ctx.moveTo(tieWall.x, tieWall.y);
        ctx.lineTo(tieEdge.x, tieEdge.y);
        ctx.strokeStyle = isDark ? '#94a3b8' : '#475569';
        ctx.lineWidth = 1.05;
        ctx.stroke();
      }
    }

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

  // Bóng tiếp xúc chân công trình 2 lớp (Ambient Occlusion + bóng nắng đổ mềm) giúp khối bệnh viện bám chặt sân nền
  if (!laMatBang2D && explodeT < 0.08 && !dangLocCoLap) {
    const baseFootprint = HINH_HOC_SAN_TANG[1]?.daGiacSan ?? DA_GIAC_KHOI_DE;
    veDaGiac2D(
      ctx,
      baseFootprint.map(([x, y]) => chieuDiem3D(x + 2.1, y + 1.65, 0.085, proj)),
      isDark ? 'rgba(0, 0, 0, 0.34)' : 'rgba(15, 32, 44, 0.13)',
    );
    veDaGiac2D(
      ctx,
      baseFootprint.map(([x, y]) => chieuDiem3D(x + 0.65, y + 0.55, 0.095, proj)),
      isDark ? 'rgba(0, 0, 0, 0.48)' : 'rgba(15, 32, 44, 0.18)',
    );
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
        // Bồn cây xanh thực vật + gờ bờ lan can kem nổi (parapet coping) + lối dạo lát đá kiến trúc trên sân thượng (T3, T4, T9)
        if (isVuon && st.daGiac.length >= 4) {
          const cxT = st.daGiac.reduce((a, p) => a + p[0], 0) / st.daGiac.length;
          const cyT = st.daGiac.reduce((a, p) => a + p[1], 0) / st.daGiac.length;
          const copingOuter = st.daGiac.map(([x, y]) => chieuDiem3D(x, y, stTopZ + 0.03, proj));
          const insetGarden = st.daGiac.map(([x, y]) =>
            chieuDiem3D(lerp(x, cxT, 0.14), lerp(y, cyT, 0.14), stTopZ + 0.04, proj),
          );
          // Viền đỉnh tường parapet màu kem sáng bắt nắng chạy quanh mép ngoài vườn mái (đúng ảnh flycam!)
          veDaGiac2D(
            ctx,
            copingOuter,
            undefined,
            isDark ? 'rgba(224, 214, 192, 0.42)' : 'rgba(255, 252, 244, 0.92)',
            Math.max(1.6, Math.min(2.6, proj.scale * 0.34)),
          );
          const gA = insetGarden[0];
          const gB = insetGarden[Math.floor(insetGarden.length / 2)];
          const roofGardenGrad = ctx.createLinearGradient(gA.x, gA.y, gB.x, gB.y);
          if (isDark) {
            roofGardenGrad.addColorStop(0, 'rgba(36, 98, 62, 0.88)');
            roofGardenGrad.addColorStop(0.55, 'rgba(28, 78, 50, 0.90)');
            roofGardenGrad.addColorStop(1, 'rgba(20, 58, 38, 0.92)');
          } else {
            roofGardenGrad.addColorStop(0, 'rgba(104, 162, 82, 0.92)');
            roofGardenGrad.addColorStop(0.52, 'rgba(84, 142, 66, 0.92)');
            roofGardenGrad.addColorStop(1, 'rgba(68, 120, 54, 0.94)');
          }
          veDaGiac2D(
            ctx,
            insetGarden,
            roofGardenGrad,
            isDark ? 'rgba(10, 24, 18, 0.55)' : 'rgba(48, 86, 42, 0.48)',
            1.05,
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
        // Đổ bóng mềm 2 lớp (penumbra rộng + contact AO sát chân tường) của khối tháp chữ V xuống Vườn mái T3 & T4 và T10 xuống T9!
        if (!laMatBang2D && explodeT < 0.35 && st.loai === 'vuon-cay' && (tang.thuTu === 3 || tang.thuTu === 4 || tang.thuTu === 9)) {
          const castBase = tang.thuTu === 9 ? DA_GIAC_TANG_9_NHA : tang.thuTu === 4 ? DA_GIAC_TANG_4 : DA_GIAC_THAP_CHU_V;
          const shadowFar = castBase.map(([x, y]) =>
            chieuDiem3D(x + 5.4, y + 4.4, stTopZ + 0.07, proj),
          );
          const shadowNear = castBase.map(([x, y]) =>
            chieuDiem3D(x + 1.5, y + 1.25, stTopZ + 0.072, proj),
          );
          ctx.save();
          const clipP = st.daGiac.map(([x, y]) => chieuDiem3D(x, y, stTopZ + 0.07, proj));
          ctx.beginPath();
          ctx.moveTo(clipP[0].x, clipP[0].y);
          for (let ci = 1; ci < clipP.length; ci++) ctx.lineTo(clipP[ci].x, clipP[ci].y);
          ctx.closePath();
          ctx.clip();
          veDaGiac2D(ctx, shadowFar, isDark ? 'rgba(0,0,0,0.22)' : 'rgba(12, 30, 24, 0.11)');
          veDaGiac2D(ctx, shadowNear, isDark ? 'rgba(0,0,0,0.34)' : 'rgba(10, 26, 20, 0.16)');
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

    // Khối tầng đa giác thực kèm hệ mặt đứng chuẩn Bệnh viện ĐH Nam Cần Thơ (mặt sàn/sân thượng phủ tông đá bê tông dịu không bị trắng chói!)
    const tangGlow = duocToSang ? 1 : laDangHover ? tangHoverAlpha : 0;
    const slabTopTone = duocToSang
      ? palette.slabSelectedTop
      : tang.thuTu >= 1 && explodeT < 0.2
        ? isDark
          ? '#242f3a'
          : '#edeae2'
        : palette.slabTop;
    veKhoiDaGiac3D(ctx, daGiac, zBot, zTop, proj, palette, {
      topFill: slabTopTone,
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

    // Bóng đổ tiếp xúc mềm từ khối tháp chữ V T4–T8 rơi xuống mặt sân lát T3 (khoảng sân trong x=20..33, y=28..45)
    if (tang.thuTu === 3 && !laMatBang2D && explodeT < 0.25) {
      ctx.save();
      const t3Clip = daGiac.map(([x, y]) => chieuDiem3D(x, y, zTop + 0.03, proj));
      ctx.beginPath();
      ctx.moveTo(t3Clip[0].x, t3Clip[0].y);
      for (let i = 1; i < t3Clip.length; i++) ctx.lineTo(t3Clip[i].x, t3Clip[i].y);
      ctx.closePath();
      ctx.clip();
      veDaGiac2D(
        ctx,
        DA_GIAC_TANG_4.map(([x, y]) => chieuDiem3D(x + 3.4, y + 2.8, zTop + 0.035, proj)),
        isDark ? 'rgba(0, 0, 0, 0.24)' : 'rgba(20, 32, 28, 0.10)',
      );
      veDaGiac2D(
        ctx,
        DA_GIAC_TANG_4.map(([x, y]) => chieuDiem3D(x + 1.1, y + 0.9, zTop + 0.038, proj)),
        isDark ? 'rgba(0, 0, 0, 0.36)' : 'rgba(16, 26, 22, 0.15)',
      );
      ctx.restore();
    }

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

    // Luôn hiện cây xanh cảnh quan + bụi tiểu cảnh nằm gọn 100% trong bồn cỏ xanh vườn mái (T3, T4 Công viên Tâm linh, T9 Công viên Hải Thượng Lãn Ông)
    if (hinh && (tang.thuTu === 3 || tang.thuTu === 4 || tang.thuTu === 9 || explodeT > 0.25 || laDangChon)) {
      const zGardenBush = zBot + slabThick * 0.30;
      if (tang.thuTu === 4 && !laMatBang2D) {
        // Chỉ đặt trong bồn cỏ xanh thực của Công viên Tâm linh T4 (cánh Tây x=3..18 & dải Nam x=21..31, y=47.5..50.2; tuyệt đối không tràn sang sân trắng T3!)
        for (const [bx, by, br] of [
          [4.2, 34.8, 1.05],
          [8.6, 39.2, 1.10],
          [14.8, 43.2, 1.00],
          [17.6, 47.2, 1.05],
          [22.4, 48.8, 0.95],
          [27.8, 49.0, 1.00],
          [31.4, 49.0, 0.92],
          [3.8, 22.5, 0.95],
          [4.0, 29.0, 1.00],
        ] as const) {
          veBuiCanh3D(ctx, bx, by, zGardenBush, br, proj, palette, false);
        }
      } else if (tang.thuTu === 9 && !laMatBang2D) {
        for (const [bx, by, br] of [
          [23.2, 23.8, 1.05],
          [28.5, 25.4, 1.0],
          [34.8, 28.0, 1.10],
          [41.2, 29.8, 1.02],
          [46.8, 31.0, 0.98],
          [24.5, 16.5, 1.02],
          [37.2, 15.8, 1.06],
          [45.6, 16.2, 0.98],
          [71.8, 28.6, 0.96],
          [76.4, 26.8, 1.00],
        ] as const) {
          veBuiCanh3D(ctx, bx, by, zGardenBush, br, proj, palette, false);
        }
      }
      for (const ct of hinh.chiTietCongCong) {
        if (ct.loai === 'cay-xanh') {
          const zTree =
            hinh.loaiKhoi === 'vuon-mai' || tang.thuTu === 3 || tang.thuTu === 4
              ? zBot + slabThick * 0.30
              : zTop;
          veCayXanhKienTruc3D(ctx, ct.x + ct.w * 0.5, ct.y + ct.h * 0.5, zTree, 2.75, proj, palette);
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

    // Mái hiên Pergola mặt tiền Tầng 3 thanh trán kem sáng + chữ đồng sẫm thanh lịch "NAM CAN THO UNIVERSITY MEDICAL CENTER" (khớp ảnh flycam!)
    if (tang.thuTu === 3 && !laMatBang2D) {
      const zTerrace3 = zBot + slabThick * 0.28;
      const zPergolaBot = zBot + slabThick * 0.54;
      const zPergolaTop = zBot + slabThick * 0.74;
      for (const px of [36.2, 43.4, 50.6, 57.8, 65.0]) {
        veHopXoay3D(ctx, px, 50.4, 0.44, 0.44, zTerrace3, zPergolaBot, 0, proj, palette, '#a89b84', '#706554');
      }
      veHopXoay3D(
        ctx,
        50.6,
        49.2,
        31.2,
        3.6,
        zPergolaBot,
        zPergolaTop,
        0,
        proj,
        palette,
        isDark ? '#d8d0bc' : '#fcf8ee',
        isDark ? '#8e8370' : '#d6cbb4',
        isDark ? 'rgba(240, 232, 210, 0.32)' : 'rgba(120, 102, 74, 0.28)',
        true,
        0.30,
      );
      // Lam che nắng mảnh trên mặt Pergola
      ctx.beginPath();
      for (let lx = 36.4; lx <= 64.8; lx += 1.6) {
        const lA = chieuDiem3D(lx, 47.5, zPergolaTop + 0.03, proj);
        const lB = chieuDiem3D(lx, 50.9, zPergolaTop + 0.03, proj);
        ctx.moveTo(lA.x, lA.y);
        ctx.lineTo(lB.x, lB.y);
      }
      ctx.strokeStyle = isDark ? 'rgba(148, 128, 102, 0.40)' : 'rgba(138, 114, 84, 0.34)';
      ctx.lineWidth = 0.55;
      ctx.stroke();

      if (proj.cosY > 0.15) {
        const pPL = chieuDiem3D(35.8, 51.1, zPergolaTop + 0.55, proj);
        const pPR = chieuDiem3D(65.4, 51.1, zPergolaTop + 0.55, proj);
        const pSpan = Math.hypot(pPR.x - pPL.x, pPR.y - pPL.y);
        if (pSpan >= 64) {
          const pText = 'NAM CAN THO UNIVERSITY MEDICAL CENTER';
          const angle = Math.atan2(pPR.y - pPL.y, pPR.x - pPL.x);
          ctx.save();
          ctx.translate((pPL.x + pPR.x) * 0.5, (pPL.y + pPR.y) * 0.5);
          ctx.rotate(angle);
          let fSz = Math.max(5.0, Math.min(8.2, pSpan / 24.0));
          ctx.font = `500 ${fSz.toFixed(1)}px Roboto, -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif`;
          const mw = ctx.measureText(pText).width;
          if (mw > pSpan * 0.96 && mw > 0) {
            fSz = Math.max(4.5, fSz * ((pSpan * 0.96) / mw));
            ctx.font = `500 ${fSz.toFixed(1)}px Roboto, -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif`;
          }
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.lineJoin = 'round';
          // Chữ đồng nâu sẫm sang trọng (Sáng) / ánh vàng đồng dịu (Tối) trên dải trán kem — khớp đúng ảnh flycam!
          ctx.strokeStyle = isDark ? 'rgba(12, 18, 28, 0.84)' : 'rgba(255, 252, 242, 0.90)';
          ctx.lineWidth = Math.max(1.1, fSz * 0.20);
          ctx.strokeText(pText, 0, 0);
          ctx.fillStyle = isDark ? '#f2d388' : '#4a311e';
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
    // Sàn chống thấm âm tường + gờ bờ lan can mái (parapet coping) bám chuẩn 100% đa giác DA_GIAC_TANG_10 (tuyệt đối không nhô thừa ra không trung!)
    if (explodeT < 0.25) {
      const roofDeck: Diem2D[] = [
        [52.6, 12.6],
        [98.4, 12.6],
        [98.4, 23.1],
        [88.6, 23.1],
        [88.6, 19.7],
        [52.6, 19.7],
      ];
      // Viền đỉnh gờ tường parapet sáng bắt nắng bám đúng theo mép ngoài DA_GIAC_TANG_10
      veDaGiac2D(
        ctx,
        DA_GIAC_TANG_10.map(([x, y]) => chieuDiem3D(x, y, topRoofZ + 0.02, proj)),
        undefined,
        isDark ? 'rgba(232, 224, 206, 0.38)' : 'rgba(255, 253, 246, 0.92)',
        Math.max(1.4, Math.min(2.2, proj.scale * 0.30)),
      );
      const rA = chieuDiem3D(52.6, 12.6, topRoofZ + 0.04, proj);
      const rB = chieuDiem3D(98.4, 23.1, topRoofZ + 0.04, proj);
      const roofDeckGrad = ctx.createLinearGradient(rA.x, rA.y, rB.x, rB.y);
      if (isDark) {
        roofDeckGrad.addColorStop(0, '#2c3845');
        roofDeckGrad.addColorStop(1, '#1d2630');
      } else {
        roofDeckGrad.addColorStop(0, '#eceae2');
        roofDeckGrad.addColorStop(1, '#dad6cb');
      }
      veDaGiac2D(
        ctx,
        roofDeck.map(([x, y]) => chieuDiem3D(x, y, topRoofZ + 0.04, proj)),
        roofDeckGrad,
        isDark ? 'rgba(12, 18, 26, 0.45)' : 'rgba(84, 74, 58, 0.34)',
        1.05,
      );
      // Các đường ron chia ô sàn bê tông chống thấm nằm gọn trong roofDeck Tầng 10
      ctx.beginPath();
      for (let gx = 60; gx <= 92; gx += 8) {
        const yBotRon = gx >= 88.6 ? 22.9 : 19.5;
        const pA = chieuDiem3D(gx, 12.8, topRoofZ + 0.06, proj);
        const pB = chieuDiem3D(gx, yBotRon, topRoofZ + 0.06, proj);
        ctx.moveTo(pA.x, pA.y);
        ctx.lineTo(pB.x, pB.y);
      }
      ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(72, 64, 52, 0.11)';
      ctx.lineWidth = 0.65;
      ctx.stroke();
      // Cụm bồn nước kỹ thuật inox & ống thông gió nhỏ góc Đông-Bắc mái T10 (có bóng tiếp xúc)
      veHopXoay3D(ctx, 84.5, 16.2, 4.2, 2.6, topRoofZ + 0.04, topRoofZ + 1.15, 0, proj, palette, isDark ? '#94a3b8' : '#dde3e8', isDark ? '#475569' : '#94a3b8', undefined, !laMatBang2D, 0.25);
      veHopXoay3D(ctx, 91.2, 16.2, 3.2, 2.2, topRoofZ + 0.04, topRoofZ + 0.95, 0, proj, palette, isDark ? '#7d8fa2' : '#cfd8df', isDark ? '#3b4a59' : '#8596a6', undefined, !laMatBang2D, 0.25);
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
    // Biển tên chữ đỏ nổi 3D đặt gọn ngay mép trán trước của Tầng 10 (y = 20.55 khớp mép DA_GIAC_TANG_10): "BỆNH VIỆN ĐẠI HỌC NAM CẦN THƠ"
    if (!laMatBang2D && proj.cosY > -0.15) {
      const pSignL = chieuDiem3D(52.0, 20.55, topRoofZ + 2.35, proj);
      const pSignR = chieuDiem3D(95.2, 20.55, topRoofZ + 2.35, proj);
      const pBaseL = chieuDiem3D(52.0, 20.55, topRoofZ + 0.15, proj);
      const pBaseR = chieuDiem3D(95.2, 20.55, topRoofZ + 0.15, proj);
      const spanPx = Math.hypot(pSignR.x - pSignL.x, pSignR.y - pSignL.y);
      if (spanPx >= 58) {
        // Thanh khung thép ngang + chân giằng đứng đỡ bộ chữ nổi đặt chuẩn trên gờ mái Tầng 10
        const pRailL = chieuDiem3D(52.0, 20.55, topRoofZ + 1.45, proj);
        const pRailR = chieuDiem3D(95.2, 20.55, topRoofZ + 1.45, proj);
        ctx.beginPath();
        ctx.moveTo(pRailL.x, pRailL.y);
        ctx.lineTo(pRailR.x, pRailR.y);
        for (const f of [0.08, 0.28, 0.50, 0.72, 0.92]) {
          ctx.moveTo(lerp(pBaseL.x, pBaseR.x, f), lerp(pBaseL.y, pBaseR.y, f));
          ctx.lineTo(lerp(pSignL.x, pSignR.x, f), lerp(pSignL.y, pSignR.y, f));
        }
        ctx.strokeStyle = isDark ? 'rgba(203, 213, 225, 0.28)' : 'rgba(100, 116, 139, 0.34)';
        ctx.lineWidth = 0.88;
        ctx.stroke();

        const signText = 'BỆNH VIỆN ĐẠI HỌC NAM CẦN THƠ';
        const midX = (pSignL.x + pSignR.x) * 0.5;
        const midY = (pSignL.y + pSignR.y) * 0.5;
        const angle = Math.atan2(pSignR.y - pSignL.y, pSignR.x - pSignL.x);
        ctx.save();
        ctx.translate(midX, midY);
        ctx.rotate(angle);
        let fontSize = Math.max(7.4, Math.min(16.6, spanPx / 15.2));
        ctx.font = `500 ${fontSize.toFixed(1)}px Roboto, -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif`;
        const measuredW = ctx.measureText(signText).width;
        const maxAllowedW = spanPx * 0.96;
        if (measuredW > maxAllowedW && measuredW > 0) {
          fontSize = Math.max(6.4, fontSize * (maxAllowedW / measuredW));
          ctx.font = `500 ${fontSize.toFixed(1)}px Roboto, -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif`;
        }
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.lineJoin = 'round';
        // Quầng LED đỏ kiến trúc dịu nhẹ ban đêm (2 tầng mờ tinh tế, không bệt viền)
        if (isDark) {
          ctx.lineWidth = Math.max(5.2, fontSize * 0.52);
          ctx.strokeStyle = 'rgba(248, 113, 113, 0.14)';
          ctx.strokeText(signText, 0, 0);
          ctx.lineWidth = Math.max(2.6, fontSize * 0.28);
          ctx.strokeStyle = 'rgba(252, 165, 165, 0.24)';
          ctx.strokeText(signText, 0, 0);
        }
        // Khối nổi 3D chữ đỏ dày dặn (bóng đổ chữ + cạnh nổi kim loại đỏ sẫm)
        ctx.fillStyle = isDark ? 'rgba(69, 10, 10, 0.90)' : 'rgba(110, 16, 16, 0.82)';
        ctx.fillText(signText, 1.45, 1.65);
        ctx.lineWidth = Math.max(1.3, fontSize * 0.16);
        ctx.strokeStyle = isDark ? 'rgba(12, 18, 28, 0.85)' : 'rgba(255, 255, 255, 0.94)';
        ctx.strokeText(signText, 0, 0);
        ctx.fillStyle = isDark ? '#fb7185' : '#d62424';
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
  /** Giữ tham số tương thích gọi hàm; Cấp 2 dùng tường/lưới đã cache nên luôn giữ trọn chi tiết khi xoay */
  dangChuyenDong?: boolean;
}): KetQuaVeMatCatTang {
  return _veMatCatTang3D(params);
}

function _veMatCatTang3D(params: {
  ctx: CanvasRenderingContext2D;
  width: number;
  canvasWidth?: number;
  height: number;
  isDark: boolean;
  camera: CameraKienTruc3D;
  thuTuTang: number;
  khoaList: KhoaRenderInput[];
  khoaHoverId: string | null;
  khoaDinhViId?: string | null;
  coLapVungDinhVi?: boolean;
  tatCaMaKhoaHienCo?: ReadonlySet<string>;
  maKhoaLocSet?: ReadonlySet<string>;
  dangChuyenDong?: boolean;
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
  // Ánh sáng nghiêng nhẹ trên mặt sàn gạch/terrazzo tạo chiều sâu không gian (luôn giữ ổn định khi xoay -> 0 nháy!)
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

  // Lớp 0b: Đường lưới trục kết cấu chuẩn CAD trên mặt sàn (gộp 1 lượt path duy nhất cho 0ms jank)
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
    ctx.beginPath();
    for (const ax of TRUC_NGANG_CAD) {
      if (ax.x < cadXMin - 1 || ax.x > cadXMax + 1) continue;
      const pEdge = chieuDiem3D(ax.x, cadYMin, zFloor, proj);
      const pBot = chieuDiem3D(ax.x, cadYMax, zFloor, proj);
      ctx.moveTo(pEdge.x, pEdge.y);
      ctx.lineTo(pBot.x, pBot.y);
    }
    for (const ay of TRUC_DOC_CAD) {
      if (ay.y < cadYMin - 1 || ay.y > cadYMax + 1) continue;
      const pEdge = chieuDiem3D(cadXMin, ay.y, zFloor, proj);
      const pRight = chieuDiem3D(cadXMax, ay.y, zFloor, proj);
      ctx.moveTo(pEdge.x, pEdge.y);
      ctx.lineTo(pRight.x, pRight.y);
    }
    ctx.stroke();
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

    // Sàn đá hoa cương trung tính bóng nhẹ khu Sảnh chính đón bệnh Tầng 1 (không ánh vàng gắt)
    veDaGiac2D(
      ctx,
      [
        chieuDiem3D(55.5, 29.0, zFloor + 0.042, proj),
        chieuDiem3D(83.2, 29.0, zFloor + 0.042, proj),
        chieuDiem3D(83.2, 36.8, zFloor + 0.042, proj),
        chieuDiem3D(68.2, 51.8, zFloor + 0.042, proj),
        chieuDiem3D(55.5, 51.8, zFloor + 0.042, proj),
      ],
      isDark ? 'rgba(241, 245, 249, 0.05)' : 'rgba(248, 251, 253, 0.58)',
    );
    ctx.restore();
  } else if (thuTuTang === 2 && !dangLocKhoaCap2) {
    // Sàn gỗ ấm cho Khu Khám VIP & Ban Giám đốc (đồng nhất 100% vật liệu với Cấp 3!)
    const woodZonesT2: ReadonlyArray<Diem2D[]> = [
      // Khu Khám VIP góc Đông-Nam vát 45°
      [
        [63.2, 35.15],
        [83.1, 35.15],
        [83.1, 36.6],
        [68.4, 51.3],
        [63.2, 51.3],
      ],
      // Ban Giám đốc phía Đông (2 dãy đối diện Hành lang Khu Hành chính: Dãy Nam P. Giám đốc & P. Phó GĐ 1 + Dãy Bắc P. Phó GĐ 2 & 3)
      [
        [83.25, 20.65],
        [92.85, 20.65],
        [92.85, 27.6],
        [83.25, 27.6],
      ],
      [
        [89.25, 11.75],
        [96.25, 11.75],
        [96.25, 18.05],
        [89.25, 18.05],
      ],
    ];
    for (const wz of woodZonesT2) {
      veDaGiac2D(
        ctx,
        wz.map(([x, y]) => chieuDiem3D(x, y, zFloor + 0.046, proj)),
        isDark ? 'rgba(138, 108, 76, 0.22)' : 'rgba(222, 202, 174, 0.44)',
      );
    }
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
  } else if (thuTuTang === 4) {
    // Sàn vô trùng xanh dịu khu Chụp mạch & Can thiệp DSA (Trục 6–9, G–F khớp tang-4.webp)
    veDaGiac2D(
      ctx,
      [
        chieuDiem3D(35.0, 5.2, zFloor + 0.046, proj),
        chieuDiem3D(51.4, 5.2, zFloor + 0.046, proj),
        chieuDiem3D(51.4, 18.0, zFloor + 0.046, proj),
        chieuDiem3D(35.0, 18.0, zFloor + 0.046, proj),
      ],
      isDark ? 'rgba(20, 184, 166, 0.09)' : 'rgba(204, 251, 241, 0.40)',
    );
  } else if (thuTuTang === 7) {
    // Tầng 7: Sàn gỗ sang trọng khu Thẩm mỹ DNC - La Ratio (cánh Trái) & sàn vô trùng Đơn vị Thận nhân tạo (cánh Phải)
    veDaGiac2D(
      ctx,
      [
        chieuDiem3D(35.0, 20.7, zFloor + 0.045, proj),
        chieuDiem3D(58.0, 20.7, zFloor + 0.045, proj),
        chieuDiem3D(58.0, 37.8, zFloor + 0.045, proj),
        chieuDiem3D(47.2, 41.0, zFloor + 0.045, proj),
        chieuDiem3D(35.0, 28.8, zFloor + 0.045, proj),
      ],
      isDark ? 'rgba(138, 108, 76, 0.18)' : 'rgba(222, 202, 174, 0.36)',
    );
    veDaGiac2D(
      ctx,
      [
        chieuDiem3D(65.0, 20.7, zFloor + 0.045, proj),
        chieuDiem3D(83.0, 20.7, zFloor + 0.045, proj),
        chieuDiem3D(83.0, 27.6, zFloor + 0.045, proj),
        chieuDiem3D(69.4, 41.0, zFloor + 0.045, proj),
        chieuDiem3D(65.0, 37.2, zFloor + 0.045, proj),
      ],
      isDark ? 'rgba(20, 184, 166, 0.08)' : 'rgba(204, 251, 241, 0.34)',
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
    // Sàn gỗ trang trọng cho Phòng Chủ tịch HĐQT, Ban Trợ lý & Phòng Truyền thống (đồng nhất Cấp 3!)
    const execWoodT8: ReadonlyArray<Diem2D[]> = [
      [
        [20.45, 20.7],
        [27.1, 20.7],
        [27.1, 27.65],
        [20.45, 27.65],
      ],
      [
        [40.2, 11.75],
        [51.35, 11.75],
        [51.35, 18.05],
        [40.2, 18.05],
      ],
      [
        [53.55, 20.7],
        [63.08, 20.7],
        [63.08, 37.9],
        [53.55, 37.9],
      ],
    ];
    for (const wz of execWoodT8) {
      veDaGiac2D(
        ctx,
        wz.map(([x, y]) => chieuDiem3D(x, y, zFloor + 0.052, proj)),
        isDark ? 'rgba(138, 108, 76, 0.24)' : 'rgba(222, 200, 168, 0.44)',
      );
    }
  } else if (thuTuTang === 9) {
    // Lối dạo lát gỗ ngang Vườn mái Công viên Hải Thượng Lãn Ông kèm mạch ván gỗ (khớp tang-9.webp Trục 5–9)
    veDaGiac2D(
      ctx,
      [
        chieuDiem3D(21.0, 20.6, zFloor - 0.06, proj),
        chieuDiem3D(51.4, 20.6, zFloor - 0.06, proj),
        chieuDiem3D(51.4, 23.8, zFloor - 0.06, proj),
        chieuDiem3D(21.0, 23.8, zFloor - 0.06, proj),
      ],
      isDark ? 'rgba(146, 114, 78, 0.44)' : 'rgba(216, 190, 152, 0.72)',
      isDark ? 'rgba(218, 192, 152, 0.30)' : 'rgba(146, 114, 78, 0.45)',
      0.85,
    );
    ctx.beginPath();
    for (let px = 22.8; px < 51.0; px += 1.8) {
      const a = chieuDiem3D(px, 20.65, zFloor - 0.05, proj);
      const b = chieuDiem3D(px, 23.75, zFloor - 0.05, proj);
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
    }
    ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(120, 88, 54, 0.22)';
    ctx.lineWidth = 0.65;
    ctx.stroke();

    // Sàn thảm tối tiêu âm bên trong Hội trường trung tâm (Trục 9–11)
    veDaGiac2D(
      ctx,
      [
        chieuDiem3D(51.8, 20.8, zFloor + 0.048, proj),
        chieuDiem3D(64.5, 20.8, zFloor + 0.048, proj),
        chieuDiem3D(64.5, 37.8, zFloor + 0.048, proj),
        chieuDiem3D(51.8, 37.8, zFloor + 0.048, proj),
      ],
      isDark ? 'rgba(30, 41, 59, 0.56)' : 'rgba(226, 232, 240, 0.64)',
    );
  }
  if (hinh.thongTang) {
    for (const tt of hinh.thongTang) {
      const cx = tt.reduce((a, p) => a + p[0], 0) / tt.length;
      const cy = tt.reduce((a, p) => a + p[1], 0) / tt.length;
      const laGiengKinhT4 = thuTuTang === 4 && cx < 16;

      if (laGiengKinhT4) {
        // 3 ô Lỗ thông tầng kỹ thuật trên Công viên Tâm linh T4: khung gờ nhôm + kính phản chiếu bầu trời + đố chữ thập chuẩn tang-4.webp
        veKhoiDaGiac3D(ctx, tt, zFloor - 0.1, zFloor + 0.28, proj, palette, {
          topFill: isDark ? 'rgba(56, 148, 192, 0.42)' : 'rgba(164, 214, 236, 0.78)',
          topStroke: isDark ? '#94a3b8' : '#475569',
          topStrokeWidth: 1.25,
          sideFillOverride: isDark ? '#334155' : '#94a3b8',
        });
        const xMin = Math.min(...tt.map((p) => p[0]));
        const xMax = Math.max(...tt.map((p) => p[0]));
        const yMin = Math.min(...tt.map((p) => p[1]));
        const yMax = Math.max(...tt.map((p) => p[1]));
        const m1 = chieuDiem3D(cx, yMin, zFloor + 0.3, proj);
        const m2 = chieuDiem3D(cx, yMax, zFloor + 0.3, proj);
        const m3 = chieuDiem3D(xMin, cy, zFloor + 0.3, proj);
        const m4 = chieuDiem3D(xMax, cy, zFloor + 0.3, proj);
        ctx.beginPath();
        ctx.moveTo(m1.x, m1.y);
        ctx.lineTo(m2.x, m2.y);
        ctx.moveTo(m3.x, m3.y);
        ctx.lineTo(m4.x, m4.y);
        ctx.strokeStyle = isDark ? 'rgba(226, 232, 240, 0.55)' : 'rgba(255, 255, 255, 0.88)';
        ctx.lineWidth = 1.05;
        ctx.stroke();
        continue;
      }

      // Khoét sâu giếng trời thông tầng + thành vách sâu bên dưới + lan can kính cường lực bảo vệ
      veDaGiac2D(
        ctx,
        tt.map(([x, y]) => chieuDiem3D(x, y, zFloor + 0.05, proj)),
        isDark ? '#080d12' : '#bccbc6',
        isDark ? 'rgba(125, 211, 252, 0.45)' : 'rgba(14, 116, 144, 0.45)',
        1.15,
      );
      const innerVoid = tt.map(([x, y]) =>
        chieuDiem3D(lerp(x, cx, 0.24), lerp(y, cy, 0.24), zFloor - 1.7, proj),
      );
      veDaGiac2D(ctx, innerVoid, isDark ? 'rgba(0,0,0,0.68)' : 'rgba(15, 36, 42, 0.20)');
      // Nét lan can kính & tay vịn mảnh nâng cao 0.95m quanh miệng Thông tầng (tạo cảm giác xuyên tầng thực sự!)
      if (proj.sinP >= 0.14) {
        veDaGiac2D(
          ctx,
          tt.map(([x, y]) => chieuDiem3D(x, y, zFloor + 0.92, proj)),
          undefined,
          isDark ? 'rgba(186, 230, 253, 0.58)' : 'rgba(71, 85, 105, 0.55)',
          1.15,
        );
      }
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
    ctx.font = '500 9.5px Roboto, -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const entText = 'LỐI VÀO CHÍNH';
    const entW = ctx.measureText(entText).width + 14;
    ctx.beginPath();
    ctx.roundRect(Math.round(entLbl.x - entW * 0.5), Math.round(entLbl.y - 10), entW, 20, 10);
    ctx.fillStyle = isDark ? 'rgba(6, 78, 59, 0.90)' : 'rgba(14, 124, 82, 0.92)';
    ctx.fill();
    ctx.fillStyle = docMauChuToken3D(isDark).textOnPrimary;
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
      // Luôn dùng tường đã chia nhỏ có sẵn trong cache để Painter's Algorithm không bị nháy thứ tự khi xoay!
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
    {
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
    ctx.font = '500 10px Roboto, -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif';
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
        const mauChu = docMauChuToken3D(isDark);
        ctx.beginPath();
        ctx.arc(bx + 9, Math.round(pt.y), 2.8, 0, Math.PI * 2);
        ctx.fillStyle = mauChu.warning;
        ctx.fill();
        ctx.fillStyle = mauChu.warning;
        ctx.fillText(lb.nhan, Math.round(pt.x + 4), Math.round(pt.y + 0.5));
      } else {
        ctx.fillStyle = docMauChuToken3D(isDark).textPrimary;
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
    ctx.font = '500 9.5px Roboto, -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif';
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
        ctx.fillStyle = docMauChuToken3D(isDark).textPrimary;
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
  /** Giữ tham số tương thích gọi hàm; Cấp 3 luôn giữ đủ sàn/nắng/đổ bóng để không nháy khi xoay */
  dangChuyenDong?: boolean;
}): KetQuaVeGocPhong {
  return _veGocPhong3D(params);
}

function _veGocPhong3D(params: {
  ctx: CanvasRenderingContext2D;
  width: number;
  canvasWidth?: number;
  height: number;
  isDark: boolean;
  camera: CameraKienTruc3D;
  kieuPhong: KieuPhong3D;
  banVePhong?: BanVePhongCad3D;
  danhSachBan: BanMayTinh3D[];
  mayChonId: string | null;
  mayHoverId: string | null;
  viTriDatPreview?: { x: number; y: number; huongQuay: number } | null;
  dangChuyenDong?: boolean;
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

  // 1. Sàn phòng 3D đúng kích thước & biên dạng thực tế CAD (hình chữ nhật hoặc đa giác giật cấp `daGiacSan`)
  const floorPoly: Diem2D[] = banVePhong?.daGiacSan
    ? banVePhong.daGiacSan.map(([x, y]) => [x, y] as Diem2D)
    : [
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

  // Cắt vùng vẽ họa tiết sàn & lưới ron gạch nằm gọn trong đúng đa giác sàn thực tế `floorPoly`
  const clipVaoSan = () => {
    const pts = floorPoly.map(([x, y]) => chieuDiem3D(x, y, zFloor + 0.02, proj));
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.closePath();
    ctx.clip();
  };

  // Vật liệu bề mặt sàn chân thực (gộp lượt vẽ tối ưu GPU, giữ ổn định 100% khi xoay -> 0 nháy hình!)
  ctx.save();
  clipVaoSan();
  {
    if (loaiSan === 'go-lanh-dao') {
      // Sàn gỗ kỹ thuật ghép ván lệch mạch (staggered planks) 3 sắc độ tự nhiên + mạch nối ngang chân thực
      const plankW = 0.85;
      const plankLen = 3.4;
      const darkTone = isDark ? 'rgba(0, 0, 0, 0.14)' : 'rgba(116, 76, 36, 0.085)';
      const lightTone = isDark ? 'rgba(255, 224, 186, 0.055)' : 'rgba(255, 248, 236, 0.24)';

      ctx.beginPath();
      for (let gy = 0, row = 0; gy < RD - 0.05; gy += plankW, row++) {
        const yEnd = Math.min(RD, gy + plankW);
        const offset = (row % 3) * (plankLen * 0.34);
        for (let gx = -offset, col = 0; gx < RW; gx += plankLen, col++) {
          const x0 = Math.max(0, gx);
          const x1 = Math.min(RW, gx + plankLen);
          if (x1 - x0 < 0.08) continue;
          const variant = (row * 3 + col * 5) % 4;
          if (variant === 0) {
            themTuGiacVaoPath(
              ctx,
              chieuDiem3D(x0, gy, zFloor + 0.015, proj),
              chieuDiem3D(x1, gy, zFloor + 0.015, proj),
              chieuDiem3D(x1, yEnd, zFloor + 0.015, proj),
              chieuDiem3D(x0, yEnd, zFloor + 0.015, proj),
            );
          }
        }
      }
      ctx.fillStyle = darkTone;
      ctx.fill();

      ctx.beginPath();
      for (let gy = 0, row = 0; gy < RD - 0.05; gy += plankW, row++) {
        const yEnd = Math.min(RD, gy + plankW);
        const offset = (row % 3) * (plankLen * 0.34);
        for (let gx = -offset, col = 0; gx < RW; gx += plankLen, col++) {
          const x0 = Math.max(0, gx);
          const x1 = Math.min(RW, gx + plankLen);
          if (x1 - x0 < 0.08) continue;
          const variant = (row * 3 + col * 5) % 4;
          if (variant === 2) {
            themTuGiacVaoPath(
              ctx,
              chieuDiem3D(x0, gy, zFloor + 0.015, proj),
              chieuDiem3D(x1, gy, zFloor + 0.015, proj),
              chieuDiem3D(x1, yEnd, zFloor + 0.015, proj),
              chieuDiem3D(x0, yEnd, zFloor + 0.015, proj),
            );
          }
        }
      }
      ctx.fillStyle = lightTone;
      ctx.fill();

      // Mạch dọc giữa các thanh ván + mạch nối ngang so le
      ctx.beginPath();
      for (let gy = plankW, row = 1; gy < RD - 0.05; gy += plankW, row++) {
        const p1 = chieuDiem3D(0.05, gy, zFloor + 0.02, proj);
        const p2 = chieuDiem3D(RW - 0.05, gy, zFloor + 0.02, proj);
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
      }
      for (let gy = 0, row = 0; gy < RD - 0.05; gy += plankW, row++) {
        const yEnd = Math.min(RD, gy + plankW);
        const offset = (row % 3) * (plankLen * 0.34);
        for (let gx = plankLen - offset; gx < RW - 0.1; gx += plankLen) {
          if (gx <= 0.1) continue;
          const j1 = chieuDiem3D(gx, gy, zFloor + 0.02, proj);
          const j2 = chieuDiem3D(gx, yEnd, zFloor + 0.02, proj);
          ctx.moveTo(j1.x, j1.y);
          ctx.lineTo(j2.x, j2.y);
        }
      }
      ctx.strokeStyle = isDark ? 'rgba(0, 0, 0, 0.24)' : 'rgba(92, 62, 34, 0.13)';
      ctx.lineWidth = 0.6;
      ctx.stroke();
    } else {
      // Gạch porcelain / sàn nâng kỹ thuật cỡ lớn có độ tương phản bề mặt nhẹ và đường ron mảnh chuẩn kiến trúc
      const gridStep = loaiSan === 'ky-thuat' ? 1.45 : 1.8;
      ctx.beginPath();
      for (let gx = 0, ix = 0; gx < RW - 0.08; gx += gridStep, ix++) {
        for (let gy = 0, iy = 0; gy < RD - 0.08; gy += gridStep, iy++) {
          if ((ix + iy) % 2 === 1) {
            themTuGiacVaoPath(
              ctx,
              chieuDiem3D(gx, gy, zFloor + 0.012, proj),
              chieuDiem3D(Math.min(RW, gx + gridStep), gy, zFloor + 0.012, proj),
              chieuDiem3D(Math.min(RW, gx + gridStep), Math.min(RD, gy + gridStep), zFloor + 0.012, proj),
              chieuDiem3D(gx, Math.min(RD, gy + gridStep), zFloor + 0.012, proj),
            );
          }
        }
      }
      ctx.fillStyle = isDark ? 'rgba(255, 255, 255, 0.022)' : 'rgba(18, 46, 44, 0.026)';
      ctx.fill();

      ctx.beginPath();
      for (let gx = gridStep; gx < RW - 0.08; gx += gridStep) {
        const p1 = chieuDiem3D(gx, 0.06, zFloor + 0.02, proj);
        const p2 = chieuDiem3D(gx, RD - 0.06, zFloor + 0.02, proj);
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
      }
      for (let gy = gridStep; gy < RD - 0.08; gy += gridStep) {
        const p1 = chieuDiem3D(0.06, gy, zFloor + 0.02, proj);
        const p2 = chieuDiem3D(RW - 0.06, gy, zFloor + 0.02, proj);
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
      }
      ctx.strokeStyle = palette.slabGrid;
      ctx.lineWidth = 0.62;
      ctx.stroke();
    }
  }
  ctx.restore();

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

  // 2. Phân tách hệ tường bao kiến trúc theo đúng bản vẽ thực tế:
  //    - Chỉ dựng tường đặc ở các đoạn không thuộc khoảng mở hành lang/sảnh (`khoangMoTuongBao`) và không thuộc ô cửa ra vào (`cuaRaVao`)
  //    - Cắt thông minh 360°: tường sau camera cao 3.35m, tường trước hạ gờ cắt 0.24m; đầu hành lang mở & sảnh giữ trống hoàn toàn!
  type CanhTuong = 'bac' | 'nam' | 'tay' | 'dong';
  type DoanThang = { tu: number; den: number };
  type KhoangMoChuan = {
    canh: CanhTuong;
    tu: number;
    den: number;
    kieu: 'mo' | 'lan-can' | 'an';
    nhanLoi?: string;
  };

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

  const layChieuDaiCanh = (canh: CanhTuong) => (canh === 'bac' || canh === 'nam' ? RW : RD);
  const layChieuCaoCanh = (canh: CanhTuong) =>
    canh === 'bac' ? hBac : canh === 'nam' ? hNam : canh === 'tay' ? hTay : hDong;
  const laMatTruocCanh = (canh: CanhTuong) =>
    canh === 'bac' ? fBac >= 0 : canh === 'nam' ? fNam >= 0 : canh === 'tay' ? fTay >= 0 : fDong >= 0;

  const cuaRaVaoList = banVePhong?.cuaRaVao ?? [{ canh: 'tay' as const, viTri: 7.4, rong: 2.2 }];
  const khoangMoRaw: KhoangMoTuongBaoCad[] = banVePhong?.khoangMoTuongBao ?? [];

  const khoangMoByCanh: Record<CanhTuong, KhoangMoChuan[]> = {
    bac: [],
    nam: [],
    tay: [],
    dong: [],
  };
  for (const km of khoangMoRaw) {
    const maxL = layChieuDaiCanh(km.canh);
    const tu = Math.max(0, Math.min(maxL, km.tu ?? 0));
    const den = Math.max(0, Math.min(maxL, km.den ?? maxL));
    if (den - tu > 0.08) {
      khoangMoByCanh[km.canh].push({
        canh: km.canh,
        tu,
        den,
        kieu: km.kieu ?? 'mo',
        nhanLoi: km.nhanLoi,
      });
    }
  }

  // Trừ khoảng mở & ô cửa ra vào khỏi [0, L] để thu được đúng các đoạn tường đặc cần dựng
  const truKhoangTrenCanh = (maxL: number, loaiTru: DoanThang[]): DoanThang[] => {
    if (loaiTru.length === 0) return [{ tu: 0, den: maxL }];
    const sorted = loaiTru
      .map((s) => ({ tu: Math.max(0, Math.min(maxL, s.tu)), den: Math.max(0, Math.min(maxL, s.den)) }))
      .filter((s) => s.den - s.tu > 0.06)
      .sort((a, b) => a.tu - b.tu);
    const merged: DoanThang[] = [];
    for (const seg of sorted) {
      const prev = merged[merged.length - 1];
      if (prev && seg.tu <= prev.den + 0.02) {
        prev.den = Math.max(prev.den, seg.den);
      } else {
        merged.push({ ...seg });
      }
    }
    const res: DoanThang[] = [];
    let cur = 0;
    for (const m of merged) {
      if (m.tu - cur >= 0.12) res.push({ tu: cur, den: m.tu });
      cur = Math.max(cur, m.den);
    }
    if (maxL - cur >= 0.12) res.push({ tu: cur, den: maxL });
    return res;
  };

  const doanTuongDac: Record<CanhTuong, DoanThang[]> = {
    bac: [],
    nam: [],
    tay: [],
    dong: [],
  };
  for (const canh of ['bac', 'nam', 'tay', 'dong'] as const) {
    const maxL = layChieuDaiCanh(canh);
    const cuts: DoanThang[] = [
      ...khoangMoByCanh[canh].map((k) => ({ tu: k.tu, den: k.den })),
      ...cuaRaVaoList
        .filter((d) => d.canh === canh)
        .map((d) => ({ tu: d.viTri, den: Math.min(maxL, d.viTri + d.rong) })),
    ];
    doanTuongDac[canh] = truKhoangTrenCanh(maxL, cuts);
  }

  // Cắt cửa sổ bám khít theo đúng các đoạn tường đặc (tuyệt đối không nổi kính trên khoảng mở hay cửa ra vào)
  const cuaSoRaw = banVePhong?.cuaSo ?? [
    { canh: 'bac' as const, tu: 2.2, den: 5.0 },
    { canh: 'bac' as const, tu: 6.6, den: 9.4 },
    { canh: 'bac' as const, tu: 11.0, den: 13.8 },
  ];
  const cuaSoList: Array<{ canh: CanhTuong; tu: number; den: number }> = [];
  for (const cs of cuaSoRaw) {
    for (const seg of doanTuongDac[cs.canh]) {
      const a = Math.max(cs.tu, seg.tu + 0.08);
      const b = Math.min(cs.den, seg.den - 0.08);
      if (b - a >= 0.35) {
        cuaSoList.push({ canh: cs.canh, tu: a, den: b });
      }
    }
  }

  // Vệt nắng tự nhiên chuyển sắc tan dần mềm mại chiếu vào từ cửa sổ trên cả 4 phía chuẩn CAD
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

  // Bóng chân tường AO mềm CHỈ bám theo đúng các đoạn tường đặc thực sự tồn tại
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
  for (const s of doanTuongDac.bac) {
    veAoCanh([[s.tu, 0], [s.den, 0], [s.den, 0.65], [s.tu, 0.65]], hBac);
  }
  for (const s of doanTuongDac.nam) {
    veAoCanh([[s.tu, RD - 0.65], [s.den, RD - 0.65], [s.den, RD], [s.tu, RD]], hNam);
  }
  for (const s of doanTuongDac.tay) {
    veAoCanh([[0, s.tu], [0.65, s.tu], [0.65, s.den], [0, s.den]], hTay);
  }
  for (const s of doanTuongDac.dong) {
    veAoCanh([[RW - 0.65, s.tu], [RW, s.tu], [RW, s.den], [RW - 0.65, s.den]], hDong);
  }

  // Mép sàn chỉ dẫn lối mở (nét đứt kiến trúc tinh tế + dải chuyển tiếp mềm ở đúng các đoạn hành lang/sảnh mở)
  for (const canh of ['bac', 'nam', 'tay', 'dong'] as const) {
    for (const km of khoangMoByCanh[canh]) {
      if (km.kieu !== 'mo') continue;
      const pStart =
        canh === 'bac'
          ? chieuDiem3D(km.tu, 0.03, zFloor + 0.03, proj)
          : canh === 'nam'
            ? chieuDiem3D(km.tu, RD - 0.03, zFloor + 0.03, proj)
            : canh === 'tay'
              ? chieuDiem3D(0.03, km.tu, zFloor + 0.03, proj)
              : chieuDiem3D(RW - 0.03, km.tu, zFloor + 0.03, proj);
      const pEnd =
        canh === 'bac'
          ? chieuDiem3D(km.den, 0.03, zFloor + 0.03, proj)
          : canh === 'nam'
            ? chieuDiem3D(km.den, RD - 0.03, zFloor + 0.03, proj)
            : canh === 'tay'
              ? chieuDiem3D(0.03, km.den, zFloor + 0.03, proj)
              : chieuDiem3D(RW - 0.03, km.den, zFloor + 0.03, proj);
      const stripPoly: Diem2D[] =
        canh === 'bac'
          ? [[km.tu, 0], [km.den, 0], [km.den, 0.34], [km.tu, 0.34]]
          : canh === 'nam'
            ? [[km.tu, RD - 0.34], [km.den, RD - 0.34], [km.den, RD], [km.tu, RD]]
            : canh === 'tay'
              ? [[0, km.tu], [0.34, km.tu], [0.34, km.den], [0, km.den]]
              : [[RW - 0.34, km.tu], [RW, km.tu], [RW, km.den], [RW - 0.34, km.den]];
      veDaGiac2D(
        ctx,
        stripPoly.map(([x, y]) => chieuDiem3D(x, y, zFloor + 0.022, proj)),
        isDark ? 'rgba(226, 232, 240, 0.045)' : 'rgba(15, 23, 42, 0.035)',
      );
      ctx.save();
      ctx.setLineDash([6, 5]);
      ctx.beginPath();
      ctx.moveTo(pStart.x, pStart.y);
      ctx.lineTo(pEnd.x, pEnd.y);
      ctx.strokeStyle = isDark ? 'rgba(203, 213, 225, 0.38)' : 'rgba(51, 65, 85, 0.30)';
      ctx.lineWidth = 1.25;
      ctx.stroke();
      ctx.restore();
    }
  }

  // Chi tiết mặt trong từng đoạn tường đặc (len chân tường + cửa sổ kính có đố nhôm, không vẽ cửa giả lên tường!)
  const veChiTietDoanTuong = (canh: CanhTuong, tu: number, den: number, h: number) => {
    if (laMatBang2D || h <= curbH + 0.2) return;
    const detailAlpha = Math.min(1, Math.max(0, (h - 2.65) / 0.52));

    // Len chân tường bám đúng đoạn tường đặc [tu, den]
    if (canh === 'bac') {
      veDaGiac2D(
        ctx,
        [
          chieuDiem3D(tu, 0.02, 0, proj),
          chieuDiem3D(den, 0.02, 0, proj),
          chieuDiem3D(den, 0.02, 0.2, proj),
          chieuDiem3D(tu, 0.02, 0.2, proj),
        ],
        palette.slabSideDark,
      );
    } else if (canh === 'nam') {
      veDaGiac2D(
        ctx,
        [
          chieuDiem3D(tu, RD - 0.02, 0, proj),
          chieuDiem3D(den, RD - 0.02, 0, proj),
          chieuDiem3D(den, RD - 0.02, 0.2, proj),
          chieuDiem3D(tu, RD - 0.02, 0.2, proj),
        ],
        palette.slabSideDark,
      );
    } else if (canh === 'tay') {
      veDaGiac2D(
        ctx,
        [
          chieuDiem3D(0.02, tu, 0, proj),
          chieuDiem3D(0.02, den, 0, proj),
          chieuDiem3D(0.02, den, 0.2, proj),
          chieuDiem3D(0.02, tu, 0.2, proj),
        ],
        palette.slabSideDark,
      );
    } else {
      veDaGiac2D(
        ctx,
        [
          chieuDiem3D(RW - 0.02, tu, 0, proj),
          chieuDiem3D(RW - 0.02, den, 0, proj),
          chieuDiem3D(RW - 0.02, den, 0.2, proj),
          chieuDiem3D(RW - 0.02, tu, 0.2, proj),
        ],
        palette.slabSideDark,
      );
    }

    if (detailAlpha <= 0.02) return;
    ctx.save();
    ctx.globalAlpha = detailAlpha;

    for (const cs of cuaSoList) {
      if (cs.canh !== canh) continue;
      if (cs.tu < tu - 0.05 || cs.den > den + 0.05) continue;

      const winPt = (s: number, z: number, inset = 0.04) =>
        canh === 'bac'
          ? chieuDiem3D(s, inset, z, proj)
          : canh === 'nam'
            ? chieuDiem3D(s, RD - inset, z, proj)
            : canh === 'tay'
              ? chieuDiem3D(inset, s, z, proj)
              : chieuDiem3D(RW - inset, s, z, proj);

      // Khung bao nhôm Xingfa xám đậm lõm sâu + bệ cửa sổ kiến trúc nổi nhẹ phía dưới
      const fPts = [
        winPt(cs.tu - 0.06, 1.0, 0.03),
        winPt(cs.den + 0.06, 1.0, 0.03),
        winPt(cs.den + 0.06, 2.9, 0.03),
        winPt(cs.tu - 0.06, 2.9, 0.03),
      ];
      veDaGiac2D(
        ctx,
        fPts,
        isDark ? '#1a232d' : '#3d4f58',
        isDark ? 'rgba(255,255,255,0.14)' : 'rgba(15,28,34,0.22)',
        0.8,
      );

      // Mặt kính cường lực chuyển sắc bầu trời thực tế (sáng trong trên đỉnh -> sâu dịu gần bệ cửa)
      const wPts = [
        winPt(cs.tu, 1.08, 0.045),
        winPt(cs.den, 1.08, 0.045),
        winPt(cs.den, 2.83, 0.045),
        winPt(cs.tu, 2.83, 0.045),
      ];
      const wGrad = ctx.createLinearGradient(wPts[3].x, wPts[3].y, wPts[0].x, wPts[0].y);
      if (isDark) {
        wGrad.addColorStop(0, '#5a94b0');
        wGrad.addColorStop(0.45, '#3b6c88');
        wGrad.addColorStop(1, '#22455c');
      } else {
        wGrad.addColorStop(0, '#cde6f2');
        wGrad.addColorStop(0.5, '#9ec9de');
        wGrad.addColorStop(1, '#75aac6');
      }
      veDaGiac2D(ctx, wPts, wGrad);

      // Dải bóng hõm đỉnh ô cửa sổ (recess top lintel shadow) tạo độ dày tường thực sự
      const rTop0 = winPt(cs.tu, 2.64, 0.045);
      const rTop1 = winPt(cs.den, 2.64, 0.045);
      veDaGiac2D(
        ctx,
        [rTop0, rTop1, wPts[2], wPts[3]],
        isDark ? 'rgba(4, 12, 20, 0.42)' : 'rgba(16, 42, 56, 0.16)',
      );

      // Hai vệt phản chiếu ánh trời chéo mềm (1 dải rộng + 1 dải mảnh sắc nét)
      veDaGiac2D(
        ctx,
        [
          { x: lerp(wPts[3].x, wPts[2].x, 0.06), y: lerp(wPts[3].y, wPts[2].y, 0.06), depth: 0 },
          { x: lerp(wPts[3].x, wPts[2].x, 0.34), y: lerp(wPts[3].y, wPts[2].y, 0.34), depth: 0 },
          { x: lerp(wPts[0].x, wPts[1].x, 0.16), y: lerp(wPts[0].y, wPts[1].y, 0.16), depth: 0 },
          { x: lerp(wPts[0].x, wPts[1].x, 0.0), y: lerp(wPts[0].y, wPts[1].y, 0.0), depth: 0 },
        ],
        isDark ? 'rgba(218, 244, 255, 0.14)' : 'rgba(255, 255, 255, 0.34)',
      );
      if (cs.den - cs.tu >= 2.4) {
        veDaGiac2D(
          ctx,
          [
            { x: lerp(wPts[3].x, wPts[2].x, 0.44), y: lerp(wPts[3].y, wPts[2].y, 0.44), depth: 0 },
            { x: lerp(wPts[3].x, wPts[2].x, 0.54), y: lerp(wPts[3].y, wPts[2].y, 0.54), depth: 0 },
            { x: lerp(wPts[0].x, wPts[1].x, 0.36), y: lerp(wPts[0].y, wPts[1].y, 0.36), depth: 0 },
            { x: lerp(wPts[0].x, wPts[1].x, 0.28), y: lerp(wPts[0].y, wPts[1].y, 0.28), depth: 0 },
          ],
          isDark ? 'rgba(218, 244, 255, 0.09)' : 'rgba(255, 255, 255, 0.22)',
        );
      }

      // Hệ đố nhôm đứng + thanh ngang transom trên chuẩn cửa sổ bệnh viện hiện đại
      const mullions = Math.max(1, Math.floor((cs.den - cs.tu) / 2.2));
      ctx.beginPath();
      for (let m = 1; m < mullions; m++) {
        const mv = lerp(cs.tu, cs.den, m / mullions);
        const mBot = winPt(mv, 1.06, 0.055);
        const mTop = winPt(mv, 2.85, 0.055);
        ctx.moveTo(mBot.x, mBot.y);
        ctx.lineTo(mTop.x, mTop.y);
      }
      const tr0 = winPt(cs.tu, 2.38, 0.055);
      const tr1 = winPt(cs.den, 2.38, 0.055);
      ctx.moveTo(tr0.x, tr0.y);
      ctx.lineTo(tr1.x, tr1.y);
      ctx.strokeStyle = isDark ? 'rgba(203, 218, 232, 0.52)' : 'rgba(42, 60, 70, 0.62)';
      ctx.lineWidth = 1.05;
      ctx.stroke();

      // Gờ bệ cửa sổ (windowsill ledge) bắt sáng mảnh chạy dọc đáy khung
      const sL0 = winPt(cs.tu - 0.08, 1.03, 0.09);
      const sL1 = winPt(cs.den + 0.08, 1.03, 0.09);
      ctx.beginPath();
      ctx.moveTo(sL0.x, sL0.y);
      ctx.lineTo(sL1.x, sL1.y);
      ctx.strokeStyle = isDark ? 'rgba(226, 236, 246, 0.45)' : 'rgba(255, 255, 255, 0.92)';
      ctx.lineWidth = 1.35;
      ctx.stroke();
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
    zBot = zFloor,
  ) => {
    const mid = chieuDiem3D(cx, cy, (zBot + h) * 0.5, proj);
    const piece: WallPiece = {
      depth: mid.depth,
      isFront,
      draw: () => {
        veKhoiDaGiac3D(ctx, poly, zBot, h, proj, palette, {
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

  // Trụ góc tường: CHỈ dựng ở các góc thực sự có ít nhất 1 đoạn tường đặc chạm tới!
  const chamDau = (canh: CanhTuong) => doanTuongDac[canh].some((s) => s.tu <= 0.08);
  const chamCuoi = (canh: CanhTuong) => {
    const maxL = layChieuDaiCanh(canh);
    return doanTuongDac[canh].some((s) => s.den >= maxL - 0.08);
  };

  const cornersSpec: Array<{
    active: boolean;
    poly: Diem2D[];
    cx: number;
    cy: number;
    h: number;
    isFront: boolean;
  }> = [
    {
      active: chamDau('bac') || chamDau('tay'),
      poly: [[-WT, -WT], [0, -WT], [0, 0], [-WT, 0]],
      cx: -WT * 0.5,
      cy: -WT * 0.5,
      h: Math.max(chamDau('bac') ? hBac : 0, chamDau('tay') ? hTay : 0),
      isFront: (chamDau('bac') ? fBac >= 0 : true) && (chamDau('tay') ? fTay >= 0 : true),
    },
    {
      active: chamCuoi('bac') || chamDau('dong'),
      poly: [[RW, -WT], [RW + WT, -WT], [RW + WT, 0], [RW, 0]],
      cx: RW + WT * 0.5,
      cy: -WT * 0.5,
      h: Math.max(chamCuoi('bac') ? hBac : 0, chamDau('dong') ? hDong : 0),
      isFront: (chamCuoi('bac') ? fBac >= 0 : true) && (chamDau('dong') ? fDong >= 0 : true),
    },
    {
      active: chamDau('nam') || chamCuoi('tay'),
      poly: [[-WT, RD], [0, RD], [0, RD + WT], [-WT, RD + WT]],
      cx: -WT * 0.5,
      cy: RD + WT * 0.5,
      h: Math.max(chamDau('nam') ? hNam : 0, chamCuoi('tay') ? hTay : 0),
      isFront: (chamDau('nam') ? fNam >= 0 : true) && (chamCuoi('tay') ? fTay >= 0 : true),
    },
    {
      active: chamCuoi('nam') || chamCuoi('dong'),
      poly: [[RW, RD], [RW + WT, RD], [RW + WT, RD + WT], [RW, RD + WT]],
      cx: RW + WT * 0.5,
      cy: RD + WT * 0.5,
      h: Math.max(chamCuoi('nam') ? hNam : 0, chamCuoi('dong') ? hDong : 0),
      isFront: (chamCuoi('nam') ? fNam >= 0 : true) && (chamCuoi('dong') ? fDong >= 0 : true),
    },
  ];
  for (const c of cornersSpec) {
    if (!c.active) continue;
    themDoanTuong(c.poly, c.cx, c.cy, c.h, c.isFront, palette.wallFaceMid);
  }

  // Hàm dựng đa giác tường dọc theo từng đoạn [tu, den] của mỗi cạnh
  const taoPolyCanh = (canh: CanhTuong, tu: number, den: number, day = WT): { poly: Diem2D[]; cx: number; cy: number } => {
    if (canh === 'bac') {
      return {
        poly: [[tu, -day], [den, -day], [den, 0], [tu, 0]],
        cx: (tu + den) * 0.5,
        cy: -day * 0.5,
      };
    }
    if (canh === 'nam') {
      return {
        poly: [[tu, RD], [den, RD], [den, RD + day], [tu, RD + day]],
        cx: (tu + den) * 0.5,
        cy: RD + day * 0.5,
      };
    }
    if (canh === 'tay') {
      return {
        poly: [[-day, tu], [0, tu], [0, den], [-day, den]],
        cx: -day * 0.5,
        cy: (tu + den) * 0.5,
      };
    }
    return {
      poly: [[RW, tu], [RW + day, tu], [RW + day, den], [RW, den]],
      cx: RW + day * 0.5,
      cy: (tu + den) * 0.5,
    };
  };

  // Dựng từng đoạn tường đặc trên 4 cạnh
  for (const canh of ['bac', 'nam', 'tay', 'dong'] as const) {
    const h = layChieuCaoCanh(canh);
    const isFront = laMatTruocCanh(canh);
    const sideFill = canh === 'bac' || canh === 'nam' ? palette.wallFaceSun : palette.wallFaceMid;
    for (const seg of doanTuongDac[canh]) {
      const { poly, cx, cy } = taoPolyCanh(canh, seg.tu, seg.den);
      themDoanTuong(poly, cx, cy, h, isFront, sideFill, () => veChiTietDoanTuong(canh, seg.tu, seg.den, h));
    }
  }

  // Dựng các đoạn tường bao bổ sung dọc mép sàn giật cấp / vát chéo 45° (hỗ trợ tường đặc, cửa sổ kính, vách kính mặt dựng & lan can Thông tầng!)
  const extraEdgeLabels: Array<{ x: number; y: number; inX: number; inY: number; nhan: string }> = [];
  for (const tb of banVePhong?.tuongNgoaiBoSung ?? []) {
    const h = layChieuCaoCanh(tb.canh);
    const isFront = laMatTruocCanh(tb.canh);
    const sideFill = tb.canh === 'bac' || tb.canh === 'nam' ? palette.wallFaceSun : palette.wallFaceMid;
    const dx = tb.x2 - tb.x1;
    const dy = tb.y2 - tb.y1;
    const len = Math.hypot(dx, dy);
    if (len < 0.1) continue;
    const ux = dx / len;
    const uy = dy / len;
    // Vector pháp tuyến hướng ra ngoài tâm phòng
    let nx = -uy;
    let ny = ux;
    const midX = (tb.x1 + tb.x2) * 0.5;
    const midY = (tb.y1 + tb.y2) * 0.5;
    if (nx * (midX - RW * 0.5) + ny * (midY - RD * 0.5) < 0) {
      nx = -nx;
      ny = -ny;
    }

    if (tb.nhanLoi) {
      extraEdgeLabels.push({
        x: midX + nx * 1.15,
        y: midY + ny * 1.15,
        inX: midX,
        inY: midY,
        nhan: tb.nhanLoi,
      });
    }

    if (tb.loai === 'lan-can') {
      const bays = Math.max(1, Math.round(len / 2.6));
      for (let b = 0; b < bays; b++) {
        const t0 = b / bays;
        const t1 = (b + 1) / bays;
        const sx1 = tb.x1 + dx * t0;
        const sy1 = tb.y1 + dy * t0;
        const sx2 = tb.x1 + dx * t1;
        const sy2 = tb.y1 + dy * t1;
        const bcx = (sx1 + sx2) * 0.5;
        const bcy = (sy1 + sy2) * 0.5;
        const subLen = len / bays;
        const angDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
        const mid = chieuDiem3D(bcx, bcy, 0.56, proj);
        const piece: WallPiece = {
          depth: mid.depth,
          isFront,
          draw: () => {
            veHopXoay3D(ctx, bcx, bcy, subLen, 0.16, zFloor, 0.14, angDeg, proj, palette, palette.wallCapInt, palette.slabSideMid);
            veHopXoay3D(
              ctx,
              bcx,
              bcy,
              Math.max(0.2, subLen - 0.08),
              0.07,
              0.14,
              1.02,
              angDeg,
              proj,
              palette,
              isDark ? 'rgba(125, 211, 252, 0.42)' : 'rgba(186, 230, 253, 0.58)',
              isDark ? 'rgba(56, 189, 248, 0.24)' : 'rgba(125, 211, 252, 0.34)',
              isDark ? 'rgba(186, 230, 253, 0.48)' : 'rgba(14, 116, 144, 0.42)',
            );
            veHopXoay3D(ctx, bcx, bcy, subLen, 0.11, 1.02, 1.09, angDeg, proj, palette, isDark ? '#cbd5e1' : '#64748b', isDark ? '#94a3b8' : '#475569');
          },
        };
        if (!laMatBang2D && isFront) frontCurbs.push(piece);
        else backWalls.push(piece);
      }
      continue;
    }

    if (tb.loai === 'kinh') {
      // Mặt dựng kính cường lực khung nhôm (vát 45° Lối vào chính / mặt tiền Khu VIP / cánh chéo)
      const hGlass = laMatBang2D ? wallH : Math.max(curbH + 0.1, h > curbH + 0.5 ? wallH : 0.42);
      const bays = Math.max(1, Math.round(len / 2.4));
      const angDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
      for (let b = 0; b < bays; b++) {
        const t0 = b / bays;
        const t1 = (b + 1) / bays;
        const bcx = tb.x1 + dx * ((t0 + t1) * 0.5);
        const bcy = tb.y1 + dy * ((t0 + t1) * 0.5);
        const subLen = len / bays;
        const mid = chieuDiem3D(bcx, bcy, hGlass * 0.5, proj);
        const piece: WallPiece = {
          depth: mid.depth,
          isFront,
          draw: () => {
            veHopXoay3D(ctx, bcx, bcy, subLen, 0.22, zFloor, Math.min(0.24, hGlass), angDeg, proj, palette, palette.wallCapExt, palette.slabSideDark);
            if (hGlass > 0.3) {
              veHopXoay3D(
                ctx,
                bcx,
                bcy,
                Math.max(0.2, subLen - 0.1),
                0.1,
                0.24,
                hGlass - 0.08,
                angDeg,
                proj,
                palette,
                isDark ? 'rgba(125, 211, 252, 0.38)' : 'rgba(186, 230, 253, 0.56)',
                isDark ? 'rgba(56, 189, 248, 0.24)' : 'rgba(125, 211, 252, 0.38)',
                isDark ? 'rgba(186, 230, 253, 0.55)' : 'rgba(14, 116, 144, 0.45)',
              );
              veHopXoay3D(ctx, bcx, bcy, subLen, 0.22, hGlass - 0.08, hGlass, angDeg, proj, palette, palette.wallCapExt, palette.slabSideDark);
            }
          },
        };
        if (!laMatBang2D && isFront) frontCurbs.push(piece);
        else backWalls.push(piece);
      }
      continue;
    }

    const halfT = WT * 0.5;
    const poly: Diem2D[] = [
      [tb.x1 - nx * halfT, tb.y1 - ny * halfT],
      [tb.x2 - nx * halfT, tb.y2 - ny * halfT],
      [tb.x2 + nx * halfT, tb.y2 + ny * halfT],
      [tb.x1 + nx * halfT, tb.y1 + ny * halfT],
    ];
    themDoanTuong(poly, midX, midY, h, isFront, sideFill, () => {
      if (!tb.coCuaSo) return;
      if (laMatBang2D || h <= curbH + 0.3) {
        // Thanh kính cửa sổ xanh dương nhạt trên đỉnh gờ tường cắt chéo 45°
        const margin = Math.min(0.8, len * 0.14);
        if (len - margin * 2 > 0.6) {
          const w1x = tb.x1 + ux * margin;
          const w1y = tb.y1 + uy * margin;
          const w2x = tb.x2 - ux * margin;
          const w2y = tb.y2 - uy * margin;
          const wPoly: Diem2D[] = [
            [w1x - nx * 0.14, w1y - ny * 0.14],
            [w2x - nx * 0.14, w2y - ny * 0.14],
            [w2x + nx * 0.14, w2y + ny * 0.14],
            [w1x + nx * 0.14, w1y + ny * 0.14],
          ];
          veDaGiac2D(
            ctx,
            wPoly.map(([x, y]) => chieuDiem3D(x, y, h + 0.035, proj)),
            palette.glassSunTop,
            isDark ? '#38bdf8' : '#0284c7',
            1.25,
          );
        }
      } else if (h > 2.65) {
        const margin = Math.min(0.8, len * 0.14);
        if (len - margin * 2 > 0.6) {
          const w1x = tb.x1 + ux * margin - nx * (halfT + 0.03);
          const w1y = tb.y1 + uy * margin - ny * (halfT + 0.03);
          const w2x = tb.x2 - ux * margin - nx * (halfT + 0.03);
          const w2y = tb.y2 - uy * margin - ny * (halfT + 0.03);
          veDaGiac2D(
            ctx,
            [
              chieuDiem3D(w1x, w1y, 1.05, proj),
              chieuDiem3D(w2x, w2y, 1.05, proj),
              chieuDiem3D(w2x, w2y, 2.85, proj),
              chieuDiem3D(w1x, w1y, 2.85, proj),
            ],
            palette.glassSunTop,
            palette.wallCapExt,
            1.1,
          );
        }
      }
    });
  }

  // Dựng khung bao cửa 2 bên (jambs) + ngưỡng sàn cho các ô cửa ra vào `cuaRaVao`
  // (Dầm trên `lintel` sẽ đưa vào `roomQueue` để sắp chiều sâu đúng phía trên cánh cửa mở 3D!)
  const doorFrameColorTop = isDark ? '#7d92a4' : '#475569';
  const doorFrameColorSide = isDark ? '#475569' : '#64748b';
  const doorLintels: Array<{
    poly: Diem2D[];
    cx: number;
    cy: number;
    zBot: number;
    zTop: number;
    sideFill: string;
    isFront: boolean;
  }> = [];
  for (const door of cuaRaVaoList) {
    const maxL = layChieuDaiCanh(door.canh);
    const a0 = Math.max(0, Math.min(maxL, door.viTri));
    const a1 = Math.max(a0, Math.min(maxL, door.viTri + door.rong));
    if (a1 - a0 < 0.3) continue;
    const h = layChieuCaoCanh(door.canh);
    const isFront = laMatTruocCanh(door.canh);
    const sideFill = door.canh === 'bac' || door.canh === 'nam' ? palette.wallFaceSun : palette.wallFaceMid;
    const lintelZ = 2.34;
    const jambH = Math.min(h, lintelZ);

    // Ngưỡng cửa thanh mảnh trên sàn
    const threshPoly: Diem2D[] =
      door.canh === 'bac'
        ? [[a0, -WT * 0.85], [a1, -WT * 0.85], [a1, 0.08], [a0, 0.08]]
        : door.canh === 'nam'
          ? [[a0, RD - 0.08], [a1, RD - 0.08], [a1, RD + WT * 0.85], [a0, RD + WT * 0.85]]
          : door.canh === 'tay'
            ? [[-WT * 0.85, a0], [0.08, a0], [0.08, a1], [-WT * 0.85, a1]]
            : [[RW - 0.08, a0], [RW + WT * 0.85, a0], [RW + WT * 0.85, a1], [RW - 0.08, a1]];
    veDaGiac2D(
      ctx,
      threshPoly.map(([x, y]) => chieuDiem3D(x, y, zFloor + 0.026, proj)),
      isDark ? 'rgba(148, 163, 184, 0.22)' : 'rgba(71, 85, 105, 0.16)',
    );

    // 2 thanh khung bao (jambs) đứng sát 2 mép cắt của tường
    for (const jPos of [a0, a1 - 0.08]) {
      const { poly, cx, cy } = taoPolyCanh(door.canh, jPos, jPos + 0.08, WT * 0.88);
      const mid = chieuDiem3D(cx, cy, jambH * 0.5, proj);
      const piece: WallPiece = {
        depth: mid.depth,
        isFront,
        draw: () => {
          veKhoiDaGiac3D(ctx, poly, zFloor, jambH, proj, palette, {
            topFill: doorFrameColorTop,
            sideFillOverride: doorFrameColorSide,
          });
        },
      };
      if (!laMatBang2D && isFront) frontCurbs.push(piece);
      else backWalls.push(piece);
    }

    // Dầm tường (lintel) phía trên ô cửa khi tường đang dựng cao (3D phía sau camera)
    if (!laMatBang2D && h > lintelZ + 0.14) {
      const { poly, cx, cy } = taoPolyCanh(door.canh, a0, a1);
      doorLintels.push({ poly, cx, cy, zBot: lintelZ, zTop: h, sideFill, isFront });
    }
  }

  // Dựng lan can kính cường lực + tay vịn kim loại cho các cạnh tiếp giáp Thông tầng (`kieu: 'lan-can'`)
  for (const canh of ['bac', 'nam', 'tay', 'dong'] as const) {
    const isFront = laMatTruocCanh(canh);
    for (const km of khoangMoByCanh[canh]) {
      if (km.kieu !== 'lan-can') continue;
      const span = km.den - km.tu;
      const bays = Math.max(1, Math.round(span / 2.6));
      for (let b = 0; b < bays; b++) {
        const t0 = lerp(km.tu, km.den, b / bays);
        const t1 = lerp(km.tu, km.den, (b + 1) / bays);
        const midCoord = (t0 + t1) * 0.5;
        const cx = canh === 'bac' || canh === 'nam' ? midCoord : canh === 'tay' ? -0.09 : RW + 0.09;
        const cy = canh === 'tay' || canh === 'dong' ? midCoord : canh === 'bac' ? -0.09 : RD + 0.09;
        const mid = chieuDiem3D(cx, cy, 0.56, proj);
        const piece: WallPiece = {
          depth: mid.depth,
          isFront,
          draw: () => {
            const curbBase = taoPolyCanh(canh, t0, t1, 0.18);
            veKhoiDaGiac3D(ctx, curbBase.poly, zFloor, 0.14, proj, palette, {
              topFill: palette.wallCapInt,
              sideFillOverride: palette.slabSideMid,
            });
            const glassPoly = taoPolyCanh(canh, t0 + 0.04, t1 - 0.04, 0.07);
            veKhoiDaGiac3D(ctx, glassPoly.poly, 0.14, 1.02, proj, palette, {
              topFill: isDark ? 'rgba(125, 211, 252, 0.42)' : 'rgba(186, 230, 253, 0.58)',
              sideFillOverride: isDark ? 'rgba(56, 189, 248, 0.24)' : 'rgba(125, 211, 252, 0.34)',
              topStroke: isDark ? 'rgba(186, 230, 253, 0.5)' : 'rgba(14, 116, 144, 0.45)',
              topStrokeWidth: 0.9,
            });
            const railPoly = taoPolyCanh(canh, t0, t1, 0.11);
            veKhoiDaGiac3D(ctx, railPoly.poly, 1.02, 1.09, proj, palette, {
              topFill: isDark ? '#cbd5e1' : '#64748b',
              sideFillOverride: isDark ? '#94a3b8' : '#475569',
            });
            // Trụ inox mảnh chia ô kính
            const postPts = b === bays - 1 ? [t0, t1 - 0.07] : [t0];
            for (const pPos of postPts) {
              const post = taoPolyCanh(canh, pPos, pPos + 0.07, 0.12);
              veKhoiDaGiac3D(ctx, post.poly, 0.14, 1.04, proj, palette, {
                topFill: isDark ? '#cbd5e1' : '#64748b',
                sideFillOverride: isDark ? '#64748b' : '#475569',
              });
            }
          },
        };
        if (!laMatBang2D && isFront) frontCurbs.push(piece);
        else backWalls.push(piece);
      }
    }
  }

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

  // Hàm vẽ cung mở cửa CAD 90° thanh mảnh trung tính (dùng chung cho cả cửa chính & cửa nội bộ)
  const doorArcStroke = isDark ? 'rgba(203, 213, 225, 0.44)' : 'rgba(51, 65, 85, 0.38)';
  const doorArcFill = isDark ? 'rgba(203, 213, 225, 0.055)' : 'rgba(51, 65, 85, 0.045)';
  const doorLeafTop = isDark ? '#8a735b' : '#d8bc94';
  const doorLeafSide = isDark ? '#5c4b3a' : '#ad8d63';
  const doorLeafStroke = isDark ? 'rgba(255, 255, 255, 0.18)' : 'rgba(68, 48, 28, 0.28)';

  const veCungCuaDon = (
    hx: number,
    hy: number,
    tx: number,
    ty: number,
    nx: number,
    ny: number,
    r: number,
    zArc: number,
  ) => {
    const steps = 12;
    const arcPts: DiemChieu2D[] = [];
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * (Math.PI * 0.5);
      const wx = hx + (tx * Math.cos(a) + nx * Math.sin(a)) * r;
      const wy = hy + (ty * Math.cos(a) + ny * Math.sin(a)) * r;
      arcPts.push(chieuDiem3D(wx, wy, zArc, proj));
    }
    const hingePt = chieuDiem3D(hx, hy, zArc, proj);
    const open90Pt = arcPts[arcPts.length - 1];
    ctx.save();
    veDaGiac2D(ctx, [hingePt, ...arcPts], doorArcFill);
    if (laMatBang2D) {
      ctx.beginPath();
      ctx.moveTo(hingePt.x, hingePt.y);
      ctx.lineTo(open90Pt.x, open90Pt.y);
      ctx.strokeStyle = isDark ? 'rgba(226, 232, 240, 0.72)' : 'rgba(30, 41, 59, 0.68)';
      ctx.lineWidth = 1.9;
      ctx.stroke();
    }
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(arcPts[0].x, arcPts[0].y);
    for (let i = 1; i < arcPts.length; i++) {
      ctx.lineTo(arcPts[i].x, arcPts[i].y);
    }
    ctx.strokeStyle = doorArcStroke;
    ctx.lineWidth = 1.1;
    ctx.stroke();
    ctx.restore();
  };

  // Vẽ cung mở cửa CAD trên sàn cho toàn bộ `cuaRaVao` (tự động 2 cánh đối xứng nếu cửa rộng >= 1.65m)
  for (const door of cuaRaVaoList) {
    const maxL = layChieuDaiCanh(door.canh);
    const a0 = Math.max(0, Math.min(maxL, door.viTri));
    const a1 = Math.max(a0, Math.min(maxL, door.viTri + door.rong));
    const span = a1 - a0;
    if (span < 0.3) continue;
    const zDoor = zFloor + 0.05;
    const doiCanh = span >= 1.65;
    const [sx, sy, tx, ty, nx, ny] =
      door.canh === 'tay'
        ? [0.02, a0, 0, 1, 1, 0]
        : door.canh === 'dong'
          ? [RW - 0.02, a0, 0, 1, -1, 0]
          : door.canh === 'bac'
            ? [a0, 0.02, 1, 0, 0, 1]
            : [a0, RD - 0.02, 1, 0, 0, -1];
    if (doiCanh) {
      const half = span * 0.5;
      veCungCuaDon(sx, sy, tx, ty, nx, ny, half, zDoor);
      veCungCuaDon(sx + tx * span, sy + ty * span, -tx, -ty, nx, ny, half, zDoor);
    } else {
      veCungCuaDon(sx, sy, tx, ty, nx, ny, span, zDoor);
    }
  }

  // Vẽ cung mở cửa CAD trên sàn cho toàn bộ cửa nội bộ từng phòng (`cuaNoiBo`)
  const cuaNoiBoList: CuaNoiBoPhongCad[] = banVePhong?.cuaNoiBo ?? [];
  const layVectorHuong = (huong: CuaNoiBoPhongCad['huongMo']): [number, number] =>
    huong === 'bac' ? [0, -1] : huong === 'nam' ? [0, 1] : huong === 'tay' ? [-1, 0] : [1, 0];

  for (const cn of cuaNoiBoList) {
    const dx = cn.x2 - cn.x1;
    const dy = cn.y2 - cn.y1;
    const span = Math.hypot(dx, dy);
    if (span < 0.25) continue;
    const tx = dx / span;
    const ty = dy / span;
    const [nx, ny] = layVectorHuong(cn.huongMo);
    const zArc = zFloor + 0.045;
    if (cn.doiCanh) {
      const half = span * 0.5;
      veCungCuaDon(cn.x1, cn.y1, tx, ty, nx, ny, half, zArc);
      veCungCuaDon(cn.x2, cn.y2, -tx, -ty, nx, ny, half, zArc);
    } else {
      veCungCuaDon(cn.x1, cn.y1, tx, ty, nx, ny, span, zArc);
    }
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
          const midX = (sx1 + sx2) * 0.5;
          const midY = (sy1 + sy2) * 0.5;
          if (seg.loai === 'kinh') {
            // Vách kính quan sát kiến trúc hiện đại: tường bệ dưới + nẹp nhôm đen + kính cường lực kèm dải decal mờ ngang tầm mắt
            veHopXoay3D(ctx, midX, midY, subLen, thick, zFloor, 0.70, angleDeg, proj, palette, palette.wallCapInt, palette.wallFaceMid, undefined, true, 0.1);
            veHopXoay3D(ctx, midX, midY, subLen, thick * 0.85, 0.70, 0.76, angleDeg, proj, palette, '#475569', '#334155');
            veHopXoay3D(
              ctx,
              midX,
              midY,
              subLen,
              0.075,
              0.76,
              seg.cao - 0.06,
              angleDeg,
              proj,
              palette,
              isDark ? 'rgba(104, 184, 216, 0.30)' : 'rgba(186, 224, 240, 0.48)',
              isDark ? 'rgba(64, 152, 196, 0.24)' : 'rgba(134, 196, 224, 0.36)',
              isDark ? 'rgba(186, 230, 253, 0.35)' : 'rgba(15, 76, 102, 0.30)',
            );
            if (!laMatBang2D && seg.cao >= 1.5) {
              // Dải kính mờ riêng tư (frosted privacy band) ở cao độ 1.05..1.34m chuẩn phòng khám/văn phòng
              veHopXoay3D(
                ctx,
                midX,
                midY,
                subLen * 0.98,
                0.085,
                1.05,
                Math.min(seg.cao - 0.14, 1.34),
                angleDeg,
                proj,
                palette,
                isDark ? 'rgba(226, 242, 252, 0.18)' : 'rgba(255, 255, 255, 0.52)',
                isDark ? 'rgba(203, 228, 244, 0.16)' : 'rgba(248, 252, 255, 0.46)',
              );
            }
            veHopXoay3D(ctx, midX, midY, subLen, thick * 0.85, seg.cao - 0.06, seg.cao, angleDeg, proj, palette, '#475569', '#334155');
          } else if (seg.loai === 'quay') {
            // Vách quầy đón tiếp / điều dưỡng trực kiến trúc hiện đại: chân hõm tối (toe-kick) + thân ốp lam + dải LED hõm + mặt đá thạch anh nhô mép
            veHopXoay3D(
              ctx,
              midX,
              midY,
              subLen * 0.98,
              thick * 0.68,
              zFloor,
              0.11,
              angleDeg,
              proj,
              palette,
              '#1e293b',
              '#0f172a',
              undefined,
              true,
              0.14,
            );
            veHopXoay3D(
              ctx,
              midX,
              midY,
              subLen,
              thick * 0.84,
              0.11,
              Math.max(0.22, seg.cao - 0.11),
              angleDeg,
              proj,
              palette,
              palette.counterFront,
              palette.counterFront,
            );
            // Dải khe sáng LED gián tiếp tinh tế ngay gầm mặt đá quầy
            if (!laMatBang2D && seg.cao >= 0.7) {
              veHopXoay3D(
                ctx,
                midX,
                midY,
                subLen * 0.98,
                thick * 0.90,
                Math.max(0.20, seg.cao - 0.11),
                Math.max(0.24, seg.cao - 0.07),
                angleDeg,
                proj,
                palette,
                isDark ? '#6ee7b7' : '#d1fae5',
                isDark ? '#34d399' : '#a7f3d0',
              );
            }
            veHopXoay3D(
              ctx,
              midX,
              midY,
              subLen,
              thick * 1.14,
              Math.max(0.24, seg.cao - 0.07),
              seg.cao,
              angleDeg,
              proj,
              palette,
              palette.counterTop,
              palette.slabSideMid,
              isDark ? 'rgba(255,255,255,0.24)' : 'rgba(15,32,28,0.16)',
            );
          } else {
            // Vách ngăn nội bộ có dải bóng AO chân vách + nối liền khối không lộ nét ghép giữa các đoạn chia khúc
            const perpX = (-dy / (len || 1)) * (thick * 1.18);
            const perpY = (dx / (len || 1)) * (thick * 1.18);
            veDaGiac2D(
              ctx,
              [
                chieuDiem3D(sx1 + perpX, sy1 + perpY, zFloor + 0.022, proj),
                chieuDiem3D(sx2 + perpX, sy2 + perpY, zFloor + 0.022, proj),
                chieuDiem3D(sx2 - perpX, sy2 - perpY, zFloor + 0.022, proj),
                chieuDiem3D(sx1 - perpX, sy1 - perpY, zFloor + 0.022, proj),
              ],
              palette.wallAoShadow,
            );
            // Len chân tường mảnh chạy sát chân vách (0..0.14m) + thân vách liền mạch không có đường viền chia dọc
            veHopXoay3D(
              ctx,
              midX,
              midY,
              subLen + 0.02,
              thick + 0.015,
              zFloor,
              0.14,
              angleDeg,
              proj,
              palette,
              palette.slabSideDark,
              palette.slabSideDark,
              undefined,
              false,
              1,
              true,
            );
            veHopXoay3D(
              ctx,
              midX,
              midY,
              subLen + 0.02,
              thick,
              0.14,
              seg.cao,
              angleDeg,
              proj,
              palette,
              palette.wallCapInt,
              palette.wallFaceMid,
              undefined,
              false,
              1,
              true,
            );
          }
        },
      });
    }
  }

  // 3a-bis. Dựng cánh cửa mở 3D chân thực (gỗ/nhôm kính mờ hé góc 42°) cho cả cửa chính & cửa nội bộ
  if (!laMatBang2D) {
    const themCanhCua3D = (
      hx: number,
      hy: number,
      tx: number,
      ty: number,
      nx: number,
      ny: number,
      leafLen: number,
      leafH: number,
      openDeg: number,
    ) => {
      if (leafLen < 0.25 || leafH < 0.15) return;
      const rad = (openDeg * Math.PI) / 180;
      const vx = tx * Math.cos(rad) + nx * Math.sin(rad);
      const vy = ty * Math.cos(rad) + ny * Math.sin(rad);
      const cx = hx + vx * leafLen * 0.5;
      const cy = hy + vy * leafLen * 0.5;
      const angleDeg = (Math.atan2(vy, vx) * 180) / Math.PI;
      const mid = chieuDiem3D(cx, cy, leafH * 0.5, proj);
      roomQueue.push({
        depth: mid.depth,
        draw: () => {
          veHopXoay3D(
            ctx,
            cx,
            cy,
            leafLen,
            0.065,
            zFloor + 0.02,
            leafH,
            angleDeg,
            proj,
            palette,
            doorLeafTop,
            doorLeafSide,
            doorLeafStroke,
            true,
            0.09,
          );
          // Tấm đá chân inox + tay nắm gạt ngang inox + ô kính quan sát viền nhôm chuẩn cửa bệnh viện hiện đại
          if (leafH >= 1.35 && leafLen >= 0.42) {
            // Tấm bảo vệ chân cửa bằng inox xước (kickplate)
            const k0x = hx + vx * leafLen * 0.06;
            const k0y = hy + vy * leafLen * 0.06;
            const k1x = hx + vx * leafLen * 0.94;
            const k1y = hy + vy * leafLen * 0.94;
            veDaGiac2D(
              ctx,
              [
                chieuDiem3D(k0x, k0y, zFloor + 0.05, proj),
                chieuDiem3D(k1x, k1y, zFloor + 0.05, proj),
                chieuDiem3D(k1x, k1y, zFloor + 0.28, proj),
                chieuDiem3D(k0x, k0y, zFloor + 0.28, proj),
              ],
              isDark ? 'rgba(186, 202, 218, 0.34)' : 'rgba(148, 163, 184, 0.48)',
            );

            // Tay nắm gạt ngang inox kèm ốp khóa mảnh
            const hz = Math.min(leafH * 0.56, 0.96);
            const hBase = chieuDiem3D(hx + vx * leafLen * 0.88, hy + vy * leafLen * 0.88, hz, proj);
            const hTip = chieuDiem3D(hx + vx * leafLen * 0.72, hy + vy * leafLen * 0.72, hz, proj);
            ctx.beginPath();
            ctx.moveTo(hBase.x, hBase.y);
            ctx.lineTo(hTip.x, hTip.y);
            ctx.strokeStyle = isDark ? '#e2e8f0' : '#475569';
            ctx.lineWidth = 2.0;
            ctx.lineCap = 'round';
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(hBase.x, hBase.y, 1.45, 0, Math.PI * 2);
            ctx.fillStyle = isDark ? '#f8fafc' : '#334155';
            ctx.fill();

            if (leafLen >= 0.62) {
              const g0x = hx + vx * leafLen * 0.46;
              const g0y = hy + vy * leafLen * 0.46;
              const g1x = hx + vx * leafLen * 0.66;
              const g1y = hy + vy * leafLen * 0.66;
              const gp0 = chieuDiem3D(g0x, g0y, leafH * 0.50, proj);
              const gp1 = chieuDiem3D(g1x, g1y, leafH * 0.50, proj);
              const gp2 = chieuDiem3D(g1x, g1y, leafH * 0.88, proj);
              const gp3 = chieuDiem3D(g0x, g0y, leafH * 0.88, proj);
              veDaGiac2D(
                ctx,
                [gp0, gp1, gp2, gp3],
                isDark ? 'rgba(120, 194, 224, 0.42)' : 'rgba(186, 224, 240, 0.68)',
                isDark ? 'rgba(226, 236, 246, 0.36)' : 'rgba(42, 58, 68, 0.38)',
                0.9,
              );
              // Vệt sáng phản xạ mảnh trong ô kính cửa
              ctx.beginPath();
              ctx.moveTo(lerp(gp3.x, gp2.x, 0.25), lerp(gp3.y, gp2.y, 0.25));
              ctx.lineTo(lerp(gp0.x, gp1.x, 0.65), lerp(gp0.y, gp1.y, 0.65));
              ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.65)';
              ctx.lineWidth = 0.85;
              ctx.stroke();
            }
          }
        },
      });
    };

    // Cánh cửa ra vào chính trên tường bao (cao 2.08m chuẩn cửa bệnh viện, tự hạ gọn khi thuộc tường cắt trước camera)
    for (const door of cuaRaVaoList) {
      const maxL = layChieuDaiCanh(door.canh);
      const a0 = Math.max(0, Math.min(maxL, door.viTri));
      const a1 = Math.max(a0, Math.min(maxL, door.viTri + door.rong));
      const span = a1 - a0;
      if (span < 0.35) continue;
      const hCanh = layChieuCaoCanh(door.canh);
      const leafH = hCanh > 1.2 ? Math.min(hCanh - 0.28, 2.08) : 0.34;
      const doiCanh = span >= 1.65;
      const [sx, sy, tx, ty, nx, ny] =
        door.canh === 'tay'
          ? [0.02, a0, 0, 1, 1, 0]
          : door.canh === 'dong'
            ? [RW - 0.02, a0, 0, 1, -1, 0]
            : door.canh === 'bac'
              ? [a0, 0.02, 1, 0, 0, 1]
              : [a0, RD - 0.02, 1, 0, 0, -1];
      if (doiCanh) {
        const half = span * 0.5 - 0.03;
        themCanhCua3D(sx + tx * 0.04, sy + ty * 0.04, tx, ty, nx, ny, half, leafH, 48);
        themCanhCua3D(sx + tx * (span - 0.04), sy + ty * (span - 0.04), -tx, -ty, nx, ny, half, leafH, 48);
      } else {
        themCanhCua3D(sx + tx * 0.04, sy + ty * 0.04, tx, ty, nx, ny, span - 0.08, leafH, 46);
      }
    }

    // Dầm trên (lintel) của ô cửa tường bao đưa vào `roomQueue` để luôn nằm đúng phía trên cánh cửa mở 3D
    for (const lt of doorLintels) {
      const mid = chieuDiem3D(lt.cx, lt.cy, (lt.zBot + lt.zTop) * 0.5, proj);
      roomQueue.push({
        depth: mid.depth + 0.65,
        draw: () => {
          veKhoiDaGiac3D(ctx, lt.poly, lt.zBot, lt.zTop, proj, palette, {
            topFill: palette.wallCapExt,
            topStrokeWidth: 0.7,
            sideFillOverride: lt.sideFill,
          });
        },
      });
    }

    // Cánh cửa nội bộ từng phòng khám / phòng hành chính
    for (const cn of cuaNoiBoList) {
      const dx = cn.x2 - cn.x1;
      const dy = cn.y2 - cn.y1;
      const span = Math.hypot(dx, dy);
      if (span < 0.3) continue;
      const tx = dx / span;
      const ty = dy / span;
      const [nx, ny] = layVectorHuong(cn.huongMo);
      const leafH = cn.cao ?? 1.55;
      if (cn.doiCanh) {
        const half = span * 0.5 - 0.02;
        themCanhCua3D(cn.x1 + tx * 0.02, cn.y1 + ty * 0.02, tx, ty, nx, ny, half, leafH, 44);
        themCanhCua3D(cn.x2 - tx * 0.02, cn.y2 - ty * 0.02, -tx, -ty, nx, ny, half, leafH, 44);
      } else {
        themCanhCua3D(cn.x1 + tx * 0.03, cn.y1 + ty * 0.03, tx, ty, nx, ny, span - 0.06, leafH, 42);
      }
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
          case 'cay-xanh': {
            // Chậu gốm/đá kiến trúc dáng côn 2 tầng có lòng đất tối + tán cây nội thất hữu cơ tự nhiên
            const potBody = isDark ? '#3c4955' : '#e2e6e4';
            const potSide = isDark ? '#28333d' : '#bec7c4';
            veHopXoay3D(ctx, prop.cx, prop.cy, 0.54, 0.54, zFloor, 0.24, 0, proj, palette, potBody, potSide, undefined, true, 0.13);
            veHopXoay3D(ctx, prop.cx, prop.cy, 0.66, 0.66, 0.24, 0.54, 0, proj, palette, potBody, potSide, isDark ? 'rgba(255,255,255,0.14)' : 'rgba(15,32,28,0.12)');
            veHopXoay3D(ctx, prop.cx, prop.cy, 0.52, 0.52, 0.52, 0.55, 0, proj, palette, isDark ? '#2a221b' : '#574332', '#2a221b');
            veCayXanhKienTruc3D(ctx, prop.cx, prop.cy, 0.46, 1.44, proj, palette);
            return;
          }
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
          case 'tu-ho-so': {
            // Tủ hồ sơ gỗ hiện đại: chân hõm tối + thân gỗ + phào đỉnh + khe chia 2 cánh + cặp tay nắm nhôm đứng
            const r = (goc * Math.PI) / 180;
            const ux = Math.cos(r);
            const uy = Math.sin(r);
            const vx = -uy;
            const vy = ux;
            veHopXoay3D(ctx, prop.cx, prop.cy, prop.w * 0.94, prop.d * 0.86, zFloor, 0.09, goc, proj, palette, '#1e293b', '#0f172a', undefined, true, 0.14);
            veHopXoay3D(ctx, prop.cx, prop.cy, prop.w, prop.d, 0.09, 1.80, goc, proj, palette, palette.woodTop, palette.woodSide);
            veHopXoay3D(ctx, prop.cx, prop.cy, prop.w * 1.03, prop.d * 1.04, 1.80, 1.88, goc, proj, palette, palette.woodTop, palette.woodSide, palette.slabRimLight);
            if (!laMatBang2D) {
              const fOff = prop.d * 0.515;
              const seamBot = chieuDiem3D(prop.cx + vx * fOff, prop.cy + vy * fOff, 0.14, proj);
              const seamTop = chieuDiem3D(prop.cx + vx * fOff, prop.cy + vy * fOff, 1.76, proj);
              ctx.beginPath();
              ctx.moveTo(seamBot.x, seamBot.y);
              ctx.lineTo(seamTop.x, seamTop.y);
              ctx.strokeStyle = isDark ? 'rgba(0,0,0,0.42)' : 'rgba(68,46,24,0.34)';
              ctx.lineWidth = 0.85;
              ctx.stroke();
              // Cặp tay nắm nhôm mảnh 2 cánh cửa tủ
              ctx.beginPath();
              for (const hs of [-0.08, 0.08]) {
                const hx = prop.cx + ux * hs + vx * (fOff + 0.01);
                const hy = prop.cy + uy * hs + vy * (fOff + 0.01);
                const h1 = chieuDiem3D(hx, hy, 0.82, proj);
                const h2 = chieuDiem3D(hx, hy, 1.14, proj);
                ctx.moveTo(h1.x, h1.y);
                ctx.lineTo(h2.x, h2.y);
              }
              ctx.strokeStyle = isDark ? '#cbd5e1' : '#475569';
              ctx.lineWidth = 1.4;
              ctx.lineCap = 'round';
              ctx.stroke();
            }
            return;
          }
          case 'tu-thuoc': {
            // Tủ thuốc y tế 2 tầng: hộc kín dưới (chân hõm + cửa ngăn kéo) + khoang kính trên có các đợt kệ kính rõ ràng
            const r = (goc * Math.PI) / 180;
            const ux = Math.cos(r);
            const uy = Math.sin(r);
            const vx = -uy;
            const vy = ux;
            veHopXoay3D(ctx, prop.cx, prop.cy, prop.w * 0.94, prop.d * 0.88, zFloor, 0.08, goc, proj, palette, '#334155', '#1e293b', undefined, true, 0.14);
            veHopXoay3D(ctx, prop.cx, prop.cy, prop.w, prop.d, 0.08, 0.98, goc, proj, palette, palette.counterTop, palette.slabSideMid, palette.wallCapInt);
            veHopXoay3D(
              ctx,
              prop.cx,
              prop.cy,
              prop.w * 0.96,
              prop.d * 0.90,
              0.98,
              1.90,
              goc,
              proj,
              palette,
              isDark ? 'rgba(148, 192, 218, 0.36)' : 'rgba(220, 240, 248, 0.72)',
              isDark ? 'rgba(104, 158, 188, 0.38)' : 'rgba(186, 222, 236, 0.64)',
              isDark ? 'rgba(255,255,255,0.22)' : 'rgba(15,36,44,0.22)',
            );
            // Đỉnh tủ trắng + 2 đợt kệ ngang bên trong khoang kính
            veHopXoay3D(ctx, prop.cx, prop.cy, prop.w * 1.01, prop.d * 0.96, 1.90, 1.97, goc, proj, palette, palette.counterTop, palette.slabSideMid);
            if (!laMatBang2D) {
              const fOff = prop.d * 0.46;
              ctx.beginPath();
              for (const sz of [1.28, 1.58]) {
                const s1 = chieuDiem3D(prop.cx - ux * prop.w * 0.42 + vx * fOff, prop.cy - uy * prop.w * 0.42 + vy * fOff, sz, proj);
                const s2 = chieuDiem3D(prop.cx + ux * prop.w * 0.42 + vx * fOff, prop.cy + uy * prop.w * 0.42 + vy * fOff, sz, proj);
                ctx.moveTo(s1.x, s1.y);
                ctx.lineTo(s2.x, s2.y);
              }
              ctx.strokeStyle = isDark ? 'rgba(226, 240, 250, 0.34)' : 'rgba(42, 72, 86, 0.30)';
              ctx.lineWidth = 0.9;
              ctx.stroke();
            }
            return;
          }
          case 'man-hinh-tv':
            veHopXoay3D(ctx, prop.cx, prop.cy, prop.w, prop.d, 1.25, 2.65, goc, proj, palette, '#0f172a', '#1e293b', palette.primary, false);
            return;
          case 'giuong-benh': {
            const r = (goc * Math.PI) / 180;
            const ux = Math.cos(r);
            const uy = Math.sin(r);
            const vx = -uy;
            const vy = ux;
            // Bóng gầm giường mềm dưới mặt sàn + 4 chân khung inox có bánh xe + sườn giường kim loại thoáng gầm
            veDaGiac2D(
              ctx,
              [
                chieuDiem3D(prop.cx - ux * prop.w * 0.48 - vx * prop.d * 0.46, prop.cy - uy * prop.w * 0.48 - vy * prop.d * 0.46, zFloor + 0.025, proj),
                chieuDiem3D(prop.cx + ux * prop.w * 0.48 - vx * prop.d * 0.46, prop.cy + uy * prop.w * 0.48 - vy * prop.d * 0.46, zFloor + 0.025, proj),
                chieuDiem3D(prop.cx + ux * prop.w * 0.48 + vx * prop.d * 0.46, prop.cy + uy * prop.w * 0.48 + vy * prop.d * 0.46, zFloor + 0.025, proj),
                chieuDiem3D(prop.cx - ux * prop.w * 0.48 + vx * prop.d * 0.46, prop.cy - uy * prop.w * 0.48 + vy * prop.d * 0.46, zFloor + 0.025, proj),
              ],
              palette.shadowAmbient,
            );
            // 4 chân trụ góc giường bệnh thanh thoát
            for (const lx of [-0.41, 0.41]) {
              for (const ly of [-0.40, 0.40]) {
                veHopXoay3D(
                  ctx,
                  prop.cx + ux * prop.w * lx + vx * prop.d * ly,
                  prop.cy + uy * prop.w * lx + vy * prop.d * ly,
                  0.075,
                  0.075,
                  zFloor,
                  0.32,
                  goc,
                  proj,
                  palette,
                  '#64748b',
                  '#334155',
                );
              }
            }
            // Đầu giường, đuôi giường & 2 thanh chắn bảo vệ sắp chiều sâu chuẩn 360° quanh nệm
            const bedParts: Array<{ depth: number; draw: () => void }> = [
              {
                depth: chieuDiem3D(prop.cx, prop.cy, 0.48, proj).depth,
                draw: () => {
                  veHopXoay3D(ctx, prop.cx, prop.cy, prop.w * 0.94, prop.d * 0.90, 0.26, 0.36, goc, proj, palette, '#475569', '#2b3744');
                  veHopXoay3D(ctx, prop.cx, prop.cy, prop.w * 0.98, prop.d * 0.98, 0.36, 0.59, goc, proj, palette, palette.bedSheet, palette.slabSideMid, isDark ? 'rgba(255,255,255,0.18)' : 'rgba(15,32,40,0.14)');
                  veHopXoay3D(ctx, prop.cx - ux * prop.w * 0.28, prop.cy - uy * prop.w * 0.28, prop.w * 0.22, prop.d * 0.68, 0.59, 0.74, goc, proj, palette, palette.bedPillow, palette.slabSideMid, isDark ? 'rgba(255,255,255,0.20)' : 'rgba(15,32,40,0.10)');
                  veHopXoay3D(ctx, prop.cx - ux * prop.w * 0.10, prop.cy - uy * prop.w * 0.10, prop.w * 0.08, prop.d * 0.92, 0.59, 0.71, goc, proj, palette, '#ffffff', palette.slabSideLight);
                  veHopXoay3D(ctx, prop.cx + ux * prop.w * 0.17, prop.cy + uy * prop.w * 0.17, prop.w * 0.52, prop.d * 0.92, 0.59, 0.70, goc, proj, palette, palette.bedBlanket, palette.counterFront);
                },
              },
              {
                depth: chieuDiem3D(prop.cx - ux * prop.w * 0.47, prop.cy - uy * prop.w * 0.47, 0.60, proj).depth,
                draw: () => {
                  veHopXoay3D(ctx, prop.cx - ux * prop.w * 0.47, prop.cy - uy * prop.w * 0.47, 0.09, prop.d * 0.98, 0.24, 0.96, goc, proj, palette, palette.wallFaceSun, palette.slabSideDark);
                  veHopXoay3D(ctx, prop.cx - ux * prop.w * 0.47, prop.cy - uy * prop.w * 0.47, 0.10, prop.d * 0.98, 0.94, 1.0, goc, proj, palette, '#64748b', '#475569');
                },
              },
              {
                depth: chieuDiem3D(prop.cx + ux * prop.w * 0.47, prop.cy + uy * prop.w * 0.47, 0.50, proj).depth,
                draw: () => {
                  veHopXoay3D(ctx, prop.cx + ux * prop.w * 0.47, prop.cy + uy * prop.w * 0.47, 0.08, prop.d * 0.94, 0.24, 0.78, goc, proj, palette, palette.wallFaceMid, palette.slabSideDark);
                },
              },
            ];
            for (const s of [-1, 1]) {
              const rx = prop.cx - ux * prop.w * 0.05 + vx * s * (prop.d * 0.48);
              const ry = prop.cy - uy * prop.w * 0.05 + vy * s * (prop.d * 0.48);
              bedParts.push({
                depth: chieuDiem3D(rx, ry, 0.68, proj).depth,
                draw: () => {
                  for (const px of [-0.18, 0.18]) {
                    veHopXoay3D(ctx, rx + ux * prop.w * px, ry + uy * prop.w * px, 0.04, 0.04, 0.55, 0.71, goc, proj, palette, '#94a3b8', '#475569');
                  }
                  veHopXoay3D(ctx, rx, ry, prop.w * 0.46, 0.045, 0.71, 0.78, goc, proj, palette, isDark ? '#dbe4ee' : '#94a3b8', '#64748b');
                },
              });
            }
            veNhomCoChieuSau(bedParts);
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
          case 'ban-lab': {
            // Bàn thí nghiệm hóa sinh hiện đại: chân hõm tối + hệ tủ trắng dưới + mặt bàn đá tối kháng hóa chất nhô mép
            veHopXoay3D(ctx, prop.cx, prop.cy, prop.w * 0.94, prop.d * 0.86, zFloor, 0.10, goc, proj, palette, '#1e293b', '#0f172a', undefined, true, 0.14);
            veHopXoay3D(ctx, prop.cx, prop.cy, prop.w * 0.96, prop.d * 0.92, 0.10, 0.84, goc, proj, palette, palette.slabTop, palette.slabSideMid);
            veHopXoay3D(
              ctx,
              prop.cx,
              prop.cy,
              prop.w,
              prop.d,
              0.84,
              0.92,
              goc,
              proj,
              palette,
              isDark ? '#3a4a59' : '#4a5b67',
              isDark ? '#25323d' : '#334155',
              isDark ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.34)',
            );
            return;
          }
          case 'ghe-nha':
            veHopXoay3D(ctx, prop.cx, prop.cy, prop.w, prop.d * 0.82, zFloor, 0.72, goc, proj, palette, palette.glassSunTop, palette.counterFront, palette.primary, true, 0.14);
            veHopXoay3D(ctx, prop.cx - prop.w * 0.26, prop.cy, prop.w * 0.28, prop.d * 0.65, 0.72, 1.02, goc, proj, palette, palette.bedPillow, palette.glassShadeTop);
            return;
          case 'ban-hop': {
            const r = (goc * Math.PI) / 180;
            const ux = Math.cos(r);
            const uy = Math.sin(r);
            const vx = -uy;
            const vy = ux;
            // Bóng mềm gầm bàn + cặp chân trụ kiến trúc thép đen thoáng gầm + mặt bàn gỗ vát + hộp ổ cắm âm bàn giữa
            veDaGiac2D(
              ctx,
              [
                chieuDiem3D(prop.cx - ux * prop.w * 0.48 - vx * prop.d * 0.46, prop.cy - uy * prop.w * 0.48 - vy * prop.d * 0.46, zFloor + 0.025, proj),
                chieuDiem3D(prop.cx + ux * prop.w * 0.48 - vx * prop.d * 0.46, prop.cy + uy * prop.w * 0.48 - vy * prop.d * 0.46, zFloor + 0.025, proj),
                chieuDiem3D(prop.cx + ux * prop.w * 0.48 + vx * prop.d * 0.46, prop.cy + uy * prop.w * 0.48 + vy * prop.d * 0.46, zFloor + 0.025, proj),
                chieuDiem3D(prop.cx - ux * prop.w * 0.48 + vx * prop.d * 0.46, prop.cy - uy * prop.w * 0.48 + vy * prop.d * 0.46, zFloor + 0.025, proj),
              ],
              palette.shadowAmbient,
            );
            const legSpan = Math.max(0.28, prop.w * 0.27);
            const chairs = Math.max(2, Math.min(5, Math.floor(prop.w / 1.15)));
            const seatTop = isDark ? '#4a5a6c' : '#3d4c5c';
            const seatSide = isDark ? '#2d3946' : '#25313d';
            const backTop = isDark ? '#586a7e' : '#475869';

            // Sắp xếp chiều sâu toàn bộ cụm Bàn họp + Ghế hai bên để chuẩn 100% ở mọi góc xoay 360°
            const meetParts: Array<{ depth: number; draw: () => void }> = [
              {
                depth: chieuDiem3D(prop.cx, prop.cy, 0.52, proj).depth,
                draw: () => {
                  veHopXoay3D(ctx, prop.cx - ux * legSpan, prop.cy - uy * legSpan, 0.16, prop.d * 0.56, zFloor, 0.73, goc, proj, palette, '#3b4856', '#1e293b');
                  veHopXoay3D(ctx, prop.cx + ux * legSpan, prop.cy + uy * legSpan, 0.16, prop.d * 0.56, zFloor, 0.73, goc, proj, palette, '#3b4856', '#1e293b');
                  veHopXoay3D(ctx, prop.cx, prop.cy, prop.w * 0.56, 0.10, 0.22, 0.30, goc, proj, palette, '#3b4856', '#1e293b');
                  veHopXoay3D(ctx, prop.cx, prop.cy, prop.w, prop.d, 0.73, 0.81, goc, proj, palette, palette.woodTop, palette.woodSide, palette.slabRimLight);
                  if (prop.w >= 1.8) {
                    veHopXoay3D(ctx, prop.cx, prop.cy, Math.min(0.46, prop.w * 0.18), Math.min(0.18, prop.d * 0.16), 0.81, 0.828, goc, proj, palette, isDark ? '#94a3b8' : '#64748b', '#334155');
                  }
                },
              },
            ];

            for (let i = 0; i < chairs; i++) {
              const ox = -prop.w * 0.40 + (prop.w * 0.80 * (i + 0.5)) / chairs;
              const oy = prop.d * 0.5 + 0.36;
              for (const side of [-1, 1]) {
                const chx = prop.cx + ux * ox + vx * (side * oy);
                const chy = prop.cy + uy * ox + vy * (side * oy);
                const bkx = chx + vx * (side * 0.19);
                const bky = chy + vy * (side * 0.19);
                meetParts.push({
                  depth: chieuDiem3D(chx, chy, 0.46, proj).depth,
                  draw: () => {
                    // Đế chân sao mảnh bám sàn + trụ ghế
                    const cBase = chieuDiem3D(chx, chy, zFloor + 0.03, proj);
                    const cRad = Math.max(2.4, 0.24 * proj.scale);
                    ctx.beginPath();
                    ctx.ellipse(cBase.x, cBase.y, cRad, cRad * 0.65, 0, 0, Math.PI * 2);
                    ctx.fillStyle = palette.shadowAmbient;
                    ctx.fill();
                    if (!laMatBang2D) {
                      ctx.beginPath();
                      for (let sp = 0; sp < 4; sp++) {
                        const a = r + (sp / 4) * Math.PI * 2 + 0.785;
                        const tip = chieuDiem3D(chx + Math.cos(a) * 0.23, chy + Math.sin(a) * 0.23, zFloor + 0.04, proj);
                        ctx.moveTo(cBase.x, cBase.y);
                        ctx.lineTo(tip.x, tip.y);
                      }
                      ctx.strokeStyle = isDark ? '#64748b' : '#475569';
                      ctx.lineWidth = Math.max(1.0, proj.scale * 0.055);
                      ctx.lineCap = 'round';
                      ctx.stroke();
                    }
                    veHopXoay3D(ctx, chx, chy, 0.08, 0.08, zFloor + 0.03, 0.39, goc, proj, palette, '#94a3b8', '#475569');
                    // Sắp mặt ngồi & tựa lưng theo đúng chiều sâu camera
                    veNhomCoChieuSau([
                      {
                        depth: chieuDiem3D(chx, chy, 0.43, proj).depth,
                        draw: () => {
                          veHopXoay3D(ctx, chx, chy, 0.48, 0.44, 0.39, 0.47, goc, proj, palette, seatTop, seatSide, isDark ? 'rgba(255,255,255,0.10)' : 'rgba(255,255,255,0.16)');
                        },
                      },
                      {
                        depth: chieuDiem3D(bkx, bky, 0.68, proj).depth,
                        draw: () => {
                          veHopXoay3D(ctx, bkx, bky, 0.46, 0.09, 0.46, 0.90, goc, proj, palette, backTop, seatSide, isDark ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.18)');
                        },
                      },
                    ]);
                  },
                });
              }
            }
            veNhomCoChieuSau(meetParts);
            return;
          }
          case 'sofa': {
            // Sofa tiếp khách cao cấp: 4 chân kim loại + bệ đỡ + tay vịn 2 bên + đệm ngồi & tựa lưng tách múi sắp chiều sâu chuẩn 360°
            const r = (goc * Math.PI) / 180;
            const ux = Math.cos(r);
            const uy = Math.sin(r);
            const sx = -uy;
            const sy = ux;
            const armW = Math.min(0.22, prop.w * 0.11);
            const innerW = Math.max(0.6, prop.w - armW * 2);
            const cushions = Math.max(2, Math.min(3, Math.round(innerW / 0.85)));
            const cushW = (innerW - 0.05 * (cushions - 1)) / cushions;
            const baseColor = isDark ? '#323f4d' : '#415060';
            const seatTop = isDark ? '#4a5b6e' : '#58697a';
            const seatSide = isDark ? '#2e3b48' : '#3a4958';
            const backTop = isDark ? '#54667a' : '#637587';

            // 4 chân sofa mảnh + khung bệ dưới
            for (const lx of [-0.45, 0.45]) {
              for (const ly of [-0.40, 0.40]) {
                veHopXoay3D(
                  ctx,
                  prop.cx + ux * prop.w * lx + sx * prop.d * ly,
                  prop.cy + uy * prop.w * lx + sy * prop.d * ly,
                  0.07,
                  0.07,
                  zFloor,
                  0.12,
                  goc,
                  proj,
                  palette,
                  '#94a3b8',
                  '#475569',
                );
              }
            }
            veHopXoay3D(ctx, prop.cx, prop.cy, prop.w * 0.98, prop.d * 0.94, 0.11, 0.24, goc, proj, palette, baseColor, '#1e293b', undefined, true, 0.14);

            // Sắp xếp toàn bộ tay vịn, đệm ngồi, tựa lưng & gối tựa theo chiều sâu camera 360°
            const sofaParts: Array<{ depth: number; draw: () => void }> = [];
            for (const side of [-1, 1]) {
              const ax = prop.cx + ux * side * (prop.w * 0.5 - armW * 0.5);
              const ay = prop.cy + uy * side * (prop.w * 0.5 - armW * 0.5);
              sofaParts.push({
                depth: chieuDiem3D(ax, ay, 0.44, proj).depth,
                draw: () => {
                  veHopXoay3D(ctx, ax, ay, armW, prop.d * 0.96, 0.24, 0.62, goc, proj, palette, backTop, seatSide, isDark ? 'rgba(255,255,255,0.10)' : 'rgba(255,255,255,0.16)');
                },
              });
            }
            for (let i = 0; i < cushions; i++) {
              const offset = -innerW * 0.5 + i * (cushW + 0.05) + cushW * 0.5;
              const cxC = prop.cx + ux * offset;
              const cyC = prop.cy + uy * offset;
              sofaParts.push({
                depth: chieuDiem3D(cxC + sx * 0.08, cyC + sy * 0.08, 0.35, proj).depth,
                draw: () => {
                  veHopXoay3D(ctx, cxC + sx * 0.04, cyC + sy * 0.04, cushW, prop.d * 0.78, 0.24, 0.45, goc, proj, palette, seatTop, seatSide, isDark ? 'rgba(255,255,255,0.10)' : 'rgba(255,255,255,0.18)');
                },
              });
              const bkx = cxC - sx * prop.d * 0.34;
              const bky = cyC - sy * prop.d * 0.34;
              sofaParts.push({
                depth: chieuDiem3D(bkx, bky, 0.65, proj).depth,
                draw: () => {
                  veHopXoay3D(ctx, bkx, bky, cushW * 0.97, prop.d * 0.24, 0.44, 0.86, goc, proj, palette, backTop, seatSide, isDark ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.18)');
                },
              });
            }
            if (prop.w >= 1.8) {
              for (const side of [-1, 1]) {
                const px = prop.cx + ux * side * (innerW * 0.5 - 0.22) - sx * prop.d * 0.14;
                const py = prop.cy + uy * side * (innerW * 0.5 - 0.22) - sy * prop.d * 0.14;
                sofaParts.push({
                  depth: chieuDiem3D(px, py, 0.58, proj).depth,
                  draw: () => {
                    veHopXoay3D(ctx, px, py, 0.26, 0.14, 0.45, 0.70, goc + side * 14, proj, palette, palette.bedBlanket, palette.counterFront);
                  },
                });
              }
            }
            veNhomCoChieuSau(sofaParts);
            return;
          }
          case 'ghe-cho': {
            // Băng ghế chờ bệnh viện chuẩn thực tế: thanh dầm inox + từng khoang ghế có tựa lưng rõ ràng
            const horiz = prop.w >= prop.d;
            const span = horiz ? prop.w : prop.d;
            const depthSeat = horiz ? prop.d : prop.w;
            const seats = Math.max(2, Math.min(6, Math.round(span / 0.88)));
            const seatW = (span - 0.14) / seats;
            const r = ((horiz ? goc : goc + 90) * Math.PI) / 180;
            const ux = Math.cos(r);
            const uy = Math.sin(r);
            const vx = -uy;
            const vy = ux;
            // Thanh dầm chân inox dưới sàn
            veHopXoay3D(ctx, prop.cx, prop.cy, span * 0.94, depthSeat * 0.28, zFloor + 0.02, 0.34, horiz ? goc : goc + 90, proj, palette, '#94a3b8', '#475569', undefined, true, 0.12);
            const cushionTop = isDark ? '#3a4a5a' : '#cfdbe0';
            const cushionSide = isDark ? '#24303c' : '#94a8b0';
            const backTop = isDark ? '#4a5c6e' : '#b8c8cf';
            for (let i = 0; i < seats; i++) {
              const offset = -span * 0.5 + 0.07 + (i + 0.5) * seatW;
              const sx = prop.cx + ux * offset;
              const sy = prop.cy + uy * offset;
              veHopXoay3D(ctx, sx, sy, seatW * 0.86, depthSeat * 0.76, 0.34, 0.45, horiz ? goc : goc + 90, proj, palette, cushionTop, cushionSide, isDark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.12)');
              veHopXoay3D(
                ctx,
                sx - vx * depthSeat * 0.32,
                sy - vy * depthSeat * 0.32,
                seatW * 0.84,
                0.1,
                0.45,
                0.84,
                horiz ? goc : goc + 90,
                proj,
                palette,
                backTop,
                cushionSide,
              );
            }
            return;
          }
          case 'cot-ket-cau': {
            // Cột bê tông kết cấu chuẩn lưới trục bệnh viện (nâng trần rõ rệt ở sảnh/hành lang)
            const hCol = laMatBang2D ? wallH : 2.85;
            veHopXoay3D(
              ctx,
              prop.cx,
              prop.cy,
              prop.w,
              prop.d,
              zFloor,
              hCol,
              goc,
              proj,
              palette,
              palette.wallCapExt,
              palette.wallFaceMid,
              isDark ? 'rgba(255,255,255,0.18)' : 'rgba(15,23,42,0.22)',
              true,
              0.15,
            );
            return;
          }
          case 'ban-can-tin': {
            // Bàn ăn chân trụ trung tâm + mặt gỗ + 4 ghế có mặt ngồi và tựa lưng hướng tâm
            veHopXoay3D(ctx, prop.cx, prop.cy, 0.18, 0.18, zFloor, 0.72, goc, proj, palette, '#475569', '#1e293b', undefined, true, 0.12);
            veHopXoay3D(ctx, prop.cx, prop.cy, prop.w * 0.64, prop.d * 0.64, 0.72, 0.79, goc, proj, palette, palette.woodTop, palette.woodSide, palette.slabRimLight);
            for (const [ox, oy, bx, by] of [
              [0, -prop.d * 0.44, 0, -0.17],
              [0, prop.d * 0.44, 0, 0.17],
              [-prop.w * 0.44, 0, -0.17, 0],
              [prop.w * 0.44, 0, 0.17, 0],
            ]) {
              veHopXoay3D(ctx, prop.cx + ox, prop.cy + oy, 0.42, 0.42, 0.38, 0.46, 0, proj, palette, palette.chairFill, palette.rackSide);
              veHopXoay3D(
                ctx,
                prop.cx + ox + bx,
                prop.cy + oy + by,
                bx === 0 ? 0.40 : 0.08,
                by === 0 ? 0.40 : 0.08,
                0.46,
                0.84,
                0,
                proj,
                palette,
                palette.chairFill,
                '#1e293b',
              );
            }
            return;
          }
          case 'thang-may': {
            // Lõi giếng thang máy kiến trúc + cặp cửa inox trượt mở đúng hướng `goc` (0=Nam, 180=Bắc, 90=Tây, -90=Đông)
            const hShaft = laMatBang2D ? 2.2 : 2.15;
            veHopXoay3D(
              ctx,
              prop.cx,
              prop.cy,
              prop.w,
              prop.d,
              zFloor,
              hShaft,
              0,
              proj,
              palette,
              palette.wallCapInt,
              palette.elevatorShaft,
              isDark ? 'rgba(255,255,255,0.16)' : 'rgba(15,23,42,0.22)',
              true,
              0.15,
            );
            // Hốc cabin tối bên trên đỉnh giếng (dễ nhận diện ngay ký hiệu giếng thang máy cả 2D & 3D)
            veHopXoay3D(
              ctx,
              prop.cx,
              prop.cy,
              Math.max(0.4, prop.w - 0.36),
              Math.max(0.4, prop.d - 0.36),
              hShaft,
              hShaft + 0.04,
              0,
              proj,
              palette,
              palette.elevatorShaft,
              palette.elevatorShaft,
              palette.elevatorDoor,
            );
            // Dấu chéo ký hiệu giếng thang máy CAD trên mặt cắt trên
            const pA = chieuDiem3D(prop.cx - prop.w * 0.34, prop.cy - prop.d * 0.34, hShaft + 0.05, proj);
            const pB = chieuDiem3D(prop.cx + prop.w * 0.34, prop.cy + prop.d * 0.34, hShaft + 0.05, proj);
            const pC = chieuDiem3D(prop.cx + prop.w * 0.34, prop.cy - prop.d * 0.34, hShaft + 0.05, proj);
            const pD = chieuDiem3D(prop.cx - prop.w * 0.34, prop.cy + prop.d * 0.34, hShaft + 0.05, proj);
            ctx.beginPath();
            ctx.moveTo(pA.x, pA.y);
            ctx.lineTo(pB.x, pB.y);
            ctx.moveTo(pC.x, pC.y);
            ctx.lineTo(pD.x, pD.y);
            ctx.strokeStyle = isDark ? 'rgba(203, 213, 225, 0.36)' : 'rgba(241, 245, 249, 0.55)';
            ctx.lineWidth = 1.0;
            ctx.stroke();

            // Cửa thang máy inox ánh bạc đặt đúng mặt mở theo `goc`
            if (!laMatBang2D) {
              const doorZ0 = zFloor + 0.04;
              const doorZ1 = hShaft - 0.25;
              const drawDoorFace = (x0: number, y0: number, x1: number, y1: number) => {
                const xm = (x0 + x1) * 0.5;
                const ym = (y0 + y1) * 0.5;
                veDaGiac2D(
                  ctx,
                  [
                    chieuDiem3D(x0, y0, doorZ0, proj),
                    chieuDiem3D(x1, y1, doorZ0, proj),
                    chieuDiem3D(x1, y1, doorZ1, proj),
                    chieuDiem3D(x0, y0, doorZ1, proj),
                  ],
                  palette.elevatorDoor,
                  palette.wallCapExt,
                  0.9,
                );
                const s0 = chieuDiem3D(xm, ym, doorZ0, proj);
                const s1 = chieuDiem3D(xm, ym, doorZ1, proj);
                ctx.beginPath();
                ctx.moveTo(s0.x, s0.y);
                ctx.lineTo(s1.x, s1.y);
                ctx.strokeStyle = palette.elevatorShaft;
                ctx.lineWidth = 1.15;
                ctx.stroke();
              };
              const dw = Math.min(1.4, (goc === 90 || goc === -90 ? prop.d : prop.w) * 0.62) * 0.5;
              if (goc === 90) {
                drawDoorFace(prop.cx - prop.w * 0.51, prop.cy - dw, prop.cx - prop.w * 0.51, prop.cy + dw);
              } else if (goc === -90) {
                drawDoorFace(prop.cx + prop.w * 0.51, prop.cy - dw, prop.cx + prop.w * 0.51, prop.cy + dw);
              } else if (goc === 180) {
                drawDoorFace(prop.cx - dw, prop.cy - prop.d * 0.51, prop.cx + dw, prop.cy - prop.d * 0.51);
              } else {
                drawDoorFace(prop.cx - dw, prop.cy + prop.d * 0.51, prop.cx + dw, prop.cy + prop.d * 0.51);
              }
            }
            return;
          }
          case 'cau-thang-bo': {
            // Lõi cầu thang bộ 2 vế giật bậc 3D chuẩn kiến trúc (chiếu nghỉ + bậc thang + tay vịn giữa)
            const ngang = prop.w >= prop.d;
            veHopXoay3D(
              ctx,
              prop.cx,
              prop.cy,
              prop.w,
              prop.d,
              zFloor,
              zFloor + 0.22,
              0,
              proj,
              palette,
              palette.stairBase,
              palette.slabSideDark,
              palette.wallCapInt,
              true,
              0.12,
            );
            const steps = 8;
            if (ngang) {
              const flightW = prop.w * 0.68;
              const startX = prop.cx - prop.w * 0.34;
              const stepW = flightW / steps;
              const laneD = prop.d * 0.43;
              for (let i = 0; i < steps; i++) {
                const h1 = 0.22 + ((i + 1) / steps) * 1.45;
                const h2 = 0.22 + ((steps - i) / steps) * 1.45;
                veHopXoay3D(
                  ctx,
                  startX + (i + 0.5) * stepW,
                  prop.cy - prop.d * 0.24,
                  stepW * 0.96,
                  laneD,
                  zFloor + 0.2,
                  h1,
                  0,
                  proj,
                  palette,
                  i % 2 === 0 ? palette.stairBase : palette.stairStep,
                  palette.slabSideMid,
                  isDark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.14)',
                );
                veHopXoay3D(
                  ctx,
                  startX + (i + 0.5) * stepW,
                  prop.cy + prop.d * 0.24,
                  stepW * 0.96,
                  laneD,
                  zFloor + 0.2,
                  h2,
                  0,
                  proj,
                  palette,
                  i % 2 === 0 ? palette.stairStep : palette.stairBase,
                  palette.slabSideMid,
                  isDark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.14)',
                );
              }
              // Chiếu nghỉ 2 đầu & vách tay vịn giữa
              veHopXoay3D(ctx, prop.cx + prop.w * 0.41, prop.cy, prop.w * 0.16, prop.d * 0.92, zFloor + 0.2, 1.67, 0, proj, palette, palette.stairBase, palette.slabSideDark);
              veHopXoay3D(ctx, prop.cx, prop.cy, flightW, 0.12, zFloor + 0.2, 1.35, 0, proj, palette, palette.wallCapInt, palette.slabSideDark);
            } else {
              const flightD = prop.d * 0.68;
              const startY = prop.cy - prop.d * 0.34;
              const stepD = flightD / steps;
              const laneW = prop.w * 0.43;
              for (let i = 0; i < steps; i++) {
                const h1 = 0.22 + ((i + 1) / steps) * 1.45;
                const h2 = 0.22 + ((steps - i) / steps) * 1.45;
                veHopXoay3D(
                  ctx,
                  prop.cx - prop.w * 0.24,
                  startY + (i + 0.5) * stepD,
                  laneW,
                  stepD * 0.96,
                  zFloor + 0.2,
                  h1,
                  0,
                  proj,
                  palette,
                  i % 2 === 0 ? palette.stairBase : palette.stairStep,
                  palette.slabSideMid,
                  isDark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.14)',
                );
                veHopXoay3D(
                  ctx,
                  prop.cx + prop.w * 0.24,
                  startY + (i + 0.5) * stepD,
                  laneW,
                  stepD * 0.96,
                  zFloor + 0.2,
                  h2,
                  0,
                  proj,
                  palette,
                  i % 2 === 0 ? palette.stairStep : palette.stairBase,
                  palette.slabSideMid,
                  isDark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.14)',
                );
              }
              veHopXoay3D(ctx, prop.cx, prop.cy + prop.d * 0.41, prop.w * 0.92, prop.d * 0.16, zFloor + 0.2, 1.67, 0, proj, palette, palette.stairBase, palette.slabSideDark);
              veHopXoay3D(ctx, prop.cx, prop.cy, 0.12, flightD, zFloor + 0.2, 1.35, 0, proj, palette, palette.wallCapInt, palette.slabSideDark);
            }
            return;
          }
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

        // Hàm vẽ ghế xoay công thái học hiện đại (chân sao 5 chấu + trụ hơi + nệm + cặp tay vịn + tựa lưng sắp chiều sâu 360°)
        const veGheCongThaiHoc = () => {
          const [chX, chY] = toWorld(0, bd * 0.66);
          const chBasePt = chieuDiem3D(chX, chY, zFloor + 0.03, proj);
          const chBaseR = Math.max(3.2, 0.34 * proj.scale);
          ctx.beginPath();
          ctx.ellipse(chBasePt.x, chBasePt.y, chBaseR, chBaseR * 0.66, 0, 0, Math.PI * 2);
          ctx.fillStyle = palette.shadowAmbient;
          ctx.fill();
          if (!laMatBang2D) {
            ctx.beginPath();
            for (let sp = 0; sp < 5; sp++) {
              const a = rad + (sp / 5) * Math.PI * 2;
              const tip = chieuDiem3D(chX + Math.cos(a) * 0.30, chY + Math.sin(a) * 0.30, zFloor + 0.05, proj);
              ctx.moveTo(chBasePt.x, chBasePt.y);
              ctx.lineTo(tip.x, tip.y);
            }
            ctx.strokeStyle = isDark ? '#64748b' : '#475569';
            ctx.lineWidth = Math.max(1.2, proj.scale * 0.07);
            ctx.lineCap = 'round';
            ctx.stroke();
          }
          veHopXoay3D(ctx, chX, chY, 0.08, 0.08, zFloor + 0.04, zFloor + 0.38, rotDeg, proj, palette, '#94a3b8', '#475569');
          const [bkX, bkY] = toWorld(0, bd * 0.66 + 0.22);
          const [lmX, lmY] = toWorld(0, bd * 0.66 + 0.20);
          const chairParts: Array<{ depth: number; draw: () => void }> = [
            {
              depth: chieuDiem3D(chX, chY, zFloor + 0.41, proj).depth,
              draw: () => {
                veHopXoay3D(ctx, chX, chY, 0.54, 0.48, zFloor + 0.37, zFloor + 0.45, rotDeg, proj, palette, palette.chairFill, '#1e293b', isDark ? 'rgba(255,255,255,0.10)' : 'rgba(255,255,255,0.16)');
              },
            },
            {
              depth: chieuDiem3D(bkX, bkY, zFloor + 0.72, proj).depth,
              draw: () => {
                veHopXoay3D(ctx, bkX, bkY, 0.50, 0.08, zFloor + 0.44, zFloor + 0.98, rotDeg, proj, palette, isDark ? '#4c5d70' : '#3a4a5a', '#16202b', 'rgba(255,255,255,0.12)');
                veHopXoay3D(ctx, lmX, lmY, 0.44, 0.04, zFloor + 0.58, zFloor + 0.66, rotDeg, proj, palette, '#64748b', '#334155');
              },
            },
          ];
          for (const side of [-1, 1]) {
            const [armX, armY] = toWorld(side * 0.25, bd * 0.66 + 0.02);
            chairParts.push({
              depth: chieuDiem3D(armX, armY, zFloor + 0.58, proj).depth,
              draw: () => {
                veHopXoay3D(ctx, armX, armY, 0.06, 0.26, zFloor + 0.55, zFloor + 0.61, rotDeg, proj, palette, '#475569', '#1e293b');
              },
            });
          }
          veNhomCoChieuSau(chairParts);
        };

        // Hàm vẽ bàn làm việc + toàn bộ thiết bị máy tính trên mặt bàn (sắp đúng chiều sâu chân/hộc tủ/yếm/màn hình)
        const veBanVaMayTinh = () => {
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

          // Bóng đổ mềm gầm bàn xuống mặt sàn
          veDaGiac2D(
            ctx,
            [
              chieuDiem3D(...toWorld(-bw * 0.50, -bd * 0.48), zFloor + 0.025, proj),
              chieuDiem3D(...toWorld(bw * 0.50, -bd * 0.48), zFloor + 0.025, proj),
              chieuDiem3D(...toWorld(bw * 0.50, bd * 0.52), zFloor + 0.025, proj),
              chieuDiem3D(...toWorld(-bw * 0.50, bd * 0.52), zFloor + 0.025, proj),
            ],
            palette.shadowAmbient,
          );

          if (ban.kieuBan === 'quay') {
            veHopXoay3D(ctx, cx, cy, bw * 0.92, bd * 0.78, zFloor, 0.11, rotDeg, proj, palette, '#1e293b', '#0f172a');
            veHopXoay3D(ctx, cx, cy, bw * 0.96, bd * 0.90, 0.11, bh - 0.11, rotDeg, proj, palette, deskSide, deskSide);
            if (!laMatBang2D) {
              veHopXoay3D(
                ctx,
                cx,
                cy,
                bw * 0.94,
                bd * 0.94,
                bh - 0.11,
                bh - 0.07,
                rotDeg,
                proj,
                palette,
                isDark ? '#6ee7b7' : '#d1fae5',
                isDark ? '#34d399' : '#a7f3d0',
              );
            }
            veHopXoay3D(ctx, cx, cy, bw * 1.04, bd * 1.04, bh - 0.07, bh, rotDeg, proj, palette, deskTop, palette.slabSideMid, dangChon ? palette.primary : palette.slabRimLight);
          } else if (ban.kieuBan === 'rack') {
            veHopXoay3D(ctx, cx, cy, bw * 0.94, bd * 0.90, zFloor, bh - 0.07, rotDeg, proj, palette, deskSide, deskSide);
            veHopXoay3D(ctx, cx, cy, bw, bd, bh - 0.07, bh, rotDeg, proj, palette, deskTop, deskSide, dangChon ? palette.primary : palette.slabRimLight);
          } else {
            // Sắp xếp 3 phần gầm bàn (chân thép trái, yếm lửng sau, hộc 3 ngăn kéo phải) theo chiều sâu camera trước khi đặt mặt bàn lên trên
            const pedW = Math.min(0.42, bw * 0.28);
            const [legLX, legLY] = toWorld(-bw * 0.45, 0);
            const [modX, modY] = toWorld(-pedW * 0.46, -bd * 0.36);
            const [pedX, pedY] = toWorld(bw * 0.5 - pedW * 0.5 - 0.04, -0.02);
            veNhomCoChieuSau([
              {
                depth: chieuDiem3D(legLX, legLY, (bh - 0.06) * 0.5, proj).depth,
                draw: () => {
                  veHopXoay3D(ctx, legLX, legLY, 0.07, bd * 0.86, zFloor, bh - 0.06, rotDeg, proj, palette, '#475569', '#25313e');
                },
              },
              {
                depth: chieuDiem3D(modX, modY, (bh + 0.16) * 0.5, proj).depth,
                draw: () => {
                  veHopXoay3D(ctx, modX, modY, Math.max(0.4, bw - pedW - 0.14), 0.06, 0.22, bh - 0.06, rotDeg, proj, palette, deskSide, deskSide);
                },
              },
              {
                depth: chieuDiem3D(pedX, pedY, (bh - 0.02) * 0.5, proj).depth,
                draw: () => {
                  veHopXoay3D(ctx, pedX, pedY, pedW, bd * 0.84, zFloor + 0.04, bh - 0.06, rotDeg, proj, palette, deskSide, deskSide);
                  // Rãnh 3 ngăn kéo chỉ hiển thị khi mặt trước hộc tủ hướng về camera
                  const frontDot = -sR * proj.sinY + cR * proj.cosY;
                  if (!laMatBang2D && frontDot > -0.1) {
                    ctx.beginPath();
                    for (const dz of [0.28, 0.52]) {
                      const p1 = chieuDiem3D(...toWorld(bw * 0.5 - pedW - 0.02, bd * 0.41), dz, proj);
                      const p2 = chieuDiem3D(...toWorld(bw * 0.5 - 0.06, bd * 0.41), dz, proj);
                      ctx.moveTo(p1.x, p1.y);
                      ctx.lineTo(p2.x, p2.y);
                    }
                    ctx.strokeStyle = isDark ? 'rgba(0,0,0,0.45)' : 'rgba(68,46,24,0.34)';
                    ctx.lineWidth = 0.85;
                    ctx.stroke();
                  }
                },
              },
            ]);
            // Mặt bàn gỗ tự nhiên mảnh tinh tế nhô nhẹ mép
            veHopXoay3D(
              ctx,
              cx,
              cy,
              bw,
              bd,
              bh - 0.06,
              bh,
              rotDeg,
              proj,
              palette,
              deskTop,
              deskSide,
              dangChon ? palette.primary : palette.slabRimLight,
            );
          }

          // Tấm lót bàn làm việc (desk mat) + ánh hắt màn hình nằm phẳng trên mặt bàn
          veDaGiac2D(
            ctx,
            [
              chieuDiem3D(...toWorld(-bw * 0.38, -bd * 0.02), bh + 0.008, proj),
              chieuDiem3D(...toWorld(bw * 0.24, -bd * 0.02), bh + 0.008, proj),
              chieuDiem3D(...toWorld(bw * 0.24, bd * 0.36), bh + 0.008, proj),
              chieuDiem3D(...toWorld(-bw * 0.38, bd * 0.36), bh + 0.008, proj),
            ],
            isDark ? 'rgba(15, 23, 34, 0.52)' : 'rgba(30, 41, 59, 0.17)',
            isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(15, 23, 42, 0.12)',
            0.65,
          );
          veDaGiac2D(
            ctx,
            [
              chieuDiem3D(...toWorld(-bw * 0.28, -bd * 0.10), bh + 0.011, proj),
              chieuDiem3D(...toWorld(bw * 0.16, -bd * 0.10), bh + 0.011, proj),
              chieuDiem3D(...toWorld(bw * 0.22, bd * 0.22), bh + 0.011, proj),
              chieuDiem3D(...toWorld(-bw * 0.34, bd * 0.22), bh + 0.011, proj),
            ],
            isDark ? 'rgba(125, 211, 252, 0.085)' : 'rgba(255, 255, 255, 0.26)',
          );

          // Sắp xếp toàn bộ thiết bị trên mặt bàn (thùng PC, màn hình, bàn phím, chuột) theo chiều sâu camera 360°!
          const mw = Math.min(0.92, bw * 0.44);
          const mh = 0.56;
          const [monX, monY] = toWorld(-bw * 0.07, -bd * 0.16);
          const [kbX, kbY] = toWorld(-bw * 0.08, bd * 0.18);
          const [msX, msY] = toWorld(bw * 0.16, bd * 0.19);
          // Vector mặt trước bàn (hướng +localY) chiếu sang camera: > 0 nghĩa là đang nhìn phía trước màn hình
          const screenFacingCamera = -sR * proj.sinY + cR * proj.cosY;
          const topParts: Array<{ depth: number; draw: () => void }> = [
            {
              depth: chieuDiem3D(kbX, kbY, bh + 0.02, proj).depth,
              draw: () => {
                veHopXoay3D(ctx, kbX, kbY, Math.min(0.58, bw * 0.34), 0.18, bh, bh + 0.028, rotDeg, proj, palette, isDark ? '#3a4a5c' : '#475569', '#1e293b', 'rgba(255,255,255,0.12)');
              },
            },
            {
              depth: chieuDiem3D(msX, msY, bh + 0.02, proj).depth,
              draw: () => {
                veHopXoay3D(ctx, msX, msY, 0.08, 0.12, bh, bh + 0.032, rotDeg, proj, palette, isDark ? '#64748b' : '#475569', '#1e293b');
              },
            },
            {
              depth: chieuDiem3D(monX, monY, bh + 0.32, proj).depth,
              draw: () => {
                veHopXoay3D(ctx, monX, monY, 0.28, 0.16, bh, bh + 0.022, rotDeg, proj, palette, '#cbd5e1', '#64748b');
                veHopXoay3D(ctx, monX, monY, 0.075, 0.045, bh + 0.022, bh + 0.17, rotDeg, proj, palette, '#dbe4ee', '#64748b');
                veHopXoay3D(
                  ctx,
                  monX,
                  monY,
                  mw,
                  0.038,
                  bh + 0.14,
                  bh + 0.14 + mh,
                  rotDeg,
                  proj,
                  palette,
                  '#0f172a',
                  '#1e293b',
                  dangChon ? '#ffffff' : 'rgba(255,255,255,0.16)',
                );
                // Chỉ vẽ giao diện màn hình khi đang nhìn mặt trước màn hình (tránh xuyên ra vỏ sau khi xoay 180°!)
                if (laMatBang2D || screenFacingCamera > -0.12) {
                  const [tlX, tlY] = toWorld(-bw * 0.07 - mw * 0.46, -bd * 0.16 + 0.024);
                  const [trX, trY] = toWorld(-bw * 0.07 + mw * 0.46, -bd * 0.16 + 0.024);
                  const sz0 = bh + 0.17;
                  const sz1 = bh + 0.11 + mh;
                  const pBL = chieuDiem3D(tlX, tlY, sz0, proj);
                  const pBR = chieuDiem3D(trX, trY, sz0, proj);
                  const pTR = chieuDiem3D(trX, trY, sz1, proj);
                  const pTL = chieuDiem3D(tlX, tlY, sz1, proj);
                  veDaGiac2D(ctx, [pBL, pBR, pTR, pTL], isDark ? '#101d28' : '#f4faf7');
                  const sbX = lerp(tlX, trX, 0.22);
                  const sbY = lerp(tlY, trY, 0.22);
                  veDaGiac2D(
                    ctx,
                    [pBL, chieuDiem3D(sbX, sbY, sz0, proj), chieuDiem3D(sbX, sbY, sz1, proj), pTL],
                    isDark ? '#182a38' : '#e2efe9',
                  );
                  veDaGiac2D(
                    ctx,
                    [
                      chieuDiem3D(tlX, tlY, lerp(sz0, sz1, 0.80), proj),
                      chieuDiem3D(trX, trY, lerp(sz0, sz1, 0.80), proj),
                      pTR,
                      pTL,
                    ],
                    statusColor,
                  );
                  if (!laMatBang2D) {
                    for (const [fz, endF] of [
                      [0.60, 0.86],
                      [0.42, 0.74],
                      [0.24, 0.62],
                    ] as const) {
                      const pL = chieuDiem3D(lerp(tlX, trX, 0.30), lerp(tlY, trY, 0.30), lerp(sz0, sz1, fz), proj);
                      const pR = chieuDiem3D(lerp(tlX, trX, endF), lerp(tlY, trY, endF), lerp(sz0, sz1, fz), proj);
                      ctx.beginPath();
                      ctx.moveTo(pL.x, pL.y);
                      ctx.lineTo(pR.x, pR.y);
                      ctx.strokeStyle = isDark ? 'rgba(186, 210, 228, 0.50)' : 'rgba(15, 98, 86, 0.34)';
                      ctx.lineWidth = 1.15;
                      ctx.stroke();
                    }
                    veDaGiac2D(
                      ctx,
                      [
                        pTL,
                        { x: lerp(pTL.x, pTR.x, 0.36), y: lerp(pTL.y, pTR.y, 0.36), depth: 0 },
                        { x: lerp(pBL.x, pBR.x, 0.14), y: lerp(pBL.y, pBR.y, 0.14), depth: 0 },
                        pBL,
                      ],
                      'rgba(255, 255, 255, 0.12)',
                    );
                  }
                } else {
                  // Mặt lưng màn hình tối giản có điểm logo inox nhỏ khi xoay nhìn từ sau lưng màn hình
                  const [bX, bY] = toWorld(-bw * 0.07, -bd * 0.16 - 0.025);
                  const bPt = chieuDiem3D(bX, bY, bh + 0.14 + mh * 0.58, proj);
                  ctx.beginPath();
                  ctx.arc(bPt.x, bPt.y, 1.5, 0, Math.PI * 2);
                  ctx.fillStyle = 'rgba(203, 213, 225, 0.45)';
                  ctx.fill();
                }
              },
            },
          ];

          if (ban.kieuBan !== 'rack') {
            const [pcX, pcY] = toWorld(bw * 0.35, -bd * 0.06);
            topParts.push({
              depth: chieuDiem3D(pcX, pcY, bh + 0.22, proj).depth,
              draw: () => {
                veHopXoay3D(ctx, pcX, pcY, 0.22, 0.44, bh, bh + 0.44, rotDeg, proj, palette, palette.rackTop, palette.rackSide, 'rgba(255,255,255,0.10)');
                if (!laMatBang2D && screenFacingCamera > -0.15) {
                  const [mL0, mL1] = [toWorld(bw * 0.35 - 0.07, -bd * 0.06 + 0.225), toWorld(bw * 0.35 + 0.07, -bd * 0.06 + 0.225)];
                  veDaGiac2D(
                    ctx,
                    [
                      chieuDiem3D(mL0[0], mL0[1], bh + 0.05, proj),
                      chieuDiem3D(mL1[0], mL1[1], bh + 0.05, proj),
                      chieuDiem3D(mL1[0], mL1[1], bh + 0.31, proj),
                      chieuDiem3D(mL0[0], mL0[1], bh + 0.31, proj),
                    ],
                    'rgba(15, 23, 42, 0.55)',
                  );
                  const [ledX, ledY] = toWorld(bw * 0.35, -bd * 0.06 + 0.228);
                  const ledPt = chieuDiem3D(ledX, ledY, bh + 0.37, proj);
                  ctx.beginPath();
                  ctx.arc(ledPt.x, ledPt.y, 1.55, 0, Math.PI * 2);
                  ctx.fillStyle = statusColor;
                  ctx.fill();
                }
              },
            });
          }
          veNhomCoChieuSau(topParts);
        };

        // Sắp xếp tổng thể Ghế xoay & Cụm Bàn máy tính theo chiều sâu thực 360° (ghế trước bàn luôn nổi trọn phía trước!)
        if (ban.kieuBan === 'rack') {
          veBanVaMayTinh();
        } else {
          const [chX, chY] = toWorld(0, bd * 0.66);
          const chairDepth = chieuDiem3D(chX, chY, zFloor + 0.55, proj).depth;
          const deskDepth = chieuDiem3D(cx, cy, bh * 0.5, proj).depth;
          if (chairDepth < deskDepth) {
            veGheCongThaiHoc();
            veBanVaMayTinh();
          } else {
            veBanVaMayTinh();
            veGheCongThaiHoc();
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

    // Ở chế độ 3D: vẽ tên các phòng trống bằng thẻ kiến trúc kính mờ thanh thoát (bỏ viền stroke đen/trắng đục!)
    const nhanPhongTrong = banVePhong?.nhanBuongSan?.filter((lb) => lb.laPhongTrong) ?? [];
    if (nhanPhongTrong.length > 0) {
      const fontSize = Math.round(Math.max(10.5, Math.min(12, proj.scale * 0.44)));
      const padX = 7;
      const pillH = fontSize + 7;
      const pillR = pillH * 0.5;
      ctx.save();
      ctx.font = `500 ${fontSize}px Roboto, -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const textFill = rgbaTuMauToken(docMauChuToken3D(isDark).textPrimary, isDark ? 0.86 : 0.82);
      const pillBg = isDark ? 'rgba(17, 24, 32, 0.68)' : 'rgba(255, 255, 255, 0.80)';
      const pillStroke = isDark ? 'rgba(255, 255, 255, 0.12)' : 'rgba(15, 28, 34, 0.12)';
      for (const lb of nhanPhongTrong) {
        const pt = chieuDiem3D(lb.x, lb.y, zFloor + 0.28, proj);
        const tw = ctx.measureText(lb.nhan).width;
        const bw = tw + padX * 2;
        const bx = Math.round(pt.x - bw * 0.5);
        const by = Math.round(pt.y - pillH * 0.5);
        ctx.beginPath();
        ctx.roundRect(bx, by, bw, pillH, pillR);
        ctx.fillStyle = pillBg;
        ctx.fill();
        ctx.strokeStyle = pillStroke;
        ctx.lineWidth = 0.85;
        ctx.stroke();
        ctx.fillStyle = textFill;
        ctx.fillText(lb.nhan, Math.round(pt.x), Math.round(pt.y + 0.4));
      }
      ctx.restore();
    }
  }

  // Ở chế độ Bằng 2D: in tên toàn bộ buồng/phòng, thang máy & cầu thang bằng thẻ mờ tinh gọn sắc nét
  if (laMatBang2D && banVePhong?.nhanBuongSan && banVePhong.nhanBuongSan.length > 0) {
    const fontSize = Math.round(Math.max(10, Math.min(12, proj.scale * 0.48)));
    const padX = 6;
    const pillH = fontSize + 6;
    const pillR = pillH * 0.5;
    ctx.save();
    ctx.font = `500 ${fontSize}px Roboto, -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const textFill = rgbaTuMauToken(docMauChuToken3D(isDark).textPrimary, isDark ? 0.90 : 0.86);
    const pillBg = isDark ? 'rgba(16, 23, 30, 0.72)' : 'rgba(255, 255, 255, 0.84)';
    const pillStroke = isDark ? 'rgba(255, 255, 255, 0.11)' : 'rgba(15, 28, 34, 0.11)';
    for (const lb of banVePhong.nhanBuongSan) {
      const pt = chieuDiem3D(lb.x, lb.y, zFloor + 0.05, proj);
      const tw = ctx.measureText(lb.nhan).width;
      const bw = tw + padX * 2;
      const bx = Math.round(pt.x - bw * 0.5);
      const by = Math.round(pt.y - pillH * 0.5);
      ctx.beginPath();
      ctx.roundRect(bx, by, bw, pillH, pillR);
      ctx.fillStyle = pillBg;
      ctx.fill();
      ctx.strokeStyle = pillStroke;
      ctx.lineWidth = 0.8;
      ctx.stroke();
      ctx.fillStyle = textFill;
      ctx.fillText(lb.nhan, Math.round(pt.x), Math.round(pt.y + 0.4));
    }
    ctx.restore();
  }

  // Chỉ dẫn hướng thông thoáng (hành lang, sảnh chính, Thông tầng) và cửa chính đặc biệt — đặt gọn ngoài mép sàn, tự căn hướng ra ngoài & chống tràn khung!
  {
    const edgeLabels: Array<{
      x: number;
      y: number;
      inX: number;
      inY: number;
      nhan: string;
    }> = [];
    for (const canh of ['bac', 'nam', 'tay', 'dong'] as const) {
      for (const km of khoangMoByCanh[canh]) {
        if (!km.nhanLoi) continue;
        const mid = (km.tu + km.den) * 0.5;
        if (canh === 'bac') edgeLabels.push({ x: mid, y: -1.15, inX: mid, inY: 0, nhan: km.nhanLoi });
        else if (canh === 'nam') edgeLabels.push({ x: mid, y: RD + 1.15, inX: mid, inY: RD, nhan: km.nhanLoi });
        else if (canh === 'tay') edgeLabels.push({ x: -0.78, y: mid, inX: 0, inY: mid, nhan: km.nhanLoi });
        else edgeLabels.push({ x: RW + 0.78, y: mid, inX: RW, inY: mid, nhan: km.nhanLoi });
      }
    }
    for (const door of cuaRaVaoList) {
      if (!door.nhan) continue;
      const mid = door.viTri + door.rong * 0.5;
      if (door.canh === 'bac') edgeLabels.push({ x: mid, y: -1.15, inX: mid, inY: 0, nhan: door.nhan });
      else if (door.canh === 'nam') edgeLabels.push({ x: mid, y: RD + 1.15, inX: mid, inY: RD, nhan: door.nhan });
      else if (door.canh === 'tay') edgeLabels.push({ x: -0.85, y: mid, inX: 0, inY: mid, nhan: door.nhan });
      else edgeLabels.push({ x: RW + 0.85, y: mid, inX: RW, inY: mid, nhan: door.nhan });
    }
    for (const ex of extraEdgeLabels) {
      edgeLabels.push(ex);
    }
    if (edgeLabels.length > 0) {
      const fontSize = Math.round(Math.max(10.5, Math.min(11.5, proj.scale * 0.43)));
      const padX = 7;
      const pillH = fontSize + 8;
      const pillR = pillH * 0.5;
      ctx.save();
      ctx.font = `500 ${fontSize}px Roboto, sans-serif`;
      ctx.textBaseline = 'middle';
      for (const el of edgeLabels) {
        const pt = chieuDiem3D(el.x, el.y, zFloor + 0.08, proj);
        const ptIn = chieuDiem3D(el.inX, el.inY, zFloor + 0.08, proj);
        const outDx = pt.x - ptIn.x;
        const tw = ctx.measureText(el.nhan).width;
        const boxW = tw + padX * 2;
        // Hướng hộp chữ luôn mọc ra phía ngoài thực trên màn hình ở mọi góc xoay 360° & giữ gọn trong [14, width - 14]
        let boxX = pt.x - boxW * 0.5;
        if (outDx > 6) boxX = pt.x + 2;
        else if (outDx < -6) boxX = pt.x - boxW - 2;
        const maxLeft = Math.max(14, width - boxW - 14);
        boxX = Math.max(14, Math.min(maxLeft, boxX));
        const boxY = Math.max(14, Math.min(height - pillH - 14, pt.y - pillH * 0.5));

        ctx.beginPath();
        ctx.roundRect(boxX, boxY, boxW, pillH, pillR);
        ctx.fillStyle = isDark ? 'rgba(15, 23, 42, 0.78)' : 'rgba(255, 255, 255, 0.90)';
        ctx.fill();
        ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.14)' : 'rgba(15, 23, 42, 0.14)';
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.textAlign = 'center';
        ctx.fillStyle = rgbaTuMauToken(docMauChuToken3D(isDark).textPrimary, isDark ? 0.92 : 0.88);
        ctx.fillText(el.nhan, boxX + boxW * 0.5, boxY + pillH * 0.5 + 0.5);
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
  // (chừa thoáng nút Tổng thể/Tách tầng phía trên & cụm 3D|2D + Thu phóng mảnh 50px ở góc dưới phải)
  const sorted = [...raw].sort((a, b) => b.thuTu - a.thuTu);
  const count = sorted.length;
  const topBound = 76;
  const bottomMargin = width >= 640 ? 74 : 64;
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
  const rightEdgeTarget = Math.max(185, width - (laManHinhRong ? 214 : 92));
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

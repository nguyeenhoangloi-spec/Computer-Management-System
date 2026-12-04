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
  roadFill: '#d3dcda',
  roadCurb: '#b9c6c2',
  roadDash: 'rgba(255,255,255,0.78)',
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
    const fitW = (width * (laManHinhRong ? 0.68 : 0.86)) / 138;
    const fitH = (height * 0.78) / lerp(88, 118, explodeT);
    baseScale = Math.min(fitW, fitH);
    centerX = laManHinhRong ? (laBang2D ? width * 0.35 : width * 0.39) : width * 0.46;
    centerY = lerp(height * 0.495, height * 0.49, explodeT);
    worldCx = 42;
    worldCy = 30;
    worldCz = lerp(20, 32, explodeT);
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

/** Cường độ nắng trên mặt đứng theo hướng chiếu tự nhiên (trên-trái-trước) */
function tinhHeSoAnhSang(nx: number, ny: number): number {
  const sunX = -0.52;
  const sunY = 0.72;
  return (nx * sunX + ny * sunY + 1) * 0.5;
}

/** Nền studio chuyển sắc tự nhiên + ánh sáng đỉnh mềm (không bệt, không ám xanh) */
function veNenStudio(ctx: CanvasRenderingContext2D, width: number, height: number, palette: BangMauKienTruc) {
  const grad = ctx.createRadialGradient(
    width * 0.44,
    height * 0.28,
    18,
    width * 0.5,
    height * 0.52,
    Math.max(width, height) * 0.82,
  );
  grad.addColorStop(0, palette.stageBgCenter);
  grad.addColorStop(0.55, palette.stageBgMid);
  grad.addColorStop(1, palette.stageBgEdge);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);
}

type KieuMatDungToaNha =
  | 'mac-dinh'
  | 'tuong-kem-cua-so'
  | 'cot-goc-vang'
  | 'canh-cheo-gach-do'
  | 'kinh-sanh-trung-tam'
  | 'sanh-chinh-kinh-do'
  | 'logo-dnc-t9';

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

/** Vẽ 1 mặt đứng tường kiến trúc (chuyển sắc kính bầu trời, lam gạch đỏ DNC, cửa sổ ô bệnh viện & cột góc vàng cát) */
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
    const creamFill =
      light > 0.62
        ? isDark
          ? '#b8b09c'
          : '#f0e8d6'
        : light > 0.34
          ? isDark
            ? '#928a79'
            : '#e1d6be'
          : isDark
            ? '#6c6659'
            : '#cbbda2';
    const goldPierFill =
      light > 0.55
        ? isDark
          ? '#a99360'
          : '#ddc484'
        : isDark
          ? '#827048'
          : '#c5aa6b';
    const brickFill =
      light > 0.55
        ? isDark
          ? '#8c3a2d'
          : '#9f4133'
        : isDark
          ? '#6a2a20'
          : '#7d3126';
    const winColor = options.laTangChon
      ? isDark
        ? 'rgba(253, 214, 122, 0.85)'
        : 'rgba(255, 240, 186, 0.96)'
      : isDark
        ? '#1a3646'
        : '#2b5870';
    const winFrame = isDark ? 'rgba(226, 232, 240, 0.25)' : 'rgba(255, 255, 255, 0.55)';
    const h = zTop - zBot;
    const ux = dx / len;
    const uy = dy / len;

    // 1. Nền tường chính (kem ngà ấm hoặc cột góc vàng cát)
    veDaGiac2D(
      ctx,
      [b1, b2, t2, t1],
      kieu === 'cot-goc-vang' ? goldPierFill : creamFill,
      isDark ? 'rgba(0,0,0,0.14)' : 'rgba(92, 76, 48, 0.14)',
      0.55,
    );

    // Gờ phào chỉ trắng/kem mảnh ở đỉnh mỗi tầng
    if (light > 0.45) {
      ctx.beginPath();
      ctx.moveTo(t1.x, t1.y);
      ctx.lineTo(t2.x, t2.y);
      ctx.strokeStyle = isDark ? 'rgba(255, 248, 232, 0.22)' : 'rgba(255, 253, 246, 0.72)';
      ctx.lineWidth = 0.8;
      ctx.stroke();
    }

    // 2. Cánh vát chéo 45° ốp gạch / lam đỏ đất nung đặc trưng (Tầng 4–8) — gom nét vẽ hàng loạt để giữ 60 FPS
    if (kieu === 'canh-cheo-gach-do' && len >= 6) {
      const cols = Math.max(4, Math.round(len / 2.75));
      const pad = 0.65;
      const span = len - pad * 2;
      const step = span / cols;
      const zBrickBot = zBot + h * 0.04;
      const zBrickTop = zTop - h * 0.06;
      const zWinBot = zBot + h * 0.24;
      const zWinTop = zBot + h * 0.78;
      const litIndices: number[] = [];

      // Lượt 1: Gom toàn bộ trụ gạch đỏ đất nung vào 1 lệnh fill + stroke duy nhất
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
      ctx.strokeStyle = isDark ? 'rgba(40,12,8,0.35)' : 'rgba(72,22,16,0.22)';
      ctx.lineWidth = 0.45;
      ctx.lineJoin = 'round';
      ctx.stroke();

      // Lượt 2: Gom toàn bộ ô cửa sổ tối kẹp giữa trụ gạch vào 1 lệnh fill + stroke duy nhất
      ctx.beginPath();
      let hasDarkWin = false;
      for (let i = 0; i < cols; i++) {
        const litNight =
          isDark &&
          !options.laTangChon &&
          (Math.abs(Math.sin(x1 * 1.9 + zBot * 3.7 + i * 4.3) * 1000) % 1) < 0.25;
        if (litNight) {
          litIndices.push(i);
          continue;
        }
        hasDarkWin = true;
        const s0 = pad + i * step;
        const sWinStart = s0 + step * 0.62;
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
        ctx.fillStyle = winColor;
        ctx.fill();
        ctx.strokeStyle = winFrame;
        ctx.lineWidth = 0.45;
        ctx.stroke();
      }

      // Lượt 3 (chỉ chế độ tối): Gom các ô sáng đèn đêm vào 1 lệnh duy nhất
      if (litIndices.length > 0) {
        ctx.beginPath();
        for (const i of litIndices) {
          const s0 = pad + i * step;
          const sWinStart = s0 + step * 0.62;
          const sWinEnd = s0 + step * 0.94;
          themTuGiacVaoPath(
            ctx,
            chieuDiem3D(x1 + ux * sWinStart, y1 + uy * sWinStart, zWinBot, proj),
            chieuDiem3D(x1 + ux * sWinEnd, y1 + uy * sWinEnd, zWinBot, proj),
            chieuDiem3D(x1 + ux * sWinEnd, y1 + uy * sWinEnd, zWinTop, proj),
            chieuDiem3D(x1 + ux * sWinStart, y1 + uy * sWinStart, zWinTop, proj),
          );
        }
        ctx.fillStyle = 'rgba(254, 224, 158, 0.45)';
        ctx.fill();
        ctx.strokeStyle = winFrame;
        ctx.lineWidth = 0.45;
        ctx.stroke();
      }
      return;
    }

    // 3. Khối sảnh kính xanh ngọc lam trung tâm (Trục 9–11, Tầng 4–8)
    if (kieu === 'kinh-sanh-trung-tam') {
      const pad = 1.65;
      const gx1 = x1 + ux * pad;
      const gy1 = y1 + uy * pad;
      const gx2 = x2 - ux * pad;
      const gy2 = y2 - uy * pad;
      const gb1 = chieuDiem3D(gx1, gy1, zBot + h * 0.08, proj);
      const gb2 = chieuDiem3D(gx2, gy2, zBot + h * 0.08, proj);
      const gt2 = chieuDiem3D(gx2, gy2, zTop - h * 0.12, proj);
      const gt1 = chieuDiem3D(gx1, gy1, zTop - h * 0.12, proj);
      const grad = ctx.createLinearGradient(gt1.x, gt1.y, gb1.x, gb1.y);
      if (options.laTangChon) {
        grad.addColorStop(0, isDark ? 'rgba(253, 211, 114, 0.78)' : 'rgba(255, 242, 195, 0.96)');
        grad.addColorStop(1, palette.glassWarmGlow);
      } else {
        grad.addColorStop(0, isDark ? '#328297' : '#5cb6c9');
        grad.addColorStop(1, isDark ? '#1a4c5c' : '#2d768a');
      }
      veDaGiac2D(ctx, [gb1, gb2, gt2, gt1], grad as unknown as string, winFrame, 0.65);
      // 3 đố đứng + 1 thanh ngang chia ô kính xanh sảnh trung tâm
      ctx.beginPath();
      for (const f of [0.25, 0.5, 0.75]) {
        const mx = lerp(gx1, gx2, f);
        const my = lerp(gy1, gy2, f);
        const mb = chieuDiem3D(mx, my, zBot + h * 0.08, proj);
        const mt = chieuDiem3D(mx, my, zTop - h * 0.12, proj);
        ctx.moveTo(mb.x, mb.y);
        ctx.lineTo(mt.x, mt.y);
      }
      const tr1 = chieuDiem3D(gx1, gy1, zBot + h * 0.52, proj);
      const tr2 = chieuDiem3D(gx2, gy2, zBot + h * 0.52, proj);
      ctx.moveTo(tr1.x, tr1.y);
      ctx.lineTo(tr2.x, tr2.y);
      ctx.strokeStyle = isDark ? 'rgba(203, 232, 240, 0.35)' : 'rgba(255, 255, 255, 0.62)';
      ctx.lineWidth = 0.7;
      ctx.stroke();
      return;
    }

    // 4. Tường trán Tầng 9 trung tâm gắn Logo tròn xanh lá đặc trưng DNC
    if (kieu === 'logo-dnc-t9') {
      const cx = (x1 + x2) * 0.5;
      const cy = (y1 + y2) * 0.5;
      const cz = zBot + h * 0.54;
      const cpt = chieuDiem3D(cx, cy, cz, proj);
      const r = Math.max(3.2, 1.15 * proj.scale);
      if (proj.cosY > -0.1) {
        ctx.beginPath();
        ctx.arc(cpt.x, cpt.y, r, 0, Math.PI * 2);
        ctx.fillStyle = '#15803d';
        ctx.fill();
        ctx.strokeStyle = '#d4a63a';
        ctx.lineWidth = Math.max(1.0, r * 0.18);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(cpt.x, cpt.y, r * 0.45, 0, Math.PI * 2);
        ctx.fillStyle = '#dcfce7';
        ctx.fill();
      }
      return;
    }

    // 5. Mặt kính vát 45° Sảnh chính Đông-Nam (Tầng 1–2): kính xanh lam đậm + lưới lam đỏ nâu đặc trưng ảnh thật
    if (kieu === 'sanh-chinh-kinh-do') {
      const gb1 = chieuDiem3D(x1 + ux * 0.5, y1 + uy * 0.5, zBot + h * 0.08, proj);
      const gb2 = chieuDiem3D(x2 - ux * 0.5, y2 - uy * 0.5, zBot + h * 0.08, proj);
      const gt2 = chieuDiem3D(x2 - ux * 0.5, y2 - uy * 0.5, zTop - h * 0.08, proj);
      const gt1 = chieuDiem3D(x1 + ux * 0.5, y1 + uy * 0.5, zTop - h * 0.08, proj);
      const grad = ctx.createLinearGradient(gt1.x, gt1.y, gb1.x, gb1.y);
      if (options.laTangChon) {
        grad.addColorStop(0, isDark ? '#2a8fa8' : '#2694b0');
        grad.addColorStop(1, isDark ? '#185468' : '#18637a');
      } else {
        grad.addColorStop(0, isDark ? '#1a6882' : '#187c96');
        grad.addColorStop(1, isDark ? '#0e3b4d' : '#0f4c63');
      }
      veDaGiac2D(ctx, [gb1, gb2, gt2, gt1], grad as unknown as string, isDark ? 'rgba(180,85,68,0.45)' : 'rgba(130,45,35,0.45)', 0.75);
      // Lưới lam ngang & dọc sắc đỏ nâu trên tầng 2 + khung nhôm trên tầng 1
      const ribs = Math.max(5, Math.round(len / 3.4));
      ctx.beginPath();
      for (let m = 1; m < ribs; m++) {
        const f = m / ribs;
        const rx = lerp(x1 + ux * 0.5, x2 - ux * 0.5, f);
        const ry = lerp(y1 + uy * 0.5, y2 - uy * 0.5, f);
        const rb = chieuDiem3D(rx, ry, zBot + h * 0.08, proj);
        const rt = chieuDiem3D(rx, ry, zTop - h * 0.08, proj);
        ctx.moveTo(rb.x, rb.y);
        ctx.lineTo(rt.x, rt.y);
      }
      for (const zf of [0.38, 0.68]) {
        const l1 = chieuDiem3D(x1 + ux * 0.5, y1 + uy * 0.5, zBot + h * zf, proj);
        const l2 = chieuDiem3D(x2 - ux * 0.5, y2 - uy * 0.5, zBot + h * zf, proj);
        ctx.moveTo(l1.x, l1.y);
        ctx.lineTo(l2.x, l2.y);
      }
      ctx.strokeStyle =
        options.thuTuTang === 2
          ? isDark
            ? 'rgba(186, 82, 66, 0.72)'
            : 'rgba(154, 56, 42, 0.80)'
          : isDark
            ? 'rgba(148, 212, 228, 0.34)'
            : 'rgba(206, 240, 248, 0.55)';
      ctx.lineWidth = options.thuTuTang === 2 ? 1.1 : 0.75;
      ctx.stroke();
      return;
    }

    // 6. Tường kem sáng + hàng cửa sổ ô bệnh viện gọn gàng (gom nét vẽ hàng loạt để giữ 60 FPS)
    if (options.coKinh && len >= 3.2 && h >= 1.55) {
      // Nếu là mặt tiền phía Nam Tầng 1–2 (y ≈ YA = 52.4), góc phải (x > 60) là vách kính xanh nối sang Sảnh chính!
      const laMatTienKinh = (options.thuTuTang === 1 || options.thuTuTang === 2) && Math.abs(dy) < 0.5 && Math.abs(y1 - 52.4) < 0.8 && len > 40;
      const winCount = Math.max(1, Math.floor((len - 1.6) / 3.9));
      const pad = Math.min(1.1, len * 0.08);
      const step = (len - pad * 2) / winCount;
      const zGlassBot = zBot + h * 0.08;
      const zGlassTop = zTop - h * 0.08;
      const zWinBot = zBot + h * 0.24;
      const zWinTop = zBot + h * 0.76;
      const glassIndices: number[] = [];
      const litIndices: number[] = [];

      // Lượt 1: Gom toàn bộ cửa sổ tối tiêu chuẩn vào 1 path duy nhất
      ctx.beginPath();
      let hasDarkWin = false;
      for (let m = 0; m < winCount; m++) {
        const s0 = pad + m * step + step * 0.16;
        const s1 = pad + m * step + step * 0.84;
        const wxMid = x1 + ux * ((s0 + s1) * 0.5);
        if (laMatTienKinh && wxMid > 59) {
          glassIndices.push(m);
          continue;
        }
        const litNight =
          isDark &&
          !options.laTangChon &&
          (Math.abs(Math.sin(x1 * 1.7 + y1 * 2.3 + zBot * 3.1 + m * 5.7) * 1000) % 1) < 0.22;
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
        ctx.fillStyle = winColor;
        ctx.fill();
        ctx.strokeStyle = winFrame;
        ctx.lineWidth = 0.48;
        ctx.stroke();
      }

      // Lượt 2: Gom toàn bộ vách kính xanh lam nối sảnh chính (nếu có)
      if (glassIndices.length > 0) {
        ctx.beginPath();
        for (const m of glassIndices) {
          const g0 = pad + m * step;
          const g1 = pad + (m + 1) * step;
          themTuGiacVaoPath(
            ctx,
            chieuDiem3D(x1 + ux * g0, y1 + uy * g0, zGlassBot, proj),
            chieuDiem3D(x1 + ux * g1, y1 + uy * g1, zGlassBot, proj),
            chieuDiem3D(x1 + ux * g1, y1 + uy * g1, zGlassTop, proj),
            chieuDiem3D(x1 + ux * g0, y1 + uy * g0, zGlassTop, proj),
          );
        }
        ctx.fillStyle = options.laTangChon
          ? isDark
            ? '#2a8fa8'
            : '#2694b0'
          : isDark
            ? '#1a6882'
            : '#187c96';
        ctx.fill();
        ctx.strokeStyle = isDark ? 'rgba(148, 212, 228, 0.35)' : 'rgba(210, 240, 248, 0.55)';
        ctx.lineWidth = 0.55;
        ctx.stroke();
      }

      // Lượt 3 (chỉ chế độ tối): Gom toàn bộ cửa sổ sáng đèn đêm vào 1 path duy nhất
      if (litIndices.length > 0) {
        ctx.beginPath();
        for (const m of litIndices) {
          const s0 = pad + m * step + step * 0.16;
          const s1 = pad + m * step + step * 0.84;
          themTuGiacVaoPath(
            ctx,
            chieuDiem3D(x1 + ux * s0, y1 + uy * s0, zWinBot, proj),
            chieuDiem3D(x1 + ux * s1, y1 + uy * s1, zWinBot, proj),
            chieuDiem3D(x1 + ux * s1, y1 + uy * s1, zWinTop, proj),
            chieuDiem3D(x1 + ux * s0, y1 + uy * s0, zWinTop, proj),
          );
        }
        ctx.fillStyle = 'rgba(254, 224, 158, 0.48)';
        ctx.fill();
        ctx.strokeStyle = winFrame;
        ctx.lineWidth = 0.48;
        ctx.stroke();
      }

      // Điểm nhấn trụ đứng vàng cát mảnh ở hai mép mặt đứng rộng (kiểu gân tường thật trên cánh Tây T1–T3)
      if (kieu === 'tuong-kem-cua-so' && len >= 20 && (options.thuTuTang ?? 0) <= 3) {
        ctx.beginPath();
        for (const frac of [0.02, 0.98]) {
          const sA = len * frac - 0.55;
          const sB = len * frac + 0.55;
          themTuGiacVaoPath(
            ctx,
            chieuDiem3D(x1 + ux * sA, y1 + uy * sA, zBot, proj),
            chieuDiem3D(x1 + ux * sB, y1 + uy * sB, zBot, proj),
            chieuDiem3D(x1 + ux * sB, y1 + uy * sB, zTop, proj),
            chieuDiem3D(x1 + ux * sA, y1 + uy * sA, zTop, proj),
          );
        }
        ctx.fillStyle = goldPierFill;
        ctx.fill();
      }
    }
    return;
  }

  // Giữ bê tông kiến trúc trung tính sang trọng cho các cấu kiện nội thất/Cấp 2/Cấp 3
  const baseFill =
    options.fillOverride ??
    (light > 0.62
      ? palette.wallFaceSun
      : light > 0.34
        ? palette.wallFaceMid
        : palette.wallFaceShade);

  veDaGiac2D(ctx, [b1, b2, t2, t1], baseFill, 'rgba(0,0,0,0.06)', 0.55);

  // Cạnh bắt sáng mảnh dọc đỉnh tường phía đón nắng
  if (light > 0.52) {
    ctx.beginPath();
    ctx.moveTo(t1.x, t1.y);
    ctx.lineTo(t2.x, t2.y);
    ctx.strokeStyle = palette.slabRimLight;
    ctx.lineWidth = 0.85;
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
    topFill: string;
    topStroke?: string;
    topStrokeWidth?: number;
    coKinh?: boolean;
    laTangChon?: boolean;
    sideFillOverride?: string;
    veBongDay?: boolean;
    tyLeBong?: number;
    thuTuTangKienTruc?: number;
  },
) {
  if (options.veBongDay) {
    const s = options.tyLeBong ?? 1;
    // Đổ bóng tiếp xúc 2 lớp tỷ lệ chuẩn theo quy mô công trình (1.0 cho tòa nhà 100m, 0.16 cho phòng 16m)
    const softPts = daGiac.map(([x, y]) => chieuDiem3D(x + 2.0 * s, y + 2.4 * s, zBot - 0.08 * s, proj));
    const tightPts = daGiac.map(([x, y]) => chieuDiem3D(x + 0.7 * s, y + 0.85 * s, zBot - 0.04 * s, proj));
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

/** Cây xanh kiến trúc đa tán chân thực (bồn gốc đá + bóng đổ nắng mềm + thân + 5 chùm tán lá đổ sáng hữu cơ) */
function veCayXanhKienTruc3D(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  zBase: number,
  kichCo: number,
  proj: ThongSoChieu,
  palette: BangMauKienTruc,
) {
  const r = Math.max(2.3, kichCo * 0.44 * proj.scale);
  const pGround = chieuDiem3D(x, y, zBase + 0.04, proj);
  const pShadow = chieuDiem3D(x + kichCo * 0.42, y + kichCo * 0.48, zBase + 0.02, proj);
  const pMid = chieuDiem3D(x, y, zBase + kichCo * 0.58, proj);
  const pTop = chieuDiem3D(x, y, zBase + kichCo * 0.96, proj);

  // Bóng đổ chéo mềm theo hướng nắng
  ctx.beginPath();
  ctx.ellipse(pShadow.x, pShadow.y, r * 1.18, r * 0.68, -0.35, 0, Math.PI * 2);
  ctx.fillStyle = palette.shadowAmbient;
  ctx.fill();

  // Viền bồn cây tròn tinh tế ở gốc
  ctx.beginPath();
  ctx.ellipse(pGround.x, pGround.y, r * 0.44, r * 0.28, 0, 0, Math.PI * 2);
  ctx.fillStyle = palette.isDark ? 'rgba(65, 82, 74, 0.72)' : 'rgba(134, 158, 144, 0.55)';
  ctx.fill();

  // Thân cây thuôn tự nhiên
  ctx.beginPath();
  ctx.moveTo(pGround.x, pGround.y);
  ctx.lineTo(pMid.x, pMid.y);
  ctx.strokeStyle = palette.treeTrunk;
  ctx.lineWidth = Math.max(1.4, r * 0.22);
  ctx.lineCap = 'round';
  ctx.stroke();

  // 5 chùm tán lá phân lớp sâu -> sáng đỉnh đón nắng (gom theo cùng màu để giảm 40% lệnh vẽ)
  ctx.beginPath();
  ctx.arc(pMid.x + r * 0.22, pMid.y + r * 0.12, r * 0.82, 0, Math.PI * 2);
  ctx.moveTo(pMid.x - r * 0.28 + r * 0.72, pMid.y + r * 0.04);
  ctx.arc(pMid.x - r * 0.28, pMid.y + r * 0.04, r * 0.72, 0, Math.PI * 2);
  ctx.fillStyle = palette.treeFoliageDark;
  ctx.fill();

  ctx.beginPath();
  ctx.arc(pMid.x - r * 0.14, pMid.y - r * 0.08, r * 0.80, 0, Math.PI * 2);
  ctx.moveTo(pMid.x + r * 0.20 + r * 0.66, pMid.y - r * 0.14);
  ctx.arc(pMid.x + r * 0.20, pMid.y - r * 0.14, r * 0.66, 0, Math.PI * 2);
  ctx.fillStyle = palette.treeFoliageMid;
  ctx.fill();

  ctx.beginPath();
  ctx.arc(pTop.x - r * 0.14, pTop.y, r * 0.62, 0, Math.PI * 2);
  ctx.fillStyle = palette.treeFoliageSun;
  ctx.fill();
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

  // Bóng chân tường AO mềm nằm sát sàn
  if (tuong.loai !== 'lan-can') {
    const aoPad = thickness * 1.15;
    const anx = (-dy / len) * aoPad;
    const any = (dx / len) * aoPad;
    const aoPts: Diem2D[] = [
      [tuong.x1 + anx + 0.35, tuong.y1 + any + 0.45],
      [tuong.x2 + anx + 0.35, tuong.y2 + any + 0.45],
      [tuong.x2 - anx + 0.35, tuong.y2 - any + 0.45],
      [tuong.x1 - anx + 0.35, tuong.y1 - any + 0.45],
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
      // 3 chấm đèn LED trạng thái xanh ngọc / xanh dương trên tủ rack
      for (let i = 0; i < 3; i++) {
        const led = chieuDiem3D(cx - item.w * 0.22 + i * item.w * 0.22, cy + item.h * 0.45, zBase + 1.72, proj);
        ctx.beginPath();
        ctx.arc(led.x, led.y, Math.max(1.1, proj.scale * 0.14), 0, Math.PI * 2);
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
  }
}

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
  veDaGiac2D(ctx, pts.map(([x, y]) => chieuDiem3D(x, y, zBase + 0.06, proj)), palette.stairBase, palette.stairStep, 0.8);
  const steps = 7;
  ctx.beginPath();
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const p1 =
      st.huong === 'doc'
        ? chieuDiem3D(st.x + 0.2, st.y + st.h * t, zBase + 0.08, proj)
        : chieuDiem3D(st.x + st.w * t, st.y + 0.2, zBase + 0.08, proj);
    const p2 =
      st.huong === 'doc'
        ? chieuDiem3D(st.x + st.w - 0.2, st.y + st.h * t, zBase + 0.08, proj)
        : chieuDiem3D(st.x + st.w * t, st.y + st.h - 0.2, zBase + 0.08, proj);
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
  }
  ctx.strokeStyle = palette.stairStep;
  ctx.lineWidth = 0.8;
  ctx.stroke();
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
 * Khối nhà riêng Khoa Kiểm soát nhiễm khuẩn (KSNK) nằm bên ngoài góc Tây-Nam gần Cổng bệnh viện
 * (bên trái dải cây xanh mặt Tây tòa nhà chính).
 */
const DA_GIAC_KHU_KSNK: Diem2D[] = [
  [-21.5, 36.0],
  [-8.5, 36.0],
  [-8.5, 50.5],
  [-21.5, 50.5],
];
const TAM_KHU_KSNK = { x: -15.0, y: 43.25, zRoof: 6.8 };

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
  height: number;
  isDark: boolean;
  camera: CameraKienTruc3D;
  explodeT: number;
  danhSachTang: TangRenderInput[];
  tangChonThuTu: number | null;
  tangHoverThuTu: number | null;
  tangNoiBatThuTu?: ReadonlySet<number>;
  khuNgoaiHoverMa?: string | null;
}): KetQuaVeToaNha {
  const {
    ctx,
    width,
    height,
    isDark,
    camera,
    explodeT,
    danhSachTang,
    tangChonThuTu,
    tangHoverThuTu,
    tangNoiBatThuTu,
    khuNgoaiHoverMa = null,
  } = params;

  const palette = isDark ? MAU_TOI : MAU_SANG;
  const laManHinhRong = width >= 560;
  const proj = taoThongSoChieu({
    width,
    height,
    camera,
    cheDo: 'toa-nha',
    explodeT,
    laManHinhRong,
  });

  veNenStudio(ctx, width, height, palette);

  // 1. Bệ khuôn viên bệnh viện đại học (ôm trọn Khối KSNK góc Tây-Nam, Nhà để xe mặt tiền, Đảo cọ Đông-Nam & Thảm cỏ trước)
  const campusBase: Diem2D[] = [
    [-26.5, -12],
    [110, -12],
    [110, 74],
    [-26.5, 74],
  ];
  veKhoiDaGiac3D(ctx, campusBase, -2.6, 0, proj, palette, {
    topFill: palette.groundBaseTop,
    topStroke: palette.groundBaseRim,
    sideFillOverride: palette.groundBaseSide,
    veBongDay: true,
  });

  // Đường nội bộ phía Bắc (chạy sát mép Bắc Tầng Hầm để 2 ram dốc xe máy lên/xuống hợp lý 100% khi xoay sau 180°)
  veDaGiac2D(
    ctx,
    [
      chieuDiem3D(-5, -10.4, 0.05, proj),
      chieuDiem3D(105, -10.4, 0.05, proj),
      chieuDiem3D(105, -3.6, 0.05, proj),
      chieuDiem3D(-5, -3.6, 0.05, proj),
    ],
    palette.roadFill,
    palette.roadCurb,
    0.75,
  );
  ctx.save();
  ctx.setLineDash([5, 6]);
  ctx.beginPath();
  const rn1 = chieuDiem3D(2, -7.0, 0.08, proj);
  const rn2 = chieuDiem3D(98, -7.0, 0.08, proj);
  ctx.moveTo(rn1.x, rn1.y);
  ctx.lineTo(rn2.x, rn2.y);
  ctx.strokeStyle = palette.roadDash;
  ctx.lineWidth = 0.9;
  ctx.stroke();
  ctx.restore();

  // Sân đón bệnh & đường cong vào Sảnh chính vát 45° Đông-Nam kèm đảo tiểu cảnh cọ + hồ nước tròn đúng ảnh thực tế
  veDaGiac2D(
    ctx,
    [
      chieuDiem3D(74.85, 52.4, 0.07, proj),
      chieuDiem3D(99.45, 27.8, 0.07, proj),
      chieuDiem3D(107.5, 35.8, 0.07, proj),
      chieuDiem3D(107.5, 65.4, 0.07, proj),
      chieuDiem3D(74.85, 65.4, 0.07, proj),
    ],
    palette.roadFill,
    palette.roadCurb,
    0.75,
  );
  // Đảo bồn cây tròn tiểu cảnh cọ + hồ nước ngay trước Sảnh chính Đông-Nam (cx = 95.4, cy = 53.8)
  {
    const islandPts: Diem2D[] = [];
    const poolPts: Diem2D[] = [];
    for (let k = 0; k < 18; k++) {
      const a = (k / 18) * Math.PI * 2;
      islandPts.push([95.4 + Math.cos(a) * 4.5, 53.8 + Math.sin(a) * 3.8]);
      poolPts.push([95.4 + Math.cos(a) * 2.5, 53.8 + Math.sin(a) * 2.1]);
    }
    veDaGiac2D(ctx, islandPts.map(([x, y]) => chieuDiem3D(x, y, 0.14, proj)), palette.lawnTop, palette.terracePaving, 1.3);
    veDaGiac2D(ctx, poolPts.map(([x, y]) => chieuDiem3D(x, y, 0.18, proj)), isDark ? '#14586c' : '#38bdf8', palette.slabRimLight, 0.8);
  }

  // Sân kỹ thuật lát gạch cho Khu Kiểm soát nhiễm khuẩn (KSNK) góc Tây-Nam + lối kết nối ra đường cổng chính
  veDaGiac2D(
    ctx,
    [
      chieuDiem3D(-23.2, 34.0, 0.06, proj),
      chieuDiem3D(-6.8, 34.0, 0.06, proj),
      chieuDiem3D(-6.8, 52.4, 0.06, proj),
      chieuDiem3D(-23.2, 52.4, 0.06, proj),
    ],
    palette.terracePaving,
    palette.roadCurb,
    0.7,
  );
  veDaGiac2D(
    ctx,
    [
      chieuDiem3D(-17.4, 52.4, 0.06, proj),
      chieuDiem3D(-12.6, 52.4, 0.06, proj),
      chieuDiem3D(-12.6, 57.6, 0.06, proj),
      chieuDiem3D(-17.4, 57.6, 0.06, proj),
    ],
    palette.terracePaving,
    palette.roadCurb,
    0.6,
  );

  // Làn xe đón bệnh phía mặt tiền kéo dài tới Cổng bệnh viện phía Tây + viền bó vỉa
  veDaGiac2D(
    ctx,
    [
      chieuDiem3D(-25.5, 59.6, 0.06, proj),
      chieuDiem3D(107.5, 59.6, 0.06, proj),
      chieuDiem3D(107.5, 65.8, 0.06, proj),
      chieuDiem3D(-25.5, 65.8, 0.06, proj),
    ],
    palette.roadFill,
    palette.roadCurb,
    0.8,
  );
  ctx.save();
  ctx.setLineDash([6, 6]);
  ctx.beginPath();
  const r1 = chieuDiem3D(-22, 62.7, 0.1, proj);
  const r2 = chieuDiem3D(84, 62.7, 0.1, proj);
  ctx.moveTo(r1.x, r1.y);
  ctx.lineTo(r2.x, r2.y);
  ctx.strokeStyle = palette.roadDash;
  ctx.lineWidth = 1.1;
  ctx.stroke();
  ctx.restore();

  // Thảm cỏ xanh lớn mặt tiền trước nhà xe (khớp ảnh thực tế Bệnh viện ĐH Nam Cần Thơ!)
  veDaGiac2D(
    ctx,
    [
      chieuDiem3D(-4.5, 66.6, 0.08, proj),
      chieuDiem3D(84.0, 66.6, 0.08, proj),
      chieuDiem3D(84.0, 72.8, 0.08, proj),
      chieuDiem3D(-4.5, 72.8, 0.08, proj),
    ],
    palette.lawnTop,
    palette.lawnBorder,
    0.85,
  );

  // Vạch qua đường trắng trước Sảnh chính đón bệnh (Trục 12–14)
  for (let s = 0; s < 5; s++) {
    const sy = 60.2 + s * 1.15;
    veDaGiac2D(
      ctx,
      [
        chieuDiem3D(78, sy, 0.09, proj),
        chieuDiem3D(82.4, sy, 0.09, proj),
        chieuDiem3D(82.4, sy + 0.58, 0.09, proj),
        chieuDiem3D(78, sy + 0.58, 0.09, proj),
      ],
      palette.roadDash,
    );
  }

  const laMatBang2D = camera.pitchDeg < 14;

  // Hàm vẽ Nhà để xe mái tôn kem dài phía trước Cánh Tây + đảo cọ Đông-Nam + xe cứu thương & ô tô (tự đổi chiều sâu 360°!)
  const veXeKhuonVien = () => {
    // Nhà để xe mái tôn kem dài đặc trưng trước cánh Tây (x = 2..57, y = 54.6..58.8) đúng ảnh thực tế!
    veDaGiac2D(
      ctx,
      [
        chieuDiem3D(2.0, 54.6, 0.08, proj),
        chieuDiem3D(57.0, 54.6, 0.08, proj),
        chieuDiem3D(57.0, 58.8, 0.08, proj),
        chieuDiem3D(2.0, 58.8, 0.08, proj),
      ],
      palette.isDark ? 'rgba(9, 14, 20, 0.65)' : 'rgba(51, 65, 85, 0.22)',
      palette.roadCurb,
      0.6,
    );
    if (!laMatBang2D) {
      for (const px of [4, 14, 24, 34, 44, 55]) {
        veHopXoay3D(ctx, px, 55.2, 0.36, 0.36, 0.08, 2.2, 0, proj, palette, '#64748b', '#334155');
        veHopXoay3D(ctx, px, 58.2, 0.36, 0.36, 0.08, 2.2, 0, proj, palette, '#64748b', '#334155');
      }
    }
    veHopXoay3D(
      ctx,
      29.5,
      56.7,
      55.6,
      4.5,
      2.15,
      2.55,
      0,
      proj,
      palette,
      isDark ? '#aba28e' : '#ede4ce',
      isDark ? '#787163' : '#cfc2a6',
      isDark ? 'rgba(255,248,232,0.22)' : 'rgba(130, 114, 82, 0.35)',
      !laMatBang2D,
      0.32,
    );
    // 3 cây cọ xanh trên đảo tròn trước Sảnh chính + hàng cây dọc thảm cỏ mặt tiền
    for (const [tx, ty, sz] of [
      [93.2, 53.0, 3.6],
      [97.5, 53.4, 3.6],
      [95.4, 55.2, 3.2],
      [4, 71.2, 3.4],
      [18, 71.2, 3.4],
      [32, 71.2, 3.4],
      [46, 71.2, 3.4],
      [60, 71.2, 3.4],
      [74, 71.2, 3.4],
    ]) {
      veCayXanhKienTruc3D(ctx, tx, ty, 0.14, sz, proj, palette);
    }

    // Xe cứu thương phía Cấp cứu cánh Tây
    veHopXoay3D(ctx, 16, 61.8, 5.4, 2.35, 0.24, 1.88, 0, proj, palette, '#ffffff', '#d8e3e0', '#94a3b8', true, 0.25);
    veHopXoay3D(ctx, 18.2, 61.8, 1.1, 2.05, 1.0, 1.72, 0, proj, palette, palette.glassSunTop, '#334155');
    veHopXoay3D(ctx, 17.4, 61.8, 0.42, 1.25, 1.88, 2.12, 0, proj, palette, '#ef4444', '#2563eb');
    veHopXoay3D(ctx, 15.2, 61.8, 1.45, 0.52, 1.88, 1.98, 0, proj, palette, '#ef4444', '#dc2626');
    veHopXoay3D(ctx, 15.2, 61.8, 0.52, 1.45, 1.88, 1.98, 0, proj, palette, '#ef4444', '#dc2626');
    // 2 xe khách/bệnh nhân di chuyển trên trục mặt tiền
    veHopXoay3D(ctx, 48, 64.2, 4.4, 2.0, 0.22, 1.15, 0, proj, palette, '#e2e8f0', '#94a3b8', undefined, true, 0.22);
    veHopXoay3D(ctx, 48.1, 64.2, 2.2, 1.72, 1.15, 1.65, 0, proj, palette, palette.glassSunTop, '#475569');
    veHopXoay3D(ctx, 88, 62.6, 4.4, 2.0, 0.22, 1.15, 0, proj, palette, '#f8fafc', '#cbd5e1', undefined, true, 0.22);
    veHopXoay3D(ctx, 88.1, 62.6, 2.2, 1.72, 1.15, 1.65, 0, proj, palette, palette.glassSunTop, '#475569');
  };
  const matTienPhiaTruoc = proj.cosY > 0;
  if (!matTienPhiaTruoc) {
    veXeKhuonVien();
  }

  // Bóng nắng dài tổng thể của khối tòa nhà đổ chéo lên khuôn viên phía sau-phải (chỉ hiện ở góc 3D)
  if (camera.pitchDeg >= 14 && explodeT < 0.45) {
    const towerCastPts = DA_GIAC_KHOI_DE.map(([x, y]) =>
      chieuDiem3D(x + 8.5 * (1 - explodeT), y + 6.2 * (1 - explodeT), 0.05, proj),
    );
    veDaGiac2D(ctx, towerCastPts, palette.isDark ? 'rgba(0,0,0,0.34)' : 'rgba(14, 34, 28, 0.10)');
  }

  // Bồn cỏ khuôn viên trái (Tây) & phải (Đông-Bắc)
  for (const lawn of [
    [
      [-5.5, 4.5],
      [0.2, 4.5],
      [0.2, 55.2],
      [-5.5, 55.2],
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

  for (const [tx, ty] of [
    [-2.6, 11],
    [-2.6, 26],
    [-2.6, 41],
    [-2.6, 51],
    [102.6, 10],
    [102.6, 22],
  ]) {
    veCayXanhKienTruc3D(ctx, tx, ty, 0.08, 4.5, proj, palette);
  }

  // 2. Xếp 11 mặt sàn (Hầm B -> Tầng 10) với nội suy mượt giữa Khối thật (explodeT = 0) & Tách tầng (explodeT = 1)
  const floorStep = lerp(3.95, 6.7, explodeT);
  const slabThick = lerp(3.35, 2.7, explodeT);
  const tangChonIdx =
    tangChonThuTu === null ? -1 : danhSachTang.findIndex((t) => t.thuTu === tangChonThuTu);
  // Khi chuyển sang góc nhìn Bằng (pitchDeg -> 0°), ẩn mượt các tầng phía trên tầng chọn để lộ trọn mặt bằng 2D phẳng của tầng đó
  const flatKeepAbove = Math.min(1, Math.max(0, (camera.pitchDeg - 4) / 18));

  const diemNeoNhanTang: KetQuaVeToaNha['diemNeoNhanTang'] = [];
  const daGiacChieuTang: KetQuaVeToaNha['daGiacChieuTang'] = [];
  const daGiacChieuKhuNgoai: KetQuaVeToaNha['daGiacChieuKhuNgoai'] = [];

  // Hàm vẽ Khối nhà Kiểm soát nhiễm khuẩn (KKS) độc lập ngoài trời + Cổng bệnh viện góc Tây-Nam
  const veKhuKsnkVaCong = () => {
    const laHoverKks =
      khuNgoaiHoverMa === 'KKS' || Boolean(tangNoiBatThuTu?.has(THU_TU_KHU_NGOAI));
    const zoneStyle = palette.zones['ky-thuat'];

    // Bóng đổ mềm xuống sân kỹ thuật
    if (!laMatBang2D) {
      const kksShadow = DA_GIAC_KHU_KSNK.map(([x, y]) =>
        chieuDiem3D(x + 2.4, y + 1.8, 0.08, proj),
      );
      veDaGiac2D(ctx, kksShadow, palette.isDark ? 'rgba(0,0,0,0.34)' : 'rgba(14, 34, 28, 0.12)');
    }

    // Tầng 1 khối KSNK (mặt kính dải + cửa tiếp liệu kỹ thuật)
    veKhoiDaGiac3D(ctx, DA_GIAC_KHU_KSNK, 0.08, 3.4, proj, palette, {
      topFill: palette.slabTop,
      topStroke: laHoverKks ? palette.primary : palette.slabRimLight,
      topStrokeWidth: laHoverKks ? 1.5 : 0.85,
      coKinh: true,
      laTangChon: laHoverKks,
      veBongDay: false,
    });

    // Tầng 2 + mái kỹ thuật khối KSNK (đổ sáng êm khi rê chuột, không viền hộp gắt)
    veKhoiDaGiac3D(ctx, DA_GIAC_KHU_KSNK, 3.4, TAM_KHU_KSNK.zRoof, proj, palette, {
      topFill: laHoverKks ? palette.slabSelectedTop : palette.slabTop,
      topStroke: laHoverKks ? palette.primary : zoneStyle.border,
      topStrokeWidth: laHoverKks ? 1.6 : 1.0,
      coKinh: true,
      laTangChon: laHoverKks,
      veBongDay: false,
    });

    // Phủ ánh màu nhẹ trên mái giúp nhận diện ngay khu kỹ thuật KSNK
    veDaGiac2D(
      ctx,
      DA_GIAC_KHU_KSNK.map(([x, y]) => chieuDiem3D(x, y, TAM_KHU_KSNK.zRoof + 0.04, proj)),
      laHoverKks ? zoneStyle.fillHover : zoneStyle.fill,
    );

    // 2 cụm quạt lọc / ống khử khuẩn inox đặt trên mái KSNK
    veHopXoay3D(
      ctx,
      -17.8,
      40.2,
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
      -12.4,
      40.2,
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

    // Mái hiên sảnh tiếp liệu phía Nam khối KSNK hướng ra cổng
    veHopXoay3D(
      ctx,
      -15.0,
      51.3,
      5.2,
      1.6,
      2.4,
      2.85,
      0,
      proj,
      palette,
      palette.glassSunTop,
      '#0f8255',
      palette.primary,
    );

    // Cổng bệnh viện phía Tây-Nam (2 trụ đá + thanh cổng y tế xanh + chốt bảo vệ nhỏ cạnh cổng)
    veHopXoay3D(ctx, -24.6, 56.8, 1.35, 1.35, 0.08, 4.4, 0, proj, palette, palette.wallCapExt, palette.slabSideDark);
    veHopXoay3D(ctx, -24.6, 66.2, 1.35, 1.35, 0.08, 4.4, 0, proj, palette, palette.wallCapExt, palette.slabSideDark);
    veHopXoay3D(ctx, -24.6, 61.5, 1.5, 10.6, 4.2, 4.95, 0, proj, palette, '#0f8255', '#095235', '#6ee7b7');
    veHopXoay3D(ctx, -22.8, 54.4, 2.2, 2.0, 0.08, 2.6, 0, proj, palette, palette.slabTop, palette.slabSideMid);

    // Đăng ký vùng bấm 3D (mái + đáy khối KSNK để bấm trúng ở mọi góc nhìn)
    daGiacChieuKhuNgoai.push({
      maKhoaPhong: 'KKS',
      pts: DA_GIAC_KHU_KSNK.map(([x, y]) => {
        const pt = chieuDiem3D(x, y, TAM_KHU_KSNK.zRoof, proj);
        return [pt.x, pt.y];
      }),
    });
    daGiacChieuKhuNgoai.push({
      maKhoaPhong: 'KKS',
      pts: DA_GIAC_KHU_KSNK.map(([x, y]) => {
        const pt = chieuDiem3D(x, y, 0.2, proj);
        return [pt.x, pt.y];
      }),
    });
  };

  // Painter's Algorithm 360°: tự động vẽ Khối KSNK trước hoặc sau Tòa nhà chính theo hướng xoay camera
  const depthKsnk = (TAM_KHU_KSNK.x - proj.worldCx) * proj.sinY + (TAM_KHU_KSNK.y - proj.worldCy) * proj.cosY;
  const depthMain = (50 - proj.worldCx) * proj.sinY + (29 - proj.worldCy) * proj.cosY;
  const ksnkPhiaTruoc = depthKsnk >= depthMain;
  if (!ksnkPhiaTruoc) {
    veKhuKsnkVaCong();
  }

  for (let idx = 0; idx < danhSachTang.length; idx++) {
    const tang = danhSachTang[idx];
    const hinh = HINH_HOC_SAN_TANG[tang.thuTu];
    const daGiac = hinh?.daGiacSan ?? (tang.thuTu >= 4 ? DA_GIAC_THAP_CHU_V : DA_GIAC_KHOI_DE);
    const laDangChon = tangChonThuTu !== null && tang.thuTu === tangChonThuTu;
    const laTangNoiBat = Boolean(tangNoiBatThuTu?.has(tang.thuTu));
    const duocToSang = laDangChon || laTangNoiBat;
    const laDangHover = tang.thuTu === tangHoverThuTu && !duocToSang;
    const namTrenChon = tangChonIdx >= 0 && idx > tangChonIdx && tangChonIdx < danhSachTang.length - 1;
    const namTren = explodeT < 0.5 && namTrenChon;
    const extraGap = namTrenChon ? lerp(4.6, 0, explodeT) * flatKeepAbove : 0;
    const zBot = idx * floorStep + extraGap;
    const zTop = zBot + slabThick;

    const anchorWorldX = tang.thuTu >= 4 ? 92 : 97;
    const anchorWorldY = tang.thuTu >= 4 ? 26 : 34;
    const anchorPt = chieuDiem3D(anchorWorldX, anchorWorldY, zBot + slabThick * 0.55, proj);
    diemNeoNhanTang.push({ thuTu: tang.thuTu, x: anchorPt.x, y: anchorPt.y, namTren });

    // Ở chế độ Bằng 2D phẳng, ẩn hoàn toàn các tầng trên tầng đang chọn để nhìn trực diện mặt bằng tầng
    if (namTrenChon && flatKeepAbove < 0.04) {
      continue;
    }

    ctx.save();
    if (namTrenChon) {
      const baseAboveAlpha = namTren ? lerp(0.92, 1, explodeT) : 1;
      ctx.globalAlpha = baseAboveAlpha * flatKeepAbove;
    }

    // Sân thượng / Vườn mái / Mái tôn sóng ngoài trời đi kèm tầng (T3, T4, T9, T10)
    if (hinh?.sanThuong) {
      for (const st of hinh.sanThuong) {
        const isMaiTon = st.loai === 'mai-ton';
        const stTopZ = isMaiTon ? zBot + slabThick * 0.62 : zBot + slabThick * 0.42;
        veKhoiDaGiac3D(ctx, st.daGiac, zBot, stTopZ, proj, palette, {
          topFill:
            st.loai === 'vuon-cay'
              ? palette.lawnTop
              : isMaiTon
                ? isDark
                  ? '#364556'
                  : '#9fb0be'
                : palette.terracePaving,
          topStroke:
            st.loai === 'vuon-cay'
              ? palette.lawnBorder
              : isMaiTon
                ? isDark
                  ? '#64748b'
                  : '#64748b'
                : palette.corridorBorder,
          sideFillOverride: isMaiTon ? palette.slabSideDark : palette.slabSideMid,
        });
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

    // Khối móng đặc đỡ Khối đế Tầng 1 ở vùng không đào hầm (chỉ hiện ở Khối thật 3D để mặt tiền & cánh Tây Tầng 1 bám chặt mặt đất, không hở gầm!)
    if (tang.thuTu === 0 && !laMatBang2D && explodeT < 0.35 && !laDangChon) {
      ctx.save();
      ctx.globalAlpha *= 1 - explodeT / 0.35;
      veKhoiDaGiac3D(ctx, DA_GIAC_KHOI_DE, zBot, zTop, proj, palette, {
        topFill: palette.groundBaseTop,
        topStroke: palette.groundBaseRim,
        sideFillOverride: palette.slabSideDark,
        veBongDay: true,
      });
      ctx.restore();
    }

    // Khối tầng đa giác thực kèm hệ mặt đứng chuẩn Bệnh viện ĐH Nam Cần Thơ (kem ấm, cánh chéo gạch đỏ T4–8, kính sảnh trung tâm, mặt kính vát Sảnh chính)
    veKhoiDaGiac3D(ctx, daGiac, zBot, zTop, proj, palette, {
      topFill: duocToSang ? palette.slabSelectedTop : palette.slabTop,
      topStroke: duocToSang
        ? palette.primary
        : isDark
          ? 'rgba(255,255,255,0.22)'
          : 'rgba(92, 76, 48, 0.28)',
      topStrokeWidth: duocToSang ? 2.2 : 1.05,
      coKinh: tang.thuTu >= 1,
      laTangChon: duocToSang || laDangHover,
      veBongDay: !laMatBang2D && (explodeT > 0.25 || idx === 0),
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
        if (!tang.danhSachMaKhoa.includes(ma)) continue;
        const zColor = palette.zones[vung.nhomMau];
        veDaGiac2D(
          ctx,
          vung.daGiac.map(([x, y]) => chieuDiem3D(x, y, zTop + 0.08, proj)),
          duocToSang ? zColor.fillHover : zColor.fill,
          duocToSang ? zColor.borderHover : zColor.border,
          duocToSang ? (laMatBang2D ? 1.5 : 1.15) : 0.8,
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
              ? zBot + slabThick * 0.45
              : zTop;
          veCayXanhKienTruc3D(ctx, ct.x + ct.w * 0.5, ct.y + ct.h * 0.5, zTree, 2.7, proj, palette);
        }
      }
    }

    // Mái hiên Pergola mặt tiền Tầng 3 viền vàng kim (NAM CAN THO UNIVERSITY MEDICAL CENTER) đúng ảnh thực tế
    if (tang.thuTu === 3 && !laMatBang2D) {
      veHopXoay3D(
        ctx,
        54.5,
        49.2,
        38.5,
        3.8,
        zBot + slabThick * 0.48,
        zBot + slabThick * 0.72,
        0,
        proj,
        palette,
        isDark ? '#c2b59b' : '#f1e8d4',
        '#c79a30',
        '#eab308',
      );
    }

    // Mái đón kính sảnh chính 3D góc vát 45° Tầng 1 bám khít mặt tiền (99.45, 27.8)->(74.85, 52.4) kèm trụ cột & viền xanh đậm
    if (tang.thuTu === 1) {
      if (!laMatBang2D) {
        veHopXoay3D(ctx, 84.8, 50.8, 0.72, 0.72, zBot, zBot + 2.05, 0, proj, palette, '#e5dcc8', '#475569');
        veHopXoay3D(ctx, 97.6, 38.0, 0.72, 0.72, zBot, zBot + 2.05, 0, proj, palette, '#e5dcc8', '#475569');
        veHopXoay3D(ctx, 91.2, 44.4, 0.62, 0.62, zBot, zBot + 2.05, 0, proj, palette, '#e5dcc8', '#475569');
      }
      const canopy: Diem2D[] = [
        [80.2, 47.0],
        [93.8, 33.4],
        [99.2, 38.8],
        [85.6, 52.4],
      ];
      veKhoiDaGiac3D(ctx, canopy, zBot + 2.0, zBot + 2.72, proj, palette, {
        topFill: isDark ? '#1a5368' : '#1b7a94',
        topStroke: isDark ? '#7dd3fc' : '#0f4c63',
        topStrokeWidth: 1.2,
        sideFillOverride: isDark ? '#123847' : '#164e63',
        veBongDay: !laMatBang2D,
        tyLeBong: 0.45,
      });
    }

    const ptsScreen: Diem2D[] = daGiac.map(([x, y]) => {
      const pt = chieuDiem3D(x, y, zTop, proj);
      return [pt.x, pt.y];
    });
    daGiacChieuTang.push({ thuTu: tang.thuTu, pts: ptsScreen });

    ctx.restore();
  }

  // 3. Tum mái kỹ thuật thang máy (thẳng trục Axis 10 = 58.1) + Cụm Chiller + Biểu trưng Chữ thập y tế 3D trên nóc Tầng 10
  const lastIdx = Math.max(0, danhSachTang.length - 1);
  const anMaiKhiXemBang = tangChonIdx >= 0 && tangChonIdx < lastIdx && flatKeepAbove < 0.04;
  if (!anMaiKhiXemBang) {
    const topRoofZ =
      lastIdx * floorStep +
      slabThick +
      (tangChonIdx >= 0 && tangChonIdx < lastIdx ? lerp(4.6, 0, explodeT) * flatKeepAbove : 0);

    ctx.save();
    if (tangChonIdx >= 0 && tangChonIdx < lastIdx) {
      ctx.globalAlpha = flatKeepAbove;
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
    // Cụm máy lạnh trung tâm Chiller kỹ thuật đặt trên mái Thang 2 (Trục 11–12, F–E)
    veHopXoay3D(ctx, 69.2, 16.7, 5.4, 5.2, topRoofZ, topRoofZ + 1.35, 0, proj, palette, palette.wallFaceMid, palette.slabSideDark);
    // Biển tên chữ đỏ nổi bật trên nóc Tầng 10: "BỆNH VIỆN ĐẠI HỌC NAM CẦN THƠ" (tự khớp chiều rộng mái Tầng 10 ở mọi góc & mobile!)
    if (!laMatBang2D && proj.cosY > -0.15) {
      const pSignL = chieuDiem3D(52.2, 21.2, topRoofZ + 3.1, proj);
      const pSignR = chieuDiem3D(94.6, 21.2, topRoofZ + 3.1, proj);
      const pBaseL = chieuDiem3D(52.2, 21.2, topRoofZ + 0.1, proj);
      const pBaseR = chieuDiem3D(94.6, 21.2, topRoofZ + 0.1, proj);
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
        let fontSize = Math.max(6.5, Math.min(14.5, spanPx / 17.5));
        ctx.font = `800 ${fontSize.toFixed(1)}px system-ui, -apple-system, sans-serif`;
        const measuredW = ctx.measureText(signText).width;
        const maxAllowedW = spanPx * 0.94;
        if (measuredW > maxAllowedW && measuredW > 0) {
          fontSize = Math.max(6, fontSize * (maxAllowedW / measuredW));
          ctx.font = `800 ${fontSize.toFixed(1)}px system-ui, -apple-system, sans-serif`;
        }
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.lineWidth = Math.max(1.5, fontSize * 0.22);
        ctx.strokeStyle = isDark ? 'rgba(15, 23, 42, 0.88)' : 'rgba(255, 255, 255, 0.90)';
        ctx.strokeText(signText, 0, 0);
        ctx.fillStyle = isDark ? '#ef4444' : '#c81e1e';
        ctx.fillText(signText, 0, 0);
        ctx.restore();
      }
    }
    ctx.restore();
  }

  // Vẽ Khối KSNK & Cổng bệnh viện sau tòa nhà chính khi đứng ở góc nhìn mặt tiền / Tây-Nam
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

/**
 * CẤP 2: Mặt cắt kiến trúc từng tầng tỷ lệ thật 100m × 58m (tường cắt lửng AO, hành lang, thang máy, nội thất)
 */
export function veMatCatTang3D(params: {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  isDark: boolean;
  camera: CameraKienTruc3D;
  thuTuTang: number;
  khoaList: KhoaRenderInput[];
  khoaHoverId: string | null;
}): KetQuaVeMatCatTang {
  const { ctx, width, height, isDark, camera, thuTuTang, khoaList, khoaHoverId } = params;
  const palette = isDark ? MAU_TOI : MAU_SANG;
  const proj = taoThongSoChieu({
    width,
    height,
    camera,
    cheDo: 'san-tang',
    thuTuTang,
  });

  veNenStudio(ctx, width, height, palette);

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
        veLuoiKetCauTrenSan(ctx, st.daGiac, zFloor - 0.08, proj, palette);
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
    topStroke: isDark ? 'rgba(255,255,255,0.18)' : 'rgba(18, 46, 38, 0.20)',
    topStrokeWidth: 1.2,
    veBongDay: true,
  });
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

  // Lớp 1: Hành lang, giếng trời thông tầng có chiều sâu, cầu thang & vùng phân khu khoa phòng
  for (const hl of hinh.hanhLang) {
    veDaGiac2D(ctx, hl.map(([x, y]) => chieuDiem3D(x, y, zFloor + 0.04, proj)), palette.corridorFill, palette.corridorBorder, 0.85);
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
  const tatCaNoiThat: ChiTietNoiThat3D[] = [...hinh.chiTietCongCong];

  for (const [ma, vung] of Object.entries(hinh.vungKhoa)) {
    const khoa = khoaByMa.get(ma);
    const lienKet = !khoa ? vung.khoaLienKet : undefined;
    const khoaGoc = lienKet ? khoaByMa.get(lienKet.maKhoa) : undefined;
    const syntheticId = khoa ? khoa.id : lienKet && khoaGoc ? `lien-ket:${ma}` : null;
    const isHovered = Boolean(syntheticId && khoaHoverId === syntheticId);
    const tone = palette.zones[vung.nhomMau];
    const ptsProj = vung.daGiac.map(([x, y]) => chieuDiem3D(x, y, zFloor + 0.07, proj));

    veDaGiac2D(ctx, ptsProj, isHovered ? tone.fillHover : tone.fill, tone.border, 0.95);

    if (vung.vachNoiBo) tatCaVachNoiBo.push(...vung.vachNoiBo);
    if (vung.noiThat) tatCaNoiThat.push(...vung.noiThat);

    if (syntheticId) {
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

  const chuaCoVung = khoaList.filter((k) => !hinh.vungKhoa[k.maKhoaPhong]);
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

  // Lớp 2: Painter's Algorithm theo chiều sâu camera cho toàn bộ Tường 3D, Thang máy, Nội thất & Cây xanh
  type Renderable3D = { depth: number; draw: () => void };
  const queue: Renderable3D[] = [];

  const allWalls = [...hinh.tuongChinh, ...tatCaVachNoiBo].flatMap((w) => chiaNhoDoanTuong(w, 5.2));
  for (const w of allWalls) {
    const mid = chieuDiem3D((w.x1 + w.x2) * 0.5, (w.y1 + w.y2) * 0.5, zFloor + w.cao * 0.5, proj);
    queue.push({ depth: mid.depth, draw: () => veDoanTuong3D(ctx, w, zFloor, proj, palette) });
  }
  for (const s of hinh.thangMay) {
    const mid = chieuDiem3D(s.x + s.w * 0.5, s.y + s.h * 0.5, zFloor + 1.2, proj);
    queue.push({ depth: mid.depth, draw: () => veLoiThangMay(ctx, [s], zFloor, proj, palette) });
  }
  for (const item of tatCaNoiThat) {
    const mid = chieuDiem3D(item.x + item.w * 0.5, item.y + item.h * 0.5, zFloor + 0.8, proj);
    queue.push({ depth: mid.depth, draw: () => veChiTietNoiThat(ctx, item, zFloor, proj, palette) });
  }

  queue.sort((a, b) => a.depth - b.depth);
  for (const r of queue) r.draw();

  // Lớp 3: Lộ trình chỉ đường trực quan từ Sảnh 6 thang máy (Trục 9–11) tới Khoa đang rê chuột
  if (khoaHoverId) {
    const vungHover = khoaHoverId.startsWith('lien-ket:')
      ? hinh.vungKhoa[khoaHoverId.slice('lien-ket:'.length)]
      : (() => {
          const khoaHovered = khoaList.find((k) => k.id === khoaHoverId);
          return khoaHovered ? hinh.vungKhoa[khoaHovered.maKhoaPhong] : undefined;
        })();
    if (vungHover) {
      const corridorY = thuTuTang === 1 ? 24.4 : thuTuTang === 0 ? 20.6 : 20.8;
      const startPt = chieuDiem3D(58.1, 16.8, zFloor + 0.22, proj);
      const mid1 = chieuDiem3D(58.1, corridorY, zFloor + 0.22, proj);
      const mid2 = chieuDiem3D(vungHover.tamNhan[0], corridorY, zFloor + 0.22, proj);
      const endPt = chieuDiem3D(vungHover.tamNhan[0], vungHover.tamNhan[1], zFloor + 0.22, proj);

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(startPt.x, startPt.y);
      ctx.lineTo(mid1.x, mid1.y);
      ctx.lineTo(mid2.x, mid2.y);
      ctx.lineTo(endPt.x, endPt.y);
      ctx.strokeStyle = isDark ? 'rgba(16, 185, 129, 0.85)' : 'rgba(14, 124, 82, 0.85)';
      ctx.lineWidth = 2.4;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.setLineDash([6, 4]);
      ctx.stroke();

      // Điểm xuất phát tại Sảnh thang máy
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.arc(startPt.x, startPt.y, 4.2, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.strokeStyle = palette.primary;
      ctx.lineWidth = 2;
      ctx.stroke();

      // Điểm đích tại Khoa
      ctx.beginPath();
      ctx.arc(endPt.x, endPt.y, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = palette.primary;
      ctx.fill();
      ctx.restore();
    }
  }

  // Lớp 3b: Vòng tròn đánh trục kết cấu CAD (1..16, G..A) đặt gọn ngoài viền đỉnh tường, tự chống chồng chéo ở mọi góc xoay
  {
    const bubbleFill = isDark ? 'rgba(22, 30, 38, 0.94)' : 'rgba(255, 255, 255, 0.96)';
    const bubbleStroke = isDark ? 'rgba(148, 163, 184, 0.36)' : 'rgba(18, 46, 38, 0.30)';
    const bubbleText = isDark ? '#cbd5e1' : '#334155';
    const zBubble = laBang2DCap2 ? zFloor : zFloor + 3.2;
    const topOff = laBang2DCap2 ? 3.4 : 4.2;
    const leftOff = laBang2DCap2 ? 3.8 : 4.6;

    ctx.save();
    ctx.font = '600 9px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    let lastTopPt: { x: number; y: number } | null = null;
    for (const ax of TRUC_NGANG_CAD) {
      if (ax.x < cadXMin - 1 || ax.x > cadXMax + 1) continue;
      const pTop = chieuDiem3D(ax.x, cadYMin - topOff, zBubble, proj);
      if (lastTopPt && Math.hypot(pTop.x - lastTopPt.x, pTop.y - lastTopPt.y) < 15.5) continue;
      lastTopPt = pTop;
      ctx.beginPath();
      ctx.arc(pTop.x, pTop.y, 6.8, 0, Math.PI * 2);
      ctx.fillStyle = bubbleFill;
      ctx.fill();
      ctx.strokeStyle = bubbleStroke;
      ctx.lineWidth = 0.85;
      ctx.stroke();
      ctx.fillStyle = bubbleText;
      ctx.fillText(ax.nhan, pTop.x, pTop.y + 0.4);
    }

    let lastLeftPt: { x: number; y: number } | null = null;
    for (const ay of TRUC_DOC_CAD) {
      if (ay.y < cadYMin - 1 || ay.y > cadYMax + 1) continue;
      const pLeft = chieuDiem3D(cadXMin - leftOff, ay.y, zBubble, proj);
      if (lastLeftPt && Math.hypot(pLeft.x - lastLeftPt.x, pLeft.y - lastLeftPt.y) < 15.5) continue;
      lastLeftPt = pLeft;
      ctx.beginPath();
      ctx.arc(pLeft.x, pLeft.y, 6.8, 0, Math.PI * 2);
      ctx.fillStyle = bubbleFill;
      ctx.fill();
      ctx.strokeStyle = bubbleStroke;
      ctx.lineWidth = 0.85;
      ctx.stroke();
      ctx.fillStyle = bubbleText;
      ctx.fillText(ay.nhan, pLeft.x, pLeft.y + 0.4);
    }
    ctx.restore();
  }

  // Lớp 3c: Nhãn địa danh kiến trúc trên mặt sàn cho các không gian đặc trưng (Công viên, Hội trường, Khu Nhà giặt, Khu Kỹ thuật...)
  if (hinh.nhanKhuVucSan && hinh.nhanKhuVucSan.length > 0) {
    ctx.save();
    ctx.font = '700 10px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const lb of hinh.nhanKhuVucSan) {
      const pt = chieuDiem3D(lb.x, lb.y, zFloor + 2.35, proj);
      const tw = ctx.measureText(lb.nhan).width;
      const bw = tw + 14;
      const bh = 20;
      const bx = Math.round(pt.x - bw * 0.5);
      const by = Math.round(pt.y - bh * 0.5);
      ctx.beginPath();
      ctx.roundRect(bx, by, bw, bh, 10);
      ctx.fillStyle = isDark ? 'rgba(17, 24, 31, 0.86)' : 'rgba(255, 255, 255, 0.90)';
      ctx.fill();
      ctx.strokeStyle = isDark ? 'rgba(148, 163, 184, 0.34)' : 'rgba(14, 124, 82, 0.30)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = isDark ? '#cbd5e1' : '#0f5132';
      ctx.fillText(lb.nhan, Math.round(pt.x), Math.round(pt.y + 0.5));
    }
    ctx.restore();
  }

  return { viTriNhanKhoa, daGiacChieuKhoa };
}

export interface KetQuaVeGocPhong {
  viTriNhanMay: Array<{ mayId: string; soThuTu: number; x: number; y: number }>;
  daGiacChieuMay: Array<{ mayId: string; pts: Diem2D[] }>;
}

/**
 * CẤP 3: Góc phòng 3D chân thực chuẩn bản vẽ CAD (vách ngăn nội bộ, vách kính quan sát,
 * quầy giao dịch/trực đúng hướng 0°/90°/180°/-90°/±125°, nội thất y tế chuyên môn & ổ mạng LAN CAD)
 */
export function veGocPhong3D(params: {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  isDark: boolean;
  camera: CameraKienTruc3D;
  kieuPhong: KieuPhong3D;
  banVePhong?: BanVePhongCad3D;
  danhSachBan: BanMayTinh3D[];
  mayChonId: string | null;
  mayHoverId: string | null;
}): KetQuaVeGocPhong {
  const { ctx, width, height, isDark, camera, kieuPhong, banVePhong, danhSachBan, mayChonId, mayHoverId } = params;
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

  veNenStudio(ctx, width, height, palette);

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

  // Vệt nắng tự nhiên chuyển sắc tan dần mềm mại chiếu từ các ô cửa sổ chuẩn CAD
  const cuaSoList = banVePhong?.cuaSo ?? [
    { canh: 'bac' as const, tu: 2.2, den: 5.0 },
    { canh: 'bac' as const, tu: 6.6, den: 9.4 },
    { canh: 'bac' as const, tu: 11.0, den: 13.8 },
  ];
  for (const cs of cuaSoList) {
    if (cs.canh === 'bac') {
      const span = cs.den - cs.tu;
      const panes = Math.max(1, Math.min(4, Math.round(span / 2.2)));
      const pw = span / panes;
      for (let i = 0; i < panes; i++) {
        const sx = cs.tu + i * pw + 0.12;
        const ex = cs.tu + (i + 1) * pw - 0.12;
        const p0 = chieuDiem3D(sx, 0.14, zFloor + 0.03, proj);
        const p1 = chieuDiem3D(ex, 0.14, zFloor + 0.03, proj);
        const p2 = chieuDiem3D(Math.min(RW - 0.2, ex + 1.25), Math.min(RD - 0.3, 4.4), zFloor + 0.03, proj);
        const p3 = chieuDiem3D(Math.min(RW - 0.2, sx + 1.25), Math.min(RD - 0.3, 4.4), zFloor + 0.03, proj);
        const sg = ctx.createLinearGradient(
          (p0.x + p1.x) * 0.5,
          (p0.y + p1.y) * 0.5,
          (p2.x + p3.x) * 0.5,
          (p2.y + p3.y) * 0.5,
        );
        sg.addColorStop(0, palette.roomSunlight);
        sg.addColorStop(1, 'rgba(255, 250, 224, 0)');
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.lineTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.lineTo(p3.x, p3.y);
        ctx.closePath();
        ctx.fillStyle = sg;
        ctx.fill();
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

  // Nhãn phân khu kiến trúc in sắc nét ngay trên mặt sàn (P. MỔ 2, QUẦY Đ.D TRỰC, P. TRƯỞNG KHOA, KHO THUỐC...)
  if (banVePhong?.nhanKhu && banVePhong.nhanKhu.length > 0) {
    ctx.save();
    ctx.font = laMatBang2D
      ? '700 10px system-ui, -apple-system, sans-serif'
      : '700 9.5px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const nk of banVePhong.nhanKhu) {
      const pt = chieuDiem3D(nk.x, nk.y, zFloor + 0.05, proj);
      const tw = ctx.measureText(nk.nhan).width;
      const bw = tw + 12;
      const bh = 17;
      ctx.beginPath();
      ctx.roundRect(Math.round(pt.x - bw * 0.5), Math.round(pt.y - bh * 0.5), bw, bh, 8);
      ctx.fillStyle = isDark ? 'rgba(13, 21, 28, 0.72)' : 'rgba(255, 255, 255, 0.78)';
      ctx.fill();
      ctx.strokeStyle = isDark ? 'rgba(148, 163, 184, 0.24)' : 'rgba(14, 107, 69, 0.22)';
      ctx.lineWidth = 0.85;
      ctx.stroke();
      ctx.fillStyle = isDark ? 'rgba(203, 213, 225, 0.92)' : 'rgba(15, 81, 50, 0.88)';
      ctx.fillText(nk.nhan, Math.round(pt.x), Math.round(pt.y + 0.4));
    }
    ctx.restore();
  }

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
        if (cs.canh === 'bac') continue;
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
      // Dải ô kính quan sát hành lang & khung cửa kỹ thuật khi xoay nhìn ngược từ phía Bắc
      const segs: Array<[number, number]> =
        RW >= 14
          ? [
              [1.6, RW * 0.42],
              [RW * 0.58, RW - 1.6],
            ]
          : [[1.6, RW - 1.6]];
      for (const [x0, x1] of segs) {
        const wPts = [
          chieuDiem3D(x0, RD - 0.04, 1.15, proj),
          chieuDiem3D(x1, RD - 0.04, 1.15, proj),
          chieuDiem3D(x1, RD - 0.04, 2.65, proj),
          chieuDiem3D(x0, RD - 0.04, 2.65, proj),
        ];
        veDaGiac2D(ctx, wPts, palette.glassShadeTop, palette.wallCapExt, 1.0);
      }
    } else if (canh === 'dong') {
      const y0 = Math.max(1.4, RD * 0.16);
      const y1 = Math.min(RD - 1.4, RD * 0.84);
      const wPts = [
        chieuDiem3D(RW - 0.04, y0, 1.15, proj),
        chieuDiem3D(RW - 0.04, y1, 1.15, proj),
        chieuDiem3D(RW - 0.04, y1, 2.65, proj),
        chieuDiem3D(RW - 0.04, y0, 2.65, proj),
      ];
      veDaGiac2D(ctx, wPts, palette.glassShadeTop, palette.wallCapExt, 1.0);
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

  if (laMatBang2D) {
    // Ký hiệu kiến trúc CAD 2D cho cửa sổ & cung mở cửa 90° nét đứt
    for (const cs of cuaSoList) {
      if (cs.canh === 'bac') {
        veDaGiac2D(
          ctx,
          [
            chieuDiem3D(cs.tu, -0.32, wallH + 0.02, proj),
            chieuDiem3D(cs.den, -0.32, wallH + 0.02, proj),
            chieuDiem3D(cs.den, -0.04, wallH + 0.02, proj),
            chieuDiem3D(cs.tu, -0.04, wallH + 0.02, proj),
          ],
          palette.glassSunTop,
          palette.wallCapExt,
          1.1,
        );
      } else {
        veDaGiac2D(
          ctx,
          [
            chieuDiem3D(-0.32, cs.tu, wallH + 0.02, proj),
            chieuDiem3D(-0.04, cs.tu, wallH + 0.02, proj),
            chieuDiem3D(-0.04, cs.den, wallH + 0.02, proj),
            chieuDiem3D(-0.32, cs.den, wallH + 0.02, proj),
          ],
          palette.glassSunTop,
          palette.wallCapExt,
          1.1,
        );
      }
    }
    for (const door of cuaRaVaoList) {
      ctx.save();
      if (door.canh === 'tay') {
        const hinge = chieuDiem3D(0.04, door.viTri, zFloor + 0.08, proj);
        const leaf = chieuDiem3D(0.04 + door.rong, door.viTri, zFloor + 0.08, proj);
        const r = Math.hypot(leaf.x - hinge.x, leaf.y - hinge.y);
        ctx.beginPath();
        ctx.moveTo(hinge.x, hinge.y);
        ctx.lineTo(leaf.x, leaf.y);
        ctx.strokeStyle = palette.primary;
        ctx.lineWidth = 2.0;
        ctx.stroke();
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        ctx.arc(hinge.x, hinge.y, r, 0, Math.PI * 0.5);
        ctx.strokeStyle = palette.primary;
        ctx.lineWidth = 1.1;
        ctx.stroke();
      } else {
        const hinge = chieuDiem3D(door.viTri, 0.04, zFloor + 0.08, proj);
        const leaf = chieuDiem3D(door.viTri, 0.04 + door.rong, zFloor + 0.08, proj);
        const r = Math.hypot(leaf.x - hinge.x, leaf.y - hinge.y);
        ctx.beginPath();
        ctx.moveTo(hinge.x, hinge.y);
        ctx.lineTo(leaf.x, leaf.y);
        ctx.strokeStyle = palette.primary;
        ctx.lineWidth = 2.0;
        ctx.stroke();
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        ctx.arc(hinge.x, hinge.y, r, 0, Math.PI * 0.5);
        ctx.strokeStyle = palette.primary;
        ctx.lineWidth = 1.1;
        ctx.stroke();
      }
      ctx.restore();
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
              for (const lz of [1.85, 1.55, 1.25]) {
                const led = chieuDiem3D(prop.cx - prop.w * 0.52, prop.cy, lz, proj);
                ctx.beginPath();
                ctx.arc(led.x, led.y, 1.8, 0, Math.PI * 2);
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

    const pinPt = chieuDiem3D(cx, cy, bh + 1.0, proj);
    viTriNhanMay.push({ mayId: ban.may.id, soThuTu: idx + 1, x: pinPt.x, y: pinPt.y });

    const mid = chieuDiem3D(cx, cy, bh * 0.5, proj);
    roomQueue.push({
      depth: mid.depth,
      draw: () => {
        // Vùng sáng định vị dưới sàn khi đang chọn / rê chuột (rê chuột chỉ tô nền dịu, không vẽ viền)
        if (dangChon || dangHover) {
          const ringPts: Diem2D[] = [];
          const rx = bw * 0.74;
          const ry = bd * 0.8;
          for (let a = 0; a < 16; a++) {
            const ang = (a / 16) * Math.PI * 2;
            ringPts.push(toWorld(Math.cos(ang) * rx, Math.sin(ang) * ry));
          }
          veDaGiac2D(
            ctx,
            ringPts.map(([x, y]) => chieuDiem3D(x, y, zFloor + 0.05, proj)),
            dangChon ? palette.primarySoft : 'rgba(16, 185, 129, 0.12)',
            dangChon ? palette.primary : undefined,
            dangChon ? 1.7 : 0,
          );
        }

        // Ký hiệu ổ mạng LAN CAD (tam giác xanh/đỏ giống bản vẽ HETHONGMANGLAN-BVNCT-HC.pdf) phía sau cạnh bàn
        const [lanX, lanY] = toWorld(0, -bd * 0.62);
        const lanPt = chieuDiem3D(lanX, lanY, zFloor + 0.06, proj);
        const deskBackPt = chieuDiem3D(...toWorld(0, -bd * 0.35), zFloor + 0.06, proj);
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(lanPt.x, lanPt.y);
        ctx.lineTo(deskBackPt.x, deskBackPt.y);
        ctx.strokeStyle = dangChon ? '#ef4444' : '#0ea5e9';
        ctx.lineWidth = dangChon ? 1.5 : 1.0;
        ctx.setLineDash([3, 2]);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.beginPath();
        ctx.arc(lanPt.x, lanPt.y, dangChon ? 4.2 : 3.0, 0, Math.PI * 2);
        ctx.fillStyle = dangChon ? '#ef4444' : '#10b981';
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 0.9;
        ctx.stroke();
        if (laMatBang2D || dangChon || dangHover) {
          ctx.font = '600 9px ui-monospace, SFMono-Regular, Menlo, monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'top';
          ctx.fillStyle = dangChon
            ? isDark
              ? '#fda4af'
              : '#be123c'
            : isDark
              ? '#7dd3fc'
              : '#0369a1';
          ctx.fillText(ban.congLanCad, Math.round(lanPt.x), Math.round(lanPt.y + 5));
        }
        ctx.restore();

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

        // Tấm lót chuột + Bàn phím + Chuột không dây xoay chuẩn cùng bàn
        const [kbX, kbY] = toWorld(-bw * 0.06, bd * 0.18);
        veHopXoay3D(ctx, kbX, kbY, Math.min(0.62, bw * 0.36), 0.20, bh, bh + 0.035, rotDeg, proj, palette, '#334155', '#1e293b');
        const [msX, msY] = toWorld(bw * 0.16, bd * 0.20);
        veHopXoay3D(ctx, msX, msY, 0.09, 0.13, bh, bh + 0.035, rotDeg, proj, palette, '#475569', '#1e293b');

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

  // Gờ tường cắt mặt trước (0.24m) vẽ sau nội thất theo đúng chiều sâu để bo viền mô hình kiến trúc sắc gọn
  if (frontCurbs.length > 0) {
    frontCurbs.sort((a, b) => a.depth - b.depth);
    for (const fc of frontCurbs) fc.draw();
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
}): {
  calloutColumnX: number;
  items: Array<{ thuTu: number; anchorX: number; anchorY: number; pillY: number; namTren: boolean }>;
  khuNgoai: { maKhoaPhong: string; anchorX: number; anchorY: number; pillX: number; pillY: number };
} {
  const { width, height, camera, explodeT, danhSachTang, tangChonThuTu } = params;
  const laManHinhRong = width >= 560;
  const proj = taoThongSoChieu({
    width,
    height,
    camera,
    cheDo: 'toa-nha',
    explodeT,
    laManHinhRong,
  });

  const floorStep = lerp(3.95, 6.7, explodeT);
  const slabThick = lerp(3.35, 2.7, explodeT);
  const tangChonIdx =
    tangChonThuTu === null ? -1 : danhSachTang.findIndex((t) => t.thuTu === tangChonThuTu);
  const flatKeepAbove = Math.min(1, Math.max(0, (camera.pitchDeg - 4) / 18));

  const raw = danhSachTang.map((tang, idx) => {
    const namTren =
      explodeT < 0.5 && tangChonIdx >= 0 && idx > tangChonIdx && tangChonIdx < danhSachTang.length - 1;
    const extraGap =
      tangChonIdx >= 0 && idx > tangChonIdx && tangChonIdx < danhSachTang.length - 1
        ? lerp(4.6, 0, explodeT) * flatKeepAbove
        : 0;
    const zBot = idx * floorStep + extraGap;
    const zMid = zBot + slabThick * 0.55;
    // Tự động chọn điểm cạnh phải nhất của mặt sàn theo góc xoay 360° hiện tại để dây nối không bao giờ vắt ngang mặt đứng!
    const daGiac =
      HINH_HOC_SAN_TANG[tang.thuTu]?.daGiacSan ??
      (tang.thuTu >= 4 ? DA_GIAC_THAP_CHU_V : DA_GIAC_KHOI_DE);
    let bestPt = chieuDiem3D(daGiac[0][0], daGiac[0][1], zMid, proj);
    for (let i = 1; i < daGiac.length; i++) {
      const cand = chieuDiem3D(daGiac[i][0], daGiac[i][1], zMid, proj);
      if (cand.x > bestPt.x) bestPt = cand;
    }
    return { thuTu: tang.thuTu, anchorX: bestPt.x, anchorY: bestPt.y, pillY: bestPt.y, namTren };
  });

  // Sắp xếp cố định từ tầng cao nhất (T10) xuống tầng thấp nhất (Hầm B) theo cột đều tăm tắp
  const sorted = [...raw].sort((a, b) => b.thuTu - a.thuTu);
  const count = sorted.length;
  const topBound = 72;
  const bottomBound = Math.max(topBound + 200, height - 64);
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
  const calloutColumnX = Math.round(
    Math.max(
      Math.round(width * 0.54),
      Math.min(maxAnchorX + (laManHinhRong ? 24 : 10), Math.max(185, width - (laManHinhRong ? 272 : 84))),
    ),
  );

  const ksnkPt = chieuDiem3D(TAM_KHU_KSNK.x, TAM_KHU_KSNK.y, TAM_KHU_KSNK.zRoof + 0.6, proj);
  const khuNgoai = {
    maKhoaPhong: 'KKS',
    anchorX: ksnkPt.x,
    anchorY: ksnkPt.y,
    pillX: Math.round(Math.max(laManHinhRong ? 82 : 66, Math.min(width - 90, ksnkPt.x))),
    pillY: Math.round(Math.max(60, Math.min(height - 84, ksnkPt.y - (laManHinhRong ? 42 : 34)))),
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
}): Array<{ khoaId: string; maKhoaPhong: string; x: number; y: number; rx: number; ry: number }> {
  const { width, height, camera, thuTuTang, khoaList, sizeById } = params;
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
  }> = [];

  for (const [ma, vung] of Object.entries(hinh.vungKhoa)) {
    const khoa = khoaByMa.get(ma);
    if (khoa) {
      const pt = chieuDiem3D(vung.tamNhan[0], vung.tamNhan[1], 2.75, proj);
      const sz = sizeById?.get(`k-${khoa.id}`);
      raw.push({ khoaId: khoa.id, maKhoaPhong: khoa.maKhoaPhong, x: pt.x, y: pt.y, w: sz?.w, h: sz?.h });
    } else if (vung.khoaLienKet && khoaByMa.has(vung.khoaLienKet.maKhoa)) {
      const id = `lien-ket:${ma}`;
      const pt = chieuDiem3D(vung.tamNhan[0], vung.tamNhan[1], 2.75, proj);
      const sz = sizeById?.get(`k-${id}`);
      raw.push({ khoaId: id, maKhoaPhong: ma, x: pt.x, y: pt.y, w: sz?.w, h: sz?.h });
    }
  }

  const chuaCoVung = khoaList.filter((k) => !hinh.vungKhoa[k.maKhoaPhong]);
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

export function chongDeNhan2D<T extends { x: number; y: number; w?: number; h?: number }>(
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

  for (let iter = 0; iter < 24; iter++) {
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
          // Ưu tiên tách theo trục dọc (ít quãng đường hơn vì nhãn rộng ngang nhưng thấp dọc!)
          if (overlapY <= overlapX * 0.9) {
            const push = overlapY * 0.54;
            const sign = Math.abs(dy) < 0.5 ? (out[j].x >= out[i].x ? -1 : 1) : dy >= 0 ? 1 : -1;
            const avgY = (out[i].ry + out[j].ry) * 0.5;
            // Cụm dải Bắc phía trên sàn ưu tiên đẩy lên khoảng trống phía trên thay vì đè xuống các phòng phía dưới
            if (avgY < boundsH * 0.36) {
              if (sign > 0) {
                out[i].ry -= push * 1.45;
                out[j].ry += push * 0.55;
              } else {
                out[j].ry -= push * 1.45;
                out[i].ry += push * 0.55;
              }
            } else {
              out[i].ry -= sign * push;
              out[j].ry += sign * push;
            }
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
      it.ry = Math.max(Math.max(48, hh), Math.min(boundsH - Math.max(66, hh), it.ry));
    }
    if (!anyMoved) break;
  }

  return out;
}

export { DA_GIAC_KHOI_DE, DA_GIAC_TANG_3, DA_GIAC_TANG_4, DA_GIAC_TANG_9_NHA, DA_GIAC_TANG_9_VUON_MAI, DA_GIAC_THAP_CHU_V };

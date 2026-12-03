'use client';

import {
  TRANG_THAI_TAI_SAN,
  type KhoaPhongNode,
  type MayTinhListItem,
  type PaginatedResponse,
} from '@qltsbv/types';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  ChevronRight,
  Cpu,
  Eye,
  HardDrive,
  MapPin,
  Monitor,
  Network,
  RefreshCw,
  Search,
  X,
} from '@/components/icons/qltsbv-icons';
import {
  MA_KHOA_AN_TREN_MO_HINH,
  MO_TA_TANG_3D,
  TANG_CHUAN_THEO_MA_KHOA,
  boTriMayTinhTrongPhong3D,
  layViTriKhoaTrenSan3D,
  rutGonTenKhoa,
  type BanMayTinh3D,
  type NhomMauKhuVuc,
  type ViTriKhoaTrenSan3D,
} from '@/components/so-do/bo-cuc-khong-gian-3d';
import type { Diem2D } from '@/components/so-do/kien-truc-tang-cad';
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/empty-error-state';
import { Input } from '@/components/ui/input';
import { StatusBadge } from '@/components/ui/status-badge';
import { goiApi } from '@/lib/api-client';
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

const CAMERA_MAC_DINH: Record<CapXem3D, CameraKienTruc3D> = {
  'toa-nha': { yawDeg: -32, pitchDeg: 58, zoom: 1 },
  'san-tang': { yawDeg: -26, pitchDeg: 46, zoom: 1 },
  'goc-phong': { yawDeg: 32, pitchDeg: 48, zoom: 1 },
};

const MAU_NHOM_CHAM: Record<NhomMauKhuVuc, string> = {
  'lam-sang': '#10b981',
  'can-lam-sang': '#0ea5e9',
  'tiep-don': '#14b8a6',
  'hanh-chinh': '#6366f1',
  'ky-thuat': '#d97706',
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
  const initialCap: CapXem3D = khoaMacDinhId ? 'goc-phong' : 'toa-nha';
  const [capXem, setCapXem] = useState<CapXem3D>(initialCap);
  const [cheDoXepTang, setCheDoXepTang] = useState<'khoi-that' | 'tach-tang'>('khoi-that');
  const [gocNhinDangChon, setGocNhinDangChon] = useState<'3d' | 'bang'>('3d');
  const [moBanVeLon, setMoBanVeLon] = useState(false);
  const [laCheDoToi, setLaCheDoToi] = useState(false);
  const [tangThuTuChon, setTangThuTuChon] = useState<number | null>(null);
  const [tangHoverThuTu, setTangHoverThuTu] = useState<number | null>(null);
  const [khoaChonId, setKhoaChonId] = useState<string | null>(khoaMacDinhId);
  const [khoaHoverId, setKhoaHoverId] = useState<string | null>(null);
  const [phongChonId, setPhongChonId] = useState<string | null>(phongMacDinhId);
  const [mayChonId, setMayChonId] = useState<string | null>(mayMacDinhId);
  const [mayHoverId, setMayHoverId] = useState<string | null>(null);
  const [dangKeo, setDangKeo] = useState(false);

  // Tìm kiếm định vị nhanh toàn bệnh viện
  const [tuKhoaTim, setTuKhoaTim] = useState('');
  const [tuKhoaDebounce, setTuKhoaDebounce] = useState('');
  const [moGoiYTim, setMoGoiYTim] = useState(false);

  // Sân khấu 3D & Canvas Retina 60 FPS không gây re-render React khi xoay/zoom
  const [stageNode, setStageNode] = useState<HTMLElement | null>(null);
  const [stageSize, setStageSize] = useState({ width: 780, height: 660 });
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const hitTangRef = useRef<Array<{ thuTu: number; pts: Diem2D[] }>>([]);
  const hitKhoaRef = useRef<Array<{ khoaId: string; pts: Diem2D[] }>>([]);
  const hitMayRef = useRef<Array<{ mayId: string; pts: Diem2D[] }>>([]);

  // Tham chiếu trực tiếp DOM để cập nhật nhãn 1:1, đường dẫn & la bàn định hướng ở 60 FPS
  const pinElMapRef = useRef<Map<string, HTMLButtonElement>>(new Map());
  const lineElMapRef = useRef<Map<string, SVGPolylineElement>>(new Map());
  const dotElMapRef = useRef<Map<string, SVGCircleElement>>(new Map());
  const compassRef = useRef<SVGSVGElement | null>(null);

  // Trạng thái nội suy giảm chấn camera & tách tầng (chỉ dùng ref, 0 re-render trong rAF)
  const targetAnimRef = useRef({
    yawDeg: CAMERA_MAC_DINH[initialCap].yawDeg,
    pitchDeg: CAMERA_MAC_DINH[initialCap].pitchDeg,
    zoom: CAMERA_MAC_DINH[initialCap].zoom,
    explodeT: 0,
  });
  const currentAnimRef = useRef({
    yawDeg: CAMERA_MAC_DINH[initialCap].yawDeg,
    pitchDeg: CAMERA_MAC_DINH[initialCap].pitchDeg,
    zoom: CAMERA_MAC_DINH[initialCap].zoom,
    explodeT: 0,
  });
  const rafIdRef = useRef<number | null>(null);
  const lastFrameTsRef = useRef<number>(0);

  const dragRef = useRef<{
    active: boolean;
    dragging: boolean;
    pointerId: number;
    startX: number;
    startY: number;
    startYaw: number;
    startPitch: number;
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

  const { danhSachTang, tatCaKhoa } = useMemo(() => {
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
    for (const cs of cayQuery.data ?? []) {
      for (const tn of cs.toaNha) {
        for (const tg of tn.tang) {
          for (const kp of tg.khoaPhong) {
            const tk = thongKeMap.get(kp.id);
            const thuTuChuan = TANG_CHUAN_THEO_MA_KHOA[kp.maKhoaPhong] ?? tg.thuTu;
            const tenTangChuan =
              MO_TA_TANG_3D[thuTuChuan]?.tenTangChuan ??
              (thuTuChuan === 0 ? 'Tầng Hầm (B)' : `Tầng ${thuTuChuan}`);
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

            // Ẩn các đơn vị không có trên Bảng chỉ dẫn thang máy khỏi sơ đồ tầng 3D (vẫn giữ trong tìm kiếm & danh sách máy tính)
            if (MA_KHOA_AN_TREN_MO_HINH.has(kp.maKhoaPhong)) continue;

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
    return { danhSachTang: tangList, tatCaKhoa: tatCaKhoaList };
  }, [cayQuery.data, khoaPhongQuery.data]);

  const khoaDangChon = useMemo(
    () => (khoaChonId ? tatCaKhoa.find((k) => k.id === khoaChonId) ?? null : null),
    [khoaChonId, tatCaKhoa],
  );

  const tangHieuLucThuTu = useMemo(() => {
    if (tangThuTuChon !== null) return tangThuTuChon;
    if (khoaDangChon) return khoaDangChon.thuTuTang;
    const tang2 = danhSachTang.find((t) => t.thuTu === 2);
    return tang2?.thuTu ?? danhSachTang[0]?.thuTu ?? 1;
  }, [tangThuTuChon, khoaDangChon, danhSachTang]);

  const tangDangChon = useMemo(
    () => danhSachTang.find((t) => t.thuTu === tangHieuLucThuTu) ?? danhSachTang[0] ?? null,
    [danhSachTang, tangHieuLucThuTu],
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

  // Giữ snapshot tham số mới nhất trong ref để vòng lặp rAF 60 FPS không phải đăng ký lại liên tục
  const sceneRef = useRef({
    capXem,
    stageSize,
    laCheDoToi,
    tangRenderList,
    tangHieuLucThuTu,
    tangHoverThuTu,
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

      if (s.capXem === 'toa-nha' && s.tangRenderList.length > 0) {
        const { calloutColumnX, items } = tinhViTriNhanTang2D({
          width,
          height,
          camera: cam,
          explodeT,
          danhSachTang: s.tangRenderList,
          tangChonThuTu: s.tangHieuLucThuTu,
        });
        const laMatBang2D = cam.pitchDeg < 14;
        for (const it of items) {
          const key = `t-${it.thuTu}`;
          const btn = pinElMapRef.current.get(key);
          if (btn) {
            const h = btn.offsetHeight || 26;
            btn.style.transform = `translate(${Math.round(calloutColumnX)}px, ${Math.round(it.pillY - h * 0.5)}px)`;
            btn.style.opacity = '1';
          }
          const xStart = Math.min(it.anchorX, calloutColumnX - 14);
          const elbowX = calloutColumnX - 10;
          const anDuongDan = laMatBang2D && it.thuTu !== s.tangHieuLucThuTu;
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
      } else if (s.capXem === 'san-tang' && s.tangDangChon && s.khoaRenderList.length > 0) {
        const items = tinhViTriNhanKhoa2D({
          width,
          height,
          camera: cam,
          thuTuTang: s.tangDangChon.thuTu,
          khoaList: s.khoaRenderList,
        });
        for (const it of items) {
          const key = `k-${it.khoaId}`;
          const btn = pinElMapRef.current.get(key);
          if (btn) {
            const w = btn.offsetWidth || 72;
            const h = btn.offsetHeight || 26;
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
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Tối thiểu 2× supersampling ngay cả trên màn hình Windows 100% DPI (dpr = 1) để nét kiến trúc luôn sắc lẹm
    const dpr = Math.min(Math.max(window.devicePixelRatio || 1, 2), 3);
    const targetW = Math.round(s.stageSize.width * dpr);
    const targetH = Math.round(s.stageSize.height * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    const cur = currentAnimRef.current;
    const cam: CameraKienTruc3D = { yawDeg: cur.yawDeg, pitchDeg: cur.pitchDeg, zoom: cur.zoom };

    if (compassRef.current) {
      compassRef.current.style.transform = `rotate(${Math.round(cur.yawDeg)}deg)`;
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
      });
      hitTangRef.current = kq.daGiacChieuTang;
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
      const pinResolved = chongDeNhan2D(
        kq.viTriNhanMay,
        s.stageSize.width >= 640 ? 158 : 96,
        29,
        s.stageSize.width,
        s.stageSize.height,
      );
      for (const it of pinResolved) {
        const btn = pinElMapRef.current.get(`m-${it.mayId}`);
        if (btn) {
          const w = btn.offsetWidth || 100;
          const h = btn.offsetHeight || 26;
          btn.style.transform = `translate(${Math.round(it.rx - w * 0.5)}px, ${Math.round(it.ry - h)}px)`;
        }
      }
    }
  }, [dongBoDomNhan]);

  // Kích hoạt vòng lặp nội suy mượt 60 FPS (tự nghỉ 0% CPU ngay khi camera đứng yên)
  const khoiChayVongLapMuot = useCallback(() => {
    if (rafIdRef.current !== null) return;
    lastFrameTsRef.current = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameTsRef.current) / 1000));
      lastFrameTsRef.current = now;

      const reducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

      const alpha = reducedMotion ? 1 : 1 - Math.exp(-15 * dt);
      const cur = currentAnimRef.current;
      const tgt = targetAnimRef.current;

      cur.yawDeg += (tgt.yawDeg - cur.yawDeg) * alpha;
      cur.pitchDeg += (tgt.pitchDeg - cur.pitchDeg) * alpha;
      cur.zoom += (tgt.zoom - cur.zoom) * alpha;
      cur.explodeT += (tgt.explodeT - cur.explodeT) * alpha;

      const maxDiff = Math.max(
        Math.abs(tgt.yawDeg - cur.yawDeg),
        Math.abs(tgt.pitchDeg - cur.pitchDeg),
        Math.abs(tgt.zoom - cur.zoom) * 40,
        Math.abs(tgt.explodeT - cur.explodeT) * 40,
      );

      if (maxDiff < 0.02) {
        cur.yawDeg = tgt.yawDeg;
        cur.pitchDeg = tgt.pitchDeg;
        cur.zoom = tgt.zoom;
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
    (next: Partial<CameraKienTruc3D>) => {
      const tgt = targetAnimRef.current;
      if (typeof next.yawDeg === 'number') tgt.yawDeg = next.yawDeg;
      if (typeof next.pitchDeg === 'number') {
        tgt.pitchDeg = next.pitchDeg;
        setGocNhinDangChon(next.pitchDeg < 18 ? 'bang' : '3d');
      }
      if (typeof next.zoom === 'number') tgt.zoom = next.zoom;
      khoiChayVongLapMuot();
    },
    [khoiChayVongLapMuot],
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
    khoiChayVongLapMuot();
  }, [
    capXem,
    stageSize,
    laCheDoToi,
    tangRenderList,
    tangHieuLucThuTu,
    tangHoverThuTu,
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
      const def = CAMERA_MAC_DINH[capMoi];
      const cur = currentAnimRef.current;
      const tgt = targetAnimRef.current;
      cur.yawDeg = def.yawDeg;
      cur.pitchDeg = def.pitchDeg;
      cur.zoom = Math.max(0.86, def.zoom - 0.07);
      tgt.yawDeg = def.yawDeg;
      tgt.pitchDeg = def.pitchDeg;
      tgt.zoom = def.zoom;
      setGocNhinDangChon('3d');
      khoiChayVongLapMuot();
    },
    [khoiChayVongLapMuot],
  );

  const veToaNha = useCallback(() => {
    setCapXem('toa-nha');
    setKhoaHoverId(null);
    setMayHoverId(null);
    chuyenCapCamera('toa-nha');
  }, [chuyenCapCamera]);

  const vaoSanTang = useCallback(
    (thuTu: number) => {
      setTangThuTuChon(thuTu);
      setCapXem('san-tang');
      setKhoaHoverId(null);
      setMayHoverId(null);
      chuyenCapCamera('san-tang');
    },
    [chuyenCapCamera],
  );

  const vaoGocPhong = useCallback(
    (khoa: KhoaTrongMoHinh, phongId?: string | null, mayId?: string | null) => {
      setTangThuTuChon(khoa.thuTuTang);
      setKhoaChonId(khoa.id);
      setPhongChonId(phongId ?? null);
      setMayChonId(mayId ?? null);
      setCapXem('goc-phong');
      chuyenCapCamera('goc-phong');
    },
    [chuyenCapCamera],
  );

  const nhayToiMayTuTimKiem = useCallback(
    (may: MayTinhListItem) => {
      const khoa = tatCaKhoa.find((k) => k.id === may.khoaPhongId);
      setMoGoiYTim(false);
      setTuKhoaTim('');
      if (khoa) vaoGocPhong(khoa, may.phongLamViecId, may.id);
    },
    [tatCaKhoa, vaoGocPhong],
  );

  // Kéo xoay mượt 60 FPS (0 setState trong pointermove!) + hit-testing trực tiếp trên Canvas
  function xuLyPointerDown(e: ReactPointerEvent<HTMLDivElement>) {
    if (e.button !== 0) return;
    if ((e.target as HTMLElement).closest('[data-bv3d-hud="true"]')) return;
    dragRef.current = {
      active: true,
      dragging: false,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      startYaw: targetAnimRef.current.yawDeg,
      startPitch: targetAnimRef.current.pitchDeg,
    };
  }

  function xuLyPointerMove(e: ReactPointerEvent<HTMLDivElement>) {
    const d = dragRef.current;
    if (d && d.active) {
      const dx = e.clientX - d.startX;
      const dy = e.clientY - d.startY;
      if (!d.dragging && Math.hypot(dx, dy) > 5) {
        d.dragging = true;
        setDangKeo(true);
        e.currentTarget.setPointerCapture(d.pointerId);
      }
      if (d.dragging) {
        const minZ = capXem === 'san-tang' ? -76 : capXem === 'toa-nha' ? -72 : 8;
        const maxZ = capXem === 'san-tang' ? 76 : capXem === 'toa-nha' ? 38 : 66;
        const nextPitch = clamp(d.startPitch - dy * 0.22, 0, 66);
        targetAnimRef.current.yawDeg = clamp(d.startYaw - dx * 0.28, minZ, maxZ);
        targetAnimRef.current.pitchDeg = nextPitch;
        khoiChayVongLapMuot();
        return;
      }
    }

    if ((e.target as HTMLElement).closest('[data-bv3d-hud="true"]')) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const lx = e.clientX - rect.left;
    const ly = e.clientY - rect.top;

    if (capXem === 'toa-nha') {
      const hit = timIdTaiDiem(lx, ly, hitTangRef.current);
      const next = hit ? hit.thuTu : null;
      if (next !== tangHoverThuTu) setTangHoverThuTu(next);
    } else if (capXem === 'san-tang') {
      const hit = timIdTaiDiem(lx, ly, hitKhoaRef.current);
      const next = hit ? hit.khoaId : null;
      if (next !== khoaHoverId) setKhoaHoverId(next);
    } else if (capXem === 'goc-phong') {
      const hit = timIdTaiDiem(lx, ly, hitMayRef.current);
      const next = hit ? hit.mayId : null;
      if (next !== mayHoverId) setMayHoverId(next);
    }
  }

  function xuLyPointerUp(e: ReactPointerEvent<HTMLDivElement>) {
    const d = dragRef.current;
    if (!d) return;
    const wasDragging = d.dragging;
    if (wasDragging && e.currentTarget.hasPointerCapture(d.pointerId)) {
      e.currentTarget.releasePointerCapture(d.pointerId);
    }
    dragRef.current = null;
    setDangKeo(false);

    if (wasDragging) {
      setGocNhinDangChon(targetAnimRef.current.pitchDeg < 18 ? 'bang' : '3d');
      return;
    }

    if ((e.target as HTMLElement).closest('[data-bv3d-hud="true"]')) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const lx = e.clientX - rect.left;
    const ly = e.clientY - rect.top;

    if (capXem === 'toa-nha') {
      const hit = timIdTaiDiem(lx, ly, hitTangRef.current);
      if (hit) {
        if (hit.thuTu === tangHieuLucThuTu) vaoSanTang(hit.thuTu);
        else setTangThuTuChon(hit.thuTu);
      }
    } else if (capXem === 'san-tang' && tangDangChon) {
      const hit = timIdTaiDiem(lx, ly, hitKhoaRef.current);
      if (hit) {
        const kp = tangDangChon.khoaList.find((k) => k.id === hit.khoaId);
        if (kp) vaoGocPhong(kp);
      }
    } else if (capXem === 'goc-phong') {
      const hit = timIdTaiDiem(lx, ly, hitMayRef.current);
      if (hit) setMayChonId(hit.mayId);
    }
  }

  const khoaDangHover = useMemo(
    () =>
      khoaHoverId && tangDangChon
        ? tangDangChon.khoaList.find((k) => k.id === khoaHoverId) ?? null
        : null,
    [khoaHoverId, tangDangChon],
  );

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
  const metaTangHienTai = tangDangChon ? MO_TA_TANG_3D[tangDangChon.thuTu] : null;
  const banVeCadHienTai = metaTangHienTai?.banVeCadUrl ?? null;

  const tangIdxHienTai = danhSachTang.findIndex((t) => t.thuTu === tangHieuLucThuTu);
  const tangDuoi = tangIdxHienTai > 0 ? danhSachTang[tangIdxHienTai - 1] : null;
  const tangTren =
    tangIdxHienTai >= 0 && tangIdxHienTai < danhSachTang.length - 1
      ? danhSachTang[tangIdxHienTai + 1]
      : null;

  const coCanhBaoHienTai =
    capXem === 'goc-phong'
      ? boTriPhong3D.danhSachBan.some(
          (b) =>
            b.may.trangThai === TRANG_THAI_TAI_SAN.HU_HONG ||
            b.may.trangThai === TRANG_THAI_TAI_SAN.DANG_SUA_CHUA,
        )
      : Boolean(tangDangChon && (tangDangChon.huHong > 0 || tangDangChon.dangSuaChua > 0));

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
            <span>Tòa nhà (Hầm – T10)</span>
          </button>

          {capXem !== 'toa-nha' && tangDangChon ? (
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

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]" />
          <Input
            value={tuKhoaTim}
            onFocus={() => setMoGoiYTim(true)}
            onBlur={() => setTimeout(() => setMoGoiYTim(false), 180)}
            onChange={(e) => {
              setTuKhoaTim(e.target.value);
              setMoGoiYTim(true);
            }}
            placeholder="Định vị nhanh: tên máy, IP..."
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
            <div className="mac-glass-popup absolute left-0 right-0 top-[calc(100%+6px)] z-40 max-h-72 overflow-y-auto border border-[var(--border)] p-1.5">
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

      {/* Bố cục chính: Sân khấu kiến trúc 3D tối đa diện tích (trái) + Thanh quản lý gọn 272px (phải) */}
      <div className="grid grid-cols-1 gap-3.5 xl:grid-cols-[minmax(0,1fr)_272px]">
        {/* SÂN KHẤU KIẾN TRÚC 3D RETINA 60 FPS */}
        <section
          ref={setStageNode}
          onPointerDown={xuLyPointerDown}
          onPointerMove={xuLyPointerMove}
          onPointerUp={xuLyPointerUp}
          onPointerCancel={xuLyPointerUp}
          onPointerLeave={() => {
            if (!dangKeo) {
              setTangHoverThuTu(null);
              setKhoaHoverId(null);
              setMayHoverId(null);
            }
          }}
          aria-label="Sân khấu mô hình kiến trúc 3D bệnh viện"
          className={cn(
            'bv3d-stage relative flex min-h-[440px] sm:min-h-[660px] flex-col items-center justify-center overflow-hidden rounded-[var(--radius-16)] border border-[var(--border)] select-none',
            dangKeo
              ? 'cursor-grabbing'
              : tangHoverThuTu !== null || khoaHoverId !== null || mayHoverId !== null
                ? 'cursor-pointer'
                : 'cursor-grab',
          )}
        >
          {/* Canvas 3D thống nhất cho cả 3 cấp độ (Retina tới 3× DPI) */}
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full"
          />

          {/* Điều khiển nổi tối giản góc trên (chỉ hiện đúng nút cần thiết của cấp hiện tại) */}
          <div
            data-bv3d-hud="true"
            className="pointer-events-none absolute inset-x-3 top-3 z-20 flex flex-wrap items-start justify-between gap-2 sm:inset-x-4 sm:top-4"
          >
            {/* Góc trên trái: Chỉ hiện tab chuyển phòng khi vào Cấp 3 có từ 2 phòng trở lên */}
            <div>
              {capXem === 'goc-phong' && danhSachPhongTrongKhoa.length > 1 ? (
                <div className="pointer-events-auto flex max-w-full flex-wrap gap-1.5">
                  {danhSachPhongTrongKhoa.map((p) => {
                    const active = phongHieuLuc?.id === p.id;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => {
                          setPhongChonId(p.id);
                          setMayChonId(null);
                        }}
                        className={cn(
                          'min-h-[28px] max-w-[190px] truncate rounded-full px-2.5 py-0.5 text-[11px] font-medium transition-colors cursor-pointer sm:max-w-none sm:text-xs',
                          active
                            ? 'bg-[var(--primary-solid)] text-white shadow-sm'
                            : 'border border-[var(--border)] bg-[var(--bg-surface)]/88 text-[var(--text-secondary)] hover:text-[var(--text-primary)]',
                        )}
                      >
                        {p.tenPhong} ({p.mayTinh.length})
                      </button>
                    );
                  })}
                </div>
              ) : null}
            </div>

            {/* Góc trên phải: Khối thật / Tách tầng (Cấp 1) hoặc Bản vẽ CAD (Cấp 2 & 3) */}
            {capXem === 'toa-nha' ? (
              <div className="pointer-events-auto flex items-center gap-0.5 rounded-full border border-[var(--border)] bg-[var(--bg-surface)]/88 p-0.5 backdrop-blur-md shadow-sm">
                <button
                  type="button"
                  onClick={() => setCheDoXepTang('khoi-that')}
                  className={cn(
                    'min-h-[28px] rounded-full px-2.5 py-0.5 text-[11px] font-medium transition-colors cursor-pointer sm:text-xs',
                    cheDoXepTang === 'khoi-that'
                      ? 'bg-[var(--primary-solid)] text-white'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]',
                  )}
                >
                  Khối thật
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCheDoXepTang('tach-tang');
                    if (targetAnimRef.current.pitchDeg < 22) {
                      datCameraDich(CAMERA_MAC_DINH['toa-nha']);
                    }
                  }}
                  className={cn(
                    'min-h-[28px] rounded-full px-2.5 py-0.5 text-[11px] font-medium transition-colors cursor-pointer sm:text-xs',
                    cheDoXepTang === 'tach-tang'
                      ? 'bg-[var(--primary-solid)] text-white'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]',
                  )}
                >
                  Tách tầng
                </button>
              </div>
            ) : banVeCadHienTai ? (
              <button
                type="button"
                onClick={() => setMoBanVeLon(true)}
                className="pointer-events-auto inline-flex min-h-[28px] items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--bg-surface)]/88 px-3 py-0.5 text-[11px] font-medium text-[var(--text-primary)] backdrop-blur-md shadow-sm transition-colors hover:border-[var(--primary)] cursor-pointer sm:text-xs"
              >
                <Eye className="h-3.5 w-3.5 text-[var(--primary)]" />
                <span>Bản vẽ CAD</span>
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
              </svg>

              {danhSachTang.map((tang) => {
                const key = `t-${tang.thuTu}`;
                const laDangChon = tang.thuTu === tangHieuLucThuTu;
                const laDangHover = tang.thuTu === tangHoverThuTu && !laDangChon;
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
                    onMouseEnter={() => setTangHoverThuTu(tang.thuTu)}
                    onMouseLeave={() => setTangHoverThuTu(null)}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (tangHieuLucThuTu === tang.thuTu) vaoSanTang(tang.thuTu);
                      else setTangThuTuChon(tang.thuTu);
                    }}
                    className={cn(
                      'pointer-events-auto absolute left-0 top-0 flex h-[26px] items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 text-xs leading-none shadow-sm transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]',
                      laDangChon
                        ? 'z-20 border-[var(--primary)] bg-[var(--primary-solid)] text-white shadow-md'
                        : laDangHover
                          ? 'z-10 border-[var(--primary)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
                          : 'border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)]',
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
              </svg>

              {tangDangChon.khoaList.map((khoa) => {
                const key = `k-${khoa.id}`;
                const isHover = khoaHoverId === khoa.id;
                const coCanhBao = khoa.huHong > 0 || khoa.dangSuaChua > 0;
                const dungMaGoc = !laManHinhRong || tangDangChon.khoaList.length >= 12;
                const nhanHien = isHover
                  ? rutGonTenKhoa(khoa.tenKhoaPhong)
                  : dungMaGoc
                    ? khoa.maKhoaPhong
                    : rutGonTenKhoa(khoa.tenKhoaPhong);
                return (
                  <button
                    key={khoa.id}
                    ref={(el) => {
                      if (el) pinElMapRef.current.set(key, el);
                      else pinElMapRef.current.delete(key);
                    }}
                    type="button"
                    onMouseEnter={() => setKhoaHoverId(khoa.id)}
                    onMouseLeave={() => setKhoaHoverId(null)}
                    onFocus={() => setKhoaHoverId(khoa.id)}
                    onBlur={() => setKhoaHoverId(null)}
                    onClick={(e) => {
                      e.stopPropagation();
                      vaoGocPhong(khoa);
                    }}
                    aria-label={`Mở góc phòng 3D của ${khoa.tenKhoaPhong} (${khoa.tongMayTinh} máy)`}
                    className={cn(
                      'pointer-events-auto absolute left-0 top-0 flex h-[26px] items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 text-xs font-semibold leading-none shadow-sm transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]',
                      isHover
                        ? 'z-30 border-[var(--primary)] bg-[var(--primary-solid)] text-white shadow-md'
                        : 'z-10 border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--primary)]',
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
                        'rounded-full px-1 py-0 text-[10px] font-semibold tabular-nums',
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

              {khoaDangHover ? (
                <div className="mac-glass-surface pointer-events-none absolute bottom-14 left-3 z-20 hidden max-w-[calc(100%-24px)] items-center gap-2 rounded-full border border-[var(--border)] px-3 py-1 text-xs sm:inline-flex">
                  <span className="font-semibold text-[var(--text-primary)]">
                    {khoaDangHover.tenKhoaPhong}
                  </span>
                  <span className="text-[var(--text-muted)]">·</span>
                  <span className="text-[var(--text-secondary)]">
                    {layViTriKhoaTrenSan3D(
                      khoaDangHover.maKhoaPhong,
                      0,
                      tangDangChon.khoaList.length,
                    ).trucCad}
                  </span>
                  <span className="text-[var(--text-muted)]">·</span>
                  <span className="font-semibold tabular-nums text-[var(--primary)]">
                    {khoaDangHover.tongMayTinh} máy
                  </span>
                </div>
              ) : null}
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
                    onMouseEnter={() => setMayHoverId(ban.may.id)}
                    onMouseLeave={() => setMayHoverId(null)}
                    onClick={(e) => {
                      e.stopPropagation();
                      setMayChonId(ban.may.id);
                    }}
                    style={{
                      opacity: hienNhan ? 1 : 0,
                      pointerEvents: hienNhan ? 'auto' : 'none',
                    }}
                    className={cn(
                      'absolute left-0 top-0 flex h-[26px] items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 text-xs font-semibold leading-none shadow-md transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]',
                      dangChon
                        ? 'z-20 border-white/40 bg-[var(--primary-solid)] text-white'
                        : 'z-10 border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--primary)]',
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

          {/* La bàn chỉ hướng Mặt tiền Sảnh chính (xoay trực tiếp 60 FPS theo góc camera) */}
          {capXem !== 'goc-phong' ? (
            <button
              type="button"
              data-bv3d-hud="true"
              onClick={() => datCameraDich(CAMERA_MAC_DINH[capXem])}
              title="La bàn định hướng (Bắc ở trên · Mặt tiền Sảnh chính phía dưới · Bấm đặt lại góc chuẩn)"
              aria-label="Đặt lại hướng nhìn chuẩn theo la bàn"
              className="mac-glass-surface absolute bottom-3 left-3 z-20 hidden h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] shadow-sm transition-colors hover:border-[var(--primary)] cursor-pointer sm:inline-flex focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
            >
              <svg
                ref={compassRef}
                width="22"
                height="22"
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
          ) : null}

          {/* Thanh điều khiển camera kính mờ tối giản phía dưới */}
          <div
            data-bv3d-hud="true"
            className="mac-glass-surface absolute bottom-3 left-1/2 z-20 flex max-w-[calc(100%-16px)] -translate-x-1/2 flex-nowrap items-center gap-0.5 rounded-full border border-[var(--border)] px-1.5 py-0.5 shadow-sm sm:gap-1"
          >
            <button
              type="button"
              aria-pressed={gocNhinDangChon === '3d'}
              onClick={() => datCameraDich(CAMERA_MAC_DINH[capXem])}
              className={cn(
                'min-h-[28px] whitespace-nowrap rounded-full px-3 text-xs transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]',
                gocNhinDangChon === '3d'
                  ? 'bg-[var(--primary-solid)] font-semibold text-white shadow-sm'
                  : 'font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]',
              )}
            >
              3D
            </button>
            <button
              type="button"
              aria-pressed={gocNhinDangChon === 'bang'}
              onClick={() =>
                datCameraDich({
                  pitchDeg: 0,
                  yawDeg: 0,
                  zoom: capXem === 'toa-nha' ? 0.76 : capXem === 'san-tang' ? 1.02 : 1.06,
                })
              }
              className={cn(
                'min-h-[28px] whitespace-nowrap rounded-full px-3 text-xs transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]',
                gocNhinDangChon === 'bang'
                  ? 'bg-[var(--primary-solid)] font-semibold text-white shadow-sm'
                  : 'font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]',
              )}
            >
              Bằng 2D
            </button>
            <span className="h-3.5 w-[1px] bg-[var(--border)]" aria-hidden="true" />
            <button
              type="button"
              aria-label="Xoay mô hình sang trái"
              onClick={() => {
                const minZ = capXem === 'san-tang' ? -76 : capXem === 'toa-nha' ? -72 : 8;
                const maxZ = capXem === 'san-tang' ? 76 : capXem === 'toa-nha' ? 38 : 66;
                datCameraDich({ yawDeg: clamp(targetAnimRef.current.yawDeg - 16, minZ, maxZ) });
              }}
              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              aria-label="Xoay mô hình sang phải"
              onClick={() => {
                const minZ = capXem === 'san-tang' ? -76 : capXem === 'toa-nha' ? -72 : 8;
                const maxZ = capXem === 'san-tang' ? 76 : capXem === 'toa-nha' ? 38 : 66;
                datCameraDich({ yawDeg: clamp(targetAnimRef.current.yawDeg + 16, minZ, maxZ) });
              }}
              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
            <span className="h-3.5 w-[1px] bg-[var(--border)]" aria-hidden="true" />
            <button
              type="button"
              aria-label="Thu nhỏ mô hình"
              onClick={() =>
                datCameraDich({
                  zoom: clamp(Number((targetAnimRef.current.zoom - 0.14).toFixed(2)), 0.72, 1.48),
                })
              }
              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              −
            </button>
            <button
              type="button"
              aria-label="Phóng to mô hình"
              onClick={() =>
                datCameraDich({
                  zoom: clamp(Number((targetAnimRef.current.zoom + 0.14).toFixed(2)), 0.72, 1.48),
                })
              }
              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              +
            </button>
            <button
              type="button"
              aria-label="Đặt lại góc nhìn mặc định"
              onClick={() => datCameraDich(CAMERA_MAC_DINH[capXem])}
              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" />
            </button>
          </div>
        </section>

        {/* THANH QUẢN LÝ PHẢI SIÊU GỌN 272PX — CHỈ HIỆN THÔNG TIN CẦN THIẾT */}
        <aside className="mac-card flex flex-col gap-3 p-3.5">
          {/* --- Cấp 1: Tóm tắt tầng đang chọn + Danh sách đơn vị --- */}
          {capXem === 'toa-nha' && tangDangChon ? (
            <>
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-semibold text-[var(--text-primary)]">
                  {tangDangChon.tenTang}
                </h2>
                <span className="rounded-full bg-[var(--primary-soft)] px-2.5 py-0.5 text-xs font-semibold tabular-nums text-[var(--primary)]">
                  {dinhDangSo(tangDangChon.tongMayTinh)} máy
                </span>
              </div>

              <Button
                type="button"
                size="sm"
                className="w-full"
                onClick={() => vaoSanTang(tangDangChon.thuTu)}
              >
                Mở mặt bằng {tangDangChon.tenTang}
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>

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
                        'inline-flex min-h-[34px] shrink-0 items-center gap-1 rounded-full border px-2.5 text-xs transition-colors cursor-pointer',
                        active
                          ? 'border-[var(--primary)] bg-[var(--primary-soft)] font-semibold text-[var(--primary)]'
                          : 'border-[var(--border)] bg-[var(--bg-subtle)]/60 text-[var(--text-primary)]',
                      )}
                    >
                      <span>{meta?.nhanNgan ?? tg.tenTang}</span>
                      <span className="tabular-nums opacity-75">{tg.tongMayTinh}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex-1 space-y-1 border-t border-[var(--border)] pt-2.5">
                <p className="text-[11px] font-medium text-[var(--text-muted)]">
                  Đơn vị &amp; Khu vực ({tangDangChon.khoaList.length + (metaTangHienTai?.khongGianThem.length ?? 0)})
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
                      <span className="shrink-0 font-mono text-[11px] font-semibold tabular-nums text-[var(--primary)]">
                        {kp.tongMayTinh}
                      </span>
                    </button>
                  ))}
                  {(metaTangHienTai?.khongGianThem ?? []).map((kg) => (
                    <div
                      key={kg.ten}
                      className="flex min-h-[34px] items-center justify-between gap-2 rounded-[var(--radius-8)] px-2 py-1 text-xs text-[var(--text-secondary)]"
                    >
                      <span className="truncate">{kg.ten}</span>
                      <span className="shrink-0 rounded-full bg-[var(--bg-subtle)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--text-muted)]">
                        Khu vực
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : null}

          {/* --- Cấp 2: Chuyển tầng & Danh sách khoa phòng --- */}
          {capXem === 'san-tang' && tangDangChon ? (
            <>
              <div className="flex items-center justify-between gap-2">
                <Button type="button" variant="outline" size="sm" onClick={veToaNha}>
                  <ArrowLeft className="h-3.5 w-3.5" /> Tòa nhà
                </Button>
                <div className="flex items-center gap-1">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={!tangDuoi}
                    onClick={() => tangDuoi && vaoSanTang(tangDuoi.thuTu)}
                    aria-label="Xuống tầng dưới"
                  >
                    ↓
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={!tangTren}
                    onClick={() => tangTren && vaoSanTang(tangTren.thuTu)}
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
                  {dinhDangSo(tangDangChon.dangSuDung)}/{dinhDangSo(tangDangChon.tongMayTinh)} máy
                </span>
              </div>

              <div className="max-h-[490px] space-y-1 overflow-y-auto pr-0.5">
                {tangDangChon.khoaList.map((kp, idx) => {
                  const slot = layViTriKhoaTrenSan3D(
                    kp.maKhoaPhong,
                    idx,
                    tangDangChon.khoaList.length,
                  );
                  const isHover = khoaHoverId === kp.id;
                  return (
                    <button
                      key={kp.id}
                      type="button"
                      onMouseEnter={() => setKhoaHoverId(kp.id)}
                      onMouseLeave={() => setKhoaHoverId(null)}
                      onClick={() => vaoGocPhong(kp)}
                      className={cn(
                        'flex min-h-[42px] w-full items-center justify-between gap-2 rounded-[var(--radius-10)] border px-2.5 py-1.5 text-left transition-colors cursor-pointer',
                        isHover
                          ? 'border-[var(--primary)] bg-[var(--primary-soft)]'
                          : 'border-[var(--border)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)]',
                      )}
                    >
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-[var(--text-primary)]">
                          {rutGonTenKhoa(kp.tenKhoaPhong)}
                        </p>
                        <p className="truncate text-[10.5px] text-[var(--text-muted)]">
                          <span
                            className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full align-middle"
                            style={{ backgroundColor: MAU_NHOM_CHAM[slot.nhomMau] }}
                          />
                          {slot.trucCad}
                        </p>
                      </div>
                      <span className="shrink-0 rounded-full bg-[var(--bg-subtle)] px-2 py-0.5 text-[11px] font-semibold tabular-nums text-[var(--text-primary)]">
                        {kp.tongMayTinh}
                      </span>
                    </button>
                  );
                })}
                {(metaTangHienTai?.khongGianThem ?? []).map((kg) => (
                  <div
                    key={kg.ten}
                    className="flex min-h-[40px] items-center justify-between gap-2 rounded-[var(--radius-10)] border border-dashed border-[var(--border)] bg-[var(--bg-subtle)]/40 px-2.5 py-1.5 text-left"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-medium text-[var(--text-secondary)]">
                        {kg.ten}
                      </p>
                      <p className="truncate text-[10.5px] text-[var(--text-muted)]">{kg.trucCad}</p>
                    </div>
                    <span className="shrink-0 rounded-full bg-[var(--bg-surface)] px-2 py-0.5 text-[10px] font-medium text-[var(--text-muted)]">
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
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => vaoSanTang(khoaDangChon.thuTuTang)}
                >
                  <ArrowLeft className="h-3.5 w-3.5" /> {tangDangChon?.tenTang ?? 'Sàn tầng'}
                </Button>
                <span className="text-[11px] font-medium tabular-nums text-[var(--text-muted)]">
                  {boTriPhong3D.danhSachBan.length} máy
                </span>
              </div>

              {mayTinhKhoaQuery.isLoading ? (
                <Skeleton className="h-44 w-full" />
              ) : banDangChon ? (
                <div className="space-y-2.5 rounded-[var(--radius-12)] border border-[var(--border)] bg-[var(--bg-subtle)]/55 p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="font-mono text-[11px] font-semibold text-[var(--primary)]">
                        {banDangChon.may.maTaiSan}
                      </span>
                      <h2 className="truncate text-sm font-semibold text-[var(--text-primary)]">
                        {banDangChon.may.tenMay}
                      </h2>
                    </div>
                    <StatusBadge trangThai={banDangChon.may.trangThai} />
                  </div>

                  <div className="space-y-1 rounded-[var(--radius-8)] bg-[var(--primary-soft)] px-2.5 py-1.5 text-[11px] font-medium text-[var(--primary)]">
                    <p className="flex items-start gap-1.5 leading-snug">
                      <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                      <span>{banDangChon.moTaGoc}</span>
                    </p>
                    <p className="flex flex-wrap items-center gap-1.5 pl-5 font-mono text-[10.5px] opacity-90">
                      <span>LAN {banDangChon.congLanCad}</span>
                      <span>·</span>
                      <span>{boTriPhong3D.banVePhong?.trucCadPhong ?? viTriKhoaHienTai?.trucCad ?? 'CAD'}</span>
                    </p>
                  </div>

                  <dl className="grid grid-cols-2 gap-2 text-xs">
                    <div className="min-w-0">
                      <dt className="flex items-center gap-1 text-[10.5px] text-[var(--text-muted)]">
                        <Monitor className="h-3 w-3" /> Hostname
                      </dt>
                      <dd className="truncate font-mono text-[11px] font-medium text-[var(--text-primary)]">
                        {banDangChon.may.hostname}
                      </dd>
                    </div>
                    <div className="min-w-0">
                      <dt className="flex items-center gap-1 text-[10.5px] text-[var(--text-muted)]">
                        <Network className="h-3 w-3" /> IP
                      </dt>
                      <dd className="truncate font-mono text-[11px] font-medium text-[var(--text-primary)]">
                        {banDangChon.may.ipChinh ?? 'DHCP'}
                      </dd>
                    </div>
                    <div className="min-w-0">
                      <dt className="flex items-center gap-1 text-[10.5px] text-[var(--text-muted)]">
                        <Cpu className="h-3 w-3" /> Cấu hình
                      </dt>
                      <dd className="truncate text-[11px] font-medium text-[var(--text-primary)]">
                        {banDangChon.may.cpu ?? '—'}
                        {banDangChon.may.ramGb ? ` · ${banDangChon.may.ramGb}GB` : ''}
                      </dd>
                    </div>
                    <div className="min-w-0">
                      <dt className="flex items-center gap-1 text-[10.5px] text-[var(--text-muted)]">
                        <HardDrive className="h-3 w-3" /> HĐH
                      </dt>
                      <dd className="truncate text-[11px] font-medium text-[var(--text-primary)]">
                        {banDangChon.may.heDieuHanh ?? '—'}
                      </dd>
                    </div>
                  </dl>

                  <Button asChild size="sm" className="w-full">
                    <Link href={`/may-tinh/${banDangChon.may.id}`}>
                      Mở hồ sơ máy tính
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </Button>
                </div>
              ) : (
                <p className="rounded-[var(--radius-10)] bg-[var(--bg-subtle)] p-3 text-xs text-[var(--text-secondary)]">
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
                      onClick={() => setMayChonId(ban.may.id)}
                      className={cn(
                        'flex min-h-[38px] w-full items-center justify-between gap-2 rounded-[var(--radius-8)] border px-2 py-1 text-left text-xs transition-colors cursor-pointer',
                        active
                          ? 'border-[var(--primary)] bg-[var(--primary-soft)]'
                          : 'border-transparent hover:bg-[var(--bg-subtle)]',
                      )}
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        <span
                          className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-white"
                          style={{ backgroundColor: dotColor }}
                        >
                          {idx + 1}
                        </span>
                        <span className="truncate font-medium text-[var(--text-primary)]">
                          {ban.may.tenMay}
                        </span>
                      </div>
                      <span className="shrink-0 font-mono text-[10px] text-[var(--text-muted)]">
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
            <div className="mt-auto flex flex-wrap items-center gap-3 border-t border-[var(--border)] pt-2 text-[11px] text-[var(--text-muted)]">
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

      {/* Hộp thoại phóng to bản vẽ CAD gốc từng tầng (đọc rõ cổng LAN Tx.SW0x.xx khi cần) */}
      <Dialog open={moBanVeLon && Boolean(banVeCadHienTai)} onOpenChange={setMoBanVeLon}>
        <DialogContent className="max-w-6xl">
          <DialogHeader>
            <DialogTitle>Bản vẽ mặt bằng CAD · {tangDangChon?.tenTang ?? ''}</DialogTitle>
            <DialogDescription>
              Hồ sơ hệ thống mạng LAN Bệnh viện Đại học Nam Cần Thơ (lưới trục 1–16, A–G).
            </DialogDescription>
          </DialogHeader>
          {banVeCadHienTai ? (
            <div className="max-h-[75vh] overflow-auto rounded-[var(--radius-12)] border border-[var(--border)] bg-white p-2">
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

'use client';

import {
  CHE_DO_HIEN_THI_KHONG_CO_QUYEN,
  MA_QUYEN,
  type NguoiDungHienTai,
} from '@qltsbv/types';
import { useQueryClient } from '@tanstack/react-query';
import { useTheme } from 'next-themes';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ComponentType,
  type ReactNode,
} from 'react';
import { toast } from 'sonner';
import {
  ArrowLeft,
  ArrowRight,
  Boxes,
  Building2,
  CategoryStack,
  ChevronRight,
  Columns3,
  History,
  ItHardware,
  Keyboard,
  KeyRound,
  LayoutDashboard,
  Lock,
  LogoQltsbv,
  LogOut,
  MapPin,
  Menu,
  Monitor,
  Moon,
  MoreHorizontal,
  MotionComet,
  Plus,
  Search,
  Settings2,
  ShieldCheck,
  SlidersHorizontal,
  Sun,
  UserCheck,
  UsersRound,
  X,
  type MacIconProps,
} from '@/components/icons/qltsbv-icons';
import { goiApi } from '@/lib/api-client';
import {
  danhDauHuongDieuHuong,
  docHuongDieuHuongRoute,
  xoaHuongDieuHuongRoute,
} from '@/lib/lich-su-dieu-huong';
import {
  phatSuKienTuChoiQuyen,
  taoThongTinTuChoiTuClient,
  timTrangMacDinhChoPhep,
} from '@/lib/phan-quyen';
import { prefetchDuLieuMenu } from '@/lib/prefetch-menu';
import {
  coOverlayDangMo,
  dangNhapLieu,
  laPhimTatBiChan,
  timVaFocusOTimKiem,
  useLaMacOs,
} from '@/lib/keyboard-shortcuts';
import { cn } from '@/lib/utils';
import { NHAN_MUC_HIEU_UNG, useGiaoDienStore } from '@/stores/giao-dien.store';
import { BangPhimTatDialog } from './bang-phim-tat-dialog';
import { ConfirmDestructiveDialog } from '../ui/alert-dialog';
import { Dialog, DialogClose, DialogContent, DialogTitle } from '../ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu';
import { Kbd } from '../ui/kbd';
import { FloatingPopup } from '../ui/surface';
import { MacSwitchVisual, MacUiLevelVisual } from '../ui/switch';

interface MucMenu {
  href: string;
  nhan: string;
  quyen?: string;
  icon: ComponentType<MacIconProps>;
}

const NHOM_MENU: Array<{ nhom: string; muc: MucMenu[] }> = [
  {
    nhom: 'Chung',
    muc: [
      {
        href: '/tong-quan',
        nhan: 'Tổng quan',
        quyen: MA_QUYEN.TONG_QUAN_XEM,
        icon: LayoutDashboard,
      },
    ],
  },
  {
    nhom: 'Thiết bị',
    muc: [
      { href: '/tai-san', nhan: 'Tài sản', quyen: MA_QUYEN.TAI_SAN_XEM, icon: Boxes },
      { href: '/may-tinh', nhan: 'Máy tính', quyen: MA_QUYEN.MAY_TINH_XEM, icon: Monitor },
      {
        href: '/thiet-bi-cntt',
        nhan: 'Thiết bị CNTT',
        quyen: MA_QUYEN.THIET_BI_CNTT_XEM,
        icon: ItHardware,
      },
      {
        href: '/nhom-tai-san',
        nhan: 'Nhóm tài sản',
        quyen: MA_QUYEN.TAI_SAN_XEM,
        icon: CategoryStack,
      },
      { href: '/vi-tri', nhan: 'Vị trí', quyen: MA_QUYEN.KHOA_PHONG_XEM, icon: MapPin },
    ],
  },
  {
    nhom: 'Quản trị',
    muc: [
      { href: '/khoa-phong', nhan: 'Khoa phòng', quyen: MA_QUYEN.KHOA_PHONG_XEM, icon: Building2 },
      {
        href: '/quan-tri/nguoi-dung',
        nhan: 'Người dùng',
        quyen: MA_QUYEN.NGUOI_DUNG_QUAN_LY,
        icon: UsersRound,
      },
      {
        href: '/quan-tri/vai-tro',
        nhan: 'Vai trò',
        quyen: MA_QUYEN.VAI_TRO_QUAN_LY,
        icon: ShieldCheck,
      },
      {
        href: '/quan-tri/phan-quyen',
        nhan: 'Phân quyền',
        quyen: MA_QUYEN.VAI_TRO_QUAN_LY,
        icon: KeyRound,
      },
      {
        href: '/quan-tri/nhat-ky',
        nhan: 'Nhật ký',
        quyen: MA_QUYEN.NHAT_KY_XEM,
        icon: History,
      },
      {
        href: '/quan-tri/cau-hinh',
        nhan: 'Cấu hình',
        quyen: MA_QUYEN.CAU_HINH_QUAN_LY,
        icon: Settings2,
      },
    ],
  },
];

const THU_TU_MENU_MAP: ReadonlyMap<string, number> = new Map(
  NHOM_MENU.flatMap((g) => g.muc).map((m, idx) => [m.href, idx]),
);

type KieuChuyenRoute = 'menu-down' | 'menu-up' | 'drill-forward' | 'drill-back' | 'menu-fade';

function layGocMenuChoPath(path: string): string | null {
  for (const href of THU_TU_MENU_MAP.keys()) {
    if (path === href || (href !== '/tong-quan' && path.startsWith(`${href}/`))) {
      return href;
    }
  }
  return null;
}

function duDoanHuongChuyenRoute(prevPath: string, nextPath: string): KieuChuyenRoute {
  const huongDanhDau = docHuongDieuHuongRoute();
  if (huongDanhDau === 'back') return 'drill-back';
  if (huongDanhDau === 'forward') return 'drill-forward';

  if (prevPath !== '/' && nextPath.startsWith(`${prevPath}/`)) return 'drill-forward';
  if (nextPath !== '/' && prevPath.startsWith(`${nextPath}/`)) return 'drill-back';

  const prevRoot = layGocMenuChoPath(prevPath);
  const nextRoot = layGocMenuChoPath(nextPath);
  const prevIdx = prevRoot ? THU_TU_MENU_MAP.get(prevRoot) : undefined;
  const nextIdx = nextRoot ? THU_TU_MENU_MAP.get(nextRoot) : undefined;
  if (prevIdx !== undefined && nextIdx !== undefined && prevIdx !== nextIdx) {
    return nextIdx > prevIdx ? 'menu-down' : 'menu-up';
  }
  return 'menu-fade';
}

function xacDinhHuongChuyenRoute(prevPath: string, nextPath: string): KieuChuyenRoute {
  const kieu = duDoanHuongChuyenRoute(prevPath, nextPath);
  xoaHuongDieuHuongRoute();
  return kieu;
}

function lopVaoTieuDe(kieu: KieuChuyenRoute | 'none'): string {
  switch (kieu) {
    case 'menu-down':
      return 'mac-title-enter-down';
    case 'menu-up':
      return 'mac-title-enter-up';
    case 'drill-forward':
      return 'mac-title-enter-forward';
    case 'drill-back':
      return 'mac-title-enter-back';
    case 'menu-fade':
      return 'mac-title-enter-fade';
    default:
      return '';
  }
}

function lopThoatTieuDe(kieu: KieuChuyenRoute): string {
  switch (kieu) {
    case 'menu-down':
      return 'mac-title-exit-down';
    case 'menu-up':
      return 'mac-title-exit-up';
    case 'drill-forward':
      return 'mac-title-exit-forward';
    case 'drill-back':
      return 'mac-title-exit-back';
    default:
      return 'mac-title-exit-fade';
  }
}

interface BreadcrumbSnapshot {
  key: string;
  tieuDe: string;
  phuDe: string | null;
}

function docMsCss(styles: CSSStyleDeclaration, token: string, macDinh: number): number {
  const raw = styles.getPropertyValue(token).trim();
  const val = Number.parseFloat(raw);
  if (!Number.isFinite(val) || val <= 0) return macDinh;
  if (raw.endsWith('ms')) return val;
  if (raw.endsWith('s')) return val * 1000;
  return val;
}

function docSoCss(styles: CSSStyleDeclaration, token: string, macDinh: number): number {
  const raw = styles.getPropertyValue(token).trim();
  const val = Number.parseFloat(raw);
  return Number.isFinite(val) ? val : macDinh;
}

function laPhanTuHienThiDongChay(el: Element): el is HTMLElement {
  if (!(el instanceof HTMLElement)) return false;
  if (el.hidden) return false;
  const tag = el.tagName;
  if (tag === 'STYLE' || tag === 'SCRIPT' || tag === 'TEMPLATE') return false;
  const cs = window.getComputedStyle(el);
  if (cs.display === 'none' || cs.visibility === 'hidden') return false;
  if (cs.position === 'fixed' || cs.position === 'absolute') return false;
  if (el.offsetHeight === 0 && el.offsetWidth === 0) return false;
  return true;
}

function laKhungSkeletonDonThuan(el: HTMLElement): boolean {
  if (el.dataset.skeleton === 'true') return true;
  if (
    el.querySelector('[data-skeleton="true"]') &&
    !el.querySelector('table, h1, h2, h3, p, button, input, canvas, svg')
  ) {
    return true;
  }
  return false;
}

/**
 * Tách các dải bố cục nhìn thấy được của trang (PageHeader → Toolbar/KPI → Bảng/Lưới thẻ)
 * để tạo sóng phân tầng mượt kiểu Telegram mà không dùng scale() làm co mép bảng.
 */
function layCacTangXuatHien(rootEl: HTMLElement): HTMLElement[] {
  let container: HTMLElement = rootEl;
  for (let depth = 0; depth < 3; depth += 1) {
    const visible = Array.from(container.children).filter(laPhanTuHienThiDongChay);
    if (visible.length !== 1) break;
    const only = visible[0]!;
    const tag = only.tagName;
    if (
      tag === 'SECTION' ||
      tag === 'TABLE' ||
      tag === 'FORM' ||
      only.classList.contains('mac-card') ||
      only.classList.contains('mac-table-full') ||
      only.classList.contains('bv3d-stage')
    ) {
      break;
    }
    container = only;
  }
  const bands = Array.from(container.children).filter(laPhanTuHienThiDongChay);
  if (bands.length >= 2 && bands.length <= 6) {
    const nonSkeletonBands = bands.filter((el) => !laKhungSkeletonDonThuan(el));
    if (nonSkeletonBands.length > 0) return nonSkeletonBands;
  }
  return [rootEl];
}

const SELECTOR_REVEAL_TRUNG =
  '.mac-content-reveal, .mac-empty-enter, .mac-stagger-item, .mac-row-reveal';

function danhDauDaDanDungRoute(targets: HTMLElement[]) {
  for (const target of targets) {
    if (target.matches(SELECTOR_REVEAL_TRUNG)) {
      target.dataset.routeRevealed = 'true';
    }
    target.querySelectorAll<HTMLElement>(SELECTOR_REVEAL_TRUNG).forEach((node) => {
      node.dataset.routeRevealed = 'true';
    });
  }
}

const PHIM_GOI_Y_THEO_HREF: Record<string, string> = {
  '/tong-quan': 'G T',
  '/tai-san': 'G A',
  '/may-tinh': 'G M',
  '/thiet-bi-cntt': 'G C',
  '/nhom-tai-san': 'G N',
  '/vi-tri': 'G V',
  '/khoa-phong': 'G K',
};

function boDauTimNhanh(str: string): string {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
}

const BREADCRUMB_MAP: Array<[string, string[]]> = [
  ['/tong-quan', ['Tổng quan']],
  ['/may-tinh/nhap-excel', ['Máy tính', 'Nhập Excel']],
  ['/may-tinh/', ['Máy tính', 'Chi tiết']],
  ['/may-tinh', ['Máy tính']],
  ['/thiet-bi-cntt', ['Thiết bị CNTT']],
  ['/tai-san', ['Tài sản']],
  ['/nhom-tai-san', ['Nhóm tài sản']],
  ['/vi-tri', ['Vị trí']],
  ['/khoa-phong', ['Khoa phòng']],
  ['/quan-tri/nguoi-dung', ['Quản trị', 'Người dùng']],
  ['/quan-tri/vai-tro', ['Quản trị', 'Vai trò']],
  ['/quan-tri/phan-quyen', ['Quản trị', 'Phân quyền']],
  ['/quan-tri/nhat-ky', ['Quản trị', 'Nhật ký']],
  ['/quan-tri/cau-hinh', ['Quản trị', 'Cấu hình']],
  ['/ho-so', ['Hồ sơ & Bảo mật']],
];

function useIsMounted(): boolean {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

function layChuCaiDau(hoTen: string): string {
  const daCat = hoTen.trim();
  if (!daCat) return '?';
  const chuCai = daCat.match(/[\p{L}\p{N}]/u)?.[0];
  if (chuCai) return chuCai.toLocaleUpperCase('vi-VN');
  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    const seg = new Intl.Segmenter('vi-VN', { granularity: 'grapheme' });
    const first = seg.segment(daCat)[Symbol.iterator]().next().value?.segment;
    if (first) return first;
  }
  const [kyTuDau] = Array.from(daCat);
  return (kyTuDau ?? '?').toLocaleUpperCase('vi-VN');
}

export function KhungUngDung({
  nguoiDung,
  children,
}: {
  nguoiDung: NguoiDungHienTai;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const prevPathnameRef = useRef<string | null>(null);
  const routeContentRef = useRef<HTMLDivElement | null>(null);
  const routeAnimsRef = useRef<Array<{ el: HTMLElement; anim: Animation }>>([]);
  const pendingBandElsRef = useRef<HTMLElement[]>([]);
  const outgoingAnimRef = useRef<Animation | null>(null);
  const routeRafRef = useRef<number | null>(null);
  const [pendingMenu, setPendingMenu] = useState<{ fromPath: string; targetHref: string } | null>(
    null,
  );
  const pendingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const queryClient = useQueryClient();
  const { theme, resolvedTheme, setTheme } = useTheme();
  const mounted = useIsMounted();
  const laCheDoToi = mounted && resolvedTheme === 'dark';
  const {
    sidebarThuGon,
    toggleSidebar,
    mucHieuUng,
    setMucHieuUng,
    xoayVongMucHieuUng,
    bangTruotPhai,
    toggleBangTruotPhai,
  } = useGiaoDienStore();
  const batBangTruotPhai = mounted && bangTruotPhai;
  const thongTinMucHieuUng = NHAN_MUC_HIEU_UNG[mucHieuUng];

  const [mobileDrawerMounted, setMobileDrawerMounted] = useState(false);
  const [mobileDrawerState, setMobileDrawerState] = useState<'open' | 'closing'>('open');
  const [moMenuTaiKhoanDesktop, setMoMenuTaiKhoanDesktop] = useState(false);
  const [moMenuTaiKhoanMobile, setMoMenuTaiKhoanMobile] = useState(false);
  const [xemGiaoDienMobile, setXemGiaoDienMobile] = useState(false);
  const closeDrawerTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [commandMo, setCommandMo] = useState(false);
  const [tuKhoaLenh, setTuKhoaLenh] = useState('');
  const [chiSoLenhChon, setChiSoLenhChon] = useState(0);
  const cmdListRef = useRef<HTMLDivElement | null>(null);
  const cmdItemRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [moBangPhimTat, setMoBangPhimTat] = useState(false);
  const [choPhimG, setChoPhimG] = useState(false);
  const choPhimGRef = useRef(false);
  const choPhimGTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const laMacOs = useLaMacOs();

  const huyChoPhimG = useCallback(() => {
    choPhimGRef.current = false;
    setChoPhimG(false);
    if (choPhimGTimerRef.current) {
      clearTimeout(choPhimGTimerRef.current);
      choPhimGTimerRef.current = null;
    }
  }, []);

  const batChoPhimG = useCallback(() => {
    choPhimGRef.current = true;
    setChoPhimG(true);
    if (choPhimGTimerRef.current) clearTimeout(choPhimGTimerRef.current);
    choPhimGTimerRef.current = setTimeout(() => {
      choPhimGRef.current = false;
      setChoPhimG(false);
      choPhimGTimerRef.current = null;
    }, 1200);
  }, []);

  useEffect(() => () => huyChoPhimG(), [huyChoPhimG]);

  const navDesktopRef = useRef<HTMLElement | null>(null);
  const pillDesktopRef = useRef<HTMLSpanElement | null>(null);
  const pillVisibleRef = useRef(false);
  const activeHrefRef = useRef('');
  const linkDesktopRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const asideDesktopRef = useRef<HTMLElement | null>(null);
  const mainCanvasRef = useRef<HTMLElement | null>(null);
  const mainSlideAnimRef = useRef<Animation | null>(null);
  const prevSidebarThuGonRef = useRef<boolean | null>(null);
  const btnToggleSidebarRef = useRef<HTMLButtonElement | null>(null);
  const btnMoDrawerRef = useRef<HTMLButtonElement | null>(null);
  const btnDongDrawerRef = useRef<HTMLButtonElement | null>(null);

  // Desktop Split-View 100% GPU compositor (không đẩy cạnh phải ra ngoài màn hình & không giật ở cuối nhịp):
  // - `margin-left` chốt đúng 1 lần tại t=0 để cạnh phải (toolbar/bảng/3D) luôn ghim gọn trong viewport.
  // - `.mac-main-clip` trượt bo góc bằng `clip-path` đồng nhịp với Sidebar trên GPU, còn `.mac-main-canvas` bám đà nhẹ ±14px có thể ngắt tức thì.
  useLayoutEffect(() => {
    const mainEl = mainCanvasRef.current;
    if (!mainEl) return;

    if (prevSidebarThuGonRef.current === null) {
      prevSidebarThuGonRef.current = sidebarThuGon;
      return;
    }

    if (prevSidebarThuGonRef.current === sidebarThuGon) return;
    prevSidebarThuGonRef.current = sidebarThuGon;

    const sidebarOpen = !sidebarThuGon;
    const isDesktop = typeof window !== 'undefined' && window.innerWidth >= 1024;
    const isReduced =
      typeof window !== 'undefined' &&
      (document.documentElement.getAttribute('data-ui-level') === '0' ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches);

    if (!isDesktop || isReduced || typeof mainEl.animate !== 'function') {
      mainSlideAnimRef.current?.cancel();
      mainSlideAnimRef.current = null;
      return;
    }

    const readLiveX = () => {
      const tr = window.getComputedStyle(mainEl).transform;
      if (!tr || tr === 'none') return 0;
      try {
        return new DOMMatrixReadOnly(tr).m41;
      } catch {
        return 0;
      }
    };

    const liveX = readLiveX();
    mainSlideAnimRef.current?.cancel();
    mainSlideAnimRef.current = null;

    const rootStyles = window.getComputedStyle(document.documentElement);
    const readMs = (token: string, fallback: number) => {
      const raw = rootStyles.getPropertyValue(token).trim();
      const val = Number.parseFloat(raw);
      return Number.isFinite(val) && val > 0
        ? raw.endsWith('s') && !raw.endsWith('ms')
          ? val * 1000
          : val
        : fallback;
    };

    const NUDGE = 14;
    const startX = Math.max(-20, Math.min(20, liveX + (sidebarOpen ? -NUDGE : NUDGE)));
    const duration = sidebarOpen
      ? readMs('--duration-sidebar-open', 300)
      : readMs('--duration-sidebar-close', 250);
    const easing =
      rootStyles
        .getPropertyValue(sidebarOpen ? '--ease-telegram-sidebar' : '--ease-telegram-out')
        .trim() || 'cubic-bezier(0.22, 1, 0.36, 1)';

    const anim = mainEl.animate(
      [
        { transform: `translate3d(${startX.toFixed(2)}px, 0, 0)` },
        { transform: 'translate3d(0px, 0, 0)' },
      ],
      { duration, easing },
    );
    mainSlideAnimRef.current = anim;

    void anim.finished
      .then(() => {
        if (mainSlideAnimRef.current === anim) {
          mainSlideAnimRef.current = null;
        }
      })
      .catch(() => {
        // Đã bị ngắt bởi thao tác mở/đóng tiếp theo — giữ nguyên trạng thái mới
      });
  }, [sidebarThuGon]);

  const donSachChuyenTrang = useCallback(() => {
    if (routeRafRef.current !== null) {
      cancelAnimationFrame(routeRafRef.current);
      routeRafRef.current = null;
    }
    outgoingAnimRef.current?.cancel();
    outgoingAnimRef.current = null;
    for (const item of routeAnimsRef.current) {
      item.anim.cancel();
      item.el.style.opacity = '';
      item.el.style.transform = '';
    }
    routeAnimsRef.current = [];
    for (const el of pendingBandElsRef.current) {
      el.style.opacity = '';
      el.style.transform = '';
    }
    pendingBandElsRef.current = [];
    const contentEl = routeContentRef.current;
    if (contentEl) {
      contentEl.style.opacity = '';
      contentEl.style.transform = '';
    }
  }, []);

  useEffect(() => {
    return () => {
      mainSlideAnimRef.current?.cancel();
      mainSlideAnimRef.current = null;
      if (pendingTimerRef.current) {
        clearTimeout(pendingTimerRef.current);
        pendingTimerRef.current = null;
      }
      donSachChuyenTrang();
    };
  }, [donSachChuyenTrang]);

  const coQuyen = useCallback(
    (q?: string) => (!q ? true : nguoiDung.quyen.includes(q)),
    [nguoiDung.quyen],
  );

  // Làm ấm đồng thời mã route Next.js và dữ liệu TanStack Query theo quyền trước khi người dùng bấm
  const lamAmMenu = useCallback(
    (href: string) => {
      if (!href || href === pathname) return;
      router.prefetch(href);
      prefetchDuLieuMenu(queryClient, href, coQuyen);
    },
    [coQuyen, pathname, queryClient, router],
  );

  // Phản hồi tức thì 0ms kiểu Telegram khi bấm menu: làm ấm dữ liệu + viên thuốc Sidebar trượt ngay + trang cũ dịu nhẹ nhường chỗ
  const batDauChuyenMenu = useCallback(
    (targetHref: string) => {
      xoaHuongDieuHuongRoute();
      if (!targetHref || targetHref === pathname) return;

      prefetchDuLieuMenu(queryClient, targetHref, coQuyen);
      setPendingMenu({ fromPath: pathname, targetHref });
      if (pendingTimerRef.current) clearTimeout(pendingTimerRef.current);
      pendingTimerRef.current = setTimeout(() => {
        pendingTimerRef.current = null;
        setPendingMenu(null);
        outgoingAnimRef.current?.cancel();
        outgoingAnimRef.current = null;
      }, 1800);

      const contentEl = routeContentRef.current;
      if (!contentEl || typeof contentEl.animate !== 'function') return;
      const isReduced =
        document.documentElement.getAttribute('data-ui-level') === '0' ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (isReduced || routeRafRef.current !== null) return;

      const styles = window.getComputedStyle(document.documentElement);
      const exitDuration = docMsCss(styles, '--duration-route-exit', 85);
      const easeOut =
        styles.getPropertyValue('--ease-out').trim() || 'cubic-bezier(0.23, 1, 0.32, 1)';

      // Giữ nguyên tọa độ trang cũ (0 dịch chuyển lệch vị trí), chỉ dịu nhẹ opacity khi chờ route đổi
      outgoingAnimRef.current?.cancel();
      const exitAnim = contentEl.animate([{ opacity: 1 }, { opacity: 0.88 }], {
        duration: exitDuration,
        easing: easeOut,
        fill: 'forwards',
      });
      outgoingAnimRef.current = exitAnim;
    },
    [coQuyen, pathname, queryClient],
  );

  const xuLyToggleSidebar = useCallback(
    (tuPhimTat = false) => {
      const dangAn = useGiaoDienStore.getState().sidebarThuGon;
      const seAn = !dangAn;
      if (tuPhimTat && typeof document !== 'undefined') {
        document.documentElement.dataset.sidebarInstant = 'true';
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            delete document.documentElement.dataset.sidebarInstant;
          });
        });
      }
      if (seAn) {
        setMoMenuTaiKhoanDesktop(false);
        const focusTrongSidebar =
          typeof document !== 'undefined' &&
          asideDesktopRef.current?.contains(document.activeElement);
        if (focusTrongSidebar) {
          requestAnimationFrame(() => {
            btnToggleSidebarRef.current?.focus({ preventScroll: true });
          });
        }
      }
      toggleSidebar();
    },
    [toggleSidebar],
  );

  function moMobileDrawer() {
    if (closeDrawerTimer.current) clearTimeout(closeDrawerTimer.current);
    setMobileDrawerMounted(true);
    setMobileDrawerState('open');
    requestAnimationFrame(() => {
      btnDongDrawerRef.current?.focus({ preventScroll: true });
    });
  }

  const dongMobileDrawer = useCallback(() => {
    setMoMenuTaiKhoanMobile(false);
    setXemGiaoDienMobile(false);
    setMobileDrawerState('closing');
    if (closeDrawerTimer.current) clearTimeout(closeDrawerTimer.current);
    const isLevel0 =
      typeof document !== 'undefined' && document.documentElement.dataset.uiLevel === '0';
    const isReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const delayMs = isLevel0 ? 125 : isReduced ? 155 : 245;
    closeDrawerTimer.current = setTimeout(() => {
      setMobileDrawerMounted(false);
      btnMoDrawerRef.current?.focus({ preventScroll: true });
    }, delayMs);
  }, []);

  useEffect(() => {
    return () => {
      if (closeDrawerTimer.current) clearTimeout(closeDrawerTimer.current);
    };
  }, []);

  useEffect(() => {
    if (!mobileDrawerMounted) return;
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') dongMobileDrawer();
    };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [mobileDrawerMounted, dongMobileDrawer]);

  const laCheDoHienKhoa =
    nguoiDung.cheDoHienThiKhongCoQuyen === CHE_DO_HIEN_THI_KHONG_CO_QUYEN.HIEN_KHOA;
  const trangMacDinh = timTrangMacDinhChoPhep(nguoiDung);

  const moThongBaoKhoa = useCallback(
    (quyenCan: string | string[], tenChucNang: string, duongDanTrang?: string) => {
      const list = Array.isArray(quyenCan) ? quyenCan : [quyenCan];
      phatSuKienTuChoiQuyen(
        taoThongTinTuChoiTuClient({
          quyenYeuCau: list,
          tenChucNang,
          duongDanTrang,
          nguoiDung,
        }),
      );
    },
    [nguoiDung],
  );

  const nhomHienThi = NHOM_MENU.map((n) => ({
    ...n,
    muc: n.muc.filter((m) => laCheDoHienKhoa || coQuyen(m.quyen)),
  })).filter((n) => n.muc.length > 0);

  const breadcrumbs =
    BREADCRUMB_MAP.find(([prefix]) => pathname.startsWith(prefix))?.[1] ?? ['Phòng CNTT'];
  const tieuDeTrang = breadcrumbs[breadcrumbs.length - 1] ?? 'Phòng CNTT';
  const phuDeTrang =
    breadcrumbs.length === 1 && tieuDeTrang === 'Phòng CNTT'
      ? null
      : ['Phòng CNTT', ...breadcrumbs.slice(0, -1)].join(' / ');
  const breadcrumbKey = `${tieuDeTrang}|${phuDeTrang ?? ''}`;

  const [titleNav, setTitleNav] = useState<{
    lastPathname: string;
    current: BreadcrumbSnapshot;
    dir: KieuChuyenRoute | 'none';
    exiting: { id: number; snapshot: BreadcrumbSnapshot; dir: KieuChuyenRoute } | null;
    seq: number;
  }>(() => ({
    lastPathname: pathname,
    current: { key: breadcrumbKey, tieuDe: tieuDeTrang, phuDe: phuDeTrang },
    dir: 'none',
    exiting: null,
    seq: 0,
  }));

  if (pathname !== titleNav.lastPathname || breadcrumbKey !== titleNav.current.key) {
    const titleChanged = breadcrumbKey !== titleNav.current.key;
    const nextSnapshot: BreadcrumbSnapshot = {
      key: breadcrumbKey,
      tieuDe: tieuDeTrang,
      phuDe: phuDeTrang,
    };
    if (titleChanged) {
      const nextDir = duDoanHuongChuyenRoute(titleNav.lastPathname, pathname);
      const nextSeq = titleNav.seq + 1;
      setTitleNav({
        lastPathname: pathname,
        current: nextSnapshot,
        dir: nextDir,
        exiting: {
          id: nextSeq,
          snapshot: titleNav.current,
          dir: nextDir,
        },
        seq: nextSeq,
      });
    } else {
      setTitleNav({
        ...titleNav,
        lastPathname: pathname,
      });
    }
  }

  const exitingTitleId = titleNav.exiting?.id ?? null;
  useEffect(() => {
    if (exitingTitleId === null) return;
    const isLevel0 = document.documentElement.dataset.uiLevel === '0';
    const timer = window.setTimeout(() => {
      setTitleNav((prev) =>
        prev.exiting?.id === exitingTitleId ? { ...prev, exiting: null } : prev,
      );
    }, isLevel0 ? 0 : 220);
    return () => window.clearTimeout(timer);
  }, [exitingTitleId]);

  const activeTitleSeq = titleNav.dir !== 'none' ? titleNav.seq : null;
  useEffect(() => {
    if (activeTitleSeq === null) return;
    const isLevel0 = document.documentElement.dataset.uiLevel === '0';
    const timer = window.setTimeout(() => {
      setTitleNav((prev) =>
        prev.seq === activeTitleSeq && prev.dir !== 'none' ? { ...prev, dir: 'none' } : prev,
      );
    }, isLevel0 ? 0 : 280);
    return () => window.clearTimeout(timer);
  }, [activeTitleSeq]);

  useEffect(() => {
    const BANG_CHUYEN_NHANH: Record<string, { href: string; quyen?: string }> = {
      t: { href: '/tong-quan', quyen: MA_QUYEN.TONG_QUAN_XEM },
      m: { href: '/may-tinh', quyen: MA_QUYEN.MAY_TINH_XEM },
      c: { href: '/thiet-bi-cntt', quyen: MA_QUYEN.THIET_BI_CNTT_XEM },
      a: { href: '/tai-san', quyen: MA_QUYEN.TAI_SAN_XEM },
      k: { href: '/khoa-phong', quyen: MA_QUYEN.KHOA_PHONG_XEM },
      v: { href: '/vi-tri', quyen: MA_QUYEN.KHOA_PHONG_XEM },
      n: { href: '/nhom-tai-san', quyen: MA_QUYEN.TAI_SAN_XEM },
      h: { href: '/ho-so' },
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const phim = e.key.toLowerCase();

      // Ctrl+K (Windows/Linux) / ⌘K (macOS): Mở / đóng Tìm kiếm nhanh — bắt ở capture + e.code để không bị trình duyệt / IME chặn
      if (
        (e.ctrlKey || e.metaKey) &&
        !e.altKey &&
        !e.shiftKey &&
        (phim === 'k' || e.code === 'KeyK')
      ) {
        e.preventDefault();
        e.stopPropagation();
        huyChoPhimG();
        setMoBangPhimTat(false);
        setChiSoLenhChon(0);
        setCommandMo((prev) => !prev);
        return;
      }

      // Ctrl+B (Windows/Linux) / ⌘B (macOS): Ẩn / hiện thanh điều hướng trên Desktop
      if (
        (e.ctrlKey || e.metaKey) &&
        !e.altKey &&
        !e.shiftKey &&
        (phim === 'b' || e.code === 'KeyB') &&
        window.innerWidth >= 1024
      ) {
        if (e.target instanceof HTMLElement && e.target.isContentEditable) return;
        e.preventDefault();
        e.stopPropagation();
        huyChoPhimG();
        xuLyToggleSidebar(true);
        return;
      }

      if (laPhimTatBiChan(e)) return;

      // Esc: hủy chuỗi G hoặc rời khỏi ô nhập liệu độc lập ngoài hộp thoại/popover
      if (e.key === 'Escape') {
        if (choPhimGRef.current) {
          e.preventDefault();
          huyChoPhimG();
          return;
        }
        if (
          e.target instanceof HTMLElement &&
          dangNhapLieu(e.target) &&
          !e.target.closest('[data-phim-tat-tim-kiem="true"]') &&
          !e.target.closest('[role="dialog"], [role="alertdialog"], [data-radix-popper-content-wrapper]')
        ) {
          e.preventDefault();
          e.target.blur();
        }
        return;
      }

      // Các phím tắt không có tổ hợp Ctrl / Meta / Alt
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (dangNhapLieu(e.target)) return;

      // Dấu ? mở / đóng Bảng phím tắt
      if (e.key === '?') {
        if (moBangPhimTat) {
          e.preventDefault();
          setMoBangPhimTat(false);
          return;
        }
        if (!coOverlayDangMo()) {
          e.preventDefault();
          huyChoPhimG();
          setMoBangPhimTat(true);
        }
        return;
      }

      if (coOverlayDangMo()) {
        if (choPhimGRef.current) huyChoPhimG();
        return;
      }

      // Xử lý phím thứ 2 của chuỗi điều hướng G + <phím>
      if (choPhimGRef.current) {
        const dich = BANG_CHUYEN_NHANH[phim];
        huyChoPhimG();
        if (dich) {
          if (coQuyen(dich.quyen)) {
            e.preventDefault();
            batDauChuyenMenu(dich.href);
            router.push(dich.href);
          } else if (laCheDoHienKhoa && dich.quyen) {
            e.preventDefault();
            moThongBaoKhoa(dich.quyen, `Điều hướng nhanh tới ${dich.href}`, dich.href);
          }
        }
        return;
      }

      // Phím /: nhảy nhanh vào ô tìm kiếm của trang hiện tại, hoặc mở Spotlight
      if (e.key === '/' && !e.shiftKey) {
        e.preventDefault();
        if (!timVaFocusOTimKiem()) {
          setChiSoLenhChon(0);
          setCommandMo(true);
        }
        return;
      }

      // Phím G: kích hoạt chuỗi điều hướng nhanh sang trang khác
      if (phim === 'g' && !e.shiftKey) {
        e.preventDefault();
        batChoPhimG();
      }
    };

    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [
    batChoPhimG,
    batDauChuyenMenu,
    coQuyen,
    huyChoPhimG,
    laCheDoHienKhoa,
    moBangPhimTat,
    moThongBaoKhoa,
    router,
    xuLyToggleSidebar,
  ]);

  // Đồng bộ màu nền Sidebar Active (#E6E6E6) / Inactive (#F3F3F3) theo trạng thái focus của cửa sổ
  useEffect(() => {
    const capNhatTrangThaiCuaSo = (dangHoatDong: boolean) => {
      if (dangHoatDong) {
        delete document.documentElement.dataset.windowInactive;
      } else {
        document.documentElement.dataset.windowInactive = 'true';
      }
    };

    capNhatTrangThaiCuaSo(document.hasFocus());
    const onFocus = () => capNhatTrangThaiCuaSo(true);
    const onBlur = () => capNhatTrangThaiCuaSo(false);

    window.addEventListener('focus', onFocus);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('focus', onFocus);
      window.removeEventListener('blur', onBlur);
      delete document.documentElement.dataset.windowInactive;
    };
  }, []);

  const [moXacNhanDangXuat, setMoXacNhanDangXuat] = useState(false);
  const [dangDangXuat, setDangDangXuat] = useState(false);
  const dangDangXuatRef = useRef(false);
  const dangMoHopThoaiTuMenuRef = useRef(false);

  async function xuLyDangXuat() {
    if (dangDangXuatRef.current) return;
    dangDangXuatRef.current = true;
    setDangDangXuat(true);
    toast.info('Đang đăng xuất...');
    try {
      await goiApi('/xac-thuc/dang-xuat', { method: 'POST' });
    } catch {
      // Bo qua loi mang khi xoa phien cuc bo
    } finally {
      queryClient.clear();
      router.replace('/dang-nhap');
    }
  }

  function timNhanhMayTinh() {
    const q = tuKhoaLenh.trim();
    setCommandMo(false);
    setTuKhoaLenh('');
    if (q) {
      router.push(`/may-tinh?timKiem=${encodeURIComponent(q)}`);
    } else {
      router.push('/may-tinh');
    }
  }

  const tatCaMucChoPhep = nhomHienThi.flatMap((g) => g.muc);
  const tuKhoaChuan = boDauTimNhanh(tuKhoaLenh.trim());
  const khopTuKhoa = (vanBan: string) =>
    !tuKhoaChuan || boDauTimNhanh(vanBan).includes(tuKhoaChuan);

  const danhSachLenh: Array<{
    id: string;
    nhom: string;
    nhan: string;
    icon: ComponentType<MacIconProps>;
    phimGoiY?: string;
    onSelect: () => void;
  }> = [
    ...(tuKhoaLenh.trim() && coQuyen(MA_QUYEN.MAY_TINH_XEM)
      ? [
          {
            id: 'tim-may-tinh',
            nhom: 'Gợi ý',
            nhan: `Tìm máy tính "${tuKhoaLenh.trim()}"`,
            icon: Search,
            phimGoiY: '↵',
            onSelect: timNhanhMayTinh,
          },
        ]
      : []),
    ...nhomHienThi.flatMap((group) =>
      group.muc
        .filter((m) => khopTuKhoa(`${m.nhan} ${group.nhom}`))
        .map((m) => {
          const biKhoa = !coQuyen(m.quyen);
          return {
            id: m.href,
            nhom: group.nhom === 'Chung' ? 'Gợi ý' : group.nhom,
            nhan: m.nhan,
            icon: biKhoa ? Lock : m.icon,
            phimGoiY: biKhoa ? 'Khóa' : PHIM_GOI_Y_THEO_HREF[m.href],
            onSelect: () => {
              setCommandMo(false);
              setTuKhoaLenh('');
              if (biKhoa && m.quyen) {
                moThongBaoKhoa(m.quyen, `Truy cập trang ${m.nhan}`, m.href);
                return;
              }
              batDauChuyenMenu(m.href);
              router.push(m.href);
            },
          };
        }),
    ),
    ...(khopTuKhoa('Thêm máy tính mới tạo mới')
      ? coQuyen(MA_QUYEN.TAI_SAN_THEM) && coQuyen(MA_QUYEN.MAY_TINH_XEM)
        ? [
            {
              id: 'them-may-tinh-nhanh',
              nhom: 'Tiện ích',
              nhan: 'Thêm máy tính mới',
              icon: Plus,
              onSelect: () => {
                setCommandMo(false);
                setTuKhoaLenh('');
                router.push('/may-tinh?taoMoi=1');
              },
            },
          ]
        : laCheDoHienKhoa
          ? [
              {
                id: 'them-may-tinh-nhanh',
                nhom: 'Tiện ích',
                nhan: 'Thêm máy tính mới',
                icon: Lock,
                phimGoiY: 'Khóa',
                onSelect: () => {
                  setCommandMo(false);
                  setTuKhoaLenh('');
                  moThongBaoKhoa(
                    [MA_QUYEN.TAI_SAN_THEM, MA_QUYEN.MAY_TINH_XEM],
                    'Thêm mới máy tính',
                    '/may-tinh?taoMoi=1',
                  );
                },
              },
            ]
          : []
      : []),
    ...(khopTuKhoa('Phím tắt bàn phím shortcut')
      ? [
          {
            id: 'mo-bang-phim-tat',
            nhom: 'Tiện ích',
            nhan: 'Bảng phím tắt bàn phím',
            icon: Keyboard,
            phimGoiY: '?',
            onSelect: () => {
              setCommandMo(false);
              setTuKhoaLenh('');
              setMoBangPhimTat(true);
            },
          },
        ]
      : []),
  ];
  const chiSoLenhHopLe =
    danhSachLenh.length > 0 ? Math.min(chiSoLenhChon, danhSachLenh.length - 1) : 0;

  useEffect(() => {
    if (!commandMo) return;
    const list = cmdListRef.current;
    const el = cmdItemRefs.current[chiSoLenhHopLe];
    if (!list || !el) return;
    const top = el.offsetTop;
    const bottom = top + el.offsetHeight;
    if (top < list.scrollTop + 6) {
      list.scrollTop = Math.max(0, top - 6);
    } else if (bottom > list.scrollTop + list.clientHeight - 6) {
      list.scrollTop = bottom - list.clientHeight + 6;
    }
  }, [commandMo, chiSoLenhHopLe]);

  const realActiveHref =
    tatCaMucChoPhep.find(
      (muc) =>
        pathname === muc.href ||
        (muc.href !== '/tong-quan' && pathname.startsWith(`${muc.href}/`)),
    )?.href ?? '';
  const activePendingHref =
    pendingMenu && pendingMenu.fromPath === pathname ? pendingMenu.targetHref : null;
  const activeHref = activePendingHref ?? realActiveHref;

  // Chuyển cảnh phân tầng đa dải 100% GPU WAAPI (khóa rAF sau vẽ, chống trùng nhịp reveal, 0 phá sticky)
  useLayoutEffect(() => {
    const prevPath = prevPathnameRef.current;
    prevPathnameRef.current = pathname;

    if (pendingTimerRef.current) {
      clearTimeout(pendingTimerRef.current);
      pendingTimerRef.current = null;
    }

    if (prevPath === null) {
      xoaHuongDieuHuongRoute();
      return;
    }
    if (prevPath === pathname) return;

    const kieu = xacDinhHuongChuyenRoute(prevPath, pathname);

    if (mainCanvasRef.current && mainCanvasRef.current.scrollTop !== 0) {
      mainCanvasRef.current.scrollTop = 0;
    }
    if (typeof window !== 'undefined' && window.scrollY !== 0) {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }

    donSachChuyenTrang();

    const contentEl = routeContentRef.current;
    if (!contentEl || typeof contentEl.animate !== 'function') return;

    const isReduced =
      document.documentElement.getAttribute('data-ui-level') === '0' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const styles = window.getComputedStyle(document.documentElement);
    const durationRoute = docMsCss(styles, '--duration-route-nav', 280);
    const durationReduced = docMsCss(styles, '--duration-reduced-in', 140);
    const offsetY = docSoCss(styles, '--motion-route-offset-y', 12);
    const offsetX = docSoCss(styles, '--motion-route-offset-x', 26);
    const staggerMs = docMsCss(styles, '--motion-route-stagger', 22);
    const easeTelegram =
      styles.getPropertyValue('--ease-telegram-tab').trim() || 'cubic-bezier(0.22, 1, 0.36, 1)';
    const easeOut =
      styles.getPropertyValue('--ease-out').trim() || 'cubic-bezier(0.23, 1, 0.32, 1)';

    const laChuyenDoc = kieu === 'menu-down' || kieu === 'menu-up' || kieu === 'menu-fade';
    const targets = !isReduced && laChuyenDoc ? layCacTangXuatHien(contentEl) : [contentEl];

    // Sóng phân tầng đa dải mướt kiểu Telegram với scale(1) tuyệt đối (0px co mép bảng, 0 tràn cuộn <main>, 0 nhịp lặp)
    contentEl.dataset.routeMotion = kieu;
    contentEl.dataset.routeBands = String(targets.length);
    danhDauDaDanDungRoute(targets);

    const taoStartTransform = (bandIndex: number, tongBand: number) => {
      if (kieu === 'drill-forward') return `translate3d(${offsetX}px, 0, 0)`;
      if (kieu === 'drill-back') return `translate3d(-${offsetX}px, 0, 0)`;
      const dau = kieu === 'menu-up' ? -1 : 1;
      const tyLeOffset =
        kieu === 'menu-fade'
          ? 0.65
          : tongBand > 1
            ? bandIndex === 0
              ? 0.67
              : bandIndex === 1
                ? 0.84
                : 1
            : 1;
      const dy = Math.round(offsetY * tyLeOffset) * dau;
      return `translate3d(0, ${dy}px, 0)`;
    };

    // Khóa các dải ở điểm bắt đầu đúng 1 nhịp rAF để trình duyệt vẽ xong bảng/canvas nặng trước khi chạy đồng hồ WAAPI
    pendingBandElsRef.current = targets;
    targets.forEach((el, idx) => {
      el.style.opacity = '0';
      el.style.transform = isReduced ? '' : taoStartTransform(idx, targets.length);
    });

    routeRafRef.current = requestAnimationFrame(() => {
      routeRafRef.current = null;
      const activeList: Array<{ el: HTMLElement; anim: Animation }> = [];

      targets.forEach((el, idx) => {
        el.style.opacity = '';
        el.style.transform = '';
        const bandDelay = !isReduced && targets.length > 1 ? Math.min(idx, 3) * staggerMs : 0;
        const startTr = taoStartTransform(idx, targets.length);
        const anim = el.animate(
          isReduced
            ? [{ opacity: 0 }, { opacity: 1 }]
            : [
                { opacity: 0, transform: startTr, offset: 0 },
                { opacity: 1, offset: 0.48 },
                { opacity: 1, transform: 'translate3d(0, 0, 0)', offset: 1 },
              ],
          {
            duration: isReduced ? durationReduced : durationRoute,
            delay: bandDelay,
            easing: isReduced ? easeOut : easeTelegram,
            fill: bandDelay > 0 ? 'backwards' : 'none',
          },
        );
        activeList.push({ el, anim });
        void anim.finished
          .then(() => {
            routeAnimsRef.current = routeAnimsRef.current.filter((item) => item.anim !== anim);
          })
          .catch(() => {
            // Đã bị ngắt bởi lượt chuyển menu tiếp theo
          });
      });

      routeAnimsRef.current = activeList;
      pendingBandElsRef.current = [];
    });
  }, [pathname, donSachChuyenTrang]);

  // Trượt viên thuốc Sidebar Desktop mượt đúng 270ms (không bị ResizeObserver giết transition ở frame 1)
  useLayoutEffect(() => {
    activeHrefRef.current = activeHref;
    if (sidebarThuGon) return;
    const nav = navDesktopRef.current;
    const pill = pillDesktopRef.current;
    const activeLink = activeHref ? linkDesktopRefs.current[activeHref] : null;
    if (!nav || !pill || !activeLink) {
      if (pill) pill.style.opacity = '0';
      pillVisibleRef.current = false;
      return;
    }

    const tucThoi = nav.dataset.sliding !== 'true' || !pillVisibleRef.current;
    if (tucThoi) {
      pill.style.transition = 'none';
      pill.style.transform = `translate3d(0, ${activeLink.offsetTop}px, 0)`;
      void pill.offsetHeight;
      pill.style.transition = '';
    } else {
      pill.style.transform = `translate3d(0, ${activeLink.offsetTop}px, 0)`;
    }
    pill.style.opacity = '1';
    pillVisibleRef.current = true;
    nav.dataset.sliding = 'true';
  }, [activeHref, sidebarThuGon]);

  // Chỉ cập nhật lại tọa độ viên thuốc khi khung nav thực sự đổi kích thước (bỏ qua callback khởi tạo)
  useEffect(() => {
    const nav = navDesktopRef.current;
    if (!nav || typeof ResizeObserver === 'undefined') return;
    let lastW = nav.clientWidth;
    let lastH = nav.clientHeight;
    const ro = new ResizeObserver(() => {
      const nextW = nav.clientWidth;
      const nextH = nav.clientHeight;
      if (nextW === lastW && nextH === lastH) return;
      lastW = nextW;
      lastH = nextH;
      const pill = pillDesktopRef.current;
      const href = activeHrefRef.current;
      const target = href ? linkDesktopRefs.current[href] : null;
      if (!pill || !target || !pillVisibleRef.current) return;
      pill.style.transition = 'none';
      pill.style.transform = `translate3d(0, ${target.offsetTop}px, 0)`;
      void pill.offsetHeight;
      pill.style.transition = '';
    });
    ro.observe(nav);
    return () => ro.disconnect();
  }, []);

  const noiDungSidebar = (laDesktop: boolean) => (
    <div className="flex h-full flex-col">
      {/* Mobile Drawer có hàng tiêu đề + nút đóng; Desktop dùng chung Top Bar full-width phía trên */}
      {!laDesktop ? (
        <div className="flex h-12 shrink-0 items-center justify-between gap-2 px-3">
          <Link
            href={trangMacDinh}
            onClick={dongMobileDrawer}
            className="flex min-w-0 items-center gap-2 rounded-full py-1 pl-0.5 pr-2 focus-visible:outline-2"
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center">
              <LogoQltsbv size="sm" />
            </span>
            <span className="truncate text-[15px] font-bold leading-snug tracking-tight text-[var(--text-primary)]">
              Phòng CNTT
            </span>
          </Link>
          <button
            ref={btnDongDrawerRef}
            type="button"
            onClick={dongMobileDrawer}
            aria-label="Đóng menu"
            className="mac-close-btn -mr-1.5"
          >
            <X aria-hidden="true" />
          </button>
        </div>
      ) : null}

      {/* Danh sách điều hướng chuẩn Split View macOS 27 — mục chọn dạng viên thuốc rounded-full */}
      <nav
        ref={laDesktop ? navDesktopRef : undefined}
        aria-label="Điều hướng chính"
        className="mac-scroll-clean relative flex-1 overflow-y-auto overscroll-contain px-2.5 pt-1 pb-2 space-y-3"
      >
        {laDesktop ? (
          <span
            ref={pillDesktopRef}
            aria-hidden="true"
            style={{ opacity: 0 }}
            className="mac-sliding-thumb pointer-events-none absolute left-2.5 right-2.5 top-0 h-9 rounded-full bg-[var(--sidebar-item-active)] shadow-[var(--shadow-sidebar-active)] transition-[transform,opacity] duration-[var(--duration-route-nav)] ease-[var(--ease-spring-popover)] motion-reduce:transition-none"
          />
        ) : null}
        {nhomHienThi.map((nhom) => (
          <div key={nhom.nhom}>
            <div className="flex h-6 items-center px-3">
              <p className="truncate text-xs font-semibold leading-snug text-[var(--text-primary)]">
                {nhom.nhom}
              </p>
            </div>
            <ul className="space-y-0.5">
              {nhom.muc.map((muc) => {
                const Icon = muc.icon;
                const biKhoa = !coQuyen(muc.quyen);
                const active = !biKhoa && muc.href === activeHref;
                if (biKhoa) {
                  return (
                    <li key={muc.href}>
                      <button
                        type="button"
                        onClick={() => {
                          if (!laDesktop) dongMobileDrawer();
                          if (muc.quyen) {
                            moThongBaoKhoa(muc.quyen, `Truy cập màn hình ${muc.nhan}`, muc.href);
                          }
                        }}
                        title={muc.quyen ? `Chưa được cấp quyền ${muc.quyen}` : 'Chưa được cấp quyền'}
                        aria-label={`${muc.nhan} (Chưa được cấp quyền)`}
                        className="relative z-10 flex h-11 lg:h-9 w-full items-center gap-2.5 rounded-full px-3 text-[13.5px] font-medium text-[var(--text-primary)] opacity-80 transition-[background-color,opacity] duration-[var(--duration-fast)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--sidebar-item-hover)] [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-100 cursor-pointer"
                      >
                        <Icon className="h-[17px] w-[17px] shrink-0" aria-hidden="true" />
                        <span className="flex min-w-0 flex-1 items-center justify-between gap-2">
                          <span className="truncate">{muc.nhan}</span>
                          <Lock className="h-3.5 w-3.5 shrink-0 opacity-80" aria-hidden="true" />
                        </span>
                      </button>
                    </li>
                  );
                }
                return (
                  <li key={muc.href}>
                    <Link
                      ref={
                        laDesktop
                          ? (el) => {
                              linkDesktopRefs.current[muc.href] = el;
                            }
                          : undefined
                      }
                      href={muc.href}
                      onMouseEnter={laDesktop ? () => lamAmMenu(muc.href) : undefined}
                      onFocus={laDesktop ? () => lamAmMenu(muc.href) : undefined}
                      onClick={() => {
                        batDauChuyenMenu(muc.href);
                        if (!laDesktop) dongMobileDrawer();
                      }}
                      aria-current={active ? 'page' : undefined}
                      className={cn(
                        'mac-btn-glass-press relative z-10 flex h-11 lg:h-9 items-center gap-2.5 rounded-full px-3 text-[13.5px] font-medium transition-[background-color,transform] duration-[var(--duration-fast)] ease-[var(--ease-apple)]',
                        active
                          ? cn(
                              'text-[var(--text-primary)] font-semibold',
                              laDesktop
                                ? 'bg-[var(--sidebar-item-active)] shadow-[var(--shadow-sidebar-active)] [[data-sliding="true"]_&]:bg-transparent [[data-sliding="true"]_&]:shadow-none'
                                : 'bg-[var(--sidebar-item-active)] shadow-[var(--shadow-sidebar-active)]',
                            )
                          : 'text-[var(--text-primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--sidebar-item-hover)]',
                      )}
                    >
                      <Icon
                        filled={active}
                        className="h-[17px] w-[17px] shrink-0"
                        aria-hidden="true"
                      />
                      <span className="truncate">{muc.nhan}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Khối tài khoản ở đáy sidebar — không đường kẻ, căn trục quang học 30px */}
      <div className="shrink-0 p-2.5">
        <DropdownMenu
          open={laDesktop ? moMenuTaiKhoanDesktop : moMenuTaiKhoanMobile}
          onOpenChange={(open) => {
            if (open) dangMoHopThoaiTuMenuRef.current = false;
            if (laDesktop) {
              setMoMenuTaiKhoanDesktop(open);
            } else {
              if (!open) setXemGiaoDienMobile(false);
              setMoMenuTaiKhoanMobile(open);
            }
          }}
        >
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              aria-label={`Tài khoản ${nguoiDung.hoTen}`}
              className="mac-btn-glass-press flex w-full items-center gap-2.5 rounded-full px-2 py-1.5 text-left text-[var(--text-primary)] transition-[background-color,transform] duration-[var(--duration-fast)] ease-[var(--ease-apple)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--sidebar-item-hover)] data-[state=open]:bg-[var(--sidebar-item-active)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] cursor-pointer"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--primary-solid)] text-xs font-semibold text-[var(--text-on-primary)]">
                {layChuCaiDau(nguoiDung.hoTen)}
              </span>
              <span className="flex min-w-0 flex-1 items-center gap-2 pr-1">
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13px] font-semibold leading-snug text-[var(--text-primary)]">
                    {nguoiDung.hoTen}
                  </span>
                  <span className="block truncate text-xs leading-snug text-[var(--text-primary)]">
                    @{nguoiDung.tenDangNhap}
                  </span>
                </span>
                <MoreHorizontal
                  className="h-4 w-4 shrink-0 text-[var(--text-primary)]"
                  aria-hidden="true"
                />
              </span>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            side="top"
            align="start"
            sideOffset={8}
            className={cn(
              'z-[60]',
              !laDesktop && xemGiaoDienMobile
                ? 'w-[288px] max-w-[calc(100vw-24px)]'
                : 'w-[240px] max-w-[calc(100vw-24px)]',
            )}
            onCloseAutoFocus={(e) => {
              if (dangMoHopThoaiTuMenuRef.current) {
                e.preventDefault();
                dangMoHopThoaiTuMenuRef.current = false;
              }
            }}
          >
            {!laDesktop && xemGiaoDienMobile ? (
              <>
                <DropdownMenuItem
                  onSelect={(e) => {
                    e.preventDefault();
                    setXemGiaoDienMobile(false);
                  }}
                  className="mb-1 min-h-[44px] bg-[var(--bg-control)] font-semibold"
                >
                  <ArrowLeft className="h-4 w-4 shrink-0 text-[var(--text-primary)]" />
                  <span>Giao diện</span>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onSelect={(e) => {
                    e.preventDefault();
                    setTheme(laCheDoToi ? 'light' : 'dark');
                  }}
                  aria-label={`Chế độ tối: ${laCheDoToi ? 'Đang bật' : 'Đang tắt'}`}
                  className="min-h-[44px] justify-between gap-3"
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <Moon className="h-4 w-4 shrink-0 text-[var(--text-primary)]" />
                    <span className="truncate">Chế độ tối</span>
                  </span>
                  <MacSwitchVisual checked={laCheDoToi} />
                </DropdownMenuItem>
                <DropdownMenuItem
                  onSelect={(e) => {
                    e.preventDefault();
                    xoayVongMucHieuUng();
                  }}
                  title={thongTinMucHieuUng.moTa}
                  aria-label={`Hiệu ứng giao diện: ${thongTinMucHieuUng.ten}. ${thongTinMucHieuUng.moTa}`}
                  className="min-h-[44px] justify-between gap-3 py-2"
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <MotionComet className="h-4 w-4 shrink-0 text-[var(--text-primary)]" />
                    <span className="min-w-0">
                      <span className="block truncate leading-snug">Hiệu ứng giao diện</span>
                      <span className="block truncate text-xs font-normal leading-snug text-[var(--text-primary)] opacity-70">
                        {thongTinMucHieuUng.ten}
                      </span>
                    </span>
                  </span>
                  <MacUiLevelVisual level={mucHieuUng} onSelectLevel={setMucHieuUng} />
                </DropdownMenuItem>
                <DropdownMenuItem
                  onSelect={(e) => {
                    e.preventDefault();
                    toggleBangTruotPhai();
                  }}
                  aria-label={`Khung trượt phải: ${batBangTruotPhai ? 'Đang bật' : 'Đang tắt'}`}
                  title="Mở hộp thêm, sửa và xem chi tiết từ mép phải kiểu Telegram"
                  className="min-h-[44px] justify-between gap-3 py-2"
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <Columns3 className="h-4 w-4 shrink-0 text-[var(--text-primary)]" />
                    <span className="min-w-0">
                      <span className="block truncate leading-snug">Khung trượt phải</span>
                      <span className="block truncate text-xs font-normal leading-snug text-[var(--text-primary)] opacity-70">
                        Mở form & chi tiết bên phải
                      </span>
                    </span>
                  </span>
                  <MacSwitchVisual checked={batBangTruotPhai} />
                </DropdownMenuItem>
              </>
            ) : (
              <>
                <div className="mb-1.5 flex items-center gap-2.5 rounded-[var(--radius-field)] bg-[var(--bg-control)] px-3 py-2.5">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--primary-solid)] text-xs font-semibold text-[var(--text-on-primary)]">
                    {layChuCaiDau(nguoiDung.hoTen)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p
                      className="truncate text-[13.5px] font-semibold leading-snug text-[var(--text-primary)]"
                      title={nguoiDung.hoTen}
                    >
                      {nguoiDung.hoTen}
                    </p>
                    <p
                      className="truncate text-xs leading-snug text-[var(--text-primary)]"
                      title={nguoiDung.vaiTro[0]?.tenVaiTro ?? 'Nội bộ'}
                    >
                      {nguoiDung.vaiTro[0]?.tenVaiTro ?? 'Nội bộ'}
                    </p>
                  </div>
                </div>
                <DropdownMenuItem
                  onMouseEnter={() => lamAmMenu('/ho-so')}
                  onFocus={() => lamAmMenu('/ho-so')}
                  onSelect={() => {
                    if (!laDesktop) dongMobileDrawer();
                    batDauChuyenMenu('/ho-so');
                    router.push('/ho-so');
                  }}
                >
                  <UserCheck className="h-4 w-4 shrink-0 text-[var(--text-primary)]" />
                  Hồ sơ
                </DropdownMenuItem>
                <DropdownMenuItem
                  onMouseEnter={() => lamAmMenu('/ho-so')}
                  onFocus={() => lamAmMenu('/ho-so')}
                  onSelect={() => {
                    if (!laDesktop) dongMobileDrawer();
                    batDauChuyenMenu('/ho-so');
                    router.push('/ho-so?tab=quyen');
                  }}
                >
                  <ShieldCheck className="h-4 w-4 shrink-0 text-[var(--text-primary)]" />
                  Quyền của tôi
                </DropdownMenuItem>
                <DropdownMenuItem
                  onSelect={() => {
                    if (!laDesktop) dongMobileDrawer();
                    router.push('/ho-so?tab=mat-khau');
                  }}
                >
                  <KeyRound className="h-4 w-4 shrink-0 text-[var(--text-primary)]" />
                  Đổi mật khẩu
                </DropdownMenuItem>
                <DropdownMenuItem
                  onSelect={() => {
                    dangMoHopThoaiTuMenuRef.current = true;
                    if (laDesktop) {
                      setMoMenuTaiKhoanDesktop(false);
                    } else {
                      setMoMenuTaiKhoanMobile(false);
                      dongMobileDrawer();
                    }
                    setMoBangPhimTat(true);
                  }}
                >
                  <Keyboard className="h-4 w-4 shrink-0 text-[var(--text-primary)]" />
                  <span className="flex-1">Phím tắt</span>
                  <Kbd>?</Kbd>
                </DropdownMenuItem>
                {laDesktop ? (
                  <DropdownMenuSub>
                    <DropdownMenuSubTrigger>
                      <SlidersHorizontal className="h-4 w-4 shrink-0 text-[var(--text-primary)]" />
                      <span className="flex-1">Giao diện</span>
                    </DropdownMenuSubTrigger>
                    <DropdownMenuSubContent
                      sideOffset={10}
                      alignOffset={-8}
                      className="z-[70] w-[288px] max-w-[calc(100vw-24px)]"
                    >
                      <DropdownMenuItem
                        onSelect={(e) => {
                          e.preventDefault();
                          setTheme(laCheDoToi ? 'light' : 'dark');
                        }}
                        aria-label={`Chế độ tối: ${laCheDoToi ? 'Đang bật' : 'Đang tắt'}`}
                        className="min-h-[44px] md:min-h-[40px] justify-between gap-3"
                      >
                        <span className="flex min-w-0 items-center gap-2.5">
                          <Moon className="h-4 w-4 shrink-0 text-[var(--text-primary)]" />
                          <span className="truncate">Chế độ tối</span>
                        </span>
                        <MacSwitchVisual checked={laCheDoToi} />
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onSelect={(e) => {
                          e.preventDefault();
                          xoayVongMucHieuUng();
                        }}
                        title={thongTinMucHieuUng.moTa}
                        aria-label={`Hiệu ứng giao diện: ${thongTinMucHieuUng.ten}. ${thongTinMucHieuUng.moTa}`}
                        className="min-h-[44px] justify-between gap-3 py-2"
                      >
                        <span className="flex min-w-0 items-center gap-2.5">
                          <MotionComet className="h-4 w-4 shrink-0 text-[var(--text-primary)]" />
                          <span className="min-w-0">
                            <span className="block truncate leading-snug">Hiệu ứng giao diện</span>
                            <span className="block truncate text-xs font-normal leading-snug text-[var(--text-primary)] opacity-70">
                              {thongTinMucHieuUng.ten}
                            </span>
                          </span>
                        </span>
                        <MacUiLevelVisual level={mucHieuUng} onSelectLevel={setMucHieuUng} />
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onSelect={(e) => {
                          e.preventDefault();
                          toggleBangTruotPhai();
                        }}
                        aria-label={`Khung trượt phải: ${batBangTruotPhai ? 'Đang bật' : 'Đang tắt'}`}
                        title="Mở hộp thêm, sửa và xem chi tiết từ mép phải kiểu Telegram"
                        className="min-h-[44px] justify-between gap-3 py-2"
                      >
                        <span className="flex min-w-0 items-center gap-2.5">
                          <Columns3 className="h-4 w-4 shrink-0 text-[var(--text-primary)]" />
                          <span className="min-w-0">
                            <span className="block truncate leading-snug">Khung trượt phải</span>
                            <span className="block truncate text-xs font-normal leading-snug text-[var(--text-primary)] opacity-70">
                              Mở form & chi tiết bên phải
                            </span>
                          </span>
                        </span>
                        <MacSwitchVisual checked={batBangTruotPhai} />
                      </DropdownMenuItem>
                    </DropdownMenuSubContent>
                  </DropdownMenuSub>
                ) : (
                  <DropdownMenuItem
                    onSelect={(e) => {
                      e.preventDefault();
                      setXemGiaoDienMobile(true);
                    }}
                    className="min-h-[44px]"
                  >
                    <SlidersHorizontal className="h-4 w-4 shrink-0 text-[var(--text-primary)]" />
                    <span className="flex-1">Giao diện</span>
                    <ChevronRight className="ml-auto h-4 w-4 shrink-0 opacity-65" aria-hidden="true" />
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem
                  onSelect={() => {
                    dangMoHopThoaiTuMenuRef.current = true;
                    if (laDesktop) {
                      setMoMenuTaiKhoanDesktop(false);
                    } else {
                      setMoMenuTaiKhoanMobile(false);
                      dongMobileDrawer();
                    }
                    setMoXacNhanDangXuat(true);
                  }}
                  className="text-[var(--error)] focus:bg-[var(--error-soft)] focus:text-[var(--error)]"
                >
                  <LogOut className="h-4 w-4 shrink-0 text-[var(--error)]" />
                  Đăng xuất
                </DropdownMenuItem>
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );

  return (
    <div className="mac-shell-frame flex min-h-svh w-full max-w-full flex-col text-[var(--text-primary)] lg:h-dvh lg:overflow-hidden">
      {/* Unified Full-Width Top Bar — cố định tuyệt đối phía trên cả Sidebar lẫn Khung nội dung */}
      <header className="mac-docked-toolbar sticky top-0 z-40 shrink-0 pt-[env(safe-area-inset-top)] khong-in">
        <div className="relative flex h-12 items-center justify-between gap-2 overflow-x-clip pl-[max(0.625rem,env(safe-area-inset-left))] pr-[max(0.625rem,env(safe-area-inset-right))] sm:px-3.5">
          {/* Cụm trái cố định tọa độ: [Menu mobile] [Logo] [Toggle Sidebar] [←] [→] [🔍] */}
          <div className="relative z-10 flex shrink-0 items-center gap-1">
            <button
              ref={btnMoDrawerRef}
              type="button"
              onClick={moMobileDrawer}
              aria-label="Mở menu điều hướng"
              className="mac-btn-glass-press relative inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[var(--text-primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--sidebar-item-hover)] after:absolute after:-inset-1 after:content-[''] lg:hidden cursor-pointer"
            >
              <Menu className="h-4 w-4" aria-hidden="true" />
            </button>

            <Link
              href={trangMacDinh}
              onClick={() => batDauChuyenMenu(trangMacDinh)}
              aria-label="Phòng CNTT — Trang chủ"
              title="Phòng CNTT"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-opacity duration-150 [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-85 focus-visible:outline-2"
            >
              <LogoQltsbv size="sm" data-logo-anchor="topbar" />
            </Link>

            {/* Nút đóng/mở Sidebar khóa cố định vị trí trên Top Bar — tô đặc cột trái khi mở, rỗng khi thu */}
            <button
              ref={btnToggleSidebarRef}
              type="button"
              aria-pressed={!sidebarThuGon}
              onClick={() => xuLyToggleSidebar(false)}
              aria-label={sidebarThuGon ? 'Hiện thanh điều hướng' : 'Ẩn thanh điều hướng'}
              title={`${sidebarThuGon ? 'Hiện' : 'Ẩn'} thanh điều hướng (${laMacOs ? '⌘B' : 'Ctrl+B'})`}
              className="mac-btn-glass-press hidden lg:inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[var(--text-primary)] transition-colors duration-[var(--duration-fast)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--sidebar-item-hover)] cursor-pointer"
            >
              <svg width="16" height="16" viewBox="0 0 18 18" fill="none" aria-hidden="true">
                <rect
                  x="2"
                  y="2.75"
                  width="14"
                  height="12.5"
                  rx="2.75"
                  stroke="currentColor"
                  strokeWidth="1.45"
                />
                <line
                  x1="7"
                  y1="3"
                  x2="7"
                  y2="15"
                  stroke="currentColor"
                  strokeWidth="1.45"
                />
                <rect
                  x="2.75"
                  y="3.5"
                  width="4.75"
                  height="11"
                  rx="1.75"
                  fill="currentColor"
                  className={cn(
                    'origin-[2.75px_9px] transition-[opacity,transform] duration-[var(--duration-normal)] ease-[var(--ease-out)] motion-reduce:transition-opacity',
                    sidebarThuGon ? 'scale-x-50 opacity-0' : 'scale-x-100 opacity-100',
                  )}
                />
              </svg>
            </button>

            <button
              type="button"
              onClick={() => {
                danhDauHuongDieuHuong('back');
                router.back();
              }}
              aria-label="Quay lại trang trước"
              title="Quay lại"
              className="mac-btn-glass-press hidden lg:inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[var(--text-primary)] transition-colors duration-[var(--duration-fast)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--sidebar-item-hover)] cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => {
                danhDauHuongDieuHuong('forward');
                router.forward();
              }}
              aria-label="Đi tới trang sau"
              title="Đi tới"
              className="mac-btn-glass-press hidden lg:inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[var(--text-primary)] transition-colors duration-[var(--duration-fast)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--sidebar-item-hover)] cursor-pointer"
            >
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => {
                setChiSoLenhChon(0);
                setCommandMo(true);
              }}
              aria-label={`Tìm kiếm nhanh (${laMacOs ? '⌘K' : 'Ctrl+K'})`}
              title={`Tìm kiếm nhanh (${laMacOs ? '⌘K' : 'Ctrl+K'})`}
              className="mac-btn-glass-press hidden sm:inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[var(--text-primary)] transition-colors duration-[var(--duration-fast)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--sidebar-item-hover)] cursor-pointer"
            >
              <Search className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          {/* Tiêu đề 2 dòng căn giữa đúng tâm khung nội dung theo chuẩn iPadOS / macOS 27 — dải cố định nguyên px, giao thoa 2 lớp 1 nhịp mượt */}
          <nav
            aria-label="Breadcrumb"
            data-sidebar-open={!sidebarThuGon ? 'true' : 'false'}
            className="mac-breadcrumb-glide pointer-events-none absolute inset-y-0 left-[88px] right-[88px] z-0 flex items-center justify-center text-center sm:left-[136px] sm:right-[136px] lg:left-[206px] lg:right-[206px]"
          >
            <div className="relative flex h-full w-full items-center justify-center">
              {titleNav.exiting ? (
                <div
                  key={`exit-${titleNav.exiting.id}`}
                  data-title-layer="exiting"
                  aria-hidden="true"
                  onAnimationEnd={(e) => {
                    if (e.target === e.currentTarget) {
                      const doneId = titleNav.exiting?.id;
                      setTitleNav((prev) =>
                        prev.exiting?.id === doneId ? { ...prev, exiting: null } : prev,
                      );
                    }
                  }}
                  className={cn(
                    'pointer-events-none absolute inset-0 flex flex-col items-center justify-center',
                    lopThoatTieuDe(titleNav.exiting.dir),
                  )}
                >
                  <span className="block max-w-full truncate text-[14px] sm:text-[15px] font-semibold leading-[18px] sm:leading-[20px] tracking-[-0.015em] text-[var(--text-primary)]">
                    {titleNav.exiting.snapshot.tieuDe}
                  </span>
                  {titleNav.exiting.snapshot.phuDe ? (
                    <span className="hidden sm:block max-w-full truncate text-[12px] font-normal leading-[16px] text-[var(--text-primary)]">
                      {titleNav.exiting.snapshot.phuDe}
                    </span>
                  ) : null}
                </div>
              ) : null}

              <div
                key={`cur-${titleNav.seq}`}
                data-title-layer="current"
                onAnimationEnd={(e) => {
                  if (e.target === e.currentTarget) {
                    const doneSeq = titleNav.seq;
                    setTitleNav((prev) =>
                      prev.seq === doneSeq && prev.dir !== 'none'
                        ? { ...prev, dir: 'none' }
                        : prev,
                    );
                  }
                }}
                className={cn(
                  'pointer-events-auto relative flex max-w-full flex-col items-center justify-center',
                  lopVaoTieuDe(titleNav.dir),
                )}
              >
                <span
                  title={titleNav.current.tieuDe}
                  className="block max-w-full truncate text-[14px] sm:text-[15px] font-semibold leading-[18px] sm:leading-[20px] tracking-[-0.015em] text-[var(--text-primary)]"
                >
                  {titleNav.current.tieuDe}
                </span>
                {titleNav.current.phuDe ? (
                  <span
                    title={titleNav.current.phuDe}
                    className="hidden sm:block max-w-full truncate text-[12px] font-normal leading-[16px] text-[var(--text-primary)]"
                  >
                    {titleNav.current.phuDe}
                  </span>
                ) : null}
              </div>
            </div>
          </nav>

          {/* Cụm phải: chuyển đổi Sáng / Tối gọn kiểu macOS (nút Thêm nằm đúng ngữ cảnh từng trang và Ctrl+K) */}
          <div className="relative z-10 flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              aria-label="Chuyển đổi giao diện Sáng / Tối"
              title={mounted && theme === 'dark' ? 'Chuyển sang giao diện Sáng' : 'Chuyển sang giao diện Tối'}
              className="mac-btn-glass-press relative inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--text-primary)] transition-colors duration-[var(--duration-fast)] ease-[var(--ease-apple)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--sidebar-item-hover)] after:absolute after:-inset-1.5 after:content-[''] md:after:hidden cursor-pointer"
            >
              <span className="inline-grid place-items-center [&>*]:col-start-1 [&>*]:row-start-1">
                <Sun
                  pop={false}
                  className="h-4 w-4 scale-75 opacity-0 transition-[opacity,transform] duration-[var(--duration-fast)] ease-[var(--ease-out)] dark:scale-100 dark:opacity-100 motion-reduce:transition-opacity"
                  aria-hidden="true"
                />
                <Moon
                  pop={false}
                  className="h-4 w-4 scale-100 opacity-100 transition-[opacity,transform] duration-[var(--duration-fast)] ease-[var(--ease-out)] dark:scale-75 dark:opacity-0 motion-reduce:transition-opacity"
                  aria-hidden="true"
                />
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Vùng thân bên dưới Top Bar: Split View 2 cột đồng nhịp (Desktop trượt mượt 244px ↔ 8px, 0 nhảy khung) */}
      <div
        data-sidebar-open={!sidebarThuGon ? 'true' : 'false'}
        className="mac-split-body relative flex min-h-0 min-w-0 flex-1 overflow-x-clip"
      >
        {/* Desktop Sidebar luôn gắn DOM — khung ngoài trượt 244px ↔ 8px, ruột 244px trượt đồng tốc ra cạnh trái */}
        <aside
          ref={asideDesktopRef}
          aria-label="Thanh điều hướng bên"
          aria-hidden={sidebarThuGon || undefined}
          inert={sidebarThuGon ? true : undefined}
          data-state={sidebarThuGon ? 'collapsed' : 'open'}
          className="mac-desktop-sidebar-track hidden lg:block khong-in"
        >
          <div className="mac-desktop-sidebar-inner h-full overflow-hidden">
            {noiDungSidebar(true)}
          </div>
        </aside>

        {/* Mobile Drawer — kính mờ Telegram trượt dính sát cạnh trái toàn chiều cao */}
        {mobileDrawerMounted ? (
          <div
            data-drawer-open={mobileDrawerState === 'open' ? 'true' : 'false'}
            data-state={mobileDrawerState === 'open' ? 'open' : 'closed'}
            role="dialog"
            aria-modal="true"
            aria-label="Menu điều hướng"
            className="fixed inset-0 z-50 flex lg:hidden khong-in"
          >
            <div
              data-state={mobileDrawerState}
              className="mac-drawer-overlay mac-overlay-backdrop fixed inset-0"
              onClick={dongMobileDrawer}
              aria-hidden="true"
            />
            <div
              data-state={mobileDrawerState}
              className="mac-drawer-panel relative z-10 h-dvh w-[280px] max-w-[calc(100vw-3rem)] overflow-hidden pl-[env(safe-area-inset-left)] pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] shadow-[var(--shadow-popover)]"
            >
              {noiDungSidebar(false)}
            </div>
          </div>
        ) : null}

        {/* Khung nội dung chính bên phải — GPU clip-path + WAAPI translate3d (0 reflow từng frame, 1 layout duy nhất) */}
        <div className="mac-main-stage flex min-h-0 min-w-0 flex-1 flex-col">
          <div className="mac-main-clip flex min-h-0 min-w-0 flex-1 flex-col">
            <main
              ref={mainCanvasRef}
              id="khung-noi-dung-chinh"
              className="mac-main-canvas mac-scroll-clean min-w-0 flex-1 overflow-x-clip bg-[var(--bg-canvas)] pl-[max(0.875rem,env(safe-area-inset-left))] pr-[max(0.875rem,env(safe-area-inset-right))] pb-[max(2rem,env(safe-area-inset-bottom))] pt-2.5 sm:px-4 sm:pt-3.5 lg:h-full lg:overflow-y-auto lg:[scrollbar-gutter:stable] lg:px-6 lg:pb-3 lg:pt-4"
            >
              <div ref={routeContentRef} data-route-stage="true" className="min-w-0">
                {children}
              </div>
            </main>
          </div>
        </div>
      </div>

      {/* Spotlight Command Palette — chuẩn macOS 27 × Bunin 6 bước (không đệm thừa, bo đồng tâm, không đường kẻ) */}
      <Dialog
        open={commandMo}
        onOpenChange={(open) => {
          setCommandMo(open);
          if (!open) {
            setTuKhoaLenh('');
            setChiSoLenhChon(0);
          }
        }}
      >
        <DialogContent
          anNutDong
          khongTruotPhai
          className="khong-in mac-cmd-surface flex max-w-[492px] flex-col overflow-hidden rounded-[var(--radius-cmd)] p-0"
        >
          <DialogTitle className="sr-only">Tìm kiếm nhanh</DialogTitle>

          {/* Thanh tìm kiếm tràn sát khung đồng tâm (24px khung ngoài - 6px đệm = 18px bo trong) */}
          <form
            className="shrink-0 p-1.5 pb-1"
            onSubmit={(e) => {
              e.preventDefault();
              const muc = danhSachLenh[chiSoLenhHopLe];
              if (muc) {
                muc.onSelect();
              } else {
                timNhanhMayTinh();
              }
            }}
          >
            <div className="flex h-[46px] items-center gap-2.5 rounded-[var(--radius-cmd-input)] bg-[var(--cmd-surface-fill)] pl-3.5 pr-[3px]">
              <Search
                className="h-4 w-4 shrink-0 text-[var(--text-primary)]"
                aria-hidden="true"
              />
              <input
                autoFocus
                type="text"
                inputMode="search"
                enterKeyHint="search"
                autoComplete="off"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                placeholder="Tìm trang, lệnh, mã máy..."
                aria-label="Tìm kiếm nhanh máy tính hoặc chuyển trang"
                value={tuKhoaLenh}
                onChange={(e) => {
                  setTuKhoaLenh(e.target.value);
                  setChiSoLenhChon(0);
                }}
                onKeyDown={(e) => {
                  if (danhSachLenh.length === 0) return;
                  if (e.key === 'ArrowDown') {
                    e.preventDefault();
                    setChiSoLenhChon((prev) => (prev + 1) % danhSachLenh.length);
                  } else if (e.key === 'ArrowUp') {
                    e.preventDefault();
                    setChiSoLenhChon(
                      (prev) => (prev - 1 + danhSachLenh.length) % danhSachLenh.length,
                    );
                  } else if (e.key === 'Home') {
                    e.preventDefault();
                    setChiSoLenhChon(0);
                  } else if (e.key === 'End') {
                    e.preventDefault();
                    setChiSoLenhChon(danhSachLenh.length - 1);
                  }
                }}
                className="h-full w-full bg-transparent text-[14px] text-[var(--text-primary)] placeholder:text-[var(--text-primary)] placeholder:opacity-65 outline-none focus:outline-none focus-visible:outline-none"
              />
              {tuKhoaLenh ? (
                <button
                  type="button"
                  aria-label="Xóa từ khóa tìm kiếm"
                  onClick={() => {
                    setTuKhoaLenh('');
                    setChiSoLenhChon(0);
                  }}
                  className="mac-close-btn"
                >
                  <X aria-hidden="true" />
                </button>
              ) : (
                <DialogClose asChild>
                  <button
                    type="button"
                    aria-label="Đóng tìm kiếm nhanh"
                    className="mac-close-btn"
                  >
                    <X aria-hidden="true" />
                  </button>
                </DialogClose>
              )}
            </div>
          </form>

          <div className="relative min-h-0 flex-1">
            <div
              ref={cmdListRef}
              role="listbox"
              aria-label="Kết quả tìm kiếm nhanh"
              className="mac-scroll-clean relative max-h-[min(368px,58dvh)] overflow-y-auto overscroll-contain px-1.5 pb-6 pt-0.5"
            >
              {danhSachLenh.length === 0 ? (
                <p className="px-3.5 py-8 text-center text-[13px] text-[var(--text-primary)]">
                  Không tìm thấy lệnh hoặc trang phù hợp
                </p>
              ) : (
                danhSachLenh.map((muc, idx) => {
                  const Icon = muc.icon;
                  const dangChon = idx === chiSoLenhHopLe;
                  const nhomTruoc = idx > 0 ? danhSachLenh[idx - 1]?.nhom : undefined;
                  const hienTieuDeNhom = muc.nhom !== nhomTruoc;
                  return (
                    <div key={muc.id}>
                      {hienTieuDeNhom ? (
                        <div
                          role="presentation"
                          className={cn(
                            'px-3.5 pb-1 text-xs font-medium text-[var(--text-primary)] select-none',
                            idx === 0 ? 'pt-1.5' : 'pt-3',
                          )}
                        >
                          {muc.nhom}
                        </div>
                      ) : null}
                      <button
                        ref={(el) => {
                          cmdItemRefs.current[idx] = el;
                        }}
                        type="button"
                        role="option"
                        aria-selected={dangChon}
                        onMouseEnter={() => {
                          setChiSoLenhChon(idx);
                          if (muc.id.startsWith('/')) lamAmMenu(muc.id);
                        }}
                        onClick={muc.onSelect}
                        className={cn(
                          'flex h-10 w-full items-center justify-between gap-3 rounded-[var(--radius-8)] px-3.5 text-left text-[13.5px] font-medium text-[var(--text-primary)] transition-[background-color,transform] duration-[var(--duration-item)] ease-[var(--ease-out)] active:scale-[0.99] cursor-pointer',
                          dangChon && 'bg-[var(--cmd-surface-fill)]',
                        )}
                      >
                        <span className="flex min-w-0 items-center gap-2.5">
                          <Icon
                            filled={dangChon}
                            pop={false}
                            className="h-4 w-4 shrink-0 text-[var(--text-primary)]"
                            aria-hidden="true"
                          />
                          <span className="truncate">{muc.nhan}</span>
                        </span>
                        {muc.phimGoiY ? (
                          <span className="shrink-0 font-mono text-xs tracking-wide text-[var(--text-primary)]">
                            {muc.phimGoiY}
                          </span>
                        ) : null}
                      </button>
                    </div>
                  );
                })
              )}
            </div>
            <div
              aria-hidden="true"
              className="mac-cmd-bottom-fade pointer-events-none absolute inset-x-0 bottom-0 h-8"
            />
          </div>
        </DialogContent>
      </Dialog>

      <BangPhimTatDialog open={moBangPhimTat} onOpenChange={setMoBangPhimTat} />

      {/* Gợi ý chuỗi phím tắt G + <phím> nổi tức thì ở mép dưới */}
      {choPhimG ? (
        <FloatingPopup
          side="top"
          role="status"
          aria-live="polite"
          className="khong-in fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] left-1/2 z-50 flex -translate-x-1/2 flex-wrap items-center justify-center gap-x-2.5 gap-y-1 px-4 py-2 text-xs"
        >
          <Kbd tone="primary">G</Kbd>
          <span className="text-[var(--text-primary)]">
            Đi tới:{' '}
            {[
              { k: 'T', nhan: 'Tổng quan', ok: coQuyen(MA_QUYEN.TONG_QUAN_XEM) },
              { k: 'M', nhan: 'Máy tính', ok: coQuyen(MA_QUYEN.MAY_TINH_XEM) },
              { k: 'C', nhan: 'TB CNTT', ok: coQuyen(MA_QUYEN.THIET_BI_CNTT_XEM) },
              { k: 'A', nhan: 'Tài sản', ok: coQuyen(MA_QUYEN.TAI_SAN_XEM) },
              { k: 'K', nhan: 'Khoa phòng', ok: coQuyen(MA_QUYEN.KHOA_PHONG_XEM) },
              { k: 'V', nhan: 'Vị trí', ok: coQuyen(MA_QUYEN.KHOA_PHONG_XEM) },
              { k: 'H', nhan: 'Hồ sơ', ok: true },
            ]
              .filter((item) => item.ok)
              .map((item, idx) => (
                <span key={item.k}>
                  {idx > 0 ? ' | ' : ''}
                  <strong>{item.k}</strong> {item.nhan}
                </span>
              ))}
          </span>
        </FloatingPopup>
      ) : null}

      <ConfirmDestructiveDialog
        open={moXacNhanDangXuat}
        onOpenChange={(open) => {
          if (!open) dangMoHopThoaiTuMenuRef.current = false;
          setMoXacNhanDangXuat(open);
        }}
        tieuDe="Đăng xuất khỏi hệ thống?"
        moTa={`Phiên làm việc hiện tại của tài khoản "${nguoiDung.hoTen}" sẽ kết thúc.`}
        nhanXacNhan="Đăng xuất"
        bienThe="destructive"
        dangXuLy={dangDangXuat}
        onConfirm={() => {
          void xuLyDangXuat();
        }}
      />
    </div>
  );
}

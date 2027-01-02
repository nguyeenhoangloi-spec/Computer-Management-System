'use client';

import {
  CHE_DO_HIEN_THI_KHONG_CO_QUYEN,
  MA_QUYEN,
  type KetQuaDangXuat,
  type NguoiDungHienTai,
} from '@qltsbv/types';
import { useQueryClient } from '@tanstack/react-query';
import { useTheme } from 'next-themes';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  memo,
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ComponentType,
  type ReactNode,
  type Ref,
} from 'react';
import { thongBao } from '@/lib/thong-bao';
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  BriefcaseBusiness,
  ChartColumn,
  ChevronLeft,
  ChevronRight,
  FileClock,
  FileSpreadsheet,
  Hospital,
  IdCardLanyard,
  Keyboard,
  KeyRound,
  Blend,
  LayoutDashboard,
  LayoutGrid,
  Loader2,
  Lock,
  LogoQltsbv,
  LogOut,
  MapPin,
  Menu,
  Monitor,
  Moon,
  MoreVertical,
  MotionComet,
  PanelLeft,
  PanelRight,
  Pencil,
  Plus,
  Radar,
  Search,
  ServerCog,
  Settings2,
  SlidersHorizontal,
  Sun,
  Tags,
  UserCheck,
  UserPlus,
  UsersRound,
  X,
  type MacIconProps,
} from '@/components/icons/qltsbv-icons';
import { XuatBaoCaoKhoaPhongDialog } from '@/components/bao-cao/xuat-bao-cao-khoa-phong-dialog';
import { useThongBaoHeThong } from '@/hooks/use-thong-bao-he-thong';
import { dinhDangSo } from '@/lib/format';
import { datLaiTrangThaiPhienApi, goiApi } from '@/lib/api-client';
import { xoaTatCaBanNhapForm } from '@/lib/form-draft';
import { xoaCookiePhienClient } from '@/lib/remember-login';
import {
  danhDauHuongDieuHuong,
  docHuongDieuHuongRoute,
  xoaHuongDieuHuongRoute,
} from '@/lib/lich-su-dieu-huong';
import {
  phatSuKienTuChoiQuyen,
  taoThongTinTuChoiTuClient,
  timTenManHinhTheoDuongDan,
  timTrangMacDinhChoPhep,
} from '@/lib/phan-quyen';
import {
  NHOM_DIEU_HUONG,
  TEN_TRANG,
  layThongTinQuyenHienThi,
  taoTieuDeTab,
} from '@/lib/thuat-ngu';
import { prefetchDuLieuMenu } from '@/lib/prefetch-menu';
import {
  coOverlayDangMo,
  dangNhapLieu,
  laPhimTatBiChan,
  timVaFocusOTimKiem,
  useLaMacOs,
} from '@/lib/keyboard-shortcuts';
import { cn } from '@/lib/utils';
import {
  NHAN_BO_BIEU_TUONG,
  NHAN_KIEU_KINH_HOP_THOAI,
  NHAN_MUC_HIEU_UNG,
  useGiaoDienStore,
  type BoBieuTuongGiaoDien,
  type KieuKinhHopThoai,
} from '@/stores/giao-dien.store';
import { BangPhimTatDialog } from './bang-phim-tat-dialog';
import {
  MobileEdgeSwipeBack,
  MobileFloatingDock,
  MobilePushSidebar,
  tinhCapTabDockMobile,
  tinhChiSoSlotDockChoHref,
  useMobilePushDrawerDrag,
  useMobileSettingsSwipeBack,
  type HuongChuyenDockMobile,
  type MobilePushState,
} from './dieu-huong-mobile-telegram';
import {
  MobileHeaderSlotProvider,
  MobileTopPillButton,
  useMobileHeaderSlotContext,
} from './mobile-header-slot';
import {
  AvatarNguoiDung,
  NganCaiDatTaiKhoan,
  type ManCaiDatSidebar,
} from './ngan-cai-dat-tai-khoan';
import { HopThoaiThemTaiKhoan } from './hop-thoai-them-tai-khoan';
import { TimKiemToanCucSkeleton } from './khung-ung-dung-skeleton';
import { BangCauHinhHeThongSheet } from './ngan-cau-hinh-he-thong';
import { NGUOI_DUNG_QUERY_KEY } from '@/hooks/use-nguoi-dung-hien-tai';
import {
  TAI_KHOAN_PHIEN_QUERY_KEY,
  dangKyDongBoTaiKhoanLienTab,
  phatDongBoTaiKhoanLienTab,
  useTaiKhoanPhien,
} from '@/hooks/use-tai-khoan-phien';
import { useIsCompactViewport } from '@/hooks/use-mobile-viewport';
import { phatSuKienTimKiemOmni } from '@/hooks/use-tim-kiem-omni';
import {
  useTimKiemToanHeThong,
  type LoaiKetQuaTimKiem,
} from '@/hooks/use-tim-kiem-toan-he-thong';
import { ConfirmDestructiveDialog } from '../ui/alert-dialog';
import { Dialog, DialogClose, DialogContent, DialogTitle } from '../ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu';
import { Kbd } from '../ui/kbd';
import { MacViewStack, type HuongChuyenView } from '../ui/mac-view-stack';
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
    nhom: NHOM_DIEU_HUONG.CHUNG,
    muc: [
      {
        href: '/tong-quan',
        nhan: TEN_TRANG.TONG_QUAN,
        quyen: MA_QUYEN.TONG_QUAN_XEM,
        icon: LayoutDashboard,
      },
      {
        href: '/thong-bao',
        nhan: TEN_TRANG.THONG_BAO,
        icon: Bell,
      },
      {
        href: '/giam-sat',
        nhan: TEN_TRANG.GIAM_SAT,
        quyen: MA_QUYEN.TONG_QUAN_XEM,
        icon: Radar,
      },
      {
        href: '/dich-vu-cntt',
        nhan: TEN_TRANG.DICH_VU,
        quyen: MA_QUYEN.DICH_VU_CNTT_XEM,
        icon: BriefcaseBusiness,
      },
    ],
  },
  {
    nhom: NHOM_DIEU_HUONG.THIET_BI,
    muc: [
      { href: '/tai-san', nhan: TEN_TRANG.TAI_SAN, quyen: MA_QUYEN.TAI_SAN_XEM, icon: ChartColumn },
      { href: '/may-tinh', nhan: TEN_TRANG.MAY_TINH, quyen: MA_QUYEN.MAY_TINH_XEM, icon: Monitor },
      {
        href: '/thiet-bi-cntt',
        nhan: TEN_TRANG.THIET_BI_CNTT,
        quyen: MA_QUYEN.THIET_BI_CNTT_XEM,
        icon: ServerCog,
      },
      {
        href: '/nhom-tai-san',
        nhan: TEN_TRANG.NHOM_TAI_SAN,
        quyen: MA_QUYEN.TAI_SAN_XEM,
        icon: Tags,
      },
      { href: '/vi-tri', nhan: TEN_TRANG.VI_TRI, quyen: MA_QUYEN.KHOA_PHONG_XEM, icon: MapPin },
    ],
  },
  {
    nhom: NHOM_DIEU_HUONG.QUAN_TRI,
    muc: [
      {
        href: '/khoa-phong',
        nhan: TEN_TRANG.KHOA_PHONG,
        quyen: MA_QUYEN.KHOA_PHONG_XEM,
        icon: Hospital,
      },
      {
        href: '/quan-tri/nguoi-dung',
        nhan: TEN_TRANG.NGUOI_DUNG,
        quyen: MA_QUYEN.NGUOI_DUNG_QUAN_LY,
        icon: UsersRound,
      },
      {
        href: '/quan-tri/vai-tro',
        nhan: TEN_TRANG.VAI_TRO,
        quyen: MA_QUYEN.VAI_TRO_QUAN_LY,
        icon: IdCardLanyard,
      },
      {
        href: '/quan-tri/phan-quyen',
        nhan: TEN_TRANG.PHAN_QUYEN,
        quyen: MA_QUYEN.VAI_TRO_QUAN_LY,
        icon: KeyRound,
      },
      {
        href: '/quan-tri/nhat-ky',
        nhan: TEN_TRANG.NHAT_KY,
        quyen: MA_QUYEN.NHAT_KY_XEM,
        icon: FileClock,
      },
    ],
  },
];

const ICON_KET_QUA_TIM_KIEM: Record<LoaiKetQuaTimKiem, ComponentType<MacIconProps>> = {
  'may-tinh': Monitor,
  'thiet-bi-cntt': ServerCog,
  'tai-san': ChartColumn,
  'khoa-phong': Hospital,
  'vi-tri': MapPin,
  'nhom-tai-san': Tags,
  'dich-vu-cntt': BriefcaseBusiness,
  'giam-sat': Radar,
  'nguoi-dung': UsersRound,
  'vai-tro': IdCardLanyard,
  'nhat-ky': FileClock,
};

const TU_KHOA_MO_RONG_TRANG: Record<string, string> = {
  '/tong-quan': 'dashboard bao cao thong ke bieu do',
  '/giam-sat': 'zabbix may chu server su co canh bao mang',
  '/dich-vu-cntt': 'nhan vien gmail email chu ky so thoi han gia han smtp',
  '/thong-bao': 'thong bao canh bao qua han sap het han thu hoi cho muon su co',
  '/tai-san': 'tong hop danh muc kiem ke bao hanh',
  '/may-tinh': 'pc laptop ip mac cpu ram qr excel in tem',
  '/thiet-bi-cntt': 'switch router may in camera ups thiet bi phong cntt',
  '/nhom-tai-san': 'phan loai danh muc nhom',
  '/vi-tri': 'phong lam viec tang so do toa nha',
  '/khoa-phong': 'so do 3d cay to chuc don vi phong ban tang',
  '/quan-tri/nguoi-dung': 'tai khoan user nhan su mat khau mfa',
  '/quan-tri/vai-tro': 'role nhom quyen',
  '/quan-tri/phan-quyen': 'ma tran quyen han permission',
  '/quan-tri/nhat-ky': 'audit log lich su hoat dong truy vet',
};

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

function laDuongDanChiTietCon(path: string): boolean {
  const root = layGocMenuChoPath(path);
  return Boolean(root && path !== root);
}

function duDoanHuongChuyenRoute(prevPath: string, nextPath: string): KieuChuyenRoute {
  const huongDanhDau = docHuongDieuHuongRoute();
  if (huongDanhDau === 'back') return 'drill-back';
  if (huongDanhDau === 'forward') return 'drill-forward';

  if (prevPath !== '/' && nextPath.startsWith(`${prevPath}/`)) return 'drill-forward';
  if (nextPath !== '/' && prevPath.startsWith(`${nextPath}/`)) return 'drill-back';

  // Đi sâu từ trang chính (/tong-quan, /khoa-phong) vào trang chi tiết (/may-tinh/[id]) và lùi ngược lại luôn giữ nhịp ngang drill
  const prevLaChiTiet = laDuongDanChiTietCon(prevPath);
  const nextLaChiTiet = laDuongDanChiTietCon(nextPath);
  if (!prevLaChiTiet && nextLaChiTiet) return 'drill-forward';
  if (prevLaChiTiet && !nextLaChiTiet) return 'drill-back';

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
}

function docMsCss(styles: CSSStyleDeclaration, token: string, macDinh: number): number {
  const raw = styles.getPropertyValue(token).trim();
  const val = Number.parseFloat(raw);
  if (!Number.isFinite(val) || val <= 0) return macDinh;
  if (raw.endsWith('ms')) return val;
  if (raw.endsWith('s')) return val * 1000;
  return val;
}

function capNhatTrangThaiCuonHeader(el: HTMLElement | null, daCuon: boolean): void {
  el?.setAttribute('data-scrolled', daCuon ? 'true' : 'false');
}

function datBienClipTimKiem(el: HTMLElement | null, pillWidth: number): void {
  if (!el) return;
  const clamped = Math.max(44, Math.min(200, Math.round(pillWidth)));
  el.style.setProperty('--tg-search-clip-left', `calc(100% - ${clamped}px)`);
}

function docSoCss(styles: CSSStyleDeclaration, token: string, macDinh: number): number {
  const raw = styles.getPropertyValue(token).trim();
  const val = Number.parseFloat(raw);
  return Number.isFinite(val) ? val : macDinh;
}

const SELECTOR_REVEAL_TRUNG =
  '.mac-content-reveal, .mac-empty-enter, .mac-stagger-item, .mac-row-reveal, .apple-floor-tier';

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

function boDauTimNhanh(str: string): string {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
}

const BREADCRUMB_MAP: Array<[string, string[]]> = [
  ['/tong-quan', [TEN_TRANG.TONG_QUAN]],
  ['/giam-sat', [TEN_TRANG.GIAM_SAT]],
  ['/dich-vu-cntt', [TEN_TRANG.DICH_VU]],
  ['/may-tinh/nhap-excel', [TEN_TRANG.MAY_TINH, TEN_TRANG.MAY_TINH_NHAP_EXCEL]],
  ['/may-tinh/', [TEN_TRANG.MAY_TINH, TEN_TRANG.MAY_TINH_CHI_TIET]],
  ['/may-tinh', [TEN_TRANG.MAY_TINH]],
  ['/thiet-bi-cntt', [TEN_TRANG.THIET_BI_CNTT]],
  ['/tai-san', [TEN_TRANG.TAI_SAN]],
  ['/nhom-tai-san', [TEN_TRANG.NHOM_TAI_SAN]],
  ['/vi-tri', [TEN_TRANG.VI_TRI]],
  ['/khoa-phong', [TEN_TRANG.KHOA_PHONG]],
  ['/quan-tri/nguoi-dung', [NHOM_DIEU_HUONG.QUAN_TRI, TEN_TRANG.NGUOI_DUNG]],
  ['/quan-tri/vai-tro', [NHOM_DIEU_HUONG.QUAN_TRI, TEN_TRANG.VAI_TRO]],
  ['/quan-tri/phan-quyen', [NHOM_DIEU_HUONG.QUAN_TRI, TEN_TRANG.PHAN_QUYEN]],
  ['/quan-tri/nhat-ky', [NHOM_DIEU_HUONG.QUAN_TRI, TEN_TRANG.NHAT_KY]],
  ['/quan-tri/cau-hinh', [NHOM_DIEU_HUONG.QUAN_TRI, TEN_TRANG.CAU_HINH]],
  ['/thong-bao', [TEN_TRANG.THONG_BAO]],
  ['/ho-so', [TEN_TRANG.HO_SO]],
];

function useIsMounted(): boolean {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

/**
 * Tách riêng vòng đời giao thoa 2 lớp tiêu đề trang để không kéo theo 3 nhịp re-render
 * toàn bộ vỏ `KhungUngDung` mỗi lần chuyển menu.
 */
const TieuDeTrangChuyenCanh = memo(function TieuDeTrangChuyenCanh({
  pathname,
  tieuDeTrang,
  bienThe,
}: {
  pathname: string;
  tieuDeTrang: string;
  bienThe: 'desktop' | 'mobile';
}) {
  const [titleNav, setTitleNav] = useState<{
    lastPathname: string;
    current: BreadcrumbSnapshot;
    dir: KieuChuyenRoute | 'none';
    exiting: { id: number; snapshot: BreadcrumbSnapshot; dir: KieuChuyenRoute } | null;
    seq: number;
  }>(() => ({
    lastPathname: pathname,
    current: { key: tieuDeTrang, tieuDe: tieuDeTrang },
    dir: 'none',
    exiting: null,
    seq: 0,
  }));

  if (pathname !== titleNav.lastPathname || tieuDeTrang !== titleNav.current.key) {
    const titleChanged = tieuDeTrang !== titleNav.current.key;
    const nextSnapshot: BreadcrumbSnapshot = {
      key: tieuDeTrang,
      tieuDe: tieuDeTrang,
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
    }, isLevel0 ? 0 : 300);
    return () => window.clearTimeout(timer);
  }, [activeTitleSeq]);

  const textClass =
    bienThe === 'desktop'
      ? 'block max-w-full truncate text-[length:var(--text-dialog-title)] font-semibold leading-[24px] tracking-[-0.02em] text-[var(--text-primary)]'
      : 'block max-w-full truncate text-[length:var(--text-dialog-title)] font-semibold leading-snug tracking-[-0.015em] text-[var(--text-primary)]';

  return (
    <div
      className={cn(
        'relative flex h-full w-full items-center justify-center',
        bienThe === 'mobile' && 'overflow-hidden',
      )}
    >
      {titleNav.exiting ? (
        <div
          key={`${bienThe}-exit-${titleNav.exiting.id}`}
          data-title-layer={bienThe === 'desktop' ? 'exiting' : undefined}
          aria-hidden="true"
          onAnimationEnd={
            bienThe === 'desktop'
              ? (e) => {
                  if (e.target === e.currentTarget) {
                    const doneId = titleNav.exiting?.id;
                    setTitleNav((prev) =>
                      prev.exiting?.id === doneId ? { ...prev, exiting: null } : prev,
                    );
                  }
                }
              : undefined
          }
          className={cn(
            'pointer-events-none absolute inset-0 flex items-center justify-center',
            lopThoatTieuDe(titleNav.exiting.dir),
          )}
        >
          <span className={textClass}>{titleNav.exiting.snapshot.tieuDe}</span>
        </div>
      ) : null}

      <div
        key={`${bienThe}-cur-${titleNav.seq}`}
        data-title-layer={bienThe === 'desktop' ? 'current' : undefined}
        onAnimationEnd={
          bienThe === 'desktop'
            ? (e) => {
                if (e.target === e.currentTarget) {
                  const doneSeq = titleNav.seq;
                  setTitleNav((prev) =>
                    prev.seq === doneSeq && prev.dir !== 'none'
                      ? { ...prev, dir: 'none' }
                      : prev,
                  );
                }
              }
            : undefined
        }
        className={cn(
          bienThe === 'desktop'
            ? 'pointer-events-auto relative flex max-w-full items-center justify-center'
            : 'relative flex max-w-full items-center justify-center',
          lopVaoTieuDe(titleNav.dir),
        )}
      >
        <span title={titleNav.current.tieuDe} className={textClass}>
          {titleNav.current.tieuDe}
        </span>
      </div>
    </div>
  );
});

const NutThongBaoHeader = memo(function NutThongBaoHeader({
  dangMo,
  onPrefetch,
  onNavigate,
}: {
  dangMo: boolean;
  onPrefetch: () => void;
  onNavigate: () => void;
}) {
  const { soChuaDoc, coItNhatMotNguon } = useThongBaoHeThong();
  if (!coItNhatMotNguon) return null;

  const nhanBadge = soChuaDoc > 99 ? '99+' : dinhDangSo(soChuaDoc);
  const nhanAria =
    soChuaDoc > 0
      ? `${TEN_TRANG.THONG_BAO} (${dinhDangSo(soChuaDoc)} chưa đọc)`
      : TEN_TRANG.THONG_BAO;

  return (
    <Link
      href="/thong-bao"
      onMouseEnter={onPrefetch}
      onPointerDown={onPrefetch}
      onClick={onNavigate}
      data-state={dangMo ? 'open' : undefined}
      aria-current={dangMo ? 'page' : undefined}
      aria-label={nhanAria}
      title={nhanAria}
      className="mac-header-icon-btn relative"
    >
      <Bell
        filled={dangMo}
        className={cn('h-[22px] w-[22px]', dangMo && 'text-[var(--primary)]')}
        aria-hidden="true"
      />
      {soChuaDoc > 0 ? (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-0 top-0 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[var(--error)] px-1 text-[length:var(--text-micro)] font-semibold leading-none text-[var(--text-on-primary)] tabular-nums ring-[1.5px] ring-[var(--bg-shell)]"
        >
          {nhanBadge}
        </span>
      ) : null}
    </Link>
  );
});

const BadgeThongBaoSidebar = memo(function BadgeThongBaoSidebar() {
  const { soChuaDoc, coItNhatMotNguon } = useThongBaoHeThong();
  if (!coItNhatMotNguon || soChuaDoc <= 0) return null;

  const nhanBadge = soChuaDoc > 99 ? '99+' : dinhDangSo(soChuaDoc);
  return (
    <span
      aria-label={`${dinhDangSo(soChuaDoc)} thông báo chưa đọc`}
      className="ml-auto inline-flex h-5 min-w-[20px] shrink-0 items-center justify-center rounded-full bg-[var(--error)] px-1.5 text-[length:var(--text-micro)] font-semibold leading-none text-[var(--text-on-primary)] tabular-nums"
    >
      {nhanBadge}
    </span>
  );
});

const NutXuatBaoCaoHeader = memo(function NutXuatBaoCaoHeader() {
  const xuatBaoCaoMo = useGiaoDienStore((s) => s.xuatBaoCaoMo);
  const moXuatBaoCao = useGiaoDienStore((s) => s.moXuatBaoCao);
  return (
    <button
      type="button"
      onClick={() => moXuatBaoCao()}
      data-state={xuatBaoCaoMo ? 'open' : undefined}
      aria-expanded={xuatBaoCaoMo}
      aria-label="Xuất báo cáo"
      title="Xuất báo cáo"
      className="mac-header-icon-btn"
    >
      <FileSpreadsheet className="h-[22px] w-[22px]" aria-hidden="true" />
    </button>
  );
});

const NutCauHinhHeThongHeader = memo(function NutCauHinhHeThongHeader({
  buttonRef,
  laMacOs,
  onPrefetch,
  onToggle,
}: {
  buttonRef: (el: HTMLButtonElement | null) => void;
  laMacOs: boolean;
  onPrefetch: () => void;
  onToggle: (el: HTMLButtonElement | null) => void;
}) {
  const cauHinhHeThongMo = useGiaoDienStore((s) => s.cauHinhHeThongMo);
  return (
    <button
      ref={buttonRef}
      type="button"
      onMouseEnter={onPrefetch}
      onPointerDown={onPrefetch}
      onClick={(e) => {
        onToggle(e.currentTarget);
      }}
      data-state={cauHinhHeThongMo ? 'open' : undefined}
      aria-expanded={cauHinhHeThongMo}
      aria-label={`${TEN_TRANG.CAU_HINH_DAY_DU} (${laMacOs ? '⌘⇧,' : 'Ctrl+Shift+,'})`}
      title={`${TEN_TRANG.CAU_HINH_DAY_DU} (${laMacOs ? '⌘⇧,' : 'Ctrl+Shift+,'})`}
      className="mac-header-icon-btn"
    >
      <Settings2
        filled={cauHinhHeThongMo}
        className="h-[22px] w-[22px]"
        aria-hidden="true"
      />
    </button>
  );
});

const MucCauHinhHeThongSidebar = memo(function MucCauHinhHeThongSidebar({
  onPrefetch,
  onToggle,
}: {
  onPrefetch: () => void;
  onToggle: (el: HTMLButtonElement | null) => void;
}) {
  const cauHinhHeThongMo = useGiaoDienStore((s) => s.cauHinhHeThongMo);
  return (
    <li>
      <button
        type="button"
        onMouseEnter={onPrefetch}
        onFocus={onPrefetch}
        onClick={(e) => {
          onToggle(e.currentTarget);
        }}
        data-state={cauHinhHeThongMo ? 'open' : undefined}
        aria-expanded={cauHinhHeThongMo}
        className="mac-btn-glass-press relative z-10 flex h-[38px] w-full cursor-pointer items-center gap-3 rounded-full px-3 text-left text-[length:var(--text-nav)] font-medium text-[var(--text-primary)] transition-[background-color,transform] duration-[var(--duration-fast)] ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--sidebar-item-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
      >
        <Settings2
          filled={cauHinhHeThongMo}
          className="h-[21px] w-[21px] shrink-0"
          aria-hidden="true"
        />
        <span className="truncate">{TEN_TRANG.CAU_HINH_DAY_DU}</span>
      </button>
    </li>
  );
});

function HostXuatBaoCaoKhoaPhong() {
  const xuatBaoCaoMo = useGiaoDienStore((s) => s.xuatBaoCaoMo);
  const xuatBaoCaoKhoaIds = useGiaoDienStore((s) => s.xuatBaoCaoKhoaIds);
  const moXuatBaoCao = useGiaoDienStore((s) => s.moXuatBaoCao);
  const dongXuatBaoCao = useGiaoDienStore((s) => s.dongXuatBaoCao);
  return (
    <XuatBaoCaoKhoaPhongDialog
      open={xuatBaoCaoMo}
      onOpenChange={(next) => (next ? moXuatBaoCao() : dongXuatBaoCao())}
      khoaMacDinhIds={xuatBaoCaoKhoaIds}
    />
  );
}

function MobileFloatingDockHost(
  props: React.ComponentProps<typeof MobileFloatingDock>,
) {
  const cauHinhHeThongMo = useGiaoDienStore((s) => s.cauHinhHeThongMo);
  return <MobileFloatingDock {...props} anDock={Boolean(props.anDock || cauHinhHeThongMo)} />;
}

interface CaiDatStackController {
  back: () => boolean;
}

const KhungNganCaiDatTrai = memo(function KhungNganCaiDatTrai({
  state,
  resetSignal,
  nguoiDung,
  isCompactViewport,
  overlayRef,
  panelRef,
  ref,
  onDong,
  onMoBangPhimTat,
  onYeuCauDangXuat,
  onMoThemTaiKhoan,
  onDaChuyenTaiKhoan,
  onSubViewChange,
}: {
  state: 'open' | 'closing';
  resetSignal: { seq: number; lichSu: ManCaiDatSidebar[] };
  nguoiDung: NguoiDungHienTai;
  isCompactViewport: boolean;
  overlayRef: React.RefObject<HTMLDivElement | null>;
  panelRef: React.RefObject<HTMLDivElement | null>;
  ref?: Ref<CaiDatStackController>;
  onDong: () => void;
  onMoBangPhimTat: () => void;
  onYeuCauDangXuat: () => void;
  onMoThemTaiKhoan: () => void;
  onDaChuyenTaiKhoan: () => void;
  onSubViewChange: (isSubView: boolean) => void;
}) {
  const [stack, setStack] = useState<{
    resetSeq: number;
    lichSu: ManCaiDatSidebar[];
    huong: HuongChuyenView;
  }>(() => ({ resetSeq: resetSignal.seq, lichSu: resetSignal.lichSu, huong: 'none' }));

  if (stack.resetSeq !== resetSignal.seq) {
    setStack({ resetSeq: resetSignal.seq, lichSu: resetSignal.lichSu, huong: 'none' });
  }

  const stackRef = useRef(stack);
  useEffect(() => {
    stackRef.current = stack;
    if (isCompactViewport) {
      onSubViewChange(stack.lichSu.length > 1);
    }
  }, [stack, isCompactViewport, onSubViewChange]);

  const chuyenMan = useCallback((man: ManCaiDatSidebar) => {
    setStack((prev) => {
      const top = prev.lichSu[prev.lichSu.length - 1] ?? 'goc';
      if (top === man) return prev;
      return { ...prev, lichSu: [...prev.lichSu, man], huong: 'forward' };
    });
  }, []);

  const quayLai = useCallback(() => {
    if (stackRef.current.lichSu.length > 1) {
      setStack((prev) => ({
        ...prev,
        lichSu: prev.lichSu.length > 1 ? prev.lichSu.slice(0, -1) : ['goc'],
        huong: 'back',
      }));
      return;
    }
    onDong();
  }, [onDong]);

  useImperativeHandle(
    ref,
    () => ({
      back: () => {
        if (stackRef.current.lichSu.length > 1) {
          setStack((prev) => ({
            ...prev,
            lichSu: prev.lichSu.length > 1 ? prev.lichSu.slice(0, -1) : ['goc'],
            huong: 'back',
          }));
          return true;
        }
        return false;
      },
    }),
    [],
  );

  const manHienTai: ManCaiDatSidebar = stack.lichSu[stack.lichSu.length - 1] ?? 'goc';

  return (
    <div
      data-settings-sheet="true"
      data-state={state === 'open' ? 'open' : 'closed'}
      role="dialog"
      aria-modal="true"
      aria-label="Cài đặt tài khoản và giao diện"
      className={cn(
        'fixed inset-0 z-[47] khong-in',
        state === 'open' ? 'pointer-events-auto' : 'pointer-events-none',
      )}
    >
      <div
        ref={overlayRef}
        data-state={state}
        className="mac-left-sheet-overlay fixed inset-0"
        onClick={onDong}
        aria-hidden="true"
      />
      <div
        ref={panelRef}
        tabIndex={-1}
        data-state={state}
        className="mac-left-sheet-panel z-10 flex flex-col outline-none"
      >
        <MacViewStack<ManCaiDatSidebar>
          activeKey={manHienTai}
          direction={stack.huong}
          snapshot={manHienTai}
          snapshotSignature={manHienTai}
          open={state === 'open'}
          glassCurtain
          className="h-full w-full overflow-hidden"
          renderView={(viewMan, { isExiting }) => (
            <NganCaiDatTaiKhoan
              man={viewMan}
              nguoiDung={nguoiDung}
              isExiting={isExiting}
              onQuayLai={quayLai}
              onDong={onDong}
              onChuyenMan={chuyenMan}
              onMoBangPhimTat={onMoBangPhimTat}
              onYeuCauDangXuat={onYeuCauDangXuat}
              onMoThemTaiKhoan={onMoThemTaiKhoan}
              onDaChuyenTaiKhoan={() => {
                setStack((prev) => ({ ...prev, lichSu: ['goc'], huong: 'none' }));
                onDaChuyenTaiKhoan();
              }}
            />
          )}
        />
      </div>
    </div>
  );
});

export function KhungUngDung({
  nguoiDung,
  children,
}: {
  nguoiDung: NguoiDungHienTai;
  children: ReactNode;
}) {
  return (
    <MobileHeaderSlotProvider>
      <KhungUngDungNoiDung nguoiDung={nguoiDung}>{children}</KhungUngDungNoiDung>
    </MobileHeaderSlotProvider>
  );
}

function KhungUngDungNoiDung({
  nguoiDung,
  children,
}: {
  nguoiDung: NguoiDungHienTai;
  children: ReactNode;
}) {
  const mobileSlot = useMobileHeaderSlotContext();
  const pathname = usePathname();
  const router = useRouter();
  const prevPathnameRef = useRef<string | null>(null);
  const routeContentRef = useRef<HTMLDivElement | null>(null);
  const routeAnimsRef = useRef<Array<{ el: HTMLElement; anim: Animation }>>([]);
  const outgoingAnimRef = useRef<Animation | null>(null);
  const [pendingMenu, setPendingMenu] = useState<{ fromPath: string; targetHref: string } | null>(
    null,
  );
  const pendingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const queryClient = useQueryClient();
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useIsMounted();
  const laCheDoToi = mounted && resolvedTheme === 'dark';
  const sidebarThuGon = useGiaoDienStore((s) => s.sidebarThuGon);
  const toggleSidebar = useGiaoDienStore((s) => s.toggleSidebar);
  const mucHieuUng = useGiaoDienStore((s) => s.mucHieuUng);
  const setMucHieuUng = useGiaoDienStore((s) => s.setMucHieuUng);
  const xoayVongMucHieuUng = useGiaoDienStore((s) => s.xoayVongMucHieuUng);
  const bangTruotPhai = useGiaoDienStore((s) => s.bangTruotPhai);
  const toggleBangTruotPhai = useGiaoDienStore((s) => s.toggleBangTruotPhai);
  const kieuKinhHopThoai = useGiaoDienStore((s) => s.kieuKinhHopThoai);
  const xoayVongKieuKinhHopThoai = useGiaoDienStore((s) => s.xoayVongKieuKinhHopThoai);
  const boBieuTuong = useGiaoDienStore((s) => s.boBieuTuong);
  const setBoBieuTuong = useGiaoDienStore((s) => s.setBoBieuTuong);
  const moCauHinhHeThong = useGiaoDienStore((s) => s.moCauHinhHeThong);
  const dongCauHinhHeThong = useGiaoDienStore((s) => s.dongCauHinhHeThong);
  const moXuatBaoCao = useGiaoDienStore((s) => s.moXuatBaoCao);
  const batBangTruotPhai = mounted && bangTruotPhai;
  const kieuKinhHienThi: KieuKinhHopThoai = mounted ? kieuKinhHopThoai : 'mac-dinh';
  const thongTinKieuKinh = NHAN_KIEU_KINH_HOP_THOAI[kieuKinhHienThi];
  const boBieuTuongHienThi: BoBieuTuongGiaoDien = mounted ? boBieuTuong : 'kinh-mo';
  const thongTinBoBieuTuong = NHAN_BO_BIEU_TUONG[boBieuTuongHienThi];
  const thongTinMucHieuUng = NHAN_MUC_HIEU_UNG[mucHieuUng];

  const [hubPushState, setHubPushState] = useState<MobilePushState>('closed');
  const shellFrameRef = useRef<HTMLDivElement | null>(null);
  const [moMenuTaiKhoanDesktop, setMoMenuTaiKhoanDesktop] = useState(false);
  const dangMoHopThoaiTuMenuRef = useRef(false);
  const isCompactViewport = useIsCompactViewport();
  const [caiDatMounted, setCaiDatMounted] = useState(false);
  const [caiDatState, setCaiDatState] = useState<'open' | 'closing'>('open');
  const [caiDatLaManCon, setCaiDatLaManCon] = useState(false);
  const [caiDatReset, setCaiDatReset] = useState<{ seq: number; lichSu: ManCaiDatSidebar[] }>({
    seq: 0,
    lichSu: ['goc'],
  });
  const caiDatStackCtrlRef = useRef<CaiDatStackController | null>(null);
  const caiDatOpenRef = useRef(false);
  useEffect(() => {
    caiDatOpenRef.current = caiDatMounted && caiDatState === 'open';
  }, [caiDatMounted, caiDatState]);
  const btnTaiKhoanDesktopRef = useRef<HTMLButtonElement | null>(null);
  const btnCauHinhTopbarRef = useRef<HTMLButtonElement | null>(null);
  const btnCauHinhHeThongRef = useRef<HTMLButtonElement | null>(null);

  const ganRefNutCauHinhTopbar = useCallback((el: HTMLButtonElement | null) => {
    btnCauHinhTopbarRef.current = el;
    if (!btnCauHinhHeThongRef.current || !btnCauHinhHeThongRef.current.isConnected) {
      btnCauHinhHeThongRef.current = el;
    }
  }, []);

  const xuLyToggleCauHinhHeThong = useCallback(
    (triggerEl: HTMLButtonElement | null) => {
      btnCauHinhHeThongRef.current = triggerEl ?? btnCauHinhTopbarRef.current;
      if (useGiaoDienStore.getState().cauHinhHeThongMo) {
        dongCauHinhHeThong();
      } else {
        moCauHinhHeThong('goc');
      }
    },
    [dongCauHinhHeThong, moCauHinhHeThong],
  );
  const leftSheetPanelRef = useRef<HTMLDivElement | null>(null);
  const leftSheetOverlayRef = useRef<HTMLDivElement | null>(null);
  const caiDatTriggerRef = useRef<HTMLElement | null>(null);
  const [commandState, setCommandState] = useState<'closed' | 'open' | 'closing'>('closed');
  const [commandTuBanPhim, setCommandTuBanPhim] = useState(false);
  const commandMo = commandState === 'open';
  const commandClosing = commandState === 'closing';
  const commandOpenRef = useRef(false);
  const cmdInputRef = useRef<HTMLInputElement | null>(null);
  const cmdTriggerRef = useRef<HTMLElement | null>(null);
  const [boTraFocusCommand, setBoTraFocusCommand] = useState(false);
  const [mobileGlobalSearchPath, setMobileGlobalSearchPath] = useState<string | null>(null);
  const [tuKhoaLenh, setTuKhoaLenh] = useState('');
  const [chiSoLenhChon, setChiSoLenhChon] = useState(-1);
  const cmdListRef = useRef<HTMLDivElement | null>(null);
  const cmdItemRefs = useRef<Array<HTMLButtonElement | null>>([]);

  useEffect(() => {
    commandOpenRef.current = commandMo;
    if (commandMo) {
      if (
        document.activeElement instanceof HTMLElement &&
        document.activeElement !== document.body &&
        !document.activeElement.closest('.mac-cmd-surface')
      ) {
        cmdTriggerRef.current = document.activeElement;
      }
      return;
    }
    const target = cmdTriggerRef.current;
    cmdTriggerRef.current = null;
    if (!boTraFocusCommand && target && target.isConnected) {
      const raf = requestAnimationFrame(() => {
        if (target.isConnected) {
          target.focus({ preventScroll: true });
        }
      });
      return () => cancelAnimationFrame(raf);
    }
  }, [boTraFocusCommand, commandMo]);

  useEffect(() => {
    if (commandState !== 'closing') return;
    const uiLevel = document.documentElement.dataset.uiLevel;
    const closeDelay = commandTuBanPhim || uiLevel === '0' ? 0 : uiLevel === '1' ? 160 : 220;
    const timer = window.setTimeout(() => {
      setCommandState('closed');
      setTuKhoaLenh('');
      setChiSoLenhChon(-1);
    }, closeDelay);
    return () => window.clearTimeout(timer);
  }, [commandState, commandTuBanPhim]);

  const capNhatCommandMo = useCallback(
    (open: boolean, options?: { tuBanPhim?: boolean; boTraFocus?: boolean }) => {
      if (open) {
        setBoTraFocusCommand(false);
        setCommandTuBanPhim(Boolean(options?.tuBanPhim));
        setTuKhoaLenh('');
        setChiSoLenhChon(-1);
        setCommandState('open');
        return;
      }
      setBoTraFocusCommand(Boolean(options?.boTraFocus));
      setCommandState((prev) => (prev === 'open' ? 'closing' : prev));
    },
    [],
  );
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
  const splitBodyRef = useRef<HTMLDivElement | null>(null);
  const mainCanvasRef = useRef<HTMLElement | null>(null);
  const sidebarSettleTimerRef = useRef<number | null>(null);
  const prevSidebarThuGonRef = useRef<boolean | null>(null);
  const btnToggleSidebarRef = useRef<HTMLButtonElement | null>(null);

  // Đồng bộ vòng đời đẩy cột Split View Desktop (báo data-sidebar-animating để sân khấu 3D vẽ mượt 60 FPS không re-render React)
  useLayoutEffect(() => {
    if (prevSidebarThuGonRef.current === null) {
      prevSidebarThuGonRef.current = sidebarThuGon;
      return;
    }

    if (prevSidebarThuGonRef.current === sidebarThuGon) return;
    prevSidebarThuGonRef.current = sidebarThuGon;

    if (sidebarSettleTimerRef.current !== null) {
      window.clearTimeout(sidebarSettleTimerRef.current);
      sidebarSettleTimerRef.current = null;
    }

    const splitEl = splitBodyRef.current;
    const isDesktop = typeof window !== 'undefined' && window.innerWidth >= 1024;
    const isInstant =
      typeof document !== 'undefined' && document.documentElement.dataset.sidebarInstant === 'true';
    const isReduced =
      typeof window !== 'undefined' &&
      (document.documentElement.getAttribute('data-ui-level') === '0' ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches);

    const chotTrangThai = () => {
      if (sidebarSettleTimerRef.current !== null) {
        window.clearTimeout(sidebarSettleTimerRef.current);
        sidebarSettleTimerRef.current = null;
      }
      delete document.documentElement.dataset.sidebarAnimating;
      window.dispatchEvent(new CustomEvent('qltsbv:sidebar-settled'));
    };

    if (!splitEl || !isDesktop || isInstant || isReduced) {
      chotTrangThai();
      return;
    }

    document.documentElement.dataset.sidebarAnimating = 'true';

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
    const duration = !sidebarThuGon
      ? readMs('--duration-sidebar-open', 300)
      : readMs('--duration-sidebar-close', 250);

    const onTransitionEnd = (e: TransitionEvent) => {
      if (e.target !== splitEl || e.propertyName !== 'grid-template-columns') return;
      splitEl.removeEventListener('transitionend', onTransitionEnd);
      chotTrangThai();
    };

    splitEl.addEventListener('transitionend', onTransitionEnd);
    sidebarSettleTimerRef.current = window.setTimeout(() => {
      splitEl.removeEventListener('transitionend', onTransitionEnd);
      chotTrangThai();
    }, duration + 80);

    return () => {
      splitEl.removeEventListener('transitionend', onTransitionEnd);
      if (sidebarSettleTimerRef.current !== null) {
        window.clearTimeout(sidebarSettleTimerRef.current);
        sidebarSettleTimerRef.current = null;
      }
    };
  }, [sidebarThuGon]);

  const donSachChuyenTrang = useCallback(() => {
    outgoingAnimRef.current?.cancel();
    outgoingAnimRef.current = null;
    for (const item of routeAnimsRef.current) {
      item.anim.cancel();
      item.el.style.opacity = '';
      item.el.style.transform = '';
      item.el.style.willChange = '';
    }
    routeAnimsRef.current = [];
    const contentEl = routeContentRef.current;
    if (contentEl) {
      contentEl.style.opacity = '';
      contentEl.style.transform = '';
      contentEl.style.willChange = '';
    }
  }, []);

  useEffect(() => {
    return () => {
      if (sidebarSettleTimerRef.current !== null) {
        window.clearTimeout(sidebarSettleTimerRef.current);
        sidebarSettleTimerRef.current = null;
      }
      if (typeof document !== 'undefined') {
        delete document.documentElement.dataset.sidebarAnimating;
      }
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

  // Phản hồi tức thì 0ms khi bấm menu: làm ấm dữ liệu + viên thuốc trượt ngay + trang cũ đẩy nhẹ theo hướng chọn
  const batDauChuyenMenu = useCallback(
    (targetHref: string, huongNgang?: HuongChuyenDockMobile) => {
      if (!targetHref || targetHref === pathname) {
        xoaHuongDieuHuongRoute();
        return;
      }
      if (huongNgang) {
        danhDauHuongDieuHuong(huongNgang);
      } else {
        xoaHuongDieuHuongRoute();
      }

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
      if (isReduced) return;

      const styles = window.getComputedStyle(document.documentElement);
      const exitDuration = docMsCss(styles, '--duration-route-exit', 75);
      const easeSoftFade =
        styles.getPropertyValue('--ease-soft-fade').trim() ||
        'cubic-bezier(0.33, 1, 0.68, 1)';
      const easeOut =
        styles.getPropertyValue('--ease-out').trim() || 'cubic-bezier(0.23, 1, 0.32, 1)';

      // Phản hồi tức thì siêu nhẹ (không đẩy giật dọc ±8px treo khung trên Desktop; chỉ dịu nhẹ opacity để nối mượt sang trang mới)
      outgoingAnimRef.current?.cancel();
      const exitShiftX = huongNgang === 'forward' ? -14 : huongNgang === 'back' ? 14 : 0;

      const exitAnim = contentEl.animate(
        exitShiftX !== 0
          ? [
              { opacity: 1, transform: 'translate3d(0, 0, 0)' },
              { opacity: 0.78, transform: `translate3d(${exitShiftX}px, 0, 0)` },
            ]
          : [{ opacity: 1 }, { opacity: 0.88 }],
        {
          duration: exitDuration,
          easing: exitShiftX !== 0 ? easeOut : easeSoftFade,
          fill: 'forwards',
        },
      );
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
        btnCauHinhHeThongRef.current = btnCauHinhTopbarRef.current;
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

  const moHubMobile = useCallback(() => {
    dongCauHinhHeThong();
    setHubPushState('open');
  }, [dongCauHinhHeThong]);

  const dongHubMobile = useCallback(() => {
    setHubPushState((prev) => (prev === 'open' ? 'closing' : prev));
  }, []);

  const dongHubTuKeo = useCallback(() => {
    setHubPushState('closing');
  }, []);

  const toggleHubMobile = useCallback(() => {
    if (hubPushState === 'open') {
      setHubPushState('closing');
      return;
    }
    dongCauHinhHeThong();
    setHubPushState('open');
  }, [dongCauHinhHeThong, hubPushState]);

  useEffect(() => {
    if (hubPushState !== 'closing') return;
    const isLevel0 = document.documentElement.dataset.uiLevel === '0';
    const isReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isDesktop = window.innerWidth >= 1024;
    const frameEl = shellFrameRef.current;
    let daHoanTat = false;

    const hoanTatDong = () => {
      if (daHoanTat) return;
      daHoanTat = true;
      setHubPushState((prev) => (prev === 'closing' ? 'closed' : prev));
    };

    const onTransitionEnd = (e: TransitionEvent) => {
      if (e.target !== frameEl || e.propertyName !== 'transform') return;
      hoanTatDong();
    };

    if (frameEl && !isLevel0 && !isReduced && !isDesktop) {
      frameEl.addEventListener('transitionend', onTransitionEnd);
    }

    const fallbackMs = isDesktop || isLevel0 ? 0 : isReduced ? 140 : 290;
    const timer = window.setTimeout(hoanTatDong, fallbackMs);

    return () => {
      window.clearTimeout(timer);
      if (frameEl && !isLevel0 && !isReduced && !isDesktop) {
        frameEl.removeEventListener('transitionend', onTransitionEnd);
      }
    };
  }, [hubPushState]);

  useEffect(() => {
    if (!isCompactViewport && hubPushState !== 'closed') {
      const t = window.setTimeout(() => setHubPushState('closed'), 0);
      return () => window.clearTimeout(t);
    }
  }, [isCompactViewport, hubPushState]);

  // Làm ấm sẵn danh sách tài khoản song song & phiên đăng nhập trước khi mở Ngăn Cài đặt trái để trượt ra 0 khựng, 0 skeleton
  const lamAmCaiDatTrai = useCallback(() => {
    void queryClient
      .prefetchQuery({
        queryKey: TAI_KHOAN_PHIEN_QUERY_KEY,
        queryFn: async () => {
          const data = await goiApi<{
            danhSach?: Array<{
              id: string;
              tenDangNhap: string;
              hoTen: string;
              email: string;
              anhDaiDien?: string | null;
              laHienTai: boolean;
            }>;
            gioiHanToiDa?: number;
          }>('/xac-thuc/tai-khoan', { boQuaHopThoai403: true });
          return {
            danhSach: data.danhSach ?? [],
            gioiHanToiDa: data.gioiHanToiDa ?? 3,
          };
        },
        staleTime: 30_000,
      })
      .catch(() => undefined);
    void queryClient
      .prefetchQuery({
        queryKey: ['xac-thuc', 'phien'],
        queryFn: () => goiApi('/xac-thuc/phien-dang-nhap', { boQuaHopThoai403: true }),
        staleTime: 30_000,
      })
      .catch(() => undefined);
  }, [queryClient]);

  const moCaiDatSheet = useCallback((man: ManCaiDatSidebar = 'goc') => {
    dongCauHinhHeThong();
    lamAmCaiDatTrai();
    setHubPushState((prev) => (prev === 'open' ? 'closing' : prev));
    const lichSu: ManCaiDatSidebar[] =
      man === 'goc'
        ? ['goc']
        : man === 'email' || man === 'mat-khau' || man === 'mfa'
          ? ['goc', 'bao-mat', man]
          : ['goc', man];
    setCaiDatReset((prev) => ({ seq: prev.seq + 1, lichSu }));
    if (isCompactViewport) setCaiDatLaManCon(lichSu.length > 1);
    setCaiDatMounted(true);
    setCaiDatState('open');
  }, [dongCauHinhHeThong, isCompactViewport, lamAmCaiDatTrai]);

  const yeuCauMoCaiDatTrai = useGiaoDienStore((s) => s.yeuCauMoCaiDatTrai);
  const lastCaiDatReqSeqRef = useRef(0);
  useEffect(() => {
    if (!yeuCauMoCaiDatTrai || yeuCauMoCaiDatTrai.seq === lastCaiDatReqSeqRef.current) return;
    lastCaiDatReqSeqRef.current = yeuCauMoCaiDatTrai.seq;
    moCaiDatSheet(yeuCauMoCaiDatTrai.man);
  }, [yeuCauMoCaiDatTrai, moCaiDatSheet]);

  useEffect(() => {
    return useGiaoDienStore.subscribe((state, prevState) => {
      if (state.cauHinhHeThongMo && !prevState.cauHinhHeThongMo) {
        setHubPushState((prev) => (prev === 'open' ? 'closing' : prev));
        if (caiDatOpenRef.current) {
          setCaiDatState('closing');
        }
      }
    });
  }, []);

  const dongCaiDatSheet = useCallback(() => {
    setCaiDatState('closing');
  }, []);

  const quayLaiCaiDat = useCallback(() => {
    if (caiDatStackCtrlRef.current?.back()) {
      return;
    }
    setCaiDatState('closing');
  }, []);

  const datLaiCaiDatGoc = useCallback(() => {
    setCaiDatReset((prev) => ({ seq: prev.seq + 1, lichSu: ['goc'] }));
    setCaiDatLaManCon(false);
  }, []);

  useEffect(() => {
    if (!caiDatMounted || caiDatState !== 'closing') return;
    const isLevel0 = document.documentElement.dataset.uiLevel === '0';
    const isReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const panelEl = leftSheetPanelRef.current;
    let daHoanTat = false;

    const hoanTatDong = () => {
      if (daHoanTat) return;
      daHoanTat = true;
      setCaiDatMounted(false);
      setCaiDatLaManCon(false);
      setCaiDatReset((prev) => ({ seq: prev.seq + 1, lichSu: ['goc'] }));
      const savedTrigger = caiDatTriggerRef.current;
      caiDatTriggerRef.current = null;
      if (savedTrigger && savedTrigger.isConnected) {
        savedTrigger.focus({ preventScroll: true });
        return;
      }
      const isDesktop = typeof window !== 'undefined' && window.innerWidth >= 1024;
      if (isDesktop) {
        const target = useGiaoDienStore.getState().sidebarThuGon
          ? btnToggleSidebarRef.current
          : btnTaiKhoanDesktopRef.current;
        target?.focus({ preventScroll: true });
      }
    };

    const onTransitionEnd = (e: TransitionEvent) => {
      if (e.target !== panelEl) return;
      if (!isLevel0 && !isReduced && e.propertyName !== 'transform') return;
      hoanTatDong();
    };

    if (panelEl && !isLevel0) {
      panelEl.addEventListener('transitionend', onTransitionEnd);
    }

    const fallbackMs = isLevel0 ? 0 : isReduced ? 150 : 280;
    const timer = window.setTimeout(hoanTatDong, fallbackMs);

    return () => {
      window.clearTimeout(timer);
      if (panelEl && !isLevel0) {
        panelEl.removeEventListener('transitionend', onTransitionEnd);
      }
    };
  }, [caiDatMounted, caiDatState]);

  // Đưa tiêu điểm vào ngăn Cài đặt khi mở & bẫy tiêu điểm Tab / Shift+Tab chuẩn WCAG 2.2 AA
  useEffect(() => {
    if (!caiDatMounted || caiDatState !== 'open') return;
    if (
      document.activeElement instanceof HTMLElement &&
      document.activeElement !== document.body &&
      !leftSheetPanelRef.current?.contains(document.activeElement)
    ) {
      caiDatTriggerRef.current = document.activeElement;
    }
    const raf = requestAnimationFrame(() => {
      const panel = leftSheetPanelRef.current;
      if (!panel) return;
      if (panel.contains(document.activeElement)) return;
      const firstBtn = panel.querySelector<HTMLElement>(
        'button:not([disabled]):not([tabindex="-1"]), input:not([disabled]):not([tabindex="-1"])',
      );
      if (firstBtn) {
        firstBtn.focus({ preventScroll: true });
      } else {
        panel.focus({ preventScroll: true });
      }
    });

    const onKeyDown = (e: KeyboardEvent) => {
      if (
        document.querySelector(
          '[role="alertdialog"]:not([data-state="closed"]), .mac-dialog-shell:not([data-state="closed"]), [data-radix-popper-content-wrapper]:has([data-state="open"]), [data-tg-bottom-sheet="true"]:not([data-state="closed"])',
        )
      ) {
        return;
      }

      if (e.key === 'Tab') {
        const panel = leftSheetPanelRef.current;
        if (!panel) return;
        const focusables = Array.from(
          panel.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
          ),
        ).filter((el) => {
          if (el.getAttribute('tabindex') === '-1') return false;
          if (
            el.closest(
              '[inert], [aria-hidden="true"], [data-exiting="true"], [data-tab-exiting="true"]',
            )
          ) {
            return false;
          }
          const style = window.getComputedStyle(el);
          return style.display !== 'none' && style.visibility !== 'hidden';
        });

        if (focusables.length === 0) {
          e.preventDefault();
          panel.focus({ preventScroll: true });
          return;
        }

        const first = focusables[0]!;
        const last = focusables[focusables.length - 1]!;
        const active = document.activeElement as HTMLElement | null;

        if (e.shiftKey) {
          if (!active || !panel.contains(active) || active === panel || active === first) {
            e.preventDefault();
            last.focus();
          }
        } else if (!active || !panel.contains(active) || active === last) {
          e.preventDefault();
          first.focus();
        }
        return;
      }

      if (e.key !== 'Escape') return;
      e.preventDefault();
      e.stopPropagation();
      quayLaiCaiDat();
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('keydown', onKeyDown, true);
    };
  }, [caiDatMounted, caiDatState, quayLaiCaiDat, dongCaiDatSheet]);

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

  const coItNhatMotNguonThongBao =
    coQuyen(MA_QUYEN.TONG_QUAN_XEM) ||
    coQuyen(MA_QUYEN.DICH_VU_CNTT_XEM) ||
    coQuyen(MA_QUYEN.THIET_BI_CNTT_XEM);

  const nhomHienThi = NHOM_MENU.map((n) => ({
    ...n,
    muc: n.muc.filter((m) => {
      if (m.href === '/thong-bao') return coItNhatMotNguonThongBao;
      return laCheDoHienKhoa || coQuyen(m.quyen);
    }),
  })).filter((n) => n.muc.length > 0);

  const breadcrumbs =
    BREADCRUMB_MAP.find(([prefix]) => pathname.startsWith(prefix))?.[1] ?? [TEN_TRANG.TONG_QUAN];
  const tieuDeTrang = breadcrumbs[breadcrumbs.length - 1] ?? TEN_TRANG.TONG_QUAN;

  useEffect(() => {
    document.title = taoTieuDeTab(tieuDeTrang);
  }, [tieuDeTrang]);

  useEffect(() => {
    const BANG_CHUYEN_NHANH: Record<string, { href: string; quyen?: string }> = {
      t: { href: '/tong-quan', quyen: MA_QUYEN.TONG_QUAN_XEM },
      b: { href: '/thong-bao' },
      s: { href: '/giam-sat', quyen: MA_QUYEN.TONG_QUAN_XEM },
      d: { href: '/dich-vu-cntt', quyen: MA_QUYEN.DICH_VU_CNTT_XEM },
      m: { href: '/may-tinh', quyen: MA_QUYEN.MAY_TINH_XEM },
      c: { href: '/thiet-bi-cntt', quyen: MA_QUYEN.THIET_BI_CNTT_XEM },
      a: { href: '/tai-san', quyen: MA_QUYEN.TAI_SAN_XEM },
      k: { href: '/khoa-phong', quyen: MA_QUYEN.KHOA_PHONG_XEM },
      v: { href: '/vi-tri', quyen: MA_QUYEN.KHOA_PHONG_XEM },
      n: { href: '/nhom-tai-san', quyen: MA_QUYEN.TAI_SAN_XEM },
      u: { href: '/quan-tri/nguoi-dung', quyen: MA_QUYEN.NGUOI_DUNG_QUAN_LY },
      r: { href: '/quan-tri/vai-tro', quyen: MA_QUYEN.VAI_TRO_QUAN_LY },
      p: { href: '/quan-tri/phan-quyen', quyen: MA_QUYEN.VAI_TRO_QUAN_LY },
      l: { href: '/quan-tri/nhat-ky', quyen: MA_QUYEN.NHAT_KY_XEM },
      h: { href: '/ho-so' },
    };

    const onKeyDown = (e: KeyboardEvent) => {
      // Chrome autofill có thể phát sự kiện keydown không có thuộc tính key (undefined)
      if (typeof e.key !== 'string') return;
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
        dongHubMobile();
        if (caiDatOpenRef.current) setCaiDatState('closing');
        setMoBangPhimTat(false);
        capNhatCommandMo(!commandOpenRef.current, { tuBanPhim: true });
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

      // Ctrl+/ (Windows/Linux) / ⌘/: Mở / đóng Bảng phím tắt
      if (
        (e.ctrlKey || e.metaKey) &&
        !e.altKey &&
        !e.shiftKey &&
        (e.key === '/' || e.code === 'Slash')
      ) {
        e.preventDefault();
        e.stopPropagation();
        huyChoPhimG();
        if (commandOpenRef.current) capNhatCommandMo(false, { boTraFocus: true });
        setMoBangPhimTat((prev) => !prev);
        return;
      }

      // Ctrl+, (Windows/Linux) / ⌘,: Mở / đóng Cài đặt tài khoản
      if (
        (e.ctrlKey || e.metaKey) &&
        !e.altKey &&
        !e.shiftKey &&
        (e.key === ',' || e.code === 'Comma')
      ) {
        e.preventDefault();
        e.stopPropagation();
        huyChoPhimG();
        if (commandOpenRef.current) capNhatCommandMo(false, { boTraFocus: true });
        setMoBangPhimTat(false);
        if (caiDatOpenRef.current) {
          setCaiDatState('closing');
        } else {
          moCaiDatSheet('goc');
        }
        return;
      }

      // Ctrl+Shift+, (Windows/Linux) / ⌘⇧,: Mở / đóng Cấu hình hệ thống
      if (
        (e.ctrlKey || e.metaKey) &&
        !e.altKey &&
        e.shiftKey &&
        (e.key === '<' || e.key === ',' || e.code === 'Comma')
      ) {
        e.preventDefault();
        e.stopPropagation();
        huyChoPhimG();
        if (commandOpenRef.current) capNhatCommandMo(false, { boTraFocus: true });
        setMoBangPhimTat(false);
        if (coQuyen(MA_QUYEN.CAU_HINH_QUAN_LY)) {
          xuLyToggleCauHinhHeThong(null);
        } else if (laCheDoHienKhoa) {
          moThongBaoKhoa(
            MA_QUYEN.CAU_HINH_QUAN_LY,
            'Quản lý cấu hình hệ thống',
            '/quan-tri/cau-hinh',
          );
        }
        return;
      }

      // Ctrl+Shift+L (Windows/Linux) / ⌘⇧L: Chuyển nhanh chế độ Sáng / Tối
      if (
        (e.ctrlKey || e.metaKey) &&
        !e.altKey &&
        e.shiftKey &&
        (phim === 'l' || e.code === 'KeyL')
      ) {
        e.preventDefault();
        e.stopPropagation();
        huyChoPhimG();
        setTheme(laCheDoToi ? 'light' : 'dark');
        return;
      }

      // Ctrl+[ và Ctrl+] (Windows/Linux) / ⌘[ và ⌘]: Quay lại / Đi tới trang trong lịch sử
      if (
        (e.ctrlKey || e.metaKey) &&
        !e.altKey &&
        !e.shiftKey &&
        (e.key === '[' || e.code === 'BracketLeft')
      ) {
        if (dangNhapLieu(e.target) || coOverlayDangMo()) return;
        e.preventDefault();
        e.stopPropagation();
        huyChoPhimG();
        danhDauHuongDieuHuong('back');
        router.back();
        return;
      }

      if (
        (e.ctrlKey || e.metaKey) &&
        !e.altKey &&
        !e.shiftKey &&
        (e.key === ']' || e.code === 'BracketRight')
      ) {
        if (dangNhapLieu(e.target) || coOverlayDangMo()) return;
        e.preventDefault();
        e.stopPropagation();
        huyChoPhimG();
        danhDauHuongDieuHuong('forward');
        router.forward();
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
          if (dich.href === '/ho-so') {
            e.preventDefault();
            moCaiDatSheet('goc');
          } else if (dich.href === '/thong-bao') {
            if (coItNhatMotNguonThongBao) {
              e.preventDefault();
              batDauChuyenMenu(dich.href);
              router.push(dich.href);
            }
          } else if (coQuyen(dich.quyen)) {
            e.preventDefault();
            batDauChuyenMenu(dich.href);
            router.push(dich.href);
          } else if (laCheDoHienKhoa && dich.quyen) {
            e.preventDefault();
            moThongBaoKhoa(
              dich.quyen,
              `Mở trang ${timTenManHinhTheoDuongDan(dich.href)}`,
              dich.href,
            );
          }
        }
        return;
      }

      // Phím /: nhảy nhanh vào ô tìm kiếm của trang hiện tại, hoặc mở Spotlight
      if (e.key === '/' && !e.shiftKey) {
        e.preventDefault();
        if (!timVaFocusOTimKiem()) {
          capNhatCommandMo(true, { tuBanPhim: true });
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
    capNhatCommandMo,
    coItNhatMotNguonThongBao,
    coQuyen,
    dongHubMobile,
    huyChoPhimG,
    laCheDoHienKhoa,
    laCheDoToi,
    moBangPhimTat,
    moCaiDatSheet,
    moThongBaoKhoa,
    router,
    setTheme,
    xuLyToggleCauHinhHeThong,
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
  const [moThemTaiKhoan, setMoThemTaiKhoan] = useState(false);
  const [dangDangXuat, setDangDangXuat] = useState(false);
  const dangDangXuatRef = useRef(false);

  const mobileGlobalSearchOpen = isCompactViewport && mobileGlobalSearchPath === pathname;

  const {
    danhSach: danhSachTaiKhoanPhien,
    daDatGioiHan: daDatGioiHanTaiKhoan,
    soTaiKhoanKhac,
    dangChuyenId,
    dangXuLyBatKy: dangXuLyTaiKhoan,
    chuyenTaiKhoan,
    apDungNguoiDungMoi,
  } = useTaiKhoanPhien({
    enabled:
      caiDatMounted ||
      moMenuTaiKhoanDesktop ||
      moXacNhanDangXuat ||
      commandMo ||
      mobileGlobalSearchOpen,
  });

  useEffect(() => {
    return dangKyDongBoTaiKhoanLienTab((suKien) => {
      datLaiTrangThaiPhienApi();
      if (suKien.loai === 'DANG_XUAT') {
        xoaCookiePhienClient();
        queryClient.clear();
        router.replace('/dang-nhap');
      } else {
        xoaTatCaBanNhapForm();
        datLaiCaiDatGoc();
        useGiaoDienStore.getState().dongCauHinhHeThong();
        useGiaoDienStore.getState().dongXuatBaoCao();
        const laQueryNghiepVu = (q: { queryKey: readonly unknown[] }) =>
          q.queryKey[0] !== NGUOI_DUNG_QUERY_KEY[0];
        queryClient.removeQueries({
          type: 'inactive',
          predicate: laQueryNghiepVu,
        });
        void queryClient.invalidateQueries({ queryKey: NGUOI_DUNG_QUERY_KEY });
        void queryClient.invalidateQueries({ queryKey: TAI_KHOAN_PHIEN_QUERY_KEY });
        void queryClient.resetQueries({
          type: 'active',
          predicate: laQueryNghiepVu,
        });
      }
    });
  }, [datLaiCaiDatGoc, queryClient, router]);

  async function xuLyDangXuat() {
    if (dangDangXuatRef.current) return;
    dangDangXuatRef.current = true;
    setDangDangXuat(true);
    try {
      const res = await goiApi<KetQuaDangXuat>('/xac-thuc/dang-xuat', {
        method: 'POST',
        boQuaHopThoai403: true,
      });
      if (res?.daChuyenSang) {
        setMoXacNhanDangXuat(false);
        datLaiCaiDatGoc();
        useGiaoDienStore.getState().dongXuatBaoCao();
        if (!res.daChuyenSang.quyen.includes(MA_QUYEN.CAU_HINH_QUAN_LY)) {
          useGiaoDienStore.getState().dongCauHinhHeThong();
        }
        const ndMoi = await apDungNguoiDungMoi(res.daChuyenSang);
        thongBao.thanhCong('Đã đăng xuất khỏi phiên hiện tại.', {
          description: `Đang sử dụng tài khoản @${ndMoi.tenDangNhap}.`,
        });
        return;
      }
    } catch {
      // Bo qua loi mang khi xoa phien cuc bo
    } finally {
      dangDangXuatRef.current = false;
      setDangDangXuat(false);
    }
    thongBao.thongTin('Đã đăng xuất khỏi phiên hiện tại.');
    xoaCookiePhienClient();
    phatDongBoTaiKhoanLienTab({ loai: 'DANG_XUAT', nguoiDungId: nguoiDung?.id ?? null });
    queryClient.clear();
    router.replace('/dang-nhap');
  }

  const dieuHuongTimKiemOmni = useCallback(
    (duongDan: string, tuKhoaTuyChinh?: string) => {
      const q = (tuKhoaTuyChinh ?? tuKhoaLenh).trim();
      capNhatCommandMo(false, { boTraFocus: true });
      lamAmMenu(duongDan);
      if (q) {
        phatSuKienTimKiemOmni(duongDan, q);
        router.push(`${duongDan}?timKiem=${encodeURIComponent(q)}`);
      } else {
        router.push(duongDan);
      }
    },
    [capNhatCommandMo, lamAmMenu, router, tuKhoaLenh],
  );

  const timNhanhMayTinh = useCallback(() => {
    dieuHuongTimKiemOmni('/may-tinh');
  }, [dieuHuongTimKiemOmni]);

  const tatCaMucChoPhep = nhomHienThi.flatMap((g) => g.muc);
  const canDanhSachLenh = commandMo || commandClosing || mobileGlobalSearchOpen;
  const tuKhoaDaCat = canDanhSachLenh ? tuKhoaLenh.trim() : '';
  const tuKhoaChuan = tuKhoaDaCat ? boDauTimNhanh(tuKhoaDaCat) : '';
  const khopTuKhoa = (vanBan: string) =>
    !tuKhoaChuan || boDauTimNhanh(vanBan).includes(tuKhoaChuan);
  const cacTaiKhoanPhu = danhSachTaiKhoanPhien.filter((tk) => !tk.laHienTai);
  const { ketQua: ketQuaTrucTiep, dangTai: dangTaiTimKiem } = useTimKiemToanHeThong({
    enabled: commandMo || mobileGlobalSearchOpen,
    tuKhoa: tuKhoaLenh,
    coQuyen,
  });

  type HanhDongLenhNhanh =
    | { readonly loai: 'direct'; readonly href: string }
    | { readonly loai: 'omni'; readonly duongDan: string; readonly tuKhoa?: string }
    | {
        readonly loai: 'route';
        readonly href: string;
        readonly nhan: string;
        readonly quyen?: string;
        readonly biKhoa: boolean;
      }
    | { readonly loai: 'them-may'; readonly biKhoa: boolean }
    | { readonly loai: 'chuyen-tk'; readonly tkId: string }
    | { readonly loai: 'them-tk' }
    | { readonly loai: 'doi-giao-dien' }
    | { readonly loai: 'cai-dat' }
    | { readonly loai: 'cau-hinh'; readonly biKhoa: boolean }
    | { readonly loai: 'xuat-bao-cao' }
    | { readonly loai: 'phim-tat' };

  interface MucLenhNhanh {
    readonly id: string;
    readonly nhom: string;
    readonly nhan: string;
    readonly moTa?: string;
    readonly icon: ComponentType<MacIconProps>;
    readonly phimGoiY?: string;
    readonly hanhDong: HanhDongLenhNhanh;
  }

  const thucThiLenh = useCallback(
    (muc: MucLenhNhanh) => {
      const hd = muc.hanhDong;
      switch (hd.loai) {
        case 'direct':
          capNhatCommandMo(false, { boTraFocus: true });
          lamAmMenu(hd.href);
          router.push(hd.href);
          return;
        case 'omni':
          dieuHuongTimKiemOmni(hd.duongDan, hd.tuKhoa);
          return;
        case 'route':
          capNhatCommandMo(false, { boTraFocus: true });
          if (hd.biKhoa && hd.quyen) {
            moThongBaoKhoa(hd.quyen, `Truy cập trang ${hd.nhan}`, hd.href);
            return;
          }
          lamAmMenu(hd.href);
          router.push(hd.href);
          return;
        case 'them-may':
          capNhatCommandMo(false, { boTraFocus: true });
          if (hd.biKhoa) {
            moThongBaoKhoa(
              [MA_QUYEN.TAI_SAN_THEM, MA_QUYEN.MAY_TINH_XEM],
              'Thêm máy tính mới',
              '/may-tinh?taoMoi=1',
            );
            return;
          }
          router.push('/may-tinh?taoMoi=1');
          return;
        case 'chuyen-tk':
          capNhatCommandMo(false, { boTraFocus: true });
          void chuyenTaiKhoan(hd.tkId, () => {
            datLaiCaiDatGoc();
            useGiaoDienStore.getState().dongCauHinhHeThong();
          });
          return;
        case 'them-tk':
          capNhatCommandMo(false, { boTraFocus: true });
          setMoThemTaiKhoan(true);
          return;
        case 'doi-giao-dien':
          capNhatCommandMo(false);
          setTheme(laCheDoToi ? 'light' : 'dark');
          return;
        case 'cai-dat':
          capNhatCommandMo(false, { boTraFocus: true });
          moCaiDatSheet('goc');
          return;
        case 'cau-hinh':
          capNhatCommandMo(false, { boTraFocus: true });
          if (hd.biKhoa) {
            moThongBaoKhoa(
              MA_QUYEN.CAU_HINH_QUAN_LY,
              'Quản lý cấu hình hệ thống',
              '/quan-tri/cau-hinh',
            );
            return;
          }
          moCauHinhHeThong('goc');
          return;
        case 'xuat-bao-cao':
          capNhatCommandMo(false, { boTraFocus: true });
          moXuatBaoCao();
          return;
        case 'phim-tat':
          capNhatCommandMo(false, { boTraFocus: true });
          setMoBangPhimTat(true);
          return;
      }
    },
    [
      capNhatCommandMo,
      chuyenTaiKhoan,
      dieuHuongTimKiemOmni,
      laCheDoToi,
      lamAmMenu,
      moCaiDatSheet,
      moCauHinhHeThong,
      moThongBaoKhoa,
      moXuatBaoCao,
      router,
      datLaiCaiDatGoc,
      setMoBangPhimTat,
      setMoThemTaiKhoan,
      setTheme,
    ],
  );

  const danhSachLenh: MucLenhNhanh[] = !canDanhSachLenh
    ? []
    : [
    ...(tuKhoaDaCat
      ? ketQuaTrucTiep.map<MucLenhNhanh>((kq) => ({
          id: kq.id,
          nhom: kq.nhom,
          nhan: kq.nhan,
          moTa: kq.moTa,
          icon: ICON_KET_QUA_TIM_KIEM[kq.loai],
          phimGoiY: kq.nhanPhu,
          hanhDong: kq.hanhDong,
        }))
      : []),
    ...nhomHienThi.flatMap((group) =>
      group.muc
        .filter((m) =>
          khopTuKhoa(`${m.nhan} ${group.nhom} ${TU_KHOA_MO_RONG_TRANG[m.href] ?? ''}`),
        )
        .map((m) => {
          const biKhoa = !coQuyen(m.quyen);
          return {
            id: m.href,
            nhom: group.nhom === NHOM_DIEU_HUONG.CHUNG ? 'Gợi ý' : group.nhom,
            nhan: m.nhan,
            icon: biKhoa ? Lock : m.icon,
            phimGoiY: biKhoa ? 'Khóa' : undefined,
            hanhDong: {
              loai: 'route',
              href: m.href,
              nhan: m.nhan,
              quyen: m.quyen,
              biKhoa,
            } as const,
          };
        }),
    ),
    ...(khopTuKhoa('Thêm máy tính mới tạo mới')
      ? coQuyen(MA_QUYEN.TAI_SAN_THEM) && coQuyen(MA_QUYEN.MAY_TINH_XEM)
        ? [
            {
              id: 'them-may-tinh-nhanh',
              nhom: 'Tiện ích',
              nhan: 'Thêm máy tính',
              icon: Plus,
              hanhDong: { loai: 'them-may', biKhoa: false } as const,
            },
          ]
        : laCheDoHienKhoa
          ? [
              {
                id: 'them-may-tinh-nhanh',
                nhom: 'Tiện ích',
                nhan: 'Thêm máy tính',
                icon: Lock,
                phimGoiY: 'Khóa',
                hanhDong: { loai: 'them-may', biKhoa: true } as const,
              },
            ]
          : []
      : []),
    ...cacTaiKhoanPhu
      .filter((tk) => khopTuKhoa(`Chuyển tài khoản ${tk.hoTen} ${tk.tenDangNhap}`))
      .map((tk) => ({
        id: `chuyen-tk-${tk.id}`,
        nhom: 'Tiện ích',
        nhan: `Chuyển sang @${tk.tenDangNhap} (${tk.hoTen})`,
        icon: UsersRound,
        hanhDong: { loai: 'chuyen-tk', tkId: tk.id } as const,
      })),
    ...(!daDatGioiHanTaiKhoan && khopTuKhoa('Thêm tài khoản song song đăng nhập phụ')
      ? [
          {
            id: 'them-tai-khoan-song-song',
            nhom: 'Tiện ích',
            nhan: 'Thêm tài khoản song song',
            icon: UserPlus,
            hanhDong: { loai: 'them-tk' } as const,
          },
        ]
      : []),
    ...(khopTuKhoa('Chế độ tối sáng giao diện màu nền dark light mode')
      ? [
          {
            id: 'chuyen-sang-toi',
            nhom: 'Tiện ích',
            nhan: laCheDoToi ? 'Chuyển sang giao diện Sáng' : 'Chuyển sang giao diện Tối',
            icon: laCheDoToi ? Sun : Moon,
            hanhDong: { loai: 'doi-giao-dien' } as const,
          },
        ]
      : []),
    ...(khopTuKhoa('Cài đặt tài khoản hồ sơ bảo mật giao diện mật khẩu mfa phiên')
      ? [
          {
            id: 'mo-cai-dat-tai-khoan',
            nhom: 'Tiện ích',
            nhan: 'Cài đặt',
            icon: UserCheck,
            hanhDong: { loai: 'cai-dat' } as const,
          },
        ]
      : []),
    ...(coQuyen(MA_QUYEN.KHOA_PHONG_XEM) &&
    (coQuyen(MA_QUYEN.MAY_TINH_XEM) ||
      coQuyen(MA_QUYEN.DICH_VU_CNTT_XEM) ||
      coQuyen(MA_QUYEN.TAI_SAN_XEM)) &&
    khopTuKhoa(
      'Xuất báo cáo excel xlsx tổng hợp khoa phòng hạ tầng máy tính hệ điều hành tài khoản cntt cskh',
    )
      ? [
          {
            id: 'xuat-bao-cao-tong-hop',
            nhom: 'Tiện ích',
            nhan: 'Xuất báo cáo',
            icon: FileSpreadsheet,
            hanhDong: { loai: 'xuat-bao-cao' } as const,
          },
        ]
      : []),
    ...(khopTuKhoa(
      'Cấu hình hệ thống cài đặt hệ thống bảo mật mật khẩu mặc định zabbix smtp nhắc hạn ram bảo hành',
    )
      ? coQuyen(MA_QUYEN.CAU_HINH_QUAN_LY)
        ? [
            {
              id: 'mo-cai-dat-he-thong',
              nhom: 'Tiện ích',
              nhan: TEN_TRANG.CAU_HINH_DAY_DU,
              icon: Settings2,
              hanhDong: { loai: 'cau-hinh', biKhoa: false } as const,
            },
          ]
        : laCheDoHienKhoa
          ? [
              {
                id: 'mo-cai-dat-he-thong',
                nhom: 'Tiện ích',
                nhan: TEN_TRANG.CAU_HINH_DAY_DU,
                icon: Lock,
                phimGoiY: 'Khóa',
                hanhDong: { loai: 'cau-hinh', biKhoa: true } as const,
              },
            ]
          : []
      : []),
    ...(khopTuKhoa('Phím tắt bàn phím shortcut')
      ? [
          {
            id: 'mo-bang-phim-tat',
            nhom: 'Tiện ích',
            nhan: 'Bảng phím tắt',
            icon: Keyboard,
            hanhDong: { loai: 'phim-tat' } as const,
          },
        ]
      : []),
    ...(tuKhoaDaCat
      ? [
          ...(coQuyen(MA_QUYEN.MAY_TINH_XEM)
            ? [
                {
                  id: 'tim-may-tinh',
                  nhom: 'Lọc tại trang',
                  nhan: `Tìm máy tính "${tuKhoaDaCat}"`,
                  icon: Monitor,
                  hanhDong: { loai: 'omni', duongDan: '/may-tinh' } as const,
                },
              ]
            : []),
          ...(coQuyen(MA_QUYEN.THIET_BI_CNTT_XEM)
            ? [
                {
                  id: 'tim-thiet-bi-cntt',
                  nhom: 'Lọc tại trang',
                  nhan: `Tìm thiết bị CNTT "${tuKhoaDaCat}"`,
                  icon: ServerCog,
                  hanhDong: { loai: 'omni', duongDan: '/thiet-bi-cntt' } as const,
                },
              ]
            : []),
          ...(coQuyen(MA_QUYEN.TAI_SAN_XEM)
            ? [
                {
                  id: 'tim-tai-san',
                  nhom: 'Lọc tại trang',
                  nhan: `Tìm tài sản "${tuKhoaDaCat}"`,
                  icon: ChartColumn,
                  hanhDong: { loai: 'omni', duongDan: '/tai-san' } as const,
                },
              ]
            : []),
          ...(coQuyen(MA_QUYEN.DICH_VU_CNTT_XEM)
            ? [
                {
                  id: 'tim-dich-vu-cntt',
                  nhom: 'Lọc tại trang',
                  nhan: `Tìm dịch vụ / nhân viên "${tuKhoaDaCat}"`,
                  icon: BriefcaseBusiness,
                  hanhDong: { loai: 'omni', duongDan: '/dich-vu-cntt' } as const,
                },
              ]
            : []),
          ...(coQuyen(MA_QUYEN.KHOA_PHONG_XEM)
            ? [
                {
                  id: 'tim-vi-tri',
                  nhom: 'Lọc tại trang',
                  nhan: `Tìm vị trí / phòng "${tuKhoaDaCat}"`,
                  icon: MapPin,
                  hanhDong: { loai: 'omni', duongDan: '/vi-tri' } as const,
                },
              ]
            : []),
          ...(coQuyen(MA_QUYEN.TONG_QUAN_XEM)
            ? [
                {
                  id: 'tim-giam-sat',
                  nhom: 'Lọc tại trang',
                  nhan: `Tìm máy chủ giám sát "${tuKhoaDaCat}"`,
                  icon: Radar,
                  hanhDong: { loai: 'omni', duongDan: '/giam-sat' } as const,
                },
              ]
            : []),
          ...(coQuyen(MA_QUYEN.NGUOI_DUNG_QUAN_LY)
            ? [
                {
                  id: 'tim-nguoi-dung',
                  nhom: 'Lọc tại trang',
                  nhan: `Tìm tài khoản "${tuKhoaDaCat}"`,
                  icon: UsersRound,
                  hanhDong: { loai: 'omni', duongDan: '/quan-tri/nguoi-dung' } as const,
                },
              ]
            : []),
          ...(coQuyen(MA_QUYEN.VAI_TRO_QUAN_LY)
            ? [
                {
                  id: 'tim-phan-quyen',
                  nhom: 'Lọc tại trang',
                  nhan: `Tìm quyền hạn "${tuKhoaDaCat}"`,
                  icon: KeyRound,
                  hanhDong: { loai: 'omni', duongDan: '/quan-tri/phan-quyen' } as const,
                },
              ]
            : []),
          ...(coQuyen(MA_QUYEN.NHAT_KY_XEM)
            ? [
                {
                  id: 'tim-nhat-ky',
                  nhom: 'Lọc tại trang',
                  nhan: `Tra cứu nhật ký "${tuKhoaDaCat}"`,
                  icon: FileClock,
                  hanhDong: { loai: 'omni', duongDan: '/quan-tri/nhat-ky' } as const,
                },
              ]
            : []),
        ]
      : []),
  ];
  const chiSoLenhHopLe =
    danhSachLenh.length > 0 && chiSoLenhChon >= 0
      ? Math.min(chiSoLenhChon, danhSachLenh.length - 1)
      : -1;

  useEffect(() => {
    if (!commandMo || chiSoLenhHopLe < 0) return;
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

  // Chuyển cảnh nguyên khối 1 nhịp duy nhất 100% GPU WAAPI chuẩn Telegram/macOS
  // (không tách dải đa tầng gây giãn/co khe giữa tiêu đề - thanh tìm kiếm - bảng dữ liệu, scale(1) tuyệt đối, 0 phá sticky)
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
    capNhatTrangThaiCuonHeader(mobileHeaderRef.current, false);
    if (typeof window !== 'undefined' && window.scrollY !== 0) {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }

    donSachChuyenTrang();

    const contentEl = routeContentRef.current;
    if (!contentEl || typeof contentEl.animate !== 'function') return;

    const isLevel0 = document.documentElement.getAttribute('data-ui-level') === '0';
    const isReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    contentEl.dataset.routeMotion = kieu;
    contentEl.dataset.routeBands = '1';
    danhDauDaDanDungRoute([contentEl]);
    if (isLevel0) return;

    const styles = window.getComputedStyle(document.documentElement);
    const laManNho = typeof window !== 'undefined' && window.innerWidth < 1024;
    const laChuyenDoc = kieu === 'menu-down' || kieu === 'menu-up' || kieu === 'menu-fade';
    const laChuyenSauMobile =
      laManNho && !laChuyenDoc && (laDuongDanChiTietCon(prevPath) || laDuongDanChiTietCon(pathname));
    const durationRouteSlide =
      laManNho && !laChuyenDoc
        ? Math.max(240, docMsCss(styles, '--duration-route-nav', 220))
        : docMsCss(styles, '--duration-route-slide', 175);
    const durationRouteFade =
      laManNho && !laChuyenDoc
        ? Math.max(200, docMsCss(styles, '--duration-route-fade', 200))
        : docMsCss(styles, '--duration-route-fade', 200);
    const durationReduced = docMsCss(styles, '--duration-reduced-in', 140);
    const offsetY = docSoCss(styles, '--motion-route-offset-y', 8);
    const offsetX = laManNho
      ? laChuyenSauMobile
        ? 44
        : 24
      : docSoCss(styles, '--motion-route-offset-x', 16);
    const easeRouteMove =
      laManNho && !laChuyenDoc
        ? styles.getPropertyValue('--ease-panel').trim() || 'cubic-bezier(0.22, 1, 0.36, 1)'
        : styles.getPropertyValue('--ease-slide-land').trim() ||
          'cubic-bezier(0.25, 0.46, 0.45, 0.94)';
    const easeSoftFade =
      styles.getPropertyValue('--ease-soft-fade').trim() ||
      'cubic-bezier(0.33, 1, 0.68, 1)';
    const easeOut =
      styles.getPropertyValue('--ease-out').trim() || 'cubic-bezier(0.23, 1, 0.32, 1)';

    const startTr =
      kieu === 'drill-forward' && offsetX > 0
        ? `translate3d(${offsetX}px, 0, 0)`
        : kieu === 'drill-back' && offsetX > 0
          ? `translate3d(-${offsetX}px, 0, 0)`
          : kieu === 'menu-up' && offsetY > 0
            ? `translate3d(0, -${offsetY}px, 0)`
            : kieu === 'menu-down' && offsetY > 0
              ? `translate3d(0, ${offsetY}px, 0)`
              : null;

    const startOpacity = laManNho && !laChuyenDoc ? 0.35 : 0.28;

    const activeAnims: Animation[] = [];
    if (isReduced || !startTr) {
      activeAnims.push(
        contentEl.animate([{ opacity: isReduced ? 0.15 : startOpacity }, { opacity: 1 }], {
          duration: isReduced ? durationReduced : durationRouteFade,
          easing: isReduced ? easeOut : easeSoftFade,
          fill: 'backwards',
        }),
      );
    } else {
      activeAnims.push(
        contentEl.animate(
          [{ transform: startTr }, { transform: 'translate3d(0, 0, 0)' }],
          {
            duration: durationRouteSlide,
            easing: easeRouteMove,
            fill: 'backwards',
          },
        ),
      );
      activeAnims.push(
        contentEl.animate([{ opacity: startOpacity }, { opacity: 1 }], {
          duration: durationRouteFade,
          easing: easeSoftFade,
          fill: 'backwards',
        }),
      );
    }

    routeAnimsRef.current = activeAnims.map((anim) => ({ el: contentEl, anim }));
    void Promise.all(activeAnims.map((a) => a.finished))
      .then(() => {
        const animSet = new Set(activeAnims);
        routeAnimsRef.current = routeAnimsRef.current.filter((item) => !animSet.has(item.anim));
      })
      .catch(() => {
        // Đã bị ngắt bởi lượt chuyển menu tiếp theo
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
    let resizeRaf: number | null = null;
    let restoreRaf: number | null = null;
    const ro = new ResizeObserver(() => {
      if (resizeRaf !== null) return;
      resizeRaf = requestAnimationFrame(() => {
        resizeRaf = null;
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
        if (restoreRaf !== null) cancelAnimationFrame(restoreRaf);
        restoreRaf = requestAnimationFrame(() => {
          restoreRaf = null;
          if (pillDesktopRef.current) {
            pillDesktopRef.current.style.transition = '';
          }
        });
      });
    });
    ro.observe(nav);
    return () => {
      if (resizeRaf !== null) cancelAnimationFrame(resizeRaf);
      if (restoreRaf !== null) cancelAnimationFrame(restoreRaf);
      ro.disconnect();
    };
  }, []);

  const laTrangChiTiet = laDuongDanChiTietCon(pathname);
  const drillHeaderMobile = mobileSlot?.drillHeader ?? null;
  const laCheDoQuayLaiMobile = laTrangChiTiet || Boolean(drillHeaderMobile);

  const coQuyenCauHinhHeThong = coQuyen(MA_QUYEN.CAU_HINH_QUAN_LY);
  const hienMucCauHinhHeThong = coQuyenCauHinhHeThong || laCheDoHienKhoa;
  const coNhomQuanTri = nhomHienThi.some((n) => n.nhom === NHOM_DIEU_HUONG.QUAN_TRI);

  const mucCauHinhHeThongDesktop = !hienMucCauHinhHeThong ? null : !coQuyenCauHinhHeThong ? (
    <li key="cau-hinh-he-thong">
      <button
        type="button"
        onClick={() => {
          moThongBaoKhoa(
            MA_QUYEN.CAU_HINH_QUAN_LY,
            'Quản lý cấu hình hệ thống',
            '/quan-tri/cau-hinh',
          );
        }}
        title={`Chưa được cấp quyền "${layThongTinQuyenHienThi(MA_QUYEN.CAU_HINH_QUAN_LY).tenQuyen}"`}
        aria-label={`${TEN_TRANG.CAU_HINH_DAY_DU} (Chưa được cấp quyền)`}
        className="relative z-10 flex h-[38px] w-full items-center gap-3 rounded-full px-3 text-[length:var(--text-nav)] font-medium text-[var(--text-primary)] opacity-80 transition-[background-color,opacity] duration-[var(--duration-fast)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--sidebar-item-hover)] [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-100 cursor-pointer"
      >
        <Settings2 className="h-[21px] w-[21px] shrink-0" aria-hidden="true" />
        <span className="flex min-w-0 flex-1 items-center justify-between gap-2">
          <span className="truncate">{TEN_TRANG.CAU_HINH_DAY_DU}</span>
          <Lock className="h-3.5 w-3.5 shrink-0 opacity-80" aria-hidden="true" />
        </span>
      </button>
    </li>
  ) : (
    <MucCauHinhHeThongSidebar
      key="cau-hinh-he-thong"
      onPrefetch={() => lamAmMenu('/quan-tri/cau-hinh')}
      onToggle={xuLyToggleCauHinhHeThong}
    />
  );

  const noiDungSidebarDesktop = (
    <div className="flex h-full flex-col bg-[var(--bg-shell)]">
      {/* Danh sách điều hướng chuẩn Split View macOS 27 — mục chọn dạng viên thuốc rounded-full */}
      <nav
        ref={navDesktopRef}
        aria-label="Điều hướng chính"
        className="mac-scroll-clean relative flex flex-1 flex-col gap-1.5 overflow-y-auto overscroll-contain p-3"
      >
        <span
          ref={pillDesktopRef}
          aria-hidden="true"
          style={{ opacity: 0 }}
          className="mac-sliding-thumb pointer-events-none absolute left-3 right-3 top-0 h-[38px] rounded-full bg-[var(--sidebar-item-active)] transition-[transform,opacity] duration-[var(--duration-route-nav)] ease-[var(--ease-panel)] motion-reduce:transition-none"
        />
        {nhomHienThi.map((nhom) => (
          <section key={nhom.nhom} aria-label={nhom.nhom}>
            <ul className="space-y-1.5">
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
                          if (muc.quyen) {
                            moThongBaoKhoa(muc.quyen, `Truy cập trang ${muc.nhan}`, muc.href);
                          }
                        }}
                        title={
                          muc.quyen
                            ? `Chưa được cấp quyền "${layThongTinQuyenHienThi(muc.quyen).tenQuyen}"`
                            : 'Chưa được cấp quyền'
                        }
                        aria-label={`${muc.nhan} (Chưa được cấp quyền)`}
                        className="relative z-10 flex h-[38px] w-full items-center gap-3 rounded-full px-3 text-[length:var(--text-nav)] font-medium text-[var(--text-primary)] opacity-80 transition-[background-color,opacity] duration-[var(--duration-fast)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--sidebar-item-hover)] [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-100 cursor-pointer"
                      >
                        <Icon className="h-[21px] w-[21px] shrink-0" aria-hidden="true" />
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
                      ref={(el) => {
                        linkDesktopRefs.current[muc.href] = el;
                      }}
                      href={muc.href}
                      onMouseEnter={() => lamAmMenu(muc.href)}
                      onPointerDown={() => lamAmMenu(muc.href)}
                      onFocus={() => lamAmMenu(muc.href)}
                      onClick={() => {
                        batDauChuyenMenu(muc.href);
                      }}
                      aria-current={active ? 'page' : undefined}
                      className={cn(
                        'mac-btn-glass-press relative z-10 flex h-[38px] items-center gap-3 rounded-full px-3 text-[length:var(--text-nav)] font-medium transition-[background-color,transform] duration-[var(--duration-fast)] ease-[var(--ease-out)]',
                        active
                          ? 'text-[var(--text-primary)] font-semibold bg-[var(--sidebar-item-active)] [[data-sliding="true"]_&]:bg-transparent'
                          : 'text-[var(--text-primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--sidebar-item-hover)]',
                      )}
                    >
                      <Icon
                        filled={active}
                        className="h-[21px] w-[21px] shrink-0"
                        aria-hidden="true"
                      />
                      <span className="min-w-0 flex-1 truncate">{muc.nhan}</span>
                      {muc.href === '/thong-bao' ? <BadgeThongBaoSidebar /> : null}
                    </Link>
                  </li>
                );
              })}
              {nhom.nhom === NHOM_DIEU_HUONG.QUAN_TRI ? mucCauHinhHeThongDesktop : null}
            </ul>
          </section>
        ))}
        {!coNhomQuanTri && mucCauHinhHeThongDesktop ? (
          <section key={NHOM_DIEU_HUONG.QUAN_TRI} aria-label={NHOM_DIEU_HUONG.QUAN_TRI}>
            <ul className="space-y-1.5">{mucCauHinhHeThongDesktop}</ul>
          </section>
        ) : null}
      </nav>
    </div>
  );

  const nutTaiKhoanTopbarDesktop = (
    <DropdownMenu
      open={moMenuTaiKhoanDesktop}
      onOpenChange={(open) => {
        if (open) dangMoHopThoaiTuMenuRef.current = false;
        setMoMenuTaiKhoanDesktop(open);
      }}
    >
      <DropdownMenuTrigger asChild>
        <button
          ref={btnTaiKhoanDesktopRef}
          type="button"
          onMouseEnter={lamAmCaiDatTrai}
          onPointerDown={lamAmCaiDatTrai}
          aria-label={`Tài khoản ${nguoiDung.hoTen}`}
          title={`${nguoiDung.hoTen} (@${nguoiDung.tenDangNhap})`}
          className="mac-btn-glass-press ml-1.5 inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full bg-transparent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] [[data-input-modality=pointer]_&]:focus-visible:outline-none"
        >
          <AvatarNguoiDung
            hoTen={nguoiDung.hoTen}
            anhDaiDien={nguoiDung.anhDaiDien}
            className="h-8 w-8 text-[length:var(--text-caption)] shadow-[var(--shadow-subtle)]"
          />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        side="bottom"
        align="end"
        sideOffset={8}
        collisionPadding={10}
        className="mac-account-glass-menu z-[60] w-[240px] max-w-[calc(100vw-24px)] min-w-0"
        onCloseAutoFocus={(e) => {
          if (dangMoHopThoaiTuMenuRef.current) {
            e.preventDefault();
            dangMoHopThoaiTuMenuRef.current = false;
          }
        }}
      >
        <div className="relative mb-1.5 overflow-hidden rounded-[var(--radius-item)] bg-[var(--glass-account-card-bg)] shadow-[var(--shadow-subtle)] transition-transform duration-[var(--duration-fast)] ease-[var(--ease-out)] active:scale-[0.985] motion-reduce:transform-none">
          <DropdownMenuItem
            onMouseEnter={lamAmCaiDatTrai}
            onSelect={() => {
              dangMoHopThoaiTuMenuRef.current = true;
              setMoMenuTaiKhoanDesktop(false);
              moCaiDatSheet('goc');
            }}
            aria-label={`Mở cài đặt tài khoản ${nguoiDung.hoTen}`}
            title="Mở cài đặt tài khoản"
            className="min-h-[60px] w-full items-center rounded-[var(--radius-item)] bg-transparent py-2.5 pl-[62px] pr-3 text-left focus:bg-[var(--bg-subtle)]"
          >
            <span className="min-w-0 flex-1">
              <span
                className="block truncate text-[length:var(--text-body)] font-semibold leading-snug text-[var(--text-primary)]"
                title={nguoiDung.hoTen}
              >
                {nguoiDung.hoTen}
              </span>
              <span
                className="block truncate text-[length:var(--text-caption)] font-normal leading-snug text-[var(--text-primary)] opacity-75"
                title={nguoiDung.email || `@${nguoiDung.tenDangNhap}`}
              >
                {nguoiDung.email || `@${nguoiDung.tenDangNhap}`}
              </span>
            </span>
          </DropdownMenuItem>
          <button
            type="button"
            aria-label="Chỉnh sửa hồ sơ và ảnh đại diện"
            title="Chỉnh sửa hồ sơ"
            onMouseEnter={lamAmCaiDatTrai}
            onClick={() => {
              dangMoHopThoaiTuMenuRef.current = true;
              setMoMenuTaiKhoanDesktop(false);
              moCaiDatSheet('chinh-sua');
            }}
            className="group/avatar absolute left-3 top-1/2 z-10 -translate-y-1/2 shrink-0 rounded-full cursor-pointer after:absolute after:-inset-0.5 after:content-[''] [@media(hover:hover)_and_(pointer:fine)]:after:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
          >
            <AvatarNguoiDung
              hoTen={nguoiDung.hoTen}
              anhDaiDien={nguoiDung.anhDaiDien}
              className="h-10 w-10 text-[length:var(--text-caption)] shadow-[var(--shadow-subtle)]"
            />
            <span
              aria-hidden="true"
              className="mac-account-avatar-badge absolute -bottom-0.5 -right-0.5 inline-flex h-5 w-5 items-center justify-center rounded-full text-[var(--text-primary)] [@media(hover:hover)_and_(pointer:fine)]:group-hover/avatar:scale-105 [@media(hover:hover)_and_(pointer:fine)]:group-hover/avatar:bg-[var(--glass-account-badge-hover)] motion-reduce:transition-none motion-reduce:transform-none"
            >
              <Pencil className="h-[10px] w-[10px]" strokeWidth={2.1} aria-hidden="true" />
            </span>
          </button>
        </div>
        {cacTaiKhoanPhu.map((tk) => {
          const dangChuyen = dangChuyenId === tk.id;
          return (
            <DropdownMenuItem
              key={tk.id}
              disabled={dangXuLyTaiKhoan}
              onSelect={() => {
                setMoMenuTaiKhoanDesktop(false);
                void chuyenTaiKhoan(tk.id, () => {
                  datLaiCaiDatGoc();
                  useGiaoDienStore.getState().dongCauHinhHeThong();
                });
              }}
              aria-label={`Chuyển sang tài khoản ${tk.hoTen} (@${tk.tenDangNhap})`}
              className="gap-2.5 py-1.5"
            >
              <AvatarNguoiDung
                hoTen={tk.hoTen}
                anhDaiDien={tk.anhDaiDien}
                className="h-6 w-6 shrink-0 text-[length:var(--text-kbd)]"
              />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[length:var(--text-control)] font-medium leading-tight">
                  {tk.hoTen}
                </span>
                <span className="block truncate text-[length:var(--text-caption)] font-normal leading-tight opacity-70">
                  @{tk.tenDangNhap}
                </span>
              </span>
              {dangChuyen ? (
                <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin text-[var(--primary)]" aria-hidden="true" />
              ) : null}
            </DropdownMenuItem>
          );
        })}
        {!daDatGioiHanTaiKhoan ? (
          <DropdownMenuItem
            disabled={dangXuLyTaiKhoan}
            onSelect={() => {
              dangMoHopThoaiTuMenuRef.current = true;
              setMoMenuTaiKhoanDesktop(false);
              setMoThemTaiKhoan(true);
            }}
          >
            <UserPlus className="h-4 w-4 shrink-0 text-[var(--text-primary)]" />
            <span className="flex-1">Thêm tài khoản</span>
          </DropdownMenuItem>
        ) : null}
        {cacTaiKhoanPhu.length > 0 || !daDatGioiHanTaiKhoan ? (
          <DropdownMenuSeparator />
        ) : null}
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>
            <SlidersHorizontal className="h-4 w-4 shrink-0 text-[var(--text-primary)]" />
            <span className="flex-1">Giao diện</span>
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent
            sideOffset={10}
            alignOffset={-8}
            collisionPadding={10}
            className="mac-account-glass-menu z-[70] w-[264px] max-w-[calc(100vw-24px)]"
          >
            <DropdownMenuItem
              onSelect={(e) => {
                e.preventDefault();
                setTheme(laCheDoToi ? 'light' : 'dark');
              }}
              aria-label={`Chế độ tối: ${laCheDoToi ? 'Đang bật' : 'Đang tắt'}`}
              title="Dùng nền tối và chữ sáng"
              className="min-h-[44px] justify-between gap-3 py-2"
            >
              <span className="flex min-w-0 items-center gap-2.5">
                <Moon className="h-4 w-4 shrink-0 text-[var(--text-primary)]" />
                <span className="truncate leading-snug">Chế độ tối</span>
              </span>
              <MacSwitchVisual checked={laCheDoToi} />
            </DropdownMenuItem>
            <DropdownMenuItem
              onSelect={(e) => {
                e.preventDefault();
                toggleBangTruotPhai();
              }}
              aria-label={`Khung trượt phải: ${batBangTruotPhai ? 'Đang bật' : 'Đang tắt'}`}
              title="Mở biểu mẫu và chi tiết bên phải"
              className="min-h-[44px] justify-between gap-3 py-2"
            >
              <span className="flex min-w-0 items-center gap-2.5">
                <PanelRight className="h-4 w-4 shrink-0 text-[var(--text-primary)]" />
                <span className="truncate leading-snug">Khung trượt phải</span>
              </span>
              <MacSwitchVisual checked={batBangTruotPhai} />
            </DropdownMenuItem>
            <DropdownMenuItem
              onSelect={(e) => {
                e.preventDefault();
                xoayVongKieuKinhHopThoai();
              }}
              aria-label={`Hiệu ứng kính mờ: ${thongTinKieuKinh.ten}. ${thongTinKieuKinh.moTa}`}
              title={thongTinKieuKinh.moTa}
              className="min-h-[44px] justify-between gap-3 py-2"
            >
              <span className="flex min-w-0 items-center gap-2.5">
                <Blend className="h-4 w-4 shrink-0 text-[var(--text-primary)]" />
                <span className="min-w-0">
                  <span className="block truncate leading-snug">Hiệu ứng kính mờ</span>
                  <span className="block truncate text-[length:var(--text-caption)] font-normal leading-snug text-[var(--text-primary)] opacity-75">
                    {thongTinKieuKinh.ten}
                  </span>
                </span>
              </span>
              <MacSwitchVisual checked={kieuKinhHienThi === 'kinh-trong'} />
            </DropdownMenuItem>
            <DropdownMenuItem
              onSelect={(e) => {
                e.preventDefault();
                setBoBieuTuong(boBieuTuongHienThi === 'kinh-mo' ? 'toi-gian' : 'kinh-mo');
              }}
              title={thongTinBoBieuTuong.moTa}
              aria-label={`Bộ biểu tượng: ${thongTinBoBieuTuong.ten}. ${thongTinBoBieuTuong.moTa}`}
              className="min-h-[44px] justify-between gap-3 py-2"
            >
              <span className="flex min-w-0 items-center gap-2.5">
                <LayoutGrid className="h-4 w-4 shrink-0 text-[var(--text-primary)]" />
                <span className="min-w-0">
                  <span className="block truncate leading-snug">Bộ biểu tượng</span>
                  <span className="block truncate text-[length:var(--text-caption)] font-normal leading-snug text-[var(--text-primary)] opacity-75">
                    {thongTinBoBieuTuong.ten}
                  </span>
                </span>
              </span>
              <MacSwitchVisual checked={boBieuTuongHienThi === 'toi-gian'} />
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
                  <span className="block truncate text-[length:var(--text-caption)] font-normal leading-snug text-[var(--text-primary)] opacity-75">
                    {thongTinMucHieuUng.ten}
                  </span>
                </span>
              </span>
              <MacUiLevelVisual level={mucHieuUng} onSelectLevel={setMucHieuUng} />
            </DropdownMenuItem>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        <DropdownMenuItem
          onSelect={() => {
            dangMoHopThoaiTuMenuRef.current = true;
            setMoMenuTaiKhoanDesktop(false);
            setMoXacNhanDangXuat(true);
          }}
          className="text-[var(--error)] focus:bg-[var(--error-soft)] focus:text-[var(--error)]"
        >
          <LogOut className="h-4 w-4 shrink-0 text-[var(--error)]" />
          Đăng xuất
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );

  const caiDatDangMo = caiDatMounted && caiDatState === 'open';
  const caiDatPushState: MobilePushState = caiDatMounted ? caiDatState : 'closed';
  const hubDangMo = hubPushState === 'open';
  const pushDrawerRef = useRef<HTMLElement | null>(null);
  const dockStageRef = useRef<HTMLDivElement | null>(null);
  const lastPushDragEndAtRef = useRef<number>(0);
  const mobileHeaderRef = useRef<HTMLElement | null>(null);
  const mobileActionsPillRef = useRef<HTMLDivElement | null>(null);
  const mobileSearchPillRef = useRef<HTMLDivElement | null>(null);
  const mobileSearchInputRef = useRef<HTMLInputElement | null>(null);

  const coTimKiemTrang = Boolean(mobileSlot?.pageSearchMeta);
  const mobileSearchOpen = coTimKiemTrang
    ? Boolean(mobileSlot?.searchOpen)
    : mobileGlobalSearchOpen;
  const mobileGlobalOverlayOpen = !coTimKiemTrang && mobileGlobalSearchOpen;
  const giaTriTimKiemHeader = coTimKiemTrang
    ? (mobileSlot?.pageSearchValue ?? '')
    : tuKhoaLenh;
  const placeholderTimKiemHeader = coTimKiemTrang
    ? (mobileSlot?.pageSearchMeta?.placeholder ?? 'Tìm kiếm')
    : 'Tìm kiếm';
  const ariaLabelTimKiemHeader = coTimKiemTrang
    ? (mobileSlot?.pageSearchMeta?.ariaLabel ?? 'Tìm kiếm')
    : 'Tìm kiếm nhanh toàn hệ thống';

  const dongTimKiemHeaderMobile = useCallback(
    (xoaTuKhoa = true) => {
      if (coTimKiemTrang) {
        mobileSlot?.closeSearch({ clear: xoaTuKhoa });
      } else {
        setMobileGlobalSearchPath(null);
        if (xoaTuKhoa) {
          setTuKhoaLenh('');
          setChiSoLenhChon(-1);
        }
      }
    },
    [coTimKiemTrang, mobileSlot],
  );

  // Đánh dấu vỏ ứng dụng trên html (không dùng :has() trong selector gộp để tránh LightningCSS biên dịch thành :is(:has(...)) bị trình duyệt bỏ qua)
  useLayoutEffect(() => {
    document.documentElement.dataset.mobileShell = 'true';
    return () => {
      delete document.documentElement.dataset.mobileShell;
    };
  }, []);

  // Đồng bộ chính xác chiều rộng viên thuốc góc phải trên Mobile/Tablet để clip-path bung/thu khớp 1:1
  useLayoutEffect(() => {
    if (!isCompactViewport) return;
    const pillEl = mobileActionsPillRef.current;
    if (!pillEl) return;
    const dongBoClip = () => {
      const w = pillEl.offsetWidth;
      if (w > 0) {
        datBienClipTimKiem(mobileSearchPillRef.current, w);
      }
    };
    dongBoClip();
    if (typeof ResizeObserver === 'undefined') return;
    let raf: number | null = null;
    const ro = new ResizeObserver(() => {
      if (raf !== null) return;
      raf = requestAnimationFrame(() => {
        raf = null;
        dongBoClip();
      });
    });
    ro.observe(pillEl);
    return () => {
      if (raf !== null) cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [isCompactViewport, mobileSearchOpen, mobileSlot?.hasCustomActions, pathname]);

  // Tự động focus bàn phím khi mở thanh tìm kiếm trên Header và hỗ trợ Esc để đóng mượt
  useEffect(() => {
    if (!mobileSearchOpen) {
      if (document.activeElement === mobileSearchInputRef.current) {
        mobileSearchInputRef.current?.blur();
      }
      return;
    }
    const raf = requestAnimationFrame(() => {
      mobileSearchInputRef.current?.focus({ preventScroll: true });
    });
    const onEsc = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (coOverlayDangMo({ boQuaMobileSearch: true })) return;
      e.preventDefault();
      e.stopPropagation();
      dongTimKiemHeaderMobile(true);
    };
    window.addEventListener('keydown', onEsc, true);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('keydown', onEsc, true);
    };
  }, [mobileSearchOpen, dongTimKiemHeaderMobile]);

  // Theo dõi cuộn nội bộ của <main> trên Mobile/Tablet để chỉ bật progressive top blur khi nội dung trượt dưới Header
  useEffect(() => {
    if (!isCompactViewport) return;
    const mainEl = mainCanvasRef.current;
    if (!mainEl) return;
    let lastScrolled = mainEl.scrollTop > 6;
    capNhatTrangThaiCuonHeader(mobileHeaderRef.current, lastScrolled);
    const onScroll = () => {
      const next = mainEl.scrollTop > 6;
      if (next === lastScrolled) return;
      lastScrolled = next;
      capNhatTrangThaiCuonHeader(mobileHeaderRef.current, next);
    };
    mainEl.addEventListener('scroll', onScroll, { passive: true });
    return () => mainEl.removeEventListener('scroll', onScroll);
  }, [isCompactViewport, pathname]);

  // Cử chỉ kéo tay 1:1 cho Ngăn Danh mục dạng đẩy (< 1024px) — vuốt mép trái mở & vuốt ngược đóng theo ngón tay
  useMobilePushDrawerDrag({
    enabled: isCompactViewport && caiDatPushState === 'closed' && !mobileSearchOpen,
    isDetailRoute: laCheDoQuayLaiMobile,
    pushState: hubPushState,
    drawerRef: pushDrawerRef,
    shellFrameRef,
    dockStageRef,
    lastDragEndAtRef: lastPushDragEndAtRef,
    onCommitOpen: moHubMobile,
    onCommitClose: dongHubTuKeo,
  });

  // Cử chỉ vuốt mép trái 1:1 để lùi / đóng màn Cài đặt trên Mobile & Tablet (< 1024px)
  useMobileSettingsSwipeBack({
    enabled: isCompactViewport && caiDatMounted && caiDatState === 'open',
    isRootView: !caiDatLaManCon,
    panelRef: leftSheetPanelRef,
    overlayRef: leftSheetOverlayRef,
    shellFrameRef,
    onBack: quayLaiCaiDat,
    onClose: dongCaiDatSheet,
  });

  return (
    <>
      {/* Ngăn Danh mục mở từ phía tay trái DẠNG ĐẨY (< 1024px) — chỉ mount trên Mobile/Tablet để nhẹ hẳn Desktop */}
      {isCompactViewport ? (
        <MobilePushSidebar
          asideRef={pushDrawerRef}
          lastDragEndAtRef={lastPushDragEndAtRef}
          nguoiDung={nguoiDung}
          pushState={hubPushState}
          onClose={dongHubMobile}
          nhomHienThi={nhomHienThi}
          activeHref={activeHref}
          coQuyen={coQuyen}
          onOpenAccount={() => {
            dongTimKiemHeaderMobile(false);
            moCaiDatSheet('goc');
          }}
          onOpenProfile={() => {
            dongTimKiemHeaderMobile(false);
            moCaiDatSheet('chinh-sua');
          }}
          coQuyenCauHinh={coQuyen(MA_QUYEN.CAU_HINH_QUAN_LY)}
          onPrefetchSystemSettings={() => lamAmMenu('/quan-tri/cau-hinh')}
          onOpenSystemSettings={() => {
            dongTimKiemHeaderMobile(false);
            moCauHinhHeThong('goc');
          }}
          coQuyenXuatBaoCao={
            coQuyen(MA_QUYEN.KHOA_PHONG_XEM) &&
            (coQuyen(MA_QUYEN.MAY_TINH_XEM) ||
              coQuyen(MA_QUYEN.DICH_VU_CNTT_XEM) ||
              coQuyen(MA_QUYEN.TAI_SAN_XEM))
          }
          onOpenExportReport={() => {
            dongTimKiemHeaderMobile(false);
            moXuatBaoCao();
          }}
          onLogout={() => {
            dongTimKiemHeaderMobile(false);
            setMoXacNhanDangXuat(true);
          }}
          onPrefetch={lamAmMenu}
          onNavigate={(href) => {
            const { tab1, tab2 } = tinhCapTabDockMobile(nhomHienThi, trangMacDinh, coQuyen);
            const fromIdx = tinhChiSoSlotDockChoHref(activeHref || pathname, tab1?.href ?? null, tab2?.href ?? null);
            const toIdx = tinhChiSoSlotDockChoHref(href, tab1?.href ?? null, tab2?.href ?? null);
            const huong: HuongChuyenDockMobile | undefined =
              toIdx === fromIdx ? undefined : toIdx < fromIdx ? 'back' : 'forward';
            batDauChuyenMenu(href, huong);
          }}
          onLockedClick={(quyen, tenChucNang, href) => moThongBaoKhoa(quyen, tenChucNang, href)}
        />
      ) : null}

      <div
        ref={shellFrameRef}
        inert={hubDangMo || undefined}
        aria-hidden={hubDangMo || undefined}
        data-push-left={hubPushState !== 'closed' ? hubPushState : undefined}
        data-push-settings={caiDatPushState !== 'closed' ? caiDatPushState : undefined}
        className="mac-shell-frame tg-push-canvas relative flex h-dvh w-full max-w-full flex-col overflow-hidden text-[var(--text-primary)] lg:bg-[var(--bg-shell)]"
      >
        {/* Mobile / Tablet Top Header (< 1024px) — chỉ mount trên viewport gọn (< 1024px) */}
        {isCompactViewport ? (
        <>
        <header
          ref={mobileHeaderRef}
          data-scrolled="false"
          data-search-open={mobileSearchOpen ? 'true' : 'false'}
          className="khong-in pointer-events-none absolute inset-x-0 top-0 z-[46] pt-[max(0.625rem,env(safe-area-inset-top))] pb-2 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] lg:hidden"
        >
          <div aria-hidden="true" className="tg-header-soft-blur">
            <span />
            <span />
            <span />
            <span />
            <span />
            <span />
          </div>
          <div className="relative z-10 flex h-[44px] w-full items-center justify-between gap-2.5">
            {/* Trái: 1 nút tròn trắng nổi 44px — khi mở Tìm kiếm icon xoay + crossfade mượt thành mũi tên ← */}
            <div className="pointer-events-auto relative z-30 flex shrink-0 items-center">
              <button
                type="button"
                onClick={(e) => {
                  if (mobileSearchOpen) {
                    dongTimKiemHeaderMobile(true);
                    return;
                  }
                  if (e.detail > 0) {
                    e.currentTarget.blur();
                  }
                  if (drillHeaderMobile) {
                    mobileSlot?.triggerDrillBack();
                    return;
                  }
                  if (laTrangChiTiet) {
                    danhDauHuongDieuHuong('back');
                    router.back();
                  } else {
                    if (caiDatDangMo) dongCaiDatSheet();
                    toggleHubMobile();
                  }
                }}
                aria-label={
                  mobileSearchOpen
                    ? 'Đóng tìm kiếm'
                    : drillHeaderMobile
                      ? drillHeaderMobile.backAriaLabel
                      : laTrangChiTiet
                        ? 'Quay lại trang trước'
                        : 'Mở danh mục hệ thống'
                }
                aria-expanded={!mobileSearchOpen && !laCheDoQuayLaiMobile ? hubDangMo : undefined}
                aria-controls={!mobileSearchOpen && !laCheDoQuayLaiMobile ? 'tg-push-nav-sidebar' : undefined}
                className="tg-glass-top-pill relative inline-flex h-[44px] w-[44px] cursor-pointer items-center justify-center rounded-full text-[var(--text-primary)] transition-transform duration-[var(--duration-press)] ease-[var(--ease-out)] active:scale-[0.92] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
              >
                <span data-role="default" className="tg-header-left-icon" aria-hidden="true">
                  {laCheDoQuayLaiMobile ? (
                    <ChevronLeft className="h-5 w-5" strokeWidth={2.1} />
                  ) : (
                    <Menu className="h-[19px] w-[19px]" />
                  )}
                </span>
                <span data-role="back" className="tg-header-left-icon" aria-hidden="true">
                  <ArrowLeft className="h-5 w-5" strokeWidth={2.1} />
                </span>
              </button>
            </div>

            {/* Giữa: Tiêu đề trang CHỮ TRẦN — ở chế độ drill-down đặt trong luồng flex để luôn co gọn giữa [<] và viên thuốc phải, không bao giờ chồng chữ */}
            {drillHeaderMobile ? (
              <div
                aria-label="Đường dẫn trang"
                aria-hidden={mobileSearchOpen || undefined}
                className="tg-header-center-title pointer-events-none relative z-0 flex min-w-0 flex-1 items-center justify-start overflow-hidden px-0.5"
              >
                <span
                  title={drillHeaderMobile.title}
                  className="block max-w-full truncate text-[length:var(--text-lead)] font-semibold leading-snug tracking-[-0.015em] text-[var(--text-primary)]"
                >
                  {drillHeaderMobile.title}
                </span>
              </div>
            ) : (
              <div
                aria-label="Đường dẫn trang"
                aria-hidden={mobileSearchOpen || undefined}
                className="tg-header-center-title pointer-events-none absolute inset-y-0 inset-x-[96px] z-0 flex items-center justify-center sm:inset-x-[136px]"
              >
                <TieuDeTrangChuyenCanh
                  pathname={pathname}
                  tieuDeTrang={tieuDeTrang}
                  bienThe="mobile"
                />
              </div>
            )}

            {/* Phải: 1 viên thuốc trắng nổi duy nhất — nhường vị trí mượt cho lớp Search morph bung sang trái */}
            <div className="pointer-events-auto relative z-10 flex shrink-0 items-center">
              <div
                ref={mobileActionsPillRef}
                aria-hidden={mobileSearchOpen || undefined}
                className="tg-glass-top-pill tg-header-actions-pill inline-flex h-[44px] items-center rounded-full px-[2px]"
              >
                <div ref={mobileSlot?.setActionsHost} className="contents" />
                {!mobileSlot?.hasCustomActions ? (
                  <>
                    <MobileTopPillButton
                      ariaLabel="Tìm kiếm nhanh"
                      onClick={() => {
                        dongHubMobile();
                        if (caiDatDangMo) dongCaiDatSheet();
                        setChiSoLenhChon(-1);
                        setMobileGlobalSearchPath(pathname);
                      }}
                    >
                      <Search className="h-[19px] w-[19px]" aria-hidden="true" />
                    </MobileTopPillButton>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <MobileTopPillButton
                          ariaLabel="Tùy chọn nhanh"
                          title="Tùy chọn khác"
                        >
                          <MoreVertical className="h-[19px] w-[19px]" aria-hidden="true" />
                        </MobileTopPillButton>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent
                        align="end"
                        sideOffset={8}
                        className="z-[70] w-[204px]"
                      >
                        <DropdownMenuItem
                          onSelect={(e) => {
                            e.preventDefault();
                            setTheme(laCheDoToi ? 'light' : 'dark');
                          }}
                          className="justify-between gap-2.5"
                        >
                          <span className="flex min-w-0 items-center gap-2.5">
                            <Moon className="h-4 w-4 shrink-0 text-[var(--text-primary)]" aria-hidden="true" />
                            <span className="truncate">Chế độ tối</span>
                          </span>
                          <MacSwitchVisual checked={laCheDoToi} />
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onSelect={() => {
                            dongHubMobile();
                            moCaiDatSheet('goc');
                          }}
                        >
                          <Settings2 className="h-4 w-4 shrink-0 text-[var(--text-primary)]" aria-hidden="true" />
                          <span>Cài đặt</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onSelect={() => {
                            dongHubMobile();
                            setMoXacNhanDangXuat(true);
                          }}
                          className="text-[var(--error)] focus:bg-[var(--tg-mobile-card-active)] focus:text-[var(--error)]"
                        >
                          <LogOut className="h-4 w-4 shrink-0 text-[var(--error)]" aria-hidden="true" />
                          <span>Đăng xuất</span>
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </>
                ) : null}
              </div>
            </div>

            {/* Thanh tìm kiếm viên thuốc trắng nổi morph trực tiếp từ viên thuốc góc phải (clip-path + drop-shadow 60fps) */}
            <form
              role="search"
              onSubmit={(e) => {
                e.preventDefault();
                if (coTimKiemTrang) {
                  mobileSlot?.submitPageSearch();
                  mobileSearchInputRef.current?.blur();
                } else {
                  const muc =
                    chiSoLenhHopLe >= 0 ? danhSachLenh[chiSoLenhHopLe] : danhSachLenh[0];
                  if (muc) {
                    thucThiLenh(muc);
                    dongTimKiemHeaderMobile(true);
                  } else {
                    timNhanhMayTinh();
                    dongTimKiemHeaderMobile(true);
                  }
                }
              }}
              aria-hidden={!mobileSearchOpen || undefined}
              className="tg-search-morph-shadow"
            >
              <div ref={mobileSearchPillRef} className="tg-search-morph-pill">
                <div className="tg-search-morph-inner">
                  <input
                    ref={mobileSearchInputRef}
                    type="text"
                    inputMode="search"
                    enterKeyHint="search"
                    autoComplete="off"
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    tabIndex={mobileSearchOpen ? 0 : -1}
                    placeholder={placeholderTimKiemHeader}
                    aria-label={ariaLabelTimKiemHeader}
                    value={giaTriTimKiemHeader}
                    onChange={(e) => {
                      const next = e.target.value;
                      if (coTimKiemTrang) {
                        mobileSlot?.updatePageSearchValue(next);
                      } else {
                        setTuKhoaLenh(next);
                        setChiSoLenhChon(-1);
                      }
                    }}
                    className="tg-header-search-input"
                  />
                  <button
                    type="button"
                    tabIndex={mobileSearchOpen && giaTriTimKiemHeader ? 0 : -1}
                    data-visible={Boolean(giaTriTimKiemHeader) ? 'true' : 'false'}
                    aria-label="Xóa từ khóa tìm kiếm"
                    onClick={() => {
                      if (coTimKiemTrang) {
                        mobileSlot?.clearPageSearch();
                      } else {
                        setTuKhoaLenh('');
                        setChiSoLenhChon(-1);
                      }
                      mobileSearchInputRef.current?.focus({ preventScroll: true });
                    }}
                    className="tg-header-search-clear cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--primary)]"
                  >
                    <X className="h-[17px] w-[17px]" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </form>
          </div>
        </header>

        {/* Lớp màn kết quả Tìm kiếm toàn cục trên Mobile (< 1024px) — sạch thoáng chuẩn Telegram khi không nằm trong trang danh sách */}
        <div
          data-open={mobileGlobalOverlayOpen ? 'true' : 'false'}
          aria-hidden={!mobileGlobalOverlayOpen || undefined}
          inert={!mobileGlobalOverlayOpen ? true : undefined}
          className="tg-search-overlay-stage khong-in absolute inset-0 z-[45] flex flex-col overflow-hidden lg:hidden"
        >
          <div className="mac-scroll-clean min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-[calc(68px+env(safe-area-inset-top))]">
            {!tuKhoaLenh.trim() ? (
              <div className="space-y-4">
                {(() => {
                  const nhomGoiY = danhSachLenh.reduce<
                    Array<{ nhom: string; items: typeof danhSachLenh }>
                  >((acc, item) => {
                    const existing = acc.find((g) => g.nhom === item.nhom);
                    if (existing) existing.items.push(item);
                    else acc.push({ nhom: item.nhom, items: [item] });
                    return acc;
                  }, []);
                  return nhomGoiY.map((g) => (
                    <section key={g.nhom} aria-label={g.nhom}>
                      <p className="px-3 pb-1.5 text-[length:var(--text-micro)] font-medium text-[var(--text-primary)] opacity-75">
                        {g.nhom}
                      </p>
                      <div className="tg-list-card">
                        {g.items.map((muc) => {
                          const Icon = muc.icon;
                          return (
                            <button
                              key={muc.id}
                              type="button"
                              onClick={() => {
                                thucThiLenh(muc);
                                dongTimKiemHeaderMobile(true);
                              }}
                              className="tg-list-row flex min-h-[52px] w-full cursor-pointer items-center gap-3 px-[var(--tg-row-px)] py-[var(--tg-row-py-compact)] text-left text-[var(--text-primary)]"
                            >
                              <Icon className="h-[18px] w-[18px] shrink-0 opacity-70" aria-hidden="true" />
                              <span className="min-w-0 flex-1 truncate text-[length:var(--text-body)] font-medium">
                                {muc.nhan}
                              </span>
                              <ChevronRight className="h-4 w-4 shrink-0 opacity-30" aria-hidden="true" />
                            </button>
                          );
                        })}
                      </div>
                    </section>
                  ));
                })()}
              </div>
            ) : danhSachLenh.length === 0 ? (
              dangTaiTimKiem ? (
                <TimKiemToanCucSkeleton variant="mobile" rows={4} />
              ) : (
                <p className="px-4 py-12 text-center text-[length:var(--text-label)] text-[var(--text-primary)] opacity-75">
                  Không tìm thấy kết quả phù hợp với &ldquo;{tuKhoaLenh.trim()}&rdquo;.
                </p>
              )
            ) : (
              <div className="tg-list-card">
                {danhSachLenh.map((muc) => {
                  const Icon = muc.icon;
                  return (
                    <button
                      key={muc.id}
                      type="button"
                      onClick={() => {
                        thucThiLenh(muc);
                        dongTimKiemHeaderMobile(true);
                      }}
                      className="tg-list-row flex min-h-[56px] w-full cursor-pointer items-center gap-3 px-[var(--tg-row-px)] py-[var(--tg-row-py-compact)] text-left text-[var(--text-primary)]"
                    >
                      <Icon className="h-[18px] w-[18px] shrink-0 opacity-75" aria-hidden="true" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[length:var(--text-body)] font-medium leading-snug">
                          {muc.nhan}
                        </span>
                        <span className="block truncate text-[length:var(--text-caption)] leading-snug opacity-70">
                          {muc.phimGoiY ? `${muc.nhom} · ${muc.phimGoiY}` : muc.nhom}
                        </span>
                      </span>
                      <ChevronRight className="h-4 w-4 shrink-0 opacity-30" aria-hidden="true" />
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
        </>
        ) : null}

      {/* Unified Full-Width Desktop Top Bar (>= 1024px) — giữ nguyên 100% chuẩn macOS 27 */}
      <header className="mac-docked-toolbar sticky top-0 z-40 hidden shrink-0 pt-[env(safe-area-inset-top)] lg:block khong-in">
        <div className="relative flex h-12 items-center justify-between gap-2 overflow-x-clip px-3.5">
          {/* Cụm trái cố định tọa độ: [Logo] [Toggle Sidebar] [←] [→] [🔍] */}
          <div className="relative z-10 flex shrink-0 items-center gap-0.5">
            <Link
              href={trangMacDinh}
              onClick={() => batDauChuyenMenu(trangMacDinh)}
              aria-label="QLHT-IT — Trang chủ"
              title="QLHT-IT — Quản lý Hạ tầng CNTT"
              className="mr-1 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-opacity duration-[var(--duration-fast)] ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
            >
              <LogoQltsbv size="sm" data-logo-anchor="topbar" />
            </Link>

            <button
              ref={btnToggleSidebarRef}
              type="button"
              aria-pressed={!sidebarThuGon}
              onClick={() => xuLyToggleSidebar(false)}
              aria-label={sidebarThuGon ? 'Hiện thanh điều hướng' : 'Ẩn thanh điều hướng'}
              title={`${sidebarThuGon ? 'Hiện' : 'Ẩn'} thanh điều hướng (${laMacOs ? '⌘B' : 'Ctrl+B'})`}
              className="mac-header-icon-btn inline-flex"
            >
              <PanelLeft
                filled={!sidebarThuGon}
                pop={false}
                className="h-[22px] w-[22px]"
                aria-hidden="true"
              />
            </button>

            <button
              type="button"
              onClick={() => {
                danhDauHuongDieuHuong('back');
                router.back();
              }}
              aria-label={`Quay lại trang trước (${laMacOs ? '⌘[' : 'Ctrl+['})`}
              title={`Quay lại (${laMacOs ? '⌘[' : 'Ctrl+['})`}
              className="mac-header-icon-btn inline-flex"
            >
              <ArrowLeft className="h-[22px] w-[22px]" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => {
                danhDauHuongDieuHuong('forward');
                router.forward();
              }}
              aria-label={`Đi tới trang sau (${laMacOs ? '⌘]' : 'Ctrl+]'})`}
              title={`Đi tới (${laMacOs ? '⌘]' : 'Ctrl+]'})`}
              className="mac-header-icon-btn inline-flex"
            >
              <ArrowRight className="h-[22px] w-[22px]" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.focus({ preventScroll: true });
                capNhatCommandMo(true, { tuBanPhim: false });
              }}
              data-state={commandMo ? 'open' : undefined}
              aria-label={`Tìm kiếm nhanh (${laMacOs ? '⌘K' : 'Ctrl+K'})`}
              title={`Tìm kiếm nhanh (${laMacOs ? '⌘K' : 'Ctrl+K'})`}
              className="mac-header-icon-btn inline-flex"
            >
              <Search className="h-[22px] w-[22px]" aria-hidden="true" />
            </button>
          </div>

          {/* Tiêu đề 1 dòng cỡ lớn căn giữa đúng tâm khung nội dung theo chuẩn iPadOS / macOS 27 — giao thoa 2 lớp 1 nhịp mượt */}
          <nav
            aria-label="Đường dẫn trang"
            data-sidebar-open={!sidebarThuGon ? 'true' : 'false'}
            className="mac-breadcrumb-glide pointer-events-none absolute inset-y-0 left-[228px] right-[228px] z-0 flex items-center justify-center text-center"
          >
            <TieuDeTrangChuyenCanh
              pathname={pathname}
              tieuDeTrang={tieuDeTrang}
              bienThe="desktop"
            />
          </nav>

          {/* Cụm phải: Thông báo, Xuất báo cáo tổng hợp, Cấu hình hệ thống & Tài khoản */}
          <div className="relative z-10 flex shrink-0 items-center gap-0.5">
            <NutThongBaoHeader
              dangMo={pathname === '/thong-bao' || pathname.startsWith('/thong-bao/')}
              onPrefetch={() => lamAmMenu('/thong-bao')}
              onNavigate={() => batDauChuyenMenu('/thong-bao')}
            />
            {coQuyen(MA_QUYEN.KHOA_PHONG_XEM) &&
            (coQuyen(MA_QUYEN.MAY_TINH_XEM) ||
              coQuyen(MA_QUYEN.DICH_VU_CNTT_XEM) ||
              coQuyen(MA_QUYEN.TAI_SAN_XEM)) ? (
              <NutXuatBaoCaoHeader />
            ) : null}
            {coQuyen(MA_QUYEN.CAU_HINH_QUAN_LY) ? (
              <NutCauHinhHeThongHeader
                buttonRef={ganRefNutCauHinhTopbar}
                laMacOs={laMacOs}
                onPrefetch={() => lamAmMenu('/quan-tri/cau-hinh')}
                onToggle={xuLyToggleCauHinhHeThong}
              />
            ) : null}
            {nutTaiKhoanTopbarDesktop}
          </div>
        </div>
      </header>

      {/* Vùng thân bên dưới Top Bar: Split View 2 cột đồng nhịp (Desktop trượt mượt 244px ↔ 8px, đẩy 1:1 0 khoảng trắng) */}
      <div
        ref={splitBodyRef}
        data-sidebar-open={!sidebarThuGon ? 'true' : 'false'}
        className="mac-split-body relative flex lg:grid min-h-0 min-w-0 flex-1 overflow-x-clip"
      >
        {/* Desktop Sidebar luôn gắn DOM — cột ngoài trượt 8px ↔ 244px, ruột 244px ghim sát mép phải đẩy trực tiếp khung nội dung */}
        <aside
          ref={asideDesktopRef}
          aria-label="Thanh điều hướng bên"
          aria-hidden={sidebarThuGon || undefined}
          inert={sidebarThuGon ? true : undefined}
          data-state={sidebarThuGon ? 'collapsed' : 'open'}
          className="mac-desktop-sidebar-track hidden lg:flex khong-in"
        >
          <div className="mac-desktop-sidebar-inner h-full overflow-hidden">
            {noiDungSidebarDesktop}
          </div>
        </aside>

        {/* Khung nội dung chính bên phải — trượt đồng bộ cùng cột Split View, chừa đáy an toàn phía trên Floating Dock trên Mobile */}
        <div className="mac-main-stage flex min-h-0 min-w-0 flex-1 flex-col">
          <div className="mac-main-clip flex min-h-0 min-w-0 flex-1 flex-col">
            <main
              ref={mainCanvasRef}
              id="khung-noi-dung-chinh"
              className="mac-main-canvas mac-scroll-clean h-full min-w-0 flex-1 overflow-y-auto overflow-x-clip overscroll-contain bg-[var(--bg-canvas)] pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] pb-[calc(var(--tg-dock-clearance)+0.75rem)] pt-[calc(68px+env(safe-area-inset-top))] sm:px-4 lg:[scrollbar-gutter:stable] lg:px-6 lg:pb-3 lg:pt-4"
            >
              <div ref={routeContentRef} data-route-stage="true" className="min-w-0">
                {children}
              </div>
            </main>
          </div>
        </div>
      </div>

        {/* Vùng neo nút FAB chính (+) góc dưới phải phía trên Bottom Dock — chỉ mount trên Mobile/Tablet */}
        {isCompactViewport ? (
          <div
            ref={mobileSlot?.setFabHost}
            className="khong-in pointer-events-none absolute bottom-[calc(var(--tg-dock-h)+var(--tg-dock-bottom)+14px)] right-[max(1rem,env(safe-area-inset-right))] z-[var(--z-mobile-dock)] flex flex-col items-end gap-2 lg:hidden"
          />
        ) : null}
      </div>

      {/* Bảng Cài đặt: tách cô lập stack nội bộ để đẩy/lùi màn con 0 re-render KhungUngDung */}
      {caiDatMounted ? (
        <KhungNganCaiDatTrai
          ref={caiDatStackCtrlRef}
          state={caiDatState}
          resetSignal={caiDatReset}
          nguoiDung={nguoiDung}
          isCompactViewport={isCompactViewport}
          overlayRef={leftSheetOverlayRef}
          panelRef={leftSheetPanelRef}
          onDong={dongCaiDatSheet}
          onMoBangPhimTat={() => setMoBangPhimTat(true)}
          onYeuCauDangXuat={() => setMoXacNhanDangXuat(true)}
          onMoThemTaiKhoan={() => setMoThemTaiKhoan(true)}
          onDaChuyenTaiKhoan={() => {
            useGiaoDienStore.getState().dongCauHinhHeThong();
          }}
          onSubViewChange={setCaiDatLaManCon}
        />
      ) : null}

      {/* Ngăn Cấu hình hệ thống (đẩy từ cạnh phải trên Desktop 400px, full-screen từ phải vào trên Mobile) */}
      {coQuyen(MA_QUYEN.CAU_HINH_QUAN_LY) ? (
        <BangCauHinhHeThongSheet triggerRef={btnCauHinhHeThongRef} />
      ) : null}

      {/* Thanh menu nổi & vuốt mép di động (< 1024px): chỉ mount trên viewport gọn để giữ Desktop siêu nhẹ */}
      {isCompactViewport ? (
        <>
          <MobileFloatingDockHost
            stageRef={dockStageRef}
            nguoiDung={nguoiDung}
            nhomHienThi={nhomHienThi}
            activeHref={activeHref}
            pathname={pathname}
            trangMacDinh={trangMacDinh}
            hubPushState={hubPushState}
            caiDatPushState={caiDatPushState}
            anDock={
              (caiDatDangMo && caiDatLaManCon) ||
              mobileGlobalOverlayOpen
            }
            coQuyen={coQuyen}
            onPrefetch={lamAmMenu}
            onStartNavigate={(href, huong) => {
              dongHubMobile();
              if (caiDatDangMo) dongCaiDatSheet();
              batDauChuyenMenu(href, huong);
            }}
            onToggleHub={() => {
              if (caiDatDangMo) {
                dongCaiDatSheet();
                moHubMobile();
                return;
              }
              toggleHubMobile();
            }}
            onOpenAccount={() => {
              if (caiDatDangMo) return;
              dongTimKiemHeaderMobile(false);
              moCaiDatSheet('goc');
            }}
          />

          <MobileEdgeSwipeBack
            enabled={
              isCompactViewport &&
              laCheDoQuayLaiMobile &&
              hubPushState === 'closed' &&
              caiDatPushState === 'closed'
            }
            isDetailRoute={laCheDoQuayLaiMobile}
            onBack={() => {
              if (drillHeaderMobile) {
                mobileSlot?.triggerDrillBack();
                return;
              }
              danhDauHuongDieuHuong('back');
              router.back();
            }}
          />
        </>
      ) : null}

      {/* Spotlight Command Palette — chuẩn macOS 27 × Bunin 6 bước (không đệm thừa, bo đồng tâm, không đường kẻ) */}
      <Dialog open={commandMo} onOpenChange={(open) => capNhatCommandMo(open)}>
        <DialogContent
          anNutDong
          khongTruotPhai
          khongHieuUng={commandTuBanPhim}
          onOpenAutoFocus={(e) => {
            e.preventDefault();
            cmdInputRef.current?.focus({ preventScroll: true });
          }}
          onCloseAutoFocus={(e) => {
            e.preventDefault();
          }}
          className="khong-in mac-cmd-surface flex max-w-[var(--popup-w-md)] flex-col overflow-hidden rounded-[var(--popup-surface-radius)] p-0"
        >
          <DialogTitle className="sr-only">Tìm kiếm toàn hệ thống</DialogTitle>

          {/* Thanh tìm kiếm liền mạch trên nền popup (không khung, không viền, căn thẳng cột 20px với tiêu đề nhóm & biểu tượng) */}
          <form
            className="shrink-0"
            onSubmit={(e) => {
              e.preventDefault();
              const muc =
                chiSoLenhHopLe >= 0 ? danhSachLenh[chiSoLenhHopLe] : danhSachLenh[0];
              if (muc) {
                thucThiLenh(muc);
              } else {
                timNhanhMayTinh();
              }
            }}
          >
            <div
              onPointerDown={(e) => {
                if ((e.target as HTMLElement | null)?.closest('button')) return;
                if (e.target !== cmdInputRef.current) {
                  e.preventDefault();
                  cmdInputRef.current?.focus({ preventScroll: true });
                }
              }}
              className="flex h-[56px] items-center gap-3 pl-5 pr-2"
            >
              <Search
                className="h-[18px] w-[18px] shrink-0 text-[var(--text-primary)] opacity-75"
                aria-hidden="true"
              />
              <input
                ref={cmdInputRef}
                role="combobox"
                aria-expanded={commandMo}
                aria-controls="qlht-cmd-listbox"
                aria-autocomplete="list"
                aria-activedescendant={
                  chiSoLenhHopLe >= 0 && danhSachLenh[chiSoLenhHopLe]
                    ? `qlht-cmd-opt-${chiSoLenhHopLe}`
                    : undefined
                }
                type="text"
                inputMode="search"
                enterKeyHint="search"
                autoComplete="off"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                placeholder="Tìm máy tính, thiết bị, khoa phòng, trang..."
                aria-label="Tìm kiếm toàn hệ thống"
                value={tuKhoaLenh}
                onChange={(e) => {
                  setTuKhoaLenh(e.target.value);
                  setChiSoLenhChon(-1);
                }}
                onKeyDown={(e) => {
                  if (danhSachLenh.length === 0) return;
                  if (e.key === 'ArrowDown') {
                    e.preventDefault();
                    setChiSoLenhChon((prev) => (prev < 0 ? 0 : (prev + 1) % danhSachLenh.length));
                  } else if (e.key === 'ArrowUp') {
                    e.preventDefault();
                    setChiSoLenhChon((prev) =>
                      prev <= 0 ? danhSachLenh.length - 1 : prev - 1,
                    );
                  } else if (e.key === 'Home') {
                    e.preventDefault();
                    setChiSoLenhChon(0);
                  } else if (e.key === 'End') {
                    e.preventDefault();
                    setChiSoLenhChon(danhSachLenh.length - 1);
                  }
                }}
                className="h-full w-full min-w-0 border-0 bg-transparent text-[length:var(--text-subheading)] font-normal leading-snug text-[var(--text-primary)] shadow-none outline-none placeholder:text-[var(--text-primary)] placeholder:opacity-60 focus:outline-none focus-visible:outline-none"
              />
              {dangTaiTimKiem ? (
                <Loader2
                  className="h-4 w-4 shrink-0 animate-spin text-[var(--primary)] opacity-80 motion-reduce:animate-none"
                  aria-hidden="true"
                />
              ) : null}
              {tuKhoaLenh ? (
                <button
                  type="button"
                  aria-label="Xóa từ khóa tìm kiếm"
                  onClick={() => {
                    setTuKhoaLenh('');
                    setChiSoLenhChon(-1);
                    cmdInputRef.current?.focus({ preventScroll: true });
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

          <span className="sr-only" role="status" aria-live="polite">
            {tuKhoaDaCat && !dangTaiTimKiem
              ? `Tìm thấy ${danhSachLenh.length} kết quả`
              : ''}
          </span>

          <div className="relative min-h-0 flex-1">
            <div
              ref={cmdListRef}
              id="qlht-cmd-listbox"
              role="listbox"
              aria-label="Kết quả tìm kiếm toàn hệ thống"
              onMouseLeave={() => setChiSoLenhChon(-1)}
              className="mac-scroll-clean relative max-h-[min(420px,62dvh)] overflow-y-auto overscroll-contain px-2 pb-5 pt-0.5"
            >
              {danhSachLenh.length === 0 ? (
                dangTaiTimKiem ? (
                  <TimKiemToanCucSkeleton variant="desktop" rows={4} />
                ) : (
                  <p className="px-3 py-8 text-center text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-75">
                    Không tìm thấy kết quả phù hợp
                  </p>
                )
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
                            'px-3 pb-1.5 text-[length:var(--text-caption)] font-medium text-[var(--text-primary)] opacity-60 select-none',
                            idx === 0 ? 'pt-1.5' : 'pt-3.5',
                          )}
                        >
                          {muc.nhom}
                        </div>
                      ) : null}
                      <button
                        ref={(el) => {
                          cmdItemRefs.current[idx] = el;
                        }}
                        id={`qlht-cmd-opt-${idx}`}
                        type="button"
                        role="option"
                        aria-selected={dangChon}
                        onMouseEnter={() => {
                          setChiSoLenhChon(idx);
                          if (muc.id.startsWith('/')) lamAmMenu(muc.id);
                        }}
                        onClick={() => thucThiLenh(muc)}
                        className={cn(
                          'flex h-11 w-full items-center justify-between gap-4 rounded-[var(--radius-8)] px-3 text-left text-[var(--text-primary)] transition-colors duration-[var(--duration-item)] ease-[var(--ease-out)] cursor-pointer',
                          dangChon && 'bg-[var(--cmd-surface-fill)]',
                        )}
                      >
                        <span className="flex min-w-0 flex-1 items-center gap-3.5">
                          <Icon
                            filled={false}
                            pop={false}
                            className={cn(
                              'h-[18px] w-[18px] shrink-0 text-[var(--text-primary)] transition-opacity duration-[var(--duration-item)]',
                              dangChon ? 'opacity-95' : 'opacity-65',
                            )}
                            aria-hidden="true"
                          />
                          <span className="min-w-0 flex-1 truncate text-[length:var(--text-body)] font-medium leading-snug">
                            {muc.nhan}
                          </span>
                        </span>
                        {muc.phimGoiY ? (
                          <span className="max-w-[38%] shrink-0 truncate text-[length:var(--text-caption)] tabular-nums text-[var(--text-primary)] opacity-55">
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
          className="khong-in fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] left-1/2 z-50 flex -translate-x-1/2 flex-wrap items-center justify-center gap-x-2.5 gap-y-1 px-4 py-2 text-[length:var(--text-caption)]"
        >
          <Kbd tone="primary">G</Kbd>
          <span className="text-[var(--text-primary)]">
            Đi tới:{' '}
            {[
              { k: 'T', nhan: TEN_TRANG.TONG_QUAN, ok: coQuyen(MA_QUYEN.TONG_QUAN_XEM) },
              { k: 'S', nhan: TEN_TRANG.GIAM_SAT, ok: coQuyen(MA_QUYEN.TONG_QUAN_XEM) },
              { k: 'D', nhan: TEN_TRANG.DICH_VU, ok: coQuyen(MA_QUYEN.DICH_VU_CNTT_XEM) },
              { k: 'M', nhan: TEN_TRANG.MAY_TINH, ok: coQuyen(MA_QUYEN.MAY_TINH_XEM) },
              { k: 'C', nhan: TEN_TRANG.THIET_BI_CNTT, ok: coQuyen(MA_QUYEN.THIET_BI_CNTT_XEM) },
              { k: 'A', nhan: TEN_TRANG.TAI_SAN, ok: coQuyen(MA_QUYEN.TAI_SAN_XEM) },
              { k: 'N', nhan: TEN_TRANG.NHOM_TAI_SAN, ok: coQuyen(MA_QUYEN.TAI_SAN_XEM) },
              { k: 'K', nhan: TEN_TRANG.KHOA_PHONG, ok: coQuyen(MA_QUYEN.KHOA_PHONG_XEM) },
              { k: 'V', nhan: TEN_TRANG.VI_TRI, ok: coQuyen(MA_QUYEN.KHOA_PHONG_XEM) },
              { k: 'U', nhan: TEN_TRANG.NGUOI_DUNG, ok: coQuyen(MA_QUYEN.NGUOI_DUNG_QUAN_LY) },
              { k: 'R', nhan: TEN_TRANG.VAI_TRO, ok: coQuyen(MA_QUYEN.VAI_TRO_QUAN_LY) },
              { k: 'P', nhan: TEN_TRANG.PHAN_QUYEN, ok: coQuyen(MA_QUYEN.VAI_TRO_QUAN_LY) },
              { k: 'L', nhan: TEN_TRANG.NHAT_KY, ok: coQuyen(MA_QUYEN.NHAT_KY_XEM) },
              { k: 'H', nhan: 'Cài đặt', ok: true },
            ]
              .filter((item) => item.ok)
              .map((item, idx) => (
                <span key={item.k}>
                  {idx > 0 ? ' · ' : ''}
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
        bieuTuong="dang-xuat"
        tieuDe="Đăng xuất khỏi QLHT-IT?"
        moTa={
          soTaiKhoanKhac > 0
            ? `Phiên của tài khoản @${nguoiDung.tenDangNhap} sẽ kết thúc và hệ thống tự động chuyển sang tài khoản còn lại trên trình duyệt.`
            : `Bạn sẽ cần đăng nhập lại để tiếp tục sử dụng tài khoản @${nguoiDung.tenDangNhap}.`
        }
        nhanXacNhan="Đăng xuất"
        bienThe="primary"
        dangXuLy={dangDangXuat}
        onConfirm={() => {
          void xuLyDangXuat();
        }}
      />

      <HostXuatBaoCaoKhoaPhong />

      <HopThoaiThemTaiKhoan
        open={moThemTaiKhoan}
        onOpenChange={setMoThemTaiKhoan}
        tenDangNhapHienTai={nguoiDung.tenDangNhap}
        onThanhCong={async (res) => {
          datLaiCaiDatGoc();
          if (!res.nguoiDung.quyen.includes(MA_QUYEN.CAU_HINH_QUAN_LY)) {
            useGiaoDienStore.getState().dongCauHinhHeThong();
          }
          const ndMoi = await apDungNguoiDungMoi(res.nguoiDung, res.taiKhoan);
          thongBao.thanhCong('Đã thêm tài khoản.', {
            description: `Đang sử dụng tài khoản @${ndMoi.tenDangNhap}.`,
          });
        }}
      />
    </>
  );
}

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
  const [prevPathname, setPrevPathname] = useState(pathname);
  const [lopChuyenRoute, setLopChuyenRoute] = useState('mac-route-enter');
  if (prevPathname !== pathname) {
    setPrevPathname(pathname);
    const huongRoute = docHuongDieuHuongRoute();
    setLopChuyenRoute(huongRoute === 'back' ? 'mac-drill-back' : 'mac-route-enter');
  }

  useEffect(() => {
    xoaHuongDieuHuongRoute();
  }, [pathname]);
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
  } = useGiaoDienStore();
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

  useEffect(() => {
    return () => {
      mainSlideAnimRef.current?.cancel();
      mainSlideAnimRef.current = null;
    };
  }, []);

  const xuLyToggleSidebar = useCallback(() => {
    const dangAn = useGiaoDienStore.getState().sidebarThuGon;
    const seAn = !dangAn;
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
  }, [toggleSidebar]);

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

  const coQuyen = useCallback(
    (q?: string) => (!q ? true : nguoiDung.quyen.includes(q)),
    [nguoiDung.quyen],
  );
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
        xuLyToggleSidebar();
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

  const activeHref =
    tatCaMucChoPhep.find(
      (muc) =>
        pathname === muc.href ||
        (muc.href !== '/tong-quan' && pathname.startsWith(`${muc.href}/`)),
    )?.href ?? '';

  useLayoutEffect(() => {
    if (sidebarThuGon) return;
    const nav = navDesktopRef.current;
    const pill = pillDesktopRef.current;
    const activeLink = activeHref ? linkDesktopRefs.current[activeHref] : null;
    if (!nav || !pill || !activeLink) {
      if (pill) pill.style.opacity = '0';
      return;
    }

    const capNhatPill = (tucThoi: boolean) => {
      const target = linkDesktopRefs.current[activeHref];
      if (!target) return;
      if (tucThoi) {
        pill.style.transition = 'none';
      }
      pill.style.transform = `translate3d(0, ${target.offsetTop}px, 0)`;
      pill.style.opacity = '1';
      if (tucThoi) {
        void pill.offsetHeight;
        pill.style.transition = '';
      }
      nav.dataset.sliding = 'true';
    };

    capNhatPill(nav.dataset.sliding !== 'true');

    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => capNhatPill(true));
    ro.observe(nav);
    ro.observe(activeLink);
    return () => ro.disconnect();
  }, [activeHref, sidebarThuGon]);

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
            className="mac-sliding-thumb pointer-events-none absolute left-2.5 right-2.5 top-0 h-9 rounded-full bg-[var(--sidebar-item-active)] shadow-[var(--shadow-sidebar-active)] transition-[transform,opacity] duration-[var(--duration-drawer)] ease-[var(--ease-spring-popover)] motion-reduce:transition-none"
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
                      onClick={() => {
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
                ? 'w-[264px] max-w-[calc(100vw-24px)]'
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
                  onSelect={() => {
                    if (!laDesktop) dongMobileDrawer();
                    router.push('/ho-so');
                  }}
                >
                  <UserCheck className="h-4 w-4 shrink-0 text-[var(--text-primary)]" />
                  Hồ sơ
                </DropdownMenuItem>
                <DropdownMenuItem
                  onSelect={() => {
                    if (!laDesktop) dongMobileDrawer();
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
                      className="z-[70] w-[264px] max-w-[calc(100vw-24px)]"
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
        <div className="relative flex h-12 items-center justify-between gap-2 pl-[max(0.625rem,env(safe-area-inset-left))] pr-[max(0.625rem,env(safe-area-inset-right))] sm:px-3.5">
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
              aria-label="Phòng CNTT — Trang chủ"
              title="Phòng CNTT"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-opacity duration-150 [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-85 focus-visible:outline-2"
            >
              <LogoQltsbv size="sm" />
            </Link>

            {/* Nút đóng/mở Sidebar khóa cố định vị trí trên Top Bar — tô đặc cột trái khi mở, rỗng khi thu */}
            <button
              ref={btnToggleSidebarRef}
              type="button"
              aria-pressed={!sidebarThuGon}
              onClick={xuLyToggleSidebar}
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
              onClick={() => router.forward()}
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

          {/* Tiêu đề 2 dòng căn giữa đúng tâm khung nội dung theo chuẩn iPadOS / macOS 27 */}
          <nav
            aria-label="Breadcrumb"
            data-sidebar-open={!sidebarThuGon ? 'true' : 'false'}
            className="mac-breadcrumb-glide absolute left-1/2 top-1/2 z-0 flex max-w-[calc(100%-176px)] flex-col items-center justify-center gap-[1px] text-center sm:max-w-[calc(100%-272px)] lg:max-w-[calc(100%-412px)]"
          >
            <span
              title={tieuDeTrang}
              className="block max-w-full truncate text-[14px] sm:text-[15px] font-semibold leading-[1.25] tracking-[-0.015em] text-[var(--text-primary)]"
            >
              {tieuDeTrang}
            </span>
            {phuDeTrang ? (
              <span
                title={phuDeTrang}
                className="block max-w-full truncate text-[12px] font-normal leading-[1.25] text-[var(--text-primary)]"
              >
                {phuDeTrang}
              </span>
            ) : null}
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
              <div key={pathname} className={cn('min-w-0', lopChuyenRoute)}>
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
                placeholder="Nhập lệnh, tên trang hoặc mã máy..."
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
                        onMouseEnter={() => setChiSoLenhChon(idx)}
                        onClick={muc.onSelect}
                        className={cn(
                          'flex h-10 w-full items-center justify-between gap-3 rounded-[var(--radius-8)] px-3.5 text-left text-[13.5px] text-[var(--text-primary)] transition-[background-color,transform] duration-[var(--duration-item)] ease-[var(--ease-out)] active:scale-[0.99] cursor-pointer',
                          dangChon && 'bg-[var(--cmd-surface-fill)] font-medium',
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

      {/* Gợi ý chuỗi phím tắt G + <phím> nổi ngắn ở mép dưới */}
      {choPhimG ? (
        <FloatingPopup
          animated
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

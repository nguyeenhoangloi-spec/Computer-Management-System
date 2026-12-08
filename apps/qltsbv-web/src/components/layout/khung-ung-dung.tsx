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
  type ReactNode,
} from 'react';
import { flushSync } from 'react-dom';
import { toast } from 'sonner';
import {
  Boxes,
  Building2,
  ChevronRight,
  Contrast,
  HardDrive,
  History,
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
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Search,
  Settings2,
  ShieldCheck,
  Sun,
  UserCheck,
  UsersRound,
  X,
} from '@/components/icons/qltsbv-icons';
import { goiApi } from '@/lib/api-client';
import { dinhDangSo } from '@/lib/format';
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
import { useGiaoDienStore } from '@/stores/giao-dien.store';
import { BangPhimTatDialog } from './bang-phim-tat-dialog';
import { ConfirmDestructiveDialog } from '../ui/alert-dialog';
import { Button } from '../ui/button';
import { Dialog, DialogClose, DialogContent, DialogTitle } from '../ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu';

interface MucMenu {
  href: string;
  nhan: string;
  quyen?: string;
  icon: typeof LayoutDashboard;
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
        icon: HardDrive,
      },
      { href: '/nhom-tai-san', nhan: 'Nhóm tài sản', quyen: MA_QUYEN.TAI_SAN_XEM, icon: Boxes },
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

interface ViewTransitionLike {
  finished?: Promise<unknown>;
  ready?: Promise<unknown>;
  updateCallbackDone?: Promise<unknown>;
  skipTransition?: () => void;
}

let activeViewTransition: ViewTransitionLike | null = null;

function chuyenDongViewTransition(capNhat: () => void) {
  if (typeof document === 'undefined' || typeof window === 'undefined') {
    capNhat();
    return;
  }
  const giamChuyenDong = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const docWithVt = document as Document & {
    startViewTransition?: (cb: () => void) => ViewTransitionLike;
  };
  if (giamChuyenDong || typeof docWithVt.startViewTransition !== 'function') {
    capNhat();
    return;
  }
  try {
    activeViewTransition?.skipTransition?.();
  } catch {
    // Bo qua neu transition truoc da hoan tat
  }
  try {
    const vt = docWithVt.startViewTransition(() => {
      flushSync(capNhat);
    });
    activeViewTransition = vt;
    vt.ready?.catch(() => {});
    vt.updateCallbackDone?.catch(() => {});
    vt.finished
      ?.catch(() => {})
      .finally(() => {
        if (activeViewTransition === vt) activeViewTransition = null;
      });
  } catch {
    capNhat();
  }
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
  const queryClient = useQueryClient();
  const { theme, setTheme } = useTheme();
  const mounted = useIsMounted();
  const { sidebarThuGon, cheDoKinh, toggleSidebar, toggleCheDoKinh } = useGiaoDienStore();

  const [mobileDrawerMounted, setMobileDrawerMounted] = useState(false);
  const [mobileDrawerState, setMobileDrawerState] = useState<'open' | 'closing'>('open');
  const [moMenuTaiKhoanDesktop, setMoMenuTaiKhoanDesktop] = useState(false);
  const [moMenuTaiKhoanMobile, setMoMenuTaiKhoanMobile] = useState(false);
  const closeDrawerTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [commandMo, setCommandMo] = useState(false);
  const [tuKhoaLenh, setTuKhoaLenh] = useState('');
  const [chiSoLenhChon, setChiSoLenhChon] = useState(0);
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

  function moMobileDrawer() {
    if (closeDrawerTimer.current) clearTimeout(closeDrawerTimer.current);
    setMobileDrawerMounted(true);
    setMobileDrawerState('open');
  }

  const dongMobileDrawer = useCallback(() => {
    setMoMenuTaiKhoanMobile(false);
    setMobileDrawerState('closing');
    if (closeDrawerTimer.current) clearTimeout(closeDrawerTimer.current);
    closeDrawerTimer.current = setTimeout(() => {
      setMobileDrawerMounted(false);
    }, 300);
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

      // Ctrl+B (Windows/Linux) / ⌘B (macOS): Thu gọn / mở rộng thanh điều hướng trên Desktop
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
        toggleSidebar();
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
    toggleSidebar,
  ]);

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
  const tuKhoaChuan = tuKhoaLenh.trim().toLowerCase();
  const mucLoc = tatCaMucChoPhep.filter((m) => m.nhan.toLowerCase().includes(tuKhoaChuan));

  const danhSachLenh = [
    ...(tuKhoaLenh.trim() && coQuyen(MA_QUYEN.MAY_TINH_XEM)
      ? [
          {
            id: 'tim-may-tinh',
            nhan: `Tìm máy tính "${tuKhoaLenh.trim()}"`,
            icon: Search,
            phimGoiY: 'Enter',
            onSelect: timNhanhMayTinh,
          },
        ]
      : []),
    ...mucLoc.map((m) => {
      const biKhoa = !coQuyen(m.quyen);
      return {
        id: m.href,
        nhan: biKhoa ? `${m.nhan} (Khóa)` : m.nhan,
        icon: biKhoa ? Lock : m.icon,
        phimGoiY: biKhoa ? 'Chưa cấp quyền' : (undefined as string | undefined),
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
    ...(!tuKhoaChuan || 'phím tắt bàn phím shortcut'.includes(tuKhoaChuan)
      ? [
          {
            id: 'mo-bang-phim-tat',
            nhan: 'Xem bảng phím tắt bàn phím',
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

  const activeHref =
    tatCaMucChoPhep.find(
      (muc) =>
        pathname === muc.href ||
        (muc.href !== '/tong-quan' && pathname.startsWith(`${muc.href}/`)),
    )?.href ?? '';

  useLayoutEffect(() => {
    const nav = navDesktopRef.current;
    const pill = pillDesktopRef.current;
    const activeLink = activeHref ? linkDesktopRefs.current[activeHref] : null;
    if (!nav || !pill || !activeLink) {
      if (pill) pill.style.opacity = '0';
      return;
    }

    const capNhatPill = () => {
      const target = linkDesktopRefs.current[activeHref];
      if (!target) return;
      pill.style.transform = `translate3d(0, ${target.offsetTop}px, 0)`;
      pill.style.opacity = '1';
      nav.dataset.sliding = 'true';
    };

    capNhatPill();

    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(capNhatPill);
    ro.observe(nav);
    ro.observe(activeLink);
    return () => ro.disconnect();
  }, [activeHref, sidebarThuGon]);

  const noiDungSidebar = (thuGon: boolean, laDesktop: boolean) => (
    <div className="flex h-full flex-col">
      {/* Hàng Logo khóa tọa độ tuyệt đối (w-12 cố định) — không dịch chuyển khi thu gọn */}
      <div className="flex h-14 shrink-0 items-center px-3">
        <Link
          href={trangMacDinh}
          title={thuGon ? 'Phòng CNTT' : undefined}
          className="flex min-w-0 items-center rounded-[var(--radius-6)] focus-visible:outline-2"
        >
          <span className="flex h-10 w-12 shrink-0 items-center justify-center">
            <LogoQltsbv size="sm" />
          </span>
          <span
            aria-hidden={thuGon}
            className={cn(
              'truncate pl-0.5 text-lg font-bold leading-snug tracking-tight text-[var(--text-primary)] transition-[opacity,transform] duration-180 ease-[var(--ease-out)]',
              thuGon ? 'pointer-events-none w-0 -translate-x-2 pl-0 opacity-0' : 'opacity-100 translate-x-0',
            )}
          >
            Phòng CNTT
          </span>
        </Link>
      </div>

      {/* Danh sách điều hướng: khóa trục X (w-12) và giữ nguyên chiều cao nhóm -> ΔX = 0, ΔY = 0 */}
      <nav
        ref={laDesktop ? navDesktopRef : undefined}
        aria-label="Điều hướng chính"
        className="mac-scroll-clean relative flex-1 overflow-y-auto overscroll-contain px-3 py-2 space-y-2.5"
      >
        {laDesktop ? (
          <span
            ref={pillDesktopRef}
            aria-hidden="true"
            style={{ opacity: 0 }}
            className="pointer-events-none absolute left-3 right-3 top-0 h-9 rounded-[var(--radius-4)] bg-[var(--bg-subtle)] dark:bg-[var(--bg-subtle-hover)] transition-[transform,opacity] duration-220 ease-[var(--ease-out)]"
          />
        ) : null}
        {nhomHienThi.map((nhom) => (
          <div key={nhom.nhom}>
            <div className="flex h-5 items-center">
              {thuGon ? (
                <span
                  aria-hidden="true"
                  className="mx-auto h-0.5 w-4 rounded-full bg-black/[0.08] dark:bg-white/[0.12]"
                />
              ) : (
                <p className="truncate px-3 text-xs font-medium text-[var(--text-muted)]">
                  {nhom.nhom}
                </p>
              )}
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
                        title={
                          thuGon
                            ? `${muc.nhan} — Chưa được cấp quyền (bấm xem đường dẫn gửi Admin)`
                            : `Chưa được cấp quyền ${muc.quyen ?? ''} — bấm để xem đường dẫn gửi Admin`
                        }
                        aria-label={`${muc.nhan} (Chưa được cấp quyền)`}
                        className="relative z-10 flex h-11 lg:h-9 w-full items-center rounded-[var(--radius-4)] text-[13.5px] font-medium text-[var(--text-muted)] opacity-75 transition-[background-color,opacity] duration-150 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)] [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-100 cursor-pointer"
                      >
                        <span className="flex h-9 w-12 shrink-0 items-center justify-center">
                          <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                        </span>
                        <span
                          aria-hidden={thuGon}
                          className={cn(
                            'flex min-w-0 flex-1 items-center justify-between gap-2 pr-3 transition-[opacity,transform] duration-180 ease-[var(--ease-out)]',
                            thuGon
                              ? 'pointer-events-none w-0 -translate-x-2 opacity-0 pr-0'
                              : 'opacity-100 translate-x-0',
                          )}
                        >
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
                      title={thuGon ? muc.nhan : undefined}
                      aria-current={active ? 'page' : undefined}
                      className={cn(
                        'mac-btn-glass-press relative z-10 flex h-11 lg:h-9 items-center rounded-[var(--radius-4)] text-[13.5px] font-medium transition-[background-color,transform] duration-150 ease-[var(--ease-apple)]',
                        active
                          ? cn(
                              'text-[var(--text-primary)] font-semibold',
                              laDesktop
                                ? 'bg-[var(--bg-subtle)] dark:bg-[var(--bg-subtle-hover)] [[data-sliding="true"]_&]:bg-transparent'
                                : 'bg-[var(--bg-subtle)] dark:bg-[var(--bg-subtle-hover)]',
                            )
                          : 'text-[var(--text-primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)]',
                      )}
                    >
                      <span className="flex h-9 w-12 shrink-0 items-center justify-center">
                        <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                      </span>
                      <span
                        aria-hidden={thuGon}
                        className={cn(
                          'truncate pr-3 transition-[opacity,transform] duration-180 ease-[var(--ease-out)]',
                          thuGon
                            ? 'pointer-events-none w-0 -translate-x-2 opacity-0 pr-0'
                            : 'opacity-100 translate-x-0',
                        )}
                      >
                        {muc.nhan}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Khối tài khoản ở đáy sidebar — khóa tọa độ avatar (w-12) giống thanh điều hướng */}
      <div className="shrink-0 p-3 pt-2">
        <DropdownMenu
          open={laDesktop ? moMenuTaiKhoanDesktop : moMenuTaiKhoanMobile}
          onOpenChange={(open) => {
            if (open) dangMoHopThoaiTuMenuRef.current = false;
            if (laDesktop) {
              setMoMenuTaiKhoanDesktop(open);
            } else {
              setMoMenuTaiKhoanMobile(open);
            }
          }}
        >
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              aria-label={`Tài khoản ${nguoiDung.hoTen}`}
              title={thuGon ? `${nguoiDung.hoTen} (@${nguoiDung.tenDangNhap})` : undefined}
              className="mac-btn-glass-press flex w-full items-center rounded-full py-1.5 text-left text-[var(--text-primary)] transition-[background-color,transform] duration-150 ease-[var(--ease-apple)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)] data-[state=open]:bg-[var(--bg-subtle)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] cursor-pointer"
            >
              <span className="flex h-9 w-12 shrink-0 items-center justify-center">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--primary-solid)] text-sm font-semibold text-[var(--text-on-primary)]">
                  {layChuCaiDau(nguoiDung.hoTen)}
                </span>
              </span>
              <span
                aria-hidden={thuGon}
                className={cn(
                  'flex min-w-0 flex-1 items-center gap-2 pr-2.5 transition-[opacity,transform] duration-180 ease-[var(--ease-out)]',
                  thuGon
                    ? 'pointer-events-none w-0 -translate-x-2 opacity-0 pr-0'
                    : 'opacity-100 translate-x-0',
                )}
              >
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13px] font-semibold leading-snug text-[var(--text-primary)]">
                    {nguoiDung.hoTen}
                  </span>
                  <span className="block truncate text-xs leading-snug text-[var(--text-secondary)]">
                    @{nguoiDung.tenDangNhap}
                  </span>
                </span>
                <MoreHorizontal
                  className="h-4 w-4 shrink-0 text-[var(--text-secondary)]"
                  aria-hidden="true"
                />
              </span>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            side={thuGon ? 'right' : 'top'}
            align={thuGon ? 'end' : 'start'}
            sideOffset={thuGon ? 12 : 8}
            className="z-[60] w-[236px]"
            onCloseAutoFocus={(e) => {
              if (dangMoHopThoaiTuMenuRef.current) {
                e.preventDefault();
                dangMoHopThoaiTuMenuRef.current = false;
              }
            }}
          >
            <div className="px-2.5 py-2">
              <p
                className="line-clamp-2 text-[13px] font-semibold leading-snug text-[var(--text-primary)] [overflow-wrap:anywhere]"
                title={nguoiDung.hoTen}
              >
                {nguoiDung.hoTen}
              </p>
              <p
                className="mt-0.5 truncate text-xs leading-snug text-[var(--text-secondary)]"
                title={nguoiDung.vaiTro[0]?.tenVaiTro ?? 'Nội bộ'}
              >
                {nguoiDung.vaiTro[0]?.tenVaiTro ?? 'Nội bộ'}
              </p>
            </div>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onSelect={() => {
                if (!laDesktop) dongMobileDrawer();
                router.push('/ho-so');
              }}
            >
              <UserCheck className="h-3.5 w-3.5" />
              Hồ sơ & MFA
            </DropdownMenuItem>
            <DropdownMenuItem
              onSelect={() => {
                if (!laDesktop) dongMobileDrawer();
                router.push('/ho-so?tab=quyen');
              }}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Quyền của tôi ({dinhDangSo(nguoiDung.quyen.length)})
            </DropdownMenuItem>
            <DropdownMenuItem
              onSelect={() => {
                if (!laDesktop) dongMobileDrawer();
                router.push('/ho-so?tab=mat-khau');
              }}
            >
              <KeyRound className="h-3.5 w-3.5" />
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
              <Keyboard className="h-3.5 w-3.5" />
              <span className="flex-1">Phím tắt</span>
              <kbd className="rounded bg-[var(--bg-subtle)] px-1.5 py-0.5 font-mono text-xs text-[var(--text-muted)]">
                ?
              </kbd>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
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
              className="text-[var(--error)] focus:text-[var(--error)]"
            >
              <LogOut className="h-3.5 w-3.5" />
              Đăng xuất
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );

  return (
    <div className="mac-desktop-canvas flex min-h-dvh w-full max-w-full text-[var(--text-primary)]">
      {/* Floating macOS 27 Glass Sidebar (Desktop — 72px ↔ 252px, tọa độ icon khóa tuyệt đối) */}
      <aside
        className={cn(
          'hidden shrink-0 py-3 pl-3 lg:block khong-in',
          sidebarThuGon ? 'w-[84px]' : 'w-[264px]',
        )}
      >
        <div className="mac-glass-sidebar mac-sidebar-vt sticky top-3 h-[calc(100dvh-1.5rem)] overflow-hidden rounded-[var(--radius-window)]">
          {noiDungSidebar(sidebarThuGon, true)}
        </div>
      </aside>

      {/* Mobile Drawer — mở và đóng trượt đối xứng mượt mà */}
      {mobileDrawerMounted ? (
        <div
          data-drawer-open={mobileDrawerState === 'open' ? 'true' : 'false'}
          className="fixed inset-0 z-50 flex lg:hidden khong-in"
        >
          <div
            data-state={mobileDrawerState}
            className="mac-drawer-overlay fixed inset-0 bg-slate-950/32 backdrop-blur-[10px]"
            onClick={dongMobileDrawer}
            aria-hidden="true"
          />
          <div
            data-state={mobileDrawerState}
            className="mac-glass-surface mac-drawer-panel relative z-10 ml-[max(0.75rem,env(safe-area-inset-left))] mr-3 my-[max(0.75rem,env(safe-area-inset-top))] h-[calc(100dvh-max(1.5rem,env(safe-area-inset-top)+env(safe-area-inset-bottom)))] w-72 max-w-[calc(100vw-1.5rem)] overflow-hidden rounded-[var(--radius-window)] pb-[env(safe-area-inset-bottom)]"
          >
            <button
              type="button"
              onClick={dongMobileDrawer}
              aria-label="Đóng menu"
              className="mac-btn-glass-press absolute right-4 top-4 z-20 inline-flex h-9 w-9 sm:h-8 sm:w-8 items-center justify-center rounded-full bg-[var(--bg-subtle)] text-[var(--text-primary)] transition-colors [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle-hover)] after:absolute after:-inset-1.5 after:content-[''] md:after:hidden cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
            {noiDungSidebar(false, false)}
          </div>
        </div>
      ) : null}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Progressive Blur Mask (macOS 27 Scroll Edge Effect) */}
        <div className="mac-top-progressive-blur khong-in" aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
        </div>

        {/* Floating Translucent Toolbar (macOS 27 — đồng trục lề tuyệt đối với Main) */}
        <header className="mac-glass-toolbar sticky top-[max(0.75rem,env(safe-area-inset-top))] z-30 mx-3.5 mt-3 flex h-13 items-center justify-between gap-2 rounded-[var(--radius-toolbar)] px-3 sm:mx-4 sm:px-3.5 lg:mx-6 lg:px-4 khong-in">
          <div className="flex min-w-0 items-center gap-2">
            <button
              type="button"
              onClick={moMobileDrawer}
              aria-label="Mở menu điều hướng"
              className="mac-btn-glass-press relative inline-flex h-10 w-10 items-center justify-center rounded-full text-[var(--text-primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)] after:absolute after:-inset-0.5 after:content-[''] lg:hidden cursor-pointer"
            >
              <Menu className="h-4 w-4" />
            </button>
            {/* Nút đóng/mở Sidebar đặt cố định trên Toolbar chuẩn macOS 27 Finder — icon Sidebar không dịch chuyển */}
            <button
              type="button"
              onClick={() => chuyenDongViewTransition(toggleSidebar)}
              aria-label={sidebarThuGon ? 'Mở rộng thanh điều hướng' : 'Thu gọn thanh điều hướng'}
              title={sidebarThuGon ? 'Mở rộng thanh điều hướng' : 'Thu gọn thanh điều hướng'}
              className="mac-btn-glass-press hidden h-9 w-9 items-center justify-center rounded-full text-[var(--text-primary)] transition-colors duration-150 hover:bg-[var(--bg-subtle)] lg:inline-flex cursor-pointer"
            >
              {sidebarThuGon ? (
                <PanelLeftOpen className="h-4 w-4" />
              ) : (
                <PanelLeftClose className="h-4 w-4" />
              )}
            </button>
            <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-xs">
              {breadcrumbs.map((crumb, idx) => (
                <span key={crumb} className="flex min-w-0 items-center gap-1.5">
                  {idx > 0 ? (
                    <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
                  ) : null}
                  <span
                    title={crumb}
                    className={cn(
                      'truncate',
                      idx === breadcrumbs.length - 1
                        ? 'font-semibold text-[var(--text-primary)]'
                        : 'text-[var(--text-secondary)]',
                    )}
                  >
                    {crumb}
                  </span>
                </span>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setChiSoLenhChon(0);
                setCommandMo(true);
              }}
              aria-label={`Tìm kiếm nhanh (${laMacOs ? '⌘K' : 'Ctrl+K'})`}
              className="mac-btn-glass-press hidden sm:inline-flex min-h-[34px] items-center justify-between gap-4 rounded-full bg-[var(--bg-control)] px-3.5 text-xs text-[var(--text-primary)] shadow-[var(--shadow-control)] transition-[background-color,box-shadow,transform] duration-150 ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-control-hover)] cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <Search className="h-3.5 w-3.5" aria-hidden="true" />
                Tìm kiếm
              </span>
              <kbd className="inline-flex min-w-[52px] justify-center rounded-full bg-[var(--bg-surface)] px-2 py-0.5 font-mono text-xs font-medium text-[var(--text-secondary)] shadow-[0_1px_2px_rgba(0,0,0,0.06)]">
                {laMacOs ? '⌘K' : 'Ctrl+K'}
              </kbd>
            </button>

            {coQuyen(MA_QUYEN.TAI_SAN_THEM) && coQuyen(MA_QUYEN.MAY_TINH_XEM) ? (
              <Button asChild size="sm" className="hidden md:inline-flex rounded-full px-3.5">
                <Link href="/may-tinh?taoMoi=1">
                  <Plus className="h-3.5 w-3.5" />
                  Thêm
                </Link>
              </Button>
            ) : laCheDoHienKhoa ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  moThongBaoKhoa(
                    [MA_QUYEN.TAI_SAN_THEM, MA_QUYEN.MAY_TINH_XEM],
                    'Thêm mới máy tính từ thanh công cụ',
                    '/may-tinh?taoMoi=1',
                  )
                }
                className="hidden md:inline-flex rounded-full border-dashed px-3.5 text-[var(--text-muted)]"
              >
                <Lock className="h-3.5 w-3.5" />
                Thêm
              </Button>
            ) : null}

            <button
              type="button"
              onClick={() => chuyenDongViewTransition(toggleCheDoKinh)}
              aria-label={
                cheDoKinh === 'glass'
                  ? 'Đang bật Kính mờ — chuyển sang Nền đục'
                  : 'Đang bật Nền đục — chuyển sang Kính mờ'
              }
              title={cheDoKinh === 'glass' ? 'Hiệu ứng kính mờ' : 'Nền đục dễ đọc'}
              className="mac-btn-glass-press relative inline-flex h-9 w-9 items-center justify-center rounded-full text-[var(--text-primary)] transition-colors duration-150 ease-[var(--ease-apple)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)] after:absolute after:-inset-1 after:content-[''] md:after:hidden cursor-pointer"
            >
              <Contrast className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              aria-label="Chuyển đổi giao diện Sáng / Tối"
              className="mac-btn-glass-press relative inline-flex h-9 w-9 items-center justify-center rounded-full text-[var(--text-primary)] transition-colors duration-150 ease-[var(--ease-apple)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)] after:absolute after:-inset-1 after:content-[''] md:after:hidden cursor-pointer"
            >
              <span className="inline-grid place-items-center [&>*]:col-start-1 [&>*]:row-start-1">
                <Sun
                  className={cn(
                    'h-4 w-4 transition-[opacity,transform,filter] duration-150 ease-[var(--ease-out)] motion-reduce:transition-opacity',
                    mounted && theme === 'dark'
                      ? 'scale-100 opacity-100 blur-0'
                      : 'scale-75 opacity-0 blur-[2px]',
                  )}
                  aria-hidden="true"
                />
                <Moon
                  className={cn(
                    'h-4 w-4 transition-[opacity,transform,filter] duration-150 ease-[var(--ease-out)] motion-reduce:transition-opacity',
                    mounted && theme === 'dark'
                      ? 'scale-75 opacity-0 blur-[2px]'
                      : 'scale-100 opacity-100 blur-0',
                  )}
                  aria-hidden="true"
                />
              </span>
            </button>
          </div>
        </header>

        <main className="min-w-0 flex-1 px-3.5 pb-[max(2rem,env(safe-area-inset-bottom))] pt-5 sm:px-4 sm:pt-6 lg:px-6 lg:pt-6">
          <div className="min-w-0">
            {children}
          </div>
        </main>
      </div>

      {/* Spotlight Command Palette — điều hướng nhanh bằng ↑ ↓ Enter Esc */}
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
        <DialogContent khongHieuUng anNutDong className="khong-in max-w-lg overflow-hidden p-4 sm:p-5">
          <DialogTitle className="sr-only">Tìm kiếm nhanh</DialogTitle>
          <div className="flex items-center gap-2.5">
            <form
              className="min-w-0 flex-1"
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
              <div className="flex items-center gap-2.5 rounded-full bg-[var(--bg-control)] px-4 shadow-[var(--shadow-control)] transition-[box-shadow,background-color] duration-200 ease-[var(--ease-apple)] hover:bg-[var(--bg-control-hover)] focus-within:bg-[var(--bg-control-focus)] focus-within:shadow-[inset_0_0_0_2px_var(--ring-focus)]">
                <Search className="h-4 w-4 shrink-0 text-[var(--text-muted)]" aria-hidden="true" />
                <input
                  autoFocus
                  type="text"
                  inputMode="search"
                  enterKeyHint="search"
                  autoComplete="off"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  placeholder="Mã tài sản, IP, Serial hoặc mở trang..."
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
                  className="h-10 w-full bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-placeholder)] outline-none focus:outline-none focus-visible:outline-none"
                />
              </div>
            </form>
            <DialogClose asChild>
              <button
                type="button"
                aria-label="Đóng tìm kiếm nhanh"
                className="khong-in mac-btn-glass-press relative inline-flex h-9 w-9 sm:h-8 sm:w-8 shrink-0 items-center justify-center rounded-full bg-[var(--bg-subtle)] text-[var(--text-primary)] transition-colors [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle-hover)] after:absolute after:-inset-1.5 after:content-[''] md:after:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </DialogClose>
          </div>
          <div
            role="listbox"
            aria-label="Kết quả tìm kiếm nhanh"
            className="mac-scroll-clean mt-2 max-h-72 overflow-y-auto overscroll-contain space-y-0.5"
          >
            {danhSachLenh.map((muc, idx) => {
              const Icon = muc.icon;
              const dangChon = idx === chiSoLenhHopLe;
              return (
                <button
                  key={muc.id}
                  type="button"
                  role="option"
                  aria-selected={dangChon}
                  onMouseEnter={() => setChiSoLenhChon(idx)}
                  onClick={muc.onSelect}
                  className={cn(
                    'flex w-full items-center justify-between gap-2.5 rounded-[var(--radius-6)] px-3 py-2 text-left text-sm transition-[background-color,transform] duration-150 ease-[var(--ease-out)] active:scale-[0.985] cursor-pointer',
                    dangChon
                      ? 'bg-[var(--primary-soft)] font-medium text-[var(--primary)]'
                      : 'text-[var(--text-primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)]',
                  )}
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <Icon
                      className={cn(
                        'h-4 w-4 shrink-0',
                        dangChon ? 'text-[var(--primary)]' : 'text-[var(--text-secondary)]',
                      )}
                    />
                    <span className="truncate">{muc.nhan}</span>
                  </span>
                  {muc.phimGoiY ? (
                    <kbd className="shrink-0 rounded bg-[var(--bg-surface)] px-1.5 py-0.5 font-mono text-xs text-[var(--text-muted)] shadow-[0_1px_0_var(--border)]">
                      {muc.phimGoiY}
                    </kbd>
                  ) : null}
                </button>
              );
            })}
          </div>
          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] px-1.5 pt-2.5 text-xs text-[var(--text-muted)]">
            <span className="inline-flex items-center gap-2">
              <span className="inline-flex items-center gap-1">
                <kbd className="rounded-full bg-[var(--bg-subtle)] px-1.5 py-0.5 font-mono text-xs font-medium text-[var(--text-primary)]">
                  ↑↓
                </kbd>
                di chuyển
              </span>
              <span className="inline-flex items-center gap-1">
                <kbd className="rounded-full bg-[var(--bg-subtle)] px-1.5 py-0.5 font-mono text-xs font-medium text-[var(--text-primary)]">
                  Enter
                </kbd>
                chọn
              </span>
            </span>
            <span className="inline-flex items-center gap-1">
              <kbd className="rounded-full bg-[var(--bg-subtle)] px-1.5 py-0.5 font-mono text-xs font-medium text-[var(--text-primary)]">
                Esc
              </kbd>
              đóng
            </span>
          </div>
        </DialogContent>
      </Dialog>

      <BangPhimTatDialog open={moBangPhimTat} onOpenChange={setMoBangPhimTat} />

      {/* Gợi ý chuỗi phím tắt G + <phím> nổi ngắn ở mép dưới */}
      {choPhimG ? (
        <div
          role="status"
          aria-live="polite"
          className="khong-in mac-glass-popup fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] left-1/2 z-50 flex -translate-x-1/2 flex-wrap items-center justify-center gap-x-2.5 gap-y-1 px-4 py-2 text-xs text-[var(--text-primary)]"
        >
          <kbd className="rounded bg-[var(--primary-soft)] px-1.5 py-0.5 font-mono text-xs font-semibold text-[var(--primary)]">
            G
          </kbd>
          <span className="text-[var(--text-secondary)]">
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
                  {idx > 0 ? ' · ' : ''}
                  <strong>{item.k}</strong> {item.nhan}
                </span>
              ))}
          </span>
          <span className="text-xs text-[var(--text-muted)]">(Esc hủy)</span>
        </div>
      ) : null}

      <ConfirmDestructiveDialog
        open={moXacNhanDangXuat}
        onOpenChange={(open) => {
          if (!open) dangMoHopThoaiTuMenuRef.current = false;
          setMoXacNhanDangXuat(open);
        }}
        tieuDe="Đăng xuất khỏi hệ thống?"
        moTa={`Phiên làm việc hiện tại của tài khoản "${nguoiDung.hoTen}" sẽ kết thúc. Bạn cần đăng nhập lại để tiếp tục sử dụng.`}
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

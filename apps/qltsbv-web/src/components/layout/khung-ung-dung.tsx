'use client';

import { MA_QUYEN, type NguoiDungHienTai } from '@qltsbv/types';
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
  History,
  KeyRound,
  LayoutDashboard,
  LogoQltsbv,
  LogOut,
  MapPin,
  Menu,
  Monitor,
  Moon,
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
import { cn } from '@/lib/utils';
import { useGiaoDienStore } from '@/stores/giao-dien.store';
import { Button } from '../ui/button';
import { Dialog, DialogContent, DialogTitle } from '../ui/dialog';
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
  const closeDrawerTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [commandMo, setCommandMo] = useState(false);
  const [tuKhoaLenh, setTuKhoaLenh] = useState('');

  const navDesktopRef = useRef<HTMLElement | null>(null);
  const pillDesktopRef = useRef<HTMLSpanElement | null>(null);
  const linkDesktopRefs = useRef<Record<string, HTMLAnchorElement | null>>({});

  function moMobileDrawer() {
    if (closeDrawerTimer.current) clearTimeout(closeDrawerTimer.current);
    setMobileDrawerMounted(true);
    setMobileDrawerState('open');
  }

  const dongMobileDrawer = useCallback(() => {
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

  const coQuyen = (q?: string) => (!q ? true : nguoiDung.quyen.includes(q));
  const nhomHienThi = NHOM_MENU.map((n) => ({
    ...n,
    muc: n.muc.filter((m) => coQuyen(m.quyen)),
  })).filter((n) => n.muc.length > 0);

  const breadcrumbs =
    BREADCRUMB_MAP.find(([prefix]) => pathname.startsWith(prefix))?.[1] ?? ['QLTSBV'];

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandMo((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  async function xuLyDangXuat() {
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
  const mucLoc = tatCaMucChoPhep.filter((m) =>
    m.nhan.toLowerCase().includes(tuKhoaLenh.trim().toLowerCase()),
  );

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
      pill.style.height = `${target.offsetHeight}px`;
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
          href="/tong-quan"
          className="flex items-center rounded-[var(--radius-6)] focus-visible:outline-2"
        >
          <span className="flex h-10 w-12 shrink-0 items-center justify-center">
            <LogoQltsbv size="sm" />
          </span>
          <span
            aria-hidden={thuGon}
            className={cn(
              'truncate text-sm font-semibold tracking-tight text-[var(--text-primary)] transition-[opacity,transform] duration-250 ease-[var(--ease-apple)]',
              thuGon ? 'pointer-events-none w-0 -translate-x-2 opacity-0' : 'opacity-100 translate-x-0',
            )}
          >
            QLTSBV
          </span>
        </Link>
      </div>

      {/* Danh sách điều hướng: khóa trục X (w-12) và giữ nguyên chiều cao nhóm -> ΔX = 0, ΔY = 0 */}
      <nav
        ref={laDesktop ? navDesktopRef : undefined}
        aria-label="Điều hướng chính"
        className="mac-scroll-clean relative flex-1 overflow-y-auto px-3 py-2 space-y-2.5"
      >
        {laDesktop ? (
          <span
            ref={pillDesktopRef}
            aria-hidden="true"
            style={{ opacity: 0 }}
            className="pointer-events-none absolute left-3 right-3 top-0 rounded-[var(--radius-4)] bg-[var(--primary-soft)] transition-[transform,height,opacity] duration-[360ms] ease-[var(--ease-apple-silk)]"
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
                <p className="truncate px-3 text-[11px] font-medium text-[var(--text-muted)]">
                  {nhom.nhom}
                </p>
              )}
            </div>
            <ul className="space-y-0.5">
              {nhom.muc.map((muc) => {
                const Icon = muc.icon;
                const active = muc.href === activeHref;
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
                        'mac-btn-glass-press relative z-10 flex h-9 items-center rounded-[var(--radius-4)] text-[13.5px] font-medium transition-[background-color,transform] duration-200 ease-[var(--ease-apple)]',
                        active
                          ? cn(
                              'text-[var(--primary)] font-semibold',
                              laDesktop
                                ? 'bg-[var(--primary-soft)] [[data-sliding="true"]_&]:bg-transparent'
                                : 'bg-[var(--primary-soft)]',
                            )
                          : 'text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]',
                      )}
                    >
                      <span className="flex h-9 w-12 shrink-0 items-center justify-center">
                        <Icon className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                      </span>
                      <span
                        aria-hidden={thuGon}
                        className={cn(
                          'truncate pr-3 transition-[opacity,transform] duration-250 ease-[var(--ease-apple)]',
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
        <div className="fixed inset-0 z-50 flex lg:hidden khong-in">
          <div
            data-state={mobileDrawerState}
            className="mac-drawer-overlay fixed inset-0 bg-slate-950/32 backdrop-blur-[10px]"
            onClick={dongMobileDrawer}
            aria-hidden="true"
          />
          <div
            data-state={mobileDrawerState}
            className="mac-glass-surface mac-drawer-panel relative z-10 m-3 h-[calc(100dvh-1.5rem)] w-72 max-w-[calc(100vw-1.5rem)] overflow-hidden rounded-[var(--radius-window)]"
          >
            <button
              type="button"
              onClick={dongMobileDrawer}
              aria-label="Đóng menu"
              className="mac-btn-glass-press absolute right-3 top-3 z-20 inline-flex h-9 w-9 items-center justify-center rounded-full bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:bg-[var(--bg-subtle-hover)] cursor-pointer"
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
              className="mac-btn-glass-press inline-flex h-10 w-10 items-center justify-center rounded-full text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] lg:hidden cursor-pointer"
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
                <PanelLeftOpen className="h-4 w-4" strokeWidth={1.7} />
              ) : (
                <PanelLeftClose className="h-4 w-4" strokeWidth={1.7} />
              )}
            </button>
            <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-xs">
              {breadcrumbs.map((crumb, idx) => (
                <span key={crumb} className="flex min-w-0 items-center gap-1.5">
                  {idx > 0 ? (
                    <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
                  ) : null}
                  <span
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
              onClick={() => setCommandMo(true)}
              className="hidden sm:inline-flex min-h-[34px] items-center justify-between gap-4 rounded-full bg-[var(--bg-subtle)] px-3.5 text-xs text-[var(--text-primary)] transition-colors duration-150 ease-[var(--ease-apple)] hover:bg-[var(--bg-subtle-hover)] cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <Search className="h-3.5 w-3.5" aria-hidden="true" />
                Tìm kiếm
              </span>
              <kbd className="rounded-full bg-[var(--bg-surface)] px-1.5 py-0.5 font-mono text-[11px] text-[var(--text-secondary)] shadow-[0_1px_2px_rgba(0,0,0,0.06)]">
                ⌘K
              </kbd>
            </button>

            {coQuyen(MA_QUYEN.TAI_SAN_THEM) ? (
              <Button asChild size="sm" className="hidden md:inline-flex rounded-full px-3.5">
                <Link href="/may-tinh?taoMoi=1">
                  <Plus className="h-3.5 w-3.5" />
                  Thêm
                </Link>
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
              className="mac-btn-glass-press inline-flex h-9 w-9 items-center justify-center rounded-full text-[var(--text-primary)] transition-colors duration-150 ease-[var(--ease-apple)] hover:bg-[var(--bg-subtle)] cursor-pointer"
            >
              <Contrast className="h-4 w-4" strokeWidth={1.7} />
            </button>

            <button
              type="button"
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              aria-label="Chuyển đổi giao diện Sáng / Tối"
              className="mac-btn-glass-press inline-flex h-9 w-9 items-center justify-center rounded-full text-[var(--text-primary)] transition-colors duration-150 ease-[var(--ease-apple)] hover:bg-[var(--bg-subtle)] cursor-pointer"
            >
              {mounted && theme === 'dark' ? (
                <Sun className="h-4 w-4" strokeWidth={1.7} />
              ) : (
                <Moon className="h-4 w-4" strokeWidth={1.7} />
              )}
            </button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  aria-label={`Tài khoản ${nguoiDung.hoTen}`}
                  className="inline-flex h-[34px] w-[34px] items-center justify-center gap-2 rounded-full bg-[var(--bg-subtle)] p-0 text-xs font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-subtle-hover)] sm:w-auto sm:justify-start sm:pl-1.5 sm:pr-3 cursor-pointer"
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--primary-solid)] text-[11px] font-semibold text-[var(--text-on-primary)]">
                    {nguoiDung.hoTen.slice(0, 1).toUpperCase()}
                  </span>
                  <span className="hidden sm:inline max-w-[130px] truncate">
                    {nguoiDung.hoTen}
                  </span>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <div className="px-2.5 py-2">
                  <p className="text-xs font-semibold text-[var(--text-primary)]">
                    {nguoiDung.hoTen}
                  </p>
                  <p className="text-[11px] text-[var(--text-muted)]">{nguoiDung.email}</p>
                  <p className="mt-1 text-[11px] font-medium text-[var(--text-secondary)]">
                    {nguoiDung.vaiTro[0]?.tenVaiTro ?? 'Nội bộ'} ·{' '}
                    {nguoiDung.phamViDuLieu === 'TOAN_BENH_VIEN'
                      ? 'Toàn viện'
                      : `${nguoiDung.khoaPhongPhamVi.length} đơn vị`}
                  </p>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem onSelect={() => router.push('/ho-so')}>
                  <UserCheck className="h-3.5 w-3.5" />
                  Hồ sơ & MFA
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => router.push('/ho-so?tab=mat-khau')}>
                  <KeyRound className="h-3.5 w-3.5" />
                  Đổi mật khẩu
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onSelect={() => {
                    toast.info('Đang đăng xuất...');
                    void xuLyDangXuat();
                  }}
                  className="text-[var(--error)] focus:text-[var(--error)]"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Đăng xuất
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <main className="min-w-0 flex-1 px-3.5 pb-[max(2rem,env(safe-area-inset-bottom))] pt-5 sm:px-4 sm:pt-6 lg:px-6 lg:pt-6">
          <div key={pathname} className="mac-page-enter min-w-0">
            {children}
          </div>
        </main>
      </div>

      {/* Spotlight Command Palette — mở/đóng tức thì không độ trễ, vòng sáng đồng tâm theo viên thuốc */}
      <Dialog open={commandMo} onOpenChange={setCommandMo}>
        <DialogContent khongHieuUng className="max-w-lg overflow-hidden p-2.5">
          <DialogTitle className="sr-only">Tìm kiếm nhanh</DialogTitle>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              timNhanhMayTinh();
            }}
          >
            <div className="flex items-center gap-2.5 rounded-full bg-black/[0.045] px-4 pr-12 transition-[box-shadow,background-color] duration-200 ease-[var(--ease-apple)] focus-within:bg-black/[0.06] focus-within:ring-2 focus-within:ring-[color-mix(in_srgb,var(--primary)_45%,transparent)] dark:bg-white/[0.06] dark:focus-within:bg-white/[0.08]">
              <Search className="h-4 w-4 shrink-0 text-[var(--text-muted)]" aria-hidden="true" />
              <input
                autoFocus
                placeholder="Mã tài sản, IP, Serial hoặc mở trang..."
                value={tuKhoaLenh}
                onChange={(e) => setTuKhoaLenh(e.target.value)}
                className="h-11 w-full bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none focus:outline-none focus-visible:outline-none"
              />
            </div>
            {tuKhoaLenh.trim() && coQuyen(MA_QUYEN.MAY_TINH_XEM) ? (
              <div className="pt-2">
                <Button
                  type="submit"
                  variant="secondary"
                  className="w-full justify-start rounded-[var(--radius-6)]"
                >
                  <Search className="h-4 w-4" />
                  Tìm máy tính &ldquo;{tuKhoaLenh.trim()}&rdquo;
                </Button>
              </div>
            ) : null}
          </form>
          <div className="mac-scroll-clean mt-2 max-h-64 overflow-y-auto space-y-0.5">
            {mucLoc.map((m) => {
              const Icon = m.icon;
              return (
                <button
                  key={m.href}
                  type="button"
                  onClick={() => {
                    setCommandMo(false);
                    setTuKhoaLenh('');
                    router.push(m.href);
                  }}
                  className="flex w-full items-center gap-2.5 rounded-[var(--radius-6)] px-3 py-2 text-left text-sm text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-subtle)] cursor-pointer"
                >
                  <Icon className="h-4 w-4 text-[var(--primary)]" />
                  <span>{m.nhan}</span>
                </button>
              );
            })}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

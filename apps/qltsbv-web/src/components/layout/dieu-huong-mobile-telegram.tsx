'use client';

import type { NguoiDungHienTai } from '@qltsbv/types';
import Link from 'next/link';
import { useEffect, useMemo, useRef, type ComponentType, type RefObject } from 'react';
import {
  ChevronLeft,
  FileSpreadsheet,
  LayoutGrid,
  Lock,
  LogOut,
  Pencil,
  Settings2,
  type MacIconProps,
} from '@/components/icons/qltsbv-icons';
import { AvatarNguoiDung } from '@/components/layout/ngan-cai-dat-tai-khoan';
import { useThongBaoHeThong } from '@/hooks/use-thong-bao-he-thong';
import { dinhDangSo } from '@/lib/format';
import { coOverlayDangMo } from '@/lib/keyboard-shortcuts';
import { layThongTinQuyenHienThi } from '@/lib/thuat-ngu';
import { cn } from '@/lib/utils';

export interface MucMenuMobile {
  href: string;
  nhan: string;
  quyen?: string;
  icon: ComponentType<MacIconProps>;
}

export interface NhomMenuMobile {
  nhom: string;
  muc: MucMenuMobile[];
}

const UU_TIEN_TAB_2 = [
  '/may-tinh',
  '/tai-san',
  '/thiet-bi-cntt',
  '/dich-vu-cntt',
  '/giam-sat',
  '/khoa-phong',
];

export type MobilePushState = 'closed' | 'open' | 'closing';

export type HuongChuyenDockMobile = 'back' | 'forward';

export function tinhCapTabDockMobile(
  nhomHienThi: NhomMenuMobile[],
  trangMacDinh: string,
  coQuyen: (q?: string) => boolean,
): { tab1: MucMenuMobile | null; tab2: MucMenuMobile | null } {
  const mucChoPhep = nhomHienThi.flatMap((g) => g.muc).filter((m) => coQuyen(m.quyen));
  const tab1 =
    mucChoPhep.find((m) => m.href === '/tong-quan') ??
    mucChoPhep.find((m) => m.href === trangMacDinh) ??
    mucChoPhep[0] ??
    null;

  let tab2: MucMenuMobile | null = null;
  for (const href of UU_TIEN_TAB_2) {
    if (href === tab1?.href) continue;
    const found = mucChoPhep.find((m) => m.href === href);
    if (found) {
      tab2 = found;
      break;
    }
  }
  if (!tab2) {
    tab2 = mucChoPhep.find((m) => m.href !== tab1?.href) ?? null;
  }

  return { tab1, tab2 };
}

export function tinhChiSoSlotDockChoHref(
  href: string,
  tab1Href: string | null,
  tab2Href: string | null,
): number {
  const slots: Array<'tab-1' | 'tab-2' | 'hub' | 'account'> = [];
  if (tab1Href) slots.push('tab-1');
  if (tab2Href) slots.push('tab-2');
  slots.push('hub', 'account');

  let slot: 'tab-1' | 'tab-2' | 'hub' | 'account' = 'hub';
  if (href === '/ho-so' || href.startsWith('/ho-so/')) {
    slot = 'account';
  } else if (tab1Href && (href === tab1Href || href.startsWith(`${tab1Href}/`))) {
    slot = 'tab-1';
  } else if (tab2Href && (href === tab2Href || href.startsWith(`${tab2Href}/`))) {
    slot = 'tab-2';
  }

  return Math.max(0, slots.indexOf(slot));
}

export interface MobileFloatingDockProps {
  stageRef?: RefObject<HTMLDivElement | null>;
  nguoiDung: NguoiDungHienTai;
  nhomHienThi: NhomMenuMobile[];
  activeHref: string;
  pathname: string;
  trangMacDinh: string;
  hubPushState: MobilePushState;
  caiDatPushState: MobilePushState;
  anDock?: boolean;
  coQuyen: (q?: string) => boolean;
  onPrefetch: (href: string) => void;
  onStartNavigate: (href: string, huong?: HuongChuyenDockMobile) => void;
  onToggleHub: () => void;
  onOpenAccount: () => void;
}

type DockSlotId = 'tab-1' | 'tab-2' | 'hub' | 'account';

/**
 * Single clean floating pill 4-tab Bottom Dock (Telegram Android 2026 style)
 * with a brand-green sliding active pill exclusive to this floating bar and
 * directional horizontal navigation cues (tap left -> push from left; tap right -> push from right).
 */
export function MobileFloatingDock({
  stageRef,
  nguoiDung,
  nhomHienThi,
  activeHref,
  pathname,
  trangMacDinh,
  hubPushState,
  caiDatPushState,
  anDock = false,
  coQuyen,
  onPrefetch,
  onStartNavigate,
  onToggleHub,
  onOpenAccount,
}: MobileFloatingDockProps) {
  const hubOpen = hubPushState === 'open';
  const caiDatOpen = caiDatPushState === 'open';
  const dangDayTrai = hubPushState !== 'closed';

  const { tab1, tab2 } = useMemo(
    () => tinhCapTabDockMobile(nhomHienThi, trangMacDinh, coQuyen),
    [nhomHienThi, trangMacDinh, coQuyen],
  );

  const slots = useMemo<DockSlotId[]>(() => {
    const list: DockSlotId[] = [];
    if (tab1) list.push('tab-1');
    if (tab2) list.push('tab-2');
    list.push('hub', 'account');
    return list;
  }, [tab1, tab2]);

  const activeSlot: DockSlotId = useMemo(() => {
    if (caiDatOpen || pathname === '/ho-so' || pathname.startsWith('/ho-so/')) {
      return 'account';
    }
    if (hubOpen) return 'hub';
    if (tab1 && activeHref === tab1.href) return 'tab-1';
    if (tab2 && activeHref === tab2.href) return 'tab-2';
    return 'hub';
  }, [activeHref, caiDatOpen, hubOpen, pathname, tab1, tab2]);

  const activeIndex = Math.max(0, slots.indexOf(activeSlot));
  const slotCount = slots.length;

  const tinhHuongToiSlot = (targetSlot: DockSlotId): HuongChuyenDockMobile | undefined => {
    const targetIdx = slots.indexOf(targetSlot);
    if (targetIdx === -1 || targetIdx === activeIndex) return undefined;
    return targetIdx < activeIndex ? 'back' : 'forward';
  };

  const Tab1Icon = tab1?.icon;
  const Tab2Icon = tab2?.icon;

  return (
    <div
      ref={stageRef}
      data-push-left={hubPushState !== 'closed' ? hubPushState : undefined}
      data-dock-hidden={anDock ? 'true' : undefined}
      aria-hidden={dangDayTrai || anDock || undefined}
      inert={dangDayTrai || anDock ? true : undefined}
      className="tg-dock-fixed-stage khong-in pointer-events-none fixed inset-0 z-[48] lg:hidden"
    >
      {/* Đệm mờ chân đáy siêu dịu phía sau Floating Bottom Dock — thẻ lướt xuống đáy tan êm */}
      <div aria-hidden="true" className="tg-dock-bottom-veil">
        <span />
        <span />
        <span />
      </div>

      {/* Thanh Bottom Dock 1 viên thuốc nổi duy nhất — trượt viên thuốc nền xanh riêng cho thanh này */}
      <div className="tg-dock-bar-wrap pointer-events-none absolute inset-x-0 bottom-[var(--tg-dock-bottom)] z-10 flex items-center justify-center pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))]">
        <nav
          aria-label="Điều hướng nhanh di động"
          className={cn(
            'tg-glass-dock relative flex h-[var(--tg-dock-h)] w-full max-w-[388px] items-center rounded-full p-1 select-none',
            dangDayTrai || anDock ? 'pointer-events-none' : 'pointer-events-auto',
          )}
        >
          <div className="relative flex h-full w-full items-center">
            {/* Viên thuốc nền xanh trượt 100% GPU — chỉ dùng riêng cho thanh menu nổi */}
            <span
              aria-hidden="true"
              className="tg-dock-sliding-pill pointer-events-none absolute inset-y-0 left-0 z-0 rounded-full"
              style={{
                width: `${100 / slotCount}%`,
                transform: `translate3d(${activeIndex * 100}%, 0, 0)`,
              }}
            />

            {tab1 && Tab1Icon ? (
              <Link
                href={tab1.href}
                onPointerDown={() => onPrefetch(tab1.href)}
                onClick={() => onStartNavigate(tab1.href, tinhHuongToiSlot('tab-1'))}
                aria-current={activeSlot === 'tab-1' ? 'page' : undefined}
                className={cn(
                  'relative z-10 flex h-full min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-full px-1 text-center transition-[color,transform] duration-[var(--duration-press)] ease-[var(--ease-out)] active:scale-[0.94] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)]',
                  activeSlot === 'tab-1'
                    ? 'font-semibold text-[var(--primary)]'
                    : 'font-medium text-[var(--text-primary)] opacity-80',
                )}
              >
                <Tab1Icon
                  filled={activeSlot === 'tab-1'}
                  className="h-[22px] w-[22px] shrink-0"
                  aria-hidden="true"
                />
                <span className="max-w-full truncate text-[length:var(--text-micro)] leading-none tracking-[-0.01em]">
                  {tab1.nhan}
                </span>
              </Link>
            ) : null}

            {tab2 && Tab2Icon ? (
              <Link
                href={tab2.href}
                onPointerDown={() => onPrefetch(tab2.href)}
                onClick={() => onStartNavigate(tab2.href, tinhHuongToiSlot('tab-2'))}
                aria-current={activeSlot === 'tab-2' ? 'page' : undefined}
                className={cn(
                  'relative z-10 flex h-full min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-full px-1 text-center transition-[color,transform] duration-[var(--duration-press)] ease-[var(--ease-out)] active:scale-[0.94] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)]',
                  activeSlot === 'tab-2'
                    ? 'font-semibold text-[var(--primary)]'
                    : 'font-medium text-[var(--text-primary)] opacity-80',
                )}
              >
                <Tab2Icon
                  filled={activeSlot === 'tab-2'}
                  className="h-[22px] w-[22px] shrink-0"
                  aria-hidden="true"
                />
                <span className="max-w-full truncate text-[length:var(--text-micro)] leading-none tracking-[-0.01em]">
                  {tab2.nhan}
                </span>
              </Link>
            ) : null}

            <button
              type="button"
              onClick={onToggleHub}
              aria-expanded={hubOpen}
              aria-controls="tg-push-nav-sidebar"
              className={cn(
                'relative z-10 flex h-full min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-full px-1 text-center transition-[color,transform] duration-[var(--duration-press)] ease-[var(--ease-out)] active:scale-[0.94] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)]',
                activeSlot === 'hub'
                  ? 'font-semibold text-[var(--primary)]'
                  : 'font-medium text-[var(--text-primary)] opacity-80',
              )}
            >
              <LayoutGrid
                filled={activeSlot === 'hub'}
                className="h-[22px] w-[22px] shrink-0"
                aria-hidden="true"
              />
              <span className="max-w-full truncate text-[length:var(--text-micro)] leading-none tracking-[-0.01em]">
                Danh mục
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenAccount}
              aria-expanded={caiDatOpen}
              aria-label={`Tài khoản ${nguoiDung.hoTen}`}
              className={cn(
                'relative z-10 flex h-full min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-full px-1 text-center transition-[color,transform] duration-[var(--duration-press)] ease-[var(--ease-out)] active:scale-[0.94] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)]',
                activeSlot === 'account'
                  ? 'font-semibold text-[var(--primary)]'
                  : 'font-medium text-[var(--text-primary)] opacity-80',
              )}
            >
              <span
                className={cn(
                  'inline-flex h-[24px] w-[24px] shrink-0 items-center justify-center rounded-full transition-shadow duration-[var(--duration-fast)]',
                  activeSlot === 'account' &&
                    'ring-[1.5px] ring-[var(--primary)] ring-offset-1 ring-offset-transparent',
                )}
              >
                <AvatarNguoiDung
                  hoTen={nguoiDung.hoTen}
                  anhDaiDien={nguoiDung.anhDaiDien}
                  className="h-[24px] w-[24px] text-[length:var(--text-caption)]"
                />
              </span>
              <span className="max-w-full truncate text-[length:var(--text-micro)] leading-none tracking-[-0.01em]">
                Tài khoản
              </span>
            </button>
          </div>
        </nav>
      </div>
    </div>
  );
}

export interface MobilePushSidebarProps {
  asideRef?: RefObject<HTMLElement | null>;
  lastDragEndAtRef?: RefObject<number>;
  nguoiDung: NguoiDungHienTai;
  pushState: MobilePushState;
  onClose: () => void;
  nhomHienThi: NhomMenuMobile[];
  activeHref: string;
  coQuyen: (q?: string) => boolean;
  onOpenAccount: () => void;
  onOpenProfile: () => void;
  coQuyenCauHinh?: boolean;
  onPrefetchSystemSettings?: () => void;
  onOpenSystemSettings?: () => void;
  coQuyenXuatBaoCao?: boolean;
  onOpenExportReport?: () => void;
  onLogout: () => void;
  onPrefetch: (href: string) => void;
  onNavigate: (href: string) => void;
  onLockedClick: (quyen: string, tenChucNang: string, href: string) => void;
}

function BadgeThongBaoMobile() {
  const { soChuaDoc, coItNhatMotNguon } = useThongBaoHeThong();
  if (!coItNhatMotNguon || soChuaDoc <= 0) return null;

  return (
    <span
      aria-label={`${dinhDangSo(soChuaDoc)} thông báo chưa đọc`}
      className="inline-flex h-5 min-w-[20px] shrink-0 items-center justify-center rounded-full bg-[var(--error)] px-1.5 text-[length:var(--text-micro)] font-semibold leading-none text-[var(--text-on-primary)] tabular-nums"
    >
      {soChuaDoc > 99 ? '99+' : dinhDangSo(soChuaDoc)}
    </span>
  );
}

/**
 * Push-aside left navigation sidebar for mobile/tablet (< 1024px):
 * Telegram 2026 top profile hero (centered avatar, display name, @handle, and 3 borderless white quick tiles)
 * flowing seamlessly into unified 22px borderless white navigation cards while pushing the viewport-height
 * main frame smoothly 1:1 with the finger and rounded 26px top & bottom left corners.
 */
export function MobilePushSidebar({
  asideRef,
  lastDragEndAtRef,
  nguoiDung,
  pushState,
  onClose,
  nhomHienThi,
  activeHref,
  coQuyen,
  onOpenAccount,
  onOpenProfile,
  coQuyenCauHinh = false,
  onPrefetchSystemSettings,
  onOpenSystemSettings,
  coQuyenXuatBaoCao = false,
  onOpenExportReport,
  onLogout,
  onPrefetch,
  onNavigate,
  onLockedClick,
}: MobilePushSidebarProps) {
  const internalRef = useRef<HTMLElement | null>(null);
  const resolvedAsideRef = asideRef ?? internalRef;

  const open = pushState === 'open';
  const hienThi = pushState !== 'closed';

  const dongNgan = () => {
    onClose();
  };

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  return (
    <>
      <aside
        ref={resolvedAsideRef}
        id="tg-push-nav-sidebar"
        aria-label="Danh mục hệ thống"
        aria-hidden={!open || undefined}
        inert={!open ? true : undefined}
        data-push-state={pushState}
        className="tg-push-drawer khong-in flex flex-col pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] lg:hidden"
      >
        {/* Nội dung cuộn mượt: Khối hồ sơ tài khoản chuẩn Telegram trên đỉnh + các nhóm phân hệ thẻ trắng 22px không viền */}
        <nav
          aria-label="Điều hướng chính di động"
          className="mac-scroll-clean min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-6 pt-5"
        >
          {/* Khối hồ sơ trên đầu Sidebar kiểu Telegram 2026 × MyDNC: Avatar giữa + Tên + @handle + 3 ô thao tác trắng bo tròn */}
          <div className="mb-4 flex flex-col items-center text-center">
            <button
              type="button"
              onClick={onOpenProfile}
              aria-label={`Chỉnh sửa hồ sơ ${nguoiDung.hoTen}`}
              className="inline-flex cursor-pointer rounded-full transition-transform duration-[var(--duration-press)] ease-[var(--ease-out)] active:scale-[0.95] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--primary)]"
            >
              <AvatarNguoiDung
                hoTen={nguoiDung.hoTen}
                anhDaiDien={nguoiDung.anhDaiDien}
                className="h-[74px] w-[74px] text-[length:var(--text-display-sm)]"
              />
            </button>

            <p
              title={nguoiDung.hoTen}
              className="mt-2.5 max-w-full truncate px-2 text-[length:var(--text-lead)] font-semibold leading-snug tracking-[-0.015em] text-[var(--text-primary)]"
            >
              {nguoiDung.hoTen}
            </p>
            <p className="mt-0.5 max-w-full truncate px-2 text-[length:var(--text-label)] leading-snug text-[var(--text-primary)] opacity-70">
              @{nguoiDung.tenDangNhap}
            </p>

            {/* 3 ô thao tác nhanh trên 1 hàng chuẩn Telegram — đồng nhất trắng sạch, phản hồi chạm tức thì 110ms */}
            <div className="mt-3.5 grid w-full grid-cols-3 gap-2">
              <button
                type="button"
                onClick={onOpenProfile}
                className="flex min-h-[62px] cursor-pointer flex-col items-center justify-center gap-1.5 rounded-[var(--radius-card-sheet)] bg-[var(--tg-mobile-card)] px-1.5 py-2.5 text-center text-[var(--text-primary)] shadow-[var(--tg-card-shadow)] transition-[background-color,transform] duration-[var(--duration-press)] ease-[var(--ease-out)] active:scale-[0.96] active:bg-[var(--tg-mobile-card-active)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
              >
                <Pencil className="h-[19px] w-[19px] shrink-0" aria-hidden="true" />
                <span className="max-w-full truncate text-[length:var(--text-micro)] font-medium leading-[1.3] tracking-[-0.01em]">
                  Hồ sơ
                </span>
              </button>

              <button
                type="button"
                onClick={onOpenAccount}
                className="flex min-h-[62px] cursor-pointer flex-col items-center justify-center gap-1.5 rounded-[var(--radius-card-sheet)] bg-[var(--tg-mobile-card)] px-1.5 py-2.5 text-center text-[var(--text-primary)] shadow-[var(--tg-card-shadow)] transition-[background-color,transform] duration-[var(--duration-press)] ease-[var(--ease-out)] active:scale-[0.96] active:bg-[var(--tg-mobile-card-active)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
              >
                <Settings2 className="h-[19px] w-[19px] shrink-0" aria-hidden="true" />
                <span className="max-w-full truncate text-[length:var(--text-micro)] font-medium leading-[1.3] tracking-[-0.01em]">
                  Cài đặt
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  dongNgan();
                  onLogout();
                }}
                className="flex min-h-[62px] cursor-pointer flex-col items-center justify-center gap-1.5 rounded-[var(--radius-card-sheet)] bg-[var(--tg-mobile-card)] px-1.5 py-2.5 text-center text-[var(--error)] shadow-[var(--tg-card-shadow)] transition-[background-color,transform] duration-[var(--duration-press)] ease-[var(--ease-out)] active:scale-[0.96] active:bg-[var(--error-soft)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
              >
                <LogOut className="h-[19px] w-[19px] shrink-0" aria-hidden="true" />
                <span className="max-w-full truncate text-[length:var(--text-micro)] font-medium leading-[1.3] tracking-[-0.01em]">
                  Đăng xuất
                </span>
              </button>
            </div>
          </div>

          <div className="space-y-3">
          {nhomHienThi.map((group) => (
            <section key={group.nhom} aria-label={group.nhom}>
              <div className="overflow-hidden rounded-[var(--radius-mobile-card)] bg-[var(--tg-mobile-card)] shadow-[var(--tg-card-shadow)]">
                {group.muc.map((muc, idx) => {
                  const Icon = muc.icon;
                  const biKhoa = !coQuyen(muc.quyen);
                  const active = !biKhoa && muc.href === activeHref;
                  const coDuongKeDuoi = idx < group.muc.length - 1;

                  if (biKhoa) {
                    return (
                      <button
                        key={muc.href}
                        type="button"
                        onClick={() => {
                          dongNgan();
                          if (muc.quyen) {
                            onLockedClick(muc.quyen, `Truy cập trang ${muc.nhan}`, muc.href);
                          }
                        }}
                        title={
                          muc.quyen
                            ? `Chưa được cấp quyền "${layThongTinQuyenHienThi(muc.quyen).tenQuyen}"`
                            : 'Chưa được cấp quyền'
                        }
                        className={cn(
                          'relative flex min-h-[50px] w-full cursor-pointer items-center gap-3.5 px-4 py-2.5 text-left text-[var(--text-primary)] opacity-45 transition-colors active:bg-[var(--tg-mobile-card-active)] focus-visible:outline-none focus-visible:shadow-[var(--shadow-focus-inset)]',
                          coDuongKeDuoi &&
                            'after:pointer-events-none after:absolute after:bottom-0 after:left-[52px] after:right-4 after:h-px after:bg-[var(--tg-mobile-hairline)]',
                        )}
                      >
                        <Icon className="h-[22px] w-[22px] shrink-0" aria-hidden="true" />
                        <span className="min-w-0 flex-1 truncate text-[length:var(--text-body)] font-medium">
                          {muc.nhan}
                        </span>
                        <Lock className="h-3.5 w-3.5 shrink-0 opacity-70" aria-hidden="true" />
                      </button>
                    );
                  }

                  return (
                    <Link
                      key={muc.href}
                      href={muc.href}
                      onPointerDown={() => onPrefetch(muc.href)}
                      onClick={() => {
                        onNavigate(muc.href);
                        dongNgan();
                      }}
                      aria-current={active ? 'page' : undefined}
                      className={cn(
                        'relative flex min-h-[50px] w-full items-center gap-3.5 bg-transparent px-4 py-2.5 text-left text-[var(--text-primary)] transition-colors active:bg-[var(--tg-mobile-card-active)] focus-visible:outline-none focus-visible:shadow-[var(--shadow-focus-inset)]',
                        coDuongKeDuoi &&
                          'after:pointer-events-none after:absolute after:bottom-0 after:left-[52px] after:right-4 after:h-px after:bg-[var(--tg-mobile-hairline)]',
                      )}
                    >
                      <Icon
                        filled={active}
                        className={cn(
                          'h-[22px] w-[22px] shrink-0',
                          active ? 'text-[var(--primary)]' : 'text-[var(--text-primary)]',
                        )}
                        aria-hidden="true"
                      />
                      <span
                        className={cn(
                          'min-w-0 flex-1 truncate text-[length:var(--text-body)] leading-snug text-[var(--text-primary)]',
                          active ? 'font-semibold' : 'font-medium',
                        )}
                      >
                        {muc.nhan}
                      </span>
                      {muc.href === '/thong-bao' ? <BadgeThongBaoMobile /> : null}
                    </Link>
                  );
                })}
              </div>
            </section>
          ))}
          {(coQuyenXuatBaoCao && onOpenExportReport) || (coQuyenCauHinh && onOpenSystemSettings) ? (
            <section aria-label="Hệ thống">
              <div className="overflow-hidden rounded-[var(--radius-mobile-card)] bg-[var(--tg-mobile-card)] shadow-[var(--tg-card-shadow)]">
                {coQuyenXuatBaoCao && onOpenExportReport ? (
                  <button
                    type="button"
                    onClick={() => {
                      dongNgan();
                      onOpenExportReport();
                    }}
                    className={cn(
                      'relative flex min-h-[50px] w-full cursor-pointer items-center gap-3.5 bg-transparent px-4 py-2.5 text-left text-[var(--text-primary)] transition-colors active:bg-[var(--tg-mobile-card-active)] focus-visible:outline-none focus-visible:shadow-[var(--shadow-focus-inset)]',
                      coQuyenCauHinh &&
                        onOpenSystemSettings &&
                        'after:pointer-events-none after:absolute after:bottom-0 after:left-[52px] after:right-4 after:h-px after:bg-[var(--tg-mobile-hairline)]',
                    )}
                  >
                    <FileSpreadsheet
                      className="h-[22px] w-[22px] shrink-0 text-[var(--text-primary)]"
                      aria-hidden="true"
                    />
                    <span className="min-w-0 flex-1 truncate text-[length:var(--text-body)] font-medium leading-snug text-[var(--text-primary)]">
                      Xuất báo cáo
                    </span>
                  </button>
                ) : null}
                {coQuyenCauHinh && onOpenSystemSettings ? (
                  <button
                    type="button"
                    onPointerDown={() => onPrefetchSystemSettings?.()}
                    onClick={() => {
                      dongNgan();
                      onOpenSystemSettings();
                    }}
                    className="relative flex min-h-[50px] w-full cursor-pointer items-center gap-3.5 bg-transparent px-4 py-2.5 text-left text-[var(--text-primary)] transition-colors active:bg-[var(--tg-mobile-card-active)] focus-visible:outline-none focus-visible:shadow-[var(--shadow-focus-inset)]"
                  >
                    <Settings2
                      className="h-[22px] w-[22px] shrink-0 text-[var(--text-primary)]"
                      aria-hidden="true"
                    />
                    <span className="min-w-0 flex-1 truncate text-[length:var(--text-body)] font-medium leading-snug text-[var(--text-primary)]">
                      Cấu hình hệ thống
                    </span>
                  </button>
                ) : null}
              </div>
            </section>
          ) : null}
          </div>
        </nav>
      </aside>

      {/* Lớp nền nguyên khung nhìn đồng màu ngăn trái (z-29) để 2 góc bo 26px của khung chính luôn khớp màu tuyệt đối khi mở, đóng hoặc kéo tay 1:1 */}
      <div aria-hidden="true" className="tg-push-backdrop khong-in lg:hidden" />

      {/* Lớp chắn chạm trong suốt trên phần nội dung bị đẩy sang phải — giữ suốt nhịp thu hồi để không bấm nhầm, bỏ qua click ngay sau kéo 1:1 */}
      {hienThi ? (
        <button
          type="button"
          aria-label="Đóng danh mục"
          onClick={() => {
            if (
              lastDragEndAtRef &&
              performance.now() - lastDragEndAtRef.current < 260
            ) {
              return;
            }
            dongNgan();
          }}
          style={{ left: 'var(--tg-push-w)' }}
          className={cn(
            'khong-in fixed inset-y-0 right-0 z-[46] cursor-pointer touch-none bg-transparent lg:hidden',
            open ? 'pointer-events-auto' : 'pointer-events-none',
          )}
        />
      ) : null}
    </>
  );
}

function coGiamChuyenDongMobile(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  return (
    document.documentElement.dataset.uiLevel === '0' ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

function laVungKhongKeoNgang(target: EventTarget | null): boolean {
  const el =
    target instanceof Element
      ? target
      : target instanceof Node
        ? target.parentElement
        : null;
  if (!el) return false;
  if (el.closest('input, textarea, select, [role="slider"], [data-sheet-no-drag="true"]')) {
    return true;
  }
  let cur: HTMLElement | null = el instanceof HTMLElement ? el : el.parentElement;
  while (cur && cur !== document.body) {
    if (cur.scrollWidth > cur.clientWidth + 4 && cur.scrollLeft > 2) {
      const ox = window.getComputedStyle(cur).overflowX;
      if (ox === 'auto' || ox === 'scroll') return true;
    }
    cur = cur.parentElement;
  }
  return false;
}

function tinhRubberbandNgang(overshoot: number, dim: number, factor = 0.22): number {
  if (overshoot <= 0 || dim <= 0) return 0;
  return (overshoot * dim * factor) / (dim + factor * Math.abs(overshoot));
}

/**
 * 1:1 direct-manipulation touch drag controller for the mobile push-aside sidebar (< 1024px):
 * - Dragging right from the left edge (<= 26px) on root screens tracks the main frame, dock,
 *   rounded left corners (0 -> 26px), and drawer parallax (-16% -> 0%) directly with the finger.
 * - Dragging left anywhere while the drawer is open tracks closing 1:1 without blocking vertical scroll.
 * - Uses velocity momentum projection on release for a zero-jump CSS handoff.
 */
export function useMobilePushDrawerDrag({
  enabled,
  isDetailRoute,
  pushState,
  drawerRef,
  shellFrameRef,
  dockStageRef,
  lastDragEndAtRef,
  onCommitOpen,
  onCommitClose,
}: {
  enabled: boolean;
  isDetailRoute: boolean;
  pushState: MobilePushState;
  drawerRef: RefObject<HTMLElement | null>;
  shellFrameRef: RefObject<HTMLDivElement | null>;
  dockStageRef: RefObject<HTMLDivElement | null>;
  lastDragEndAtRef: RefObject<number>;
  onCommitOpen: () => void;
  onCommitClose: () => void;
}) {
  const stateRef = useRef({
    pushState,
    isDetailRoute,
    onCommitOpen,
    onCommitClose,
  });

  useEffect(() => {
    stateRef.current = { pushState, isDetailRoute, onCommitOpen, onCommitClose };
  }, [pushState, isDetailRoute, onCommitOpen, onCommitClose]);

  useEffect(() => {
    if (!enabled || typeof window === 'undefined') return;

    let mode: 'idle' | 'opening' | 'closing' | 'catching' = 'idle';
    let committed = false;
    let startX = 0;
    let startY = 0;
    let initialX = 0;
    let drawerW = 280;
    let currentX = 0;
    let samples: Array<{ x: number; t: number }> = [];
    let handoffRaf: number | null = null;

    const docTranslateXSong = (el: HTMLElement | null): number => {
      if (!el || typeof window === 'undefined') return 0;
      const raw = window.getComputedStyle(el).transform;
      if (!raw || raw === 'none') return 0;
      try {
        if (typeof DOMMatrixReadOnly !== 'undefined') {
          return new DOMMatrixReadOnly(raw).m41;
        }
      } catch {
        // Fallback parse matrix(...)
      }
      const m = raw.match(/matrix(?:3d)?\(([^)]+)\)/);
      if (!m) return 0;
      const parts = m[1]!.split(',').map((v) => Number.parseFloat(v.trim()));
      const tx = raw.startsWith('matrix3d') ? parts[12] : parts[4];
      return Number.isFinite(tx) ? tx! : 0;
    };

    const xoaStyleKeo = (batTransitionTruoc: boolean) => {
      const frame = shellFrameRef.current;
      const dock = dockStageRef.current;
      const drawer = drawerRef.current;
      frame?.removeAttribute('data-dragging');
      dock?.removeAttribute('data-dragging');
      drawer?.removeAttribute('data-dragging');
      if (batTransitionTruoc && frame) {
        void frame.offsetWidth;
      }
      if (frame) {
        frame.style.removeProperty('transform');
        frame.style.removeProperty('border-radius');
        frame.style.removeProperty('z-index');
      }
      if (dock) {
        dock.style.removeProperty('transform');
      }
      if (drawer) {
        drawer.style.removeProperty('transform');
        drawer.style.removeProperty('opacity');
        drawer.style.removeProperty('visibility');
      }
    };

    const apDungKhungKeo = (rawX: number) => {
      const x =
        rawX > drawerW
          ? drawerW + tinhRubberbandNgang(rawX - drawerW, drawerW)
          : Math.max(0, rawX);
      const p = Math.max(0, Math.min(1, x / Math.max(1, drawerW)));
      const radius = 26 * p;
      const frame = shellFrameRef.current;
      const dock = dockStageRef.current;
      const drawer = drawerRef.current;

      if (frame) {
        frame.style.setProperty('transform', `translate3d(${x.toFixed(1)}px, 0, 0)`);
        frame.style.setProperty(
          'border-radius',
          `${radius.toFixed(1)}px 0px 0px ${radius.toFixed(1)}px`,
        );
        frame.style.setProperty('z-index', '40');
      }
      if (dock) {
        dock.style.setProperty('transform', `translate3d(${x.toFixed(1)}px, 0, 0)`);
      }
      if (drawer) {
        drawer.style.setProperty('transform', `translate3d(${(-16 * (1 - p)).toFixed(2)}%, 0, 0)`);
        drawer.style.setProperty('opacity', (0.72 + 0.28 * p).toFixed(3));
        drawer.style.setProperty('visibility', 'visible');
      }
      currentX = x;
    };

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      const { pushState: curState, isDetailRoute: curDetail } = stateRef.current;
      if (coOverlayDangMo({ boQuaPushDrawer: true })) return;
      if (curState === 'closed' && curDetail) return;

      const measuredW = drawerRef.current?.offsetWidth ?? 0;
      drawerW = measuredW > 120 ? measuredW : Math.min(window.innerWidth * 0.8, 304);

      const t = e.touches[0]!;
      if (curState === 'closing') {
        if (laVungKhongKeoNgang(e.target)) return;
        const liveX = Math.max(0, Math.min(drawerW, docTranslateXSong(shellFrameRef.current)));
        if (liveX <= 6) {
          if (t.clientX > 26) return;
          mode = 'opening';
          initialX = 0;
        } else {
          mode = 'catching';
          initialX = liveX;
        }
      } else if (curState === 'closed') {
        if (t.clientX > 26 || laVungKhongKeoNgang(e.target)) return;
        mode = 'opening';
        initialX = 0;
      } else {
        if (laVungKhongKeoNgang(e.target)) return;
        mode = 'closing';
        initialX = drawerW;
      }

      if (handoffRaf !== null) {
        cancelAnimationFrame(handoffRaf);
        handoffRaf = null;
        xoaStyleKeo(false);
      }

      startX = t.clientX;
      startY = t.clientY;
      currentX = initialX;
      committed = false;
      samples = [{ x: t.clientX, t: performance.now() }];
    };

    const onTouchMove = (e: TouchEvent) => {
      if (mode === 'idle' || e.touches.length !== 1) return;
      const t = e.touches[0]!;
      const dx = t.clientX - startX;
      const dy = t.clientY - startY;

      if (!committed) {
        if (Math.abs(dy) > 10 && Math.abs(dy) >= Math.abs(dx)) {
          mode = 'idle';
          return;
        }
        const okDir =
          mode === 'catching'
            ? Math.abs(dx) > 6 && Math.abs(dx) > Math.abs(dy) * 1.15
            : mode === 'opening'
              ? dx > 8 && Math.abs(dx) > Math.abs(dy) * 1.15
              : dx < -10 && Math.abs(dx) > Math.abs(dy) * 1.25;
        if (!okDir) return;
        committed = true;
        if (!coGiamChuyenDongMobile()) {
          shellFrameRef.current?.setAttribute('data-dragging', 'true');
          dockStageRef.current?.setAttribute('data-dragging', 'true');
          drawerRef.current?.setAttribute('data-dragging', 'true');
        }
      }

      const now = performance.now();
      samples.push({ x: t.clientX, t: now });
      if (samples.length > 5) samples.shift();

      if (coGiamChuyenDongMobile()) {
        currentX = Math.max(0, initialX + dx);
        return;
      }

      apDungKhungKeo(initialX + dx);
    };

    const ketThucKeo = (cancelled: boolean) => {
      if (mode === 'idle') return;
      const curMode = mode;
      const wasCommitted = committed;
      mode = 'idle';
      committed = false;
      if (!wasCommitted) return;

      lastDragEndAtRef.current = performance.now();

      let vx = 0;
      if (!cancelled && samples.length >= 2) {
        const first = samples[0]!;
        const last = samples[samples.length - 1]!;
        const dt = last.t - first.t;
        if (dt > 4) vx = (last.x - first.x) / dt;
      }

      const projected = currentX + vx * 155;
      const shouldOpen =
        curMode === 'opening'
          ? !cancelled && (projected >= drawerW * 0.42 || vx >= 0.42)
          : curMode === 'catching'
            ? !cancelled && (projected >= drawerW * 0.45 || vx >= 0.35) && !(vx <= -0.42)
            : cancelled || !(projected <= drawerW * 0.58 || vx <= -0.42);

      if (coGiamChuyenDongMobile()) {
        xoaStyleKeo(false);
        if (shouldOpen) stateRef.current.onCommitOpen();
        else stateRef.current.onCommitClose();
        return;
      }

      if (curMode === 'opening' || curMode === 'catching') {
        if (shouldOpen) {
          stateRef.current.onCommitOpen();
          handoffRaf = requestAnimationFrame(() => {
            handoffRaf = null;
            xoaStyleKeo(true);
          });
        } else if (currentX > 1) {
          stateRef.current.onCommitClose();
          handoffRaf = requestAnimationFrame(() => {
            handoffRaf = null;
            xoaStyleKeo(true);
          });
        } else {
          xoaStyleKeo(false);
        }
      } else if (!shouldOpen) {
        stateRef.current.onCommitClose();
        handoffRaf = requestAnimationFrame(() => {
          handoffRaf = null;
          xoaStyleKeo(true);
        });
      } else {
        // Đã ở trạng thái 'open' sẵn → nhả transition ngay để bật êm về đúng var(--tg-push-w)
        xoaStyleKeo(true);
      }
    };

    const onTouchEnd = () => ketThucKeo(false);
    const onTouchCancel = () => ketThucKeo(true);

    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('touchcancel', onTouchCancel, { passive: true });

    return () => {
      if (handoffRaf !== null) cancelAnimationFrame(handoffRaf);
      xoaStyleKeo(false);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('touchcancel', onTouchCancel);
    };
  }, [dockStageRef, drawerRef, enabled, lastDragEndAtRef, shellFrameRef]);
}

/**
 * 1:1 left-edge interactive swipe-back inside the mobile Account/Settings push sheet (< 1024px):
 * - On the root Settings view ('goc'): tracks the entire sheet & underlying main-canvas parallax 1:1.
 * - On sub-views ('thong-tin', 'giao-dien', ...): swiping right from the left edge pops back cleanly.
 */
export function useMobileSettingsSwipeBack({
  enabled,
  isRootView,
  panelRef,
  overlayRef,
  shellFrameRef,
  onBack,
  onClose,
}: {
  enabled: boolean;
  isRootView: boolean;
  panelRef: RefObject<HTMLDivElement | null>;
  overlayRef: RefObject<HTMLDivElement | null>;
  shellFrameRef: RefObject<HTMLDivElement | null>;
  onBack: () => void;
  onClose: () => void;
}) {
  const cbRef = useRef({ isRootView, onBack, onClose });
  useEffect(() => {
    cbRef.current = { isRootView, onBack, onClose };
  }, [isRootView, onBack, onClose]);

  useEffect(() => {
    if (!enabled || typeof window === 'undefined') return;

    let active = false;
    let committed = false;
    let trackingRoot = false;
    let startX = 0;
    let startY = 0;
    let lastDx = 0;
    let samples: Array<{ x: number; t: number }> = [];
    let handoffRaf: number | null = null;

    const xoaStyle = (batTransitionTruoc: boolean) => {
      const panel = panelRef.current;
      const overlay = overlayRef.current;
      const frame = shellFrameRef.current;
      panel?.removeAttribute('data-swiping');
      overlay?.removeAttribute('data-swiping');
      frame?.removeAttribute('data-dragging');
      if (batTransitionTruoc && panel) {
        void panel.offsetWidth;
      }
      panel?.style.removeProperty('transform');
      overlay?.style.removeProperty('opacity');
      frame?.style.removeProperty('transform');
    };

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      if (
        document.querySelector(
          '[role="alertdialog"]:not([data-state="closed"]), .mac-dialog-shell:not([data-state="closed"]), [data-tg-bottom-sheet="true"][data-state="open"], [data-radix-popper-content-wrapper]:has([data-state="open"])',
        )
      ) {
        return;
      }
      const t = e.touches[0]!;
      if (t.clientX > 26 || laVungKhongKeoNgang(e.target)) return;
      if (handoffRaf !== null) {
        cancelAnimationFrame(handoffRaf);
        handoffRaf = null;
        xoaStyle(false);
      }
      active = true;
      committed = false;
      trackingRoot = cbRef.current.isRootView;
      startX = t.clientX;
      startY = t.clientY;
      lastDx = 0;
      samples = [{ x: t.clientX, t: performance.now() }];
    };

    const onTouchMove = (e: TouchEvent) => {
      if (!active || e.touches.length !== 1) return;
      const t = e.touches[0]!;
      const dx = t.clientX - startX;
      const dy = t.clientY - startY;

      if (!committed) {
        if (Math.abs(dy) > 10 && Math.abs(dy) >= Math.abs(dx)) {
          active = false;
          return;
        }
        if (dx > 8 && Math.abs(dx) > Math.abs(dy) * 1.15) {
          committed = true;
          if (trackingRoot && !coGiamChuyenDongMobile()) {
            panelRef.current?.setAttribute('data-swiping', 'true');
            overlayRef.current?.setAttribute('data-swiping', 'true');
            shellFrameRef.current?.setAttribute('data-dragging', 'true');
          }
        } else {
          return;
        }
      }

      lastDx = Math.max(0, dx);
      samples.push({ x: t.clientX, t: performance.now() });
      if (samples.length > 5) samples.shift();

      if (trackingRoot && !coGiamChuyenDongMobile()) {
        const vw = Math.max(300, window.innerWidth);
        const p = Math.max(0, Math.min(1, lastDx / vw));
        panelRef.current?.style.setProperty('transform', `translate3d(${lastDx.toFixed(1)}px, 0, 0)`);
        overlayRef.current?.style.setProperty('opacity', (1 - p).toFixed(3));
        shellFrameRef.current?.style.setProperty(
          'transform',
          `translate3d(${(-16 * (1 - p)).toFixed(2)}%, 0, 0)`,
        );
      }
    };

    const ketThuc = (cancelled: boolean) => {
      if (!active) return;
      const wasCommitted = committed;
      const wasRoot = trackingRoot;
      active = false;
      committed = false;
      if (!wasCommitted) return;

      let vx = 0;
      if (!cancelled && samples.length >= 2) {
        const first = samples[0]!;
        const last = samples[samples.length - 1]!;
        const dt = last.t - first.t;
        if (dt > 4) vx = (last.x - first.x) / dt;
      }

      const vw = Math.max(300, window.innerWidth);
      if (wasRoot) {
        const projected = lastDx + vx * 150;
        const shouldClose = !cancelled && (projected >= vw * 0.34 || vx >= 0.48);
        if (coGiamChuyenDongMobile()) {
          xoaStyle(false);
          if (shouldClose) cbRef.current.onClose();
          return;
        }
        if (shouldClose) {
          cbRef.current.onClose();
          handoffRaf = requestAnimationFrame(() => {
            handoffRaf = null;
            xoaStyle(true);
          });
        } else {
          xoaStyle(true);
        }
      } else if (!cancelled && (lastDx >= 54 || (lastDx >= 28 && vx >= 0.42))) {
        cbRef.current.onBack();
      }
    };

    const onTouchEnd = () => ketThuc(false);
    const onTouchCancel = () => ketThuc(true);

    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('touchcancel', onTouchCancel, { passive: true });

    return () => {
      if (handoffRaf !== null) cancelAnimationFrame(handoffRaf);
      xoaStyle(false);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('touchcancel', onTouchCancel);
    };
  }, [enabled, overlayRef, panelRef, shellFrameRef]);
}

/**
 * Left-edge swipe gesture on mobile:
 * - On child detail routes: swiping right from left edge navigates back (with floating `<` hint).
 * - On root routes: swiping right from left edge pushes open the left navigation drawer.
 */
export function MobileEdgeSwipeBack({
  enabled,
  isDetailRoute,
  onBack,
  onOpenPushDrawer,
}: {
  enabled: boolean;
  isDetailRoute: boolean;
  onBack: () => void;
  onOpenPushDrawer?: () => void;
}) {
  const indicatorRef = useRef<HTMLDivElement | null>(null);
  const onBackRef = useRef(onBack);
  const onOpenPushRef = useRef(onOpenPushDrawer);

  useEffect(() => {
    onBackRef.current = onBack;
    onOpenPushRef.current = onOpenPushDrawer;
  }, [onBack, onOpenPushDrawer]);

  useEffect(() => {
    if (!enabled || typeof window === 'undefined') return;

    let active = false;
    let startX = 0;
    let startY = 0;
    let lastDx = 0;
    let startTime = 0;
    let decided = false;

    const updateIndicator = (dx: number, visible: boolean) => {
      const el = indicatorRef.current;
      if (!el || !isDetailRoute) return;
      if (!visible) {
        el.style.opacity = '0';
        el.style.transform = 'translate3d(-100%, -50%, 0) scale(0.85)';
        return;
      }
      const progress = Math.min(1, dx / 84);
      const shiftX = Math.min(16, dx * 0.24) - (1 - progress) * 24;
      const scale = 0.88 + progress * 0.14;
      el.style.opacity = String(Math.min(1, progress * 1.15));
      el.style.transform = `translate3d(${shiftX.toFixed(1)}px, -50%, 0) scale(${scale.toFixed(3)})`;
    };

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1 || coOverlayDangMo()) return;
      const t = e.touches[0]!;
      if (t.clientX > 24) return;
      active = true;
      decided = false;
      startX = t.clientX;
      startY = t.clientY;
      lastDx = 0;
      startTime = performance.now();
    };

    const onTouchMove = (e: TouchEvent) => {
      if (!active || e.touches.length !== 1) return;
      const t = e.touches[0]!;
      const dx = t.clientX - startX;
      const dy = t.clientY - startY;

      if (!decided) {
        if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 10) {
          active = false;
          updateIndicator(0, false);
          return;
        }
        if (dx > 12) {
          decided = true;
        } else {
          return;
        }
      }

      lastDx = Math.max(0, dx);
      updateIndicator(lastDx, true);
    };

    const onTouchEnd = () => {
      if (!active) return;
      const elapsed = Math.max(1, performance.now() - startTime);
      const velocity = lastDx / elapsed;
      const triggered = decided && (lastDx >= 68 || (lastDx >= 36 && velocity >= 0.45));
      active = false;
      decided = false;
      updateIndicator(0, false);
      if (triggered) {
        if (isDetailRoute) {
          onBackRef.current();
        } else {
          onOpenPushRef.current?.();
        }
      }
    };

    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('touchcancel', onTouchEnd, { passive: true });
    return () => {
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('touchcancel', onTouchEnd);
    };
  }, [enabled, isDetailRoute]);

  if (!enabled || !isDetailRoute) return null;

  return (
    <div
      ref={indicatorRef}
      aria-hidden="true"
      style={{ opacity: 0, transform: 'translate3d(-100%, -50%, 0) scale(0.85)' }}
      className="tg-edge-back-indicator lg:hidden khong-in transition-[opacity,transform] duration-[var(--duration-fast)] ease-[var(--ease-out)]"
    >
      <ChevronLeft className="h-5 w-5" strokeWidth={2.2} />
    </div>
  );
}

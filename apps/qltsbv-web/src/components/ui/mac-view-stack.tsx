'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

export type HuongChuyenView = 'none' | 'forward' | 'back' | 'up' | 'down' | 'fade';

export function lopVaoViewStack(huong: HuongChuyenView): string {
  switch (huong) {
    case 'forward':
      return 'mac-panel-view-forward';
    case 'back':
      return 'mac-panel-view-back';
    case 'up':
      return 'mac-panel-view-up';
    case 'down':
      return 'mac-panel-view-down';
    case 'fade':
      return 'mac-panel-view-fade';
    default:
      return '';
  }
}

export function lopThoatViewStack(huong: HuongChuyenView): string {
  switch (huong) {
    case 'forward':
      return 'mac-panel-view-exit-forward';
    case 'back':
      return 'mac-panel-view-exit-back';
    case 'up':
      return 'mac-panel-view-exit-up';
    case 'down':
      return 'mac-panel-view-exit-down';
    case 'fade':
      return 'mac-panel-view-exit-fade';
    default:
      return '';
  }
}

interface ExitingViewSnapshot<T> {
  id: number;
  key: string;
  dir: HuongChuyenView;
  snapshot: T;
}

export interface MacViewStackProps<T> {
  /** Khóa định danh màn hình hiện tại; mỗi khi đổi khóa sẽ kích hoạt chuyển cảnh 2 lớp chuẩn Telegram */
  activeKey: string | null;
  /** Hướng chuyển cảnh khi đổi khóa */
  direction: HuongChuyenView;
  /** Dữ liệu đầu vào của màn hình hiện tại (được chốt snapshot cho lớp đang thoát và khi ngăn kéo đóng) */
  snapshot: T;
  /** Chuỗi chữ ký tùy chọn để chỉ cập nhật latched snapshot khi dữ liệu hiển thị thật sự thay đổi */
  snapshotSignature?: string;
  /** Trạng thái mở của vỏ chứa (khi false sẽ giữ nguyên màn cuối cùng suốt nhịp trượt đóng) */
  open?: boolean;
  /** Dùng độ lùi parallax trang rộng (--motion-page-parallax) thay vì ngăn kéo nhỏ (--motion-panel-parallax) */
  pageParallax?: boolean;
  /** Lớp nền lớp trượt đè của MacViewStack (mặc định mac-drawer-sheet-slide tránh lặp blur trong ngăn kéo kính; trang rộng dùng bg-[var(--bg-canvas)]) */
  surfaceClassName?: string;
  /** Bóng tách lớp cho chuyển cảnh đẩy/lùi ngang */
  topSheetShadowClassName?: string;
  /** Class cho khung bọc ngoài */
  className?: string;
  /** Class dùng chung cho cả lớp đang vào và lớp đang thoát */
  layerClassName?: string;
  /** Class riêng cho lớp hiện tại */
  currentLayerClassName?: string;
  /** Class riêng cho lớp đang thoát */
  exitingLayerClassName?: string;
  /** Thời gian dự phòng dọn lớp thoát (ms) phòng khi tab nền hoặc giảm chuyển động không phát animationend */
  safetyTimeoutMs?: number;
  /** Hàm render nội dung cho mỗi lớp (nhận cờ isExiting để tắt ref/handler tương tác trên lớp thoát) */
  renderView: (snapshot: T, meta: { isExiting: boolean }) => ReactNode;
}

/**
 * Ngăn xếp chuyển cảnh 2 lớp chuẩn Telegram Web A × macOS 27 dùng chung toàn hệ thống:
 * - Tiến (forward): lớp mới nền đặc trượt từ phải đè lên (100% → 0), lớp cũ lùi parallax (-24% / -14%) và dịu độ sáng.
 * - Lùi (back): lớp con nền đặc trượt thoát sang phải (0 → 100%), lớp cha trồi lên từ parallax phía dưới.
 * - Đổi dọc (up/down): nền đặc không đổ bóng viền để không lộ lằn ngang ở đáy khung.
 * - Chốt snapshot (latch) khi vỏ chứa đang trượt đóng để không bị chớp nội dung.
 * - Tự động ngắt gọn khi bấm liên tiếp nhanh, ẩn lớp thoát ở data-ui-level="0" và giảm chuyển động chuẩn WCAG.
 */
export function MacViewStack<T>({
  activeKey,
  direction,
  snapshot,
  snapshotSignature,
  open = true,
  pageParallax = false,
  surfaceClassName = 'mac-drawer-sheet-slide',
  topSheetShadowClassName = 'shadow-[var(--shadow-push-edge)]',
  className,
  layerClassName,
  currentLayerClassName,
  exitingLayerClassName,
  safetyTimeoutMs = 310,
  renderView,
}: MacViewStackProps<T>) {
  const effectiveSig = snapshotSignature ?? activeKey ?? '';

  const [navState, setNavState] = useState<{
    wasOpen: boolean;
    activeKey: string | null;
    activeDir: HuongChuyenView;
    latchedSnapshot: T;
    latchedSig: string;
    exiting: ExitingViewSnapshot<T> | null;
    seq: number;
  }>(() => ({
    wasOpen: open,
    activeKey: open ? activeKey : null,
    activeDir: 'none',
    latchedSnapshot: snapshot,
    latchedSig: effectiveSig,
    exiting: null,
    seq: 0,
  }));

  if (open) {
    if (!navState.wasOpen) {
      setNavState({
        wasOpen: true,
        activeKey,
        activeDir: 'none',
        latchedSnapshot: snapshot,
        latchedSig: effectiveSig,
        exiting: null,
        seq: navState.seq + 1,
      });
    } else if (activeKey && navState.activeKey && activeKey !== navState.activeKey) {
      const nextDir: HuongChuyenView = direction === 'none' ? 'fade' : direction;
      setNavState({
        wasOpen: true,
        activeKey,
        activeDir: nextDir,
        latchedSnapshot: snapshot,
        latchedSig: effectiveSig,
        exiting: {
          id: navState.seq + 1,
          key: navState.activeKey,
          dir: nextDir,
          snapshot: navState.latchedSnapshot,
        },
        seq: navState.seq + 1,
      });
    } else if (
      navState.latchedSig !== effectiveSig ||
      (snapshotSignature === undefined && !Object.is(navState.latchedSnapshot, snapshot))
    ) {
      setNavState({
        ...navState,
        activeKey: activeKey ?? navState.activeKey,
        latchedSnapshot: snapshot,
        latchedSig: effectiveSig,
      });
    }
  } else if (navState.wasOpen) {
    setNavState({
      ...navState,
      wasOpen: false,
      activeDir: 'none',
      exiting: null,
    });
  }

  const exitingId = navState.exiting?.id ?? null;
  useEffect(() => {
    if (exitingId === null) return;
    const timer = window.setTimeout(() => {
      setNavState((prev) => (prev.exiting?.id === exitingId ? { ...prev, exiting: null } : prev));
    }, safetyTimeoutMs);
    return () => window.clearTimeout(timer);
  }, [exitingId, safetyTimeoutMs]);

  const displaySnapshot = open ? snapshot : navState.latchedSnapshot;
  const displayKey = open
    ? (activeKey ?? navState.activeKey ?? 'empty')
    : (navState.activeKey ?? 'empty');
  const enterClass = open ? lopVaoViewStack(navState.activeDir) : '';
  const exiting = navState.exiting;

  const laPushForward = exiting?.dir === 'forward';
  const laPopBack = exiting?.dir === 'back';
  const laDoiDoc = exiting?.dir === 'up' || exiting?.dir === 'down';

  return (
    <div
      className={cn(
        'relative flex min-h-0 min-w-0 flex-1 overflow-hidden',
        pageParallax && 'mac-page-push-stage',
        className,
      )}
    >
      {exiting ? (
        <div
          key={`exit-${exiting.key}-${exiting.id}`}
          aria-hidden="true"
          inert
          onAnimationEnd={(e) => {
            if (e.target === e.currentTarget) {
              setNavState((prev) =>
                prev.exiting?.id === exiting.id ? { ...prev, exiting: null } : prev,
              );
            }
          }}
          className={cn(
            'pointer-events-none absolute inset-0 flex min-h-0 min-w-0 flex-col overflow-hidden',
            layerClassName,
            exitingLayerClassName,
            laPopBack ? cn(surfaceClassName, 'z-20', topSheetShadowClassName) : 'z-0',
            lopThoatViewStack(exiting.dir),
          )}
        >
          {renderView(exiting.snapshot, { isExiting: true })}
        </div>
      ) : null}

      <div
        key={`cur-${displayKey}`}
        className={cn(
          'relative flex min-h-0 min-w-0 flex-1 flex-col',
          layerClassName,
          currentLayerClassName,
          laPushForward
            ? cn(surfaceClassName, 'z-20', topSheetShadowClassName)
            : laDoiDoc
              ? cn(surfaceClassName, 'z-20')
              : 'z-10',
          enterClass,
        )}
      >
        {renderView(displaySnapshot, { isExiting: false })}
      </div>
    </div>
  );
}

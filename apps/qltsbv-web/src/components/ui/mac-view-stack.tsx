'use client';

import {
  memo,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { cn } from '@/lib/utils';
import { danhDauDaDanDungTab } from '@/components/ui/tab-transition-stage';

export type HuongChuyenView = 'none' | 'forward' | 'back' | 'up' | 'down' | 'fade';

export type KieuChuyenViewStack = 'push' | 'glide';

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
  /** Khóa định danh màn hình hiện tại; mỗi khi đổi khóa sẽ kích hoạt chuyển cảnh 2 lớp mượt */
  activeKey: string | null;
  /** Hướng chuyển cảnh khi đổi khóa */
  direction: HuongChuyenView;
  /** Dữ liệu đầu vào của màn hình hiện tại (được chốt snapshot cho lớp đang thoát và khi ngăn kéo đóng) */
  snapshot: T;
  /** Chuỗi chữ ký tùy chọn để chỉ cập nhật latched snapshot khi dữ liệu hiển thị thật sự thay đổi */
  snapshotSignature?: string;
  /** Trạng thái mở của vỏ chứa (khi false sẽ giữ nguyên màn cuối cùng suốt nhịp trượt đóng) */
  open?: boolean;
  /**
   * Kiểu chuyển cảnh:
   * - `push` (mặc định): Trượt đẩy/lùi 100% chuẩn Telegram/iOS bằng WAAPI ngắt tiếp đà
   *   (tiến: màn mới trượt 100% → 0 đè lên kèm bóng mép `--shadow-push-edge`, màn cũ lùi parallax `-24%`/`-14%` & dịu xuống `0.45`; lùi trượt ngược).
   * - `glide`: Lướt nhẹ 2 lớp bằng WAAPI cho đổi ngang/dọc cùng cấp (ví dụ chuyển tầng ↑/↓ trong Cấp 2).
   */
  variant?: KieuChuyenViewStack;
  /**
   * Bật rèm cắt `clip-path` khóa khít `0px` theo mép trái lớp trên cho `variant="push"` trên vỏ kính mờ (như `.mac-drawer-sheet`):
   * không cần nền đặc che màn cũ → giữ nguyên 100% độ trong suốt kính mờ ở mọi frame, 0 lóe sáng và 0 chồng chữ.
   */
  glassCurtain?: boolean;
  /** Dùng độ lùi parallax trang rộng (--motion-page-parallax) thay vì ngăn kéo nhỏ (--motion-panel-parallax) */
  pageParallax?: boolean;
  /** Lớp nền lớp trượt đè của MacViewStack (chỉ dùng cho variant="push" khi không bật glassCurtain; mặc định mac-drawer-sheet-slide) */
  surfaceClassName?: string;
  /** Bóng tách lớp cho chuyển cảnh đẩy/lùi ngang (chỉ dùng cho variant="push") */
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

const DEFAULT_EASE_IN = 'cubic-bezier(0.22, 1, 0.36, 1)';
const DEFAULT_EASE_VIEW_PUSH = 'cubic-bezier(0.32, 0.72, 0, 1)';
const DEFAULT_EASE_VIEW_POP = 'cubic-bezier(0.32, 0.72, 0, 1)';
const DEFAULT_EASE_SLIDE_LAND = 'cubic-bezier(0.25, 0.46, 0.45, 0.94)';
const DEFAULT_EASE_SOFT_FADE = 'cubic-bezier(0.33, 1, 0.68, 1)';
const DEFAULT_EASE_OUT = 'cubic-bezier(0.32, 0, 0.24, 1)';
const DEFAULT_PUSH_MS = 260;
const DEFAULT_POP_MS = 225;
const DEFAULT_GLIDE_SLIDE_MS = 180;
const DEFAULT_GLIDE_IN_OPACITY_MS = 205;
const DEFAULT_GLIDE_IN_DELAY_MS = 0;
const DEFAULT_GLIDE_OUT_MS = 140;
const DEFAULT_FLOOR_IN_MS = 200;
const DEFAULT_FLOOR_OUT_MS = 95;
const DEFAULT_REDUCED_IN_MS = 140;
const DEFAULT_REDUCED_OUT_MS = 120;
const DEFAULT_PANEL_PARALLAX_PCT = -22;
const DEFAULT_PAGE_PARALLAX_PCT = -14;
const DEFAULT_PANEL_DIM = 0.56;
const MAX_CONCURRENT_EXITING = 2;

function layCheDoChuyenDongView(): 'full' | 'reduced' | 'none' {
  if (typeof window === 'undefined' || typeof document === 'undefined') return 'none';
  if (document.documentElement.dataset.uiLevel === '0') return 'none';
  if (
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    return 'reduced';
  }
  return 'full';
}

function docCssVar(tenBien: string, rootStyle?: CSSStyleDeclaration | null): string {
  if (typeof window === 'undefined') return '';
  const cs = rootStyle ?? window.getComputedStyle(document.documentElement);
  return cs.getPropertyValue(tenBien).trim();
}

function docCssEasing(
  tenBien: string,
  macDinh: string,
  rootStyle?: CSSStyleDeclaration | null,
): string {
  return docCssVar(tenBien, rootStyle) || macDinh;
}

function docCssMs(
  tenBien: string,
  macDinh: number,
  rootStyle?: CSSStyleDeclaration | null,
): number {
  const raw = docCssVar(tenBien, rootStyle);
  if (!raw) return macDinh;
  if (raw.endsWith('ms')) {
    const val = Number.parseFloat(raw);
    return Number.isFinite(val) ? val : macDinh;
  }
  if (raw.endsWith('s')) {
    const val = Number.parseFloat(raw);
    return Number.isFinite(val) ? Math.round(val * 1000) : macDinh;
  }
  const val = Number.parseFloat(raw);
  return Number.isFinite(val) ? val : macDinh;
}

function docCssNumber(
  tenBien: string,
  macDinh: number,
  rootStyle?: CSSStyleDeclaration | null,
): number {
  const raw = docCssVar(tenBien, rootStyle);
  if (!raw) return macDinh;
  const val = Number.parseFloat(raw);
  return Number.isFinite(val) ? val : macDinh;
}

/**
 * Đóng băng hoàn toàn render của lớp màn cũ đang trượt thoát (inert / pointer-events-none)
 * để tránh render kép nặng main-thread trong khung hình chuyển cảnh.
 */
const ExitingViewSlot = memo(
  function ExitingViewSlot({
    snapshot,
    renderView,
  }: {
    snapshot: unknown;
    renderView: (snapshot: unknown, meta: { isExiting: boolean }) => ReactNode;
  }) {
    return <>{renderView(snapshot, { isExiting: true })}</>;
  },
  () => true,
);

function layVectorHuong(huong: HuongChuyenView): {
  enterX: number;
  enterY: number;
  exitX: number;
  exitY: number;
  isVertical: boolean;
} {
  switch (huong) {
    case 'forward':
      return { enterX: 24, enterY: 0, exitX: -20, exitY: 0, isVertical: false };
    case 'back':
      return { enterX: -20, enterY: 0, exitX: 22, exitY: 0, isVertical: false };
    case 'up':
      return { enterX: 0, enterY: -18, exitX: 0, exitY: 16, isVertical: true };
    case 'down':
      return { enterX: 0, enterY: 18, exitX: 0, exitY: -16, isVertical: true };
    case 'fade':
    default:
      return { enterX: 0, enterY: 0, exitX: 0, exitY: 0, isVertical: false };
  }
}

function layDuongDanCon(root: HTMLElement, target: HTMLElement): string | null {
  if (target === root) return '';
  const parts: number[] = [];
  let node: HTMLElement | null = target;
  while (node && node !== root) {
    const parent: HTMLElement | null = node.parentElement;
    if (!parent) return null;
    const idx = Array.prototype.indexOf.call(parent.children, node);
    if (idx < 0) return null;
    parts.push(idx);
    node = parent;
  }
  if (node !== root) return null;
  parts.reverse();
  return parts.join('.');
}

function timTheoDuongDanCon(root: HTMLElement, path: string): HTMLElement | null {
  if (path === '') return root;
  const parts = path.split('.');
  let node: HTMLElement | null = root;
  for (let i = 0; i < parts.length; i += 1) {
    if (!node) return null;
    const idx = Number.parseInt(parts[i], 10);
    const next = node.children.item(idx);
    if (!(next instanceof HTMLElement)) return null;
    node = next;
  }
  return node;
}

interface ViewAnimRecord {
  animations: Animation[];
  timer: number | null;
  /** Lưu thông số pha vào của glide để nối đà mượt khi bị ngắt giữa nhịp */
  glideMeta?: {
    transformAnim: Animation | null;
    opacityAnim: Animation | null;
    enterX: number;
    enterY: number;
  };
  /** Lưu thông số pha vào của push (forward/back) để đảo chiều mượt tiếp đà ở đúng tọa độ % sống */
  pushMeta?: {
    anim: Animation;
    dir: 'forward' | 'back';
    startPct: number;
    endPct: number;
  };
}

function docProgressSong(anim: Animation | null | undefined): number | null {
  if (!anim) return null;
  if (anim.playState !== 'running' && !anim.pending) return null;
  const timing = anim.effect?.getComputedTiming();
  const p = timing?.progress;
  if (typeof p !== 'number' || !Number.isFinite(p)) return null;
  return Math.max(0, Math.min(1, p));
}

function docPoseGlide(
  rec: ViewAnimRecord | undefined,
): { x: number; y: number; opacity: number } | null {
  const meta = rec?.glideMeta;
  if (!meta) return null;
  const tp = docProgressSong(meta.transformAnim);
  const op = docProgressSong(meta.opacityAnim);
  if (tp === null && op === null) return null;
  const tProgress = tp ?? 1;
  const oProgress = op ?? 1;
  return {
    x: meta.enterX * (1 - tProgress),
    y: meta.enterY * (1 - tProgress),
    opacity: oProgress,
  };
}

function docPosePush(
  rec: ViewAnimRecord | undefined,
): { dir: 'forward' | 'back'; livePct: number; progress: number } | null {
  const meta = rec?.pushMeta;
  if (!meta) return null;
  const p = docProgressSong(meta.anim);
  if (p === null) return null;
  return {
    dir: meta.dir,
    livePct: meta.startPct + (meta.endPct - meta.startPct) * p,
    progress: p,
  };
}

function huyAnimRecord(map: Map<string, ViewAnimRecord>, key: string): void {
  const rec = map.get(key);
  if (!rec) return;
  map.delete(key);
  if (rec.timer !== null) {
    window.clearTimeout(rec.timer);
  }
  for (const a of rec.animations) {
    try {
      a.cancel();
    } catch {
      // Bỏ qua nếu animation đã kết thúc hoặc nút DOM đã tháo
    }
  }
}

/**
 * Ngăn xếp chuyển cảnh 2 lớp chuẩn macOS 27 × Telegram dùng chung toàn hệ thống:
 * - `variant="push"` (mặc định): Trượt đẩy/lùi 100% bằng WAAPI 100% GPU compositor (`transform` + `opacity` + `clip-path` tùy chọn):
 *   + Tiến (`forward`): màn mới trượt `100% → 0` kèm `--shadow-push-edge`, màn cũ lùi parallax (`-24%` / `-14%`) & dịu xuống `0.45`.
 *   + Lùi (`back`): màn trên rút `0 → 100%`, màn dưới tiến `-24% → 0` & sáng `0.45 → 1`.
 *   + Khi bật `glassCurtain`: khóa rèm `clip-path` khít `0px` theo đúng mép trái màn trên giúp giữ nguyên độ mờ nền kính `.mac-drawer-sheet` (0 lóe nền, 0 chồng chữ).
 *   + Bảo toàn `scrollTop` lớp thoát và đảo chiều tiếp đà tức thì khi người dùng bấm nhanh giữa nhịp.
 * - `variant="glide"`: Lướt nhẹ 2 lớp bằng WAAPI cho chuyển đổi cùng cấp (ví dụ chuyển tầng `↑`/`↓` trong Cấp 2).
 * - Đọc toàn bộ thông số thời lượng, đường cong, parallax & độ mờ từ `tokens.css`.
 * - Tôn trọng `data-ui-level="0"` và `prefers-reduced-motion: reduce`.
 */
export function MacViewStack<T>({
  activeKey,
  direction,
  snapshot,
  snapshotSignature,
  open = true,
  variant = 'push',
  glassCurtain = false,
  pageParallax = false,
  surfaceClassName = 'mac-drawer-sheet-slide',
  topSheetShadowClassName = 'shadow-[var(--shadow-push-edge)]',
  className,
  layerClassName,
  currentLayerClassName,
  exitingLayerClassName,
  safetyTimeoutMs = 340,
  renderView,
}: MacViewStackProps<T>) {
  const effectiveSig = snapshotSignature ?? activeKey ?? '';
  const isGlide = variant === 'glide';

  const currentLayerRef = useRef<HTMLDivElement | null>(null);
  const exitingLayerRefs = useRef<Map<number, HTMLDivElement>>(new Map());
  const animsRef = useRef<Map<string, ViewAnimRecord>>(new Map());
  const scrollByPathRef = useRef<Map<string, number>>(new Map());
  const scrollPathCacheRef = useRef<WeakMap<HTMLElement, string>>(new WeakMap());
  const lastAnimatedSeqRef = useRef<number>(0);

  const [navState, setNavState] = useState<{
    wasOpen: boolean;
    activeKey: string | null;
    activeDir: HuongChuyenView;
    latchedSnapshot: T;
    latchedSig: string;
    exitingList: ExitingViewSnapshot<T>[];
    seq: number;
  }>(() => ({
    wasOpen: open,
    activeKey: open ? activeKey : null,
    activeDir: 'none',
    latchedSnapshot: snapshot,
    latchedSig: effectiveSig,
    exitingList: [],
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
        exitingList: [],
        seq: navState.seq + 1,
      });
    } else if (activeKey && navState.activeKey && activeKey !== navState.activeKey) {
      const nextDir: HuongChuyenView = direction === 'none' ? 'fade' : direction;
      const cheDo = layCheDoChuyenDongView();
      const nextSeq = navState.seq + 1;

      const nextExitEntry: ExitingViewSnapshot<T> = {
        id: nextSeq,
        key: navState.activeKey,
        dir: nextDir,
        snapshot: navState.latchedSnapshot,
      };

      const nextExitingList =
        cheDo === 'none'
          ? []
          : isGlide
            ? [...navState.exitingList, nextExitEntry].slice(-MAX_CONCURRENT_EXITING)
            : [nextExitEntry];

      setNavState({
        wasOpen: true,
        activeKey,
        activeDir: cheDo === 'none' ? 'none' : nextDir,
        latchedSnapshot: snapshot,
        latchedSig: effectiveSig,
        exitingList: nextExitingList,
        seq: nextSeq,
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
      exitingList: [],
    });
  }

  const xoaLopThoat = useCallback((id: number) => {
    setNavState((prev) => {
      if (!prev.exitingList.some((e) => e.id === id)) return prev;
      return {
        ...prev,
        exitingList: prev.exitingList.filter((e) => e.id !== id),
      };
    });
  }, []);

  // Động cơ WAAPI thống nhất cho cả `push` (Telegram 100% + parallax + rèm kính) lẫn `glide`
  useLayoutEffect(() => {
    const animMap = animsRef.current;

    if (!open || navState.activeDir === 'none') {
      huyAnimRecord(animMap, 'cur');
      for (const key of Array.from(animMap.keys())) {
        if (key.startsWith('exit-')) {
          huyAnimRecord(animMap, key);
        }
      }
      if (currentLayerRef.current) {
        currentLayerRef.current.style.willChange = '';
      }
      scrollByPathRef.current.clear();
      lastAnimatedSeqRef.current = navState.seq;
      return;
    }

    if (navState.seq === 0 || navState.seq === lastAnimatedSeqRef.current) return;
    lastAnimatedSeqRef.current = navState.seq;

    const cheDo = layCheDoChuyenDongView();
    const curEl = currentLayerRef.current;
    danhDauDaDanDungTab(curEl);
    const latestExit = navState.exitingList.find((e) => e.id === navState.seq) ?? null;
    const exitEl = latestExit ? (exitingLayerRefs.current.get(latestExit.id) ?? null) : null;

    // Đọc tọa độ sống trước khi hủy animation cũ để nối đà tức thì khi ngắt giữa nhịp
    const prevRec = animMap.get('cur');
    const liveGlidePose = docPoseGlide(prevRec);
    const livePushPose = docPosePush(prevRec);
    huyAnimRecord(animMap, 'cur');
    if (!isGlide) {
      // Ở chế độ push chỉ giữ tối đa 1 cặp lớp (màn trên + màn dưới), hủy mọi lớp thoát cũ còn sót
      for (const key of Array.from(animMap.keys())) {
        if (key.startsWith('exit-')) {
          huyAnimRecord(animMap, key);
        }
      }
    }

    // Khôi phục đúng vị trí cuộn của lớp thoát trước khi trình duyệt paint khung hình đầu tiên
    const savedScrolls = scrollByPathRef.current;
    if (exitEl && savedScrolls.size > 0) {
      for (const [path, top] of savedScrolls.entries()) {
        if (top <= 0) continue;
        const targetEl = timTheoDuongDanCon(exitEl, path);
        if (targetEl) {
          targetEl.scrollTop = top;
        }
      }
    }
    savedScrolls.clear();

    if (cheDo === 'none' || !curEl || typeof curEl.animate !== 'function') {
      if (latestExit) {
        const exitKey = `exit-${latestExit.id}`;
        huyAnimRecord(animMap, exitKey);
        const exitId = latestExit.id;
        const timer = window.setTimeout(() => {
          animMap.delete(exitKey);
          xoaLopThoat(exitId);
        }, 0);
        animMap.set(exitKey, { animations: [], timer });
      }
      return;
    }

    const isReduced = cheDo === 'reduced';
    const rootStyle = window.getComputedStyle(document.documentElement);
    const easeTab = docCssEasing('--ease-panel', DEFAULT_EASE_IN, rootStyle);
    const easeSlideLand = docCssEasing('--ease-slide-land', DEFAULT_EASE_SLIDE_LAND, rootStyle);
    const easeSoftFade = docCssEasing('--ease-soft-fade', DEFAULT_EASE_SOFT_FADE, rootStyle);
    const easeOut = docCssEasing('--ease-panel-out', DEFAULT_EASE_OUT, rootStyle);
    const reducedInMs = docCssMs('--duration-reduced-in', DEFAULT_REDUCED_IN_MS, rootStyle);
    const reducedOutMs = docCssMs('--duration-reduced', DEFAULT_REDUCED_OUT_MS, rootStyle);

    const laPushNgang =
      !isGlide && (navState.activeDir === 'forward' || navState.activeDir === 'back');

    // =========================================================================
    // NHÁNH 1: TELEGRAM / iOS PUSH-POP 100% NGANG (forward / back)
    // Đọc riêng bộ token `--duration-view-push` / `--ease-view-push` (vào trong)
    // và `--duration-view-pop` / `--ease-view-pop` (lui ra) để nhịp đẩy/lùi mượt mà hơn
    // =========================================================================
    if (laPushNgang) {
      const dir = navState.activeDir as 'forward' | 'back';
      const pushMs =
        dir === 'forward'
          ? docCssMs('--duration-view-push', DEFAULT_PUSH_MS, rootStyle)
          : docCssMs('--duration-view-pop', DEFAULT_POP_MS, rootStyle);
      const easePush =
        dir === 'forward'
          ? docCssEasing('--ease-view-push', easeTab || DEFAULT_EASE_VIEW_PUSH, rootStyle)
          : docCssEasing('--ease-view-pop', easeTab || DEFAULT_EASE_VIEW_POP, rootStyle);
      const parallaxPct = pageParallax
        ? docCssNumber('--motion-page-parallax', DEFAULT_PAGE_PARALLAX_PCT, rootStyle)
        : docCssNumber('--motion-panel-parallax', DEFAULT_PANEL_PARALLAX_PCT, rootStyle);
      const panelDim = docCssNumber('--motion-panel-dim', DEFAULT_PANEL_DIM, rootStyle);
      // Rèm cắt mép phải khóa khít 0px với mép trái lớp trên ở mọi frame:
      // Với lớp dưới dịch `parallaxPct * p` và mép trái lớp trên ở `100% * (1 - p)`,
      // phần lộ cục bộ của lớp dưới là `100% - (100 + parallaxPct)% * p` → inset phải = `(100 + parallaxPct)% * p`.
      const maxClipRightPct = Math.max(0, Math.min(100, 100 + parallaxPct));

      if (isReduced) {
        if (latestExit && exitEl && typeof exitEl.animate === 'function') {
          const exitKey = `exit-${latestExit.id}`;
          exitEl.style.willChange = 'opacity';
          const exitAnim = exitEl.animate([{ opacity: 1 }, { opacity: 0 }], {
            duration: reducedOutMs,
            easing: easeOut,
            fill: 'forwards',
          });
          let doneExit = false;
          const finishExit = () => {
            if (doneExit) return;
            doneExit = true;
            const rec = animMap.get(exitKey);
            if (rec?.timer !== null && rec?.timer !== undefined) window.clearTimeout(rec.timer);
            animMap.delete(exitKey);
            exitEl.style.willChange = '';
            xoaLopThoat(latestExit.id);
          };
          const exitTimer = window.setTimeout(finishExit, reducedOutMs + 85);
          animMap.set(exitKey, { animations: [exitAnim], timer: exitTimer });
          void exitAnim.finished.then(finishExit).catch(() => undefined);
        }

        const inAnim = curEl.animate([{ opacity: 0 }, { opacity: 1 }], {
          duration: reducedInMs,
          easing: easeSoftFade,
          fill: 'backwards',
        });
        let doneIn = false;
        const finishIn = () => {
          if (doneIn) return;
          doneIn = true;
          const rec = animMap.get('cur');
          if (rec && rec.animations[0] === inAnim) {
            animMap.delete('cur');
            if (rec.timer !== null) window.clearTimeout(rec.timer);
            try {
              inAnim.cancel();
            } catch {
              // Bỏ qua
            }
          }
        };
        const inTimer = window.setTimeout(finishIn, reducedInMs + 85);
        animMap.set('cur', { animations: [inAnim], timer: inTimer });
        void inAnim.finished.then(finishIn).catch(() => undefined);
        return;
      }

      // Tính điểm xuất phát thực tế khi đảo chiều giữa nhịp (forward ↔ back) để 0px giật
      let topStartPct = dir === 'forward' ? 100 : 0;
      const topEndPct = dir === 'forward' ? 0 : 100;
      let lowerStartFrac = dir === 'forward' ? 0 : 1; // 0 = đang đứng yên (0%, opacity 1), 1 = đang lùi sâu (parallaxPct, dim)
      const lowerEndFrac = dir === 'forward' ? 1 : 0;
      let duration = pushMs;

      if (livePushPose) {
        if (dir === 'back' && livePushPose.dir === 'forward') {
          // Đang trượt vào (100% → 0%) tại livePct → đảo rút ngay từ livePct → 100%
          const clampedTop = Math.max(0, Math.min(100, livePushPose.livePct));
          topStartPct = clampedTop;
          lowerStartFrac = Math.max(0, Math.min(1, 1 - clampedTop / 100));
          const remainFrac = Math.max(0.35, (100 - clampedTop) / 100);
          duration = Math.max(115, Math.round(pushMs * remainFrac));
        } else if (dir === 'forward' && livePushPose.dir === 'back') {
          // Đang lùi về (-24% → 0%) tại livePct → đảo tiến ngay từ đúng mép đang chạy
          const absP = Math.max(1, Math.abs(parallaxPct));
          const curFrac = Math.max(0, Math.min(1, Math.abs(livePushPose.livePct) / absP));
          lowerStartFrac = curFrac;
          topStartPct = Math.max(0, Math.min(100, (1 - curFrac) * 100));
          const remainFrac = Math.max(0.35, topStartPct / 100);
          duration = Math.max(115, Math.round(pushMs * remainFrac));
        }
      }

      const lowerStartX = parallaxPct * lowerStartFrac;
      const lowerEndX = parallaxPct * lowerEndFrac;
      const lowerStartOpacity = 1 - (1 - panelDim) * lowerStartFrac;
      const lowerEndOpacity = 1 - (1 - panelDim) * lowerEndFrac;
      const lowerStartClip = maxClipRightPct * lowerStartFrac;
      const lowerEndClip = maxClipRightPct * lowerEndFrac;

      const buildLowerFrame = (xPct: number, op: number, clipPct: number): Keyframe =>
        glassCurtain
          ? {
              transform: `translate3d(${xPct.toFixed(3)}%, 0, 0)`,
              opacity: op,
              clipPath: `inset(0 ${clipPct.toFixed(3)}% 0 0)`,
            }
          : {
              transform: `translate3d(${xPct.toFixed(3)}%, 0, 0)`,
              opacity: op,
            };

      const topFrames: Keyframe[] = [
        { transform: `translate3d(${topStartPct.toFixed(3)}%, 0, 0)` },
        { transform: `translate3d(${topEndPct.toFixed(3)}%, 0, 0)` },
      ];
      const lowerFrames: Keyframe[] = [
        buildLowerFrame(lowerStartX, lowerStartOpacity, lowerStartClip),
        buildLowerFrame(lowerEndX, lowerEndOpacity, lowerEndClip),
      ];

      const curFrames = dir === 'forward' ? topFrames : lowerFrames;
      const exitFrames = dir === 'forward' ? lowerFrames : topFrames;

      // 1. Pha thoát cho lớp cũ
      if (latestExit && exitEl && typeof exitEl.animate === 'function') {
        const exitKey = `exit-${latestExit.id}`;
        exitEl.style.willChange =
          dir === 'forward'
            ? glassCurtain
              ? 'transform, opacity, clip-path'
              : 'transform, opacity'
            : 'transform';

        const exitAnim = exitEl.animate(exitFrames, {
          duration,
          easing: easePush,
          fill: 'forwards',
        });

        let doneExit = false;
        const finishExit = () => {
          if (doneExit) return;
          doneExit = true;
          const rec = animMap.get(exitKey);
          if (rec?.timer !== null && rec?.timer !== undefined) {
            window.clearTimeout(rec.timer);
          }
          animMap.delete(exitKey);
          exitEl.style.willChange = '';
          xoaLopThoat(latestExit.id);
        };

        const exitTimer = window.setTimeout(
          finishExit,
          Math.max(duration + 90, safetyTimeoutMs),
        );
        animMap.set(exitKey, { animations: [exitAnim], timer: exitTimer });
        void exitAnim.finished.then(finishExit).catch(() => undefined);
      }

      // 2. Pha vào cho lớp mới (không gán will-change trên lớp giữ lại để tránh giật subpixel 1px trên DPI 125%/150%)
      const curAnim = curEl.animate(curFrames, {
        duration,
        easing: easePush,
        fill: 'backwards',
      });

      let doneIn = false;
      const finishIn = () => {
        if (doneIn) return;
        doneIn = true;
        const rec = animMap.get('cur');
        if (rec && rec.animations[0] === curAnim) {
          animMap.delete('cur');
          if (rec.timer !== null) {
            window.clearTimeout(rec.timer);
          }
          try {
            curAnim.cancel();
          } catch {
            // Bỏ qua
          }
        }
      };

      const inTimer = window.setTimeout(finishIn, duration + 90);
      animMap.set('cur', {
        animations: [curAnim],
        timer: inTimer,
        pushMeta: {
          anim: curAnim,
          dir,
          startPct: dir === 'forward' ? topStartPct : lowerStartX,
          endPct: dir === 'forward' ? topEndPct : lowerEndX,
        },
      });
      void curAnim.finished.then(finishIn).catch(() => undefined);
      return;
    }

    // =========================================================================
    // NHÁNH 2: GLIDE 2 LỚP (chuyển tầng dọc up/down, fade, hoặc variant="glide")
    // =========================================================================
    const vec = layVectorHuong(navState.activeDir);
    const glideSlideMs = docCssMs('--duration-tab-slide', DEFAULT_GLIDE_SLIDE_MS, rootStyle);
    const glideInOpacityMs = docCssMs('--duration-tab-in-opacity', DEFAULT_GLIDE_IN_OPACITY_MS, rootStyle);
    const glideInDelayMs = docCssMs('--duration-tab-in-delay', DEFAULT_GLIDE_IN_DELAY_MS, rootStyle);
    const glideOutMs = docCssMs('--duration-tab-out', DEFAULT_GLIDE_OUT_MS, rootStyle);
    const floorInMs = docCssMs('--duration-floor-in', DEFAULT_FLOOR_IN_MS, rootStyle);
    const floorOutMs = docCssMs('--duration-floor-out', DEFAULT_FLOOR_OUT_MS, rootStyle);

    if (latestExit && exitEl && typeof exitEl.animate === 'function') {
      const exitKey = `exit-${latestExit.id}`;
      huyAnimRecord(animMap, exitKey);

      const startX = isReduced ? 0 : (liveGlidePose?.x ?? 0);
      const startY = isReduced ? 0 : (liveGlidePose?.y ?? 0);
      const startOpacity = liveGlidePose ? liveGlidePose.opacity : 1;
      const baseOutMs = isReduced
        ? reducedOutMs
        : vec.isVertical
          ? floorOutMs
          : glideOutMs;
      const outMs = Math.max(55, Math.round(baseOutMs * Math.max(0.45, startOpacity)));

      exitEl.style.willChange = isReduced ? 'opacity' : 'transform, opacity';

      const exitFrames: Keyframe[] = isReduced
        ? [{ opacity: startOpacity }, { opacity: 0 }]
        : [
            {
              transform: `translate3d(${startX.toFixed(2)}px, ${startY.toFixed(2)}px, 0)`,
              opacity: startOpacity,
            },
            {
              transform: `translate3d(${vec.exitX}px, ${vec.exitY}px, 0)`,
              opacity: 0,
            },
          ];

      const exitAnim = exitEl.animate(exitFrames, {
        duration: outMs,
        easing: easeOut,
        fill: 'forwards',
      });

      let doneExit = false;
      const finishExit = () => {
        if (doneExit) return;
        doneExit = true;
        const rec = animMap.get(exitKey);
        if (rec?.timer !== null && rec?.timer !== undefined) {
          window.clearTimeout(rec.timer);
        }
        animMap.delete(exitKey);
        exitEl.style.willChange = '';
        xoaLopThoat(latestExit.id);
      };

      const exitTimer = window.setTimeout(finishExit, outMs + 85);
      animMap.set(exitKey, { animations: [exitAnim], timer: exitTimer });
      void exitAnim.finished.then(finishExit).catch(() => undefined);
    }

    const inMs = isReduced
      ? reducedInMs
      : vec.isVertical
        ? floorInMs
        : glideSlideMs;
    const inOpacityMs = isReduced
      ? reducedInMs
      : vec.isVertical
        ? Math.max(floorInMs + 20, glideInOpacityMs)
        : glideInOpacityMs;
    const inDelay = liveGlidePose ? 0 : isReduced ? 16 : glideInDelayMs;

    // Không gán will-change trên lớp đang vào; cho transform đáp chuẩn 0px bằng --ease-slide-land trước khi opacity chốt bằng --ease-soft-fade
    const curAnims: Animation[] = [];
    let transformAnim: Animation | null = null;
    if (!isReduced && (vec.enterX !== 0 || vec.enterY !== 0)) {
      transformAnim = curEl.animate(
        [
          { transform: `translate3d(${vec.enterX}px, ${vec.enterY}px, 0)` },
          { transform: 'translate3d(0, 0, 0)' },
        ],
        {
          duration: inMs,
          delay: inDelay,
          easing: easeSlideLand,
          fill: 'backwards',
        },
      );
      curAnims.push(transformAnim);
    }
    const opacityAnim = curEl.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: inOpacityMs,
      delay: inDelay,
      easing: easeSoftFade,
      fill: 'backwards',
    });
    curAnims.push(opacityAnim);

    let doneIn = false;
    const finishIn = () => {
      if (doneIn) return;
      doneIn = true;
      const rec = animMap.get('cur');
      if (rec && rec.animations === curAnims) {
        animMap.delete('cur');
        if (rec.timer !== null) {
          window.clearTimeout(rec.timer);
        }
        for (const a of curAnims) {
          try {
            a.cancel();
          } catch {
            // Bỏ qua nếu đã hủy
          }
        }
      }
    };

    const maxInMs = Math.max(inMs, inOpacityMs) + inDelay;
    const inTimer = window.setTimeout(finishIn, maxInMs + 90);
    animMap.set('cur', {
      animations: curAnims,
      timer: inTimer,
      glideMeta: {
        transformAnim,
        opacityAnim,
        enterX: isReduced ? 0 : vec.enterX,
        enterY: isReduced ? 0 : vec.enterY,
      },
    });
    void Promise.all(curAnims.map((a) => a.finished.catch(() => undefined))).then(finishIn);
  }, [
    glassCurtain,
    isGlide,
    navState.activeDir,
    navState.exitingList,
    navState.seq,
    open,
    pageParallax,
    safetyTimeoutMs,
    xoaLopThoat,
  ]);

  // Dọn toàn bộ WAAPI khi unmount
  useEffect(() => {
    const animMap = animsRef.current;
    return () => {
      for (const key of Array.from(animMap.keys())) {
        huyAnimRecord(animMap, key);
      }
    };
  }, []);

  const displaySnapshot = open ? snapshot : navState.latchedSnapshot;
  const displayKey = open
    ? (activeKey ?? navState.activeKey ?? 'empty')
    : (navState.activeKey ?? 'empty');

  const pushExiting = !isGlide ? (navState.exitingList[0] ?? null) : null;
  const laPushForward = !isGlide && pushExiting?.dir === 'forward';
  const laPopBack = !isGlide && pushExiting?.dir === 'back';
  const effectiveSurface = glassCurtain ? '' : surfaceClassName;
  const effectiveShadow = glassCurtain ? '' : topSheetShadowClassName;

  return (
    <div
      data-view-stack-variant={variant}
      data-view-stack-curtain={glassCurtain ? 'true' : undefined}
      className={cn(
        'relative flex min-h-0 min-w-0 flex-1 overflow-hidden',
        pageParallax && 'mac-page-push-stage',
        className,
      )}
    >
      {navState.exitingList.map((exiting) => (
        <div
          key={`exit-${exiting.key}-${exiting.id}`}
          ref={(el) => {
            if (el) exitingLayerRefs.current.set(exiting.id, el);
            else exitingLayerRefs.current.delete(exiting.id);
          }}
          data-view-exiting="true"
          data-view-dir={exiting.dir}
          aria-hidden="true"
          inert
          className={cn(
            'flex min-h-0 min-w-0 flex-col overflow-hidden [contain:layout_paint]',
            layerClassName,
            exitingLayerClassName,
            'pointer-events-none absolute inset-0',
            laPopBack
              ? cn(effectiveSurface, 'z-20', effectiveShadow)
              : 'z-0',
          )}
        >
          <ExitingViewSlot
            snapshot={exiting.snapshot}
            renderView={renderView as (snapshot: unknown, meta: { isExiting: boolean }) => ReactNode}
          />
        </div>
      ))}

      <div
        key={`cur-${displayKey}`}
        ref={currentLayerRef}
        data-view-current="true"
        onScrollCapture={(e) => {
          const root = currentLayerRef.current;
          const target = e.target;
          if (!root || !(target instanceof HTMLElement)) return;
          let path = scrollPathCacheRef.current.get(target) ?? null;
          if (path === null) {
            path = layDuongDanCon(root, target);
            if (path !== null) {
              scrollPathCacheRef.current.set(target, path);
            }
          }
          if (path !== null) {
            if (target.scrollTop > 0) {
              scrollByPathRef.current.set(path, target.scrollTop);
            } else {
              scrollByPathRef.current.delete(path);
            }
          }
        }}
        className={cn(
          'relative flex min-h-0 min-w-0 flex-1 flex-col [contain:layout_paint]',
          layerClassName,
          currentLayerClassName,
          laPushForward
            ? cn(effectiveSurface, 'z-20', effectiveShadow)
            : laPopBack
              ? 'z-0'
              : 'z-10',
        )}
      >
        {renderView(displaySnapshot, { isExiting: false })}
      </div>
    </div>
  );
}

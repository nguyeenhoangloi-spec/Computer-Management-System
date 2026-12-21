'use client';

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { cn } from '@/lib/utils';

export type HuongChuyenTab = 'initial' | 'forward' | 'back';

export type CheDoChuyenDongTab = 'full' | 'reduced' | 'none';

// Giá trị dự phòng khớp 1:1 với packages/ui/src/tokens.css (luôn ưu tiên đọc trực tiếp biến CSS khi chạy trên trình duyệt)
const DEFAULT_EASE_ENTER = 'cubic-bezier(0.22, 1, 0.36, 1)';
const DEFAULT_EASE_EXIT = 'cubic-bezier(0.32, 0, 0.24, 1)';
const DEFAULT_ENTER_OFFSET = 28;
const DEFAULT_EXIT_OFFSET = 20;
const DEFAULT_ENTER_DURATION = 245;
const DEFAULT_ENTER_OPACITY_DURATION = 205;
const DEFAULT_ENTER_OPACITY_DELAY = 28;
const DEFAULT_EXIT_DURATION = 140;
const REDUCED_ENTER_DURATION = 140;
const REDUCED_ENTER_DELAY = 18;
const REDUCED_EXIT_DURATION = 100;

interface TabAnimRecord {
  kind: 'in' | 'out';
  animations: Animation[];
  cleanupTimer: number | null;
}

const activeTabAnims = new WeakMap<HTMLElement, TabAnimRecord>();
const heldExitAnims = new WeakMap<HTMLElement, Animation[]>();

interface TabScrollEntry {
  rafId: number;
  onCancel?: () => void;
}

interface TabScrollAnimState {
  left?: TabScrollEntry;
  top?: TabScrollEntry;
}

const activeTabScrollAnims = new WeakMap<HTMLElement, TabScrollAnimState>();
const DEFAULT_TAB_SCROLL_DURATION = 240;

/** Giải chính xác đường cong cubic-bezier(x1, y1, x2, y2) khớp 1:1 với compositor CSS (--ease-panel). */
function giaiCubicBezier(x: number, x1: number, y1: number, x2: number, y2: number): number {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const ax = 3 * x1 - 3 * x2 + 1;
  const bx = 3 * x2 - 6 * x1;
  const cx = 3 * x1;
  const ay = 3 * y1 - 3 * y2 + 1;
  const by = 3 * y2 - 6 * y1;
  const cy = 3 * y1;

  const sampleX = (t: number) => ((ax * t + bx) * t + cx) * t;
  const sampleDX = (t: number) => (3 * ax * t + 2 * bx) * t + cx;
  const sampleY = (t: number) => ((ay * t + by) * t + cy) * t;

  let t = x;
  for (let i = 0; i < 6; i++) {
    const err = sampleX(t) - x;
    if (Math.abs(err) < 1e-6) return sampleY(t);
    const d = sampleDX(t);
    if (Math.abs(d) < 1e-6) break;
    t = Math.max(0, Math.min(1, t - err / d));
  }
  let lo = 0;
  let hi = 1;
  t = x;
  for (let i = 0; i < 12; i++) {
    const cur = sampleX(t);
    if (Math.abs(cur - x) < 1e-6) break;
    if (cur < x) lo = t;
    else hi = t;
    t = (lo + hi) * 0.5;
  }
  return sampleY(t);
}

function docThamSoEasePanel(): [number, number, number, number] {
  const raw = docCssEasing('--ease-panel', DEFAULT_EASE_ENTER);
  const m = raw.match(
    /cubic-bezier\(\s*([+-]?\d*\.?\d+)\s*,\s*([+-]?\d*\.?\d+)\s*,\s*([+-]?\d*\.?\d+)\s*,\s*([+-]?\d*\.?\d+)\s*\)/i,
  );
  if (m) {
    const nums = [Number(m[1]), Number(m[2]), Number(m[3]), Number(m[4])];
    if (nums.every((n) => Number.isFinite(n))) {
      return [nums[0], nums[1], nums[2], nums[3]];
    }
  }
  return [0.22, 1, 0.36, 1];
}

/** Tạo hàm nội suy đường cong `--ease-panel` (0 → 1) dùng chung cho mọi vòng rAF đồng bộ toàn hệ thống. */
export function taoHamEasePanel(): (u: number) => number {
  const [x1, y1, x2, y2] = docThamSoEasePanel();
  return (u: number) => giaiCubicBezier(u, x1, y1, x2, y2);
}

export function huyCuonMuotDongBoTab(
  el: HTMLElement | null,
  axis?: 'left' | 'top',
  imLang = false,
): void {
  if (!el) return;
  const state = activeTabScrollAnims.get(el);
  if (!state) return;
  let cancelLeft: (() => void) | undefined;
  let cancelTop: (() => void) | undefined;
  if (!axis || axis === 'left') {
    if (state.left !== undefined) {
      window.cancelAnimationFrame(state.left.rafId);
      cancelLeft = state.left.onCancel;
      delete state.left;
    }
  }
  if (!axis || axis === 'top') {
    if (state.top !== undefined) {
      window.cancelAnimationFrame(state.top.rafId);
      cancelTop = state.top.onCancel;
      delete state.top;
    }
  }
  if (state.left === undefined && state.top === undefined) {
    activeTabScrollAnims.delete(el);
  }
  if (!imLang) {
    cancelLeft?.();
    cancelTop?.();
  }
}

/**
 * Cuộn mượt đồng pha 1:1 với chuyển động viên thuốc & nội dung tab (--duration-tab, --ease-panel).
 * Khi truyền `onProgress(eased)` (0 → 1), cùng 1 nhịp rAF đồng thời cập nhật cả `scrollLeft` lẫn
 * `clip-path` viên thuốc từ cùng một giá trị `eased` → độ lệch pha 0.000ms, 0 đảo chiều trên mọi màn hình.
 */
export function cuonMuotDongBoTab(
  el: HTMLElement | null,
  axis: 'left' | 'top',
  targetPx: number,
  options?: {
    durationMs?: number;
    onStep?: (current: number) => void;
    onProgress?: (eased: number) => void;
    onDone?: () => void;
    onCancel?: () => void;
  },
): void {
  if (!el) {
    options?.onProgress?.(1);
    options?.onDone?.();
    return;
  }
  huyCuonMuotDongBoTab(el, axis, true);

  const maxScroll =
    axis === 'left'
      ? Math.max(0, el.scrollWidth - el.clientWidth)
      : Math.max(0, el.scrollHeight - el.clientHeight);
  const dich = Math.max(0, Math.min(maxScroll, Math.round(targetPx)));
  const batDau = axis === 'left' ? el.scrollLeft : el.scrollTop;
  const quangDuong = dich - batDau;

  const datGiaTri = (val: number, eased: number) => {
    // Làm tròn pixel khi ghi scrollLeft/scrollTop để tránh trình duyệt 1x DPR cắt phần thập phân (floor)
    // làm kẹt ở `dich - 1` rồi nhảy đột ngột 1px ở khung cuối sau khi viên thuốc đã hạ cánh.
    const px = Math.round(val);
    if (axis === 'left') el.scrollLeft = px;
    else el.scrollTop = px;
    options?.onStep?.(val);
    options?.onProgress?.(eased);
  };

  if (Math.abs(quangDuong) <= 1 || layCheDoChuyenDongTab() !== 'full') {
    datGiaTri(dich, 1);
    options?.onDone?.();
    return;
  }

  const thoiLuong =
    options?.durationMs ?? docCssMs('--duration-tab-in', DEFAULT_TAB_SCROLL_DURATION);
  const [x1, y1, x2, y2] = docThamSoEasePanel();
  const mocBatDau = performance.now();
  const state: TabScrollAnimState = activeTabScrollAnims.get(el) ?? {};
  activeTabScrollAnims.set(el, state);

  // Chốt khung hình đầu tiên ở tiến độ 0 để không nhảy trước khi đồng hồ rAF bước khung đầu
  options?.onProgress?.(0);

  const buoc = (now: number) => {
    const daTroi = Math.max(0, now - mocBatDau);
    const u = Math.min(1, daTroi / thoiLuong);
    const eased = giaiCubicBezier(u, x1, y1, x2, y2);
    const viTri = batDau + quangDuong * eased;
    datGiaTri(viTri, eased);

    if (u < 1) {
      state[axis] = { rafId: window.requestAnimationFrame(buoc), onCancel: options?.onCancel };
    } else {
      delete state[axis];
      if (state.left === undefined && state.top === undefined) {
        activeTabScrollAnims.delete(el);
      }
      datGiaTri(dich, 1);
      options?.onDone?.();
    }
  };

  state[axis] = { rafId: window.requestAnimationFrame(buoc), onCancel: options?.onCancel };
}

/** Đọc 4 cạnh `inset(top right bottom left ...)` đang hiển thị thực tế của `.mac-sliding-thumb` để nối đà mượt. */
export function docInsetThumbSong(
  thumb: HTMLElement | null,
): { top: number; right: number; bottom: number; left: number } | null {
  if (!thumb || typeof window === 'undefined') return null;
  const raw = window.getComputedStyle(thumb).clipPath || thumb.style.clipPath;
  if (!raw || !raw.startsWith('inset(')) return null;
  const nums = raw.match(/-?\d+(?:\.\d+)?px/g);
  if (!nums || nums.length < 4) return null;
  const top = Number.parseFloat(nums[0]);
  const right = Number.parseFloat(nums[1]);
  const bottom = Number.parseFloat(nums[2]);
  const left = Number.parseFloat(nums[3]);
  if (![top, right, bottom, left].every(Number.isFinite)) return null;
  return { top, right, bottom, left };
}

const SELECTOR_REVEAL_TRUNG_TAB =
  '.mac-content-reveal, .mac-empty-enter, .mac-stagger-item, .mac-row-reveal, .apple-floor-tier';

/**
 * Đánh dấu các phần tử con đã cùng xuất hiện theo nhịp WAAPI chuyển tab/màn (`data-tab-revealed="true"`)
 * để khi gỡ `data-tab-entering` ở t=245ms, CSS reveal con không khởi động lại từ opacity: 0 / translateY(+6px).
 */
export function danhDauDaDanDungTab(el: HTMLElement | null): void {
  if (!el) return;
  if (el.matches(SELECTOR_REVEAL_TRUNG_TAB)) {
    el.dataset.tabRevealed = 'true';
  }
  el.querySelectorAll<HTMLElement>(SELECTOR_REVEAL_TRUNG_TAB).forEach((node) => {
    node.dataset.tabRevealed = 'true';
  });
}

export function layCheDoChuyenDongTab(): CheDoChuyenDongTab {
  if (typeof window === 'undefined') return 'none';
  if (document.documentElement.dataset.uiLevel === '0') return 'none';
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return 'reduced';
  return 'full';
}

function docCssMs(tenBien: string, macDinh: number): number {
  if (typeof window === 'undefined') return macDinh;
  const raw = window.getComputedStyle(document.documentElement).getPropertyValue(tenBien).trim();
  if (!raw) return macDinh;
  const val = Number.parseFloat(raw);
  if (!Number.isFinite(val)) return macDinh;
  return raw.endsWith('ms') ? val : raw.endsWith('s') ? val * 1000 : val;
}

function docCssPx(tenBien: string, macDinh: number): number {
  if (typeof window === 'undefined') return macDinh;
  const raw = window.getComputedStyle(document.documentElement).getPropertyValue(tenBien).trim();
  if (!raw) return macDinh;
  const val = Number.parseFloat(raw);
  return Number.isFinite(val) ? val : macDinh;
}

function docCssEasing(tenBien: string, macDinh: string): string {
  if (typeof window === 'undefined') return macDinh;
  const raw = window.getComputedStyle(document.documentElement).getPropertyValue(tenBien).trim();
  return raw || macDinh;
}

function docTrangThaiSong(el: HTMLElement): { x: number; opacity: number } {
  const cs = window.getComputedStyle(el);
  const parsedOpacity = Number.parseFloat(cs.opacity);
  let x = 0;
  if (cs.transform && cs.transform !== 'none') {
    try {
      const m = new DOMMatrixReadOnly(cs.transform);
      x = Number.isFinite(m.m41) ? m.m41 : 0;
    } catch {
      x = 0;
    }
  }
  return {
    x,
    opacity: Number.isFinite(parsedOpacity) ? Math.max(0, Math.min(1, parsedOpacity)) : 1,
  };
}

export interface TuyChonHieuUngTab {
  offsetPx?: number;
  durationMs?: number;
  opacityDurationMs?: number;
  opacityDelayMs?: number;
  /** Giới hạn chiều cao lớp thoát (px) sau khi hủy hiệu ứng cũ để không kéo giãn thanh cuộn trang */
  clipMaxHeightPx?: number | null;
}

export function huyHieuUngTab(el: HTMLElement | null): void {
  if (!el) return;
  const record = activeTabAnims.get(el);
  if (record) {
    activeTabAnims.delete(el);
    if (record.cleanupTimer !== null) {
      window.clearTimeout(record.cleanupTimer);
    }
    for (const anim of record.animations) {
      try {
        anim.cancel();
      } catch {
        // Ignore already finished / detached animation cancel
      }
    }
  }
  const held = heldExitAnims.get(el);
  if (held) {
    heldExitAnims.delete(el);
    for (const anim of held) {
      try {
        anim.cancel();
      } catch {
        // Ignore detached animation cancel
      }
    }
  }
  if (el.dataset.tabEntering === 'true') {
    danhDauDaDanDungTab(el);
    delete el.dataset.tabEntering;
  }
  el.style.willChange = '';
  el.style.maxHeight = '';
  el.style.overflow = '';
}

function dangChayHieuUng(el: HTMLElement): boolean {
  const record = activeTabAnims.get(el);
  if (!record) return false;
  return record.animations.some((a) => a.playState === 'running' || a.pending);
}

/**
 * Chạy hiệu ứng vào cho panel tab bằng Web Animations API (compositor-only: transform + opacity).
 * - Khi ngắt giữa nhịp (ví dụ A -> B -> A), đọc trực tiếp tọa độ X & opacity đang hiển thị để quay đầu mượt 0 giật.
 * - Tự giải phóng will-change & animation sau khi dừng để không giữ stacking context gây ảnh hưởng position: sticky.
 */
export function chayHieuUngVaoTab(
  el: HTMLElement | null,
  huong: HuongChuyenTab,
  onDone?: () => void,
  options?: TuyChonHieuUngTab,
): void {
  if (!el) return;
  if (huong !== 'initial') {
    danhDauDaDanDungTab(el);
  }
  const cheDo = layCheDoChuyenDongTab();
  if (cheDo === 'none' || huong === 'initial' || typeof el.animate !== 'function') {
    huyHieuUngTab(el);
    onDone?.();
    return;
  }

  const dangNgatGiuaNhip = dangChayHieuUng(el);
  const trangThaiTruoc = dangNgatGiuaNhip ? docTrangThaiSong(el) : null;
  huyHieuUngTab(el);

  const isReduced = cheDo === 'reduced';
  const easeEnter = docCssEasing('--ease-panel', DEFAULT_EASE_ENTER);
  const enterOffset = isReduced
    ? 0
    : (options?.offsetPx ?? docCssPx('--motion-tab-enter-offset', DEFAULT_ENTER_OFFSET));
  const baseDuration = isReduced
    ? docCssMs('--duration-reduced-in', REDUCED_ENTER_DURATION)
    : (options?.durationMs ?? docCssMs('--duration-tab-in', DEFAULT_ENTER_DURATION));
  const baseOpacityDuration = isReduced
    ? baseDuration
    : (options?.opacityDurationMs ??
      docCssMs('--duration-tab-in-opacity', DEFAULT_ENTER_OPACITY_DURATION));
  const baseOpacityDelay = isReduced
    ? REDUCED_ENTER_DELAY
    : (options?.opacityDelayMs ??
      docCssMs('--duration-tab-in-delay', DEFAULT_ENTER_OPACITY_DELAY));

  const startX = trangThaiTruoc
    ? isReduced
      ? 0
      : trangThaiTruoc.x
    : huong === 'forward'
      ? enterOffset
      : -enterOffset;
  const startOpacity = trangThaiTruoc ? trangThaiTruoc.opacity : 0;

  // Khi quay đầu giữa nhịp (startOpacity > 0), rút ngắn thời lượng tương ứng quãng đường còn lại để không bị ì
  const ratio = trangThaiTruoc ? Math.max(0.55, 1 - startOpacity * 0.42) : 1;
  const transformDuration = Math.round(baseDuration * ratio);
  const opacityDuration = Math.round(baseOpacityDuration * ratio);
  const opacityDelay = trangThaiTruoc ? 0 : baseOpacityDelay;

  el.dataset.tabEntering = 'true';
  el.style.willChange = isReduced ? 'opacity' : 'transform, opacity';

  const animations: Animation[] = [];
  if (!isReduced && Math.abs(startX) > 0.2) {
    animations.push(
      el.animate(
        [
          { transform: `translate3d(${startX.toFixed(2)}px, 0, 0)` },
          { transform: 'translate3d(0, 0, 0)' },
        ],
        {
          duration: transformDuration,
          easing: easeEnter,
          fill: 'backwards',
        },
      ),
    );
  }

  animations.push(
    el.animate([{ opacity: startOpacity }, { opacity: 1 }], {
      duration: opacityDuration,
      delay: opacityDelay,
      easing: easeEnter,
      fill: 'backwards',
    }),
  );

  let settled = false;
  const ketThuc = () => {
    if (settled) return;
    settled = true;
    const current = activeTabAnims.get(el);
    if (current === record) {
      activeTabAnims.delete(el);
      if (current.cleanupTimer !== null) {
        window.clearTimeout(current.cleanupTimer);
      }
      for (const anim of current.animations) {
        try {
          anim.cancel();
        } catch {
          // Ignore already cancelled animation
        }
      }
      danhDauDaDanDungTab(el);
      delete el.dataset.tabEntering;
      el.style.willChange = '';
      onDone?.();
    }
  };

  const maxMs = Math.max(transformDuration, opacityDuration + opacityDelay);
  const record: TabAnimRecord = {
    kind: 'in',
    animations,
    cleanupTimer: window.setTimeout(ketThuc, maxMs + 90),
  };
  activeTabAnims.set(el, record);

  void Promise.all(animations.map((a) => a.finished.catch(() => undefined))).then(ketThuc);
}

/**
 * Chạy hiệu ứng thoát dứt khoát (tan hẳn về opacity: 0) bằng Web Animations API.
 * - Khi tab vừa vào dở đã bị chuyển tiếp sang tab khác, đọc tọa độ & opacity hiện tại để lướt ra mượt mà.
 */
export function chayHieuUngThoatTab(
  el: HTMLElement | null,
  huong: HuongChuyenTab,
  onComplete: () => void,
  options?: TuyChonHieuUngTab,
): void {
  if (!el) {
    onComplete();
    return;
  }

  const cheDo = layCheDoChuyenDongTab();
  if (cheDo === 'none' || huong === 'initial' || typeof el.animate !== 'function') {
    huyHieuUngTab(el);
    onComplete();
    return;
  }

  const dangNgatGiuaNhip = dangChayHieuUng(el);
  const trangThaiTruoc = dangNgatGiuaNhip ? docTrangThaiSong(el) : { x: 0, opacity: 1 };
  huyHieuUngTab(el);

  const isReduced = cheDo === 'reduced';
  const easeExit = docCssEasing('--ease-panel-out', DEFAULT_EASE_EXIT);
  const exitOffset = isReduced
    ? 0
    : (options?.offsetPx ?? docCssPx('--motion-tab-exit-offset', DEFAULT_EXIT_OFFSET));
  const baseDuration = isReduced
    ? docCssMs('--duration-reduced', REDUCED_EXIT_DURATION)
    : (options?.durationMs ?? docCssMs('--duration-tab-out', DEFAULT_EXIT_DURATION));

  const startX = isReduced ? 0 : trangThaiTruoc.x;
  const startOpacity = trangThaiTruoc.opacity;
  const endX = isReduced ? 0 : huong === 'forward' ? -exitOffset : exitOffset;

  // Nếu lớp đã mờ đi một phần do ngắt giữa nhịp, rút gọn thời lượng thoát theo tỷ lệ opacity còn lại
  const duration = Math.max(65, Math.round(baseDuration * Math.max(0.45, startOpacity)));

  el.style.willChange = isReduced ? 'opacity' : 'transform, opacity';
  if (
    options?.clipMaxHeightPx &&
    options.clipMaxHeightPx > 0 &&
    el.scrollHeight > options.clipMaxHeightPx + 4
  ) {
    el.style.maxHeight = `${Math.round(options.clipMaxHeightPx)}px`;
    el.style.overflow = 'hidden';
  }

  const keyframes: Keyframe[] = isReduced
    ? [{ opacity: startOpacity }, { opacity: 0 }]
    : [
        { transform: `translate3d(${startX.toFixed(2)}px, 0, 0)`, opacity: startOpacity },
        { transform: `translate3d(${endX.toFixed(2)}px, 0, 0)`, opacity: 0 },
      ];

  const anim = el.animate(keyframes, {
    duration,
    easing: easeExit,
    fill: 'forwards',
  });

  let settled = false;
  const ketThuc = (huyBo: boolean) => {
    if (settled) return;
    settled = true;
    const current = activeTabAnims.get(el);
    if (current === record) {
      activeTabAnims.delete(el);
      if (current.cleanupTimer !== null) {
        window.clearTimeout(current.cleanupTimer);
      }
      el.style.willChange = '';
      if (huyBo) {
        el.style.maxHeight = '';
        el.style.overflow = '';
        try {
          anim.cancel();
        } catch {
          // Ignore already cancelled animation
        }
      } else {
        // Giữ opacity:0 + maxHeight/overflow đến đúng commit tháo DOM / ẩn keepAlive rồi huyHieuUngTab sẽ dọn sạch
        heldExitAnims.set(el, [anim]);
        onComplete();
      }
    }
  };

  const record: TabAnimRecord = {
    kind: 'out',
    animations: [anim],
    cleanupTimer: window.setTimeout(() => ketThuc(false), duration + 100),
  };
  activeTabAnims.set(el, record);

  anim.finished
    .then(() => ketThuc(false))
    .catch(() => ketThuc(true));
}

interface ExitingEntry<T extends string> {
  key: T;
  dir: HuongChuyenTab;
  seq: number;
}

export interface MacTabStageProps<T extends string> {
  /** Khóa tab đang chọn */
  activeKey: T;
  /** Thứ tự các tab để xác định hướng trượt forward / back khớp với thanh chọn */
  order: ReadonlyArray<T>;
  /** Các tab nặng (3D WebGL, sơ đồ giữ state) cần giữ sống sau lần mở đầu thay vì tháo DOM */
  keepAliveKeys?: ReadonlyArray<T>;
  /** Dành cho trang bảng chiếm trọn chiều cao (flex-1 min-h-0 flex-col) */
  fillHeight?: boolean;
  /** Cắt tràn ngang ngay tại khung chứa (chỉ bật trong hộp thoại/thẻ cô lập; trang chính đã có <main overflow-x-clip> để bảng .mac-table-full liền mép) */
  clipHorizontal?: boolean;
  /** Role ARIA tùy chọn cho lớp tab đang hiển thị */
  panelRole?: 'tabpanel';
  /** Class khung bọc ngoài */
  className?: string;
  /** Class cho từng lớp panel */
  panelClassName?: string | ((key: T) => string | undefined);
  /** Hàm render nội dung cho mỗi tab (nhận meta để tắt ref/modal/popover trên lớp đang thoát) */
  renderPanel: (key: T, meta: { isActive: boolean; isExiting: boolean }) => ReactNode;
}

const MAX_CONCURRENT_EXITING = 2;

/**
 * Sân khấu chuyển tab 2 lớp thống nhất toàn hệ thống (chuẩn macOS 27):
 * - Biến mất dứt khoát về opacity: 0 (140ms) → xuất hiện tiếp nhịp (245ms, trễ mờ 28ms), không chồng chữ đục, không khoảng trống rỗng.
 * - Ngắt tức thì giữa nhịp (A → B → C hoặc A → B → A) bằng WAAPI đọc tọa độ/độ mờ sống, 0 nhảy khựng.
 * - Hỗ trợ song song cả tab động lẫn tab keepAlive (WebGL 3D, sơ đồ cây) không phá ngữ cảnh.
 */
export function MacTabStage<T extends string>({
  activeKey,
  order,
  keepAliveKeys,
  fillHeight = false,
  clipHorizontal = false,
  panelRole,
  className,
  panelClassName,
  renderPanel,
}: MacTabStageProps<T>) {
  const [stageState, setStageState] = useState<{
    active: T;
    dir: HuongChuyenTab;
    seq: number;
    exiting: ExitingEntry<T>[];
    visitedKeepAlive: T[];
  }>(() => ({
    active: activeKey,
    dir: 'initial',
    seq: 0,
    exiting: [],
    visitedKeepAlive: keepAliveKeys?.includes(activeKey) ? [activeKey] : [],
  }));

  if (stageState.active !== activeKey) {
    const prevKey = stageState.active;
    const prevIdx = order.indexOf(prevKey);
    const nextIdx = order.indexOf(activeKey);
    const huong: HuongChuyenTab =
      prevIdx !== -1 && nextIdx !== -1 && nextIdx !== prevIdx
        ? nextIdx > prevIdx
          ? 'forward'
          : 'back'
        : 'initial';
    const cheDo = layCheDoChuyenDongTab();
    const shouldAnimate = huong !== 'initial' && cheDo !== 'none';
    const nextSeq = stageState.seq + 1;

    // Giữ tối đa 2 lớp thoát đồng thời khi người dùng bấm cực nhanh; nếu tab mới từng đang thoát thì thu hồi về active
    const nextExiting = shouldAnimate
      ? [
          ...stageState.exiting.filter((e) => e.key !== activeKey && e.key !== prevKey),
          { key: prevKey, dir: huong, seq: nextSeq },
        ].slice(-MAX_CONCURRENT_EXITING)
      : [];

    const nextVisited =
      keepAliveKeys?.includes(activeKey) && !stageState.visitedKeepAlive.includes(activeKey)
        ? [...stageState.visitedKeepAlive, activeKey]
        : stageState.visitedKeepAlive;

    setStageState({
      active: activeKey,
      dir: shouldAnimate ? huong : 'initial',
      seq: nextSeq,
      exiting: nextExiting,
      visitedKeepAlive: nextVisited,
    });
  } else if (
    keepAliveKeys?.includes(activeKey) &&
    !stageState.visitedKeepAlive.includes(activeKey)
  ) {
    setStageState((prev) => ({
      ...prev,
      visitedKeepAlive: [...prev.visitedKeepAlive, activeKey],
    }));
  }

  const stageRef = useRef<HTMLDivElement | null>(null);
  const panelRefs = useRef<Map<T, HTMLDivElement>>(new Map());
  const lastSeqAnimatedRef = useRef<number>(0);

  const xoaLopThoat = useCallback((key: T, seq: number) => {
    setStageState((prev) => {
      if (!prev.exiting.some((e) => e.key === key && e.seq === seq)) return prev;
      return {
        ...prev,
        exiting: prev.exiting.filter((e) => !(e.key === key && e.seq === seq)),
      };
    });
  }, []);

  useLayoutEffect(() => {
    if (stageState.seq === 0 || stageState.seq === lastSeqAnimatedRef.current) return;
    lastSeqAnimatedRef.current = stageState.seq;

    const activeEl = panelRefs.current.get(stageState.active) ?? null;
    if (stageState.dir !== 'initial') {
      chayHieuUngVaoTab(activeEl, stageState.dir);
    } else {
      huyHieuUngTab(activeEl);
    }

    // Chặn lớp thoát dài (VD: tab "Tất cả" 3500px → tab "Tầng 7" 260px) kéo giãn thanh cuộn trang rồi giật tụt
    let maxExitClipH: number | null = null;
    if (!fillHeight && stageRef.current && typeof window !== 'undefined') {
      const stageTop = stageRef.current.getBoundingClientRect().top;
      const visibleBelowStage = Math.max(240, window.innerHeight - Math.max(0, stageTop) - 16);
      maxExitClipH = Math.round(Math.max(activeEl?.offsetHeight ?? 0, visibleBelowStage));
    }

    for (const entry of stageState.exiting) {
      if (entry.seq === stageState.seq) {
        const exitEl = panelRefs.current.get(entry.key) ?? null;
        chayHieuUngThoatTab(
          exitEl,
          entry.dir,
          () => xoaLopThoat(entry.key, entry.seq),
          maxExitClipH !== null ? { clipMaxHeightPx: maxExitClipH } : undefined,
        );
      }
    }
  }, [fillHeight, stageState.active, stageState.dir, stageState.exiting, stageState.seq, xoaLopThoat]);

  // Dọn WAAPI đang giữ opacity:0 trên lớp keep-alive ngay khi React áp dụng hidden trước paint
  useLayoutEffect(() => {
    const activeSet = new Set<T>([
      stageState.active,
      ...stageState.exiting.map((e) => e.key),
    ]);
    for (const [k, el] of panelRefs.current.entries()) {
      if (!activeSet.has(k)) {
        huyHieuUngTab(el);
      }
    }
  }, [stageState.active, stageState.exiting]);

  useEffect(() => {
    const refsMap = panelRefs.current;
    return () => {
      for (const el of refsMap.values()) {
        huyHieuUngTab(el);
      }
    };
  }, []);

  // Danh sách khóa cần giữ trong DOM: giữ thứ tự ổn định (theo order) để React không tháo/gắn lại node khi đổi vai trò active ↔ exiting
  const exitingMap = new Map<T, ExitingEntry<T>>();
  for (const entry of stageState.exiting) {
    exitingMap.set(entry.key, entry);
  }

  const mountedSet = new Set<T>([
    stageState.active,
    ...stageState.exiting.map((e) => e.key),
    ...stageState.visitedKeepAlive,
  ]);

  const orderedKeys: T[] = [];
  for (const k of order) {
    if (mountedSet.has(k)) {
      orderedKeys.push(k);
      mountedSet.delete(k);
    }
  }
  for (const k of mountedSet) {
    orderedKeys.push(k);
  }

  return (
    <div
      ref={stageRef}
      className={cn(
        'relative min-w-0',
        fillHeight && 'flex min-h-0 flex-1 flex-col',
        clipHorizontal && 'overflow-x-clip',
        className,
      )}
    >
      {orderedKeys.map((key) => {
        const isActive = key === stageState.active;
        const exitEntry = !isActive ? exitingMap.get(key) : undefined;
        const isExiting = Boolean(exitEntry);
        const isHiddenKeepAlive = !isActive && !isExiting;
        const extraPanelClass =
          typeof panelClassName === 'function' ? panelClassName(key) : panelClassName;

        return (
          <div
            key={key}
            ref={(node) => {
              if (node) panelRefs.current.set(key, node);
              else panelRefs.current.delete(key);
            }}
            role={isActive ? panelRole : undefined}
            hidden={isHiddenKeepAlive}
            aria-hidden={!isActive ? true : undefined}
            inert={!isActive ? true : undefined}
            data-tab-panel={key}
            data-tab-active={isActive ? 'true' : undefined}
            data-tab-exiting={isExiting ? 'true' : undefined}
            className={cn(
              'min-w-0',
              isActive && cn('relative z-[1]', fillHeight && 'flex min-h-0 flex-1 flex-col'),
              isExiting &&
                cn(
                  'pointer-events-none absolute inset-x-0 top-0 z-0 select-none',
                  fillHeight && 'bottom-0 flex min-h-0 flex-col',
                ),
              extraPanelClass,
            )}
          >
            {renderPanel(key, { isActive, isExiting })}
          </div>
        );
      })}
    </div>
  );
}

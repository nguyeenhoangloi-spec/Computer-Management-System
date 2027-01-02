'use client';

import type { MayTinhListItem } from '@qltsbv/types';
import {
  memo,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type MutableRefObject,
  type ReactNode,
} from 'react';
import { TimKiemMay3DSkeleton } from '@/components/so-do/so-do-skeleton';
import type {
  KhoaTrongMoHinh,
  MucTieuDinhViPhong,
  TangTrongMoHinh,
} from '@/components/so-do/thanh-quan-ly-phai-3d';
import { EmptyStateDoodle } from '@/components/ui/empty-state-doodles';
import { FloatingPopup } from '@/components/ui/surface';
import { boGhiChuNgoac } from '@/lib/format';
import { boDauTimKiem } from '@/lib/nhom-khoa-nhieu-tang';
import { cn } from '@/lib/utils';

export interface KetQuaTimTang3D {
  tang: TangTrongMoHinh;
  nhanNgan: string;
  soMayHienThi: number;
  donViPreview: Array<{
    id: string;
    ten: string;
    soMay: number;
    kp: KhoaTrongMoHinh;
    phongId: string | null;
    tangNguon: number;
  }>;
  tongDonVi: number;
}

export interface KetQuaTimKhoa3D {
  value: string;
  tenHienThi: string;
  tenToaNha: string | null;
  tenTangHienThi: string;
  tomTatTang: string;
  tongMay: number;
  soTangLoc: number;
  mucTieuDinhVi: MucTieuDinhViPhong | null;
}

export interface DuLieuGoiYTim3D {
  tuKhoaTim: string;
  tuKhoaDebounce: string;
  ketQuaTimNhanh: {
    tang: KetQuaTimTang3D[];
    khoa: KetQuaTimKhoa3D[];
  };
  /** Danh sách đi nhanh theo tầng hiển thị tức thì khi người dùng bấm vào ô tìm kiếm trống */
  goiYMacDinh: KetQuaTimTang3D[];
  dangTaiMay: boolean;
  danhSachMay: MayTinhListItem[];
}

export interface GoiYTimKiem3DProps {
  open: boolean;
  listboxId: string;
  duLieu: DuLieuGoiYTim3D;
  tatCaKhoa: ReadonlyArray<KhoaTrongMoHinh>;
  keyDownHandlerRef: MutableRefObject<((e: ReactKeyboardEvent<HTMLInputElement>) => boolean) | null>;
  onActiveOptionIdChange?: (id: string | undefined) => void;
  onChonTang: (thuTuTang: number) => void;
  onChonDonViTrongTang?: (dv: KetQuaTimTang3D['donViPreview'][number]) => void;
  onChonKhoa: (khoa: KetQuaTimKhoa3D) => void;
  onChonMay: (may: MayTinhListItem) => void;
  onChonTuKhoaMau?: (tuKhoa: string) => void;
  onXoaTuKhoa: () => void;
}

type MucKetQuaPhang =
  | { id: string; loai: 'tang'; item: KetQuaTimTang3D }
  | { id: string; loai: 'khoa'; item: KetQuaTimKhoa3D }
  | { id: string; loai: 'may'; item: MayTinhListItem };

type CheDoHienThiGoiY = 'browse' | 'results' | 'loading' | 'hint' | 'empty';

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

function nenGiamChuyenDong(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  return (
    document.documentElement.dataset.uiLevel === '0' ||
    (typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  );
}

function laMucTinhLevel0(): boolean {
  if (typeof document === 'undefined') return false;
  return document.documentElement.dataset.uiLevel === '0';
}

function docTokenCss(name: string, fallback: string): string {
  if (typeof window === 'undefined') return fallback;
  const val = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return val || fallback;
}

function docTokenMs(name: string, fallback: number): number {
  const raw = docTokenCss(name, '');
  if (!raw) return fallback;
  const parsed = Number.parseFloat(raw);
  if (!Number.isFinite(parsed) || parsed < 0) return fallback;
  return raw.endsWith('s') && !raw.endsWith('ms') ? Math.round(parsed * 1000) : Math.round(parsed);
}

/** Tính khoảng cách `top` tương đối so với phần tử cha không bị biến dạng bởi CSS `scale()` khi popover đang mở */
function tinhTopTuongDoi(el: HTMLElement, ancestor: HTMLElement): number {
  let top = 0;
  let cur: HTMLElement | null = el;
  while (cur && cur !== ancestor) {
    top += cur.offsetTop;
    cur = cur.offsetParent as HTMLElement | null;
  }
  return top;
}

function layDanhSachMayHienThi(duLieu: DuLieuGoiYTim3D): MayTinhListItem[] {
  const tuKhoaTrim = duLieu.tuKhoaTim.trim();
  const tuKhoaDebounce = duLieu.tuKhoaDebounce.trim();
  const dangChoDebounce = tuKhoaTrim.length >= 2 && tuKhoaTrim !== tuKhoaDebounce;
  return tuKhoaTrim.length >= 2 && !dangChoDebounce ? duLieu.danhSachMay : [];
}

function xacDinhCheDoHienThi(duLieu: DuLieuGoiYTim3D): CheDoHienThiGoiY {
  const tuKhoaTrim = duLieu.tuKhoaTim.trim();
  if (tuKhoaTrim.length === 0) {
    return duLieu.goiYMacDinh.length > 0 ? 'browse' : 'hint';
  }
  const tuKhoaDebounce = duLieu.tuKhoaDebounce.trim();
  const dangChoDebounce = tuKhoaTrim.length >= 2 && tuKhoaTrim !== tuKhoaDebounce;
  const dangChoApiMay = tuKhoaTrim.length >= 2 && (dangChoDebounce || duLieu.dangTaiMay);
  const mayHienThi = layDanhSachMayHienThi(duLieu);
  const tongKetQua =
    duLieu.ketQuaTimNhanh.tang.length + duLieu.ketQuaTimNhanh.khoa.length + mayHienThi.length;

  if (tongKetQua > 0) return 'results';
  if (dangChoApiMay) return 'loading';
  if (tuKhoaTrim.length < 2) return 'hint';
  return 'empty';
}

/**
 * Tô nhấn tinh tế đoạn văn bản khớp từ khóa tiếng Việt (bỏ dấu & không phân biệt hoa/thường),
 * giữ nguyên trọn vẹn ký tự có dấu gốc để không bao giờ vỡ chữ.
 */
function HighlightKhop({ text, query }: { text: string; query: string }): ReactNode {
  const qNorm = boDauTimKiem(query.trim());
  if (!qNorm || qNorm.length < 1) return text;

  const chars = Array.from(text);
  const normChars = chars.map((ch) => boDauTimKiem(ch));
  const fullNorm = normChars.join('');

  const origIdxByNormPos: number[] = [];
  for (let i = 0; i < normChars.length; i += 1) {
    const seg = normChars[i]!;
    for (let k = 0; k < seg.length; k += 1) {
      origIdxByNormPos.push(i);
    }
  }

  const startNorm = fullNorm.indexOf(qNorm);
  if (startNorm < 0) return text;

  const endNorm = startNorm + qNorm.length - 1;
  const startChar = origIdxByNormPos[startNorm];
  const endChar = origIdxByNormPos[endNorm];
  if (startChar === undefined || endChar === undefined) return text;

  const before = chars.slice(0, startChar).join('');
  const match = chars.slice(startChar, endChar + 1).join('');
  const after = chars.slice(endChar + 1).join('');

  return (
    <>
      {before}
      <mark className="bg-transparent font-semibold text-[var(--primary)]">{match}</mark>
      {after}
    </>
  );
}

/**
 * Bảng gợi ý tìm kiếm định vị trên Mô hình 3D:
 * - Tối giản tuyệt đối: mỗi dòng chỉ hiển thị đúng tên đối tượng (1 dòng 36px đồng nhất, không thông tin thừa).
 * - Mở ngay khi bấm vào ô tìm kiếm (danh sách tầng) lẫn khi nhập từ khóa.
 * - Bung/thu êm theo token `.mac-search-panel-popover`, crossfade GPU mượt giữa các chế độ và thanh chọn trượt GPU.
 */
export const GoiYTimKiem3D = memo(function GoiYTimKiem3D({
  open,
  listboxId,
  duLieu,
  keyDownHandlerRef,
  onActiveOptionIdChange,
  onChonTang,
  onChonKhoa,
  onChonMay,
  onXoaTuKhoa,
}: GoiYTimKiem3DProps) {
  const tuKhoaTrim = duLieu.tuKhoaTim.trim();

  const danhSachMayHienThi = useMemo(() => layDanhSachMayHienThi(duLieu), [duLieu]);
  const cheDoHienThi = useMemo(() => xacDinhCheDoHienThi(duLieu), [duLieu]);

  const mucPhang = useMemo<MucKetQuaPhang[]>(() => {
    const out: MucKetQuaPhang[] = [];
    if (cheDoHienThi === 'browse') {
      for (const item of duLieu.goiYMacDinh) {
        out.push({ id: `${listboxId}-browse-tang-${item.tang.id}`, loai: 'tang', item });
      }
      return out;
    }
    for (const item of duLieu.ketQuaTimNhanh.tang) {
      out.push({ id: `${listboxId}-tang-${item.tang.id}`, loai: 'tang', item });
    }
    for (const item of duLieu.ketQuaTimNhanh.khoa) {
      out.push({ id: `${listboxId}-khoa-${item.value}`, loai: 'khoa', item });
    }
    for (const item of danhSachMayHienThi) {
      out.push({ id: `${listboxId}-may-${item.id}`, loai: 'may', item });
    }
    return out;
  }, [
    cheDoHienThi,
    danhSachMayHienThi,
    duLieu.goiYMacDinh,
    duLieu.ketQuaTimNhanh.khoa,
    duLieu.ketQuaTimNhanh.tang,
    listboxId,
  ]);

  // Khởi tạo -1 ở chế độ mở nhanh (browse) giống MacSelect để không tô sẵn nền xám khi chưa di chuột/phím;
  // khi có từ khóa tìm kiếm thì chọn sẵn dòng 0 để nhấn Enter đi ngay.
  const [activeIdx, setActiveIdx] = useState(() => (tuKhoaTrim.length > 0 ? 0 : -1));
  const [prevQuery, setPrevQuery] = useState(tuKhoaTrim);
  const [prevOpen, setPrevOpen] = useState(open);

  const [viewSnap, setViewSnap] = useState<{
    mode: CheDoHienThiGoiY;
    lastData: DuLieuGoiYTim3D;
    lastActiveIdx: number;
    exiting: {
      mode: CheDoHienThiGoiY;
      data: DuLieuGoiYTim3D;
      activeIdx: number;
      seq: number;
    } | null;
    seq: number;
  }>({
    mode: cheDoHienThi,
    lastData: duLieu,
    lastActiveIdx: tuKhoaTrim.length > 0 ? 0 : -1,
    exiting: null,
    seq: 0,
  });

  if (tuKhoaTrim !== prevQuery) {
    setPrevQuery(tuKhoaTrim);
    setActiveIdx(tuKhoaTrim.length > 0 ? 0 : -1);
  }
  if (open !== prevOpen) {
    setPrevOpen(open);
    if (open) {
      setActiveIdx(tuKhoaTrim.length > 0 ? 0 : -1);
      if (viewSnap.exiting !== null) {
        setViewSnap((prev) => (prev.exiting !== null ? { ...prev, exiting: null } : prev));
      }
    }
  }

  const safeActiveIdx =
    activeIdx < 0 || mucPhang.length === 0 ? -1 : Math.min(activeIdx, mucPhang.length - 1);

  if (cheDoHienThi !== viewSnap.mode) {
    if (open) {
      const nextSeq = viewSnap.seq + 1;
      setViewSnap({
        mode: cheDoHienThi,
        lastData: duLieu,
        lastActiveIdx: cheDoHienThi === 'results' ? 0 : -1,
        exiting: {
          mode: viewSnap.mode,
          data: viewSnap.lastData,
          activeIdx: viewSnap.lastActiveIdx,
          seq: nextSeq,
        },
        seq: nextSeq,
      });
    } else {
      setViewSnap({
        mode: cheDoHienThi,
        lastData: duLieu,
        lastActiveIdx: safeActiveIdx,
        exiting: null,
        seq: viewSnap.seq,
      });
    }
  } else if (duLieu !== viewSnap.lastData || safeActiveIdx !== viewSnap.lastActiveIdx) {
    setViewSnap((prev) =>
      prev.lastData === duLieu && prev.lastActiveIdx === safeActiveIdx
        ? prev
        : { ...prev, lastData: duLieu, lastActiveIdx: safeActiveIdx },
    );
  }

  const safeActiveIdxRef = useRef(safeActiveIdx);
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const activeLayerRef = useRef<HTMLDivElement | null>(null);
  const exitLayerRef = useRef<HTMLDivElement | null>(null);
  const exitInnerRef = useRef<HTMLDivElement | null>(null);
  const listContainerRef = useRef<HTMLDivElement | null>(null);
  const highlightPillRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<Map<string, HTMLButtonElement | null>>(new Map());

  const lastScrollTopRef = useRef(0);
  const lastSeqAnimatedRef = useRef(0);
  const activeSwapAnimsRef = useRef<Animation[]>([]);
  const exitSwapAnimsRef = useRef<Animation[]>([]);
  const exitTimerRef = useRef<number | null>(null);

  const pillVisibleRef = useRef(false);
  const prevPillModeRef = useRef<CheDoHienThiGoiY>(cheDoHienThi);
  const prevPillQueryRef = useRef(tuKhoaTrim);

  const activeOptionId = safeActiveIdx >= 0 ? mucPhang[safeActiveIdx]?.id : undefined;

  useEffect(() => {
    safeActiveIdxRef.current = safeActiveIdx;
    onActiveOptionIdChange?.(open ? activeOptionId : undefined);
  }, [activeOptionId, onActiveOptionIdChange, open, safeActiveIdx]);

  // Đặt lại cuộn về đầu khi mở lại bảng gợi ý
  useIsomorphicLayoutEffect(() => {
    if (!open) return;
    const scroller = scrollerRef.current;
    if (scroller) {
      scroller.scrollTop = 0;
      lastScrollTopRef.current = 0;
    }
  }, [open]);

  // Dọn WAAPI & timer khi unmount
  useEffect(() => {
    return () => {
      if (exitTimerRef.current !== null) {
        window.clearTimeout(exitTimerRef.current);
        exitTimerRef.current = null;
      }
      for (const a of activeSwapAnimsRef.current) {
        try {
          a.cancel();
        } catch {
          // Bỏ qua
        }
      }
      for (const a of exitSwapAnimsRef.current) {
        try {
          a.cancel();
        } catch {
          // Bỏ qua
        }
      }
    };
  }, []);

  // Crossfade quang học GPU mượt 1 nhịp khi đổi trạng thái nội dung bên trong khung cố định
  useIsomorphicLayoutEffect(() => {
    if (viewSnap.seq === 0 || viewSnap.seq === lastSeqAnimatedRef.current) return;
    lastSeqAnimatedRef.current = viewSnap.seq;

    if (exitTimerRef.current !== null) {
      window.clearTimeout(exitTimerRef.current);
      exitTimerRef.current = null;
    }
    for (const a of activeSwapAnimsRef.current) {
      try {
        a.cancel();
      } catch {
        // Bỏ qua
      }
    }
    for (const a of exitSwapAnimsRef.current) {
      try {
        a.cancel();
      } catch {
        // Bỏ qua
      }
    }
    activeSwapAnimsRef.current = [];
    exitSwapAnimsRef.current = [];

    const scroller = scrollerRef.current;
    const activeEl = activeLayerRef.current;
    const exitEl = exitLayerRef.current;
    const exitInnerEl = exitInnerRef.current;
    const currentSeq = viewSnap.seq;

    const prevScrollTop = lastScrollTopRef.current;
    if (scroller) {
      scroller.scrollTop = 0;
      lastScrollTopRef.current = 0;
    }
    if (exitInnerEl && prevScrollTop > 0) {
      exitInnerEl.style.transform = `translate3d(0, ${-prevScrollTop}px, 0)`;
    }

    const clearExit = () => {
      setViewSnap((prev) =>
        prev.exiting && prev.exiting.seq === currentSeq ? { ...prev, exiting: null } : prev,
      );
    };

    if (laMucTinhLevel0() || !activeEl || typeof activeEl.animate !== 'function') {
      clearExit();
      return;
    }

    const giamChuyenDong = nenGiamChuyenDong();
    const easeViewPush = docTokenCss('--ease-view-push', 'cubic-bezier(0.32, 0.72, 0, 1)');
    const easeSoftFade = docTokenCss('--ease-soft-fade', 'cubic-bezier(0.33, 1, 0.68, 1)');
    const enterMs = giamChuyenDong
      ? docTokenMs('--duration-reduced-in', 140)
      : docTokenMs('--duration-reveal', 210);
    const exitMs = giamChuyenDong ? docTokenMs('--duration-reduced', 110) : 110;

    if (exitEl && typeof exitEl.animate === 'function') {
      const exitFrames: Keyframe[] = giamChuyenDong
        ? [{ opacity: 1 }, { opacity: 0 }]
        : [
            { opacity: 1, transform: 'translate3d(0, 0, 0)', filter: 'blur(0px)' },
            { opacity: 0, transform: 'translate3d(0, -3px, 0)', filter: 'blur(1.5px)' },
          ];
      const outAnim = exitEl.animate(exitFrames, {
        duration: exitMs,
        easing: easeSoftFade,
        fill: 'forwards',
      });
      exitSwapAnimsRef.current = [outAnim];
      let done = false;
      const finishExit = () => {
        if (done) return;
        done = true;
        if (exitTimerRef.current !== null) {
          window.clearTimeout(exitTimerRef.current);
          exitTimerRef.current = null;
        }
        clearExit();
      };
      exitTimerRef.current = window.setTimeout(finishExit, exitMs + 50);
      void outAnim.finished.catch(() => undefined).then(finishExit);
    } else {
      clearExit();
    }

    const enterFrames: Keyframe[] = giamChuyenDong
      ? [{ opacity: 0 }, { opacity: 1 }]
      : [
          { opacity: 0, transform: 'translate3d(0, 5px, 0)', filter: 'blur(1.5px)' },
          { opacity: 1, transform: 'translate3d(0, 0, 0)', filter: 'blur(0px)' },
        ];
    const inAnim = activeEl.animate(enterFrames, {
      duration: enterMs,
      easing: giamChuyenDong ? easeSoftFade : easeViewPush,
    });
    activeSwapAnimsRef.current = [inAnim];
  }, [viewSnap.seq]);

  // Thanh chọn dòng trượt GPU êm theo hover và phím ↑/↓ (bám gọn 110ms, 0px lệch nhờ tách hẳn wrapper ngoài khỏi space-y)
  useIsomorphicLayoutEffect(() => {
    const pill = highlightPillRef.current;
    const listEl = listContainerRef.current;
    const hasList = cheDoHienThi === 'browse' || cheDoHienThi === 'results';

    if (!open || !hasList || !pill || !listEl || !activeOptionId) {
      if (pill) {
        pill.style.transition = nenGiamChuyenDong()
          ? 'none'
          : 'opacity var(--duration-press) var(--ease-out)';
        pill.style.opacity = '0';
      }
      pillVisibleRef.current = false;
      prevPillModeRef.current = cheDoHienThi;
      prevPillQueryRef.current = tuKhoaTrim;
      return;
    }

    const activeEl = itemRefs.current.get(activeOptionId);
    if (!activeEl) {
      pill.style.transition = 'none';
      pill.style.opacity = '0';
      pillVisibleRef.current = false;
      return;
    }

    const top = tinhTopTuongDoi(activeEl, listEl);
    const height = activeEl.offsetHeight;
    const nenSnap =
      nenGiamChuyenDong() ||
      !pillVisibleRef.current ||
      prevPillModeRef.current !== cheDoHienThi ||
      prevPillQueryRef.current !== tuKhoaTrim;

    pill.style.transition = nenSnap
      ? 'opacity var(--duration-press) var(--ease-out)'
      : 'transform var(--duration-press) var(--ease-out), opacity var(--duration-press) var(--ease-out)';
    pill.style.height = `${height}px`;
    pill.style.transform = `translate3d(0, ${top}px, 0)`;
    pill.style.opacity = '1';

    pillVisibleRef.current = true;
    prevPillModeRef.current = cheDoHienThi;
    prevPillQueryRef.current = tuKhoaTrim;
  }, [open, cheDoHienThi, activeOptionId, tuKhoaTrim, mucPhang.length]);

  // Cuộn nhẹ nhàng dòng đang chọn vào khung nhìn khi di chuyển bằng bàn phím
  useEffect(() => {
    if (!open || safeActiveIdx < 0 || !activeOptionId) return;
    const list = scrollerRef.current;
    const el = itemRefs.current.get(activeOptionId);
    if (!list || !el) return;
    const listRect = list.getBoundingClientRect();
    const elRect = el.getBoundingClientRect();
    const pad = 6;
    if (elRect.top < listRect.top + pad) {
      list.scrollTop -= listRect.top + pad - elRect.top;
    } else if (elRect.bottom > listRect.bottom - pad) {
      list.scrollTop += elRect.bottom - (listRect.bottom - pad);
    }
  }, [activeOptionId, open, safeActiveIdx]);

  // Điều hướng bàn phím đầy đủ cho thanh tìm kiếm 3D
  useEffect(() => {
    keyDownHandlerRef.current = (e: ReactKeyboardEvent<HTMLInputElement>) => {
      if (!open) return false;
      if (e.key === 'ArrowDown') {
        if (mucPhang.length === 0) return false;
        e.preventDefault();
        const cur = safeActiveIdxRef.current;
        const next = cur < 0 ? 0 : (cur + 1) % mucPhang.length;
        safeActiveIdxRef.current = next;
        setActiveIdx(next);
        return true;
      }
      if (e.key === 'ArrowUp') {
        if (mucPhang.length === 0) return false;
        e.preventDefault();
        const cur = safeActiveIdxRef.current;
        const next = cur < 0 ? mucPhang.length - 1 : (cur - 1 + mucPhang.length) % mucPhang.length;
        safeActiveIdxRef.current = next;
        setActiveIdx(next);
        return true;
      }
      if (e.key === 'Enter' && mucPhang.length > 0) {
        const targetIdx = safeActiveIdxRef.current >= 0 ? safeActiveIdxRef.current : 0;
        const target = mucPhang[targetIdx];
        if (!target) return false;
        e.preventDefault();
        if (target.loai === 'tang') onChonTang(target.item.tang.thuTu);
        else if (target.loai === 'khoa') onChonKhoa(target.item);
        else onChonMay(target.item);
        return true;
      }
      return false;
    };
    return () => {
      keyDownHandlerRef.current = null;
    };
  }, [keyDownHandlerRef, mucPhang, onChonKhoa, onChonMay, onChonTang, open]);

  const indexMap = useMemo(() => {
    const map = new Map<string, number>();
    mucPhang.forEach((m, i) => map.set(m.id, i));
    return map;
  }, [mucPhang]);

  const rowClassName = (isExiting: boolean, isActive: boolean) =>
    cn(
      'relative z-[1] flex min-h-[var(--control-h-touch)] md:min-h-[var(--control-h-item)] w-full items-center rounded-[var(--radius-item)] px-3 py-2 text-left text-[length:var(--text-body)] font-medium leading-snug text-[var(--text-primary)] transition-transform duration-[var(--duration-press)] ease-[var(--ease-out)] active:scale-[0.988] motion-reduce:active:scale-100 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)]',
      isExiting && isActive ? 'bg-[var(--bg-subtle)]' : 'bg-transparent',
    );

  const renderNoiDungCheDo = (
    mode: CheDoHienThiGoiY,
    data: DuLieuGoiYTim3D,
    isExiting: boolean,
    exitingActiveIdx: number,
  ): ReactNode => {
    const queryTrim = data.tuKhoaTim.trim();
    const mayList = layDanhSachMayHienThi(data);

    if (mode === 'browse') {
      return (
        <div
          ref={isExiting ? undefined : listContainerRef}
          onMouseLeave={isExiting ? undefined : () => setActiveIdx(-1)}
          className="relative"
        >
          {!isExiting ? (
            <div
              ref={highlightPillRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 z-0 rounded-[var(--radius-item)] bg-[var(--bg-subtle)] opacity-0"
            />
          ) : null}
          <div className="space-y-0.5">
            {data.goiYMacDinh.map((item, idx) => {
              const optId = `${listboxId}-browse-tang-${item.tang.id}`;
              const flatIdx = isExiting ? idx : (indexMap.get(optId) ?? -1);
              const isActive = isExiting ? idx === exitingActiveIdx : flatIdx === safeActiveIdx;
              return (
                <button
                  key={item.tang.id}
                  ref={
                    isExiting
                      ? undefined
                      : (el) => {
                          itemRefs.current.set(optId, el);
                        }
                  }
                  id={isExiting ? undefined : optId}
                  type="button"
                  role={isExiting ? undefined : 'option'}
                  aria-selected={isExiting ? undefined : isActive}
                  tabIndex={isExiting ? -1 : undefined}
                  onMouseDown={(e) => e.preventDefault()}
                  onPointerMove={
                    isExiting
                      ? undefined
                      : (e) => {
                          if (e.pointerType === 'mouse' && flatIdx >= 0 && activeIdx !== flatIdx) {
                            setActiveIdx(flatIdx);
                          }
                        }
                  }
                  onClick={isExiting ? undefined : () => onChonTang(item.tang.thuTu)}
                  className={rowClassName(isExiting, isActive)}
                >
                  <span className="min-w-0 flex-1 truncate">{item.tang.tenTang}</span>
                </button>
              );
            })}
          </div>
        </div>
      );
    }

    if (mode === 'results') {
      const coTang = data.ketQuaTimNhanh.tang.length > 0;
      const coKhoa = data.ketQuaTimNhanh.khoa.length > 0;
      const coMay = mayList.length > 0;
      let exitCursor = 0;

      return (
        <div ref={isExiting ? undefined : listContainerRef} className="relative">
          {!isExiting ? (
            <div
              ref={highlightPillRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 z-0 rounded-[var(--radius-item)] bg-[var(--bg-subtle)] opacity-0"
            />
          ) : null}

          <div className="space-y-0.5">
            {coTang ? (
              <div className="space-y-0.5">
                {data.ketQuaTimNhanh.tang.map((item) => {
                  const optId = `${listboxId}-tang-${item.tang.id}`;
                  const flatIdx = isExiting ? exitCursor++ : (indexMap.get(optId) ?? -1);
                  const isActive = isExiting ? flatIdx === exitingActiveIdx : flatIdx === safeActiveIdx;
                  return (
                    <button
                      key={item.tang.id}
                      ref={
                        isExiting
                          ? undefined
                          : (el) => {
                              itemRefs.current.set(optId, el);
                            }
                      }
                      id={isExiting ? undefined : optId}
                      type="button"
                      role={isExiting ? undefined : 'option'}
                      aria-selected={isExiting ? undefined : isActive}
                      tabIndex={isExiting ? -1 : undefined}
                      onMouseDown={(e) => e.preventDefault()}
                      onPointerMove={
                        isExiting
                          ? undefined
                          : (e) => {
                              if (e.pointerType === 'mouse' && flatIdx >= 0 && activeIdx !== flatIdx) {
                                setActiveIdx(flatIdx);
                              }
                            }
                      }
                      onClick={isExiting ? undefined : () => onChonTang(item.tang.thuTu)}
                      className={rowClassName(isExiting, isActive)}
                    >
                      <span className="min-w-0 flex-1 truncate">
                        <HighlightKhop text={item.tang.tenTang} query={queryTrim} />
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : null}

            {coKhoa ? (
              <div className="space-y-0.5">
                <div
                  role="presentation"
                  className={cn(
                    'px-3 pb-1 text-[length:var(--text-caption)] font-semibold tracking-tight text-[var(--text-primary)] opacity-75 select-none',
                    coTang ? 'mt-2 pt-1.5' : 'pt-1',
                  )}
                >
                  Khoa phòng
                </div>
                {data.ketQuaTimNhanh.khoa.map((k) => {
                  const optId = `${listboxId}-khoa-${k.value}`;
                  const flatIdx = isExiting ? exitCursor++ : (indexMap.get(optId) ?? -1);
                  const isActive = isExiting ? flatIdx === exitingActiveIdx : flatIdx === safeActiveIdx;
                  return (
                    <button
                      key={k.value}
                      ref={
                        isExiting
                          ? undefined
                          : (el) => {
                              itemRefs.current.set(optId, el);
                            }
                      }
                      id={isExiting ? undefined : optId}
                      type="button"
                      role={isExiting ? undefined : 'option'}
                      aria-selected={isExiting ? undefined : isActive}
                      tabIndex={isExiting ? -1 : undefined}
                      title={k.tenHienThi}
                      onMouseDown={(e) => e.preventDefault()}
                      onPointerMove={
                        isExiting
                          ? undefined
                          : (e) => {
                              if (e.pointerType === 'mouse' && flatIdx >= 0 && activeIdx !== flatIdx) {
                                setActiveIdx(flatIdx);
                              }
                            }
                      }
                      onClick={isExiting ? undefined : () => onChonKhoa(k)}
                      className={rowClassName(isExiting, isActive)}
                    >
                      <span className="min-w-0 flex-1 truncate">
                        <HighlightKhop text={k.tenHienThi} query={queryTrim} />
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : null}

            {coMay ? (
              <div className={cn('space-y-0.5', !isExiting && 'mac-search-group-reveal')}>
                <div
                  role="presentation"
                  className={cn(
                    'px-3 pb-1 text-[length:var(--text-caption)] font-semibold tracking-tight text-[var(--text-primary)] opacity-75 select-none',
                    coTang || coKhoa ? 'mt-2 pt-1.5' : 'pt-1',
                  )}
                >
                  Máy tính
                </div>
                {mayList.map((may) => {
                  const optId = `${listboxId}-may-${may.id}`;
                  const flatIdx = isExiting ? exitCursor++ : (indexMap.get(optId) ?? -1);
                  const isActive = isExiting ? flatIdx === exitingActiveIdx : flatIdx === safeActiveIdx;
                  const tenMayHienThi = boGhiChuNgoac(may.tenMay);
                  return (
                    <button
                      key={may.id}
                      ref={
                        isExiting
                          ? undefined
                          : (el) => {
                              itemRefs.current.set(optId, el);
                            }
                      }
                      id={isExiting ? undefined : optId}
                      type="button"
                      role={isExiting ? undefined : 'option'}
                      aria-selected={isExiting ? undefined : isActive}
                      tabIndex={isExiting ? -1 : undefined}
                      title={tenMayHienThi}
                      onMouseDown={(e) => e.preventDefault()}
                      onPointerMove={
                        isExiting
                          ? undefined
                          : (e) => {
                              if (e.pointerType === 'mouse' && flatIdx >= 0 && activeIdx !== flatIdx) {
                                setActiveIdx(flatIdx);
                              }
                            }
                      }
                      onClick={isExiting ? undefined : () => onChonMay(may)}
                      className={rowClassName(isExiting, isActive)}
                    >
                      <span className="min-w-0 flex-1 truncate">
                        <HighlightKhop text={tenMayHienThi} query={queryTrim} />
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : null}
          </div>
        </div>
      );
    }

    if (mode === 'loading') {
      return <TimKiemMay3DSkeleton />;
    }

    if (mode === 'hint') {
      return (
        <div className="flex flex-1 flex-col items-center justify-center px-5 text-center">
          <EmptyStateDoodle
            loai="trang-thai/tim-kiem"
            className="mb-2 w-[104px] sm:w-[110px]"
          />
          <p className="text-[length:var(--text-body)] font-semibold text-[var(--text-primary)]">
            Nhập thêm để tìm kiếm
          </p>
        </div>
      );
    }

    return (
      <div
        role={isExiting ? undefined : 'status'}
        aria-live={isExiting ? undefined : 'polite'}
        className="flex flex-1 flex-col items-center justify-center px-5 text-center"
      >
        <EmptyStateDoodle
          loai="bo-loc/tim-kiem"
          className="mb-2 w-[104px] sm:w-[110px]"
        />
        <p className="max-w-full break-words text-[length:var(--text-body)] font-semibold leading-snug text-[var(--text-primary)]">
          Không tìm thấy &ldquo;{queryTrim}&rdquo;
        </p>
        <button
          type="button"
          tabIndex={isExiting ? -1 : undefined}
          onMouseDown={(e) => e.preventDefault()}
          onClick={isExiting ? undefined : onXoaTuKhoa}
          className="mt-3 inline-flex h-8 items-center rounded-full bg-[var(--bg-subtle)] px-3.5 text-[length:var(--text-caption)] font-semibold text-[var(--text-primary)] transition-[background-color,transform] duration-[var(--duration-fast)] active:scale-[0.97] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle-hover)] cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--primary)]"
        >
          Xóa từ khóa
        </button>
      </div>
    );
  };

  return (
    <FloatingPopup
      open={open}
      animated
      variant="search"
      side="bottom"
      align="start"
      data-bv3d-search-panel="true"
      onMouseDown={(e) => e.preventDefault()}
      className={cn(
        'relative flex w-full flex-col overflow-hidden p-0',
        open ? 'pointer-events-auto' : 'pointer-events-none',
      )}
    >
      {/* Vùng nội dung khóa chiều cao cố định khớp tròn 7 dòng desktop / 6 dòng mobile, padding p-2 đồng tâm --radius-popover (22px = 14px + 8px) */}
      <div className="relative h-[min(290px,46dvh)] md:h-[294px] overflow-hidden">
        {viewSnap.exiting && viewSnap.exiting.mode !== cheDoHienThi ? (
          <div
            key={`exit-${viewSnap.exiting.mode}-${viewSnap.exiting.seq}`}
            ref={exitLayerRef}
            aria-hidden="true"
            inert
            className="pointer-events-none absolute inset-0 z-0 overflow-hidden p-2 select-none"
          >
            <div ref={exitInnerRef} className="flex min-h-full flex-col">
              {renderNoiDungCheDo(
                viewSnap.exiting.mode,
                viewSnap.exiting.data,
                true,
                viewSnap.exiting.activeIdx,
              )}
            </div>
          </div>
        ) : null}

        <div
          ref={scrollerRef}
          id={listboxId}
          role="listbox"
          aria-label="Kết quả tìm kiếm mô hình 3D"
          onScroll={(e) => {
            lastScrollTopRef.current = e.currentTarget.scrollTop;
          }}
          className="mac-scroll-clean relative z-[1] h-full overflow-y-auto overscroll-contain p-2"
        >
          <div
            key={`active-${cheDoHienThi}`}
            ref={activeLayerRef}
            className="flex min-h-full flex-col"
          >
            {renderNoiDungCheDo(cheDoHienThi, duLieu, false, safeActiveIdx)}
          </div>
        </div>
      </div>
    </FloatingPopup>
  );
});

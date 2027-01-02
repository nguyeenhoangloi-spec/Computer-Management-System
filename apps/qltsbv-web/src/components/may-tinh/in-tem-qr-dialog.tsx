'use client';

import type { MayTinhListItem } from '@qltsbv/types';
import QRCode from 'qrcode';
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Printer } from '@/components/icons/qltsbv-icons';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogScrollEdge,
  DialogTitle,
  useDialogValue,
} from '@/components/ui/dialog';
import { FormActions, FormSection } from '@/components/ui/form-section';
import { MacSegmentedControl } from '@/components/ui/segmented-control';
import { boGhiChuNgoac, dinhDangSo } from '@/lib/format';
import { cn } from '@/lib/utils';

type KichThuocTemQr = 'nho' | 'vua' | 'lon';

interface SvgQrData {
  readonly viewBoxSize: number;
  readonly pathData: string;
}

interface RectBox {
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
}

interface SnapshotCoDanQr {
  readonly dlgVisualTop: number;
  readonly dlgVisualBottom: number;
  readonly dlgVisualH: number;
  readonly headerTop: number | null;
  readonly footerBottom: number | null;
  readonly scrollerTop: number | null;
  readonly previewH: number | null;
  readonly cards: Map<
    string,
    {
      readonly bgRect: RectBox;
      readonly qrRect: RectBox | null;
      readonly textPos: { readonly left: number; readonly top: number } | null;
    }
  >;
}

const CAU_HINH_TEM_QR: Record<
  KichThuocTemQr,
  {
    qrDisplayPx: number;
    moTaKhoIn: string;
    imgClass: string;
    gridClass: string;
    singleCardMaxWClass: string;
    cardClass: string;
    unitClass: string;
    codeClass: string;
    nameClass: string;
    deptClass: string;
  }
> = {
  nho: {
    qrDisplayPx: 60,
    moTaKhoIn: '3 tem / hàng · Khổ A4',
    imgClass: 'h-[56px] w-[56px] sm:h-[60px] sm:w-[60px]',
    gridClass: 'grid-cols-1 gap-2.5 sm:grid-cols-2',
    singleCardMaxWClass: 'max-w-[280px]',
    cardClass: 'gap-2.5 p-3',
    unitClass: 'text-[length:var(--text-micro)] tracking-[0.015em] leading-tight opacity-65 line-clamp-2',
    codeClass: 'text-[length:var(--text-caption)] font-semibold leading-snug',
    nameClass: 'text-[length:var(--text-caption-sm)] font-medium leading-snug line-clamp-2',
    deptClass: 'text-[length:var(--text-micro)] leading-snug opacity-75 line-clamp-2',
  },
  vua: {
    qrDisplayPx: 84,
    moTaKhoIn: '2 tem / hàng · Khổ A4',
    imgClass: 'h-[76px] w-[76px] sm:h-[84px] sm:w-[84px]',
    gridClass: 'grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-3',
    singleCardMaxWClass: 'max-w-[364px]',
    cardClass: 'gap-3 p-3.5',
    unitClass: 'text-[length:var(--text-micro)] tracking-[0.015em] leading-tight opacity-65 line-clamp-2',
    codeClass: 'text-[length:var(--text-body)] font-semibold leading-snug',
    nameClass: 'text-[length:var(--text-caption)] font-medium leading-snug line-clamp-2',
    deptClass: 'text-[length:var(--text-caption-sm)] leading-snug opacity-75 line-clamp-2',
  },
  lon: {
    qrDisplayPx: 112,
    moTaKhoIn: '2 tem / hàng · Khổ A4',
    imgClass: 'h-[92px] w-[92px] sm:h-[112px] sm:w-[112px]',
    gridClass: 'grid-cols-1 gap-3',
    singleCardMaxWClass: 'max-w-[456px]',
    cardClass: 'gap-3.5 p-4',
    unitClass: 'text-[length:var(--text-micro)] tracking-[0.03em] leading-snug opacity-65 line-clamp-2',
    codeClass: 'text-[length:var(--text-subheading)] font-semibold leading-snug',
    nameClass: 'text-[length:var(--text-body)] font-medium leading-snug line-clamp-2',
    deptClass: 'text-[length:var(--text-caption)] leading-snug opacity-75 line-clamp-2',
  },
};

const qrSvgCache = new Map<string, SvgQrData>();

function taoSvgQrDongBo(maTaiSan: string): SvgQrData {
  const cached = qrSvgCache.get(maTaiSan);
  if (cached) return cached;

  // QR Code chỉ chứa mã tài sản định danh — không chứa mật khẩu, IP nội bộ hay dữ liệu nhạy cảm
  const qr = QRCode.create(`QLHT-IT:${maTaiSan}`, { errorCorrectionLevel: 'M' });
  const size = qr.modules.size;
  const data = qr.modules.data;
  const margin = 1;
  const parts: string[] = [];

  for (let row = 0; row < size; row += 1) {
    let col = 0;
    while (col < size) {
      if (data[row * size + col]) {
        const startCol = col;
        while (col < size && data[row * size + col]) col += 1;
        const run = col - startCol;
        parts.push(`M${startCol + margin} ${row + margin}h${run}v1h-${run}z`);
      } else {
        col += 1;
      }
    }
  }

  const res: SvgQrData = { viewBoxSize: size + margin * 2, pathData: parts.join('') };
  if (qrSvgCache.size > 400) qrSvgCache.clear();
  qrSvgCache.set(maTaiSan, res);
  return res;
}

function docTokenCss(name: string, fallback: string): string {
  if (typeof window === 'undefined') return fallback;
  const val = window.getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return val || fallback;
}

function docTokenMs(name: string, fallback: number): number {
  const raw = docTokenCss(name, '');
  if (!raw) return fallback;
  const parsed = Number.parseFloat(raw);
  if (!Number.isFinite(parsed) || parsed <= 0) return fallback;
  return raw.endsWith('s') && !raw.endsWith('ms') ? parsed * 1000 : parsed;
}

function nenGiamChuyenDong(): boolean {
  if (typeof window === 'undefined') return true;
  if (document.documentElement.getAttribute('data-ui-level') === '0') return true;
  return Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
}

function docClipInsetDocPx(el: HTMLElement): { top: number; bottom: number } {
  const clip = window.getComputedStyle(el).clipPath;
  if (!clip || clip === 'none') return { top: 0, bottom: 0 };
  const inner = clip.match(/inset\(([^)]+)\)/);
  if (!inner?.[1]) return { top: 0, bottom: 0 };
  const beforeRound = inner[1].split(/\bround\b/i)[0]?.trim() ?? '';
  const tokens = beforeRound.split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return { top: 0, bottom: 0 };
  const top = Number.parseFloat(tokens[0] ?? '0');
  const bottom = Number.parseFloat(tokens[tokens.length >= 3 ? 2 : 0] ?? '0');
  return {
    top: Number.isFinite(top) ? top : 0,
    bottom: Number.isFinite(bottom) ? bottom : 0,
  };
}

function docBoGocPhanTu(el: HTMLElement, fallback = '28px'): string {
  const cs = window.getComputedStyle(el);
  const tl = cs.borderTopLeftRadius || fallback;
  const tr = cs.borderTopRightRadius || tl;
  const br = cs.borderBottomRightRadius || tl;
  const bl = cs.borderBottomLeftRadius || tr;
  return `${tl} ${tr} ${br} ${bl}`;
}

function layRectBox(el: HTMLElement): RectBox {
  const r = el.getBoundingClientRect();
  return { left: r.left, top: r.top, width: r.width, height: r.height };
}

export function InTemQrDialog({
  open,
  onOpenChange,
  danhSachMay,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  danhSachMay: Pick<MayTinhListItem, 'maTaiSan' | 'tenMay' | 'tenKhoaPhong'>[];
}) {
  const [kichThuoc, setKichThuoc] = useState<KichThuocTemQr>('vua');
  const danhSachHienThi = useDialogValue(danhSachMay, open);
  const cauHinh = CAU_HINH_TEM_QR[kichThuoc];

  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const previewSectionRef = useRef<HTMLElement | null>(null);
  const footerRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const pendingSnapRef = useRef<SnapshotCoDanQr | null>(null);
  const activeAnimsRef = useRef<Animation[]>([]);
  const animSeqRef = useRef(0);

  const layHopThoai = useCallback(
    () => scrollerRef.current?.closest<HTMLElement>('[role="dialog"]') ?? null,
    [],
  );

  const huyChuyenDongDangChay = useCallback(() => {
    for (const anim of activeAnimsRef.current) {
      try {
        anim.cancel();
      } catch {
        // Bỏ qua animation đã tách khỏi DOM
      }
    }
    activeAnimsRef.current = [];
    const dlg = layHopThoai();
    if (dlg) {
      dlg.style.minHeight = '';
    }
    if (previewSectionRef.current) {
      previewSectionRef.current.style.minHeight = '';
    }
  }, [layHopThoai]);

  // Sinh mã QR vector đồng bộ ngay khi mở để khung không bị đẩy bật khi hiển thị
  const temList = useMemo(() => {
    if (danhSachHienThi.length === 0) return [];
    return danhSachHienThi.map((m) => ({
      maTaiSan: m.maTaiSan,
      tenMay: boGhiChuNgoac(m.tenMay),
      tenKhoaPhong: boGhiChuNgoac(m.tenKhoaPhong),
      qr: taoSvgQrDongBo(m.maTaiSan),
    }));
  }, [danhSachHienThi]);

  const laDonLe = temList.length === 1;

  useEffect(() => {
    if (!open) {
      huyChuyenDongDangChay();
      pendingSnapRef.current = null;
      return;
    }
    document.documentElement.dataset.printMode = 'tem-qr';
    return () => {
      if (document.documentElement.dataset.printMode === 'tem-qr') {
        delete document.documentElement.dataset.printMode;
      }
    };
  }, [open, huyChuyenDongDangChay]);

  useEffect(() => () => huyChuyenDongDangChay(), [huyChuyenDongDangChay]);

  // Đồng bộ lại bóng mép cuộn đầu/chân hộp thoại khi đổi kích thước tem hoặc số lượng tem
  useEffect(() => {
    if (!open) return;
    const dongBoCuon = () => {
      scrollerRef.current?.dispatchEvent(new Event('scroll'));
    };
    const raf = requestAnimationFrame(dongBoCuon);
    const timer = window.setTimeout(dongBoCuon, 280);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
    };
  }, [open, kichThuoc, temList.length]);

  const xuLyDoiKichThuoc = useCallback(
    (next: KichThuocTemQr) => {
      if (next === kichThuoc) return;
      const dlg = layHopThoai();
      const scroller = scrollerRef.current;
      const previewEl = previewSectionRef.current;
      const headerEl = dlg?.querySelector<HTMLElement>('.mac-dialog-header') ?? null;
      if (dlg && !nenGiamChuyenDong()) {
        const dr = dlg.getBoundingClientRect();
        const clip = docClipInsetDocPx(dlg);
        const dlgVisualTop = dr.top + clip.top;
        const dlgVisualBottom = dr.bottom - clip.bottom;
        const dlgVisualH = Math.max(1, dlgVisualBottom - dlgVisualTop);

        let previewH: number | null = null;
        if (previewEl) {
          const pr = previewEl.getBoundingClientRect();
          const pClip = docClipInsetDocPx(previewEl);
          previewH = Math.max(1, pr.height - pClip.top - pClip.bottom);
        }

        const scrollerRect = scroller?.getBoundingClientRect() ?? dr;
        const cards = new Map<
          string,
          {
            bgRect: RectBox;
            qrRect: RectBox | null;
            textPos: { left: number; top: number } | null;
          }
        >();

        for (const [key, cardEl] of cardRefs.current.entries()) {
          const bgEl = cardEl.querySelector<HTMLElement>('[data-qr-card-bg="true"]') ?? cardEl;
          const bgRect = layRectBox(bgEl);
          // Chỉ ghi hình các thẻ nằm trong hoặc sát khung nhìn cuộn để giữ 60 FPS kể cả khi in 50+ tem
          if (
            bgRect.top + bgRect.height < scrollerRect.top - 220 ||
            bgRect.top > scrollerRect.bottom + 220
          ) {
            continue;
          }
          const qrEl = cardEl.querySelector<HTMLElement>('[data-qr-box="true"]');
          const textEl = cardEl.querySelector<HTMLElement>('[data-qr-text="true"]');
          const textRect = textEl ? textEl.getBoundingClientRect() : null;
          cards.set(key, {
            bgRect,
            qrRect: qrEl ? layRectBox(qrEl) : null,
            textPos: textRect ? { left: textRect.left, top: textRect.top } : null,
          });
        }

        pendingSnapRef.current = {
          dlgVisualTop,
          dlgVisualBottom,
          dlgVisualH,
          headerTop: headerEl ? headerEl.getBoundingClientRect().top : null,
          footerBottom: footerRef.current ? footerRef.current.getBoundingClientRect().bottom : null,
          scrollerTop: scroller ? scroller.getBoundingClientRect().top : null,
          previewH,
          cards,
        };
      } else {
        pendingSnapRef.current = null;
      }
      setKichThuoc(next);
    },
    [kichThuoc, layHopThoai],
  );

  // Co dãn mượt 100% GPU (WAAPI FLIP: clip-path + transform + opacity) cho cả Khung trượt phải và Hộp thoại giữa
  useLayoutEffect(() => {
    const snap = pendingSnapRef.current;
    pendingSnapRef.current = null;
    if (!snap) return;

    const dlg = layHopThoai();
    const scroller = scrollerRef.current;
    const previewEl = previewSectionRef.current;
    if (!dlg || !scroller || typeof dlg.animate !== 'function') return;

    huyChuyenDongDangChay();

    if (nenGiamChuyenDong()) return;

    const seq = ++animSeqRef.current;
    const headerEl = dlg.querySelector<HTMLElement>('.mac-dialog-header');
    const footerEl = footerRef.current;
    const closeBtn = dlg.querySelector<HTMLElement>(':scope > .mac-close-btn');
    const topEdgeEl = dlg.querySelector<HTMLElement>(':scope > .mac-sheet-edge-top');
    const bottomEdgeEl = dlg.querySelector<HTMLElement>(':scope > .mac-sheet-edge-bottom');

    const nextDlgRect = dlg.getBoundingClientRect();
    const nextHeaderTop = headerEl ? headerEl.getBoundingClientRect().top : nextDlgRect.top;
    const nextFooterBottom = footerEl ? footerEl.getBoundingClientRect().bottom : nextDlgRect.bottom;
    const nextScrollerTop = scroller.getBoundingClientRect().top;

    const deltaH = nextDlgRect.height - snap.dlgVisualH;
    const coDoiChieuCao = Math.abs(deltaH) >= 1.5;
    const dangThuNho = deltaH < -1.5;

    const nextPreviewH = previewEl ? previewEl.getBoundingClientRect().height : null;
    const deltaPreviewH =
      nextPreviewH !== null && snap.previewH !== null ? nextPreviewH - snap.previewH : 0;
    const coDoiChieuCaoPreview = !coDoiChieuCao && Math.abs(deltaPreviewH) >= 1.5;
    const previewDangThuNho = deltaPreviewH < -1.5;

    const dangCoLai = coDoiChieuCao ? dangThuNho : previewDangThuNho;
    const duration = docTokenMs(
      dangCoLai ? '--duration-disclosure-close' : '--duration-disclosure-open',
      dangCoLai ? 210 : 240,
    );
    const ease = docTokenCss('--ease-panel', 'cubic-bezier(0.22, 1, 0.36, 1)');
    const easeFade = docTokenCss('--ease-soft-fade', 'cubic-bezier(0.33, 1, 0.68, 1)');
    const radius = docBoGocPhanTu(dlg, '28px');

    const anims: Animation[] = [];
    let scrollerStartY = 0;

    if (coDoiChieuCao) {
      if (dangThuNho) {
        dlg.style.minHeight = `${Math.ceil(snap.dlgVisualH)}px`;
        const heldDlgRect = dlg.getBoundingClientRect();
        const heldHeaderTop = headerEl ? headerEl.getBoundingClientRect().top : heldDlgRect.top;
        const heldFooterBottom = footerEl ? footerEl.getBoundingClientRect().bottom : heldDlgRect.bottom;
        const heldScrollerTop = scroller.getBoundingClientRect().top;

        const clipTopStart = Math.max(0, snap.dlgVisualTop - heldDlgRect.top);
        const clipBottomStart = Math.max(0, heldDlgRect.bottom - snap.dlgVisualBottom);
        const clipTopEnd = Math.max(0, nextDlgRect.top - heldDlgRect.top);
        const clipBottomEnd = Math.max(0, heldDlgRect.bottom - nextDlgRect.bottom);

        anims.push(
          dlg.animate(
            [
              {
                clipPath: `inset(${clipTopStart.toFixed(2)}px 0px ${clipBottomStart.toFixed(2)}px 0px round ${radius})`,
              },
              {
                clipPath: `inset(${clipTopEnd.toFixed(2)}px 0px ${clipBottomEnd.toFixed(2)}px 0px round ${radius})`,
              },
            ],
            { duration, easing: ease, fill: 'forwards' },
          ),
        );

        const headerStartY = (snap.headerTop ?? snap.dlgVisualTop) - heldHeaderTop;
        const headerEndY = nextHeaderTop - heldHeaderTop;
        for (const el of [headerEl, closeBtn, topEdgeEl]) {
          if (!el || typeof el.animate !== 'function') continue;
          anims.push(
            el.animate(
              [
                { transform: `translate3d(0, ${headerStartY.toFixed(2)}px, 0)` },
                { transform: `translate3d(0, ${headerEndY.toFixed(2)}px, 0)` },
              ],
              { duration, easing: ease, fill: 'forwards' },
            ),
          );
        }

        const footerStartY = (snap.footerBottom ?? snap.dlgVisualBottom) - heldFooterBottom;
        const footerEndY = nextFooterBottom - heldFooterBottom;
        for (const el of [footerEl, bottomEdgeEl]) {
          if (!el || typeof el.animate !== 'function') continue;
          anims.push(
            el.animate(
              [
                { transform: `translate3d(0, ${footerStartY.toFixed(2)}px, 0)` },
                { transform: `translate3d(0, ${footerEndY.toFixed(2)}px, 0)` },
              ],
              { duration, easing: ease, fill: 'forwards' },
            ),
          );
        }

        scrollerStartY = (snap.scrollerTop ?? snap.dlgVisualTop) - heldScrollerTop;
        const scrollerEndY = nextScrollerTop - heldScrollerTop;
        anims.push(
          scroller.animate(
            [
              { transform: `translate3d(0, ${scrollerStartY.toFixed(2)}px, 0)` },
              { transform: `translate3d(0, ${scrollerEndY.toFixed(2)}px, 0)` },
            ],
            { duration, easing: ease, fill: 'forwards' },
          ),
        );
      } else {
        const clipTopStart = Math.max(0, snap.dlgVisualTop - nextDlgRect.top);
        const clipBottomStart = Math.max(0, nextDlgRect.bottom - snap.dlgVisualBottom);

        anims.push(
          dlg.animate(
            [
              {
                clipPath: `inset(${clipTopStart.toFixed(2)}px 0px ${clipBottomStart.toFixed(2)}px 0px round ${radius})`,
              },
              { clipPath: `inset(0px 0px 0px 0px round ${radius})` },
            ],
            { duration, easing: ease },
          ),
        );

        const headerStartY = (snap.headerTop ?? snap.dlgVisualTop) - nextHeaderTop;
        for (const el of [headerEl, closeBtn, topEdgeEl]) {
          if (!el || typeof el.animate !== 'function') continue;
          if (Math.abs(headerStartY) < 0.5) continue;
          anims.push(
            el.animate(
              [
                { transform: `translate3d(0, ${headerStartY.toFixed(2)}px, 0)` },
                { transform: 'translate3d(0, 0, 0)' },
              ],
              { duration, easing: ease },
            ),
          );
        }

        const footerStartY = (snap.footerBottom ?? snap.dlgVisualBottom) - nextFooterBottom;
        for (const el of [footerEl, bottomEdgeEl]) {
          if (!el || typeof el.animate !== 'function') continue;
          if (Math.abs(footerStartY) < 0.5) continue;
          anims.push(
            el.animate(
              [
                { transform: `translate3d(0, ${footerStartY.toFixed(2)}px, 0)` },
                { transform: 'translate3d(0, 0, 0)' },
              ],
              { duration, easing: ease },
            ),
          );
        }

        scrollerStartY = (snap.scrollerTop ?? snap.dlgVisualTop) - nextScrollerTop;
        if (Math.abs(scrollerStartY) >= 0.5) {
          anims.push(
            scroller.animate(
              [
                { transform: `translate3d(0, ${scrollerStartY.toFixed(2)}px, 0)` },
                { transform: 'translate3d(0, 0, 0)' },
              ],
              { duration, easing: ease },
            ),
          );
        }
      }
    } else if (
      coDoiChieuCaoPreview &&
      previewEl &&
      snap.previewH !== null &&
      nextPreviewH !== null &&
      typeof previewEl.animate === 'function'
    ) {
      // Trong Khung trượt phải (chiều cao cố định 100dvh), co dãn riêng khung thẻ Xem trước bằng clip-path GPU
      const previewRadius = docBoGocPhanTu(previewEl, '18px');
      if (previewDangThuNho) {
        previewEl.style.minHeight = `${Math.ceil(snap.previewH)}px`;
        const heldH = previewEl.getBoundingClientRect().height;
        const clipEnd = Math.max(0, heldH - nextPreviewH);
        anims.push(
          previewEl.animate(
            [
              { clipPath: `inset(0px 0px 0px 0px round ${previewRadius})` },
              { clipPath: `inset(0px 0px ${clipEnd.toFixed(2)}px 0px round ${previewRadius})` },
            ],
            { duration, easing: ease, fill: 'forwards' },
          ),
        );
      } else {
        const clipStart = Math.max(0, nextPreviewH - snap.previewH);
        anims.push(
          previewEl.animate(
            [
              { clipPath: `inset(0px 0px ${clipStart.toFixed(2)}px 0px round ${previewRadius})` },
              { clipPath: `inset(0px 0px 0px 0px round ${previewRadius})` },
            ],
            { duration, easing: ease },
          ),
        );
      }
    }

    // Co dãn mượt từng thẻ tem QR: vị trí thẻ trượt về ô mới, khung nét đứt co dãn không méo chữ, mã QR thu phóng 1:1
    for (const [key, prev] of snap.cards.entries()) {
      const cardEl = cardRefs.current.get(key);
      if (!cardEl || typeof cardEl.animate !== 'function') continue;

      const curCardRect = layRectBox(cardEl);
      if (curCardRect.width <= 0 || curCardRect.height <= 0) continue;

      const dx = prev.bgRect.left - curCardRect.left;
      const dy = prev.bgRect.top - curCardRect.top - scrollerStartY;
      if (Math.abs(dx) >= 0.5 || Math.abs(dy) >= 0.5) {
        anims.push(
          cardEl.animate(
            [
              { transform: `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0)` },
              { transform: 'translate3d(0, 0, 0)' },
            ],
            { duration, easing: ease },
          ),
        );
      }

      const bgEl = cardEl.querySelector<HTMLElement>('[data-qr-card-bg="true"]');
      if (bgEl && typeof bgEl.animate === 'function') {
        const sx = prev.bgRect.width / curCardRect.width;
        const sy = prev.bgRect.height / curCardRect.height;
        if (Math.abs(sx - 1) >= 0.004 || Math.abs(sy - 1) >= 0.004) {
          bgEl.style.transformOrigin = 'top left';
          anims.push(
            bgEl.animate(
              [
                { transform: `scale3d(${sx.toFixed(4)}, ${sy.toFixed(4)}, 1)` },
                { transform: 'scale3d(1, 1, 1)' },
              ],
              { duration, easing: ease },
            ),
          );
        }
      }

      const qrEl = cardEl.querySelector<HTMLElement>('[data-qr-box="true"]');
      if (qrEl && prev.qrRect && typeof qrEl.animate === 'function') {
        const curQrRect = layRectBox(qrEl);
        if (curQrRect.width > 0) {
          const prevQrRelX = prev.qrRect.left - prev.bgRect.left;
          const prevQrRelY = prev.qrRect.top - prev.bgRect.top;
          const curQrRelX = curQrRect.left - curCardRect.left;
          const curQrRelY = curQrRect.top - curCardRect.top;
          const qrDx = prevQrRelX - curQrRelX;
          const qrDy = prevQrRelY - curQrRelY;
          const qScale = prev.qrRect.width / curQrRect.width;
          if (Math.abs(qrDx) >= 0.5 || Math.abs(qrDy) >= 0.5 || Math.abs(qScale - 1) >= 0.004) {
            qrEl.style.transformOrigin = 'top left';
            anims.push(
              qrEl.animate(
                [
                  {
                    transform: `translate3d(${qrDx.toFixed(2)}px, ${qrDy.toFixed(2)}px, 0) scale(${qScale.toFixed(4)})`,
                  },
                  { transform: 'translate3d(0, 0, 0) scale(1)' },
                ],
                { duration, easing: ease },
              ),
            );
          }
        }
      }

      const textEl = cardEl.querySelector<HTMLElement>('[data-qr-text="true"]');
      if (textEl && prev.textPos && typeof textEl.animate === 'function') {
        const curTextRect = textEl.getBoundingClientRect();
        const prevTextRelX = prev.textPos.left - prev.bgRect.left;
        const prevTextRelY = prev.textPos.top - prev.bgRect.top;
        const curTextRelX = curTextRect.left - curCardRect.left;
        const curTextRelY = curTextRect.top - curCardRect.top;
        const textDx = prevTextRelX - curTextRelX;
        const textDy = prevTextRelY - curTextRelY;
        if (Math.abs(textDx) >= 0.5 || Math.abs(textDy) >= 0.5) {
          anims.push(
            textEl.animate(
              [
                { transform: `translate3d(${textDx.toFixed(2)}px, ${textDy.toFixed(2)}px, 0)` },
                { transform: 'translate3d(0, 0, 0)' },
              ],
              { duration, easing: ease },
            ),
          );
          anims.push(
            textEl.animate([{ opacity: 0.78 }, { opacity: 1 }], {
              duration: Math.round(duration * 0.8),
              easing: easeFade,
            }),
          );
        }
      }
    }

    activeAnimsRef.current = anims;

    if (anims.length > 0) {
      const cleanupTimer = window.setTimeout(() => {
        if (animSeqRef.current === seq) {
          huyChuyenDongDangChay();
        }
      }, duration + 80);

      void Promise.all(anims.map((a) => a.finished.catch(() => undefined))).then(() => {
        window.clearTimeout(cleanupTimer);
        if (animSeqRef.current === seq) {
          huyChuyenDongDangChay();
        }
      });
    }
  }, [kichThuoc, huyChuyenDongDangChay, layHopThoai]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        cheDoMobile="full"
        className="khung-in-tem-qr relative flex max-w-[var(--popup-w-form)] flex-col overflow-hidden p-0 print:static print:translate-x-0 print:translate-y-0"
      >
        <DialogScrollEdge viTri="top" />
        <DialogHeader className="khong-in pointer-events-none absolute inset-x-0 top-0 z-20 mb-0 px-4 pb-2 pt-3.5 pr-12 sm:px-4 sm:pt-3.5 sm:pr-12">
          <DialogTitle className="truncate">
            In tem QR ({dinhDangSo(danhSachHienThi.length)} máy tính)
          </DialogTitle>
          <DialogDescription className="sr-only">
            Mã QR chỉ chứa mã tài sản định danh — không chứa địa chỉ IP nội bộ hoặc dữ liệu nhạy
            cảm.
          </DialogDescription>
        </DialogHeader>

        <div
          ref={scrollerRef}
          className="mac-scroll-clean min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-3.5 pb-[84px] pt-[54px] [scroll-padding-bottom:92px] [scroll-padding-top:60px] sm:px-4"
        >
          {/* Khối 1: Chọn kích thước tem in đồng bộ FormSection + MacSegmentedControl toàn chiều rộng */}
          <FormSection
            className="khong-in space-y-3"
            tieuDe="Kích thước tem"
            hanhDong={
              <span className="text-[length:var(--text-caption)] font-medium tabular-nums text-[var(--text-primary)] opacity-75">
                {cauHinh.moTaKhoIn}
              </span>
            }
          >
            <MacSegmentedControl<KichThuocTemQr>
              nhanAria="Chọn kích thước tem QR"
              giaTri={kichThuoc}
              onChange={xuLyDoiKichThuoc}
              fullWidth
              size="sm"
              danhSach={[
                { giaTri: 'nho', nhan: 'Nhỏ' },
                { giaTri: 'vua', nhan: 'Vừa' },
                { giaTri: 'lon', nhan: 'Lớn' },
              ]}
            />
          </FormSection>

          {/* Khối 2: Xem trước tem in thực tế với đường cắt nét đứt (khi in A4 tự gỡ vỏ khối) */}
          <section
            ref={previewSectionRef}
            className="mac-form-section flex flex-col gap-[var(--seg-heading-gap)] print:m-0 print:block"
          >
            <div className="khong-in mac-form-section-head flex flex-wrap items-center justify-between gap-2 px-[var(--seg-heading-px)]">
              <h3 className="text-[length:var(--seg-heading-size)] font-semibold leading-snug tracking-[-0.015em] text-[var(--primary)]">
                Xem trước bản in
              </h3>
              <span className="text-[length:var(--text-caption)] font-medium tabular-nums text-[var(--text-primary)] opacity-75">
                {dinhDangSo(temList.length)}&nbsp;tem
              </span>
            </div>

            <div className="mac-inset space-y-3.5 p-4 print:m-0 print:bg-transparent print:p-0">

            {temList.length === 0 ? (
              <p className="khong-in py-6 text-center text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-65">
                Chưa có máy tính nào để tạo tem QR.
              </p>
            ) : (
              <div
                data-size={kichThuoc}
                className={cn(
                  'luoi-tem-qr grid',
                  laDonLe ? 'grid-cols-1 justify-items-center py-2 sm:py-3' : cauHinh.gridClass,
                )}
              >
                {temList.map((t) => (
                  <div
                    key={t.maTaiSan}
                    ref={(node) => {
                      if (node) cardRefs.current.set(t.maTaiSan, node);
                      else cardRefs.current.delete(t.maTaiSan);
                    }}
                    className={cn(
                      'the-tem-qr relative flex min-w-0 w-full items-center rounded-[var(--radius-12)] text-[var(--text-primary)] print:bg-[var(--preview-paper-bg)]',
                      laDonLe && cauHinh.singleCardMaxWClass,
                      cauHinh.cardClass,
                    )}
                  >
                    <span
                      aria-hidden="true"
                      data-qr-card-bg="true"
                      className="pointer-events-none absolute inset-0 rounded-[inherit] border border-dashed border-[var(--border-strong)] print:hidden"
                    />
                    <span
                      data-qr-box="true"
                      className="relative z-[1] shrink-0 overflow-hidden rounded-[var(--radius-3)] bg-[var(--preview-paper-bg)] p-1.5 shadow-[var(--shadow-qr-frame)] print:rounded-none print:p-0 print:shadow-none"
                    >
                      <svg
                        role="img"
                        aria-label={`Tem QR ${t.maTaiSan}`}
                        viewBox={`0 0 ${t.qr.viewBoxSize} ${t.qr.viewBoxSize}`}
                        width={cauHinh.qrDisplayPx}
                        height={cauHinh.qrDisplayPx}
                        shapeRendering="crispEdges"
                        className={cn('block shrink-0', cauHinh.imgClass)}
                      >
                        <rect width={t.qr.viewBoxSize} height={t.qr.viewBoxSize} fill="#ffffff" />
                        <path d={t.qr.pathData} fill="#000000" />
                      </svg>
                    </span>
                    <div data-qr-text="true" className="relative z-[1] min-w-0 flex-1 space-y-0.5">
                      <p
                        className={cn(
                          'font-medium uppercase text-[var(--text-primary)]',
                          cauHinh.unitClass,
                        )}
                      >
                        Bệnh viện ĐH Nam Cần Thơ
                      </p>
                      <p
                        title={t.maTaiSan}
                        className={cn(
                          'truncate font-mono text-[var(--text-primary)]',
                          cauHinh.codeClass,
                        )}
                      >
                        {t.maTaiSan}
                      </p>
                      <p
                        title={t.tenMay}
                        className={cn(
                          'text-[var(--text-primary)] [overflow-wrap:anywhere]',
                          cauHinh.nameClass,
                        )}
                      >
                        {t.tenMay}
                      </p>
                      <p
                        title={t.tenKhoaPhong}
                        className={cn(
                          'text-[var(--text-primary)] [overflow-wrap:anywhere]',
                          cauHinh.deptClass,
                        )}
                      >
                        {t.tenKhoaPhong}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
            </div>
          </section>
        </div>

        <DialogScrollEdge viTri="bottom" />
        <div
          ref={footerRef}
          className="khong-in pointer-events-none absolute inset-x-0 bottom-0 z-20 px-3.5 pb-3.5 pt-4 sm:px-4"
        >
          <FormActions className="pointer-events-auto justify-end gap-2 pt-0">
            <Button
              type="button"
              variant="control"
              onClick={() => onOpenChange(false)}
              className="min-w-[76px] font-medium"
            >
              Đóng
            </Button>
            <Button
              type="button"
              variant="primary"
              onClick={() => window.print()}
              disabled={temList.length === 0}
              className="min-w-[136px]"
            >
              <Printer className="h-4 w-4" aria-hidden="true" />
              <span>In tem QR</span>
            </Button>
          </FormActions>
        </div>
      </DialogContent>
    </Dialog>
  );
}

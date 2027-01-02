'use client';

import * as DialogPrimitive from '@radix-ui/react-dialog';
import * as React from 'react';
import { X } from '@/components/icons/qltsbv-icons';
import { InsideSheetProvider, useBottomSheetDrag } from '@/components/ui/mobile-bottom-sheet';
import { useIsMobile } from '@/hooks/use-mobile-viewport';
import { cn } from '@/lib/utils';
import { useGiaoDienStore } from '@/stores/giao-dien.store';

export const Dialog = DialogPrimitive.Root;
export const DialogTrigger = DialogPrimitive.Trigger;
export const DialogClose = DialogPrimitive.Close;

/**
 * Giữ nguyên dữ liệu đang hiển thị trong suốt nhịp thu gọn đóng hộp thoại (185ms),
 * tránh mất tiêu đề, trống dữ liệu hoặc sập chiều cao về 0px khi state ngoài bị xóa về null.
 */
export function useDialogValue<T>(value: T, open: boolean): T {
  const [latched, setLatched] = React.useState<T>(value);
  if (open && !Object.is(latched, value)) {
    setLatched(value);
  }
  return open ? value : latched;
}

/**
 * Tạo khóa phiên ổn định cho form bên trong hộp thoại: chỉ tăng khi hộp thoại mở phiên mới
 * (false → true hoặc đổi bản ghi khi đang mở), giữ nguyên thân form suốt nhịp đóng 185ms.
 */
export function useDialogSessionKey(
  open: boolean,
  identity?: string | number | null,
): string {
  const [state, setState] = React.useState<{
    prevOpen: boolean;
    session: number;
    lastIdentity: string | number | null;
  }>(() => ({
    prevOpen: open,
    session: 0,
    lastIdentity: identity ?? null,
  }));

  const nextIdentity = identity ?? null;
  if (open && (!state.prevOpen || nextIdentity !== state.lastIdentity)) {
    setState({
      prevOpen: true,
      session: state.session + 1,
      lastIdentity: nextIdentity,
    });
  } else if (!open && state.prevOpen) {
    setState({
      prevOpen: false,
      session: state.session,
      lastIdentity: state.lastIdentity,
    });
  }

  return `${state.session}-${state.lastIdentity ?? 'default'}`;
}

function timVungCuonChinh(root: HTMLElement): HTMLElement {
  return (
    root.querySelector<HTMLElement>(':scope > .mac-scroll-clean') ??
    root.querySelector<HTMLElement>(':scope > form > .mac-scroll-clean') ??
    root.querySelector<HTMLElement>(':scope > div > .mac-scroll-clean') ??
    root.querySelector<HTMLElement>(':scope > div > form > .mac-scroll-clean') ??
    root
  );
}

function laPhanTuAn(el: HTMLElement): boolean {
  if (el.hidden || el.getAttribute('aria-hidden') === 'true') return true;
  if (el.dataset.macRippleLayer === 'true' || el.classList.contains('mac-ripple-wave')) return true;
  if (el.dataset.exiting === 'true' || el.dataset.tabExiting === 'true') return true;
  if (el.dataset.open === 'false') return true;
  // Tránh gọi getComputedStyle() hàng loạt trên phần tử đang ẩn display:none (offsetParent === null trừ fixed/body)
  if (el.offsetParent === null) {
    const style = window.getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden') return true;
  }
  return false;
}

function doDayThucPhanTu(el: HTMLElement): number | null {
  if (laPhanTuAn(el)) return null;
  // Khi gặp vỏ bọc chứa bộ tab (thường đặt min-h để giữ thanh tab bám đỉnh),
  // đi vào các nhánh con để đo đúng đáy nội dung thật đang hiển thị thay vì phần đệm rỗng.
  if (el.getAttribute('role') !== 'tabpanel' && el.querySelector('[role="tabpanel"]')) {
    let maxBottom: number | null = null;
    for (let i = 0; i < el.children.length; i += 1) {
      const sub = el.children[i];
      if (!(sub instanceof HTMLElement)) continue;
      const b = doDayThucPhanTu(sub);
      if (b !== null && (maxBottom === null || b > maxBottom)) maxBottom = b;
    }
    return maxBottom;
  }
  const rect = el.getBoundingClientRect();
  return rect.height > 0 ? rect.bottom : null;
}

function tinhDayNoiDungThuc(scroller: HTMLElement): number | null {
  let maxBottom: number | null = null;
  for (let i = 0; i < scroller.children.length; i += 1) {
    const child = scroller.children[i];
    if (!(child instanceof HTMLElement)) continue;
    const b = doDayThucPhanTu(child);
    if (b !== null && (maxBottom === null || b > maxBottom)) {
      maxBottom = b;
    }
  }
  return maxBottom;
}

export function DialogContent({
  className,
  children,
  khongHieuUng = false,
  anNutDong = false,
  khongTruotPhai = false,
  khongSheetMobile = false,
  chanBamNgoai = false,
  choPhepThuKhiDangNhap = false,
  tuDongFocusNoiDung = false,
  cheDoMobile,
  onOpenAutoFocus,
  onPointerDownOutside,
  onInteractOutside,
  onFocusOutside,
  onInputCapture,
  onChangeCapture,
  ...props
}: React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content> & {
  khongHieuUng?: boolean;
  anNutDong?: boolean;
  /** Luôn hiển thị giữa màn hình ngay cả khi người dùng bật chế độ Khung trượt phải */
  khongTruotPhai?: boolean;
  /** Giữ hộp thoại căn giữa trên mobile thay vì chuyển thành Bottom Sheet vuốt đóng */
  khongSheetMobile?: boolean;
  /** Chặn bấm ra ngoài làm đóng hộp thoại để tránh mất dữ liệu đang nhập */
  chanBamNgoai?: boolean;
  /** Cho phép bấm ra ngoài để thu gọn hộp thoại ngay cả khi đang nhập liệu (dùng kèm lưu nháp tạm) */
  choPhepThuKhiDangNhap?: boolean;
  /** Cho phép Radix tự focus phần tử đầu tiên bên trong khi mở (mặc định tắt để không chọn sẵn ô nhập đầu tiên) */
  tuDongFocusNoiDung?: boolean;
  /** Chế độ hiển thị riêng trên mobile (< 768px): 'sheet' (mặc định), 'full' (toàn màn hình đẩy ngang), hoặc 'center' */
  cheDoMobile?: 'sheet' | 'full' | 'center';
}) {
  const bangTruotPhai = useGiaoDienStore((s) => s.bangTruotPhai);
  const kinhNoiHopThoai = useGiaoDienStore((s) => s.kinhNoiHopThoai);
  const isMobile = useIsMobile();
  const kichHoatThanhCuon = bangTruotPhai && !khongTruotPhai;
  const contentRef = React.useRef<HTMLDivElement | null>(null);
  const overlayRef = React.useRef<HTMLDivElement | null>(null);
  const closeTriggerRef = React.useRef<HTMLButtonElement | null>(null);
  const daSuaFormRef = React.useRef(false);
  const [mountSeq, setMountSeq] = React.useState(0);

  const laSpotlight = Boolean(className && /\bmac-cmd-surface\b/.test(className));
  const modeMobileThucTe: 'sheet' | 'full' | 'center' =
    cheDoMobile ?? (khongSheetMobile ? 'center' : 'sheet');
  const laBottomSheetMobile = isMobile && !laSpotlight && modeMobileThucTe === 'sheet';

  const { dragHandlers, resetVisuals } = useBottomSheetDrag({
    sheetRef: contentRef,
    overlayRef,
    enabled: laBottomSheetMobile,
    onDismiss: () => {
      closeTriggerRef.current?.click();
    },
  });

  React.useEffect(() => {
    if (!laBottomSheetMobile) {
      resetVisuals();
    }
  }, [laBottomSheetMobile, resetVisuals]);

  const ganRefNoiDung = React.useCallback((node: HTMLDivElement | null) => {
    if (contentRef.current !== node) {
      contentRef.current = node;
      daSuaFormRef.current = false;
      setMountSeq((n) => n + 1);
    }
  }, []);

  const danhDauDaSuaForm = React.useCallback((target: EventTarget | null) => {
    if (!(target instanceof HTMLElement)) return;
    const isField =
      target instanceof HTMLInputElement ||
      target instanceof HTMLTextAreaElement ||
      target instanceof HTMLSelectElement;
    if (!isField) return;
    if (
      target instanceof HTMLInputElement &&
      (target.type === 'search' || target.inputMode === 'search')
    ) {
      return;
    }
    if (target.closest('form')) {
      daSuaFormRef.current = true;
    }
  }, []);

  React.useEffect(() => {
    const el = contentRef.current;
    if (!el) return;
    if (!kichHoatThanhCuon) {
      el.removeAttribute('data-scrolled-top');
      el.removeAttribute('data-scrolled-bottom');
      return;
    }

    let cachedScroller: HTMLElement = timVungCuonChinh(el);
    let lastTop: boolean | null = null;
    let lastBottom: boolean | null = null;
    let pendingRaf: number | null = null;

    const dongBo = () => {
      pendingRaf = null;
      // Không bao giờ đo layout/ép reflow khi hộp thoại đang trượt thu đóng hoặc đã tháo khỏi DOM
      if (!el.isConnected || el.dataset.state === 'closed') return;
      if (!cachedScroller.isConnected) {
        cachedScroller = timVungCuonChinh(el);
      }
      const daCuonDinh = cachedScroller.scrollTop > 4;
      const bottomEdge = el.querySelector<HTMLElement>('.mac-sheet-edge-bottom');
      const bottomEdgeRect = bottomEdge?.getBoundingClientRect();
      let conNoiDungDuoi: boolean;
      if (bottomEdgeRect && bottomEdgeRect.height > 0) {
        const dayNoiDung = tinhDayNoiDungThuc(cachedScroller);
        conNoiDungDuoi = dayNoiDung !== null && dayNoiDung > bottomEdgeRect.top + 2;
      } else {
        conNoiDungDuoi =
          cachedScroller.scrollHeight - cachedScroller.clientHeight - cachedScroller.scrollTop > 4;
      }
      if (daCuonDinh !== lastTop) {
        lastTop = daCuonDinh;
        el.setAttribute('data-scrolled-top', daCuonDinh ? 'true' : 'false');
      }
      if (conNoiDungDuoi !== lastBottom) {
        lastBottom = conNoiDungDuoi;
        el.setAttribute('data-scrolled-bottom', conNoiDungDuoi ? 'true' : 'false');
      }
    };

    const lenLichDongBo = () => {
      if (pendingRaf !== null || el.dataset.state === 'closed') return;
      pendingRaf = requestAnimationFrame(dongBo);
    };

    const laNodeRipple = (node: Node): boolean =>
      node instanceof HTMLElement &&
      (node.dataset.macRippleLayer === 'true' || node.classList.contains('mac-ripple-wave'));

    // Trì hoãn đo đạc sang sau khung hình cất cánh đầu tiên để không ép forced layout trên frame #0 khi mở
    const initialRaf = requestAnimationFrame(dongBo);

    const onScroll = (ev: Event) => {
      if (ev.target === cachedScroller || ev.target === el) {
        lenLichDongBo();
      }
    };
    el.addEventListener('scroll', onScroll, { capture: true, passive: true });

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(lenLichDongBo) : null;
    ro?.observe(el);
    if (cachedScroller !== el) ro?.observe(cachedScroller);

    const mo = new MutationObserver((records) => {
      if (el.dataset.state === 'closed') return;
      // Bỏ qua hoàn toàn các thẻ sóng ripple tạm và chuyển trạng thái đóng trên chính vỏ hộp thoại
      const coThayDoiNoiDung = records.some((rec) => {
        if (rec.type === 'attributes') {
          if (rec.target === el && rec.attributeName === 'data-state') return false;
          return !(rec.target instanceof HTMLElement && laNodeRipple(rec.target));
        }
        for (let i = 0; i < rec.addedNodes.length; i += 1) {
          if (!laNodeRipple(rec.addedNodes[i]!)) return true;
        }
        for (let i = 0; i < rec.removedNodes.length; i += 1) {
          if (!laNodeRipple(rec.removedNodes[i]!)) return true;
        }
        return false;
      });
      if (!coThayDoiNoiDung) return;
      const nextScroller = timVungCuonChinh(el);
      if (nextScroller !== cachedScroller) {
        if (ro && cachedScroller !== el) ro.unobserve(cachedScroller);
        cachedScroller = nextScroller;
        if (ro && cachedScroller !== el) ro.observe(cachedScroller);
      }
      lenLichDongBo();
    });
    mo.observe(el, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['hidden', 'data-state', 'data-exiting'],
    });

    return () => {
      cancelAnimationFrame(initialRaf);
      if (pendingRaf !== null) cancelAnimationFrame(pendingRaf);
      el.removeEventListener('scroll', onScroll, true);
      ro?.disconnect();
      mo.disconnect();
    };
  }, [mountSeq, kichHoatThanhCuon]);

  const khongDem = Boolean(className && /\bp-0\b/.test(className));
  const panelMode = khongTruotPhai ? 'center' : 'auto';
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay
        ref={overlayRef}
        data-panel-mode={panelMode}
        className={cn(
          'mac-dialog-overlay-el mac-overlay-backdrop fixed inset-0 z-[var(--z-dialog)]',
          !khongHieuUng && 'mac-dialog-overlay',
        )}
      />
      <DialogPrimitive.Content
        ref={ganRefNoiDung}
        tabIndex={-1}
        data-panel-mode={panelMode}
        data-mobile-mode={modeMobileThucTe !== 'sheet' ? modeMobileThucTe : undefined}
        className={cn(
          'mac-dialog-shell mac-glass-surface mac-scroll-clean pointer-events-auto w-[calc(100vw-1.5rem)] sm:w-[calc(100vw-2.5rem)] max-w-[var(--dialog-max-w)] max-h-[calc(100dvh-max(2rem,env(safe-area-inset-top)+env(safe-area-inset-bottom)))] md:max-h-[var(--dialog-max-h)] overflow-x-hidden overflow-y-auto overscroll-contain rounded-[var(--popup-radius)] text-[var(--text-primary)] focus:outline-none',
          kinhNoiHopThoai && !laSpotlight && 'qlht-glass',
          !khongDem && (modeMobileThucTe === 'sheet' ? 'p-5 pt-6 md:pt-5 sm:p-6' : 'p-5 sm:p-6'),
          !khongHieuUng && 'mac-dialog-content',
          className,
        )}
        onOpenAutoFocus={(e) => {
          onOpenAutoFocus?.(e);
          if (e.defaultPrevented || laSpotlight || tuDongFocusNoiDung) return;
          e.preventDefault();
          (e.currentTarget as HTMLElement).focus({ preventScroll: true });
        }}
        onInputCapture={(e) => {
          danhDauDaSuaForm(e.target);
          onInputCapture?.(e);
        }}
        onChangeCapture={(e) => {
          danhDauDaSuaForm(e.target);
          onChangeCapture?.(e);
        }}
        onPointerDownOutside={(e) => {
          const target = e.target instanceof Element ? e.target : null;
          if (
            chanBamNgoai ||
            (!choPhepThuKhiDangNhap && daSuaFormRef.current) ||
            target?.closest('[data-tg-bottom-sheet="true"], [data-dialog-keep-open="true"]')
          ) {
            e.preventDefault();
          }
          onPointerDownOutside?.(e);
        }}
        onInteractOutside={(e) => {
          const target = e.target instanceof Element ? e.target : null;
          if (
            chanBamNgoai ||
            (!choPhepThuKhiDangNhap && daSuaFormRef.current) ||
            target?.closest('[data-tg-bottom-sheet="true"], [data-dialog-keep-open="true"]')
          ) {
            e.preventDefault();
          }
          onInteractOutside?.(e);
        }}
        onFocusOutside={(e) => {
          const target = e.target instanceof Element ? e.target : null;
          if (target?.closest('[data-tg-bottom-sheet="true"], [data-dialog-keep-open="true"]')) {
            e.preventDefault();
          }
          onFocusOutside?.(e);
        }}
        {...dragHandlers}
        {...props}
      >
        {laBottomSheetMobile ? (
          <div
            data-sheet-drag-handle="true"
            aria-hidden="true"
            className="khong-in pointer-events-auto absolute inset-x-0 top-0 z-[var(--z-close)] flex h-6 items-start justify-center pt-2 md:hidden [touch-action:pan-x]"
          >
            <span className="tg-sheet-grabber" />
          </div>
        ) : null}
        <InsideSheetProvider>{children}</InsideSheetProvider>
        {!anNutDong ? (
          <DialogPrimitive.Close
            ref={closeTriggerRef}
            data-dialog-dismiss="true"
            aria-label="Đóng hộp thoại"
            onMouseDown={(e) => e.preventDefault()}
            className={cn(
              'khong-in mac-close-btn absolute z-[var(--z-close)]',
              khongDem
                ? 'right-2 top-2'
                : 'right-3 top-3 sm:right-3.5 sm:top-3.5',
            )}
          >
            <X aria-hidden="true" />
          </DialogPrimitive.Close>
        ) : laBottomSheetMobile ? (
          <DialogPrimitive.Close
            ref={closeTriggerRef}
            tabIndex={-1}
            aria-hidden="true"
            className="sr-only"
          />
        ) : null}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}

export function DialogHeader({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('mac-dialog-header mb-3.5 flex min-w-0 flex-col gap-0.5 pr-11', className)}
      {...props}
    />
  );
}

/**
 * Màn chuyển sắc mềm mép cuộn đầu/chân hộp thoại đồng bộ theo --glass-modal (0 lớp blur lồng nhau, 0 rung).
 */
export function DialogScrollEdge({
  viTri,
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & {
  viTri: 'top' | 'bottom';
}) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'khong-in',
        viTri === 'top' ? 'mac-sheet-edge-top' : 'mac-sheet-edge-bottom',
        className,
      )}
      {...props}
    />
  );
}

export const DialogTitle = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Title>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Title>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Title
    ref={ref}
    className={cn(
      'min-w-0 text-[length:var(--text-dialog-title)] font-semibold leading-snug tracking-[-0.02em] text-[var(--popup-title-color)] text-balance [overflow-wrap:anywhere]',
      className,
    )}
    {...props}
  />
));
DialogTitle.displayName = 'DialogTitle';

export const DialogDescription = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Description>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Description>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Description
    ref={ref}
    className={cn(
      'text-[length:var(--text-body)] font-medium leading-[1.5] text-[var(--popup-body-color)] text-pretty [overflow-wrap:anywhere]',
      className,
    )}
    {...props}
  />
));
DialogDescription.displayName = 'DialogDescription';

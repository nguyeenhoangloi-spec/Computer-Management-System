'use client';

import * as DialogPrimitive from '@radix-ui/react-dialog';
import * as React from 'react';
import { X } from '@/components/icons/qltsbv-icons';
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
    root
  );
}

export function DialogContent({
  className,
  children,
  khongHieuUng = false,
  anNutDong = false,
  khongTruotPhai = false,
  ...props
}: React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content> & {
  khongHieuUng?: boolean;
  anNutDong?: boolean;
  /** Luôn hiển thị giữa màn hình ngay cả khi người dùng bật chế độ Khung trượt phải */
  khongTruotPhai?: boolean;
}) {
  const bangTruotPhai = useGiaoDienStore((s) => s.bangTruotPhai);
  const kichHoatThanhCuon = bangTruotPhai && !khongTruotPhai;
  const contentRef = React.useRef<HTMLDivElement | null>(null);
  const [mountSeq, setMountSeq] = React.useState(0);

  const ganRefNoiDung = React.useCallback((node: HTMLDivElement | null) => {
    if (contentRef.current !== node) {
      contentRef.current = node;
      setMountSeq((n) => n + 1);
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

    const dongBo = () => {
      const scroller = timVungCuonChinh(el);
      const daCuonDinh = scroller.scrollTop > 4;
      const conNoiDungDuoi = scroller.scrollHeight - scroller.clientHeight - scroller.scrollTop > 4;
      el.setAttribute('data-scrolled-top', daCuonDinh ? 'true' : 'false');
      el.setAttribute('data-scrolled-bottom', conNoiDungDuoi ? 'true' : 'false');
    };

    dongBo();
    const raf = requestAnimationFrame(dongBo);

    const onScroll = (ev: Event) => {
      const scroller = timVungCuonChinh(el);
      if (ev.target === scroller || ev.target === el) {
        dongBo();
      }
    };
    el.addEventListener('scroll', onScroll, { capture: true, passive: true });

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(dongBo) : null;
    ro?.observe(el);
    const initialScroller = timVungCuonChinh(el);
    if (initialScroller !== el) ro?.observe(initialScroller);

    const mo = new MutationObserver(() => {
      const nextScroller = timVungCuonChinh(el);
      if (ro && nextScroller !== el) ro.observe(nextScroller);
      dongBo();
    });
    mo.observe(el, { childList: true, subtree: true });

    return () => {
      cancelAnimationFrame(raf);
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
        data-panel-mode={panelMode}
        className={cn(
          'mac-dialog-overlay-el mac-overlay-backdrop fixed inset-0 z-[var(--z-dialog)]',
          !khongHieuUng && 'mac-dialog-overlay',
        )}
      />
      <DialogPrimitive.Content
        ref={ganRefNoiDung}
        data-panel-mode={panelMode}
        className={cn(
          'mac-dialog-shell mac-glass-surface mac-scroll-clean pointer-events-auto w-[calc(100vw-1.5rem)] sm:w-[calc(100vw-2.5rem)] max-w-[var(--dialog-max-w)] max-h-[calc(100dvh-max(2rem,env(safe-area-inset-top)+env(safe-area-inset-bottom)))] md:max-h-[var(--dialog-max-h)] overflow-x-hidden overflow-y-auto overscroll-contain rounded-[var(--radius-sheet)] text-[var(--text-primary)] focus:outline-none',
          !khongDem && 'p-5 sm:p-6',
          !khongHieuUng && 'mac-dialog-content',
          className,
        )}
        {...props}
      >
        {children}
        {!anNutDong ? (
          <DialogPrimitive.Close
            aria-label="Đóng hộp thoại"
            className={cn(
              'khong-in mac-close-btn absolute z-[var(--z-close)]',
              khongDem
                ? 'right-2 top-2'
                : 'right-3 top-3 sm:right-3.5 sm:top-3.5',
            )}
          >
            <X aria-hidden="true" />
          </DialogPrimitive.Close>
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
}: {
  viTri: 'top' | 'bottom';
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'khong-in',
        viTri === 'top' ? 'mac-sheet-edge-top' : 'mac-sheet-edge-bottom',
        className,
      )}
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
      'min-w-0 text-[length:var(--text-dialog-title)] font-semibold leading-snug tracking-[-0.02em] text-[var(--text-primary)] [overflow-wrap:anywhere]',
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
      'text-[length:var(--text-label)] font-normal leading-snug text-[var(--text-primary)] [overflow-wrap:anywhere]',
      className,
    )}
    {...props}
  />
));
DialogDescription.displayName = 'DialogDescription';

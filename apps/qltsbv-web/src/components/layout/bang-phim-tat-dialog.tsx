'use client';

import { Fragment } from 'react';
import { Keyboard, Lock } from '@/components/icons/qltsbv-icons';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogScrollEdge,
  DialogTitle,
} from '@/components/ui/dialog';
import { useNguoiDungHienTai } from '@/hooks/use-nguoi-dung-hien-tai';
import { layDanhSachPhimTat, useLaMacOs } from '@/lib/keyboard-shortcuts';
import { cn } from '@/lib/utils';

function KeyCap({ nhan, nen = 'surface' }: { nhan: string; nen?: 'surface' | 'subtle' }) {
  return (
    <kbd
      className={cn(
        'inline-flex min-w-[24px] items-center justify-center rounded-full px-2 py-0.5 font-mono text-xs font-semibold leading-none text-[var(--text-primary)]',
        nen === 'subtle'
          ? 'bg-[var(--bg-subtle)]'
          : 'bg-[var(--bg-surface)] shadow-[0_1px_2px_rgba(0,0,0,0.08)]',
      )}
    >
      {nhan}
    </kbd>
  );
}

export function BangPhimTatDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const laMacOs = useLaMacOs();
  const { coQuyen, laCheDoHienKhoa } = useNguoiDungHienTai();
  const nhomList = layDanhSachPhimTat(laMacOs ? '⌘' : 'Ctrl')
    .map((nhom) => ({
      ...nhom,
      muc: nhom.muc.filter((item) => !item.quyen || coQuyen(item.quyen) || laCheDoHienKhoa),
    }))
    .filter((nhom) => nhom.muc.length > 0);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent khongHieuUng className="khong-in relative flex max-w-[600px] flex-col overflow-hidden p-0">
        <DialogScrollEdge viTri="top" className="h-[108px] sm:h-[94px]" />
        <DialogHeader className="pointer-events-none absolute inset-x-0 top-0 z-20 mb-0 px-4 pb-2.5 pt-3.5 pr-12 sm:px-4 sm:pt-3.5 sm:pr-12">
          <DialogTitle className="flex items-center gap-2">
            <Keyboard className="h-4 w-4 text-[var(--text-primary)]" aria-hidden="true" />
            Phím tắt bàn phím
          </DialogTitle>
          <DialogDescription>
            Thao tác nhanh trên toàn hệ thống QLTSBV. Các phím tắt đơn tự động tạm dừng khi bạn đang
            gõ trong ô nhập liệu hoặc gõ dấu tiếng Việt.
          </DialogDescription>
        </DialogHeader>

        <div className="mac-scroll-clean min-h-0 flex-1 overflow-y-auto overscroll-contain px-3.5 pb-[60px] pt-[98px] [scroll-padding-bottom:68px] [scroll-padding-top:104px] sm:px-4 sm:pb-[56px] sm:pt-[84px]">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {nhomList.map((nhom) => (
              <section
                key={nhom.tieuDe}
                className={cn(
                  'rounded-[var(--radius-8)] bg-[var(--bg-inset)] p-3.5',
                  nhom.toanChieuRong && 'sm:col-span-2',
                )}
              >
                <h3 className="mb-2.5 text-xs font-semibold text-[var(--text-secondary)]">
                  {nhom.tieuDe}
                </h3>
                <ul
                  className={cn(
                    nhom.toanChieuRong
                      ? 'grid grid-cols-1 gap-x-5 gap-y-2 sm:grid-cols-2'
                      : 'space-y-1.5',
                  )}
                >
                  {nhom.muc.map((item) => {
                    const biKhoa = Boolean(item.quyen && !coQuyen(item.quyen));
                    return (
                      <li
                        key={`${nhom.tieuDe}-${item.phim.join('-')}-${item.moTa}`}
                        className={cn(
                          'flex items-start justify-between gap-3 text-xs leading-snug',
                          biKhoa && 'opacity-65',
                        )}
                      >
                        <span className="inline-flex items-center gap-1.5 text-[var(--text-secondary)]">
                          {biKhoa ? <Lock className="h-3 w-3 shrink-0 text-[var(--text-muted)]" aria-hidden="true" /> : null}
                          <span>{item.moTa}</span>
                        </span>
                        <span className="inline-flex shrink-0 items-center gap-1 pt-0.5">
                          {item.phim.map((k, idx) => (
                            <Fragment key={`${k}-${idx}`}>
                              {idx > 0 && item.kieuKetNoi === 'chuoi' ? (
                                <span className="text-xs text-[var(--text-muted)]">rồi</span>
                              ) : idx > 0 && item.kieuKetNoi === 'to-hop' ? (
                                <span className="text-xs text-[var(--text-muted)]">+</span>
                              ) : null}
                              {k === '…' ? (
                                <span className="px-0.5 text-xs text-[var(--text-muted)]">…</span>
                              ) : (
                                <KeyCap nhan={k} nen="subtle" />
                              )}
                            </Fragment>
                          ))}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
          </div>
        </div>

        <DialogScrollEdge viTri="bottom" className="h-[58px]" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 px-3.5 pb-3 pt-3.5 sm:px-4">
          <p className="pointer-events-auto flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
            <span>
              Nhấn <KeyCap nhan="?" nen="subtle" /> bất cứ lúc nào để mở lại bảng này.
            </span>
            <span>
              Nhấn <KeyCap nhan="Esc" nen="subtle" /> để đóng.
            </span>
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}

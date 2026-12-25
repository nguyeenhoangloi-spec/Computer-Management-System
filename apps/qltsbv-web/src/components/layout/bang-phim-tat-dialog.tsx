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
import { Kbd } from '@/components/ui/kbd';
import { useNguoiDungHienTai } from '@/hooks/use-nguoi-dung-hien-tai';
import { layDanhSachPhimTat, useLaMacOs } from '@/lib/keyboard-shortcuts';
import { cn } from '@/lib/utils';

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
      <DialogContent khongTruotPhai className="khong-in relative flex max-w-[600px] flex-col overflow-hidden p-0">
        <DialogScrollEdge viTri="top" />
        <DialogHeader className="pointer-events-none absolute inset-x-0 top-0 z-20 mb-0 px-4 pb-2 pt-3.5 pr-12 sm:px-4 sm:pt-3.5 sm:pr-12">
          <DialogTitle className="flex items-center gap-2">
            <Keyboard className="h-4 w-4 shrink-0 text-[var(--text-primary)]" aria-hidden="true" />
            Phím tắt
          </DialogTitle>
          <DialogDescription className="sr-only">
            Thao tác nhanh trên toàn hệ thống QLHT-IT. Các phím tắt đơn tự động tạm dừng khi bạn đang
            gõ trong ô nhập liệu hoặc gõ dấu tiếng Việt.
          </DialogDescription>
        </DialogHeader>

        <div className="mac-scroll-clean min-h-0 flex-1 overflow-y-auto overscroll-contain px-3.5 pb-4 pt-[48px] [scroll-padding-top:56px] sm:px-4">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {nhomList.map((nhom) => (
              <section
                key={nhom.tieuDe}
                className={cn(
                  'rounded-[var(--radius-8)] bg-[var(--bg-inset)] p-3.5',
                  nhom.toanChieuRong && 'sm:col-span-2',
                )}
              >
                <h3 className="mb-2.5 text-[length:var(--text-label)] font-semibold text-[var(--text-primary)]">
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
                          'flex items-start justify-between gap-3 text-[length:var(--text-caption)] leading-snug',
                          biKhoa && 'opacity-75',
                        )}
                      >
                        <span className="inline-flex min-w-0 items-center gap-1.5 text-[var(--text-primary)] [overflow-wrap:anywhere]">
                          {biKhoa ? <Lock className="h-3 w-3 shrink-0 text-[var(--text-primary)]" aria-hidden="true" /> : null}
                          <span>
                            {item.moTa}
                            {biKhoa ? <span className="sr-only"> (Chưa được cấp quyền)</span> : null}
                          </span>
                        </span>
                        <span className="inline-flex shrink-0 items-center gap-1 pt-0.5">
                          {item.phim.map((k, idx) => (
                            <Fragment key={`${k}-${idx}`}>
                              {idx > 0 && item.kieuKetNoi === 'chuoi' ? (
                                <span className="text-[length:var(--text-caption)] text-[var(--text-primary)]">rồi</span>
                              ) : idx > 0 && item.kieuKetNoi === 'to-hop' ? (
                                <span className="text-[length:var(--text-caption)] text-[var(--text-primary)]">+</span>
                              ) : null}
                              {k === '…' ? (
                                <span className="px-0.5 text-[length:var(--text-caption)] text-[var(--text-primary)]">…</span>
                              ) : (
                                <Kbd tone="subtle" pill className="min-w-[24px] px-2 text-[var(--text-primary)]">
                                  {k}
                                </Kbd>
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
      </DialogContent>
    </Dialog>
  );
}

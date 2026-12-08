'use client';

import { Fragment } from 'react';
import { Keyboard, Lock } from '@/components/icons/qltsbv-icons';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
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
      <DialogContent khongHieuUng className="khong-in max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Keyboard className="h-4 w-4 text-[var(--text-primary)]" aria-hidden="true" />
            Phím tắt bàn phím
          </DialogTitle>
          <DialogDescription>
            Thao tác nhanh trên toàn hệ thống QLTSBV. Các phím tắt đơn tự động tạm dừng khi bạn đang
            gõ trong ô nhập liệu hoặc gõ dấu tiếng Việt.
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {nhomList.map((nhom) => (
            <section
              key={nhom.tieuDe}
              className={cn(
                'rounded-[var(--radius-6)] bg-[var(--bg-subtle)] p-3.5',
                nhom.toanChieuRong && 'sm:col-span-2',
              )}
            >
              <h3 className="mb-2 text-xs font-semibold text-[var(--text-primary)]">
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
                              <KeyCap nhan={k} />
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

        <p className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] pt-3 text-xs text-[var(--text-muted)]">
          <span>
            Nhấn <KeyCap nhan="?" nen="subtle" /> bất cứ lúc nào để mở lại bảng này.
          </span>
          <span>
            Nhấn <KeyCap nhan="Esc" nen="subtle" /> để đóng.
          </span>
        </p>
      </DialogContent>
    </Dialog>
  );
}

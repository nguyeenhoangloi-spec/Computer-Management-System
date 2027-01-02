'use client';

import { Fragment, useMemo, useState } from 'react';
import { Keyboard, Lock } from '@/components/icons/qltsbv-icons';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogScrollEdge,
  DialogTitle,
  useDialogSessionKey,
} from '@/components/ui/dialog';
import { Kbd } from '@/components/ui/kbd';
import { MacSearchInput } from '@/components/ui/mac-search-input';
import { useNguoiDungHienTai } from '@/hooks/use-nguoi-dung-hien-tai';
import {
  layDanhSachPhimTat,
  useLaMacOs,
  type ToHopPhim,
} from '@/lib/keyboard-shortcuts';
import { cn } from '@/lib/utils';

function boDauTimKiem(raw: string): string {
  return raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
}

function NhanToHopPhim({ toHop }: { toHop: ToHopPhim }) {
  if (toHop.kieuKetNoi === 'to-hop') {
    return (
      <Kbd
        tone="subtle"
        pill
        className="inline-flex min-h-[24px] items-center gap-1 px-2.5 text-[var(--text-primary)]"
      >
        {toHop.phim.map((k, idx) => (
          <Fragment key={`${k}-${idx}`}>
            {idx > 0 ? (
              <span className="opacity-55" aria-hidden="true">
                +
              </span>
            ) : null}
            <span>{k}</span>
          </Fragment>
        ))}
      </Kbd>
    );
  }

  return (
    <span className="inline-flex items-center gap-1">
      {toHop.phim.map((k, idx) => (
        <Fragment key={`${k}-${idx}`}>
          {idx > 0 && toHop.kieuKetNoi === 'chuoi' ? (
            <span className="text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-70">
              rồi
            </span>
          ) : null}
          {k === '…' ? (
            <span className="px-0.5 text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-70">
              …
            </span>
          ) : (
            <Kbd
              tone="subtle"
              pill
              className="min-h-[24px] min-w-[26px] px-2 text-[var(--text-primary)]"
            >
              {k}
            </Kbd>
          )}
        </Fragment>
      ))}
    </span>
  );
}

function BangPhimTatNoiDung() {
  const laMacOs = useLaMacOs();
  const { coQuyen, laCheDoHienKhoa } = useNguoiDungHienTai();
  const [tuKhoa, setTuKhoa] = useState('');

  const nhomHienThi = useMemo(() => {
    const q = boDauTimKiem(tuKhoa.trim());
    return layDanhSachPhimTat(laMacOs ? '⌘' : 'Ctrl')
      .map((nhom) => {
        const tieuDeKhop = q ? boDauTimKiem(nhom.tieuDe).includes(q) : true;
        const muc = nhom.muc.filter((item) => {
          if (item.quyen && !coQuyen(item.quyen) && !laCheDoHienKhoa) return false;
          if (!q || tieuDeKhop) return true;
          const chuoiPhim = [
            item.phim.join(' '),
            item.phim.join('+'),
            ...(item.thayThe?.flatMap((t) => [t.phim.join(' '), t.phim.join('+')]) ?? []),
          ].join(' ');
          const nguon = boDauTimKiem(`${item.moTa} ${item.tuKhoa ?? ''} ${chuoiPhim}`);
          return nguon.includes(q);
        });
        return { ...nhom, muc };
      })
      .filter((nhom) => nhom.muc.length > 0);
  }, [coQuyen, laCheDoHienKhoa, laMacOs, tuKhoa]);

  return (
    <div className="mac-scroll-clean min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 pb-5 pt-[60px] [scroll-padding-bottom:24px] [scroll-padding-top:64px] sm:px-6 sm:pb-6 sm:pt-[62px]">
      <MacSearchInput
        value={tuKhoa}
        onValueChange={setTuKhoa}
        phimTatTimKiem={false}
        placeholder="Tìm phím tắt hoặc chức năng..."
        aria-label="Tìm phím tắt"
        className="w-full sm:w-full"
      />

      {nhomHienThi.length === 0 ? (
        <div className="rounded-[var(--radius-card-sheet)] bg-[var(--right-sheet-card-bg)] px-4 py-8 text-center">
          <p className="text-[length:var(--text-label)] font-medium text-[var(--text-primary)]">
            Không tìm thấy phím tắt phù hợp
          </p>
          <p className="mt-1 text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-75">
            Thử tìm theo tên trang, hành động (ví dụ: tìm kiếm, cài đặt, 3D) hoặc tên phím.
          </p>
        </div>
      ) : (
        <div className="space-y-[var(--seg-section-gap)]">
          {nhomHienThi.map((nhom) => (
            <section key={nhom.tieuDe} className="flex flex-col gap-[var(--seg-heading-gap)]">
              <h3 className="px-[var(--seg-heading-px)] text-[length:var(--seg-heading-size)] font-semibold leading-snug tracking-[-0.015em] text-[var(--primary)]">
                {nhom.tieuDe}
              </h3>
              <ul className="divide-y divide-[var(--border)] overflow-hidden rounded-[var(--radius-card-sheet)] bg-[var(--right-sheet-card-bg)]">
                {nhom.muc.map((item) => {
                  const biKhoa = Boolean(item.quyen && !coQuyen(item.quyen));
                  const tatCaToHop: ToHopPhim[] = [
                    { phim: item.phim, kieuKetNoi: item.kieuKetNoi },
                    ...(item.thayThe ?? []),
                  ];
                  return (
                    <li
                      key={`${nhom.tieuDe}-${item.phim.join('-')}-${item.moTa}`}
                      className={cn(
                        'flex min-h-[44px] items-center justify-between gap-4 px-4 py-3 text-[length:var(--text-caption)] leading-snug',
                        biKhoa && 'opacity-70',
                      )}
                    >
                      <span className="inline-flex min-w-0 items-center gap-1.5 font-medium text-[var(--text-primary)] [overflow-wrap:anywhere]">
                        {biKhoa ? (
                          <Lock
                            className="h-3.5 w-3.5 shrink-0 text-[var(--text-primary)]"
                            aria-hidden="true"
                          />
                        ) : null}
                        <span>
                          {item.moTa}
                          {biKhoa ? <span className="sr-only"> (Chưa được cấp quyền)</span> : null}
                        </span>
                      </span>

                      <span className="flex shrink-0 flex-col items-end gap-1.5">
                        {tatCaToHop.map((toHop, idx) => (
                          <NhanToHopPhim key={idx} toHop={toHop} />
                        ))}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}

export function BangPhimTatDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const sessionKey = useDialogSessionKey(open, 'bang-phim-tat');

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        khongTruotPhai
        className="khong-in relative flex max-w-[var(--popup-w-form-md)] flex-col overflow-hidden p-0"
      >
        <DialogScrollEdge viTri="top" />
        <DialogHeader className="pointer-events-none absolute inset-x-0 top-0 z-20 mb-0 px-4 pb-2 pt-3.5 pr-12 sm:px-4 sm:pt-3.5 sm:pr-12">
          <DialogTitle className="flex items-center gap-2">
            <Keyboard className="h-4 w-4 shrink-0 text-[var(--text-primary)]" aria-hidden="true" />
            Phím tắt
          </DialogTitle>
          <DialogDescription className="sr-only">
            Danh sách phím tắt điều hướng và thao tác nhanh trên toàn hệ thống QLHT-IT.
          </DialogDescription>
        </DialogHeader>

        <BangPhimTatNoiDung key={sessionKey} />
      </DialogContent>
    </Dialog>
  );
}

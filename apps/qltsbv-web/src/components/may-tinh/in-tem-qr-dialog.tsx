'use client';

import type { MayTinhListItem } from '@qltsbv/types';
import QRCode from 'qrcode';
import { useEffect, useState } from 'react';
import { Printer } from '@/components/icons/qltsbv-icons';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogScrollEdge,
  DialogTitle,
} from '@/components/ui/dialog';
import { boGhiChuNgoac, dinhDangSo } from '@/lib/format';

interface TemQrData {
  maTaiSan: string;
  tenMay: string;
  tenKhoaPhong: string;
  dataUrl: string;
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
  const [kichThuoc, setKichThuoc] = useState<'nho' | 'vua' | 'lon'>('vua');
  const [temList, setTemList] = useState<TemQrData[]>([]);

  useEffect(() => {
    if (!open) return;
    document.documentElement.dataset.printMode = 'tem-qr';
    return () => {
      if (document.documentElement.dataset.printMode === 'tem-qr') {
        delete document.documentElement.dataset.printMode;
      }
    };
  }, [open]);

  useEffect(() => {
    if (!open || danhSachMay.length === 0) return;
    let active = true;
    const sizePx = kichThuoc === 'nho' ? 88 : kichThuoc === 'vua' ? 116 : 148;

    // QR Code chi chua ma tai san dinh danh — khong chua mat khau, IP noi bo hay du lieu nhay cam
    Promise.all(
      danhSachMay.map(async (m) => ({
        maTaiSan: m.maTaiSan,
        tenMay: boGhiChuNgoac(m.tenMay),
        tenKhoaPhong: boGhiChuNgoac(m.tenKhoaPhong),
        dataUrl: await QRCode.toDataURL(`QLTSBV:${m.maTaiSan}`, {
          width: sizePx,
          margin: 1,
          errorCorrectionLevel: 'M',
        }),
      })),
    ).then((items) => {
      if (active) setTemList(items);
    });

    return () => {
      active = false;
    };
  }, [open, danhSachMay, kichThuoc]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="khung-in-tem-qr relative flex max-w-[700px] flex-col overflow-hidden p-0 print:static print:translate-x-0 print:translate-y-0">
        <DialogScrollEdge viTri="top" className="h-[104px] sm:h-[88px]" />
        <DialogHeader className="khong-in pointer-events-none absolute inset-x-0 top-0 z-20 mb-0 px-4 pb-2.5 pt-3.5 pr-12 sm:px-4 sm:pt-3.5 sm:pr-12">
          <DialogTitle>In tem QR Code tài sản ({dinhDangSo(danhSachMay.length)} tem)</DialogTitle>
          <DialogDescription>
            Mã QR chỉ chứa mã tài sản định danh QLTSBV — không chứa địa chỉ IP nội bộ hoặc dữ liệu
            nhạy cảm.
          </DialogDescription>
        </DialogHeader>

        <div className="mac-scroll-clean min-h-0 flex-1 overflow-y-auto overscroll-contain px-3.5 pb-[112px] pt-[92px] [scroll-padding-bottom:118px] [scroll-padding-top:98px] sm:px-4 sm:pb-[74px] sm:pt-[70px]">
          <div
            data-size={kichThuoc}
            className="luoi-tem-qr grid grid-cols-1 gap-2 sm:grid-cols-2 sm:gap-2.5 md:grid-cols-3"
          >
            {temList.map((t) => (
              <div
                key={t.maTaiSan}
                className="the-tem-qr flex min-w-0 w-full items-center gap-2.5 overflow-hidden rounded-[var(--radius-8)] bg-[var(--bg-inset)] p-2.5 text-[var(--text-primary)] print:bg-white print:text-[#1D1D1F]"
              >
                <span className="shrink-0 overflow-hidden rounded-[6px] bg-white p-1 print:p-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={t.dataUrl}
                    alt={`Tem QR ${t.maTaiSan}`}
                    width={kichThuoc === 'nho' ? 68 : kichThuoc === 'vua' ? 84 : 104}
                    height={kichThuoc === 'nho' ? 68 : kichThuoc === 'vua' ? 84 : 104}
                    className="block max-w-[80px] sm:max-w-none h-auto"
                  />
                </span>
                <div className="min-w-0 flex-1 space-y-0.5">
                  <p className="truncate text-xs font-bold uppercase tracking-wider text-[var(--text-primary)] print:text-[#1D1D1F]">
                    BỆNH VIỆN · QLTSBV
                  </p>
                  <p title={t.maTaiSan} className="truncate font-mono text-xs font-bold">
                    {t.maTaiSan}
                  </p>
                  <p title={t.tenMay} className="truncate text-xs font-medium">
                    {t.tenMay}
                  </p>
                  <p title={t.tenKhoaPhong} className="truncate text-xs text-[var(--text-secondary)] print:text-[#515154]">
                    {t.tenKhoaPhong}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <DialogScrollEdge viTri="bottom" className="h-[112px] sm:h-[76px]" />
        <div className="khong-in pointer-events-none absolute inset-x-0 bottom-0 z-20 px-3.5 pb-3.5 pt-4 sm:px-4">
          <div className="pointer-events-auto flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
            <div className="flex flex-col gap-1.5 text-xs sm:flex-row sm:items-center sm:gap-2">
              <span className="font-medium text-[var(--text-secondary)]">Kích thước tem</span>
              <div
                role="radiogroup"
                aria-label="Chọn kích thước tem QR"
                className="grid grid-cols-3 rounded-full bg-[var(--bg-control)] p-0.5 sm:inline-flex sm:items-center"
              >
                {(['nho', 'vua', 'lon'] as const).map((sz, idx, arr) => {
                  const dangChon = kichThuoc === sz;
                  return (
                    <button
                      key={sz}
                      type="button"
                      role="radio"
                      aria-checked={dangChon}
                      tabIndex={dangChon ? 0 : -1}
                      onClick={() => setKichThuoc(sz)}
                      onKeyDown={(e) => {
                        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
                          e.preventDefault();
                          const nextIdx = (idx + 1) % arr.length;
                          const next = arr[nextIdx];
                          if (next) setKichThuoc(next);
                          const radios = e.currentTarget.parentElement?.querySelectorAll<HTMLElement>('[role="radio"]');
                          radios?.[nextIdx]?.focus();
                        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
                          e.preventDefault();
                          const prevIdx = (idx - 1 + arr.length) % arr.length;
                          const prev = arr[prevIdx];
                          if (prev) setKichThuoc(prev);
                          const radios = e.currentTarget.parentElement?.querySelectorAll<HTMLElement>('[role="radio"]');
                          radios?.[prevIdx]?.focus();
                        }
                      }}
                      className={
                        dangChon
                          ? 'inline-flex min-h-[36px] flex-col items-center justify-center rounded-full bg-[var(--bg-canvas)] px-2.5 py-1 text-xs font-semibold text-[var(--text-primary)] shadow-[var(--shadow-track-thumb)] transition-[background-color,color,transform] duration-150 ease-[var(--ease-out)] active:scale-[0.97] cursor-pointer dark:bg-[var(--apple-gray-4)] sm:min-h-[28px] sm:flex-row sm:gap-1 sm:px-2.5'
                          : 'inline-flex min-h-[36px] flex-col items-center justify-center rounded-full px-2.5 py-1 text-xs font-medium text-[var(--text-secondary)] transition-[background-color,color,transform] duration-150 ease-[var(--ease-out)] hover:text-[var(--text-primary)] active:scale-[0.97] cursor-pointer sm:min-h-[28px] sm:flex-row sm:gap-1 sm:px-2.5'
                      }
                    >
                      <span>{sz === 'nho' ? 'Nhỏ' : sz === 'vua' ? 'Vừa' : 'Lớn'}</span>
                      <span className="text-xs font-normal opacity-75">
                        {sz === 'nho' ? '(40×25)' : sz === 'vua' ? '(60×40)' : '(80×50)'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
            <Button
              type="button"
              onClick={() => window.print()}
              className="w-full font-semibold shadow-[var(--shadow-glass)] sm:w-auto sm:min-h-[32px] sm:min-w-[124px] sm:py-1.5 sm:text-[13px]"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              In tem ngay
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

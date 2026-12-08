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
      <DialogContent className="khung-in-tem-qr max-w-3xl print:static print:translate-x-0 print:translate-y-0">
        <DialogHeader className="khong-in">
          <DialogTitle>In tem QR Code tài sản ({dinhDangSo(danhSachMay.length)} tem)</DialogTitle>
          <DialogDescription>
            Mã QR chỉ chứa mã tài sản định danh QLTSBV — không chứa địa chỉ IP nội bộ hoặc dữ liệu
            nhạy cảm.
          </DialogDescription>
        </DialogHeader>

        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between khong-in">
          <div className="flex flex-col gap-1.5 text-xs sm:flex-row sm:flex-wrap sm:items-center sm:gap-2">
            <span className="font-medium text-[var(--text-secondary)]">Kích thước tem:</span>
            <div className="grid grid-cols-3 gap-1.5 sm:flex sm:flex-wrap sm:items-center sm:gap-2">
              {(['nho', 'vua', 'lon'] as const).map((sz) => (
                <Button
                  key={sz}
                  type="button"
                  size="sm"
                  variant={kichThuoc === sz ? 'primary' : 'outline'}
                  onClick={() => setKichThuoc(sz)}
                  className="h-auto flex-col gap-0 px-2 py-1.5 sm:flex-row sm:gap-1 sm:px-3 sm:py-1.5"
                >
                  <span>{sz === 'nho' ? 'Nhỏ' : sz === 'vua' ? 'Vừa' : 'Lớn'}</span>
                  <span className="text-xs opacity-80">
                    {sz === 'nho' ? '(40×25)' : sz === 'vua' ? '(60×40)' : '(80×50)'}
                  </span>
                </Button>
              ))}
            </div>
          </div>
          <Button type="button" onClick={() => window.print()} className="w-full sm:w-auto">
            <Printer className="h-4 w-4" aria-hidden="true" />
            In tem ngay
          </Button>
        </div>

        <div
          data-size={kichThuoc}
          className="luoi-tem-qr grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-3 md:grid-cols-3"
        >
          {temList.map((t) => (
            <div
              key={t.maTaiSan}
              className="the-tem-qr flex min-w-0 w-full items-center gap-3 overflow-hidden rounded-[var(--radius-6)] border border-[var(--border-strong)] bg-white p-3 text-[#1D1D1F]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={t.dataUrl}
                alt={`Tem QR ${t.maTaiSan}`}
                width={kichThuoc === 'nho' ? 68 : kichThuoc === 'vua' ? 84 : 104}
                height={kichThuoc === 'nho' ? 68 : kichThuoc === 'vua' ? 84 : 104}
                className="shrink-0 max-w-[88px] sm:max-w-none h-auto"
              />
              <div className="min-w-0 flex-1 space-y-0.5">
                <p className="truncate text-xs font-bold uppercase tracking-wider text-[#1D1D1F]">
                  BỆNH VIỆN · QLTSBV
                </p>
                <p title={t.maTaiSan} className="truncate font-mono text-xs font-bold">
                  {t.maTaiSan}
                </p>
                <p title={t.tenMay} className="truncate text-xs font-medium">
                  {t.tenMay}
                </p>
                <p title={t.tenKhoaPhong} className="truncate text-xs text-[#1D1D1F]">
                  {t.tenKhoaPhong}
                </p>
              </div>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}

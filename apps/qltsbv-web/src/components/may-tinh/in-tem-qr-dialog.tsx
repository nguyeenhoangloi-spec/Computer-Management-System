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
    if (!open || danhSachMay.length === 0) return;
    let active = true;
    const sizePx = kichThuoc === 'nho' ? 88 : kichThuoc === 'vua' ? 116 : 148;

    // QR Code chi chua ma tai san dinh danh — khong chua mat khau, IP noi bo hay du lieu nhay cam
    Promise.all(
      danhSachMay.map(async (m) => ({
        maTaiSan: m.maTaiSan,
        tenMay: m.tenMay,
        tenKhoaPhong: m.tenKhoaPhong,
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
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>In tem QR Code tài sản ({danhSachMay.length} tem)</DialogTitle>
          <DialogDescription>
            Mã QR chỉ chứa mã tài sản định danh QLTSBV — không chứa địa chỉ IP nội bộ hoặc dữ liệu
            nhạy cảm.
          </DialogDescription>
        </DialogHeader>

        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 khong-in">
          <div className="flex items-center gap-2 text-xs">
            <span>Kích thước tem:</span>
            {(['nho', 'vua', 'lon'] as const).map((sz) => (
              <Button
                key={sz}
                type="button"
                size="sm"
                variant={kichThuoc === sz ? 'primary' : 'outline'}
                onClick={() => setKichThuoc(sz)}
              >
                {sz === 'nho' ? 'Nhỏ (40×25mm)' : sz === 'vua' ? 'Vừa (60×40mm)' : 'Lớn (80×50mm)'}
              </Button>
            ))}
          </div>
          <Button type="button" onClick={() => window.print()}>
            <Printer className="h-4 w-4" />
            In tem ngay
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3">
          {temList.map((t) => (
            <div
              key={t.maTaiSan}
              className="flex items-center gap-3 rounded-[var(--radius-6)] border border-[var(--border-strong)] bg-white p-3 text-slate-900"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={t.dataUrl}
                alt={`Tem QR ${t.maTaiSan}`}
                width={kichThuoc === 'nho' ? 68 : kichThuoc === 'vua' ? 84 : 104}
                height={kichThuoc === 'nho' ? 68 : kichThuoc === 'vua' ? 84 : 104}
                className="shrink-0"
              />
              <div className="min-w-0 space-y-0.5">
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#0E6B45]">
                  BỆNH VIỆN · QLTSBV
                </p>
                <p className="font-mono text-xs font-bold">{t.maTaiSan}</p>
                <p className="truncate text-[11px] font-medium">{t.tenMay}</p>
                <p className="truncate text-[10px] text-slate-600">{t.tenKhoaPhong}</p>
              </div>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}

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
import {
  MacSegmentedControl,
  lopChuyenTab,
  useHuongChuyenTab,
} from '@/components/ui/segmented-control';
import { boGhiChuNgoac, dinhDangSo } from '@/lib/format';
import { cn } from '@/lib/utils';

interface TemQrData {
  maTaiSan: string;
  tenMay: string;
  tenKhoaPhong: string;
  dataUrl: string;
}

const THU_TU_KICH_THUOC_QR = ['nho', 'vua', 'lon'] as const;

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
  const huongKichThuoc = useHuongChuyenTab(kichThuoc, THU_TU_KICH_THUOC_QR);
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
        dataUrl: await QRCode.toDataURL(`QLHT-IT:${m.maTaiSan}`, {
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
      <DialogContent khongTruotPhai cheDoMobile="full" className="khung-in-tem-qr relative flex max-w-[700px] flex-col overflow-hidden p-0 print:static print:translate-x-0 print:translate-y-0">
        <DialogScrollEdge viTri="top" />
        <DialogHeader className="khong-in pointer-events-none absolute inset-x-0 top-0 z-20 mb-0 px-4 pb-2 pt-3.5 pr-12 sm:px-4 sm:pt-3.5 sm:pr-12">
          <DialogTitle>In tem QR ({dinhDangSo(danhSachMay.length)} máy tính)</DialogTitle>
          <DialogDescription className="sr-only">
            Mã QR chỉ chứa mã tài sản định danh — không chứa địa chỉ IP nội bộ hoặc dữ liệu nhạy
            cảm.
          </DialogDescription>
        </DialogHeader>

        <div className="mac-scroll-clean min-h-0 flex-1 overflow-y-auto overscroll-contain px-3.5 pb-[112px] pt-[48px] [scroll-padding-bottom:118px] [scroll-padding-top:56px] sm:px-4 sm:pb-[74px]">
          <div
            key={kichThuoc}
            data-size={kichThuoc}
            className={cn(
              'luoi-tem-qr grid grid-cols-1 gap-2 sm:grid-cols-2 sm:gap-2.5 md:grid-cols-3',
              lopChuyenTab(huongKichThuoc, { boFadeBanDau: true }),
            )}
          >
            {temList.map((t) => (
              <div
                key={t.maTaiSan}
                className="the-tem-qr flex min-w-0 w-full items-center gap-2.5 overflow-hidden rounded-[var(--radius-8)] bg-[var(--bg-inset)] p-2.5 text-[var(--text-primary)] print:bg-white"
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
                  <p className="truncate text-[length:var(--text-caption)] font-medium uppercase tracking-wider text-[var(--text-primary)]">
                    Bệnh viện ĐH Nam Cần Thơ
                  </p>
                  <p title={t.maTaiSan} className="truncate font-mono text-[length:var(--text-caption)] font-medium">
                    {t.maTaiSan}
                  </p>
                  <p title={t.tenMay} className="truncate text-[length:var(--text-caption)] font-medium">
                    {t.tenMay}
                  </p>
                  <p title={t.tenKhoaPhong} className="truncate text-[length:var(--text-caption)] text-[var(--text-primary)]">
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
            <div className="flex flex-col gap-1.5 text-[length:var(--text-caption)] sm:flex-row sm:items-center sm:gap-2">
              <span className="shrink-0 font-medium text-[var(--text-primary)]">Kích thước tem</span>
              <MacSegmentedControl
                nhanAria="Chọn kích thước tem QR"
                giaTri={kichThuoc}
                onChange={setKichThuoc}
                size="sm"
                cuonNgang
                danhSach={[
                  { giaTri: 'nho', nhan: 'Nhỏ' },
                  { giaTri: 'vua', nhan: 'Vừa' },
                  { giaTri: 'lon', nhan: 'Lớn' },
                ]}
              />
            </div>
            <Button
              type="button"
              onClick={() => window.print()}
              className="w-full sm:w-auto sm:min-h-[32px] sm:min-w-[124px] sm:py-1.5 sm:text-[length:var(--text-control)]"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              In tem QR
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

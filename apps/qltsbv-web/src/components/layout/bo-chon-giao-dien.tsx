'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { MyDncAppIcon, MyDncIcon, type MyDncAppIconId } from '@/components/ui/mydnc-icon';
import { cn } from '@/lib/utils';
import {
  NHAN_BO_BIEU_TUONG,
  NHAN_KIEU_KINH_HOP_THOAI,
  NHAN_MUC_HIEU_UNG,
  THU_TU_KIEU_KINH_HOP_THOAI,
  useGiaoDienStore,
  type BoBieuTuongGiaoDien,
  type KieuKinhHopThoai,
  type MucHieuUngGiaoDien,
} from '@/stores/giao-dien.store';

/** 5 mẫu biểu tượng xem trước đại diện dùng đúng bộ hệ thống (không viền SVG vỡ góc ở 1× DPR) */
const MAU_BIEU_TUONG_XEM_TRUOC: readonly MyDncAppIconId[] = [
  'hoan-tat-thu-hoi',
  'nhan-vien',
  'may-chu-hoat-dong',
  'het-han',
  'xoa-thung-rac',
];

const CAC_BO_BIEU_TUONG: readonly BoBieuTuongGiaoDien[] = ['kinh-mo', 'toi-gian'];

const SLUG_KINH_HOP_THOAI: Record<KieuKinhHopThoai, 'mac-dinh' | 'kinh-trang' | 'xanh-ngoc'> = {
  'mac-dinh': 'mac-dinh',
  'kinh-trong': 'kinh-trang',
  'kinh-xanh-ngoc': 'xanh-ngoc',
};

const CAC_MUC_HIEU_UNG: readonly {
  muc: MucHieuUngGiaoDien;
  slug: 'toi-gian' | 'can-bang' | 'day-du';
  nhanDoc: string;
}[] = [
  {
    muc: 0,
    slug: 'toi-gian',
    nhanDoc: 'Tối giản, chuyển ngay, không dùng kính mờ',
  },
  {
    muc: 1,
    slug: 'can-bang',
    nhanDoc: 'Cân bằng, trượt mượt trên nền đặc',
  },
  {
    muc: 2,
    slug: 'day-du',
    nhanDoc: 'Đầy đủ, chuyển động mượt và kính mờ',
  },
];

function useSanSangChuyenDong(): boolean {
  const [sanSang, setSanSang] = useState(false);

  useEffect(() => {
    let raf2 = 0;
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => setSanSang(true));
    });
    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
    };
  }, []);

  return sanSang;
}

/**
 * Bộ chọn Bộ biểu tượng gồm nhãn trái + dải 5 mẫu minh họa + dấu tròn chọn bên phải:
 * - Hàng 1: Kính mờ (33px)
 * - Hàng 2: Nét hai màu (25px)
 */
export function BoChonBieuTuong({ className }: { className?: string }) {
  const headingId = useId();
  const radioName = useId();
  const boBieuTuong = useGiaoDienStore((s) => s.boBieuTuong);
  const setBoBieuTuong = useGiaoDienStore((s) => s.setBoBieuTuong);
  const sanSang = useSanSangChuyenDong();

  return (
    <section
      aria-labelledby={headingId}
      data-ap-ready={sanSang ? 'yes' : 'no'}
      className={cn('qlht-ap-scope', className)}
    >
      <h3 id={headingId} className="qlht-gd-heading">
        Bộ biểu tượng
      </h3>

      <div
        role="radiogroup"
        aria-labelledby={headingId}
        data-icon-pack={boBieuTuong}
        className="qlht-ap-icons"
      >
        {CAC_BO_BIEU_TUONG.map((bo) => {
          const info = NHAN_BO_BIEU_TUONG[bo];
          const dangChon = boBieuTuong === bo;
          return (
            <label
              key={bo}
              title={`${info.ten} — ${info.moTa}`}
              className="qlht-ap-icon-choice"
            >
              <input
                type="radio"
                name={radioName}
                value={bo}
                checked={dangChon}
                aria-label={`${info.ten}. ${info.moTa}`}
                onChange={() => setBoBieuTuong(bo)}
              />
              <span className={cn('qlht-ap-icon-row', `qlht-ap-icon-row-${bo}`)}>
                <span className="qlht-ap-icon-label">{info.ten}</span>
                <span aria-hidden="true" className="qlht-ap-icon-strip">
                  {MAU_BIEU_TUONG_XEM_TRUOC.map((iconId) => (
                    <span key={iconId} className="qlht-ap-icon-slot">
                      {bo === 'kinh-mo' ? (
                        <MyDncAppIcon
                          id={iconId}
                          size={33}
                          variant="co-nen"
                          theoCaiDat={false}
                          className="qlht-ap-preview-tile"
                        />
                      ) : (
                        <MyDncIcon
                          id={iconId}
                          size={25}
                          className="qlht-ap-preview-line"
                        />
                      )}
                    </span>
                  ))}
                </span>
                <span className="qlht-ap-mark" aria-hidden="true" />
              </span>
            </label>
          );
        })}
      </div>
    </section>
  );
}

/**
 * Bộ chọn 3 kiểu chất liệu nền / kính mờ hộp thoại:
 * - Mặc định (chuẩn hệ thống)
 * - Kính trắng (lớp kính trắng trung tính bóng nổi)
 * - Kính xanh ngọc (lớp kính mờ ánh xanh ngọc dịu theo bộ nhận diện QLHT-IT)
 */
export function BoChonKinhHopThoai({ className }: { className?: string }) {
  const headingId = useId();
  const radioName = useId();
  const kieuKinhHopThoai = useGiaoDienStore((s) => s.kieuKinhHopThoai);
  const setKieuKinhHopThoai = useGiaoDienStore((s) => s.setKieuKinhHopThoai);
  const sanSang = useSanSangChuyenDong();
  const chiSoChon = Math.max(0, THU_TU_KIEU_KINH_HOP_THOAI.indexOf(kieuKinhHopThoai));

  return (
    <section
      aria-labelledby={headingId}
      data-ap-ready={sanSang ? 'yes' : 'no'}
      className={cn('qlht-ap-scope', className)}
    >
      <h3 id={headingId} className="qlht-gd-heading">
        Hiệu ứng kính mờ
      </h3>

      <div
        role="radiogroup"
        aria-labelledby={headingId}
        data-fx-level={String(chiSoChon)}
        data-popup-glass-picker={kieuKinhHopThoai}
        className="qlht-ap-fx-grid"
      >
        {THU_TU_KIEU_KINH_HOP_THOAI.map((kieu) => {
          const info = NHAN_KIEU_KINH_HOP_THOAI[kieu];
          const slug = SLUG_KINH_HOP_THOAI[kieu];
          const dangChon = kieuKinhHopThoai === kieu;
          return (
            <label
              key={kieu}
              title={`${info.ten} — ${info.moTa}`}
              className="qlht-ap-fx-tile"
            >
              <input
                type="radio"
                name={radioName}
                value={kieu}
                checked={dangChon}
                aria-label={`${info.ten}. ${info.moTa}`}
                onChange={() => setKieuKinhHopThoai(kieu)}
              />
              <span className="qlht-ap-fx-face">
                <span aria-hidden="true" className="qlht-ap-fx-art">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`/brand/giao-dien/preview/hieu-ung-kinh/sang/${slug}.svg`}
                    alt=""
                    width={100}
                    height={66}
                    decoding="async"
                    draggable={false}
                    className="mac-theme-img-light qlht-ap-fx-img"
                  />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`/brand/giao-dien/preview/hieu-ung-kinh/toi/${slug}.svg`}
                    alt=""
                    width={100}
                    height={66}
                    decoding="async"
                    draggable={false}
                    className="mac-theme-img-dark qlht-ap-fx-img"
                  />
                </span>
                <span className="qlht-ap-fx-caption">{info.tenNgan}</span>
              </span>
            </label>
          );
        })}
      </div>
    </section>
  );
}

/**
 * Bộ chọn 3 mức Hiệu ứng giao diện dạng thẻ minh họa 96×66px + nút "Xem thử"
 * mở hộp thoại thực tế theo đúng cấu hình hiệu ứng & vị trí mở hiện hành.
 */
export function BoChonHieuUngGiaoDien({ className }: { className?: string }) {
  const headingId = useId();
  const radioName = useId();
  const mucHieuUng = useGiaoDienStore((s) => s.mucHieuUng);
  const setMucHieuUng = useGiaoDienStore((s) => s.setMucHieuUng);
  const bangTruotPhai = useGiaoDienStore((s) => s.bangTruotPhai);
  const boBieuTuong = useGiaoDienStore((s) => s.boBieuTuong);
  const kieuKinhHopThoai = useGiaoDienStore((s) => s.kieuKinhHopThoai);
  const [moXemThu, setMoXemThu] = useState(false);
  const sanSang = useSanSangChuyenDong();
  const nutXemThuRef = useRef<HTMLButtonElement | null>(null);

  const infoBieuTuong = NHAN_BO_BIEU_TUONG[boBieuTuong];
  const infoHieuUng = NHAN_MUC_HIEU_UNG[mucHieuUng];
  const infoKinhHopThoai = NHAN_KIEU_KINH_HOP_THOAI[kieuKinhHopThoai];

  return (
    <section
      aria-labelledby={headingId}
      data-ap-ready={sanSang ? 'yes' : 'no'}
      data-ap-place={bangTruotPhai ? 'right' : 'center'}
      className={cn('qlht-ap-scope', className)}
    >
      <div className="qlht-gd-heading-row">
        <h3 id={headingId} className="qlht-gd-heading qlht-gd-heading-inline">
          Hiệu ứng giao diện
        </h3>
        <button
          ref={nutXemThuRef}
          type="button"
          aria-haspopup="dialog"
          onClick={() => setMoXemThu(true)}
          className="qlht-ap-try-btn"
        >
          <span>Xem thử</span>
        </button>
      </div>

      <div
        role="radiogroup"
        aria-labelledby={headingId}
        data-fx-level={String(mucHieuUng)}
        className="qlht-ap-fx-grid"
      >
        {CAC_MUC_HIEU_UNG.map(({ muc, slug, nhanDoc }) => {
          const info = NHAN_MUC_HIEU_UNG[muc];
          const dangChon = mucHieuUng === muc;
          return (
            <label
              key={muc}
              title={`${info.ten} — ${info.moTa}`}
              className="qlht-ap-fx-tile"
            >
              <input
                type="radio"
                name={radioName}
                value={String(muc)}
                checked={dangChon}
                aria-label={nhanDoc}
                onChange={() => setMucHieuUng(muc)}
              />
              <span className="qlht-ap-fx-face">
                <span aria-hidden="true" className="qlht-ap-fx-art">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`/brand/giao-dien/preview/hieu-ung/sang/${slug}.svg`}
                    alt=""
                    width={100}
                    height={66}
                    decoding="async"
                    draggable={false}
                    className="mac-theme-img-light qlht-ap-fx-img"
                  />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`/brand/giao-dien/preview/hieu-ung/toi/${slug}.svg`}
                    alt=""
                    width={100}
                    height={66}
                    decoding="async"
                    draggable={false}
                    className="mac-theme-img-dark qlht-ap-fx-img"
                  />
                </span>
                <span className="qlht-ap-fx-caption">{info.ten}</span>
              </span>
            </label>
          );
        })}
      </div>

      <Dialog open={moXemThu} onOpenChange={setMoXemThu}>
        <DialogContent
          anNutDong
          className="max-w-[356px]"
          onCloseAutoFocus={(e) => {
            e.preventDefault();
            nutXemThuRef.current?.focus({ preventScroll: true });
          }}
        >
          <DialogHeader className="mb-4 pr-0">
            <DialogTitle>Tùy chọn hiện tại</DialogTitle>
            <DialogDescription className="sr-only">
              Xem thử trực tiếp hiệu ứng, bộ biểu tượng và vị trí mở hộp thoại hiện hành.
            </DialogDescription>
          </DialogHeader>

          <div className="mb-5 flex flex-col gap-[var(--seg-gap)] [&>*]:rounded-[var(--radius-seg-inner)] [&>*:first-child]:rounded-t-[var(--radius-8)] [&>*:last-child]:rounded-b-[var(--radius-8)]">
            <div
              className={cn(
                'flex min-h-[46px] flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 text-[length:var(--text-body)]',
                bangTruotPhai
                  ? 'bg-[var(--bg-subtle)] md:bg-[var(--bg-settings-cell)]'
                  : 'bg-[var(--bg-subtle)] md:bg-[var(--bg-inset)]',
              )}
            >
              <span className="text-[var(--text-primary)] opacity-70">Bộ biểu tượng</span>
              <span className="inline-flex items-center gap-2 font-semibold text-[var(--text-primary)]">
                <MyDncAppIcon id="hoan-tat-thu-hoi" size={22} />
                <span>{infoBieuTuong.ten}</span>
              </span>
            </div>
            <div
              className={cn(
                'flex min-h-[46px] flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 text-[length:var(--text-body)]',
                bangTruotPhai
                  ? 'bg-[var(--bg-subtle)] md:bg-[var(--bg-settings-cell)]'
                  : 'bg-[var(--bg-subtle)] md:bg-[var(--bg-inset)]',
              )}
            >
              <span className="text-[var(--text-primary)] opacity-70">Hiệu ứng</span>
              <strong className="font-semibold text-[var(--text-primary)]">{infoHieuUng.ten}</strong>
            </div>
            <div
              className={cn(
                'flex min-h-[46px] flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 text-[length:var(--text-body)]',
                bangTruotPhai
                  ? 'bg-[var(--bg-subtle)] md:bg-[var(--bg-settings-cell)]'
                  : 'bg-[var(--bg-subtle)] md:bg-[var(--bg-inset)]',
              )}
            >
              <span className="text-[var(--text-primary)] opacity-70">Vị trí mở</span>
              <strong className="font-semibold text-[var(--text-primary)]">
                {bangTruotPhai ? 'Cạnh phải' : 'Chính giữa'}
              </strong>
            </div>
            <div
              className={cn(
                'flex min-h-[46px] flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 text-[length:var(--text-body)]',
                bangTruotPhai
                  ? 'bg-[var(--bg-subtle)] md:bg-[var(--bg-settings-cell)]'
                  : 'bg-[var(--bg-subtle)] md:bg-[var(--bg-inset)]',
              )}
            >
              <span className="text-[var(--text-primary)] opacity-70">Hiệu ứng kính mờ</span>
              <strong className="font-semibold text-[var(--text-primary)]">
                {infoKinhHopThoai.ten}
              </strong>
            </div>
          </div>

          <Button
            type="button"
            variant="primary"
            size="lg"
            className="w-full rounded-full"
            onClick={() => setMoXemThu(false)}
          >
            Đóng
          </Button>
        </DialogContent>
      </Dialog>
    </section>
  );
}

'use client';

import {
  HAN_KHONG_HOAT_DONG_PHIEN_NGAY,
  NHAN_HAN_KHONG_HOAT_DONG_PHIEN,
  chuanHoaHanKhongHoatDongPhienNgay,
  type HanKhongHoatDongPhienNgay,
  type NguoiDungHienTai,
} from '@qltsbv/types';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useId, useRef, useState } from 'react';
import { thongBao } from '@/lib/thong-bao';
import { Loader2 } from '@/components/icons/qltsbv-icons';
import { NGUOI_DUNG_QUERY_KEY } from '@/hooks/use-nguoi-dung-hien-tai';
import { goiApi } from '@/lib/api-client';
import { dinhDangSo } from '@/lib/format';
import { cn } from '@/lib/utils';

interface KetQuaCapNhatHanPhien {
  hanKhongHoatDongPhienNgay: HanKhongHoatDongPhienNgay;
  soPhienCuDaThuHoi: number;
}

export function TheTuDongDangXuatPhienCu({
  hanHienTai,
  kieuKhung = 'ngan-cai-dat',
  onDaThuHoiPhienCu,
}: {
  hanHienTai?: number | null;
  kieuKhung?: 'ngan-cai-dat' | 'trang';
  onDaThuHoiPhienCu?: () => void;
}) {
  const queryClient = useQueryClient();
  const tieuDeId = useId();
  const moTaId = useId();
  const radioRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const requestSeqRef = useRef(0);

  const giaTriMayChu = chuanHoaHanKhongHoatDongPhienNgay(hanHienTai);
  const [giaTriLacQuan, setGiaTriLacQuan] = useState<HanKhongHoatDongPhienNgay | null>(null);
  const giaTriDangChon = giaTriLacQuan ?? giaTriMayChu;

  const capNhatMutation = useMutation({
    mutationFn: (payload: { hanMoi: HanKhongHoatDongPhienNgay; seq: number }) =>
      goiApi<KetQuaCapNhatHanPhien>('/xac-thuc/phien-dang-nhap/han-khong-hoat-dong', {
        method: 'PATCH',
        body: JSON.stringify({ hanKhongHoatDongPhienNgay: payload.hanMoi }),
      }),
    onSuccess: (res, variables) => {
      if (variables.seq !== requestSeqRef.current) return;
      setGiaTriLacQuan(null);
      queryClient.setQueryData<NguoiDungHienTai>(NGUOI_DUNG_QUERY_KEY, (prev) =>
        prev ? { ...prev, hanKhongHoatDongPhienNgay: res.hanKhongHoatDongPhienNgay } : prev,
      );
      if (res.soPhienCuDaThuHoi > 0) {
        onDaThuHoiPhienCu?.();
        void queryClient.invalidateQueries({ queryKey: ['xac-thuc', 'phien'] });
        thongBao.thanhCong(
          `Đã đặt tự động đăng xuất sau ${NHAN_HAN_KHONG_HOAT_DONG_PHIEN[res.hanKhongHoatDongPhienNgay]}.`,
          {
            description: `Đồng thời đã thu hồi ${dinhDangSo(res.soPhienCuDaThuHoi)} phiên cũ.`,
          },
        );
      } else {
        thongBao.thanhCong(
          `Đã đặt tự động đăng xuất phiên cũ sau ${NHAN_HAN_KHONG_HOAT_DONG_PHIEN[res.hanKhongHoatDongPhienNgay]}.`,
        );
      }
    },
    onError: (err, variables) => {
      if (variables.seq !== requestSeqRef.current) return;
      setGiaTriLacQuan(null);
      thongBao.loiApi(err, 'Không thể cập nhật thời hạn tự động đăng xuất.\nVui lòng thử lại.');
    },
  });

  function chonHan(hanMoi: HanKhongHoatDongPhienNgay) {
    if (hanMoi === giaTriDangChon) return;
    const seq = ++requestSeqRef.current;
    setGiaTriLacQuan(hanMoi);
    capNhatMutation.mutate({ hanMoi, seq });
  }

  function xuLyPhim(idx: number, e: React.KeyboardEvent<HTMLButtonElement>) {
    const tong = HAN_KHONG_HOAT_DONG_PHIEN_NGAY.length;
    let nextIdx: number | null = null;
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
      nextIdx = (idx + 1) % tong;
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
      nextIdx = (idx - 1 + tong) % tong;
    } else if (e.key === 'Home') {
      nextIdx = 0;
    } else if (e.key === 'End') {
      nextIdx = tong - 1;
    }
    if (nextIdx === null) return;
    e.preventDefault();
    const hanMoi = HAN_KHONG_HOAT_DONG_PHIEN_NGAY[nextIdx];
    if (hanMoi !== undefined) {
      chonHan(hanMoi);
      radioRefs.current[nextIdx]?.focus();
    }
  }

  const laNgan = kieuKhung === 'ngan-cai-dat';

  return (
    <section
      aria-labelledby={tieuDeId}
      className={cn(laNgan ? 'space-y-1.5' : 'space-y-2')}
    >
      <p
        id={tieuDeId}
        className={cn(
          laNgan
            ? 'px-3 text-[length:var(--text-label)] font-semibold leading-snug text-[var(--primary)]'
            : 'text-[length:var(--text-label)] font-semibold leading-snug text-[var(--primary)]',
        )}
      >
        Tự động đăng xuất phiên cũ
      </p>

      <div
        className={cn(
          laNgan
            ? 'rounded-[var(--radius-card-sheet)] bg-[var(--bg-settings-cell)] p-1.5'
            : 'mac-card p-2 sm:p-2.5',
        )}
      >
        <p
          id={moTaId}
          className="px-3 pb-1.5 pt-2.5 text-[length:var(--text-caption)] font-normal leading-snug text-[var(--text-primary)] opacity-75"
        >
          Nếu không hoạt động trong
        </p>

        <div
          role="radiogroup"
          aria-labelledby={tieuDeId}
          aria-describedby={moTaId}
          className="space-y-0.5"
        >
          {HAN_KHONG_HOAT_DONG_PHIEN_NGAY.map((soNgay, idx) => {
            const dangChon = giaTriDangChon === soNgay;
            const dangLuuMuc =
              capNhatMutation.isPending && capNhatMutation.variables?.hanMoi === soNgay;
            return (
              <button
                key={soNgay}
                ref={(el) => {
                  radioRefs.current[idx] = el;
                }}
                type="button"
                role="radio"
                aria-checked={dangChon}
                aria-busy={dangLuuMuc || undefined}
                tabIndex={dangChon ? 0 : -1}
                data-ripple="true"
                onClick={() => chonHan(soNgay)}
                onKeyDown={(e) => xuLyPhim(idx, e)}
                className={cn(
                  'mac-btn-glass-press flex min-h-[44px] w-full items-center gap-3.5 rounded-[var(--radius-6)] px-3 py-2 text-left text-[length:var(--text-body)] text-[var(--text-primary)] transition-[background-color,transform] duration-[var(--duration-fast)] ease-[var(--ease-out)] focus-visible:outline-none focus-visible:shadow-[var(--shadow-focus-inset)] cursor-pointer',
                  dangChon ? 'font-semibold' : 'font-normal',
                  laNgan
                    ? '[@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-settings-cell-hover)]'
                    : '[@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)]',
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    'relative inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors duration-[var(--duration-fast)] ease-[var(--ease-out)]',
                    dangChon
                      ? 'border-[var(--primary)]'
                      : 'border-[color-mix(in_srgb,var(--text-primary)_26%,transparent)]',
                  )}
                >
                  <span
                    className={cn(
                      'h-2.5 w-2.5 rounded-full bg-[var(--primary)] transition-[transform,opacity] duration-[var(--duration-fast)] ease-[var(--ease-out)] motion-reduce:transition-none',
                      dangChon ? 'scale-100 opacity-100' : 'scale-0 opacity-0',
                    )}
                  />
                </span>

                <span className="min-w-0 flex-1 leading-snug">
                  {NHAN_HAN_KHONG_HOAT_DONG_PHIEN[soNgay]}
                </span>

                {dangLuuMuc ? (
                  <Loader2
                    className="h-3.5 w-3.5 shrink-0 animate-spin text-[var(--primary)] opacity-75 motion-reduce:animate-none"
                    aria-hidden="true"
                  />
                ) : null}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

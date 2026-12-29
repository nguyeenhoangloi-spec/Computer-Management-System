'use client';

import { Skeleton } from '@/components/ui/empty-error-state';
import { SkeletonRegion } from '@/components/ui/skeleton-patterns';
import { cn } from '@/lib/utils';

const BUILDING_FLOOR_WIDTHS = [74, 84, 84, 84, 88, 92, 96, 100] as const;
const FLOATING_FLOOR_PILLS = [
  { codeW: 22, nameW: 96 },
  { codeW: 18, nameW: 84 },
  { codeW: 18, nameW: 92 },
  { codeW: 18, nameW: 88 },
  { codeW: 18, nameW: 98 },
  { codeW: 18, nameW: 86 },
  { codeW: 18, nameW: 94 },
  { codeW: 18, nameW: 90 },
  { codeW: 18, nameW: 82 },
  { codeW: 18, nameW: 96 },
  { codeW: 26, nameW: 88 },
] as const;
const FLOOR_TAB_WIDTHS = [42, 60, 44, 44, 44, 44, 44, 44, 44, 44, 44, 52] as const;
const ROOM_SPEC_ROWS: ReadonlyArray<{ labelW: number; valueW: string; full?: boolean }> = [
  { labelW: 56, valueW: '78%' },
  { labelW: 58, valueW: '72%' },
  { labelW: 34, valueW: '86%', full: true },
  { labelW: 36, valueW: '58%' },
  { labelW: 48, valueW: '74%' },
  { labelW: 72, valueW: '68%', full: true },
];

/**
 * Skeleton 1:1 cho Mô hình tòa nhà 3D (`MoHinhToaNha3D`) trên cả Desktop và Mobile:
 * - Thanh công cụ tìm kiếm + nút lọc tròn hiện đồng bộ ở cả Mobile (44px) & Desktop (40px)
 * - Khung sân khấu `.bv3d-stage` đúng chiều cao (`480px / sm:620px / lg:calc(100dvh-184px)`) không viền dư
 * - HUD góc trên phải (`Tổng thể | Tách tầng` + nút tùy chỉnh tròn) và góc dưới phải (`ThanhDieuKhienCamera3D`)
 * - Ngăn trượt phải chỉ xuất hiện khi có deep-link (`coPanelPhaiBanDau = true`) để khớp 100% trạng thái mặc định
 */
export function MoHinh3DSkeleton({
  coPanelPhaiBanDau = false,
  laCapSau = false,
  coLocKhoa = false,
  treHienThi = true,
  className,
}: {
  coPanelPhaiBanDau?: boolean;
  laCapSau?: boolean;
  coLocKhoa?: boolean;
  treHienThi?: boolean;
  className?: string;
}) {
  return (
    <SkeletonRegion
      treHienThi={treHienThi}
      ariaLabel="Đang tải mô hình tòa nhà 3D"
      className={cn('space-y-2.5', className)}
    >
      {/* Thanh công cụ: ThanhTimKiemThuGon3D bên trái + TableFilterButton tròn bên phải (hiện cả Mobile lẫn Desktop) */}
      <div className="flex items-center justify-between gap-2" aria-hidden="true">
        {laCapSau ? (
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <Skeleton className="h-[var(--control-h-touch)] w-[var(--control-h-touch)] shrink-0 rounded-full md:h-[var(--control-h-toolbar)] md:w-[var(--control-h-toolbar)]" />
            <div className="flex min-w-0 items-center gap-1.5 overflow-hidden">
              <Skeleton className="h-3.5 w-3 shrink-0 rounded-[var(--radius-4)]" />
              <Skeleton className="h-7 w-20 shrink-0 rounded-full" />
              <Skeleton className="h-3.5 w-3 shrink-0 rounded-[var(--radius-4)]" />
              <Skeleton className="h-5 w-28 max-w-[140px] rounded-[var(--radius-4)]" />
            </div>
          </div>
        ) : (
          <div
            data-skeleton-surface="canvas"
            className="flex h-[var(--control-h-touch)] min-w-0 flex-1 items-center gap-2.5 rounded-full bg-[var(--tg-mobile-card)] px-3.5 shadow-[var(--tg-card-shadow)] sm:w-[280px] sm:flex-none md:h-[var(--control-h-toolbar)] md:border md:border-[var(--border)] md:bg-[var(--bg-canvas)] md:shadow-none lg:w-[320px] xl:w-[var(--control-w-search)]"
          >
            <Skeleton className="h-4 w-4 shrink-0 rounded-full" />
            <Skeleton className="h-3.5 w-44 max-w-[75%] rounded-[var(--radius-4)]" />
          </div>
        )}

        <div className="flex shrink-0 items-center gap-2">
          {coLocKhoa ? (
            <Skeleton className="hidden h-[32px] w-32 rounded-full lg:block" />
          ) : null}
          <div
            data-skeleton-surface="canvas"
            className="inline-flex h-[var(--control-h-touch)] w-[var(--control-h-touch)] shrink-0 items-center justify-center rounded-full bg-[var(--tg-mobile-card)] shadow-[var(--tg-card-shadow)] md:h-[var(--control-h-toolbar)] md:w-[var(--control-h-toolbar)] md:bg-[var(--bg-control)] md:shadow-none"
          >
            <Skeleton className="h-4 w-4 rounded-[4px]" />
          </div>
        </div>
      </div>

      {/* Bố cục chính: Sân khấu 3D toàn chiều rộng + ngăn phải nổi (chỉ hiện khi deep-link) */}
      <div className="relative overflow-x-clip" aria-hidden="true">
        <div
          data-skeleton-surface="surface"
          className="bv3d-stage relative flex h-[480px] w-full flex-col items-center justify-center overflow-hidden rounded-[var(--radius-12)] sm:h-[620px] lg:h-[calc(100dvh-184px)] lg:min-h-[560px]"
        >
          {/* HUD góc trên phải: Tổng thể | Tách tầng (hoặc Bản vẽ) + nút Tùy chỉnh */}
          <div
            className={cn(
              'pointer-events-none absolute inset-x-3 top-3 z-20 flex items-start justify-end gap-1.5 sm:inset-x-4 sm:top-4',
              coPanelPhaiBanDau && 'xl:pr-[332px]',
            )}
          >
            {laCapSau ? (
              <div
                data-skeleton-surface="canvas"
                className="mac-hud-surface inline-flex h-11 w-[94px] items-center justify-center rounded-full md:h-9"
              >
                <Skeleton className="h-3.5 w-12 rounded-[var(--radius-4)]" />
              </div>
            ) : (
              <div className="inline-flex items-center gap-[var(--seg-group-gap)]">
                <div
                  data-skeleton-surface="canvas"
                  className="mac-hud-surface inline-flex h-[var(--control-h-toolbar)] w-[82px] items-center justify-center rounded-[var(--seg-group-radius-outer-mobile)] md:h-[var(--control-h-icon-sm)] md:rounded-[var(--seg-group-radius-hud)]"
                >
                  <Skeleton className="h-3.5 w-11 rounded-[var(--radius-4)]" />
                </div>
                <div
                  data-skeleton-surface="canvas"
                  className="mac-hud-surface inline-flex h-[var(--control-h-toolbar)] w-[82px] items-center justify-center rounded-l-[var(--seg-group-radius-inner)] rounded-r-[var(--seg-group-radius-outer-mobile)] md:h-[var(--control-h-icon-sm)] md:rounded-r-[var(--seg-group-radius-hud)]"
                >
                  <Skeleton className="h-3.5 w-12 rounded-[var(--radius-4)]" />
                </div>
              </div>
            )}
            <div
              data-skeleton-surface="canvas"
              className="mac-hud-surface inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full md:h-9 md:w-9"
            >
              <Skeleton className="h-4 w-4 rounded-[4px]" />
            </div>
          </div>

          {/* Cột 11 viên thuốc chỉ dẫn tầng nổi góc phải (Mobile gọn w-[62px] | Desktop rộng w-[204px] khớp LopNhanSanKhau3D) */}
          {!laCapSau && !coPanelPhaiBanDau ? (
            <div className="pointer-events-none absolute right-3 top-[62px] z-15 flex w-[62px] flex-col gap-[5px] sm:right-4 lg:top-[60px] lg:w-[204px] lg:gap-[6px]">
              {FLOATING_FLOOR_PILLS.map((pill, idx) => (
                <div
                  key={idx}
                  data-skeleton-surface="canvas"
                  className="mac-pin-3d-glass flex h-[24px] w-full items-center justify-between gap-1.5 rounded-full px-2 lg:h-[26px] lg:gap-2 lg:px-2.5"
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <Skeleton
                      className="h-3 shrink-0 rounded-[var(--radius-4)]"
                      style={{ width: pill.codeW }}
                    />
                    <Skeleton
                      className="hidden h-3 rounded-[var(--radius-4)] lg:block"
                      style={{ width: pill.nameW }}
                    />
                  </div>
                  <Skeleton className="h-3 w-3.5 shrink-0 rounded-[var(--radius-4)] lg:w-4" />
                </div>
              ))}
            </div>
          ) : null}

          {/* Hình khối kiến trúc tòa nhà xếp lớp gọn ở tâm sân khấu */}
          <div
            className={cn(
              'flex w-full max-w-[260px] flex-col items-center gap-2 px-4 sm:max-w-[340px]',
              coPanelPhaiBanDau && 'xl:mr-[332px]',
            )}
          >
            <Skeleton className="h-4 w-3/5 rounded-[var(--radius-6)]" />
            {BUILDING_FLOOR_WIDTHS.map((w, fIdx) => (
              <Skeleton
                key={fIdx}
                className="h-7 rounded-[var(--radius-8)] sm:h-8"
                style={{ width: `${w}%` }}
              />
            ))}
            <Skeleton className="mt-1 h-2.5 w-full rounded-full opacity-75" />
          </div>

          {/* HUD góc dưới phải (`ThanhDieuKhienCamera3D`): Mobile 2 nút tròn 44px | Desktop 3D/2D + Zoom + Reset */}
          <div
            className={cn(
              'pointer-events-none absolute bottom-3 right-3 z-20 flex items-center gap-1.5 sm:bottom-3.5 sm:right-3.5',
              coPanelPhaiBanDau && 'xl:right-[346px]',
            )}
          >
            {/* Mobile (< sm): nút 3D/2D tròn 44px nền kính trắng khớp ThanhDieuKhienCamera3D */}
            <div
              data-skeleton-surface="canvas"
              className="mac-hud-surface inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full sm:hidden"
            >
              <Skeleton className="h-3.5 w-5 rounded-[4px]" />
            </div>

            {/* Desktop (>= sm): công tắc 3D | 2D + cụm thu phóng − / 100% / + */}
            <div
              data-skeleton-surface="canvas"
              className="mac-hud-surface hidden h-9 w-[82px] shrink-0 items-center justify-center gap-2 rounded-full px-2.5 sm:inline-flex"
            >
              <Skeleton className="h-3.5 w-5 rounded-[4px]" />
              <Skeleton className="h-3.5 w-5 rounded-[4px]" />
            </div>
            <div
              data-skeleton-surface="canvas"
              className="mac-hud-surface hidden h-9 w-[108px] shrink-0 items-center justify-center gap-2 rounded-full px-2.5 sm:inline-flex"
            >
              <Skeleton className="h-3.5 w-16 rounded-[4px]" />
            </div>

            {/* Nút đặt lại góc nhìn tròn (44px mobile / 36px desktop) */}
            <div
              data-skeleton-surface="canvas"
              className="mac-hud-surface inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full sm:h-9 sm:w-9"
            >
              <Skeleton className="h-4 w-4 rounded-full" />
            </div>
          </div>
        </div>

        {/* Ngăn trượt phải nổi (chỉ hiển thị khi URL đang mở sẵn tầng/phòng/lọc khoa) */}
        {coPanelPhaiBanDau ? (
          <div className="mt-3.5 xl:absolute xl:bottom-3 xl:right-3 xl:top-3 xl:z-30 xl:mt-0 xl:w-[var(--bv3d-drawer-w)]">
            <div className="mac-drawer-sheet flex h-full w-full flex-col gap-3 rounded-[24px] p-4">
              <div className="flex h-10 items-center gap-2.5">
                <Skeleton className="h-9 w-9 shrink-0 rounded-full" />
                <Skeleton className="h-5 w-32 rounded-[var(--radius-4)]" />
              </div>
              <div
                data-skeleton-surface="canvas"
                className="space-y-1 rounded-[var(--radius-card-sheet)] bg-[var(--right-sheet-card-bg)] px-2 py-2.5"
              >
                {Array.from({ length: 7 }).map((_, idx) => (
                  <div key={idx}>
                    {idx > 0 ? (
                      <div className="mx-2.5 my-[2px] h-px bg-[var(--border)]" />
                    ) : null}
                    <div className="flex min-h-[46px] items-center justify-between gap-2.5 px-2.5 py-2.5">
                      <div className="flex min-w-0 flex-1 items-center gap-2.5">
                        <Skeleton className="h-4 w-8 shrink-0 rounded-[var(--radius-4)]" />
                        <Skeleton
                          className="h-4 rounded-[var(--radius-4)]"
                          style={{ width: `${56 + (idx % 3) * 14}%` }}
                        />
                      </div>
                      <Skeleton className="h-4 w-7 shrink-0 rounded-[var(--radius-4)]" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </SkeletonRegion>
  );
}

/** Skeleton gọn cho danh sách kết quả máy tính khi đang tìm nhanh trong popup định vị 3D */
export function TimKiemMay3DSkeleton() {
  return (
    <SkeletonRegion
      treHienThi={false}
      ariaLabel="Đang tìm máy tính"
      className="space-y-0.5 pt-1"
    >
      <div className="px-3 pb-1 pt-0.5" aria-hidden="true">
        <Skeleton className="h-3.5 w-16 rounded-[var(--radius-4)]" />
      </div>
      {[72, 62, 78].map((w, idx) => (
        <div
          key={idx}
          aria-hidden="true"
          className="flex items-center justify-between gap-2.5 rounded-[var(--radius-item)] px-3 py-2"
        >
          <div className="min-w-0 flex-1 space-y-1.5">
            <Skeleton className="h-4 rounded-[var(--radius-4)]" style={{ width: `${w}%` }} />
            <div className="flex items-center gap-1.5">
              <Skeleton className="h-4 w-7 shrink-0 rounded" />
              <Skeleton
                className="h-3.5 rounded-[var(--radius-4)]"
                style={{ width: `${Math.max(36, w - 22)}%` }}
              />
            </div>
          </div>
          <Skeleton className="h-3.5 w-16 shrink-0 rounded-[var(--radius-4)]" />
        </div>
      ))}
    </SkeletonRegion>
  );
}

/** Skeleton 1:1 cho danh sách máy thuộc 1 tầng khi lọc cô lập khoa trong `ThanhQuanLyPhai3D` */
export function ThanhQuanLyPhaiLocKhoaSkeleton() {
  return (
    <SkeletonRegion
      treHienThi={false}
      surface="canvas"
      ariaLabel="Đang tải danh sách máy tính trên tầng"
      className="mac-grouped-list"
    >
      {[74, 62, 80].map((w, idx) => (
        <div key={idx} className="mac-grouped-row" aria-hidden="true">
          {idx > 0 ? (
            <div className="mac-grouped-divider mx-2.5 my-[2px] h-px bg-[var(--border)]" />
          ) : null}
          <div className="flex min-h-[46px] items-center justify-between gap-2.5 px-2.5 py-2.5">
            <Skeleton className="h-4 rounded-[var(--radius-4)]" style={{ width: `${w}%` }} />
            <Skeleton className="h-3.5 w-3.5 shrink-0 rounded-full" />
          </div>
        </div>
      ))}
    </SkeletonRegion>
  );
}

/** Skeleton 1:1 cho Cấp 3 (`goc-phong`) trong `ThanhQuanLyPhai3D` (thẻ thông số 4 hàng + danh sách máy trong phòng) */
export function ThanhQuanLyPhaiPhongSkeleton({
  coTheQuanLyBoTri = false,
}: {
  coTheQuanLyBoTri?: boolean;
}) {
  return (
    <SkeletonRegion
      treHienThi={false}
      surface="canvas"
      ariaLabel="Đang tải thông tin máy tính trong phòng"
      className="shrink-0 space-y-3"
    >
      {/* Thẻ thông số máy đang chọn: đúng 2 cột / full CPU / 2 cột RAM-Ổ cứng / full Hệ điều hành */}
      <div
        aria-hidden="true"
        className="space-y-3.5 rounded-[var(--radius-card-sheet)] border-0 bg-[var(--right-sheet-card-bg)] p-4 shadow-none"
      >
        <div className="flex items-center justify-between gap-2.5">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <Skeleton className="h-10 w-10 shrink-0 rounded-[var(--radius-8)]" />
            <div className="min-w-0 flex-1 space-y-1.5">
              <Skeleton className="h-4 w-36 max-w-full rounded-[var(--radius-4)]" />
              <Skeleton className="h-3.5 w-24 rounded-[var(--radius-4)]" />
            </div>
          </div>
          {coTheQuanLyBoTri ? (
            <div className="-mr-1 flex shrink-0 items-center gap-0.5">
              <Skeleton className="h-9 w-9 rounded-full" />
              <Skeleton className="h-9 w-9 rounded-full" />
            </div>
          ) : null}
        </div>

        <div className="grid grid-cols-2 gap-x-4 gap-y-3 border-t border-[var(--border)] pt-3.5">
          {ROOM_SPEC_ROWS.map((spec, idx) => (
            <div key={idx} className={cn('min-w-0 space-y-1.5', spec.full && 'col-span-2')}>
              <Skeleton className="h-3 rounded-[var(--radius-4)]" style={{ width: spec.labelW }} />
              <Skeleton className="h-4 rounded-[var(--radius-4)]" style={{ width: spec.valueW }} />
            </div>
          ))}
        </div>
      </div>

      {/* Danh sách máy tính trong phòng */}
      <div
        aria-hidden="true"
        className="space-y-2 rounded-[var(--radius-card-sheet)] border-0 bg-[var(--right-sheet-card-bg)] p-4 shadow-none"
      >
        <div className="flex items-center justify-between gap-2">
          <Skeleton className="h-4 w-36 rounded-[var(--radius-4)]" />
          <Skeleton className="h-3.5 w-12 rounded-[var(--radius-4)]" />
        </div>
        <div className="-mx-1.5 space-y-0.5">
          {[76, 64, 82].map((w, idx) => (
            <div
              key={idx}
              className="flex min-h-[52px] items-center gap-3 rounded-[12px] px-2.5 py-2"
            >
              <Skeleton className="h-7 w-7 shrink-0 rounded-full" />
              <div className="min-w-0 flex-1 space-y-1.5">
                <Skeleton className="h-4 rounded-[var(--radius-4)]" style={{ width: `${w}%` }} />
                <Skeleton className="h-3.5 w-24 rounded-[var(--radius-4)]" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </SkeletonRegion>
  );
}

/**
 * Skeleton 1:1 cho Sơ đồ tầng (`SoDoCayBenhVien` Giai đoạn 1) trên cả Desktop và Mobile:
 * - Desktop: thanh công cụ `MacSearchInput` (350px) + nút lọc tròn 40px (+ nút Thêm nếu hiện)
 * - Thanh chọn tầng dạng connected-group (44px mobile / 40px desktop, khớp `MacSegmentedControl` không tablist)
 * - Các nhóm tầng `space-y-8` với lưới thẻ `.apple-store-card.apple-store-card-clean` 2/3/4/5 cột
 */
export function SoDoCayTangSkeleton({
  hienNutThemKhoa = false,
  treHienThi = true,
  className,
}: {
  hienNutThemKhoa?: boolean;
  treHienThi?: boolean;
  className?: string;
}) {
  return (
    <SkeletonRegion
      treHienThi={treHienThi}
      ariaLabel="Đang tải sơ đồ tầng bệnh viện"
      className={cn('space-y-5 md:space-y-7', className)}
    >
      <div className="space-y-3" aria-hidden="true">
        {/* Desktop (>= md): TableToolbar */}
        <div className="hidden items-center justify-between gap-2 md:flex">
          <Skeleton className="h-[var(--control-h-toolbar)] w-[var(--control-w-search)] max-w-full rounded-full" />
          <div className="flex items-center gap-2">
            <Skeleton className="h-[var(--control-h-toolbar)] w-[var(--control-h-toolbar)] shrink-0 rounded-full" />
            {hienNutThemKhoa ? (
              <Skeleton className="h-[var(--control-h-toolbar)] w-[148px] shrink-0 rounded-full" />
            ) : null}
          </div>
        </div>

        {/* Thanh chọn tầng khớp 1:1 MacSegmentedControl vaiTro="group" cuonNgang (12 nút nối liền tách khe 3px: Tất cả + Hầm + Tầng 1..10) */}
        <div className="no-scrollbar inline-flex max-w-full flex-nowrap items-center gap-[var(--seg-group-gap)] overflow-hidden">
          {FLOOR_TAB_WIDTHS.map((w, idx) => (
            <span
              key={idx}
              data-skeleton-surface="canvas"
              className={cn(
                'mac-seg-connected-btn inline-flex min-h-[var(--control-h-touch)] shrink-0 items-center justify-center px-3.5 sm:px-4 md:h-[var(--control-h-toolbar)] md:min-h-[var(--control-h-toolbar)]',
                idx === 0
                  ? 'rounded-[var(--seg-group-radius-outer-mobile)] bg-[var(--primary-soft)] md:rounded-[var(--seg-group-radius-outer)]'
                  : cn(
                      'bg-[var(--tg-mobile-card)] shadow-[var(--tg-card-shadow)] md:bg-[var(--bg-track)] md:shadow-none',
                      idx === FLOOR_TAB_WIDTHS.length - 1
                        ? 'rounded-l-[var(--seg-group-radius-inner)] rounded-r-[var(--seg-group-radius-outer-mobile)] md:rounded-r-[var(--seg-group-radius-outer)]'
                        : 'rounded-[var(--seg-group-radius-inner)]',
                    ),
              )}
            >
              <Skeleton
                surface={idx === 0 ? 'canvas' : 'surface'}
                className="h-3.5 rounded-[var(--radius-4)]"
                style={{ width: w }}
              />
            </span>
          ))}
        </div>
      </div>

      {/* Lưới các tầng `space-y-8` khớp `MacTabStage panelClassName="space-y-8"` */}
      <div className="space-y-8" aria-hidden="true">
        {[5, 5].map((count, floorIdx) => (
          <section key={floorIdx} className="space-y-3">
            <Skeleton className="h-7 w-24 rounded-[var(--radius-4)]" />
            <div className="grid grid-cols-2 gap-x-2 gap-y-4 sm:grid-cols-3 sm:gap-x-3 sm:gap-y-5 lg:grid-cols-4 xl:grid-cols-5">
              {Array.from({ length: count }).map((_, tileIdx) => (
                <div
                  key={tileIdx}
                  className="apple-store-card apple-store-card-clean flex min-w-0 flex-col items-center justify-start px-2.5 pb-3 pt-3 text-center sm:px-3 sm:pb-3.5 sm:pt-3.5"
                >
                  <Skeleton className="h-[96px] w-[96px] shrink-0 rounded-[22px] sm:h-[112px] sm:w-[112px] lg:h-[128px] lg:w-[128px]" />
                  <Skeleton
                    className="mt-2 h-4 rounded-[var(--radius-4)]"
                    style={{ width: `${62 + ((tileIdx + floorIdx) % 3) * 11}%` }}
                  />
                  <Skeleton className="mt-1 h-3.5 w-14 rounded-[var(--radius-4)]" />
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </SkeletonRegion>
  );
}

/**
 * Skeleton 1:1 cho danh sách phòng & máy tính (`SoDoCayBenhVien` Giai đoạn 2):
 * - Chế độ lưới (`ngang`): xếp dọc từng phòng (`flex flex-col gap-6`), mỗi phòng là lưới 2–5 cột `.mac-workstation-tile`
 * - Chế độ danh sách (`doc`): xếp lưới nhiều cột phòng (`grid-cols-1 md:grid-cols-2 xl:grid-cols-3`), khớp 1:1 `MacTabStage`
 */
export function SoDoCayPhongSkeleton({
  boCucPhong,
  treHienThi = true,
  className,
}: {
  boCucPhong: 'ngang' | 'doc';
  treHienThi?: boolean;
  className?: string;
}) {
  return (
    <SkeletonRegion
      treHienThi={treHienThi}
      ariaLabel="Đang tải danh sách máy tính theo phòng"
      className={cn(
        boCucPhong === 'ngang'
          ? 'flex flex-col gap-6'
          : 'grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3',
        className,
      )}
    >
      {(boCucPhong === 'ngang' ? [5, 4] : [3, 3, 2]).map((count, roomIdx) => (
        <section key={roomIdx} aria-hidden="true" className="flex min-w-0 flex-col gap-3">
          <div
            className={cn(
              'flex items-center gap-2',
              boCucPhong === 'ngang'
                ? 'justify-between sm:justify-start sm:gap-1.5'
                : 'justify-between',
            )}
          >
            <Skeleton
              className="h-5 rounded-[var(--radius-4)]"
              style={{ width: `${140 + (roomIdx % 2) * 32}px` }}
            />
            <Skeleton className="h-8 w-8 shrink-0 rounded-full" />
          </div>

          {boCucPhong === 'doc' ? (
            <div className="flex flex-col gap-2.5">
              {Array.from({ length: count }).map((_, idx) => (
                <div
                  key={idx}
                  className="apple-store-card flex items-center justify-between gap-2.5 px-3.5 py-3 pr-11"
                >
                  <div className="flex min-w-0 flex-1 items-center gap-3.5">
                    <Skeleton className="h-8 w-8 shrink-0 rounded-[8px]" />
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <Skeleton
                        className="h-4 rounded-[var(--radius-4)]"
                        style={{ width: `${52 + (idx % 3) * 14}%`, maxWidth: 220 }}
                      />
                      <Skeleton className="h-3.5 w-28 max-w-full rounded-[var(--radius-4)]" />
                    </div>
                  </div>
                  <Skeleton className="h-6 w-20 shrink-0 rounded-full" />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-x-2.5 gap-y-4 sm:grid-cols-3 sm:gap-x-3.5 sm:gap-y-5 lg:grid-cols-4 xl:grid-cols-5">
              {Array.from({ length: count }).map((_, idx) => (
                <div
                  key={idx}
                  data-skeleton-surface="surface"
                  className="mac-workstation-tile flex h-full flex-col items-center justify-start px-3 pb-3.5 pt-3.5 text-center sm:px-3.5 sm:pb-4 sm:pt-4"
                >
                  <Skeleton className="h-[88px] w-[88px] shrink-0 rounded-[20px] sm:h-[104px] sm:w-[104px] lg:h-[116px] lg:w-[116px]" />
                  <div className="mt-2.5 flex w-full flex-col items-center space-y-1">
                    <Skeleton
                      className="h-4 rounded-[var(--radius-4)]"
                      style={{ width: `${66 + ((idx + roomIdx) % 3) * 9}%` }}
                    />
                    <Skeleton className="h-3.5 w-20 rounded-[var(--radius-4)]" />
                  </div>
                  <Skeleton className="mt-2 h-6 w-24 rounded-full" />
                </div>
              ))}
            </div>
          )}
        </section>
      ))}
    </SkeletonRegion>
  );
}

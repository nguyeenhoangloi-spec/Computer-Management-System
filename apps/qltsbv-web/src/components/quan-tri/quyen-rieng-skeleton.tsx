'use client';

import { Skeleton } from '@/components/ui/empty-error-state';
import { LOP_NHOM_THE_PHAN_DOAN } from '@/components/ui/segmented-card-group';
import { SkeletonRegion } from '@/components/ui/skeleton-patterns';

const QUYEN_RIENG_GROUP_SPECS = [
  { headingWidth: '108px', rowWidths: [64, 56, 70] },
  { headingWidth: '132px', rowWidths: [58, 72, 52, 66] },
  { headingWidth: '120px', rowWidths: [62, 54, 68] },
] as const;

/**
 * Khung skeleton danh sách nhóm quyền trong hộp thoại `QuyenRiengTaiKhoanDialog`:
 * - Hiện ngay ở frame 0 (`treHienThi={false}` vì dialog đang mở).
 * - Khớp 1:1 `SegmentedCardGroup` (`--seg-section-gap`, `--seg-gap`, `--seg-card-min-h: 52px`, bo 18px/6px,
 *   nền `--bg-inset` / `--right-sheet-card-bg`, công tắc `MacSwitch` 38×22px) trên cả Desktop và Mobile.
 */
export function QuyenRiengDanhSachSkeleton() {
  return (
    <SkeletonRegion
      treHienThi={false}
      ariaLabel="Đang tải danh sách quyền tài khoản"
      className="space-y-[var(--seg-section-gap)]"
    >
      {QUYEN_RIENG_GROUP_SPECS.map((group, groupIdx) => (
        <div key={groupIdx} className="flex flex-col gap-[var(--seg-heading-gap)]">
          <div className="flex min-h-[19px] items-center px-[var(--seg-heading-px)]">
            <Skeleton
              treHienThi={false}
              className="h-3.5 rounded-[var(--radius-4)]"
              style={{ width: group.headingWidth }}
            />
          </div>
          <div className={LOP_NHOM_THE_PHAN_DOAN}>
            {group.rowWidths.map((widthPct, rowIdx) => (
              <div
                key={rowIdx}
                data-skeleton-surface="canvas"
                className="flex min-h-[var(--seg-card-min-h)] items-center justify-between gap-3 bg-[var(--bg-inset)] px-[var(--seg-card-px)] py-[var(--seg-card-py)] [[data-ui-panel-mode=right]_&]:bg-[var(--right-sheet-card-bg)]"
              >
                <div className="min-w-0 flex-1">
                  <Skeleton
                    treHienThi={false}
                    className="h-[18px] rounded-[var(--radius-4)]"
                    style={{ width: `${widthPct}%` }}
                  />
                </div>
                <Skeleton
                  treHienThi={false}
                  className="h-[var(--switch-h)] w-[var(--switch-w)] shrink-0 rounded-[var(--radius-pill)]"
                />
              </div>
            ))}
          </div>
        </div>
      ))}
    </SkeletonRegion>
  );
}

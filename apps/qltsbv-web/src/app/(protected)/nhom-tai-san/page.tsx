'use client';

import { MA_QUYEN } from '@qltsbv/types';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Boxes,
  IconChimNen,
  Monitor,
  Network,
  Plus,
  Printer,
  ServerStack,
  type MacIconProps,
} from '@/components/icons/qltsbv-icons';
import { useState, type ComponentType } from 'react';
import { toast } from 'sonner';
import { MobileFloatingFab } from '@/components/layout/mobile-header-slot';
import { BaoVeTrang, ChucNangTheoQuyen } from '@/components/phan-quyen/bao-ve-quyen';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogScrollEdge,
  DialogTitle,
} from '@/components/ui/dialog';
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/empty-error-state';
import { FormActions, FormField, FormSection } from '@/components/ui/form-section';
import { Input } from '@/components/ui/input';
import { MyDncIcon } from '@/components/ui/mydnc-icon';
import { PageHeader } from '@/components/ui/page-header';
import { useHienSauTaiLanh } from '@/hooks/use-hien-sau-tai-lanh';
import { useNguoiDungHienTai } from '@/hooks/use-nguoi-dung-hien-tai';
import { ApiClientError, goiApi } from '@/lib/api-client';
import { dinhDangSo } from '@/lib/format';
import { timIconNhomTaiSan } from '@/lib/mydnc-icons';
import { TEN_TRANG } from '@/lib/thuat-ngu';
import { cn } from '@/lib/utils';

interface NhomTaiSanItem {
  id: string;
  maNhom: string;
  tenNhom: string;
  moTa: string | null;
  laMayTinh: boolean;
  _count: { taiSan: number };
}

const ICON_THEO_MA_NHOM: Record<string, ComponentType<MacIconProps>> = {
  MAY_CHU: ServerStack,
  MAY_IN: Printer,
  MAY_TINH: Monitor,
  THIET_BI_MANG: Network,
};

function layIconNhomTaiSan(item: NhomTaiSanItem): ComponentType<MacIconProps> {
  if (ICON_THEO_MA_NHOM[item.maNhom]) return ICON_THEO_MA_NHOM[item.maNhom];
  return item.laMayTinh ? Monitor : Boxes;
}

function NhomTaiSanNoiDung() {
  const queryClient = useQueryClient();
  const { coQuyen } = useNguoiDungHienTai();
  const coQuyenThemNhom = coQuyen(MA_QUYEN.TAI_SAN_THEM);
  const [moThem, setMoThem] = useState(false);
  const [maNhom, setMaNhom] = useState('');
  const [tenNhom, setTenNhom] = useState('');
  const [moTa, setMoTa] = useState('');

  const query = useQuery<NhomTaiSanItem[]>({
    queryKey: ['tai-san', 'nhom'],
    queryFn: () => goiApi<NhomTaiSanItem[]>('/tai-san/nhom'),
    placeholderData: keepPreviousData,
  });

  const canRevealSauTaiLanh = useHienSauTaiLanh(query.isLoading);

  const taoMutation = useMutation({
    mutationFn: () =>
      goiApi('/tai-san/nhom', {
        method: 'POST',
        body: JSON.stringify({ maNhom, tenNhom, moTa: moTa || undefined }),
      }),
    onSuccess: () => {
      toast.success('Đã thêm nhóm tài sản.');
      setMoThem(false);
      setMaNhom('');
      setTenNhom('');
      setMoTa('');
      void queryClient.invalidateQueries({ queryKey: ['tai-san', 'nhom'] });
    },
    onError: (err) =>
      toast.error(
        err instanceof Error ? err.message : 'Không thể thêm nhóm tài sản. Vui lòng thử lại.',
      ),
  });

  return (
    <div className="space-y-3 md:space-y-4">
      {coQuyenThemNhom ? (
        <MobileFloatingFab>
          <button
            type="button"
            aria-label="Thêm nhóm tài sản mới"
            onClick={() => setMoThem(true)}
            className="tg-primary-fab inline-flex h-[52px] w-[52px] cursor-pointer items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
          >
            <Plus className="h-6 w-6" strokeWidth={2.2} aria-hidden="true" />
          </button>
        </MobileFloatingFab>
      ) : null}

      <div className="flex items-center justify-between gap-2 px-1 text-[length:var(--text-caption)] tabular-nums text-[var(--text-primary)] md:hidden">
        <span className="font-medium opacity-70">
          {query.data ? `${dinhDangSo(query.data.length)} nhóm tài sản` : 'Danh mục nhóm tài sản'}
        </span>
      </div>

      <PageHeader
        title={TEN_TRANG.NHOM_TAI_SAN}
        className="hidden gap-3 md:flex"
        actionsClassName="w-auto"
        actions={
          <ChucNangTheoQuyen
            quyen={MA_QUYEN.TAI_SAN_THEM}
            tenChucNang="Thêm nhóm tài sản mới"
            nhanKhiKhoa="Thêm nhóm"
          >
            <Button type="button" size="sm" onClick={() => setMoThem(true)}>
              <Plus className="h-3.5 w-3.5" /> Thêm nhóm
            </Button>
          </ChucNangTheoQuyen>
        }
      />

      {query.isLoading ? (
        <>
          <div className="mac-skeleton-delayed tg-list-card md:hidden">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="tg-list-row flex items-center gap-3.5 px-[var(--tg-row-px)] py-[var(--tg-row-py)]"
              >
                <Skeleton className="h-9 w-9 shrink-0 rounded-[10px]" />
                <div className="min-w-0 flex-1 space-y-2">
                  <Skeleton className="h-4 w-36" />
                  <Skeleton className="h-3.5 w-24" />
                </div>
                <Skeleton className="h-4 w-16 shrink-0" />
              </div>
            ))}
          </div>
          <div className="mac-skeleton-delayed hidden grid-cols-1 gap-3 md:grid md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div key={idx} className="mac-card space-y-2.5 p-4">
                <div className="flex items-center justify-between gap-2">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-4 w-16" />
                </div>
                <Skeleton className="h-4 w-2/3" />
                <Skeleton className="h-3.5 w-full" />
              </div>
            ))}
          </div>
        </>
      ) : query.isError ? (
        <ErrorState
          tieuDe="Chưa tải được danh mục nhóm tài sản"
          thongDiep={
            query.error instanceof ApiClientError
              ? query.error.message
              : 'Hệ thống tạm thời chưa phản hồi.\nNhấn "Thử lại" để tải lại dữ liệu.'
          }
          onThuLai={() => void query.refetch()}
        />
      ) : (query.data ?? []).length === 0 ? (
        <EmptyState
          minhHoa="trang-thai/thiet-bi"
          tieuDe="Chưa có nhóm tài sản"
          moTa="Tạo nhóm tài sản đầu tiên để phân loại máy tính và thiết bị CNTT trong bệnh viện."
          hanhDong={
            <ChucNangTheoQuyen
              quyen={MA_QUYEN.TAI_SAN_THEM}
              tenChucNang="Thêm nhóm tài sản mới"
              nhanKhiKhoa="Thêm nhóm"
            >
              <Button type="button" variant="outline" size="sm" onClick={() => setMoThem(true)}>
                <Plus className="h-3.5 w-3.5" /> Thêm nhóm
              </Button>
            </ChucNangTheoQuyen>
          }
        />
      ) : (
        <>
          {/* Mobile (< 768px): 1 thẻ gom nhóm không viền chuẩn MyDNC × Telegram với SVG riêng từng nhóm */}
          <div
            className={cn(
              'tg-list-card md:hidden transition-opacity duration-[var(--duration-fast)] ease-[var(--ease-out)]',
              canRevealSauTaiLanh && 'mac-content-reveal',
              query.isPlaceholderData && 'opacity-75',
            )}
          >
            {(query.data ?? []).map((g) => (
              <article
                key={g.id}
                className="tg-list-row flex items-center gap-3.5 px-[var(--tg-row-px)] py-[var(--tg-row-py)]"
              >
                <MyDncIcon
                  id={timIconNhomTaiSan(g.maNhom, g.tenNhom, g.laMayTinh)}
                  size={34}
                />
                <div className="min-w-0 flex-1 space-y-0.5">
                  <p
                    title={g.tenNhom}
                    className="truncate text-[length:var(--text-body)] font-semibold leading-snug text-[var(--text-primary)]"
                  >
                    {g.tenNhom}
                  </p>
                  <p
                    title={g.maNhom}
                    className="truncate font-mono text-[length:var(--text-caption)] leading-snug text-[var(--text-primary)] opacity-65"
                  >
                    {g.maNhom}
                  </p>
                </div>
                <span className="shrink-0 whitespace-nowrap text-[length:var(--text-label)] font-semibold tabular-nums text-[var(--primary)]">
                  {dinhDangSo(g._count.taiSan)} tài sản
                </span>
              </article>
            ))}
          </div>

          {/* Desktop & Tablet (>= 768px): giữ nguyên 100% lưới thẻ hiện tại */}
          <div
            className={cn(
              'hidden grid-cols-1 gap-3 md:grid md:grid-cols-2 lg:grid-cols-3 transition-opacity duration-[var(--duration-fast)] ease-[var(--ease-out)]',
              canRevealSauTaiLanh && 'mac-content-reveal',
              query.isPlaceholderData && 'opacity-75',
            )}
          >
            {(query.data ?? []).map((g) => {
              const GroupIcon = layIconNhomTaiSan(g);
              return (
                <div
                  key={g.id}
                  className="mac-card relative min-w-0 overflow-hidden p-4 space-y-2"
                >
                  <IconChimNen
                    tone="emerald"
                    className="-bottom-5 -right-3 opacity-[0.07] dark:opacity-[0.09]"
                  >
                    <GroupIcon className="h-24 w-24" strokeWidth={1.15} />
                  </IconChimNen>
                  <div className="relative z-10 flex items-start justify-between gap-2">
                    <span
                      title={g.maNhom}
                      className="min-w-0 font-mono text-[length:var(--text-caption)] font-medium text-[var(--text-primary)] [overflow-wrap:anywhere]"
                    >
                      {g.maNhom}
                    </span>
                    <span className="shrink-0 whitespace-nowrap font-mono text-[length:var(--text-caption)] tabular-nums text-[var(--text-primary)]">
                      {dinhDangSo(g._count.taiSan)} tài sản
                    </span>
                  </div>
                  <p className="relative z-10 text-[length:var(--text-label)] font-medium text-[var(--text-primary)] [overflow-wrap:anywhere]">
                    {g.tenNhom}
                  </p>
                  {g.moTa ? (
                    <p className="relative z-10 text-[length:var(--text-caption)] text-[var(--text-primary)] [overflow-wrap:anywhere]">
                      {g.moTa}
                    </p>
                  ) : null}
                </div>
              );
            })}
          </div>
        </>
      )}

      <Dialog
        open={moThem}
        onOpenChange={(open) => {
          if (!taoMutation.isPending) setMoThem(open);
        }}
      >
        <DialogContent className="relative flex max-w-[420px] flex-col overflow-hidden p-0">
          <DialogScrollEdge viTri="top" />
          <DialogHeader className="pointer-events-none absolute inset-x-0 top-0 z-20 mb-0 px-4 pb-2 pt-3.5 pr-12 sm:px-4 sm:pt-3.5 sm:pr-12">
            <DialogTitle>Thêm nhóm tài sản</DialogTitle>
            <DialogDescription className="sr-only">
              Nhập mã nhóm, tên nhóm và mô tả để tạo nhóm tài sản mới.
            </DialogDescription>
          </DialogHeader>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (taoMutation.isPending) return;
              taoMutation.mutate();
            }}
            className="relative flex min-h-0 flex-1 flex-col overflow-hidden"
          >
            <div className="mac-scroll-clean min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-3.5 pb-[72px] pt-[48px] [scroll-padding-bottom:80px] [scroll-padding-top:56px] sm:px-4">
              <FormSection>
                <FormField nhan="Mã nhóm" htmlFor="nts-ma" batBuoc>
                  <Input
                    id="nts-ma"
                    required
                    kieuNhap="ma-dinh-danh"
                    maxLength={32}
                    value={maNhom}
                    onChange={(e) => setMaNhom(e.target.value)}
                    placeholder="Ví dụ: MAY_IN, THIET_BI_MANG"
                    className="font-mono placeholder:font-sans"
                  />
                </FormField>
                <FormField nhan="Tên nhóm" htmlFor="nts-ten" batBuoc>
                  <Input
                    id="nts-ten"
                    required
                    maxLength={120}
                    value={tenNhom}
                    onChange={(e) => setTenNhom(e.target.value)}
                    placeholder="Ví dụ: Máy in & Ngoại vi"
                  />
                </FormField>
                <FormField nhan="Mô tả" htmlFor="nts-mota">
                  <Input
                    id="nts-mota"
                    maxLength={300}
                    value={moTa}
                    onChange={(e) => setMoTa(e.target.value)}
                    placeholder="Mô tả ngắn gọn về nhóm tài sản"
                  />
                </FormField>
              </FormSection>
            </div>
            <DialogScrollEdge viTri="bottom" />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 px-3.5 pb-3.5 pt-4 sm:px-4">
              <FormActions className="pointer-events-auto gap-2 pt-0">
                <Button
                  type="button"
                  variant="control"
                  disabled={taoMutation.isPending}
                  onClick={() => setMoThem(false)}
                  className="min-w-[80px] font-medium"
                >
                  Hủy
                </Button>
                <Button
                  type="submit"
                  dangTai={taoMutation.isPending}
                  className="min-w-[112px]">
                  Thêm nhóm
                </Button>
              </FormActions>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default function NhomTaiSanPage() {
  return (
    <BaoVeTrang quyenYeuCau={MA_QUYEN.TAI_SAN_XEM} tenChucNang="Xem danh mục nhóm tài sản">
      <NhomTaiSanNoiDung />
    </BaoVeTrang>
  );
}

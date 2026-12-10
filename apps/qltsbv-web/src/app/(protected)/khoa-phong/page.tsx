'use client';

import { MA_QUYEN, type KhoaPhongNode } from '@qltsbv/types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Boxes, Building2, FolderTree, Lock, Plus, Table2, Trash2 } from '@/components/icons/qltsbv-icons';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import {
  BaoVeTrang,
  ChucNangTheoQuyen,
  useBaoCaoThieuQuyen,
} from '@/components/phan-quyen/bao-ve-quyen';
import { layTenTangChuan } from '@/components/so-do/bo-cuc-khong-gian-3d';
import { MoHinhToaNha3D } from '@/components/so-do/mo-hinh-toa-nha-3d';
import { SoDoCayBenhVien } from '@/components/so-do/so-do-cay-benh-vien';
import { ConfirmDestructiveDialog } from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import {
  DataTable,
  DataTableBody,
  DataTableCard,
  DataTableFooter,
  DataTableHead,
  DataTableRow,
  DataTableScroll,
  DataTableTd,
  DataTableTh,
} from '@/components/ui/data-table';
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
import { NavIconButton } from '@/components/ui/nav-icon-button';
import { MacSegmentedControl } from '@/components/ui/segmented-control';
import { TableActionIconButton } from '@/components/ui/table-action-button';
import { useNguoiDungHienTai } from '@/hooks/use-nguoi-dung-hien-tai';
import { goiApi } from '@/lib/api-client';
import { boGhiChuNgoac, dinhDangSo } from '@/lib/format';
import { coOverlayDangMo, dangNhapLieu, laPhimTatBiChan } from '@/lib/keyboard-shortcuts';
import { dayUrlAnToan, taoUrlTuQuery } from '@/lib/lich-su-dieu-huong';

type CheDoXemKhoaPhong = 'mo-hinh-3d' | 'cay' | 'bang';

function KhoaPhongNoiDung() {
  const { coQuyen, laCheDoHienKhoa } = useNguoiDungHienTai();
  const baoCaoThieuQuyen = useBaoCaoThieuQuyen();
  const queryClient = useQueryClient();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const cheDoParam = searchParams.get('cheDo');
  const khoaParam = searchParams.get('khoa');
  const phongParam = searchParams.get('phong');
  const mayParam = searchParams.get('may');
  const coQuyenXemMay = coQuyen(MA_QUYEN.MAY_TINH_XEM);

  const cheDoYeuCau: CheDoXemKhoaPhong =
    cheDoParam === 'mo-hinh-3d' || cheDoParam === 'bang' || cheDoParam === 'cay'
      ? cheDoParam
      : coQuyenXemMay
        ? 'mo-hinh-3d'
        : 'bang';
  const cheDo: CheDoXemKhoaPhong = !coQuyenXemMay && cheDoYeuCau !== 'bang' ? 'bang' : cheDoYeuCau;

  const chuyenCheDo = useCallback(
    (next: CheDoXemKhoaPhong) => {
      if (next !== 'bang' && !coQuyenXemMay) {
        if (laCheDoHienKhoa) {
          baoCaoThieuQuyen(
            MA_QUYEN.MAY_TINH_XEM,
            next === 'mo-hinh-3d' ? 'Xem mô hình 3D theo khoa phòng' : 'Xem sơ đồ cây máy tính theo khoa',
          );
        }
        return;
      }
      if (next === cheDo && !searchParams.toString()) return;
      const p = new URLSearchParams();
      if (next !== 'mo-hinh-3d') {
        p.set('cheDo', next);
      }
      dayUrlAnToan(router, taoUrlTuQuery(pathname, p));
    },
    [baoCaoThieuQuyen, cheDo, coQuyenXemMay, laCheDoHienKhoa, pathname, router, searchParams],
  );

  const [moThem, setMoThem] = useState(false);
  const [maKhoaPhong, setMaKhoaPhong] = useState('');
  const [tenKhoaPhong, setTenKhoaPhong] = useState('');
  const [truongKhoa, setTruongKhoa] = useState('');
  const [khoaCanXoa, setKhoaCanXoa] = useState<KhoaPhongNode | null>(null);
  const [trangBang, setTrangBang] = useState(1);
  const KICH_THUOC_TRANG = 50;
  const coQuyenQuanLyKhoa = coQuyen(MA_QUYEN.KHOA_PHONG_QUAN_LY);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (laPhimTatBiChan(e)) return;
      if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
      if (dangNhapLieu(e.target) || coOverlayDangMo()) return;

      if (e.key === '1') {
        e.preventDefault();
        chuyenCheDo('mo-hinh-3d');
      } else if (e.key === '2') {
        e.preventDefault();
        chuyenCheDo('cay');
      } else if (e.key === '3') {
        e.preventDefault();
        chuyenCheDo('bang');
      } else if (e.key.toLowerCase() === 'n' && coQuyenQuanLyKhoa) {
        e.preventDefault();
        setMoThem(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [coQuyenQuanLyKhoa, chuyenCheDo]);

  const bangQuery = useQuery<KhoaPhongNode[]>({
    queryKey: ['khoa-phong', 'list'],
    queryFn: () => goiApi<KhoaPhongNode[]>('/khoa-phong'),
  });

  const taoMutation = useMutation({
    mutationFn: () =>
      goiApi('/khoa-phong', {
        method: 'POST',
        body: JSON.stringify({
          maKhoaPhong,
          tenKhoaPhong,
          truongKhoa: truongKhoa || null,
        }),
      }),
    onSuccess: () => {
      toast.success('Đã tạo khoa phòng mới.');
      setMoThem(false);
      setMaKhoaPhong('');
      setTenKhoaPhong('');
      setTruongKhoa('');
      void queryClient.invalidateQueries({ queryKey: ['khoa-phong'] });
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : 'Lỗi tạo khoa phòng'),
  });

  const xoaMutation = useMutation({
    mutationFn: (id: string) => goiApi(`/khoa-phong/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      toast.success('Đã xóa khoa phòng.');
      setKhoaCanXoa(null);
      void queryClient.invalidateQueries({ queryKey: ['khoa-phong'] });
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : 'Không thể xóa khoa phòng');
      setKhoaCanXoa(null);
    },
  });

  return (
    <div
      className={
        cheDo === 'bang'
          ? 'flex flex-col gap-3.5 lg:h-[calc(100dvh-84px)] lg:min-h-[480px]'
          : 'space-y-4'
      }
    >
      <div className="flex min-h-9 shrink-0 flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-semibold">Khoa phòng</h1>

        <div className="flex max-w-full flex-wrap items-center gap-2">
          <MacSegmentedControl
            nhanAria="Chế độ xem khoa phòng"
            giaTri={cheDo}
            onChange={chuyenCheDo}
            danhSach={[
              ...(coQuyenXemMay || laCheDoHienKhoa
                ? [
                    {
                      giaTri: 'mo-hinh-3d' as CheDoXemKhoaPhong,
                      nhan: coQuyenXemMay ? 'Mô hình 3D' : 'Mô hình 3D (Khóa)',
                      icon: <Boxes className="h-3.5 w-3.5 shrink-0" />,
                    },
                    {
                      giaTri: 'cay' as CheDoXemKhoaPhong,
                      nhan: coQuyenXemMay ? 'Sơ đồ cây' : 'Sơ đồ cây (Khóa)',
                      icon: <FolderTree className="h-3.5 w-3.5 shrink-0" />,
                    },
                  ]
                : []),
              {
                giaTri: 'bang',
                nhan: 'Danh sách',
                icon: <Table2 className="h-3.5 w-3.5 shrink-0" />,
              },
            ]}
          />

          <ChucNangTheoQuyen
            quyen={MA_QUYEN.KHOA_PHONG_QUAN_LY}
            tenChucNang="Thêm mới khoa phòng"
            nhanKhiKhoa="Thêm khoa"
            classNameNutKhoa="rounded-full"
          >
            <Button type="button" size="sm" onClick={() => setMoThem(true)} className="rounded-full">
              <Plus className="h-4 w-4" /> Thêm khoa
            </Button>
          </ChucNangTheoQuyen>
        </div>
      </div>

      {cheDo === 'bang' ? (
        bangQuery.isLoading ? (
          <Skeleton className="h-72 w-full" />
        ) : bangQuery.isError ? (
          <ErrorState thongDiep="Không thể tải danh sách khoa phòng." onThuLai={() => void bangQuery.refetch()} />
        ) : (bangQuery.data ?? []).length === 0 ? (
          <EmptyState
            bieuTuong={Building2}
            tieuDe="Chưa có khoa phòng nào"
            moTa="Thêm đơn vị hoặc khoa phòng đầu tiên để tổ chức phân bổ tài sản và máy tính."
            hanhDong={
              <ChucNangTheoQuyen
                quyen={MA_QUYEN.KHOA_PHONG_QUAN_LY}
                tenChucNang="Thêm mới khoa phòng"
                nhanKhiKhoa="Thêm khoa"
                classNameNutKhoa="rounded-full"
              >
                <Button type="button" size="sm" onClick={() => setMoThem(true)} className="rounded-full">
                  <Plus className="h-4 w-4" /> Thêm khoa
                </Button>
              </ChucNangTheoQuyen>
            }
          />
        ) : (() => {
          const tatCaKhoa = bangQuery.data ?? [];
          const tongTrang = Math.max(1, Math.ceil(tatCaKhoa.length / KICH_THUOC_TRANG));
          const trangHienTai = Math.min(trangBang, tongTrang);
          const dsTrang = tatCaKhoa.slice(
            (trangHienTai - 1) * KICH_THUOC_TRANG,
            trangHienTai * KICH_THUOC_TRANG,
          );
          return (
          <DataTableCard className="flex min-h-0 flex-1 flex-col">
            <DataTableScroll className="max-h-[calc(100dvh-185px)] min-h-0 flex-1 lg:max-h-none">
              <DataTable>
                <DataTableHead>
                  <tr>
                    <DataTableTh>Mã khoa</DataTableTh>
                    <DataTableTh>Tên khoa phòng</DataTableTh>
                    <DataTableTh>Tầng / Khu vực</DataTableTh>
                    <DataTableTh>Phụ trách</DataTableTh>
                    <DataTableTh className="text-right">Máy tính / Tài sản</DataTableTh>
                    <DataTableTh className="text-right">Đang dùng / Sửa / Hỏng</DataTableTh>
                    <DataTableTh className="w-[84px] text-right">Thao tác</DataTableTh>
                  </tr>
                </DataTableHead>
                <DataTableBody>
                  {dsTrang.map((kp) => {
                    const tenToaNhaGon = kp.tenToaNha?.split('—')[0]?.trim() || null;
                    const tenTangChuan = layTenTangChuan(kp.maKhoaPhong, kp.tenTang);
                    const tenKhoaHienThi = boGhiChuNgoac(kp.tenKhoaPhong);
                    return (
                      <DataTableRow key={kp.id}>
                        <DataTableTd className="max-w-[170px] font-mono text-xs font-semibold text-[var(--text-primary)]">
                          <span className="block truncate" title={kp.maKhoaPhong}>
                            {kp.maKhoaPhong}
                          </span>
                        </DataTableTd>
                        <DataTableTd className="max-w-[260px] font-medium">
                          <p className="line-clamp-2 [overflow-wrap:anywhere]" title={tenKhoaHienThi}>
                            {tenKhoaHienThi}
                          </p>
                        </DataTableTd>
                        <DataTableTd className="max-w-[200px] text-xs text-[var(--text-secondary)]">
                          <p
                            title={
                              [tenTangChuan, tenToaNhaGon].filter(Boolean).join(' · ') || undefined
                            }
                            className="line-clamp-2 [overflow-wrap:anywhere]"
                          >
                            {tenTangChuan ? (
                              <span className="font-medium text-[var(--text-primary)]">{tenTangChuan}</span>
                            ) : null}
                            {tenTangChuan && tenToaNhaGon ? ' · ' : ''}
                            {tenToaNhaGon ?? (!tenTangChuan ? '—' : '')}
                          </p>
                        </DataTableTd>
                        <DataTableTd className="max-w-[180px] text-xs text-[var(--text-secondary)]">
                          <p className="line-clamp-2 [overflow-wrap:anywhere]" title={kp.truongKhoa ?? undefined}>
                            {kp.truongKhoa ?? '—'}
                          </p>
                        </DataTableTd>
                        <DataTableTd className="text-right font-mono text-xs tabular-nums whitespace-nowrap">
                          {dinhDangSo(kp.tongMayTinh)} / {dinhDangSo(kp.tongTaiSan)}
                        </DataTableTd>
                        <DataTableTd className="text-right font-mono text-xs tabular-nums whitespace-nowrap">
                          <span className="font-medium text-[var(--text-primary)]">{dinhDangSo(kp.dangSuDung)}</span> /{' '}
                          <span className="text-[var(--warning)]">{dinhDangSo(kp.dangSuaChua)}</span> /{' '}
                          <span className="text-[var(--error)]">{dinhDangSo(kp.huHong)}</span>
                        </DataTableTd>
                        <DataTableTd className="text-right whitespace-nowrap">
                          <ChucNangTheoQuyen
                            quyen={MA_QUYEN.KHOA_PHONG_QUAN_LY}
                            tenChucNang={`Xóa khoa phòng ${tenKhoaHienThi}`}
                            renderKhiKhoa={(mo) => (
                              <TableActionIconButton
                                onClick={mo}
                                nhan={`Xóa ${tenKhoaHienThi} (Chưa được cấp quyền)`}
                                tooltip="Chưa được cấp quyền xóa khoa phòng"
                                tone="muted"
                                icon={<Lock className="h-3.5 w-3.5" aria-hidden="true" />}
                              />
                            )}
                          >
                            <TableActionIconButton
                              onClick={() => setKhoaCanXoa(kp)}
                              nhan={`Xóa ${tenKhoaHienThi}`}
                              tooltip="Xóa khoa phòng"
                              tone="danger"
                              icon={<Trash2 className="h-3.5 w-3.5" aria-hidden="true" />}
                            />
                          </ChucNangTheoQuyen>
                        </DataTableTd>
                      </DataTableRow>
                    );
                  })}
                </DataTableBody>
              </DataTable>
            </DataTableScroll>
            {tongTrang > 1 ? (
              <DataTableFooter className="mt-auto shrink-0">
                <span className="tabular-nums text-[var(--text-secondary)]">
                  Trang {dinhDangSo(trangHienTai)} / {dinhDangSo(tongTrang)}
                </span>
                <div className="flex items-center gap-2">
                  <NavIconButton
                    huong="lui"
                    nhan="Trang trước"
                    variant="subtle"
                    size="sm"
                    disabled={trangHienTai <= 1}
                    onClick={() => setTrangBang((p) => Math.max(1, p - 1))}
                  />
                  <NavIconButton
                    huong="tien"
                    nhan="Trang sau"
                    variant="subtle"
                    size="sm"
                    disabled={trangHienTai >= tongTrang}
                    onClick={() => setTrangBang((p) => Math.min(tongTrang, p + 1))}
                  />
                </div>
              </DataTableFooter>
            ) : null}
          </DataTableCard>
          );
        })()
      ) : cheDo === 'mo-hinh-3d' ? (
        <MoHinhToaNha3D
          khoaMacDinhId={khoaParam}
          phongMacDinhId={phongParam}
          mayMacDinhId={mayParam}
        />
      ) : (
        <SoDoCayBenhVien />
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
            <DialogTitle>Thêm khoa phòng</DialogTitle>
            <DialogDescription className="sr-only">
              Nhập mã, tên khoa phòng và người phụ trách để thêm đơn vị mới.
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
                <FormField nhan="Mã khoa phòng" htmlFor="kp-ma" batBuoc>
                  <Input
                    id="kp-ma"
                    required
                    kieuNhap="ma-dinh-danh"
                    maxLength={32}
                    value={maKhoaPhong}
                    onChange={(e) => setMaKhoaPhong(e.target.value)}
                    placeholder="KDL"
                    className="font-mono"
                  />
                </FormField>
                <FormField nhan="Tên khoa phòng" htmlFor="kp-ten" batBuoc>
                  <Input
                    id="kp-ten"
                    required
                    maxLength={160}
                    value={tenKhoaPhong}
                    onChange={(e) => setTenKhoaPhong(e.target.value)}
                    placeholder="Khoa Da liễu"
                  />
                </FormField>
                <FormField nhan="Người phụ trách" htmlFor="kp-phutrach">
                  <Input
                    id="kp-phutrach"
                    maxLength={120}
                    value={truongKhoa}
                    onChange={(e) => setTruongKhoa(e.target.value)}
                    placeholder="Họ và tên người phụ trách"
                  />
                </FormField>
              </FormSection>
            </div>
            <DialogScrollEdge viTri="bottom" />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 px-3.5 pb-3.5 pt-4 sm:px-4">
              <FormActions className="pointer-events-auto gap-2 pt-0">
                <Button
                  type="button"
                  variant="outline"
                  disabled={taoMutation.isPending}
                  onClick={() => setMoThem(false)}
                  className="min-w-[80px] font-semibold"
                >
                  Hủy
                </Button>
                <Button
                  type="submit"
                  dangTai={taoMutation.isPending}
                  className="min-w-[116px] font-semibold shadow-[var(--shadow-glass)]"
                >
                  Lưu khoa phòng
                </Button>
              </FormActions>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDestructiveDialog
        open={Boolean(khoaCanXoa)}
        onOpenChange={(o) => !o && setKhoaCanXoa(null)}
        tieuDe={`Xóa khoa phòng "${boGhiChuNgoac(khoaCanXoa?.tenKhoaPhong)}"?`}
        moTa="Hệ thống sẽ tự động từ chối nếu khoa phòng vẫn còn tài sản liên kết."
        nhanXacNhan="Xác nhận xóa"
        dangXuLy={xoaMutation.isPending}
        onConfirm={() => {
          if (khoaCanXoa && !xoaMutation.isPending) xoaMutation.mutate(khoaCanXoa.id);
        }}
      />
    </div>
  );
}

export default function KhoaPhongPage() {
  return (
    <BaoVeTrang quyenYeuCau={MA_QUYEN.KHOA_PHONG_XEM} tenChucNang="Xem cơ cấu khoa phòng">
      <Suspense fallback={<Skeleton className="h-96 w-full" />}>
        <KhoaPhongNoiDung />
      </Suspense>
    </BaoVeTrang>
  );
}

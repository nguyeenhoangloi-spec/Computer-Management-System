'use client';

import { MA_QUYEN, type KhoaPhongNode } from '@qltsbv/types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Boxes, FolderTree, Plus, Table2, Trash2 } from '@/components/icons/qltsbv-icons';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { layTenTangChuan } from '@/components/so-do/bo-cuc-khong-gian-3d';
import { MoHinhToaNha3D } from '@/components/so-do/mo-hinh-toa-nha-3d';
import { SoDoCayBenhVien } from '@/components/so-do/so-do-cay-benh-vien';
import { ConfirmDestructiveDialog } from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { ErrorState, Skeleton } from '@/components/ui/empty-error-state';
import { FormActions, FormField, FormSection } from '@/components/ui/form-section';
import { Input } from '@/components/ui/input';
import { MacSegmentedControl } from '@/components/ui/segmented-control';
import { useNguoiDungHienTai } from '@/hooks/use-nguoi-dung-hien-tai';
import { goiApi } from '@/lib/api-client';
import { dinhDangSo } from '@/lib/format';
import { coOverlayDangMo, dangNhapLieu, laPhimTatBiChan } from '@/lib/keyboard-shortcuts';
import { dayUrlAnToan, taoUrlTuQuery } from '@/lib/lich-su-dieu-huong';

type CheDoXemKhoaPhong = 'mo-hinh-3d' | 'cay' | 'bang';

function KhoaPhongNoiDung() {
  const { coQuyen } = useNguoiDungHienTai();
  const queryClient = useQueryClient();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const cheDoParam = searchParams.get('cheDo');
  const khoaParam = searchParams.get('khoa');
  const phongParam = searchParams.get('phong');
  const mayParam = searchParams.get('may');

  const cheDo: CheDoXemKhoaPhong =
    cheDoParam === 'mo-hinh-3d' || cheDoParam === 'bang' || cheDoParam === 'cay'
      ? cheDoParam
      : 'mo-hinh-3d';

  const chuyenCheDo = useCallback(
    (next: CheDoXemKhoaPhong) => {
      if (next === cheDo && !searchParams.toString()) return;
      const p = new URLSearchParams();
      if (next !== 'mo-hinh-3d') {
        p.set('cheDo', next);
      }
      dayUrlAnToan(router, taoUrlTuQuery(pathname, p));
    },
    [cheDo, pathname, router, searchParams],
  );

  const [moThem, setMoThem] = useState(false);
  const [maKhoaPhong, setMaKhoaPhong] = useState('');
  const [tenKhoaPhong, setTenKhoaPhong] = useState('');
  const [truongKhoa, setTruongKhoa] = useState('');
  const [khoaCanXoa, setKhoaCanXoa] = useState<KhoaPhongNode | null>(null);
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
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-semibold">Khoa phòng</h1>

        <div className="flex max-w-full flex-wrap items-center gap-2">
          <MacSegmentedControl
            nhanAria="Chế độ xem khoa phòng"
            giaTri={cheDo}
            onChange={chuyenCheDo}
            danhSach={[
              {
                giaTri: 'mo-hinh-3d',
                nhan: 'Mô hình 3D',
                icon: <Boxes className="h-3.5 w-3.5 shrink-0" />,
              },
              {
                giaTri: 'cay',
                nhan: 'Sơ đồ cây',
                icon: <FolderTree className="h-3.5 w-3.5 shrink-0" />,
              },
              {
                giaTri: 'bang',
                nhan: 'Danh sách',
                icon: <Table2 className="h-3.5 w-3.5 shrink-0" />,
              },
            ]}
          />

          {coQuyen(MA_QUYEN.KHOA_PHONG_QUAN_LY) ? (
            <Button type="button" size="sm" onClick={() => setMoThem(true)} className="rounded-full">
              <Plus className="h-4 w-4" /> Thêm khoa
            </Button>
          ) : null}
        </div>
      </div>

      {cheDo === 'bang' ? (
        bangQuery.isLoading ? (
          <Skeleton className="h-72 w-full" />
        ) : bangQuery.isError ? (
          <ErrorState thongDiep="Không thể tải danh sách khoa phòng." onThuLai={() => void bangQuery.refetch()} />
        ) : (
          <div className="mac-card overflow-hidden">
            <div className="max-h-[calc(100dvh-185px)] min-h-[280px] overflow-auto [scrollbar-gutter:stable]">
              <table className="w-full border-collapse text-left text-xs">
                <thead className="sticky top-0 z-10 border-b border-[var(--border)] bg-[var(--bg-surface-elevated)] font-semibold text-[var(--text-secondary)]">
                <tr>
                  <th className="px-3 py-2.5">Mã khoa</th>
                  <th className="px-3 py-2.5">Tên khoa phòng</th>
                  <th className="px-3 py-2.5">Tầng / Khu vực</th>
                  <th className="px-3 py-2.5">Phụ trách</th>
                  <th className="px-3 py-2.5">Máy tính / Tài sản</th>
                  <th className="px-3 py-2.5">Đang dùng / Sửa / Hỏng</th>
                  <th className="px-3 py-2.5">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {(bangQuery.data ?? []).map((kp) => {
                  const tenToaNhaGon = kp.tenToaNha?.split('—')[0]?.trim() || null;
                  const tenTangChuan = layTenTangChuan(kp.maKhoaPhong, kp.tenTang);
                  return (
                  <tr key={kp.id} className="hover:bg-[var(--bg-subtle)]">
                    <td className="px-3 py-2.5 font-mono font-semibold text-[var(--primary)]">
                      {kp.maKhoaPhong}
                    </td>
                    <td className="px-3 py-2.5 font-medium">{kp.tenKhoaPhong}</td>
                    <td className="px-3 py-2.5 text-[var(--text-secondary)]">
                      {tenTangChuan ? (
                        <span className="font-medium text-[var(--text-primary)]">{tenTangChuan}</span>
                      ) : null}
                      {tenTangChuan && tenToaNhaGon ? ' · ' : ''}
                      {tenToaNhaGon ?? (!tenTangChuan ? '—' : '')}
                    </td>
                    <td className="px-3 py-2.5">{kp.truongKhoa ?? '—'}</td>
                    <td className="px-3 py-2.5 tabular-nums">
                      {dinhDangSo(kp.tongMayTinh)} / {dinhDangSo(kp.tongTaiSan)}
                    </td>
                    <td className="px-3 py-2.5 tabular-nums">
                      <span className="text-[var(--success)]">{kp.dangSuDung}</span> /{' '}
                      <span className="text-[var(--warning)]">{kp.dangSuaChua}</span> /{' '}
                      <span className="text-[var(--error)]">{kp.huHong}</span>
                    </td>
                    <td className="px-3 py-2.5">
                      {coQuyen(MA_QUYEN.KHOA_PHONG_QUAN_LY) ? (
                        <button
                          type="button"
                          onClick={() => setKhoaCanXoa(kp)}
                          className="inline-flex items-center gap-1 text-[var(--error)] hover:underline cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" /> Xóa
                        </button>
                      ) : (
                        '—'
                      )}
                    </td>
                  </tr>
                  );
                })}
              </tbody>
              </table>
            </div>
          </div>
        )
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
        <DialogContent className="max-w-md">
          <DialogHeader>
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
            className="space-y-4"
          >
            <FormSection>
              <FormField nhan="Mã khoa phòng" htmlFor="kp-ma" batBuoc>
                <Input
                  id="kp-ma"
                  required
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
                  value={tenKhoaPhong}
                  onChange={(e) => setTenKhoaPhong(e.target.value)}
                  placeholder="Khoa Da liễu"
                />
              </FormField>
              <FormField nhan="Người phụ trách" htmlFor="kp-phutrach">
                <Input
                  id="kp-phutrach"
                  value={truongKhoa}
                  onChange={(e) => setTruongKhoa(e.target.value)}
                  placeholder="Họ và tên người phụ trách"
                />
              </FormField>
            </FormSection>
            <FormActions>
              <Button
                type="button"
                variant="outline"
                disabled={taoMutation.isPending}
                onClick={() => setMoThem(false)}
              >
                Hủy
              </Button>
              <Button type="submit" dangTai={taoMutation.isPending}>
                Lưu khoa phòng
              </Button>
            </FormActions>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDestructiveDialog
        open={Boolean(khoaCanXoa)}
        onOpenChange={(o) => !o && setKhoaCanXoa(null)}
        tieuDe={`Xóa khoa phòng "${khoaCanXoa?.tenKhoaPhong ?? ''}"?`}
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
    <Suspense fallback={<Skeleton className="h-96 w-full" />}>
      <KhoaPhongNoiDung />
    </Suspense>
  );
}

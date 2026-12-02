'use client';

import { MA_QUYEN, type KhoaPhongNode } from '@qltsbv/types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { FolderTree, Plus, Table2, Trash2 } from '@/components/icons/qltsbv-icons';
import { useState } from 'react';
import { toast } from 'sonner';
import { SoDoCayBenhVien } from '@/components/so-do/so-do-cay-benh-vien';
import { ConfirmDestructiveDialog } from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ErrorState, Skeleton } from '@/components/ui/empty-error-state';
import { Input } from '@/components/ui/input';
import { MacSegmentedControl } from '@/components/ui/segmented-control';
import { useNguoiDungHienTai } from '@/hooks/use-nguoi-dung-hien-tai';
import { goiApi } from '@/lib/api-client';
import { dinhDangSo } from '@/lib/format';

export default function KhoaPhongPage() {
  const { coQuyen } = useNguoiDungHienTai();
  const queryClient = useQueryClient();
  const [cheDo, setCheDo] = useState<'bang' | 'cay'>('cay');
  const [moThem, setMoThem] = useState(false);
  const [maKhoaPhong, setMaKhoaPhong] = useState('');
  const [tenKhoaPhong, setTenKhoaPhong] = useState('');
  const [truongKhoa, setTruongKhoa] = useState('');
  const [khoaCanXoa, setKhoaCanXoa] = useState<KhoaPhongNode | null>(null);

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
            onChange={setCheDo}
            danhSach={[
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
                  return (
                  <tr key={kp.id} className="hover:bg-[var(--bg-subtle)]">
                    <td className="px-3 py-2.5 font-mono font-semibold text-[var(--primary)]">
                      {kp.maKhoaPhong}
                    </td>
                    <td className="px-3 py-2.5 font-medium">{kp.tenKhoaPhong}</td>
                    <td className="px-3 py-2.5 text-[var(--text-secondary)]">
                      {kp.tenTang ? (
                        <span className="font-medium text-[var(--text-primary)]">{kp.tenTang}</span>
                      ) : null}
                      {kp.tenTang && tenToaNhaGon ? ' · ' : ''}
                      {tenToaNhaGon ?? (!kp.tenTang ? '—' : '')}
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
      ) : (
        <SoDoCayBenhVien />
      )}

      <Dialog open={moThem} onOpenChange={setMoThem}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Thêm khoa phòng mới</DialogTitle>
          </DialogHeader>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              taoMutation.mutate();
            }}
            className="space-y-3"
          >
            <div>
              <label className="mb-1 block text-xs font-medium">Mã khoa phòng *</label>
              <Input required value={maKhoaPhong} onChange={(e) => setMaKhoaPhong(e.target.value)} placeholder="KDL" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Tên khoa phòng *</label>
              <Input required value={tenKhoaPhong} onChange={(e) => setTenKhoaPhong(e.target.value)} placeholder="Khoa Da liễu" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Người phụ trách</label>
              <Input value={truongKhoa} onChange={(e) => setTruongKhoa(e.target.value)} />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setMoThem(false)}>
                Hủy
              </Button>
              <Button type="submit" dangTai={taoMutation.isPending}>
                Lưu khoa phòng
              </Button>
            </div>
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
          if (khoaCanXoa) xoaMutation.mutate(khoaCanXoa.id);
        }}
      />
    </div>
  );
}

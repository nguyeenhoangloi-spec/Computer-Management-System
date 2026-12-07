'use client';

import { MA_QUYEN } from '@qltsbv/types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Boxes, Plus } from '@/components/icons/qltsbv-icons';
import { useState } from 'react';
import { toast } from 'sonner';
import { BaoVeTrang, ChucNangTheoQuyen } from '@/components/phan-quyen/bao-ve-quyen';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/empty-error-state';
import { FormActions, FormField, FormSection } from '@/components/ui/form-section';
import { Input } from '@/components/ui/input';
import { goiApi } from '@/lib/api-client';
import { dinhDangSo } from '@/lib/format';

interface NhomTaiSanItem {
  id: string;
  maNhom: string;
  tenNhom: string;
  moTa: string | null;
  laMayTinh: boolean;
  _count: { taiSan: number };
}

function NhomTaiSanNoiDung() {
  const queryClient = useQueryClient();
  const [moThem, setMoThem] = useState(false);
  const [maNhom, setMaNhom] = useState('');
  const [tenNhom, setTenNhom] = useState('');
  const [moTa, setMoTa] = useState('');

  const query = useQuery<NhomTaiSanItem[]>({
    queryKey: ['tai-san', 'nhom'],
    queryFn: () => goiApi<NhomTaiSanItem[]>('/tai-san/nhom'),
  });

  const taoMutation = useMutation({
    mutationFn: () =>
      goiApi('/tai-san/nhom', {
        method: 'POST',
        body: JSON.stringify({ maNhom, tenNhom, moTa: moTa || undefined }),
      }),
    onSuccess: () => {
      toast.success('Đã thêm nhóm tài sản mới.');
      setMoThem(false);
      setMaNhom('');
      setTenNhom('');
      setMoTa('');
      void queryClient.invalidateQueries({ queryKey: ['tai-san', 'nhom'] });
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : 'Lỗi tạo nhóm tài sản'),
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-semibold">Nhóm tài sản</h1>
        <ChucNangTheoQuyen
          quyen={MA_QUYEN.TAI_SAN_THEM}
          tenChucNang="Thêm nhóm tài sản mới"
          nhanKhiKhoa="Thêm nhóm"
        >
          <Button type="button" size="sm" onClick={() => setMoThem(true)}>
            <Plus className="h-4 w-4" /> Thêm nhóm
          </Button>
        </ChucNangTheoQuyen>
      </div>

      {query.isLoading ? (
        <Skeleton className="h-48 w-full" />
      ) : query.isError ? (
        <ErrorState thongDiep="Không thể tải nhóm tài sản." onThuLai={() => void query.refetch()} />
      ) : (query.data ?? []).length === 0 ? (
        <EmptyState
          tieuDe="Chưa có nhóm tài sản"
          moTa="Tạo nhóm tài sản đầu tiên để phân loại máy tính, thiết bị mạng và tài sản CNTT trong bệnh viện."
          hanhDong={
            <ChucNangTheoQuyen
              quyen={MA_QUYEN.TAI_SAN_THEM}
              tenChucNang="Thêm nhóm tài sản mới"
              nhanKhiKhoa="Thêm nhóm"
            >
              <Button type="button" size="sm" onClick={() => setMoThem(true)}>
                <Plus className="h-4 w-4" /> Thêm nhóm
              </Button>
            </ChucNangTheoQuyen>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {(query.data ?? []).map((g) => (
            <div
              key={g.id}
              className="mac-card min-w-0 overflow-hidden p-4 space-y-2"
            >
              <div className="flex items-start justify-between gap-2">
                <span
                  title={g.maNhom}
                  className="min-w-0 font-mono text-xs font-semibold text-[var(--primary)] [overflow-wrap:anywhere]"
                >
                  {g.maNhom}
                </span>
                <span className="shrink-0 whitespace-nowrap font-mono text-xs tabular-nums text-[var(--text-secondary)]">
                  {dinhDangSo(g._count.taiSan)} tài sản
                </span>
              </div>
              <p className="flex items-start gap-2 text-sm font-semibold text-[var(--text-primary)]">
                <Boxes className="mt-0.5 h-4 w-4 shrink-0 text-[var(--primary)]" />
                <span className="min-w-0 [overflow-wrap:anywhere]">{g.tenNhom}</span>
              </p>
              <p className="text-xs text-[var(--text-secondary)] [overflow-wrap:anywhere]">
                {g.moTa ?? 'Nhóm tài sản chuẩn hệ thống'}
              </p>
            </div>
          ))}
        </div>
      )}

      <Dialog
        open={moThem}
        onOpenChange={(open) => {
          if (!taoMutation.isPending) setMoThem(open);
        }}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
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
            className="space-y-4"
          >
            <FormSection>
              <FormField nhan="Mã nhóm" htmlFor="nts-ma" batBuoc>
                <Input
                  id="nts-ma"
                  required
                  kieuNhap="ma-dinh-danh"
                  maxLength={32}
                  value={maNhom}
                  onChange={(e) => setMaNhom(e.target.value)}
                  placeholder="BO_LUU_DIEN"
                  className="font-mono"
                />
              </FormField>
              <FormField nhan="Tên nhóm" htmlFor="nts-ten" batBuoc>
                <Input
                  id="nts-ten"
                  required
                  maxLength={120}
                  value={tenNhom}
                  onChange={(e) => setTenNhom(e.target.value)}
                  placeholder="Bộ lưu điện (UPS)"
                />
              </FormField>
              <FormField nhan="Mô tả" htmlFor="nts-mota">
                <Input
                  id="nts-mota"
                  maxLength={300}
                  value={moTa}
                  onChange={(e) => setMoTa(e.target.value)}
                  placeholder="Mô tả ngắn (tùy chọn)"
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
                Lưu nhóm
              </Button>
            </FormActions>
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

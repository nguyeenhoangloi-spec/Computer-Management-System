'use client';

import {
  CHE_DO_HIEN_THI_KHONG_CO_QUYEN,
  KHOA_CAU_HINH_PHAN_QUYEN,
  MA_QUYEN,
  type CauHinhHeThongItem,
} from '@qltsbv/types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { toast } from 'sonner';
import { Eye, EyeOff, Save, Settings2 } from '@/components/icons/qltsbv-icons';
import { BaoVeTrang } from '@/components/phan-quyen/bao-ve-quyen';
import { ConfirmDestructiveDialog } from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { ErrorState, Skeleton } from '@/components/ui/empty-error-state';
import { Input } from '@/components/ui/input';
import { MacSelect } from '@/components/ui/mac-select';
import { NGUOI_DUNG_QUERY_KEY } from '@/hooks/use-nguoi-dung-hien-tai';
import { goiApi } from '@/lib/api-client';
import { dinhDangNgayGio } from '@/lib/format';

const CAU_HINH_CHO_CAP_NHAT = new Set(['HEARTBEAT_MAT_LIEN_LAC_PHUT']);

const NHAN_NHOM_CAU_HINH: Record<string, string> = {
  BAO_MAT: 'Bảo mật & Mật khẩu mặc định',
  PHAN_QUYEN: 'Chế độ hiển thị phân quyền',
  CANH_BAO: 'Cảnh báo vận hành',
  KY_THUAT: 'Ngưỡng kỹ thuật',
  GIAM_SAT: 'Giám sát thiết bị',
};

function hienThiGiaTriXacNhan(khoa: string, giaTri: string): string {
  if (khoa === KHOA_CAU_HINH_PHAN_QUYEN.MAT_KHAU_MAC_DINH_TAI_KHOAN) {
    return `${'•'.repeat(Math.min(12, Math.max(6, giaTri.length)))} (${giaTri.length} ký tự)`;
  }
  if (khoa === KHOA_CAU_HINH_PHAN_QUYEN.BUOC_DOI_MAT_KHAU_LAN_DAU) {
    return giaTri === 'true' ? 'Bật (bắt buộc đổi MK mạnh ≥12 ký tự)' : 'Tắt (không bắt buộc)';
  }
  if (khoa === KHOA_CAU_HINH_PHAN_QUYEN.CHE_DO_HIEN_THI_KHONG_CO_QUYEN) {
    return giaTri === CHE_DO_HIEN_THI_KHONG_CO_QUYEN.HIEN_KHOA
      ? 'Hiện kèm ổ khóa (HIEN_KHOA)'
      : 'Ẩn hoàn toàn (AN)';
  }
  return giaTri;
}

function CauHinhHeThongNoiDung() {
  const queryClient = useQueryClient();
  const [nhapGiaTri, setNhapGiaTri] = useState<Record<string, string>>({});
  const [hienMatKhauMacDinh, setHienMatKhauMacDinh] = useState(false);
  const [cauHinhCanLuu, setCauHinhCanLuu] = useState<{
    item: CauHinhHeThongItem;
    giaTriMoi: string;
  } | null>(null);

  const query = useQuery<CauHinhHeThongItem[]>({
    queryKey: ['cau-hinh', 'list'],
    queryFn: () => goiApi<CauHinhHeThongItem[]>('/cau-hinh'),
  });

  const luuMutation = useMutation({
    mutationFn: ({ khoa, giaTri }: { khoa: string; giaTri: string }) =>
      goiApi(`/cau-hinh/${encodeURIComponent(khoa)}`, {
        method: 'PATCH',
        body: JSON.stringify({ giaTri }),
      }),
    onSuccess: (_, vars) => {
      toast.success('Đã cập nhật cấu hình hệ thống và áp dụng ngay.');
      setCauHinhCanLuu(null);
      setNhapGiaTri((prev) => {
        const next = { ...prev };
        delete next[vars.khoa];
        return next;
      });
      void queryClient.invalidateQueries({ queryKey: ['cau-hinh'] });
      void queryClient.invalidateQueries({ queryKey: NGUOI_DUNG_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: ['nguoi-dung', 'tham-chieu'] });
    },
    onError: (err) => {
      setCauHinhCanLuu(null);
      toast.error(err instanceof Error ? err.message : 'Lỗi lưu cấu hình');
    },
  });

  const danhSach = query.data ?? [];

  return (
    <div className="mx-auto max-w-4xl space-y-4">
      <div>
        <h1 className="text-xl font-semibold">Cấu hình hệ thống</h1>
        <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
          Quản lý mật khẩu mặc định khi cấp tài khoản, chế độ hiển thị phân quyền và các ngưỡng vận hành.
        </p>
      </div>

      {query.isLoading ? (
        <Skeleton className="h-64 w-full" />
      ) : query.isError ? (
        <ErrorState
          thongDiep="Không thể tải cấu hình hệ thống."
          onThuLai={() => void query.refetch()}
        />
      ) : (
        <div className="space-y-3">
          {danhSach.map((item) => {
            const val = nhapGiaTri[item.khoaCauHinh] ?? item.giaTri;
            const daThayDoi = val.trim() !== item.giaTri.trim();
            const laMatKhau =
              item.khoaCauHinh === KHOA_CAU_HINH_PHAN_QUYEN.MAT_KHAU_MAC_DINH_TAI_KHOAN;
            const laBuocDoiMk =
              item.khoaCauHinh === KHOA_CAU_HINH_PHAN_QUYEN.BUOC_DOI_MAT_KHAU_LAN_DAU;
            const laCheDoHienThi =
              item.khoaCauHinh === KHOA_CAU_HINH_PHAN_QUYEN.CHE_DO_HIEN_THI_KHONG_CO_QUYEN;

            return (
              <div
                key={item.id}
                className="flex flex-col justify-between gap-3 rounded-[var(--radius-12)] border border-[var(--border)] bg-[var(--bg-surface)] p-4 sm:flex-row sm:items-center"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="flex items-center gap-2 font-mono text-xs font-semibold text-[var(--primary)]">
                      <Settings2 className="h-3.5 w-3.5 shrink-0" /> {item.khoaCauHinh}
                    </p>
                    {CAU_HINH_CHO_CAP_NHAT.has(item.khoaCauHinh) ? (
                      <span className="rounded-full bg-[var(--warning-soft)] px-2 py-0.5 text-xs font-medium text-[var(--warning)]">
                        Chờ cập nhật · Agent giám sát
                      </span>
                    ) : (
                      <span className="rounded-full bg-[var(--success-soft)] px-2 py-0.5 text-xs font-medium text-[var(--success)]">
                        Đang áp dụng
                      </span>
                    )}
                  </div>
                  <p className="text-xs leading-relaxed text-[var(--text-primary)]">
                    {item.moTa ?? 'Tham số hệ thống'}
                  </p>
                  <p className="text-xs text-[var(--text-muted)]">
                    Nhóm: {NHAN_NHOM_CAU_HINH[item.nhom] ?? item.nhom} · Cập nhật:{' '}
                    {dinhDangNgayGio(item.ngayCapNhat)}
                  </p>
                </div>

                <div className="flex w-full shrink-0 flex-wrap items-center gap-2 sm:w-auto sm:flex-nowrap">
                  {laMatKhau ? (
                    <div className="relative w-full sm:w-52">
                      <Input
                        aria-label="Mật khẩu mặc định cấp tài khoản"
                        type={hienMatKhauMacDinh ? 'text' : 'password'}
                        className="pr-11 font-mono"
                        value={val}
                        onChange={(e) =>
                          setNhapGiaTri((prev) => ({ ...prev, [item.khoaCauHinh]: e.target.value }))
                        }
                        placeholder="Tối thiểu 6 ký tự"
                      />
                      <button
                        type="button"
                        onClick={() => setHienMatKhauMacDinh((v) => !v)}
                        aria-label={hienMatKhauMacDinh ? 'Ẩn mật khẩu mặc định' : 'Hiện mật khẩu mặc định'}
                        className="absolute right-0.5 top-1/2 -translate-y-1/2 inline-flex h-11 w-11 sm:h-8 sm:w-8 items-center justify-center rounded-[var(--radius-4)] text-[var(--text-secondary)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] cursor-pointer"
                      >
                        {hienMatKhauMacDinh ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  ) : laBuocDoiMk ? (
                    <MacSelect
                      ariaLabel="Bắt buộc đổi mật khẩu lần đầu"
                      value={val === 'false' ? 'false' : 'true'}
                      onChange={(next) =>
                        setNhapGiaTri((prev) => ({ ...prev, [item.khoaCauHinh]: next }))
                      }
                      searchable={false}
                      className="w-full sm:w-64"
                      options={[
                        { value: 'true', label: 'Bật — Đổi MK mạnh lần đầu' },
                        { value: 'false', label: 'Tắt — Tùy chọn từng tài khoản' },
                      ]}
                    />
                  ) : laCheDoHienThi ? (
                    <MacSelect
                      ariaLabel="Chế độ hiển thị chức năng chưa được cấp phép"
                      value={
                        val === CHE_DO_HIEN_THI_KHONG_CO_QUYEN.HIEN_KHOA
                          ? CHE_DO_HIEN_THI_KHONG_CO_QUYEN.HIEN_KHOA
                          : CHE_DO_HIEN_THI_KHONG_CO_QUYEN.AN
                      }
                      onChange={(next) =>
                        setNhapGiaTri((prev) => ({ ...prev, [item.khoaCauHinh]: next }))
                      }
                      searchable={false}
                      className="w-full sm:w-64"
                      options={[
                        {
                          value: CHE_DO_HIEN_THI_KHONG_CO_QUYEN.AN,
                          label: 'Ẩn hoàn toàn (AN)',
                        },
                        {
                          value: CHE_DO_HIEN_THI_KHONG_CO_QUYEN.HIEN_KHOA,
                          label: 'Hiện kèm ổ khóa (HIEN_KHOA)',
                        },
                      ]}
                    />
                  ) : (
                    <Input
                      aria-label={item.khoaCauHinh}
                      className="w-full sm:w-36 font-mono"
                      value={val}
                      onChange={(e) =>
                        setNhapGiaTri((prev) => ({ ...prev, [item.khoaCauHinh]: e.target.value }))
                      }
                    />
                  )}

                  <Button
                    type="button"
                    size="sm"
                    variant={daThayDoi ? 'primary' : 'outline'}
                    disabled={!daThayDoi}
                    dangTai={
                      luuMutation.isPending &&
                      cauHinhCanLuu?.item.khoaCauHinh === item.khoaCauHinh
                    }
                    onClick={() => setCauHinhCanLuu({ item, giaTriMoi: val.trim() })}
                  >
                    <Save className="h-3.5 w-3.5" /> Lưu
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmDestructiveDialog
        open={Boolean(cauHinhCanLuu)}
        onOpenChange={(open) => !open && setCauHinhCanLuu(null)}
        tieuDe={`Cập nhật cấu hình "${cauHinhCanLuu?.item.khoaCauHinh ?? ''}"?`}
        moTa={
          cauHinhCanLuu
            ? `Thay đổi từ "${hienThiGiaTriXacNhan(cauHinhCanLuu.item.khoaCauHinh, cauHinhCanLuu.item.giaTri)}" sang "${hienThiGiaTriXacNhan(cauHinhCanLuu.item.khoaCauHinh, cauHinhCanLuu.giaTriMoi)}". Tham số có hiệu lực ngay trên toàn hệ thống.`
            : ''
        }
        nhanXacNhan="Lưu cấu hình"
        bienThe="primary"
        dangXuLy={luuMutation.isPending}
        onConfirm={() => {
          if (cauHinhCanLuu && !luuMutation.isPending) {
            luuMutation.mutate({
              khoa: cauHinhCanLuu.item.khoaCauHinh,
              giaTri: cauHinhCanLuu.giaTriMoi,
            });
          }
        }}
      />
    </div>
  );
}

export default function CauHinhHeThongPage() {
  return (
    <BaoVeTrang quyenYeuCau={MA_QUYEN.CAU_HINH_QUAN_LY} tenChucNang="Quản lý cấu hình hệ thống">
      <CauHinhHeThongNoiDung />
    </BaoVeTrang>
  );
}

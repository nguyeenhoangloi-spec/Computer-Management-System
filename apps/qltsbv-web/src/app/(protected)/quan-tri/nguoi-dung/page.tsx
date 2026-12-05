'use client';

import {
  PHAM_VI_DU_LIEU,
  type KhoaPhongNode,
  type PaginatedResponse,
  type PhamViDuLieu,
} from '@qltsbv/types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Lock, Plus, Unlock } from '@/components/icons/qltsbv-icons';
import { useState } from 'react';
import { toast } from 'sonner';
import { ConfirmDestructiveDialog } from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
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
import { MacSelect } from '@/components/ui/mac-select';
import { goiApi } from '@/lib/api-client';
import { dinhDangNgayGio } from '@/lib/format';
import { xuLyEscOTimKiem } from '@/lib/keyboard-shortcuts';

interface NguoiDungRow {
  id: string;
  tenDangNhap: string;
  hoTen: string;
  email: string;
  chucDanh: string | null;
  dangHoatDong: boolean;
  daKhoa: boolean;
  mfaDaBat: boolean;
  phamViDuLieu: PhamViDuLieu;
  lanDangNhapCuoi: string | null;
  vaiTro: Array<{ id: string; maVaiTro: string; tenVaiTro: string }>;
  khoaPhongPhamVi: Array<{ id: string; tenKhoaPhong: string }>;
}

interface VaiTroItem {
  id: string;
  maVaiTro: string;
  tenVaiTro: string;
}

export default function QuanTriNguoiDungPage() {
  const queryClient = useQueryClient();
  const [timKiem, setTimKiem] = useState('');
  const [moTao, setMoTao] = useState(false);
  const [taiKhoanCanDoiTrangThai, setTaiKhoanCanDoiTrangThai] = useState<NguoiDungRow | null>(null);

  const [tenDangNhap, setTenDangNhap] = useState('');
  const [hoTen, setHoTen] = useState('');
  const [email, setEmail] = useState('');
  const [matKhau, setMatKhau] = useState('');
  const [chucDanh, setChucDanh] = useState('');
  const [phamViDuLieu, setPhamViDuLieu] = useState<string>(PHAM_VI_DU_LIEU.THEO_KHOA_PHONG);
  const [vaiTroIds, setVaiTroIds] = useState<string[]>([]);
  const [khoaPhongIds, setKhoaPhongIds] = useState<string[]>([]);

  const usersQuery = useQuery<PaginatedResponse<NguoiDungRow>>({
    queryKey: ['nguoi-dung', 'list', timKiem],
    queryFn: () =>
      goiApi<PaginatedResponse<NguoiDungRow>>(
        `/nguoi-dung?timKiem=${encodeURIComponent(timKiem)}`,
      ),
  });

  const rolesQuery = useQuery<VaiTroItem[]>({
    queryKey: ['vai-tro', 'list'],
    queryFn: () => goiApi<VaiTroItem[]>('/vai-tro'),
  });

  const deptsQuery = useQuery<KhoaPhongNode[]>({
    queryKey: ['khoa-phong', 'list'],
    queryFn: () => goiApi<KhoaPhongNode[]>('/khoa-phong'),
  });

  const taoMutation = useMutation({
    mutationFn: () =>
      goiApi('/nguoi-dung', {
        method: 'POST',
        body: JSON.stringify({
          tenDangNhap,
          hoTen,
          email,
          matKhau,
          chucDanh: chucDanh || null,
          phamViDuLieu,
          vaiTroIds,
          khoaPhongIds,
        }),
      }),
    onSuccess: () => {
      toast.success('Đã tạo tài khoản nội bộ mới.');
      setMoTao(false);
      setTenDangNhap('');
      setHoTen('');
      setEmail('');
      setMatKhau('');
      setVaiTroIds([]);
      setKhoaPhongIds([]);
      void queryClient.invalidateQueries({ queryKey: ['nguoi-dung'] });
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : 'Lỗi tạo tài khoản'),
  });

  const khoaMutation = useMutation({
    mutationFn: ({ id, daKhoa }: { id: string; daKhoa: boolean }) =>
      goiApi(`/nguoi-dung/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ daKhoa }),
      }),
    onSuccess: (_, vars) => {
      toast.success(vars.daKhoa ? 'Đã khóa tài khoản.' : 'Đã mở khóa tài khoản.');
      setTaiKhoanCanDoiTrangThai(null);
      void queryClient.invalidateQueries({ queryKey: ['nguoi-dung'] });
    },
    onError: (err) => {
      setTaiKhoanCanDoiTrangThai(null);
      toast.error(err instanceof Error ? err.message : 'Lỗi cập nhật trạng thái');
    },
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-semibold">Người dùng</h1>
        <Button type="button" size="sm" onClick={() => setMoTao(true)}>
          <Plus className="h-4 w-4" /> Tạo tài khoản
        </Button>
      </div>

      <div className="rounded-[var(--radius-12)] border border-[var(--border)] bg-[var(--bg-surface)] p-3">
        <Input
          data-phim-tat-tim-kiem="true"
          placeholder="Tên đăng nhập, họ tên, email..."
          value={timKiem}
          onChange={(e) => setTimKiem(e.target.value)}
          onKeyDown={(e) => xuLyEscOTimKiem(e, timKiem, () => setTimKiem(''))}
        />
      </div>

      {usersQuery.isLoading ? (
        <Skeleton className="h-64 w-full" />
      ) : usersQuery.isError ? (
        <ErrorState thongDiep="Không thể tải danh sách người dùng." onThuLai={() => void usersQuery.refetch()} />
      ) : (
        <div className="mac-card overflow-hidden">
          <div className="max-h-[calc(100dvh-265px)] min-h-[260px] overflow-auto [scrollbar-gutter:stable]">
            <table className="w-full border-collapse text-left text-xs">
              <thead className="sticky top-0 z-10 border-b border-[var(--border)] bg-[var(--bg-surface-elevated)] font-semibold text-[var(--text-secondary)]">
              <tr>
                <th className="px-3 py-2.5">Tài khoản</th>
                <th className="px-3 py-2.5">Họ tên / Chức danh</th>
                <th className="px-3 py-2.5">Vai trò</th>
                <th className="px-3 py-2.5">Phạm vi dữ liệu</th>
                <th className="px-3 py-2.5">MFA</th>
                <th className="px-3 py-2.5">Đăng nhập cuối</th>
                <th className="w-[118px] px-3 py-2.5 whitespace-nowrap">Trạng thái</th>
                <th className="w-[136px] px-3 py-2.5 whitespace-nowrap">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {(usersQuery.data?.danhSach ?? []).map((u) => (
                <tr key={u.id} className="hover:bg-[var(--bg-subtle)]">
                  <td className="px-3 py-2.5">
                    <p className="font-mono font-semibold text-[var(--primary)]">{u.tenDangNhap}</p>
                    <p className="text-[11px] text-[var(--text-muted)]">{u.email}</p>
                  </td>
                  <td className="px-3 py-2.5">
                    <p className="font-medium">{u.hoTen}</p>
                    <p className="text-[11px] text-[var(--text-secondary)]">{u.chucDanh ?? '—'}</p>
                  </td>
                  <td className="px-3 py-2.5">
                    <div className="flex flex-wrap gap-1">
                      {u.vaiTro.map((r) => (
                        <span
                          key={r.id}
                          className="rounded bg-[var(--primary-soft)] px-2 py-0.5 text-[11px] font-medium text-[var(--primary)]"
                        >
                          {r.tenVaiTro}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-3 py-2.5">
                    {u.phamViDuLieu === 'TOAN_BENH_VIEN'
                      ? 'Toàn bệnh viện'
                      : `${u.khoaPhongPhamVi.map((k) => k.tenKhoaPhong).join(', ') || 'Chưa gán khoa'}`}
                  </td>
                  <td className="px-3 py-2.5 whitespace-nowrap">
                    {u.mfaDaBat ? 'Đã bật' : 'Chưa bật'}
                  </td>
                  <td className="px-3 py-2.5 font-mono text-[11px] whitespace-nowrap">
                    {dinhDangNgayGio(u.lanDangNhapCuoi)}
                  </td>
                  <td className="w-[118px] px-3 py-2.5 whitespace-nowrap">
                    {u.daKhoa ? (
                      <span className="inline-flex w-[92px] items-center justify-center rounded-full bg-[var(--error-soft)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--error)]">
                        Đang khóa
                      </span>
                    ) : (
                      <span className="inline-flex w-[92px] items-center justify-center rounded-full bg-[var(--success-soft)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--success)]">
                        Hoạt động
                      </span>
                    )}
                  </td>
                  <td className="w-[136px] px-3 py-2.5 whitespace-nowrap">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="w-[112px] justify-center whitespace-nowrap"
                      disabled={khoaMutation.isPending}
                      onClick={() => setTaiKhoanCanDoiTrangThai(u)}
                    >
                      {u.daKhoa ? (
                        <>
                          <Unlock className="h-3.5 w-3.5 shrink-0" /> Mở khóa
                        </>
                      ) : (
                        <>
                          <Lock className="h-3.5 w-3.5 shrink-0" /> Khóa
                        </>
                      )}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
            </table>
          </div>
        </div>
      )}

      <Dialog
        open={moTao}
        onOpenChange={(open) => {
          if (!taoMutation.isPending) setMoTao(open);
        }}
      >
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>Tạo tài khoản</DialogTitle>
            <DialogDescription className="sr-only">
              Mật khẩu phải có tối thiểu 12 ký tự gồm chữ hoa, thường, số và ký tự đặc biệt.
            </DialogDescription>
          </DialogHeader>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (taoMutation.isPending || vaiTroIds.length === 0) return;
              taoMutation.mutate();
            }}
            className="space-y-4"
          >
            <FormSection tieuDe="Thông tin tài khoản">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <FormField nhan="Tên đăng nhập" htmlFor="nd-user" batBuoc>
                  <Input
                    id="nd-user"
                    required
                    value={tenDangNhap}
                    onChange={(e) => setTenDangNhap(e.target.value)}
                    placeholder="nguyen.vana"
                  />
                </FormField>
                <FormField nhan="Họ và tên" htmlFor="nd-hoten" batBuoc>
                  <Input
                    id="nd-hoten"
                    required
                    value={hoTen}
                    onChange={(e) => setHoTen(e.target.value)}
                    placeholder="Nguyễn Văn A"
                  />
                </FormField>
                <FormField nhan="Email nội bộ" htmlFor="nd-email" batBuoc>
                  <Input
                    id="nd-email"
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="ten@bvdnc.vn"
                  />
                </FormField>
                <FormField nhan="Chức danh" htmlFor="nd-chucdanh">
                  <Input
                    id="nd-chucdanh"
                    value={chucDanh}
                    onChange={(e) => setChucDanh(e.target.value)}
                    placeholder="Kỹ thuật viên, Điều dưỡng..."
                  />
                </FormField>
                <FormField nhan="Mật khẩu khởi tạo" htmlFor="nd-mk" batBuoc>
                  <Input
                    id="nd-mk"
                    required
                    type="password"
                    value={matKhau}
                    onChange={(e) => setMatKhau(e.target.value)}
                    placeholder="≥ 12 ký tự (A-z, 0-9, !@#)"
                  />
                </FormField>
                <FormField nhan="Phạm vi dữ liệu">
                  <MacSelect
                    ariaLabel="Chọn phạm vi dữ liệu"
                    value={phamViDuLieu}
                    onChange={setPhamViDuLieu}
                    searchable={false}
                    className="w-full"
                    options={[
                      { value: PHAM_VI_DU_LIEU.TOAN_BENH_VIEN, label: 'Toàn bệnh viện' },
                      { value: PHAM_VI_DU_LIEU.THEO_KHOA_PHONG, label: 'Theo khoa phòng được gán' },
                      { value: PHAM_VI_DU_LIEU.THEO_CO_SO, label: 'Theo cơ sở' },
                    ]}
                  />
                </FormField>
              </div>
            </FormSection>

            <FormSection tieuDe="Vai trò" batBuoc>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {(rolesQuery.data ?? []).map((r) => (
                  <label
                    key={r.id}
                    className="flex items-center gap-2.5 rounded-[var(--radius-6)] bg-[var(--bg-surface)] px-3 py-2 text-xs text-[var(--text-primary)] cursor-pointer transition-colors hover:bg-[var(--bg-surface-hover)]"
                  >
                    <Checkbox
                      checked={vaiTroIds.includes(r.id)}
                      onCheckedChange={(v) =>
                        setVaiTroIds((prev) =>
                          v ? [...prev, r.id] : prev.filter((id) => id !== r.id),
                        )
                      }
                    />
                    <span>{r.tenVaiTro}</span>
                  </label>
                ))}
              </div>
            </FormSection>

            {phamViDuLieu !== PHAM_VI_DU_LIEU.TOAN_BENH_VIEN ? (
              <FormSection tieuDe="Khoa phòng được phép truy cập">
                <div className="mac-scroll-clean max-h-40 overflow-y-auto grid grid-cols-1 gap-1.5 sm:grid-cols-2 pr-1">
                  {(deptsQuery.data ?? []).map((kp) => (
                    <label
                      key={kp.id}
                      className="flex items-center gap-2.5 rounded-[var(--radius-6)] bg-[var(--bg-surface)] px-3 py-2 text-xs text-[var(--text-primary)] cursor-pointer transition-colors hover:bg-[var(--bg-surface-hover)]"
                    >
                      <Checkbox
                        checked={khoaPhongIds.includes(kp.id)}
                        onCheckedChange={(v) =>
                          setKhoaPhongIds((prev) =>
                            v ? [...prev, kp.id] : prev.filter((id) => id !== kp.id),
                          )
                        }
                      />
                      <span className="truncate">{kp.tenKhoaPhong}</span>
                    </label>
                  ))}
                </div>
              </FormSection>
            ) : null}

            <FormActions>
              <Button
                type="button"
                variant="outline"
                disabled={taoMutation.isPending}
                onClick={() => setMoTao(false)}
              >
                Hủy
              </Button>
              <Button type="submit" disabled={vaiTroIds.length === 0} dangTai={taoMutation.isPending}>
                Tạo tài khoản
              </Button>
            </FormActions>
          </form>
        </DialogContent>
      </Dialog>
      <ConfirmDestructiveDialog
        open={Boolean(taiKhoanCanDoiTrangThai)}
        onOpenChange={(open) => !open && setTaiKhoanCanDoiTrangThai(null)}
        tieuDe={
          taiKhoanCanDoiTrangThai?.daKhoa
            ? `Mở khóa tài khoản "${taiKhoanCanDoiTrangThai.hoTen}" (${taiKhoanCanDoiTrangThai.tenDangNhap})?`
            : `Khóa tài khoản "${taiKhoanCanDoiTrangThai?.hoTen ?? ''}" (${taiKhoanCanDoiTrangThai?.tenDangNhap ?? ''})?`
        }
        moTa={
          taiKhoanCanDoiTrangThai?.daKhoa
            ? 'Tài khoản sẽ được khôi phục quyền đăng nhập vào hệ thống theo vai trò và phạm vi dữ liệu hiện có.'
            : 'Tài khoản sẽ bị vô hiệu hóa đăng nhập ngay lập tức cho đến khi quản trị viên mở khóa lại.'
        }
        nhanXacNhan={taiKhoanCanDoiTrangThai?.daKhoa ? 'Mở khóa tài khoản' : 'Khóa tài khoản'}
        bienThe={taiKhoanCanDoiTrangThai?.daKhoa ? 'primary' : 'destructive'}
        dangXuLy={khoaMutation.isPending}
        onConfirm={() => {
          if (taiKhoanCanDoiTrangThai && !khoaMutation.isPending) {
            khoaMutation.mutate({
              id: taiKhoanCanDoiTrangThai.id,
              daKhoa: !taiKhoanCanDoiTrangThai.daKhoa,
            });
          }
        }}
      />
    </div>
  );
}

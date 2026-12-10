'use client';

import {
  CHE_DO_MAT_KHAU_KHOI_TAO,
  MA_QUYEN,
  PHAM_VI_DU_LIEU,
  type CoSoTomTat,
  type KhoaPhongTomTat,
  type PaginatedResponse,
  type PhamViDuLieu,
  type PhieuBanGiaoTaiKhoan,
  type QuyenRiengItem,
} from '@qltsbv/types';
import * as Tooltip from '@radix-ui/react-tooltip';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useMemo, useState } from 'react';
import { toast } from 'sonner';
import {
  Edit,
  Eye,
  EyeOff,
  IconChimNen,
  KeyRound,
  Lock,
  LogOut,
  Plus,
  Settings2,
  ShieldCheck,
  SlidersHorizontal,
  Unlock,
  UsersRound,
  X,
} from '@/components/icons/qltsbv-icons';
import { BaoVeTrang, useBaoCaoThieuQuyen } from '@/components/phan-quyen/bao-ve-quyen';
import { PhieuBanGiaoTaiKhoanDialog } from '@/components/quan-tri/phieu-ban-giao-tai-khoan-dialog';
import {
  QuyenRiengTaiKhoanDialog,
  type QuyenThamChieu,
} from '@/components/quan-tri/quyen-rieng-tai-khoan-dialog';
import { ConfirmDestructiveDialog } from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  TableActionTooltip,
  tableActionIconClass,
} from '@/components/ui/table-action-button';
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/empty-error-state';
import { FormActions, FormField, FormSection } from '@/components/ui/form-section';
import { Input } from '@/components/ui/input';
import { MacSearchInput } from '@/components/ui/mac-search-input';
import { MacSelect } from '@/components/ui/mac-select';
import { NavIconButton } from '@/components/ui/nav-icon-button';
import { NGUOI_DUNG_QUERY_KEY, useNguoiDungHienTai } from '@/hooks/use-nguoi-dung-hien-tai';
import { goiApi } from '@/lib/api-client';
import { dinhDangNgayGio, dinhDangSo } from '@/lib/format';
import { moTaPhamVi } from '@/lib/phan-quyen';

interface NguoiDungRow {
  id: string;
  tenDangNhap: string;
  hoTen: string;
  email: string;
  chucDanh: string | null;
  dangHoatDong: boolean;
  daKhoa: boolean;
  mfaDaBat: boolean;
  buocDoiMatKhau: boolean;
  phamViDuLieu: PhamViDuLieu;
  lanDangNhapCuoi: string | null;
  vaiTro: Array<{ id: string; maVaiTro: string; tenVaiTro: string }>;
  quyenTuVaiTro: string[];
  quyenRieng: QuyenRiengItem[];
  soQuyenHieuLuc: number;
  soQuyenCapThem: number;
  soQuyenThuHoi: number;
  soPhienHoatDong: number;
  khoaPhongPhamVi: KhoaPhongTomTat[];
  coSoPhamVi: CoSoTomTat[];
}

interface DuLieuThamChieu {
  vaiTro: Array<{
    id: string;
    maVaiTro: string;
    tenVaiTro: string;
    moTa: string | null;
    laHeThong: boolean;
    quyen: Array<{ id: string; maQuyen: string; tenQuyen: string; nhomQuyen: string }>;
  }>;
  quyen: QuyenThamChieu[];
  khoaPhong: Array<{ id: string; maKhoaPhong: string; tenKhoaPhong: string; coSoId: string | null }>;
  coSo: CoSoTomTat[];
  cauHinhMatKhau: {
    doDaiMatKhauMacDinh: number;
    buocDoiMatKhauMacDinh: boolean;
  };
}

function ChinhSuaTaiKhoanDialog({
  taiKhoan,
  roles,
  depts,
  coSoList,
  onDong,
}: {
  taiKhoan: NguoiDungRow;
  roles: DuLieuThamChieu['vaiTro'];
  depts: DuLieuThamChieu['khoaPhong'];
  coSoList: CoSoTomTat[];
  onDong: () => void;
}) {
  const queryClient = useQueryClient();
  const [suaHoTen, setSuaHoTen] = useState(taiKhoan.hoTen);
  const [suaEmail, setSuaEmail] = useState(taiKhoan.email);
  const [suaChucDanh, setSuaChucDanh] = useState(taiKhoan.chucDanh ?? '');
  const [suaPhamVi, setSuaPhamVi] = useState<string>(taiKhoan.phamViDuLieu);
  const [suaVaiTroIds, setSuaVaiTroIds] = useState<string[]>(() =>
    taiKhoan.vaiTro.map((r) => r.id),
  );
  const [suaKhoaPhongIds, setSuaKhoaPhongIds] = useState<string[]>(() =>
    taiKhoan.khoaPhongPhamVi.map((k) => k.id),
  );
  const [suaCoSoIds, setSuaCoSoIds] = useState<string[]>(() =>
    taiKhoan.coSoPhamVi.map((c) => c.id),
  );
  const [suaBuocDoiMk, setSuaBuocDoiMk] = useState(taiKhoan.buocDoiMatKhau);
  const [locKhoaSua, setLocKhoaSua] = useState('');

  const khoaLocSua = useMemo(() => {
    const q = locKhoaSua.trim().toLowerCase();
    if (!q) return depts;
    return depts.filter((k) => `${k.maKhoaPhong} ${k.tenKhoaPhong}`.toLowerCase().includes(q));
  }, [depts, locKhoaSua]);

  const phamViSuaHopLe =
    suaPhamVi === PHAM_VI_DU_LIEU.TOAN_BENH_VIEN ||
    (suaPhamVi === PHAM_VI_DU_LIEU.THEO_KHOA_PHONG && suaKhoaPhongIds.length > 0) ||
    (suaPhamVi === PHAM_VI_DU_LIEU.THEO_CO_SO && suaCoSoIds.length > 0);

  const suaMutation = useMutation({
    mutationFn: () =>
      goiApi(`/nguoi-dung/${taiKhoan.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          hoTen: suaHoTen.trim(),
          email: suaEmail.trim(),
          chucDanh: suaChucDanh.trim() || null,
          phamViDuLieu: suaPhamVi,
          vaiTroIds: suaVaiTroIds,
          khoaPhongIds: suaPhamVi === PHAM_VI_DU_LIEU.THEO_KHOA_PHONG ? suaKhoaPhongIds : [],
          coSoIds: suaPhamVi === PHAM_VI_DU_LIEU.THEO_CO_SO ? suaCoSoIds : [],
          buocDoiMatKhau: suaBuocDoiMk,
        }),
      }),
    onSuccess: () => {
      toast.success('Đã cập nhật thông tin, vai trò và phạm vi tài khoản.');
      void queryClient.invalidateQueries({ queryKey: ['nguoi-dung'] });
      void queryClient.invalidateQueries({ queryKey: NGUOI_DUNG_QUERY_KEY });
      onDong();
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : 'Lỗi cập nhật tài khoản'),
  });

  return (
    <Dialog open onOpenChange={(o) => !o && !suaMutation.isPending && onDong()}>
      <DialogContent className="relative flex max-w-[600px] flex-col overflow-hidden p-0">
        <DialogScrollEdge viTri="top" className="h-[96px] sm:h-[82px]" />
        <DialogHeader className="pointer-events-none absolute inset-x-0 top-0 z-20 mb-0 px-4 pb-2.5 pt-3.5 pr-12 sm:px-4 sm:pt-3.5 sm:pr-12">
          <DialogTitle>Chỉnh sửa tài khoản — {taiKhoan.tenDangNhap}</DialogTitle>
          <DialogDescription>
            Cập nhật thông tin cá nhân, vai trò và phạm vi truy cập khoa phòng / cơ sở.
          </DialogDescription>
        </DialogHeader>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (suaMutation.isPending || suaVaiTroIds.length === 0 || !phamViSuaHopLe) return;
            suaMutation.mutate();
          }}
          className="relative flex min-h-0 flex-1 flex-col overflow-hidden"
        >
          <div className="mac-scroll-clean min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-3.5 pb-[72px] pt-[84px] [scroll-padding-bottom:80px] [scroll-padding-top:88px] sm:px-4 sm:pt-[68px]">
            <FormSection tieuDe="Thông tin chung">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <FormField nhan="Họ và tên" htmlFor="sua-hoten" batBuoc>
                  <Input
                    id="sua-hoten"
                    required
                    maxLength={120}
                    value={suaHoTen}
                    onChange={(e) => setSuaHoTen(e.target.value)}
                  />
                </FormField>
                <FormField nhan="Email nội bộ" htmlFor="sua-email" batBuoc>
                  <Input
                    id="sua-email"
                    required
                    type="email"
                    kieuNhap="email"
                    maxLength={160}
                    value={suaEmail}
                    onChange={(e) => setSuaEmail(e.target.value)}
                  />
                </FormField>
                <FormField nhan="Chức danh" htmlFor="sua-chucdanh">
                  <Input
                    id="sua-chucdanh"
                    maxLength={120}
                    value={suaChucDanh}
                    onChange={(e) => setSuaChucDanh(e.target.value)}
                  />
                </FormField>
                <div className="flex items-end pb-2">
                  <label className="flex items-center gap-2 text-xs text-[var(--text-primary)] cursor-pointer">
                    <Checkbox
                      checked={suaBuocDoiMk}
                      onCheckedChange={(v) => setSuaBuocDoiMk(Boolean(v))}
                    />
                    <span>Yêu cầu đổi mật khẩu ở lần truy cập tiếp theo</span>
                  </label>
                </div>
              </div>
            </FormSection>

            <FormSection tieuDe="Vai trò" batBuoc>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {roles.map((r) => (
                  <label
                    key={r.id}
                    className="flex items-center justify-between gap-2 rounded-[var(--radius-6)] bg-[var(--bg-control)] px-3 py-2 text-xs text-[var(--text-primary)] cursor-pointer transition-colors hover:bg-[var(--bg-control-hover)]"
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Checkbox
                        checked={suaVaiTroIds.includes(r.id)}
                        onCheckedChange={(v) =>
                          setSuaVaiTroIds((prev) =>
                            v ? [...prev, r.id] : prev.filter((id) => id !== r.id),
                          )
                        }
                      />
                      <span className="truncate" title={r.tenVaiTro}>{r.tenVaiTro}</span>
                    </span>
                    <span className="shrink-0 text-xs text-[var(--text-muted)] tabular-nums">
                      {dinhDangSo(r.quyen.length)} quyền
                    </span>
                  </label>
                ))}
              </div>
            </FormSection>

            <FormSection tieuDe="Phạm vi dữ liệu">
              <MacSelect
                ariaLabel="Phạm vi dữ liệu tài khoản"
                value={suaPhamVi}
                onChange={setSuaPhamVi}
                searchable={false}
                className="w-full"
                options={[
                  { value: PHAM_VI_DU_LIEU.TOAN_BENH_VIEN, label: 'Toàn bệnh viện' },
                  { value: PHAM_VI_DU_LIEU.THEO_KHOA_PHONG, label: 'Theo khoa phòng được gán' },
                  { value: PHAM_VI_DU_LIEU.THEO_CO_SO, label: 'Theo cơ sở được gán' },
                ]}
              />

              {suaPhamVi === PHAM_VI_DU_LIEU.THEO_KHOA_PHONG ? (
                <div className="mt-2.5 flex flex-col gap-2">
                  <Input
                    placeholder="Lọc nhanh khoa phòng..."
                    value={locKhoaSua}
                    onChange={(e) => setLocKhoaSua(e.target.value)}
                  />
                  <div className="mac-scroll-clean relative max-h-44 overflow-y-auto overflow-x-hidden overscroll-contain rounded-[var(--radius-6)] [contain:layout_paint] pr-1">
                    <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                      {khoaLocSua.map((kp) => (
                        <label
                          key={kp.id}
                          className="relative flex min-h-8 items-center gap-2.5 rounded-[var(--radius-6)] bg-[var(--bg-control)] px-3 py-2 text-xs text-[var(--text-primary)] cursor-pointer transition-colors hover:bg-[var(--bg-control-hover)]"
                        >
                          <Checkbox
                            checked={suaKhoaPhongIds.includes(kp.id)}
                            onCheckedChange={(v) =>
                              setSuaKhoaPhongIds((prev) =>
                                v ? [...prev, kp.id] : prev.filter((id) => id !== kp.id),
                              )
                            }
                          />
                          <span className="truncate" title={kp.tenKhoaPhong}>{kp.tenKhoaPhong}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
              ) : null}

              {suaPhamVi === PHAM_VI_DU_LIEU.THEO_CO_SO ? (
                <div className="mt-2.5 space-y-1.5">
                  {coSoList.map((cs) => (
                    <label
                      key={cs.id}
                      className="flex items-center gap-2.5 rounded-[var(--radius-6)] bg-[var(--bg-control)] px-3 py-2 text-xs text-[var(--text-primary)] cursor-pointer transition-colors hover:bg-[var(--bg-control-hover)]"
                    >
                      <Checkbox
                        checked={suaCoSoIds.includes(cs.id)}
                        onCheckedChange={(v) =>
                          setSuaCoSoIds((prev) =>
                            v ? [...prev, cs.id] : prev.filter((id) => id !== cs.id),
                          )
                        }
                      />
                      <span>{cs.tenCoSo}</span>
                    </label>
                  ))}
                </div>
              ) : null}
            </FormSection>
          </div>

          <DialogScrollEdge viTri="bottom" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 px-3.5 pb-3.5 pt-4 sm:px-4">
            <FormActions className="pointer-events-auto gap-2 pt-0">
              <Button
                type="button"
                variant="outline"
                disabled={suaMutation.isPending}
                onClick={onDong}
                className="min-w-[80px] font-semibold"
              >
                Hủy
              </Button>
              <Button
                type="submit"
                disabled={suaVaiTroIds.length === 0 || !phamViSuaHopLe}
                dangTai={suaMutation.isPending}
                className="min-w-[116px] font-semibold shadow-[var(--shadow-glass)]"
              >
                Lưu thay đổi
              </Button>
            </FormActions>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function QuanTriNguoiDungNoiDung({
  timKiemUrl,
  moPhanQuyenUrl,
  moPhamViUrl,
}: {
  timKiemUrl: string;
  moPhanQuyenUrl: string;
  moPhamViUrl: boolean;
}) {
  const queryClient = useQueryClient();
  const router = useRouter();
  const pathname = usePathname();
  const { nguoiDung: toi, coQuyen, laCheDoHienKhoa } = useNguoiDungHienTai();
  const baoCaoThieuQuyen = useBaoCaoThieuQuyen();

  const coQuyenPhanQuyen = coQuyen(MA_QUYEN.VAI_TRO_QUAN_LY);
  const coQuyenCauHinh = coQuyen(MA_QUYEN.CAU_HINH_QUAN_LY);

  const [timKiem, setTimKiem] = useState(timKiemUrl);
  const [trang, setTrang] = useState(1);
  const [daDongDeepLink, setDaDongDeepLink] = useState(false);
  const [moTao, setMoTao] = useState(false);
  const [taiKhoanDangSua, setTaiKhoanDangSua] = useState<NguoiDungRow | null>(null);
  const [taiKhoanDatLaiMk, setTaiKhoanDatLaiMk] = useState<NguoiDungRow | null>(null);
  const [taiKhoanQuyenRieng, setTaiKhoanQuyenRieng] = useState<NguoiDungRow | null>(null);
  const [quyenDinhViDialog, setQuyenDinhViDialog] = useState<string | undefined>(undefined);
  const [taiKhoanCanDoiTrangThai, setTaiKhoanCanDoiTrangThai] = useState<NguoiDungRow | null>(null);
  const [taiKhoanCanThuHoiPhien, setTaiKhoanCanThuHoiPhien] = useState<NguoiDungRow | null>(null);
  const [phieuBanGiao, setPhieuBanGiao] = useState<{
    tieuDe: string;
    data: PhieuBanGiaoTaiKhoan;
  } | null>(null);

  // State form Tạo tài khoản
  const [tenDangNhap, setTenDangNhap] = useState('');
  const [hoTen, setHoTen] = useState('');
  const [email, setEmail] = useState('');
  const [chucDanh, setChucDanh] = useState('');
  const [cheDoMatKhau, setCheDoMatKhau] = useState<string>(CHE_DO_MAT_KHAU_KHOI_TAO.MAC_DINH);
  const [matKhau, setMatKhau] = useState('');
  const [hienMkTao, setHienMkTao] = useState(false);
  const [buocDoiMatKhau, setBuocDoiMatKhau] = useState(true);
  const [phamViDuLieu, setPhamViDuLieu] = useState<string>(PHAM_VI_DU_LIEU.THEO_KHOA_PHONG);
  const [vaiTroIds, setVaiTroIds] = useState<string[]>([]);
  const [khoaPhongIds, setKhoaPhongIds] = useState<string[]>([]);
  const [coSoIds, setCoSoIds] = useState<string[]>([]);
  const [locKhoaTao, setLocKhoaTao] = useState('');

  // State form Đặt lại mật khẩu
  const [resetCheDo, setResetCheDo] = useState<string>(CHE_DO_MAT_KHAU_KHOI_TAO.MAC_DINH);
  const [resetMatKhau, setResetMatKhau] = useState('');
  const [hienMkReset, setHienMkReset] = useState(false);
  const [resetBuocDoiMk, setResetBuocDoiMk] = useState(true);
  const [resetThuHoiPhien, setResetThuHoiPhien] = useState(true);

  const usersQuery = useQuery<PaginatedResponse<NguoiDungRow>>({
    queryKey: ['nguoi-dung', 'list', timKiem, trang],
    queryFn: () =>
      goiApi<PaginatedResponse<NguoiDungRow>>(
        `/nguoi-dung?timKiem=${encodeURIComponent(timKiem)}&trang=${trang}&kichThuocTrang=25`,
      ),
    placeholderData: keepPreviousData,
  });

  const refQuery = useQuery<DuLieuThamChieu>({
    queryKey: ['nguoi-dung', 'tham-chieu'],
    queryFn: () => goiApi<DuLieuThamChieu>('/nguoi-dung/tham-chieu'),
  });

  const danhSachNguoiDung = useMemo(() => usersQuery.data?.danhSach ?? [], [usersQuery.data]);
  const roles = useMemo(() => refQuery.data?.vaiTro ?? [], [refQuery.data]);
  const depts = useMemo(() => refQuery.data?.khoaPhong ?? [], [refQuery.data]);
  const coSoList = useMemo(() => refQuery.data?.coSo ?? [], [refQuery.data]);
  const tatCaQuyen = useMemo(() => refQuery.data?.quyen ?? [], [refQuery.data]);

  // Định vị tài khoản khi Admin mở link trực tiếp từ thông báo 403
  const deepLinkMatch = useMemo(() => {
    if (daDongDeepLink || (!moPhanQuyenUrl && !moPhamViUrl) || danhSachNguoiDung.length === 0) {
      return null;
    }
    return (
      danhSachNguoiDung.find((u) => u.tenDangNhap.toLowerCase() === timKiemUrl.toLowerCase()) ??
      danhSachNguoiDung[0] ??
      null
    );
  }, [daDongDeepLink, danhSachNguoiDung, moPhamViUrl, moPhanQuyenUrl, timKiemUrl]);

  const taiKhoanQuyenRiengMo =
    taiKhoanQuyenRieng ?? (moPhanQuyenUrl && coQuyenPhanQuyen ? deepLinkMatch : null);
  const quyenDinhViHieuLuc = taiKhoanQuyenRieng ? quyenDinhViDialog : moPhanQuyenUrl || undefined;
  const taiKhoanDangSuaMo =
    taiKhoanDangSua ?? (!moPhanQuyenUrl && moPhamViUrl ? deepLinkMatch : null);

  function datLaiFormTao() {
    setTenDangNhap('');
    setHoTen('');
    setEmail('');
    setChucDanh('');
    setCheDoMatKhau(CHE_DO_MAT_KHAU_KHOI_TAO.MAC_DINH);
    setMatKhau('');
    setHienMkTao(false);
    setBuocDoiMatKhau(refQuery.data?.cauHinhMatKhau.buocDoiMatKhauMacDinh ?? true);
    setPhamViDuLieu(PHAM_VI_DU_LIEU.THEO_KHOA_PHONG);
    setVaiTroIds([]);
    setKhoaPhongIds([]);
    setCoSoIds([]);
    setLocKhoaTao('');
  }

  const taoMutation = useMutation({
    mutationFn: () =>
      goiApi<PhieuBanGiaoTaiKhoan>('/nguoi-dung', {
        method: 'POST',
        body: JSON.stringify({
          tenDangNhap: tenDangNhap.trim(),
          hoTen: hoTen.trim(),
          email: email.trim(),
          cheDoMatKhau,
          ...(cheDoMatKhau === CHE_DO_MAT_KHAU_KHOI_TAO.TUY_CHON ? { matKhau } : {}),
          buocDoiMatKhau,
          chucDanh: chucDanh.trim() || null,
          phamViDuLieu,
          vaiTroIds,
          khoaPhongIds: phamViDuLieu === PHAM_VI_DU_LIEU.THEO_KHOA_PHONG ? khoaPhongIds : [],
          coSoIds: phamViDuLieu === PHAM_VI_DU_LIEU.THEO_CO_SO ? coSoIds : [],
        }),
      }),
    onSuccess: (phieu) => {
      toast.success(`Đã cấp tài khoản "${phieu.tenDangNhap}" thành công.`);
      setMoTao(false);
      datLaiFormTao();
      setPhieuBanGiao({ tieuDe: 'Cấp tài khoản mới thành công', data: phieu });
      void queryClient.invalidateQueries({ queryKey: ['nguoi-dung'] });
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : 'Lỗi tạo tài khoản'),
  });

  const datLaiMkMutation = useMutation({
    mutationFn: () => {
      if (!taiKhoanDatLaiMk) throw new Error('Thiếu tài khoản');
      return goiApi<PhieuBanGiaoTaiKhoan>(`/nguoi-dung/${taiKhoanDatLaiMk.id}/dat-lai-mat-khau`, {
        method: 'POST',
        body: JSON.stringify({
          cheDoMatKhau: resetCheDo,
          ...(resetCheDo === CHE_DO_MAT_KHAU_KHOI_TAO.TUY_CHON ? { matKhau: resetMatKhau } : {}),
          buocDoiMatKhau: resetBuocDoiMk,
          thuHoiTatCaPhien: resetThuHoiPhien,
        }),
      });
    },
    onSuccess: (phieu) => {
      toast.success(`Đã đặt lại mật khẩu cho "${phieu.tenDangNhap}".`);
      setTaiKhoanDatLaiMk(null);
      setResetMatKhau('');
      setPhieuBanGiao({ tieuDe: 'Đặt lại mật khẩu thành công', data: phieu });
      void queryClient.invalidateQueries({ queryKey: ['nguoi-dung'] });
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : 'Lỗi đặt lại mật khẩu'),
  });

  const khoaMutation = useMutation({
    mutationFn: ({ id, daKhoa }: { id: string; daKhoa: boolean }) =>
      goiApi(`/nguoi-dung/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ daKhoa }),
      }),
    onSuccess: (_, vars) => {
      toast.success(vars.daKhoa ? 'Đã khóa tài khoản và thu hồi phiên.' : 'Đã mở khóa tài khoản.');
      setTaiKhoanCanDoiTrangThai(null);
      void queryClient.invalidateQueries({ queryKey: ['nguoi-dung'] });
    },
    onError: (err) => {
      setTaiKhoanCanDoiTrangThai(null);
      toast.error(err instanceof Error ? err.message : 'Lỗi cập nhật trạng thái');
    },
  });

  const thuHoiPhienMutation = useMutation({
    mutationFn: (id: string) =>
      goiApi<{ soPhienDaThuHoi: number }>(`/nguoi-dung/${id}/thu-hoi-phien`, {
        method: 'POST',
      }),
    onSuccess: (res) => {
      toast.success(`Đã thu hồi ${res.soPhienDaThuHoi} phiên đăng nhập đang hoạt động.`);
      setTaiKhoanCanThuHoiPhien(null);
      void queryClient.invalidateQueries({ queryKey: ['nguoi-dung'] });
    },
    onError: (err) => {
      setTaiKhoanCanThuHoiPhien(null);
      toast.error(err instanceof Error ? err.message : 'Lỗi thu hồi phiên');
    },
  });

  const khoaLocTao = useMemo(() => {
    const q = locKhoaTao.trim().toLowerCase();
    if (!q) return depts;
    return depts.filter((k) => `${k.maKhoaPhong} ${k.tenKhoaPhong}`.toLowerCase().includes(q));
  }, [depts, locKhoaTao]);

  const phamViTaoHopLe =
    phamViDuLieu === PHAM_VI_DU_LIEU.TOAN_BENH_VIEN ||
    (phamViDuLieu === PHAM_VI_DU_LIEU.THEO_KHOA_PHONG && khoaPhongIds.length > 0) ||
    (phamViDuLieu === PHAM_VI_DU_LIEU.THEO_CO_SO && coSoIds.length > 0);

  return (
    <div className="flex flex-col gap-3.5 lg:h-[calc(100dvh-84px)] lg:min-h-[480px]">
      <div className="flex min-h-9 shrink-0 flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5">
          <h1 className="text-xl font-semibold">Người dùng</h1>
          <span className="inline-flex min-w-[2.25rem] justify-center rounded-full bg-[var(--bg-subtle)] px-2.5 py-0.5 font-mono text-xs font-medium tabular-nums text-[var(--text-secondary)]">
            {usersQuery.data ? dinhDangSo(usersQuery.data.tongSo) : '—'}
          </span>
        </div>

        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto sm:justify-end">
          <MacSearchInput
            value={timKiem}
            onValueChange={(nextVal) => {
              setTimKiem(nextVal);
              setTrang(1);
            }}
            onClear={() => {
              setTimKiem('');
              setTrang(1);
            }}
            placeholder="Tìm tài khoản, họ tên, email..."
            aria-label="Tìm kiếm tài khoản người dùng"
          />
          {coQuyenCauHinh ? (
            <Button asChild variant="outline" size="sm">
              <Link href="/quan-tri/cau-hinh">
                <Settings2 className="h-3.5 w-3.5" /> Mật khẩu mặc định
              </Link>
            </Button>
          ) : null}
          <Button
            type="button"
            size="sm"
            onClick={() => {
              datLaiFormTao();
              setMoTao(true);
            }}
          >
            <Plus className="h-4 w-4" /> Tạo tài khoản
          </Button>
        </div>
      </div>

      {/* Thanh thông báo định vị khi Admin mở đường dẫn từ ảnh chụp / link gửi từ nhân viên */}
      {moPhanQuyenUrl || moPhamViUrl ? (
        <div
          role="status"
          className="relative shrink-0 overflow-hidden flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-12)] bg-[var(--primary-soft)] px-4 py-3 text-xs"
        >
          <IconChimNen tone="emerald" className="-bottom-6 -right-3 opacity-[0.09] dark:opacity-[0.12]">
            <ShieldCheck className="h-24 w-24" strokeWidth={1.15} />
          </IconChimNen>
          <div className="relative z-10 min-w-0 space-y-0.5">
            <p className="font-semibold text-[var(--primary)]">
              Đang định vị theo yêu cầu mở phân quyền cho tài khoản{' '}
              <span className="font-mono">{timKiemUrl || '—'}</span>
            </p>
            <p className="text-[var(--text-primary)]">
              {moPhanQuyenUrl ? (
                <>
                  Mã quyền cần mở: <strong className="font-mono">{moPhanQuyenUrl}</strong>
                </>
              ) : (
                'Cần kiểm tra & mở rộng phạm vi khoa phòng / cơ sở được phép truy cập.'
              )}
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="relative z-10"
            onClick={() => {
              setTimKiem('');
              router.replace(pathname, { scroll: false });
            }}
          >
            <X className="h-3.5 w-3.5" /> Tắt định vị
          </Button>
        </div>
      ) : null}

      {usersQuery.isLoading ? (
        <Skeleton className="h-[460px] w-full rounded-[var(--radius-12)]" />
      ) : usersQuery.isError ? (
        <ErrorState
          thongDiep="Không thể tải danh sách người dùng."
          onThuLai={() => void usersQuery.refetch()}
        />
      ) : danhSachNguoiDung.length === 0 ? (
        <EmptyState
          bieuTuong={UsersRound}
          tieuDe="Không tìm thấy tài khoản phù hợp"
          moTa="Thử thay đổi từ khóa tìm kiếm hoặc tạo tài khoản mới."
        />
      ) : (
        <DataTableCard className="flex min-h-0 flex-1 flex-col">
          <DataTableScroll className="max-h-[calc(100dvh-195px)] min-h-0 flex-1 lg:max-h-none">
            <DataTable>
              <DataTableHead>
                <tr>
                  <DataTableTh>Tài khoản</DataTableTh>
                  <DataTableTh>Họ tên / Chức danh</DataTableTh>
                  <DataTableTh>Vai trò & Quyền</DataTableTh>
                  <DataTableTh>Phạm vi dữ liệu</DataTableTh>
                  <DataTableTh>Đăng nhập cuối</DataTableTh>
                  <DataTableTh className="w-[126px]">Trạng thái</DataTableTh>
                  <DataTableTh className="md:sticky md:right-0 md:z-20 w-[84px] md:bg-[var(--bg-table-head)] text-right">
                    Thao tác
                  </DataTableTh>
                </tr>
              </DataTableHead>
              <DataTableBody
                className={
                  usersQuery.isPlaceholderData
                    ? 'opacity-65 transition-opacity duration-150'
                    : undefined
                }
              >
                {danhSachNguoiDung.map((u) => {
                  const vaiTroHien = u.vaiTro.slice(0, 2);
                  const vaiTroDu = u.vaiTro.length - vaiTroHien.length;
                  const laChinhMinh = toi?.id === u.id;
                  const phamViText = moTaPhamVi(
                    u.phamViDuLieu,
                    u.khoaPhongPhamVi.map((k) => k.tenKhoaPhong),
                    u.coSoPhamVi.map((c) => c.tenCoSo),
                  );
                  return (
                    <DataTableRow key={u.id}>
                      <DataTableTd className="align-top min-w-[180px] max-w-[230px]">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <p className="font-mono text-xs font-semibold text-[var(--text-primary)] [overflow-wrap:anywhere]">
                            {u.tenDangNhap}
                          </p>
                          {laChinhMinh ? (
                            <span className="shrink-0 rounded-full bg-[var(--info-soft)] px-2 py-0.5 text-xs font-medium text-[var(--info)] whitespace-nowrap">
                              Bạn
                            </span>
                          ) : null}
                          {u.buocDoiMatKhau ? (
                            <span className="shrink-0 rounded-full bg-[var(--warning-soft)] px-2 py-0.5 text-xs font-medium text-[var(--warning)] whitespace-nowrap">
                              Chờ đổi MK
                            </span>
                          ) : null}
                        </div>
                        <p className="text-xs text-[var(--text-muted)] [overflow-wrap:anywhere]">
                          {u.email}
                        </p>
                      </DataTableTd>
                      <DataTableTd className="align-top min-w-[140px] max-w-[200px]">
                        <p className="font-medium leading-snug [overflow-wrap:anywhere]">{u.hoTen}</p>
                        {u.chucDanh ? (
                          <p className="text-xs text-[var(--text-secondary)] line-clamp-2 [overflow-wrap:anywhere]" title={u.chucDanh}>
                            {u.chucDanh}
                          </p>
                        ) : null}
                      </DataTableTd>
                      <DataTableTd className="align-top min-w-[170px] max-w-[230px] space-y-1.5">
                        <div className="flex flex-wrap gap-1">
                          {vaiTroHien.map((r) => (
                            <span
                              key={r.id}
                              title={r.tenVaiTro}
                              className="inline-block max-w-[200px] truncate rounded-full bg-[var(--primary-soft)] px-2.5 py-0.5 text-xs font-medium text-[var(--primary)]"
                            >
                              {r.tenVaiTro}
                            </span>
                          ))}
                          {vaiTroDu > 0 ? (
                            <span
                              title={u.vaiTro.map((r) => r.tenVaiTro).join(', ')}
                              className="inline-flex shrink-0 rounded-full bg-[var(--bg-subtle)] px-2 py-0.5 text-xs font-semibold text-[var(--text-secondary)] tabular-nums whitespace-nowrap"
                            >
                              +{dinhDangSo(vaiTroDu)}
                            </span>
                          ) : null}
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5 text-xs tabular-nums">
                          <span className="text-[var(--text-muted)]">
                            {dinhDangSo(u.soQuyenHieuLuc)} quyền
                          </span>
                          {u.soQuyenCapThem > 0 ? (
                            <span className="rounded-full bg-[var(--success-soft)] px-1.5 py-0.5 font-medium text-[var(--success)]">
                              +{dinhDangSo(u.soQuyenCapThem)} cấp thêm
                            </span>
                          ) : null}
                          {u.soQuyenThuHoi > 0 ? (
                            <span className="rounded-full bg-[var(--error-soft)] px-1.5 py-0.5 font-medium text-[var(--error)]">
                              −{dinhDangSo(u.soQuyenThuHoi)} thu hồi
                            </span>
                          ) : null}
                        </div>
                      </DataTableTd>
                      <DataTableTd className="align-top min-w-[150px] max-w-[220px] text-xs text-[var(--text-secondary)]">
                        <p className="line-clamp-2 [overflow-wrap:anywhere]" title={phamViText}>
                          {phamViText}
                        </p>
                      </DataTableTd>
                      <DataTableTd className="align-top font-mono text-xs tabular-nums whitespace-nowrap text-[var(--text-secondary)]">
                        <p>{dinhDangNgayGio(u.lanDangNhapCuoi)}</p>
                        <p className="font-sans text-xs text-[var(--text-muted)] tabular-nums">
                          {dinhDangSo(u.soPhienHoatDong)} phiên · MFA {u.mfaDaBat ? 'bật' : 'tắt'}
                        </p>
                      </DataTableTd>
                      <DataTableTd className="align-top w-[126px] whitespace-nowrap">
                        {u.daKhoa ? (
                          <span className="inline-flex min-w-[88px] shrink-0 items-center justify-center rounded-full bg-[var(--error-soft)] px-2.5 py-0.5 text-xs font-medium text-[var(--error)]">
                            Đang khóa
                          </span>
                        ) : (
                          <span className="inline-flex min-w-[88px] shrink-0 items-center justify-center rounded-full bg-[var(--success-soft)] px-2.5 py-0.5 text-xs font-medium text-[var(--success)]">
                            Hoạt động
                          </span>
                        )}
                      </DataTableTd>
                      <DataTableTd className="md:sticky md:right-0 md:z-[1] align-top w-[84px] whitespace-nowrap md:bg-[var(--bg-table,var(--bg-surface))] group-even:md:bg-[var(--bg-row-alt)] text-right transition-colors duration-150 [@media(hover:hover)_and_(pointer:fine)]:md:group-hover:bg-[var(--bg-row-hover)]">
                        <DropdownMenu>
                          <TableActionTooltip tooltip="Quản lý tài khoản">
                            <Tooltip.Trigger asChild>
                              <DropdownMenuTrigger asChild>
                                <button
                                  type="button"
                                  aria-label={`Quản lý tài khoản ${u.tenDangNhap}`}
                                  className={tableActionIconClass('neutral')}
                                >
                                  <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                                </button>
                              </DropdownMenuTrigger>
                            </Tooltip.Trigger>
                          </TableActionTooltip>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onSelect={() => setTaiKhoanDangSua(u)}>
                              <Edit className="h-3.5 w-3.5" /> Sửa thông tin & phạm vi
                            </DropdownMenuItem>
                            {coQuyenPhanQuyen ? (
                              <DropdownMenuItem
                                onSelect={() => {
                                  setQuyenDinhViDialog(undefined);
                                  setTaiKhoanQuyenRieng(u);
                                }}
                              >
                                <ShieldCheck className="h-3.5 w-3.5" /> Cấp / thu hồi quyền riêng
                              </DropdownMenuItem>
                            ) : laCheDoHienKhoa ? (
                              <DropdownMenuItem
                                onSelect={() =>
                                  baoCaoThieuQuyen(
                                    MA_QUYEN.VAI_TRO_QUAN_LY,
                                    `Cấp / thu hồi quyền riêng cho ${u.tenDangNhap}`,
                                  )
                                }
                                className="text-[var(--text-muted)]"
                              >
                                <Lock className="h-3.5 w-3.5" /> Quyền riêng (Khóa)
                              </DropdownMenuItem>
                            ) : null}
                            <DropdownMenuItem
                              onSelect={() => {
                                setResetCheDo(CHE_DO_MAT_KHAU_KHOI_TAO.MAC_DINH);
                                setResetMatKhau('');
                                setHienMkReset(false);
                                setResetBuocDoiMk(true);
                                setResetThuHoiPhien(true);
                                setTaiKhoanDatLaiMk(u);
                              }}
                            >
                              <KeyRound className="h-3.5 w-3.5" /> Đặt lại mật khẩu
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              disabled={u.soPhienHoatDong === 0}
                              onSelect={() => setTaiKhoanCanThuHoiPhien(u)}
                            >
                              <LogOut className="h-3.5 w-3.5" /> Thu hồi phiên ({dinhDangSo(u.soPhienHoatDong)})
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              disabled={laChinhMinh && !u.daKhoa}
                              onSelect={() => setTaiKhoanCanDoiTrangThai(u)}
                              className={
                                u.daKhoa
                                  ? 'text-[var(--text-primary)] focus:text-[var(--text-primary)]'
                                  : 'text-[var(--error)] focus:text-[var(--error)]'
                              }
                            >
                              {u.daKhoa ? (
                                <>
                                  <Unlock className="h-3.5 w-3.5" /> Mở khóa tài khoản
                                </>
                              ) : (
                                <>
                                  <Lock className="h-3.5 w-3.5" />{' '}
                                  {laChinhMinh ? 'Đang đăng nhập' : 'Khóa tài khoản'}
                                </>
                              )}
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </DataTableTd>
                    </DataTableRow>
                  );
                })}
              </DataTableBody>
            </DataTable>
          </DataTableScroll>
          <DataTableFooter className="mt-auto shrink-0">
            <span className="tabular-nums text-[var(--text-secondary)]">
              Trang {dinhDangSo(usersQuery.data?.trang ?? trang)} /{' '}
              {dinhDangSo(usersQuery.data?.tongTrang ?? 1)}
            </span>
            <div className="flex items-center gap-2">
              <NavIconButton
                huong="lui"
                nhan="Trang trước"
                variant="subtle"
                size="sm"
                disabled={trang <= 1}
                onClick={() => setTrang((p) => Math.max(1, p - 1))}
              />
              <NavIconButton
                huong="tien"
                nhan="Trang sau"
                variant="subtle"
                size="sm"
                disabled={trang >= (usersQuery.data?.tongTrang ?? 1)}
                onClick={() => setTrang((p) => p + 1)}
              />
            </div>
          </DataTableFooter>
        </DataTableCard>
      )}

      {/* Dialog 1: Tạo tài khoản mới kèm chọn chế độ Mật khẩu mặc định */}
      <Dialog
        open={moTao}
        onOpenChange={(open) => {
          if (!taoMutation.isPending) setMoTao(open);
        }}
      >
        <DialogContent className="relative flex max-w-[600px] flex-col overflow-hidden p-0">
          <DialogScrollEdge viTri="top" />
          <DialogHeader className="pointer-events-none absolute inset-x-0 top-0 z-20 mb-0 px-4 pb-2 pt-3.5 pr-12 sm:px-4 sm:pt-3.5 sm:pr-12">
            <DialogTitle>Tạo tài khoản mới</DialogTitle>
            <DialogDescription className="sr-only">
              Cấp tài khoản, mật khẩu khởi tạo, vai trò và phạm vi dữ liệu.
            </DialogDescription>
          </DialogHeader>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (taoMutation.isPending || vaiTroIds.length === 0 || !phamViTaoHopLe) return;
              taoMutation.mutate();
            }}
            className="relative flex min-h-0 flex-1 flex-col overflow-hidden"
          >
            <div className="mac-scroll-clean min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-3.5 pb-[72px] pt-[48px] [scroll-padding-bottom:80px] [scroll-padding-top:56px] sm:px-4">
              <FormSection tieuDe="Thông tin tài khoản">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <FormField nhan="Tên đăng nhập" htmlFor="nd-user" batBuoc>
                    <Input
                      id="nd-user"
                      required
                      kieuNhap="ten-dang-nhap"
                      maxLength={64}
                      value={tenDangNhap}
                      onChange={(e) => setTenDangNhap(e.target.value)}
                      placeholder="nguyen.vana"
                      className="font-mono"
                    />
                  </FormField>
                  <FormField nhan="Họ và tên" htmlFor="nd-hoten" batBuoc>
                    <Input
                      id="nd-hoten"
                      required
                      maxLength={120}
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
                      kieuNhap="email"
                      maxLength={160}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="ten@bvdnc.vn"
                    />
                  </FormField>
                  <FormField nhan="Chức danh" htmlFor="nd-chucdanh">
                    <Input
                      id="nd-chucdanh"
                      maxLength={120}
                      value={chucDanh}
                      onChange={(e) => setChucDanh(e.target.value)}
                      placeholder="Kỹ thuật viên, Điều dưỡng..."
                    />
                  </FormField>
                </div>
              </FormSection>

              <FormSection tieuDe="Mật khẩu khởi tạo & Bảo mật lần đầu">
                <div
                  className={
                    cheDoMatKhau === CHE_DO_MAT_KHAU_KHOI_TAO.TUY_CHON
                      ? 'grid grid-cols-1 gap-3 sm:grid-cols-2'
                      : 'space-y-3'
                  }
                >
                  <FormField nhan="Chế độ mật khẩu">
                    <MacSelect
                      ariaLabel="Chọn chế độ mật khẩu khởi tạo"
                      value={cheDoMatKhau}
                      onChange={setCheDoMatKhau}
                      searchable={false}
                      className="w-full"
                      options={[
                        {
                          value: CHE_DO_MAT_KHAU_KHOI_TAO.MAC_DINH,
                          label: `Mật khẩu mặc định (${refQuery.data?.cauHinhMatKhau.doDaiMatKhauMacDinh ?? 9} ký tự)`,
                        },
                        {
                          value: CHE_DO_MAT_KHAU_KHOI_TAO.NGAU_NHIEN,
                          label: 'Sinh mật khẩu mạnh ngẫu nhiên (14 ký tự)',
                        },
                        {
                          value: CHE_DO_MAT_KHAU_KHOI_TAO.TUY_CHON,
                          label: 'Quản trị viên nhập thủ công',
                        },
                      ]}
                    />
                  </FormField>

                  {cheDoMatKhau === CHE_DO_MAT_KHAU_KHOI_TAO.TUY_CHON ? (
                    <FormField nhan="Mật khẩu nhập tay" htmlFor="nd-mk" batBuoc>
                      <div className="relative">
                        <Input
                          id="nd-mk"
                          required
                          maxLength={128}
                          type={hienMkTao ? 'text' : 'password'}
                          value={matKhau}
                          onChange={(e) => setMatKhau(e.target.value)}
                          placeholder={
                            buocDoiMatKhau
                              ? 'Tối thiểu 6 ký tự (mật khẩu tạm)'
                              : '≥ 12 ký tự (A-z, 0-9, !@#)'
                          }
                          className="pr-10 font-mono"
                        />
                        <button
                          type="button"
                          onClick={() => setHienMkTao((v) => !v)}
                          aria-label={hienMkTao ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                          className="absolute right-0.5 sm:right-1 top-1/2 -translate-y-1/2 inline-flex h-11 w-11 sm:h-8 sm:w-8 items-center justify-center rounded-[var(--radius-4)] text-[var(--text-secondary)] transition-[background-color,color,scale] duration-150 ease-[var(--ease-out)] hover:bg-[var(--bg-subtle)] active:scale-[0.94] cursor-pointer"
                        >
                          {hienMkTao ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    </FormField>
                  ) : null}
                </div>

                <label className="mt-2 flex items-center gap-2 text-xs text-[var(--text-primary)] cursor-pointer">
                  <Checkbox
                    checked={buocDoiMatKhau}
                    onCheckedChange={(v) => setBuocDoiMatKhau(Boolean(v))}
                  />
                  <span>
                    Bắt buộc đổi sang mật khẩu cá nhân mạnh (≥12 ký tự) ngay lần đăng nhập đầu tiên
                  </span>
                </label>
              </FormSection>

              <FormSection tieuDe="Vai trò phân quyền" batBuoc>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {roles.map((r) => (
                    <label
                      key={r.id}
                      className="flex items-center justify-between gap-2 rounded-[var(--radius-6)] bg-[var(--bg-control)] px-3 py-2 text-xs text-[var(--text-primary)] cursor-pointer transition-colors hover:bg-[var(--bg-control-hover)]"
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <Checkbox
                          checked={vaiTroIds.includes(r.id)}
                          onCheckedChange={(v) =>
                            setVaiTroIds((prev) =>
                              v ? [...prev, r.id] : prev.filter((id) => id !== r.id),
                            )
                          }
                        />
                        <span className="truncate">{r.tenVaiTro}</span>
                      </span>
                      <span className="shrink-0 text-xs text-[var(--text-muted)] tabular-nums">
                        {r.quyen.length} quyền
                      </span>
                    </label>
                  ))}
                </div>
              </FormSection>

              <FormSection tieuDe="Phạm vi dữ liệu">
                <MacSelect
                  ariaLabel="Chọn phạm vi dữ liệu"
                  value={phamViDuLieu}
                  onChange={setPhamViDuLieu}
                  searchable={false}
                  className="w-full"
                  options={[
                    { value: PHAM_VI_DU_LIEU.TOAN_BENH_VIEN, label: 'Toàn bệnh viện' },
                    { value: PHAM_VI_DU_LIEU.THEO_KHOA_PHONG, label: 'Theo khoa phòng được gán' },
                    { value: PHAM_VI_DU_LIEU.THEO_CO_SO, label: 'Theo cơ sở được gán' },
                  ]}
                />

                {phamViDuLieu === PHAM_VI_DU_LIEU.THEO_KHOA_PHONG ? (
                  <div className="mt-2.5 flex flex-col gap-2">
                    <Input
                      placeholder="Lọc nhanh khoa phòng..."
                      value={locKhoaTao}
                      onChange={(e) => setLocKhoaTao(e.target.value)}
                    />
                    <div className="mac-scroll-clean relative max-h-44 overflow-y-auto overflow-x-hidden overscroll-contain rounded-[var(--radius-6)] [contain:layout_paint] pr-1">
                      <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                        {khoaLocTao.map((kp) => (
                          <label
                            key={kp.id}
                            className="relative flex min-h-8 items-center gap-2.5 rounded-[var(--radius-6)] bg-[var(--bg-control)] px-3 py-2 text-xs text-[var(--text-primary)] cursor-pointer transition-colors hover:bg-[var(--bg-control-hover)]"
                          >
                            <Checkbox
                              checked={khoaPhongIds.includes(kp.id)}
                              onCheckedChange={(v) =>
                                setKhoaPhongIds((prev) =>
                                  v ? [...prev, kp.id] : prev.filter((id) => id !== kp.id),
                                )
                              }
                            />
                            <span className="truncate" title={kp.tenKhoaPhong}>{kp.tenKhoaPhong}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                    {khoaPhongIds.length === 0 ? (
                      <p className="shrink-0 text-xs text-[var(--warning)]">
                        Cần chọn ít nhất 1 khoa phòng cho phạm vi này.
                      </p>
                    ) : null}
                  </div>
                ) : null}

                {phamViDuLieu === PHAM_VI_DU_LIEU.THEO_CO_SO ? (
                  <div className="mt-2.5 space-y-1.5">
                    {coSoList.map((cs) => (
                      <label
                        key={cs.id}
                        className="flex items-center gap-2.5 rounded-[var(--radius-6)] bg-[var(--bg-control)] px-3 py-2 text-xs text-[var(--text-primary)] cursor-pointer transition-colors hover:bg-[var(--bg-control-hover)]"
                      >
                        <Checkbox
                          checked={coSoIds.includes(cs.id)}
                          onCheckedChange={(v) =>
                            setCoSoIds((prev) =>
                              v ? [...prev, cs.id] : prev.filter((id) => id !== cs.id),
                            )
                          }
                        />
                        <span>
                          {cs.tenCoSo} <span className="font-mono text-[var(--text-muted)]">({cs.maCoSo})</span>
                        </span>
                      </label>
                    ))}
                    {coSoIds.length === 0 ? (
                      <p className="text-xs text-[var(--warning)]">
                        Cần chọn ít nhất 1 cơ sở cho phạm vi này.
                      </p>
                    ) : null}
                  </div>
                ) : null}
              </FormSection>
            </div>

            <DialogScrollEdge viTri="bottom" />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 px-3.5 pb-3.5 pt-4 sm:px-4">
              <FormActions className="pointer-events-auto gap-2 pt-0">
                <Button
                  type="button"
                  variant="outline"
                  disabled={taoMutation.isPending}
                  onClick={() => setMoTao(false)}
                  className="min-w-[80px] font-semibold"
                >
                  Hủy
                </Button>
                <Button
                  type="submit"
                  disabled={vaiTroIds.length === 0 || !phamViTaoHopLe}
                  dangTai={taoMutation.isPending}
                  className="min-w-[116px] font-semibold shadow-[var(--shadow-glass)]"
                >
                  Cấp tài khoản
                </Button>
              </FormActions>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Dialog 2: Chỉnh sửa thông tin, vai trò & phạm vi dữ liệu */}
      {taiKhoanDangSuaMo ? (
        <ChinhSuaTaiKhoanDialog
          key={taiKhoanDangSuaMo.id}
          taiKhoan={taiKhoanDangSuaMo}
          roles={roles}
          depts={depts}
          coSoList={coSoList}
          onDong={() => {
            setTaiKhoanDangSua(null);
            setDaDongDeepLink(true);
          }}
        />
      ) : null}

      {/* Dialog 3: Đặt lại mật khẩu mặc định / tạm */}
      <Dialog
        open={Boolean(taiKhoanDatLaiMk)}
        onOpenChange={(o) => !o && !datLaiMkMutation.isPending && setTaiKhoanDatLaiMk(null)}
      >
        <DialogContent className="relative flex max-w-[420px] flex-col overflow-hidden p-0">
          <DialogScrollEdge viTri="top" className="h-[100px] sm:h-[90px]" />
          <DialogHeader className="pointer-events-none absolute inset-x-0 top-0 z-20 mb-0 px-4 pb-2.5 pt-3.5 pr-12 sm:px-4 sm:pt-3.5 sm:pr-12">
            <DialogTitle>Đặt lại mật khẩu — {taiKhoanDatLaiMk?.tenDangNhap}</DialogTitle>
            <DialogDescription>
              Cấp lại mật khẩu mặc định hoặc mật khẩu tạm cho tài khoản {taiKhoanDatLaiMk?.hoTen}.
            </DialogDescription>
          </DialogHeader>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (datLaiMkMutation.isPending) return;
              datLaiMkMutation.mutate();
            }}
            className="relative flex min-h-0 flex-1 flex-col overflow-hidden"
          >
            <div className="mac-scroll-clean min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-3.5 pb-[72px] pt-[90px] [scroll-padding-bottom:80px] [scroll-padding-top:96px] sm:px-4 sm:pt-[82px]">
              <FormSection>
                <FormField nhan="Chế độ mật khẩu mới">
                  <MacSelect
                    ariaLabel="Chọn chế độ đặt lại mật khẩu"
                    value={resetCheDo}
                    onChange={setResetCheDo}
                    searchable={false}
                    className="w-full"
                    options={[
                      {
                        value: CHE_DO_MAT_KHAU_KHOI_TAO.MAC_DINH,
                        label: 'Đặt về mật khẩu mặc định hệ thống',
                      },
                      {
                        value: CHE_DO_MAT_KHAU_KHOI_TAO.NGAU_NHIEN,
                        label: 'Sinh mật khẩu mạnh ngẫu nhiên (14 ký tự)',
                      },
                      {
                        value: CHE_DO_MAT_KHAU_KHOI_TAO.TUY_CHON,
                        label: 'Nhập mật khẩu thủ công',
                      },
                    ]}
                  />
                </FormField>

                {resetCheDo === CHE_DO_MAT_KHAU_KHOI_TAO.TUY_CHON ? (
                  <FormField nhan="Mật khẩu mới" htmlFor="reset-mk-input" batBuoc>
                    <div className="relative">
                      <Input
                        id="reset-mk-input"
                        required
                        maxLength={128}
                        type={hienMkReset ? 'text' : 'password'}
                        value={resetMatKhau}
                        onChange={(e) => setResetMatKhau(e.target.value)}
                        placeholder={resetBuocDoiMk ? 'Tối thiểu 6 ký tự' : '≥ 12 ký tự mạnh'}
                        className="pr-10 font-mono"
                      />
                      <button
                        type="button"
                        onClick={() => setHienMkReset((v) => !v)}
                        aria-label={hienMkReset ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                        className="absolute right-0.5 sm:right-1 top-1/2 -translate-y-1/2 inline-flex h-11 w-11 sm:h-8 sm:w-8 items-center justify-center rounded-[var(--radius-4)] text-[var(--text-secondary)] transition-[background-color,color,scale] duration-150 ease-[var(--ease-out)] hover:bg-[var(--bg-subtle)] active:scale-[0.94] cursor-pointer"
                      >
                        {hienMkReset ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </FormField>
                ) : null}

                <div className="space-y-2 pt-1">
                  <label className="flex items-center gap-2 text-xs text-[var(--text-primary)] cursor-pointer">
                    <Checkbox
                      checked={resetBuocDoiMk}
                      onCheckedChange={(v) => setResetBuocDoiMk(Boolean(v))}
                    />
                    <span>Bắt buộc đổi sang mật khẩu mạnh khi đăng nhập lại</span>
                  </label>
                  <label className="flex items-center gap-2 text-xs text-[var(--text-primary)] cursor-pointer">
                    <Checkbox
                      checked={resetThuHoiPhien}
                      onCheckedChange={(v) => setResetThuHoiPhien(Boolean(v))}
                    />
                    <span>Thu hồi toàn bộ phiên đăng nhập hiện có trên các thiết bị</span>
                  </label>
                </div>
              </FormSection>
            </div>

            <DialogScrollEdge viTri="bottom" />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 px-3.5 pb-3.5 pt-4 sm:px-4">
              <FormActions className="pointer-events-auto gap-2 pt-0">
                <Button
                  type="button"
                  variant="outline"
                  disabled={datLaiMkMutation.isPending}
                  onClick={() => setTaiKhoanDatLaiMk(null)}
                  className="min-w-[80px] font-semibold"
                >
                  Hủy
                </Button>
                <Button
                  type="submit"
                  dangTai={datLaiMkMutation.isPending}
                  className="min-w-[124px] font-semibold shadow-[var(--shadow-glass)]"
                >
                  Xác nhận đặt lại
                </Button>
              </FormActions>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Dialog 4: Cấp thêm / Thu hồi quyền riêng cho từng tài khoản */}
      <QuyenRiengTaiKhoanDialog
        taiKhoan={taiKhoanQuyenRiengMo}
        tatCaQuyen={tatCaQuyen}
        quyenDinhVi={quyenDinhViHieuLuc}
        onDong={() => {
          setTaiKhoanQuyenRieng(null);
          setQuyenDinhViDialog(undefined);
          setDaDongDeepLink(true);
        }}
      />

      {/* Dialog 5: Phiếu bàn giao thông tin tài khoản (hiển thị 1 lần sau tạo mới / đặt lại MK) */}
      <PhieuBanGiaoTaiKhoanDialog
        phieu={phieuBanGiao?.data ?? null}
        tieuDe={phieuBanGiao?.tieuDe}
        onDong={() => setPhieuBanGiao(null)}
      />

      {/* Xác nhận khóa / mở khóa */}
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
            : 'Tài khoản sẽ bị vô hiệu hóa đăng nhập và thu hồi toàn bộ phiên hiện hành ngay lập tức.'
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

      {/* Xác nhận thu hồi tất cả phiên */}
      <ConfirmDestructiveDialog
        open={Boolean(taiKhoanCanThuHoiPhien)}
        onOpenChange={(open) => !open && setTaiKhoanCanThuHoiPhien(null)}
        tieuDe={`Thu hồi tất cả phiên đăng nhập của "${taiKhoanCanThuHoiPhien?.hoTen ?? ''}"?`}
        moTa={`Tài khoản ${taiKhoanCanThuHoiPhien?.tenDangNhap ?? ''} sẽ bị đăng xuất khỏi toàn bộ ${taiKhoanCanThuHoiPhien?.soPhienHoatDong ?? 0} thiết bị đang hoạt động ngay lập tức.`}
        nhanXacNhan="Thu hồi phiên"
        bienThe="destructive"
        dangXuLy={thuHoiPhienMutation.isPending}
        onConfirm={() => {
          if (taiKhoanCanThuHoiPhien && !thuHoiPhienMutation.isPending) {
            thuHoiPhienMutation.mutate(taiKhoanCanThuHoiPhien.id);
          }
        }}
      />
    </div>
  );
}

function QuanTriNguoiDungRouterHost() {
  const searchParams = useSearchParams();
  const timKiemUrl = searchParams.get('timKiem')?.trim() ?? '';
  const moPhanQuyenUrl = searchParams.get('moPhanQuyen')?.trim() ?? '';
  const moPhamViUrl = searchParams.get('moPhamVi') === '1';
  const deepLinkKey = `${timKiemUrl}|${moPhanQuyenUrl}|${moPhamViUrl ? '1' : '0'}`;

  return (
    <QuanTriNguoiDungNoiDung
      key={deepLinkKey}
      timKiemUrl={timKiemUrl}
      moPhanQuyenUrl={moPhanQuyenUrl}
      moPhamViUrl={moPhamViUrl}
    />
  );
}

export default function QuanTriNguoiDungPage() {
  return (
    <BaoVeTrang
      quyenYeuCau={MA_QUYEN.NGUOI_DUNG_QUAN_LY}
      tenChucNang="Quản lý tài khoản người dùng"
    >
      <Suspense fallback={<Skeleton className="h-96 w-full" />}>
        <QuanTriNguoiDungRouterHost />
      </Suspense>
    </BaoVeTrang>
  );
}

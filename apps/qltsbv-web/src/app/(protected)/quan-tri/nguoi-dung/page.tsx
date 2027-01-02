'use client';

import {
  CHE_DO_MAT_KHAU_KHOI_TAO,
  MA_QUYEN,
  PHAM_VI_DU_LIEU,
  laMaVaiTroRoot,
  laNguoiDungRoot,
  type CoSoTomTat,
  type KhoaPhongTomTat,
  type PaginatedResponse,
  type PhamViDuLieu,
  type PhieuBanGiaoTaiKhoan,
  type QuyenRiengItem,
} from '@qltsbv/types';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  getCoreRowModel,
  useReactTable,
  type ColumnDef,
} from '@tanstack/react-table';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { thongBao } from '@/lib/thong-bao';
import {
  Edit,
  Eye,
  EyeOff,
  IconChimNen,
  KeyRound,
  Lock,
  LogOut,
  MoreVertical,
  Plus,
  Search,
  Settings2,
  ShieldCheck,
  SlidersHorizontal,
  Unlock,
  X,
} from '@/components/icons/qltsbv-icons';
import {
  MobileFloatingFab,
  MobileTopPillActions,
  MobileTopPillButton,
  useMobileHeaderSearch,
} from '@/components/layout/mobile-header-slot';
import { BaoVeTrang, useBaoCaoThieuQuyen } from '@/components/phan-quyen/bao-ve-quyen';
import {
  NguoiDungDataSkeleton,
  NguoiDungPageSkeleton,
  NguoiDungRefCheckboxSkeleton,
} from '@/components/quan-tri/nguoi-dung-skeleton';
import { PhieuBanGiaoTaiKhoanDialog } from '@/components/quan-tri/phieu-ban-giao-tai-khoan-dialog';
import {
  QuyenRiengTaiKhoanDialog,
  type QuyenThamChieu,
} from '@/components/quan-tri/quyen-rieng-tai-khoan-dialog';
import { ConfirmDestructiveDialog } from '@/components/ui/alert-dialog';
import { AppDialogButton, AppDialogIcon } from '@/components/ui/app-dialog';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { DataTablePagination } from '@/components/ui/data-table';
import { MyDncIcon } from '@/components/ui/mydnc-icon';
import {
  createNocoIndexColumn,
  NOCO_INDEX_COLUMN_ID,
  NocoDataGrid,
  useNocoGridLayout,
  type NocoColumnMeta,
} from '@/components/ui/noco-data-grid';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogScrollEdge,
  DialogTitle,
  useDialogSessionKey,
  useDialogValue,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  TableActionTooltip,
  tableActionIconClass,
} from '@/components/ui/table-action-button';
import { TooltipTrigger } from '@/components/ui/tooltip';
import { EmptyState, ErrorState } from '@/components/ui/empty-error-state';
import { FormActions, FormField, FormSection, InlineFieldError } from '@/components/ui/form-section';
import { Input } from '@/components/ui/input';
import { MacFluidDisclosure, MacFluidSwap } from '@/components/ui/mac-fluid-disclosure';
import { MacSearchInput } from '@/components/ui/mac-search-input';
import { MacSelect } from '@/components/ui/mac-select';
import { PageHeader } from '@/components/ui/page-header';
import { TableToolbar } from '@/components/ui/table-toolbar';
import { useHienSauTaiLanh } from '@/hooks/use-hien-sau-tai-lanh';
import { useIsMobile } from '@/hooks/use-mobile-viewport';
import { NGUOI_DUNG_QUERY_KEY, useNguoiDungHienTai } from '@/hooks/use-nguoi-dung-hien-tai';
import { useNhanTimKiemOmni } from '@/hooks/use-tim-kiem-omni';
import { goiApi } from '@/lib/api-client';
import { cn } from '@/lib/utils';
import { useGiaoDienStore } from '@/stores/giao-dien.store';
import { dinhDangNgayGio, dinhDangSo } from '@/lib/format';
import { moTaPhamVi } from '@/lib/phan-quyen';
import {
  TEN_TRANG,
  chuanHoaChucDanh,
  chuanHoaTenNguoiDung,
  chuanHoaTenQuyen,
  chuanHoaTenVaiTro,
  layThongTinQuyenHienThi,
} from '@/lib/thuat-ngu';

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
  dangTaiThamChieu = false,
  toiLaRoot,
  onDong,
}: {
  taiKhoan: NguoiDungRow | null;
  roles: DuLieuThamChieu['vaiTro'];
  depts: DuLieuThamChieu['khoaPhong'];
  coSoList: CoSoTomTat[];
  dangTaiThamChieu?: boolean;
  toiLaRoot: boolean;
  onDong: () => void;
}) {
  const open = Boolean(taiKhoan);
  const taiKhoanHienThi = useDialogValue(taiKhoan, open);
  const sessionKey = useDialogSessionKey(open, taiKhoan?.id ?? null);
  const khoaDongRef = useRef(false);
  const xuLyKhoaDong = useCallback((locked: boolean) => {
    khoaDongRef.current = locked;
  }, []);

  return (
    <Dialog open={open} onOpenChange={(o) => !o && !khoaDongRef.current && onDong()}>
      <DialogContent className="relative flex max-w-[var(--popup-w-form-md)] flex-col overflow-hidden p-0">
        {taiKhoanHienThi ? (
          <ChinhSuaTaiKhoanDialogNoiDung
            key={sessionKey}
            taiKhoan={taiKhoanHienThi}
            roles={roles}
            depts={depts}
            coSoList={coSoList}
            dangTaiThamChieu={dangTaiThamChieu}
            toiLaRoot={toiLaRoot}
            onKhoaDongChange={xuLyKhoaDong}
            onDong={onDong}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

function ChinhSuaTaiKhoanDialogNoiDung({
  taiKhoan,
  roles,
  depts,
  coSoList,
  dangTaiThamChieu = false,
  toiLaRoot,
  onKhoaDongChange,
  onDong,
}: {
  taiKhoan: NguoiDungRow;
  roles: DuLieuThamChieu['vaiTro'];
  depts: DuLieuThamChieu['khoaPhong'];
  coSoList: CoSoTomTat[];
  dangTaiThamChieu?: boolean;
  toiLaRoot: boolean;
  onKhoaDongChange: (locked: boolean) => void;
  onDong: () => void;
}) {
  const queryClient = useQueryClient();
  const tenHienThiTaiKhoan = chuanHoaTenNguoiDung(taiKhoan.hoTen);
  const [suaHoTen, setSuaHoTen] = useState(tenHienThiTaiKhoan);
  const [suaEmail, setSuaEmail] = useState(taiKhoan.email);
  const [suaChucDanh, setSuaChucDanh] = useState(chuanHoaChucDanh(taiKhoan.chucDanh));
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
  const [loiVaiTroSua, setLoiVaiTroSua] = useState<string | undefined>(undefined);
  const [loiPhamViSua, setLoiPhamViSua] = useState<string | undefined>(undefined);
  const vaiTroSuaSectionRef = useRef<HTMLDivElement | null>(null);
  const phamViSuaSectionRef = useRef<HTMLDivElement | null>(null);

  const khoaLocSua = useMemo(() => {
    const q = locKhoaSua.trim().toLowerCase();
    if (!q) return depts;
    return depts.filter((k) => `${k.maKhoaPhong} ${k.tenKhoaPhong}`.toLowerCase().includes(q));
  }, [depts, locKhoaSua]);

  const dangChonRootSua = useMemo(
    () => roles.some((r) => laMaVaiTroRoot(r.maVaiTro) && suaVaiTroIds.includes(r.id)),
    [roles, suaVaiTroIds],
  );
  const suaPhamViHieuLuc = dangChonRootSua ? PHAM_VI_DU_LIEU.TOAN_BENH_VIEN : suaPhamVi;

  const phamViSuaHopLe =
    suaPhamViHieuLuc === PHAM_VI_DU_LIEU.TOAN_BENH_VIEN ||
    (suaPhamViHieuLuc === PHAM_VI_DU_LIEU.THEO_KHOA_PHONG && suaKhoaPhongIds.length > 0) ||
    (suaPhamViHieuLuc === PHAM_VI_DU_LIEU.THEO_CO_SO && suaCoSoIds.length > 0);

  const suaMutation = useMutation({
    mutationFn: () =>
      goiApi(`/nguoi-dung/${taiKhoan.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          hoTen: suaHoTen.trim(),
          email: suaEmail.trim(),
          chucDanh: suaChucDanh.trim() || null,
          phamViDuLieu: suaPhamViHieuLuc,
          vaiTroIds: suaVaiTroIds,
          khoaPhongIds: suaPhamViHieuLuc === PHAM_VI_DU_LIEU.THEO_KHOA_PHONG ? suaKhoaPhongIds : [],
          coSoIds: suaPhamViHieuLuc === PHAM_VI_DU_LIEU.THEO_CO_SO ? suaCoSoIds : [],
          buocDoiMatKhau: suaBuocDoiMk,
        }),
      }),
    onSuccess: () => {
      thongBao.thanhCong('Đã cập nhật tài khoản.', {
        description: 'Thông tin, vai trò và phạm vi dữ liệu đã được lưu.',
      });
      void queryClient.invalidateQueries({ queryKey: ['nguoi-dung'] });
      void queryClient.invalidateQueries({ queryKey: NGUOI_DUNG_QUERY_KEY });
      onDong();
    },
    onError: (err) =>
      thongBao.loiApi(err, 'Không thể cập nhật tài khoản.\nVui lòng thử lại.'),
  });

  useEffect(() => {
    onKhoaDongChange(suaMutation.isPending);
    return () => onKhoaDongChange(false);
  }, [suaMutation.isPending, onKhoaDongChange]);

  return (
    <>
        <DialogScrollEdge viTri="top" />
        <DialogHeader className="pointer-events-none absolute inset-x-0 top-0 z-20 mb-0 px-4 pb-2 pt-3.5 pr-12 sm:px-4 sm:pt-3.5 sm:pr-12">
          <DialogTitle
            className="truncate"
            title={`Chỉnh sửa tài khoản — ${tenHienThiTaiKhoan}`}
          >
            Chỉnh sửa tài khoản — {tenHienThiTaiKhoan}
          </DialogTitle>
          <DialogDescription className="sr-only">
            Cập nhật thông tin tài khoản, vai trò và phạm vi dữ liệu cho tài khoản{' '}
            {taiKhoan.tenDangNhap}.
          </DialogDescription>
        </DialogHeader>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (suaMutation.isPending) return;
            if (suaVaiTroIds.length === 0) {
              setLoiVaiTroSua('Vui lòng chọn ít nhất 1 vai trò.');
              vaiTroSuaSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
              return;
            }
            if (!phamViSuaHopLe) {
              setLoiPhamViSua(
                suaPhamViHieuLuc === PHAM_VI_DU_LIEU.THEO_CO_SO
                  ? 'Vui lòng chọn ít nhất 1 cơ sở cho phạm vi này.'
                  : 'Vui lòng chọn ít nhất 1 khoa phòng cho phạm vi này.',
              );
              phamViSuaSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
              return;
            }
            setLoiVaiTroSua(undefined);
            setLoiPhamViSua(undefined);
            suaMutation.mutate();
          }}
          className="relative flex min-h-0 flex-1 flex-col overflow-hidden"
        >
          <div className="mac-scroll-clean min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-3.5 pb-[72px] pt-[48px] [scroll-padding-bottom:80px] [scroll-padding-top:56px] sm:px-4">
            <FormSection tieuDe="Thông tin tài khoản">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <FormField nhan="Họ và tên" htmlFor="sua-hoten" batBuoc>
                  <Input
                    id="sua-hoten"
                    required
                    maxLength={120}
                    placeholder="Ghi đầy đủ có dấu"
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
                    placeholder="ten@bvdnc.vn"
                    value={suaEmail}
                    onChange={(e) => setSuaEmail(e.target.value)}
                  />
                </FormField>
                <FormField nhan="Chức danh" htmlFor="sua-chucdanh">
                  <Input
                    id="sua-chucdanh"
                    maxLength={120}
                    placeholder="Vị trí công tác"
                    value={suaChucDanh}
                    onChange={(e) => setSuaChucDanh(e.target.value)}
                  />
                </FormField>
                <div className="flex items-end pb-2">
                  <label className="flex items-center gap-2 text-[length:var(--text-caption)] text-[var(--text-primary)] cursor-pointer">
                    <Checkbox
                      checked={suaBuocDoiMk}
                      onCheckedChange={(v) => setSuaBuocDoiMk(Boolean(v))}
                    />
                    <span>
                      Bắt buộc đổi sang mật khẩu mạnh (tối thiểu 12 ký tự) ở lần đăng nhập tiếp
                      theo
                    </span>
                  </label>
                </div>
              </div>
            </FormSection>

            <div ref={vaiTroSuaSectionRef}>
              <FormSection tieuDe="Vai trò" batBuoc>
                {dangTaiThamChieu && roles.length === 0 ? (
                  <NguoiDungRefCheckboxSkeleton
                    count={4}
                    columns={2}
                    ariaLabel="Đang tải danh sách vai trò"
                  />
                ) : (
                  <div className="-mx-2 grid grid-cols-1 gap-0.5 sm:grid-cols-2">
                    {roles.map((r) => {
                      const khoaVaiTroRoot = laMaVaiTroRoot(r.maVaiTro) && !toiLaRoot;
                      const tenVaiTro = chuanHoaTenVaiTro(r.tenVaiTro, r.maVaiTro);
                      return (
                        <label
                          key={r.id}
                          title={
                            khoaVaiTroRoot
                              ? 'Chỉ Quản trị hệ thống mới được gán vai trò này.'
                              : tenVaiTro
                          }
                          className={`flex min-h-9 items-center gap-2.5 rounded-[var(--radius-6)] px-2 py-1.5 text-[length:var(--text-label)] text-[var(--text-primary)] transition-colors ${
                            khoaVaiTroRoot
                              ? 'opacity-50 cursor-not-allowed'
                              : 'cursor-pointer [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)]'
                          }`}
                        >
                          <Checkbox
                            disabled={khoaVaiTroRoot}
                            checked={suaVaiTroIds.includes(r.id)}
                            onCheckedChange={(v) => {
                              if (loiVaiTroSua) setLoiVaiTroSua(undefined);
                              if (v && laMaVaiTroRoot(r.maVaiTro) && loiPhamViSua) {
                                setLoiPhamViSua(undefined);
                              }
                              setSuaVaiTroIds((prev) =>
                                v ? [...prev, r.id] : prev.filter((id) => id !== r.id),
                              );
                            }}
                          />
                          <span className="min-w-0 truncate">{tenVaiTro}</span>
                        </label>
                      );
                    })}
                  </div>
                )}
                <InlineFieldError loi={loiVaiTroSua} />
              </FormSection>
            </div>

            <div ref={phamViSuaSectionRef}>
              <FormSection data-disclosure-card="true" tieuDe="Phạm vi dữ liệu">
                <div>
                  <MacSelect
                    ariaLabel="Phạm vi dữ liệu tài khoản"
                    value={suaPhamViHieuLuc}
                    onChange={(val) => {
                      setSuaPhamVi(val);
                      if (loiPhamViSua) setLoiPhamViSua(undefined);
                    }}
                    disabled={dangChonRootSua}
                    searchable={false}
                    className="w-full"
                    options={[
                      { value: PHAM_VI_DU_LIEU.TOAN_BENH_VIEN, label: 'Toàn bệnh viện' },
                      { value: PHAM_VI_DU_LIEU.THEO_KHOA_PHONG, label: 'Theo khoa phòng' },
                      { value: PHAM_VI_DU_LIEU.THEO_CO_SO, label: 'Theo cơ sở' },
                    ]}
                  />

                  <MacFluidDisclosure open={dangChonRootSua} contentClassName="pt-1.5" clipRadius="6px">
                    <p className="text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-75">
                      Vai trò Quản trị hệ thống luôn có phạm vi Toàn bệnh viện.
                    </p>
                  </MacFluidDisclosure>

                  <MacFluidSwap
                    activeKey={suaPhamViHieuLuc}
                    clipRadius="var(--radius-field)"
                    renderView={(phamViKey) => {
                      if (phamViKey === PHAM_VI_DU_LIEU.THEO_KHOA_PHONG) {
                        return (
                          <div className="flex flex-col gap-2 pt-2.5">
                            <Input
                              placeholder="Tìm khoa phòng..."
                              value={locKhoaSua}
                              onChange={(e) => setLocKhoaSua(e.target.value)}
                            />
                            <div className="mac-scroll-clean relative max-h-44 overflow-y-auto overflow-x-hidden overscroll-contain rounded-[var(--radius-6)] [contain:layout_paint] pr-1">
                              {dangTaiThamChieu && depts.length === 0 ? (
                                <NguoiDungRefCheckboxSkeleton
                                  count={6}
                                  columns={2}
                                  ariaLabel="Đang tải danh sách khoa phòng"
                                />
                              ) : (
                                <div className="grid grid-cols-1 gap-0.5 sm:grid-cols-2">
                                  {khoaLocSua.map((kp) => (
                                    <label
                                      key={kp.id}
                                      className="relative flex min-h-9 items-center gap-2.5 rounded-[var(--radius-6)] px-2 py-1.5 text-[length:var(--text-label)] text-[var(--text-primary)] cursor-pointer transition-colors [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)]"
                                    >
                                      <Checkbox
                                        checked={suaKhoaPhongIds.includes(kp.id)}
                                        onCheckedChange={(v) => {
                                          if (loiPhamViSua) setLoiPhamViSua(undefined);
                                          setSuaKhoaPhongIds((prev) =>
                                            v ? [...prev, kp.id] : prev.filter((id) => id !== kp.id),
                                          );
                                        }}
                                      />
                                      <span className="min-w-0 truncate" title={kp.tenKhoaPhong}>
                                        {kp.tenKhoaPhong}
                                      </span>
                                    </label>
                                  ))}
                                </div>
                              )}
                            </div>
                            {suaKhoaPhongIds.length === 0 && !loiPhamViSua ? (
                              <p className="shrink-0 text-[length:var(--text-caption)] text-[var(--warning)]">
                                Cần chọn ít nhất 1 khoa phòng cho phạm vi này.
                              </p>
                            ) : null}
                          </div>
                        );
                      }
                      if (phamViKey === PHAM_VI_DU_LIEU.THEO_CO_SO) {
                        return (
                          <div className="pt-2.5">
                            {dangTaiThamChieu && coSoList.length === 0 ? (
                              <NguoiDungRefCheckboxSkeleton
                                count={2}
                                columns={1}
                                ariaLabel="Đang tải danh sách cơ sở"
                              />
                            ) : (
                              <div className="-mx-2 space-y-0.5">
                                {coSoList.map((cs) => (
                                  <label
                                    key={cs.id}
                                    className="flex min-h-9 items-center gap-2.5 rounded-[var(--radius-6)] px-2 py-1.5 text-[length:var(--text-label)] text-[var(--text-primary)] cursor-pointer transition-colors [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)]"
                                  >
                                    <Checkbox
                                      checked={suaCoSoIds.includes(cs.id)}
                                      onCheckedChange={(v) => {
                                        if (loiPhamViSua) setLoiPhamViSua(undefined);
                                        setSuaCoSoIds((prev) =>
                                          v ? [...prev, cs.id] : prev.filter((id) => id !== cs.id),
                                        );
                                      }}
                                    />
                                    <span className="min-w-0 [overflow-wrap:anywhere]">
                                      {cs.tenCoSo}
                                    </span>
                                  </label>
                                ))}
                                {suaCoSoIds.length === 0 && !loiPhamViSua ? (
                                  <p className="px-2 text-[length:var(--text-caption)] text-[var(--warning)]">
                                    Cần chọn ít nhất 1 cơ sở cho phạm vi này.
                                  </p>
                                ) : null}
                              </div>
                            )}
                          </div>
                        );
                      }
                      return null;
                    }}
                  />

                  <InlineFieldError loi={loiPhamViSua} />
                </div>
              </FormSection>
            </div>
          </div>

          <DialogScrollEdge viTri="bottom" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 px-3.5 pb-3.5 pt-4 sm:px-4">
            <FormActions className="pointer-events-auto gap-2 pt-0">
              <Button
                type="button"
                variant="control"
                disabled={suaMutation.isPending}
                onClick={onDong}
                className="min-w-[80px] font-medium"
              >
                Hủy
              </Button>
              <Button
                type="submit"
                dangTai={suaMutation.isPending}
                className="min-w-[116px]">
                Lưu thay đổi
              </Button>
            </FormActions>
          </div>
        </form>
    </>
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
  const isMobile = useIsMobile();
  const baoCaoThieuQuyen = useBaoCaoThieuQuyen();

  const coQuyenPhanQuyen = coQuyen(MA_QUYEN.VAI_TRO_QUAN_LY);
  const coQuyenCauHinh = coQuyen(MA_QUYEN.CAU_HINH_QUAN_LY);
  const moCauHinhHeThong = useGiaoDienStore((s) => s.moCauHinhHeThong);
  const toiLaRoot = laNguoiDungRoot(toi?.vaiTro);

  const [timKiem, setTimKiem] = useState(timKiemUrl);
  const [trang, setTrang] = useState(1);

  useNhanTimKiemOmni(
    '/quan-tri/nguoi-dung',
    (q) => {
      setTimKiem(q);
      setTrang(1);
    },
    { docQueryLucMount: false },
  );
  const [kichThuocTrang, setKichThuocTrang] = useState(25);
  const [daDongDeepLink, setDaDongDeepLink] = useState(false);
  const [moTao, setMoTao] = useState(false);
  const [taiKhoanDangSua, setTaiKhoanDangSua] = useState<NguoiDungRow | null>(null);
  const [taiKhoanDatLaiMk, setTaiKhoanDatLaiMk] = useState<NguoiDungRow | null>(null);
  const taiKhoanDatLaiMkHienThi = useDialogValue(taiKhoanDatLaiMk, Boolean(taiKhoanDatLaiMk));
  const [taiKhoanQuyenRieng, setTaiKhoanQuyenRieng] = useState<NguoiDungRow | null>(null);
  const [quyenDinhViDialog, setQuyenDinhViDialog] = useState<string | undefined>(undefined);
  const [taiKhoanCanDoiTrangThai, setTaiKhoanCanDoiTrangThai] = useState<NguoiDungRow | null>(null);
  const [taiKhoanCanThuHoiPhien, setTaiKhoanCanThuHoiPhien] = useState<NguoiDungRow | null>(null);
  const [phieuBanGiao, setPhieuBanGiao] = useState<{
    tieuDe: string;
    loaiPhieu: 'tao-moi' | 'dat-lai-mat-khau';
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
  const [loiVaiTroTao, setLoiVaiTroTao] = useState<string | undefined>(undefined);
  const [loiPhamViTao, setLoiPhamViTao] = useState<string | undefined>(undefined);
  const vaiTroTaoSectionRef = useRef<HTMLDivElement | null>(null);
  const phamViTaoSectionRef = useRef<HTMLDivElement | null>(null);

  // State form Đặt lại mật khẩu
  const [resetCheDo, setResetCheDo] = useState<string>(CHE_DO_MAT_KHAU_KHOI_TAO.MAC_DINH);
  const [resetMatKhau, setResetMatKhau] = useState('');
  const [hienMkReset, setHienMkReset] = useState(false);
  const [resetBuocDoiMk, setResetBuocDoiMk] = useState(true);
  const [resetThuHoiPhien, setResetThuHoiPhien] = useState(true);

  const usersQuery = useQuery<PaginatedResponse<NguoiDungRow>>({
    queryKey: ['nguoi-dung', 'list', timKiem, trang, kichThuocTrang],
    queryFn: () =>
      goiApi<PaginatedResponse<NguoiDungRow>>(
        `/nguoi-dung?timKiem=${encodeURIComponent(timKiem)}&trang=${trang}&kichThuocTrang=${kichThuocTrang}`,
      ),
    placeholderData: keepPreviousData,
  });

  const canRevealSauTaiLanh = useHienSauTaiLanh(usersQuery.isLoading);

  const refQuery = useQuery<DuLieuThamChieu>({
    queryKey: ['nguoi-dung', 'tham-chieu'],
    queryFn: () => goiApi<DuLieuThamChieu>('/nguoi-dung/tham-chieu'),
  });

  const danhSachNguoiDung = useMemo(() => usersQuery.data?.danhSach ?? [], [usersQuery.data]);
  const trangHienThiNguoiDung = usersQuery.data?.trang ?? trang;
  const tongTrangNguoiDung = usersQuery.data?.tongTrang ?? 1;
  const sttBatDauNguoiDung = (Math.max(1, trangHienThiNguoiDung) - 1) * kichThuocTrang;

  const gridLayout = useNocoGridLayout({
    defaultPinning: {
      left: [NOCO_INDEX_COLUMN_ID, 'tenDangNhap'],
      right: ['thaoTac'],
    },
  });

  const columnsNguoiDung = useMemo<ColumnDef<NguoiDungRow>[]>(
    () => [
      createNocoIndexColumn<NguoiDungRow>({
        selectable: false,
        rowOffset: sttBatDauNguoiDung,
        getRowLabel: (u) => `tài khoản ${u.tenDangNhap}`,
        canExpandRow: (u) => !(laNguoiDungRoot(u.vaiTro) && !toiLaRoot),
        onExpandRow: (u) => setTaiKhoanDangSua(u),
        expandTooltip: 'Mở thông tin tài khoản',
      }),
      {
        accessorKey: 'tenDangNhap',
        header: 'Tài khoản',
        size: 224,
        minSize: 160,
        meta: { headerLabel: 'Tài khoản' } satisfies NocoColumnMeta,
        cell: ({ row }) => {
          const u = row.original;
          const laChinhMinh = toi?.id === u.id;
          return (
            <div className="w-full min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <p className="font-mono text-[length:var(--text-caption)] font-medium text-[var(--text-primary)] [overflow-wrap:anywhere]">
                  {u.tenDangNhap}
                </p>
                {laChinhMinh ? (
                  <span className="shrink-0 rounded-full bg-[var(--info-soft)] px-2 py-0.5 text-[length:var(--text-caption)] font-medium text-[var(--info)] whitespace-nowrap">
                    Bạn
                  </span>
                ) : null}
                {u.buocDoiMatKhau ? (
                  <span className="shrink-0 rounded-full bg-[var(--warning-soft)] px-2 py-0.5 text-[length:var(--text-caption)] font-normal text-[var(--warning)] whitespace-nowrap">
                    Chờ đổi mật khẩu
                  </span>
                ) : null}
              </div>
              <p className="mt-0.5 truncate text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-80" title={u.email}>
                {u.email}
              </p>
            </div>
          );
        },
      },
      {
        accessorKey: 'hoTen',
        header: 'Họ tên / Chức danh',
        size: 196,
        minSize: 140,
        meta: { headerLabel: 'Họ tên / Chức danh' } satisfies NocoColumnMeta,
        cell: ({ row }) => {
          const u = row.original;
          const hoTenHienThi = chuanHoaTenNguoiDung(u.hoTen);
          const chucDanhHienThi = chuanHoaChucDanh(u.chucDanh);
          const hienChucDanh =
            Boolean(chucDanhHienThi) &&
            chucDanhHienThi.toLocaleLowerCase('vi-VN') !==
              hoTenHienThi.toLocaleLowerCase('vi-VN');
          return (
            <div className="w-full min-w-0">
              <p className="font-medium leading-snug [overflow-wrap:anywhere]">{hoTenHienThi}</p>
              {hienChucDanh ? (
                <p
                  className="mt-0.5 text-[length:var(--text-caption)] text-[var(--text-primary)] line-clamp-2 [overflow-wrap:anywhere] opacity-80"
                  title={chucDanhHienThi}
                >
                  {chucDanhHienThi}
                </p>
              ) : null}
            </div>
          );
        },
      },
      {
        id: 'vaiTro',
        header: 'Vai trò & quyền',
        size: 220,
        minSize: 160,
        meta: { headerLabel: 'Vai trò & quyền' } satisfies NocoColumnMeta,
        cell: ({ row }) => {
          const u = row.original;
          const vaiTroHien = u.vaiTro.slice(0, 2);
          const vaiTroDu = u.vaiTro.length - vaiTroHien.length;
          return (
            <div className="w-full min-w-0 space-y-1">
              <div className="flex flex-wrap gap-1">
                {vaiTroHien.map((r) => {
                  const tenVaiTro = chuanHoaTenVaiTro(r.tenVaiTro, r.maVaiTro);
                  return (
                    <span
                      key={r.id}
                      title={tenVaiTro}
                      className="inline-block max-w-full truncate rounded-full bg-[var(--primary-soft)] px-2.5 py-0.5 text-[length:var(--text-caption)] font-medium text-[var(--primary)]"
                    >
                      {tenVaiTro}
                    </span>
                  );
                })}
                {vaiTroDu > 0 ? (
                  <span
                    title={u.vaiTro
                      .map((r) => chuanHoaTenVaiTro(r.tenVaiTro, r.maVaiTro))
                      .join(', ')}
                    className="inline-flex shrink-0 rounded-full bg-[var(--bg-subtle)] px-2 py-0.5 text-[length:var(--text-caption)] font-medium text-[var(--text-primary)] tabular-nums whitespace-nowrap"
                  >
                    +{dinhDangSo(vaiTroDu)}
                  </span>
                ) : null}
              </div>
              {u.soQuyenCapThem > 0 || u.soQuyenThuHoi > 0 ? (
                <div className="flex flex-wrap items-center gap-1.5 text-[length:var(--text-caption)] tabular-nums">
                  {u.soQuyenCapThem > 0 ? (
                    <span className="whitespace-nowrap rounded-full bg-[var(--success-soft)] px-1.5 py-0.5 font-medium text-[var(--success)]">
                      +{dinhDangSo(u.soQuyenCapThem)} cấp thêm
                    </span>
                  ) : null}
                  {u.soQuyenThuHoi > 0 ? (
                    <span className="whitespace-nowrap rounded-full bg-[var(--error-soft)] px-1.5 py-0.5 font-medium text-[var(--error)]">
                      −{dinhDangSo(u.soQuyenThuHoi)} thu hồi
                    </span>
                  ) : null}
                </div>
              ) : null}
            </div>
          );
        },
      },
      {
        id: 'phamViDuLieu',
        header: 'Phạm vi dữ liệu',
        size: 196,
        minSize: 140,
        meta: { headerLabel: 'Phạm vi dữ liệu' } satisfies NocoColumnMeta,
        cell: ({ row }) => {
          const u = row.original;
          const phamViText = moTaPhamVi(
            u.phamViDuLieu,
            u.khoaPhongPhamVi.map((k) => k.tenKhoaPhong),
            u.coSoPhamVi.map((c) => c.tenCoSo),
          );
          return (
            <p
              className="w-full min-w-0 line-clamp-2 text-[length:var(--text-caption)] text-[var(--text-primary)] [overflow-wrap:anywhere]"
              title={phamViText}
            >
              {phamViText}
            </p>
          );
        },
      },
      {
        accessorKey: 'lanDangNhapCuoi',
        header: 'Đăng nhập gần nhất',
        size: 204,
        minSize: 176,
        meta: { headerLabel: 'Đăng nhập gần nhất' } satisfies NocoColumnMeta,
        cell: ({ row }) => (
          <span className="block w-full min-w-0 truncate font-mono text-[length:var(--text-caption)] tabular-nums text-[var(--text-primary)]">
            {dinhDangNgayGio(row.original.lanDangNhapCuoi)}
          </span>
        ),
      },
      {
        accessorKey: 'daKhoa',
        header: 'Trạng thái',
        size: 148,
        minSize: 136,
        meta: { headerLabel: 'Trạng thái' } satisfies NocoColumnMeta,
        cell: ({ row }) =>
          row.original.daKhoa ? (
            <span className="inline-flex min-w-[88px] shrink-0 items-center justify-center rounded-full bg-[var(--error-soft)] px-2.5 py-0.5 text-[length:var(--text-caption)] font-normal text-[var(--error)] whitespace-nowrap">
              Đã khóa
            </span>
          ) : (
            <span className="inline-flex min-w-[88px] shrink-0 items-center justify-center rounded-full bg-[var(--success-soft)] px-2.5 py-0.5 text-[length:var(--text-caption)] font-normal text-[var(--success)] whitespace-nowrap">
              Hoạt động
            </span>
          ),
      },
      {
        id: 'thaoTac',
        header: 'Thao tác',
        size: 112,
        minSize: 104,
        enableResizing: false,
        enableHiding: false,
        meta: {
          align: 'right',
          pinLocked: true,
          hideOnPrint: true,
          hideable: false,
          headerLabel: 'Thao tác',
        } satisfies NocoColumnMeta,
        cell: ({ row }) => {
          const u = row.original;
          const laChinhMinh = toi?.id === u.id;
          const uLaRoot = laNguoiDungRoot(u.vaiTro);
          const biChanBoiRoot = uLaRoot && !toiLaRoot;
          return (
            <DropdownMenu>
              <TableActionTooltip tooltip="Quản lý tài khoản">
                <TooltipTrigger asChild>
                  <DropdownMenuTrigger asChild>
                    <button
                      type="button"
                      aria-label={`Quản lý tài khoản ${u.tenDangNhap}`}
                      className={tableActionIconClass('neutral')}
                    >
                      <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </DropdownMenuTrigger>
                </TooltipTrigger>
              </TableActionTooltip>
              <DropdownMenuContent align="end">
                <DropdownMenuItem
                  disabled={biChanBoiRoot}
                  onSelect={() => setTaiKhoanDangSua(u)}
                >
                  <Edit className="h-4 w-4 shrink-0 text-[var(--text-primary)]" aria-hidden="true" />
                  Chỉnh sửa
                </DropdownMenuItem>
                {coQuyenPhanQuyen ? (
                  <DropdownMenuItem
                    disabled={biChanBoiRoot || uLaRoot}
                    onSelect={() => {
                      setQuyenDinhViDialog(undefined);
                      setTaiKhoanQuyenRieng(u);
                    }}
                  >
                    <ShieldCheck className="h-4 w-4 shrink-0 text-[var(--text-primary)]" aria-hidden="true" />
                    {uLaRoot ? 'Toàn quyền' : 'Quyền riêng'}
                  </DropdownMenuItem>
                ) : laCheDoHienKhoa ? (
                  <DropdownMenuItem
                    onSelect={() =>
                      baoCaoThieuQuyen(
                        MA_QUYEN.VAI_TRO_QUAN_LY,
                        `Điều chỉnh quyền riêng cho ${u.tenDangNhap}`,
                      )
                    }
                    className="text-[var(--text-primary)]"
                  >
                    <Lock className="h-4 w-4 shrink-0 text-[var(--text-primary)]" aria-hidden="true" />
                    Quyền riêng (chưa có quyền)
                  </DropdownMenuItem>
                ) : null}
                <DropdownMenuItem
                  disabled={biChanBoiRoot}
                  onSelect={() => {
                    setResetCheDo(CHE_DO_MAT_KHAU_KHOI_TAO.MAC_DINH);
                    setResetMatKhau('');
                    setHienMkReset(false);
                    setResetBuocDoiMk(true);
                    setResetThuHoiPhien(true);
                    setTaiKhoanDatLaiMk(u);
                  }}
                >
                  <KeyRound className="h-4 w-4 shrink-0 text-[var(--text-primary)]" aria-hidden="true" />
                  Đặt lại mật khẩu
                </DropdownMenuItem>
                <DropdownMenuItem
                  disabled={u.soPhienHoatDong === 0 || biChanBoiRoot}
                  onSelect={() => setTaiKhoanCanThuHoiPhien(u)}
                >
                  <LogOut className="h-4 w-4 shrink-0 text-[var(--text-primary)]" aria-hidden="true" />
                  Thu hồi phiên ({dinhDangSo(u.soPhienHoatDong)})
                </DropdownMenuItem>
                <DropdownMenuItem
                  disabled={(laChinhMinh && !u.daKhoa) || biChanBoiRoot}
                  onSelect={() => setTaiKhoanCanDoiTrangThai(u)}
                  className={
                    u.daKhoa
                      ? 'text-[var(--text-primary)] focus:text-[var(--text-primary)]'
                      : 'text-[var(--error)] focus:bg-[var(--error-soft)] focus:text-[var(--error)]'
                  }
                >
                  {u.daKhoa ? (
                    <>
                      <Unlock className="h-4 w-4 shrink-0 text-[var(--text-primary)]" aria-hidden="true" />
                      Mở khóa tài khoản
                    </>
                  ) : (
                    <>
                      <Lock className="h-4 w-4 shrink-0 text-[var(--error)]" aria-hidden="true" />
                      {laChinhMinh ? 'Không thể tự khóa tài khoản' : 'Khóa tài khoản'}
                    </>
                  )}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          );
        },
      },
    ],
    [
      baoCaoThieuQuyen,
      coQuyenPhanQuyen,
      laCheDoHienKhoa,
      sttBatDauNguoiDung,
      toi?.id,
      toiLaRoot,
    ],
  );

  const tableNguoiDung = useReactTable({
    data: danhSachNguoiDung,
    columns: columnsNguoiDung,
    getRowId: (row) => row.id,
    columnResizeMode: 'onChange',
    defaultColumn: { minSize: 76, maxSize: 520 },
    state: {
      columnPinning: gridLayout.columnPinning,
      columnSizing: gridLayout.columnSizing,
      columnVisibility: gridLayout.columnVisibility,
    },
    onColumnPinningChange: gridLayout.setColumnPinning,
    onColumnSizingChange: gridLayout.setColumnSizing,
    onColumnVisibilityChange: gridLayout.setColumnVisibility,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
  });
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
    setLoiVaiTroTao(undefined);
    setLoiPhamViTao(undefined);
  }

  const dangChonRootTao = useMemo(
    () => roles.some((r) => laMaVaiTroRoot(r.maVaiTro) && vaiTroIds.includes(r.id)),
    [roles, vaiTroIds],
  );
  const phamViTaoHieuLuc = dangChonRootTao ? PHAM_VI_DU_LIEU.TOAN_BENH_VIEN : phamViDuLieu;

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
          phamViDuLieu: phamViTaoHieuLuc,
          vaiTroIds,
          khoaPhongIds: phamViTaoHieuLuc === PHAM_VI_DU_LIEU.THEO_KHOA_PHONG ? khoaPhongIds : [],
          coSoIds: phamViTaoHieuLuc === PHAM_VI_DU_LIEU.THEO_CO_SO ? coSoIds : [],
        }),
      }),
    onSuccess: (phieu) => {
      thongBao.thanhCong(`Đã tạo tài khoản "${phieu.tenDangNhap}".`);
      setMoTao(false);
      datLaiFormTao();
      setPhieuBanGiao({
        tieuDe: 'Tạo tài khoản mới thành công',
        loaiPhieu: 'tao-moi',
        data: phieu,
      });
      void queryClient.invalidateQueries({ queryKey: ['nguoi-dung'] });
    },
    onError: (err) =>
      thongBao.loiApi(err, 'Không thể tạo tài khoản.\nVui lòng thử lại.'),
  });

  const datLaiMkMutation = useMutation({
    mutationFn: () => {
      if (!taiKhoanDatLaiMk) throw new Error('Chưa chọn tài khoản cần đặt lại mật khẩu.');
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
      thongBao.thanhCong(`Đã đặt lại mật khẩu cho "${phieu.tenDangNhap}".`);
      setTaiKhoanDatLaiMk(null);
      setResetMatKhau('');
      setPhieuBanGiao({
        tieuDe: 'Đặt lại mật khẩu thành công',
        loaiPhieu: 'dat-lai-mat-khau',
        data: phieu,
      });
      void queryClient.invalidateQueries({ queryKey: ['nguoi-dung'] });
    },
    onError: (err) =>
      thongBao.loiApi(err, 'Không thể đặt lại mật khẩu.\nVui lòng thử lại.'),
  });

  const khoaMutation = useMutation({
    mutationFn: ({ id, daKhoa }: { id: string; daKhoa: boolean }) =>
      goiApi(`/nguoi-dung/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ daKhoa }),
      }),
    onSuccess: (_, vars) => {
      if (vars.daKhoa) {
        thongBao.thanhCong('Đã khóa tài khoản.', {
          description: 'Các phiên đăng nhập của tài khoản này đã được thu hồi.',
        });
      } else {
        thongBao.thanhCong('Đã mở khóa tài khoản.');
      }
      setTaiKhoanCanDoiTrangThai(null);
      void queryClient.invalidateQueries({ queryKey: ['nguoi-dung'] });
    },
    onError: (err) => {
      setTaiKhoanCanDoiTrangThai(null);
      thongBao.loiApi(err, 'Không thể cập nhật trạng thái tài khoản.\nVui lòng thử lại.');
    },
  });

  const thuHoiPhienMutation = useMutation({
    mutationFn: (id: string) =>
      goiApi<{ soPhienDaThuHoi: number }>(`/nguoi-dung/${id}/thu-hoi-phien`, {
        method: 'POST',
      }),
    onSuccess: (res) => {
      if (res.soPhienDaThuHoi === 0) {
        thongBao.thongTin('Tài khoản hiện không có phiên đăng nhập nào.');
      } else {
        thongBao.thanhCong(`Đã thu hồi ${dinhDangSo(res.soPhienDaThuHoi)} phiên đăng nhập.`);
      }
      setTaiKhoanCanThuHoiPhien(null);
      void queryClient.invalidateQueries({ queryKey: ['nguoi-dung'] });
    },
    onError: (err) => {
      setTaiKhoanCanThuHoiPhien(null);
      thongBao.loiApi(err, 'Không thể thu hồi phiên đăng nhập.\nVui lòng thử lại.');
    },
  });

  const khoaLocTao = useMemo(() => {
    const q = locKhoaTao.trim().toLowerCase();
    if (!q) return depts;
    return depts.filter((k) => `${k.maKhoaPhong} ${k.tenKhoaPhong}`.toLowerCase().includes(q));
  }, [depts, locKhoaTao]);

  const phamViTaoHopLe =
    phamViTaoHieuLuc === PHAM_VI_DU_LIEU.TOAN_BENH_VIEN ||
    (phamViTaoHieuLuc === PHAM_VI_DU_LIEU.THEO_KHOA_PHONG && khoaPhongIds.length > 0) ||
    (phamViTaoHieuLuc === PHAM_VI_DU_LIEU.THEO_CO_SO && coSoIds.length > 0);
  const quyenDinhViBanner = moPhanQuyenUrl
    ? tatCaQuyen.find((q) => q.maQuyen === moPhanQuyenUrl)
    : undefined;

  const { openSearch: moTimKiemHeader } = useMobileHeaderSearch({
    value: timKiem,
    placeholder: 'Tìm tên đăng nhập, họ tên, email...',
    ariaLabel: 'Tìm kiếm tài khoản',
    onValueChange: (nextVal) => {
      setTimKiem(nextVal);
      setTrang(1);
    },
    onClear: () => {
      setTimKiem('');
      setTrang(1);
    },
  });

  return (
    <div className="flex flex-col gap-3 md:gap-4 lg:h-[calc(100dvh-84px)] lg:min-h-[480px]">
      {/* Mobile (< 768px): Gom Tìm kiếm + Cấu hình mật khẩu lên viên thuốc góc trên phải chuẩn Telegram */}
      <MobileTopPillActions>
        <MobileTopPillButton ariaLabel="Tìm kiếm tài khoản" onClick={moTimKiemHeader}>
          <Search className="h-[19px] w-[19px]" aria-hidden="true" />
        </MobileTopPillButton>
        {coQuyenCauHinh ? (
          <MobileTopPillButton
            ariaLabel="Cấu hình mật khẩu mặc định"
            onClick={() => moCauHinhHeThong('bao-mat')}
          >
            <Settings2 className="h-[19px] w-[19px]" aria-hidden="true" />
          </MobileTopPillButton>
        ) : null}
      </MobileTopPillActions>

      {/* Mobile (< 768px): Nút FAB (+) tròn nổi góc dưới phải phía trên Bottom Dock */}
      <MobileFloatingFab>
        <button
          type="button"
          aria-label="Tạo tài khoản mới"
          onClick={() => {
            datLaiFormTao();
            setMoTao(true);
          }}
          className="tg-primary-fab inline-flex h-[52px] w-[52px] cursor-pointer items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
        >
          <Plus className="h-6 w-6" strokeWidth={2.2} aria-hidden="true" />
        </button>
      </MobileFloatingFab>

      {/* Mobile: 1 dòng tóm tắt gọn đồng nhất toàn hệ thống */}
      <div className="flex items-center justify-between gap-2 px-1 text-[length:var(--text-caption)] tabular-nums text-[var(--text-primary)] md:hidden">
        <span className="font-medium opacity-70">
          {usersQuery.data
            ? `${dinhDangSo(usersQuery.data.tongSo)} tài khoản`
            : 'Danh sách tài khoản'}
        </span>
        {timKiem.trim() ? (
          <button
            type="button"
            onClick={() => {
              setTimKiem('');
              setTrang(1);
            }}
            className="cursor-pointer font-medium text-[var(--primary)]"
          >
            Xóa tìm kiếm
          </button>
        ) : null}
      </div>

      <PageHeader
        title={TEN_TRANG.NGUOI_DUNG}
        className="hidden md:flex"
        actionsClassName="w-auto shrink-0"
        actions={
          <>
            {coQuyenCauHinh ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                aria-label="Cấu hình mật khẩu mặc định"
                onClick={() => moCauHinhHeThong('bao-mat')}
                className="w-11 shrink-0 px-0 sm:w-auto sm:px-3.5"
              >
                <Settings2 className="h-4 w-4 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Mật khẩu mặc định</span>
              </Button>
            ) : null}
            <Button
              type="button"
              size="sm"
              className="shrink-0"
              onClick={() => {
                datLaiFormTao();
                setMoTao(true);
              }}
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="sm:hidden">Tạo</span>
              <span className="hidden sm:inline">Tạo tài khoản</span>
            </Button>
          </>
        }
      />

      <TableToolbar
        className="hidden md:block"
        search={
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
            className="min-w-0 flex-1 sm:flex-none"
            placeholder="Tìm tên đăng nhập, họ tên, email..."
            aria-label="Tìm kiếm tài khoản"
          />
        }
      />

      {/* Thanh thông báo định vị khi Admin mở đường dẫn từ ảnh chụp / link gửi từ nhân viên */}
      {moPhanQuyenUrl || moPhamViUrl ? (
        <div
          role="status"
          className="relative shrink-0 overflow-hidden flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-12)] bg-[var(--primary-soft)] px-4 py-3 text-[length:var(--text-caption)]"
        >
          <IconChimNen tone="emerald" className="-bottom-6 -right-3 opacity-[0.09] dark:opacity-[0.12]">
            <ShieldCheck className="h-24 w-24" strokeWidth={1.15} />
          </IconChimNen>
          <div className="relative z-10 min-w-0 space-y-0.5">
            <p className="font-medium text-[var(--primary)] [overflow-wrap:anywhere]">
              Đang định vị yêu cầu điều chỉnh quyền cho tài khoản{' '}
              <span className="font-mono">{timKiemUrl || '—'}</span>
            </p>
            <p className="text-[var(--text-primary)] [overflow-wrap:anywhere]">
              {moPhanQuyenUrl ? (
                <>
                  Quyền cần cấp:{' '}
                  <strong className={cn(!quyenDinhViBanner && 'font-mono')}>
                    {quyenDinhViBanner
                      ? chuanHoaTenQuyen(quyenDinhViBanner.tenQuyen, quyenDinhViBanner.maQuyen)
                      : layThongTinQuyenHienThi(moPhanQuyenUrl).tenQuyen}
                  </strong>
                </>
              ) : (
                'Cần kiểm tra và mở rộng phạm vi dữ liệu được phép truy cập.'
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
            <X className="h-3.5 w-3.5" /> Xem tất cả
          </Button>
        </div>
      ) : null}

      {usersQuery.isLoading ? (
        <NguoiDungDataSkeleton />
      ) : usersQuery.isError ? (
        <ErrorState
          tieuDe="Chưa tải được danh sách tài khoản"
          thongDiep={
            usersQuery.error instanceof Error
              ? usersQuery.error.message
              : 'Hệ thống tạm thời chưa phản hồi.\nNhấn "Thử lại" để tải lại danh sách.'
          }
          onThuLai={() => void usersQuery.refetch()}
        />
      ) : danhSachNguoiDung.length === 0 ? (
        <EmptyState
          minhHoa={timKiem.trim() ? 'bo-loc/tai-khoan' : 'trang-thai/nguoi-dung'}
          tieuDe="Không tìm thấy tài khoản phù hợp"
          moTa="Thử đổi từ khóa tìm kiếm hoặc tạo tài khoản mới."
        />
      ) : !isMobile ? (
        <NocoDataGrid
          key="nguoi-dung-ready"
          table={tableNguoiDung}
          rowHeight={gridLayout.rowHeight}
          onRowHeightChange={gridLayout.onRowHeightChange}
          hasLayoutChanges={gridLayout.hasLayoutChanges}
          onResetLayout={gridLayout.resetLayout}
          isPlaceholderData={usersQuery.isPlaceholderData}
          reveal={canRevealSauTaiLanh}
          ariaLabel="Danh sách tài khoản người dùng"
          className="hidden min-h-0 md:flex md:flex-1 md:flex-col"
          scrollClassName="max-h-[calc(100dvh-235px)] lg:max-h-none"
          footer={
            <DataTablePagination
              trang={trangHienThiNguoiDung}
              tongTrang={tongTrangNguoiDung}
              onChuyenTrang={setTrang}
              kichThuocTrang={kichThuocTrang}
              onDoiKichThuocTrang={(size) => {
                setKichThuocTrang(size);
                setTrang(1);
              }}
            />
          }
        />
      ) : (
        /* Danh sách nguyên khối thẻ trắng bo 22px trên Mobile (< 768px) — đồng bộ chuẩn Telegram */
        <div
          className={cn(
            'space-y-3 md:hidden transition-opacity duration-[var(--duration-fast)] ease-[var(--ease-out)]',
            canRevealSauTaiLanh && 'mac-content-reveal',
            usersQuery.isPlaceholderData && 'opacity-75',
          )}
        >
          <div className="tg-list-card">
          {danhSachNguoiDung.map((u) => {
            const hoTenHienThi = chuanHoaTenNguoiDung(u.hoTen);
            const vaiTroChinh = u.vaiTro[0];
            const tenVaiTroChinh = vaiTroChinh
              ? chuanHoaTenVaiTro(vaiTroChinh.tenVaiTro, vaiTroChinh.maVaiTro)
              : null;
            const vaiTroDu = Math.max(0, u.vaiTro.length - 1);
            const laChinhMinh = toi?.id === u.id;
            const uLaRoot = laNguoiDungRoot(u.vaiTro);
            const biChanBoiRoot = uLaRoot && !toiLaRoot;
            const iconTaiKhoan = u.daKhoa
              ? 'khoa-tai-khoan'
              : uLaRoot
                ? 'quan-tri-vien'
                : 'tai-khoan';
            return (
              <article
                key={u.id}
                className="tg-list-row flex items-center gap-3 px-[var(--tg-row-px)] py-3"
              >
                <MyDncIcon id={iconTaiKhoan} size={34} />

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <p
                      title={hoTenHienThi}
                      className={cn(
                        'min-w-0 truncate text-[length:var(--text-body)] font-semibold leading-snug text-[var(--text-primary)]',
                        u.daKhoa && 'opacity-65',
                      )}
                    >
                      {hoTenHienThi}
                    </p>
                    {laChinhMinh ? (
                      <span className="shrink-0 whitespace-nowrap rounded-full bg-[var(--info-soft)] px-2 py-0.5 text-[length:var(--text-micro)] font-medium leading-none text-[var(--info)]">
                        Bạn
                      </span>
                    ) : null}
                    {u.daKhoa ? (
                      <span className="shrink-0 whitespace-nowrap rounded-full bg-[var(--error-soft)] px-2 py-0.5 text-[length:var(--text-micro)] font-medium leading-none text-[var(--error)]">
                        Đã khóa
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-0.5 truncate text-[length:var(--text-caption-sm)] leading-snug text-[var(--text-primary)] opacity-65">
                    <span className="font-mono">@{u.tenDangNhap}</span>
                    {tenVaiTroChinh ? (
                      <>
                        <span aria-hidden="true" className="mx-1.5 opacity-40">|</span>
                        <span>{tenVaiTroChinh}</span>
                        {vaiTroDu > 0 ? (
                          <span className="tabular-nums"> +{dinhDangSo(vaiTroDu)}</span>
                        ) : null}
                      </>
                    ) : null}
                  </p>
                  {u.buocDoiMatKhau ? (
                    <p className="mt-0.5 text-[length:var(--text-micro)] font-medium leading-snug text-[var(--warning)]">
                      Chờ đổi mật khẩu
                    </p>
                  ) : null}
                </div>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button
                      type="button"
                      aria-label={`Quản lý tài khoản ${u.tenDangNhap}`}
                      className="-mr-2 inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-[var(--text-primary)] opacity-65 transition-[background-color,opacity] duration-[var(--duration-fast)] active:bg-[var(--tg-mobile-card-active)] active:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
                    >
                      <MoreVertical className="h-[19px] w-[19px]" aria-hidden="true" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem
                      disabled={biChanBoiRoot}
                      onSelect={() => setTaiKhoanDangSua(u)}
                    >
                      <Edit className="h-4 w-4 shrink-0 text-[var(--text-primary)]" aria-hidden="true" />
                      Chỉnh sửa
                    </DropdownMenuItem>
                    {coQuyenPhanQuyen ? (
                      <DropdownMenuItem
                        disabled={biChanBoiRoot || uLaRoot}
                        onSelect={() => {
                          setQuyenDinhViDialog(undefined);
                          setTaiKhoanQuyenRieng(u);
                        }}
                      >
                        <ShieldCheck className="h-4 w-4 shrink-0 text-[var(--text-primary)]" aria-hidden="true" />
                        {uLaRoot ? 'Toàn quyền' : 'Quyền riêng'}
                      </DropdownMenuItem>
                    ) : laCheDoHienKhoa ? (
                      <DropdownMenuItem
                        onSelect={() =>
                          baoCaoThieuQuyen(
                            MA_QUYEN.VAI_TRO_QUAN_LY,
                            `Điều chỉnh quyền riêng cho ${u.tenDangNhap}`,
                          )
                        }
                        className="text-[var(--text-primary)]"
                      >
                        <Lock className="h-4 w-4 shrink-0 text-[var(--text-primary)]" aria-hidden="true" />
                        Quyền riêng (chưa có quyền)
                      </DropdownMenuItem>
                    ) : null}
                    <DropdownMenuItem
                      disabled={biChanBoiRoot}
                      onSelect={() => {
                        setResetCheDo(CHE_DO_MAT_KHAU_KHOI_TAO.MAC_DINH);
                        setResetMatKhau('');
                        setHienMkReset(false);
                        setResetBuocDoiMk(true);
                        setResetThuHoiPhien(true);
                        setTaiKhoanDatLaiMk(u);
                      }}
                    >
                      <KeyRound className="h-4 w-4 shrink-0 text-[var(--text-primary)]" aria-hidden="true" />
                      Đặt lại mật khẩu
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      disabled={u.soPhienHoatDong === 0 || biChanBoiRoot}
                      onSelect={() => setTaiKhoanCanThuHoiPhien(u)}
                    >
                      <LogOut className="h-4 w-4 shrink-0 text-[var(--text-primary)]" aria-hidden="true" />
                      Thu hồi phiên ({dinhDangSo(u.soPhienHoatDong)})
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      disabled={(laChinhMinh && !u.daKhoa) || biChanBoiRoot}
                      onSelect={() => setTaiKhoanCanDoiTrangThai(u)}
                      className={
                        u.daKhoa
                          ? 'text-[var(--text-primary)] focus:text-[var(--text-primary)]'
                          : 'text-[var(--error)] focus:bg-[var(--error-soft)] focus:text-[var(--error)]'
                      }
                    >
                      {u.daKhoa ? (
                        <>
                          <Unlock className="h-4 w-4 shrink-0 text-[var(--text-primary)]" aria-hidden="true" />
                          Mở khóa tài khoản
                        </>
                      ) : (
                        <>
                          <Lock className="h-4 w-4 shrink-0 text-[var(--error)]" aria-hidden="true" />
                          {laChinhMinh ? 'Không thể tự khóa tài khoản' : 'Khóa tài khoản'}
                        </>
                      )}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </article>
            );
          })}
          </div>
          <DataTablePagination
            trang={usersQuery.data?.trang ?? trang}
            tongTrang={usersQuery.data?.tongTrang ?? 1}
            onChuyenTrang={setTrang}
            kichThuocTrang={kichThuocTrang}
            onDoiKichThuocTrang={(size) => {
              setKichThuocTrang(size);
              setTrang(1);
            }}
            flush
          />
        </div>
      )}

      {/* Dialog 1: Tạo tài khoản mới kèm chọn chế độ Mật khẩu mặc định */}
      <Dialog
        open={moTao}
        onOpenChange={(open) => {
          if (!taoMutation.isPending) setMoTao(open);
        }}
      >
        <DialogContent className="relative flex max-w-[var(--popup-w-form-md)] flex-col overflow-hidden p-0">
          <DialogScrollEdge viTri="top" />
          <DialogHeader className="pointer-events-none absolute inset-x-0 top-0 z-20 mb-0 px-4 pb-2 pt-3.5 pr-12 sm:px-4 sm:pt-3.5 sm:pr-12">
            <DialogTitle>Tạo tài khoản mới</DialogTitle>
            <DialogDescription className="sr-only">
              Tạo tài khoản, mật khẩu khởi tạo, vai trò và phạm vi dữ liệu.
            </DialogDescription>
          </DialogHeader>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (taoMutation.isPending) return;
              if (vaiTroIds.length === 0) {
                setLoiVaiTroTao('Vui lòng chọn ít nhất 1 vai trò.');
                vaiTroTaoSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                return;
              }
              if (!phamViTaoHopLe) {
                setLoiPhamViTao(
                  phamViTaoHieuLuc === PHAM_VI_DU_LIEU.THEO_CO_SO
                    ? 'Vui lòng chọn ít nhất 1 cơ sở cho phạm vi này.'
                    : 'Vui lòng chọn ít nhất 1 khoa phòng cho phạm vi này.',
                );
                phamViTaoSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                return;
              }
              setLoiVaiTroTao(undefined);
              setLoiPhamViTao(undefined);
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
                      placeholder="Viết liền không dấu"
                      className="font-mono placeholder:font-sans"
                    />
                  </FormField>
                  <FormField nhan="Họ và tên" htmlFor="nd-hoten" batBuoc>
                    <Input
                      id="nd-hoten"
                      required
                      maxLength={120}
                      value={hoTen}
                      onChange={(e) => setHoTen(e.target.value)}
                      placeholder="Ghi đầy đủ có dấu"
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
                      placeholder="Vị trí công tác"
                    />
                  </FormField>
                </div>
              </FormSection>

              <FormSection tieuDe="Mật khẩu khởi tạo và bảo mật">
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
                          label: 'Mật khẩu mặc định',
                        },
                        {
                          value: CHE_DO_MAT_KHAU_KHOI_TAO.NGAU_NHIEN,
                          label: 'Tạo ngẫu nhiên',
                        },
                        {
                          value: CHE_DO_MAT_KHAU_KHOI_TAO.TUY_CHON,
                          label: 'Tự nhập',
                        },
                      ]}
                    />
                  </FormField>

                  {cheDoMatKhau === CHE_DO_MAT_KHAU_KHOI_TAO.TUY_CHON ? (
                    <FormField nhan="Mật khẩu khởi tạo" htmlFor="nd-mk" batBuoc>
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
                              ? 'Tối thiểu 6 ký tự'
                              : 'Tối thiểu 12 ký tự'
                          }
                          className="pr-10 font-mono placeholder:font-sans"
                        />
                        <button
                          type="button"
                          onClick={() => setHienMkTao((v) => !v)}
                          aria-label={hienMkTao ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                          className="absolute right-0.5 sm:right-1 top-1/2 -translate-y-1/2 inline-flex h-11 w-11 sm:h-8 sm:w-8 items-center justify-center rounded-[var(--radius-4)] text-[var(--text-primary)] transition-[background-color,color,scale] duration-[var(--duration-fast)] ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)] cursor-pointer"
                        >
                          {hienMkTao ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    </FormField>
                  ) : null}
                </div>

                <label className="mt-2 flex items-center gap-2 text-[length:var(--text-caption)] text-[var(--text-primary)] cursor-pointer">
                  <Checkbox
                    checked={buocDoiMatKhau}
                    onCheckedChange={(v) => setBuocDoiMatKhau(Boolean(v))}
                  />
                  <span>
                    Bắt buộc đổi mật khẩu ở lần đăng nhập đầu tiên
                  </span>
                </label>
              </FormSection>

              <div ref={vaiTroTaoSectionRef}>
                <FormSection tieuDe="Vai trò" batBuoc>
                  {refQuery.isLoading && roles.length === 0 ? (
                    <NguoiDungRefCheckboxSkeleton
                      count={4}
                      columns={2}
                      ariaLabel="Đang tải danh sách vai trò"
                    />
                  ) : (
                    <div className="-mx-2 grid grid-cols-1 gap-0.5 sm:grid-cols-2">
                      {roles.map((r) => {
                        const khoaVaiTroRoot = laMaVaiTroRoot(r.maVaiTro) && !toiLaRoot;
                        const tenVaiTro = chuanHoaTenVaiTro(r.tenVaiTro, r.maVaiTro);
                        return (
                          <label
                            key={r.id}
                            title={
                              khoaVaiTroRoot
                                ? 'Chỉ Quản trị hệ thống mới được gán vai trò này.'
                                : tenVaiTro
                            }
                            className={`flex min-h-9 items-center gap-2.5 rounded-[var(--radius-6)] px-2 py-1.5 text-[length:var(--text-label)] text-[var(--text-primary)] transition-colors ${
                              khoaVaiTroRoot
                                ? 'opacity-50 cursor-not-allowed'
                                : 'cursor-pointer [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)]'
                            }`}
                          >
                            <Checkbox
                              disabled={khoaVaiTroRoot}
                              checked={vaiTroIds.includes(r.id)}
                              onCheckedChange={(v) => {
                                if (loiVaiTroTao) setLoiVaiTroTao(undefined);
                                if (v && laMaVaiTroRoot(r.maVaiTro) && loiPhamViTao) {
                                  setLoiPhamViTao(undefined);
                                }
                                setVaiTroIds((prev) =>
                                  v ? [...prev, r.id] : prev.filter((id) => id !== r.id),
                                );
                              }}
                            />
                            <span className="min-w-0 truncate">{tenVaiTro}</span>
                          </label>
                        );
                      })}
                    </div>
                  )}
                  <InlineFieldError loi={loiVaiTroTao} />
                </FormSection>
              </div>

              <div ref={phamViTaoSectionRef}>
                <FormSection data-disclosure-card="true" tieuDe="Phạm vi dữ liệu">
                  <div>
                    <MacSelect
                      ariaLabel="Chọn phạm vi dữ liệu"
                      value={phamViTaoHieuLuc}
                      onChange={(val) => {
                        setPhamViDuLieu(val);
                        if (loiPhamViTao) setLoiPhamViTao(undefined);
                      }}
                      disabled={dangChonRootTao}
                      searchable={false}
                      className="w-full"
                      options={[
                        { value: PHAM_VI_DU_LIEU.TOAN_BENH_VIEN, label: 'Toàn bệnh viện' },
                        { value: PHAM_VI_DU_LIEU.THEO_KHOA_PHONG, label: 'Theo khoa phòng' },
                        { value: PHAM_VI_DU_LIEU.THEO_CO_SO, label: 'Theo cơ sở' },
                      ]}
                    />

                    <MacFluidDisclosure open={dangChonRootTao} contentClassName="pt-1.5" clipRadius="6px">
                      <p className="text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-75">
                        Vai trò Quản trị hệ thống luôn có phạm vi Toàn bệnh viện.
                      </p>
                    </MacFluidDisclosure>

                    <MacFluidSwap
                      activeKey={phamViTaoHieuLuc}
                      clipRadius="var(--radius-field)"
                      renderView={(phamViKey) => {
                        if (phamViKey === PHAM_VI_DU_LIEU.THEO_KHOA_PHONG) {
                          return (
                            <div className="flex flex-col gap-2 pt-2.5">
                              <Input
                                placeholder="Tìm khoa phòng..."
                                value={locKhoaTao}
                                onChange={(e) => setLocKhoaTao(e.target.value)}
                              />
                              <div className="mac-scroll-clean relative max-h-44 overflow-y-auto overflow-x-hidden overscroll-contain rounded-[var(--radius-6)] [contain:layout_paint] pr-1">
                                {refQuery.isLoading && depts.length === 0 ? (
                                  <NguoiDungRefCheckboxSkeleton
                                    count={6}
                                    columns={2}
                                    ariaLabel="Đang tải danh sách khoa phòng"
                                  />
                                ) : (
                                  <div className="grid grid-cols-1 gap-0.5 sm:grid-cols-2">
                                    {khoaLocTao.map((kp) => (
                                      <label
                                        key={kp.id}
                                        className="relative flex min-h-9 items-center gap-2.5 rounded-[var(--radius-6)] px-2 py-1.5 text-[length:var(--text-label)] text-[var(--text-primary)] cursor-pointer transition-colors [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)]"
                                      >
                                        <Checkbox
                                          checked={khoaPhongIds.includes(kp.id)}
                                          onCheckedChange={(v) => {
                                            if (loiPhamViTao) setLoiPhamViTao(undefined);
                                            setKhoaPhongIds((prev) =>
                                              v
                                                ? [...prev, kp.id]
                                                : prev.filter((id) => id !== kp.id),
                                            );
                                          }}
                                        />
                                        <span className="min-w-0 truncate" title={kp.tenKhoaPhong}>
                                          {kp.tenKhoaPhong}
                                        </span>
                                      </label>
                                    ))}
                                  </div>
                                )}
                              </div>
                              {khoaPhongIds.length === 0 && !loiPhamViTao ? (
                                <p className="shrink-0 text-[length:var(--text-caption)] text-[var(--warning)]">
                                  Cần chọn ít nhất 1 khoa phòng cho phạm vi này.
                                </p>
                              ) : null}
                            </div>
                          );
                        }
                        if (phamViKey === PHAM_VI_DU_LIEU.THEO_CO_SO) {
                          return (
                            <div className="pt-2.5">
                              {refQuery.isLoading && coSoList.length === 0 ? (
                                <NguoiDungRefCheckboxSkeleton
                                  count={2}
                                  columns={1}
                                  ariaLabel="Đang tải danh sách cơ sở"
                                />
                              ) : (
                                <div className="-mx-2 space-y-0.5">
                                  {coSoList.map((cs) => (
                                    <label
                                      key={cs.id}
                                      className="flex min-h-9 items-center gap-2.5 rounded-[var(--radius-6)] px-2 py-1.5 text-[length:var(--text-label)] text-[var(--text-primary)] cursor-pointer transition-colors [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)]"
                                    >
                                      <Checkbox
                                        checked={coSoIds.includes(cs.id)}
                                        onCheckedChange={(v) => {
                                          if (loiPhamViTao) setLoiPhamViTao(undefined);
                                          setCoSoIds((prev) =>
                                            v
                                              ? [...prev, cs.id]
                                              : prev.filter((id) => id !== cs.id),
                                          );
                                        }}
                                      />
                                      <span className="min-w-0 [overflow-wrap:anywhere]">
                                        {cs.tenCoSo}
                                      </span>
                                    </label>
                                  ))}
                                  {coSoIds.length === 0 && !loiPhamViTao ? (
                                    <p className="px-2 text-[length:var(--text-caption)] text-[var(--warning)]">
                                      Cần chọn ít nhất 1 cơ sở cho phạm vi này.
                                    </p>
                                  ) : null}
                                </div>
                              )}
                            </div>
                          );
                        }
                        return null;
                      }}
                    />

                    <InlineFieldError loi={loiPhamViTao} />
                  </div>
                </FormSection>
              </div>
            </div>

            <DialogScrollEdge viTri="bottom" />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 px-3.5 pb-3.5 pt-4 sm:px-4">
              <FormActions className="pointer-events-auto gap-2 pt-0">
                <Button
                  type="button"
                  variant="control"
                  disabled={taoMutation.isPending}
                  onClick={() => setMoTao(false)}
                  className="min-w-[80px] font-medium"
                >
                  Hủy
                </Button>
                <Button
                  type="submit"
                  dangTai={taoMutation.isPending}
                  className="min-w-[116px]">
                  Tạo tài khoản
                </Button>
              </FormActions>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Dialog 2: Chỉnh sửa thông tin, vai trò & phạm vi dữ liệu */}
      <ChinhSuaTaiKhoanDialog
        taiKhoan={taiKhoanDangSuaMo}
        roles={roles}
        depts={depts}
        coSoList={coSoList}
        dangTaiThamChieu={refQuery.isLoading}
        toiLaRoot={toiLaRoot}
        onDong={() => {
          setTaiKhoanDangSua(null);
          setDaDongDeepLink(true);
        }}
      />

      {/* Dialog 3: Đặt lại mật khẩu mặc định / tạm */}
      <Dialog
        open={Boolean(taiKhoanDatLaiMk)}
        onOpenChange={(o) => !o && !datLaiMkMutation.isPending && setTaiKhoanDatLaiMk(null)}
      >
        <DialogContent
          khongTruotPhai
          cheDoMobile="center"
          data-disclosure-card="true"
          data-disclosure-centered="true"
          className="max-w-[var(--popup-w-form-sm)] p-5 sm:p-7"
        >
          <DialogHeader className="mb-5 grid grid-cols-[48px_minmax(0,1fr)] items-center gap-x-3 gap-y-2.5 pr-0 sm:mb-6 sm:grid-cols-[56px_minmax(0,1fr)] sm:gap-x-3.5 sm:gap-y-0.5">
            <AppDialogIcon
              icon="dat-lai-mat-khau"
              className="!h-12 !w-12 rounded-[var(--radius-item)] sm:row-span-2 sm:!h-14 sm:!w-14 sm:rounded-[var(--radius-8)]"
            />
            <DialogTitle className="pr-9 text-[length:var(--text-otp)] leading-[1.28] tracking-[-0.02em] sm:pr-10 sm:text-[length:var(--popup-title-size)]">
              Đặt lại mật khẩu
            </DialogTitle>
            <DialogDescription className="col-span-2 text-[length:var(--text-body)] font-normal leading-[1.45] opacity-80 sm:col-span-1 sm:col-start-2">
              Áp dụng cho{' '}
              <strong className="font-semibold text-[var(--primary)]">
                {chuanHoaTenNguoiDung(taiKhoanDatLaiMkHienThi?.hoTen) ||
                  taiKhoanDatLaiMkHienThi?.tenDangNhap}
              </strong>
              {taiKhoanDatLaiMkHienThi?.tenDangNhap ? (
                <span className="ml-1 font-mono text-[length:var(--text-label)] opacity-75">
                  (@{taiKhoanDatLaiMkHienThi.tenDangNhap})
                </span>
              ) : null}
            </DialogDescription>
          </DialogHeader>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (datLaiMkMutation.isPending) return;
              datLaiMkMutation.mutate();
            }}
            className="space-y-4"
          >
            <FormField nhan="Chế độ mật khẩu">
              <MacSelect
                ariaLabel="Chọn chế độ đặt lại mật khẩu"
                value={resetCheDo}
                onChange={setResetCheDo}
                searchable={false}
                className="w-full"
                options={[
                  {
                    value: CHE_DO_MAT_KHAU_KHOI_TAO.MAC_DINH,
                    label: 'Mật khẩu mặc định',
                  },
                  {
                    value: CHE_DO_MAT_KHAU_KHOI_TAO.NGAU_NHIEN,
                    label: 'Tạo ngẫu nhiên',
                  },
                  {
                    value: CHE_DO_MAT_KHAU_KHOI_TAO.TUY_CHON,
                    label: 'Tự nhập',
                  },
                ]}
              />
            </FormField>

            <MacFluidDisclosure
              open={resetCheDo === CHE_DO_MAT_KHAU_KHOI_TAO.TUY_CHON}
              contentClassName="pb-4"
              clipRadius="var(--radius-field)"
            >
              <FormField nhan="Mật khẩu mới" htmlFor="reset-mk-input" batBuoc>
                <div className="relative">
                  <Input
                    id="reset-mk-input"
                    required={resetCheDo === CHE_DO_MAT_KHAU_KHOI_TAO.TUY_CHON}
                    disabled={resetCheDo !== CHE_DO_MAT_KHAU_KHOI_TAO.TUY_CHON}
                    maxLength={128}
                    type={hienMkReset ? 'text' : 'password'}
                    value={resetMatKhau}
                    onChange={(e) => setResetMatKhau(e.target.value)}
                    placeholder={
                      resetBuocDoiMk
                        ? 'Tối thiểu 6 ký tự'
                        : 'Tối thiểu 12 ký tự'
                    }
                    className="pr-11 font-mono placeholder:font-sans"
                  />
                  <button
                    type="button"
                    onClick={() => setHienMkReset((v) => !v)}
                    aria-label={hienMkReset ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 inline-flex h-10 w-10 sm:h-9 sm:w-9 items-center justify-center rounded-full text-[var(--text-primary)] transition-[background-color,color,scale] duration-[var(--duration-fast)] ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
                  >
                    {hienMkReset ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </FormField>
            </MacFluidDisclosure>

            <div className="space-y-3 pt-1">
              <label className="grid min-h-11 cursor-pointer select-none grid-cols-[18px_minmax(0,1fr)] items-start gap-x-3 px-0.5 py-0.5">
                <Checkbox
                  checked={resetBuocDoiMk}
                  onCheckedChange={(v) => setResetBuocDoiMk(Boolean(v))}
                  className="mt-0.5 h-[18px] w-[18px]"
                />
                <span className="min-w-0 text-[length:var(--text-body)] font-medium leading-[1.45] text-[var(--text-primary)] text-pretty">
                  Bắt buộc đổi mật khẩu ở lần đăng nhập tiếp theo
                </span>
              </label>
              <label className="grid min-h-11 cursor-pointer select-none grid-cols-[18px_minmax(0,1fr)] items-start gap-x-3 px-0.5 py-0.5">
                <Checkbox
                  checked={resetThuHoiPhien}
                  onCheckedChange={(v) => setResetThuHoiPhien(Boolean(v))}
                  className="mt-0.5 h-[18px] w-[18px]"
                />
                <span className="min-w-0 text-[length:var(--text-body)] font-medium leading-[1.45] text-[var(--text-primary)] text-pretty">
                  Thu hồi toàn bộ phiên đăng nhập đang hoạt động trên các thiết bị
                </span>
              </label>
            </div>

            <div className="grid grid-cols-[minmax(0,112fr)_minmax(0,216fr)] gap-3 pt-2 sm:grid-cols-[minmax(0,148fr)_minmax(0,264fr)] sm:pt-3">
              <AppDialogButton
                tone="cancel"
                disabled={datLaiMkMutation.isPending}
                onClick={() => setTaiKhoanDatLaiMk(null)}
                className="!px-4 sm:!px-6"
              >
                Hủy
              </AppDialogButton>
              <AppDialogButton
                type="submit"
                tone="primary"
                loading={datLaiMkMutation.isPending}
                className="!px-4 sm:!px-6"
              >
                Đặt lại mật khẩu
              </AppDialogButton>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Dialog 4: Cấp thêm / Thu hồi quyền riêng cho từng tài khoản */}
      <QuyenRiengTaiKhoanDialog
        taiKhoan={taiKhoanQuyenRiengMo}
        tatCaQuyen={tatCaQuyen}
        dangTaiQuyen={refQuery.isLoading}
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
        loaiPhieu={phieuBanGiao?.loaiPhieu}
        onDong={() => setPhieuBanGiao(null)}
      />

      {/* Xác nhận khóa / mở khóa */}
      <ConfirmDestructiveDialog
        open={Boolean(taiKhoanCanDoiTrangThai)}
        onOpenChange={(open) => !open && setTaiKhoanCanDoiTrangThai(null)}
        bieuTuong={taiKhoanCanDoiTrangThai?.daKhoa ? 'mo-khoa' : 'khoa-tai-khoan'}
        tieuDe={
          taiKhoanCanDoiTrangThai?.daKhoa
            ? `Mở khóa "${chuanHoaTenNguoiDung(taiKhoanCanDoiTrangThai.hoTen)}"?`
            : `Khóa "${chuanHoaTenNguoiDung(taiKhoanCanDoiTrangThai?.hoTen)}"?`
        }
        moTa={
          taiKhoanCanDoiTrangThai?.daKhoa
            ? `Tài khoản ${taiKhoanCanDoiTrangThai.tenDangNhap} sẽ đăng nhập lại được.`
            : `Tài khoản ${taiKhoanCanDoiTrangThai?.tenDangNhap ?? ''} sẽ bị chặn và đăng xuất ngay.`
        }
        nhanXacNhan={taiKhoanCanDoiTrangThai?.daKhoa ? 'Mở khóa' : 'Khóa tài khoản'}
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
        bieuTuong="logout"
        tieuDe={`Đăng xuất các phiên của "${chuanHoaTenNguoiDung(taiKhoanCanThuHoiPhien?.hoTen)}"?`}
        moTa={`Tài khoản @${taiKhoanCanThuHoiPhien?.tenDangNhap ?? ''} sẽ đăng xuất khỏi ${dinhDangSo(taiKhoanCanThuHoiPhien?.soPhienHoatDong ?? 0)} thiết bị ngay.`}
        nhanXacNhan="Đăng xuất phiên"
        bienThe="primary"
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
      tenChucNang="Quản lý tài khoản"
      fallback={<NguoiDungPageSkeleton />}
    >
      <Suspense fallback={<NguoiDungPageSkeleton />}>
        <QuanTriNguoiDungRouterHost />
      </Suspense>
    </BaoVeTrang>
  );
}

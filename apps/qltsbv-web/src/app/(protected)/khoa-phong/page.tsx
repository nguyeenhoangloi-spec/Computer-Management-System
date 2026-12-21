'use client';

import { MA_QUYEN, type KhoaPhongNode } from '@qltsbv/types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Hospital, Lock, Plus, Trash2 } from '@/components/icons/qltsbv-icons';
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
import {
  SoDoCayBenhVien,
  type TrangThaiChuyenKhoaSoDo,
} from '@/components/so-do/so-do-cay-benh-vien';
import { ConfirmDestructiveDialog } from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import {
  DataTable,
  DataTableBody,
  DataTableCard,
  DataTableHead,
  DataTablePagination,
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
import { PageHeader } from '@/components/ui/page-header';
import {
  MacSegmentedControl,
  MacTabStage,
} from '@/components/ui/segmented-control';
import { TableActionIconButton } from '@/components/ui/table-action-button';
import { useDongBoUrlLacQuan } from '@/hooks/use-dong-bo-url-lac-quan';
import { useNguoiDungHienTai } from '@/hooks/use-nguoi-dung-hien-tai';
import { goiApi } from '@/lib/api-client';
import { boGhiChuNgoac, dinhDangSo } from '@/lib/format';
import { coOverlayDangMo, dangNhapLieu, laPhimTatBiChan } from '@/lib/keyboard-shortcuts';
import { dayUrlAnToan, taoUrlTuQuery } from '@/lib/lich-su-dieu-huong';
import { TEN_TRANG } from '@/lib/thuat-ngu';
import { cn } from '@/lib/utils';

type CheDoXemKhoaPhong = 'mo-hinh-3d' | 'cay' | 'bang';

const THU_TU_CHE_DO_KHOA_PHONG: readonly CheDoXemKhoaPhong[] = ['mo-hinh-3d', 'cay', 'bang'];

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
  const khoaCayParam = searchParams.get('khoaCay');
  const coQuyenXemMay = coQuyen(MA_QUYEN.MAY_TINH_XEM);

  const cheDoYeuCau: CheDoXemKhoaPhong =
    cheDoParam === 'mo-hinh-3d' || cheDoParam === 'bang' || cheDoParam === 'cay'
      ? cheDoParam
      : coQuyenXemMay
        ? 'mo-hinh-3d'
        : 'bang';
  const cheDoTuUrl: CheDoXemKhoaPhong =
    !coQuyenXemMay && cheDoYeuCau !== 'bang' ? 'bang' : cheDoYeuCau;

  const [cheDoLocal, setCheDoLocal] = useDongBoUrlLacQuan<CheDoXemKhoaPhong>(cheDoTuUrl);
  const cheDo: CheDoXemKhoaPhong = !coQuyenXemMay && cheDoLocal !== 'bang' ? 'bang' : cheDoLocal;

  const [daMoCay, setDaMoCay] = useState(cheDo === 'cay');
  if (cheDo === 'cay' && !daMoCay) setDaMoCay(true);

  const [stage1Host, setStage1Host] = useState<HTMLElement | null>(null);
  const [stage2Host, setStage2Host] = useState<HTMLElement | null>(null);
  const [trangThaiKhoa, setTrangThaiKhoa] = useState<TrangThaiChuyenKhoaSoDo>({
    dangXemKhoa: Boolean(khoaCayParam),
    cheDoChuyen: 'none',
    scrollOffset: 0,
  });
  const [prevKhoaCayParam, setPrevKhoaCayParam] = useState(khoaCayParam);
  if (!daMoCay && prevKhoaCayParam !== khoaCayParam) {
    setPrevKhoaCayParam(khoaCayParam);
    const nextDangXem = Boolean(khoaCayParam);
    if (trangThaiKhoa.dangXemKhoa !== nextDangXem) {
      setTrangThaiKhoa((prev) => ({
        ...prev,
        dangXemKhoa: nextDangXem,
        cheDoChuyen: nextDangXem ? 'entering' : 'returning',
      }));
    }
  }
  const capNhatTrangThaiKhoa = useCallback((next: TrangThaiChuyenKhoaSoDo) => {
    setTrangThaiKhoa((prev) =>
      prev.dangXemKhoa === next.dangXemKhoa &&
      prev.cheDoChuyen === next.cheDoChuyen &&
      prev.scrollOffset === next.scrollOffset
        ? prev
        : next,
    );
  }, []);
  const dangXemChiTietKhoa = cheDo === 'cay' && trangThaiKhoa.dangXemKhoa;
  const dangVaoChiTietKhoa = dangXemChiTietKhoa && trangThaiKhoa.cheDoChuyen === 'entering';
  const dangQuayLaiTuKhoa =
    cheDo === 'cay' && !dangXemChiTietKhoa && trangThaiKhoa.cheDoChuyen === 'returning';

  const chuyenCheDo = useCallback(
    (next: CheDoXemKhoaPhong) => {
      if (next !== 'bang' && !coQuyenXemMay) {
        if (laCheDoHienKhoa) {
          baoCaoThieuQuyen(
            MA_QUYEN.MAY_TINH_XEM,
            next === 'mo-hinh-3d'
              ? 'Xem mô hình 3D theo khoa phòng'
              : 'Xem sơ đồ tầng theo khoa phòng',
          );
        }
        return;
      }
      if (next === cheDo && !searchParams.toString()) return;
      setCheDoLocal(next);
      if (next === 'mo-hinh-3d' && typeof window !== 'undefined') {
        const khungCuon = document.getElementById('khung-noi-dung-chinh');
        if (khungCuon && khungCuon.scrollTop > 0) {
          khungCuon.scrollTop = 0;
        } else if (window.scrollY > 0) {
          window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
        }
      }
      const p = new URLSearchParams();
      if (next !== 'mo-hinh-3d') {
        p.set('cheDo', next);
      }
      dayUrlAnToan(router, taoUrlTuQuery(pathname, p));
    },
    [baoCaoThieuQuyen, cheDo, coQuyenXemMay, laCheDoHienKhoa, pathname, router, searchParams, setCheDoLocal],
  );

  const [moThem, setMoThem] = useState(false);
  const [maKhoaPhong, setMaKhoaPhong] = useState('');
  const [tenKhoaPhong, setTenKhoaPhong] = useState('');
  const [truongKhoa, setTruongKhoa] = useState('');
  const [khoaCanXoa, setKhoaCanXoa] = useState<KhoaPhongNode | null>(null);
  const [trangBang, setTrangBang] = useState(1);
  const [kichThuocTrang, setKichThuocTrang] = useState(25);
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
    mutationFn: async () => {
      const tenLuu = tenKhoaPhong.trim();
      await goiApi('/khoa-phong', {
        method: 'POST',
        body: JSON.stringify({
          maKhoaPhong,
          tenKhoaPhong: tenLuu,
          truongKhoa: truongKhoa || null,
        }),
      });
      return tenLuu;
    },
    onSuccess: (tenLuu) => {
      toast.success(`Đã thêm khoa phòng "${tenLuu}".`);
      setMoThem(false);
      setMaKhoaPhong('');
      setTenKhoaPhong('');
      setTruongKhoa('');
      void queryClient.invalidateQueries({ queryKey: ['khoa-phong'] });
    },
    onError: (err) =>
      toast.error(
        err instanceof Error ? err.message : 'Chưa thể thêm khoa phòng. Vui lòng thử lại.',
      ),
  });

  const xoaMutation = useMutation({
    mutationFn: async (kp: { id: string; tenKhoaPhong: string }) => {
      await goiApi(`/khoa-phong/${kp.id}`, { method: 'DELETE' });
      return kp.tenKhoaPhong;
    },
    onSuccess: (tenDaXoa) => {
      toast.success(`Đã xóa khoa phòng "${boGhiChuNgoac(tenDaXoa)}".`);
      setKhoaCanXoa(null);
      void queryClient.invalidateQueries({ queryKey: ['khoa-phong'] });
    },
    onError: (err) => {
      toast.error(
        err instanceof Error ? err.message : 'Không thể xóa khoa phòng. Vui lòng thử lại.',
      );
      setKhoaCanXoa(null);
    },
  });

  return (
    <div
      className={cn(
        'mac-page-push-stage relative min-w-0',
        (dangVaoChiTietKhoa || dangQuayLaiTuKhoa) && 'overflow-x-clip',
      )}
    >
      <div
        ref={setStage1Host}
        data-sodo-stage1="true"
        hidden={dangXemChiTietKhoa && !dangVaoChiTietKhoa}
        aria-hidden={dangXemChiTietKhoa || undefined}
        inert={dangXemChiTietKhoa || undefined}
        style={
          dangVaoChiTietKhoa && trangThaiKhoa.scrollOffset > 0
            ? { top: -trangThaiKhoa.scrollOffset }
            : undefined
        }
        className={cn(
          cheDo === 'bang'
            ? 'flex flex-col gap-4 lg:h-[calc(100dvh-84px)] lg:min-h-[480px]'
            : 'space-y-4',
          dangVaoChiTietKhoa
            ? 'pointer-events-none absolute inset-x-0 top-0 z-0 select-none'
            : 'relative z-0',
        )}
      >
      <PageHeader
        title={TEN_TRANG.KHOA_PHONG}
        className="gap-3"
        actionsClassName="w-auto max-w-full"
        actions={
          <>
            <MacSegmentedControl
              vaiTro="tablist"
              cuonNgang
              nhanAria="Chế độ xem khoa phòng"
              giaTri={cheDo}
              onChange={chuyenCheDo}
              danhSach={[
                ...(coQuyenXemMay || laCheDoHienKhoa
                  ? [
                      {
                        giaTri: 'mo-hinh-3d' as CheDoXemKhoaPhong,
                        nhan: coQuyenXemMay ? 'Mô hình 3D' : 'Mô hình 3D (khóa)',
                      },
                      {
                        giaTri: 'cay' as CheDoXemKhoaPhong,
                        nhan: coQuyenXemMay ? 'Sơ đồ tầng' : 'Sơ đồ tầng (khóa)',
                      },
                    ]
                  : []),
                {
                  giaTri: 'bang',
                  nhan: 'Danh sách',
                },
              ]}
            />

            <ChucNangTheoQuyen
              quyen={MA_QUYEN.KHOA_PHONG_QUAN_LY}
              tenChucNang="Thêm khoa phòng mới"
              nhanKhiKhoa="Thêm khoa phòng"
              classNameNutKhoa="rounded-full"
            >
              <Button type="button" size="sm" onClick={() => setMoThem(true)} className="rounded-full">
                <Plus className="h-3.5 w-3.5" /> Thêm khoa phòng
              </Button>
            </ChucNangTheoQuyen>
          </>
        }
      />

      <MacTabStage<CheDoXemKhoaPhong>
        activeKey={cheDo}
        order={THU_TU_CHE_DO_KHOA_PHONG}
        keepAliveKeys={['mo-hinh-3d', 'cay']}
        className={cn(cheDo === 'bang' && 'flex min-h-0 flex-1 flex-col')}
        panelClassName={(k) => (k === 'bang' ? 'flex min-h-0 flex-1 flex-col' : undefined)}
        renderPanel={(panelCheDo) => {
          if (panelCheDo === 'mo-hinh-3d') {
            return (
              <MoHinhToaNha3D
                dangHienThi={cheDo === 'mo-hinh-3d'}
                khoaMacDinhId={khoaParam}
                phongMacDinhId={phongParam}
                mayMacDinhId={mayParam}
              />
            );
          }
          if (panelCheDo === 'cay') {
            return (
              <SoDoCayBenhVien
                dangHienThi={cheDo === 'cay'}
                stage1El={stage1Host}
                stage2Host={stage2Host}
                onTrangThaiChuyenKhoaChange={capNhatTrangThaiKhoa}
                boHieuUngVaoBanDau
                anNutThemKhoa
              />
            );
          }
          return (
            <>
              {bangQuery.isLoading ? (
            <>
              <DataTableCard className="hidden min-h-0 md:flex md:flex-1 md:flex-col">
                <div className="space-y-2 px-4 py-3 lg:px-6">
                  <Skeleton className="h-9 w-full rounded-[var(--radius-6)]" />
                  {Array.from({ length: 8 }).map((_, idx) => (
                    <Skeleton key={idx} className="h-11 w-full rounded-[var(--radius-6)]" />
                  ))}
                </div>
              </DataTableCard>
              <div className="space-y-2.5 md:hidden">
                {Array.from({ length: 4 }).map((_, idx) => (
                  <div key={idx} className="mac-card space-y-2 p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <Skeleton className="h-4 w-20" />
                      <Skeleton className="h-4 w-16" />
                    </div>
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-3.5 w-1/2" />
                  </div>
                ))}
              </div>
            </>
          ) : bangQuery.isError ? (
            <ErrorState
              tieuDe="Chưa tải được danh sách khoa phòng"
              thongDiep={
                bangQuery.error instanceof Error
                  ? bangQuery.error.message
                  : 'Hệ thống tạm thời chưa phản hồi.\nNhấn "Thử lại" để tải lại danh sách.'
              }
              onThuLai={() => void bangQuery.refetch()}
            />
          ) : (bangQuery.data ?? []).length === 0 ? (
            <EmptyState
              bieuTuong={Hospital}
              tieuDe="Chưa có khoa phòng"
              moTa="Thêm khoa phòng đầu tiên để bắt đầu quản lý tài sản."
              hanhDong={
                <ChucNangTheoQuyen
                  quyen={MA_QUYEN.KHOA_PHONG_QUAN_LY}
                  tenChucNang="Thêm khoa phòng mới"
                  nhanKhiKhoa="Thêm khoa phòng"
                  classNameNutKhoa="rounded-full"
                >
                  <Button type="button" variant="outline" size="sm" onClick={() => setMoThem(true)} className="rounded-full">
                    <Plus className="h-3.5 w-3.5" /> Thêm khoa phòng
                  </Button>
                </ChucNangTheoQuyen>
              }
            />
          ) : (() => {
            const tatCaKhoa = bangQuery.data ?? [];
            const tongTrang = Math.max(1, Math.ceil(tatCaKhoa.length / kichThuocTrang));
            const trangHienTai = Math.min(trangBang, tongTrang);
            const dsTrang = tatCaKhoa.slice(
              (trangHienTai - 1) * kichThuocTrang,
              trangHienTai * kichThuocTrang,
            );
            return (
            <>
            <DataTableCard className="hidden min-h-0 md:flex md:flex-1 md:flex-col">
              <DataTableScroll className="max-h-[calc(100dvh-185px)] min-h-0 flex-1 lg:max-h-none">
                <DataTable>
                  <DataTableHead>
                    <tr>
                      <DataTableTh className="w-[10%] min-w-[116px]">Mã khoa phòng</DataTableTh>
                      <DataTableTh className="w-[23%] min-w-[200px]">Tên khoa phòng</DataTableTh>
                      <DataTableTh className="w-[18%] min-w-[160px]">Tầng / Tòa nhà</DataTableTh>
                      <DataTableTh className="w-[17%] min-w-[150px]">Người phụ trách</DataTableTh>
                      <DataTableTh className="w-[12%] min-w-[144px] text-center">
                        Máy tính / Tổng tài sản
                      </DataTableTh>
                      <DataTableTh className="w-[13%] min-w-[176px] text-center">
                        Đang dùng / Đang sửa / Hư hỏng
                      </DataTableTh>
                      <DataTableTh className="w-[7%] min-w-[84px] text-right">Thao tác</DataTableTh>
                    </tr>
                  </DataTableHead>
                  <DataTableBody>
                    {dsTrang.map((kp) => {
                      const tenToaNhaGon = kp.tenToaNha?.split('—')[0]?.trim() || null;
                      const tenTangChuan = layTenTangChuan(kp.maKhoaPhong, kp.tenTang);
                      const tenKhoaHienThi = boGhiChuNgoac(kp.tenKhoaPhong);
                      return (
                        <DataTableRow key={kp.id}>
                          <DataTableTd className="max-w-[170px] font-mono text-[length:var(--text-caption)] font-medium text-[var(--text-primary)]">
                            <span className="block truncate" title={kp.maKhoaPhong}>
                              {kp.maKhoaPhong}
                            </span>
                          </DataTableTd>
                          <DataTableTd className="max-w-[260px] font-medium">
                            <p className="line-clamp-2 [overflow-wrap:anywhere]" title={tenKhoaHienThi}>
                              {tenKhoaHienThi}
                            </p>
                          </DataTableTd>
                          <DataTableTd className="max-w-[200px] text-[length:var(--text-caption)] text-[var(--text-primary)]">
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
                          <DataTableTd className="max-w-[180px] text-[length:var(--text-caption)] text-[var(--text-primary)]">
                            <p className="line-clamp-2 [overflow-wrap:anywhere]" title={kp.truongKhoa ?? undefined}>
                              {kp.truongKhoa ?? '—'}
                            </p>
                          </DataTableTd>
                          <DataTableTd className="text-center font-mono text-[length:var(--text-caption)] tabular-nums whitespace-nowrap">
                            {dinhDangSo(kp.tongMayTinh)} / {dinhDangSo(kp.tongTaiSan)}
                          </DataTableTd>
                          <DataTableTd className="text-center font-mono text-[length:var(--text-caption)] tabular-nums whitespace-nowrap">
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
              <DataTablePagination
                trang={trangHienTai}
                tongTrang={tongTrang}
                onChuyenTrang={setTrangBang}
                kichThuocTrang={kichThuocTrang}
                onDoiKichThuocTrang={(size) => {
                  setKichThuocTrang(size);
                  setTrangBang(1);
                }}
              />
            </DataTableCard>

            {/* Thẻ gọn trên Mobile (< 768px) — tránh bảng cuộn ngang */}
            <div className="space-y-2.5 md:hidden">
              {dsTrang.map((kp) => {
                const tenTangChuan = layTenTangChuan(kp.maKhoaPhong, kp.tenTang);
                const tenKhoaHienThi = boGhiChuNgoac(kp.tenKhoaPhong);
                return (
                  <article key={kp.id} className="mac-card space-y-1.5 p-3.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5 text-[length:var(--text-caption)]">
                          <span
                            title={kp.maKhoaPhong}
                            className="font-mono font-medium text-[var(--text-primary)]"
                          >
                            {kp.maKhoaPhong}
                          </span>
                          {tenTangChuan ? (
                            <span className="rounded-full bg-[var(--bg-subtle)] px-2 py-0.5 text-[length:var(--text-caption)] text-[var(--text-primary)]">
                              {tenTangChuan}
                            </span>
                          ) : null}
                        </div>
                        <p
                          title={tenKhoaHienThi}
                          className="mt-1 line-clamp-2 text-sm font-medium leading-snug text-[var(--text-primary)] [overflow-wrap:anywhere]"
                        >
                          {tenKhoaHienThi}
                        </p>
                      </div>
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
                    </div>
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[length:var(--text-caption)] tabular-nums text-[var(--text-primary)] opacity-85">
                      <span>{dinhDangSo(kp.tongMayTinh)} máy tính</span>
                      {kp.tongTaiSan > kp.tongMayTinh ? (
                        <>
                          <span aria-hidden="true" className="opacity-40">·</span>
                          <span>{dinhDangSo(kp.tongTaiSan)} tài sản</span>
                        </>
                      ) : null}
                      <span aria-hidden="true" className="opacity-40">·</span>
                      <span>{dinhDangSo(kp.dangSuDung)} đang dùng</span>
                      {kp.dangSuaChua > 0 ? (
                        <>
                          <span aria-hidden="true" className="opacity-40">·</span>
                          <span className="font-medium text-[var(--warning)]">
                            {dinhDangSo(kp.dangSuaChua)} đang sửa
                          </span>
                        </>
                      ) : null}
                      {kp.huHong > 0 ? (
                        <>
                          <span aria-hidden="true" className="opacity-40">·</span>
                          <span className="font-medium text-[var(--error)]">
                            {dinhDangSo(kp.huHong)} hư hỏng
                          </span>
                        </>
                      ) : null}
                    </div>
                  </article>
                );
              })}
              <DataTablePagination
                trang={trangHienTai}
                tongTrang={tongTrang}
                onChuyenTrang={setTrangBang}
                kichThuocTrang={kichThuocTrang}
                onDoiKichThuocTrang={(size) => {
                  setKichThuocTrang(size);
                  setTrangBang(1);
                }}
                flush
              />
            </div>
            </>
            );
          })()}
            </>
          );
        }}
      />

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
              Nhập mã, tên khoa phòng và người phụ trách để thêm khoa phòng mới.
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
                    placeholder="Ví dụ: KNT, PCNTT (viết tắt không dấu)"
                    className="font-mono placeholder:font-sans"
                  />
                </FormField>
                <FormField nhan="Tên khoa phòng" htmlFor="kp-ten" batBuoc>
                  <Input
                    id="kp-ten"
                    required
                    maxLength={160}
                    value={tenKhoaPhong}
                    onChange={(e) => setTenKhoaPhong(e.target.value)}
                    placeholder="Ví dụ: Khoa Nội tổng hợp"
                  />
                </FormField>
                <FormField nhan="Người phụ trách" htmlFor="kp-phutrach">
                  <Input
                    id="kp-phutrach"
                    maxLength={120}
                    value={truongKhoa}
                    onChange={(e) => setTruongKhoa(e.target.value)}
                    placeholder="Họ và tên"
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
                  className="min-w-[80px] font-medium"
                >
                  Hủy
                </Button>
                <Button
                  type="submit"
                  dangTai={taoMutation.isPending}
                  className="min-w-[116px]">
                  Thêm khoa phòng
                </Button>
              </FormActions>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDestructiveDialog
        open={Boolean(khoaCanXoa)}
        onOpenChange={(o) => !o && setKhoaCanXoa(null)}
        tieuDe={`Xóa "${boGhiChuNgoac(khoaCanXoa?.tenKhoaPhong)}"?`}
        moTa={
          khoaCanXoa && khoaCanXoa.tongTaiSan > 0
            ? `Còn ${dinhDangSo(khoaCanXoa.tongTaiSan)} tài sản liên kết. Hãy chuyển hoặc gỡ trước khi xóa.`
            : 'Thao tác này không thể hoàn tác.'
        }
        nhanXacNhan="Xóa"
        dangXuLy={xoaMutation.isPending}
        onConfirm={() => {
          if (khoaCanXoa && !xoaMutation.isPending) {
            xoaMutation.mutate({ id: khoaCanXoa.id, tenKhoaPhong: khoaCanXoa.tenKhoaPhong });
          }
        }}
      />
      </div>

      {/* TẦNG 2: Cổng Portal cho Chi tiết đơn vị — trượt nguyên khối đồng bộ với /tong-quan */}
      <div ref={setStage2Host} className="min-w-0" />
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

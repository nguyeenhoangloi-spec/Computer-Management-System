'use client';

import {
  MA_QUYEN,
  type KhoaPhongNode,
  type MayTinhChiTiet,
  type MayTinhListItem,
  type PaginatedResponse,
} from '@qltsbv/types';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { memo, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';
import {
  ChevronRight,
  ChevronsDownUp,
  Cube3D,
  ChevronsUpDown,
  Filter,
  IconChimNen,
  Monitor,
  Plus,
  Search,
} from '@/components/icons/qltsbv-icons';
import {
  MobileFloatingFab,
  MobileTopPillActions,
  MobileTopPillButton,
  useMobileHeaderSearch,
} from '@/components/layout/mobile-header-slot';
import {
  BaoVeTrang,
  ChucNangTheoQuyen,
  useBaoCaoThieuQuyen,
} from '@/components/phan-quyen/bao-ve-quyen';
import {
  MA_KHOA_AN_TREN_MO_HINH,
  layTenTangChuan,
  layThuTuTangChuan,
} from '@/components/so-do/bo-cuc-khong-gian-3d';
import { Button } from '@/components/ui/button';
import { useFlipAccordion } from '@/components/ui/mac-fluid-disclosure';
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
  useDialogValue,
} from '@/components/ui/dialog';
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/empty-error-state';
import {
  DataTableSkeleton,
  PageSuspenseSkeleton,
  type DataTableSkeletonColumn,
} from '@/components/ui/skeleton-patterns';
import {
  AnimatedErrorBanner,
  FormActions,
  FormField,
  FormSection,
} from '@/components/ui/form-section';
import { Input } from '@/components/ui/input';
import { MacSearchInput } from '@/components/ui/mac-search-input';
import { MacSelect } from '@/components/ui/mac-select';
import { MobileBottomSheet } from '@/components/ui/mobile-bottom-sheet';
import { MyDncIcon } from '@/components/ui/mydnc-icon';
import { PageHeader } from '@/components/ui/page-header';
import {
  MacSegmentedControl,
  MacTabStage,
} from '@/components/ui/segmented-control';
import { ComputerStatusIcon, LocationHospitalIcon } from '@/components/ui/status-badge';
import { TableActionIconButton } from '@/components/ui/table-action-button';
import {
  TableClearFilterButton,
  TableFilterButton,
  TableFilterField,
  TableToolbar,
  type TableFilterChip,
} from '@/components/ui/table-toolbar';
import { useDongBoUrlLacQuan } from '@/hooks/use-dong-bo-url-lac-quan';
import { useHienSauTaiLanh } from '@/hooks/use-hien-sau-tai-lanh';
import { useIsMobile } from '@/hooks/use-mobile-viewport';
import { useNguoiDungHienTai } from '@/hooks/use-nguoi-dung-hien-tai';
import { goiApi } from '@/lib/api-client';
import { boGhiChuNgoac, dinhDangSo } from '@/lib/format';
import {
  dayUrlAnToan,
  luiVeHoacDieuHuong,
  taoUrlTuQuery,
  thayTheUrlAnToan,
} from '@/lib/lich-su-dieu-huong';
import { TEN_TRANG } from '@/lib/thuat-ngu';
import { cn } from '@/lib/utils';

interface ViTriRow {
  id: string;
  maViTri: string;
  tenViTri: string;
  phongLamViec: {
    id: string;
    maPhong: string;
    tenPhong: string;
    khoaPhong: { id: string; maKhoaPhong: string; tenKhoaPhong: string };
    tang: { id: string; tenTang: string } | null;
  };
  _count: { taiSan: number };
}

interface ViTriChuanHoa extends ViTriRow {
  thuTuTang: number;
  tenTang: string;
  tenPhongHienThi: string;
  tenViTriHienThi: string;
  tenKhoaHienThi: string;
  tenViTriKhacPhong: boolean;
  coMoHinh3D: boolean;
}

interface NhomTangViTri {
  thuTu: number;
  tenTang: string;
  soKhoa: number;
  soTaiSan: number;
  tongSoViTri: number;
  laTiepTheo?: boolean;
  danhSach: ViTriChuanHoa[];
}

/**
 * Chia trang chế độ "Theo tầng" theo số dòng HIỂN THỊ thực tế:
 * - Tầng đang thu gọn chỉ chiếm 1 dòng tiêu đề → các tầng kế tiếp tự dồn lên lấp đầy trang thay vì bỏ trống.
 * - Tầng đang mở chiếm 1 dòng tiêu đề + số dòng vị trí bên trong; chỉ khi vượt `kichThuocTrang` mới tách sang trang sau
 *   (và không để tiêu đề tầng mở đứng lẻ 0 dòng ở hàng cuối trang).
 */
function chiaTrangNhomTang(
  tatCaNhom: NhomTangViTri[],
  tangThuGon: Record<number, boolean>,
  kichThuocTrang: number,
): NhomTangViTri[][] {
  const nganSach = Math.max(2, kichThuocTrang);
  const pages: NhomTangViTri[][] = [];
  let curPage: NhomTangViTri[] = [];
  let used = 0;

  const chotTrang = () => {
    if (curPage.length > 0) {
      pages.push(curPage);
      curPage = [];
      used = 0;
    }
  };

  for (const g of tatCaNhom) {
    const dangThu = Boolean(tangThuGon[g.thuTu]);
    if (dangThu || g.danhSach.length === 0) {
      if (used + 1 > nganSach) chotTrang();
      curPage.push({ ...g, laTiepTheo: false });
      used += 1;
      continue;
    }

    let offset = 0;
    let phanDau = true;
    while (offset < g.danhSach.length) {
      // Cần tối thiểu 2 dòng (1 tiêu đề tầng + ít nhất 1 dòng vị trí) để tránh tiêu đề đứng lẻ cuối trang
      if (nganSach - used < 2 && used > 0) {
        chotTrang();
      }
      const soDongCon = Math.max(1, nganSach - used - 1);
      const slice = g.danhSach.slice(offset, offset + soDongCon);
      curPage.push({
        ...g,
        danhSach: slice,
        laTiepTheo: !phanDau,
      });
      used += 1 + slice.length;
      offset += slice.length;
      phanDau = false;
      if (offset < g.danhSach.length) {
        chotTrang();
      }
    }
  }

  chotTrang();
  return pages.length > 0 ? pages : [[]];
}

const ViTriFloorMobileSection = memo(function ViTriFloorMobileSection({
  group,
  dangThu,
  registerRow,
  registerBody,
  onToggle,
  onXemThietBi,
}: {
  group: NhomTangViTri;
  dangThu: boolean;
  registerRow: (key: number, el: HTMLElement | null) => void;
  registerBody: (key: number, el: HTMLElement | null) => void;
  onToggle: (thuTu: number) => void;
  onXemThietBi: (vt: ViTriChuanHoa) => void;
}) {
  return (
    <section
      ref={(el) => registerRow(group.thuTu, el)}
      className="mac-card relative overflow-hidden"
    >
      <button
        type="button"
        aria-expanded={!dangThu}
        onClick={() => onToggle(group.thuTu)}
        className={cn(
          'flex min-h-[52px] w-full items-center justify-between gap-2 bg-[var(--tg-mobile-card)] px-4 py-3 text-left transition-colors duration-[var(--duration-fast)] ease-[var(--ease-out)] active:bg-[var(--tg-mobile-card-active)] md:min-h-[46px] md:bg-[var(--bg-inset)] md:px-3.5 md:py-2.5 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-inset-hover)] cursor-pointer',
          dangThu ? 'rounded-[var(--radius-mobile-card)] md:rounded-[var(--radius-12)]' : 'rounded-t-[var(--radius-mobile-card)] md:rounded-t-[var(--radius-12)]',
        )}
      >
        <div className="flex min-w-0 items-center gap-2">
          <ChevronRight
            className={cn(
              'h-4 w-4 shrink-0 text-[var(--text-primary)] opacity-70 transition-transform duration-[var(--duration-chevron)] ease-[var(--ease-panel)]',
              !dangThu && 'rotate-90',
            )}
          />
          <span title={group.tenTang} className="min-w-0 truncate text-[length:var(--text-body)] font-semibold text-[var(--text-primary)] md:text-[length:var(--text-label)] md:font-medium">
            {group.laTiepTheo ? `${group.tenTang} (tiếp)` : group.tenTang}
          </span>
        </div>
        <span className="shrink-0 whitespace-nowrap text-[length:var(--text-caption)] font-medium tabular-nums text-[var(--text-primary)] opacity-75">
          {dinhDangSo(group.soTaiSan)} máy tính, {dinhDangSo(group.tongSoViTri)} vị trí
        </span>
      </button>

      <div
        ref={(el) => registerBody(group.thuTu, el)}
        aria-hidden={dangThu}
        inert={dangThu}
        className={cn(
          dangThu ? 'hidden' : 'relative',
          'divide-y divide-[var(--tg-mobile-hairline)] border-t border-[var(--tg-mobile-hairline)] md:divide-y-0 md:border-t-0 md:space-y-1 md:p-1.5',
        )}
      >
        {group.danhSach.map((vt) => (
          <div
            key={vt.id}
            className="space-y-3 px-[var(--tg-row-px)] py-3.5 md:space-y-2 md:rounded-[var(--radius-6)] md:p-3 md:even:bg-[var(--bg-row-alt)]"
          >
            <div className="flex items-start gap-3.5">
              <MyDncIcon id="vi-tri-benh-vien" size={36} className="mt-0.5" />
              <div className="min-w-0 flex-1 space-y-0.5">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-mono text-[length:var(--text-label)] font-semibold text-[var(--primary)] [overflow-wrap:anywhere]">
                    {vt.maViTri}
                  </span>
                  <span
                    className={cn(
                      'shrink-0 whitespace-nowrap text-[length:var(--text-caption)] font-semibold tabular-nums',
                      vt._count.taiSan > 0
                        ? 'text-[var(--primary)]'
                        : 'font-medium text-[var(--text-primary)] opacity-55',
                    )}
                  >
                    {vt._count.taiSan > 0 ? `${dinhDangSo(vt._count.taiSan)} máy tính` : 'Trống'}
                  </span>
                </div>
                <p className="text-[length:var(--text-body)] font-semibold leading-snug text-[var(--text-primary)] [overflow-wrap:anywhere]">
                  {vt.tenPhongHienThi}
                </p>
                {vt.tenViTriKhacPhong ? (
                  <p className="text-[length:var(--text-caption)] leading-snug text-[var(--text-primary)] opacity-70 [overflow-wrap:anywhere]">
                    {vt.tenViTriHienThi}
                  </p>
                ) : null}
                <p className="text-[length:var(--text-caption)] leading-snug text-[var(--text-primary)] opacity-70 [overflow-wrap:anywhere]">
                  {vt.tenKhoaHienThi}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-1 pl-1">
              <button
                type="button"
                onClick={() => onXemThietBi(vt)}
                className="inline-flex min-h-[44px] -my-1.5 cursor-pointer items-center gap-2 rounded-full px-1 text-[length:var(--text-label)] font-semibold text-[var(--primary)] transition-[opacity,transform] duration-[var(--duration-fast)] active:scale-[0.96] active:opacity-75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
              >
                <MyDncIcon id="man-hinh" size={20} />
                <span>Xem máy tính</span>
              </button>
              {vt.coMoHinh3D ? (
                <Link
                  href={`/khoa-phong?cheDo=mo-hinh-3d&khoa=${vt.phongLamViec.khoaPhong.id}&phong=${vt.phongLamViec.id}`}
                  className="inline-flex min-h-[44px] -my-1.5 items-center gap-2 rounded-full px-1 text-[length:var(--text-label)] font-semibold text-[var(--primary)] transition-[opacity,transform] duration-[var(--duration-fast)] active:scale-[0.96] active:opacity-75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
                >
                  <MyDncIcon id="xem-tren-3d" size={20} />
                  <span>Xem trên 3D</span>
                </Link>
              ) : null}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
});

const ViTriFloorTableGroup = memo(function ViTriFloorTableGroup({
  group,
  dangThu,
  coHieuUngMo,
  onToggle,
  onXemThietBi,
}: {
  group: NhomTangViTri;
  dangThu: boolean;
  coHieuUngMo: boolean;
  onToggle: (thuTu: number) => void;
  onXemThietBi: (vt: ViTriChuanHoa) => void;
}) {
  return (
    <DataTableBody data-group-body="true">
      <tr data-group-row="true" className="bg-[var(--bg-table-group)]">
        <td colSpan={5} className="p-0">
          <button
            type="button"
            aria-expanded={!dangThu}
            onClick={() => onToggle(group.thuTu)}
            className="flex w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left shadow-[inset_0_1px_0_var(--border)] transition-colors duration-[var(--duration-fast)] ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-table-group-hover)] active:bg-[var(--bg-table-group-hover)] sm:px-4 lg:px-6 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)]"
          >
            <span className="inline-flex min-w-0 items-center gap-2">
              <ChevronRight
                className={cn(
                  'h-3.5 w-3.5 shrink-0 text-[var(--text-primary)] transition-transform duration-[var(--duration-chevron)] ease-[var(--ease-panel)]',
                  !dangThu && 'rotate-90',
                )}
              />
              <span title={group.tenTang} className="min-w-0 truncate text-[length:var(--text-label)] font-medium text-[var(--text-primary)]">
                {group.laTiepTheo ? `${group.tenTang} (tiếp)` : group.tenTang}
              </span>
            </span>
            <span className="whitespace-nowrap text-[length:var(--text-caption)] font-medium tabular-nums text-[var(--text-primary)]">
              <span className="font-medium text-[var(--text-primary)]">
                {dinhDangSo(group.soTaiSan)} máy tính
              </span>
              , {dinhDangSo(group.soKhoa)} khoa phòng, {dinhDangSo(group.tongSoViTri)} vị trí
            </span>
          </button>
        </td>
      </tr>

      {!dangThu
        ? group.danhSach.map((vt) => (
            <DataTableRow key={vt.id} className={coHieuUngMo ? 'mac-row-reveal' : undefined}>
              <DataTableTd className="font-mono text-[length:var(--text-caption)] font-medium text-[var(--text-primary)]">
                <span className="block truncate" title={vt.maViTri}>
                  {vt.maViTri}
                </span>
              </DataTableTd>
              <DataTableTd>
                <div className="min-w-0">
                  <p
                    title={vt.tenPhongHienThi}
                    className="line-clamp-2 text-[length:var(--text-label)] font-medium leading-snug text-[var(--text-primary)] [overflow-wrap:anywhere]"
                  >
                    {vt.tenPhongHienThi}
                  </p>
                  {vt.tenViTriKhacPhong ? (
                    <p
                      title={vt.tenViTriHienThi}
                      className="mt-0.5 line-clamp-1 text-[length:var(--text-caption)] text-[var(--text-primary)] [overflow-wrap:anywhere]"
                    >
                      {vt.tenViTriHienThi}
                    </p>
                  ) : null}
                </div>
              </DataTableTd>
              <DataTableTd className="text-[length:var(--text-caption)] text-[var(--text-primary)]">
                <p className="line-clamp-2 [overflow-wrap:anywhere]" title={vt.tenKhoaHienThi}>
                  {vt.tenKhoaHienThi}
                </p>
              </DataTableTd>
              <DataTableTd className="whitespace-nowrap">
                <button
                  type="button"
                  onClick={() => onXemThietBi(vt)}
                  className={cn(
                    'inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-[length:var(--text-caption)] font-medium tabular-nums transition-opacity [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-85 cursor-pointer',
                    vt._count.taiSan > 0
                      ? 'bg-[var(--primary-soft)] text-[var(--primary)]'
                      : 'bg-[var(--bg-subtle)] text-[var(--text-primary)]',
                  )}
                >
                  {vt._count.taiSan > 0 ? `${dinhDangSo(vt._count.taiSan)} máy tính` : 'Trống'}
                </button>
              </DataTableTd>
              <DataTableTd className="whitespace-nowrap text-right">
                <div className="inline-flex items-center justify-end gap-1 whitespace-nowrap">
                  <TableActionIconButton
                    onClick={() => onXemThietBi(vt)}
                    nhan={`Xem máy tính tại ${vt.tenPhongHienThi}`}
                    tooltip="Xem máy tính"
                    tone="primary"
                    icon={<Monitor className="h-4 w-4" aria-hidden="true" />}
                  />
                  {vt.coMoHinh3D ? (
                    <TableActionIconButton
                      href={`/khoa-phong?cheDo=mo-hinh-3d&khoa=${vt.phongLamViec.khoaPhong.id}&phong=${vt.phongLamViec.id}`}
                      nhan={`Xem ${vt.tenPhongHienThi} trên mô hình 3D`}
                      tooltip="Xem trên mô hình 3D"
                      tone="neutral"
                      icon={<Cube3D className="h-4 w-4" aria-hidden="true" />}
                    />
                  ) : null}
                </div>
              </DataTableTd>
            </DataTableRow>
          ))
        : null}
    </DataTableBody>
  );
});

type CheDoXemViTri = 'theo-tang' | 'bang';
const THU_TU_CHE_DO_VI_TRI: readonly CheDoXemViTri[] = ['theo-tang', 'bang'];

function boDauTiengViet(str: string): string {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
}

function chuanHoaSoSanh(text: string): string {
  return text.trim().replace(/\s+/g, ' ').toLowerCase();
}

function tachThuTuTuTenTang(tenTang?: string | null): number | null {
  if (!tenTang) return null;
  if (/hầm/i.test(tenTang)) return 0;
  const m = tenTang.match(/\d+/);
  return m ? Number(m[0]) : null;
}

function ViTriNoiDung() {
  const isMobile = useIsMobile();
  const { coQuyen } = useNguoiDungHienTai();
  const baoCaoThieuQuyen = useBaoCaoThieuQuyen();
  const queryClient = useQueryClient();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const coQuyenQuanLy = coQuyen(MA_QUYEN.KHOA_PHONG_QUAN_LY);
  const coQuyenXemMay = coQuyen(MA_QUYEN.MAY_TINH_XEM);

  const cheDoTuUrl: CheDoXemViTri = searchParams.get('cheDo') === 'bang' ? 'bang' : 'theo-tang';
  const [cheDoLocal, setCheDoLocal] = useDongBoUrlLacQuan<CheDoXemViTri>(cheDoTuUrl);
  const cheDo: CheDoXemViTri = cheDoLocal;
  const urlTuKhoa = searchParams.get('tuKhoa') ?? '';
  const khoaPhongId = searchParams.get('khoaPhongId') ?? '';
  const viTriParam = searchParams.get('viTri');

  const [prevUrlTuKhoa, setPrevUrlTuKhoa] = useState(urlTuKhoa);
  const [tuKhoa, setTuKhoa] = useState(urlTuKhoa);
  if (urlTuKhoa !== prevUrlTuKhoa) {
    setPrevUrlTuKhoa(urlTuKhoa);
    setTuKhoa(urlTuKhoa);
  }
  const [tangThuGon, setTangThuGon] = useState<Record<number, boolean>>({});
  const [daTuongTacThuMo, setDaTuongTacThuMo] = useState(false);
  const [moLocMobile, setMoLocMobile] = useState(false);
  const [moLocDesktop, setMoLocDesktop] = useState(false);

  const taoUrlViTri = useCallback(
    (next: {
      cheDo?: CheDoXemViTri;
      tuKhoa?: string;
      khoaPhongId?: string;
      viTriId?: string | null;
    }) => {
      // Đọc trực tiếp từ window.location.search để thao tác nhanh liên tiếp (đổi chế độ + gõ tìm kiếm) không ghi đè nhau
      const p = new URLSearchParams(
        typeof window !== 'undefined' ? window.location.search : searchParams.toString(),
      );
      if (next.cheDo !== undefined) {
        if (next.cheDo === 'bang') p.set('cheDo', 'bang');
        else p.delete('cheDo');
      }
      if (next.tuKhoa !== undefined) {
        const tk = next.tuKhoa.trim();
        if (tk) p.set('tuKhoa', tk);
        else p.delete('tuKhoa');
      }
      if (next.khoaPhongId !== undefined) {
        if (next.khoaPhongId) p.set('khoaPhongId', next.khoaPhongId);
        else p.delete('khoaPhongId');
      }
      if (next.viTriId !== undefined) {
        if (next.viTriId) p.set('viTri', next.viTriId);
        else p.delete('viTri');
      }
      return taoUrlTuQuery(pathname, p);
    },
    [pathname, searchParams],
  );

  // Đồng bộ từ khóa gõ lên URL (replace để không làm rác lịch sử Back)
  useEffect(() => {
    if (tuKhoa.trim() === urlTuKhoa.trim()) return;
    const t = setTimeout(() => {
      thayTheUrlAnToan(router, taoUrlViTri({ tuKhoa }));
    }, 220);
    return () => clearTimeout(t);
  }, [router, taoUrlViTri, tuKhoa, urlTuKhoa]);

  // Hộp thêm phòng / vị trí mới
  const [moThem, setMoThem] = useState(false);
  const [khoaThemId, setKhoaThemId] = useState('');
  const [maPhongMoi, setMaPhongMoi] = useState('');
  const [tenPhongMoi, setTenPhongMoi] = useState('');
  const [loiForm, setLoiForm] = useState<{
    khoa?: string;
    maPhong?: string;
    tenPhong?: string;
    chung?: string;
  }>({});
  const [daGuiFormThem, setDaGuiFormThem] = useState(false);
  const dangGuiThemRef = useRef(false);
  const maPhongInputRef = useRef<HTMLInputElement | null>(null);
  const tenPhongInputRef = useRef<HTMLInputElement | null>(null);

  const query = useQuery<ViTriRow[]>({
    queryKey: ['vi-tri', 'list'],
    queryFn: () => goiApi<ViTriRow[]>('/vi-tri'),
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });

  const canRevealViTri = useHienSauTaiLanh(query.isLoading);

  const khoaPhongQuery = useQuery<KhoaPhongNode[]>({
    queryKey: ['khoa-phong', 'list'],
    queryFn: () => goiApi<KhoaPhongNode[]>('/khoa-phong'),
    enabled: coQuyenQuanLy && moThem,
  });

  const mayTaiViTriQuery = useQuery<PaginatedResponse<MayTinhListItem>>({
    queryKey: ['may-tinh', 'theo-vi-tri', viTriParam],
    queryFn: () =>
      goiApi<PaginatedResponse<MayTinhListItem>>(
        `/may-tinh?viTriId=${viTriParam ?? ''}&kichThuocTrang=100&sapXep=tenMay&huongSapXep=asc`,
      ),
    placeholderData: keepPreviousData,
    staleTime: 30_000,
    enabled: Boolean(viTriParam) && coQuyenXemMay,
  });

  const canRevealMayTaiViTri = useHienSauTaiLanh(mayTaiViTriQuery.isLoading, viTriParam);

  const prefetchMayTinh = useCallback(
    (id: string) => {
      void queryClient.prefetchQuery({
        queryKey: ['may-tinh', 'detail', id],
        queryFn: () => goiApi<MayTinhChiTiet>(`/may-tinh/${id}`, { boQuaHopThoai403: true }),
        staleTime: 30_000,
      });
      router.prefetch(`/may-tinh/${id}`);
    },
    [queryClient, router],
  );

  const taoPhongMutation = useMutation({
    mutationFn: (payload: { khoaId: string; maPhong: string; tenPhong: string }) =>
      goiApi(`/khoa-phong/${payload.khoaId}/phong`, {
        method: 'POST',
        body: JSON.stringify({
          maPhong: payload.maPhong,
          tenPhong: payload.tenPhong,
        }),
      }),
    onSuccess: (_data, variables) => {
      toast.success(`Đã tạo phòng "${variables.tenPhong}" và vị trí đặt máy.`);
      setMoThem(false);
      setKhoaThemId('');
      setMaPhongMoi('');
      setTenPhongMoi('');
      setLoiForm({});
      setDaGuiFormThem(false);
      void queryClient.invalidateQueries({ queryKey: ['vi-tri'] });
      void queryClient.invalidateQueries({ queryKey: ['khoa-phong'] });
    },
    onError: (err) => {
      const msg =
        err instanceof Error ? err.message : 'Không thể tạo phòng và vị trí mới. Vui lòng thử lại.';
      setLoiForm((prev) => ({ ...prev, chung: msg }));
      toast.error(msg);
    },
    onSettled: () => {
      dangGuiThemRef.current = false;
    },
  });

  const danhSachChuanHoa = useMemo<ViTriChuanHoa[]>(() => {
    return (query.data ?? [])
      .map((vt) => {
        const maKhoa = vt.phongLamViec.khoaPhong.maKhoaPhong;
        const thuTuTang = layThuTuTangChuan(
          maKhoa,
          tachThuTuTuTenTang(vt.phongLamViec.tang?.tenTang),
        );
        const tenTang =
          layTenTangChuan(maKhoa, vt.phongLamViec.tang?.tenTang) ??
          (thuTuTang === 0 ? 'Tầng hầm' : `Tầng ${thuTuTang}`);
        const tenPhongHienThi = boGhiChuNgoac(vt.phongLamViec.tenPhong);
        const tenViTriHienThi = boGhiChuNgoac(vt.tenViTri);
        const tenKhoaHienThi = boGhiChuNgoac(vt.phongLamViec.khoaPhong.tenKhoaPhong);
        const tenViTriKhacPhong =
          chuanHoaSoSanh(tenViTriHienThi) !== chuanHoaSoSanh(tenPhongHienThi);
        return {
          ...vt,
          thuTuTang,
          tenTang: boGhiChuNgoac(tenTang),
          tenPhongHienThi,
          tenViTriHienThi,
          tenKhoaHienThi,
          tenViTriKhacPhong,
          coMoHinh3D: !MA_KHOA_AN_TREN_MO_HINH.has(maKhoa),
        };
      })
      .sort((a, b) => {
        if (a.thuTuTang !== b.thuTuTang) return a.thuTuTang - b.thuTuTang;
        const khoaCmp = a.phongLamViec.khoaPhong.tenKhoaPhong.localeCompare(
          b.phongLamViec.khoaPhong.tenKhoaPhong,
          'vi',
        );
        if (khoaCmp !== 0) return khoaCmp;
        return a.phongLamViec.tenPhong.localeCompare(b.phongLamViec.tenPhong, 'vi');
      });
  }, [query.data]);

  const viTriDangXem = useMemo(
    () => (viTriParam ? danhSachChuanHoa.find((vt) => vt.id === viTriParam) ?? null : null),
    [danhSachChuanHoa, viTriParam],
  );
  const viTriHienThi = useDialogValue(viTriDangXem, Boolean(viTriDangXem));

  const moHopThoaiViTri = useCallback(
    (vt: ViTriChuanHoa) => {
      if (!coQuyenXemMay) {
        baoCaoThieuQuyen(
          MA_QUYEN.MAY_TINH_XEM,
          `Xem danh sách máy tính tại ${vt.tenPhongHienThi}`,
        );
        return;
      }
      // Đảm bảo từ khóa đang gõ đã kịp ghi vào bước lịch sử trước khi mở hộp thoại
      if (tuKhoa.trim() !== urlTuKhoa.trim()) {
        thayTheUrlAnToan(router, taoUrlViTri({ tuKhoa, viTriId: null }));
      }
      dayUrlAnToan(router, taoUrlViTri({ viTriId: vt.id }));
    },
    [baoCaoThieuQuyen, coQuyenXemMay, router, taoUrlViTri, tuKhoa, urlTuKhoa],
  );

  const dongHopThoaiViTri = useCallback(() => {
    luiVeHoacDieuHuong(router, taoUrlViTri({ viTriId: null }), { thayTheNeuKhongKhop: true });
  }, [router, taoUrlViTri]);

  // Danh sách khoa phòng để lọc nhanh
  const tuyChonKhoaPhong = useMemo(() => {
    const map = new Map<string, { id: string; ten: string; ma: string; soViTri: number }>();
    for (const vt of danhSachChuanHoa) {
      const kp = vt.phongLamViec.khoaPhong;
      const cur = map.get(kp.id);
      if (cur) cur.soViTri += 1;
      else map.set(kp.id, { id: kp.id, ten: vt.tenKhoaHienThi, ma: kp.maKhoaPhong, soViTri: 1 });
    }
    return Array.from(map.values()).sort((a, b) => a.ten.localeCompare(b.ten, 'vi'));
  }, [danhSachChuanHoa]);

  const danhSachDaLoc = useMemo(() => {
    const q = boDauTiengViet(tuKhoa.trim());
    return danhSachChuanHoa.filter((vt) => {
      if (khoaPhongId && vt.phongLamViec.khoaPhong.id !== khoaPhongId) return false;
      if (q) {
        const hay = boDauTiengViet(
          `${vt.maViTri} ${vt.tenViTri} ${vt.phongLamViec.tenPhong} ${vt.phongLamViec.maPhong} ${vt.phongLamViec.khoaPhong.tenKhoaPhong} ${vt.phongLamViec.khoaPhong.maKhoaPhong} ${vt.tenTang}`,
        );
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [danhSachChuanHoa, tuKhoa, khoaPhongId]);

  const [trang, setTrang] = useState(1);
  const [kichThuocTrang, setKichThuocTrang] = useState(25);

  // 1. Gom toàn bộ dữ liệu đã lọc theo từng tầng (giữ nguyên tổng số máy/khoa/vị trí thực của từng tầng)
  const tatCaNhomTheoTang = useMemo<NhomTangViTri[]>(() => {
    const map = new Map<number, NhomTangViTri>();
    const khoaTheoTang = new Map<number, Set<string>>();

    for (const vt of danhSachDaLoc) {
      let group = map.get(vt.thuTuTang);
      if (!group) {
        group = {
          thuTu: vt.thuTuTang,
          tenTang: vt.tenTang,
          soKhoa: 0,
          soTaiSan: 0,
          tongSoViTri: 0,
          danhSach: [],
        };
        map.set(vt.thuTuTang, group);
        khoaTheoTang.set(vt.thuTuTang, new Set());
      }
      group.danhSach.push(vt);
      group.soTaiSan += vt._count.taiSan;
      group.tongSoViTri += 1;
      khoaTheoTang.get(vt.thuTuTang)?.add(vt.phongLamViec.khoaPhong.id);
    }

    for (const [thuTu, group] of map.entries()) {
      group.soKhoa = khoaTheoTang.get(thuTu)?.size ?? 0;
    }

    return Array.from(map.values()).sort((a, b) => a.thuTu - b.thuTu);
  }, [danhSachDaLoc]);

  // 2. Phân trang riêng cho chế độ "Theo tầng" (dựa trên số dòng đang hiển thị sau khi thu/mở tầng)
  const cacTrangTheoTang = useMemo(
    () => chiaTrangNhomTang(tatCaNhomTheoTang, tangThuGon, kichThuocTrang),
    [tatCaNhomTheoTang, tangThuGon, kichThuocTrang],
  );
  const tongTrangTheoTang = Math.max(1, cacTrangTheoTang.length);
  const trangTheoTang = Math.min(trang, tongTrangTheoTang);
  const nhomTheoTang = useMemo(
    () => cacTrangTheoTang[trangTheoTang - 1] ?? [],
    [cacTrangTheoTang, trangTheoTang],
  );

  // 3. Phân trang phẳng cho chế độ "Danh sách"
  const tongTrangBang = Math.max(1, Math.ceil(danhSachDaLoc.length / kichThuocTrang));
  const trangBang = Math.min(trang, tongTrangBang);
  const danhSachHienThi = useMemo(() => {
    const batDau = (trangBang - 1) * kichThuocTrang;
    return danhSachDaLoc.slice(batDau, batDau + kichThuocTrang);
  }, [danhSachDaLoc, trangBang, kichThuocTrang]);

  const dangCoBoLoc = Boolean(tuKhoa.trim() || khoaPhongId);

  function datLaiBoLoc() {
    setTuKhoa('');
    setTrang(1);
    thayTheUrlAnToan(
      router,
      taoUrlViTri({ tuKhoa: '', khoaPhongId: '', viTriId: null }),
    );
  }

  function kiemTraTruong(ten: 'khoa' | 'maPhong' | 'tenPhong', giaTri: string): string | undefined {
    const v = giaTri.trim();
    if (ten === 'khoa') {
      return v ? undefined : 'Vui lòng chọn khoa phòng quản lý.';
    }
    if (ten === 'maPhong') {
      if (v.length < 2) return 'Mã phòng cần tối thiểu 2 ký tự.';
      if (v.length > 32) return 'Mã phòng tối đa 32 ký tự.';
      return undefined;
    }
    if (v.length < 2) return 'Tên phòng / khu vực đặt máy cần tối thiểu 2 ký tự.';
    if (v.length > 160) return 'Tên phòng / khu vực đặt máy tối đa 160 ký tự.';
    return undefined;
  }

  function xuLyTaoViTri(e: React.FormEvent) {
    e.preventDefault();
    if (dangGuiThemRef.current || taoPhongMutation.isPending) return;
    setDaGuiFormThem(true);

    const errKhoa = kiemTraTruong('khoa', khoaThemId);
    const errMa = kiemTraTruong('maPhong', maPhongMoi);
    const errTen = kiemTraTruong('tenPhong', tenPhongMoi);

    if (errKhoa || errMa || errTen) {
      setLoiForm({ khoa: errKhoa, maPhong: errMa, tenPhong: errTen });
      if (!errKhoa && errMa) maPhongInputRef.current?.focus();
      else if (!errKhoa && !errMa && errTen) tenPhongInputRef.current?.focus();
      return;
    }

    setLoiForm({});
    dangGuiThemRef.current = true;
    taoPhongMutation.mutate({
      khoaId: khoaThemId,
      maPhong: maPhongMoi.trim().toUpperCase(),
      tenPhong: tenPhongMoi.trim(),
    });
  }

  const tatCaTangDangMo =
    tatCaNhomTheoTang.length > 0 && tatCaNhomTheoTang.every((g) => !tangThuGon[g.thuTu]);

  const tangMobileMoKeys = useMemo(
    () => nhomTheoTang.filter((g) => !tangThuGon[g.thuTu]).map((g) => g.thuTu),
    [nhomTheoTang, tangThuGon],
  );

  const accordionMobile = useFlipAccordion(tangMobileMoKeys, {
    cardRadiusPx: 20,
    exitingBg: 'var(--tg-mobile-card)',
    exitingInsetX: 0,
    exitingOverlapTopPx: 0,
    exitingPaddingBottomPx: 6,
  });

  const { openSearch: moTimKiemHeader } = useMobileHeaderSearch({
    value: tuKhoa,
    placeholder: 'Tìm mã vị trí, tên phòng, khoa phòng...',
    ariaLabel: 'Tìm kiếm vị trí theo mã, tên phòng hoặc khoa phòng',
    onValueChange: (nextVal) => {
      setTuKhoa(nextVal);
      setTrang(1);
    },
    onClear: () => {
      setTuKhoa('');
      setTrang(1);
    },
  });

  const xuLyToggleTang = useCallback((thuTu: number) => {
    setDaTuongTacThuMo(true);
    setTangThuGon((prev) => ({ ...prev, [thuTu]: !prev[thuTu] }));
  }, []);

  function chuyenMoThuTatCaTang() {
    setDaTuongTacThuMo(true);
    if (tatCaTangDangMo) {
      const next: Record<number, boolean> = {};
      for (const g of tatCaNhomTheoTang) next[g.thuTu] = true;
      setTangThuGon(next);
      setTrang(1);
    } else {
      setTangThuGon({});
    }
  }

  return (
    <div className="flex flex-col gap-4 md:h-[calc(100dvh-96px)] lg:h-[calc(100dvh-84px)] md:min-h-[480px]">
      {/* Mobile (< 768px): Gom Tìm kiếm + Lọc khoa phòng lên viên thuốc góc trên phải & nút + FAB góc dưới phải */}
      <MobileTopPillActions>
        <MobileTopPillButton ariaLabel="Tìm kiếm vị trí" onClick={moTimKiemHeader}>
          <Search className="h-[19px] w-[19px]" aria-hidden="true" />
        </MobileTopPillButton>
        <MobileTopPillButton
          ariaLabel="Lọc theo khoa phòng"
          badgeCount={khoaPhongId ? 1 : 0}
          onClick={() => setMoLocMobile(true)}
        >
          <Filter filled={Boolean(khoaPhongId)} className="h-[19px] w-[19px]" aria-hidden="true" />
        </MobileTopPillButton>
      </MobileTopPillActions>

      {coQuyenQuanLy ? (
        <MobileFloatingFab>
          <button
            type="button"
            aria-label="Thêm vị trí mới"
            onClick={() => {
              setLoiForm({});
              setMoThem(true);
            }}
            className="tg-primary-fab inline-flex h-[52px] w-[52px] cursor-pointer items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
          >
            <Plus className="h-6 w-6" strokeWidth={2.2} aria-hidden="true" />
          </button>
        </MobileFloatingFab>
      ) : null}

      <MobileBottomSheet
        open={moLocMobile}
        onOpenChange={setMoLocMobile}
        title="Lọc vị trí"
        footer={
          <div className="flex items-center gap-2.5">
            {khoaPhongId ? (
              <Button
                type="button"
                variant="outline"
                size="lg"
                className="flex-1 rounded-full"
                onClick={() => {
                  setTrang(1);
                  thayTheUrlAnToan(router, taoUrlViTri({ khoaPhongId: '' }));
                  setMoLocMobile(false);
                }}
              >
                Đặt lại
              </Button>
            ) : null}
            <Button
              type="button"
              size="lg"
              className="flex-1 rounded-full"
              onClick={() => setMoLocMobile(false)}
            >
              Áp dụng
            </Button>
          </div>
        }
      >
        <div className="space-y-3 py-1">
          <TableFilterField label="Khoa phòng">
            <MacSelect
              size="md"
              ariaLabel="Lọc theo khoa phòng"
              value={khoaPhongId}
              onChange={(next) => {
                setTrang(1);
                thayTheUrlAnToan(router, taoUrlViTri({ khoaPhongId: next }));
                setMoLocMobile(false);
              }}
              searchPlaceholder="Tìm khoa phòng..."
              className="w-full"
              options={[
                { value: '', label: 'Tất cả', triggerLabel: 'Khoa phòng' },
                ...tuyChonKhoaPhong.map((kp) => ({
                  value: kp.id,
                  label: kp.ten,
                })),
              ]}
            />
          </TableFilterField>
        </div>
      </MobileBottomSheet>

      {/* Tiêu đề & chuyển chế độ — 1 hàng gọn trên mobile */}
      <PageHeader
        title={TEN_TRANG.VI_TRI}
        className="hidden gap-2 md:flex sm:gap-3"
        actionsClassName="w-auto shrink-0 max-w-full"
        actions={
          <>
            <MacSegmentedControl
              vaiTro="tablist"
              className="hidden md:inline-flex"
              nhanAria="Chế độ xem danh sách vị trí"
              giaTri={cheDo}
              onChange={(next) => {
                setCheDoLocal(next);
                setTrang(1);
                thayTheUrlAnToan(router, taoUrlViTri({ cheDo: next }));
              }}
              danhSach={[
                { giaTri: 'theo-tang', nhan: 'Theo tầng' },
                { giaTri: 'bang', nhan: 'Danh sách' },
              ]}
            />

            <ChucNangTheoQuyen
              quyen={MA_QUYEN.KHOA_PHONG_QUAN_LY}
              tenChucNang="Thêm phòng làm việc và vị trí"
              nhanKhiKhoa="Thêm vị trí"
              classNameNutKhoa="rounded-full shrink-0"
            >
              <Button
                type="button"
                size="sm"
                className="rounded-full shrink-0"
                onClick={() => {
                  setLoiForm({});
                  setMoThem(true);
                }}
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="sm:hidden">Thêm</span>
                <span className="hidden sm:inline">Thêm vị trí</span>
              </Button>
            </ChucNangTheoQuyen>
          </>
        }
      />

      {/* Thanh công cụ tìm kiếm & lọc khoa phòng (Desktop/Tablet >= md; Mobile gom gọn lên Header Telegram) */}
      <TableToolbar
        className="hidden md:block"
        search={
          <MacSearchInput
            value={tuKhoa}
            onValueChange={(nextVal) => {
              setTuKhoa(nextVal);
              setTrang(1);
            }}
            onClear={() => {
              setTuKhoa('');
              setTrang(1);
            }}
            className="min-w-0 flex-1 sm:flex-none"
            placeholder="Tìm mã vị trí, tên phòng, khoa phòng..."
            aria-label="Tìm kiếm vị trí theo mã, tên phòng hoặc khoa phòng"
          />
        }
        filter={
          <>
            {khoaPhongId ? (
              <TableClearFilterButton
                onClick={() => {
                  setTrang(1);
                  thayTheUrlAnToan(router, taoUrlViTri({ khoaPhongId: '' }));
                }}
              />
            ) : null}
            <TableFilterButton
              title="Bộ lọc vị trí"
              mobileTitle="Bộ lọc"
              open={moLocDesktop}
              onOpenChange={setMoLocDesktop}
              activeCount={khoaPhongId ? 1 : 0}
              onReset={() => {
                setTrang(1);
                thayTheUrlAnToan(router, taoUrlViTri({ khoaPhongId: '' }));
              }}
            >
              <TableFilterField label="Khoa phòng">
                <MacSelect
                  size="md"
                  ariaLabel="Lọc theo khoa phòng"
                  value={khoaPhongId}
                  onChange={(next) => {
                    setTrang(1);
                    thayTheUrlAnToan(router, taoUrlViTri({ khoaPhongId: next }));
                  }}
                  searchPlaceholder="Tìm khoa phòng..."
                  className="w-full"
                  options={[
                    { value: '', label: 'Tất cả', triggerLabel: 'Khoa phòng' },
                    ...tuyChonKhoaPhong.map((kp) => ({
                      value: kp.id,
                      label: kp.ten,
                    })),
                  ]}
                />
              </TableFilterField>
            </TableFilterButton>
          </>
        }
        chips={
          khoaPhongId
            ? ([
                {
                  id: 'khoa-phong',
                  nhan: 'Khoa phòng',
                  giaTri:
                    tuyChonKhoaPhong.find((kp) => kp.id === khoaPhongId)?.ten ?? khoaPhongId,
                  mobileOnly: true,
                  onRemove: () => {
                    setTrang(1);
                    thayTheUrlAnToan(router, taoUrlViTri({ khoaPhongId: '' }));
                  },
                },
              ] satisfies TableFilterChip[])
            : undefined
        }
        onResetFilters={
          khoaPhongId
            ? () => {
                setTrang(1);
                thayTheUrlAnToan(router, taoUrlViTri({ khoaPhongId: '' }));
              }
            : undefined
        }
        actions={
          cheDo === 'theo-tang' ? (
            <button
              type="button"
              disabled={tatCaNhomTheoTang.length === 0}
              aria-pressed={!tatCaTangDangMo}
              aria-label={tatCaTangDangMo ? 'Thu gọn tất cả tầng' : 'Mở rộng tất cả tầng'}
              title={tatCaTangDangMo ? 'Thu gọn tất cả tầng' : 'Mở rộng tất cả tầng'}
              onClick={chuyenMoThuTatCaTang}
              className="mac-btn-glass-press hidden h-[var(--control-h-toolbar)] w-[var(--control-h-toolbar)] shrink-0 items-center justify-center rounded-full bg-[var(--bg-control)] text-[var(--text-primary)] shadow-[var(--shadow-control)] transition-colors [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-control-hover)] disabled:pointer-events-none disabled:opacity-40 cursor-pointer md:inline-flex focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
            >
              {tatCaTangDangMo ? (
                <ChevronsDownUp className="h-4 w-4" />
              ) : (
                <ChevronsUpDown className="h-4 w-4" />
              )}
            </button>
          ) : undefined
        }
      />

      {/* Mobile: 1 dòng tóm tắt số vị trí & đặt lại nếu đang lọc */}
      {!query.isLoading && !query.isError ? (
        <div className="flex items-center justify-between gap-2 px-1 text-[length:var(--text-caption)] tabular-nums text-[var(--text-primary)] md:hidden">
          <span className="truncate font-medium opacity-75">
            {`${dinhDangSo(danhSachDaLoc.length)} vị trí`}
          </span>
          {dangCoBoLoc ? (
            <button
              type="button"
              onClick={datLaiBoLoc}
              className="shrink-0 cursor-pointer font-medium text-[var(--primary)]"
            >
              Đặt lại
            </button>
          ) : null}
        </div>
      ) : null}

      {/* Khu vực nội dung chính — chuyển 2 lớp mượt không cắt mép bảng .mac-table-full */}
      <MacTabStage<CheDoXemViTri>
        activeKey={cheDo}
        order={THU_TU_CHE_DO_VI_TRI}
        keepAliveKeys={THU_TU_CHE_DO_VI_TRI}
        fillHeight
        renderPanel={(panelCheDo, { isExiting }) => (
          <>
      {query.isLoading ? (
        <>
          <DataTableSkeleton
            hasIndexGutter={false}
            columns={
              (panelCheDo === 'bang'
                ? [
                    { width: '14%', variant: 'code' },
                    { width: '27%', variant: 'primary-sub' },
                    { width: '14%', variant: 'badge' },
                    { width: '24%', variant: 'text' },
                    { width: '12%', variant: 'badge' },
                    { width: '9%', variant: 'actions', align: 'right' },
                  ]
                : [
                    { width: '17%', variant: 'code' },
                    { width: '32%', variant: 'primary-sub' },
                    { width: '28%', variant: 'text' },
                    { width: '13%', variant: 'badge' },
                    { width: '10%', variant: 'actions', align: 'right' },
                  ]) satisfies DataTableSkeletonColumn[]
            }
            rows={12}
            ariaLabel="Đang tải danh sách vị trí"
            className="hidden md:flex"
          />
          <div className="mac-skeleton-delayed space-y-3 md:hidden" aria-busy="true">
            <div className="flex items-center px-0.5 py-0.5">
              <Skeleton className="h-4 w-16 rounded-[var(--radius-4)]" />
            </div>
            {Array.from({ length: 3 }).map((_, idx) => (
              <div key={idx} className="tg-list-card overflow-hidden">
                <div className="flex items-center justify-between gap-2 px-[var(--tg-row-px)] py-3">
                  <div className="flex items-center gap-2">
                    <Skeleton className="h-4 w-4 rounded-[var(--radius-4)]" />
                    <Skeleton className="h-4 w-24 rounded-[var(--radius-4)]" />
                  </div>
                  <Skeleton className="h-3.5 w-28 rounded-[var(--radius-4)]" />
                </div>
                <div className="border-t border-[var(--tg-mobile-hairline)] px-[var(--tg-row-px)] py-3.5 space-y-3">
                  <div className="flex items-start gap-3">
                    <Skeleton className="h-9 w-9 shrink-0 rounded-[10px]" />
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <Skeleton className="h-3.5 w-24 rounded-[var(--radius-4)]" />
                        <Skeleton className="h-3.5 w-16 rounded-[var(--radius-4)]" />
                      </div>
                      <Skeleton className="h-4 w-4/5 rounded-[var(--radius-4)]" />
                      <Skeleton className="h-3.5 w-3/5 rounded-[var(--radius-4)]" />
                    </div>
                  </div>
                  <div className="flex items-center gap-6 pl-1">
                    <Skeleton className="h-4 w-24 rounded-[var(--radius-4)]" />
                    <Skeleton className="h-4 w-24 rounded-[var(--radius-4)]" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      ) : query.isError ? (
        <ErrorState
          tieuDe="Chưa tải được danh sách vị trí"
          thongDiep={
            query.error instanceof Error
              ? query.error.message
              : 'Hệ thống tạm thời chưa phản hồi.\nNhấn "Thử lại" để tải lại danh sách.'
          }
          onThuLai={() => void query.refetch()}
        />
      ) : danhSachDaLoc.length === 0 ? (
        <EmptyState
          minhHoa={dangCoBoLoc ? 'bo-loc/vi-tri' : 'trang-thai/toa-nha'}
          tieuDe={dangCoBoLoc ? 'Không tìm thấy vị trí phù hợp' : 'Chưa có vị trí'}
          moTa={
            dangCoBoLoc
              ? 'Thử đổi từ khóa hoặc nhấn "Đặt lại" để xem toàn bộ danh sách.'
              : 'Thêm vị trí đầu tiên để sắp xếp nơi đặt máy tính.'
          }
          hanhDong={
            dangCoBoLoc ? (
              <TableClearFilterButton variant="control" onClick={datLaiBoLoc} />
            ) : (
              <ChucNangTheoQuyen
                quyen={MA_QUYEN.KHOA_PHONG_QUAN_LY}
                tenChucNang="Thêm phòng làm việc và vị trí"
                nhanKhiKhoa="Thêm vị trí"
                classNameNutKhoa="rounded-full"
              >
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="rounded-full"
                  onClick={() => {
                    setLoiForm({});
                    setMoThem(true);
                  }}
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  Thêm vị trí
                </Button>
              </ChucNangTheoQuyen>
            )
          }
        />
      ) : isMobile ? (
        <>
          {/* Giao diện thẻ gọn cho màn hình nhỏ (< md) — đóng/mở tầng FLIP GPU mượt chuẩn macOS */}
          <div
            ref={isExiting ? undefined : (el) => accordionMobile.setListRef(el)}
            className={cn(
              'relative space-y-3 md:hidden transition-opacity duration-[var(--duration-fast)] ease-[var(--ease-out)]',
              canRevealViTri && 'mac-content-reveal',
              query.isPlaceholderData && 'opacity-75',
            )}
          >
            {nhomTheoTang.map((group) => (
              <ViTriFloorMobileSection
                key={group.thuTu}
                group={group}
                dangThu={Boolean(tangThuGon[group.thuTu])}
                registerRow={isExiting ? () => {} : accordionMobile.registerRow}
                registerBody={isExiting ? () => {} : accordionMobile.registerBody}
                onToggle={xuLyToggleTang}
                onXemThietBi={moHopThoaiViTri}
              />
            ))}
          </div>
          <DataTablePagination
            trang={trangTheoTang}
            tongTrang={tongTrangTheoTang}
            onChuyenTrang={setTrang}
            kichThuocTrang={kichThuocTrang}
            onDoiKichThuocTrang={(size) => {
              setKichThuocTrang(size);
              setTrang(1);
            }}
            flush
            className="md:hidden"
          />
        </>
      ) : (
        /* Giao diện bảng quản lý trên Tablet & Desktop (>= md) — neo phân trang sát chân khung */
        <DataTableCard
          reveal={canRevealViTri}
          className={cn(
            'hidden min-h-0 md:flex md:flex-1 md:flex-col transition-opacity duration-[var(--duration-fast)] ease-[var(--ease-out)]',
            query.isPlaceholderData && 'opacity-75',
          )}
        >
            <DataTableScroll className="max-h-none min-h-0 flex-1">
              <DataTable>
                <DataTableHead>
                  <tr>
                    <DataTableTh
                      className={
                        panelCheDo === 'bang' ? 'w-[14%] min-w-[136px]' : 'w-[17%] min-w-[144px]'
                      }
                    >
                      Mã vị trí
                    </DataTableTh>
                    <DataTableTh
                      className={
                        panelCheDo === 'bang' ? 'w-[27%] min-w-[200px]' : 'w-[32%] min-w-[220px]'
                      }
                    >
                      Phòng / Vị trí
                    </DataTableTh>
                    {panelCheDo === 'bang' ? (
                      <DataTableTh className="w-[14%] min-w-[128px]">Tầng</DataTableTh>
                    ) : null}
                    <DataTableTh
                      className={
                        panelCheDo === 'bang' ? 'w-[24%] min-w-[180px]' : 'w-[28%] min-w-[200px]'
                      }
                    >
                      Khoa phòng
                    </DataTableTh>
                    <DataTableTh
                      className={
                        panelCheDo === 'bang' ? 'w-[12%] min-w-[112px]' : 'w-[13%] min-w-[116px]'
                      }
                    >
                      Máy tính
                    </DataTableTh>
                    <DataTableTh
                      className={cn(
                        'text-right',
                        panelCheDo === 'bang' ? 'w-[9%] min-w-[104px]' : 'w-[10%] min-w-[104px]',
                      )}
                    >
                      Thao tác
                    </DataTableTh>
                  </tr>
                </DataTableHead>

                {panelCheDo === 'theo-tang' ? (
                  nhomTheoTang.map((group) => (
                    <ViTriFloorTableGroup
                      key={group.thuTu}
                      group={group}
                      dangThu={Boolean(tangThuGon[group.thuTu])}
                      coHieuUngMo={daTuongTacThuMo}
                      onToggle={xuLyToggleTang}
                      onXemThietBi={moHopThoaiViTri}
                    />
                  ))
                ) : (
                  <DataTableBody>
                    {danhSachHienThi.map((vt) => (
                      <DataTableRow key={vt.id}>
                        <DataTableTd className="font-mono text-[length:var(--text-caption)] font-medium text-[var(--text-primary)]">
                          <span className="block truncate" title={vt.maViTri}>
                            {vt.maViTri}
                          </span>
                        </DataTableTd>
                        <DataTableTd>
                          <div className="min-w-0">
                            <p
                              title={vt.tenPhongHienThi}
                              className="line-clamp-2 text-[length:var(--text-label)] font-medium leading-snug text-[var(--text-primary)] [overflow-wrap:anywhere]"
                            >
                              {vt.tenPhongHienThi}
                            </p>
                            {vt.tenViTriKhacPhong ? (
                              <p
                                title={vt.tenViTriHienThi}
                                className="mt-0.5 line-clamp-1 text-[length:var(--text-caption)] text-[var(--text-primary)] [overflow-wrap:anywhere]"
                              >
                                {vt.tenViTriHienThi}
                              </p>
                            ) : null}
                          </div>
                        </DataTableTd>
                        <DataTableTd className="whitespace-nowrap">
                          <span
                            title={vt.tenTang}
                            className="inline-flex whitespace-nowrap rounded-full bg-[var(--bg-subtle)] px-2.5 py-0.5 text-[length:var(--text-caption)] font-medium text-[var(--text-primary)]"
                          >
                            {vt.tenTang}
                          </span>
                        </DataTableTd>
                        <DataTableTd className="text-[length:var(--text-caption)] text-[var(--text-primary)]">
                          <p className="line-clamp-2 [overflow-wrap:anywhere]" title={vt.tenKhoaHienThi}>
                            {vt.tenKhoaHienThi}
                          </p>
                        </DataTableTd>
                        <DataTableTd className="whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => moHopThoaiViTri(vt)}
                            className={cn(
                              'inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-[length:var(--text-caption)] font-medium tabular-nums transition-opacity [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-85 cursor-pointer',
                              vt._count.taiSan > 0
                                ? 'bg-[var(--primary-soft)] text-[var(--primary)]'
                                : 'bg-[var(--bg-subtle)] text-[var(--text-primary)]',
                            )}
                          >
                            {vt._count.taiSan > 0
                              ? `${dinhDangSo(vt._count.taiSan)} máy tính`
                              : 'Trống'}
                          </button>
                        </DataTableTd>
                        <DataTableTd className="whitespace-nowrap text-right">
                          <div className="inline-flex items-center justify-end gap-1 whitespace-nowrap">
                            <TableActionIconButton
                              onClick={() => moHopThoaiViTri(vt)}
                              nhan={`Xem máy tính tại ${vt.tenPhongHienThi}`}
                              tooltip="Xem máy tính"
                              tone="primary"
                              icon={<Monitor className="h-4 w-4" aria-hidden="true" />}
                            />
                            {vt.coMoHinh3D ? (
                              <TableActionIconButton
                                href={`/khoa-phong?cheDo=mo-hinh-3d&khoa=${vt.phongLamViec.khoaPhong.id}&phong=${vt.phongLamViec.id}`}
                                nhan={`Xem ${vt.tenPhongHienThi} trên mô hình 3D`}
                                tooltip="Xem trên mô hình 3D"
                                tone="neutral"
                                icon={<Cube3D className="h-4 w-4" aria-hidden="true" />}
                              />
                            ) : null}
                          </div>
                        </DataTableTd>
                      </DataTableRow>
                    ))}
                  </DataTableBody>
                )}
              </DataTable>
            </DataTableScroll>
            <DataTablePagination
              trang={panelCheDo === 'theo-tang' ? trangTheoTang : trangBang}
              tongTrang={panelCheDo === 'theo-tang' ? tongTrangTheoTang : tongTrangBang}
              onChuyenTrang={setTrang}
              kichThuocTrang={kichThuocTrang}
              onDoiKichThuocTrang={(size) => {
                setKichThuocTrang(size);
                setTrang(1);
              }}
            />
          </DataTableCard>
      )}
          </>
        )}
      />

      {/* Hộp thoại xem nhanh các máy tính đang đặt tại vị trí — đồng bộ chuẩn bảng trượt phải hệ thống */}
      <Dialog open={Boolean(viTriDangXem)} onOpenChange={(open) => !open && dongHopThoaiViTri()}>
        <DialogContent
          cheDoMobile="full"
          className="relative flex max-w-[560px] flex-col overflow-hidden p-0"
        >
          {viTriHienThi ? (
            <>
              <DialogScrollEdge viTri="top" />
              <DialogHeader className="pointer-events-none absolute inset-x-0 top-0 z-20 mb-0 px-4 pb-2 pt-3.5 pr-12 sm:px-4 sm:pt-3.5 sm:pr-12">
                <DialogTitle className="truncate">Chi tiết vị trí</DialogTitle>
                <DialogDescription className="sr-only">
                  Thông tin vị trí {viTriHienThi.tenPhongHienThi} và danh sách máy tính đang bố trí.
                </DialogDescription>
              </DialogHeader>

              <div className="mac-scroll-clean min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-3.5 pb-[78px] pt-[52px] [scroll-padding-bottom:84px] [scroll-padding-top:60px] sm:px-4">
                {/* Thẻ tóm tắt vị trí nổi riêng đồng bộ Hồ sơ máy tính */}
                <section className="flex items-center gap-3.5 rounded-[var(--radius-card-sheet)] bg-[var(--bg-subtle)] p-4 md:in-data-[ui-panel-mode=right]:bg-[var(--right-sheet-card-bg)] md:in-data-[ui-panel-mode=right]:shadow-[var(--right-sheet-card-shadow)]">
                  <LocationHospitalIcon className="h-11 w-11" />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[length:var(--text-caption)] leading-snug">
                      <span
                        title={viTriHienThi.maViTri}
                        className="font-mono font-semibold text-[var(--primary)]"
                      >
                        {viTriHienThi.maViTri}
                      </span>
                      <span aria-hidden="true" className="text-[var(--text-primary)] opacity-30">
                        │
                      </span>
                      <span className="font-medium text-[var(--text-primary)] opacity-75">
                        {viTriHienThi.tenTang}
                      </span>
                    </div>
                    <h3
                      title={viTriHienThi.tenPhongHienThi}
                      className="mt-1 text-[length:var(--text-dialog-title)] font-semibold leading-snug tracking-[-0.015em] text-[var(--text-primary)] [overflow-wrap:anywhere]"
                    >
                      {viTriHienThi.tenPhongHienThi}
                    </h3>
                    <p
                      title={
                        viTriHienThi.tenViTriKhacPhong
                          ? `${viTriHienThi.tenKhoaHienThi} › ${viTriHienThi.tenViTriHienThi}`
                          : viTriHienThi.tenKhoaHienThi
                      }
                      className="mt-0.5 text-[length:var(--text-label)] leading-snug text-[var(--text-primary)] opacity-75 [overflow-wrap:anywhere]"
                    >
                      {viTriHienThi.tenKhoaHienThi}
                      {viTriHienThi.tenViTriKhacPhong ? ` › ${viTriHienThi.tenViTriHienThi}` : ''}
                    </p>
                  </div>
                </section>

                {/* Nhóm thẻ máy tính phân đoạn xếp tầng đồng bộ Ngăn Cài đặt & Nhật ký */}
                <section className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 px-3">
                    <h4 className="text-[length:var(--text-label)] font-semibold leading-snug text-[var(--primary)]">
                      Máy tính tại vị trí
                    </h4>
                    {!mayTaiViTriQuery.isLoading && !mayTaiViTriQuery.isError ? (
                      <span className="text-[length:var(--text-caption)] font-medium tabular-nums text-[var(--text-primary)] opacity-75">
                        {`${dinhDangSo(mayTaiViTriQuery.data?.danhSach.length ?? 0)}\u00a0máy`}
                      </span>
                    ) : null}
                  </div>

                  {mayTaiViTriQuery.isLoading ? (
                    <div className="mac-skeleton-delayed flex flex-col gap-[2px] [&>*]:rounded-[var(--radius-seg-inner)] [&>*:first-child]:rounded-t-[var(--radius-card-sheet)] [&>*:last-child]:rounded-b-[var(--radius-card-sheet)]">
                      <div className="flex items-center gap-3.5 bg-[var(--bg-subtle)] px-4 py-3.5 md:in-data-[ui-panel-mode=right]:bg-[var(--right-sheet-card-bg)] md:in-data-[ui-panel-mode=right]:shadow-[var(--right-sheet-card-shadow)]">
                        <Skeleton className="h-10 w-10 shrink-0 rounded-xl" />
                        <div className="min-w-0 flex-1">
                          <Skeleton className="h-4 w-44" />
                          <Skeleton className="mt-2 h-3.5 w-64 max-w-full" />
                          <Skeleton className="mt-1.5 h-3 w-52 max-w-full" />
                        </div>
                      </div>
                      <div className="flex items-center gap-3.5 bg-[var(--bg-subtle)] px-4 py-3.5 md:in-data-[ui-panel-mode=right]:bg-[var(--right-sheet-card-bg)] md:in-data-[ui-panel-mode=right]:shadow-[var(--right-sheet-card-shadow)]">
                        <Skeleton className="h-10 w-10 shrink-0 rounded-xl" />
                        <div className="min-w-0 flex-1">
                          <Skeleton className="h-4 w-40" />
                          <Skeleton className="mt-2 h-3.5 w-60 max-w-full" />
                          <Skeleton className="mt-1.5 h-3 w-48 max-w-full" />
                        </div>
                      </div>
                    </div>
                  ) : mayTaiViTriQuery.isError ? (
                    <ErrorState
                      tieuDe="Chưa tải được danh sách máy tính"
                      thongDiep={
                        mayTaiViTriQuery.error instanceof Error
                          ? mayTaiViTriQuery.error.message
                          : 'Hệ thống tạm thời chưa phản hồi.\nNhấn "Thử lại" để tải lại dữ liệu.'
                      }
                      onThuLai={() => void mayTaiViTriQuery.refetch()}
                    />
                  ) : (mayTaiViTriQuery.data?.danhSach.length ?? 0) === 0 ? (
                    <div className="relative overflow-hidden rounded-[var(--radius-card-sheet)] bg-[var(--bg-subtle)] p-6 text-center md:in-data-[ui-panel-mode=right]:bg-[var(--right-sheet-card-bg)] md:in-data-[ui-panel-mode=right]:shadow-[var(--right-sheet-card-shadow)]">
                      <IconChimNen
                        tone="emerald"
                        className="-bottom-5 -right-2 opacity-[0.07] dark:opacity-[0.09]"
                      >
                        <Monitor className="h-24 w-24" strokeWidth={1.15} />
                      </IconChimNen>
                      <div className="relative z-10">
                        <p className="text-[length:var(--text-label)] font-medium text-[var(--text-primary)] opacity-75">
                          Chưa có máy tính nào được bố trí tại vị trí này.
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div
                      className={cn(
                        'flex flex-col gap-[2px] transition-opacity duration-[var(--duration-fast)] ease-[var(--ease-out)] [&>*]:rounded-[var(--radius-seg-inner)] [&>*:first-child]:rounded-t-[var(--radius-card-sheet)] [&>*:last-child]:rounded-b-[var(--radius-card-sheet)]',
                        canRevealMayTaiViTri && 'mac-content-reveal',
                        mayTaiViTriQuery.isPlaceholderData && 'opacity-75',
                      )}
                    >
                      {(mayTaiViTriQuery.data?.danhSach ?? []).map((mt) => {
                        const tenMayHienThi = boGhiChuNgoac(mt.tenMay);
                        return (
                          <Link
                            key={mt.id}
                            href={`/may-tinh/${mt.id}`}
                            onMouseEnter={() => prefetchMayTinh(mt.id)}
                            onPointerDown={() => prefetchMayTinh(mt.id)}
                            className="group flex items-center gap-3.5 bg-[var(--bg-subtle)] px-4 py-3.5 text-left transition-colors duration-[var(--duration-fast)] ease-[var(--ease-out)] md:in-data-[ui-panel-mode=right]:bg-[var(--right-sheet-card-bg)] md:in-data-[ui-panel-mode=right]:shadow-[var(--right-sheet-card-shadow)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-settings-cell-hover)] focus-visible:outline-none focus-visible:shadow-[var(--shadow-focus-inset)]"
                          >
                            <ComputerStatusIcon trangThai={mt.trangThai} />

                            <div className="min-w-0 flex-1 space-y-1">
                              <p
                                title={tenMayHienThi}
                                className="truncate text-[length:var(--text-body)] font-semibold leading-snug text-[var(--text-primary)]"
                              >
                                {tenMayHienThi}
                              </p>

                              <p className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[length:var(--text-caption)] leading-snug text-[var(--text-primary)] opacity-75">
                                <span className="font-mono font-medium">{mt.maTaiSan}</span>
                                {mt.hostname ? (
                                  <>
                                    <span aria-hidden="true" className="opacity-40">
                                      │
                                    </span>
                                    <span className="font-mono" title="Tên mạng (Hostname)">
                                      {mt.hostname}
                                    </span>
                                  </>
                                ) : null}
                                <span aria-hidden="true" className="opacity-40">
                                  │
                                </span>
                                {mt.ipChinh ? (
                                  <span className="font-mono">{mt.ipChinh}</span>
                                ) : (
                                  <span>
                                    <span className="sm:hidden">DHCP</span>
                                    <span className="hidden sm:inline">Tự động (DHCP)</span>
                                  </span>
                                )}
                              </p>

                              {mt.cpu || mt.ramGb ? (
                                <p className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[length:var(--text-caption)] leading-snug tabular-nums text-[var(--text-primary)] opacity-75">
                                  {mt.cpu ? (
                                    <span title={mt.cpu} className="min-w-0 truncate">
                                      {mt.cpu}
                                    </span>
                                  ) : null}
                                  {mt.cpu && mt.ramGb ? (
                                    <span aria-hidden="true" className="opacity-45">
                                      │
                                    </span>
                                  ) : null}
                                  {mt.ramGb ? (
                                    <span className="shrink-0 whitespace-nowrap">
                                      {`${dinhDangSo(mt.ramGb)}\u00a0GB RAM`}
                                    </span>
                                  ) : null}
                                </p>
                              ) : null}
                            </div>

                            <ChevronRight
                              className="h-4 w-4 shrink-0 text-[var(--text-primary)] opacity-30 transition-transform duration-[var(--duration-fast)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:translate-x-0.5 [@media(hover:hover)_and_(pointer:fine)]:group-hover:opacity-60"
                              aria-hidden="true"
                            />
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </section>
              </div>

              <DialogScrollEdge viTri="bottom" />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 px-3.5 pb-3.5 pt-4 sm:px-4">
                <div className="mac-form-actions pointer-events-auto flex items-center justify-between gap-1.5 sm:gap-2">
                  <div className="flex min-w-0 items-center gap-1.5">
                    {viTriHienThi.coMoHinh3D ? (
                      <Button asChild variant="outline" size="sm" className="shrink-0 px-2.5 sm:px-3">
                        <Link
                          href={`/khoa-phong?cheDo=mo-hinh-3d&khoa=${viTriHienThi.phongLamViec.khoaPhong.id}&phong=${viTriHienThi.phongLamViec.id}`}
                          aria-label="Xem vị trí trên mô hình 3D"
                        >
                          <Cube3D className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span className="sm:hidden">3D</span>
                          <span className="hidden sm:inline">Xem trên 3D</span>
                        </Link>
                      </Button>
                    ) : null}
                    <Button asChild variant="outline" size="sm" className="shrink-0 px-2.5 sm:px-3">
                      <Link
                        href={`/may-tinh?khoaPhongId=${viTriHienThi.phongLamViec.khoaPhong.id}`}
                        aria-label="Xem tất cả máy tính của khoa phòng"
                      >
                        <Monitor className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span className="sm:hidden">Máy khoa</span>
                        <span className="hidden sm:inline">Máy của khoa</span>
                      </Link>
                    </Button>
                  </div>

                  <Button
                    type="button"
                    variant="control"
                    size="sm"
                    onClick={dongHopThoaiViTri}
                    className="shrink-0 min-w-[72px] font-medium"
                  >
                    Đóng
                  </Button>
                </div>
              </div>
            </>
          ) : null}
        </DialogContent>
      </Dialog>

      {/* Hộp thoại thêm phòng / vị trí đặt thiết bị mới */}
      <Dialog
        open={moThem}
        onOpenChange={(open) => {
          if (!taoPhongMutation.isPending) {
            setMoThem(open);
            if (!open) {
              setLoiForm({});
              setDaGuiFormThem(false);
            }
          }
        }}
      >
        <DialogContent className="relative flex max-w-[420px] flex-col overflow-hidden p-0">
          <DialogScrollEdge viTri="top" />
          <DialogHeader className="pointer-events-none absolute inset-x-0 top-0 z-20 mb-0 px-4 pb-2 pt-3.5 pr-12 sm:px-4 sm:pt-3.5 sm:pr-12">
            <DialogTitle>Thêm phòng làm việc &amp; vị trí</DialogTitle>
            <DialogDescription className="sr-only">
              Hệ thống sẽ tạo phòng làm việc mới thuộc khoa phòng đã chọn kèm vị trí đặt máy tính
              mặc định.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={xuLyTaoViTri} noValidate className="relative flex min-h-0 flex-1 flex-col overflow-hidden">
            <div className="mac-scroll-clean min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-3.5 pb-[72px] pt-[48px] [scroll-padding-bottom:80px] [scroll-padding-top:56px] sm:px-4">
              <AnimatedErrorBanner loi={loiForm.chung} />

              <FormSection>
                <FormField nhan="Khoa phòng quản lý" batBuoc loi={loiForm.khoa}>
                  <MacSelect
                    ariaLabel="Chọn khoa phòng quản lý"
                    placeholder="Chọn khoa phòng..."
                    searchPlaceholder="Tìm khoa phòng..."
                    className="w-full"
                    value={khoaThemId}
                    disabled={taoPhongMutation.isPending}
                    onChange={(val) => {
                      setKhoaThemId(val);
                      if (loiForm.khoa) setLoiForm((prev) => ({ ...prev, khoa: undefined }));
                    }}
                    options={(khoaPhongQuery.data ?? []).map((kp) => ({
                      value: kp.id,
                      label: boGhiChuNgoac(kp.tenKhoaPhong),
                    }))}
                  />
                </FormField>

                <FormField
                  nhan="Mã phòng"
                  htmlFor="vi-tri-ma-phong"
                  batBuoc
                  loi={loiForm.maPhong}
                  loiId="vi-tri-ma-phong-err"
                >
                  <Input
                    ref={maPhongInputRef}
                    id="vi-tri-ma-phong"
                    kieuNhap="ma-dinh-danh"
                    maxLength={32}
                    placeholder="Ví dụ: P101, QTN1"
                    className="font-mono placeholder:font-sans"
                    value={maPhongMoi}
                    disabled={taoPhongMutation.isPending}
                    aria-invalid={Boolean(loiForm.maPhong) || undefined}
                    aria-describedby={loiForm.maPhong ? 'vi-tri-ma-phong-err' : undefined}
                    onChange={(e) => {
                      setMaPhongMoi(e.target.value);
                      if (loiForm.maPhong) setLoiForm((prev) => ({ ...prev, maPhong: undefined }));
                    }}
                    onBlur={() => {
                      if (!maPhongMoi.trim() && !daGuiFormThem) return;
                      setLoiForm((prev) => ({
                        ...prev,
                        maPhong: kiemTraTruong('maPhong', maPhongMoi),
                      }));
                    }}
                  />
                </FormField>

                <FormField
                  nhan="Tên phòng / khu vực đặt máy"
                  htmlFor="vi-tri-ten-phong"
                  batBuoc
                  loi={loiForm.tenPhong}
                  loiId="vi-tri-ten-phong-err"
                >
                  <Input
                    ref={tenPhongInputRef}
                    id="vi-tri-ten-phong"
                    maxLength={160}
                    placeholder="Ví dụ: Phòng Khám 01, Quầy tiếp nhận"
                    value={tenPhongMoi}
                    disabled={taoPhongMutation.isPending}
                    aria-invalid={Boolean(loiForm.tenPhong) || undefined}
                    aria-describedby={loiForm.tenPhong ? 'vi-tri-ten-phong-err' : undefined}
                    onChange={(e) => {
                      setTenPhongMoi(e.target.value);
                      if (loiForm.tenPhong) setLoiForm((prev) => ({ ...prev, tenPhong: undefined }));
                    }}
                    onBlur={() => {
                      if (!tenPhongMoi.trim() && !daGuiFormThem) return;
                      setLoiForm((prev) => ({
                        ...prev,
                        tenPhong: kiemTraTruong('tenPhong', tenPhongMoi),
                      }));
                    }}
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
                  disabled={taoPhongMutation.isPending}
                  onClick={() => setMoThem(false)}
                  className="min-w-[80px] font-medium"
                >
                  Hủy
                </Button>
                <Button
                  type="submit"
                  dangTai={taoPhongMutation.isPending}
                  className="min-w-[116px]">
                  Thêm vị trí
                </Button>
              </FormActions>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default function ViTriPage() {
  return (
    <BaoVeTrang quyenYeuCau={MA_QUYEN.KHOA_PHONG_XEM} tenChucNang="Xem danh mục vị trí đặt máy tính">
      <Suspense fallback={<PageSuspenseSkeleton variant="table" />}>
        <ViTriNoiDung />
      </Suspense>
    </BaoVeTrang>
  );
}

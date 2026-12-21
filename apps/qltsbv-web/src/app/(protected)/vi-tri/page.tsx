'use client';

import {
  MA_QUYEN,
  type KhoaPhongNode,
  type MayTinhListItem,
  type PaginatedResponse,
} from '@qltsbv/types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { memo, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';
import {
  ChevronRight,
  ChevronsDownUp,
  Cube3D,
  ChevronsUpDown,
  IconChimNen,
  MapPin,
  Monitor,
  Plus,
} from '@/components/icons/qltsbv-icons';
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
import { NavIconButton } from '@/components/ui/nav-icon-button';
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
  AnimatedErrorBanner,
  FormActions,
  FormField,
  FormSection,
} from '@/components/ui/form-section';
import { Input } from '@/components/ui/input';
import { MacSearchInput } from '@/components/ui/mac-search-input';
import { MacSelect } from '@/components/ui/mac-select';
import { PageHeader } from '@/components/ui/page-header';
import {
  MacSegmentedControl,
  MacTabStage,
} from '@/components/ui/segmented-control';
import { StatusBadge } from '@/components/ui/status-badge';
import { TableActionIconButton } from '@/components/ui/table-action-button';
import {
  TableClearFilterButton,
  TableFilterButton,
  TableFilterField,
  TableToolbar,
  type TableFilterChip,
} from '@/components/ui/table-toolbar';
import { useDongBoUrlLacQuan } from '@/hooks/use-dong-bo-url-lac-quan';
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
          'flex min-h-[46px] w-full items-center justify-between gap-2 bg-[var(--bg-inset)] px-3.5 py-2.5 text-left transition-colors duration-[var(--duration-fast)] ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-inset-hover)] active:bg-[var(--bg-inset-hover)] cursor-pointer',
          dangThu ? 'rounded-[var(--radius-12)]' : 'rounded-t-[var(--radius-12)]',
        )}
      >
        <div className="flex min-w-0 items-center gap-2">
          <ChevronRight
            className={cn(
              'h-4 w-4 shrink-0 text-[var(--text-primary)] transition-transform duration-[var(--duration-chevron)] ease-[var(--ease-panel)]',
              !dangThu && 'rotate-90',
            )}
          />
          <span title={group.tenTang} className="min-w-0 truncate text-sm font-medium text-[var(--text-primary)]">
            {group.laTiepTheo ? `${group.tenTang} (tiếp)` : group.tenTang}
          </span>
        </div>
        <span className="shrink-0 whitespace-nowrap text-[length:var(--text-caption)] font-medium tabular-nums text-[var(--text-primary)]">
          <span className="font-medium text-[var(--text-primary)]">
            {dinhDangSo(group.soTaiSan)} máy tính
          </span>
          , {dinhDangSo(group.tongSoViTri)} vị trí
        </span>
      </button>

      <div
        ref={(el) => registerBody(group.thuTu, el)}
        aria-hidden={dangThu}
        inert={dangThu}
        className={cn(dangThu ? 'hidden' : 'relative', 'space-y-1 p-1.5')}
      >
        {group.danhSach.map((vt) => (
          <div
            key={vt.id}
            className="space-y-2 rounded-[var(--radius-6)] p-3 even:bg-[var(--bg-row-alt)]"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <span className="font-mono text-[length:var(--text-caption)] font-medium text-[var(--text-primary)] [overflow-wrap:anywhere]">
                  {vt.maViTri}
                </span>
                <p className="mt-0.5 text-sm font-medium leading-snug text-[var(--text-primary)] [overflow-wrap:anywhere]">
                  {vt.tenPhongHienThi}
                </p>
                {vt.tenViTriKhacPhong ? (
                  <p className="text-[length:var(--text-caption)] text-[var(--text-primary)] [overflow-wrap:anywhere]">
                    {vt.tenViTriHienThi}
                  </p>
                ) : null}
              </div>
              <span
                className={cn(
                  'shrink-0 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[length:var(--text-caption)] font-medium tabular-nums',
                  vt._count.taiSan > 0
                    ? 'bg-[var(--primary-soft)] text-[var(--primary)]'
                    : 'bg-[var(--bg-subtle)] text-[var(--text-primary)]',
                )}
              >
                {vt._count.taiSan > 0 ? `${dinhDangSo(vt._count.taiSan)} máy tính` : 'Trống'}
              </span>
            </div>

            <p className="text-[length:var(--text-caption)] text-[var(--text-primary)] [overflow-wrap:anywhere]">
              {vt.tenKhoaHienThi}
            </p>

            <div className="flex flex-wrap items-center gap-2 pt-0.5">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="rounded-full"
                onClick={() => onXemThietBi(vt)}
              >
                <Monitor className="h-3.5 w-3.5" /> Xem máy tính
              </Button>
              {vt.coMoHinh3D ? (
                <Button asChild variant="ghost" size="sm" className="rounded-full">
                  <Link
                    href={`/khoa-phong?cheDo=mo-hinh-3d&khoa=${vt.phongLamViec.khoaPhong.id}&phong=${vt.phongLamViec.id}`}
                  >
                    <Cube3D className="h-3.5 w-3.5" /> Xem trên 3D
                  </Link>
                </Button>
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
    staleTime: 30_000,
  });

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
    enabled: Boolean(viTriParam) && coQuyenXemMay,
  });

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
    exitingBg: 'var(--bg-surface)',
    exitingInsetX: 0,
    exitingOverlapTopPx: 0,
    exitingPaddingBottomPx: 6,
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
      {/* Tiêu đề & chuyển chế độ — 1 hàng gọn trên mobile */}
      <PageHeader
        title={TEN_TRANG.VI_TRI}
        className="gap-2 sm:gap-3"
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

      {/* Thanh công cụ tìm kiếm & lọc khoa phòng gọn (gom vào Popover trên mobile) */}
      <TableToolbar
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
            <div className="hidden sm:contents">
              <MacSelect
                size="sm"
                align="end"
                active={Boolean(khoaPhongId)}
                ariaLabel="Lọc theo khoa phòng"
                value={khoaPhongId}
                onChange={(next) => {
                  setTrang(1);
                  thayTheUrlAnToan(router, taoUrlViTri({ khoaPhongId: next }));
                }}
                searchPlaceholder="Tìm khoa phòng..."
                className="sm:w-auto sm:max-w-[240px]"
                options={[
                  { value: '', label: 'Tất cả', triggerLabel: 'Khoa phòng' },
                  ...tuyChonKhoaPhong.map((kp) => ({
                    value: kp.id,
                    label: kp.ten,
                  })),
                ]}
              />
              {khoaPhongId ? (
                <TableClearFilterButton
                  onClick={() => {
                    setTrang(1);
                    thayTheUrlAnToan(router, taoUrlViTri({ khoaPhongId: '' }));
                  }}
                />
              ) : null}
            </div>
            <TableFilterButton
              triggerClassName="sm:hidden"
              open={moLocMobile}
              onOpenChange={setMoLocMobile}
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
              className="mac-btn-glass-press hidden h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--bg-control)] text-[var(--text-primary)] shadow-[var(--shadow-control)] transition-colors [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-control-hover)] disabled:pointer-events-none disabled:opacity-40 cursor-pointer md:inline-flex focus-visible:outline-2 focus-visible:outline-[var(--primary)]"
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

      {/* Khu vực nội dung chính — chuyển 2 lớp mượt không cắt mép bảng .mac-table-full */}
      <MacTabStage<CheDoXemViTri>
        activeKey={cheDo}
        order={THU_TU_CHE_DO_VI_TRI}
        fillHeight
        renderPanel={(panelCheDo, { isExiting }) => (
          <>
      {query.isLoading ? (
        <div className="space-y-2.5">
          {Array.from({ length: 5 }).map((_, idx) => (
            <div key={idx} className="mac-card flex items-center justify-between gap-2 p-3.5">
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-5 w-16 rounded-full" />
            </div>
          ))}
        </div>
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
          bieuTuong={MapPin}
          tieuDe={dangCoBoLoc ? 'Không tìm thấy vị trí phù hợp' : 'Chưa có vị trí'}
          moTa={
            dangCoBoLoc
              ? 'Thử đổi từ khóa hoặc nhấn "Đặt lại" để xem toàn bộ danh sách.'
              : 'Thêm vị trí đầu tiên để sắp xếp nơi đặt máy tính.'
          }
          hanhDong={
            dangCoBoLoc ? (
              <TableClearFilterButton onClick={datLaiBoLoc} />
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
      ) : (
        <>
          {/* Giao diện thẻ gọn cho màn hình nhỏ (< md) — đóng/mở tầng FLIP GPU mượt chuẩn macOS */}
          <div
            ref={isExiting ? undefined : (el) => accordionMobile.setListRef(el)}
            className="relative space-y-3 md:hidden"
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

          {/* Giao diện bảng quản lý trên Tablet & Desktop (>= md) — neo phân trang sát chân khung */}
          <DataTableCard className="hidden min-h-0 md:flex md:flex-1 md:flex-col">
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
      )}
          </>
        )}
      />

      {/* Hộp thoại xem nhanh các máy tính đang đặt tại vị trí */}
      <Dialog open={Boolean(viTriDangXem)} onOpenChange={(open) => !open && dongHopThoaiViTri()}>
        <DialogContent className="relative flex max-w-[600px] flex-col overflow-hidden p-0">
          {viTriHienThi ? (
            <>
              <DialogScrollEdge viTri="top" className="h-[116px] sm:h-[108px]" />
              <DialogHeader className="pointer-events-none absolute inset-x-0 top-0 z-20 mb-0 px-4 pb-2.5 pt-3.5 pr-12 sm:px-4 sm:pt-3.5 sm:pr-12">
                <div className="flex min-w-0 items-center gap-1.5">
                  <span
                    title={viTriHienThi.maViTri}
                    className="min-w-0 truncate rounded-full bg-[var(--primary-soft)] px-2.5 py-0.5 font-mono text-[length:var(--text-caption)] font-medium text-[var(--primary)]"
                  >
                    {viTriHienThi.maViTri}
                  </span>
                  <span className="shrink-0 whitespace-nowrap rounded-full bg-[var(--bg-subtle)] px-2.5 py-0.5 text-[length:var(--text-caption)] font-medium text-[var(--text-primary)]">
                    {viTriHienThi.tenTang}
                  </span>
                </div>
                <DialogTitle title={viTriHienThi.tenPhongHienThi} className="mt-1 truncate">
                  {viTriHienThi.tenPhongHienThi}
                </DialogTitle>
                <DialogDescription
                  title={
                    viTriHienThi.tenViTriKhacPhong
                      ? `${viTriHienThi.tenKhoaHienThi} › ${viTriHienThi.tenViTriHienThi}`
                      : viTriHienThi.tenKhoaHienThi
                  }
                  className="truncate"
                >
                  {viTriHienThi.tenKhoaHienThi}
                  {viTriHienThi.tenViTriKhacPhong ? ` › ${viTriHienThi.tenViTriHienThi}` : ''}
                </DialogDescription>
              </DialogHeader>

              <div className="mac-scroll-clean min-h-0 flex-1 space-y-2 overflow-y-auto overscroll-contain px-3.5 pb-[72px] pt-[108px] [scroll-padding-bottom:80px] [scroll-padding-top:116px] sm:px-4 sm:pt-[98px]">
                {mayTaiViTriQuery.isLoading ? (
                  <div className="space-y-2">
                    <Skeleton className="h-14 w-full" />
                    <Skeleton className="h-14 w-full" />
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
                  <div className="relative overflow-hidden rounded-[var(--radius-12)] bg-[var(--bg-inset)] p-6 text-center">
                    <IconChimNen
                      tone="emerald"
                      className="-bottom-5 -right-2 opacity-[0.07] dark:opacity-[0.09]"
                    >
                      <Monitor className="h-24 w-24" strokeWidth={1.15} />
                    </IconChimNen>
                    <div className="relative z-10">
                      <p className="text-sm font-medium text-[var(--text-primary)]">
                        Chưa có máy tính nào được bố trí tại vị trí này.
                      </p>
                    </div>
                  </div>
                ) : (
                  (mayTaiViTriQuery.data?.danhSach ?? []).map((mt) => (
                    <div
                      key={mt.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-8)] bg-[var(--bg-inset)] px-3.5 py-2.5"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-[length:var(--text-caption)] font-medium text-[var(--text-primary)] [overflow-wrap:anywhere]">
                            {mt.maTaiSan}
                          </span>
                          <span
                            title={boGhiChuNgoac(mt.tenMay)}
                            className="min-w-0 truncate text-[length:var(--text-label)] font-medium text-[var(--text-primary)]"
                          >
                            {boGhiChuNgoac(mt.tenMay)}
                          </span>
                          <StatusBadge trangThai={mt.trangThai} />
                        </div>
                        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[length:var(--text-caption)] text-[var(--text-primary)]">
                          <span title="Tên mạng (Hostname)" className="[overflow-wrap:anywhere]">
                            Hostname: <span className="font-mono font-medium">{mt.hostname}</span>
                          </span>
                          <span className="[overflow-wrap:anywhere]">
                            IP:{' '}
                            <span className={cn(mt.ipChinh && 'font-mono font-medium')}>
                              {mt.ipChinh ?? 'Tự động (DHCP)'}
                            </span>
                          </span>
                          {mt.cpu ? <span className="[overflow-wrap:anywhere]">{mt.cpu}</span> : null}
                          {mt.ramGb ? (
                            <span className="tabular-nums">{dinhDangSo(mt.ramGb)} GB RAM</span>
                          ) : null}
                        </div>
                      </div>

                      <NavIconButton
                        huong="tien"
                        href={`/may-tinh/${mt.id}`}
                        nhan={`Mở hồ sơ ${boGhiChuNgoac(mt.tenMay)}`}
                        variant="surface"
                        size="sm"
                        tooltipSide="left"
                        className="shrink-0"
                      />
                    </div>
                  ))
                )}
              </div>

              <DialogScrollEdge viTri="bottom" />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 px-3.5 pb-3.5 pt-4 sm:px-4">
                <div className="mac-form-actions pointer-events-auto flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    {viTriHienThi.coMoHinh3D ? (
                      <Button asChild size="sm" className="rounded-full">
                        <Link
                          href={`/khoa-phong?cheDo=mo-hinh-3d&khoa=${viTriHienThi.phongLamViec.khoaPhong.id}&phong=${viTriHienThi.phongLamViec.id}`}
                        >
                          <Cube3D className="h-3.5 w-3.5" /> Xem trên 3D
                        </Link>
                      </Button>
                    ) : null}
                    <NavIconButton
                      huong="tien"
                      href={`/may-tinh?khoaPhongId=${viTriHienThi.phongLamViec.khoaPhong.id}`}
                      nhan="Xem tất cả máy tính của khoa phòng"
                      variant="subtle"
                      size="sm"
                      tooltipSide="top"
                    />
                  </div>

                  <Button
                    type="button"
                    variant="outline"
                    onClick={dongHopThoaiViTri}
                    className="min-w-[80px] font-medium"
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
                  variant="outline"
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
      <Suspense fallback={<Skeleton className="h-96 w-full" />}>
        <ViTriNoiDung />
      </Suspense>
    </BaoVeTrang>
  );
}

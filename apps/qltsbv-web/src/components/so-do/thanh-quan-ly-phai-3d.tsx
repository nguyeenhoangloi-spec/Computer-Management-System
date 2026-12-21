'use client';

import {
  NHAN_TRANG_THAI_TAI_SAN,
  TRANG_THAI_TAI_SAN,
  type KhoaPhongNode,
  type MayTinhListItem,
  type TrangThaiTaiSan,
} from '@qltsbv/types';
import Link from 'next/link';
import {
  memo,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type MutableRefObject,
} from 'react';
import {
  CheckCircle2,
  ChevronRight,
  CircleMinus,
  Clock,
  InfoCircle,
  MapPinOff,
  Move,
  Wrench,
  X,
  XCircle,
} from '@/components/icons/qltsbv-icons';
import {
  MO_TA_TANG_3D,
  rutGonTenKhoa,
  rutGonTenQuayTrongPhong,
  type BanMayTinh3D,
} from '@/components/so-do/bo-cuc-khong-gian-3d';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/empty-error-state';
import { MacViewStack, type HuongChuyenView } from '@/components/ui/mac-view-stack';
import { NavIconButton } from '@/components/ui/nav-icon-button';
import {
  StatusDot,
  layMauTrangThaiDonVi,
  layMauTrangThaiMay,
} from '@/components/ui/status-badge';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { boGhiChuNgoac, dinhDangRamVaOCung, dinhDangSo } from '@/lib/format';
import { cn } from '@/lib/utils';

const TRANG_THAI_ICON_SPEC: Record<
  TrangThaiTaiSan,
  { Icon: typeof CheckCircle2; colorClass: string }
> = {
  DANG_SU_DUNG: { Icon: CheckCircle2, colorClass: 'text-[var(--success)]' },
  DU_PHONG: { Icon: InfoCircle, colorClass: 'text-[var(--info)]' },
  DANG_SUA_CHUA: { Icon: Wrench, colorClass: 'text-[var(--warning)]' },
  DANG_BAO_TRI: { Icon: Wrench, colorClass: 'text-[var(--primary)]' },
  HU_HONG: { Icon: XCircle, colorClass: 'text-[var(--error)]' },
  CHO_THANH_LY: { Icon: Clock, colorClass: 'text-[var(--text-primary)] opacity-70' },
  DA_THANH_LY: { Icon: CircleMinus, colorClass: 'text-[var(--text-primary)] opacity-60' },
  DA_THU_HOI: { Icon: CircleMinus, colorClass: 'text-[var(--text-primary)] opacity-60' },
};

function BieuTuongTrangThaiMay3D({ trangThai }: { trangThai: TrangThaiTaiSan }) {
  const spec = TRANG_THAI_ICON_SPEC[trangThai] ?? TRANG_THAI_ICON_SPEC.DU_PHONG;
  const nhan = NHAN_TRANG_THAI_TAI_SAN[trangThai] ?? trangThai;
  const Icon = spec.Icon;

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span
          role="img"
          tabIndex={0}
          aria-label={`Trạng thái: ${nhan}`}
          data-bv3d-status-icon={trangThai}
          className={cn(
            'inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]',
            spec.colorClass,
          )}
        >
          <Icon className="h-[15px] w-[15px]" aria-hidden="true" />
        </span>
      </TooltipTrigger>
      <TooltipContent side="top" align="start">
        {nhan}
      </TooltipContent>
    </Tooltip>
  );
}

export type CapXem3D = 'toa-nha' | 'san-tang' | 'goc-phong';
export type HuongChuyenPanel3D = HuongChuyenView;

export interface KhoaTrongMoHinh {
  id: string;
  maKhoaPhong: string;
  tenKhoaPhong: string;
  tenToaNha: string;
  tenTang: string;
  tenTangThietLap: string;
  thuTuTang: number;
  tongMayTinh: number;
  dangSuDung: number;
  dangSuaChua: number;
  huHong: number;
  phongLamViec: Array<{
    id: string;
    tenPhong: string;
    soMayTheoCay: number;
  }>;
}

export interface TangTrongMoHinh {
  id: string;
  tenTang: string;
  thuTu: number;
  khoaList: KhoaTrongMoHinh[];
  tongMayTinh: number;
  dangSuDung: number;
  dangSuaChua: number;
  huHong: number;
}

export interface MucTieuDinhViPhong {
  khoa: KhoaTrongMoHinh;
  thuTuTang: number;
  maVung: string;
  highlightId: string;
  phongId: string | null;
  tenHienThi: string;
  tenToaNha: string;
  tenTang: string;
  soMay: number;
}

export interface VungLienKetTang3D {
  id: string;
  ma: string;
  tenHienThi: string;
  nhanNgan: string;
  viTriMoTa: string;
  tomTatPhong: string;
  khoaGoc: KhoaTrongMoHinh;
  phongGocId: string | null;
  soMay: number;
}

export interface NhomTangLoc3D {
  thuTu: number;
  tenTang: string;
  nhanNgan: string;
  nhanCalloutLoc: string;
  soMay: number;
  donVi: Array<{
    id: string;
    tenHienThi: string;
    viTriMoTa: string;
    soMay: number;
    dv: KhoaPhongNode;
    kp3D: KhoaTrongMoHinh | null;
    phongMacDinhId: string | null;
  }>;
  mayTinh: Array<{
    may: MayTinhListItem;
    viTriNgan: string;
  }>;
}

export type XacNhanBoTri3D =
  | {
      loai: 'go-bo';
      may: MayTinhListItem;
      tenHienThi: string;
      viTriCu?: {
        x: number;
        y: number;
        huongQuay: number;
        daThietLapHuong: boolean;
        kieuBan: BanMayTinh3D['kieuBan'];
      };
    }
  | {
      loai: 'luu-vi-tri';
      may: MayTinhListItem;
      tenHienThi: string;
      x: number;
      y: number;
      huongQuay: number;
    }
  | { loai: 'khoi-phuc-mac-dinh'; soThayDoi: number };

interface HangTangAccordionProps {
  tg: TangTrongMoHinh;
  vungLienKetTang: VungLienKetTang3D[];
  dangMo: boolean;
  dangHover: boolean;
  mucTangAccordionRefs: MutableRefObject<Map<number, HTMLDivElement>>;
  registerRow: (key: number, el: HTMLElement | null) => void;
  registerBody: (key: number, el: HTMLElement | null) => void;
  onHoverTang: (thuTu: number | null) => void;
  onToggleTang: (thuTu: number) => void;
  onVaoSanTang: (thuTu: number) => void;
  onVaoGocPhong: (
    khoa: KhoaTrongMoHinh,
    phongId?: string | null,
    mayId?: string | null,
    tangNguon?: number | null,
  ) => void;
  onPrefetchKhoa: (khoaId: string) => void;
}

/**
 * Một hàng tầng độc lập được memo hóa riêng: khi hover hoặc mở/đóng 1 tầng,
 * 10 tầng còn lại không phải re-render; danh sách phòng con chỉ dựng khi tầng từng được mở
 * nhưng vẫn giữ nguyên DOM sau khi mở để useFlipAccordion trượt thoát GPU mượt 100%.
 */
const HangTangAccordion3D = memo(function HangTangAccordion3D({
  tg,
  vungLienKetTang,
  dangMo,
  dangHover,
  mucTangAccordionRefs,
  registerRow,
  registerBody,
  onHoverTang,
  onToggleTang,
  onVaoSanTang,
  onVaoGocPhong,
  onPrefetchKhoa,
}: HangTangAccordionProps) {
  const [daTungMo, setDaTungMo] = useState(dangMo);
  if (dangMo && !daTungMo) {
    setDaTungMo(true);
  }

  const meta = MO_TA_TANG_3D[tg.thuTu];
  const coCanhBao = tg.huHong > 0 || tg.dangSuaChua > 0;
  const khongGianThem = meta?.khongGianThem ?? [];
  const soDonViTang = tg.khoaList.length + vungLienKetTang.length;
  const tongMucTang = soDonViTang + khongGianThem.length;
  const triggerId = `bv3d-tang-trigger-${tg.thuTu}`;
  const panelId = `bv3d-tang-panel-${tg.thuTu}`;

  return (
    <div
      ref={(el) => {
        if (el) mucTangAccordionRefs.current.set(tg.thuTu, el);
        else mucTangAccordionRefs.current.delete(tg.thuTu);
        registerRow(tg.thuTu, el);
      }}
      className="relative rounded-[var(--radius-4)] has-[>.mac-floor-row-header>.mac-floor-trigger:focus-visible]:outline-2 has-[>.mac-floor-row-header>.mac-floor-trigger:focus-visible]:outline-offset-[-2px] has-[>.mac-floor-row-header>.mac-floor-trigger:focus-visible]:outline-[var(--primary)]"
    >
      <div className="mac-floor-row-header relative flex items-center">
        <button
          id={triggerId}
          type="button"
          aria-expanded={dangMo}
          aria-controls={panelId}
          title={meta?.nhanCallout ?? tg.tenTang}
          onMouseEnter={() => onHoverTang(tg.thuTu)}
          onMouseLeave={() => onHoverTang(null)}
          onClick={() => onToggleTang(tg.thuTu)}
          className="mac-floor-trigger group/row relative flex h-11 md:h-10 xl:h-10 min-w-0 flex-1 items-center justify-between gap-2 rounded-[var(--radius-4)] px-2.5 text-left text-[length:var(--text-button-lg)] cursor-pointer focus-visible:outline-none"
        >
          <span
            aria-hidden="true"
            className={cn(
              'mac-floor-row-pill pointer-events-none absolute inset-0 rounded-[var(--radius-4)]',
              dangMo
                ? 'mac-floor-row-pill--open bg-[var(--primary-soft)] opacity-0 [@media(hover:hover)_and_(pointer:fine)]:group-hover/row:opacity-100 group-active/row:opacity-100'
                : dangHover
                  ? 'bg-[var(--bg-subtle)] opacity-100'
                  : 'bg-[var(--bg-subtle)] opacity-0 [@media(hover:hover)_and_(pointer:fine)]:group-hover/row:opacity-100 group-active/row:bg-[var(--bg-subtle-hover)] group-active/row:opacity-100',
            )}
          />
          <span className="relative z-10 flex min-w-0 items-center gap-2.5">
            <ChevronRight
              aria-hidden="true"
              className={cn(
                'mac-floor-chevron h-[17px] w-[17px] shrink-0 transition-[transform,color] duration-[var(--duration-accordion)] ease-[var(--ease-panel)]',
                dangMo ? 'rotate-90 text-[var(--primary)]' : 'text-[var(--text-primary)] opacity-75',
              )}
            />
            <span
              className={cn(
                'truncate text-[length:var(--text-button-lg)] font-medium transition-colors duration-[var(--duration-fast)] ease-[var(--ease-out)]',
                dangMo ? 'text-[var(--primary)]' : 'text-[var(--text-primary)]',
              )}
            >
              {tg.tenTang}
            </span>
          </span>
          {coCanhBao ? (
            <span
              className={cn(
                'mac-floor-row-summary relative z-10 flex shrink-0 items-center',
                dangMo && 'mac-floor-row-summary--open',
              )}
            >
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{
                  backgroundColor: tg.huHong > 0 ? 'var(--error)' : 'var(--warning)',
                }}
              />
            </span>
          ) : null}
        </button>

        <div
          data-open={dangMo ? 'true' : 'false'}
          aria-hidden={!dangMo}
          inert={!dangMo}
          className="mac-floor-row-action absolute right-0 top-1/2 z-20"
        >
          <NavIconButton
            huong="tien"
            nhan={`Mở mặt bằng ${tg.tenTang}`}
            onClick={() => onVaoSanTang(tg.thuTu)}
            variant="ghost"
            size="md"
            tooltipSide="left"
            className="h-11 w-11 md:h-9 md:w-9 xl:h-9 xl:w-9"
          />
        </div>
      </div>

      <div
        id={panelId}
        ref={(el) => registerBody(tg.thuTu, el)}
        role="region"
        aria-labelledby={triggerId}
        aria-hidden={!dangMo}
        inert={!dangMo}
        className={cn(dangMo ? 'relative' : 'hidden')}
      >
        {daTungMo ? (
          <div className="pb-1.5 pt-0.5">
            {tongMucTang > 0 ? (
              <div className="relative ml-[18px] space-y-0.5 pl-2.5 before:pointer-events-none before:absolute before:bottom-1.5 before:left-0 before:top-1.5 before:w-[1.5px] before:rounded-full before:bg-[color-mix(in_srgb,var(--primary)_34%,transparent)] before:content-['']">
                {tg.khoaList.map((kp) => (
                  <button
                    key={kp.id}
                    type="button"
                    title={boGhiChuNgoac(kp.tenKhoaPhong)}
                    onMouseEnter={() => onPrefetchKhoa(kp.id)}
                    onPointerDown={() => onPrefetchKhoa(kp.id)}
                    onClick={() => onVaoGocPhong(kp)}
                    className="mac-btn-glass-press flex min-h-[44px] md:min-h-[40px] xl:min-h-[38px] w-full items-center justify-between gap-2 rounded-[var(--radius-4)] pl-2 pr-2.5 py-1.5 text-left text-[length:var(--text-field)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)] active:bg-[var(--bg-subtle-hover)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)]"
                  >
                    <span className="flex min-w-0 flex-1 items-center gap-1.5 font-medium text-[var(--text-primary)]">
                      {kp.huHong > 0 || kp.dangSuaChua > 0 ? (
                        <StatusDot color={layMauTrangThaiDonVi(kp)} />
                      ) : null}
                      <span className="truncate">{rutGonTenKhoa(kp.tenKhoaPhong)}</span>
                    </span>
                    <span className="shrink-0 font-mono text-[length:var(--text-body)] font-medium tabular-nums text-[var(--text-primary)] opacity-75">
                      {dinhDangSo(kp.tongMayTinh)}
                    </span>
                  </button>
                ))}
                {vungLienKetTang.map((lk) => (
                  <button
                    key={lk.id}
                    type="button"
                    title={lk.tenHienThi}
                    onMouseEnter={() => onPrefetchKhoa(lk.khoaGoc.id)}
                    onPointerDown={() => onPrefetchKhoa(lk.khoaGoc.id)}
                    onClick={() => onVaoGocPhong(lk.khoaGoc, lk.phongGocId, null, tg.thuTu)}
                    className="mac-btn-glass-press flex min-h-[44px] md:min-h-[40px] xl:min-h-[38px] w-full items-center justify-between gap-2 rounded-[var(--radius-4)] pl-2 pr-2.5 py-1.5 text-left text-[length:var(--text-field)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)] active:bg-[var(--bg-subtle-hover)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)]"
                  >
                    <span className="flex min-w-0 flex-1 items-center gap-1.5 font-medium text-[var(--text-primary)]">
                      {lk.khoaGoc.huHong > 0 || lk.khoaGoc.dangSuaChua > 0 ? (
                        <StatusDot color={layMauTrangThaiDonVi(lk.khoaGoc)} />
                      ) : null}
                      <span className="truncate">{lk.tenHienThi}</span>
                    </span>
                    <span className="shrink-0 font-mono text-[length:var(--text-body)] font-medium tabular-nums text-[var(--text-primary)] opacity-75">
                      {dinhDangSo(lk.soMay)}
                    </span>
                  </button>
                ))}
                {khongGianThem.map((kg) => (
                  <div
                    key={kg.ten}
                    title={kg.ten}
                    className="flex min-h-[44px] md:min-h-[40px] xl:min-h-[38px] items-center justify-between gap-2 rounded-[var(--radius-4)] pl-2 pr-2.5 py-1.5 text-[length:var(--text-field)] font-normal text-[var(--text-primary)] opacity-65"
                  >
                    <span className="truncate">{kg.ten}</span>
                    <span className="shrink-0 font-mono text-[length:var(--text-body)] font-medium tabular-nums text-[var(--text-primary)] opacity-45">
                      —
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="ml-[18px] pl-4.5 py-1.5 text-[length:var(--text-body)] text-[var(--text-primary)] opacity-65">
                Chưa có khoa phòng
              </p>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
});

export interface ThanhQuanLyPhai3DProps {
  hienThanhPhai: boolean;
  capXem: CapXem3D;
  huongPanelPhai: HuongChuyenPanel3D;
  hienPanelLocKhoaCap1: boolean;
  khoaLoc3D: string;
  tenKhoaLocHienThi: string;
  phanBoLocTheoTang: NhomTangLoc3D[];
  tomTatLocTheoTangMap: Map<number, NhomTangLoc3D>;
  nhomLocTrenTangDangChon: NhomTangLoc3D | null;
  maKhoaLocSet: ReadonlySet<string> | null;
  khoaLocIdSet: ReadonlySet<string> | null;
  mayTinhLocKhoaLoading: boolean;
  danhSachTangDaoNguoc: TangTrongMoHinh[];
  vungLienKetTheoTangMap: Map<number, VungLienKetTang3D[]>;
  vungLienKetTangDangChon: VungLienKetTang3D[];
  khoaNgoaiList: KhoaTrongMoHinh[];
  tongMayToanVien: number;
  dangDungToanVien: number;
  tangDangChon: TangTrongMoHinh | null;
  tangDuoi: TangTrongMoHinh | null;
  tangTren: TangTrongMoHinh | null;
  tangThuTuChon: number | null;
  tangHoverThuTu: number | null;
  khuNgoaiHoverMa: string | null;
  khoaHoverId: string | null;
  khoaDinhViId: string | null;
  mucTieuDinhVi: MucTieuDinhViPhong | null;
  khoaDangChon: KhoaTrongMoHinh | null;
  laKhoaNgoaiDangChon: boolean;
  phongChonId: string | null;
  phongHieuLuc: { id: string; tenPhong: string; mayTinh: MayTinhListItem[] } | null;
  mayTinhKhoaLoading: boolean;
  banDangChon: BanMayTinh3D | null;
  danhSachBan: BanMayTinh3D[];
  chuaXacDinhViTri: MayTinhListItem[];
  mayDangDatViTri: MayTinhListItem | null;
  coTheQuanLyBoTri: boolean;
  capNhatBoTriPending: boolean;
  datLaiBoTriPending: boolean;
  soTuyChinhPhongHienTai: number;
  khongGianThemTangHienTai: ReadonlyArray<{ ten: string }>;
  danhSachTangScrollRef: MutableRefObject<HTMLDivElement | null>;
  mucTangAccordionRefs: MutableRefObject<Map<number, HTMLDivElement>>;
  accordionSetListRef: (el: HTMLDivElement | null) => void;
  accordionRegisterRow: (key: number, el: HTMLElement | null) => void;
  accordionRegisterBody: (key: number, el: HTMLElement | null) => void;
  onDongPanelCap1: () => void;
  onToggleTangCap1: (thuTu: number) => void;
  onHoverTang: (thuTu: number | null) => void;
  onHoverKhuNgoai: (ma: string | null) => void;
  onHoverKhoa: (khoaId: string | null) => void;
  onHoverMay: (mayId: string | null) => void;
  onChonKhoaLoc: (val: string) => void;
  onVeToaNha: () => void;
  onVaoSanTang: (thuTu: number, opts?: { thayThe?: boolean; khoaLocOverride?: string }) => void;
  onVaoGocPhong: (
    khoa: KhoaTrongMoHinh,
    phongId?: string | null,
    mayId?: string | null,
    tangNguon?: number | null,
  ) => void;
  onChonPhongTrenTang: (mucTieu: MucTieuDinhViPhong) => void;
  onThoatCoLapPhongTrenTang: () => void;
  onNhayToiMay: (may: MayTinhListItem) => void;
  onChonMayTrongPhong: (mayId: string) => void;
  onBatDauDatViTriMay: (may: MayTinhListItem, gocMacDinh?: number) => void;
  onHuyDatViTriMay: () => void;
  onMoXacNhanBoTri: (state: XacNhanBoTri3D) => void;
  onPrefetchKhoa: (khoaId: string) => void;
  taoMucTieuTuKhoa: (khoa: KhoaTrongMoHinh, thuTuTang: number, tenTang?: string) => MucTieuDinhViPhong;
  taoMucTieuTuLienKet: (
    lk: VungLienKetTang3D,
    tang: { thuTu: number; tenTang: string },
  ) => MucTieuDinhViPhong;
}

const NOOP = () => {};

function layPanelViewKey(p: ThanhQuanLyPhai3DProps): string | null {
  if (p.hienPanelLocKhoaCap1) return `loc:${p.khoaLoc3D}`;
  if (p.capXem === 'toa-nha' && !p.hienPanelLocKhoaCap1) return 'cap1:toa-nha';
  if (p.capXem === 'san-tang' && p.tangDangChon) return 'cap2:san-tang';
  if (p.capXem === 'goc-phong' && p.khoaDangChon) {
    return `cap3:${p.khoaDangChon.id}:${p.phongChonId ?? 'auto'}`;
  }
  return null;
}

function laySanTangFloorSignature(p: ThanhQuanLyPhai3DProps): string {
  return [
    p.tangDangChon?.thuTu ?? '',
    p.tangDangChon?.khoaList.length ?? 0,
    p.khoaLoc3D,
    p.khoaHoverId ?? '',
    p.khoaDinhViId ?? '',
    p.mucTieuDinhVi?.highlightId ?? '',
    p.mucTieuDinhVi?.tenHienThi ?? '',
    p.nhomLocTrenTangDangChon?.mayTinh.length ?? 0,
    p.vungLienKetTangDangChon.length,
    p.khongGianThemTangHienTai.length,
  ].join('|');
}

const TRAY_EASE_IN = 'cubic-bezier(0.22, 1, 0.36, 1)';
const TRAY_EASE_OUT = 'cubic-bezier(0.32, 0, 0.24, 1)';
const TRAY_IN_FALLBACK_MS = 240;
const TRAY_OUT_FALLBACK_MS = 150;
const TRAY_SWAP_FALLBACK_MS = 170;
const TRAY_REDUCED_IN_FALLBACK_MS = 140;
const TRAY_REDUCED_OUT_FALLBACK_MS = 120;

function layCheDoChuyenDongKhay(): 'full' | 'reduced' | 'none' {
  if (typeof window === 'undefined' || typeof document === 'undefined') return 'none';
  if (document.documentElement.dataset.uiLevel === '0') return 'none';
  if (
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    return 'reduced';
  }
  return 'full';
}

function docCssEasingKhay(tenBien: string, macDinh: string): string {
  if (typeof window === 'undefined') return macDinh;
  const raw = window.getComputedStyle(document.documentElement).getPropertyValue(tenBien).trim();
  return raw || macDinh;
}

function docCssMsKhay(tenBien: string, macDinh: number): number {
  if (typeof window === 'undefined') return macDinh;
  const raw = window.getComputedStyle(document.documentElement).getPropertyValue(tenBien).trim();
  if (!raw) return macDinh;
  const val = Number.parseFloat(raw);
  if (!Number.isFinite(val)) return macDinh;
  return raw.endsWith('ms') ? val : raw.endsWith('s') ? Math.round(val * 1000) : val;
}

function docTrangThaiSongKhay(el: HTMLElement): { y: number; scale: number; opacity: number } {
  const cs = window.getComputedStyle(el);
  const parsedOpacity = Number.parseFloat(cs.opacity);
  let y = 0;
  let scale = 1;
  if (cs.transform && cs.transform !== 'none') {
    try {
      const m = new DOMMatrixReadOnly(cs.transform);
      y = Number.isFinite(m.m42) ? m.m42 : 0;
      scale = Number.isFinite(m.a) && m.a > 0 ? m.a : 1;
    } catch {
      y = 0;
      scale = 1;
    }
  }
  return {
    y,
    scale,
    opacity: Number.isFinite(parsedOpacity) ? Math.max(0, Math.min(1, parsedOpacity)) : 1,
  };
}

/**
 * Khay chọn đơn vị neo ở ĐỈNH vùng Cấp 2 (Sàn tầng), ngay dưới thanh tiêu đề tầng:
 * - Khi mở: nằm trong flow bình thường phía trên danh sách → không bao giờ che khuất khoa phòng (kể cả tầng ít mục) và không bị đè góc dưới màn hình.
 * - Khi đóng: tách sang lớp `absolute top-0` trong suốt nhịp trượt rút lên (`155ms`) để danh sách phía dưới lướt FLIP GPU mượt về đỉnh không giật 0.0px.
 * - Bề mặt 2 lớp chuẩn token (`--glass-drawer-solid` lót đặc 100% + `--bg-inset` đồng bộ sắc độ xám drawer kính).
 * - Chuyển động WAAPI 3 pha ngắt mượt giữa nhịp: mở trượt nhẹ từ đỉnh xuống, đóng rút lên kèm `pointer-events: none`, đổi khoa A → B giữ khung đứng im chỉ lướt tiêu đề.
 */
function KhayChonDonVi3D({
  mucTieu,
  tatTuongTac,
  onDong,
  onPrefetchKhoa,
  onMoSoDoPhong,
}: {
  mucTieu: MucTieuDinhViPhong | null;
  tatTuongTac: boolean;
  onDong: () => void;
  onPrefetchKhoa: (khoaId: string) => void;
  onMoSoDoPhong: (mucTieu: MucTieuDinhViPhong) => void;
}) {
  const open = Boolean(mucTieu);
  const [renderState, setRenderState] = useState<{
    mounted: boolean;
    latched: MucTieuDinhViPhong | null;
  }>(() => ({
    mounted: open,
    latched: mucTieu,
  }));

  if (mucTieu && (!renderState.mounted || renderState.latched !== mucTieu)) {
    setRenderState({ mounted: true, latched: mucTieu });
  } else if (
    !mucTieu &&
    renderState.mounted &&
    (tatTuongTac || layCheDoChuyenDongKhay() === 'none')
  ) {
    setRenderState({ mounted: false, latched: null });
  }

  const trayRef = useRef<HTMLDivElement | null>(null);
  const titleRef = useRef<HTMLHeadingElement | null>(null);
  const trayAnimRef = useRef<Animation | null>(null);
  const titleAnimRef = useRef<Animation | null>(null);
  const exitTimerRef = useRef<number | null>(null);
  const prevOpenRef = useRef<boolean>(false);
  const prevHighlightIdRef = useRef<string | null>(mucTieu?.highlightId ?? null);

  const huyTrayAnim = useCallback(() => {
    if (exitTimerRef.current !== null) {
      window.clearTimeout(exitTimerRef.current);
      exitTimerRef.current = null;
    }
    if (trayAnimRef.current) {
      try {
        trayAnimRef.current.cancel();
      } catch {
        // Bỏ qua nếu đã kết thúc
      }
      trayAnimRef.current = null;
    }
  }, []);

  const huyTitleAnim = useCallback(() => {
    if (titleAnimRef.current) {
      try {
        titleAnimRef.current.cancel();
      } catch {
        // Bỏ qua nếu đã kết thúc
      }
      titleAnimRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      huyTrayAnim();
      huyTitleAnim();
    };
  }, [huyTitleAnim, huyTrayAnim]);

  // Chạy WAAPI mở / đóng từ đỉnh ngắt tức thì (chỉ khi không thuộc lớp đang thoát của MacViewStack)
  useLayoutEffect(() => {
    const el = trayRef.current;
    const wasOpen = prevOpenRef.current;
    prevOpenRef.current = open;

    if (tatTuongTac) {
      huyTrayAnim();
      return;
    }

    if (!renderState.mounted || !el) {
      huyTrayAnim();
      return;
    }

    const cheDo = layCheDoChuyenDongKhay();
    if (cheDo === 'none' || typeof el.animate !== 'function') {
      huyTrayAnim();
      el.style.willChange = '';
      if (!open) {
        exitTimerRef.current = window.setTimeout(() => {
          exitTimerRef.current = null;
          setRenderState((prev) => (prev.mounted ? { mounted: false, latched: null } : prev));
        }, 0);
      }
      return;
    }

    const isReduced = cheDo === 'reduced';
    const dangChay =
      trayAnimRef.current !== null &&
      (trayAnimRef.current.playState === 'running' || trayAnimRef.current.pending);
    const livePose = dangChay ? docTrangThaiSongKhay(el) : null;
    huyTrayAnim();

    if (open && (!wasOpen || livePose !== null)) {
      const startY = livePose ? livePose.y : isReduced ? 0 : -14;
      const startScale = livePose ? livePose.scale : isReduced ? 1 : 0.975;
      const startOpacity = livePose ? livePose.opacity : 0;
      const ratio = livePose ? Math.max(0.5, 1 - startOpacity * 0.45) : 1;
      const baseInMs = isReduced
        ? docCssMsKhay('--duration-reduced-in', TRAY_REDUCED_IN_FALLBACK_MS)
        : docCssMsKhay('--duration-panel', TRAY_IN_FALLBACK_MS);
      const duration = Math.round(baseInMs * ratio);
      const easeIn = docCssEasingKhay('--ease-panel', TRAY_EASE_IN);

      el.style.willChange = isReduced ? 'opacity' : 'transform, opacity';
      const frames: Keyframe[] = isReduced
        ? [{ opacity: startOpacity }, { opacity: 1 }]
        : [
            {
              transform: `translate3d(0, ${startY.toFixed(2)}px, 0) scale(${startScale.toFixed(4)})`,
              opacity: startOpacity,
              offset: 0,
            },
            {
              opacity: 1,
              offset: 0.48,
            },
            { transform: 'translate3d(0, 0, 0) scale(1)', opacity: 1, offset: 1 },
          ];
      const anim = el.animate(frames, { duration, easing: easeIn, fill: 'backwards' });
      trayAnimRef.current = anim;

      const finishIn = () => {
        if (trayAnimRef.current !== anim) return;
        trayAnimRef.current = null;
        try {
          anim.cancel();
        } catch {
          // Bỏ qua
        }
        el.style.willChange = '';
      };
      exitTimerRef.current = window.setTimeout(finishIn, duration + 90);
      void anim.finished.then(finishIn).catch(() => undefined);
    } else if (!open && wasOpen) {
      const startY = livePose ? livePose.y : 0;
      const startScale = livePose ? livePose.scale : 1;
      const startOpacity = livePose ? livePose.opacity : 1;
      const baseOutMs = isReduced
        ? docCssMsKhay('--duration-reduced', TRAY_REDUCED_OUT_FALLBACK_MS)
        : docCssMsKhay('--duration-fast', TRAY_OUT_FALLBACK_MS);
      const duration = Math.max(
        55,
        Math.round(baseOutMs * Math.max(0.45, startOpacity)),
      );
      const easeOut = docCssEasingKhay('--ease-panel-out', TRAY_EASE_OUT);

      el.style.willChange = isReduced ? 'opacity' : 'transform, opacity';
      const frames: Keyframe[] = isReduced
        ? [{ opacity: startOpacity }, { opacity: 0 }]
        : [
            {
              transform: `translate3d(0, ${startY.toFixed(2)}px, 0) scale(${startScale.toFixed(4)})`,
              opacity: startOpacity,
              offset: 0,
            },
            {
              opacity: 0,
              offset: 0.78,
            },
            { transform: 'translate3d(0, -10px, 0) scale(0.98)', opacity: 0, offset: 1 },
          ];
      const anim = el.animate(frames, { duration, easing: easeOut, fill: 'forwards' });
      trayAnimRef.current = anim;

      let settled = false;
      const finishOut = () => {
        if (settled) return;
        settled = true;
        if (trayAnimRef.current !== anim) return;
        trayAnimRef.current = null;
        if (exitTimerRef.current !== null) {
          window.clearTimeout(exitTimerRef.current);
          exitTimerRef.current = null;
        }
        el.style.willChange = '';
        setRenderState({ mounted: false, latched: null });
      };
      exitTimerRef.current = window.setTimeout(finishOut, duration + 85);
      void anim.finished.then(finishOut).catch(() => {
        // Bị hủy khi người dùng chọn ngay mục mới lúc khay đang đóng
      });
    }
  }, [huyTrayAnim, open, renderState.mounted, tatTuongTac]);

  // Khi khay ĐANG MỞ và người dùng chuyển từ Khoa A sang Khoa B: giữ khung vỏ đứng im 100%, chỉ lướt mượt tiêu đề
  const currentHighlightId = mucTieu?.highlightId ?? null;
  useLayoutEffect(() => {
    const prevId = prevHighlightIdRef.current;
    prevHighlightIdRef.current = currentHighlightId;

    if (
      tatTuongTac ||
      !open ||
      !prevId ||
      !currentHighlightId ||
      prevId === currentHighlightId
    ) {
      return;
    }

    const titleEl = titleRef.current;
    const cheDo = layCheDoChuyenDongKhay();
    if (!titleEl || cheDo === 'none' || typeof titleEl.animate !== 'function') return;

    huyTitleAnim();
    const isReduced = cheDo === 'reduced';
    const easeIn = docCssEasingKhay('--ease-panel', TRAY_EASE_IN);
    const frames: Keyframe[] = isReduced
      ? [{ opacity: 0.35 }, { opacity: 1 }]
      : [
          { opacity: 0.25, transform: 'translate3d(0, -5px, 0)' },
          { opacity: 1, transform: 'translate3d(0, 0, 0)' },
        ];
    const swapMs = isReduced
      ? docCssMsKhay('--duration-reduced', TRAY_REDUCED_OUT_FALLBACK_MS)
      : docCssMsKhay('--duration-tab-fade', TRAY_SWAP_FALLBACK_MS);
    const anim = titleEl.animate(frames, {
      duration: swapMs,
      easing: easeIn,
      fill: 'backwards',
    });
    titleAnimRef.current = anim;
    void anim.finished
      .then(() => {
        if (titleAnimRef.current === anim) {
          titleAnimRef.current = null;
          try {
            anim.cancel();
          } catch {
            // Bỏ qua
          }
        }
      })
      .catch(() => undefined);
  }, [currentHighlightId, huyTitleAnim, open, tatTuongTac]);

  const item = open ? mucTieu : renderState.latched;
  if (!renderState.mounted || !item) return null;

  const dangDong = !open;

  return (
    <div
      ref={trayRef}
      data-bv3d-selection-tray="true"
      data-open={open ? 'true' : 'false'}
      aria-hidden={dangDong || undefined}
      inert={dangDong || tatTuongTac || undefined}
      className={cn(
        'z-20 origin-top rounded-[var(--radius-8)] bg-[var(--glass-drawer-solid)] shadow-[var(--shadow-popover)]',
        dangDong
          ? 'pointer-events-none absolute inset-x-0 top-0'
          : 'relative mb-2.5 shrink-0',
        tatTuongTac && 'pointer-events-none',
      )}
    >
      <div className="space-y-3 rounded-[var(--radius-8)] bg-[var(--bg-inset)] p-3.5">
        <div className="flex items-start justify-between gap-2">
          <h3
            ref={titleRef}
            title={item.tenHienThi}
            className="min-w-0 flex-1 line-clamp-2 text-[length:var(--text-field)] font-semibold leading-snug text-[var(--text-primary)]"
          >
            {item.tenHienThi}
          </h3>
          <button
            type="button"
            aria-label="Bỏ chọn"
            title="Bỏ chọn (Esc)"
            onClick={tatTuongTac || dangDong ? NOOP : onDong}
            className="mac-close-btn -mb-1 -mr-1.5 -mt-1.5"
          >
            <X aria-hidden="true" />
          </button>
        </div>
        <Button
          type="button"
          size="sm"
          onMouseEnter={() => !tatTuongTac && !dangDong && onPrefetchKhoa(item.khoa.id)}
          onPointerDown={() => !tatTuongTac && !dangDong && onPrefetchKhoa(item.khoa.id)}
          onClick={() => !tatTuongTac && !dangDong && onMoSoDoPhong(item)}
          className="w-full text-[length:var(--text-body)]"
        >
          Mở sơ đồ phòng
        </Button>
      </div>
    </div>
  );
}

/**
 * Nội dung 1 tầng ở Cấp 2 (Sàn tầng):
 * - Khay chọn đơn vị hiện ngay phía trên danh sách khoa phòng, phối hợp FLIP GPU (`translate3d`) trên danh sách
 *   để mọi hàng lướt xuống/lên đồng nhịp 1:1 với khay (0.0px giật ở frame đầu, kể cả khi cắt giữa nhịp hay đổi tiêu đề 1↔2 dòng).
 * - Không che khuất bất kỳ dòng khoa phòng nào và không xung đột vùng góc dưới màn hình.
 */
function NoiDungSanTang3D({
  fp,
  tatTuongTac,
}: {
  fp: ThanhQuanLyPhai3DProps;
  tatTuongTac: boolean;
}) {
  const tangView = fp.tangDangChon;
  const listScrollRef = useRef<HTMLDivElement | null>(null);
  const rowRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const listAnimRef = useRef<Animation | null>(null);
  const listTimerRef = useRef<number | null>(null);
  const prevListOffsetTopRef = useRef<number | null>(null);
  const mucTieuHienTai =
    tangView && fp.mucTieuDinhVi && fp.mucTieuDinhVi.thuTuTang === tangView.thuTu
      ? fp.mucTieuDinhVi
      : null;

  const focusedId = mucTieuHienTai?.highlightId ?? null;
  const focusedTitle = mucTieuHienTai?.tenHienThi ?? '';
  const trayOpen = Boolean(mucTieuHienTai);

  const huyListAnim = useCallback(() => {
    if (listTimerRef.current !== null) {
      window.clearTimeout(listTimerRef.current);
      listTimerRef.current = null;
    }
    if (listAnimRef.current) {
      try {
        listAnimRef.current.cancel();
      } catch {
        // Bỏ qua nếu đã kết thúc
      }
      listAnimRef.current = null;
    }
    const listEl = listScrollRef.current;
    if (listEl) {
      listEl.style.willChange = '';
      listEl.style.marginBottom = '';
    }
  }, []);

  useEffect(() => huyListAnim, [huyListAnim]);

  // Đồng bộ FLIP GPU 1:1 cho danh sách bên dưới mỗi khi khay trên mở, đóng hoặc thay đổi chiều cao (1↔2 dòng tiêu đề)
  useLayoutEffect(() => {
    const listEl = listScrollRef.current;
    if (!listEl) return;

    const nextLayoutTop = listEl.offsetTop;
    const prevLayoutTop = prevListOffsetTopRef.current;

    if (tatTuongTac || prevLayoutTop === null) {
      prevListOffsetTopRef.current = nextLayoutTop;
      huyListAnim();
      return;
    }

    const cheDo = layCheDoChuyenDongKhay();
    if (cheDo !== 'full' || typeof listEl.animate !== 'function') {
      prevListOffsetTopRef.current = nextLayoutTop;
      huyListAnim();
      return;
    }

    const dangChay =
      listAnimRef.current !== null &&
      (listAnimRef.current.playState === 'running' || listAnimRef.current.pending);
    const liveY = dangChay ? docTrangThaiSongKhay(listEl).y : 0;
    const prevVisualTop = prevLayoutTop + liveY;
    const deltaY = prevVisualTop - nextLayoutTop;
    prevListOffsetTopRef.current = nextLayoutTop;

    if (Math.abs(deltaY) < 0.75) {
      if (!dangChay) huyListAnim();
      return;
    }

    huyListAnim();

    const opening = deltaY < 0;
    const isHeightSwap = trayOpen && prevLayoutTop > 0;
    const duration = isHeightSwap
      ? docCssMsKhay('--duration-tab-fade', TRAY_SWAP_FALLBACK_MS)
      : opening
        ? docCssMsKhay('--duration-panel', TRAY_IN_FALLBACK_MS)
        : docCssMsKhay('--duration-fast', TRAY_OUT_FALLBACK_MS);
    const easing = isHeightSwap
      ? docCssEasingKhay('--ease-panel', TRAY_EASE_IN)
      : opening
        ? docCssEasingKhay('--ease-panel', TRAY_EASE_IN)
        : docCssEasingKhay('--ease-panel-out', TRAY_EASE_OUT);

    // Khi mở khay phía trên, bù tạm margin-bottom âm đúng bằng |deltaY| trong lúc trượt để giữ trọn các hàng gần mép đáy không bị cắt đột ngột ở frame 0
    if (opening) {
      listEl.style.marginBottom = `${Math.round(deltaY)}px`;
    }
    listEl.style.willChange = 'transform';

    const anim = listEl.animate(
      [
        { transform: `translate3d(0, ${deltaY.toFixed(2)}px, 0)` },
        { transform: 'translate3d(0, 0, 0)' },
      ],
      { duration, easing, fill: 'backwards' },
    );
    listAnimRef.current = anim;

    const finishList = () => {
      if (listAnimRef.current !== anim) return;
      listAnimRef.current = null;
      if (listTimerRef.current !== null) {
        window.clearTimeout(listTimerRef.current);
        listTimerRef.current = null;
      }
      try {
        anim.cancel();
      } catch {
        // Bỏ qua
      }
      listEl.style.willChange = '';
      listEl.style.marginBottom = '';
    };
    listTimerRef.current = window.setTimeout(finishList, duration + 90);
    void anim.finished.then(finishList).catch(() => undefined);
  }, [focusedId, focusedTitle, huyListAnim, tatTuongTac, trayOpen]);

  // Nếu hàng vừa chọn ở sát đáy tầng dài bị khuất khi khay trên chiếm chỗ, tự cuộn nhẹ vừa đủ để thấy trọn hàng
  useLayoutEffect(() => {
    if (tatTuongTac || !focusedId) return;
    const listEl = listScrollRef.current;
    const rowEl = rowRefs.current.get(focusedId);
    if (!listEl || !rowEl) return;

    const marginBottomComp = Math.abs(Number.parseFloat(listEl.style.marginBottom) || 0);
    const finalClientHeight = Math.max(80, listEl.clientHeight - marginBottomComp);
    if (listEl.scrollHeight <= finalClientHeight + 2) return;

    const rowTop = rowEl.offsetTop;
    const rowBottom = rowTop + rowEl.offsetHeight;
    const visibleTop = listEl.scrollTop;
    const visibleBottom = visibleTop + finalClientHeight;

    if (rowBottom > visibleBottom - 4) {
      const delta = Math.ceil(rowBottom - visibleBottom + 8);
      const giamChuyenDong = layCheDoChuyenDongKhay() !== 'full';
      listEl.scrollBy({
        top: delta,
        behavior: giamChuyenDong ? 'auto' : 'smooth',
      });
    } else if (rowTop < visibleTop + 4) {
      const delta = Math.floor(rowTop - visibleTop - 4);
      const giamChuyenDong = layCheDoChuyenDongKhay() !== 'full';
      listEl.scrollBy({
        top: delta,
        behavior: giamChuyenDong ? 'auto' : 'smooth',
      });
    }
  }, [focusedId, tatTuongTac]);

  const handleMoSoDoPhong = useCallback(
    (item: MucTieuDinhViPhong) => {
      fp.onVaoGocPhong(item.khoa, item.phongId, null, item.thuTuTang);
    },
    [fp],
  );

  if (!tangView) return null;

  const khoaHienThi = tangView.khoaList.filter(
    (kp) => !fp.maKhoaLocSet || fp.maKhoaLocSet.has(kp.maKhoaPhong),
  );
  const lienKetHienThi = fp.vungLienKetTangDangChon.filter(
    (lk) =>
      !fp.maKhoaLocSet ||
      fp.maKhoaLocSet.has(lk.ma) ||
      fp.maKhoaLocSet.has(lk.khoaGoc.maKhoaPhong),
  );
  const coDonViTrenTang = khoaHienThi.length > 0 || lienKetHienThi.length > 0;

  return (
    <div className="relative flex min-h-0 flex-1 flex-col">
      <KhayChonDonVi3D
        mucTieu={mucTieuHienTai}
        tatTuongTac={tatTuongTac}
        onDong={fp.onThoatCoLapPhongTrenTang}
        onPrefetchKhoa={fp.onPrefetchKhoa}
        onMoSoDoPhong={handleMoSoDoPhong}
      />

      <div
        ref={listScrollRef}
        data-bv3d-floor-list="true"
        className="relative z-10 -ml-1 -mr-2 max-h-[500px] min-h-0 flex-1 space-y-1 overflow-y-auto overscroll-contain py-0.5 pl-1 pr-2 xl:max-h-none"
      >
        {khoaHienThi.map((kp) => {
          const isHover = !tatTuongTac && fp.khoaHoverId === kp.id;
          const isFocused = fp.khoaDinhViId === kp.id;
          const soMayHienThi =
            fp.maKhoaLocSet && kp.maKhoaPhong === 'PCNTT' && tangView.thuTu === 2
              ? (fp.tomTatLocTheoTangMap
                  .get(2)
                  ?.donVi.find((d) => d.id === kp.id)?.soMay ??
                Math.max(1, kp.tongMayTinh - 3))
              : fp.maKhoaLocSet && kp.maKhoaPhong === 'QTM' && tangView.thuTu === 7
                ? (fp.tomTatLocTheoTangMap.get(7)?.soMay ?? kp.tongMayTinh)
                : kp.maKhoaPhong === 'PTCKT' && tangView.thuTu === 2
                  ? Math.max(
                      1,
                      kp.tongMayTinh -
                        kp.phongLamViec
                          .filter((p) => p.tenPhong.toLowerCase().includes('quầy thu'))
                          .reduce((acc, p) => acc + p.soMayTheoCay, 0),
                    )
                  : kp.tongMayTinh;
          return (
            <button
              key={kp.id}
              ref={(el) => {
                if (el) rowRefs.current.set(kp.id, el);
                else rowRefs.current.delete(kp.id);
              }}
              type="button"
              data-bv3d-floor-row={kp.id}
              onMouseEnter={() => {
                if (tatTuongTac) return;
                fp.onHoverKhoa(kp.id);
                fp.onPrefetchKhoa(kp.id);
              }}
              onMouseLeave={() => !tatTuongTac && fp.onHoverKhoa(null)}
              onPointerDown={() => !tatTuongTac && fp.onPrefetchKhoa(kp.id)}
              onClick={() =>
                !tatTuongTac &&
                fp.onChonPhongTrenTang(
                  fp.taoMucTieuTuKhoa(kp, tangView.thuTu, tangView.tenTang),
                )
              }
              className={cn(
                'mac-btn-glass-press flex min-h-[44px] xl:min-h-[42px] w-full items-center justify-between gap-2.5 rounded-[var(--radius-4)] px-3 py-2 text-left transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)]',
                isFocused
                  ? 'bg-[var(--primary-soft)]'
                  : isHover
                    ? 'bg-[var(--bg-subtle)]'
                    : 'bg-transparent [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)] active:bg-[var(--bg-subtle-hover)]',
              )}
            >
              <div className="flex min-w-0 items-center gap-2">
                {kp.huHong > 0 || kp.dangSuaChua > 0 ? (
                  <StatusDot color={layMauTrangThaiDonVi(kp)} />
                ) : null}
                <p
                  className={cn(
                    'truncate text-[length:var(--text-field)] font-medium',
                    isFocused ? 'text-[var(--primary)]' : 'text-[var(--text-primary)]',
                  )}
                >
                  {rutGonTenKhoa(kp.tenKhoaPhong)}
                </p>
              </div>
              <span
                className={cn(
                  'shrink-0 font-mono text-[length:var(--text-body)] font-medium tabular-nums transition-colors',
                  isFocused ? 'text-[var(--primary)]' : 'text-[var(--text-primary)] opacity-75',
                )}
              >
                {dinhDangSo(soMayHienThi)}
              </span>
            </button>
          );
        })}

        {lienKetHienThi.map((lk) => {
          const isHover = !tatTuongTac && fp.khoaHoverId === lk.id;
          const isFocused = fp.khoaDinhViId === lk.id;
          return (
            <button
              key={lk.id}
              ref={(el) => {
                if (el) rowRefs.current.set(lk.id, el);
                else rowRefs.current.delete(lk.id);
              }}
              type="button"
              data-bv3d-floor-row={lk.id}
              onMouseEnter={() => {
                if (tatTuongTac) return;
                fp.onHoverKhoa(lk.id);
                fp.onPrefetchKhoa(lk.khoaGoc.id);
              }}
              onMouseLeave={() => !tatTuongTac && fp.onHoverKhoa(null)}
              onPointerDown={() => !tatTuongTac && fp.onPrefetchKhoa(lk.khoaGoc.id)}
              onClick={() =>
                !tatTuongTac &&
                fp.onChonPhongTrenTang(fp.taoMucTieuTuLienKet(lk, tangView))
              }
              className={cn(
                'mac-btn-glass-press flex min-h-[44px] xl:min-h-[42px] w-full items-center justify-between gap-2.5 rounded-[var(--radius-4)] px-3 py-2 text-left transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)]',
                isFocused
                  ? 'bg-[var(--primary-soft)]'
                  : isHover
                    ? 'bg-[var(--bg-subtle)]'
                    : 'bg-transparent [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)] active:bg-[var(--bg-subtle-hover)]',
              )}
            >
              <div className="flex min-w-0 items-center gap-2">
                {lk.khoaGoc.huHong > 0 || lk.khoaGoc.dangSuaChua > 0 ? (
                  <StatusDot color={layMauTrangThaiDonVi(lk.khoaGoc)} />
                ) : null}
                <p
                  className={cn(
                    'truncate text-[length:var(--text-field)] font-medium',
                    isFocused ? 'text-[var(--primary)]' : 'text-[var(--text-primary)]',
                  )}
                >
                  {lk.tenHienThi}
                </p>
              </div>
              <span
                className={cn(
                  'shrink-0 font-mono text-[length:var(--text-body)] font-medium tabular-nums transition-colors',
                  isFocused ? 'text-[var(--primary)]' : 'text-[var(--text-primary)] opacity-75',
                )}
              >
                {dinhDangSo(lk.soMay)}
              </span>
            </button>
          );
        })}

        {fp.maKhoaLocSet ? (
          !coDonViTrenTang ? (
            fp.nhomLocTrenTangDangChon && fp.nhomLocTrenTangDangChon.mayTinh.length > 0 ? (
              <div className="space-y-0.5 pt-1">
                <p className="px-3 pb-1 text-[length:var(--text-body)] font-medium text-[var(--text-primary)]">
                  Máy tính tại {tangView.tenTang}
                </p>
                {fp.nhomLocTrenTangDangChon.mayTinh.map(({ may, viTriNgan }) => (
                  <button
                    key={may.id}
                    type="button"
                    title={
                      viTriNgan
                        ? `${boGhiChuNgoac(may.tenMay)} — ${viTriNgan}`
                        : boGhiChuNgoac(may.tenMay)
                    }
                    onMouseEnter={() => !tatTuongTac && fp.onPrefetchKhoa(may.khoaPhongId)}
                    onPointerDown={() => !tatTuongTac && fp.onPrefetchKhoa(may.khoaPhongId)}
                    onClick={() => !tatTuongTac && fp.onNhayToiMay(may)}
                    className="mac-btn-glass-press flex min-h-[44px] xl:min-h-[40px] w-full items-center justify-between gap-2 rounded-[var(--radius-4)] bg-transparent px-3 py-1.5 text-left text-[length:var(--text-field)] transition-colors [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)]"
                  >
                    <span className="flex min-w-0 flex-1 items-center gap-2 font-medium text-[var(--text-primary)]">
                      {may.trangThai === TRANG_THAI_TAI_SAN.HU_HONG ||
                      may.trangThai === TRANG_THAI_TAI_SAN.DANG_SUA_CHUA ? (
                        <StatusDot color={layMauTrangThaiMay(may.trangThai)} />
                      ) : null}
                      <span className="truncate">{boGhiChuNgoac(may.tenMay)}</span>
                    </span>
                  </button>
                ))}
              </div>
            ) : !fp.nhomLocTrenTangDangChon ? (
              <div className="space-y-2.5 rounded-[var(--radius-8)] bg-[var(--bg-inset)] p-3.5 text-[length:var(--text-body)] text-[var(--text-primary)]">
                <p>Không có máy tính tại {tangView.tenTang}.</p>
                {fp.phanBoLocTheoTang.some((g) => g.thuTu >= 0) ? (
                  <div className="flex flex-wrap gap-1.5">
                    {fp.phanBoLocTheoTang
                      .filter((g) => g.thuTu >= 0)
                      .map((g) => (
                        <button
                          key={g.thuTu}
                          type="button"
                          onClick={() =>
                            !tatTuongTac && fp.onVaoSanTang(g.thuTu, { thayThe: true })
                          }
                          className="mac-btn-glass-press inline-flex min-h-[32px] items-center rounded-full bg-[var(--bg-surface)] px-3 text-[length:var(--text-label)] font-medium text-[var(--text-primary)] shadow-[var(--shadow-subtle)] transition-colors [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-surface-hover)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
                        >
                          {g.tenTang} · {dinhDangSo(g.soMay)} máy
                        </button>
                      ))}
                  </div>
                ) : null}
              </div>
            ) : null
          ) : null
        ) : (
          fp.khongGianThemTangHienTai.map((kg) => (
            <div
              key={kg.ten}
              title={kg.ten}
              className="flex min-h-[44px] xl:min-h-[42px] items-center justify-between gap-2.5 rounded-[var(--radius-4)] px-3 py-2 text-left"
            >
              <p className="truncate text-[length:var(--text-field)] font-normal text-[var(--text-primary)] opacity-65">
                {kg.ten}
              </p>
              <span className="shrink-0 font-mono text-[length:var(--text-body)] font-medium tabular-nums text-[var(--text-primary)] opacity-45">
                —
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function NoiDungPanelPhai3D({
  props,
  isExiting = false,
}: {
  props: ThanhQuanLyPhai3DProps;
  isExiting?: boolean;
}) {
  const {
    capXem,
    hienPanelLocKhoaCap1,
    khoaLoc3D,
    tenKhoaLocHienThi,
    phanBoLocTheoTang,
    mayTinhLocKhoaLoading,
    danhSachTangDaoNguoc,
    vungLienKetTheoTangMap,
    khoaNgoaiList,
    tangDangChon,
    tangDuoi,
    tangTren,
    tangThuTuChon,
    tangHoverThuTu,
    khuNgoaiHoverMa,
    khoaDangChon,
    laKhoaNgoaiDangChon,
    phongHieuLuc,
    mayTinhKhoaLoading,
    banDangChon,
    danhSachBan,
    chuaXacDinhViTri,
    mayDangDatViTri,
    coTheQuanLyBoTri,
    capNhatBoTriPending,
    datLaiBoTriPending,
    soTuyChinhPhongHienTai,
    danhSachTangScrollRef,
    mucTangAccordionRefs,
    accordionSetListRef,
    accordionRegisterRow,
    accordionRegisterBody,
    onDongPanelCap1,
    onToggleTangCap1,
    onHoverTang,
    onHoverKhuNgoai,
    onHoverMay,
    onChonKhoaLoc,
    onVeToaNha,
    onVaoSanTang,
    onVaoGocPhong,
    onNhayToiMay,
    onChonMayTrongPhong,
    onBatDauDatViTriMay,
    onHuyDatViTriMay,
    onMoXacNhanBoTri,
    onPrefetchKhoa,
  } = props;

  const dummyAccordionRefs = useRef<Map<number, HTMLDivElement>>(new Map());
  const activeAccordionRefs = isExiting ? dummyAccordionRefs : mucTangAccordionRefs;
  const activeSetListRef = isExiting ? NOOP : accordionSetListRef;
  const activeRegisterRow = isExiting ? NOOP : accordionRegisterRow;
  const activeRegisterBody = isExiting ? NOOP : accordionRegisterBody;
  const handleDanhSachTangScrollRef = useCallback(
    (el: HTMLDivElement | null) => {
      if (!isExiting) {
        danhSachTangScrollRef.current = el;
      }
      activeSetListRef(el);
    },
    [activeSetListRef, danhSachTangScrollRef, isExiting],
  );
  const canXuLyToanVien =
    danhSachTangDaoNguoc.reduce((sum, tg) => sum + tg.dangSuaChua + tg.huHong, 0) +
    khoaNgoaiList.reduce((sum, kp) => sum + kp.dangSuaChua + kp.huHong, 0);

  return (
    <>
              {/* --- Cấp 1 (đang lọc cách ly 1 Khoa / Khoa nhiều tầng) --- */}
              {hienPanelLocKhoaCap1 ? (
                <div className="flex min-h-0 flex-1 flex-col gap-3">
                  <div className="-mx-1 flex h-10 shrink-0 items-center gap-2.5">
                    <NavIconButton
                      huong="lui"
                      nhan="Hiện lại toàn bộ bệnh viện"
                      phimTat="Esc"
                      onClick={() => onChonKhoaLoc('')}
                      variant="ghost"
                      size="md"
                      tooltipSide="top"
                      className="h-10 w-10 md:h-10 md:w-10 after:absolute after:-inset-0.5 after:content-[''] md:after:hidden"
                    />
                    <h2
                      title={tenKhoaLocHienThi ?? undefined}
                      className="min-w-0 flex-1 truncate text-[18px] font-semibold leading-snug tracking-[-0.02em] text-[var(--text-primary)]"
                    >
                      {tenKhoaLocHienThi}
                    </h2>
                  </div>

                  <div className="-ml-1 -mr-2 max-h-[500px] min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain py-0.5 pl-1 pr-2 xl:max-h-none">
                    {phanBoLocTheoTang.map((nhomTang) => (
                      <div key={nhomTang.thuTu} className="space-y-1">
                        <div
                          onMouseEnter={() => {
                            if (nhomTang.thuTu >= 0) onHoverTang(nhomTang.thuTu);
                          }}
                          onMouseLeave={() => onHoverTang(null)}
                          className="flex items-center justify-between gap-2 px-3 pb-0.5 pt-1"
                        >
                          <span className="min-w-0 truncate text-[length:var(--text-body)] font-medium text-[var(--text-primary)]">
                            {nhomTang.tenTang}
                          </span>
                          {nhomTang.thuTu >= 0 ? (
                            <NavIconButton
                              huong="tien"
                              nhan={`Mở mặt bằng ${nhomTang.tenTang}`}
                              onClick={() => onVaoSanTang(nhomTang.thuTu)}
                              variant="subtle"
                              size="sm"
                              tooltipSide="left"
                              className="h-8 w-8 md:h-8 md:w-8"
                            />
                          ) : null}
                        </div>

                        {mayTinhLocKhoaLoading ? (
                          <div className="space-y-1 px-1">
                            <Skeleton className="h-10 w-full" />
                            <Skeleton className="h-10 w-full" />
                          </div>
                        ) : nhomTang.mayTinh.length > 0 ? (
                          <div className="space-y-0.5">
                            {nhomTang.mayTinh.map(({ may, viTriNgan }) => (
                              <button
                                key={may.id}
                                type="button"
                                title={
                                  viTriNgan
                                    ? `${boGhiChuNgoac(may.tenMay)} — ${viTriNgan}`
                                    : boGhiChuNgoac(may.tenMay)
                                }
                                onMouseEnter={() => {
                                  if (nhomTang.thuTu >= 0) onHoverTang(nhomTang.thuTu);
                                  onPrefetchKhoa(may.khoaPhongId);
                                }}
                                onMouseLeave={() => onHoverTang(null)}
                                onPointerDown={() => onPrefetchKhoa(may.khoaPhongId)}
                                onClick={() => onNhayToiMay(may)}
                                className="mac-btn-glass-press flex min-h-[44px] xl:min-h-[40px] w-full items-center justify-between gap-2 rounded-[var(--radius-4)] bg-transparent px-3 py-1.5 text-left text-[length:var(--text-field)] transition-colors [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)]"
                              >
                                <span className="flex min-w-0 flex-1 items-center gap-2 font-medium text-[var(--text-primary)]">
                                  {may.trangThai === TRANG_THAI_TAI_SAN.HU_HONG ||
                                  may.trangThai === TRANG_THAI_TAI_SAN.DANG_SUA_CHUA ? (
                                    <StatusDot color={layMauTrangThaiMay(may.trangThai)} />
                                  ) : null}
                                  <span className="truncate">{boGhiChuNgoac(may.tenMay)}</span>
                                </span>
                              </button>
                            ))}
                          </div>
                        ) : (
                          <div className="space-y-0.5">
                            {nhomTang.donVi.map((item) => (
                              <button
                                key={item.id}
                                type="button"
                                disabled={!item.kp3D}
                                onMouseEnter={() => {
                                  if (nhomTang.thuTu >= 0) onHoverTang(nhomTang.thuTu);
                                  else onHoverKhuNgoai(item.dv.maKhoaPhong);
                                  if (item.kp3D) onPrefetchKhoa(item.kp3D.id);
                                }}
                                onMouseLeave={() => {
                                  onHoverTang(null);
                                  onHoverKhuNgoai(null);
                                }}
                                onPointerDown={() => {
                                  if (item.kp3D) onPrefetchKhoa(item.kp3D.id);
                                }}
                                onClick={() => {
                                  if (item.kp3D) {
                                    onVaoGocPhong(
                                      item.kp3D,
                                      item.phongMacDinhId,
                                      null,
                                      nhomTang.thuTu >= 0 ? nhomTang.thuTu : null,
                                    );
                                  }
                                }}
                                className="mac-btn-glass-press flex min-h-[44px] xl:min-h-[40px] w-full items-center justify-between gap-2 rounded-[var(--radius-4)] bg-transparent px-3 py-1.5 text-left text-[length:var(--text-field)] transition-colors [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)] disabled:opacity-50 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)]"
                              >
                                <span className="truncate font-medium text-[var(--text-primary)]">
                                  {item.tenHienThi}
                                </span>
                                <span className="shrink-0 font-mono text-[length:var(--text-body)] font-medium tabular-nums text-[var(--text-primary)] opacity-75">
                                  {dinhDangSo(item.soMay)}
                                </span>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  <div className="shrink-0 pt-1">
                    <Button asChild size="sm" className="w-full text-[length:var(--text-body)]">
                      <Link href={`/may-tinh?khoaPhongId=${encodeURIComponent(khoaLoc3D)}`}>
                        Xem máy tính
                      </Link>
                    </Button>
                  </div>
                </div>
              ) : null}

              {/* --- Cấp 1: Danh sách tầng accordion FLIP GPU mượt chuẩn macOS --- */}
              {capXem === 'toa-nha' && !hienPanelLocKhoaCap1 ? (
                <div className="flex min-h-0 flex-1 flex-col gap-2">
                  <div className="-mx-1 flex h-10 shrink-0 items-center gap-2.5">
                    <button
                      type="button"
                      aria-label="Đóng bảng chi tiết"
                      title="Đóng (Esc)"
                      onClick={onDongPanelCap1}
                      className="mac-close-btn shrink-0"
                    >
                      <X aria-hidden="true" />
                    </button>
                    <h2 className="min-w-0 flex-1 truncate text-[18px] font-semibold leading-snug tracking-[-0.02em] text-[var(--text-primary)]">
                      Toàn bệnh viện
                    </h2>
                    {canXuLyToanVien > 0 ? (
                      <span className="shrink-0 pr-1 text-[length:var(--text-label)] font-medium tabular-nums text-[var(--text-primary)] opacity-75">
                        {dinhDangSo(canXuLyToanVien)} cần xử lý
                      </span>
                    ) : null}
                  </div>

                  <div className="flex min-h-0 flex-1 flex-col gap-1">
                    <div
                      ref={handleDanhSachTangScrollRef}
                      className="mac-scroll-clean relative -ml-1 -mr-2 max-h-[460px] min-h-0 flex-1 space-y-0.5 overflow-x-hidden overflow-y-auto overscroll-contain pb-1 pt-0.5 pl-1 pr-2 xl:max-h-none"
                    >
                      {danhSachTangDaoNguoc.map((tg) => (
                        <HangTangAccordion3D
                          key={tg.id}
                          tg={tg}
                          vungLienKetTang={vungLienKetTheoTangMap.get(tg.thuTu) ?? EMPTY_LIEN_KET}
                          dangMo={tangDangChon?.thuTu === tg.thuTu}
                          dangHover={!isExiting && tangHoverThuTu === tg.thuTu}
                          mucTangAccordionRefs={activeAccordionRefs}
                          registerRow={activeRegisterRow}
                          registerBody={activeRegisterBody}
                          onHoverTang={isExiting ? NOOP : onHoverTang}
                          onToggleTang={isExiting ? NOOP : onToggleTangCap1}
                          onVaoSanTang={isExiting ? NOOP : onVaoSanTang}
                          onVaoGocPhong={isExiting ? NOOP : onVaoGocPhong}
                          onPrefetchKhoa={isExiting ? NOOP : onPrefetchKhoa}
                        />
                      ))}
                    </div>
                  </div>

                  {khoaNgoaiList.length > 0 ? (
                    <div className="shrink-0 space-y-0.5 border-t border-[var(--border)] pt-2.5">
                      <p className="px-2.5 text-[length:var(--text-label)] font-normal text-[var(--text-primary)] opacity-60">
                        Khu ngoài trời
                      </p>
                      {khoaNgoaiList.map((kp) => (
                        <button
                          key={kp.id}
                          type="button"
                          onMouseEnter={() => {
                            onHoverKhuNgoai(kp.maKhoaPhong);
                            onPrefetchKhoa(kp.id);
                          }}
                          onMouseLeave={() => onHoverKhuNgoai(null)}
                          onPointerDown={() => onPrefetchKhoa(kp.id)}
                          onClick={() => onVaoGocPhong(kp)}
                          className={cn(
                            'mac-btn-glass-press flex min-h-[44px] md:min-h-[40px] xl:min-h-[40px] w-full items-center justify-between gap-2 rounded-[var(--radius-4)] px-2.5 py-1.5 text-left text-[length:var(--text-field)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)]',
                            khuNgoaiHoverMa === kp.maKhoaPhong
                              ? 'bg-[var(--primary-soft)]'
                              : '[@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)]',
                          )}
                        >
                          <span className="flex min-w-0 items-center gap-1.5 font-medium text-[var(--text-primary)]">
                            {kp.huHong > 0 || kp.dangSuaChua > 0 ? (
                              <StatusDot color={layMauTrangThaiDonVi(kp)} />
                            ) : null}
                            <span className="truncate">{rutGonTenKhoa(kp.tenKhoaPhong)}</span>
                          </span>
                          <span className="shrink-0 font-mono text-[length:var(--text-body)] font-medium tabular-nums text-[var(--text-primary)] opacity-75">
                            {dinhDangSo(kp.tongMayTinh)}
                          </span>
                        </button>
                      ))}
                    </div>
                  ) : null}
                </div>
              ) : null}

              {/* --- Cấp 2: Thanh « / ↓ / ↑ cố định, chỉ nội dung tầng trượt dọc 2 lớp mượt --- */}
              {capXem === 'san-tang' && tangDangChon ? (
                <div className="flex min-h-0 flex-1 flex-col gap-3">
                  <div className="-mx-1 flex h-10 shrink-0 items-center gap-2.5">
                    <NavIconButton
                      huong="lui"
                      nhan={
                        khoaLoc3D && phanBoLocTheoTang.length >= 2
                          ? `Quay lại xem ${dinhDangSo(phanBoLocTheoTang.length)} tầng của khoa phòng đang lọc`
                          : 'Quay lại toàn bệnh viện'
                      }
                      phimTat="Esc"
                      onClick={onVeToaNha}
                      variant="ghost"
                      size="md"
                      tooltipSide="top"
                      className="h-10 w-10 md:h-10 md:w-10 after:absolute after:-inset-0.5 after:content-[''] md:after:hidden"
                    />
                    <h2
                      title={tangDangChon.tenTang}
                      className="min-w-0 flex-1 truncate text-[18px] font-semibold leading-snug tracking-[-0.02em] text-[var(--text-primary)]"
                    >
                      {tangDangChon.tenTang}
                    </h2>
                    <div className="flex shrink-0 items-center gap-0.5">
                      <NavIconButton
                        huong="xuong"
                        nhan="Xuống tầng dưới"
                        disabled={!tangDuoi}
                        onClick={() => tangDuoi && onVaoSanTang(tangDuoi.thuTu, { thayThe: true })}
                        variant="ghost"
                        size="sm"
                        tooltipSide="top"
                        className="h-9 w-9 md:h-9 md:w-9"
                      />
                      <NavIconButton
                        huong="len"
                        nhan="Lên tầng trên"
                        disabled={!tangTren}
                        onClick={() => tangTren && onVaoSanTang(tangTren.thuTu, { thayThe: true })}
                        variant="ghost"
                        size="sm"
                        tooltipSide="top"
                        className="h-9 w-9 md:h-9 md:w-9"
                      />
                    </div>
                  </div>

                  <MacViewStack
                    variant="glide"
                    activeKey={`floor:${tangDangChon.thuTu}`}
                    direction={
                      props.huongPanelPhai === 'up' || props.huongPanelPhai === 'down'
                        ? props.huongPanelPhai
                        : 'none'
                    }
                    snapshot={props}
                    snapshotSignature={laySanTangFloorSignature(props)}
                    open={!isExiting}
                    surfaceClassName=""
                    topSheetShadowClassName=""
                    className="-mx-3.5 -mt-2 -mb-4 min-h-0 flex-1"
                    layerClassName="relative gap-3 px-3.5 pt-2 pb-4"
                    safetyTimeoutMs={280}
                    renderView={(fp, { isExiting: isFloorExiting }) => (
                      <NoiDungSanTang3D fp={fp} tatTuongTac={isExiting || isFloorExiting} />
                    )}
                  />
                </div>
              ) : null}

              {/* --- Cấp 3: Thông số máy đang chọn & Danh sách máy trong phòng --- */}
              {capXem === 'goc-phong' && khoaDangChon ? (
                <div className="flex min-h-0 flex-1 flex-col gap-3">
                  {(() => {
                    const tenPhongGoc = phongHieuLuc
                      ? boGhiChuNgoac(phongHieuLuc.tenPhong)
                      : rutGonTenKhoa(khoaDangChon.tenKhoaPhong);
                    const cacPhan = tenPhongGoc
                      .split(/\s*>\s*/)
                      .map((s) => s.trim())
                      .filter(Boolean);
                    const tieuDePhong =
                      cacPhan.length > 1 &&
                      (cacPhan[0].toLowerCase() ===
                        rutGonTenKhoa(khoaDangChon.tenKhoaPhong).toLowerCase() ||
                        cacPhan[0].toLowerCase() ===
                          boGhiChuNgoac(khoaDangChon.tenKhoaPhong).toLowerCase())
                        ? cacPhan.slice(1).join(' — ')
                        : tenPhongGoc;

                    return (
                      <div className="-mx-1 flex h-10 shrink-0 items-center gap-2.5">
                        <NavIconButton
                          huong="lui"
                          nhan={
                            laKhoaNgoaiDangChon
                              ? 'Quay lại toàn bệnh viện'
                              : `Quay lại ${tangDangChon?.tenTang ?? 'mặt bằng tầng'}`
                          }
                          phimTat="Esc"
                          onClick={() =>
                            laKhoaNgoaiDangChon
                              ? onVeToaNha()
                              : onVaoSanTang(
                                  tangThuTuChon !== null && tangThuTuChon >= 0
                                    ? tangThuTuChon
                                    : khoaDangChon.thuTuTang,
                                )
                          }
                          variant="ghost"
                          size="md"
                          tooltipSide="top"
                          className="h-10 w-10 md:h-10 md:w-10 after:absolute after:-inset-0.5 after:content-[''] md:after:hidden"
                        />
                        <h2
                          title={tieuDePhong}
                          className="min-w-0 flex-1 truncate text-[18px] font-semibold leading-snug tracking-[-0.02em] text-[var(--text-primary)]"
                        >
                          {tieuDePhong}
                        </h2>
                        {!mayTinhKhoaLoading && banDangChon ? (
                          <NavIconButton
                            huong="tien"
                            href={`/may-tinh/${banDangChon.may.id}`}
                            nhan="Mở hồ sơ máy tính"
                            variant="ghost"
                            size="md"
                            tooltipSide="left"
                            className="h-10 w-10 md:h-10 md:w-10 after:absolute after:-inset-0.5 after:content-[''] md:after:hidden"
                          />
                        ) : null}
                      </div>
                    );
                  })()}

                  <div className="-ml-1 -mr-2 flex min-h-0 flex-1 flex-col gap-3.5 py-0.5 pl-1 pr-2 xl:overflow-y-auto overscroll-contain [&::-webkit-scrollbar-track]:mb-1.5">
                    {mayTinhKhoaLoading ? (
                      <div className="shrink-0 space-y-3">
                        <Skeleton className="h-[288px] w-full rounded-[var(--radius-8)]" />
                        <div className="space-y-1.5 pt-1">
                          <Skeleton className="h-4 w-40 rounded-full" />
                          <Skeleton className="h-12 w-full rounded-[var(--radius-6)]" />
                          <Skeleton className="h-12 w-full rounded-[var(--radius-6)]" />
                          <Skeleton className="h-12 w-full rounded-[var(--radius-6)]" />
                        </div>
                      </div>
                    ) : banDangChon ? (
                      <div className="shrink-0 space-y-3 rounded-[var(--radius-8)] bg-[var(--bg-inset)] p-3.5">
                        <div className="flex items-center justify-between gap-2">
                          <div className="min-w-0 flex-1">
                            <h3
                              title={boGhiChuNgoac(banDangChon.tenHienThi ?? banDangChon.may.tenMay)}
                              className="truncate text-[length:var(--text-button-lg)] font-semibold leading-snug tracking-[-0.014em] text-[var(--text-primary)]"
                            >
                              {banDangChon.tenHienThi ??
                                rutGonTenQuayTrongPhong(banDangChon.may.tenMay)}
                            </h3>
                            <div className="mt-1 flex min-w-0 items-center gap-1.5">
                              <BieuTuongTrangThaiMay3D trangThai={banDangChon.may.trangThai} />
                              <p className="truncate font-mono text-[length:var(--text-label)] font-medium text-[var(--text-primary)] opacity-65">
                                {banDangChon.may.maTaiSan}
                              </p>
                            </div>
                          </div>

                          {coTheQuanLyBoTri ? (
                            <div className="-mr-1 flex shrink-0 items-center gap-0.5">
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <button
                                    type="button"
                                    disabled={capNhatBoTriPending}
                                    aria-label="Đổi vị trí"
                                    onClick={() =>
                                      onBatDauDatViTriMay(banDangChon.may, banDangChon.huongQuay)
                                    }
                                    className="relative inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[var(--primary)] transition-[background-color,transform] duration-[var(--duration-fast)] ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--primary-soft)] [@media(hover:hover)_and_(pointer:fine)]:hover:scale-[1.04] active:bg-[var(--primary-soft-hover)] active:scale-[0.94] motion-reduce:transform-none cursor-pointer disabled:pointer-events-none disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] after:absolute after:-inset-1 after:content-[''] md:after:hidden"
                                  >
                                    <Move className="h-[17px] w-[17px]" aria-hidden="true" />
                                  </button>
                                </TooltipTrigger>
                                <TooltipContent side="top">Đổi vị trí</TooltipContent>
                              </Tooltip>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <button
                                    type="button"
                                    disabled={capNhatBoTriPending}
                                    aria-label="Gỡ khỏi sơ đồ"
                                    onClick={() =>
                                      onMoXacNhanBoTri({
                                        loai: 'go-bo',
                                        may: banDangChon.may,
                                        tenHienThi:
                                          banDangChon.tenHienThi ??
                                          rutGonTenQuayTrongPhong(banDangChon.may.tenMay),
                                        viTriCu: {
                                          x: banDangChon.x,
                                          y: banDangChon.y,
                                          huongQuay: banDangChon.huongQuay,
                                          daThietLapHuong: banDangChon.daThietLapHuong,
                                          kieuBan: banDangChon.kieuBan,
                                        },
                                      })
                                    }
                                    className="relative inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[var(--error)] transition-[background-color,transform] duration-[var(--duration-fast)] ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--error-soft)] [@media(hover:hover)_and_(pointer:fine)]:hover:scale-[1.04] active:bg-[var(--error-soft-hover)] active:scale-[0.94] motion-reduce:transform-none cursor-pointer disabled:pointer-events-none disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--error)] after:absolute after:-inset-1 after:content-[''] md:after:hidden"
                                  >
                                    <MapPinOff className="h-[17px] w-[17px]" aria-hidden="true" />
                                  </button>
                                </TooltipTrigger>
                                <TooltipContent side="top" align="end">
                                  Gỡ khỏi sơ đồ
                                </TooltipContent>
                              </Tooltip>
                            </div>
                          ) : null}
                        </div>

                        <dl className="grid grid-cols-2 gap-x-3 gap-y-2.5 border-t border-[var(--border)] pt-3">
                          <div className="min-w-0">
                            <dt className="text-[length:var(--text-label)] leading-tight text-[var(--text-primary)] opacity-65">
                              Tên mạng
                            </dt>
                            <dd
                              title={banDangChon.may.hostname}
                              className="mt-1 truncate font-mono text-[length:var(--text-body)] font-medium leading-snug text-[var(--text-primary)]"
                            >
                              {banDangChon.may.hostname}
                            </dd>
                          </div>
                          <div className="min-w-0">
                            <dt className="text-[length:var(--text-label)] leading-tight text-[var(--text-primary)] opacity-65">
                              Địa chỉ IP
                            </dt>
                            <dd
                              title={banDangChon.may.ipChinh ?? 'Tự động (DHCP)'}
                              className={cn(
                                'mt-1 truncate text-[length:var(--text-body)] font-medium leading-snug text-[var(--text-primary)]',
                                banDangChon.may.ipChinh && 'font-mono',
                              )}
                            >
                              {banDangChon.may.ipChinh ?? 'Tự động (DHCP)'}
                            </dd>
                          </div>
                          <div className="col-span-2 min-w-0">
                            <dt className="text-[length:var(--text-label)] leading-tight text-[var(--text-primary)] opacity-65">
                              CPU
                            </dt>
                            <dd
                              title={banDangChon.may.cpu ?? undefined}
                              className="mt-1 text-[length:var(--text-body)] font-medium leading-snug text-[var(--text-primary)] [overflow-wrap:anywhere]"
                            >
                              {banDangChon.may.cpu ?? '—'}
                            </dd>
                          </div>
                          <div className="col-span-2 min-w-0">
                            <dt className="text-[length:var(--text-label)] leading-tight text-[var(--text-primary)] opacity-65">
                              RAM và ổ cứng
                            </dt>
                            <dd
                              title={dinhDangRamVaOCung(
                                banDangChon.may.ramGb,
                                banDangChon.may.tomTatOCung,
                                banDangChon.may.tongDungLuongLuuTruGb,
                              )}
                              className="mt-1 text-[length:var(--text-body)] font-medium leading-snug tabular-nums text-[var(--text-primary)] [overflow-wrap:anywhere]"
                            >
                              {dinhDangRamVaOCung(
                                banDangChon.may.ramGb,
                                banDangChon.may.tomTatOCung,
                                banDangChon.may.tongDungLuongLuuTruGb,
                              )}
                            </dd>
                          </div>
                          <div className="col-span-2 min-w-0">
                            <dt className="text-[length:var(--text-label)] leading-tight text-[var(--text-primary)] opacity-65">
                              Hệ điều hành
                            </dt>
                            <dd
                              title={banDangChon.may.heDieuHanh ?? undefined}
                              className="mt-1 truncate text-[length:var(--text-body)] font-medium leading-snug text-[var(--text-primary)]"
                            >
                              {banDangChon.may.heDieuHanh ?? '—'}
                            </dd>
                          </div>
                        </dl>
                      </div>
                    ) : chuaXacDinhViTri.length > 0 ? (
                      <p className="rounded-[var(--radius-8)] bg-[var(--bg-inset)] p-3.5 text-[length:var(--text-body)] leading-relaxed text-[var(--text-primary)]">
                        Chưa có máy tính nào trên sơ đồ — các máy tính vẫn được lưu ở mục{' '}
                        <span className="font-medium">Chưa định vị</span> bên dưới.
                      </p>
                    ) : (
                      <div
                        data-bv3d-room-empty="true"
                        className="flex min-h-[240px] flex-1 flex-col items-center justify-center px-4 pb-12 text-center"
                      >
                        <svg
                          viewBox="0 0 64 52"
                          fill="none"
                          aria-hidden="true"
                          className="h-[58px] w-[72px] shrink-0 text-[var(--text-primary)] opacity-45"
                        >
                          <rect
                            x="6"
                            y="5"
                            width="52"
                            height="34"
                            rx="5.5"
                            stroke="currentColor"
                            strokeWidth="2.4"
                          />
                          <line
                            x1="32"
                            y1="39"
                            x2="32"
                            y2="47"
                            stroke="currentColor"
                            strokeWidth="2.4"
                            strokeLinecap="round"
                          />
                          <line
                            x1="20"
                            y1="47"
                            x2="44"
                            y2="47"
                            stroke="currentColor"
                            strokeWidth="2.4"
                            strokeLinecap="round"
                          />
                          <rect
                            x="27.25"
                            y="14.25"
                            width="9.5"
                            height="15.5"
                            rx="4.75"
                            stroke="currentColor"
                            strokeWidth="2.2"
                          />
                        </svg>
                        <p className="mt-4 text-[length:var(--text-field)] font-medium leading-snug text-[var(--text-primary)] opacity-75 text-balance">
                          Phòng này chưa có máy tính nào.
                        </p>
                      </div>
                    )}

                    {/* Kho lưu máy tạm gỡ khỏi sơ đồ — đặt ngay đầu danh sách để luôn thấy rõ, tránh cảm giác mất máy */}
                    {chuaXacDinhViTri.length > 0 ? (
                      <div className="shrink-0 space-y-2 rounded-[var(--radius-8)] bg-[var(--bg-inset)] p-3">
                        <div className="flex items-center justify-between gap-2 px-0.5">
                          <p className="text-[length:var(--text-body)] font-medium text-[var(--text-primary)] tabular-nums">
                            Chưa định vị ({dinhDangSo(chuaXacDinhViTri.length)})
                          </p>
                          {coTheQuanLyBoTri && soTuyChinhPhongHienTai > 0 ? (
                            <button
                              type="button"
                              disabled={datLaiBoTriPending}
                              title="Khôi phục bố trí mặc định của phòng"
                              onClick={() =>
                                onMoXacNhanBoTri({
                                  loai: 'khoi-phuc-mac-dinh',
                                  soThayDoi: soTuyChinhPhongHienTai,
                                })
                              }
                              className="-mr-1.5 inline-flex min-h-[32px] items-center rounded-full px-2.5 py-1 text-[length:var(--text-label)] font-medium text-[var(--primary)] transition-[background-color,transform] duration-[var(--duration-fast)] ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--primary-soft)] active:scale-[0.97] cursor-pointer disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
                            >
                              <span className="inline-grid place-items-center [&>*]:col-start-1 [&>*]:row-start-1">
                                <span className={datLaiBoTriPending ? 'invisible' : undefined}>
                                  Khôi phục mặc định
                                </span>
                                <span className={datLaiBoTriPending ? undefined : 'invisible'}>
                                  Đang khôi phục...
                                </span>
                              </span>
                            </button>
                          ) : null}
                        </div>
                        <p className="px-0.5 text-[length:var(--text-label)] leading-snug text-[var(--text-primary)] opacity-70">
                          Các máy tính chưa gắn tọa độ hoặc tạm gỡ khỏi sơ đồ — hồ sơ dữ liệu vẫn
                          giữ nguyên.
                        </p>
                        <div className="max-h-[200px] space-y-1.5 overflow-y-auto overscroll-contain pr-0.5 xl:max-h-[240px]">
                          {chuaXacDinhViTri.map((may) => {
                            const dangDat = mayDangDatViTri?.id === may.id;
                            return (
                              <div
                                key={may.id}
                                className={cn(
                                  'flex items-center justify-between gap-2 rounded-[var(--radius-6)] px-3 py-2 transition-colors',
                                  dangDat ? 'bg-[var(--primary-soft)]' : 'bg-[var(--bg-surface)]',
                                )}
                              >
                                <div className="min-w-0">
                                  <p className="truncate text-[length:var(--text-body)] font-medium text-[var(--text-primary)]">
                                    {rutGonTenQuayTrongPhong(may.tenMay)}
                                  </p>
                                  <p className="mt-0.5 truncate font-mono text-[length:var(--text-label)] text-[var(--text-primary)] opacity-65">
                                    {may.maTaiSan}
                                  </p>
                                </div>
                                {coTheQuanLyBoTri ? (
                                  <button
                                    type="button"
                                    disabled={capNhatBoTriPending}
                                    onClick={() =>
                                      dangDat ? onHuyDatViTriMay() : onBatDauDatViTriMay(may)
                                    }
                                    className={cn(
                                      'mac-btn-glass-press shrink-0 rounded-full px-3 py-1.5 text-[length:var(--text-label)] font-medium transition-colors cursor-pointer disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]',
                                      dangDat
                                        ? 'bg-[var(--primary-solid)] text-[var(--text-on-primary)]'
                                        : 'bg-[var(--bg-control)] text-[var(--text-primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-control-hover)]',
                                    )}
                                  >
                                    <span className="inline-grid place-items-center [&>*]:col-start-1 [&>*]:row-start-1">
                                      <span className={dangDat ? 'invisible' : undefined}>Định vị</span>
                                      <span className={dangDat ? undefined : 'invisible'}>Hủy định vị</span>
                                    </span>
                                  </button>
                                ) : null}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ) : null}

                    {danhSachBan.length > 0 ? (
                      <div className="shrink-0 space-y-1 pt-0.5">
                        <div className="flex items-center justify-between gap-2 px-2.5 pb-1">
                          <p className="text-[length:var(--text-body)] font-medium text-[var(--text-primary)]">
                            Máy tính trong phòng
                          </p>
                          <span className="shrink-0 text-[length:var(--text-label)] font-medium tabular-nums text-[var(--text-primary)] opacity-65">
                            {dinhDangSo(danhSachBan.length)} máy trên sơ đồ
                          </span>
                        </div>
                        {danhSachBan.map((ban, idx) => {
                          const active = banDangChon?.may.id === ban.may.id;
                          const dotColor = layMauTrangThaiMay(ban.may.trangThai);
                          return (
                            <button
                              key={ban.may.id}
                              type="button"
                              onMouseEnter={() => onHoverMay(ban.may.id)}
                              onMouseLeave={() => onHoverMay(null)}
                              onClick={() => onChonMayTrongPhong(ban.may.id)}
                              className={cn(
                                'mac-btn-glass-press flex min-h-[54px] w-full items-center justify-between gap-2.5 rounded-[var(--radius-6)] px-2.5 py-2 text-left transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)]',
                                active
                                  ? 'bg-[var(--primary-soft)]'
                                  : 'bg-transparent [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)] active:bg-[var(--bg-subtle-hover)]',
                              )}
                            >
                              <div className="flex min-w-0 items-center gap-3">
                                <span
                                  className="inline-flex h-7 min-w-7 shrink-0 items-center justify-center rounded-full border-2 bg-[var(--bg-canvas)] px-1.5 text-[length:var(--text-label)] font-medium tabular-nums text-[var(--text-primary)]"
                                  style={{ borderColor: dotColor }}
                                >
                                  {idx + 1}
                                </span>
                                <div className="min-w-0">
                                  <p
                                    title={boGhiChuNgoac(ban.tenHienThi ?? ban.may.tenMay)}
                                    className={cn(
                                      'truncate text-[length:var(--text-field)] font-medium leading-snug',
                                      active ? 'text-[var(--primary)]' : 'text-[var(--text-primary)]',
                                    )}
                                  >
                                    {ban.tenHienThi ?? rutGonTenQuayTrongPhong(ban.may.tenMay)}
                                  </p>
                                  <p className="mt-0.5 truncate font-mono text-[length:var(--text-label)] leading-tight text-[var(--text-primary)] opacity-65">
                                    {ban.may.maTaiSan}
                                  </p>
                                </div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    ) : null}

                    {coTheQuanLyBoTri && soTuyChinhPhongHienTai > 0 && chuaXacDinhViTri.length === 0 ? (
                      <div className="mt-auto shrink-0 flex justify-end pt-2">
                        <button
                          type="button"
                          disabled={datLaiBoTriPending}
                          onClick={() =>
                            onMoXacNhanBoTri({
                              loai: 'khoi-phuc-mac-dinh',
                              soThayDoi: soTuyChinhPhongHienTai,
                            })
                          }
                          title="Khôi phục bố trí mặc định của phòng"
                          className="-mr-2 inline-flex min-h-[36px] items-center rounded-full px-3 py-1.5 text-[length:var(--text-body)] font-medium text-[var(--primary)] transition-[background-color,transform] duration-[var(--duration-fast)] ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--primary-soft)] active:scale-[0.97] cursor-pointer disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
                        >
                          <span className="inline-grid place-items-center [&>*]:col-start-1 [&>*]:row-start-1">
                            <span className={datLaiBoTriPending ? 'invisible' : undefined}>
                              Khôi phục mặc định
                            </span>
                            <span className={datLaiBoTriPending ? undefined : 'invisible'}>
                              Đang khôi phục...
                            </span>
                          </span>
                        </button>
                      </div>
                    ) : null}
                  </div>
                </div>
              ) : null}
    </>
  );
}

function layNoiDungSignature(p: ThanhQuanLyPhai3DProps): string {
  return [
    p.capXem,
    p.hienPanelLocKhoaCap1 ? p.khoaLoc3D : '',
    p.tangDangChon?.thuTu ?? '',
    p.khoaDangChon?.id ?? '',
    p.phongChonId ?? '',
    p.phongHieuLuc?.id ?? '',
    p.banDangChon?.may.id ?? '',
    p.mucTieuDinhVi?.highlightId ?? '',
    p.mayTinhKhoaLoading ? '1' : '0',
    p.mayTinhLocKhoaLoading ? '1' : '0',
    p.mayDangDatViTri?.id ?? '',
    p.danhSachBan.length,
    p.chuaXacDinhViTri.length,
  ].join('|');
}

export const ThanhQuanLyPhai3D = memo(function ThanhQuanLyPhai3D(props: ThanhQuanLyPhai3DProps) {
  const { hienThanhPhai, huongPanelPhai } = props;
  const incomingKey = layPanelViewKey(props);
  const incomingSig = layNoiDungSignature(props);

  // Chỉ khởi tạo nội dung panel sau lần mở đầu tiên để lần vào /tong-quan mặc định (panel đóng) tiết kiệm hàng trăm fiber JSX
  const [daTungMoPanel, setDaTungMoPanel] = useState(hienThanhPhai);
  if (hienThanhPhai && !daTungMoPanel) {
    setDaTungMoPanel(true);
  }

  return (
    <div
      data-open={hienThanhPhai ? 'true' : 'false'}
      aria-hidden={!hienThanhPhai}
      inert={!hienThanhPhai}
      className="mac-right-drawer-shell"
    >
      <div className="mac-right-drawer-inner min-w-0 pt-3.5 xl:pt-0">
        <aside className="mac-drawer-sheet flex w-full min-w-0 flex-col overflow-hidden rounded-[var(--radius-12)] xl:h-full xl:rounded-[var(--radius-8)] xl:shadow-[var(--shadow-drawer-glass)]">
          {daTungMoPanel ? (
            <MacViewStack
              variant="push"
              glassCurtain
              surfaceClassName=""
              activeKey={incomingKey}
              direction={huongPanelPhai}
              snapshot={props}
              snapshotSignature={incomingSig}
              open={hienThanhPhai}
              layerClassName="gap-2.5 px-3.5 pb-4 pt-2.5"
              currentLayerClassName="overflow-x-hidden xl:overflow-y-auto overscroll-contain [&::-webkit-scrollbar-track]:my-2"
              renderView={(viewProps, { isExiting }) => (
                <NoiDungPanelPhai3D props={viewProps} isExiting={isExiting} />
              )}
            />
          ) : null}
        </aside>
      </div>
    </div>
  );
});

const EMPTY_LIEN_KET: VungLienKetTang3D[] = [];

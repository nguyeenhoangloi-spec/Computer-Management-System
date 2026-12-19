'use client';

import {
  TRANG_THAI_TAI_SAN,
  type KhoaPhongNode,
  type MayTinhListItem,
} from '@qltsbv/types';
import Link from 'next/link';
import { memo, useRef, useState, type MutableRefObject } from 'react';
import {
  ChevronRight,
  X,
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
  StatusBadge,
  StatusDot,
  layMauTrangThaiDonVi,
  layMauTrangThaiMay,
} from '@/components/ui/status-badge';
import { boGhiChuNgoac, dinhDangSo } from '@/lib/format';
import { cn } from '@/lib/utils';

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
      className={cn(
        'relative rounded-[14px] p-1 transition-[background-color] duration-[var(--duration-accordion)] ease-[var(--ease-telegram-sidebar)] has-[>.mac-floor-row-header>.mac-floor-trigger:focus-visible]:outline-2 has-[>.mac-floor-row-header>.mac-floor-trigger:focus-visible]:outline-offset-[-2px] has-[>.mac-floor-row-header>.mac-floor-trigger:focus-visible]:outline-[var(--primary)]',
        dangMo ? 'bg-[var(--bg-inset)]' : 'bg-transparent',
      )}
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
          className="mac-floor-trigger group/row relative flex h-11 md:h-9 xl:h-8 min-w-0 flex-1 items-center justify-between gap-2 rounded-[var(--radius-4)] px-2.5 text-left text-[13px] cursor-pointer focus-visible:outline-none"
        >
          <span
            aria-hidden="true"
            className={cn(
              'mac-floor-row-pill pointer-events-none absolute inset-0 rounded-[var(--radius-4)] bg-[var(--bg-subtle)]',
              dangMo
                ? 'mac-floor-row-pill--open opacity-100 [@media(hover:hover)_and_(pointer:fine)]:group-hover/row:bg-[var(--bg-subtle-hover)]'
                : dangHover
                  ? 'opacity-100'
                  : 'opacity-0 [@media(hover:hover)_and_(pointer:fine)]:group-hover/row:opacity-100 group-active/row:bg-[var(--bg-subtle-hover)] group-active/row:opacity-100',
            )}
          />
          <span className="relative z-10 flex min-w-0 items-center gap-1.5">
            <ChevronRight
              aria-hidden="true"
              className={cn(
                'mac-floor-chevron h-3.5 w-3.5 shrink-0 transition-transform duration-[var(--duration-accordion)] ease-[var(--ease-telegram-sidebar)]',
                'text-[var(--text-primary)]',
                dangMo && 'rotate-90',
              )}
            />
            <span className="truncate text-[13px] font-semibold text-[var(--text-primary)]">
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
            variant="surface"
            size="sm"
            tooltipSide="left"
            className="h-11 w-11 md:h-9 md:w-9 xl:h-8 xl:w-8"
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
          <div className="space-y-0.5 pt-1">
            {tongMucTang > 0 ? (
              <div className="space-y-0.5">
                {tg.khoaList.map((kp) => (
                  <button
                    key={kp.id}
                    type="button"
                    title={boGhiChuNgoac(kp.tenKhoaPhong)}
                    onMouseEnter={() => onPrefetchKhoa(kp.id)}
                    onPointerDown={() => onPrefetchKhoa(kp.id)}
                    onClick={() => onVaoGocPhong(kp)}
                    className="mac-btn-glass-press flex min-h-[44px] md:min-h-[36px] xl:min-h-[32px] w-full items-center justify-between gap-2 rounded-[var(--radius-4)] px-2.5 py-1 text-left text-xs [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)] active:bg-[var(--bg-subtle-hover)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)]"
                  >
                    <span className="flex min-w-0 flex-1 items-center gap-1.5 font-medium text-[var(--text-primary)]">
                      {kp.huHong > 0 || kp.dangSuaChua > 0 ? (
                        <StatusDot color={layMauTrangThaiDonVi(kp)} />
                      ) : null}
                      <span className="truncate">{rutGonTenKhoa(kp.tenKhoaPhong)}</span>
                    </span>
                    <span className="shrink-0 font-mono text-xs font-semibold tabular-nums text-[var(--text-primary)]">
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
                    className="mac-btn-glass-press flex min-h-[44px] md:min-h-[36px] xl:min-h-[32px] w-full items-center justify-between gap-2 rounded-[var(--radius-4)] px-2.5 py-1 text-left text-xs [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)] active:bg-[var(--bg-subtle-hover)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)]"
                  >
                    <span className="flex min-w-0 flex-1 items-center gap-1.5 font-medium text-[var(--text-primary)]">
                      {lk.khoaGoc.huHong > 0 || lk.khoaGoc.dangSuaChua > 0 ? (
                        <StatusDot color={layMauTrangThaiDonVi(lk.khoaGoc)} />
                      ) : null}
                      <span className="truncate">{lk.tenHienThi}</span>
                    </span>
                    <span className="shrink-0 font-mono text-xs font-semibold tabular-nums text-[var(--text-primary)]">
                      {dinhDangSo(lk.soMay)}
                    </span>
                  </button>
                ))}
                {khongGianThem.map((kg) => (
                  <div
                    key={kg.ten}
                    title={kg.ten}
                    className="flex min-h-[44px] md:min-h-[36px] xl:min-h-[32px] items-center justify-between gap-2 rounded-[var(--radius-4)] px-2.5 py-1 text-xs font-medium text-[var(--text-primary)]"
                  >
                    <span className="truncate">{kg.ten}</span>
                    <span className="shrink-0 font-mono text-xs font-semibold tabular-nums text-[var(--text-primary)] opacity-55">
                      —
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="px-2.5 py-1.5 text-xs text-[var(--text-primary)]">Chưa có đơn vị</p>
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
    p.khoaLoc3D,
    p.khoaHoverId ?? '',
    p.khoaDinhViId ?? '',
    p.mucTieuDinhVi?.highlightId ?? '',
    p.nhomLocTrenTangDangChon?.mayTinh.length ?? 0,
    p.vungLienKetTangDangChon.length,
    p.khongGianThemTangHienTai.length,
  ].join('|');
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
    tongMayToanVien,
    dangDungToanVien,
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

  return (
    <>
              {/* --- Cấp 1 (đang lọc cách ly 1 Khoa / Khoa nhiều tầng) --- */}
              {hienPanelLocKhoaCap1 ? (
                <div className="flex min-h-0 flex-1 flex-col gap-3">
                  <div className="-mx-1 flex h-10 shrink-0 items-center gap-2.5">
                    <NavIconButton
                      huong="lui"
                      nhan="Hiện lại toàn bộ tòa nhà"
                      phimTat="Esc"
                      onClick={() => onChonKhoaLoc('')}
                      variant="ghost"
                      size="md"
                      tooltipSide="top"
                      className="h-10 w-10 md:h-10 md:w-10 after:absolute after:-inset-0.5 after:content-[''] md:after:hidden"
                    />
                    <h2
                      title={tenKhoaLocHienThi ?? undefined}
                      className="min-w-0 flex-1 truncate text-[17px] font-semibold leading-snug tracking-[-0.02em] text-[var(--text-primary)]"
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
                          <span className="min-w-0 truncate text-xs font-semibold text-[var(--text-primary)]">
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
                              className="h-8 w-8 md:h-7 md:w-7"
                            />
                          ) : null}
                        </div>

                        {mayTinhLocKhoaLoading ? (
                          <div className="space-y-1 px-1">
                            <Skeleton className="h-9 w-full" />
                            <Skeleton className="h-9 w-full" />
                          </div>
                        ) : nhomTang.mayTinh.length > 0 ? (
                          <div className="space-y-0.5">
                            {nhomTang.mayTinh.map(({ may, viTriNgan }) => (
                              <button
                                key={may.id}
                                type="button"
                                title={viTriNgan ? `${may.tenMay} — ${viTriNgan}` : may.tenMay}
                                onMouseEnter={() => {
                                  if (nhomTang.thuTu >= 0) onHoverTang(nhomTang.thuTu);
                                  onPrefetchKhoa(may.khoaPhongId);
                                }}
                                onMouseLeave={() => onHoverTang(null)}
                                onPointerDown={() => onPrefetchKhoa(may.khoaPhongId)}
                                onClick={() => onNhayToiMay(may)}
                                className="flex min-h-[38px] w-full items-center justify-between gap-2 rounded-[var(--radius-4)] bg-transparent px-3 py-1.5 text-left text-xs transition-colors hover:bg-[var(--bg-inset)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)]"
                              >
                                <span className="flex min-w-0 flex-1 items-center gap-1.5 font-medium text-[var(--text-primary)]">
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
                                className="flex min-h-[38px] w-full items-center justify-between gap-2 rounded-[var(--radius-4)] bg-transparent px-3 py-1.5 text-left text-xs transition-colors hover:bg-[var(--bg-inset)] disabled:opacity-50 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)]"
                              >
                                <span className="truncate font-medium text-[var(--text-primary)]">
                                  {item.tenHienThi}
                                </span>
                                <span className="shrink-0 rounded-full bg-[var(--bg-inset)] px-2 py-0.5 text-xs font-semibold tabular-nums text-[var(--text-primary)]">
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
                    <Button asChild size="sm" className="h-8 w-full text-xs">
                      <Link href={`/may-tinh?khoaPhongId=${encodeURIComponent(khoaLoc3D)}`}>
                        Xem danh sách máy
                      </Link>
                    </Button>
                  </div>
                </div>
              ) : null}

              {/* --- Cấp 1: Danh sách tầng accordion FLIP GPU mượt chuẩn macOS --- */}
              {capXem === 'toa-nha' && !hienPanelLocKhoaCap1 ? (
                <div className="flex min-h-0 flex-1 flex-col gap-3">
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
                    <h2 className="min-w-0 flex-1 truncate text-[17px] font-semibold leading-snug tracking-[-0.02em] text-[var(--text-primary)]">
                      Toàn bệnh viện
                    </h2>
                    {dangDungToanVien < tongMayToanVien ? (
                      <span className="shrink-0 pr-1 text-xs font-medium tabular-nums text-[var(--text-primary)]">
                        {dinhDangSo(tongMayToanVien - dangDungToanVien)} cần xử lý
                      </span>
                    ) : null}
                  </div>

                  <div className="flex min-h-0 flex-1 flex-col gap-1 pt-1">
                    <div
                      ref={(el) => {
                        if (!isExiting) {
                          danhSachTangScrollRef.current = el;
                        }
                        activeSetListRef(el);
                      }}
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
                    <div className="shrink-0 space-y-1 pt-2">
                      <p className="px-2.5 text-xs font-semibold text-[var(--text-primary)] opacity-75">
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
                            'mac-btn-glass-press flex min-h-[44px] md:min-h-[36px] xl:min-h-[32px] w-full items-center justify-between gap-2 rounded-[var(--radius-4)] px-2.5 py-1 text-left text-xs cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)]',
                            khuNgoaiHoverMa === kp.maKhoaPhong
                              ? 'bg-[var(--primary-soft)]'
                              : '[@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-inset)]',
                          )}
                        >
                          <span className="flex min-w-0 items-center gap-1.5 font-medium text-[var(--text-primary)]">
                            {kp.huHong > 0 || kp.dangSuaChua > 0 ? (
                              <StatusDot color={layMauTrangThaiDonVi(kp)} />
                            ) : null}
                            <span className="truncate">{rutGonTenKhoa(kp.tenKhoaPhong)}</span>
                          </span>
                          <span className="shrink-0 font-mono text-xs font-semibold tabular-nums text-[var(--text-primary)]">
                            {kp.tongMayTinh}
                          </span>
                        </button>
                      ))}
                    </div>
                  ) : null}
                </div>
              ) : null}

              {/* --- Cấp 2: Thanh « / ↓ / ↑ cố định, chỉ nội dung tầng trượt dọc 2 lớp chuẩn Telegram --- */}
              {capXem === 'san-tang' && tangDangChon ? (
                <div className="flex min-h-0 flex-1 flex-col gap-3">
                  <div className="-mx-1 flex h-10 shrink-0 items-center gap-2.5">
                    <NavIconButton
                      huong="lui"
                      nhan={
                        khoaLoc3D && phanBoLocTheoTang.length >= 2
                          ? `Quay lại xem ${phanBoLocTheoTang.length} tầng của khoa đang lọc`
                          : 'Quay lại tòa nhà'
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
                      className="min-w-0 flex-1 truncate text-[17px] font-semibold leading-snug tracking-[-0.02em] text-[var(--text-primary)]"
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
                    className="-mx-2 min-h-0 flex-1"
                    layerClassName="gap-3 px-2"
                    safetyTimeoutMs={280}
                    renderView={(fp, { isExiting: isFloorExiting }) => {
                      const tangView = fp.tangDangChon;
                      if (!tangView) return null;
                      const tatTuongTac = isExiting || isFloorExiting;
                      return (
                        <>
                          {fp.mucTieuDinhVi && fp.mucTieuDinhVi.thuTuTang === tangView.thuTu ? (
                            <div
                              key={fp.mucTieuDinhVi.highlightId}
                              className="mac-tab-fade shrink-0 space-y-2.5 rounded-[var(--radius-6)] bg-[var(--bg-inset)] p-3"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <h3
                                  title={fp.mucTieuDinhVi.tenHienThi}
                                  className="min-w-0 flex-1 line-clamp-2 text-sm font-semibold leading-snug text-[var(--text-primary)]"
                                >
                                  {fp.mucTieuDinhVi.tenHienThi}
                                </h3>
                                <button
                                  type="button"
                                  aria-label="Bỏ chọn"
                                  title="Bỏ chọn (Esc)"
                                  onClick={tatTuongTac ? NOOP : fp.onThoatCoLapPhongTrenTang}
                                  className="mac-close-btn -mb-1 -mr-1.5 -mt-1.5"
                                >
                                  <X aria-hidden="true" />
                                </button>
                              </div>
                              <Button
                                type="button"
                                size="sm"
                                onMouseEnter={() =>
                                  !tatTuongTac && fp.mucTieuDinhVi && fp.onPrefetchKhoa(fp.mucTieuDinhVi.khoa.id)
                                }
                                onPointerDown={() =>
                                  !tatTuongTac && fp.mucTieuDinhVi && fp.onPrefetchKhoa(fp.mucTieuDinhVi.khoa.id)
                                }
                                onClick={() =>
                                  !tatTuongTac &&
                                  fp.mucTieuDinhVi &&
                                  fp.onVaoGocPhong(
                                    fp.mucTieuDinhVi.khoa,
                                    fp.mucTieuDinhVi.phongId,
                                    null,
                                    fp.mucTieuDinhVi.thuTuTang,
                                  )
                                }
                                className="h-8 w-full text-xs"
                              >
                                Xem chi tiết
                              </Button>
                            </div>
                          ) : null}

                          {fp.maKhoaLocSet && fp.tenKhoaLocHienThi ? (
                            <div className="flex shrink-0 flex-wrap items-center justify-between gap-1.5 rounded-[var(--radius-6)] bg-[var(--bg-inset)] px-3 py-2 text-xs">
                              <span className="min-w-0 truncate font-semibold text-[var(--text-primary)]">
                                {rutGonTenKhoa(fp.tenKhoaLocHienThi)}
                              </span>
                              <div className="flex shrink-0 items-center gap-1">
                                {fp.phanBoLocTheoTang.length >= 2 ? (
                                  <button
                                    type="button"
                                    onClick={tatTuongTac ? NOOP : fp.onVeToaNha}
                                    className="mac-btn-glass-press rounded-full bg-[var(--primary-soft)] px-2.5 py-0.5 text-xs font-semibold text-[var(--primary)] transition-colors hover:bg-[color-mix(in_srgb,var(--primary)_18%,transparent)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
                                  >
                                    Xem {fp.phanBoLocTheoTang.length} tầng
                                  </button>
                                ) : null}
                                <button
                                  type="button"
                                  onClick={() => !tatTuongTac && fp.onChonKhoaLoc('')}
                                  className="rounded-full px-2.5 py-0.5 text-xs font-semibold text-[var(--error)] transition-[background-color,transform] duration-[var(--duration-fast)] ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--error-soft)] active:scale-[0.97] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--error)]"
                                >
                                  Xóa lọc
                                </button>
                              </div>
                            </div>
                          ) : null}

                          <div className="-ml-1 -mr-2 max-h-[500px] min-h-0 flex-1 space-y-1 overflow-y-auto overscroll-contain py-0.5 pl-1 pr-2 xl:max-h-none">
                            {tangView.khoaList
                              .filter((kp) => !fp.maKhoaLocSet || fp.maKhoaLocSet.has(kp.maKhoaPhong))
                              .map((kp) => {
                                const isHover = !tatTuongTac && fp.khoaHoverId === kp.id;
                                const isFocused = fp.khoaDinhViId === kp.id;
                                const khopLocKhoa = Boolean(fp.khoaLocIdSet?.has(kp.id));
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
                                                .filter((p) =>
                                                  p.tenPhong.toLowerCase().includes('quầy thu'),
                                                )
                                                .reduce((acc, p) => acc + p.soMayTheoCay, 0),
                                          )
                                        : kp.tongMayTinh;
                                return (
                                  <button
                                    key={kp.id}
                                    type="button"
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
                                      'flex min-h-[38px] w-full items-center justify-between gap-2 rounded-[var(--radius-4)] px-3 py-1.5 text-left transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)]',
                                      isFocused
                                        ? 'bg-[var(--bg-subtle-hover)]'
                                        : isHover || khopLocKhoa
                                          ? 'bg-[var(--bg-inset)]'
                                          : 'bg-transparent hover:bg-[var(--bg-inset)]',
                                    )}
                                  >
                                    <div className="flex min-w-0 items-center gap-1.5">
                                      {kp.huHong > 0 || kp.dangSuaChua > 0 ? (
                                        <StatusDot color={layMauTrangThaiDonVi(kp)} />
                                      ) : null}
                                      <p
                                        className={cn(
                                          'truncate text-xs text-[var(--text-primary)]',
                                          isFocused ? 'font-semibold' : 'font-medium',
                                        )}
                                      >
                                        {rutGonTenKhoa(kp.tenKhoaPhong)}
                                      </p>
                                    </div>
                                    <span
                                      className={cn(
                                        'shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums text-[var(--text-primary)] transition-colors',
                                        isFocused
                                          ? 'bg-[var(--bg-surface)] shadow-[var(--shadow-subtle)]'
                                          : 'bg-[var(--bg-inset)]',
                                      )}
                                    >
                                      {soMayHienThi}
                                    </span>
                                  </button>
                                );
                              })}
                            {fp.vungLienKetTangDangChon
                              .filter(
                                (lk) =>
                                  !fp.maKhoaLocSet ||
                                  fp.maKhoaLocSet.has(lk.ma) ||
                                  fp.maKhoaLocSet.has(lk.khoaGoc.maKhoaPhong),
                              )
                              .map((lk) => {
                                const isHover = !tatTuongTac && fp.khoaHoverId === lk.id;
                                const isFocused = fp.khoaDinhViId === lk.id;
                                return (
                                  <button
                                    key={lk.id}
                                    type="button"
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
                                      'flex min-h-[38px] w-full items-center justify-between gap-2 rounded-[var(--radius-4)] px-3 py-1.5 text-left transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)]',
                                      isFocused
                                        ? 'bg-[var(--bg-subtle-hover)]'
                                        : isHover || fp.maKhoaLocSet
                                          ? 'bg-[var(--bg-inset)]'
                                          : 'bg-transparent hover:bg-[var(--bg-inset)]',
                                    )}
                                  >
                                    <div className="flex min-w-0 items-center gap-1.5">
                                      {lk.khoaGoc.huHong > 0 || lk.khoaGoc.dangSuaChua > 0 ? (
                                        <StatusDot color={layMauTrangThaiDonVi(lk.khoaGoc)} />
                                      ) : null}
                                      <p
                                        className={cn(
                                          'truncate text-xs text-[var(--text-primary)]',
                                          isFocused ? 'font-semibold' : 'font-medium',
                                        )}
                                      >
                                        {lk.tenHienThi}
                                      </p>
                                    </div>
                                    <span
                                      className={cn(
                                        'shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums text-[var(--text-primary)] transition-colors',
                                        isFocused
                                          ? 'bg-[var(--bg-surface)] shadow-[var(--shadow-subtle)]'
                                          : 'bg-[var(--bg-inset)]',
                                      )}
                                    >
                                      {dinhDangSo(lk.soMay)}
                                    </span>
                                  </button>
                                );
                              })}

                            {fp.maKhoaLocSet ? (
                              fp.nhomLocTrenTangDangChon && fp.nhomLocTrenTangDangChon.mayTinh.length > 0 ? (
                                <div className="space-y-0.5 pt-2">
                                  <p className="px-3 pb-1 text-xs font-semibold text-[var(--text-primary)]">
                                    Máy tính tại {tangView.tenTang}
                                  </p>
                                  {fp.nhomLocTrenTangDangChon.mayTinh.map(({ may, viTriNgan }) => (
                                    <button
                                      key={may.id}
                                      type="button"
                                      title={viTriNgan ? `${may.tenMay} — ${viTriNgan}` : may.tenMay}
                                      onMouseEnter={() => !tatTuongTac && fp.onPrefetchKhoa(may.khoaPhongId)}
                                      onPointerDown={() => !tatTuongTac && fp.onPrefetchKhoa(may.khoaPhongId)}
                                      onClick={() => !tatTuongTac && fp.onNhayToiMay(may)}
                                      className="flex min-h-[38px] w-full items-center justify-between gap-2 rounded-[var(--radius-4)] bg-transparent px-3 py-1.5 text-left text-xs transition-colors hover:bg-[var(--bg-inset)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)]"
                                    >
                                      <span className="flex min-w-0 flex-1 items-center gap-1.5 font-medium text-[var(--text-primary)]">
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
                                <div className="space-y-2 rounded-[var(--radius-8)] bg-[var(--bg-inset)] p-3 text-xs text-[var(--text-primary)]">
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
                                            className="mac-btn-glass-press inline-flex min-h-[28px] items-center rounded-full bg-[var(--bg-surface)] px-2.5 text-xs font-semibold text-[var(--text-primary)] shadow-[var(--shadow-subtle)] transition-colors hover:bg-[var(--bg-surface-hover)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
                                          >
                                            {g.tenTang} | {dinhDangSo(g.soMay)}
                                          </button>
                                        ))}
                                    </div>
                                  ) : null}
                                </div>
                              ) : null
                            ) : (
                              fp.khongGianThemTangHienTai.map((kg) => (
                                <div
                                  key={kg.ten}
                                  className="flex min-h-[36px] items-center justify-between gap-2 rounded-[var(--radius-4)] bg-[var(--bg-inset)] px-3 py-1.5 text-left"
                                >
                                  <p className="truncate text-xs font-medium text-[var(--text-primary)]">
                                    {kg.ten}
                                  </p>
                                </div>
                              ))
                            )}
                          </div>
                        </>
                      );
                    }}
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
                              ? 'Quay lại tòa nhà'
                              : `Quay lại ${tangDangChon?.tenTang ?? 'sàn tầng'}`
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
                          className="min-w-0 flex-1 truncate text-[17px] font-semibold leading-snug tracking-[-0.02em] text-[var(--text-primary)]"
                        >
                          {tieuDePhong}
                        </h2>
                        {!mayTinhKhoaLoading && banDangChon ? (
                          <NavIconButton
                            huong="tien"
                            href={`/may-tinh/${banDangChon.may.id}`}
                            nhan="Hồ sơ máy tính"
                            variant="ghost"
                            size="md"
                            tooltipSide="left"
                            className="h-10 w-10 md:h-10 md:w-10 after:absolute after:-inset-0.5 after:content-[''] md:after:hidden"
                          />
                        ) : null}
                      </div>
                    );
                  })()}

                  <div className="-ml-1 -mr-2 flex min-h-0 flex-1 flex-col gap-3 py-0.5 pl-1 pr-2 xl:overflow-y-auto overscroll-contain [&::-webkit-scrollbar-track]:mb-1.5">
                    {mayTinhKhoaLoading ? (
                      <Skeleton className="h-44 w-full shrink-0" />
                    ) : banDangChon ? (
                      <div className="shrink-0 space-y-2.5 rounded-[var(--radius-6)] bg-[var(--bg-inset)] p-3">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <span className="font-mono text-xs font-semibold text-[var(--text-primary)]">
                              {banDangChon.may.maTaiSan}
                            </span>
                            <h3
                              title={banDangChon.tenHienThi ?? banDangChon.may.tenMay}
                              className="truncate text-sm font-semibold text-[var(--text-primary)]"
                            >
                              {banDangChon.tenHienThi ??
                                rutGonTenQuayTrongPhong(banDangChon.may.tenMay)}
                            </h3>
                          </div>
                          <StatusBadge trangThai={banDangChon.may.trangThai} />
                        </div>

                        {coTheQuanLyBoTri ? (
                          <div className="flex items-center justify-between gap-2 py-1">
                            <button
                              type="button"
                              disabled={capNhatBoTriPending}
                              onClick={() =>
                                onBatDauDatViTriMay(banDangChon.may, banDangChon.huongQuay)
                              }
                              className="-ml-2 inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium text-[var(--primary)] transition-colors [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--primary-soft)] active:bg-[color-mix(in_srgb,var(--primary)_18%,transparent)] cursor-pointer disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
                            >
                              Đổi vị trí
                            </button>
                            <button
                              type="button"
                              disabled={capNhatBoTriPending}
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
                              className="-mr-2 inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium text-[var(--error)] transition-colors [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--error-soft)] active:bg-[color-mix(in_srgb,var(--error)_18%,transparent)] cursor-pointer disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--error)]"
                            >
                              Gỡ khỏi sơ đồ
                            </button>
                          </div>
                        ) : null}

                        <dl className="space-y-1.5 text-xs">
                          <div className="flex items-baseline justify-between gap-3">
                            <dt className="shrink-0 text-[var(--text-primary)]">Hostname</dt>
                            <dd className="min-w-0 truncate text-right font-mono font-medium text-[var(--text-primary)]">
                              {banDangChon.may.hostname}
                            </dd>
                          </div>
                          <div className="flex items-baseline justify-between gap-3">
                            <dt className="shrink-0 text-[var(--text-primary)]">Địa chỉ IP</dt>
                            <dd
                              className={cn(
                                'min-w-0 truncate text-right font-medium text-[var(--text-primary)]',
                                banDangChon.may.ipChinh && 'font-mono',
                              )}
                            >
                              {banDangChon.may.ipChinh ?? 'Tự động'}
                            </dd>
                          </div>
                          <div className="flex items-baseline justify-between gap-3">
                            <dt className="shrink-0 text-[var(--text-primary)]">CPU</dt>
                            <dd className="min-w-0 truncate text-right font-medium text-[var(--text-primary)]">
                              {banDangChon.may.cpu ?? '—'}
                            </dd>
                          </div>
                          <div className="flex items-baseline justify-between gap-3">
                            <dt className="shrink-0 text-[var(--text-primary)]">RAM | Ổ cứng</dt>
                            <dd className="min-w-0 truncate text-right font-medium tabular-nums text-[var(--text-primary)]">
                              {[
                                banDangChon.may.ramGb ? `${dinhDangSo(banDangChon.may.ramGb)} GB` : null,
                                banDangChon.may.tomTatOCung ??
                                  (banDangChon.may.tongDungLuongLuuTruGb
                                    ? `${dinhDangSo(banDangChon.may.tongDungLuongLuuTruGb)} GB`
                                    : null),
                              ]
                                .filter(Boolean)
                                .join(' | ') || '—'}
                            </dd>
                          </div>
                          <div className="flex items-baseline justify-between gap-3">
                            <dt className="shrink-0 text-[var(--text-primary)]">Hệ điều hành</dt>
                            <dd className="min-w-0 truncate text-right font-medium text-[var(--text-primary)]">
                              {banDangChon.may.heDieuHanh ?? '—'}
                            </dd>
                          </div>
                        </dl>
                      </div>
                    ) : chuaXacDinhViTri.length > 0 ? (
                      <p className="rounded-[var(--radius-6)] bg-[var(--bg-inset)] p-3 text-xs leading-relaxed text-[var(--text-primary)]">
                        Chưa có máy nào trên sơ đồ — các máy vẫn được lưu ở mục{' '}
                        <span className="font-semibold">Chưa định vị</span> bên dưới.
                      </p>
                    ) : (
                      <p className="rounded-[var(--radius-4)] bg-[var(--bg-subtle)] p-3 text-xs text-[var(--text-primary)]">
                        Chưa có máy tính.
                      </p>
                    )}

                    {/* Kho lưu máy tạm gỡ khỏi sơ đồ — đặt ngay đầu danh sách để luôn thấy rõ, tránh cảm giác mất máy */}
                    {chuaXacDinhViTri.length > 0 ? (
                      <div className="shrink-0 space-y-2 rounded-[var(--radius-6)] bg-[var(--bg-inset)] p-2.5">
                        <div className="flex items-center justify-between gap-2 px-0.5">
                          <p className="text-xs font-semibold text-[var(--text-primary)] tabular-nums">
                            Chưa định vị ({dinhDangSo(chuaXacDinhViTri.length)})
                          </p>
                          {coTheQuanLyBoTri && soTuyChinhPhongHienTai > 0 ? (
                            <button
                              type="button"
                              disabled={datLaiBoTriPending}
                              onClick={() =>
                                onMoXacNhanBoTri({
                                  loai: 'khoi-phuc-mac-dinh',
                                  soThayDoi: soTuyChinhPhongHienTai,
                                })
                              }
                              className="-mr-1.5 inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium text-[var(--primary)] transition-[background-color,transform] duration-[var(--duration-fast)] ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--primary-soft)] active:scale-[0.97] cursor-pointer disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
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
                        <p className="px-0.5 text-xs leading-snug text-[var(--text-primary)] opacity-75">
                          Máy tạm gỡ khỏi sơ đồ — dữ liệu vẫn giữ nguyên.
                        </p>
                        <div className="max-h-[190px] space-y-1 overflow-y-auto overscroll-contain pr-0.5 xl:max-h-[240px]">
                          {chuaXacDinhViTri.map((may) => {
                            const dangDat = mayDangDatViTri?.id === may.id;
                            return (
                              <div
                                key={may.id}
                                className={cn(
                                  'flex items-center justify-between gap-2 rounded-[var(--radius-4)] px-2.5 py-1.5 text-xs transition-colors',
                                  dangDat ? 'bg-[var(--bg-subtle-hover)]' : 'bg-[var(--bg-surface)]',
                                )}
                              >
                                <div className="min-w-0">
                                  <p className="truncate font-medium text-[var(--text-primary)]">
                                    {rutGonTenQuayTrongPhong(may.tenMay)}
                                  </p>
                                  <p className="truncate font-mono text-xs text-[var(--text-primary)] opacity-80">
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
                                      'mac-btn-glass-press shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]',
                                      dangDat
                                        ? 'bg-[var(--primary-solid)] text-[var(--text-on-primary)]'
                                        : 'bg-[var(--primary-soft)] text-[var(--primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[color-mix(in_srgb,var(--primary)_18%,transparent)]',
                                    )}
                                  >
                                    <span className="inline-grid place-items-center [&>*]:col-start-1 [&>*]:row-start-1">
                                      <span className={dangDat ? 'invisible' : undefined}>Định vị</span>
                                      <span className={dangDat ? undefined : 'invisible'}>Đang chọn...</span>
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
                      <div className="shrink-0 space-y-0.5 pt-1">
                        <div className="flex items-center justify-between gap-2 px-3 pb-1">
                          <p className="text-xs font-semibold text-[var(--text-primary)]">
                            Máy tính trong phòng
                          </p>
                          <span className="shrink-0 text-xs font-medium tabular-nums text-[var(--text-primary)] opacity-75">
                            {dinhDangSo(danhSachBan.length)} trên sơ đồ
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
                                'flex min-h-[44px] md:min-h-[38px] w-full items-center justify-between gap-2 rounded-[var(--radius-4)] px-3 py-1.5 text-left text-xs transition-[background-color,transform] duration-[var(--duration-fast)] ease-[var(--ease-out)] active:scale-[0.985] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)]',
                                active
                                  ? 'bg-[var(--bg-subtle-hover)]'
                                  : 'bg-transparent hover:bg-[var(--bg-inset)]',
                              )}
                            >
                              <div className="flex min-w-0 items-center gap-2">
                                <span
                                  className="inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full border-2 bg-[var(--bg-surface)] px-1 text-xs font-semibold tabular-nums text-[var(--text-primary)]"
                                  style={{ borderColor: dotColor }}
                                >
                                  {idx + 1}
                                </span>
                                <div className="min-w-0">
                                  <p
                                    title={ban.tenHienThi ?? ban.may.tenMay}
                                    className="truncate font-medium text-[var(--text-primary)]"
                                  >
                                    {ban.tenHienThi ?? rutGonTenQuayTrongPhong(ban.may.tenMay)}
                                  </p>
                                  <p className="truncate font-mono text-xs text-[var(--text-primary)]">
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
                          title="Khôi phục mặc định"
                          className="-mr-2 inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium text-[var(--primary)] transition-[background-color,transform] duration-[var(--duration-fast)] ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--primary-soft)] active:scale-[0.97] cursor-pointer disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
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

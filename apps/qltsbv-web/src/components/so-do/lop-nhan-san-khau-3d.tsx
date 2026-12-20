'use client';

import { memo, type MutableRefObject } from 'react';
import {
  MO_TA_TANG_3D,
  THU_TU_KHU_NGOAI,
  rutGonTenKhoa,
  type BanMayTinh3D,
} from '@/components/so-do/bo-cuc-khong-gian-3d';
import type { DuLieuPopover3D } from '@/components/so-do/popover-thong-tin-3d';
import type {
  CapXem3D,
  KhoaTrongMoHinh,
  MucTieuDinhViPhong,
  NhomTangLoc3D,
  TangTrongMoHinh,
  VungLienKetTang3D,
} from '@/components/so-do/thanh-quan-ly-phai-3d';
import {
  StatusDot,
  layMauTrangThaiDonVi,
  layMauTrangThaiMay,
} from '@/components/ui/status-badge';
import { boGhiChuNgoac, dinhDangSo } from '@/lib/format';
import { cn } from '@/lib/utils';

const NHAN_NGAN_TANG_DONG: Record<string, string> = {
  KXN: 'Xét nghiệm',
  KRH: 'Nha khoa',
  KK2: 'Khám 2',
  KK3: 'Khám 3',
  PHCQT: 'Tổ chức - HC',
  PTTR: 'Thanh tra',
  PQLCL: 'Chất lượng',
  PKHTH: 'Kế hoạch TH',
  PQTTB: 'Quản trị TB',
  PKHDV: 'Phát triển DV',
  PTCKT: 'Tài chính - KT',
  PDD: 'Điều dưỡng',
  PCSKH: 'Chăm sóc KH',
  PCNTT: 'Phòng CNTT',
  PTT: 'Truyền thông',
  PBGD: 'Ban Giám đốc',
};

export interface LopNhanSanKhau3DProps {
  capXem: CapXem3D;
  hienNhan: boolean;
  daDoSanKhau: boolean;
  laManHinhRong: boolean;
  mayTinhKhoaLoading: boolean;
  danhSachTang: TangTrongMoHinh[];
  khoaNgoaiList: KhoaTrongMoHinh[];
  tangDangChon: TangTrongMoHinh | null;
  tangHieuLucThuTu: number | null;
  tangHoverThuTu: number | null;
  tangNoiBatSet: ReadonlySet<number>;
  khuNgoaiHoverMa: string | null;
  khoaHoverId: string | null;
  khoaDinhViId: string | null;
  maKhoaLocSet: ReadonlySet<string> | null;
  tomTatLocTheoTangMap: Map<number, NhomTangLoc3D>;
  vungLienKetTangDangChon: VungLienKetTang3D[];
  danhSachBan: BanMayTinh3D[];
  banDangChonMayId: string | null;
  pinElMapRef: MutableRefObject<Map<string, HTMLButtonElement>>;
  onHoverTang: (thuTu: number | null) => void;
  onHoverKhuNgoai: (ma: string | null) => void;
  onHoverKhoa: (khoaId: string | null) => void;
  onHoverMay: (mayId: string | null) => void;
  onChonTangCap1: (thuTu: number, vaoNgay: boolean) => void;
  onChonPhongTrenTang: (mucTieu: MucTieuDinhViPhong) => void;
  onChonMayTrongPhong: (mayId: string) => void;
  onPrefetchKhoa: (khoaId: string) => void;
  onMoPopover3D: (data: DuLieuPopover3D, boQuaKiemTraHover?: boolean) => void;
  onDatHenAnPopover3D: () => void;
  onAnPopover3DNgay: () => void;
  taoDuLieuPopoverTang: (tang: TangTrongMoHinh, locTang?: NhomTangLoc3D | null) => DuLieuPopover3D;
  taoDuLieuPopoverKhoa: (
    khoa: KhoaTrongMoHinh,
    viTriKhuVuc: string,
    locTang?: NhomTangLoc3D | null,
  ) => DuLieuPopover3D;
  taoDuLieuPopoverMay: (ban: BanMayTinh3D) => DuLieuPopover3D;
  taoMucTieuTuKhoa: (khoa: KhoaTrongMoHinh, thuTuTang: number, tenTang?: string) => MucTieuDinhViPhong;
  taoMucTieuTuLienKet: (
    lk: VungLienKetTang3D,
    tang: { thuTu: number; tenTang: string },
  ) => MucTieuDinhViPhong;
}

/**
 * Lớp nhãn 1:1 (nút ghim tầng / khoa / máy) tách riêng bằng React.memo:
 * - Tọa độ cập nhật trực tiếp qua GPU composite-only `transform` ở 60 FPS (0 re-render trong rAF).
 * - Dây dẫn & chấm neo vẽ thẳng lên 2D Canvas để loại bỏ hoàn toàn SVG layout/style thrash theo khung hình.
 * - Khi đổi góc nhìn (Mặt tiền/3D/2D), tách tầng, xoay/di chuyển hoặc thu phóng, toàn bộ lớp nhãn bỏ qua re-render 100%.
 */
export const LopNhanSanKhau3D = memo(function LopNhanSanKhau3D({
  capXem,
  hienNhan,
  daDoSanKhau,
  laManHinhRong,
  mayTinhKhoaLoading,
  danhSachTang,
  khoaNgoaiList,
  tangDangChon,
  tangHieuLucThuTu,
  tangHoverThuTu,
  tangNoiBatSet,
  khuNgoaiHoverMa,
  khoaHoverId,
  khoaDinhViId,
  maKhoaLocSet,
  tomTatLocTheoTangMap,
  vungLienKetTangDangChon,
  danhSachBan,
  banDangChonMayId,
  pinElMapRef,
  onHoverTang,
  onHoverKhuNgoai,
  onHoverKhoa,
  onHoverMay,
  onChonTangCap1,
  onChonPhongTrenTang,
  onChonMayTrongPhong,
  onPrefetchKhoa,
  onMoPopover3D,
  onDatHenAnPopover3D,
  onAnPopover3DNgay,
  taoDuLieuPopoverTang,
  taoDuLieuPopoverKhoa,
  taoDuLieuPopoverMay,
  taoMucTieuTuKhoa,
  taoMucTieuTuLienKet,
}: LopNhanSanKhau3DProps) {
  if (capXem === 'toa-nha') {
    return (
      <div
        key="labels-toa-nha"
        data-bv3d-hud="true"
        className={cn(
          'pointer-events-none absolute inset-0 z-15 overflow-hidden [contain:layout_style] transition-opacity duration-[var(--duration-normal)] motion-reduce:transition-none',
          hienNhan && daDoSanKhau ? 'mac-route-enter opacity-100' : 'invisible opacity-0',
        )}
      >
        {khoaNgoaiList.map((kp) => {
          const key = `ngoai-${kp.maKhoaPhong}`;
          const laNoiBatNgoai = tangNoiBatSet.has(THU_TU_KHU_NGOAI);
          const laAnBoiLoc = tangNoiBatSet.size > 0 && !laNoiBatNgoai;
          const laDangChon = laNoiBatNgoai || khoaDinhViId === kp.id;
          const laDangHover = khuNgoaiHoverMa === kp.maKhoaPhong && !laDangChon;
          return (
            <button
              key={kp.id}
              data-bv3d-pin="true"
              ref={(el) => {
                if (el) pinElMapRef.current.set(key, el);
                else pinElMapRef.current.delete(key);
              }}
              type="button"
              tabIndex={laAnBoiLoc ? -1 : 0}
              aria-hidden={laAnBoiLoc}
              aria-label={`Xem chi tiết phòng ${boGhiChuNgoac(kp.tenKhoaPhong)} trên mô hình 3D`}
              onPointerEnter={(e) => {
                if (e.pointerType !== 'mouse' || laAnBoiLoc) return;
                onHoverKhuNgoai(kp.maKhoaPhong);
                onPrefetchKhoa(kp.id);
                onMoPopover3D(taoDuLieuPopoverKhoa(kp, 'Khu ngoài trời'));
              }}
              onPointerDown={() => {
                if (!laAnBoiLoc) onPrefetchKhoa(kp.id);
              }}
              onPointerLeave={(e) => {
                if (e.pointerType !== 'mouse') return;
                onHoverKhuNgoai(null);
                onDatHenAnPopover3D();
              }}
              onFocus={() => {
                if (laAnBoiLoc) return;
                onHoverKhuNgoai(kp.maKhoaPhong);
                onPrefetchKhoa(kp.id);
                onMoPopover3D(taoDuLieuPopoverKhoa(kp, 'Khu ngoài trời'), true);
              }}
              onBlur={() => {
                onHoverKhuNgoai(null);
                onDatHenAnPopover3D();
              }}
              onClick={(e) => {
                e.stopPropagation();
                if (laAnBoiLoc) return;
                onChonPhongTrenTang(taoMucTieuTuKhoa(kp, THU_TU_KHU_NGOAI, 'Khu ngoài trời'));
              }}
              data-hover={laDangHover ? 'true' : undefined}
              className={cn(
                "pointer-events-auto absolute left-0 top-0 flex h-[26px] items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 text-xs leading-none will-change-transform transition-[background-color,color,opacity] after:absolute after:-inset-2 after:content-[''] [@media(hover:hover)_and_(pointer:fine)]:after:hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]",
                laDangChon
                  ? 'z-20 bg-[var(--primary-solid)] text-[var(--text-on-primary)] shadow-[var(--shadow-glass)]'
                  : laDangHover
                    ? 'mac-pin-3d-glass z-10 text-[var(--text-primary)]'
                    : 'mac-pin-3d-glass text-[var(--text-primary)]',
              )}
            >
              <span className="font-bold">{rutGonTenKhoa(kp.tenKhoaPhong)}</span>
              <span
                className={cn(
                  'inline-flex shrink-0 items-center gap-1 text-xs font-semibold tabular-nums',
                  laDangChon
                    ? 'text-[var(--text-on-primary)]'
                    : 'text-[var(--text-primary)] opacity-80',
                )}
              >
                {kp.huHong > 0 || kp.dangSuaChua > 0 ? (
                  <span
                    className="h-1.5 w-1.5 shrink-0 rounded-full"
                    style={{
                      backgroundColor: laDangChon ? 'var(--text-on-primary)' : layMauTrangThaiDonVi(kp),
                    }}
                  />
                ) : null}
                {dinhDangSo(kp.tongMayTinh)}
              </span>
            </button>
          );
        })}

        {danhSachTang.map((tang) => {
          const key = `t-${tang.thuTu}`;
          const laNoiBatKhoa = tangNoiBatSet.has(tang.thuTu);
          const laAnBoiLoc = tangNoiBatSet.size > 0 && !laNoiBatKhoa;
          const laDangChon = tang.thuTu === tangHieuLucThuTu || laNoiBatKhoa;
          const laDangHover = tang.thuTu === tangHoverThuTu && !laDangChon;
          const tomTatLoc = laNoiBatKhoa ? tomTatLocTheoTangMap.get(tang.thuTu) : undefined;
          const meta = MO_TA_TANG_3D[tang.thuTu];
          const coCanhBao = tang.huHong > 0 || tang.dangSuaChua > 0;
          const soMayHienThi = tomTatLoc ? tomTatLoc.soMay : tang.tongMayTinh;
          return (
            <button
              key={tang.id}
              data-bv3d-pin="true"
              ref={(el) => {
                if (el) pinElMapRef.current.set(key, el);
                else pinElMapRef.current.delete(key);
              }}
              type="button"
              tabIndex={laAnBoiLoc ? -1 : 0}
              aria-hidden={laAnBoiLoc}
              aria-label={`${tang.tenTang}: ${dinhDangSo(soMayHienThi)} máy tính`}
              onPointerEnter={(e) => {
                if (e.pointerType !== 'mouse' || laAnBoiLoc) return;
                onHoverTang(tang.thuTu);
                onMoPopover3D(taoDuLieuPopoverTang(tang, tomTatLoc));
              }}
              onPointerLeave={(e) => {
                if (e.pointerType !== 'mouse') return;
                onHoverTang(null);
                onDatHenAnPopover3D();
              }}
              onFocus={() => {
                if (laAnBoiLoc) return;
                onHoverTang(tang.thuTu);
                onMoPopover3D(taoDuLieuPopoverTang(tang, tomTatLoc), true);
              }}
              onBlur={() => {
                onHoverTang(null);
                onDatHenAnPopover3D();
              }}
              onClick={(e) => {
                e.stopPropagation();
                if (laAnBoiLoc) return;
                onChonTangCap1(tang.thuTu, tangHieuLucThuTu === tang.thuTu || laNoiBatKhoa);
              }}
              data-hover={laDangHover ? 'true' : undefined}
              className={cn(
                "pointer-events-auto absolute left-0 top-0 flex h-[26px] items-center gap-2 whitespace-nowrap rounded-full px-2.5 text-xs leading-none will-change-transform transition-[background-color,color,opacity] after:absolute after:-inset-2 after:content-[''] [@media(hover:hover)_and_(pointer:fine)]:after:hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]",
                laManHinhRong && (tomTatLoc ? 'w-[224px]' : 'w-[204px]'),
                laDangChon
                  ? 'z-20 bg-[var(--primary-solid)] text-[var(--text-on-primary)] shadow-[var(--shadow-glass)]'
                  : laDangHover
                    ? 'mac-pin-3d-glass z-10 text-[var(--text-primary)]'
                    : 'mac-pin-3d-glass text-[var(--text-primary)]',
              )}
            >
              <span className={cn('shrink-0 text-left font-bold', laManHinhRong && 'w-[30px]')}>
                {meta?.nhanNgan ?? `T${tang.thuTu}`}
              </span>
              {laManHinhRong ? (
                <span
                  className={cn(
                    'min-w-0 flex-1 truncate text-left text-xs font-medium',
                    laDangChon ? 'text-[var(--text-on-primary)]' : 'text-[var(--text-primary)]',
                  )}
                >
                  {tomTatLoc ? tomTatLoc.nhanCalloutLoc : (meta?.nhanCallout ?? tang.tenTang)}
                </span>
              ) : null}
              <span
                className={cn(
                  'inline-flex shrink-0 items-center justify-end gap-1 text-right text-xs font-semibold tabular-nums',
                  laManHinhRong && 'min-w-[22px]',
                  laDangChon
                    ? 'text-[var(--text-on-primary)]'
                    : 'text-[var(--text-primary)] opacity-80',
                )}
              >
                {coCanhBao ? (
                  <StatusDot
                    color={
                      laDangChon
                        ? 'var(--text-on-primary)'
                        : tang.huHong > 0
                          ? 'var(--status-dot-error)'
                          : 'var(--status-dot-warning)'
                    }
                  />
                ) : null}
                {dinhDangSo(soMayHienThi)}
              </span>
            </button>
          );
        })}
      </div>
    );
  }

  if (capXem === 'san-tang' && tangDangChon) {
    return (
      <div
        key={`labels-san-tang-${tangDangChon.thuTu}`}
        data-bv3d-hud="true"
        className={cn(
          'pointer-events-none absolute inset-0 z-15 overflow-hidden [contain:layout_style] transition-opacity duration-[var(--duration-normal)] motion-reduce:transition-none',
          hienNhan && daDoSanKhau ? 'mac-route-enter opacity-100' : 'invisible opacity-0',
        )}
      >
        {tangDangChon.khoaList
          .filter((khoa) => !maKhoaLocSet || maKhoaLocSet.has(khoa.maKhoaPhong))
          .map((khoa) => {
            const key = `k-${khoa.id}`;
            const isHover = khoaHoverId === khoa.id;
            const isFocused = khoaDinhViId === khoa.id;
            const laDangCachLy = Boolean(maKhoaLocSet);
            const coCanhBao = khoa.huHong > 0 || khoa.dangSuaChua > 0;
            const laTangDong = !laDangCachLy && tangDangChon.khoaList.length >= 12;
            const nhanHien =
              !laManHinhRong || laTangDong
                ? (NHAN_NGAN_TANG_DONG[khoa.maKhoaPhong] ?? rutGonTenKhoa(khoa.tenKhoaPhong))
                : rutGonTenKhoa(khoa.tenKhoaPhong);
            const soMayPill =
              laDangCachLy && khoa.maKhoaPhong === 'PCNTT' && tangDangChon.thuTu === 2
                ? (tomTatLocTheoTangMap
                    .get(2)
                    ?.donVi.find((d) => d.id === khoa.id)?.soMay ??
                  Math.max(1, khoa.tongMayTinh - 3))
                : laDangCachLy && khoa.maKhoaPhong === 'QTM' && tangDangChon.thuTu === 7
                  ? (tomTatLocTheoTangMap.get(7)?.soMay ?? khoa.tongMayTinh)
                  : khoa.maKhoaPhong === 'PTCKT' && tangDangChon.thuTu === 2
                    ? Math.max(
                        1,
                        khoa.tongMayTinh -
                          khoa.phongLamViec
                            .filter((p) => p.tenPhong.toLowerCase().includes('quầy thu'))
                            .reduce((acc, p) => acc + p.soMayTheoCay, 0),
                      )
                    : khoa.tongMayTinh;
            const viTriKhuVuc = tangDangChon.tenTang;
            return (
              <button
                key={khoa.id}
                data-bv3d-pin="true"
                ref={(el) => {
                  if (el) pinElMapRef.current.set(key, el);
                  else pinElMapRef.current.delete(key);
                }}
                type="button"
                onPointerEnter={(e) => {
                  if (e.pointerType !== 'mouse') return;
                  onHoverKhoa(khoa.id);
                  onPrefetchKhoa(khoa.id);
                  if (isFocused) return;
                  const locKhoaTrenTang =
                    laDangCachLy &&
                    ((khoa.maKhoaPhong === 'PCNTT' && tangDangChon.thuTu === 2) ||
                      (khoa.maKhoaPhong === 'QTM' && tangDangChon.thuTu === 7))
                      ? tomTatLocTheoTangMap.get(tangDangChon.thuTu)
                      : null;
                  onMoPopover3D(taoDuLieuPopoverKhoa(khoa, viTriKhuVuc, locKhoaTrenTang));
                }}
                onPointerDown={() => onPrefetchKhoa(khoa.id)}
                onPointerLeave={(e) => {
                  if (e.pointerType !== 'mouse') return;
                  onHoverKhoa(null);
                  onDatHenAnPopover3D();
                }}
                onFocus={() => {
                  onHoverKhoa(khoa.id);
                  onPrefetchKhoa(khoa.id);
                  if (isFocused) return;
                  const locKhoaTrenTang =
                    laDangCachLy &&
                    ((khoa.maKhoaPhong === 'PCNTT' && tangDangChon.thuTu === 2) ||
                      (khoa.maKhoaPhong === 'QTM' && tangDangChon.thuTu === 7))
                      ? tomTatLocTheoTangMap.get(tangDangChon.thuTu)
                      : null;
                  onMoPopover3D(taoDuLieuPopoverKhoa(khoa, viTriKhuVuc, locKhoaTrenTang), true);
                }}
                onBlur={() => {
                  onHoverKhoa(null);
                  onDatHenAnPopover3D();
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  onChonPhongTrenTang(
                    taoMucTieuTuKhoa(khoa, tangDangChon.thuTu, tangDangChon.tenTang),
                  );
                }}
                aria-label={
                  isFocused
                    ? `Phóng to xem vị trí máy tính trong ${boGhiChuNgoac(khoa.tenKhoaPhong)} — ${dinhDangSo(soMayPill)} máy tính`
                    : `Định vị ${boGhiChuNgoac(khoa.tenKhoaPhong)} trên mặt bằng tầng — ${dinhDangSo(soMayPill)} máy tính`
                }
                className={cn(
                  "pointer-events-auto absolute left-0 top-0 flex h-[26px] items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 text-xs font-semibold leading-none will-change-transform transition-[background-color,color,opacity] after:absolute after:-inset-2 after:content-[''] [@media(hover:hover)_and_(pointer:fine)]:after:hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]",
                  isHover || isFocused || laDangCachLy
                    ? 'z-30 bg-[var(--primary-solid)] text-[var(--text-on-primary)] shadow-[var(--shadow-glass)]'
                    : khoaDinhViId
                      ? 'mac-pin-3d-glass z-10 text-[var(--text-primary)] opacity-85 [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-100'
                      : 'mac-pin-3d-glass z-10 text-[var(--text-primary)]',
                )}
              >
                <StatusDot
                  color={
                    isHover || isFocused || laDangCachLy
                      ? 'var(--text-on-primary)'
                      : coCanhBao
                        ? khoa.huHong > 0
                          ? 'var(--status-dot-error)'
                          : 'var(--status-dot-warning)'
                        : 'var(--status-dot-ok)'
                  }
                />
                <span
                  className={cn(
                    'truncate',
                    laDangCachLy || isFocused || tangDangChon.khoaList.length <= 4
                      ? 'max-w-[235px]'
                      : 'max-w-[144px]',
                  )}
                >
                  {nhanHien}
                </span>
                <span
                  className={cn(
                    'rounded-full px-1.5 py-0 text-xs font-semibold tabular-nums',
                    isHover || isFocused || laDangCachLy
                      ? 'bg-[color-mix(in_srgb,var(--text-on-primary)_16%,transparent)] text-[var(--text-on-primary)]'
                      : 'bg-[var(--bg-subtle)] text-[var(--text-primary)]',
                  )}
                >
                  {dinhDangSo(soMayPill)}
                </span>
              </button>
            );
          })}

        {vungLienKetTangDangChon
          .filter(
            (lk) =>
              !maKhoaLocSet ||
              maKhoaLocSet.has(lk.ma) ||
              maKhoaLocSet.has(lk.khoaGoc.maKhoaPhong),
          )
          .map((lk) => {
            const key = `k-${lk.id}`;
            const isHover = khoaHoverId === lk.id;
            const isFocused = khoaDinhViId === lk.id;
            const laDangCachLy = Boolean(maKhoaLocSet);
            const popoverLk: DuLieuPopover3D = {
              loai: 'khoa',
              khoaId: lk.id,
              khoaGocId: lk.khoaGoc.id,
              maKhoaPhong: lk.ma,
              tenKhoaPhong: lk.tenHienThi,
              viTriKhuVuc: tangDangChon.tenTang,
              tongMayTinh: lk.soMay,
              dangSuDung: lk.soMay,
              dangSuaChua: 0,
              huHong: 0,
              soPhong: 1,
              tomTatPhong: lk.tomTatPhong,
            };
            return (
              <button
                key={lk.id}
                data-bv3d-pin="true"
                ref={(el) => {
                  if (el) pinElMapRef.current.set(key, el);
                  else pinElMapRef.current.delete(key);
                }}
                type="button"
                onPointerEnter={(e) => {
                  if (e.pointerType !== 'mouse') return;
                  onHoverKhoa(lk.id);
                  onPrefetchKhoa(lk.khoaGoc.id);
                  if (isFocused) return;
                  onMoPopover3D(popoverLk);
                }}
                onPointerDown={() => onPrefetchKhoa(lk.khoaGoc.id)}
                onPointerLeave={(e) => {
                  if (e.pointerType !== 'mouse') return;
                  onHoverKhoa(null);
                  onDatHenAnPopover3D();
                }}
                onFocus={() => {
                  onHoverKhoa(lk.id);
                  onPrefetchKhoa(lk.khoaGoc.id);
                  if (isFocused) return;
                  onMoPopover3D(popoverLk, true);
                }}
                onBlur={() => {
                  onHoverKhoa(null);
                  onDatHenAnPopover3D();
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  onChonPhongTrenTang(taoMucTieuTuLienKet(lk, tangDangChon));
                }}
                aria-label={
                  isFocused
                    ? `Phóng to xem vị trí máy tính trong ${boGhiChuNgoac(lk.tenHienThi)} — ${dinhDangSo(lk.soMay)} máy tính`
                    : `Định vị ${boGhiChuNgoac(lk.tenHienThi)} trên mặt bằng tầng — ${dinhDangSo(lk.soMay)} máy tính`
                }
                className={cn(
                  "pointer-events-auto absolute left-0 top-0 flex h-[26px] items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 text-xs font-semibold leading-none will-change-transform transition-[background-color,color,opacity] after:absolute after:-inset-2 after:content-[''] [@media(hover:hover)_and_(pointer:fine)]:after:hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]",
                  isHover || isFocused || laDangCachLy
                    ? 'z-30 bg-[var(--primary-solid)] text-[var(--text-on-primary)] shadow-[var(--shadow-glass)]'
                    : khoaDinhViId
                      ? 'mac-pin-3d-glass z-15 text-[var(--text-primary)] opacity-85 [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-100'
                      : 'mac-pin-3d-glass z-15 text-[var(--text-primary)]',
                )}
              >
                <StatusDot
                  color={
                    isHover || isFocused || laDangCachLy
                      ? 'var(--text-on-primary)'
                      : layMauTrangThaiDonVi(lk.khoaGoc)
                  }
                />
                <span className="truncate max-w-[160px]">{lk.nhanNgan}</span>
                <span
                  className={cn(
                    'rounded-full px-1.5 py-0 text-xs font-semibold tabular-nums',
                    isHover || isFocused || laDangCachLy
                      ? 'bg-[color-mix(in_srgb,var(--text-on-primary)_16%,transparent)] text-[var(--text-on-primary)]'
                      : 'bg-[var(--warning-soft)] text-[var(--warning)]',
                  )}
                >
                  {dinhDangSo(lk.soMay)}
                </span>
              </button>
            );
          })}
      </div>
    );
  }

  if (capXem === 'goc-phong' && !mayTinhKhoaLoading) {
    return (
      <div
        key="labels-goc-phong"
        data-bv3d-hud="true"
        className={cn(
          'pointer-events-none absolute inset-0 z-15 overflow-hidden [contain:layout_style] transition-opacity duration-[var(--duration-normal)] motion-reduce:transition-none',
          hienNhan && daDoSanKhau ? 'mac-route-enter opacity-100' : 'invisible opacity-0',
        )}
      >
        {danhSachBan.map((ban) => {
          const key = `m-${ban.may.id}`;
          const dangChon = banDangChonMayId === ban.may.id;
          const dotColor = layMauTrangThaiMay(ban.may.trangThai);
          return (
            <button
              key={ban.may.id}
              data-bv3d-pin="true"
              ref={(el) => {
                if (el) pinElMapRef.current.set(key, el);
                else pinElMapRef.current.delete(key);
              }}
              type="button"
              data-may-pin={ban.may.maTaiSan}
              aria-label={`${boGhiChuNgoac(ban.tenHienThi ?? ban.may.tenMay)} — ${ban.may.maTaiSan}`}
              onPointerEnter={(e) => {
                if (e.pointerType !== 'mouse') return;
                onHoverMay(ban.may.id);
                onMoPopover3D(taoDuLieuPopoverMay(ban));
              }}
              onPointerLeave={(e) => {
                if (e.pointerType !== 'mouse') return;
                onHoverMay(null);
                onDatHenAnPopover3D();
              }}
              onFocus={() => {
                onHoverMay(ban.may.id);
                onMoPopover3D(taoDuLieuPopoverMay(ban), true);
              }}
              onBlur={() => {
                onHoverMay(null);
                onDatHenAnPopover3D();
              }}
              onClick={(e) => {
                e.stopPropagation();
                onAnPopover3DNgay();
                onChonMayTrongPhong(ban.may.id);
              }}
              className={cn(
                "pointer-events-auto absolute left-0 top-0 flex h-[24px] items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 text-xs font-semibold leading-none will-change-transform transition-colors after:absolute after:-inset-2 after:content-[''] [@media(hover:hover)_and_(pointer:fine)]:after:hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]",
                dangChon
                  ? 'z-30 bg-[var(--primary-solid)] text-[var(--text-on-primary)] shadow-[var(--shadow-glass)]'
                  : 'mac-pin-3d-glass z-15 text-[var(--text-primary)]',
              )}
            >
              <StatusDot color={dangChon ? 'var(--text-on-primary)' : dotColor} />
              <span className="max-w-[144px] truncate font-sans tracking-tight">
                {ban.nhanNgan}
              </span>
            </button>
          );
        })}
      </div>
    );
  }

  return null;
});

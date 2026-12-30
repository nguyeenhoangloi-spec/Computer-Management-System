'use client';

import type { MayTinhListItem } from '@qltsbv/types';
import {
  memo,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type MutableRefObject,
  type ReactNode,
} from 'react';
import { ChevronRight, Loader2 } from '@/components/icons/qltsbv-icons';
import { rutGonTenKhoa } from '@/components/so-do/bo-cuc-khong-gian-3d';
import type {
  KhoaTrongMoHinh,
  MucTieuDinhViPhong,
  TangTrongMoHinh,
} from '@/components/so-do/thanh-quan-ly-phai-3d';
import { EmptyStateDoodle } from '@/components/ui/empty-state-doodles';
import { FloatingPopup } from '@/components/ui/surface';
import { boGhiChuNgoac, dinhDangSo } from '@/lib/format';
import { boDauTimKiem, dinhDangNhanTangNgan } from '@/lib/nhom-khoa-nhieu-tang';
import { cn } from '@/lib/utils';

export interface KetQuaTimTang3D {
  tang: TangTrongMoHinh;
  nhanNgan: string;
  soMayHienThi: number;
  donViPreview: Array<{
    id: string;
    ten: string;
    soMay: number;
    kp: KhoaTrongMoHinh;
    phongId: string | null;
    tangNguon: number;
  }>;
  tongDonVi: number;
}

export interface KetQuaTimKhoa3D {
  value: string;
  tenHienThi: string;
  tenToaNha: string | null;
  tenTangHienThi: string;
  tomTatTang: string;
  tongMay: number;
  soTangLoc: number;
  mucTieuDinhVi: MucTieuDinhViPhong | null;
}

export interface DuLieuGoiYTim3D {
  tuKhoaTim: string;
  tuKhoaDebounce: string;
  ketQuaTimNhanh: {
    tang: KetQuaTimTang3D[];
    khoa: KetQuaTimKhoa3D[];
  };
  dangTaiMay: boolean;
  danhSachMay: MayTinhListItem[];
}

export interface GoiYTimKiem3DProps {
  open: boolean;
  listboxId: string;
  duLieu: DuLieuGoiYTim3D;
  tatCaKhoa: ReadonlyArray<KhoaTrongMoHinh>;
  keyDownHandlerRef: MutableRefObject<((e: ReactKeyboardEvent<HTMLInputElement>) => boolean) | null>;
  onActiveOptionIdChange?: (id: string | undefined) => void;
  onChonTang: (thuTuTang: number) => void;
  onChonDonViTrongTang?: (dv: KetQuaTimTang3D['donViPreview'][number]) => void;
  onChonKhoa: (khoa: KetQuaTimKhoa3D) => void;
  onChonMay: (may: MayTinhListItem) => void;
  onChonTuKhoaMau?: (tuKhoa: string) => void;
  onXoaTuKhoa: () => void;
}

type MucKetQuaPhang =
  | { id: string; loai: 'tang'; item: KetQuaTimTang3D }
  | { id: string; loai: 'khoa'; item: KetQuaTimKhoa3D }
  | { id: string; loai: 'may'; item: MayTinhListItem };

/**
 * Tô nhấn tinh tế đoạn văn bản khớp từ khóa tiếng Việt (bỏ dấu & không phân biệt hoa/thường),
 * giữ nguyên trọn vẹn ký tự có dấu gốc để không bao giờ vỡ chữ.
 */
function HighlightKhop({ text, query }: { text: string; query: string }): ReactNode {
  const qNorm = boDauTimKiem(query.trim());
  if (!qNorm || qNorm.length < 1) return text;

  const chars = Array.from(text);
  const normChars = chars.map((ch) => boDauTimKiem(ch));
  const fullNorm = normChars.join('');

  // Map từng vị trí trong chuỗi đã chuẩn hóa về chỉ số ký tự gốc
  const origIdxByNormPos: number[] = [];
  for (let i = 0; i < normChars.length; i += 1) {
    const seg = normChars[i]!;
    for (let k = 0; k < seg.length; k += 1) {
      origIdxByNormPos.push(i);
    }
  }

  const startNorm = fullNorm.indexOf(qNorm);
  if (startNorm < 0) return text;

  const endNorm = startNorm + qNorm.length - 1;
  const startChar = origIdxByNormPos[startNorm];
  const endChar = origIdxByNormPos[endNorm];
  if (startChar === undefined || endChar === undefined) return text;

  const before = chars.slice(0, startChar).join('');
  const match = chars.slice(startChar, endChar + 1).join('');
  const after = chars.slice(endChar + 1).join('');

  return (
    <>
      {before}
      <mark className="bg-transparent font-semibold text-[var(--primary)]">{match}</mark>
      {after}
    </>
  );
}

/**
 * Bảng gợi ý tìm kiếm định vị trên Mô hình 3D:
 * - Tách riêng chuyển động trượt êm `.mac-search-panel-popover`, đồng trục 100% với ô tìm kiếm (`inset-x-0`).
 * - Khóa chiều cao ổn định (`h-[min(284px,46dvh)] sm:h-[296px]`) để tuyệt đối không giãn dài / thu giật theo từng ký tự gõ.
 * - Hỗ trợ đầy đủ phím mũi tên ↑/↓, Home/End, Enter kèm đánh dấu dòng đang chọn và tô nhấn từ khóa khớp.
 */
export const GoiYTimKiem3D = memo(function GoiYTimKiem3D({
  open,
  listboxId,
  duLieu,
  tatCaKhoa,
  keyDownHandlerRef,
  onActiveOptionIdChange,
  onChonTang,
  onChonKhoa,
  onChonMay,
  onXoaTuKhoa,
}: GoiYTimKiem3DProps) {
  const tuKhoaTrim = duLieu.tuKhoaTim.trim();
  const tuKhoaDebounce = duLieu.tuKhoaDebounce.trim();
  const dangChoDebounce = tuKhoaTrim.length >= 2 && tuKhoaTrim !== tuKhoaDebounce;
  const dangChoApiMay = tuKhoaTrim.length >= 2 && (dangChoDebounce || duLieu.dangTaiMay);

  const danhSachMayHienThi = useMemo(
    () => (tuKhoaTrim.length >= 2 && !dangChoDebounce ? duLieu.danhSachMay : []),
    [dangChoDebounce, duLieu.danhSachMay, tuKhoaTrim.length],
  );

  const khoaById = useMemo(
    () => new Map(tatCaKhoa.map((k) => [k.id, k])),
    [tatCaKhoa],
  );

  const mucPhang = useMemo<MucKetQuaPhang[]>(() => {
    const out: MucKetQuaPhang[] = [];
    for (const item of duLieu.ketQuaTimNhanh.tang) {
      out.push({ id: `${listboxId}-tang-${item.tang.id}`, loai: 'tang', item });
    }
    for (const item of duLieu.ketQuaTimNhanh.khoa) {
      out.push({ id: `${listboxId}-khoa-${item.value}`, loai: 'khoa', item });
    }
    for (const item of danhSachMayHienThi) {
      out.push({ id: `${listboxId}-may-${item.id}`, loai: 'may', item });
    }
    return out;
  }, [danhSachMayHienThi, duLieu.ketQuaTimNhanh.khoa, duLieu.ketQuaTimNhanh.tang, listboxId]);

  const [activeIdx, setActiveIdx] = useState(0);
  const [prevQuery, setPrevQuery] = useState(tuKhoaTrim);
  const [prevOpen, setPrevOpen] = useState(open);

  if (tuKhoaTrim !== prevQuery) {
    setPrevQuery(tuKhoaTrim);
    setActiveIdx(0);
  }
  if (open !== prevOpen) {
    setPrevOpen(open);
    if (open) setActiveIdx(0);
  }

  const safeActiveIdx =
    mucPhang.length === 0 ? -1 : Math.max(0, Math.min(activeIdx, mucPhang.length - 1));
  const safeActiveIdxRef = useRef(safeActiveIdx);

  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<Map<string, HTMLButtonElement | null>>(new Map());

  useEffect(() => {
    safeActiveIdxRef.current = safeActiveIdx;
    const activeItem = safeActiveIdx >= 0 ? mucPhang[safeActiveIdx] : undefined;
    onActiveOptionIdChange?.(open ? activeItem?.id : undefined);
  }, [mucPhang, onActiveOptionIdChange, open, safeActiveIdx]);

  // Cuộn nhẹ nhàng dòng đang chọn vào khung nhìn khi di chuyển bằng bàn phím
  useEffect(() => {
    if (!open || safeActiveIdx < 0) return;
    const activeItem = mucPhang[safeActiveIdx];
    if (!activeItem) return;
    const list = scrollerRef.current;
    const el = itemRefs.current.get(activeItem.id);
    if (!list || !el) return;
    const listRect = list.getBoundingClientRect();
    const elRect = el.getBoundingClientRect();
    const pad = 6;
    if (elRect.top < listRect.top + pad) {
      list.scrollTop -= listRect.top + pad - elRect.top;
    } else if (elRect.bottom > listRect.bottom - pad) {
      list.scrollTop += elRect.bottom - (listRect.bottom - pad);
    }
  }, [mucPhang, open, safeActiveIdx]);

  // Điều hướng bàn phím đầy đủ cho thanh tìm kiếm 3D
  useEffect(() => {
    keyDownHandlerRef.current = (e: ReactKeyboardEvent<HTMLInputElement>) => {
      if (!open) return false;
      if (e.key === 'ArrowDown') {
        if (mucPhang.length === 0) return false;
        e.preventDefault();
        const cur = safeActiveIdxRef.current;
        const next = cur < 0 ? 0 : (cur + 1) % mucPhang.length;
        safeActiveIdxRef.current = next;
        setActiveIdx(next);
        return true;
      }
      if (e.key === 'ArrowUp') {
        if (mucPhang.length === 0) return false;
        e.preventDefault();
        const cur = safeActiveIdxRef.current;
        const next = cur < 0 ? mucPhang.length - 1 : (cur - 1 + mucPhang.length) % mucPhang.length;
        safeActiveIdxRef.current = next;
        setActiveIdx(next);
        return true;
      }
      if (e.key === 'Enter' && tuKhoaTrim.length >= 1) {
        const targetIdx = safeActiveIdxRef.current >= 0 ? safeActiveIdxRef.current : 0;
        const target = mucPhang[targetIdx];
        if (!target) return false;
        e.preventDefault();
        if (target.loai === 'tang') onChonTang(target.item.tang.thuTu);
        else if (target.loai === 'khoa') onChonKhoa(target.item);
        else onChonMay(target.item);
        return true;
      }
      return false;
    };
    return () => {
      keyDownHandlerRef.current = null;
    };
  }, [keyDownHandlerRef, mucPhang, onChonKhoa, onChonMay, onChonTang, open, tuKhoaTrim.length]);

  const indexMap = useMemo(() => {
    const map = new Map<string, number>();
    mucPhang.forEach((m, i) => map.set(m.id, i));
    return map;
  }, [mucPhang]);

  const tongKetQua = mucPhang.length;
  const coTang = duLieu.ketQuaTimNhanh.tang.length > 0;
  const coKhoa = duLieu.ketQuaTimNhanh.khoa.length > 0;
  const coMay = danhSachMayHienThi.length > 0;

  return (
    <FloatingPopup
      open={open}
      animated
      variant="search"
      side="bottom"
      align="center"
      data-bv3d-search-panel="true"
      onMouseDown={(e) => e.preventDefault()}
      className="absolute inset-x-0 top-[calc(100%+6px)] z-[var(--z-popover)] flex flex-col overflow-hidden p-0"
    >
      {/* Vùng kết quả khóa chiều cao ổn định: 0px nhảy/giãn thu khi gõ từng ký tự */}
      <div
        ref={scrollerRef}
        id={listboxId}
        role="listbox"
        aria-label="Kết quả tìm kiếm mô hình 3D"
        className="mac-scroll-clean h-[min(284px,46dvh)] sm:h-[296px] overflow-y-auto overscroll-contain p-1.5"
      >
        {tongKetQua > 0 ? (
          <div className="space-y-2">
            {/* Nhóm 1: Tầng tòa nhà */}
            {coTang ? (
              <div className="space-y-0.5">
                <div className="flex items-center justify-between px-2.5 pt-1 text-[length:var(--text-caption)] font-medium text-[var(--text-primary)] opacity-60 select-none">
                  <span>Tầng</span>
                  <span className="tabular-nums">{dinhDangSo(duLieu.ketQuaTimNhanh.tang.length)}</span>
                </div>
                {duLieu.ketQuaTimNhanh.tang.map((item) => {
                  const optId = `${listboxId}-tang-${item.tang.id}`;
                  const flatIdx = indexMap.get(optId) ?? -1;
                  const isActive = flatIdx === safeActiveIdx;
                  return (
                    <button
                      key={item.tang.id}
                      ref={(el) => {
                        itemRefs.current.set(optId, el);
                      }}
                      id={optId}
                      type="button"
                      role="option"
                      aria-selected={isActive}
                      onMouseDown={(e) => e.preventDefault()}
                      onPointerMove={(e) => {
                        if (e.pointerType === 'mouse' && flatIdx >= 0 && activeIdx !== flatIdx) {
                          setActiveIdx(flatIdx);
                        }
                      }}
                      onClick={() => onChonTang(item.tang.thuTu)}
                      className={cn(
                        'flex w-full items-center justify-between gap-2 rounded-[var(--radius-item)] px-2.5 py-2 text-left transition-colors duration-[var(--duration-fast)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)]',
                        isActive ? 'bg-[var(--bg-subtle)]' : 'bg-transparent',
                      )}
                    >
                      <div className="flex min-w-0 flex-1 items-center gap-2.5">
                        <span className="inline-flex min-w-[34px] shrink-0 justify-center rounded-md bg-[var(--primary-soft)] px-1.5 py-0.5 font-mono text-[length:var(--text-caption)] font-semibold text-[var(--primary)]">
                          {item.nhanNgan}
                        </span>
                        <div className="min-w-0 flex-1">
                          <span className="block truncate text-[length:var(--text-body)] font-medium leading-snug text-[var(--text-primary)]">
                            <HighlightKhop text={item.tang.tenTang} query={tuKhoaTrim} />
                          </span>
                          <span className="mt-0.5 block truncate text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-65">
                            {item.tongDonVi > 0
                              ? `${dinhDangSo(item.tongDonVi)} khoa phòng · ${dinhDangSo(item.soMayHienThi)} máy`
                              : `${dinhDangSo(item.soMayHienThi)} máy`}
                          </span>
                        </div>
                      </div>
                      {isActive ? (
                        <span
                          aria-hidden="true"
                          className="hidden sm:inline-flex shrink-0 text-[length:var(--text-caption)] font-medium text-[var(--text-primary)] opacity-55"
                        >
                          ↵
                        </span>
                      ) : null}
                    </button>
                  );
                })}
              </div>
            ) : null}

            {/* Nhóm 2: Khoa / Phòng */}
            {coKhoa ? (
              <div className="space-y-0.5">
                <div className="flex items-center justify-between px-2.5 pt-1 text-[length:var(--text-caption)] font-medium text-[var(--text-primary)] opacity-60 select-none">
                  <span>Khoa phòng</span>
                  <span className="tabular-nums">{dinhDangSo(duLieu.ketQuaTimNhanh.khoa.length)}</span>
                </div>
                {duLieu.ketQuaTimNhanh.khoa.map((k) => {
                  const optId = `${listboxId}-khoa-${k.value}`;
                  const flatIdx = indexMap.get(optId) ?? -1;
                  const isActive = flatIdx === safeActiveIdx;
                  const tenToaNhaGon = k.tenToaNha
                    ? k.tenToaNha.split(/\s+[—–-]\s+/)[0]?.trim() || k.tenToaNha
                    : null;
                  return (
                    <button
                      key={k.value}
                      ref={(el) => {
                        itemRefs.current.set(optId, el);
                      }}
                      id={optId}
                      type="button"
                      role="option"
                      aria-selected={isActive}
                      onMouseDown={(e) => e.preventDefault()}
                      onPointerMove={(e) => {
                        if (e.pointerType === 'mouse' && flatIdx >= 0 && activeIdx !== flatIdx) {
                          setActiveIdx(flatIdx);
                        }
                      }}
                      onClick={() => onChonKhoa(k)}
                      className={cn(
                        'flex w-full items-center justify-between gap-2 rounded-[var(--radius-item)] px-2.5 py-2 text-left transition-colors duration-[var(--duration-fast)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)]',
                        isActive ? 'bg-[var(--bg-subtle)]' : 'bg-transparent',
                      )}
                    >
                      <div className="min-w-0 flex-1">
                        <span className="block truncate text-[length:var(--text-body)] font-medium leading-snug text-[var(--text-primary)]">
                          <HighlightKhop text={k.tenHienThi} query={tuKhoaTrim} />
                        </span>
                        <span className="mt-0.5 inline-flex max-w-full items-center gap-1 truncate text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-65">
                          {tenToaNhaGon ? (
                            <>
                              <span className="truncate">{tenToaNhaGon}</span>
                              <ChevronRight
                                className="h-3 w-3 shrink-0 opacity-65"
                                aria-hidden="true"
                              />
                            </>
                          ) : null}
                          <span className="truncate font-medium text-[var(--text-primary)]">
                            {k.tenTangHienThi}
                          </span>
                        </span>
                      </div>
                      <span className="flex shrink-0 items-center gap-1.5 whitespace-nowrap text-[length:var(--text-caption)] font-medium tabular-nums text-[var(--text-primary)] opacity-65">
                        <span>{dinhDangSo(k.tongMay)}&nbsp;máy</span>
                        {isActive ? (
                          <span aria-hidden="true" className="hidden sm:inline opacity-75">
                            ↵
                          </span>
                        ) : null}
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : null}

            {/* Nhóm 3: Máy tính (chỉ hiện mượt khi API đã có kết quả, không nháy skeleton làm nhảy khung) */}
            {coMay ? (
              <div className="space-y-0.5">
                <div className="flex items-center justify-between px-2.5 pt-1 text-[length:var(--text-caption)] font-medium text-[var(--text-primary)] opacity-60 select-none">
                  <span>Máy tính</span>
                  <span className="tabular-nums">{dinhDangSo(danhSachMayHienThi.length)}</span>
                </div>
                {danhSachMayHienThi.map((may) => {
                  const optId = `${listboxId}-may-${may.id}`;
                  const flatIdx = indexMap.get(optId) ?? -1;
                  const isActive = flatIdx === safeActiveIdx;
                  const kpMay = khoaById.get(may.khoaPhongId);
                  const tenLower = may.tenMay.toLowerCase();
                  const nhanTangMay =
                    kpMay?.maKhoaPhong === 'PCNTT' &&
                    (tenLower.includes('bốc số') || tenLower.includes('thông tin'))
                      ? 'T1'
                      : kpMay?.maKhoaPhong === 'QTM' &&
                          (tenLower.includes('tầng 1') ||
                            tenLower.includes('tiếp nhận') ||
                            (may.tenPhong ?? '').toLowerCase().includes('tầng 1'))
                        ? 'T1'
                        : kpMay?.maKhoaPhong === 'PTCKT' &&
                            (tenLower.includes('trực đêm') ||
                              (may.tenPhong ?? '').toLowerCase().includes('trực đêm'))
                          ? 'T1'
                          : kpMay
                            ? dinhDangNhanTangNgan(kpMay.thuTuTang)
                            : null;
                  const tenDonViGon =
                    kpMay?.maKhoaPhong === 'PCNTT'
                      ? 'Phòng CNTT'
                      : rutGonTenKhoa(may.tenKhoaPhong);
                  return (
                    <button
                      key={may.id}
                      ref={(el) => {
                        itemRefs.current.set(optId, el);
                      }}
                      id={optId}
                      type="button"
                      role="option"
                      aria-selected={isActive}
                      onMouseDown={(e) => e.preventDefault()}
                      onPointerMove={(e) => {
                        if (e.pointerType === 'mouse' && flatIdx >= 0 && activeIdx !== flatIdx) {
                          setActiveIdx(flatIdx);
                        }
                      }}
                      onClick={() => onChonMay(may)}
                      className={cn(
                        'flex w-full items-center justify-between gap-2 rounded-[var(--radius-item)] px-2.5 py-2 text-left transition-colors duration-[var(--duration-fast)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)]',
                        isActive ? 'bg-[var(--bg-subtle)]' : 'bg-transparent',
                      )}
                    >
                      <div className="min-w-0 flex-1">
                        <span className="block truncate text-[length:var(--text-body)] font-medium leading-snug text-[var(--text-primary)]">
                          <HighlightKhop text={boGhiChuNgoac(may.tenMay)} query={tuKhoaTrim} />
                        </span>
                        <span className="mt-0.5 flex items-center gap-1.5 truncate text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-65">
                          {nhanTangMay ? (
                            <span className="inline-flex shrink-0 rounded bg-[var(--bg-subtle)] px-1.5 py-0.5 font-mono text-[length:var(--text-caption)] leading-none font-medium text-[var(--text-primary)]">
                              {nhanTangMay}
                            </span>
                          ) : null}
                          <span className="truncate">{tenDonViGon}</span>
                        </span>
                      </div>
                      <span className="flex shrink-0 items-center gap-1.5 whitespace-nowrap font-mono text-[length:var(--text-caption)] font-medium tabular-nums text-[var(--text-primary)] opacity-70">
                        <span>
                          <HighlightKhop text={may.maTaiSan} query={tuKhoaTrim} />
                        </span>
                        {isActive ? (
                          <span aria-hidden="true" className="hidden font-sans sm:inline opacity-75">
                            ↵
                          </span>
                        ) : null}
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : null}
          </div>
        ) : dangChoApiMay ? (
          /* Đang chờ tra cứu máy tính (0 kết quả cục bộ): hiển thị tĩnh tâm gọn gàng trong đúng khung 296px, không giật skeleton */
          <div
            role="status"
            aria-live="polite"
            className="flex h-full flex-col items-center justify-center gap-2.5 px-5 text-center"
          >
            <Loader2
              className="h-5 w-5 animate-spin text-[var(--primary)] opacity-80 motion-reduce:animate-none"
              aria-hidden="true"
            />
            <p className="max-w-full truncate text-[length:var(--text-caption)] font-medium text-[var(--text-primary)] opacity-70">
              Đang tìm &ldquo;{tuKhoaTrim}&rdquo;...
            </p>
          </div>
        ) : tuKhoaTrim.length < 2 ? (
          /* Gõ 1 ký tự chưa khớp tầng/khoa: giữ vững khung & minh họa tìm kiếm MyDNC */
          <div className="flex h-full flex-col items-center justify-center px-5 text-center">
            <EmptyStateDoodle
              loai="trang-thai/tim-kiem"
              className="mb-2 w-[104px] sm:w-[110px]"
            />
            <p className="text-[length:var(--text-body)] font-semibold text-[var(--text-primary)]">
              Nhập thêm để tìm kiếm
            </p>
            <p className="mt-1 text-[length:var(--text-caption)] leading-relaxed text-[var(--text-primary)] opacity-65 text-pretty">
              Hỗ trợ tìm theo tầng, khoa phòng, mã máy hoặc địa chỉ IP.
            </p>
          </div>
        ) : (
          /* Không có kết quả: minh họa bộ lọc trống MyDNC + nút Xóa từ khóa màu xám trung tính */
          <div
            role="status"
            aria-live="polite"
            className="flex h-full flex-col items-center justify-center px-5 text-center"
          >
            <EmptyStateDoodle
              loai="bo-loc/tim-kiem"
              className="mb-2 w-[104px] sm:w-[110px]"
            />
            <p className="max-w-full break-words text-[length:var(--text-body)] font-semibold leading-snug text-[var(--text-primary)]">
              Không tìm thấy &ldquo;{tuKhoaTrim}&rdquo;
            </p>
            <p className="mt-1 max-w-[260px] text-[length:var(--text-caption)] leading-relaxed text-[var(--text-primary)] opacity-65 text-pretty">
              Thử tìm theo tầng, tên khoa phòng, mã máy hoặc địa chỉ IP.
            </p>
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={onXoaTuKhoa}
              className="mt-3 inline-flex h-8 items-center rounded-full bg-[var(--bg-subtle)] px-3.5 text-[length:var(--text-caption)] font-semibold text-[var(--text-primary)] transition-[background-color,transform] duration-[var(--duration-fast)] active:scale-[0.97] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle-hover)] cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--primary)]"
            >
              Xóa từ khóa
            </button>
          </div>
        )}
      </div>

      {/* Thanh chân gọn kiểu Spotlight (Desktop): giữ đường viền đáy cân đối & gợi ý phím tắt */}
      <div className="hidden h-8 shrink-0 items-center justify-between gap-2 border-t border-[var(--border)] px-3 text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-65 sm:flex select-none">
        <span className="truncate tabular-nums">
          {dangChoApiMay
            ? 'Đang tìm máy tính...'
            : tongKetQua > 0
              ? `${dinhDangSo(tongKetQua)}\u00A0kết quả`
              : tuKhoaTrim.length < 2
                ? 'Tìm nhanh trên mô hình 3D'
                : '0\u00A0kết quả'}
        </span>
        <span className="shrink-0 whitespace-nowrap">↑↓ Chọn · ↵ Mở · Esc</span>
      </div>
    </FloatingPopup>
  );
});

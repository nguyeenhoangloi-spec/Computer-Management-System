'use client';

import Image from 'next/image';
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Mail,
} from '@/components/icons/qltsbv-icons';
import { MobileRowChevronSvg } from '@/components/icons/mobile-row-icons';
import {
  MobileTopPillActions,
  MobileTopPillButton,
  useMobileHeaderDrill,
} from '@/components/layout/mobile-header-slot';
import { Button } from '@/components/ui/button';
import { EmptyState, ErrorState } from '@/components/ui/empty-error-state';
import { RefreshSpinIcon } from '@/components/ui/refresh-spin-icon';
import {
  SegmentedCardGroup,
  SegmentedKeyValueRow,
} from '@/components/ui/segmented-card-group';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { useHienSauTaiLanh } from '@/hooks/use-hien-sau-tai-lanh';
import { useMediaQuery } from '@/hooks/use-mobile-viewport';
import { useThongBaoHeThong } from '@/hooks/use-thong-bao-he-thong';
import { dinhDangSo } from '@/lib/format';
import {
  type MucDoThongBao,
  type NhomThongBao,
  type ThongBaoHeThongItem,
} from '@/lib/thong-bao/tong-hop';
import { TEN_TRANG } from '@/lib/thuat-ngu';
import { cn } from '@/lib/utils';
import { ThongBaoPageSkeleton } from './thong-bao-skeleton';

type TabLocThongBao = 'tat-ca' | NhomThongBao;

function lopChuMucDo(mucDo: MucDoThongBao): string {
  if (mucDo === 'khan') return 'text-[var(--error)]';
  if (mucDo === 'canh-bao') return 'text-[var(--warning)]';
  return 'text-[var(--text-primary)] opacity-70';
}

function TabGachChanThongBao({
  danhSach,
  giaTri,
  onChange,
  className,
}: {
  danhSach: ReadonlyArray<{ giaTri: TabLocThongBao; nhan: string }>;
  giaTri: TabLocThongBao;
  onChange: (next: TabLocThongBao) => void;
  className?: string;
}) {
  const listRef = useRef<HTMLDivElement | null>(null);
  const barRef = useRef<HTMLSpanElement | null>(null);
  const btnRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const labelRefs = useRef<Record<string, HTMLSpanElement | null>>({});
  const activeValRef = useRef<TabLocThongBao>(giaTri);
  const daKhoiTaoRef = useRef(false);

  const capNhatVach = useCallback((tucThoi: boolean) => {
    const list = listRef.current;
    const bar = barRef.current;
    const btn = btnRefs.current[activeValRef.current];
    const label = labelRefs.current[activeValRef.current];
    if (!list || !bar || !btn) return;
    const listRect = list.getBoundingClientRect();
    const targetRect = (label ?? btn).getBoundingClientRect();
    const left = Math.round((targetRect.left - listRect.left + list.scrollLeft) * 100) / 100;
    const width = Math.round(targetRect.width * 100) / 100;
    const totalW = Math.max(list.scrollWidth, list.clientWidth);
    const right = Math.max(0, Math.round((totalW - (left + width)) * 100) / 100);
    if (width <= 0) return;

    if (tucThoi) {
      bar.style.transition = 'none';
    }
    bar.style.width = `${totalW}px`;
    bar.style.clipPath = `inset(0px ${right}px 0px ${left}px round 9999px)`;
    bar.style.opacity = '1';
    if (tucThoi) {
      void bar.offsetWidth;
      bar.style.transition = '';
    }
  }, []);

  useLayoutEffect(() => {
    activeValRef.current = giaTri;
    capNhatVach(!daKhoiTaoRef.current);
    daKhoiTaoRef.current = true;
  }, [giaTri, danhSach, capNhatVach]);

  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list || typeof ResizeObserver === 'undefined') return;
    let rafId: number | null = null;
    const ro = new ResizeObserver(() => {
      if (rafId !== null) return;
      rafId = requestAnimationFrame(() => {
        rafId = null;
        capNhatVach(true);
      });
    });
    ro.observe(list);
    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [capNhatVach]);

  return (
    <div
      ref={listRef}
      role="tablist"
      aria-label="Lọc nhóm thông báo"
      onPointerDown={() => {
        if (listRef.current) {
          listRef.current.dataset.inputModality = 'pointer';
        }
      }}
      onKeyDown={(e) => {
        if (
          e.key === 'ArrowLeft' ||
          e.key === 'ArrowRight' ||
          e.key === 'Home' ||
          e.key === 'End' ||
          e.key === 'Tab' ||
          e.key === 'Enter' ||
          e.key === ' '
        ) {
          if (listRef.current) {
            delete listRef.current.dataset.inputModality;
          }
        }
      }}
      onBlur={(e) => {
        if (
          listRef.current &&
          (!e.relatedTarget || !listRef.current.contains(e.relatedTarget as Node))
        ) {
          delete listRef.current.dataset.inputModality;
        }
      }}
      className={cn(
        'no-scrollbar relative flex h-[var(--control-h-touch)] min-w-0 shrink-0 items-center gap-0.5 overflow-x-auto overscroll-x-contain border-b border-[var(--border)] px-[calc(var(--tg-row-px)-10px)] select-none lg:h-[var(--control-h-field)] lg:px-2.5',
        className,
      )}
    >
      {danhSach.map((tab, idx) => {
        const dangChon = tab.giaTri === giaTri;
        return (
          <button
            key={tab.giaTri}
            ref={(el) => {
              btnRefs.current[tab.giaTri] = el;
            }}
            type="button"
            role="tab"
            aria-selected={dangChon}
            tabIndex={dangChon ? 0 : -1}
            onClick={() => onChange(tab.giaTri)}
            onKeyDown={(e) => {
              if (danhSach.length <= 1) return;
              let nextIdx: number | null = null;
              if (e.key === 'ArrowRight') nextIdx = (idx + 1) % danhSach.length;
              else if (e.key === 'ArrowLeft')
                nextIdx = (idx - 1 + danhSach.length) % danhSach.length;
              else if (e.key === 'Home') nextIdx = 0;
              else if (e.key === 'End') nextIdx = danhSach.length - 1;
              if (nextIdx === null) return;
              e.preventDefault();
              if (listRef.current) {
                delete listRef.current.dataset.inputModality;
              }
              const nextItem = danhSach[nextIdx];
              if (!nextItem) return;
              onChange(nextItem.giaTri);
              btnRefs.current[nextItem.giaTri]?.focus({ preventScroll: true });
            }}
            className={cn(
              'group relative inline-flex h-full shrink-0 cursor-pointer items-center whitespace-nowrap text-[length:var(--text-tab)] leading-snug transition-colors duration-[var(--duration-fast)] ease-[var(--ease-out)] focus-visible:outline-none',
              dangChon
                ? 'font-semibold text-[var(--primary)]'
                : 'font-medium text-[var(--text-primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--primary)]',
            )}
          >
            <span className="inline-flex items-center rounded-[var(--radius-3)] px-2.5 py-1.5 transition-shadow duration-[var(--duration-fast)] group-focus-visible:shadow-[var(--shadow-focus-inset)] [[data-input-modality='pointer']_&]:group-focus-visible:shadow-none">
              <span
                ref={(el) => {
                  labelRefs.current[tab.giaTri] = el;
                }}
                data-label={tab.nhan}
                className="inline-flex flex-col items-center after:pointer-events-none after:invisible after:h-0 after:select-none after:overflow-hidden after:font-semibold after:content-[attr(data-label)]"
              >
                {tab.nhan}
              </span>
            </span>
          </button>
        );
      })}

      {/* Vạch gạch chân trượt 100% GPU đồng bộ clip-path như MacSegmentedControl (không méo bo đầu) */}
      <span
        ref={barRef}
        aria-hidden="true"
        style={{ opacity: 0 }}
        className="pointer-events-none absolute bottom-0 left-0 h-[2px] bg-[var(--primary)] transition-[clip-path,opacity] duration-[var(--duration-tab-in)] ease-[var(--ease-panel)] motion-reduce:transition-none"
      />
    </div>
  );
}

function ChiTietThongBaoPane({
  item,
  daDoc,
  coTruoc,
  coSau,
  dangLamMoi,
  onLamMoi,
  onTruoc,
  onSau,
  onDanhDauChuaDoc,
  onDanhDauDaDoc,
}: {
  item: ThongBaoHeThongItem;
  daDoc: boolean;
  coTruoc: boolean;
  coSau: boolean;
  dangLamMoi: boolean;
  onLamMoi: () => void;
  onTruoc: () => void;
  onSau: () => void;
  onDanhDauChuaDoc: () => void;
  onDanhDauDaDoc: () => void;
}) {
  return (
    <article
      aria-label={item.tieuDe}
      className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden"
    >
      {/* Đầu bài đọc cố định 1 dòng (88px khớp tuyệt đối 48px tab + 40px lọc, không nhảy/đẩy khi đổi mục) */}
      <header className="shrink-0 border-b border-[var(--border)] px-[var(--tg-row-px)] py-[var(--tg-row-py)] md:px-6 lg:flex lg:h-[calc(var(--control-h-field)+var(--control-h-toolbar))] lg:items-center lg:py-0 xl:px-8">
        <div className="flex w-full min-w-0 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-3.5 xl:gap-4">
          <div className="flex items-center justify-between gap-3 sm:contents">
            <Image
              src="/brand/thong-bao/thong-bao.svg"
              alt=""
              width={56}
              height={56}
              unoptimized
              className="h-11 w-11 shrink-0 select-none object-contain lg:h-14 lg:w-14"
            />

            {/* Cụm thao tác gọn góc phải chuẩn token --control-h-icon-sm & --icon-lg */}
            <div className="flex shrink-0 items-center gap-1 sm:order-3">
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    type="button"
                    onClick={onLamMoi}
                    disabled={dangLamMoi}
                    aria-label="Làm mới thông báo"
                    className="hidden h-[var(--control-h-icon-sm)] w-[var(--control-h-icon-sm)] cursor-pointer items-center justify-center rounded-full text-[var(--text-primary)] opacity-65 transition-[background-color,opacity,transform] duration-[var(--duration-fast)] ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--icon-ghost-hover)] [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-100 active:scale-[0.94] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] disabled:opacity-40 lg:inline-flex"
                  >
                    <RefreshSpinIcon
                      dangTai={dangLamMoi}
                      className="h-[var(--icon-lg)] w-[var(--icon-lg)]"
                    />
                  </button>
                </TooltipTrigger>
                <TooltipContent side="bottom">Làm mới</TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    type="button"
                    onClick={daDoc ? onDanhDauChuaDoc : onDanhDauDaDoc}
                    aria-label={daDoc ? 'Đánh dấu chưa đọc' : 'Đánh dấu đã đọc'}
                    className="relative inline-flex h-[var(--control-h-icon-sm)] w-[var(--control-h-icon-sm)] cursor-pointer items-center justify-center rounded-full text-[var(--text-primary)] opacity-65 transition-[background-color,opacity,transform] duration-[var(--duration-fast)] ease-[var(--ease-out)] after:absolute after:-inset-1 after:content-[''] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--icon-ghost-hover)] [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-100 active:scale-[0.94] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] lg:after:hidden"
                  >
                    {daDoc ? (
                      <Mail className="h-[var(--icon-lg)] w-[var(--icon-lg)]" aria-hidden="true" />
                    ) : (
                      <Check className="h-[var(--icon-lg)] w-[var(--icon-lg)]" aria-hidden="true" />
                    )}
                  </button>
                </TooltipTrigger>
                <TooltipContent side="bottom">
                  {daDoc ? 'Đánh dấu chưa đọc' : 'Đánh dấu đã đọc'}
                </TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    type="button"
                    disabled={!coTruoc}
                    onClick={onTruoc}
                    aria-label="Thông báo trước"
                    className="relative inline-flex h-[var(--control-h-icon-sm)] w-[var(--control-h-icon-sm)] cursor-pointer items-center justify-center rounded-full text-[var(--text-primary)] opacity-70 transition-[background-color,opacity,transform] duration-[var(--duration-fast)] ease-[var(--ease-out)] after:absolute after:-inset-1 after:content-[''] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--icon-ghost-hover)] [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-100 active:scale-[0.94] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] disabled:pointer-events-none disabled:opacity-25 lg:after:hidden"
                  >
                    <ArrowLeft className="h-[var(--icon-lg)] w-[var(--icon-lg)]" aria-hidden="true" />
                  </button>
                </TooltipTrigger>
                <TooltipContent side="bottom">Thông báo trước</TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    type="button"
                    disabled={!coSau}
                    onClick={onSau}
                    aria-label="Thông báo tiếp theo"
                    className="relative inline-flex h-[var(--control-h-icon-sm)] w-[var(--control-h-icon-sm)] cursor-pointer items-center justify-center rounded-full text-[var(--text-primary)] opacity-70 transition-[background-color,opacity,transform] duration-[var(--duration-fast)] ease-[var(--ease-out)] after:absolute after:-inset-1 after:content-[''] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--icon-ghost-hover)] [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-100 active:scale-[0.94] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] disabled:pointer-events-none disabled:opacity-25 lg:after:hidden"
                  >
                    <ArrowRight className="h-[var(--icon-lg)] w-[var(--icon-lg)]" aria-hidden="true" />
                  </button>
                </TooltipTrigger>
                <TooltipContent side="bottom">Thông báo tiếp theo</TooltipContent>
              </Tooltip>
            </div>
          </div>

          <div className="min-w-0 flex-1 sm:order-2">
            <h2
              title={item.tieuDe}
              className="truncate text-[length:var(--text-subheading)] font-medium leading-[1.35] tracking-[-0.015em] text-[var(--text-primary)] lg:text-[length:var(--text-dialog-title)]"
            >
              {item.tieuDe}
            </h2>

            <p className="mt-1 truncate text-[length:var(--text-caption)] font-medium leading-snug text-[var(--text-primary)] opacity-60 tabular-nums">
              {item.thoiGianDayDu
                ? `${item.nhanNhom} · ${item.thoiGianDayDu}`
                : item.nhanNhom}
            </p>
          </div>
        </div>
      </header>

      {/* Thân nội dung đọc — trải ngang trọn vẹn thẳng hàng với tiêu đề & nút góc phải */}
      <div className="mac-scroll-clean min-h-0 flex-1 overflow-y-auto overscroll-contain px-[var(--tg-row-px)] py-[var(--tg-row-py)] md:px-6 lg:py-6 xl:px-8">
        <div key={item.id} className="mac-content-reveal w-full">
          {item.chiTiet.length > 0 ? (
            <SegmentedCardGroup asDl ariaLabel="Thông tin chi tiết">
              {item.chiTiet.map((dong) => (
                <SegmentedKeyValueRow
                  key={`${item.id}-${dong.nhan}`}
                  nen="sheet"
                  nhan={dong.nhan}
                  mono={dong.mono}
                  giaTri={
                    dong.nhanManh ? (
                      <span
                        className={
                          dong.nhanManh === 'error'
                            ? 'font-semibold text-[var(--error)]'
                            : dong.nhanManh === 'warning'
                              ? 'font-semibold text-[var(--warning)]'
                              : 'font-semibold text-[var(--primary)]'
                        }
                      >
                        {dong.giaTri}
                      </span>
                    ) : (
                      dong.giaTri
                    )
                  }
                />
              ))}
            </SegmentedCardGroup>
          ) : null}
        </div>
      </div>
    </article>
  );
}

export default function ThongBaoPage() {
  const isDesktopSplit = useMediaQuery('(min-width: 1024px)');
  const {
    danhSach,
    daDocMap,
    coQuyenMuon,
    coQuyenDichVu,
    coQuyenGiamSat,
    coItNhatMotNguon,
    isLoading,
    isFetching,
    isError,
    lamMoi,
    danhDauDaDoc,
    danhDauChuaDoc,
    danhDauTatCaDaDoc,
  } = useThongBaoHeThong();

  const canReveal = useHienSauTaiLanh(isLoading);
  const [tabLoc, setTabLoc] = useState<TabLocThongBao>('tat-ca');
  const [chiChuaDoc, setChiChuaDoc] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [moChiTietMobile, setMoChiTietMobile] = useState(false);
  const giuChuaDocIdRef = useRef<string | null>(null);

  const cacTab = useMemo(() => {
    const tabs: Array<{ giaTri: TabLocThongBao; nhan: string }> = [
      { giaTri: 'tat-ca', nhan: 'Tất cả' },
    ];
    if (coQuyenMuon) tabs.push({ giaTri: 'cho-muon', nhan: 'Cho mượn' });
    if (coQuyenDichVu) tabs.push({ giaTri: 'dich-vu', nhan: 'Dịch vụ' });
    if (coQuyenGiamSat) tabs.push({ giaTri: 'giam-sat', nhan: 'Giám sát' });
    return tabs;
  }, [coQuyenDichVu, coQuyenGiamSat, coQuyenMuon]);

  const tabHienTai: TabLocThongBao = cacTab.some((t) => t.giaTri === tabLoc)
    ? tabLoc
    : 'tat-ca';

  const danhSachTheoTab = useMemo(
    () =>
      tabHienTai === 'tat-ca'
        ? danhSach
        : danhSach.filter((item) => item.nhom === tabHienTai),
    [danhSach, tabHienTai],
  );

  const soChuaDocTheoTab = useMemo(
    () => danhSachTheoTab.reduce((acc, item) => acc + (daDocMap[item.id] ? 0 : 1), 0),
    [danhSachTheoTab, daDocMap],
  );

  // Tự tắt trạng thái lọc chưa đọc khi tab hiện tại không còn thông báo nào chưa đọc
  const dangLocChuaDoc = chiChuaDoc && soChuaDocTheoTab > 0;

  const danhSachHienThi = useMemo(() => {
    if (!dangLocChuaDoc) return danhSachTheoTab;
    return danhSachTheoTab.filter(
      (item) => !daDocMap[item.id] || item.id === selectedId,
    );
  }, [danhSachTheoTab, dangLocChuaDoc, daDocMap, selectedId]);

  const itemDangChon = useMemo(() => {
    if (danhSachHienThi.length === 0) return null;
    if (selectedId) {
      const tim = danhSachHienThi.find((x) => x.id === selectedId);
      if (tim) return tim;
    }
    return danhSachHienThi[0] ?? null;
  }, [danhSachHienThi, selectedId]);

  const viTriDangChon = useMemo(
    () => (itemDangChon ? danhSachHienThi.findIndex((x) => x.id === itemDangChon.id) : -1),
    [danhSachHienThi, itemDangChon],
  );

  // Tự động đánh dấu đã đọc mục đang xem trên Desktop khi không bật bộ lọc "Chưa đọc"
  useEffect(() => {
    if (!isDesktopSplit || dangLocChuaDoc || !itemDangChon) return;
    if (giuChuaDocIdRef.current === itemDangChon.id) return;
    if (!daDocMap[itemDangChon.id]) {
      danhDauDaDoc(itemDangChon.id);
    }
  }, [daDocMap, dangLocChuaDoc, danhDauDaDoc, isDesktopSplit, itemDangChon]);

  const chonMuc = useCallback(
    (item: ThongBaoHeThongItem, moTrenMobile = false) => {
      giuChuaDocIdRef.current = null;
      setSelectedId(item.id);
      danhDauDaDoc(item.id);
      if (moTrenMobile) {
        setMoChiTietMobile(true);
      }
    },
    [danhDauDaDoc],
  );

  const chuyenMucKeTiep = useCallback(
    (buoc: -1 | 1) => {
      if (viTriDangChon < 0) return;
      const next = danhSachHienThi[viTriDangChon + buoc];
      if (!next) return;
      giuChuaDocIdRef.current = null;
      setSelectedId(next.id);
      danhDauDaDoc(next.id);
    },
    [danhDauDaDoc, danhSachHienThi, viTriDangChon],
  );

  // Hỗ trợ mũi tên lên/xuống trên Desktop để duyệt nhanh thông báo
  useEffect(() => {
    if (!isDesktopSplit || danhSachHienThi.length <= 1) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        chuyenMucKeTiep(1);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        chuyenMucKeTiep(-1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [chuyenMucKeTiep, danhSachHienThi.length, isDesktopSplit]);

  const dangXemChiTietMobile = !isDesktopSplit && moChiTietMobile && Boolean(itemDangChon);

  useMobileHeaderDrill(
    dangXemChiTietMobile && itemDangChon
      ? {
          title: itemDangChon.nhanNhom,
          backAriaLabel: 'Quay lại danh sách thông báo',
          onBack: () => setMoChiTietMobile(false),
        }
      : null,
  );

  if (isLoading) {
    return <ThongBaoPageSkeleton />;
  }

  const thongDiepTrong = dangLocChuaDoc
    ? 'Bạn đã xem hết các thông báo trong mục này.'
    : tabHienTai === 'cho-muon'
      ? 'Không có phiếu cho mượn quá hạn hoặc sắp đến hạn thu hồi.'
      : tabHienTai === 'dich-vu'
        ? 'Không có dịch vụ hết hạn, sắp hết hạn hoặc chờ thu hồi.'
        : tabHienTai === 'giam-sat'
          ? 'Không có sự cố cảnh báo đang mở trên Zabbix.'
          : 'Phiếu cho mượn, thời hạn dịch vụ và hệ thống giám sát đều ổn định.';

  const tieuDeTrong = dangLocChuaDoc
    ? 'Không còn thông báo chưa đọc'
    : 'Không có thông báo cần chú ý';

  const nutQuayLaiTatCa =
    dangLocChuaDoc || tabHienTai !== 'tat-ca' ? (
      <Button
        type="button"
        variant="control"
        size="sm"
        className="rounded-full"
        onClick={() => {
          setChiChuaDoc(false);
          setTabLoc('tat-ca');
        }}
      >
        Xem tất cả
      </Button>
    ) : undefined;

  return (
    <div
      className={cn(
        'flex min-h-0 flex-1 flex-col lg:-mx-6 lg:-mt-4 lg:-mb-3 lg:h-[calc(100dvh-56px)] lg:min-h-[480px] lg:overflow-hidden',
        canReveal && 'mac-content-reveal',
      )}
    >
      <h1 className="sr-only">{TEN_TRANG.THONG_BAO}</h1>

      <MobileTopPillActions>
        <MobileTopPillButton
          ariaLabel="Làm mới thông báo"
          onClick={() => void lamMoi()}
          disabled={isFetching}
        >
          <RefreshSpinIcon dangTai={isFetching} className="h-[19px] w-[19px]" />
        </MobileTopPillButton>
      </MobileTopPillActions>

      {isError ? (
        <div className="flex flex-1 items-center justify-center p-4 lg:p-8">
          <ErrorState
            tieuDe="Chưa thể tải thông báo"
            thongDiep="Không thể đồng bộ dữ liệu cảnh báo vận hành lúc này."
            onThuLai={() => void lamMoi()}
          />
        </div>
      ) : !coItNhatMotNguon ? (
        <div className="flex flex-1 items-center justify-center p-4 lg:p-8">
          <EmptyState
            minhHoa="trang-thai/bao-mat"
            tieuDe="Chưa có nguồn thông báo khả dụng"
            moTa="Tài khoản hiện tại chưa được cấp quyền xem các phân hệ vận hành có thông báo."
          />
        </div>
      ) : dangXemChiTietMobile && itemDangChon ? (
        /* Chế độ đọc chi tiết trên Mobile (< 1024px) */
        <section
          aria-label="Chi tiết thông báo"
          className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-[var(--radius-mobile-card)] bg-[var(--tg-mobile-card)] shadow-[var(--tg-card-shadow)]"
        >
          <ChiTietThongBaoPane
            item={itemDangChon}
            daDoc={Boolean(daDocMap[itemDangChon.id])}
            coTruoc={viTriDangChon > 0}
            coSau={viTriDangChon >= 0 && viTriDangChon < danhSachHienThi.length - 1}
            dangLamMoi={isFetching}
            onLamMoi={() => void lamMoi()}
            onTruoc={() => chuyenMucKeTiep(-1)}
            onSau={() => chuyenMucKeTiep(1)}
            onDanhDauChuaDoc={() => {
              giuChuaDocIdRef.current = itemDangChon.id;
              danhDauChuaDoc(itemDangChon.id);
            }}
            onDanhDauDaDoc={() => {
              giuChuaDocIdRef.current = null;
              danhDauDaDoc(itemDangChon.id);
            }}
          />
        </section>
      ) : (
        /* Bố cục 2 cột chia đôi ngang hàng từ đỉnh (Desktop) / Danh sách gạch chân + thẻ gọn (Mobile) */
        <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-3 lg:grid lg:grid-cols-[344px_minmax(0,1fr)] lg:gap-0 lg:bg-[var(--bg-canvas)] xl:grid-cols-[368px_minmax(0,1fr)]">
          {/* Cột trái: Tab gạch chân ngay đỉnh + thanh lọc chưa đọc gọn + danh sách thông báo */}
          <section
            aria-label="Danh sách thông báo"
            className="flex min-h-0 min-w-0 flex-col lg:border-r lg:border-[var(--border)] lg:bg-[var(--bg-canvas)]"
          >
            {cacTab.length > 1 ? (
              <TabGachChanThongBao
                danhSach={cacTab}
                giaTri={tabHienTai}
                onChange={(val) => {
                  setTabLoc(val);
                  setSelectedId(null);
                }}
                className="-mx-4 sm:-mx-4 lg:mx-0"
              />
            ) : null}

            {soChuaDocTheoTab > 0 ? (
              <div className="flex min-h-[var(--control-h-toolbar)] shrink-0 items-center justify-between gap-2 px-0.5 lg:h-[var(--control-h-toolbar)] lg:border-b lg:border-[var(--border)] lg:px-5">
                <button
                  type="button"
                  aria-pressed={dangLocChuaDoc}
                  onClick={() => setChiChuaDoc((v) => !v)}
                  className={cn(
                    'inline-flex h-[var(--control-h-icon-sm)] cursor-pointer items-center gap-1 rounded-full px-3 text-[length:var(--text-control)] font-medium transition-colors duration-[var(--duration-fast)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] lg:h-[var(--control-h-action-sm)]',
                    dangLocChuaDoc
                      ? 'bg-[var(--primary-soft)] font-semibold text-[var(--primary)]'
                      : 'bg-[var(--bg-subtle)] text-[var(--text-primary)] opacity-85 [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-100',
                  )}
                >
                  <span>Chưa đọc</span>
                  <span className="tabular-nums opacity-75">({dinhDangSo(soChuaDocTheoTab)})</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setChiChuaDoc(false);
                    danhDauTatCaDaDoc(danhSachTheoTab.map((x) => x.id));
                  }}
                  className="inline-flex h-[var(--control-h-icon-sm)] cursor-pointer items-center rounded-full px-2.5 text-[length:var(--text-control)] font-medium text-[var(--primary)] transition-colors duration-[var(--duration-fast)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--primary-soft)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] lg:h-[var(--control-h-action-sm)]"
                >
                  Đã đọc tất cả
                </button>
              </div>
            ) : null}

            {danhSachHienThi.length === 0 ? (
              <div className="lg:hidden">
                <EmptyState
                  minhHoa={dangLocChuaDoc ? 'bo-loc/tim-kiem' : 'trang-thai/email-nhac'}
                  tieuDe={tieuDeTrong}
                  moTa={thongDiepTrong}
                  hanhDong={nutQuayLaiTatCa}
                />
              </div>
            ) : (
              <div
                role="listbox"
                aria-label="Các thông báo cần chú ý"
                className="mac-scroll-clean flex min-h-0 flex-1 flex-col divide-y divide-[var(--tg-mobile-hairline)] overflow-hidden rounded-[var(--radius-mobile-card)] bg-[var(--tg-mobile-card)] py-1 shadow-[var(--tg-card-shadow)] lg:divide-y-0 lg:overflow-y-auto lg:overscroll-contain lg:rounded-none lg:bg-transparent lg:py-1.5 lg:pb-3 lg:shadow-none"
              >
                {danhSachHienThi.map((item) => {
                  const dangChon = isDesktopSplit && itemDangChon?.id === item.id;
                  const chuaDoc = !daDocMap[item.id];
                  const chuMucDo = lopChuMucDo(item.mucDo);

                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="option"
                      aria-selected={dangChon}
                      onClick={() => chonMuc(item, !isDesktopSplit)}
                      className={cn(
                        'group relative flex w-full min-w-0 cursor-pointer items-center gap-2.5 px-[var(--tg-row-px)] py-[var(--tg-row-py-compact)] text-left transition-colors duration-[var(--duration-fast)] ease-[var(--ease-out)] focus-visible:outline-none focus-visible:shadow-[var(--shadow-focus-inset)] lg:items-start lg:px-5 lg:py-[var(--tg-row-py-compact)]',
                        dangChon
                          ? 'bg-[var(--bg-row-selected)]'
                          : '[@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)] active:bg-[var(--tg-mobile-card-active)] lg:active:bg-[var(--bg-row-selected)]',
                      )}
                    >
                      {/* Chấm báo chưa đọc kín đáo bên mép trái */}
                      <span
                        aria-hidden="true"
                        className={cn(
                          'mt-0.5 h-2 w-2 shrink-0 rounded-full transition-opacity duration-[var(--duration-fast)] lg:mt-[7px]',
                          chuaDoc ? 'bg-[var(--primary)] opacity-100' : 'opacity-0',
                        )}
                      />

                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline justify-between gap-2.5">
                          <p
                            className={cn(
                              'min-w-0 flex-1 truncate text-[length:var(--text-body)] leading-snug tracking-[-0.01em] text-[var(--text-primary)]',
                              chuaDoc ? 'font-semibold' : 'font-medium opacity-85',
                            )}
                          >
                            {item.tieuDe}
                          </p>
                          {item.thoiGianNhan ? (
                            <span className="shrink-0 text-[length:var(--text-caption-sm)] font-medium tabular-nums text-[var(--text-primary)] opacity-55 whitespace-nowrap">
                              {item.thoiGianNhan}
                            </span>
                          ) : null}
                        </div>

                        <p className="mt-0.5 truncate text-[length:var(--text-caption)] font-medium leading-snug text-[var(--text-primary)] opacity-65">
                          <span className={chuMucDo}>
                            {item.nhanTrangThai}
                          </span>
                          <span aria-hidden="true" className="mx-1.5 opacity-45">
                            ·
                          </span>
                          <span>{item.phuDeDanhSach}</span>
                        </p>
                      </div>

                      <MobileRowChevronSvg className="lg:hidden" />
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          {/* Cột phải: Nội dung chi tiết bắt đầu ngang hàng từ đỉnh & trải rộng ngang (Desktop >= 1024px) */}
          <section
            aria-label="Chi tiết thông báo"
            className="hidden min-h-0 min-w-0 flex-col bg-[var(--bg-canvas)] lg:flex"
          >
            {itemDangChon ? (
              <ChiTietThongBaoPane
                item={itemDangChon}
                daDoc={Boolean(daDocMap[itemDangChon.id])}
                coTruoc={viTriDangChon > 0}
                coSau={viTriDangChon >= 0 && viTriDangChon < danhSachHienThi.length - 1}
                dangLamMoi={isFetching}
                onLamMoi={() => void lamMoi()}
                onTruoc={() => chuyenMucKeTiep(-1)}
                onSau={() => chuyenMucKeTiep(1)}
                onDanhDauChuaDoc={() => {
                  giuChuaDocIdRef.current = itemDangChon.id;
                  danhDauChuaDoc(itemDangChon.id);
                }}
                onDanhDauDaDoc={() => {
                  giuChuaDocIdRef.current = null;
                  danhDauDaDoc(itemDangChon.id);
                }}
              />
            ) : (
              <div className="flex flex-1 flex-col">
                <div className="flex h-[var(--control-h-field)] shrink-0 items-center justify-end border-b border-[var(--border)] px-6 lg:px-8">
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        type="button"
                        onClick={() => void lamMoi()}
                        disabled={isFetching}
                        aria-label="Làm mới thông báo"
                        className="inline-flex h-[var(--control-h-icon-sm)] w-[var(--control-h-icon-sm)] cursor-pointer items-center justify-center rounded-full text-[var(--text-primary)] opacity-65 transition-[background-color,opacity,transform] duration-[var(--duration-fast)] ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--icon-ghost-hover)] [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-100 active:scale-[0.94] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] disabled:opacity-40"
                      >
                        <RefreshSpinIcon
                          dangTai={isFetching}
                          className="h-[var(--icon-lg)] w-[var(--icon-lg)]"
                        />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent side="bottom">Làm mới</TooltipContent>
                  </Tooltip>
                </div>
                <div className="flex flex-1 items-center justify-center p-8">
                  <EmptyState
                    minhHoa={dangLocChuaDoc ? 'bo-loc/tim-kiem' : 'trang-thai/email-nhac'}
                    tieuDe={tieuDeTrong}
                    moTa={thongDiepTrong}
                    hanhDong={nutQuayLaiTatCa}
                    className="bg-transparent"
                  />
                </div>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}

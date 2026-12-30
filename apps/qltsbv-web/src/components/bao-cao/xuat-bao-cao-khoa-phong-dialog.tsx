'use client';

import {
  MA_QUYEN,
  type KieuBoCucBaoCaoKhoaPhong,
  type KhoaPhongNode,
  type XemTruocBaoCaoKhoaPhongDto,
  type XuatBaoCaoKhoaPhongDto,
} from '@qltsbv/types';
import { useQuery } from '@tanstack/react-query';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { thongBao } from '@/lib/thong-bao';
import {
  Check,
  FileSpreadsheet,
  Monitor,
  User,
  X,
} from '@/components/icons/qltsbv-icons';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogScrollEdge,
  DialogTitle,
  useDialogSessionKey,
} from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/empty-error-state';
import {
  AnimatedErrorBanner,
  FormActions,
  FormSection,
} from '@/components/ui/form-section';
import { MacFluidDisclosure } from '@/components/ui/mac-fluid-disclosure';
import { MacSearchInput } from '@/components/ui/mac-search-input';
import { MacSegmentedControl } from '@/components/ui/segmented-control';
import { useNguoiDungHienTai } from '@/hooks/use-nguoi-dung-hien-tai';
import { ApiClientError, goiApi, taiXuongFilePost } from '@/lib/api-client';
import { boDauTiengViet } from '@/lib/dich-vu-cntt/cccd-qr';
import { docBanNhapForm, luuBanNhapForm, xoaBanNhapForm } from '@/lib/form-draft';
import { boGhiChuNgoac, dinhDangSo } from '@/lib/format';
import { cn } from '@/lib/utils';

type PhamViChonKhoa = 'CHON_KHOA' | 'TOAN_VIEN';

interface DraftXuatBaoCaoKhoaPhong {
  phamVi: PhamViChonKhoa;
  khoaChonIds: string[];
  kieuBoCuc: KieuBoCucBaoCaoKhoaPhong;
  gomMayTinh: boolean;
  gomTaiKhoanNv: boolean;
  gomTaiKhoanKhoa: boolean;
  gomTaiSanKhac: boolean;
}

export interface XuatBaoCaoKhoaPhongDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Danh sách ID khoa/phòng gợi ý chọn sẵn khi mở hộp thoại */
  khoaMacDinhIds?: ReadonlyArray<string>;
}

function taoVietTatChuDau(ten: string): string {
  return boDauTiengViet(ten)
    .split(/[^a-z0-9]+/)
    .filter(Boolean)
    .map((w) => w.charAt(0))
    .join('');
}

function khopTimKhoaPhong(
  item: { maKhoaPhong: string; tenKhoaPhong: string },
  tuKhoa: string,
): boolean {
  const q = boDauTiengViet(tuKhoa).trim();
  if (!q) return true;
  const tenNorm = boDauTiengViet(item.tenKhoaPhong);
  const maNorm = boDauTiengViet(item.maKhoaPhong);
  if (tenNorm.includes(q) || maNorm.includes(q)) return true;

  const initials = taoVietTatChuDau(item.tenKhoaPhong);
  if (initials.includes(q)) return true;

  // Bỏ tiền tố "khoa" / "phong" để gõ "cntt", "cskh", "khth" khớp nhanh
  const khongTienTo = tenNorm.replace(/^(khoa|phong|trung tam|don nguyen|khu)\s+/, '');
  const initialsKhongTienTo = taoVietTatChuDau(khongTienTo);
  if (initialsKhongTienTo.includes(q)) return true;

  const tokens = q.split(/\s+/).filter(Boolean);
  return tokens.length > 1 && tokens.every((tk) => tenNorm.includes(tk) || maNorm.includes(tk));
}

function XuatBaoCaoKhoaPhongForm({
  macDinhKey,
  open,
  dangXuat,
  onDangXuatChange,
  onDong,
}: {
  macDinhKey: string;
  open: boolean;
  dangXuat: boolean;
  onDangXuatChange: (next: boolean) => void;
  onDong: () => void;
}) {
  const { coQuyen } = useNguoiDungHienTai();
  const draftKey = `xuat-bao-cao-khoa-phong:${macDinhKey || 'default'}`;
  const baselineDraft = useMemo<DraftXuatBaoCaoKhoaPhong>(
    () => ({
      phamVi: 'CHON_KHOA',
      khoaChonIds: macDinhKey ? macDinhKey.split(',').filter(Boolean) : [],
      kieuBoCuc: 'GOP_THEO_MUC',
      gomMayTinh: true,
      gomTaiKhoanNv: true,
      gomTaiKhoanKhoa: true,
      gomTaiSanKhac: true,
    }),
    [macDinhKey],
  );
  const baselineJson = useMemo(() => JSON.stringify(baselineDraft), [baselineDraft]);
  const [banNhapBanDau] = useState<DraftXuatBaoCaoKhoaPhong | null>(
    () => docBanNhapForm<DraftXuatBaoCaoKhoaPhong>(draftKey)?.data ?? null,
  );

  const [phamVi, setPhamVi] = useState<PhamViChonKhoa>(
    () => banNhapBanDau?.phamVi ?? baselineDraft.phamVi,
  );
  const [khoaChonIds, setKhoaChonIds] = useState<string[]>(() =>
    Array.isArray(banNhapBanDau?.khoaChonIds)
      ? banNhapBanDau.khoaChonIds
      : baselineDraft.khoaChonIds,
  );
  const [tuKhoa, setTuKhoa] = useState('');
  const [chiXemDaChon, setChiXemDaChon] = useState(false);
  const [kieuBoCuc, setKieuBoCuc] = useState<KieuBoCucBaoCaoKhoaPhong>(
    () => banNhapBanDau?.kieuBoCuc ?? baselineDraft.kieuBoCuc,
  );
  const [gomMayTinh, setGomMayTinh] = useState(
    () => banNhapBanDau?.gomMayTinh ?? baselineDraft.gomMayTinh,
  );
  const [gomTaiKhoanNv, setGomTaiKhoanNv] = useState(
    () => banNhapBanDau?.gomTaiKhoanNv ?? baselineDraft.gomTaiKhoanNv,
  );
  const [gomTaiKhoanKhoa, setGomTaiKhoanKhoa] = useState(
    () => banNhapBanDau?.gomTaiKhoanKhoa ?? baselineDraft.gomTaiKhoanKhoa,
  );
  const [gomTaiSanKhac, setGomTaiSanKhac] = useState(
    () => banNhapBanDau?.gomTaiSanKhac ?? baselineDraft.gomTaiSanKhac,
  );
  const [loi, setLoi] = useState<string | null>(null);

  const daXuatHoacHuyRef = useRef(false);
  const currentDraft = useMemo<DraftXuatBaoCaoKhoaPhong>(
    () => ({
      phamVi,
      khoaChonIds,
      kieuBoCuc,
      gomMayTinh,
      gomTaiKhoanNv,
      gomTaiKhoanKhoa,
      gomTaiSanKhac,
    }),
    [phamVi, khoaChonIds, kieuBoCuc, gomMayTinh, gomTaiKhoanNv, gomTaiKhoanKhoa, gomTaiSanKhac],
  );

  useEffect(() => {
    if (daXuatHoacHuyRef.current) return;
    if (JSON.stringify(currentDraft) === baselineJson) {
      xoaBanNhapForm(draftKey);
    } else {
      luuBanNhapForm(draftKey, currentDraft);
    }
  }, [baselineJson, currentDraft, draftKey]);

  const xuLyHuyVaXoaNhap = useCallback(() => {
    daXuatHoacHuyRef.current = true;
    xoaBanNhapForm(draftKey);
    onDong();
  }, [draftKey, onDong]);

  const khoaQuery = useQuery<KhoaPhongNode[]>({
    queryKey: ['khoa-phong', 'list'],
    queryFn: () => goiApi<KhoaPhongNode[]>('/khoa-phong', { boQuaHopThoai403: true }),
    enabled: open,
    staleTime: 30_000,
  });

  const xemTruocQuery = useQuery<XemTruocBaoCaoKhoaPhongDto>({
    queryKey: ['bao-cao-khoa-phong', 'xem-truoc'],
    queryFn: () =>
      goiApi<XemTruocBaoCaoKhoaPhongDto>('/tong-quan/bao-cao-khoa-phong/xem-truoc', {
        method: 'POST',
        body: JSON.stringify({}),
      }),
    enabled: open,
    staleTime: 0,
    refetchOnMount: 'always',
  });

  const previewData = xemTruocQuery.data;
  const quyenMayTinh = previewData?.quyenXemMayTinh ?? coQuyen(MA_QUYEN.MAY_TINH_XEM);
  const quyenDichVu = previewData?.quyenXemDichVu ?? coQuyen(MA_QUYEN.DICH_VU_CNTT_XEM);
  const quyenTaiSan = previewData?.quyenXemTaiSan ?? coQuyen(MA_QUYEN.TAI_SAN_XEM);

  const danhSachKhoa = useMemo(() => {
    if (previewData?.chiTietKhoaPhong && previewData.chiTietKhoaPhong.length > 0) {
      return previewData.chiTietKhoaPhong;
    }
    return (khoaQuery.data ?? [])
      .map((kp) => ({
        khoaPhongId: kp.id,
        maKhoaPhong: kp.maKhoaPhong,
        tenKhoaPhong: kp.tenKhoaPhong,
        soMayTinh: kp.tongMayTinh ?? 0,
        soMayDangSuDung: kp.dangSuDung ?? 0,
        soNhanVien: 0,
        soTaiKhoanCaNhan: 0,
        soTaiKhoanKhoaPhong: 0,
        soTaiSanKhac: 0,
      }))
      .sort((a, b) => a.tenKhoaPhong.localeCompare(b.tenKhoaPhong, 'vi'));
  }, [khoaQuery.data, previewData?.chiTietKhoaPhong]);

  const khoaById = useMemo(
    () => new Map(danhSachKhoa.map((k) => [k.khoaPhongId, k])),
    [danhSachKhoa],
  );

  const khoaChonSet = useMemo(() => new Set(khoaChonIds), [khoaChonIds]);

  const danhSachKhoaLoc = useMemo(
    () => danhSachKhoa.filter((item) => khopTimKhoaPhong(item, tuKhoa)),
    [danhSachKhoa, tuKhoa],
  );

  // Số liệu tổng hợp theo lựa chọn hiện tại (0ms phản hồi tức thì khi tick chọn từng khoa)
  const mucDangChon = useMemo(() => {
    if (phamVi === 'TOAN_VIEN') return danhSachKhoa;
    return danhSachKhoa.filter((k) => khoaChonSet.has(k.khoaPhongId));
  }, [danhSachKhoa, khoaChonSet, phamVi]);

  const danhSachChipDaChon = useMemo(
    () =>
      khoaChonIds
        .map((id) => khoaById.get(id))
        .filter((item): item is NonNullable<typeof item> => Boolean(item)),
    [khoaById, khoaChonIds],
  );

  const daChonToanBo =
    danhSachKhoa.length > 0 && danhSachChipDaChon.length === danhSachKhoa.length;
  const dangLocDaChon = chiXemDaChon && danhSachChipDaChon.length > 2 && !daChonToanBo;

  const danhSachKhoaHienThi = useMemo(
    () =>
      dangLocDaChon
        ? danhSachKhoaLoc.filter((item) => khoaChonSet.has(item.khoaPhongId))
        : danhSachKhoaLoc,
    [dangLocDaChon, danhSachKhoaLoc, khoaChonSet],
  );

  const thongKeChon = useMemo(() => {
    let may = 0;
    let nv = 0;
    let tkCaNhan = 0;
    let tkKhoa = 0;
    let tsKhac = 0;
    for (const k of mucDangChon) {
      may += k.soMayTinh;
      nv += k.soNhanVien;
      tkCaNhan += k.soTaiKhoanCaNhan;
      tkKhoa += k.soTaiKhoanKhoaPhong;
      tsKhac += k.soTaiSanKhac;
    }
    return {
      soKhoa: mucDangChon.length,
      may,
      nv,
      tkCaNhan,
      tkKhoa,
      tsKhac,
    };
  }, [mucDangChon]);

  const mucDuKienXuat = useMemo(() => {
    const items: Array<{ key: string; nhan: string; giaTri: number }> = [];
    if (quyenMayTinh && gomMayTinh) {
      items.push({ key: 'may', nhan: 'Máy tính', giaTri: thongKeChon.may });
    }
    if (quyenDichVu && gomTaiKhoanNv) {
      items.push({
        key: 'tk-nv',
        nhan: 'Tài khoản nhân viên',
        giaTri: thongKeChon.tkCaNhan,
      });
    }
    if (quyenDichVu && gomTaiKhoanKhoa) {
      items.push({
        key: 'tk-khoa',
        nhan: 'Tài khoản dùng chung',
        giaTri: thongKeChon.tkKhoa,
      });
    }
    if (quyenTaiSan && gomTaiSanKhac) {
      items.push({
        key: 'ts-khac',
        nhan: 'Tài sản khác',
        giaTri: thongKeChon.tsKhac,
      });
    }
    return items;
  }, [
    quyenMayTinh,
    gomMayTinh,
    quyenDichVu,
    gomTaiKhoanNv,
    gomTaiKhoanKhoa,
    quyenTaiSan,
    gomTaiSanKhac,
    thongKeChon,
  ]);

  const toggleKhoa = (id: string, checked: boolean) => {
    setLoi(null);
    setKhoaChonIds((prev) => {
      if (checked) return prev.includes(id) ? prev : [...prev, id];
      return prev.filter((item) => item !== id);
    });
  };

  const chonTatCaDangLoc = () => {
    setLoi(null);
    setKhoaChonIds((prev) => {
      const next = new Set(prev);
      for (const k of danhSachKhoaLoc) next.add(k.khoaPhongId);
      return Array.from(next);
    });
  };

  const boChonTatCa = () => {
    setLoi(null);
    if (tuKhoa.trim()) {
      const locSet = new Set(danhSachKhoaHienThi.map((k) => k.khoaPhongId));
      setKhoaChonIds((prev) => prev.filter((id) => !locSet.has(id)));
    } else {
      setKhoaChonIds([]);
      setChiXemDaChon(false);
    }
  };

  const xuLyXuatBaoCao = async (e: React.FormEvent) => {
    e.preventDefault();
    if (dangXuat) return;
    setLoi(null);

    if (phamVi === 'CHON_KHOA' && khoaChonIds.length === 0) {
      setLoi('Vui lòng chọn ít nhất 1 khoa, phòng hoặc chuyển sang "Toàn bệnh viện".');
      return;
    }

    const noiDung = {
      mayTinh: quyenMayTinh && gomMayTinh,
      taiKhoanNhanVien: quyenDichVu && gomTaiKhoanNv,
      taiKhoanKhoaPhong: quyenDichVu && gomTaiKhoanKhoa,
      taiSanKhac: quyenTaiSan && gomTaiSanKhac,
    };

    if (
      !noiDung.mayTinh &&
      !noiDung.taiKhoanNhanVien &&
      !noiDung.taiKhoanKhoaPhong &&
      !noiDung.taiSanKhac
    ) {
      setLoi('Vui lòng chọn ít nhất 1 mục nội dung báo cáo.');
      return;
    }

    const laTatCaKhoa =
      phamVi === 'TOAN_VIEN' ||
      (danhSachKhoa.length > 0 && khoaChonIds.length === danhSachKhoa.length);

    const payload: XuatBaoCaoKhoaPhongDto = {
      ...(laTatCaKhoa ? {} : { khoaPhongIds: khoaChonIds }),
      kieuBoCuc,
      noiDung,
    };

    onDangXuatChange(true);
    try {
      const ngay = previewData?.ngayBaoCaoIso || new Date().toISOString().slice(0, 10);
      const tenFile = await taiXuongFilePost(
        '/tong-quan/bao-cao-khoa-phong/xuat-excel',
        payload,
        `bao-cao-ha-tang-${ngay}.xlsx`,
      );
      thongBao.thanhCong('Đã xuất báo cáo Excel chuẩn biểu mẫu.', {
        description: tenFile,
      });
      daXuatHoacHuyRef.current = true;
      xoaBanNhapForm(draftKey);
      onDong();
    } catch (err) {
      const msg =
        err instanceof ApiClientError
          ? err.status === 404
            ? 'Máy chủ API chưa nạp dịch vụ xuất báo cáo. Vui lòng khởi động lại máy chủ API rồi thử lại.'
            : err.message
          : 'Không thể tạo tệp báo cáo lúc này. Vui lòng thử lại.';
      setLoi(msg);
    } finally {
      onDangXuatChange(false);
    }
  };

  const dangTaiDanhSach = (xemTruocQuery.isLoading && !previewData) && danhSachKhoa.length === 0;
  const daChonHetDangLoc =
    danhSachKhoaLoc.length > 0 && danhSachKhoaLoc.every((kp) => khoaChonSet.has(kp.khoaPhongId));
  const coChonTrongDangLoc = danhSachKhoaLoc.some((kp) => khoaChonSet.has(kp.khoaPhongId));
  const [chipLuu, setChipLuu] = useState(danhSachChipDaChon);
  if (danhSachChipDaChon.length > 0 && danhSachChipDaChon !== chipLuu) {
    setChipLuu(danhSachChipDaChon);
  }
  const chipHienThi = danhSachChipDaChon.length > 0 ? danhSachChipDaChon : chipLuu;
  const daChonToanBoHienThi =
    danhSachKhoa.length > 0 && chipHienThi.length === danhSachKhoa.length;

  return (
    <form
      onSubmit={(e) => void xuLyXuatBaoCao(e)}
      noValidate
      className="relative flex min-h-0 flex-1 flex-col overflow-hidden"
    >
          <div className="mac-scroll-clean min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-3.5 pb-[84px] pt-[54px] [scroll-padding-bottom:92px] [scroll-padding-top:60px] sm:px-4">
            <AnimatedErrorBanner loi={loi} />

            {/* Phần 1: Chọn phạm vi báo cáo */}
            <FormSection
              data-disclosure-card="true"
              className="space-y-0!"
              tieuDe="Phạm vi báo cáo"
              hanhDong={
                <span className="text-[length:var(--text-caption)] font-medium tabular-nums text-[var(--text-primary)] opacity-75">
                  {phamVi === 'TOAN_VIEN'
                    ? `Tất cả (${dinhDangSo(danhSachKhoa.length)}\u00A0khoa, phòng)`
                    : `Đã chọn ${dinhDangSo(khoaChonIds.length)}/${dinhDangSo(danhSachKhoa.length)}`}
                </span>
              }
            >
                <div className="pt-3">
                  <MacSegmentedControl<PhamViChonKhoa>
                    nhanAria="Chọn phạm vi xuất báo cáo"
                    fullWidth
                    size="sm"
                    giaTri={phamVi}
                    onChange={(next) => {
                      setPhamVi(next);
                      setLoi(null);
                    }}
                    danhSach={[
                      { giaTri: 'CHON_KHOA', nhan: 'Chọn khoa / phòng' },
                      { giaTri: 'TOAN_VIEN', nhan: 'Toàn bệnh viện' },
                    ]}
                  />
                </div>

                <MacFluidDisclosure
                  open={phamVi === 'CHON_KHOA'}
                  contentClassName="space-y-2.5 pt-3"
                  clipRadius="16px"
                >
                {/* Ô tìm nhanh chuẩn MacSearchInput trắng có viền mảnh + thao tác chọn/bỏ nhanh */}
                <div className="flex flex-wrap items-center gap-2">
                  <MacSearchInput
                    value={tuKhoa}
                    onValueChange={setTuKhoa}
                    onClear={() => setTuKhoa('')}
                    phimTatTimKiem={false}
                    placeholder="Tìm khoa, phòng..."
                    aria-label="Tìm kiếm khoa, phòng để đưa vào báo cáo"
                    className="min-w-0 flex-1 sm:w-auto"
                    inputClassName="md:h-[var(--control-h-toolbar)]! md:min-h-[var(--control-h-toolbar)]!"
                  />
                  <div className="flex shrink-0 items-center gap-1">
                    {!daChonHetDangLoc ? (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        disabled={danhSachKhoaLoc.length === 0}
                        onClick={chonTatCaDangLoc}
                        aria-label={tuKhoa.trim() ? 'Chọn tất cả kết quả đang lọc' : 'Chọn tất cả khoa, phòng'}
                        className="min-h-[36px] px-2.5 text-[length:var(--text-caption)] text-[var(--primary)]"
                      >
                        {tuKhoa.trim() ? 'Chọn kết quả' : 'Tất cả'}
                      </Button>
                    ) : null}
                    {(tuKhoa.trim() ? coChonTrongDangLoc : khoaChonIds.length > 0) ? (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={boChonTatCa}
                        className="min-h-[36px] px-2.5 text-[length:var(--text-caption)] opacity-75"
                      >
                        Bỏ chọn
                      </Button>
                    ) : null}
                  </div>
                </div>

                {/* Dải đã chọn gọn đúng 1 hàng duy nhất: bung/thu mượt trên GPU khi chọn/bỏ chọn mục đầu tiên */}
                <MacFluidDisclosure
                  open={danhSachChipDaChon.length > 0}
                  contentClassName="pb-2.5"
                  clipRadius="14px"
                >
                  <div
                    data-selected-strip="true"
                    className="flex min-w-0 min-h-[28px] items-center gap-1.5"
                  >
                    {daChonToanBoHienThi ? (
                      <span className="inline-flex h-7 max-w-full items-center gap-1.5 rounded-full bg-[var(--primary-soft)] pl-2.5 pr-1 text-[length:var(--text-caption)] font-medium text-[var(--primary)]">
                        <Check className="h-3.5 w-3.5 shrink-0" strokeWidth={2.4} aria-hidden="true" />
                        <span className="truncate tabular-nums">
                          Tất cả {dinhDangSo(danhSachKhoa.length)}&nbsp;khoa, phòng
                        </span>
                        <button
                          type="button"
                          aria-label="Bỏ chọn tất cả khoa, phòng"
                          onClick={boChonTatCa}
                          className="inline-flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--primary-soft-hover)] focus-visible:outline-2 focus-visible:outline-[var(--primary)]"
                        >
                          <X className="h-3 w-3" aria-hidden="true" />
                        </button>
                      </span>
                    ) : (
                      <>
                        <div className="flex min-w-0 items-center gap-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                          {chipHienThi.slice(0, 2).map((item) => {
                            const tenHienThi = boGhiChuNgoac(item.tenKhoaPhong);
                            return (
                              <span
                                key={item.khoaPhongId}
                                title={tenHienThi}
                                className="inline-flex h-7 max-w-[200px] shrink-0 items-center gap-1 rounded-full bg-[var(--primary-soft)] pl-2.5 pr-1 text-[length:var(--text-caption)] font-medium text-[var(--primary)]"
                              >
                                <span className="truncate">{tenHienThi}</span>
                                <button
                                  type="button"
                                  aria-label={`Bỏ chọn ${tenHienThi}`}
                                  onClick={() => toggleKhoa(item.khoaPhongId, false)}
                                  className="inline-flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--primary-soft-hover)] focus-visible:outline-2 focus-visible:outline-[var(--primary)]"
                                >
                                  <X className="h-3 w-3" aria-hidden="true" />
                                </button>
                              </span>
                            );
                          })}
                        </div>
                        {chipHienThi.length > 2 ? (
                          <button
                            type="button"
                            aria-pressed={dangLocDaChon}
                            title={
                              dangLocDaChon
                                ? 'Nhấn để hiển thị lại toàn bộ danh sách khoa, phòng'
                                : 'Nhấn để chỉ xem các khoa, phòng đã chọn'
                            }
                            onClick={() => setChiXemDaChon((prev) => !prev)}
                            className={cn(
                              'inline-flex h-7 shrink-0 cursor-pointer items-center gap-1 rounded-full px-2.5 text-[length:var(--text-caption)] font-medium tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-[var(--primary)]',
                              dangLocDaChon
                                ? 'bg-[var(--primary-solid)] pr-2 text-[var(--text-on-primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--primary-solid-hover)]'
                                : 'bg-[var(--bg-subtle)] text-[var(--text-primary)] opacity-80 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle-hover)] [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-100',
                            )}
                          >
                            <span>
                              {dangLocDaChon
                                ? `Đã chọn (${dinhDangSo(chipHienThi.length)})`
                                : `+${dinhDangSo(chipHienThi.length - 2)} khác`}
                            </span>
                            {dangLocDaChon ? (
                              <X className="h-3 w-3 shrink-0" aria-hidden="true" />
                            ) : null}
                          </button>
                        ) : null}
                      </>
                    )}
                  </div>
                </MacFluidDisclosure>

                {/* Danh sách checklist khoa, phòng — không viền ngoài, 4 dòng trọn vẹn (56px × 4 = 224px), ghép liền khi chọn nhiều dòng */}
                <div
                  role="group"
                  aria-label="Danh sách khoa, phòng"
                  className="overflow-hidden rounded-[var(--radius-item)]"
                >
                  <div className="mac-scroll-clean max-h-[224px] overflow-y-auto overscroll-contain [&_label[data-selected='true']+label[data-selected='true']]:rounded-t-none">
                    {dangTaiDanhSach ? (
                      <div aria-hidden="true">
                        {[68, 56, 74, 52].map((w, i) => (
                          <div
                            key={i}
                            className="flex h-[56px] items-center justify-between gap-2 px-3 sm:gap-3 sm:px-3.5"
                          >
                            <div className="flex min-w-0 flex-1 items-center gap-2.5">
                              <Skeleton className="h-[var(--checkbox-size)] w-[var(--checkbox-size)] shrink-0 rounded-[5px]" />
                              <div className="min-w-0 flex-1 space-y-1.5">
                                <Skeleton className="h-3.5 rounded-[4px]" style={{ width: `${w}%` }} />
                                <Skeleton className="h-3 w-14 rounded-[4px]" />
                              </div>
                            </div>
                            <div className="flex min-w-[92px] shrink-0 flex-col items-start gap-1 sm:min-w-0 sm:flex-row sm:items-center sm:gap-3.5">
                              <Skeleton className="h-3.5 w-14 rounded-[4px] sm:w-[74px]" />
                              <Skeleton className="h-3.5 w-20 rounded-[4px] sm:w-[100px]" />
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : danhSachKhoaHienThi.length === 0 ? (
                      <p className="px-3.5 py-7 text-center text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-65">
                        {dangLocDaChon
                          ? `Không có khoa, phòng đã chọn khớp "${tuKhoa}".`
                          : `Không tìm thấy khoa, phòng khớp từ khóa "${tuKhoa}".`}
                      </p>
                    ) : (
                      danhSachKhoaHienThi.map((kp) => {
                        const daChon = khoaChonSet.has(kp.khoaPhongId);
                        const tongTk = kp.soTaiKhoanCaNhan + kp.soTaiKhoanKhoaPhong;
                        return (
                          <label
                            key={kp.khoaPhongId}
                            data-selected={daChon ? 'true' : undefined}
                            onMouseDown={(e) => {
                              // Giữ click mượt mà không kích hoạt vòng focus bàn phím thừa khi nhấn chuột
                              e.preventDefault();
                            }}
                            className={cn(
                              'relative flex h-[56px] cursor-pointer items-center justify-between gap-2 rounded-[var(--radius-item)] px-3 transition-colors duration-[var(--duration-fast)] sm:gap-3 sm:px-3.5',
                              'after:pointer-events-none after:absolute after:bottom-0 after:left-[calc(0.75rem+var(--checkbox-size)+0.625rem)] after:right-3 after:h-px after:transition-opacity after:duration-[var(--duration-fast)] last:after:hidden sm:after:left-[calc(0.875rem+var(--checkbox-size)+0.625rem)] sm:after:right-3.5',
                              'has-[button:focus-visible]:z-10 has-[button:focus-visible]:outline-2 has-[button:focus-visible]:-outline-offset-2 has-[button:focus-visible]:outline-[var(--primary)] has-[button:focus-visible]:after:opacity-0! has-[+label:has(button:focus-visible)]:after:opacity-0!',
                              '[@media(hover:hover)_and_(pointer:fine)]:hover:after:opacity-0! [@media(hover:hover)_and_(pointer:fine)]:has-[+label:hover]:after:opacity-0!',
                              daChon
                                ? 'bg-[var(--primary-soft)] after:bg-[color-mix(in_srgb,var(--primary)_16%,transparent)] after:opacity-0 has-[+label[data-selected="true"]]:rounded-b-none has-[+label[data-selected="true"]]:after:opacity-100 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--primary-soft-hover)]'
                                : 'after:bg-[var(--border)] has-[+label[data-selected="true"]]:after:opacity-0 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)]',
                            )}
                          >
                            <span className="flex min-w-0 flex-1 items-center gap-2.5">
                              <Checkbox
                                checked={daChon}
                                className="focus-visible:outline-none"
                                onCheckedChange={(c) => toggleKhoa(kp.khoaPhongId, c === true)}
                              />
                              <span className="min-w-0 flex-1">
                                <span
                                  data-khoa-ten="true"
                                  className="block truncate text-[length:var(--text-label)] font-semibold leading-snug text-[var(--text-primary)]"
                                >
                                  {boGhiChuNgoac(kp.tenKhoaPhong)}
                                </span>
                                <span className="block font-mono text-[length:var(--text-caption)] leading-tight text-[var(--text-primary)] opacity-65">
                                  {kp.maKhoaPhong}
                                </span>
                              </span>
                            </span>

                            {previewData && (quyenMayTinh || quyenDichVu) ? (
                              <span className="flex min-w-[92px] shrink-0 flex-col items-start gap-0.5 text-[length:var(--text-caption)] tabular-nums text-[var(--text-primary)] opacity-75 sm:min-w-0 sm:flex-row sm:items-center sm:gap-3.5">
                                {quyenMayTinh ? (
                                  <span
                                    data-stat-may="true"
                                    className="inline-flex items-center gap-1.5 whitespace-nowrap sm:min-w-[74px]"
                                  >
                                    <Monitor className="h-3.5 w-3.5 shrink-0 opacity-75" aria-hidden="true" />
                                    <span>{dinhDangSo(kp.soMayTinh)}&nbsp;máy</span>
                                  </span>
                                ) : null}
                                {quyenDichVu ? (
                                  <span
                                    data-stat-tk="true"
                                    className="inline-flex items-center gap-1.5 whitespace-nowrap sm:min-w-[100px]"
                                  >
                                    <User className="h-3.5 w-3.5 shrink-0 opacity-75" aria-hidden="true" />
                                    <span>{dinhDangSo(tongTk)}&nbsp;tài khoản</span>
                                  </span>
                                ) : null}
                              </span>
                            ) : null}
                          </label>
                        );
                      })
                    )}
                  </div>
                </div>
              </MacFluidDisclosure>
            </FormSection>

            {/* Phần 2: Chọn nội dung báo cáo */}
            <FormSection className="space-y-2" tieuDe="Nội dung báo cáo">
              <div className="-mx-2 grid grid-cols-1 gap-x-3! gap-y-0.5! sm:grid-cols-2">
                <label
                  title={!quyenMayTinh ? 'Tài khoản chưa có quyền xem máy tính' : undefined}
                  className={cn(
                    'flex min-h-9 items-center gap-2.5 rounded-[var(--radius-6)] px-2 py-1.5 transition-colors',
                    quyenMayTinh
                      ? 'cursor-pointer [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)]'
                      : 'cursor-not-allowed opacity-55',
                  )}
                >
                  <Checkbox
                    checked={quyenMayTinh && gomMayTinh}
                    disabled={!quyenMayTinh}
                    onCheckedChange={(c) => {
                      setLoi(null);
                      setGomMayTinh(c === true);
                    }}
                  />
                  <span className="min-w-0 flex-1 text-[length:var(--text-label)] font-medium leading-snug text-[var(--text-primary)]">
                    Máy tính &amp; hệ điều hành
                  </span>
                </label>

                <label
                  title={!quyenDichVu ? 'Tài khoản chưa có quyền xem dịch vụ' : undefined}
                  className={cn(
                    'flex min-h-9 items-center gap-2.5 rounded-[var(--radius-6)] px-2 py-1.5 transition-colors',
                    quyenDichVu
                      ? 'cursor-pointer [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)]'
                      : 'cursor-not-allowed opacity-55',
                  )}
                >
                  <Checkbox
                    checked={quyenDichVu && gomTaiKhoanNv}
                    disabled={!quyenDichVu}
                    onCheckedChange={(c) => {
                      setLoi(null);
                      setGomTaiKhoanNv(c === true);
                    }}
                  />
                  <span className="min-w-0 flex-1 text-[length:var(--text-label)] font-medium leading-snug text-[var(--text-primary)]">
                    Tài khoản nhân viên
                  </span>
                </label>

                <label
                  title={!quyenDichVu ? 'Tài khoản chưa có quyền xem dịch vụ' : undefined}
                  className={cn(
                    'flex min-h-9 items-center gap-2.5 rounded-[var(--radius-6)] px-2 py-1.5 transition-colors',
                    quyenDichVu
                      ? 'cursor-pointer [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)]'
                      : 'cursor-not-allowed opacity-55',
                  )}
                >
                  <Checkbox
                    checked={quyenDichVu && gomTaiKhoanKhoa}
                    disabled={!quyenDichVu}
                    onCheckedChange={(c) => {
                      setLoi(null);
                      setGomTaiKhoanKhoa(c === true);
                    }}
                  />
                  <span className="min-w-0 flex-1 text-[length:var(--text-label)] font-medium leading-snug text-[var(--text-primary)]">
                    Tài khoản dùng chung
                  </span>
                </label>

                <label
                  title={!quyenTaiSan ? 'Tài khoản chưa có quyền xem tài sản' : undefined}
                  className={cn(
                    'flex min-h-9 items-center gap-2.5 rounded-[var(--radius-6)] px-2 py-1.5 transition-colors',
                    quyenTaiSan
                      ? 'cursor-pointer [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)]'
                      : 'cursor-not-allowed opacity-55',
                  )}
                >
                  <Checkbox
                    checked={quyenTaiSan && gomTaiSanKhac}
                    disabled={!quyenTaiSan}
                    onCheckedChange={(c) => {
                      setLoi(null);
                      setGomTaiSanKhac(c === true);
                    }}
                  />
                  <span className="min-w-0 flex-1 text-[length:var(--text-label)] font-medium leading-snug text-[var(--text-primary)]">
                    Tài sản khác
                  </span>
                </label>
              </div>
            </FormSection>

            {/* Phần 3: Bố cục tệp Excel */}
            <FormSection className="space-y-3" tieuDe="Bố cục tệp Excel">
              <MacSegmentedControl<KieuBoCucBaoCaoKhoaPhong>
                nhanAria="Chọn kiểu bố cục trang tính báo cáo Excel"
                fullWidth
                size="sm"
                giaTri={kieuBoCuc}
                onChange={setKieuBoCuc}
                danhSach={[
                  { giaTri: 'GOP_THEO_MUC', nhan: 'Gộp theo từng mục' },
                  { giaTri: 'TACH_THEO_KHOA', nhan: 'Mỗi khoa 1 trang tính' },
                ]}
              />
            </FormSection>

            {/* Phần 4: Dự kiến số liệu trong tệp xuất */}
            <FormSection
              className="space-y-3"
              tieuDe="Dự kiến xuất"
              hanhDong={
                <span
                  className={cn(
                    'text-[length:var(--text-caption)] font-semibold tabular-nums',
                    thongKeChon.soKhoa > 0
                      ? 'text-[var(--primary)]'
                      : 'font-medium text-[var(--text-primary)] opacity-60',
                  )}
                >
                  {thongKeChon.soKhoa > 0
                    ? `${dinhDangSo(thongKeChon.soKhoa)}\u00A0khoa, phòng`
                    : 'Chưa chọn'}
                </span>
              }
            >
              {thongKeChon.soKhoa === 0 ? (
                <p className="text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-65">
                  Chọn ít nhất 1 khoa, phòng để xem số liệu dự kiến.
                </p>
              ) : mucDuKienXuat.length === 0 ? (
                <p className="text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-65">
                  Chưa chọn nội dung báo cáo.
                </p>
              ) : xemTruocQuery.isLoading && !previewData ? (
                <div className="grid grid-cols-1 gap-x-6! gap-y-2.5! sm:grid-cols-2" aria-hidden="true">
                  {mucDuKienXuat.map((item) => (
                    <div key={item.key} className="flex items-center justify-between gap-3">
                      <Skeleton className="h-3.5 w-28 rounded-[4px]" />
                      <Skeleton className="h-4 w-8 rounded-[4px]" />
                    </div>
                  ))}
                </div>
              ) : xemTruocQuery.isError && !previewData ? (
                <div className="flex items-center justify-between gap-3">
                  <p className="text-[length:var(--text-caption)] text-[var(--danger)]">
                    Chưa tải được số liệu xem trước.
                  </p>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => void xemTruocQuery.refetch()}
                    className="min-h-[34px] shrink-0 px-2.5 text-[length:var(--text-caption)] text-[var(--primary)]"
                  >
                    Thử lại
                  </Button>
                </div>
              ) : previewData ? (
                <dl className="grid grid-cols-1 gap-x-6! gap-y-2! sm:grid-cols-2">
                  {mucDuKienXuat.map((item) => (
                    <div
                      key={item.key}
                      className="flex items-baseline justify-between gap-3 text-[length:var(--text-label)]"
                    >
                      <dt className="truncate text-[var(--text-primary)] opacity-70">
                        {item.nhan}
                      </dt>
                      <dd
                        className={cn(
                          'shrink-0 font-semibold tabular-nums',
                          item.giaTri > 0
                            ? 'text-[var(--text-primary)]'
                            : 'font-medium text-[var(--text-primary)] opacity-45',
                        )}
                      >
                        {dinhDangSo(item.giaTri)}
                      </dd>
                    </div>
                  ))}
                </dl>
              ) : null}
            </FormSection>
          </div>

          <DialogScrollEdge viTri="bottom" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 px-3.5 pb-3.5 pt-4 sm:px-4">
            <FormActions className="pointer-events-auto justify-end gap-2 pt-0">
              <Button
                type="button"
                variant="control"
                disabled={dangXuat}
                onClick={xuLyHuyVaXoaNhap}
                className="min-w-[76px] font-medium"
              >
                Hủy
              </Button>
              <Button
                type="submit"
                variant="primary"
                dangTai={dangXuat}
                disabled={dangXuat}
                className="min-w-[158px]"
              >
                <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
                <span>Xuất báo cáo (.xlsx)</span>
              </Button>
            </FormActions>
          </div>
        </form>
  );
}

export function XuatBaoCaoKhoaPhongDialog({
  open,
  onOpenChange,
  khoaMacDinhIds,
}: XuatBaoCaoKhoaPhongDialogProps) {
  const macDinhKey = (khoaMacDinhIds ?? []).filter(Boolean).join(',');
  const [dangXuat, setDangXuat] = useState(false);
  const sessionKey = useDialogSessionKey(open, macDinhKey);

  return (
    <Dialog open={open} onOpenChange={(next) => !dangXuat && onOpenChange(next)}>
      <DialogContent
        choPhepThuKhiDangNhap
        className="relative flex max-w-[640px] flex-col overflow-hidden p-0"
      >
        <DialogScrollEdge viTri="top" />
        <DialogHeader className="pointer-events-none absolute inset-x-0 top-0 z-20 mb-0 px-4 pb-2 pt-3.5 pr-12 sm:px-4 sm:pt-3.5 sm:pr-12">
          <DialogTitle className="truncate">Xuất báo cáo hạ tầng &amp; tài khoản</DialogTitle>
          <DialogDescription className="sr-only">
            Chọn khoa/phòng, nội dung và bố cục trang tính để xuất tệp báo cáo Excel chuẩn hành chính bệnh viện.
          </DialogDescription>
        </DialogHeader>

        <XuatBaoCaoKhoaPhongForm
          key={sessionKey}
          macDinhKey={macDinhKey}
          open={open}
          dangXuat={dangXuat}
          onDangXuatChange={setDangXuat}
          onDong={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
}

'use client';

import {
  MA_QUYEN,
  type KieuBoCucBaoCaoKhoaPhong,
  type KhoaPhongNode,
  type XemTruocBaoCaoKhoaPhongDto,
  type XuatBaoCaoKhoaPhongDto,
} from '@qltsbv/types';
import { useQuery } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import {
  FileSpreadsheet,
  Hospital,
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
import { boGhiChuNgoac, dinhDangSo } from '@/lib/format';
import { cn } from '@/lib/utils';

type PhamViChonKhoa = 'CHON_KHOA' | 'TOAN_VIEN';

export interface XuatBaoCaoKhoaPhongDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Danh sách ID khoa/phòng gợi ý chọn sẵn khi mở hộp thoại */
  khoaMacDinhIds?: ReadonlyArray<string>;
  /** Hiển thị nhắc nhẹ khi đang ở chế độ dữ liệu test cục bộ trên /dich-vu-cntt */
  dangBatCheDoTest?: boolean;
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
  dangBatCheDoTest,
  dangXuat,
  onDangXuatChange,
  onDong,
}: {
  macDinhKey: string;
  open: boolean;
  dangBatCheDoTest: boolean;
  dangXuat: boolean;
  onDangXuatChange: (next: boolean) => void;
  onDong: () => void;
}) {
  const { coQuyen } = useNguoiDungHienTai();
  const [phamVi, setPhamVi] = useState<PhamViChonKhoa>('CHON_KHOA');
  const [khoaChonIds, setKhoaChonIds] = useState<string[]>(() =>
    macDinhKey ? macDinhKey.split(',').filter(Boolean) : [],
  );
  const [tuKhoa, setTuKhoa] = useState('');
  const [kieuBoCuc, setKieuBoCuc] = useState<KieuBoCucBaoCaoKhoaPhong>('GOP_THEO_MUC');
  const [gomMayTinh, setGomMayTinh] = useState(true);
  const [gomTaiKhoanNv, setGomTaiKhoanNv] = useState(true);
  const [gomTaiKhoanKhoa, setGomTaiKhoanKhoa] = useState(true);
  const [gomTaiSanKhac, setGomTaiSanKhac] = useState(true);
  const [loi, setLoi] = useState<string | null>(null);

  const khoaQuery = useQuery<KhoaPhongNode[]>({
    queryKey: ['khoa-phong', 'list'],
    queryFn: () => goiApi<KhoaPhongNode[]>('/khoa-phong', { boQuaHopThoai403: true }),
    enabled: open,
    staleTime: 60_000,
  });

  const xemTruocQuery = useQuery<XemTruocBaoCaoKhoaPhongDto>({
    queryKey: ['bao-cao-khoa-phong', 'xem-truoc'],
    queryFn: () =>
      goiApi<XemTruocBaoCaoKhoaPhongDto>('/tong-quan/bao-cao-khoa-phong/xem-truoc', {
        method: 'POST',
        body: JSON.stringify({}),
      }),
    enabled: open,
    staleTime: 30_000,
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
      const locSet = new Set(danhSachKhoaLoc.map((k) => k.khoaPhongId));
      setKhoaChonIds((prev) => prev.filter((id) => !locSet.has(id)));
    } else {
      setKhoaChonIds([]);
    }
  };

  const xuLyXuatBaoCao = async (e: React.FormEvent) => {
    e.preventDefault();
    if (dangXuat) return;
    setLoi(null);

    if (phamVi === 'CHON_KHOA' && khoaChonIds.length === 0) {
      setLoi('Vui lòng chọn ít nhất 1 khoa/phòng hoặc chuyển sang "Toàn bệnh viện".');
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
      setLoi('Vui lòng chọn ít nhất 1 mục nội dung để đưa vào tệp báo cáo.');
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
      toast.success('Đã xuất tệp báo cáo Excel chuẩn biểu mẫu.', {
        description: tenFile,
      });
      onDong();
    } catch (err) {
      const msg =
        err instanceof ApiClientError
          ? err.message
          : 'Không thể tạo tệp báo cáo lúc này. Vui lòng thử lại.';
      setLoi(msg);
    } finally {
      onDangXuatChange(false);
    }
  };

  const dangTaiDanhSach = (xemTruocQuery.isLoading && !previewData) && danhSachKhoa.length === 0;

  return (
    <form
      onSubmit={(e) => void xuLyXuatBaoCao(e)}
      noValidate
      className="relative flex min-h-0 flex-1 flex-col overflow-hidden"
    >
          <div className="mac-scroll-clean min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-3.5 pb-[78px] pt-[54px] [scroll-padding-bottom:84px] [scroll-padding-top:60px] sm:px-4">
            <AnimatedErrorBanner loi={loi} />

            {dangBatCheDoTest ? (
              <div
                role="status"
                className="rounded-[var(--radius-item)] bg-[var(--primary-soft)] px-3.5 py-2 text-[length:var(--text-caption)] leading-snug text-[var(--primary)]"
              >
                Báo cáo xuất luôn tổng hợp từ <strong>dữ liệu chính thức trong CSDL</strong> (không bao gồm dữ liệu test mô phỏng).
              </div>
            ) : null}

            {/* Phần 1: Chọn phạm vi Khoa / Phòng */}
            <FormSection
              data-disclosure-card="true"
              className="space-y-2.5 p-3.5"
              tieuDe="Phạm vi khoa / phòng"
              hanhDong={
                <span className="text-[length:var(--text-caption)] font-medium tabular-nums text-[var(--text-primary)] opacity-75">
                  {phamVi === 'TOAN_VIEN'
                    ? `Tất cả (${dinhDangSo(danhSachKhoa.length)} đơn vị)`
                    : khoaChonIds.length > 0 && previewData
                      ? `Đã chọn ${dinhDangSo(khoaChonIds.length)}/${dinhDangSo(danhSachKhoa.length)} · ${dinhDangSo(thongKeChon.may)} máy · ${dinhDangSo(thongKeChon.tkCaNhan + thongKeChon.tkKhoa)} TK`
                      : `Đã chọn ${dinhDangSo(khoaChonIds.length)} / ${dinhDangSo(danhSachKhoa.length)}`}
                </span>
              }
            >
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

              <MacFluidDisclosure
                open={phamVi === 'CHON_KHOA'}
                contentClassName="space-y-2.5 pt-1"
                clipRadius="16px"
              >
                {/* Thẻ chip các khoa đã chọn để rà nhanh (VD: Phòng CNTT, Phòng CSKH...) */}
                {khoaChonIds.length > 0 ? (
                  <div className="flex flex-wrap items-center gap-1.5">
                    {khoaChonIds.slice(0, 8).map((id) => {
                      const item = khoaById.get(id);
                      if (!item) return null;
                      return (
                        <span
                          key={id}
                          className="inline-flex max-w-full items-center gap-1 rounded-full bg-[var(--primary-soft)] py-0.5 pl-2.5 pr-1 text-[length:var(--text-caption)] font-medium text-[var(--primary)]"
                        >
                          <span className="max-w-[180px] truncate">
                            {boGhiChuNgoac(item.tenKhoaPhong)}
                          </span>
                          <button
                            type="button"
                            aria-label={`Bỏ chọn ${item.tenKhoaPhong}`}
                            onClick={() => toggleKhoa(id, false)}
                            className="inline-flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--primary-soft-hover)] focus-visible:outline-2 focus-visible:outline-[var(--primary)]"
                          >
                            <X className="h-3 w-3" aria-hidden="true" />
                          </button>
                        </span>
                      );
                    })}
                    {khoaChonIds.length > 8 ? (
                      <span className="rounded-full bg-[var(--bg-subtle)] px-2.5 py-0.5 text-[length:var(--text-caption)] font-medium tabular-nums text-[var(--text-primary)] opacity-75">
                        +{dinhDangSo(khoaChonIds.length - 8)} đơn vị khác
                      </span>
                    ) : null}
                  </div>
                ) : null}

                {/* Ô tìm nhanh (hỗ trợ gõ tắt CNTT, CSKH...) + nút chọn / bỏ nhanh */}
                <div className="flex flex-wrap items-center gap-2">
                  <MacSearchInput
                    value={tuKhoa}
                    onValueChange={setTuKhoa}
                    onClear={() => setTuKhoa('')}
                    placeholder="Tìm tên khoa, mã khoa (VD: CNTT, CSKH...)"
                    aria-label="Tìm kiếm khoa phòng để đưa vào báo cáo"
                    className="min-w-0 flex-1"
                  />
                  <div className="flex shrink-0 items-center gap-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={danhSachKhoaLoc.length === 0}
                      onClick={chonTatCaDangLoc}
                      className="min-h-[34px] px-2.5 text-[length:var(--text-caption)] text-[var(--primary)]"
                    >
                      {tuKhoa.trim() ? 'Chọn đang lọc' : 'Chọn tất cả'}
                    </Button>
                    {khoaChonIds.length > 0 ? (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={boChonTatCa}
                        className="min-h-[34px] px-2 text-[length:var(--text-caption)] opacity-75"
                      >
                        Bỏ chọn
                      </Button>
                    ) : null}
                  </div>
                </div>

                {/* Danh sách checklist khoa phòng */}
                <div
                  role="group"
                  aria-label="Danh sách khoa phòng"
                  className="mac-scroll-clean max-h-[188px] divide-y divide-[var(--border)] overflow-y-auto overscroll-contain rounded-[var(--radius-item)] bg-[var(--bg-canvas)]"
                >
                  {dangTaiDanhSach ? (
                    <div className="space-y-2 p-3" aria-hidden="true">
                      {[72, 60, 78, 54].map((w, i) => (
                        <div key={i} className="flex items-center justify-between gap-3 py-1">
                          <div className="flex min-w-0 flex-1 items-center gap-2.5">
                            <Skeleton className="h-[18px] w-[18px] shrink-0 rounded-[5px]" />
                            <Skeleton className="h-4 rounded-[4px]" style={{ width: `${w}%` }} />
                          </div>
                          <Skeleton className="h-3.5 w-20 shrink-0 rounded-[4px]" />
                        </div>
                      ))}
                    </div>
                  ) : danhSachKhoaLoc.length === 0 ? (
                    <p className="px-3.5 py-6 text-center text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-65">
                      Không tìm thấy khoa/phòng khớp từ khóa &ldquo;{tuKhoa}&rdquo;.
                    </p>
                  ) : (
                    danhSachKhoaLoc.map((kp) => {
                      const daChon = khoaChonSet.has(kp.khoaPhongId);
                      const tongTk = kp.soTaiKhoanCaNhan + kp.soTaiKhoanKhoaPhong;
                      return (
                        <label
                          key={kp.khoaPhongId}
                          className={cn(
                            'flex min-h-[44px] cursor-pointer items-center justify-between gap-2.5 px-3 py-2 transition-colors',
                            daChon
                              ? 'bg-[var(--bg-row-selected)]'
                              : '[@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-row-hover)]',
                          )}
                        >
                          <span className="flex min-w-0 flex-1 items-center gap-2.5">
                            <Checkbox
                              checked={daChon}
                              onCheckedChange={(c) => toggleKhoa(kp.khoaPhongId, c === true)}
                            />
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-[length:var(--text-label)] font-medium leading-snug text-[var(--text-primary)]">
                                {boGhiChuNgoac(kp.tenKhoaPhong)}
                              </span>
                              <span className="block font-mono text-[length:var(--text-caption)] leading-tight text-[var(--text-primary)] opacity-70">
                                {kp.maKhoaPhong}
                              </span>
                            </span>
                          </span>

                          {previewData ? (
                            <span className="shrink-0 text-right text-[length:var(--text-caption)] tabular-nums text-[var(--text-primary)] opacity-70">
                              {[
                                quyenMayTinh ? `${dinhDangSo(kp.soMayTinh)}\u00A0máy` : null,
                                quyenDichVu ? `${dinhDangSo(tongTk)}\u00A0TK` : null,
                              ]
                                .filter(Boolean)
                                .join(' · ')}
                            </span>
                          ) : null}
                        </label>
                      );
                    })
                  )}
                </div>
              </MacFluidDisclosure>
            </FormSection>

            {/* Phần 2: Chọn nội dung đưa vào tệp báo cáo */}
            <FormSection className="space-y-2.5 p-3.5" tieuDe="Nội dung đưa vào báo cáo">
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <label
                  className={cn(
                    'flex min-h-[44px] items-start gap-2.5 rounded-[var(--radius-item)] bg-[var(--bg-canvas)] px-3 py-2.5 transition-colors',
                    quyenMayTinh ? 'cursor-pointer' : 'cursor-not-allowed opacity-55',
                  )}
                >
                  <span className="mt-0.5 shrink-0">
                    <Checkbox
                      checked={quyenMayTinh && gomMayTinh}
                      disabled={!quyenMayTinh}
                      onCheckedChange={(c) => {
                        setLoi(null);
                        setGomMayTinh(c === true);
                      }}
                    />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[length:var(--text-label)] font-medium leading-snug text-[var(--text-primary)]">
                      Máy tính &amp; Hệ điều hành
                    </span>
                    <span className="block text-[length:var(--text-caption)] leading-snug text-[var(--text-primary)] opacity-65">
                      {quyenMayTinh
                        ? 'Cấu hình CPU, RAM, ổ cứng, HĐH, IP, vị trí'
                        : 'Tài khoản chưa có quyền xem máy tính'}
                    </span>
                  </span>
                </label>

                <label
                  className={cn(
                    'flex min-h-[44px] items-start gap-2.5 rounded-[var(--radius-item)] bg-[var(--bg-canvas)] px-3 py-2.5 transition-colors',
                    quyenDichVu ? 'cursor-pointer' : 'cursor-not-allowed opacity-55',
                  )}
                >
                  <span className="mt-0.5 shrink-0">
                    <Checkbox
                      checked={quyenDichVu && gomTaiKhoanNv}
                      disabled={!quyenDichVu}
                      onCheckedChange={(c) => {
                        setLoi(null);
                        setGomTaiKhoanNv(c === true);
                      }}
                    />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[length:var(--text-label)] font-medium leading-snug text-[var(--text-primary)]">
                      Tài khoản nhân viên
                    </span>
                    <span className="block text-[length:var(--text-caption)] leading-snug text-[var(--text-primary)] opacity-65">
                      {quyenDichVu
                        ? 'HIS, Gmail, Chữ ký số, Office, Windows...'
                        : 'Tài khoản chưa có quyền xem dịch vụ'}
                    </span>
                  </span>
                </label>

                <label
                  className={cn(
                    'flex min-h-[44px] items-start gap-2.5 rounded-[var(--radius-item)] bg-[var(--bg-canvas)] px-3 py-2.5 transition-colors',
                    quyenDichVu ? 'cursor-pointer' : 'cursor-not-allowed opacity-55',
                  )}
                >
                  <span className="mt-0.5 shrink-0">
                    <Checkbox
                      checked={quyenDichVu && gomTaiKhoanKhoa}
                      disabled={!quyenDichVu}
                      onCheckedChange={(c) => {
                        setLoi(null);
                        setGomTaiKhoanKhoa(c === true);
                      }}
                    />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[length:var(--text-label)] font-medium leading-snug text-[var(--text-primary)]">
                      Tài khoản dùng chung khoa
                    </span>
                    <span className="block text-[length:var(--text-caption)] leading-snug text-[var(--text-primary)] opacity-65">
                      {quyenDichVu
                        ? 'Office 365 khoa phòng, máy đăng nhập, hạn dùng'
                        : 'Tài khoản chưa có quyền xem dịch vụ'}
                    </span>
                  </span>
                </label>

                <label
                  className={cn(
                    'flex min-h-[44px] items-start gap-2.5 rounded-[var(--radius-item)] bg-[var(--bg-canvas)] px-3 py-2.5 transition-colors',
                    quyenTaiSan ? 'cursor-pointer' : 'cursor-not-allowed opacity-55',
                  )}
                >
                  <span className="mt-0.5 shrink-0">
                    <Checkbox
                      checked={quyenTaiSan && gomTaiSanKhac}
                      disabled={!quyenTaiSan}
                      onCheckedChange={(c) => {
                        setLoi(null);
                        setGomTaiSanKhac(c === true);
                      }}
                    />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[length:var(--text-label)] font-medium leading-snug text-[var(--text-primary)]">
                      Tài sản khác thuộc khoa
                    </span>
                    <span className="block text-[length:var(--text-caption)] leading-snug text-[var(--text-primary)] opacity-65">
                      {quyenTaiSan
                        ? 'Máy in, thiết bị mạng, ngoại vi (khi có dữ liệu)'
                        : 'Tài khoản chưa có quyền xem tài sản'}
                    </span>
                  </span>
                </label>
              </div>
            </FormSection>

            {/* Phần 3: Kiểu bố cục sheet trong file Excel */}
            <FormSection className="space-y-2.5 p-3.5" tieuDe="Kiểu bố cục tệp Excel (.xlsx)">
              <MacSegmentedControl<KieuBoCucBaoCaoKhoaPhong>
                nhanAria="Chọn kiểu bố cục trang tính báo cáo Excel"
                fullWidth
                size="sm"
                giaTri={kieuBoCuc}
                onChange={setKieuBoCuc}
                danhSach={[
                  { giaTri: 'GOP_THEO_MUC', nhan: 'Gộp theo từng mục' },
                  { giaTri: 'TACH_THEO_KHOA', nhan: 'Tách mỗi khoa 1 sheet' },
                ]}
              />
              <p className="text-[length:var(--text-caption)] leading-relaxed text-[var(--text-primary)] opacity-70 text-pretty">
                {kieuBoCuc === 'GOP_THEO_MUC'
                  ? 'Gồm sheet Tổng hợp đầu tiên và các sheet riêng theo từng mảng (Máy tính & HĐH, Ma trận tài khoản nhân viên, Tài khoản khoa phòng), gom nhóm rõ theo từng đơn vị.'
                  : 'Gồm sheet Tổng hợp đầu tiên và mỗi khoa/phòng 1 sheet riêng hoàn chỉnh (máy tính, nhân sự, tài khoản dùng chung, khung ký xác nhận) — tiện in phát trực tiếp cho từng khoa.'}
              </p>
            </FormSection>

            {/* Dải tóm tắt số liệu dự kiến trước khi xuất */}
            <div className="mac-inset flex flex-wrap items-center gap-x-3 gap-y-1.5 px-3.5 py-2.5 text-[length:var(--text-caption)] tabular-nums text-[var(--text-primary)]">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--primary)]">
                <Hospital className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{dinhDangSo(thongKeChon.soKhoa)}&nbsp;khoa/phòng</span>
              </span>
              {xemTruocQuery.isLoading && !previewData ? (
                <Skeleton className="h-3.5 w-48 rounded-[4px]" />
              ) : previewData ? (
                <>
                  {quyenMayTinh && gomMayTinh ? (
                    <span className="opacity-80">{dinhDangSo(thongKeChon.may)}&nbsp;máy tính</span>
                  ) : null}
                  {quyenDichVu && gomTaiKhoanNv ? (
                    <span className="opacity-80">
                      {dinhDangSo(thongKeChon.nv)}&nbsp;nhân sự ({dinhDangSo(thongKeChon.tkCaNhan)}&nbsp;TK cá nhân)
                    </span>
                  ) : null}
                  {quyenDichVu && gomTaiKhoanKhoa ? (
                    <span className="opacity-80">{dinhDangSo(thongKeChon.tkKhoa)}&nbsp;TK dùng chung</span>
                  ) : null}
                  {quyenTaiSan && gomTaiSanKhac && thongKeChon.tsKhac > 0 ? (
                    <span className="opacity-80">{dinhDangSo(thongKeChon.tsKhac)}&nbsp;tài sản khác</span>
                  ) : null}
                </>
              ) : null}
            </div>
          </div>

          <DialogScrollEdge viTri="bottom" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 px-3.5 pb-3.5 pt-4 sm:px-4">
            <FormActions className="pointer-events-auto justify-end gap-2 pt-0">
              <Button
                type="button"
                variant="control"
                disabled={dangXuat}
                onClick={onDong}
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
  dangBatCheDoTest = false,
}: XuatBaoCaoKhoaPhongDialogProps) {
  const macDinhKey = (khoaMacDinhIds ?? []).filter(Boolean).join(',');
  const [dangXuat, setDangXuat] = useState(false);
  const sessionKey = useDialogSessionKey(open, macDinhKey);

  return (
    <Dialog open={open} onOpenChange={(next) => !dangXuat && onOpenChange(next)}>
      <DialogContent className="relative flex max-w-[640px] flex-col overflow-hidden p-0">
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
          dangBatCheDoTest={dangBatCheDoTest}
          dangXuat={dangXuat}
          onDangXuatChange={setDangXuat}
          onDong={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
}

'use client';

import {
  CHE_DO_HIEN_THI_KHONG_CO_QUYEN,
  KHOA_CAU_HINH_PHAN_QUYEN,
  MA_QUYEN,
  type CauHinhHeThongItem,
} from '@qltsbv/types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRef, useState, type ComponentType } from 'react';
import { toast } from 'sonner';
import {
  Bell,
  Cpu,
  Eye,
  EyeOff,
  History,
  IconChimNen,
  KeyRound,
  Lock,
  Network,
  Save,
  Settings2,
  ShieldCheck,
  type MacIconProps,
} from '@/components/icons/qltsbv-icons';
import { BaoVeTrang } from '@/components/phan-quyen/bao-ve-quyen';
import { ConfirmDestructiveDialog } from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/empty-error-state';
import { Input } from '@/components/ui/input';
import { MacSelect } from '@/components/ui/mac-select';
import { NGUOI_DUNG_QUERY_KEY } from '@/hooks/use-nguoi-dung-hien-tai';
import { goiApi } from '@/lib/api-client';
import { dinhDangNgayGio } from '@/lib/format';

const CAU_HINH_CHO_CAP_NHAT = new Set(['HEARTBEAT_MAT_LIEN_LAC_PHUT']);

const CAU_HINH_SO_NGUYEN_DUONG: Record<string, { maxLength: number }> = {
  KHOA_TAI_KHOAN_SO_LAN_SAI: { maxLength: 4 },
  CANH_BAO_BAO_HANH_NGAY: { maxLength: 4 },
  HEARTBEAT_MAT_LIEN_LAC_PHUT: { maxLength: 4 },
  NANG_CAP_RAM_TOI_THIEU_GB: { maxLength: 4 },
  NANG_CAP_TUOI_DOI_NAM: { maxLength: 3 },
};

const NHAN_NHOM_CAU_HINH: Record<string, string> = {
  BAO_MAT: 'Bảo mật',
  PHAN_QUYEN: 'Phân quyền',
  CANH_BAO: 'Cảnh báo',
  KY_THUAT: 'Kỹ thuật',
  GIAM_SAT: 'Giám sát',
};

const THONG_TIN_HIEN_THI_CAU_HINH: Record<string, { tieuDe: string; moTa: string }> = {
  [KHOA_CAU_HINH_PHAN_QUYEN.BUOC_DOI_MAT_KHAU_LAN_DAU]: {
    tieuDe: 'Đổi mật khẩu lần đầu',
    moTa: 'Yêu cầu mật khẩu mới (≥ 12 ký tự) khi đăng nhập đầu tiên',
  },
  KHOA_TAI_KHOAN_SO_LAN_SAI: {
    tieuDe: 'Khóa khi đăng nhập sai',
    moTa: 'Số lần nhập sai tối đa trước khi khóa tạm',
  },
  [KHOA_CAU_HINH_PHAN_QUYEN.MAT_KHAU_MAC_DINH_TAI_KHOAN]: {
    tieuDe: 'Mật khẩu mặc định',
    moTa: 'Dùng khi cấp tài khoản mới hoặc đặt lại (≥ 6 ký tự)',
  },
  CANH_BAO_BAO_HANH_NGAY: {
    tieuDe: 'Cảnh báo bảo hành',
    moTa: 'Số ngày báo trước khi hết hạn',
  },
  HEARTBEAT_MAT_LIEN_LAC_PHUT: {
    tieuDe: 'Quá hạn tín hiệu thiết bị',
    moTa: 'Số phút mất tín hiệu để báo ngoại tuyến',
  },
  NANG_CAP_RAM_TOI_THIEU_GB: {
    tieuDe: 'Ngưỡng RAM tối thiểu (GB)',
    moTa: 'Dưới mức này sẽ đề xuất nâng cấp',
  },
  NANG_CAP_TUOI_DOI_NAM: {
    tieuDe: 'Tuổi thọ thiết bị',
    moTa: 'Số năm sử dụng đề xuất thay thế',
  },
  [KHOA_CAU_HINH_PHAN_QUYEN.CHE_DO_HIEN_THI_KHONG_CO_QUYEN]: {
    tieuDe: 'Mục không có quyền',
    moTa: 'Cách hiển thị chức năng chưa được cấp phép',
  },
};

function layThongTinHienThi(item: CauHinhHeThongItem) {
  return (
    THONG_TIN_HIEN_THI_CAU_HINH[item.khoaCauHinh] ?? {
      tieuDe: item.moTa ?? item.khoaCauHinh,
      moTa: '',
    }
  );
}

const ICON_THEO_KHOA_CAU_HINH: Record<string, ComponentType<MacIconProps>> = {
  [KHOA_CAU_HINH_PHAN_QUYEN.BUOC_DOI_MAT_KHAU_LAN_DAU]: ShieldCheck,
  [KHOA_CAU_HINH_PHAN_QUYEN.MAT_KHAU_MAC_DINH_TAI_KHOAN]: KeyRound,
  [KHOA_CAU_HINH_PHAN_QUYEN.CHE_DO_HIEN_THI_KHONG_CO_QUYEN]: Eye,
  KHOA_TAI_KHOAN_SO_LAN_SAI: Lock,
  CANH_BAO_BAO_HANH_NGAY: Bell,
  HEARTBEAT_MAT_LIEN_LAC_PHUT: Network,
  NANG_CAP_RAM_TOI_THIEU_GB: Cpu,
  NANG_CAP_TUOI_DOI_NAM: History,
};

const ICON_THEO_NHOM_CAU_HINH: Record<string, ComponentType<MacIconProps>> = {
  BAO_MAT: Lock,
  PHAN_QUYEN: KeyRound,
  CANH_BAO: Bell,
  KY_THUAT: Cpu,
  GIAM_SAT: Network,
};

function layIconCauHinh(item: CauHinhHeThongItem): ComponentType<MacIconProps> {
  return (
    ICON_THEO_KHOA_CAU_HINH[item.khoaCauHinh] ??
    ICON_THEO_NHOM_CAU_HINH[item.nhom] ??
    Settings2
  );
}

function hienThiGiaTriXacNhan(khoa: string, giaTri: string): string {
  if (khoa === KHOA_CAU_HINH_PHAN_QUYEN.MAT_KHAU_MAC_DINH_TAI_KHOAN) {
    return `${'•'.repeat(Math.min(12, Math.max(6, giaTri.length)))} (${giaTri.length} ký tự)`;
  }
  if (khoa === KHOA_CAU_HINH_PHAN_QUYEN.BUOC_DOI_MAT_KHAU_LAN_DAU) {
    return giaTri === 'true' ? 'Bật' : 'Tắt';
  }
  if (khoa === KHOA_CAU_HINH_PHAN_QUYEN.CHE_DO_HIEN_THI_KHONG_CO_QUYEN) {
    return giaTri === CHE_DO_HIEN_THI_KHONG_CO_QUYEN.HIEN_KHOA ? 'Hiện kèm ổ khóa' : 'Ẩn';
  }
  return giaTri;
}

function kiemTraGiaTriCauHinh(khoa: string, giaTri: string): string | undefined {
  const sach = giaTri.trim();
  if (khoa === KHOA_CAU_HINH_PHAN_QUYEN.MAT_KHAU_MAC_DINH_TAI_KHOAN) {
    if (sach.length < 6) return 'Mật khẩu mặc định tối thiểu 6 ký tự.';
    if (sach.length > 64) return 'Mật khẩu mặc định tối đa 64 ký tự.';
    return undefined;
  }
  if (khoa in CAU_HINH_SO_NGUYEN_DUONG) {
    if (!sach) return 'Vui lòng nhập số nguyên dương (≥ 1).';
    const so = Number(sach);
    if (!Number.isInteger(so) || so <= 0) return 'Chỉ chấp nhận số nguyên dương (≥ 1).';
    return undefined;
  }
  if (!sach) return 'Giá trị không được để trống.';
  return undefined;
}

function CauHinhHeThongNoiDung() {
  const queryClient = useQueryClient();
  const [nhapGiaTri, setNhapGiaTri] = useState<Record<string, string>>({});
  const [loiCauHinh, setLoiCauHinh] = useState<Record<string, string>>({});
  const [hienMatKhauMacDinh, setHienMatKhauMacDinh] = useState(false);
  const inputRefs = useRef<Record<string, HTMLInputElement | null>>({});
  const [cauHinhCanLuu, setCauHinhCanLuu] = useState<{
    item: CauHinhHeThongItem;
    giaTriMoi: string;
  } | null>(null);

  const query = useQuery<CauHinhHeThongItem[]>({
    queryKey: ['cau-hinh', 'list'],
    queryFn: () => goiApi<CauHinhHeThongItem[]>('/cau-hinh'),
  });

  const luuMutation = useMutation({
    mutationFn: ({ khoa, giaTri }: { khoa: string; giaTri: string }) =>
      goiApi(`/cau-hinh/${encodeURIComponent(khoa)}`, {
        method: 'PATCH',
        body: JSON.stringify({ giaTri }),
      }),
    onSuccess: (_, vars) => {
      toast.success('Đã lưu cấu hình.');
      setCauHinhCanLuu(null);
      setNhapGiaTri((prev) => {
        const next = { ...prev };
        delete next[vars.khoa];
        return next;
      });
      void queryClient.invalidateQueries({ queryKey: ['cau-hinh'] });
      void queryClient.invalidateQueries({ queryKey: NGUOI_DUNG_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: ['nguoi-dung', 'tham-chieu'] });
    },
    onError: (err) => {
      setCauHinhCanLuu(null);
      toast.error(err instanceof Error ? err.message : 'Lỗi lưu cấu hình');
    },
  });

  const danhSach = query.data ?? [];

  return (
    <div className="mx-auto max-w-4xl space-y-4">
      <h1 className="text-xl font-semibold">Cấu hình</h1>

      {query.isLoading ? (
        <Skeleton className="h-64 w-full" />
      ) : query.isError ? (
        <ErrorState
          thongDiep="Không thể tải cấu hình hệ thống."
          onThuLai={() => void query.refetch()}
        />
      ) : danhSach.length === 0 ? (
        <EmptyState
          bieuTuong={Settings2}
          tieuDe="Chưa có cấu hình hệ thống"
          moTa="Danh sách tham số bảo mật và vận hành chưa được khởi tạo trên máy chủ."
        />
      ) : (
        <div className="space-y-3">
          {danhSach.map((item) => {
            const val = nhapGiaTri[item.khoaCauHinh] ?? item.giaTri;
            const daThayDoi = val.trim() !== item.giaTri.trim();
            const laMatKhau =
              item.khoaCauHinh === KHOA_CAU_HINH_PHAN_QUYEN.MAT_KHAU_MAC_DINH_TAI_KHOAN;
            const laBuocDoiMk =
              item.khoaCauHinh === KHOA_CAU_HINH_PHAN_QUYEN.BUOC_DOI_MAT_KHAU_LAN_DAU;
            const laCheDoHienThi =
              item.khoaCauHinh === KHOA_CAU_HINH_PHAN_QUYEN.CHE_DO_HIEN_THI_KHONG_CO_QUYEN;
            const cauHinhSo = CAU_HINH_SO_NGUYEN_DUONG[item.khoaCauHinh];
            const laSoNguyenDuong = Boolean(cauHinhSo);
            const laChoCapNhat = CAU_HINH_CHO_CAP_NHAT.has(item.khoaCauHinh);
            const SettingIcon = layIconCauHinh(item);
            const thongTin = layThongTinHienThi(item);
            const loiTruong = loiCauHinh[item.khoaCauHinh];
            const loiId = `cau-hinh-loi-${item.khoaCauHinh}`;

            function xoaLoiNeuCo() {
              if (!loiTruong) return;
              setLoiCauHinh((prev) => {
                const next = { ...prev };
                delete next[item.khoaCauHinh];
                return next;
              });
            }

            function kiemTraKhiRoi() {
              if (!daThayDoi) {
                xoaLoiNeuCo();
                return;
              }
              const loi = kiemTraGiaTriCauHinh(item.khoaCauHinh, val);
              setLoiCauHinh((prev) => {
                if (!loi) {
                  const next = { ...prev };
                  delete next[item.khoaCauHinh];
                  return next;
                }
                return { ...prev, [item.khoaCauHinh]: loi };
              });
            }

            function xuLyBamLuu() {
              const loi = kiemTraGiaTriCauHinh(item.khoaCauHinh, val);
              if (loi) {
                setLoiCauHinh((prev) => ({ ...prev, [item.khoaCauHinh]: loi }));
                inputRefs.current[item.khoaCauHinh]?.focus();
                return;
              }
              xoaLoiNeuCo();
              setCauHinhCanLuu({ item, giaTriMoi: val.trim() });
            }

            return (
              <div
                key={item.id}
                className="mac-card relative overflow-hidden flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center"
              >
                <IconChimNen
                  tone={laChoCapNhat ? 'amber' : 'emerald'}
                  className="-bottom-5 -right-2 opacity-[0.07] dark:opacity-[0.09]"
                >
                  <SettingIcon className="h-24 w-24" strokeWidth={1.15} />
                </IconChimNen>
                <div className="relative z-10 min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-semibold text-[var(--text-primary)] [overflow-wrap:anywhere]">
                      {thongTin.tieuDe}
                    </p>
                    {laChoCapNhat ? (
                      <span className="shrink-0 whitespace-nowrap rounded-full bg-[var(--warning-soft)] px-2 py-0.5 text-xs font-medium text-[var(--warning)]">
                        Chờ cập nhật
                      </span>
                    ) : null}
                  </div>
                  {thongTin.moTa ? (
                    <p className="text-xs leading-relaxed text-[var(--text-secondary)] [overflow-wrap:anywhere]">
                      {thongTin.moTa}
                    </p>
                  ) : null}
                  <p className="text-xs tabular-nums text-[var(--text-muted)]">
                    {NHAN_NHOM_CAU_HINH[item.nhom] ?? item.nhom} ·{' '}
                    {dinhDangNgayGio(item.ngayCapNhat)}
                  </p>
                </div>

                <div className="relative z-10 flex w-full shrink-0 flex-col items-stretch gap-1 sm:w-auto sm:items-end">
                  <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto sm:flex-nowrap">
                    {laMatKhau ? (
                      <div className="relative w-full sm:w-52">
                        <Input
                          ref={(el) => {
                            inputRefs.current[item.khoaCauHinh] = el;
                          }}
                          aria-label={thongTin.tieuDe}
                          aria-invalid={Boolean(loiTruong) || undefined}
                          aria-describedby={loiTruong ? loiId : undefined}
                          type={hienMatKhauMacDinh ? 'text' : 'password'}
                          maxLength={64}
                          className="pr-11 font-mono placeholder:font-sans"
                          value={val}
                          onChange={(e) => {
                            xoaLoiNeuCo();
                            setNhapGiaTri((prev) => ({ ...prev, [item.khoaCauHinh]: e.target.value }));
                          }}
                          onBlur={kiemTraKhiRoi}
                          placeholder="Tối thiểu 6 ký tự"
                        />
                        <button
                          type="button"
                          onClick={() => setHienMatKhauMacDinh((v) => !v)}
                          aria-label={hienMatKhauMacDinh ? 'Ẩn mật khẩu mặc định' : 'Hiện mật khẩu mặc định'}
                          className="absolute right-0.5 top-1/2 -translate-y-1/2 inline-flex h-11 w-11 sm:h-8 sm:w-8 items-center justify-center rounded-[var(--radius-4)] text-[var(--text-secondary)] transition-[background-color,color,scale] duration-150 ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)] active:scale-[0.94] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] cursor-pointer"
                        >
                          {hienMatKhauMacDinh ? (
                            <EyeOff className="h-4 w-4" />
                          ) : (
                            <Eye className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                    ) : laBuocDoiMk ? (
                      <MacSelect
                        ariaLabel={thongTin.tieuDe}
                        value={val === 'false' ? 'false' : 'true'}
                        onChange={(next) =>
                          setNhapGiaTri((prev) => ({ ...prev, [item.khoaCauHinh]: next }))
                        }
                        searchable={false}
                        className="w-full sm:w-36"
                        options={[
                          { value: 'true', label: 'Bật' },
                          { value: 'false', label: 'Tắt' },
                        ]}
                      />
                    ) : laCheDoHienThi ? (
                      <MacSelect
                        ariaLabel={thongTin.tieuDe}
                        value={
                          val === CHE_DO_HIEN_THI_KHONG_CO_QUYEN.HIEN_KHOA
                            ? CHE_DO_HIEN_THI_KHONG_CO_QUYEN.HIEN_KHOA
                            : CHE_DO_HIEN_THI_KHONG_CO_QUYEN.AN
                        }
                        onChange={(next) =>
                          setNhapGiaTri((prev) => ({ ...prev, [item.khoaCauHinh]: next }))
                        }
                        searchable={false}
                        className="w-full sm:w-44"
                        options={[
                          {
                            value: CHE_DO_HIEN_THI_KHONG_CO_QUYEN.AN,
                            label: 'Ẩn',
                          },
                          {
                            value: CHE_DO_HIEN_THI_KHONG_CO_QUYEN.HIEN_KHOA,
                            label: 'Hiện kèm ổ khóa',
                          },
                        ]}
                      />
                    ) : (
                      <Input
                        ref={(el) => {
                          inputRefs.current[item.khoaCauHinh] = el;
                        }}
                        aria-label={thongTin.tieuDe}
                        aria-invalid={Boolean(loiTruong) || undefined}
                        aria-describedby={loiTruong ? loiId : undefined}
                        kieuNhap={laSoNguyenDuong ? 'so-nguyen-duong' : undefined}
                        maxLength={cauHinhSo?.maxLength}
                        placeholder={laSoNguyenDuong ? 'Số ≥ 1' : undefined}
                        className="w-full sm:w-36 font-mono placeholder:font-sans"
                        value={val}
                        onChange={(e) => {
                          xoaLoiNeuCo();
                          setNhapGiaTri((prev) => ({ ...prev, [item.khoaCauHinh]: e.target.value }));
                        }}
                        onBlur={kiemTraKhiRoi}
                      />
                    )}

                    <Button
                      type="button"
                      size="sm"
                      variant={daThayDoi ? 'primary' : 'outline'}
                      disabled={!daThayDoi}
                      dangTai={
                        luuMutation.isPending &&
                        cauHinhCanLuu?.item.khoaCauHinh === item.khoaCauHinh
                      }
                      onClick={xuLyBamLuu}
                    >
                      <Save className="h-3.5 w-3.5" /> Lưu
                    </Button>
                  </div>
                  <p
                    id={loiId}
                    role={loiTruong ? 'alert' : undefined}
                    aria-live="polite"
                    className="min-h-[16px] text-xs leading-4 text-[var(--error)]"
                  >
                    {loiTruong ?? ''}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmDestructiveDialog
        open={Boolean(cauHinhCanLuu)}
        onOpenChange={(open) => !open && setCauHinhCanLuu(null)}
        tieuDe={`Cập nhật "${cauHinhCanLuu ? layThongTinHienThi(cauHinhCanLuu.item).tieuDe : ''}"?`}
        moTa={
          cauHinhCanLuu
            ? `Đổi giá trị từ "${hienThiGiaTriXacNhan(cauHinhCanLuu.item.khoaCauHinh, cauHinhCanLuu.item.giaTri)}" sang "${hienThiGiaTriXacNhan(cauHinhCanLuu.item.khoaCauHinh, cauHinhCanLuu.giaTriMoi)}". Áp dụng ngay trên toàn hệ thống.`
            : ''
        }
        nhanXacNhan="Lưu cấu hình"
        bienThe="primary"
        dangXuLy={luuMutation.isPending}
        onConfirm={() => {
          if (cauHinhCanLuu && !luuMutation.isPending) {
            luuMutation.mutate({
              khoa: cauHinhCanLuu.item.khoaCauHinh,
              giaTri: cauHinhCanLuu.giaTriMoi,
            });
          }
        }}
      />
    </div>
  );
}

export default function CauHinhHeThongPage() {
  return (
    <BaoVeTrang quyenYeuCau={MA_QUYEN.CAU_HINH_QUAN_LY} tenChucNang="Quản lý cấu hình hệ thống">
      <CauHinhHeThongNoiDung />
    </BaoVeTrang>
  );
}

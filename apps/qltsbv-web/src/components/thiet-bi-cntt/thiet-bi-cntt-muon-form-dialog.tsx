'use client';

import type { PhieuMuonThietBiCnttItem, ThietBiPhongCnttItem } from '@qltsbv/types';
import { useId, useMemo, useRef, useState } from 'react';
import { ThietBiCnttRowIcon } from '@/components/icons/mobile-row-icons';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogScrollEdge,
  DialogTitle,
  useDialogSessionKey,
  useDialogValue,
} from '@/components/ui/dialog';
import {
  AnimatedErrorBanner,
  FormActions,
  FormField,
  FormSection,
  Textarea,
} from '@/components/ui/form-section';
import { Input } from '@/components/ui/input';
import { MacDatePicker } from '@/components/ui/mac-date-picker';
import { MacFluidDisclosure } from '@/components/ui/mac-fluid-disclosure';
import { MacSelect, type MacSelectOption } from '@/components/ui/mac-select';
import { MacSegmentedControl } from '@/components/ui/segmented-control';
import { MacSuggestInput, type MacSuggestOption } from '@/components/ui/mac-suggest-input';
import { boDauTiengViet } from '@/lib/dich-vu-cntt/cccd-qr';
import { dinhDangSo } from '@/lib/format';
import { cn } from '@/lib/utils';

export interface KhoaPhongOption {
  id: string;
  tenKhoaPhong: string;
  maKhoaPhong?: string;
}

export interface TaoPhieuMuonFormPayload {
  thietBiId: string;
  soLuong: number;
  khoaPhongId: string | null;
  donViMuon: string;
  nguoiMuon: string;
  soDienThoai: string | null;
  tuNgay: string;
  denNgay: string | null;
  ghiChu: string | null;
}

export interface CapNhatPhieuMuonFormPayload {
  soLuong: number;
  khoaPhongId: string | null;
  donViMuon: string;
  nguoiMuon: string;
  soDienThoai: string | null;
  tuNgay: string;
  denNgay: string | null;
  ghiChu: string | null;
}

type CheDoKyHan = 'KHONG_KY_HAN' | 'CO_HAN_THU_HOI';

interface FormValues {
  thietBiId: string;
  soLuong: string;
  donViMuon: string;
  nguoiMuon: string;
  soDienThoai: string;
  tuNgay: string;
  cheDoKyHan: CheDoKyHan;
  denNgay: string;
  ghiChu: string;
}

type FieldErrorKey =
  | 'thietBiId'
  | 'soLuong'
  | 'donViMuon'
  | 'nguoiMuon'
  | 'tuNgay'
  | 'denNgay';

const ALL_VALIDATED_KEYS: FieldErrorKey[] = [
  'thietBiId',
  'soLuong',
  'donViMuon',
  'nguoiMuon',
  'tuNgay',
  'denNgay',
];

const MOC_GOI_Y_NGAY = [
  { soNgay: 3, nhan: '+3 ngày' },
  { soNgay: 7, nhan: '+7 ngày' },
  { soNgay: 14, nhan: '+14 ngày' },
  { soNgay: 30, nhan: '+30 ngày' },
] as const;

function layHomNayIsoLocal(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function congNgayIso(iso: string, soNgay: number): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return layHomNayIsoLocal();
  const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]) + soNgay));
  const y = d.getUTCFullYear();
  const mo = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${y}-${mo}-${day}`;
}

function chuanHoaSoSanh(input: string): string {
  return boDauTiengViet(input).toLowerCase().replace(/\s+/g, ' ').trim();
}

function taoGiaTriKhoiTao(
  phieuDangSua: PhieuMuonThietBiCnttItem | null,
  thietBiMacDinhId: string | null | undefined,
  danhSachThietBi: ThietBiPhongCnttItem[],
): FormValues {
  if (phieuDangSua) {
    return {
      thietBiId: phieuDangSua.thietBiId,
      soLuong: String(phieuDangSua.soLuong),
      donViMuon: phieuDangSua.donViMuon,
      nguoiMuon: phieuDangSua.nguoiMuon,
      soDienThoai: phieuDangSua.soDienThoai ?? '',
      tuNgay: phieuDangSua.tuNgay,
      cheDoKyHan: phieuDangSua.denNgay ? 'CO_HAN_THU_HOI' : 'KHONG_KY_HAN',
      denNgay: phieuDangSua.denNgay ?? '',
      ghiChu: phieuDangSua.ghiChu ?? '',
    };
  }

  const macDinhHopLe =
    thietBiMacDinhId &&
    danhSachThietBi.some((tb) => tb.id === thietBiMacDinhId && tb.soLuongKhaDung > 0)
      ? thietBiMacDinhId
      : '';

  return {
    thietBiId: macDinhHopLe,
    soLuong: '1',
    donViMuon: '',
    nguoiMuon: '',
    soDienThoai: '',
    tuNgay: layHomNayIsoLocal(),
    cheDoKyHan: 'KHONG_KY_HAN',
    denNgay: '',
    ghiChu: '',
  };
}

function ThietBiCnttMuonFormBody({
  phieuDangSua,
  thietBiMacDinhId,
  danhSachThietBi,
  danhSachKhoaPhong,
  dangLuu,
  loiMayChu,
  onCancel,
  onSubmit,
}: {
  phieuDangSua: PhieuMuonThietBiCnttItem | null;
  thietBiMacDinhId?: string | null;
  danhSachThietBi: ThietBiPhongCnttItem[];
  danhSachKhoaPhong: KhoaPhongOption[];
  dangLuu: boolean;
  loiMayChu: string | null;
  onCancel: () => void;
  onSubmit: (
    payload: TaoPhieuMuonFormPayload | CapNhatPhieuMuonFormPayload,
  ) => Promise<void> | void;
}) {
  const uid = useId();
  const [values, setValues] = useState<FormValues>(() =>
    taoGiaTriKhoiTao(phieuDangSua, thietBiMacDinhId, danhSachThietBi),
  );
  const [errors, setErrors] = useState<Partial<Record<FieldErrorKey, string>>>({});
  const [daGuiLanDau, setDaGuiLanDau] = useState(false);
  const fieldRefs = useRef<Partial<Record<FieldErrorKey, HTMLElement | null>>>({});

  const thietBiDangChon = useMemo(
    () => danhSachThietBi.find((tb) => tb.id === values.thietBiId) ?? null,
    [danhSachThietBi, values.thietBiId],
  );

  const soLuongKhaDungToiDa = useMemo(() => {
    if (!thietBiDangChon) return phieuDangSua?.soLuong ?? 0;
    if (phieuDangSua && phieuDangSua.thietBiId === thietBiDangChon.id) {
      return thietBiDangChon.soLuongKhaDung + phieuDangSua.soLuong;
    }
    return thietBiDangChon.soLuongKhaDung;
  }, [phieuDangSua, thietBiDangChon]);

  const tongHienCoThietBi = useMemo(() => {
    if (!thietBiDangChon) return 0;
    return Math.max(
      0,
      (thietBiDangChon.soLuongThucTe ?? thietBiDangChon.soLuongBanGiao) -
        thietBiDangChon.soLuongHong,
    );
  }, [thietBiDangChon]);

  const thietBiOptions = useMemo<MacSelectOption[]>(() => {
    const danhSachLoc = phieuDangSua
      ? danhSachThietBi.filter((tb) => tb.id === phieuDangSua.thietBiId)
      : danhSachThietBi.filter(
          (tb) => tb.soLuongKhaDung > 0 || tb.id === values.thietBiId,
        );

    return danhSachLoc.map((tb) => {
      const tenNgan = tb.tenThietBi.split('\n')[0] ?? tb.tenThietBi;
      const tongHienCo = Math.max(0, (tb.soLuongThucTe ?? tb.soLuongBanGiao) - tb.soLuongHong);
      return {
        value: tb.id,
        label: tenNgan,
        meta: `Khả dụng ${dinhDangSo(tb.soLuongKhaDung)}/${dinhDangSo(tongHienCo)}`,
      };
    });
  }, [danhSachThietBi, phieuDangSua, values.thietBiId]);

  const khoaPhongSuggestions = useMemo<MacSuggestOption[]>(
    () =>
      danhSachKhoaPhong.map((kp) => ({
        value: kp.tenKhoaPhong,
        label: kp.tenKhoaPhong,
        meta: kp.maKhoaPhong || undefined,
      })),
    [danhSachKhoaPhong],
  );

  function kiemTraTruong(key: FieldErrorKey, state: FormValues): string | undefined {
    if (key === 'thietBiId') {
      if (!state.thietBiId) return 'Vui lòng chọn thiết bị bàn giao.';
      return undefined;
    }

    if (key === 'soLuong') {
      const raw = state.soLuong.trim();
      if (!raw) return 'Vui lòng nhập số lượng bàn giao.';
      const n = Number(raw);
      if (!Number.isInteger(n) || n < 1) {
        return 'Số lượng bàn giao phải là số nguyên tối thiểu 1.';
      }
      if (state.thietBiId && soLuongKhaDungToiDa > 0 && n > soLuongKhaDungToiDa) {
        return `Số lượng vượt quá tồn khả dụng (${dinhDangSo(soLuongKhaDungToiDa)} thiết bị).`;
      }
      if (state.thietBiId && soLuongKhaDungToiDa <= 0) {
        return 'Thiết bị này hiện đã hết tồn khả dụng để cho mượn.';
      }
      return undefined;
    }

    if (key === 'donViMuon') {
      const trimmed = state.donViMuon.trim();
      if (!trimmed) return 'Vui lòng chọn hoặc nhập khoa / phòng tiếp nhận.';
      if (trimmed.length < 2) return 'Tên đơn vị tiếp nhận tối thiểu 2 ký tự.';
      if (trimmed.length > 200) return 'Tên đơn vị tiếp nhận tối đa 200 ký tự.';
      return undefined;
    }

    if (key === 'nguoiMuon') {
      const trimmed = state.nguoiMuon.trim();
      if (!trimmed) return 'Vui lòng nhập họ tên người tiếp nhận.';
      if (trimmed.length < 2) return 'Họ tên người tiếp nhận tối thiểu 2 ký tự.';
      if (trimmed.length > 160) return 'Họ tên người tiếp nhận tối đa 160 ký tự.';
      return undefined;
    }

    if (key === 'tuNgay') {
      if (!state.tuNgay) return 'Vui lòng chọn ngày bàn giao.';
      return undefined;
    }

    if (key === 'denNgay') {
      if (state.cheDoKyHan === 'CO_HAN_THU_HOI') {
        if (!state.denNgay) {
          return 'Vui lòng chọn hạn thu hồi dự kiến hoặc chuyển về Không kỳ hạn.';
        }
        if (state.tuNgay && state.denNgay < state.tuNgay) {
          return 'Hạn thu hồi không được nhỏ hơn ngày bàn giao.';
        }
      }
      return undefined;
    }

    return undefined;
  }

  function capNhatField<K extends keyof FormValues>(key: K, value: FormValues[K]) {
    setValues((prev) => ({ ...prev, [key]: value }));
    if (key in errors) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key as FieldErrorKey];
        if (key === 'tuNgay') delete next.denNgay;
        return next;
      });
    }
  }

  function doiCheDoKyHan(nextMode: CheDoKyHan) {
    setValues((prev) => ({
      ...prev,
      cheDoKyHan: nextMode,
      denNgay: nextMode === 'KHONG_KY_HAN' ? '' : prev.denNgay,
    }));
    setErrors((prev) => {
      if (!prev.denNgay) return prev;
      const next = { ...prev };
      delete next.denNgay;
      return next;
    });
  }

  function kiemTraKhiRoiTruong(key: FieldErrorKey) {
    const val = values[key];
    if (typeof val === 'string' && !val.trim() && !daGuiLanDau && key !== 'denNgay') {
      if (key in errors) {
        setErrors((prev) => {
          const next = { ...prev };
          delete next[key];
          return next;
        });
      }
      return;
    }
    const msg = kiemTraTruong(key, values);
    setErrors((prev) => {
      if (!msg) {
        const next = { ...prev };
        delete next[key];
        return next;
      }
      return { ...prev, [key]: msg };
    });
  }

  async function xuLyGuiForm(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setDaGuiLanDau(true);
    const nextErrors: Partial<Record<FieldErrorKey, string>> = {};
    let firstInvalidKey: FieldErrorKey | null = null;

    for (const key of ALL_VALIDATED_KEYS) {
      const msg = kiemTraTruong(key, values);
      if (msg) {
        nextErrors[key] = msg;
        if (!firstInvalidKey) firstInvalidKey = key;
      }
    }

    if (firstInvalidKey) {
      setErrors(nextErrors);
      fieldRefs.current[firstInvalidKey]?.focus();
      return;
    }

    const donViTrim = values.donViMuon.trim();
    const donViNorm = chuanHoaSoSanh(donViTrim);
    const khoaKhop =
      danhSachKhoaPhong.find((kp) => chuanHoaSoSanh(kp.tenKhoaPhong) === donViNorm) ?? null;

    const denNgayFinal =
      values.cheDoKyHan === 'CO_HAN_THU_HOI' && values.denNgay
        ? values.denNgay
        : null;

    const basePayload: CapNhatPhieuMuonFormPayload = {
      soLuong: Number(values.soLuong.trim()),
      khoaPhongId: khoaKhop?.id ?? null,
      donViMuon: donViTrim,
      nguoiMuon: values.nguoiMuon.trim(),
      soDienThoai: values.soDienThoai.trim() || null,
      tuNgay: values.tuNgay,
      denNgay: denNgayFinal,
      ghiChu: values.ghiChu.trim() || null,
    };

    if (phieuDangSua) {
      await onSubmit(basePayload);
    } else {
      await onSubmit({
        thietBiId: values.thietBiId,
        ...basePayload,
      });
    }
  }

  const khongConThietBiKhaDung = !phieuDangSua && thietBiOptions.length === 0;
  const tenThietBiChonNgan = thietBiDangChon
    ? (thietBiDangChon.tenThietBi.split('\n')[0] ?? thietBiDangChon.tenThietBi)
    : '';
  const thongSoPhuThietBi = thietBiDangChon
    ? [thietBiDangChon.hangSanXuat, thietBiDangChon.model, thietBiDangChon.serialNumber]
        .filter(Boolean)
        .join(' · ')
    : '';

  return (
    <form
      onSubmit={xuLyGuiForm}
      noValidate
      className="relative flex min-h-0 flex-1 flex-col overflow-hidden"
    >
      <div className="mac-scroll-clean min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-3.5 pb-[72px] pt-[48px] [scroll-padding-bottom:80px] [scroll-padding-top:56px] sm:px-4">
        <AnimatedErrorBanner loi={loiMayChu} />

        {/* Phần 1: Thông tin bàn giao (thiết bị + đơn vị tiếp nhận gọn 1 thẻ chuẩn macOS) */}
        <FormSection tieuDe="Thông tin bàn giao">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <FormField
              nhan="Thiết bị"
              batBuoc
              loi={errors.thietBiId}
              loiId={`${uid}-tb-err`}
              phuNhan={
                thietBiDangChon
                  ? `Khả dụng: ${dinhDangSo(soLuongKhaDungToiDa)}`
                  : undefined
              }
              className="sm:col-span-2"
            >
              <MacSelect
                value={values.thietBiId}
                onChange={(val) => {
                  capNhatField('thietBiId', val);
                  if (errors.soLuong) {
                    setErrors((prev) => {
                      const next = { ...prev };
                      delete next.soLuong;
                      return next;
                    });
                  }
                }}
                options={thietBiOptions}
                disabled={Boolean(phieuDangSua) || khongConThietBiKhaDung}
                searchable={!phieuDangSua && thietBiOptions.length > 6}
                searchPlaceholder="Tìm tên thiết bị..."
                placeholder={
                  khongConThietBiKhaDung
                    ? 'Hiện không còn thiết bị khả dụng'
                    : 'Chọn thiết bị Phòng CNTT'
                }
                ariaLabel="Chọn thiết bị bàn giao"
                className="w-full"
              />
            </FormField>

            <FormField
              nhan="Số lượng"
              htmlFor={`${uid}-sl`}
              batBuoc
              loi={errors.soLuong}
              loiId={`${uid}-sl-err`}
            >
              <Input
                id={`${uid}-sl`}
                ref={(el) => {
                  fieldRefs.current.soLuong = el;
                }}
                kieuNhap="so-nguyen-duong"
                maxLength={6}
                value={values.soLuong}
                onChange={(e) => capNhatField('soLuong', e.target.value)}
                onBlur={() => kiemTraKhiRoiTruong('soLuong')}
                aria-invalid={Boolean(errors.soLuong)}
                aria-describedby={errors.soLuong ? `${uid}-sl-err` : undefined}
                placeholder="Số lượng"
                className="tabular-nums"
              />
            </FormField>
          </div>

          <MacFluidDisclosure
            open={Boolean(thietBiDangChon)}
            contentKey={thietBiDangChon?.id ?? 'none'}
            clipRadius="var(--radius-8)"
          >
            {thietBiDangChon ? (
              <div className="flex items-center gap-3 rounded-[var(--radius-8)] bg-[var(--bg-subtle)] px-3 py-2">
                <ThietBiCnttRowIcon
                  tenThietBi={tenThietBiChonNgan}
                  nhom={thietBiDangChon.nhomThietBi}
                  size={30}
                  className="h-[30px] w-[30px] shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[length:var(--text-caption)] font-semibold leading-snug text-[var(--text-primary)]">
                    {tenThietBiChonNgan}
                  </p>
                  <p className="truncate text-[length:var(--text-caption-sm)] leading-snug text-[var(--text-primary)] opacity-65 tabular-nums">
                    {thongSoPhuThietBi
                      ? `${thongSoPhuThietBi} · Khả dụng ${dinhDangSo(soLuongKhaDungToiDa)}/${dinhDangSo(tongHienCoThietBi)}`
                      : `Tồn khả dụng ${dinhDangSo(soLuongKhaDungToiDa)}/${dinhDangSo(tongHienCoThietBi)} thiết bị`}
                  </p>
                </div>
              </div>
            ) : null}
          </MacFluidDisclosure>

          <FormField
            nhan="Khoa / phòng tiếp nhận"
            htmlFor={`${uid}-donvi`}
            batBuoc
            loi={errors.donViMuon}
            loiId={`${uid}-donvi-err`}
          >
            <MacSuggestInput
              id={`${uid}-donvi`}
              ref={(el) => {
                fieldRefs.current.donViMuon = el;
              }}
              maxLength={200}
              value={values.donViMuon}
              onChange={(val) => capNhatField('donViMuon', val)}
              onBlur={() => kiemTraKhiRoiTruong('donViMuon')}
              suggestions={khoaPhongSuggestions}
              ariaLabelSuggestions="Gợi ý khoa phòng bệnh viện"
              aria-invalid={Boolean(errors.donViMuon)}
              aria-describedby={errors.donViMuon ? `${uid}-donvi-err` : undefined}
              placeholder="Chọn hoặc nhập tên khoa / phòng"
            />
          </FormField>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <FormField
              nhan="Người tiếp nhận"
              htmlFor={`${uid}-nguoimuon`}
              batBuoc
              loi={errors.nguoiMuon}
              loiId={`${uid}-nguoimuon-err`}
            >
              <Input
                id={`${uid}-nguoimuon`}
                ref={(el) => {
                  fieldRefs.current.nguoiMuon = el;
                }}
                maxLength={160}
                value={values.nguoiMuon}
                onChange={(e) => capNhatField('nguoiMuon', e.target.value)}
                onBlur={() => kiemTraKhiRoiTruong('nguoiMuon')}
                aria-invalid={Boolean(errors.nguoiMuon)}
                aria-describedby={errors.nguoiMuon ? `${uid}-nguoimuon-err` : undefined}
                placeholder="Họ và tên cán bộ tiếp nhận"
                autoComplete="name"
              />
            </FormField>

            <FormField
              nhan="Số điện thoại"
              phuNhan="Không bắt buộc"
              htmlFor={`${uid}-sdt`}
            >
              <Input
                id={`${uid}-sdt`}
                type="tel"
                inputMode="tel"
                maxLength={32}
                value={values.soDienThoai}
                onChange={(e) => capNhatField('soDienThoai', e.target.value)}
                placeholder="Liên hệ nội bộ / di động"
                autoComplete="tel"
                className="tabular-nums"
              />
            </FormField>
          </div>
        </FormSection>

        {/* Phần 2: Thời hạn lưu hành & ghi chú */}
        <FormSection tieuDe="Thời hạn lưu hành & ghi chú">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <FormField
              nhan="Ngày bàn giao"
              htmlFor={`${uid}-tungay`}
              batBuoc
              loi={errors.tuNgay}
              loiId={`${uid}-tungay-err`}
            >
              <MacDatePicker
                id={`${uid}-tungay`}
                value={values.tuNgay}
                onChange={(val) => capNhatField('tuNgay', val)}
                onBlur={() => kiemTraKhiRoiTruong('tuNgay')}
                allowClear={false}
                ariaLabel="Ngày bàn giao thiết bị"
                aria-invalid={Boolean(errors.tuNgay)}
                aria-describedby={errors.tuNgay ? `${uid}-tungay-err` : undefined}
              />
            </FormField>

            <FormField nhan="Chế độ kỳ hạn">
              <MacSegmentedControl<CheDoKyHan>
                size="sm"
                fullWidth
                nhanAria="Chọn chế độ kỳ hạn cho mượn"
                giaTri={values.cheDoKyHan}
                onChange={doiCheDoKyHan}
                danhSach={[
                  { giaTri: 'KHONG_KY_HAN', nhan: 'Không kỳ hạn' },
                  { giaTri: 'CO_HAN_THU_HOI', nhan: 'Có hạn thu hồi' },
                ]}
              />
            </FormField>
          </div>

          <MacFluidDisclosure
            open={values.cheDoKyHan === 'CO_HAN_THU_HOI'}
            contentKey="han-thu-hoi"
            clipRadius="var(--radius-8)"
          >
            <div className="space-y-2.5 pt-0.5">
              <FormField
                nhan="Hạn thu hồi dự kiến"
                htmlFor={`${uid}-denngay`}
                batBuoc
                loi={errors.denNgay}
                loiId={`${uid}-denngay-err`}
              >
                <MacDatePicker
                  id={`${uid}-denngay`}
                  value={values.denNgay}
                  onChange={(val) => {
                    const nextState = { ...values, denNgay: val };
                    setValues(nextState);
                    const msg = kiemTraTruong('denNgay', nextState);
                    setErrors((prev) => {
                      if (!msg) {
                        const next = { ...prev };
                        delete next.denNgay;
                        return next;
                      }
                      return { ...prev, denNgay: msg };
                    });
                  }}
                  onBlur={() => kiemTraKhiRoiTruong('denNgay')}
                  allowClear
                  placeholder="Chọn ngày dự kiến thu hồi"
                  ariaLabel="Ngày dự kiến thu hồi thiết bị"
                  aria-invalid={Boolean(errors.denNgay)}
                  aria-describedby={errors.denNgay ? `${uid}-denngay-err` : undefined}
                />
              </FormField>

              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[length:var(--text-caption-sm)] text-[var(--text-primary)] opacity-60">
                  Chọn nhanh:
                </span>
                {MOC_GOI_Y_NGAY.map((moc) => {
                  const targetIso = congNgayIso(values.tuNgay || layHomNayIsoLocal(), moc.soNgay);
                  const active = values.denNgay === targetIso;
                  return (
                    <button
                      key={moc.soNgay}
                      type="button"
                      onClick={() => {
                        capNhatField('denNgay', targetIso);
                      }}
                      className={cn(
                        'cursor-pointer rounded-full px-2.5 py-1 text-[length:var(--text-caption-sm)] font-medium tabular-nums transition-[background-color,color,transform] duration-[var(--duration-fast)] active:scale-[0.95] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]',
                        active
                          ? 'bg-[var(--primary-soft)] text-[var(--primary)]'
                          : 'bg-[var(--bg-subtle)] text-[var(--text-primary)] opacity-80 [@media(hover:hover)]:hover:bg-[var(--hover-neutral-active)] [@media(hover:hover)]:hover:opacity-100',
                      )}
                    >
                      {moc.nhan}
                    </button>
                  );
                })}
              </div>
            </div>
          </MacFluidDisclosure>

          <FormField
            nhan="Ghi chú bàn giao"
            phuNhan="Không bắt buộc"
            htmlFor={`${uid}-ghichu`}
          >
            <Textarea
              id={`${uid}-ghichu`}
              rows={2}
              maxLength={1500}
              value={values.ghiChu}
              onChange={(e) => capNhatField('ghiChu', e.target.value)}
              placeholder="Mục đích hỗ trợ, tình trạng thiết bị & phụ kiện đi kèm..."
              className="min-h-[64px]"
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
            disabled={dangLuu}
            onClick={onCancel}
            className="min-w-[80px] font-medium"
          >
            Hủy
          </Button>
          <Button
            type="submit"
            dangTai={dangLuu}
            disabled={khongConThietBiKhaDung}
            className="min-w-[144px]"
          >
            {phieuDangSua ? 'Lưu điều chỉnh' : 'Xác nhận bàn giao'}
          </Button>
        </FormActions>
      </div>
    </form>
  );
}

export function ThietBiCnttMuonFormDialog({
  open,
  onOpenChange,
  phieuDangSua,
  thietBiMacDinhId,
  danhSachThietBi,
  danhSachKhoaPhong,
  dangLuu,
  loiMayChu,
  onSubmit,
}: {
  open: boolean;
  onOpenChange: (nextOpen: boolean) => void;
  phieuDangSua: PhieuMuonThietBiCnttItem | null;
  thietBiMacDinhId?: string | null;
  danhSachThietBi: ThietBiPhongCnttItem[];
  danhSachKhoaPhong: KhoaPhongOption[];
  dangLuu: boolean;
  loiMayChu: string | null;
  onSubmit: (
    payload: TaoPhieuMuonFormPayload | CapNhatPhieuMuonFormPayload,
  ) => Promise<void> | void;
}) {
  const phieuHienThi = useDialogValue(phieuDangSua, open);
  const sessionKey = useDialogSessionKey(
    open,
    phieuDangSua?.id ?? thietBiMacDinhId ?? 'new-loan',
  );
  const tieuDe = phieuHienThi ? 'Điều chỉnh phiếu cho mượn' : 'Lập phiếu bàn giao mượn';
  const moTa = phieuHienThi
    ? 'Cập nhật đơn vị tiếp nhận, số lượng hoặc chế độ kỳ hạn thu hồi thiết bị.'
    : 'Ghi nhận bàn giao thiết bị Phòng CNTT cho khoa, phòng sử dụng hỗ trợ tạm thời.';

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (dangLuu) return;
        onOpenChange(nextOpen);
      }}
    >
      <DialogContent className="relative flex max-w-[var(--popup-w-form-md)] flex-col overflow-hidden p-0">
        <DialogScrollEdge viTri="top" />
        <DialogHeader className="pointer-events-none absolute inset-x-0 top-0 z-20 mb-0 px-4 pb-2 pt-3.5 pr-12 sm:px-4 sm:pt-3.5 sm:pr-12">
          <DialogTitle>{tieuDe}</DialogTitle>
          <DialogDescription className="sr-only">{moTa}</DialogDescription>
        </DialogHeader>

        <ThietBiCnttMuonFormBody
          key={sessionKey}
          phieuDangSua={phieuHienThi}
          thietBiMacDinhId={thietBiMacDinhId}
          danhSachThietBi={danhSachThietBi}
          danhSachKhoaPhong={danhSachKhoaPhong}
          dangLuu={dangLuu}
          loiMayChu={loiMayChu}
          onCancel={() => onOpenChange(false)}
          onSubmit={onSubmit}
        />
      </DialogContent>
    </Dialog>
  );
}

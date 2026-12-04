'use client';

import {
  NHAN_NHOM_THIET_BI_CNTT,
  NHAN_TAN_SUAT_SU_DUNG,
  NHOM_THIET_BI_CNTT,
  TAN_SUAT_SU_DUNG,
  type NhomThietBiCntt,
  type TanSuatSuDung,
  type ThietBiPhongCnttItem,
} from '@qltsbv/types';
import { useId, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { MacSelect } from '@/components/ui/mac-select';
import { cn } from '@/lib/utils';

export interface ThietBiCnttFormPayload {
  thuTu?: number;
  tenThietBi: string;
  nhomThietBi: NhomThietBiCntt;
  model: string | null;
  serialNumber: string | null;
  hangSanXuat: string | null;
  xuatXu: string | null;
  namSanXuat: number | null;
  soLuongBanGiao: number;
  soLuongThucTe: number | null;
  soLuongHong: number;
  tanSuatSuDung: TanSuatSuDung | null;
  nguoiPhuTrach: string | null;
  ghiChu: string | null;
}

interface FormValues {
  thuTu: string;
  tenThietBi: string;
  nhomThietBi: NhomThietBiCntt;
  model: string;
  serialNumber: string;
  hangSanXuat: string;
  xuatXu: string;
  namSanXuat: string;
  soLuongBanGiao: string;
  soLuongThucTe: string;
  soLuongHong: string;
  tanSuatSuDung: string;
  nguoiPhuTrach: string;
  ghiChu: string;
}

type FieldErrorKey =
  | 'tenThietBi'
  | 'thuTu'
  | 'namSanXuat'
  | 'soLuongBanGiao'
  | 'soLuongThucTe'
  | 'soLuongHong';

const NHOM_OPTIONS = Object.values(NHOM_THIET_BI_CNTT).map((val) => ({
  value: val,
  label: NHAN_NHOM_THIET_BI_CNTT[val],
}));

const TAN_SUAT_OPTIONS = [
  { value: '', label: 'Chưa cập nhật' },
  ...Object.values(TAN_SUAT_SU_DUNG).map((val) => ({
    value: val,
    label: NHAN_TAN_SUAT_SU_DUNG[val],
  })),
];

function taoGiaTriKhoiTao(item: ThietBiPhongCnttItem | null): FormValues {
  if (!item) {
    return {
      thuTu: '',
      tenThietBi: '',
      nhomThietBi: NHOM_THIET_BI_CNTT.HA_TANG_CNTT,
      model: '',
      serialNumber: '',
      hangSanXuat: '',
      xuatXu: '',
      namSanXuat: '',
      soLuongBanGiao: '1',
      soLuongThucTe: '1',
      soLuongHong: '0',
      tanSuatSuDung: TAN_SUAT_SU_DUNG.THUONG_XUYEN,
      nguoiPhuTrach: '',
      ghiChu: '',
    };
  }

  return {
    thuTu: String(item.thuTu),
    tenThietBi: item.tenThietBi,
    nhomThietBi: item.nhomThietBi,
    model: item.model ?? '',
    serialNumber: item.serialNumber ?? '',
    hangSanXuat: item.hangSanXuat ?? '',
    xuatXu: item.xuatXu ?? '',
    namSanXuat: item.namSanXuat !== null ? String(item.namSanXuat) : '',
    soLuongBanGiao: String(item.soLuongBanGiao),
    soLuongThucTe: item.soLuongThucTe !== null ? String(item.soLuongThucTe) : '',
    soLuongHong: String(item.soLuongHong),
    tanSuatSuDung: item.tanSuatSuDung ?? '',
    nguoiPhuTrach: item.nguoiPhuTrach ?? '',
    ghiChu: item.ghiChu ?? '',
  };
}

function kiemTraTruong(key: FieldErrorKey, values: FormValues): string | undefined {
  if (key === 'tenThietBi') {
    const trimmed = values.tenThietBi.trim();
    if (!trimmed) return 'Vui lòng nhập tên thiết bị.';
    if (trimmed.length < 2) return 'Tên thiết bị tối thiểu 2 ký tự.';
    if (trimmed.length > 1000) return 'Tên thiết bị tối đa 1.000 ký tự.';
    return undefined;
  }

  if (key === 'thuTu') {
    const raw = values.thuTu.trim();
    if (!raw) return undefined;
    const n = Number(raw);
    if (!Number.isInteger(n) || n < 1 || n > 9999) {
      return 'STT phải là số nguyên từ 1 đến 9999.';
    }
    return undefined;
  }

  if (key === 'namSanXuat') {
    const raw = values.namSanXuat.trim();
    if (!raw) return undefined;
    const n = Number(raw);
    if (!Number.isInteger(n) || n < 1990 || n > 2100) {
      return 'Năm sản xuất phải từ 1990 đến 2100.';
    }
    return undefined;
  }

  if (key === 'soLuongBanGiao') {
    const raw = values.soLuongBanGiao.trim();
    if (!raw) return 'Vui lòng nhập số lượng bàn giao.';
    const n = Number(raw);
    if (!Number.isInteger(n) || n < 0 || n > 100000) {
      return 'Số lượng bàn giao phải là số nguyên không âm.';
    }
    return undefined;
  }

  if (key === 'soLuongThucTe') {
    const raw = values.soLuongThucTe.trim();
    if (!raw) return undefined;
    const n = Number(raw);
    if (!Number.isInteger(n) || n < 0 || n > 100000) {
      return 'Số lượng thực tế phải là số nguyên không âm.';
    }
    return undefined;
  }

  if (key === 'soLuongHong') {
    const raw = values.soLuongHong.trim();
    if (!raw) return 'Vui lòng nhập số lượng hỏng (nhập 0 nếu không hỏng).';
    const n = Number(raw);
    if (!Number.isInteger(n) || n < 0 || n > 100000) {
      return 'Số lượng hỏng phải là số nguyên không âm.';
    }
    return undefined;
  }

  return undefined;
}

const ALL_VALIDATED_KEYS: FieldErrorKey[] = [
  'tenThietBi',
  'thuTu',
  'namSanXuat',
  'soLuongBanGiao',
  'soLuongThucTe',
  'soLuongHong',
];

const TEXTAREA_CLASS =
  'flex w-full rounded-[var(--radius-6)] bg-[var(--bg-control)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] shadow-[var(--shadow-control)] placeholder:text-[var(--text-muted)] transition-[box-shadow,background-color] duration-200 ease-[var(--ease-apple)] hover:bg-[var(--bg-control-hover)] focus-visible:bg-[var(--bg-control-focus)] focus-visible:outline-2 focus-visible:outline-transparent focus-visible:shadow-[inset_0_0_0_2px_var(--ring-focus)] disabled:cursor-not-allowed disabled:opacity-50 aria-[invalid=true]:shadow-[inset_0_0_0_2px_var(--error)]';

function ThietBiCnttFormBody({
  itemDangSua,
  dangLuu,
  loiMayChu,
  onCancel,
  onSubmit,
}: {
  itemDangSua: ThietBiPhongCnttItem | null;
  dangLuu: boolean;
  loiMayChu: string | null;
  onCancel: () => void;
  onSubmit: (payload: ThietBiCnttFormPayload) => Promise<void> | void;
}) {
  const uid = useId();
  const [values, setValues] = useState<FormValues>(() => taoGiaTriKhoiTao(itemDangSua));
  const [errors, setErrors] = useState<Partial<Record<FieldErrorKey, string>>>({});
  const fieldRefs = useRef<Partial<Record<FieldErrorKey, HTMLElement | null>>>({});

  function capNhatField<K extends keyof FormValues>(key: K, value: FormValues[K]) {
    setValues((prev) => ({ ...prev, [key]: value }));
    if (key in errors) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key as FieldErrorKey];
        return next;
      });
    }
  }

  function kiemTraKhiRoiTruong(key: FieldErrorKey) {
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

    const thuTuTrim = values.thuTu.trim();
    const namTrim = values.namSanXuat.trim();
    const thucTeTrim = values.soLuongThucTe.trim();

    const payload: ThietBiCnttFormPayload = {
      ...(thuTuTrim ? { thuTu: Number(thuTuTrim) } : {}),
      tenThietBi: values.tenThietBi.trim(),
      nhomThietBi: values.nhomThietBi,
      model: values.model.trim() || null,
      serialNumber: values.serialNumber.trim() || null,
      hangSanXuat: values.hangSanXuat.trim() || null,
      xuatXu: values.xuatXu.trim() || null,
      namSanXuat: namTrim ? Number(namTrim) : null,
      soLuongBanGiao: Number(values.soLuongBanGiao.trim()),
      soLuongThucTe: thucTeTrim ? Number(thucTeTrim) : null,
      soLuongHong: Number(values.soLuongHong.trim()),
      tanSuatSuDung: (values.tanSuatSuDung || null) as TanSuatSuDung | null,
      nguoiPhuTrach: values.nguoiPhuTrach.trim() || null,
      ghiChu: values.ghiChu.trim() || null,
    };

    await onSubmit(payload);
  }

  return (
    <>
      {loiMayChu ? (
        <div
          role="alert"
          className="mb-4 rounded-[var(--radius-8)] bg-[var(--error-soft)] px-3.5 py-2.5 text-xs font-medium text-[var(--error)]"
        >
          {loiMayChu}
        </div>
      ) : null}

      <form onSubmit={xuLyGuiForm} noValidate className="space-y-4">
        {/* Phần 1: Phòng QTTB - VTYT bàn giao */}
        <section className="rounded-[var(--radius-8)] bg-[var(--bg-subtle)] p-4 space-y-3.5 [--bg-control:var(--bg-surface)] [--bg-control-hover:var(--bg-surface-hover)] [--bg-control-focus:var(--bg-surface)]">
          <h3 className="text-xs font-semibold text-[var(--text-secondary)]">
            Thông tin bàn giao (QTTB – VTYT)
          </h3>

          <div className="space-y-1.5">
            <label
              htmlFor={`${uid}-ten`}
              className="block text-xs font-medium text-[var(--text-primary)]"
            >
              Tên thiết bị <span className="text-[var(--error)]">*</span>
            </label>
            <textarea
              id={`${uid}-ten`}
              ref={(el) => {
                fieldRefs.current.tenThietBi = el;
              }}
              rows={2}
              value={values.tenThietBi}
              onChange={(e) => capNhatField('tenThietBi', e.target.value)}
              onBlur={() => kiemTraKhiRoiTruong('tenThietBi')}
              aria-invalid={Boolean(errors.tenThietBi)}
              aria-describedby={errors.tenThietBi ? `${uid}-ten-err` : undefined}
              placeholder="Ví dụ: Máy in màu HP 8210, Bộ dụng cụ sửa chữa..."
              className={cn(TEXTAREA_CLASS, 'min-h-[68px] resize-y')}
            />
            {errors.tenThietBi ? (
              <p id={`${uid}-ten-err`} className="text-xs text-[var(--error)]">
                {errors.tenThietBi}
              </p>
            ) : null}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="space-y-1.5 sm:col-span-2">
              <span className="block text-xs font-medium text-[var(--text-primary)]">
                Nhóm thiết bị
              </span>
              <MacSelect
                value={values.nhomThietBi}
                onChange={(val) => capNhatField('nhomThietBi', val as NhomThietBiCntt)}
                options={NHOM_OPTIONS}
                ariaLabel="Nhóm thiết bị"
                className="w-full"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor={`${uid}-stt`}
                className="block text-xs font-medium text-[var(--text-primary)]"
              >
                Số thứ tự (STT)
              </label>
              <Input
                id={`${uid}-stt`}
                ref={(el) => {
                  fieldRefs.current.thuTu = el;
                }}
                type="number"
                inputMode="numeric"
                min={1}
                max={9999}
                value={values.thuTu}
                onChange={(e) => capNhatField('thuTu', e.target.value)}
                onBlur={() => kiemTraKhiRoiTruong('thuTu')}
                aria-invalid={Boolean(errors.thuTu)}
                aria-describedby={errors.thuTu ? `${uid}-stt-err` : undefined}
                placeholder="Tự động"
                className="tabular-nums"
              />
              {errors.thuTu ? (
                <p id={`${uid}-stt-err`} className="text-xs text-[var(--error)]">
                  {errors.thuTu}
                </p>
              ) : null}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor={`${uid}-model`}
                className="block text-xs font-medium text-[var(--text-primary)]"
              >
                Chủng loại (Model)
              </label>
              <Input
                id={`${uid}-model`}
                value={values.model}
                onChange={(e) => capNhatField('model', e.target.value)}
                placeholder="Ví dụ: PowerEdge R760xs, ZK9500"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor={`${uid}-serial`}
                className="block text-xs font-medium text-[var(--text-primary)]"
              >
                Số Serial
              </label>
              <Input
                id={`${uid}-serial`}
                value={values.serialNumber}
                onChange={(e) => capNhatField('serialNumber', e.target.value)}
                placeholder="Nhập số Serial (nếu có)"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="space-y-1.5">
              <label
                htmlFor={`${uid}-hang`}
                className="block text-xs font-medium text-[var(--text-primary)]"
              >
                Hãng sản xuất
              </label>
              <Input
                id={`${uid}-hang`}
                value={values.hangSanXuat}
                onChange={(e) => capNhatField('hangSanXuat', e.target.value)}
                placeholder="Dell, Canon, HP..."
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor={`${uid}-xuatxu`}
                className="block text-xs font-medium text-[var(--text-primary)]"
              >
                Xuất xứ
              </label>
              <Input
                id={`${uid}-xuatxu`}
                value={values.xuatXu}
                onChange={(e) => capNhatField('xuatXu', e.target.value)}
                placeholder="Việt Nam, Trung Quốc..."
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor={`${uid}-namsx`}
                className="block text-xs font-medium text-[var(--text-primary)]"
              >
                Năm sản xuất
              </label>
              <Input
                id={`${uid}-namsx`}
                ref={(el) => {
                  fieldRefs.current.namSanXuat = el;
                }}
                type="number"
                inputMode="numeric"
                min={1990}
                max={2100}
                value={values.namSanXuat}
                onChange={(e) => capNhatField('namSanXuat', e.target.value)}
                onBlur={() => kiemTraKhiRoiTruong('namSanXuat')}
                aria-invalid={Boolean(errors.namSanXuat)}
                aria-describedby={errors.namSanXuat ? `${uid}-namsx-err` : undefined}
                placeholder="2024"
                className="tabular-nums"
              />
              {errors.namSanXuat ? (
                <p id={`${uid}-namsx-err`} className="text-xs text-[var(--error)]">
                  {errors.namSanXuat}
                </p>
              ) : null}
            </div>
          </div>
        </section>

        {/* Phần 2: Đơn vị sử dụng (Phòng CNTT) kiểm kê & theo dõi */}
        <section className="rounded-[var(--radius-8)] bg-[var(--bg-subtle)] p-4 space-y-3.5 [--bg-control:var(--bg-surface)] [--bg-control-hover:var(--bg-surface-hover)] [--bg-control-focus:var(--bg-surface)]">
          <h3 className="text-xs font-semibold text-[var(--text-secondary)]">
            Kiểm kê &amp; sử dụng (Phòng CNTT)
          </h3>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="space-y-1.5">
              <label
                htmlFor={`${uid}-slbg`}
                className="block text-xs font-medium text-[var(--text-primary)]"
              >
                SL bàn giao <span className="text-[var(--error)]">*</span>
              </label>
              <Input
                id={`${uid}-slbg`}
                ref={(el) => {
                  fieldRefs.current.soLuongBanGiao = el;
                }}
                type="number"
                inputMode="numeric"
                min={0}
                value={values.soLuongBanGiao}
                onChange={(e) => capNhatField('soLuongBanGiao', e.target.value)}
                onBlur={() => kiemTraKhiRoiTruong('soLuongBanGiao')}
                aria-invalid={Boolean(errors.soLuongBanGiao)}
                aria-describedby={errors.soLuongBanGiao ? `${uid}-slbg-err` : undefined}
                className="tabular-nums"
              />
              {errors.soLuongBanGiao ? (
                <p id={`${uid}-slbg-err`} className="text-xs text-[var(--error)]">
                  {errors.soLuongBanGiao}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor={`${uid}-sltt`}
                className="block text-xs font-medium text-[var(--text-primary)]"
              >
                SL thực tế
              </label>
              <Input
                id={`${uid}-sltt`}
                ref={(el) => {
                  fieldRefs.current.soLuongThucTe = el;
                }}
                type="number"
                inputMode="numeric"
                min={0}
                value={values.soLuongThucTe}
                onChange={(e) => capNhatField('soLuongThucTe', e.target.value)}
                onBlur={() => kiemTraKhiRoiTruong('soLuongThucTe')}
                aria-invalid={Boolean(errors.soLuongThucTe)}
                aria-describedby={errors.soLuongThucTe ? `${uid}-sltt-err` : undefined}
                placeholder="Chưa kiểm kê"
                className="tabular-nums"
              />
              {errors.soLuongThucTe ? (
                <p id={`${uid}-sltt-err`} className="text-xs text-[var(--error)]">
                  {errors.soLuongThucTe}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor={`${uid}-slhong`}
                className="block text-xs font-medium text-[var(--text-primary)]"
              >
                SL hỏng <span className="text-[var(--error)]">*</span>
              </label>
              <Input
                id={`${uid}-slhong`}
                ref={(el) => {
                  fieldRefs.current.soLuongHong = el;
                }}
                type="number"
                inputMode="numeric"
                min={0}
                value={values.soLuongHong}
                onChange={(e) => capNhatField('soLuongHong', e.target.value)}
                onBlur={() => kiemTraKhiRoiTruong('soLuongHong')}
                aria-invalid={Boolean(errors.soLuongHong)}
                aria-describedby={errors.soLuongHong ? `${uid}-slhong-err` : undefined}
                className="tabular-nums"
              />
              {errors.soLuongHong ? (
                <p id={`${uid}-slhong-err`} className="text-xs text-[var(--error)]">
                  {errors.soLuongHong}
                </p>
              ) : null}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <span className="block text-xs font-medium text-[var(--text-primary)]">
                Tần suất sử dụng
              </span>
              <MacSelect
                value={values.tanSuatSuDung}
                onChange={(val) => capNhatField('tanSuatSuDung', val)}
                options={TAN_SUAT_OPTIONS}
                ariaLabel="Tần suất sử dụng"
                className="w-full"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor={`${uid}-phutrach`}
                className="block text-xs font-medium text-[var(--text-primary)]"
              >
                Người phụ trách quản lý
              </label>
              <Input
                id={`${uid}-phutrach`}
                value={values.nguoiPhuTrach}
                onChange={(e) => capNhatField('nguoiPhuTrach', e.target.value)}
                placeholder="Nhập họ tên người phụ trách"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor={`${uid}-ghichu`}
              className="block text-xs font-medium text-[var(--text-primary)]"
            >
              Ghi chú tình trạng / vị trí
            </label>
            <textarea
              id={`${uid}-ghichu`}
              rows={2}
              value={values.ghiChu}
              onChange={(e) => capNhatField('ghiChu', e.target.value)}
              placeholder="Ví dụ: Đã làm biên bản sự việc, 1 máy đặt tại Kiosk bốc số..."
              className={cn(TEXTAREA_CLASS, 'min-h-[64px] resize-y')}
            />
          </div>
        </section>

        <div className="flex flex-wrap justify-end gap-2 pt-1">
          <Button type="button" variant="outline" disabled={dangLuu} onClick={onCancel}>
            Hủy
          </Button>
          <Button type="submit" dangTai={dangLuu}>
            {itemDangSua ? 'Lưu thay đổi' : 'Thêm thiết bị'}
          </Button>
        </div>
      </form>
    </>
  );
}

export function ThietBiCnttFormDialog({
  open,
  onOpenChange,
  itemDangSua,
  dangLuu,
  loiMayChu,
  onSubmit,
}: {
  open: boolean;
  onOpenChange: (nextOpen: boolean) => void;
  itemDangSua: ThietBiPhongCnttItem | null;
  dangLuu: boolean;
  loiMayChu: string | null;
  onSubmit: (payload: ThietBiCnttFormPayload) => Promise<void> | void;
}) {
  const tieuDe = itemDangSua ? 'Cập nhật thiết bị' : 'Thêm thiết bị';
  const moTa = itemDangSua
    ? 'Cập nhật thông tin bàn giao và kiểm kê thiết bị Phòng CNTT.'
    : 'Thêm thiết bị mới vào danh mục Phòng CNTT.';

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (dangLuu) return;
        onOpenChange(nextOpen);
      }}
    >
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{tieuDe}</DialogTitle>
          <DialogDescription className="sr-only">{moTa}</DialogDescription>
        </DialogHeader>

        {open ? (
          <ThietBiCnttFormBody
            key={itemDangSua?.id ?? 'new'}
            itemDangSua={itemDangSua}
            dangLuu={dangLuu}
            loiMayChu={loiMayChu}
            onCancel={() => onOpenChange(false)}
            onSubmit={onSubmit}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

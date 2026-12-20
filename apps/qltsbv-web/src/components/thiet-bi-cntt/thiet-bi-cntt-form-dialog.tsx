'use client';

import {
  NHAN_NHOM_THIET_BI_CNTT,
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
import { MacSelect } from '@/components/ui/mac-select';
import { NHAN_TAN_SUAT_SU_DUNG_HIEN_THI } from '@/lib/thuat-ngu';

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
    label: NHAN_TAN_SUAT_SU_DUNG_HIEN_THI[val],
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
      return 'Số thứ tự phải là số nguyên từ 1 đến 9.999.';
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
      return 'Số lượng bàn giao phải là số nguyên từ 0 đến 100.000.';
    }
    return undefined;
  }

  if (key === 'soLuongThucTe') {
    const raw = values.soLuongThucTe.trim();
    if (!raw) return undefined;
    const n = Number(raw);
    if (!Number.isInteger(n) || n < 0 || n > 100000) {
      return 'Số lượng thực tế phải là số nguyên từ 0 đến 100.000.';
    }
    return undefined;
  }

  if (key === 'soLuongHong') {
    const raw = values.soLuongHong.trim();
    if (!raw) return 'Vui lòng nhập số lượng hỏng (nhập 0 nếu không có thiết bị hỏng).';
    const n = Number(raw);
    if (!Number.isInteger(n) || n < 0 || n > 100000) {
      return 'Số lượng hỏng phải là số nguyên từ 0 đến 100.000.';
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
  const [daGuiLanDau, setDaGuiLanDau] = useState(false);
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
    if (!values[key].trim() && !daGuiLanDau) {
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
    <form
      onSubmit={xuLyGuiForm}
      noValidate
      className="relative flex min-h-0 flex-1 flex-col overflow-hidden"
    >
      <div className="mac-scroll-clean min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-3.5 pb-[72px] pt-[48px] [scroll-padding-bottom:80px] [scroll-padding-top:56px] sm:px-4">
        <AnimatedErrorBanner loi={loiMayChu} />

        {/* Phần 1: Phòng QTTB - VTYT bàn giao */}
        <FormSection tieuDe="Thông tin bàn giao (Phòng QTTB – VTYT)">
          <FormField
            nhan="Tên thiết bị"
            htmlFor={`${uid}-ten`}
            batBuoc
            loi={errors.tenThietBi}
            loiId={`${uid}-ten-err`}
          >
            <Textarea
              id={`${uid}-ten`}
              ref={(el) => {
                fieldRefs.current.tenThietBi = el;
              }}
              rows={2}
              maxLength={1000}
              value={values.tenThietBi}
              onChange={(e) => capNhatField('tenThietBi', e.target.value)}
              onBlur={() => kiemTraKhiRoiTruong('tenThietBi')}
              aria-invalid={Boolean(errors.tenThietBi)}
              aria-describedby={errors.tenThietBi ? `${uid}-ten-err` : undefined}
              placeholder="Tên đầy đủ thiết bị, dụng cụ"
              className="min-h-[68px]"
            />
          </FormField>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <FormField nhan="Nhóm thiết bị" className="sm:col-span-2">
              <MacSelect
                value={values.nhomThietBi}
                onChange={(val) => capNhatField('nhomThietBi', val as NhomThietBiCntt)}
                options={NHOM_OPTIONS}
                ariaLabel="Nhóm thiết bị"
                className="w-full"
              />
            </FormField>

            <FormField
              nhan="Số thứ tự (STT)"
              htmlFor={`${uid}-stt`}
              loi={errors.thuTu}
              loiId={`${uid}-stt-err`}
            >
              <Input
                id={`${uid}-stt`}
                ref={(el) => {
                  fieldRefs.current.thuTu = el;
                }}
                kieuNhap="so-nguyen-duong"
                maxLength={4}
                value={values.thuTu}
                onChange={(e) => capNhatField('thuTu', e.target.value)}
                onBlur={() => kiemTraKhiRoiTruong('thuTu')}
                aria-invalid={Boolean(errors.thuTu)}
                aria-describedby={errors.thuTu ? `${uid}-stt-err` : undefined}
                placeholder="Để trống để tự đánh số"
                className="tabular-nums"
              />
            </FormField>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <FormField nhan="Dòng máy (Model)" htmlFor={`${uid}-model`}>
              <Input
                id={`${uid}-model`}
                maxLength={160}
                value={values.model}
                onChange={(e) => capNhatField('model', e.target.value)}
                placeholder="Ví dụ: Cisco Catalyst 2960"
              />
            </FormField>

            <FormField nhan="Số sê-ri" htmlFor={`${uid}-serial`}>
              <Input
                id={`${uid}-serial`}
                kieuNhap="ma-dinh-danh"
                maxLength={120}
                value={values.serialNumber}
                onChange={(e) => capNhatField('serialNumber', e.target.value)}
                placeholder="Số sê-ri trên tem"
              />
            </FormField>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <FormField nhan="Hãng sản xuất" htmlFor={`${uid}-hang`}>
              <Input
                id={`${uid}-hang`}
                maxLength={120}
                value={values.hangSanXuat}
                onChange={(e) => capNhatField('hangSanXuat', e.target.value)}
                placeholder="Ví dụ: Dell, HP, Cisco..."
              />
            </FormField>

            <FormField nhan="Xuất xứ" htmlFor={`${uid}-xuatxu`}>
              <Input
                id={`${uid}-xuatxu`}
                maxLength={120}
                value={values.xuatXu}
                onChange={(e) => capNhatField('xuatXu', e.target.value)}
                placeholder="Ví dụ: Việt Nam, Nhật Bản..."
              />
            </FormField>

            <FormField
              nhan="Năm sản xuất"
              htmlFor={`${uid}-namsx`}
              loi={errors.namSanXuat}
              loiId={`${uid}-namsx-err`}
            >
              <Input
                id={`${uid}-namsx`}
                ref={(el) => {
                  fieldRefs.current.namSanXuat = el;
                }}
                kieuNhap="so-nguyen-duong"
                maxLength={4}
                value={values.namSanXuat}
                onChange={(e) => capNhatField('namSanXuat', e.target.value)}
                onBlur={() => kiemTraKhiRoiTruong('namSanXuat')}
                aria-invalid={Boolean(errors.namSanXuat)}
                aria-describedby={errors.namSanXuat ? `${uid}-namsx-err` : undefined}
                placeholder="Ví dụ: 2024"
                className="tabular-nums"
              />
            </FormField>
          </div>
        </FormSection>

        {/* Phần 2: Đơn vị sử dụng (Phòng CNTT) kiểm kê & theo dõi */}
        <FormSection tieuDe="Kiểm kê & sử dụng (Phòng CNTT)">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <FormField
              nhan="Số lượng bàn giao"
              htmlFor={`${uid}-slbg`}
              batBuoc
              loi={errors.soLuongBanGiao}
              loiId={`${uid}-slbg-err`}
            >
              <Input
                id={`${uid}-slbg`}
                ref={(el) => {
                  fieldRefs.current.soLuongBanGiao = el;
                }}
                kieuNhap="so-nguyen"
                maxLength={6}
                value={values.soLuongBanGiao}
                onChange={(e) => capNhatField('soLuongBanGiao', e.target.value)}
                onBlur={() => kiemTraKhiRoiTruong('soLuongBanGiao')}
                aria-invalid={Boolean(errors.soLuongBanGiao)}
                aria-describedby={errors.soLuongBanGiao ? `${uid}-slbg-err` : undefined}
                placeholder="Nhập số lượng"
                className="tabular-nums"
              />
            </FormField>

            <FormField
              nhan="Số lượng thực tế"
              htmlFor={`${uid}-sltt`}
              loi={errors.soLuongThucTe}
              loiId={`${uid}-sltt-err`}
            >
              <Input
                id={`${uid}-sltt`}
                ref={(el) => {
                  fieldRefs.current.soLuongThucTe = el;
                }}
                kieuNhap="so-nguyen"
                maxLength={6}
                value={values.soLuongThucTe}
                onChange={(e) => capNhatField('soLuongThucTe', e.target.value)}
                onBlur={() => kiemTraKhiRoiTruong('soLuongThucTe')}
                aria-invalid={Boolean(errors.soLuongThucTe)}
                aria-describedby={errors.soLuongThucTe ? `${uid}-sltt-err` : undefined}
                placeholder="Để trống nếu chưa kiểm kê"
                className="tabular-nums"
              />
            </FormField>

            <FormField
              nhan="Số lượng hỏng"
              htmlFor={`${uid}-slhong`}
              batBuoc
              loi={errors.soLuongHong}
              loiId={`${uid}-slhong-err`}
            >
              <Input
                id={`${uid}-slhong`}
                ref={(el) => {
                  fieldRefs.current.soLuongHong = el;
                }}
                kieuNhap="so-nguyen"
                maxLength={6}
                value={values.soLuongHong}
                onChange={(e) => capNhatField('soLuongHong', e.target.value)}
                onBlur={() => kiemTraKhiRoiTruong('soLuongHong')}
                aria-invalid={Boolean(errors.soLuongHong)}
                aria-describedby={errors.soLuongHong ? `${uid}-slhong-err` : undefined}
                placeholder="Nhập số lượng"
                className="tabular-nums"
              />
            </FormField>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <FormField nhan="Tần suất sử dụng">
              <MacSelect
                value={values.tanSuatSuDung}
                onChange={(val) => capNhatField('tanSuatSuDung', val)}
                options={TAN_SUAT_OPTIONS}
                ariaLabel="Tần suất sử dụng"
                className="w-full"
              />
            </FormField>

            <FormField nhan="Người phụ trách quản lý" htmlFor={`${uid}-phutrach`}>
              <Input
                id={`${uid}-phutrach`}
                maxLength={160}
                value={values.nguoiPhuTrach}
                onChange={(e) => capNhatField('nguoiPhuTrach', e.target.value)}
                placeholder="Họ và tên"
              />
            </FormField>
          </div>

          <FormField nhan="Ghi chú tình trạng / vị trí" htmlFor={`${uid}-ghichu`}>
            <Textarea
              id={`${uid}-ghichu`}
              rows={2}
              maxLength={1500}
              value={values.ghiChu}
              onChange={(e) => capNhatField('ghiChu', e.target.value)}
              placeholder="Tình trạng, biên bản, nơi đặt..."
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
            variant="outline"
            disabled={dangLuu}
            onClick={onCancel}
            className="min-w-[80px] font-semibold"
          >
            Hủy
          </Button>
          <Button
            type="submit"
            dangTai={dangLuu}
            className="min-w-[116px] font-semibold"
          >
            {itemDangSua ? 'Lưu thay đổi' : 'Thêm thiết bị'}
          </Button>
        </FormActions>
      </div>
    </form>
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
  const itemHienThi = useDialogValue(itemDangSua, open);
  const sessionKey = useDialogSessionKey(open, itemDangSua?.id ?? 'new');
  const tieuDe = itemHienThi ? 'Chỉnh sửa thiết bị' : 'Thêm thiết bị';
  const moTa = itemHienThi
    ? 'Cập nhật thông tin bàn giao và kiểm kê thiết bị CNTT.'
    : 'Thêm thiết bị mới vào danh mục thiết bị CNTT.';

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (dangLuu) return;
        onOpenChange(nextOpen);
      }}
    >
      <DialogContent className="relative flex max-w-[600px] flex-col overflow-hidden p-0">
        <DialogScrollEdge viTri="top" />
        <DialogHeader className="pointer-events-none absolute inset-x-0 top-0 z-20 mb-0 px-4 pb-2 pt-3.5 pr-12 sm:px-4 sm:pt-3.5 sm:pr-12">
          <DialogTitle>{tieuDe}</DialogTitle>
          <DialogDescription className="sr-only">{moTa}</DialogDescription>
        </DialogHeader>

        <ThietBiCnttFormBody
          key={sessionKey}
          itemDangSua={itemHienThi}
          dangLuu={dangLuu}
          loiMayChu={loiMayChu}
          onCancel={() => onOpenChange(false)}
          onSubmit={onSubmit}
        />
      </DialogContent>
    </Dialog>
  );
}

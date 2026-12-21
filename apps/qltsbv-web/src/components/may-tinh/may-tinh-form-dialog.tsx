'use client';

import {
  LOAI_O_CUNG,
  NHAN_MUC_DO_QUAN_TRONG,
  NHAN_TRANG_THAI_TAI_SAN,
  TRANG_THAI_TAI_SAN,
  type KhoaPhongNode,
  type MayTinhChiTiet,
  type TrangThaiTaiSan,
} from '@qltsbv/types';
import { memo, useCallback, useEffect, useId, useRef, useState } from 'react';
import { toast } from 'sonner';
import { Plus, Trash2 } from '@/components/icons/qltsbv-icons';
import { ConfirmDestructiveDialog } from '@/components/ui/alert-dialog';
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
} from '@/components/ui/form-section';
import { Input } from '@/components/ui/input';
import { MacSelect } from '@/components/ui/mac-select';
import { ApiClientError, goiApi } from '@/lib/api-client';
import { boGhiChuNgoac } from '@/lib/format';
import { NHAN_LOAI_MAY_TINH_HIEN_THI } from '@/lib/thuat-ngu';
import { cn } from '@/lib/utils';

interface OCungFormRow {
  tenOCung: string;
  loaiOCung: string;
  dungLuongGb: number;
}

export interface ViTriLuaChon {
  id: string;
  tenViTri: string;
  phongLamViec: {
    id: string;
    tenPhong: string;
    khoaPhong: { id: string; tenKhoaPhong?: string };
  };
}

interface CardMangFormRow {
  tenAdapter: string;
  diaChiIp: string;
  diaChiMac: string;
  vlan: string;
  laCardChinh: boolean;
}

const TRANG_THAI_NGHIEM_TRONG = new Set<string>([
  TRANG_THAI_TAI_SAN.HU_HONG,
  TRANG_THAI_TAI_SAN.CHO_THANH_LY,
  TRANG_THAI_TAI_SAN.DA_THANH_LY,
  TRANG_THAI_TAI_SAN.DA_THU_HOI,
]);

function MayTinhFormBody({
  khoaPhongList,
  viTriList,
  macDinhKhoaPhongId,
  macDinhViTriId,
  mayTinhSua,
  onKhoaDongChange,
  onClose,
  onSaved,
}: {
  khoaPhongList: KhoaPhongNode[];
  viTriList?: ViTriLuaChon[];
  macDinhKhoaPhongId?: string;
  macDinhViTriId?: string;
  mayTinhSua?: MayTinhChiTiet | null;
  onKhoaDongChange: (locked: boolean) => void;
  onClose: () => void;
  onSaved: () => void;
}) {
  const uid = useId();
  const [dangLuu, setDangLuu] = useState(false);
  const [moXacNhanThayDoi, setMoXacNhanThayDoi] = useState(false);
  const [xungDotLoi, setXungDotLoi] = useState<string | null>(null);
  const dangLuuRef = useRef(false);

  const [maTaiSan, setMaTaiSan] = useState(mayTinhSua?.maTaiSan ?? '');
  const [maMayTinh, setMaMayTinh] = useState(mayTinhSua?.maMayTinh ?? '');
  const [tenMay, setTenMay] = useState(mayTinhSua?.tenMay ?? '');
  const [hostname, setHostname] = useState(mayTinhSua?.hostname ?? '');
  const [serialNumber, setSerialNumber] = useState(mayTinhSua?.serialNumber ?? '');
  const [loaiMay, setLoaiMay] = useState<string>(mayTinhSua?.loaiMay ?? 'MAY_BAN');
  const [hangSanXuat, setHangSanXuat] = useState(mayTinhSua?.hangSanXuat ?? 'Dell');
  const [model, setModel] = useState(mayTinhSua?.model ?? '');
  const [khoaPhongId, setKhoaPhongId] = useState(
    mayTinhSua?.khoaPhongId ?? macDinhKhoaPhongId ?? khoaPhongList[0]?.id ?? '',
  );
  const [viTriId, setViTriId] = useState(
    mayTinhSua?.viTriId ?? macDinhViTriId ?? '',
  );
  const [nguoiSuDung, setNguoiSuDung] = useState(mayTinhSua?.nguoiSuDung ?? '');
  const [trangThai, setTrangThai] = useState<string>(mayTinhSua?.trangThai ?? 'DANG_SU_DUNG');
  const [mucDoQuanTrong, setMucDoQuanTrong] = useState<string>(
    mayTinhSua?.mucDoQuanTrong ?? 'TRUNG_BINH',
  );
  const [cpu, setCpu] = useState(mayTinhSua?.cauHinh?.cpu ?? 'Intel Core i3-10105 @ 3.70GHz');
  const [mainboard, setMainboard] = useState(
    mayTinhSua?.cauHinh?.mainboard ?? mayTinhSua?.mainboard ?? 'ASUS PRIME B760M-A',
  );
  const [gpu, setGpu] = useState(mayTinhSua?.cauHinh?.gpu ?? 'Intel UHD Graphics 630');
  const [ramGb, setRamGb] = useState(
    mayTinhSua?.cauHinh?.ramGb ? String(mayTinhSua.cauHinh.ramGb) : '8',
  );
  const [heDieuHanh, setHeDieuHanh] = useState(
    mayTinhSua?.cauHinh?.heDieuHanh ?? 'Windows 11 Home',
  );
  const [lyDoThayDoi, setLyDoThayDoi] = useState('');
  const [oCung, setOCung] = useState<OCungFormRow[]>(
    mayTinhSua && mayTinhSua.oCung.length > 0
      ? mayTinhSua.oCung.map((o) => ({
          tenOCung: o.tenOCung,
          loaiOCung: o.loaiOCung,
          dungLuongGb: o.dungLuongGb,
        }))
      : [{ tenOCung: 'Lexar', loaiOCung: 'SSD', dungLuongGb: 256 }],
  );
  const [cardMang, setCardMang] = useState<CardMangFormRow[]>(
    mayTinhSua && mayTinhSua.cardMang.length > 0
      ? mayTinhSua.cardMang.map((c) => ({
          tenAdapter: c.tenAdapter,
          diaChiIp: c.diaChiIp ?? '',
          diaChiMac: c.diaChiMac ?? '',
          vlan: c.vlan ?? '',
          laCardChinh: c.laCardChinh,
        }))
      : [
          {
            tenAdapter: 'Realtek PCIe GbE Family Controller',
            diaChiIp: '',
            diaChiMac: '',
            vlan: '',
            laCardChinh: true,
          },
        ],
  );

  useEffect(() => {
    onKhoaDongChange(dangLuu || moXacNhanThayDoi);
    return () => onKhoaDongChange(false);
  }, [dangLuu, moXacNhanThayDoi, onKhoaDongChange]);

  const coChuyenKhoa = Boolean(
    mayTinhSua && khoaPhongId && khoaPhongId !== mayTinhSua.khoaPhongId,
  );
  const coChuyenTrangThaiNghiemTrong = Boolean(
    mayTinhSua && trangThai !== mayTinhSua.trangThai && TRANG_THAI_NGHIEM_TRONG.has(trangThai),
  );
  const canXacNhanThayDoi = coChuyenKhoa || coChuyenTrangThaiNghiemTrong;

  function xuLyLuu(e: React.FormEvent) {
    e.preventDefault();
    if (dangLuuRef.current) return;
    if (canXacNhanThayDoi) {
      setMoXacNhanThayDoi(true);
      return;
    }
    void thucHienLuu();
  }

  async function thucHienLuu() {
    if (dangLuuRef.current) return;
    dangLuuRef.current = true;
    setDangLuu(true);
    try {
      const payload = {
        maTaiSan,
        maMayTinh,
        tenMay,
        hostname,
        serialNumber: serialNumber || null,
        loaiMay,
        hangSanXuat: hangSanXuat || null,
        model: model || null,
        khoaPhongId,
        viTriId: viTriId || null,
        nguoiSuDung: nguoiSuDung || null,
        trangThai,
        mucDoQuanTrong,
        cauHinh: {
          cpu: cpu || null,
          mainboard: mainboard.trim() || null,
          gpu: gpu.trim() || null,
          ramGb: ramGb ? Number(ramGb) : null,
          heDieuHanh: heDieuHanh || null,
          phienBanOs: null,
        },
        oCung: oCung.filter((o) => o.tenOCung.trim() && o.dungLuongGb > 0),
        cardMang: cardMang
          .filter((c) => c.tenAdapter.trim())
          .map((c) => ({
            tenAdapter: c.tenAdapter,
            diaChiIp: c.diaChiIp.trim() || null,
            diaChiMac: c.diaChiMac.trim() || null,
            vlan: c.vlan.trim() || null,
            laCardChinh: c.laCardChinh,
          })),
      };

      if (mayTinhSua) {
        await goiApi(`/may-tinh/${mayTinhSua.id}`, {
          method: 'PATCH',
          body: JSON.stringify({
            ...payload,
            phienBan: mayTinhSua.phienBan,
            lyDoThayDoi: lyDoThayDoi.trim() || 'Cập nhật thông tin máy tính',
          }),
        });
        toast.success(`Đã cập nhật máy tính ${mayTinhSua.maTaiSan}.`);
      } else {
        await goiApi('/may-tinh', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        toast.success(`Đã thêm máy tính ${maTaiSan.toUpperCase()}.`);
      }
      setXungDotLoi(null);
      setMoXacNhanThayDoi(false);
      onKhoaDongChange(false);
      onClose();
      onSaved();
    } catch (err) {
      setMoXacNhanThayDoi(false);
      if (err instanceof ApiClientError && err.status === 409) {
        setXungDotLoi(err.message);
      } else {
        setXungDotLoi(null);
        toast.error(
          err instanceof Error
            ? err.message
            : 'Không thể lưu thông tin máy tính. Vui lòng thử lại.',
        );
      }
    } finally {
      dangLuuRef.current = false;
      setDangLuu(false);
    }
  }

  return (
    <>
      <form onSubmit={xuLyLuu} className="relative flex min-h-0 flex-1 flex-col overflow-hidden">
        <div className="mac-scroll-clean min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-4 pb-[92px] pt-[58px] [scroll-padding-bottom:100px] [scroll-padding-top:68px] sm:px-6">
          <AnimatedErrorBanner
            loi={xungDotLoi}
            bannerClassName={cn(dangLuu && 'opacity-60')}
          />

          <FormSection tieuDe="Thông tin định danh & vị trí">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <FormField nhan="Mã tài sản" htmlFor={`${uid}-ma-ts`} batBuoc>
              <Input
                id={`${uid}-ma-ts`}
                required
                kieuNhap="ma-dinh-danh"
                maxLength={50}
                disabled={Boolean(mayTinhSua)}
                value={maTaiSan}
                onChange={(e) => setMaTaiSan(e.target.value)}
                placeholder="Ví dụ: MT-BV-0001"
                className="font-mono placeholder:font-sans"
              />
            </FormField>
            <FormField nhan="Mã máy tính" htmlFor={`${uid}-ma-mt`} batBuoc>
              <Input
                id={`${uid}-ma-mt`}
                required
                kieuNhap="ma-dinh-danh"
                maxLength={50}
                disabled={Boolean(mayTinhSua)}
                value={maMayTinh}
                onChange={(e) => setMaMayTinh(e.target.value)}
                placeholder="Ví dụ: PC-0001"
                className="font-mono placeholder:font-sans"
              />
            </FormField>
            <FormField nhan="Tên máy tính" htmlFor={`${uid}-ten`} batBuoc>
              <Input
                id={`${uid}-ten`}
                required
                maxLength={160}
                value={tenMay}
                onChange={(e) => setTenMay(e.target.value)}
                placeholder="Ví dụ: Máy tiếp nhận Khoa Khám bệnh 01"
              />
            </FormField>
            <FormField nhan="Tên mạng (Hostname)" htmlFor={`${uid}-host`} batBuoc>
              <Input
                id={`${uid}-host`}
                required
                kieuNhap="hostname"
                maxLength={120}
                value={hostname}
                onChange={(e) => setHostname(e.target.value)}
                placeholder="Ví dụ: BV-KKB-01"
                className="font-mono placeholder:font-sans"
              />
            </FormField>
            <FormField nhan="Số sê-ri" htmlFor={`${uid}-sn`}>
              <Input
                id={`${uid}-sn`}
                kieuNhap="ma-dinh-danh"
                maxLength={100}
                placeholder="Số sê-ri trên tem"
                value={serialNumber}
                onChange={(e) => setSerialNumber(e.target.value)}
                className="font-mono placeholder:font-sans"
              />
            </FormField>
            <FormField nhan="Người sử dụng" htmlFor={`${uid}-nsd`}>
              <Input
                id={`${uid}-nsd`}
                maxLength={120}
                placeholder="Họ và tên"
                value={nguoiSuDung}
                onChange={(e) => setNguoiSuDung(e.target.value)}
              />
            </FormField>
            <FormField
              nhan="Khoa phòng"
              batBuoc
              className={!(viTriList && viTriList.length > 0) ? 'sm:col-span-2' : undefined}
            >
              <MacSelect
                ariaLabel="Chọn khoa phòng"
                value={khoaPhongId}
                onChange={(nextKhoaId) => {
                  setKhoaPhongId(nextKhoaId);
                  const firstViTri = (viTriList ?? []).find(
                    (v) => v.phongLamViec.khoaPhong.id === nextKhoaId,
                  );
                  setViTriId(firstViTri?.id ?? '');
                }}
                searchPlaceholder="Tìm khoa phòng..."
                className="w-full"
                options={khoaPhongList.map((k) => ({
                  value: k.id,
                  label: boGhiChuNgoac(k.tenKhoaPhong),
                }))}
              />
            </FormField>
            {viTriList && viTriList.length > 0 ? (
              <FormField nhan="Phòng làm việc / Vị trí">
                <MacSelect
                  ariaLabel="Chọn phòng làm việc và vị trí"
                  value={viTriId}
                  onChange={setViTriId}
                  className="w-full"
                  options={[
                    { value: '', label: 'Chưa gán vị trí' },
                    ...viTriList
                      .filter((v) => v.phongLamViec.khoaPhong.id === khoaPhongId)
                      .map((v) => {
                        const tenPhong = boGhiChuNgoac(v.phongLamViec.tenPhong);
                        const tenViTri = boGhiChuNgoac(v.tenViTri);
                        const label =
                          tenViTri && tenViTri.toLowerCase() !== tenPhong.toLowerCase()
                            ? `${tenPhong} › ${tenViTri}`
                            : tenPhong;
                        return { value: v.id, label };
                      }),
                  ]}
                />
              </FormField>
            ) : null}
          </div>
        </FormSection>

        <FormSection tieuDe="Cấu hình phần cứng & trạng thái">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <FormField nhan="Loại máy">
              <MacSelect
                ariaLabel="Chọn loại máy"
                value={loaiMay}
                onChange={setLoaiMay}
                searchable={false}
                className="w-full"
                options={Object.entries(NHAN_LOAI_MAY_TINH_HIEN_THI).map(([k, v]) => ({
                  value: k,
                  label: v,
                }))}
              />
            </FormField>
            <FormField nhan="Trạng thái">
              <MacSelect
                ariaLabel="Chọn trạng thái"
                value={trangThai}
                onChange={setTrangThai}
                searchable={false}
                className="w-full"
                options={Object.entries(NHAN_TRANG_THAI_TAI_SAN).map(([k, v]) => ({
                  value: k,
                  label: v,
                }))}
              />
            </FormField>
            <FormField nhan="Mức độ quan trọng">
              <MacSelect
                ariaLabel="Chọn mức độ quan trọng"
                value={mucDoQuanTrong}
                onChange={setMucDoQuanTrong}
                searchable={false}
                className="w-full"
                options={Object.entries(NHAN_MUC_DO_QUAN_TRONG).map(([k, v]) => ({
                  value: k,
                  label: v,
                }))}
              />
            </FormField>
            <FormField nhan="Hệ điều hành">
              <MacSelect
                ariaLabel="Chọn hệ điều hành"
                value={heDieuHanh}
                onChange={setHeDieuHanh}
                searchable={false}
                className="w-full"
                options={[
                  { value: 'Windows 11 Home', label: 'Windows 11 Home' },
                  { value: 'Windows 11 Pro', label: 'Windows 11 Pro' },
                  { value: 'Windows 10 Pro', label: 'Windows 10 Pro' },
                  { value: 'Linux Mint', label: 'Linux Mint' },
                  { value: 'Linux', label: 'Linux' },
                ]}
              />
            </FormField>
            <FormField nhan="Hãng sản xuất" htmlFor={`${uid}-hang`}>
              <Input
                id={`${uid}-hang`}
                placeholder="Ví dụ: Dell, HP, Lenovo..."
                maxLength={100}
                value={hangSanXuat}
                onChange={(e) => setHangSanXuat(e.target.value)}
              />
            </FormField>
            <FormField nhan="Dòng máy (Model)" htmlFor={`${uid}-model`}>
              <Input
                id={`${uid}-model`}
                placeholder="Ví dụ: OptiPlex 3090"
                maxLength={120}
                value={model}
                onChange={(e) => setModel(e.target.value)}
              />
            </FormField>
            <div className="grid grid-cols-1 gap-4 sm:col-span-2 sm:grid-cols-[minmax(0,1fr)_132px]">
              <FormField nhan="Bộ xử lý (CPU)" htmlFor={`${uid}-cpu`}>
                <Input
                  id={`${uid}-cpu`}
                  placeholder="Ví dụ: Core i5, Ryzen 5..."
                  maxLength={160}
                  value={cpu}
                  onChange={(e) => setCpu(e.target.value)}
                />
              </FormField>
              <FormField nhan="RAM (GB)" htmlFor={`${uid}-ram`}>
                <Input
                  id={`${uid}-ram`}
                  kieuNhap="so-nguyen-duong"
                  maxLength={4}
                  placeholder="Ví dụ: 8, 16"
                  className="font-mono tabular-nums placeholder:font-sans"
                  value={ramGb}
                  onChange={(e) => setRamGb(e.target.value)}
                />
              </FormField>
            </div>
            <FormField nhan="Bo mạch chủ (Mainboard)" htmlFor={`${uid}-mb`}>
              <Input
                id={`${uid}-mb`}
                maxLength={160}
                placeholder="Ví dụ: ASUS PRIME B760M-A"
                value={mainboard}
                onChange={(e) => setMainboard(e.target.value)}
              />
            </FormField>
            <FormField nhan="Card đồ họa (GPU)" htmlFor={`${uid}-gpu`}>
              <Input
                id={`${uid}-gpu`}
                aria-label="Card đồ họa (GPU)"
                maxLength={160}
                placeholder="Đồ họa tích hợp hoặc card rời (VD: Intel UHD 630)"
                value={gpu}
                onChange={(e) => setGpu(e.target.value)}
              />
            </FormField>
          </div>
        </FormSection>

        <FormSection
          tieuDe="Danh sách ổ cứng"
          hanhDong={
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                setOCung((prev) => [
                  ...prev,
                  { tenOCung: 'Lexar', loaiOCung: 'SSD', dungLuongGb: 256 },
                ])
              }
            >
              <Plus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" /> Thêm ổ cứng
            </Button>
          }
          className="space-y-2.5"
        >
          <div className="hidden sm:flex items-center gap-2 px-0.5 text-[length:var(--text-caption)] font-medium text-[var(--text-primary)] opacity-70">
            <span className="min-w-[140px] flex-1">Tên ổ cứng</span>
            <span className="w-28 shrink-0">Loại ổ</span>
            <span className="w-24 shrink-0">Dung lượng (GB)</span>
            {oCung.length > 1 ? <span className="w-9 shrink-0" aria-hidden="true" /> : null}
          </div>
          {oCung.map((disk, idx) => (
            <div key={idx} className="flex flex-wrap items-center gap-2">
              <Input
                aria-label="Hãng hoặc tên ổ cứng"
                maxLength={120}
                placeholder="Hãng / tên ổ cứng"
                className="min-w-[140px] flex-1"
                value={disk.tenOCung}
                onChange={(e) =>
                  setOCung((prev) =>
                    prev.map((d, i) => (i === idx ? { ...d, tenOCung: e.target.value } : d)),
                  )
                }
              />
              <MacSelect
                ariaLabel="Loại ổ cứng"
                value={disk.loaiOCung}
                onChange={(nextVal) =>
                  setOCung((prev) =>
                    prev.map((d, i) => (i === idx ? { ...d, loaiOCung: nextVal } : d)),
                  )
                }
                searchable={false}
                className="w-[104px] shrink-0 sm:w-28"
                options={Object.values(LOAI_O_CUNG).map((t) => ({
                  value: t,
                  label: t,
                }))}
              />
              <Input
                kieuNhap="so-nguyen-duong"
                maxLength={6}
                aria-label="Dung lượng ổ cứng (GB)"
                placeholder="GB"
                className="w-20 shrink-0 font-mono tabular-nums placeholder:font-sans sm:w-24"
                value={disk.dungLuongGb > 0 ? String(disk.dungLuongGb) : ''}
                onChange={(e) =>
                  setOCung((prev) =>
                    prev.map((d, i) =>
                      i === idx ? { ...d, dungLuongGb: Number(e.target.value) || 0 } : d,
                    ),
                  )
                }
              />
              {oCung.length > 1 ? (
                <Button
                  type="button"
                  variant="destructive-ghost"
                  size="icon"
                  aria-label="Xóa ổ cứng"
                  className="shrink-0"
                  onClick={() => setOCung((prev) => prev.filter((_, i) => i !== idx))}
                >
                  <Trash2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                </Button>
              ) : null}
            </div>
          ))}
        </FormSection>

        <FormSection
          tieuDe="Danh sách card mạng (IP / MAC)"
          hanhDong={
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                setCardMang((prev) => [
                  ...prev,
                  {
                    tenAdapter: `Card mạng ${prev.length + 1}`,
                    diaChiIp: '',
                    diaChiMac: '',
                    vlan: '',
                    laCardChinh: false,
                  },
                ])
              }
            >
              <Plus className="h-3.5 w-3.5" /> Thêm card mạng
            </Button>
          }
          className="space-y-2.5"
        >
          <div className="hidden sm:grid sm:grid-cols-4 gap-2 px-0.5 text-[length:var(--text-caption)] font-medium text-[var(--text-primary)] opacity-70">
            <span>Tên card mạng</span>
            <span>Địa chỉ IPv4</span>
            <span>Địa chỉ MAC</span>
            <span>VLAN</span>
          </div>
          {cardMang.map((nic, idx) => (
            <div key={idx} className="grid grid-cols-1 gap-2 sm:grid-cols-4">
              <Input
                aria-label="Tên card mạng"
                placeholder="Ví dụ: Realtek PCIe GbE"
                value={nic.tenAdapter}
                onChange={(e) =>
                  setCardMang((prev) =>
                    prev.map((n, i) => (i === idx ? { ...n, tenAdapter: e.target.value } : n)),
                  )
                }
              />
              <Input
                aria-label="Địa chỉ IPv4"
                kieuNhap="dia-chi-ipv4"
                maxLength={15}
                placeholder="Ví dụ: 192.168.1.10"
                className="font-mono placeholder:font-sans"
                value={nic.diaChiIp}
                onChange={(e) =>
                  setCardMang((prev) =>
                    prev.map((n, i) => (i === idx ? { ...n, diaChiIp: e.target.value } : n)),
                  )
                }
              />
              <Input
                aria-label="Địa chỉ MAC"
                kieuNhap="dia-chi-mac"
                maxLength={17}
                placeholder="AA:BB:CC:DD:EE:FF"
                className="font-mono placeholder:font-sans"
                value={nic.diaChiMac}
                onChange={(e) =>
                  setCardMang((prev) =>
                    prev.map((n, i) => (i === idx ? { ...n, diaChiMac: e.target.value } : n)),
                  )
                }
              />
              <div className="flex items-center gap-2">
                <Input
                  aria-label="Dải mạng hoặc VLAN"
                  placeholder="Ví dụ: VLAN 10"
                  value={nic.vlan}
                  onChange={(e) =>
                    setCardMang((prev) =>
                      prev.map((n, i) => (i === idx ? { ...n, vlan: e.target.value } : n)),
                    )
                  }
                />
                {cardMang.length > 1 ? (
                  <Button
                    type="button"
                    variant="destructive-ghost"
                    size="icon"
                    aria-label="Xóa card mạng"
                    onClick={() => setCardMang((prev) => prev.filter((_, i) => i !== idx))}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                ) : null}
              </div>
            </div>
          ))}
        </FormSection>

        {mayTinhSua ? (
          <FormSection>
            <FormField nhan="Lý do thay đổi" htmlFor={`${uid}-lydo`}>
              <Input
                id={`${uid}-lydo`}
                value={lyDoThayDoi}
                onChange={(e) => setLyDoThayDoi(e.target.value)}
                placeholder="Ví dụ: Nâng cấp RAM lên 16 GB"
              />
            </FormField>
          </FormSection>
        ) : null}

        </div>

        <DialogScrollEdge viTri="bottom" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 px-3.5 pb-3.5 pt-4 sm:px-4">
          <FormActions className="pointer-events-auto gap-2 pt-0">
            <Button
              type="button"
              variant="outline"
              disabled={dangLuu}
              onClick={onClose}
              className="min-w-[80px] font-medium"
            >
              Hủy
            </Button>
            <Button
              type="submit"
              dangTai={dangLuu}
              className="min-w-[116px]">
              {mayTinhSua ? 'Lưu thay đổi' : 'Thêm máy tính'}
            </Button>
          </FormActions>
        </div>
      </form>

      <ConfirmDestructiveDialog
        open={moXacNhanThayDoi}
        onOpenChange={setMoXacNhanThayDoi}
        tieuDe={`Cập nhật máy "${mayTinhSua?.maTaiSan ?? ''}"?`}
        moTa={(() => {
          if (!mayTinhSua) return '';
          const muc: string[] = [];
          if (coChuyenTrangThaiNghiemTrong) {
            const tu = NHAN_TRANG_THAI_TAI_SAN[mayTinhSua.trangThai] ?? mayTinhSua.trangThai;
            const sang = NHAN_TRANG_THAI_TAI_SAN[trangThai as TrangThaiTaiSan] ?? trangThai;
            muc.push(`Trạng thái: "${tu}" → "${sang}".`);
          }
          if (coChuyenKhoa) {
            const khoaMoiRaw =
              khoaPhongList.find((k) => k.id === khoaPhongId)?.tenKhoaPhong ?? 'khoa phòng mới';
            muc.push(
              `Khoa phòng: "${boGhiChuNgoac(mayTinhSua.tenKhoaPhong)}" → "${boGhiChuNgoac(khoaMoiRaw)}".`,
            );
          }
          return muc.join('\n');
        })()}
        nhanXacNhan={coChuyenTrangThaiNghiemTrong ? 'Xác nhận' : 'Lưu thay đổi'}
        bienThe={coChuyenTrangThaiNghiemTrong ? 'destructive' : 'primary'}
        dangXuLy={dangLuu}
        onConfirm={() => {
          void thucHienLuu();
        }}
      />
    </>
  );
}

export const MayTinhFormDialog = memo(function MayTinhFormDialog({
  open,
  onOpenChange,
  khoaPhongList,
  viTriList,
  macDinhKhoaPhongId,
  macDinhViTriId,
  mayTinhSua,
  onSaved,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  khoaPhongList: KhoaPhongNode[];
  viTriList?: ViTriLuaChon[];
  macDinhKhoaPhongId?: string;
  macDinhViTriId?: string;
  mayTinhSua?: MayTinhChiTiet | null;
  onSaved: () => void;
}) {
  const khoaDongRef = useRef(false);
  const xuLyKhoaDong = useCallback((locked: boolean) => {
    khoaDongRef.current = locked;
  }, []);
  const mayTinhHienThi = useDialogValue(mayTinhSua, open);
  const sessionKey = useDialogSessionKey(
    open,
    `${mayTinhSua?.id ?? 'new'}-${macDinhKhoaPhongId ?? ''}-${macDinhViTriId ?? ''}`,
  );

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen && khoaDongRef.current) return;
        onOpenChange(nextOpen);
      }}
    >
      <DialogContent className="relative flex max-w-[640px] flex-col overflow-hidden p-0">
        <DialogScrollEdge viTri="top" />
        <DialogHeader className="pointer-events-none absolute inset-x-0 top-0 z-20 mb-0 px-4 pb-2 pt-3.5 pr-12 sm:px-4 sm:pt-3.5 sm:pr-12">
          <DialogTitle>
            {mayTinhHienThi ? `Chỉnh sửa máy tính ${mayTinhHienThi.maTaiSan}` : 'Thêm máy tính'}
          </DialogTitle>
          <DialogDescription className="sr-only">
            Hỗ trợ nhiều ổ cứng và nhiều card mạng. Mã tài sản, số sê-ri, IP và MAC được chuẩn hóa
            tự động.
          </DialogDescription>
        </DialogHeader>
        <MayTinhFormBody
          key={sessionKey}
          khoaPhongList={khoaPhongList}
          viTriList={viTriList}
          macDinhKhoaPhongId={macDinhKhoaPhongId}
          macDinhViTriId={macDinhViTriId}
          mayTinhSua={mayTinhHienThi}
          onKhoaDongChange={xuLyKhoaDong}
          onClose={() => onOpenChange(false)}
          onSaved={onSaved}
        />
      </DialogContent>
    </Dialog>
  );
});

'use client';

import {
  LOAI_O_CUNG,
  NHAN_LOAI_MAY_TINH,
  NHAN_MUC_DO_QUAN_TRONG,
  NHAN_TRANG_THAI_TAI_SAN,
  TRANG_THAI_TAI_SAN,
  type KhoaPhongNode,
  type MayTinhChiTiet,
  type TrangThaiTaiSan,
} from '@qltsbv/types';
import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { Plus, Trash2 } from '@/components/icons/qltsbv-icons';
import { ConfirmDestructiveDialog } from '@/components/ui/alert-dialog';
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
import { ApiClientError, goiApi } from '@/lib/api-client';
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
  const [cpu, setCpu] = useState(mayTinhSua?.cauHinh?.cpu ?? 'Intel Core i5-10400 @ 2.90GHz');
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
        toast.success(`Đã cập nhật máy tính ${mayTinhSua.maTaiSan}`);
      } else {
        await goiApi('/may-tinh', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        toast.success(`Đã thêm mới máy tính ${maTaiSan.toUpperCase()}`);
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
        toast.error(err instanceof Error ? err.message : 'Không thể lưu thông tin máy tính');
      }
    } finally {
      dangLuuRef.current = false;
      setDangLuu(false);
    }
  }

  return (
    <>
      {xungDotLoi ? (
        <div
          role="alert"
          className={cn(
            'mb-4 rounded-[14px] bg-[var(--error-soft)] px-3.5 py-2.5 text-xs font-medium text-[var(--error)] transition-opacity duration-150',
            dangLuu && 'opacity-60',
          )}
        >
          {xungDotLoi}
        </div>
      ) : null}

      <form onSubmit={xuLyLuu} className="space-y-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium">Mã tài sản *</label>
            <Input
              required
              disabled={Boolean(mayTinhSua)}
              value={maTaiSan}
              onChange={(e) => setMaTaiSan(e.target.value)}
              placeholder="MT-BV-0351"
              className="font-mono"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Mã máy tính *</label>
            <Input
              required
              disabled={Boolean(mayTinhSua)}
              value={maMayTinh}
              onChange={(e) => setMaMayTinh(e.target.value)}
              placeholder="PC-0351"
              className="font-mono"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Tên máy tính *</label>
            <Input
              required
              value={tenMay}
              onChange={(e) => setTenMay(e.target.value)}
              placeholder="PC-KHAMBENH-09"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Hostname *</label>
            <Input
              required
              value={hostname}
              onChange={(e) => setHostname(e.target.value)}
              placeholder="BV-KKB-09"
              className="font-mono"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Serial Number</label>
            <Input
              value={serialNumber}
              onChange={(e) => setSerialNumber(e.target.value)}
              className="font-mono"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Khoa phòng *</label>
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
              searchPlaceholder="Tìm khoa, phòng, quầy..."
              className="w-full"
              options={khoaPhongList.map((k) => ({
                value: k.id,
                label: k.tenKhoaPhong,
              }))}
            />
          </div>
          {viTriList && viTriList.length > 0 ? (
            <div>
              <label className="mb-1 block text-xs font-medium">Phòng làm việc / Vị trí</label>
              <MacSelect
                ariaLabel="Chọn phòng làm việc và vị trí"
                value={viTriId}
                onChange={setViTriId}
                className="w-full"
                options={[
                  { value: '', label: 'Chưa chọn phòng cụ thể' },
                  ...viTriList
                    .filter((v) => v.phongLamViec.khoaPhong.id === khoaPhongId)
                    .map((v) => ({
                      value: v.id,
                      label: `${v.phongLamViec.tenPhong} (${v.tenViTri})`,
                    })),
                ]}
              />
            </div>
          ) : null}
          <div>
            <label className="mb-1 block text-xs font-medium">Loại máy</label>
            <MacSelect
              ariaLabel="Chọn loại máy"
              value={loaiMay}
              onChange={setLoaiMay}
              searchable={false}
              className="w-full"
              options={Object.entries(NHAN_LOAI_MAY_TINH).map(([k, v]) => ({
                value: k,
                label: v,
              }))}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Trạng thái</label>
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
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Mức độ quan trọng</label>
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
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Người sử dụng</label>
            <Input value={nguoiSuDung} onChange={(e) => setNguoiSuDung(e.target.value)} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Hãng sản xuất / Model</label>
            <div className="flex gap-2">
              <Input
                placeholder="Hãng"
                value={hangSanXuat}
                onChange={(e) => setHangSanXuat(e.target.value)}
              />
              <Input placeholder="Model" value={model} onChange={(e) => setModel(e.target.value)} />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">CPU & RAM (GB)</label>
            <div className="flex gap-2">
              <Input placeholder="CPU" value={cpu} onChange={(e) => setCpu(e.target.value)} />
              <Input
                type="number"
                min={1}
                className="w-24 font-mono"
                value={ramGb}
                onChange={(e) => setRamGb(e.target.value)}
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Mainboard (Bo mạch chủ)</label>
            <Input
              placeholder="ASUS PRIME B760M-A / Dell Q670"
              value={mainboard}
              onChange={(e) => setMainboard(e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Hệ điều hành</label>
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
                { value: 'Linux', label: 'Linux' },
              ]}
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-medium">Card đồ họa (GPU)</label>
            <Input
              aria-label="Card đồ họa (GPU)"
              placeholder="VD: Intel UHD Graphics 630"
              value={gpu}
              onChange={(e) => setGpu(e.target.value)}
            />
          </div>
        </div>

        <div className="rounded-[var(--radius-6)] border border-[var(--border)] p-3 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold">Danh sách ổ cứng</span>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() =>
                setOCung((prev) => [
                  ...prev,
                  { tenOCung: 'Lexar', loaiOCung: 'SSD', dungLuongGb: 256 },
                ])
              }
            >
              <Plus className="h-3.5 w-3.5" /> Thêm ổ cứng
            </Button>
          </div>
          {oCung.map((disk, idx) => (
            <div key={idx} className="flex flex-wrap items-center gap-2">
              <Input
                aria-label="Hãng hoặc tên ổ cứng"
                placeholder="Hãng / tên ổ cứng (VD: Lexar)"
                className="flex-1 min-w-[140px]"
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
                className="w-28 text-xs"
                options={Object.values(LOAI_O_CUNG).map((t) => ({
                  value: t,
                  label: t,
                }))}
              />
              <Input
                type="number"
                min={1}
                aria-label="Dung lượng ổ cứng (GB)"
                className="w-24 font-mono"
                value={disk.dungLuongGb}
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
                  variant="ghost"
                  size="icon"
                  aria-label="Xóa ổ cứng"
                  onClick={() => setOCung((prev) => prev.filter((_, i) => i !== idx))}
                >
                  <Trash2 className="h-3.5 w-3.5 text-[var(--error)]" />
                </Button>
              ) : null}
            </div>
          ))}
        </div>

        <div className="rounded-[var(--radius-6)] border border-[var(--border)] p-3 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold">Danh sách card mạng (IP / MAC)</span>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() =>
                setCardMang((prev) => [
                  ...prev,
                  {
                    tenAdapter: `Adapter ${prev.length + 1}`,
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
          </div>
          {cardMang.map((nic, idx) => (
            <div key={idx} className="grid grid-cols-1 gap-2 sm:grid-cols-4">
              <Input
                placeholder="Tên Adapter"
                value={nic.tenAdapter}
                onChange={(e) =>
                  setCardMang((prev) =>
                    prev.map((n, i) => (i === idx ? { ...n, tenAdapter: e.target.value } : n)),
                  )
                }
              />
              <Input
                placeholder="Trống = Tự động (vd 10.1.1.15)"
                className="font-mono"
                value={nic.diaChiIp}
                onChange={(e) =>
                  setCardMang((prev) =>
                    prev.map((n, i) => (i === idx ? { ...n, diaChiIp: e.target.value } : n)),
                  )
                }
              />
              <Input
                placeholder="MAC (A4:5E:60:...)"
                className="font-mono"
                value={nic.diaChiMac}
                onChange={(e) =>
                  setCardMang((prev) =>
                    prev.map((n, i) => (i === idx ? { ...n, diaChiMac: e.target.value } : n)),
                  )
                }
              />
              <div className="flex items-center gap-2">
                <Input
                  placeholder="Dải tầng (10.1.1.x)"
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
                    variant="ghost"
                    size="icon"
                    aria-label="Xóa card mạng"
                    onClick={() => setCardMang((prev) => prev.filter((_, i) => i !== idx))}
                  >
                    <Trash2 className="h-3.5 w-3.5 text-[var(--error)]" />
                  </Button>
                ) : null}
              </div>
            </div>
          ))}
        </div>

        {mayTinhSua ? (
          <div>
            <label className="mb-1 block text-xs font-medium">Lý do thay đổi</label>
            <Input
              value={lyDoThayDoi}
              onChange={(e) => setLyDoThayDoi(e.target.value)}
              placeholder="Ghi nhận lý do cập nhật cấu hình / vị trí / trạng thái"
            />
          </div>
        ) : null}

        <div className="flex justify-end gap-2 border-t border-[var(--border)] pt-4">
          <Button type="button" variant="outline" disabled={dangLuu} onClick={onClose}>
            Hủy bỏ
          </Button>
          <Button type="submit" dangTai={dangLuu}>
            {mayTinhSua ? 'Lưu thay đổi' : 'Tạo máy tính'}
          </Button>
        </div>
      </form>

      <ConfirmDestructiveDialog
        open={moXacNhanThayDoi}
        onOpenChange={setMoXacNhanThayDoi}
        tieuDe={`Lưu thay đổi cho máy tính "${mayTinhSua?.maTaiSan ?? ''}"?`}
        moTa={(() => {
          if (!mayTinhSua) return '';
          const muc: string[] = [];
          if (coChuyenTrangThaiNghiemTrong) {
            const tu = NHAN_TRANG_THAI_TAI_SAN[mayTinhSua.trangThai] ?? mayTinhSua.trangThai;
            const sang = NHAN_TRANG_THAI_TAI_SAN[trangThai as TrangThaiTaiSan] ?? trangThai;
            muc.push(`Đổi trạng thái từ "${tu}" sang "${sang}"`);
          }
          if (coChuyenKhoa) {
            const khoaMoi =
              khoaPhongList.find((k) => k.id === khoaPhongId)?.tenKhoaPhong ?? 'đơn vị mới';
            muc.push(`Điều chuyển từ "${mayTinhSua.tenKhoaPhong}" sang "${khoaMoi}"`);
          }
          return `${muc.join(' · ')}. Thay đổi sẽ được ghi nhận vào lịch sử trạng thái và nhật ký kiểm toán.`;
        })()}
        nhanXacNhan="Lưu thay đổi"
        bienThe={coChuyenTrangThaiNghiemTrong ? 'destructive' : 'primary'}
        dangXuLy={dangLuu}
        onConfirm={() => {
          void thucHienLuu();
        }}
      />
    </>
  );
}

export function MayTinhFormDialog({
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

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen && khoaDongRef.current) return;
        onOpenChange(nextOpen);
      }}
    >
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>
            {mayTinhSua ? `Chỉnh sửa máy tính ${mayTinhSua.maTaiSan}` : 'Thêm máy tính mới'}
          </DialogTitle>
          <DialogDescription>
            Hỗ trợ nhiều ổ cứng và nhiều card mạng. Mã tài sản, Serial, IP và MAC được chuẩn hóa
            tự động.
          </DialogDescription>
        </DialogHeader>
        <MayTinhFormBody
          key={`${mayTinhSua?.id ?? 'new'}-${macDinhKhoaPhongId ?? ''}-${macDinhViTriId ?? ''}-${open ? 'open' : 'closed'}`}
          khoaPhongList={khoaPhongList}
          viTriList={viTriList}
          macDinhKhoaPhongId={macDinhKhoaPhongId}
          macDinhViTriId={macDinhViTriId}
          mayTinhSua={mayTinhSua}
          onKhoaDongChange={xuLyKhoaDong}
          onClose={() => onOpenChange(false)}
          onSaved={onSaved}
        />
      </DialogContent>
    </Dialog>
  );
}

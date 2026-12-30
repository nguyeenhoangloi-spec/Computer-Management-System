'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
  Textarea,
} from '@/components/ui/form-section';
import { Input } from '@/components/ui/input';
import { MacDatePicker } from '@/components/ui/mac-date-picker';
import { MacFluidDisclosure, MacFluidSwap } from '@/components/ui/mac-fluid-disclosure';
import { MacSelect } from '@/components/ui/mac-select';
import { MacSuggestInput } from '@/components/ui/mac-suggest-input';
import { MyDncAppIcon } from '@/components/ui/mydnc-icon';
import { boDauTiengViet, type KetQuaPhanTichQrCccd } from '@/lib/dich-vu-cntt/cccd-qr';
import {
  taoGoiYChucDanh,
  taoGoiYEmailNhacHan,
  taoGoiYNguoiPhuTrach,
  taoGoiYTruongDongDichVu,
} from '@/lib/dich-vu-cntt/goi-y-nhap';
import { docBanNhapForm, luuBanNhapForm, xoaBanNhapForm } from '@/lib/form-draft';
import {
  NHAN_TINH_TRANG_THU_HOI,
  canKiemTraTrungThongTinDichVu,
  congNamIso,
  dinhDangNgayIso,
  goiYThongTinKhongTrung,
  kiemTraEmailHopLe,
  layGmailDuocCapCuaNhanVien,
  parseDanhSachEmail,
  taoDichVuNhanVienTrong,
  taoGiaTriMacDinhCapDichVu,
  taoMaNhanVienTiepTheo,
  timEmailKhongHopLe,
  timTrungThongTinDichVu,
  type CapNhatNhanVienDichVuDto,
  type DichVuHeThong,
  type DinhNghiaDichVu,
  type GioiTinhNhanVien,
  type KetQuaTrungThongTinDichVu,
  type KhoaPhongNode,
  type LuuDichVuNhanVienDto,
  type NhanVienDichVu,
  type TaoNhanVienDichVuDto,
  type TinhTrangThuHoi,
} from '@/lib/dich-vu-cntt/types';
import { dinhDangSo } from '@/lib/format';
import { chuanHoaTenNguoiDung } from '@/lib/thuat-ngu';
import { cn } from '@/lib/utils';

/* ============================================================================
 * 1. Hộp thoại cấp / cập nhật dịch vụ cho nhân viên
 * ============================================================================ */

export interface DichVuFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  nhanVien: NhanVienDichVu | null;
  dinhNghia: DinhNghiaDichVu | null;
  danhMucMap?: ReadonlyMap<string, Pick<DinhNghiaDichVu, 'maKhoa'> & Partial<Pick<DinhNghiaDichVu, 'tenDichVu'>>>;
  danhSachNhanVien?: ReadonlyArray<NhanVienDichVu>;
  dichVuHeThongList?: ReadonlyArray<DichVuHeThong>;
  emailNhacHanMacDinh?: ReadonlyArray<string>;
  ngayHienTaiIso: string;
  dangLuu?: boolean;
  loiServer?: string | null;
  onLuu: (
    nhanVienId: string,
    danhMucId: string,
    body: LuuDichVuNhanVienDto,
  ) => Promise<void> | void;
}

interface LoiFormDichVu {
  thongTinQuanLy?: string;
  ngayHetHan?: string;
  emailThongBao?: string;
  truong: Record<string, string>;
}

function kiemTraUrlHopLe(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function DichVuFormNoiDung({
  nhanVien,
  dinhNghia,
  danhMucMap,
  danhSachNhanVien,
  dichVuHeThongList,
  emailNhacHanMacDinh,
  ngayHienTaiIso,
  dangLuu = false,
  loiServer,
  onDong,
  onLuu,
}: {
  nhanVien: NhanVienDichVu;
  dinhNghia: DinhNghiaDichVu;
  danhMucMap?: ReadonlyMap<string, Pick<DinhNghiaDichVu, 'maKhoa'> & Partial<Pick<DinhNghiaDichVu, 'tenDichVu'>>>;
  danhSachNhanVien?: ReadonlyArray<NhanVienDichVu>;
  dichVuHeThongList?: ReadonlyArray<DichVuHeThong>;
  emailNhacHanMacDinh?: ReadonlyArray<string>;
  ngayHienTaiIso: string;
  dangLuu?: boolean;
  loiServer?: string | null;
  onDong: () => void;
  onLuu: (
    nhanVienId: string,
    danhMucId: string,
    body: LuuDichVuNhanVienDto,
  ) => Promise<void> | void;
}) {
  const hienTai = nhanVien.dichVu[dinhNghia.id] ?? taoDichVuNhanVienTrong(dinhNghia.id, nhanVien.id);
  const dangCapLanDau = !nhanVien.dichVu[dinhNghia.id]?.daCap;
  const hienTruongThuHoi =
    nhanVien.trangThaiLamViec === 'DA_NGHI_VIEC' ||
    (hienTai.tinhTrangThuHoi !== 'CHUA_THU_HOI' && hienTai.tinhTrangThuHoi !== 'KHONG_AP_DUNG');

  const gmailDuocCap = useMemo(
    () => layGmailDuocCapCuaNhanVien(nhanVien, danhMucMap) ?? '',
    [nhanVien, danhMucMap],
  );

  const macDinhCapMoi = useMemo(
    () =>
      taoGiaTriMacDinhCapDichVu({
        nhanVien,
        dinhNghia,
        danhMucMap,
        emailNhacHanMacDinh,
      }),
    [nhanVien, dinhNghia, danhMucMap, emailNhacHanMacDinh],
  );

  const canKiemTraTrung = canKiemTraTrungThongTinDichVu(dinhNghia);

  const kiemTraTrungTaiKhoan = (giaTri: string): KetQuaTrungThongTinDichVu | null => {
    if (!canKiemTraTrung) return null;
    return timTrungThongTinDichVu({
      giaTri,
      danhMucId: dinhNghia.id,
      nhanVienHienTaiId: nhanVien.id,
      danhSachNhanVien,
      dichVuHeThongList,
    });
  };

  const taoThongDiepTrung = (giaTri: string, trung: KetQuaTrungThongTinDichVu): string => {
    if (trung.loai === 'NHAN_VIEN') {
      return `${dinhNghia.nhanThongTinChinh} "${giaTri}" đã được cấp cho ${trung.moTa}. Vui lòng chọn giá trị khác.`;
    }
    return `${dinhNghia.nhanThongTinChinh} "${giaTri}" đang được dùng chung tại ${trung.moTa}. Vui lòng chọn giá trị khác.`;
  };

  const [draftKey] = useState(
    () => `dich-vu-nhan-vien:real:${nhanVien.id}:${dinhNghia.id}`,
  );
  interface DraftDichVuNv {
    daCap: boolean;
    daKichHoat: boolean;
    thongTinQuanLy: string;
    giaTriTruong: Record<string, string>;
    ngayCap: string;
    ngayHetHan: string;
    nguoiPhuTrach: string;
    emailThongBaoRaw: string;
    tinhTrangThuHoi: TinhTrangThuHoi;
    ghiChu: string;
  }
  const [banNhapBanDau] = useState<DraftDichVuNv | null>(
    () => docBanNhapForm<DraftDichVuNv>(draftKey)?.data ?? null,
  );
  const [daKhoiPhucBanNhap, setDaKhoiPhucBanNhap] = useState(() => Boolean(banNhapBanDau));

  const thongTinKhoiTao = dangCapLanDau
    ? hienTai.thongTinQuanLy.trim() || macDinhCapMoi.thongTinQuanLy
    : hienTai.thongTinQuanLy;

  const baselineDraft = useMemo<DraftDichVuNv>(
    () => ({
      daCap: dangCapLanDau ? true : hienTai.daCap,
      daKichHoat: dangCapLanDau ? true : hienTai.daKichHoat,
      thongTinQuanLy: thongTinKhoiTao,
      giaTriTruong: dangCapLanDau
        ? { ...macDinhCapMoi.giaTriTruong, ...(hienTai.giaTriTruong ?? {}) }
        : { ...(hienTai.giaTriTruong ?? {}) },
      ngayCap: hienTai.ngayCap ?? ngayHienTaiIso,
      ngayHetHan: hienTai.ngayHetHan ?? '',
      nguoiPhuTrach:
        hienTai.nguoiPhuTrach ??
        (dangCapLanDau ? macDinhCapMoi.nguoiPhuTrach : dinhNghia.nguoiPhuTrachMacDinh ?? ''),
      emailThongBaoRaw:
        hienTai.emailThongBao.length > 0
          ? hienTai.emailThongBao.join(', ')
          : gmailDuocCap,
      tinhTrangThuHoi: dangCapLanDau
        ? 'CHUA_THU_HOI'
        : hienTai.daCap
          ? hienTai.tinhTrangThuHoi
          : 'KHONG_AP_DUNG',
      ghiChu: hienTai.ghiChu ?? '',
    }),
    [dangCapLanDau, dinhNghia, gmailDuocCap, hienTai, macDinhCapMoi, ngayHienTaiIso, thongTinKhoiTao],
  );
  const baselineJson = useMemo(() => JSON.stringify(baselineDraft), [baselineDraft]);

  const [daCap, setDaCap] = useState<boolean>(() => banNhapBanDau?.daCap ?? baselineDraft.daCap);
  const [daKichHoat, setDaKichHoat] = useState<boolean>(
    () => banNhapBanDau?.daKichHoat ?? baselineDraft.daKichHoat,
  );
  const [thongTinQuanLy, setThongTinQuanLy] = useState<string>(
    () => banNhapBanDau?.thongTinQuanLy ?? baselineDraft.thongTinQuanLy,
  );
  const [giaTriTruong, setGiaTriTruong] = useState<Record<string, string>>(() =>
    banNhapBanDau?.giaTriTruong
      ? { ...banNhapBanDau.giaTriTruong }
      : { ...baselineDraft.giaTriTruong },
  );
  const [ngayCap, setNgayCap] = useState<string>(
    () => banNhapBanDau?.ngayCap ?? baselineDraft.ngayCap,
  );
  // Mặc định Không thời hạn khi cấp dịch vụ mới; người dùng tự bấm +1/+2 năm hoặc chọn ngày khi cần
  const [ngayHetHan, setNgayHetHan] = useState<string>(
    () => banNhapBanDau?.ngayHetHan ?? baselineDraft.ngayHetHan,
  );
  const [nguoiPhuTrach, setNguoiPhuTrach] = useState<string>(
    () => banNhapBanDau?.nguoiPhuTrach ?? baselineDraft.nguoiPhuTrach,
  );
  const [emailThongBaoRaw, setEmailThongBaoRaw] = useState<string>(
    () => banNhapBanDau?.emailThongBaoRaw ?? baselineDraft.emailThongBaoRaw,
  );
  const [tinhTrangThuHoi, setTinhTrangThuHoi] = useState<TinhTrangThuHoi>(
    () => banNhapBanDau?.tinhTrangThuHoi ?? baselineDraft.tinhTrangThuHoi,
  );
  const [ghiChu, setGhiChu] = useState<string>(
    () => banNhapBanDau?.ghiChu ?? baselineDraft.ghiChu,
  );

  const daLuuHoacHuyRef = useRef(false);
  const currentDraft = useMemo<DraftDichVuNv>(
    () => ({
      daCap,
      daKichHoat,
      thongTinQuanLy,
      giaTriTruong,
      ngayCap,
      ngayHetHan,
      nguoiPhuTrach,
      emailThongBaoRaw,
      tinhTrangThuHoi,
      ghiChu,
    }),
    [
      daCap,
      daKichHoat,
      emailThongBaoRaw,
      ghiChu,
      giaTriTruong,
      ngayCap,
      ngayHetHan,
      nguoiPhuTrach,
      thongTinQuanLy,
      tinhTrangThuHoi,
    ],
  );
  const currentDraftRef = useRef(currentDraft);
  const baselineJsonRef = useRef(baselineJson);
  useEffect(() => {
    currentDraftRef.current = currentDraft;
    baselineJsonRef.current = baselineJson;
  }, [baselineJson, currentDraft]);

  useEffect(() => {
    if (daLuuHoacHuyRef.current) return;
    const snapJson = JSON.stringify(currentDraft);
    const timer = window.setTimeout(() => {
      if (daLuuHoacHuyRef.current) return;
      if (snapJson === baselineJson) {
        xoaBanNhapForm(draftKey);
      } else {
        luuBanNhapForm(draftKey, currentDraft);
      }
    }, 150);
    return () => window.clearTimeout(timer);
  }, [baselineJson, currentDraft, draftKey]);

  useEffect(() => {
    return () => {
      if (daLuuHoacHuyRef.current) return;
      const latest = currentDraftRef.current;
      if (JSON.stringify(latest) === baselineJsonRef.current) {
        xoaBanNhapForm(draftKey);
      } else {
        luuBanNhapForm(draftKey, latest);
      }
    };
  }, [draftKey]);

  const xuLyHuyVaXoaNhap = useCallback(() => {
    daLuuHoacHuyRef.current = true;
    xoaBanNhapForm(draftKey);
    onDong();
  }, [draftKey, onDong]);

  const goiYNguoiPhuTrach = useMemo(
    () =>
      taoGoiYNguoiPhuTrach({
        dinhNghia,
        dichVuHeThongList,
        danhSachNhanVien,
      }),
    [danhSachNhanVien, dichVuHeThongList, dinhNghia],
  );

  const goiYEmailNhacHan = useMemo(
    () =>
      taoGoiYEmailNhacHan({
        gmailDuocCap,
        dinhNghia,
        emailNhacHanMacDinh,
        dichVuHeThongList,
        danhSachNhanVien,
      }),
    [danhSachNhanVien, dichVuHeThongList, dinhNghia, emailNhacHanMacDinh, gmailDuocCap],
  );

  const goiYTruongDongMap = useMemo(() => {
    const map = new Map<string, ReturnType<typeof taoGoiYTruongDongDichVu>>();
    const laOffice = dinhNghia.maKhoa === 'MICROSOFT_OFFICE';
    for (const tr of dinhNghia.truongThongTin) {
      if (tr.loai === 'date' || (tr.loai === 'select' && tr.tuyChon?.length)) continue;
      map.set(
        tr.maTruong,
        taoGoiYTruongDongDichVu({
          maTruong: tr.maTruong,
          placeholder: tr.placeholder,
          danhMucId: dinhNghia.id,
          laOffice,
          dichVuHeThongList,
          danhSachNhanVien,
        }),
      );
    }
    return map;
  }, [danhSachNhanVien, dichVuHeThongList, dinhNghia]);
  const [loi, setLoi] = useState<LoiFormDichVu>(() => {
    if (dangCapLanDau && thongTinKhoiTao.trim()) {
      const trungBanDau = kiemTraTrungTaiKhoan(thongTinKhoiTao);
      if (trungBanDau) {
        return {
          thongTinQuanLy: taoThongDiepTrung(thongTinKhoiTao.trim(), trungBanDau),
          truong: {},
        };
      }
    }
    return { truong: {} };
  });

  const xuLyXoaBanNhap = useCallback(() => {
    xoaBanNhapForm(draftKey);
    setDaKhoiPhucBanNhap(false);
    setDaCap(baselineDraft.daCap);
    setDaKichHoat(baselineDraft.daKichHoat);
    setThongTinQuanLy(baselineDraft.thongTinQuanLy);
    setGiaTriTruong({ ...baselineDraft.giaTriTruong });
    setNgayCap(baselineDraft.ngayCap);
    setNgayHetHan(baselineDraft.ngayHetHan);
    setNguoiPhuTrach(baselineDraft.nguoiPhuTrach);
    setEmailThongBaoRaw(baselineDraft.emailThongBaoRaw);
    setTinhTrangThuHoi(baselineDraft.tinhTrangThuHoi);
    setGhiChu(baselineDraft.ghiChu);
    setLoi({ truong: {} });
  }, [baselineDraft, draftKey]);
  const [payloadChoGoCapPhat, setPayloadChoGoCapPhat] = useState<LuuDichVuNhanVienDto | null>(
    null,
  );

  const thongTinRef = useRef<HTMLInputElement | null>(null);
  const ngayHetHanRef = useRef<HTMLButtonElement | null>(null);
  const emailRef = useRef<HTMLInputElement | null>(null);
  const truongRefs = useRef<Record<string, HTMLElement | null>>({});

  const trungHienTai = daCap ? kiemTraTrungTaiKhoan(thongTinQuanLy) : null;
  const goiYKhongTrung =
    loi.thongTinQuanLy && trungHienTai
      ? goiYThongTinKhongTrung(thongTinQuanLy, (thu) => Boolean(kiemTraTrungTaiKhoan(thu)))
      : null;

  const kiemTraMotTruongTuyChinh = (
    maTruong: string,
    giaTriMap: Record<string, string>,
  ): string | undefined => {
    const tr = dinhNghia.truongThongTin.find((item) => item.maTruong === maTruong);
    if (!tr) return undefined;
    const val = (giaTriMap[tr.maTruong] ?? '').trim();
    if (tr.batBuoc && !val) {
      return `Vui lòng ${tr.loai === 'select' ? 'chọn' : 'nhập'} ${tr.nhan.toLowerCase()}.`;
    }
    if (val && tr.loai === 'number' && !/^\d+(\.\d+)?$/.test(val)) {
      return `${tr.nhan} chỉ được nhập số hợp lệ.`;
    }
    if (val && tr.loai === 'email' && !kiemTraEmailHopLe(val)) {
      return `${tr.nhan} không đúng định dạng email.`;
    }
    if (val && tr.loai === 'url' && !kiemTraUrlHopLe(val)) {
      return `${tr.nhan} cần bắt đầu bằng http:// hoặc https://.`;
    }
    return undefined;
  };

  const kiemTraHopLe = (fields?: {
    daCap?: boolean;
    thongTinQuanLy?: string;
    ngayCap?: string;
    ngayHetHan?: string;
    emailThongBaoRaw?: string;
    giaTriTruong?: Record<string, string>;
  }): LoiFormDichVu => {
    const cDaCap = fields?.daCap ?? daCap;
    const cThongTin = (fields?.thongTinQuanLy ?? thongTinQuanLy).trim();
    const cNgayCap = fields?.ngayCap ?? ngayCap;
    const cNgayHetHan = fields?.ngayHetHan ?? ngayHetHan;
    const cEmailRaw = fields?.emailThongBaoRaw ?? emailThongBaoRaw;
    const cGiaTri = fields?.giaTriTruong ?? giaTriTruong;
    const nextLoi: LoiFormDichVu = { truong: {} };

    if (!cDaCap) return nextLoi;

    if (cThongTin) {
      const trung = kiemTraTrungTaiKhoan(cThongTin);
      if (trung) {
        nextLoi.thongTinQuanLy = taoThongDiepTrung(cThongTin, trung);
      }
    }

    for (const tr of dinhNghia.truongThongTin) {
      const err = kiemTraMotTruongTuyChinh(tr.maTruong, cGiaTri);
      if (err) {
        nextLoi.truong[tr.maTruong] = err;
      }
    }

    if (cNgayCap && cNgayHetHan && cNgayHetHan < cNgayCap) {
      nextLoi.ngayHetHan = 'Ngày hết hạn phải sau hoặc bằng ngày bắt đầu.';
    }

    const emailList = parseDanhSachEmail(cEmailRaw);
    const emailSai = timEmailKhongHopLe(emailList);
    if (emailSai.length > 0) {
      nextLoi.emailThongBao = `Email không hợp lệ: ${emailSai.join(', ')}.`;
    }

    return nextLoi;
  };

  const xuLySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (dangLuu) return;

    const rawEmailHieuLuc =
      daCap && !emailThongBaoRaw.trim() && gmailDuocCap ? gmailDuocCap : emailThongBaoRaw;
    if (rawEmailHieuLuc !== emailThongBaoRaw) {
      setEmailThongBaoRaw(rawEmailHieuLuc);
    }

    const nextLoi = kiemTraHopLe({ emailThongBaoRaw: rawEmailHieuLuc });
    setLoi(nextLoi);

    if (nextLoi.thongTinQuanLy) {
      thongTinRef.current?.focus();
      return;
    }

    for (const tr of dinhNghia.truongThongTin) {
      if (nextLoi.truong[tr.maTruong]) {
        const el = truongRefs.current[tr.maTruong];
        el?.focus();
        el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }
    }

    if (nextLoi.ngayHetHan) {
      ngayHetHanRef.current?.focus();
      return;
    }

    if (nextLoi.emailThongBao) {
      emailRef.current?.focus();
      return;
    }

    const giaTriTruongClean: Record<string, string> = {};
    if (daCap) {
      for (const tr of dinhNghia.truongThongTin) {
        const val = (giaTriTruong[tr.maTruong] ?? '').trim();
        if (val) giaTriTruongClean[tr.maTruong] = val;
      }
    }

    const emailParsed = daCap ? parseDanhSachEmail(rawEmailHieuLuc) : [];
    const trungGmailMacDinh =
      Boolean(gmailDuocCap) &&
      emailParsed.length === 1 &&
      emailParsed[0]?.toLowerCase() === gmailDuocCap.toLowerCase();
    const emailList = trungGmailMacDinh ? [] : emailParsed;

    const payload: LuuDichVuNhanVienDto = {
      daCap,
      daKichHoat: daCap ? daKichHoat : false,
      thongTinQuanLy: daCap ? thongTinQuanLy.trim() : '',
      giaTriTruong: giaTriTruongClean,
      ngayCap: daCap ? ngayCap || ngayHienTaiIso : null,
      ngayHetHan: daCap && ngayHetHan ? ngayHetHan : null,
      nguoiPhuTrach: daCap && nguoiPhuTrach.trim() ? nguoiPhuTrach.trim() : null,
      emailThongBao: emailList,
      tinhTrangThuHoi: daCap
        ? hienTruongThuHoi
          ? tinhTrangThuHoi === 'KHONG_AP_DUNG'
            ? 'CHUA_THU_HOI'
            : tinhTrangThuHoi
          : 'CHUA_THU_HOI'
        : 'KHONG_AP_DUNG',
      ngayThuHoi:
        daCap && hienTruongThuHoi && tinhTrangThuHoi === 'DA_THU_HOI'
          ? hienTai.ngayThuHoi ?? ngayHienTaiIso
          : null,
      ghiChuThuHoi:
        daCap && hienTruongThuHoi && tinhTrangThuHoi !== 'CHUA_THU_HOI'
          ? hienTai.ghiChuThuHoi ?? null
          : null,
      ghiChu: ghiChu.trim() || null,
    };

    if (hienTai.daCap && !daCap) {
      setPayloadChoGoCapPhat(payload);
      return;
    }

    await thucHienLuu(payload);
  };

  const thucHienLuu = async (payload: LuuDichVuNhanVienDto) => {
    try {
      await onLuu(nhanVien.id, dinhNghia.id, payload);
      daLuuHoacHuyRef.current = true;
      xoaBanNhapForm(draftKey);
      setPayloadChoGoCapPhat(null);
      onDong();
    } catch {
      setPayloadChoGoCapPhat(null);
      // Lỗi đã được parent / toast hoặc loiServer xử lý — giữ nguyên dữ liệu form
    }
  };

  return (
    <>
      <form
        onSubmit={(e) => void xuLySubmit(e)}
        noValidate
        className="relative flex min-h-0 flex-1 flex-col overflow-hidden"
      >
      <div className="mac-scroll-clean min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-3.5 pb-[72px] pt-[54px] [scroll-padding-bottom:80px] [scroll-padding-top:62px] sm:px-4">
        <AnimatedErrorBanner loi={loiServer} />

        {daKhoiPhucBanNhap ? (
          <div
            role="status"
            className="flex items-center justify-between gap-2 rounded-[var(--radius-item)] bg-[var(--primary-soft)] px-3.5 py-2 text-[length:var(--text-caption)] text-[var(--primary)]"
          >
            <span className="min-w-0 font-medium">
              Đang tiếp tục nội dung bạn đã nhập trước đó
            </span>
            <button
              type="button"
              onClick={xuLyXoaBanNhap}
              className="shrink-0 cursor-pointer rounded-[var(--radius-pill)] px-2.5 py-1 font-semibold transition-colors [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--primary-soft-hover)] focus-visible:outline-2 focus-visible:outline-[var(--primary)]"
            >
              Xóa nháp
            </button>
          </div>
        ) : null}

        {/* Thẻ tóm tắt thông tin nhân viên đồng bộ với hộp thoại Đánh dấu nghỉ việc */}
        <div className="mac-inset flex items-center gap-3.5 p-4">
          <MyDncAppIcon id="nhan-vien" size={44} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[length:var(--text-subheading)] font-semibold leading-snug text-[var(--text-primary)]">
              {nhanVien.hoTen}
            </p>
            <div className="mt-0.5 flex min-w-0 items-center gap-2 text-[length:var(--text-label)] text-[var(--text-primary)] opacity-65">
              <span className="shrink-0 font-mono tabular-nums">{nhanVien.maNhanVien}</span>
              <span aria-hidden="true" className="h-3 w-px shrink-0 bg-[var(--border-strong)]" />
              <span className="truncate">{nhanVien.khoaPhong}</span>
            </div>
          </div>
        </div>

        <FormSection data-disclosure-card="true" tieuDe="Thông tin cấp phát & sử dụng" className="space-y-0">
          <div className="pt-4">
          {dangCapLanDau ? (
            <FormField nhan="Trạng thái kích hoạt">
              <MacSelect
                value={daKichHoat ? 'DA_KICH_HOAT' : 'CHUA_KICH_HOAT'}
                searchable={false}
                className="w-full"
                onChange={(val) => setDaKichHoat(val === 'DA_KICH_HOAT')}
                options={[
                  { value: 'DA_KICH_HOAT', label: 'Đã kích hoạt' },
                  { value: 'CHUA_KICH_HOAT', label: 'Chưa kích hoạt' },
                ]}
                ariaLabel="Chọn trạng thái kích hoạt"
              />
            </FormField>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <FormField nhan="Tình trạng cấp phát">
                <MacSelect
                  value={daCap ? 'DA_CAP' : 'CHUA_CAP'}
                  searchable={false}
                  className="w-full"
                  onChange={(val) => {
                    const nextDaCap = val === 'DA_CAP';
                    setDaCap(nextDaCap);
                    if (!nextDaCap) {
                      setDaKichHoat(false);
                      setTinhTrangThuHoi('KHONG_AP_DUNG');
                      setLoi({ truong: {} });
                    } else if (tinhTrangThuHoi === 'KHONG_AP_DUNG') {
                      setTinhTrangThuHoi('CHUA_THU_HOI');
                      if (!ngayCap) setNgayCap(ngayHienTaiIso);
                      if (!thongTinQuanLy.trim() && macDinhCapMoi.thongTinQuanLy) {
                        setThongTinQuanLy(macDinhCapMoi.thongTinQuanLy);
                        const trung = kiemTraTrungTaiKhoan(macDinhCapMoi.thongTinQuanLy);
                        if (trung) {
                          setLoi((prev) => ({
                            ...prev,
                            thongTinQuanLy: taoThongDiepTrung(macDinhCapMoi.thongTinQuanLy, trung),
                          }));
                        }
                      }
                      if (!nguoiPhuTrach.trim() && macDinhCapMoi.nguoiPhuTrach) {
                        setNguoiPhuTrach(macDinhCapMoi.nguoiPhuTrach);
                      }
                      if (!emailThongBaoRaw.trim() && gmailDuocCap) {
                        setEmailThongBaoRaw(gmailDuocCap);
                      }
                    }
                  }}
                  options={[
                    { value: 'DA_CAP', label: 'Đã cấp' },
                    { value: 'CHUA_CAP', label: 'Chưa cấp' },
                  ]}
                  ariaLabel="Chọn tình trạng cấp phát"
                />
              </FormField>

              <FormField nhan="Trạng thái kích hoạt">
                <MacSelect
                  value={daKichHoat ? 'DA_KICH_HOAT' : 'CHUA_KICH_HOAT'}
                  searchable={false}
                  className="w-full"
                  disabled={!daCap}
                  onChange={(val) => setDaKichHoat(val === 'DA_KICH_HOAT')}
                  options={[
                    { value: 'DA_KICH_HOAT', label: 'Đã kích hoạt' },
                    { value: 'CHUA_KICH_HOAT', label: 'Chưa kích hoạt' },
                  ]}
                  ariaLabel="Chọn trạng thái kích hoạt"
                />
              </FormField>
            </div>
          )}

          </div>

          <MacFluidDisclosure
            open={daCap}
            contentClassName="space-y-4 pt-4"
            clipRadius="var(--radius-field)"
          >
            <div>
                <FormField
                  nhan={dinhNghia.nhanThongTinChinh}
                  phuNhan="Không bắt buộc"
                  htmlFor="dv-thong-tin-chinh"
                  loi={loi.thongTinQuanLy}
                  loiId="dv-thong-tin-chinh-loi"
                >
                  <Input
                    ref={thongTinRef}
                    id="dv-thong-tin-chinh"
                    value={thongTinQuanLy}
                    placeholder={
                      dinhNghia.placeholderThongTinChinh ||
                      `Nhập ${dinhNghia.nhanThongTinChinh.toLowerCase()}...`
                    }
                    aria-invalid={Boolean(loi.thongTinQuanLy) || undefined}
                    aria-describedby={loi.thongTinQuanLy ? 'dv-thong-tin-chinh-loi' : undefined}
                    onChange={(e) => {
                      setThongTinQuanLy(e.target.value);
                      if (loi.thongTinQuanLy) {
                        setLoi((prev) => ({ ...prev, thongTinQuanLy: undefined }));
                      }
                    }}
                    onBlur={() => {
                      const res = kiemTraHopLe();
                      setLoi((prev) => ({ ...prev, thongTinQuanLy: res.thongTinQuanLy }));
                    }}
                  />
                </FormField>
                {loi.thongTinQuanLy && goiYKhongTrung ? (
                  <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[length:var(--text-caption)]">
                    <span className="text-[var(--text-primary)] opacity-75">Gợi ý chưa trùng:</span>
                    <button
                      type="button"
                      onClick={() => {
                        setThongTinQuanLy(goiYKhongTrung);
                        setLoi((prev) => ({ ...prev, thongTinQuanLy: undefined }));
                        thongTinRef.current?.focus();
                      }}
                      className="cursor-pointer font-mono font-medium text-[var(--primary)] hover:underline focus-visible:outline-2 focus-visible:outline-[var(--primary)]"
                    >
                      {goiYKhongTrung}
                    </button>
                  </div>
                ) : !dangCapLanDau &&
                  daCap &&
                  !thongTinQuanLy.trim() &&
                  macDinhCapMoi.thongTinQuanLy ? (
                  <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[length:var(--text-caption)]">
                    <span className="text-[var(--text-primary)] opacity-75">Gợi ý theo họ tên:</span>
                    <button
                      type="button"
                      onClick={() => {
                        const val = macDinhCapMoi.thongTinQuanLy;
                        setThongTinQuanLy(val);
                        const trung = kiemTraTrungTaiKhoan(val);
                        setLoi((prev) => ({
                          ...prev,
                          thongTinQuanLy: trung ? taoThongDiepTrung(val, trung) : undefined,
                        }));
                        thongTinRef.current?.focus();
                      }}
                      className="cursor-pointer font-mono font-medium text-[var(--primary)] hover:underline focus-visible:outline-2 focus-visible:outline-[var(--primary)]"
                    >
                      {macDinhCapMoi.thongTinQuanLy}
                    </button>
                  </div>
                ) : null}
              </div>

              {/* Trường tùy chỉnh theo cấu hình danh mục (trường đơn hoặc lẻ cuối dàn full) */}
              {dinhNghia.truongThongTin.length > 0 ? (
                <div
                  className={cn(
                    'grid grid-cols-1 gap-3',
                    dinhNghia.truongThongTin.length > 1 && 'sm:grid-cols-2',
                  )}
                >
                  {dinhNghia.truongThongTin.map((tr, idx) => {
                    const laTruongLeCuoi =
                      dinhNghia.truongThongTin.length > 1 &&
                      dinhNghia.truongThongTin.length % 2 === 1 &&
                      idx === dinhNghia.truongThongTin.length - 1;
                    const errTruong = loi.truong[tr.maTruong];
                    const errId = `dv-truong-${tr.maTruong}-loi`;
                    const fieldId = `dv-truong-${tr.maTruong}`;

                    return (
                      <FormField
                        key={tr.id}
                        nhan={tr.nhan}
                        htmlFor={tr.loai === 'select' ? undefined : fieldId}
                        batBuoc={tr.batBuoc}
                        loi={errTruong}
                        loiId={errId}
                        className={laTruongLeCuoi ? 'sm:col-span-2' : undefined}
                      >
                        {tr.loai === 'select' && tr.tuyChon && tr.tuyChon.length > 0 ? (
                          <div
                            ref={(el) => {
                              truongRefs.current[tr.maTruong] = el;
                            }}
                            tabIndex={-1}
                            className="outline-none"
                          >
                            <MacSelect
                              value={giaTriTruong[tr.maTruong] ?? ''}
                              placeholder={`Chọn ${tr.nhan.toLowerCase()}...`}
                              searchable={false}
                              className="w-full"
                              onChange={(val) => {
                                const nextMap = { ...giaTriTruong, [tr.maTruong]: val };
                                setGiaTriTruong(nextMap);
                                if (errTruong) {
                                  const err = kiemTraMotTruongTuyChinh(tr.maTruong, nextMap);
                                  setLoi((prev) => {
                                    const nextT = { ...prev.truong };
                                    if (err) nextT[tr.maTruong] = err;
                                    else delete nextT[tr.maTruong];
                                    return { ...prev, truong: nextT };
                                  });
                                }
                              }}
                              options={tr.tuyChon.map((opt) => ({ value: opt, label: opt }))}
                              ariaLabel={tr.nhan}
                            />
                          </div>
                        ) : tr.loai === 'date' ? (
                          <MacDatePicker
                            ref={(el) => {
                              truongRefs.current[tr.maTruong] = el;
                            }}
                            id={fieldId}
                            value={giaTriTruong[tr.maTruong] ?? ''}
                            allowClear
                            ariaLabel={tr.nhan}
                            aria-invalid={Boolean(errTruong) || undefined}
                            aria-describedby={errTruong ? errId : undefined}
                            onChange={(iso) => {
                              const nextMap = { ...giaTriTruong, [tr.maTruong]: iso };
                              setGiaTriTruong(nextMap);
                              if (errTruong) {
                                const err = kiemTraMotTruongTuyChinh(tr.maTruong, nextMap);
                                setLoi((prev) => {
                                  const nextT = { ...prev.truong };
                                  if (err) nextT[tr.maTruong] = err;
                                  else delete nextT[tr.maTruong];
                                  return { ...prev, truong: nextT };
                                });
                              }
                            }}
                            onBlur={() => {
                              const err = kiemTraMotTruongTuyChinh(tr.maTruong, giaTriTruong);
                              setLoi((prev) => {
                                const nextT = { ...prev.truong };
                                if (err) nextT[tr.maTruong] = err;
                                else delete nextT[tr.maTruong];
                                return { ...prev, truong: nextT };
                              });
                            }}
                          />
                        ) : (
                          <MacSuggestInput
                            ref={(el) => {
                              truongRefs.current[tr.maTruong] = el;
                            }}
                            id={fieldId}
                            suggestions={goiYTruongDongMap.get(tr.maTruong) ?? []}
                            ariaLabelSuggestions={`Gợi ý ${tr.nhan.toLowerCase()}`}
                            kieuNhap={
                              tr.loai === 'number'
                                ? 'so-thap-phan'
                                : tr.loai === 'email'
                                  ? 'email'
                                  : undefined
                            }
                            type={
                              tr.loai === 'email'
                                ? 'email'
                                : tr.loai === 'url'
                                  ? 'url'
                                  : 'text'
                            }
                            value={giaTriTruong[tr.maTruong] ?? ''}
                            placeholder={tr.placeholder ?? `Nhập ${tr.nhan.toLowerCase()}...`}
                            aria-invalid={Boolean(errTruong) || undefined}
                            aria-describedby={errTruong ? errId : undefined}
                            onChange={(val) => {
                              const nextMap = { ...giaTriTruong, [tr.maTruong]: val };
                              setGiaTriTruong(nextMap);
                              if (errTruong) {
                                setLoi((prev) => {
                                  const nextT = { ...prev.truong };
                                  delete nextT[tr.maTruong];
                                  return { ...prev, truong: nextT };
                                });
                              }
                            }}
                            onBlur={() => {
                              const err = kiemTraMotTruongTuyChinh(tr.maTruong, giaTriTruong);
                              setLoi((prev) => {
                                const nextT = { ...prev.truong };
                                if (err) nextT[tr.maTruong] = err;
                                else delete nextT[tr.maTruong];
                                return { ...prev, truong: nextT };
                              });
                            }}
                          />
                        )}
                      </FormField>
                    );
                  })}
                </div>
              ) : null}
          </MacFluidDisclosure>
        </FormSection>

        <MacFluidSwap
          activeKey={daCap ? 'da-cap' : 'chua-cap'}
          clipRadius="18px"
          renderView={(viewKey) =>
            viewKey === 'da-cap' ? (
          <FormSection
            tieuDe="Thời hạn & phụ trách"
            hanhDong={
              <div className="flex flex-wrap items-center gap-0.5">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="min-h-[28px] px-2 text-[length:var(--text-caption)] text-[var(--primary)] md:min-h-[28px]"
                  onClick={() => {
                    const goc =
                      ngayHetHan && ngayHetHan > ngayHienTaiIso ? ngayHetHan : ngayHienTaiIso;
                    setNgayHetHan(congNamIso(goc, 1));
                    setLoi((prev) => ({ ...prev, ngayHetHan: undefined }));
                  }}
                >
                  +1 năm
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="min-h-[28px] px-2 text-[length:var(--text-caption)] text-[var(--primary)] md:min-h-[28px]"
                  onClick={() => {
                    const goc =
                      ngayHetHan && ngayHetHan > ngayHienTaiIso ? ngayHetHan : ngayHienTaiIso;
                    setNgayHetHan(congNamIso(goc, 2));
                    setLoi((prev) => ({ ...prev, ngayHetHan: undefined }));
                  }}
                >
                  +2 năm
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="min-h-[28px] px-2 text-[length:var(--text-caption)] opacity-75 md:min-h-[28px]"
                  onClick={() => {
                    setNgayHetHan('');
                    setLoi((prev) => ({ ...prev, ngayHetHan: undefined }));
                  }}
                >
                  Không thời hạn
                </Button>
              </div>
            }
          >
            <div className="grid grid-cols-1 items-start gap-3 sm:grid-cols-2">
              <FormField nhan="Ngày bắt đầu sử dụng" htmlFor="dv-ngay-cap">
                <MacDatePicker
                  id="dv-ngay-cap"
                  value={ngayCap}
                  ariaLabel="Chọn ngày bắt đầu sử dụng dịch vụ"
                  onChange={(nextIso) => {
                    setNgayCap(nextIso);
                    if (loi.ngayHetHan) {
                      const res = kiemTraHopLe({ ngayCap: nextIso });
                      setLoi((prev) => ({ ...prev, ngayHetHan: res.ngayHetHan }));
                    }
                  }}
                />
              </FormField>

              <FormField
                nhan="Ngày hết hạn"
                htmlFor="dv-ngay-het-han"
                loi={loi.ngayHetHan}
                loiId="dv-ngay-het-han-loi"
              >
                <MacDatePicker
                  ref={ngayHetHanRef}
                  id="dv-ngay-het-han"
                  value={ngayHetHan}
                  placeholder="Không thời hạn"
                  allowClear
                  align="end"
                  ariaLabel="Chọn ngày hết hạn dịch vụ"
                  aria-invalid={Boolean(loi.ngayHetHan) || undefined}
                  aria-describedby={loi.ngayHetHan ? 'dv-ngay-het-han-loi' : undefined}
                  onChange={(nextIso) => {
                    setNgayHetHan(nextIso);
                    const res = kiemTraHopLe({ ngayHetHan: nextIso });
                    setLoi((prev) => ({ ...prev, ngayHetHan: res.ngayHetHan }));
                  }}
                  onBlur={() => {
                    const res = kiemTraHopLe();
                    setLoi((prev) => ({ ...prev, ngayHetHan: res.ngayHetHan }));
                  }}
                />
              </FormField>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <FormField nhan="Người phụ trách" htmlFor="dv-phu-trach">
                <MacSuggestInput
                  id="dv-phu-trach"
                  value={nguoiPhuTrach}
                  suggestions={goiYNguoiPhuTrach}
                  ariaLabelSuggestions="Gợi ý người phụ trách"
                  placeholder="Nhập họ tên người phụ trách"
                  onChange={setNguoiPhuTrach}
                />
              </FormField>

              <FormField
                nhan="Email nhận nhắc hạn"
                htmlFor="dv-email-nhac"
                loi={loi.emailThongBao}
                loiId="dv-email-nhac-loi"
              >
                <MacSuggestInput
                  ref={emailRef}
                  id="dv-email-nhac"
                  value={emailThongBaoRaw}
                  suggestions={goiYEmailNhacHan}
                  ariaLabelSuggestions="Gợi ý email nhận nhắc hạn"
                  placeholder={
                    gmailDuocCap
                      ? `Mặc định: ${gmailDuocCap}`
                      : 'Nhập email, phân tách bằng dấu phẩy'
                  }
                  aria-invalid={Boolean(loi.emailThongBao) || undefined}
                  aria-describedby={loi.emailThongBao ? 'dv-email-nhac-loi' : undefined}
                  onChange={(val) => {
                    setEmailThongBaoRaw(val);
                    if (loi.emailThongBao) {
                      setLoi((prev) => ({ ...prev, emailThongBao: undefined }));
                    }
                  }}
                  onBlur={() => {
                    let nextRaw = emailThongBaoRaw;
                    if (!nextRaw.trim() && gmailDuocCap) {
                      nextRaw = gmailDuocCap;
                      setEmailThongBaoRaw(gmailDuocCap);
                    }
                    const res = kiemTraHopLe({ emailThongBaoRaw: nextRaw });
                    setLoi((prev) => ({ ...prev, emailThongBao: res.emailThongBao }));
                  }}
                />
              </FormField>
            </div>

            {hienTruongThuHoi ? (
              <FormField nhan="Tình trạng thu hồi">
                <MacSelect
                  value={tinhTrangThuHoi === 'KHONG_AP_DUNG' ? 'CHUA_THU_HOI' : tinhTrangThuHoi}
                  searchable={false}
                  className="w-full"
                  onChange={(val) => setTinhTrangThuHoi(val as TinhTrangThuHoi)}
                  options={[
                    { value: 'CHUA_THU_HOI', label: NHAN_TINH_TRANG_THU_HOI.CHUA_THU_HOI },
                    { value: 'DANG_THU_HOI', label: NHAN_TINH_TRANG_THU_HOI.DANG_THU_HOI },
                    { value: 'DA_THU_HOI', label: NHAN_TINH_TRANG_THU_HOI.DA_THU_HOI },
                  ]}
                  ariaLabel="Chọn tình trạng thu hồi"
                />
              </FormField>
            ) : null}

            <FormField nhan="Ghi chú" htmlFor="dv-ghi-chu">
              <Textarea
                id="dv-ghi-chu"
                rows={2}
                value={ghiChu}
                placeholder="Ghi chú về gia hạn, thiết bị hoặc thu hồi..."
                onChange={(e) => setGhiChu(e.target.value)}
              />
            </FormField>
          </FormSection>
            ) : (
          <FormSection tieuDe="Ghi chú">
            <FormField nhan="Ghi chú" htmlFor="dv-ghi-chu">
              <Textarea
                id="dv-ghi-chu"
                rows={2}
                value={ghiChu}
                placeholder="Lý do chưa cấp hoặc kế hoạch cấp phát..."
                onChange={(e) => setGhiChu(e.target.value)}
              />
            </FormField>
          </FormSection>
            )
          }
        />

        {hienTai.lichSuGiaHan.length > 0 ? (
          <FormSection tieuDe={`Lịch sử gia hạn (${dinhDangSo(hienTai.lichSuGiaHan.length)})`}>
            <div className="divide-y divide-[var(--border)] text-[length:var(--text-caption)]">
              {hienTai.lichSuGiaHan.map((ls) => (
                <div
                  key={ls.id}
                  className="flex items-start justify-between gap-2 py-2 first:pt-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <p className="font-medium text-[var(--text-primary)] tabular-nums">
                      {dinhDangNgayIso(ls.hanCu)} → {dinhDangNgayIso(ls.hanMoi)}
                    </p>
                    {ls.ghiChu ? (
                      <p className="mt-0.5 text-[var(--text-primary)] opacity-75">{ls.ghiChu}</p>
                    ) : null}
                  </div>
                  <div className="shrink-0 text-right text-[var(--text-primary)] opacity-75 tabular-nums">
                    <p>{dinhDangNgayIso(ls.ngayGiaHan)}</p>
                    <p>{chuanHoaTenNguoiDung(ls.nguoiThucHien)}</p>
                  </div>
                </div>
              ))}
            </div>
          </FormSection>
        ) : null}
      </div>

      <DialogScrollEdge viTri="bottom" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 px-3.5 pb-3.5 pt-4 sm:px-4">
        <FormActions className="pointer-events-auto gap-2 pt-0">
          <Button
            type="button"
            variant="control"
            disabled={dangLuu}
            onClick={xuLyHuyVaXoaNhap}
            className="min-w-[80px] font-medium"
          >
            Hủy
          </Button>
          <Button
            type="submit"
            variant="primary"
            dangTai={dangLuu}
            className="min-w-[116px]">
            {dangCapLanDau ? 'Cấp dịch vụ' : 'Lưu thay đổi'}
          </Button>
        </FormActions>
      </div>
    </form>

      <ConfirmDestructiveDialog
        open={Boolean(payloadChoGoCapPhat)}
        onOpenChange={(next) => {
          if (!next && !dangLuu) setPayloadChoGoCapPhat(null);
        }}
        bieuTuong="thu-hoi-dich-vu"
        tieuDe={`Gỡ ${dinhNghia.tenDichVu}?`}
        moTa={`Chuyển dịch vụ của ${nhanVien.hoTen} về chưa cấp và xóa thông tin liên quan.`}
        nhanXacNhan="Gỡ cấp phát"
        bienThe="destructive"
        dangXuLy={dangLuu}
        onConfirm={() => {
          if (!payloadChoGoCapPhat) return;
          void thucHienLuu(payloadChoGoCapPhat);
        }}
      />
    </>
  );
}

export function DichVuFormDialog({
  open,
  onOpenChange,
  nhanVien,
  dinhNghia,
  danhMucMap,
  danhSachNhanVien,
  dichVuHeThongList,
  emailNhacHanMacDinh,
  ngayHienTaiIso,
  dangLuu = false,
  loiServer,
  onLuu,
}: DichVuFormDialogProps) {
  const latchedNv = useDialogValue(nhanVien, open);
  const latchedDm = useDialogValue(dinhNghia, open);
  const sessionKey = useDialogSessionKey(
    open,
    latchedNv && latchedDm ? `${latchedNv.id}-${latchedDm.id}` : null,
  );
  const dangCapLanDau = Boolean(
    latchedNv && latchedDm && !latchedNv.dichVu[latchedDm.id]?.daCap,
  );
  const tieuDe = latchedDm
    ? dangCapLanDau
      ? `Cấp ${latchedDm.tenDichVu}`
      : `Cập nhật ${latchedDm.tenDichVu}`
    : 'Cập nhật dịch vụ';
  const moTa =
    latchedNv && latchedDm
      ? `${latchedNv.hoTen} (${latchedNv.maNhanVien}) · ${latchedDm.tenDichVu}`
      : 'Cập nhật trạng thái cấp phát, kích hoạt và thời hạn dịch vụ.';

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (dangLuu) return;
        onOpenChange(nextOpen);
      }}
    >
      <DialogContent
        choPhepThuKhiDangNhap
        onOpenAutoFocus={(e) => {
          e.preventDefault();
          (e.currentTarget as HTMLElement).focus();
        }}
        className="relative flex max-w-[580px] flex-col overflow-hidden p-0"
      >
        <DialogScrollEdge viTri="top" />
        <DialogHeader className="pointer-events-none absolute inset-x-0 top-0 z-20 mb-0 px-4 pb-2 pt-3.5 pr-12 sm:px-4 sm:pt-3.5 sm:pr-12">
          <DialogTitle className="truncate">{tieuDe}</DialogTitle>
          <DialogDescription className="sr-only">{moTa}</DialogDescription>
        </DialogHeader>

        {latchedNv && latchedDm ? (
          <DichVuFormNoiDung
            key={sessionKey}
            nhanVien={latchedNv}
            dinhNghia={latchedDm}
            danhMucMap={danhMucMap}
            danhSachNhanVien={danhSachNhanVien}
            dichVuHeThongList={dichVuHeThongList}
            emailNhacHanMacDinh={emailNhacHanMacDinh}
            ngayHienTaiIso={ngayHienTaiIso}
            dangLuu={dangLuu}
            loiServer={loiServer}
            onDong={() => onOpenChange(false)}
            onLuu={onLuu}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

/* ============================================================================
 * 2. Hộp thoại thêm / chỉnh sửa hồ sơ nhân viên (hỗ trợ prefill từ QR CCCD)
 * ============================================================================ */

export type KhoaPhongLuaChon = Pick<KhoaPhongNode, 'id' | 'tenKhoaPhong'> & {
  maKhoaPhong?: string;
};

export interface NhanVienFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  chinhSua?: NhanVienDichVu | null;
  duLieuQr?: KetQuaPhanTichQrCccd | null;
  khoaPhongList: ReadonlyArray<KhoaPhongLuaChon>;
  danhSachHienCo: ReadonlyArray<NhanVienDichVu>;
  dangLuu?: boolean;
  loiServer?: string | null;
  onLuu: (payload: {
    id?: string;
    body: TaoNhanVienDichVuDto | CapNhatNhanVienDichVuDto;
  }) => Promise<void> | void;
}

function chuanHoaGioiTinhTuQr(raw: string | undefined): GioiTinhNhanVien | null {
  if (!raw) return null;
  const norm = boDauTiengViet(raw);
  if (norm === 'nam') return 'Nam';
  if (norm === 'nu') return 'Nữ';
  if (norm === 'khac') return 'Khác';
  return null;
}

const GIA_TRI_KHOA_KHAC = '__KHOA_HIEN_TAI__';

function NhanVienFormNoiDung({
  chinhSua,
  duLieuQr,
  khoaPhongList,
  danhSachHienCo,
  dangLuu = false,
  loiServer,
  onDong,
  onLuu,
}: {
  chinhSua: NhanVienDichVu | null;
  duLieuQr: KetQuaPhanTichQrCccd | null;
  khoaPhongList: ReadonlyArray<KhoaPhongLuaChon>;
  danhSachHienCo: ReadonlyArray<NhanVienDichVu>;
  dangLuu?: boolean;
  loiServer?: string | null;
  onDong: () => void;
  onLuu: (payload: {
    id?: string;
    body: TaoNhanVienDichVuDto | CapNhatNhanVienDichVuDto;
  }) => Promise<void> | void;
}) {
  const isEdit = Boolean(chinhSua);

  const khoaBanDau = useMemo(() => {
    if (!chinhSua) return { id: '', ten: '' };
    if (chinhSua.khoaPhongId && khoaPhongList.some((k) => k.id === chinhSua.khoaPhongId)) {
      const kp = khoaPhongList.find((k) => k.id === chinhSua.khoaPhongId)!;
      return { id: kp.id, ten: kp.tenKhoaPhong };
    }
    const norm = boDauTiengViet(chinhSua.khoaPhong);
    const khopTen = khoaPhongList.find((k) => boDauTiengViet(k.tenKhoaPhong) === norm);
    if (khopTen) {
      return { id: khopTen.id, ten: khopTen.tenKhoaPhong };
    }
    if (khoaPhongList.length > 0 && chinhSua.khoaPhong.trim()) {
      return { id: GIA_TRI_KHOA_KHAC, ten: chinhSua.khoaPhong.trim() };
    }
    return { id: '', ten: chinhSua.khoaPhong.trim() };
  }, [chinhSua, khoaPhongList]);

  const [draftKey] = useState(() =>
    chinhSua
      ? `nhan-vien:real:sua:${chinhSua.id}`
      : duLieuQr
        ? `nhan-vien:real:qr:${duLieuQr.soCccd}`
        : 'nhan-vien:real:them',
  );
  interface DraftNhanVien {
    maNhanVien: string;
    soCccd: string;
    hoTen: string;
    khoaPhongId: string;
    tenKhoaPhong: string;
    chucDanh: string;
    soDienThoai: string;
  }
  const [banNhapBanDau] = useState<DraftNhanVien | null>(
    () => docBanNhapForm<DraftNhanVien>(draftKey)?.data ?? null,
  );
  const [daKhoiPhucBanNhap, setDaKhoiPhucBanNhap] = useState(() => Boolean(banNhapBanDau));

  const [maNhanVienMacDinh] = useState(
    () => chinhSua?.maNhanVien ?? taoMaNhanVienTiepTheo(danhSachHienCo),
  );
  const baselineDraft = useMemo<DraftNhanVien>(
    () => ({
      maNhanVien: maNhanVienMacDinh,
      soCccd: chinhSua?.soCccd ?? duLieuQr?.soCccd ?? '',
      hoTen: chinhSua?.hoTen ?? duLieuQr?.hoTen ?? '',
      khoaPhongId: khoaBanDau.id,
      tenKhoaPhong: khoaBanDau.ten,
      chucDanh: chinhSua?.chucDanh ?? '',
      soDienThoai: (chinhSua?.soDienThoai ?? '').replace(/\D/g, '').slice(0, 11),
    }),
    [chinhSua, duLieuQr, khoaBanDau, maNhanVienMacDinh],
  );
  const baselineJson = useMemo(() => JSON.stringify(baselineDraft), [baselineDraft]);

  const [maNhanVien, setMaNhanVien] = useState(
    () => banNhapBanDau?.maNhanVien ?? baselineDraft.maNhanVien,
  );
  const [soCccd, setSoCccd] = useState(() => banNhapBanDau?.soCccd ?? baselineDraft.soCccd);
  const [hoTen, setHoTen] = useState(() => banNhapBanDau?.hoTen ?? baselineDraft.hoTen);
  const [khoaPhongId, setKhoaPhongId] = useState<string>(
    () => banNhapBanDau?.khoaPhongId ?? baselineDraft.khoaPhongId,
  );
  const [tenKhoaPhong, setTenKhoaPhong] = useState<string>(
    () => banNhapBanDau?.tenKhoaPhong ?? baselineDraft.tenKhoaPhong,
  );
  const [chucDanh, setChucDanh] = useState<string>(
    () => banNhapBanDau?.chucDanh ?? baselineDraft.chucDanh,
  );
  const [soDienThoai, setSoDienThoai] = useState<string>(
    () => banNhapBanDau?.soDienThoai ?? baselineDraft.soDienThoai,
  );

  const daLuuHoacHuyRef = useRef(false);
  const currentDraft = useMemo<DraftNhanVien>(
    () => ({
      maNhanVien,
      soCccd,
      hoTen,
      khoaPhongId,
      tenKhoaPhong,
      chucDanh,
      soDienThoai,
    }),
    [chucDanh, hoTen, khoaPhongId, maNhanVien, soCccd, soDienThoai, tenKhoaPhong],
  );
  const currentDraftRef = useRef(currentDraft);
  const baselineJsonRef = useRef(baselineJson);
  useEffect(() => {
    currentDraftRef.current = currentDraft;
    baselineJsonRef.current = baselineJson;
  }, [baselineJson, currentDraft]);

  useEffect(() => {
    if (daLuuHoacHuyRef.current) return;
    const snapJson = JSON.stringify(currentDraft);
    const timer = window.setTimeout(() => {
      if (daLuuHoacHuyRef.current) return;
      if (snapJson === baselineJson) {
        xoaBanNhapForm(draftKey);
      } else {
        luuBanNhapForm(draftKey, currentDraft);
      }
    }, 150);
    return () => window.clearTimeout(timer);
  }, [baselineJson, currentDraft, draftKey]);

  useEffect(() => {
    return () => {
      if (daLuuHoacHuyRef.current) return;
      const latest = currentDraftRef.current;
      if (JSON.stringify(latest) === baselineJsonRef.current) {
        xoaBanNhapForm(draftKey);
      } else {
        luuBanNhapForm(draftKey, latest);
      }
    };
  }, [draftKey]);

  const xuLyHuyVaXoaNhap = useCallback(() => {
    daLuuHoacHuyRef.current = true;
    xoaBanNhapForm(draftKey);
    onDong();
  }, [draftKey, onDong]);

  const goiYChucDanh = useMemo(
    () => taoGoiYChucDanh(danhSachHienCo),
    [danhSachHienCo],
  );
  const [loi, setLoi] = useState<{
    maNhanVien?: string;
    soCccd?: string;
    hoTen?: string;
    khoaPhong?: string;
    soDienThoai?: string;
  }>({});

  const xuLyXoaBanNhap = useCallback(() => {
    xoaBanNhapForm(draftKey);
    setDaKhoiPhucBanNhap(false);
    setMaNhanVien(baselineDraft.maNhanVien);
    setSoCccd(baselineDraft.soCccd);
    setHoTen(baselineDraft.hoTen);
    setKhoaPhongId(baselineDraft.khoaPhongId);
    setTenKhoaPhong(baselineDraft.tenKhoaPhong);
    setChucDanh(baselineDraft.chucDanh);
    setSoDienThoai(baselineDraft.soDienThoai);
    setLoi({});
  }, [baselineDraft, draftKey]);

  const maNvRef = useRef<HTMLInputElement | null>(null);
  const cccdRef = useRef<HTMLInputElement | null>(null);
  const hoTenRef = useRef<HTMLInputElement | null>(null);
  const khoaPhongRef = useRef<HTMLDivElement | null>(null);
  const tenKhoaInputRef = useRef<HTMLInputElement | null>(null);
  const sdtRef = useRef<HTMLInputElement | null>(null);

  const tuyChonKhoaPhong = useMemo(() => {
    const list = khoaPhongList.map((kp) => ({
      value: kp.id,
      label: kp.tenKhoaPhong,
    }));
    if (khoaBanDau.id === GIA_TRI_KHOA_KHAC && khoaBanDau.ten) {
      return [{ value: GIA_TRI_KHOA_KHAC, label: khoaBanDau.ten }, ...list];
    }
    return list;
  }, [khoaPhongList, khoaBanDau]);

  const kiemTra = (overrides?: {
    maNhanVien?: string;
    soCccd?: string;
    hoTen?: string;
    tenKhoaPhong?: string;
    soDienThoai?: string;
  }) => {
    const next: {
      maNhanVien?: string;
      soCccd?: string;
      hoTen?: string;
      khoaPhong?: string;
      soDienThoai?: string;
    } = {};

    const maClean = (overrides?.maNhanVien ?? maNhanVien).trim().toUpperCase();
    const cccdClean = (overrides?.soCccd ?? soCccd).replace(/\D/g, '');
    const hoTenClean = (overrides?.hoTen ?? hoTen).trim();
    const tenKhoaClean = (overrides?.tenKhoaPhong ?? tenKhoaPhong).trim();
    const sdtClean = (overrides?.soDienThoai ?? soDienThoai).replace(/\D/g, '');

    if (maClean.length < 2) {
      next.maNhanVien = 'Vui lòng nhập mã nhân viên (tối thiểu 2 ký tự).';
    } else if (
      danhSachHienCo.some(
        (n) => n.id !== chinhSua?.id && n.maNhanVien.toUpperCase() === maClean,
      )
    ) {
      next.maNhanVien = `Mã nhân viên ${maClean} đã tồn tại.`;
    }

    if (!/^\d{12}$/.test(cccdClean)) {
      next.soCccd = 'Số CCCD phải gồm đúng 12 chữ số.';
    } else if (
      danhSachHienCo.some((n) => n.id !== chinhSua?.id && n.soCccd === cccdClean)
    ) {
      next.soCccd = `Số CCCD ${cccdClean} đã thuộc nhân viên khác.`;
    }

    if (hoTenClean.length < 2) {
      next.hoTen = 'Vui lòng nhập họ và tên nhân viên.';
    }

    if (tenKhoaClean.length < 2) {
      next.khoaPhong =
        khoaPhongList.length > 0
          ? 'Vui lòng chọn khoa phòng.'
          : 'Vui lòng nhập tên khoa phòng.';
    }

    if (sdtClean && !/^\d{10,11}$/.test(sdtClean)) {
      next.soDienThoai = 'Số điện thoại phải gồm 10 hoặc 11 chữ số.';
    }

    return next;
  };

  const xuLySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (dangLuu) return;

    const nextLoi = kiemTra();
    setLoi(nextLoi);
    if (nextLoi.maNhanVien) {
      maNvRef.current?.focus();
      return;
    }
    if (nextLoi.soCccd) {
      cccdRef.current?.focus();
      return;
    }
    if (nextLoi.hoTen) {
      hoTenRef.current?.focus();
      return;
    }
    if (nextLoi.khoaPhong) {
      if (khoaPhongList.length > 0) {
        khoaPhongRef.current?.focus();
      } else {
        tenKhoaInputRef.current?.focus();
      }
      return;
    }
    if (nextLoi.soDienThoai) {
      sdtRef.current?.focus();
      return;
    }

    const maClean = maNhanVien.trim().toUpperCase();
    const cccdClean = soCccd.replace(/\D/g, '');
    const sdtClean = soDienThoai.replace(/\D/g, '').slice(0, 11);
    const resolvedKhoaId =
      khoaPhongId && khoaPhongId !== GIA_TRI_KHOA_KHAC ? khoaPhongId : null;

    const body: TaoNhanVienDichVuDto = {
      maNhanVien: maClean,
      hoTen: hoTen.trim(),
      soCccd: cccdClean,
      khoaPhongId: resolvedKhoaId,
      tenKhoaPhong: tenKhoaPhong.trim(),
      chucDanh: chucDanh.trim(),
      soDienThoai: sdtClean || null,
      ...(!isEdit && duLieuQr
        ? {
            ngaySinh: duLieuQr.ngaySinhIso ?? null,
            gioiTinh: chuanHoaGioiTinhTuQr(duLieuQr.gioiTinh),
          }
        : {}),
    };

    try {
      await onLuu({
        id: chinhSua?.id,
        body,
      });
      daLuuHoacHuyRef.current = true;
      xoaBanNhapForm(draftKey);
      onDong();
    } catch {
      // Lỗi đã được parent / toast hoặc loiServer hiển thị — giữ nguyên giá trị nhập
    }
  };

  return (
    <form
      onSubmit={(e) => void xuLySubmit(e)}
      noValidate
      className="relative flex min-h-0 flex-1 flex-col overflow-hidden"
    >
      <div className="mac-scroll-clean min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-3.5 pb-[72px] pt-[54px] [scroll-padding-bottom:80px] [scroll-padding-top:62px] sm:px-4">
        <AnimatedErrorBanner loi={loiServer} />

        {daKhoiPhucBanNhap ? (
          <div
            role="status"
            className="flex items-center justify-between gap-2 rounded-[var(--radius-item)] bg-[var(--primary-soft)] px-3.5 py-2 text-[length:var(--text-caption)] text-[var(--primary)]"
          >
            <span className="min-w-0 font-medium">
              Đang tiếp tục nội dung bạn đã nhập trước đó
            </span>
            <button
              type="button"
              onClick={xuLyXoaBanNhap}
              className="shrink-0 cursor-pointer rounded-[var(--radius-pill)] px-2.5 py-1 font-semibold transition-colors [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--primary-soft-hover)] focus-visible:outline-2 focus-visible:outline-[var(--primary)]"
            >
              Xóa nháp
            </button>
          </div>
        ) : null}

        <FormSection tieuDe="Thông tin nhân viên" batBuoc>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <FormField
              nhan="Mã nhân viên"
              htmlFor="nv-ma"
              batBuoc
              loi={loi.maNhanVien}
              loiId="nv-ma-loi"
            >
              <Input
                ref={maNvRef}
                id="nv-ma"
                value={maNhanVien}
                placeholder="Ví dụ: NV-0001"
                aria-invalid={Boolean(loi.maNhanVien) || undefined}
                aria-describedby={loi.maNhanVien ? 'nv-ma-loi' : undefined}
                onChange={(e) => {
                  setMaNhanVien(e.target.value);
                  if (loi.maNhanVien) setLoi((p) => ({ ...p, maNhanVien: undefined }));
                }}
                onBlur={() => setLoi((p) => ({ ...p, maNhanVien: kiemTra().maNhanVien }))}
              />
            </FormField>

            <FormField
              nhan="Số CCCD"
              htmlFor="nv-cccd"
              batBuoc
              loi={loi.soCccd}
              loiId="nv-cccd-loi"
            >
              <Input
                ref={cccdRef}
                id="nv-cccd"
                kieuNhap="chu-so"
                maxLength={12}
                value={soCccd}
                placeholder="12 chữ số CCCD"
                aria-invalid={Boolean(loi.soCccd) || undefined}
                aria-describedby={loi.soCccd ? 'nv-cccd-loi' : undefined}
                onChange={(e) => {
                  setSoCccd(e.target.value.replace(/\D/g, '').slice(0, 12));
                  if (loi.soCccd) setLoi((p) => ({ ...p, soCccd: undefined }));
                }}
                onBlur={() => setLoi((p) => ({ ...p, soCccd: kiemTra().soCccd }))}
              />
            </FormField>
          </div>

          <FormField
            nhan="Họ và tên"
            htmlFor="nv-ho-ten"
            batBuoc
            loi={loi.hoTen}
            loiId="nv-ho-ten-loi"
          >
            <Input
              ref={hoTenRef}
              id="nv-ho-ten"
              autoComplete="name"
              value={hoTen}
              placeholder="Nhập họ và tên nhân viên"
              aria-invalid={Boolean(loi.hoTen) || undefined}
              aria-describedby={loi.hoTen ? 'nv-ho-ten-loi' : undefined}
              onChange={(e) => {
                setHoTen(e.target.value);
                if (loi.hoTen) setLoi((p) => ({ ...p, hoTen: undefined }));
              }}
              onBlur={() => setLoi((p) => ({ ...p, hoTen: kiemTra().hoTen }))}
            />
          </FormField>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <FormField
              nhan="Khoa phòng"
              htmlFor={khoaPhongList.length === 0 ? 'nv-khoa-phong' : undefined}
              batBuoc
              loi={loi.khoaPhong}
              loiId="nv-khoa-phong-loi"
            >
              {khoaPhongList.length > 0 ? (
                <div ref={khoaPhongRef} tabIndex={-1} className="outline-none">
                  <MacSelect
                    value={khoaPhongId}
                    placeholder="Chọn khoa phòng..."
                    className="w-full"
                    onChange={(val) => {
                      setKhoaPhongId(val);
                      if (val === GIA_TRI_KHOA_KHAC) {
                        setTenKhoaPhong(khoaBanDau.ten);
                      } else {
                        const kp = khoaPhongList.find((k) => k.id === val);
                        setTenKhoaPhong(kp?.tenKhoaPhong ?? '');
                      }
                      if (loi.khoaPhong) setLoi((p) => ({ ...p, khoaPhong: undefined }));
                    }}
                    options={tuyChonKhoaPhong}
                    ariaLabel="Chọn khoa phòng"
                  />
                </div>
              ) : (
                <Input
                  ref={tenKhoaInputRef}
                  id="nv-khoa-phong"
                  value={tenKhoaPhong}
                  placeholder="Nhập tên khoa phòng"
                  aria-invalid={Boolean(loi.khoaPhong) || undefined}
                  aria-describedby={loi.khoaPhong ? 'nv-khoa-phong-loi' : undefined}
                  onChange={(e) => {
                    setTenKhoaPhong(e.target.value);
                    if (loi.khoaPhong) setLoi((p) => ({ ...p, khoaPhong: undefined }));
                  }}
                  onBlur={() => setLoi((p) => ({ ...p, khoaPhong: kiemTra().khoaPhong }))}
                />
              )}
            </FormField>

            <FormField nhan="Chức danh" htmlFor="nv-chuc-danh">
              <MacSuggestInput
                id="nv-chuc-danh"
                value={chucDanh}
                suggestions={goiYChucDanh}
                ariaLabelSuggestions="Gợi ý chức danh"
                placeholder="Ví dụ: Bác sĩ, Điều dưỡng..."
                onChange={setChucDanh}
              />
            </FormField>
          </div>

          <FormField
            nhan="Số điện thoại"
            htmlFor="nv-sdt"
            loi={loi.soDienThoai}
            loiId="nv-sdt-loi"
          >
            <Input
              ref={sdtRef}
              id="nv-sdt"
              kieuNhap="chu-so"
              autoComplete="tel"
              maxLength={11}
              value={soDienThoai}
              placeholder="Ví dụ: 0912345678"
              aria-invalid={Boolean(loi.soDienThoai) || undefined}
              aria-describedby={loi.soDienThoai ? 'nv-sdt-loi' : undefined}
              onChange={(e) => {
                setSoDienThoai(e.target.value.replace(/\D/g, '').slice(0, 11));
                if (loi.soDienThoai) setLoi((p) => ({ ...p, soDienThoai: undefined }));
              }}
              onBlur={() => setLoi((p) => ({ ...p, soDienThoai: kiemTra().soDienThoai }))}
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
            onClick={xuLyHuyVaXoaNhap}
            className="min-w-[80px] font-medium"
          >
            Hủy
          </Button>
          <Button
            type="submit"
            variant="primary"
            dangTai={dangLuu}
            className="min-w-[128px]">
            {isEdit ? 'Lưu thay đổi' : 'Thêm nhân viên'}
          </Button>
        </FormActions>
      </div>
    </form>
  );
}

export function NhanVienFormDialog({
  open,
  onOpenChange,
  chinhSua = null,
  duLieuQr = null,
  khoaPhongList,
  danhSachHienCo,
  dangLuu = false,
  loiServer,
  onLuu,
}: NhanVienFormDialogProps) {
  const latchedNv = useDialogValue(chinhSua, open);
  const latchedQr = useDialogValue(duLieuQr, open);
  const sessionKey = useDialogSessionKey(
    open,
    latchedNv ? `sua-${latchedNv.id}` : latchedQr ? `qr-${latchedQr.soCccd}` : 'them-nhan-vien',
  );

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (dangLuu) return;
        onOpenChange(nextOpen);
      }}
    >
      <DialogContent
        choPhepThuKhiDangNhap
        onOpenAutoFocus={(e) => {
          e.preventDefault();
          (e.currentTarget as HTMLElement).focus();
        }}
        className="relative flex max-w-[540px] flex-col overflow-hidden p-0"
      >
        <DialogScrollEdge viTri="top" />
        <DialogHeader className="pointer-events-none absolute inset-x-0 top-0 z-20 mb-0 px-4 pb-2 pt-3.5 pr-12 sm:px-4 sm:pt-3.5 sm:pr-12">
          <DialogTitle className="truncate">
            {latchedNv ? 'Chỉnh sửa hồ sơ nhân viên' : 'Thêm nhân viên'}
          </DialogTitle>
          <DialogDescription className="sr-only">
            {latchedNv
              ? `Cập nhật thông tin hồ sơ nhân viên ${latchedNv.hoTen} (${latchedNv.maNhanVien}).`
              : 'Thêm nhân viên để tra cứu, cấp phát và thu hồi dịch vụ.'}
          </DialogDescription>
        </DialogHeader>

        <NhanVienFormNoiDung
          key={sessionKey}
          chinhSua={latchedNv}
          duLieuQr={latchedQr}
          khoaPhongList={khoaPhongList}
          danhSachHienCo={danhSachHienCo}
          dangLuu={dangLuu}
          loiServer={loiServer}
          onDong={() => onOpenChange(false)}
          onLuu={onLuu}
        />
      </DialogContent>
    </Dialog>
  );
}

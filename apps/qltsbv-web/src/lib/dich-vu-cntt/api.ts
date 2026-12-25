'use client';

import type {
  BanGhiGuiGmailDto,
  CapNhatCauHinhNhacHanDto,
  CapNhatDanhMucDichVuDto,
  CapNhatDichVuHeThongDto,
  CapNhatHopDongDichVuDto,
  CapNhatNhanVienDichVuDto,
  CapNhatSmtpDto,
  CapNhatThuHoiDichVuDto,
  CauHinhNhacHanDto,
  DanhDauNghiViecDto,
  DichVuCnttTongHopDto,
  DichVuHeThongDto,
  DinhNghiaDichVuDto,
  DoiTrangThaiDanhMucDto,
  GiaHanDichVuDto,
  GuiNhacGmailDto,
  HopDongDichVuDto,
  KetQuaGuiNhacGmailDto,
  KetQuaKiemTraNhapDichVuHeThongDto,
  KetQuaKiemTraSmtpDto,
  KetQuaThucHienNhapDichVuHeThongDto,
  KhoaPhongNode,
  KiemTraSmtpDto,
  LuuDichVuNhanVienDto,
  NhanVienDichVuDto,
  TaoDanhMucDichVuDto,
  TaoDichVuHeThongDto,
  TaoHopDongDichVuDto,
  TaoNhanVienDichVuDto,
  TrangThaiSmtpDto,
} from '@qltsbv/types';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { ApiClientError, goiApi, taiXuongFile } from '@/lib/api-client';

/* ============================================================================
 * Query Keys & Kiểu kết quả cho phân hệ Dịch vụ CNTT
 * ============================================================================ */

export const DICH_VU_CNTT_QUERY_KEY = ['dich-vu-cntt', 'tong-hop'] as const;
export const DICH_VU_CNTT_CAU_HINH_NHAC_HAN_QUERY_KEY = [
  'dich-vu-cntt',
  'nhac-han',
  'cau-hinh',
] as const;
export const DICH_VU_CNTT_LICH_SU_GMAIL_QUERY_KEY = [
  'dich-vu-cntt',
  'nhac-han',
  'lich-su',
] as const;
export const KHOA_PHONG_LIST_QUERY_KEY = ['khoa-phong', 'list'] as const;

export interface IdKetQuaDto {
  id: string;
}

export interface CauHinhNhacHanDayDuDto {
  cauHinhNhacHan: CauHinhNhacHanDto;
  trangThaiSmtp: TrangThaiSmtpDto;
}

export interface CapNhatCauHinhNhacHanKetQuaDto {
  cauHinhNhacHan: CauHinhNhacHanDto;
}

export interface CapNhatSmtpKetQuaDto {
  trangThaiSmtp: TrangThaiSmtpDto;
}

export interface MutationHookOptions {
  /** Bỏ qua toast.error mặc định khi hộp thoại tự hiển thị banner lỗi nội tuyến */
  imLangLoi?: boolean;
}

export function layThongDiepLoiApi(err: unknown, macDinh: string): string {
  if (err instanceof ApiClientError) {
    return err.message || macDinh;
  }
  if (err instanceof Error && err.message) {
    return err.message;
  }
  return macDinh;
}

/* ============================================================================
 * Hàm gọi API trực tiếp (REST /api/v1/dich-vu-cntt/* & /api/v1/khoa-phong)
 * ============================================================================ */

export function taiTongHopDichVuCntt(): Promise<DichVuCnttTongHopDto> {
  return goiApi<DichVuCnttTongHopDto>('/dich-vu-cntt/tong-hop');
}

export async function taiDanhSachKhoaPhong(): Promise<KhoaPhongNode[]> {
  try {
    return await goiApi<KhoaPhongNode[]>('/khoa-phong', { boQuaHopThoai403: true });
  } catch (err) {
    if (err instanceof ApiClientError && err.status === 403) {
      return [];
    }
    throw err;
  }
}

// --- Danh mục dịch vụ ---

export function taiDanhMucDichVu(): Promise<DinhNghiaDichVuDto[]> {
  return goiApi<DinhNghiaDichVuDto[]>('/dich-vu-cntt/danh-muc');
}

export function taoDanhMucDichVu(body: TaoDanhMucDichVuDto): Promise<DinhNghiaDichVuDto> {
  return goiApi<DinhNghiaDichVuDto>('/dich-vu-cntt/danh-muc', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export function capNhatDanhMucDichVu(
  id: string,
  body: CapNhatDanhMucDichVuDto,
): Promise<DinhNghiaDichVuDto> {
  return goiApi<DinhNghiaDichVuDto>(`/dich-vu-cntt/danh-muc/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(body),
  });
}

export function doiTrangThaiDanhMucDichVu(
  id: string,
  body: DoiTrangThaiDanhMucDto,
): Promise<DinhNghiaDichVuDto> {
  return goiApi<DinhNghiaDichVuDto>(
    `/dich-vu-cntt/danh-muc/${encodeURIComponent(id)}/trang-thai`,
    {
      method: 'PATCH',
      body: JSON.stringify(body),
    },
  );
}

export function xoaDanhMucDichVu(id: string): Promise<IdKetQuaDto> {
  return goiApi<IdKetQuaDto>(`/dich-vu-cntt/danh-muc/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

// --- Hợp đồng dịch vụ ---

export function taiDanhSachHopDong(): Promise<HopDongDichVuDto[]> {
  return goiApi<HopDongDichVuDto[]>('/dich-vu-cntt/hop-dong');
}

export function taoHopDongDichVu(body: TaoHopDongDichVuDto): Promise<HopDongDichVuDto> {
  return goiApi<HopDongDichVuDto>('/dich-vu-cntt/hop-dong', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export function capNhatHopDongDichVu(
  id: string,
  body: CapNhatHopDongDichVuDto,
): Promise<HopDongDichVuDto> {
  return goiApi<HopDongDichVuDto>(`/dich-vu-cntt/hop-dong/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(body),
  });
}

export function xoaHopDongDichVu(id: string): Promise<IdKetQuaDto> {
  return goiApi<IdKetQuaDto>(`/dich-vu-cntt/hop-dong/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

// --- Nhân viên & Dịch vụ nhân viên & Thu hồi nghỉ việc ---

export function taiDanhSachNhanVien(): Promise<NhanVienDichVuDto[]> {
  return goiApi<NhanVienDichVuDto[]>('/dich-vu-cntt/nhan-vien');
}

export function traCuuNhanVienTheoCccd(cccd: string): Promise<NhanVienDichVuDto | null> {
  return goiApi<NhanVienDichVuDto | null>(
    `/dich-vu-cntt/nhan-vien/tra-cuu-cccd/${encodeURIComponent(cccd)}`,
  );
}

export function taoNhanVienDichVu(body: TaoNhanVienDichVuDto): Promise<NhanVienDichVuDto> {
  return goiApi<NhanVienDichVuDto>('/dich-vu-cntt/nhan-vien', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export function capNhatNhanVienDichVu(
  id: string,
  body: CapNhatNhanVienDichVuDto,
): Promise<NhanVienDichVuDto> {
  return goiApi<NhanVienDichVuDto>(`/dich-vu-cntt/nhan-vien/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(body),
  });
}

export function xoaNhanVienDichVu(id: string): Promise<IdKetQuaDto> {
  return goiApi<IdKetQuaDto>(`/dich-vu-cntt/nhan-vien/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export function luuDichVuNhanVien(
  nhanVienId: string,
  danhMucId: string,
  body: LuuDichVuNhanVienDto,
): Promise<NhanVienDichVuDto> {
  return goiApi<NhanVienDichVuDto>(
    `/dich-vu-cntt/nhan-vien/${encodeURIComponent(nhanVienId)}/dich-vu/${encodeURIComponent(danhMucId)}`,
    {
      method: 'PUT',
      body: JSON.stringify(body),
    },
  );
}

export function kichHoatDichVuNhanVien(
  nhanVienId: string,
  danhMucId: string,
): Promise<NhanVienDichVuDto> {
  return goiApi<NhanVienDichVuDto>(
    `/dich-vu-cntt/nhan-vien/${encodeURIComponent(nhanVienId)}/dich-vu/${encodeURIComponent(danhMucId)}/kich-hoat`,
    { method: 'POST' },
  );
}

export function giaHanDichVuNhanVien(
  nhanVienId: string,
  danhMucId: string,
  body: GiaHanDichVuDto = { soNam: 1 },
): Promise<NhanVienDichVuDto> {
  return goiApi<NhanVienDichVuDto>(
    `/dich-vu-cntt/nhan-vien/${encodeURIComponent(nhanVienId)}/dich-vu/${encodeURIComponent(danhMucId)}/gia-han`,
    {
      method: 'POST',
      body: JSON.stringify(body),
    },
  );
}

export function capNhatThuHoiDichVuNhanVien(
  nhanVienId: string,
  danhMucId: string,
  body: CapNhatThuHoiDichVuDto,
): Promise<NhanVienDichVuDto> {
  return goiApi<NhanVienDichVuDto>(
    `/dich-vu-cntt/nhan-vien/${encodeURIComponent(nhanVienId)}/dich-vu/${encodeURIComponent(danhMucId)}/thu-hoi`,
    {
      method: 'PATCH',
      body: JSON.stringify(body),
    },
  );
}

export function danhDauNghiViecNhanVien(
  nhanVienId: string,
  body: DanhDauNghiViecDto,
): Promise<NhanVienDichVuDto> {
  return goiApi<NhanVienDichVuDto>(
    `/dich-vu-cntt/nhan-vien/${encodeURIComponent(nhanVienId)}/nghi-viec`,
    {
      method: 'POST',
      body: JSON.stringify(body),
    },
  );
}

export function thuHoiTatCaDichVuNhanVien(nhanVienId: string): Promise<NhanVienDichVuDto> {
  return goiApi<NhanVienDichVuDto>(
    `/dich-vu-cntt/nhan-vien/${encodeURIComponent(nhanVienId)}/thu-hoi-tat-ca`,
    { method: 'POST' },
  );
}

export function hoanTatThuHoiNhanVien(nhanVienId: string): Promise<NhanVienDichVuDto> {
  return goiApi<NhanVienDichVuDto>(
    `/dich-vu-cntt/nhan-vien/${encodeURIComponent(nhanVienId)}/hoan-tat-thu-hoi`,
    { method: 'POST' },
  );
}

export function khoiPhucLamViecNhanVien(nhanVienId: string): Promise<NhanVienDichVuDto> {
  return goiApi<NhanVienDichVuDto>(
    `/dich-vu-cntt/nhan-vien/${encodeURIComponent(nhanVienId)}/khoi-phuc-lam-viec`,
    { method: 'POST' },
  );
}

// --- Dịch vụ đơn vị / hệ thống ---

export function taiDanhSachDichVuHeThong(): Promise<DichVuHeThongDto[]> {
  return goiApi<DichVuHeThongDto[]>('/dich-vu-cntt/he-thong');
}

export function taoDichVuHeThong(body: TaoDichVuHeThongDto): Promise<DichVuHeThongDto> {
  return goiApi<DichVuHeThongDto>('/dich-vu-cntt/he-thong', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export function capNhatDichVuHeThong(
  id: string,
  body: CapNhatDichVuHeThongDto,
): Promise<DichVuHeThongDto> {
  return goiApi<DichVuHeThongDto>(`/dich-vu-cntt/he-thong/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(body),
  });
}

export function xoaDichVuHeThong(id: string): Promise<IdKetQuaDto> {
  return goiApi<IdKetQuaDto>(`/dich-vu-cntt/he-thong/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export function taiMauNhapExcelDichVuHeThong(): Promise<string> {
  return taiXuongFile(
    '/dich-vu-cntt/he-thong/nhap-excel/mau',
    'mau-nhap-tai-khoan-dich-vu-khoa-qlht-it.xlsx',
  );
}

export function xuatExcelDichVuHeThong(danhMucDichVuId?: string): Promise<string> {
  const query = danhMucDichVuId
    ? `?danhMucDichVuId=${encodeURIComponent(danhMucDichVuId)}`
    : '';
  return taiXuongFile(
    `/dich-vu-cntt/he-thong/xuat-excel${query}`,
    'dich-vu-khoa-phong-qlht-it.xlsx',
  );
}

export function kiemTraNhapExcelDichVuHeThong(
  file: File,
  danhMucDichVuId?: string,
): Promise<KetQuaKiemTraNhapDichVuHeThongDto> {
  const formData = new FormData();
  formData.append('file', file);
  if (danhMucDichVuId) {
    formData.append('danhMucDichVuId', danhMucDichVuId);
  }
  return goiApi<KetQuaKiemTraNhapDichVuHeThongDto>('/dich-vu-cntt/he-thong/nhap-excel/kiem-tra', {
    method: 'POST',
    body: formData,
  });
}

export function thucHienNhapExcelDichVuHeThong(params: {
  file: File;
  danhMucDichVuId?: string;
  ghiDeTrungLap: boolean;
}): Promise<KetQuaThucHienNhapDichVuHeThongDto> {
  const formData = new FormData();
  formData.append('file', params.file);
  if (params.danhMucDichVuId) {
    formData.append('danhMucDichVuId', params.danhMucDichVuId);
  }
  formData.append('ghiDeTrungLap', params.ghiDeTrungLap ? 'true' : 'false');
  return goiApi<KetQuaThucHienNhapDichVuHeThongDto>('/dich-vu-cntt/he-thong/nhap-excel/thuc-hien', {
    method: 'POST',
    body: formData,
  });
}

export interface MayTinhGoiYDto {
  id: string;
  maMayTinh: string;
  tenMay: string;
  hostname?: string | null;
  khoaPhongId?: string | null;
}

export async function taiMayTinhGoiYTheoKhoa(
  khoaPhongId?: string | null,
): Promise<MayTinhGoiYDto[]> {
  try {
    const query = new URLSearchParams({ trang: '1', kichThuocTrang: '150' });
    if (khoaPhongId) query.set('khoaPhongId', khoaPhongId);
    const res = await goiApi<{ danhSach?: MayTinhGoiYDto[] }>(`/may-tinh?${query.toString()}`, {
      boQuaHopThoai403: true,
    });
    return Array.isArray(res?.danhSach) ? res.danhSach : [];
  } catch {
    return [];
  }
}

export function giaHanDichVuHeThong(
  id: string,
  body: GiaHanDichVuDto = { soNam: 1 },
): Promise<DichVuHeThongDto> {
  return goiApi<DichVuHeThongDto>(`/dich-vu-cntt/he-thong/${encodeURIComponent(id)}/gia-han`, {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

// --- Nhắc hạn & SMTP Gmail thật ---

export function taiCauHinhNhacHan(): Promise<CauHinhNhacHanDayDuDto> {
  return goiApi<CauHinhNhacHanDayDuDto>('/dich-vu-cntt/nhac-han/cau-hinh');
}

export function capNhatCauHinhNhacHan(
  body: CapNhatCauHinhNhacHanDto,
): Promise<CapNhatCauHinhNhacHanKetQuaDto> {
  return goiApi<CapNhatCauHinhNhacHanKetQuaDto>('/dich-vu-cntt/nhac-han/cau-hinh', {
    method: 'PATCH',
    body: JSON.stringify(body),
  });
}

export function capNhatSmtp(body: CapNhatSmtpDto): Promise<CapNhatSmtpKetQuaDto> {
  return goiApi<CapNhatSmtpKetQuaDto>('/dich-vu-cntt/nhac-han/smtp', {
    method: 'PATCH',
    body: JSON.stringify(body),
  });
}

export function kiemTraSmtp(body: KiemTraSmtpDto): Promise<KetQuaKiemTraSmtpDto> {
  return goiApi<KetQuaKiemTraSmtpDto>('/dich-vu-cntt/nhac-han/smtp/kiem-tra', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export function guiNhacGmail(body: GuiNhacGmailDto): Promise<KetQuaGuiNhacGmailDto> {
  return goiApi<KetQuaGuiNhacGmailDto>('/dich-vu-cntt/nhac-han/gui', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export function taiLichSuGuiGmail(): Promise<BanGhiGuiGmailDto[]> {
  return goiApi<BanGhiGuiGmailDto[]>('/dich-vu-cntt/nhac-han/lich-su');
}

/* ============================================================================
 * TanStack Query Hooks — Truy vấn dữ liệu (Queries)
 * ============================================================================ */

export function useDichVuCnttTongHopQuery(options?: { enabled?: boolean }) {
  return useQuery<DichVuCnttTongHopDto>({
    queryKey: DICH_VU_CNTT_QUERY_KEY,
    queryFn: taiTongHopDichVuCntt,
    placeholderData: keepPreviousData,
    staleTime: 30_000,
    refetchOnWindowFocus: true,
    retry: 1,
    enabled: options?.enabled ?? true,
  });
}

export function useKhoaPhongListQuery(options?: { enabled?: boolean }) {
  return useQuery<KhoaPhongNode[]>({
    queryKey: KHOA_PHONG_LIST_QUERY_KEY,
    queryFn: taiDanhSachKhoaPhong,
    placeholderData: keepPreviousData,
    staleTime: 60_000,
    retry: 1,
    enabled: options?.enabled ?? true,
  });
}

export function useCauHinhNhacHanQuery(options?: { enabled?: boolean }) {
  return useQuery<CauHinhNhacHanDayDuDto>({
    queryKey: DICH_VU_CNTT_CAU_HINH_NHAC_HAN_QUERY_KEY,
    queryFn: taiCauHinhNhacHan,
    placeholderData: keepPreviousData,
    staleTime: 30_000,
    retry: 1,
    enabled: options?.enabled ?? true,
  });
}

export function useLichSuGuiGmailQuery(options?: { enabled?: boolean }) {
  return useQuery<BanGhiGuiGmailDto[]>({
    queryKey: DICH_VU_CNTT_LICH_SU_GMAIL_QUERY_KEY,
    queryFn: taiLichSuGuiGmail,
    placeholderData: keepPreviousData,
    staleTime: 15_000,
    retry: 1,
    enabled: options?.enabled ?? true,
  });
}

/* ============================================================================
 * TanStack Query Hooks — Thao tác ghi dữ liệu (Mutations)
 * ============================================================================ */

function baoLoiNeuCan(err: unknown, macDinh: string, options?: MutationHookOptions): void {
  if (!options?.imLangLoi) {
    toast.error(layThongDiepLoiApi(err, macDinh));
  }
}

// --- Danh mục dịch vụ ---

export function useTaoDanhMucDichVuMutation(options?: MutationHookOptions) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: TaoDanhMucDichVuDto) => taoDanhMucDichVu(body),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: DICH_VU_CNTT_QUERY_KEY });
    },
    onError: (err) => baoLoiNeuCan(err, 'Không thể thêm dịch vụ vào danh mục.', options),
  });
}

export function useCapNhatDanhMucDichVuMutation(options?: MutationHookOptions) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: CapNhatDanhMucDichVuDto }) =>
      capNhatDanhMucDichVu(id, body),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: DICH_VU_CNTT_QUERY_KEY });
    },
    onError: (err) => baoLoiNeuCan(err, 'Không thể cập nhật thông tin dịch vụ.', options),
  });
}

export function useDoiTrangThaiDanhMucMutation(options?: MutationHookOptions) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dangSuDung }: { id: string; dangSuDung: boolean }) =>
      doiTrangThaiDanhMucDichVu(id, { dangSuDung }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: DICH_VU_CNTT_QUERY_KEY });
    },
    onError: (err) => baoLoiNeuCan(err, 'Không thể thay đổi trạng thái dịch vụ.', options),
  });
}

export function useXoaDanhMucDichVuMutation(options?: MutationHookOptions) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => xoaDanhMucDichVu(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: DICH_VU_CNTT_QUERY_KEY });
    },
    onError: (err) => baoLoiNeuCan(err, 'Không thể xóa dịch vụ khỏi danh mục.', options),
  });
}

// --- Hợp đồng ---

export function useTaoHopDongDichVuMutation(options?: MutationHookOptions) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: TaoHopDongDichVuDto) => taoHopDongDichVu(body),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: DICH_VU_CNTT_QUERY_KEY });
    },
    onError: (err) => baoLoiNeuCan(err, 'Không thể tạo hợp đồng mới.', options),
  });
}

export function useCapNhatHopDongDichVuMutation(options?: MutationHookOptions) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: CapNhatHopDongDichVuDto }) =>
      capNhatHopDongDichVu(id, body),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: DICH_VU_CNTT_QUERY_KEY });
    },
    onError: (err) => baoLoiNeuCan(err, 'Không thể cập nhật hợp đồng.', options),
  });
}

export function useXoaHopDongDichVuMutation(options?: MutationHookOptions) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => xoaHopDongDichVu(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: DICH_VU_CNTT_QUERY_KEY });
    },
    onError: (err) => baoLoiNeuCan(err, 'Không thể xóa hợp đồng.', options),
  });
}

// --- Nhân viên & Dịch vụ nhân viên ---

export function useTaoNhanVienDichVuMutation(options?: MutationHookOptions) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: TaoNhanVienDichVuDto) => taoNhanVienDichVu(body),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: DICH_VU_CNTT_QUERY_KEY });
    },
    onError: (err) => baoLoiNeuCan(err, 'Không thể thêm hồ sơ nhân viên.', options),
  });
}

export function useCapNhatNhanVienDichVuMutation(options?: MutationHookOptions) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: CapNhatNhanVienDichVuDto }) =>
      capNhatNhanVienDichVu(id, body),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: DICH_VU_CNTT_QUERY_KEY });
    },
    onError: (err) => baoLoiNeuCan(err, 'Không thể cập nhật hồ sơ nhân viên.', options),
  });
}

export function useXoaNhanVienDichVuMutation(options?: MutationHookOptions) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => xoaNhanVienDichVu(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: DICH_VU_CNTT_QUERY_KEY });
    },
    onError: (err) => baoLoiNeuCan(err, 'Không thể xóa hồ sơ nhân viên.', options),
  });
}

export function useLuuDichVuNhanVienMutation(options?: MutationHookOptions) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      nhanVienId,
      danhMucId,
      body,
    }: {
      nhanVienId: string;
      danhMucId: string;
      body: LuuDichVuNhanVienDto;
    }) => luuDichVuNhanVien(nhanVienId, danhMucId, body),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: DICH_VU_CNTT_QUERY_KEY });
    },
    onError: (err) => baoLoiNeuCan(err, 'Không thể lưu dịch vụ của nhân viên.', options),
  });
}

export function useKichHoatDichVuNhanVienMutation(options?: MutationHookOptions) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ nhanVienId, danhMucId }: { nhanVienId: string; danhMucId: string }) =>
      kichHoatDichVuNhanVien(nhanVienId, danhMucId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: DICH_VU_CNTT_QUERY_KEY });
    },
    onError: (err) => baoLoiNeuCan(err, 'Không thể kích hoạt dịch vụ.', options),
  });
}

export function useGiaHanDichVuNhanVienMutation(options?: MutationHookOptions) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      nhanVienId,
      danhMucId,
      body,
    }: {
      nhanVienId: string;
      danhMucId: string;
      body?: GiaHanDichVuDto;
    }) => giaHanDichVuNhanVien(nhanVienId, danhMucId, body),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: DICH_VU_CNTT_QUERY_KEY });
    },
    onError: (err) => baoLoiNeuCan(err, 'Không thể gia hạn dịch vụ.', options),
  });
}

export function useCapNhatThuHoiDichVuMutation(options?: MutationHookOptions) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      nhanVienId,
      danhMucId,
      body,
    }: {
      nhanVienId: string;
      danhMucId: string;
      body: CapNhatThuHoiDichVuDto;
    }) => capNhatThuHoiDichVuNhanVien(nhanVienId, danhMucId, body),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: DICH_VU_CNTT_QUERY_KEY });
    },
    onError: (err) => baoLoiNeuCan(err, 'Không thể cập nhật tình trạng thu hồi dịch vụ.', options),
  });
}

export function useDanhDauNghiViecMutation(options?: MutationHookOptions) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ nhanVienId, body }: { nhanVienId: string; body: DanhDauNghiViecDto }) =>
      danhDauNghiViecNhanVien(nhanVienId, body),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: DICH_VU_CNTT_QUERY_KEY });
    },
    onError: (err) => baoLoiNeuCan(err, 'Chưa thể cập nhật trạng thái nghỉ việc.', options),
  });
}

export function useThuHoiTatCaDichVuMutation(options?: MutationHookOptions) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (nhanVienId: string) => thuHoiTatCaDichVuNhanVien(nhanVienId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: DICH_VU_CNTT_QUERY_KEY });
    },
    onError: (err) => baoLoiNeuCan(err, 'Không thể thu hồi đồng loạt dịch vụ.', options),
  });
}

export function useHoanTatThuHoiMutation(options?: MutationHookOptions) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (nhanVienId: string) => hoanTatThuHoiNhanVien(nhanVienId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: DICH_VU_CNTT_QUERY_KEY });
    },
    onError: (err) => baoLoiNeuCan(err, 'Không thể xác nhận hoàn tất thu hồi.', options),
  });
}

export function useKhoiPhucLamViecMutation(options?: MutationHookOptions) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (nhanVienId: string) => khoiPhucLamViecNhanVien(nhanVienId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: DICH_VU_CNTT_QUERY_KEY });
    },
    onError: (err) => baoLoiNeuCan(err, 'Không thể khôi phục trạng thái làm việc.', options),
  });
}

// --- Dịch vụ đơn vị / hệ thống ---

export function useTaoDichVuHeThongMutation(options?: MutationHookOptions) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: TaoDichVuHeThongDto) => taoDichVuHeThong(body),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: DICH_VU_CNTT_QUERY_KEY });
    },
    onError: (err) => baoLoiNeuCan(err, 'Không thể thêm dịch vụ hệ thống.', options),
  });
}

export function useCapNhatDichVuHeThongMutation(options?: MutationHookOptions) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: CapNhatDichVuHeThongDto }) =>
      capNhatDichVuHeThong(id, body),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: DICH_VU_CNTT_QUERY_KEY });
    },
    onError: (err) => baoLoiNeuCan(err, 'Không thể cập nhật dịch vụ hệ thống.', options),
  });
}

export function useXoaDichVuHeThongMutation(options?: MutationHookOptions) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => xoaDichVuHeThong(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: DICH_VU_CNTT_QUERY_KEY });
    },
    onError: (err) => baoLoiNeuCan(err, 'Không thể xóa dịch vụ hệ thống.', options),
  });
}

export function useGiaHanDichVuHeThongMutation(options?: MutationHookOptions) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body?: GiaHanDichVuDto }) =>
      giaHanDichVuHeThong(id, body),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: DICH_VU_CNTT_QUERY_KEY });
    },
    onError: (err) => baoLoiNeuCan(err, 'Không thể gia hạn dịch vụ hệ thống.', options),
  });
}

export function useKiemTraNhapExcelHeThongMutation(options?: MutationHookOptions) {
  return useMutation({
    mutationFn: ({ file, danhMucDichVuId }: { file: File; danhMucDichVuId?: string }) =>
      kiemTraNhapExcelDichVuHeThong(file, danhMucDichVuId),
    onError: (err) =>
      baoLoiNeuCan(
        err,
        'Không thể kiểm tra tệp Excel. Vui lòng kiểm tra định dạng .xlsx hoặc .csv.',
        options,
      ),
  });
}

export function useThucHienNhapExcelHeThongMutation(options?: MutationHookOptions) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (params: { file: File; danhMucDichVuId?: string; ghiDeTrungLap: boolean }) =>
      thucHienNhapExcelDichVuHeThong(params),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: DICH_VU_CNTT_QUERY_KEY });
    },
    onError: (err) => baoLoiNeuCan(err, 'Không thể nhập dữ liệu từ tệp Excel.', options),
  });
}

// --- Cấu hình nhắc hạn & SMTP Gmail ---

export function useCapNhatCauHinhNhacHanMutation(options?: MutationHookOptions) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: CapNhatCauHinhNhacHanDto) => capNhatCauHinhNhacHan(body),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: DICH_VU_CNTT_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: DICH_VU_CNTT_CAU_HINH_NHAC_HAN_QUERY_KEY });
    },
    onError: (err) => baoLoiNeuCan(err, 'Không thể lưu cấu hình nhắc hạn.', options),
  });
}

export function useCapNhatSmtpMutation(options?: MutationHookOptions) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: CapNhatSmtpDto) => capNhatSmtp(body),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: DICH_VU_CNTT_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: DICH_VU_CNTT_CAU_HINH_NHAC_HAN_QUERY_KEY });
    },
    onError: (err) => baoLoiNeuCan(err, 'Không thể lưu cấu hình SMTP Gmail.', options),
  });
}

export function useKiemTraSmtpMutation(options?: MutationHookOptions) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: KiemTraSmtpDto) => kiemTraSmtp(body),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: DICH_VU_CNTT_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: DICH_VU_CNTT_LICH_SU_GMAIL_QUERY_KEY });
    },
    onError: (err) => baoLoiNeuCan(err, 'Không thể gửi email kiểm tra kết nối SMTP.', options),
  });
}

export function useGuiNhacGmailMutation(options?: MutationHookOptions) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: GuiNhacGmailDto) => guiNhacGmail(body),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: DICH_VU_CNTT_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: DICH_VU_CNTT_LICH_SU_GMAIL_QUERY_KEY });
    },
    onError: (err) => baoLoiNeuCan(err, 'Không thể gửi thư nhắc gia hạn qua Gmail.', options),
  });
}

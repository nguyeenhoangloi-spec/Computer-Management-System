'use client';

import { AlignLeft, CircleDot, Hash, MemoryStick, Type } from 'lucide-react';
import * as React from 'react';
import {
  ActivityPulse,
  AlertTriangle,
  AppWindow,
  BriefcaseBusiness,
  Building2,
  Calendar,
  ChartColumn,
  Clock,
  Cpu,
  DEFAULT_ICON_STROKE_WIDTH,
  HardDrive,
  Hospital,
  IdCardLanyard,
  KeyRound,
  Layers,
  MapPin,
  Monitor,
  Network,
  ServerCog,
  ServerStack,
  SlidersHorizontal,
  Tags,
  UserCheck,
  UsersRound,
} from '@/components/icons/qltsbv-icons';

/**
 * Chuẩn hóa ánh xạ 1 khái niệm = 1 biểu tượng duy nhất trên tiêu đề mọi bảng
 * (đồng bộ 1:1 với bộ biểu tượng Sidebar & `@/components/icons/qltsbv-icons`, nét 1.75px, 15×15px).
 */
export type NocoFieldType =
  | 'id'
  | 'number'
  | 'text'
  | 'longText'
  | 'status'
  | 'incident'
  | 'date'
  | 'dateTime'
  | 'account'
  | 'user'
  | 'department'
  | 'vendor'
  | 'location'
  | 'category'
  | 'asset'
  | 'service'
  | 'scope'
  | 'computer'
  | 'equipment'
  | 'server'
  | 'os'
  | 'cpu'
  | 'ram'
  | 'storage'
  | 'network'
  | 'role'
  | 'permission'
  | 'activity'
  | 'action';

const ICON_CLASS = 'h-[15px] w-[15px] shrink-0 opacity-70';

function normalizeKey(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim();
}

export function renderNocoFieldIcon(fieldType: NocoFieldType): React.ReactNode {
  switch (fieldType) {
    case 'id':
    case 'number':
      return <Hash className={ICON_CLASS} strokeWidth={DEFAULT_ICON_STROKE_WIDTH} aria-hidden="true" />;
    case 'longText':
      return <AlignLeft className={ICON_CLASS} strokeWidth={DEFAULT_ICON_STROKE_WIDTH} aria-hidden="true" />;
    case 'status':
      return <CircleDot className={ICON_CLASS} strokeWidth={DEFAULT_ICON_STROKE_WIDTH} aria-hidden="true" />;
    case 'incident':
      return <AlertTriangle className={ICON_CLASS} />;
    case 'date':
      return <Calendar className={ICON_CLASS} />;
    case 'dateTime':
      return <Clock className={ICON_CLASS} />;
    case 'account':
      return <UsersRound className={ICON_CLASS} />;
    case 'user':
      return <UserCheck className={ICON_CLASS} />;
    case 'department':
      return <Hospital className={ICON_CLASS} />;
    case 'vendor':
      return <Building2 className={ICON_CLASS} />;
    case 'location':
      return <MapPin className={ICON_CLASS} />;
    case 'category':
      return <Tags className={ICON_CLASS} />;
    case 'asset':
      return <ChartColumn className={ICON_CLASS} />;
    case 'service':
      return <BriefcaseBusiness className={ICON_CLASS} />;
    case 'scope':
      return <Layers className={ICON_CLASS} />;
    case 'computer':
      return <Monitor className={ICON_CLASS} />;
    case 'equipment':
      return <ServerCog className={ICON_CLASS} />;
    case 'server':
      return <ServerStack className={ICON_CLASS} />;
    case 'os':
      return <AppWindow className={ICON_CLASS} />;
    case 'cpu':
      return <Cpu className={ICON_CLASS} />;
    case 'ram':
      return <MemoryStick className={ICON_CLASS} strokeWidth={DEFAULT_ICON_STROKE_WIDTH} aria-hidden="true" />;
    case 'storage':
      return <HardDrive className={ICON_CLASS} />;
    case 'network':
      return <Network className={ICON_CLASS} />;
    case 'role':
      return <IdCardLanyard className={ICON_CLASS} />;
    case 'permission':
      return <KeyRound className={ICON_CLASS} />;
    case 'activity':
      return <ActivityPulse className={ICON_CLASS} />;
    case 'action':
      return <SlidersHorizontal className={ICON_CLASS} />;
    case 'text':
    default:
      return <Type className={ICON_CLASS} strokeWidth={DEFAULT_ICON_STROKE_WIDTH} aria-hidden="true" />;
  }
}

export function inferNocoFieldType(columnId?: string, label?: string): NocoFieldType {
  const id = normalizeKey(columnId ?? '');
  const text = normalizeKey(label ?? '');

  // 1. Thao tác / Chi tiết
  if (
    id === 'thaotac' ||
    id === 'chitiet' ||
    text === 'thao tac' ||
    text === 'chi tiet' ||
    text === 'hanh dong thao tac'
  ) {
    return 'action';
  }

  // 2. Mã định danh, số Serial & STT (ưu tiên trước tên thực thể để "Mã khoa phòng" / "Số Serial" luôn là #)
  if (
    (id.startsWith('ma') && id !== 'maytinhtaisan') ||
    id === 'serialnumber' ||
    text === 'stt' ||
    text === 'dong' ||
    text.startsWith('ma ') ||
    text.includes('serial') ||
    text.includes('se-ri')
  ) {
    return 'id';
  }

  // 3. Phần cứng & Mạng (đồng bộ giữa Máy tính, Giám sát Zabbix, Nhật ký, Nhập Excel)
  if (id === 'cpu' || text === 'cpu') return 'cpu';
  if (id === 'ramgb' || text === 'ram') return 'ram';
  if (id === 'tomtatocung' || text.includes('o cung') || text.includes('o dia')) return 'storage';
  if (id === 'hedieuhanh' || text.includes('he dieu hanh')) return 'os';
  if (
    id === 'ipchinh' ||
    id === 'diachiip' ||
    text === 'ip' ||
    text.includes('dia chi ip') ||
    text.includes('mang') ||
    text.includes('host')
  ) {
    return 'network';
  }

  // 4. Thực thể nghiệp vụ (đồng bộ 1:1 với biểu tượng Sidebar)
  if (text.includes('may chu')) return 'server';
  if (id === 'tenmay' || id === 'maytinhtaisan' || text.includes('may tinh')) return 'computer';
  if (id === 'tenthietbi' || text.includes('thiet bi')) return 'equipment';
  if (
    id === 'nhomtaisan' ||
    id === 'model' ||
    text.includes('nhom') ||
    text.includes('chung loai') ||
    text.includes('model') ||
    text === 'the'
  ) {
    return 'category';
  }
  if (id === 'tentaisan' || text === 'ten tai san') return 'asset';
  if (text.includes('dich vu') || text.includes('hop dong')) return 'service';
  if (
    id === 'hangsanxuat' ||
    text.includes('nha cung cap') ||
    text.includes('hang san xuat')
  ) {
    return 'vendor';
  }
  if (id === 'tenkhoaphong' || id === 'khoaphong' || text.includes('khoa phong')) {
    return 'department';
  }
  if (
    id === 'tangtoanha' ||
    id === 'xuatxu' ||
    text === 'tang' ||
    text.includes('tang /') ||
    text.includes('toa nha') ||
    text.includes('vi tri') ||
    text.includes('phong /') ||
    text.includes('xuat xu')
  ) {
    return 'location';
  }

  // 5. Quản trị tài khoản, nhân sự & phân quyền
  if (id === 'vaitro' || text.includes('vai tro')) return 'role';
  if (text === 'quyen' || text.includes('phan quyen')) return 'permission';
  if (id === 'tendangnhap' || text.includes('tai khoan')) return 'account';
  if (id === 'phamvidulieu' || text.includes('pham vi')) return 'scope';
  if (
    id === 'hoten' ||
    id === 'nguoisudung' ||
    id === 'nguoiphutrach' ||
    id === 'truongkhoa' ||
    id === 'tennguoithuchien' ||
    text.includes('ho ten') ||
    text.includes('nguoi ') ||
    text.includes('phu trach') ||
    text.includes('nhan vien')
  ) {
    return 'user';
  }

  // 6. Sự cố, Trạng thái, Kết quả, Mức độ, Tần suất
  if (text.includes('su co')) return 'incident';
  if (
    id === 'trangthai' ||
    id === 'ketqua' ||
    id === 'dakhoa' ||
    id === 'tansuatsudung' ||
    id === 'tinhtrangtaisan' ||
    text.includes('trang thai') ||
    text.includes('ket qua') ||
    text.includes('muc do') ||
    text.includes('tan suat') ||
    text.includes('dang dung')
  ) {
    return 'status';
  }

  // 7. Ngày hạn, Năm sản xuất (Calendar) & Mốc thời gian / Thời lượng (Clock)
  if (
    id === 'hanbaohanh' ||
    id === 'namsanxuat' ||
    text.includes('bao hanh') ||
    text.includes('thoi han') ||
    text.includes('ngay het han') ||
    text.includes('nam san xuat') ||
    text.includes('han ')
  ) {
    return 'date';
  }
  if (
    id === 'ngaycapnhat' ||
    id === 'ngaytao' ||
    id === 'landangnhapcuoi' ||
    text.includes('cap nhat') ||
    text.includes('thoi gian') ||
    text.includes('thoi diem') ||
    text.includes('thoi luong') ||
    text.includes('dang nhap')
  ) {
    return 'dateTime';
  }

  // 8. Hoạt động, Thông số, Chỉ số
  if (
    id === 'hanhdong' ||
    id === 'thongso' ||
    text.includes('hanh dong') ||
    text.includes('thong so') ||
    text.includes('chi so')
  ) {
    return 'activity';
  }

  // 9. Số lượng, Lượt cấp, Giá trị
  if (
    id.startsWith('soluong') ||
    text.startsWith('sl ') ||
    text.includes('so luong') ||
    text.includes('luot cap') ||
    text === 'gia tri' ||
    text.includes('tong ')
  ) {
    return 'number';
  }

  // 10. Mô tả dài, Ghi chú, Thông tin quản lý, Đối tượng
  if (
    id === 'ghichu' ||
    id === 'doituong' ||
    text.includes('ghi chu') ||
    text.includes('mo ta') ||
    text.includes('thong tin quan ly') ||
    text === 'doi tuong'
  ) {
    return 'longText';
  }

  return 'text';
}

export function getNocoColumnIcon({
  columnId,
  label,
  fieldType,
}: {
  columnId?: string;
  label?: string;
  fieldType?: NocoFieldType;
}): React.ReactNode {
  const resolved = fieldType ?? inferNocoFieldType(columnId, label);
  return renderNocoFieldIcon(resolved);
}

'use client';

import { useMemo, useState } from 'react';
import { ChamTrangThaiDichVu } from '@/components/dich-vu-cntt/trang-thai-dich-vu-badge';
import { ChevronRight, Hospital } from '@/components/icons/qltsbv-icons';
import { EmptyState } from '@/components/ui/empty-error-state';
import { MacSearchInput } from '@/components/ui/mac-search-input';
import { MacSelect } from '@/components/ui/mac-select';
import { StatusDot } from '@/components/ui/status-badge';
import { TableClearFilterButton, TableToolbar } from '@/components/ui/table-toolbar';
import { boDauTiengViet } from '@/lib/dich-vu-cntt/cccd-qr';
import {
  MAU_TONE_CANH_BAO,
  THONG_TIN_TRANG_THAI_DICH_VU,
  dinhDangNgayIso,
  layDichVuHienThiKhoaPhong,
  layNguongCanhBaoLonNhat,
  thongKeTheoKhoaPhong,
  tinhMucCanhBaoHan,
  tinhSoNgayConLai,
  tinhTrangThaiDichVu,
  type CauHinhNhacHan,
  type DichVuHeThong,
  type DinhNghiaDichVu,
  type KhoaPhongNode,
  type NhanVienDichVu,
} from '@/lib/dich-vu-cntt/types';
import { dinhDangSo } from '@/lib/format';
import { cn } from '@/lib/utils';

type SapXepKhoa = 'TEN' | 'CANH_BAO_GIAM' | 'DICH_VU_GIAM' | 'NHAN_SU_GIAM';

export interface KhoaPhongPanelProps {
  khoaPhongList: ReadonlyArray<Pick<KhoaPhongNode, 'id' | 'maKhoaPhong' | 'tenKhoaPhong'>>;
  nhanVienList: ReadonlyArray<NhanVienDichVu>;
  dichVuHeThongList: ReadonlyArray<DichVuHeThong>;
  danhMucDichVu: ReadonlyArray<DinhNghiaDichVu>;
  danhMucMap: ReadonlyMap<string, DinhNghiaDichVu>;
  cauHinhNhacHan: CauHinhNhacHan;
  ngayHienTaiIso: string;
  coQuyenQuanLy?: boolean;
  onMoHoSoNhanVien: (nhanVienId: string) => void;
  onSuaDichVuNhanVien: (nhanVienId: string, dichVuId: string) => void;
  onSuaDichVuHeThong?: (dichVuHeThong: DichVuHeThong) => void;
}

function layDanhMucIdHeThong(ht: DichVuHeThong): string {
  return ht.danhMucDichVuId || ht.dichVuId;
}

export function KhoaPhongPanel({
  khoaPhongList,
  nhanVienList,
  dichVuHeThongList,
  danhMucDichVu,
  danhMucMap,
  cauHinhNhacHan,
  ngayHienTaiIso,
  coQuyenQuanLy = true,
  onMoHoSoNhanVien,
  onSuaDichVuNhanVien,
  onSuaDichVuHeThong,
}: KhoaPhongPanelProps) {
  const [tuKhoa, setTuKhoa] = useState('');
  const [locDichVuId, setLocDichVuId] = useState<string>('TAT_CA');
  const [sapXep, setSapXep] = useState<SapXepKhoa>('TEN');
  const [khoaMoRong, setKhoaMoRong] = useState<Record<string, boolean>>({});

  const nguongMax = useMemo(() => layNguongCanhBaoLonNhat(cauHinhNhacHan), [cauHinhNhacHan]);

  const tuyChonDichVu = useMemo(
    () => [
      { value: 'TAT_CA', label: 'Tất cả', triggerLabel: 'Dịch vụ' },
      ...danhMucDichVu
        .filter((d) => d.dangSuDung)
        .map((d) => ({ value: d.id, label: d.tenDichVu })),
    ],
    [danhMucDichVu],
  );

  const danhSachKhoa = useMemo(() => {
    const thongKe = thongKeTheoKhoaPhong(nhanVienList, ngayHienTaiIso, cauHinhNhacHan, {
      khoaPhongList,
      dichVuHeThongList,
    });
    const q = boDauTiengViet(tuKhoa);

    const loc = thongKe
      .map((item) => {
        const dichVuHeThongLoc =
          locDichVuId === 'TAT_CA'
            ? item.dichVuHeThong
            : item.dichVuHeThong.filter((ht) => layDanhMucIdHeThong(ht) === locDichVuId);

        const soDichVuNhanVienLoc =
          locDichVuId === 'TAT_CA'
            ? item.tongDichVuDaCap
            : (item.demTheoDichVu[locDichVuId] ?? 0);

        const soDichVuLoc = soDichVuNhanVienLoc + dichVuHeThongLoc.length;

        return {
          ...item,
          khoaKey: item.khoaPhongId ?? item.khoaPhong,
          dichVuHeThongLoc,
          soDichVuLoc,
        };
      })
      .filter((item) => {
        if (locDichVuId !== 'TAT_CA' && item.soDichVuLoc === 0) {
          return false;
        }
        if (!q) return true;
        if (
          boDauTiengViet(item.khoaPhong).includes(q) ||
          (item.maKhoaPhong && boDauTiengViet(item.maKhoaPhong).includes(q))
        ) {
          return true;
        }
        if (
          item.nhanVien.some(
            (nv) =>
              boDauTiengViet(nv.hoTen).includes(q) ||
              boDauTiengViet(nv.maNhanVien).includes(q),
          )
        ) {
          return true;
        }
        return item.dichVuHeThongLoc.some(
          (ht) =>
            boDauTiengViet(ht.tenDoiTuong).includes(q) ||
            boDauTiengViet(ht.thongTinQuanLy).includes(q),
        );
      });

    return [...loc].sort((a, b) => {
      if (sapXep === 'DICH_VU_GIAM') {
        return b.soDichVuLoc - a.soDichVuLoc || a.khoaPhong.localeCompare(b.khoaPhong, 'vi');
      }
      if (sapXep === 'CANH_BAO_GIAM') {
        const uuTienA = a.soQuaHan + a.soChuaThuHoi;
        const uuTienB = b.soQuaHan + b.soChuaThuHoi;
        if (uuTienB !== uuTienA) return uuTienB - uuTienA;
        if (b.soSapHetHan !== a.soSapHetHan) return b.soSapHetHan - a.soSapHetHan;
        return a.khoaPhong.localeCompare(b.khoaPhong, 'vi');
      }
      if (sapXep === 'NHAN_SU_GIAM') {
        return b.soNhanVien - a.soNhanVien || a.khoaPhong.localeCompare(b.khoaPhong, 'vi');
      }
      return a.khoaPhong.localeCompare(b.khoaPhong, 'vi');
    });
  }, [
    nhanVienList,
    ngayHienTaiIso,
    cauHinhNhacHan,
    khoaPhongList,
    dichVuHeThongList,
    tuKhoa,
    locDichVuId,
    sapXep,
  ]);

  const coLoc = Boolean(tuKhoa.trim()) || locDichVuId !== 'TAT_CA';

  const toggleKhoa = (khoaKey: string) => {
    setKhoaMoRong((prev) => ({ ...prev, [khoaKey]: !prev[khoaKey] }));
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3">
      <TableToolbar
        wrap
        search={
          <MacSearchInput
            value={tuKhoa}
            onValueChange={setTuKhoa}
            onClear={() => setTuKhoa('')}
            placeholder="Tìm khoa phòng, nhân viên..."
            aria-label="Tìm theo khoa phòng hoặc nhân viên"
          />
        }
        filter={
          <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto sm:justify-end">
            <MacSelect
              size="sm"
              align="end"
              searchable={false}
              active={locDichVuId !== 'TAT_CA'}
              value={locDichVuId}
              onChange={setLocDichVuId}
              options={tuyChonDichVu}
              ariaLabel="Lọc khoa phòng theo loại dịch vụ"
              className="sm:w-auto"
            />
            <MacSelect
              size="sm"
              align="end"
              searchable={false}
              value={sapXep}
              onChange={(v) => setSapXep(v as SapXepKhoa)}
              options={[
                { value: 'TEN', label: 'Tên A–Z' },
                { value: 'CANH_BAO_GIAM', label: 'Có cảnh báo' },
                { value: 'DICH_VU_GIAM', label: 'Nhiều dịch vụ' },
                { value: 'NHAN_SU_GIAM', label: 'Nhiều nhân viên' },
              ]}
              ariaLabel="Sắp xếp danh sách khoa phòng"
              className="sm:w-auto"
            />
            {locDichVuId !== 'TAT_CA' ? (
              <TableClearFilterButton onClick={() => setLocDichVuId('TAT_CA')} />
            ) : null}
          </div>
        }
      />

      <div className="-mx-[0.875rem] -mb-8 flex min-h-0 flex-1 flex-col border-t border-[var(--border)] bg-[var(--bg-canvas)] sm:-mx-4 lg:-mx-6 lg:-mb-3">
        {danhSachKhoa.length === 0 ? (
          <EmptyState
            tieuDe={coLoc ? 'Không có khoa phòng phù hợp' : 'Chưa có dữ liệu khoa phòng'}
            moTa={
              coLoc
                ? 'Thử chọn dịch vụ khác hoặc nhấn "Đặt lại".'
                : 'Danh sách khoa phòng của bệnh viện sẽ hiển thị tại đây khi đã được thiết lập.'
            }
            hanhDong={
              coLoc ? (
                <TableClearFilterButton
                  onClick={() => {
                    setTuKhoa('');
                    setLocDichVuId('TAT_CA');
                  }}
                />
              ) : undefined
            }
            className="!rounded-none !bg-transparent !shadow-none min-h-[calc(100dvh-250px)]"
          />
        ) : (
          <div className="mac-scroll-clean min-h-0 flex-1 divide-y divide-[var(--border)] overflow-y-auto overscroll-contain">
            {danhSachKhoa.map((khoa) => {
              const dangMo = Boolean(khoaMoRong[khoa.khoaKey]);
              const nhanVienHienThi =
                locDichVuId === 'TAT_CA'
                  ? khoa.nhanVien
                  : khoa.nhanVien.filter(
                      (nv) => layDichVuHienThiKhoaPhong(nv, locDichVuId).length > 0,
                    );

              return (
                <section key={khoa.khoaKey} className="bg-[var(--bg-canvas)]">
                  <button
                    type="button"
                    aria-expanded={dangMo}
                    onClick={() => toggleKhoa(khoa.khoaKey)}
                    className="flex w-full cursor-pointer items-center justify-between gap-3 px-3.5 py-3 text-left transition-colors duration-[var(--duration-fast)] sm:px-4 lg:px-6 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-row-hover)] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)]"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <ChevronRight
                        className={cn(
                          'h-4 w-4 shrink-0 text-[var(--text-primary)] opacity-50 transition-transform duration-[var(--duration-normal)] ease-[var(--ease-out)] motion-reduce:transition-none',
                          dangMo && 'rotate-90',
                        )}
                        aria-hidden="true"
                      />
                      <Hospital
                        className="h-4 w-4 shrink-0 text-[var(--text-primary)] opacity-70"
                        aria-hidden="true"
                      />
                      <h3 className="truncate text-[14px] font-semibold text-[var(--text-primary)]">
                        {khoa.khoaPhong}
                      </h3>
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center justify-end gap-2 text-[length:var(--text-caption)] tabular-nums">
                      {khoa.soQuaHan > 0 ? (
                        <span
                          className="rounded-full px-2 py-0.5 font-medium whitespace-nowrap"
                          style={{
                            backgroundColor: 'var(--svc-expired-bg)',
                            color: 'var(--error)',
                          }}
                        >
                          {dinhDangSo(khoa.soQuaHan)} quá hạn
                        </span>
                      ) : null}
                      {khoa.soSapHetHan > 0 ? (
                        <span
                          className="rounded-full px-2 py-0.5 font-medium whitespace-nowrap"
                          style={{
                            backgroundColor: 'var(--svc-expiring-bg)',
                            color: 'var(--warning)',
                          }}
                        >
                          {dinhDangSo(khoa.soSapHetHan)} sắp hạn
                        </span>
                      ) : null}
                      {khoa.soChuaThuHoi > 0 ? (
                        <span
                          className="rounded-full px-2 py-0.5 font-medium whitespace-nowrap"
                          style={{
                            backgroundColor: 'var(--svc-expired-bg)',
                            color: 'var(--error)',
                          }}
                        >
                          {dinhDangSo(khoa.soChuaThuHoi)} chưa thu hồi
                        </span>
                      ) : null}
                      <span className="hidden text-[var(--text-primary)] opacity-60 sm:inline whitespace-nowrap">
                        {dinhDangSo(khoa.soNhanVien)} nhân sự
                      </span>
                      <span
                        aria-hidden="true"
                        className="hidden h-3 w-px bg-[var(--border-strong)] sm:inline-block"
                      />
                      <span className="font-medium text-[var(--text-primary)] opacity-80 whitespace-nowrap">
                        {dinhDangSo(khoa.soDichVuLoc)} dịch vụ
                      </span>
                    </div>
                  </button>

                  {dangMo ? (
                    <div className="border-t border-[var(--border)] bg-[var(--bg-surface)]/45 px-3.5 py-1.5 sm:px-4 lg:px-6">
                      {nhanVienHienThi.length === 0 && khoa.dichVuHeThongLoc.length === 0 ? (
                        <p className="py-3 pl-6 text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-60">
                          Chưa có nhân viên trong khoa
                        </p>
                      ) : null}

                      {nhanVienHienThi.length > 0 ? (
                        <div className="divide-y divide-[var(--border)]">
                          {nhanVienHienThi.map((nv) => {
                            const dichVuDangCap = layDichVuHienThiKhoaPhong(nv, locDichVuId);
                            return (
                              <div
                                key={nv.id}
                                className="flex flex-col gap-2 py-2.5 pl-6 sm:flex-row sm:items-center sm:justify-between"
                              >
                                <div className="min-w-0 sm:w-[230px] sm:shrink-0">
                                  <button
                                    type="button"
                                    onClick={() => onMoHoSoNhanVien(nv.id)}
                                    className="cursor-pointer text-left text-[length:var(--text-label)] font-medium text-[var(--text-primary)] transition-colors [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--primary)] focus-visible:outline-2 focus-visible:outline-[var(--primary)]"
                                  >
                                    {nv.hoTen}
                                  </button>
                                  <div className="mt-0.5 flex min-w-0 items-center gap-2 text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-65">
                                    <span className="shrink-0 font-mono tabular-nums">
                                      {nv.maNhanVien}
                                    </span>
                                    {nv.chucDanh || nv.trangThaiLamViec === 'DA_NGHI_VIEC' ? (
                                      <>
                                        <span
                                          aria-hidden="true"
                                          className="h-3 w-px shrink-0 bg-[var(--border-strong)]"
                                        />
                                        <span className="truncate">
                                          {[
                                            nv.chucDanh || null,
                                            nv.trangThaiLamViec === 'DA_NGHI_VIEC'
                                              ? 'Đã nghỉ việc'
                                              : null,
                                          ]
                                            .filter(Boolean)
                                            .join(' · ')}
                                        </span>
                                      </>
                                    ) : null}
                                  </div>
                                </div>

                                <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5">
                                  {dichVuDangCap.length === 0 ? (
                                    <span className="text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-55">
                                      Chưa cấp dịch vụ
                                    </span>
                                  ) : (
                                    dichVuDangCap.map(({ danhMucId, dichVu: dv }) => {
                                      const dm = danhMucMap.get(danhMucId);
                                      const tt = tinhTrangThaiDichVu(
                                        dv,
                                        ngayHienTaiIso,
                                        nguongMax,
                                      );
                                      const tenDv = dm?.tenDichVu ?? danhMucId;
                                      const moTaTitle = `${tenDv}: ${THONG_TIN_TRANG_THAI_DICH_VU[tt].nhan}`;

                                      if (!coQuyenQuanLy) {
                                        return (
                                          <span
                                            key={danhMucId}
                                            title={moTaTitle}
                                            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-canvas)] px-2.5 py-1 text-[length:var(--text-caption)] font-medium text-[var(--text-primary)] shadow-[var(--shadow-subtle)]"
                                          >
                                            <ChamTrangThaiDichVu trangThai={tt} size="sm" />
                                            <span>{tenDv}</span>
                                          </span>
                                        );
                                      }

                                      return (
                                        <button
                                          key={danhMucId}
                                          type="button"
                                          onClick={() => onSuaDichVuNhanVien(nv.id, danhMucId)}
                                          title={moTaTitle}
                                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[var(--bg-canvas)] px-2.5 py-1 text-[length:var(--text-caption)] font-medium text-[var(--text-primary)] shadow-[var(--shadow-subtle)] transition-colors [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-control)] focus-visible:outline-2 focus-visible:outline-[var(--primary)]"
                                        >
                                          <ChamTrangThaiDichVu trangThai={tt} size="sm" />
                                          <span>{tenDv}</span>
                                        </button>
                                      );
                                    })
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      ) : khoa.dichVuHeThongLoc.length > 0 && khoa.nhanVien.length === 0 ? (
                        <p className="py-2 pl-6 text-[length:var(--text-caption)] text-[var(--text-primary)] opacity-55">
                          Chưa có nhân viên trong khoa
                        </p>
                      ) : null}

                      {khoa.dichVuHeThongLoc.length > 0 ? (
                        <div
                          className={cn(
                            'py-2.5 pl-6',
                            nhanVienHienThi.length > 0 && 'border-t border-[var(--border)]',
                          )}
                        >
                          <p className="mb-1.5 text-[length:var(--text-caption)] font-medium text-[var(--text-primary)] opacity-60">
                            Dịch vụ dùng chung khoa ({dinhDangSo(khoa.dichVuHeThongLoc.length)})
                          </p>
                          <div className="flex flex-wrap items-center gap-1.5">
                            {khoa.dichVuHeThongLoc.map((ht) => {
                              const danhMucId = layDanhMucIdHeThong(ht);
                              const dm = danhMucMap.get(danhMucId);
                              const soNgay = tinhSoNgayConLai(ht.ngayHetHan, ngayHienTaiIso);
                              const muc =
                                soNgay !== null
                                  ? tinhMucCanhBaoHan(soNgay, cauHinhNhacHan)
                                  : null;
                              const dotColor = muc
                                ? muc.dotColor
                                : MAU_TONE_CANH_BAO.green.dotColor;
                              const tenHienThi = dm
                                ? `${dm.tenDichVu} · ${ht.tenDoiTuong}`
                                : ht.tenDoiTuong;
                              const titleText = ht.ngayHetHan
                                ? `${tenHienThi} — Hết hạn ${dinhDangNgayIso(ht.ngayHetHan)}`
                                : tenHienThi;

                              if (coQuyenQuanLy && onSuaDichVuHeThong) {
                                return (
                                  <button
                                    key={ht.id}
                                    type="button"
                                    onClick={() => onSuaDichVuHeThong(ht)}
                                    title={titleText}
                                    className="inline-flex max-w-full cursor-pointer items-center gap-1.5 rounded-full bg-[var(--bg-canvas)] px-2.5 py-1 text-[length:var(--text-caption)] font-medium text-[var(--text-primary)] shadow-[var(--shadow-subtle)] transition-colors [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-control)] focus-visible:outline-2 focus-visible:outline-[var(--primary)]"
                                  >
                                    <StatusDot color={dotColor} className="h-2 w-2" />
                                    <span className="truncate">{tenHienThi}</span>
                                  </button>
                                );
                              }

                              return (
                                <span
                                  key={ht.id}
                                  title={titleText}
                                  className="inline-flex max-w-full items-center gap-1.5 rounded-full bg-[var(--bg-canvas)] px-2.5 py-1 text-[length:var(--text-caption)] font-medium text-[var(--text-primary)] shadow-[var(--shadow-subtle)]"
                                >
                                  <StatusDot color={dotColor} className="h-2 w-2" />
                                  <span className="truncate">{tenHienThi}</span>
                                </span>
                              );
                            })}
                          </div>
                        </div>
                      ) : null}
                    </div>
                  ) : null}
                </section>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

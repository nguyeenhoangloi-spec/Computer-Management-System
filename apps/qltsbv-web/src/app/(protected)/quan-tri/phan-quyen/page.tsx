'use client';

import {
  MA_QUYEN,
  laMaVaiTroRoot,
} from '@qltsbv/types';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';
import { IconChimNen, KeyRound, Lock, Save, Search, X } from '@/components/icons/qltsbv-icons';
import {
  MobileTopPillActions,
  MobileTopPillButton,
  useMobileHeaderSearch,
} from '@/components/layout/mobile-header-slot';
import { BaoVeTrang } from '@/components/phan-quyen/bao-ve-quyen';
import { ConfirmDestructiveDialog } from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  DataTable,
  DataTableBody,
  DataTableCard,
  DataTableFooter,
  DataTableHead,
  DataTableRow,
  DataTableScroll,
  DataTableTd,
  DataTableTh,
} from '@/components/ui/data-table';
import { EmptyState, ErrorState } from '@/components/ui/empty-error-state';
import {
  DataTableSkeleton,
  MobileListSkeleton,
  PageSuspenseSkeleton,
  type DataTableSkeletonColumn,
} from '@/components/ui/skeleton-patterns';
import { MacSearchInput } from '@/components/ui/mac-search-input';
import { MacSelect } from '@/components/ui/mac-select';
import { renderNocoFieldIcon } from '@/components/ui/noco-column-icon';
import { PageHeader } from '@/components/ui/page-header';
import { TableClearFilterButton, TableToolbar } from '@/components/ui/table-toolbar';
import { useHienSauTaiLanh } from '@/hooks/use-hien-sau-tai-lanh';
import { NGUOI_DUNG_QUERY_KEY } from '@/hooks/use-nguoi-dung-hien-tai';
import { goiApi } from '@/lib/api-client';
import { dinhDangSo } from '@/lib/format';
import {
  QUYEN_DANG_PHAT_TRIEN,
  TEN_TRANG,
  chuanHoaTenQuyen,
  chuanHoaTenVaiTro,
  layNhanNhomQuyen,
  soSanhThuTuQuyen,
} from '@/lib/thuat-ngu';
import { cn } from '@/lib/utils';

interface QuyenItem {
  id: string;
  maQuyen: string;
  tenQuyen: string;
  nhomQuyen: string;
}

interface VaiTroFull {
  id: string;
  maVaiTro: string;
  tenVaiTro: string;
  soNguoiDung: number;
  quyen: QuyenItem[];
}

function MaTranPhanQuyenNoiDung() {
  const queryClient = useQueryClient();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const quyenDinhVi = searchParams.get('quyen')?.trim() ?? '';
  const vaiTroDinhVi = searchParams.get('vaiTro')?.trim() ?? '';

  const [timKiem, setTimKiem] = useState('');
  const [vaiTroMobileId, setVaiTroMobileId] = useState('');
  const [thayDoi, setThayDoi] = useState<Record<string, Set<string>>>({});
  const [moXacNhanLuu, setMoXacNhanLuu] = useState(false);
  const nutLuuRef = useRef<HTMLButtonElement | null>(null);
  const rowRefs = useRef<Record<string, HTMLTableRowElement | null>>({});

  const rolesQuery = useQuery<VaiTroFull[]>({
    queryKey: ['vai-tro', 'list'],
    queryFn: () => goiApi<VaiTroFull[]>('/vai-tro'),
    placeholderData: keepPreviousData,
  });

  const permsQuery = useQuery<QuyenItem[]>({
    queryKey: ['phan-quyen', 'list'],
    queryFn: () => goiApi<QuyenItem[]>('/phan-quyen'),
    placeholderData: keepPreviousData,
  });

  const canRevealSauTaiLanh = useHienSauTaiLanh(rolesQuery.isLoading || permsQuery.isLoading);
  const dangTaiLaiNhe = rolesQuery.isPlaceholderData || permsQuery.isPlaceholderData;

  const luuMutation = useMutation({
    mutationFn: async (
      danhSachLuu: Array<{ role: VaiTroFull; quyenIds: string[] }>,
    ): Promise<{
      thanhCongIds: string[];
      thatBai: Array<{ tenVaiTro: string; thongDiep: string }>;
    }> => {
      const thanhCongIds: string[] = [];
      const thatBai: Array<{ tenVaiTro: string; thongDiep: string }> = [];
      for (const { role, quyenIds } of danhSachLuu) {
        try {
          await goiApi(`/vai-tro/${role.id}/quyen`, {
            method: 'PUT',
            body: JSON.stringify({ quyenIds }),
          });
          thanhCongIds.push(role.id);
        } catch (err) {
          thatBai.push({
            tenVaiTro: chuanHoaTenVaiTro(role.tenVaiTro, role.maVaiTro),
            thongDiep:
              err instanceof Error ? err.message : 'Không thể cập nhật phân quyền. Vui lòng thử lại.',
          });
        }
      }
      return { thanhCongIds, thatBai };
    },
    onSuccess: ({ thanhCongIds, thatBai }) => {
      setMoXacNhanLuu(false);
      if (thanhCongIds.length > 0) {
        setThayDoi((prev) => {
          const next = { ...prev };
          for (const id of thanhCongIds) {
            delete next[id];
          }
          return next;
        });
        void queryClient.invalidateQueries({ queryKey: ['vai-tro'] });
        void queryClient.invalidateQueries({ queryKey: NGUOI_DUNG_QUERY_KEY });
        void queryClient.invalidateQueries({ queryKey: ['nguoi-dung'] });
      }
      if (thatBai.length === 0) {
        toast.success(
          thanhCongIds.length === 1
            ? 'Đã lưu phân quyền.'
            : `Đã lưu phân quyền cho ${dinhDangSo(thanhCongIds.length)} vai trò.`,
        );
      } else if (thanhCongIds.length === 0) {
        const loiDau = thatBai[0];
        toast.error(
          thatBai.length === 1 && loiDau
            ? loiDau.thongDiep
            : `Không thể lưu phân quyền cho ${dinhDangSo(thatBai.length)} vai trò. Vui lòng thử lại.`,
        );
      } else {
        toast.warning(
          `Đã lưu ${dinhDangSo(thanhCongIds.length)} vai trò; không thể lưu ${dinhDangSo(thatBai.length)} vai trò: ${thatBai.map((x) => x.tenVaiTro).join(', ')}.`,
        );
      }
    },
    onError: (err) => {
      setMoXacNhanLuu(false);
      toast.error(
        err instanceof Error ? err.message : 'Không thể cập nhật phân quyền. Vui lòng thử lại.',
      );
    },
  });

  const roles = useMemo(() => rolesQuery.data ?? [], [rolesQuery.data]);
  const perms = useMemo(() => permsQuery.data ?? [], [permsQuery.data]);

  // Cuon tu dong toi dong quyen duoc dinh vi tu link chup gui Admin
  useEffect(() => {
    if (!quyenDinhVi || perms.length === 0) return;
    const el = rowRefs.current[quyenDinhVi];
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [perms.length, quyenDinhVi]);

  const permsHienThi = useMemo(() => {
    const q = timKiem.trim().toLowerCase();
    return perms
      .filter((p) => {
        if (q) {
          const hay = `${p.maQuyen} ${chuanHoaTenQuyen(p.tenQuyen, p.maQuyen)} ${layNhanNhomQuyen(p.nhomQuyen)}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => soSanhThuTuQuyen(a.maQuyen, b.maQuyen));
  }, [perms, timKiem]);

  const tapVaiTroCoThayDoi = useMemo(() => {
    const ids = new Set<string>();
    for (const role of roles) {
      const draft = thayDoi[role.id];
      if (!draft) continue;
      const goc = new Set(role.quyen.map((q) => q.id));
      if (draft.size !== goc.size) {
        ids.add(role.id);
        continue;
      }
      for (const id of draft) {
        if (!goc.has(id)) {
          ids.add(role.id);
          break;
        }
      }
    }
    return ids;
  }, [roles, thayDoi]);

  const vaiTroCoThayDoi = useMemo(
    () => roles.filter((r) => tapVaiTroCoThayDoi.has(r.id)),
    [roles, tapVaiTroCoThayDoi],
  );

  const tongSoThayDoi = useMemo(() => {
    let tong = 0;
    for (const role of vaiTroCoThayDoi) {
      const draft = thayDoi[role.id];
      if (!draft) continue;
      const goc = new Set(role.quyen.map((q) => q.id));
      for (const id of draft) {
        if (!goc.has(id)) tong += 1;
      }
      for (const id of goc) {
        if (!draft.has(id)) tong += 1;
      }
    }
    return tong;
  }, [thayDoi, vaiTroCoThayDoi]);

  const coThayDoi = vaiTroCoThayDoi.length > 0;

  function layTapQuyen(role: VaiTroFull): Set<string> {
    return thayDoi[role.id] ?? new Set(role.quyen.map((q) => q.id));
  }

  function toggleQuyen(role: VaiTroFull, perm: QuyenItem, checked: boolean) {
    if (luuMutation.isPending) return;
    if (laMaVaiTroRoot(role.maVaiTro)) {
      toast.warning(
        'Vai trò Quản trị hệ thống luôn có toàn bộ quyền hệ thống và không thể điều chỉnh.',
      );
      return;
    }
    setThayDoi((prev) => {
      const goc = new Set(role.quyen.map((q) => q.id));
      const base = prev[role.id] ?? goc;
      const nextSet = new Set(base);
      if (checked) nextSet.add(perm.id);
      else nextSet.delete(perm.id);

      const giongGoc =
        nextSet.size === goc.size && [...nextSet].every((id) => goc.has(id));
      if (giongGoc) {
        const next = { ...prev };
        delete next[role.id];
        return next;
      }
      return { ...prev, [role.id]: nextSet };
    });
  }

  function boTatCaThayDoi() {
    if (luuMutation.isPending) return;
    setThayDoi({});
  }

  const vaiTroDinhViObj = vaiTroDinhVi ? roles.find((r) => r.maVaiTro === vaiTroDinhVi) : undefined;
  const quyenDinhViObj = quyenDinhVi ? perms.find((p) => p.maQuyen === quyenDinhVi) : undefined;

  const { openSearch: moTimKiemHeader } = useMobileHeaderSearch({
    value: timKiem,
    placeholder: 'Tìm theo tên quyền hoặc phân hệ...',
    ariaLabel: 'Tìm kiếm theo tên quyền hoặc phân hệ',
    onValueChange: setTimKiem,
    onClear: () => setTimKiem(''),
  });

  return (
    <div className="flex flex-col gap-3 md:gap-4 lg:h-[calc(100dvh-84px)] lg:min-h-[480px]">
      <MobileTopPillActions>
        <MobileTopPillButton ariaLabel="Tìm kiếm quyền" onClick={moTimKiemHeader}>
          <Search className="h-[19px] w-[19px]" aria-hidden="true" />
        </MobileTopPillButton>
      </MobileTopPillActions>

      <PageHeader title={TEN_TRANG.PHAN_QUYEN} />

      <TableToolbar
        className="hidden md:block"
        search={
          <MacSearchInput
            value={timKiem}
            onValueChange={setTimKiem}
            className="min-w-0 flex-1 sm:flex-none"
            placeholder="Tìm theo tên quyền hoặc phân hệ..."
            aria-label="Tìm kiếm theo tên quyền hoặc phân hệ"
          />
        }
      />

      {/* Thanh định vị khi Admin mở đường dẫn từ thông báo 403 của nhân viên */}
      {quyenDinhVi ? (
        <div
          role="status"
          className="relative shrink-0 overflow-hidden flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-12)] bg-[var(--primary-soft)] px-4 py-3 text-[length:var(--text-caption)]"
        >
          <IconChimNen tone="emerald" className="-bottom-6 -right-3 opacity-[0.09] dark:opacity-[0.12]">
            <KeyRound className="h-24 w-24" strokeWidth={1.15} />
          </IconChimNen>
          <div className="relative z-10 min-w-0 space-y-0.5">
            <p className="font-medium text-[var(--primary)]">Đang định vị quyền cần cấp</p>
            <p className="text-[var(--text-primary)] [overflow-wrap:anywhere]">
              Quyền:{' '}
              <strong>
                {quyenDinhViObj
                  ? chuanHoaTenQuyen(quyenDinhViObj.tenQuyen, quyenDinhViObj.maQuyen)
                  : quyenDinhVi}
              </strong>
              {vaiTroDinhVi ? (
                <>
                  {' '}
                  · Vai trò:{' '}
                  <strong>
                    {vaiTroDinhViObj
                      ? chuanHoaTenVaiTro(vaiTroDinhViObj.tenVaiTro, vaiTroDinhViObj.maVaiTro)
                      : vaiTroDinhVi}
                  </strong>
                </>
              ) : null}
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="relative z-10"
            onClick={() => router.replace(pathname, { scroll: false })}
          >
            <X className="h-3.5 w-3.5" /> Xem tất cả
          </Button>
        </div>
      ) : null}

      {rolesQuery.isLoading || permsQuery.isLoading ? (
        <>
          <DataTableSkeleton
            hasIndexGutter={false}
            hasFooter={false}
            columns={
              [
                { width: '36%', variant: 'primary-sub' },
                { width: '12.8%', variant: 'checkbox', align: 'center' },
                { width: '12.8%', variant: 'checkbox', align: 'center' },
                { width: '12.8%', variant: 'checkbox', align: 'center' },
                { width: '12.8%', variant: 'checkbox', align: 'center' },
                { width: '12.8%', variant: 'checkbox', align: 'center' },
              ] satisfies DataTableSkeletonColumn[]
            }
            rows={10}
            ariaLabel="Đang tải bảng ma trận phân quyền"
            className="hidden md:flex"
          />
          <MobileListSkeleton
            rows={6}
            leading="none"
            trailing="badge"
            className="md:hidden"
          />
        </>
      ) : rolesQuery.isError || permsQuery.isError ? (
        <ErrorState
          tieuDe="Chưa tải được bảng phân quyền"
          thongDiep={
            (rolesQuery.error ?? permsQuery.error) instanceof Error
              ? ((rolesQuery.error ?? permsQuery.error) as Error).message
              : 'Hệ thống tạm thời chưa phản hồi.\nNhấn "Thử lại" để tải lại dữ liệu.'
          }
          onThuLai={() => {
            void rolesQuery.refetch();
            void permsQuery.refetch();
          }}
        />
      ) : roles.length === 0 || permsHienThi.length === 0 ? (
        <EmptyState
          minhHoa={roles.length === 0 ? 'trang-thai/bao-mat' : 'bo-loc/phan-quyen'}
          tieuDe={
            roles.length === 0
              ? 'Chưa có vai trò để phân quyền'
              : 'Không tìm thấy quyền phù hợp'
          }
          moTa={
            roles.length === 0
              ? 'Tạo vai trò trước khi thiết lập phân quyền.'
              : 'Thử đổi từ khóa hoặc nhấn "Đặt lại".'
          }
          hanhDong={
            timKiem ? (
              <TableClearFilterButton variant="control" onClick={() => setTimKiem('')} />
            ) : undefined
          }
        />
      ) : (
        <>
        <DataTableCard
          key="phan-quyen-ready"
          reveal={canRevealSauTaiLanh}
          className={cn(
            'hidden min-h-0 md:flex md:flex-1 md:flex-col transition-opacity duration-[var(--duration-fast)] ease-[var(--ease-out)]',
            dangTaiLaiNhe && 'opacity-75',
          )}
        >
          <DataTableScroll className="max-h-[calc(100dvh-195px)] min-h-0 flex-1 lg:max-h-none">
            <DataTable>
              <DataTableHead>
                <tr>
                  <DataTableTh
                    data-pin-edge="left"
                    className="md:sticky md:left-0 md:z-20 min-w-[260px] md:bg-[var(--noco-grid-header-bg)]"
                  >
                    Quyền
                  </DataTableTh>
                  {roles.map((r) => {
                    const tenVaiTro = chuanHoaTenVaiTro(r.tenVaiTro, r.maVaiTro);
                    const coSua = tapVaiTroCoThayDoi.has(r.id);
                    const laCotDinhVi = Boolean(vaiTroDinhVi && r.maVaiTro === vaiTroDinhVi);
                    return (
                      <DataTableTh
                        key={r.id}
                        title={tenVaiTro}
                        icon={renderNocoFieldIcon('role')}
                        className={cn(
                          'w-[220px] min-w-[152px] text-center',
                          laCotDinhVi && 'bg-[var(--primary-soft)]/70',
                          coSua && 'text-[var(--primary)]',
                        )}
                      >
                        <span className="relative inline-flex min-w-0 max-w-[220px] items-center justify-center leading-normal align-middle">
                          <span className="min-w-0 truncate">{tenVaiTro}</span>
                          {coSua ? (
                            <>
                              <span
                                className="absolute -right-2.5 top-1/2 h-1.5 w-1.5 -translate-y-1/2 rounded-full bg-[var(--primary)]"
                                aria-hidden="true"
                              />
                              <span className="sr-only"> (có thay đổi chưa lưu)</span>
                            </>
                          ) : null}
                        </span>
                      </DataTableTh>
                    );
                  })}
                </tr>
              </DataTableHead>
            <DataTableBody>
              {permsHienThi.map((p) => {
                const laDongDinhVi = Boolean(quyenDinhVi && p.maQuyen === quyenDinhVi);
                return (
                  <DataTableRow
                    key={p.id}
                    ref={(el) => {
                      rowRefs.current[p.maQuyen] = el;
                    }}
                    selected={laDongDinhVi}
                  >
                    <DataTableTd data-pin-edge="left" className="md:sticky md:left-0 md:z-[1]">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <p className="text-[length:var(--text-caption)] font-medium text-[var(--text-primary)] [overflow-wrap:anywhere]">
                          {chuanHoaTenQuyen(p.tenQuyen, p.maQuyen)}
                        </p>
                        {laDongDinhVi ? (
                          <span className="rounded-full bg-[var(--primary-solid)] px-2 py-0.5 text-[length:var(--text-caption)] font-normal text-[var(--text-on-primary)] whitespace-nowrap">
                            Cần cấp
                          </span>
                        ) : null}
                        {QUYEN_DANG_PHAT_TRIEN.has(p.maQuyen) ? (
                          <span
                            title="Phân hệ này đang phát triển; quyền đã cấp sẽ tự động có hiệu lực khi tính năng ra mắt."
                            className="rounded-full bg-[var(--warning-soft)] px-2 py-0.5 text-[length:var(--text-caption)] font-normal text-[var(--warning)] whitespace-nowrap"
                          >
                            Đang phát triển
                          </span>
                        ) : null}
                      </div>
                    </DataTableTd>
                    {roles.map((r) => {
                      const tenVaiTro = chuanHoaTenVaiTro(r.tenVaiTro, r.maVaiTro);
                      const laQuyenBaoVe = laMaVaiTroRoot(r.maVaiTro);
                      const checked = laQuyenBaoVe ? true : layTapQuyen(r).has(p.id);
                      const laODinhVi =
                        laDongDinhVi && Boolean(vaiTroDinhVi && r.maVaiTro === vaiTroDinhVi);
                      return (
                        <DataTableTd
                          key={r.id}
                          className={cn(
                            'text-center',
                            laODinhVi && 'bg-[var(--primary-soft)] shadow-[var(--shadow-selection-soft)]',
                          )}
                        >
                          <div className="flex items-center justify-center gap-1">
                            <Checkbox
                              aria-label={`${tenVaiTro} — ${chuanHoaTenQuyen(p.tenQuyen, p.maQuyen)}`}
                              checked={checked}
                              disabled={laQuyenBaoVe || luuMutation.isPending}
                              onCheckedChange={(v) => toggleQuyen(r, p, Boolean(v))}
                            />
                            {laQuyenBaoVe ? (
                              <span title="Vai trò Quản trị hệ thống luôn có toàn bộ quyền hệ thống.">
                                <Lock
                                  className="h-3 w-3 text-[var(--text-primary)]"
                                  aria-hidden="true"
                                />
                              </span>
                            ) : null}
                          </div>
                        </DataTableTd>
                      );
                    })}
                  </DataTableRow>
                );
              })}
            </DataTableBody>
          </DataTable>
        </DataTableScroll>
        <DataTableFooter className="mt-auto shrink-0 flex-nowrap">
          <div
            role="status"
            aria-live="polite"
            className="flex min-h-[20px] min-w-0 flex-1 items-center gap-2 text-[var(--text-primary)]"
          >
            {coThayDoi ? (
              <>
                <span
                  className="h-2 w-2 shrink-0 rounded-full bg-[var(--primary)]"
                  aria-hidden="true"
                />
                <span
                  className="truncate tabular-nums text-[var(--text-primary)]"
                  title={vaiTroCoThayDoi
                    .map((r) => chuanHoaTenVaiTro(r.tenVaiTro, r.maVaiTro))
                    .join(', ')}
                >
                  {vaiTroCoThayDoi.length === 1 ? (
                    <>
                      Chưa lưu:{' '}
                      <strong className="font-semibold">
                        {chuanHoaTenVaiTro(
                          vaiTroCoThayDoi[0]?.tenVaiTro,
                          vaiTroCoThayDoi[0]?.maVaiTro,
                        )}
                      </strong>{' '}
                      ({dinhDangSo(tongSoThayDoi)}&nbsp;thay đổi)
                    </>
                  ) : (
                    <>
                      Chưa lưu:{' '}
                      <strong className="font-semibold">
                        {dinhDangSo(vaiTroCoThayDoi.length)}&nbsp;vai trò
                      </strong>{' '}
                      ({dinhDangSo(tongSoThayDoi)}&nbsp;thay đổi)
                    </>
                  )}
                </span>
              </>
            ) : null}
          </div>
          <div className="ml-auto flex shrink-0 items-center justify-end gap-2">
            <Button
              type="button"
              variant="control"
              size="sm"
              disabled={!coThayDoi || luuMutation.isPending}
              aria-hidden={!coThayDoi || undefined}
              tabIndex={coThayDoi ? 0 : -1}
              className={cn(
                'min-h-[44px] md:min-h-[36px] shrink-0 transition-opacity duration-[var(--duration-fast)]',
                !coThayDoi && 'invisible pointer-events-none',
              )}
              onClick={boTatCaThayDoi}
            >
              Hủy thay đổi
            </Button>
            <Button
              ref={nutLuuRef}
              type="button"
              size="sm"
              variant={coThayDoi ? 'primary' : 'outline'}
              disabled={!coThayDoi}
              dangTai={luuMutation.isPending}
              className="min-h-[44px] md:min-h-[36px] shrink-0"
              onClick={() => setMoXacNhanLuu(true)}
            >
              <Save className="h-3.5 w-3.5" aria-hidden="true" />
              Lưu thay đổi
            </Button>
          </div>
        </DataTableFooter>
      </DataTableCard>

      {/* Giao diện phân quyền gọn theo từng vai trò trên Mobile (< 768px) — không cuộn ngang ma trận */}
      {(() => {
        const vaiTroMacDinh =
          (vaiTroDinhVi ? roles.find((r) => r.maVaiTro === vaiTroDinhVi) : undefined) ??
          roles.find((r) => !laMaVaiTroRoot(r.maVaiTro)) ??
          roles[0];
        const vaiTroDangXem =
          roles.find((r) => r.id === vaiTroMobileId) ?? vaiTroMacDinh;
        if (!vaiTroDangXem) return null;
        const laRootMobile = laMaVaiTroRoot(vaiTroDangXem.maVaiTro);
        const tapQuyenMobile = layTapQuyen(vaiTroDangXem);
        return (
          <div
            className={cn(
              'space-y-3 md:hidden transition-opacity duration-[var(--duration-fast)] ease-[var(--ease-out)]',
              canRevealSauTaiLanh && 'mac-content-reveal',
              dangTaiLaiNhe && 'opacity-75',
            )}
          >
            <div className="flex items-center justify-between gap-2 px-1 text-[length:var(--text-caption)] tabular-nums text-[var(--text-primary)]">
              <span className="font-medium opacity-70">
                {dinhDangSo(permsHienThi.length)} quyền
              </span>
              {timKiem.trim() ? (
                <button
                  type="button"
                  onClick={() => setTimKiem('')}
                  className="cursor-pointer font-medium text-[var(--primary)]"
                >
                  Xóa tìm kiếm
                </button>
              ) : null}
            </div>

            <MacSelect
              size="md"
              ariaLabel="Chọn vai trò cần phân quyền"
              value={vaiTroDangXem.id}
              onChange={setVaiTroMobileId}
              className="w-full"
              options={roles.map((r) => {
                const tenVaiTro = chuanHoaTenVaiTro(r.tenVaiTro, r.maVaiTro);
                return {
                  value: r.id,
                  label: tapVaiTroCoThayDoi.has(r.id) ? `${tenVaiTro} (chưa lưu)` : tenVaiTro,
                };
              })}
            />

            {laRootMobile ? (
              <p className="rounded-[var(--radius-card-sheet)] bg-[var(--primary-soft)] px-4 py-2.5 text-[length:var(--text-caption)] text-[var(--primary)]">
                Vai trò Quản trị hệ thống luôn có toàn bộ quyền hệ thống. Hãy chọn vai trò khác để
                điều chỉnh.
              </p>
            ) : null}

            <div className="tg-list-card">
              {permsHienThi.map((p) => {
                const checked = laRootMobile ? true : tapQuyenMobile.has(p.id);
                const laDongDinhVi = Boolean(quyenDinhVi && p.maQuyen === quyenDinhVi);
                return (
                  <label
                    key={p.id}
                    className={cn(
                      'tg-list-row flex min-h-[52px] items-center justify-between gap-3 px-[var(--tg-row-px)] py-3',
                      !laRootMobile && 'cursor-pointer',
                      laDongDinhVi && 'bg-[var(--bg-row-selected)]',
                    )}
                  >
                    <div className="min-w-0 flex-1">
                      <span className="block text-[length:var(--text-label)] font-medium leading-snug text-[var(--text-primary)] [overflow-wrap:anywhere]">
                        {chuanHoaTenQuyen(p.tenQuyen, p.maQuyen)}
                      </span>
                      {laDongDinhVi || QUYEN_DANG_PHAT_TRIEN.has(p.maQuyen) ? (
                        <div className="mt-1 flex flex-wrap gap-1">
                          {laDongDinhVi ? (
                            <span className="rounded-full bg-[var(--primary-solid)] px-2 py-0.5 text-[length:var(--text-caption)] font-normal text-[var(--text-on-primary)] whitespace-nowrap">
                              Cần cấp
                            </span>
                          ) : null}
                          {QUYEN_DANG_PHAT_TRIEN.has(p.maQuyen) ? (
                            <span
                              title="Phân hệ này đang phát triển; quyền đã cấp sẽ tự động có hiệu lực khi tính năng ra mắt."
                              className="rounded-full bg-[var(--warning-soft)] px-2 py-0.5 text-[length:var(--text-caption)] font-normal text-[var(--warning)] whitespace-nowrap"
                            >
                              Đang phát triển
                            </span>
                          ) : null}
                        </div>
                      ) : null}
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      {laRootMobile ? (
                        <Lock className="h-3.5 w-3.5 text-[var(--text-primary)] opacity-60" aria-hidden="true" />
                      ) : null}
                      <Checkbox
                        aria-label={`${chuanHoaTenVaiTro(vaiTroDangXem.tenVaiTro, vaiTroDangXem.maVaiTro)} — ${chuanHoaTenQuyen(p.tenQuyen, p.maQuyen)}`}
                        checked={checked}
                        disabled={laRootMobile || luuMutation.isPending}
                        onCheckedChange={(v) => toggleQuyen(vaiTroDangXem, p, Boolean(v))}
                      />
                    </div>
                  </label>
                );
              })}
            </div>

            {coThayDoi ? (
              <div className="sticky bottom-3 z-20 flex items-center justify-between gap-2 rounded-[var(--radius-mobile-card)] bg-[var(--tg-mobile-card)] p-3 shadow-[var(--tg-dock-shadow)]">
                <div
                  role="status"
                  aria-live="polite"
                  className="min-w-0 flex-1 truncate px-1 text-[length:var(--text-caption)] tabular-nums text-[var(--text-primary)]"
                >
                  Chưa lưu: <strong>{dinhDangSo(tongSoThayDoi)}</strong> thay đổi
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <Button
                    type="button"
                    variant="control"
                    size="sm"
                    disabled={luuMutation.isPending}
                    className="shrink-0 rounded-full"
                    onClick={boTatCaThayDoi}
                  >
                    Hủy
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="primary"
                    dangTai={luuMutation.isPending}
                    className="shrink-0 rounded-full"
                    onClick={() => setMoXacNhanLuu(true)}
                  >
                    <Save className="h-3.5 w-3.5" aria-hidden="true" />
                    Lưu
                  </Button>
                </div>
              </div>
            ) : null}
          </div>
        );
      })()}
      </>
      )}

      <ConfirmDestructiveDialog
        open={moXacNhanLuu && coThayDoi}
        onOpenChange={(open) => {
          if (!open) {
            setMoXacNhanLuu(false);
            requestAnimationFrame(() => nutLuuRef.current?.focus());
          }
        }}
        bieuTuong="phan-quyen"
        tieuDe={
          vaiTroCoThayDoi.length === 1
            ? `Lưu quyền "${chuanHoaTenVaiTro(vaiTroCoThayDoi[0]?.tenVaiTro, vaiTroCoThayDoi[0]?.maVaiTro)}"?`
            : `Lưu quyền ${dinhDangSo(vaiTroCoThayDoi.length)} vai trò?`
        }
        moTa={
          vaiTroCoThayDoi.length === 1 && vaiTroCoThayDoi[0]
            ? `Áp dụng ngay ${dinhDangSo(tongSoThayDoi)} thay đổi cho ${dinhDangSo(vaiTroCoThayDoi[0].soNguoiDung)} tài khoản.`
            : vaiTroCoThayDoi.length > 1
              ? `Áp dụng ngay ${dinhDangSo(tongSoThayDoi)} thay đổi cho: ${vaiTroCoThayDoi.map((r) => chuanHoaTenVaiTro(r.tenVaiTro, r.maVaiTro)).join(', ')}.`
              : ''
        }
        nhanXacNhan="Lưu thay đổi"
        bienThe="primary"
        dangXuLy={luuMutation.isPending}
        onConfirm={() => {
          if (!coThayDoi || luuMutation.isPending) return;
          luuMutation.mutate(
            vaiTroCoThayDoi.map((role) => ({
              role,
              quyenIds: [...layTapQuyen(role)],
            })),
          );
        }}
      />
    </div>
  );
}

export default function MaTranPhanQuyenPage() {
  return (
    <BaoVeTrang quyenYeuCau={MA_QUYEN.VAI_TRO_QUAN_LY} tenChucNang="Quản lý phân quyền">
      <Suspense fallback={<PageSuspenseSkeleton variant="table" />}>
        <MaTranPhanQuyenNoiDung />
      </Suspense>
    </BaoVeTrang>
  );
}

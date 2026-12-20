import { BadRequestException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  type CauHinhZabbixTrangThai,
  type ChiSoZabbixTongQuan,
  type GiamSatZabbixTongQuanResponse,
  type TrangThaiHostZabbix,
  type ZabbixAuthMode,
  type ZabbixDiskItem,
  type ZabbixHistoryPoint,
  type ZabbixHostDetailResponse,
  type ZabbixHostGroupStat,
  type ZabbixHostItem,
  type ZabbixHostItemLatest,
  type ZabbixNetworkPoint,
  type ZabbixNguonCauHinh,
  type ZabbixSuCoItem,
  type ZabbixTagItem,
  type ZabbixTestConnectionResponse,
  type ZabbixTimeRange,
} from '@qltsbv/types';
import {
  kiemTraZabbixUrlAnToan,
  type CauHinhZabbixInput,
  type KiemTraZabbixInput,
} from '@qltsbv/validation';
import { AuditLogService } from '../../common/audit/audit-log.service';
import type { NguoiDungXacThuc } from '../../common/decorators/auth.decorators';
import { PrismaService } from '../../common/prisma/prisma.service';
import { EncryptionService } from '../../common/security/encryption.service';

const NHOM_CAU_HINH_GIAM_SAT = 'GIAM_SAT';

export const KHOA_ZABBIX = {
  ENABLED: 'ZABBIX_ENABLED',
  URL: 'ZABBIX_URL',
  DASHBOARD_ID: 'ZABBIX_DASHBOARD_ID',
  AUTH_MODE: 'ZABBIX_AUTH_MODE',
  USERNAME: 'ZABBIX_USERNAME',
  SECRET_ENC: 'ZABBIX_SECRET_ENC',
} as const;

const TAT_CA_KHOA_ZABBIX = Object.values(KHOA_ZABBIX);

const ZABBIX_TIMEOUT_MS = 7_500;
const ZABBIX_CACHE_TTL_MS = 15_000;
const MAX_CHART_POINTS = 64;

const RANGE_SECONDS: Record<ZabbixTimeRange, number> = {
  '1h': 3_600,
  '6h': 21_600,
  '24h': 86_400,
  '7d': 604_800,
};

interface ZabbixRpcResponse<T> {
  result?: T;
  error?: { code?: number; message?: string; data?: string };
}

interface ZabbixRawDashboard {
  dashboardid?: string | number;
  name?: string;
}

interface ZabbixRawInterface {
  ip?: string;
  available?: string | number;
  error?: string;
  main?: string | number;
}

interface ZabbixRawHost {
  hostid?: string | number;
  host?: string;
  name?: string;
  status?: string | number;
  interfaces?: ZabbixRawInterface[];
  hostgroups?: Array<{ groupid?: string | number; name?: string }>;
}

interface ZabbixRawItem {
  itemid?: string | number;
  hostid?: string | number;
  name?: string;
  key_?: string;
  lastvalue?: string;
  lastclock?: string | number;
  units?: string;
  value_type?: string | number;
}

interface ZabbixRawProblem {
  eventid?: string | number;
  objectid?: string | number;
  name?: string;
  severity?: string | number;
  clock?: string | number;
  acknowledged?: string | number;
  tags?: Array<{ tag?: string; value?: string }>;
}

interface ZabbixRawTrigger {
  triggerid?: string | number;
  status?: string | number;
  hosts?: Array<{ hostid?: string | number; name?: string; host?: string }>;
}

interface ZabbixRawHistory {
  itemid?: string | number;
  clock?: string | number;
  value?: string;
}

interface ZabbixRawTrend {
  itemid?: string | number;
  clock?: string | number;
  value_avg?: string;
}

interface ResolvedZabbixConfig {
  choPhepKetNoi: boolean;
  baseUrl: string | null;
  apiUrl: string | null;
  dashboardId: string;
  cheDoXacThuc: ZabbixAuthMode;
  tenDangNhap: string;
  biMat: string;
  duPhongTaiKhoan: { tenDangNhap: string; biMat: string } | null;
  loiGiaiMa: boolean;
  nguonCauHinh: ZabbixNguonCauHinh;
  capNhatLuc: string | null;
}

interface RequestAuditContext {
  ip: string | null;
  requestId: string | null;
}

class ZabbixAuthError extends Error {}

function chuanHoaBaseUrl(raw?: string | null): string | null {
  const trimmed = raw?.trim();
  if (!trimmed || !kiemTraZabbixUrlAnToan(trimmed)) return null;
  try {
    const parsed = new URL(trimmed);
    const cleanPath = parsed.pathname
      .replace(/\/(?:api_jsonrpc|zabbix)\.php\/?$/i, '')
      .replace(/\/+$/, '');
    return `${parsed.origin}${cleanPath}`;
  } catch {
    return null;
  }
}

function laGiaTriPlaceholderEnv(raw?: string | null): boolean {
  const val = raw?.trim() ?? '';
  if (!val) return true;
  return /^(THAY_DOI_|YOUR_|CHANGE_ME|REPLACE_ME|<)/i.test(val);
}

function phanTichItemMangBps(
  key: string,
  units?: string,
): { direction: 'in' | 'out'; multiplier: number } | null {
  const m = /^net\.if\.(in|out)\[([^\]]+)\]$/i.exec(key);
  if (!m?.[1] || !m[2]) return null;
  const direction = m[1].toLowerCase() as 'in' | 'out';
  const rawArgs = m[2].trim();

  let secondArg = '';
  if (rawArgs.startsWith('"')) {
    let idx = 1;
    while (idx < rawArgs.length) {
      if (rawArgs[idx] === '\\') {
        idx += 2;
        continue;
      }
      if (rawArgs[idx] === '"') {
        idx += 1;
        break;
      }
      idx += 1;
    }
    const rest = rawArgs.slice(idx).trim();
    if (rest.startsWith(',')) {
      secondArg = rest.slice(1).trim().replace(/^["']|["']$/g, '').toLowerCase();
    }
  } else {
    const commaIdx = rawArgs.indexOf(',');
    if (commaIdx !== -1) {
      secondArg = rawArgs
        .slice(commaIdx + 1)
        .trim()
        .replace(/^["']|["']$/g, '')
        .toLowerCase();
    }
  }

  if (secondArg && secondArg !== 'bytes') {
    return null;
  }

  const cleanUnits = (units ?? '').trim().replace(/^!/, '');
  if (
    cleanUnits &&
    cleanUnits !== 'bps' &&
    cleanUnits !== 'Bps' &&
    cleanUnits !== 'B' &&
    cleanUnits !== 'bytes'
  ) {
    return null;
  }
  return {
    direction,
    multiplier: cleanUnits === 'Bps' ? 8 : 1,
  };
}

function chuanHoaDashboardId(raw?: string | null): string {
  const trimmed = raw?.trim();
  if (!trimmed || !/^\d+$/.test(trimmed)) return '1';
  return trimmed;
}

function taoUrlDashboard(baseUrl: string | null, dashboardId: string): string | null {
  if (!baseUrl) return null;
  return `${baseUrl}/zabbix.php?action=dashboard.view&dashboardid=${encodeURIComponent(dashboardId)}`;
}

function docSoThuc(raw?: string | number | null): number | null {
  if (raw === null || raw === undefined || raw === '') return null;
  const n = Number(raw);
  return Number.isFinite(n) ? n : null;
}

function chuanHoaMucDo(raw?: string | number): 0 | 1 | 2 | 3 | 4 | 5 {
  const n = Number(raw ?? 0);
  if (!Number.isFinite(n) || n <= 0) return 0;
  if (n >= 5) return 5;
  return Math.trunc(n) as 0 | 1 | 2 | 3 | 4 | 5;
}

function rutGonHeDieuHanh(raw?: string): string | null {
  const text = raw?.trim();
  if (!text) return null;
  const winMatch = text.match(
    /^(Windows(?:\s+Server)?\s+\d{4}(?:\s+R2)?(?:\s+\w+)?|Windows\s+\d+(?:\s+\w+)?)/i,
  );
  if (winMatch?.[1]) return winMatch[1].trim();
  const linuxMatch = text.match(
    /^(Ubuntu|Debian|Rocky Linux|CentOS|AlmaLinux|Red Hat|Oracle Linux)[^\n,(]{0,36}/i,
  );
  if (linuxMatch?.[0]) return linuxMatch[0].trim();
  return text.length > 48 ? `${text.slice(0, 48).trim()}…` : text;
}

function tachNhanODia(driveKey: string, itemName: string): string {
  const bracketMatch = itemName.match(/FS\s*\[([^\]]+)\]/i);
  if (bracketMatch?.[1]) {
    const inside = bracketMatch[1].trim();
    const cleaned = inside.replace(/^\(([^)]+)\)$/, '$1').replace(/(\S)\(/, '$1 (');
    return cleaned || driveKey;
  }
  return driveKey;
}

function tachMaODia(driveKey: string): string {
  const trimmed = driveKey.trim();
  const winDrive = trimmed.match(/^([A-Za-z]):/);
  if (winDrive?.[1]) return winDrive[1].toUpperCase();
  return trimmed.toUpperCase();
}

function lamTron2ChuSo(val: number): number {
  return Math.max(0, Math.min(100, Math.round(val * 100) / 100));
}

function lamTronSo2(val: number): number {
  return Math.round(val * 100) / 100;
}

function giamMauLichSu(
  points: Array<{ clock: number; giaTri: number }>,
  maxPoints = MAX_CHART_POINTS,
): ZabbixHistoryPoint[] {
  const sorted = [...points].sort((a, b) => a.clock - b.clock);
  if (sorted.length <= maxPoints) {
    return sorted.map((p) => ({
      thoiDiem: new Date(p.clock * 1000).toISOString(),
      giaTri: lamTronSo2(p.giaTri),
    }));
  }
  const out: ZabbixHistoryPoint[] = [];
  const step = (sorted.length - 1) / (maxPoints - 1);
  for (let i = 0; i < maxPoints; i += 1) {
    const idx = Math.min(Math.round(i * step), sorted.length - 1);
    const pt = sorted[idx]!;
    out.push({
      thoiDiem: new Date(pt.clock * 1000).toISOString(),
      giaTri: lamTronSo2(pt.giaTri),
    });
  }
  return out;
}

function taoKetQuaRong(
  partial: Omit<
    GiamSatZabbixTongQuanResponse,
    'chiSo' | 'danhSachNhom' | 'danhSachNhomChiTiet' | 'danhSachHost' | 'danhSachSuCo'
  >,
): GiamSatZabbixTongQuanResponse {
  return {
    ...partial,
    chiSo: null,
    danhSachNhom: [],
    danhSachNhomChiTiet: [],
    danhSachHost: [],
    danhSachSuCo: [],
  };
}

function chuanHoaKhoangThoiGian(raw?: string): ZabbixTimeRange {
  if (raw === '1h' || raw === '6h' || raw === '24h' || raw === '7d') return raw;
  return '6h';
}

function dinhDangGiaTriLatest(rawValue: string | undefined, units: string | undefined): string {
  const val = rawValue?.trim() ?? '';
  if (!val) return '—';
  if (val.length > 96) return `${val.slice(0, 96).trim()}…`;
  const num = Number(val);
  if (!Number.isFinite(num) || !units) return val;
  const u = units.trim().replace(/^!/, '');
  if (!u) return String(lamTronSo2(num));
  if (u === '%') return `${lamTronSo2(num)} %`;
  if (u === 'B' || u === 'bytes') {
    const TB = 1024 ** 4;
    const GB = 1024 ** 3;
    const MB = 1024 ** 2;
    const KB = 1024;
    if (num >= TB) return `${lamTronSo2(num / TB)} TB`;
    if (num >= GB) return `${lamTronSo2(num / GB)} GB`;
    if (num >= MB) return `${lamTronSo2(num / MB)} MB`;
    if (num >= KB) return `${lamTronSo2(num / KB)} KB`;
    return `${Math.round(num)} B`;
  }
  if (u === 'uptime') {
    const totalSec = Math.max(0, Math.floor(num));
    const days = Math.floor(totalSec / 86_400);
    const hours = Math.floor((totalSec % 86_400) / 3_600);
    const mins = Math.floor((totalSec % 3_600) / 60);
    if (days > 0) return `${days} ngày ${hours} giờ`;
    if (hours > 0) return `${hours} giờ ${mins} phút`;
    if (mins > 0) return `${mins} phút`;
    return `${totalSec} giây`;
  }
  if (u === 'unixtime') {
    if (num <= 0) return '—';
    return new Date(num * 1000).toLocaleString('vi-VN', {
      timeZone: 'Asia/Ho_Chi_Minh',
    });
  }
  if (u === 'bps') {
    if (num >= 1_000_000_000) return `${lamTronSo2(num / 1_000_000_000)} Gbps`;
    if (num >= 1_000_000) return `${lamTronSo2(num / 1_000_000)} Mbps`;
    if (num >= 1_000) return `${lamTronSo2(num / 1_000)} Kbps`;
    return `${Math.round(num)} bps`;
  }
  if (u === 'Bps') {
    const GB = 1024 ** 3;
    const MB = 1024 ** 2;
    const KB = 1024;
    if (num >= GB) return `${lamTronSo2(num / GB)} GB/s`;
    if (num >= MB) return `${lamTronSo2(num / MB)} MB/s`;
    if (num >= KB) return `${lamTronSo2(num / KB)} KB/s`;
    return `${Math.round(num)} B/s`;
  }
  if (u === 's' && num > 0 && num < 10) {
    return `${lamTronSo2(num * 1000)} ms`;
  }
  return `${lamTronSo2(num)} ${u}`;
}

@Injectable()
export class GiamSatService {
  private readonly logger = new Logger(GiamSatService.name);
  private cachedSummary: { data: GiamSatZabbixTongQuanResponse; expiresAt: number } | null = null;
  private uuTienTaiKhoanDuPhongEnv = false;

  constructor(
    private readonly config: ConfigService,
    private readonly prisma: PrismaService,
    private readonly encryption: EncryptionService,
    private readonly auditLog: AuditLogService,
  ) {}

  private xoaCache(): void {
    this.cachedSummary = null;
    this.uuTienTaiKhoanDuPhongEnv = false;
  }

  xoaCacheCongKhai(): void {
    this.xoaCache();
  }

  private async docCauHinhThucTe(): Promise<ResolvedZabbixConfig> {
    const rows = await this.prisma.cauHinhHeThong.findMany({
      where: { khoaCauHinh: { in: TAT_CA_KHOA_ZABBIX } },
    });
    const dbMap = new Map<string, { giaTri: string; ngayCapNhat: Date }>();
    let latestUpdate: Date | null = null;
    for (const row of rows) {
      dbMap.set(row.khoaCauHinh, { giaTri: row.giaTri, ngayCapNhat: row.ngayCapNhat });
      if (!latestUpdate || row.ngayCapNhat > latestUpdate) {
        latestUpdate = row.ngayCapNhat;
      }
    }

    const envUrl = chuanHoaBaseUrl(
      this.config.get<string>('ZABBIX_URL') ?? this.config.get<string>('ZABBIX_BASE_URL'),
    );
    const envDash = chuanHoaDashboardId(this.config.get<string>('ZABBIX_DASHBOARD_ID'));
    const envApiTokenRaw = this.config.get<string>('ZABBIX_API_TOKEN')?.trim() ?? '';
    const envUserRaw = this.config.get<string>('ZABBIX_USERNAME')?.trim() ?? '';
    const envPassRaw = this.config.get<string>('ZABBIX_PASSWORD')?.trim() ?? '';
    const envApiToken = laGiaTriPlaceholderEnv(envApiTokenRaw) ? '' : envApiTokenRaw;
    const envUser = laGiaTriPlaceholderEnv(envUserRaw) ? '' : envUserRaw;
    const envPass = laGiaTriPlaceholderEnv(envPassRaw) ? '' : envPassRaw;
    const envAuthModeRaw = this.config.get<string>('ZABBIX_AUTH_MODE')?.trim();

    const dbHasConfig =
      dbMap.has(KHOA_ZABBIX.URL) ||
      dbMap.has(KHOA_ZABBIX.SECRET_ENC) ||
      dbMap.has(KHOA_ZABBIX.AUTH_MODE);

    const enabledRaw = dbMap.get(KHOA_ZABBIX.ENABLED)?.giaTri;
    const choPhepKetNoi = enabledRaw === undefined ? true : enabledRaw !== 'false';

    const baseUrl = chuanHoaBaseUrl(dbMap.get(KHOA_ZABBIX.URL)?.giaTri) ?? envUrl;
    const dashboardId = chuanHoaDashboardId(
      dbMap.get(KHOA_ZABBIX.DASHBOARD_ID)?.giaTri ?? envDash,
    );

    const encSecret = dbMap.get(KHOA_ZABBIX.SECRET_ENC)?.giaTri?.trim();
    const dbMode = dbMap.get(KHOA_ZABBIX.AUTH_MODE)?.giaTri;
    const coTaiKhoanEnvDayDu = Boolean(envUser && envPass);

    let cheDoXacThuc: ZabbixAuthMode;
    if (dbMode === 'USER_PASSWORD' || dbMode === 'API_TOKEN') {
      cheDoXacThuc = dbMode;
    } else if (!encSecret && this.uuTienTaiKhoanDuPhongEnv && coTaiKhoanEnvDayDu) {
      cheDoXacThuc = 'USER_PASSWORD';
    } else if (envAuthModeRaw === 'USER_PASSWORD' && coTaiKhoanEnvDayDu) {
      cheDoXacThuc = 'USER_PASSWORD';
    } else if (envAuthModeRaw === 'API_TOKEN' && envApiToken) {
      cheDoXacThuc = 'API_TOKEN';
    } else if (envApiToken) {
      cheDoXacThuc = 'API_TOKEN';
    } else if (coTaiKhoanEnvDayDu) {
      cheDoXacThuc = 'USER_PASSWORD';
    } else {
      cheDoXacThuc = 'API_TOKEN';
    }

    const dbUser = dbMap.get(KHOA_ZABBIX.USERNAME)?.giaTri?.trim();
    const tenDangNhap = dbUser !== undefined ? dbUser : envUser;

    let biMat = '';
    let loiGiaiMa = false;
    if (encSecret) {
      try {
        biMat = this.encryption.giaiMa(encSecret).trim();
      } catch {
        loiGiaiMa = true;
        this.logger.warn(
          'Không thể giải mã ZABBIX_SECRET_ENC (APP_ENCRYPTION_KEY có thể đã thay đổi). Cần nhập lại bí mật kết nối.',
        );
      }
    } else if (cheDoXacThuc === 'API_TOKEN') {
      biMat = envApiToken;
    } else {
      biMat = envPass;
    }

    const duPhongTaiKhoan =
      !encSecret && !dbMode && cheDoXacThuc === 'API_TOKEN' && coTaiKhoanEnvDayDu
        ? { tenDangNhap: envUser, biMat: envPass }
        : null;

    const nguonCauHinh: ZabbixNguonCauHinh = dbHasConfig
      ? 'DATABASE'
      : baseUrl && biMat
        ? 'ENV'
        : 'CHUA_CAU_HINH';

    return {
      choPhepKetNoi,
      baseUrl,
      apiUrl: baseUrl ? `${baseUrl}/api_jsonrpc.php` : null,
      dashboardId,
      cheDoXacThuc,
      tenDangNhap,
      biMat,
      duPhongTaiKhoan,
      loiGiaiMa,
      nguonCauHinh,
      capNhatLuc: latestUpdate ? latestUpdate.toISOString() : null,
    };
  }

  private async goiRpc<T>(
    apiUrl: string,
    method: string,
    params: unknown,
    authToken?: string,
  ): Promise<T> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), ZABBIX_TIMEOUT_MS);
    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json-rpc',
        Accept: 'application/json',
      };
      if (authToken) {
        headers['Authorization'] = `Bearer ${authToken}`;
      }
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify({ jsonrpc: '2.0', method, params, id: 1 }),
        signal: controller.signal,
      });
      if (response.status === 401 || response.status === 403) {
        throw new ZabbixAuthError('Máy chủ Zabbix từ chối xác thực HTTP (401/403).');
      }
      if (!response.ok) {
        throw new Error(`Zabbix HTTP ${response.status}`);
      }
      const payload = (await response.json()) as ZabbixRpcResponse<T>;
      if (payload.error) {
        const msg = `${payload.error.message ?? ''} ${payload.error.data ?? ''}`.trim();
        if (
          /not authorized|session terminated|re-login|api token|invalid.*token|token.*expired|auth.*failed|unauthori[sz]ed|no permissions|permission denied|incorrect user name|login name or password|password|temporarily blocked/i.test(
            msg,
          )
        ) {
          throw new ZabbixAuthError(
            /no permissions|permission denied/i.test(msg)
              ? 'Tài khoản hoặc API Token Zabbix chưa có quyền gọi API đọc.'
              : 'Thông tin xác thực Zabbix không hợp lệ hoặc đã hết hạn.',
          );
        }
        throw new Error(msg || 'Zabbix RPC error');
      }
      return payload.result as T;
    } finally {
      clearTimeout(timer);
    }
  }

  private async thucThiCoXacThuc<T>(
    apiUrl: string,
    cheDoXacThuc: ZabbixAuthMode,
    tenDangNhap: string,
    biMat: string,
    fn: (token: string) => Promise<T>,
  ): Promise<T> {
    if (cheDoXacThuc === 'API_TOKEN') {
      return fn(biMat);
    }
    const sessionToken = await this.goiRpc<string>(apiUrl, 'user.login', {
      username: tenDangNhap,
      password: biMat,
    });
    if (typeof sessionToken !== 'string' || !sessionToken.trim()) {
      throw new ZabbixAuthError('Không nhận được phiên xác thực từ Zabbix.');
    }
    try {
      return await fn(sessionToken.trim());
    } finally {
      await this.goiRpc(apiUrl, 'user.logout', [], sessionToken.trim()).catch(() => undefined);
    }
  }

  private async thucThiTheoCauHinh<T>(
    cfg: ResolvedZabbixConfig,
    fn: (token: string) => Promise<T>,
  ): Promise<T> {
    const apiUrl = cfg.apiUrl!;
    try {
      return await this.thucThiCoXacThuc(
        apiUrl,
        cfg.cheDoXacThuc,
        cfg.tenDangNhap,
        cfg.biMat,
        fn,
      );
    } catch (err) {
      if (err instanceof ZabbixAuthError && cfg.duPhongTaiKhoan) {
        this.logger.warn(
          'API Token Zabbix trong ENV đã hết hạn hoặc không hợp lệ — tự động chuyển sang tài khoản chỉ đọc ZABBIX_USERNAME.',
        );
        const result = await this.thucThiCoXacThuc(
          apiUrl,
          'USER_PASSWORD',
          cfg.duPhongTaiKhoan.tenDangNhap,
          cfg.duPhongTaiKhoan.biMat,
          fn,
        );
        this.uuTienTaiKhoanDuPhongEnv = true;
        return result;
      }
      throw err;
    }
  }

  private buildHostAndMetrics(
    hostsList: ZabbixRawHost[],
    itemsRaw: ZabbixRawItem[],
    suCoTheoHost: Map<string, number>,
  ): {
    danhSachHost: ZabbixHostItem[];
    danhSachNhom: string[];
    danhSachNhomChiTiet: ZabbixHostGroupStat[];
    tongHost: number;
    hostHoatDong: number;
    hostMatKetNoi: number;
    hostMixed: number;
    hostKhongRo: number;
  } {
    type HostMetricsAcc = {
      cpuPhanTram: number | null;
      ramPhanTram: number | null;
      ramDaDungBytes: number | null;
      ramTongBytes: number | null;
      ramAvailableBytes: number | null;
      uptimeGiay: number | null;
      heDieuHanh: string | null;
      mangVaoBps: number | null;
      mangRaBps: number | null;
      disks: Map<
        string,
        {
          maODia: string;
          nhan: string;
          pused: number | null;
          used: number | null;
          total: number | null;
        }
      >;
    };
    const metricsByHost = new Map<string, HostMetricsAcc>();
    const getAcc = (hid: string): HostMetricsAcc => {
      let acc = metricsByHost.get(hid);
      if (!acc) {
        acc = {
          cpuPhanTram: null,
          ramPhanTram: null,
          ramDaDungBytes: null,
          ramTongBytes: null,
          ramAvailableBytes: null,
          uptimeGiay: null,
          heDieuHanh: null,
          mangVaoBps: null,
          mangRaBps: null,
          disks: new Map(),
        };
        metricsByHost.set(hid, acc);
      }
      return acc;
    };

    for (const it of itemsRaw) {
      const hid = String(it.hostid ?? '').trim();
      const key = String(it.key_ ?? '').trim();
      const name = String(it.name ?? '').trim();
      if (!hid || !key) continue;
      const acc = getAcc(hid);

      if (
        key === 'system.cpu.util' ||
        (key.startsWith('system.cpu.util[') && acc.cpuPhanTram === null)
      ) {
        const val = docSoThuc(it.lastvalue);
        if (val !== null) acc.cpuPhanTram = lamTron2ChuSo(val);
      } else if (key === 'vm.memory.util') {
        const val = docSoThuc(it.lastvalue);
        if (val !== null) acc.ramPhanTram = lamTron2ChuSo(val);
      } else if (key === 'vm.memory.size[pavailable]' && acc.ramPhanTram === null) {
        const val = docSoThuc(it.lastvalue);
        if (val !== null) acc.ramPhanTram = lamTron2ChuSo(100 - val);
      } else if (key === 'vm.memory.size[used]') {
        acc.ramDaDungBytes = docSoThuc(it.lastvalue);
      } else if (key === 'vm.memory.size[total]') {
        acc.ramTongBytes = docSoThuc(it.lastvalue);
      } else if (key === 'vm.memory.size[available]') {
        acc.ramAvailableBytes = docSoThuc(it.lastvalue);
      } else if (key === 'system.uptime') {
        acc.uptimeGiay = docSoThuc(it.lastvalue);
      } else if (key === 'system.sw.os' && !acc.heDieuHanh) {
        acc.heDieuHanh = rutGonHeDieuHanh(it.lastvalue);
      } else {
        const netInfo = phanTichItemMangBps(key, it.units);
        if (netInfo) {
          const val = docSoThuc(it.lastvalue);
          if (val !== null) {
            const bps = Math.max(0, val * netInfo.multiplier);
            if (netInfo.direction === 'in') {
              acc.mangVaoBps = (acc.mangVaoBps ?? 0) + bps;
            } else {
              acc.mangRaBps = (acc.mangRaBps ?? 0) + bps;
            }
          }
          continue;
        }
        const diskMatch = key.match(
          /^vfs\.fs(?:\.dependent)?\.size\[([^,\]]+),(pused|used|total)\]$/i,
        );
        if (diskMatch?.[1] && diskMatch[2]) {
          const driveKey = diskMatch[1].replace(/^["']|["']$/g, '').trim();
          const field = diskMatch[2].toLowerCase();
          const val = docSoThuc(it.lastvalue);
          if (val !== null) {
            const cur = acc.disks.get(driveKey) ?? {
              maODia: tachMaODia(driveKey),
              nhan: tachNhanODia(driveKey, name),
              pused: null,
              used: null,
              total: null,
            };
            if (field === 'pused') cur.pused = lamTron2ChuSo(val);
            else if (field === 'used') cur.used = val;
            else if (field === 'total') cur.total = val;
            acc.disks.set(driveKey, cur);
          }
        }
      }
    }

    type GroupAcc = {
      id: string;
      ten: string;
      tongHost: number;
      hostHoatDong: number;
      hostMatKetNoi: number;
      hostKhongRo: number;
      tongSuCo: number;
      cpuSum: number;
      cpuCnt: number;
      ramSum: number;
      ramCnt: number;
    };
    const groupStatsMap = new Map<string, GroupAcc>();
    const nhomSet = new Set<string>();
    const danhSachHost: ZabbixHostItem[] = [];
    let tongHost = 0;
    let hostHoatDong = 0;
    let hostMatKetNoi = 0;
    let hostMixed = 0;
    let hostKhongRo = 0;

    for (const host of hostsList) {
      const id = String(host.hostid ?? '').trim();
      if (!id) continue;
      const maHost = String(host.host ?? '').trim() || id;
      const ten = String(host.name ?? '').trim() || maHost;
      const isDisabled = String(host.status ?? '0') !== '0';
      const interfaces = Array.isArray(host.interfaces) ? host.interfaces : [];
      const mainIface =
        interfaces.find((iface) => String(iface.main ?? '0') === '1') ?? interfaces[0];
      const ip = mainIface?.ip?.trim() || null;

      const rawGroups = Array.isArray(host.hostgroups) ? host.hostgroups : [];
      const nhom = rawGroups.map((g) => String(g.name ?? '').trim()).filter(Boolean);
      for (const n of nhom) nhomSet.add(n);

      let trangThai: TrangThaiHostZabbix;
      let loiKetNoi: string | null = null;
      if (isDisabled) {
        trangThai = 'TAM_TAT';
      } else {
        tongHost += 1;
        const ifaceLoi = interfaces.find((iface) => String(iface.available ?? '0') === '2');
        const coHoatDong = interfaces.some((iface) => String(iface.available ?? '0') === '1');
        if (ifaceLoi && coHoatDong) {
          trangThai = 'MAT_KET_NOI';
          hostMixed += 1;
          loiKetNoi = ifaceLoi.error?.trim() || null;
        } else if (ifaceLoi) {
          trangThai = 'MAT_KET_NOI';
          hostMatKetNoi += 1;
          loiKetNoi = ifaceLoi.error?.trim() || null;
        } else if (coHoatDong) {
          trangThai = 'HOAT_DONG';
          hostHoatDong += 1;
        } else {
          trangThai = 'CHUA_XAC_DINH';
          hostKhongRo += 1;
        }
      }

      const acc = metricsByHost.get(id);
      let ramDaDungBytes = acc?.ramDaDungBytes ?? null;
      const ramTongBytes = acc?.ramTongBytes ?? null;
      if (ramDaDungBytes === null && ramTongBytes !== null && acc?.ramAvailableBytes != null) {
        ramDaDungBytes = Math.max(0, ramTongBytes - acc.ramAvailableBytes);
      }
      let ramPhanTram = acc?.ramPhanTram ?? null;
      if (
        ramPhanTram === null &&
        ramDaDungBytes !== null &&
        ramTongBytes !== null &&
        ramTongBytes > 0
      ) {
        ramPhanTram = lamTron2ChuSo((ramDaDungBytes / ramTongBytes) * 100);
      }

      const oDia: ZabbixDiskItem[] = acc
        ? Array.from(acc.disks.entries())
            .map(([k, d]) => {
              const pct =
                d.pused ??
                (d.used !== null && d.total !== null && d.total > 0
                  ? lamTron2ChuSo((d.used / d.total) * 100)
                  : null);
              return {
                sortKey: k,
                item:
                  pct !== null
                    ? {
                        maODia: d.maODia,
                        nhan: d.nhan,
                        phanTramDaDung: pct,
                        daDungBytes: d.used,
                        tongBytes: d.total,
                      }
                    : null,
              };
            })
            .filter((x): x is { sortKey: string; item: ZabbixDiskItem } => x.item !== null)
            .sort((a, b) => a.sortKey.localeCompare(b.sortKey, 'vi'))
            .map((x) => x.item)
        : [];

      const soSuCo = suCoTheoHost.get(id) ?? 0;

      for (const g of rawGroups) {
        const gName = String(g.name ?? '').trim();
        if (!gName) continue;
        const gId = String(g.groupid ?? gName).trim();
        let gAcc = groupStatsMap.get(gId);
        if (!gAcc) {
          gAcc = {
            id: gId,
            ten: gName,
            tongHost: 0,
            hostHoatDong: 0,
            hostMatKetNoi: 0,
            hostKhongRo: 0,
            tongSuCo: 0,
            cpuSum: 0,
            cpuCnt: 0,
            ramSum: 0,
            ramCnt: 0,
          };
          groupStatsMap.set(gId, gAcc);
        }
        if (!isDisabled) {
          gAcc.tongHost += 1;
          if (trangThai === 'HOAT_DONG') gAcc.hostHoatDong += 1;
          else if (trangThai === 'MAT_KET_NOI') gAcc.hostMatKetNoi += 1;
          else gAcc.hostKhongRo += 1;
          gAcc.tongSuCo += soSuCo;
          if (acc?.cpuPhanTram != null) {
            gAcc.cpuSum += acc.cpuPhanTram;
            gAcc.cpuCnt += 1;
          }
          if (ramPhanTram != null) {
            gAcc.ramSum += ramPhanTram;
            gAcc.ramCnt += 1;
          }
        }
      }

      danhSachHost.push({
        id,
        ten,
        maHost,
        ip,
        nhom,
        heDieuHanh: acc?.heDieuHanh ?? null,
        trangThai,
        loiKetNoi,
        uptimeGiay: acc?.uptimeGiay ?? null,
        cpuPhanTram: acc?.cpuPhanTram ?? null,
        ramPhanTram,
        ramDaDungBytes,
        ramTongBytes,
        mangVaoBps: acc?.mangVaoBps ?? null,
        mangRaBps: acc?.mangRaBps ?? null,
        oDia,
        lichSuCpu: [],
        lichSuRam: [],
        soSuCo,
      });
    }

    danhSachHost.sort((a, b) => {
      const cpuA = a.cpuPhanTram ?? -1;
      const cpuB = b.cpuPhanTram ?? -1;
      if (cpuB !== cpuA) return cpuB - cpuA;
      return a.ten.localeCompare(b.ten, 'vi');
    });

    const danhSachNhom = Array.from(nhomSet).sort((a, b) => a.localeCompare(b, 'vi'));
    const danhSachNhomChiTiet: ZabbixHostGroupStat[] = Array.from(groupStatsMap.values())
      .map((g) => ({
        id: g.id,
        ten: g.ten,
        tongHost: g.tongHost,
        hostHoatDong: g.hostHoatDong,
        hostMatKetNoi: g.hostMatKetNoi,
        hostKhongRo: g.hostKhongRo,
        tongSuCo: g.tongSuCo,
        cpuTrungBinh: g.cpuCnt > 0 ? lamTron2ChuSo(g.cpuSum / g.cpuCnt) : null,
        ramTrungBinh: g.ramCnt > 0 ? lamTron2ChuSo(g.ramSum / g.ramCnt) : null,
      }))
      .sort((a, b) => a.ten.localeCompare(b.ten, 'vi'));

    return {
      danhSachHost,
      danhSachNhom,
      danhSachNhomChiTiet,
      tongHost,
      hostHoatDong,
      hostMatKetNoi,
      hostMixed,
      hostKhongRo,
    };
  }

  async layCauHinhTrangThai(): Promise<CauHinhZabbixTrangThai> {
    const cfg = await this.docCauHinhThucTe();
    return {
      choPhepKetNoi: cfg.choPhepKetNoi,
      zabbixUrl: cfg.baseUrl,
      dashboardId: cfg.dashboardId,
      cheDoXacThuc: cfg.cheDoXacThuc,
      tenDangNhap: cfg.tenDangNhap || null,
      daCoBiMat: Boolean(cfg.biMat) && !cfg.loiGiaiMa,
      nguonCauHinh: cfg.nguonCauHinh,
      capNhatLuc: cfg.capNhatLuc,
    };
  }

  async capNhatTrangThai(
    choPhepKetNoi: boolean,
    actor: NguoiDungXacThuc,
    context: RequestAuditContext,
  ): Promise<CauHinhZabbixTrangThai> {
    const truoc = await this.layCauHinhTrangThai();
    await this.prisma.cauHinhHeThong.upsert({
      where: { khoaCauHinh: KHOA_ZABBIX.ENABLED },
      update: { giaTri: choPhepKetNoi ? 'true' : 'false', nhom: NHOM_CAU_HINH_GIAM_SAT },
      create: {
        khoaCauHinh: KHOA_ZABBIX.ENABLED,
        giaTri: choPhepKetNoi ? 'true' : 'false',
        moTa: 'Bật/tạm dừng kết nối chủ động tới máy chủ giám sát Zabbix',
        nhom: NHOM_CAU_HINH_GIAM_SAT,
      },
    });
    this.xoaCache();

    await this.auditLog.ghi({
      nguoiThucHienId: actor.id,
      tenNguoiThucHien: actor.tenDangNhap,
      hanhDong: choPhepKetNoi ? 'BAT_KET_NOI_ZABBIX' : 'TAM_DUNG_KET_NOI_ZABBIX',
      doiTuong: 'CAU_HINH_ZABBIX',
      diaChiIp: context.ip,
      requestId: context.requestId,
      duLieuTruoc: { choPhepKetNoi: truoc.choPhepKetNoi },
      duLieuSau: { choPhepKetNoi },
    });

    return this.layCauHinhTrangThai();
  }

  async capNhatCauHinh(
    input: CauHinhZabbixInput,
    actor: NguoiDungXacThuc,
    context: RequestAuditContext,
  ): Promise<CauHinhZabbixTrangThai> {
    const existing = await this.docCauHinhThucTe();
    const baseUrl = chuanHoaBaseUrl(input.zabbixUrl);
    if (!baseUrl) {
      throw new BadRequestException('Đường dẫn máy chủ Zabbix không hợp lệ.');
    }
    const dashboardId = chuanHoaDashboardId(input.dashboardId);
    const cheDoXacThuc: ZabbixAuthMode = input.cheDoXacThuc;
    const tenDangNhap = cheDoXacThuc === 'USER_PASSWORD' ? input.tenDangNhap.trim() : '';
    const biMatMoi = input.biMat.trim();
    const choPhepKetNoi = input.choPhepKetNoi ?? true;

    let biMatDeLuu = biMatMoi;
    if (!biMatDeLuu) {
      const cungMayChuVaCheDo =
        existing.baseUrl === baseUrl &&
        existing.cheDoXacThuc === cheDoXacThuc &&
        Boolean(existing.biMat) &&
        !existing.loiGiaiMa;
      if (!cungMayChuVaCheDo) {
        throw new BadRequestException(
          cheDoXacThuc === 'API_TOKEN'
            ? 'Vui lòng nhập API Token Zabbix để kết nối.'
            : 'Vui lòng nhập mật khẩu tài khoản Zabbix để kết nối.',
        );
      }
      biMatDeLuu = existing.biMat;
    }

    const secretEnc = this.encryption.maHoa(biMatDeLuu);

    const entries: Array<{ khoaCauHinh: string; giaTri: string; moTa: string }> = [
      {
        khoaCauHinh: KHOA_ZABBIX.ENABLED,
        giaTri: choPhepKetNoi ? 'true' : 'false',
        moTa: 'Bật/tạm dừng kết nối chủ động tới máy chủ giám sát Zabbix',
      },
      {
        khoaCauHinh: KHOA_ZABBIX.URL,
        giaTri: baseUrl,
        moTa: 'Địa chỉ gốc máy chủ Zabbix nội bộ',
      },
      {
        khoaCauHinh: KHOA_ZABBIX.DASHBOARD_ID,
        giaTri: dashboardId,
        moTa: 'ID bảng điều khiển Zabbix Global view mặc định',
      },
      {
        khoaCauHinh: KHOA_ZABBIX.AUTH_MODE,
        giaTri: cheDoXacThuc,
        moTa: 'Chế độ xác thực Zabbix API (API_TOKEN hoặc USER_PASSWORD)',
      },
      {
        khoaCauHinh: KHOA_ZABBIX.USERNAME,
        giaTri: tenDangNhap,
        moTa: 'Tên tài khoản chỉ đọc trên Zabbix (khi dùng USER_PASSWORD)',
      },
      {
        khoaCauHinh: KHOA_ZABBIX.SECRET_ENC,
        giaTri: secretEnc,
        moTa: 'Bí mật kết nối Zabbix mã hóa AES-256-GCM',
      },
    ];

    await this.prisma.$transaction(
      entries.map((item) =>
        this.prisma.cauHinhHeThong.upsert({
          where: { khoaCauHinh: item.khoaCauHinh },
          update: { giaTri: item.giaTri, nhom: NHOM_CAU_HINH_GIAM_SAT },
          create: {
            khoaCauHinh: item.khoaCauHinh,
            giaTri: item.giaTri,
            moTa: item.moTa,
            nhom: NHOM_CAU_HINH_GIAM_SAT,
          },
        }),
      ),
    );
    this.xoaCache();

    await this.auditLog.ghi({
      nguoiThucHienId: actor.id,
      tenNguoiThucHien: actor.tenDangNhap,
      hanhDong: 'CAP_NHAT_CAU_HINH_ZABBIX',
      doiTuong: 'CAU_HINH_ZABBIX',
      diaChiIp: context.ip,
      requestId: context.requestId,
      duLieuTruoc: {
        zabbixUrl: existing.baseUrl,
        dashboardId: existing.dashboardId,
        cheDoXacThuc: existing.cheDoXacThuc,
        tenDangNhap: existing.tenDangNhap || null,
        choPhepKetNoi: existing.choPhepKetNoi,
      },
      duLieuSau: {
        zabbixUrl: baseUrl,
        dashboardId,
        cheDoXacThuc,
        tenDangNhap: tenDangNhap || null,
        choPhepKetNoi,
        daDoiBiMat: Boolean(biMatMoi),
        biMat: '[AN_BI_MAT]',
      },
    });

    return this.layCauHinhTrangThai();
  }

  async kiemTraKetNoi(input: KiemTraZabbixInput): Promise<ZabbixTestConnectionResponse> {
    const existing = await this.docCauHinhThucTe();
    const baseUrl = chuanHoaBaseUrl(input.zabbixUrl);
    if (!baseUrl) {
      return {
        thanhCong: false,
        thongBao: 'Đường dẫn máy chủ Zabbix không hợp lệ.',
        phienBan: null,
        soHostDocDuoc: null,
        soSuCoDangMo: null,
        tenDashboard: null,
      };
    }

    const dashboardId = chuanHoaDashboardId(input.dashboardId);
    const cheDoXacThuc: ZabbixAuthMode = input.cheDoXacThuc;
    const tenDangNhap = cheDoXacThuc === 'USER_PASSWORD' ? input.tenDangNhap.trim() : '';
    let biMat = input.biMat.trim();

    if (!biMat) {
      // Chỉ dùng lại bí mật đã lưu khi cùng đúng URL & chế độ xác thực (tránh gửi bí mật sang host khác)
      const cungMayChuVaCheDo =
        existing.baseUrl === baseUrl &&
        existing.cheDoXacThuc === cheDoXacThuc &&
        Boolean(existing.biMat) &&
        !existing.loiGiaiMa;
      if (!cungMayChuVaCheDo) {
        return {
          thanhCong: false,
          thongBao:
            cheDoXacThuc === 'API_TOKEN'
              ? 'Vui lòng nhập API Token để kiểm tra kết nối.'
              : 'Vui lòng nhập mật khẩu để kiểm tra kết nối.',
          phienBan: null,
          soHostDocDuoc: null,
          soSuCoDangMo: null,
          tenDashboard: null,
        };
      }
      biMat = existing.biMat;
    }

    const apiUrl = `${baseUrl}/api_jsonrpc.php`;
    let phienBan: string | null = null;
    try {
      const ver = await this.goiRpc<string>(apiUrl, 'apiinfo.version', []);
      phienBan = typeof ver === 'string' && ver.trim() ? ver.trim() : null;
    } catch {
      return {
        thanhCong: false,
        thongBao: `Không thể kết nối tới máy chủ Zabbix tại ${baseUrl}. Kiểm tra địa chỉ và mạng LAN.`,
        phienBan: null,
        soHostDocDuoc: null,
        soSuCoDangMo: null,
        tenDashboard: null,
      };
    }

    try {
      const result = await this.thucThiCoXacThuc(
        apiUrl,
        cheDoXacThuc,
        tenDangNhap,
        biMat,
        async (token) => {
          const [dashRaw, hostsRaw, problemsRaw] = await Promise.all([
            this.goiRpc<ZabbixRawDashboard[]>(
              apiUrl,
              'dashboard.get',
              { dashboardids: [dashboardId], output: ['dashboardid', 'name'] },
              token,
            ).catch(() => []),
            this.goiRpc<ZabbixRawHost[]>(
              apiUrl,
              'host.get',
              { output: ['hostid', 'status'] },
              token,
            ),
            this.goiRpc<ZabbixRawProblem[]>(
              apiUrl,
              'problem.get',
              { output: ['eventid', 'objectid'], recent: false, limit: 100 },
              token,
            ),
          ]);
          const soHost = Array.isArray(hostsRaw)
            ? hostsRaw.filter((h) => String(h.status ?? '0') === '0').length
            : 0;
          const probs = Array.isArray(problemsRaw) ? problemsRaw : [];
          const trigIds = Array.from(
            new Set(
              probs
                .map((p) => String(p.objectid ?? '').trim())
                .filter((id) => /^\d+$/.test(id)),
            ),
          );
          let soSuCo = probs.length;
          if (trigIds.length > 0) {
            const trigs = await this.goiRpc<ZabbixRawTrigger[]>(
              apiUrl,
              'trigger.get',
              { triggerids: trigIds, output: ['triggerid', 'status'] },
              token,
            ).catch(() => []);
            if (Array.isArray(trigs) && trigs.length > 0) {
              const disabledSet = new Set(
                trigs
                  .filter((t) => String(t.status ?? '0') !== '0')
                  .map((t) => String(t.triggerid ?? '').trim()),
              );
              soSuCo = probs.filter((p) => !disabledSet.has(String(p.objectid ?? '').trim())).length;
            }
          }
          const tenDashboard =
            Array.isArray(dashRaw) && dashRaw[0]?.name ? String(dashRaw[0].name).trim() : null;
          return { soHost, soSuCo, tenDashboard };
        },
      );

      return {
        thanhCong: true,
        thongBao: `Kết nối thành công tới Zabbix ${phienBan ?? ''} — đọc được ${result.soHost} máy chủ đang giám sát.`.trim(),
        phienBan,
        soHostDocDuoc: result.soHost,
        soSuCoDangMo: result.soSuCo,
        tenDashboard: result.tenDashboard,
      };
    } catch (err) {
      if (err instanceof ZabbixAuthError) {
        return {
          thanhCong: false,
          thongBao: err.message,
          phienBan,
          soHostDocDuoc: null,
          soSuCoDangMo: null,
          tenDashboard: null,
        };
      }
      return {
        thanhCong: false,
        thongBao: 'Kết nối được tới Zabbix nhưng gặp lỗi khi đọc dữ liệu API.',
        phienBan,
        soHostDocDuoc: null,
        soSuCoDangMo: null,
        tenDashboard: null,
      };
    }
  }

  async layTongQuanZabbix(boQuaCache = false): Promise<GiamSatZabbixTongQuanResponse> {
    const now = Date.now();
    if (!boQuaCache && this.cachedSummary && this.cachedSummary.expiresAt > now) {
      return this.cachedSummary.data;
    }

    const cfg = await this.docCauHinhThucTe();
    const zabbixDashboardUrl = taoUrlDashboard(cfg.baseUrl, cfg.dashboardId);
    const capNhatLuc = new Date().toISOString();

    if (!cfg.choPhepKetNoi) {
      return taoKetQuaRong({
        trangThai: 'TAM_DUNG',
        choPhepKetNoi: false,
        nguonCauHinh: cfg.nguonCauHinh,
        thongBao:
          'Kết nối Zabbix đang tạm dừng chủ động. Nhấn "Kết nối lại" khi cần theo dõi dữ liệu trực tiếp.',
        zabbixBaseUrl: cfg.baseUrl,
        macDinhDashboardId: cfg.dashboardId,
        zabbixDashboardUrl,
        phienBan: null,
        tenDashboard: null,
        capNhatLuc,
      });
    }

    if (!cfg.baseUrl || !cfg.apiUrl) {
      return taoKetQuaRong({
        trangThai: 'CHUA_CAU_HINH',
        choPhepKetNoi: true,
        nguonCauHinh: cfg.nguonCauHinh,
        thongBao: 'Chưa cấu hình địa chỉ máy chủ Zabbix. Vui lòng thiết lập trong Cấu hình kết nối.',
        zabbixBaseUrl: null,
        macDinhDashboardId: cfg.dashboardId,
        zabbixDashboardUrl: null,
        phienBan: null,
        tenDashboard: null,
        capNhatLuc,
      });
    }

    if (cfg.loiGiaiMa) {
      return taoKetQuaRong({
        trangThai: 'LOI_XAC_THUC',
        choPhepKetNoi: true,
        nguonCauHinh: cfg.nguonCauHinh,
        thongBao:
          'Không giải mã được bí mật Zabbix đã lưu (khóa mã hóa máy chủ thay đổi). Vui lòng mở Cấu hình kết nối và nhập lại API Token hoặc mật khẩu.',
        zabbixBaseUrl: cfg.baseUrl,
        macDinhDashboardId: cfg.dashboardId,
        zabbixDashboardUrl,
        phienBan: null,
        tenDashboard: null,
        capNhatLuc,
      });
    }

    let phienBan: string | null = null;
    try {
      const ver = await this.goiRpc<string>(cfg.apiUrl, 'apiinfo.version', []);
      phienBan = typeof ver === 'string' && ver.trim() ? ver.trim() : null;
    } catch {
      this.logger.warn(`Không thể kết nối tới máy chủ Zabbix tại ${cfg.baseUrl}`);
      return taoKetQuaRong({
        trangThai: 'MAT_KET_NOI',
        choPhepKetNoi: true,
        nguonCauHinh: cfg.nguonCauHinh,
        thongBao: 'Không thể kết nối tới máy chủ Zabbix nội bộ. Kiểm tra mạng LAN rồi thử lại.',
        zabbixBaseUrl: cfg.baseUrl,
        macDinhDashboardId: cfg.dashboardId,
        zabbixDashboardUrl,
        phienBan: null,
        tenDashboard: null,
        capNhatLuc,
      });
    }

    if (!cfg.biMat || (cfg.cheDoXacThuc === 'USER_PASSWORD' && !cfg.tenDangNhap)) {
      return taoKetQuaRong({
        trangThai: 'CHUA_CAU_HINH',
        choPhepKetNoi: true,
        nguonCauHinh: cfg.nguonCauHinh,
        thongBao:
          'Chưa cấu hình thông tin xác thực Zabbix API. Nhấn Cấu hình kết nối để nhập API Token hoặc tài khoản chỉ đọc.',
        zabbixBaseUrl: cfg.baseUrl,
        macDinhDashboardId: cfg.dashboardId,
        zabbixDashboardUrl,
        phienBan,
        tenDashboard: null,
        capNhatLuc,
      });
    }

    try {
      const apiUrl = cfg.apiUrl;
      const fetched = await this.thucThiTheoCauHinh(
        cfg,
        async (token) => {
          const [dashRaw, hostsRaw, problemsRaw] = await Promise.all([
            this.goiRpc<ZabbixRawDashboard[]>(
              apiUrl,
              'dashboard.get',
              { dashboardids: [cfg.dashboardId], output: ['dashboardid', 'name'] },
              token,
            ).catch(() => []),
            this.goiRpc<ZabbixRawHost[]>(
              apiUrl,
              'host.get',
              {
                output: ['hostid', 'host', 'name', 'status'],
                selectInterfaces: ['ip', 'available', 'error', 'main'],
                selectHostGroups: ['groupid', 'name'],
                sortfield: 'name',
              },
              token,
            ),
            this.goiRpc<ZabbixRawProblem[]>(
              apiUrl,
              'problem.get',
              {
                output: ['eventid', 'objectid', 'name', 'severity', 'clock', 'acknowledged'],
                selectTags: 'extend',
                recent: false,
                sortfield: ['eventid'],
                sortorder: 'DESC',
                limit: 100,
              },
              token,
            ),
          ]);

          const hostsList = Array.isArray(hostsRaw) ? hostsRaw : [];
          const problemsList = Array.isArray(problemsRaw) ? problemsRaw : [];
          const hostIds = hostsList
            .map((h) => String(h.hostid ?? '').trim())
            .filter((id) => /^\d+$/.test(id));
          const triggerIds = Array.from(
            new Set(
              problemsList
                .map((p) => String(p.objectid ?? '').trim())
                .filter((id) => /^\d+$/.test(id)),
            ),
          );

          const [itemsRaw, triggersRaw] = await Promise.all([
            hostIds.length > 0
              ? this.goiRpc<ZabbixRawItem[]>(
                  apiUrl,
                  'item.get',
                  {
                    hostids: hostIds,
                    output: ['itemid', 'hostid', 'name', 'key_', 'lastvalue', 'units', 'value_type'],
                    filter: { status: '0' },
                  },
                  token,
                ).catch(() => [])
              : Promise.resolve([]),
            triggerIds.length > 0
              ? this.goiRpc<ZabbixRawTrigger[]>(
                  apiUrl,
                  'trigger.get',
                  {
                    triggerids: triggerIds,
                    output: ['triggerid', 'status'],
                    selectHosts: ['hostid', 'name', 'host'],
                  },
                  token,
                ).catch(() => [])
              : Promise.resolve([]),
          ]);

          return { dashRaw, hostsList, problemsList, itemsRaw, triggersRaw };
        },
      );

      const triggerInfoMap = new Map<
        string,
        { hostId: string | null; tenHost: string | null; enabled: boolean }
      >();
      for (const trig of Array.isArray(fetched.triggersRaw) ? fetched.triggersRaw : []) {
        const tid = String(trig.triggerid ?? '').trim();
        if (!tid) continue;
        const primaryHost = Array.isArray(trig.hosts) ? trig.hosts[0] : undefined;
        const hostId = primaryHost ? String(primaryHost.hostid ?? '').trim() || null : null;
        const tenHost = primaryHost
          ? String(primaryHost.name ?? '').trim() || String(primaryHost.host ?? '').trim() || null
          : null;
        triggerInfoMap.set(tid, {
          hostId,
          tenHost,
          enabled: String(trig.status ?? '0') === '0',
        });
      }

      const suCoTheoMucDo: ChiSoZabbixTongQuan['suCoTheoMucDo'] = {
        '0': 0,
        '1': 0,
        '2': 0,
        '3': 0,
        '4': 0,
        '5': 0,
      };
      const suCoTheoHost = new Map<string, number>();
      const danhSachSuCo: ZabbixSuCoItem[] = [];

      for (const prob of fetched.problemsList) {
        const triggerId = String(prob.objectid ?? '').trim();
        const trigInfo = triggerInfoMap.get(triggerId) ?? null;
        if (trigInfo && !trigInfo.enabled) continue;

        const mucDo = chuanHoaMucDo(prob.severity);
        const keyMucDo = String(mucDo) as keyof ChiSoZabbixTongQuan['suCoTheoMucDo'];
        suCoTheoMucDo[keyMucDo] += 1;

        if (trigInfo?.hostId) {
          suCoTheoHost.set(trigInfo.hostId, (suCoTheoHost.get(trigInfo.hostId) ?? 0) + 1);
        }
        const clockSec = Number(prob.clock ?? 0);
        const thoiDiem =
          Number.isFinite(clockSec) && clockSec > 0
            ? new Date(clockSec * 1000).toISOString()
            : new Date().toISOString();

        const tags: ZabbixTagItem[] = (Array.isArray(prob.tags) ? prob.tags : [])
          .map((t) => ({
            tag: String(t.tag ?? '').trim(),
            value: String(t.value ?? '').trim(),
          }))
          .filter((t) => t.tag.length > 0);

        danhSachSuCo.push({
          id: String(prob.eventid ?? `${triggerId}-${danhSachSuCo.length}`),
          triggerId: triggerId || null,
          ten: String(prob.name ?? '').trim() || 'Cảnh báo chưa đặt tên',
          mucDo,
          tenHost: trigInfo?.tenHost ?? null,
          hostId: trigInfo?.hostId ?? null,
          thoiDiem,
          daXacNhan: String(prob.acknowledged ?? '0') === '1',
          tags,
        });
      }

      danhSachSuCo.sort((a, b) => b.thoiDiem.localeCompare(a.thoiDiem));

      const built = this.buildHostAndMetrics(
        fetched.hostsList,
        Array.isArray(fetched.itemsRaw) ? fetched.itemsRaw : [],
        suCoTheoHost,
      );

      const tenDashboard =
        Array.isArray(fetched.dashRaw) && fetched.dashRaw[0]?.name
          ? String(fetched.dashRaw[0].name).trim()
          : null;

      const result: GiamSatZabbixTongQuanResponse = {
        trangThai: 'KET_NOI',
        choPhepKetNoi: true,
        nguonCauHinh: cfg.nguonCauHinh,
        thongBao: null,
        zabbixBaseUrl: cfg.baseUrl,
        macDinhDashboardId: cfg.dashboardId,
        zabbixDashboardUrl,
        phienBan,
        tenDashboard,
        capNhatLuc,
        chiSo: {
          tongHost: built.tongHost,
          hostHoatDong: built.hostHoatDong,
          hostMatKetNoi: built.hostMatKetNoi,
          hostMixed: built.hostMixed,
          hostKhongRo: built.hostKhongRo,
          tongSuCo: danhSachSuCo.length,
          suCoTheoMucDo,
        },
        danhSachNhom: built.danhSachNhom,
        danhSachNhomChiTiet: built.danhSachNhomChiTiet,
        danhSachHost: built.danhSachHost,
        danhSachSuCo,
      };
      this.cachedSummary = {
        data: result,
        expiresAt: Date.now() + ZABBIX_CACHE_TTL_MS,
      };
      return result;
    } catch (err) {
      if (err instanceof ZabbixAuthError) {
        this.logger.warn('Xác thực Zabbix API thất bại.');
        return taoKetQuaRong({
          trangThai: 'LOI_XAC_THUC',
          choPhepKetNoi: true,
          nguonCauHinh: cfg.nguonCauHinh,
          thongBao: err.message,
          zabbixBaseUrl: cfg.baseUrl,
          macDinhDashboardId: cfg.dashboardId,
          zabbixDashboardUrl,
          phienBan,
          tenDashboard: null,
          capNhatLuc,
        });
      }
      this.logger.warn('Không đọc được dữ liệu từ Zabbix API.');
      return taoKetQuaRong({
        trangThai: 'MAT_KET_NOI',
        choPhepKetNoi: true,
        nguonCauHinh: cfg.nguonCauHinh,
        thongBao: 'Tạm thời không đọc được dữ liệu từ Zabbix API. Vui lòng thử lại.',
        zabbixBaseUrl: cfg.baseUrl,
        macDinhDashboardId: cfg.dashboardId,
        zabbixDashboardUrl,
        phienBan,
        tenDashboard: null,
        capNhatLuc,
      });
    }
  }

  async layChiTietHost(hostIdRaw: string, rangeRaw?: string): Promise<ZabbixHostDetailResponse> {
    const hostId = hostIdRaw.trim();
    if (!/^\d{1,20}$/.test(hostId)) {
      throw new BadRequestException('Mã máy chủ Zabbix không hợp lệ.');
    }
    const khoangThoiGian = chuanHoaKhoangThoiGian(rangeRaw);
    const cfg = await this.docCauHinhThucTe();
    if (!cfg.choPhepKetNoi) {
      throw new BadRequestException(
        'Kết nối Zabbix đang tạm dừng. Vui lòng bật kết nối lại để xem chi tiết máy chủ.',
      );
    }
    if (!cfg.apiUrl || !cfg.biMat || cfg.loiGiaiMa) {
      throw new BadRequestException('Chưa cấu hình hoặc chưa xác thực được kết nối Zabbix.');
    }

    const apiUrl = cfg.apiUrl;
    const nowSec = Math.floor(Date.now() / 1000);
    const timeFrom = nowSec - RANGE_SECONDS[khoangThoiGian];

    try {
      return await this.thucThiTheoCauHinh(
        cfg,
        async (token) => {
          const [hostsRaw, itemsRaw, problemsRaw] = await Promise.all([
            this.goiRpc<ZabbixRawHost[]>(
              apiUrl,
              'host.get',
              {
                hostids: [hostId],
                output: ['hostid', 'host', 'name', 'status'],
                selectInterfaces: ['ip', 'available', 'error', 'main'],
                selectHostGroups: ['groupid', 'name'],
              },
              token,
            ),
            this.goiRpc<ZabbixRawItem[]>(
              apiUrl,
              'item.get',
              {
                hostids: [hostId],
                output: [
                  'itemid',
                  'hostid',
                  'name',
                  'key_',
                  'lastvalue',
                  'lastclock',
                  'units',
                  'value_type',
                ],
                filter: { status: '0' },
                sortfield: 'name',
              },
              token,
            ),
            this.goiRpc<ZabbixRawProblem[]>(
              apiUrl,
              'problem.get',
              {
                hostids: [hostId],
                output: ['eventid', 'objectid', 'name', 'severity', 'clock', 'acknowledged'],
                selectTags: 'extend',
                recent: false,
                sortfield: ['eventid'],
                sortorder: 'DESC',
                limit: 50,
              },
              token,
            ).catch(() => []),
          ]);

          const hostsList = Array.isArray(hostsRaw) ? hostsRaw : [];
          if (hostsList.length === 0) {
            throw new NotFoundException('Không tìm thấy máy chủ tương ứng trên Zabbix.');
          }
          const items = Array.isArray(itemsRaw) ? itemsRaw : [];
          const problemsList = Array.isArray(problemsRaw) ? problemsRaw : [];

          const triggerIds = Array.from(
            new Set(
              problemsList
                .map((p) => String(p.objectid ?? '').trim())
                .filter((id) => /^\d+$/.test(id)),
            ),
          );
          const triggersRaw =
            triggerIds.length > 0
              ? await this.goiRpc<ZabbixRawTrigger[]>(
                  apiUrl,
                  'trigger.get',
                  { triggerids: triggerIds, output: ['triggerid', 'status'] },
                  token,
                ).catch(() => [])
              : [];
          const enabledTriggerSet = new Set(
            (Array.isArray(triggersRaw) ? triggersRaw : [])
              .filter((t) => String(t.status ?? '0') === '0')
              .map((t) => String(t.triggerid ?? '').trim()),
          );

          const hostTen =
            String(hostsList[0]?.name ?? '').trim() || String(hostsList[0]?.host ?? '').trim();

          const suCo: ZabbixSuCoItem[] = [];
          for (const prob of problemsList) {
            const tid = String(prob.objectid ?? '').trim();
            if (triggerIds.length > 0 && tid && !enabledTriggerSet.has(tid)) continue;
            const clockSec = Number(prob.clock ?? 0);
            suCo.push({
              id: String(prob.eventid ?? `${tid}-${suCo.length}`),
              triggerId: tid || null,
              ten: String(prob.name ?? '').trim() || 'Cảnh báo chưa đặt tên',
              mucDo: chuanHoaMucDo(prob.severity),
              tenHost: hostTen || null,
              hostId,
              thoiDiem:
                Number.isFinite(clockSec) && clockSec > 0
                  ? new Date(clockSec * 1000).toISOString()
                  : new Date().toISOString(),
              daXacNhan: String(prob.acknowledged ?? '0') === '1',
              tags: (Array.isArray(prob.tags) ? prob.tags : [])
                .map((t) => ({
                  tag: String(t.tag ?? '').trim(),
                  value: String(t.value ?? '').trim(),
                }))
                .filter((t) => t.tag.length > 0),
            });
          }

          const suCoMap = new Map<string, number>([[hostId, suCo.length]]);
          const built = this.buildHostAndMetrics(hostsList, items, suCoMap);
          const hostSummary = built.danhSachHost[0]!;

          // Xác định các item biểu đồ lịch sử (CPU, RAM, Ping, Mạng Vào/Ra)
          let cpuItem: { id: string; valueType: string } | null = null;
          let ramItem: { id: string; valueType: string; invert100: boolean } | null = null;
          let pingItem: { id: string; valueType: string } | null = null;
          let netInItem: { id: string; valueType: string; lastVal: number } | null = null;
          let netOutItem: { id: string; valueType: string; lastVal: number } | null = null;

          for (const it of items) {
            const iid = String(it.itemid ?? '').trim();
            const key = String(it.key_ ?? '').trim();
            const vt = String(it.value_type ?? '');
            if (!iid || !key || (vt !== '0' && vt !== '3')) continue;

            if (key === 'system.cpu.util' || (key.startsWith('system.cpu.util[') && !cpuItem)) {
              cpuItem = { id: iid, valueType: vt };
            } else if (key === 'vm.memory.util') {
              ramItem = { id: iid, valueType: vt, invert100: false };
            } else if (key === 'vm.memory.size[pavailable]' && !ramItem) {
              ramItem = { id: iid, valueType: vt, invert100: true };
            } else if ((key === 'icmppingsec' || key.startsWith('icmppingsec[')) && !pingItem) {
              pingItem = { id: iid, valueType: vt };
            } else {
              const netInfo = phanTichItemMangBps(key, it.units);
              if (netInfo?.direction === 'in') {
                const lastVal = (docSoThuc(it.lastvalue) ?? -1) * netInfo.multiplier;
                if (!netInItem || lastVal > netInItem.lastVal) {
                  netInItem = { id: iid, valueType: vt, lastVal };
                }
              } else if (netInfo?.direction === 'out') {
                const lastVal = (docSoThuc(it.lastvalue) ?? -1) * netInfo.multiplier;
                if (!netOutItem || lastVal > netOutItem.lastVal) {
                  netOutItem = { id: iid, valueType: vt, lastVal };
                }
              }
            }
          }

          const tracked = [cpuItem, ramItem, pingItem, netInItem, netOutItem].filter(
            (x): x is { id: string; valueType: string } => x !== null,
          );
          const rawSeries = new Map<string, Array<{ clock: number; giaTri: number }>>();

          if (tracked.length > 0) {
            if (khoangThoiGian === '7d') {
              const trendsRaw = await this.goiRpc<ZabbixRawTrend[]>(
                apiUrl,
                'trend.get',
                {
                  itemids: tracked.map((t) => t.id),
                  time_from: timeFrom,
                  output: ['itemid', 'clock', 'value_avg'],
                },
                token,
              ).catch(() => []);
              for (const tr of Array.isArray(trendsRaw) ? trendsRaw : []) {
                const iid = String(tr.itemid ?? '').trim();
                const clock = Number(tr.clock ?? 0);
                const val = docSoThuc(tr.value_avg);
                if (!iid || !Number.isFinite(clock) || val === null) continue;
                const list = rawSeries.get(iid) ?? [];
                list.push({ clock, giaTri: val });
                rawSeries.set(iid, list);
              }
            }

            // Gọi history.get cho 1h/6h/24h hoặc bù item chưa có trend ở 7d
            const missingFloatIds = tracked
              .filter((t) => t.valueType === '0' && !(rawSeries.get(t.id)?.length))
              .map((t) => t.id);
            const missingUintIds = tracked
              .filter((t) => t.valueType === '3' && !(rawSeries.get(t.id)?.length))
              .map((t) => t.id);

            const [floatHist, uintHist] = await Promise.all([
              missingFloatIds.length > 0
                ? this.goiRpc<ZabbixRawHistory[]>(
                    apiUrl,
                    'history.get',
                    {
                      itemids: missingFloatIds,
                      history: 0,
                      time_from: timeFrom,
                      sortfield: 'clock',
                      sortorder: 'ASC',
                      limit: missingFloatIds.length * 420,
                    },
                    token,
                  ).catch(() => [])
                : Promise.resolve([]),
              missingUintIds.length > 0
                ? this.goiRpc<ZabbixRawHistory[]>(
                    apiUrl,
                    'history.get',
                    {
                      itemids: missingUintIds,
                      history: 3,
                      time_from: timeFrom,
                      sortfield: 'clock',
                      sortorder: 'ASC',
                      limit: missingUintIds.length * 420,
                    },
                    token,
                  ).catch(() => [])
                : Promise.resolve([]),
            ]);

            for (const pt of [...(floatHist ?? []), ...(uintHist ?? [])]) {
              const iid = String(pt.itemid ?? '').trim();
              const clock = Number(pt.clock ?? 0);
              const val = docSoThuc(pt.value);
              if (!iid || !Number.isFinite(clock) || val === null) continue;
              const list = rawSeries.get(iid) ?? [];
              list.push({ clock, giaTri: val });
              rawSeries.set(iid, list);
            }
          }

          const lichSuCpu = cpuItem
            ? giamMauLichSu(
                (rawSeries.get(cpuItem.id) ?? []).map((p) => ({
                  clock: p.clock,
                  giaTri: Math.max(0, Math.min(100, p.giaTri)),
                })),
              )
            : [];

          const lichSuRam = ramItem
            ? giamMauLichSu(
                (rawSeries.get(ramItem.id) ?? []).map((p) => ({
                  clock: p.clock,
                  giaTri: Math.max(0, Math.min(100, ramItem.invert100 ? 100 - p.giaTri : p.giaTri)),
                })),
              )
            : [];

          const lichSuPingMs = pingItem
            ? giamMauLichSu(
                (rawSeries.get(pingItem.id) ?? []).map((p) => ({
                  clock: p.clock,
                  giaTri: Math.max(0, p.giaTri * 1000),
                })),
              )
            : [];

          // Gộp lưu lượng mạng vào/ra theo mốc thời gian chung (Mbps)
          const bucketSec =
            khoangThoiGian === '1h'
              ? 60
              : khoangThoiGian === '6h'
                ? 300
                : khoangThoiGian === '24h'
                  ? 900
                  : 3_600;
          const netBuckets = new Map<
            number,
            { inSum: number; inCnt: number; outSum: number; outCnt: number }
          >();
          for (const pt of netInItem ? (rawSeries.get(netInItem.id) ?? []) : []) {
            const b = Math.floor(pt.clock / bucketSec) * bucketSec;
            const cur = netBuckets.get(b) ?? { inSum: 0, inCnt: 0, outSum: 0, outCnt: 0 };
            cur.inSum += Math.max(0, pt.giaTri) / 1_000_000;
            cur.inCnt += 1;
            netBuckets.set(b, cur);
          }
          for (const pt of netOutItem ? (rawSeries.get(netOutItem.id) ?? []) : []) {
            const b = Math.floor(pt.clock / bucketSec) * bucketSec;
            const cur = netBuckets.get(b) ?? { inSum: 0, inCnt: 0, outSum: 0, outCnt: 0 };
            cur.outSum += Math.max(0, pt.giaTri) / 1_000_000;
            cur.outCnt += 1;
            netBuckets.set(b, cur);
          }
          const sortedNetKeys = Array.from(netBuckets.keys()).sort((a, b) => a - b);
          const stepNet =
            sortedNetKeys.length > MAX_CHART_POINTS
              ? (sortedNetKeys.length - 1) / (MAX_CHART_POINTS - 1)
              : 1;
          const sampledNetKeys =
            sortedNetKeys.length <= MAX_CHART_POINTS
              ? sortedNetKeys
              : Array.from(
                  { length: MAX_CHART_POINTS },
                  (_, i) => sortedNetKeys[Math.min(Math.round(i * stepNet), sortedNetKeys.length - 1)]!,
                );
          const lichSuMang: ZabbixNetworkPoint[] = sampledNetKeys.map((k) => {
            const b = netBuckets.get(k)!;
            return {
              thoiDiem: new Date(k * 1000).toISOString(),
              vaoMbps: b.inCnt > 0 ? lamTronSo2(b.inSum / b.inCnt) : null,
              raMbps: b.outCnt > 0 ? lamTronSo2(b.outSum / b.outCnt) : null,
            };
          });

          const duLieuMoiNhat: ZabbixHostItemLatest[] = items
            .filter((it) => String(it.lastvalue ?? '').trim().length > 0)
            .slice(0, 160)
            .map((it) => {
              const lc = Number(it.lastclock ?? 0);
              return {
                id: String(it.itemid ?? ''),
                ten: String(it.name ?? '').trim() || String(it.key_ ?? ''),
                khoa: String(it.key_ ?? '').trim(),
                giaTri: dinhDangGiaTriLatest(it.lastvalue, it.units),
                donVi: String(it.units ?? '').trim(),
                capNhatLuc:
                  Number.isFinite(lc) && lc > 0 ? new Date(lc * 1000).toISOString() : null,
              };
            });

          return {
            host: hostSummary,
            khoangThoiGian,
            capNhatLuc: new Date().toISOString(),
            lichSuCpu,
            lichSuRam,
            lichSuPingMs,
            lichSuMang,
            suCo,
            duLieuMoiNhat,
          };
        },
      );
    } catch (err) {
      if (err instanceof NotFoundException || err instanceof BadRequestException) throw err;
      if (err instanceof ZabbixAuthError) {
        throw new BadRequestException(err.message);
      }
      throw new BadRequestException('Không tải được chi tiết máy chủ từ Zabbix API.');
    }
  }
}

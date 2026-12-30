import { Injectable } from '@nestjs/common';
import { randomBytes, randomUUID } from 'node:crypto';
import * as net from 'node:net';
import * as os from 'node:os';
import * as tls from 'node:tls';
import {
  taoNoiDungEmailKiemTra,
  type InlineEmailAttachment,
  type NoiDungEmail,
} from './dich-vu-cntt-email-template';

export interface SmtpConfig {
  host: string;
  port: number;
  secure: boolean;
  user: string;
  appPassword: string;
  fromName?: string;
  timeoutMs?: number;
  rejectUnauthorized?: boolean;
}

export interface EmailMessage {
  to: string[];
  subject: string;
  html: string;
  text: string;
  inlineAttachments?: InlineEmailAttachment[];
}

export type SmtpErrorCode =
  | 'CHUA_CAU_HINH'
  | 'LOI_XAC_THUC'
  | 'LOI_KET_NOI'
  | 'LOI_TLS'
  | 'LOI_GUI_THU'
  | 'HET_THOI_GIAN';

export type SmtpSendResult =
  | { ok: true; messageId: string; accepted: string[] }
  | { ok: false; maLoi: SmtpErrorCode; thongDiep: string };

interface SmtpReply {
  code: number;
  lines: string[];
  message: string;
}

interface ValidatedConfig {
  host: string;
  port: number;
  secure: boolean;
  user: string;
  rawAppPassword: string;
  cleanedAppPassword: string;
  fromName?: string;
  timeoutMs: number;
  rejectUnauthorized: boolean;
}

const DEFAULT_TIMEOUT_MS = 15_000;
const QUIT_TIMEOUT_MS = 2_000;
const MAX_LINE_BUFFER_BYTES = 131_072;
const MAX_REPLY_LINES = 200;
const RFC2047_MAX_UTF8_BYTES = 45;
const BASE64_LINE_LENGTH = 76;

const HEADER_INJECTION_REGEX = /[\r\n\0]/;
const EMAIL_REGEX =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;

class SmtpClientError extends Error {
  constructor(
    readonly maLoi: SmtpErrorCode,
    message: string,
  ) {
    super(message);
    this.name = 'SmtpClientError';
  }
}

function isLoopbackHost(host: string): boolean {
  const normalized = host.toLowerCase().trim();
  return (
    normalized === 'localhost' ||
    normalized === '127.0.0.1' ||
    normalized === '::1' ||
    normalized === '[::1]'
  );
}

function isValidEmailAddress(raw: string): boolean {
  if (typeof raw !== 'string' || HEADER_INJECTION_REGEX.test(raw)) {
    return false;
  }
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 254) {
    return false;
  }
  const atIndex = trimmed.indexOf('@');
  if (atIndex <= 0 || atIndex > 64) {
    return false;
  }
  return EMAIL_REGEX.test(trimmed);
}

function sanitizeEhloDomain(fallbackUser: string): string {
  const rawHost = os.hostname().trim();
  const cleanedHost = rawHost
    .replace(/[^a-zA-Z0-9.-]/g, '')
    .replace(/^[.-]+|[.-]+$/g, '');
  if (cleanedHost && cleanedHost.length <= 253) {
    return cleanedHost;
  }
  const userDomain = fallbackUser.split('@')[1]?.trim() ?? '';
  const cleanedDomain = userDomain
    .replace(/[^a-zA-Z0-9.-]/g, '')
    .replace(/^[.-]+|[.-]+$/g, '');
  return cleanedDomain || 'localhost';
}

function encodeRfc2047(value: string): string {
  const sanitized = value.replace(/[\r\n\0]+/g, ' ').trim();
  if (!sanitized) {
    return '';
  }

  const encodedWords: string[] = [];
  let currentChunk = '';
  let currentBytes = 0;

  for (const ch of sanitized) {
    const charBytes = Buffer.byteLength(ch, 'utf8');
    if (currentChunk.length > 0 && currentBytes + charBytes > RFC2047_MAX_UTF8_BYTES) {
      const b64 = Buffer.from(currentChunk, 'utf8').toString('base64');
      encodedWords.push(`=?UTF-8?B?${b64}?=`);
      currentChunk = ch;
      currentBytes = charBytes;
    } else {
      currentChunk += ch;
      currentBytes += charBytes;
    }
  }

  if (currentChunk.length > 0) {
    const b64 = Buffer.from(currentChunk, 'utf8').toString('base64');
    encodedWords.push(`=?UTF-8?B?${b64}?=`);
  }

  return encodedWords.join('\r\n ');
}

function normalizeCrlf(input: string): string {
  return input.replace(/\r\n/g, '\n').replace(/\r/g, '\n').replace(/\n/g, '\r\n');
}

function wrapBase64(b64: string, width = BASE64_LINE_LENGTH): string {
  if (!b64) {
    return '';
  }
  const lines: string[] = [];
  for (let idx = 0; idx < b64.length; idx += width) {
    lines.push(b64.slice(idx, idx + width));
  }
  return lines.join('\r\n');
}

function dotStuffPayload(rawMessage: string): string {
  const normalized = normalizeCrlf(rawMessage);
  const stuffed = normalized
    .split('\r\n')
    .map((line) => (line.startsWith('.') ? `.${line}` : line))
    .join('\r\n');
  return stuffed.endsWith('\r\n') ? stuffed : `${stuffed}\r\n`;
}

function formatRfc2822Date(date: Date): string {
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;
  const months = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
  ] as const;

  const pad = (n: number): string => String(n).padStart(2, '0');
  const dayName = days[date.getUTCDay()] ?? 'Sun';
  const dayNum = pad(date.getUTCDate());
  const monthName = months[date.getUTCMonth()] ?? 'Jan';
  const year = date.getUTCFullYear();
  const hours = pad(date.getUTCHours());
  const minutes = pad(date.getUTCMinutes());
  const seconds = pad(date.getUTCSeconds());

  return `${dayName}, ${dayNum} ${monthName} ${year} ${hours}:${minutes}:${seconds} +0000`;
}

function formatVietnamTimestamp(date: Date): string {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Ho_Chi_Minh',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).formatToParts(date);

  const get = (type: Intl.DateTimeFormatPartTypes): string =>
    parts.find((p) => p.type === type)?.value ?? '00';

  return `${get('day')}/${get('month')}/${get('year')} ${get('hour')}:${get('minute')}:${get('second')} (GMT+7)`;
}

function parseEhloCapabilities(lines: string[]): {
  supportsStartTls: boolean;
  authMechanisms: Set<string>;
  hasAuthAdvertisement: boolean;
} {
  let supportsStartTls = false;
  let hasAuthAdvertisement = false;
  const authMechanisms = new Set<string>();

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    const upper = trimmed.toUpperCase();
    if (upper === 'STARTTLS' || upper.startsWith('STARTTLS ')) {
      supportsStartTls = true;
    }
    const authMatch = /^AUTH(?:[\s=]+(.+))?$/i.exec(trimmed);
    if (authMatch) {
      hasAuthAdvertisement = true;
      const mechGroup = authMatch[1];
      if (mechGroup) {
        for (const token of mechGroup.trim().split(/\s+/)) {
          if (token) {
            authMechanisms.add(token.toUpperCase());
          }
        }
      }
    }
  }

  return { supportsStartTls, authMechanisms, hasAuthAdvertisement };
}

function scrubSecrets(message: string, secrets: readonly string[]): string {
  let result = message;
  for (const secret of secrets) {
    if (secret && secret.length > 0 && result.includes(secret)) {
      result = result.split(secret).join('[REDACTED]');
    }
  }
  return result;
}

function classifySocketError(
  err: unknown,
  host: string,
  port: number,
  isTlsPhase: boolean,
): SmtpClientError {
  if (err instanceof SmtpClientError) {
    return err;
  }

  const nodeErr = err as NodeJS.ErrnoException & { reason?: string };
  const code = typeof nodeErr?.code === 'string' ? nodeErr.code : '';
  const msg = typeof nodeErr?.message === 'string' ? nodeErr.message : '';

  if (code === 'ETIMEDOUT' || /timed?\s*out/i.test(msg)) {
    return new SmtpClientError(
      'HET_THOI_GIAN',
      `Hết thời gian chờ kết nối hoặc phản hồi từ máy chủ SMTP (${host}:${port}). Vui lòng kiểm tra kết nối mạng hoặc tường lửa cổng ${port}.`,
    );
  }

  if (
    code === 'ECONNREFUSED' ||
    code === 'ENOTFOUND' ||
    code === 'EAI_AGAIN' ||
    code === 'EHOSTUNREACH' ||
    code === 'ENETUNREACH' ||
    code === 'ECONNRESET' ||
    code === 'EPIPE'
  ) {
    if (code === 'ECONNREFUSED') {
      return new SmtpClientError(
        'LOI_KET_NOI',
        `Không thể kết nối tới máy chủ SMTP (${host}:${port}). Kết nối bị từ chối.`,
      );
    }
    if (code === 'ENOTFOUND' || code === 'EAI_AGAIN') {
      return new SmtpClientError(
        'LOI_KET_NOI',
        `Không phân giải được tên miền máy chủ SMTP (${host}). Vui lòng kiểm tra cấu hình máy chủ và kết nối mạng.`,
      );
    }
    return new SmtpClientError(
      'LOI_KET_NOI',
      `Kết nối tới máy chủ SMTP (${host}:${port}) bị gián đoạn (${code}).`,
    );
  }

  const isTlsError =
    isTlsPhase ||
    code.startsWith('ERR_TLS') ||
    code.startsWith('ERR_SSL') ||
    code.startsWith('CERT_') ||
    code === 'UNABLE_TO_VERIFY_LEAF_SIGNATURE' ||
    code === 'DEPTH_ZERO_SELF_SIGNED_CERT' ||
    code === 'SELF_SIGNED_CERT_IN_CHAIN' ||
    code === 'HOSTNAME_MISMATCH' ||
    /\b(tls|ssl|certificate|handshake)\b/i.test(msg);

  if (isTlsError) {
    return new SmtpClientError(
      'LOI_TLS',
      `Thiết lập kết nối bảo mật TLS/SSL tới máy chủ SMTP (${host}:${port}) thất bại. Vui lòng kiểm tra cổng (${port}) và chế độ bảo mật.`,
    );
  }

  return new SmtpClientError(
    'LOI_KET_NOI',
    `Không thể kết nối tới máy chủ SMTP (${host}:${port}). Vui lòng kiểm tra cấu hình mạng và thử lại.`,
  );
}

class SmtpConnection {
  private socket: net.Socket | tls.TLSSocket | null = null;
  private underlyingRawSocket: net.Socket | null = null;
  private rawBuffer = '';
  private readonly pendingLines: string[] = [];
  private waiter: {
    resolve: (line: string) => void;
    reject: (err: Error) => void;
    timer: NodeJS.Timeout;
  } | null = null;
  private closedError: Error | null = null;
  private destroyed = false;
  private readonly host: string;
  private readonly port: number;
  private readonly deadlineAt: number;
  private overallTimer: NodeJS.Timeout | null = null;

  private readonly handleData = (chunk: Buffer): void => {
    this.rawBuffer += chunk.toString('utf8');
    if (Buffer.byteLength(this.rawBuffer, 'utf8') > MAX_LINE_BUFFER_BYTES) {
      this.failAll(
        new SmtpClientError(
          'LOI_GUI_THU',
          'Phản hồi từ máy chủ SMTP vượt quá giới hạn cho phép.',
        ),
      );
      return;
    }

    let nlIdx = this.rawBuffer.indexOf('\n');
    while (nlIdx !== -1) {
      const rawLine = this.rawBuffer.slice(0, nlIdx);
      const line = rawLine.endsWith('\r') ? rawLine.slice(0, -1) : rawLine;
      this.rawBuffer = this.rawBuffer.slice(nlIdx + 1);

      if (this.waiter) {
        const current = this.waiter;
        this.waiter = null;
        clearTimeout(current.timer);
        current.resolve(line);
      } else {
        this.pendingLines.push(line);
      }

      nlIdx = this.rawBuffer.indexOf('\n');
    }
  };

  private readonly handleError = (err: Error): void => {
    this.failAll(classifySocketError(err, this.host, this.port, false));
  };

  private readonly handleClose = (): void => {
    if (!this.closedError) {
      this.failAll(
        new SmtpClientError(
          'LOI_KET_NOI',
          `Máy chủ SMTP (${this.host}:${this.port}) đã đóng kết nối bất ngờ.`,
        ),
      );
    }
  };

  constructor(host: string, port: number, timeoutMs: number) {
    this.host = host;
    this.port = port;
    this.deadlineAt = Date.now() + timeoutMs;

    this.overallTimer = setTimeout(() => {
      this.failAll(
        new SmtpClientError(
          'HET_THOI_GIAN',
          `Hết thời gian chờ kết nối hoặc phản hồi từ máy chủ SMTP (${this.host}:${this.port}). Vui lòng kiểm tra kết nối mạng hoặc tường lửa cổng ${this.port}.`,
        ),
      );
    }, timeoutMs);
    this.overallTimer.unref?.();
  }

  private remainingMs(capMs?: number): number {
    const left = this.deadlineAt - Date.now();
    if (left <= 0) {
      throw new SmtpClientError(
        'HET_THOI_GIAN',
        `Hết thời gian chờ kết nối hoặc phản hồi từ máy chủ SMTP (${this.host}:${this.port}). Vui lòng kiểm tra kết nối mạng hoặc tường lửa cổng ${this.port}.`,
      );
    }
    return capMs !== undefined ? Math.min(left, capMs) : left;
  }

  private attachSocketListeners(sock: net.Socket | tls.TLSSocket): void {
    sock.on('data', this.handleData);
    sock.on('error', this.handleError);
    sock.on('close', this.handleClose);
  }

  private detachSocketListeners(sock: net.Socket | tls.TLSSocket): void {
    sock.removeListener('data', this.handleData);
    sock.removeListener('error', this.handleError);
    sock.removeListener('close', this.handleClose);
  }

  private failAll(err: Error): void {
    if (!this.closedError) {
      this.closedError = err;
    }
    if (this.waiter) {
      const current = this.waiter;
      this.waiter = null;
      clearTimeout(current.timer);
      current.reject(this.closedError);
    }
    this.destroy();
  }

  async connect(secure: boolean, rejectUnauthorized: boolean): Promise<void> {
    const waitMs = this.remainingMs();
    const servername = net.isIP(this.host) === 0 ? this.host : undefined;

    await new Promise<void>((resolve, reject) => {
      let settled = false;
      const done = (err?: Error): void => {
        if (settled) return;
        settled = true;
        clearTimeout(connectTimer);
        if (err) {
          reject(err);
        } else {
          resolve();
        }
      };

      const connectTimer = setTimeout(() => {
        done(
          new SmtpClientError(
            'HET_THOI_GIAN',
            `Hết thời gian chờ kết nối tới máy chủ SMTP (${this.host}:${this.port}). Vui lòng kiểm tra kết nối mạng hoặc tường lửa cổng ${this.port}.`,
          ),
        );
        this.destroy();
      }, waitMs);

      const sock: net.Socket | tls.TLSSocket = secure
        ? tls.connect({
            host: this.host,
            port: this.port,
            servername,
            rejectUnauthorized,
          })
        : net.createConnection({
            host: this.host,
            port: this.port,
          });

      this.socket = sock;
      if (!secure) {
        this.underlyingRawSocket = sock;
      }

      const onError = (err: Error): void => {
        sock.removeListener(readyEvent, onReady);
        sock.removeListener('close', onClose);
        done(this.closedError ?? classifySocketError(err, this.host, this.port, secure));
      };

      const onClose = (): void => {
        sock.removeListener(readyEvent, onReady);
        sock.removeListener('error', onError);
        done(
          this.closedError ??
            new SmtpClientError(
              'LOI_KET_NOI',
              `Kết nối tới máy chủ SMTP (${this.host}:${this.port}) bị đóng trước khi hoàn tất.`,
            ),
        );
      };

      const readyEvent = secure ? 'secureConnect' : 'connect';
      const onReady = (): void => {
        sock.removeListener('error', onError);
        sock.removeListener('close', onClose);
        this.attachSocketListeners(sock);
        done();
      };

      sock.once(readyEvent, onReady);
      sock.once('error', onError);
      sock.once('close', onClose);
    });
  }

  async upgradeToTls(rejectUnauthorized: boolean): Promise<void> {
    if (!this.socket || this.destroyed) {
      throw new SmtpClientError(
        'LOI_TLS',
        'Không thể nâng cấp kết nối STARTTLS vì phiên kết nối đã đóng.',
      );
    }

    if (this.pendingLines.length > 0 || this.rawBuffer.length > 0) {
      throw new SmtpClientError(
        'LOI_TLS',
        'Phát hiện dữ liệu không hợp lệ trước khi nâng cấp STARTTLS.',
      );
    }

    const waitMs = this.remainingMs();
    const rawSocket = this.socket;
    this.detachSocketListeners(rawSocket);
    const servername = net.isIP(this.host) === 0 ? this.host : undefined;

    await new Promise<void>((resolve, reject) => {
      let settled = false;
      const done = (err?: Error): void => {
        if (settled) return;
        settled = true;
        clearTimeout(tlsTimer);
        if (err) {
          reject(err);
        } else {
          resolve();
        }
      };

      const tlsTimer = setTimeout(() => {
        done(
          new SmtpClientError(
            'HET_THOI_GIAN',
            `Hết thời gian chờ nâng cấp bảo mật STARTTLS với máy chủ SMTP (${this.host}:${this.port}).`,
          ),
        );
        this.destroy();
      }, waitMs);

      const tlsSocket = tls.connect({
        socket: rawSocket,
        servername,
        rejectUnauthorized,
      });

      this.socket = tlsSocket;

      const onError = (err: Error): void => {
        tlsSocket.removeListener('secureConnect', onSecure);
        tlsSocket.removeListener('close', onClose);
        done(this.closedError ?? classifySocketError(err, this.host, this.port, true));
      };

      const onClose = (): void => {
        tlsSocket.removeListener('secureConnect', onSecure);
        tlsSocket.removeListener('error', onError);
        done(
          this.closedError ??
            new SmtpClientError(
              'LOI_TLS',
              `Kết nối bị đóng trong quá trình thiết lập STARTTLS với máy chủ SMTP (${this.host}:${this.port}).`,
            ),
        );
      };

      const onSecure = (): void => {
        tlsSocket.removeListener('error', onError);
        tlsSocket.removeListener('close', onClose);
        this.attachSocketListeners(tlsSocket);
        done();
      };

      tlsSocket.once('secureConnect', onSecure);
      tlsSocket.once('error', onError);
      tlsSocket.once('close', onClose);
    });
  }

  private readLine(capTimeoutMs?: number): Promise<string> {
    if (this.pendingLines.length > 0) {
      const next = this.pendingLines.shift();
      return Promise.resolve(next ?? '');
    }

    if (this.closedError) {
      return Promise.reject(this.closedError);
    }

    if (this.destroyed || !this.socket) {
      return Promise.reject(
        new SmtpClientError(
          'LOI_KET_NOI',
          `Kết nối tới máy chủ SMTP (${this.host}:${this.port}) đã bị đóng.`,
        ),
      );
    }

    const waitMs = this.remainingMs(capTimeoutMs);

    return new Promise<string>((resolve, reject) => {
      const timer = setTimeout(() => {
        this.waiter = null;
        const timeoutErr = new SmtpClientError(
          'HET_THOI_GIAN',
          `Hết thời gian chờ phản hồi từ máy chủ SMTP (${this.host}:${this.port}).`,
        );
        this.failAll(timeoutErr);
        reject(timeoutErr);
      }, waitMs);

      this.waiter = { resolve, reject, timer };
    });
  }

  async readReply(capTimeoutMs?: number): Promise<SmtpReply> {
    const lines: string[] = [];
    let replyCode = 0;

    while (lines.length < MAX_REPLY_LINES) {
      const line = await this.readLine(capTimeoutMs);
      const match = /^(\d{3})([ -]?)(.*)$/.exec(line);
      if (!match) {
        throw new SmtpClientError(
          'LOI_GUI_THU',
          'Máy chủ SMTP trả về phản hồi không đúng chuẩn giao thức.',
        );
      }

      replyCode = Number(match[1]);
      const separator = match[2];
      const text = match[3] ?? '';
      lines.push(text);

      if (separator !== '-') {
        return {
          code: replyCode,
          lines,
          message: lines.join('\n'),
        };
      }
    }

    throw new SmtpClientError(
      'LOI_GUI_THU',
      'Phản hồi đa dòng từ máy chủ SMTP vượt quá giới hạn cho phép.',
    );
  }

  async writeRaw(payload: string, capTimeoutMs?: number): Promise<void> {
    if (this.closedError) {
      throw this.closedError;
    }
    if (this.destroyed || !this.socket || !this.socket.writable) {
      throw new SmtpClientError(
        'LOI_KET_NOI',
        `Không thể gửi dữ liệu vì kết nối tới máy chủ SMTP (${this.host}:${this.port}) đã đóng.`,
      );
    }

    const waitMs = this.remainingMs(capTimeoutMs);
    const activeSocket = this.socket;

    await new Promise<void>((resolve, reject) => {
      let settled = false;
      const done = (err?: Error): void => {
        if (settled) return;
        settled = true;
        clearTimeout(writeTimer);
        if (err) {
          reject(err);
        } else {
          resolve();
        }
      };

      const writeTimer = setTimeout(() => {
        const timeoutErr = new SmtpClientError(
          'HET_THOI_GIAN',
          `Hết thời gian chờ gửi dữ liệu tới máy chủ SMTP (${this.host}:${this.port}).`,
        );
        this.failAll(timeoutErr);
        done(timeoutErr);
      }, waitMs);

      activeSocket.write(payload, 'utf8', (err) => {
        if (err) {
          done(classifySocketError(err, this.host, this.port, false));
        } else {
          done();
        }
      });
    });
  }

  async sendCommand(command: string, capTimeoutMs?: number): Promise<SmtpReply> {
    await this.writeRaw(`${command}\r\n`, capTimeoutMs);
    return this.readReply(capTimeoutMs);
  }

  destroy(): void {
    if (this.overallTimer) {
      clearTimeout(this.overallTimer);
      this.overallTimer = null;
    }
    if (this.waiter) {
      clearTimeout(this.waiter.timer);
      this.waiter = null;
    }
    if (this.destroyed) {
      return;
    }
    this.destroyed = true;

    const cleanupSocket = (sock: net.Socket | tls.TLSSocket | null): void => {
      if (!sock) return;
      this.detachSocketListeners(sock);
      sock.on('error', () => {
        // Ignore late errors emitted while tearing down the socket.
      });
      if (!sock.destroyed) {
        sock.destroy();
      }
    };

    cleanupSocket(this.socket);
    if (this.underlyingRawSocket && this.underlyingRawSocket !== this.socket) {
      cleanupSocket(this.underlyingRawSocket);
    }
    this.socket = null;
    this.underlyingRawSocket = null;
  }
}

@Injectable()
export class SmtpGmailService {
  private validateConfig(config: SmtpConfig): ValidatedConfig | SmtpSendResult {
    if (!config || typeof config !== 'object') {
      return {
        ok: false,
        maLoi: 'CHUA_CAU_HINH',
        thongDiep:
          'Chưa cấu hình thông tin máy chủ SMTP Gmail. Vui lòng nhập đầy đủ cấu hình trước khi gửi thư.',
      };
    }

    const rawHost = typeof config.host === 'string' ? config.host : '';
    if (HEADER_INJECTION_REGEX.test(rawHost) || !rawHost.trim() || /\s/.test(rawHost.trim())) {
      return {
        ok: false,
        maLoi: 'CHUA_CAU_HINH',
        thongDiep:
          'Chưa cấu hình hoặc địa chỉ máy chủ SMTP (host) không hợp lệ.',
      };
    }

    const port = Number(config.port);
    if (!Number.isInteger(port) || port < 1 || port > 65_535) {
      return {
        ok: false,
        maLoi: 'CHUA_CAU_HINH',
        thongDiep: 'Cổng kết nối máy chủ SMTP không hợp lệ (chỉ chấp nhận từ 1 đến 65535).',
      };
    }

    const rawUser = typeof config.user === 'string' ? config.user : '';
    if (!rawUser.trim()) {
      return {
        ok: false,
        maLoi: 'CHUA_CAU_HINH',
        thongDiep:
          'Chưa cấu hình tài khoản Gmail gửi thư. Vui lòng nhập địa chỉ Gmail và Mật khẩu ứng dụng.',
      };
    }
    if (!isValidEmailAddress(rawUser)) {
      return {
        ok: false,
        maLoi: 'CHUA_CAU_HINH',
        thongDiep: 'Địa chỉ tài khoản Gmail gửi thư không đúng định dạng email hợp lệ.',
      };
    }

    const rawAppPassword = typeof config.appPassword === 'string' ? config.appPassword : '';
    const cleanedAppPassword = rawAppPassword.replace(/\s+/g, '');
    if (!cleanedAppPassword) {
      return {
        ok: false,
        maLoi: 'CHUA_CAU_HINH',
        thongDiep:
          'Chưa cấu hình Mật khẩu ứng dụng (App Password) cho tài khoản Gmail SMTP.',
      };
    }

    if (config.fromName !== undefined && HEADER_INJECTION_REGEX.test(config.fromName)) {
      return {
        ok: false,
        maLoi: 'LOI_GUI_THU',
        thongDiep:
          'Tên hiển thị người gửi (fromName) chứa ký tự điều khiển không hợp lệ.',
      };
    }

    const timeoutMs =
      typeof config.timeoutMs === 'number' && Number.isFinite(config.timeoutMs) && config.timeoutMs > 0
        ? Math.floor(config.timeoutMs)
        : DEFAULT_TIMEOUT_MS;

    return {
      host: rawHost.trim(),
      port,
      secure: Boolean(config.secure),
      user: rawUser.trim(),
      rawAppPassword,
      cleanedAppPassword,
      fromName: config.fromName?.trim() || undefined,
      timeoutMs,
      rejectUnauthorized: config.rejectUnauthorized ?? true,
    };
  }

  private validateMessage(
    message: EmailMessage,
  ):
    | {
        recipients: string[];
        subject: string;
        html: string;
        text: string;
        inlineAttachments: InlineEmailAttachment[];
      }
    | SmtpSendResult {
    if (!message || typeof message !== 'object') {
      return {
        ok: false,
        maLoi: 'LOI_GUI_THU',
        thongDiep: 'Nội dung email cần gửi không hợp lệ.',
      };
    }

    if (!Array.isArray(message.to) || message.to.length === 0) {
      return {
        ok: false,
        maLoi: 'LOI_GUI_THU',
        thongDiep: 'Cần ít nhất một địa chỉ email người nhận hợp lệ.',
      };
    }

    const seen = new Set<string>();
    const recipients: string[] = [];
    for (const rawAddr of message.to) {
      if (!isValidEmailAddress(rawAddr)) {
        return {
          ok: false,
          maLoi: 'LOI_GUI_THU',
          thongDiep:
            'Danh sách người nhận chứa địa chỉ email không hợp lệ hoặc ký tự điều khiển không được phép.',
        };
      }
      const trimmed = rawAddr.trim();
      const key = trimmed.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        recipients.push(trimmed);
      }
    }

    if (typeof message.subject !== 'string' || HEADER_INJECTION_REGEX.test(message.subject)) {
      return {
        ok: false,
        maLoi: 'LOI_GUI_THU',
        thongDiep: 'Tiêu đề email chứa ký tự điều khiển CR/LF không hợp lệ.',
      };
    }

    const subject = message.subject.trim();
    if (!subject) {
      return {
        ok: false,
        maLoi: 'LOI_GUI_THU',
        thongDiep: 'Tiêu đề email không được để trống.',
      };
    }

    return {
      recipients,
      subject,
      html: typeof message.html === 'string' ? message.html : '',
      text: typeof message.text === 'string' ? message.text : '',
      inlineAttachments: Array.isArray(message.inlineAttachments)
        ? message.inlineAttachments.filter(
            (att) =>
              Boolean(att?.cid) &&
              Boolean(att?.contentBase64) &&
              !HEADER_INJECTION_REGEX.test(att.cid) &&
              !HEADER_INJECTION_REGEX.test(att.filename) &&
              !HEADER_INJECTION_REGEX.test(att.contentType),
          )
        : [],
    };
  }

  private buildMimeMessage(params: {
    user: string;
    fromName?: string;
    recipients: string[];
    subject: string;
    html: string;
    text: string;
    inlineAttachments?: InlineEmailAttachment[];
  }): { messageId: string; rawData: string } {
    const domainPart = params.user.split('@')[1]?.toLowerCase() || 'localhost';
    const safeDomain = domainPart.replace(/[^a-z0-9.-]/g, '') || 'localhost';
    const messageId = `<${randomUUID()}@${safeDomain}>`;
    const boundary = `----=_QLTSBV_${randomBytes(12).toString('hex')}`;

    const fromHeader = params.fromName
      ? `${encodeRfc2047(params.fromName)} <${params.user}>`
      : `<${params.user}>`;
    const subjectHeader = encodeRfc2047(params.subject);
    const toHeader = params.recipients.join(', ');
    const dateHeader = formatRfc2822Date(new Date());

    const textBase64 = wrapBase64(Buffer.from(normalizeCrlf(params.text), 'utf8').toString('base64'));
    const htmlBase64 = wrapBase64(Buffer.from(normalizeCrlf(params.html), 'utf8').toString('base64'));
    const attachments = params.inlineAttachments ?? [];

    const htmlSectionLines: string[] = [];
    if (attachments.length > 0) {
      const relatedBoundary = `----=_QLTSBV_REL_${randomBytes(12).toString('hex')}`;
      htmlSectionLines.push(
        `Content-Type: multipart/related; boundary="${relatedBoundary}"`,
        '',
        `--${relatedBoundary}`,
        'Content-Type: text/html; charset="UTF-8"',
        'Content-Transfer-Encoding: base64',
        '',
        htmlBase64,
        '',
      );
      for (const att of attachments) {
        const cleanFilename = att.filename.replace(/["\\]/g, '_');
        htmlSectionLines.push(
          `--${relatedBoundary}`,
          `Content-Type: ${att.contentType}; name="${cleanFilename}"`,
          `Content-ID: <${att.cid}>`,
          `Content-Disposition: inline; filename="${cleanFilename}"`,
          'Content-Transfer-Encoding: base64',
          '',
          wrapBase64(att.contentBase64),
          '',
        );
      }
      htmlSectionLines.push(`--${relatedBoundary}--`);
    } else {
      htmlSectionLines.push(
        'Content-Type: text/html; charset="UTF-8"',
        'Content-Transfer-Encoding: base64',
        '',
        htmlBase64,
      );
    }

    const sections = [
      `Date: ${dateHeader}`,
      `From: ${fromHeader}`,
      `To: ${toHeader}`,
      `Subject: ${subjectHeader}`,
      `Message-ID: ${messageId}`,
      'MIME-Version: 1.0',
      `Content-Type: multipart/alternative; boundary="${boundary}"`,
      '',
      `--${boundary}`,
      'Content-Type: text/plain; charset="UTF-8"',
      'Content-Transfer-Encoding: base64',
      '',
      textBase64,
      '',
      `--${boundary}`,
      ...htmlSectionLines,
      '',
      `--${boundary}--`,
      '',
    ];

    return {
      messageId,
      rawData: dotStuffPayload(sections.join('\r\n')),
    };
  }

  private classifyAuthReply(reply: SmtpReply): SmtpClientError {
    if (reply.code === 535) {
      return new SmtpClientError(
        'LOI_XAC_THUC',
        'Xác thực Gmail thất bại. Vui lòng kiểm tra địa chỉ Gmail và Mật khẩu ứng dụng (App Password 16 ký tự).',
      );
    }
    if (reply.code === 534) {
      return new SmtpClientError(
        'LOI_XAC_THUC',
        'Tài khoản Gmail yêu cầu bật Xác minh 2 bước và sử dụng Mật khẩu ứng dụng (App Password 16 ký tự).',
      );
    }
    return new SmtpClientError(
      'LOI_XAC_THUC',
      `Xác thực tài khoản SMTP thất bại (mã ${reply.code}). Vui lòng kiểm tra địa chỉ Gmail và Mật khẩu ứng dụng.`,
    );
  }

  private async authenticate(
    conn: SmtpConnection,
    cfg: ValidatedConfig,
    ehloLines: string[],
  ): Promise<void> {
    const { authMechanisms, hasAuthAdvertisement } = parseEhloCapabilities(ehloLines);

    const usePlainOnly =
      hasAuthAdvertisement && !authMechanisms.has('LOGIN') && authMechanisms.has('PLAIN');
    const unsupportedOnly =
      hasAuthAdvertisement &&
      authMechanisms.size > 0 &&
      !authMechanisms.has('LOGIN') &&
      !authMechanisms.has('PLAIN');

    if (unsupportedOnly) {
      throw new SmtpClientError(
        'LOI_XAC_THUC',
        'Máy chủ SMTP không hỗ trợ phương thức xác thực AUTH LOGIN hoặc AUTH PLAIN.',
      );
    }

    if (usePlainOnly) {
      const plainToken = Buffer.from(
        `\0${cfg.user}\0${cfg.cleanedAppPassword}`,
        'utf8',
      ).toString('base64');
      const authReply = await conn.sendCommand(`AUTH PLAIN ${plainToken}`);
      if (authReply.code !== 235) {
        throw this.classifyAuthReply(authReply);
      }
      return;
    }

    const startReply = await conn.sendCommand('AUTH LOGIN');
    if (startReply.code !== 334) {
      throw this.classifyAuthReply(startReply);
    }

    const userB64 = Buffer.from(cfg.user, 'utf8').toString('base64');
    const userReply = await conn.sendCommand(userB64);
    if (userReply.code !== 334) {
      throw this.classifyAuthReply(userReply);
    }

    const passB64 = Buffer.from(cfg.cleanedAppPassword, 'utf8').toString('base64');
    const passReply = await conn.sendCommand(passB64);
    if (passReply.code !== 235) {
      throw this.classifyAuthReply(passReply);
    }
  }

  async guiEmail(config: SmtpConfig, message: EmailMessage): Promise<SmtpSendResult> {
    const validatedConfig = this.validateConfig(config);
    if ('ok' in validatedConfig) {
      return validatedConfig;
    }

    const validatedMsg = this.validateMessage(message);
    if ('ok' in validatedMsg) {
      return validatedMsg;
    }

    const secretBag: string[] = [
      validatedConfig.rawAppPassword,
      validatedConfig.cleanedAppPassword,
      Buffer.from(validatedConfig.cleanedAppPassword, 'utf8').toString('base64'),
      Buffer.from(
        `\0${validatedConfig.user}\0${validatedConfig.cleanedAppPassword}`,
        'utf8',
      ).toString('base64'),
    ];

    const conn = new SmtpConnection(
      validatedConfig.host,
      validatedConfig.port,
      validatedConfig.timeoutMs,
    );

    try {
      await conn.connect(validatedConfig.secure, validatedConfig.rejectUnauthorized);

      const greeting = await conn.readReply();
      if (greeting.code !== 220) {
        throw new SmtpClientError(
          'LOI_KET_NOI',
          `Máy chủ SMTP không sẵn sàng tiếp nhận kết nối (mã ${greeting.code}).`,
        );
      }

      const ehloDomain = sanitizeEhloDomain(validatedConfig.user);
      let ehloReply = await conn.sendCommand(`EHLO ${ehloDomain}`);
      if (ehloReply.code !== 250) {
        throw new SmtpClientError(
          'LOI_KET_NOI',
          `Máy chủ SMTP từ chối lệnh chào EHLO (mã ${ehloReply.code}).`,
        );
      }

      if (!validatedConfig.secure) {
        const capabilities = parseEhloCapabilities(ehloReply.lines);
        if (capabilities.supportsStartTls) {
          const tlsReply = await conn.sendCommand('STARTTLS');
          if (tlsReply.code !== 220) {
            throw new SmtpClientError(
              'LOI_TLS',
              `Máy chủ SMTP từ chối nâng cấp mã hóa STARTTLS (mã ${tlsReply.code}).`,
            );
          }
          await conn.upgradeToTls(validatedConfig.rejectUnauthorized);
          ehloReply = await conn.sendCommand(`EHLO ${ehloDomain}`);
          if (ehloReply.code !== 250) {
            throw new SmtpClientError(
              'LOI_TLS',
              `Máy chủ SMTP từ chối lệnh EHLO sau khi thiết lập STARTTLS (mã ${ehloReply.code}).`,
            );
          }
        } else if (!isLoopbackHost(validatedConfig.host)) {
          throw new SmtpClientError(
            'LOI_TLS',
            'Máy chủ SMTP không hỗ trợ mã hóa STARTTLS. Hệ thống từ chối gửi Mật khẩu ứng dụng qua kết nối không mã hóa.',
          );
        }
      }

      await this.authenticate(conn, validatedConfig, ehloReply.lines);

      const mailFromReply = await conn.sendCommand(`MAIL FROM:<${validatedConfig.user}>`);
      if (mailFromReply.code !== 250) {
        if (mailFromReply.code === 530) {
          throw this.classifyAuthReply(mailFromReply);
        }
        throw new SmtpClientError(
          'LOI_GUI_THU',
          `Máy chủ SMTP từ chối địa chỉ người gửi (mã ${mailFromReply.code}).`,
        );
      }

      const accepted: string[] = [];
      let lastRcptErrorCode = 0;
      for (const rcpt of validatedMsg.recipients) {
        const rcptReply = await conn.sendCommand(`RCPT TO:<${rcpt}>`);
        if (rcptReply.code === 250 || rcptReply.code === 251) {
          accepted.push(rcpt);
        } else {
          lastRcptErrorCode = rcptReply.code;
        }
      }

      if (accepted.length === 0) {
        throw new SmtpClientError(
          'LOI_GUI_THU',
          `Máy chủ SMTP từ chối toàn bộ địa chỉ người nhận (mã ${lastRcptErrorCode}). Vui lòng kiểm tra lại email nhận.`,
        );
      }

      const dataReply = await conn.sendCommand('DATA');
      if (dataReply.code !== 354) {
        throw new SmtpClientError(
          'LOI_GUI_THU',
          `Máy chủ SMTP không chấp nhận truyền nội dung thư (mã ${dataReply.code}).`,
        );
      }

      const { messageId, rawData } = this.buildMimeMessage({
        user: validatedConfig.user,
        fromName: validatedConfig.fromName,
        recipients: accepted,
        subject: validatedMsg.subject,
        html: validatedMsg.html,
        text: validatedMsg.text,
        inlineAttachments: validatedMsg.inlineAttachments,
      });

      await conn.writeRaw(`${rawData}.\r\n`);
      const commitReply = await conn.readReply();
      if (commitReply.code !== 250) {
        throw new SmtpClientError(
          'LOI_GUI_THU',
          `Máy chủ SMTP từ chối hoàn tất gửi thư (mã ${commitReply.code}).`,
        );
      }

      try {
        await conn.sendCommand('QUIT', QUIT_TIMEOUT_MS);
      } catch {
        // Message has already been accepted with 250; ignore QUIT close errors.
      }

      return {
        ok: true,
        messageId,
        accepted,
      };
    } catch (err) {
      const classified = classifySocketError(
        err,
        validatedConfig.host,
        validatedConfig.port,
        false,
      );
      return {
        ok: false,
        maLoi: classified.maLoi,
        thongDiep: scrubSecrets(classified.message, secretBag),
      };
    } finally {
      conn.destroy();
    }
  }

  async kiemTraKetNoiVaGuiThu(
    config: SmtpConfig,
    emailNhanThu: string,
    noiDungTuyChinh?: NoiDungEmail,
  ): Promise<SmtpSendResult> {
    const validatedConfig = this.validateConfig(config);
    if ('ok' in validatedConfig) {
      return validatedConfig;
    }

    const noiDung =
      noiDungTuyChinh ??
      taoNoiDungEmailKiemTra({
        smtpUser: validatedConfig.user,
        thoiGianGui: formatVietnamTimestamp(new Date()),
        tenDonViGui: validatedConfig.fromName,
      });

    return this.guiEmail(config, {
      to: [emailNhanThu],
      subject: noiDung.subject,
      html: noiDung.html,
      text: noiDung.text,
      inlineAttachments: noiDung.inlineAttachments,
    });
  }
}

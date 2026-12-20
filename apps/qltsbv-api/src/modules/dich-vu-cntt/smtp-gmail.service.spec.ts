import * as net from 'node:net';
import { afterEach, describe, expect, it } from 'vitest';
import {
  escapeHtml,
  taoNoiDungEmailKiemTra,
  taoNoiDungEmailNhacHan,
} from './dich-vu-cntt-email-template';
import { SmtpGmailService, type SmtpConfig } from './smtp-gmail.service';

interface MockSmtpCapture {
  connectionCount: number;
  commands: string[];
  authMethod: 'LOGIN' | 'PLAIN' | null;
  authUser: string | null;
  authPassword: string | null;
  mailFrom: string | null;
  rcptTo: string[];
  rawData: string;
}

interface MockSmtpOptions {
  ehloLines?: string[];
  fragmentEhlo?: boolean;
  rejectAuth535?: boolean;
  echoPasswordOn535?: boolean;
  rejectStartTls?: boolean;
  rejectAllRcpt550?: boolean;
  stallOnConnect?: boolean;
  stallAfterEhlo?: boolean;
}

interface RunningMockSmtp {
  port: number;
  capture: MockSmtpCapture;
  close: () => Promise<void>;
}

const activeServers: RunningMockSmtp[] = [];

async function startMockSmtpServer(options: MockSmtpOptions = {}): Promise<RunningMockSmtp> {
  const capture: MockSmtpCapture = {
    connectionCount: 0,
    commands: [],
    authMethod: null,
    authUser: null,
    authPassword: null,
    mailFrom: null,
    rcptTo: [],
    rawData: '',
  };

  const openSockets = new Set<net.Socket>();

  const server = net.createServer((socket) => {
    capture.connectionCount += 1;
    openSockets.add(socket);
    socket.on('close', () => {
      openSockets.delete(socket);
    });
    socket.on('error', () => {
      // Expected during forced timeout or client abort tests.
    });

    if (options.stallOnConnect) {
      return;
    }

    const session = {
      state: 'CMD' as 'CMD' | 'AUTH_USER' | 'AUTH_PASS' | 'DATA',
      lineBuf: '',
      dataBuf: '',
    };

    socket.write('220 mock-smtp.local ESMTP Ready\r\n');

    const handleCommandLine = (line: string): void => {
      if (session.state === 'AUTH_USER') {
        capture.authUser = Buffer.from(line.trim(), 'base64').toString('utf8');
        session.state = 'AUTH_PASS';
        socket.write('334 UGFzc3dvcmQ6\r\n');
        return;
      }

      if (session.state === 'AUTH_PASS') {
        capture.authPassword = Buffer.from(line.trim(), 'base64').toString('utf8');
        session.state = 'CMD';
        if (options.rejectAuth535) {
          const extra = options.echoPasswordOn535 ? ` (${capture.authPassword})` : '';
          socket.write(`535 5.7.8 Username and Password not accepted${extra}\r\n`);
          return;
        }
        socket.write('235 2.7.0 Accepted\r\n');
        return;
      }

      capture.commands.push(line);
      const upper = line.toUpperCase();

      if (upper.startsWith('EHLO ')) {
        if (options.stallAfterEhlo) {
          return;
        }
        const capabilities = options.ehloLines ?? [
          'mock-smtp.local at your service',
          'SIZE 35882577',
          '8BITMIME',
          'AUTH LOGIN PLAIN',
        ];
        const formatted = capabilities.map((cap, idx) => {
          const sep = idx === capabilities.length - 1 ? ' ' : '-';
          return `250${sep}${cap}\r\n`;
        });
        if (options.fragmentEhlo) {
          const full = formatted.join('');
          const mid = Math.floor(full.length / 2);
          socket.write(full.slice(0, mid));
          setTimeout(() => {
            if (!socket.destroyed) {
              socket.write(full.slice(mid));
            }
          }, 15);
        } else {
          socket.write(formatted.join(''));
        }
        return;
      }

      if (upper === 'STARTTLS') {
        if (options.rejectStartTls) {
          socket.write('454 4.7.0 TLS not available due to temporary reason\r\n');
        } else {
          socket.write('220 2.0.0 Ready to start TLS\r\n');
        }
        return;
      }

      if (upper === 'AUTH LOGIN') {
        capture.authMethod = 'LOGIN';
        session.state = 'AUTH_USER';
        socket.write('334 VXNlcm5hbWU6\r\n');
        return;
      }

      if (upper.startsWith('AUTH PLAIN ')) {
        capture.authMethod = 'PLAIN';
        const token = line.slice('AUTH PLAIN '.length).trim();
        const decoded = Buffer.from(token, 'base64').toString('utf8');
        const parts = decoded.split('\0');
        capture.authUser = parts[1] ?? '';
        capture.authPassword = parts[2] ?? '';
        if (options.rejectAuth535) {
          socket.write('535 5.7.8 Username and Password not accepted\r\n');
          return;
        }
        socket.write('235 2.7.0 Accepted\r\n');
        return;
      }

      if (upper.startsWith('MAIL FROM:')) {
        capture.mailFrom = line.slice('MAIL FROM:'.length).trim();
        socket.write('250 2.1.0 OK\r\n');
        return;
      }

      if (upper.startsWith('RCPT TO:')) {
        if (options.rejectAllRcpt550) {
          socket.write('550 5.1.1 The email account does not exist\r\n');
          return;
        }
        capture.rcptTo.push(line.slice('RCPT TO:'.length).trim());
        socket.write('250 2.1.5 OK\r\n');
        return;
      }

      if (upper === 'DATA') {
        session.state = 'DATA';
        session.dataBuf = '';
        socket.write('354 Go ahead\r\n');
        return;
      }

      if (upper === 'QUIT') {
        socket.write('221 2.0.0 Bye\r\n');
        socket.end();
        return;
      }

      socket.write('502 5.5.1 Unrecognized command\r\n');
    };

    const isInDataMode = (): boolean => session.state === 'DATA';

    socket.on('data', (chunk: Buffer) => {
      const text = chunk.toString('utf8');
      if (isInDataMode()) {
        session.dataBuf += text;
        const endMarker = '\r\n.\r\n';
        const endIdx = session.dataBuf.indexOf(endMarker);
        if (endIdx !== -1) {
          capture.rawData = session.dataBuf.slice(0, endIdx);
          const remainder = session.dataBuf.slice(endIdx + endMarker.length);
          session.state = 'CMD';
          session.dataBuf = '';
          socket.write('250 2.0.0 OK queued\r\n');
          if (remainder) {
            session.lineBuf += remainder;
          }
        } else {
          return;
        }
      } else {
        session.lineBuf += text;
      }

      let nlIdx = session.lineBuf.indexOf('\n');
      while (nlIdx !== -1 && !isInDataMode()) {
        const rawLine = session.lineBuf.slice(0, nlIdx);
        const line = rawLine.endsWith('\r') ? rawLine.slice(0, -1) : rawLine;
        session.lineBuf = session.lineBuf.slice(nlIdx + 1);
        handleCommandLine(line);
        nlIdx = session.lineBuf.indexOf('\n');
      }
    });
  });

  await new Promise<void>((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => {
      server.removeListener('error', reject);
      resolve();
    });
  });

  const address = server.address();
  if (!address || typeof address === 'string') {
    throw new Error('Failed to obtain mock SMTP port');
  }

  const instance: RunningMockSmtp = {
    port: address.port,
    capture,
    close: async () => {
      for (const sock of openSockets) {
        if (!sock.destroyed) {
          sock.destroy();
        }
      }
      await new Promise<void>((resolve) => {
        server.close(() => resolve());
      });
    },
  };

  activeServers.push(instance);
  return instance;
}

function decodeRfc2047HeaderValue(headerValue: string): string {
  // Unfold RFC 2047 linear whitespace between adjacent encoded-words before decoding.
  const collapsed = headerValue.replace(/\?=\r?\n[ \t]+=\?/g, '?==?');
  return collapsed.replace(/=\?UTF-8\?B\?([A-Za-z0-9+/=]+)\?=/gi, (_match, b64: string) =>
    Buffer.from(b64, 'base64').toString('utf8'),
  );
}

function parseHeadersAndBody(rawMime: string): {
  headers: Record<string, string>;
  body: string;
} {
  const splitIdx = rawMime.indexOf('\r\n\r\n');
  const headerBlock = splitIdx === -1 ? rawMime : rawMime.slice(0, splitIdx);
  const body = splitIdx === -1 ? '' : rawMime.slice(splitIdx + 4);

  const headers: Record<string, string> = {};
  const rawLines = headerBlock.split('\r\n');
  let currentName = '';

  for (const line of rawLines) {
    if ((line.startsWith(' ') || line.startsWith('\t')) && currentName) {
      headers[currentName] = `${headers[currentName]}\r\n${line}`;
    } else {
      const colonIdx = line.indexOf(':');
      if (colonIdx !== -1) {
        currentName = line.slice(0, colonIdx).trim().toLowerCase();
        headers[currentName] = line.slice(colonIdx + 1).trim();
      }
    }
  }

  return { headers, body };
}

function makeBaseConfig(port: number, overrides: Partial<SmtpConfig> = {}): SmtpConfig {
  return {
    host: '127.0.0.1',
    port,
    secure: false,
    user: 'cntt.nhachan@benhvien.local',
    appPassword: 'abcd efgh ijkl mnop',
    fromName: 'Phòng CNTT Bệnh viện',
    timeoutMs: 3_000,
    ...overrides,
  };
}

afterEach(async () => {
  while (activeServers.length > 0) {
    const srv = activeServers.pop();
    if (srv) {
      await srv.close();
    }
  }
});

describe('SmtpGmailService', () => {
  const service = new SmtpGmailService();

  it('gui email thanh cong qua EHLO da dong, AUTH LOGIN (cat khoang trang App Password), nhieu RCPT TO, MIME UTF-8 va QUIT', async () => {
    const mock = await startMockSmtpServer({ fragmentEhlo: true });

    const subjectVi = 'Nhắc hạn dịch vụ CNTT — Chữ ký số Điện tử (Khoa Hồi sức Tích cực)';
    const textVi = [
      'Kính gửi anh/chị phụ trách,',
      '.Dòng bắt đầu bằng dấu chấm để kiểm tra an toàn dot-stuffing.',
      'Dịch vụ Chữ ký số sắp hết hạn vào ngày 31/12/2026.',
    ].join('\n');
    const htmlVi =
      '<p>Kính gửi anh/chị phụ trách, dịch vụ <strong>Chữ ký số Điện tử</strong> sắp hết hạn.</p>';

    const result = await service.guiEmail(makeBaseConfig(mock.port), {
      to: ['it1@benhvien.local', 'it2@benhvien.local', 'IT1@benhvien.local'],
      subject: subjectVi,
      text: textVi,
      html: htmlVi,
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.messageId).toMatch(/^<[0-9a-f-]+@benhvien\.local>$/i);
    expect(result.accepted).toEqual(['it1@benhvien.local', 'it2@benhvien.local']);

    expect(mock.capture.authMethod).toBe('LOGIN');
    expect(mock.capture.authUser).toBe('cntt.nhachan@benhvien.local');
    expect(mock.capture.authPassword).toBe('abcdefghijklmnop');
    expect(mock.capture.mailFrom).toBe('<cntt.nhachan@benhvien.local>');
    expect(mock.capture.rcptTo).toEqual(['<it1@benhvien.local>', '<it2@benhvien.local>']);
    expect(mock.capture.commands.some((cmd) => cmd.toUpperCase() === 'QUIT')).toBe(true);

    const { headers, body } = parseHeadersAndBody(mock.capture.rawData);
    expect(headers['mime-version']).toBe('1.0');
    expect(headers['message-id']).toBe(result.messageId);
    expect(headers['date']).toMatch(/^[A-Z][a-z]{2}, \d{2} [A-Z][a-z]{2} \d{4} \d{2}:\d{2}:\d{2} \+0000$/);

    // Every RFC 2047 encoded-word in Subject must stay <= 75 chars and decode cleanly back to Vietnamese.
    const encodedSubjectWords = headers['subject'].match(/=\?UTF-8\?B\?[A-Za-z0-9+/=]+\?=/g) ?? [];
    expect(encodedSubjectWords.length).toBeGreaterThan(0);
    for (const word of encodedSubjectWords) {
      expect(word.length).toBeLessThanOrEqual(75);
    }
    expect(decodeRfc2047HeaderValue(headers['subject'])).toBe(subjectVi);
    expect(decodeRfc2047HeaderValue(headers['from'])).toBe(
      'Phòng CNTT Bệnh viện <cntt.nhachan@benhvien.local>',
    );

    // Extract multipart/alternative boundary and verify base64 line wrapping + exact UTF-8 decoding.
    const boundaryMatch = /boundary="([^"]+)"/.exec(headers['content-type']);
    expect(boundaryMatch).not.toBeNull();
    const boundary = boundaryMatch?.[1] ?? '';

    const rawParts = body.split(`--${boundary}`);
    const textPart = rawParts.find((part) => part.includes('text/plain; charset="UTF-8"')) ?? '';
    const htmlPart = rawParts.find((part) => part.includes('text/html; charset="UTF-8"')) ?? '';
    expect(textPart).toContain('Content-Transfer-Encoding: base64');
    expect(htmlPart).toContain('Content-Transfer-Encoding: base64');

    const textB64Block = textPart.split('\r\n\r\n')[1]?.trim() ?? '';
    const htmlB64Block = htmlPart.split('\r\n\r\n')[1]?.trim() ?? '';

    for (const b64Line of [...textB64Block.split('\r\n'), ...htmlB64Block.split('\r\n')]) {
      expect(b64Line.length).toBeLessThanOrEqual(76);
    }

    const decodedText = Buffer.from(textB64Block.replace(/\r\n/g, ''), 'base64').toString('utf8');
    const decodedHtml = Buffer.from(htmlB64Block.replace(/\r\n/g, ''), 'base64').toString('utf8');
    expect(decodedText).toBe(textVi.replace(/\n/g, '\r\n'));
    expect(decodedHtml).toBe(htmlVi);
  });

  it('tu dong chuyen sang AUTH PLAIN khi may chu chi quang ba AUTH PLAIN', async () => {
    const mock = await startMockSmtpServer({
      ehloLines: ['mock-smtp.local', 'AUTH PLAIN'],
    });

    const result = await service.guiEmail(
      makeBaseConfig(mock.port, { appPassword: 'wxyz 1234 5678 90ab' }),
      {
        to: ['quantri@benhvien.local'],
        subject: 'Kiểm tra AUTH PLAIN',
        text: 'Nội dung thử AUTH PLAIN',
        html: '<p>Nội dung thử AUTH PLAIN</p>',
      },
    );

    expect(result.ok).toBe(true);
    expect(mock.capture.authMethod).toBe('PLAIN');
    expect(mock.capture.authUser).toBe('cntt.nhachan@benhvien.local');
    expect(mock.capture.authPassword).toBe('wxyz1234567890ab');
  });

  it('tu choi tan cong CR/LF header injection trong to, subject va fromName truoc khi mo ket noi', async () => {
    const mock = await startMockSmtpServer();

    const badTo = await service.guiEmail(makeBaseConfig(mock.port), {
      to: ['hop-le@benhvien.local\r\nRCPT TO:<tancong@ngoai.test>'],
      subject: 'Thông báo hợp lệ',
      text: 'Nội dung',
      html: '<p>Nội dung</p>',
    });
    expect(badTo.ok).toBe(false);
    if (!badTo.ok) {
      expect(badTo.maLoi).toBe('LOI_GUI_THU');
    }

    const badSubject = await service.guiEmail(makeBaseConfig(mock.port), {
      to: ['hop-le@benhvien.local'],
      subject: 'Tiêu đề\r\nBcc: tancong@ngoai.test',
      text: 'Nội dung',
      html: '<p>Nội dung</p>',
    });
    expect(badSubject.ok).toBe(false);
    if (!badSubject.ok) {
      expect(badSubject.maLoi).toBe('LOI_GUI_THU');
    }

    const badFromName = await service.guiEmail(
      makeBaseConfig(mock.port, { fromName: 'Phòng CNTT\r\nBcc: tancong@ngoai.test' }),
      {
        to: ['hop-le@benhvien.local'],
        subject: 'Tiêu đề hợp lệ',
        text: 'Nội dung',
        html: '<p>Nội dung</p>',
      },
    );
    expect(badFromName.ok).toBe(false);
    if (!badFromName.ok) {
      expect(badFromName.maLoi).toBe('LOI_GUI_THU');
    }

    expect(mock.capture.connectionCount).toBe(0);
  });

  it('tra ve LOI_XAC_THUC khi may chu tra 535 va tuyet doi khong lo App Password trong thong bao loi', async () => {
    const mock = await startMockSmtpServer({
      rejectAuth535: true,
      echoPasswordOn535: true,
    });

    const rawSecret = 'qwer tyui opas dfgh';
    const cleanedSecret = 'qwertyuiopasdfgh';
    const b64Secret = Buffer.from(cleanedSecret, 'utf8').toString('base64');

    const result = await service.guiEmail(
      makeBaseConfig(mock.port, { appPassword: rawSecret }),
      {
        to: ['quantri@benhvien.local'],
        subject: 'Thử sai mật khẩu',
        text: 'Nội dung',
        html: '<p>Nội dung</p>',
      },
    );

    expect(result.ok).toBe(false);
    if (result.ok) return;

    expect(result.maLoi).toBe('LOI_XAC_THUC');
    expect(result.thongDiep).toContain('Xác thực Gmail thất bại');
    expect(result.thongDiep).not.toContain(rawSecret);
    expect(result.thongDiep).not.toContain(cleanedSecret);
    expect(result.thongDiep).not.toContain(b64Secret);
  });

  it('tra ve LOI_KET_NOI khi ket noi bi tu choi (cong khong mo)', async () => {
    const temp = await startMockSmtpServer();
    const closedPort = temp.port;
    await temp.close();
    activeServers.pop();

    const result = await service.guiEmail(makeBaseConfig(closedPort), {
      to: ['quantri@benhvien.local'],
      subject: 'Thử cổng đóng',
      text: 'Nội dung',
      html: '<p>Nội dung</p>',
    });

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.maLoi).toBe('LOI_KET_NOI');
  });

  it('tra ve HET_THOI_GIAN khi socket bi treo vuot timeoutMs', async () => {
    const mockConnectStall = await startMockSmtpServer({ stallOnConnect: true });

    const startedAt = Date.now();
    const res1 = await service.guiEmail(
      makeBaseConfig(mockConnectStall.port, { timeoutMs: 150 }),
      {
        to: ['quantri@benhvien.local'],
        subject: 'Thử timeout greeting',
        text: 'Nội dung',
        html: '<p>Nội dung</p>',
      },
    );
    const elapsed = Date.now() - startedAt;

    expect(res1.ok).toBe(false);
    if (!res1.ok) {
      expect(res1.maLoi).toBe('HET_THOI_GIAN');
    }
    expect(elapsed).toBeLessThan(2_000);

    const mockMidStall = await startMockSmtpServer({ stallAfterEhlo: true });
    const res2 = await service.guiEmail(
      makeBaseConfig(mockMidStall.port, { timeoutMs: 150 }),
      {
        to: ['quantri@benhvien.local'],
        subject: 'Thử timeout giữa phiên',
        text: 'Nội dung',
        html: '<p>Nội dung</p>',
      },
    );

    expect(res2.ok).toBe(false);
    if (!res2.ok) {
      expect(res2.maLoi).toBe('HET_THOI_GIAN');
    }
  });

  it('tra ve CHUA_CAU_HINH khi thieu thong tin dang nhap hoac cau hinh SMTP khong hop le', async () => {
    const cases: Array<Partial<SmtpConfig>> = [
      { host: '' },
      { port: 0 },
      { port: 70_000 },
      { user: '' },
      { user: 'khong-phai-email' },
      { appPassword: '' },
      { appPassword: '    ' },
    ];

    for (const override of cases) {
      const result = await service.guiEmail(makeBaseConfig(587, override), {
        to: ['quantri@benhvien.local'],
        subject: 'Kiểm tra cấu hình thiếu',
        text: 'Nội dung',
        html: '<p>Nội dung</p>',
      });
      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.maLoi).toBe('CHUA_CAU_HINH');
      }
    }
  });

  it('tra ve LOI_TLS khi STARTTLS bi tu choi hoac ket noi TLS vao cong plaintext', async () => {
    const mockRejectStartTls = await startMockSmtpServer({
      ehloLines: ['mock-smtp.local', 'STARTTLS'],
      rejectStartTls: true,
    });

    const resStartTls = await service.guiEmail(makeBaseConfig(mockRejectStartTls.port), {
      to: ['quantri@benhvien.local'],
      subject: 'Thử lỗi STARTTLS',
      text: 'Nội dung',
      html: '<p>Nội dung</p>',
    });
    expect(resStartTls.ok).toBe(false);
    if (!resStartTls.ok) {
      expect(resStartTls.maLoi).toBe('LOI_TLS');
    }

    const mockPlainPort = await startMockSmtpServer();
    const resImplicitTls = await service.guiEmail(
      makeBaseConfig(mockPlainPort.port, { secure: true, timeoutMs: 1_500 }),
      {
        to: ['quantri@benhvien.local'],
        subject: 'Thử lỗi implicit TLS',
        text: 'Nội dung',
        html: '<p>Nội dung</p>',
      },
    );
    expect(resImplicitTls.ok).toBe(false);
    if (!resImplicitTls.ok) {
      expect(resImplicitTls.maLoi).toBe('LOI_TLS');
    }
  });

  it('tra ve LOI_GUI_THU khi toan bo RCPT TO bi may chu tu choi 550', async () => {
    const mock = await startMockSmtpServer({ rejectAllRcpt550: true });

    const result = await service.guiEmail(makeBaseConfig(mock.port), {
      to: ['khongtontai@benhvien.local'],
      subject: 'Thử từ chối người nhận',
      text: 'Nội dung',
      html: '<p>Nội dung</p>',
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.maLoi).toBe('LOI_GUI_THU');
    }
  });

  it('kiemTraKetNoiVaGuiThu gui email kiem tra that toi nguoi nhan', async () => {
    const mock = await startMockSmtpServer();

    const result = await service.kiemTraKetNoiVaGuiThu(
      makeBaseConfig(mock.port),
      'quantri.cntt@benhvien.local',
    );

    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.accepted).toEqual(['quantri.cntt@benhvien.local']);
    const { headers, body } = parseHeadersAndBody(mock.capture.rawData);
    const decodedSubject = decodeRfc2047HeaderValue(headers['subject']);
    expect(decodedSubject).toContain('Kiểm tra kết nối gửi email nhắc hạn dịch vụ CNTT');
    expect(decodedSubject.toLowerCase()).not.toContain('mô phỏng');

    const boundary = /boundary="([^"]+)"/.exec(headers['content-type'])?.[1] ?? '';
    const textPart = body
      .split(`--${boundary}`)
      .find((part) => part.includes('text/plain; charset="UTF-8"'));
    const textB64 = textPart?.split('\r\n\r\n')[1]?.trim() ?? '';
    const decodedText = Buffer.from(textB64.replace(/\r\n/g, ''), 'base64').toString('utf8');
    expect(decodedText).toContain('cntt.nhachan@benhvien.local');
    expect(decodedText.toLowerCase()).not.toContain('mô phỏng');
  });
});

describe('dich-vu-cntt-email-template', () => {
  it('escapeHtml chong XSS day du cho cac ky tu HTML nguy hiem', () => {
    const raw = `<script>alert("xss")</script> & 'quoted'`;
    expect(escapeHtml(raw)).toBe(
      '&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt; &amp; &#39;quoted&#39;',
    );
  });

  it('taoNoiDungEmailNhacHan escape XSS va dinh dang dung cac trang thai han su dung', () => {
    const xssPayload = `<img src=x onerror="alert('xss')">`;
    const upcoming = taoNoiDungEmailNhacHan({
      tenDichVu: `Chữ ký số ${xssPayload}`,
      doiTuong: `Bác sĩ <script>alert(1)</script>`,
      donVi: 'Khoa Khám bệnh & Cấp cứu',
      thongTinQuanLy: 'Serial "USB-001" <token>',
      ngayHetHan: '2026-12-31',
      soNgayConLai: 7,
      mocNhan: 'Còn 7 ngày',
      nguoiPhuTrach: `Tổ Quản trị <CNTT>`,
      tenDonViGui: 'Phòng CNTT\r\nBcc: evil@ngoai.test',
    });

    expect(upcoming.subject).not.toMatch(/[\r\n]/);
    expect(upcoming.subject).toContain('31/12/2026');
    expect(upcoming.html).not.toContain('<script>');
    expect(upcoming.html).not.toContain('<img src=x');
    expect(upcoming.html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
    expect(upcoming.html).toContain('&lt;img src=x onerror=&quot;alert(&#39;xss&#39;)&quot;&gt;');
    expect(upcoming.html).toContain('Khoa Khám bệnh &amp; Cấp cứu');
    expect(upcoming.html.toLowerCase()).not.toContain('mô phỏng');
    expect(upcoming.text.toLowerCase()).not.toContain('mô phỏng');

    const dueToday = taoNoiDungEmailNhacHan({
      tenDichVu: 'Domain bệnh viện',
      doiTuong: 'Cổng thông tin điện tử',
      donVi: 'Toàn bệnh viện',
      thongTinQuanLy: 'Gói gia hạn tên miền 1 năm',
      ngayHetHan: '2026-12-19',
      soNgayConLai: 0,
      mocNhan: 'Đến hạn hôm nay',
      nguoiPhuTrach: 'Tổ Hạ tầng mạng',
    });
    expect(dueToday.subject).toContain('HẾT HẠN HÔM NAY');
    expect(dueToday.html).toContain('Hết hạn trong hôm nay');

    const overdue = taoNoiDungEmailNhacHan({
      tenDichVu: 'Phần mềm diệt virus',
      doiTuong: 'Cụm máy chủ HIS',
      donVi: 'Phòng CNTT',
      thongTinQuanLy: 'Bản quyền Endpoint Security',
      ngayHetHan: '2026-12-15',
      soNgayConLai: -4,
      mocNhan: 'Quá hạn',
      nguoiPhuTrach: 'Tổ An toàn thông tin',
    });
    expect(overdue.subject).toContain('QUÁ HẠN');
    expect(overdue.html).toContain('Đã quá hạn 4 ngày');
    expect(overdue.text).toContain('Đã quá hạn 4 ngày');
  });

  it('taoNoiDungEmailKiemTra escape XSS va khong chua tu ngu mo phong', () => {
    const email = taoNoiDungEmailKiemTra({
      smtpUser: 'cntt@benhvien.local<script>x</script>',
      thoiGianGui: '19/12/2026 14:00:00 (GMT+7)',
      tenDonViGui: 'Phòng CNTT "Bệnh viện" <A>',
    });

    expect(email.subject).not.toMatch(/[\r\n]/);
    expect(email.html).not.toContain('<script>');
    expect(email.html).toContain('&lt;script&gt;x&lt;/script&gt;');
    expect(email.html).toContain('Phòng CNTT &quot;Bệnh viện&quot; &lt;A&gt;');
    expect(email.html.toLowerCase()).not.toContain('mô phỏng');
    expect(email.text.toLowerCase()).not.toContain('mô phỏng');
  });
});

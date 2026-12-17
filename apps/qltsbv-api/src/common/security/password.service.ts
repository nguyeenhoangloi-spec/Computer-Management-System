import { Injectable } from '@nestjs/common';
import {
  argon2,
  argon2Sync,
  createHash,
  randomBytes,
  timingSafeEqual,
  type Argon2Options,
} from 'node:crypto';
import { promisify } from 'node:util';

const argon2Async = typeof argon2 === 'function' ? promisify(argon2) : null;

async function tinhArgon2Id(options: Argon2Options): Promise<Buffer> {
  if (argon2Async) {
    return argon2Async('argon2id', options);
  }
  return argon2Sync('argon2id', options);
}

@Injectable()
export class PasswordService {
  private readonly memory = 65536;
  private readonly passes = 3;
  private readonly parallelism = 4;
  private readonly tagLength = 32;
  private dummyHashCache: string | null = null;

  async bamMatKhau(matKhau: string): Promise<string> {
    const nonce = randomBytes(16);
    const derived = await tinhArgon2Id({
      message: matKhau,
      nonce,
      parallelism: this.parallelism,
      tagLength: this.tagLength,
      memory: this.memory,
      passes: this.passes,
    });
    return `$argon2id$v=19$m=${this.memory},t=${this.passes},p=${this.parallelism}$${nonce.toString('base64')}$${derived.toString('base64')}`;
  }

  async kiemTraMatKhau(matKhau: string, phcHash: string): Promise<boolean> {
    try {
      if (typeof phcHash !== 'string' || phcHash.length > 512) {
        return false;
      }
      const parts = phcHash.split('$');
      if (parts.length !== 6 || parts[1] !== 'argon2id') {
        return false;
      }
      const paramPairs = Object.fromEntries(
        parts[3]!.split(',').map((kv) => {
          const [k, v] = kv.split('=');
          return [k, Number(v)];
        }),
      );
      const memory = paramPairs['m'];
      const passes = paramPairs['t'];
      const parallelism = paramPairs['p'];

      // Chan tham so PHC hong (NaN) hoac bom bo nho / CPU (DoS)
      if (
        typeof memory !== 'number' ||
        !Number.isInteger(memory) ||
        memory < 1024 ||
        memory > 262144 ||
        typeof passes !== 'number' ||
        !Number.isInteger(passes) ||
        passes < 1 ||
        passes > 10 ||
        typeof parallelism !== 'number' ||
        !Number.isInteger(parallelism) ||
        parallelism < 1 ||
        parallelism > 16
      ) {
        return false;
      }

      const nonce = Buffer.from(parts[4]!, 'base64');
      const expected = Buffer.from(parts[5]!, 'base64');
      if (
        nonce.length < 8 ||
        nonce.length > 64 ||
        expected.length < 16 ||
        expected.length > 64
      ) {
        return false;
      }

      const derived = await tinhArgon2Id({
        message: matKhau,
        nonce,
        parallelism,
        tagLength: expected.length,
        memory,
        passes,
      });

      if (derived.length !== expected.length) return false;
      return timingSafeEqual(derived, expected);
    } catch {
      return false;
    }
  }

  async moPhongKiemTraChongDoThoiGian(matKhau: string): Promise<void> {
    if (!this.dummyHashCache) {
      this.dummyHashCache = await this.bamMatKhau('QLTSBV#DummyTimingShield!2026');
    }
    await this.kiemTraMatKhau(matKhau, this.dummyHashCache);
  }

  bamTokenSha256(token: string): string {
    return createHash('sha256').update(token, 'utf8').digest('hex');
  }

  taoChuoiNgauNhien(bytes = 32): string {
    return randomBytes(bytes).toString('hex');
  }
}

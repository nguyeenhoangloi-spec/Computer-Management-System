import { Injectable } from '@nestjs/common';
import { argon2Sync, createHash, randomBytes, timingSafeEqual } from 'node:crypto';

@Injectable()
export class PasswordService {
  private readonly memory = 65536;
  private readonly passes = 3;
  private readonly parallelism = 4;
  private readonly tagLength = 32;

  async bamMatKhau(matKhau: string): Promise<string> {
    const nonce = randomBytes(16);
    const derived = argon2Sync('argon2id', {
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
      const memory = paramPairs['m'] ?? this.memory;
      const passes = paramPairs['t'] ?? this.passes;
      const parallelism = paramPairs['p'] ?? this.parallelism;
      const nonce = Buffer.from(parts[4]!, 'base64');
      const expected = Buffer.from(parts[5]!, 'base64');

      const derived = argon2Sync('argon2id', {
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

  bamTokenSha256(token: string): string {
    return createHash('sha256').update(token, 'utf8').digest('hex');
  }

  taoChuoiNgauNhien(bytes = 32): string {
    return randomBytes(bytes).toString('hex');
  }
}

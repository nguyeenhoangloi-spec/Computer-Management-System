import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';

const HEX_EVEN_PATTERN = /^(?:[0-9a-fA-F]{2})+$/;

@Injectable()
export class EncryptionService {
  private readonly keyBuffer: Buffer;

  constructor(@Inject(ConfigService) private readonly configService: ConfigService) {
    const rawHex = this.configService.get<string>('APP_ENCRYPTION_KEY') ?? '';
    if (!/^[0-9a-fA-F]{64}$/.test(rawHex)) {
      throw new Error(
        'Cau hinh APP_ENCRYPTION_KEY khong hop le (bat buoc dung 64 ky tu hex AES-256).',
      );
    }
    this.keyBuffer = Buffer.from(rawHex, 'hex');
  }

  maHoa(plainText: string): string {
    const iv = randomBytes(12);
    const cipher = createCipheriv('aes-256-gcm', this.keyBuffer, iv);
    const encrypted = Buffer.concat([cipher.update(plainText, 'utf8'), cipher.final()]);
    const authTag = cipher.getAuthTag();
    return `v1:${iv.toString('hex')}:${authTag.toString('hex')}:${encrypted.toString('hex')}`;
  }

  giaiMa(cipherText: string): string {
    const parts = cipherText.split(':');
    if (parts.length !== 4 || parts[0] !== 'v1') {
      throw new Error('Dinh dang du lieu ma hoa khong hop le');
    }
    const [, ivHex, tagHex, encHex] = parts;
    if (
      !ivHex ||
      ivHex.length !== 24 ||
      !/^[0-9a-fA-F]{24}$/.test(ivHex) ||
      !tagHex ||
      tagHex.length !== 32 ||
      !/^[0-9a-fA-F]{32}$/.test(tagHex) ||
      (encHex !== '' && (!encHex || !HEX_EVEN_PATTERN.test(encHex)))
    ) {
      throw new Error('Du lieu ma hoa AES-GCM bi hong hoac sai do dai');
    }
    const iv = Buffer.from(ivHex, 'hex');
    const authTag = Buffer.from(tagHex, 'hex');
    const encrypted = encHex ? Buffer.from(encHex, 'hex') : Buffer.alloc(0);
    const decipher = createDecipheriv('aes-256-gcm', this.keyBuffer, iv);
    decipher.setAuthTag(authTag);
    const decrypted = Buffer.concat([decipher.update(encrypted), decipher.final()]);
    return decrypted.toString('utf8');
  }
}

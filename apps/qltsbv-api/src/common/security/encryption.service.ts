import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';

@Injectable()
export class EncryptionService {
  private readonly keyBuffer: Buffer;

  constructor(private readonly configService: ConfigService) {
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
    const iv = Buffer.from(parts[1]!, 'hex');
    const authTag = Buffer.from(parts[2]!, 'hex');
    const encrypted = Buffer.from(parts[3]!, 'hex');
    const decipher = createDecipheriv('aes-256-gcm', this.keyBuffer, iv);
    decipher.setAuthTag(authTag);
    const decrypted = Buffer.concat([decipher.update(encrypted), decipher.final()]);
    return decrypted.toString('utf8');
  }
}

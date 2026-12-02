import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';
import type { ZodSchema } from 'zod';

@Injectable()
export class ZodValidationPipe<T> implements PipeTransform<unknown, T> {
  constructor(private readonly schema: ZodSchema<T>) {}

  transform(value: unknown): T {
    const parsed = this.schema.safeParse(value);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      throw new BadRequestException({
        maLoi: 'DU_LIEU_KHONG_HOP_LE',
        thongDiep: firstIssue?.message ?? 'Dữ liệu đầu vào không hợp lệ.',
        chiTiet: {
          loiTruong: parsed.error.issues.map((i) => ({
            duongDan: i.path.join('.'),
            thongDiep: i.message,
          })),
        },
      });
    }
    return parsed.data;
  }
}

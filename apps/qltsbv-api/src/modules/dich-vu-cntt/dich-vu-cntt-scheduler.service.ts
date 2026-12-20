import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { DichVuCnttService } from './dich-vu-cntt.service';

const CHU_KY_QUET_MS = 60_000;

@Injectable()
export class DichVuCnttSchedulerService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(DichVuCnttSchedulerService.name);
  private timer: NodeJS.Timeout | null = null;
  private dangChay = false;

  constructor(private readonly dichVuCnttService: DichVuCnttService) {}

  onModuleInit(): void {
    if (process.env.NODE_ENV === 'test' || process.env.VITEST === 'true') {
      return;
    }

    this.timer = setInterval(() => {
      void this.thucThiChuKy();
    }, CHU_KY_QUET_MS);
    this.timer.unref?.();
    this.logger.log('Bộ lập lịch quét nhắc hạn Dịch vụ CNTT đã khởi động (chu kỳ 60 giây).');
  }

  onModuleDestroy(): void {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  async thucThiChuKy(now?: Date): Promise<void> {
    if (this.dangChay) {
      return;
    }
    this.dangChay = true;
    try {
      const ketQua = await this.dichVuCnttService.chayQuetNhacHanTuDong(now);
      if (ketQua.daChay && (ketQua.soThanhCong > 0 || ketQua.soThatBai > 0)) {
        this.logger.log(
          `Quét nhắc hạn tự động hoàn tất: thành công=${ketQua.soThanhCong}, thất bại=${ketQua.soThatBai}, bỏ qua trùng=${ketQua.soBoQuaTrung}.`,
        );
      }
    } catch (err) {
      this.logger.error(
        `Lỗi khi chạy bộ quét nhắc hạn Dịch vụ CNTT: ${
          err instanceof Error ? err.message : 'Unknown error'
        }`,
      );
    } finally {
      this.dangChay = false;
    }
  }
}

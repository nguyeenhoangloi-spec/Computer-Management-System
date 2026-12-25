import { Module } from '@nestjs/common';
import { EncryptionService } from '../../common/security/encryption.service';
import { DichVuCnttSchedulerService } from './dich-vu-cntt-scheduler.service';
import { DichVuCnttController } from './dich-vu-cntt.controller';
import { DichVuCnttService } from './dich-vu-cntt.service';
import { DichVuHeThongExcelService } from './dich-vu-he-thong-excel.service';
import { SmtpGmailService } from './smtp-gmail.service';

@Module({
  controllers: [DichVuCnttController],
  providers: [
    DichVuCnttService,
    DichVuCnttSchedulerService,
    DichVuHeThongExcelService,
    SmtpGmailService,
    EncryptionService,
  ],
  exports: [DichVuCnttService],
})
export class DichVuCnttModule {}

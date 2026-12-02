import { Module } from '@nestjs/common';
import { MayTinhController } from './may-tinh.controller';
import { MayTinhExcelService } from './may-tinh-excel.service';
import { MayTinhService } from './may-tinh.service';

@Module({
  controllers: [MayTinhController],
  providers: [MayTinhService, MayTinhExcelService],
  exports: [MayTinhService],
})
export class MayTinhModule {}

import { Module } from '@nestjs/common';
import { TaiSanController } from './tai-san.controller';
import { TaiSanService } from './tai-san.service';

@Module({
  controllers: [TaiSanController],
  providers: [TaiSanService],
  exports: [TaiSanService],
})
export class TaiSanModule {}

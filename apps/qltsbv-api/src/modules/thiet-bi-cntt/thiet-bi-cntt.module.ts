import { Module } from '@nestjs/common';
import { ThietBiCnttController } from './thiet-bi-cntt.controller';
import { ThietBiCnttService } from './thiet-bi-cntt.service';

@Module({
  controllers: [ThietBiCnttController],
  providers: [ThietBiCnttService],
  exports: [ThietBiCnttService],
})
export class ThietBiCnttModule {}

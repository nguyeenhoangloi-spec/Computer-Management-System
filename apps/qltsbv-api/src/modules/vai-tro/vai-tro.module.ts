import { Module } from '@nestjs/common';
import { PhanQuyenController, VaiTroController } from './vai-tro.controller';
import { VaiTroService } from './vai-tro.service';

@Module({
  controllers: [VaiTroController, PhanQuyenController],
  providers: [VaiTroService],
  exports: [VaiTroService],
})
export class VaiTroModule {}

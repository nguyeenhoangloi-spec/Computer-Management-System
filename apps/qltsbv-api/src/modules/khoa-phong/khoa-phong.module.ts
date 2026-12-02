import { Module } from '@nestjs/common';
import { KhoaPhongController, ViTriController } from './khoa-phong.controller';
import { KhoaPhongService } from './khoa-phong.service';

@Module({
  controllers: [KhoaPhongController, ViTriController],
  providers: [KhoaPhongService],
  exports: [KhoaPhongService],
})
export class KhoaPhongModule {}

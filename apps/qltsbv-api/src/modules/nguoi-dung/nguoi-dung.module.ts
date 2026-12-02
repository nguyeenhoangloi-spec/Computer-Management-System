import { Module } from '@nestjs/common';
import { PasswordService } from '../../common/security/password.service';
import { NguoiDungController } from './nguoi-dung.controller';
import { NguoiDungService } from './nguoi-dung.service';

@Module({
  controllers: [NguoiDungController],
  providers: [NguoiDungService, PasswordService],
  exports: [NguoiDungService],
})
export class NguoiDungModule {}

import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { EncryptionService } from '../../common/security/encryption.service';
import { PasswordService } from '../../common/security/password.service';
import { XacThucController } from './xac-thuc.controller';
import { XacThucRepository } from './xac-thuc.repository';
import { XacThucService } from './xac-thuc.service';

@Module({
  imports: [JwtModule.register({})],
  controllers: [XacThucController],
  providers: [XacThucService, XacThucRepository, PasswordService, EncryptionService],
  exports: [XacThucService, PasswordService, EncryptionService, JwtModule],
})
export class XacThucModule {}

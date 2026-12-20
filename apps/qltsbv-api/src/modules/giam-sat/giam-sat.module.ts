import { Module } from '@nestjs/common';
import { EncryptionService } from '../../common/security/encryption.service';
import { GiamSatController } from './giam-sat.controller';
import { GiamSatService } from './giam-sat.service';

@Module({
  controllers: [GiamSatController],
  providers: [GiamSatService, EncryptionService],
  exports: [GiamSatService],
})
export class GiamSatModule {}

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { QrController } from './qr.controller';
import { QrService } from './qr.service';
import { QrCode } from '../../entities/qr-code.entity';

@Module({
  imports: [TypeOrmModule.forFeature([QrCode])], // Registrar la entidad con TypeORM
  controllers: [QrController],
  providers: [QrService],
  exports: [QrService], // Exportar el servicio si se usará en otros módulos
})
export class QrModule {}

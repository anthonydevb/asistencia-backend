import { Injectable } from '@nestjs/common';
import { Repository, Not } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { QrCode } from '../../entities/qr-code.entity';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class QrService {
  constructor(
    @InjectRepository(QrCode)
    private readonly qrRepositorio: Repository<QrCode>,
  ) {}

  // Crear un nuevo QR
  // Opcional: desactivar un QR antiguo
  async create(newQrName?: string, deactivateOldId?: number): Promise<QrCode> {
    // Desactivar QR antiguo si se indica
    if (deactivateOldId) {
      await this.qrRepositorio.update(deactivateOldId, { activo: false });
    }

    // Generar token único para el nuevo QR
    const token = uuidv4(); // también puedes usar un nombre fijo opcional
    
    // Calcular fecha de expiración (24 horas desde ahora)
    const fechaExpiracion = new Date();
    fechaExpiracion.setHours(fechaExpiracion.getHours() + 24);
    
    const qr = this.qrRepositorio.create({
      token: newQrName || token,
      activo: true,
      fecha_expiracion: fechaExpiracion,
    });

    return await this.qrRepositorio.save(qr);
  }

  // Listar todos los QR (excluyendo MANUAL_MARK que se usa para marcados manuales)
  async findAll(): Promise<QrCode[]> {
    return this.qrRepositorio.find({
      where: { token: Not('MANUAL_MARK') },
    });
  }

  // Buscar QR activo por token
  async findActiveByToken(token: string): Promise<QrCode | null> {
    return this.qrRepositorio.findOne({
      where: { token, activo: true },
    });
  }

  // Desactivar QR
  async deactivate(qrId: number): Promise<void> {
    await this.qrRepositorio.update(qrId, { activo: false });
  }
}

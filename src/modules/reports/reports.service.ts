import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { AttendanceReport } from '../../entities/attendance-report.entity';
import { Attendance } from '../../entities/attendance.entity';
import { Professor } from '../../entities/professors.entity';

@Injectable()
export class ReportsService {
  constructor(
    @InjectRepository(AttendanceReport)
    private readonly reportRepository: Repository<AttendanceReport>,
    @InjectRepository(Attendance)
    private readonly attendanceRepository: Repository<Attendance>,
    @InjectRepository(Professor)
    private readonly professorRepository: Repository<Professor>,
  ) {}

  // Guardar un reporte de asistencia (llamado cuando se crea/actualiza una asistencia)
  async saveReport(attendance: Attendance): Promise<AttendanceReport | null> {
    try {
      // Verificar que la asistencia tenga profesor
      if (!attendance.professor || !attendance.professor.id) {
        console.error('Error: La asistencia no tiene profesor asociado');
        return null;
      }

      // Determinar la fecha del reporte
      let reportDate: Date;
      if (attendance.entryTime) {
        reportDate = new Date(attendance.entryTime);
      } else if (attendance.exitTime) {
        reportDate = new Date(attendance.exitTime);
      } else if (attendance.createdAt) {
        reportDate = new Date(attendance.createdAt);
      } else {
        reportDate = new Date(); // Fallback a hoy
      }

      // Normalizar la fecha a medianoche para el día
      reportDate.setHours(0, 0, 0, 0);

      // Si es una ausencia justificada (tiene justification pero no entryTime real o es a las 00:00),
      // usar la fecha del createdAt si está más cerca de la fecha esperada
      if (attendance.justification && attendance.justification.trim().length > 0) {
        // Si entryTime es a las 00:00 y es manual, probablemente es una ausencia justificada
        // Usar la fecha del createdAt que debería ser más precisa
        if (attendance.entryTime && attendance.isManual) {
          const entryDate = new Date(attendance.entryTime);
          if (entryDate.getHours() === 0 && entryDate.getMinutes() === 0 && attendance.createdAt) {
            const createdDate = new Date(attendance.createdAt);
            // Si createdAt está en el mismo día o muy cerca, usarlo
            if (Math.abs(createdDate.getTime() - entryDate.getTime()) < 24 * 60 * 60 * 1000) {
              reportDate = new Date(createdDate);
              reportDate.setHours(0, 0, 0, 0);
            }
          }
        }
      }

      const year = reportDate.getFullYear();
      const month = reportDate.getMonth() + 1; // Mes 1-12

      // Buscar reporte existente por profesor y fecha (no solo por attendanceId, porque puede haber múltiples actualizaciones)
      const existingReport = await this.reportRepository.findOne({
        where: {
          professor: { id: attendance.professor.id },
          fecha: reportDate,
        },
        relations: ['professor'],
      });

      if (existingReport) {
        // Actualizar reporte existente con los datos más recientes
        existingReport.entryTime = attendance.entryTime;
        existingReport.exitTime = attendance.exitTime;
        existingReport.activity = attendance.activity;
        existingReport.isManual = attendance.isManual;
        existingReport.markedBy = attendance.markedBy;
        existingReport.justification = attendance.justification;
        existingReport.isLate = attendance.isLate || false;
        existingReport.attendanceId = attendance.id; // Actualizar referencia al ID más reciente
        existingReport.year = year;
        existingReport.month = month;
        return await this.reportRepository.save(existingReport);
      }

      // Crear nuevo reporte
      const report = this.reportRepository.create({
        professor: attendance.professor,
        fecha: reportDate,
        year,
        month,
        entryTime: attendance.entryTime,
        exitTime: attendance.exitTime,
        activity: attendance.activity,
        isManual: attendance.isManual,
        markedBy: attendance.markedBy,
        justification: attendance.justification,
        isLate: attendance.isLate || false,
        attendanceId: attendance.id,
      });

      return await this.reportRepository.save(report);
    } catch (error) {
      console.error('Error al guardar reporte de asistencia:', error);
      // No lanzar error para no interrumpir el flujo principal
      return null;
    }
  }

  // Obtener reportes por año y mes
  async getByYearMonth(year: number, month: number, professorId?: number): Promise<AttendanceReport[]> {
    const where: any = { year, month };
    
    if (professorId) {
      where.professor = { id: professorId };
    }

    return await this.reportRepository.find({
      where,
      relations: ['professor'],
      order: { fecha: 'ASC', professor: { name: 'ASC' } },
    });
  }

  // Obtener reportes por año
  async getByYear(year: number, professorId?: number): Promise<AttendanceReport[]> {
    const where: any = { year };
    
    if (professorId) {
      where.professor = { id: professorId };
    }

    return await this.reportRepository.find({
      where,
      relations: ['professor'],
      order: { month: 'ASC', fecha: 'ASC', professor: { name: 'ASC' } },
    });
  }

  // Obtener reportes por rango de fechas
  async getByDateRange(startDate: Date, endDate: Date, professorId?: number): Promise<AttendanceReport[]> {
    // Normalizar fechas a medianoche para comparación correcta
    const start = new Date(startDate);
    start.setHours(0, 0, 0, 0);
    
    const end = new Date(endDate);
    end.setHours(23, 59, 59, 999);
    
    console.log('🔍 Buscando reportes entre:', start, 'y', end);
    
    // Primero intentar obtener de la tabla de reportes
    const qb = this.reportRepository
      .createQueryBuilder('report')
      .leftJoinAndSelect('report.professor', 'professor')
      .where('report.fecha >= :startDate', { startDate: start })
      .andWhere('report.fecha <= :endDate', { endDate: end });
    
    if (professorId) {
      qb.andWhere('professor.id = :professorId', { professorId });
    }
    
    qb.orderBy('report.fecha', 'ASC')
      .addOrderBy('professor.name', 'ASC');

    const reports = await qb.getMany();
    console.log('📊 Reportes encontrados en tabla reports:', reports.length);
    
    // Si no hay reportes, obtener directamente de asistencias y crear reportes sobre la marcha
    if (reports.length === 0) {
      console.log('⚠️ No hay reportes sincronizados, obteniendo de asistencias directamente...');
      return await this.getReportsFromAttendances(start, end, professorId);
    }
    
    return reports;
  }

  // Obtener reportes directamente de la tabla de asistencias si no están sincronizados
  private async getReportsFromAttendances(startDate: Date, endDate: Date, professorId?: number): Promise<AttendanceReport[]> {
    const qb = this.attendanceRepository
      .createQueryBuilder('attendance')
      .leftJoinAndSelect('attendance.professor', 'professor')
      .where(
        '(DATE(attendance.entryTime) >= DATE(:startDate) AND DATE(attendance.entryTime) <= DATE(:endDate)) OR ' +
        '(DATE(attendance.exitTime) >= DATE(:startDate) AND DATE(attendance.exitTime) <= DATE(:endDate)) OR ' +
        '(attendance.entryTime IS NULL AND attendance.exitTime IS NULL AND DATE(attendance.createdAt) >= DATE(:startDate) AND DATE(attendance.createdAt) <= DATE(:endDate))',
        { startDate, endDate }
      );
    
    if (professorId) {
      qb.andWhere('professor.id = :professorId', { professorId });
    }
    
    qb.orderBy('attendance.entryTime', 'ASC')
      .addOrderBy('professor.name', 'ASC');

    const attendances = await qb.getMany();
    console.log('📊 Asistencias encontradas:', attendances.length);
    
    // Convertir asistencias a formato de reportes
    const reportsMap = new Map<string, AttendanceReport>();
    
    for (const attendance of attendances) {
      if (!attendance.professor) continue;
      
      // Determinar la fecha del reporte
      let reportDate: Date;
      if (attendance.entryTime) {
        reportDate = new Date(attendance.entryTime);
      } else if (attendance.exitTime) {
        reportDate = new Date(attendance.exitTime);
      } else if (attendance.createdAt) {
        reportDate = new Date(attendance.createdAt);
      } else {
        continue; // Saltar si no tiene fecha
      }
      
      reportDate.setHours(0, 0, 0, 0);
      const dateKey = `${attendance.professor.id}-${reportDate.toISOString().split('T')[0]}`;
      
      // Si ya existe un reporte para este profesor y fecha, actualizarlo
      if (reportsMap.has(dateKey)) {
        const existing = reportsMap.get(dateKey)!;
        // Actualizar con los datos más recientes
        if (attendance.entryTime) existing.entryTime = attendance.entryTime;
        if (attendance.exitTime) existing.exitTime = attendance.exitTime;
        if (attendance.activity) existing.activity = attendance.activity;
        if (attendance.justification) existing.justification = attendance.justification;
        existing.isManual = attendance.isManual;
        existing.markedBy = attendance.markedBy;
        existing.isLate = attendance.isLate || false;
      } else {
        // Crear nuevo reporte temporal
        const report = this.reportRepository.create({
          professor: attendance.professor,
          fecha: reportDate,
          year: reportDate.getFullYear(),
          month: reportDate.getMonth() + 1,
          entryTime: attendance.entryTime,
          exitTime: attendance.exitTime,
          activity: attendance.activity,
          isManual: attendance.isManual,
          markedBy: attendance.markedBy,
          justification: attendance.justification,
          isLate: attendance.isLate || false,
          attendanceId: attendance.id,
        });
        reportsMap.set(dateKey, report);
      }
    }
    
    const reports = Array.from(reportsMap.values());
    console.log('📊 Reportes generados desde asistencias:', reports.length);
    
    // Intentar guardar los reportes en la base de datos (para futuras consultas)
    try {
      for (const report of reports) {
        // Buscar si ya existe un reporte para este profesor y fecha
        const existing = await this.reportRepository.findOne({
          where: {
            professor: { id: report.professor.id },
            fecha: report.fecha,
          },
        });
        
        if (!existing) {
          // Solo guardar si no existe
          await this.reportRepository.save(report);
        }
      }
      console.log('✅ Reportes guardados en la base de datos');
    } catch (error) {
      console.error('⚠️ Error al guardar reportes generados (continuando de todas formas):', error);
    }
    
    return reports;
  }

  // Obtener reportes de un profesor específico
  async getByProfessor(professorId: number, year?: number, month?: number): Promise<AttendanceReport[]> {
    const where: any = {
      professor: { id: professorId },
    };

    if (year) {
      where.year = year;
    }

    if (month) {
      where.month = month;
    }

    return await this.reportRepository.find({
      where,
      relations: ['professor'],
      order: { fecha: 'DESC' },
    });
  }

  // Obtener estadísticas por año y mes
  async getStatsByYearMonth(year: number, month: number): Promise<any> {
    const reports = await this.getByYearMonth(year, month);
    
    const totalReports = reports.length;
    const withEntry = reports.filter(r => r.entryTime !== null).length;
    const withExit = reports.filter(r => r.exitTime !== null).length;
    const justified = reports.filter(r => r.justification && r.justification.trim().length > 0).length;
    const absences = reports.filter(r => !r.entryTime && !r.exitTime && (!r.justification || r.justification.trim().length === 0)).length;
    const manual = reports.filter(r => r.isManual).length;
    const tardanzas = reports.filter(r => r.isLate === true).length;

    return {
      year,
      month,
      totalReports,
      withEntry,
      withExit,
      justified,
      absences,
      manual,
      tardanzas,
      reports,
    };
  }

  // Sincronizar todas las asistencias existentes a reportes (útil para migración)
  async syncAllAttendances(): Promise<{ synced: number; errors: number; skipped: number }> {
    const allAttendances = await this.attendanceRepository.find({
      relations: ['professor'],
      order: { createdAt: 'ASC' }, // Ordenar por fecha de creación para procesar en orden
    });

    let synced = 0;
    let errors = 0;
    let skipped = 0;

    console.log(`Iniciando sincronización de ${allAttendances.length} asistencias a reportes...`);

    for (const attendance of allAttendances) {
      try {
        if (!attendance.professor) {
          console.warn(`Asistencia ${attendance.id} no tiene profesor asociado, omitiendo...`);
          skipped++;
          continue;
        }

        const report = await this.saveReport(attendance);
        if (report) {
          synced++;
          if (synced % 100 === 0) {
            console.log(`Procesadas ${synced} asistencias...`);
          }
        } else {
          skipped++;
        }
      } catch (error) {
        console.error(`Error al sincronizar asistencia ${attendance.id}:`, error);
        errors++;
      }
    }

    console.log(`Sincronización completada: ${synced} sincronizadas, ${errors} errores, ${skipped} omitidas`);
    return { synced, errors, skipped };
  }

  // Obtener estado de sincronización
  async getSyncStatus(): Promise<{ totalAttendances: number; totalReports: number; pending: number; percentage: string }> {
    const totalAttendances = await this.attendanceRepository.count();
    const totalReports = await this.reportRepository.count();
    const pending = totalAttendances - totalReports;
    const percentage = totalAttendances > 0 ? ((totalReports / totalAttendances) * 100).toFixed(2) : '0.00';
    
    return {
      totalAttendances,
      totalReports,
      pending,
      percentage,
    };
  }
}


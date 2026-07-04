import { Controller, Get, Post, Param, Query, Body } from '@nestjs/common';
import { ReportsService } from './reports.service';

@Controller('reports')
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  // Obtener reportes por año y mes
  @Get('year/:year/month/:month')
  async getByYearMonth(
    @Param('year') year: number,
    @Param('month') month: number,
    @Query('professorId') professorId?: number,
  ) {
    return this.reportsService.getByYearMonth(+year, +month, professorId ? +professorId : undefined);
  }

  // Obtener reportes por año
  @Get('year/:year')
  async getByYear(
    @Param('year') year: number,
    @Query('professorId') professorId?: number,
  ) {
    return this.reportsService.getByYear(+year, professorId ? +professorId : undefined);
  }

  // Obtener reportes por rango de fechas
  @Post('date-range')
  async getByDateRange(
    @Body('startDate') startDate: string,
    @Body('endDate') endDate: string,
    @Body('professorId') professorId?: number,
  ) {
    console.log('📅 getByDateRange - startDate:', startDate, 'endDate:', endDate);
    const start = new Date(startDate);
    const end = new Date(endDate);
    console.log('📅 Fechas parseadas - start:', start, 'end:', end);
    const result = await this.reportsService.getByDateRange(
      start,
      end,
      professorId ? +professorId : undefined,
    );
    console.log('📊 Reportes encontrados:', result.length);
    return result;
  }

  // Obtener reportes de un profesor específico
  @Get('professor/:professorId')
  async getByProfessor(
    @Param('professorId') professorId: number,
    @Query('year') year?: number,
    @Query('month') month?: number,
  ) {
    return this.reportsService.getByProfessor(+professorId, year ? +year : undefined, month ? +month : undefined);
  }

  // Obtener estadísticas por año y mes
  @Get('stats/year/:year/month/:month')
  async getStatsByYearMonth(
    @Param('year') year: number,
    @Param('month') month: number,
  ) {
    return this.reportsService.getStatsByYearMonth(+year, +month);
  }

  // Sincronizar todas las asistencias existentes a reportes
  @Post('sync-all')
  async syncAllAttendances() {
    return this.reportsService.syncAllAttendances();
  }

  // Verificar estado de sincronización (cuántas asistencias hay vs cuántos reportes)
  @Get('sync-status')
  async getSyncStatus() {
    return this.reportsService.getSyncStatus();
  }
}


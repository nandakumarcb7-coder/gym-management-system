import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ReportsService } from './reports.service';
import { AuthGuard } from '../auth/auth.guard';

@UseGuards(AuthGuard)
@Controller('reports')
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get('member-joins')
  getMemberJoins(
    @Query('filter') filter: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    return this.reportsService.getMemberJoins(filter, startDate, endDate);
  }

  @Get('fees')
  getFeesReport(
    @Query('filter') filter: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    return this.reportsService.getFeesReport(filter, startDate, endDate);
  }

  @Get('overdue')
  getOverdueReport() {
    return this.reportsService.getOverdueReport();
  }

  @Get('growth-analytics')
  getGrowthAnalytics() {
    return this.reportsService.getGrowthAnalytics();
  }
}

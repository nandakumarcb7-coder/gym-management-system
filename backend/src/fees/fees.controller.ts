import { Controller, Get, Post, Body, Put, Param, Delete, UseGuards } from '@nestjs/common';
import { FeesService } from './fees.service';
import { Payment } from './entities/payment.entity';
import { AuthGuard } from '../auth/auth.guard';

@UseGuards(AuthGuard)
@Controller('fees')
export class FeesController {
  constructor(private readonly feesService: FeesService) {}

  @Get()
  findAll() {
    return this.feesService.findAll();
  }

  @Get('dues')
  getDues() {
    return this.feesService.getDueMembers();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.feesService.findOne(+id);
  }

  @Post()
  create(@Body() createPaymentDto: Partial<Payment>) {
    return this.feesService.create(createPaymentDto);
  }

  @Post('mark-paid')
  markPaid(@Body() data: { memberId: number, amount: number, method: string }) {
    return this.feesService.markAsPaid(data.memberId, data.amount, data.method);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() updatePaymentDto: Partial<Payment>) {
    return this.feesService.update(+id, updatePaymentDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.feesService.remove(+id);
  }
}

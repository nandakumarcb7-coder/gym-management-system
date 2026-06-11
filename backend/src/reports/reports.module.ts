import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ReportsController } from './reports.controller';
import { ReportsService } from './reports.service';
import { Member } from '../members/entities/member.entity';
import { Payment } from '../fees/entities/payment.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Member, Payment])
  ],
  controllers: [ReportsController],
  providers: [ReportsService],
  exports: [ReportsService]
})
export class ReportsModule {}

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DashboardService } from './dashboard.service';
import { DashboardController } from './dashboard.controller';
import { Member } from '../members/entities/member.entity';
import { Trainer } from '../trainers/entities/trainer.entity';
import { Payment } from '../fees/entities/payment.entity';
import { Product } from '../products/entities/product.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Member, Trainer, Payment, Product])],
  providers: [DashboardService],
  controllers: [DashboardController]
})
export class DashboardModule {}

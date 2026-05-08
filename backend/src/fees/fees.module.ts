import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FeesService } from './fees.service';
import { FeesController } from './fees.controller';
import { Payment } from './entities/payment.entity';
import { Member } from '../members/entities/member.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Payment, Member])],
  providers: [FeesService],
  controllers: [FeesController],
  exports: [FeesService]
})
export class FeesModule {}

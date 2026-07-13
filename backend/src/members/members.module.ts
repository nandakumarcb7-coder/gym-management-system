import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MembersService } from './members.service';
import { MembersController } from './members.controller';
import { Member } from './entities/member.entity';
import { Payment } from '../fees/entities/payment.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Member, Payment])],
  providers: [MembersService],
  controllers: [MembersController],
  exports: [MembersService]
})
export class MembersModule {}

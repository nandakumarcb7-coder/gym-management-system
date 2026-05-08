import { Injectable, NotFoundException, InternalServerErrorException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Payment } from './entities/payment.entity';
import { Member } from '../members/entities/member.entity';

@Injectable()
export class FeesService {
  private readonly DEFAULT_GYM_ID = 1;

  constructor(
    @InjectRepository(Payment)
    private readonly paymentRepo: Repository<Payment>,
    @InjectRepository(Member)
    private readonly memberRepo: Repository<Member>,
  ) {}

  async findAll() {
    try {
      const payments = await this.paymentRepo.find({ 
        where: { gymId: this.DEFAULT_GYM_ID },
        relations: ['member'],
        order: { date: 'DESC' }
      });
      return { success: true, data: payments };
    } catch (error) {
      throw new InternalServerErrorException({ success: false, message: 'Failed to fetch payments' });
    }
  }

  async findOne(id: number) {
    try {
      const payment = await this.paymentRepo.findOne({ 
        where: { id, gymId: this.DEFAULT_GYM_ID },
        relations: ['member']
      });
      if (!payment) throw new NotFoundException({ success: false, message: 'Payment not found' });
      return { success: true, data: payment };
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException({ success: false, message: 'Failed to fetch payment' });
    }
  }

  async create(createPaymentDto: Partial<Payment>) {
    try {
      const payment = this.paymentRepo.create({
        ...createPaymentDto,
        gymId: this.DEFAULT_GYM_ID,
      });
      const savedPayment = await this.paymentRepo.save(payment);
      return { success: true, data: savedPayment, message: 'Payment recorded successfully' };
    } catch (error) {
      throw new InternalServerErrorException({ success: false, message: 'Failed to record payment' });
    }
  }

  async update(id: number, updatePaymentDto: Partial<Payment>) {
    try {
      const payment = await this.paymentRepo.findOne({ where: { id, gymId: this.DEFAULT_GYM_ID } });
      if (!payment) throw new NotFoundException({ success: false, message: 'Payment not found' });

      await this.paymentRepo.update(id, updatePaymentDto);
      const updatedPayment = await this.paymentRepo.findOne({ where: { id } });
      return { success: true, data: updatedPayment, message: 'Payment updated successfully' };
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException({ success: false, message: 'Failed to update payment' });
    }
  }

  async remove(id: number) {
    try {
      const result = await this.paymentRepo.delete({ id, gymId: this.DEFAULT_GYM_ID });
      if (result.affected === 0) throw new NotFoundException({ success: false, message: 'Payment not found' });
      return { success: true, message: 'Payment deleted successfully' };
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException({ success: false, message: 'Failed to delete payment' });
    }
  }

  async markAsPaid(memberId: number, amount: number, method: string) {
    try {
      const member = await this.memberRepo.findOne({ where: { id: memberId, gymId: this.DEFAULT_GYM_ID } });
      if (!member) throw new NotFoundException({ success: false, message: 'Member not found' });

      const date = new Date().toISOString().split('T')[0];
      // Calculate next due date (28 days cycle)
      const nextDue = new Date();
      nextDue.setDate(nextDue.getDate() + 28);
      const nextDueDate = nextDue.toISOString().split('T')[0];

      const payment = this.paymentRepo.create({
        memberId,
        amount,
        method,
        date,
        nextDueDate,
        status: 'Paid',
        gymId: this.DEFAULT_GYM_ID
      });

      await this.paymentRepo.save(payment);

      // Update member last payment and next due date
      member.lastPaymentDate = date;
      member.nextDueDate = nextDueDate;
      if (member.status !== 'Active') {
        member.status = 'Active';
      }
      await this.memberRepo.save(member);

      return { success: true, data: payment, message: 'Payment marked as paid' };
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException({ success: false, message: 'Failed to mark payment as paid' });
    }
  }
}

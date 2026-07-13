import { Injectable, NotFoundException, InternalServerErrorException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { Payment } from './entities/payment.entity';
import { Member } from '../members/entities/member.entity';
import { PLAN_CONFIG } from '../utils/plan-config';
import { calculateMemberFinancials, formatDate } from '../utils/payment-calculator';

function formatDateStr(d: any): string {
  if (!d) return '';
  const date = new Date(d);
  if (isNaN(date.getTime())) return '';
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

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
        order: { date: 'DESC', id: 'DESC' }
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
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const member = await this.memberRepo.findOne({ where: { id: memberId, gymId: this.DEFAULT_GYM_ID } });
      if (!member) throw new NotFoundException({ success: false, message: 'Member not found' });

      // Fetch all payments for this member
      const existingPayments = await this.paymentRepo.find({
        where: { memberId: member.id, status: In(['Paid', 'Partially Paid']) }
      });

      const financials = calculateMemberFinancials(member, existingPayments, today);
      const remainingDue = financials.remainingDue;
      const cyclePrice = financials.planAmount;
      const cycleStartStr = financials.cycleStart;
      const effectiveDueDate = financials.dueDate;

      const isFirstPayment = existingPayments.length === 0;
      const date = isFirstPayment ? member.joinDate : formatDate(today);

      // Check if there is an existing partial payment for the current cycle
      const partialPayment = existingPayments.find(p => 
        p.date >= cycleStartStr && 
        p.date <= effectiveDueDate &&
        Number(p.amount) < Number(p.expectedAmount)
      );

      let payment;
      if (partialPayment) {
        // Update the existing partial payment record
        const newTotalAmount = Number(partialPayment.amount) + amount;
        partialPayment.amount = newTotalAmount;
        partialPayment.method = method;
        partialPayment.date = date;
        partialPayment.status = newTotalAmount < cyclePrice ? 'Partially Paid' : 'Paid';
        payment = await this.paymentRepo.save(partialPayment);
      } else {
        // Create a new payment record
        payment = this.paymentRepo.create({
          memberId,
          amount,
          method,
          date,
          nextDueDate: effectiveDueDate,
          status: amount < remainingDue ? 'Partially Paid' : 'Paid',
          expectedAmount: cyclePrice,
          gymId: this.DEFAULT_GYM_ID
        });
        await this.paymentRepo.save(payment);
      }

      // Update member last payment date
      member.lastPaymentDate = date;

      // If this payment covers or exceeds the remaining due for this cycle, we advance the due date
      if (amount >= remainingDue) {
        const planKey = member.plan || 'Monthly';
        const config = PLAN_CONFIG[planKey] || PLAN_CONFIG['Monthly'];
        const nextDueNew = new Date(effectiveDueDate);
        nextDueNew.setDate(nextDueNew.getDate() + config.durationDays);
        member.nextDueDate = formatDate(nextDueNew);
        member.expiryDate = member.nextDueDate;
      }

      if (member.status === 'Inactive' && amount >= remainingDue) {
        member.status = 'Active';
        member.joinDate = date;
      }
      
      await this.memberRepo.save(member);

      return { success: true, data: payment, message: 'Payment marked as paid' };
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException({ success: false, message: 'Failed to mark payment as paid' });
    }
  }

  async getDueMembers() {
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const members = await this.memberRepo.find({
        where: {
          gymId: this.DEFAULT_GYM_ID,
          status: In(['Active', 'Inactive']),
        },
        relations: ['payments']
      });

      const dueMembers: any[] = [];

      for (const member of members) {
        const existingPayments = (member.payments || []).filter(
          p => p.status === 'Paid' || p.status === 'Partially Paid'
        );

        const financials = calculateMemberFinancials(member, existingPayments, today);

        const todayStr = formatDate(today);
        if (financials.status !== 'Paid' && todayStr >= financials.dueDate) {
          dueMembers.push({
            id: member.id,
            name: member.name,
            phone: member.phone,
            plan: member.plan,
            totalFee: financials.planAmount,
            paidAmount: financials.totalPaid,
            remainingDue: financials.remainingDue,
            nextDueDate: financials.dueDate,
            delayDays: financials.daysOverdue,
            status: financials.status === 'Partially Paid' ? 'Partially Paid' : 'Unpaid',
            isRegistrationPending: financials.isRegistrationPending || false
          });
        }
      }

      // Sort by delayDays descending
      dueMembers.sort((a, b) => b.delayDays - a.delayDays);

      return { success: true, data: dueMembers };
    } catch (error) {
      console.error('Failed to calculate dues:', error);
      throw new InternalServerErrorException({ success: false, message: 'Failed to fetch due members' });
    }
  }
}

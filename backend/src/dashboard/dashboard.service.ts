import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, In } from 'typeorm';
import { Member } from '../members/entities/member.entity';
import { Trainer } from '../trainers/entities/trainer.entity';
import { Payment } from '../fees/entities/payment.entity';
import { Product } from '../products/entities/product.entity';
import { calculateMemberFinancials, formatDate } from '../utils/payment-calculator';

@Injectable()
export class DashboardService {
  private readonly DEFAULT_GYM_ID = 1;

  constructor(
    @InjectRepository(Member) private readonly memberRepo: Repository<Member>,
    @InjectRepository(Trainer) private readonly trainerRepo: Repository<Trainer>,
    @InjectRepository(Payment) private readonly paymentRepo: Repository<Payment>,
    @InjectRepository(Product) private readonly productRepo: Repository<Product>,
  ) {}

  async getSummaryStats() {
    try {
      const activeMembers = await this.memberRepo.count({ where: { gymId: this.DEFAULT_GYM_ID, status: 'Active' } });
      const totalTrainers = await this.trainerRepo.count({ where: { gymId: this.DEFAULT_GYM_ID } });

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      // Calculate pending dues using the shared calculator
      const allActiveMembers = await this.memberRepo.find({
        where: { gymId: this.DEFAULT_GYM_ID, status: In(['Active', 'Inactive']) },
        relations: ['payments']
      });

      let pendingDuesCount = 0;
      let pendingDuesAmount = 0;
      const feeDueMembers: any[] = [];

      for (const member of allActiveMembers) {
        const memberPayments = (member.payments || []).filter(
          p => p.status === 'Paid' || p.status === 'Partially Paid'
        );

        const financials = calculateMemberFinancials(member, memberPayments, today);

        const todayStr = formatDate(today);
        if (financials.status !== 'Paid' && todayStr >= financials.dueDate) {
          pendingDuesCount++;
          pendingDuesAmount += financials.remainingDue;

          feeDueMembers.push({
            id: member.id,
            name: member.name,
            phone: member.phone,
            plan: member.plan,
            totalFee: financials.planAmount,
            paidAmount: financials.totalPaid,
            remainingDue: financials.remainingDue,
            nextDueDate: financials.dueDate,
            daysLate: financials.daysOverdue,
            status: financials.status,
            isRegistrationPending: financials.isRegistrationPending || false
          });
        }
      }

      // Sort due members by days late descending
      feeDueMembers.sort((a, b) => b.daysLate - a.daysLate);

      const now = new Date();
      const currentMonthStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

      const year = now.getFullYear();
      const month = now.getMonth();
      const startOfMonthStr = `${year}-${String(month + 1).padStart(2, '0')}-01`;
      const lastDay = new Date(year, month + 1, 0).getDate();
      const endOfMonthStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;

      // Get new members registered in the current month
      const newMembers = await this.memberRepo.find({
        where: {
          gymId: this.DEFAULT_GYM_ID,
          joinDate: Between(startOfMonthStr, endOfMonthStr)
        }
      });
      const newMembersThisMonth = newMembers.length;
      const registrationFeesCollectedThisMonth = newMembers.reduce((sum, m) => sum + (m.registrationFee ? Number(m.registrationFee) : 0), 0);

      const payments = await this.paymentRepo.find({ 
        where: { gymId: this.DEFAULT_GYM_ID }, 
        relations: ['member'],
        order: { date: 'DESC', id: 'DESC' }
      });
      
      // Monthly fee collections + monthly registration fee collections
      const feeCollectedThisMonth = payments
        .filter(p => p.date && p.date.startsWith(currentMonthStr))
        .reduce((sum, p) => sum + Number(p.amount), 0);

      const products = await this.productRepo.find({ where: { gymId: this.DEFAULT_GYM_ID } });
      const supplementStockValue = products.reduce((sum, p) => sum + (p.stock * Number(p.price)), 0);

      const recentFees = payments.slice(0, 5).map(f => ({
        id: f.id,
        memberName: f.member ? f.member.name : 'Unknown',
        plan: f.member ? f.member.plan : 'N/A',
        paymentMethod: f.method,
        amount: f.amount,
        date: f.date,
        type: f.type
      }));

      return {
        success: true,
        data: {
          activeMembers,
          totalTrainers,
          feeCollectedThisMonth,
          pendingDues: { count: pendingDuesCount, amount: pendingDuesAmount },
          supplementStockValue,
          newMembersThisMonth,
          registrationFeesCollectedThisMonth,
          recentFees,
          feeDueMembers
        }
      };
    } catch (error) {
      console.error('Dashboard Error:', error);
      throw new InternalServerErrorException({ success: false, message: 'Failed to fetch dashboard stats' });
    }
  }

  async getNotifications() {
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const threeDaysLater = new Date(today);
      threeDaysLater.setDate(today.getDate() + 3);
      
      const members = await this.memberRepo.find({
        where: { gymId: this.DEFAULT_GYM_ID, status: 'Active' },
        relations: ['payments']
      });

      const notifications: any[] = [];

      for (const m of members) {
        const memberPayments = (m.payments || []).filter(
          p => p.status === 'Paid' || p.status === 'Partially Paid'
        );

        const financials = calculateMemberFinancials(m, memberPayments, today);
        const dueDate = new Date(financials.dueDate);

        // REMINDER only if dueDate is in the FUTURE (today < dueDate <= today + 3)
        if (dueDate > today && dueDate <= threeDaysLater) {
          const diffTime = dueDate.getTime() - today.getTime();
          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
          
          let message = `${m.name} fee due in ${diffDays} days`;
          if (diffDays === 1) message = `${m.name} fee due tomorrow`;
          
          notifications.push({
            id: m.id,
            memberId: m.id,
            memberName: m.name,
            message,
            daysRemaining: diffDays,
            dueDate: financials.dueDate,
            status: financials.status,
            remainingDue: financials.remainingDue,
          });
        }
      }

      return { success: true, data: notifications };
    } catch (error) {
      throw new InternalServerErrorException({ success: false, message: 'Failed to fetch notifications' });
    }
  }
}

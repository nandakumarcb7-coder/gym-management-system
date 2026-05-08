import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Member } from '../members/entities/member.entity';
import { Trainer } from '../trainers/entities/trainer.entity';
import { Payment } from '../fees/entities/payment.entity';
import { Product } from '../products/entities/product.entity';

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
      const todayStr = today.toISOString().split('T')[0];

      // Count pending dues (members whose nextDueDate has passed)
      const dueMembers = await this.memberRepo.find({
        where: { gymId: this.DEFAULT_GYM_ID, status: 'Active' }
      });
      
      const pendingDuesList = dueMembers.filter(m => {
        // Use nextDueDate, or fallback to expiryDate or calculate from joinDate
        let effectiveDueDate = m.nextDueDate;
        
        if (!effectiveDueDate) {
          if (m.expiryDate) {
            effectiveDueDate = m.expiryDate;
          } else if (m.joinDate) {
            const d = new Date(m.joinDate);
            d.setDate(d.getDate() + 28);
            effectiveDueDate = d.toISOString().split('T')[0];
          }
        }
        
        // DUE if effectiveDueDate is today or in the past
        return effectiveDueDate && effectiveDueDate <= todayStr;
      });
      const pendingDuesCount = pendingDuesList.length;

      const currentMonthStr = new Date().toISOString().slice(0, 7);
      const payments = await this.paymentRepo.find({ 
        where: { gymId: this.DEFAULT_GYM_ID }, 
        relations: ['member'],
        order: { date: 'DESC' }
      });
      
      const feeCollectedThisMonth = payments
        .filter(p => p.date && p.date.startsWith(currentMonthStr))
        .reduce((sum, p) => sum + Number(p.amount), 0);

      const products = await this.productRepo.find({ where: { gymId: this.DEFAULT_GYM_ID } });
      const supplementStockValue = products.reduce((sum, p) => sum + (p.stock * Number(p.price)), 0);

      const newMembersThisMonth = await this.memberRepo.count({
        where: { gymId: this.DEFAULT_GYM_ID }
      });

      const recentFees = payments.slice(0, 5).map(f => ({
        id: f.id,
        memberName: f.member ? f.member.name : 'Unknown',
        plan: f.member ? f.member.plan : 'N/A',
        paymentMethod: f.method,
        amount: f.amount,
        date: f.date
      }));

      // Fee Due Members (Today >= nextDueDate)
      const feeDueMembers = pendingDuesList.map(m => {
        let effectiveDueDate = m.nextDueDate;
        if (!effectiveDueDate) {
          if (m.expiryDate) effectiveDueDate = m.expiryDate;
          else if (m.joinDate) {
            const d = new Date(m.joinDate);
            d.setDate(d.getDate() + 28);
            effectiveDueDate = d.toISOString().split('T')[0];
          }
        }
        const dueDate = new Date(effectiveDueDate);
        const diffTime = Math.abs(today.getTime() - dueDate.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return {
          id: m.id,
          name: m.name,
          phone: m.phone,
          plan: m.plan,
          nextDueDate: effectiveDueDate,
          daysLate: effectiveDueDate === todayStr ? 0 : diffDays
        };
      });

      return {
        success: true,
        data: {
          activeMembers,
          totalTrainers,
          feeCollectedThisMonth,
          pendingDues: { count: pendingDuesCount, amount: pendingDuesCount * 500 }, // Mock amount per member
          supplementStockValue,
          newMembersThisMonth,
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
        where: { gymId: this.DEFAULT_GYM_ID, status: 'Active' }
      });

      const notifications = members
        .filter(m => {
          let effectiveDueDate = m.nextDueDate || m.expiryDate;
          if (!effectiveDueDate && m.joinDate) {
            const d = new Date(m.joinDate);
            d.setDate(d.getDate() + 28);
            effectiveDueDate = d.toISOString().split('T')[0];
          }
          if (!effectiveDueDate) return false;
          const dueDate = new Date(effectiveDueDate);
          // REMINDER only if dueDate is in the FUTURE (today < dueDate <= today + 3)
          return dueDate > today && dueDate <= threeDaysLater;
        })
        .map(m => {
          let effectiveDueDate = m.nextDueDate || m.expiryDate;
          if (!effectiveDueDate && m.joinDate) {
            const d = new Date(m.joinDate);
            d.setDate(d.getDate() + 28);
            effectiveDueDate = d.toISOString().split('T')[0];
          }
          const dueDate = new Date(effectiveDueDate);
          const diffTime = dueDate.getTime() - today.getTime();
          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
          
          let message = `${m.name} fee due in ${diffDays} days`;
          if (diffDays === 1) message = `${m.name} fee due tomorrow`;
          
          return {
            id: m.id,
            memberId: m.id,
            memberName: m.name,
            message,
            daysRemaining: diffDays,
            dueDate: effectiveDueDate
          };
        });

      return { success: true, data: notifications };
    } catch (error) {
      throw new InternalServerErrorException({ success: false, message: 'Failed to fetch notifications' });
    }
  }
}

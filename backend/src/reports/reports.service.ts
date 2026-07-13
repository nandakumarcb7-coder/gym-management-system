import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, In, Not } from 'typeorm';
import { Member } from '../members/entities/member.entity';
import { Payment } from '../fees/entities/payment.entity';
import { formatDate } from '../utils/payment-calculator';

@Injectable()
export class ReportsService {
  private readonly DEFAULT_GYM_ID = 1;

  constructor(
    @InjectRepository(Member)
    private readonly memberRepo: Repository<Member>,
    @InjectRepository(Payment)
    private readonly paymentRepo: Repository<Payment>,
  ) {}

  async getMembersReport(status?: string) {
    try {
      const where: any = { gymId: this.DEFAULT_GYM_ID };

      if (status === 'deleted') {
        where.status = 'Deleted';
      } else if (status === 'active') {
        where.status = 'Active';
      } else {
        // Default: show all non-deleted members
        where.status = Not('Deleted');
      }

      const members = await this.memberRepo.find({
        where,
        order: { joinDate: 'DESC' }
      });
      return { success: true, data: members };
    } catch (error) {
      console.error(error);
      throw new InternalServerErrorException({ success: false, message: 'Failed to generate members report' });
    }
  }

  async getRevenueReport(period?: string, startDate?: string, endDate?: string) {
    try {
      const today = new Date();
      let rangeStart: string;
      let rangeEnd: string;

      if (period === 'last-month') {
        const d = new Date(today.getFullYear(), today.getMonth() - 1, 1);
        rangeStart = formatDate(d);
        const lastDayOfLastMonth = new Date(today.getFullYear(), today.getMonth(), 0);
        rangeEnd = formatDate(lastDayOfLastMonth);
      } else if (period === 'custom' && startDate && endDate) {
        rangeStart = startDate;
        rangeEnd = endDate;
      } else {
        // Default: this-month
        const d = new Date(today.getFullYear(), today.getMonth(), 1);
        rangeStart = formatDate(d);
        const lastDayOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);
        rangeEnd = formatDate(lastDayOfMonth);
      }

      // Fetch payments collected in the selected range
      const payments = await this.paymentRepo.find({
        where: {
          gymId: this.DEFAULT_GYM_ID,
          status: In(['Paid', 'Partially Paid']),
          date: Between(rangeStart, rangeEnd)
        },
        relations: ['member'],
        order: { date: 'DESC' }
      });

      const totalRevenue = payments.reduce((sum, p) => sum + Number(p.amount), 0);
      
      const methodBreakdown = {
        cash: payments.filter(p => p.method === 'Cash').reduce((sum, p) => sum + Number(p.amount), 0),
        upi: payments.filter(p => p.method === 'UPI / GPay' || p.method === 'UPI').reduce((sum, p) => sum + Number(p.amount), 0),
        card: payments.filter(p => p.method === 'Card').reduce((sum, p) => sum + Number(p.amount), 0),
        bank: payments.filter(p => p.method === 'Bank Transfer').reduce((sum, p) => sum + Number(p.amount), 0),
      };

      // Generate 6-month trends using local calendar dates
      const trendsMap: Record<string, { monthKey: string; revenue: number }> = {};
      for (let i = 5; i >= 0; i--) {
        const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
        const monthLabel = d.toLocaleString('default', { month: 'short' }) + ' ' + d.getFullYear().toString().slice(-2);
        const monthQueryKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        trendsMap[monthQueryKey] = { monthKey: monthLabel, revenue: 0 };
      }

      const allPayments = await this.paymentRepo.find({
        where: {
          gymId: this.DEFAULT_GYM_ID,
          status: In(['Paid', 'Partially Paid'])
        }
      });

      allPayments.forEach(p => {
        if (!p.date) return;
        const dateStr = typeof p.date === 'string' ? p.date : formatDate(new Date(p.date));
        const pMonth = dateStr.slice(0, 7);
        if (trendsMap[pMonth]) {
          trendsMap[pMonth].revenue += Number(p.amount);
        }
      });

      const trends = Object.entries(trendsMap).map(([monthQueryKey, val]) => ({
        monthQueryKey,
        month: val.monthKey,
        revenue: val.revenue
      }));

      return {
        success: true,
        period: period || 'this-month',
        rangeStart,
        rangeEnd,
        summary: {
          totalRevenue,
          ...methodBreakdown
        },
        trends,
        data: payments.map(p => ({
          id: p.id,
          memberId: p.member?.id || null,
          name: p.member ? p.member.name : 'Unknown Member',
          phone: p.member ? p.member.phone : 'N/A',
          paymentDate: p.date,
          amount: Number(p.amount),
          method: p.method,
          status: p.status
        }))
      };
    } catch (error) {
      console.error(error);
      throw new InternalServerErrorException({ success: false, message: 'Failed to generate revenue report' });
    }
  }
}

import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, LessThan } from 'typeorm';
import { Member } from '../members/entities/member.entity';
import { Payment } from '../fees/entities/payment.entity';
import { PLAN_CONFIG, OVERDUE_THRESHOLD_DAYS } from '../utils/plan-config';

@Injectable()
export class ReportsService {
  private readonly DEFAULT_GYM_ID = 1;

  constructor(
    @InjectRepository(Member)
    private readonly memberRepo: Repository<Member>,
    @InjectRepository(Payment)
    private readonly paymentRepo: Repository<Payment>,
  ) {}

  private getDateRange(filter: string, startDate?: string, endDate?: string): { startStr: string; endStr: string } {
    const today = new Date();
    let start: Date;
    let end: Date = new Date();

    switch (filter) {
      case 'today':
        start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
        break;
      case 'week':
        start = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case 'month':
        start = new Date(today.getFullYear(), today.getMonth(), 1);
        break;
      case 'last-month':
        start = new Date(today.getFullYear(), today.getMonth() - 1, 1);
        end = new Date(today.getFullYear(), today.getMonth(), 0);
        break;
      case 'custom':
        if (startDate && endDate) {
          start = new Date(startDate);
          end = new Date(endDate);
        } else {
          start = new Date(today.getFullYear(), today.getMonth(), 1);
        }
        break;
      default:
        // Default to last 30 days
        start = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
    }

    // Set times to ensure entire days are included
    start.setHours(0, 0, 0, 0);
    end.setHours(23, 59, 59, 999);

    return {
      startStr: start.toISOString().split('T')[0],
      endStr: end.toISOString().split('T')[0],
    };
  }

  async getMemberJoins(filter: string, startDate?: string, endDate?: string) {
    try {
      const { startStr, endStr } = this.getDateRange(filter, startDate, endDate);

      // 1. Fetch joined members in the range
      const joinedMembers = await this.memberRepo.find({
        where: {
          gymId: this.DEFAULT_GYM_ID,
          joinDate: Between(startStr, endStr),
        },
        order: { joinDate: 'DESC' },
      });

      // 2. Summary stats (total active & expired overall in the gym)
      const totalActive = await this.memberRepo.count({
        where: { gymId: this.DEFAULT_GYM_ID, status: 'Active' },
      });
      const totalExpired = await this.memberRepo.count({
        where: { gymId: this.DEFAULT_GYM_ID, status: 'Expired' },
      });

      // 3. Trends (joins per month for the last 6 months)
      const allMembers = await this.memberRepo.find({
        where: { gymId: this.DEFAULT_GYM_ID },
      });

      const trendsMap: Record<string, number> = {};
      // Initialize last 6 months
      const today = new Date();
      for (let i = 5; i >= 0; i--) {
        const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
        const monthKey = d.toLocaleString('default', { month: 'short' }) + ' ' + d.getFullYear().toString().slice(-2);
        trendsMap[monthKey] = 0;
      }

      allMembers.forEach((member) => {
        if (member.joinDate) {
          const d = new Date(member.joinDate);
          const monthKey = d.toLocaleString('default', { month: 'short' }) + ' ' + d.getFullYear().toString().slice(-2);
          if (trendsMap[monthKey] !== undefined) {
            trendsMap[monthKey]++;
          }
        }
      });

      const trends = Object.entries(trendsMap).map(([month, count]) => ({
        month,
        count,
      }));

      return {
        success: true,
        summary: {
          totalNew: joinedMembers.length,
          active: totalActive,
          expired: totalExpired,
        },
        trends,
        data: joinedMembers.map((m) => ({
          id: m.id,
          name: m.name,
          joinDate: m.joinDate,
          plan: m.plan,
          status: m.status,
        })),
      };
    } catch (error) {
      console.error(error);
      throw new InternalServerErrorException({ success: false, message: 'Failed to generate member joins report' });
    }
  }

  async getFeesReport(filter: string, startDate?: string, endDate?: string) {
    try {
      const { startStr, endStr } = this.getDateRange(filter, startDate, endDate);

      // 1. Fetch payments in the range
      const payments = await this.paymentRepo.find({
        where: {
          gymId: this.DEFAULT_GYM_ID,
          date: Between(startStr, endStr),
        },
        relations: ['member'],
        order: { date: 'DESC' },
      });

      // 2. Summary stats
      // Collected is sum of payments in the filtered range
      const totalCollected = payments.reduce((sum, p) => sum + Number(p.amount), 0);

      // Pending overdue amount (calculated globally from overdue members)
      const overdueData = await this.getOverdueReport();
      const totalPending = overdueData.summary.totalPending;

      // 3. Trends (revenue per month for the last 6 months)
      const allPayments = await this.paymentRepo.find({
        where: { gymId: this.DEFAULT_GYM_ID },
      });

      const trendsMap: Record<string, number> = {};
      const today = new Date();
      for (let i = 5; i >= 0; i--) {
        const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
        const monthKey = d.toLocaleString('default', { month: 'short' }) + ' ' + d.getFullYear().toString().slice(-2);
        trendsMap[monthKey] = 0;
      }

      allPayments.forEach((p) => {
        if (p.date) {
          const d = new Date(p.date);
          const monthKey = d.toLocaleString('default', { month: 'short' }) + ' ' + d.getFullYear().toString().slice(-2);
          if (trendsMap[monthKey] !== undefined) {
            trendsMap[monthKey] += Number(p.amount);
          }
        }
      });

      const trends = Object.entries(trendsMap).map(([month, revenue]) => ({
        month,
        revenue,
      }));

      return {
        success: true,
        summary: {
          totalCollected,
          totalPending,
        },
        trends,
        data: payments.map((p) => ({
          id: p.id,
          name: p.member ? p.member.name : 'Unknown Member',
          paymentDate: p.date,
          amount: Number(p.amount),
          method: p.method,
          status: p.status,
        })),
      };
    } catch (error) {
      console.error(error);
      throw new InternalServerErrorException({ success: false, message: 'Failed to generate fees report' });
    }
  }

  async getOverdueReport() {
    try {
      const today = new Date();
      const thresholdDate = new Date();
      thresholdDate.setDate(today.getDate() - OVERDUE_THRESHOLD_DAYS);
      const thresholdDateString = thresholdDate.toISOString().split('T')[0];

      const members = await this.memberRepo.find({
        where: {
          gymId: this.DEFAULT_GYM_ID,
          nextDueDate: LessThan(thresholdDateString),
          status: 'Active',
        },
      });

      let totalPending = 0;
      let totalDelayDays = 0;

      const overdueData = members.map((member) => {
        const nextDue = new Date(member.nextDueDate);
        const delayDays = Math.floor((today.getTime() - nextDue.getTime()) / (1000 * 3600 * 24));
        
        const planKey = member.plan || 'Monthly';
        const config = PLAN_CONFIG[planKey] || PLAN_CONFIG['Monthly'];
        
        const missedBillingCycles = Math.ceil(delayDays / config.durationDays) || 1;
        const pendingAmount = missedBillingCycles * config.price;

        totalPending += pendingAmount;
        totalDelayDays += delayDays;

        let riskLevel: 'Low' | 'Medium' | 'High' = 'Low';
        if (delayDays > 14) riskLevel = 'High';
        else if (delayDays > 7) riskLevel = 'Medium';

        return {
          id: member.id,
          name: member.name,
          dueDate: member.nextDueDate,
          delayDays,
          pendingAmount,
          riskLevel,
        };
      }).sort((a, b) => b.delayDays - a.delayDays);

      const count = overdueData.length;
      const avgDelayDays = count > 0 ? Math.round(totalDelayDays / count) : 0;

      return {
        success: true,
        summary: {
          count,
          totalPending,
          avgDelayDays,
        },
        data: overdueData,
      };
    } catch (error) {
      console.error(error);
      throw new InternalServerErrorException({ success: false, message: 'Failed to generate overdue report' });
    }
  }

  async getGrowthAnalytics() {
    try {
      const today = new Date();
      
      // Current Month
      const currentMonthStart = new Date(today.getFullYear(), today.getMonth(), 1);
      const currentMonthEnd = new Date(today.getFullYear(), today.getMonth() + 1, 0, 23, 59, 59, 999);
      
      // Previous Month
      const prevMonthStart = new Date(today.getFullYear(), today.getMonth() - 1, 1);
      const prevMonthEnd = new Date(today.getFullYear(), today.getMonth(), 0, 23, 59, 59, 999);

      // Format ranges
      const currentStartStr = currentMonthStart.toISOString().split('T')[0];
      const currentEndStr = currentMonthEnd.toISOString().split('T')[0];
      const prevStartStr = prevMonthStart.toISOString().split('T')[0];
      const prevEndStr = prevMonthEnd.toISOString().split('T')[0];

      // 1. Member Joins comparison
      const currentJoins = await this.memberRepo.count({
        where: { gymId: this.DEFAULT_GYM_ID, joinDate: Between(currentStartStr, currentEndStr) },
      });
      const prevJoins = await this.memberRepo.count({
        where: { gymId: this.DEFAULT_GYM_ID, joinDate: Between(prevStartStr, prevEndStr) },
      });

      // 2. Revenue comparison
      const currentPayments = await this.paymentRepo.find({
        where: { gymId: this.DEFAULT_GYM_ID, date: Between(currentStartStr, currentEndStr) },
      });
      const prevPayments = await this.paymentRepo.find({
        where: { gymId: this.DEFAULT_GYM_ID, date: Between(prevStartStr, prevEndStr) },
      });

      const currentRev = currentPayments.reduce((sum, p) => sum + Number(p.amount), 0);
      const prevRev = prevPayments.reduce((sum, p) => sum + Number(p.amount), 0);

      // 3. Loss / Expired comparison
      const totalMembers = await this.memberRepo.count({ where: { gymId: this.DEFAULT_GYM_ID } });
      const currentExpired = await this.memberRepo.count({
        where: { gymId: this.DEFAULT_GYM_ID, status: 'Expired' },
      });

      // Calculate Percentages
      const memberGrowthPct = prevJoins > 0 ? Math.round(((currentJoins - prevJoins) / prevJoins) * 100) : (currentJoins > 0 ? 100 : 0);
      const revenueGrowthPct = prevRev > 0 ? Math.round(((currentRev - prevRev) / prevRev) * 100) : (currentRev > 0 ? 100 : 0);
      const memberLossPct = totalMembers > 0 ? Math.round((currentExpired / totalMembers) * 100) : 0;

      // 4. Monthly Trend Data for Growth Graph
      const trendsMap: Record<string, { members: number; revenue: number }> = {};
      for (let i = 5; i >= 0; i--) {
        const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
        const monthKey = d.toLocaleString('default', { month: 'short' }) + ' ' + d.getFullYear().toString().slice(-2);
        trendsMap[monthKey] = { members: 0, revenue: 0 };
      }

      const allMembers = await this.memberRepo.find({ where: { gymId: this.DEFAULT_GYM_ID } });
      allMembers.forEach((m) => {
        if (m.joinDate) {
          const d = new Date(m.joinDate);
          const monthKey = d.toLocaleString('default', { month: 'short' }) + ' ' + d.getFullYear().toString().slice(-2);
          if (trendsMap[monthKey] !== undefined) {
            trendsMap[monthKey].members++;
          }
        }
      });

      const allPayments = await this.paymentRepo.find({ where: { gymId: this.DEFAULT_GYM_ID } });
      allPayments.forEach((p) => {
        if (p.date) {
          const d = new Date(p.date);
          const monthKey = d.toLocaleString('default', { month: 'short' }) + ' ' + d.getFullYear().toString().slice(-2);
          if (trendsMap[monthKey] !== undefined) {
            trendsMap[monthKey].revenue += Number(p.amount);
          }
        }
      });

      const trends = Object.entries(trendsMap).map(([month, values]) => ({
        month,
        members: values.members,
        revenue: values.revenue,
      }));

      return {
        success: true,
        metrics: {
          memberGrowthPct,
          revenueGrowthPct,
          memberLossPct,
          expiredCount: currentExpired,
        },
        trends,
      };
    } catch (error) {
      console.error(error);
      throw new InternalServerErrorException({ success: false, message: 'Failed to generate growth report' });
    }
  }
}

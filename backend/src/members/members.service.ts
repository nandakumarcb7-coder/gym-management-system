import { Injectable, NotFoundException, InternalServerErrorException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, LessThan, Not, In } from 'typeorm';
import { Member } from './entities/member.entity';
import { Payment } from '../fees/entities/payment.entity';
import { PLAN_CONFIG, OVERDUE_THRESHOLD_DAYS } from '../utils/plan-config';
import { calculateMemberFinancials, formatDate } from '../utils/payment-calculator';

function calculateExpiry(joinDateStr: string, plan: string): string {
  const date = new Date(joinDateStr);
  const config = PLAN_CONFIG[plan] || PLAN_CONFIG['Monthly'];
  date.setDate(date.getDate() + config.durationDays);
  return date.toISOString().split('T')[0];
}

@Injectable()
export class MembersService {
  private readonly DEFAULT_GYM_ID = 1;

  constructor(
    @InjectRepository(Member)
    private readonly memberRepo: Repository<Member>,
    @InjectRepository(Payment)
    private readonly paymentRepo: Repository<Payment>,
  ) {}

  async findAll(query?: { search?: string, sort?: string }) {
    try {
      const { search, sort } = query || {};
      const where: any = { gymId: this.DEFAULT_GYM_ID, status: Not('Deleted') };

      if (search) {
        where.name = Like(`%${search}%`);
      }

      let order: any = { id: 'DESC' };
      if (sort === 'name') order = { name: 'ASC' };
      if (sort === 'joinDate') order = { joinDate: 'DESC' };
      if (sort === 'status') order = { status: 'ASC' };

      const members = await this.memberRepo.find({ 
        where,
        order,
      });
      return { success: true, data: members };
    } catch (error) {
      throw new InternalServerErrorException({ success: false, message: 'Failed to fetch members' });
    }
  }

  async findOne(id: number) {
    try {
      const member = await this.memberRepo.findOne({ where: { id, gymId: this.DEFAULT_GYM_ID } });
      if (!member) throw new NotFoundException({ success: false, message: 'Member not found' });
      return { success: true, data: member };
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException({ success: false, message: 'Failed to fetch member' });
    }
  }

  async create(createMemberDto: Partial<Member> & { isPaid?: boolean }) {
    try {
      const { phone, email, plan, joinDate, isPaid } = createMemberDto;

      // Phone Validation
      if (!phone || !/^\d{10}$/.test(phone)) {
        throw new BadRequestException({ success: false, message: 'Phone number must be exactly 10 digits' });
      }

      // Email Validation
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        throw new BadRequestException({ success: false, message: 'Enter a valid email address' });
      }

      const validatedJoinDate = joinDate || new Date().toISOString().split('T')[0];
      
      // Auto Expiry Calculation
      const targetPlan = plan || 'Monthly';
      const expiryDate = calculateExpiry(validatedJoinDate, targetPlan);

      // Always set the due date to the plan's expiry date.
      const nextDueDate = expiryDate;

      // Remove isPaid from DTO before saving to Member table
      const { isPaid: _, ...memberData } = createMemberDto;

      const targetStatus = isPaid ? 'Active' : 'Inactive';

      const member = this.memberRepo.create({
        ...memberData,
        status: targetStatus,
        joinDate: validatedJoinDate,
        expiryDate,
        nextDueDate,
        gymId: this.DEFAULT_GYM_ID,
      });
      const savedMember = await this.memberRepo.save(member);

      // If isPaid is true, create a payment record for the Registration Fee
      if (isPaid) {
        const regFee = savedMember.registrationFee ? Number(savedMember.registrationFee) : 0;

        const payment = this.paymentRepo.create({
          memberId: savedMember.id,
          amount: regFee,
          method: 'Cash',
          date: validatedJoinDate,
          nextDueDate: nextDueDate,
          status: 'Paid',
          expectedAmount: regFee,
          type: 'Registration',
          gymId: this.DEFAULT_GYM_ID
        });
        await this.paymentRepo.save(payment);
      }

      return { success: true, data: savedMember, message: 'Member created successfully' };
    } catch (error) {
      if (error instanceof BadRequestException) throw error;
      console.error(error);
      throw new InternalServerErrorException({ success: false, message: 'Failed to create member' });
    }
  }

  async update(id: number, updateMemberDto: Partial<Member>) {
    try {
      const member = await this.memberRepo.findOne({ where: { id, gymId: this.DEFAULT_GYM_ID } });
      if (!member) throw new NotFoundException({ success: false, message: 'Member not found' });

      const { phone, email, plan, joinDate } = updateMemberDto;
      const isPaid = (updateMemberDto as any).isPaid;
      if (isPaid !== undefined) {
        delete (updateMemberDto as any).isPaid;
      }

      // Phone Validation
      if (phone !== undefined) {
        if (!phone || !/^\d{10}$/.test(phone)) {
          throw new BadRequestException({ success: false, message: 'Phone number must be exactly 10 digits' });
        }
      }

      // Email Validation
      if (email !== undefined && email !== null && email !== '') {
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          throw new BadRequestException({ success: false, message: 'Enter a valid email address' });
        }
      }

      // Auto Expiry Recalculation
      if (plan || joinDate) {
        const targetPlan = plan || member.plan;
        const targetJoinDate = joinDate || member.joinDate;
        const newExpiry = calculateExpiry(targetJoinDate, targetPlan);
        updateMemberDto.expiryDate = newExpiry;
        updateMemberDto.nextDueDate = newExpiry;
      }

      if (isPaid && member.status === 'Inactive') {
        const regFee = member.registrationFee ? Number(member.registrationFee) : 0;
        const todayStr = new Date().toISOString().split('T')[0];

        const payment = this.paymentRepo.create({
          memberId: member.id,
          amount: regFee,
          method: 'Cash',
          date: todayStr,
          nextDueDate: updateMemberDto.nextDueDate || member.nextDueDate,
          status: 'Paid',
          expectedAmount: regFee,
          type: 'Registration',
          gymId: this.DEFAULT_GYM_ID
        });
        await this.paymentRepo.save(payment);

        updateMemberDto.status = 'Active';
        updateMemberDto.joinDate = todayStr;
        const newExpiry = calculateExpiry(todayStr, plan || member.plan);
        updateMemberDto.expiryDate = newExpiry;
        updateMemberDto.nextDueDate = newExpiry;
      }

      await this.memberRepo.update(id, updateMemberDto);
      const updatedMember = await this.memberRepo.findOne({ where: { id } });
      return { success: true, data: updatedMember, message: 'Member updated successfully' };
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof BadRequestException) throw error;
      throw new InternalServerErrorException({ success: false, message: 'Failed to update member' });
    }
  }

  async remove(id: number) {
    try {
      const member = await this.memberRepo.findOne({ where: { id, gymId: this.DEFAULT_GYM_ID } });
      if (!member) throw new NotFoundException({ success: false, message: 'Member not found' });

      await this.memberRepo.remove(member);
      return { success: true, message: 'Member deleted successfully' };
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException({ success: false, message: 'Failed to delete member' });
    }
  }

  async getOverdueMembers() {
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const members = await this.memberRepo.find({
        where: {
          gymId: this.DEFAULT_GYM_ID,
          status: 'Active'
        }
      });

      const overdueMembers: any[] = [];

      for (const member of members) {
        const memberPayments = await this.paymentRepo.find({
          where: { memberId: member.id, status: In(['Paid', 'Partially Paid']) }
        });

        const financials = calculateMemberFinancials(member, memberPayments, today);

        if (financials.status !== 'Paid' && financials.daysOverdue >= OVERDUE_THRESHOLD_DAYS) {
          overdueMembers.push({
            ...member,
            delayDays: financials.daysOverdue,
            totalPendingAmount: financials.remainingDue,
            totalFee: financials.planAmount,
            paidAmount: financials.totalPaid,
            paymentStatus: financials.status,
            isRegistrationPending: financials.isRegistrationPending || false
          });
        }
      }

      overdueMembers.sort((a, b) => b.delayDays - a.delayDays);

      return { success: true, data: overdueMembers };
    } catch (error) {
      console.error(error);
      throw new InternalServerErrorException({ success: false, message: 'Failed to fetch overdue members' });
    }
  }

  async getMemberDetails(id: number) {
    try {
      const member = await this.memberRepo.findOne({
        where: { id, gymId: this.DEFAULT_GYM_ID },
        relations: ['payments']
      });

      if (!member) throw new NotFoundException({ success: false, message: 'Member not found' });

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const planKey = member.plan || 'Monthly';
      const config = PLAN_CONFIG[planKey] || PLAN_CONFIG['Monthly'];

      // Use shared calculator for current cycle financials
      const allPayments = (member.payments || []).filter(p => p.status === 'Paid' || p.status === 'Partially Paid');
      const financials = calculateMemberFinancials(member, allPayments, today);

      // Generating Due History
      const dueHistory: any[] = [];
      const joinDate = new Date(member.joinDate);
      let currentCycleDate = new Date(joinDate);
      let cycleCount = 0;

      const historyEndDate = financials.daysOverdue > 0 ? today : new Date(financials.dueDate);

      // Sort payments by date to match them to cycles
      const sortedPayments = [...allPayments]
        .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

      let paymentIndex = 0;

      while (currentCycleDate <= historyEndDate || cycleCount === 0) {
        const expectedStr = formatDate(currentCycleDate);
        
        let cyclePayment: any = null;
        if (paymentIndex < sortedPayments.length) {
          cyclePayment = sortedPayments[paymentIndex];
          paymentIndex++;
        }

        let status = 'Upcoming';
        let paidDate: string | null = null;
        let cycleDelayDays = 0;
        let amountPaid = 0;

        if (cyclePayment) {
          paidDate = formatDate(new Date(cyclePayment.date));
          amountPaid = Number(cyclePayment.amount);
          const cycleDelay = Math.floor((new Date(paidDate).getTime() - currentCycleDate.getTime()) / (1000 * 3600 * 24));
          
          if (cyclePayment.status === 'Partially Paid') {
            status = 'Partially Paid';
            cycleDelayDays = Math.max(0, cycleDelay);
          } else if (cycleDelay <= OVERDUE_THRESHOLD_DAYS) {
            status = 'Paid On Time';
          } else {
            status = 'Paid Late';
            cycleDelayDays = cycleDelay;
          }
        } else if (currentCycleDate < today) {
          status = 'Missed';
          cycleDelayDays = Math.floor((today.getTime() - currentCycleDate.getTime()) / (1000 * 3600 * 24));
        }

        dueHistory.push({
          expectedDate: expectedStr,
          paidDate,
          delayDays: Math.max(0, cycleDelayDays),
          status,
          amount: financials.planAmount,
          amountPaid,
        });

        currentCycleDate.setDate(currentCycleDate.getDate() + config.durationDays);
        cycleCount++;
        
        if (cycleCount > 100) break; 
      }

      return {
        success: true,
        data: {
          ...member,
          financialSummary: {
            planAmount: financials.planAmount,
            totalPaid: financials.totalPaid,
            totalPending: financials.remainingDue,
            currentStatus: financials.status,
            cycleStart: financials.cycleStart,
            cycleEnd: financials.cycleEnd,
          },
          dueHistory: dueHistory.reverse()
        }
      };
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException({ success: false, message: 'Failed to fetch member details' });
    }
  }
}

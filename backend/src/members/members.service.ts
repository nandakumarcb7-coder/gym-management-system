import { Injectable, NotFoundException, InternalServerErrorException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, LessThan } from 'typeorm';
import { Member } from './entities/member.entity';
import { PLAN_CONFIG, OVERDUE_THRESHOLD_DAYS } from '../utils/plan-config';

function calculateExpiry(joinDateStr: string, plan: string): string {
  const date = new Date(joinDateStr);
  if (plan === 'Monthly') {
    date.setDate(date.getDate() + 30);
  } else if (plan === 'Quarterly') {
    date.setDate(date.getDate() + 120);
  } else if (plan === 'Yearly') {
    date.setDate(date.getDate() + 365);
  }
  return date.toISOString().split('T')[0];
}

@Injectable()
export class MembersService {
  private readonly DEFAULT_GYM_ID = 1;

  constructor(
    @InjectRepository(Member)
    private readonly memberRepo: Repository<Member>,
  ) {}

  async findAll(query?: { search?: string, sort?: string }) {
    try {
      const { search, sort } = query || {};
      const where: any = { gymId: this.DEFAULT_GYM_ID };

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

  async create(createMemberDto: Partial<Member>) {
    try {
      const { phone, email, plan, joinDate } = createMemberDto;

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

      const nextDue = new Date(validatedJoinDate);
      nextDue.setDate(nextDue.getDate() + 28);
      const nextDueDate = nextDue.toISOString().split('T')[0];

      const member = this.memberRepo.create({
        ...createMemberDto,
        joinDate: validatedJoinDate,
        expiryDate,
        nextDueDate,
        gymId: this.DEFAULT_GYM_ID,
      });
      const savedMember = await this.memberRepo.save(member);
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
        updateMemberDto.expiryDate = calculateExpiry(targetJoinDate, targetPlan);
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
      const result = await this.memberRepo.delete({ id, gymId: this.DEFAULT_GYM_ID });
      if (result.affected === 0) throw new NotFoundException({ success: false, message: 'Member not found' });
      return { success: true, message: 'Member deleted successfully' };
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException({ success: false, message: 'Failed to delete member' });
    }
  }

  async getOverdueMembers() {
    try {
      const today = new Date();
      const thresholdDate = new Date();
      thresholdDate.setDate(today.getDate() - OVERDUE_THRESHOLD_DAYS);
      const thresholdDateString = thresholdDate.toISOString().split('T')[0];

      const members = await this.memberRepo.find({
        where: {
          gymId: this.DEFAULT_GYM_ID,
          nextDueDate: LessThan(thresholdDateString),
          status: 'Active'
        }
      });

      const overdueMembers = members.map(member => {
        const nextDue = new Date(member.nextDueDate);
        const delayDays = Math.floor((today.getTime() - nextDue.getTime()) / (1000 * 3600 * 24));
        
        const planKey = member.plan || 'Monthly';
        const config = PLAN_CONFIG[planKey] || PLAN_CONFIG['Monthly'];
        
        const missedBillingCycles = Math.ceil(delayDays / config.durationDays) || 1;
        const totalPendingAmount = missedBillingCycles * config.price;

        const overdueSinceDate = new Date(nextDue);
        overdueSinceDate.setDate(overdueSinceDate.getDate() + OVERDUE_THRESHOLD_DAYS);

        return {
          ...member,
          delayDays,
          missedBillingCycles,
          totalPendingAmount,
          overdueSinceDate: overdueSinceDate.toISOString().split('T')[0]
        };
      }).sort((a, b) => b.delayDays - a.delayDays);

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

      const planKey = member.plan || 'Monthly';
      const config = PLAN_CONFIG[planKey] || PLAN_CONFIG['Monthly'];

      let totalPaid = 0;
      member.payments?.forEach(p => {
        if (p.status === 'Paid') {
           totalPaid += Number(p.amount);
        }
      });

      let missedBillingCycles = 0;
      let totalPending = 0;

      const today = new Date();
      const nextDue = new Date(member.nextDueDate);
      const delayDays = Math.floor((today.getTime() - nextDue.getTime()) / (1000 * 3600 * 24));
      
      if (delayDays > 0) {
        missedBillingCycles = Math.ceil(delayDays / config.durationDays) || 1;
        totalPending = missedBillingCycles * config.price;
      }

      // Generating Due History
      const dueHistory: any[] = [];
      const joinDate = new Date(member.joinDate);
      let currentCycleDate = new Date(joinDate);
      let cycleCount = 0;

      // We only generate history up to the next due date, or today if overdue
      const historyEndDate = delayDays > 0 ? today : nextDue;

      // Sort payments by date to match them to cycles
      const sortedPayments = [...(member.payments || [])]
        .filter(p => p.status === 'Paid')
        .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

      let paymentIndex = 0;

      while (currentCycleDate <= historyEndDate || cycleCount === 0) {
        const expectedStr = currentCycleDate.toISOString().split('T')[0];
        
        let cyclePayment: any = null;
        if (paymentIndex < sortedPayments.length) {
          cyclePayment = sortedPayments[paymentIndex];
          paymentIndex++;
        }

        let status = 'Upcoming';
        let paidDate: string | null = null;
        let cycleDelayDays = 0;

        if (cyclePayment) {
          paidDate = new Date(cyclePayment.date).toISOString().split('T')[0];
          const cycleDelay = Math.floor((new Date(paidDate).getTime() - currentCycleDate.getTime()) / (1000 * 3600 * 24));
          if (cycleDelay <= OVERDUE_THRESHOLD_DAYS) {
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
          amount: config.price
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
            totalPaid,
            totalPending,
            missedBillingCycles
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

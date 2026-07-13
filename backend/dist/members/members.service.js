"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MembersService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const member_entity_1 = require("./entities/member.entity");
const payment_entity_1 = require("../fees/entities/payment.entity");
const plan_config_1 = require("../utils/plan-config");
const payment_calculator_1 = require("../utils/payment-calculator");
function calculateExpiry(joinDateStr, plan) {
    const date = new Date(joinDateStr);
    const config = plan_config_1.PLAN_CONFIG[plan] || plan_config_1.PLAN_CONFIG['Monthly'];
    date.setDate(date.getDate() + config.durationDays);
    return date.toISOString().split('T')[0];
}
let MembersService = class MembersService {
    memberRepo;
    paymentRepo;
    DEFAULT_GYM_ID = 1;
    constructor(memberRepo, paymentRepo) {
        this.memberRepo = memberRepo;
        this.paymentRepo = paymentRepo;
    }
    async findAll(query) {
        try {
            const { search, sort } = query || {};
            const where = { gymId: this.DEFAULT_GYM_ID, status: (0, typeorm_2.Not)('Deleted') };
            if (search) {
                where.name = (0, typeorm_2.Like)(`%${search}%`);
            }
            let order = { id: 'DESC' };
            if (sort === 'name')
                order = { name: 'ASC' };
            if (sort === 'joinDate')
                order = { joinDate: 'DESC' };
            if (sort === 'status')
                order = { status: 'ASC' };
            const members = await this.memberRepo.find({
                where,
                order,
            });
            return { success: true, data: members };
        }
        catch (error) {
            throw new common_1.InternalServerErrorException({ success: false, message: 'Failed to fetch members' });
        }
    }
    async findOne(id) {
        try {
            const member = await this.memberRepo.findOne({ where: { id, gymId: this.DEFAULT_GYM_ID } });
            if (!member)
                throw new common_1.NotFoundException({ success: false, message: 'Member not found' });
            return { success: true, data: member };
        }
        catch (error) {
            if (error instanceof common_1.NotFoundException)
                throw error;
            throw new common_1.InternalServerErrorException({ success: false, message: 'Failed to fetch member' });
        }
    }
    async create(createMemberDto) {
        try {
            const { phone, email, plan, joinDate, isPaid } = createMemberDto;
            if (!phone || !/^\d{10}$/.test(phone)) {
                throw new common_1.BadRequestException({ success: false, message: 'Phone number must be exactly 10 digits' });
            }
            if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                throw new common_1.BadRequestException({ success: false, message: 'Enter a valid email address' });
            }
            const validatedJoinDate = joinDate || new Date().toISOString().split('T')[0];
            const targetPlan = plan || 'Monthly';
            const expiryDate = calculateExpiry(validatedJoinDate, targetPlan);
            const nextDueDate = expiryDate;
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
        }
        catch (error) {
            if (error instanceof common_1.BadRequestException)
                throw error;
            console.error(error);
            throw new common_1.InternalServerErrorException({ success: false, message: 'Failed to create member' });
        }
    }
    async update(id, updateMemberDto) {
        try {
            const member = await this.memberRepo.findOne({ where: { id, gymId: this.DEFAULT_GYM_ID } });
            if (!member)
                throw new common_1.NotFoundException({ success: false, message: 'Member not found' });
            const { phone, email, plan, joinDate } = updateMemberDto;
            const isPaid = updateMemberDto.isPaid;
            if (isPaid !== undefined) {
                delete updateMemberDto.isPaid;
            }
            if (phone !== undefined) {
                if (!phone || !/^\d{10}$/.test(phone)) {
                    throw new common_1.BadRequestException({ success: false, message: 'Phone number must be exactly 10 digits' });
                }
            }
            if (email !== undefined && email !== null && email !== '') {
                if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                    throw new common_1.BadRequestException({ success: false, message: 'Enter a valid email address' });
                }
            }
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
        }
        catch (error) {
            if (error instanceof common_1.NotFoundException || error instanceof common_1.BadRequestException)
                throw error;
            throw new common_1.InternalServerErrorException({ success: false, message: 'Failed to update member' });
        }
    }
    async remove(id) {
        try {
            const member = await this.memberRepo.findOne({ where: { id, gymId: this.DEFAULT_GYM_ID } });
            if (!member)
                throw new common_1.NotFoundException({ success: false, message: 'Member not found' });
            await this.memberRepo.remove(member);
            return { success: true, message: 'Member deleted successfully' };
        }
        catch (error) {
            if (error instanceof common_1.NotFoundException)
                throw error;
            throw new common_1.InternalServerErrorException({ success: false, message: 'Failed to delete member' });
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
            const overdueMembers = [];
            for (const member of members) {
                const memberPayments = await this.paymentRepo.find({
                    where: { memberId: member.id, status: (0, typeorm_2.In)(['Paid', 'Partially Paid']) }
                });
                const financials = (0, payment_calculator_1.calculateMemberFinancials)(member, memberPayments, today);
                if (financials.status !== 'Paid' && financials.daysOverdue >= plan_config_1.OVERDUE_THRESHOLD_DAYS) {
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
        }
        catch (error) {
            console.error(error);
            throw new common_1.InternalServerErrorException({ success: false, message: 'Failed to fetch overdue members' });
        }
    }
    async getMemberDetails(id) {
        try {
            const member = await this.memberRepo.findOne({
                where: { id, gymId: this.DEFAULT_GYM_ID },
                relations: ['payments']
            });
            if (!member)
                throw new common_1.NotFoundException({ success: false, message: 'Member not found' });
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const planKey = member.plan || 'Monthly';
            const config = plan_config_1.PLAN_CONFIG[planKey] || plan_config_1.PLAN_CONFIG['Monthly'];
            const allPayments = (member.payments || []).filter(p => p.status === 'Paid' || p.status === 'Partially Paid');
            const financials = (0, payment_calculator_1.calculateMemberFinancials)(member, allPayments, today);
            const dueHistory = [];
            const joinDate = new Date(member.joinDate);
            let currentCycleDate = new Date(joinDate);
            let cycleCount = 0;
            const historyEndDate = financials.daysOverdue > 0 ? today : new Date(financials.dueDate);
            const sortedPayments = [...allPayments]
                .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
            let paymentIndex = 0;
            while (currentCycleDate <= historyEndDate || cycleCount === 0) {
                const expectedStr = (0, payment_calculator_1.formatDate)(currentCycleDate);
                let cyclePayment = null;
                if (paymentIndex < sortedPayments.length) {
                    cyclePayment = sortedPayments[paymentIndex];
                    paymentIndex++;
                }
                let status = 'Upcoming';
                let paidDate = null;
                let cycleDelayDays = 0;
                let amountPaid = 0;
                if (cyclePayment) {
                    paidDate = (0, payment_calculator_1.formatDate)(new Date(cyclePayment.date));
                    amountPaid = Number(cyclePayment.amount);
                    const cycleDelay = Math.floor((new Date(paidDate).getTime() - currentCycleDate.getTime()) / (1000 * 3600 * 24));
                    if (cyclePayment.status === 'Partially Paid') {
                        status = 'Partially Paid';
                        cycleDelayDays = Math.max(0, cycleDelay);
                    }
                    else if (cycleDelay <= plan_config_1.OVERDUE_THRESHOLD_DAYS) {
                        status = 'Paid On Time';
                    }
                    else {
                        status = 'Paid Late';
                        cycleDelayDays = cycleDelay;
                    }
                }
                else if (currentCycleDate < today) {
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
                if (cycleCount > 100)
                    break;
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
        }
        catch (error) {
            if (error instanceof common_1.NotFoundException)
                throw error;
            throw new common_1.InternalServerErrorException({ success: false, message: 'Failed to fetch member details' });
        }
    }
};
exports.MembersService = MembersService;
exports.MembersService = MembersService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(member_entity_1.Member)),
    __param(1, (0, typeorm_1.InjectRepository)(payment_entity_1.Payment)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository])
], MembersService);
//# sourceMappingURL=members.service.js.map
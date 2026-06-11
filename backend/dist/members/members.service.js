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
const plan_config_1 = require("../utils/plan-config");
function calculateExpiry(joinDateStr, plan) {
    const date = new Date(joinDateStr);
    if (plan === 'Monthly') {
        date.setDate(date.getDate() + 30);
    }
    else if (plan === 'Quarterly') {
        date.setDate(date.getDate() + 120);
    }
    else if (plan === 'Yearly') {
        date.setDate(date.getDate() + 365);
    }
    return date.toISOString().split('T')[0];
}
let MembersService = class MembersService {
    memberRepo;
    DEFAULT_GYM_ID = 1;
    constructor(memberRepo) {
        this.memberRepo = memberRepo;
    }
    async findAll(query) {
        try {
            const { search, sort } = query || {};
            const where = { gymId: this.DEFAULT_GYM_ID };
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
            const { phone, email, plan, joinDate } = createMemberDto;
            if (!phone || !/^\d{10}$/.test(phone)) {
                throw new common_1.BadRequestException({ success: false, message: 'Phone number must be exactly 10 digits' });
            }
            if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                throw new common_1.BadRequestException({ success: false, message: 'Enter a valid email address' });
            }
            const validatedJoinDate = joinDate || new Date().toISOString().split('T')[0];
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
                updateMemberDto.expiryDate = calculateExpiry(targetJoinDate, targetPlan);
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
            const result = await this.memberRepo.delete({ id, gymId: this.DEFAULT_GYM_ID });
            if (result.affected === 0)
                throw new common_1.NotFoundException({ success: false, message: 'Member not found' });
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
            const thresholdDate = new Date();
            thresholdDate.setDate(today.getDate() - plan_config_1.OVERDUE_THRESHOLD_DAYS);
            const thresholdDateString = thresholdDate.toISOString().split('T')[0];
            const members = await this.memberRepo.find({
                where: {
                    gymId: this.DEFAULT_GYM_ID,
                    nextDueDate: (0, typeorm_2.LessThan)(thresholdDateString),
                    status: 'Active'
                }
            });
            const overdueMembers = members.map(member => {
                const nextDue = new Date(member.nextDueDate);
                const delayDays = Math.floor((today.getTime() - nextDue.getTime()) / (1000 * 3600 * 24));
                const planKey = member.plan || 'Monthly';
                const config = plan_config_1.PLAN_CONFIG[planKey] || plan_config_1.PLAN_CONFIG['Monthly'];
                const missedBillingCycles = Math.ceil(delayDays / config.durationDays) || 1;
                const totalPendingAmount = missedBillingCycles * config.price;
                const overdueSinceDate = new Date(nextDue);
                overdueSinceDate.setDate(overdueSinceDate.getDate() + plan_config_1.OVERDUE_THRESHOLD_DAYS);
                return {
                    ...member,
                    delayDays,
                    missedBillingCycles,
                    totalPendingAmount,
                    overdueSinceDate: overdueSinceDate.toISOString().split('T')[0]
                };
            }).sort((a, b) => b.delayDays - a.delayDays);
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
            const planKey = member.plan || 'Monthly';
            const config = plan_config_1.PLAN_CONFIG[planKey] || plan_config_1.PLAN_CONFIG['Monthly'];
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
            const dueHistory = [];
            const joinDate = new Date(member.joinDate);
            let currentCycleDate = new Date(joinDate);
            let cycleCount = 0;
            const historyEndDate = delayDays > 0 ? today : nextDue;
            const sortedPayments = [...(member.payments || [])]
                .filter(p => p.status === 'Paid')
                .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
            let paymentIndex = 0;
            while (currentCycleDate <= historyEndDate || cycleCount === 0) {
                const expectedStr = currentCycleDate.toISOString().split('T')[0];
                let cyclePayment = null;
                if (paymentIndex < sortedPayments.length) {
                    cyclePayment = sortedPayments[paymentIndex];
                    paymentIndex++;
                }
                let status = 'Upcoming';
                let paidDate = null;
                let cycleDelayDays = 0;
                if (cyclePayment) {
                    paidDate = new Date(cyclePayment.date).toISOString().split('T')[0];
                    const cycleDelay = Math.floor((new Date(paidDate).getTime() - currentCycleDate.getTime()) / (1000 * 3600 * 24));
                    if (cycleDelay <= plan_config_1.OVERDUE_THRESHOLD_DAYS) {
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
                    amount: config.price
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
                        totalPaid,
                        totalPending,
                        missedBillingCycles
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
    __metadata("design:paramtypes", [typeorm_2.Repository])
], MembersService);
//# sourceMappingURL=members.service.js.map
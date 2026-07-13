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
exports.FeesService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const payment_entity_1 = require("./entities/payment.entity");
const member_entity_1 = require("../members/entities/member.entity");
const plan_config_1 = require("../utils/plan-config");
const payment_calculator_1 = require("../utils/payment-calculator");
function formatDateStr(d) {
    if (!d)
        return '';
    const date = new Date(d);
    if (isNaN(date.getTime()))
        return '';
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}
let FeesService = class FeesService {
    paymentRepo;
    memberRepo;
    DEFAULT_GYM_ID = 1;
    constructor(paymentRepo, memberRepo) {
        this.paymentRepo = paymentRepo;
        this.memberRepo = memberRepo;
    }
    async findAll() {
        try {
            const payments = await this.paymentRepo.find({
                where: { gymId: this.DEFAULT_GYM_ID },
                relations: ['member'],
                order: { date: 'DESC', id: 'DESC' }
            });
            return { success: true, data: payments };
        }
        catch (error) {
            throw new common_1.InternalServerErrorException({ success: false, message: 'Failed to fetch payments' });
        }
    }
    async findOne(id) {
        try {
            const payment = await this.paymentRepo.findOne({
                where: { id, gymId: this.DEFAULT_GYM_ID },
                relations: ['member']
            });
            if (!payment)
                throw new common_1.NotFoundException({ success: false, message: 'Payment not found' });
            return { success: true, data: payment };
        }
        catch (error) {
            if (error instanceof common_1.NotFoundException)
                throw error;
            throw new common_1.InternalServerErrorException({ success: false, message: 'Failed to fetch payment' });
        }
    }
    async create(createPaymentDto) {
        try {
            const payment = this.paymentRepo.create({
                ...createPaymentDto,
                gymId: this.DEFAULT_GYM_ID,
            });
            const savedPayment = await this.paymentRepo.save(payment);
            return { success: true, data: savedPayment, message: 'Payment recorded successfully' };
        }
        catch (error) {
            throw new common_1.InternalServerErrorException({ success: false, message: 'Failed to record payment' });
        }
    }
    async update(id, updatePaymentDto) {
        try {
            const payment = await this.paymentRepo.findOne({ where: { id, gymId: this.DEFAULT_GYM_ID } });
            if (!payment)
                throw new common_1.NotFoundException({ success: false, message: 'Payment not found' });
            await this.paymentRepo.update(id, updatePaymentDto);
            const updatedPayment = await this.paymentRepo.findOne({ where: { id } });
            return { success: true, data: updatedPayment, message: 'Payment updated successfully' };
        }
        catch (error) {
            if (error instanceof common_1.NotFoundException)
                throw error;
            throw new common_1.InternalServerErrorException({ success: false, message: 'Failed to update payment' });
        }
    }
    async remove(id) {
        try {
            const result = await this.paymentRepo.delete({ id, gymId: this.DEFAULT_GYM_ID });
            if (result.affected === 0)
                throw new common_1.NotFoundException({ success: false, message: 'Payment not found' });
            return { success: true, message: 'Payment deleted successfully' };
        }
        catch (error) {
            if (error instanceof common_1.NotFoundException)
                throw error;
            throw new common_1.InternalServerErrorException({ success: false, message: 'Failed to delete payment' });
        }
    }
    async markAsPaid(memberId, amount, method) {
        try {
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const member = await this.memberRepo.findOne({ where: { id: memberId, gymId: this.DEFAULT_GYM_ID } });
            if (!member)
                throw new common_1.NotFoundException({ success: false, message: 'Member not found' });
            const existingPayments = await this.paymentRepo.find({
                where: { memberId: member.id, status: (0, typeorm_2.In)(['Paid', 'Partially Paid']) }
            });
            const financials = (0, payment_calculator_1.calculateMemberFinancials)(member, existingPayments, today);
            const remainingDue = financials.remainingDue;
            const cyclePrice = financials.planAmount;
            const cycleStartStr = financials.cycleStart;
            const effectiveDueDate = financials.dueDate;
            const isFirstPayment = existingPayments.length === 0;
            const date = isFirstPayment ? member.joinDate : (0, payment_calculator_1.formatDate)(today);
            const partialPayment = existingPayments.find(p => p.date >= cycleStartStr &&
                p.date <= effectiveDueDate &&
                Number(p.amount) < Number(p.expectedAmount));
            let payment;
            if (partialPayment) {
                const newTotalAmount = Number(partialPayment.amount) + amount;
                partialPayment.amount = newTotalAmount;
                partialPayment.method = method;
                partialPayment.date = date;
                partialPayment.status = newTotalAmount < cyclePrice ? 'Partially Paid' : 'Paid';
                payment = await this.paymentRepo.save(partialPayment);
            }
            else {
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
            member.lastPaymentDate = date;
            if (amount >= remainingDue) {
                const planKey = member.plan || 'Monthly';
                const config = plan_config_1.PLAN_CONFIG[planKey] || plan_config_1.PLAN_CONFIG['Monthly'];
                const nextDueNew = new Date(effectiveDueDate);
                nextDueNew.setDate(nextDueNew.getDate() + config.durationDays);
                member.nextDueDate = (0, payment_calculator_1.formatDate)(nextDueNew);
                member.expiryDate = member.nextDueDate;
            }
            if (member.status === 'Inactive' && amount >= remainingDue) {
                member.status = 'Active';
                member.joinDate = date;
            }
            await this.memberRepo.save(member);
            return { success: true, data: payment, message: 'Payment marked as paid' };
        }
        catch (error) {
            if (error instanceof common_1.NotFoundException)
                throw error;
            throw new common_1.InternalServerErrorException({ success: false, message: 'Failed to mark payment as paid' });
        }
    }
    async getDueMembers() {
        try {
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const members = await this.memberRepo.find({
                where: {
                    gymId: this.DEFAULT_GYM_ID,
                    status: (0, typeorm_2.In)(['Active', 'Inactive']),
                },
                relations: ['payments']
            });
            const dueMembers = [];
            for (const member of members) {
                const existingPayments = (member.payments || []).filter(p => p.status === 'Paid' || p.status === 'Partially Paid');
                const financials = (0, payment_calculator_1.calculateMemberFinancials)(member, existingPayments, today);
                const todayStr = (0, payment_calculator_1.formatDate)(today);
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
            dueMembers.sort((a, b) => b.delayDays - a.delayDays);
            return { success: true, data: dueMembers };
        }
        catch (error) {
            console.error('Failed to calculate dues:', error);
            throw new common_1.InternalServerErrorException({ success: false, message: 'Failed to fetch due members' });
        }
    }
};
exports.FeesService = FeesService;
exports.FeesService = FeesService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(payment_entity_1.Payment)),
    __param(1, (0, typeorm_1.InjectRepository)(member_entity_1.Member)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository])
], FeesService);
//# sourceMappingURL=fees.service.js.map
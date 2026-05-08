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
                order: { date: 'DESC' }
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
            const member = await this.memberRepo.findOne({ where: { id: memberId, gymId: this.DEFAULT_GYM_ID } });
            if (!member)
                throw new common_1.NotFoundException({ success: false, message: 'Member not found' });
            const date = new Date().toISOString().split('T')[0];
            const nextDue = new Date();
            nextDue.setDate(nextDue.getDate() + 28);
            const nextDueDate = nextDue.toISOString().split('T')[0];
            const payment = this.paymentRepo.create({
                memberId,
                amount,
                method,
                date,
                nextDueDate,
                status: 'Paid',
                gymId: this.DEFAULT_GYM_ID
            });
            await this.paymentRepo.save(payment);
            member.lastPaymentDate = date;
            member.nextDueDate = nextDueDate;
            if (member.status !== 'Active') {
                member.status = 'Active';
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
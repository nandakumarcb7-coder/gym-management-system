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
exports.ReportsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const member_entity_1 = require("../members/entities/member.entity");
const payment_entity_1 = require("../fees/entities/payment.entity");
const payment_calculator_1 = require("../utils/payment-calculator");
let ReportsService = class ReportsService {
    memberRepo;
    paymentRepo;
    DEFAULT_GYM_ID = 1;
    constructor(memberRepo, paymentRepo) {
        this.memberRepo = memberRepo;
        this.paymentRepo = paymentRepo;
    }
    async getMembersReport(status) {
        try {
            const where = { gymId: this.DEFAULT_GYM_ID };
            if (status === 'deleted') {
                where.status = 'Deleted';
            }
            else if (status === 'active') {
                where.status = 'Active';
            }
            else {
                where.status = (0, typeorm_2.Not)('Deleted');
            }
            const members = await this.memberRepo.find({
                where,
                order: { joinDate: 'DESC' }
            });
            return { success: true, data: members };
        }
        catch (error) {
            console.error(error);
            throw new common_1.InternalServerErrorException({ success: false, message: 'Failed to generate members report' });
        }
    }
    async getRevenueReport(period, startDate, endDate) {
        try {
            const today = new Date();
            let rangeStart;
            let rangeEnd;
            if (period === 'last-month') {
                const d = new Date(today.getFullYear(), today.getMonth() - 1, 1);
                rangeStart = (0, payment_calculator_1.formatDate)(d);
                const lastDayOfLastMonth = new Date(today.getFullYear(), today.getMonth(), 0);
                rangeEnd = (0, payment_calculator_1.formatDate)(lastDayOfLastMonth);
            }
            else if (period === 'custom' && startDate && endDate) {
                rangeStart = startDate;
                rangeEnd = endDate;
            }
            else {
                const d = new Date(today.getFullYear(), today.getMonth(), 1);
                rangeStart = (0, payment_calculator_1.formatDate)(d);
                const lastDayOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);
                rangeEnd = (0, payment_calculator_1.formatDate)(lastDayOfMonth);
            }
            const payments = await this.paymentRepo.find({
                where: {
                    gymId: this.DEFAULT_GYM_ID,
                    status: (0, typeorm_2.In)(['Paid', 'Partially Paid']),
                    date: (0, typeorm_2.Between)(rangeStart, rangeEnd)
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
            const trendsMap = {};
            for (let i = 5; i >= 0; i--) {
                const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
                const monthLabel = d.toLocaleString('default', { month: 'short' }) + ' ' + d.getFullYear().toString().slice(-2);
                const monthQueryKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
                trendsMap[monthQueryKey] = { monthKey: monthLabel, revenue: 0 };
            }
            const allPayments = await this.paymentRepo.find({
                where: {
                    gymId: this.DEFAULT_GYM_ID,
                    status: (0, typeorm_2.In)(['Paid', 'Partially Paid'])
                }
            });
            allPayments.forEach(p => {
                if (!p.date)
                    return;
                const dateStr = typeof p.date === 'string' ? p.date : (0, payment_calculator_1.formatDate)(new Date(p.date));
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
        }
        catch (error) {
            console.error(error);
            throw new common_1.InternalServerErrorException({ success: false, message: 'Failed to generate revenue report' });
        }
    }
};
exports.ReportsService = ReportsService;
exports.ReportsService = ReportsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(member_entity_1.Member)),
    __param(1, (0, typeorm_1.InjectRepository)(payment_entity_1.Payment)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository])
], ReportsService);
//# sourceMappingURL=reports.service.js.map
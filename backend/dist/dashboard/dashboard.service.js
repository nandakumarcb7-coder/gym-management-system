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
exports.DashboardService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const member_entity_1 = require("../members/entities/member.entity");
const trainer_entity_1 = require("../trainers/entities/trainer.entity");
const payment_entity_1 = require("../fees/entities/payment.entity");
const product_entity_1 = require("../products/entities/product.entity");
const payment_calculator_1 = require("../utils/payment-calculator");
let DashboardService = class DashboardService {
    memberRepo;
    trainerRepo;
    paymentRepo;
    productRepo;
    DEFAULT_GYM_ID = 1;
    constructor(memberRepo, trainerRepo, paymentRepo, productRepo) {
        this.memberRepo = memberRepo;
        this.trainerRepo = trainerRepo;
        this.paymentRepo = paymentRepo;
        this.productRepo = productRepo;
    }
    async getSummaryStats() {
        try {
            const activeMembers = await this.memberRepo.count({ where: { gymId: this.DEFAULT_GYM_ID, status: 'Active' } });
            const totalTrainers = await this.trainerRepo.count({ where: { gymId: this.DEFAULT_GYM_ID } });
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const allActiveMembers = await this.memberRepo.find({
                where: { gymId: this.DEFAULT_GYM_ID, status: (0, typeorm_2.In)(['Active', 'Inactive']) },
                relations: ['payments']
            });
            let pendingDuesCount = 0;
            let pendingDuesAmount = 0;
            const feeDueMembers = [];
            for (const member of allActiveMembers) {
                const memberPayments = (member.payments || []).filter(p => p.status === 'Paid' || p.status === 'Partially Paid');
                const financials = (0, payment_calculator_1.calculateMemberFinancials)(member, memberPayments, today);
                const todayStr = (0, payment_calculator_1.formatDate)(today);
                if (financials.status !== 'Paid' && todayStr >= financials.dueDate) {
                    pendingDuesCount++;
                    pendingDuesAmount += financials.remainingDue;
                    feeDueMembers.push({
                        id: member.id,
                        name: member.name,
                        phone: member.phone,
                        plan: member.plan,
                        totalFee: financials.planAmount,
                        paidAmount: financials.totalPaid,
                        remainingDue: financials.remainingDue,
                        nextDueDate: financials.dueDate,
                        daysLate: financials.daysOverdue,
                        status: financials.status,
                        isRegistrationPending: financials.isRegistrationPending || false
                    });
                }
            }
            feeDueMembers.sort((a, b) => b.daysLate - a.daysLate);
            const now = new Date();
            const currentMonthStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
            const year = now.getFullYear();
            const month = now.getMonth();
            const startOfMonthStr = `${year}-${String(month + 1).padStart(2, '0')}-01`;
            const lastDay = new Date(year, month + 1, 0).getDate();
            const endOfMonthStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;
            const newMembers = await this.memberRepo.find({
                where: {
                    gymId: this.DEFAULT_GYM_ID,
                    joinDate: (0, typeorm_2.Between)(startOfMonthStr, endOfMonthStr)
                }
            });
            const newMembersThisMonth = newMembers.length;
            const registrationFeesCollectedThisMonth = newMembers.reduce((sum, m) => sum + (m.registrationFee ? Number(m.registrationFee) : 0), 0);
            const payments = await this.paymentRepo.find({
                where: { gymId: this.DEFAULT_GYM_ID },
                relations: ['member'],
                order: { date: 'DESC', id: 'DESC' }
            });
            const feeCollectedThisMonth = payments
                .filter(p => p.date && p.date.startsWith(currentMonthStr))
                .reduce((sum, p) => sum + Number(p.amount), 0);
            const products = await this.productRepo.find({ where: { gymId: this.DEFAULT_GYM_ID } });
            const supplementStockValue = products.reduce((sum, p) => sum + (p.stock * Number(p.price)), 0);
            const recentFees = payments.slice(0, 5).map(f => ({
                id: f.id,
                memberName: f.member ? f.member.name : 'Unknown',
                plan: f.member ? f.member.plan : 'N/A',
                paymentMethod: f.method,
                amount: f.amount,
                date: f.date,
                type: f.type
            }));
            return {
                success: true,
                data: {
                    activeMembers,
                    totalTrainers,
                    feeCollectedThisMonth,
                    pendingDues: { count: pendingDuesCount, amount: pendingDuesAmount },
                    supplementStockValue,
                    newMembersThisMonth,
                    registrationFeesCollectedThisMonth,
                    recentFees,
                    feeDueMembers
                }
            };
        }
        catch (error) {
            console.error('Dashboard Error:', error);
            throw new common_1.InternalServerErrorException({ success: false, message: 'Failed to fetch dashboard stats' });
        }
    }
    async getNotifications() {
        try {
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const threeDaysLater = new Date(today);
            threeDaysLater.setDate(today.getDate() + 3);
            const members = await this.memberRepo.find({
                where: { gymId: this.DEFAULT_GYM_ID, status: 'Active' },
                relations: ['payments']
            });
            const notifications = [];
            for (const m of members) {
                const memberPayments = (m.payments || []).filter(p => p.status === 'Paid' || p.status === 'Partially Paid');
                const financials = (0, payment_calculator_1.calculateMemberFinancials)(m, memberPayments, today);
                const dueDate = new Date(financials.dueDate);
                if (dueDate > today && dueDate <= threeDaysLater) {
                    const diffTime = dueDate.getTime() - today.getTime();
                    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                    let message = `${m.name} fee due in ${diffDays} days`;
                    if (diffDays === 1)
                        message = `${m.name} fee due tomorrow`;
                    notifications.push({
                        id: m.id,
                        memberId: m.id,
                        memberName: m.name,
                        message,
                        daysRemaining: diffDays,
                        dueDate: financials.dueDate,
                        status: financials.status,
                        remainingDue: financials.remainingDue,
                    });
                }
            }
            return { success: true, data: notifications };
        }
        catch (error) {
            throw new common_1.InternalServerErrorException({ success: false, message: 'Failed to fetch notifications' });
        }
    }
};
exports.DashboardService = DashboardService;
exports.DashboardService = DashboardService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(member_entity_1.Member)),
    __param(1, (0, typeorm_1.InjectRepository)(trainer_entity_1.Trainer)),
    __param(2, (0, typeorm_1.InjectRepository)(payment_entity_1.Payment)),
    __param(3, (0, typeorm_1.InjectRepository)(product_entity_1.Product)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], DashboardService);
//# sourceMappingURL=dashboard.service.js.map
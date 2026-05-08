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
            const todayStr = today.toISOString().split('T')[0];
            const dueMembers = await this.memberRepo.find({
                where: { gymId: this.DEFAULT_GYM_ID, status: 'Active' }
            });
            const pendingDuesList = dueMembers.filter(m => {
                let effectiveDueDate = m.nextDueDate;
                if (!effectiveDueDate) {
                    if (m.expiryDate) {
                        effectiveDueDate = m.expiryDate;
                    }
                    else if (m.joinDate) {
                        const d = new Date(m.joinDate);
                        d.setDate(d.getDate() + 28);
                        effectiveDueDate = d.toISOString().split('T')[0];
                    }
                }
                return effectiveDueDate && effectiveDueDate <= todayStr;
            });
            const pendingDuesCount = pendingDuesList.length;
            const currentMonthStr = new Date().toISOString().slice(0, 7);
            const payments = await this.paymentRepo.find({
                where: { gymId: this.DEFAULT_GYM_ID },
                relations: ['member'],
                order: { date: 'DESC' }
            });
            const feeCollectedThisMonth = payments
                .filter(p => p.date && p.date.startsWith(currentMonthStr))
                .reduce((sum, p) => sum + Number(p.amount), 0);
            const products = await this.productRepo.find({ where: { gymId: this.DEFAULT_GYM_ID } });
            const supplementStockValue = products.reduce((sum, p) => sum + (p.stock * Number(p.price)), 0);
            const newMembersThisMonth = await this.memberRepo.count({
                where: { gymId: this.DEFAULT_GYM_ID }
            });
            const recentFees = payments.slice(0, 5).map(f => ({
                id: f.id,
                memberName: f.member ? f.member.name : 'Unknown',
                plan: f.member ? f.member.plan : 'N/A',
                paymentMethod: f.method,
                amount: f.amount,
                date: f.date
            }));
            const feeDueMembers = pendingDuesList.map(m => {
                let effectiveDueDate = m.nextDueDate;
                if (!effectiveDueDate) {
                    if (m.expiryDate)
                        effectiveDueDate = m.expiryDate;
                    else if (m.joinDate) {
                        const d = new Date(m.joinDate);
                        d.setDate(d.getDate() + 28);
                        effectiveDueDate = d.toISOString().split('T')[0];
                    }
                }
                const dueDate = new Date(effectiveDueDate);
                const diffTime = Math.abs(today.getTime() - dueDate.getTime());
                const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                return {
                    id: m.id,
                    name: m.name,
                    phone: m.phone,
                    plan: m.plan,
                    nextDueDate: effectiveDueDate,
                    daysLate: effectiveDueDate === todayStr ? 0 : diffDays
                };
            });
            return {
                success: true,
                data: {
                    activeMembers,
                    totalTrainers,
                    feeCollectedThisMonth,
                    pendingDues: { count: pendingDuesCount, amount: pendingDuesCount * 500 },
                    supplementStockValue,
                    newMembersThisMonth,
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
                where: { gymId: this.DEFAULT_GYM_ID, status: 'Active' }
            });
            const notifications = members
                .filter(m => {
                let effectiveDueDate = m.nextDueDate || m.expiryDate;
                if (!effectiveDueDate && m.joinDate) {
                    const d = new Date(m.joinDate);
                    d.setDate(d.getDate() + 28);
                    effectiveDueDate = d.toISOString().split('T')[0];
                }
                if (!effectiveDueDate)
                    return false;
                const dueDate = new Date(effectiveDueDate);
                return dueDate > today && dueDate <= threeDaysLater;
            })
                .map(m => {
                let effectiveDueDate = m.nextDueDate || m.expiryDate;
                if (!effectiveDueDate && m.joinDate) {
                    const d = new Date(m.joinDate);
                    d.setDate(d.getDate() + 28);
                    effectiveDueDate = d.toISOString().split('T')[0];
                }
                const dueDate = new Date(effectiveDueDate);
                const diffTime = dueDate.getTime() - today.getTime();
                const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                let message = `${m.name} fee due in ${diffDays} days`;
                if (diffDays === 1)
                    message = `${m.name} fee due tomorrow`;
                return {
                    id: m.id,
                    memberId: m.id,
                    memberName: m.name,
                    message,
                    daysRemaining: diffDays,
                    dueDate: effectiveDueDate
                };
            });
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
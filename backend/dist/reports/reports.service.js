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
const plan_config_1 = require("../utils/plan-config");
let ReportsService = class ReportsService {
    memberRepo;
    paymentRepo;
    DEFAULT_GYM_ID = 1;
    constructor(memberRepo, paymentRepo) {
        this.memberRepo = memberRepo;
        this.paymentRepo = paymentRepo;
    }
    getDateRange(filter, startDate, endDate) {
        const today = new Date();
        let start;
        let end = new Date();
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
                }
                else {
                    start = new Date(today.getFullYear(), today.getMonth(), 1);
                }
                break;
            default:
                start = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);
                break;
        }
        start.setHours(0, 0, 0, 0);
        end.setHours(23, 59, 59, 999);
        return {
            startStr: start.toISOString().split('T')[0],
            endStr: end.toISOString().split('T')[0],
        };
    }
    async getMemberJoins(filter, startDate, endDate) {
        try {
            const { startStr, endStr } = this.getDateRange(filter, startDate, endDate);
            const joinedMembers = await this.memberRepo.find({
                where: {
                    gymId: this.DEFAULT_GYM_ID,
                    joinDate: (0, typeorm_2.Between)(startStr, endStr),
                },
                order: { joinDate: 'DESC' },
            });
            const totalActive = await this.memberRepo.count({
                where: { gymId: this.DEFAULT_GYM_ID, status: 'Active' },
            });
            const totalExpired = await this.memberRepo.count({
                where: { gymId: this.DEFAULT_GYM_ID, status: 'Expired' },
            });
            const allMembers = await this.memberRepo.find({
                where: { gymId: this.DEFAULT_GYM_ID },
            });
            const trendsMap = {};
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
        }
        catch (error) {
            console.error(error);
            throw new common_1.InternalServerErrorException({ success: false, message: 'Failed to generate member joins report' });
        }
    }
    async getFeesReport(filter, startDate, endDate) {
        try {
            const { startStr, endStr } = this.getDateRange(filter, startDate, endDate);
            const payments = await this.paymentRepo.find({
                where: {
                    gymId: this.DEFAULT_GYM_ID,
                    date: (0, typeorm_2.Between)(startStr, endStr),
                },
                relations: ['member'],
                order: { date: 'DESC' },
            });
            const totalCollected = payments.reduce((sum, p) => sum + Number(p.amount), 0);
            const overdueData = await this.getOverdueReport();
            const totalPending = overdueData.summary.totalPending;
            const allPayments = await this.paymentRepo.find({
                where: { gymId: this.DEFAULT_GYM_ID },
            });
            const trendsMap = {};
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
        }
        catch (error) {
            console.error(error);
            throw new common_1.InternalServerErrorException({ success: false, message: 'Failed to generate fees report' });
        }
    }
    async getOverdueReport() {
        try {
            const today = new Date();
            const thresholdDate = new Date();
            thresholdDate.setDate(today.getDate() - plan_config_1.OVERDUE_THRESHOLD_DAYS);
            const thresholdDateString = thresholdDate.toISOString().split('T')[0];
            const members = await this.memberRepo.find({
                where: {
                    gymId: this.DEFAULT_GYM_ID,
                    nextDueDate: (0, typeorm_2.LessThan)(thresholdDateString),
                    status: 'Active',
                },
            });
            let totalPending = 0;
            let totalDelayDays = 0;
            const overdueData = members.map((member) => {
                const nextDue = new Date(member.nextDueDate);
                const delayDays = Math.floor((today.getTime() - nextDue.getTime()) / (1000 * 3600 * 24));
                const planKey = member.plan || 'Monthly';
                const config = plan_config_1.PLAN_CONFIG[planKey] || plan_config_1.PLAN_CONFIG['Monthly'];
                const missedBillingCycles = Math.ceil(delayDays / config.durationDays) || 1;
                const pendingAmount = missedBillingCycles * config.price;
                totalPending += pendingAmount;
                totalDelayDays += delayDays;
                let riskLevel = 'Low';
                if (delayDays > 14)
                    riskLevel = 'High';
                else if (delayDays > 7)
                    riskLevel = 'Medium';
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
        }
        catch (error) {
            console.error(error);
            throw new common_1.InternalServerErrorException({ success: false, message: 'Failed to generate overdue report' });
        }
    }
    async getGrowthAnalytics() {
        try {
            const today = new Date();
            const currentMonthStart = new Date(today.getFullYear(), today.getMonth(), 1);
            const currentMonthEnd = new Date(today.getFullYear(), today.getMonth() + 1, 0, 23, 59, 59, 999);
            const prevMonthStart = new Date(today.getFullYear(), today.getMonth() - 1, 1);
            const prevMonthEnd = new Date(today.getFullYear(), today.getMonth(), 0, 23, 59, 59, 999);
            const currentStartStr = currentMonthStart.toISOString().split('T')[0];
            const currentEndStr = currentMonthEnd.toISOString().split('T')[0];
            const prevStartStr = prevMonthStart.toISOString().split('T')[0];
            const prevEndStr = prevMonthEnd.toISOString().split('T')[0];
            const currentJoins = await this.memberRepo.count({
                where: { gymId: this.DEFAULT_GYM_ID, joinDate: (0, typeorm_2.Between)(currentStartStr, currentEndStr) },
            });
            const prevJoins = await this.memberRepo.count({
                where: { gymId: this.DEFAULT_GYM_ID, joinDate: (0, typeorm_2.Between)(prevStartStr, prevEndStr) },
            });
            const currentPayments = await this.paymentRepo.find({
                where: { gymId: this.DEFAULT_GYM_ID, date: (0, typeorm_2.Between)(currentStartStr, currentEndStr) },
            });
            const prevPayments = await this.paymentRepo.find({
                where: { gymId: this.DEFAULT_GYM_ID, date: (0, typeorm_2.Between)(prevStartStr, prevEndStr) },
            });
            const currentRev = currentPayments.reduce((sum, p) => sum + Number(p.amount), 0);
            const prevRev = prevPayments.reduce((sum, p) => sum + Number(p.amount), 0);
            const totalMembers = await this.memberRepo.count({ where: { gymId: this.DEFAULT_GYM_ID } });
            const currentExpired = await this.memberRepo.count({
                where: { gymId: this.DEFAULT_GYM_ID, status: 'Expired' },
            });
            const memberGrowthPct = prevJoins > 0 ? Math.round(((currentJoins - prevJoins) / prevJoins) * 100) : (currentJoins > 0 ? 100 : 0);
            const revenueGrowthPct = prevRev > 0 ? Math.round(((currentRev - prevRev) / prevRev) * 100) : (currentRev > 0 ? 100 : 0);
            const memberLossPct = totalMembers > 0 ? Math.round((currentExpired / totalMembers) * 100) : 0;
            const trendsMap = {};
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
        }
        catch (error) {
            console.error(error);
            throw new common_1.InternalServerErrorException({ success: false, message: 'Failed to generate growth report' });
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
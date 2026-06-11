import { Repository } from 'typeorm';
import { Member } from '../members/entities/member.entity';
import { Payment } from '../fees/entities/payment.entity';
export declare class ReportsService {
    private readonly memberRepo;
    private readonly paymentRepo;
    private readonly DEFAULT_GYM_ID;
    constructor(memberRepo: Repository<Member>, paymentRepo: Repository<Payment>);
    private getDateRange;
    getMemberJoins(filter: string, startDate?: string, endDate?: string): Promise<{
        success: boolean;
        summary: {
            totalNew: number;
            active: number;
            expired: number;
        };
        trends: {
            month: string;
            count: number;
        }[];
        data: {
            id: number;
            name: string;
            joinDate: string;
            plan: string;
            status: string;
        }[];
    }>;
    getFeesReport(filter: string, startDate?: string, endDate?: string): Promise<{
        success: boolean;
        summary: {
            totalCollected: number;
            totalPending: number;
        };
        trends: {
            month: string;
            revenue: number;
        }[];
        data: {
            id: number;
            name: string;
            paymentDate: string;
            amount: number;
            method: string;
            status: string;
        }[];
    }>;
    getOverdueReport(): Promise<{
        success: boolean;
        summary: {
            count: number;
            totalPending: number;
            avgDelayDays: number;
        };
        data: {
            id: number;
            name: string;
            dueDate: string;
            delayDays: number;
            pendingAmount: number;
            riskLevel: "Low" | "Medium" | "High";
        }[];
    }>;
    getGrowthAnalytics(): Promise<{
        success: boolean;
        metrics: {
            memberGrowthPct: number;
            revenueGrowthPct: number;
            memberLossPct: number;
            expiredCount: number;
        };
        trends: {
            month: string;
            members: number;
            revenue: number;
        }[];
    }>;
}

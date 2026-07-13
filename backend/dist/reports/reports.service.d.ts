import { Repository } from 'typeorm';
import { Member } from '../members/entities/member.entity';
import { Payment } from '../fees/entities/payment.entity';
export declare class ReportsService {
    private readonly memberRepo;
    private readonly paymentRepo;
    private readonly DEFAULT_GYM_ID;
    constructor(memberRepo: Repository<Member>, paymentRepo: Repository<Payment>);
    getMembersReport(status?: string): Promise<{
        success: boolean;
        data: Member[];
    }>;
    getRevenueReport(period?: string, startDate?: string, endDate?: string): Promise<{
        success: boolean;
        period: string;
        rangeStart: string;
        rangeEnd: string;
        summary: {
            cash: number;
            upi: number;
            card: number;
            bank: number;
            totalRevenue: number;
        };
        trends: {
            monthQueryKey: string;
            month: string;
            revenue: number;
        }[];
        data: {
            id: number;
            memberId: number | null;
            name: string;
            phone: string;
            paymentDate: string;
            amount: number;
            method: string;
            status: string;
        }[];
    }>;
}

import { ReportsService } from './reports.service';
export declare class ReportsController {
    private readonly reportsService;
    constructor(reportsService: ReportsService);
    getMembersReport(status?: string): Promise<{
        success: boolean;
        data: import("../members/entities/member.entity").Member[];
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

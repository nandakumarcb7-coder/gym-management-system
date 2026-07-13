import { DashboardService } from './dashboard.service';
export declare class DashboardController {
    private readonly dashboardService;
    constructor(dashboardService: DashboardService);
    getSummaryStats(): Promise<{
        success: boolean;
        data: {
            activeMembers: number;
            totalTrainers: number;
            feeCollectedThisMonth: number;
            pendingDues: {
                count: number;
                amount: number;
            };
            supplementStockValue: number;
            newMembersThisMonth: number;
            registrationFeesCollectedThisMonth: number;
            recentFees: {
                id: number;
                memberName: string;
                plan: string;
                paymentMethod: string;
                amount: number;
                date: string;
                type: string;
            }[];
            feeDueMembers: any[];
        };
    }>;
    getNotifications(): Promise<{
        success: boolean;
        data: any[];
    }>;
}

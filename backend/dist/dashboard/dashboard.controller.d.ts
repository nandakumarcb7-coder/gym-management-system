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
            recentFees: {
                id: number;
                memberName: string;
                plan: string;
                paymentMethod: string;
                amount: number;
                date: string;
            }[];
            feeDueMembers: {
                id: number;
                name: string;
                phone: string;
                plan: string;
                nextDueDate: string;
                daysLate: number;
            }[];
        };
    }>;
    getNotifications(): Promise<{
        success: boolean;
        data: {
            id: number;
            memberId: number;
            memberName: string;
            message: string;
            daysRemaining: number;
            dueDate: string;
        }[];
    }>;
}

import { Repository } from 'typeorm';
import { Member } from '../members/entities/member.entity';
import { Trainer } from '../trainers/entities/trainer.entity';
import { Payment } from '../fees/entities/payment.entity';
import { Product } from '../products/entities/product.entity';
export declare class DashboardService {
    private readonly memberRepo;
    private readonly trainerRepo;
    private readonly paymentRepo;
    private readonly productRepo;
    private readonly DEFAULT_GYM_ID;
    constructor(memberRepo: Repository<Member>, trainerRepo: Repository<Trainer>, paymentRepo: Repository<Payment>, productRepo: Repository<Product>);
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

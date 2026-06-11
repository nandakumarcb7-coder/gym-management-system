import { Repository } from 'typeorm';
import { Member } from './entities/member.entity';
export declare class MembersService {
    private readonly memberRepo;
    private readonly DEFAULT_GYM_ID;
    constructor(memberRepo: Repository<Member>);
    findAll(query?: {
        search?: string;
        sort?: string;
    }): Promise<{
        success: boolean;
        data: Member[];
    }>;
    findOne(id: number): Promise<{
        success: boolean;
        data: Member;
    }>;
    create(createMemberDto: Partial<Member>): Promise<{
        success: boolean;
        data: Member;
        message: string;
    }>;
    update(id: number, updateMemberDto: Partial<Member>): Promise<{
        success: boolean;
        data: Member | null;
        message: string;
    }>;
    remove(id: number): Promise<{
        success: boolean;
        message: string;
    }>;
    getOverdueMembers(): Promise<{
        success: boolean;
        data: {
            delayDays: number;
            missedBillingCycles: number;
            totalPendingAmount: number;
            overdueSinceDate: string;
            id: number;
            name: string;
            gender: string;
            age: number;
            phone: string;
            email: string;
            address: string;
            plan: string;
            joinDate: string;
            expiryDate: string;
            status: string;
            lastPaymentDate: string;
            nextDueDate: string;
            gymId: number;
            createdAt: Date;
            gym: import("../core/entities/gym.entity").Gym;
            payments: import("../fees/entities/payment.entity").Payment[];
        }[];
    }>;
    getMemberDetails(id: number): Promise<{
        success: boolean;
        data: {
            financialSummary: {
                totalPaid: number;
                totalPending: number;
                missedBillingCycles: number;
            };
            dueHistory: any[];
            id: number;
            name: string;
            gender: string;
            age: number;
            phone: string;
            email: string;
            address: string;
            plan: string;
            joinDate: string;
            expiryDate: string;
            status: string;
            lastPaymentDate: string;
            nextDueDate: string;
            gymId: number;
            createdAt: Date;
            gym: import("../core/entities/gym.entity").Gym;
            payments: import("../fees/entities/payment.entity").Payment[];
        };
    }>;
}

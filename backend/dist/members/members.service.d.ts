import { Repository } from 'typeorm';
import { Member } from './entities/member.entity';
import { Payment } from '../fees/entities/payment.entity';
export declare class MembersService {
    private readonly memberRepo;
    private readonly paymentRepo;
    private readonly DEFAULT_GYM_ID;
    constructor(memberRepo: Repository<Member>, paymentRepo: Repository<Payment>);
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
    create(createMemberDto: Partial<Member> & {
        isPaid?: boolean;
    }): Promise<{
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
        data: any[];
    }>;
    getMemberDetails(id: number): Promise<{
        success: boolean;
        data: {
            financialSummary: {
                planAmount: number;
                totalPaid: number;
                totalPending: number;
                currentStatus: "Paid" | "Partially Paid" | "Unpaid";
                cycleStart: string;
                cycleEnd: string;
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
            monthlyAmount: number;
            registrationFee: number;
            nextDueDate: string;
            gymId: number;
            createdAt: Date;
            gym: import("../core/entities/gym.entity").Gym;
            payments: Payment[];
        };
    }>;
}

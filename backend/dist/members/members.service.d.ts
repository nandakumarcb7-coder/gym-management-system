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
        data?: undefined;
    } | {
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
            gym: import("../core/entities/gym.entity").Gym;
            payments: import("../fees/entities/payment.entity").Payment[];
            attendances: import("../attendance/entities/attendance.entity").Attendance[];
        }[];
        message?: undefined;
    } | {
        success: boolean;
        data: {
            financialSummary: {
                totalPaid: number;
                totalPending: number;
                missedBillingCycles: number;
            };
            dueHistory: never[];
            id?: number | undefined;
            name?: string | undefined;
            gender?: string | undefined;
            age?: number | undefined;
            phone?: string | undefined;
            email?: string | undefined;
            address?: string | undefined;
            plan?: string | undefined;
            joinDate?: string | undefined;
            expiryDate?: string | undefined;
            status?: string | undefined;
            lastPaymentDate?: string | undefined;
            nextDueDate?: string | undefined;
            gymId?: number | undefined;
            gym?: import("../core/entities/gym.entity").Gym | undefined;
            payments?: import("../fees/entities/payment.entity").Payment[] | undefined;
            attendances?: import("../attendance/entities/attendance.entity").Attendance[] | undefined;
        };
        message?: undefined;
    }>;
}

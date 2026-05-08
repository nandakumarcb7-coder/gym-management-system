import { MembersService } from './members.service';
import { Member } from './entities/member.entity';
export declare class MembersController {
    private readonly membersService;
    constructor(membersService: MembersService);
    findAll(search?: string, sort?: string): Promise<{
        success: boolean;
        data: Member[];
    }>;
    getOverdueMembers(): any;
    getMemberDetails(id: string): any;
    findOne(id: string): Promise<{
        success: boolean;
        data: Member;
    }>;
    create(createMemberDto: Partial<Member>): Promise<{
        success: boolean;
        data: Member;
        message: string;
    }>;
    update(id: string, updateMemberDto: Partial<Member>): Promise<{
        success: boolean;
        data: Member | null;
        message: string;
    }>;
    remove(id: string): Promise<{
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

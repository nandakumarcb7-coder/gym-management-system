import { MembersService } from './members.service';
import { Member } from './entities/member.entity';
export declare class MembersController {
    private readonly membersService;
    constructor(membersService: MembersService);
    findAll(search?: string, sort?: string): Promise<{
        success: boolean;
        data: Member[];
    }>;
    getOverdueMembers(): Promise<{
        success: boolean;
        data: any[];
    }>;
    getMemberDetails(id: string): Promise<{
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
            payments: import("../fees/entities/payment.entity").Payment[];
        };
    }>;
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
    }>;
}

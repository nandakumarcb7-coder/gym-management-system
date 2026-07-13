import { Member } from '../members/entities/member.entity';
import { Payment } from '../fees/entities/payment.entity';
export interface MemberFinancials {
    planAmount: number;
    totalPaid: number;
    remainingDue: number;
    status: 'Paid' | 'Partially Paid' | 'Unpaid';
    dueDate: string;
    daysOverdue: number;
    cycleStart: string;
    cycleEnd: string;
    isRegistrationPending?: boolean;
}
export declare function formatDate(d: Date): string;
export declare function calculateMemberFinancials(member: Member, payments: Payment[], today: Date): MemberFinancials;

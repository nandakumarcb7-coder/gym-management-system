import { Gym } from '../../core/entities/gym.entity';
import { Payment } from '../../fees/entities/payment.entity';
export declare class Member {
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
    gym: Gym;
    payments: Payment[];
}

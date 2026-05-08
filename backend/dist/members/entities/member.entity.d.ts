import { Gym } from '../../core/entities/gym.entity';
import { Payment } from '../../fees/entities/payment.entity';
import { Attendance } from '../../attendance/entities/attendance.entity';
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
    nextDueDate: string;
    gymId: number;
    gym: Gym;
    payments: Payment[];
    attendances: Attendance[];
}

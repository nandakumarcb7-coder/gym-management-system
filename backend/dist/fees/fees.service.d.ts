import { Repository } from 'typeorm';
import { Payment } from './entities/payment.entity';
import { Member } from '../members/entities/member.entity';
export declare class FeesService {
    private readonly paymentRepo;
    private readonly memberRepo;
    private readonly DEFAULT_GYM_ID;
    constructor(paymentRepo: Repository<Payment>, memberRepo: Repository<Member>);
    findAll(): Promise<{
        success: boolean;
        data: Payment[];
    }>;
    findOne(id: number): Promise<{
        success: boolean;
        data: Payment;
    }>;
    create(createPaymentDto: Partial<Payment>): Promise<{
        success: boolean;
        data: Payment;
        message: string;
    }>;
    update(id: number, updatePaymentDto: Partial<Payment>): Promise<{
        success: boolean;
        data: Payment | null;
        message: string;
    }>;
    remove(id: number): Promise<{
        success: boolean;
        message: string;
    }>;
    markAsPaid(memberId: number, amount: number, method: string): Promise<{
        success: boolean;
        data: any;
        message: string;
    }>;
    getDueMembers(): Promise<{
        success: boolean;
        data: any[];
    }>;
}

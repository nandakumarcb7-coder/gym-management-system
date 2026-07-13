import { FeesService } from './fees.service';
import { Payment } from './entities/payment.entity';
export declare class FeesController {
    private readonly feesService;
    constructor(feesService: FeesService);
    findAll(): Promise<{
        success: boolean;
        data: Payment[];
    }>;
    getDues(): Promise<{
        success: boolean;
        data: any[];
    }>;
    findOne(id: string): Promise<{
        success: boolean;
        data: Payment;
    }>;
    create(createPaymentDto: Partial<Payment>): Promise<{
        success: boolean;
        data: Payment;
        message: string;
    }>;
    markPaid(data: {
        memberId: number;
        amount: number;
        method: string;
    }): Promise<{
        success: boolean;
        data: any;
        message: string;
    }>;
    update(id: string, updatePaymentDto: Partial<Payment>): Promise<{
        success: boolean;
        data: Payment | null;
        message: string;
    }>;
    remove(id: string): Promise<{
        success: boolean;
        message: string;
    }>;
}

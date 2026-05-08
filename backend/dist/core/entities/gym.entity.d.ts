import { User } from '../../auth/entities/user.entity';
import { Member } from '../../members/entities/member.entity';
import { Trainer } from '../../trainers/entities/trainer.entity';
import { Payment } from '../../fees/entities/payment.entity';
import { Product } from '../../products/entities/product.entity';
import { Attendance } from '../../attendance/entities/attendance.entity';
export declare class Gym {
    id: number;
    name: string;
    users: User[];
    members: Member[];
    trainers: Trainer[];
    payments: Payment[];
    products: Product[];
    attendances: Attendance[];
}

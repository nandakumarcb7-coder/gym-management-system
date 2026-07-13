import { Gym } from '../../core/entities/gym.entity';
import { Member } from '../../members/entities/member.entity';
export declare class Payment {
    id: number;
    amount: number;
    method: string;
    date: string;
    nextDueDate: string;
    expectedAmount: number;
    status: string;
    type: string;
    memberId: number;
    member: Member;
    gymId: number;
    gym: Gym;
}

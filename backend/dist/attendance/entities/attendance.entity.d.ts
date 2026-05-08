import { Gym } from '../../core/entities/gym.entity';
import { Member } from '../../members/entities/member.entity';
export declare class Attendance {
    id: number;
    date: string;
    status: string;
    memberId: number;
    member: Member;
    gymId: number;
    gym: Gym;
}

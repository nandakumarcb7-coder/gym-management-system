import { Gym } from '../../core/entities/gym.entity';
export declare class Trainer {
    id: number;
    name: string;
    gender: string;
    age: number;
    phone: string;
    email: string;
    specialty: string;
    profilePhoto: string;
    gymId: number;
    gym: Gym;
}

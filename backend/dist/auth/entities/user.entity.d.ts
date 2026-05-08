import { Gym } from '../../core/entities/gym.entity';
export declare class User {
    id: number;
    username: string;
    password: string;
    gymId: number;
    gym: Gym;
    hashPassword(): Promise<void>;
}

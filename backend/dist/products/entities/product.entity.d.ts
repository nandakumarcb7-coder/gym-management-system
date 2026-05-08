import { Gym } from '../../core/entities/gym.entity';
export declare class Product {
    id: number;
    name: string;
    price: number;
    stock: number;
    gymId: number;
    gym: Gym;
}

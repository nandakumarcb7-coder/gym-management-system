import { Repository } from 'typeorm';
import { Trainer } from './entities/trainer.entity';
export declare class TrainersService {
    private readonly trainerRepo;
    private readonly DEFAULT_GYM_ID;
    constructor(trainerRepo: Repository<Trainer>);
    findAll(): Promise<{
        success: boolean;
        data: Trainer[];
    }>;
    findOne(id: number): Promise<{
        success: boolean;
        data: Trainer;
    }>;
    create(createTrainerDto: Partial<Trainer>): Promise<{
        success: boolean;
        data: Trainer;
        message: string;
    }>;
    update(id: number, updateTrainerDto: Partial<Trainer>): Promise<{
        success: boolean;
        data: Trainer | null;
        message: string;
    }>;
    remove(id: number): Promise<{
        success: boolean;
        message: string;
    }>;
}

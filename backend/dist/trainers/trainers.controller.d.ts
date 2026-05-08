import { TrainersService } from './trainers.service';
import { Trainer } from './entities/trainer.entity';
export declare class TrainersController {
    private readonly trainersService;
    constructor(trainersService: TrainersService);
    findAll(): Promise<{
        success: boolean;
        data: Trainer[];
    }>;
    findOne(id: string): Promise<{
        success: boolean;
        data: Trainer;
    }>;
    create(createTrainerDto: Partial<Trainer>): Promise<{
        success: boolean;
        data: Trainer;
        message: string;
    }>;
    update(id: string, updateTrainerDto: Partial<Trainer>): Promise<{
        success: boolean;
        data: Trainer | null;
        message: string;
    }>;
    remove(id: string): Promise<{
        success: boolean;
        message: string;
    }>;
}

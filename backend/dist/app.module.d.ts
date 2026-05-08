import { OnModuleInit } from '@nestjs/common';
import { Repository } from 'typeorm';
import { Gym } from './core/entities/gym.entity';
export declare class AppModule implements OnModuleInit {
    private readonly gymRepo;
    constructor(gymRepo: Repository<Gym>);
    onModuleInit(): Promise<void>;
}

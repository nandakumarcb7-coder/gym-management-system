import { OnModuleInit } from '@nestjs/common';
import { Repository } from 'typeorm';
import { Gym } from './core/entities/gym.entity';
import { User } from './auth/entities/user.entity';
export declare class AppModule implements OnModuleInit {
    private readonly gymRepo;
    private readonly userRepo;
    constructor(gymRepo: Repository<Gym>, userRepo: Repository<User>);
    onModuleInit(): Promise<void>;
}

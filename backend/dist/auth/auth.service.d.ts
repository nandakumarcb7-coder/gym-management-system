import { JwtService } from '@nestjs/jwt';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
export declare class AuthService {
    private jwtService;
    private userRepo;
    constructor(jwtService: JwtService, userRepo: Repository<User>);
    login(loginDto: any): Promise<{
        success: boolean;
        data: {
            token: string;
            user: {
                name: string;
                email: string;
            };
        };
        message: string;
    }>;
}

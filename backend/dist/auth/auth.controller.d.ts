import { AuthService } from './auth.service';
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
    login(loginDto: Record<string, any>): Promise<{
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

import { AuthService } from './auth.service';
import { LoginDto, AuthResponseDto } from './auth.dto';
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
    login(dto: LoginDto): Promise<AuthResponseDto>;
}

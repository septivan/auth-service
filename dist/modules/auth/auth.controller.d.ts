import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RevokeTokenDto, RevokeUserDto } from './dto/revoke.dto';
import { UsersService } from '../users/users.service';
import { Request } from 'express';
export declare class AuthController {
    private authService;
    private usersService;
    constructor(authService: AuthService, usersService: UsersService);
    login(body: LoginDto): Promise<{
        accessToken: string;
        tokenType: string;
        expiresIn: number;
        jti: any;
    }>;
    refresh(): Promise<{
        message: string;
    }>;
    revokeToken(dto: RevokeTokenDto): Promise<import("../../entities/token_blacklist.entity").TokenBlacklist>;
    revokeUser(dto: RevokeUserDto): Promise<import("../../entities/token_blacklist.entity").TokenBlacklist>;
    validate(tokenBody: string, authHeader: string, req: Request): Promise<{
        valid: boolean;
        claims: any;
    }>;
}

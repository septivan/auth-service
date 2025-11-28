import { Repository } from 'typeorm';
import { User } from '../../entities/user.entity';
import { TokenBlacklist } from '../../entities/token_blacklist.entity';
export declare class AuthService {
    private usersRepo;
    private blacklistRepo;
    private readonly logger;
    private jwtSecret;
    private saltRounds;
    constructor(usersRepo: Repository<User>, blacklistRepo: Repository<TokenBlacklist>);
    validateUser(email: string, password: string): Promise<User>;
    login(user: User): Promise<{
        accessToken: string;
        tokenType: string;
        expiresIn: number;
        jti: any;
    }>;
    revokeToken(jti: string, userId: string, reason?: string, expiresAt?: Date): Promise<TokenBlacklist>;
    revokeUser(userId: string, reason?: string): Promise<TokenBlacklist>;
    isTokenRevoked(jti: string | null, userId: string | null): Promise<boolean>;
    validateToken(token: string): Promise<any>;
}

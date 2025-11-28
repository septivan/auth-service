import { Injectable, UnauthorizedException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import * as jwt from 'jsonwebtoken';
import { User } from '../../entities/user.entity';
import { TokenBlacklist } from '../../entities/token_blacklist.entity';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);
  private jwtSecret = process.env.JWT_SECRET;
  private saltRounds = parseInt(process.env.BCRYPT_SALT, 10);
  private accessTokenSeconds = parseInt(process.env.JWT_ACCESS_SECONDS, 10);

  constructor(
    @InjectRepository(User) private usersRepo: Repository<User>,
    @InjectRepository(TokenBlacklist) private blacklistRepo: Repository<TokenBlacklist>,
  ) {}

  async validateUser(email: string, password: string) {
    const user = await this.usersRepo.findOne({ where: { email } });
    if (!user || !user.password_hash) return null;
    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) return null;
    if (!user.active) return null;
    return user;
  }

  async login(user: User) {
    const jti = uuidv4();
    const payload = { sub: user.id, email: user.email, role: user.role, jti };
    const expiresIn = this.accessTokenSeconds;
    const token = jwt.sign(payload, this.jwtSecret, { algorithm: 'HS256', expiresIn });
    return { accessToken: token, tokenType: 'Bearer', expiresIn, jti };
  }

  async revokeToken(jti: string, userId: string, reason?: string, expiresAt?: Date) {
    const record = this.blacklistRepo.create({ token_jti: jti, user_id: userId, reason: reason || null, expires_at: expiresAt || null });
    return this.blacklistRepo.save(record);
  }

  async revokeUser(userId: string, reason?: string) {
    const user = await this.usersRepo.findOne({ where: { id: userId } });
    if (!user) return null;
    user.active = false;
    await this.usersRepo.save(user);
    const pattern = `user:${userId}`;
    const record = this.blacklistRepo.create({ token_jti: pattern, user_id: userId, reason: reason || 'user_revoke' });
    return this.blacklistRepo.save(record);
  }

  async isTokenRevoked(jti: string | null, userId: string | null) {
    if (!jti && !userId) return false;
    if (jti) {
      const byJti = await this.blacklistRepo.findOne({ where: { token_jti: jti } });
      if (byJti) return true;
    }
    if (userId) {
      const byUser = await this.blacklistRepo.findOne({ where: { token_jti: `user:${userId}` } });
      if (byUser) return true;
    }
    return false;
  }

  async validateToken(token: string) {
    try {
      const decoded = jwt.verify(token, this.jwtSecret, { algorithms: ['HS256'] }) as any;
      const jti = decoded.jti || null;
      const userId = decoded.sub || null;
      const revoked = await this.isTokenRevoked(jti, userId);
      if (revoked) throw new UnauthorizedException('Token revoked');
      return decoded;
    } catch (err) {
      this.logger.debug('Token validation failed', err as any);
      throw new UnauthorizedException('Invalid token');
    }
  }

  /**
   * Create a new access token based on decoded old token.
   * Blacklist the old token jti to prevent reuse (set expires_at to old token expiry if available).
   */
  async refreshAccessTokenFromDecoded(decoded: any) {
    if (!decoded || !decoded.sub) throw new UnauthorizedException('Invalid token payload');
    const oldJti: string | null = decoded.jti || null;
    const userId: string = decoded.sub;

    // Check revoked status first
    const alreadyRevoked = await this.isTokenRevoked(oldJti, userId);
    if (alreadyRevoked) throw new UnauthorizedException('Token revoked');

    // Optionally check user active
    const user = await this.usersRepo.findOne({ where: { id: userId } });
    if (!user || !user.active) throw new UnauthorizedException('User inactive or not found');

    // Blacklist old jti so it cannot be reused
    let expiresAt: Date | null = null;
    if (decoded.exp) {
      // decoded.exp is epoch seconds
      expiresAt = new Date(decoded.exp * 1000);
    }
    if (oldJti) {
      await this.blacklistRepo.save(this.blacklistRepo.create({
        token_jti: oldJti,
        user_id: userId,
        reason: 'rotated_on_refresh',
        expires_at: expiresAt,
      }));
    }

    // Issue new token
    const newJti = uuidv4();
    const payload = { sub: user.id, email: user.email, role: user.role, jti: newJti };
    const expiresIn = this.accessTokenSeconds;
    const token = jwt.sign(payload, this.jwtSecret, { algorithm: 'HS256', expiresIn });
    return { accessToken: token, tokenType: 'Bearer', expiresIn, jti: newJti };
  }

  /**
   * Public refresh by token string (verifies then refreshes).
   */
  async refreshToken(token: string) {
    // verify first (this will throw if invalid or revoked)
    const decoded = jwt.verify(token, this.jwtSecret, { algorithms: ['HS256'], ignoreExpiration: false }) as any;
    return this.refreshAccessTokenFromDecoded(decoded);
  }
}

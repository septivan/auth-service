import { Body, Controller, Post, Req, UnauthorizedException, Headers } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RevokeTokenDto, RevokeUserDto } from './dto/revoke.dto';
import { UsersService } from '../users/users.service';
import * as bcrypt from 'bcrypt';
import { Request } from 'express';

@Controller('auth-service')
export class AuthController {
  constructor(private authService: AuthService, private usersService: UsersService) {}

  @Post('login')
  async login(@Body() body: LoginDto) {
    const user = await this.usersService.findByEmail(body.email);
    if (!user) throw new UnauthorizedException('Invalid credentials');
    const ok = user.password_hash ? await bcrypt.compare(body.password, user.password_hash) : false;
    if (!ok) throw new UnauthorizedException('Invalid credentials');
    if (!user.active) throw new UnauthorizedException('User inactive');
    return this.authService.login(user);
  }

  @Post('loginAdmin')
  async loginAdmin(@Body() body: LoginDto) {
    const user = await this.usersService.findAdminByEmail(body.email);
    if (!user) throw new UnauthorizedException('Invalid credentials');
    const ok = user.password_hash ? await bcrypt.compare(body.password, user.password_hash) : false;
    if (!ok) throw new UnauthorizedException('Invalid credentials');
    if (!user.active) throw new UnauthorizedException('User inactive');
    return this.authService.login(user);
  }

  @Post('refresh')
  async refresh(@Body('token') tokenBody: string, @Headers('authorization') authHeader: string) {
    const token = tokenBody || (authHeader && authHeader.replace(/^Bearer\s+/i, ''));
    if (!token) throw new UnauthorizedException('Missing token for refresh');
    // will throw if token invalid/revoked
    const refreshed = await this.authService.refreshToken(token);
    return { refreshed };
  }

  @Post('revoke-token')
  async revokeToken(@Body() dto: RevokeTokenDto) {
    return this.authService.revokeToken(dto.jti, dto.userId, dto.reason || 'manual_revoke');
  }

  @Post('revoke-user')
  async revokeUser(@Body() dto: RevokeUserDto) {
    return this.authService.revokeUser(dto.userId, dto.reason);
  }

  @Post('validate')
  async validate(@Body('token') tokenBody: string, @Headers('authorization') authHeader: string, @Req() req: Request) {
    const token = tokenBody || (authHeader && authHeader.replace(/^Bearer\s+/i, ''));
    if (!token) throw new UnauthorizedException('Missing token');

    // Validate token (checks signature + blacklist)
    const decoded = await this.authService.validateToken(token);

    // Check remaining TTL and auto-refresh if <= 5 minutes (300 seconds)
    let maybeRefreshed = null;
    try {
      if (decoded && decoded.exp) {
        const nowSec = Math.floor(Date.now() / 1000);
        const remaining = decoded.exp - nowSec;
        const refreshThreshold = parseInt(process.env.JWT_REFRESH_THRESHOLD_SECONDS || String(5 * 60), 10); // default 5 min
        if (remaining <= refreshThreshold) {
          maybeRefreshed = await this.authService.refreshAccessTokenFromDecoded(decoded);
        }
      }
    } catch (err) {
      // If refresh fails, just log and continue to return claims (or you may want to throw)
      // keep short and silent for now
      // console.error('auto-refresh failed', err);
    }

    return { valid: true, claims: decoded, refreshed: maybeRefreshed };
  }
}

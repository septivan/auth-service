"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var AuthService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const user_entity_1 = require("../../entities/user.entity");
const token_blacklist_entity_1 = require("../../entities/token_blacklist.entity");
const uuid_1 = require("uuid");
let AuthService = AuthService_1 = class AuthService {
    constructor(usersRepo, blacklistRepo) {
        this.usersRepo = usersRepo;
        this.blacklistRepo = blacklistRepo;
        this.logger = new common_1.Logger(AuthService_1.name);
        this.jwtSecret = process.env.JWT_SECRET || 'change-me';
        this.saltRounds = parseInt(process.env.BCRYPT_SALT || '10', 10);
    }
    async validateUser(email, password) {
        const user = await this.usersRepo.findOne({ where: { email } });
        if (!user || !user.password_hash)
            return null;
        const ok = await bcrypt.compare(password, user.password_hash);
        if (!ok)
            return null;
        if (!user.active)
            return null;
        return user;
    }
    async login(user) {
        const jti = (0, uuid_1.v4)();
        const payload = { sub: user.id, email: user.email, role: user.role, jti };
        const expiresIn = 15 * 60;
        const token = jwt.sign(payload, this.jwtSecret, { algorithm: 'HS256', expiresIn });
        return { accessToken: token, tokenType: 'Bearer', expiresIn, jti };
    }
    async revokeToken(jti, userId, reason, expiresAt) {
        const record = this.blacklistRepo.create({ token_jti: jti, user_id: userId, reason: reason || null, expires_at: expiresAt || null });
        return this.blacklistRepo.save(record);
    }
    async revokeUser(userId, reason) {
        const user = await this.usersRepo.findOne({ where: { id: userId } });
        if (!user)
            return null;
        user.active = false;
        await this.usersRepo.save(user);
        const pattern = `user:${userId}`;
        const record = this.blacklistRepo.create({ token_jti: pattern, user_id: userId, reason: reason || 'user_revoke' });
        return this.blacklistRepo.save(record);
    }
    async isTokenRevoked(jti, userId) {
        if (!jti && !userId)
            return false;
        if (jti) {
            const byJti = await this.blacklistRepo.findOne({ where: { token_jti: jti } });
            if (byJti)
                return true;
        }
        if (userId) {
            const byUser = await this.blacklistRepo.findOne({ where: { token_jti: `user:${userId}` } });
            if (byUser)
                return true;
        }
        return false;
    }
    async validateToken(token) {
        try {
            const decoded = jwt.verify(token, this.jwtSecret, { algorithms: ['HS256'] });
            const jti = decoded.jti || null;
            const userId = decoded.sub || null;
            const revoked = await this.isTokenRevoked(jti, userId);
            if (revoked)
                throw new common_1.UnauthorizedException('Token revoked');
            return decoded;
        }
        catch (err) {
            this.logger.debug('Token validation failed', err);
            throw new common_1.UnauthorizedException('Invalid token');
        }
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = AuthService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __param(1, (0, typeorm_1.InjectRepository)(token_blacklist_entity_1.TokenBlacklist)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository])
], AuthService);
//# sourceMappingURL=auth.service.js.map
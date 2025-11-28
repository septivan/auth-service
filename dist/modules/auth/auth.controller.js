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
var _a;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthController = void 0;
const common_1 = require("@nestjs/common");
const auth_service_1 = require("./auth.service");
const login_dto_1 = require("./dto/login.dto");
const revoke_dto_1 = require("./dto/revoke.dto");
const users_service_1 = require("../users/users.service");
const bcrypt = require("bcrypt");
const express_1 = require("express");
let AuthController = class AuthController {
    constructor(authService, usersService) {
        this.authService = authService;
        this.usersService = usersService;
    }
    async login(body) {
        const user = await this.usersService.findByEmail(body.email);
        if (!user)
            throw new common_1.UnauthorizedException('Invalid credentials');
        const ok = user.password_hash ? await bcrypt.compare(body.password, user.password_hash) : false;
        if (!ok)
            throw new common_1.UnauthorizedException('Invalid credentials');
        if (!user.active)
            throw new common_1.UnauthorizedException('User inactive');
        return this.authService.login(user);
    }
    async refresh() {
        return { message: 'refresh endpoint scaffolded' };
    }
    async revokeToken(dto) {
        return this.authService.revokeToken(dto.jti, dto.userId, dto.reason || 'manual_revoke');
    }
    async revokeUser(dto) {
        return this.authService.revokeUser(dto.userId, dto.reason);
    }
    async validate(tokenBody, authHeader, req) {
        const token = tokenBody || (authHeader && authHeader.replace(/^Bearer\s+/i, ''));
        if (!token)
            throw new common_1.UnauthorizedException('Missing token');
        const decoded = await this.authService.validateToken(token);
        return { valid: true, claims: decoded };
    }
};
exports.AuthController = AuthController;
__decorate([
    (0, common_1.Post)('login'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [login_dto_1.LoginDto]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "login", null);
__decorate([
    (0, common_1.Post)('refresh'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "refresh", null);
__decorate([
    (0, common_1.Post)('revoke-token'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [revoke_dto_1.RevokeTokenDto]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "revokeToken", null);
__decorate([
    (0, common_1.Post)('revoke-user'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [revoke_dto_1.RevokeUserDto]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "revokeUser", null);
__decorate([
    (0, common_1.Post)('validate'),
    __param(0, (0, common_1.Body)('token')),
    __param(1, (0, common_1.Headers)('authorization')),
    __param(2, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, typeof (_a = typeof express_1.Request !== "undefined" && express_1.Request) === "function" ? _a : Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "validate", null);
exports.AuthController = AuthController = __decorate([
    (0, common_1.Controller)('auth-service'),
    __metadata("design:paramtypes", [auth_service_1.AuthService, users_service_1.UsersService])
], AuthController);
//# sourceMappingURL=auth.controller.js.map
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
var UsersService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.UsersService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const user_entity_1 = require("../../entities/user.entity");
let UsersService = UsersService_1 = class UsersService {
    constructor(usersRepo) {
        this.usersRepo = usersRepo;
        this.logger = new common_1.Logger(UsersService_1.name);
    }
    async findByEmail(email) {
        return this.usersRepo.findOne({ where: { email } });
    }
    async findById(id) {
        return this.usersRepo.findOne({ where: { id } });
    }
    async findByEmployeeId(employeeId) {
        return this.usersRepo.findOne({ where: { employee_id: employeeId } });
    }
    async upsertFromEmployeeEvent(payload) {
        const { employee_id, email, role } = payload;
        let user = await this.findByEmployeeId(employee_id);
        if (!user) {
            user = this.usersRepo.create({ employee_id, email, role: role || 'EMPLOYEE' });
            return this.usersRepo.save(user);
        }
        user.email = email || user.email;
        if (role)
            user.role = role;
        return this.usersRepo.save(user);
    }
    async deactivateByEmployeeId(employeeId) {
        const user = await this.findByEmployeeId(employeeId);
        if (!user)
            return null;
        user.active = false;
        return this.usersRepo.save(user);
    }
};
exports.UsersService = UsersService;
exports.UsersService = UsersService = UsersService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], UsersService);
//# sourceMappingURL=users.service.js.map
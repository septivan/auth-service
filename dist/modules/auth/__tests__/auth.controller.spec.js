"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const testing_1 = require("@nestjs/testing");
const auth_controller_1 = require("../auth.controller");
const auth_service_1 = require("../auth.service");
const users_service_1 = require("../../users/users.service");
describe('AuthController', () => {
    let controller;
    beforeEach(async () => {
        const module = await testing_1.Test.createTestingModule({
            controllers: [auth_controller_1.AuthController],
            providers: [
                { provide: auth_service_1.AuthService, useValue: { login: jest.fn() } },
                { provide: users_service_1.UsersService, useValue: { findByEmail: jest.fn() } },
            ],
        }).compile();
        controller = module.get(auth_controller_1.AuthController);
    });
    it('should be defined', () => {
        expect(controller).toBeDefined();
    });
});
//# sourceMappingURL=auth.controller.spec.js.map
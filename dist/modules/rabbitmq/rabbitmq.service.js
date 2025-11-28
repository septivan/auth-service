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
var RabbitMQService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.RabbitMQService = void 0;
const common_1 = require("@nestjs/common");
const amqp = require("amqplib");
const users_service_1 = require("../users/users.service");
let RabbitMQService = RabbitMQService_1 = class RabbitMQService {
    constructor(usersService) {
        this.usersService = usersService;
        this.conn = null;
        this.channel = null;
        this.logger = new common_1.Logger(RabbitMQService_1.name);
    }
    async onModuleInit() {
        const url = process.env.RABBITMQ_URL || 'amqp://localhost';
        try {
            this.conn = await amqp.connect(url);
            this.channel = await this.conn.createChannel();
            const exchange = 'employee.events';
            await this.channel.assertExchange(exchange, 'topic', { durable: true });
            const q = 'auth.employee.status';
            await this.channel.assertQueue(q, { durable: true });
            const routingKeys = ['employee.created', 'employee.updated', 'employee.deactivated', 'employee.deleted'];
            for (const rk of routingKeys) {
                await this.channel.bindQueue(q, exchange, rk);
            }
            await this.channel.consume(q, async (msg) => {
                if (!msg)
                    return;
                try {
                    const rk = msg.fields.routingKey;
                    const content = msg.content.toString();
                    const payload = JSON.parse(content);
                    this.logger.log(`Received ${rk} -> ${content}`);
                    if (rk === 'employee.created' || rk === 'employee.updated') {
                        await this.usersService.upsertFromEmployeeEvent(payload);
                    }
                    else if (rk === 'employee.deactivated' || rk === 'employee.deleted') {
                        await this.usersService.deactivateByEmployeeId(payload.employee_id);
                    }
                    this.channel.ack(msg);
                }
                catch (err) {
                    this.logger.error('Error processing message', err);
                    this.channel.nack(msg, false, false);
                }
            });
            this.logger.log('RabbitMQ consumer started');
        }
        catch (err) {
            this.logger.error('Failed to connect to RabbitMQ', err);
        }
    }
    async onModuleDestroy() {
        await this.channel?.close();
        await this.conn?.close();
    }
};
exports.RabbitMQService = RabbitMQService;
exports.RabbitMQService = RabbitMQService = RabbitMQService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [users_service_1.UsersService])
], RabbitMQService);
//# sourceMappingURL=rabbitmq.service.js.map
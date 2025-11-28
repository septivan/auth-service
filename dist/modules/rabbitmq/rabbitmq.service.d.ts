import { OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { UsersService } from '../users/users.service';
export declare class RabbitMQService implements OnModuleInit, OnModuleDestroy {
    private readonly usersService;
    private conn;
    private channel;
    private readonly logger;
    constructor(usersService: UsersService);
    onModuleInit(): Promise<void>;
    onModuleDestroy(): Promise<void>;
}

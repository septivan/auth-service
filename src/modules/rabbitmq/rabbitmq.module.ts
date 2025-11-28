import { Module, Global } from '@nestjs/common';
import { RabbitMQService } from './rabbitmq.service';
import { UsersModule } from '../users/users.module';

@Global()
@Module({
  imports: [UsersModule],
  providers: [RabbitMQService],
  exports: [RabbitMQService],
})
export class RabbitMQModule {}

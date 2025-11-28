import { Injectable, Logger, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import * as amqp from 'amqplib';
import { UsersService } from '../users/users.service';

@Injectable()
export class RabbitMQService implements OnModuleInit, OnModuleDestroy {
  private conn: amqp.Connection | null = null;
  private channel: amqp.Channel | null = null;
  private readonly logger = new Logger(RabbitMQService.name);

  constructor(private readonly usersService: UsersService) {}

  async onModuleInit() {
    const url = process.env.RABBITMQ_URL;
    try {
      this.conn = await amqp.connect(url);
      this.channel = await this.conn.createChannel();

      const exchange = process.env.RABBITMQ_EXCHANGE;
      await this.channel.assertExchange(exchange, process.env.RABBITMQ_EXCHANGE_TYPE, { durable: true });

      const q = process.env.RABBITMQ_QUEUE;
      await this.channel.assertQueue(q, { durable: true });

      const routingKeys = [process.env.RABBITMQ_EXCHANGE_KEY_CREATE, process.env.RABBITMQ_EXCHANGE_KEY_UPDATE, process.env.RABBITMQ_EXCHANGE_KEY_DELETE];
      for (const rk of routingKeys) {
        await this.channel.bindQueue(q, exchange, rk);
      }

      await this.channel.consume(q, async (msg) => {
        if (!msg) return;
        try {
          const rk = msg.fields.routingKey;
          const content = msg.content.toString();
          const payload = JSON.parse(content);
          this.logger.log(`Received ${rk} -> ${content}`);
          if (rk === process.env.RABBITMQ_EXCHANGE_KEY_CREATE || rk === process.env.RABBITMQ_EXCHANGE_KEY_UPDATE) {
            await this.usersService.upsertFromEmployeeEvent(payload.data);
          } else if (rk === process.env.RABBITMQ_EXCHANGE_KEY_DELETE) {
            await this.usersService.deactivateByEmployeeId(payload.data.employee_id);
          }
          this.channel!.ack(msg);
        } catch (err) {
          this.logger.error('Error processing message', err as any);
          this.channel!.nack(msg, false, false);
        }
      });
      this.logger.log('RabbitMQ consumer started');
    } catch (err) {
      this.logger.error('Failed to connect to RabbitMQ', err as any);
    }
  }

  async onModuleDestroy() {
    await this.channel?.close();
    await this.conn?.close();
  }
}

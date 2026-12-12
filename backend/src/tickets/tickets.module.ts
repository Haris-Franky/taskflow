import { Module } from '@nestjs/common';
import { ProjectTicketsController } from './project-tickets.controller';
import { TicketsController } from './tickets.controller';
import { TicketsService } from './tickets.service';

@Module({
  controllers: [ProjectTicketsController, TicketsController],
  providers: [TicketsService],
})
export class TicketsModule {}
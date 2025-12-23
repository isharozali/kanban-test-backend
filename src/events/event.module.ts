import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { EventGateway } from './event.gateway';
import { EventLog, EventLogSchema } from './event-log.schema';
import { EventService } from './event.service';

@Module({
  imports: [MongooseModule.forFeature([{ name: EventLog.name, schema: EventLogSchema }])],
  providers: [EventService, EventGateway],
  exports: [EventService]
})
export class EventModule {}


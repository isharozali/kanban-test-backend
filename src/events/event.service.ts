import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { EventGateway } from './event.gateway';
import { EventLog, EventLogDocument } from './event-log.schema';

@Injectable()
export class EventService {
  constructor(
    @InjectModel(EventLog.name) private eventModel: Model<EventLogDocument>,
    private readonly gateway: EventGateway
  ) {}

  async recordAndEmit(type: string, taskId: string, userId: string, payload: Record<string, unknown>) {
    await this.eventModel.create({ type, taskId, userId, payload });
    this.gateway.emit(type, { taskId, userId, payload });
  }
}


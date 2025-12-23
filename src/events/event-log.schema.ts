import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type EventLogDocument = EventLog & Document;

@Schema({ timestamps: true })
export class EventLog {
  @Prop({ required: true })
  type!: string;

  @Prop({ required: true })
  taskId!: string;

  @Prop({ required: true })
  userId!: string;

  @Prop({ type: Object })
  payload!: Record<string, unknown>;
}

export const EventLogSchema = SchemaFactory.createForClass(EventLog);


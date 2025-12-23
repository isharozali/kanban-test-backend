import { WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Server } from 'socket.io';

@WebSocketGateway({ cors: { origin: '*' } })
export class EventGateway {
  @WebSocketServer()
  server!: Server;

  emit(event: string, data: unknown) {
    if (this.server) {
      this.server.emit(event, data);
    }
  }
}


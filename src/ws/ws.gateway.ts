import {
  WebSocketGateway,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Socket } from 'socket.io';
import { WinstonLoggerService } from 'src/common/services/winston-logger.service';
import { WsService } from './ws.service';
import IWsMessage from 'src/common/interfaces/ws.interfaces';

@WebSocketGateway({
  namespace: 'ws',
  cors: { origin: '*', methods: ['GET', 'POST'] },
})
//@UseGuards(WsAuthGuard)
export class WsGateway implements OnGatewayConnection, OnGatewayDisconnect {
  constructor(
    private readonly logger: WinstonLoggerService,
    private readonly wsService: WsService,
  ) { }
  private readonly clientReferenceMap = new Map<string, Socket>();

  handleDisconnect(client: any) {
    for (const [ref, sock] of this.clientReferenceMap.entries()) {
      if (sock.id === client.id) {
        this.clientReferenceMap.delete(ref);
        break;
      }
    }
    this.logger.log(`Client disconnected: ${client.id}`);
  }

  async handleConnection(client: Socket, ...args: any[]) {
    const res = await this.wsService.authorizedClient(client);
    if (!res) {
      this.logger.error(`Unauthorized client: ${client.id}`);
      client.disconnect();
      return;
    }
    this.clientReferenceMap.set(res.user, client);
    this.logger.log(`Client connected: ${client.id} (user: ${res.user})`);
  }

  emitToReference(message: IWsMessage) {
    const client = this.clientReferenceMap.get(message.id);
    if (client && client.connected) {
      client.emit(message.event, message?.payload);
    } else {
      this.logger.error(`No connected client for reference: ${message.id}`);
    }
  }
}

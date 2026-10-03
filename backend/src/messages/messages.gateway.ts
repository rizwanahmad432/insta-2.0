import {
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { JwtService } from '@nestjs/jwt';
import { Server, Socket } from 'socket.io';
import { MessagesService } from './messages.service';

@WebSocketGateway({
  cors: { origin: '*' },
  namespace: '/messages',
})
export class MessagesGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;

  constructor(
    private readonly messagesService: MessagesService,
    private readonly jwtService: JwtService,
  ) {}

  async handleConnection(client: Socket) {
    try {
      const token =
        client.handshake.auth?.token ??
        (client.handshake.headers?.authorization?.replace('Bearer ', '') as
          | string
          | undefined);
      if (!token) {
        client.disconnect();
        return;
      }
      const payload = await this.jwtService.verifyAsync(token, {
        secret: process.env.JWT_SECRET,
      });
      client.data.userId = payload.sub;
    } catch {
      client.disconnect();
    }
  }

  handleDisconnect(_client: Socket) {}

  @SubscribeMessage('join_conversation')
  async handleJoin(client: Socket, conversationId: string) {
    if (!client.data.userId) return;
    const isParticipant = await this.messagesService.isParticipant(
      conversationId,
      client.data.userId,
    );
    if (!isParticipant) return;
    client.join(conversationId);
  }

  @SubscribeMessage('send_message')
  async handleMessage(
    client: Socket,
    payload: { conversationId: string; content: string },
  ) {
    if (!client.data.userId) return;
    if (!payload?.content?.trim() || payload.content.length > 2000) return;
    try {
      const message = await this.messagesService.createMessage({
        conversationId: payload.conversationId,
        senderId: client.data.userId,
        content: payload.content.trim(),
      });
      this.server.to(payload.conversationId).emit('new_message', message);
    } catch {}
  }

  @SubscribeMessage('typing')
  handleTyping(client: Socket, conversationId: string) {
    if (!client.data.userId) return;
    client.to(conversationId).emit('user_typing', {
      userId: client.data.userId,
    });
  }

  @SubscribeMessage('stop_typing')
  handleStopTyping(client: Socket, conversationId: string) {
    if (!client.data.userId) return;
    client.to(conversationId).emit('user_stop_typing', {
      userId: client.data.userId,
    });
  }
}

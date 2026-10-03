import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/auth.guard';
import { GetUser } from '../common/decorators/get-user.decorator';
import { MessagesService } from './messages.service';
import { CreateConversationSchema } from './dto/create-conversation.dto';
import { SendMessageSchema } from './dto/send-message.dto';
import { MessageQuerySchema } from './dto/message-query.dto';

@UseGuards(JwtAuthGuard)
@Controller('messages')
export class MessagesController {
  constructor(private readonly messagesService: MessagesService) {}

  @Post('conversations')
  async startConversation(
    @GetUser('id') currentUserId: string,
    @Body() body: unknown,
  ) {
    const { participantId } = CreateConversationSchema.parse(body);
    return await this.messagesService.getOrCreateConversation(
      currentUserId,
      participantId,
    );
  }

  @Get('conversations')
  async getConversations(@GetUser('id') currentUserId: string) {
    return await this.messagesService.getConversations(currentUserId);
  }

  @Get('conversations/:conversationId')
  async getMessages(
    @Param('conversationId') conversationId: string,
    @GetUser('id') currentUserId: string,
    @Query() query: unknown,
  ) {
    const dto = MessageQuerySchema.parse(query);
    return await this.messagesService.getMessages(
      conversationId,
      currentUserId,
      dto,
    );
  }

  @Post()
  async sendMessage(
    @GetUser('id') currentUserId: string,
    @Body() body: unknown,
  ) {
    const dto = SendMessageSchema.parse(body);
    return await this.messagesService.createMessage({
      conversationId: dto.conversationId,
      senderId: currentUserId,
      content: dto.content,
    });
  }
}

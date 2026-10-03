import {
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Query,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/auth.guard';
import { GetUser } from '../common/decorators/get-user.decorator';
import { NotificationsService } from './notifications.service';
import { NotificationQuerySchema } from './dto/notification-query.dto';

@UseGuards(JwtAuthGuard)
@Controller('notifications')
export class NotificationsController {
  constructor(
    private readonly notificationsService: NotificationsService,
  ) {}

  @Get('unread-count')
  async getUnreadCount(@GetUser('id') currentUserId: string) {
    return await this.notificationsService.getUnreadCount(currentUserId);
  }

  @Patch('read-all')
  @HttpCode(HttpStatus.OK)
  async markAllAsRead(@GetUser('id') currentUserId: string) {
    return await this.notificationsService.markAllAsRead(currentUserId);
  }

  @Patch(':id/read')
  @HttpCode(HttpStatus.OK)
  async markAsRead(
    @Param('id') id: string,
    @GetUser('id') currentUserId: string,
  ) {
    return await this.notificationsService.markAsRead(id, currentUserId);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  async deleteNotification(
    @Param('id') id: string,
    @GetUser('id') currentUserId: string,
  ) {
    return await this.notificationsService.deleteNotification(
      id,
      currentUserId,
    );
  }

  @Get()
  async getNotifications(
    @GetUser('id') currentUserId: string,
    @Query() query: unknown,
  ) {
    const dto = NotificationQuerySchema.parse(query);
    return await this.notificationsService.getNotifications(
      currentUserId,
      dto,
    );
  }
}

import {
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/auth.guard';
import { GetUser } from '../common/decorators/get-user.decorator';
import { FollowService } from './follow.service';
import { FollowQuerySchema } from './dto/follow-query.dto';

@Controller('follow')
export class FollowController {
  constructor(private readonly followService: FollowService) {}

  @UseGuards(JwtAuthGuard)
  @Get('requests')
  async getPendingRequests(
    @GetUser('id') userId: string,
    @Query() query: unknown,
  ) {
    const dto = FollowQuerySchema.parse(query);
    return await this.followService.getPendingRequests(userId, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Get('status/:userId')
  async getFollowStatus(
    @GetUser('id') currentUserId: string,
    @Param('userId') targetUserId: string,
  ) {
    return await this.followService.getFollowStatus(currentUserId, targetUserId);
  }

  @UseGuards(JwtAuthGuard)
  @Post('accept/:userId')
  @HttpCode(HttpStatus.OK)
  async acceptRequest(
    @GetUser('id') currentUserId: string,
    @Param('userId') requesterId: string,
  ) {
    return await this.followService.acceptRequest(currentUserId, requesterId);
  }

  @UseGuards(JwtAuthGuard)
  @Delete('reject/:userId')
  @HttpCode(HttpStatus.OK)
  async rejectRequest(
    @GetUser('id') currentUserId: string,
    @Param('userId') requesterId: string,
  ) {
    return await this.followService.rejectRequest(currentUserId, requesterId);
  }

  @UseGuards(JwtAuthGuard)
  @Delete('remove/:userId')
  @HttpCode(HttpStatus.OK)
  async removeFollower(
    @GetUser('id') currentUserId: string,
    @Param('userId') followerUserId: string,
  ) {
    return await this.followService.removeFollower(currentUserId, followerUserId);
  }

  @UseGuards(JwtAuthGuard)
  @Post(':userId')
  async follow(
    @GetUser('id') currentUserId: string,
    @Param('userId') targetUserId: string,
  ) {
    return await this.followService.follow(currentUserId, targetUserId);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':userId')
  @HttpCode(HttpStatus.OK)
  async unfollow(
    @GetUser('id') currentUserId: string,
    @Param('userId') targetUserId: string,
  ) {
    return await this.followService.unfollow(currentUserId, targetUserId);
  }
}

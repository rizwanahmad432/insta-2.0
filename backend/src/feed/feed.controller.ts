import {
  Controller,
  Get,
  Query,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/auth.guard';
import { GetUser } from '../common/decorators/get-user.decorator';
import { FeedService } from './feed.service';
import { FeedQuerySchema } from './dto/feed-query.dto';

@Controller('feed')
export class FeedController {
  constructor(private readonly feedService: FeedService) {}

  @Get('explore')
  async getExploreFeed(@Query() query: unknown) {
    const dto = FeedQuerySchema.parse(query);
    return await this.feedService.getExploreFeed(dto);
  }

  @Get('reels')
  async getReelsFeed(@Query() query: unknown) {
    const dto = FeedQuerySchema.parse(query);
    return await this.feedService.getReelsFeed(dto);
  }

  @UseGuards(JwtAuthGuard)
  @Get('suggested')
  async getSuggestedUsers(@GetUser('id') currentUserId: string) {
    return await this.feedService.getSuggestedUsers(currentUserId);
  }

  @UseGuards(JwtAuthGuard)
  @Get('stories')
  async getStoriesBar(@GetUser('id') currentUserId: string) {
    return await this.feedService.getStoriesBar(currentUserId);
  }

  @UseGuards(JwtAuthGuard)
  @Get()
  async getHomeFeed(
    @GetUser('id') currentUserId: string,
    @Query() query: unknown,
  ) {
    const dto = FeedQuerySchema.parse(query);
    return await this.feedService.getHomeFeed(currentUserId, dto);
  }
}

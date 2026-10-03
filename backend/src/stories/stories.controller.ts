import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Query,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { JwtAuthGuard } from '../auth/auth.guard';
import { GetUser } from '../common/decorators/get-user.decorator';
import { StoriesService } from './stories.service';
import { CreateStorySchema } from './dto/create-story.dto';
import { StoryQuerySchema } from './dto/story-query.dto';

@Controller('stories')
export class StoriesController {
  constructor(private readonly storiesService: StoriesService) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  @UseInterceptors(
    FileInterceptor('media', {
      storage: memoryStorage(),
      limits: { fileSize: 50 * 1024 * 1024 },
      fileFilter: (_req, file, cb) => {
        const allowed = [
          'image/jpeg',
          'image/png',
          'image/webp',
          'video/mp4',
          'video/quicktime',
        ];
        if (!allowed.includes(file.mimetype)) {
          return cb(
            new BadRequestException('Only image or video files allowed'),
            false,
          );
        }
        cb(null, true);
      },
    }),
  )
  async createStory(
    @GetUser('id') userId: string,
    @UploadedFile() file: Express.Multer.File,
    @Body() body: unknown,
  ) {
    if (!file) {
      throw new BadRequestException('Media file is required');
    }
    const dto = CreateStorySchema.parse(body);
    return await this.storiesService.createStory(userId, dto, file);
  }

  @UseGuards(JwtAuthGuard)
  @Post('from-post/:postId')
  async createStoryFromPost(
    @GetUser('id') userId: string,
    @Param('postId') postId: string,
  ) {
    return await this.storiesService.createStoryFromPost(userId, postId);
  }

  @UseGuards(JwtAuthGuard)
  @Get('feed')
  async getStoriesFeed(@GetUser('id') currentUserId: string) {
    return await this.storiesService.getStoriesFeed(currentUserId);
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  async getMyStories(@GetUser('id') currentUserId: string) {
    return await this.storiesService.getMyStories(currentUserId);
  }

  @UseGuards(JwtAuthGuard)
  @Get(':storyId/viewers')
  async getStoryViewers(
    @Param('storyId') storyId: string,
    @GetUser('id') currentUserId: string,
    @Query() query: unknown,
  ) {
    const dto = StoryQuerySchema.parse(query);
    return await this.storiesService.getStoryViewers(storyId, currentUserId, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Get(':storyId')
  async getStoryById(
    @Param('storyId') storyId: string,
    @GetUser('id') currentUserId: string,
  ) {
    return await this.storiesService.getStoryById(storyId, currentUserId);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':storyId')
  @HttpCode(HttpStatus.OK)
  async deleteStory(
    @Param('storyId') storyId: string,
    @GetUser('id') currentUserId: string,
  ) {
    return await this.storiesService.deleteStory(storyId, currentUserId);
  }
}

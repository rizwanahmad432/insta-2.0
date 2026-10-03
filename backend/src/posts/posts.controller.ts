import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { JwtAuthGuard } from '../auth/auth.guard';
import { GetUser } from '../common/decorators/get-user.decorator';
import { PostsService } from './posts.service';
import { CreatePostSchema } from './dto/create-post.dto';
import { UpdatePostSchema } from './dto/update-post.dto';
import { PostQuerySchema } from './dto/post-query.dto';

@Controller('posts')
export class PostsController {
  constructor(private readonly postsService: PostsService) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  @UseInterceptors(
    FilesInterceptor('images', 10, {
      storage: memoryStorage(),
      limits: { fileSize: 10 * 1024 * 1024 },
      fileFilter: (_req, file, cb) => {
        const allowed = ['image/jpeg', 'image/png', 'image/webp'];
        if (!allowed.includes(file.mimetype)) {
          return cb(
            new BadRequestException('Only image files allowed'),
            false,
          );
        }
        cb(null, true);
      },
    }),
  )
  async createPost(
    @GetUser('id') userId: string,
    @UploadedFiles() files: Express.Multer.File[],
    @Body() body: unknown,
  ) {
    if (!files || files.length === 0) {
      throw new BadRequestException('At least one image is required');
    }
    const dto = CreatePostSchema.parse(body);
    return await this.postsService.createPost(userId, dto, files);
  }

  @UseGuards(JwtAuthGuard)
  @Get('saved')
  async getSavedPosts(
    @GetUser('id') userId: string,
    @Query() query: unknown,
  ) {
    const dto = PostQuerySchema.parse(query);
    return await this.postsService.getSavedPosts(userId, dto);
  }

  @Get('user/:userId')
  async getUserPosts(
    @Param('userId') userId: string,
    @Query() query: unknown,
  ) {
    const dto = PostQuerySchema.parse(query);
    return await this.postsService.getUserPosts(userId, dto);
  }

  @Get(':postId')
  async getPostById(@Param('postId') postId: string) {
    return await this.postsService.getPostById(postId);
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':postId')
  async updatePost(
    @Param('postId') postId: string,
    @GetUser('id') currentUserId: string,
    @Body() body: unknown,
  ) {
    const dto = UpdatePostSchema.parse(body);
    return await this.postsService.updatePost(postId, currentUserId, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':postId')
  @HttpCode(HttpStatus.OK)
  async deletePost(
    @Param('postId') postId: string,
    @GetUser('id') currentUserId: string,
  ) {
    return await this.postsService.deletePost(postId, currentUserId);
  }

  @UseGuards(JwtAuthGuard)
  @Post(':postId/save')
  @HttpCode(HttpStatus.OK)
  async toggleSavePost(
    @Param('postId') postId: string,
    @GetUser('id') userId: string,
  ) {
    return await this.postsService.toggleSavePost(postId, userId);
  }
}

@Controller('hashtags')
export class HashtagsController {
  constructor(private readonly postsService: PostsService) {}

  @Get(':tag/posts')
  async getPostsByHashtag(
    @Param('tag') tag: string,
    @Query() query: unknown,
  ) {
    const dto = PostQuerySchema.parse(query);
    return await this.postsService.getPostsByHashtag(tag, dto);
  }
}

import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Headers,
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
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { JwtAuthGuard } from '../auth/auth.guard';
import { GetUser } from '../common/decorators/get-user.decorator';
import { ReelsService } from './reels.service';
import { CreateReelSchema } from './dto/create-reel.dto';
import { UpdateReelSchema } from './dto/update-reel.dto';
import { ReelQuerySchema } from './dto/reel-query.dto';

@Controller('reels')
export class ReelsController {
  constructor(private readonly reelsService: ReelsService) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  @UseInterceptors(
    FileFieldsInterceptor(
      [
        { name: 'video', maxCount: 1 },
        { name: 'cover', maxCount: 1 },
      ],
      {
        storage: memoryStorage(),
        limits: { fileSize: 100 * 1024 * 1024 },
        fileFilter: (_req, file, cb) => {
          if (file.fieldname === 'video') {
            const allowed = [
              'video/mp4',
              'video/quicktime',
              'video/x-msvideo',
              'video/webm',
            ];
            if (!allowed.includes(file.mimetype)) {
              return cb(
                new BadRequestException('Only video files allowed'),
                false,
              );
            }
          } else if (file.fieldname === 'cover') {
            const allowed = ['image/jpeg', 'image/png', 'image/webp'];
            if (!allowed.includes(file.mimetype)) {
              return cb(
                new BadRequestException('Only image files for cover'),
                false,
              );
            }
          }
          cb(null, true);
        },
      },
    ),
  )
  async createReel(
    @GetUser('id') currentUserId: string,
    @UploadedFiles()
    files: {
      video?: Express.Multer.File[];
      cover?: Express.Multer.File[];
    },
    @Body() body: unknown,
  ) {
    if (!files?.video || files.video.length === 0) {
      throw new BadRequestException('Video file is required');
    }
    if (files.video[0].size > 100 * 1024 * 1024) {
      throw new BadRequestException('Video size must be less than 100MB');
    }
    if (files.cover?.[0] && files.cover[0].size > 5 * 1024 * 1024) {
      throw new BadRequestException('Cover image exceeds 5MB limit');
    }
    const dto = CreateReelSchema.parse(body);
    return await this.reelsService.createReel(currentUserId, dto, files);
  }

  @Get('feed')
  async getFeed(@Query() query: unknown) {
    const dto = ReelQuerySchema.parse(query);
    return await this.reelsService.getFeed(dto);
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  async getMyReels(
    @GetUser('id') currentUserId: string,
    @Query() query: unknown,
  ) {
    const dto = ReelQuerySchema.parse(query);
    return await this.reelsService.getMyReels(currentUserId, dto);
  }

  @Get('user/:userId')
  async getUserReels(
    @Param('userId') userId: string,
    @Query() query: unknown,
  ) {
    const dto = ReelQuerySchema.parse(query);
    return await this.reelsService.getUserReels(userId, dto);
  }

  @Post(':reelId/view')
  @HttpCode(HttpStatus.OK)
  async recordView(
    @Param('reelId') reelId: string,
    @Headers('authorization') authHeader?: string,
  ) {
    return await this.reelsService.recordView(reelId, authHeader);
  }

  @Get(':reelId')
  async getReelById(
    @Param('reelId') reelId: string,
    @Headers('authorization') authHeader?: string,
  ) {
    return await this.reelsService.getReelById(reelId, authHeader);
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':reelId')
  async updateReel(
    @Param('reelId') reelId: string,
    @GetUser('id') currentUserId: string,
    @Body() body: unknown,
  ) {
    const dto = UpdateReelSchema.parse(body);
    return await this.reelsService.updateReel(reelId, currentUserId, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':reelId')
  @HttpCode(HttpStatus.OK)
  async deleteReel(
    @Param('reelId') reelId: string,
    @GetUser('id') currentUserId: string,
  ) {
    return await this.reelsService.deleteReel(reelId, currentUserId);
  }
}

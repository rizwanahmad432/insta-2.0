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
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { JwtAuthGuard } from '../auth/auth.guard';
import { GetUser } from '../common/decorators/get-user.decorator';
import { FollowService } from '../follow/follow.service';
import { FollowQuerySchema } from '../follow/dto/follow-query.dto';
import { UsersService } from './users.service';
import { UpdateProfileSchema } from './dto/update-profile.dto';
import { z } from 'zod';

const PrivacySchema = z.object({ isPrivate: z.boolean() });

@Controller('users')
export class UsersController {
  constructor(
    private readonly usersService: UsersService,
    private readonly followService: FollowService,
  ) {}

  @UseGuards(JwtAuthGuard)
  @Get('me')
  async getMe(@GetUser('id') userId: string) {
    return await this.usersService.getMe(userId);
  }

  @UseGuards(JwtAuthGuard)
  @Patch('me')
  async updateMe(@GetUser('id') userId: string, @Body() body: unknown) {
    const dto = UpdateProfileSchema.parse(body);
    return await this.usersService.updateMe(userId, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Post('me/avatar')
  @UseInterceptors(
    FileInterceptor('avatar', {
      storage: memoryStorage(),
      limits: { fileSize: 5 * 1024 * 1024 },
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
  async uploadAvatar(
    @GetUser('id') userId: string,
    @UploadedFile() file: Express.Multer.File,
  ) {
    if (!file) {
      throw new BadRequestException('No file uploaded');
    }
    return await this.usersService.uploadAvatar(userId, file);
  }

  @UseGuards(JwtAuthGuard)
  @Patch('me/privacy')
  async togglePrivacy(@GetUser('id') userId: string, @Body() body: unknown) {
    const { isPrivate } = PrivacySchema.parse(body);
    return await this.usersService.togglePrivacy(userId, isPrivate);
  }

  @UseGuards(JwtAuthGuard)
  @Delete('me')
  @HttpCode(HttpStatus.OK)
  async deleteAccount(@GetUser('id') userId: string) {
    return await this.usersService.deleteAccount(userId);
  }

  @Get(':userId/followers')
  async getFollowers(
    @Param('userId') userId: string,
    @Query() query: unknown,
  ) {
    const dto = FollowQuerySchema.parse(query);
    return await this.followService.getFollowers(userId, dto);
  }

  @Get(':userId/following')
  async getFollowing(
    @Param('userId') userId: string,
    @Query() query: unknown,
  ) {
    const dto = FollowQuerySchema.parse(query);
    return await this.followService.getFollowing(userId, dto);
  }

  @Get(':username')
  async getPublicProfile(@Param('username') username: string) {
    return await this.usersService.getPublicProfile(username);
  }
}

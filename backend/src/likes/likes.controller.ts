import {
  Body,
  Controller,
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
import { LikesService } from './likes.service';
import { LikeQuerySchema, LikeTargetSchema } from './dto/like.dto';

@Controller('likes')
export class LikesController {
  constructor(private readonly likesService: LikesService) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  @HttpCode(HttpStatus.OK)
  async toggleLike(
    @GetUser('id') currentUserId: string,
    @Body() body: unknown,
  ) {
    const dto = LikeTargetSchema.parse(body);
    return await this.likesService.toggleLike(currentUserId, dto);
  }

  @Get(':targetType/:targetId')
  async getLikes(
    @Param('targetType') targetType: string,
    @Param('targetId') targetId: string,
    @Query() query: unknown,
  ) {
    const dto = LikeQuerySchema.parse(query);
    return await this.likesService.getLikes(targetType, targetId, dto);
  }
}

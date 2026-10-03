import {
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
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/auth.guard';
import { GetUser } from '../common/decorators/get-user.decorator';
import { CommentsService } from './comments.service';
import {
  CreateCommentDto,
  CreateCommentQueryDto,
  CreateCommentQuerySchema,
  CreateCommentSchema,
} from './dto/create-comment.dto';
import {
  CommentQueryDto,
  CommentQuerySchema,
  ReplyQueryDto,
  ReplyQuerySchema,
} from './dto/comment-query.dto';
import {
  UpdateCommentDto,
  UpdateCommentSchema,
} from './dto/update-comment.dto';

@Controller('comments')
export class CommentsController {
  constructor(private readonly commentsService: CommentsService) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  async createComment(
    @GetUser('id') currentUserId: string,
    @Body() body: unknown,
    @Query() query: unknown,
  ) {
    const dto = CreateCommentSchema.parse(body);
    const queryDto = CreateCommentQuerySchema.parse(query);
    return await this.commentsService.createComment(
      currentUserId,
      dto,
      queryDto,
    );
  }

  @Get()
  async getComments(@Query() query: unknown) {
    const dto = CommentQuerySchema.parse(query);
    return await this.commentsService.getComments(dto);
  }

  @Get(':commentId/replies')
  async getReplies(
    @Param('commentId') commentId: string,
    @Query() query: unknown,
  ) {
    const dto = ReplyQuerySchema.parse(query);
    return await this.commentsService.getReplies(commentId, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':commentId')
  async updateComment(
    @Param('commentId') commentId: string,
    @GetUser('id') currentUserId: string,
    @Body() body: unknown,
  ) {
    const dto = UpdateCommentSchema.parse(body);
    return await this.commentsService.updateComment(
      commentId,
      currentUserId,
      dto,
    );
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':commentId')
  @HttpCode(HttpStatus.OK)
  async deleteComment(
    @Param('commentId') commentId: string,
    @GetUser('id') currentUserId: string,
  ) {
    return await this.commentsService.deleteComment(commentId, currentUserId);
  }
}

import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { PostsController, HashtagsController } from './posts.controller';
import { PostsService } from './posts.service';

@Module({
  imports: [AuthModule],
  controllers: [PostsController, HashtagsController],
  providers: [PostsService],
  exports: [PostsService],
})
export class PostsModule {}

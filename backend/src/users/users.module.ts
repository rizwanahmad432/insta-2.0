import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { FollowModule } from '../follow/follow.module';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';

@Module({
  imports: [AuthModule, FollowModule],
  controllers: [UsersController],
  providers: [UsersService],
  exports: [UsersService],
})
export class UsersModule {}

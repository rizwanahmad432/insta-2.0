import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { User } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CloudinaryService } from '../cloudinary/cloudinary.service';
import { UpdateProfileDto } from './dto/update-profile.dto';

@Injectable()
export class UsersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cloudinary: CloudinaryService,
  ) {}

  private sanitizeUser(user: User) {
    const {
      password,
      refreshToken,
      verifyToken,
      verifyExpiry,
      resetToken,
      resetExpiry,
      ...rest
    } = user;
    return rest;
  }

  async getMe(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    return this.sanitizeUser(user!);
  }

  async updateMe(userId: string, dto: UpdateProfileDto) {
    const user = await this.prisma.user.update({
      where: { id: userId },
      data: dto,
    });
    return this.sanitizeUser(user);
  }

  async uploadAvatar(userId: string, file: Express.Multer.File) {
    const allowedMimes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedMimes.includes(file.mimetype)) {
      throw new BadRequestException('Only image files allowed');
    }

    const user = await this.prisma.user.findUnique({ where: { id: userId } });

    if (user?.avatar) {
      const segments = user.avatar.split('/');
      const filenameWithExt = segments[segments.length - 1];
      const filename = filenameWithExt.split('.')[0];
      const folder = segments[segments.length - 2];
      const publicId = `${folder}/${filename}`;
      await this.cloudinary.deleteImage(publicId);
    }

    const result = await this.cloudinary.uploadImage(
      file,
      'insta-clone/avatars',
    );

    await this.prisma.user.update({
      where: { id: userId },
      data: { avatar: result.secure_url },
    });

    return { avatar: result.secure_url };
  }

  async getPublicProfile(username: string) {
    const user = await this.prisma.user.findFirst({
      where: { username: { equals: username, mode: 'insensitive' } },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return {
      id: user.id,
      username: user.username,
      fullName: user.fullName,
      bio: user.bio,
      avatar: user.avatar,
      website: user.website,
      isPrivate: user.isPrivate,
      isVerifiedBadge: user.isVerifiedBadge,
      followersCount: user.followersCount,
      followingCount: user.followingCount,
      postsCount: user.postsCount,
      createdAt: user.createdAt,
    };
  }

  async togglePrivacy(userId: string, isPrivate: boolean) {
    const user = await this.prisma.user.update({
      where: { id: userId },
      data: { isPrivate },
    });
    return { isPrivate: user.isPrivate };
  }

  async deleteAccount(userId: string) {
    await this.prisma.user.update({
      where: { id: userId },
      data: { refreshToken: null, isVerified: false },
    });
    return { message: 'Account deleted successfully.' };
  }
}

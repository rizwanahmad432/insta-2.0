import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CloudinaryService } from '../cloudinary/cloudinary.service';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { PostQueryDto } from './dto/post-query.dto';

@Injectable()
export class PostsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cloudinaryService: CloudinaryService,
  ) {}

  private extractHashtags(
    caption: string | undefined,
    provided: string[] | undefined,
  ): string[] {
    const fromCaption = caption
      ? [...caption.matchAll(/#(\w+)/g)].map((m) => m[1])
      : [];
    const fromProvided = (provided ?? []).map((h) => h.replace(/^#/, ''));
    const all = [...fromCaption, ...fromProvided];
    return [...new Set(all.map((h) => h.toLowerCase().trim()))].filter(
      (h) => h.length > 0 && h.length <= 50,
    );
  }

  async createPost(
    authorId: string,
    dto: CreatePostDto,
    files: Express.Multer.File[],
  ) {
    const uploadResults = await Promise.all(
      files.map((file) =>
        this.cloudinaryService.uploadImage(file, 'insta-clone/posts'),
      ),
    );

    const hashtags = this.extractHashtags(dto.caption, dto.hashtags);

    return await this.prisma.$transaction(async (tx) => {
      const post = await tx.post.create({
        data: {
          authorId,
          caption: dto.caption,
          location: dto.location,
        },
      });

      const imagesData = uploadResults.map((res, index) => ({
        postId: post.id,
        url: res.secure_url || res.url,
        publicId: res.public_id,
        order: index,
      }));

      await tx.postImage.createMany({
        data: imagesData,
      });

      if (hashtags.length > 0) {
        const hashtagRecords = await Promise.all(
          hashtags.map((name) =>
            tx.hashtag.upsert({
              where: { name },
              create: { name },
              update: {},
            }),
          ),
        );

        await tx.postHashtag.createMany({
          data: hashtagRecords.map((h) => ({
            postId: post.id,
            hashtagId: h.id,
          })),
        });
      }

      await tx.user.update({
        where: { id: authorId },
        data: { postsCount: { increment: 1 } },
      });

      return await tx.post.findUnique({
        where: { id: post.id },
        include: {
          images: {
            orderBy: { order: 'asc' },
            select: { id: true, url: true, publicId: true, order: true },
          },
          hashtags: {
            select: {
              hashtag: {
                select: { name: true },
              },
            },
          },
          author: {
            select: {
              id: true,
              username: true,
              fullName: true,
              avatar: true,
              isVerifiedBadge: true,
            },
          },
          _count: {
            select: { likes: true, comments: true },
          },
        },
      });
    });
  }

  async getPostById(postId: string) {
    const post = await this.prisma.post.findUnique({
      where: { id: postId },
      include: {
        images: {
          orderBy: { order: 'asc' },
          select: { id: true, url: true, publicId: true, order: true },
        },
        hashtags: {
          select: {
            hashtag: {
              select: { name: true },
            },
          },
        },
        author: {
          select: {
            id: true,
            username: true,
            fullName: true,
            avatar: true,
            isVerifiedBadge: true,
          },
        },
        _count: {
          select: { likes: true, comments: true },
        },
      },
    });

    if (!post || post.isArchived) {
      throw new NotFoundException('Post not found');
    }

    return post;
  }

  async updatePost(
    postId: string,
    currentUserId: string,
    dto: UpdatePostDto,
  ) {
    const post = await this.prisma.post.findUnique({
      where: { id: postId },
    });

    if (!post || post.isArchived) {
      throw new NotFoundException('Post not found');
    }

    if (post.authorId !== currentUserId) {
      throw new ForbiddenException('You can only edit your own posts');
    }

    return await this.prisma.post.update({
      where: { id: postId },
      data: {
        ...(dto.caption !== undefined && { caption: dto.caption }),
        ...(dto.location !== undefined && { location: dto.location }),
      },
      include: {
        images: {
          orderBy: { order: 'asc' },
          select: { id: true, url: true, publicId: true, order: true },
        },
        hashtags: {
          select: {
            hashtag: {
              select: { name: true },
            },
          },
        },
        author: {
          select: {
            id: true,
            username: true,
            fullName: true,
            avatar: true,
            isVerifiedBadge: true,
          },
        },
        _count: {
          select: { likes: true, comments: true },
        },
      },
    });
  }

  async deletePost(postId: string, currentUserId: string) {
    const post = await this.prisma.post.findUnique({
      where: { id: postId },
      include: { images: true },
    });

    if (!post) {
      throw new NotFoundException('Post not found');
    }

    if (post.authorId !== currentUserId) {
      throw new ForbiddenException('You can only delete your own posts');
    }

    await Promise.all(
      post.images.map((img) =>
        this.cloudinaryService.deleteImage(img.publicId),
      ),
    );

    await this.prisma.$transaction(async (tx) => {
      await tx.post.delete({ where: { id: postId } });
      await tx.user.update({
        where: { id: currentUserId },
        data: { postsCount: { decrement: 1 } },
      });
    });

    return { message: 'Post deleted successfully.' };
  }

  async getUserPosts(userId: string, query: PostQueryDto) {
    const skip = (query.page - 1) * query.limit;

    const [posts, total] = await Promise.all([
      this.prisma.post.findMany({
        where: {
          authorId: userId,
          isArchived: false,
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: query.limit,
        include: {
          images: {
            take: 1,
            orderBy: { order: 'asc' },
            select: { id: true, url: true, publicId: true, order: true },
          },
          author: {
            select: {
              id: true,
              username: true,
              fullName: true,
              avatar: true,
              isVerifiedBadge: true,
            },
          },
          _count: {
            select: { likes: true, comments: true },
          },
        },
      }),
      this.prisma.post.count({
        where: {
          authorId: userId,
          isArchived: false,
        },
      }),
    ]);

    return {
      data: posts,
      total,
      page: query.page,
      limit: query.limit,
    };
  }

  async toggleSavePost(postId: string, userId: string) {
    const post = await this.prisma.post.findUnique({
      where: { id: postId },
    });

    if (!post || post.isArchived) {
      throw new NotFoundException('Post not found');
    }

    const existing = await this.prisma.savedPost.findUnique({
      where: {
        userId_postId: {
          userId,
          postId,
        },
      },
    });

    if (existing) {
      await this.prisma.savedPost.delete({
        where: {
          userId_postId: {
            userId,
            postId,
          },
        },
      });
      return { saved: false, message: 'Post unsaved.' };
    }

    await this.prisma.savedPost.create({
      data: {
        userId,
        postId,
      },
    });

    return { saved: true, message: 'Post saved.' };
  }

  async getSavedPosts(userId: string, query: PostQueryDto) {
    const skip = (query.page - 1) * query.limit;

    const [savedRecords, total] = await Promise.all([
      this.prisma.savedPost.findMany({
        where: {
          userId,
          post: { isArchived: false },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: query.limit,
        include: {
          post: {
            include: {
              images: {
                take: 1,
                orderBy: { order: 'asc' },
                select: { id: true, url: true, publicId: true, order: true },
              },
              author: {
                select: {
                  id: true,
                  username: true,
                  fullName: true,
                  avatar: true,
                  isVerifiedBadge: true,
                },
              },
              _count: {
                select: { likes: true, comments: true },
              },
            },
          },
        },
      }),
      this.prisma.savedPost.count({
        where: {
          userId,
          post: { isArchived: false },
        },
      }),
    ]);

    return {
      data: savedRecords.map((item) => item.post),
      total,
      page: query.page,
      limit: query.limit,
    };
  }

  async getPostsByHashtag(tag: string, query: PostQueryDto) {
    const tagName = tag.replace(/^#/, '').toLowerCase().trim();

    const hashtag = await this.prisma.hashtag.findUnique({
      where: { name: tagName },
    });

    if (!hashtag) {
      throw new NotFoundException('Hashtag not found');
    }

    const skip = (query.page - 1) * query.limit;

    const [postHashtags, total] = await Promise.all([
      this.prisma.postHashtag.findMany({
        where: {
          hashtagId: hashtag.id,
          post: { isArchived: false },
        },
        skip,
        take: query.limit,
        orderBy: {
          post: { createdAt: 'desc' },
        },
        include: {
          post: {
            include: {
              images: {
                take: 1,
                orderBy: { order: 'asc' },
                select: { id: true, url: true, publicId: true, order: true },
              },
              author: {
                select: {
                  id: true,
                  username: true,
                  fullName: true,
                  avatar: true,
                  isVerifiedBadge: true,
                },
              },
              _count: {
                select: { likes: true, comments: true },
              },
            },
          },
        },
      }),
      this.prisma.postHashtag.count({
        where: {
          hashtagId: hashtag.id,
          post: { isArchived: false },
        },
      }),
    ]);

    return {
      data: postHashtags.map((ph) => ph.post),
      total,
      page: query.page,
      limit: query.limit,
      hashtag: {
        name: hashtag.name,
        postsCount: total,
      },
    };
  }
}

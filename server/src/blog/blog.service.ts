import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePostDto, UpdatePostDto, CreateCommentDto } from './dto/blog.dto';

@Injectable()
export class BlogService {
  constructor(private prisma: PrismaService) {}

  async createPost(userId: number, createPostDto: CreatePostDto) {
    return this.prisma.blogPost.create({
      data: {
        ...createPostDto,
        authorId: userId,
      },
      include: {
        author: {
          select: { id: true, name: true }
        }
      }
    });
  }

  async findAll(page: number = 1, limit: number = 6) {
    const skip = (page - 1) * limit;
    const [posts, total] = await Promise.all([
      this.prisma.blogPost.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          author: {
            select: { id: true, name: true }
          },
          _count: {
            select: { comments: true }
          }
        }
      }),
      this.prisma.blogPost.count()
    ]);

    return {
      posts,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    };
  }

  async findOne(id: number) {
    const post = await this.prisma.blogPost.findUnique({
      where: { id },
      include: {
        author: {
          select: { id: true, name: true }
        },
        comments: {
          include: {
            user: {
              select: { id: true, name: true }
            }
          },
          orderBy: { createdAt: 'desc' }
        }
      }
    });

    if (!post) {
      throw new NotFoundException('Post not found');
    }

    return post;
  }

  async updatePost(id: number, updatePostDto: UpdatePostDto) {
    return this.prisma.blogPost.update({
      where: { id },
      data: updatePostDto,
      include: {
        author: {
          select: { id: true, name: true }
        }
      }
    });
  }

  async removePost(id: number) {
    return this.prisma.blogPost.delete({
      where: { id }
    });
  }

  async createComment(userId: number, postId: number, createCommentDto: CreateCommentDto) {
    const post = await this.prisma.blogPost.findUnique({ where: { id: postId } });
    if (!post) {
      throw new NotFoundException('Post not found');
    }

    return this.prisma.blogComment.create({
      data: {
        content: createCommentDto.content,
        userId,
        postId,
      },
      include: {
        user: {
          select: { id: true, name: true }
        }
      }
    });
  }

  async removeComment(commentId: number, userId: number, isAdmin: boolean) {
    const comment = await this.prisma.blogComment.findUnique({
      where: { id: commentId }
    });

    if (!comment) {
      throw new NotFoundException('Comment not found');
    }

    if (comment.userId !== userId && !isAdmin) {
      throw new Error('Not authorized to delete this comment');
    }

    return this.prisma.blogComment.delete({
      where: { id: commentId }
    });
  }
}

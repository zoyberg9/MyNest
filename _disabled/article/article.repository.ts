import { Injectable } from '@nestjs/common';
import { Article, Prisma } from '@prisma/client';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateArticleDto } from './article.dto';

@Injectable()
export class ArticleRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(authorId: string, dto: CreateArticleDto): Promise<Article> {
    const data: Prisma.ArticleUncheckedCreateInput = {
      title: dto.title,
      content: dto.content,
      status: dto.status,
      authorId: authorId ?? null,
      categoryId: dto.categoryId ?? null,
      tags: dto.tags
        ? {
            connectOrCreate: dto.tags.map((name) => ({
              where: { name },
              create: { name },
            })),
          }
        : undefined,
    };
    return this.prisma.article.create({ data });
  }

  async findById(id: string): Promise<Article | null> {
    return this.prisma.article.findUnique({ where: { id } });
  }
  async findAll(): Promise<Article[]> {
    return this.prisma.article.findMany();
  }
  async update(
    article: Prisma.ArticleWhereUniqueInput,
    update: Prisma.ArticleUpdateInput,
  ): Promise<Article> {
    try {
      return await this.prisma.article.update({
        where: article,
        data: update,
      });
    } catch (error) {
      throw error;
    }
  }

  async delete(id: string): Promise<void> {
    this.prisma.article.delete({ where: { id } });
  }

  nullifyAuthor(userId: string): void {
    for (const article of this.articles.values()) {
      if (article.authorId === userId) {
        article.authorId = null;
        article.updatedAt = Date.now();
      }
    }
  }

  nullifyCategory(categoryName: string): void {
    for (const article of this.articles.values()) {
      if (article.categoryName === categoryName) {
        article.categoryName = null;
        article.updatedAt = Date.now();
      }
    }
  }
}

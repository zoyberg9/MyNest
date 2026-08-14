import { Injectable, NotFoundException } from '@nestjs/common';
import { Article } from '@prisma/client';
import { CreateArticleDto } from './article.dto';
import { ArticleUpdate } from './article.interfaces';
import { ArticleRepository } from './article.repository';

@Injectable()
export class ArticleService {
  constructor(private readonly articleRepository: ArticleRepository) {}
  async createArticle(
    authorId: string,
    dto: CreateArticleDto,
  ): Promise<Article> {
    return this.articleRepository.create(authorId, dto);
  }
  getArticle(id: string) {
    const article = this.articleRepository.findById(id);
    if (!article) {
      throw new NotFoundException();
    }
    return article;
  }
  getAllArticles() {
    return this.articleRepository.findAll();
  }

  async updateArticle(authorId: string, id: string, update: ArticleUpdate): Promise<Article | null> {
    const article = await this.articleRepository.findById(id);
    if (!article) {
      throw new NotFoundException();
    }
    const isAuthor = article.authorId === authorId;
    if (!isAuthor) {
      throw new NotFoundException();
    }
    this.articleRepository.update(article, update);
    return article;
  }

  deleteArticle(id: string): void {
    const article = this.articleRepository.findById(id);

    if (!article) {
      throw new NotFoundException();
    }
    this.articleRepository.delete(id);
  }

  nullifyAuthor(userId: string): void {
    this.articleRepository.nullifyAuthor(userId);
  }

  nullifyCategory(categoryName: string): void {
    this.articleRepository.nullifyCategory(categoryName);
  }
}

import {
    Injectable,
    NotFoundException
} from '@nestjs/common';
import { randomUUID } from 'crypto';
import { CommentService } from '../comment/comment.service';
import { CreateArticleDto } from './article.dto';
import { Article, ArticleUpdate } from './article.interfaces';
import { ArticleRepository } from './article.repository';

@Injectable()
export class ArticleService {
  constructor(
    private readonly articleRepository: ArticleRepository
  ) {}
  createArticle(authorId: string, articleData: CreateArticleDto): Article {
    const article: Article = {
      id: randomUUID(),
      title: articleData.title,
      content: articleData.content,
      status: 'published',
      authorId,
      categoryName: articleData.categoryName,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    return this.articleRepository.create(article);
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

  updateArticle(id: string, update: ArticleUpdate) {
    const article = this.articleRepository.findById(id);
    if (!article) {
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

import { Article, ArticleUpdate } from './article.interfaces';
import { Injectable } from '@nestjs/common';

@Injectable()
export class ArticleRepository {
  private readonly articles = new Map<string, Article>();

  create(article: Article): Article {
    this.articles.set(article.id, article);
    return article;
  }

  findById(id: string): Article | undefined {
    return this.articles.get(id);
  }
  findAll(): Article[] {
    return [...this.articles.values()];
  }
  update(article: Article, update: ArticleUpdate): Article | undefined {
    Object.assign(article, update);
    article.updatedAt = Date.now();

    return article;
  }

  delete(id: string): void {
    this.articles.delete(id);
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

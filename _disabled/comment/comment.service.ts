import { Injectable, NotFoundException, UnprocessableEntityException } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { Comment, CreateComment } from './comment.interfaces';
import { CommentRepository } from './comment.repository';
import { ArticleService } from '../article/article.service';

@Injectable()
export class CommentService {
  constructor(
    private readonly commentRepository: CommentRepository,
    private readonly articleService: ArticleService,
  ) {}

  createComment(authorId: string, commentData: CreateComment): Comment {
    try {
      this.articleService.getArticle(commentData.articleId);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw new UnprocessableEntityException('Article does not exist');
      }

      throw error;
    }
    const comment = {
      id: randomUUID(),
      content: commentData.content,
      authorId,
      articleId: commentData.articleId,
      createdAt: Date.now(),
    };

    return this.commentRepository.create(comment);
  }

  getAllCommentsByArticleId(articleId: string): Comment[] {
    const article = this.articleService.getArticle(articleId);
    if (!article) {
      throw new NotFoundException();
    }
    return this.commentRepository.findByArticleId(articleId);
  }

  deleteComment(id: string): void {
    const comment = this.commentRepository.findById(id);
    if (!comment) {
      throw new NotFoundException();
    }
    this.commentRepository.delete(id);
  }

  deleteAuthorsComments(userId: string): void {
    this.commentRepository.removeDeletedAuthorComments(userId);
  }

  deleteArticlesComments(articleId: string): void {
    this.commentRepository.removeDeletedArticlesComments(articleId);
  }
}

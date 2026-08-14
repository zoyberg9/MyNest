import { Injectable } from '@nestjs/common';
import { Comment } from './comment.interfaces';

@Injectable()
export class CommentRepository {
  private readonly comments = new Map<string, Comment>();

  create(comment: Comment): Comment {
    this.comments.set(comment.id, comment);
    return comment;
  }

  findById(id: string): Comment | undefined {
    return this.comments.get(id);
  }

  findByArticleId(articleId: string): Comment[] {
    return [...this.comments.values()].filter(
      (comment) => comment.articleId === articleId,
    );
  }

  delete(id: string): void {
    this.comments.delete(id);
  }

  removeDeletedAuthorComments(authorId: string): void {
    for (const comment of this.comments.values()) {
      if (comment.authorId === authorId) {
        this.comments.delete(comment.id);
      }
    }
  }

  removeDeletedArticlesComments(articleId: string): void {
    for (const comment of this.comments.values()) {
      if (comment.articleId === articleId) {
        this.comments.delete(comment.id);
      }
    }
  }
}

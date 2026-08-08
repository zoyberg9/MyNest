import { Injectable, UnprocessableEntityException } from '@nestjs/common';
import { ArticleService } from './article.service';
import { CommentService } from '../comment/comment.service';
import { NotFoundException } from '@nestjs/common';
import { CreateCommentDto } from '../comment/comment.dto';

@Injectable()
export class ArticleApplication {
  constructor(
    private readonly articleService: ArticleService,
    private readonly commentService: CommentService,
  ) {}

  deleteArticle(id: string): void {
    try {
      this.articleService.getArticle(id);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw new UnprocessableEntityException('Article does not exist');
      }

      throw error;
    }

    this.commentService.deleteArticlesComments(id);
    this.articleService.deleteArticle(id);
  }
}

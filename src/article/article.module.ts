import { Module, forwardRef } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { CommentModule } from '../comment/comment.module';
import { ArticleController } from './article.controller';
import { ArticleRepository } from './article.repository';
import { ArticleService } from './article.service';
import { ArticleApplication } from './article.application';
import { UserModule } from '../user/user.module';

@Module({
  imports: [CommentModule,  UserModule],
  controllers: [ArticleController],
  providers: [ArticleService, ArticleRepository, ArticleApplication],
  exports: [ArticleService],
})
export class ArticleModule {}

import { Module, forwardRef } from '@nestjs/common';
import { ArticleModule } from '../article/article.module';
import { UserModule } from '../user/user.module';
import { CommentController } from './comment.controller';
import { CommentRepository } from './comment.repository';
import { CommentService } from './comment.service';
@Module({
  imports: [forwardRef(() => UserModule), forwardRef(() => ArticleModule)],
  controllers: [CommentController],
  providers: [CommentService, CommentRepository],
  exports: [CommentService],
})
export class CommentModule {}

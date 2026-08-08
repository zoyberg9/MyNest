import { Module, forwardRef } from '@nestjs/common';
import { ArticleModule } from '../article/article.module';
import { AuthModule } from '../auth/auth.module';
import { CategoryController } from './category.controller';
import { CategoryRepository } from './category.repository';
import { CategoryService } from './category.service';
import { UserModule } from '../user/user.module';

@Module({
  imports: [forwardRef(() => ArticleModule),  forwardRef(() => UserModule)],
  controllers: [CategoryController],
  providers: [CategoryService, CategoryRepository],
  exports: [CategoryService],
})
export class CategoryModule {}

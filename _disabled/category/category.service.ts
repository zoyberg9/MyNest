import { Injectable, NotFoundException } from '@nestjs/common';
import { ArticleService } from '../article/article.service';
import { Category, CategoryType } from './category.interfaces';
import { CategoryRepository } from './category.repository';

@Injectable()
export class CategoryService {
  constructor(
    private readonly categoryRepository: CategoryRepository,
    private readonly articleService: ArticleService,
  ) {}

  createCategory(category: Category): Category {
    return this.categoryRepository.create(category);
  }

  findCategoryByName(name: string): Category {
    const category = this.categoryRepository.findByName(name);
    if (!category) {
      throw new NotFoundException();
    }
    return category;
  }

  findAllCategories(): Category[] {
    return this.categoryRepository.findAll();
  }

  updateCategory(name: string, update: Category): Category | undefined {
    const category = this.categoryRepository.findByName(name);

    if (!category) {
      return undefined;
    }
    const updatedCategory = this.categoryRepository.update(category, update);
    if (!updatedCategory) {
      throw new NotFoundException();
    }
    return updatedCategory;
  }

  deleteCategory(name: CategoryType): void {
    const category = this.categoryRepository.findByName(name);
    if (!category) {
      throw new NotFoundException();
    }
    this.articleService.nullifyCategory(name);
    this.categoryRepository.delete(name);
  }
}


import { Injectable } from '@nestjs/common';
import { Category } from './category.interfaces';

@Injectable()
export class CategoryRepository {
  private readonly categoriesByName = new Map<string, Category>();

  create(category: Category): Category {
    this.categoriesByName.set(category.name, category);
    return category;
  }

  findByName(name: string): Category | undefined {
    return this.categoriesByName.get(name);
  }

  findAll(): Category[] {
    return [...this.categoriesByName.values()];
  }

  update(category: Category, update: Category): Category | undefined {
    Object.assign(category, update);

    return category;
  }

  delete(name: string): void {
    this.categoriesByName.delete(name);
  }
}

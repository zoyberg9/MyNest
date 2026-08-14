import { IsString, Length, IsEnum } from 'class-validator';
import { CategoryType } from './category.interfaces';

export class CreateCategoryDto {
  @IsEnum(CategoryType, {
    message:
      'Category name must be one of: technology, health_wellness, finance, lifestyle, education',
  })
  name!: CategoryType;

  @IsString()
  @Length(10, 100, {
    message: 'Content must be between 20 and 10,000 characters',
  })
  description!: string;
}

import { IsUUID, IsString, Length, IsEnum, IsOptional } from 'class-validator';
import { CategoryType } from '../category/category.interfaces';

export class CreateArticleDto {
  @IsString()
  @Length(5, 100, { message: 'Title must be between 5 and 100 characters' })
  title!: string;

  @IsString()
  @Length(20, 10000, {
    message: 'Content must be between 20 and 10,000 characters',
  })
  content!: string;

  @IsEnum(CategoryType, {
    message:
      'Category must be one of: technology, health_wellness, finance, lifestyle, education',
  })
  categoryName!: CategoryType;
}

export class UpdateArticleDto {
  @IsOptional()
  @IsString()
  @Length(5, 100, { message: 'Title must be between 5 and 100 characters' })
  title!: string;

  @IsOptional()
  @IsString()
  @Length(20, 10000, {
    message: 'Content must be between 20 and 10,000 characters',
  })
  content!: string;

  @IsOptional()
  @IsEnum(CategoryType, {
    message:
      'Category must be one of: technology, health_wellness, finance, lifestyle, education',
  })
  categoryId!: CategoryType;
}

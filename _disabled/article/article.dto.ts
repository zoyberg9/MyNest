import { ArticleStatus, Comment, Tag } from '@prisma/client';
import { IsEnum, IsOptional, IsString, IsUUID, Length } from 'class-validator';

export class CreateArticleDto {
  @IsString()
  @Length(5, 100, { message: 'Title must be between 5 and 100 characters' })
  title!: string;

  @IsString()
  @Length(20, 10000, {
    message: 'Content must be between 20 and 10,000 characters',
  })
  content!: string;

  @IsOptional()
  @IsEnum(ArticleStatus)
  status?: ArticleStatus;

  @IsOptional()
  @IsUUID(4)
  @Length(3, 10)
  categoryId?: string | null;

  @IsUUID(4, { each: true })
  @IsOptional()
  tags?: string[];
}

export class UpdateArticleDto {
  @IsOptional()
  @IsString()
  @Length(5, 100, { message: 'Title must be between 5 and 100 characters' })
  title?: string;

  @IsOptional()
  @IsString()
  @Length(20, 10000, {
    message: 'Content must be between 20 and 10,000 characters',
  })
  content?: string;

  @IsOptional()
  @IsEnum(ArticleStatus)
  status?: ArticleStatus;

  @IsOptional()
  @IsUUID('4')
  authorId?: string | null;

  @IsOptional()
  @IsString()
  @Length(3, 10)
  categoryId?: string | null;

  @IsOptional()
  tagIds?: string[];
}

export class ArticleFilterDto {
  @IsOptional()
  @IsEnum(ArticleStatus)
  status?: ArticleStatus;

  @IsOptional()
  @IsString()
  @Length(3, 10)
  categoryId?: string | null;

  @IsOptional()
  tagIds?: string[];
}

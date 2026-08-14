import { CategoryType } from '../category/category.interfaces';
import { ArticleStatus } from '@prisma/client';

export interface Article {
  id: string;
  title: string;
  content: string;
  status: ArticleStatus; // "DRAFT" | "PUBLISHED" | "ARCHIVED"
  authorId: string | null;
  categoryId: string | null;
  
  createdAt: Date;
  updatedAt: Date;
}

export type ArticleUpdate = {
  title?: string;
  content?: string;
  categoryName?: CategoryType;
};


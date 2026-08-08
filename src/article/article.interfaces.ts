import { CategoryType } from '../category/category.interfaces';

export enum ArticleStatus {
  DRAFT = 'draft',
  PUBLISHED = 'published',
  ARCHIVED = 'archived',
}

export interface Article {
  id: string; // uuid v4
  title: string;
  content: string;
  status: 'draft' | 'published' | 'archived';
  authorId: string | null; // refers to User
  categoryName: CategoryType | null; // refers to Category
  createdAt: number; // timestamp of creation
  updatedAt: number; // timestamp of last update
}

export type ArticleUpdate = {
  title?: string;
  content?: string;
  categoryName?: CategoryType;
};

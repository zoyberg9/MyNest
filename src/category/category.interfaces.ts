export enum CategoryType {
  TECH = 'technology',
  HEALTH = 'health_wellness',
  FINANCE = 'finance',
  LIFESTYLE = 'lifestyle',
  EDUCATION = 'education',
}


export interface Category {
  name: CategoryType;
  description: string;
}
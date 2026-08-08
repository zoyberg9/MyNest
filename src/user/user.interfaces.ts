export enum UserRole {
  ADMIN = 'admin',
  EDITOR = 'editor',
  VIEWER = 'viewer',
}

export interface User {
  id: string;
  login: string;
  password: string;
  role: UserRole;
  createdAt: number;
  updatedAt: number;
}

export interface UserForClient {
  id: string;
  login: string;
  role: UserRole;
  createdAt: number;
  updatedAt: number;
}

export interface CreateUser {
  login: string;
  password: string;
  role: UserRole;
}

export interface UpdatePassword {
  oldPassword: string;
  newPassword: string;
}
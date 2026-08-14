import { Role } from '@prisma/client';

export interface User {
  id: string;
  login: string;
  password: string;
  role: Role;
  hashedRefreshToken: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserForPasswordValidation {
  id: string;
  login: string;
  password: string;
}

export interface UserForRefreshToken {
  id: string;
  hashedRefreshToken: string | null;
}

export interface UserForClient {
  id: string;
  login: string;
  role: Role;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateUser {
  login: string;
  password: string;
  role: Role;
}

export interface UpdatePassword {
  oldPassword: string;
  newPassword: string;
}

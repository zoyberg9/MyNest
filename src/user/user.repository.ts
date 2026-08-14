import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from 'src/prisma/prisma.service';
import { User } from '@prisma/client';
import { Role } from '@prisma/client';
import {
  UserForPasswordValidation,
  UserForRefreshToken,
  UserForClient,
} from '../user/user.interfaces';

@Injectable()
export class UserRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(user: Prisma.UserUncheckedCreateInput): Promise<UserForClient> {
    const createdUser = await this.prisma.user.create({
      data: user,
    });
    const { password, hashedRefreshToken, ...result } = createdUser;
    return result;
  }

  async addRefreshToken(
    userId: string,
    refreshToken: string | null,
  ): Promise<void> {
    await this.prisma.user.update({
      where: {
        id: userId,
      },
      data: {
        hashedRefreshToken: refreshToken,
      },
    });
  }

  async rotateRefreshToken(
    userId: string,
    oldHash: string,
    newHash: string,
  ): Promise<boolean> {
    const result = await this.prisma.user.updateMany({
      where: {
        id: userId,
        hashedRefreshToken: oldHash,
      },
      data: {
        hashedRefreshToken: newHash,
      },
    });

    return result.count === 1;
  }

  async findUserById(id: string): Promise<User | null> {
    return this.prisma.user.findUnique({
      where: {
        id,
      },
    });
  }

  async existsById(id: string): Promise<boolean> {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: { id: true },
    });

    return user !== null;
  }
  async findPasswordByLogin(
    login: string,
  ): Promise<UserForPasswordValidation | null> {
    return this.prisma.user.findUnique({
      where: { login },
      select: {
        id: true,
        login: true,
        password: true,
      },
    });
  }

  async findPasswordById(
    id: string,
  ): Promise<UserForPasswordValidation | null> {
    return this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        login: true,
        password: true,
      },
    });
  }

  async findHashedRefreshTokenById(
    id: string,
  ): Promise<UserForRefreshToken | null> {
    return this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        hashedRefreshToken: true,
      },
    });
  }

  async findRoleById(id: string): Promise<Role | null> {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: { role: true },
    });
    return user?.role ?? null;
  }

  async existsByLogin(login: string): Promise<boolean> {
    const user = await this.prisma.user.findUnique({
      where: { login },
      select: { id: true },
    });

    return user !== null;
  }

  async findUserByLogin(login: string): Promise<User | null> {
    return this.prisma.user.findUnique({
      where: {
        login,
      },
    });
  }

  async revokeAccessTokens(userId: string): Promise<void> {
    await this.prisma.user.update({
      where: {
        id: userId,
      },
      data: {
        accessTokenVersion: {
          increment: 1,
        },
      },
    });
  }
  async getAccessTokenVersion(userId: string): Promise<number | null> {
    const user = await this.prisma.user.findUnique({
      where: {
        id: userId,
      },
      select: {
        accessTokenVersion: true,
      },
    });
    return user?.accessTokenVersion ?? null;
  }
  async findAll(): Promise<UserForClient[]> {
    return this.prisma.user.findMany({
      select: {
        id: true,
        login: true,
        role: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  async updatePassword(
    userId: string,
    newHashedPassword: string,
  ): Promise<UserForClient> {
    const user = await this.prisma.user.update({
      where: {
        id: userId,
      },
      data: {
        password: newHashedPassword,
      },
    });
    const { password, hashedRefreshToken, ...result } = user;
    return result;
  }

  async delete(id: string): Promise<void> {
    await this.prisma.user.delete({ where: { id } });
  }
}

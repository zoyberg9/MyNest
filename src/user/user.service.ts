import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { createHash } from 'crypto';
import { CreateUserDto, UpdatePasswordDto } from './user.dto';
import {
  UserForClient,
  UserForPasswordValidation,
  UserForRefreshToken,
} from './user.interfaces';
import { UserRepository } from './user.repository';

@Injectable()
export class UserService {
  constructor(private readonly userRepository: UserRepository) {}

  async createUser(dto: CreateUserDto) {
    const existingUser = await this.userRepository.existsByLogin(dto.login);

    if (existingUser) {
      throw new ForbiddenException('Login already exists');
    }
    const hashedPassword = await bcrypt.hash(dto.password, 10);
    const createUser = {
      ...dto,
      password: hashedPassword,
    };

    this.userRepository.create(createUser);
  }

  async addRefreshTokenToDb(userId: string, refreshToken: string | null) {
    const hash = refreshToken
      ? createHash('sha256').update(refreshToken).digest('hex')
      : null;
    await this.userRepository.addRefreshToken(userId, hash);
  }

  async rotateRefreshTokenForAuth(
    userId: string,
    oldHash: string,
    newToken: string,
  ): Promise<boolean> {
    const newHash = createHash('sha256').update(newToken).digest('hex'); // 64 chars, well under 72 bytes

    return this.userRepository.rotateRefreshToken(userId, oldHash, newHash);
  }

  async getUser(id: string): Promise<UserForClient | undefined> {
    const user = await this.userRepository.findUserById(id);

    if (!user) {
      throw new NotFoundException();
    }
    const { password, hashedRefreshToken, ...result } = user;
    return result;
  }

  async getAllUsers(): Promise<UserForClient[]> {
    return this.userRepository.findAll();
  }

  async getUserForPasswordValidation(
    login: string,
  ): Promise<UserForPasswordValidation | null> {
    return this.userRepository.findPasswordByLogin(login);
  }

  async getUserForRefreshToken(
    id: string,
  ): Promise<UserForRefreshToken | null> {
    return this.userRepository.findHashedRefreshTokenById(id);
  }

  async getRoleForAuth(id: string): Promise<Role | null> {
    return this.userRepository.findRoleById(id);
  }

  async userExists(id: string): Promise<boolean> {
    return this.userRepository.existsById(id);
  }

  async getAccessTokenVersionForAuth(userId: string): Promise<number | null> {
    return this.userRepository.getAccessTokenVersion(userId);
  }

  async revokeAccessTokensAfterLogout(userId: string): Promise<void> {
    return this.userRepository.revokeAccessTokens(userId);
  }

  async updatePassword(
    userId: string,
    dto: UpdatePasswordDto,
  ): Promise<UserForClient> {
    const user = await this.userRepository.findPasswordById(userId);

    if (!user) {
      throw new NotFoundException();
    }

    const isMatch = await bcrypt.compare(dto.oldPassword, user.password);

    if (!isMatch) {
      throw new ForbiddenException('Old password is incorrect');
    }

    const hashedPassword = await bcrypt.hash(dto.newPassword, 10);

    return this.userRepository.updatePassword(userId, hashedPassword);
  }

  async deleteUser(id: string): Promise<void> {
    const user = await this.userRepository.existsById(id);

    if (!user) {
      throw new NotFoundException();
    }

    this.userRepository.delete(id);
  }
}

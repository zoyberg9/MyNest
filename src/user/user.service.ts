import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'crypto';
import { ArticleService } from '../article/article.service';
import { CommentService } from '../comment/comment.service';
import { CreateUserDto, UpdatePasswordDto } from './user.dto';
import { User, UserForClient, UserRole } from './user.interfaces';
import { UserRepository } from './user.repository';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UserService {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly articleService: ArticleService,
    private readonly commentService: CommentService,
  ) {}

  async createUser(dto: CreateUserDto): Promise<UserForClient> {
    const existingUser = this.userRepository.findByLogin(dto.login);

    if (existingUser) {
      throw new ConflictException('Login already exists');
    }

    const now = Date.now();

    const hashedPassword = await bcrypt.hash(dto.password, 10);
    const createUser: User = {
      id: randomUUID(),
      login: dto.login,
      password: hashedPassword,
      role: dto.role ?? UserRole.VIEWER,
      createdAt: now,
      updatedAt: now,
    };
    const user = this.userRepository.create(createUser);
    const{ password, ...result } = user;
    return result;
  }

  getUser(id: string): UserForClient | undefined {
    const user = this.userRepository.findById(id);

    if (!user) {
      throw new NotFoundException();
    }
    const { password, ...result } = user;
    return result;
  }

  getAllUsers(): User[] {
    return this.userRepository.findAll();
  }

  async updatePassword(id: string, dto: UpdatePasswordDto): Promise<User> {
    const user = this.userRepository.findById(id);

    if (!user) {
      throw new NotFoundException();
    }

    const isMatch = await bcrypt.compare(dto.oldPassword, user.password);

    if (!isMatch) {
      throw new ForbiddenException('Old password is incorrect');
    }

    const hashedPassword = await bcrypt.hash(dto.newPassword, 10);

    return this.userRepository.updatePassword(user, hashedPassword);
  }

  deleteUser(id: string): void {
    const user = this.userRepository.findById(id);

    if (!user) {
      throw new NotFoundException();
    }

    this.articleService.nullifyAuthor(id);
    this.commentService.deleteAuthorsComments(id);

    this.userRepository.delete(id);
  }
}
